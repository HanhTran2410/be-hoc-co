// Giọng bạn Cú (SPEC v0.6 mục 8): giọng tiếng Việt của máy là mặc định, MP3 có sẵn là dự phòng.
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

/** Giả lập máy có (hoặc không có) giọng tiếng Việt; ghi lại các câu giọng máy đã đọc. */
async function fakeVoices(page, voices) {
  await page.addInitScript((vs) => {
    window.__spoken = [];
    const s = window.speechSynthesis;
    s.getVoices = () => vs;
    s.speak = (u) => { window.__spoken.push(u.text); setTimeout(() => u.onend?.(), 10); };
  }, voices);
}

async function openParents(page) {
  const box = await page.locator('#parents').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  const ans = await page.locator('.overlay').getAttribute('data-answer');
  await page.locator(`.overlay [data-n="${ans}"]`).click();
  await expect(page.locator('#title')).toHaveText('Góc bố mẹ');
}

test('máy có giọng tiếng Việt (như iPad "Linh") → mặc định đọc bằng giọng máy', async ({ page }) => {
  await fakeVoices(page, [{ name: 'Linh', lang: 'vi-VN', localService: true }]);
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('#bubble')).toHaveAttribute('data-source', 'tts');
  await expect.poll(() => page.evaluate(() => window.__spoken.length)).toBeGreaterThan(0);
});

test('máy không có giọng tiếng Việt → tự dùng giọng Cú có sẵn (MP3), file tải được', async ({ page }) => {
  await fakeVoices(page, [{ name: 'Samantha', lang: 'en-US', localService: true }]);
  const mp3 = [];
  page.on('response', (r) => { if (r.url().endsWith('.mp3')) mp3.push(r.status()); });
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('#bubble')).toHaveAttribute('data-source', 'file');
  await expect.poll(() => mp3.length).toBeGreaterThan(0);
  expect(mp3.every((s) => s < 400)).toBe(true);
  expect(await page.evaluate(() => window.__spoken.length)).toBe(0);
});

test('Góc bố mẹ: hiện tên giọng của máy, chọn "Giọng Cú có sẵn" thì dùng MP3 và được ghi nhớ', async ({ page }) => {
  await fakeVoices(page, [{ name: 'Linh', lang: 'vi-VN', localService: true }]);
  await page.goto('./');
  await page.click('#start');
  await openParents(page);
  await expect(page.locator('.parents')).toContainText('Linh');
  await expect(page.locator('input[name=voice][value=device]')).toBeChecked();
  await page.locator('input[name=voice][value=files]').check();
  await expect(page.locator('#bubble')).toHaveAttribute('data-source', 'file');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('#bubble')).toHaveAttribute('data-source', 'file');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).settings.voice)).toBe('files');
});

test('tắt tiếng: không đọc gì, bong bóng vẫn hiện chữ', async ({ page }) => {
  await fakeVoices(page, [{ name: 'Linh', lang: 'vi-VN', localService: true }]);
  await page.goto('./');
  await page.click('#start');
  await page.click('#btn-sound');
  await page.evaluate(() => { window.__spoken = []; });
  await page.click('.piece-card[data-id=rook]');
  await expect(page.locator('#bubble')).toHaveAttribute('data-source', 'muted');
  // Câu đầu hiện đủ lâu để đọc, rồi mới sang câu sau.
  await expect(page.locator('#bubble')).toContainText('Đây là quân Xe');
  await page.waitForTimeout(500);
  await expect(page.locator('#bubble')).toHaveAttribute('data-line', 'rook.intro.1');
  await expect(page.locator('#bubble')).toHaveAttribute('data-line', 'rook.intro.2', { timeout: 3000 });
  expect(await page.evaluate(() => window.__spoken.length)).toBe(0);
});
