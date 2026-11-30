/* ===== تنظيف البيانات + ملء النصوص الثابتة في الصفحة ===== */
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

CONFIG.menu = (CONFIG.menu || []).filter(m => m && m.name).map(m => ({
  ...m,
  category: clean(m.category) || 'أخرى',
  name: clean(m.name.replace(/\/\s*$/, '')),
  desc: clean(m.desc),
  sizes: Array.isArray(m.sizes) && m.sizes.length > 1 ? m.sizes : null,
  price: Array.isArray(m.sizes) && m.sizes.length === 1 ? m.sizes[0].p : m.price
}));

(function fixWhatsapp(){
  let n = toLatinDigits(CONFIG.whatsapp).replace(/\D/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (n.length === 11 && n.startsWith('0')) n = '20' + n.slice(1);   // رقم مصري محلي → دولي
  CONFIG.whatsapp = n;
})();

function fillStaticContent(){
  document.title = CONFIG.name + ' | اطلب دلوقتي';
  $('#brand').textContent   = CONFIG.name;
  $('#foot').textContent    = CONFIG.name;
  $('#year').textContent    = new Date().getFullYear();
  $('#heroName').textContent   = CONFIG.name;
  $('#heroSlogan').textContent = CONFIG.slogan;
  $('#heroDesc').textContent   = CONFIG.description;
  $('#addr').textContent    = clean(CONFIG.address);
  $('#hours').textContent   = CONFIG.hours;

  if (isImg(CONFIG.logo)) {
    const wrap = $('#logoWrap');
    wrap.innerHTML = `<img src="${esc(CONFIG.logo)}" alt="" data-fallback="🍕">`;
    imgFallback(wrap);
  }

  if (isImg(CONFIG.mapLink)) {
    const ml = CONFIG.mapLink.trim();
    $('#mapA').href = /^https?:\/\//.test(ml) ? ml : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(ml);
    $('#mapA').textContent = '🗺️ افتح على الخريطة';
  }

  $('#phones').innerHTML = (CONFIG.phones || []).map(p =>
    (p.label ? `<small>${esc(p.label)}</small>` : '') +
    `<a class="num" href="tel:${esc(p.number)}">${esc(p.number)}</a>`).join('');

  $('#fabWa').href   = waLink(`أهلاً ${CONFIG.name} 👋 عايز أستفسر عن الطلب`);
  $('#fabCall').href = `tel:${CONFIG.phones?.[0]?.number || ''}`;
}
