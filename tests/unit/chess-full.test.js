// Bộ luật cờ vua đầy đủ (SPEC 6.3 — AC22): perft chuẩn + các luật đặc biệt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fromFEN, toFEN, startPosition, legalMoves, makeMove, perft, gameStatus, inCheck, sqOf, sqName, START_FEN,
} from '../../app/js/chess-full.js';

const PERFT = [
  ['vị trí ban đầu', START_FEN, [20, 400, 8902]],
  ['Kiwipete', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['thế 3 (tàn cuộc, qua đường)', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['thế 4 (phong cấp, nhập thành bên đen)', 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['thế 5', 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
];

for (const [label, fen, counts] of PERFT) {
  test(`perft ${label}: ${counts.join(', ')}`, () => {
    const pos = fromFEN(fen);
    counts.forEach((n, i) => assert.equal(perft(pos, i + 1), n, `độ sâu ${i + 1}`));
  });
}

const play = (pos, ...sans) => {
  // Đi theo cặp ô "e2e4"; phong cấp thêm chữ cái: "a7a8Q".
  for (const s of sans) {
    const from = sqOf(s.slice(0, 2)), to = sqOf(s.slice(2, 4)), promo = s[4] ?? null;
    const m = legalMoves(pos).find((x) => x.from === from && x.to === to && (x.promotion ?? null) === (promo ?? (x.promotion ? 'Q' : null)));
    assert.ok(m, `nước ${s} phải hợp lệ ở ${toFEN(pos)}`);
    pos = makeMove(pos, m);
  }
  return pos;
};
const has = (pos, s) => legalMoves(pos).some((m) => sqName(m.from) + sqName(m.to) === s);

test('FEN: đọc rồi ghi lại giữ nguyên', () => {
  for (const [, fen] of PERFT) assert.equal(toFEN(fromFEN(fen)), fen);
});

test('chiếu hết: thế chiếu hết nhanh 4 nước (Scholar\'s mate) → trắng thắng', () => {
  const pos = play(startPosition(), 'e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7');
  const st = gameStatus(pos);
  assert.equal(st.check, true);
  assert.equal(st.result, 'checkmate');
  assert.equal(st.winner, 'w');
  assert.equal(st.over, true);
});

test('hết nước đi mà không bị chiếu = hoà', () => {
  const st = gameStatus(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'));
  assert.equal(st.check, false);
  assert.equal(st.result, 'stalemate');
  assert.equal(st.winner, null);
});

test('hoà khi không đủ quân: chỉ còn hai Vua, hoặc Vua + Mã', () => {
  assert.equal(gameStatus(fromFEN('8/8/4k3/8/8/3K4/8/8 w - - 0 1')).result, 'insufficient');
  assert.equal(gameStatus(fromFEN('8/8/4k3/8/8/3KN3/8/8 w - - 0 1')).result, 'insufficient');
  assert.equal(gameStatus(fromFEN('8/8/4k3/8/8/3KR3/8/8 w - - 0 1')).over, false);
});

test('không được đi nước để Vua mình bị chiếu (quân bị ghim)', () => {
  // Mã trắng e2 bị Xe đen e8 ghim vào Vua e1.
  const pos = fromFEN('4r2k/8/8/8/8/8/4N3/4K3 w - - 0 1');
  assert.ok(!legalMoves(pos).some((m) => sqName(m.from) === 'e2'));
});

test('bị chiếu: chỉ còn nước cứu Vua; không cứu được thì là chiếu hết', () => {
  // Xe đen a1 chiếu Vua e1 theo hàng 1: mọi nước hợp lệ đều phải làm Vua hết bị chiếu.
  const pos = fromFEN('4k3/8/8/8/8/8/8/r3K2R w - - 0 1');
  assert.equal(inCheck(pos), true);
  const moves = legalMoves(pos);
  assert.ok(moves.length > 0);
  for (const m of moves) assert.equal(inCheck(makeMove(pos, m), 'w'), false, sqName(m.from) + sqName(m.to));
  assert.ok(!moves.some((m) => sqName(m.to) === 'f1' && m.piece === 'wK'), 'f1 vẫn bị Xe a1 nhắm');
  // Ba Tốt chắn đường chạy, không quân nào chặn được → chiếu hết
  const mate = fromFEN('4k3/8/8/8/8/8/3PPP2/r3K3 w - - 0 1');
  assert.deepEqual(legalMoves(mate), []);
  assert.equal(gameStatus(mate).result, 'checkmate');
  assert.equal(gameStatus(mate).winner, 'b');
});

test('nhập thành: được khi đường trống và an toàn; Xe nhảy sang đúng chỗ', () => {
  const pos = fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.ok(has(pos, 'e1g1') && has(pos, 'e1c1'));
  const after = play(pos, 'e1g1');
  assert.equal(after.board[sqOf('g1')], 'wK');
  assert.equal(after.board[sqOf('f1')], 'wR');
  assert.equal(after.board[sqOf('h1')], null);
  assert.equal(after.castling, 'kq');
});

test('không nhập thành khi đang bị chiếu, khi đi qua ô bị tấn công, khi đã mất quyền', () => {
  assert.ok(!has(fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w - - 0 1'), 'e1g1'), 'mất quyền');
  assert.ok(!has(fromFEN('4k3/8/8/8/4r3/8/8/R3K2R w KQ - 0 1'), 'e1g1'), 'đang bị chiếu');
  assert.ok(!has(fromFEN('4k3/8/8/8/5r2/8/8/R3K2R w KQ - 0 1'), 'e1g1'), 'f1 bị tấn công');
  assert.ok(has(fromFEN('4k3/8/8/8/1r6/8/8/R3K2R w KQ - 0 1'), 'e1c1'), 'b1 bị tấn công vẫn nhập thành cánh Hậu được');
  // Vua hoặc Xe đã đi thì mất quyền
  const p = play(fromFEN('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'), 'h1h2', 'a8a7', 'h2h1', 'a7a8');
  assert.ok(!has(p, 'e1g1') && has(p, 'e1c1'));
});

test('bắt tốt qua đường: chỉ được ngay nước sau', () => {
  let pos = play(startPosition(), 'e2e4', 'a7a6', 'e4e5', 'd7d5');
  assert.ok(has(pos, 'e5d6'));
  const after = play(pos, 'e5d6');
  assert.equal(after.board[sqOf('d5')], null, 'Tốt đen d5 bị bắt');
  pos = play(pos, 'h2h3', 'a6a5');
  assert.ok(!has(pos, 'e5d6'), 'để lỡ một nước thì mất quyền');
});

test('phong cấp: có đủ 4 lựa chọn; chọn Hậu thì thành Hậu', () => {
  const pos = fromFEN('8/P6k/8/8/8/8/8/K7 w - - 0 1');
  const promos = legalMoves(pos).filter((m) => m.promotion).map((m) => m.promotion).sort();
  assert.deepEqual(promos, ['B', 'N', 'Q', 'R']);
  assert.equal(play(pos, 'a7a8Q').board[sqOf('a8')], 'wQ');
});

test('L5: không nhập thành khi ô Vua đến bị tấn công (SPEC-luat-2nguoi)', () => {
  assert.ok(!has(fromFEN('4k3/8/8/8/6r1/8/8/R3K2R w KQ - 0 1'), 'e1g1'), 'g1 bị tấn công');
  assert.ok(!has(fromFEN('4k3/8/8/8/2r5/8/8/R3K2R w KQ - 0 1'), 'e1c1'), 'c1 bị tấn công');
  assert.ok(!has(fromFEN('4k3/8/8/8/3r4/8/8/R3K2R w KQ - 0 1'), 'e1c1'), 'd1 (Vua đi qua) bị tấn công');
});

test('L6: không được ăn qua đường nếu làm Vua mình bị chiếu (Vua và Xe đối phương cùng hàng 5)', () => {
  // Vua trắng a5, Tốt trắng e5, Tốt đen vừa đi d7-d5, Xe đen h5: ăn e5×d6 thì hàng 5 trống → Vua bị chiếu.
  const pos = play(fromFEN('4k3/3p4/8/K3P2r/8/8/8/8 b - - 0 1'), 'd7d5');
  assert.ok(!has(pos, 'e5d6'));
  const ok = play(fromFEN('4k3/3p4/8/4P2r/8/8/8/K7 b - - 0 1'), 'd7d5');
  assert.ok(has(ok, 'e5d6'), 'Vua không cùng hàng thì ăn được');
});

test('phong cấp bên Đen: đủ 4 lựa chọn, ra đúng quân đen', () => {
  const pos = fromFEN('k7/8/8/8/8/8/p7/4K3 b - - 0 1');
  for (const t of ['Q', 'R', 'B', 'N']) assert.equal(play(pos, `a2a1${t}`).board[sqOf('a1')], `b${t}`);
});
