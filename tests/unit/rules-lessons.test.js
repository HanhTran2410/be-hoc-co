// Bài Luật đặc biệt (SPEC-luat-2nguoi phần A — L1, L2): thế cờ hợp lệ, danh sách nước đạt mục tiêu khớp bộ luật.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { legalMoves, inCheck, gameStatus, makeMove } from '../../app/js/chess-full.js';
import { RULE_LESSONS, RULE_LINES } from '../../app/js/rule-content.js';
import { goalMet, startOf, uci } from '../../app/js/rule-lessons.js';
import { LINES } from '../../app/js/content.js';

const boards = RULE_LESSONS.flatMap((l) => l.levels.map((lv, i) => ({ l, lv, i, label: `${l.name} ${i + 1}` }))).filter((x) => !x.lv.review);

test('L1: mọi thế cờ đọc được, bé cầm trắng, bên không tới lượt không bị chiếu', () => {
  for (const { lv, label } of boards) {
    const p = startOf(lv);
    assert.equal(p.turn, 'w', label);
    assert.ok(!inCheck(p, 'b'), `${label}: Vua đen đang bị chiếu sẵn`);
    assert.ok(!gameStatus(p).over, label);
  }
});

test('L2: nước đạt mục tiêu (tính bằng bộ luật) đúng bằng danh sách win của từng màn', () => {
  for (const { lv, label } of boards) {
    const p = startOf(lv);
    const got = legalMoves(p).filter((m) => goalMet(p, m, lv.goal)).map(uci).sort();
    assert.deepEqual(got, [...lv.win].sort(), label);
  }
});

test('L2: màn chiếu / chiếu hết có nước "chưa đúng" để bé thử; màn cứu Vua thì mọi nước đều đúng', () => {
  for (const { lv, label } of boards) {
    const n = legalMoves(startOf(lv)).length;
    if (lv.goal === 'escape') assert.equal(n, lv.win.length, label);
    else assert.ok(n > lv.win.length, label);
  }
});

test('chiếu hết màn 3: Hậu h8 / a8 chiếu hết; Hậu h5 / c6 chỉ chiếu; không có nước làm hoà', () => {
  const lv = RULE_LESSONS.find((l) => l.id === 'mate').levels[2];
  const p = startOf(lv);
  const res = Object.fromEntries(legalMoves(p).map((m) => {
    const st = gameStatus(makeMove(p, m));
    return [uci(m), st.result ?? (st.check ? 'check' : '-')];
  }));
  assert.equal(res.h1h8, 'checkmate');
  assert.equal(res.h1a8, 'checkmate');
  assert.equal(res.h1h5, 'check');
  assert.equal(res.h1c6, 'check');
  assert.ok(!Object.values(res).includes('stalemate'));
});

test('màn ôn "3 cách cứu Vua" trỏ đúng màn chạy / ăn / chắn', () => {
  const l = RULE_LESSONS.find((x) => x.id === 'check');
  const r = l.levels.find((x) => x.review);
  assert.deepEqual(r.review.map((c) => l.levels[c.from].done), ['rule.save.run', 'rule.save.eat', 'rule.save.block']);
});

test('mọi câu nói của bài luật đều có trong LINES', () => {
  for (const l of RULE_LESSONS) for (const lv of l.levels) {
    for (const k of ['say', 'hint', 'done', 'wrong']) if (lv[k]) assert.ok(LINES[lv[k]], `${l.id}: ${lv[k]}`);
  }
  for (const k of Object.keys(RULE_LINES)) assert.ok(LINES[k], k);
  for (const k of ['run', 'eat', 'block']) assert.ok(LINES[`rule.review.${k}`]);
});

test('L4: nhập thành — Xe sang f1 / d1 sau nước đi; màn 3 không có e1g1', async () => {
  const { makeMove } = await import('../../app/js/chess-full.js');
  const lv = RULE_LESSONS.find((l) => l.id === 'castle').levels;
  const after = (i, mv) => { const p = startOf(lv[i]); return makeMove(p, legalMoves(p).find((m) => uci(m) === mv)); };
  const a = after(0, 'e1g1');
  assert.equal(a.board[6], 'wK'); assert.equal(a.board[5], 'wR'); assert.equal(a.board[7], null);
  const b = after(1, 'e1c1');
  assert.equal(b.board[2], 'wK'); assert.equal(b.board[3], 'wR'); assert.equal(b.board[0], null);
  const p3 = startOf(lv[2]);
  assert.ok(!legalMoves(p3).some((m) => uci(m) === 'e1g1'));
  assert.ok(legalMoves(p3).some((m) => uci(m) === 'e1c1'));
});

test('castleMarks: 3 ô mỗi phía; màn 3 ô f1 đỏ, các ô khác xanh', async () => {
  const { castleMarks } = await import('../../app/js/rule-lessons.js');
  const lv = RULE_LESSONS.find((l) => l.id === 'castle').levels;
  assert.deepEqual(castleMarks(startOf(lv[0])), { e1: 'path-ok', f1: 'path-ok', g1: 'path-ok' });
  assert.deepEqual(castleMarks(startOf(lv[1])), { e1: 'path-ok', d1: 'path-ok', c1: 'path-ok' });
  assert.deepEqual(castleMarks(startOf(lv[2])), { e1: 'path-ok', f1: 'path-bad', g1: 'path-ok', d1: 'path-ok', c1: 'path-ok' });
});

test('L3: màn Hoà — đúng các nước hết nước f7, c4 (danh sách stalemate) và nước chiếu hết f8', () => {
  const lv = RULE_LESSONS.find((l) => l.id === 'draw').levels[0];
  const p = startOf(lv);
  const stale = legalMoves(p).filter((m) => gameStatus(makeMove(p, m)).result === 'stalemate').map(uci).sort();
  assert.deepEqual(stale, [...lv.stalemate].sort());
  assert.deepEqual(lv.win, ['f1f8']);
});

test('L4: qua đường — sau nước của Cú, e5×d6 / e5×f6 là ăn qua đường và Tốt đen biến khỏi d5 / f5', () => {
  for (const [i, mv, gone] of [[0, 'e5d6', 35], [1, 'e5f6', 37]]) {
    const lv = RULE_LESSONS.find((l) => l.id === 'enpassant').levels[i];
    const p = startOf(lv);
    assert.equal(p.board[gone], 'bP');
    const m = legalMoves(p).find((x) => uci(x) === mv);
    assert.ok(m.ep);
    assert.equal(makeMove(p, m).board[gone], null);
  }
});

test('stalemateMarks: Vua đen nhấp nháy, ô trống quanh Vua có dấu ✕', async () => {
  const { stalemateMarks } = await import('../../app/js/rule-lessons.js');
  const { fromFEN } = await import('../../app/js/chess-full.js');
  assert.deepEqual(stalemateMarks(fromFEN('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')), { h8: 'flash', g8: 'nogo', g7: 'nogo', h7: 'nogo' });
});
