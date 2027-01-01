// İnsanlar, kedi, birinci şahıs elleri. Gövdeler Blender'dan gelir; kemikler burada hareket ettirilir.
(() => {
  const PI = Math.PI, kat = (a, b, t) => a + (b - a) * t, sin = Math.sin, cos = Math.cos, bk = x => Math.max(0, x), yum = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const golG = () => W.golG || (W.golG = [new THREE.CircleGeometry(.34, 24), new THREE.MeshBasicMaterial({ map: W.tex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(20,16,10,.5)'); g.addColorStop(1, 'rgba(20,16,10,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }), transparent: true, depthWrite: false, toneMapped: false })]);
  // duruşu kimliksiz kemikler: her kemik eklem yerinde, dönüşü sıfır (parmaklar kendi bükülme ekseninde)
  const iskelet = (kemik, kem, q = {}) => {
    const B = {}, L = []; for (const [k, a] of kemik) { const b = B[k] = new THREE.Bone(); b.name = k; const p = kem[k], o = a ? kem[a] : [0, 0, 0]; b.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); if (q[k]) { b.q0 = new THREE.Quaternion(...q[k]); if (q[a]) { const t = new THREE.Quaternion(...q[a]).invert(); b.position.applyQuaternion(t); b.q0.premultiply(t); } b.quaternion.copy(b.q0); } if (a) B[a].add(b); L.push(b); }
    B.kok.updateMatrixWorld(true); return { B, L, sk: new THREE.Skeleton(L) };
  };
  const E1 = new THREE.Euler(), Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), buk = (b, a) => b && b.q0 && b.quaternion.copy(b.q0).multiply(Q1.setFromEuler(E1.set(a, 0, 0)));

  // ---------- görünüş ----------
  const r1 = a => a[Math.random() * a.length | 0], SL = { ten: 'skin', sac: 'hair', sakal: 'hair', kas: 'hair', ust: 'top', alt: 'pan', ayak: 'shoe', esarp: 'acc', sapka: 'acc' }, KUVVET = { sac: 1.25, sakal: 1.1, kas: 1, ust: 1.22, alt: 1.25, ayak: 1.2, esarp: 1.12, sapka: 1, ten: 1 };
  W.look = function (g, age, extra) {
    const r = r1, old = age > 60, hair = old ? r(['#d9d9d6', '#b9b9b6', '#9a9a98']) : r(['#2a1d16', '#3b2618', '#5b3a22', '#1d1a1a', '#6e4526', '#30211a']);
    const o = Object.assign({ kad: g === 'k', yas: age, skin: r(['#ffffff', '#fbefe6', '#f4e2d4', '#ecd3c0', '#fff6f0']), hair, top: r(['#7d3b34', '#4b6585', '#5f6b55', '#5c5470', '#c4b08c', '#4a5d66', '#84606e', '#d8d2c6', '#4f7480', '#43464c', '#8593a0', '#e8e6e0', '#b9c8d6', '#9db0a2', '#a88f82', '#2f3c52']), acc: r(['#9c2338', '#c9a04a', '#2a6660', '#b97a88', '#5b4a86', '#cdbd97', '#40567c', '#7d6a58']), pan: r(['#34425a', '#474039', '#50534b', '#33353a', '#6b6054', '#3c4657', '#7d7466']), ic: r(['#f2efe8', '#dbe5ee', '#efe2d2']), shoe: r(['#26282a', '#4a3222', '#5d5d5f', '#6b4630']), long: Math.random() < .6, hs: g === 'k' ? r(['long', 'bun', 'scarf', 'scarf', 'long']) : r(['short', 'short', 'cap']), glass: Math.random() < (old ? .55 : .2), cane: age > 70 && Math.random() < .6, bag: g === 'k' && Math.random() < .7, en: .97 + Math.random() * .08, sc: .97 + Math.random() * .06, speed: age > 68 ? .95 : 1.4 }, extra);
    return o;
  };
  // oyuncunun karakteri: model, saç, ten, önlük, pantolon, gözlük, aksesuar
  D.KAR = { m: { k: [['pk', 'Uzun saç'], ['pk2', 'At kuyruğu'], ['pk3', 'Başörtülü']], e: [['pe', 'Kısa saç'], ['pe2', 'Sakallı'], ['pe3', 'Bıyıklı']] },
    sac: ['#2a1d16', '#1a1716', '#5b3a22', '#8a5a30', '#b98a4a', '#d9b36a', '#8c2f1c', '#b9b9b6', '#6a3f7a'], ten: ['#ffffff', '#f4e2d4', '#e6c8ad', '#cfa27e', '#a87a57', '#7d5640'], onl: ['#fbfbf8', '#dfeee9', '#cfe0f2', '#f5d9df', '#e6dcf2', '#2c7a6b', '#274a78', '#3a3f45'], pan: ['#2b3950', '#26282d', '#6b6054', '#e8e6e0', '#1f5a52', '#5c5470'], aks: ['#2a6660', '#9c2338', '#c9a04a', '#5b4a86', '#40567c', '#e8e2d6', '#1d1f22'] };
  const KS = ['m', 'sac', 'ten', 'onl', 'pan', 'goz', 'aks', 'boy', 'kil'], ARA = D.KARA = { boy: [150, 200], kil: [45, 130] };
  // boy ve kilo: 0 seçilmemiş demektir; gövde kiloya göre genişler, baş aynı kalır
  D.boyKil = (c, a) => [a[7] || (c === 'k' ? 166 : 178), a[8] || (c === 'k' ? 61 : 77)]; const boyut = (c, a) => { const [b, k] = D.boyKil(c, a); return [b / (c === 'k' ? 169 : 177), Math.max(.84, Math.min(1.36, Math.sqrt(k / (b * b / 1e4) / (c === 'k' ? 22.1 : 24.3))))]; }; W.karBoyut = boyut;
  D.karKod = () => KS.map(k => +(UI.set.kr || {})[k] || 0); D.karCoz = a => KS.map((k, i) => { const v = Array.isArray(a) ? a[i] : 0, n = k === 'm' ? 3 : k === 'goz' ? 2 : ARA[k] ? 0 : D.KAR[k].length; if (ARA[k]) return Number.isInteger(v) && v >= ARA[k][0] && v <= ARA[k][1] ? v : 0; return Number.isInteger(v) && v >= 0 && v < n ? v : 0; });
  W.karLook = (c, a) => { const q = D.KAR; return W.look(c, 30, { coat: true, bed: q.m[c][a[0]][0], hair: q.sac[a[1]], skin: q.ten[a[2]], onl: q.onl[a[3]], pan: q.pan[a[4]], glass: !!a[5], acc: q.aks[a[6]], top: '#2c7a6b', ic: '#f2efe8', shoe: '#26282a', cane: false, bag: false, sc: boyut(c, a)[0], en: boyut(c, a)[1], kil: 1 }); };
  const say = s => { let h = 7; for (const c of JSON.stringify(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  // hangi beden ve kıyafet: rol, cinsiyet, yaş ve saç şekline göre; aynı görünüş her oyuncuda aynı çıkar
  const beden = o => { if (o.bed) return o.bed; const kad = o.kad ?? (o.skirt || ['long', 'bun', 'scarf'].includes(o.hs)), h = say([o.top, o.pan, o.shoe, o.hair, o.skin]), s = a => a[h % a.length]; if ((o.sc || 1) < .9 || o.yas < 13) return kad ? 'ck' : 'ce'; if (o.coat) return kad ? 'pk' : 'pe'; if (o.resmi) return kad ? 'k2' : 'e4'; if (kad) return o.hs === 'scarf' ? (o.yas > 58 ? 'k4' : 'k3') : o.yas > 60 ? 'k6' : o.skirt ? 'k2' : s(['k1', 'k2', 'k5', 'k1', 'k5']); if (o.kurye) return 'e7'; return o.yas > 62 ? s(['e3', 'e6']) : o.yas > 42 ? s(['e2', 'e5', 'e4', 'e2']) : s(['e1', 'e2', 'e5', 'e7', 'e1']); };
  const renkM = (ad, slot, c, k) => { const m = MD.malz(ad).clone(); m.userData = {}; const q = MD.mt[ad]; if (c) m.color.set(c).multiplyScalar(k || 1); if (slot === 'dis' || slot === 'goz') m.color.set('#ffffff'); m.envMapIntensity = slot === 'ten' ? .6 : .8; if (q.maske) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec4 tK = texture2D(map, vMapUv); diffuseColor.rgb = mix(tK.rgb, tK.rgb * diffuseColor.rgb, clamp(tK.a * 2. - 1., 0., 1.));'); }; m.customProgramCacheKey = () => 'maske'; } return m; };
  const KR = () => KR.k || (KR.k = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.3));

  W.person = function (o, hz) { if (hz) o = { ...o, speed: hz };
    const T = THREE, g = new T.Group(), P = { g, o, B: null, ph: Math.random() * 6, sp: 0, path: [], sit: false, konus: 0, goz: 1 + Math.random() * 3, bd: beden(o), ot: 0 }, sc0 = P.bd[0] === 'c' ? Math.max(.62, (o.sc || .6) * 1.45) : o.sc || 1, en0 = o.en || 1; let sc = sc0, en = en0, silindi = false;
    const [gg, gm] = golG(), sh = new T.Mesh(gg, gm); sh.rotation.x = -PI / 2; sh.position.y = .02; sh.renderOrder = 2; g.add(sh); P.sh = sh; W.scene.add(g); P.boyut = (a, b) => { sc = a; en = b; g.scale.set(a * b, a, a * b); if (o.kil && P.B) { const t = Math.pow(b, -.8); P.B.boyun.scale.set(t, 1, t); } }; P.boyut(sc, en);
    const giy = pk => {
      if (silindi) return; const d = pk.d[P.bd], ek = d.ek, S = iskelet(pk.kemik, ek.kem, ek.q); P.B = S.B; P.ek = ek; P.ms = []; P.ince = []; P.mats = []; g.add(S.B.kok);
      for (const p of d.p) { const slot = MD.mt[p.m].slot; if (slot === 'gozluk' && !o.glass) continue; const c = slot === 'onluk' ? o.onl || '#fbfbf8' : slot === 'ic' ? o.ic || '#f2efe8' : slot === 'gozluk' ? '#1d2023' : o[SL[slot]], m = new T.SkinnedMesh(p.g, renkM(p.m, slot, c, KUVVET[slot])); m.bind(S.sk, new T.Matrix4()); m.castShadow = !/goz|kas|kirpik|dis/.test(slot); m.receiveShadow = true; m.boundingSphere = KR(); P.mats.push(m.material); if (p.g.morphAttributes.position) P.ms.push(m); if (/kirpik|dis|gozluk/.test(slot)) P.ince.push(m); g.add(m); }
      P.uz = ['k3', 'k4', 'k6'].includes(P.bd) ? .5 : P.bd === 'k2' ? .72 : 1; P.kalca = ek.kem.ust_a[1]; S.B.pr_a && ['a', 'b'].forEach(t => { buk(S.B['pr_' + t], .12); buk(S.B['pu_' + t], .2); });
      if (o.bag) { const c = MD.kur('parca', 'canta', { mat: a => a === 'deri' ? (P.cm = MD.malz('deri').clone(), P.cm.color.set(o.acc), P.mats.push(P.cm), P.cm) : null }); c.position.set(.0, -.205, .02).sub(new T.Vector3(...ek.kem.el_b)).add(new T.Vector3(...ek.kem.el_b)); S.B.el_b.add(c); c.position.set(.005, -.3, .01); c.rotation.y = PI / 2; P.canta = c; buk(S.B.pr_b, 1.2); buk(S.B.pu_b, 1.5); }
      if (o.cane) { const c = MD.kur('parca', 'baston'); S.B.el_a.add(c); c.position.set(-.005, -.085, .02); c.rotation.y = PI; P.baston = c; buk(S.B.pr_a, 1.1); buk(S.B.pu_a, 1.4); }
      if (P.tutK) W.tut(P, P.tutK); P.boyut(sc, en); poz(0);
    };
    P.go = (pts, cb) => { P.path = pts.map(a => a.slice()); P.cb = cb; P.sit = false; };
    const hd = {}, hed = (k, x, y = 0, z = 0) => { const a = hd[k] || (hd[k] = [x, y, z]); a[0] = x; a[1] = y; a[2] = z; }, su = {};
    const poz = dt => {
      const B = P.B; if (!B) return; const f = P.ph, s = sin(f), c = cos(f), q = P.sp * P.uz, nf = sin(f * .9 + 1) * (1 - q * .7), ys = bk(-s), yl = bk(s);
      if (P.sit) { for (const t of 'ab') { hed('ust_' + t, -1.5, 0, t === 'a' ? -.06 : .06); hed('alt_' + t, 1.46); hed('ayak_' + t, .05); hed('kol_' + t, -.42, 0, t === 'a' ? .02 : -.02); hed('on_' + t, -.95, t === 'a' ? .25 : -.25); } hed('kok', -.06); hed('bel', .08 + nf * .008); hed('gogus', .04 - nf * .01); }
      else {
        hed('ust_b', s * .48 * q - .04 * q); hed('ust_a', -s * .48 * q - .04 * q); hed('alt_b', bk(c) * .92 * q + .07 * q); hed('alt_a', bk(-c) * .92 * q + .07 * q); hed('ayak_b', -bk(-s) * .28 * q + bk(s) * .2 * q); hed('ayak_a', -bk(s) * .28 * q + bk(-s) * .2 * q);
        hed('kok', .025 * q, s * -.06 * q, c * .025 * q); hed('bel', .01 + nf * .007, s * .07 * q); hed('gogus', -nf * .01, s * .08 * q, -c * .018 * q);
        hed('kol_b', -s * .4 * q + nf * .012, 0, .0); hed('on_b', -.1 - .34 * q - yl * .2 * q); hed('kol_a', s * .4 * q + nf * .012); hed('on_a', -.1 - .34 * q - ys * .2 * q);
        if (P.hold) { for (const [t, y] of [['a', -1], ['b', 1]]) { hed('kol_' + t, -.62, 0, y * .02); hed('on_' + t, -1.0, y * -.12); } } else if (P.is) { hed('kol_a', -.75 + sin(f * 3.3) * .14, .1); hed('on_a', -.85 + sin(f * 3.3 + 1) * .2, .2); hed('kol_b', -.6 - sin(f * 2.7) * .1, -.1); hed('on_b', -.95, -.2); hed('bas', .22); }
        else if (P.eld) { hed('kol_a', -.85 + nf * .015, .1); hed('on_a', -.62, .12); } else if (P.mood < 0) { hed('kol_a', -1.0 + sin(f * 4) * .16, .1); hed('on_a', -1.25 + sin(f * 4 + 1) * .22, .1); } else if (P.konus > 0) { hed('kol_a', -.42 + sin(f * 1.9) * .12, .12); hed('on_a', -1.15 + sin(f * 2.7) * .2, .25); } else if (P.baston) { hed('kol_a', -.16 + s * .16 * q); hed('on_a', -.28); }
        if (P.canta && !P.hold) { hed('kol_b', -s * .14 * q); hed('on_b', -.12); }
      }
      const by = P.bak != null ? P.bak : sin(f * .31 + P.goz * .01) * .18 * (1 - q * .6), bx = P.mood < 0 ? sin(f * 3) * .06 : P.konus > 0 ? sin(f * 2.3) * .05 : P.is ? .24 : nf * .012; hed('boyun', bx * .4 - .01, by * .4); hed('bas', bx * .6, by * .6, P.konus > 0 ? sin(f * 1.3) * .03 : 0);
      const u = dt ? Math.min(1, dt * 11) : 1; for (const k in hd) { const a = hd[k], b = su[k] || (su[k] = a.slice()); for (let i = 0; i < 3; i++) b[i] += (a[i] - b[i]) * u; B[k].rotation.set(b[0], b[1], b[2]); }
      if (P.baston) { B.el_a.rotation.x = -(su.kol_a[0] + su.on_a[0]); }
      if (P.canta) P.canta.rotation.x = -(su.kol_b[0] + su.on_b[0]);
      P.ot += ((P.sit ? 1 : 0) - P.ot) * u; g.position.y = P.ot > .01 ? -(P.kalca * sc - .575) * P.ot : Math.abs(c) * .018 * q; sh.visible = P.ot < .5;
      // yüz: göz kırpma, konuşma, gülümseme
      P.goz -= dt; if (P.goz < -.16) P.goz = 1.6 + Math.random() * 3.6; const gz = P.goz < 0 ? sin(-P.goz / .16 * PI) : 0, ag = P.konus > 0 ? Math.max(0, sin(f * 6.3) * .3 + sin(f * 10.1) * .25 + .1) : 0, gl = P.mood < 0 ? 0 : P.mood > 0 ? .8 : .28; P.gl = kat(P.gl ?? gl, gl, u * .4); for (const m of P.ms) { const i = m.morphTargetInfluences; i[0] = gz; i[1] = ag; i[2] = P.gl; }
      const uz = W.cam.position.distanceToSquared(g.getWorldPosition(V0)) > 42; if (uz !== P.uzak) { P.uzak = uz; P.ince.forEach(m => m.visible = !uz); }
    };
    P.upd = dt => {
      const p = P.path[0]; if (p) { const dx = p[0] - g.position.x, dz = p[1] - g.position.z, d = Math.hypot(dx, dz), v = (o.speed || 1.35) * dt; if (d <= v) { g.position.x = p[0]; g.position.z = p[1]; P.path.shift(); if (!P.path.length && P.cb) { const c = P.cb; P.cb = null; c(); } } else { g.position.x += dx / d * v; g.position.z += dz / d * v; P.face = Math.atan2(dx, dz); } P.sp = Math.min(1, P.sp + dt * 5); } else if (P.yur) P.sp = Math.min(1, P.sp + dt * 5); else P.sp = Math.max(0, P.sp - dt * 6);
      if (P.face != null) { let a = P.face - g.rotation.y; a = Math.atan2(sin(a), cos(a)); g.rotation.y += a * Math.min(1, dt * 9); }
      if (P.konus > 0) P.konus -= dt; P.ph += dt * (p || P.yur ? 7.2 * (o.speed || 1.35) / 1.4 / sc : 1.6); poz(dt);
    };
    P.del = () => { silindi = true; W.scene.remove(g); if (P.B) { P.mats.forEach(m => m.dispose()); P.ms[0] && P.ms[0].skeleton.dispose(); } };
    if (MD.pk['insan_' + P.bd]) giy(MD.pk['insan_' + P.bd]); else MD.yukle('insan_' + P.bd).then(giy).catch(e => console.warn('insan', P.bd, e));
    return P;
  };
  const V0 = new THREE.Vector3();

  // hastanın eline kart ya da telefon verir
  W.tut = (P, k) => { P.tutK = k; if (P.eld) { P.eld.removeFromParent(); P.eld = null; } if (!k || !P.B) return; const q = MD.kur('parca', k === 'kart' ? 'kart' : 'telefon', { mat: a => a === 'E_tel' ? telM() : null }); q.position.set(.012, -.135, .028); q.rotation.set(-.35, PI * .5, 0); P.B.el_a.add(q); P.eld = q; buk(P.B.pr_a, .75); buk(P.B.pu_a, .95); buk(P.B.bp_a, .35); };
  const telM = () => telM.m || (telM.m = new THREE.MeshBasicMaterial({ toneMapped: false, map: W.tex(140, 300, (x, w, h) => { x.fillStyle = '#eef5fb'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f4e8c'; x.fillRect(0, 0, w, 54); x.fillStyle = '#fff'; x.font = '700 20px "Schibsted Grotesk",sans-serif'; x.fillText('QR ile öde', 22, 38); let s = 9; x.fillStyle = '#10181c'; for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) { s = (s * 48271) % 2147483647; if (s % 7 < 3 || ((i < 3 || i > 9) && j < 3) || (i < 3 && j > 9)) x.fillRect(18 + i * 8, 92 + j * 8, 8, 8); } }) }));

  // ---------- kedi ----------
  W.kediYap = () => {
    const T = THREE, g = new T.Group(), pk = MD.pk.kedi, S = iskelet(pk.kemik, pk.d.kedi.ek.kem), B = S.B, K = { g, t: 0, hal: 'otur', sev: 0, B }, tab = B.kok.position.clone(), KR2 = new T.Sphere(new T.Vector3(0, .2, 0), .5); g.add(B.kok);
    for (const d of ['kedi', 'goz', 'tasma']) for (const p of pk.d[d].p) { const m = new T.SkinnedMesh(p.g, MD.malz(p.m)); m.bind(S.sk, new T.Matrix4()); m.castShadow = d !== 'goz'; m.receiveShadow = true; m.boundingSphere = KR2; g.add(m); }
    const [gg, gm] = golG(), sh = new T.Mesh(gg, gm); sh.scale.set(.5, .75, 1); sh.rotation.x = -PI / 2; sh.position.y = .018; g.add(sh); W.scene.add(g); g.position.set(-2, 0, 7.3);
    K.hit = W.hit('kedi', 'Kediyi sev', .4, .5, .55, 0, .22, 0, 0, g); K.path = []; const R = (k, x, y = 0, z = 0) => B[k].rotation.set(x, y, z);
    K.upd = dt => { K.t += dt; const p = K.path[0], t = K.t; if (p && !K.sev) { const dx = p[0] - g.position.x, dz = p[1] - g.position.z, d = Math.hypot(dx, dz), v = .75 * dt; if (d <= v) K.path.shift(); else { g.position.x += dx / d * v; g.position.z += dz / d * v; let a = Math.atan2(dx, dz) - g.rotation.y; a = Math.atan2(sin(a), cos(a)); g.rotation.y += a * Math.min(1, dt * 7); } K.hal = 'yuru'; } else K.hal = 'otur'; if (K.sev > 0) K.sev = Math.max(0, K.sev - dt);
      const o = K.hal === 'yuru' ? 0 : 1; K.o = (K.o ?? o) + (o - (K.o ?? o)) * Math.min(1, dt * 3.5); K.sv = (K.sv || 0) + ((K.sev ? 1 : 0) - (K.sv || 0)) * Math.min(1, dt * 4); const O = K.o, y = 1 - O, V = K.sv, f = t * 8.5, nf = sin(t * 2.1) * .012;
      B.kok.position.set(0, tab.y - .125 * O + Math.abs(sin(f)) * .004 * y, tab.z - .01 * O); R('kok', -.5 * O, 0, sin(f) * .03 * y); R('bel', -.34 * O + nf); R('gog', -.1 * O - nf, 0, 0); R('boy', .42 * O + .05 * sin(f * 2) * y - V * .12, sin(t * .43) * .22 * O * (1 - V)); R('bas', .5 * O - V * .3, sin(t * .43) * .26 * O * (1 - V) + V * sin(t * 2.6) * .16, V * (.16 + sin(t * 2.6) * .14) + sin(t * .5) * .05);
      for (const [k, s] of [['a', 1], ['b', -1]]) { const a = sin(f) * s, b = sin(f + .5) * s, c = cos(f) * s, d = cos(f + .5) * s; R('o1' + k, a * .48 * y + .94 * O); R('o2' + k, (bk(c) * .7 + .05) * y + .0 * O); R('o3' + k, -bk(c) * .5 * y); R('r1' + k, -b * .42 * y - .62 * O, 0, 0); R('r2' + k, (bk(-d) * .55) * y + 1.02 * O); R('r3' + k, -bk(-d) * .4 * y - 1.1 * O); R('r4' + k, bk(-d) * .3 * y + 1.2 * O); }
      for (let i = 0; i < 5; i++) { const w = sin(t * (K.sev ? 3.2 : 1.5) - i * .7); R('k' + i, (i ? .16 : 0) * y + (i ? -.24 : .95) * O + V * .12, w * (.1 + O * .16) + (i ? .28 * O : .5 * O), w * .05); } };
    return K;
  };

  // ---------- birinci şahıs: iki kemikli kol, bilek ve parmaklar kameraya göre yerleşir ----------
  W.elYap = () => {
    const kz = D.karCoz(D.karKod()), T = THREE, kd = UI.set.cins === 'k' && MD.pk.insan_pk, pk = kd || MD.pk.insan_pe, d = kd ? pk.d.pk : pk.d.pe, ek = d.ek, g = new T.Group(), A = { g, k: null, t: 0, s: 1 }, ad = pk.kemik.map(k => k[0]), V = (a = [0, 0, 0]) => new T.Vector3(...a), kar = { ten: 'skin' };
    g.rotation.y = PI; W.cam.add(g); g.visible = false; // model öne (+z) bakar, kamera −z
    const kol = t => {
      const S = iskelet(pk.kemik, ek.kem, ek.q), K = { B: S.B, t, g: new T.Group() }, iy = new Set(['kol_', 'on_', 'el_', 'pr_', 'pu_', 'bp_'].map(k => ad.indexOf(k + t))); g.add(K.g); K.g.add(S.B.kok);
      for (const p of d.p) { const slot = MD.mt[p.m].slot; if (slot !== 'ten' && slot !== 'onluk') continue; const J = p.g.attributes.skinIndex, Wt = p.g.attributes.skinWeight, ok = i => { let s = 0; for (let c = 0; c < 4; c++) if (iy.has(J.getComponent(i, c))) s += Wt.getComponent(i, c); return s > .55; }, ix = p.g.index.array, y = []; for (let i = 0; i < ix.length; i += 3) if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2])) y.push(ix[i], ix[i + 1], ix[i + 2]); if (!y.length) continue; const q = new T.BufferGeometry(); for (const n in p.g.attributes) q.setAttribute(n, p.g.attributes[n]); q.setIndex(y); const M = renkM(p.m, slot, slot === 'onluk' ? D.KAR.onl[kz[3]] : kz[2] ? D.KAR.ten[kz[2]] : '#fff2e8', 1), m = new T.SkinnedMesh(q, M); m.bind(S.sk, new T.Matrix4()); m.frustumCulled = false; m.receiveShadow = false; m.renderOrder = 4; K.g.add(m); }
      const P = k => V(ek.kem[k + t]); K.S = P('kol_'); K.L1 = P('on_').distanceTo(K.S); K.L2 = P('el_').distanceTo(P('on_')); K.u0 = P('on_').sub(K.S).normalize(); K.l0 = P('el_').sub(P('on_')).normalize(); K.qr = new T.Quaternion(...ek.q['pr_' + t]).invert(); return K;
    };
    A.sag = kol('a'); A.sol = kol('b'); const a1 = V(), a2 = V(), a3 = V(), a4 = V(), M4 = new T.Matrix4(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), q4 = new T.Quaternion();
    // w bilek, f parmak yönü, n avuç yönü (kamera düzleminde x sağ, y yukarı, z geriye), k parmak bükümü, omuz kayması
    const cev = (o, a) => o.set(-a[0], a[1], -a[2]); const koy = (K, w, f, n, k = .3, k2 = k, bp = .2, om = [0, 0, 0]) => {
      const s = K.t === 'a' ? 1 : -1, O = cev(a1, [s * .2 + om[0], -.27 + om[1], .1 + om[2]]); K.g.position.copy(O).sub(K.S); const W_ = cev(a2, w).sub(O); let L = W_.length(); const mx = (K.L1 + K.L2) * .995; if (L > mx) { K.g.position.add(V0b.copy(W_).multiplyScalar(1 - mx / L)); W_.multiplyScalar(mx / L); L = mx; }
      const dir = a3.copy(W_).divideScalar(L), ca = Math.max(-1, Math.min(1, (K.L1 * K.L1 + L * L - K.L2 * K.L2) / (2 * K.L1 * L))), pol = a4.set(-s * .55, -1, -.25); pol.addScaledVector(dir, -pol.dot(dir)).normalize(); const E = V0b.copy(dir).multiplyScalar(ca * K.L1).addScaledVector(pol, Math.sqrt(1 - ca * ca) * K.L1);
      q1.setFromUnitVectors(K.u0, pol.copy(E).normalize()); q2.setFromUnitVectors(K.l0, pol.copy(W_).sub(E).normalize()); const ek2 = pol.clone();
      const Y = cev(a1, f).normalize().negate(), Z = cev(a2, n).negate(); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = a3.crossVectors(Y, Z); q3.setFromRotationMatrix(M4.makeBasis(X, Y, Z)).multiply(K.qr);
      q4.copy(q2).invert().premultiply(q3); const tw = 2 * Math.atan2(q4.x * ek2.x + q4.y * ek2.y + q4.z * ek2.z, q4.w), y = Math.atan2(sin(tw), cos(tw)); q2.premultiply(q4.setFromAxisAngle(ek2, y * .6));
      const B = K.B, t = K.t; B['kol_' + t].quaternion.copy(q1); B['on_' + t].quaternion.copy(q1).invert().multiply(q2); B['el_' + t].quaternion.copy(q2).invert().multiply(q3); buk(B['pr_' + t], k); buk(B['pu_' + t], k2); buk(B['bp_' + t], bp);
    }, V0b = V();
    // bardaklar sağ avuçta durur: yukarı yönü parmak bükülme ekseni
    const tak = (ad, ...l) => { const b = new T.Group(); b.userData.su = null; for (const k of l) { const m = MD.kur('parca', k, { golge: false }); m.traverse(x => x.renderOrder = 5); if (k === 'cay' || k === 'su') b.userData.su = m; b.add(m); } b.visible = false; const e = A.sag.B.el_a, D = new T.Quaternion(...ek.q.pr_a), X = V([1, 0, 0]).applyQuaternion(D), Y = V([0, 1, 0]).applyQuaternion(D), Z = V([0, 0, 1]).applyQuaternion(D), up = X.clone(); if (up.dot(V([0, 1, 0])) < -2) up.negate(); b.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Z.clone().negate(), up, V().crossVectors(Z.clone().negate(), up))); b.userData.ek = [Y, Z, up]; e.add(b); return A[ad] = b; };
    tak('cayB', 'cay', 'bardak'); tak('suB', 'su', 'subardak'); const otur = (b, par, av, yk) => { const [Y, Z, up] = b.userData.ek; b.position.set(0, 0, 0).addScaledVector(Y, -par).addScaledVector(Z, -av).addScaledVector(up, -yk); }; otur(A.cayB, .088, .034, .055); otur(A.suB, .092, .042, .06);
    const ren = {}; A.tab = MD.kur('parca', 'tabak', { golge: false }); A.tab.add(MD.kur('parca', 'kasik', { golge: false })); A.tab.children[A.tab.children.length - 1].position.set(.036, .006, 0);
    const kop = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .25, transparent: true, opacity: .85 }), 90), m4 = new T.Matrix4(); for (let i = 0; i < 90; i++) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()); kop.setMatrixAt(i, m4.makeScale(1, 1, 1).multiplyScalar(.004 + Math.random() ** 2 * .012).setPosition(cos(a) * r * .085, (Math.random() - .2) * .055, sin(a) * r * .075)); } A.kop = kop; kop.frustumCulled = false; kop.renderOrder = 5; g.add(kop);
    const buhar = new T.Group(), bt = W.tex(64, 64, x => { const r = x.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); }); for (let i = 0; i < 5; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: bt, transparent: true, depthWrite: false, opacity: 0 })); s.renderOrder = 6; buhar.add(s); } A.cayB.add(buhar);
    A.bas = (k, s, o = {}) => { A.k = k; A.t = 0; A.s = s; A.o = o; g.visible = true; A.cayB.visible = k === 'ic' && o.tur !== 'su'; A.suB.visible = k === 'ic' && o.tur === 'su'; buhar.visible = A.cayB.visible; kop.visible = false; A.sol.g.visible = k === 'yika'; A.sag.g.visible = true; if (k === 'ic') { const b = A.cayB.visible ? A.cayB : A.suB; if (o.renk && b === A.cayB) b.userData.su.traverse(m => m.isMesh && m.material.color.set(o.renk)); } };
    A.dur = () => { A.k = null; g.visible = false; };
    // elde taşınan kutu: avuç yukarı bakar, kutu avucun üstünde durur
    const tk = new T.Group(); g.add(tk); let tid = null, tm = [], tg = 0; A.tasi = (L, acik) => { const k = L.join(), K = .34, eg = .55; if (k !== tid) { tm.forEach(m => tk.remove(m)); tm = []; let y = .012; L.slice(-4).forEach((pid, i, D_) => { const c = W.kutuYap(pid), u = c.userData, r = (i * 7 % 5 - 2) * .05 * (i < D_.length - 1 ? 1 : 0); c.scale.setScalar(K); c.castShadow = false; c.rotation.set(-PI / 2 + eg, 0, 0); c.rotateZ(r); y += u.d * K / 2; const ta = u.h * K / 2; c.position.set(r * .04, y * cos(eg) + (c.geometry.boundingBox || (c.geometry.computeBoundingBox(), c.geometry.boundingBox)).min.y * 0, y * sin(eg)); const m = c.geometry.boundingBox.getCenter(new T.Vector3()).multiplyScalar(K).applyEuler(c.rotation); c.position.sub(m); y += u.d * K / 2; tm.push(c); tk.add(c); }); tid = k; tg = L.length ? Math.max(tg, .72) : 0; } A.tp = acik && L.length ? L[L.length - 1] : null; };
    const tasiUpd = dt => { tg += ((A.tp ? 1 : 0) - tg) * Math.min(1, dt * 9); if (A.k) return tk.visible = false; const v = !!A.tp && tg > .02; tk.visible = v; if (!v) { if (g.visible) g.visible = false; return; } g.visible = true; A.cayB.visible = A.suB.visible = kop.visible = A.sol.g.visible = false; A.sag.g.visible = true; const sl = sin(G.pl.bob) * .008, y = -.29 - (1 - tg) * .3 + Math.abs(sl) * .8, x = .2 + sl, z = -.44; koy(A.sag, [x + .035, y - .02, z + .085], [-.34, .12, -.93], [0, 1, .12], .22, .3, .1, [.06, -.03, .02]); tk.position.set(-x, y + .012, -z); tk.rotation.set(0, PI + .32, 0); };
    // içme: bardağı al, kaldır, üç yudum, indir
    A.yudum = s => [.3, .5, .7].map(k => k * s);
    A.upd = dt => { tasiUpd(dt); if (!A.k) return; A.t += dt; const t = A.t, S = A.s, u = Math.min(1, t / S), gir = yum(0, .38, t), cik = yum(0, .34, S - t), e = Math.min(gir, cik), alt = (1 - e) * -.42;
      if (A.k === 'ic') {
        const su = A.o.tur === 'su', G0 = A.g0 || { par: su ? .092 : .088, av: su ? .04 : .03, yk: su ? .055 : .05, k: su ? .62 : .8, k2: su ? .7 : 1, bp: .7, y0: -.55, y1: -1.15 }; let yd = 0, iz = 0; const kal = yum(.08, .24, u) * (1 - yum(.84, .95, u)); for (const m of [.33, .52, .7]) { yd = Math.max(yd, yum(m - .075, m - .012, u) * (1 - yum(m + .035, m + .1, u))); iz += yum(m - .03, m + .05, u); }
        const eg = kal * (.05 + yd * (.5 + iz * .13)), ce = cos(eg), se = sin(eg), dn = (a, b, c) => [a, b * ce - c * se, b * se + c * ce], yn = G0.y0 + (G0.y1 - G0.y0) * kal - yd * .28, f = dn(sin(yn), .02, -cos(yn)), n = dn(-cos(yn), 0, -sin(yn)), up = dn(0, 1, 0);
        const gx = kat(.13, kat(.075, .0, yd), kal), gy = kat(-.25, kat(-.19, -.112, yd), kal) + sin(t * 1.9) * .0015 + alt, gz = kat(-.4, kat(-.3, -.205, yd), kal), q = i => [gx, gy, gz][i] - f[i] * G0.par - n[i] * G0.av + up[i] * G0.yk;
        otur(su ? A.suB : A.cayB, G0.par, G0.av, G0.yk); koy(A.sag, [q(0), q(1), q(2)], f, n, G0.k, G0.k2, G0.bp, [.05, -.07, .03]);
        const b = A.cayB.visible ? A.cayB : A.suB, L = Math.max(.12, 1 - iz * .27), v = b.userData.su; v.scale.y = L; v.position.y = .008 * (1 - L); buhar.children.forEach((s2, i) => { const q = (t * .42 + i * .2) % 1; s2.position.set(sin(t * 1.4 + i * 2) * .008, .085 + q * .11, cos(t + i) * .006); s2.scale.setScalar(.03 + q * .055); s2.material.opacity = sin(q * PI) * .34 * (1 - yd * .7); });
      } else if (A.k === 'sev') {
        // avuç kedinin sırtını okşar: baştan kuyruğa iner, kalkıp başa döner
        const c = (t * .62) % 1, in_ = yum(0, .62, c), don = yum(.66, 1, c), p = in_ - don, yk = sin(don * PI) * .05, k = W.kedi; if (k) { a1b.set(0, .0, 0); (p < .5 ? k.B.bas : k.B.gog).getWorldPosition(a1b); k.B.bas.getWorldPosition(a1b); k.B.kok.getWorldPosition(a2b); a1b.y += .052; a2b.y += .075; a1b.lerp(a2b, p * .85); a1b.y += sin(p * PI) * .02 + yk + .012; W.cam.worldToLocal(a1b); }
        const w = k ? [a1b.x, a1b.y, a1b.z] : [.05, -.2, -.5], fx = -.86, fz = -.46, L = .1; koy(A.sag, [w[0] - fx * L, w[1] + .04 + alt, w[2] - fz * L], [fx, -.16 - sin(p * PI) * .1, fz], [-.05, -1, .3], .16 + sin(p * PI) * .2, .2 + sin(p * PI) * .16, .12, [.16, .04, -.16]);
      } else if (A.k === 'uzan') { const q = sin(Math.min(1, u * 1.15) * PI); koy(A.sag, [kat(.19, .07, q), kat(-.34, -.15, q) + alt * .4, kat(-.34, -.56, q)], [-.1, .12, -1], [-.5, -.86, 0], kat(.25, .75 * yum(.45, .6, u) + .15, q), kat(.3, .9 * yum(.45, .6, u) + .15, q), .3, [0, -.02, -.08]); }
      else if (A.k === 'yika') {
        const r = sin(t * 8.5), q = cos(t * 8.5), du = u > .74, y = -.1 + alt, z = -.53; if (!du) { koy(A.sag, [.082 - q * .008, y + .012, z + .05 - r * .026], [-.66, -.14, -.74], [-.7, -.34, .6], .28 + q * .1, .3 + q * .12, .2, [0, .03, -.14]); koy(A.sol, [-.082 + q * .008, y - .014, z + .05 + r * .026], [.66, -.1, -.74], [.7, .34, .6], .3 - q * .1, .3 - q * .1, .2, [0, .03, -.14]); } else { const k = sin(t * 9) * .012; koy(A.sag, [.1, y + .02 + k, z + .05], [-.3, -.1, -.95], [-.35, .93, 0], .3, .35, .2, [0, .03, -.14]); koy(A.sol, [-.1, y + .02 - k, z + .05], [.3, -.1, -.95], [.35, .93, 0], .3, .35, .2, [0, .03, -.14]); }
        kop.visible = !A.o.kuru && u > .2 && u < .8; if (kop.visible) { kop.position.set(0, y + .0, -(z - .02)); kop.rotation.set(r * .15, t * .5, q * .1); kop.scale.setScalar(Math.max(.01, yum(.2, .34, u) * (1 - yum(.68, .8, u)))); }
      }
      if (t >= S) A.dur(); }; const a1b = V(), a2b = V();
    return A;
  };
})();
