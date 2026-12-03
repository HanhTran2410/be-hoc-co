// Bộ giải Rubik từng tầng (SPEC-rubik-tang 6.3 — S1–S8).
// npm test chạy bản rút gọn; `npm run test:rubik-full` chạy đủ số lượng trong spec (S1 2.000 bài / bước, S2 500 khối).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solved, applyAlg, invertAlg, presses, faceString, turn, centerColor, isSolved } from '../../app/js/rubik/rubik-model.js';
import {
  ALGS, GOALS, analyse, stepOf, nextTurn, solveAll, scrambledYellowUp, makeExercise, orientYellowUp, SOLVE_BUTTONS,
} from '../../app/js/rubik/rubik-solver.js';

const FULL = process.env.RUBIK_FULL === '1';
const S1_N = FULL ? 2000 : 25;
const S2_N = FULL ? 500 : 40;
const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const YU = applyAlg(solved(), 'z2'); // khối đã giải, cầm vàng trên
const ORIENTS = ['', 'y', 'y2', "y'", 'x', "x'", 'x2', 'z', "z'", 'x y', 'x y2', "x y'", "x' y", "x' y2", "x' y'", 'z y', 'z y2', "z y'", "z' y", "z' y2", "z' y'", 'x2 y', 'x2 y2', "x2 y'"];
const MAX_LOTS = { daisy: 1, cross: 1, layer1: 2, layer2: 2, ycross: 3, yface: 3, ycorners: 3, solved: 3 };

/** Làm hết bước `goal` theo đúng chuỗi app tính; kiểm tra không phá mục tiêu trước và không vượt số lượt tối đa. */
function runStep(cube, goal) {
  const before = GOALS.slice(0, GOALS.indexOf(goal));
  let c = cube, lotsUsed = 0, turns = 0;
  while (stepOf(c) === goal) {
    const t = nextTurn(c);
    assert.ok(t, `không tìm được lượt cho ${goal}`);
    assert.ok(t.lots.length <= MAX_LOTS[goal], `${goal}: cần ${t.lots.length} lượt`);
    lotsUsed = Math.max(lotsUsed, t.lots.length);
    c = applyAlg(c, t.alg);
    const g = analyse(c).goals;
    for (const p of before) assert.ok(g[p] || (p === 'daisy' && g.cross), `${goal} phá mục tiêu ${p}`);
    assert.ok(++turns < 30, `${goal}: quá nhiều lượt`);
  }
  return c;
}

test('S7: applyAlg / invertAlg — chuỗi rồi chuỗi đảo thì về như cũ (có U2, R2, quay cả khối)', () => {
  const start = faceString(solved());
  for (const s of [...Object.values(ALGS), "R U2 R' y F2 x' L z2", "y' R2 U' x2 F"]) {
    assert.equal(faceString(applyAlg(applyAlg(solved(), s), invertAlg(s))), start, s);
  }
  assert.equal(invertAlg("R U2 R' F"), "F' R U2 R'");
  assert.deepEqual(presses(ALGS.sune), ['R', 'U', "R'", 'U', 'R', 'U', 'U', "R'"]);
  assert.equal(presses(ALGS.tperm).length, 15);
  assert.equal(presses(ALGS.uperm).length, 12);
});

test('S5: quay cả khối — y×4 = như cũ, y rồi y\' = như cũ, ô giữa đổi chỗ đúng; x, z tương tự', () => {
  const start = faceString(solved());
  for (const w of ['x', 'y', 'z']) {
    assert.equal(faceString(applyAlg(solved(), `${w} ${w} ${w} ${w}`)), start, w);
    assert.equal(faceString(applyAlg(solved(), `${w} ${w}'`)), start, w);
  }
  const y = turn(solved(), 'y');
  assert.equal(centerColor(y, 'F'), 'R', 'y: mặt phải (đỏ) ra trước');
  assert.equal(centerColor(y, 'U'), 'W');
  const x = turn(solved(), 'x');
  assert.equal(centerColor(x, 'U'), 'G', 'x: mặt trước (xanh lá) lên trên');
  assert.equal(centerColor(applyAlg(solved(), 'z2'), 'U'), 'Y');
  assert.equal(isSolved(y), true, 'quay cả khối không làm khối rối');
});

test('nút của bé: 10 nút, mỗi nút + nút ngược = như cũ', () => {
  assert.equal(SOLVE_BUTTONS.length, 10);
  for (const b of SOLVE_BUTTONS) assert.equal(faceString(applyAlg(YU, `${b} ${invertAlg(b)}`)), faceString(YU), b);
});

test('S3: hàm kiểm tra mục tiêu đúng trên khối mẫu, không phụ thuộc tư thế (quay quanh trục đứng)', () => {
  assert.deepEqual(GOALS.map((g) => analyse(YU).goals[g]), GOALS.map(() => true));
  // Chỉ làm rối tầng trên: tầng 1, 2 vẫn xong
  const ll = applyAlg(YU, invertAlg(ALGS.sune));
  const g = analyse(ll).goals;
  assert.equal(g.layer2, true);
  assert.equal(g.yface, false);
  // Phá tầng giữa
  const mid = applyAlg(YU, invertAlg(ALGS.right));
  assert.equal(analyse(mid).goals.layer1, true);
  assert.equal(analyse(mid).goals.layer2, false);
  // Khối trắng trên: chưa đạt gì (phải lật vàng lên trước)
  assert.equal(analyse(solved()).yellowUp, false);
  const rand = seeded(5);
  for (let i = 0; i < 30; i++) {
    const c = scrambledYellowUp(rand, 8);
    const a = analyse(c).goals;
    for (const w of ['y', 'y2', "y'"]) assert.deepEqual(analyse(applyAlg(c, w)).goals, a, `tư thế ${w}`);
  }
});

test('S8: stepOf = mục tiêu đầu tiên chưa đạt; khối đã giải = done; vàng chưa ở trên = orient', () => {
  assert.equal(stepOf(YU), 'done');
  assert.equal(stepOf(solved()), 'done', 'khối đã giải dù cầm thế nào');
  assert.equal(stepOf(applyAlg(solved(), "R U x")), 'orient');
  assert.equal(stepOf(applyAlg(YU, invertAlg(ALGS.sune))), 'yface');
  assert.equal(stepOf(applyAlg(YU, invertAlg(ALGS.uperm))), 'solved');
  assert.equal(stepOf(applyAlg(YU, invertAlg(ALGS.tperm))), 'ycorners');
  assert.equal(stepOf(applyAlg(YU, invertAlg(ALGS.right))), 'layer2');
  assert.equal(stepOf(applyAlg(YU, invertAlg(ALGS.sexy))), 'layer1');
  const c = applyAlg(solved(), "x R U F'");
  assert.equal(stepOf(applyAlg(c, orientYellowUp(c))) !== 'orient', true, 'orientYellowUp đưa vàng lên trên');
});

test(`S2: ${S2_N} khối xáo ngẫu nhiên, tư thế ban đầu ngẫu nhiên (24 tư thế) — giải xong theo đúng chuỗi app tính`, () => {
  const rand = seeded(2026);
  for (let i = 0; i < S2_N; i++) {
    const seedNote = `khối thứ ${i} (seed 2026)`;
    let c = applyAlg(scrambledYellowUp(rand), ORIENTS[i % ORIENTS.length]);
    if (stepOf(c) === 'orient') c = applyAlg(c, orientYellowUp(c));
    assert.notEqual(stepOf(c), 'orient', seedNote);
    for (const g of GOALS) if (stepOf(c) === g) c = runStep(c, g);
    assert.equal(stepOf(c), 'done', seedNote);
  }
});

// S1 + S4 + S6: bài tập từng bước
for (const goal of GOALS) {
  test(`S1, S4: ${S1_N} bài tập bước "${goal}" đúng điều kiện và giải được bằng chuỗi app tính`, () => {
    const rand = seeded(100 + GOALS.indexOf(goal));
    const seen = new Set();
    for (let i = 0; i < S1_N; i++) {
      const ex = makeExercise(goal, rand, goal === 'daisy' ? { missingOne: true, maxMoves: 3 } : {});
      assert.ok(ex, `không tạo được bài ${goal}`);
      const g = analyse(ex.cube).goals;
      for (const p of ex.previousGoals) assert.ok(g[p], `bài ${goal}: chưa đạt ${p}`);
      assert.equal(g[goal], false, `bài ${goal}: mục tiêu đã đạt sẵn`);
      assert.equal(stepOf(ex.cube), goal);
      assert.ok(ex.solution.length <= MAX_LOTS[goal]);
      if (goal === 'daisy') {
        // S6: bài "đưa một cánh lên" — thiếu đúng một cánh, lời giải 1–3 nước, không làm rơi cánh đã có
        const a = analyse(ex.cube);
        assert.equal(a.petals, 3, 'bé thấy đúng 3 cánh');
        assert.equal(a.cross, 0, 'không có cạnh trắng nằm sẵn ở dưới');
        assert.ok(ex.presses >= 1 && ex.presses <= 3, `bông hoa: ${ex.presses} nước`);
        const after = analyse(applyAlg(ex.cube, ex.solution.join(' ')));
        assert.equal(after.petals, 4, 'xong bài là đủ 4 cánh nhìn thấy');
      } else {
        runStep(ex.cube, goal);
      }
      // Ghi nhận dạng để chắc có đủ các dạng có tên (bước 4–7)
      const a = analyse(ex.cube);
      if (goal === 'ycross') seen.add(`cạnh vàng ${a.topEdgesY}`);
      if (goal === 'yface') seen.add(`góc vàng ${a.topCornersY}`);
      if (goal === 'ycorners') seen.add(`góc đúng chỗ ${a.placed}`);
    }
    if (goal === 'ycross') for (const k of [0, 2]) assert.ok(seen.has(`cạnh vàng ${k}`), `thiếu dạng ${k} cạnh vàng`);
    if (goal === 'yface' && FULL) for (const k of [0, 1, 2]) assert.ok(seen.has(`góc vàng ${k}`), `thiếu dạng ${k} góc vàng`);
  });
}

test('S1: các dạng có tên ở tầng 3 đều giải được trong số lần tối đa', () => {
  // Dấu cộng vàng: chấm (0 cạnh), chữ L, đường thẳng — tạo bằng cách đảo công thức trên khối đã giải
  const cases = {
    'đường thẳng': invertAlg(ALGS.fruf),
    'chữ L': `${invertAlg(ALGS.fruf)} U ${invertAlg(ALGS.fruf)}`,
    'mặt vàng — cá (1 góc)': invertAlg(ALGS.sune),
    'đổi góc (đèn pha)': invertAlg(ALGS.tperm),
    'đổi cạnh (3 cạnh)': invertAlg(ALGS.uperm),
    'đổi cạnh (2 cặp đối)': `${ALGS.uperm} y2 ${ALGS.uperm} y2`,
  };
  for (const [name, setup] of Object.entries(cases)) {
    let c = applyAlg(YU, setup);
    for (const g of GOALS) if (stepOf(c) === g) c = runStep(c, g);
    assert.equal(stepOf(c), 'done', name);
  }
});
