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
