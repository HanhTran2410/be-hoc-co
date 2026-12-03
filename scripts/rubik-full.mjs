// Chạy bộ test bộ giải Rubik ở mức ĐẦY ĐỦ (SPEC-rubik-tang 6.3: S1 2.000 bài mỗi bước, S2 500 khối × tư thế ngẫu nhiên).
// npm test (CI) chạy bản rút gọn cho nhanh; trước khi phát hành phần giải Rubik thì chạy: npm run test:rubik-full
import { spawnSync } from 'node:child_process';

const r = spawnSync(process.execPath, ['--test', 'tests/unit/rubik-solver.test.js'], {
  stdio: 'inherit', env: { ...process.env, RUBIK_FULL: '1' },
});
process.exit(r.status ?? 1);
