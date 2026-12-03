// Điều khiển các màn Rubik R1–R3 (SPEC-rubik mục 4). Cùng giao diện với createLevel ở game.js:
// createRubikLevel(root, ctx) → { hint(), restart(), destroy() }. ctx: { lesson, level, index, speech, sound, hud, onWin }.

import { solved, move, moves, centerColor, OPPOSITE, FACES, FACE_AXES, KID_MOVES, inverse, isSolved, scramble, shortestSolution } from './rubik-model.js';
import { createPaintLevel } from './rubik-paint.js';
import { createStepLevel } from './rubik-steps.js';
import { createRealLevel } from './rubik-real.js';
import { createCubeView, RUBIK_HEX } from './rubik-view.js';
import { PRAISE } from '../content.js';

const COLORS = ['W', 'Y', 'G', 'B', 'R', 'O'];
const FACE_OF_COLOR = Object.fromEntries(FACES.map((f) => [FACE_AXES[f].color, f])); // khi khối đã giải
const T = { win: 900, flash: 2400, idle: 15000 };
const shuffle = (arr, rand = Math.random) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
const swatch = (c, extra = '') => `<span class="rk-sw ${extra}" data-color="${c}" style="--c:${RUBIK_HEX[c]}"></span>`;

// Tên câu thoại cho 4 nước của bé (mã câu không dùng dấu ').
const MOVE_LINE = { U: 'rubik.move.U', "U'": 'rubik.move.Ui', R: 'rubik.move.R', "R'": 'rubik.move.Ri' };
const MOVE_ICON = { U: '◀', "U'": '▶', R: '▲', "R'": '▼' };

export function createRubikLevel(root, ctx) {
  const { lesson, index, speech, sound, hud } = ctx;
  if (lesson.type === 'paint') return createPaintLevel(root, ctx);
  if (lesson.type === 'steps') return createStepLevel(root, ctx);
  if (lesson.type === 'real') return createRealLevel(root, ctx);
  root.innerHTML = `
    <div class="rk-wrap" id="board" data-level-state="playing">
      <div class="rk-view"></div>
      <button type="button" class="rk-arrow up" data-dir="up" aria-label="Lật khối lên">▲</button>
      <button type="button" class="rk-arrow down" data-dir="down" aria-label="Lật khối xuống">▼</button>
      <button type="button" class="rk-arrow left" data-dir="left" aria-label="Xoay khối sang trái">◀</button>
      <button type="button" class="rk-arrow right" data-dir="right" aria-label="Xoay khối sang phải">▶</button>
      <button type="button" class="rk-turn u-left" data-move="U" aria-label="Tầng trên quay sang trái">◀</button>
      <button type="button" class="rk-turn u-right" data-move="U'" aria-label="Tầng trên quay sang phải">▶</button>
      <button type="button" class="rk-turn r-up" data-move="R" aria-label="Mặt phải quay lên">▲</button>
      <button type="button" class="rk-turn r-down" data-move="R'" aria-label="Mặt phải quay xuống">▼</button>
    </div>`;
  const wrap = root.querySelector('.rk-wrap');
  const view = createCubeView(wrap.querySelector('.rk-view'), { onTap: (t) => onTap(t) });

  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  let idleT = null;
  function armIdle() {
    if (idleT) { clearTimeout(idleT); timers.delete(idleT); }
    idleT = later(() => { if (!done && !locked) say('rubik.idle'); armIdle(); }, T.idle);
  }

  let done, locked, wrong, st, destroyed = false, introPending = true;
  /** Nói câu thoại; lần đầu của màn thì đọc câu giới thiệu (level.say) trước, không lặp lại nếu trùng. */
  function say(ids) {
    let list = Array.isArray(ids) ? ids : [ids];
    if (introPending) {
      introPending = false;
      list = [ctx.level.say, ...list.filter((x) => x !== ctx.level.say)];
    }
    speech.say(list);
  }

  // ---------- tiện ích chung ----------
  const setState = () => { wrap.dataset.levelState = done ? 'won' : locked ? 'busy' : 'playing'; wrap.dataset.wrong = String(wrong); };
  const showArrows = (on) => wrap.classList.toggle('no-view', !on);
  function flashArrow(dir) {
    const b = wrap.querySelector(`.rk-arrow[data-dir=${dir}]`);
    wrap.querySelectorAll('.rk-arrow.flash').forEach((x) => x.classList.remove('flash'));
    b?.classList.add('flash');
    later(() => b?.classList.remove('flash'), T.flash);
  }
  function finish() {
    done = true;
    setState();
    sound.star();
    later(() => ctx.onWin(), T.win);
  }
  /** Bậc gợi ý chung (SPEC 5.6): sai 1 nhắc nhẹ, sai 2 nhắc cách làm, sai 3+ chỉ chỗ đúng. */
  function wrongStep(remind, show) {
    wrong++;
    setState();
    if (wrong === 1) say('common.tryOther');
    else if (wrong === 2) remind();
    else show();
  }
  async function busy(fn) { locked = true; setState(); try { await fn(); } finally { locked = false; if (!destroyed) setState(); } }
  const wait = (ms) => new Promise((r) => later(r, ms));
  function flashTurn(m) {
    const b = wrap.querySelector(`.rk-turn[data-move="${m}"]`);
    wrap.querySelectorAll('.rk-turn.flash').forEach((x) => x.classList.remove('flash'));
    b?.classList.add('flash');
    later(() => b?.classList.remove('flash'), T.flash);
  }

  wrap.addEventListener('click', async (e) => {
    const t = e.target.closest('.rk-turn');
    if (t) {
      if (done || locked || view.busy) return; // đang quay thì không nhận thêm (RA09)
      armIdle();
      st.turn?.(t.dataset.move);
      return;
    }
    const b = e.target.closest('.rk-arrow');
    if (!b || done || locked || view.busy) return;
    sound.click();
    armIdle();
    await view.rotateView(b.dataset.dir);
  });
  hud.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b || done || locked) return;
    armIdle();
    st.pick?.(b.dataset.pick, b);
  });

  function onTap(t) {
    if (done || locked) return;
    armIdle();
    st.tap?.(t);
  }

  // ---------- R1. Màu Rubik ----------
  function colorsTour() {
    const seen = new Set();
    const draw = () => {
      hud.innerHTML = `<div class="rk-seen">${COLORS.map((c) => swatch(c, seen.has(c) ? 'on' : '')).join('')}</div>`;
    };
    view.render(solved());
    draw();
    return {
      tap({ color }) {
        sound.click();
        seen.add(color);
        draw();
        if (seen.size === COLORS.length) { say(`rubik.color.${color}`); finish(); return; }
        say(`rubik.color.${color}`);
      },
      hint() {
        const c = COLORS.find((x) => !seen.has(x));
        const face = FACE_OF_COLOR[c];
        if (view.visible(face)) { say(`rubik.find.${c}`); view.flashSticker(face, 4); }
        else { say('rubik.useArrows'); flashArrow(view.dirToShow(face)); }
      },
    };
  }

  function colorsFind() {
    const order = shuffle(COLORS);
    let k = 0;
    const draw = () => { hud.innerHTML = `<div class="rk-target">${swatch(order[k], 'big')}<b>${k + 1}/6</b></div>`; };
    const ask = () => { draw(); say(`rubik.find.${order[k]}`); };
    const showWay = () => {
      const face = FACE_OF_COLOR[order[k]];
      if (view.visible(face)) view.flashSticker(face, 4);
      else { say('rubik.hidden'); flashArrow(view.dirToShow(face)); }
    };
    view.render(solved());
    later(ask, 0);
    return {
      tap({ color }) {
        if (color === order[k]) {
          sound.star();
          wrong = 0;
          k++;
          if (k === order.length) { finish(); return; }
          say([praise()]);
          later(ask, 700);
          return;
        }
        sound.click();
        const hidden = !view.visible(FACE_OF_COLOR[order[k]]);
        wrongStep(() => (hidden ? (say('rubik.hidden'), flashArrow(view.dirToShow(FACE_OF_COLOR[order[k]]))) : say(`rubik.find.${order[k]}`)), showWay);
      },
      hint: showWay,
    };
  }

  // ---------- R2. Mặt đối diện ----------
  function oppositePairs() {
    // [màu đang thấy, bạn đối diện, các lần xoay hướng nhìn để thấy bạn đối diện]
    const pairs = [['W', 'Y', ['up']], ['G', 'B', ['left', 'left']], ['R', 'O', ['right']]];
    let k = 0;
    view.render(solved());
    const drawPair = () => {
      const [a, b] = pairs[k];
      hud.innerHTML = `<div class="rk-pair">${swatch(a, 'big')}<span class="rk-link">⇅</span>${swatch(b, 'big')}</div>`;
    };
    async function present() {
      await busy(async () => {
        await view.resetView();
        drawPair();
        say(`rubik.pair.${pairs[k][0]}${pairs[k][1]}`);
        await new Promise((r) => later(r, 1400));
        for (const d of pairs[k][2]) { if (destroyed) return; await view.rotateView(d); }
      });
    }
    later(present, 0);
    return {
      tap({ color }) {
        const target = pairs[k][1];
        if (color === target) {
          sound.star();
          wrong = 0;
          k++;
          if (k === pairs.length) { finish(); return; }
          say(praise());
          later(present, 800);
          return;
        }
        sound.click();
        wrongStep(() => say(`rubik.pair.${pairs[k][0]}${pairs[k][1]}`), () => {
          const f = FACE_OF_COLOR[target];
          if (view.visible(f)) view.flashSticker(f, 4); else flashArrow(view.dirToShow(f));
        });
      },
      hint() { const f = FACE_OF_COLOR[pairs[k][1]]; if (view.visible(f)) view.flashSticker(f, 4); else flashArrow(view.dirToShow(f)); },
    };
  }

  function oppositeQuiz() {
    const order = shuffle(COLORS);
    let k = 0;
    let choices = [];
    view.render(solved());
    const draw = () => {
      const x = order[k];
      const others = shuffle(COLORS.filter((c) => c !== x && c !== OPPOSITE[x])).slice(0, 2);
      choices = shuffle([OPPOSITE[x], ...others]);
      hud.innerHTML = `
        <div class="rk-quiz">
          <div class="rk-ask">${swatch(x, 'big')}<span class="rk-link">⇅</span><span class="rk-q">?</span></div>
          <div class="rk-choices">${choices.map((c) => `<button type="button" class="rk-choice" data-pick="${c}" aria-label="${c}">${swatch(c)}</button>`).join('')}</div>
          <b class="rk-count">${k + 1}/6</b>
        </div>`;
      say(`rubik.ask.${x}`);
    };
    later(draw, 0);
    return {
      async pick(c, btn) {
        const x = order[k];
        if (c === OPPOSITE[x]) {
          sound.star();
          wrong = 0;
          btn.classList.add('right');
          // Cho bé thấy bạn đối diện trên khối.
          await busy(async () => {
            const f = FACE_OF_COLOR[c];
            if (!view.visible(f)) await view.rotateView(view.dirToShow(f));
            view.flashSticker(f, 4);
            await new Promise((r) => later(r, 600));
          });
          k++;
          if (k === order.length) { finish(); return; }
          say(praise());
          later(draw, 700);
          return;
        }
        sound.click();
        btn.classList.add('wrong');
        wrongStep(() => say('rubik.oppRule'), () => {
          hud.querySelector(`.rk-choice[data-pick="${OPPOSITE[x]}"]`)?.classList.add('flash');
          say('rubik.oppRule');
        });
      },
      tap() { say(`rubik.ask.${order[k]}`); },
      hint() { hud.querySelector(`.rk-choice[data-pick="${OPPOSITE[order[k]]}"]`)?.classList.add('flash'); say('rubik.oppRule'); },
    };
  }

  // ---------- R3. Ô giữa ----------
  const MIX = ['U', 'R', 'F', "U'", "R'", "F'"];
  function mixSeq(n) {
    const seq = [];
    while (seq.length < n) {
      const m = MIX[Math.floor(Math.random() * MIX.length)];
      const prev = seq[seq.length - 1];
      if (prev && m[0] === prev[0]) continue; // không xoay cùng một tầng hai lần liền
      seq.push(m);
    }
    return seq;
  }

  function centersTap() {
    const order = ['F', 'U', 'R'];
    let k = -1;
    showArrows(false);
    let cube = solved();
    view.render(cube);
    hud.innerHTML = '<div class="rk-target"><span class="rk-centerdot"></span></div>';
    later(async () => {
      await busy(async () => {
        say('rubik.centers.watch'); // lần đầu: câu giới thiệu của màn chính là câu này
        await new Promise((r) => later(r, 900));
        for (const m of mixSeq(4)) {
          if (destroyed) return;
          cube = moves(cube, [m]);
          await view.turn(m, cube);
          await new Promise((r) => later(r, 150));
        }
      });
      say(['rubik.centers.rule', 'rubik.tapCenter.F']);
      k = 0;
    }, 300);
    return {
      tap({ face, index }) {
        if (k < 0) return;
        if (face === order[k] && index === 4) {
          sound.star();
          wrong = 0;
          view.highlight(null);
          k++;
          if (k === order.length) { finish(); return; }
          say([praise(), `rubik.tapCenter.${order[k]}`]);
          return;
        }
        sound.click();
        wrongStep(() => say(['rubik.centerHint', `rubik.tapCenter.${order[k]}`]), () => { view.highlight(order[k]); view.flashSticker(order[k], 4); });
      },
      hint() { if (k >= 0) { view.highlight(order[k]); view.flashSticker(order[k], 4); say('rubik.centerHint'); } },
    };
  }

  function centersColor() {
    showArrows(false);
    const cube = moves(solved(), mixSeq(6));
    view.render(cube);
    const rounds = [['F', []], ['U', []], ['R', []], ['B', ['left', 'left']]];
    let k = 0;
    const palette = () => {
      hud.innerHTML = `<div class="rk-palette">${COLORS.map((c) => `<button type="button" class="rk-choice" data-pick="${c}" aria-label="${c}">${swatch(c)}</button>`).join('')}</div>
        <b class="rk-count">${k + 1}/4</b>`;
    };
    async function next() {
      await busy(async () => {
        for (const d of rounds[k][1]) { if (destroyed) return; await view.rotateView(d); }
      });
      view.highlight(rounds[k][0]);
      palette();
      say(k === 0 ? 'rubik.centers.2' : 'rubik.whichColor');
    }
    later(next, 0);
    return {
      pick(c, btn) {
        const face = rounds[k][0];
        if (c === centerColor(cube, face)) {
          sound.star();
          wrong = 0;
          btn.classList.add('right');
          k++;
          if (k === rounds.length) { view.highlight(null); finish(); return; }
          say(praise());
          later(next, 700);
          return;
        }
        sound.click();
        btn.classList.add('wrong');
        wrongStep(() => say('rubik.whichColor'), () => view.flashSticker(face, 4));
      },
      tap() { say('rubik.whichColor'); },
      hint() { view.flashSticker(rounds[k][0], 4); say('rubik.whichColor'); },
    };
  }

  // ---------- R5. Xoay tầng ----------
  function turnsTry() {
    let cube = solved();
    const tried = new Set();
    view.render(cube);
    const draw = () => { hud.innerHTML = `<div class="rk-tried">${KID_MOVES.map((m) => `<span class="rk-mv ${tried.has(m) ? 'on' : ''}" data-move="${m}">${MOVE_ICON[m]}</span>`).join('')}</div>`; };
    draw();
    return {
      async turn(m) {
        sound.move();
        say(MOVE_LINE[m]);
        cube = move(cube, m);
        await busy(() => view.turn(m, cube));
        tried.add(m);
        draw();
        if (tried.size === KID_MOVES.length) finish();
      },
      hint() { flashTurn(KID_MOVES.find((x) => !tried.has(x)) ?? 'U'); },
    };
  }

  /** Cú xáo n nước, bé đưa về như cũ; lặp `rounds` lần. strict = màn thử thách (chỉ gợi ý khi bấm 💡). */
  function turnsRestore(n, rounds, strict) {
    let r = 0, cube = solved(), roundStart = null, history = [], kidMoves = 0, dist = n;
    const usedFirst = [];
    view.render(cube);
    const drawHud = () => {
      hud.innerHTML = `<div class="rk-round"><b class="rk-count">${r + 1}/${rounds}</b>
        <button type="button" class="btn rk-undo" data-pick="undo" ${history.length ? '' : 'disabled'} aria-label="Lùi một nước">↩ Lùi một nước</button></div>`;
    };
    drawHud();
    async function startRound() {
      await busy(async () => {
        cube = solved();
        view.render(cube);
        history = []; kidMoves = 0;
        drawHud();
        let sc = scramble(n);
        for (let a = 0; a < 30 && usedFirst.includes(sc.seq[0]); a++) sc = scramble(n); // mỗi lần một kiểu xoay khác
        usedFirst.push(sc.seq[0]);
        say('rubik.watch');
        await wait(900);
        for (const m of sc.seq) {
          if (destroyed) return;
          cube = move(cube, m);
          await view.turn(m, cube);
          await wait(250);
        }
        roundStart = cube;
        dist = n;
      });
      if (destroyed) return;
      wrap.dataset.round = String(r + 1);
      say('rubik.yourTurn');
    }
    later(startRound, 0);
    return {
      async turn(m) {
        if (!roundStart) return;
        const prev = cube;
        cube = move(cube, m);
        history.push({ cube: prev, m });
        kidMoves++;
        sound.move();
        await busy(() => view.turn(m, cube));
        drawHud();
        if (isSolved(cube)) {
          sound.star();
          wrong = 0;
          const fewest = kidMoves === n;
          r++;
          roundStart = null;
          if (r === rounds) { if (fewest) say('rubik.fewest'); finish(); return; }
          say(fewest ? 'rubik.fewest' : 'rubik.solved');
          later(startRound, 1300);
          return;
        }
        const sol = shortestSolution(cube, 5);
        if (!sol) { dist = 99; say('rubik.tooMixed'); return; }
        if (sol.length < dist) { dist = sol.length; return; } // đang đi đúng hướng
        dist = sol.length;
        // Xoay sai: không phạt, chỉ nhắc dần (thử thách thì không tự nhấp nháy mũi tên)
        wrongStep(() => say('rubik.undoTip'), () => (strict ? say('rubik.undoTip') : (flashTurn(sol[0]), say('rubik.turnBack'))));
      },
      async pick(p) {
        if (p !== 'undo' || !history.length) return;
        const last = history.pop();
        await busy(() => view.turn(inverse(last.m), last.cube));
        cube = last.cube;
        dist = shortestSolution(cube, 5)?.length ?? 99;
        drawHud();
      },
      restartRound() {
        if (!roundStart) return;
        cube = roundStart;
        view.render(cube);
        history = []; kidMoves = 0; dist = n; wrong = 0;
        setState();
        drawHud();
        say('common.restart');
      },
      hint() {
        const sol = shortestSolution(cube, 5);
        if (sol?.length) { flashTurn(sol[0]); say(MOVE_LINE[sol[0]]); } else if (!sol) say('rubik.tooMixed');
      },
    };
  }

  function turnsMatch() {
    const targets = shuffle(KID_MOVES);
    let k = 0, cube = solved();
    hud.innerHTML = '<div class="rk-pic"><span class="rk-cap">Hình</span><div class="rk-mini"></div><b class="rk-count">1/4</b></div>';
    const mini = createCubeView(hud.querySelector('.rk-mini'));
    const show = () => {
      cube = solved();
      view.render(cube);
      mini.render(move(solved(), targets[k]));
      hud.querySelector('.rk-count').textContent = `${k + 1}/4`;
      wrap.dataset.target = targets[k];
    };
    show();
    return {
      async turn(m) {
        cube = move(cube, m);
        sound.move();
        await busy(() => view.turn(m, cube));
        if (m === targets[k]) {
          sound.star();
          wrong = 0;
          k++;
          if (k === targets.length) { finish(); return; }
          say(['rubik.likePic']);
          await busy(() => wait(900));
          show();
          return;
        }
        wrong++;
        setState();
        say('rubik.notLikePic');
        if (wrong >= 3) flashTurn(targets[k]);
        await busy(async () => { await wait(500); cube = move(cube, inverse(m)); await view.turn(inverse(m), cube); });
      },
      hint() { flashTurn(targets[k]); },
      cleanup() { mini.destroy(); },
    };
  }

  const MAKERS = {
    colors: [colorsTour, colorsFind], opposite: [oppositePairs, oppositeQuiz], centers: [centersTap, centersColor],
    turns: [turnsTry, () => turnsRestore(1, 3, false), () => turnsRestore(2, 3, false), turnsMatch, () => turnsRestore(3, 2, true)],
  };

  function reset() {
    timers.forEach(clearTimeout); timers.clear();
    st?.cleanup?.();
    done = false; locked = false; wrong = 0;
    showArrows(lesson.type !== 'turns'); // R5: không xoay hướng nhìn (SPEC-rubik 3.2)
    wrap.classList.toggle('turns', lesson.type === 'turns');
    view.highlight(null);
    view.resetView();
    introPending = true;
    st = MAKERS[lesson.type][index]();
    setState();
    armIdle();
    // Màn không tự hỏi ngay (R1 màn 1) thì đọc câu giới thiệu.
    later(() => { if (introPending) say([]); }, 60);
  }

  reset();

  return {
    hint() { if (done || locked) return; armIdle(); st.hint?.(); },
    restart() { if (done) return; if (st.restartRound) st.restartRound(); else reset(); },
    destroy() { destroyed = true; done = true; timers.forEach(clearTimeout); timers.clear(); st?.cleanup?.(); view.destroy(); },
  };
}
