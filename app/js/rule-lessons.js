// Màn "thế cờ" của bài Luật đặc biệt (SPEC-luat-2nguoi 2.2): bày sẵn thế cờ (FEN), dùng bộ luật đầy đủ,
// bé (trắng) đi một nước. Đúng mục tiêu → thắng màn; nước hợp lệ nhưng chưa đúng → quân đi rồi tự lùi lại,
// gợi ý tăng dần (lần 1 câu của màn, lần 2 câu rõ hơn, lần 3 nhấp nháy quân + ô đúng).
// Cùng giao diện với createLevel: trả về { hint(), restart(), destroy() }.

import { fromFEN, toFEN, legalMoves, makeMove, gameStatus, sqName, sqOf, isAttacked } from './chess-full.js';
import { boardHtml, sqIndex } from './board-view.js';
import { pieceImg } from './game.js';
import { REVIEW_NAME } from './rule-content.js';

export const RULE_T = { back: 1100, stale: 2200, pre: 900, done: 900, longDone: 5000, flash: 2600 };

export const uci = (m) => sqName(m.from) + sqName(m.to) + (m.promotion ?? '');

/** Nước m (của bên đang đi trong pos) có đạt mục tiêu không — dùng cho test L2 (so với danh sách `win`). */
export function goalMet(pos, m, goal) {
  const st = gameStatus(makeMove(pos, m));
  switch (goal) {
    case 'check': return st.check;
    case 'mate': return st.result === 'checkmate';
    case 'escape': return gameStatus(pos).check; // đang bị chiếu: mọi nước hợp lệ đều cứu Vua
    case 'castleK': return m.castle === 'K';
    case 'castleQ': return m.castle === 'Q';
    case 'ep': return m.ep;
    default: return false;
  }
}

/** Thế cờ bắt đầu màn (sau nước của Cú nếu có `pre`). */
export function startOf(level) {
  let p = fromFEN(level.fen);
  if (level.pre) p = makeMove(p, legalMoves(p).find((m) => uci(m) === level.pre));
  return p;
}

/** Bàn thu nhỏ nằm trong một nút: đổi ô <button> thành <span> (không lồng nút trong nút). */
const staticBoard = (html) => html.replaceAll('<button type="button"', '<span').replaceAll('</button>', '</span>');

/**
 * Đường nhập thành (SPEC-luat-2nguoi 2.3): với mỗi phía Trắng còn quyền nhập thành, 3 ô Vua đứng / đi qua / đến
 * → 'path-ok' (an toàn) hoặc 'path-bad' (quân đen đang tấn công).
 */
export function castleMarks(pos) {
  const marks = {};
  for (const [right, path] of [['K', ['e1', 'f1', 'g1']], ['Q', ['e1', 'd1', 'c1']]]) {
    if (!pos.castling.includes(right)) continue;
    for (const n of path) {
      const bad = isAttacked(pos, sqOf(n), 'b');
      if (bad || marks[n] !== 'path-bad') marks[n] = bad ? 'path-bad' : 'path-ok';
    }
  }
  return marks;
}

/** Hết nước (bẫy hoà): Vua đen nhấp nháy, các ô quanh Vua đen có dấu ✕ (không đi được). */
export function stalemateMarks(p) {
  const k = p.board.indexOf('bK');
  const marks = { [sqName(k)]: 'flash' };
  for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) {
    const r = Math.floor(k / 8) + dr, c = (k % 8) + df;
    if ((dr || df) && r >= 0 && r < 8 && c >= 0 && c < 8 && !p.board[r * 8 + c]) marks[sqName(r * 8 + c)] = 'nogo';
  }
  return marks;
}

export function createRuleLevel(root, ctx) {
  const { lesson, level, speech, sound, hud } = ctx;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };
  const clear = () => { timers.forEach(clearTimeout); timers.clear(); };
  let pos, shown, selected, last, flash, wrong, busy, done, seen, dead = false, ghost = null, extra = null;

  const intro = () => (ctx.learnFirst ? ['rule.learnFirst', level.say] : level.say);

  // ---------- Màn ôn: 3 thẻ ----------
  if (level.review) {
    root.innerHTML = `<div class="rule-review" id="board" data-level-state="playing">${level.review.map((c) => {
      const src = lesson.levels[c.from];
      const p = fromFEN(src.fen);
      const m = legalMoves(p).find((x) => uci(x) === src.win[0]);
      return `<button type="button" class="rule-card" data-key="${c.key}">
        <span class="board mini" aria-hidden="true">${staticBoard(boardHtml(p, { last: { from: m.from, to: m.to }, marks: src.mark }))}</span>
        <span class="rule-card-name">${REVIEW_NAME[c.key]}</span></button>`;
    }).join('')}</div>`;
    const wrap = root.querySelector('#board');
    seen = new Set(); done = false;
    hud.innerHTML = '';
    wrap.addEventListener('click', (e) => {
      const card = e.target.closest('.rule-card');
      if (!card || done) return;
      sound.click();
      seen.add(card.dataset.key);
      card.classList.add('seen');
      card.classList.remove('flash');
      if (seen.size === level.review.length) { done = true; wrap.dataset.levelState = 'won'; return complete(); }
      speech.say(`rule.review.${card.dataset.key}`);
    });
    speech.say(intro());
    return {
      hint() {
        if (done) return;
        const c = level.review.find((x) => !seen.has(x.key));
        wrap.querySelector(`.rule-card[data-key=${c.key}]`)?.classList.add('flash');
        speech.say(level.hint);
      },
      restart() { if (done) return; seen.clear(); wrap.querySelectorAll('.rule-card').forEach((c) => c.classList.remove('seen', 'flash')); speech.say(intro()); },
      destroy() { clear(); done = true; dead = true; },
    };
  }

  // ---------- Màn có bàn cờ ----------
  root.innerHTML = '<div class="board play rule" id="board" data-level-state="playing"></div>';
  const board = root.querySelector('#board');

  function draw() {
    const kingPicked = level.castlePath && selected != null && pos.board[selected] === 'wK' && shown === pos;
    // Dấu của màn (quân đang chiếu, mũi tên qua đường…) chỉ hiện khi bàn đang ở thế bé cần đi.
    const base = shown === pos && !done ? level.mark : level.mark && !level.pre ? level.mark : null;
    const marks = { ...(kingPicked ? castleMarks(pos) : {}), ...base, ...extra };
    board.innerHTML = boardHtml(shown, { selected, last, flash, marks });
    // Quân bị ăn qua đường: vẽ mờ dần ở ô cũ của nó (không phải ô Tốt trắng đến).
    if (ghost) board.querySelector(`.sq[data-sq=${ghost.sq}]`)?.insertAdjacentHTML('beforeend', pieceImg(ghost.piece[0], ghost.piece[1], 'pc ghost'));
    board.dataset.levelState = done ? 'won' : busy ? 'busy' : 'playing';
    board.dataset.wrong = String(wrong);
    board.dataset.fen = toFEN(shown);
    hud.innerHTML = '';
  }

  function reset() {
    clear();
    pos = startOf(level);
    shown = pos;
    selected = null; flash = null; wrong = 0; busy = false; done = false; ghost = null; extra = null; last = null;
    if (level.pre) {
      // Nước của Cú trước: bày thế cũ, một lúc sau Tốt đen đi 2 ô rồi mới tới lượt bé.
      const before = fromFEN(level.fen);
      const m = legalMoves(before).find((x) => uci(x) === level.pre);
      shown = before; busy = true;
      draw();
      later(() => { shown = pos; busy = false; last = { from: m.from, to: m.to }; sound.move(); draw(); }, RULE_T.pre);
      return;
    }
    draw();
  }

  const winMove = () => legalMoves(pos).find((m) => level.win.includes(uci(m)));

  function showHint() {
    const m = winMove();
    flash = { from: m.from, to: m.to };
    selected = null;
    draw();
    later(() => { flash = null; if (!done) draw(); }, RULE_T.flash);
  }

  function finish() {
    done = true;
    board.dataset.levelState = 'won';
    complete();
  }

  function complete() {
    sound.star();
    const said = speech.say(level.done);
    if (level.long) {
      // Câu dài (bài học chính của màn): chờ Cú nói xong (tối đa vài giây) rồi mới sang màn thắng.
      let gone = false;
      const go = () => { if (!gone && !dead) { gone = true; ctx.onWin(); } };
      Promise.resolve(said).then(() => later(go, 300));
      later(go, RULE_T.longDone);
    } else later(() => ctx.onWin(), RULE_T.done);
  }

  function tryMove(m) {
    const after = makeMove(pos, m);
    shown = after;
    last = { from: m.from, to: m.to };
    selected = null;
    if (m.captured || m.ep) sound.capture(); else sound.move();
    if (m.ep) { const s2 = m.to + (pos.turn === 'w' ? -8 : 8); ghost = { sq: sqName(s2), piece: pos.board[s2] }; }
    if (level.win.includes(uci(m))) { draw(); finish(); return; }
    // Chưa đúng: để bé thấy nước vừa đi, rồi tự lùi lại.
    wrong++;
    busy = true;
    ghost = null;
    const st = gameStatus(after);
    const stale = st.result === 'stalemate';
    if (stale) extra = stalemateMarks(after);
    draw();
    let line;
    if (stale) line = 'rule.draw.stalemate';
    else if (wrong >= 3) line = 'common.lookHint';
    else if (wrong === 2) line = level.hint;
    else if (level.goal === 'mate') line = st.check ? 'rule.mate.notYet' : 'rule.mate.noCheck';
    else line = level.wrong ?? 'rule.tryAgain';
    speech.say(line);
    later(() => {
      busy = false;
      shown = pos;
      last = null;
      extra = null;
      if (wrong >= 3) showHint(); else draw();
    }, stale ? RULE_T.stale : RULE_T.back);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || busy || done) return;
    const s = sqIndex(cell.dataset.sq);
    const piece = pos.board[s];
    if (selected != null) {
      const m = legalMoves(pos).find((x) => x.from === selected && x.to === s && (!x.promotion || x.promotion === 'Q'));
      if (m) { tryMove(m); return; }
    }
    if (piece && piece[0] === 'w') {
      sound.click();
      selected = s;
      if (!legalMoves(pos).some((x) => x.from === s)) speech.say(gameStatus(pos).check ? 'play.check' : 'play.noMove');
      else if (level.kingSay && piece === 'wK') speech.say(level.kingSay);
      draw();
      return;
    }
    if (selected != null) {
      speech.say('play.cantGo');
      board.querySelector(`.sq[data-sq=${sqName(selected)}] img`)?.classList.add('wiggle');
      return;
    }
    speech.say('rule.pickWhite');
  });

  reset();
  speech.say(intro());

  return {
    hint() { if (done || busy) return; speech.say(level.hint); showHint(); },
    restart() { if (done) return; reset(); speech.say(level.say); },
    destroy() { clear(); done = true; dead = true; },
  };
}

