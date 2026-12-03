// Phiên bản hiển thị + chuông báo bản mới, nút "Cập nhật ngay" (giống kid-english).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const VERSION = JSON.parse(readFileSync('package.json', 'utf8')).version;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

/** Giả lập sw.js trên mạng có số phiên bản `v` (chỉ cho lần kiểm tra bản mới, không đụng service worker thật). */
const fakeServer = (page, v) => page.route('**/sw.js?v=*', (route) => route.fulfill({
  status: 200, contentType: 'text/javascript', body: `const VERSION = '${v}';`,
}));

test('số phiên bản hiển thị ở màn chào, trang chủ và Góc bố mẹ', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('#app-version')).toHaveText(`v${VERSION}`);
  await page.click('#start');
  await expect(page.locator('#app-version')).toHaveText(`v${VERSION}`);
});

test('cùng phiên bản: không hiện chuông', async ({ page }) => {
  await fakeServer(page, VERSION);
  await page.goto('./');
  await page.click('#start');
  await page.waitForTimeout(2600);
  await expect(page.locator('#btn-bell')).toBeHidden();
});

test('có bản mới: chuông hiện ở trang chủ (không hiện khi đang học); bấm chuông → bảng thông báo; "Cập nhật ngay" tải lại app', async ({ page }) => {
  await fakeServer(page, '99.0.0');
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('#btn-bell')).toBeVisible({ timeout: 6000 });
  await expect(page.locator('#btn-bell')).toHaveAttribute('aria-label', 'Có bản mới 99.0.0');
  // Đang học thì không hiện chuông (bé không bị phân tâm)
  await page.click('.piece-card[data-id=rook]');
  await expect(page.locator('#btn-bell')).toBeHidden();
  await page.click('#btn-home');
  await expect(page.locator('#btn-bell')).toBeVisible();
  await page.click('#btn-bell');
  await expect(page.locator('.update-panel h2')).toHaveText('Có bản mới 99.0.0');
  await expect(page.locator('.update-panel')).toContainText(`Đang dùng bản ${VERSION}`);
  await page.click('.update-panel [data-a=later]');
  await expect(page.locator('.update-panel')).toHaveCount(0);
  await page.click('#btn-bell');
  const reload = page.waitForEvent('load');
  await page.locator('.update-panel [data-a=update]').click();
  await reload;
  await expect(page.locator('#start')).toBeVisible();
});

test('Góc bố mẹ: "Kiểm tra bản mới" báo đang dùng bản mới nhất', async ({ page }) => {
  await fakeServer(page, VERSION);
  await page.goto('./');
  await page.click('#start');
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#update-box')).toContainText(`Đang dùng bản ${VERSION}`);
  await page.click('#check-update');
  await expect(page.locator('#update-status')).toHaveText('✅ Đang dùng bản mới nhất.');
});
