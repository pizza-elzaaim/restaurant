/* ===== البيتزا 3D بالـ CSS (احتياطي لو Three.js مش شغال) ===== */
function cssPizzaBuild(){
  const p = $('#pizza');
  let h = '<div class="shadow"></div>';
  for (let i = 0; i < 12; i++) h += `<div class="layer crust" style="transform:translateZ(${i*1.6}px)"></div>`;
  h += `<div class="layer sauce" style="transform:translateZ(20px)"></div>`;
  h += `<div class="layer cheese" style="transform:translateZ(21.5px)"></div>`;
  const rnd = (a,b)=>a+Math.random()*(b-a);
  const place = (cls,n,z,rMin,rMax) => {
    for (let i=0;i<n;i++){
      const ang = (i/n)*Math.PI*2 + rnd(-.4,.4), r = rnd(rMin,rMax);
      const x = 50 + Math.cos(ang)*r, y = 50 + Math.sin(ang)*r;
      h += `<div class="top ${cls}" style="left:${x}%;top:${y}%;transform:translate(-50%,-50%) translateZ(${z+rnd(0,2)}px) rotate(${rnd(0,180)}deg)"></div>`;
    }
  };
  place('pep',7,24,12,31);
  place('pep',2,24,0,6);
  place('olive',9,24,8,34);
  place('pepper',8,23,6,33);
  p.innerHTML = h;
}

function cssPizzaControl(){
  const scene = $('#scene'), pizza = $('#pizza');
  let rx = 55, rz = 0, vz = .35, dragging = false, lx = 0, ly = 0;
  const apply = () => { pizza.style.setProperty('--rx', rx+'deg'); pizza.style.setProperty('--rz', rz+'deg'); };
  const down = e => { dragging = true; lx = e.clientX; ly = e.clientY; scene.setPointerCapture?.(e.pointerId); };
  const move = e => {
    if (!dragging) return;
    rz += (e.clientX - lx) * .6;
    rx = Math.min(80, Math.max(20, rx - (e.clientY - ly) * .3));
    lx = e.clientX; ly = e.clientY;
  };
  const up = () => dragging = false;
  scene.addEventListener('pointerdown', down);
  scene.addEventListener('pointermove', move);
  scene.addEventListener('pointerup', up);
  scene.addEventListener('pointerleave', up);
  scene.addEventListener('pointercancel', up);
  (function loop(){ if (!dragging) rz += vz; apply(); requestAnimationFrame(loop); })();
}
