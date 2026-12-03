// Cú — máy chơi RẤT DỄ (SPEC 6.3): cố tình đi yếu để bé có cơ hội thắng. Các con số chỉnh được sau khi cho bé chơi thử.
import { legalMoves, makeMove, gameStatus, VALUE } from './chess-full.js';

export const CU = {
  captureChance: 0.4, // khả năng Cú ăn quân giá trị cao nhất đang ăn được
  mateChance: 0.3, // khả năng Cú đi nước chiếu hết khi có
};

/** Nước đi chỉ có phong cấp thành Hậu (SPEC 6.3: phong cấp tự động thành Hậu). */
export const playableMoves = (pos) => legalMoves(pos).filter((m) => !m.promotion || m.promotion === 'Q');

/** Cú chọn nước. `rand` để test cố định được kết quả. */
export function cuMove(pos, rand = Math.random) {
  const moves = playableMoves(pos);
  if (!moves.length) return null;
  const mates = moves.filter((m) => gameStatus(makeMove(pos, m)).result === 'checkmate');
  if (mates.length && rand() < CU.mateChance) return mates[0];
  const safe = moves.filter((m) => !mates.includes(m)); // không chiếu hết "vô tình" khi đã quyết không chiếu hết
  const pool = safe.length ? safe : moves;
  const captures = pool.filter((m) => m.captured);
  if (captures.length && rand() < CU.captureChance) {
    const best = Math.max(...captures.map((m) => VALUE[m.captured[1]]));
    const top = captures.filter((m) => VALUE[m.captured[1]] === best);
    return top[Math.floor(rand() * top.length)];
  }
  return pool[Math.floor(rand() * pool.length)];
}

/** Điểm quân của bên `color` trừ bên kia (Vua không tính). */
function material(pos, color) {
  let s = 0;
  for (const p of pos.board) if (p) s += (p[0] === color ? 1 : -1) * VALUE[p[1]];
  return s;
}

/**
 * Gợi ý cho bé (SPEC 6.3): xét 2 nước — nước của bé, rồi nước đáp lại tốt nhất của đối phương —
 * chọn nước giữ được nhiều quân nhất. Chiếu hết được thì chọn ngay.
 */
export function hintMove(pos) {
  const me = pos.turn;
  let best = null, bestScore = -Infinity;
  for (const m of playableMoves(pos)) {
    const after = makeMove(pos, m);
    const st = gameStatus(after);
    if (st.result === 'checkmate') return m;
    let score;
    if (st.over) score = 0;
    else {
      score = Infinity;
      for (const r of playableMoves(after)) {
        const reply = makeMove(after, r);
        const s = gameStatus(reply).result === 'checkmate' ? -1000 : material(reply, me);
        if (s < score) score = s;
      }
    }
    // Ưu tiên nhẹ: đưa quân ra giữa bàn (đỡ đi lặp quanh góc).
    score += (3.5 - Math.abs((m.to % 8) - 3.5)) * 0.01;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}
