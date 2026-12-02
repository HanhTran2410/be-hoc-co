// Test giao diện trên Chromium, kích thước máy tính bảng (SPEC mục 8). App chạy dưới thư mục con /be-hoc-co/ như GitHub Pages.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/ui',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4175/be-hoc-co/',
    viewport: { width: 1133, height: 744 },
    hasTouch: true,
    contextOptions: { reducedMotion: 'reduce' },
    launchOptions: { args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node scripts/serve.mjs 4175',
    url: 'http://localhost:4175/be-hoc-co/',
    reuseExistingServer: true,
  },
});
