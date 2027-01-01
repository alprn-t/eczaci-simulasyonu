// claude.ai dışında (GitHub sitesi) birlikte oynama: mesajlar HiveMQ'nun herkese açık sunucusundan, normal web bağlantısıyla geçer.
// Sunucu herkese açıktır: buradan kişisel bilgi geçmez, gelen her şey güvenilmez sayılır (ag.js ve mahalle.js süzer).
(() => {
  if (!/(^|\.)github\.io$|^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  const bek = ms => new Promise(r => setTimeout(r, ms)), ENB = 16, ON = 'eczsim2/', ID = /^p[a-z0-9]{10}$/, ben = 'p' + Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.random() * 31 | 0]).join(''), ODA = new Map(), nes = x => x && typeof x === 'object' && !Array.isArray(x);
  let kt, cl, bag;
  const kutup = () => kt = kt || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js'; s.integrity = 'sha384-u4uqeACkFcoKl57rBQJHVGDd1pqhW4w8X3WjTu1ZksPdxoLqdt34jpoNkJisE25W'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { kt = null; s.remove(); no(new Error('yok')); }; document.head.append(s); });
  const baglan = () => bag = bag || kutup().then(() => new Promise((ok, no) => {
    const c = mqtt.connect('wss://broker.hivemq.com:8884/mqtt', { protocolVersion: 4, clean: true, keepalive: 20, reconnectPeriod: 800, connectTimeout: 4500, queueQoSZero: false, will: { topic: ON + 'son', payload: ben, qos: 0, retain: false } }); let a = 0; cl = c;
    const z = setTimeout(() => { if (!a) { bag = null; cl = null; c.end(true); no(new Error('yok')); } }, 20000);
    c.on('connect', () => { c.subscribe(ON + 'son'); if (!a) { a = 1; clearTimeout(z); ok(c); } else for (const o of ODA.values()) o.selam(); }); c.on('error', () => { });
    c.on('message', (t, b) => { if (b.length > 9000) return; const s = b.toString(); if (t === ON + 'son') { if (s !== ben) ODA.forEach(o => o.sil(s)); return; } const o = ODA.get(t); if (!o) return; let m; try { m = JSON.parse(s); } catch { return; } if (nes(m) && ID.test(m.p) && m.p !== ben) o.al(m); });
  })).catch(e => { bag = null; throw e; });
  // arka plandaki sekmede de atan nabız
  let nbz; const nabiz = () => { if (nbz) return; const at = () => { for (const o of [...ODA.values()]) o.nabiz(); }; try { nbz = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),3000)'], { type: 'text/javascript' }))); nbz.onmessage = at; } catch { nbz = setInterval(at, 3000); } };
  const join = async ad => {
    const c = await baglan(), top = ON + ad.replace(/[^a-z0-9-]/gi, '0'), E = new Map(), on = [], op = [], kop = []; let biz = {}, bitti = false, bekl = null, zam = 0, kesik = 0;
    const yay = m => { if (!bitti && c.connected) c.publish(top, JSON.stringify({ p: ben, ...m })); };
    const ver = () => { if (bitti) return; const d = { peers: [{ peer: ben, sameTab: true, isMe: true, presence: biz }, ...[...E].map(([p, e]) => ({ peer: p, sameTab: false, isMe: false, presence: e.d }))] }; op.forEach(f => f(d)); };
    const cik = () => { if (bitti) return; yay({ t: 'l' }); bitti = true; ODA.delete(top); if (c.connected) c.unsubscribe(top); };
    const oda = { selam: () => yay({ t: 'h', d: biz }), sil: p => { if (E.delete(p)) ver(); },
      al: m => { const s = performance.now(); let e = E.get(m.p); if (m.t === 'l') return oda.sil(m.p); if (m.t === 'h' || m.t === 'v') { if (!nes(m.d) || (!e && E.size >= ENB * 2)) return; E.set(m.p, { d: { ...(e ? e.d : {}), ...m.d }, t: s }); if (m.t === 'h') setTimeout(() => yay({ t: 'v', d: biz }), Math.random() * 250); ver(); } else if (m.t === 'e' && typeof m.k === 'string') { if (e) e.t = s; on.forEach(([k, f]) => k === m.k && f({ topic: k, data: m.d, peer: m.p, sameTab: false, isMe: false })); } },
      nabiz: () => { const s = performance.now(); if (!c.connected) { kesik = kesik || s; if (s - kesik > 40000) { cik(); kop.forEach(f => f()); } return; } if (kesik) { kesik = 0; for (const e of E.values()) e.t = s; } yay({ t: 'v', d: biz }); for (const [p, e] of [...E]) if (s - e.t > 14000) oda.sil(p); } };
    ODA.set(top, oda); nabiz(); await new Promise((ok, no) => c.subscribe(top, e => e ? no(new Error('yok')) : ok())); oda.selam(); await bek(900); if (E.size >= ENB) { cik(); throw new Error('dolu'); }
    const gon = () => { zam = 0; if (bekl) { yay({ t: 'v', d: bekl }); bekl = null; } };
    return { name: ad, on: (k, f) => { on.push([k, f]); }, onPeers: (f, h) => { op.push(f); if (h) kop.push(h); ver(); }, presence: async d => { d = JSON.parse(JSON.stringify(d)); biz = { ...biz, ...d }; bekl = { ...bekl, ...d }; if (!zam) zam = setTimeout(gon, 60); }, emit: async (k, d) => { if (bekl) { clearTimeout(zam); gon(); } yay({ t: 'e', k, d }); }, leave: async () => { cik(); } };
  };
  addEventListener('pagehide', () => { for (const o of ODA.keys()) if (cl) cl.publish(o, JSON.stringify({ p: ben, t: 'l' })); });
  N.es = { join };

  // ---------- uygulama olarak kurma ----------
  const uyg = () => navigator.standalone || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode:${m})`).matches) && !document.fullscreenElement, UA = navigator.userAgent, elma = /iPad|iPhone|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), dugme = document.getElementById('kur'); let ist = null;
  const ek = (t, o) => document.head.append(Object.assign(document.createElement(t), o)); addEventListener('beforeinstallprompt', e => { e.preventDefault(); ist = e; if (UI.cur && UI.cur.o.kur) UI.re(); }); addEventListener('appinstalled', () => { ist = null; dugme.hidden = true; if (UI.cur && UI.cur.o.kur) UI.close(); UI.toast('Yüklendi. Oyunu artık simgesinden aç'); });
  ek('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }); ek('meta', { name: 'mobile-web-app-capable', content: 'yes' }); ek('meta', { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }); ek('meta', { name: 'apple-mobile-web-app-title', content: 'Eczacı' }); ek('meta', { name: 'theme-color', content: '#0d1316' }); ek('link', { rel: 'apple-touch-icon', href: 'ikon/elma.png' }); ek('link', { rel: 'icon', href: 'ikon/i192.png' }); ek('link', { rel: 'manifest', href: 'uygulama.webmanifest' });
  if (navigator.serviceWorker && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
  const adim = L => `<ol class="adim">${L.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`;
  UI.P = UI.P || {}; UI.P.kur = () => UI.open('mid', 'Oyunu uygulama olarak yükle', () => `<p>Adres çubuğu olmadan, tam ekran açılır. Ana ekranından bir oyun gibi başlatırsın.</p>${ist ? `<button data-a="yukle" class="main">Yükle</button>` : elma ? adim(['Tarayıcının <b>Paylaş</b> düğmesine dokun (yukarı oklu kare).', '<b>Ana Ekrana Ekle</b>’yi seç.', '<b>Ekle</b>’ye dokun, sonra oyunu ana ekrandaki <b>Eczacı</b> simgesinden aç.']) : /Android/.test(UA) ? adim(['Tarayıcının sağ üstteki <b>⋮</b> menüsünü aç.', '<b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>’yi seç.', 'Oyunu ana ekrandaki <b>Eczacı</b> simgesinden aç.']) : adim(['Oyunu Chrome ya da Edge’de aç.', 'Adres çubuğunun sağındaki <b>yükle</b> simgesine bas.', 'Oyunu masaüstündeki <b>Eczacı</b> simgesinden aç. F11 tam ekran yapar.'])} <button data-a="x">Tarayıcıda devam et</button><p><small>${elma ? 'Uygulamanın kaydı tarayıcıdakinden ayrıdır, eczaneni uygulamada açman daha iyi olur.' : 'Uygulama web sürümüyle aynıdır, kendiliğinden güncellenir.'}</small></p>`, { yukle: () => { const e = ist; ist = null; e.prompt(); return false; } }, { kur: 1 });
  UI.kurSor = () => { if (uyg()) return; dugme.hidden = false; dugme.onclick = () => UI.P.kur(); if (UI.set.kurs || /^(localhost|127)/.test(location.hostname)) return; UI.set.kurs = 1; UI.saveSet(); setTimeout(() => { if (UI.menude() && !UI.cur) UI.P.kur(); }, 900); };
})();
