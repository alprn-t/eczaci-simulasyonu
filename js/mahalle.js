// Mahalle: karşılıklı altı dükkân yeri. Oyuncu gelince yeri kendi eczanesi olur, çıkınca tadilata girer.
// Her oyuncu kendi dükkânını merkezde görür; M.cer, içinde bulunulan dükkânın yeridir ve sokak ona göre çizilir.
// Online girişte iki yol var: bir eczanede çalışan olmak (M.isci = dükkân sahibinin anahtarı) ya da kendi eczaneni açmak.
window.M = { on: false, ad: '', plot: 1, cer: 1, kom: {}, gecmis: [], isci: '', evi: '', bakti: 0, yasak: new Set() };
(() => {
  const PI = Math.PI, A = () => W.ARSA, SIRA = [1, 4, 0, 2, 3, 5], RK = /^#[0-9a-f]{6}$/i, sayi = (v, a, b) => { v = +v; return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : 0; };
  // dükkân düzlemi <-> sokak düzlemi
  const T = (i, x, z) => { const [X, s] = A()[i]; return s ? [X - x, 26.4 - z] : [X + x, z]; }, TI = (i, x, z) => { const [X, s] = A()[i]; return s ? [X - x, 26.4 - z] : [x - X, z]; }, donus = i => A()[i][1] ? PI : 0;
  W.ortak = (x, z) => T(M.cer, x, z); W.yerele = (x, z) => TI(M.cer, x, z);
  const yaziT = (ad, t, logo) => W.tex(1536, 96, (x, w, h) => W.tabelaYaz(x, w, h, ad, t, logo));

  // ---------- ortak dükkân kalıbı: eczanenin kendi geometrisi, malzeme başına tek parça ----------
  let kalip = null, onk = null, tadG = null, tadT = null; const yer = [];
  const kalipYap = () => {
    const sepet = new Map(), at = (m, tam) => { const g = m.geometry.clone().applyMatrix4(m.matrixWorld), k = m.material.uuid + Object.keys(g.attributes).sort().map(n => n + g.attributes[n].array.constructor.name).join() + !!g.index; if (!sepet.has(k)) sepet.set(k, { mat: m.material, L: [] }); sepet.get(k).L.push(g); };
    W.scene.updateMatrixWorld(true); const gez = o => { if (!o.visible || o === W.sokak || o === W.shutter || o === W.front || o === W.mark || o === W.cam || o === W.cloud || o.userData.yok || o.isInstancedMesh || o.isSprite) return; if (o.isMesh && o.material.visible !== false && o.material.depthTest !== false && (!o.material.map || o.userData.dolgu)) at(o); o.children.forEach(gez); }; W.scene.children.forEach(gez);
    kalip = []; onk = []; for (const { mat, L } of sepet.values()) { let g; try { g = L.length > 1 ? ADD.merge(L, false) : L[0]; } catch { continue; } if (!g) continue; kalip.push([g, mat]); const p = g.attributes.position, ix = g.index ? g.index.array : null, n = ix ? ix.length : p.count, tut = []; for (let i = 0; i < n; i += 3) { const a = ix ? ix[i] : i, b = ix ? ix[i + 1] : i + 1, c = ix ? ix[i + 2] : i + 2; if ((p.getZ(a) + p.getZ(b) + p.getZ(c)) / 3 > 5.85) tut.push(a, b, c); } if (tut.length) { const h = new THREE.BufferGeometry(); for (const k in g.attributes) h.setAttribute(k, g.attributes[k]); h.setIndex(tut); onk.push([h, mat]); } }
  };
  const tadilat = () => {
    const b = new W.Batch(), DK = '#4b555a', WO = '#b98351', GR = '#9aa3a6'; for (let i = 0; i < 7; i++) { const x = -6.9 + i * 2.3; for (const z of [6.75, 7.65]) b.cy(.028, .028, 5.9, 10, GR, x, 2.95, z); b.cy(.02, .02, .9, 8, GR, x, 3.72, 7.2, PI / 2).cy(.02, .02, .9, 8, GR, x, 4.7, 7.2, PI / 2); if (i < 6) for (const y of [3.72, 4.7, 5.8]) b.cy(.02, .02, 2.3, 8, GR, x + 1.15, y, 7.65, 0, 0, PI / 2); if (i % 2 === 0 && i < 6) b.cy(.016, .016, 2.5, 8, GR, x + 1.15, 4.75, 7.66, 0, 0, 1.15); } for (let k = 0; k < 3; k++) b.bx(13.9, .05, .26, k % 2 ? '#a97545' : WO, 0, 3.78, 6.88 + k * .29);
    for (const s of [-1, 1]) b.bx(.04, 3.7, .06, WO, 5.1 + s * .2, 1.85, 7.35, -.16); for (let i = 0; i < 10; i++) b.bx(.4, .035, .05, WO, 5.1, .35 + i * .35, 7.59 - i * .056);
    b.mk = 5; for (const [x, y, z, r] of [[-5.9, .1, 6.65, .1], [-5.9, .28, 6.65, -.1], [-5.25, .1, 6.7, .3], [-5.55, .46, 6.66, .05]]) b.add(W.RB(.62, .17, .4, .07), '#c9c2b2', x, y, z, 0, r); b.mk = undefined; for (const [x, c] of [[3.3, '#1f7a5a'], [3.65, '#c98a12'], [3.95, '#e9ecec']]) b.cy(.13, .11, .26, 22, '#dfe4e5', x, .13, 6.6).cy(.115, .115, .01, 22, c, x, .262, 6.6);
    for (const x of [-1.9, 1.9]) b.cy(.03, .17, .5, 22, '#e2702a', x, .28, 7.3).cy(.085, .11, .1, 22, '#fff', x, .3, 7.3).bx(.4, .04, .4, '#e2702a', x, .02, 7.3); b.bx(3.5, .1, .02, '#f0c64a', 0, .52, 7.3); for (let i = 0; i < 9; i++) b.bx(.16, .1, .024, DK, -1.6 + i * .4, .52, 7.3, 0, 0, 0);
    b.bx(1.74, 2.46, .05, '#c49a66', 0, 1.24, 6.06); for (const y of [.5, 1.3, 2.1]) b.bx(1.74, .03, .012, '#a97f4e', 0, y, 6.09); const g = b.mesh(false); tadG = g.geometry;
    const kg = (w, h, bas, alt) => W.tex(w, h, (x, a, c) => { x.fillStyle = '#c9a878'; x.fillRect(0, 0, a, c); x.globalAlpha = .18; for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? '#8a6a40' : '#ecd6ae'; x.beginPath(); const p = Math.random() * a; x.moveTo(p, 0); x.lineTo(p + (Math.random() - .5) * 120, c); x.stroke(); } x.globalAlpha = 1; x.fillStyle = 'rgba(244,238,214,.85)'; for (const p of [.25, .5, .75]) x.fillRect(a * p - 9, 0, 18, c); x.textAlign = 'center'; x.fillStyle = '#c8102e'; x.fillRect(a * .16, c * .27, a * .68, c * .42); x.fillStyle = '#fff'; x.font = '800 74px "Schibsted Grotesk",sans-serif'; x.fillText(bas, a / 2, c * .49); x.font = '600 32px "Schibsted Grotesk",sans-serif'; x.fillText(alt, a / 2, c * .62); }); tadT = new THREE.MeshStandardMaterial({ map: kg(900, 352, 'TADİLATTA', 'Sahibi gelince yeniden açılır'), roughness: .9 });
  };
  // i numaralı yeri çizer: sahibi varsa onun eczanesi, yoksa tadilat
  const arsaKur = i => {
    const o = yer[i], ben = M.cer === i, sahip = M.on && M.plot === i ? { ad: N.ad, d: M.ozet().d, e: M.ozet().e, ben: 1 } : Object.values(M.kom).find(k => k.m === i), eski = (UI.set.eski || {})[M.slug + i], j = ben ? 'ben' : sahip ? JSON.stringify([sahip.ad, sahip.d, sahip.e]) : 'tad' + (eski || ''); if (o.j === j) return; o.j = j;
    for (const c of o.g.children.slice()) if (c !== o.h) { o.g.remove(c); } o.at.forEach(f => f()); o.at = []; o.h.userData.off = ben; o.g.visible = !ben; o.P = sahip || null; if (o.isci) { o.isci.del(); o.isci = null; } if (ben) return;
    const t = sahip ? sahip.d.t : { duvar: '#cfcabd', boya: '#8d979a', banko: '#cfcabd', tabela: '#5b666b', zemin: 'seramik' }, mats = {}; for (const k in W.mats) { const m = W.mats[k].clone(); m.userData = {}; m.onBeforeCompile = W.mats[k].onBeforeCompile; m.customProgramCacheKey = W.mats[k].customProgramCacheKey; m.color.set(t[k.replace('2', '')]); mats[W.mats[k].uuid] = m; o.at.push(() => m.dispose()); }
    for (const [g, m] of sahip ? kalip : onk) { const q = new THREE.Mesh(g, mats[m.uuid] || m); q.castShadow = false; q.receiveShadow = true; o.g.add(q); }
    const yz = yaziT(sahip ? sahip.d.ad : eski ? eski + ' tadilatta' : 'Tadilatta', t, !!(sahip || eski)), on = new THREE.Mesh(new THREE.PlaneGeometry(12, .75), new THREE.MeshStandardMaterial({ map: yz, roughness: .6, transparent: true, depthWrite: false })); on.position.set(0, 3.02, 6.406); o.g.add(on); if (sahip) o.g.add(W.eTabela()); o.at.push(() => { yz.dispose(); on.geometry.dispose(); on.material.dispose(); });
    if (sahip) { const f = new THREE.Mesh(W.zemG, W.zemK(t.zemin)); o.g.add(f); for (const [k, x, z, r] of sahip.e) { const e = W.esyaYap({ id: '_', k, x, z, r, a: 1 }); e.traverse(m => m.castShadow = false); o.g.add(e); } }
    else { const q = new THREE.Mesh(tadG, W.vmat); q.castShadow = false; q.receiveShadow = true; o.g.add(q); for (const x of [-4.05, 4.05]) { const p = new THREE.Mesh(tadP, tadT); p.position.set(x, 1.5, 6.12); o.g.add(p); } }
  };
  let tadP; M.ciz = () => { if (!kalip) return; yer.forEach((_, i) => arsaKur(i)); etiket(); };
  const etiket = () => yer.forEach((o, i) => { const P = o.P; o.h.userData.label = !P ? (M.on ? 'Tadilatta: sahibi gelince açılır' : 'Tadilatta: mahalleye katıl') : P.ben ? 'Kendi eczanene gir' : P.f !== P.m ? `Kapalı: ${P.ad} komşuda` : P.d.a ? `${P.d.ad}: içeri gir` : `${P.d.ad}: kapısı kilitli`; });
  // sokağı ve dükkânları, içinde bulunulan dükkâna göre yerleştirir
  M.yerles = () => { const [X, s] = A()[M.cer]; W.sokak.position.set(s ? X : -X, 0, s ? 26.4 : 0); W.sokak.rotation.y = s ? PI : 0; W.sokak.updateMatrixWorld(true); W.solKur(); M.ciz(); };
  M.kur = () => { kalipYap(); W.scene.add(W.eTabela()); tadilat(); tadP = new THREE.PlaneGeometry(5.1, 2); A().forEach(([X, s], i) => { const g = new THREE.Group(); g.position.set(X, 0, s ? 26.4 : 0); g.rotation.y = s ? PI : 0; W.sokak.add(g); yer[i] = { g, at: [], h: W.hit('komsu:' + i, '', 1.9, 2.4, .5, 0, 1.2, 6.3, 0, g) }; }); };

  // ---------- özet: komşuların göreceği kadarı ----------
  let sahibim = null; M.ozet = () => { const S = N.misafir ? sahibim : G.S; if (!S) return { d: { ad: '', t: G.TEMA, a: 0, y: 0, g: 1, r: 50 }, e: [] }; if (!N.misafir) sahibim = { ad: S.ad, tema: S.tema, stars: S.stars, day: S.day, rep: S.rep, esya: S.esya }; return { d: { ad: S.ad, t: { ...S.tema }, a: UI.set.kapi === false ? 0 : 1, y: Math.round(S.stars), g: S.day, r: Math.round(S.rep) }, e: S.esya.filter(e => !String(e.k).startsWith('sb_')).slice(0, 60).map(e => [e.k, e.x, e.z, +e.r.toFixed(2)]) }; };
  const coz = q => { const d = q.d && typeof q.d === 'object' ? q.d : {}, t = d.t && typeof d.t === 'object' ? d.t : {}, tm = { ...G.TEMA }; for (const k of ['duvar', 'boya', 'banko', 'tabela']) if (RK.test(t[k])) tm[k] = t[k]; if (Object.hasOwn(W.ZEMIN, String(t.zemin))) tm.zemin = t.zemin; if (RK.test(t.yazi)) tm.yazi = t.yazi; if ([1, 2, 3].includes(+t.font)) tm.font = +t.font; if (['sicak', 'soguk', 'los'].includes(t.isik)) tm.isik = t.isik; if (typeof t.slogan === 'string') tm.slogan = N.temizle(t.slogan, 34); return { d: { ad: N.temizle(d.ad, 26) || 'Eczane', t: tm, a: d.a ? 1 : 0, y: sayi(d.y, 0, 9999), g: sayi(d.g, 1, 9999), r: sayi(d.r, 0, 100) }, e: (Array.isArray(q.e) ? q.e.slice(0, 60) : []).filter(e => Array.isArray(e) && Object.hasOwn(D.ESYA, String(e[0]))).map(e => [e[0], sayi(e[1], -7, 7), sayi(e[2], -8, 6), sayi(e[3], -7, 7)]) }; };

  // ---------- oda ----------
  let oda = null, ilk = null, t1 = 0, t2 = 0, sonP = '', sonO = '', sonS = '', sonZ = {};
  const slug = s => s.toLocaleLowerCase('tr').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c]).replace(/[^a-z0-9]/g, '').slice(0, 16);
  const bosYer = () => { const d = new Set(Object.values(M.kom).map(k => k.m)), ist = (UI.set.yer || {})[M.slug]; return [ist, ...SIRA].find(i => i >= 0 && i < 6 && !d.has(i)); };
  const otur = i => { const ev = M.cer === M.plot; M.plot = i; UI.set.yer = { ...UI.set.yer, [M.slug]: i }; UI.saveSet(); if (ev || !N.misafir) M.cer = i; M.yerles(); };
  const kisiler = c => {
    const g = {}; for (const p of c.peers) {
      if (p.sameTab) continue; const q = p.presence || {}; if (typeof q.k !== 'string' || !/^o[a-z0-9]{9}$/.test(q.k) || q.k === N.me || g[q.k]) continue; let P = M.kom[q.k]; if (P && P.peer !== p.peer) continue; const cal = typeof q.c === 'string' && /^o[a-z0-9]{9}$/.test(q.c) ? q.c : ''; if (!(Number.isInteger(q.m) && q.m >= 0 && q.m < 6) && !cal) continue; g[q.k] = 1;
      const yeni = !P; if (yeni) P = M.kom[q.k] = { k: q.k, id: q.k, peer: p.peer, x: 0, z: 7.5, r: 0, ne: 0 }; P.ad = N.temizle(q.ad, 18) || 'Eczacı'; const cn = q.cn === 'k' || q.cn === 'e' ? q.cn : ''; const kr = D.karCoz(q.kr); if (P.cn !== cn || P.kr !== kr.join()) { P.cn = cn; P.kr = kr.join(); if (P.b) { P.b.del(); P.b = null; } } P.m = cal ? -1 : q.m; P.c = cal; P.w = sayi(q.w, 0, 9999); P.ts = +q.ts || 0; { const z = JSON.stringify(q.s || 0); if (P.sj !== z) { P.sj = z; P.st = saatCoz(q.s); } } P.f = Number.isInteger(q.f) && q.f >= 0 && q.f < 6 ? q.f : Math.max(0, P.m); const s = Array.isArray(q.p) ? q.p.map(Number) : []; if (s.length >= 4 && s.every(Number.isFinite)) { P.x = sayi(s[0], -60, 60); P.z = sayi(s[1], -10, 60); P.r = s[2]; P.ne = s[3]; }
      const j = JSON.stringify([q.d, q.e]); if (P.j !== j) { P.j = j; Object.assign(P, coz(q)); } if (yeni && M.on && M.hazir) { UI.toast(P.c ? `${P.ad} mahallede çalışmaya başladı` : `${P.ad} geldi, ${P.d.ad} açıldı`); SND.ding(); } if (M.slug && P.m >= 0) { const e = UI.set.eski = UI.set.eski || {}; if (e[M.slug + P.m] !== P.d.ad) { e[M.slug + P.m] = P.d.ad; UI.saveSet(); } }
    }
    for (const k in M.kom) if (!g[k]) { const P = M.kom[k]; if (P.b) { P.b.del(); } if (M.hazir) UI.toast(P.c ? `${P.ad} ayrıldı` : `${P.ad} ayrıldı, ${P.d.ad} tadilata girdi`); delete M.kom[k]; }
    if (ilk) { const f = ilk; ilk = null; setTimeout(f, 250); } const ev = N.misafir && M.kom[M.evi]; if (ev && ev.m >= 0 && ev.m !== M.cer && !gecis) { M.cer = ev.m; M.yerles(); } if (M.hazir) { const r = M.plot >= 0 && Object.values(M.kom).find(k => k.m === M.plot && (k.ts < M.ts || (k.ts === M.ts && k.k < N.me))); if (r) { const i = bosYer(); if (i != null) { otur(i); UI.toast('Yerin dolmuştu, dükkânın yan tarafa taşındı'); } } M.ciz(); } if (UI.odaYenile) UI.odaYenile();
  };
  const duy = m => { const q = m.data; if (m.sameTab || !q || typeof q !== 'object') return; const P = M.kom[q.f]; if (!P || P.peer !== m.peer) return; if (q.k === 'x' && q.to === N.me && N.misafir && M.evi === q.f) { const t = `${P.ad} seni dükkândan çıkardı`; return M.isci ? M.isBirak(t) : M.don(t); } if (q.k !== 'z' || performance.now() - (sonZ[q.f] || 0) < 500) return; sonZ[q.f] = performance.now(); const s = N.temizle(q.s); if (!s) return; M.gecmis.push([P.ad, s]); if (P.b) UI.say(P, s); UI.toast(`${P.ad}: ${s}`); SND.click(); if (UI.odaYenile) UI.odaYenile(); };
  // ortak nöbet ve saat: [bu gece nöbet mi, evre, dakika]; kendi dükkânındaki en eski sahip öncüdür, herkes ona uyar
  const EVRE = ['sabah', 'gun', 'aksam', 'son']; M.saat = () => { const S = G.S; if (!S || N.misafir || !M.hazir) return 0; const e = EVRE.indexOf(S.d.ph); return [(e > 1 ? G.duty(S.day + 1) : S.d.duty) ? 1 : 0, e, Math.round(S.t / 3) * 3]; };
  const saatCoz = q => Array.isArray(q) && q.length === 3 ? { n: q[0] ? 1 : 0, ph: sayi(q[1], 0, 3), t: sayi(q[2], 0, 1440), z: performance.now() } : null;
  M.oncu = () => { if (!M.on || !M.hazir || N.misafir) return null; let b = null; for (const k of Object.values(M.kom)) if (k.m >= 0 && k.f === k.m && k.st && (!b || k.ts < b.ts || (k.ts === b.ts && k.k < b.k))) b = k; return b && (b.ts < M.ts || (b.ts === M.ts && b.k < N.me)) ? b.st : null; };
  const yay = (tam, o = M.ozet()) => ({ ...(tam ? { k: N.me, ad: N.ad, ts: M.ts, cn: UI.set.cins || 'e', kr: D.karKod() } : {}), m: M.hazir ? M.plot : -1, c: M.isci, w: M.bakti, f: M.cer, d: o.d, e: o.e, s: M.saat() });
  M.cins = () => { if (M.on && oda) oda.presence({ cn: UI.set.cins || 'e', kr: D.karKod() }).catch(() => { }); };
  const yerim = () => [+G.pl.x.toFixed(2), +G.pl.z.toFixed(2), +G.pl.yaw.toFixed(2), C.otur ? 2 : G.S && G.S.basket.length ? 1 : 0];

  // 1) mahalleye bağlan (henüz seyirci)  2) M.yerAc(): kendi eczanen  ya da  M.calis(k): onun eczanesinde çalış
  M.baglan = async (ad, isim) => {
    M.cik(); await Promise.all([M.birak, N.birak]); const k = slug(ad); if (k.length < 3) throw new Error('kod'); const r = await N.kanal(); if (!r) throw new Error('yok'); N.ad = N.temizle(isim, 18) || 'Eczacı';
    M.slug = k; M.ad = ad.toLocaleUpperCase('tr'); M.kom = {}; M.hazir = false; M.isci = ''; M.bakti = 0; M.gecmis = []; M.yasak = new Set(); M.ts = Date.now(); oda = await r.join('mahalle-' + M.slug); M.on = true; oda.on('oyun', duy, () => { });
    const p = new Promise(ok => { ilk = ok; setTimeout(ok, 2500); }); oda.onPeers(kisiler, () => { if (M.on) { UI.toast('Mahalle bağlantısı kapandı', 1); M.cik(); } }); await oda.presence(yay(1)); await p; ilk = null;
  };
  M.bosVar = () => bosYer() != null;
  M.yerAc = async () => { const i = bosYer(); if (i == null) throw new Error('dolu'); M.isci = ''; M.hazir = true; M.ts = Date.now(); sonP = sonO = sonS = ''; otur(i); await oda.presence(yay(1)); await N.ac('dukkan-' + N.me, N.ad); };
  M.calis = async k => {
    const P = M.kom[k]; if (!P || P.m < 0) throw new Error('yokev'); if (P.f !== P.m) throw new Error('komsuda'); if (!P.d.a) throw new Error('kilit'); gecis = 1;
    try { M.evi = k; await N.katil('dukkan-' + k, N.ad); M.isci = k; M.bakti = 0; M.plot = -1; M.cer = P.m; M.hazir = true; sonP = sonO = ''; M.yerles(); UI.basla(() => G.enter()); G.pl.x = 0; G.pl.z = 4.9; G.pl.yaw = 0; gecis = 0; await oda.presence(yay(1)); } catch (e) { gecis = 0; if (N.on) N.cik(); N.misafir = false; M.isci = M.evi = ''; M.plot = M.cer; throw e; }
  };
  // işten ayrılan ya da dükkânı kapanan çalışan seçim ekranına döner
  M.isBirak = m => { UI.force(); if (N.on) N.cik(); N.misafir = false; M.isci = M.evi = ''; M.hazir = false; M.plot = M.cer; for (const k in M.kom) if (M.kom[k].b) { M.kom[k].b.del(); M.kom[k].b = null; } G.run = false; G.S = null; UI.main(); M.ciz(); if (oda) oda.presence(yay(1)).catch(() => { }); UI.toast(m || 'İşten ayrıldın'); if (M.on) UI.P.secim(); };
  M.kov = k => { M.yasak.add(k); const P = M.kom[k]; if (P && oda) { const at = n => { if (!oda || !M.yasak.has(k) || (n < 20 && !N.peers[k])) return; oda.emit('oyun', { k: 'x', f: N.me, to: k }).catch(() => { }); if (n) setTimeout(() => at(n - 1), 600); }; at(20); UI.toast(`${P.ad} dükkândan çıkarıldı`); } };

  M.cik = () => { const g = N.misafir, c = M.isci; if (N.on) N.cik(); M.isci = M.evi = ''; if (M.plot < 0) M.plot = M.cer; if (g) { N.misafir = false; if (c) { G.run = false; G.S = null; UI.main(); } else G.load(); } const o = oda; oda = null; M.on = M.hazir = false; M.slug = ''; for (const k in M.kom) if (M.kom[k].b) M.kom[k].b.del(); M.kom = {}; if (o) M.birak = N.ayril(o); if (kalip) { M.cer = M.plot; M.yerles(); } };
  // kapıdan geçiş
  const perde = a => document.body.classList.toggle('perde', a); let gecis = 0;
  M.kapi = async i => { const o = yer[i], P = o.P; if (gecis) return; if (!P) { SND.err(); if (!M.on) return UI.P.katil(); return UI.toast('Burası tadilatta. Sahibi gelince açılır'); } if (P.ben) return M.don(); if (M.isci) return UI.toast(`${S().ad} çalışanısın. İş değiştirmek için menüden işten ayrıl`); if (P.f !== P.m) return UI.toast(`${P.ad} şu an komşuda, dükkânı kapalı`); if (!P.d.a) return UI.toast(`${P.ad} kapısını kilitlemiş`);
    gecis = 1; perde(1); SND.ding(); try { if (G.S.basket.length) G.back(); if (!N.misafir) { M.ozet(); G.save(); } N.cik(); M.evi = P.k; await N.katil('dukkan-' + P.k, N.ad); M.cer = P.m; M.yerles(); C.reset(); G.enter(); G.pl.x = 0; G.pl.z = 4.9; G.pl.yaw = 0; UI.toast(`${S().ad}: hoş geldin`); } catch (e) { console.warn('ziyaret', e); gecis = 0; await M.don('Komşunun kapısı açılmadı, kendi dükkânına döndün'); } gecis = 0; perde(0); };
  const S = () => G.S;
  M.don = async (m, yerinde) => { if (gecis) return; gecis = 1; perde(1); try { UI.force(); if (N.on) N.cik(); N.misafir = false; M.evi = ''; G.load(); M.cer = M.plot; M.yerles(); C.reset(); G.pl.x = 0; G.pl.z = 4.9; G.pl.yaw = 0; if (M.on) await N.ac('dukkan-' + N.me, N.ad); UI.toast(m || 'Kendi eczanendesin'); } catch (e) { console.warn('dönüş', e); } gecis = 0; perde(0); };
  M.koptu = () => { if (gecis) return; if (M.isci) return M.isBirak('Eczanenin sahibi çıktı, dükkân tadilata girdi'); if (N.misafir) M.don('Dükkânın sahibi çıktı, kendi eczanene döndün'); else { N.cik(); if (M.on) setTimeout(() => { if (M.on && !N.on && !N.misafir) N.ac('dukkan-' + N.me, N.ad).catch(() => { }); }, 3000); } };
  M.HIZLI = N.HIZLI = ['Merhaba komşu!', 'Dükkânıma gelsene', 'Bankoya bakar mısın?', 'Raflar bende', 'Stok bitiyor, sipariş ver', 'Eline sağlık!'];
  M.yaz = s => { s = N.temizle(s); if (!s || !oda) return; M.gecmis.push(['Sen', s]); UI.toast(`Sen: ${s}`); oda.emit('oyun', { k: 'z', f: N.me, s }).catch(e => { if (e && e.code === 'not_permitted') UI.toast('Mesaj için sayfada “Katkıda bulunan” erişimin olmalı', 1); }); }; N.hizli = i => M.yaz(M.HIZLI[i]);
  { const o = G.odendi; G.odendi = (...a) => { if (N.misafir) M.bakti++; return o(...a); }; }
  G.ETK.komsu = i => { M.kapi(+i); };

  // ---------- her kare ----------
  const isim = P => { const tx = W.tex(360, 72, (x, w, h) => { x.fillStyle = 'rgba(12,74,68,.92)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 20); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 36px "Schibsted Grotesk",sans-serif'; x.fillText(P.ad, w / 2, 49); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, toneMapped: false })); s.scale.set(.62, .124, 1); s.position.y = 1.98; P.b.g.add(s); };
  const onl = ['#1487a0', '#c98a12', '#6a4fb0', '#4f8a3c', '#b0527e', '#d1622d'];
  M.tick = dt => {
    W.yaya = [T(M.cer, G.pl.x, G.pl.z)]; if (!M.on || !oda || !M.hazir) return;
    if ((t1 += dt) > .13) { t1 = 0; const p = { p: yerim(), f: M.cer, m: M.plot, c: M.isci, w: M.bakti }, j = JSON.stringify(p); if (j !== sonP && !gecis) { sonP = j; oda.presence(p).catch(() => { }); } }
    if ((t2 += dt) > 1) { t2 = 0; { const z = M.saat(), j = JSON.stringify(z); if (j !== sonS) { sonS = j; oda.presence({ s: z }).catch(() => { }); } } const o = M.ozet(), j = JSON.stringify(o); if (j !== sonO) { sonO = j; oda.presence(o).catch(() => { }); M.ciz(); } else etiket(); }
    for (const k in M.kom) { const P = M.kom[k]; if (!P.b) { let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; const er = P.cn ? P.cn === 'e' : h % 2; P.b = W.person(P.cn && P.kr ? W.karLook(P.cn, P.kr.split(',').map(Number)) : W.look(er ? 'e' : 'k', 30, { coat: true, top: onl[h % 6], pan: '#2b3950', cane: false, bag: false, hs: er ? 'short' : 'bun', hair: ['#2a1d16', '#5b3a22', '#1d1a1a'][h % 3] })); isim(P); P.yeni = 1; }
      const o = T(P.f, P.x, P.z), q = TI(M.cer, ...o), g = P.b.g.position, dx = q[0] - g.x, dz = q[1] - g.z, d = Math.hypot(dx, dz); W.yaya.push(o); if (P.yeni || d > 5 || P.cer !== M.cer) { g.set(q[0], 0, q[1]); P.yeni = 0; P.cer = M.cer; } else { const u = Math.min(1, dt * 9); g.x += dx * u; g.z += dz * u; } P.b.yur = d > .06; P.b.face = P.r + PI + donus(P.f) - donus(M.cer); P.b.hold = P.ne === 1; P.b.sit = P.ne === 2; P.b.upd(dt); if (!P.b.sit && !P.b.yur) g.y = 0; }
  };
})();
