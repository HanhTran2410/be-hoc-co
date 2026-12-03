// Bài Rubik R1–R3 (SPEC-rubik mục 4 — RA01–RA04, RA08, RA09, RA11).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const line = (page) => page.locator('#bubble');
const wrap = (page) => page.locator('#board');
const OPP = { W: 'Y', Y: 'W', G: 'B', B: 'G', R: 'O', O: 'R' };

async function openRubik(page, id, n = 1) {
  await page.goto('./');
  await page.click('#start');
  await page.click('.home-tab[data-tab=rubik]');
  await page.click(`.piece-card[data-id=${id}]`);
  await expect(page.locator('#title')).toContainText(`Màn ${n === 1 ? 1 : 1}/`);
  if (n === 2) { // vào màn 2 qua bảng thắng màn thì lâu; đi thẳng bằng điều hướng trong app
    await page.evaluate((lid) => {
      const s = JSON.parse(localStorage.getItem('beHocCo'));
      s.chess[lid] = { levelsDone: [true, false], stars: 1 };
      localStorage.setItem('beHocCo', JSON.stringify(s));
    }, id);
    await page.reload();
    await page.click('#start');
    await page.click(`.piece-card[data-id=${id}]`);
    await expect(page.locator('#title')).toContainText('Màn 2/2');
  }
  await expect(wrap(page)).toHaveAttribute('data-level-state', 'playing');
}
/** Chạm một ô (bỏ qua việc ô có đang quay mặt về phía bé hay không — logic chấm điểm theo khối). */
const tapSticker = (page, sel) => page.locator(`#board i.rk-st${sel}`).first().dispatchEvent('click');

test('trang chủ: chuyển tab ♟ Cờ vua / 🧊 Rubik, tab được nhớ khi mở lại app (RA01)', async ({ page }) => {
  await page.goto('./');
  await page.click('#start');
  await expect(page.locator('.home-tab[data-tab=chess]')).toHaveClass(/on/);
  await page.click('.home-tab[data-tab=rubik]');
  await expect(page.locator('.piece-card')).toHaveCount(10);
  await expect(page.locator('.play-card')).toHaveCount(0);
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.chooseLesson');
  await page.reload();
  await page.click('#start');
  await expect(page.locator('.home-tab[data-tab=rubik]')).toHaveClass(/on/);
  await page.click('.home-tab[data-tab=chess]');
  await expect(page.locator('.piece-card[data-id=rook]')).toBeVisible();
  await expect(page.locator('.play-card')).toHaveCount(1);
});

test('R1 màn 1: nút xoay đổi hướng nhìn nhưng không đổi khối; chạm mặt nghe tên màu; đủ 6 màu thì qua màn (RA02, M8)', async ({ page }) => {
  await openRubik(page, 'rubik-colors');
  const cube0 = await page.locator('.rk-stage').getAttribute('data-cube');
  await page.click('.rk-arrow[data-dir=left]');
  await expect(page.locator('.rk-stage')).not.toHaveAttribute('data-view', '1,0,0,0,1,0,0,0,1');
  expect(await page.locator('.rk-stage').getAttribute('data-cube')).toBe(cube0);
  await page.waitForTimeout(600); // đang xoay thì chạm bị bỏ qua (RA09) — chờ xoay xong
  for (const [i, c] of ['W', 'G', 'R', 'Y', 'B', 'O'].entries()) {
    await tapSticker(page, `[data-color=${c}]`);
    await expect(page.locator('#hud .rk-sw.on')).toHaveCount(i + 1);
    if (i < 5) await expect(line(page)).toHaveAttribute('data-line', `rubik.color.${c}`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R1 màn 2: tìm màu Cú gọi; mặt bị khuất + chạm sai 2 lần → Cú nhắc và nút xoay đúng hướng nhấp nháy (RA02)', async ({ page }) => {
  await openRubik(page, 'rubik-colors', 2);
  for (let k = 0; k < 6; k++) {
    const target = await page.locator('#hud .rk-target .rk-sw').getAttribute('data-color');
    await expect(line(page)).toHaveAttribute('data-line', new RegExp(`rubik\\.find\\.${target}|rubik\\.colors\\.2`));
    if (k === 0 && ['Y', 'B', 'O'].includes(target)) {
      // Mặt đang ở phía sau (hướng nhìn ban đầu chỉ thấy trắng, xanh lá, đỏ)
      const wrongC = ['W', 'G', 'R'][0];
      await tapSticker(page, `[data-color=${wrongC}]`);
      await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
      await tapSticker(page, `[data-color=${wrongC}]`);
      await expect(line(page)).toHaveAttribute('data-line', 'rubik.hidden');
      await expect(page.locator('.rk-arrow.flash')).toHaveCount(1);
    }
    await tapSticker(page, `[data-color=${target}]`);
    if (k < 5) await expect(page.locator('#hud .rk-target b')).toHaveText(`${k + 2}/6`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R2 màn 1: hình hai mặt đối diện nối mũi tên; Cú lật khối; chạm đúng bạn đối diện 3 lần (RA03)', async ({ page }) => {
  await openRubik(page, 'rubik-opposite');
  for (const [a, b] of [['W', 'Y'], ['G', 'B'], ['R', 'O']]) {
    await expect(page.locator(`#hud .rk-pair .rk-sw[data-color=${a}]`)).toBeVisible();
    await expect(page.locator(`#hud .rk-pair .rk-sw[data-color=${b}]`)).toBeVisible();
    await expect(line(page)).toHaveAttribute('data-line', `rubik.pair.${a}${b}`);
    await expect(wrap(page)).toHaveAttribute('data-level-state', 'playing', { timeout: 5000 });
    if (a === 'W') { // chạm sai trước
      await tapSticker(page, '[data-color=G]');
      await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
    }
    await tapSticker(page, `[data-color=${b}]`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R2 màn 2: đố 6 câu, chỉ chấp nhận đúng màu đối diện; trong 3 lựa chọn không có chính màu được hỏi (RA03)', async ({ page }) => {
  await openRubik(page, 'rubik-opposite', 2);
  for (let k = 0; k < 6; k++) {
    await expect(page.locator('#hud .rk-count')).toHaveText(`${k + 1}/6`);
    const x = await page.locator('#hud .rk-ask .rk-sw').getAttribute('data-color');
    const choices = await page.locator('#hud .rk-choice').evaluateAll((els) => els.map((e) => e.dataset.pick));
    expect(choices).toHaveLength(3);
    expect(choices).toContain(OPP[x]);
    expect(choices).not.toContain(x);
    if (k === 0) {
      const wrongC = choices.find((c) => c !== OPP[x]);
      await page.click(`#hud .rk-choice[data-pick=${wrongC}]`);
      await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
    }
    await page.click(`#hud .rk-choice[data-pick=${OPP[x]}]`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 5000 });
});

test('R3 màn 1: Cú xáo khối (ô giữa không đổi), không có nút xoay khối; chỉ ô giữa được tính đúng (RA04)', async ({ page }) => {
  await openRubik(page, 'rubik-centers');
  await expect(page.locator('.rk-wrap')).toHaveClass(/no-view/);
  await expect(line(page)).toHaveAttribute('data-line', /rubik\.(centers\.rule|tapCenter\.F)/, { timeout: 8000 });
  await expect(wrap(page)).toHaveAttribute('data-level-state', 'playing');
  const cube = await page.locator('.rk-stage').getAttribute('data-cube');
  expect(cube).not.toBe('WWWWWWWWW GGGGGGGGG RRRRRRRRR YYYYYYYYY BBBBBBBBB OOOOOOOOO');
  expect(cube.split(' ').map((f) => f[4]).join('')).toBe('WGRYBO');
  await tapSticker(page, '[data-face=F][data-index="0"]');
  await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
  for (const f of ['F', 'U', 'R']) await tapSticker(page, `[data-face=${f}][data-index="4"]`);
  await expect(page.locator('.overlay .win-card')).toBeVisible();
});

test('R3 màn 2: "Mặt này màu gì?" đúng theo ô giữa khi khối rối; 4 mặt, mặt có viền sáng (RA04)', async ({ page }) => {
  await openRubik(page, 'rubik-centers', 2);
  for (let k = 0; k < 4; k++) {
    await expect(page.locator('#hud .rk-count')).toHaveText(`${k + 1}/4`, { timeout: 5000 });
    await expect(wrap(page)).toHaveAttribute('data-level-state', 'playing');
    const face = await page.locator('#board i.rk-st.hl').first().getAttribute('data-face');
    const center = await page.locator(`#board i.rk-st[data-face=${face}][data-index="4"]`).getAttribute('data-color');
    if (k === 0) {
      const wrongC = ['W', 'Y', 'G', 'B', 'R', 'O'].find((c) => c !== center);
      await page.click(`#hud .rk-choice[data-pick=${wrongC}]`);
      await expect(line(page)).toHaveAttribute('data-line', 'common.tryOther');
    }
    await page.click(`#hud .rk-choice[data-pick=${center}]`);
  }
  await expect(page.locator('.overlay .win-card')).toBeVisible({ timeout: 5000 });
});

test('chạm loạn vào nút xoay khối: không quay chồng, khối không đổi, không kẹt (RA09)', async ({ page }) => {
  await openRubik(page, 'rubik-colors');
  const cube0 = await page.locator('.rk-stage').getAttribute('data-cube');
  await page.evaluate(() => { for (let i = 0; i < 10; i++) document.querySelector('.rk-arrow[data-dir=left]').click(); });
  await page.waitForTimeout(800);
  // Chỉ một lần xoay được nhận (các lần bấm khi đang xoay bị bỏ qua)
  await expect(page.locator('.rk-stage')).toHaveAttribute('data-view', '0,0,-1,0,1,0,1,0,0');
  expect(await page.locator('.rk-stage').getAttribute('data-cube')).toBe(cube0);
  await page.click('.rk-arrow[data-dir=right]');
  await expect(page.locator('.rk-stage')).toHaveAttribute('data-view', '1,0,0,0,1,0,0,0,1');
});

test('thoát bài giữa chừng rồi vào lại: sao các màn đã xong vẫn còn (RA11)', async ({ page }) => {
  await openRubik(page, 'rubik-colors');
  for (const c of ['W', 'G', 'R', 'Y', 'B', 'O']) await tapSticker(page, `[data-color=${c}]`);
  await page.click('.overlay [data-a=next]');
  await expect(page.locator('#title')).toContainText('Màn 2/2');
  await page.click('#btn-home');
  await expect(page.locator('.piece-card[data-id=rubik-colors] .s.on')).toHaveCount(1);
});

for (const [label, width, height, min] of [['iPad ngang', 1133, 744, 64], ['iPad dọc', 744, 1133, 64], ['điện thoại', 375, 667, 52]]) {
  test(`bố cục khối Rubik ${label}: khung vuông, nằm trong màn hình, nút ≥ ${min}px (RA08)`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openRubik(page, 'rubik-colors');
    const b = await wrap(page).boundingBox();
    expect(Math.abs(b.width - b.height)).toBeLessThan(1);
    expect(b.y + b.height).toBeLessThanOrEqual(height + 0.5);
    expect(b.x + b.width).toBeLessThanOrEqual(width + 0.5);
    for (const d of ['up', 'down', 'left', 'right']) {
      const r = await page.locator(`.rk-arrow[data-dir=${d}]`).boundingBox();
      expect(Math.min(r.width, r.height)).toBeGreaterThanOrEqual(min);
      expect(r.y + r.height).toBeLessThanOrEqual(height + 0.5);
    }
  });
}
