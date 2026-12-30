// Service worker: guarda el formulari a la tablet perquè s'obri encara que no hi hagi internet.
// Quan hi ha connexió, agafa la versió nova (si n'hi ha) i la desa per a la propera vegada.
// Si canvieu algun fitxer de la llista, pugeu el número de CACHE.
const CACHE = 'sinapsis-v1';
const FITXERS = ['./', 'index.html', 'textos.json', 'pdf-lib.min.js', 'manifest.json', 'icona-192.png', 'icona-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FITXERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(claus => Promise.all(claus.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  // Només els fitxers del formulari. Els enviaments a Google passen directes.
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const xarxa = await Promise.race([
        fetch(req),
        new Promise((_, ko) => setTimeout(() => ko(new Error('temps')), 4000))
      ]);
      if (xarxa.ok) cache.put(req, xarxa.clone());
      return xarxa;
    } catch (err) {
      return (await cache.match(req, { ignoreSearch: true })) || (await cache.match('index.html')) || Response.error();
    }
  })());
});
