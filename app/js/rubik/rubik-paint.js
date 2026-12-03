// R4. Tô mặt giống mẫu (SPEC-rubik mục 4, R4) — viết lại từ bản nháp cũ (app/js/legacy/rubik-game.js).
// Mặt phẳng 2D 3x3: mẫu nhỏ + mặt to để tô; bảng 6 màu ở HUD. Tô lại thoải mái, không có "sai".

import { RUBIK_HEX } from './rubik-view.js';

const COLORS = ['W', 'Y', 'G', 'B', 'R', 'O'];
const T = { win: 900, flash: 2400, idle: 15000 };

export function createPaintLevel(root, ctx) {
  const { level, speech, sound, hud } = ctx;
  const pattern = level.pattern.split('');
  root.innerHTML = `
    <div class="rk-paint" id="board" data-level-state="playing">
      <div class="rk-model"><span class="rk-cap">Mẫu</span><div class="rk-face small">${pattern.map((c, i) =>
        `<button type="button" class="rk-cell" data-model="${i}" style="--c:${RUBIK_HEX[c]}" aria-label="Ô mẫu ${i + 1}"></button>`).join('')}</div></div>
      <div class="rk-face big work">${pattern.map((_, i) => `<button type="button" class="rk-cell empty" data-i="${i}" aria-label="Ô ${i + 1}"></button>`).join('')}</div>
    </div>`;
  const board = root.querySelector('#board');
  const cells = [...root.querySelectorAll('.work .rk-cell')];
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let painted, brush, done, idleT;

  const drawPalette = () => {
    hud.innerHTML = `<div class="rk-palette">${COLORS.map((c) =>
      `<button type="button" class="rk-choice ${brush === c ? 'sel' : ''}" data-pick="${c}" aria-label="${c}"><span class="rk-sw" data-color="${c}" style="--c:${RUBIK_HEX[c]}"></span></button>`).join('')}</div>`;
  };
  function armIdle() {
    if (idleT) { clearTimeout(idleT); timers.delete(idleT); }
    idleT = later(() => { if (!done) speech.say(brush ? 'rubik.idle' : 'rubik.pickColor'); armIdle(); }, T.idle);
  }
  function paint(i, c) {
    painted[i] = c;
    const el = cells[i];
    el.classList.toggle('empty', !c);
    if (c) el.style.setProperty('--c', RUBIK_HEX[c]); else el.style.removeProperty('--c');
    el.dataset.color = c ?? '';
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }
  function reset() {
    timers.forEach(clearTimeout); timers.clear();
    painted = Array(9).fill(null);
    brush = null;
    done = false;
    cells.forEach((_, i) => paint(i, null));
    board.dataset.levelState = 'playing';
    drawPalette();
    armIdle();
  }

  hud.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b || done) return;
    brush = b.dataset.pick;
    sound.click();
    drawPalette();
    speech.say(`rubik.color.${brush}`);
    armIdle();
  });
  board.addEventListener('click', (e) => {
    const m = e.target.closest('[data-model]');
    if (m && !done) { sound.click(); speech.say(`rubik.cellIs.${pattern[+m.dataset.model]}`); return; }
    const cell = e.target.closest('.work .rk-cell');
    if (!cell || done) return;
    armIdle();
    if (!brush) { speech.say('rubik.pickColor'); return; } // không có âm báo lỗi
    const i = +cell.dataset.i;
    paint(i, brush);
    sound.move();
    if (painted.every((c, k) => c === pattern[k])) {
      done = true;
      board.dataset.levelState = 'won';
      sound.star();
      later(() => ctx.onWin(), T.win);
    }
  });

  reset();
  speech.say(level.say);

  return {
    /** Nhấp nháy MỘT ô đang khác mẫu, Cú nói màu đúng của ô đó. */
    hint() {
      if (done) return;
      const i = painted.findIndex((c, k) => c !== pattern[k]);
      if (i < 0) return;
      cells.forEach((c) => c.classList.remove('flash'));
      cells[i].classList.add('flash');
      later(() => cells[i].classList.remove('flash'), T.flash);
      speech.say(`rubik.cellIs.${pattern[i]}`);
      armIdle();
    },
    restart() { if (done) return; reset(); speech.say('common.restart'); },
    destroy() { done = true; timers.forEach(clearTimeout); timers.clear(); },
  };
}
