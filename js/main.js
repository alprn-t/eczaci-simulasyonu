// Kontroller ve ana döngü.
window.C = { focus: null, keys: {}, lock: false, is: null, otur: null, yer: null, kos: false };
window.BOOT = () => {
  const cv = document.getElementById('gl'), pl = G.pl = { x: 0, z: 3, yaw: Math.PI, pitch: 0, bob: 0, st: 0 }, K = C.keys, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), tmp = new THREE.Vector3(), q1 = new THREE.Quaternion(), mL = new THREE.Matrix4();
  W.init(cv); M.kur(); W.koseler(); W.tema({ ad: 'Şifa Eczanesi', ...G.TEMA }); W.esyaKur([]); M.yerles(); W.kedi = W.kediYap(); W.el = W.elYap(); W.upd.push(dt => { W.kedi.upd(dt); W.el.upd(dt); }); UI.init(); ray.far = 2.9; let hot = null, look = null, noLock = false, mx = innerWidth / 2, my = innerHeight / 2, camP = new THREE.Vector3(3, 2.2, 15), foc = 0;
  C.size = () => { W.cam.fov = +UI.set.fov || 68; W.resize(innerWidth, innerHeight, UI.set.q); }; addEventListener('resize', C.size); C.size();
  C.unlock = () => { C.dok.sil(); for (const k in K) K[k] = false; if (document.pointerLockElement) document.exitPointerLock(); };
  C.reset = () => { foc = 0; C.focus = null; C.is = null; C.otur = null; };
  C.mesgul = (sn, cb) => { C.is = { t: sn, cb }; };
  const play = () => G.run && !UI.cur && !C.is && !document.body.classList.contains('menu');
  // fare: oyun açıkken imleç kendiliğinden kilitlenir; kilit verilmezse fareyi oynatmak yine bakışı çevirir
  let dene = 0; const lock = () => { if (noLock || C.touch || C.lock || !play()) return; const ol = () => { if (++dene < 9) setTimeout(lock, 450); else dene = 0; }; try { const r = cv.requestPointerLock(); if (r && r.then) r.then(() => { dene = 0; }, ol); } catch { noLock = true; } };
  document.addEventListener('pointerlockchange', () => { const was = C.lock; C.lock = document.pointerLockElement === cv; document.body.classList.toggle('locked', C.lock); if (C.lock && !play()) document.exitPointerLock(); if (was && !C.lock && play() && !N.dolu()) UI.pause(); });
  C.tam = () => { const d = document, el = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) return (d.exitFullscreen || d.webkitExitFullscreen).call(d); const f = el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return UI.P.kur && UI.P.kur(); try { const r = f.call(el); if (r && r.then) r.then(() => { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => { }); if (C.touch && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); }, () => { }); } catch { } };
  const turn = (dx, dy, k = .0022) => { pl.yaw -= dx * k * UI.set.sens * (UI.set.inx ? -1 : 1); pl.pitch = Math.max(-1.45, Math.min(1.45, pl.pitch - dy * k * UI.set.sens * (UI.set.iny ? -1 : 1))); };
  document.addEventListener('mousemove', e => { if (C.lock) turn(e.movementX, e.movementY); else if (!C.touch && play() && e.target === cv) { mx = e.clientX; my = e.clientY; turn(e.movementX, e.movementY, .0032); } });
  const use = () => { if (!play()) return; if (C.yer) return C.yerKoy(); if (C.raf) return C.rafKoy(); if (hot) G.act(hot.userData.id); };
  cv.addEventListener('pointercancel', e => C.dok.cik(e)); cv.addEventListener('pointerdown', e => { if (!play()) return; if (e.pointerType !== 'mouse') { try { cv.setPointerCapture(e.pointerId); } catch { } return C.dok.in(e); } if (C.touch) { C.touch = false; document.body.classList.remove('touch'); } if (e.button === 0) use(); if (C.lock) return; lock(); return; look = { id: e.pointerId, x: e.clientX, y: e.clientY, d: 0, t: performance.now() }; mx = e.clientX; my = e.clientY; try { cv.setPointerCapture(e.pointerId); } catch { } });
  cv.addEventListener('pointermove', e => { if (C.lock) return; if (e.pointerType !== 'mouse') return play() && C.dok.git(e); if (e.pointerType === 'mouse') { mx = e.clientX; my = e.clientY; } if (!look || look.id !== e.pointerId) return; const dx = e.clientX - look.x, dy = e.clientY - look.y; look.d += Math.abs(dx) + Math.abs(dy); look.x = e.clientX; look.y = e.clientY; if (play()) turn(-dx, -dy, .0045); });
  cv.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') return C.dok.cik(e); if (!look || look.id !== e.pointerId) return; const tap = look.d < 8; look = null; if (!play()) return; if (tap) { mx = e.clientX; my = e.clientY; aim(); if (hot || C.yer || C.raf) use(); else lock(); } });
  addEventListener('keydown', e => {
    if (e.code === 'F11') { e.preventDefault(); if (!e.repeat) C.tam(); return; }
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.code !== 'Escape') return; if (e.code === 'Escape') { if (UI.cur) { UI.close(); e.preventDefault(); } else if (C.yer) { C.yerBit(); } else if (C.raf) { C.rafBit(); } else if (play()) UI.pause(); return; }
    if (UI.cur || !G.run || document.body.classList.contains('menu')) return; K[e.code] = true; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; if (!C.lock && !C.touch) { dene = 0; lock(); }
    if (e.code === 'KeyE' || e.code === 'Space') use(); if (e.code === 'Tab') UI.toggleTasks(); if (e.code === 'KeyR') C.yer ? C.yerDon() : C.raf ? C.rafBit() : G.back(); if (play() && !C.yer) { if (e.code === 'KeyG' && !C.raf) C.birak(); if (e.code === 'KeyQ') C.degis(1); if (e.code === 'KeyF') C.raf ? C.rafBit() : hot && hot.userData.id.startsWith('p:') ? C.rafAl(hot.userData.id.slice(2)) : UI.toast('Taşımak istediğin ürüne bakıp F’ye bas'); } if (e.code === 'KeyT') UI.ff(); if (e.code === 'KeyY') UI.P.yonet(); if (e.code === 'KeyC' && M.on) UI.P.sohbet(); if (M.on && /^Digit[1-6]$/.test(e.code)) N.hizli(+e.code[5] - 1);
  });
  addEventListener('keyup', e => { K[e.code] = false; }); addEventListener('blur', () => { for (const k in K) K[k] = false; }); addEventListener('pagehide', () => { if (G.run) G.save(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && G.run) G.save(); });
  // dokunmatik kumanda
  C.use = use; C.play = play; C.turn = turn; C.dok.kur();
  if (matchMedia('(pointer:coarse)').matches) { C.touch = true; document.body.classList.add('touch'); }

  // bakılan doğrultu: kilitliyken ekran ortası, değilse imleç
  C.nisan = r => { const n = C.touch && C.nokta; v2.set(n ? n[0] : 0, n ? n[1] : 0); W.cam.updateMatrixWorld(); r.setFromCamera(v2, W.cam); }; C.hot = () => hot && hot.userData.id; addEventListener('wheel', e => { if (play() && !C.yer && !C.raf) C.degis(Math.sign(e.deltaY)); }, { passive: true });
  const aim = () => { v2.set(0, 0); ray.setFromCamera(v2, W.cam); const h = ray.intersectObjects(W.hits, false).find(h => !h.object.userData.off); hot = h ? h.object : null; if (hot && hot.userData.id.startsWith('miad:') && !G.S) hot = null; };
  const label = () => { if (!hot) return ''; const { id, label } = hot.userData; if (id.startsWith('p:')) { const k = id.slice(2), c = G.S.cart.find(c => c.pid === k), p = D.P[k]; return c ? `Yerleştir: ${D.pn(k)} (${c.q} kutu)` : `${D.pn(k)} <small>${p.form} · stok ${G.qty(k)} · ${G.tl(p.fiyat)}</small>`; } if (id === 'crate' && !G.S.deliv.length && !G.S.cart.length) return ''; if (id === 'kedi' && W.kedi.sev) return ''; if (id === 'shutter') return G.S.d.done.shutter ? 'Kepengi indir' : 'Kepengi aç'; return typeof label === 'function' ? label() : label; };
  const blocked = (x, z) => { const r = .24; if (z < -7.8) return true; if (z >= 6.3) { const g = W.ortak(x, z); return Math.abs(g[0]) > 24 || g[1] < 6.3 || g[1] > 20.1 || W.solids.some(s => x > s[0] - .22 && x < s[1] + .22 && z > s[2] - .22 && z < s[3] + .22); } if (Math.abs(x) > 6.75) return true; if (z > 5.7 && W.shut > .1 && z < 6.6 && !(N.misafir && !M.isci && Math.abs(x) < .75)) return true; for (const s of W.solids) if (x > s[0] - r && x < s[1] + r && z > s[2] - r && z < s[3] + r) return true; return false; };
  C.blocked = blocked;
  let oyn = false, last = performance.now(), menuT = 0, step = 0, goz = 1.62, fo = 0, fn = 0;
  // yavaş cihazda görüntü ölçeğini kendiliğinden düşürür
  const olc = ms => { if (UI.set.oto === false || UI.set.fps || document.hidden || !document.hasFocus() || ms > 500) return; fo += ms; if (++fn < 90) return; const a = fo / fn; fo = fn = 0; if (a > (C.touch ? 27 : 42) && (UI.set.q > .5 || UI.set.ef !== false)) { if (UI.set.ef !== false && !C.touch) UI.set.ef = false; else UI.set.q = UI.set.q > .75 ? .75 : .5; C.size(); UI.saveSet(); UI.toast('Akıcılık için görüntü ölçeği düşürüldü'); } };
  C.gozY = () => 1.62 * (.35 + .65 * D.boyKil(UI.set.cins || 'e', D.karKod())[0] / 174);
  const loop = now => {
    if (UI.set.fps && now - last < 1000 / UI.set.fps - 3) return requestAnimationFrame(loop);
    if (!document.body.classList.contains('menu')) olc(now - last); const dt = Math.min(.1, (now - last) / 1000); last = now; const cam = W.cam, menu = document.body.classList.contains('menu');
    if (menu) { menuT += dt; if (!G.run) { W.shutT = 0; W.shut = Math.min(W.shut, .02); W.lit = 1; W.setTime(UI.vitAc ? 930 : 1120); } const a = Math.sin(menuT * .09) * 3.2, wide = innerWidth > innerHeight; cam.position.set((wide ? -1.5 : 0) + a, 2.1 + Math.sin(menuT * .13) * .25, wide ? 14.6 : 16.5); cam.lookAt(wide ? -3.6 + a * .3 : a * .2, wide ? 2.6 : 1.4, 5); UI.vitrin(cam, dt); }
    else if (G.S) {
      const oy = play(); if (oy !== oyn) { oyn = oy; if (oy) { dene = 0; mx = innerWidth / 2; my = innerHeight / 2; lock(); } }
      if (oy && !C.lock && !C.touch) { const k = innerWidth * .05, x = mx < k ? 1 - mx / k : mx > innerWidth - k ? -(1 - (innerWidth - mx) / k) : 0; if (x) pl.yaw += x * dt * 1.8; }
      if (oy) {
        let f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0), s = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0); const joy = C.jy; if (joy) { f = -joy.y; s = joy.x; } if (f || s) C.yol = null; else { const y = C.yurut(dt); if (y) [f, s] = y; if (!play()) f = s = 0; } const l = Math.hypot(f, s); if (l > 1) { f /= l; s /= l; } if (C.otur && l > .2) { if (C.otur.geri) pl.z = C.otur.geri; else if (C.otur.kalk) [pl.x, pl.z] = C.otur.kalk; else pl.z = Math.min(pl.z, 4.55); C.otur = null; }
        const yor = G.ben.en < 20; C.kos = (K.ShiftLeft || K.ShiftRight || (joy && joy.kos) || (C.yol && (C.zn || C.yol.L.length > 2))) && l > .1 && !yor; const sp = C.otur ? 0 : (C.kos ? 4.3 : joy ? 3.2 : 2.8) * (yor ? .68 : 1) * (G.S.upg.ayak ? 1.25 : 1) * dt, sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), dx = (-sn * f + cs * s) * sp, dz = (-cs * f - sn * s) * sp; const ic = blocked(pl.x, pl.z); if (ic || !blocked(pl.x + dx, pl.z)) pl.x += dx; if (ic || !blocked(pl.x, pl.z + dz)) pl.z += dz; if (C.otur) { pl.x = C.otur.x; pl.z = C.otur.z; G.ben.en = Math.min(100, G.ben.en + dt * 2.2); } if (l > .1 && sp) { pl.bob += sp * 2.4; if (pl.bob - step > Math.PI) { step = pl.bob; SND.step(pl.z > 6.2 ? 'dis' : 'ic'); } }
      }
      if (C.is && (C.is.t -= dt) <= 0) { const f = C.is.cb; C.is = null; f && f(); } G.tick(dt); W.setTime(G.S.t); goz += ((C.otur ? 1.12 : C.gozY()) - goz) * Math.min(1, dt * 6);
      tmp.set(pl.x, goz + Math.sin(pl.bob * 2) * .018, pl.z); foc += ((C.focus ? 1 : 0) - foc) * Math.min(1, dt * 6); if (C.focus) C.lastF = C.focus; cam.rotation.set(pl.pitch, pl.yaw, 0); cam.position.copy(tmp);
      if (foc > .005 && C.lastF) { const F = C.lastF; camP.set(...F.p); mL.lookAt(camP, tmp.set(...F.l), cam.up); q1.setFromRotationMatrix(mL); cam.position.lerp(camP, foc); cam.quaternion.slerp(q1, foc); }
      if (play()) { cam.updateMatrixWorld(); if (C.yer) { hot = null; C.yerUpd(); UI.prompt(''); } else if (C.raf) { hot = null; C.rafUpd(dt); UI.prompt(''); } else { aim(); UI.prompt(label()); } C.dok.ciz(!C.yer && !C.raf && hot && label() ? hot.userData.id : ''); } else UI.prompt('');
      W.el.tasi(G.S.basket.map(b => b.pid), play() && !C.raf); SND.ortam(pl.z < 6.2 ? 1 : 0, !UI.cur);
    }
    N.tick && N.tick(dt); M.tick(dt); UI.frame(dt); W.render(dt); requestAnimationFrame(loop);
  };
  UI.main(); requestAnimationFrame(loop);
};
