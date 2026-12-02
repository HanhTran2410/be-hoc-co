// Offline + thư mục con /be-hoc-co/ + bố cục máy tính bảng (SPEC mục 8 — AC08, AC09, AC19).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const READY = `__ready-${JSON.parse(readFileSync('package.json', 'utf8')).version}`;

// Sau mỗi lần chuyển màn, app bỏ qua chạm trong 250ms (chống chạm đúp — AC10). Test chờ màn sẵn sàng rồi mới bấm.
test.beforeEach(async ({ page }) => {
  // Tắt giọng đọc của hệ điều hành khi chạy test (Web Speech đi thẳng ra loa, --mute-audio không chặn được).
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

test('chạy dưới /be-hoc-co/: mọi tài nguyên tải được, không 404, không lỗi JS (AC19)', async ({ page }) => {
  const bad = [];
  page.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  page.on('pageerror', (e) => bad.push(`JS: ${e.message}`));
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=rook]');
  await page.click('#play');
  await expect(page.locator('#board img[src*="wR"]')).toBeVisible();
  expect(page.url()).toContain('/be-hoc-co/');
  expect(bad).toEqual([]);
});

test('sau lần mở đầu, tắt mạng vẫn mở app, chơi và lưu tiến độ được (AC08)', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async (ready) => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 100 && !(await caches.match(ready)); i++) await new Promise((r) => setTimeout(r, 100));
  }, READY);
  await page.reload(); // để service worker điều khiển trang
  await context.setOffline(true);
  await page.reload();
  await page.click('#start');
  await page.click('.piece-card[data-id=rook]');
  await page.click('#play');
  await expect(page.locator('#board img[src*="wR"]')).toBeVisible();
  await expect(page.locator('#board .sq[data-sq=a6] svg.star')).toBeVisible();
  await page.click('#board .sq[data-sq=a6]');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).chess.rook.levelsDone[0]);
  expect(saved).toBe(true);
  // Font và hình quân cờ đều lấy từ cache
  expect(await page.evaluate(() => document.fonts.check('800 20px Nunito'))).toBe(true);
  await context.setOffline(false);
});

// Máy tính bảng: ô ≥ 64px (AC09). Điện thoại dọc, iPad chia đôi màn hình: ô ≥ 44px (SPEC mục 8).
for (const [label, width, height, minCell] of [
  ['iPad mini ngang', 1133, 744, 64], ['iPad mini dọc', 744, 1133, 64],
  ['Android 8" ngang', 960, 600, 64], ['Android 8" dọc', 600, 960, 64],
  ['iPad chia đôi', 560, 744, 44], ['điện thoại 360×740', 360, 740, 44], ['iPhone SE', 375, 667, 44],
]) {
  test(`bố cục ${label}: ô cờ ≥ ${minCell}px, bàn vuông, không phải cuộn`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('./');
    await page.click('#start');
    await page.click('.piece-card[data-id=rook]');
    await page.click('#play');
    const b = await page.locator('#board').boundingBox();
    expect(Math.abs(b.width - b.height)).toBeLessThan(1);
    expect(b.width / 8).toBeGreaterThanOrEqual(minCell);
    expect(b.y + b.height).toBeLessThanOrEqual(height + 0.5);
    expect(b.x + b.width).toBeLessThanOrEqual(width + 0.5);
    const scroll = await page.evaluate(() => [document.documentElement.scrollWidth > innerWidth, document.documentElement.scrollHeight > innerHeight]);
    expect(scroll).toEqual([false, false]);
    for (const id of ['#hint', '#restart', '#btn-back', '#btn-sound']) {
      const r = await page.locator(id).boundingBox();
      expect(Math.min(r.width, r.height), id).toBeGreaterThanOrEqual(56);
      expect(r.y + r.height, id).toBeLessThanOrEqual(height + 0.5);
    }
    // Màn giới thiệu và trang chủ cũng không tràn ngang
    await page.click('#btn-back');
    const demo = await page.locator('#demo').boundingBox();
    expect(demo.x + demo.width).toBeLessThanOrEqual(width + 0.5);
    const lv = await page.locator('.lvl').last().boundingBox();
    expect(lv.y + lv.height).toBeLessThanOrEqual(height + 0.5);
    await page.click('#btn-back');
    const sw = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    expect(sw).toBe(false);
  });
}
