// "Chơi với Cú" — ván cờ vua đầy đủ luật (SPEC 6.3). Cú có 2 mức: dễ / vừa; bé chọn quân khi phong cấp (v0.7).
// Bé cầm quân trắng, đi trước: chạm quân → chấm xanh → chạm ô đích. Ván dở được lưu lại.

import { startPosition, fromFEN, toFEN, makeMove, legalMoves, gameStatus, sqName } from './chess-full.js';
import { cuMoveAt, hintMove } from './cu-ai.js';
import { pieceImg } from './game.js';
import { boardHtml, askPromotion, closePromotion, sqIndex, ruleLine } from './board-view.js';

export const PLAY_T = { cuThink: 800, hardThink: 300, flash: 2600 };
const LEVEL_NAME = { easy: '🐣 Cú dễ', medium: '🦉 Cú vừa', hard: '🦅 Cú giỏi' };
const LEVEL_LINE = { easy: 'play.levelEasy', medium: 'play.levelMedium', hard: 'play.levelHard' };
const normLevel = (x) => (LEVEL_NAME[x] ? x : 'easy');

/**
 * ctx: { speech, sound, store, hud, learnedAll, onEnd(result: 'won'|'lost'|'drawn', level) }
 * Trả về { undo(), hint(), newGame(level?), level, over, destroy() }.
 */
export function createPlay(root, ctx) {
  const { speech, sound, store, hud } = ctx;
  root.innerHTML = '<div class="board play" id="board" data-state="you"></div>';
  const board = root.querySelector('#board');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  let history, last, selected, flash, busy, over, destroyed, picking, level, told;

  const pos = () => history[history.length - 1];
  // Nước của bé: đủ 4 kiểu phong cấp (bé chọn ở bảng phong cấp).
  const movesFrom = (s) => legalMoves(pos()).filter((m) => m.from === s);

  function load() {
    const g = store.game;
    if (g) {
      try {
        history = g.history.map(fromFEN);
        last = g.last;
        level = normLevel(g.level);
        return true;
      } catch { /* ván lưu bị hỏng → ván mới */ }
    }
    history = [startPosition()];
    last = null;
    level = store.cuLevel;
    return false;
  }

  function save() {
    store.saveGame({ history: history.map(toFEN), last, level });
  }

  function draw() {
    const p = pos();
    board.innerHTML = boardHtml(p, { selected, last, flash });
    board.dataset.state = over ? 'over' : busy ? 'cu' : 'you';
    board.dataset.fen = toFEN(p);
    const lv = `<span class="chip level ${level}" data-level="${level}">${LEVEL_NAME[level]}</span>`;
    hud.innerHTML = lv + (over ? '' : busy
      ? '<span class="chip turn cu">💭 Cú đang nghĩ…</span>'
      : `<span class="chip turn you">${pieceImg('w', 'K', 'chip-pc')} Lượt của con</span>`);
    document.querySelector('#owl')?.classList.toggle('thinking', busy && !over);
  }

  function finish(st) {
    over = true;
    store.clearGame();
    draw();
    const result = st.winner === 'w' ? 'won' : st.winner === 'b' ? 'lost' : 'drawn';
    later(() => ctx.onEnd(result, level), 600);
  }

  /** Đi một nước (của bé hoặc của Cú), cập nhật lịch sử, nói câu phù hợp. Trả về tình trạng ván sau nước đi. */
  function apply(m, who) {
    history.push(makeMove(pos(), m));
    last = { from: m.from, to: m.to };
    selected = null;
    flash = null;
    const st = gameStatus(pos());
    if (m.captured || m.ep) sound.capture(); else sound.move();
    const rule = st.over ? null : ruleLine(m, told);
    if (m.promotion) { sound.magic(); speech.say('common.promote'); }
    else if (st.over) { /* câu kết thúc nói ở onEnd */ }
    else if (st.check) speech.say([who === 'you' ? 'play.youCheck' : 'play.check', rule]);
    else if (rule) speech.say(rule);
    else if (m.captured) speech.say(who === 'you' ? 'common.capture' : 'play.cuCapture');
    return st;
  }

  function cuTurn() {
    busy = true;
    draw();
    later(() => {
      if (destroyed) return;
      const m = cuMoveAt(level, pos());
      busy = false;
      const st = apply(m, 'cu');
      if (st.over) return finish(st);
      save();
      draw();
    }, level === 'hard' ? PLAY_T.hardThink : PLAY_T.cuThink);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || busy || over || picking) return;
    const s = sqIndex(cell.dataset.sq);
    const p = pos();
    const piece = p.board[s];
    if (selected != null) {
      const options = movesFrom(selected).filter((x) => x.to === s);
      if (options.length > 1) { promote(options); return; } // Tốt tới hàng 8: bé chọn quân
      if (options.length === 1) { youMove(options[0]); return; }
    }
    if (piece && piece[0] === 'w') {
      sound.click();
      selected = s;
      if (!movesFrom(s).length) speech.say(gameStatus(p).check ? 'play.check' : 'play.noMove');
      draw();
      return;
    }
    if (selected != null) {
      speech.say('play.cantGo');
      board.querySelector(`.sq[data-sq=${sqName(selected)}] img`)?.classList.add('wiggle');
      return;
    }
    speech.say('play.pickPiece');
  });

  function youMove(m) {
    const st = apply(m, 'you');
    if (st.over) return finish(st);
    draw();
    cuTurn();
  }

  /** Bảng chọn quân khi phong cấp (SPEC v0.7): Hậu, Xe, Tượng, Mã; "Thôi" thì Tốt chưa đi. */
  function promote(options) {
    picking = true;
    askPromotion({
      color: 'w',
      onPick: (t) => { picking = false; sound.click(); youMove(options.find((m) => m.promotion === t)); },
      onCancel: () => { picking = false; sound.click(); selected = null; draw(); },
    });
    speech.say('play.promoteAsk');
  }

  function start(resumed) {
    selected = null; flash = null; busy = false; over = false; picking = false; told = new Set();
    closePromotion();
    draw();
    if (resumed) speech.say('play.resume');
    else speech.say(ctx.learnedAll ? 'play.start' : ['play.learnFirst', 'play.start']);
    // Ván dở mà đang là lượt của Cú (đóng app lúc Cú đang nghĩ) → Cú đi tiếp.
    if (pos().turn === 'b' && !gameStatus(pos()).over) cuTurn();
  }

  destroyed = false;
  start(load());

  return {
    undo() {
      if (busy || over || history.length < 3) return false;
      history.splice(-2, 2); // lùi nước của Cú và nước của bé
      last = null; selected = null; flash = null;
      save();
      draw();
      speech.say('play.undo');
      return true;
    },
    hint() {
      if (busy || over || picking) return;
      const m = hintMove(pos());
      if (!m) return;
      selected = m.from;
      flash = { from: m.from, to: m.to };
      draw();
      speech.say('play.hint');
      later(() => { flash = null; if (!destroyed) draw(); }, PLAY_T.flash);
    },
    /** Ván mới; `lv` = 'easy' | 'medium' | 'hard' (không truyền thì giữ mức hiện tại). Mức được nhớ cho lần sau. */
    newGame(lv) {
      timers.forEach(clearTimeout); timers.clear();
      store.clearGame();
      if (lv) { level = normLevel(lv); store.cuLevel = level; }
      history = [startPosition()];
      last = null;
      start(false);
      if (lv) speech.say([LEVEL_LINE[level], 'play.start']);
    },
    get over() { return over; },
    get level() { return level; },
    destroy() { destroyed = true; closePromotion(); timers.forEach(clearTimeout); timers.clear(); document.querySelector('#owl')?.classList.remove('thinking'); },
  };
}
