/* Hello OS 0.1 Preview — service worker (network-first, same-origin cache only) */
const CACHE = 'hello-os-v1';
const CORE = [
  './', './index.html', './css/os.css', './js/os.js', './manifest.webmanifest',
  './fonts/Pretendard-Regular.woff2', './fonts/Pretendard-Medium.woff2',
  './fonts/Pretendard-SemiBold.woff2', './fonts/Pretendard-Bold.woff2',
  './assets/favicon.svg', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-maskable-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))
    )
  );
});
