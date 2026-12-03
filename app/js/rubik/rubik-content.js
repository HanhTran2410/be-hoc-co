// NỘI DUNG các bài Rubik + câu thoại (SPEC-rubik mục 4). Câu thoại được gộp vào LINES ở content.js để có MP3.

export const RUBIK_NAMES = { W: 'trắng', Y: 'vàng', G: 'xanh lá', B: 'xanh dương', R: 'đỏ', O: 'cam' };

export const RUBIK_LINES = {
  'rubik.color.W': 'Màu trắng.', 'rubik.color.Y': 'Màu vàng.', 'rubik.color.G': 'Màu xanh lá.',
  'rubik.color.B': 'Màu xanh dương.', 'rubik.color.R': 'Màu đỏ.', 'rubik.color.O': 'Màu cam.',
  'rubik.idle': 'Con chạm vào khối Rubik nhé!',
  'rubik.chooseLesson': 'Mình học Rubik nhé! Con chọn một bài nhé!',
  'rubik.useArrows': 'Muốn xem mặt khác thì con bấm mũi tên nhé!',
  'rubik.hidden': 'Mặt đó đang trốn ở đằng sau. Con bấm mũi tên đang nhấp nháy để xoay khối nhé!',
  'rubik.allDone': 'Hoan hô! Con đã học xong các bài Rubik rồi!',

  // R1. Màu Rubik
  'rubik.colors.1': 'Đây là khối Rubik. Rubik có sáu mặt, mỗi mặt một màu. Con chạm vào từng mặt để nghe tên màu nhé! Muốn xem mặt khác thì con bấm mũi tên.',
  'rubik.colors.2': 'Bạn Cú đố con tìm màu nhé!',
  'rubik.find.W': 'Con chạm vào mặt màu trắng nhé!', 'rubik.find.Y': 'Con chạm vào mặt màu vàng nhé!',
  'rubik.find.G': 'Con chạm vào mặt màu xanh lá nhé!', 'rubik.find.B': 'Con chạm vào mặt màu xanh dương nhé!',
  'rubik.find.R': 'Con chạm vào mặt màu đỏ nhé!', 'rubik.find.O': 'Con chạm vào mặt màu cam nhé!',

  // R2. Mặt đối diện
  'rubik.opposite.1': 'Mỗi mặt có một bạn ở phía bên kia khối, gọi là bạn đối diện.',
  'rubik.pair.WY': 'Trắng ở trên, vàng ở dưới. Hai mặt này là bạn đối diện. Con chạm vào mặt màu vàng nhé!',
  'rubik.pair.GB': 'Xanh lá ở trước, xanh dương ở sau. Hai mặt này là bạn đối diện. Con chạm vào mặt màu xanh dương nhé!',
  'rubik.pair.RO': 'Đỏ ở bên phải, cam ở bên trái. Hai mặt này là bạn đối diện. Con chạm vào mặt màu cam nhé!',
  'rubik.opposite.2': 'Đố con nhé! Con chọn bạn đối diện ở bên cạnh.',
  'rubik.ask.W': 'Mặt nào là bạn đối diện của màu trắng?', 'rubik.ask.Y': 'Mặt nào là bạn đối diện của màu vàng?',
  'rubik.ask.G': 'Mặt nào là bạn đối diện của màu xanh lá?', 'rubik.ask.B': 'Mặt nào là bạn đối diện của màu xanh dương?',
  'rubik.ask.R': 'Mặt nào là bạn đối diện của màu đỏ?', 'rubik.ask.O': 'Mặt nào là bạn đối diện của màu cam?',
  'rubik.oppRule': 'Nhớ nhé: trắng với vàng, đỏ với cam, xanh lá với xanh dương.',

  // R3. Ô giữa
  'rubik.centers.watch': 'Bạn Cú xoay các tầng cho khối rối nhé. Con xem này!',
  'rubik.centers.rule': 'Con nhìn ô giữa nhé. Khi mình xoay các tầng, ô giữa vẫn ở nguyên chỗ trên mặt đó.',
  'rubik.tapCenter.F': 'Con chạm vào ô giữa của mặt trước nhé!',
  'rubik.tapCenter.U': 'Con chạm vào ô giữa của mặt trên nhé!',
  'rubik.tapCenter.R': 'Con chạm vào ô giữa của mặt bên phải nhé!',
  'rubik.centerHint': 'Ô giữa là ô nằm chính giữa mặt, có tám ô xung quanh.',
  'rubik.centers.2': 'Mặt có viền sáng là mặt màu gì? Con nhìn ô giữa nhé!',
  'rubik.whichColor': 'Mặt này là mặt màu gì? Con nhìn ô giữa nhé!',

  // R4. Tô mặt giống mẫu
  'rubik.paint.1': 'Con tô cả mặt thành màu đỏ nhé!',
  'rubik.paint.2': 'Con tô giống mẫu nhé: xanh dương, vàng, xanh dương.',
  'rubik.paint.3': 'Con tô hình dấu cộng màu đỏ nhé!',
  'rubik.paint.4': 'Xanh lá và trắng xen kẽ nhau giống bàn cờ nhé!',
  'rubik.paint.5': 'Ba hàng ba màu: cam, xanh lá, vàng.',
  'rubik.paint.6': 'Thử thách! Con nhìn thật kỹ từng ô nhé!',
  'rubik.pickColor': 'Con chọn một màu ở bên cạnh trước nhé!',
  'rubik.cellIs.W': 'Ô này màu trắng nhé.', 'rubik.cellIs.Y': 'Ô này màu vàng nhé.', 'rubik.cellIs.G': 'Ô này màu xanh lá nhé.',
  'rubik.cellIs.B': 'Ô này màu xanh dương nhé.', 'rubik.cellIs.R': 'Ô này màu đỏ nhé.', 'rubik.cellIs.O': 'Ô này màu cam nhé.',

  // R5. Xoay tầng
  'rubik.move.U': 'Tầng trên quay sang trái.', 'rubik.move.Ui': 'Tầng trên quay sang phải.',
  'rubik.move.R': 'Mặt phải quay lên.', 'rubik.move.Ri': 'Mặt phải quay xuống.',
  'rubik.turns.1': 'Con bấm các mũi tên để xoay tầng nhé! Mũi tên ở trên xoay tầng trên, mũi tên bên phải xoay mặt phải. Con thử cả bốn mũi tên nhé!',
  'rubik.turns.2': 'Bạn Cú xoay một nước, rồi con xoay ngược lại để khối về như cũ nhé!',
  'rubik.turns.3': 'Bây giờ Cú xoay hai nước. Cái gì làm sau thì gỡ trước nhé!',
  'rubik.turns.4': 'Con nhìn hình nhỏ, rồi chọn mũi tên để khối giống hình nhé!',
  'rubik.turns.5': 'Thử thách! Cú xoay ba nước. Con đưa khối về như cũ nhé!',
  'rubik.watch': 'Con xem Cú xoay nhé!',
  'rubik.yourTurn': 'Đến lượt con! Con đưa khối về như cũ nhé.',
  'rubik.solved': 'Khối về như cũ rồi! Giỏi quá!',
  'rubik.fewest': 'Giỏi quá, con đi ít nước nhất luôn!',
  'rubik.turnBack': 'Con thử xoay mũi tên đang nhấp nháy nhé!',
  'rubik.undoTip': 'Cái gì làm sau thì gỡ trước nhé. Con có thể bấm nút lùi một nước.',
  'rubik.tooMixed': 'Khối rối quá rồi. Mình bấm Chơi lại nhé!',
  'rubik.notLikePic': 'Chưa giống hình rồi. Cú xoay lại nhé, con thử mũi tên khác.',
  'rubik.likePic': 'Giống hình rồi!',
  // Giải từng tầng (SPEC-rubik-tang) — 6 nút mới + câu chung
  'rubik.move.L': 'Mặt trái quay xuống.', 'rubik.move.Li': 'Mặt trái quay lên.',
  'rubik.move.F': 'Mặt trước quay xuôi.', 'rubik.move.Fi': 'Mặt trước quay ngược.',
  'rubik.move.y': 'Quay cả khối sang trái.', 'rubik.move.yi': 'Quay cả khối sang phải.',
  'rubik.step.tryCard': 'Chưa đúng rồi. Mình thử lại nhé, thẻ đang sáng là:',
  'rubik.step.tryAgain': 'Chưa đúng rồi, Cú quay lại nhé. Con nhìn thẻ tiếp theo nhé!',
  'rubik.step.again': 'Mình hát lại bài này nhé!',
  'rubik.step.more': 'Làm tiếp nhé! Con bấm theo thẻ.',
  'rubik.step.idle': 'Con bấm nút giống thẻ nhé!',
  'rubik.step.goal.daisy': 'Bông hoa đủ bốn cánh rồi!',
  'rubik.step.goal.cross': 'Dấu cộng trắng xong rồi!',
  'rubik.step.goal.layer1': 'Tầng một xong rồi! Giỏi quá!',
  'rubik.petal.wrong': 'Cánh hoa chưa lên gần hơn. Cú quay lại nhé, con thử nút khác!',
  'rubik.t1.learnR5': 'Con nên học bài Xoay tầng trước nhé. Nhưng mình cứ thử cũng được!',

  // T1. Tầng 1
  'rubik.t1.1': 'Bài Tầng một! Mình cầm khối mặt vàng ở trên, mặt trắng ở dưới. Bước đầu là Bông hoa: nhuỵ vàng ở giữa, mình đưa bốn cạnh trắng lên quanh nhuỵ làm cánh hoa. Con xem Cú đưa một cánh lên nhé!',
  'rubik.t1.petal1': 'Bông hoa còn thiếu một cánh trắng. Con đưa cánh đó lên nhé, chỉ cần một nước!',
  'rubik.t1.petal2': 'Bông hoa còn thiếu một cánh trắng. Con đưa cánh đó lên nhé, cần hai nước!',
  'rubik.t1.petal3': 'Bông hoa còn thiếu một cánh trắng. Lần này cần ba nước. Con thử nhé!',
  'rubik.t1.cross': 'Bước hai: Dấu cộng trắng. Cú quay cả khối, xoay tầng trên cho màu của cánh hoa trùng với ô giữa mặt trước, rồi bấm Trước xuôi hai lần để lật cánh xuống dưới. Con xem nhé!',
  'rubik.t1.crossDo': 'Đến lượt con! Con bấm theo thẻ đang sáng để lật cánh hoa xuống nhé.',
  'rubik.t1.corner': 'Bước ba: Góc trắng. Cú đặt góc có màu trắng lên trên chỗ của nó, rồi hát bài Phải Trên cho đến khi góc vào đúng chỗ. Con xem nhé!',
  'rubik.t1.cornerDo': 'Đến lượt con! Con bấm theo thẻ đang sáng nhé.',
  'rubik.t1.cornerSelf': 'Thử thách! Thẻ không sáng nữa, con tự bấm theo thẻ nhé. Cần thì bấm Gợi ý.',
};

/** Các bài Rubik theo thứ tự (SPEC-rubik mục 4). R4, R5 thêm ở mốc R-2. */
export const RUBIK_COURSE = [
  { id: 'rubik-colors', kind: 'rubik', type: 'colors', name: 'Màu Rubik', ready: true,
    levels: [{ say: 'rubik.colors.1' }, { say: 'rubik.colors.2' }] },
  { id: 'rubik-opposite', kind: 'rubik', type: 'opposite', name: 'Mặt đối diện', ready: true,
    levels: [{ say: 'rubik.opposite.1' }, { say: 'rubik.opposite.2' }] },
  { id: 'rubik-centers', kind: 'rubik', type: 'centers', name: 'Ô giữa', ready: true,
    levels: [{ say: 'rubik.centers.watch' }, { say: 'rubik.centers.2' }] },
  { id: 'rubik-paint', kind: 'rubik', type: 'paint', name: 'Tô mặt', ready: true,
    levels: [
      { pattern: 'RRRRRRRRR', say: 'rubik.paint.1' },
      { pattern: 'BBBYYYBBB', say: 'rubik.paint.2' },
      { pattern: 'WRWRRRWRW', say: 'rubik.paint.3' },
      { pattern: 'GWGWGWGWG', say: 'rubik.paint.4' },
      { pattern: 'OOOGGGYYY', say: 'rubik.paint.5' },
      { pattern: 'YOGRWBGOY', say: 'rubik.paint.6', challenge: true },
    ] },
  { id: 'rubik-turns', kind: 'rubik', type: 'turns', name: 'Xoay tầng', ready: true,
    levels: [{ say: 'rubik.turns.1' }, { say: 'rubik.turns.2' }, { say: 'rubik.turns.3' }, { say: 'rubik.turns.4' }, { say: 'rubik.turns.5', challenge: true }] },
  // Giải từng tầng (SPEC-rubik-tang mục 4). mode: watch = xem Cú làm, petal = đưa một cánh lên,
  // follow = làm theo thẻ, self = tự làm. rounds = số viên còn thiếu ở mỗi bài (bài 1 thiếu 1 viên, bài 2 thiếu 2…).
  { id: 'rubik-t1', kind: 'rubik', type: 'steps', name: 'Tầng 1', ready: true,
    levels: [
      { mode: 'watch', goal: 'daisy', say: 'rubik.t1.1' },
      { mode: 'petal', goal: 'daisy', moves: 1, say: 'rubik.t1.petal1' },
      { mode: 'petal', goal: 'daisy', moves: 2, say: 'rubik.t1.petal2' },
      { mode: 'petal', goal: 'daisy', moves: 3, say: 'rubik.t1.petal3' },
      { mode: 'petal', goal: 'daisy', moves: 3, say: 'rubik.t1.petal3' },
      { mode: 'watch', goal: 'cross', say: 'rubik.t1.cross' },
      { mode: 'follow', goal: 'cross', rounds: [1, 2], say: 'rubik.t1.crossDo' },
      { mode: 'watch', goal: 'layer1', say: 'rubik.t1.corner' },
      { mode: 'follow', goal: 'layer1', rounds: [1, 2], say: 'rubik.t1.cornerDo' },
      { mode: 'self', goal: 'layer1', rounds: [1, 1], say: 'rubik.t1.cornerSelf', challenge: true },
    ] },
];
