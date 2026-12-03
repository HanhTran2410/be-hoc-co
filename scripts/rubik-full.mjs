// Chạy bộ test bộ giải Rubik ở mức ĐẦY ĐỦ (SPEC-rubik-tang 6.3: S1 2.000 bài mỗi bước, S2 500 khối × tư thế ngẫu nhiên;
// SPEC-rubik-that 6.3: C2b 2.000 khối, C2a vét hết 62.208 trạng thái tầng trên).
// npm test (CI) chạy bản rút gọn cho nhanh; trước khi phát hành phần giải Rubik thì chạy: npm run test:rubik-full
import { spawnSync } from 'node:child_process';

const r = spawnSync(process.execPath, ['--test', 'tests/unit/rubik-solver.test.js', 'tests/unit/rubik-cases.test.js'], {
  stdio: 'inherit', env: { ...process.env, RUBIK_FULL: '1' },
});
process.exit(r.status ?? 1);
