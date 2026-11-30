/* ===== معرض الصور (بيتخفي لو CONFIG.gallery فاضي) ===== */
function initGallery(){
  const list = (CONFIG.gallery || []).filter(isImg);
  if (!list.length) {
    $('#galLink').style.display = 'none';
    $('#galLinkM').style.display = 'none';
    return;
  }
  $('#gallery').style.display = '';
  $('#galGrid').innerHTML = list.map(src => `<div class="reveal"><img loading="lazy" src="${esc(src)}" alt="" data-fallback="🍕"></div>`).join('');
  imgFallback($('#galGrid'));
}
