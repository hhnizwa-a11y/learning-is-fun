/* This app moved to https://apps.nizwadeveloper-store.com/learning-is-fun/science-gov-2/ (2026-12-22). This worker takes the place of the app's
   old one on a device that still has it: it removes the copy of the app the old worker kept (this app's own caches,
   never another app's), then removes itself and opens the page again, so the note about the new address shows instead
   of the kept app. What the page itself saved on the device (the stars, the code) is not touched.
   The page is fetched afresh first (cache: 'reload'), so a copy the browser itself still holds for a few minutes is
   replaced before the page is opened again. */
const P = 's2g-';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { const ks = await caches.keys(); await Promise.all(ks.filter(k => k.startsWith(P)).map(k => caches.delete(k))); } catch (x) {}
  let cs = [];
  try { cs = await self.clients.matchAll({ type: 'window' }); } catch (x) {}
  try { await self.registration.unregister(); } catch (x) {}
  for (const c of cs) {
    try { await fetch(c.url, { cache: 'reload' }); } catch (x) {}
    try { await c.navigate(c.url); } catch (x) {}
  }
})()));
