// Cú chơi rất dễ + gợi ý cho bé (SPEC 6.3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromFEN, startPosition, makeMove, legalMoves, gameStatus, sqName } from '../../app/js/chess-full.js';
import { cuMove, hintMove, playableMoves } from '../../app/js/cu-ai.js';

const seq = (...xs) => { let i = 0; return () => xs[i++ % xs.length]; };
const mv = (m) => sqName(m.from) + sqName(m.to);

test('Cú luôn đi nước hợp lệ; hết nước thì trả về null', () => {
  let pos = startPosition();
  for (let i = 0; i < 60; i++) {
    const st = gameStatus(pos);
    if (st.over) break;
    const m = cuMove(pos);
    assert.ok(legalMoves(pos).some((x) => x.from === m.from && x.to === m.to));
    pos = makeMove(pos, m);
  }
  assert.equal(cuMove(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), null);
});

test('phong cấp chỉ thành Hậu', () => {
  const ms = playableMoves(fromFEN('8/P6k/8/8/8/8/8/K7 w - - 0 1')).filter((m) => m.promotion);
  assert.deepEqual(ms.map((m) => m.promotion), ['Q']);
});

test('Cú chỉ đi nước chiếu hết khi "tung xúc xắc" trúng (~30%), nếu không thì đi nước khác', () => {
  // Đen đi: Hậu đen h2 + Vua đen f3 có nước chiếu hết Vua trắng h1 (ví dụ Hậu sang g2).
  const pos = fromFEN('8/8/8/8/8/5k2/7q/7K b - - 0 1');
  const mates = playableMoves(pos).filter((m) => gameStatus(makeMove(pos, m)).result === 'checkmate');
  assert.ok(mates.length > 0);
  assert.equal(gameStatus(makeMove(pos, cuMove(pos, seq(0.1)))).result, 'checkmate');
  const m = cuMove(pos, seq(0.9, 0.9, 0.5));
  assert.notEqual(gameStatus(makeMove(pos, m)).result, 'checkmate');
});

test('Cú ăn quân giá trị cao nhất khi "tung xúc xắc" trúng (~40%)', () => {
  // Hậu đen d5 ăn được Tốt e4 hoặc Xe a5 → chọn ăn Xe (giá trị cao hơn).
  const pos = fromFEN('4k3/8/8/R2q4/4P3/8/8/4K3 b - - 0 1');
  assert.equal(mv(cuMove(pos, seq(0.1, 0))), 'd5a5');
  // Xúc xắc không trúng (≥ 0.4): Cú đi ngẫu nhiên, không nhất thiết ăn quân.
  const r = cuMove(pos, seq(0.9, 0));
  assert.equal(mv(r), mv(playableMoves(pos)[0]));
});

test('gợi ý: chiếu hết được thì chỉ chiếu hết', () => {
  const pos = fromFEN('6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
  assert.equal(mv(hintMove(pos)), 'a1a8');
});

test('gợi ý: ăn quân không bị ăn lại, không đưa Hậu vào chỗ bị ăn', () => {
  // Trắng ăn được Xe đen a5 bằng Tốt b4 (an toàn); Hậu trắng ăn Tốt d5 thì bị Tốt c6 ăn lại.
  const pos = fromFEN('4k3/8/2p5/r2p4/1P6/8/8/3QK3 w - - 0 1');
  assert.equal(mv(hintMove(pos)), 'b4a5');
});
