// Sinh hình mẫu cho từng trường hợp giải khối thật (SPEC-rubik-that 6.1): chạy quy trình của bé trên khối ngẫu nhiên
// (seed cố định), lấy lần gặp đầu tiên của mỗi trường hợp — khối ĐÃ đặt đúng tư thế đầu viên. Ghi ra app/js/rubik/rubik-case-samples.js.
// Chạy: node scripts/gen-case-samples.mjs
import { writeFileSync } from 'node:fs';
import { faceString } from '../app/js/rubik/rubik-model.js';
import { scrambledYellowUp } from '../app/js/rubik/rubik-solver.js';
import { REAL_STEPS, CASES, targets, prepare, recognize, runCase, stepDone, petals } from '../app/js/rubik/rubik-cases.js';

const seeded = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const rand = seeded(7);
const want = new Set(REAL_STEPS.flatMap((s) => CASES[s].map((k) => `${s}.${k.id}`)));
const found = {};
// Ưu tiên hình "dễ nhìn": bông hoa có sẵn 2 cánh, góc/cạnh: đã xong 2 viên.
const nice = (step, c) => (step === 'daisy' ? petals(c) === 2 : true);
for (let i = 0; i < 400 && Object.keys(found).length < want.size; i++) {
  let c = scrambledYellowUp(rand);
  for (const step of REAL_STEPS) {
    for (let g = 0; g < 16 && !stepDone(step, c); g++) {
      const t = targets(step, c)[0];
      c = prepare(step, c, t);
      for (let chain = 0; chain < 3; chain++) {
        const k = recognize(step, c, t);
        const id = `${step}.${k.id}`;
        if (!found[id] && (nice(step, c) || i > 200)) found[id] = { cube: faceString(c), target: t };
        c = runCase(k, c, t).cube;
        if (!k.next) break;
      }
    }
  }
}
const missing = [...want].filter((x) => !found[x]);
if (missing.length) { console.error('Thiếu mẫu:', missing.join(', ')); process.exit(1); }
const body = Object.entries(found).sort().map(([k, v]) => `  '${k}': { cube: '${v.cube}', target: ${JSON.stringify(v.target)} },`).join('\n');
writeFileSync('app/js/rubik/rubik-case-samples.js', `// Sinh tự động bởi scripts/gen-case-samples.mjs — đừng sửa tay.\n// Mỗi mẫu: khối đã đặt đúng tư thế đầu viên (vàng trên) + viên bé đang làm (target).\nexport const CASE_SAMPLES = {\n${body}\n};\n`);
console.log(`Đã ghi ${Object.keys(found).length} mẫu`);
