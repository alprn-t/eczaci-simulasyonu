// Kontroller ve ana döngü.
window.C = { focus: null, keys: {}, lock: false, is: null, otur: null, yer: null, kos: false };
window.BOOT = () => {
  const cv = document.getElementById('gl'), pl = G.pl = { x: 0, z: 3, yaw: Math.PI, pitch: 0, bob: 0, st: 0 }, K = C.keys, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), tmp = new THREE.Vector3(), q1 = new THREE.Quaternion(), mL = new THREE.Matrix4();
  W.init(cv); M.kur(); W.koseler(); W.tema({ ad: 'Şifa Eczanesi', ...G.TEMA }); W.esyaKur([]); M.yerles(); W.kedi = W.kediYap(); W.el = W.elYap(); W.upd.push(dt => { W.kedi.upd(dt); W.el.upd(dt); }); UI.init(); ray.far = 2.9; let hot = null, joy = null, look = null, noLock = false, mx = innerWidth / 2, my = innerHeight / 2, camP = new THREE.Vector3(3, 2.2, 15), foc = 0;
  C.size = () => W.resize(innerWidth, innerHeight, UI.set.q); addEventListener('resize', C.size); C.size();
  C.unlock = () => { for (const k in K) K[k] = false; if (document.pointerLockElement) document.exitPointerLock(); };
  C.reset = () => { foc = 0; C.focus = null; C.is = null; C.otur = null; };
  C.mesgul = (sn, cb) => { C.is = { t: sn, cb }; };
  const play = () => G.run && !UI.cur && !C.is && !document.body.classList.contains('menu');
  const lock = () => { if (noLock || C.touch) return; try { const r = cv.requestPointerLock(); if (r && r.catch) r.catch(() => { }); } catch { noLock = true; } };
  document.addEventListener('pointerlockchange', () => { const was = C.lock; C.lock = document.pointerLockElement === cv; document.body.classList.toggle('locked', C.lock); if (was && !C.lock && play() && !N.dolu()) UI.pause(); });
  document.addEventListener('pointerlockerror', () => { noLock = true; });
  const turn = (dx, dy, k = .0022) => { pl.yaw -= dx * k * UI.set.sens; pl.pitch = Math.max(-1.45, Math.min(1.45, pl.pitch - dy * k * UI.set.sens)); };
  document.addEventListener('mousemove', e => { if (C.lock) turn(e.movementX, e.movementY); });
  const use = () => { if (!play()) return; if (C.yer) return C.yerKoy(); if (C.raf) return C.rafKoy(); if (hot) G.act(hot.userData.id); };
  cv.addEventListener('pointerdown', e => { if (!play()) return; if (e.pointerType === 'touch') { C.touch = true; document.body.classList.add('touch'); } if (C.lock) { if (e.button === 0) use(); return; } look = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now() }; mx = e.clientX; my = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { } });
  cv.addEventListener('pointermove', e => { if (C.lock) return; if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } if (!look || look.id !== e.pointerId) return; const dx = e.clientX - look.x, dy = e.clientY - look.y; look.d += Math.abs(dx) + Math.abs(dy); look.x = e.clientX; look.y = e.clientY; if (play()) turn(-dx, -dy, .0045); });
  cv.addEventListener('pointerup', e => { if (!look || look.id !== e.pointerId) return; const tap = look.d < 8; look = null; if (!play()) return; if (tap) { mx = e.clientX; my = e.clientY; aim(); if (hot || C.yer || C.raf) use(); else lock(); } });
  addEventListener('keydown', e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.code !== 'Escape') return; if (e.code === 'Escape') { if (UI.cur) { UI.close(); e.preventDefault(); } else if (C.yer) { C.yerBit(); } else if (C.raf) { C.rafBit(); } else if (play()) UI.pause(); return; }
    if (UI.cur || !G.run || document.body.classList.contains('menu')) return; K[e.code] = true; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Space') use(); if (e.code === 'Tab') UI.toggleTasks(); if (e.code === 'KeyR') C.yer ? C.yerDon() : C.raf ? C.rafBit() : G.back(); if (play() && !C.yer) { if (e.code === 'KeyG' && !C.raf) C.birak(); if (e.code === 'KeyQ') C.degis(1); if (e.code === 'KeyF') C.raf ? C.rafBit() : hot && hot.userData.id.startsWith('p:') ? C.rafAl(hot.userData.id.slice(2)) : UI.toast('Taşımak istediğin ürüne bakıp F’ye bas'); } if (e.code === 'KeyT') UI.ff(); if (e.code === 'KeyY') UI.P.yonet(); if (e.code === 'KeyC' && M.on) UI.P.sohbet(); if (M.on && /^Digit[1-6]$/.test(e.code)) N.hizli(+e.code[5] - 1);
  });
  addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; }); addEventListener('pagehide', () => { if (G.run) G.save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.run) G.save(); });
  // dokunmatik kumanda
  const J = document.getElementById('joy'), nub = J.firstElementChild; J.addEventListener('pointerdown', e => { const r = J.getBoundingClientRect(); joy = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, x: 0, y: 0 }; J.setPointerCapture(e.pointerId); e.preventDefault(); }); J.addEventListener('pointermove', e => { if (!joy || joy.id !== e.pointerId) return; let x = (e.clientX - joy.cx) / 46, y = (e.clientY - joy.cy) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; nub.style.transform = `translate(${x * 34}px,${y * 34}px)`; }); for (const n of ['pointerup', 'pointercancel']) J.addEventListener(n, () => { joy = null; nub.style.transform = ''; }); document.getElementById('usebtn').onclick = use;
  if (matchMedia('(pointer:coarse)').matches) { C.touch = true; document.body.classList.add('touch'); }

  // bakılan doğrultu: kilitliyken ekran ortası, değilse imleç
  C.nisan = r => { const free = !C.lock && !C.touch; v2.set(free ? mx / innerWidth * 2 - 1 : 0, free ? 1 - my / innerHeight * 2 : 0); W.cam.updateMatrixWorld(); r.setFromCamera(v2, W.cam); }; C.hot = () => hot && hot.userData.id; addEventListener('wheel', e => { if (play() && !C.yer && !C.raf) C.degis(Math.sign(e.deltaY)); }, { passive: true });
  const aim = () => { const free = !C.lock && !C.touch; v2.set(free ? mx / innerWidth * 2 - 1 : 0, free ? 1 - my / innerHeight * 2 : 0); if (C.touch && look === null && mx && performance.now() - (C.tapT || 0) < 0) v2.set(0, 0); ray.setFromCamera(v2, W.cam); const h = ray.intersectObjects(W.hits, false).find(h => !h.object.userData.off); hot = h ? h.object : null; if (hot && hot.userData.id.startsWith('miad:') && !G.S) hot = null; };
  const label = () => { if (!hot) return ''; const { id, label } = hot.userData; if (id.startsWith('p:')) { const k = id.slice(2), c = G.S.cart.find(c => c.pid === k), p = D.P[k]; return c ? `Yerleştir: ${D.pn(k)} (${c.q} kutu)` : `${D.pn(k)} <small>${p.form} · stok ${G.qty(k)} · ${G.tl(p.fiyat)}</small>`; } if (id === 'crate' && !G.S.deliv.length && !G.S.cart.length) return ''; if (id === 'kedi' && W.kedi.sev) return ''; if (id === 'shutter') return G.S.d.done.shutter ? 'Kepengi indir' : 'Kepengi aç'; return typeof label === 'function' ? label() : label; };
  const blocked = (x, z) => { const r = .24; if (z < -7.8) return true; if (z >= 6.3) { const g = W.ortak(x, z); return Math.abs(g[0]) > 24 || g[1] < 6.3 || g[1] > 20.1 || W.solids.some(s => x > s[0] - .22 && x < s[1] + .22 && z > s[2] - .22 && z < s[3] + .22); } if (Math.abs(x) > 6.75) return true; if (z > 5.7 && W.shut > .1 && z < 6.6) return true; for (const s of W.solids) if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r) return true; return false; };
  C.blocked = blocked;
  let last = performance.now(), menuT = 0, step = 0, goz = 1.62, fo = 0, fn = 0;
  // yavaş cihazda görüntü ölçeğini kendiliğinden düşürür
  const olc = ms => { if (UI.set.oto === false || document.hidden || !document.hasFocus() || ms > 500) return; fo += ms; if (++fn < 90) return; const a = fo / fn; fo = fn = 0; if (a > 42 && (UI.set.q > .5 || UI.set.ef !== false)) { if (UI.set.ef !== false && !C.touch) UI.set.ef = false; else UI.set.q = UI.set.q > .75 ? .75 : .5; C.size(); UI.saveSet(); UI.toast('Akıcılık için görüntü ölçeği düşürüldü'); } };
  const loop = now => {
    if (!document.body.classList.contains('menu')) olc(now - last); const dt = Math.min(.1, (now - last) / 1000); last = now; const cam = W.cam, menu = document.body.classList.contains('menu');
    if (menu) { menuT += dt; if (!G.run) { W.shutT = 0; W.shut = Math.min(W.shut, .02); W.lit = 1; W.setTime(1120); } const a = Math.sin(menuT * .09) * 3.2, wide = innerWidth > innerHeight; cam.position.set((wide ? -1.5 : 0) + a, 2.1 + Math.sin(menuT * .13) * .25, wide ? 14.6 : 16.5); cam.lookAt(wide ? -3.6 + a * .3 : a * .2, wide ? 2.6 : 1.4, 5); }
    else if (G.S) {
      if (play()) {
        let f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0), s = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); if (joy) { f = -joy.y; s = joy.x; } const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } if (C.otur && l > .2) { if (C.otur.geri) pl.z = C.otur.geri; else pl.z = Math.min(pl.z, 4.55); C.otur = null; }
        const yor = G.ben.en < 20; C.kos = (K.ShiftLeft || K.ShiftRight) && l > .1 && !yor; const sp = C.otur ? 0 : (C.kos ? 4.3 : joy ? 3.2 : 2.8) * (yor ? .68 : 1) * (G.S.upg.ayak ? 1.25 : 1) * dt, sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), dx = (-sn * f + cs * s) * sp, dz = (-cs * f - sn * s) * sp; const ic = blocked(pl.x, pl.z); if (ic || !blocked(pl.x + dx, pl.z)) pl.x += dx; if (ic || !blocked(pl.x, pl.z + dz)) pl.z += dz; if (C.otur) { pl.x = C.otur.x; pl.z = C.otur.z; G.ben.en = Math.min(100, G.ben.en + dt * 2.2); } if (l > .1 && sp) { pl.bob += sp * 2.4; if (pl.bob - step > Math.PI) { step = pl.bob; SND.step(pl.z > 6.2 ? 'dis' : 'ic'); } }
      }
      if (C.is && (C.is.t -= dt) <= 0) { const f = C.is.cb; C.is = null; f && f(); } G.tick(dt); W.setTime(G.S.t); goz += ((C.otur ? 1.12 : 1.62) - goz) * Math.min(1, dt * 6);
      tmp.set(pl.x, goz + Math.sin(pl.bob * 2) * .018, pl.z); foc += ((C.focus ? 1 : 0) - foc) * Math.min(1, dt * 6); if (C.focus) C.lastF = C.focus; cam.rotation.set(pl.pitch, pl.yaw, 0); cam.position.copy(tmp);
      if (foc > .005 && C.lastF) { const F = C.lastF; camP.set(...F.p); mL.lookAt(camP, tmp.set(...F.l), cam.up); q1.setFromRotationMatrix(mL); cam.position.lerp(camP, foc); cam.quaternion.slerp(q1, foc); }
      if (play()) { cam.updateMatrixWorld(); if (C.yer) { hot = null; C.yerUpd(); UI.prompt(''); } else if (C.raf) { hot = null; C.rafUpd(dt); UI.prompt(''); } else { aim(); UI.prompt(label()); } } else UI.prompt('');
      W.el.tasi(G.S.basket.map(b => b.pid), play() && !C.raf); SND.ortam(pl.z < 6.2 ? 1 : 0, !UI.cur);
    }
    N.tick && N.tick(dt); M.tick(dt); UI.frame(dt); W.render(dt); requestAnimationFrame(loop);
  };
  UI.main(); requestAnimationFrame(loop);
};
