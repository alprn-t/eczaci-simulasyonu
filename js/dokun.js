// Tablet ve telefon kumandası: dokunduğun yere yürür ve işi yapar; sol yarıda sürükleyince yürüyüş çubuğu, sağ yarıda bakış.
(() => {
  const P = new Map(), A = .2, X0 = -6.8, Z0 = -7.8, NX = 69, NZ = 85, ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3(), $ = i => document.getElementById(i); let J, nub, halka, jid = null;
  const kapali = new Uint8Array(NX * NZ), onc = new Int32Array(NX * NZ), uz = new Float32Array(NX * NZ), xy = i => [X0 + (i % NX) * A, Z0 + (i / NX | 0) * A];
  const isin = (x, y, far) => { v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); W.cam.updateMatrixWorld(); ray.setFromCamera(v2, W.cam); ray.far = far; }, ilk = () => { const h = ray.intersectObjects(W.hits, false).find(h => !h.object.userData.off); return h || null; };
  // oyuncudan başlayıp ulaşılan her kareye en kısa yolu bulur
  const yay = () => {
    const pl = G.pl, s = Math.round((pl.x - X0) / A) + Math.round((pl.z - Z0) / A) * NX; if (pl.x < X0 || pl.x > X0 + (NX - 1) * A || pl.z < Z0 || pl.z > Z0 + (NZ - 1) * A) return false;
    for (let i = 0; i < NX * NZ; i++) { const [x, z] = xy(i); kapali[i] = C.blocked(x, z) ? 1 : 0; uz[i] = 1e9; onc[i] = -1; } kapali[s] = 0; uz[s] = 0;
    const Q = Array.from({ length: 64 }, () => []); Q[0].push(s); let bos = 0; for (let b = 0; bos < 64; b++) { const q = Q[b & 63]; if (!q.length) { bos++; continue; } bos = 0; while (q.length) { const i = q.pop(); if ((uz[i] * 5 | 0) < b) continue; const x = i % NX, z = i / NX | 0; for (let dz = -1; dz < 2; dz++) for (let dx = -1; dx < 2; dx++) { if (!dx && !dz) continue; const nx = x + dx, nz = z + dz; if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ) continue; const j = nx + nz * NX; if (kapali[j] || (dx && dz && (kapali[x + nz * NX] || kapali[nx + z * NX]))) continue; const u = uz[i] + (dx && dz ? 1.414 : 1); if (u < uz[j] - 1e-4) { uz[j] = u; onc[j] = i; Q[(u * 5 | 0) & 63].push(j); } } } }
    return true;
  };
  const yolYap = (i, son) => { const L = [son || xy(i)]; let k = i; while (onc[k] >= 0) { k = onc[k]; L.push(xy(k)); } L.reverse(); L.shift();
    // düz görülen ara noktaları at
    const d = [], acik = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .1); for (let t = 1; t <= n; t++) if (C.blocked(a[0] + (b[0] - a[0]) * t / n, a[1] + (b[1] - a[1]) * t / n)) return false; return true; }; let a = [G.pl.x, G.pl.z], n = 0; while (n < L.length) { let m = n; for (let t = L.length - 1; t > n; t--) if (acik(a, L[t])) { m = t; break; } d.push(a = L[m]); n = m + 1; } return d; };
  const yer = o => o.getWorldPosition(new THREE.Vector3()), goz = (x, z, t) => Math.hypot(x - t.x, C.gozY() - t.y, z - t.z);
  const gorur = (x, z, o, t) => { ray.set(v3.set(x, C.gozY(), z), new THREE.Vector3(t.x - x, t.y - C.gozY(), t.z - z).normalize()); ray.far = 2.9; const h = ilk(); return h && h.object.userData.id === o.userData.id; };
  const git = (o, sf = 0) => { // nesnenin yanına yürü, varınca kullan
    const t = yer(o); if (goz(G.pl.x, G.pl.z, t) < 2.3 && gorur(G.pl.x, G.pl.z, o, t)) { C.yol = { L: [], o, t, sf }; return true; } if (!yay()) return false;
    const a = []; for (let i = 0; i < NX * NZ; i++) if (uz[i] < 1e8) { const [x, z] = xy(i), d = goz(x, z, t); if (d < 2.6) a.push([uz[i] * A + Math.abs(Math.hypot(x - t.x, z - t.z) - 1.05) * 4, i, x, z]); } a.sort((p, q) => p[0] - q[0]);
    const k = a.slice(0, 160).find(k => gorur(k[2], k[3], o, t)); if (!k) return false; C.yol = { L: yolYap(k[1]), o, t, sf, z: 0 }; iz(k[2], k[3]); return true;
  };
  const gitYer = (x, z) => { if (!yay()) return false; let en = .7, k = -1; for (let i = 0; i < NX * NZ; i++) if (uz[i] < 1e8) { const [a, b] = xy(i), d = Math.hypot(a - x, b - z); if (d < en) { en = d; k = i; } } if (k < 0) return false; C.yol = { L: yolYap(k), z: 0 }; iz(...xy(k)); return true; };
  const iz = (x, z) => { if (!halka) { halka = new THREE.Mesh(new THREE.RingGeometry(.13, .2, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0162b, transparent: true, depthWrite: false })); halka.renderOrder = 3; W.scene.add(halka); } halka.position.set(x, .012, z); halka.visible = true; };
  const aci = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  // ana döngüden çağrılır: yürünecek yönü [ileri, yan] verir
  // zincir: “Götür”den sonra toplama, teslim ve ödeme arasında kendiliğinden yürür; çubuğa ya da başka yere dokunmak durdurur
  let son = '', kez = 0; const zin = () => C.touch && UI.set.zin !== false, devam = s => { C.bkl = s; };
  const zincir = dt => { if (!C.bkl || C.yol || C.is || UI.cur || (C.bkl -= dt) > 0) return; C.bkl = 0; const g = UI.tgt; if (!g || !/^(p:|pat:|pos$|till$|crate$)/.test(g)) return; const iz = g + '|' + G.S.basket.length + '|' + G.S.cart.length; if (iz === son && ++kez > 1) return; if (iz !== son) kez = 0; son = iz; C.zn = 1; C.hedefe(g); };
  C.yurut = dt => {
    zincir(dt);
    const Y = C.yol, pl = G.pl; if (!Y) { if (halka) halka.visible = false; return null; } if (halka) { halka.visible = !!Y.L.length; halka.material.opacity = .55 + Math.sin(performance.now() * .008) * .35; } Y.z = (Y.z || 0) + dt; if (Y.z > 14) { C.yol = null; return null; }
    while (Y.L.length && Math.hypot(Y.L[0][0] - pl.x, Y.L[0][1] - pl.z) < (Y.L.length > 1 ? .2 : .1)) Y.L.shift();
    if (Y.L.length) { const [x, z] = Y.L[0], d = Math.hypot(x - pl.x, z - pl.z), wx = (x - pl.x) / d, wz = (z - pl.z) / d; Y.en = Math.min(Y.en ?? 99, d); if (Y.ol === Y.L.length && d > Y.en + .02) Y.tk = (Y.tk || 0) + dt; else if (Y.ol === Y.L.length && Math.abs(d - (Y.od ?? 9)) < .002) Y.tk = (Y.tk || 0) + dt; else Y.tk = 0; if (Y.ol !== Y.L.length) { Y.en = d; Y.ol = Y.L.length; } Y.od = d; if (Y.tk > .7) { C.yol = null; return null; } if (!Y.bak) { pl.yaw += aci(pl.yaw, Math.atan2(-wx, -wz)) * Math.min(1, dt * 5); pl.pitch += (-.12 - pl.pitch) * Math.min(1, dt * 3); } const sn = Math.sin(pl.yaw), cs = Math.cos(pl.yaw), h = Math.min(1, d / .25 + .25); return [(-sn * wx - cs * wz) * h, (cs * wx - sn * wz) * h]; }
    if (!Y.o) { C.yol = null; return null; } if (!W.hits.includes(Y.o) || Y.o.userData.off) { C.yol = null; return null; }
    const t = yer(Y.o); if (goz(pl.x, pl.z, t) > 3.1) { const o = Y.o, s = Y.sf; C.yol = null; if (s < 2) git(o, s + 1); return null; } const ty = Math.atan2(-(t.x - pl.x), -(t.z - pl.z)), tp = Math.atan2(t.y - C.gozY(), Math.hypot(t.x - pl.x, t.z - pl.z)), a = aci(pl.yaw, ty), b = tp - pl.pitch; pl.yaw += a * Math.min(1, dt * 9); pl.pitch += b * Math.min(1, dt * 9);
    if (Math.abs(a) < .09 && Math.abs(b) < .12) { C.yol = null; G.act(Y.o.userData.id); if (C.zn && zin()) devam(.45); } return null;
  };
  C.hedefe = id => { const pl = G.pl, L = W.hits.filter(h => h.userData.id === id && !h.userData.off).map(h => [yer(h).distanceTo(v3.set(pl.x, 1.2, pl.z)), h]).sort((a, b) => a[0] - b[0]); for (const [, h] of L.slice(0, 3)) if (git(h)) return true; return false; };
  const dokun = (x, y) => {
    if (C.yer) return; if (C.raf) { C.nokta = [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2]; return; }
    C.zn = 0; C.bkl = 0; isin(x, y, 14); const h = ilk(); if (UI.set.yuru === false) { if (h && goz(G.pl.x, G.pl.z, yer(h.object)) < 3.1) G.act(h.object.userData.id); return; } if (h && git(h.object)) { SND.tus && SND.tus(); return; } const d = ray.ray.direction, o = ray.ray.origin; if (d.y < -.06) { const t = -o.y / d.y; if (t < 12 && gitYer(o.x + d.x * t, o.z + d.z * t)) return; } if (h && !gitYer(G.pl.x, G.pl.z)) UI.toast('Oraya gidilemiyor');
  };
  // yürüme alanı: serbest çubuk ekranın bir yarısında parmağın değdiği yerde açılır, sabit çubuk yerinde durur
  const solda = (x, y) => { if (UI.set.jsab) { const r = J.getBoundingClientRect(); return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) < r.width * .8; } return (UI.set.solak ? x > innerWidth * .58 : x < innerWidth * .42) && y > innerHeight * .25; };
  // ---------- düğmelerin yeri, boyutu, saydamlığı ----------
  const DG = { joy: 'Yürüme çubuğu', usebtn: 'Kullan', tbirak: 'Kutu düğmeleri', ubtn: 'Raf düzeni', corner: 'Menü düğmeleri', bottom: 'Eldeki kutular' };
  C.dug = () => { let st = $('dugs'); if (!st) { st = document.createElement('style'); st.id = 'dugs'; document.head.append(st); } const d = UI.set.dug || {}; st.textContent = Object.keys(DG).filter(k => d[k]).map(k => { const q = d[k], s = `body.touch #${k}`; return `${s}{scale:${q.s};filter:opacity(${q.o})}${q.x == null ? '' : `${s}:not(.ac){left:${(q.x * 100).toFixed(2)}%;top:${(q.y * 100).toFixed(2)}%;right:auto;bottom:auto;transform:none;translate:-50% -50%}`}`; }).join(''); document.body.classList.toggle('solak', !!UI.set.solak); };
  C.dugme = geri => {
    let sec = 'usebtn', tut = null; const B = document.body, p = $('panel'), al = k => { UI.set.dug = UI.set.dug || {}; return UI.set.dug[k] = UI.set.dug[k] || { s: 1, o: 1 }; }, isle = () => { C.dug(); for (const k in DG) $(k).classList.toggle('sec', k === sec); };
    const in_ = e => { if (e.target !== p) return; let en = null, ea = 1e9; for (const k in DG) { const r = $(k).getBoundingClientRect(); if (e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12 && r.width * r.height < ea) { en = k; ea = r.width * r.height; } } if (!en) return; const r = $(en).getBoundingClientRect(); tut = { dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, w: r.width / 2, h: r.height / 2 }; sec = en; try { p.setPointerCapture(e.pointerId); } catch { } UI.re(); isle(); };
    const git_ = e => { if (!tut) return; const W1 = innerWidth, H1 = innerHeight, s = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v)), q = al(sec); q.x = s(e.clientX - tut.dx, tut.w + 4, W1 - tut.w - 4) / W1; q.y = s(e.clientY - tut.dy, tut.h + 4, H1 - tut.h - 4) / H1; isle(); }, cik_ = () => { if (tut) { tut = null; UI.saveSet(); } };
    UI.open('dzn', 'Düğmeleri düzenle', () => { const q = (UI.set.dug || {})[sec] || { s: 1, o: 1 }; return `<p>Bir düğmeyi tutup istediğin yere sürükle. Seçili: <b>${DG[sec]}</b></p><div class="two"><label>Boyut<input type="range" min=".6" max="1.8" step=".05" value="${q.s}" data-i="boy"></label><label>Görünürlük<input type="range" min=".2" max="1" step=".05" value="${q.o}" data-i="say"></label></div><div class="row"><button data-a="bit" class="main">Bitti</button><button data-a="sif">Hepsini ilk yerine al</button></div>`; }, { boy: v => { al(sec).s = +v; isle(); UI.saveSet(); }, say: v => { al(sec).o = +v; isle(); UI.saveSet(); }, sif: () => { delete UI.set.dug; UI.saveSet(); isle(); }, bit: () => { UI.close(); geri && geri(); return false; } }, { hold: 1, close: () => { B.classList.remove('dzn'); p.removeEventListener('pointerdown', in_); p.removeEventListener('pointermove', git_); p.removeEventListener('pointerup', cik_); p.removeEventListener('pointercancel', cik_); for (const k in DG) $(k).classList.remove('sec'); } });
    B.classList.add('dzn', 'touch'); p.addEventListener('pointerdown', in_); p.addEventListener('pointermove', git_); p.addEventListener('pointerup', cik_); p.addEventListener('pointercancel', cik_); isle();
  };
  const cubuk = (p, e) => { let x = (e.clientX - p.x0) / 58, y = (e.clientY - p.y0) / 58; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } C.jy = { x, y, kos: l > 1.55 }; nub.style.transform = `translate(${x * 40}px,${y * 40}px)`; J.classList.toggle('kos', l > 1.55); };
  C.dok = {
    in: e => { C.touch = true; document.body.classList.add('touch'); P.set(e.pointerId, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, d: 0, t: performance.now(), sol: solda(e.clientX, e.clientY) }); },
    git: e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.d = Math.max(p.d, Math.hypot(p.x - p.x0, p.y - p.y0)); if (p.d < 11) return;
      if (p.sol && (jid === null || jid === e.pointerId)) { if (jid === null && UI.set.jsab) { const r = J.getBoundingClientRect(); p.x0 = r.left + r.width / 2; p.y0 = r.top + r.height / 2; jid = e.pointerId; C.yol = null; C.zn = 0; C.bkl = 0; } if (jid === null) { jid = e.pointerId; C.yol = null; C.zn = 0; C.bkl = 0; J.classList.add('ac'); J.style.left = Math.max(8, p.x0 - 68) + 'px'; J.style.top = Math.min(innerHeight - 144, p.y0 - 68) + 'px'; J.style.bottom = 'auto'; } cubuk(p, e); } else { if (C.yol) C.yol.bak = 1; C.nokta = null; C.turn(-dx, -dy, .0042); } },
    cik: e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); if (jid === e.pointerId) { jid = null; C.jy = null; nub.style.transform = ''; J.classList.remove('ac', 'kos'); J.style.cssText = ''; return; } if (e.type === 'pointerup' && p.d < 11 && performance.now() - p.t < 450 && C.play()) dokun(p.x, p.y); },
    sil: () => { P.clear(); jid = null; C.jy = null; C.yol = null; if (J) { nub.style.transform = ''; J.classList.remove('ac', 'kos'); J.style.cssText = ''; } },
    kur: () => {
      const od = G.odeme, kr = G.decide; G.odeme = p => { od(p); if (zin() && p.st === 'ode') devam(.6); }; G.decide = (...a) => { const r = kr(...a); if (zin() && r && r.ok) devam(.5); return r; };
      J = $('joy'); nub = J.firstElementChild; $('usebtn').onclick = () => { C.yol = null; C.use(); }; $('obj').addEventListener('click', () => { if (!C.touch || !C.play()) return; C.zn = 1; son = ''; if (!UI.tgt || !C.hedefe(UI.tgt)) UI.toast(UI.tgt ? 'Oraya yürüyerek git' : 'Şu an gidilecek bir iş yok'); });
      $('tasks').addEventListener('click', e => { const l = e.target.closest('[data-tg]'); if (!l || !C.touch || !C.play()) return; document.body.classList.remove('tl'); C.zn = 1; son = ''; if (!C.hedefe(l.dataset.tg)) UI.toast('Oraya yürüyerek git'); });
      for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => C.touch && e.preventDefault(), { passive: false }); document.addEventListener('contextmenu', e => C.touch && e.preventDefault());
      let uyan = null; const ac = () => { if (C.touch && !uyan && !document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(u => { uyan = u; u.addEventListener('release', () => uyan = null); }, () => { }); }; addEventListener('pointerup', ac);
    },
    // her karede: düğmelerin hâli
    son: '', ciz: id => { if (!C.touch) return; const s = (id ? 'h' : '') + (id && id.startsWith('p:') ? 'u' : '') + (M.on ? 'm' : ''); if (s === C.dok.son) return; C.dok.son = s; const b = document.body.classList; b.toggle('hedef', !!id); b.toggle('urun', s.includes('u')); b.toggle('mah', M.on); }
  };
})();
