// Thư viện TRƯỜNG HỢP cho phần giải khối thật (SPEC-rubik-that mục 4, 6.1). Hàm thuần, không giao diện.
// Bé cầm khối VÀNG TRÊN, TRẮNG DƯỚI. Mỗi bước: (1) đặt khối đầu viên ("quay cả khối cho … về phía con"),
// (2) bé nhìn khối, chọn hình giống → một trường hợp, (3) đặt khối "đến khi …" + công thức × số lần.
// App không thấy khối thật; các hàm ở đây MÔ PHỎNG đúng những gì bé làm để test chứng minh quy trình luôn đúng.

import { applyAlg, turn, isSolved, fromFaceString } from './rubik-model.js';
import { analyse, ALGS } from './rubik-solver.js';
import { CASE_SAMPLES } from './rubik-case-samples.js';

const key = (p) => `${p[0]},${p[1]},${p[2]}`;
const skey = (p, n) => `${key(p)}|${key(n)}`;
const UP = [0, 1, 0], DN = [0, -1, 0], FR = [0, 0, 1], BK = [0, 0, -1], RT = [1, 0, 0], LT = [-1, 0, 0];
const SIDES = [FR, RT, BK, LT];
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const isCorner = (p) => p.every((v) => v !== 0);
const isEdge = (p) => p.filter((v) => v !== 0).length === 2;

/** Đọc khối: màu ở (vị trí, hướng), màu ô giữa, các ô của một viên, tìm viên theo bộ màu. */
function read(c) {
  const at = new Map(), byPos = new Map();
  for (const s of c) {
    at.set(skey(s.p, s.n), s.c);
    const k = key(s.p);
    if (!byPos.has(k)) byPos.set(k, []);
    byPos.get(k).push(s);
  }
  return {
    at: (p, n) => at.get(skey(p, n)),
    ctr: (n) => at.get(skey(n, n)),
    piece: (p) => byPos.get(key(p)) ?? [],
    find(colors) {
      const want = [...colors].sort().join('');
      for (const list of byPos.values()) if (list.length === colors.length && list.map((s) => s.c).sort().join('') === want) return list;
      return null;
    },
  };
}
const stickerOf = (c, colors, color) => read(c).find(colors).find((s) => s.c === color);
const posOf = (c, colors) => read(c).find(colors)[0].p;

/** "Bé xoay `move` đến khi `cond`" — mô phỏng, tối đa 3 lần (lần thứ 4 = về chỗ cũ → quy trình sai). */
export function untilDo(c, move, cond) {
  for (let k = 0; k < 4; k++) { if (cond(c)) return { cube: c, count: k }; c = turn(c, move); }
  throw new Error(`xoay ${move} 4 lần vẫn chưa được`);
}

// ---------- Đếm tiến độ từng bước (bé nhìn thấy được) ----------
const PETAL_POS = [[0, 1, 1], [0, 1, -1], [1, 1, 0], [-1, 1, 0]];
const WHITE_EDGES = ['WG', 'WB', 'WR', 'WO'];
const isPetal = (c, colors) => { const w = stickerOf(c, colors, 'W'); return w.p[1] === 1 && same(w.n, UP); };
export const petals = (c) => WHITE_EDGES.filter((col) => isPetal(c, col)).length;
const pieceOk = (c, p) => { const r = read(c); return r.piece(p).every((s) => s.c === r.ctr(s.n)); };
const topYellowEdges = (c) => { const r = read(c); return [[0, 1, -1], [-1, 1, 0], [1, 1, 0], [0, 1, 1]].map((p) => r.at(p, UP) === 'Y'); }; // sau, trái, phải, trước
export function yShape(c) {
  const [b, l, r, f] = topYellowEdges(c);
  const n = [b, l, r, f].filter(Boolean).length;
  if (n === 4) return 'cross';
  if (n === 0) return 'dot';
  return (b && f) || (l && r) ? 'line' : 'L';
}
const yellowCornersUp = (c) => { const r = read(c); return [[1, 1, 1], [1, 1, -1], [-1, 1, 1], [-1, 1, -1]].filter((p) => r.at(p, UP) === 'Y').length; };
const topRow = (c, n, onlyCorners) => c.filter((s) => same(s.n, n) && s.p[1] === 1 && (!onlyCorners || isCorner(s.p)));
/** Mặt bên có "đèn pha": 2 ô góc hàng trên cùng màu. */
export const headlights = (c) => SIDES.filter((n) => { const st = topRow(c, n, true); return st[0].c === st[1].c; });
const cornersMatch = (c) => { const r = read(c); return SIDES.every((n) => topRow(c, n, true).every((s) => s.c === r.ctr(n))); };
/** Mặt bên đúng cả hàng trên. */
export const bars = (c) => { const r = read(c); return SIDES.filter((n) => topRow(c, n).every((s) => s.c === r.ctr(n))); };

/** Bước đã xong chưa (theo đúng cái bé nhìn). */
export function stepDone(step, c) {
  const g = analyse(c).goals;
  switch (step) {
    case 'daisy': return petals(c) === 4;
    case 'cross': return g.cross;
    case 'layer1': return g.layer1;
    case 'layer2': return g.layer2;
    case 'ycross': return g.ycross;
    case 'yface': return g.yface;
    case 'ycorners': return g.yface && headlights(c).length === 4;
    case 'solved': return isSolved(c);
    default: return false;
  }
}
export const REAL_STEPS = ['daisy', 'cross', 'layer1', 'layer2', 'ycross', 'yface', 'ycorners', 'solved'];
/** Phần đã xong không được phá khi làm bước `step`. */
export function preserved(step, c) {
  const g = analyse(c).goals;
  return {
    daisy: true, cross: true, layer1: g.cross, layer2: g.layer1, ycross: g.layer2,
    yface: g.ycross, ycorners: g.yface, solved: g.yface && headlights(c).length === 4,
  }[step];
}

// ---------- Các trường hợp (SPEC-rubik-that mục 4) ----------
// setup: [{ move, until: (cube, target) => bool, say }] — "xoay/quay … đến khi …".
// alg × repeat: công thức. next: trường hợp tiếp theo phải gặp (C → A …) hoặc null.
const slotFree = (p) => (c) => read(c).at(p, UP) !== 'W';
export const CASES = {
  daisy: [
    { id: 'A', name: 'Tầng giữa, bên phải', setup: [{ move: 'U', until: slotFree([1, 1, 0]), say: 'rubik.real.until.UR' }], alg: 'R', repeat: 1,
      recognize: (c, t) => { const w = stickerOf(c, t, 'W'); return same(w.n, FR) && key(w.p) === '1,0,1'; } },
    { id: 'B', name: 'Tầng giữa, bên trái', setup: [{ move: 'U', until: slotFree([-1, 1, 0]), say: 'rubik.real.until.UL' }], alg: "L'", repeat: 1,
      recognize: (c, t) => { const w = stickerOf(c, t, 'W'); return same(w.n, FR) && key(w.p) === '-1,0,1'; } },
    { id: 'C', name: 'Tầng trên, nằm ngược', setup: [], alg: 'F', repeat: 1, next: 'A',
      recognize: (c, t) => { const w = stickerOf(c, t, 'W'); return same(w.n, FR) && key(w.p) === '0,1,1'; } },
    { id: 'D', name: 'Ô trắng nhìn xuống đất', setup: [{ move: 'U', until: slotFree([0, 1, 1]), say: 'rubik.real.until.UF' }], alg: 'F2', repeat: 1,
      recognize: (c, t) => same(stickerOf(c, t, 'W').n, DN) },
    { id: 'E', name: 'Tầng dưới, nhìn ra trước', setup: [{ move: 'U', until: slotFree([0, 1, 1]), say: 'rubik.real.until.UF' }], alg: "F'", repeat: 1, next: 'A',
      recognize: (c, t) => { const w = stickerOf(c, t, 'W'); return same(w.n, FR) && key(w.p) === '0,-1,1'; } },
  ],
  cross: [
    { id: 'A', name: 'Khớp màu rồi lật cánh xuống',
      setup: [{ move: 'U', until: (c) => { const r = read(c); return r.at([0, 1, 1], UP) === 'W' && r.at([0, 1, 1], FR) === r.ctr(FR); }, say: 'rubik.real.until.match' }],
      alg: 'F2 y', repeat: 1, recognize: () => true },
  ],
  layer1: [
    { id: 'A', name: 'Ô trắng nhìn sang phải', setup: [], alg: ALGS.sexy, repeat: 1, recognize: (c, t) => t !== 'stuck' && same(stickerOf(c, t, 'W').n, RT) },
    { id: 'B', name: 'Ô trắng nhìn lên', setup: [], alg: ALGS.sexy, repeat: 3, recognize: (c, t) => t !== 'stuck' && same(stickerOf(c, t, 'W').n, UP) },
    { id: 'C', name: 'Ô trắng nhìn ra trước', setup: [], alg: ALGS.sexy, repeat: 5, recognize: (c, t) => t !== 'stuck' && same(stickerOf(c, t, 'W').n, FR) },
    { id: 'D', name: 'Góc kẹt ở dưới', setup: [], alg: ALGS.sexy, repeat: 1, recognize: (c, t) => t === 'stuck' },
  ],
  layer2: [
    { id: 'A', name: 'Cạnh sang phải', setup: [], alg: ALGS.right, repeat: 1,
      recognize: (c, t) => t !== 'stuck' && read(c).at([0, 1, 1], UP) === read(c).ctr(RT) },
    { id: 'B', name: 'Cạnh sang trái', setup: [], alg: ALGS.left, repeat: 1,
      recognize: (c, t) => t !== 'stuck' && read(c).at([0, 1, 1], UP) === read(c).ctr(LT) },
    { id: 'C', name: 'Cạnh kẹt ở tầng giữa', setup: [], alg: ALGS.right, repeat: 1, recognize: (c, t) => t === 'stuck' },
  ],
  ycross: [
    { id: 'A', name: 'Chấm', setup: [], alg: ALGS.fruf, repeat: 1, recognize: (c) => yShape(c) === 'dot' },
    { id: 'B', name: 'Chữ L', setup: [{ move: 'U', until: (c) => { const [b, l] = topYellowEdges(c); return b && l; }, say: 'rubik.real.until.Lshape' }], alg: ALGS.fruf, repeat: 1, recognize: (c) => yShape(c) === 'L' },
    { id: 'C', name: 'Đường thẳng', setup: [{ move: 'U', until: (c) => { const [, l, r] = topYellowEdges(c); return l && r; }, say: 'rubik.real.until.line' }], alg: ALGS.fruf, repeat: 1, recognize: (c) => yShape(c) === 'line' },
  ],
  yface: [
    { id: 'A', name: 'Con cá (1 góc vàng)', setup: [{ move: 'U', until: (c) => read(c).at([-1, 1, 1], UP) === 'Y', say: 'rubik.real.until.fish' }], alg: ALGS.sune, repeat: 1, recognize: (c) => yellowCornersUp(c) === 1 },
    { id: 'B', name: '0 góc vàng', setup: [{ move: 'U', until: (c) => read(c).at([-1, 1, 1], LT) === 'Y', say: 'rubik.real.until.yLeft' }], alg: ALGS.sune, repeat: 1, recognize: (c) => yellowCornersUp(c) === 0 },
    { id: 'C', name: '2 góc vàng', setup: [{ move: 'U', until: (c) => read(c).at([-1, 1, 1], FR) === 'Y', say: 'rubik.real.until.yFront' }], alg: ALGS.sune, repeat: 1, recognize: (c) => yellowCornersUp(c) === 2 },
  ],
  ycorners: [
    { id: 'A', name: 'Có đèn pha', setup: [{ move: 'y', until: (c) => headlights(c).some((n) => same(n, LT)), say: 'rubik.real.until.lightsLeft' }], alg: ALGS.tperm, repeat: 1, recognize: (c) => headlights(c).length === 1 },
    { id: 'B', name: 'Không có đèn pha', setup: [], alg: ALGS.tperm, repeat: 1, recognize: (c) => headlights(c).length === 0 },
  ],
  solved: [
    { id: 'A', name: 'Có một mặt đúng hàng trên', setup: [{ move: 'y', until: (c) => bars(c).some((n) => same(n, BK)), say: 'rubik.real.until.barBack' }], alg: ALGS.uperm, repeat: 1, recognize: (c) => bars(c).length === 1 },
    { id: 'B', name: 'Không mặt nào đúng hàng trên', setup: [], alg: ALGS.uperm, repeat: 1, recognize: (c) => bars(c).length === 0 },
  ],
};
// Câu thoại của mỗi trường hợp: rubik.real.<bước>.<id>
for (const [step, list] of Object.entries(CASES)) for (const k of list) k.say = `rubik.real.${step}.${k.id}`;
export const caseById = (step, id) => CASES[step].find((k) => k.id === id);

// ---------- Đầu mỗi viên: chọn viên + đặt khối (SPEC mục 4.1–4.4, 4.8) ----------
/** Các viên bé có thể chọn làm tiếp ở bước này ('stuck' = viên kẹt cần đẩy ra; null = bước không theo viên). */
export function targets(step, c) {
  const r = read(c);
  if (step === 'daisy') return WHITE_EDGES.filter((col) => !isPetal(c, col));
  if (step === 'layer1') {
    const top = [[1, 1, 1], [1, 1, -1], [-1, 1, 1], [-1, 1, -1]].filter((p) => r.piece(p).some((s) => s.c === 'W'));
    return top.length ? top.map((p) => r.piece(p).map((s) => s.c).join('')) : ['stuck'];
  }
  if (step === 'layer2') {
    const top = PETAL_POS.filter((p) => r.piece(p).every((s) => s.c !== 'Y'));
    return top.length ? top.map((p) => r.piece(p).map((s) => s.c).join('')) : ['stuck'];
  }
  return [null];
}

/** Bé đặt khối đầu viên (mô phỏng). Trả về khối sau khi đặt. */
export function prepare(step, c, t) {
  if (step === 'daisy') {
    if (same(stickerOf(c, t, 'W').n, DN)) return untilDo(c, 'y', (x) => key(posOf(x, t)) === '0,-1,1').cube;
    return untilDo(c, 'y', (x) => same(stickerOf(x, t, 'W').n, FR)).cube;
  }
  if (step === 'layer1') {
    if (t === 'stuck') return untilDo(c, 'y', (x) => !pieceOk(x, [1, -1, 1])).cube;
    // Xoay tầng trên đến khi góc nằm giữa hai mặt cùng màu với nó, rồi quay cả khối cho góc đó ở trên-trước-phải
    const others = [...t].filter((x) => x !== 'W');
    c = untilDo(c, 'U', (x) => { const p = posOf(x, t); const rr = read(x); return others.every((col) => [[p[0], 0, 0], [0, 0, p[2]]].some((n) => rr.ctr(n) === col)); }).cube;
    return untilDo(c, 'y', (x) => key(posOf(x, t)) === '1,1,1').cube;
  }
  if (step === 'layer2') {
    if (t === 'stuck') return untilDo(c, 'y', (x) => !pieceOk(x, [1, 0, 1])).cube;
    // Xoay tầng trên đến khi màu mặt bên của cạnh trùng ô giữa dưới nó (chữ T), rồi quay cả khối cho chữ T ra trước
    c = untilDo(c, 'U', (x) => { const side = read(x).find(t).find((s) => s.n[1] === 0); return side.c === read(x).ctr(side.n); }).cube;
    return untilDo(c, 'y', (x) => key(posOf(x, t)) === '0,1,1').cube;
  }
  if (step === 'solved') return untilDo(c, 'U', cornersMatch).cube; // khớp góc với ô giữa trước
  return c;
}

/** Trường hợp khớp với khối (sau khi đã đặt khối đầu viên). Trả về danh sách — đúng ra chỉ có MỘT. */
export const recognizeAll = (step, c, t) => CASES[step].filter((k) => k.recognize(c, t));
export const recognize = (step, c, t) => recognizeAll(step, c, t)[0] ?? null;

/** Bé làm một trường hợp (mô phỏng): đặt khối "đến khi" rồi công thức × số lần. */
export function runCase(kase, c, t) {
  const setupCounts = [];
  for (const s of kase.setup) { const r = untilDo(c, s.move, (x) => s.until(x, t)); c = r.cube; setupCounts.push(r.count); }
  for (let i = 0; i < kase.repeat; i++) c = applyAlg(c, kase.alg);
  return { cube: c, setupCounts };
}

/**
 * Làm trọn một bước theo quy trình của bé. pick(list) chọn viên (mặc định viên đầu).
 * Trả về { cube, log: [{ target, case, setupCounts }] }. Ném lỗi nếu quy trình sai (không có / nhiều trường hợp, phá phần đã xong…).
 */
export function doStep(step, c, pick = (l) => l[0]) {
  const log = [];
  for (let guard = 0; guard < 16 && !stepDone(step, c); guard++) {
    const t = pick(targets(step, c));
    c = prepare(step, c, t);
    if (stepDone(step, c)) break; // đặt khối xong là xong luôn (vd bước 7: khớp góc là khối về như cũ)
    for (let chain = 0; chain < 3; chain++) {
      const all = recognizeAll(step, c, t);
      if (all.length !== 1) throw new Error(`${step}: khớp ${all.length} trường hợp`);
      const kase = all[0];
      const r = runCase(kase, c, t);
      c = r.cube;
      log.push({ target: t, case: kase.id, setupCounts: r.setupCounts });
      if (!preserved(step, c)) throw new Error(`${step} ${kase.id}: phá phần đã xong`);
      if (!kase.next) break;
      if (recognize(step, c, t)?.id !== kase.next) throw new Error(`${step} ${kase.id}: sau đó không thành ${kase.next}`);
    }
  }
  if (!stepDone(step, c)) throw new Error(`${step}: làm 16 lượt vẫn chưa xong`);
  return { cube: c, log };
}

/** Giải trọn khối theo quy trình của bé (test C2b). */
export function solveReal(c, pick) {
  const log = [];
  for (const step of REAL_STEPS) { const r = doStep(step, c, pick); c = r.cube; log.push(...r.log.map((x) => ({ step, ...x }))); }
  return { cube: c, log };
}

// ---------- Hình trường hợp: chỉ tô ô cần nhìn (SPEC mục 4, C3) ----------
/** Tập khoá ô (vị trí|hướng) cần tô màu; ô khác vẽ xám. */
export function showMask(step, c, t) {
  const out = new Set();
  const add = (s) => out.add(skey(s.p, s.n));
  const r = read(c);
  const ctrs = (list) => list.forEach((n) => out.add(skey(n, n)));
  if (step === 'daisy') { ctrs([UP]); for (const col of WHITE_EDGES) r.find(col).forEach(add); }
  else if (step === 'cross') { ctrs([UP, ...SIDES]); for (const col of WHITE_EDGES) r.find(col).forEach(add); }
  else if (step === 'layer1') { ctrs([UP, ...SIDES]); c.filter((s) => s.p[1] === -1 || r.piece(s.p).some((x) => x.c === 'W')).forEach(add); }
  else if (step === 'layer2') { ctrs([UP, ...SIDES]); c.filter((s) => s.p[1] <= 0).forEach(add); if (t && t !== 'stuck') r.find(t).forEach(add); }
  else if (step === 'ycross') { ctrs([UP]); c.filter((s) => s.p[1] === 1 && isEdge(s.p) && s.c === 'Y').forEach(add); }
  else if (step === 'yface') { ctrs([UP]); c.filter((s) => s.p[1] === 1 && s.c === 'Y').forEach(add); }
  else { ctrs(SIDES); c.filter((s) => s.p[1] === 1 && s.n[1] === 0 && (step === 'solved' || isCorner(s.p))).forEach(add); }
  return out;
}

// ---------- Hình mẫu từng trường hợp (sinh bằng scripts/gen-case-samples.mjs, test C3 kiểm tra lại) ----------
export function sampleOf(step, id) {
  const s = CASE_SAMPLES[`${step}.${id}`];
  return s ? { cube: fromFaceString(s.cube), target: s.target } : null;
}
