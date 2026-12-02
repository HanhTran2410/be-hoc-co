// Test giao diện mốc 1 — quân Xe (SPEC mục 9: AC02–AC10, AC17, AC19).
import { test, expect } from '@playwright/test';

// Sau mỗi lần chuyển màn, app bỏ qua chạm trong 250ms (chống chạm đúp — AC10). Test chờ màn sẵn sàng rồi mới bấm.
test.beforeEach(async ({ page }) => {
  // Tắt giọng đọc của hệ điều hành khi chạy test (Web Speech đi thẳng ra loa, --mute-audio không chặn được).
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

async function start(page) {
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('.piece-grid')).toBeVisible();
}
async function openLevel(page, n) {
  await start(page);
  await page.click('.piece-card[data-id=rook]');
  await page.click(`.lvl[data-i="${n - 1}"]`);
  await expect(page.locator('#title')).toHaveText(`Xe · Màn ${n}/5`);
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
}
const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo') ?? 'null'));
const line = (page) => page.locator('#bubble');

test('luồng chính: Bắt đầu → Xe → giới thiệu → màn 1 → lấy sao → thắng → màn 2 (AC02, AC03)', async ({ page }) => {
  await start(page);
  await page.click('.piece-card[data-id=rook]');
  await expect(page.locator('#demo .sq.dot')).toHaveCount(14);
  await page.click('#play');
  await expect(page.locator('#title')).toHaveText('Xe · Màn 1/5');
  await expect(page.locator('#board .sq.dot, #board .sq.ring')).toHaveCount(14);
  await tap(page, 'a6');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
  expect((await saved(page)).chess.rook.levelsDone).toEqual([true, false, false, false, false]);
  await page.click('.overlay [data-a=next]');
  await expect(page.locator('#title')).toHaveText('Xe · Màn 2/5');
});

test('Xe không đi xuyên quân chặn: phải ăn Tốt a5 (hoặc đi vòng) mới tới a8', async ({ page }) => {
  await openLevel(page, 3);
  await expect(page.locator('#board .sq[data-sq=a6]')).not.toHaveClass(/dot/);
  await tap(page, 'a8');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
  await expect(page.locator('#board .sq[data-sq=a1] img')).toHaveCount(1);
  await tap(page, 'a5');
  await expect(page.locator('#board .sq[data-sq=a5] img[src*="wR"]')).toHaveCount(1);
  await expect(page.locator('#board img[src*="bP"]')).toHaveCount(0);
  await expect(line(page)).toHaveAttribute('data-line', 'common.capture');
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'a8');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('đi sai: không âm báo lỗi, gợi ý tăng dần — sai 1 nhắc, sai 2 hiện chấm xanh, sai 3 nhấp nháy 1 ô (AC04)', async ({ page }) => {
  await openLevel(page, 5); // màn thử thách: ẩn chấm xanh
  await expect(page.locator('#board .sq.dot')).toHaveCount(0);
  await tap(page, 'b2');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
  await expect(page.locator('#board .sq.dot')).toHaveCount(0);
  await tap(page, 'c3');
  await expect(page.locator('#board .sq.dot').first()).toBeVisible();
  await tap(page, 'd2');
  await expect(line(page)).toHaveAttribute('data-line', 'common.lookHint');
  await expect(page.locator('#board .sq.flash')).toHaveCount(1);
  // Đi đúng ô đang nhấp nháy → bộ đếm sai về 0.
  const hinted = await page.locator('#board .sq.flash').getAttribute('data-sq');
  await tap(page, hinted);
  await expect(page.locator('#board')).toHaveAttribute('data-wrong', '0');
});

test('chạm vào quân của mình: Cú nhắc cách đi; nút Gợi ý và Chơi lại', async ({ page }) => {
  await openLevel(page, 2);
  await tap(page, 'a1');
  await expect(line(page)).toHaveAttribute('data-line', 'rook.howTo');
  await page.click('#hint');
  await expect(page.locator('#board .sq.flash')).toHaveCount(1);
  await tap(page, 'h1');
  await expect(page.locator('#hud [data-stars-left]')).toHaveAttribute('data-stars-left', '1');
  await page.click('#restart');
  await expect(page.locator('#hud [data-stars-left]')).toHaveAttribute('data-stars-left', '2');
  await expect(page.locator('#board .sq[data-sq=a1] img')).toHaveCount(1);
});

test('chạm loạn: chạm liên tục, chạm khi đang chuyển màn → không treo, không nhảy màn, ghi tiến độ 1 lần (AC10)', async ({ page }) => {
  await openLevel(page, 1);
  // Chạm thật nhanh (cùng một lúc, trong trang) — phần tử bị vẽ lại giữa chừng thì lần chạm sau tìm phần tử mới.
  const burst = (selectors) => page.evaluate((list) => {
    for (const s of list) document.querySelector(s)?.click();
  }, selectors);
  // 10 lần chạm thật nhanh vào ô sao và các ô khác
  await burst(Array.from({ length: 10 }, (_, i) => `#board .sq[data-sq=${i % 2 ? 'a6' : 'b3'}]`));
  await expect(page.locator('.overlay .win-card')).toHaveCount(1);
  await page.waitForTimeout(1000);
  await expect(page.locator('.overlay .win-card')).toHaveCount(1);
  // chạm liên tục nút "Màn tiếp"
  await burst(['.overlay [data-a=next]', '.overlay [data-a=next]', '.overlay [data-a=next]']);
  await expect(page.locator('#title')).toHaveText('Xe · Màn 2/5');
  await expect(page.locator('.overlay')).toHaveCount(0);
  expect((await saved(page)).chess.rook).toEqual({ levelsDone: [true, false, false, false, false], stars: 1 });
  // chạm loạn lên bàn cờ trong lúc quân đang đi
  await page.waitForSelector('body[data-ready=true]');
  await burst(['h1', 'h1', 'h8', 'a8', 'h8'].map((s) => `#board .sq[data-sq=${s}]`));
  await page.waitForTimeout(800);
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', /playing|won/);
  expect(await page.locator('#title').textContent()).toBe('Xe · Màn 2/5');
});

test('tiến độ và cài đặt tiếng được giữ sau khi mở lại app (AC06, AC07)', async ({ page }) => {
  await openLevel(page, 1);
  await tap(page, 'a6');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
  await page.click('.overlay [data-a=next]');
  await page.click('#btn-sound');
  await expect(page.locator('#btn-sound')).toHaveText('🔇');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('#btn-sound')).toHaveText('🔇');
  await expect(page.locator('.piece-card[data-id=rook] .s.on')).toHaveCount(1);
  // tắt tiếng: bong bóng vẫn hiện chữ
  await page.click('.piece-card[data-id=rook]');
  await expect(line(page)).toHaveAttribute('data-line', /rook\.intro\./);
});

test('Góc bố mẹ: chạm thường không vào được; giữ 3 giây + trả lời đúng phép nhân mới vào; xoá tiến độ hỏi 2 lần', async ({ page }) => {
  await openLevel(page, 1);
  await tap(page, 'a6');
  await page.click('.overlay [data-a=next]');
  await page.click('#btn-back');
  await page.click('#btn-back');
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');

  await page.click('#parents');
  await expect(page.locator('.gate')).toHaveCount(0);

  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const gate = page.locator('.overlay');
  await expect(gate.locator('.gate')).toBeVisible();
  const ans = await gate.getAttribute('data-answer');
  await gate.locator(`[data-n="${ans}"]`).click();
  await expect(page.locator('#title')).toHaveText('Góc bố mẹ');
  await expect(page.locator('.parents')).toContainText('1/5 màn');
  await expect(page.locator('.parents')).toContainText('cburnett');

  const dialogs = [];
  page.on('dialog', (d) => { dialogs.push(d.message()); d.accept(); });
  await page.click('#reset');
  expect(dialogs).toHaveLength(2);
  await expect(page.locator('.parents')).toContainText('0/5 màn');
  expect((await saved(page)).chess).toEqual({});
});

test('chỉ có một câu thoại một lúc: câu mới thay câu cũ (AC17)', async ({ page }) => {
  await start(page);
  await page.click('.piece-card[data-id=rook]');
  await expect(line(page)).toHaveAttribute('data-line', 'rook.intro.1');
  await page.click('#play');
  await expect(line(page)).toHaveAttribute('data-line', 'rook.level.1');
  // Chuỗi giới thiệu đã bị hủy: không còn câu rook.intro.* chen vào sau đó.
  await page.waitForTimeout(1500);
  await expect(line(page)).toHaveAttribute('data-line', 'rook.level.1');
});

test('Xe 4: bạn Tốt trắng chắn đường — chạm vào bạn thì Cú giải thích, Xe không đi; đi vòng mới tới sao (SPEC v0.4)', async ({ page }) => {
  await openLevel(page, 4);
  await expect(page.locator('#board .sq[data-sq=a4] img.friend[src*="wP"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=a4]')).not.toHaveClass(/dot|eat/);
  await expect(page.locator('#board .sq[data-sq=a5]')).not.toHaveClass(/dot/);
  await tap(page, 'a4');
  await expect(line(page)).toHaveAttribute('data-line', 'common.friend');
  await expect(page.locator('#board .sq[data-sq=a1] img[src*="wR"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=a4] img.friend')).toHaveCount(1);
  await tap(page, 'a8');
  // Chạm vào bạn đã tính là lần sai 1 → đây là lần sai 2: Cú nhắc lại luật đi của Xe (SPEC 5.6).
  await expect(line(page)).toHaveAttribute('data-line', /rook\.howTo|common\.hintDots/);
  await expect(page.locator('#board')).toHaveAttribute('data-wrong', '2');
  for (const s of ['b1', 'b8', 'a8']) {
    await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
    await tap(page, s);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('nút 🏠: đang chơi dở về thẳng trang chủ, tiến độ màn đã xong vẫn giữ; trang chủ không hiện nút 🏠', async ({ page }) => {
  await start(page);
  await expect(page.locator('#btn-home')).toBeHidden();
  await page.click('.piece-card[data-id=rook]');
  await expect(page.locator('#btn-home')).toBeVisible();
  await page.click('#play');
  await tap(page, 'a6');
  await page.click('.overlay [data-a=next]');
  await expect(page.locator('#title')).toHaveText('Xe · Màn 2/5');
  await page.click('#btn-home');
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');
  await expect(page.locator('#btn-back')).toBeHidden();
  await expect(page.locator('.piece-card[data-id=rook] .s.on')).toHaveCount(1);
});

test('cổng bố mẹ: bấm đáp án thì nút đổi màu ngay — sai màu đỏ rồi đóng, đúng màu xanh rồi vào', async ({ page }) => {
  await start(page);
  const hold = async () => {
    const box = await page.locator('#parents').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(3200);
    await page.mouse.up();
  };
  await hold();
  let gate = page.locator('.overlay');
  let ans = await gate.getAttribute('data-answer');
  const wrongBtn = gate.locator(`[data-n]:not([data-n="${ans}"])`).first();
  await wrongBtn.click();
  await expect(wrongBtn).toHaveClass(/picked.*wrong|wrong.*picked/);
  await expect(page.locator('.overlay')).toHaveCount(0);
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');

  await hold();
  gate = page.locator('.overlay');
  ans = await gate.getAttribute('data-answer');
  const rightBtn = gate.locator(`[data-n="${ans}"]`);
  await rightBtn.click();
  await expect(rightBtn).toHaveClass(/right/);
  await expect(page.locator('#title')).toHaveText('Góc bố mẹ');
});
