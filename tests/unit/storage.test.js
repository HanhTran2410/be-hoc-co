// Lưu tiến độ (SPEC mục 8 — AC07, AC13).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, migrate, KEY } from '../../app/js/storage.js';

const mem = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), map: m };
};

test('máy mới: mặc định bật tiếng, chưa có sao', () => {
  const s = createStore(mem());
  assert.equal(s.sound, true);
  assert.equal(s.stars('rook'), 0);
});

test('xong màn: lưu lại, đọc lại được sau khi mở lại app', () => {
  const m = mem();
  const s = createStore(m);
  assert.equal(s.complete('rook', 0, 4), true);
  const again = createStore(m);
  assert.equal(again.isDone('rook', 0), true);
  assert.equal(again.stars('rook'), 1);
  assert.deepEqual(JSON.parse(m.map.get(KEY)).chess.rook.levelsDone, [true, false, false, false]);
});

test('mỗi màn chỉ ghi nhận một lần', () => {
  const s = createStore(mem());
  assert.equal(s.complete('rook', 2, 4), true);
  assert.equal(s.complete('rook', 2, 4), false);
  assert.equal(s.stars('rook'), 1);
});

test('dữ liệu hỏng / lạ → về mặc định, không ném lỗi', () => {
  for (const bad of ['{not json', '[]', '"x"', '{"version":99,"chess":{}}', '{"version":1,"chess":{"rook":5}}']) {
    const s = createStore(mem({ [KEY]: bad }));
    assert.equal(s.stars('rook'), 0, bad);
    assert.equal(s.sound, true);
  }
});

test('migrate: chỉ giữ giá trị đúng kiểu, tự tính lại số sao', () => {
  const d = migrate({ version: 1, chess: { rook: { levelsDone: [true, 'x', true], stars: 99 } }, settings: { sound: false } });
  assert.deepEqual(d.chess.rook, { levelsDone: [true, false, true], stars: 2 });
  assert.equal(d.settings.sound, false);
});

test('không ghi được (ẩn danh / đầy bộ nhớ): vẫn chơi được, canSave = false', () => {
  const s = createStore({ getItem: () => null, setItem: () => { throw new Error('QuotaExceeded'); } });
  assert.equal(s.complete('rook', 0, 4), true);
  assert.equal(s.isDone('rook', 0), true, 'trong phiên vẫn nhớ');
  assert.equal(s.canSave, false);
});

test('đọc lỗi (trình duyệt chặn localStorage): vẫn chạy', () => {
  const s = createStore({ getItem: () => { throw new Error('SecurityError'); }, setItem: () => { throw new Error('x'); } });
  assert.equal(s.sound, true);
});

test('xoá tiến độ: mất sao, giữ cài đặt âm thanh', () => {
  const m = mem();
  const s = createStore(m);
  s.complete('rook', 0, 4);
  s.sound = false;
  s.resetProgress();
  const again = createStore(m);
  assert.equal(again.stars('rook'), 0);
  assert.equal(again.sound, false);
});

test('Chơi với Cú: lưu ván dở (kèm mức Cú), ghi kết quả theo mức, dữ liệu hỏng bỏ qua (SPEC 6.3, v0.7 — AC24, AC26)', () => {
  const m = mem();
  const s = createStore(m);
  assert.equal(s.game, null);
  assert.equal(s.cuLevel, 'easy', 'mặc định Cú dễ');
  s.saveGame({ history: ['fen1', 'fen2'], last: { from: 12, to: 28 }, level: 'medium' });
  const again = createStore(m);
  assert.deepEqual(again.game, { history: ['fen1', 'fen2'], last: { from: 12, to: 28 }, level: 'medium' });
  again.recordResult('won', 'medium');
  again.recordResult('drawn', 'easy');
  again.recordResult('lost');
  const third = createStore(m);
  assert.equal(third.game, null, 'xong ván thì xoá ván dở');
  assert.deepEqual(third.stats, { easy: { played: 2, won: 0, lost: 1, drawn: 1 }, medium: { played: 1, won: 1, lost: 0, drawn: 0 }, hard: { played: 0, won: 0, lost: 0, drawn: 0 } });
  third.cuLevel = 'medium';
  assert.equal(createStore(m).cuLevel, 'medium');
  const bad = migrate({ version: 1, settings: { cuLevel: 'siêu khó' }, play: { game: { history: [1, 2] }, stats: { medium: { won: -3, played: 'x' } } } });
  assert.equal(bad.play.game, null);
  assert.equal(bad.settings.cuLevel, 'easy');
  assert.deepEqual(bad.play.stats.medium, { played: 0, won: 0, lost: 0, drawn: 0 });
  third.resetProgress();
  assert.equal(createStore(m).stats.medium.played, 0);
});

test('dữ liệu bản 0.5–0.6 (một bộ số ván, ván dở không có mức) → chuyển thành Cú dễ', () => {
  const d = migrate({ version: 1, play: { game: { history: ['f'], last: null }, stats: { played: 3, won: 2, lost: 1, drawn: 0 } } });
  assert.deepEqual(d.play.stats.easy, { played: 3, won: 2, lost: 1, drawn: 0 });
  assert.deepEqual(d.play.stats.medium, { played: 0, won: 0, lost: 0, drawn: 0 });
  assert.equal(d.play.game.level, 'easy');
});

test('giọng bạn Cú: mặc định giọng của máy; lưu lựa chọn; giá trị lạ → mặc định (SPEC v0.6)', () => {
  const m = mem();
  const s = createStore(m);
  assert.equal(s.voice, 'device');
  s.voice = 'files';
  assert.equal(createStore(m).voice, 'files');
  assert.equal(migrate({ version: 1, settings: { voice: 'robot' } }).settings.voice, 'device');
});
