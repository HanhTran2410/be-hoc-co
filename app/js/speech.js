// Giọng bạn Cú (SPEC v0.6 mục 8).
// Mặc định: dùng GIỌNG TIẾNG VIỆT CỦA MÁY nếu có (iPad "Linh", Android Google, Edge "HoaiMy"…).
// Dự phòng: máy không có giọng tiếng Việt, hoặc giọng chỉ chạy khi có mạng mà đang offline → phát file MP3 có sẵn (Piper).
// Bố mẹ chọn được "Giọng Cú có sẵn" (luôn dùng MP3) ở Góc bố mẹ.
// Chỉ có MỘT kênh: câu mới luôn dừng câu đang nói (AC17).

import { LINES, audioFile } from './content.js';

export const VOICE_MODES = ['device', 'files'];

/**
 * Chọn nguồn đọc cho một câu (hàm thuần, có test).
 * mode: 'device' (giọng máy trước) | 'files' (file MP3 trước)
 * voice: giọng tiếng Việt của máy hoặc null; voice.localService === false nghĩa là giọng online.
 * → 'tts' | 'file' | 'none' (chỉ hiện chữ)
 */
export function chooseSource({ mode, hasFile, voice, online }) {
  const deviceOk = !!voice && (voice.localService !== false || online);
  if (mode === 'files') return hasFile ? 'file' : deviceOk ? 'tts' : 'none';
  return deviceOk ? 'tts' : hasFile ? 'file' : 'none';
}

/** Chọn giọng tiếng Việt tốt nhất của máy. Đang offline thì chỉ chọn giọng cài sẵn trên máy. */
export function pickVietnameseVoice(voices, online) {
  const vi = voices.filter((v) => /^vi/i.test(v.lang) && (online || v.localService !== false));
  return vi.find((v) => /hoaimy/i.test(v.name))
    ?? vi.find((v) => /linh/i.test(v.name))
    ?? vi.find((v) => /natural|online|google/i.test(v.name))
    ?? vi[0] ?? null;
}

let manifest = {};          // { 'rook.intro.1': 'rook-intro-1.mp3', ... } — từ audio/manifest.json
let enabled = true;
let mode = 'device';
let onLine = () => {};
let token = 0;              // tăng mỗi lần nói câu mới → hủy chuỗi cũ
let current = null;         // Audio đang phát
let lastIds = [];

const synth = typeof window !== 'undefined' ? window.speechSynthesis ?? null : null;
const isOnline = () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false);
const deviceVoice = () => (synth ? pickVietnameseVoice(synth.getVoices(), isOnline()) : null);
// Một số trình duyệt (iPad, Chrome) tải danh sách giọng muộn: gọi trước để nó bắt đầu tải.
if (synth) { synth.getVoices(); synth.addEventListener?.('voiceschanged', () => {}); }

export async function loadManifest() {
  try {
    const res = await fetch('audio/manifest.json');
    if (res.ok) manifest = await res.json();
  } catch { /* không có file: dùng giọng máy */ }
}

export function stop() {
  token++;
  if (current) { current.pause(); current = null; }
  synth?.cancel();
}

function playFile(file, my) {
  return new Promise((resolve) => {
    const a = new Audio(file);
    current = a;
    const done = () => { if (current === a) current = null; resolve(); };
    a.onended = done;
    a.onerror = done;
    a.play().catch(done);
    if (my !== token) { a.pause(); done(); }
  });
}

/** Đọc bằng giọng máy. Trả về false nếu giọng máy báo lỗi (để chuyển sang file MP3). */
function speakTts(text, voice, my) {
  return new Promise((resolve) => {
    if (!synth || my !== token) return resolve(true);
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    try { if (voice) u.voice = voice; } catch { /* giọng giả lập trong test */ }
    u.rate = 0.9;
    u.pitch = 1.1;
    let finished = false;
    const done = (ok) => { if (!finished) { finished = true; resolve(ok); } };
    u.onend = () => done(true);
    u.onerror = (e) => done(e?.error === 'interrupted' || e?.error === 'canceled');
    synth.speak(u);
    // Phòng khi trình duyệt không báo onend.
    setTimeout(() => done(true), 600 + text.length * 120);
  });
}

/**
 * Cú nói một hoặc nhiều câu (theo mã câu thoại), lần lượt. Câu mới hủy câu cũ.
 * Bong bóng thoại luôn hiện chữ, kể cả khi tắt tiếng.
 */
export async function say(ids) {
  const list = (Array.isArray(ids) ? ids : [ids]).filter((id) => LINES[id]);
  if (!list.length) return;
  stop();
  const my = token;
  lastIds = list;
  for (const id of list) {
    if (my !== token) return;
    const voice = deviceVoice();
    const source = chooseSource({ mode, hasFile: !!manifest[id], voice, online: isOnline() });
    onLine(LINES[id], id, enabled ? source : 'muted');
    if (!enabled || source === 'none') {
      // Không có tiếng: vẫn để mỗi câu hiện đủ lâu để đọc rồi mới sang câu sau.
      if (id !== list[list.length - 1]) await new Promise((r) => setTimeout(r, 900 + LINES[id].length * 55));
      continue;
    }
    if (source === 'file') await playFile(audioFile(id), my);
    else if (!(await speakTts(LINES[id], voice, my)) && manifest[id] && my === token) await playFile(audioFile(id), my);
  }
}

export const repeat = () => say(lastIds);
export function setEnabled(v) { enabled = v; if (!v) { token++; if (current) current.pause(); synth?.cancel(); } }
export function setMode(m) { mode = VOICE_MODES.includes(m) ? m : 'device'; }
export function setOnLine(fn) { onLine = fn; }
export const hasAudioFiles = () => Object.keys(manifest).length > 0;
export function voiceInfo() {
  const v = deviceVoice();
  return { mode, files: Object.keys(manifest).length, deviceVoice: v?.name ?? null, deviceVoiceOnline: v ? v.localService === false : false, tts: !!synth };
}
