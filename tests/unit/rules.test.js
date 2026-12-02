// Test bộ luật (SPEC 5.2, 5.3, 5.5 — AC03, AC15, AC16).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sq, name, getLegalMoves, getAttackedSquares, isKingSquareSafe, isDangerSquare, isFriendSquare, applyMove, initialState, solve,
} from '../../app/js/chess-rules.js';

const mk = (piece, start, enemies = {}, stars = []) => initialState({ piece, start, enemies, stars });
const moves = (s) => getLegalMoves(s).map(name).sort();
const has = (s, n) => getLegalMoves(s).includes(sq(n));

test('toạ độ: a1 = 0, h8 = 63, đổi qua lại đúng', () => {
  assert.equal(sq('a1'), 0);
  assert.equal(sq('h8'), 63);
  assert.equal(name(sq('e4')), 'e4');
  assert.throws(() => sq('i9'));
});

// ---------- Xe, Tượng, Hậu ----------
test('Xe: đi ngang/dọc trên bàn trống — 14 ô, không ra ngoài bàn', () => {
  const s = mk('R', 'd4');
  assert.equal(getLegalMoves(s).length, 14);
  assert.ok(has(s, 'd8') && has(s, 'd1') && has(s, 'a4') && has(s, 'h4'));
  assert.ok(!has(s, 'e5'));
});

test('Xe: không đi xuyên quân chặn, nhưng ăn được quân chặn', () => {
  const s = mk('R', 'a1', { a5: 'P' });
  assert.ok(has(s, 'a4'));
  assert.ok(has(s, 'a5'));
  assert.ok(!has(s, 'a6') && !has(s, 'a8'));
});

test('Tượng: chỉ đi chéo, không đi xuyên quân chặn', () => {
  const s = mk('B', 'c1', { e3: 'P' });
  assert.deepEqual(moves(s), ['a3', 'b2', 'd2', 'e3']);
});

test('Hậu: gộp Xe và Tượng — 27 ô từ d4 trên bàn trống', () => {
  assert.equal(getLegalMoves(mk('Q', 'd4')).length, 27);
  const s = mk('Q', 'd1', { d5: 'N' });
  assert.ok(has(s, 'd5') && !has(s, 'd6'));
});

// ---------- Mã ----------
test('Mã: nhảy chữ L, nhảy qua quân chặn', () => {
  assert.deepEqual(moves(mk('N', 'b1')), ['a3', 'c3', 'd2']);
  const s = mk('N', 'b1', { b2: 'P', c2: 'P', d2: 'P' });
  assert.ok(has(s, 'c3'));
  assert.ok(has(s, 'd2'), 'Mã ăn được quân đen ở ô đích');
  assert.equal(getLegalMoves(mk('N', 'd4')).length, 8);
});

// ---------- Tốt ----------
test('Tốt: đi 1 ô; chỉ đi 2 ô khi đang ở hàng 2', () => {
  assert.deepEqual(moves(mk('P', 'd2')), ['d3', 'd4']);
  assert.deepEqual(moves(mk('P', 'e3')), ['e4'], 'không ở hàng 2 thì không đi 2 ô');
});

test('Tốt: không đi thẳng vào ô có quân đen; đi 2 ô cần cả 2 ô trống', () => {
  assert.deepEqual(moves(mk('P', 'c2', { c3: 'P' })), []);
  assert.deepEqual(moves(mk('P', 'd2', { d4: 'P' })), ['d3']);
});

test('Tốt: ăn chéo lên phía trước, không ăn chéo lùi', () => {
  assert.deepEqual(moves(mk('P', 'c2', { c3: 'P', d3: 'P' })), ['d3']);
  assert.deepEqual(moves(mk('P', 'c3', { b2: 'P', d2: 'P' })), ['c4']);
});

test('Tốt phong cấp: đến hàng 8 thành Hậu, nhặt sao trước, sau đó đi theo luật Hậu (SPEC 5.4, AC16)', () => {
  const s = mk('P', 'e7', {}, ['e8', 'a4']);
  const r = applyMove(s, sq('e8'));
  assert.equal(r.promoted, true);
  assert.equal(r.gotStar, true);
  assert.equal(r.state.piece, 'Q');
  assert.ok(getLegalMoves(r.state).includes(sq('a4')), 'Hậu đi chéo e8 → a4');
  assert.ok(getLegalMoves(r.state).includes(sq('e1')), 'Hậu đi lùi được, Tốt thì không');
});

test('Ăn quân: quân đen biến mất, ô đó trống (AC21 cũ / 5.1)', () => {
  const s = mk('R', 'a1', { a5: 'P' }, ['a8']);
  const r = applyMove(s, sq('a5'));
  assert.equal(r.captured, 'P');
  assert.equal(r.state.enemies.size, 0);
  assert.ok(getLegalMoves(r.state).includes(sq('a8')));
});

// ---------- Ô bị tấn công ----------
test('Tốt đen tấn công 2 ô chéo phía dưới, không tấn công ô thẳng phía trước', () => {
  const a = getAttackedSquares(mk('K', 'a1', { d4: 'P' }));
  assert.deepEqual([...a].map(name).sort(), ['c3', 'e3']);
});

test('Xe đen tấn công tới và tính cả quân chặn đầu tiên, không tính phía sau', () => {
  const a = getAttackedSquares(mk('K', 'h1', { a4: 'R', d4: 'P' }));
  assert.ok(a.has(sq('b4')) && a.has(sq('d4')));
  assert.ok(!a.has(sq('e4')));
});

// ---------- Bộ test luật Vua K1–K8 (SPEC 5.5) ----------
test('K1: Vua không đi vào ô bị Tốt đen tấn công', () => {
  assert.ok(!has(mk('K', 'e2', { d4: 'P' }), 'e3'));
});
test('K2: Vua đi được vào ô thẳng phía trước Tốt đen', () => {
  assert.ok(has(mk('K', 'e2', { d4: 'P' }), 'd3'));
});
test('K3: Vua không đi vào ô bị Mã đen tấn công', () => {
  const s = mk('K', 'e1', { e4: 'N' });
  assert.ok(!has(s, 'd2') && !has(s, 'f2'));
  assert.ok(has(s, 'e2'));
});
test('K4: Vua không đi vào ô bị Xe / Tượng / Hậu đen tấn công', () => {
  assert.ok(!has(mk('K', 'e1', { a2: 'R' }), 'e2'));
  assert.ok(!has(mk('K', 'e1', { h4: 'B' }), 'f2'));
  assert.ok(!has(mk('K', 'e1', { d8: 'Q' }), 'd1'));
});
test('K5: quân chặn làm Xe đen không tấn công ô phía sau → Vua đi được', () => {
  const s = mk('K', 'e1', { a2: 'R', c2: 'P' });
  assert.ok(has(s, 'e2'));
});
test('K6: Vua không lùi theo đúng đường Xe đen đang nhắm', () => {
  const s = mk('K', 'e2', { e8: 'R' });
  assert.ok(!has(s, 'e1'));
  assert.ok(has(s, 'd1'));
});
test('K7: Vua ăn được quân đen không được bảo vệ', () => {
  assert.ok(has(mk('K', 'e2', { e3: 'P' }), 'e3'));
});
test('K8: Vua không ăn quân đen đang được quân đen khác bảo vệ', () => {
  // Tốt e3 được Tốt f4 bảo vệ (f4 tấn công e3, g3).
  assert.ok(!has(mk('K', 'e2', { e3: 'P', f4: 'P' }), 'e3'));
  // Mã d4 được Xe d8 bảo vệ.
  assert.ok(!has(mk('K', 'd3', { d4: 'N', d8: 'R' }), 'd4'));
});
test('isDangerSquare: chỉ đúng với ô kề Vua bị tấn công', () => {
  const s = mk('K', 'e2', { d4: 'P' });
  assert.equal(isDangerSquare(s, sq('e3')), true);
  assert.equal(isDangerSquare(s, sq('d3')), false);
  assert.equal(isDangerSquare(s, sq('e5')), false, 'ô xa không phải "ô nguy hiểm", chỉ là đi sai');
  assert.equal(isDangerSquare(mk('R', 'e2', { d4: 'P' }), sq('e3')), false);
  assert.equal(isKingSquareSafe(s, sq('d3')), true);
});

// ---------- Quân bạn (quân trắng đứng yên — SPEC v0.4 mục 5.1) ----------
const mkF = (piece, start, friends, enemies = {}, stars = []) => initialState({ piece, start, friends, enemies, stars });

test('F1: Xe / Tượng / Hậu dừng TRƯỚC quân bạn — không ăn, không đi qua', () => {
  const r = mkF('R', 'a1', { a4: 'P' });
  assert.ok(has(r, 'a3') && !has(r, 'a4') && !has(r, 'a5'));
  const b = mkF('B', 'c1', { d2: 'P' });
  assert.deepEqual(moves(b), ['a3', 'b2']);
  const q = mkF('Q', 'd1', { c2: 'P', d2: 'P', e2: 'P' });
  assert.deepEqual(moves(q), ['a1', 'b1', 'c1', 'e1', 'f1', 'g1', 'h1']);
});
test('F2: Mã nhảy qua quân bạn nhưng không nhảy vào ô có quân bạn', () => {
  assert.deepEqual(moves(mkF('N', 'b1', { a2: 'P', b2: 'P', c2: 'P', d2: 'P' })), ['a3', 'c3']);
  assert.deepEqual(moves(mkF('N', 'b1', { c3: 'P' })), ['a3', 'd2']);
});
test('F3: Vua không bước vào ô có quân bạn', () => {
  assert.ok(!has(mkF('K', 'e1', { e2: 'P' }), 'e2'));
  assert.ok(has(mkF('K', 'e1', { e2: 'P' }), 'd2'));
});
test('F4: Tốt bị quân bạn chặn: không đi thẳng, không đi 2 ô qua bạn, không ăn bạn', () => {
  assert.deepEqual(moves(mkF('P', 'd2', { d3: 'P' })), []);
  assert.deepEqual(moves(mkF('P', 'd2', { d4: 'P' })), ['d3']);
  assert.deepEqual(moves(mkF('P', 'd2', { e3: 'P' })), ['d3', 'd4']);
});
test('F5: quân bạn chặn đường tấn công của quân đen → Vua đi được ô phía sau', () => {
  const s = mkF('K', 'e1', { c2: 'P' }, { a2: 'R' });
  assert.ok(has(s, 'e2'));
  assert.ok(!has(mkF('K', 'e1', {}, { a2: 'R' }), 'e2'));
});
test('F6: ăn quân hay lấy sao không làm quân bạn biến mất; isFriendSquare đúng', () => {
  const s = mkF('R', 'a1', { c1: 'P' }, { a5: 'P' }, ['a8']);
  const r = applyMove(s, sq('a5'));
  assert.equal(r.state.friends.size, 1);
  assert.equal(isFriendSquare(r.state, sq('c1')), true);
  assert.equal(isFriendSquare(r.state, sq('a8')), false);
});

// ---------- Giải màn ----------
test('solve: tìm đường ngắn nhất, [] khi hết sao, null khi kẹt', () => {
  assert.deepEqual(solve(mk('R', 'a1', {}, ['a6'])).map(name), ['a6']);
  assert.deepEqual(solve(mk('R', 'a1', { a5: 'P' }, ['a8'])).map(name), ['a5', 'a8']);
  assert.deepEqual(solve(mk('R', 'a1', {}, [])), []);
  assert.equal(solve(mk('P', 'e5', { e6: 'P' }, ['e4'])), null, 'Tốt đi quá sao và bị chặn: kẹt');
  // Tốt đi quá sao nhưng còn lên được hàng 8 → thành Hậu quay lại lấy sao: KHÔNG kẹt.
  assert.deepEqual(solve(mk('P', 'e5', {}, ['e4'])).map(name), ['e6', 'e7', 'e8', 'e4']);
});
