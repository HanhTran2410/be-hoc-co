// Kiểm tra đóng gói: phiên bản, danh sách cache offline, đường dẫn tương đối, file giọng đọc (SPEC mục 8 — AC18, AC19).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LINES, audioFile } from '../../app/js/content.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const app = path.join(root, 'app');
const read = (p) => readFile(path.join(root, p), 'utf8');

async function walk(dir, base = dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

// File trong app/ KHÔNG cần lưu offline.
const NOT_CACHED = (f) => f.startsWith('js/legacy/') || f === 'fonts/OFL.txt' || f === 'sw.js' || f === 'audio/CREDITS.md';

async function swAssets() {
  const sw = await read('app/sw.js');
  const block = sw.slice(sw.indexOf('const ASSETS = ['), sw.indexOf('];', sw.indexOf('const ASSETS = [')));
  return [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

test('số phiên bản khớp nhau ở app.js, sw.js, package.json', async () => {
  const pkg = JSON.parse(await read('package.json')).version;
  const appV = (await read('app/js/app.js')).match(/APP_VERSION = '([^']+)'/)[1];
  const swV = (await read('app/sw.js')).match(/const VERSION = '([^']+)'/)[1];
  assert.equal(appV, pkg);
  assert.equal(swV, pkg);
});

test('sw.js cache đủ mọi file của app và không có file không tồn tại', async () => {
  const files = (await walk(app)).filter((f) => !NOT_CACHED(f));
  const assets = (await swAssets()).filter((a) => a !== './');
  assert.deepEqual([...new Set(assets)].sort(), files.sort());
});

test('sw.js chỉ xoá cache có tiền tố be-hoc-co-', async () => {
  const sw = await read('app/sw.js');
  assert.match(sw, /const PREFIX = 'be-hoc-co-'/);
  assert.match(sw, /key\.startsWith\(PREFIX\) && key !== CACHE/);
});

test('mọi đường dẫn đều tương đối (chạy được dưới /be-hoc-co/)', async () => {
  const files = ['app/index.html', 'app/manifest.webmanifest', 'app/sw.js', 'app/css/app.css',
    ...(await walk(path.join(app, 'js'))).filter((f) => !f.startsWith('legacy/')).map((f) => `app/js/${f}`)];
  for (const f of files) {
    const text = await read(f);
    assert.doesNotMatch(text, /(src|href)="\/(?!\/)/, `${f}: có đường dẫn tuyệt đối`);
    assert.doesNotMatch(text, /url\(\/(?!\/)/, `${f}: CSS có url tuyệt đối`);
    assert.doesNotMatch(text, /['"`]\/(js|css|audio|pieces|icons|fonts)\//, `${f}: có đường dẫn bắt đầu bằng /`);
  }
});

test('không tải gì từ mạng ngoài (không CDN, không font Google, không tracking)', async () => {
  for (const f of ['app/index.html', 'app/css/app.css']) {
    assert.doesNotMatch(await read(f), /https?:\/\//, f);
  }
});

test('giọng đọc: mọi file trong audio/manifest.json đều tồn tại và đúng tên theo mã câu (AC18)', async () => {
  const manifest = JSON.parse(await read('app/audio/manifest.json'));
  for (const [id, file] of Object.entries(manifest)) {
    assert.ok(LINES[id], `manifest có mã lạ: ${id}`);
    assert.equal(`audio/${file}`, audioFile(id));
    await access(path.join(app, 'audio', file));
  }
  // Câu thoại nào cũng phải có MP3 (giọng dự phòng khi máy không có giọng tiếng Việt).
  // Thêm / sửa câu thoại thì chạy: python scripts/gen-audio.py --engine piper
  const missing = Object.keys(LINES).filter((id) => !manifest[id]);
  assert.deepEqual(missing, [], 'thiếu MP3 — chạy python scripts/gen-audio.py --engine piper');
});

test('service worker không lấy sw.js từ cache (để kiểm tra bản mới luôn thấy bản trên mạng)', async () => {
  const sw = await read('app/sw.js');
  assert.match(sw, /if \(url\.pathname\.endsWith\('\/sw\.js'\)\) return;/);
  assert.match(sw, /self\.addEventListener\('message'/);
  assert.doesNotMatch(sw.slice(sw.indexOf("addEventListener('install'"), sw.indexOf("addEventListener('message'")), /skipWaiting\(\)/, 'cài xong thì chờ, không tự nhận quyền');
});
