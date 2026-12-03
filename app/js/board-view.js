// Vẽ bàn cờ đầy đủ (ô, quân, chấm xanh, nước vừa đi, Vua bị chiếu, nhấp nháy) và bảng phong cấp —
// dùng chung cho "Chơi với Cú" và "Hai bạn chơi" (SPEC-luat-2nguoi mục 4).

import { gameStatus, kingSquare, legalMoves, sqName } from './chess-full.js';
import { pieceImg } from './game.js';

/**
 * HTML các ô của bàn cờ. opts: { selected: ô | null, last: {from,to} | null, flash: {from,to} | null,
 * flip: true = quân đen vẽ xoay 180° (Ngồi đối diện) }.
 */
export function boardHtml(pos, { selected = null, last = null, flash = null, flip = false, marks = null } = {}) {
  const st = gameStatus(pos);
  const targets = new Map(selected == null ? [] : legalMoves(pos).filter((m) => m.from === selected).map((m) => [m.to, m]));
  const checkSq = st.check ? kingSquare(pos, pos.turn) : -1;
  let h = '';
  for (let r = 7; r >= 0; r--) {
    for (let f = 0; f < 8; f++) {
      const i = r * 8 + f;
      const piece = pos.board[i];
      const cls = ['sq', (f + r) % 2 ? 'l' : 'd'];
      if (last && (i === last.from || i === last.to)) cls.push('last');
      if (i === selected) cls.push('me');
      if (targets.has(i)) cls.push(piece || targets.get(i).ep ? 'eat' : 'dot');
      if (i === checkSq) cls.push('check');
      if (flash && (i === flash.from || i === flash.to)) cls.push('flash');
      if (marks?.[sqName(i)]) cls.push(marks[sqName(i)]);
      let inner = '';
      if (f === 0) inner += `<span class="coord r">${r + 1}</span>`;
      if (r === 0) inner += `<span class="coord f">${'abcdefgh'[f]}</span>`;
      if (piece) inner += pieceImg(piece[0], piece[1], flip && piece[0] === 'b' ? 'pc flip' : 'pc');
      h += `<button type="button" class="${cls.join(' ')}" data-sq="${sqName(i)}" aria-label="${sqName(i)}">${inner}</button>`;
    }
  }
  return h;
}

export const PROMO_NAME = { Q: 'Hậu', R: 'Xe', B: 'Tượng', N: 'Mã' };

/**
 * Bảng chọn quân khi phong cấp (Hậu, Xe, Tượng, Mã; "Thôi" thì Tốt chưa đi).
 * color: 'w' | 'b' (quân hiện trên bảng); flip: bảng xoay ngược cho bạn ngồi phía trên.
 * Trả về hàm đóng bảng.
 */
export function askPromotion({ color = 'w', flip = false, onPick, onCancel }) {
  const ov = document.createElement('div');
  ov.className = `overlay promo${flip ? ' flip' : ''}`;
  ov.dataset.color = color;
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Chọn quân phong cấp">
      <h2>Tốt biến thành quân gì?</h2>
      <div class="promo-row">${['Q', 'R', 'B', 'N'].map((t) =>
        `<button class="promo-pick" data-promo="${t}" aria-label="${PROMO_NAME[t]}">${pieceImg(color, t, 'pc')}<span>${PROMO_NAME[t]}</span></button>`).join('')}</div>
      <button class="btn ghost" data-a="cancel">↩ Thôi</button>
    </div>`;
  document.body.appendChild(ov);
  let open = true;
  const close = () => { open = false; ov.remove(); };
  ov.querySelectorAll('[data-promo]').forEach((b) => b.onclick = () => { if (!open) return; close(); onPick(b.dataset.promo); });
  ov.querySelector('[data-a=cancel]').onclick = () => { if (!open) return; close(); onCancel(); };
  return close;
}

export const closePromotion = () => document.querySelectorAll('.overlay.promo').forEach((o) => o.remove());

export const sqIndex = (n) => (Number(n[1]) - 1) * 8 + 'abcdefgh'.indexOf(n[0]);

/** Câu nhắc tên luật lần đầu trong ván (SPEC-luat-2nguoi 2.4): 'rule.castled' | 'rule.enPassant' | null. */
export function ruleLine(m, told) {
  const key = m.castle ? 'rule.castled' : m.ep ? 'rule.enPassant' : null;
  if (!key || told.has(key)) return null;
  told.add(key);
  return key;
}
