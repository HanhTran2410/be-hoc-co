// Bài Luật đặc biệt (SPEC-luat-2nguoi phần A — LA01, LA02).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const line = (page) => page.locator('#bubble');
const board = (page) => page.locator('#board');
const BASICS = { board: 2, rook: 5, bishop: 4, queen: 3, king: 4, knight: 4, pawn: 4, setup: 1 };
const done = (ids) => Object.fromEntries(Object.entries(ids).map(([id, n]) => [id, { levelsDone: Array(n).fill(true), stars: n }]));

async function open(page, id, chess) {
  await page.goto('./');
  if (chess) {
    await page.evaluate((c) => localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess: c, settings: { sound: true } })), chess);
    await page.reload();
  }
  await page.click('#start');
  await page.click(`.piece-card[data-id=${id}]`);
}

test('LA01: trang chủ có bài Chiếu, Chiếu hết sau Xếp quân, trước Chơi với Cú; luôn mở', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  const ids = await page.locator('.piece-card').evaluateAll((els) => els.map((e) => e.dataset.id));
  expect(ids.slice(7)).toEqual(['setup', 'check', 'mate', 'castle', 'play', 'two']);
  await expect(page.locator('.piece-card[data-id=check] .rule-ic')).toHaveText('⚠️');
  await page.click('.piece-card[data-id=mate]');
  await expect(page.locator('#title')).toContainText('Chiếu hết · Màn 1/3');
  await expect(board(page).locator('.sq img')).toHaveCount(6);
});

test('LA01: chưa học 6 quân → Cú khuyên học quân trước nhưng vẫn vào bài; học rồi thì không', async ({ page }) => {
  await open(page, 'check');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.learnFirst');
  await expect(page.locator('#title')).toContainText('Chiếu · Màn 1/5');
  await open(page, 'check', done(BASICS));
  await expect(line(page)).toHaveAttribute('data-line', 'rule.check.1');
});

test('LA02: Chiếu màn 1 — đi chưa chiếu thì quân lùi lại, gợi ý tăng dần, lần 3 nhấp nháy; Xe a8 → thắng màn', async ({ page }) => {
  await open(page, 'check', done(BASICS));
  const start = await board(page).getAttribute('data-fen');
  await tap(page, 'a1'); await tap(page, 'b1');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.check.notCheck');
  await expect(board(page)).toHaveAttribute('data-wrong', '1');
  await expect(board(page)).toHaveAttribute('data-level-state', 'playing');
  await expect(board(page)).toHaveAttribute('data-fen', start); // đã lùi lại
  await tap(page, 'a1'); await tap(page, 'a5');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.check.1.hint');
  await expect(board(page)).toHaveAttribute('data-level-state', 'playing');
  await expect(board(page)).toHaveAttribute('data-fen', start);
  await tap(page, 'e1'); await tap(page, 'e2');
  await expect(line(page)).toHaveAttribute('data-line', 'common.lookHint');
  await expect(page.locator('#board .sq.flash')).toHaveCount(2);
  await expect(page.locator('#board .sq[data-sq=a8]')).toHaveClass(/flash/);
  await tap(page, 'a1'); await tap(page, 'a8');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.check.done');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('LA02: Chiếu màn 2 — Vua trắng tô đỏ, Xe đen viền cam; chỉ Vua có chấm xanh; chạy → thắng', async ({ page }) => {
  const c = done(BASICS); c.check = { levelsDone: [true], stars: 1 };
  await open(page, 'check', c);
  await expect(page.locator('#title')).toContainText('Màn 2/5');
  await expect(page.locator('#board .sq[data-sq=e1]')).toHaveClass(/check/);
  await expect(page.locator('#board .sq[data-sq=e8]')).toHaveClass(/attacker/);
  await tap(page, 'e1');
  await expect(page.locator('#board .sq.dot')).toHaveCount(4);
  await tap(page, 'd2');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.save.run');
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
});

test('LA02: Chiếu màn 5 (ôn) — 3 thẻ Chạy / Ăn / Chắn; chạm đủ 3 thẻ → xong', async ({ page }) => {
  const c = done(BASICS); c.check = { levelsDone: [true, true, true, true], stars: 4 };
  await open(page, 'check', c);
  await expect(page.locator('#title')).toContainText('Màn 5/5');
  await expect(page.locator('.rule-card')).toHaveCount(3);
  await expect(page.locator('.rule-card .board.mini .sq')).toHaveCount(192);
  await page.click('#hint');
  await expect(page.locator('.rule-card[data-key=run]')).toHaveClass(/flash/);
  await page.click('.rule-card[data-key=run]');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.review.run');
  await page.click('.rule-card[data-key=eat]');
  await page.click('.rule-card[data-key=block]');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.review.done');
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
});

test('LA02: Chiếu hết màn 3 — Hậu h5 chỉ chiếu → "vẫn cứu được", lùi lại; Hậu h8 → chiếu hết', async ({ page }) => {
  await open(page, 'mate', { ...done(BASICS), mate: { levelsDone: [true, true], stars: 2 } });
  await expect(page.locator('#title')).toContainText('Màn 3/3');
  await tap(page, 'h1'); await tap(page, 'h5');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.mate.notYet');
  await expect(board(page)).toHaveAttribute('data-fen', /^4k3\/8\/4K3\/8\/8\/8\/8\/7Q w/);
  await tap(page, 'h1'); await tap(page, 'g2');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.mate.3.hint');
  await expect(board(page)).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'h1'); await tap(page, 'h8');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.mate.end');
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
});

for (const [label, w, h] of [['điện thoại', 390, 844], ['iPad dọc', 820, 1180]]) {
  test(`LA09 ${label}: màn ôn 3 thẻ và bàn cờ bài luật nằm trong màn hình`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const c = done(BASICS); c.check = { levelsDone: [true, true, true, true], stars: 4 };
    await open(page, 'check', c);
    for (const k of ['run', 'eat', 'block']) {
      const b = await page.locator(`.rule-card[data-key=${k}]`).boundingBox();
      expect(b.x + b.width).toBeLessThanOrEqual(w);
      expect(b.y + b.height).toBeLessThanOrEqual(h);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  });
}

test('LA03: Nhập thành màn 1 — chạm Vua thấy chấm ở g1 + 3 ô viền xanh; đi → Vua g1, Xe f1, thắng màn', async ({ page }) => {
  await open(page, 'castle', done(BASICS));
  await expect(page.locator('#title')).toContainText('Nhập thành · Màn 1/3');
  await expect(page.locator('#board .sq.path-ok')).toHaveCount(0);
  await tap(page, 'e1');
  await expect(page.locator('#board .sq[data-sq=g1]')).toHaveClass(/dot/);
  await expect(page.locator('#board .sq.path-ok')).toHaveCount(3);
  await tap(page, 'f1');
  await expect(line(page)).toHaveAttribute('data-line', 'rule.castle.notYet');
  await expect(board(page)).toHaveAttribute('data-level-state', 'playing');
  await tap(page, 'e1'); await tap(page, 'g1');
  await expect(page.locator('#board .sq[data-sq=g1] img[src*="wK"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=f1] img[src*="wR"]')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'rule.castle.done.K');
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
});

test('LA03: Nhập thành màn 3 — chạm Vua: ô f1 đỏ, không có chấm ở g1, Cú giải thích; nhập thành xa → thắng', async ({ page }) => {
  await open(page, 'castle', { ...done(BASICS), castle: { levelsDone: [true, true], stars: 2 } });
  await expect(page.locator('#title')).toContainText('Màn 3/3');
  await expect(page.locator('#board .sq[data-sq=f8]')).toHaveClass(/attacker/);
  await tap(page, 'e1');
  await expect(page.locator('#board .sq[data-sq=f1]')).toHaveClass(/path-bad/);
  await expect(page.locator('#board .sq.path-ok')).toHaveCount(4);
  await expect(page.locator('#board .sq[data-sq=g1]')).not.toHaveClass(/dot/);
  await expect(page.locator('#board .sq[data-sq=c1]')).toHaveClass(/dot/);
  await expect(line(page)).toHaveAttribute('data-line', 'rule.castle.3.blocked');
  await tap(page, 'c1');
  await expect(page.locator('#board .sq[data-sq=c1] img[src*="wK"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=d1] img[src*="wR"]')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'rule.castle.end');
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
});
