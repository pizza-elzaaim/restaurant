/* ===== الاتصال الآمن بواجهة حفظ الطلبات على Cloudflare Pages ===== */
async function saveOrderToDatabase({ name, phone, addr, note, del }) {
  const payload = {
    customer: { name, phone, address: del ? addr : '' },
    fulfillment: del ? 'delivery' : 'pickup',
    note,
    currency: CONFIG.currency,
    deliveryFee: del ? CONFIG.deliveryFee : 0,
    website: document.querySelector('#website').value,
    items: cartLines().map(line => ({
      productId: line.id,
      name: line.name,
      size: line.size || '',
      unitPrice: line.price,
      quantity: line.qty
    }))
  };

  const response = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.ok || !result.orderId) {
    throw new Error(result?.error || 'تعذر حفظ الطلب');
  }
  return result;
}
