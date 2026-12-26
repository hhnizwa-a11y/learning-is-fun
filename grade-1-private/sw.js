/* The grade page's worker: keeps its own few files so the page opens with no connection. It answers only for this
   folder; everything else (the subjects' licence lists, Firestore) goes to the network untouched. */
const C = 'g1priv-8c9129278b', CORE = ["./","index.html","derive.js","install.js","parent.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","icon-apple.png"];
/* What stands in the head of a page keeps it white until it has come: the golden layer of the buttons (../gp/golden-press.css?v=…, whose address carries the hash of its content) and the style
   sheet of the fonts. On a network that is connected but does not answer that took minutes (2026-12-26). The layer comes with the install; its tags are put into the page after the build, so its
   addresses are read from the page itself. With no copy on the device the page goes on without it after three seconds, and an answer that comes later is kept for the next time.
   A layer that is on the device is asked for again behind the page, so that one that was published without the app is there at the next visits, as it was before */
const GOLD = /\/gp\/golden-press\.(css|js)$/, SHEET = 'fonts.googleapis.com';
const gold = c => Promise.race([c.match('index.html').then(x => x.text()).then(t => Promise.all((t.match(/(\.\.\/)?gp\/golden-press\.(css|js)\?v=\w+/g) || []).map(a => c.add(a)))), new Promise(z => setTimeout(z, 20000))]).catch(() => {});
const inHead = (e, store, u) => { const r = e.request, good = y => y.type === 'opaque' || y.ok && /css|javascript/.test(y.headers.get('content-type') || ''); e.respondWith(caches.open(store).then(async c => { const x = await c.match(r) || await c.match(u.origin + u.pathname); if (x && store !== C) return x;
  const old = () => c.match(r, { ignoreSearch: true }).catch(() => {}).then(y => y || new Response('', { headers: { 'content-type': u.pathname.endsWith('.js') ? 'text/javascript' : 'text/css' } }));
  const net = fetch(r).then(async y => { if (good(y)) await c.put(r, y.clone()).catch(() => {}); return y; }); try { e.waitUntil(net.catch(() => {})); } catch (z) {}
  if (x) return x;
  return Promise.race([net.then(y => good(y) ? y : old(), old), new Promise(z => setTimeout(() => z(old()), 3000))]); })); };
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(CORE).then(() => gold(c))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('g1priv-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url), here = new URL('./', self.registration.scope).pathname;
  if (GOLD.test(u.pathname) && u.origin === location.origin) return inHead(e, C, u);
  if (u.hostname === SHEET) return inHead(e, 'rlfonts', u);
  if (u.origin !== location.origin || !u.pathname.startsWith(here)) return;
  /* the newest when online (so a new version shows). The kept copy when not, when the site answers with an error, and when it has not answered within four seconds
     (a phone on a network without internet waits for minutes); an answer that comes later is kept for the next time */
  const kept = () => caches.open(C).then(c => c.match(r, { ignoreSearch: true })).catch(() => {});
  const net = fetch(r), put = net.then(x => { if (!x.ok) return; const y = x.clone(); return caches.open(C).then(c => c.put(r, y)); });
  e.waitUntil(put.catch(() => {}));
  e.respondWith(Promise.race([net.then(x => x.ok || x.type === 'opaqueredirect' ? x : kept().then(y => y || x), () => kept().then(x => x || Response.error())),
    new Promise(z => setTimeout(() => kept().then(x => { if (x) z(x); }), 4000))]));
});
