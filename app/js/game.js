// Bàn cờ 8x8 + trò "Lấy ngôi sao" (SPEC mục 5): sao, ăn quân, gợi ý tăng dần, khoá khi bé chạm loạn.

import { name, initialState, getLegalMoves, applyMove, isDangerSquare, isFriendSquare, solve, sq } from './chess-rules.js';
import { PRAISE } from './content.js';

export const STAR_SVG = `<svg class="star" viewBox="0 0 100 100" aria-hidden="true">
  <path d="M50,7 L62,36 L94,38 L69,58 L77,90 L50,72 L23,90 L31,58 L6,38 L38,36 Z" fill="#ffc93c" stroke="#e08e00" stroke-width="5" stroke-linejoin="round"/>
  <path d="M38,44 C40,40 43,38 47,37" fill="none" stroke="#fff6c7" stroke-width="5" stroke-linecap="round"/></svg>`;

export const pieceImg = (color, piece, cls = 'pc') =>
  `<img class="${cls}" src="pieces/${color}${piece}.svg" alt="" draggable="false">`;

// Thời gian (ms). Nhỏ để bé không phải chờ; khoá bàn trong lúc chạy để không nhận chạm nhầm (AC10).
export const T = { move: 320, win: 700, promote: 1400, stuck: 2600, flash: 2400, idle: 15000 };

/** Vẽ bàn cờ vào `el`. opts: { dots: Set, flash, pop, danger, promo } (ô cần tô / chạy hoạt ảnh) */
export function drawBoard(el, s, opts = {}) {
  const { dots = new Set(), flash = null, pop = null, danger = null, promo = null } = opts;
  let h = '';
  for (let r = 7; r >= 0; r--) {
    for (let f = 0; f < 8; f++) {
      const i = r * 8 + f;
      const cls = ['sq', (f + r) % 2 ? 'l' : 'd'];
      const enemy = s.enemies.get(i);
      const star = s.stars.has(i);
      if (dots.has(i)) cls.push(enemy ? 'eat' : star ? 'ring' : 'dot');
      if (i === s.pos) cls.push('me');
      if (i === flash) cls.push('flash');
      if (i === pop) cls.push('pop');
      if (i === danger) cls.push('danger');
      if (i === promo) cls.push('promote');
      let inner = '';
      if (f === 0) inner += `<span class="coord r">${r + 1}</span>`;
      if (r === 0) inner += `<span class="coord f">${'abcdefgh'[f]}</span>`;
      if (star) inner += STAR_SVG;
      if (enemy) inner += pieceImg('b', enemy);
      const friend = s.friends?.get(i);
      if (friend) inner += pieceImg('w', friend, 'pc friend');
      if (i === s.pos) inner += pieceImg('w', s.piece);
      h += `<button type="button" class="${cls.join(' ')}" data-sq="${name(i)}" aria-label="${name(i)}">${inner}</button>`;
    }
  }
  el.innerHTML = h;
}

/** Bàn cờ mẫu ở màn giới thiệu: quân ở giữa bàn + chấm xanh các ô đi được. */
export function renderDemo(el, lesson) {
  const demo = {
    R: { start: 'd4' }, B: { start: 'd4' }, Q: { start: 'd4' }, N: { start: 'd4' },
    K: { start: 'd4', enemies: { f6: 'P' } },
    P: { start: 'd2', enemies: { e3: 'P' } },
  }[lesson.piece];
  const s = initialState({ piece: lesson.piece, stars: [], ...demo });
  el.classList.add('board', 'demo');
  drawBoard(el, s, { dots: new Set(getLegalMoves(s)) });
}

/**
 * Một màn chơi. ctx: { lesson, level, speech, sound, hud (phần tử hiện số sao), onWin() }
 * Trả về { hint(), restart(), destroy() }.
 */
export function createLevel(root, ctx) {
  const { lesson, level, speech, sound, hud } = ctx;
  root.innerHTML = '<div class="board" id="board" data-level-state="playing"></div>';
  const board = root.querySelector('#board');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const clearAll = () => { timers.forEach(clearTimeout); timers.clear(); };

  let s, wrong, forceDots, flash, pop, danger, promo, locked, done, idleT;

  function reset() {
    clearAll();
    s = initialState({ ...level, piece: lesson.piece });
    wrong = 0; forceDots = false; flash = null; pop = null; danger = null; promo = null; locked = false; done = false;
    draw();
    armIdle();
  }

  const showDots = () => !level.challenge || wrong >= 2 || forceDots;

  function draw() {
    drawBoard(board, s, { dots: showDots() ? new Set(getLegalMoves(s)) : new Set(), flash, pop, danger, promo });
    board.dataset.levelState = done ? 'won' : locked ? 'busy' : 'playing';
    board.dataset.wrong = String(wrong);
    board.dataset.piece = s.piece;
    const left = s.stars.size;
    hud.innerHTML = `<span class="chip" data-stars-left="${left}">${STAR_SVG}<b>${left}</b></span>` +
      (level.challenge ? '<span class="chip challenge">🏆 Thử thách</span>' : '');
  }

  function armIdle() {
    if (idleT) { clearTimeout(idleT); timers.delete(idleT); }
    // Nhắc đúng 1 lần mỗi lần bé ngồi im (SPEC: "Cú nhắc nhẹ"), không lặp mãi; lần chạm sau mới hẹn lại.
    idleT = later(() => { idleT = null; if (!done && !locked && !document.hidden) speech.say('common.idle'); }, T.idle);
  }

  function showHintSquare() {
    const path = solve(s);
    if (!path?.length) return;
    flash = path[0];
    forceDots = true;
    draw();
    later(() => { flash = null; draw(); }, T.flash);
  }

  function lock(ms, then) {
    locked = true;
    draw();
    later(() => { locked = false; then?.(); draw(); }, ms);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || locked || done) return;
    armIdle();
    const to = sq(cell.dataset.sq);

    if (to === s.pos) { sound.click(); speech.say(`${lesson.id}.howTo`); return; }

    if (!getLegalMoves(s).includes(to)) {
      wrong++;
      sound.soft();
      if (isFriendSquare(s, to)) {
        // Quân bạn (quân trắng đứng yên): không ăn, không đi qua (SPEC v0.4 mục 5.1).
        speech.say('common.friend');
        if (wrong >= 2) forceDots = true;
        draw();
        board.querySelector(`.sq[data-sq=${name(to)}] img.friend`)?.classList.add('wiggle');
        return;
      }
      if (isDangerSquare(s, to)) {
        danger = to;
        later(() => { danger = null; draw(); }, 1200);
        speech.say('common.danger');
        if (wrong >= 2) forceDots = true;
        draw();
        return;
      }
      if (wrong === 1) speech.say('common.tryOther');
      else if (wrong === 2) speech.say([`${lesson.id}.howTo`, 'common.hintDots']);
      else { speech.say('common.lookHint'); showHintSquare(); return; }
      draw();
      board.querySelector('.me img.pc')?.classList.add('wiggle');
      return;
    }

    // Nước đi đúng luật
    const r = applyMove(s, to);
    s = r.state;
    wrong = 0; flash = null; pop = to; danger = null;
    if (r.captured) sound.capture();
    if (r.gotStar) sound.star();
    if (!r.captured && !r.gotStar) sound.move();

    if (s.stars.size === 0) {
      done = true;
      if (r.promoted) { promo = to; sound.magic(); speech.say('common.promote'); }
      draw();
      later(() => ctx.onWin(), r.promoted ? T.promote : T.win);
      return;
    }
    if (r.promoted) {
      // SPEC 5.4: đổi ngay thành Hậu + lấp lánh; khoá bàn trong lúc chạy hoạt ảnh.
      sound.magic();
      speech.say('common.promote');
      promo = to;
      lock(T.promote, () => { promo = null; pop = null; });
      return;
    }
    if (r.captured) speech.say('common.capture');
    else if (r.gotStar) speech.say(PRAISE[Math.floor(Math.random() * PRAISE.length)]);

    if (solve(s) === null) {
      // Kẹt (VD Tốt đi quá sao và không lên được hàng 8): Cú cho chơi lại.
      locked = true;
      draw();
      speech.say('common.stuck');
      later(reset, T.stuck);
      return;
    }
    lock(T.move, () => { pop = null; });
  });

  reset();
  speech.say(level.say ? (level.challenge ? ['common.challenge', level.say] : level.say) : (level.challenge ? 'common.challenge' : `${lesson.id}.howTo`));

  return {
    hint() { if (done || locked) return; speech.say('common.lookHint'); showHintSquare(); armIdle(); },
    restart() { if (done) return; reset(); speech.say('common.restart'); },
    destroy() { clearAll(); done = true; },
  };
}
