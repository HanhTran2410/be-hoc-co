// Mô hình khối Rubik 3x3 (SPEC-rubik 6.1). Hàm thuần, không đụng giao diện — test bằng node --test.
//
// Toạ độ (tay phải): x sang phải, y lên trên, z về phía người nhìn. Mỗi viên ở (x, y, z) ∈ {-1, 0, 1}.
// Mặt theo KHỐI (theo ô giữa): U = +y (trắng), D = -y (vàng), F = +z (xanh lá), B = -z (xanh dương),
// R = +x (đỏ), L = -x (cam).
// Khối = mảng 54 ô màu { p: [x,y,z] vị trí viên, n: [nx,ny,nz] hướng mặt của ô, c: màu 'W'|'Y'|'G'|'B'|'R'|'O' }.
// Xoay tầng = quay CẢ vị trí lẫn hướng các ô trong tầng 90° → khối luôn là khối Rubik có thật.

export const COLORS = ['W', 'Y', 'G', 'B', 'R', 'O'];
export const FACES = ['U', 'F', 'R', 'D', 'B', 'L'];

// Hướng (pháp tuyến), "sang phải", "xuống dưới" khi nhìn thẳng vào từng mặt — để đọc mặt thành 9 ô.
export const FACE_AXES = {
  U: { n: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1], color: 'W' },
  F: { n: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0], color: 'G' },
  R: { n: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0], color: 'R' },
  D: { n: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1], color: 'Y' },
  B: { n: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0], color: 'B' },
  L: { n: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0], color: 'O' },
};
export const OPPOSITE = { W: 'Y', Y: 'W', G: 'B', B: 'G', R: 'O', O: 'R' };

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

/** Ma trận quay 90° × q quanh trục (0 = x, 1 = y, 2 = z), quy tắc tay phải. */
export function rotation(axis, q) {
  const c = Math.round(Math.cos((q * Math.PI) / 2));
  const s = Math.round(Math.sin((q * Math.PI) / 2));
  if (axis === 0) return [1, 0, 0, 0, c, -s, 0, s, c];
  if (axis === 1) return [c, 0, s, 0, 1, 0, -s, 0, c];
  return [c, -s, 0, s, c, 0, 0, 0, 1];
}
export const applyM = (m, v) => [0, 1, 2].map((i) => m[i * 3] * v[0] + m[i * 3 + 1] * v[1] + m[i * 3 + 2] * v[2] + 0);

// Nước xoay theo ký hiệu chuẩn (WCA): quay 90° theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó.
// [trục, lớp, số phần tư theo tay phải]. U: nhìn từ trên xuống, chiều kim đồng hồ = -90° quanh +y.
const BASE = { U: [1, 1, -1], D: [1, -1, 1], R: [0, 1, -1], L: [0, -1, 1], F: [2, 1, -1], B: [2, -1, 1] };
export const MOVES = {};
for (const [k, [axis, layer, q]] of Object.entries(BASE)) {
  MOVES[k] = { axis, layer, q };
  MOVES[`${k}'`] = { axis, layer, q: -q };
}
/** 4 nước của giai đoạn 1 (SPEC-rubik 3.3). */
export const KID_MOVES = ['U', "U'", 'R', "R'"];
export const inverse = (m) => (m.endsWith("'") ? m.slice(0, -1) : `${m}'`);

export function solved() {
  const cube = [];
  for (const f of FACES) {
    const { n, right, down, color } = FACE_AXES[f];
    for (let row = -1; row <= 1; row++) {
      for (let col = -1; col <= 1; col++) {
        const p = [0, 1, 2].map((i) => n[i] + right[i] * col + down[i] * row);
        cube.push({ p, n: n.slice(), c: color });
      }
    }
  }
  return cube;
}

/** Đi một nước, trả về khối MỚI (không sửa khối cũ). */
export function move(cube, m) {
  const mv = MOVES[m];
  if (!mv) throw new Error(`Nước không hợp lệ: ${m}`);
  const r = rotation(mv.axis, mv.q);
  return cube.map((s) => (s.p[mv.axis] === mv.layer ? { p: applyM(r, s.p), n: applyM(r, s.n), c: s.c } : s));
}
export const moves = (cube, list) => list.reduce(move, cube);

/** Đọc khối thành 6 mặt × 9 ô (mỗi mặt đọc trái → phải, trên → dưới khi nhìn thẳng vào mặt). */
export function faces(cube) {
  const out = {};
  for (const f of FACES) {
    const { n, right, down } = FACE_AXES[f];
    const arr = Array(9);
    for (const s of cube) {
      if (!same(s.n, n)) continue;
      arr[(dot(s.p, down) + 1) * 3 + (dot(s.p, right) + 1)] = s.c;
    }
    out[f] = arr;
  }
  return out;
}
export const faceString = (cube) => { const fs = faces(cube); return FACES.map((f) => fs[f].join('')).join(' '); };
export const isSolved = (cube) => FACES.every((f) => faces(cube)[f].every((c, i, a) => c === a[4]));
export const centerColor = (cube, face) => faces(cube)[face][4];
/** Mặt (theo khối) và vị trí 0..8 của một ô có vị trí p, hướng n. */
export function faceIndexOf(p, n) {
  const f = FACES.find((k) => same(FACE_AXES[k].n, n));
  const { right, down } = FACE_AXES[f];
  return { face: f, index: (dot(p, down) + 1) * 3 + (dot(p, right) + 1) };
}

/**
 * Xáo N nước ngẫu nhiên trong `allowed`: không có hai nước liền nhau triệt tiêu nhau (U rồi U'),
 * và khối sau khi xáo không trùng khối đã giải (SPEC-rubik R5, M12).
 */
export function scramble(n, rand = Math.random, allowed = KID_MOVES, start = solved()) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const seq = [];
    for (let i = 0; i < n; i++) {
      const prev = seq[seq.length - 1];
      const opts = allowed.filter((m) => !prev || m !== inverse(prev));
      seq.push(opts[Math.floor(rand() * opts.length)]);
    }
    const cube = moves(start, seq);
    if (!isSolved(cube) && shortestSolution(cube, n, allowed)?.length === n) return { cube, seq };
  }
  throw new Error('Không xáo được');
}

/** Lời giải ngắn nhất (BFS) bằng các nước trong `allowed`, độ sâu tối đa maxDepth; null nếu không tìm thấy. */
export function shortestSolution(cube, maxDepth = 5, allowed = KID_MOVES) {
  if (isSolved(cube)) return [];
  const seen = new Set([faceString(cube)]);
  let frontier = [{ cube, path: [] }];
  for (let d = 1; d <= maxDepth; d++) {
    const next = [];
    for (const { cube: c, path } of frontier) {
      for (const m of allowed) {
        if (path.length && m === inverse(path[path.length - 1])) continue;
        const nc = move(c, m);
        const p = path.concat(m);
        if (isSolved(nc)) return p;
        const k = faceString(nc);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push({ cube: nc, path: p });
      }
    }
    frontier = next;
  }
  return null;
}
