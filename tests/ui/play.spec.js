// Chơi với Cú (SPEC 6.3 — AC23, AC24).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const tap = (page, sq) => page.click(`#board .sq[data-sq=${sq}]`);
const line = (page) => page.locator('#bubble');
const board = (page) => page.locator('#board');

async function openPlay(page, savedFen) {
  await page.goto('./');
  if (savedFen) {
    await page.evaluate((fen) => localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess: {}, settings: { sound: true }, play: { game: { history: [fen], last: null }, stats: {} } })), savedFen);
    await page.reload();
  }
  await page.click('#start');
  await page.click('.play-card');
  await expect(page.locator('#title')).toHaveText('Chơi với Cú');
}

test('ván mới: 32 quân, chọn quân thì có chấm xanh, đi xong Cú đáp lại trong 1,5 giây (AC23)', async ({ page }) => {
  await openPlay(page);
  await expect(page.locator('#board img')).toHaveCount(32);
  await expect(line(page)).toHaveAttribute('data-line', /play\.(start|learnFirst)/);
  await tap(page, 'e2');
  await expect(page.locator('#board .sq.dot')).toHaveCount(2);
  await expect(page.locator('#board .sq[data-sq=e4]')).toHaveClass(/dot/);
  await tap(page, 'e4');
  await expect(board(page)).toHaveAttribute('data-state', 'cu');
  await expect(page.locator('#hud')).toContainText('Cú đang nghĩ');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 1500 });
  // \S+: ô bắt tốt qua đường nếu Cú vừa đi Tốt 2 ô, hoặc "-".
  await expect(board(page)).toHaveAttribute('data-fen', / w KQkq \S+ \d+ 2$/);
  await expect(page.locator('#board .sq.last')).toHaveCount(2);
});

test('chạm sai: chưa chọn quân → Cú nhắc chọn quân trắng; đã chọn → "không đi tới ô đó được"; chạm quân đen không chọn được', async ({ page }) => {
  await openPlay(page);
  await tap(page, 'e5');
  await expect(line(page)).toHaveAttribute('data-line', 'play.pickPiece');
  await tap(page, 'd7');
  await expect(line(page)).toHaveAttribute('data-line', 'play.pickPiece');
  await expect(page.locator('#board .sq.me')).toHaveCount(0);
  await tap(page, 'g1');
  await expect(page.locator('#board .sq.dot')).toHaveCount(2);
  await tap(page, 'g4');
  await expect(line(page)).toHaveAttribute('data-line', 'play.cantGo');
  await tap(page, 'a1');
  await expect(line(page)).toHaveAttribute('data-line', 'play.noMove');
});

test('Đi lại: lùi cả nước của Cú và nước của bé; Ván mới hỏi lại một lần', async ({ page }) => {
  await openPlay(page);
  const start = await board(page).getAttribute('data-fen');
  await tap(page, 'd2');
  await tap(page, 'd4');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 1500 });
  await page.click('#undo');
  await expect(board(page)).toHaveAttribute('data-fen', start);
  await expect(line(page)).toHaveAttribute('data-line', 'play.undo');
  await tap(page, 'g1');
  await tap(page, 'f3');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 1500 });
  await page.click('#new-game');
  await expect(page.locator('.overlay h2')).toHaveText('Chơi ván mới?');
  await page.click('.overlay [data-a=keep]');
  await expect(board(page)).not.toHaveAttribute('data-fen', start);
  await page.click('#new-game');
  await page.click('.overlay [data-a=new]');
  await expect(board(page)).toHaveAttribute('data-fen', start);
});

test('Gợi ý: nhấp nháy quân nên đi và ô nên đến (chiếu hết được thì gợi ý chiếu hết)', async ({ page }) => {
  await openPlay(page, '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
  await page.click('#hint');
  await expect(page.locator('#board .sq.flash')).toHaveCount(2);
  expect(await page.locator('#board .sq.flash').evaluateAll((els) => els.map((e) => e.dataset.sq).sort())).toEqual(['a1', 'a8']);
  await expect(line(page)).toHaveAttribute('data-line', 'play.hint');
});

test('bé chiếu hết → "Con thắng rồi!", có pháo hoa, +1 ván thắng, ván dở bị xoá (AC24)', async ({ page }) => {
  await openPlay(page, '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1');
  await expect(line(page)).toHaveAttribute('data-line', 'play.resume');
  await tap(page, 'a1');
  await tap(page, 'a8');
  await expect(page.locator('.overlay')).toHaveAttribute('data-result', 'won');
  await expect(page.locator('.overlay h2')).toHaveText('Con thắng rồi!');
  await expect(line(page)).toHaveAttribute('data-line', 'play.win');
  const play = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).play);
  expect(play.game).toBeNull();
  expect(play.stats).toMatchObject({ played: 1, won: 1 });
  await page.click('.overlay [data-a=look]');
  await expect(page.locator('#board .sq.check')).toHaveAttribute('data-sq', 'g8');
  await page.click('#new-game');
  await expect(page.locator('#board img')).toHaveCount(32);
});

test('Cú chiếu hết → "Cú thắng ván này", không trừ gì (AC24)', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; }); // Cú luôn "tung xúc xắc" trúng nước chiếu hết
  await openPlay(page, 'r5k1/8/8/8/8/8/1P4PP/7K w - - 0 1');
  await tap(page, 'b2');
  await tap(page, 'b3');
  await expect(page.locator('.overlay')).toHaveAttribute('data-result', 'lost', { timeout: 3000 });
  await expect(page.locator('.overlay h2')).toHaveText('Cú thắng ván này');
  await expect(line(page)).toHaveAttribute('data-line', 'play.lose');
  const stats = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).play.stats);
  expect(stats).toMatchObject({ played: 1, lost: 1, won: 0 });
});

test('bị chiếu: ô Vua tô đỏ, chỉ nước cứu Vua có chấm xanh', async ({ page }) => {
  await openPlay(page, '4k3/8/8/8/8/8/3P4/r3K2N w - - 0 1');
  await expect(page.locator('#board .sq.check')).toHaveAttribute('data-sq', 'e1');
  await tap(page, 'd2');
  await expect(page.locator('#board .sq.dot, #board .sq.eat')).toHaveCount(0);
  await expect(line(page)).toHaveAttribute('data-line', 'play.check');
  await tap(page, 'e1');
  expect(await page.locator('#board .sq.dot, #board .sq.eat').evaluateAll((els) => els.map((e) => e.dataset.sq).sort())).toEqual(['e2', 'f2']);
});

test('ván dở được lưu: tải lại app, vào lại "Chơi với Cú" thì chơi tiếp đúng thế cờ (AC24)', async ({ page }) => {
  await openPlay(page);
  await tap(page, 'e2');
  await tap(page, 'e4');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 1500 });
  const fen = await board(page).getAttribute('data-fen');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.play-card')).toContainText('Chơi tiếp ván dở');
  await page.click('.play-card');
  await expect(board(page)).toHaveAttribute('data-fen', fen);
  await expect(line(page)).toHaveAttribute('data-line', 'play.resume');
});

test('học xong bài cuối cùng → nút "Chơi với Cú"', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const ids = { board: 2, rook: 5, bishop: 4, queen: 3, king: 4, knight: 4, pawn: 4 };
    const chess = Object.fromEntries(Object.entries(ids).map(([id, n]) => [id, { levelsDone: Array(n).fill(true), stars: n }]));
    localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess, settings: { sound: true } }));
  });
  await page.reload();
  await page.click('#start');
  await page.click('.piece-card[data-id=setup]');
  for (const s of ['a1', 'h1', 'b1', 'g1', 'c1', 'f1', 'd1', 'e1', 'a2']) await tap(page, s);
  await expect(page.locator('.overlay [data-a=next]')).toContainText('Chơi với Cú');
  await page.click('.overlay [data-a=next]');
  await expect(page.locator('#title')).toHaveText('Chơi với Cú');
  await page.click('#btn-back');
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');
});
