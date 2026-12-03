// Màn GIẢI KHỐI THẬT (SPEC-rubik-that mục 5) + bài "Giải Rubik là gì?" (mục 8). Không chứa thuật toán:
// trường hợp, hình mẫu, mô phỏng "đến khi" đều lấy từ rubik-cases.js. App không biết khối thật → không chấm đúng sai.
// Cùng giao diện createLevel: createRealLevel(root, ctx) → { hint(), restart(), destroy() }.
//
// Mỗi viên: prep (đặt khối đầu viên) → choose (khối của con giống hình nào?) → do (từng thẻ: khối mẫu quay một nước
// rồi dừng; bé xoay khối thật, bấm Xong) → check (hình mục tiêu + câu hỏi: Được rồi / Xong cả bước / Chưa được).

import { solved, applyAlg, turn as turnCube, presses, inverse, KID_MOVES, scramble } from './rubik-model.js';
import { ALGS } from './rubik-solver.js';
import { CASES, caseById, sampleOf, showMask, untilDo } from './rubik-cases.js';
import { solved as solvedCube } from './rubik-model.js';
import { createCubeView, RUBIK_HEX } from './rubik-view.js';
import { BUTTONS, ALG_NAMES } from './rubik-steps.js';

const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const pace = (ms) => (reduced() ? Math.min(ms, 100) : ms);
const rep = (s, k) => Array(k).fill(s).join(' ');

/** Câu đặt khối đầu viên; viên "kẹt" có câu riêng (SPEC 4.3 D, 4.4 C). */
const PREP = { daisy: 'rubik.real.prep.daisy', layer1: 'rubik.real.prep.layer1', layer2: 'rubik.real.prep.layer2', solved: 'rubik.real.prep.solved' };
const STUCK_CARD = {
  'layer1.D': { move: 'y', say: 'rubik.real.until.stuckCorner' },
  'layer2.C': { move: 'y', say: 'rubik.real.until.stuckEdge' },
};
/** Bước làm theo viên (hỏi "được thêm một viên chưa?") hay theo hình (tầng 3: nhìn lại hình). */
const BY_PIECE = { daisy: true, cross: true, layer1: true, layer2: true };
/** Tầng 3: nhận ra trường hợp bằng hình NHÌN TỪ TRÊN XUỐNG (mặt trên + hàng trên 4 mặt bên), phía con ở dưới (SPEC 4.5). */
const TOP_VIEW = { ycross: true, yface: true, ycorners: true, solved: true };
const GREY = '#d3d7db';
/** Hình nhìn từ trên (SVG vuông): giữa là mặt trên 3×3, bốn bên là hàng trên của các mặt bên; phía con ở dưới. */
const TV = (() => { const st = 8, g = 2, cell = (100 - 2 * st - 4 * g) / 3; return { pos: [0, st + g, st + 2 * g + cell, st + 3 * g + 2 * cell, st + 4 * g + 3 * cell], size: [st, cell, cell, cell, st] }; })();
export function topViewHtml(cube, mask) {
  let rects = '';
  for (const st of cube) {
    if (st.p[1] !== 1) continue;
    const [x, , z] = st.p;
    const [nx, ny, nz] = st.n;
    let r, c;
    if (ny === 1) { r = z + 2; c = x + 2; }
    else if (nz === 1) { r = 4; c = x + 2; }
    else if (nz === -1) { r = 0; c = x + 2; }
    else if (nx === -1) { r = z + 2; c = 0; }
    else { r = z + 2; c = 4; }
    const grey = mask && !mask.has(`${st.p.join(',')}|${st.n.join(',')}`);
    rects += `<rect x="${TV.pos[c].toFixed(2)}" y="${TV.pos[r].toFixed(2)}" width="${TV.size[c].toFixed(2)}" height="${TV.size[r].toFixed(2)}" rx="2.5" fill="${grey ? GREY : RUBIK_HEX[st.c]}" stroke="#2b2b2b" stroke-width="1.4"/>`;
  }
  return `<svg class="rk-top" viewBox="-1 -1 102 102" aria-hidden="true">${rects}</svg>`;
}

function algGroup(alg, repeat) {
  const moves = presses(rep(alg, repeat));
  if (alg === 'F2 y') return { kind: 'alg', name: 'Lật cánh rồi quay khối', moves };
  const k = Object.keys(ALGS).find((x) => ALGS[x] === alg);
  if (k) return { kind: 'alg', name: `${ALG_NAMES[k]}${repeat > 1 ? ` × ${repeat}` : ''}`, moves };
  return { kind: 'free', name: '', moves };
}
/** Danh sách thẻ của một trường hợp: thẻ "đến khi" (viền nét đứt) rồi các nước của công thức. */
function cardsOf(step, kase) {
  const out = [];
  const stuck = STUCK_CARD[`${step}.${kase.id}`];
  if (stuck) out.push({ kind: 'until', ...stuck, cond: null });
  for (const s of kase.setup) out.push({ kind: 'until', move: s.move, say: s.say, cond: s.until });
  const g = algGroup(kase.alg, kase.repeat);
  g.moves.forEach((m, i) => out.push({ kind: 'move', move: m, group: g.name, gi: i, glen: g.moves.length }));
  return out;
}

export function createRealLevel(root, ctx) {
  const { level, speech, sound, hud } = ctx;
  root.innerHTML = `
    <div class="rk-wrap real" id="board" data-level-state="busy" data-state="">
      <div class="rk-view"></div>
      <div class="rk-cases" hidden></div>
      <div class="rk-you">⬇ Phía con</div>
      <div class="rk-topmini" hidden></div>
      <div class="rk-replay" hidden>
        <button type="button" class="btn" data-act="replay" aria-label="Xem lại">▶ Xem lại</button>
        <button type="button" class="btn" data-act="slow" aria-label="Quay chậm">🐢</button>
      </div>
    </div>`;
  const wrap = root.querySelector('.rk-wrap');
  const view = createCubeView(wrap.querySelector('.rk-view'));
  const casesEl = wrap.querySelector('.rk-cases');
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const wait = (ms) => new Promise((r) => later(r, ms));
  let minis = [];
  let destroyed = false, done = false, busyNow = false, introPending = true, gen = 0;
  let firstCase = null, state = '', kase = null, cards = [], k = 0, states = [], masks = [], pieces = 0, notYet = 0, target = null, onCardsDone = null;

  function say(ids) {
    let list = Array.isArray(ids) ? ids : [ids];
    if (introPending) { introPending = false; list = [level.say, ...list.filter((x) => x !== level.say)]; }
    return speech.say(list);
  }
  function setState(s) {
    if (s !== undefined) state = s;
    wrap.dataset.state = state;
    wrap.dataset.levelState = done ? 'won' : busyNow ? 'busy' : 'playing';
    wrap.dataset.card = String(k);
    wrap.dataset.case = kase?.id ?? '';
    persist();
  }
  /** Lưu bài đang dở (SPEC-rubik-that mục 5): đủ để dựng lại khối mẫu đúng thẻ đang làm. */
  function persist() {
    if (!level.step || !ctx.store || done || !['prep', 'choose', 'do', 'check'].includes(state)) return;
    const x = { lesson: ctx.lesson.id, index: ctx.index, state, first: firstCase, cur: kase?.id ?? null, k, pieces };
    const old = ctx.store.realSave;
    if (old && JSON.stringify(old) === JSON.stringify(x)) return;
    ctx.store.saveReal(x);
  }
  async function busy(fn) { busyNow = true; setState(); try { await fn(); } finally { busyNow = false; if (!destroyed) setState(); } }
  /** Vẽ khối mẫu (và hình nhìn từ trên ở góc nếu là tầng 3). */
  function drawTop(cube, mask) {
    const el = wrap.querySelector('.rk-topmini');
    if (!TOP_VIEW[level.step] || state === 'choose') { el.hidden = true; return; }
    el.hidden = false;
    el.innerHTML = topViewHtml(cube, mask) + '<span class="rk-top-you">⬇ Phía con</span>';
  }
  function model(cube, mask) { view.setMask(mask); view.render(cube); drawTop(cube, mask); }
  function clearMinis() { minis.forEach((m) => m.destroy()); minis = []; casesEl.innerHTML = ''; casesEl.hidden = true; }
  function showMain(on) { wrap.querySelector('.rk-view').hidden = !on; wrap.querySelector('.rk-you').hidden = !on; }
  function finish(line) {
    done = true;
    ctx.store?.clearReal();
    setState('won');
    sound.star();
    if (line) say(line);
    later(() => ctx.onWin(), pace(1400));
  }

  // ---------- Dải thẻ + Xong ----------
  function stripHtml() {
    const groups = [];
    cards.forEach((c, i) => {
      const name = c.kind === 'until' ? 'Đặt khối' : c.group;
      const kind = c.kind === 'until' ? 'setup' : (c.group ? 'alg' : 'free');
      let g = groups[groups.length - 1];
      if (!g || g.name !== name || g.kind !== kind) { g = { name, kind, items: [] }; groups.push(g); }
      const b = BUTTONS[c.move];
      const cls = [i < k ? 'ok' : '', i === k ? 'on' : '', c.kind === 'until' ? 'until' : ''].join(' ');
      g.items.push(`<span class="rk-card ${cls}" data-i="${i}" style="--bc:${b.bc};--bg:${b.bg}" aria-label="${b.name}">${c.kind === 'until' ? `🔄${b.icon}` : b.icon}</span>`);
    });
    return groups.map((g) => `<div class="rk-grp ${g.kind}">${g.name ? `<span class="rk-grp-name">${g.name}</span>` : ''}<div class="rk-cards">${g.items.join('')}</div></div>`).join('');
  }
  function drawDo() {
    const c = cards[k];
    const round = c?.kind === 'move' && kase.repeat > 1 ? `<b class="rk-count">lần ${Math.floor(c.gi / (c.glen / kase.repeat)) + 1}/${kase.repeat}</b>` : '';
    hud.innerHTML = `
      <div class="rk-steps real">
        ${round}
        <div class="rk-strip">${stripHtml()}</div>
        <div class="rk-do-row">
          <button type="button" class="btn rk-back" data-act="back" ${k ? '' : 'disabled'}>↩ Lùi thẻ</button>
          <button type="button" class="btn primary rk-done" data-act="done">Xong ✓</button>
        </div>
      </div>`;
    hud.querySelector('.rk-card.on')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    setState();
  }
  /** Phát hoạt ảnh của thẻ k trên khối mẫu (từ trạng thái trước thẻ). */
  async function playCard() {
    const c = cards[k];
    if (!c) return;
    const my = gen;
    await busy(async () => {
      view.setMask(masks[k]);
      model(states[k], masks[k]);
      speech.say(c.kind === 'until' ? c.say : BUTTONS[c.move].line);
      await wait(pace(500));
      let cur = states[k];
      const steps = c.kind === 'until' ? (c.cond ? untilDo(cur, c.move, (x) => c.cond(x, target)).count : 1) : 1;
      for (let i = 0; i < steps && my === gen && !destroyed; i++) {
        cur = turnCube(cur, c.move);
        await view.turn(c.move, cur, level.step ? showMask(level.step, cur, target) : null);
        drawTop(cur, level.step ? showMask(level.step, cur, target) : null);
        await wait(pace(250));
      }
    });
  }
  /** Chạy một dải thẻ trên khối mẫu `start`; gọi then() khi bé bấm Xong thẻ cuối. */
  function runCards(list, start, then, startK = 0) {
    cards = list; k = startK; onCardsDone = then;
    states = [start]; masks = [level.step ? showMask(level.step, start, target) : null];
    for (const c of list) {
      const prev = states[states.length - 1];
      let next = prev;
      if (c.kind === 'until') next = c.cond ? untilDo(prev, c.move, (x) => c.cond(x, target)).cube : turnCube(prev, c.move);
      else next = turnCube(prev, c.move);
      states.push(next);
      masks.push(level.step ? showMask(level.step, next, target) : null);
    }
    clearMinis(); showMain(true);
    wrap.querySelector('.rk-replay').hidden = false;
    setState('do');
    drawDo();
    playCard();
  }
  function onDone() {
    sound.click();
    k++;
    if (k >= cards.length) { wrap.querySelector('.rk-replay').hidden = true; model(states[k], masks[k]); onCardsDone?.(); return; }
    drawDo();
    playCard();
  }
  function onBack() {
    if (!k) return;
    k--;
    const c = cards[k];
    drawDo();
    model(states[k], masks[k]);
    // Khối thật: nếu đã xoay rồi thì xoay ngược lại
    if (c.kind === 'move') speech.say(['rubik.real.undo', BUTTONS[inverse(c.move)].line]);
  }

  // ---------- Một viên: prep → choose → do → check ----------
  const allowed = () => CASES[level.step].filter((x) => !level.cases || level.cases.includes(x.id));
  function prep() {
    kase = null; target = null; firstCase = null; // notYet giữ nguyên: "Chưa được" lần 2 của cùng viên → nhờ bố mẹ
    const line = level.prep ?? PREP[level.step];
    if (!line) { choose(); return; }
    clearMinis(); showMain(true);
    wrap.querySelector('.rk-replay').hidden = true;
    const first = sampleOf(level.step, allowed()[0].id);
    view.setMask(showMask(level.step, first.cube, first.target));
    view.render(first.cube);
    hud.innerHTML = `<div class="rk-steps real"><p class="rk-ask">🧊 Con đặt khối như Cú nói, rồi bấm Xong</p>
      <button type="button" class="btn primary rk-done" data-act="prepped">Xong ✓</button></div>`;
    setState('prep');
    say(line);
  }
  function choose() {
    clearMinis(); showMain(false);
    wrap.querySelector('.rk-topmini').hidden = true;
    wrap.querySelector('.rk-replay').hidden = true;
    const list = allowed();
    casesEl.hidden = false;
    const top = TOP_VIEW[level.step];
    casesEl.dataset.n = String(list.length + (top ? 1 : 0));
    casesEl.classList.toggle('top', Boolean(top));
    casesEl.innerHTML = list.map((x) => `<button type="button" class="rk-case" data-case="${x.id}" aria-label="${x.name}"><span class="rk-case-cube"></span><span class="rk-case-name">${x.name}</span></button>`).join('')
      + (top ? '<button type="button" class="rk-case goal" data-act="stepdone" aria-label="Xong bước này"><span class="rk-case-cube"></span><span class="rk-case-name">🏁 Giống hình này: xong bước!</span></button>' : '');
    list.forEach((x) => {
      const s = sampleOf(level.step, x.id);
      const holder = casesEl.querySelector(`[data-case="${x.id}"] .rk-case-cube`);
      const mask = showMask(level.step, s.cube, s.target);
      if (top) { holder.innerHTML = topViewHtml(s.cube, mask); return; }
      const v = createCubeView(holder);
      v.setMask(mask);
      v.render(s.cube);
      minis.push(v);
    });
    if (top) {
      const goal = applyAlg(solvedCube(), 'z2');
      casesEl.querySelector('.goal .rk-case-cube').innerHTML = topViewHtml(goal, showMask(level.step, goal, null));
    }
    hud.innerHTML = `<div class="rk-steps real"><p class="rk-ask">${top ? 'Con nhìn mặt trên, phía con ở dưới hình.' : 'Khối của con giống hình nào?'}</p></div>`;
    setState('choose');
    say('rubik.real.ask');
  }
  function pickCase(id) {
    kase = caseById(level.step, id);
    firstCase = id;
    const s = sampleOf(level.step, id);
    target = s.target;
    sound.click();
    say(kase.say);
    startCase(s.cube);
  }
  function startCase(cube, startK = 0) {
    runCards(cardsOf(level.step, kase), cube, () => {
      // C → A, E → A: khối giờ giống hình A, làm tiếp luôn
      if (kase.next) { kase = caseById(level.step, kase.next); say(['rubik.real.nowLike', kase.say]); startCase(states[states.length - 1]); return; }
      check();
    }, startK);
  }
  /** Khối mẫu sau khi làm hết các thẻ của trường hợp (dùng khi dựng lại chuỗi C → A lúc làm tiếp). */
  function endOf(step, kz, cube) {
    let c = cube;
    for (const x of cardsOf(step, kz)) c = x.kind === 'until' && x.cond ? untilDo(c, x.move, (y) => x.cond(y, target)).cube : turnCube(c, x.move);
    return c;
  }
  /** Vào lại bài đang dở: hỏi Tiếp tục / Làm lại từ đầu. */
  function resumePrompt(sv) {
    clearMinis(); showMain(true);
    wrap.querySelector('.rk-replay').hidden = true;
    if (sv.first) { const sm = sampleOf(level.step, sv.first); model(sm.cube, showMask(level.step, sm.cube, sm.target)); }
    hud.innerHTML = `<div class="rk-steps real"><p class="rk-ask">Con đang làm dở bài này${sv.state === 'do' ? ` (thẻ ${sv.k + 1})` : ''}.</p>
      <button type="button" class="btn primary rk-done" data-act="resume">▶ Làm tiếp</button>
      <button type="button" class="btn" data-act="fresh">🔄 Làm lại từ đầu</button></div>`;
    state = 'resume';
    setState();
    say('rubik.real.resume');
    actions.resume = () => {
      sound.click();
      pieces = sv.pieces;
      if (!sv.first || sv.state === 'prep' || sv.state === 'choose') { if (sv.state === 'choose') choose(); else prep(); return; }
      const sm = sampleOf(level.step, sv.first);
      target = sm.target; firstCase = sv.first;
      kase = caseById(level.step, sv.first);
      let start = sm.cube;
      if (sv.cur && sv.cur !== sv.first) { start = endOf(level.step, kase, start); kase = caseById(level.step, sv.cur); }
      if (sv.state === 'check') { startCase(start, cardsOf(level.step, kase).length - 1); onDone(); return; }
      startCase(start, Math.min(sv.k, cardsOf(level.step, kase).length - 1));
    };
    actions.fresh = () => { sound.click(); ctx.store?.clearReal(); prep(); };
  }
  function check() {
    showMain(true);
    const byPiece = BY_PIECE[level.step];
    const enough = level.pieces && pieces + 1 >= level.pieces;
    hud.innerHTML = `<div class="rk-steps real">
      <p class="rk-ask">${byPiece ? 'Khối của con đã được chưa?' : 'Giờ khối của con giống hình nào?'}</p>
      ${byPiece ? `<button type="button" class="btn primary" data-act="ok">🌸 Được rồi${enough ? '' : ', làm tiếp'}</button>` : '<button type="button" class="btn primary" data-act="again">👀 Nhìn lại hình</button>'}
      ${byPiece && !level.pieces ? `<button type="button" class="btn" data-act="stepdone">🏁 ${{ daisy: 'Đủ 4 cánh rồi!', cross: 'Đủ 4 cạnh trắng rồi!', layer1: 'Đủ 4 góc trắng rồi!', layer2: 'Đủ tầng giữa rồi!' }[level.step]}</button>` : ''}
      <button type="button" class="btn" data-act="notyet">Chưa được</button></div>`;
    setState('check');
    say(`rubik.real.check.${level.step}`);
  }
  function onOk() {
    sound.star();
    pieces++;
    notYet = 0;
    if (level.pieces && pieces >= level.pieces) { finish(`rubik.real.goal.${level.step}`); return; }
    say('rubik.real.next');
    later(prep, pace(900));
  }
  function onNotYet() {
    notYet++;
    if (notYet >= 2) {
      hud.innerHTML = `<div class="rk-steps real"><p class="rk-ask">Nhờ bố mẹ xem cùng nhé</p>
        <ul class="rk-tips"><li>Xoay nhầm một nước: xoay ngược lại nước vừa làm.</li><li>Quên đang ở thẻ nào: nhìn khối, chọn lại hình.</li><li>Khối rối nhiều tầng: làm lại từ Bông hoa.</li></ul>
        <button type="button" class="btn primary" data-act="again">👀 Chọn lại hình</button></div>`;
      say('rubik.real.askParent');
      return;
    }
    say('rubik.real.retry');
    later(level.step === 'cross' ? choose : prep, pace(1200));
  }

  // ---------- Bài "Giải Rubik là gì?" ----------
  async function introSolve(my) {
    const sc = scramble(6, Math.random, KID_MOVES).seq;
    let c = applyAlg(applyAlg(solved(), 'z2'), sc.join(' '));
    view.render(c);
    await busy(async () => {
      await Promise.race([say([]), wait(pace(9000))]);
      for (const m of sc.slice().reverse().map(inverse)) {
        if (my !== gen || destroyed) return;
        c = turnCube(c, m);
        await view.turn(m, c);
        await wait(pace(700));
      }
    });
    if (my === gen && !destroyed) finish('rubik.intro.solved');
  }
  async function introLayers() {
    const c = applyAlg(solved(), 'z2');
    view.render(c);
    const layers = [(s) => s.p[1] === -1, (s) => s.p[1] <= 0, () => true];
    let i = 0;
    const show = () => {
      view.setMask(new Set(c.filter(layers[i]).map((s) => `${s.p.join(',')}|${s.n.join(',')}`)));
      hud.innerHTML = `<div class="rk-steps real"><p class="rk-ask">Tầng ${i + 1} / 3</p>
        <button type="button" class="btn primary rk-done" data-act="nextLayer">${i < 2 ? 'Tiếp ▶' : 'Hiểu rồi ✓'}</button></div>`;
      setState('layers');
      say(`rubik.intro.layer${i + 1}`);
    };
    actions.nextLayer = () => { sound.click(); if (i < 2) { i++; show(); } else finish(); };
    show();
  }
  async function introHold(my) {
    let c = solved();
    view.render(c);
    hud.innerHTML = '<div class="rk-steps real"><button type="button" class="btn primary rk-done" data-act="held">Xong ✓</button></div>';
    actions.held = () => { if (!busyNow) finish('rubik.intro.held'); };
    setState('hold');
    await busy(async () => {
      await Promise.race([say([]), wait(pace(7000))]);
      for (const m of ['x', 'x']) { if (my !== gen) return; c = turnCube(c, m); await view.turn(m, c); await wait(pace(300)); }
    });
  }
  function introCards() {
    const start = applyAlg(solved(), 'z2 y2');
    const list = [
      { kind: 'until', move: 'y', say: 'rubik.intro.untilGreen', cond: (x) => x.find((s) => s.p.join() === '0,0,1' && s.n[2] === 1).c === 'G' },
      { kind: 'move', move: 'R', group: 'Xoay một mặt' }, { kind: 'move', move: "R'", group: 'Xoay một mặt' },
      { kind: 'move', move: 'y', group: 'Quay cả khối' }, { kind: 'move', move: "y'", group: 'Quay cả khối' },
      { kind: 'move', move: 'U', group: 'Xoay một mặt' }, { kind: 'move', move: "U'", group: 'Xoay một mặt' },
    ];
    kase = { id: 'intro', repeat: 1 };
    say([]);
    runCards(list, start, () => finish('rubik.intro.cardsDone'));
  }

  const actions = {
    done: onDone, back: onBack,
    prepped: () => { sound.click(); choose(); },
    replay: () => { if (state === 'do') playCard(); },
    slow: (b) => { view.setSlow(!view.slow); b.classList.toggle('on', view.slow); if (state === 'do') playCard(); },
    ok: onOk, notyet: onNotYet,
    again: () => { notYet = 0; choose(); },
    stepdone: () => finish(`rubik.real.goal.${level.step}`),
  };
  function onClick(e) {
    if (done) return;
    const c = e.target.closest('.rk-case[data-case]');
    if (c && state === 'choose') { pickCase(c.dataset.case); return; }
    const b = e.target.closest('[data-act]');
    if (!b) return;
    // Xong / Lùi chỉ bấm được khi khối mẫu đã quay xong (bấm loạn không nhảy thẻ)
    if (busyNow && ['done', 'back', 'prepped', 'ok', 'notyet', 'held', 'resume'].includes(b.dataset.act)) return;
    actions[b.dataset.act]?.(b);
  }
  wrap.addEventListener('click', onClick);
  hud.addEventListener('click', onClick);

  function reset() {
    gen++;
    timers.forEach(clearTimeout); timers.clear();
    done = false; busyNow = false; pieces = 0; notYet = 0; introPending = true; kase = null; cards = []; k = 0;
    view.setMask(null); view.setSlow(false);
    clearMinis(); showMain(true);
    wrap.querySelector('.rk-replay').hidden = true;
    const my = gen;
    const m = level.mode;
    if (m === 'introSolve') introSolve(my);
    else if (m === 'introLayers') introLayers();
    else if (m === 'introHold') introHold(my);
    else if (m === 'introCards') introCards();
    else {
      const sv = ctx.store?.realSave;
      if (sv && sv.lesson === ctx.lesson.id && sv.index === ctx.index) resumePrompt(sv);
      else { say([]); prep(); }
    }
  }
  reset();

  return {
    hint() {
      if (done) return;
      if (state === 'do') playCard();
      else if (state === 'choose') say('rubik.real.ask');
      else speech.repeat?.();
    },
    restart() { if (!done) { ctx.store?.clearReal(); reset(); } },
    destroy() { destroyed = true; done = true; gen++; timers.forEach(clearTimeout); timers.clear(); clearMinis(); view.destroy(); hud.removeEventListener('click', onClick); },
  };
}
