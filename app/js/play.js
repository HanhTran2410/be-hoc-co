// "Chơi với Cú" — ván cờ vua đầy đủ luật (SPEC 6.3). Cú có 2 mức: dễ / vừa; bé chọn quân khi phong cấp (v0.7).
// Bé cầm quân trắng, đi trước: chạm quân → chấm xanh → chạm ô đích. Ván dở được lưu lại.

import { startPosition, fromFEN, toFEN, makeMove, legalMoves, gameStatus, kingSquare, sqName } from './chess-full.js';
import { cuMoveAt, hintMove } from './cu-ai.js';
import { pieceImg } from './game.js';

export const PLAY_T = { cuThink: 800, flash: 2600 };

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

  let history, last, selected, flash, busy, over, destroyed, picking, level;

  const pos = () => history[history.length - 1];
  // Nước của bé: đủ 4 kiểu phong cấp (bé chọn ở bảng phong cấp).
  const movesFrom = (s) => legalMoves(pos()).filter((m) => m.from === s);

  function load() {
    const g = store.game;
    if (g) {
      try {
        history = g.history.map(fromFEN);
        last = g.last;
        level = g.level === 'medium' ? 'medium' : 'easy';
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
    const st = gameStatus(p);
    const targets = new Map(selected == null ? [] : movesFrom(selected).map((m) => [m.to, m]));
    const checkSq = st.check ? kingSquare(p, p.turn) : -1;
    let h = '';
    for (let r = 7; r >= 0; r--) {
      for (let f = 0; f < 8; f++) {
        const i = r * 8 + f;
        const piece = p.board[i];
        const cls = ['sq', (f + r) % 2 ? 'l' : 'd'];
        if (last && (i === last.from || i === last.to)) cls.push('last');
        if (i === selected) cls.push('me');
        if (targets.has(i)) cls.push(piece || targets.get(i).ep ? 'eat' : 'dot');
        if (i === checkSq) cls.push('check');
        if (flash && (i === flash.from || i === flash.to)) cls.push('flash');
        let inner = '';
        if (f === 0) inner += `<span class="coord r">${r + 1}</span>`;
        if (r === 0) inner += `<span class="coord f">${'abcdefgh'[f]}</span>`;
        if (piece) inner += pieceImg(piece[0], piece[1]);
        h += `<button type="button" class="${cls.join(' ')}" data-sq="${sqName(i)}" aria-label="${sqName(i)}">${inner}</button>`;
      }
    }
    board.innerHTML = h;
    board.dataset.state = over ? 'over' : busy ? 'cu' : 'you';
    board.dataset.fen = toFEN(p);
    const lv = `<span class="chip level ${level}" data-level="${level}">${level === 'medium' ? '🦉 Cú vừa' : '🐣 Cú dễ'}</span>`;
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
    if (m.captured) sound.capture(); else sound.move();
    if (m.promotion) { sound.magic(); speech.say('common.promote'); }
    else if (st.over) { /* câu kết thúc nói ở onEnd */ }
    else if (st.check) speech.say(who === 'you' ? 'play.youCheck' : 'play.check');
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
    }, PLAY_T.cuThink);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || busy || over || picking) return;
    const s = sqIndex(cell.dataset.sq);
    const p = pos();
    const piece = p.board[s];
    if (selected != null) {
      const options = movesFrom(selected).filter((x) => x.to === s);
      if (options.length > 1) { askPromotion(options); return; } // Tốt tới hàng 8: bé chọn quân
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
  function askPromotion(options) {
    picking = true;
    const ov = document.createElement('div');
    ov.className = 'overlay promo';
    ov.innerHTML = `
      <div class="win-card" role="dialog" aria-label="Chọn quân phong cấp">
        <h2>Tốt biến thành quân gì?</h2>
        <div class="promo-row">${['Q', 'R', 'B', 'N'].map((t) =>
          `<button class="promo-pick" data-promo="${t}" aria-label="${PROMO_NAME[t]}">${pieceImg('w', t, 'pc')}<span>${PROMO_NAME[t]}</span></button>`).join('')}</div>
        <button class="btn ghost" data-a="cancel">↩ Thôi</button>
      </div>`;
    document.body.appendChild(ov);
    const close = () => { picking = false; ov.remove(); };
    ov.querySelectorAll('[data-promo]').forEach((b) => b.onclick = () => {
      if (!picking) return;
      close();
      sound.click();
      youMove(options.find((m) => m.promotion === b.dataset.promo));
    });
    ov.querySelector('[data-a=cancel]').onclick = () => { if (!picking) return; close(); sound.click(); selected = null; draw(); };
    speech.say('play.promoteAsk');
  }

  function start(resumed) {
    selected = null; flash = null; busy = false; over = false; picking = false;
    document.querySelectorAll('.overlay.promo').forEach((o) => o.remove());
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
    /** Ván mới; `lv` = 'easy' | 'medium' (không truyền thì giữ mức hiện tại). Mức được nhớ cho lần sau. */
    newGame(lv) {
      timers.forEach(clearTimeout); timers.clear();
      store.clearGame();
      if (lv) { level = lv === 'medium' ? 'medium' : 'easy'; store.cuLevel = level; }
      history = [startPosition()];
      last = null;
      start(false);
      if (lv) speech.say([level === 'medium' ? 'play.levelMedium' : 'play.levelEasy', 'play.start']);
    },
    get over() { return over; },
    get level() { return level; },
    destroy() { destroyed = true; document.querySelectorAll('.overlay.promo').forEach((o) => o.remove()); timers.forEach(clearTimeout); timers.clear(); document.querySelector('#owl')?.classList.remove('thinking'); },
  };
}

const PROMO_NAME = { Q: 'Hậu', R: 'Xe', B: 'Tượng', N: 'Mã' };

function sqIndex(n) { return (Number(n[1]) - 1) * 8 + 'abcdefgh'.indexOf(n[0]); }
