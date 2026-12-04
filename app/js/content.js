// NỘI DUNG bài học + câu thoại của bạn Cú (SPEC mục 6). Muốn sửa nội dung chỉ cần sửa file này.
// Mỗi câu thoại có một mã; file MP3 tương ứng nằm ở app/audio/<mã, dấu chấm đổi thành gạch ngang>.mp3 (SPEC mục 8).
// Toạ độ ghi theo ký hiệu cờ vua: a1 là góc dưới bên trái, phía quân trắng.

import { RUBIK_LINES, RUBIK_COURSE, rubikParentGuide } from './rubik/rubik-content.js';
import { RULE_LINES, RULE_LESSONS, rulesParentGuide } from './rule-content.js';

export { RUBIK_COURSE, rubikParentGuide };

export const LINES = {
  ...RUBIK_LINES,
  ...RULE_LINES,
  // Chung
  'common.welcome': 'Xin chào con! Mình là bạn Cú. Mình cùng học cờ vua nhé!',
  'common.choosePiece': 'Con chọn một quân cờ để học nhé!',
  'common.comingSoon': 'Quân này bạn Cú đang chuẩn bị. Con học quân khác trước nhé!',
  'common.nextPiece': 'Mình học bài tiếp theo nhé!',
  'common.allDone': 'Hoan hô! Con đã học xong hết các bài rồi! Giờ mình chơi một ván với bạn Cú nhé!',
  'common.tryOther': 'Chưa đúng rồi, mình thử ô khác nhé!',
  'common.lookHint': 'Bạn Cú giúp con nhé! Con nhìn ô đang nhấp nháy này.',
  'common.hintDots': 'Các chấm xanh là chỗ quân cờ đi được đấy.',
  'common.idle': 'Con chạm vào ô mà quân cờ đi được nhé!',
  'common.capture': 'Ăn quân đen rồi! Giỏi quá!',
  'common.friend': 'Đó là quân trắng, bạn của mình. Mình không ăn bạn, cũng không đi qua bạn được đâu!',
  'common.danger': 'Ô đó nguy hiểm, quân đen ăn được Vua đấy! Mình đi ô khác nhé.',
  'common.stuck': 'Ồ, quân Tốt không đi lùi được. Mình chơi lại màn này nhé!',
  'common.promote': 'Ồ! Tốt đến cuối bàn cờ đã biến thành Hậu! Hậu rất mạnh đấy!',
  'common.restart': 'Mình chơi lại nhé!',
  'common.levelDone': 'Hoan hô! Con đã qua màn này!',
  'common.pieceDone': 'Tuyệt vời! Con đã học xong quân cờ này!',
  'common.lessonDone': 'Tuyệt vời! Con đã học xong bài này!',
  'common.soundOn': 'Đã bật tiếng!',
  'common.challenge': 'Thử thách! Không có chấm xanh. Con tự tìm đường nhé!',
  'praise.1': 'Giỏi quá!',
  'praise.2': 'Tuyệt vời!',
  'praise.3': 'Con làm đúng rồi!',
  'praise.4': 'Hoan hô!',
  'praise.5': 'Đúng rồi!',

  // Tên quân khi bé chạm vào (bài Bàn cờ — SPEC 6.1)
  'name.wK': 'Quân Vua trắng.', 'name.wQ': 'Quân Hậu trắng.', 'name.wR': 'Quân Xe trắng.',
  'name.wB': 'Quân Tượng trắng.', 'name.wN': 'Quân Mã trắng.', 'name.wP': 'Quân Tốt trắng.',
  'name.bK': 'Quân Vua đen.', 'name.bQ': 'Quân Hậu đen.', 'name.bR': 'Quân Xe đen.',
  'name.bB': 'Quân Tượng đen.', 'name.bN': 'Quân Mã đen.', 'name.bP': 'Quân Tốt đen.',

  // Bài Bàn cờ (SPEC 6.1)
  'board.level.1': 'Bàn cờ có sáu mươi tư ô vuông, ô sáng và ô tối nằm xen kẽ. Con chạm vào ô ở góc dưới bên phải nhé!',
  'board.hint.1': 'Góc dưới bên phải là góc gần tay phải của con nhất đấy.',
  'board.done.1': 'Đúng rồi! Khi bày bàn cờ, ô ở góc dưới bên phải luôn là ô sáng.',
  'board.level.2': 'Đây là bàn cờ lúc bắt đầu chơi. Quân trắng ở dưới là của con, quân đen ở trên là của bạn. Quân trắng luôn đi trước. Con chạm vào từng quân cờ để nghe tên nhé!',
  'board.tapPiece': 'Con chạm vào một quân cờ nhé!',
  'board.hint.2': 'Còn quân này con chưa chạm. Con chạm thử xem!',

  // Bài Xếp quân (SPEC 6.2)
  'setup.level.1': 'Mình cùng bày bàn cờ nhé! Quân đen đã xếp sẵn ở trên rồi. Con đặt quân trắng vào đúng chỗ giống như soi gương.',
  'setup.ask.R': 'Hai quân Xe đứng ở đâu? Con chạm vào ô đó nhé!',
  'setup.ask.N': 'Giờ đến hai quân Mã.',
  'setup.ask.B': 'Giờ đến hai quân Tượng.',
  'setup.ask.Q': 'Giờ đến quân Hậu.',
  'setup.ask.K': 'Giờ đến quân Vua.',
  'setup.ask.P': 'Cuối cùng là tám quân Tốt.',
  'setup.hint.R': 'Quân Xe đứng ở hai góc của bàn cờ.',
  'setup.hint.N': 'Quân Mã đứng ngay cạnh quân Xe.',
  'setup.hint.B': 'Quân Tượng đứng ngay cạnh quân Mã.',
  'setup.hint.Q': 'Hậu trắng đứng ở ô sáng, ô giữa còn trống bên trái.',
  'setup.hint.K': 'Vua đứng ở ô cuối cùng còn trống trong hàng.',
  'setup.hint.P': 'Tám quân Tốt đứng cả hàng thứ hai, ngay trước các quân khác.',
  // Chơi với Cú (SPEC 6.3)
  'play.start': 'Mình chơi một ván cờ nhé! Con cầm quân trắng và đi trước. Con chạm vào quân của con, rồi chạm vào chấm xanh.',
  'play.resume': 'Mình chơi tiếp ván lúc nãy nhé!',
  'play.learnFirst': 'Con học xong các quân cờ thì chơi sẽ dễ hơn đấy! Nhưng mình cứ chơi thử nhé.',
  'play.pickPiece': 'Con chạm vào một quân trắng của con nhé!',
  'play.noMove': 'Quân này bây giờ chưa đi được. Con chọn quân khác nhé!',
  'play.cantGo': 'Quân này không đi tới ô đó được. Con nhìn các chấm xanh nhé!',
  'play.cuCapture': 'Cú ăn quân của con rồi! Con cẩn thận nhé.',
  'play.check': 'Chiếu! Vua của con đang bị tấn công. Con phải cứu Vua nhé!',
  'play.youCheck': 'Chiếu! Con đang tấn công Vua của Cú đấy!',
  'play.win': 'Chiếu hết! Con thắng rồi! Giỏi quá!',
  'play.lose': 'Cú thắng ván này rồi. Không sao đâu, mình chơi ván mới nhé!',
  'play.draw': 'Hoà rồi! Hai bạn đều giỏi.',
  'play.hint': 'Bạn Cú gợi ý nhé: con đi quân đang nhấp nháy, tới ô đang nhấp nháy.',
  'play.undo': 'Mình đi lại nhé!',
  'play.chooseLevel': 'Con muốn chơi ván mới với Cú dễ, Cú vừa hay Cú giỏi?',
  'play.levelEasy': 'Cú chơi dễ nhé!',
  'play.levelMedium': 'Cú chơi vừa nhé! Cú sẽ tính kỹ hơn đấy, con cẩn thận nha.',
  'two.start': 'Hai bạn cùng chơi nhé! Bạn Trắng đi trước. Chạm vào quân của mình, rồi chạm vào chấm xanh.',
  'two.resume': 'Hai bạn chơi tiếp ván lúc nãy nhé!',
  'two.pick.w': 'Bạn Trắng chạm vào một quân trắng nhé!',
  'two.pick.b': 'Bạn Đen chạm vào một quân đen nhé!',
  'two.notYet.w': 'Chưa tới lượt bạn Trắng đâu!',
  'two.notYet.b': 'Chưa tới lượt bạn Đen đâu!',
  'two.check.w': 'Chiếu! Bạn Trắng phải cứu Vua nhé.',
  'two.check.b': 'Chiếu! Bạn Đen phải cứu Vua nhé.',
  'two.win.w': 'Chiếu hết! Bạn Trắng thắng rồi! Bạn Đen cũng chơi giỏi lắm!',
  'two.win.b': 'Chiếu hết! Bạn Đen thắng rồi! Bạn Trắng cũng chơi giỏi lắm!',
  'two.draw.stalemate': 'Hoà rồi! Bên kia không bị chiếu mà không còn nước đi. Hai bạn đều giỏi.',
  'two.draw.insufficient': 'Hoà rồi! Không bên nào còn đủ quân để chiếu hết. Hai bạn đều giỏi.',
  'two.draw.agreed': 'Hai bạn cùng hoà. Chơi hay lắm!',
  'two.drawAsk': 'Hai bạn muốn dừng ván và cùng hoà nhé?',
  'two.newAsk': 'Bắt đầu ván mới nhé?',
  'two.hint': 'Gợi ý đây: đi quân đang nhấp nháy, tới ô đang nhấp nháy.',
  'two.promoteAsk': 'Tốt lên tới cuối bàn rồi! Muốn Tốt biến thành quân gì?',
  'two.facing': 'Bạn Đen ngồi phía bên kia nhé! Quân đen đã quay về phía bạn.',
  'rule.castled': 'Vừa nhập thành đấy! Vua đi hai ô, Xe nhảy qua đứng cạnh Vua.',
  'rule.enPassant': 'Vừa ăn qua đường đấy! Tốt ăn vào ô mà Tốt kia vừa đi qua.',
  'play.levelHard': 'Cú chơi giỏi nhé! Cú sẽ tính rất kỹ, con cố gắng lên nha!',
  'play.promoteAsk': 'Tốt lên tới cuối bàn rồi! Con muốn Tốt biến thành quân gì?',
  'setup.done': 'Giỏi quá! Giờ con đã biết bày bàn cờ rồi! Mình chơi một ván với bạn Cú nhé?',

  // Xe
  'rook.intro.1': 'Đây là quân Xe.',
  'rook.intro.2': 'Quân Xe trông giống cái tháp của lâu đài.',
  'rook.intro.3': 'Xe đi thẳng: lên, xuống, sang trái, sang phải. Đi xa bao nhiêu cũng được!',
  'rook.intro.4': 'Nhưng Xe không đi xuyên qua quân khác được đâu.',
  'rook.howTo': 'Quân Xe đi thẳng, đi xa bao nhiêu cũng được.',
  'rook.level.1': 'Con chạm vào ô có ngôi sao để quân Xe đi lấy sao nhé!',
  'rook.level.2': 'Có hai ngôi sao. Con lấy hết nhé!',
  'rook.level.3': 'Có quân đen chắn đường. Quân Xe ăn được quân đen đấy!',
  'rook.level.4': 'Bạn Tốt trắng đứng chắn đường rồi. Xe không ăn bạn, cũng không đi qua bạn được. Con đi vòng nhé!',

  // Tượng
  'bishop.intro.1': 'Đây là quân Tượng.',
  'bishop.intro.2': 'Tượng đội cái mũ nhọn.',
  'bishop.intro.3': 'Tượng đi chéo, giống như đi cầu trượt. Đi xa bao nhiêu cũng được!',
  'bishop.howTo': 'Quân Tượng đi chéo, đi xa bao nhiêu cũng được.',
  'bishop.level.1': 'Con giúp Tượng đi chéo lấy ngôi sao nhé!',
  'bishop.level.2': 'Có hai ngôi sao. Tượng đi chéo nhé!',
  'bishop.level.3': 'Bạn Tốt trắng chắn đường chéo rồi. Con tìm đường chéo khác nhé!',

  // Hậu
  'queen.intro.1': 'Đây là quân Hậu, quân mạnh nhất!',
  'queen.intro.2': 'Hậu đi thẳng giống quân Xe, và đi chéo giống quân Tượng.',
  'queen.intro.3': 'Hậu đi xa bao nhiêu cũng được!',
  'queen.howTo': 'Quân Hậu đi thẳng hoặc đi chéo, xa bao nhiêu cũng được.',
  'queen.level.1': 'Hậu đi thẳng lấy sao, rồi đi chéo lấy sao nhé!',
  'queen.level.2': 'Con lấy hết ba ngôi sao nhé!',

  // Vua
  'king.intro.1': 'Đây là quân Vua, quân quan trọng nhất!',
  'king.intro.2': 'Vua đi chậm thôi, mỗi lần chỉ một bước, hướng nào cũng được.',
  'king.intro.3': 'Vua không được đi vào ô mà quân đen ăn được. Đó là ô nguy hiểm!',
  'king.howTo': 'Quân Vua đi một bước, hướng nào cũng được, nhưng không vào ô nguy hiểm.',
  'king.level.1': 'Vua đi từng bước một để lấy sao nhé!',
  'king.level.2': 'Vua đi chéo từng bước nhé!',
  'king.level.3': 'Có quân đen kìa. Ô không có chấm xanh là ô nguy hiểm. Con đi vòng nhé!',

  // Mã
  'knight.intro.1': 'Đây là quân Mã, hình con ngựa!',
  'knight.intro.2': 'Mã nhảy hình chữ L: đi thẳng hai ô, rồi rẽ một ô.',
  'knight.intro.3': 'Mã còn nhảy qua đầu các quân khác được nữa!',
  'knight.howTo': 'Quân Mã nhảy hình chữ L: hai ô rồi rẽ một ô.',
  'knight.level.1': 'Con giúp Mã nhảy chữ L lấy sao nhé!',
  'knight.level.2': 'Mã nhảy hai lần để lấy hai ngôi sao nhé!',
  'knight.level.3': 'Các bạn Tốt trắng đứng chắn kìa. Mã nhảy qua đầu các bạn nhé!',

  // Tốt
  'pawn.intro.1': 'Đây là quân Tốt, nhỏ nhưng rất dũng cảm!',
  'pawn.intro.2': 'Tốt đi thẳng lên phía trước, mỗi lần một ô, và không bao giờ đi lùi.',
  'pawn.intro.3': 'Tốt ăn quân thì ăn chéo.',
  'pawn.intro.4': 'Bí mật nhé: Tốt đi đến cuối bàn cờ sẽ biến thành quân Hậu!',
  'pawn.howTo': 'Quân Tốt đi thẳng lên trước, ăn quân thì ăn chéo.',
  'pawn.level.1': 'Tốt đi thẳng lên từng ô một để lấy sao nhé!',
  'pawn.level.2': 'Lần đầu tiên, khi còn ở hàng thứ hai, Tốt được đi hai ô đấy!',
  'pawn.level.3': 'Tốt không ăn thẳng được. Con tìm quân đen ở đường chéo nhé!',
  'pawn.level.4': 'Đưa Tốt lên cuối bàn cờ để biến thành Hậu nhé!',
};

export const PRAISE = ['praise.1', 'praise.2', 'praise.3', 'praise.4', 'praise.5'];

// ready: false = chưa mở cho bé chơi ("Sắp có"). Mốc 3: mở đủ 6 quân (SPEC mục 10).
export const LESSONS = [
  {
    id: 'rook', piece: 'R', name: 'Xe', ready: true,
    levels: [
      { start: 'a1', stars: ['a6'], say: 'rook.level.1' },
      { start: 'a1', stars: ['h1', 'h8'], say: 'rook.level.2' },
      { start: 'a1', stars: ['a8'], enemies: { a5: 'P' }, say: 'rook.level.3' },
      { start: 'a1', stars: ['a8'], friends: { a4: 'P' }, say: 'rook.level.4' },
      { start: 'a1', stars: ['a8', 'h8', 'h4', 'd4'], friends: { e4: 'P' }, challenge: true },
    ],
  },
  {
    id: 'bishop', piece: 'B', name: 'Tượng', ready: true,
    levels: [
      { start: 'c1', stars: ['h6'], say: 'bishop.level.1' },
      { start: 'c1', stars: ['a3', 'e7'], say: 'bishop.level.2' },
      { start: 'c1', stars: ['h6'], friends: { d2: 'P' }, say: 'bishop.level.3' },
      { start: 'c1', stars: ['g5', 'd8'], enemies: { e7: 'P' }, friends: { d2: 'P' }, challenge: true },
    ],
  },
  {
    id: 'queen', piece: 'Q', name: 'Hậu', ready: true,
    levels: [
      { start: 'd1', stars: ['d7', 'h3'], say: 'queen.level.1' },
      { start: 'd1', stars: ['a4', 'a8', 'h8'], say: 'queen.level.2' },
      { start: 'd1', stars: ['d8', 'h4'], enemies: { d5: 'N', f6: 'P' }, friends: { c2: 'P', e2: 'P' }, challenge: true },
    ],
  },
  {
    id: 'king', piece: 'K', name: 'Vua', ready: true,
    levels: [
      { start: 'e1', stars: ['e2', 'e3'], say: 'king.level.1' },
      { start: 'e1', stars: ['f2', 'g3', 'h4'], say: 'king.level.2' },
      { start: 'e1', stars: ['e5'], enemies: { d4: 'P' }, say: 'king.level.3' },
      { start: 'e1', stars: ['e6'], enemies: { d4: 'P', e4: 'N' }, challenge: true },
    ],
  },
  {
    id: 'knight', piece: 'N', name: 'Mã', ready: true,
    levels: [
      { start: 'b1', stars: ['c3'], say: 'knight.level.1' },
      { start: 'b1', stars: ['c3', 'e4'], say: 'knight.level.2' },
      { start: 'b1', stars: ['c3'], friends: { a2: 'P', b2: 'P', c2: 'P', d2: 'P' }, say: 'knight.level.3' },
      { start: 'g1', stars: ['d4', 'c6'], enemies: { e2: 'P' }, challenge: true },
    ],
  },
  {
    id: 'pawn', piece: 'P', name: 'Tốt', ready: true,
    levels: [
      { start: 'e3', stars: ['e4', 'e5'], say: 'pawn.level.1' },
      { start: 'd2', stars: ['d4'], say: 'pawn.level.2' },
      { start: 'c2', stars: ['d5'], enemies: { c3: 'P', d3: 'P' }, say: 'pawn.level.3' },
      { start: 'e6', stars: ['e8', 'a4'], say: 'pawn.level.4' },
    ],
  },
];

// Bài làm quen bàn cờ (trước quân Xe) và bài xếp quân (sau quân Tốt) — SPEC 6.1, 6.2.
export const BOARD_LESSON = { id: 'board', kind: 'board', name: 'Bàn cờ', ready: true, levels: [{ say: 'board.level.1' }, { say: 'board.level.2' }] };
export const SETUP_LESSON = { id: 'setup', kind: 'setup', name: 'Xếp quân', ready: true, levels: [{ say: 'setup.level.1' }] };

/** Phần cơ bản: Bàn cờ → 6 quân → Xếp quân (học xong phần này thì Cú không nhắc "học quân trước" nữa). */
export const BASIC_COURSE = [BOARD_LESSON, ...LESSONS, SETUP_LESSON];

/** Thứ tự học trên trang chủ: phần cơ bản → các bài Luật đặc biệt (SPEC-luat-2nguoi 2.1). */
export const COURSE = [...BASIC_COURSE, ...RULE_LESSONS];
export { RULE_LESSONS, rulesParentGuide };

/** Bài xếp quân: thứ tự các nhóm và ô đúng của quân trắng (SPEC 6.2). */
export const SETUP_GROUPS = [
  { type: 'R', squares: ['a1', 'h1'] },
  { type: 'N', squares: ['b1', 'g1'] },
  { type: 'B', squares: ['c1', 'f1'] },
  { type: 'Q', squares: ['d1'] },
  { type: 'K', squares: ['e1'] },
  { type: 'P', squares: ['a2', 'b2', 'c2', 'd2', 'e2', 'f2', 'g2', 'h2'], all: true },
];

/** Thế cờ ban đầu: ô → 'wR', 'bP'… */
export const START_POSITION = (() => {
  const back = 'RNBQKBNR';
  const pos = {};
  for (let f = 0; f < 8; f++) {
    const file = 'abcdefgh'[f];
    pos[file + '1'] = 'w' + back[f]; pos[file + '2'] = 'wP';
    pos[file + '7'] = 'bP'; pos[file + '8'] = 'b' + back[f];
  }
  return pos;
})();

export const introLines = (lesson) => Object.keys(LINES).filter((k) => k.startsWith(`${lesson.id}.intro.`));
export const audioFile = (id) => `audio/${id.replace(/\./g, '-')}.mp3`;
