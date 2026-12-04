// Tiến độ + cài đặt, lưu trong localStorage key "beHocCo" (SPEC mục 8).
// Không bao giờ làm app treo: dữ liệu hỏng → về mặc định; không ghi được → bé vẫn chơi, Góc bố mẹ báo.

export const KEY = 'beHocCo';
export const DATA_VERSION = 1;

export const CU_LEVELS = ['easy', 'medium', 'hard'];
const noStats = () => ({ played: 0, won: 0, lost: 0, drawn: 0 });
const noLevelStats = () => ({ easy: noStats(), medium: noStats(), hard: noStats() });
const noTwoStats = () => ({ played: 0, w: 0, b: 0, drawn: 0 });
const noTwo = () => ({ game: null, stats: noTwoStats(), facing: false });
export const defaults = () => ({ version: DATA_VERSION, chess: {}, settings: { sound: true, voice: 'device', cuLevel: 'easy', tab: 'chess' }, play: { game: null, stats: noLevelStats() }, rubik: { real: null }, two: noTwo() });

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
  if (raw.settings && ['device', 'files'].includes(raw.settings.voice)) d.settings.voice = raw.settings.voice;
  if (raw.settings && CU_LEVELS.includes(raw.settings.cuLevel)) d.settings.cuLevel = raw.settings.cuLevel;
  if (raw.settings && ['chess', 'rubik'].includes(raw.settings.tab)) d.settings.tab = raw.settings.tab;
  // Chơi với Cú (SPEC 6.3): ván dở = danh sách thế cờ (FEN) + nước vừa đi; số ván thắng / thua / hoà.
  const g = raw.play?.game;
  if (g && Array.isArray(g.history) && g.history.length > 0 && g.history.every((x) => typeof x === 'string')) {
    const last = g.last && Number.isInteger(g.last.from) && Number.isInteger(g.last.to) ? { from: g.last.from, to: g.last.to } : null;
    d.play.game = { history: g.history, last, level: CU_LEVELS.includes(g.level) ? g.level : 'easy' };
  }
  // Số ván theo mức Cú (v0.7). Dữ liệu cũ (0.5–0.6) chỉ có một bộ số → tính là Cú dễ.
  const rs = raw.play?.stats ?? {};
  const old = typeof rs.played === 'number';
  for (const level of CU_LEVELS) {
    const src = old ? (level === 'easy' ? rs : {}) : rs[level] ?? {};
    for (const k of Object.keys(d.play.stats[level])) {
      const v = src[k];
      if (Number.isInteger(v) && v >= 0) d.play.stats[level][k] = v;
    }
  }
  // Hai bạn chơi (SPEC-luat-2nguoi 3.2): ván dở, số ván, hướng bàn — tách riêng khỏi ván với Cú.
  const t = raw.two;
  if (t && typeof t === 'object') {
    const tg = t.game;
    if (tg && Array.isArray(tg.history) && tg.history.length > 0 && tg.history.every((x) => typeof x === 'string')) {
      const last = tg.last && Number.isInteger(tg.last.from) && Number.isInteger(tg.last.to) ? { from: tg.last.from, to: tg.last.to } : null;
      d.two.game = { history: tg.history, last };
    }
    for (const k of Object.keys(d.two.stats)) {
      const v = t.stats?.[k];
      if (Number.isInteger(v) && v >= 0) d.two.stats[k] = v;
    }
    d.two.facing = t.facing === true;
  }
  // Bài giải khối thật đang dở (SPEC-rubik-that mục 5): bài, màn, trạng thái, trường hợp, thẻ, số viên đã xong.
  const r = raw.rubik?.real;
  if (r && typeof r.lesson === 'string' && Number.isInteger(r.index) && ['prep', 'choose', 'do', 'check'].includes(r.state)
    && Number.isInteger(r.k) && r.k >= 0 && Number.isInteger(r.pieces) && r.pieces >= 0) {
    const id = (x) => (typeof x === 'string' && /^[A-Z]$/.test(x) ? x : null);
    d.rubik.real = { lesson: r.lesson, index: r.index, state: r.state, first: id(r.first), cur: id(r.cur), k: r.k, pieces: r.pieces };
  }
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
    /** Giọng bạn Cú: 'device' = giọng tiếng Việt của máy (mặc định), 'files' = giọng Cú có sẵn (MP3). */
    get voice() { return data.settings.voice; },
    set voice(v) { data.settings.voice = v === 'files' ? 'files' : 'device'; save(); },
    /** Xoá tiến độ (giữ cài đặt âm thanh): sao, ván dở và số ván với Cú. */
    resetProgress() { data.chess = {}; data.play = { game: null, stats: noLevelStats() }; data.rubik = { real: null }; data.two = { ...noTwo(), facing: data.two.facing }; save(); },
    /** Bài giải khối thật đang dở (hoặc null). */
    get realSave() { return data.rubik.real; },
    saveReal(x) { data.rubik.real = x; save(); },
    clearReal() { if (data.rubik.real) { data.rubik.real = null; save(); } },
    get game() { return data.play.game; },
    saveGame(game) { data.play.game = game; save(); },
    clearGame() { data.play.game = null; save(); },
    get stats() { return data.play.stats; },
    /** Ghi kết quả một ván với Cú: 'won' | 'lost' | 'drawn'. */
    recordResult(r, level = 'easy') {
      const st = data.play.stats[CU_LEVELS.includes(level) ? level : 'easy'];
      st.played++; st[r]++;
      data.play.game = null;
      save();
    },
    /** Hai bạn chơi: ván dở (riêng), số ván, hướng bàn "Ngồi đối diện". */
    get twoGame() { return data.two.game; },
    saveTwoGame(game) { data.two.game = game; save(); },
    clearTwoGame() { if (data.two.game) { data.two.game = null; save(); } },
    get twoStats() { return data.two.stats; },
    /** r: 'w' | 'b' (bên thắng) hoặc kiểu hoà ('stalemate' | 'insufficient' | 'agreed'). */
    recordTwo(r) { const st = data.two.stats; st.played++; st[r === 'w' || r === 'b' ? r : 'drawn']++; data.two.game = null; save(); },
    /** Đi lại từ thẻ kết thúc: trừ lại ván vừa tính. */
    unrecordTwo(r) { const st = data.two.stats; const k = r === 'w' || r === 'b' ? r : 'drawn'; if (st.played > 0 && st[k] > 0) { st.played--; st[k]--; save(); } },
    get twoFacing() { return data.two.facing; },
    set twoFacing(v) { data.two.facing = !!v; save(); },
    /** Tab trang chủ đang chọn: 'chess' | 'rubik' (SPEC-rubik RA01). */
    get tab() { return data.settings.tab; },
    set tab(v) { data.settings.tab = v === 'rubik' ? 'rubik' : 'chess'; save(); },
    /** Mức Cú lần trước bé chọn (SPEC v0.7). */
    get cuLevel() { return data.settings.cuLevel; },
    set cuLevel(v) { data.settings.cuLevel = CU_LEVELS.includes(v) ? v : 'easy'; save(); },
    /** Thử ghi để biết máy có lưu được không (dùng ở Góc bố mẹ). */
    checkWritable() { save(); return ok; },
  };
}
