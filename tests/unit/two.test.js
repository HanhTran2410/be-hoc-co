// Hai bạn chơi (SPEC-luat-2nguoi phần B — L7, L8, L9): đi lại bằng lịch sử thế cờ, lưu riêng khỏi ván với Cú.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromFEN, toFEN, legalMoves, makeMove, gameStatus, sqName, sqOf } from '../../app/js/chess-full.js';
import { createStore, migrate, KEY } from '../../app/js/storage.js';
import { resultOf } from '../../app/js/two.js';
import { ruleLine } from '../../app/js/board-view.js';

const mem = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), map: m };
};
const find = (pos, s) => legalMoves(pos).find((m) => sqName(m.from) + sqName(m.to) + (m.promotion ?? '') === s);

/** Như two.js: lịch sử là danh sách thế cờ; đi lại = bỏ thế cuối. Lưu qua FEN rồi đọc lại. */
function roundTrip(fen, mv) {
  const history = [fromFEN(fen)];
  const m = find(history[0], mv);
  assert.ok(m, `có nước ${mv}`);
  history.push(makeMove(history[0], m));
  const saved = history.map(toFEN);
  const back = saved.map(fromFEN);
  back.pop();
  return { m, after: history[1], restored: toFEN(back[back.length - 1]) };
}

test('L7: đi lại khôi phục đúng sau nhập thành (Vua, Xe, quyền nhập thành)', () => {
  const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
  const { m, after, restored } = roundTrip(fen, 'e1g1');
  assert.equal(m.castle, 'K');
  assert.equal(after.board[sqOf('f1')], 'wR');
  assert.equal(restored, fen);
  assert.equal(ruleLine(m, new Set()), 'rule.castled');
});

test('L7: đi lại khôi phục đúng sau ăn qua đường (Tốt bị ăn trở lại)', () => {
  const fen = '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2';
  const { m, after, restored } = roundTrip(fen, 'e5d6');
  assert.ok(m.ep);
  assert.equal(after.board[sqOf('d5')], null);
  assert.equal(restored, fen);
  assert.equal(fromFEN(restored).board[sqOf('d5')], 'bP');
});

test('L7 + L8: đi lại sau phong cấp trả Tốt về hàng 7 / hàng 2; Đen phong ra quân đen', () => {
  for (const [fen, mv, sq, pc] of [
    ['4k3/P7/8/8/8/8/8/4K3 w - - 0 1', 'a7a8N', 'a8', 'wN'],
    ['4k3/8/8/8/8/8/p7/4K3 b - - 0 1', 'a2a1B', 'a1', 'bB'],
    ['4k3/8/8/8/8/8/p7/4K3 b - - 0 1', 'a2a1R', 'a1', 'bR'],
  ]) {
    const { after, restored } = roundTrip(fen, mv);
    assert.equal(after.board[sqOf(sq)], pc);
    assert.equal(restored, fen);
  }
});

test('ruleLine: nhắc mỗi luật một lần trong ván', () => {
  const told = new Set();
  const m = { castle: 'K' };
  assert.equal(ruleLine(m, told), 'rule.castled');
  assert.equal(ruleLine(m, told), null);
  assert.equal(ruleLine({ ep: true }, told), 'rule.enPassant');
  assert.equal(ruleLine({}, told), null);
});

test('resultOf: chiếu hết → bên thắng; hết nước / không đủ quân → kiểu hoà', () => {
  assert.equal(resultOf(gameStatus(fromFEN('R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1'))), 'w');
  assert.equal(resultOf(gameStatus(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))), 'stalemate');
  assert.equal(resultOf(gameStatus(fromFEN('7k/8/6K1/8/8/8/8/8 w - - 0 1'))), 'insufficient');
  assert.equal(resultOf(gameStatus(fromFEN('4k3/8/8/8/8/8/8/R3K3 w - - 0 1'))), null);
});

test('L9: ván 2 người lưu riêng, không đụng ván / thống kê với Cú; đi lại từ thẻ kết thúc trừ lại', () => {
  const m = mem();
  const s = createStore(m);
  s.saveGame({ history: ['cu'], last: null, level: 'easy' });
  s.saveTwoGame({ history: ['a', 'b'], last: { from: 12, to: 28 } });
  s.recordTwo('w');
  s.recordTwo('stalemate');
  s.recordTwo('agreed');
  assert.deepEqual(s.twoStats, { played: 3, w: 1, b: 0, drawn: 2 });
  assert.equal(s.twoGame, null);
  assert.deepEqual(s.game.history, ['cu'], 'ván với Cú còn nguyên');
  assert.equal(s.stats.easy.played, 0);
  s.unrecordTwo('w');
  assert.deepEqual(s.twoStats, { played: 2, w: 0, b: 0, drawn: 2 });
  s.twoFacing = true;
  const again = createStore(m);
  assert.equal(again.twoFacing, true);
  assert.deepEqual(again.twoStats, { played: 2, w: 0, b: 0, drawn: 2 });
  again.resetProgress();
  assert.deepEqual(again.twoStats, { played: 0, w: 0, b: 0, drawn: 0 });
  assert.equal(again.game, null);
  assert.equal(again.twoFacing, true, 'xoá tiến độ giữ cài đặt hướng bàn');
});

test('L9: dữ liệu cũ không có "two" → mặc định; "two" hỏng → mặc định', () => {
  const d = migrate({ version: 1, play: { game: null } });
  assert.deepEqual(d.two, { game: null, stats: { played: 0, w: 0, b: 0, drawn: 0 }, facing: false });
  const bad = migrate({ version: 1, two: { game: { history: [1] }, stats: { w: -1, b: 'x', played: 2 }, facing: 'yes' } });
  assert.equal(bad.two.game, null);
  assert.deepEqual(bad.two.stats, { played: 2, w: 0, b: 0, drawn: 0 });
  assert.equal(bad.two.facing, false);
  const m = mem({ [KEY]: '{"version":1,"two":{"game":{"history":["x"],"last":null}}}' });
  assert.deepEqual(createStore(m).twoGame, { history: ['x'], last: null });
});
