// Oyun mantığı. G.S bütün oyuncuların ortak durumudur (düz JSON); hastalar, çalışanlar ve eşyalar ondan çizilir.
// Simülasyonu yalnız ev sahibi (N.host) yürütür; herkes kendi panelinden durumu değiştirir, ağ katmanı farkları taşır.
window.G = { S: null, run: false, fast: false, V: {}, TV: {}, KV: [], ben: { en: 100, kir: 0 } };
Object.defineProperty(G, 'pats', { get: () => G.S ? G.S.pats : [] });
window.N = { on: false, host: true, me: 'ben', ad: 'Eczacı', peers: {}, flush() { }, olay() { }, dolu: () => N.on && (N.misafir || Object.keys(N.peers).length > 0) };
(() => {
  const yerel = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (location.search.match(/[?&]kayit=(\w+)/) || [])[1]; G.ek = yerel ? '-' + yerel : ''; const KEY = 'eczane-sim-v2' + G.ek, OLD = 'eczane-sim-v1', R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pick = a => a[R() * a.length | 0], shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; }, kl = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  Object.assign(G, { ri, pick, shuf, kl });
  const P = D.P; let un = 0; G.uid = h => h + N.me.slice(-4) + (Date.now() % 1e7).toString(36) + (un++).toString(36);

  // ---------- tarih ve biçim ----------
  G.date = (n = G.S.day) => new Date(2027, 0, 4 + (n - 1) + Math.floor((n - 1) / 6));
  G.plus = k => { const d = G.date(); d.setDate(d.getDate() + k); return d; };
  G.ds = d => d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  G.ym = () => { const d = G.date(); return d.getFullYear() * 12 + d.getMonth(); };
  G.exp = e => String(e % 12 + 1).padStart(2, '0') + '/' + Math.floor(e / 12);
  G.hm = t => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  G.tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
  const lot = () => pick([...'ABCDEFHKLMN']) + ri(1000, 9999);

  // ---------- stok ----------
  G.qty = id => (G.S.stock[id] || []).reduce((a, l) => a + l.q, 0);
  G.add = (id, q, e, lt) => { const s = G.S.stock[id] = G.S.stock[id] || [], f = s.find(x => x.lot === lt); if (f) f.q += q; else s.push({ lot: lt, e, q }); s.sort((a, b) => a.e - b.e); };
  G.rem = (id, lt, q = 1e9) => { const s = G.S.stock[id] || [], l = s.find(x => x.lot === lt); if (!l) return 0; const n = Math.min(q, l.q); l.q -= n; if (l.q <= 0) s.splice(s.indexOf(l), 1); return n; };
  G.crit = () => Object.keys(P).filter(id => G.qty(id) < 3);
  const freshExp = () => G.ym() + ri(10, 30);
  const kutuAl = (id, hedef) => { const l = (G.S.stock[id] || [])[0]; if (!l) return false; hedef.push({ u: G.uid('b'), pid: id, lot: l.lot, e: l.e }); G.rem(id, l.lot, 1); return true; };

  // ---------- puan ve duyuru ----------
  G.SC = { klinik: 'Klinik güvenlik', iletisim: 'İletişim ve bakım', mevzuat: 'Mevzuat', duzen: 'Düzen ve zaman', stok: 'Stok ve finans' };
  G.sc = (k, got, max, note) => { const s = G.S.d.sc[k]; s[0] += got; s[1] += max; if (note) G.S.d.notes.push([k, got >= max * .75 ? 1 : got > 0 ? 0 : -1, note]); };
  G.rep = n => { G.S.rep = kl(G.S.rep + n); };
  G.duyur = (m, bad) => { UI.toast(m, bad); N.olay('t', m, bad ? 1 : 0); };
  G.soyle = (p, m) => { UI.say(p, m); N.olay('s', p.id, m); };

  // ---------- kayıt ----------
  G.hasSave = () => { try { return !!(localStorage.getItem(KEY) || localStorage.getItem(OLD)); } catch { return false; } };
  G.ozetKayit = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? { ad: s.ad, day: s.day } : G.hasSave() ? { ad: 'Şifa Eczanesi', day: 1 } : null; } catch { return null; } };
  G.save = () => { if (!G.S || N.misafir || !N.host) return; try { localStorage.setItem(KEY, JSON.stringify({ ...G.S, ben: G.ben })); } catch { } };
  G.load = () => {
    try {
      const S = JSON.parse(localStorage.getItem(KEY)); if (!S) return eski(); if (S.ben) G.ben = S.ben; delete S.ben; G.S = G.bagla(S); if (!S.fat) G.sgkKur(G.S); for (const id in P) if (!S.stock[id]) S.stock[id] = [{ lot: lot(), e: G.ym() + 18, q: 5 }];
      for (const k in S.sep) for (const b of S.sep[k]) G.add(b.pid, 1, b.e, b.lot); S.sep = {}; S.pats = S.pats.filter(p => !p.gone); S.pats.forEach(p => { p.kim = ''; delete p.sah; }); S.team.forEach(s => { if (s.task && s.task.pid) s.task = null; }); G.enter(); return true;
    } catch (e) { console.warn('kayıt okunamadı', e); return false; }
  };
  // ilk sürümün kaydından para, gün, itibar ve yatırımlar taşınır
  const eski = () => { const o = JSON.parse(localStorage.getItem(OLD)); if (!o) return false; G.newGame('Şifa Eczanesi'); Object.assign(G.S, { money: Math.max(90000, o.money || 0), stars: o.stars || 0, rep: o.rep || 50, upg: o.upg || {}, hist: o.hist || [] }); if (o.day > 1) { G.S.day = o.day; G.newDay(); G.enter(); } return true; };
  G.wipe = () => { try { localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch { } };
  // sepet: herkesin kendi sepeti S.sep altında durur
  G.bagla = S => { Object.defineProperty(S, 'basket', { configurable: true, enumerable: false, get: () => S.sep[N.me] || (S.sep[N.me] = []), set: v => { S.sep[N.me] = v; } }); return S; };

  // ---------- yeni oyun / yeni gün ----------
  G.TEMA = { duvar: '#f2efe6', boya: '#0f5e57', banko: '#f6f3ea', tabela: '#d1122d', zemin: 'seramik' };
  G.newGame = (ad = 'Şifa Eczanesi') => {
    G.ben = { en: 100, kir: 0 };
    G.S = G.bagla({ v: 2, ad, tema: { ...G.TEMA }, day: 1, t: 510, money: 90000, till: 1500, sgk: 0, rep: 50, stars: 0, stock: {}, sep: {}, cart: [], deliv: [], orders: [], inv: [], upg: {}, used: [], pats: [], hist: [], fr: { t: 4.6, f: 0, hot: 0 }, team: [{ id: 'sdeniz', ad: 'Deniz Kaya', g: 'e', yas: 29, rol: 'kalfa', sk: 1, yil: 3, huy: 'guler', uc: 34000, ist: 34000, en: 100, mor: 75, oto: 1, gun: 0, task: null }], aday: [], esya: [], dep: {}, kacak: [], next: 0, kedi: [-2, 7.4], rapor: null });
    for (const id in P) { P[id].fiyat = P[id].f0; const p = P[id], ya = D.eq(id).length > 1 && R() < .12; if (ya) { G.S.stock[id] = []; continue; } const n = p.fiyat > 400 ? ri(2, 5) : ri(4, 10), a = R() < .5 ? n : Math.ceil(n / 2); G.S.stock[id] = [{ lot: lot(), e: G.ym() + ri(8, 26), q: a }]; if (n > a) G.S.stock[id].push({ lot: lot(), e: G.ym() + ri(14, 30), q: n - a }); }
    G.sgkKur(G.S); [['Marmara Ecza Deposu', 52000, 14], ['Ege Ecza Deposu', 41000, 30], ['Marmara Ecza Deposu', 48000, 45]].forEach(([depo, tut, g]) => G.S.inv.push({ id: G.uid('f'), depo, tut: tut + ri(0, 30) * 100, due: G.gunNo(G.plus(g)), paid: 0 }));
    G.newDay(); G.enter();
  };
  G.duty = (n = G.S.day) => n % 4 === 3;
  G.newDay = () => {
    const S = G.S, dy = S.day, duty = G.duty(); S.t = 510; S.rapor = null;
    S.d = { done: {}, ph: 'sabah', dirt: shuf([0, 1, 2, 3, 4]).slice(0, 4), sc: { klinik: [0, 0], iletisim: [0, 0], mevzuat: [0, 0], duzen: [0, 0], stok: [0, 0] }, notes: [], docs: [], ctrl: [], log: [], amb: [+(21 + R() * 4).toFixed(1), ri(42, 58)], served: 0, lost: 0, rev: 0, cost: 0, login: {}, readA: {}, scan: D.SCAN[(dy - 1) % D.SCAN.length], camp: pick(['agri', 'anti', 'kalp', 'solu', 'mide', 'vita']), ev: [], float0: S.till, moneyStart: S.money + S.till, duty, end: duty ? 1350 : 1110, med: 0, satT: 0, cashX: 0, card: 0, qr: 0, ozel: [], sula: [], kir: 0, ekip: {} };
    for (const k in S.sep) for (const b of S.sep[k]) G.add(b.pid, 1, b.e, b.lot); S.sep = {}; S.pats = []; S.fr.f = 0; S.fr.hot = 0; S.fr.t = 4 + R() * 1.4; S.next = 0;
    S.team.forEach(s => { s.task = null; s.gun++; s.en = Math.min(100, s.en + 60); s.gec = D.HUY[s.huy][3].gec && R() < .4 ? 600 + ri(0, 25) : 0; }); S.aday = S.aday.filter(a => a.son > dy);
    // miadı yaklaşan / geçen seriler
    const cs = Object.values(P).filter(p => p.cat === S.d.scan); shuf(cs).slice(0, 2).forEach((p, i) => (S.stock[p.id] = S.stock[p.id] || []).unshift({ lot: lot(), e: G.ym() + (i ? ri(1, 2) : -1), q: ri(1, 3) }));
    // duyurular
    const rel = dy === 1 || R() < .6, pool = Object.keys(P).filter(id => G.qty(id) > 2 && !['buz', 'kilit'].includes(P[id].cat) && P[id].cat !== S.d.scan), rp = pick(pool), rl = rel ? S.stock[rp][S.stock[rp].length - 1].lot : lot();
    S.d.recall = { pid: rp, lot: rl, rel }; const zp = pick(pool.filter(x => x !== rp)), zk = pick([1.06, 1.08, 1.12]);
    S.d.ann = [
      { k: 'TİTCK', b: 'Geri çekme: ' + D.pn(rp), m: `${rl} seri numaralı ürün, stabilite sonucunun uygunsuz çıkması nedeniyle 1. sınıf B seviyesinde geri çekilmektedir. Stoklarınızda bu seri varsa satışı durdurup karantinaya alınız.`, key: 1 },
      { k: 'TİTCK', b: 'Fiyat değişikliği: ' + D.pn(zp), m: `Bugünden itibaren perakende fiyat ${G.tl(P[zp].fiyat)} yerine ${G.tl(P[zp].fiyat * zk)} olarak uygulanacaktır.` },
      { k: 'Eczacı Odası', b: duty ? 'Nöbet hatırlatması: bu gece nöbetçisiniz' : pick(['Meslek içi eğitim: inhaler teknikleri', 'Atık ilaç toplama kampanyası başladı', 'Gribal enfeksiyon sezonu bilgilendirmesi']), m: duty ? 'Eczanenizin bu gece 22.30’a kadar açık kalması ve nöbet tabelasının asılması gerekmektedir.' : 'Ayrıntılar oda internet sayfasında yayımlanmıştır. Katılımınızı bekleriz.' }
    ]; P[zp].fiyat = Math.round(P[zp].fiyat * zk); S.price = S.price || {}; S.price[zp] = P[zp].fiyat;
    // olaylar
    const ev = S.d.ev; if (dy >= 2 && (dy % 3 === 2 || R() < .25)) ev.push([ri(680, 900), 'fridge']); if (dy >= 2 && R() < .5) ev.push([ri(620, 960), 'medula']);
    if (dy <= 2 || R() < .75) ev.push([ri(650, 960), 'mum']); if (dy > 4 && R() < .3) ev.push([ri(760, 1040), 'mum']);
    if (dy >= 2 && R() < (S.kacak.length ? .6 : .28)) ev.push([ri(700, 1030), 'denetim']);
    if (!S.fat) G.sgkKur(S); G.sgkYat();
    S.d.dueInv = S.inv.some(i => !i.paid && i.due <= dy);
  };

  // ---------- sahne ----------
  G.enter = () => {
    for (const k in G.V) G.sil(k); for (const k in G.TV) { G.TV[k].b.del(); W.hits = W.hits.filter(h => h !== G.TV[k].h); } G.TV = {}; G.KV.forEach(c => c.b.del()); G.KV = []; G.son = {};
    const S = G.S, dn = S.d.done; G.sahne(); W.shut = W.shutT; W.pile.scale.setScalar(.001); W.mix.visible = W.jar.visible = false; W.kedi.g.position.set(S.kedi[0], 0, S.kedi[1]); G.gunN = S.day; G.konum(); G.run = true; G.fast = false; UI.hud(true);
  };
  G.konum = () => { const d = G.S.d.done; G.pl.x = .9 + (N.misafir ? 1 : 0); G.pl.z = d.shutter ? -1.4 : 4.4; G.pl.yaw = Math.PI; G.pl.pitch = 0; };
  // durumu dünyaya yansıtır; hangi oyuncu değiştirirse değiştirsin aynı görünüm çıkar
  G.sahne = () => {
    const S = G.S, d = S.d, dn = d.done, o = G.son, f = (k, v, fn) => { if (o[k] !== v) { const ilk = o[k] === undefined; o[k] = v; fn(v, ilk); } };
    for (const k in S.price || {}) if (P[k] && P[k].fiyat !== S.price[k]) P[k].fiyat = S.price[k];
    for (const id in P) f('q' + id, G.qty(id), v => W.stock(id, v));
    f('dirt', d.dirt.join(), () => W.dirt.forEach((m, i) => { m.visible = d.dirt.includes(i); m.h.userData.off = !m.visible; }));
    f('shut', d.ph === 'son' || !dn.shutter ? 1 : 0, (v, ilk) => { W.shutT = v; if (!ilk) SND.shutter(); }); f('lit', dn.lights && !dn.light2 ? 1 : 0, v => W.lit = v); f('air', dn.air ? 1 : 0, v => W.airM.material.color.setHex(v ? 0x7df0c0 : 0x444444)); f('sign', d.ph === 'gun' ? 1 : 0, v => W.setSign(v));
    f('crate', Math.min(4, S.deliv.length * 2 + (S.cart.length ? 1 : 0)), v => W.setCrates(v)); f('kacak', S.kacak.reduce((a, k) => a + k.q, 0), v => W.setKacak(v)); f('tema', JSON.stringify([S.ad, S.tema]), () => W.tema({ ad: S.ad, ...S.tema })); f('esya', JSON.stringify(S.esya), () => W.esyaKur(S.esya)); f('cay', S.upg.cay ? 1 : 0, v => { W.cay.visible = !!v; }); f('kedi', S.kedi.join(), v => { if (W.kedi) W.kedi.path = W.yol([W.kedi.g.position.x, W.kedi.g.position.z], S.kedi, .15); });
    if (G.gunN != null && S.day !== G.gunN) { G.gunN = S.day; if (UI.cur) { UI.cur.o.force = 1; UI.close(); } G.ben.en = Math.min(100, G.ben.en + 60); G.konum(); } if (S.rapor && !o.rap) { o.rap = 1; UI.report(S.rapor); } if (!S.rapor) o.rap = 0;
  };

  // ---------- SGK geri ödemesi (SGK–TEB protokolü md. 3 ve 4) ----------
  // Ay boyunca biriken reçeteler ay sonunda dönem sonlandırmayla faturalanır, izleyen ayın 15’ine kadar teslim edilir (teslim tarihi 15’i sayılır),
  // 60 gün içinde örneklemeyle incelenir ve kesinti ile mahsuptan sonra kalan yatar: ocak faturası 15 nisanda. Aylıktan kesilen emekli katılım payı izleyen ayın sonunda gelir.
  G.HIZ = 38.2; // reçete başı hizmet bedeli, en düşük ciro dilimi (Ek Protokol 2026/3); bu dilimde eczane iskontosu %0
  const isg = d => { while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return d; }, gk = d => d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(), kg = k => new Date(Math.floor(k / 1e4), Math.floor(k / 100) % 100 - 1, k % 100);
  G.ayAd = a => new Date(Math.floor(a / 12), a % 12, 1).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
  G.kds = k => G.ds(kg(k));
  G.sgkGun = (a, gec = 0) => gk(isg(new Date(Math.floor(a / 12), a % 12 + 3 + gec, 15)));
  G.payGun = a => { const d = new Date(Math.floor(a / 12), a % 12 + 2, 0); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); return gk(d); };
  G.sonTes = a => gk(isg(new Date(Math.floor(a / 12), a % 12 + 1, 15)));
  G.gunNo = tarih => { let n = G.S.day; while (G.date(n) < tarih && n < 9999) n++; return n; };
  G.aySon = () => G.date(G.S.day + 1).getMonth() !== G.date().getMonth();
  const bosDonem = () => ({ ay: G.ym(), n: 0, hiz: 0, mah: 0, kp: 0, hata: 0 });
  G.sgkKur = S => { // devralınan eczanenin önceki üç aya ait alacakları
    const a = G.ym(), e = S.sgk || 0; S.sd = bosDonem(); S.sgk = Math.max(0, e); S.fat = [];
    for (let k = 3; k >= 1; k--) { const ay = a - k, n = ri(330, 390), tut = Math.round(n * ri(205, 235)); S.fat.push({ id: 'sgk' + ay, ay, n, tut, hiz: Math.round(n * G.HIZ), mah: Math.round(n * 21), kp: Math.round(tut * .05), hata: Math.round(tut * ri(0, 2) / 100), st: k === 1 ? 'kes' : 'tes', od: G.sgkGun(ay), kpd: G.payGun(ay), kpo: G.payGun(ay) < gk(G.date()) ? 1 : 0, kes: 0, net: 0 }); }
  };
  // biriken dönemi listeye alır (ay değişince kendiliğinden, son iş günü akşamı elle)
  G.donemAl = () => { const S = G.S, d = S.sd; if (!d || (!d.n && !S.sgk)) { S.sd = bosDonem(); return null; } const f = { id: 'sgk' + d.ay, ay: d.ay, n: d.n, tut: Math.round(S.sgk), hiz: Math.round(d.hiz), mah: Math.round(d.mah), kp: Math.round(d.kp), hata: Math.round(d.hata), st: 'acik', od: 0, kpd: 0, kpo: 0, kes: 0, net: 0 }; S.fat.push(f); S.sgk = 0; S.sd = bosDonem(); return f; };
  G.faturaKes = f => { f.st = 'kes'; const gec = G.ym() > f.ay && G.date().getDate() > 7; G.sc('mevzuat', gec ? 3 : 8, 8, gec ? `${G.ayAd(f.ay)} dönemi ayın 7’sinden sonra sonlandırıldı.` : `${G.ayAd(f.ay)} dönemi zamanında sonlandırıldı.`); f.kpd = Math.max(G.payGun(f.ay), gk(G.date())); };
  G.faturaVer = f => { const bu = gk(G.date()), gec = bu > G.sonTes(f.ay) ? Math.max(1, G.ym() - f.ay - (G.date().getDate() > 15 ? 0 : 1)) : 0; f.st = 'tes'; f.od = G.sgkGun(f.ay, gec); if (!f.kpd) f.kpd = G.payGun(f.ay); G.sc('mevzuat', gec ? 2 : 6, 6, gec ? `${G.ayAd(f.ay)} faturası geç teslim edildi, ödemesi ${G.kds(f.od)} tarihine kaldı.` : ''); G.S.d.done.sgkT = 1; };
  // her sabah: günü gelen ödemeler hesaba geçer
  G.sgkYat = () => {
    const S = G.S, bu = gk(G.date()), y = []; if (S.sd.ay < G.ym()) G.donemAl();
    for (const f of S.fat) {
      if (!f.kpo && f.kpd && f.kpd <= bu) { f.kpo = 1; if (f.kp) { S.money += f.kp; y.push(`${G.ayAd(f.ay)} emekli katılım payları: ${G.tl(f.kp)}.`); } }
      if (f.st === 'tes' && f.od <= bu) { const o = f.tut ? f.hata / f.tut * (.7 + R() * .6) : 0; f.kes = Math.min(f.tut, Math.round(f.tut * o)); f.net = f.tut + f.hiz - f.kes - f.mah; f.st = 'oden'; S.money += f.net; y.push(`${G.ayAd(f.ay)} faturası: ${G.tl(f.net)} hesabına yattı.${f.kes ? ` Örneklemede %${(f.kes / f.tut * 100).toFixed(1).replace('.', ',')} hata bulundu, ${G.tl(f.kes)} kesildi.` : ' Örneklemede hata bulunmadı.'}`); }
    }
    S.fat = S.fat.filter(f => f.st !== 'oden' || !f.kpo || f.ay > G.ym() - 6);
    if (y.length) S.d.ann.push({ k: 'SGK', b: 'Ödeme hesabına yattı', m: y.join(' ') });
    const ks = S.fat.find(f => f.st === 'kes'); if (ks && bu > G.sonTes(ks.ay)) G.sc('mevzuat', 0, 4, `${G.ayAd(ks.ay)} SGK faturası hâlâ teslim edilmedi, ödeme gecikiyor.`);
  };
  // muayene ve reçete katılım payı: eczane SGK adına tahsil eder, sonra alacağından düşülür
  G.MUA = [['Devlet hastanesi', 50], ['Eğitim ve araştırma hastanesi', 90], ['Özel hastane', 100]];
  G.kurum = p => /Aile hek/.test(p.c.br || '') ? ['Aile sağlığı merkezi', 0] : G.MUA[[0, 0, 1, 0, 2, 1, 0, 2, 0, 1][+String(p.tc || '0').slice(-3, -2)] || 0];

  // ---------- görevler ----------
  G.tasks = () => {
    const S = G.S, d = S.d, n = d.done, o = []; const t = (id, tx, ph, tg, ok) => o.push({ id, tx, ph, tg, ok: ok == null ? !!n[id] : ok });
    t('shutter', 'Kepengi aç', 'sabah', 'shutter'); t('lights', 'Işıkları yak', 'sabah', 'lights'); t('air', 'Havalandırmayı çalıştır', 'sabah', 'air');
    t('clean', `Yerdeki lekeleri temizle (${Math.max(0, 4 - d.dirt.length)}/4)`, 'sabah', d.dirt.length ? 'dirt:' + d.dirt[0] : '', !!n.clean || !d.dirt.length); t('yika', 'Ellerini yıka', 'sabah', 'lavabo'); t('till', 'Kasayı say ve aç', 'sabah', 'till');
    t('fr1', 'Buzdolabı sıcaklığını kaydet', 'sabah', 'fridge'); t('amb1', 'Ortam ısı ve nemini kaydet', 'sabah', 'amb');
    t('login', 'e-Reçete, İTS ve Renkli Reçete’ye gir', 'sabah', 'pc', ['med', 'its', 'ren'].every(k => d.login[k])); t('ann', 'Duyuruları oku', 'sabah', 'pc', d.ann.every((_, i) => d.readA[i]));
    if (d.readA[0]) t('recall', `Geri çekilen seriyi kontrol et: ${d.recall.lot}`, 'sabah', 'miad:' + P[d.recall.pid].cat);
    t('deliv', 'Gece siparişini teslim al', 'sabah', 'crate'); if (n.deliv) t('shelve', `Gelen ürünleri rafa yerleştir (${S.cart.length} kalem)`, 'sabah', S.cart.length ? 'p:' + S.cart[0].pid : '', !S.cart.length);
    t('open', 'Tabelayı AÇIK yap', 'sabah', 'sign');
    t('scan', `Miad taraması: ${D.CATS[d.scan].ad}`, 'gun', 'miad:' + d.scan); t('order', G.crit().length ? `Depoya sipariş geç (${G.crit().length} ürün kritik)` : 'Kritik stok yok, sipariş gerekmiyor', 'gun', 'pc', !!n.order || (d.ph !== 'sabah' && !G.crit().length)); if (d.dueInv) t('inv', 'Vadesi gelen depo faturasını öde', 'gun', 'pc', !S.inv.some(i => !i.paid && i.due <= S.day));
    const fa = S.fat.find(f => f.st === 'acik'), fk = S.fat.find(f => f.st === 'kes' && f.ay < G.ym()); if (fa) t('sgkA', `Açık kalan SGK dönemini sonlandır: ${G.ayAd(fa.ay)}`, 'gun', 'pc'); if (S.day > 1 && (fk || n.sgkT)) t('sgkT', fk ? `${G.ayAd(fk.ay)} faturasını SGK’ya teslim et (son gün ${G.kds(G.sonTes(fk.ay))})` : 'SGK faturası teslim edildi', 'gun', 'pc', !fk);
    if (d.ctrl.length) t('ctrl', `Renkli reçete kaydı (${d.ctrl.filter(c => !c.ok).length} bekliyor)`, 'gun', 'pc', d.ctrl.every(c => c.ok));
    t('close', `Tabelayı KAPALI yap (${G.hm(d.end)})`, 'aksam', 'sign'); t('z', 'Z raporu al, nakdi say', 'aksam', 'till'); t('docs', 'Reçete evrakını ayır', 'aksam', 'desk'); t('fr2', 'Akşam buzdolabı kaydını gir', 'aksam', 'fridge'); if (G.aySon() || n.sgk) t('sgk', `SGK dönemini sonlandır: ${G.ayAd(G.ym())}`, 'aksam', 'pc'); t('light2', 'Işıkları söndür', 'aksam', 'lights'); t('shut2', 'Kepengi indir, günü bitir', 'aksam', 'shutter');
    return o;
  };
  // birlikte oynarken hastayı ilk karşılayanın adı üstünde görünür (p.sah); diğerleri de yardım edebilir, kişi oyundan çıkarsa hasta boşa düşer
  const sahip = G.sahip = p => p.sah && N.dolu() && (p.sah === N.me || N.peers[p.sah]) ? p.sah : '';
  const bos = p => !p.kim || p.kim === N.me || (N.peers[p.kim] == null && !G.S.team.some(s => s.id === p.kim));
  // bana düşen hastalar: önce kendi hastam; yoksa boştaki oyuncular bekleyenleri aralarında paylaşır, sabrı azalan herkese görünür
  const benim = L => { if (!N.dolu()) return L; const b = L.filter(p => sahip(p) === N.me); if (b.length) return b; const bosta = [N.me, ...Object.keys(N.peers)].filter(k => !G.pats.some(p => !p.gone && sahip(p) === k)).sort(), i = bosta.indexOf(N.me); const a = L.filter(p => !sahip(p)); return L.filter(p => sahip(p) ? p.pat < .35 : a.indexOf(p) === i || p.pat < .6); };
  G.bos = bos;
  G.obj = () => {
    const S = G.S, d = S.d; if (S.fr.t > 8) return ['Buzdolabı ısınıyor, hemen müdahale et', 'fridge'];
    if (d.ph !== 'sabah') {
      const c = benim(G.pats.filter(p => !p.gone && p.at && bos(p))); let p = c.find(p => p.st === 'ode'); if (p) return p.ode === 'nakit' ? [`${p.ad}: kasadan para üstünü ver`, 'till'] : [`${p.ad}: POS’tan ${G.tl(p.borc.top)} çek`, 'pos'];
      if (p = c.find(p => p.st === 'collect' && G.ready(p))) return [p.c.sec ? `${p.ad} reyondan ürün getirdi, okut` : `${p.ad}: ilaçları teslim et`, p.hid];
      const sg = S.cart.find(c => P[c.pid].cat === 'buz'); if (sg) return ['Soğuk zincir ürününü dolaba koy', 'p:' + sg.pid];
      if (p = c.find(p => p.st === 'collect' && G.eksik(p).length)) { const m = G.eksik(p)[0]; if (G.qty(m)) return [`Raftan al: ${D.pn(m)}`, 'p:' + m]; return [`${D.pn(m)} bitti: e-Reçete’den eşdeğer seç`, p.kind === 'rx' ? 'pc' : p.hid]; }
      if (p = c.find(p => p.st === 'rx')) return [S.t < d.med ? 'Sistem yanıt vermiyor, hastaları bilgilendir' : `${p.cad || p.ad}: T.C. numarasını e-Reçete’ye gir`, 'pc'];
      if (p = c.find(p => p.st === 'lab')) return G.ben.kir ? ['Majistralden önce ellerini yıka', 'lavabo'] : [`Majistral hazırla: ${D.MAJ[p.c.maj].ad}`, 'lab']; if (p = c.find(p => p.st === 'labok')) return [`${p.ad}: ilacı teslim et`, p.hid];
      if (p = c.find(p => p.st === 'counter')) return [`${p.ad} bankoda bekliyor`, p.hid];
      if (G.ben.kir) return ['Ellerin kirli, lavaboda yıka', 'lavabo'];
      if (S.deliv.length) return ['Yeni depo teslimatını kabul et', 'crate']; if (S.cart.length) return [`Rafa yerleştir: ${D.pn(S.cart[0].pid)}`, 'p:' + S.cart[0].pid];
    } else if (d.done.deliv && S.cart.length) return [`Rafa yerleştir: ${D.pn(S.cart[0].pid)}`, 'p:' + S.cart[0].pid];
    const T = G.tasks(), q = T.find(t => t.ph === d.ph && !t.ok && !(t.id === 'deliv' && !S.deliv.length)) || (d.ph !== 'sabah' && T.find(t => t.ph !== 'aksam' && !t.ok));
    if (q) return [q.tx, q.tg]; if (d.ph === 'gun' && S.t >= d.end) return G.pats.some(p => !p.gone) ? ['Kalan hastaları uğurla', ''] : ['Tabelayı KAPALI yap', 'sign']; return [d.ph === 'gun' ? 'Hasta bekleniyor. Su iç, kediyi sev ya da T ile zamanı hızlandır' : 'Günü tamamla', ''];
  };
  G.fin = (id, k = 'duzen', got = 5, max = 5, note) => { if (G.S.d.done[id]) return; G.S.d.done[id] = 1; G.sc(k, got, max, note); UI.tick(); };

  // ---------- nesnelerle etkileşim ----------
  G.act = id => {
    const S = G.S, d = S.d, n = d.done, [k, a] = id.split(':');
    if (k === 'pat') { const p = G.pats.find(p => p.hid === id); return p && G.talk(p); }
    if (k === 'is') return UI.personel(a);
    if (k === 'p') return G.take(a);
    if (G.ETK[k]) return G.ETK[k](a);
    if (k === 'dirt') { if (!d.dirt.includes(+a)) return; d.dirt = d.dirt.filter(x => x !== +a); SND.sweep(); W.el.bas('uzan', .9); G.ben.kir = 1; if (!d.dirt.length) n.clean = 1; G.sc('duzen', 2, 2); UI.toast('Leke temizlendi. Ellerini yıkamayı unutma'); UI.tick(); return; }
    if (k === 'shutter') {
      if (!n.shutter) { S.d.kur = S.t + 1.2; G.fin('shutter'); return; }
      if (d.ph !== 'aksam') return UI.toast('Kepenk gün içinde açık kalmalı'); const left = G.tasks().filter(t => !t.ok && t.id !== 'shut2'); return UI.endConfirm(left);
    }
    if (k === 'lights') { SND.click(); if (!n.lights) return G.fin('lights'); if (d.ph === 'aksam') { if (!n.light2) G.fin('light2'); return; } return UI.toast('Çalışma saatinde ışıklar açık kalmalı'); }
    if (k === 'air') { if (!n.air) { SND.click(); G.fin('air'); UI.toast('Havalandırma çalışıyor'); } else UI.toast('Havalandırma zaten açık'); return; }
    if (k === 'sign') {
      if (d.ph === 'sabah') { if (!n.shutter || !n.lights) return UI.toast('Önce kepengi aç ve ışıkları yak', 1); return UI.openConfirm(G.tasks().filter(t => t.ph === 'sabah' && !t.ok && t.id !== 'open')); }
      if (d.ph === 'gun') { if (S.t < d.end) return UI.toast(`Kapanış ${G.hm(d.end)}. Daha erken kapatamazsın`, 1); if (G.pats.some(p => !p.gone)) return UI.toast('İçeride hasta var', 1); d.ph = 'aksam'; n.close = 1; G.sc('duzen', 5, 5); SND.click(); UI.tick(); return UI.toast('Eczane kapandı. Gün sonu işlerine geç'); } return;
    }
    if (k === 'lab' && G.ben.kir) { SND.err(); return UI.toast('Kirli elle majistral hazırlanmaz. Yandaki lavaboda ellerini yıka', 1); }
    if (UI.P[k]) return UI.P[k](a);
  };
  G.open = () => { const d = G.S.d; if (d.ph !== 'sabah') return; d.ph = 'gun'; d.done.open = 1; const late = G.S.t > 572; G.sc('duzen', late ? 1 : 5, 5, late ? 'Eczane 09.30’dan sonra açıldı.' : ''); G.S.next = G.S.t + 2; SND.chime(); G.duyur('Eczane açık. İyi çalışmalar!'); UI.tick(); };

  // raf: önce yerleştirme, sonra alma
  G.take = id => {
    const S = G.S, i = S.cart.findIndex(c => c.pid === id);
    if (i >= 0) { const c = S.cart.splice(i, 1)[0]; G.add(id, c.q, c.e, c.lot); SND.box(); setTimeout(SND.box, 130); W.el.bas('uzan', .5); UI.toast(`${D.pn(id)}: ${c.q} kutu yerleştirildi`); if (!S.cart.length) { G.sc('stok', 5, 5); UI.toast('Bütün ürünler yerinde'); } return UI.tick(); }
    if (S.d.ph === 'sabah') return UI.toast(`${D.pn(id)}: stok ${G.qty(id)}`);
    if (!G.qty(id)) return UI.toast(`${D.pn(id)} rafta kalmamış`, 1); if (S.basket.length >= 12) return UI.toast(C.touch ? 'Elin dolu. “Hepsini rafa koy” ile boşaltabilirsin' : 'Elin dolu. R ile rafa geri koyabilirsin', 1); if (fazlaMi(id)) return;
    if (G.ben.kir === 1) { G.ben.kir = 2; G.sc('mevzuat', 0, 4, 'İlaç kutularına kirli elle dokunuldu.'); SND.err(); UI.toast('Ellerin kirli! Önce lavaboda yıka', 1); }
    kutuAl(id, S.basket); SND.al(); W.el.bas('uzan', .5); UI.tick();
  };
  G.back = i => { const S = G.S, b = i == null ? S.basket.splice(0) : S.basket.splice(i, 1); b.forEach(x => G.add(x.pid, 1, x.e, x.lot)); if (b.length) { SND.box(); UI.toast('Ürünler rafa geri kondu'); } UI.tick(); };
  G.needList = p => p.need.flatMap(n => Array(n.n).fill(n.pid));
  // kutular: hastaya ayrılmış (haz) + kendi sepetim
  G.miss = (p, yalniz) => { const b = [...p.sok, ...p.haz.map(x => x.pid), ...(yalniz ? [] : G.S.basket.map(x => x.pid))]; return G.needList(p).filter(id => { const i = b.indexOf(id); if (i >= 0) { b.splice(i, 1); return false; } return true; }); };
  // kalan: hastanın okutulmamış ve ekipçe ayrılmamış kutuları; eksik: kimsenin elinde de olmayanlar (elde taşınanlar sıradaki hastalara paylaştırılır)
  const dus = (L, b) => L.filter(id => { const i = b.indexOf(id); if (i >= 0) { b.splice(i, 1); return false; } return true; }), kalan = p => dus(G.needList(p), [...p.sok, ...p.haz.map(x => x.pid)]), toplanan = () => G.pats.filter(p => p.st === 'collect' && !p.gone);
  G.eksik = p => { const b = {}; for (const k in G.S.sep) b[k] = G.S.sep[k].map(x => x.pid); const L = toplanan().map(q => { const k = sahip(q); return [q, k && b[k] ? dus(kalan(q), b[k]) : kalan(q)]; }), ort = Object.values(b).flat(); for (const [q, m] of L) { const r = dus(m, ort); if (q === p) return r; } return []; };
  // gerekenden fazlası tek dokunuşla alınmaz; gerçekten isteniyorsa ikinci kez seçilir
  let ikaz = { id: '', t: -1e9 }; const fazlaMi = id => { const el = G.S.basket.filter(x => x.pid === id).length; if (!el || el < toplanan().flatMap(kalan).filter(x => x === id).length) return false; const s = performance.now(), g = s - ikaz.t; if (ikaz.id === id && g > 600 && g < 4000) { ikaz.id = ''; return false; } if (ikaz.id !== id || g >= 4000) { ikaz = { id, t: s }; UI.toast(`${D.pn(id)} zaten elinde. Bir kutu daha almak için yeniden seç`); } return true; };
  // satıştan sonra ya da hasta gidince kimsenin istemediği kutular elde kalmaz
  G.artan = () => { const S = G.S; if (!S || !S.basket.length) return; const b = G.pats.filter(p => !p.gone).flatMap(p => p.st === 'collect' ? kalan(p) : /^(walk|queue|counter|rx)$/.test(p.st) ? [...p.L.flatMap(l => Array(l.n).fill(l.pid)), ...(p.c.pid ? [p.c.pid] : [])] : []), g = []; S.basket = S.basket.filter(x => { const i = b.indexOf(x.pid); if (i >= 0) { b.splice(i, 1); return true; } g.push(x); return false; }); if (!g.length) return; g.forEach(x => G.add(x.pid, 1, x.e, x.lot)); SND.box(); UI.toast(`Artan ${g.length} kutu rafa geri kondu`); UI.tick(); };
  G.ready = p => p.need.length > 0 && !G.miss(p).length;

  // ---------- teslimat ----------
  const row = (pid, q, prob) => { const r = { pid, inv: q, got: q, lot: lot(), e: freshExp(), bad: 0, cold: P[pid].cat === 'buz' ? 1 : 0, t: +(3.5 + R() * 3).toFixed(1), pr: 'kabul' }; if (R() < prob) { const z = r.cold && R() < .6 ? 3 : ri(0, 2); if (z === 0) { r.got = Math.max(1, q - ri(1, 2)); r.pr = r.got < q ? 'eksik' : 'kabul'; } else if (z === 1) { r.bad = 1; r.pr = 'iade'; } else if (z === 2) { r.e = G.ym() + 1; r.pr = 'iade'; } else { r.t = 13.4; r.pr = 'iade'; } } return r; };
  G.nightOrder = () => { const c = shuf(G.crit()).slice(0, 4), ids = [...new Set([...c, ...shuf(Object.keys(P)).filter(x => P[x].cat !== 'kilit').slice(0, 7 - c.length)])].slice(0, 5), cold = pick(['gla', 'lat', 'asi']); if (!ids.includes(cold)) ids.push(cold); const rows = ids.map(id => row(id, P[id].fiyat > 400 ? 2 : ri(3, 6), .3)); if (rows.every(r => r.pr === 'kabul')) { rows[0].got = rows[0].inv - 1; rows[0].pr = 'eksik'; } return { id: G.uid('o'), depo: 'mar', rows, gece: 1 }; };
  // kurye görüntüsü herkeste yürür, teslimatı yalnız ev sahibi işler
  G.courier = o => {
    const S = G.S; if (!S || (o && o.gece && S.d.done.deliv)) return; if (o) N.olay('k'); const b = W.person(W.look('e', 28, { top: '#d9a441', hs: 'cap', acc: '#1f4e8c', cane: false, bag: false, glass: false, sc: 1, speed: 2.1 })), v = { b }; b.hold = true; b.g.position.set(13, 0, 7.7); G.KV.push(v); const box = new W.Batch().bx(.5, .32, .36, '#2a6f9c', 0, 1.1, .36).bx(.1, .325, .37, '#f0c64a', 0, 1.1, .36).mesh(); b.g.add(box);
    b.go([[0, 7.7], [0, 4.6], [1.4, 1.5], [4.4, 1.1], [4.4, -1.3], [5.35, -1.9]], () => { if (o && N.host) { S.deliv.push(o); G.duyur(`${D.DEPO.find(x => x.id === o.depo).ad} teslimatı geldi`); } b.g.remove(box); b.hold = false; SND.dus(); b.go([[4.4, -1.3], [4.4, 1.1], [1.4, 1.5], [0, 4.6], [0, 7.7], [-13, 7.7]], () => { b.del(); G.KV.splice(G.KV.indexOf(v), 1); }); });
  };
  G.accept = (o, ch) => {
    const S = G.S; let ok = 0, cost = 0; o.rows.forEach((r, i) => { const c = ch[i] || 'kabul', good = c === r.pr; ok += good; const q = c === 'iade' ? 0 : r.got; if (q) { S.cart.push({ pid: r.pid, q, e: r.e, lot: r.lot, t: S.t, cold: r.cold, spoil: r.cold && r.t > 8 ? 1 : 0 }); cost += (c === 'eksik' ? r.got : r.inv) * (r.cost || P[r.pid].fiyat * .74); } });
    G.sc('stok', ok, o.rows.length, ok === o.rows.length ? 'Teslimattaki bütün uyumsuzlukları yakaladınız.' : `Teslimatta ${o.rows.length - ok} satır yanlış işlendi (eksik, hasarlı, miadı yakın veya soğuk zinciri kırık ürün).`);
    const dp = D.DEPO.find(x => x.id === o.depo); S.inv.push({ id: G.uid('f'), depo: dp.ad, tut: Math.round(cost), due: G.gunNo(G.plus(dp.vade)), paid: 0 }); const i = S.deliv.findIndex(x => x.id === o.id); if (i >= 0) S.deliv.splice(i, 1); if (o.gece) G.fin('deliv', 'stok'); UI.tick(); return ok;
  };
  G.order = (dep, cart) => { const S = G.S, dp = D.DEPO.find(x => x.id === dep), rows = Object.entries(cart).filter(x => x[1] > 0).map(([id, q]) => { const mf = dp.mf && (dep !== 'ege' || P[id].cat === S.d.camp) ? Math.floor(q / dp.mf[0]) * dp.mf[1] : 0, r = row(id, q + mf, .15); r.cost = P[id].fiyat * .74 * dp.car * q / (q + mf); return r; }); S.orders.push({ id: G.uid('o'), depo: dep, rows, eta: S.t + dp.sure }); const tot = rows.reduce((a, r) => a + r.cost * r.inv, 0); if (!S.d.done.order) G.fin('order', 'stok'); UI.toast(`Sipariş alındı, yaklaşık ${G.hm(S.t + dp.sure)}`); return tot; };

  // ---------- hastalar ----------
  G.etki = k => Math.min({ sabir: .5, gelir: 1600, itibar: 4, ilgi: .5 }[k], G.S.esya.reduce((a, e) => a + ((D.ESYA[e.k] && D.ESYA[e.k].et || {})[k] || 0), 0));
  G.price = p => { let kat = 0, fark = 0, sgk = 0; const rap = p.c.rapor > 0; if (p.maj) { kat = Math.round(D.MAJ[p.c.maj].fiyat * .2); sgk = D.MAJ[p.c.maj].fiyat - kat; } p.need.forEach(n => { const f = P[n.pid].fiyat; if (p.kind !== 'rx') { kat += f * n.n; return; } const tb = Math.min(...D.eq(n.pid).map(x => x.fiyat)), fr = Math.max(0, Math.round(f - tb * 1.1)) * n.n, k = rap ? 0 : Math.round(tb * (p.yas >= 62 ? .1 : .2)) * n.n; kat += k; fark += fr; sgk += f * n.n - fr - k; }); const em = p.kind === 'rx' && p.yas >= 62 && !p.c.cocuk ? 1 : 0, ku = p.kind === 'rx' && !rap ? G.kurum(p) : ['', 0], kt = p.need.reduce((a, n) => a + n.n, 0), mua = p.kind === 'rx' && !rap ? Math.round(ku[1] + 3.76 + Math.max(0, kt - 3) * 1.25) : 0; return { kat, fark, sgk, em, mua, ku: ku[0], top: (em ? 0 : kat + mua) + fark }; };
  const ADCINS = g => pick(D.AD[g]) + ' ' + pick(D.AD.s);
  const uygunOzel = (c, k) => !c.tip && k !== 'mum' && k !== 'den' && !(c.i && c.i.t === 'kimlik') && !D.OZELDISI.includes(c.id) && !/psikiyatri|Üroloji/i.test(c.br || '') && !c.renk && !['sil', 'alp', 'ser_p', 'tra', 'mtx'].includes(c.pid) && !/hamile|[Kk]ocam|[Kk]arım|eşim/.test(c.say || '');
  // sıradaki ziyaretçi: hazır vakalar, üretilen reçeteler, hızlı istekler karışık gelir
  G.sec = () => {
    if (!G.S.d.cs && UI.set.cs !== false && R() < .013) { G.S.d.cs = 1; const q = pick(D.CS); return { k: 'al', c: { id: 'al', pid: q[0], tip: q[1], g: q[2], yas: [24, 58], say: q[3], son: [q[4], q[5]], rx: 0 } }; }
    const kendi = G.secer(); if (kendi) return kendi;
    const S = G.S, lv = 1 + Math.min(2, Math.floor(S.day / 2)), r = R(), al = (L, k) => { let a = L.filter(x => !S.used.includes(x.id)); if (!a.length) { S.used = S.used.filter(u => !L.some(x => x.id === u)); a = L; } const c = pick(a); S.used.push(c.id); return { c, k }; };
    if (r < .2) { const rx = R() < .22, pid = rx ? pick(D.RX_ISTE) : pick(Object.values(P).filter(p => p.o && !p.cs)).id, ad = D.pn(pid); return { k: 'al', c: { id: 'al', pid, yas: [18, 76], say: pick(D.ISTE)(ad), rx: P[pid].o ? 0 : 1 } }; }
    if (r < .4) return al(D.DN, 'dn'); if (r < .68) return al(D.RX.filter(x => x.zor <= lv), 'rx'); return { k: 'rx', c: D.uret() };
  };
  G.spawn = q => {
    const S = G.S, c = JSON.parse(JSON.stringify(q.c || { id: '', yas: [34, 56] })), k = q.k; let g = c.g || (/hamile/.test(c.say || '') ? 'k' : pick(['k', 'e'])), ad = '';
    // tanıdık isimler arada bir gelir: aralarında en az 4 başka hasta olur, hepsi sırası karışık bir torbadan çekilir, torba bitmeden isim yinelenmez
    const oz = S.oz = S.oz || { n: 2, t: [] }; oz.n++;
    if (oz.n > 4 && S.d.ozel.length < 3 && uygunOzel(c, k) && R() < .3) { if (!oz.t.length) oz.t = shuf(D.OZEL.map(o => o[0])); const i = oz.t.findIndex(a => { const o = D.OZEL.find(o => o[0] === a); return o && (!c.g || c.g === o[1]) && !S.pats.some(p => p.ad === a); }); if (i >= 0) { ad = oz.t.splice(i, 1)[0]; g = D.OZEL.find(o => o[0] === ad)[1]; S.d.ozel.push(ad); oz.n = 0; } }
    const yas = ri(...c.yas), so = (ad = ad || ADCINS(g)).split(' ').pop(), id = G.uid('h'), p = { id, hid: 'pat:' + id, c, kind: k, g, yas, ad: k === 'den' ? 'Denetçi' : ad, tc: D.tc(), pat: 1, st: 'walk', need: [], haz: [], sok: [], slot: -1, sat: (S.upg.cay ? 8 : 0), asked: {}, kim: '', yan: pick([-1, 1]), at: 0, gone: 0, maj: k === 'rx' && c.maj != null, kg: ri(56, 94) };
    p.L = k === 'rx' ? (c.L || []).map(l => ({ pid: l[0], d: l[1], n: l[2], o: l[0] })) : []; if (c.cocuk) { const cg = /[Kk]ızım/.test(c.say || '') ? 'k' : /[Oo]ğlum/.test(c.say || '') ? 'e' : pick(['k', 'e']); p.cad = pick(D.AD[cg]) + ' ' + so; if (c.cocuk[0] >= 2) p.klk = W.look(cg, 8, { sc: .45 + c.cocuk[0] * .03, glass: false, beard: false, must: false, cane: false, bag: false, hs: cg === 'k' ? 'long' : 'tuft', en: .95 }); }
    p.lk = W.look(g, yas, { ...(c.tip && g === 'k' ? { hs: 'long' } : {}), ...(/hamile/.test(c.say || '') ? { skirt: true } : {}), ...(k === 'den' ? { top: '#2f3e52', pan: '#27292e', hs: g === 'k' ? 'bun' : 'short', glass: true, cane: false, bag: true, acc: '#27292e' } : {}), ...(k === 'mum' ? { top: '#3d5a66', pan: '#26282d', detail: 1, hs: g === 'k' ? 'bun' : 'short', bag: true, acc: '#5b3d26', cane: false } : {}) });
    p.idad = c.kimlik === false ? ADCINS(g) : ad; const w = R(); p.ode = w < .36 ? 'temassiz' : w < .54 ? 'cip' : w < .74 ? 'qr' : 'nakit';
    if (k === 'rx') p.gec = Array.from({ length: ri(1, 3) }, (_, i) => { const u = pick(D.URET); return { g: 40 + i * ri(35, 70) + ri(0, 20), br: u.br, t: u.tani, m: u.L.map(l => D.pn(l[0][0])).join(', ') }; }).filter(x => !c.cocuk === !/Çocuk/.test(x.br) && !(g === 'e' && /Kadın/.test(x.br)) && !(x.t === 'Gebelik takibi'));
    S.pats.push(p); return p;
  };
  // boş yer bul: tezgâh → koltuk → ayakta
  const yerBul = p => { const o = G.pats.filter(x => x !== p && !x.gone), us = o.map(x => x.slot), s = [1, 0, 2].find(i => !us.includes(i)); if (s != null) { p.slot = s; delete p.seat; delete p.ayk; p.at = 0; if (p.st === 'queue') p.st = 'walk'; return; } if (p.st === 'queue' && (p.seat != null || p.ayk != null)) return; p.st = 'queue'; const k = o.map(x => x.seat), n = G.oturak().length; for (let i = 0; i < n; i++) if (!k.includes(i)) { p.seat = i; return; } const a = o.map(x => x.ayk); p.ayk = [0, 1, 2, 3].find(i => !a.includes(i)) ?? 0; };
  G.oturak = () => [...W.seats.map(([x, z]) => [x, z, Math.PI, [x, 4.3]]), ...G.S.esya.flatMap(e => ((D.ESYA[e.k] || {}).otur || []).map(([ox, oz]) => { const c = Math.cos(e.r), s = Math.sin(e.r), t = (a, b) => [e.x + a * c + b * s, e.z - a * s + b * c]; const q = t(ox, oz); return [q[0], q[1], e.r, t(ox, oz + .75)]; }))];
  const AYK = [[-1.5, 2.9], [1, 3], [-3.3, 3.1], [-.3, 3.7]];

  // ---------- görüntüler: durumdan türetilir ----------
  G.sil = id => { const v = G.V[id]; if (!v) return; v.b.del(); v.kid && v.kid.del(); W.hits = W.hits.filter(h => h !== v.h); delete G.V[id]; };
  const yol = (b, pts, cb, tam) => { const o = []; let a = [b.g.position.x, b.g.position.z]; for (const p of pts) { o.push(...W.yol(a, p, .2, tam && a[1] < 5.2)); a = p; } b.go(o, cb); };
  G.gor = dt => {
    const S = G.S, var_ = {};
    for (const p of S.pats) {
      var_[p.id] = 1; let v = G.V[p.id];
      if (!v) { v = G.V[p.id] = { b: W.person(p.lk) }; v.h = W.hit(p.hid, p.ad, .7, 1.8, .6, 0, .9, 0, 0, v.b.g); v.b.g.position.set(p.yan * 13, 0, 7.7); if (p.klk) { v.kid = W.person(p.klk); v.kid.g.position.set(p.yan * 13 + .5, 0, 7.9); } if (p.at || p.st === 'queue') v.ani = 1; }
      const key = p.gone ? 'c' : p.slot >= 0 ? 's' + p.slot : p.seat != null ? 'k' + p.seat : p.ayk != null ? 'a' + p.ayk : ''; v.b.mood = p.mood || 0;
      if (key && key !== v.key) { v.bk = null;
        const ilk = !v.key, b = v.b, giris = v.b.sit ? [v.on || [b.g.position.x, 4.3]] : ilk ? [[0, 7.7], [0, 5]] : []; v.key = key; b.g.position.y = 0; let to, son;
        if (p.gone) { v.h.userData.off = true; to = [...(b.sit ? giris : [[b.g.position.x * .5, 3]]), [0, 5], [0, 7.7], [p.yan * -13, 7.7]]; son = () => { if (N.host) { const i = S.pats.indexOf(p); if (i >= 0) S.pats.splice(i, 1); } G.sil(p.id); }; }
        else if (p.slot >= 0) { const x = W.slots[p.slot]; to = [...giris, ...(p.kind === 'den' && ilk ? [[2.2, 3.4], [-2.6, 3.4]] : []), [x, .95]]; son = () => { b.face = Math.PI; if (p.kind !== 'den') SND.ding(); if (N.host && !p.at) { p.at = 1; if (p.st === 'walk') { if (p.c.sec) G.secVar(p, v.b); else p.st = 'counter'; } } UI.tick(); }; }
        else if (p.seat != null) { const o = G.oturak()[p.seat] || [-1.5, 2.9, Math.PI, [-1.5, 3]]; v.on = o[3]; to = [...giris, ...(ilk ? [[0, 4.3]] : []), o[3], [o[0], o[1]]]; son = () => { b.face = o[2]; b.sit = true; }; }
        else { const q = AYK[p.ayk]; to = [...giris, q]; son = () => { b.face = Math.PI; }; }
        if (v.ani) { const e = to[to.length - 1]; b.g.position.set(e[0], 0, e[1]); son(); if (v.kid) v.kid.g.position.set(e[0] + .5, 0, e[1] + .15); v.ani = 0; }
        else if (ilk && p.c.rf && !p.gone && !p.alindi) { const i = giris.length, f = p.c.rf; yol(b, [...giris, [f[0], f[1]]], () => { b.face = f[2]; v.bt = 1.5; v.bk = () => { G.secAl(p, b); yol(b, to.slice(i), son); }; }, 1); }
        else { yol(b, to, son); if (v.kid) v.kid.go(to.map((a, i) => [a[0] + .45, a[1] + (i === to.length - 1 && p.slot >= 0 ? .2 : .1)]), () => v.kid.face = Math.PI); }
      }
      if (v.bk && (v.bt -= dt) <= 0) { const f = v.bk; v.bk = null; f(); } v.b.upd(dt); v.kid && v.kid.upd(dt);
    }
    for (const id in G.V) if (!var_[id]) G.sil(id);
    // çalışanlar
    const YER = [[2.7, -1.7], [3.7, -1.6], [-5.1, -1.5], [.3, -2.2], [-2.9, -1.9], [1.6, -2.3]];
    S.team.forEach((s, i) => {
      let v = G.TV[s.id]; if (!v) { v = G.TV[s.id] = { b: W.person(s.lk || (s.lk = W.look(s.g, s.yas, { coat: true, top: D.ROL[s.rol].onl, pan: '#2f3e52', cane: false, bag: false, sc: s.g === 'k' ? .96 : 1.01 }))) }; v.h = W.hit('is:' + s.id, () => `${s.ad}, ${D.ROL[s.rol].ad.toLowerCase()}`, .6, 1.8, .6, 0, .9, 0, 0, v.b.g); v.b.g.position.set(...(S.t < 520 ? [5.05, 0, -4.8] : [YER[i % 6][0], 0, YER[i % 6][1]])); }
      const gec = s.gec && S.t < s.gec; v.b.g.visible = !gec && !v.dis; v.h.userData.off = !v.b.g.visible; const k = gec ? 'gec' : s.task ? s.task.k + (s.task.pid || '') : 'bos' + i;
      if (k !== v.key && !gec) { const one = v.key; v.key = k; v.dis = 0; v.b.is = false; let pts, y = Math.PI; const t = s.task && s.task.k, hp = s.task && s.task.pid && S.pats.find(p => p.id === s.task.pid), sx = hp && hp.slot >= 0 ? W.slots[hp.slot] : 0, geri = one === 'mola' ? [[5.05, -5.6], [5.05, -3.2], [4.5, -1.7]] : /^(temiz|evde)/.test(one || '') ? [[4.4, 1.2], [4.4, -1.5]] : [];
        if (!t) { pts = [[...YER[i % 6]]]; y = 0; } else pts = { raf: [[5.1, -1.8], [-2, -2.9], [-5, -2.9], [1, -2.9]], temiz: [[4.4, -1.5], [4.4, 1.2], [1, 2.2], [-2, 3], [-3.6, 3.4]], topla: [[sx, -2.9], [-4, -2.9], [1.5, -2.9], [sx, -.75]], miad: [[-3, -2.9], [0, -2.9], [-5, -2.9]], mola: [[4.5, -1.7], [5.05, -3.2], [5.05, -5.6], [3.8, -6.4]], egitim: [[1.8, -1.5]], al: [[sx, -.75], [sx + 1, -2.9], [sx, -.75]], rx: [[sx, -.75], [-1.9, -.8], [sx - 1, -2.9], [sx, -.75]], dn: [[sx, -.75]], evde: [[4.4, -1.5], [4.4, 1.2], [1, 3.4], [0, 5], [0, 7.7], [13, 7.7]] }[t] || [[...YER[i % 6]]]; if (['al', 'rx', 'dn', 'temiz', 'egitim'].includes(t)) y = 0;
        if (one === 'evde') { v.b.g.position.set(13, 0, 7.7); geri.unshift([0, 7.7], [0, 5], [1, 3.4]); } yol(v.b, [...geri, ...pts], () => { v.b.face = y; v.b.is = !!t && !['mola', 'dn'].includes(t); if (t === 'evde') { v.dis = 1; v.b.is = false; } }); }
      if (v.b.g.visible || v.dis) v.b.upd(dt);
    });
    for (const id in G.TV) if (!S.team.some(s => s.id === id)) { const v = G.TV[id]; v.b.del(); W.hits = W.hits.filter(h => h !== v.h); delete G.TV[id]; }
    G.KV.slice().forEach(c => c.b.upd(dt));
  };
  G.leave = (p, mood, msg) => { if (p.gone) return; p.gone = 1; p.mood = mood; p.kim = ''; p.haz.splice(0).forEach(x => G.add(x.pid, 1, x.e, x.lot)); if (msg) G.soyle(p, msg); p.slot = -1; delete p.seat; delete p.ayk; UI.tick(); G.artan(); };
  // memnuniyet → itibar
  G.bye = (p, base, msg) => { const s = kl(base + p.sat - (1 - p.pat) * 35); G.S.d.served++; G.S.d.satT += s; G.rep(s >= 80 ? 1.4 : s >= 55 ? .5 : s >= 35 ? -.8 : -2.5); G.leave(p, s < 35 ? -1 : 1, msg || (s >= 80 ? pick(['Ellerinize sağlık, çok teşekkür ederim!', 'Allah razı olsun, çok iyi anlattınız.', 'Hep buraya geleceğim.', 'Ne kadar ilgilisiniz, sağ olun.']) : s >= 50 ? pick(['Teşekkürler, iyi günler.', 'Sağ olun.', 'Kolay gelsin.']) : pick(['Peki… iyi günler.', 'Biraz uzun sürdü ama neyse.']))); return s; };
  G.talk = p => { if (p.gone) return; if (!p.at) return UI.toast(`${p.ad} sırasını bekliyor`); if (!bos(p)) { const k = p.kim, s = G.S.team.find(s => s.id === k) || N.peers[k]; return UI.toast(`${p.ad} şu an ${s ? s.ad : 'başka biri'} ile konuşuyor`); } UI.patient(p); };

  // reçete kararı
  G.decide = (p, dec, why) => {
    const i = p.c.i, S = G.S, sc = (g, n) => { if (!p.sc) { p.sc = 1; G.sc('klinik', g, 10, n); } }, go = L => { p.need = L.map(l => ({ pid: l.pid, n: l.n, d: l.d })); p.st = p.maj ? 'lab' : 'collect'; UI.tick(); };
    const doc = () => { S.d.docs.push({ ad: p.cad || p.ad, br: p.c.br, t: p.maj ? 'M' : p.renk === 'yesil' ? 'Y' : p.renk === 'kirmizi' ? 'K' : 'A', m: p.maj ? D.MAJ[p.c.maj].ad : p.L.map(l => D.pn(l.pid)).join(', ') }); };
    if (p.renk == null) p.renk = p.c.renk || '';
    if (dec === 'ok') { if (i && !p.fixed) { sc(0, `${p.ad}: ${i.n}`); p.harm = i.son; if (['rapor', 'erken', 'kimlik'].includes(i.t)) { G.sc('mevzuat', 0, 10); p.sgkH = 1; } G.rep(-3); } else { sc(10); } doc(); go(p.L); return { ok: 1, m: p.maj ? 'Reçete kaydedildi. Majistral tezgâhına geçin.' : 'Reçete kaydedildi. İlaçları raftan toplayın.' }; }
    if (dec === 'doktor') { S.t += 4; if (!i || p.fixed) { sc(4, `${p.ad}: sorunsuz reçete için hekim gereksiz yere arandı.`); return { m: `Hekim: “Reçetede sorun görmüyorum, aynen verebilirsiniz.”` }; } if (i.t === why || (i.alt || []).includes(why)) { sc(Math.max(4, 10 - 3 * (p.tr || 0)), `${p.ad}: hatayı yakaladınız. ${i.n}`); G.rep(2); p.fixed = 1; p.L = i.L.map(l => ({ pid: l[0], d: l[1], n: l[2], o: l[0] })); if (i.renk != null) p.renk = i.renk; p.fx = i.n; if (!p.L.length) { G.sc('iletisim', 5, 5); G.bye(p, 70, 'Doktorumla görüşeceğim. İyi ki fark ettiniz.'); return { end: 1, m: `Hekim: “${i.r}”`, n: i.n }; } return { m: `Hekim: “${i.r}”`, n: i.n, good: 1 }; } p.tr = (p.tr || 0) + 1; return { m: ['rapor', 'erken', 'kimlik'].includes(i.t) ? 'Hekim: “Bu konu benim değil, sistem kuralıyla ilgili. Kendiniz değerlendirmelisiniz.”' : 'Hekim: “O açıdan bir sorun göremiyorum. Tam olarak neyi kastediyorsunuz?” Hasta bilgilerine bir kez daha bakın.' }; }
    if (i && !p.fixed && dec === i.t) { sc(10, `${p.ad}: ${i.n}`); G.sc('mevzuat', 10, 10); const m = { rapor: 'Anladım, raporu yeniletip geleyim.', erken: 'Tamam, tarihi not aldım, o gün gelirim.', kimlik: '…Neyse, sonra uğrarım.' }[i.t]; if (i.t === 'kimlik') { S.d.served++; G.leave(p, -1, m); } else G.bye(p, 68, m); return { end: 1, m: 'Doğru karar. ' + i.n }; }
    sc(3, `${p.ad}: reçete yanlış gerekçeyle geri çevrilmek istendi.`); p.sat -= 12; return { m: 'Sistem kaydı bu gerekçeyi doğrulamıyor. Bilgileri yeniden inceleyin.' };
  };
  // satış: alinan = POS’tan çekilen ya da nakitte kasada kalan tutar
  G.sell = (p, alinan) => { const S = G.S, c = p.borc || G.price(p); if (c.top) { if (p.ode === 'nakit') { S.till += alinan; S.d.cashX += c.top; } else { S.money += alinan; if (p.ode === 'qr') S.d.qr += alinan; else S.d.card += alinan; } } if (p.kind === 'rx') { const sd = S.sd; S.sgk += c.sgk; sd.n++; sd.hiz += G.HIZ * (p.need.some(n => P[n.pid].cat === 'buz') ? 1.5 : 1); if (c.em) sd.kp += c.kat; else sd.mah += c.mua; if (p.sgkH) sd.hata += c.sgk; } S.d.rev += c.kat + c.fark + c.sgk; p.need.forEach(n => { if (P[n.pid].y || P[n.pid].k) S.d.ctrl.push({ id: G.uid('c'), pid: n.pid, n: n.n, ad: p.cad || p.ad, ok: 0 }); }); if (p.harm) S.d.notes.push(['klinik', -1, `Sonuç: ${p.ad}. ${p.harm}`]); };
  // bilgilendirme bitti: ödeme POS ya da kasada alınır
  // nakitte tutara yakın, az banknotla denk gelen miktar: 85 → 100, 340 → 350 ya da 400
  G.uzat = r => { const B = [200, 100, 50, 20, 10], a = n => B.reduce((t, k) => { t += Math.floor(n / k); n %= k; return t; }, 0), L = [...new Set([10, 20, 50, 100, 200].map(k => Math.ceil((r + .01) / k) * k))].filter(x => x - r <= 100).map(x => [x, a(x) + (x - r) / 40]).sort((x, y) => x[1] - y[1]); return L.length > 1 && L[1][1] - L[0][1] < .8 && R() < .3 ? L[1][0] : L[0][0]; };
  G.odeme = p => { p.borc = G.price(p); p.pat = Math.min(1, p.pat + .3); if (!p.borc.top) { G.sell(p, 0); G.bye(p, p.puan); return; } if (p.ode === 'nakit') p.ver = G.uzat(p.borc.top); p.st = 'ode'; G.soyle(p, D.ODE[p.ode][1].slice(1, -1)); UI.tick(); G.artan(); };
  G.odendi = (p, alinan) => { if (p.ode === 'nakit') { SND.para(); UI.odendiK = 1; setTimeout(SND.kapat, 250); } G.sell(p, alinan); const f = p.borc.fark; G.bye(p, p.puan - (f > 15 ? 8 : 0), f > 15 && R() < .5 ? `${G.tl(f)} fark ağır geldi ama sağ olun.` : undefined); UI.tick(); };

  // ---------- çalışanlar ----------
  G.JOB = { raf: ['Ürünleri rafa yerleştir', 14, 13], temiz: ['Temizlik yap', 10, 10], topla: ['Bekleyen reçeteyi topla', 5, 7], miad: ['Bugünkü rafın miadını tara', 25, 13], al: ['Ürün soran hastaya bak', 6, 6], dn: ['Danışan hastaya bak', 8, 7], rx: ['Reçeteli hastaya bak', 13, 10], evde: ['Eve teslimata git', 40, 12], mola: ['Mola ver', 25, -45], egitim: ['Eğitim ver', 30, 12] };
  const aciksiz = (k) => G.pats.find(p => !p.gone && p.at && !p.kim && !sahip(p) && p.kind === k && p.st === 'counter' && p.pat < .93);
  const TOP = () => G.pats.find(p => p.st === 'collect' && !p.gone && G.eksik(p).some(id => G.qty(id)) && !G.S.team.some(s => s.task && s.task.k === 'topla' && s.task.pid === p.id));
  G.isVar = (s, k) => { const S = G.S, d = S.d, gun = d.ph === 'gun', yok = x => !S.team.some(t => t !== s && t.task && t.task.k === x); return !!({ raf: () => S.cart.length && yok('raf'), temiz: () => d.dirt.length && yok('temiz'), topla: () => gun && TOP(), miad: () => gun && !d.done.scan && yok('miad'), al: () => gun && aciksiz('al'), dn: () => gun && aciksiz('dn'), rx: () => gun && !(S.t < d.med) && aciksiz('rx') && !aciksiz('rx').maj, evde: () => gun && S.t < d.end - 60 && S.t > (s.evT || 0), mola: () => s.en < 90, egitim: () => s.sk < 3 }[k] || (() => 0))(); };
  G.assignJob = (s, k) => { const S = G.S, j = G.JOB[k], h = D.HUY[s.huy][3], t = { k, end: S.t + j[1] / (k === 'mola' || k === 'egitim' ? 1 : (.75 + s.sk * .25) * h.hiz) }, p = k === 'topla' ? TOP() : ['al', 'dn', 'rx'].includes(k) ? aciksiz(k) : null; if (p) { t.pid = p.id; if (k !== 'topla') p.kim = s.id; } s.task = t; UI.tick(); };
  const hata = (s, b) => R() < b * D.HUY[s.huy][3].hata / s.sk * (s.en < 25 ? 1.8 : 1);
  const jobDone = s => {
    const S = G.S, d = S.d, k = s.task.k, p = s.task.pid && S.pats.find(p => p.id === s.task.pid && !p.gone), h = D.HUY[s.huy][3]; s.task = null; s.en = kl(s.en - G.JOB[k][2] * (k === 'mola' ? 1 : h.yor || 1)); let m = '', bad = 0; if (k !== 'mola' && k !== 'egitim') s.sk = Math.min(3, s.sk + .006); if (p && p.kim === s.id) p.kim = '';
    if (k === 'raf') { S.cart.splice(0).forEach(c => G.add(c.pid, c.q, c.e, c.lot)); d.ekip.raf = 1; m = 'ürünleri raflara yerleştirdi'; } if (k === 'temiz') { d.dirt = []; d.done.clean = 1; m = 'temizliği bitirdi'; }
    if (k === 'topla' && p) { const ek = G.eksik(p); ek.forEach(id => { let x = id; if (hata(s, .15)) x = pick(Object.keys(P).filter(a => P[a].cat === P[id].cat && G.qty(a))) || id; kutuAl(x, p.haz); }); if (ek.length) m = `${p.ad} için ilaçları tezgâha koydu, kontrol et`; }
    if (k === 'miad') { for (const q of Object.values(P)) if (q.cat === d.scan) (S.stock[q.id] || []).slice().forEach(l => { if (l.e <= G.ym() + 3) G.rem(q.id, l.lot); }); G.fin('scan', 'stok', 4, 5, `Miad taramasını ${s.ad} yaptı.`); m = 'miad taramasını bitirdi'; } if (k === 'egitim') { s.sk = Math.min(3, s.sk + .25); s.mor = kl(s.mor + 4); m = 'eğitimi tamamladı, hata payı azaldı'; } if (k === 'mola') m = 'dinlenmiş olarak döndü';
    if (k === 'evde') { s.evT = S.t + 70; const g = ri(140, 420); S.money += g; d.rev += g; d.ekip.evde = (d.ekip.evde || 0) + g; G.rep(.4); m = `teslimatı yaptı, ${G.tl(g)} satış`; }
    if (k === 'al' && p) { const id = p.c.pid; if (p.c.rx && !hata(s, .22)) { G.bye(p, 58, 'Reçetesiz olmuyormuş, peki.'); m = `${p.ad} için reçetesiz satışı reddetti`; } else if (!G.qty(id)) { G.bye(p, 44, 'Yokmuş, başka yere bakayım.'); m = `${D.pn(id)} isteyen hastayı ürün bitti diye gönderdi`; bad = 1; } else { if (p.c.rx) { G.sc('mevzuat', 0, 8, `${s.ad}, ${D.pn(id)} ürününü reçetesiz sattı.`); bad = 1; } G.rem(id, S.stock[id][0].lot, 1); p.need = [{ pid: id, n: 1, d: '' }]; p.ode = 'temassiz'; p.borc = G.price(p); G.sell(p, p.borc.top); G.bye(p, 66 + (h.sat || 0)); m = `${D.pn(id)} sattı${bad ? ' ama reçeteye tabiydi!' : ''}`; } }
    if (k === 'dn' && p) { const o = hata(s, .12) ? p.c.o.find(x => !x[1]) || p.c.o[0] : p.c.o.find(x => x[1] === 2); G.sc('klinik', o[1] * 2, 4, o[1] ? '' : `${s.ad}, ${p.ad} için yanlış karar verdi: ${o[2]}`); if (o[3] && o[1] && G.qty(o[3])) { G.rem(o[3], S.stock[o[3]][0].lot, 1); p.need = [{ pid: o[3], n: 1, d: '' }]; p.ode = 'temassiz'; p.borc = G.price(p); G.sell(p, p.borc.top); } G.bye(p, (o[1] ? 74 : 30) + (h.sat || 0)); m = `${p.ad} ile ilgilendi`; bad = !o[1]; }
    if (k === 'rx' && p) { const i = p.c.i, ye = hata(s, .14); if (i && ye) { G.sc('klinik', 0, 5, `${s.ad} hatayı kaçırdı. ${p.ad}: ${i.n}`); p.harm = i.son; if (['rapor', 'erken', 'kimlik'].includes(i.t)) p.sgkH = 1; G.rep(-2); bad = 1; } else G.sc('klinik', 5, 5); if (i && !ye && ['rapor', 'erken', 'kimlik'].includes(i.t)) { G.bye(p, 64, 'Anladım, düzeltip geleceğim.'); m = `${p.ad}: reçeteyi haklı olarak geri çevirdi`; } else { const L = i && !ye ? i.L.map(l => ({ pid: l[0], n: l[2] })) : p.L.map(l => ({ pid: l.pid, n: l.n })); L.forEach(l => { if (G.qty(l.pid) < l.n) { const e = D.eq(l.pid).find(x => G.qty(x.id) >= l.n); if (e) l.pid = e.id; } }); if (!L.length || L.some(l => G.qty(l.pid) < l.n)) { G.bye(p, 52, 'Akşama uğrarım o zaman.'); m = `${p.ad} için eksik ilacı not aldı`; } else { L.forEach(l => { for (let a = 0; a < l.n; a++) G.rem(l.pid, S.stock[l.pid][0].lot, 1); }); p.need = L; p.borc = G.price(p); p.ode = 'temassiz'; G.sell(p, p.borc.top); d.docs.push({ ad: p.cad || p.ad, br: p.c.br, t: 'A', m: L.map(l => D.pn(l.pid)).join(', ') }); G.bye(p, 74 + (h.sat || 0)); m = `${p.ad} için reçeteyi karşıladı`; } } }
    if (m) G.duyur(`${s.ad} ${m}`, bad); UI.tick();
  };
  const ekipTick = () => {
    const S = G.S, d = S.d; for (const s of S.team) {
      if (s.task) { if (s.task.pid && !S.pats.some(p => p.id === s.task.pid && !p.gone)) s.task = null; else if (S.t >= Math.min(s.task.end, 1434)) /* saat 23.55’te durur, iş yine biter */ jobDone(s); continue; }
      if (!s.oto || (s.gec && S.t < s.gec) || d.ph === 'son') continue; if (s.en < 20 && d.ph === 'gun') { G.assignJob(s, 'mola'); continue; }
      const k = D.ROL[s.rol].is.find(k => G.isVar(s, k)); if (k) G.assignJob(s, k);
    }
  };
  G.ucret = s => Math.round(s.uc / 26);
  G.iseAl = (a, uc) => { const S = G.S; S.team.push({ id: a.id.replace('a', 's'), ad: a.ad, g: a.g, yas: a.yas, rol: a.rol, sk: a.sk, yil: a.yil, huy: a.huy, uc, ist: a.ist, en: 100, mor: uc >= a.ist ? 85 : 70, oto: 1, gun: 0, task: null }); S.aday = S.aday.filter(x => x.id !== a.id); SND.good(); G.duyur(`${a.ad} işe başladı`); UI.tick(); };
  G.cikar = s => { const S = G.S, t = G.ucret(s) * Math.min(30, 4 + s.gun); S.money -= t; S.team = S.team.filter(x => x.id !== s.id); S.team.forEach(x => x.mor = kl(x.mor - 6)); G.duyur(`${s.ad} ayrıldı. Tazminat ${G.tl(t)}`); UI.tick(); return t; };

  // ---------- zaman akışı ----------
  let acc = 0, lastSave = 0, alarm = 0, sc = 0, kd = 9, hs = 0;
  G.tick = dt => {
    const S = G.S; if (!S) return; G.gor(dt); if ((sc += dt) > .2) { sc = 0; G.sahne(); }
    const ayak = [...G.KV.map(c => c.b), ...Object.values(G.V).map(v => v.b), ...Object.values(G.TV).map(v => v.b)]; if (ayak.some(n => Math.abs(n.g.position.z - 6) < 1.7 && Math.abs(n.g.position.x) < 1.4) || (Math.abs(G.pl.z - 6) < 1.5 && Math.abs(G.pl.x) < 1.2)) if (W.shut < .1) W.door.t = 1;
    acc += dt; if (acc > .4) { acc = 0; W.showFridge(S.fr.t, S.fr.t > 8); W.showAmb(S.d.amb[0], S.d.amb[1]); UI.live(); const n = S.pats.filter(p => !p.gone).length; if (n < hs) G.artan(); hs = n; } if (S.fr.t > 8 && (alarm -= dt) < 0) { SND.alarm(); alarm = 2.5; }
    if (!G.run || (UI.hold && !N.dolu())) return; const d = S.d, kal = Object.keys(N.peers).length; G.ben.en = kl(G.ben.en - dt * (C.kos ? .5 : .028)); if (!N.host || d.ph === 'son') return;
    const act = G.pats.some(p => !p.gone); if (G.fast && (act || d.ph !== 'gun' || UI.cur || S.fr.t > 8 || N.dolu())) { G.fast = false; UI.tick(); }
    const rate = N.dolu() ? (d.ph === 'gun' ? .36 : .17) : d.ph === 'gun' ? (G.fast ? 9 : UI.cur ? .2 : .46) : UI.cur ? .1 : .19, m = dt * rate; S.t = Math.min(1435, S.t + m);
    if (d.kur && S.t >= d.kur) { d.kur = 0; if (!d.done.deliv) G.courier(G.nightOrder()); }
    if (d.ph === 'sabah' && S.t >= 585 && !UI.cur && d.done.shutter && d.done.lights) { G.duyur('Kapıda hastalar birikti, eczane açıldı', 1); G.tasks().filter(t => t.ph === 'sabah' && !t.ok && t.id !== 'open').forEach(t => G.sc('duzen', 0, 5, 'Açılışta eksik kaldı: ' + t.tx)); G.open(); }
    // sürekli gelen hastalar
    const ic = G.pats.filter(p => !p.gone).length; if (d.ph === 'gun' && S.t < d.end - 12 && S.t >= S.next) { if (ic < 6) { G.spawn(G.sec()); S.next = S.t + ri(15, 30) * (S.day === 1 ? 1.25 : 1) * (1.3 - S.rep / 180) * (1 + ic * .18) / (1 + G.etki('ilgi') + kal * .45) * (S.t > 1115 ? 1.8 : 1); } else S.next = S.t + 8; }
    for (const p of G.pats) if (!p.gone && p.slot < 0) yerBul(p);
    for (const e of d.ev) if (!e[2] && S.t >= e[0] && d.ph === 'gun') { if (['mum', 'denetim', 'spon'].includes(e[1]) && ic > 4) { e[0] += 15; continue; } e[2] = 1; if (e[1] === 'fridge') { S.fr.f = 1; G.duyur('Buzdolabından garip bir ses geliyor…', 1); } if (e[1] === 'medula') { d.med = S.t + 18; G.duyur('e-Reçete sistemi yanıt vermiyor. Tahminen 18 dakika', 1); } if (e[1] === 'denetim') G.spawn({ k: 'den' }); if (e[1] === 'spon') G.sponGel(); if (e[1] === 'mum') { if (R() < .5) { const u = G.mumUygun(); if (u) { G.spawn({ k: 'mum', c: u }); continue; } } const kt = S.kacak.map(k => k.ad), l = D.MUM.filter(x => x.r ? R() < .55 : !kt.includes(x.ad)); G.spawn({ k: 'mum', c: { id: 'mum', yas: [27, 48], ...pick(l.length ? l : D.MUM.filter(x => x.r)) } }); } }
    for (const o of S.orders.slice()) if (S.t >= o.eta && d.ph === 'gun') { S.orders.splice(S.orders.indexOf(o), 1); G.courier(o); }
    // buzdolabı
    const f = S.fr; if (f.f) f.t += (15 - f.t) * m * .022; else f.t += (4.6 + Math.sin(S.t / 17) * .5 - f.t) * Math.min(1, m * .09); if (f.t > 8) { f.hot += m; if (f.hot > 35 && !f.lost) { f.lost = 1; for (const p of Object.values(P)) if (p.cat === 'buz') S.stock[p.id] = []; G.sc('klinik', 0, 15, 'Buzdolabı 30 dakikadan uzun süre 8 °C üstünde kaldı; soğuk zincir ürünleri imha edildi.'); G.duyur('Soğuk zincir ürünleri bozuldu', 1); } } else if (!f.f && f.hot) { f.hot = 0; f.lost = 0; }
    for (const c of S.cart.slice()) if (c.cold && !c.spoil && S.t - c.t > 45) { G.sc('klinik', 0, 8, `${D.pn(c.pid)} 45 dakika dolap dışında kaldı.`); G.duyur(`${D.pn(c.pid)} soğuk zincirden çıktı`, 1); S.cart.splice(S.cart.indexOf(c), 1); UI.tick(); }
    ekipTick();
    // gün içinde yerler kirlenir; robot süpürge toplar
    if (d.ph === 'gun' && S.t > (d.kirT || 690)) { d.kirT = S.t + ri(80, 130); const b = [0, 1, 2, 3].filter(i => !d.dirt.includes(i)); if (b.length && !S.esya.some(e => e.k === 'robot')) d.dirt = [...d.dirt, pick(b)]; }
    // kedi dolaşır
    if ((kd -= dt) < 0) { kd = ri(9, 22); const ev = S.esya.find(e => e.k === 'kedievi'); S.kedi = ev && R() < .6 && d.ph !== 'son' && d.done.shutter ? [+(ev.x + Math.sin(ev.r) * .6).toFixed(2), +(ev.z + Math.cos(ev.r) * .6).toFixed(2)] : [+(R() * 9 - 5).toFixed(1), +(7 + R() * 1.4).toFixed(1)]; }
    // sabır
    const sb = (S.upg.koltuk ? .75 : 1) * (1 - G.etki('sabir')) * (N.dolu() ? 1.1 : 1); for (const p of G.pats) { if (p.gone || (p.kim && !bos(p)) || (UI.pat && UI.pat.id === p.id)) continue; if (!p.at && p.st !== 'queue') continue; const k = (p.st === 'queue' ? 1 / 95 : p.st === 'counter' ? 1 / 65 : 1 / 150) * sb; p.pat -= m * k; if (p.pat <= 0) { if (p.kind === 'den') { p.pat = 1; continue; } if (p.kind === 'mum') { G.leave(p, 0, 'Yoğunsunuz, başka zaman uğrarım.'); continue; } d.lost++; G.rep(-4); G.sc('iletisim', 0, 10, `${p.ad} beklemekten sıkılıp ayrıldı.`); G.leave(p, -1, pick(['Bu kadar da beklenmez!', 'Başka eczaneye gidiyorum.'])); } }
    if (Math.abs(S.t - lastSave) > 30) { lastSave = S.t; G.save(); }
  };

  // ---------- gün sonu ----------
  G.endDay = () => {
    const S = G.S, d = S.d; if (d.ph === 'son') return; d.ph = 'son'; G.tasks().filter(t => !t.ok && !['shut2', 'shelve', 'deliv', 'inv', 'yika', 'sgkT', 'sgkA'].includes(t.id)).forEach(t => G.sc(['fr1', 'fr2', 'amb1', 'ctrl', 'docs', 'recall'].includes(t.id) ? 'mevzuat' : 'duzen', 0, 6, 'Yapılmadı: ' + t.tx)); d.done.shut2 = 1;
    if (d.recall.rel && (S.stock[d.recall.pid] || []).some(l => l.lot === d.recall.lot)) { G.sc('mevzuat', 0, 10, `Geri çekilen ${d.recall.lot} serisi hâlâ rafta.`); G.rem(d.recall.pid, d.recall.lot); }
    S.inv.filter(i => !i.paid && i.due < S.day).forEach(i => { i.tut = Math.round(i.tut * 1.02); G.sc('stok', 0, 4, `${i.depo} faturasının vadesi geçti, %2 vade farkı eklendi.`); }); S.inv = S.inv.filter(i => !i.paid || i.due > S.day - 4);
    // onaysız ürünler kendi kendine satılır, zarar verir
    for (const k of S.kacak.slice()) { const n = Math.min(k.q, ri(0, 2)); k.q -= n; if (n) { S.money += n * k.f * 2; d.notes.push(['klinik', -1, `Tezgâhtaki “${k.ad}” ürününden ${n} kutu satıldı. Ruhsatsız ürünün içeriği ve etkisi bilinmez.`]); if (R() < .45) { G.rep(-7); G.sc('klinik', 0, 12, `“${k.ad}” alan bir hasta acile kaldırıldı. Ürün Sağlık Bakanlığı onaylı değildi.`); } } if (k.q <= 0) S.kacak.splice(S.kacak.indexOf(k), 1); }
    d.gider = 1400 + S.day * 20; d.diger = Math.round(1300 + S.rep * 38); d.esyaG = Math.round(G.etki('gelir')); d.maas = S.team.reduce((a, s) => a + G.ucret(s), 0); S.money += d.diger + d.esyaG - d.gider - d.maas; G.rep(G.etki('itibar'));
    for (const s of S.team.slice()) { s.mor = kl(s.mor + (s.uc >= s.ist ? 2 : -3) + (s.en < 20 ? -6 : 1)); if (s.mor < 12) { d.notes.push(['stok', -1, `${s.ad} işten ayrıldı: “Hocam bu koşullarda devam edemiyorum.”`]); S.team.splice(S.team.indexOf(s), 1); } }
    const pc = {}; let a = 0, w = 0; for (const k in d.sc) { const [g, m] = d.sc[k]; pc[k] = m ? Math.round(g / m * 100) : null; const z = { klinik: 3, iletisim: 2, mevzuat: 2, duzen: 1, stok: 1 }[k]; if (m) { a += pc[k] * z; w += z; } } const top = Math.round(a / w) || 0, st = top >= 90 ? 5 : top >= 78 ? 4 : top >= 62 ? 3 : top >= 45 ? 2 : 1; S.stars += st; S.hist.push({ id: 'g' + S.day, g: S.day, top, st, rev: Math.round(d.rev) }); S.hist = S.hist.slice(-20); S.rapor = { pc, top, st, sat: d.served ? Math.round(d.satT / d.served) : 0, gun: S.day };
  };
  G.next = () => { if (!N.host) return; G.S.day++; G.newDay(); G.save(); };
  G.title = () => { const s = G.S.stars; return s >= 60 ? 'Usta eczacı' : s >= 32 ? 'Güvenilir eczacı' : s >= 12 ? 'Mahallenin eczacısı' : 'Yeni mezun'; };

  // ---------- mümessil ----------
  G.mumF = c => c.r ? Math.round(P[c.pid].fiyat * c.ind) : c.f;
  // ruhsatlı ve depodan ucuz teklif; çoğu zaman rafta azalan bir ürün
  G.mumUygun = () => { const L = Object.keys(P).filter(k => !['buz', 'kilit'].includes(P[k].cat) && !P[k].y && !P[k].k && !P[k].cs && !P[k].sp && P[k].fiyat < 900 && !(G.S.cart || []).some(c => c.pid === k)), az = L.filter(k => G.qty(k) < 5); if (!L.length) return null; const pid = az.length && R() < .6 ? pick(az) : pick(L), f = P[pid].fiyat, q = pick(D.UYGUN.filter(u => !u.az || G.qty(pid) < 5)), n = f < 100 ? pick([15, 20, 25]) : f < 250 ? pick([10, 12, 15]) : pick([5, 6, 8]), mf = q.mf ? (n < 10 ? 1 : n < 15 ? q.mf - 1 : q.mf) : 0, ay = q.ay ? ri(...q.ay) : 0, ind = ri(...q.i) / 100, e = ay ? G.ym() + ay : freshExp(), y = t => t.replace(/\{(\w+)\}/g, (_, k) => ({ ad: D.pn(pid), n, mf, ay, dep: pick(D.DEPO).ad, skt: G.exp(e) })[k]); return { id: 'mum', yas: [27, 48], r: 1, uy: 1, pid, n, mf, e, ind, min: +(ind - ri(0, 8) / 100).toFixed(2), say: y(q.say), k: { ruhsat: pick(D.UYGUNK.ruhsat), its: pick(D.UYGUNK.its), fatura: pick(D.UYGUNK.fatura), kutu: y(D.UYGUNK.kutu) } }; };
  G.mumAl = (p, yari) => { const S = G.S, c = p.c; if (c.r) { const al = yari ? Math.ceil(c.n / 2) : c.n, q = al + (yari ? 0 : c.mf || 0), t = G.mumF(c) * al; S.cart.push({ pid: c.pid, q, e: c.e || freshExp(), lot: lot(), t: S.t, cold: 0, spoil: 0 }); S.inv.push({ id: G.uid('f'), depo: 'Mümessil siparişi', tut: t, due: G.gunNo(G.plus(45)), paid: 0 }); G.sc('stok', 4, 4, `Ruhsatlı ${D.pn(c.pid)} kampanyasından uygun fiyata aldınız.`); return { m: `${q} kutu ${D.pn(c.pid)} bırakıldı. Faturası 45 gün vadeli.` }; } const q = 10; S.money -= c.f * q; S.kacak.push({ id: G.uid('x'), ad: c.ad, fi: c.fi, q, f: c.f, sor: Object.keys(p.asked).length }); return { m: `${q} kutu “${c.ad}” tezgâhın arkasına bırakıldı.` }; };
  G.ihbar = p => { G.sc('mevzuat', 10, 10, `“${p.c.ad}” ürününün onaysız olduğunu anlayıp yetkililere bildirdiniz.`); G.rep(3); };
  // denetim: onaysız ürün bulunursa el konur ve ceza kesilir
  G.denetim = () => { const S = G.S, d = S.d, ck = [['Buzdolabı sıcaklık kaydı', d.done.fr1], ['Ortam ısı ve nem kaydı', d.done.amb1], ['Raflarda miadı geçmiş ürün yok', !Object.values(S.stock).some(l => l.some(x => x.e < G.ym()))], ['Geri çekilen seri satışta değil', !(S.stock[d.recall.pid] || []).some(l => l.lot === d.recall.lot)], ['Renkli reçete kayıtları güncel', d.ctrl.every(c => c.ok)], ['Buzdolabı 2–8 °C aralığında', S.fr.t <= 8], ['Onaysız ürün bulunmuyor', !S.kacak.length]], ek = ck.filter(c => !c[1]).length, kc = S.kacak.reduce((a, k) => a + 7500 + k.q * 450, 0); return { ck, ek, kc, ceza: kc + Math.max(0, ek - (kc ? 2 : 1)) * 750 }; };
  G.denBit = p => { const S = G.S, r = G.denetim(); G.sc('mevzuat', (r.ck.length - r.ek) * 3, r.ck.length * 3, r.ek ? `Denetimde ${r.ek} eksik tutanağa geçti.` : 'Denetimden eksiksiz geçtiniz.'); if (r.kc) { G.sc('mevzuat', 0, 20, `Müfettiş onaysız ürün buldu (${S.kacak.map(k => k.ad).join(', ')}). Ürünlere el konuldu, ${G.tl(r.ceza)} ceza kesildi.`); S.kacak = []; } S.money -= r.ceza; G.rep(r.kc ? -12 : r.ek ? -r.ek : 4); G.leave(p, r.kc ? -1 : 1, r.kc ? 'Bu ürünler insan sağlığıyla oynamaktır. Tekrarında eczane kapatılır.' : r.ek ? 'Eksikleri tamamlayın, yine geleceğim.' : 'Örnek bir eczane, tebrikler.'); };
})();

// ---------- ses (dosyasız, WebAudio) ----------
