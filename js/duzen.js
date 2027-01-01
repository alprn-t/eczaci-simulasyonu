// Kutu taşıma, istediğin yere bırakma ve kendi raf düzenini kurma.
(() => {
  const T = THREE, P = D.P, ray = new T.Raycaster(), a = new T.Vector3(), b = new T.Vector3(), n3 = new T.Matrix3(), AS = new T.Vector3(0, -1, 0), YK = {}, ucan = []; const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const yerde = () => G.S.yerde || (G.S.yerde = []);

  // ---------- bırakılan kutuların görüntüsü ----------
  const sahne0 = G.sahne; G.sahne = () => { sahne0(); const S = G.S, r = JSON.stringify(S.raf || {}) + Object.keys(P).filter(k => !G.qty(k)); if (G.son.raf !== r) { G.son.raf = r; W.diz(S.raf || {}); }
    const L = yerde(), v = {}; for (const k of L) { if (!P[k.pid]) continue; v[k.id] = 1; if (YK[k.id]) continue; const m = W.kutuYap(k.pid), o = YK[k.id] = { m, h: W.hit('kt:' + k.id, `Al: ${D.pn(k.pid)}`, m.userData.w + .04, m.userData.h + .05, m.userData.d + .04, 0, 0, 0, 0, m) }; m.position.set(k.x, k.y + m.userData.h / 2, k.z); m.rotation.set(0, k.r, 0); W.scene.add(m); if (o.ben !== 0 && at_ && at_.id === k.id) { ucan.push({ m, t: 0, a: at_.a, b: m.position.clone(), r: k.r }); m.position.copy(at_.a); at_ = null; } }
    for (const id in YK) if (!v[id]) { W.scene.remove(YK[id].m); W.hits = W.hits.filter(h => h !== YK[id].h); delete YK[id]; } };
  let at_ = null; W.upd.push(dt => { for (let i = ucan.length; i--;) { const u = ucan[i]; u.t += dt / .38; const t = Math.min(1, u.t), d = Math.max(0, u.a.y - u.b.y); u.m.position.lerpVectors(u.a, u.b, t); u.m.position.y = u.a.y + .1 * 4 * t * (1 - t) - d * t * t + Math.min(0, u.b.y - u.a.y + d) * t; u.m.rotation.set((1 - t) * 1.1, u.r + (1 - t) * .8, (1 - t) * .5); if (t >= 1) { u.m.position.copy(u.b); u.m.rotation.set(0, u.r, 0); SND.dus(); ucan.splice(i, 1); } } });

  // ---------- bırakma: baktığın yüzeye, yoksa altına düşer ----------
  let KT = null; const kati = () => { if (!KT) { KT = []; const yok = new Set(W.hits); W.scene.traverse(o => { if (o.isMesh && !o.isSkinnedMesh && !yok.has(o) && !(o.material && o.material.isShaderMaterial)) KT.push(o); }); KT = KT.filter(o => { for (let q = o; q; q = q.parent) if (q === W.cam || q === W.kedi.g || q.userData.kisi) return false; return true; }); setTimeout(() => KT = null, 4000); } return KT; };
  const carp = far => { ray.far = far; const L = [...kati(), ...Object.values(YK).map(o => o.m)]; return ray.intersectObjects(L, false).find(h => { if (!h.face) return false; for (let q = h.object; q; q = q.parent) if (!q.visible) return false; h.n = a.copy(h.face.normal).applyMatrix3(n3.getNormalMatrix(h.object.matrixWorld)).normalize().clone(); return true; }); };
  const altina = p => { ray.set(p, AS); const h = carp(4); return h ? h.point.clone() : null; };
  C.birak = () => {
    const S = G.S, k = S.basket[S.basket.length - 1]; if (!k) return UI.toast('Elinde kutu yok'); const h0 = C.hot && C.hot(); if (h0 === 'p:' + k.pid) { S.basket.pop(); G.add(k.pid, 1, k.e, k.lot); SND.box(); W.el.bas('uzan', .5); UI.toast(`${D.pn(k.pid)} yerine kondu`); return UI.tick(); }
    if (yerde().length >= 60) return UI.toast('Ortalık kutu doldu. Önce birkaçını topla', 1);
    C.nisan(ray); const o = ray.ray.origin.clone(), d = ray.ray.direction.clone(), h = carp(2.3); let y = null;
    if (h && h.n.y > .7) y = h.point.clone(); else { b.copy(h ? h.point : o.clone().addScaledVector(d, 1.15)).addScaledVector(d, h ? -.16 : 0); if (h) b.y = Math.max(b.y, .2); y = altina(b.clone()); }
    if (!y || Math.abs(y.x) > 6.9 || y.z < -7.9 || y.z > 5.95 || y.y > 2.3) return UI.toast('Buraya bırakılamaz', 1);
    S.basket.pop(); const id = G.uid('k'); at_ = { id, a: o.addScaledVector(d, .4).add(new T.Vector3(0, -.12, 0)) }; yerde().push({ id, pid: k.pid, e: k.e, lot: k.lot, x: +y.x.toFixed(3), y: +y.y.toFixed(3), z: +y.z.toFixed(3), r: +(G.pl.yaw + (Math.random() - .5) * .5).toFixed(2) }); W.el.bas('uzan', .45); SND.kagit(); G.sahne(); UI.tick();
  };
  G.ETK.kt = id => { const L = yerde(), i = L.findIndex(k => k.id === id), k = L[i]; if (!k) return; if (G.S.basket.length >= 12) return UI.toast('Elin dolu. G ile bir kutu bırak', 1); L.splice(i, 1); G.S.basket.push({ u: G.uid('b'), pid: k.pid, e: k.e, lot: k.lot }); SND.al(); W.el.bas('uzan', .4); G.sahne(); UI.tick(); };
  C.degis = y => { const L = G.S && G.S.basket; if (!L || L.length < 2) return; y > 0 ? L.unshift(L.pop()) : L.push(L.shift()); SND.tus(); UI.tick(); };
  const son0 = G.endDay; G.endDay = (...x) => { const n = yerde().filter(k => k.y < .3).length; if (n) G.sc('duzen', 0, Math.min(6, n * 2), `Gün sonunda yerde ${n} ilaç kutusu kalmıştı.`); return son0(...x); };

  // ---------- raf düzeni ----------
  const sinif = c => c === 'buz' || c === 'kilit' ? c : '', lr = new T.Ray(), kb = new T.Box3(), vur = new T.Vector3(), M = new T.Matrix4(); let R = null;
  const cer = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.32, .262, .25)), new T.LineBasicMaterial({ color: 0x2fd07a })); cer.visible = false;
  C.rafAl = pid => { C.nokta = null; if (C.yer || R) return; const f = W.facings[pid]; if (!f) return; const g = new T.Group(), m = f.m.clone(); m.count = Math.max(1, f.m.count); m.visible = true; m.userData = {}; g.add(m, cer); W.scene.add(g); f.o.visible = false; R = C.raf = { pid, g, f, k: null, y: '' }; document.body.classList.add('yer'); SND.al(); UI.yerBar(); };
  C.rafBit = () => { if (!R) return; W.scene.remove(R.g); R.g.remove(cer); R.f.o.visible = true; R = C.raf = null; document.body.classList.remove('yer'); };
  C.rafUpd = dt => {
    C.nisan(ray); let en = 3.4, k = null; const gr = new Map(); for (const [i, y] of Object.entries(W.yuva)) { if (!gr.has(y.g)) { M.copy(y.g.matrixWorld).invert(); gr.set(y.g, lr.clone().copy(ray.ray).applyMatrix4(M)); } const r = gr.get(y.g); kb.min.set(y.x - .163, y.y - .03, y.z - .2); kb.max.set(y.x + .163, y.y + .3, y.z + .135); const h = r.intersectBox(kb, vur); if (h) { const d = h.distanceTo(r.origin); if (d < en) { en = d; k = i; } } }
    const Y = k && W.yuva[k], ne = !Y ? 'Bir raf gözüne bak' : sinif(Y.cat) !== sinif(P[R.pid].cat) ? (sinif(P[R.pid].cat) === 'buz' ? 'Soğuk zincir ürünü buzdolabında kalmalı' : sinif(P[R.pid].cat) ? 'Bu ilaç kilitli dolapta kalmalı' : 'Buraya yalnız özel ürünler konur') : '', dolu = Y && Y.pid && Y.pid !== R.pid ? Y.pid : '';
    if (Y) { Y.g.getWorldPosition(a); R.g.quaternion.copy(Y.g.quaternion); b.set(Y.x, Y.y + (dolu ? .006 : 0), Y.z + .05).applyQuaternion(Y.g.quaternion).add(a); } else { b.copy(ray.ray.direction).multiplyScalar(.95).add(ray.ray.origin); b.y -= .28; R.g.rotation.set(0, G.pl.yaw, 0); } R.g.position.lerp(b, Math.min(1, dt * 16)); cer.position.set(0, .125, -.045); cer.visible = !!Y; cer.material.color.setHex(ne ? 0xff4a3d : 0x2fd07a);
    if (k !== R.k || ne !== R.n) { R.k = k; R.n = ne; R.y = ne || (dolu ? `Yer değiştir: ${D.pn(dolu)}` : 'Buraya koy'); UI.yerBar(); }
  };
  C.rafKoy = () => { if (!R) return; if (R.n || !R.k) { SND.err(); return UI.toast(R.y || 'Bir raf gözüne bak', 1); } const S = G.S, ra = S.raf = S.raf || {}, es = W.facings[R.pid].yer, ot = W.yuva[R.k].pid, ad = D.pn(R.pid), ye = R.k; ra[R.pid] = ye; if (ot && ot !== R.pid) ra[ot] = es; C.rafBit(); SND.box(); setTimeout(SND.box, 140); setTimeout(SND.box, 260); W.el.bas('uzan', .5); G.sahne(); G.save(); UI.toast(ot && ot !== ra.pid ? `${ad} yeni yerinde` : `${ad} rafa dizildi`); UI.tick(); };
  document.getElementById('tbirak').addEventListener('click', e => { const t = e.target.dataset.t; if (t === 'birak') C.birak(); if (t === 'degis') C.degis(1); if (t === 'raf') G.back(); }); document.getElementById('ubtn').onclick = () => { const m = /^p:(.+)/.exec(C.hot() || ''); if (m) C.rafAl(m[1]); }; W.kapiSes = v => SND.kapi(v);
  C.rafSifir = () => { G.S.raf = {}; G.sahne(); G.save(); SND.sweep(); UI.toast('Raflar ilk düzenine döndü'); };
})();
