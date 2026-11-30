/* ===== المنيو: الأقسام + الكروت ===== */
let activeCat = 'الكل';

function renderCats(){
  const cats = ['الكل', ...new Set(CONFIG.menu.map(m => m.category))];
  $('#cats').innerHTML = cats.map((c, i) =>
    `<button class="cat ${c === activeCat ? 'active' : ''}" data-i="${i}">${esc(c)}</button>`).join('');
  renderCats.list = cats;

  // على الموبايل: خلي القسم المختار في نص الشريط
  const act = $('.cat.active'), bar = $('#cats');
  if (act && bar.scrollWidth > bar.clientWidth) {
    const cr = bar.getBoundingClientRect(), ar = act.getBoundingClientRect();
    bar.scrollBy({ left: (ar.left + ar.width / 2) - (cr.left + cr.width / 2), behavior: 'smooth' });
  }
}

function itemCard(m){
  const img = isImg(m.image)
    ? `<img loading="lazy" src="${esc(m.image)}" alt="${esc(m.name)}" data-fallback="${esc(m.emoji || '🍕')}">`
    : esc(m.emoji || '🍕');
  const sizes = m.sizes
    ? `<div class="size-row">${m.sizes.map((s, i) =>
        `<label><input type="radio" name="sz${m.id}" value="${i}" ${i === 0 ? 'checked' : ''}><span>${esc(s.n)} • ${s.p}</span></label>`).join('')}</div>`
    : '';
  const price = m.sizes ? 'من ' + money(m.sizes[0].p) : money(m.price);
  return `
    <div class="item reveal show" data-id="${m.id}">
      <div class="item-img">${img}</div>
      <div class="item-body">
        <h3>${esc(m.name)}</h3>
        <p>${esc(m.desc)}</p>
        ${sizes}
        <div class="item-foot">
          <span class="price">${price}</span>
          <button class="add" data-add="${m.id}">+ أضف</button>
        </div>
      </div>
    </div>`;
}

function renderMenu(){
  const items = CONFIG.menu.filter(m => activeCat === 'الكل' || m.category === activeCat);
  $('#menuGrid').innerHTML = items.map(itemCard).join('');
}

/* ميلان الكروت 3D مع الماوس (الكمبيوتر بس) */
function initTilt(){
  if (!matchMedia('(hover:hover)').matches) return;
  const grid = $('#menuGrid');
  grid.addEventListener('mousemove', e => {
    const c = e.target.closest('.item'); if (!c) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-6px)`;
  });
  grid.addEventListener('mouseout', e => {
    const c = e.target.closest('.item');
    if (c && !c.contains(e.relatedTarget)) c.style.transform = '';
  });
}

function initMenu(){
  $('#cats').addEventListener('click', e => {
    const b = e.target.closest('.cat'); if (!b) return;
    activeCat = renderCats.list[+b.dataset.i];
    renderCats(); renderMenu();
    const g = $('#menuGrid').getBoundingClientRect();
    if (g.top < 0) window.scrollTo({ top: scrollY + g.top - 130, behavior: 'smooth' });
  });
  $('#menuGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-add]');
    if (b) addToCart(+b.dataset.add);
  });
  imgFallback($('#menuGrid'));
  initTilt();
  renderCats(); renderMenu();
}
