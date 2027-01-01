// Birlikte oynama. Her oyuncu durumu (G.S) kendinde tutar, yalnız farkları yollar; simülasyonu ev sahibi yürütür.
// Mesajlar kaybolabilir: sıra numarası, yeniden isteme ve düzenli özet karşılaştırması durumu eşit tutar.
// Odadan gelen her şey güvenilmezdir: metinlerden işaretleme karakterleri ayıklanır, anahtarlar süzülür.
(() => {
  const KOTU = /[<>"`\u0000-\u001f]/g, ANAH = /^(?!__proto__$|constructor$|prototype$)[\w:.\- ]{1,64}$/, EPS = { t: .6, pat: .05, en: 1.5, hot: 2, mor: .5 };
  const kopya = x => x === undefined ? x : JSON.parse(JSON.stringify(x)), anah = x => x && typeof x === 'object' && !Array.isArray(x) ? x.id ?? x.u ?? x.lot : undefined;
  const temiz = (v, d = 0) => { if (d > 14) return null; if (typeof v === 'string') return v.replace(KOTU, '').slice(0, 600); if (typeof v === 'number') return Number.isFinite(v) ? v : 0; if (Array.isArray(v)) return v.slice(0, 600).map(x => temiz(x, d + 1)); if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (ANAH.test(k)) o[k] = temiz(v[k], d + 1); return o; } return v === true || v === false ? v : null; };
  const anahli = L => L.every(x => anah(x) != null), esit = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- fark ve uygulama ----------
  const fark = (a, b, ad) => {
    if (a === b) return; if (typeof a === 'number' && typeof b === 'number') { const n = +(b - a).toFixed(4); return Math.abs(n) > (EPS[ad] || 0) ? ['+', n] : undefined; }
    if (Array.isArray(a) && Array.isArray(b)) {
      if ((a.length || b.length) && anahli(a) && anahli(b)) { const A = new Map(a.map(x => [String(anah(x)), x])), B = new Map(b.map(x => [String(anah(x)), x])), c = {}, y = [], s = []; let var_ = 0; for (const [k, x] of B) { if (!A.has(k)) { y.push(kopya(x)); var_ = 1; } else { const f = fark(A.get(k), x); if (f) { c[k] = f; var_ = 1; } } } for (const k of A.keys()) if (!B.has(k)) { s.push(k); var_ = 1; } return var_ ? ['k', c, y, s] : undefined; }
      if (esit(a, b)) return; if (b.length > a.length && a.length && esit(a, b.slice(0, a.length))) return ['p', kopya(b.slice(a.length))]; return ['=', kopya(b)];
    }
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const c = {}, s = []; let var_ = 0; for (const k of Object.keys(b)) { if (b[k] === undefined) continue; const f = k in a ? fark(a[k], b[k], k) : ['=', kopya(b[k])]; if (f) { c[k] = f; var_ = 1; } } for (const k of Object.keys(a)) if (!(k in b) || b[k] === undefined) { s.push(k); var_ = 1; } return var_ ? ['o', c, s] : undefined; }
    return ['=', kopya(b) ?? null];
  };
  const sirala = L => { if (L.length > 1 && L[0].lot && L[0].e != null && !L[0].pid) L.sort((a, b) => a.e - b.e); };
  const uygula = (o, f) => {
    if (!f || !o) return; if (f[0] === 'o') { for (const k of Object.keys(f[1])) tek(o, k, f[1][k]); for (const k of f[2] || []) if (ANAH.test(k)) delete o[k]; }
    else if (f[0] === 'k' && Array.isArray(o)) { for (const x of o) { const g = f[1][anah(x)]; if (g) uygula(x, g); } for (const y of f[2]) if (!o.some(x => String(anah(x)) === String(anah(y)))) o.push(kopya(y)); for (const k of f[3]) { const i = o.findIndex(x => String(anah(x)) === k); if (i >= 0) o.splice(i, 1); } sirala(o); }
  };
  const tek = (o, k, f) => { if (!ANAH.test(k) || !Array.isArray(f)) return; if (f[0] === '+') o[k] = +((typeof o[k] === 'number' ? o[k] : 0) + f[1]).toFixed(4); else if (f[0] === '=') o[k] = kopya(f[1]); else if (f[0] === 'p') { if (Array.isArray(o[k])) o[k].push(...kopya(f[1])); else o[k] = kopya(f[1]); } else { if (o[k] == null || typeof o[k] !== 'object') o[k] = f[0] === 'k' ? [] : {}; uygula(o[k], f); } };
  N._ = { fark, uygula, temiz };
  const ozet = S => { const t = JSON.stringify([Object.keys(S.stock).sort().map(k => S.stock[k].map(l => l.lot + l.q)), S.cart.map(c => c.lot).sort(), S.pats.map(p => [p.id, p.st, p.slot, p.gone ? 1 : 0, p.kim, p.need.length, p.haz.length]).sort(), S.esya.map(e => [e.id, e.x, e.z, e.r, e.a]).sort(), S.ad, S.tema, S.team.map(s => [s.id, s.uc, s.task && s.task.k]).sort(), S.deliv.map(o => o.id).sort(), S.kacak.map(o => o.id).sort(), Object.keys(S.d.done).sort(), S.d.ph, S.day, S.d.dirt.slice().sort(), S.inv.map(i => i.id + i.paid).sort(), (S.fat || []).map(f => f.id + f.st).sort(), Object.keys(S.upg).sort(), Math.round(S.money / 50)]).replace(KOTU, ''); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h; };

  // ---------- durum ----------
  N.me = 'o' + Array.from({ length: 9 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]).join('');
  let oda = null, gol = null, sira = 0, giden = new Map(), gelen = {}, al = {}, kay = {}, kuy = [], ol = [], t1 = 0, t2 = 0, t3 = 0, t4 = 0, yn = 0, kotuN = 0, anlik = null, bekle = null, hak = 30, sahipsiz = 0, son = ''; const icerde = new Set();
  N.kanal = async () => { if (window.__oda) return window.__oda; if (!window.claude || !claude.use) return N.es || null; return Promise.race([claude.use('room').catch(() => null), new Promise(r => setTimeout(() => r(null), 20000))]); };
  N._.dur = () => ({ gol, al, sira, kotuN, kuy: kuy.length, bekle, giden, h: G.S && ozet(G.S) });
  const yolla = (m, ivedi) => { ivedi ? kuy.unshift(m) : kuy.push(m); };
  const parca = (k, q, metin, ek = {}) => { const n = Math.max(1, Math.ceil(metin.length / 1500)); return Array.from({ length: n }, (_, i) => ({ k, f: N.me, q, i, n, s: metin.slice(i * 1500, i * 1500 + 1500), ...ek })); };
  const bosalt = dt => { hak = Math.min(30, hak + dt * 26); while (kuy.length && hak >= 1 && oda) { hak--; const m = kuy.shift(); oda.emit('oyun', m).catch(e => { if (e && e.code === 'not_permitted' && !N.izinsiz) { N.izinsiz = 1; UI.toast('Bu sayfada yalnız izleyebilirsin. Sahibinden “Katkıda bulunan” erişimi iste', 1); } }); } };
  N.olay = (...a) => { if (N.on) ol.push(a); };
  N.flush = () => { if (!N.on || !G.S || !gol) return; const f = fark(gol, G.S); if (!f && !ol.length) return; if (f) uygula(gol, f); const m = JSON.stringify({ f, e: ol.splice(0, 12) }), p = parca('p', ++sira, m); giden.set(sira, { p, f }); if (giden.size > 400) giden.delete(giden.keys().next().value); p.forEach(x => yolla(x)); };

  const isle = (kim, m) => { if (m.f) { if (G.S) { const sh = N.host ? G.S.pats.filter(p => !p.gone && G.sahip(p)).map(p => [p.id, p.sah]) : []; uygula(G.S, m.f); uygula(gol, m.f); /* aynı anda iki kişi karşılarsa ilk gelen kalır */ for (const [id, k] of sh) { const p = G.S.pats.find(p => p.id === id); if (p && !p.gone && p.sah !== k) { p.sah = k; if (p.kim === kim) p.kim = k; } } } } for (const e of m.e || []) olay(kim, e); };
  const olay = (kim, [t, a, b]) => { const P = N.peers[kim] || {}; if (t === 't') UI.toast(String(a).slice(0, 160), b); if (t === 's') { const p = G.pats.find(p => p.id === a); if (p) UI.say(p, String(b).slice(0, 200)); } if (t === 'k') G.courier(null); if (t === 'm') { W.kedi.path = []; W.kedi.sev = 3; W.kalp(W.kedi.g.position.x, .45, W.kedi.g.position.z); } if (t === 'b' && N.host && G.S.d.ph === 'aksam') { G.endDay(); N.flush(); } if (t === 'n' && N.host && G.S.d.ph === 'son') G.next(); };
  const sirayla = kim => { const g = gelen[kim] = gelen[kim] || {}; if (!gol) return; let q = al[kim] || 0; while (g[q + 1] && g[q + 1].n === g[q + 1].k) { q++; const m = JSON.parse(g[q].s.join('')); delete g[q]; const c = temiz(m); al[kim] = q; (kay[kim] = kay[kim] || new Map()).set(q, c.f); if (kay[kim].size > 120) kay[kim].delete(kay[kim].keys().next().value); try { isle(kim, c); } catch (e) { console.warn('ağ', e); } } };
  const topla = (o, m) => { if (!(m.n > 0 && m.n <= 400 && m.i >= 0 && m.i < m.n) || typeof m.s !== 'string') return null; const r = o || { n: m.n, k: 0, s: [], t: performance.now() }; if (r.s[m.i] == null) { r.s[m.i] = m.s; r.k++; r.t = performance.now(); } return r; };
  const duy = msg => {
    if (msg.sameTab) return; const m = msg.data; if (!m || typeof m !== 'object' || typeof m.f !== 'string' || m.f === N.me) return; const P = N.peers[m.f]; if (!P || P.peer !== msg.peer || (N.host && m.k !== 'g' && M.yasak.has(m.f))) return;
    if (m.k === 'p') { if (!Number.isInteger(m.q) || m.q <= (al[m.f] || 0) || m.q > (al[m.f] || 0) + 3000) return; const g = gelen[m.f] = gelen[m.f] || {}; const r = topla(g[m.q], m); if (r) g[m.q] = r; sirayla(m.f); }
    else if (m.k === 'n' && m.to === N.me && Array.isArray(m.l)) { m.l.slice(0, 12).forEach(([q, i]) => { const g = giden.get(q); if (g) (i == null ? g.p : g.p.filter(x => i.includes(x.i))).forEach(x => yolla(x, 1)); }); }
    else if (m.k === 'g' && N.host && (UI.set.kapi !== false || icerde.has(m.f)) && !M.yasak.has(m.f)) { icerde.add(m.f); /* kapı sonradan kapansa da içerideki çalışan eşitlenir */ N.flush(); kuy = kuy.filter(x => x.k !== 's' || x.to !== m.f); parca('s', sira, JSON.stringify({ S: G.S, q: { ...al, [N.me]: sira } }), { to: m.f, id: Date.now() % 1e9 }).forEach(x => yolla(x)); }
    else if (m.k === 'g' && N.host) yolla({ k: 'red', f: N.me, to: m.f }, 1);
    else if (m.k === 'red' && m.to === N.me && P.h && N.ret) N.ret();
    else if (m.k === 's' && m.to === N.me && P.h) { if (!anlik || anlik.id !== m.id) anlik = { id: m.id, kim: m.f, r: null }; anlik.r = topla(anlik.r, m); if (anlik.r && anlik.r.k === anlik.r.n) { const d = JSON.parse(anlik.r.s.join('')); anlik = null; yerles(temiz(d)); } }
    else if (m.k === 'r' && m.to === N.me && Array.isArray(m.l)) { /* eksik anlık görüntü parçaları: yeniden gönder */ if (N.host) duy({ peer: msg.peer, data: { k: 'g', f: m.f } }); }
    else if (m.k === 'h' && !N.host && P.h && G.S) { if ((al[m.f] || 0) === m.q && !kuy.some(x => x.k === 'p')) { kotuN = ozet(G.S) === m.h ? 0 : kotuN + 1; if (kotuN >= 3) { kotuN = 0; iste(); } } }
  };
  const iste = () => { N.flush(); yolla({ k: 'g', f: N.me }); bekle = { t: performance.now(), n: (bekle ? bekle.n : 0) + 1 }; };
  const yerles = d => {
    bekle = null; const S = d.S, q = d.q || {}; if (!S || !S.stock || !S.d) return; const yeni = !G.S; if (yeni) { gol = kopya(S); G.S = G.bagla(S); }
    else { const f = fark(G.S, S); uygula(G.S, f); gol = kopya(S); }
    // anlık görüntüden sonra gelmiş ya da benim yolladığım farkları yeniden işle
    for (const [n, g] of giden) if (n > (q[N.me] || 0)) { uygula(G.S, g.f); uygula(gol, g.f); } for (const k in kay) for (const [n, f] of kay[k]) if (n > (q[k] || 0)) { uygula(G.S, f); uygula(gol, f); }
    for (const k in q) al[k] = Math.max(al[k] || 0, q[k]); for (const k in N.peers) sirayla(k); if (yeni) { const c = N.hazir; N.hazir = null; c && c(); }
  };

  // ---------- oda ----------
  const ad = s => String(s || '').replace(KOTU, '').trim().slice(0, 18) || 'Eczacı';
  const kisiler = c => {
    const g = {}; for (const p of c.peers) { if (p.sameTab) continue; const q = p.presence || {}; if (typeof q.k !== 'string' || !/^o[a-z0-9]{9}$/.test(q.k) || q.k === N.me || g[q.k]) continue; g[q.k] = 1; let P = N.peers[q.k]; if (P && P.peer !== p.peer) continue; if (!P) { P = N.peers[q.k] = { k: q.k, peer: p.peer, id: q.k, x: 0, z: 5, r: 0 }; if (N.on && G.S) { UI.toast(`${ad(q.ad)} dükkâna girdi`); SND.ding(); } } P.ad = ad(q.ad); P.h = q.h ? 1 : 0; P.ht = +q.ht || 0; P.q = Number.isInteger(q.q) ? q.q : 0; P.son = performance.now(); }
    for (const k in N.peers) if (!g[k]) { const P = N.peers[k]; if (N.on && G.S) UI.toast(`${P.ad} dükkândan çıktı`); if (N.host && G.S && G.S.sep[k]) { G.S.sep[k].forEach(x => G.add(x.pid, 1, x.e, x.lot)); delete G.S.sep[k]; } delete N.peers[k]; icerde.delete(k); } if (UI.odaYenile) UI.odaYenile();
  };
  const var_ = () => ({ k: N.me, ad: N.ad, h: N.host ? 1 : 0, ht: N.ht || 0, q: sira, });
  const kur = async kod => { await N.birak; const r = await N.kanal(); if (!r) throw new Error('yok'); oda = await r.join(kod); N.kod = kod; N.peers = {}; N.izinsiz = 0; sira = 0; giden = new Map(); gelen = {}; al = {}; kay = {}; kuy = []; ol = []; kotuN = 0; sahipsiz = 0; oda.on('oyun', duy, () => { }); oda.onPeers(kisiler, () => { if (N.on) { M.koptu(); } }); await oda.presence(var_()); };
  N.ac = async (kod, isim) => { N.ad = ad(isim); N.host = true; N.misafir = false; N.ht = Date.now(); await kur(kod); gol = kopya(G.S); N.on = true; };
  N.katil = async (kod, isim) => {
    N.ad = ad(isim); N.host = false; N.misafir = true; G.S = null; gol = null; await kur(kod); N.on = true;
    for (let i = 0; i < 60 && !Object.values(N.peers).some(p => p.h); i++) await new Promise(r => setTimeout(r, 200)); if (!Object.values(N.peers).some(p => p.h)) { N.cik(); throw new Error('bos'); } const p = new Promise((ok, no) => { N.hazir = ok; N.ret = () => no(new Error('kilit')); setTimeout(() => no(new Error('sure')), 40000); }); iste(); try { await p; } catch (e) { N.cik(); throw e; }
  };
  N.cik = () => { const o = oda; if (N.on && G.S && G.S.basket.length) { G.back(); N.flush(); bosalt(5); } oda = null; gol = null; N.on = false; N.host = true; N.kod = ''; N.peers = {}; if (o) N.birak = N.ayril(o, 300); };
  // odadan çıkış bitmeden aynı odaya yeniden girilmez
  N.ayril = (o, ms = 0) => Promise.race([new Promise(r => setTimeout(r, ms)).then(() => o.leave()).catch(() => { }), new Promise(r => setTimeout(r, ms + 2500))]);
  N.temizle = (x, n = 120) => String(x || '').replace(KOTU, '').trim().slice(0, n);

  // ağ işleri, ana döngüden ve (sayfa arka plandayken) zamanlayıcıdan çağrılır
  N.tick = dt => {
    if (!N.on || !oda) return; const sm = performance.now(); bosalt(dt); if ((t1 += dt) > .25) { t1 = 0; N.flush(); }
    if ((t2 += dt) > .12) { t2 = 0; const v = var_(), j = JSON.stringify(v); if (j !== son) { son = j; oda.presence(v).catch(() => { }); } }
    if ((t3 += dt) > .5) { t3 = 0;
      for (const k in N.peers) { const P = N.peers[k], a = al[k] || 0, g = gelen[k] || {}, l = []; if (!gol || P.q <= a) { P.ek = 0; continue; } for (let q = a + 1; q <= P.q && l.length < 10; q++) { const r = g[q]; if (r && r.k === r.n) continue; if (r) { if (sm - r.t > 450) l.push([q, Array.from({ length: r.n }, (_, i) => i).filter(i => r.s[i] == null).slice(0, 40)]); } else l.push([q, null]); } P.ek = l.length ? (P.ek || 0) + 1 : 0; if (P.ek >= 2) { P.ek = 1; yolla({ k: 'n', f: N.me, to: k, l }, 1); } if (P.q - a > 350 && P.h && !bekle) iste(); }
      if (bekle && sm - Math.max(bekle.t, anlik && anlik.r ? anlik.r.t : 0) > 3500) iste();
      // dükkânın sahibi çıkarsa misafirler kendi dükkânına döner
      if (!N.host && G.S && !Object.values(N.peers).some(p => p.h)) { if (++sahipsiz > 6) { sahipsiz = 0; M.koptu(); return; } } else sahipsiz = 0; }
    if ((t4 += dt) > 5) { t4 = 0; if (N.host && Object.keys(N.peers).length && !kuy.length) { N.flush(); yolla({ k: 'h', f: N.me, h: ozet(G.S), q: sira }); } }
    if (UI.pat && G.S) { const p = G.pats.find(p => p.id === UI.pat.id); const k = p && p.kim; if (!p || p.gone || (k && k !== N.me && N.peers[k])) { const a = p && N.peers[k]; if (!UI.cur || !UI.cur.o.bitti) { UI.pat = null; UI.close(); if (a) UI.toast(`${a.ad} bu hastayla ilgileniyor`); } } }
  };
  // arka plandaki sekmede animasyon durur; ev sahibinin odası yaşamaya devam etsin
  setInterval(() => { if (document.hidden && M.on) { if (N.dolu() && G.S) for (let i = 0; i < 5; i++) G.tick(.1); N.tick(.5); M.tick(.5); } }, 500);
})();
