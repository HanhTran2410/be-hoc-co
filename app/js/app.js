// Điều hướng màn hình, tiến độ, Góc bố mẹ (SPEC mục 7).
// Số phiên bản ghi ở 3 chỗ: đây, sw.js, package.json (test version.test.js kiểm tra).
export const APP_VERSION = '0.20.0';

import { COURSE, BASIC_COURSE, RUBIK_COURSE, LINES, PRAISE, introLines, rubikParentGuide, rulesParentGuide } from './content.js';
import { createStore } from './storage.js';
import * as speech from './speech.js';
import { Sound } from './sound.js';
import { createLevel, renderDemo, pieceImg, STAR_SVG } from './game.js';
import { createBoardLevel, createSetupLevel } from './board-lessons.js';
import { createPlay } from './play.js';
import { createTwo } from './two.js';
import { createRuleLevel } from './rule-lessons.js';
import { createRubikLevel } from './rubik/rubik-lessons.js';
import { notices, onNotices, checkUpdate, applyUpdate, startNotices } from './notices.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const $screen = $('#screen'), $title = $('#title'), $back = $('#btn-back'), $home = $('#btn-home'), $soundBtn = $('#btn-sound');
const $bell = $('#btn-bell');
const $bubble = $('#bubble'), $owl = $('#owl'), $side = $('#side-actions');

let storage;
try { storage = window.localStorage; } catch { storage = null; }
const store = createStore(storage ?? { getItem: () => null, setItem: () => { throw new Error('no storage'); } });

const ALL_LESSONS = [...COURSE, ...RUBIK_COURSE];
const lessonById = (id) => ALL_LESSONS.find((l) => l.id === id);
const courseOf = (l) => (l.kind === 'rubik' ? RUBIK_COURSE : COURSE);

/** Hình khối Rubik nhỏ (3 mặt trắng, xanh lá, đỏ) cho thẻ bài Rubik. */
const CUBE_ICON = (() => {
  // Chiếu chéo: mặt trên (trắng), mặt trước (xanh lá), mặt phải (đỏ), mỗi mặt 3 × 3 ô.
  const faces = [
    { o: [50, 8], a: [38, 20], b: [-38, 20], c: '#fff' },
    { o: [12, 28], a: [38, 20], b: [0, 44], c: '#2a9d3f' },
    { o: [50, 48], a: [38, -20], b: [0, 44], c: '#e63946' },
  ];
  let tiles = '';
  for (const { o, a, b, c } of faces) {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const p = (u, v) => `${(o[0] + (a[0] * u + b[0] * v) / 3).toFixed(1)},${(o[1] + (a[1] * u + b[1] * v) / 3).toFixed(1)}`;
      tiles += `<polygon points="${p(i, j)} ${p(i + 1, j)} ${p(i + 1, j + 1)} ${p(i, j + 1)}" fill="${c}" stroke="#2b2b2b" stroke-width="2.6" stroke-linejoin="round"/>`;
    }
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,8 88,28 88,72 50,92 12,72 12,28" fill="#2b2b2b" stroke="#2b2b2b" stroke-width="5" stroke-linejoin="round"/>${tiles}</svg>`;
})();

/** Hình đại diện của một bài: quân cờ, hoặc bàn cờ nhỏ (bài Bàn cờ), hoặc 3 quân (bài Xếp quân). */
function lessonIcon(l, cls) {
  if (l.kind === 'rubik') return `<span class="cube-ic ${cls}">${CUBE_ICON}</span>`;
  if (l.kind === 'board') return `<span class="mini-board ${cls}" aria-hidden="true">${'<i></i>'.repeat(16)}</span>`;
  if (l.kind === 'rule') return `<span class="rule-ic ${cls}" aria-hidden="true">${l.icon}</span>`;
  if (l.kind === 'setup') return `<span class="setup-ic ${cls}">${pieceImg('w', 'R')}${pieceImg('w', 'N')}${pieceImg('w', 'B')}</span>`;
  return pieceImg('w', l.piece, cls);
}
const learnedBasics = () => BASIC_COURSE.every((l) => store.stars(l.id) >= l.levels.length);
const firstUndone = (l) => Math.max(0, l.levels.findIndex((_, i) => !store.isDone(l.id, i)));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- Tiếng ----------
function applySound() {
  Sound.setEnabled(store.sound);
  speech.setEnabled(store.sound);
  speech.setMode(store.voice);
  $soundBtn.textContent = store.sound ? '🔊' : '🔇';
  $soundBtn.setAttribute('aria-pressed', String(store.sound));
}
$soundBtn.onclick = () => {
  store.sound = !store.sound;
  applySound();
  if (store.sound) { Sound.click(); speech.say('common.soundOn'); }
};
applySound();

speech.setOnLine((text, id, source) => {
  $bubble.dataset.source = source;
  $bubble.textContent = text;
  $bubble.dataset.line = id;
  $bubble.classList.add('show');
  $owl.classList.remove('talk');
  void $owl.offsetWidth;
  $owl.classList.add('talk');
});
$owl.onclick = () => { Sound.click(); speech.repeat(); };

// ---------- Điều hướng ----------
let stack = [];
let current = null; // màn chơi đang mở (để hủy hẹn giờ khi rời màn)
let navLock = false; // chặn chạm liên tiếp lúc chuyển màn (AC10)

function render() {
  current?.destroy?.();
  current = null;
  speech.stop();
  $$('.overlay').forEach((o) => o.remove());
  const { name, args } = stack[stack.length - 1];
  $back.hidden = stack.length <= 1;
  $home.hidden = name === 'home' || name === 'splash';
  document.body.dataset.screen = name;
  $screen.innerHTML = '';
  $side.innerHTML = '';
  $bubble.classList.remove('show');
  Screens[name](...args);
  updateBell();
  navLock = true;
  document.body.dataset.ready = 'false';
  setTimeout(() => { navLock = false; document.body.dataset.ready = 'true'; }, 250);
}
function go(name, ...args) { if (navLock) return; stack.push({ name, args }); render(); }
function replace(name, ...args) { stack.pop(); stack.push({ name, args }); navLock = false; render(); }
function backTo(name) { while (stack.length > 1 && stack.at(-1).name !== name) stack.pop(); navLock = false; render(); }
$back.onclick = () => { if (navLock || stack.length <= 1) return; Sound.click(); stack.pop(); render(); };
// Nút 🏠: về thẳng trang chủ từ bất kỳ màn nào (đang học dở cũng được — tiến độ các màn đã xong vẫn giữ).
$home.onclick = () => { if (navLock) return; Sound.click(); stack = [{ name: 'home', args: [] }]; render(); };
const setTitle = (t) => { $title.textContent = t; };

/** Nút chỉ bấm được một lần (chống bé chạm liên tục). */
function once(el, fn) {
  el.addEventListener('click', () => { if (el.disabled) return; el.disabled = true; fn(); });
}

function starsHtml(n, total) {
  return `<span class="stars" aria-label="${n}/${total} sao">${Array.from({ length: total }, (_, i) =>
    `<span class="s ${i < n ? 'on' : ''}">${STAR_SVG}</span>`).join('')}</span>`;
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('span');
    s.innerHTML = STAR_SVG;
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.width = s.style.height = 18 + Math.random() * 22 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3500);
}

// ---------- Các màn hình ----------
const Screens = {
  splash() {
    setTitle('');
    $screen.innerHTML = `
      <div class="splash">
        <h1 class="logo">Bé Học Cờ</h1>
        <p class="sub">Học cách đi quân cờ vua cùng bạn Cú</p>
        <p class="app-version" id="app-version">v${APP_VERSION}</p>
        <button class="btn huge primary" id="start">▶ Bắt đầu</button>
      </div>`;
    // Trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên → cần nút Bắt đầu.
    once($('#start'), () => {
      Sound.unlock();
      Sound.click();
      stack = [{ name: 'home', args: [] }];
      render();
      speech.say(['common.welcome', 'common.choosePiece']);
    });
  },

  home() {
    setTitle('Bé Học Cờ');
    const tab = store.tab;
    const course = tab === 'rubik' ? RUBIK_COURSE : COURSE;
    const cards = course.map((l, i) => {
      const n = store.stars(l.id), total = l.levels.length;
      return `
        <button class="piece-card ${l.ready ? '' : 'soon'} ${n === total ? 'done' : ''}" data-id="${l.id}">
          <span class="num">${i + 1}</span>
          ${lessonIcon(l, 'big')}
          <span class="name">${l.name}</span>
          ${l.ready ? starsHtml(n, total) : '<span class="soon-tag">Sắp có</span>'}
        </button>`;
    }).join('');
    const wins = store.stats.easy.won + store.stats.medium.won + store.stats.hard.won;
    const playCard = `
        <button class="piece-card play-card ${store.game ? 'resume' : ''}" data-id="play">
          <span class="play-ic">${pieceImg('w', 'K')}${pieceImg('b', 'K')}</span>
          <span class="name">Chơi với Cú</span>
          <span class="soon-tag">${store.game ? 'Chơi tiếp ván dở' : wins ? `Thắng ${wins} ván` : 'Ván cờ thật'}</span>
        </button>
        <button class="piece-card two-card ${store.twoGame ? 'resume' : ''}" data-id="two">
          <span class="play-ic">${pieceImg('w', 'K')}${pieceImg('b', 'K')}</span>
          <span class="name">👫 Hai bạn chơi</span>
          <span class="soon-tag">${store.twoGame ? 'Chơi tiếp ván dở' : 'Hai bạn cùng chơi'}</span>
        </button>`;
    const tabs = `
      <div class="home-tabs" role="tablist">
        <button type="button" role="tab" class="home-tab ${tab === 'chess' ? 'on' : ''}" data-tab="chess" aria-selected="${tab === 'chess'}">${pieceImg('w', 'N', 'tab-ic')} Cờ vua</button>
        <button type="button" role="tab" class="home-tab ${tab === 'rubik' ? 'on' : ''}" data-tab="rubik" aria-selected="${tab === 'rubik'}"><span class="cube-ic tab-ic">${CUBE_ICON}</span> Rubik</button>
      </div>`;
    $screen.innerHTML = `<div class="home">${tabs}<div class="piece-grid" data-tab="${tab}">${cards}${tab === 'chess' ? playCard : ''}</div></div>`;
    $$('.home-tab').forEach((b) => b.onclick = () => {
      if (b.dataset.tab === store.tab) return;
      Sound.click();
      store.tab = b.dataset.tab;
      navLock = false;
      render();
      speech.say(store.tab === 'rubik' ? 'rubik.chooseLesson' : 'common.choosePiece');
    });
    if ($('.play-card')) $('.play-card').onclick = () => { Sound.click(); go('play'); };
    if ($('.two-card')) $('.two-card').onclick = () => { Sound.click(); go('two'); };
    $$('.piece-card:not(.play-card):not(.two-card)').forEach((b) => b.onclick = () => {
      const l = lessonById(b.dataset.id);
      Sound.click();
      if (!l.ready) { speech.say('common.comingSoon'); return; }
      // Bài Bàn cờ / Xếp quân không có màn giới thiệu quân: vào thẳng màn chơi chưa xong.
      if (l.kind) go('level', l.id, firstUndone(l));
      else go('intro', l.id);
    });
    $side.innerHTML = `<button class="btn ghost" id="parents" aria-label="Góc bố mẹ: nhấn giữ 3 giây"><span class="hold-ring"></span>🔒 Góc bố mẹ</button>
      <span class="app-version" id="app-version">v${APP_VERSION}</span>`;
    parentGate($('#parents'));
  },

  intro(id) {
    const l = lessonById(id);
    setTitle(`Quân ${l.name}`);
    const lv = l.levels.map((_, i) => {
      const d = store.isDone(id, i);
      return `<button class="lvl ${d ? 'done' : ''}" data-i="${i}" aria-label="Màn ${i + 1}">${d ? STAR_SVG : i + 1}</button>`;
    }).join('');
    $screen.innerHTML = `
      <div class="intro">
        <div class="board-wrap"><div id="demo"></div></div>
        <div class="level-pick">${lv}</div>
      </div>`;
    renderDemo($('#demo'), l);
    $side.innerHTML = `
      <div class="intro-piece">${pieceImg('w', l.piece, 'huge')}</div>
      <button class="btn primary big" id="play">▶ Chơi thôi!</button>
      <button class="btn" id="listen">🔊 Nghe lại</button>`;
    const speak = () => speech.say(introLines(l));
    $('#listen').onclick = () => { Sound.click(); speak(); };
    $('#play').onclick = () => {
      Sound.click();
      const next = l.levels.findIndex((_, i) => !store.isDone(id, i));
      go('level', id, next < 0 ? 0 : next);
    };
    $$('.lvl').forEach((b) => b.onclick = () => { Sound.click(); go('level', id, +b.dataset.i); });
    speak();
  },

  level(id, i) {
    const l = lessonById(id);
    const level = l.levels[i];
    setTitle(`${l.name} · Màn ${i + 1}/${l.levels.length}`);
    $screen.innerHTML = '<div class="board-wrap" id="level"></div>';
    $side.innerHTML = `
      <div class="hud" id="hud"></div>
      <div class="side-row">
        <button class="btn" id="hint" aria-label="Gợi ý">💡 Gợi ý</button>
        <button class="btn" id="restart" aria-label="Chơi lại">🔄 Chơi lại</button>
      </div>`;
    const create = l.kind === 'board' ? createBoardLevel : l.kind === 'setup' ? createSetupLevel : l.kind === 'rubik' ? createRubikLevel : l.kind === 'rule' ? createRuleLevel : createLevel;
    const game = create($('#level'), {
      lesson: l, level, index: i, speech, sound: Sound, hud: $('#hud'), store, learnFirst: l.kind === 'rule' && !learnedBasics(),
      onWin: () => showWin(l, i),
    });
    current = game;
    $('#hint').onclick = () => { Sound.click(); game.hint(); };
    $('#restart').onclick = () => { Sound.click(); game.restart(); };
  },

  play() {
    setTitle('Chơi với Cú');
    $screen.innerHTML = '<div class="board-wrap" id="level"></div>';
    $side.innerHTML = `
      <div class="hud" id="hud"></div>
      <div class="side-row">
        <button class="btn" id="undo" aria-label="Đi lại">↩ Đi lại</button>
        <button class="btn" id="hint" aria-label="Gợi ý">💡 Gợi ý</button>
      </div>
      <button class="btn" id="new-game" aria-label="Ván mới">🔄 Ván mới</button>`;
    const learnedAll = learnedBasics();
    const game = createPlay($('#level'), {
      speech, sound: Sound, store, hud: $('#hud'), learnedAll,
      onEnd: (result, level) => showGameEnd(result, level, game),
    });
    current = game;
    $('#undo').onclick = () => { Sound.click(); game.undo(); };
    $('#hint').onclick = () => { Sound.click(); game.hint(); };
    $('#new-game').onclick = () => { Sound.click(); confirmNewGame(game); };
  },

  two() {
    setTitle('Hai bạn chơi');
    $screen.innerHTML = '<div class="board-wrap" id="level"></div>';
    $side.innerHTML = `
      <div class="hud" id="hud"></div>
      <div class="side-row">
        <button class="btn" id="undo" aria-label="Đi lại">↩ Đi lại</button>
        <button class="btn" id="hint" aria-label="Gợi ý">💡 Gợi ý</button>
      </div>
      <div class="side-row">
        <button class="btn" id="new-game" aria-label="Ván mới">🔄 Ván mới</button>
        <button class="btn ${store.twoFacing ? 'on' : ''}" id="facing" aria-pressed="${store.twoFacing}" aria-label="Ngồi đối diện">🔃 Đối diện</button>
      </div>
      <button class="btn ghost small" id="agree-draw" aria-label="Hoà">🤝 Hoà</button>`;
    const game = createTwo($('#level'), { speech, sound: Sound, store, hud: $('#hud'), onEnd: (r) => showTwoEnd(r, game) });
    current = game;
    $('#undo').onclick = () => { Sound.click(); game.undo(); };
    $('#hint').onclick = () => { Sound.click(); game.hint(); };
    $('#new-game').onclick = () => { Sound.click(); if (game.over) game.newGame(); else askTwo('two.newAsk', 'Bắt đầu ván mới nhé?', '✔ Ván mới', () => game.newGame()); };
    $('#agree-draw').onclick = () => { Sound.click(); if (!game.over) askTwo('two.drawAsk', 'Hai bạn muốn dừng ván và cùng hoà nhé?', '🤝 Đồng ý hoà', () => game.agreeDraw()); };
    $('#facing').onclick = () => { Sound.click(); const on = game.toggleFacing(); $('#facing').classList.toggle('on', on); $('#facing').setAttribute('aria-pressed', on); };
  },

  parents() {
    setTitle('Góc bố mẹ');
    const rows = ALL_LESSONS.map((l) => `<tr><td>${lessonIcon(l, 'tiny')} ${l.name}</td>
      <td>${l.ready ? `${store.stars(l.id)}/${l.levels.length} màn` : 'Sắp có'}</td></tr>`).join('');
    const v = speech.voiceInfo();
    const device = v.deviceVoice
      ? `Máy này có giọng tiếng Việt: <b>${v.deviceVoice}</b>${v.deviceVoiceOnline ? ' (chỉ chạy khi có mạng — lúc không có mạng sẽ dùng giọng Cú có sẵn)' : ''}.`
      : 'Máy này chưa có giọng tiếng Việt, nên bạn Cú dùng giọng có sẵn trong app.';
    const voice = `
      <p>${device}</p>
      <div class="voice-pick" role="radiogroup" aria-label="Giọng bạn Cú">
        <label><input type="radio" name="voice" value="device" ${store.voice === 'device' ? 'checked' : ''}> <b>Giọng của máy</b> (mặc định) — nếu máy không có giọng tiếng Việt thì tự dùng giọng Cú có sẵn</label>
        <label><input type="radio" name="voice" value="files" ${store.voice === 'files' ? 'checked' : ''}> <b>Giọng Cú có sẵn</b> — giống nhau trên mọi máy, luôn chạy được khi không có mạng (${v.files} câu)</label>
      </div>
      <button class="btn" id="test-voice">🔊 Nghe thử</button>`;
    $screen.innerHTML = `
      <div class="parents">
        <section><h3>⭐ Tiến độ của bé</h3><table class="progress">${rows}
          ${(() => { const t = store.twoStats; return `<tr class="two-stats"><td>👫 Hai bạn chơi</td><td>${t.played} ván: Trắng thắng ${t.w}, Đen thắng ${t.b}, hoà ${t.drawn}</td></tr>`; })()}
          ${['easy', 'medium', 'hard'].map((lv) => { const st = store.stats[lv]; return `<tr class="play-stats" data-level="${lv}"><td>${pieceImg('w', 'K', 'tiny')} Chơi với ${{ easy: '🐣 Cú dễ', medium: '🦉 Cú vừa', hard: '🦅 Cú giỏi' }[lv]}</td><td>${st.played} ván: thắng ${st.won}, thua ${st.lost}, hoà ${st.drawn}</td></tr>`; }).join('')}</table>
          ${store.checkWritable() ? '' : '<p class="warn" id="no-save">⚠️ Máy này không lưu được tiến độ (có thể đang ở chế độ ẩn danh).</p>'}
        </section>
        <section><h3>📶 Chơi không cần mạng</h3><p id="offline-status">Đang kiểm tra…</p></section>
        <section><h3>🔊 Giọng bạn Cú</h3><p>${voice}</p></section>
        <section><h3>👨‍👩‍👧 Gợi ý chơi cùng con</h3><ul>
          <li>Mỗi ngày khoảng 10 phút là đủ. Dừng khi bé còn đang vui.</li>
          <li>Vài buổi đầu ngồi cạnh bé, khen khi bé làm đúng. Đừng chỉ hộ ngay, bạn Cú sẽ gợi ý dần.</li>
          <li>Học xong một quân, bày bàn cờ thật cho bé cầm quân đó đi thử.</li>
          <li>Các bài học chỉ luyện cách đi quân. Học xong, bé chơi ván cờ đầy đủ với bạn Cú — Cú cố tình chơi rất dễ.</li>
          <li>Khi chơi với Cú: phong cấp luôn thành Hậu; không tính hoà do lặp nước hay luật 50 nước.</li>
        </ul></section>
        <section id="rules-guide"><h3>♟️ Các luật đặc biệt của cờ vua</h3>${rulesParentGuide()}</section>
        <section id="rubik-guide"><h3>🧊 Giải Rubik — tóm tắt 7 bước</h3>${rubikParentGuide()}
          <button class="btn" id="print-guide">🖨️ In bảng này</button></section>
        <section><h3>♻️ Xoá tiến độ</h3><button class="btn danger" id="reset">Xoá toàn bộ sao, ván dở và số ván với Cú</button></section>
        <section id="update-box"><h3>🔄 Phiên bản</h3><p>Đang dùng bản <b>${APP_VERSION}</b>.</p><p id="update-status"></p>
          <button class="btn" id="check-update">Kiểm tra bản mới</button></section>
        <section class="credits"><h3>ℹ️ Thông tin</h3>
          <p>Bé Học Cờ ${APP_VERSION} — miễn phí, không quảng cáo, không tài khoản, không gửi dữ liệu đi đâu. Tiến độ chỉ lưu trên máy này.</p>
          <p>Hình quân cờ: bộ "cburnett" của Colin M.L. Burnett, giấy phép GPLv2 trở lên. Ứng dụng phát hành theo giấy phép GPL-2.0-or-later.</p>
        </section>
      </div>`;
    $('#reset').onclick = () => {
      if (!confirm('Xoá toàn bộ sao bé đã đạt được, ván cờ đang chơi dở và số ván với Cú? Cài đặt âm thanh được giữ lại.')) return;
      if (!confirm('Chắc chắn xoá? Không lấy lại được đâu.')) return;
      store.resetProgress();
      render();
    };
    $$('input[name=voice]').forEach((r) => r.onchange = () => {
      store.voice = r.value;
      speech.setMode(store.voice);
      speech.say('common.welcome');
    });
    $('#test-voice').onclick = () => { Sound.click(); speech.say('common.welcome'); };
    $('#print-guide').onclick = () => { document.body.classList.add('print-guide'); window.print(); document.body.classList.remove('print-guide'); };
    checkOffline($('#offline-status'));
    const showStatus = () => {
      const v = notices().update;
      const el = $('#update-status');
      if (!el) return;
      el.innerHTML = v ? `Có bản mới <b>${v}</b>. <button class="btn primary" id="update-now">Cập nhật ngay</button>` : '';
      if (v) $('#update-now').onclick = (e) => { e.currentTarget.disabled = true; e.currentTarget.textContent = 'Đang cập nhật…'; applyUpdate(swReg); };
    };
    showStatus();
    $('#check-update').onclick = async (e) => {
      const b = e.currentTarget;
      b.disabled = true; b.textContent = 'Đang kiểm tra…';
      const v = await checkUpdate(APP_VERSION);
      b.disabled = false; b.textContent = 'Kiểm tra bản mới';
      if (!v && $('#update-status')) $('#update-status').textContent = navigator.onLine === false ? 'Đang không có mạng, chưa kiểm tra được.' : '✅ Đang dùng bản mới nhất.';
      else showStatus();
    };
  },
};

function showWin(l, i) {
  const last = i + 1 >= l.levels.length;
  const first = store.complete(l.id, i, l.levels.length);
  // Học xong một quân → gợi ý quân tiếp theo chưa xong (theo thứ tự SPEC mục 6); xong hết → về trang chủ.
  const unfinished = (x) => x.ready && store.stars(x.id) < x.levels.length;
  const course = courseOf(l);
  const k = course.indexOf(l);
  const nextLesson = last ? (course.slice(k + 1).find(unfinished) ?? course.find(unfinished)) : null;
  const rubik = l.kind === 'rubik';
  const allDone = last && !nextLesson;
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Hoàn thành">
      <div class="win-star">${STAR_SVG}</div>
      <h2>${LINES[pick(PRAISE)]}</h2>
      <div class="row">
        <button class="btn" data-a="replay">🔄 Chơi lại</button>
        <button class="btn primary big" data-a="next">${!last ? 'Màn tiếp ▶'
          : nextLesson ? `${nextLesson.kind ? 'Học bài' : 'Học quân'} ${nextLesson.name} ${lessonIcon(nextLesson, 'inline')}` : rubik ? 'Về trang chủ 🏠' : `Chơi với Cú ${pieceImg('w', 'K', 'inline')}`}</button>
      </div>
    </div>`;
  ov.dataset.first = String(first);
  document.body.appendChild(ov);
  once($('[data-a=replay]', ov), () => { Sound.click(); replace('level', l.id, i); });
  once($('[data-a=next]', ov), () => {
    Sound.click();
    if (!last) return replace('level', l.id, i + 1);
    // Sang bài tiếp theo: ngăn xếp = [trang chủ, bài mới] để nút ⬅ quay về trang chủ.
    if (!nextLesson && rubik) { stack = [{ name: 'home', args: [] }]; navLock = false; render(); return; }
    const to = !nextLesson ? { name: 'play', args: [] } // học xong hết → chơi với Cú (SPEC 6.3)
      : nextLesson.kind ? { name: 'level', args: [nextLesson.id, firstUndone(nextLesson)] }
        : { name: 'intro', args: [nextLesson.id] };
    stack = [{ name: 'home', args: [] }, to];
    navLock = false;
    render();
  });
  confetti();
  Sound.win();
  speech.say(allDone ? (rubik ? 'rubik.allDone' : 'common.allDone') : last ? [l.kind ? 'common.lessonDone' : 'common.pieceDone', 'common.nextPiece'] : 'common.levelDone');
}

/** Kết thúc ván với Cú (SPEC 6.3): thắng có pháo hoa; thua / hoà nói nhẹ nhàng, không trừ gì. */
function showGameEnd(result, level, game) {
  store.recordResult(result, level);
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.dataset.result = result;
  const title = { won: 'Con thắng rồi!', lost: 'Cú thắng ván này', drawn: 'Hoà rồi!' }[result];
  ov.innerHTML = `
    <div class="win-card game-end" role="dialog" aria-label="${title}">
      <div class="win-star">${result === 'won' ? STAR_SVG : pieceImg(result === 'lost' ? 'b' : 'w', 'K')}</div>
      <h2>${title}</h2>
      <p class="sub-q">Ván mới với:</p>
      ${levelButtons(level)}
      <button class="btn ghost" data-a="look">👀 Xem bàn cờ</button>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=look]', ov), () => { Sound.click(); ov.remove(); });
  bindLevelButtons(ov, game);
  if (result === 'won') { confetti(); Sound.win(); }
  speech.say({ won: 'play.win', lost: 'play.lose', drawn: 'play.draw' }[result]);
}

/** Hai bạn chơi: hỏi lại một lần (Ván mới / Hoà). */
function askTwo(line, title, yes, onYes) {
  const ov = document.createElement('div');
  ov.className = 'overlay two-ask';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="${title}">
      <h2>${title}</h2>
      <div class="row"><button class="btn primary big" data-a="yes">${yes}</button></div>
      <button class="btn ghost" data-a="keep">↩ Chơi tiếp</button>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=yes]', ov), () => { Sound.click(); ov.remove(); onYes(); });
  once($('[data-a=keep]', ov), () => { Sound.click(); ov.remove(); });
  speech.say(line);
}

/** Hết ván Hai bạn chơi (SPEC-luat-2nguoi 3.6): Ván mới / Đi lại nước cuối / Xem bàn cờ. */
function showTwoEnd(r, game) {
  const ov = document.createElement('div');
  ov.className = 'overlay two-end';
  ov.dataset.result = r;
  const win = r === 'w' || r === 'b';
  const title = win ? `Bạn ${r === 'w' ? 'Trắng' : 'Đen'} thắng rồi!` : 'Hoà rồi!';
  ov.innerHTML = `
    <div class="win-card game-end" role="dialog" aria-label="${title}">
      <div class="win-star">${win ? pieceImg(r, 'K') : `${pieceImg('w', 'K')}${pieceImg('b', 'K')}`}</div>
      <h2>${title}</h2>
      <div class="row"><button class="btn primary big" data-a="new">🔄 Ván mới</button></div>
      <button class="btn" data-a="back">↩ Đi lại nước cuối</button>
      <button class="btn ghost" data-a="look">👀 Xem bàn cờ</button>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=new]', ov), () => { Sound.click(); ov.remove(); game.newGame(); });
  once($('[data-a=back]', ov), () => { Sound.click(); ov.remove(); game.reopen(); });
  once($('[data-a=look]', ov), () => { Sound.click(); ov.remove(); });
  if (win) { confetti(); Sound.win(); }
}

/** Hai nút chọn mức Cú cho ván mới (SPEC v0.7); nút của mức đang chơi nổi bật hơn. */
function levelButtons(current) {
  return `<div class="row level-pick-row">
    <button class="btn big level-btn ${current !== 'medium' && current !== 'hard' ? 'primary' : ''}" data-level="easy">🐣 Cú dễ</button>
    <button class="btn big level-btn ${current === 'medium' ? 'primary' : ''}" data-level="medium">🦉 Cú vừa</button>
    <button class="btn big level-btn ${current === 'hard' ? 'primary' : ''}" data-level="hard">🦅 Cú giỏi</button>
  </div>`;
}
function bindLevelButtons(ov, game) {
  ov.querySelectorAll('[data-level]').forEach((b) => once(b, () => { Sound.click(); ov.remove(); game.newGame(b.dataset.level); }));
}

/** Ván mới: chọn mức Cú; đang chơi dở thì có nút "Chơi tiếp" (SPEC 6.3, v0.7). */
function confirmNewGame(game) {
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Ván mới?">
      <h2>Chơi ván mới với…</h2>
      ${levelButtons(game.level)}
      ${game.over ? '' : '<button class="btn ghost" data-a="keep">↩ Chơi tiếp ván này</button>'}
    </div>`;
  document.body.appendChild(ov);
  const keep = $('[data-a=keep]', ov);
  if (keep) once(keep, () => { Sound.click(); ov.remove(); });
  bindLevelButtons(ov, game);
  speech.say('play.chooseLevel');
}

// Góc bố mẹ: nhấn giữ 3 giây → câu hỏi phép nhân chọn 1 trong 4 (SPEC mục 7).
const HOLD_MS = 3000;
function parentGate(btn) {
  let t = null;
  const cancel = () => { clearTimeout(t); t = null; btn.classList.remove('holding'); };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    btn.classList.add('holding');
    t = setTimeout(() => { cancel(); askParent(); }, HOLD_MS);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
  btn.addEventListener('click', () => { if (!t) speech.say('common.choosePiece'); });
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
}

function askParent() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const ans = a * b;
  const wrongs = [ans - a, ans + b, ans + 10, ans - 10].sort(() => Math.random() - 0.5).slice(0, 3);
  const list = [ans, ...wrongs].sort(() => Math.random() - 0.5);
  const ov = document.createElement('div');
  ov.className = 'overlay';
  ov.innerHTML = `
    <div class="win-card gate" role="dialog" aria-label="Dành cho bố mẹ">
      <h2>Dành cho bố mẹ</h2>
      <p class="q">${a} × ${b} = ?</p>
      <div class="row">${list.map((n) => `<button class="btn" data-n="${n}">${n}</button>`).join('')}</div>
      <button class="btn ghost" data-a="close">Đóng</button>
    </div>`;
  ov.dataset.answer = String(ans);
  document.body.appendChild(ov);
  // Bấm đáp án: nút đổi màu ngay (xanh = đúng, đỏ = sai) để bố mẹ biết đã bấm được, rồi mới vào / đóng.
  $$('[data-n]', ov).forEach((b) => b.onclick = () => {
    if (ov.dataset.picked) return;
    const right = +b.dataset.n === ans;
    ov.dataset.picked = '1';
    b.classList.add('picked', right ? 'right' : 'wrong');
    $$('[data-n]', ov).forEach((x) => { x.disabled = x !== b; });
    setTimeout(() => { ov.remove(); if (right) { navLock = false; go('parents'); } }, 450);
  });
  $('[data-a=close]', ov).onclick = () => ov.remove();
}

async function checkOffline(el) {
  if (!('serviceWorker' in navigator) || !('caches' in window)) { el.textContent = '❌ Trình duyệt này không hỗ trợ chơi offline.'; return; }
  try {
    const ok = await caches.match(`__ready-${APP_VERSION}`);
    el.textContent = ok ? '✅ Đã sẵn sàng chơi không cần mạng.' : '⏳ Đang tải để chơi không cần mạng… Hãy mở app khi có mạng thêm một lúc.';
  } catch { el.textContent = '❌ Không kiểm tra được.'; }
}

// ---------- Khởi động ----------
// ---------- Bản mới (giống kid-english) ----------
let swReg = null;
async function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || !location.protocol.startsWith('http')) return;
  try {
    // Lần đầu cài: service worker nhận quyền, không cần tải lại. Chỉ tải lại khi bản mới thay bản cũ.
    const hadController = Boolean(navigator.serviceWorker.controller);
    swReg = await navigator.serviceWorker.register('sw.js');
    let reloading = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloading || !hadController) return;
      reloading = true;
      location.reload();
    });
    // Bản mới đã tải từ lần trước: áp dụng ngay lúc mở app (trước khi bé bắt đầu học).
    if (swReg.waiting && navigator.serviceWorker.controller) swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  } catch { /* không có service worker: app vẫn chạy khi có mạng */ }
}

/** Chuông 🔔 chỉ hiện khi có bản mới, ở màn chào, trang chủ và Góc bố mẹ. */
function updateBell() {
  const name = stack[stack.length - 1]?.name;
  const v = notices().update;
  $bell.hidden = !(v && ['splash', 'home', 'parents'].includes(name));
  if (v) $bell.setAttribute('aria-label', `Có bản mới ${v}`);
}
onNotices(updateBell);
$bell.onclick = () => {
  Sound.click();
  const v = notices().update;
  if (!v) return;
  const ov = document.createElement('div');
  ov.className = 'overlay update-panel';
  ov.innerHTML = `
    <div class="win-card" role="dialog" aria-label="Có bản mới">
      <div class="bell-big" aria-hidden="true">🔔</div>
      <h2>Có bản mới ${v}</h2>
      <p class="sub-q">Đang dùng bản ${APP_VERSION}. Cập nhật mất vài giây, tiến độ của bé vẫn giữ nguyên.</p>
      <div class="row">
        <button class="btn" data-a="later">Để sau</button>
        <button class="btn primary big" data-a="update">Cập nhật ngay</button>
      </div>
    </div>`;
  document.body.appendChild(ov);
  once($('[data-a=later]', ov), () => { Sound.click(); ov.remove(); });
  once($('[data-a=update]', ov), () => { $('[data-a=update]', ov).textContent = 'Đang cập nhật…'; applyUpdate(swReg); });
};
registerServiceWorker();
startNotices(APP_VERSION);
speech.loadManifest();
stack = [{ name: 'splash', args: [] }];
render();
