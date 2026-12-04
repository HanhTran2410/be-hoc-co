// Mốc 3: đủ 6 quân (SPEC mục 6, 10 — AC11, AC16; luật Vua ô nguy hiểm).
import { test, expect } from '@playwright/test';
import { COURSE } from '../../app/js/content.js';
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

test('trang chủ: Bàn cờ → 6 quân → Xếp quân → bài luật, tất cả đều mở', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('.piece-card')).toHaveCount(COURSE.length + 2);
  expect(await page.locator('.piece-card').evaluateAll((els) => els.map((e) => e.dataset.id)))
    .toEqual(['board', 'rook', 'bishop', 'queen', 'king', 'knight', 'pawn', 'setup', 'check', 'mate', 'castle', 'enpassant', 'draw', 'play', 'two']);
  await expect(page.locator('.piece-card.soon')).toHaveCount(0);
});

// Lời giải cho một màn: bài Bàn cờ / Xếp quân có sẵn chuỗi chạm; bài quân cờ dùng bộ giải.
function taps(l, i, lv) {
  if (l.kind === 'board') return i === 0 ? ['h1'] : ['a1', 'b1', 'c1', 'd1', 'e1', 'a2'];
  if (l.kind === 'setup') return ['a1', 'h1', 'b1', 'g1', 'c1', 'f1', 'd1', 'e1', 'a2'];
  if (l.kind === 'rule') return lv.review ? [] : [lv.win[0].slice(0, 2), lv.win[0].slice(2, 4)];
  return solve(initialState({ ...lv, piece: l.piece })).map(name);
}

test('chơi liên tục cả lộ trình: Bàn cờ → 6 quân (24 màn) → Xếp quân → 5 bài luật, rồi "học xong hết" (AC11, AC20, AC21)', async ({ page }) => {
  test.setTimeout(300_000);
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=board]');
  let played = 0;
  for (const [k, l] of COURSE.entries()) {
    for (const [i, lv] of l.levels.entries()) {
      await expect(page.locator('#title')).toHaveText(`${l.name} · Màn ${i + 1}/${l.levels.length}`);
      for (const sq of taps(l, i, lv)) {
        await expect(page.locator('#board')).toHaveAttribute('data-level-state', 'playing');
        await tap(page, sq);
      }
      if (lv.review) for (const c of lv.review) await page.click(`.rule-card[data-key=${c.key}]`);
      await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 8000 });
      played++;
      const last = i + 1 === l.levels.length;
      const nextL = COURSE[k + 1];
      const next = page.locator('.overlay [data-a=next]');
      if (!last) await expect(next).toContainText('Màn tiếp');
      else if (nextL) await expect(next).toContainText(`${nextL.kind ? 'Học bài' : 'Học quân'} ${nextL.name}`);
      else {
        await expect(next).toContainText('Chơi với Cú');
        await expect(line(page)).toHaveAttribute('data-line', 'common.allDone');
      }
      await page.click('.overlay [data-a=next]');
      if (last && nextL && !nextL.kind) {
        await expect(page.locator('#title')).toHaveText(`Quân ${nextL.name}`);
        await page.click('#play');
      }
    }
  }
  expect(played).toBe(41);
  // Học xong hết → sang "Chơi với Cú"; nút ⬅ quay về trang chủ.
  await expect(page.locator('#title')).toHaveText('Chơi với Cú');
  await page.click('#btn-back');
  await expect(page.locator('#title')).toHaveText('Bé Học Cờ');
  await expect(page.locator('.piece-card.done')).toHaveCount(COURSE.length);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('beHocCo')).chess);
  for (const l of COURSE) expect(saved[l.id].stars).toBe(l.levels.length);
});

test('Bàn cờ màn 1: sai thì gợi ý tăng dần, lần 3 nhấp nháy ô h1 (AC20)', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=board]');
  await expect(page.locator('#board img')).toHaveCount(0);
  await tap(page, 'a1');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
  await tap(page, 'h8');
  await expect(line(page)).toHaveAttribute('data-line', 'board.hint.1');
  await tap(page, 'a8');
  await expect(page.locator('#board .sq.flash')).toHaveAttribute('data-sq', 'h1');
  await tap(page, 'h1');
  await expect(line(page)).toHaveAttribute('data-line', 'board.done.1');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('Bàn cờ màn 2: chạm quân nghe tên (trắng / đen), 6 ô hình sáng dần, chạm ô trống thì Cú nhắc (AC20)', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=board]');
  await tap(page, 'h1');
  await page.click('.overlay [data-a=next]');
  await expect(page.locator('#board img')).toHaveCount(32);
  await tap(page, 'e4');
  await expect(line(page)).toHaveAttribute('data-line', 'board.tapPiece');
  await tap(page, 'g8');
  await expect(line(page)).toHaveAttribute('data-line', 'name.bN');
  await expect(page.locator('#hud .seen.on')).toHaveCount(1);
  await tap(page, 'b1');
  await expect(page.locator('#hud .seen.on')).toHaveCount(1);
  await tap(page, 'd1');
  await expect(line(page)).toHaveAttribute('data-line', 'name.wQ');
  await expect(page.locator('#hud .seen.on')).toHaveCount(2);
  await expect(page.locator('.overlay')).toHaveCount(0);
});

test('Xếp quân: đúng thứ tự Xe → Mã → Tượng → Hậu → Vua → Tốt; sai có gợi ý; xong ra đúng thế ban đầu (AC21)', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await page.click('.piece-card[data-id=setup]');
  await expect(page.locator('#board img[src*="/b"]')).toHaveCount(16);
  await expect(page.locator('#board img[src*="/w"]')).toHaveCount(0);
  await expect(page.locator('#board')).toHaveAttribute('data-group', 'R');
  await tap(page, 'b1'); // Mã chưa tới lượt
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
  await tap(page, 'd4');
  await expect(line(page)).toHaveAttribute('data-line', 'setup.hint.R');
  await tap(page, 'e5');
  await expect(page.locator('#board .sq.flash')).toHaveAttribute('data-sq', /a1|h1/);
  for (const s of ['a1', 'h1']) await tap(page, s);
  await expect(page.locator('#board')).toHaveAttribute('data-group', 'N');
  await expect(line(page)).toHaveAttribute('data-line', 'setup.ask.N');
  for (const s of ['g1', 'b1', 'f1', 'c1']) await tap(page, s);
  await tap(page, 'e1'); // Hậu phải ở d1, không phải e1
  await expect(page.locator('#board')).toHaveAttribute('data-group', 'Q');
  await tap(page, 'd1');
  await tap(page, 'e1');
  await expect(page.locator('#board')).toHaveAttribute('data-group', 'P');
  await tap(page, 'f2'); // một chạm xếp cả hàng Tốt
  await expect(page.locator('.overlay .win-card')).toBeVisible();
  const pos = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#board .sq')].filter((c) => c.querySelector('img'))
    .map((c) => [c.dataset.sq, c.querySelector('img').getAttribute('src').match(/([wb][KQRBNP]).svg/)[1]])));
  expect(Object.keys(pos)).toHaveLength(32);
  expect(pos).toMatchObject({ a1: 'wR', b1: 'wN', c1: 'wB', d1: 'wQ', e1: 'wK', f1: 'wB', g1: 'wN', h1: 'wR', e2: 'wP', d8: 'bQ', e8: 'bK' });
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
