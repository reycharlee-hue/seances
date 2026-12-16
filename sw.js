// Permet d'ouvrir l'appli sans connexion. Ne met en cache QUE le code de l'appli :
// les données des patients restent chiffrées dans l'appareil et ne passent jamais par ici.
const VERSION = 'seances-v1';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // réseau d'abord (pour recevoir les mises à jour), sinon la copie locale
  e.respondWith(fetch(e.request).then(r => {
    // on ne garde que les fichiers de l'appli (sans paramètres), une seule copie de chacun
    if (r.ok && !new URL(e.request.url).search) { const c = r.clone(); caches.open(VERSION).then(k => k.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
