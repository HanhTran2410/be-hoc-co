// Luật đi quân cho trò "Lấy ngôi sao" (SPEC mục 5). Hàm thuần: không đụng tới giao diện, test bằng node --test.
//
// Ô cờ: số 0..63 = hàng * 8 + cột. Hàng 0 là hàng 1 (phía quân trắng), cột 0 là cột a.
// Trạng thái màn chơi (state):
//   { piece: 'R'|'B'|'Q'|'K'|'N'|'P', pos: số ô, stars: Set<ô>, enemies: Map<ô, loại quân đen>, friends: Map<ô, loại quân trắng> }
// Bé điều khiển 1 quân trắng. Quân đen và quân trắng "bạn" (friends) đều đứng yên; không có Vua đen.
// Quân bạn chắn đường như mọi quân khác nhưng KHÔNG ăn được (SPEC v0.4 mục 5.1).

export const FILES = 'abcdefgh';

export function sq(name) {
  const f = FILES.indexOf(name[0]);
  const r = Number(name.slice(1)) - 1;
  if (f < 0 || !(r >= 0 && r < 8) || name.length !== 2) throw new Error(`Ô không hợp lệ: ${name}`);
  return r * 8 + f;
}
export const name = (s) => FILES[s % 8] + (Math.floor(s / 8) + 1);
export const fileOf = (s) => s % 8;
export const rankOf = (s) => Math.floor(s / 8);

const NO_FRIENDS = new Map();
const friendsOf = (state) => state.friends ?? NO_FRIENDS;

const inside = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
const at = (f, r) => r * 8 + f;

const ROOK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const QUEEN_DIRS = ROOK_DIRS.concat(BISHOP_DIRS);
const SLIDE = { R: ROOK_DIRS, B: BISHOP_DIRS, Q: QUEEN_DIRS };
const KNIGHT_JUMPS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING_STEPS = QUEEN_DIRS;

/** Các ô quân đen tấn công (SPEC 5.3). `empty` = các ô coi như trống khi tính (ô của Vua trắng, quân sắp bị ăn). */
export function getAttackedSquares(state, empty = []) {
  const ignore = new Set(empty);
  const occupied = (s) => !ignore.has(s) && (s === state.pos || state.enemies.has(s) || friendsOf(state).has(s));
  const attacked = new Set();
  for (const [from, type] of state.enemies) {
    if (ignore.has(from)) continue;
    const f0 = fileOf(from), r0 = rankOf(from);
    if (SLIDE[type]) {
      for (const [df, dr] of SLIDE[type]) {
        let f = f0 + df, r = r0 + dr;
        while (inside(f, r)) {
          attacked.add(at(f, r));
          if (occupied(at(f, r))) break; // tính cả ô có quân chặn, không tính phía sau
          f += df; r += dr;
        }
      }
    } else if (type === 'N') {
      for (const [df, dr] of KNIGHT_JUMPS) if (inside(f0 + df, r0 + dr)) attacked.add(at(f0 + df, r0 + dr));
    } else if (type === 'P') {
      // Tốt đen đi xuống (về phía quân trắng) nên tấn công 2 ô chéo phía dưới.
      for (const df of [-1, 1]) if (inside(f0 + df, r0 - 1)) attacked.add(at(f0 + df, r0 - 1));
    } else {
      throw new Error(`Quân đen không hỗ trợ: ${type}`);
    }
  }
  return attacked;
}

/** Các ô quân trắng được đi tới (SPEC 5.2). Với Vua: đã loại các ô nguy hiểm. */
export function getLegalMoves(state) {
  const { piece, pos, enemies } = state;
  const f0 = fileOf(pos), r0 = rankOf(pos);
  const isEnemy = (s) => enemies.has(s);
  const isFriend = (s) => friendsOf(state).has(s);
  const moves = [];

  if (SLIDE[piece]) {
    for (const [df, dr] of SLIDE[piece]) {
      let f = f0 + df, r = r0 + dr;
      while (inside(f, r)) {
        if (isFriend(at(f, r))) break; // quân bạn: không ăn, không đi qua
        moves.push(at(f, r));
        if (isEnemy(at(f, r))) break; // ăn được quân đen chặn đường, không đi xuyên qua
        f += df; r += dr;
      }
    }
  } else if (piece === 'N') {
    for (const [df, dr] of KNIGHT_JUMPS) {
      if (inside(f0 + df, r0 + dr) && !isFriend(at(f0 + df, r0 + dr))) moves.push(at(f0 + df, r0 + dr));
    }
  } else if (piece === 'K') {
    for (const [df, dr] of KING_STEPS) {
      if (!inside(f0 + df, r0 + dr)) continue;
      const to = at(f0 + df, r0 + dr);
      if (isFriend(to) || !isKingSquareSafe(state, to)) continue;
      moves.push(to);
    }
  } else if (piece === 'P') {
    const one = at(f0, r0 + 1);
    const free = (s) => !isEnemy(s) && !isFriend(s);
    if (r0 + 1 < 8 && free(one)) {
      moves.push(one);
      const two = at(f0, r0 + 2);
      if (r0 === 1 && free(two)) moves.push(two); // chỉ khi đang ở hàng 2
    }
    for (const df of [-1, 1]) {
      if (inside(f0 + df, r0 + 1) && isEnemy(at(f0 + df, r0 + 1))) moves.push(at(f0 + df, r0 + 1));
    }
  } else {
    throw new Error(`Quân trắng không hỗ trợ: ${piece}`);
  }
  return moves;
}

/** Vua đi tới `to` có an toàn không: coi như Vua đã rời ô cũ, và quân bị ăn (nếu có) đã biến mất. */
export function isKingSquareSafe(state, to) {
  return !getAttackedSquares(state, [state.pos, to]).has(to);
}

/** Ô `to` có quân bạn (quân trắng đứng yên) không — để Cú giải thích "không ăn bạn được". */
export const isFriendSquare = (state, to) => friendsOf(state).has(to);

/** Ô `to` có phải "ô nguy hiểm" không (Vua đi đúng kiểu nhưng bị quân đen tấn công) — để Cú giải thích. */
export function isDangerSquare(state, to) {
  if (state.piece !== 'K') return false;
  const df = Math.abs(fileOf(to) - fileOf(state.pos)), dr = Math.abs(rankOf(to) - rankOf(state.pos));
  return Math.max(df, dr) === 1 && !isKingSquareSafe(state, to);
}

/**
 * Đi một nước (đã biết là hợp lệ). Trả về trạng thái mới + chuyện gì vừa xảy ra.
 * Thứ tự (SPEC 5.4): ăn quân → nhặt sao → phong cấp.
 */
export function applyMove(state, to) {
  const enemies = new Map(state.enemies);
  const stars = new Set(state.stars);
  const captured = enemies.get(to) ?? null;
  enemies.delete(to);
  const gotStar = stars.delete(to);
  let piece = state.piece;
  const promoted = piece === 'P' && rankOf(to) === 7;
  if (promoted) piece = 'Q';
  return { state: { piece, pos: to, stars, enemies, friends: state.friends }, captured, gotStar, promoted };
}

/** Tạo trạng thái ban đầu từ dữ liệu màn chơi ({ piece, start, stars: ['a6'], enemies: { a5: 'P' }, friends: { a4: 'P' } }). */
export function initialState(level) {
  return {
    piece: level.piece,
    pos: sq(level.start),
    stars: new Set(level.stars.map(sq)),
    enemies: new Map(Object.entries(level.enemies ?? {}).map(([k, v]) => [sq(k), v])),
    friends: new Map(Object.entries(level.friends ?? {}).map(([k, v]) => [sq(k), v])),
  };
}

const keyOf = (s) =>
  `${s.piece}${s.pos}|${[...s.stars].sort((a, b) => a - b).join(',')}|${[...s.enemies.keys()].sort((a, b) => a - b).join(',')}`;

/**
 * Tìm chuỗi nước đi NGẮN NHẤT lấy hết sao (BFS). Trả về mảng ô đích, [] nếu đã xong, null nếu không thể.
 * Dùng cho test (mọi màn giải được), gợi ý bậc 3 và phát hiện "kẹt" (Tốt đi quá sao).
 */
export function solve(state, limit = 200000) {
  if (state.stars.size === 0) return [];
  const seen = new Set([keyOf(state)]);
  let frontier = [{ state, path: [] }];
  let visited = 0;
  while (frontier.length) {
    const next = [];
    for (const { state: s, path } of frontier) {
      for (const to of getLegalMoves(s)) {
        const { state: n } = applyMove(s, to);
        const p = path.concat(to);
        if (n.stars.size === 0) return p;
        const k = keyOf(n);
        if (seen.has(k)) continue;
        seen.add(k);
        if (++visited > limit) return null;
        next.push({ state: n, path: p });
      }
    }
    frontier = next;
  }
  return null;
}
