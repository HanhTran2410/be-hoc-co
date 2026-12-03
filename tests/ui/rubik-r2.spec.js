// Bài Rubik R4 (tô mặt) và R5 (xoay tầng) — SPEC-rubik mục 4 (RA05, RA06).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const SOLVED = 'WWWWWWWWW GGGGGGGGG RRRRRRRRR YYYYYYYYY BBBBBBBBB OOOOOOOOO';
const line = (page) => page.locator('#bubble');
const wrap = (page) => page.locator('#board');
const cubeKey = (page) => page.locator('.rk-stage').first().getAttribute('data-cube');
const turn = (page, m) => page.click(`.rk-turn[data-move="${m}"]`);
const settled = (page) => expect(wrap(page)).toHaveAttribute('data-level-state', 'playing', { timeout: 8000 });

/** Mở bài `id` ở màn `levelIdx` (0 = màn 1) bằng cách đánh dấu các màn trước đã xong. */
async function openAt(page, id, levelIdx) {
  await page.goto('./');
  await page.evaluate(([lid, n]) => {
    const total = { 'rubik-paint': 6, 'rubik-turns': 5 }[lid];
    const levelsDone = Array.from({ length: total }, (_, i) => i < n);
    localStorage.setItem('beHocCo', JSON.stringify({
      version: 1, chess: n ? { [lid]: { levelsDone, stars: n } } : {}, settings: { sound: true, tab: 'rubik' },
    }));
  }, [id, levelIdx]);
  await page.reload();
  await page.click('#start');
  await page.click(`.piece-card[data-id=${id}]`);
  await expect(page.locator('#title')).toContainText(`Màn ${levelIdx + 1}/`);
}

test('R4: chưa chọn màu thì Cú nhắc (không âm báo lỗi); tô lại thoải mái; gợi ý nhấp nháy 1 ô khác mẫu; đúng 9 ô thì thắng màn', async ({ page }) => {
  await openAt(page, 'rubik-paint', 0);
  await page.click('.work .rk-cell[data-i="0"]');
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.pickColor');
  await page.click('#hud [data-pick=G]');
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.color.G');
  await page.click('.work .rk-cell[data-i="0"]');
  await expect(page.locator('.work .rk-cell[data-i="0"]')).toHaveAttribute('data-color', 'G');
  await page.click('#hint');
  await expect(page.locator('.work .rk-cell.flash')).toHaveCount(1);
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.cellIs.R');
  await page.click('#hud [data-pick=R]');
  for (let i = 0; i < 9; i++) await page.click(`.work .rk-cell[data-i="${i}"]`);
  await expect(page.locator('.work .rk-cell[data-i="0"]')).toHaveAttribute('data-color', 'R');
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R4 màn 6 (thử thách): Chơi lại xoá cả mặt; tô đúng mẫu thì thắng', async ({ page }) => {
  await openAt(page, 'rubik-paint', 5);
  await page.click('#hud [data-pick=Y]');
  await page.click('.work .rk-cell[data-i="0"]');
  await page.click('#restart');
  await expect(page.locator('.work .rk-cell.empty')).toHaveCount(9);
  for (const [i, c] of [...'YOGRWBGOY'].entries()) {
    await page.click(`#hud [data-pick=${c}]`);
    await page.click(`.work .rk-cell[data-i="${i}"]`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R5 màn 1: không có nút xoay khối; mũi tên xoay đúng tầng, đúng chiều; thử đủ 4 kiểu thì thắng', async ({ page }) => {
  await openAt(page, 'rubik-turns', 0);
  await expect(page.locator('.rk-arrow').first()).toBeHidden();
  await turn(page, 'U');
  await settled(page);
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.move.U');
  // Sau "Tầng trên quay sang trái": hàng trên mặt trước thành đỏ (SPEC-rubik 3.3, M9)
  expect((await cubeKey(page)).split(' ')[1].slice(0, 3)).toBe('RRR');
  for (const m of ["U'", 'R']) { await turn(page, m); await settled(page); }
  await turn(page, "R'"); // nước thứ 4: thắng màn
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R5 màn 2: Cú xoay 1 nước; xoay sai không bị phạt; Lùi một nước trả đúng trạng thái; theo gợi ý đưa về như cũ 3 lần', async ({ page }) => {
  await openAt(page, 'rubik-turns', 1);
  for (let round = 1; round <= 3; round++) {
    await expect(wrap(page)).toHaveAttribute('data-round', String(round), { timeout: 10000 });
    await settled(page);
    const scrambled = await cubeKey(page);
    if (round === 1) {
      // Gợi ý cho biết nước đúng; cố tình xoay một nước KHÁC rồi lùi lại.
      await page.click('#hint');
      const right = await page.locator('.rk-turn.flash').getAttribute('data-move');
      const wrongM = ['U', "U'", 'R', "R'"].find((m) => m !== right);
      await turn(page, wrongM);
      await settled(page);
      await expect(page.locator('#hud .rk-undo')).toBeEnabled();
      await page.click('#hud [data-pick=undo]');
      await settled(page);
      expect(await cubeKey(page)).toBe(scrambled);
    }
    await page.click('#hint');
    await turn(page, await page.locator('.rk-turn.flash').getAttribute('data-move'));
    if (round < 3) await expect(line(page)).toHaveAttribute('data-line', /rubik\.(fewest|solved)/);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 5000 });
});

test('R5 màn 4: hình mẫu nhỏ; chọn sai thì Cú xoay lại; chọn đúng thì sang hình sau; đủ 4 hình', async ({ page }) => {
  await openAt(page, 'rubik-turns', 3);
  for (let k = 0; k < 4; k++) {
    await settled(page);
    await expect(page.locator('#hud .rk-count')).toHaveText(`${k + 1}/4`);
    const target = await wrap(page).getAttribute('data-target');
    expect(await page.locator('#hud .rk-mini').getAttribute('data-cube')).not.toBe(SOLVED);
    if (k === 0) {
      const wrongM = ['U', "U'", 'R', "R'"].find((m) => m !== target);
      await turn(page, wrongM);
      await expect(line(page)).toHaveAttribute('data-line', 'rubik.notLikePic');
      await settled(page);
      expect(await cubeKey(page)).toBe(SOLVED);
    }
    await turn(page, target);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 5000 });
});

test('R5 màn 5 (thử thách 3 nước): xoay sai không tự nhấp nháy mũi tên; Chơi lại về đúng khối Cú vừa xáo', async ({ page }) => {
  await openAt(page, 'rubik-turns', 4);
  await expect(wrap(page)).toHaveAttribute('data-round', '1', { timeout: 12000 });
  await settled(page);
  const scrambled = await cubeKey(page);
  for (let i = 0; i < 3; i++) { await turn(page, 'U'); await settled(page); }
  await expect(page.locator('.rk-turn.flash')).toHaveCount(0);
  await page.click('#restart');
  expect(await cubeKey(page)).toBe(scrambled);
  await expect(page.locator('#hud .rk-undo')).toBeDisabled();
});

test('R5: chạm loạn mũi tên xoay tầng — chỉ nhận một nước mỗi lần, khối không hỏng (RA09)', async ({ page }) => {
  await openAt(page, 'rubik-turns', 0);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.querySelector('.rk-turn[data-move="R"]').click(); });
  await settled(page);
  const f = (await cubeKey(page)).split(' ');
  // Đúng một nước R: cột phải mặt trên là xanh lá
  expect([f[0][2], f[0][5], f[0][8]].join('')).toBe('GGG');
  expect(f.map((x) => x[4]).join('')).toBe('WGRYBO');
});
