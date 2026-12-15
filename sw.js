// Service worker : garde l'appli et les chapitres sur l'appareil pour le hors ligne.
// Change VERSION à chaque mise en ligne pour que les appareils récupèrent la nouvelle version.
const VERSION = 'v3';
const CACHE = `elec-${VERSION}`;
const BASE = [
  './', 'index.html', 'styles.css', 'app.js', 'activites.js', 'activite3d.js',
  'vendor/three.module.min.js', 'vendor/OrbitControls.js', 'manifest.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'data/chapitres.json'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(BASE);
    // Pré-charge tous les chapitres disponibles pour qu'ils marchent hors ligne.
    try {
      const prog = await (await fetch('data/chapitres.json')).json();
      const ids = prog.parties.flatMap(p => p.chapitres.filter(x => x.dispo).map(x => `data/chapitres/${x.id}.json`));
      await c.addAll(ids);
    } catch {}
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    self.clients.claim();
  })());
});

// Réseau d'abord (pour avoir le contenu à jour), cache si hors ligne.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request);
      if (r.ok) (await caches.open(CACHE)).put(e.request, r.clone());
      return r;
    } catch {
      return (await caches.match(e.request, { ignoreSearch: true })) || caches.match('index.html');
    }
  })());
});
