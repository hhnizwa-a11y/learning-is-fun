/* The grade page's worker: keeps its own few files so the page opens with no connection. It answers only for this
   folder; everything else (the subjects' licence lists, Firestore) goes to the network untouched. */
const C = 'g1priv-729cbae102', CORE = ["./","index.html","derive.js","install.js","parent.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","icon-apple.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('g1priv-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), here = new URL('./', self.registration.scope).pathname;
  if (u.origin !== location.origin || !u.pathname.startsWith(here)) return;
  /* newest when online (so a new version shows), the kept copy when not */
  e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); } return x; })
    .catch(() => caches.open(C).then(c => c.match(r, { ignoreSearch: true })).then(x => x || Response.error())));
});
