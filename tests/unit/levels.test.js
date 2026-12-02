// Kiểm tra mọi màn chơi (SPEC mục 6 — AC12).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sq, name, initialState, getLegalMoves, getAttackedSquares, applyMove, solve } from '../../app/js/chess-rules.js';
import { LESSONS, LINES, introLines } from '../../app/js/content.js';

const levels = LESSONS.flatMap((l) => l.levels.map((lv, i) => ({ lesson: l, lv, i, label: `${l.name} ${i + 1}` })));
const stateOf = (l, lv) => initialState({ ...lv, piece: l.piece });

test('tổng cộng 22 màn chơi, 6 quân, đúng thứ tự Xe → Tượng → Hậu → Vua → Mã → Tốt', () => {
  assert.equal(levels.length, 22);
  assert.deepEqual(LESSONS.map((l) => l.piece), ['R', 'B', 'Q', 'K', 'N', 'P']);
});

test('mốc 3: mở đủ 6 quân', () => {
  assert.deepEqual(LESSONS.filter((l) => l.ready).map((l) => l.id), ['rook', 'bishop', 'queen', 'king', 'knight', 'pawn']);
});

for (const { lesson, lv, label } of levels) {
  test(`màn ${label}: dữ liệu hợp lệ`, () => {
    const all = [lv.start, ...lv.stars, ...Object.keys(lv.enemies ?? {})];
    all.forEach(sq); // ném lỗi nếu toạ độ sai
    assert.equal(new Set(all).size, all.length, 'sao / quân đen / ô xuất phát không được trùng nhau');
    assert.ok(lv.stars.length > 0);
    for (const t of Object.values(lv.enemies ?? {})) assert.ok('RBQNP'.includes(t), 'không có Vua đen');
    if (lv.say) assert.ok(LINES[lv.say], `thiếu câu thoại ${lv.say}`);
  });

  test(`màn ${label}: giải được bằng các nước đi hợp lệ, bàn cờ cập nhật đúng`, () => {
    let s = stateOf(lesson, lv);
    const path = solve(s);
    assert.ok(path && path.length > 0, 'phải có đường lấy hết sao');
    let enemies = s.enemies.size, stars = s.stars.size;
    for (const to of path) {
      assert.ok(getLegalMoves(s).includes(to), `${name(to)} phải là nước hợp lệ`);
      const r = applyMove(s, to);
      if (r.captured) enemies--;
      if (r.gotStar) stars--;
      s = r.state;
      assert.equal(s.enemies.size, enemies);
      assert.equal(s.stars.size, stars);
      assert.ok(!s.enemies.has(s.pos));
    }
    assert.equal(s.stars.size, 0);
  });

  if (lesson.piece === 'K') {
    test(`màn ${label}: Vua xuất phát an toàn, không có sao trên ô nguy hiểm`, () => {
      const s = stateOf(lesson, lv);
      const attacked = getAttackedSquares(s);
      assert.ok(!attacked.has(s.pos));
      for (const st of s.stars) assert.ok(!attacked.has(st), `sao ${name(st)} nằm trên ô nguy hiểm`);
    });
  }
}

test('Vua 3: ô e3 trên đường thẳng lên sao là ô nguy hiểm, phải đi vòng', () => {
  const k = LESSONS.find((l) => l.id === 'king');
  const s = stateOf(k, k.levels[2]);
  assert.ok(getAttackedSquares(s).has(sq('e3')));
  const path = solve(s).map(name);
  assert.ok(!path.includes('e3'));
});

test('Tốt 3: bắt buộc ăn chéo d3 (c3 chặn đường)', () => {
  const p = LESSONS.find((l) => l.id === 'pawn');
  const s = stateOf(p, p.levels[2]);
  assert.deepEqual(getLegalMoves(s).map(name), ['d3']);
});

test('Tốt 4: lời giải có phong cấp rồi đi như Hậu', () => {
  const p = LESSONS.find((l) => l.id === 'pawn');
  let s = stateOf(p, p.levels[3]);
  let promoted = false;
  for (const to of solve(s)) { const r = applyMove(s, to); promoted ||= r.promoted; s = r.state; }
  assert.ok(promoted);
  assert.equal(s.piece, 'Q');
});

test('mỗi quân có câu giới thiệu và câu nhắc luật', () => {
  for (const l of LESSONS) {
    assert.ok(introLines(l).length >= 3, l.id);
    assert.ok(LINES[`${l.id}.howTo`], l.id);
  }
});
