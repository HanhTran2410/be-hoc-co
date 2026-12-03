// Service worker: cache toàn bộ app để chơi offline (SPEC mục 8).
// Mỗi lần sửa code: tăng VERSION (trùng APP_VERSION trong js/app.js và package.json — có test kiểm tra).
// Thêm/bớt file trong app/ thì cập nhật ASSETS (test sw.test.js sẽ báo nếu thiếu hoặc thừa).
// Mọi đường dẫn đều TƯƠNG ĐỐI để chạy được dưới https://hanhtran2410.github.io/be-hoc-co/.

const VERSION = '0.5.0';
const PREFIX = 'be-hoc-co-';
const CACHE = `${PREFIX}${VERSION}`;
const READY = `__ready-${VERSION}`; // đánh dấu: đã tải xong TẤT CẢ tài nguyên

const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'fonts/nunito-latin-700-normal.woff2',
  'fonts/nunito-latin-800-normal.woff2',
  'fonts/nunito-latin-ext-700-normal.woff2',
  'fonts/nunito-latin-ext-800-normal.woff2',
  'fonts/nunito-vietnamese-700-normal.woff2',
  'fonts/nunito-vietnamese-800-normal.woff2',
  'icons/apple-touch-icon.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'js/app.js',
  'js/board-lessons.js',
  'js/chess-full.js',
  'js/chess-rules.js',
  'js/content.js',
  'js/cu-ai.js',
  'js/game.js',
  'js/play.js',
  'js/sound.js',
  'js/speech.js',
  'js/storage.js',
  'pieces/bB.svg', 'pieces/bK.svg', 'pieces/bN.svg', 'pieces/bP.svg', 'pieces/bQ.svg', 'pieces/bR.svg',
  'pieces/wB.svg', 'pieces/wK.svg', 'pieces/wN.svg', 'pieces/wP.svg', 'pieces/wQ.svg', 'pieces/wR.svg',
  'audio/manifest.json',
  // AUDIO-BEGIN (do scripts/gen-audio tạo, đừng sửa tay)
  // AUDIO-END
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll: lỗi một file là hỏng cả lần cài → lần mở sau tải lại, bản cũ vẫn chạy.
    await cache.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })));
    await cache.put(READY, new Response('ok'));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Chỉ xoá cache CŨ của Bé Học Cờ; không đụng cache của app khác cùng tên miền (kid-english…).
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      return (await cache.match('index.html')) ?? fetch(request);
    }
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      return await fetch(request);
    } catch {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
