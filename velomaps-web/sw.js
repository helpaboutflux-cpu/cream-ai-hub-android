/* Velo Maps service worker — app shell cache only.
   Map tiles, search and routing always go to the network. */
const VERSION = 'velomaps-v33';
const SHELL = [
  './',
  'index.html',
  'css/app.css?v=33',
  'js/util.js?v=33',
  'js/icons.js?v=33',
  'js/alerts.js?v=33',
  'js/velo-ui.js?v=33',
  'js/store.js?v=33',
  'js/api.js?v=33',
  'js/sync.js?v=33',
  'js/geo.js?v=33',
  'js/photo.js?v=33',
  'js/map-osm.js?v=33',
  'js/engine-kakao.js?v=33',
  'js/app.js?v=33',
  'vendor/maplibre-gl.js',
  'vendor/maplibre-gl.css',
  'fonts/Pretendard-Regular.woff2',
  'fonts/Pretendard-Medium.woff2',
  'fonts/Pretendard-SemiBold.woff2',
  'fonts/Pretendard-Bold.woff2',
  'assets/logo.svg',
  'assets/app-icon.svg',
  'assets/icon-192.png',
  'assets/icon-512.png',
  'manifest.webmanifest?v=33'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // navigations: network first, fall back to cached shell
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }

  // static assets: cache first
  if (/\.(css|js|png|svg|webmanifest|woff2?)$/.test(url.pathname)) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); }
        return res;
      }))
    );
  }
});
