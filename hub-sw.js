/* The worker of the page of the curricula (Learning is Fun), so that it installs as an app and opens with no connection.
   It keeps only the page's own few files. Maths is Fun below it (maths/) has its own worker with its own, narrower
   scope, and that one answers there; whatever else passes here goes to the network untouched. */
const C = 'lif-hub-a3b334002f', FILES = ["./","index.html","manifest.webmanifest","logo.webp","bg-english.webp","bg-maths.webp","bg-science.webp","bg-maths-gov.webp","bg-english-gov.webp","bg-science-gov.webp","bg-arabic-gov.webp","bg-science-gov-2.webp","bg-arabic-gov-2.webp","bg-maths-gov-2.webp","bg-english-gov-2.webp","bg-science-gov-3.webp","bg-arabic-gov-3.webp","bg-maths-gov-3.webp","bg-english-gov-3.webp","bg-science-gov-4.webp","bg-arabic-gov-4.webp","bg-maths-gov-4.webp","bg-english-gov-4.webp","bg-hub-tall.webp","bg-hub-wide.webp","icons/hub-192.png","icons/hub-512.png","icons/hub-maskable-512.png","icons/hub-apple.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lif-hub-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(base)) return;
  const rest = u.pathname.slice(base.length);
  if (rest.includes('/') && !rest.startsWith('icons/')) return;          // maths/… and anything deeper: not ours
  // the newest page when there is a connection, the kept one when there is none
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
