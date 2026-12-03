// Dải thẻ mũi tên + bài tập "còn thiếu n viên" của màn giải từng tầng (SPEC-rubik-tang 3.3, 5.1).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyse, stepOf, nextTurn, ALGS } from '../../app/js/rubik/rubik-solver.js';
import { splitLot, roundCube, petalCube, BUTTONS } from '../../app/js/rubik/rubik-steps.js';
import { RUBIK_COURSE } from '../../app/js/rubik/rubik-content.js';
import { LINES } from '../../app/js/content.js';

const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

test('splitLot: phần đặt khối (nét đứt) tách khỏi công thức có tên; U2 / F2 / y2 hiện thành 2 thẻ', () => {
  assert.deepEqual(splitLot('y U2 F2'), [
    { kind: 'setup', name: 'Đặt khối', moves: ['y', 'U', 'U'] },
    { kind: 'alg', name: 'Lật cánh', moves: ['F', 'F'] },
  ]);
  const g = splitLot(`y2 ${ALGS.sexy} ${ALGS.sexy} ${ALGS.sexy}`);
  assert.equal(g[0].moves.join(' '), 'y y');
  assert.equal(g[1].name, 'Phải – Trên × 3');
  assert.equal(g[1].moves.length, 12);
  // Công thức bắt đầu bằng U (cạnh sang phải) không bị nhận nhầm U là phần đặt khối
  assert.deepEqual(splitLot(ALGS.right).map((x) => x.kind), ['alg']);
  assert.deepEqual(splitLot(`U' ${ALGS.left}`).map((x) => x.name), ['Đặt khối', 'Cạnh sang trái']);
  assert.equal(splitLot("U R F'", true)[0].kind, 'free');
});

test('mọi thẻ đều có nút tương ứng và câu Cú đọc', () => {
  for (const [m, b] of Object.entries(BUTTONS)) assert.ok(LINES[b.line], `${m}: thiếu câu ${b.line}`);
});

test('bài "còn thiếu n viên": đúng bước, đúng số viên còn thiếu; bông hoa thiếu đúng 1 cánh', () => {
  const rand = seeded(7);
  const count = { cross: (a) => a.cross, layer1: (a) => a.corners1 };
  for (const goal of ['cross', 'layer1']) {
    for (const remaining of [1, 2]) {
      const c = roundCube(goal, remaining, rand);
      assert.equal(stepOf(c), goal);
      assert.ok(4 - count[goal](analyse(c)) <= remaining, `${goal}: còn thiếu quá ${remaining} viên`);
      assert.ok(nextTurn(c), 'có lượt để làm');
    }
  }
  for (const n of [1, 2, 3]) {
    const c = petalCube(n, rand);
    const a = analyse(c);
    assert.equal(a.petals, 3);
    assert.equal(a.cross, 0);
    assert.ok(nextTurn(c).alg.split(' ').length <= n);
  }
});

test('bài T1 Tầng 1: 10 màn, mỗi màn có câu thoại, kiểu màn hợp lệ', () => {
  const t1 = RUBIK_COURSE.find((l) => l.id === 'rubik-t1');
  assert.equal(t1.levels.length, 10);
  for (const lv of t1.levels) {
    assert.ok(LINES[lv.say], lv.say);
    assert.ok(['watch', 'petal', 'follow', 'self'].includes(lv.mode));
    assert.ok(LINES[`rubik.step.goal.${lv.goal}`], lv.goal);
  }
});

test('T2, T3: mọi màn hợp lệ; bài xem tầng 2 đúng công thức đã chọn; bài tầng 3 đúng bước', () => {
  for (const id of ['rubik-t2', 'rubik-t3']) {
    const l = RUBIK_COURSE.find((x) => x.id === id);
    for (const lv of l.levels) {
      assert.ok(LINES[lv.say], lv.say);
      assert.ok(LINES[`rubik.step.goal.${lv.goal}`], lv.goal);
    }
  }
  assert.equal(RUBIK_COURSE.find((x) => x.id === 'rubik-t2').levels.length, 4);
  assert.equal(RUBIK_COURSE.find((x) => x.id === 'rubik-t3').levels.length, 12);
  const rand = seeded(11);
  for (const alg of ['right', 'left']) {
    const c = roundCube('layer2', 1, rand, { alg });
    assert.equal(stepOf(c), 'layer2');
    const t = nextTurn(c);
    assert.equal(t.lots.length, 1);
    assert.ok(splitLot(t.lots[0]).some((g) => g.kind === 'alg' && g.name === (alg === 'right' ? 'Cạnh sang phải' : 'Cạnh sang trái')), alg);
  }
  for (const goal of ['ycross', 'yface', 'ycorners', 'solved']) {
    for (let i = 0; i < 3; i++) assert.equal(stepOf(roundCube(goal, 1, rand)), goal);
  }
});
