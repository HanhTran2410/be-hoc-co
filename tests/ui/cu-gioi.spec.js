// 🦅 Cú giỏi (SPEC-cu-gioi — HA1–HA4).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const line = (page) => page.locator('#bubble');
const board = (page) => page.locator('#board');

async function openPlay(page, saved) {
  await page.goto('./');
  if (saved) {
    await page.evaluate((d) => localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess: {}, ...d })), saved);
    await page.reload();
  }
  await page.click('#start');
  await page.click('.play-card');
  await expect(page.locator('#title')).toHaveText('Chơi với Cú');
}

test('HA1 + HA2: "Ván mới" có 3 mức; chọn Cú giỏi → ô trạng thái "Cú giỏi", Cú đáp trong ≤ 2 giây, nhớ sau khi tải lại', async ({ page }) => {
  await openPlay(page);
  await page.click('#new-game');
  await expect(page.locator('.overlay .level-btn')).toHaveCount(3);
  await expect(line(page)).toHaveAttribute('data-line', 'play.chooseLevel');
  await page.click('.overlay [data-level=hard]');
  await expect(page.locator('#hud .chip.level')).toHaveAttribute('data-level', 'hard');
  await expect(page.locator('#hud .chip.level')).toContainText('🦅 Cú giỏi');
  await expect(line(page)).toHaveAttribute('data-line', /play\.(levelHard|start)/);
  await tap(page, 'e2');
  await tap(page, 'e4');
  const t = Date.now();
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 3000 });
  expect(Date.now() - t).toBeLessThan(2500);
  await expect(board(page)).toHaveAttribute('data-fen', / w KQkq \S+ \d+ 2$/);
  // bàn không bị khoá sau nước của Cú
  await tap(page, 'd2');
  await expect(page.locator('#board .sq.dot')).toHaveCount(2);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')));
  expect(saved.play.game.level).toBe('hard');
  expect(saved.settings.cuLevel).toBe('hard');
  await page.reload();
  await page.click('#start');
  await page.click('.play-card');
  await expect(page.locator('#hud .chip.level')).toHaveAttribute('data-level', 'hard');
});

test('HA3: Cú giỏi ăn ngay quân bị bỏ trống; Góc bố mẹ có dòng thống kê Cú giỏi', async ({ page }) => {
  await openPlay(page, {
    settings: { sound: true, cuLevel: 'hard' },
    play: { game: { history: ['3rk3/8/8/8/8/8/8/3QK3 w - - 0 1'], last: null, level: 'hard' }, stats: { hard: { played: 3, won: 1, lost: 2, drawn: 0 } } },
  });
  await tap(page, 'd1');
  await tap(page, 'd5');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 3000 });
  await expect(page.locator('#board .sq[data-sq=d5] img[src*="bR"]')).toHaveCount(1);
  await page.click('#btn-home');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('.play-stats[data-level=hard]')).toContainText('🦅 Cú giỏi');
  await expect(page.locator('.play-stats[data-level=hard]')).toContainText('3 ván: thắng 1, thua 2, hoà 0');
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`HA4 ${label}: 3 nút mức nằm gọn trong màn hình`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openPlay(page);
    await page.click('#new-game');
    for (const lv of ['easy', 'medium', 'hard']) {
      const b = await page.locator(`.overlay [data-level=${lv}]`).boundingBox();
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(w);
      expect(b.height).toBeGreaterThanOrEqual(44);
    }
  });
}
