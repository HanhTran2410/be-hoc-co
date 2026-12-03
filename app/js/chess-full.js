// Luật cờ vua ĐẦY ĐỦ cho "Chơi với Cú" (SPEC 6.3): chiếu, chiếu hết, hết nước, nhập thành, bắt tốt qua đường, phong cấp.
// Hàm thuần, không đụng giao diện; kiểm tra bằng perft chuẩn (tests/unit/chess-full.test.js).
// Độc lập với chess-rules.js (bộ luật "Lấy ngôi sao").
//
// Ô: 0..63 = hàng * 8 + cột (a1 = 0, h8 = 63). Quân: 'wK', 'bP'… hoặc null.
// Thế cờ (pos): { board: Array(64), turn: 'w'|'b', castling: 'KQkq' (chuỗi con), ep: ô | -1, half: số, full: số }
// Nước đi (move): { from, to, piece, captured, promotion, castle: 'K'|'Q'|null, ep: bool }

const FILES = 'abcdefgh';
export const sqName = (s) => FILES[s % 8] + (Math.floor(s / 8) + 1);
export const sqOf = (n) => (Number(n[1]) - 1) * 8 + FILES.indexOf(n[0]);
const fileOf = (s) => s % 8;
const rankOf = (s) => Math.floor(s / 8);
const onBoard = (f, r) => f >= 0 && f < 8 && r >= 0 && r < 8;
const other = (c) => (c === 'w' ? 'b' : 'w');

const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const QUEEN = ROOK.concat(BISHOP);
const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const SLIDES = { R: ROOK, B: BISHOP, Q: QUEEN };

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export function fromFEN(fen) {
  const [placement, turn, castling, ep, half = '0', full = '1'] = fen.trim().split(/\s+/);
  const board = Array(64).fill(null);
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error(`FEN sai: ${fen}`);
  rows.forEach((row, i) => {
    let f = 0;
    const r = 7 - i;
    for (const ch of row) {
      if (/\d/.test(ch)) { f += Number(ch); continue; }
      const color = ch === ch.toUpperCase() ? 'w' : 'b';
      board[r * 8 + f] = color + ch.toUpperCase();
      f++;
    }
  });
  return { board, turn, castling: castling === '-' ? '' : castling, ep: ep === '-' ? -1 : sqOf(ep), half: Number(half), full: Number(full) };
}

export function toFEN(pos) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let row = '', empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = pos.board[r * 8 + f];
      if (!p) { empty++; continue; }
      if (empty) { row += empty; empty = 0; }
      row += p[0] === 'w' ? p[1] : p[1].toLowerCase();
    }
    rows.push(row + (empty || ''));
  }
  return `${rows.join('/')} ${pos.turn} ${pos.castling || '-'} ${pos.ep < 0 ? '-' : sqName(pos.ep)} ${pos.half} ${pos.full}`;
}

export const startPosition = () => fromFEN(START_FEN);

/** Ô `s` có bị quân màu `by` tấn công không. */
export function isAttacked(pos, s, by) {
  const { board } = pos;
  const f0 = fileOf(s), r0 = rankOf(s);
  // Tốt: Tốt trắng tấn công lên trên, nên ô s bị Tốt trắng ở hàng dưới (r0 - 1) tấn công.
  const pr = by === 'w' ? r0 - 1 : r0 + 1;
  for (const df of [-1, 1]) if (onBoard(f0 + df, pr) && board[pr * 8 + f0 + df] === `${by}P`) return true;
  for (const [df, dr] of KNIGHT) if (onBoard(f0 + df, r0 + dr) && board[(r0 + dr) * 8 + f0 + df] === `${by}N`) return true;
  for (const [df, dr] of QUEEN) if (onBoard(f0 + df, r0 + dr) && board[(r0 + dr) * 8 + f0 + df] === `${by}K`) return true;
  for (const [dirs, types] of [[ROOK, 'RQ'], [BISHOP, 'BQ']]) {
    for (const [df, dr] of dirs) {
      let f = f0 + df, r = r0 + dr;
      while (onBoard(f, r)) {
        const p = board[r * 8 + f];
        if (p) { if (p[0] === by && types.includes(p[1])) return true; break; }
        f += df; r += dr;
      }
    }
  }
  return false;
}

export const kingSquare = (pos, color) => pos.board.indexOf(`${color}K`);
export const inCheck = (pos, color = pos.turn) => isAttacked(pos, kingSquare(pos, color), other(color));

function pseudoMoves(pos) {
  const { board, turn } = pos;
  const moves = [];
  const add = (from, to, extra = {}) => moves.push({ from, to, piece: board[from], captured: board[to], promotion: null, castle: null, ep: false, ...extra });
  for (let from = 0; from < 64; from++) {
    const p = board[from];
    if (!p || p[0] !== turn) continue;
    const type = p[1], f0 = fileOf(from), r0 = rankOf(from);
    if (type === 'P') {
      const dir = turn === 'w' ? 1 : -1, startRank = turn === 'w' ? 1 : 6, lastRank = turn === 'w' ? 7 : 0;
      const pushPawn = (to, extra = {}) => {
        if (rankOf(to) === lastRank) for (const promotion of ['Q', 'R', 'B', 'N']) add(from, to, { ...extra, promotion });
        else add(from, to, extra);
      };
      const one = from + 8 * dir;
      if (onBoard(f0, r0 + dir) && !board[one]) {
        pushPawn(one);
        const two = from + 16 * dir;
        if (r0 === startRank && !board[two]) add(from, two);
      }
      for (const df of [-1, 1]) {
        if (!onBoard(f0 + df, r0 + dir)) continue;
        const to = (r0 + dir) * 8 + f0 + df;
        if (board[to] && board[to][0] !== turn) pushPawn(to);
        else if (to === pos.ep) add(from, to, { ep: true, captured: `${other(turn)}P` });
      }
    } else if (type === 'N' || type === 'K') {
      for (const [df, dr] of type === 'N' ? KNIGHT : QUEEN) {
        if (!onBoard(f0 + df, r0 + dr)) continue;
        const to = (r0 + dr) * 8 + f0 + df;
        if (!board[to] || board[to][0] !== turn) add(from, to);
      }
      if (type === 'K') addCastles(pos, from, add);
    } else {
      for (const [df, dr] of SLIDES[type]) {
        let f = f0 + df, r = r0 + dr;
        while (onBoard(f, r)) {
          const to = r * 8 + f;
          if (board[to]) { if (board[to][0] !== turn) add(from, to); break; }
          add(from, to);
          f += df; r += dr;
        }
      }
    }
  }
  return moves;
}

function addCastles(pos, from, add) {
  const { board, turn, castling } = pos;
  const home = turn === 'w' ? 4 : 60;
  if (from !== home) return;
  const enemy = other(turn);
  if (isAttacked(pos, home, enemy)) return; // không nhập thành khi đang bị chiếu
  const sides = turn === 'w' ? [['K', 7, [5, 6], [5, 6]], ['Q', 0, [3, 2, 1], [3, 2]]] : [['k', 63, [61, 62], [61, 62]], ['q', 56, [59, 58, 57], [59, 58]]];
  for (const [right, rookSq, empty, safe] of sides) {
    if (!castling.includes(right) || board[rookSq] !== `${turn}R`) continue;
    if (empty.some((s) => board[s])) continue;
    if (safe.some((s) => isAttacked(pos, s, enemy))) continue; // không đi qua / vào ô bị tấn công
    add(from, safe[1], { castle: right.toUpperCase() });
  }
}

export function makeMove(pos, m) {
  const board = pos.board.slice();
  const { turn } = pos;
  board[m.from] = null;
  board[m.to] = m.promotion ? turn + m.promotion : m.piece;
  if (m.ep) board[m.to + (turn === 'w' ? -8 : 8)] = null;
  if (m.castle) {
    const [rf, rt] = { K: [7, 5], Q: [0, 3] }[m.castle].map((s) => (turn === 'w' ? s : s + 56));
    board[rt] = board[rf];
    board[rf] = null;
  }
  let castling = pos.castling;
  const drop = (chars) => { for (const c of chars) castling = castling.replace(c, ''); };
  if (m.piece === 'wK') drop('KQ');
  if (m.piece === 'bK') drop('kq');
  for (const s of [m.from, m.to]) {
    if (s === 0) drop('Q');
    if (s === 7) drop('K');
    if (s === 56) drop('q');
    if (s === 63) drop('k');
  }
  const double = m.piece[1] === 'P' && Math.abs(m.to - m.from) === 16;
  return {
    board,
    turn: other(turn),
    castling,
    ep: double ? (m.from + m.to) / 2 : -1,
    half: m.piece[1] === 'P' || m.captured ? 0 : pos.half + 1,
    full: pos.full + (turn === 'b' ? 1 : 0),
  };
}

/** Các nước hợp lệ (không để Vua mình bị chiếu). */
export function legalMoves(pos) {
  return pseudoMoves(pos).filter((m) => !inCheck(makeMove(pos, m), pos.turn));
}

function insufficient(board) {
  const rest = board.filter((p) => p && p[1] !== 'K');
  return rest.length === 0 || (rest.length === 1 && 'NB'.includes(rest[0][1]));
}

/** Tình trạng ván: { check, over, result: 'checkmate'|'stalemate'|'insufficient'|null, winner: 'w'|'b'|null } */
export function gameStatus(pos) {
  const check = inCheck(pos);
  if (insufficient(pos.board)) return { check, over: true, result: 'insufficient', winner: null };
  if (legalMoves(pos).length === 0) {
    return check ? { check, over: true, result: 'checkmate', winner: other(pos.turn) } : { check, over: true, result: 'stalemate', winner: null };
  }
  return { check, over: false, result: null, winner: null };
}

/** Đếm số thế cờ ở độ sâu `depth` (để kiểm tra bộ sinh nước đi). */
export function perft(pos, depth) {
  if (depth === 0) return 1;
  const moves = legalMoves(pos);
  if (depth === 1) return moves.length;
  let n = 0;
  for (const m of moves) n += perft(makeMove(pos, m), depth - 1);
  return n;
}

export const VALUE = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 };
