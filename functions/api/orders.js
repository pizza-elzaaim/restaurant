const MAX_BODY_BYTES = 32_000;
const MAX_ITEMS = 30;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

function cleanText(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ ok: false, error: 'قاعدة البيانات غير مربوطة بالموقع بعد' }, 503);

  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) {
    return json({ ok: false, error: 'مصدر الطلب غير مسموح' }, 403);
  }

  const contentLength = Number(request.headers.get('Content-Length') || 0);
  if (contentLength > MAX_BODY_BYTES) return json({ ok: false, error: 'حجم الطلب أكبر من المسموح' }, 413);

  let body;
  try {
    const raw = await request.text();
    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) return json({ ok: false, error: 'حجم الطلب أكبر من المسموح' }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'بيانات الطلب غير صالحة' }, 400);
  }

  // حقل مخفي لا يملؤه العميل الطبيعي؛ يساعد في صدّ الإرسال الآلي البسيط.
  if (cleanText(body?.website, 200)) return json({ ok: false, error: 'تعذر قبول الطلب' }, 400);

  const customer = body?.customer || {};
  const name = cleanText(customer.name, 100);
  const phone = cleanText(customer.phone, 20);
  const address = cleanText(customer.address, 300);
  const note = cleanText(body?.note, 500);
  const fulfillment = body?.fulfillment;
  const currency = cleanText(body?.currency, 12);
  const deliveryFee = Number(body?.deliveryFee);
  const items = body?.items;

  if (!name || !/^[0-9+\s()-]{8,20}$/.test(phone)) return json({ ok: false, error: 'الاسم أو رقم الموبايل غير صالح' }, 400);
  if (!['delivery', 'pickup'].includes(fulfillment)) return json({ ok: false, error: 'طريقة الاستلام غير صالحة' }, 400);
  if (fulfillment === 'delivery' && !address) return json({ ok: false, error: 'عنوان التوصيل مطلوب' }, 400);
  if (!currency || !Number.isInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > 1000) return json({ ok: false, error: 'بيانات الأسعار غير صالحة' }, 400);
  if (!Array.isArray(items) || items.length < 1 || items.length > MAX_ITEMS) return json({ ok: false, error: 'عدد الأصناف غير صالح' }, 400);

  const normalizedItems = [];
  for (const item of items) {
    const productId = Number(item?.productId);
    const unitPrice = Number(item?.unitPrice);
    const quantity = Number(item?.quantity);
    const productName = cleanText(item?.name, 160);
    const size = cleanText(item?.size, 40);
    if (!Number.isSafeInteger(productId) || productId < 1 || !productName ||
        !Number.isSafeInteger(unitPrice) || unitPrice < 0 || unitPrice > 100_000 ||
        !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 30) {
      return json({ ok: false, error: 'أحد أصناف الطلب غير صالح' }, 400);
    }
    normalizedItems.push({ productId, productName, size, unitPrice, quantity, lineTotal: unitPrice * quantity });
  }

  const subtotal = normalizedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const finalDeliveryFee = fulfillment === 'delivery' ? deliveryFee : 0;
  const total = subtotal + finalDeliveryFee;
  const orderId = crypto.randomUUID();

  try {
    const statements = [env.DB.prepare(
      `INSERT INTO orders (order_id, customer_name, customer_phone, delivery_address, fulfillment, note, currency, subtotal, delivery_fee, total, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    ).bind(orderId, name, phone, fulfillment === 'delivery' ? address : null, fulfillment, note || null, currency, subtotal, finalDeliveryFee, total)];

    for (const item of normalizedItems) {
      statements.push(env.DB.prepare(
        `INSERT INTO order_items (order_id, product_id, product_name, size, unit_price, quantity, line_total)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(orderId, item.productId, item.productName, item.size || null, item.unitPrice, item.quantity, item.lineTotal));
    }

    await env.DB.batch(statements);
    return json({ ok: true, orderId, subtotal, deliveryFee: finalDeliveryFee, total });
  } catch (error) {
    console.error('D1 order insert failed:', error);
    return json({ ok: false, error: 'حصلت مشكلة أثناء حفظ الطلب' }, 500);
  }
}

export async function onRequest({ request }) {
  if (request.method !== 'POST') return json({ ok: false, error: 'الطريقة غير مدعومة' }, 405);
}
