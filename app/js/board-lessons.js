// Bài "Bàn cờ" (SPEC 6.1) và bài "Xếp quân" (SPEC 6.2).
// Cùng giao diện với createLevel trong game.js: trả về { hint(), restart(), destroy() }.

import { sq } from './chess-rules.js';
import { drawBoard, pieceImg } from './game.js';
import { SETUP_GROUPS, START_POSITION } from './content.js';

const TYPES = ['R', 'N', 'B', 'Q', 'K', 'P'];
const T = { done: 900, flash: 2400 };

/** Trạng thái chỉ để vẽ: không có quân của bé (pos = -1), quân trắng vẽ như "quân bạn", quân đen như quân đen. */
function viewState(position) {
  const enemies = new Map(), friends = new Map();
  for (const [s, p] of Object.entries(position)) (p[0] === 'w' ? friends : enemies).set(sq(s), p[1]);
  return { piece: 'R', pos: -1, stars: new Set(), enemies, friends };
}

function timersOf() {
  const set = new Set();
  return {
    later(fn, ms) { const t = setTimeout(() => { set.delete(t); fn(); }, ms); set.add(t); return t; },
    clear() { set.forEach(clearTimeout); set.clear(); },
  };
}

/** Bài Bàn cờ: màn 0 = chạm ô góc dưới bên phải (h1); màn 1 = chạm đủ 6 loại quân để nghe tên. */
export function createBoardLevel(root, ctx) {
  const { index, speech, sound, hud } = ctx;
  root.innerHTML = '<div class="board" id="board" data-level-state="playing"></div>';
  const board = root.querySelector('#board');
  const tm = timersOf();
  let wrong, flash, done, seen;

  function state() { return viewState(index === 0 ? {} : START_POSITION); }

  function draw() {
    drawBoard(board, state(), { flash });
    board.dataset.levelState = done ? 'won' : 'playing';
    board.dataset.wrong = String(wrong);
    if (index === 0) {
      hud.innerHTML = '';
    } else {
      hud.innerHTML = `<div class="seen-grid">${TYPES.map((t) =>
        `<span class="seen ${seen.has(t) ? 'on' : ''}" data-type="${t}">${pieceImg('w', t, 'pc')}</span>`).join('')}</div>`;
    }
  }

  function reset() {
    tm.clear();
    wrong = 0; flash = null; done = false; seen = new Set();
    draw();
  }

  function flashSquare(s) {
    flash = s;
    draw();
    tm.later(() => { flash = null; draw(); }, T.flash);
  }

  function finish(line) {
    done = true;
    draw();
    speech.say(line);
    tm.later(() => ctx.onWin(), T.done);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || done) return;
    const at = cell.dataset.sq;
    if (index === 0) {
      if (at === 'h1') { sound.star(); finish('board.done.1'); return; }
      wrong++;
      if (wrong === 1) speech.say('common.tryOther');
      else if (wrong === 2) speech.say('board.hint.1');
      else { speech.say('common.lookHint'); flashSquare(sq('h1')); return; }
      draw();
      return;
    }
    const p = START_POSITION[at];
    if (!p) { speech.say('board.tapPiece'); return; }
    sound.click();
    seen.add(p[1]);
    cell.querySelector('img.pc')?.classList.add('wiggle');
    if (seen.size === TYPES.length) { draw(); sound.star(); tm.later(() => finish(`name.${p}`), 0); return; }
    speech.say(`name.${p}`);
    draw();
  });

  reset();
  speech.say(ctx.level.say);

  return {
    hint() {
      if (done) return;
      if (index === 0) { speech.say('common.lookHint'); flashSquare(sq('h1')); return; }
      const t = TYPES.find((x) => !seen.has(x));
      const at = Object.keys(START_POSITION).find((s) => START_POSITION[s] === `w${t}`);
      speech.say('board.hint.2');
      flashSquare(sq(at));
    },
    restart() { if (done) return; reset(); speech.say(ctx.level.say); },
    destroy() { tm.clear(); done = true; },
  };
}

/** Bài Xếp quân: quân đen xếp sẵn; bé đặt quân trắng theo nhóm Xe → Mã → Tượng → Hậu → Vua → Tốt. */
export function createSetupLevel(root, ctx) {
  const { speech, sound, hud } = ctx;
  root.innerHTML = '<div class="board" id="board" data-level-state="playing"></div>';
  const board = root.querySelector('#board');
  const tm = timersOf();
  let placed, group, wrong, flash, done, pop;

  const BLACK = Object.fromEntries(Object.entries(START_POSITION).filter(([, p]) => p[0] === 'b'));
  const current = () => SETUP_GROUPS[group];
  const remaining = () => current().squares.filter((s) => !placed[s]);

  function draw() {
    drawBoard(board, viewState({ ...BLACK, ...placed }), { flash, pop: pop ?? null });
    board.dataset.levelState = done ? 'won' : 'playing';
    board.dataset.wrong = String(wrong);
    board.dataset.group = done ? 'done' : current().type;
    if (done) { hud.innerHTML = ''; return; }
    const g = current();
    hud.innerHTML = `<div class="tray" data-type="${g.type}">${pieceImg('w', g.type, 'pc tray-piece')}<b>× ${remaining().length}</b></div>`;
  }

  function reset() {
    tm.clear();
    placed = {}; group = 0; wrong = 0; flash = null; done = false; pop = null;
    draw();
  }

  function flashSquare(s) {
    flash = sq(s);
    draw();
    tm.later(() => { flash = null; draw(); }, T.flash);
  }

  board.addEventListener('click', (e) => {
    const cell = e.target.closest('.sq');
    if (!cell || done) return;
    const at = cell.dataset.sq;
    const g = current();
    if (!remaining().includes(at)) {
      wrong++;
      if (wrong === 1) speech.say('common.tryOther');
      else if (wrong === 2) speech.say(`setup.hint.${g.type}`);
      else { speech.say('common.lookHint'); flashSquare(remaining()[0]); return; }
      draw();
      return;
    }
    // Đặt đúng
    wrong = 0; flash = null; pop = sq(at);
    for (const s of g.all ? remaining() : [at]) placed[s] = `w${g.type}`;
    sound.move();
    if (remaining().length === 0) {
      group++;
      if (group === SETUP_GROUPS.length) {
        done = true;
        draw();
        sound.star();
        speech.say('setup.done');
        tm.later(() => ctx.onWin(), T.done);
        return;
      }
      sound.star();
      speech.say(`setup.ask.${current().type}`);
    }
    draw();
  });

  reset();
  speech.say([ctx.level.say, 'setup.ask.R']);

  return {
    hint() {
      if (done) return;
      speech.say(`setup.hint.${current().type}`);
      flashSquare(remaining()[0]);
    },
    restart() { if (done) return; reset(); speech.say(['common.restart', 'setup.ask.R']); },
    destroy() { tm.clear(); done = true; },
  };
}
