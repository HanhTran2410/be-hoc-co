// Điều khiển các màn GIẢI TỪNG TẦNG (SPEC-rubik-tang mục 3, 4). Không chứa thuật toán — chỉ gọi rubik-solver.js.
// Cùng giao diện với createRubikLevel: createStepLevel(root, ctx) → { hint(), restart(), destroy() }.
// Kiểu màn (level.mode): watch = xem Cú làm · petal = đưa một cánh hoa lên · follow = làm theo thẻ · self = tự làm.

import { applyAlg, presses, tokens, inverse } from './rubik-model.js';
import { ALGS, analyse, nextTurn, makeExercise, stepOf } from './rubik-solver.js';
import { createCubeView } from './rubik-view.js';

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const pace = (ms) => (reduced() ? Math.min(ms, 120) : ms);

// Hình cả khối nhỏ cho nút quay cả khối.
const CUBE_SVG = '<svg class="rk-cube-ic" viewBox="0 0 100 100" aria-hidden="true"><g stroke="#2b2b2b" stroke-width="6" stroke-linejoin="round"><polygon points="50,8 90,28 50,48 10,28" fill="#ffd60a"/><polygon points="10,28 50,48 50,94 10,74" fill="#2a9d3f"/><polygon points="50,48 90,28 90,74 50,94" fill="#e63946"/></g></svg>';

/** 10 nút của bé (SPEC-rubik-tang 3.1): biểu tượng, chỗ đặt, màu (thẻ mũi tên cùng màu), câu Cú đọc. */
export const BUTTONS = {
  U: { icon: '◀', pos: 'u-left', bc: '#e0a91f', bg: '#fff3c4', line: 'rubik.move.U', name: 'Tầng trên quay sang trái' },
  "U'": { icon: '▶', pos: 'u-right', bc: '#e0a91f', bg: '#fff3c4', line: 'rubik.move.Ui', name: 'Tầng trên quay sang phải' },
  R: { icon: '▲', pos: 'r-up', bc: '#d94b55', bg: '#ffe1e3', line: 'rubik.move.R', name: 'Mặt phải quay lên' },
  "R'": { icon: '▼', pos: 'r-down', bc: '#d94b55', bg: '#ffe1e3', line: 'rubik.move.Ri', name: 'Mặt phải quay xuống' },
  "L'": { icon: '▲', pos: 'l-up', bc: '#ea8a1c', bg: '#ffead2', line: 'rubik.move.Li', name: 'Mặt trái quay lên' },
  L: { icon: '▼', pos: 'l-down', bc: '#ea8a1c', bg: '#ffead2', line: 'rubik.move.L', name: 'Mặt trái quay xuống' },
  F: { icon: '↻', pos: 'f-cw', bc: '#2f9a4a', bg: '#dff5e4', line: 'rubik.move.F', name: 'Mặt trước quay xuôi' },
  "F'": { icon: '↺', pos: 'f-ccw', bc: '#2f9a4a', bg: '#dff5e4', line: 'rubik.move.Fi', name: 'Mặt trước quay ngược' },
  y: { icon: `◀${CUBE_SVG}`, pos: 'y-left', bc: '#3b7fd4', bg: '#e1edff', line: 'rubik.move.y', name: 'Quay cả khối sang trái' },
  "y'": { icon: `${CUBE_SVG}▶`, pos: 'y-right', bc: '#3b7fd4', bg: '#e1edff', line: 'rubik.move.yi', name: 'Quay cả khối sang phải' },
};
const BOTTOM = ['y', "F'", 'F', "y'"];
/** Nút cần cho từng bước — chỉ hiện nút cần dùng (SPEC-rubik-tang 3.1). */
const BUTTONS_FOR = {
  daisy: Object.keys(BUTTONS),
  cross: ['U', "U'", 'F', "F'", 'y', "y'"],
  layer1: ['U', "U'", 'R', "R'", 'y', "y'"],
  layer2: ['U', "U'", 'R', "R'", "L'", 'L', 'F', "F'", 'y', "y'"],
  ycross: ['U', "U'", 'R', "R'", 'F', "F'"],
  yface: ['U', "U'", 'R', "R'"],
  ycorners: ['U', "U'", 'R', "R'", 'F', "F'", 'y', "y'"],
  solved: ['U', "U'", 'R', "R'", 'y', "y'"],
};
/** Tên bài hát xoay hiện trên dải thẻ. */
export const ALG_NAMES = {
  flip: 'Lật cánh', sexy: 'Phải – Trên', right: 'Cạnh sang phải', left: 'Cạnh sang trái',
  fruf: 'Bài Trước', sune: 'Bài Mặt Trời', tperm: 'Bài đổi góc', uperm: 'Bài đổi cạnh',
};
/** Số viên đã xong của bước — để tạo bài "còn thiếu n viên". */
const COUNT = {
  daisy: (a) => a.petals, cross: (a) => a.cross, layer1: (a) => a.corners1, layer2: (a) => a.mids,
};

/**
 * Tách một lượt (vd "y U R U R' U' R U R' U'") thành nhóm "đặt khối" (viền nét đứt) và nhóm công thức có tên.
 * Trả về [{ kind: 'setup'|'alg'|'free', name, moves: [nút…] }].
 */
export function splitLot(lot, free = false) {
  if (free) return [{ kind: 'free', name: '', moves: presses(lot) }];
  let best = null;
  for (const [k, a] of [...Object.entries(ALGS), ['flip', 'F2']]) {
    for (let n = 1; n <= 5; n++) {
      const s = Array(n).fill(a).join(' ');
      if ((lot === s || lot.endsWith(` ${s}`)) && (!best || s.length > best.s.length)) best = { k, s, n };
    }
  }
  if (!best) return [{ kind: 'setup', name: 'Đặt khối', moves: presses(lot) }];
  const pre = lot.slice(0, lot.length - best.s.length).trim();
  return [
    ...(pre ? [{ kind: 'setup', name: 'Đặt khối', moves: presses(pre) }] : []),
    { kind: 'alg', name: `${ALG_NAMES[best.k]}${best.n > 1 ? ` × ${best.n}` : ''}`, moves: presses(best.s) },
  ];
}

/**
 * Bài tập của bước `goal`, chỉ còn thiếu `remaining` viên (máy làm trước các viên khác).
 * Các bước tầng 3 (dấu cộng vàng → đổi cạnh) không đếm theo viên: lấy nguyên bài tập của bước.
 * opts.alg: chỉ lấy bài mà lượt đầu tiên là công thức đó (vd 'right' / 'left' cho bài xem tầng 2).
 */
export function roundCube(goal, remaining, rand = Math.random, opts = {}) {
  for (let attempt = 0; attempt < (opts.alg ? 80 : 30); attempt++) {
    const ex = makeExercise(goal, rand);
    if (!ex) continue;
    if (!COUNT[goal]) return ex.cube;
    let c = ex.cube;
    for (let i = 0; i < 12 && stepOf(c) === goal && COUNT[goal](analyse(c)) < 4 - remaining; i++) {
      const t = nextTurn(c);
      if (!t) break;
      c = applyAlg(c, t.lots.join(' '));
    }
    if (stepOf(c) !== goal) continue;
    if (opts.alg) {
      const t = nextTurn(c);
      const g = splitLot(t.lots[0]);
      if (t.lots.length !== 1 || !g.some((x) => x.kind === 'alg' && x.name === ALG_NAMES[opts.alg])) continue;
    }
    return c;
  }
  return makeExercise(goal, rand).cube;
}

/** Bông hoa thiếu đúng một cánh, cần đúng `moves` nước (nếu tìm được; không thì ≤ moves). */
export function petalCube(moves, rand = Math.random) {
  let best = null;
  for (let attempt = 0; attempt < 14; attempt++) {
    const ex = makeExercise('daisy', rand, { missingOne: true, maxMoves: moves });
    if (!ex) continue;
    if (ex.presses === moves) return ex.cube;
    if (!best || ex.presses > best.presses) best = ex;
  }
  return best.cube;
}

const cardsHtml = (groups, k, lit, flashAt = -1) => {
  let i = 0;
  return groups.map((g) => `
    <div class="rk-grp ${g.kind}">${g.name ? `<span class="rk-grp-name">${g.name}</span>` : ''}
      <div class="rk-cards">${g.moves.map((m) => {
        const b = BUTTONS[m];
        const j = i++;
        const cls = [j < k ? 'ok' : '', lit && j === k ? 'on' : '', j === flashAt ? 'on flash' : ''].join(' ');
        return `<span class="rk-card ${cls}" data-i="${j}" data-move="${m}" style="--bc:${b.bc};--bg:${b.bg}" aria-label="${b.name}">${b.icon}</span>`;
      }).join('')}</div>
    </div>`).join('');
};

export function createStepLevel(root, ctx) {
  const { level, speech, sound, hud } = ctx;
  const goal = level.goal;
  const shown = BUTTONS_FOR[goal];
  const btn = (m) => { const b = BUTTONS[m]; return `<button type="button" class="rk-turn ${b.pos}" data-move="${m}" style="--bc:${b.bc};--bg:${b.bg}" aria-label="${b.name}">${b.icon}</button>`; };
  root.innerHTML = `
    <div class="rk-wrap solve" id="board" data-level-state="busy" data-mode="${level.mode}">
      <div class="rk-view"></div>
      ${shown.filter((m) => !BOTTOM.includes(m)).map(btn).join('')}
      <div class="rk-btm">${BOTTOM.filter((m) => shown.includes(m)).map(btn).join('')}</div>
    </div>`;
  const wrap = root.querySelector('.rk-wrap');
  const view = createCubeView(wrap.querySelector('.rk-view'));

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const wait = (ms) => new Promise((r) => later(r, ms));
  let idleT = null;
  function armIdle() {
    if (idleT) { clearTimeout(idleT); timers.delete(idleT); }
    if (level.mode === 'watch') return;
    idleT = later(() => { if (!done && !locked) say('rubik.step.idle'); armIdle(); }, 20000);
  }

  let cube, done, locked, wrong, destroyed = false, introPending = true, gen = 0;
  let groups = [], cards = [], k = 0, lot = '', hintLevel = 0, round = 0, dist = 0, flashCard = -1;
  const rounds = level.rounds ?? [1];

  /** Nói câu thoại; lần đầu của màn thì đọc câu giới thiệu (level.say) trước. Trả về promise khi đọc xong. */
  function say(ids) {
    let list = Array.isArray(ids) ? ids : [ids];
    if (introPending) {
      introPending = false;
      const first = ctx.lesson.id === 'rubik-t1' && ctx.index === 0 && ctx.store && ctx.store.stars('rubik-turns') < 5 ? ['rubik.t1.learnR5'] : [];
      list = [...first, level.say, ...list.filter((x) => x !== level.say)];
    }
    return speech.say(list);
  }
  const setState = () => {
    wrap.dataset.levelState = done ? 'won' : locked ? 'busy' : 'playing';
    wrap.dataset.wrong = String(wrong);
    wrap.dataset.next = cards[k] ?? '';
    wrap.dataset.round = String(round + 1);
  };
  async function busy(fn) { locked = true; setState(); try { await fn(); } finally { locked = false; if (!destroyed) setState(); } }
  function flashTurn(m) {
    wrap.querySelectorAll('.rk-turn.flash').forEach((x) => x.classList.remove('flash'));
    const b = wrap.querySelector(`.rk-turn[data-move="${m}"]`);
    b?.classList.add('flash');
    later(() => b?.classList.remove('flash'), 2400);
  }
  const clearFlash = () => wrap.querySelectorAll('.rk-turn.flash').forEach((x) => x.classList.remove('flash'));

  // ---------- dải thẻ mũi tên ----------
  function drawStrip() {
    const lit = level.mode !== 'self' || hintLevel >= 1;
    const count = level.mode === 'watch' || level.mode === 'petal' ? '' : `<b class="rk-count">${round + 1}/${rounds.length}</b>`;
    hud.innerHTML = `<div class="rk-steps">${count}<div class="rk-strip ${level.mode}">${cardsHtml(groups, k, lit, flashCard)}</div></div>`;
    hud.querySelector('.rk-card.on')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    setState();
  }
  function setLot(l) {
    lot = l;
    groups = splitLot(l, goal === 'daisy');
    cards = groups.flatMap((g) => g.moves);
    k = 0; hintLevel = 0; wrong = 0; flashCard = -1;
    drawStrip();
  }
  function prep() {
    hud.innerHTML = '<div class="rk-steps"><span class="rk-prep">🦉 Cú đang chuẩn bị khối…</span></div>';
  }

  function finish(line) {
    done = true;
    clearFlash();
    setState();
    sound.star();
    say(line);
    later(() => ctx.onWin(), pace(1600));
  }

  // ---------- 👀 Xem Cú làm ----------
  async function watchRun(my) {
    locked = true; setState(); prep();
    await wait(30);
    cube = goal === 'daisy' ? petalCube(3) : roundCube(goal, 1, Math.random, { alg: level.alg });
    if (my !== gen) return;
    view.render(cube);
    const first = nextTurn(cube);
    setLot(first.lots[0]);
    locked = true; setState();
    await Promise.race([say([]), wait(pace(16000))]);
    let fresh = true; // dải thẻ đầu tiên đã vẽ sẵn
    const reached = (c) => (goal === 'daisy' ? analyse(c).petals === 4 : analyse(c).goals[goal]);
    while (!destroyed && my === gen && !reached(cube)) {
      const t = nextTurn(cube);
      for (const l of t.lots) {
        if (!fresh) setLot(l);
        fresh = false;
        locked = true; setState();
        for (; k < cards.length; k++) {
          if (destroyed || my !== gen) return;
          const m = cards[k];
          drawStrip();
          speech.say(BUTTONS[m].line);
          await wait(pace(450));
          cube = applyAlg(cube, m);
          await view.turn(m, cube);
          await wait(pace(750));
        }
        drawStrip();
      }
    }
    if (!destroyed && my === gen) finish(`rubik.step.goal.${goal}`);
  }

  // ---------- 🌸 Đưa một cánh lên ----------
  async function petalStart(my) {
    locked = true; setState(); prep();
    await wait(30);
    cube = petalCube(level.moves);
    if (my !== gen) return;
    view.render(cube);
    dist = tokens(nextTurn(cube).alg).length;
    hud.innerHTML = `<div class="rk-steps"><div class="rk-petals">${'🌸'.repeat(3)}<span class="rk-petal-miss">❔</span></div></div>`;
    cards = []; k = 0;
    locked = false; setState();
    say([]);
  }
  async function petalPress(m) {
    const prev = cube;
    const nc = applyAlg(cube, m);
    sound.move();
    await busy(() => view.turn(m, nc));
    cube = nc;
    const a = analyse(cube);
    if (a.petals === 4) { hud.querySelector('.rk-petal-miss')?.replaceWith(Object.assign(document.createElement('span'), { textContent: '🌸' })); finish('rubik.step.goal.daisy'); return; }
    const t = a.petals + a.cross >= 3 && dist > 1 ? nextTurn(cube, { maxDepth: dist - 1 }) : null;
    if (t && tokens(t.alg).length < dist) { dist = tokens(t.alg).length; return; } // đang đi đúng hướng
    wrong++;
    setState();
    await busy(async () => {
      say('rubik.petal.wrong');
      await wait(pace(600));
      cube = prev;
      await view.turn(inverse(m), prev);
    });
    if (wrong >= 2) flashTurn(tokens(nextTurn(cube).alg)[0]);
  }

  // ---------- 🤝 Làm theo thẻ / 🌟 Tự làm ----------
  async function roundStart(my) {
    locked = true; setState(); prep();
    await wait(30);
    cube = roundCube(goal, rounds[round]);
    if (my !== gen) return;
    view.render(cube);
    setLot(nextTurn(cube).lots[0]);
    locked = false; setState();
    if (round === 0) say([]); else say('rubik.step.more');
  }
  async function cardPress(m) {
    const want = cards[k];
    if (m === want) {
      cube = applyAlg(cube, m);
      sound.move();
      clearFlash();
      await busy(() => view.turn(m, cube));
      k++; wrong = 0; hintLevel = 0; flashCard = -1;
      drawStrip();
      if (k === cards.length) afterStrip();
      return;
    }
    // Bấm sai: khối quay theo nút bé bấm, khoá nút, Cú nhắc, rồi khối tự quay lại (SPEC-rubik-tang 3.3).
    wrong++;
    sound.click();
    const prev = cube;
    await busy(async () => {
      await view.turn(m, applyAlg(cube, m));
      if (level.mode === 'self') say('rubik.step.tryAgain'); else say(['rubik.step.tryCard', BUTTONS[want].line]);
      await wait(pace(600));
      await view.turn(inverse(m), prev);
    });
    cube = prev;
    if (wrong >= 3) flashTurn(want);
  }
  function afterStrip() {
    if (analyse(cube).goals[goal]) {
      round++;
      if (round >= rounds.length) { finish(`rubik.step.goal.${goal}`); return; }
      sound.star();
      say(`rubik.step.goal.${goal}`);
      locked = true; setState();
      const my = gen;
      later(() => { if (my === gen) roundStart(my); }, pace(1800));
      return;
    }
    const before = lot;
    setLot(nextTurn(cube).lots[0]);
    say(lot === before ? 'rubik.step.again' : 'rubik.step.more');
  }

  wrap.addEventListener('click', (e) => {
    const t = e.target.closest('.rk-turn');
    if (!t || done || locked || view.busy || level.mode === 'watch') return; // đang khoá: bấm loạn không tính sai
    armIdle();
    if (level.mode === 'petal') petalPress(t.dataset.move);
    else cardPress(t.dataset.move);
  });

  function reset() {
    gen++;
    timers.forEach(clearTimeout); timers.clear();
    done = false; locked = true; wrong = 0; round = 0; cards = []; k = 0;
    introPending = true;
    clearFlash();
    setState();
    armIdle();
    const my = gen;
    if (level.mode === 'watch') watchRun(my);
    else if (level.mode === 'petal') petalStart(my);
    else roundStart(my);
  }
  reset();

  return {
    hint() {
      if (done || locked) return;
      armIdle();
      if (level.mode === 'petal') {
        const m = tokens(nextTurn(cube).alg)[0];
        flashTurn(m); speech.say(BUTTONS[m].line);
        return;
      }
      if (level.mode === 'watch') return;
      const m = cards[k];
      if (level.mode === 'follow') { flashTurn(m); speech.say(BUTTONS[m].line); return; }
      // Tự làm: 3 bậc — (1) thẻ tiếp theo sáng; (2) thẻ nhấp nháy + Cú đọc tên nước; (3) nút đúng nhấp nháy.
      hintLevel = Math.min(3, hintLevel + 1);
      flashCard = hintLevel >= 2 ? k : -1;
      drawStrip();
      if (hintLevel >= 2) speech.say(BUTTONS[m].line);
      if (hintLevel >= 3) flashTurn(m);
    },
    restart() { if (done) return; reset(); },
    destroy() { destroyed = true; done = true; gen++; timers.forEach(clearTimeout); timers.clear(); view.destroy(); },
  };
}
