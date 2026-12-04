// NỘI DUNG bài "Luật đặc biệt" (SPEC-luat-2nguoi phần A): thế cờ, mục tiêu, nước đạt mục tiêu, câu nói của Cú.
// Mỗi màn: fen (bé cầm trắng), goal, win = TOÀN BỘ nước hợp lệ đạt mục tiêu (test L2 so với bộ luật),
// say (giới thiệu), wrong (câu khi đi chưa đúng), hint (câu gợi ý rõ hơn), done (câu khi làm đúng),
// mark = { ô: lớp } (tô thêm: quân đang chiếu…), long = câu "done" dài → chờ Cú nói xong mới sang màn thắng.

export const RULE_LESSONS = [
  {
    id: 'check', kind: 'rule', icon: '⚠️', name: 'Chiếu', ready: true,
    levels: [
      { fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', goal: 'check', win: ['a1a8'],
        say: 'rule.check.1', wrong: 'rule.check.notCheck', hint: 'rule.check.1.hint', done: 'rule.check.done' },
      { fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', goal: 'escape', win: ['e1d1', 'e1f1', 'e1d2', 'e1f2'], mark: { e8: 'attacker' },
        say: 'rule.check.2', hint: 'rule.check.2.hint', done: 'rule.save.run', long: true },
      { fen: '6k1/5ppp/8/8/8/8/5PPP/R3r1K1 w - - 0 1', goal: 'escape', win: ['a1e1'], mark: { e1: 'attacker' },
        say: 'rule.check.3', hint: 'rule.check.3.hint', done: 'rule.save.eat', long: true },
      { fen: '6k1/5ppp/8/8/8/8/4BPPP/r5K1 w - - 0 1', goal: 'escape', win: ['e2f1', 'e2d1'], mark: { a1: 'attacker' },
        say: 'rule.check.4', hint: 'rule.check.4.hint', done: 'rule.save.block', long: true },
      // Màn ôn: 3 thẻ là ảnh thu nhỏ của màn 2 / 3 / 4.
      { review: [{ key: 'run', from: 1 }, { key: 'eat', from: 2 }, { key: 'block', from: 3 }],
        say: 'rule.check.5', hint: 'rule.check.5', done: 'rule.review.done', long: true },
    ],
  },
  {
    id: 'mate', kind: 'rule', icon: '🏁', name: 'Chiếu hết', ready: true,
    levels: [
      { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate', win: ['a1a8'],
        say: 'rule.mate.1', hint: 'rule.mate.1.hint', done: 'rule.mate.done' },
      { fen: '4k3/R7/8/8/8/8/8/1R4K1 w - - 0 1', goal: 'mate', win: ['b1b8'],
        say: 'rule.mate.2', hint: 'rule.mate.2.hint', done: 'rule.mate.done' },
      { fen: '4k3/8/4K3/8/8/8/8/7Q w - - 0 1', goal: 'mate', win: ['h1h8', 'h1a8'],
        say: 'rule.mate.3', hint: 'rule.mate.3.hint', done: 'rule.mate.end', long: true },
    ],
  },
  {
    // castlePath: chạm Vua thì tô 3 ô mỗi phía nhập thành (đứng / đi qua / đến): xanh = an toàn, đỏ = bị tấn công.
    id: 'castle', kind: 'rule', icon: '🏰', name: 'Nhập thành', ready: true,
    levels: [
      { fen: '4k3/8/8/8/8/8/PPPPPPPP/RNBQK2R w K - 0 1', goal: 'castleK', win: ['e1g1'], castlePath: true,
        say: 'rule.castle.1', wrong: 'rule.castle.notYet', hint: 'rule.castle.1.hint', done: 'rule.castle.done.K', long: true },
      { fen: '4k3/8/8/8/8/8/PPPPPPPP/R3KBNR w Q - 0 1', goal: 'castleQ', win: ['e1c1'], castlePath: true,
        say: 'rule.castle.2', wrong: 'rule.castle.notYet', hint: 'rule.castle.2.hint', done: 'rule.castle.done.Q' },
      { fen: '4kr2/8/8/8/8/8/PPPPP1PP/R3K2R w KQ - 0 1', goal: 'castleQ', win: ['e1c1'], castlePath: true, mark: { f8: 'attacker' },
        kingSay: 'rule.castle.3.blocked',
        say: 'rule.castle.3', wrong: 'rule.castle.notYet', hint: 'rule.castle.3.hint', done: 'rule.castle.end', long: true },
    ],
  },
  {
    // pre: nước của Cú (Tốt đen đi 2 ô) có hoạt ảnh trước khi tới lượt bé; mark hiện sau nước đó.
    id: 'enpassant', kind: 'rule', icon: '👻', name: 'Qua đường', ready: true,
    levels: [
      { fen: '4k3/3p4/8/4P3/8/8/8/4K3 b - - 0 1', pre: 'd7d5', goal: 'ep', win: ['e5d6'], mark: { e5: 'ep-from', d6: 'ep-to' },
        say: 'rule.ep.1', wrong: 'rule.ep.miss', hint: 'rule.ep.hint', done: 'rule.ep.done', long: true },
      { fen: '4k3/5p2/8/4P3/8/8/8/4K3 b - - 0 1', pre: 'f7f5', goal: 'ep', win: ['e5f6'], mark: { e5: 'ep-from', f6: 'ep-to' },
        say: 'rule.ep.2', wrong: 'rule.ep.miss', hint: 'rule.ep.hint', done: 'rule.ep.end', long: true },
    ],
  },
  {
    // stalemate: những nước làm Vua đen hết nước (bẫy hoà) — test L3 so với bộ luật.
    id: 'draw', kind: 'rule', icon: '🤝', name: 'Hoà', ready: true,
    levels: [
      { fen: '7k/8/6K1/8/8/8/8/5Q2 w - - 0 1', goal: 'mate', win: ['f1f8'], stalemate: ['f1f7', 'f1c4'],
        say: 'rule.draw.1', hint: 'rule.draw.hint', done: 'rule.draw.done', long: true },
    ],
  },
];

export const REVIEW_NAME = { run: '🏃 Chạy', eat: '🍽️ Ăn', block: '🛡️ Chắn' };

export const RULE_LINES = {
  'rule.learnFirst': 'Con học bài này được, nhưng Cú khuyên mình làm quen với các quân cờ trước nhé!',
  'rule.pickWhite': 'Con chạm vào một quân trắng của con nhé!',
  'rule.tryAgain': 'Chưa đúng rồi. Con thử nước khác nhé!',

  'rule.check.1': 'Khi quân bên kia đang tấn công Vua, Vua bị chiếu! Con hãy dùng Xe chiếu Vua đen nhé.',
  'rule.check.notCheck': 'Nước này chưa chiếu Vua đen. Con thử lại nhé!',
  'rule.check.1.hint': 'Xe đi thẳng. Con đưa Xe lên tới hàng có Vua đen nhé!',
  'rule.check.done': 'Chiếu! Xe đang tấn công Vua đen rồi!',
  'rule.check.2': 'Ôi, Vua trắng bị chiếu rồi! Xe đen đang tấn công Vua. Có 3 cách cứu Vua: chạy đi, ăn quân đang chiếu, hoặc lấy quân khác chắn đường. Lần này, con cho Vua chạy đi nhé!',
  'rule.check.2.hint': 'Con chạm vào Vua trắng, rồi chạm vào một chấm xanh.',
  'rule.save.run': 'Vua chạy thoát rồi! Đó là cách thứ nhất: chạy đi.',
  'rule.check.3': 'Vua trắng lại bị chiếu! Lần này Vua không chạy được. Con dùng Xe trắng ăn quân đang chiếu nhé!',
  'rule.check.3.hint': 'Con chạm vào Xe trắng, rồi ăn Xe đen.',
  'rule.save.eat': 'Ăn được quân đang chiếu rồi! Đó là cách thứ hai: ăn quân đang chiếu.',
  'rule.check.4': 'Vua trắng bị chiếu, không chạy được, cũng không ăn được. Con lấy Tượng chắn đường nhé!',
  'rule.check.4.hint': 'Con chạm vào Tượng trắng, rồi đặt Tượng vào giữa Xe đen và Vua trắng.',
  'rule.save.block': 'Chắn được rồi! Đó là cách thứ ba: lấy quân khác chắn đường.',
  'rule.check.5': 'Khi Vua bị chiếu, con có thể làm gì? Con chạm vào từng hình nhé!',
  'rule.review.run': 'Chạy đi! Vua chạy sang ô an toàn.',
  'rule.review.eat': 'Ăn quân đang chiếu!',
  'rule.review.block': 'Chắn đường! Lấy quân khác đứng chắn ở giữa.',
  'rule.review.done': 'Đúng rồi! Có 3 cách cứu Vua: chạy, ăn, chắn.',

  'rule.mate.1': 'Chiếu mà Vua bên kia không cứu được: không chạy được, không ăn được, không chắn được. Gọi là chiếu hết! Chiếu hết là thắng. Con tìm nước chiếu hết bằng Xe nhé!',
  'rule.mate.1.hint': 'Vua đen bị chính các Tốt đen chắn đường. Con đưa Xe lên hàng cuối cùng nhé!',
  'rule.mate.notYet': 'Chiếu rồi, nhưng Vua bên kia vẫn cứu được. Con tìm nước khác nhé!',
  'rule.mate.noCheck': 'Nước này chưa chiếu Vua đen. Con thử lại nhé!',
  'rule.mate.done': 'Chiếu hết! Vua đen không chạy đi đâu được nữa. Con thắng rồi!',
  'rule.mate.2': 'Hai Xe giúp nhau nhé! Một Xe đã chắn hàng thứ bảy rồi. Con tìm nước chiếu hết bằng Xe còn lại.',
  'rule.mate.2.hint': 'Con đưa Xe ở dưới lên hàng cuối cùng, hàng có Vua đen.',
  'rule.mate.3': 'Hậu và Vua trắng cùng giúp nhau! Con tìm nước chiếu hết bằng Hậu nhé.',
  'rule.mate.3.hint': 'Hậu đi thẳng và đi chéo được. Con đưa Hậu lên hàng cuối cùng nhé!',
  'rule.castle.1': 'Nhập thành là nước đặc biệt: Vua đi 2 ô về phía Xe, Xe nhảy qua đứng cạnh Vua. Để Vua trốn vào góc an toàn! Con chạm vào Vua, rồi cho Vua đi 2 ô về phía Xe nhé.',
  'rule.castle.notYet': 'Đó chưa phải nhập thành. Con chạm vào Vua, rồi cho Vua đi 2 ô về phía Xe nhé!',
  'rule.castle.1.hint': 'Vua đi 2 ô sang phải, tới chấm xanh ở cạnh Xe.',
  'rule.castle.done.K': 'Nhập thành rồi! Vua đi 2 ô, Xe nhảy qua đứng cạnh Vua. Vua đã trốn vào góc an toàn.',
  'rule.castle.2': 'Bên này Xe ở xa hơn. Vua vẫn chỉ đi 2 ô về phía Xe, rồi Xe nhảy qua. Con nhập thành bên trái nhé!',
  'rule.castle.2.hint': 'Vua đi 2 ô sang trái, Xe sẽ tự nhảy qua đứng cạnh Vua.',
  'rule.castle.done.Q': 'Giỏi quá! Đó là nhập thành bên xa.',
  'rule.castle.3': 'Con nhìn kỹ nhé: Xe đen đang tấn công một ô trên đường đi của Vua. Con hãy nhập thành ở bên được phép.',
  'rule.castle.3.blocked': 'Xe đen đang tấn công ô màu đỏ, Vua không được đi qua. Nhưng phía bên kia thì được!',
  'rule.castle.3.hint': 'Bên phải có ô đỏ, Vua không đi qua được. Con cho Vua đi 2 ô sang trái nhé!',
  'rule.castle.end': 'Đúng rồi! Nhớ nhé: muốn nhập thành, Vua và Xe chưa đi lần nào, ở giữa không có quân. Vua không đang bị chiếu, không đi qua ô bị tấn công và không đến ô bị tấn công nhé!',
  'rule.ep.1': 'Con xem nhé: Tốt đen đi 2 ô, đứng ngay cạnh Tốt trắng của con. Lúc này Tốt của con được ăn chéo vào ô Tốt đen vừa đi qua. Gọi là ăn qua đường!',
  'rule.ep.miss': 'Nếu con không ăn ngay lượt này, cơ hội ăn qua đường sẽ hết đấy! Con thử lại nhé.',
  'rule.ep.hint': 'Con chạm vào Tốt trắng đang nhấp nháy, rồi chạm vào ô có vòng tròn, ngay sau lưng Tốt đen.',
  'rule.ep.done': 'Ăn qua đường rồi! Tốt đen biến mất, dù Tốt trắng không đứng vào ô của nó.',
  'rule.ep.2': 'Lần này Tốt đen đi 2 ô ở bên kia. Con ăn qua đường ngay lượt này nhé!',
  'rule.ep.end': 'Giỏi quá! Nhớ nhé: chỉ được ăn qua đường ngay lượt sau khi Tốt bên kia đi 2 ô thôi.',
  'rule.draw.1': 'Có khi ván cờ không ai thắng, không ai thua, đó là hoà. Một kiểu hoà là: bên kia không bị chiếu mà cũng không còn nước nào đi. Mình cùng học cách nhận ra nhé! Con tìm nước chiếu hết bằng Hậu.',
  'rule.draw.stalemate': 'Vua đen không bị chiếu mà chẳng đi đâu được, thế là hoà. Không ai thua cả! Nhưng lần này con thử tìm nước chiếu hết xem nào.',
  'rule.draw.hint': 'Hậu đi thẳng lên hàng cuối cùng thì Vua đen bị chiếu mà không chạy được.',
  'rule.draw.done': 'Chiếu hết! Con đã tránh được hoà và thắng rồi! Giờ con đã biết hết các luật đặc biệt của cờ vua.',
  'rule.mate.end': 'Chiếu hết! Nhớ nhé: có chiếu chưa chắc đã thắng. Chỉ khi Vua không cứu được nữa mới là chiếu hết.',
};

/** Góc bố mẹ: tóm tắt các luật đặc biệt (SPEC-luat-2nguoi 2.5). */
export function rulesParentGuide() {
  const rows = [
    ['Chiếu', 'Vua đang bị quân bên kia tấn công. Phải cứu Vua ngay: chạy đi, ăn quân đang chiếu, hoặc lấy quân khác chắn đường. Không được đi nước để Vua mình bị chiếu.'],
    ['Chiếu hết', 'Bị chiếu mà không cứu được bằng cách nào → bên chiếu thắng.'],
    ['Nhập thành', 'Vua đi 2 ô về phía Xe, Xe nhảy qua đứng cạnh Vua. Điều kiện: Vua và Xe đó chưa đi lần nào; giữa hai quân không có quân nào; Vua không đang bị chiếu; Vua không đi qua và không đến ô bị tấn công.'],
    ['Bắt tốt qua đường', 'Tốt bên kia đi 2 ô, dừng ngay cạnh Tốt mình → Tốt mình được ăn chéo vào ô nó vừa đi qua. Chỉ được ngay nước sau.'],
    ['Phong cấp', 'Tốt tới hàng cuối biến thành Hậu, Xe, Tượng hoặc Mã (bé chọn; Cú luôn chọn Hậu).'],
    ['Hoà', 'Trong app có 3 kiểu: (1) hết nước đi — bên tới lượt không bị chiếu mà không còn nước hợp lệ; (2) không đủ quân chiếu hết — chỉ còn hai Vua, hoặc Vua + một Mã / một Tượng; (3) hai bạn đồng ý (chỉ ở "Hai bạn chơi"). App không xét hoà do lặp 3 lần và luật 50 nước.'],
  ];
  return `<table class="progress rubik-guide">${rows.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</table>`;
}
