// 한 번 열면 인터넷 없이도 놀 수 있게 파일을 저장해 둬요.
// 파일을 고치면 VERSION 숫자를 올려 주세요.
const VERSION = 'v12.0.0';
const CACHE = `ayoung-play-${VERSION}`;
const FILES = [
  './',
  'index.html',
  'css/style.css',
  'css/play.css',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
  'js/art.js',
  'js/play.js',
  'js/activities/worlds.js',
  'js/app.js',
  'js/activities/princess.js',
  'js/activities/royal-art.js',
  'js/activities/royal-motion.js',
  'royal/cover0.webp',
  'royal/dress0.webp',
  'royal/dress1.webp',
  'royal/dress2.webp',
  'royal/dress3.webp',
  'royal/face.webp',
  'royal/locks.webp',
  'royal/openface.webp',
  'royal/wig4.webp',
  'royal/curl.webp',
  'royal/room0.webp',
  'royal/room1.webp',
  'royal/room2.webp',
  'royal/room3.webp',
  'royal/shoe0.webp',
  'royal/shoe1.webp',
  'royal/shoe2.webp',
  'royal/skirt0.webp',
  'royal/skirt1.webp',
  'royal/skirt2.webp',
  'royal/tool0.webp',
  'royal/tool1.webp',
  'royal/tool10.webp',
  'royal/tool11.webp',
  'royal/tool12.webp',
  'royal/tool13.webp',
  'royal/tool14.webp',
  'royal/tool15.webp',
  'royal/tool2.webp',
  'royal/tool3.webp',
  'royal/tool4.webp',
  'royal/tool5.webp',
  'royal/tool6.webp',
  'royal/tool7.webp',
  'royal/tool8.webp',
  'royal/tool9.webp',
  'royal/top0.webp',
  'royal/top1.webp',
  'royal/top2.webp',
  'royal/wig0.webp',
  'royal/wig1.webp',
  'royal/wig2.webp',
  'royal/wig3.webp',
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
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k.startsWith('ayoung-play-') && k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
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
