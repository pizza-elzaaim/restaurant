/* ===== السلة ===== */
const CART_KEY = 'pizza_cart';
let cart = {};   // key -> {key,id,name,size,price,qty}

const cartLines = () => Object.values(cart);
const cartCount = () => cartLines().reduce((s, l) => s + l.qty, 0);
const subtotal  = () => cartLines().reduce((s, l) => s + l.price * l.qty, 0);
const isDelivery = () => $('input[name="mode"]:checked').value === 'delivery';
const deliveryFee = () => cartLines().length && isDelivery() ? CONFIG.deliveryFee : 0;

/* سعر الصنف الحالي من المنيو (null لو الصنف أو الحجم اتشال) */
function currentPrice(id, size){
  const m = CONFIG.menu.find(x => x.id === id);
  if (!m) return null;
  if (m.sizes) { const s = m.sizes.find(s => s.n === size); return s ? s.p : null; }
  return size ? null : m.price;
}

function addToCart(id){
  const m = CONFIG.menu.find(x => x.id === id);
  if (!m) return;
  let size = '', price = m.price;
  if (m.sizes) {
    const sel = $(`input[name="sz${id}"]:checked`);
    const s = m.sizes[sel ? +sel.value : 0];
    size = s.n; price = s.p;
  }
  const key = id + '|' + size;
  if (cart[key]) cart[key].qty++;
  else cart[key] = { key, id, name: m.name, size, price, qty: 1 };
  saveCart(); renderCart();
  toast('تمت الإضافة ✅ ' + m.name);
  $('#count').animate([{ transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 300 });
}

function changeQty(key, d){
  if (!cart[key]) return;
  cart[key].qty += d;
  if (cart[key].qty <= 0) delete cart[key];
  saveCart(); renderCart();
}

function renderCart(){
  const lines = cartLines(), n = cartCount();
  $('#count').textContent = n;
  $('#cartBody').innerHTML = lines.length ? lines.map(l => `
    <div class="line">
      <div class="nm">${esc(l.name)}<small>${esc(l.size)}</small></div>
      <div class="qty"><button data-key="${esc(l.key)}" data-d="-1" aria-label="قلّل">−</button><span>${l.qty}</span><button data-key="${esc(l.key)}" data-d="1" aria-label="زوّد">+</button></div>
      <div class="lp">${money(l.price * l.qty)}</div>
    </div>`).join('') : `<div class="empty">السلة فاضية 🍕<br>ضيف حاجة من المنيو</div>`;
  $('#cartFoot').style.display = lines.length ? '' : 'none';

  const sub = subtotal(), del = deliveryFee();
  $('#sub').textContent = money(sub);
  $('#del').textContent = del ? money(del) : (isDelivery() ? 'مجاناً' : '—');
  $('#tot').textContent = money(sub + del);
  $('#fAddr').style.display = isDelivery() ? '' : 'none';

  document.body.classList.toggle('has-items', n > 0);
  $('#cbCount').textContent = n;
  $('#cbTotal').textContent = money(sub + del);
}

function saveCart(){ try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {} }

function loadCart(){
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { cart = {}; }
  // تحديث الأسماء والأسعار من المنيو الحالي، وشيل أي صنف مبقاش موجود
  Object.keys(cart).forEach(k => {
    const l = cart[k], p = currentPrice(l.id, l.size), m = CONFIG.menu.find(x => x.id === l.id);
    if (p == null || !(l.qty > 0)) delete cart[k];
    else { l.price = p; l.name = m.name; }
  });
  saveCart();
}

function openCart(){
  closeMenu();
  $('#drawer').classList.add('open'); $('#overlay').classList.add('open');
  document.body.classList.add('lock');
}
function closeCart(){
  $('#drawer').classList.remove('open'); $('#overlay').classList.remove('open');
  document.body.classList.remove('lock');
}

function initCart(){
  $('#cartBtn').addEventListener('click', openCart);
  $('#cartBar').addEventListener('click', openCart);
  $('#closeCart').addEventListener('click', closeCart);
  $('#overlay').addEventListener('click', closeCart);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });
  $('#cartBody').addEventListener('click', e => {
    const b = e.target.closest('button[data-key]');
    if (b) changeQty(b.dataset.key, +b.dataset.d);
  });
  $$('input[name="mode"]').forEach(r => r.addEventListener('change', renderCart));
  loadCart(); renderCart();
}
