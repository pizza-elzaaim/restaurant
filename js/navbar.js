/* ===== الناف بار: قائمة الموبايل + خلفية عند السكرول ===== */
function closeMenu(){
  $('#nav').classList.remove('menu-open');
  $('#menuBtn').setAttribute('aria-expanded', 'false');
  $('#menuBtn').textContent = '☰';
}
function initNavbar(){
  $('#menuBtn').addEventListener('click', () => {
    const open = $('#nav').classList.toggle('menu-open');
    $('#menuBtn').setAttribute('aria-expanded', open);
    $('#menuBtn').textContent = open ? '✕' : '☰';
  });
  $$('#mobileMenu a').forEach(a => a.addEventListener('click', closeMenu));
  const onScroll = () => $('#nav').classList.toggle('scrolled', scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
