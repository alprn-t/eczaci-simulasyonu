// Dükkânla gelen eşyaları (su sebili, atık kutusu, tartı, koltuklar…) taşınabilir yapar.
// İç mekân tek parça geldiği için eşya, ilk taşındığında ana parçadan ayrılır; yerinde durdukça fazladan çizim yoktur.
(() => {
  const ic = (a, b, c, d, e, f) => (x, y, z) => x >= a && x <= b && y >= c && y <= d && z >= e && z <= f, yuv = (X, Z, r, y0, y1) => (x, y, z) => y >= y0 && y <= y1 && Math.hypot(x - X, z - Z) <= r, bitki = (X, Z, r, y0, sr, sh) => (x, y, z, m) => m === 'bitki' ? y > y0 && Math.hypot(x - X, z - Z) < r : y >= y0 && y <= sh && Math.hypot(x - X, z - Z) <= sr;
  const sehpa = yuv(-2.35, 5.2, .363, .0, .5), U = .9935;
  // x, z: ilk yeri · w, d: kapladığı yer · al: ana parçadaki üçgenleri · h: dokunma kutuları · s: ilk yerindeki engel · ust: tezgâh üstü · yer: zemin
  const SB = W.SB = {
    sebil: { ad: 'Su sebili', x: 4.3, z: 5.45, w: .5, d: .46, al: ic(4.03, 4.52, -.01, 1.4, 5.2, 5.68), h: ['sebil'], s: [4.1, 4.5, 5.25, 5.65] },
    atik: { ad: 'Atık ilaç kutusu', x: -6.72, z: 4.3, w: .42, d: .42, al: ic(-6.95, -6.5, -.01, .84, 4.08, 4.52), h: ['atik'], s: [-6.95, -6.45, 4.05, 4.55] },
    tarti: { ad: 'Tartı', x: 3, z: 5.02, w: .42, d: .56, al: ic(2.8, 3.2, -.01, 2.05, 4.72, 5.3), h: ['tarti'], s: [2.8, 3.2, 4.8, 5.4] },
    koltuk: { ad: 'Bekleme koltukları', x: -4.12, z: 5.17, w: 2.9, d: .68, al: (x, y, z) => x > -5.62 && x < -2.66 && y > -.01 && y < 1.1 && z > 4.8 && z < 5.6 && !sehpa(x, y, z), h: ['otur:0', 'otur:1', 'otur:2', 'otur:3'], s: [-5.5, -2.75, 4.85, 5.5] },
    sehpa: { ad: 'Dergi sehpası', x: -2.35, z: 5.2, w: .72, d: .72, al: sehpa, h: ['dergi'], s: [-2.65, -2.05, 4.9, 5.5] },
    bitki0: { ad: 'Büyük saksı, sol', x: -6.55, z: 5.4, w: .46, d: .46, al: bitki(-6.55, 5.4, 1.5, -.01, .28, .5), h: ['bitki:0'], s: [-6.79, -6.31, 5.16, 5.64] },
    bitki1: { ad: 'Büyük saksı, sağ', x: 6.5, z: 5.45, w: .44, d: .44, al: bitki(6.5, 5.45, 1.5, -.01, .28, .5), h: ['bitki:1'], s: [6.28, 6.72, 5.23, 5.67] },
    semsiye: { ad: 'Şemsiyelik', x: 1.75, z: 5.55, w: .32, d: .32, al: ic(1.5, 2, -.01, 1, 5.3, 5.84), h: ['semsiye'] },
    paspas: { ad: 'Giriş paspası', x: 0, z: 5.3, w: 1.5, d: .8, yer: 1, al: ic(-.77, .77, -.001, .02, 4.88, 5.72), h: [] },
    araba: { ad: 'Malzeme arabası', x: -6.45, z: -5, w: .92, d: .62, al: ic(-6.97, -5.95, -.01, 1.05, -5.36, -4.64), h: [], s: [-7, -5.9, -5.35, -4.65] },
    tahta: { ad: 'Beyaz tahta', x: -5.2, z: -4.4, w: .76, d: .44, al: ic(-5.62, -4.78, -.01, 1.85, -4.66, -4.14), h: [] },
    ofis: { ad: 'Ofis sandalyesi', x: 2, z: -6.55, w: .6, d: .6, al: ic(1.66, 2.34, -.01, 1.1, -6.88, -6.2), h: [] },
    seker: { ad: 'Şeker kasesi', x: .1, z: .16, w: .2, d: .2, ust: 1, al: yuv(.1, .16, .1, U, 1.13), h: ['seker'] },
    kalem: { ad: 'Kalemlik', x: -2.55, z: -.15, w: .1, d: .1, ust: 1, al: yuv(-2.55, -.15, .08, U, 1.25), h: ['kalem'] },
    brosur: { ad: 'Broşürlük', x: 1.75, z: -.1, w: .26, d: .2, ust: 1, al: ic(1.61, 1.89, U, 1.25, -.24, .0), h: [] },
    krem: { ad: 'Krem standı', x: 3.28, z: .17, w: .48, d: .16, ust: 1, al: ic(3.02, 3.54, U, 1.25, .08, .26), h: [] },
    karekod: { ad: 'Karekod okuyucu', x: -.95, z: -.1, w: .14, d: .22, ust: 1, al: ic(-1.12, -.88, U, 1.27, -.24, .18), h: [] },
    bitki2: { ad: 'Banko çiçeği', x: -4.5, z: .1, w: .16, d: .16, ust: 1, al: bitki(-4.5, .1, .45, U, .09, 1.11), h: ['bitki:2'] },
    pos: { ad: 'POS cihazı', x: 1.28, z: .03, w: .18, d: .24, ust: 1, al: null, h: ['pos'] },
    cay: { ad: 'Çay takımı', x: 3.45, z: -.14, w: .44, d: .38, ust: 1, al: null, h: [] }
  };
  for (const k in SB) D.ESYA['sb_' + k] = { ad: SB[k].ad, gr: '', f: 0, w: SB[k].w, d: SB[k].d, sb: 1, ust: SB[k].ust, yer: SB[k].yer };
  // tezgâh yüzeyleri ve üstlerinde dolu tutulan yerler (bilgisayar, yazarkasa, hazırlanan ilaçlar, koli)
  const YUZ = [[-5.1, 3.8, -.39, .39, .995], [-7, -5.0, -.34, .34, 1.058], [5.1, 7, -.44, .24, 1.058]], DOLU = [[-2.26, -1.54, -.4, .4], [.5, 1.0, -.4, .4], [-5.48, -4.92, -.3, .12], ...[-3.3, -.35, 2.5].map(x => [x - .34, x + .34, -.35, .4])];
  const kes = (a, b) => a[0] < b[1] && a[1] > b[0] && a[2] < b[3] && a[3] > b[2], alan = (k, x, z, r) => { const o = SB[k], c = Math.abs(Math.cos(r)) > .5, w = (c ? o.w : o.d) / 2, d = (c ? o.d : o.w) / 2; return [x - w, x + w, z - d, z + d]; };
  W.sbYer = (k, L = G.S ? G.S.esya : []) => { const e = L.find(e => e.k === 'sb_' + k), o = SB[k]; return e || { id: 'sb_' + k, k: 'sb_' + k, x: o.x, z: o.z, r: 0, a: 1, ilk: 1 }; };
  const yuzY = t => { const y = YUZ.find(y => t[0] >= y[0] && t[1] <= y[1] && t[2] >= y[2] && t[3] <= y[3]); return y ? y[4] : 0; };
  W.sbY = e => { const k = e.k.slice(3); return SB[k].ust ? yuzY(alan(k, e.x, e.z, e.r)) || .995 : 0; };
  W.sbSigar = e => { const k = e.k.slice(3), t = alan(k, e.x, e.z, e.r); if (!yuzY(t)) return 'Tezgâhın üstüne koy'; if (DOLU.some(s => kes(t, s))) return 'Burası çalışma yeri'; for (const j in SB) if (j !== k && SB[j].ust && (j !== 'cay' || W.cay.visible)) { const q = W.sbYer(j); if (kes(t, alan(j, q.x, q.z, q.r))) return 'Burada yer yok'; } return ''; };
  // ilk yerinden bir noktanın, eşya taşındıktan sonraki karşılığı
  W.sbNokta = (k, x, z) => { const o = SB[k], e = W.sbYer(k), a = x - o.x, b = z - o.z, c = Math.cos(e.r), s = Math.sin(e.r); return [e.x + a * c + b * s, e.z - a * s + b * c, e.r]; };
  // ilk yerindekilerin engelleri (taşınanlarınki eşya listesinden gelir)
  W.sbS = L => Object.keys(SB).filter(k => SB[k].s && !L.some(e => e.k === 'sb_' + k)).map(k => SB[k].s);

  // ---------- ana parçadan ayırma ----------
  let AG = []; W.sbKaynak = g => { AG = g; };
  const ayir = k => {
    const o = SB[k]; if (o.p) return; o.p = []; if (!o.al) return;
    for (const top of AG) for (const m of top.children) {
      const g = m.geometry, P = g.attributes.position.array, I = g.index.array, yer = [], n = []; const ic = v => o.al(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], m.userData.m);
      for (let i = 0; i < I.length; i += 3) if (I[i] !== I[i + 1] && ic(I[i]) && ic(I[i + 1]) && ic(I[i + 2])) { yer.push(i); n.push(I[i], I[i + 1], I[i + 2]); } if (!n.length) continue;
      const es = new Map(), L = []; const ix = n.map(v => { if (!es.has(v)) { es.set(v, L.length); L.push(v); } return es.get(v); }), q = new THREE.BufferGeometry();
      for (const a in g.attributes) { const A = g.attributes[a], s = A.itemSize, d = new A.array.constructor(L.length * s); L.forEach((v, i) => { for (let c = 0; c < s; c++) d[i * s + c] = A.array[v * s + c]; }); if (a === 'position') for (let i = 0; i < d.length; i += 3) { d[i] -= o.x; d[i + 1] -= o.ust ? .995 : 0; d[i + 2] -= o.z; } q.setAttribute(a, new THREE.BufferAttribute(d, s, A.normalized)); } q.setIndex(ix);
      o.p.push({ q, m, g, yer, n });
    }
  };
  const agc = (k, mt) => ayir(k) || SB[k].p.map(({ q, m }) => { const a = new THREE.Mesh(q, mt || m.material); a.castShadow = m.castShadow; a.receiveShadow = true; a.renderOrder = m.renderOrder; a.userData.dolgu = 1; return a; });
  // ana parçadaki üçgenleri gizler ya da geri koyar
  const gizle = (k, e) => { const o = SB[k]; if (!!o.giz === e) return; o.giz = e; ayir(k); for (const p of o.p) { const I = p.g.index.array; p.yer.forEach((i, j) => { for (let c = 0; c < 3; c++) I[i + c] = e ? p.n[j * 3] : p.n[j * 3 + c]; }); p.g.index.needsUpdate = true; } };
  // hayalet: yerleştirirken gösterilen kopya
  W.sbYap = e => { const k = e.k.slice(3), g = new THREE.Group(); agc(k).forEach(m => g.add(m)); if (SB[k].can) SB[k].can.forEach(c => { const q = c.clone(true); q.visible = true; q.traverse(m => { m.userData = { dolgu: 1 }; }); g.add(q); }); g.position.set(e.x, W.sbY(e), e.z); g.rotation.y = e.r; return g; };
  W.sbBak = (k, v) => { const o = SB[k]; gizle(k, true); iz(k, true); o.g.visible = v; if (!v) o.an = ''; };

  // dokunma kutularını ve ayrı duran parçaları eşyanın kendi grubuna bağlar
  W.sbKur = () => { for (const k in SB) { const o = SB[k], g = o.g = new THREE.Group(); g.userData.yok = 1; g.position.set(o.x, o.ust ? .995 : 0, o.z); W.scene.add(g); g.updateMatrixWorld(true); for (const h of o.h) { const m = W.hits.find(x => x.userData.id === h); if (m) g.attach(m); } o.can = ({ pos: [W.posG], cay: [W.cay], atik: [W.atikE] }[k] || []).filter(Boolean); o.can.forEach(c => g.attach(c)); } };
  W.sbDiz = L => { for (const k in SB) { const o = SB[k]; if (!o.g) continue; const e = W.sbYer(k, L), an = e.ilk ? 'ilk' : [e.x, e.z, e.r].join(); o.g.visible = true; if (o.an === an) continue; o.an = an; gizle(k, !e.ilk); if (!e.ilk && !o.ek) { o.ek = agc(k); o.ek.forEach(m => o.g.add(m)); } if (o.ek) o.ek.forEach(m => m.visible = !e.ilk); o.g.position.set(e.x, W.sbY(e), e.z); o.g.rotation.y = e.r; o.g.updateMatrixWorld(true); iz(k, !e.ilk); } };

  // pişmiş ışıkta eşyanın ilk yerinde kalan gölge: aynı yüzeyden, ışığı yandaki temiz yerden alan yama
  const KAY = { araba: [0, -1.25], bitki0: [0, -1.95], bitki1: [-1.05, 0] }, dar = k => alan(k, SB[k].x, SB[k].z, 0);
  const kaydir = (k, R, ust) => { if (KAY[k]) return KAY[k]; const o = SB[k], X = R[1] - R[0] + .06, Z = R[3] - R[2] + .06, x = [[X, 0], [-X, 0], [X * 1.6, 0], [-X * 1.6, 0], [X * 2.4, 0], [-X * 2.4, 0]], z = [[0, -Z], [0, Z]], A = ust ? x : Math.abs(o.x) > 6.4 ? [...z, ...x] : [...x, ...z], S = ust ? [-5.0, 3.7, -.4, .4] : o.z > 0 ? [-6.99, 6.99, .8, 5.99] : [-6.99, 6.99, -7, -4.05];
    return A.find(([a, b]) => { const q = [R[0] + a, R[1] + a, R[2] + b, R[3] + b]; return q[0] >= S[0] && q[1] <= S[1] && q[2] >= S[2] && q[3] <= S[3] && !(ust ? DOLU.slice(0, 2) : []).some(d => kes(q, d)) && !Object.keys(SB).some(j => j !== k && SB[j].al && !!SB[j].ust === !!ust && kes(q, dar(j))); }) || [0, 0]; };
  // yüzeydeki (x, z) noktasının doku ve ışık adresini veren işlev: noktayı içeren üçgenden doğrusal
  const yuzey = (g, y) => { const P = g.attributes.position.array, I = g.index ? g.index.array : null, n = I ? I.length : P.length / 3, T = []; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(c => I ? I[i + c] : i + c); if (t.every(v => Math.abs(P[v * 3 + 1] - y) < .0025)) { const [A, B, C] = t.map(v => [P[v * 3], P[v * 3 + 2]]), D2 = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(D2) > 1e-4) T.push([t, A, B, C, D2]); } }
    return (U, x, z) => { let e = null, en = 1e9; for (const [t, A, B, C, D2] of T) { const a = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (z - C[1])) / D2, b = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (z - C[1])) / D2, c = 1 - a - b, d = -Math.min(a, b, c, 0); if (d < en) { en = d; e = [t, a, b, c]; if (!d) break; } } return e ? [0, 1].map(k => U[e[0][0] * 2 + k] * e[1] + U[e[0][1] * 2 + k] * e[2] + U[e[0][2] * 2 + k] * e[3]) : [0, 0]; }; };
  let zF, tF, tM; const yuzF = ust => { if (!ust) return zF = zF || [W.zemG, yuzey(W.zemG, W.zemG.attributes.position.array[1])]; if (!tF) { const m = AG[0].children.find(m => m.userData.m === 'mese'); tM = m.material; tF = [m.geometry, yuzey(m.geometry, .995)]; } return tF; };
  const iz = (k, v) => { const o = SB[k]; if (!o.g || !o.al || !o.g.parent) return; if (!v) { if (o.iz) o.iz.visible = false; return; } if (!o.iz) { const [G0, f] = yuzF(o.ust), u0 = G0.attributes.uv.array, u1 = G0.attributes.uv1.array, pay = o.ust ? .07 : .28, w = o.w / 2 + pay, d = o.d / 2 + pay, S = o.ust ? [-5.08, 3.78, -.385, .385] : [-6.99, 6.99, -7.9, 5.99], x0 = Math.max(S[0], o.x - w), x1 = Math.min(S[1], o.x + w), z0 = Math.max(S[2], o.z - d), z1 = Math.min(S[3], o.z + d), N = 8, [kx, kz] = kaydir(k, [x0, x1, z0, z1], o.ust), pz = [], a0 = [], a1 = [], rn = [], ix = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N, z = z0 + (z1 - z0) * j / N, kn = Math.min(x0 > S[0] ? i : 9, x1 < S[1] ? N - i : 9, z0 > S[2] ? j : 9, z1 < S[3] ? N - j : 9); pz.push(x, o.ust ? .9965 : .0035, z); a0.push(...f(u0, x, z)); a1.push(...f(u1, x + kx, z + kz)); rn.push(1, 1, 1, Math.min(1, kn / 2)); if (i < N && j < N) { const q = j * (N + 1) + i; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
      const g = new THREE.BufferGeometry(), A = (n, d, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(d), s)); A('position', pz, 3); A('uv', a0, 2); A('uv1', a1, 2); A('color', rn, 4); A('normal', pz.map((_, i) => i % 3 === 1 ? 1 : 0), 3); g.setIndex(ix); o.iz = new THREE.Mesh(g); o.iz.receiveShadow = true; o.iz.renderOrder = .5; o.iz.userData.yok = 1; W.scene.add(o.iz); }
    o.iz.visible = true; o.iz.material = o.ust ? yamaM(tM) : zemY(); };
  const zY = new Map(), yamaM = m => { if (!zY.has(m)) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = () => 'isikliY'; q.vertexColors = true; q.transparent = true; q.depthWrite = false; q.polygonOffset = true; q.polygonOffsetFactor = -1; zY.set(m, q); } return zY.get(m); };
  let zk = ''; const zemY = () => yamaM(W.zemK(zk || G.S && G.S.tema.zemin || 'seramik'));
  W.sbZemin = k => { zk = k; for (const k in SB) if (SB[k].iz && !SB[k].ust) SB[k].iz.material = zemY(); };
})();
