// 🦅 Cú giỏi (SPEC-cu-gioi — H1–H6).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromFEN, startPosition, makeMove, gameStatus, legalMoves, sqName, VALUE } from '../../app/js/chess-full.js';
import { cuMoveHard, evaluate } from '../../app/js/cu-hard.js';
import { cuMoveMedium, cuMoveAt } from '../../app/js/cu-ai.js';
import { createStore, migrate } from '../../app/js/storage.js';

const u = (m) => sqName(m.from) + sqName(m.to);
const FULL = process.env.CU_FULL === '1';

test('H1: có chiếu hết 1 nước → luôn đi nước đó', () => {
  for (const [fen, mates] of [
    ['6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', ['a1a8']],
    ['4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', ['b1b8']],
    ['4k3/8/4K3/8/8/8/8/7Q w - - 0 1', ['h1h8', 'h1a8']],
    ['r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1', ['h5f7']],
    ['rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', ['d8h4']], // đen cũng chiếu hết được
  ]) {
    const p = fromFEN(fen);
    for (let i = 0; i < 3; i++) {
      const m = cuMoveHard(p, { timeMs: 200, rand: () => i / 3 });
      assert.ok(mates.includes(u(m)), `${fen}: đi ${u(m)}`);
      assert.equal(gameStatus(makeMove(p, m)).result, 'checkmate');
    }
  }
});

test('H2: có chiếu hết 2 nước → tìm ra (Vua lên chặn rồi Xe chiếu hết)', () => {
  for (const fen of ['k7/8/2K5/8/8/8/8/7R w - - 0 1', '6k1/8/6K1/8/8/8/8/R7 w - - 0 1']) {
    let p = fromFEN(fen);
    const m = cuMoveHard(p, { timeMs: 500 });
    p = makeMove(p, m);
    // Đen đáp nước nào cũng bị chiếu hết ở nước sau
    for (const r of legalMoves(p)) {
      const q = makeMove(p, r);
      const m2 = cuMoveHard(q, { timeMs: 500 });
      assert.equal(gameStatus(makeMove(q, m2)).result, 'checkmate', `${fen}: ${u(m)} rồi ${u(r)} → ${u(m2)}`);
    }
  }
});

test('H3: ăn quân bị bỏ trống; không đi quân vào chỗ bị ăn không lời; thấy bắt đôi Mã', () => {
  // Hậu trắng d4 không ai giữ, Mã đen f5 ăn được → Đen ăn
  let m = cuMoveHard(fromFEN('4k3/8/8/5n2/3Q4/8/8/4K3 b - - 0 1'), { timeMs: 300 });
  assert.equal(u(m), 'f5d4');
  // Không đem Hậu vào ô bị Tốt giữ: mọi nước Hậu không được tới ô Tốt đen giữ
  const p = fromFEN('4k3/8/2p5/8/8/8/8/3QK3 w - - 0 1');
  m = cuMoveHard(p, { timeMs: 300 });
  assert.ok(!['d5', 'b5'].includes(sqName(m.to)), `không dâng Hậu: ${u(m)}`);
  // Bắt đôi: Mã trắng b5 nhảy c7 chiếu Vua e8 và đánh Xe a8 cùng lúc → được Xe
  m = cuMoveHard(fromFEN('r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1'), { timeMs: 500 });
  assert.equal(u(m), 'b5c7');
});

test('H4: mỗi nước trả về trong giới hạn thời gian (thế giữa ván nhiều quân)', () => {
  for (const fen of ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R2QK2R w KQ - 0 1']) {
    const t = Date.now();
    const m = cuMoveHard(fromFEN(fen), { timeMs: 1000 });
    const ms = Date.now() - t;
    assert.ok(m);
    assert.ok(ms < 1600, `${ms} ms`);
  }
  // cuMoveAt('hard') dùng đúng bộ não Cú giỏi
  assert.ok(cuMoveAt('hard', startPosition()));
});

test(`H5: đấu tự động Cú giỏi vs Cú vừa ${FULL ? 20 : 4} ván — Cú giỏi thắng hết, không thua ván nào`, () => {
  const N = FULL ? 20 : 4;
  let wins = 0, losses = 0;
  for (let g = 0; g < N; g++) {
    let p = startPosition();
    const hard = g % 2 ? 'w' : 'b';
    let seed = g + 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let ply = 0; ply < 240 && !gameStatus(p).over; ply++) {
      p = makeMove(p, p.turn === hard ? cuMoveHard(p, { timeMs: 150, rand }) : cuMoveMedium(p, rand));
    }
    const st = gameStatus(p);
    if (st.winner === hard) wins++; else if (st.winner) losses++;
  }
  assert.equal(losses, 0);
  assert.ok(wins >= N - (FULL ? 2 : 0), `thắng ${wins}/${N}`);
});

test('evaluate: hơn quân thì điểm dương cho bên hơn, đổi lượt thì đổi dấu', () => {
  const p = fromFEN('4k3/8/8/8/8/8/8/Q3K3 w - - 0 1');
  assert.ok(evaluate(p) > 800);
  assert.ok(evaluate({ ...p, turn: 'b' }) < -800);
  assert.equal(VALUE.Q, 9);
});

test('H6: storage — mức hard được nhớ; thống kê 3 mức tách riêng; dữ liệu cũ đọc được', () => {
  const m = new Map();
  const st = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)) };
  const s = createStore(st);
  s.cuLevel = 'hard';
  s.saveGame({ history: ['x'], last: null, level: 'hard' });
  s.recordResult('won', 'hard');
  s.recordResult('lost', 'medium');
  const again = createStore(st);
  assert.equal(again.cuLevel, 'hard');
  assert.deepEqual(again.stats.hard, { played: 1, won: 1, lost: 0, drawn: 0 });
  assert.deepEqual(again.stats.medium, { played: 1, won: 0, lost: 1, drawn: 0 });
  const old = migrate({ version: 1, play: { game: { history: ['f'], last: null, level: 'hard' }, stats: { easy: { played: 2, won: 1, lost: 1, drawn: 0 } } } });
  assert.deepEqual(old.play.stats.hard, { played: 0, won: 0, lost: 0, drawn: 0 });
  assert.equal(old.play.game.level, 'hard');
});
