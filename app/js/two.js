// "Hai bạn chơi" — ván cờ vua đầy đủ luật cho 2 người trên cùng một máy (SPEC-luat-2nguoi phần B).
// Trắng đi trước; chỉ quân của bên đang tới lượt chạm được. Ván dở lưu riêng (store.two), không đụng ván với Cú.

import { startPosition, fromFEN, toFEN, makeMove, legalMoves, gameStatus, sqName } from './chess-full.js';
import { hintMove } from './cu-ai.js';
import { pieceImg } from './game.js';
import { boardHtml, askPromotion, closePromotion, sqIndex, ruleLine } from './board-view.js';

export const TWO_T = { flash: 2600, end: 600 };
const NAME = { w: 'Trắng', b: 'Đen' };

/** Kết quả ván: 'w' | 'b' (bên thắng) | 'stalemate' | 'insufficient' | 'agreed'. */
export function resultOf(st) {
  if (!st.over) return null;
  return st.winner ?? st.result;
}

/**
 * ctx: { speech, sound, store, hud, onEnd(result) }
 * Trả về { undo(), hint(), newGame(), agreeDraw(), reopen(), toggleFacing(), facing, over, destroy() }.
 */
export function createTwo(root, ctx) {
  const { speech, sound, store, hud } = ctx;
  root.innerHTML = '<div class="board play two" id="board" data-state="w"></div>';
  const board = root.querySelector('#board');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); };

  let history, last, selected, flash, over, result, picking, destroyed, told;

  const pos = () => history[history.length - 1];
  const turn = () => pos().turn;
  const movesFrom = (s) => legalMoves(pos()).filter((m) => m.from === s);

  function load() {
    const g = store.twoGame;
    if (g) {
      try { history = g.history.map(fromFEN); last = g.last; return true; } catch { /* hỏng → ván mới */ }
    }
    history = [startPosition()];
    last = null;
    return false;
  }
  const save = () => store.saveTwoGame({ history: history.map(toFEN), last });

  function draw() {
    const p = pos();
    const flip = store.twoFacing;
    board.innerHTML = boardHtml(p, { selected, last, flash, flip });
    // Ngồi đối diện: lượt bạn Đen hiện ngược ở mép trên bàn, cho bạn ngồi phía bên kia đọc được.
    if (flip && !over && p.turn === 'b') board.insertAdjacentHTML('beforeend', '<div class="two-banner">' + pieceImg('b', 'K', 'chip-pc') + ' Lượt bạn Đen</div>');
    board.dataset.state = over ? 'over' : p.turn;
    board.dataset.fen = toFEN(p);
    board.classList.toggle('facing', flip);
    const t = p.turn;
    hud.innerHTML = over ? '' : `<span class="chip turn side-${t}${flip && t === 'b' ? ' flip' : ''}" data-turn="${t}">${pieceImg(t, 'K', 'chip-pc')} Lượt bạn ${NAME[t]}</span>`;
  }

  function finish(r, line) {
    over = true;
    result = r;
    selected = null; flash = null;
    store.recordTwo(r);
    draw();
    if (line) speech.say(line);
    later(() => ctx.onEnd(r), TWO_T.end);
  }

  function move(m) {
    history.push(makeMove(pos(), m));
    last = { from: m.from, to: m.to };
    selected = null; flash = null;
    const st = gameStatus(pos());
    if (m.captured || m.ep) sound.capture(); else sound.move();
    if (st.over) {
      const r = resultOf(st);
      return finish(r, r === 'w' || r === 'b' ? `two.win.${r}` : `two.draw.${r}`);
    }
    const rule = ruleLine(m, told);
    const lines = [];
    if (m.promotion) { sound.magic(); lines.push('common.promote'); }
    if (st.check) lines.push(`two.check.${pos().turn}`);
    if (rule) lines.push(rule);
    sound.turn();
    if (lines.length) speech.say(lines);
    save();
    draw();
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || over || picking) return;
    const s = sqIndex(cell.dataset.sq);
    const p = pos();
    const piece = p.board[s];
    if (selected != null) {
      const options = movesFrom(selected).filter((x) => x.to === s);
      if (options.length > 1) { promote(options); return; }
      if (options.length === 1) { move(options[0]); return; }
    }
    if (piece && piece[0] === p.turn) {
      sound.click();
      selected = s;
      if (!movesFrom(s).length) speech.say(gameStatus(p).check ? `two.check.${p.turn}` : 'play.noMove');
      draw();
      return;
    }
    if (piece) { speech.say(`two.notYet.${piece[0]}`); return; } // chạm quân của bạn kia
    if (selected != null) {
      speech.say('play.cantGo');
      board.querySelector(`.sq[data-sq=${sqName(selected)}] img`)?.classList.add('wiggle');
      return;
    }
    speech.say(`two.pick.${p.turn}`);
  });

  function promote(options) {
    picking = true;
    const color = turn();
    askPromotion({
      color,
      flip: store.twoFacing && color === 'b',
      onPick: (t) => { picking = false; sound.click(); move(options.find((m) => m.promotion === t)); },
      onCancel: () => { picking = false; sound.click(); selected = null; draw(); },
    });
    speech.say('two.promoteAsk');
  }

  function start(resumed) {
    selected = null; flash = null; over = false; result = null; picking = false; told = new Set();
    closePromotion();
    draw();
    speech.say(resumed ? 'two.resume' : 'two.start');
  }

  destroyed = false;
  start(load());

  return {
    /** Lùi một nước (của bên nào cũng được). */
    undo() {
      if (over || picking || history.length < 2) return false;
      history.pop();
      last = null; selected = null; flash = null;
      save();
      draw();
      speech.say('play.undo');
      return true;
    },
    hint() {
      if (over || picking) return;
      const m = hintMove(pos());
      if (!m) return;
      selected = m.from;
      flash = { from: m.from, to: m.to };
      draw();
      speech.say('two.hint');
      later(() => { flash = null; if (!destroyed && !over) draw(); }, TWO_T.flash);
    },
    newGame() {
      timers.forEach(clearTimeout); timers.clear();
      store.clearTwoGame();
      history = [startPosition()];
      last = null;
      start(false);
    },
    /** Hai bạn đồng ý hoà (đã hỏi lại ở app.js). */
    agreeDraw() {
      if (over) return;
      store.clearTwoGame();
      finish('agreed', 'two.draw.agreed');
    },
    /** "↩ Đi lại nước cuối" ở thẻ kết thúc: trừ lại ván vừa tính, lùi nước cuối (hoà đồng ý thì chỉ mở lại ván). */
    reopen() {
      if (!over) return;
      timers.forEach(clearTimeout); timers.clear();
      store.unrecordTwo(result);
      if (result !== 'agreed' && history.length > 1) { history.pop(); last = null; }
      over = false; result = null;
      save();
      draw();
      speech.say('play.undo');
    },
    toggleFacing() {
      store.twoFacing = !store.twoFacing;
      draw();
      if (store.twoFacing) speech.say('two.facing');
      return store.twoFacing;
    },
    get facing() { return store.twoFacing; },
    get over() { return over; },
    destroy() { destroyed = true; closePromotion(); timers.forEach(clearTimeout); timers.clear(); },
  };
}
