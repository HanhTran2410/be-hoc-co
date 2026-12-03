// Mô hình khối Rubik (SPEC-rubik 6.1, 6.3 — M1–M12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  solved, move, moves, inverse, faces, faceString, isSolved, centerColor, scramble, shortestSolution,
  MOVES, KID_MOVES, FACES, OPPOSITE, faceIndexOf,
} from '../../app/js/rubik/rubik-model.js';

const ALL = Object.keys(MOVES);
const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const randomSeq = (rand, n, allowed = ALL) => Array.from({ length: n }, () => allowed[Math.floor(rand() * allowed.length)]);
const start = faceString(solved());

test('khối đã giải: 6 mặt, mỗi mặt 9 ô cùng màu; màu theo bảng chuẩn (trắng trên, xanh lá trước, đỏ phải)', () => {
  const f = faces(solved());
  assert.deepEqual(Object.fromEntries(FACES.map((k) => [k, f[k][4]])), { U: 'W', F: 'G', R: 'R', D: 'Y', B: 'B', L: 'O' });
  assert.equal(isSolved(solved()), true);
  assert.equal(solved().length, 54);
  for (const [a, b] of Object.entries(OPPOSITE)) assert.equal(OPPOSITE[b], a);
});

test('M1: mỗi nước lặp 4 lần thì khối về như cũ', () => {
  for (const m of ALL) assert.equal(faceString(moves(solved(), [m, m, m, m])), start, m);
});

test('M2: một nước rồi nước ngược thì khối về như cũ', () => {
  for (const m of ALL) {
    assert.equal(faceString(moves(solved(), [m, inverse(m)])), start, m);
    assert.notEqual(faceString(move(solved(), m)), start, `${m} phải làm khối thay đổi`);
  }
});

test("M3: R U R' U' lặp 6 lần thì khối về như cũ (và lặp ít hơn thì chưa)", () => {
  let c = solved();
  for (let i = 1; i <= 6; i++) {
    c = moves(c, ['R', 'U', "R'", "U'"]);
    assert.equal(faceString(c) === start, i === 6, `lần ${i}`);
  }
});

test("M4: Sune R U R' U R U U R' lặp 6 lần thì khối về như cũ", () => {
  let c = solved();
  for (let i = 0; i < 6; i++) c = moves(c, ['R', 'U', "R'", 'U', 'R', 'U', 'U', "R'"]);
  assert.equal(faceString(c), start);
});

test('M5, M6: sau 300 chuỗi xoay ngẫu nhiên, ô giữa không đổi và mỗi màu luôn có đúng 9 ô', () => {
  const rand = seeded(42);
  for (let k = 0; k < 300; k++) {
    const c = moves(solved(), randomSeq(rand, 1 + Math.floor(rand() * 25)));
    const f = faces(c);
    assert.deepEqual(FACES.map((x) => f[x][4]).join(''), 'WGRYBO');
    const count = {};
    for (const x of FACES) for (const col of f[x]) count[col] = (count[col] ?? 0) + 1;
    assert.deepEqual(Object.values(count), [9, 9, 9, 9, 9, 9]);
  }
});

test('M7: xáo N nước (N ≤ 3) bằng 4 nước của bé rồi đi theo lời giải ngắn nhất thì về như cũ, lời giải ≤ N', () => {
  const rand = seeded(7);
  for (let n = 1; n <= 3; n++) {
    for (let k = 0; k < 30; k++) {
      const { cube, seq } = scramble(n, rand);
      const sol = shortestSolution(cube, 5);
      assert.ok(sol && sol.length <= n, `${seq} → ${sol}`);
      assert.equal(isSolved(moves(cube, sol)), true);
    }
  }
  assert.deepEqual(shortestSolution(solved()), []);
  assert.deepEqual(shortestSolution(move(solved(), 'U')), ["U'"]);
});

test('M8: hàm đi nước không sửa khối cũ (xoay hướng nhìn ở giao diện không đụng tới khối)', () => {
  const c = solved();
  const before = JSON.stringify(c);
  move(c, 'R');
  assert.equal(JSON.stringify(c), before);
});

test('M9: chiều xoay đúng quy ước — sau U hàng trên mặt trước thành đỏ; sau R cột phải mặt trên thành xanh lá', () => {
  const u = faces(move(solved(), 'U'));
  assert.deepEqual(u.F.slice(0, 3), ['R', 'R', 'R'], 'U: các ô xanh lá chạy sang trái, ô đỏ chạy vào mặt trước');
  assert.deepEqual(u.L.slice(0, 3), ['G', 'G', 'G']);
  const u2 = faces(move(solved(), "U'"));
  assert.deepEqual(u2.F.slice(0, 3), ['O', 'O', 'O']);
  const r = faces(move(solved(), 'R'));
  assert.deepEqual([r.U[2], r.U[5], r.U[8]], ['G', 'G', 'G'], 'R: cột phải mặt trước chạy lên mặt trên');
  assert.deepEqual([r.F[2], r.F[5], r.F[8]], ['Y', 'Y', 'Y']);
  const r2 = faces(move(solved(), "R'"));
  assert.deepEqual([r2.D[2], r2.D[5], r2.D[8]], ['G', 'G', 'G'], "R': cột phải mặt trước chạy xuống mặt dưới");
});

test('M10: lùi một nước (giữ danh sách trạng thái) trả về đúng trạng thái trước đó', () => {
  const rand = seeded(3);
  const history = [solved()];
  for (const m of randomSeq(rand, 20, KID_MOVES)) history.push(move(history[history.length - 1], m));
  while (history.length > 1) {
    const before = faceString(history[history.length - 2]);
    history.pop();
    assert.equal(faceString(history[history.length - 1]), before);
  }
  assert.equal(faceString(history[0]), start);
});

test('M11: sau 1.000 chuỗi ngẫu nhiên, mọi góc / cạnh vẫn đúng bộ màu của một góc / cạnh thật', () => {
  const pieceSets = (c) => {
    const by = new Map();
    for (const s of c) { const k = s.p.join(','); by.set(k, [...(by.get(k) ?? []), s.c]); }
    return [...by.values()].filter((v) => v.length > 1).map((v) => v.sort().join('')).sort();
  };
  const ref = pieceSets(solved());
  assert.equal(ref.length, 20, '8 góc + 12 cạnh');
  const rand = seeded(99);
  for (let k = 0; k < 1000; k++) {
    const c = moves(solved(), randomSeq(rand, 30));
    assert.deepEqual(pieceSets(c), ref);
    for (const s of c) assert.ok(s.p.every((v) => v >= -1 && v <= 1) && s.n.filter((v) => v !== 0).length === 1);
  }
});

test('M12: xáo không ra khối đã giải, không có hai nước liền nhau triệt tiêu nhau', () => {
  const rand = seeded(11);
  for (let k = 0; k < 200; k++) {
    const n = 1 + (k % 3);
    const { cube, seq } = scramble(n, rand);
    assert.equal(seq.length, n);
    assert.equal(isSolved(cube), false);
    for (let i = 1; i < seq.length; i++) assert.notEqual(seq[i], inverse(seq[i - 1]));
    assert.ok(seq.every((m) => KID_MOVES.includes(m)));
  }
});

test('ô giữa và vị trí ô: faceIndexOf / centerColor', () => {
  assert.deepEqual(faceIndexOf([0, 0, 1], [0, 0, 1]), { face: 'F', index: 4 });
  assert.deepEqual(faceIndexOf([1, 1, 1], [0, 1, 0]), { face: 'U', index: 8 });
  assert.deepEqual(faceIndexOf([1, 1, 1], [1, 0, 0]), { face: 'R', index: 0 });
  const c = moves(solved(), ['U', 'R', "U'", 'R']);
  for (const f of FACES) assert.equal(centerColor(c, f), faces(solved())[f][4]);
});
