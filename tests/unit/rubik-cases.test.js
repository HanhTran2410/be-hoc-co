// Thư viện trường hợp giải khối thật (SPEC-rubik-that 6.3 — C1, C2a, C2b, C3, C5).
// npm test chạy bản rút gọn; RUBIK_FULL=1 (npm run test:rubik-full) chạy đủ: C2b 2.000 khối, C2a vét hết tầng 3.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyAlg, presses, stateKey, isSolved, faceString } from '../../app/js/rubik/rubik-model.js';
import { analyse, scrambledYellowUp, ALGS } from '../../app/js/rubik/rubik-solver.js';
import {
  CASES, REAL_STEPS, targets, prepare, recognizeAll, runCase, stepDone, preserved, solveReal, doStep,
  petals, yShape, headlights, bars, showMask, sampleOf,
} from '../../app/js/rubik/rubik-cases.js';
import { BUTTONS } from '../../app/js/rubik/rubik-steps.js';

const FULL = process.env.RUBIK_FULL === '1';
const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const YU = applyAlg(applyAlg(scrambledYellowUp(() => 0, 0), ''), '');
const same = (a, b) => a.join() === b.join();
const whiteOf = (c, t) => c.find((s) => s.c === 'W' && c.filter((x) => x.p.join() === s.p.join()).map((x) => x.c).sort().join('') === [...t].sort().join(''));
const isPetal = (c, t) => { const w = whiteOf(c, t); return w.p[1] === 1 && same(w.n, [0, 1, 0]); };

/** "Sau đó" của từng trường hợp (SPEC mục 4) — so khối trước / sau. */
function expected(step, id, a, b, t) {
  const A = analyse(a), B = analyse(b);
  switch (`${step}.${id}`) {
    case 'daisy.A': case 'daisy.B': case 'daisy.D':
      return isPetal(b, t) && petals(b) >= petals(a) + 1;
    case 'daisy.C': case 'daisy.E': return petals(b) >= petals(a); // → thành A, kiểm tra ở doStep
    case 'cross.A': return B.cross === A.cross + 1;
    case 'layer1.A': case 'layer1.B': case 'layer1.C': return B.corners1 === A.corners1 + 1 && B.goals.cross;
    case 'layer1.D': return B.corners1 >= A.corners1 && targets('layer1', b)[0] !== 'stuck';
    case 'layer2.A': case 'layer2.B': return B.mids === A.mids + 1;
    case 'layer2.C': return targets('layer2', b)[0] !== 'stuck';
    case 'ycross.A': return yShape(b) === 'L';
    case 'ycross.B': return yShape(b) === 'line';
    case 'ycross.C': return yShape(b) === 'cross';
    case 'yface.A': return B.goals.yface || [1].includes([[1, 1, 1], [1, 1, -1], [-1, 1, 1], [-1, 1, -1]].filter((p) => b.find((s) => s.p.join() === p.join() && s.n[1] === 1).c === 'Y').length);
    case 'yface.B': case 'yface.C': return [[1, 1, 1], [1, 1, -1], [-1, 1, 1], [-1, 1, -1]].filter((p) => b.find((s) => s.p.join() === p.join() && s.n[1] === 1).c === 'Y').length === 1;
    case 'ycorners.A': return headlights(b).length === 4;
    case 'ycorners.B': return headlights(b).length === 1;
    case 'solved.A': return isSolved(b) || bars(b).length === 1;
    case 'solved.B': return bars(b).length === 1;
    default: return false;
  }
}

/** Đi trọn một bước, bé chọn viên ngẫu nhiên; kiểm tra C1 ở mỗi trường hợp. Ghi nhận trường hợp đã gặp. */
function walkStep(step, c, rand, seen) {
  for (let g = 0; g < 16 && !stepDone(step, c); g++) {
    const list = targets(step, c);
    const t = list[Math.floor(rand() * list.length)];
    c = prepare(step, c, t);
    if (stepDone(step, c)) break;
    for (let chain = 0; chain < 3; chain++) {
      const all = recognizeAll(step, c, t);
      assert.equal(all.length, 1, `${step}: khớp ${all.map((k) => k.id).join(',') || 'không'} trường hợp`);
      const k = all[0];
      const before = c;
      c = runCase(k, c, t).cube;
      seen.add(`${step}.${k.id}`);
      assert.ok(preserved(step, c), `${step}.${k.id}: phá phần đã xong`);
      assert.ok(expected(step, k.id, before, c, t), `${step}.${k.id}: sau đó không đúng bảng`);
      if (!k.next) break;
      assert.equal(recognizeAll(step, c, t)[0]?.id, k.next, `${step}.${k.id}: phải thành ${k.next}`);
    }
  }
  assert.ok(stepDone(step, c), `${step}: chưa xong`);
  return c;
}

test(`C1 + C2b: ${FULL ? 2000 : 150} khối xáo ngẫu nhiên — bé chọn viên bất kỳ, mọi trường hợp đúng bảng, giải xong cả khối`, () => {
  const rand = seeded(2026);
  const seen = new Set();
  const N = FULL ? 2000 : 150;
  for (let i = 0; i < N; i++) {
    let c = scrambledYellowUp(rand);
    try {
      for (const step of REAL_STEPS) c = walkStep(step, c, rand, seen);
    } catch (e) { e.message = `khối thứ ${i} (seed 2026): ${e.message}`; throw e; }
    assert.ok(isSolved(c), `khối thứ ${i}`);
  }
  const all = REAL_STEPS.flatMap((s) => CASES[s].map((k) => `${s}.${k.id}`));
  assert.deepEqual(all.filter((x) => !seen.has(x)), [], 'có trường hợp chưa gặp lần nào');
});

test('C2a tầng 1–2: mọi vị trí × hướng của viên đang làm đều nhận ra được đúng một trường hợp và làm tiếp được', () => {
  const rand = seeded(99);
  const combos = { daisy: new Set(), layer1: new Set(), layer2: new Set() };
  for (let i = 0; i < (FULL ? 600 : 120); i++) {
    let c = scrambledYellowUp(rand);
    for (const step of REAL_STEPS.slice(0, 4)) {
      // Thử TẤT CẢ viên bé có thể chọn ở trạng thái này (không chỉ một)
      for (const t of targets(step, c)) {
        if (combos[step] && t !== 'stuck') {
          const piece = c.filter((s) => { const pc = c.filter((x) => x.p.join() === s.p.join()); return pc.map((x) => x.c).sort().join('') === [...t].sort().join(''); });
          const w = piece.find((s) => s.c === (step === 'layer2' ? piece.map((x) => x.c).sort()[0] : 'W'));
          combos[step].add(`${w.p.join()}|${w.n.join()}`);
        }
        const r = doStep(step, c, (l) => (l.includes(t) ? t : l[0])); // ném lỗi nếu sai
        assert.ok(stepDone(step, r.cube));
      }
      c = doStep(step, c).cube;
    }
  }
  // Bông hoa: cạnh trắng có 24 vị trí × hướng, trừ 4 cánh đã có (trắng nhìn lên ở tầng trên) = 20
  assert.equal(combos.daisy.size, 20, `bông hoa: gặp ${combos.daisy.size}/20 biến thể`);
  // Góc trắng ở tầng trên: 4 vị trí × 3 hướng
  assert.equal(combos.layer1.size, 12, `góc trắng: gặp ${combos.layer1.size}/12 biến thể`);
  // Cạnh không vàng ở tầng trên: 4 vị trí × 2 hướng
  assert.equal(combos.layer2.size, 8, `cạnh giữa: gặp ${combos.layer2.size}/8 biến thể`);
});

test(`C2a tầng 3: vét ${FULL ? 'hết' : 'một phần'} các trạng thái tầng trên (hai tầng dưới đã xong) — quy trình bước 4–7 luôn giải xong`, () => {
  // Liệt kê trạng thái tầng trên bằng BFS từ khối đã giải với các nước giữ nguyên hai tầng dưới.
  const gens = ['U', ALGS.sune, ALGS.fruf, ALGS.tperm, ALGS.uperm];
  const seenKeys = new Set([stateKey(YU)]);
  let frontier = [YU];
  const states = [YU];
  const LIMIT = FULL ? Infinity : 600;
  while (frontier.length && states.length < LIMIT) {
    const next = [];
    for (const c of frontier) for (const g of gens) {
      const n = applyAlg(c, g);
      const k = stateKey(n);
      if (seenKeys.has(k)) continue;
      seenKeys.add(k); next.push(n); states.push(n);
    }
    frontier = next;
  }
  if (FULL) assert.equal(states.length, 62208, 'số trạng thái tầng trên (đủ cả xoay tầng trên)');
  const rand = seeded(3);
  for (const s of states) {
    let c = s;
    for (const step of REAL_STEPS.slice(4)) c = walkStep(step, c, rand, new Set());
    assert.ok(isSolved(c), faceString(s));
  }
});

test('C3: mỗi trường hợp có hình mẫu, hình nhận ra đúng trường hợp của nó, chỉ tô ô cần nhìn', () => {
  for (const step of REAL_STEPS) for (const k of CASES[step]) {
    const s = sampleOf(step, k.id);
    assert.ok(s, `thiếu hình mẫu ${step}.${k.id}`);
    assert.deepEqual(recognizeAll(step, s.cube, s.target).map((x) => x.id), [k.id], `hình mẫu ${step}.${k.id}`);
    const mask = showMask(step, s.cube, s.target);
    assert.ok(mask.size >= 1 && mask.size < 54, `${step}.${k.id}: tô ${mask.size} ô`);
    if (s.target && s.target !== 'stuck') {
      // Viên đang làm phải được tô
      const piece = s.cube.filter((x) => { const pc = s.cube.filter((y) => y.p.join() === x.p.join()); return pc.map((y) => y.c).sort().join('') === [...s.target].sort().join(''); });
      for (const x of piece) assert.ok(mask.has(`${x.p.join()}|${x.n.join()}`), `${step}.${k.id}: viên đang làm không được tô`);
    }
  }
});

test('C5: mọi nước trong thư viện (công thức + đặt khối) có nút, thẻ và câu Cú đọc; số lần lặp đúng bảng', () => {
  for (const step of REAL_STEPS) for (const k of CASES[step]) {
    for (const m of [...presses(k.alg), ...k.setup.map((s) => s.move), 'y']) {
      assert.ok(BUTTONS[m], `${step}.${k.id}: không có nút ${m}`);
    }
  }
  assert.deepEqual(CASES.layer1.map((k) => k.repeat), [1, 3, 5, 1], 'góc trắng: sang phải 1, lên 3, ra trước 5, kẹt 1');
  assert.equal(CASES.daisy.length, 5);
});
