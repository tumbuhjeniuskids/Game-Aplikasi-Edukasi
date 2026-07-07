/* Service Worker - Game Edukasi Tumbuh Jenius Kids */
const CACHE = 'tjk-games-v9';
const ASET = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png'
];

/* Pasang: simpan semua aset ke cache agar bisa offline */
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASET)));
  self.skipWaiting();
});

/* Aktif: hapus cache versi lama */
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

/* Ambil: cache dulu, jaringan sebagai cadangan (game tetap jalan tanpa internet) */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(res =>
      res || fetch(e.request).then(jaringan => {
        const salinan = jaringan.clone();
        caches.open(CACHE).then(c => c.put(e.request, salinan));
        return jaringan;
      }).catch(() => caches.match('./index.html'))
    )
  );
});
