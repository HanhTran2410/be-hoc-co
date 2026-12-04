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
  await expect(page.locator('.overlay h2')).toHaveText('Chơi ván mới với…');
  await page.click('.overlay [data-a=keep]');
  await expect(board(page)).not.toHaveAttribute('data-fen', start);
  await page.click('#new-game');
  await page.click('.overlay [data-level=easy]');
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
  expect(play.stats.easy).toMatchObject({ played: 1, won: 1 });
  await expect(page.locator('.overlay [data-level]')).toHaveCount(2);
  await page.click('.overlay [data-a=look]');
  await expect(page.locator('#board .sq.check')).toHaveAttribute('data-sq', 'g8');
  await page.click('#new-game');
  await expect(page.locator('.overlay [data-a=keep]')).toHaveCount(0); // ván đã xong: không có "Chơi tiếp"
  await page.click('.overlay [data-level=easy]');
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
  expect(stats.easy).toMatchObject({ played: 1, lost: 1, won: 0 });
});

// ---------- v0.7: chọn quân khi phong cấp, Cú mức vừa (AC25, AC26) ----------
const PROMO_FEN = '4k3/P7/8/8/8/8/8/4K3 w - - 0 1';

test('phong cấp: hiện bảng 4 quân, chọn Mã thì thành Mã (AC25)', async ({ page }) => {
  await openPlay(page, PROMO_FEN);
  await tap(page, 'a7');
  await expect(page.locator('#board .sq[data-sq=a8]')).toHaveClass(/dot/);
  await tap(page, 'a8');
  await expect(page.locator('.overlay.promo [data-promo]')).toHaveCount(4);
  await expect(line(page)).toHaveAttribute('data-line', 'play.promoteAsk');
  await expect(board(page)).toHaveAttribute('data-fen', PROMO_FEN); // chưa đi khi chưa chọn
  await page.click('.overlay.promo [data-promo=N]');
  await expect(page.locator('.overlay.promo')).toHaveCount(0);
  await expect(page.locator('#board .sq[data-sq=a8] img[src*="wN"]')).toHaveCount(1);
});

test('phong cấp: bấm "Thôi" thì Tốt chưa đi, chọn lại được (AC25)', async ({ page }) => {
  await openPlay(page, PROMO_FEN);
  await tap(page, 'a7');
  await tap(page, 'a8');
  await page.click('.overlay.promo [data-a=cancel]');
  await expect(page.locator('.overlay.promo')).toHaveCount(0);
  await expect(board(page)).toHaveAttribute('data-fen', PROMO_FEN);
  await expect(page.locator('#board .sq[data-sq=a7] img[src*="wP"]')).toHaveCount(1);
  await tap(page, 'a7');
  await tap(page, 'a8');
  await page.click('.overlay.promo [data-promo=Q]');
  await expect(page.locator('#board .sq[data-sq=a8] img[src*="wQ"]')).toHaveCount(1);
});

test('Cú vừa: chọn ở "Ván mới", ô trạng thái ghi "Cú vừa", mức được nhớ và lưu cùng ván dở; thống kê tách theo mức (AC26)', async ({ page }) => {
  await openPlay(page);
  await expect(page.locator('#hud .chip.level')).toHaveAttribute('data-level', 'easy');
  await page.click('#new-game');
  await page.click('.overlay [data-level=medium]');
  await expect(page.locator('#hud .chip.level')).toHaveAttribute('data-level', 'medium');
  await expect(page.locator('#hud .chip.level')).toContainText('Cú vừa');
  await expect(line(page)).toHaveAttribute('data-line', /play\.(levelMedium|start)/);
  await tap(page, 'e2');
  await tap(page, 'e4');
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 3000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')));
  expect(saved.play.game.level).toBe('medium');
  expect(saved.settings.cuLevel).toBe('medium');
  await page.reload();
  await page.click('#start');
  await page.click('.play-card');
  await expect(page.locator('#hud .chip.level')).toHaveAttribute('data-level', 'medium');
});

test('Cú vừa ăn ngay quân bị bỏ trống (Hậu trắng đi vào chỗ Xe đen ăn được) (AC26)', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beHocCo', JSON.stringify({
    version: 1, chess: {}, settings: { sound: true, cuLevel: 'medium' },
    play: { game: { history: ['3rk3/8/8/8/8/8/8/3QK3 w - - 0 1'], last: null, level: 'medium' } },
  })));
  await page.reload();
  await page.click('#start');
  await page.click('.play-card');
  await tap(page, 'd1');
  await tap(page, 'd5'); // Hậu trắng đi lên d5 — Xe đen d8 ăn được
  await expect(board(page)).toHaveAttribute('data-state', 'you', { timeout: 3000 });
  await expect(page.locator('#board .sq[data-sq=d5] img[src*="bR"]')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'play.cuCapture');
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

test('học xong hết các bài (kể cả bài luật) → nút "Chơi với Cú"', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const ids = { board: 2, rook: 5, bishop: 4, queen: 3, king: 4, knight: 4, pawn: 4, check: 5, mate: 3, castle: 3, enpassant: 2, draw: 1 };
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
