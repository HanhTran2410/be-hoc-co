// Giải khối thật + bài "Giải Rubik là gì?" (SPEC-rubik-that mục 5, 8; KA01–KA03, KA08).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const wrap = (page) => page.locator('#board');
const line = (page) => page.locator('#bubble');
const TOTAL = { 'rubik-what': 4, 'rubik-real1': 4, 'rubik-real2': 1, 'rubik-real3': 4 };
const idle = (page) => expect(wrap(page)).toHaveAttribute('data-level-state', 'playing', { timeout: 20000 });

async function openAt(page, id, levelIdx) {
  await page.goto('./');
  await page.evaluate(([lid, n, total]) => {
    const levelsDone = Array.from({ length: total }, (_, i) => i < n);
    localStorage.setItem('beHocCo', JSON.stringify({
      version: 1, chess: n ? { [lid]: { levelsDone, stars: n } } : {}, settings: { sound: true, tab: 'rubik' },
    }));
  }, [id, levelIdx, TOTAL[id]]);
  await page.reload();
  await page.click('#start');
  await page.click(`.piece-card[data-id=${id}]`);
  await expect(page.locator('#title')).toContainText(`Màn ${levelIdx + 1}/${TOTAL[id]}`);
}
async function done(page) { await idle(page); await page.click('[data-act=done]'); }

test('KA01: trang chủ Rubik có "Giải Rubik là gì?", "Tầng 1 khối thật" trước các thẻ "Luyện tầng"', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => localStorage.setItem('beHocCo', JSON.stringify({ version: 1, chess: {}, settings: { sound: true, tab: 'rubik' } })));
  await page.reload();
  await page.click('#start');
  const ids = await page.locator('.piece-card').evaluateAll((els) => els.map((e) => e.dataset.id));
  expect(ids.indexOf('rubik-what')).toBeLessThan(ids.indexOf('rubik-real1'));
  expect(ids.indexOf('rubik-real1')).toBeLessThan(ids.indexOf('rubik-t1'));
  await expect(page.locator('.piece-card[data-id=rubik-t1] .name')).toHaveText('Luyện tầng 1');
});

test('Giải Rubik là gì?: xem Cú giải; 3 tầng; tập cầm; tập làm theo thẻ với khối thật — mỗi màn qua được', async ({ page }) => {
  await openAt(page, 'rubik-what', 0);
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 30000 });
  const solvedKey = await page.locator('.rk-stage').first().getAttribute('data-cube');
  for (const f of solvedKey.split(' ')) expect(new Set(f).size).toBe(1);

  await openAt(page, 'rubik-what', 1);
  for (let i = 0; i < 3; i++) {
    await expect(page.locator('.rk-steps .rk-ask')).toHaveText(`Tầng ${i + 1} / 3`);
    if (i < 2) expect(await page.locator('.rk-st.masked').count()).toBeGreaterThan(0);
    await page.click('[data-act=nextLayer]');
  }
  await expect(page.locator('.win-card')).toBeVisible();

  await openAt(page, 'rubik-what', 2);
  await idle(page);
  await page.click('[data-act=held]');
  await expect(page.locator('.win-card')).toBeVisible();

  await openAt(page, 'rubik-what', 3);
  await expect(wrap(page)).toHaveAttribute('data-state', 'do');
  await expect(page.locator('.rk-card.until')).toHaveCount(1);
  for (let i = 0; i < 7; i++) await done(page);
  await expect(page.locator('.win-card')).toBeVisible();
});

test('KA02/KA03: góc trắng — đặt khối → chọn 1 trong 4 hình (chỉ tô ô cần nhìn) → 12 thẻ, Xong / Lùi thẻ / Xem lại → hỏi lại', async ({ page }) => {
  await openAt(page, 'rubik-real1', 3);
  await expect(wrap(page)).toHaveAttribute('data-state', 'prep');
  await expect(line(page)).toHaveAttribute('data-line', /rubik\.real1\.4|rubik\.real\.prep\.layer1/);
  await page.click('[data-act=prepped]');
  await expect(wrap(page)).toHaveAttribute('data-state', 'choose');
  await expect(page.locator('.rk-case')).toHaveCount(4);
  expect(await page.locator('.rk-case .rk-st.masked').count()).toBeGreaterThan(20);
  await page.click('.rk-case[data-case=B]');
  await expect(wrap(page)).toHaveAttribute('data-state', 'do');
  await expect(page.locator('.rk-strip .rk-card')).toHaveCount(12); // Phải – Trên × 3
  await expect(page.locator('.rk-grp-name')).toHaveText('Phải – Trên × 3');
  await done(page);
  await expect(wrap(page)).toHaveAttribute('data-card', '1');
  await expect(page.locator('.rk-card.ok')).toHaveCount(1);
  // Lùi thẻ: nhắc xoay ngược khối thật
  await idle(page);
  await page.click('[data-act=back]');
  await expect(wrap(page)).toHaveAttribute('data-card', '0');
  await expect(line(page)).toHaveAttribute('data-line', /rubik\.real\.undo|rubik\.move\./);
  // Xem lại: phát lại, không nhảy thẻ
  await page.click('[data-act=replay]');
  await idle(page);
  await expect(wrap(page)).toHaveAttribute('data-card', '0');
  for (let i = 0; i < 12; i++) await done(page);
  await expect(wrap(page)).toHaveAttribute('data-state', 'check');
  // Được rồi → làm viên tiếp (đặt khối lại)
  await page.click('[data-act=ok]');
  await expect(wrap(page)).toHaveAttribute('data-state', 'prep', { timeout: 10000 });
  // Chưa được 2 lần → nhờ bố mẹ
  await page.click('[data-act=prepped]');
  await page.click('.rk-case[data-case=A]');
  for (let i = 0; i < 4; i++) await done(page);
  await expect(wrap(page)).toHaveAttribute('data-state', 'check');
  await page.click('[data-act=notyet]');
  await expect(line(page)).toHaveAttribute('data-line', 'rubik.real.retry');
  await expect(wrap(page)).toHaveAttribute('data-state', 'prep', { timeout: 10000 });
  await page.click('[data-act=prepped]');
  await page.click('.rk-case[data-case=A]');
  for (let i = 0; i < 4; i++) await done(page);
  await page.click('[data-act=notyet]');
  await expect(page.locator('.rk-tips')).toBeVisible();
  await page.click('[data-act=again]');
  await expect(wrap(page)).toHaveAttribute('data-state', 'choose');
  await page.click('.rk-case[data-case=A]');
  for (let i = 0; i < 4; i++) await done(page);
  await page.click('[data-act=stepdone]');
  await expect(page.locator('.win-card')).toBeVisible();
});

test('Bông hoa màn 1 chỉ có 2 hình dễ (A, B), làm 2 cánh là qua màn; màn 2: hình C làm xong tự nối sang A', async ({ page }) => {
  await openAt(page, 'rubik-real1', 0);
  for (let n = 0; n < 2; n++) {
    await expect(wrap(page)).toHaveAttribute('data-state', 'prep', { timeout: 10000 });
    await page.click('[data-act=prepped]');
    await expect(page.locator('.rk-case')).toHaveCount(2);
    await page.click(`.rk-case[data-case=${n ? 'B' : 'A'}]`);
    const cards = await page.locator('.rk-strip .rk-card').count();
    for (let i = 0; i < cards; i++) await done(page);
    await page.click('[data-act=ok]');
  }
  await expect(page.locator('.win-card')).toBeVisible();

  await openAt(page, 'rubik-real1', 1);
  await page.click('[data-act=prepped]');
  await expect(page.locator('.rk-case')).toHaveCount(5);
  await page.click('.rk-case[data-case=C]');
  await expect(page.locator('.rk-strip .rk-card')).toHaveCount(1); // F
  await done(page);
  await expect(wrap(page)).toHaveAttribute('data-case', 'A');
  await expect(wrap(page)).toHaveAttribute('data-state', 'do');
});

test('Tầng 2 khối thật: 3 hình (sang phải / sang trái / kẹt), Cạnh sang phải 8 thẻ, "Đủ tầng giữa" thì qua màn', async ({ page }) => {
  await openAt(page, 'rubik-real2', 0);
  await page.click('[data-act=prepped]');
  await expect(page.locator('.rk-case')).toHaveCount(3);
  await page.click('.rk-case[data-case=A]');
  await expect(page.locator('.rk-grp-name')).toHaveText('Cạnh sang phải');
  await expect(page.locator('.rk-strip .rk-card')).toHaveCount(8);
  for (let i = 0; i < 8; i++) await done(page);
  await expect(wrap(page)).toHaveAttribute('data-state', 'check');
  await page.click('[data-act=stepdone]');
  await expect(page.locator('.win-card')).toBeVisible();
});

test('Tầng 3 khối thật: hình nhìn từ trên + ô "xong bước"; làm xong thì nhìn lại hình; chạm ô mục tiêu là qua màn', async ({ page }) => {
  await openAt(page, 'rubik-real3', 1); // Mặt vàng
  await expect(wrap(page)).toHaveAttribute('data-state', 'choose'); // tầng 3 không có bước đặt khối đầu viên
  await expect(page.locator('.rk-case[data-case]')).toHaveCount(3);
  await expect(page.locator('.rk-case svg.rk-top')).toHaveCount(4);
  await page.click('.rk-case[data-case=A]');
  await expect(page.locator('.rk-topmini svg.rk-top')).toBeVisible();
  await expect(page.locator('.rk-card.until')).toHaveCount(1); // xoay tầng trên đến khi con cá ở trước-trái
  const n = await page.locator('.rk-strip .rk-card').count();
  expect(n).toBe(9); // 1 thẻ đặt khối + Bài Mặt Trời 8 lần bấm
  for (let i = 0; i < n; i++) await done(page);
  await expect(wrap(page)).toHaveAttribute('data-state', 'check');
  await page.click('[data-act=again]');
  await expect(wrap(page)).toHaveAttribute('data-state', 'choose');
  await page.click('.rk-case.goal');
  await expect(page.locator('.win-card')).toBeVisible();

  await openAt(page, 'rubik-real3', 3); // Đổi cạnh: có bước khớp góc đầu tiên
  await expect(wrap(page)).toHaveAttribute('data-state', 'prep');
  await page.click('[data-act=prepped]');
  await expect(page.locator('.rk-case[data-case]')).toHaveCount(2);
  await page.click('.rk-case[data-case=A]');
  await expect(page.locator('.rk-grp-name').last()).toHaveText('Bài đổi cạnh');
});
