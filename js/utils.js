/* ===== أدوات مشتركة بتستخدمها كل الملفات ===== */
const $  = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const isImg = v => typeof v === 'string' && v.trim() !== '';
const money = n => n.toLocaleString('ar-EG') + ' ' + CONFIG.currency;
const isMobile = matchMedia('(max-width:760px), (pointer:coarse)').matches;

/* حماية النصوص قبل ما تدخل الصفحة كـ HTML */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

/* تحويل الأرقام العربي/الفارسي (٠١٢٣ / ۰۱۲۳) لأرقام إنجليزي */
const toLatinDigits = s => String(s ?? '').replace(/[٠-٩۰-۹]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)] ?? '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);

/* رابط واتساب (wa.me بيفتح التطبيق مباشرة على الموبايل) */
const waLink = text => `https://wa.me/${CONFIG.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : '');

/* لو صورة مش شغالة: حط الإيموجي مكانها */
function imgFallback(container){
  container.addEventListener('error', e => {
    const img = e.target;
    if (img.tagName === 'IMG') img.replaceWith(document.createTextNode(img.dataset.fallback || '🍕'));
  }, true);
}

function toast(t){
  const e = $('#toast');
  e.textContent = t; e.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 1600);
}
