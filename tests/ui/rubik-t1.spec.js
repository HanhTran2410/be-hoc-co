// Bài Rubik T1 Tầng 1 — giải từng tầng (SPEC-rubik-tang mục 3, 4; TA01–TA05).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const wrap = (page) => page.locator('#board');
const line = (page) => page.locator('#bubble');
const cubeKey = (page) => page.locator('.rk-stage').first().getAttribute('data-cube');
const playing = (page) => expect(wrap(page)).toHaveAttribute('data-level-state', 'playing', { timeout: 30000 });

/** Mở bài T1 ở màn `levelIdx` (0 = màn 1) bằng cách đánh dấu các màn trước đã xong. */
async function openAt(page, levelIdx, extra = {}) {
  await page.goto('./');
  await page.evaluate(([n, more]) => {
    const levelsDone = Array.from({ length: 10 }, (_, i) => i < n);
    localStorage.setItem('beHocCo', JSON.stringify({
      version: 1, chess: { ...(n ? { 'rubik-t1': { levelsDone, stars: n } } : {}), ...more }, settings: { sound: true, tab: 'rubik' },
    }));
  }, [levelIdx, extra]);
  await page.reload();
  await page.click('#start');
  await page.click('.piece-card[data-id=rubik-t1]');
  await expect(page.locator('#title')).toContainText(`Luyện tầng 1 · Màn ${levelIdx + 1}/10`);
}

/** Bấm đúng theo thẻ đang tới cho đến khi thắng màn. */
async function followToWin(page) {
  for (let i = 0; i < 500; i++) {
    await expect(wrap(page)).toHaveAttribute('data-level-state', /playing|won/, { timeout: 30000 });
    if (await wrap(page).getAttribute('data-level-state') === 'won') break;
    const m = await wrap(page).getAttribute('data-next');
    await page.click(`.rk-turn[data-move="${m}"]`);
  }
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 10000 });
}

test('TA01: thẻ Tầng 1 trên tab Rubik; chưa học Xoay tầng thì Cú nhắc; xem Cú làm bông hoa tới hết rồi qua màn, tiến độ được lưu', async ({ page }) => {
  await openAt(page, 0);
  await expect(wrap(page)).toHaveAttribute('data-mode', 'watch');
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.t1.learnR5');
  // Màn xem: nút bị mờ, không bấm được
  await expect(page.locator('.rk-turn').first()).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 40000 });
  expect(await page.locator('.rk-card.ok').count()).toBeGreaterThan(0);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).chess['rubik-t1'].levelsDone[0]);
  expect(saved).toBe(true);
});

test('TA05: bài đưa một cánh lên — thiếu đúng 1 cánh, 💡 làm nút đúng nhấp nháy, bấm theo thì đủ bông hoa', async ({ page }) => {
  await openAt(page, 1, { 'rubik-turns': { levelsDone: [true, true, true, true, true], stars: 5 } });
  await playing(page);
  await expect(page.locator('.rk-petal-miss')).toHaveCount(1);
  await expect(page.locator('.rk-turn')).toHaveCount(10); // bông hoa dùng đủ 10 nút
  // Bé THẤY đúng 3 cánh trắng quanh nhuỵ vàng (mặt trên: ô cạnh 1, 3, 5, 7)
  const petalsSeen = async () => { const u = (await cubeKey(page)).split(' ')[0]; return [1, 3, 5, 7].filter((i) => u[i] === 'W').length; };
  expect((await cubeKey(page)).split(' ')[0][4]).toBe('Y');
  expect(await petalsSeen()).toBe(3);
  await page.click('#hint');
  const m = await page.locator('.rk-turn.flash').getAttribute('data-move');
  await page.click(`.rk-turn[data-move="${m}"]`);
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 10000 });
  expect(await petalsSeen()).toBe(4); // khen "đủ 4 cánh" thì phải thấy đủ 4 cánh
  await expect(line(page)).toHaveAttribute('data-line', /rubik\.step\.goal\.daisy|common\./);
});

test('TA03: làm theo thẻ — bấm sai thì khối tự quay lại, bấm loạn lúc khoá không tính, sai 3 lần nút đúng nhấp nháy; làm hết 2 bài thì qua màn (TA04)', async ({ page }) => {
  await openAt(page, 6);
  await playing(page);
  await expect(page.locator('.rk-turn')).toHaveCount(6); // bước 1b chỉ hiện Trên, Trước, quay cả khối
  await expect(page.locator('.rk-card.on')).toHaveCount(1);
  const start = await cubeKey(page);
  const want = await wrap(page).getAttribute('data-next');
  const bad = await page.locator(`.rk-turn:not([data-move="${want}"])`).first().getAttribute('data-move');
  // Hai lần bấm liền nhau: lần thứ hai rơi vào lúc đang khoá → không tính
  await page.waitForSelector('body[data-ready=true]');
  await page.evaluate((b) => { const el = document.querySelector(`.rk-turn[data-move="${b}"]`); el.click(); el.click(); }, bad);
  await expect(wrap(page)).toHaveAttribute('data-wrong', '1');
  await expect(line(page)).toHaveAttribute('data-line', /rubik\.step\.tryCard|rubik\.move\./);
  await playing(page);
  expect(await cubeKey(page)).toBe(start); // khối đã tự quay lại
  for (let i = 0; i < 2; i++) { await page.click(`.rk-turn[data-move="${bad}"]`); await playing(page); }
  await expect(wrap(page)).toHaveAttribute('data-wrong', '3');
  await expect(page.locator(`.rk-turn[data-move="${want}"]`)).toHaveClass(/flash/);
  // Bấm đúng: thẻ có dấu ✓, thẻ sau sáng
  await page.click(`.rk-turn[data-move="${want}"]`);
  await expect(page.locator('.rk-card.ok')).toHaveCount(1);
  await followToWin(page);
});

test('Tự làm: thẻ không sáng; 💡 bậc 1 thẻ sáng, bậc 2 thẻ nhấp nháy + Cú đọc tên nước, bậc 3 nút đúng nhấp nháy', async ({ page }) => {
  await openAt(page, 9);
  await playing(page);
  await expect(page.locator('.rk-strip.self')).toBeVisible();
  await expect(page.locator('.rk-card.on')).toHaveCount(0);
  const want = await wrap(page).getAttribute('data-next');
  await page.click('#hint');
  await expect(page.locator('.rk-card.on')).toHaveCount(1);
  await page.click('#hint');
  await expect(page.locator('.rk-card.flash')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', /^rubik\.move\./);
  await page.click('#hint');
  await expect(page.locator(`.rk-turn[data-move="${want}"]`)).toHaveClass(/flash/);
  await followToWin(page);
});

test('TA08: 10 nút ≥ 64px trên máy tính bảng, không đè lên nhau', async ({ page }) => {
  await openAt(page, 1);
  await playing(page);
  const boxes = await page.locator('.rk-turn').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }));
  expect(boxes).toHaveLength(10);
  for (const [, , w, h] of boxes) { expect(w).toBeGreaterThanOrEqual(64); expect(h).toBeGreaterThanOrEqual(64); }
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const [a, b] = [boxes[i], boxes[j]];
    const overlap = a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    expect(overlap, `nút ${i} đè nút ${j}`).toBe(false);
  }
});
