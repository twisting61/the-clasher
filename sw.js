/* Keeps a copy of the whole game on the device, so it opens with no internet.
   When the device is online, each file is refreshed quietly for the next visit. */
const CACHE = 'the-clasher-v10';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'lib/three.min.js',
  'js/data.js', 'js/sim.js', 'js/models-data.js', 'js/models.js', 'js/render.js', 'js/story.js', 'js/app.js',
  'fonts/fonts.css', 'fonts/teko-500.woff2', 'fonts/teko-600.woff2', 'fonts/teko-700.woff2',
  'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2',
  'icons/icon-192.png', 'icons/icon-512.png'
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('the-clasher-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const saved = await c.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  }));
});
