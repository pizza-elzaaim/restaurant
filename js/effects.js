/* ===== أنيميشن ظهور العناصر مع السكرول ===== */
function initReveal(){
  if (!('IntersectionObserver' in window)) { $$('.reveal').forEach(el => el.classList.add('show')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.reveal:not(.show)').forEach(el => io.observe(el));
}
