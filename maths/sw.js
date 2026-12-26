/* Service worker of Maths is Fun: keeps every file on the device so the app opens with no connection.
   The cache name changes whenever any file changes (tools/build.mjs writes the version), which replaces the old copy.
   Cache names start with "mif-": English is fun may live at the same web address (another folder), and its own
   worker removes every cache that starts with "rl-". The two must never touch each other's files. */
const C = 'mif-df08918cdd', FONTS = 'rlfonts', VOICE = 'mif-voice-1', SOLID = 'mif-solid-1';
const CORE = ["./","index.html","manifest.webmanifest","logo.webp","u1.html","u2.bin","u3.bin","u4.bin","u5.bin","u6.bin","u7.bin","u8.bin","u9.bin","u10.bin","u11.bin","u12.bin","u13.bin","u14.bin","Maths-is-fun.html","parent.html","parent.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png","icons/maskable-512.png","icons/parent-192.png","icons/parent-512.png","icons/parent-maskable-512.png","icons/parent-apple.png","medals/m1.webp","medals/t1.webp","medals/m2.webp","medals/t2.webp","medals/m3.webp","medals/t3.webp","medals/m4.webp","medals/t4.webp","medals/m5.webp","medals/t5.webp","medals/m6.webp","medals/t6.webp","medals/m7.webp","medals/t7.webp","medals/m8.webp","medals/t8.webp","medals/m9.webp","medals/t9.webp","medals/m10.webp","medals/t10.webp","medals/m11.webp","medals/t11.webp","medals/m12.webp","medals/t12.webp","medals/m13.webp","medals/t13.webp","medals/m14.webp","medals/t14.webp","medals/m15.webp","medals/t15.webp","medal3d.js","vendor/three.module.min.js","vendor/GLTFLoader.js","vendor/BufferGeometryUtils.js","vendor/RoomEnvironment.js","bg/b1.webp","bg/c1.webp","bg/b2.webp","bg/c2.webp","bg/b3.webp","bg/c3.webp","bg/b4.webp","bg/c4.webp","bg/b5.webp","bg/c5.webp","bg/b6.webp","bg/c6.webp","bg/b7.webp","bg/c7.webp","bg/b8.webp","bg/c8.webp","bg/b9.webp","bg/c9.webp","bg/b10.webp","bg/c10.webp","bg/b11.webp","bg/c11.webp","bg/b12.webp","bg/c12.webp","bg/b13.webp","bg/c13.webp","bg/b14.webp","bg/c14.webp"];
/* the licence list comes with the install, or a code that was known at the very first visit would find the units locked at the next
   opening without a connection. Only the list may fail (then the app installs without it); a file of the app that fails stops the install.
   A page of the hosting in the list's place is no list: kept, it would hide the good one of the version before (Codex NEW-10). The list
   is kept with the moment at which it was asked for (x-at), and of two lists the one that was asked for later stays: an answer that comes late does not go over the answer to a
   newer question, here, in the fetch below, and when that one came to a page (Codex NEW-11). A moment that is still to come is none: the clock was put back */
let line9 = Promise.resolve();
const keep9 = (t, at) => line9 = line9.then(async () => { const c = await caches.open(C), x = await c.match('lic.json'), was = x ? +x.headers.get('x-at') || 0 : 0;
  if (was <= at || was > Date.now()) await c.put('lic.json', new Response(t, { headers: { 'content-type': 'application/json', 'x-at': String(at) } })); }).catch(() => {});
/* the text of an answer, told as it comes, so that a slow line that goes on sending is not given up */
const whole = async (x, tell) => { tell(); if (!x.body || !x.body.getReader) return x.text(); const b = x.body.getReader(), d = new TextDecoder(); let t = '';
  for (;;) { const y = await b.read(); tell(); if (y.done) return t + d.decode(); t += d.decode(y.value, { stream: true }); } };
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
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all([c.addAll(CORE.map(f => new Request(f, { cache: 'no-cache' }))).then(() => gold(c)), Promise.race([(at => fetch('lic.json', { cache: 'no-store' }).then(async x => { const t = await x.text(); if (!x.ok) throw new Error('lic'); JSON.parse(t);
  await keep9(t, at); }).catch(() => {}))(Date.now()), new Promise(z => setTimeout(z, 20000))])])).then(() => self.skipWaiting())));
/* the list that a page had read before this worker was in charge (src/shell.html, lend) */
self.addEventListener('message', e => { const d = e.data; if (d && typeof d.lic === 'string') e.waitUntil(keep9(d.lic, +d.at || 0)); });
/* unit-heal (shared/unit-heal, 2026-12-23): a page that was open before this version keeps working with the files it came
   with. The older stores used to be removed at once, and the units of a page still open then met files that were not
   theirs. They go when no older page is open any more: a few seconds after the next opening (two at most are kept).
   Stores are listed in the order they were made, and only those before this version's own are older: the one after it is
   the next version, still coming in, and must not be touched. */
const OLDS = () => caches.keys().then(ks => ks.slice(0, Math.max(0, ks.indexOf(C))).filter(k => k.startsWith('mif-') && k !== C && k !== VOICE && k !== SOLID));
const TIDY = id => Promise.all([OLDS(), self.clients.matchAll({ type: 'window', includeUncontrolled: true })]).then(([ks, ws]) => {
  const n = ws.filter(w => w.url.startsWith(self.registration.scope) && w.id !== id).length, keep = n > (id === undefined ? 1 : 0) ? 2 : 0;
  return Promise.all(ks.slice(0, Math.max(0, ks.length - keep)).map(k => caches.delete(k))); });
/* the licence list is no part of the install: without the older version's copy, a first opening with no connection after
   an update found the units locked */
const CARRY = () => Promise.all([caches.open(C), OLDS()]).then(async ([c, ks]) => { if (await c.match('lic.json')) return;
  for (const k of ks.reverse()) { const x = await (await caches.open(k)).match('lic.json'); if (x) return c.put('lic.json', x); } }).catch(() => {});
self.addEventListener('activate', e => e.waitUntil(CARRY().then(() => TIDY('')).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (GOLD.test(u.pathname) && u.origin === location.origin) return inHead(e, C, u);
  if (u.hostname === SHEET) return inHead(e, FONTS, u);
  if (u.origin === location.origin) {
    if (r.mode === 'navigate') e.waitUntil(new Promise(z => setTimeout(z, 4000)).then(() => TIDY(e.resultingClientId || undefined)));
    if (u.searchParams.has('fresh')) return;   /* the page asks for the site's own copy of a unit */
    /* a unit asked for with no mark (?v=…): the page is of a version before the marks, so its own, older file comes first */
    if (/\/u\d+\.bin$/.test(u.pathname) && !u.search) {
      e.respondWith(OLDS().then(async ks => { for (const k of [...ks, C]) { const x = await (await caches.open(k)).match(r); if (x) return x; } return fetch(r); }));
      return;
    }
    const f = u.pathname.split('/').pop();
    /* the licence list and the one-file app (which carries the list): the newest when there is a connection (so a new
       or cancelled code takes effect). The saved one when there is none, when the server answers with an error, and when it has not
       answered within four seconds (a phone on a network without internet waits for minutes). An answer that comes later is kept for
       the next time */
    if (f === 'lic.json' || f === 'Maths-is-fun.html') {
      const kept = () => caches.open(C).then(c => c.match(r));
      if (f !== 'lic.json') {
        e.respondWith(fetch(r).then(x => { if (x.ok) { const y = x.clone(); caches.open(C).then(c => c.put(r, y)); } return x; }).catch(() => kept().then(x => x || Response.error())));
        return;
      }
      /* the list is taken whole before it is handed on: one that stops half way is no answer, and a page of the hosting in its place is an error, and is not kept.
         The saved one carries a mark, for it may be older than the code; a page that must have the site's own list says so (x-new) and waits for it, until nothing has come for twenty seconds */
      const list = (t, h) => new Response(t, { headers: { 'content-type': 'application/json', ...h } });
      let ring = () => {}; const at = Date.now(), net = fetch(r).then(async x => { const t = await whole(x, () => ring()); if (!x.ok) throw new Error('lic'); JSON.parse(t); return t; });
      const saved = () => kept().then(x => x && x.text()).then(t => t && list(t, { 'x-saved': '1' }));
      /* and when there is no saved one either, the page hears after the twenty seconds that there is no answer (Codex NEW-12) */
      const late = new Promise(z => { let end; const give = (ms, last) => setTimeout(() => saved().catch(() => {}).then(x => (x || last) && z(x)), ms); if (!r.headers.has('x-new')) give(4000); ring = () => { clearTimeout(end); end = give(20000, true); }; ring(); });
      e.waitUntil(net.then(t => keep9(t, at)).catch(() => {}));
      e.respondWith(Promise.race([net.then(t => list(t), saved), late]).then(x => x || Response.error()));
      return;
    }
    /* a unit's recorded voice (v12-ab12cd34.json): not part of the install, kept after the first time it is fetched, in a
       cache of its own so an update of the app does not make every phone download the voices again. A pack's name carries
       the hash of its content: when a unit's pack changes, the older one for that unit is dropped. */
    const vm = f.match(/^v(\d+)-[0-9a-f]{8}\.json$/);
    if (vm) {
      e.respondWith(caches.open(VOICE).then(c => c.match(r).then(x => x || fetch(r).then(y => {
        if (y.ok) { c.put(r, y.clone()); c.keys().then(ks => ks.forEach(k => { const g = new URL(k.url).pathname.split('/').pop(); if (g !== f && g.startsWith('v' + vm[1] + '-')) c.delete(k); })); }
        return y; }))));
      return;
    }
    /* a medal's 3D model (g15-ab12cd34.glb): like the voices, fetched the first time its medal is opened and kept after
       that in a cache of its own; the name carries the hash of the content, so a changed model replaces the older one. */
    const gm = f.match(/^g(\d+)-[0-9a-f]{8}\.glb$/);
    if (gm) {
      e.respondWith(caches.open(SOLID).then(c => c.match(r).then(x => x || fetch(r).then(y => {
        if (y.ok) { c.put(r, y.clone()); c.keys().then(ks => ks.forEach(k => { const g = new URL(k.url).pathname.split('/').pop(); if (g !== f && g.startsWith('g' + gm[1] + '-')) c.delete(k); })); }
        return y; }))));
      return;
    }
    /* the pictures behind a unit's map and inside its stories (bg/m3.webp, bg/s3-2.webp): not part of the install (the
       child may never open that unit); each is kept the first time it is shown, and the slide keeps its plain colours
       until then */
    if (/\/bg\/[ms]\d+(-\d+)?\.webp$/.test(u.pathname)) {
      e.respondWith(caches.open(C).then(c => c.match(r).then(x => x || fetch(r).then(y => { if (y.ok) c.put(r, y.clone()); return y; }))));
      return;
    }
    /* only this app's own cache is searched (never the other app's) */
    e.respondWith(caches.open(C).then(c => c.match(r, { ignoreSearch: true })).then(x => x || fetch(r)));
    return;
  }
  /* the web fonts, kept after the first time they load */
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.open(FONTS).then(c => c.match(r).then(x => x || fetch(r).then(y => { c.put(r, y.clone()); return y; }))));
});
