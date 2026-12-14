// Service worker: shell di-cache, file .txt memakai network-first
// agar revisi prompt langsung terbaca, dan tetap jalan saat offline.
const VERSION = 'v3';
const CACHE = 'narasi-' + VERSION;
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png',
  './aturan_narasi.txt', './hook.txt', './ajakan_check_out.txt', './ajakan_follow.txt',
  './contoh_narasi.txt', './aset_visual.txt', './instruksi_prioritas.txt', './modul.txt',
  './struktur.txt', './struktur_kelebihan_kekurangan.txt', './struktur_mengenalkan_hp.txt',
  './struktur_rekomendasi.txt', './struktur_upgrade_hp.txt', './struktur_versus.txt'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.allSettled(SHELL.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('narasi-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Network-first: .txt dan halaman utama (selalu coba versi terbaru, cadangan dari cache)
  const fresh = url.pathname.endsWith('.txt') || req.mode === 'navigate' || url.pathname.endsWith('.html');
  if (fresh) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first untuk ikon dan manifest
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
