// Service worker: cache toàn bộ app để chơi offline (SPEC mục 8).
// Bản mới tải xong thì chờ; app nhắn SKIP_WAITING (nút "Cập nhật ngay" hoặc lần mở app sau) mới áp dụng.
// Mỗi lần sửa code: tăng VERSION (trùng APP_VERSION trong js/app.js và package.json — có test kiểm tra).
// Thêm/bớt file trong app/ thì cập nhật ASSETS (test sw.test.js sẽ báo nếu thiếu hoặc thừa).
// Mọi đường dẫn đều TƯƠNG ĐỐI để chạy được dưới https://hanhtran2410.github.io/be-hoc-co/.

const VERSION = '0.11.0';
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
  'js/rubik/rubik-content.js',
  'js/rubik/rubik-lessons.js',
  'js/rubik/rubik-model.js',
  'js/rubik/rubik-paint.js',
  'js/rubik/rubik-solver.js',
  'js/rubik/rubik-steps.js',
  'js/rubik/rubik-view.js',
  'js/sound.js',
  'js/speech.js',
  'js/storage.js',
  'pieces/bB.svg', 'pieces/bK.svg', 'pieces/bN.svg', 'pieces/bP.svg', 'pieces/bQ.svg', 'pieces/bR.svg',
  'pieces/wB.svg', 'pieces/wK.svg', 'pieces/wN.svg', 'pieces/wP.svg', 'pieces/wQ.svg', 'pieces/wR.svg',
  'audio/manifest.json',
  'js/notices.js',
  // AUDIO-BEGIN (do scripts/gen-audio tạo, đừng sửa tay)
  'audio/bishop-howTo.mp3',
  'audio/bishop-intro-1.mp3',
  'audio/bishop-intro-2.mp3',
  'audio/bishop-intro-3.mp3',
  'audio/bishop-level-1.mp3',
  'audio/bishop-level-2.mp3',
  'audio/bishop-level-3.mp3',
  'audio/board-done-1.mp3',
  'audio/board-hint-1.mp3',
  'audio/board-hint-2.mp3',
  'audio/board-level-1.mp3',
  'audio/board-level-2.mp3',
  'audio/board-tapPiece.mp3',
  'audio/common-allDone.mp3',
  'audio/common-capture.mp3',
  'audio/common-challenge.mp3',
  'audio/common-choosePiece.mp3',
  'audio/common-comingSoon.mp3',
  'audio/common-danger.mp3',
  'audio/common-friend.mp3',
  'audio/common-hintDots.mp3',
  'audio/common-idle.mp3',
  'audio/common-lessonDone.mp3',
  'audio/common-levelDone.mp3',
  'audio/common-lookHint.mp3',
  'audio/common-nextPiece.mp3',
  'audio/common-pieceDone.mp3',
  'audio/common-promote.mp3',
  'audio/common-restart.mp3',
  'audio/common-soundOn.mp3',
  'audio/common-stuck.mp3',
  'audio/common-tryOther.mp3',
  'audio/common-welcome.mp3',
  'audio/king-howTo.mp3',
  'audio/king-intro-1.mp3',
  'audio/king-intro-2.mp3',
  'audio/king-intro-3.mp3',
  'audio/king-level-1.mp3',
  'audio/king-level-2.mp3',
  'audio/king-level-3.mp3',
  'audio/knight-howTo.mp3',
  'audio/knight-intro-1.mp3',
  'audio/knight-intro-2.mp3',
  'audio/knight-intro-3.mp3',
  'audio/knight-level-1.mp3',
  'audio/knight-level-2.mp3',
  'audio/knight-level-3.mp3',
  'audio/name-bB.mp3',
  'audio/name-bK.mp3',
  'audio/name-bN.mp3',
  'audio/name-bP.mp3',
  'audio/name-bQ.mp3',
  'audio/name-bR.mp3',
  'audio/name-wB.mp3',
  'audio/name-wK.mp3',
  'audio/name-wN.mp3',
  'audio/name-wP.mp3',
  'audio/name-wQ.mp3',
  'audio/name-wR.mp3',
  'audio/pawn-howTo.mp3',
  'audio/pawn-intro-1.mp3',
  'audio/pawn-intro-2.mp3',
  'audio/pawn-intro-3.mp3',
  'audio/pawn-intro-4.mp3',
  'audio/pawn-level-1.mp3',
  'audio/pawn-level-2.mp3',
  'audio/pawn-level-3.mp3',
  'audio/pawn-level-4.mp3',
  'audio/play-cantGo.mp3',
  'audio/play-check.mp3',
  'audio/play-chooseLevel.mp3',
  'audio/play-cuCapture.mp3',
  'audio/play-draw.mp3',
  'audio/play-hint.mp3',
  'audio/play-learnFirst.mp3',
  'audio/play-levelEasy.mp3',
  'audio/play-levelMedium.mp3',
  'audio/play-lose.mp3',
  'audio/play-noMove.mp3',
  'audio/play-pickPiece.mp3',
  'audio/play-promoteAsk.mp3',
  'audio/play-resume.mp3',
  'audio/play-start.mp3',
  'audio/play-undo.mp3',
  'audio/play-win.mp3',
  'audio/play-youCheck.mp3',
  'audio/praise-1.mp3',
  'audio/praise-2.mp3',
  'audio/praise-3.mp3',
  'audio/praise-4.mp3',
  'audio/praise-5.mp3',
  'audio/queen-howTo.mp3',
  'audio/queen-intro-1.mp3',
  'audio/queen-intro-2.mp3',
  'audio/queen-intro-3.mp3',
  'audio/queen-level-1.mp3',
  'audio/queen-level-2.mp3',
  'audio/rook-howTo.mp3',
  'audio/rook-intro-1.mp3',
  'audio/rook-intro-2.mp3',
  'audio/rook-intro-3.mp3',
  'audio/rook-intro-4.mp3',
  'audio/rook-level-1.mp3',
  'audio/rook-level-2.mp3',
  'audio/rook-level-3.mp3',
  'audio/rook-level-4.mp3',
  'audio/rubik-allDone.mp3',
  'audio/rubik-ask-B.mp3',
  'audio/rubik-ask-G.mp3',
  'audio/rubik-ask-O.mp3',
  'audio/rubik-ask-R.mp3',
  'audio/rubik-ask-W.mp3',
  'audio/rubik-ask-Y.mp3',
  'audio/rubik-cellIs-B.mp3',
  'audio/rubik-cellIs-G.mp3',
  'audio/rubik-cellIs-O.mp3',
  'audio/rubik-cellIs-R.mp3',
  'audio/rubik-cellIs-W.mp3',
  'audio/rubik-cellIs-Y.mp3',
  'audio/rubik-centerHint.mp3',
  'audio/rubik-centers-2.mp3',
  'audio/rubik-centers-rule.mp3',
  'audio/rubik-centers-watch.mp3',
  'audio/rubik-chooseLesson.mp3',
  'audio/rubik-color-B.mp3',
  'audio/rubik-color-G.mp3',
  'audio/rubik-color-O.mp3',
  'audio/rubik-color-R.mp3',
  'audio/rubik-color-W.mp3',
  'audio/rubik-color-Y.mp3',
  'audio/rubik-colors-1.mp3',
  'audio/rubik-colors-2.mp3',
  'audio/rubik-fewest.mp3',
  'audio/rubik-find-B.mp3',
  'audio/rubik-find-G.mp3',
  'audio/rubik-find-O.mp3',
  'audio/rubik-find-R.mp3',
  'audio/rubik-find-W.mp3',
  'audio/rubik-find-Y.mp3',
  'audio/rubik-hidden.mp3',
  'audio/rubik-idle.mp3',
  'audio/rubik-likePic.mp3',
  'audio/rubik-move-F.mp3',
  'audio/rubik-move-Fi.mp3',
  'audio/rubik-move-L.mp3',
  'audio/rubik-move-Li.mp3',
  'audio/rubik-move-R.mp3',
  'audio/rubik-move-Ri.mp3',
  'audio/rubik-move-U.mp3',
  'audio/rubik-move-Ui.mp3',
  'audio/rubik-move-y.mp3',
  'audio/rubik-move-yi.mp3',
  'audio/rubik-notLikePic.mp3',
  'audio/rubik-oppRule.mp3',
  'audio/rubik-opposite-1.mp3',
  'audio/rubik-opposite-2.mp3',
  'audio/rubik-paint-1.mp3',
  'audio/rubik-paint-2.mp3',
  'audio/rubik-paint-3.mp3',
  'audio/rubik-paint-4.mp3',
  'audio/rubik-paint-5.mp3',
  'audio/rubik-paint-6.mp3',
  'audio/rubik-pair-GB.mp3',
  'audio/rubik-pair-RO.mp3',
  'audio/rubik-pair-WY.mp3',
  'audio/rubik-petal-wrong.mp3',
  'audio/rubik-pickColor.mp3',
  'audio/rubik-solved.mp3',
  'audio/rubik-step-again.mp3',
  'audio/rubik-step-goal-cross.mp3',
  'audio/rubik-step-goal-daisy.mp3',
  'audio/rubik-step-goal-layer1.mp3',
  'audio/rubik-step-idle.mp3',
  'audio/rubik-step-more.mp3',
  'audio/rubik-step-tryAgain.mp3',
  'audio/rubik-step-tryCard.mp3',
  'audio/rubik-t1-1.mp3',
  'audio/rubik-t1-corner.mp3',
  'audio/rubik-t1-cornerDo.mp3',
  'audio/rubik-t1-cornerSelf.mp3',
  'audio/rubik-t1-cross.mp3',
  'audio/rubik-t1-crossDo.mp3',
  'audio/rubik-t1-learnR5.mp3',
  'audio/rubik-t1-petal1.mp3',
  'audio/rubik-t1-petal2.mp3',
  'audio/rubik-t1-petal3.mp3',
  'audio/rubik-tapCenter-F.mp3',
  'audio/rubik-tapCenter-R.mp3',
  'audio/rubik-tapCenter-U.mp3',
  'audio/rubik-tooMixed.mp3',
  'audio/rubik-turnBack.mp3',
  'audio/rubik-turns-1.mp3',
  'audio/rubik-turns-2.mp3',
  'audio/rubik-turns-3.mp3',
  'audio/rubik-turns-4.mp3',
  'audio/rubik-turns-5.mp3',
  'audio/rubik-undoTip.mp3',
  'audio/rubik-useArrows.mp3',
  'audio/rubik-watch.mp3',
  'audio/rubik-whichColor.mp3',
  'audio/rubik-yourTurn.mp3',
  'audio/setup-ask-B.mp3',
  'audio/setup-ask-K.mp3',
  'audio/setup-ask-N.mp3',
  'audio/setup-ask-P.mp3',
  'audio/setup-ask-Q.mp3',
  'audio/setup-ask-R.mp3',
  'audio/setup-done.mp3',
  'audio/setup-hint-B.mp3',
  'audio/setup-hint-K.mp3',
  'audio/setup-hint-N.mp3',
  'audio/setup-hint-P.mp3',
  'audio/setup-hint-Q.mp3',
  'audio/setup-hint-R.mp3',
  'audio/setup-level-1.mp3',
  // AUDIO-END
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll: lỗi một file là hỏng cả lần cài → lần mở sau tải lại, bản cũ vẫn chạy.
    await cache.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })));
    await cache.put(READY, new Response('ok'));
    // Không skipWaiting ngay: không đổi phiên bản khi bé đang học dở (giống kid-english).
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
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
  // Kiểm tra bản mới (notices.js tải sw.js?v=…): luôn đi thẳng ra mạng, không lấy bản trong cache.
  if (url.pathname.endsWith('/sw.js')) return;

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
