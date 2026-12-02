// Mốc 3: đủ 6 quân (SPEC mục 6, 10 — AC11, AC16; luật Vua ô nguy hiểm).
import { test, expect } from '@playwright/test';
import { LESSONS } from '../../app/js/content.js';
import { initialState, solve, name } from '../../app/js/chess-rules.js';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

async function openLevel(page, id, n) {
  await page.goto('./');
  await page.click('#start');
  await page.click(`.piece-card[data-id=${id}]`);
  await page.click(`.lvl[data-i="${n - 1}"]`);
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
}
const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const line = (page) => page.locator('#bubble');

test('trang chủ: cả 6 quân đều mở', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('.piece-card')).toHaveCount(6);
  await expect(page.locator('.piece-card.soon')).toHaveCount(0);
});

test('chơi liên tục cả 24 màn theo lời giải, rồi "học xong cả 6 quân" (AC11)', async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=rook]');
  await page.click('#play');
  let played = 0;
  for (const [k, l] of LESSONS.entries()) {
    for (const [i, lv] of l.levels.entries()) {
      await expect(page.locator('#title')).toHaveText(`${l.name} · Màn ${i + 1}/${l.levels.length}`);
      for (const to of solve(initialState({ ...lv, piece: l.piece }))) {
        await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
        await tap(page, name(to));
      }
      await expect(page.locator('.overlay .win-card')).toBeVisible();
      played++;
      const last = i + 1 === l.levels.length;
      const next = page.locator('.overlay [data-a=next]');
      if (!last) await expect(next).toContainText('Màn tiếp');
      else if (k + 1 < LESSONS.length) await expect(next).toContainText(`Học quân ${LESSONS[k + 1].name}`);
      else {
        await expect(next).toContainText('Về trang chủ');
        await expect(line(page)).toHaveAttribute('data-line', 'common.allDone');
      }
      await page.click('.overlay [data-a=next]');
      if (last && k + 1 < LESSONS.length) {
        await expect(page.locator('#title')).toHaveText(`Quân ${LESSONS[k + 1].name}`);
        await page.click('#play');
      }
    }
  }
  expect(played).toBe(24);
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');
  await expect(page.locator('.piece-card.done')).toHaveCount(6);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).chess);
  for (const l of LESSONS) expect(saved[l.id].stars).toBe(l.levels.length);
});

test('Vua 3: ô e3 nguy hiểm — không có chấm xanh, chạm vào thì Cú giải thích, Vua không đi', async ({ page }) => {
  await openLevel(page, 'king', 3);
  await tap(page, 'e2');
  await expect(page.locator('#board .sq[data-sq=e2] img[src*="wK"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=e3]')).not.toHaveClass(/dot/);
  await expect(page.locator('#board .sq[data-sq=d3]')).toHaveClass(/dot/);
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'e3');
  await expect(line(page)).toHaveAttribute('data-line', 'common.danger');
  await expect(page.locator('#board .sq[data-sq=e3]')).toHaveClass(/danger/);
  await expect(page.locator('#board .sq[data-sq=e2] img[src*="wK"]')).toHaveCount(1);
});

test('Tốt 4: lên hàng 8 biến thành Hậu (hình đổi, lấp lánh, Cú nói), rồi đi như Hậu (AC16)', async ({ page }) => {
  await openLevel(page, 'pawn', 4);
  await tap(page, 'e7');
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'e8');
  await expect(page.locator('#board .sq[data-sq=e8] img[src*="wQ"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=e8]')).toHaveClass(/promote/);
  await expect(page.locator('#board')).toHaveAttribute('data-piece', 'Q');
  await expect(line(page)).toHaveAttribute('data-line', 'common.promote');
  // Trong lúc chạy hoạt ảnh, bàn bị khoá
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'busy');
  await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'a4');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('Tốt 3: không ăn thẳng — chỉ có một nước là ăn chéo d3', async ({ page }) => {
  await openLevel(page, 'pawn', 3);
  await expect(page.locator('#board .sq.dot, #board .sq.eat')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=d3]')).toHaveClass(/eat/);
  await tap(page, 'c3');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
});

test('Mã 3: nhảy qua đầu 4 bạn Tốt trắng', async ({ page }) => {
  await openLevel(page, 'knight', 3);
  await tap(page, 'c3');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});
