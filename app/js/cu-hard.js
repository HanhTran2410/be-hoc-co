// 🦅 Cú giỏi (SPEC-cu-gioi): tìm nước bằng alpha-beta sâu dần trong giới hạn thời gian,
// tính tiếp các nước ăn quân ở cuối (quiescence), chấm điểm = quân + vị trí quân.
// Thuần JS, dùng bộ luật chess-full.js. Không bao giờ treo: hết giờ thì dùng kết quả độ sâu đã xong.

import { legalMoves, makeMove, inCheck } from './chess-full.js';

const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
const MATE = 100000;

// Bảng vị trí (nhìn từ phía Trắng, hàng 8 ở trên — dòng đầu là hàng 8). Đơn vị: phần trăm Tốt.
const T = {
  P: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  N: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  B: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  R: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  Q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  K: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
  // Vua ở tàn cuộc: ra giữa bàn.
  KE: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30,
    -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50],
};
/** Ô s (0 = a1) của quân màu c → chỉ số trong bảng (dòng đầu bảng là hàng 8 của bên đó). */
const idx = (s, c) => (c === 'w' ? (7 - (s >> 3)) * 8 + (s & 7) : (s >> 3) * 8 + (s & 7));

/** Không đủ quân chiếu hết (như gameStatus): chỉ còn hai Vua, hoặc Vua + một Mã / một Tượng. */
function insufficient(board) {
  let n = 0, minor = 0;
  for (const p of board) if (p && p[1] !== 'K') { n++; if (p[1] === 'N' || p[1] === 'B') minor++; if (n > 1) return false; }
  return n === 0 || minor === 1;
}

/** Điểm thế cờ theo bên đang tới lượt (dương = bên đang đi hơn). */
export function evaluate(pos) {
  const b = pos.board;
  let mat = { w: 0, b: 0 }, score = 0, nonPawn = 0;
  const kings = {};
  for (let s = 0; s < 64; s++) {
    const p = b[s];
    if (!p) continue;
    const c = p[0], t = p[1];
    if (t === 'K') { kings[c] = s; continue; }
    mat[c] += VAL[t];
    if (t !== 'P') nonPawn += VAL[t];
    score += (c === 'w' ? 1 : -1) * (VAL[t] + T[t][idx(s, c)]);
  }
  const endgame = nonPawn <= 1300;
  for (const c of ['w', 'b']) if (kings[c] != null) score += (c === 'w' ? 1 : -1) * (endgame ? T.KE : T.K)[idx(kings[c], c)];
  // Tàn cuộc đang hơn nhiều: dồn Vua bên kia ra mép, đưa Vua mình lại gần (để chiếu hết được).
  const diff = mat.w - mat.b;
  if (endgame && Math.abs(diff) >= 300 && kings.w != null && kings.b != null) {
    const win = diff > 0 ? 'w' : 'b', lose = win === 'w' ? 'b' : 'w';
    const lk = kings[lose], wk = kings[win];
    const edge = Math.max(3 - (lk >> 3), (lk >> 3) - 4) + Math.max(3 - (lk & 7), (lk & 7) - 4);
    const near = 14 - (Math.abs((lk >> 3) - (wk >> 3)) + Math.abs((lk & 7) - (wk & 7)));
    score += (win === 'w' ? 1 : -1) * (edge * 10 + near * 4);
  }
  return pos.turn === 'w' ? score : -score;
}

const playable = (pos) => legalMoves(pos).filter((m) => !m.promotion || m.promotion === 'Q');

/** Thứ tự xét nước: ăn quân to bằng quân nhỏ trước, phong cấp, rồi nước còn lại. */
function order(moves, first) {
  const key = (m) => (first && m.from === first.from && m.to === first.to ? 1e6 : 0)
    + (m.captured ? 10 * VAL[m.captured[1]] - VAL[m.piece[1]] + 1000 : m.ep ? 1000 : 0) + (m.promotion ? 800 : 0);
  return moves.map((m) => [key(m), m]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

class Timeout extends Error {}

/**
 * Cú giỏi chọn nước. opts: { timeMs = 1000, maxDepth = 6, rand = Math.random, now = Date.now }.
 * Trả về nước đi (hoặc null nếu hết nước).
 */
export function cuMoveHard(pos, { timeMs = 1000, maxDepth = 6, rand = Math.random, now = Date.now } = {}) {
  const rootMoves = playable(pos);
  if (!rootMoves.length) return null;
  if (rootMoves.length === 1) return rootMoves[0];
  const deadline = now() + timeMs;
  let nodes = 0, depthNow = 0;
  const tick = () => { if ((++nodes & 255) === 0 && depthNow > 2 && now() > deadline) throw new Timeout(); };

  function quiesce(p, alpha, beta, qd) {
    tick();
    const stand = evaluate(p);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd >= 6) return alpha;
    const caps = order(legalMoves(p).filter((m) => m.captured || m.ep || m.promotion === 'Q'));
    for (const m of caps) {
      const s = -quiesce(makeMove(p, m), -beta, -alpha, qd + 1);
      if (s >= beta) return s;
      if (s > alpha) alpha = s;
    }
    return alpha;
  }

  function search(p, depth, alpha, beta, ply) {
    tick();
    if (insufficient(p.board)) return 0;
    const moves = playable(p);
    if (!moves.length) return inCheck(p) ? -MATE + ply : 0; // bị chiếu hết / hết nước (hoà)
    if (depth <= 0) return quiesce(p, alpha, beta, 0);
    let best = -Infinity;
    for (const m of order(moves)) {
      const s = -search(makeMove(p, m), depth - 1, -beta, -alpha, ply + 1);
      if (s > best) best = s;
      if (s > alpha) alpha = s;
      if (alpha >= beta) break;
    }
    return best;
  }

  // Sâu dần; ở gốc tìm cả các nước gần bằng nước tốt nhất (chênh ≤ 10) để chọn ngẫu nhiên giữa chúng.
  const NEAR = 10;
  let result = null, prevBest = null;
  for (let d = 1; d <= maxDepth; d++) {
    depthNow = d;
    try {
      const scored = [];
      let best = -Infinity;
      for (const m of order(rootMoves, prevBest)) {
        const alpha = best === -Infinity ? -Infinity : best - NEAR - 1;
        const s = -search(makeMove(pos, m), d - 1, -Infinity, -alpha, 1);
        scored.push([s, m]);
        if (s > best) best = s;
      }
      const top = scored.filter(([s]) => s >= best - NEAR).map(([, m]) => m);
      prevBest = scored.find(([s]) => s === best)[1];
      result = { best, top };
      if (best >= MATE - 100) break; // thấy chiếu hết rồi thì khỏi tính sâu hơn
    } catch (e) {
      if (!(e instanceof Timeout)) throw e;
      break;
    }
  }
  // Có đường chiếu hết: đi nước chiếu hết nhanh nhất (không chọn ngẫu nhiên).
  if (result.best >= MATE - 100) return prevBest;
  return result.top[Math.floor(rand() * result.top.length)];
}
