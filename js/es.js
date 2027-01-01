// claude.ai dışında (GitHub sitesi) birlikte oynama: tarayıcılar PeerJS ile birbirine bağlanır.
// Odaya ilk giren merkez olur ve mesajları dağıtır; merkez çıkarsa kalanlardan biri devralır.
(() => {
  if (!/(^|\.)github\.io$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const bek = ms => new Promise(r => setTimeout(r, ms)), ENB = 16, rid = () => 'p' + Math.random().toString(36).slice(2, 12).padEnd(10, '0'), ID = /^p[a-z0-9]{10}$/;
  let kt; const kutup = () => kt = kt || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js'; s.integrity = 'sha384-nlUQ8ZqCbvStErob+biJNzSgltf6urV3VGqhfIfzhmg9RXmpeRm76ELw0pYnKlTR'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { kt = null; no(new Error('yok')); }; document.head.append(s); });
  const join = async ad => {
    await kutup(); const hub = 'eczsim1-' + ad.replace(/[^a-z0-9]/gi, '0'), ben = rid(), E = new Map(), on = [], op = [], kop = []; let biz = {}, peer = null, mer = false, con = null, merId = '', C = new Map(), bitti = false, kuruyor = false, duyulan = 0;
    const nes = x => x && typeof x === 'object' && !Array.isArray(x), ver = () => { if (!bitti) { const c = { peers: [{ peer: ben, sameTab: true, isMe: true, presence: biz }, ...[...E].map(([p, e]) => ({ peer: p, sameTab: false, isMe: false, presence: e.d }))] }; op.forEach(f => f(c)); } };
    const gon = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) { console.warn('es', e); } }, dagit = (m, h) => { for (const c of C.values()) if (c !== h) gon(c, m); };
    const koy = (p, d) => { const e = E.get(p); E.set(p, { d: { ...(e ? e.d : {}), ...(nes(d) ? d : {}) }, t: 0 }); }, sil = p => { if (E.delete(p)) ver(); }, olay = (p, k, d) => on.forEach(([t, f]) => t === k && f({ topic: k, data: d, peer: p, sameTab: false, isMe: false }));
    const kapat = () => { const p = peer; peer = null; con = null; C = new Map(); mer = false; if (p) try { p.destroy(); } catch { } };
    // merkez tarafı
    const karsila = c => { let id = '', hak = 120, z = performance.now(); c.son = z;
      c.on('data', m => { const s = performance.now(); hak = Math.min(120, hak + (s - z) * .08); z = c.son = s; if (!nes(m) || (hak -= 1) < 0) return;
        if (m.t === 'h' && !id) { const v = C.get(m.p); if (!ID.test(m.p) || m.p === ben || C.size >= ENB || (v && v.open && s - v.son < 7000)) return c.close(); if (v) v.close(); id = m.p; C.set(id, c); koy(id, m.d); gon(c, { t: 'v', p: ben, d: biz }); for (const [p, e] of E) if (p !== id) gon(c, { t: 'v', p, d: e.d }); gon(c, { t: 'ok', p: ben, l: [ben, ...E.keys()] }); dagit({ t: 'v', p: id, d: E.get(id).d }, c); ver(); }
        else if (!id) return; else if (m.t === 'v' && nes(m.d)) { koy(id, m.d); dagit({ t: 'v', p: id, d: m.d }, c); ver(); } else if (m.t === 'e' && typeof m.k === 'string') { dagit({ t: 'e', p: id, k: m.k, d: m.d }, c); olay(id, m.k, m.d); } else if (m.t === 'i') gon(c, { t: 'i' }); else if (m.t === 'l') c.close(); });
      const git = () => { if (id && C.get(id) === c) { C.delete(id); dagit({ t: 'l', p: id }); sil(id); } }; c.on('close', git); c.on('error', git); };
    const merkezOl = () => new Promise(ok => { const p = new Peer(hub); let a = 0; const z = setTimeout(() => { if (!a) { a = 1; p.destroy(); ok('sure'); } }, 9000);
      p.on('open', () => { if (a) return; a = 1; clearTimeout(z); if (bitti) { p.destroy(); return ok('bitti'); } peer = p; mer = true; merId = ben; ok(''); }); p.on('connection', karsila);
      p.on('error', e => { if (!a) { a = 1; clearTimeout(z); p.destroy(); ok(e.type); } else if (peer === p && e.type === 'unavailable-id') { dagit({ t: 'l', p: ben }); kapat(); yeniden(); } });
      p.on('disconnected', () => setTimeout(() => { if (peer === p && !p.destroyed) try { p.reconnect(); } catch { } }, 3000)); });
    // üye tarafı
    const baglan = () => new Promise(ok => { const p = new Peer(); let a = 0; const son = r => { if (!a) { a = 1; clearTimeout(z); if (r) p.destroy(); ok(r); } }, z = setTimeout(() => son('sure'), 12000);
      p.on('error', e => son(e.type)); p.on('open', () => { const c = p.connect(hub, { reliable: true, serialization: 'json' });
        c.on('open', () => gon(c, { t: 'h', p: ben, d: biz })); const git = () => { if (!a) return son('kapandi'); if (con === c) { kapat(); yeniden(); } }; c.on('close', git); c.on('error', git);
        c.on('data', m => { duyulan = performance.now(); if (!nes(m)) return; if (m.t === 'ok') { if (bitti) return son('bitti'); peer = p; con = c; mer = false; merId = m.p; for (const k of [...E.keys()]) if (!m.l.includes(k)) E.get(k).t = E.get(k).t || performance.now(); son(''); ver(); } else if (m.t === 'v' && ID.test(m.p) && m.p !== ben) { koy(m.p, m.d); if (con === c) ver(); } else if (m.t === 'e') olay(m.p, m.k, m.d); else if (m.t === 'l') { sil(m.p); if (m.p === merId && con === c) { kapat(); yeniden(); } } }); }); });
    const kur = async n => { for (let i = 0; i < n && !bitti; i++) { if (!await merkezOl()) return true; if (bitti) break; if (!await baglan()) return true; await bek(300 + Math.random() * 900); } return false; };
    const yeniden = async () => { if (kuruyor || bitti) return; kuruyor = true; const s = performance.now(); for (const e of E.values()) e.t = e.t || s; await bek(Math.random() * 500); const o = await kur(5); kuruyor = false; if (!o && !bitti) { bitti = true; kop.forEach(f => f()); } };
    const nabiz = setInterval(() => { const s = performance.now(); if (mer) { for (const c of C.values()) if (s - c.son > 20000) c.close(); } else if (con) { gon(con, { t: 'i' }); if (s - duyulan > 20000) { kapat(); yeniden(); } } if (!kuruyor) for (const [p, e] of [...E]) if (e.t && s - e.t > 12000) sil(p); }, 3000);
    const cik = () => { if (bitti) return; bitti = true; clearInterval(nabiz); mer ? dagit({ t: 'l', p: ben }) : gon(con, { t: 'l' }); removeEventListener('pagehide', cik); }; addEventListener('pagehide', cik);
    if (!await kur(4)) { cik(); throw new Error('yok'); } duyulan = performance.now();
    return { name: ad, on: (k, f) => { on.push([k, f]); }, onPeers: (f, h) => { op.push(f); if (h) kop.push(h); ver(); }, presence: async d => { biz = { ...biz, ...JSON.parse(JSON.stringify(d)) }; mer ? dagit({ t: 'v', p: ben, d }) : gon(con, { t: 'v', d }); }, emit: async (k, d) => { mer ? dagit({ t: 'e', p: ben, k, d }) : gon(con, { t: 'e', k, d }); }, leave: async () => { cik(); await bek(250); kapat(); }, _: () => ({ mer, ben, n: E.size }) };
  };
  N.es = { join }; const h = /[#&]m=([^&]+)/.exec(location.hash); try { if (h) N.davet = decodeURIComponent(h[1]).slice(0, 16); } catch { }
  N.rasgele = ['Lale', 'Kiraz', 'Zeytin', 'Defne', 'Papatya', 'Ihlamur'][Math.random() * 6 | 0] + ' ' + (100 + Math.random() * 900 | 0);
})();
