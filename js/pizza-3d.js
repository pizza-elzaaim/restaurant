/* ===== البيتزا 3D الواقعية (Three.js) — بترجع false لو مش شغالة ===== */
function threePizza(){
  if (typeof THREE === 'undefined') return false;
  const host = $('#scene');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    const cv = renderer.domElement;
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

    const R = 3;
    const photo = isImg(CONFIG.pizzaImage);

    /* --- seeded random so the pizza looks the same every load --- */
    let seed = 11;
    const rnd = (a = 0, b = 1) => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
    };
    const pick = arr => arr[(rnd(0, arr.length)) | 0];
    const blob = (g, x, y, r, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; };
    const inDisc = rad => { const a = rnd(0, 6.2832), d = Math.sqrt(rnd()) * rad; return [Math.cos(a) * d, Math.sin(a) * d]; };
    const mk = (w, h, fn) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      fn(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.encoding = THREE.sRGBEncoding; return t;
    };

    /* --- top texture: sauce + melted cheese + browning + cut lines --- */
    const topTex = mk(1024, 1024, (g, w) => {
      const c = w / 2;
      g.translate(c, c);
      g.beginPath(); g.arc(0, 0, c, 0, 7); g.clip();
      g.fillStyle = '#d9964a'; g.fillRect(-c, -c, w, w);
      blob(g, 0, 0, c * .93, '#b3201b', 1);
      for (let i = 0; i < 500; i++) { const [x, y] = inDisc(c * .9); blob(g, x, y, rnd(8, 40), pick(['#8f1511', '#d63a2a']), .25); }
      const cheese = ['#f7d774', '#f3c95a', '#fbe79a', '#efb94a', '#f9dd85'];
      for (let i = 0; i < 1500; i++) { const [x, y] = inDisc(c * .88); blob(g, x, y, rnd(14, 52), pick(cheese), .55); }
      for (let i = 0; i < 24; i++) { const [x, y] = inDisc(c * .78); blob(g, x, y, rnd(8, 22), '#b3201b', .5); }
      for (let i = 0; i < 150; i++) { const [x, y] = inDisc(c * .85); blob(g, x, y, rnd(6, 22), '#c4772a', .3); }
      for (let i = 0; i < 70; i++)  { const [x, y] = inDisc(c * .85); blob(g, x, y, rnd(3, 9), '#8c4a16', .28); }
      for (let i = 0; i < 280; i++) { const [x, y] = inDisc(c * .88); blob(g, x, y, rnd(2, 8), '#fff6c8', .18); }
      for (let i = 0; i < 80; i++)  { const [x, y] = inDisc(c * .85); blob(g, x, y, rnd(2, 4), '#3f7d2a', .8); }
      g.globalAlpha = .4; g.strokeStyle = '#4a2a0c'; g.lineWidth = 3;
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * c * .93, Math.sin(a) * c * .93); g.stroke(); }
      g.globalAlpha = 1;
    });

    /* --- crust texture (tileable horizontally) --- */
    const crustTex = mk(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#d99a4b'); gr.addColorStop(.5, '#e8b05e'); gr.addColorStop(1, '#c98a3d');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      const wb = (x, y, r, col, a) => { [0, -w, w].forEach(o => blob(g, x + o, y, r, col, a)); };
      for (let i = 0; i < 260; i++) wb(rnd(0, w), rnd(0, h), rnd(3, 16), '#8a4b1a', .28);
      for (let i = 0; i < 120; i++) wb(rnd(0, w), rnd(0, h), rnd(2, 7), '#6b3410', .35);
      for (let i = 0; i < 220; i++) wb(rnd(0, w), rnd(0, h), rnd(1, 4), '#f8e0a8', .5);
    });
    crustTex.wrapS = crustTex.wrapT = THREE.RepeatWrapping; crustTex.repeat.set(5, 1);

    /* --- pepperoni texture --- */
    const pepTex = mk(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, h, 0, 0);
      gr.addColorStop(0, '#c63d2b'); gr.addColorStop(.7, '#a82a1c'); gr.addColorStop(1, '#6e1a10');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 120; i++) blob(g, rnd(0, w), rnd(0, h), rnd(2, 7), '#f2a07a', .45);
      for (let i = 0; i < 100; i++) blob(g, rnd(0, w), rnd(0, h), rnd(2, 6), '#4d0f08', .4);
    });

    /* --- scene --- */
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xfff0dd, 0x40250f, .75));
    const key = new THREE.DirectionalLight(0xfff1d6, 1.5);
    key.position.set(-5, 9, 5); key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
    Object.assign(key.shadow.camera, { left:-5, right:5, top:5, bottom:-5, near:1, far:25 });
    key.shadow.bias = -.0005; key.shadow.normalBias = .02;
    sc.add(key);
    const rim = new THREE.PointLight(0xff8a3d, .9, 30); rim.position.set(6, 3, -5); sc.add(rim);

    const pz = new THREE.Group(); sc.add(pz);

    // base disc (top = cheese/sauce, side = crust)
    const topMat = new THREE.MeshPhysicalMaterial({ map: topTex, bumpMap: photo ? null : topTex, bumpScale: 1.2, roughness: .5, clearcoat: .25, clearcoatRoughness: .45 });
    const crustMat = new THREE.MeshStandardMaterial({ map: crustTex, bumpMap: crustTex, bumpScale: 2, roughness: .85 });
    const botMat = new THREE.MeshStandardMaterial({ color: 0xd8a35a, roughness: 1 });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .3, 96, 1), [crustMat, topMat, botMat]);
    base.position.y = -.15; base.receiveShadow = true; base.castShadow = true; pz.add(base);

    // everything that is "detail" (raised crust, cuts, toppings)
    const detail = new THREE.Group(); detail.visible = !photo; pz.add(detail);

    const ringGeo = new THREE.TorusGeometry(R - .2, .26, 24, 128); ringGeo.rotateX(Math.PI / 2); ringGeo.scale(1, .65, 1);
    const ring = new THREE.Mesh(ringGeo, crustMat); ring.position.y = .02; ring.castShadow = ring.receiveShadow = true; detail.add(ring);

    const cutMat = new THREE.MeshStandardMaterial({ color: 0x5a3414, roughness: 1 });
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8;
      const cut = new THREE.Mesh(new THREE.BoxGeometry(.035, .24, .5), cutMat);
      cut.position.set(Math.cos(a) * (R - .2), .04, Math.sin(a) * (R - .2)); cut.rotation.y = -a; detail.add(cut);
    }

    /* --- toppings --- */
    const placed = [];
    const spot = (r, minR, maxR) => {
      for (let k = 0; k < 120; k++) {
        const a = rnd(0, 6.283), d = Math.sqrt(rnd(minR * minR, maxR * maxR));
        const x = Math.cos(a) * d, z = Math.sin(a) * d;
        if (placed.every(p => Math.hypot(p.x - x, p.z - z) >= (p.r + r) * .9)) { placed.push({ x, z, r }); return [x, z]; }
      }
      return null;
    };
    const put = (mesh, p, y) => {
      if (!p) return;
      mesh.position.set(p[0], y, p[1]); mesh.rotation.y = rnd(0, 6.283);
      mesh.castShadow = mesh.receiveShadow = true; detail.add(mesh);
    };

    const pepMat = new THREE.MeshStandardMaterial({ map: pepTex, bumpMap: pepTex, bumpScale: 1.5, roughness: .38, metalness: .05, side: THREE.DoubleSide });
    const pepGeo = r => {
      const pts = [], n = 14;
      for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector2(r * t + .0001, .035 + .1 * t * t * t)); }
      pts.push(new THREE.Vector2(r, 0));
      return new THREE.LatheGeometry(pts, 40);
    };
    for (let i = 0; i < 9; i++) {
      const r = rnd(.40, .48), m = new THREE.Mesh(pepGeo(r), pepMat);
      put(m, spot(r, 0, 2.3), -.005);
      m.rotation.x = rnd(-.05, .05); m.rotation.z = rnd(-.05, .05);
    }

    const mush = new THREE.Shape();
    mush.moveTo(-.34, -.08); mush.absarc(0, -.08, .34, Math.PI, 0, true);
    mush.lineTo(.12, -.08); mush.lineTo(.12, -.34); mush.lineTo(-.12, -.34); mush.lineTo(-.12, -.08); mush.closePath();
    const mushGeo = new THREE.ExtrudeGeometry(mush, { depth: .06, bevelEnabled: false }); mushGeo.rotateX(-Math.PI / 2);
    const mushMat = new THREE.MeshStandardMaterial({ color: 0xdcc8a4, roughness: .75 });
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(mushGeo, mushMat), s = rnd(.8, 1.1); m.scale.set(s, 1, s); put(m, spot(.32 * s, 0, 2.4), .0); }

    const oliveGeo = new THREE.TorusGeometry(.13, .05, 10, 24); oliveGeo.rotateX(Math.PI / 2);
    const oliveMat = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: .35 });
    for (let i = 0; i < 9; i++) put(new THREE.Mesh(oliveGeo, oliveMat), spot(.17, 0, 2.45), .045);

    const pepperGeo = new THREE.TorusGeometry(.22, .04, 8, 20, Math.PI * 1.3); pepperGeo.rotateX(Math.PI / 2);
    const pepperMat = new THREE.MeshStandardMaterial({ color: 0x3a9a3a, roughness: .45 });
    for (let i = 0; i < 7; i++) put(new THREE.Mesh(pepperGeo, pepperMat), spot(.24, 0, 2.4), .04);

    const leaf = new THREE.Shape();
    leaf.moveTo(0, 0); leaf.bezierCurveTo(.28, .12, .3, .55, 0, .85); leaf.bezierCurveTo(-.3, .55, -.28, .12, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leaf, { depth: .015, bevelEnabled: false }); leafGeo.rotateX(-Math.PI / 2);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: .6, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(leafGeo, leafMat), s = rnd(.55, .75); m.scale.set(s, s, s); put(m, spot(.35 * s, 0, 2.2), .03); m.rotation.x = rnd(-.12, .12); }

    /* photo mode: wrap a real top-down photo onto the disc */
    if (photo) {
      new THREE.TextureLoader().load(CONFIG.pizzaImage, tex => {
        tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
        topMat.map = tex; topMat.bumpMap = null; topMat.needsUpdate = true;
      }, undefined, () => { detail.visible = true; });
    }

    /* shadow on the "table" */
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .38 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -.31; floor.receiveShadow = true; sc.add(floor);

    /* --- camera, drag, loop --- */
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
    let tilt = 52 * Math.PI / 180, spin = 0, dist = 15.5, dragging = false, lx = 0, ly = 0, visible = true;
    const placeCam = () => { camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist); camera.lookAt(0, 0, 0); };
    const resize = () => {
      const w = host.clientWidth || 400, h = host.clientHeight || 440;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      dist = Math.max(15.5, (7.8 / camera.aspect) / (2 * Math.tan(16 * Math.PI / 180)));
    };
    host.appendChild(cv);
    resize();
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(host);

    host.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; host.setPointerCapture && host.setPointerCapture(e.pointerId); });
    host.addEventListener('pointermove', e => {
      if (!dragging) return;
      spin += (e.clientX - lx) * .012;
      // على اللمس السحب لفوق/تحت بيعمل سكرول للصفحة، فمش بنغيّر الميل
      if (e.pointerType !== 'touch') tilt = Math.min(80 * Math.PI / 180, Math.max(22 * Math.PI / 180, tilt + (e.clientY - ly) * .006));
      lx = e.clientX; ly = e.clientY;
    });
    const up = () => dragging = false;
    host.addEventListener('pointerup', up); host.addEventListener('pointerleave', up); host.addEventListener('pointercancel', up);
    new IntersectionObserver(es => visible = es[0].isIntersecting).observe(host);

    (function loop(now) {
      requestAnimationFrame(loop);
      if (!visible) return;
      if (!dragging) spin += .004;
      pz.rotation.y = spin; pz.position.y = Math.sin(now / 900) * .08;
      placeCam(); renderer.render(sc, camera);
    })(performance.now());

    $('#pizza').style.display = 'none';
    host.querySelectorAll('.float').forEach(f => f.style.display = 'none');
    return true;
  } catch (err) {
    console.warn('3D pizza fallback:', err);
    try { renderer && renderer.dispose(); } catch (e) {}
    return false;
  }
}
