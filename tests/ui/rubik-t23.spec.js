// Bài Rubik T2 Tầng 2, T3 Tầng 3 — giải từng tầng (SPEC-rubik-tang mục 4; TA01–TA04 mốc T-4).
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; });
  const click = page.click.bind(page);
  page.click = async (sel, opts) => { await page.waitForSelector('body[data-ready=true]'); return click(sel, opts); };
});

const wrap = (page) => page.locator('#board');
const TOTAL = { 'rubik-t2': 4, 'rubik-t3': 12 };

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

async function followToWin(page) {
  for (let i = 0; i < 500; i++) {
    await expect(wrap(page)).toHaveAttribute('data-level-state', /playing|won/, { timeout: 30000 });
    if (await wrap(page).getAttribute('data-level-state') === 'won') break;
    const m = await wrap(page).getAttribute('data-next');
    await page.click(`.rk-turn[data-move="${m}"]`);
  }
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 10000 });
}

test('T2: xem "Cạnh sang phải" rồi "Cạnh sang trái" — dải thẻ có đúng tên bài, xem hết thì qua màn', async ({ page }) => {
  await openAt(page, 'rubik-t2', 0);
  await expect(page.locator('.rk-grp.alg .rk-grp-name')).toHaveText('Cạnh sang phải', { timeout: 30000 });
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 40000 });
  await openAt(page, 'rubik-t2', 1);
  await expect(page.locator('.rk-grp.alg .rk-grp-name')).toHaveText('Cạnh sang trái', { timeout: 30000 });
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 40000 });
});

test('T2: làm theo thẻ đưa cạnh xuống tầng giữa, đủ 2 bài thì qua màn', async ({ page }) => {
  await openAt(page, 'rubik-t2', 2);
  await expect(page.locator('.rk-turn')).toHaveCount(10);
  await followToWin(page);
});

for (const [i, goal, name] of [[1, 'ycross', 'Bài Trước'], [4, 'yface', 'Bài Mặt Trời'], [7, 'ycorners', 'Bài đổi góc'], [10, 'solved', 'Bài đổi cạnh']]) {
  test(`T3 màn ${i + 1}: làm theo thẻ bước "${goal}" — có thẻ ${name}, đủ 2 bài thì qua màn`, async ({ page }) => {
    await openAt(page, 'rubik-t3', i);
    await expect(wrap(page)).toHaveAttribute('data-level-state', 'playing', { timeout: 30000 });
    // Lượt đầu có thể chỉ là xoay tầng trên cho khớp (bước cuối); còn lại phải có tên bài
    if (goal !== 'solved' && goal !== 'ycorners') await expect(page.locator('.rk-grp.alg .rk-grp-name').first()).toContainText(name);
    await followToWin(page);
  });
}

test('T3: xem Cú làm bước đổi chỗ cạnh vàng tới khi khối về như cũ', async ({ page }) => {
  await openAt(page, 'rubik-t3', 9);
  await expect(page.locator('.win-card')).toBeVisible({ timeout: 60000 });
  const key = await page.locator('.rk-stage').first().getAttribute('data-cube');
  // Khối đã giải: mỗi mặt một màu
  for (const f of key.split(' ')) expect(new Set(f).size).toBe(1);
});
