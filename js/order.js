/* ===== إرسال الطلب على واتساب ===== */
function buildOrderMessage({ name, phone, addr, note, del }){
  const c = CONFIG.currency, fee = del ? CONFIG.deliveryFee : 0, sub = subtotal();
  let msg = `🍕 *طلب جديد - ${CONFIG.name}*\n\n`;
  cartLines().forEach((l, i) => msg += `${i + 1}. ${l.name}${l.size ? ' (' + l.size + ')' : ''} × ${l.qty} = ${l.price * l.qty} ${c}\n`);
  msg += `\nالمجموع: ${sub} ${c}`;
  if (del) msg += `\nالتوصيل: ${fee} ${c}`;
  msg += `\n*الإجمالي: ${sub + fee} ${c}*\n\n`;
  msg += `👤 الاسم: ${name}\n📱 الموبايل: ${phone}\n`;
  msg += del ? `📍 العنوان: ${addr}\n🛵 توصيل\n` : `🏪 استلام من المحل\n`;
  if (note) msg += `📝 ملاحظات: ${note}\n`;
  return msg;
}

function sendOrder(){
  const err = $('#err');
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

  const url = waLink(buildOrderMessage({ name, phone, addr, note, del }));
  // على الموبايل: نفس الصفحة (متصفحات فيسبوك/إنستجرام بتمنع النوافذ الجديدة). السلة محفوظة.
  if (isMobile) { location.href = url; return; }
  const w = window.open(url, '_blank');
  if (!w) location.href = url;
}

function initOrder(){
  $('#sendBtn').addEventListener('click', sendOrder);
  // الأرقام العربي بتتحول وإنت بتكتب
  $('#fPhone').addEventListener('input', e => {
    const v = toLatinDigits(e.target.value);
    if (v !== e.target.value) e.target.value = v;
  });
}
