// NỘI DUNG bài học + câu thoại của bạn Cú (SPEC mục 6). Muốn sửa nội dung chỉ cần sửa file này.
// Mỗi câu thoại có một mã; file MP3 tương ứng nằm ở app/audio/<mã, dấu chấm đổi thành gạch ngang>.mp3 (SPEC mục 8).
// Toạ độ ghi theo ký hiệu cờ vua: a1 là góc dưới bên trái, phía quân trắng.

export const LINES = {
  // Chung
  'common.welcome': 'Xin chào con! Mình là bạn Cú. Mình cùng học cờ vua nhé!',
  'common.choosePiece': 'Con chọn một quân cờ để học nhé!',
  'common.comingSoon': 'Quân này bạn Cú đang chuẩn bị. Con học quân khác trước nhé!',
  'common.nextPiece': 'Mình học quân cờ tiếp theo nhé!',
  'common.allDone': 'Hoan hô! Con đã học xong cả sáu quân cờ! Giờ con bày bàn cờ thật ra chơi thử nhé!',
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
  'common.soundOn': 'Đã bật tiếng!',
  'common.challenge': 'Thử thách! Không có chấm xanh. Con tự tìm đường nhé!',
  'praise.1': 'Giỏi quá!',
  'praise.2': 'Tuyệt vời!',
  'praise.3': 'Con làm đúng rồi!',
  'praise.4': 'Hoan hô!',
  'praise.5': 'Đúng rồi!',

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

export const introLines = (lesson) => Object.keys(LINES).filter((k) => k.startsWith(`${lesson.id}.intro.`));
export const audioFile = (id) => `audio/${id.replace(/\./g, '-')}.mp3`;
