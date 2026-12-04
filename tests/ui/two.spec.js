// Hai bạn chơi (SPEC-luat-2nguoi phần B — LA06–LA14).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const READY = `__ready-${JSON.parse(readFileSync('package.json', 'utf8')).version}`;

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const line = (page) => page.locator('#bubble');
const board = (page) => page.locator('#board');
const mv = async (page, a, b) => { await tap(page, a); await tap(page, b); };
const data = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')));

/** Mở Hai bạn chơi; `saved` = dữ liệu ghi sẵn vào localStorage (ván dở…). */
async function openTwo(page, saved) {
  await page.goto('./');
  if (saved) {
    await page.evaluate((d) => localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess: {}, settings: { sound: true }, ...d })), saved);
    await page.reload();
  }
  await page.click('#start');
  await page.click('.two-card');
  await expect(page.locator('#title')).toHaveText('Hai bạn chơi');
}
const withFen = (fen) => ({ two: { game: { history: [fen], last: null } } });

async function scholar(page) {
  await mv(page, 'e2', 'e4'); await mv(page, 'e7', 'e5');
  await mv(page, 'f1', 'c4'); await mv(page, 'b8', 'c6');
  await mv(page, 'd1', 'h5'); await mv(page, 'g8', 'f6');
  await mv(page, 'h5', 'f7');
}

test('LA06: Trắng đi rồi chạm quân trắng → nhắc chưa tới lượt; Đen đi được; ô trạng thái đổi lượt', async ({ page }) => {
  await openTwo(page);
  await expect(page.locator('#board img')).toHaveCount(32);
  await expect(line(page)).toHaveAttribute('data-line', 'two.start');
  await expect(page.locator('#hud')).toContainText('Lượt bạn Trắng');
  await mv(page, 'e2', 'e4');
  await expect(board(page)).toHaveAttribute('data-state', 'b');
  await expect(page.locator('#hud')).toContainText('Lượt bạn Đen');
  await tap(page, 'd2');
  await expect(line(page)).toHaveAttribute('data-line', 'two.notYet.w');
  await expect(page.locator('#board .sq.dot')).toHaveCount(0);
  await tap(page, 'e7');
  await expect(page.locator('#board .sq.dot')).toHaveCount(2);
  await tap(page, 'e5');
  await expect(board(page)).toHaveAttribute('data-state', 'w');
  await expect(page.locator('#board .sq.last')).toHaveCount(2);
  // Đi lại: lùi đúng một nước
  await page.click('#undo');
  await expect(board(page)).toHaveAttribute('data-state', 'b');
  await expect(page.locator('#board .sq[data-sq=e7] img[src*="bP"]')).toHaveCount(1);
});

test('LA07: chiếu hết nhanh → "Bạn Trắng thắng"; Đi lại nước cuối → ván tiếp, thống kê trừ lại; tải lại → ván dở còn', async ({ page }) => {
  await openTwo(page);
  await scholar(page);
  await expect(page.locator('.overlay.two-end')).toHaveAttribute('data-result', 'w');
  await expect(page.locator('.overlay.two-end h2')).toHaveText('Bạn Trắng thắng rồi!');
  await expect(line(page)).toHaveAttribute('data-line', 'two.win.w');
  expect((await data(page)).two.stats).toEqual({ played: 1, w: 1, b: 0, drawn: 0 });
  await page.click('.overlay.two-end [data-a=back]');
  await expect(page.locator('.overlay.two-end')).toHaveCount(0);
  await expect(board(page)).toHaveAttribute('data-state', 'w');
  await expect(page.locator('#board .sq[data-sq=h5] img[src*="wQ"]')).toHaveCount(1);
  expect((await data(page)).two.stats).toEqual({ played: 0, w: 0, b: 0, drawn: 0 });
  const fen = await board(page).getAttribute('data-fen');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.two-card')).toContainText('Chơi tiếp ván dở');
  await page.click('.two-card');
  await expect(board(page)).toHaveAttribute('data-fen', fen);
  await expect(line(page)).toHaveAttribute('data-line', 'two.resume');
});

test('LA08: Ngồi đối diện → quân đen xoay 180°, được nhớ sau khi tải lại', async ({ page }) => {
  await openTwo(page);
  await expect(page.locator('#board img.flip')).toHaveCount(0);
  await page.click('#facing');
  await expect(page.locator('#board img.flip')).toHaveCount(16);
  const rot = await page.locator('#board .sq[data-sq=e8] img').evaluate((el) => getComputedStyle(el).transform);
  expect(rot).toMatch(/^matrix\(-1, /);
  await expect(page.locator('#board .sq[data-sq=e1] img.flip')).toHaveCount(0);
  await expect(page.locator('#board .two-banner')).toHaveCount(0); // lượt Trắng
  await mv(page, 'e2', 'e4');
  await expect(page.locator('#board .two-banner')).toContainText('Lượt bạn Đen');
  await page.reload();
  await page.click('#start');
  await page.click('.two-card');
  await expect(page.locator('#facing')).toHaveClass(/on/);
  await expect(page.locator('#board img.flip')).toHaveCount(16);
});

for (const [label, w, h] of [['iPad dọc', 820, 1180], ['điện thoại', 390, 844], ['iPad ngang', 1180, 820]]) {
  test(`LA09 ${label}: bàn cờ, các nút và bảng phong cấp nằm trong màn hình`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openTwo(page, withFen('4k3/7p/8/8/8/8/p6P/4K3 b - - 0 1'));
    const over = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(over).toBe(false);
    for (const sel of ['#board', '#undo', '#hint', '#new-game', '#facing', '#agree-draw']) {
      const b = await page.locator(sel).boundingBox();
      expect(b.x, sel).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width, sel).toBeLessThanOrEqual(w + 1);
    }
    await mv(page, 'a2', 'a1');
    for (const t of ['Q', 'R', 'B', 'N']) {
      const b = await page.locator(`.overlay.promo [data-promo=${t}]`).boundingBox();
      expect(b.x + b.width).toBeLessThanOrEqual(w);
      expect(b.y + b.height).toBeLessThanOrEqual(h);
    }
  });
}

test('LA10: Đen phong cấp → bảng hiện quân đen, chọn Mã → Mã đen; Đi lại → Tốt đen về a2', async ({ page }) => {
  await openTwo(page, withFen('4k3/7p/8/8/8/8/p6P/4K3 b - - 0 1'));
  await expect(page.locator('#hud')).toContainText('Lượt bạn Đen');
  await mv(page, 'a2', 'a1');
  await expect(page.locator('.overlay.promo')).toHaveAttribute('data-color', 'b');
  await expect(page.locator('.overlay.promo img[src*="bQ"]')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'two.promoteAsk');
  await page.click('.overlay.promo [data-promo=N]');
  await expect(page.locator('#board .sq[data-sq=a1] img[src*="bN"]')).toHaveCount(1);
  await expect(board(page)).toHaveAttribute('data-state', 'w');
  await page.click('#undo');
  await expect(page.locator('#board .sq[data-sq=a2] img[src*="bP"]')).toHaveCount(1);
  await expect(page.locator('#board .sq[data-sq=a1] img')).toHaveCount(0);
});

test('LA10b: Ngồi đối diện → bảng phong cấp của Đen xoay ngược', async ({ page }) => {
  await openTwo(page, { two: { game: { history: ['4k3/7p/8/8/8/8/p6P/4K3 b - - 0 1'], last: null }, facing: true } });
  await mv(page, 'a2', 'a1');
  await expect(page.locator('.overlay.promo')).toHaveClass(/flip/);
});

test('LA11: Hoà do đồng ý: hỏi lại; Chơi tiếp thì không kết thúc; Đồng ý hoà → câu hoà đồng ý', async ({ page }) => {
  await openTwo(page);
  await mv(page, 'e2', 'e4');
  await page.click('#agree-draw');
  await expect(line(page)).toHaveAttribute('data-line', 'two.drawAsk');
  await page.click('.overlay.two-ask [data-a=keep]');
  await expect(page.locator('.overlay')).toHaveCount(0);
  await expect(board(page)).toHaveAttribute('data-state', 'b');
  await page.click('#agree-draw');
  await page.click('.overlay.two-ask [data-a=yes]');
  await expect(page.locator('.overlay.two-end')).toHaveAttribute('data-result', 'agreed');
  await expect(line(page)).toHaveAttribute('data-line', 'two.draw.agreed');
  expect((await data(page)).two).toMatchObject({ game: null, stats: { played: 1, drawn: 1 } });
});

test('LA12: hết nước đi trong ván 2 người → câu hoà hết nước', async ({ page }) => {
  await openTwo(page, withFen('7k/8/6K1/8/8/8/8/5Q2 w - - 0 1'));
  await mv(page, 'f1', 'f7');
  await expect(page.locator('.overlay.two-end')).toHaveAttribute('data-result', 'stalemate');
  await expect(page.locator('.overlay.two-end h2')).toHaveText('Hoà rồi!');
  await expect(line(page)).toHaveAttribute('data-line', 'two.draw.stalemate');
});

test('LA13: chơi hết một ván 2 người — ván dở và thống kê với Cú không đổi', async ({ page }) => {
  const cu = { game: { history: ['rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1'], last: null, level: 'medium' }, stats: { easy: { played: 2, won: 1, lost: 1, drawn: 0 }, medium: { played: 0, won: 0, lost: 0, drawn: 0 }, hard: { played: 0, won: 0, lost: 0, drawn: 0 } } };
  await openTwo(page, { play: cu });
  await scholar(page);
  await expect(page.locator('.overlay.two-end')).toHaveAttribute('data-result', 'w');
  const d = await data(page);
  expect(d.play).toEqual(cu);
  await page.click('.overlay.two-end [data-a=new]');
  await page.click('#btn-home');
  await expect(page.locator('.play-card')).toContainText('Chơi tiếp ván dở');
});

test('LA14: offline — tải app một lần, tắt mạng, tải lại → Hai bạn chơi mở được, ván dở còn nguyên', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async (ready) => {
    await navigator.serviceWorker.ready;
    for (let i = 0; i < 100 && !(await caches.match(ready)); i++) await new Promise((r) => setTimeout(r, 100));
  }, READY);
  await page.reload();
  await page.click('#start');
  await page.click('.two-card');
  await mv(page, 'e2', 'e4');
  const fen = await board(page).getAttribute('data-fen');
  await context.setOffline(true);
  await page.reload();
  await page.click('#start');
  await page.click('.two-card');
  await expect(board(page)).toHaveAttribute('data-fen', fen);
  await mv(page, 'e7', 'e5');
  await expect(board(page)).toHaveAttribute('data-state', 'w');
});
