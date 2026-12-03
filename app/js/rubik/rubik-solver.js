// Bộ giải Rubik 3x3 từng tầng (SPEC-rubik-tang mục 2, 5, 6.1). Hàm thuần, không giao diện — test bằng node --test.
// Cầm khối VÀNG TRÊN, TRẮNG DƯỚI suốt 7 bước. Mỗi "lượt" = quay cả khối + xoay tầng trên + công thức của bước;
// app tìm lượt ngắn nhất (BFS) làm tăng tiến độ mà không phá phần đã xong, rồi hiện thành thẻ mũi tên cho bé.

import { solved, applyAlg, stateKey, isSolved, presses } from './rubik-model.js';

export const ALGS = {
  sexy: "R U R' U'",                          // Phải – Trên
  right: "U R U' R' U' F' U F",                // Cạnh sang phải
  left: "U' L' U L U F U' F'",                 // Cạnh sang trái
  fruf: "F R U R' U' F'",                      // Bài Trước
  sune: "R U R' U R U2 R'",                    // Bài Mặt Trời
  tperm: "R U R' U' R' F R2 U' R' U' R U R' F'", // Bài đổi góc (giữ nguyên mặt vàng)
  uperm: "R U' R U R U R U' R' U' R2",         // Bài đổi cạnh
};
/** 10 nút của bé (SPEC-rubik-tang 3.1). */
export const SOLVE_BUTTONS = ['U', "U'", 'R', "R'", 'L', "L'", 'F', "F'", 'y', "y'"];

const N = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] };

/** Bảng tra màu theo (vị trí viên, hướng ô). */
function lookup(cube) {
  const m = new Map();
  for (const s of cube) m.set(`${s.p[0]},${s.p[1]},${s.p[2]}|${s.n[0]},${s.n[1]},${s.n[2]}`, s.c);
  return (p, n) => m.get(`${p[0]},${p[1]},${p[2]}|${n[0]},${n[1]},${n[2]}`);
}
const POS = (() => {
  const e = [], c = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const k = (x !== 0) + (y !== 0) + (z !== 0);
    if (k === 2) e.push([x, y, z]);
    if (k === 3) c.push([x, y, z]);
  }
  return { edges: e, corners: c };
})();
const normalsOf = (p) => [0, 1, 2].filter((i) => p[i] !== 0).map((i) => { const n = [0, 0, 0]; n[i] = p[i]; return n; });
const PETALS = [[0, 1, 1], [0, 1, -1], [1, 1, 0], [-1, 1, 0]];

/** Các số đếm tiến độ + mục tiêu, đọc theo ô giữa (không phụ thuộc tư thế cầm khi vàng ở trên). */
export function analyse(cube) {
  const at = lookup(cube);
  const ctr = (n) => at(n, n);
  const ok = (p) => normalsOf(p).every((n) => at(p, n) === ctr(n));
  const layer = (y, list) => list.filter((p) => p[1] === y);
  const petals = PETALS.filter((p) => at(p, N.U) === 'W').length;
  const cross = layer(-1, POS.edges).filter(ok).length;
  const corners1 = layer(-1, POS.corners).filter(ok).length;
  const mids = layer(0, POS.edges).filter(ok).length;
  const topEdgesY = layer(1, POS.edges).filter((p) => at(p, N.U) === 'Y').length;
  const topCornersY = layer(1, POS.corners).filter((p) => at(p, N.U) === 'Y').length;
  // Góc tầng trên đúng chỗ (bộ 3 màu khớp 3 ô giữa), CHO PHÉP xoay tầng trên cho khớp (U 0–3 lần):
  // sau công thức đổi cạnh tầng trên có thể lệch một nấc, chỉ cần xoay tầng trên là về.
  const topCorners = layer(1, POS.corners);
  const colorsAt = (p) => normalsOf(p).map((n) => at(p, n)).sort().join('');
  const wantAt = (p) => normalsOf(p).map((n) => ctr(n)).sort().join('');
  const turnU = (p, k) => { let [x, , z] = p; for (let i = 0; i < k; i++) [x, z] = [-z, x]; return [x, 1, z]; };
  let placed = 0;
  for (let k = 0; k < 4; k++) placed = Math.max(placed, topCorners.filter((p) => colorsAt(p) === wantAt(turnU(p, k))).length);
  const yellowUp = ctr(N.U) === 'Y';
  const g = {};
  g.cross = yellowUp && cross === 4;
  // Bông hoa xong khi mỗi cạnh trắng hoặc là cánh hoa (trên), hoặc đã xuống đúng chỗ ở dấu cộng (dưới).
  g.daisy = yellowUp && petals + cross >= 4;
  g.layer1 = g.cross && corners1 === 4;
  g.layer2 = g.layer1 && mids === 4;
  g.ycross = g.layer2 && topEdgesY === 4;
  g.yface = g.ycross && topCornersY === 4;
  g.ycorners = g.yface && placed === 4;
  g.solved = isSolved(cube);
  return { yellowUp, petals, cross, corners1, mids, topEdgesY, topCornersY, placed, goals: g };
}

export const GOALS = ['daisy', 'cross', 'layer1', 'layer2', 'ycross', 'yface', 'ycorners', 'solved'];
/** Tên bước cho bé (SPEC-rubik-tang 2.2). */
export const STEP_NAMES = {
  daisy: 'Bông hoa', cross: 'Dấu cộng trắng', layer1: 'Góc trắng', layer2: 'Cạnh tầng giữa',
  ycross: 'Dấu cộng vàng', yface: 'Mặt vàng', ycorners: 'Đổi chỗ góc vàng', solved: 'Đổi chỗ cạnh vàng',
};

/** Mục tiêu ĐẦU TIÊN chưa đạt (SPEC-rubik-tang 6.1), hoặc 'done'. Khối chưa cầm vàng trên → 'orient'. */
export function stepOf(cube) {
  const a = analyse(cube);
  if (a.goals.solved) return 'done';
  if (!a.yellowUp) return 'orient';
  return GOALS.find((g) => !a.goals[g]);
}

/** Chuỗi quay cả khối để vàng lên trên (Cú tự làm, có hoạt ảnh). */
export function orientYellowUp(cube) {
  for (const s of ['', 'x', "x'", 'x2', 'z', "z'"]) {
    if (analyse(applyAlg(cube, s)).yellowUp) return s;
  }
  return '';
}

const U4 = ['', 'U', 'U2', "U'"];
const Y4 = ['', 'y', 'y2', "y'"];
const join = (...a) => a.filter(Boolean).join(' ');
const rep = (s, k) => Array(k).fill(s).join(' ');

/** Các lượt (đặt khối + công thức) được phép ở mỗi bước, và cách đo tiến độ. */
const STEPS = {
  // Bông hoa: tiến lên = thêm CÁNH NHÌN THẤY ĐƯỢC ở mặt trên (không tính cạnh lỡ rơi đúng chỗ ở dưới — bé không thấy).
  daisy: { singles: true, depth: 5, progress: (a, b) => b.petals > a.petals, keep: () => true },
  cross: { lots: Y4.flatMap((y) => U4.map((u) => join(y, u, 'F2'))), depth: 1,
    progress: (a, b) => b.cross > a.cross && b.cross + b.petals >= 4, keep: () => true },
  layer1: { lots: Y4.flatMap((y) => U4.flatMap((u) => [1, 2, 3, 4, 5].map((k) => join(y, u, rep(ALGS.sexy, k))))), depth: 2,
    progress: (a, b) => b.corners1 > a.corners1, keep: (b) => b.goals.cross },
  layer2: { lots: Y4.flatMap((y) => U4.flatMap((u) => [join(y, u, ALGS.right), join(y, u, ALGS.left)])), depth: 2,
    progress: (a, b) => b.mids > a.mids, keep: (b) => b.goals.layer1 },
  ycross: { lots: U4.map((u) => join(u, ALGS.fruf)), depth: 3, progress: (a, b) => b.goals.ycross, keep: (b) => b.goals.layer2 },
  yface: { lots: U4.map((u) => join(u, ALGS.sune)), depth: 3, progress: (a, b) => b.goals.yface, keep: (b) => b.goals.ycross },
  ycorners: { lots: [...Y4.flatMap((y) => U4.map((u) => join(y, u, ALGS.tperm))), ...U4.filter(Boolean)], depth: 3,
    progress: (a, b) => b.goals.ycorners, keep: (b) => b.goals.yface },
  solved: { lots: [...Y4.flatMap((y) => U4.map((u) => join(y, u, ALGS.uperm))), ...U4.filter(Boolean)], depth: 3,
    progress: (a, b) => b.goals.solved, keep: (b) => b.goals.ycorners },
};

function bfs(cube, moves, accept, depth) {
  let frontier = [{ c: cube, path: [] }];
  const seen = new Set([stateKey(cube)]);
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const { c, path } of frontier) {
      for (const m of moves) {
        const nc = applyAlg(c, m);
        const p = path.concat(m);
        if (accept(nc)) return { path: p, cube: nc };
        const k = stateKey(nc);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ c: nc, path: p });
      }
    }
    frontier = next;
  }
  return null;
}

/**
 * Lượt tiếp theo của bước hiện tại: { step, alg (chuỗi ký hiệu), lots (các lượt nhỏ) }.
 * Bước 1a (bông hoa): chuỗi nước đơn ngắn nhất thêm một cánh. Các bước khác: lượt đầu tiên của lời giải ngắn nhất.
 * null nếu đã giải xong. opts.maxDepth: tìm nông hơn mặc định (để kiểm tra nhanh "còn cách mấy nước").
 */
export function nextTurn(cube, opts = {}) {
  const step = stepOf(cube);
  if (step === 'done') return null;
  if (step === 'orient') return { step, alg: orientYellowUp(cube), lots: [orientYellowUp(cube)] };
  const cfg = STEPS[step];
  const a = analyse(cube);
  const accept = (nc) => { const b = analyse(nc); return cfg.keep(b) && cfg.progress(a, b); };
  const depth = Math.min(cfg.depth, opts.maxDepth ?? cfg.depth);
  if (depth < 1) return null;
  const found = bfs(cube, cfg.singles ? SOLVE_BUTTONS : cfg.lots, accept, depth);
  if (!found) return null;
  if (cfg.singles) return { step, alg: found.path.join(' '), lots: [found.path.join(' ')] };
  return { step, alg: found.path[0], lots: found.path };
}

/** Giải hết theo đúng các lượt app hướng dẫn. Trả về danh sách { step, alg } (dùng cho test S2). */
export function solveAll(cube, maxTurns = 80) {
  let c = cube;
  const log = [];
  for (let i = 0; i < maxTurns; i++) {
    const t = nextTurn(c);
    if (!t) return { cube: c, log, done: analyse(c).goals.solved };
    c = applyAlg(c, t.alg);
    log.push({ step: t.step, alg: t.alg });
  }
  return { cube: c, log, done: false };
}

/** Khối xáo ngẫu nhiên, cầm vàng trên (lật z2 từ khối trắng trên). */
export function scrambledYellowUp(rand = Math.random, n = 25) {
  const ms = ['U', "U'", 'D', "D'", 'R', "R'", 'L', "L'", 'F', "F'", 'B', "B'"];
  let c = applyAlg(solved(), 'z2');
  for (let i = 0; i < n; i++) c = applyAlg(c, ms[Math.floor(rand() * ms.length)]);
  return c;
}

/** Giải tới NGAY TRƯỚC mục tiêu `goal` (mọi mục tiêu trước đạt, `goal` chưa đạt). */
function solveUntil(cube, goal, maxTurns = 80) {
  let c = cube;
  for (let i = 0; i < maxTurns; i++) {
    const s = stepOf(c);
    if (s === goal) return c;
    if (s === 'done' || GOALS.indexOf(s) > GOALS.indexOf(goal)) return null; // mục tiêu tình cờ đã đạt
    const t = nextTurn(c);
    if (!t) return null;
    c = applyAlg(c, t.alg);
  }
  return null;
}

/**
 * Tạo bài tập cho bước `goal` (SPEC-rubik-tang 5.1). opts.maxMoves: với bông hoa, chỉ giữ bài thêm-một-cánh cần ≤ maxMoves nước.
 * Trả về { step, goal, previousGoals, cube, solution, presses, seed }.
 */
export function makeExercise(goal, rand = Math.random, opts = {}) {
  for (let attempt = 0; attempt < 200; attempt++) {
    let c = solveUntil(scrambledYellowUp(rand), goal);
    if (!c) continue;
    // Bài "đưa một cánh lên": máy đưa trước các cánh khác lên, chỉ để thiếu đúng một cánh.
    // Bé phải THẤY đúng 3 cánh ở mặt trên và không có cạnh trắng nào nằm sẵn ở dưới — xong bài là đủ 4 cánh nhìn thấy.
    if (goal === 'daisy' && opts.missingOne) {
      for (let i = 0; i < 4 && analyse(c).petals < 3 && nextTurn(c); i++) c = applyAlg(c, nextTurn(c).alg);
      const a = analyse(c);
      if (a.petals !== 3 || a.cross !== 0) continue;
    }
    const t = nextTurn(c);
    if (!t) continue;
    if (goal === 'daisy' && opts.maxMoves && t.alg.split(' ').length > opts.maxMoves) continue;
    return {
      step: GOALS.indexOf(goal) + 1, goal, previousGoals: GOALS.slice(0, GOALS.indexOf(goal)),
      cube: c, solution: t.lots, presses: presses(t.alg).length,
    };
  }
  return null;
}
