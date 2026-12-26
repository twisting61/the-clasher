/* Keeps a copy of the whole game on the device, so it opens with no internet.
   Change CACHE on every release: that is what makes devices download the new version. */
const CACHE = 'the-clasher-v14';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'lib/three.min.js',
  'js/data.js', 'js/sim.js', 'js/models-data.js', 'js/models.js', 'js/render.js', 'js/film-sound.js', 'js/story.js', 'js/app.js',
  'fonts/fonts.css', 'fonts/teko-500.woff2', 'fonts/teko-600.woff2', 'fonts/teko-700.woff2',
  'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/barlow-700.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/title.jpg'
];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('the-clasher-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
/* Always answer from one complete saved version, so old and new files never mix.
   A new version is downloaded whole, then takes over on the next visit. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(saved => saved || fetch(e.request)));
});
