// ====== NỘI DUNG BÀI HỌC ======
// Toạ độ [hàng, cột], hàng 0 ở trên cùng. Quân của bé (quân trắng) đi lên phía trên.
// stars: các ngôi sao cần lấy. enemies: quân đen cần ăn [hàng, cột, loại].
// hints:false = màn thử thách, ẩn chấm gợi ý (sẽ hiện lại nếu bé sai 2 lần).

const PRAISE = ['Giỏi quá!', 'Tuyệt vời!', 'Con làm đúng rồi!', 'Hoan hô!', 'Siêu quá!', 'Đúng rồi!'];

const CHESS_LESSONS = [
  {
    id: 'rook', piece: 'R', name: 'Xe', color: '#e63946',
    intro: [
      'Đây là quân Xe.',
      'Quân Xe trông giống cái tháp của lâu đài.',
      'Xe đi thẳng: lên, xuống, sang trái, sang phải. Đi xa bao nhiêu cũng được!',
    ],
    howTo: 'Quân Xe đi thẳng, đi xa bao nhiêu cũng được.',
    wrong: 'Ồ, quân Xe chỉ đi thẳng thôi. Con thử lại nhé!',
    levels: [
      { size: 5, start: [4, 0], stars: [[0, 0]], say: 'Con chạm vào ô có ngôi sao để quân Xe đi lấy sao nhé!' },
      { size: 5, start: [4, 0], stars: [[4, 4], [0, 4]], say: 'Có hai ngôi sao. Con lấy hết nhé!' },
      { size: 5, start: [4, 0], stars: [[0, 3]], enemies: [[4, 3, 'P']], say: 'Quân Xe ăn được quân đen. Con ăn quân đen rồi lấy sao nhé!' },
      { size: 6, start: [5, 0], stars: [[0, 0], [0, 5], [3, 5], [3, 2]], hints: false, say: 'Thử thách! Không có chấm gợi ý. Con tự tìm đường nhé!' },
    ],
  },
  {
    id: 'bishop', piece: 'B', name: 'Tượng', color: '#3a86ff',
    intro: [
      'Đây là quân Tượng.',
      'Tượng đội cái mũ nhọn.',
      'Tượng đi chéo, giống như đi cầu trượt. Đi xa bao nhiêu cũng được!',
    ],
    howTo: 'Quân Tượng đi chéo, đi xa bao nhiêu cũng được.',
    wrong: 'Ồ, Tượng chỉ đi chéo thôi con ạ. Thử lại nhé!',
    levels: [
      { size: 5, start: [4, 0], stars: [[0, 4]], say: 'Con giúp Tượng đi chéo lấy ngôi sao nhé!' },
      { size: 5, start: [4, 2], stars: [[2, 0], [0, 2]], say: 'Có hai ngôi sao. Tượng đi chéo nhé!' },
      { size: 6, start: [5, 1], stars: [[2, 4], [0, 2], [1, 1]], enemies: [[3, 3, 'P']], hints: false, say: 'Thử thách! Ăn quân đen và lấy hết sao nhé!' },
    ],
  },
  {
    id: 'queen', piece: 'Q', name: 'Hậu', color: '#9b5de5',
    intro: [
      'Đây là quân Hậu, quân mạnh nhất!',
      'Hậu đi thẳng giống quân Xe, và đi chéo giống quân Tượng.',
      'Hậu đi xa bao nhiêu cũng được!',
    ],
    howTo: 'Quân Hậu đi thẳng hoặc đi chéo, xa bao nhiêu cũng được.',
    wrong: 'Hậu đi thẳng hoặc đi chéo thôi con ạ. Thử lại nhé!',
    levels: [
      { size: 5, start: [4, 2], stars: [[0, 2], [2, 4]], say: 'Hậu đi thẳng lấy sao, rồi đi chéo lấy sao nhé!' },
      { size: 6, start: [5, 0], stars: [[0, 5], [0, 0], [3, 3]], say: 'Con lấy hết ba ngôi sao nhé!' },
      { size: 6, start: [5, 2], stars: [[0, 0]], enemies: [[2, 2, 'N'], [2, 5, 'P']], hints: false, say: 'Thử thách! Ăn hết quân đen rồi lấy sao nhé!' },
    ],
  },
  {
    id: 'king', piece: 'K', name: 'Vua', color: '#f4a261',
    intro: [
      'Đây là quân Vua, quân quan trọng nhất!',
      'Vua đi chậm thôi, mỗi lần chỉ một bước.',
      'Vua đi được mọi hướng: thẳng hoặc chéo, nhưng chỉ một ô.',
    ],
    howTo: 'Quân Vua đi một bước, hướng nào cũng được.',
    wrong: 'Vua chỉ đi một bước thôi con ơi!',
    levels: [
      { size: 5, start: [4, 2], stars: [[3, 2], [2, 3], [1, 2]], say: 'Vua đi từng bước một để lấy sao nhé!' },
      { size: 5, start: [4, 0], stars: [[2, 2], [0, 4]], say: 'Ngôi sao hơi xa. Vua đi từng bước nhé!' },
      { size: 5, start: [4, 4], stars: [[0, 0]], enemies: [[3, 3, 'P'], [1, 1, 'P']], hints: false, say: 'Thử thách! Ăn quân đen và lấy sao nhé!' },
    ],
  },
  {
    id: 'knight', piece: 'N', name: 'Mã', color: '#2a9d8f',
    intro: [
      'Đây là quân Mã, hình con ngựa!',
      'Mã nhảy hình chữ L: đi thẳng hai ô, rồi rẽ một ô.',
      'Mã còn nhảy qua đầu các quân khác được nữa!',
    ],
    howTo: 'Quân Mã nhảy hình chữ L: hai ô rồi rẽ một ô.',
    wrong: 'Mã nhảy hình chữ L con ạ: hai ô rồi rẽ một ô. Thử lại nhé!',
    levels: [
      { size: 5, start: [4, 0], stars: [[2, 1]], say: 'Con giúp Mã nhảy chữ L lấy sao nhé!' },
      { size: 5, start: [4, 0], stars: [[2, 1], [0, 2]], say: 'Mã nhảy hai lần để lấy hai ngôi sao nhé!' },
      { size: 5, start: [4, 0], stars: [[3, 2], [1, 3], [0, 1]], say: 'Ba ngôi sao. Con giỏi lắm!' },
      { size: 5, start: [4, 4], stars: [[0, 0]], enemies: [[2, 3, 'P']], hints: false, say: 'Thử thách! Mã ăn quân đen rồi lấy sao nhé!' },
    ],
  },
  {
    id: 'pawn', piece: 'P', name: 'Tốt', color: '#6a994e',
    intro: [
      'Đây là quân Tốt, nhỏ nhưng rất dũng cảm!',
      'Tốt chỉ đi thẳng lên phía trước, mỗi lần một ô. Lần đầu tiên được đi hai ô.',
      'Tốt ăn quân thì ăn chéo. Và Tốt không bao giờ đi lùi!',
      'Bí mật nhé: Tốt đi đến cuối bàn cờ sẽ biến thành quân Hậu!',
    ],
    howTo: 'Quân Tốt đi thẳng lên trước, ăn quân thì ăn chéo.',
    wrong: 'Tốt chỉ đi thẳng lên trước, và ăn chéo thôi con ạ.',
    levels: [
      { size: 5, start: [4, 2], stars: [[2, 2], [0, 2]], say: 'Tốt đi thẳng lên lấy sao nhé! Lần đầu được đi hai ô đấy.' },
      { size: 5, start: [4, 1], stars: [[1, 2]], enemies: [[3, 2, 'P']], say: 'Tốt ăn chéo quân đen, rồi đi lên lấy sao nhé!' },
      { size: 5, start: [3, 0], stars: [[0, 0], [0, 4]], say: 'Đưa Tốt lên cuối bàn cờ để biến thành Hậu nhé!' },
    ],
  },
];

const RUBIK_COLORS = {
  W: { name: 'màu trắng', hex: '#ffffff' },
  Y: { name: 'màu vàng', hex: '#ffd60a' },
  R: { name: 'màu đỏ', hex: '#e63946' },
  O: { name: 'màu cam', hex: '#fb8500' },
  B: { name: 'màu xanh dương', hex: '#1e6fd9' },
  G: { name: 'màu xanh lá', hex: '#2a9d3f' },
};

// Mỗi mẫu là 9 ô (3 hàng x 3 cột) đọc từ trái sang phải, trên xuống dưới.
const RUBIK_LEVELS = [
  { name: 'Mặt đỏ', pattern: 'RRRRRRRRR', say: 'Con tô cả mặt thành màu đỏ nhé!' },
  { name: 'Sọc ngang', pattern: 'BBBYYYBBB', say: 'Con tô giống mẫu nhé: xanh dương, vàng, xanh dương.' },
  { name: 'Dấu cộng', pattern: 'WRWRRRWRW', say: 'Con tô hình dấu cộng màu đỏ nhé!' },
  { name: 'Bàn cờ', pattern: 'GWGWGWGWG', say: 'Xanh lá, trắng, xen kẽ nhau giống bàn cờ nhé!' },
  { name: 'Ba màu', pattern: 'OOOGGGYYY', say: 'Ba hàng ba màu: cam, xanh lá, vàng.' },
  { name: 'Thử thách', pattern: 'YOGRWBGOY', say: 'Thử thách! Con nhìn thật kỹ từng ô nhé!' },
];
