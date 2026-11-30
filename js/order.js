/* ===== إرسال الطلب على واتساب ===== */
function buildOrderMessage({ name, phone, addr, note, del, orderId }){
  const c = CONFIG.currency, fee = del ? CONFIG.deliveryFee : 0, sub = subtotal();
  let msg = `🍕 *طلب جديد - ${CONFIG.name}*\n\n`;
  if (orderId) msg += `رقم الطلب: ${orderId}\n\n`;
  cartLines().forEach((l, i) => msg += `${i + 1}. ${l.name}${l.size ? ' (' + l.size + ')' : ''} × ${l.qty} = ${l.price * l.qty} ${c}\n`);
  msg += `\nالمجموع: ${sub} ${c}`;
  if (del) msg += `\nالتوصيل: ${fee} ${c}`;
  msg += `\n*الإجمالي: ${sub + fee} ${c}*\n\n`;
  msg += `👤 الاسم: ${name}\n📱 الموبايل: ${phone}\n`;
  msg += del ? `📍 العنوان: ${addr}\n🛵 توصيل\n` : `🏪 استلام من المحل\n`;
  if (note) msg += `📝 ملاحظات: ${note}\n`;
  return msg;
}

async function sendOrder(){
  const err = $('#err');
  const button = $('#sendBtn');
  if (button.disabled) return;
  const name = $('#fName').value.trim();
  const phone = toLatinDigits($('#fPhone').value).trim();
  const addr = $('#fAddr').value.trim(), note = $('#fNote').value.trim();
  const del = isDelivery();

  if (!cartLines().length) return err.textContent = 'السلة فاضية';
  if (!name) return err.textContent = 'من فضلك اكتب اسمك';
  if (!/^[0-9+\s-]{8,15}$/.test(phone)) return err.textContent = 'اكتب رقم موبايل صحيح';
  if (del && !addr) return err.textContent = 'اكتب عنوان التوصيل';
  if (!/^\d{10,15}$/.test(CONFIG.whatsapp)) return err.textContent = 'رقم الواتساب بتاع المحل مش متظبط';
  err.textContent = '';
  $('#fPhone').value = phone;

  // افتح النافذة مباشرة من نقرة العميل لتفادي مانع النوافذ بعد انتظار الشبكة.
  const waWindow = isMobile ? null : window.open('about:blank', '_blank');
  button.disabled = true;
  button.textContent = 'جاري حفظ الطلب…';

  let orderId = '';
  try {
    const saved = await saveOrderToDatabase({ name, phone, addr, note, del });
    orderId = saved.orderId;
    err.textContent = `اتحفظ الطلب برقم ${orderId}. أكّد إرساله في واتساب.`;
  } catch (error) {
    console.error('Order database save failed:', error);
    err.textContent = 'تعذر حفظ الطلب في قاعدة البيانات؛ هيفتح واتساب لإرساله للمحل.';
  }

  const url = waLink(buildOrderMessage({ name, phone, addr, note, del, orderId }));
  button.disabled = false;
  button.textContent = 'إرسال الطلب على واتساب ✅';
  // على الموبايل نستخدم نفس الصفحة لأن بعض المتصفحات تمنع فتح تبويب جديد.
  if (isMobile) { location.href = url; return; }
  if (waWindow) { waWindow.location.href = url; return; }
  location.href = url;
}

function initOrder(){
  $('#sendBtn').addEventListener('click', sendOrder);
  // الأرقام العربي بتتحول وإنت بتكتب
  $('#fPhone').addEventListener('input', e => {
    const v = toLatinDigits(e.target.value);
    if (v !== e.target.value) e.target.value = v;
  });
}
