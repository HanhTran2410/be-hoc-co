// Cú — máy chơi cờ (SPEC 6.3, v0.7): 🐣 Dễ cố tình đi yếu để bé có cơ hội thắng; 🦉 Vừa tính 2 nước.
// Các con số chỉnh được sau khi cho bé chơi thử.
import { legalMoves, makeMove, gameStatus, inCheck, VALUE } from './chess-full.js';
import { cuMoveHard } from './cu-hard.js';

export const CU = {
  captureChance: 0.4, // khả năng Cú ăn quân giá trị cao nhất đang ăn được
  mateChance: 0.3, // khả năng Cú đi nước chiếu hết khi có
  hardMs: 1000, // 🦅 Cú giỏi: thời gian nghĩ mỗi nước (ms)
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
 * Chấm điểm một nước theo 2 nước (nước này + nước đáp lại tốt nhất của đối phương), theo số quân của bên đang đi.
 * Chiếu hết được = 1000; bị chiếu hết sau nước đáp = -1000; hoà = 0.
 */
function twoPlyScore(pos, m) {
  const me = pos.turn;
  const after = makeMove(pos, m);
  const st = gameStatus(after);
  if (st.result === 'checkmate') return 1000;
  if (st.over) return 0;
  let worst = Infinity;
  for (const r of playableMoves(after)) {
    const reply = makeMove(after, r);
    const s = inCheck(reply) && gameStatus(reply).result === 'checkmate' ? -1000 : material(reply, me);
    if (s < worst) worst = s;
  }
  return worst;
}

/** Nước tốt nhất theo twoPlyScore; jitter(m) cộng thêm chút điểm phụ để phân thắng thua khi bằng điểm. */
function bestByTwoPly(pos, jitter) {
  let best = null, bestScore = -Infinity;
  for (const m of playableMoves(pos)) {
    const s = twoPlyScore(pos, m);
    if (s >= 1000) return m; // chiếu hết được thì đi ngay
    const score = s + jitter(m);
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

const centre = (m) => (3.5 - Math.abs((m.to % 8) - 3.5)) * 0.01;

/**
 * Gợi ý cho bé (SPEC 6.3): xét 2 nước — nước của bé, rồi nước đáp lại tốt nhất của đối phương —
 * chọn nước giữ được nhiều quân nhất. Chiếu hết được thì chọn ngay. Bằng điểm thì ưu tiên đưa quân ra giữa bàn.
 */
export const hintMove = (pos) => bestByTwoPly(pos, centre);

/**
 * 🦉 Cú vừa (SPEC v0.7): luôn chiếu hết khi có thể; xét 2 nước như gợi ý của bé nên biết ăn quân bị bỏ trống
 * và không tự dâng quân. Cộng thêm chút ngẫu nhiên (< 0,5 điểm quân) để mỗi ván đi khác nhau một chút.
 */
export function cuMoveMedium(pos, rand = Math.random) {
  return bestByTwoPly(pos, (m) => centre(m) + rand() * 0.45);
}

/** Cú đi theo mức: 'easy' (mặc định) | 'medium' | 'hard' (🦅 Cú giỏi, SPEC-cu-gioi: nghĩ ~1 giây). */
export const cuMoveAt = (level, pos, rand) => (level === 'hard' ? cuMoveHard(pos, { timeMs: CU.hardMs, ...(rand ? { rand } : {}) })
  : level === 'medium' ? cuMoveMedium(pos, rand) : cuMove(pos, rand));
