// Uygulama olarak açılınca hızlı başlasın: modeller saklanır, kod her açılışta ağdan yenilenir. Yeni sürümde SUR artar.
const SUR = 'eczaci-13';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('eczaci-') && k !== SUR).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET') return; const ben = u.origin === location.origin, dur = (ben && /\/(model|doku|ikon)\//.test(u.pathname)) || /^(cdn\.jsdelivr\.net|fonts\.gstatic\.com|fonts\.googleapis\.com)$/.test(u.hostname); if (!ben && !dur) return;
  const sakla = r => { if (r && (r.ok || r.type === 'opaque')) { const k = r.clone(); caches.open(SUR).then(c => c.put(q, k)).catch(() => { }); } return r; };
  e.respondWith(dur ? caches.match(q).then(r => r || fetch(q).then(sakla)) : fetch(q, { cache: 'no-cache' }).then(sakla).catch(() => caches.match(q, { ignoreSearch: q.mode === 'navigate' }).then(r => r || Response.error())));
});
