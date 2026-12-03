// Báo bản mới (giống kid-english): đọc số phiên bản trong sw.js, so sánh, kiểm tra qua mạng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseSwVersion, isNewer, checkUpdate, notices } from '../../app/js/notices.js';

test('đọc số phiên bản trong sw.js thật của app', async () => {
  const sw = await readFile(new URL('../../app/sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.equal(parseSwVersion(sw), pkg.version);
  assert.equal(parseSwVersion('không có gì'), null);
  assert.equal(parseSwVersion(null), null);
});

test('so sánh phiên bản theo từng số (0.10.0 mới hơn 0.9.9)', () => {
  assert.equal(isNewer('0.10.0', '0.9.9'), true);
  assert.equal(isNewer('0.9.0', '0.9.0'), false);
  assert.equal(isNewer('0.9.0', '0.10.0'), false);
  assert.equal(isNewer('1.0', '0.99.99'), true);
  assert.equal(isNewer('0.9.1', '0.9'), true);
});

test('checkUpdate: có bản mới thì báo; cùng bản hoặc cũ hơn thì không; mất mạng thì giữ kết quả cũ', async () => {
  const fake = (text, ok = true) => async () => ({ ok, text: async () => text });
  assert.equal(await checkUpdate('0.9.0', fake("const VERSION = '0.10.0';")), '0.10.0');
  assert.equal(notices().update, '0.10.0');
  assert.equal(await checkUpdate('0.9.0', async () => { throw new Error('offline'); }), '0.10.0', 'mất mạng: giữ kết quả cũ');
  assert.equal(await checkUpdate('0.10.0', fake("const VERSION = '0.10.0';")), null);
  assert.equal(await checkUpdate('0.10.0', fake("const VERSION = '0.9.0';")), null);
  assert.equal(await checkUpdate('0.10.0', fake('', false)), null);
});
