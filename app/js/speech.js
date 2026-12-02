// Giọng bạn Cú (SPEC mục 8): file MP3 đóng gói sẵn là chính, giọng đọc của trình duyệt chỉ để dự phòng.
// Chỉ có MỘT kênh: câu mới luôn dừng câu đang nói (AC17).

import { LINES, audioFile } from './content.js';

let manifest = {};          // { 'rook.intro.1': 'rook-intro-1.mp3', ... } — từ audio/manifest.json
let enabled = true;
let onLine = () => {};
let token = 0;              // tăng mỗi lần nói câu mới → hủy chuỗi cũ
let current = null;         // Audio đang phát
let lastIds = [];
let viVoice = null;

const synth = typeof window !== 'undefined' ? window.speechSynthesis ?? null : null;

function pickVoice() {
  if (!synth) return;
  const vi = synth.getVoices().filter((v) => /^vi/i.test(v.lang));
  viVoice = vi.find((v) => /hoaimy/i.test(v.name)) ?? vi.find((v) => /natural|online/i.test(v.name)) ?? vi[0] ?? null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

export async function loadManifest() {
  try {
    const res = await fetch('audio/manifest.json');
    if (res.ok) manifest = await res.json();
  } catch { /* chưa có MP3: dùng giọng trình duyệt */ }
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

function speakTts(text, my) {
  return new Promise((resolve) => {
    if (!synth || my !== token) return resolve();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'vi-VN';
    if (viVoice) u.voice = viVoice;
    u.rate = 0.9;
    u.pitch = 1.15;
    let finished = false;
    const done = () => { if (!finished) { finished = true; resolve(); } };
    u.onend = done;
    u.onerror = done;
    synth.speak(u);
    // Phòng khi trình duyệt không báo onend (không có giọng nào).
    setTimeout(done, 400 + text.length * 120);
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
    onLine(LINES[id], id);
    if (!enabled) continue;
    if (manifest[id]) await playFile(audioFile(id), my);
    else await speakTts(LINES[id], my);
  }
}

export const repeat = () => say(lastIds);
export function setEnabled(v) { enabled = v; if (!v) { token++; if (current) current.pause(); synth?.cancel(); } }
export function setOnLine(fn) { onLine = fn; }
export const hasAudioFiles = () => Object.keys(manifest).length > 0;
export function voiceInfo() {
  pickVoice();
  return { files: Object.keys(manifest).length, ttsVoice: viVoice?.name ?? null, tts: !!synth };
}
