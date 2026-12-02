// Tiến độ + cài đặt, lưu trong localStorage key "beHocCo" (SPEC mục 8).
// Không bao giờ làm app treo: dữ liệu hỏng → về mặc định; không ghi được → bé vẫn chơi, Góc bố mẹ báo.

export const KEY = 'beHocCo';
export const DATA_VERSION = 1;

export const defaults = () => ({ version: DATA_VERSION, chess: {}, settings: { sound: true } });

/** Chuẩn hoá dữ liệu đọc được (mọi phiên bản cũ / hỏng) về đúng định dạng hiện tại. */
export function migrate(raw) {
  const d = defaults();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;
  if (typeof raw.version !== 'number' || raw.version > DATA_VERSION) return d; // bản lạ / mới hơn → không đoán
  if (raw.chess && typeof raw.chess === 'object') {
    for (const [id, p] of Object.entries(raw.chess)) {
      if (!p || !Array.isArray(p.levelsDone)) continue;
      const levelsDone = p.levelsDone.map((x) => x === true);
      d.chess[id] = { levelsDone, stars: levelsDone.filter(Boolean).length };
    }
  }
  if (raw.settings && typeof raw.settings.sound === 'boolean') d.settings.sound = raw.settings.sound;
  return d;
}

export function createStore(storage) {
  let ok = true;
  let data;
  try {
    const text = storage.getItem(KEY);
    data = migrate(text ? JSON.parse(text) : null);
  } catch {
    data = defaults();
  }

  function save() {
    try {
      storage.setItem(KEY, JSON.stringify(data));
      ok = true;
    } catch {
      ok = false;
    }
  }

  return {
    get data() { return data; },
    get canSave() { return ok; },
    isDone(lessonId, i) { return data.chess[lessonId]?.levelsDone[i] === true; },
    stars(lessonId) { return data.chess[lessonId]?.stars ?? 0; },
    /** Ghi nhận xong màn. Trả về true nếu là lần đầu (mỗi màn chỉ ghi một lần — AC10). */
    complete(lessonId, i, total) {
      const p = data.chess[lessonId] ?? { levelsDone: [], stars: 0 };
      if (p.levelsDone[i] === true) return false;
      p.levelsDone = Array.from({ length: Math.max(total, p.levelsDone.length) }, (_, k) => p.levelsDone[k] === true);
      p.levelsDone[i] = true;
      p.stars = p.levelsDone.filter(Boolean).length;
      data.chess[lessonId] = p;
      save();
      return true;
    },
    get sound() { return data.settings.sound; },
    set sound(v) { data.settings.sound = !!v; save(); },
    /** Xoá tiến độ (giữ cài đặt âm thanh). */
    resetProgress() { data.chess = {}; save(); },
    /** Thử ghi để biết máy có lưu được không (dùng ở Góc bố mẹ). */
    checkWritable() { save(); return ok; },
  };
}
