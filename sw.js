// 한 번 열면 인터넷 없이도 놀 수 있게 파일을 저장해 둬요.
// 파일을 고치면 VERSION 숫자를 올려 주세요.
const VERSION = 'v3';
const CACHE = `ayoung-play-${VERSION}`;
const FILES = [
  './',
  'index.html',
  'css/style.css',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'js/app.js',
  'js/config.js',
  'js/speech.js',
  'js/sfx.js',
  'js/stats.js',
  'js/ui.js',
  'js/activities/coloring.js',
  'js/activities/cake.js',
  'js/activities/puppy.js',
  'js/activities/salon.js',
  'js/activities/salon/character.js',
  'js/activities/salon/scenes.js',
  'js/activities/salon/icons.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// 인터넷이 되면 새 파일, 안 되면 저장해 둔 파일
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});
