// Âm thanh hiệu ứng tạo bằng Web Audio — không cần file, không lo bản quyền (SPEC mục 8).
// Không có âm báo lỗi khi bé đi sai (SPEC mục 3).

let ctx = null;
let enabled = true;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'triangle', vol = 0.18) {
  if (!enabled) return;
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime + start;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const Sound = {
  setEnabled(v) { enabled = v; },
  unlock() { audio(); },
  click() { tone(660, 0, 0.08, 'triangle', 0.1); },
  move() { tone(520, 0, 0.1); tone(700, 0.06, 0.1); },
  star() { [784, 988, 1319].forEach((f, i) => tone(f, i * 0.08, 0.16)); },
  capture() { tone(392, 0, 0.12, 'triangle', 0.14); tone(784, 0.08, 0.18); },
  magic() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.2, 'sine', 0.16)); },
  turn() { tone(1175, 0.2, 0.14, 'sine', 0.08); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.25, 'triangle', 0.18)); },
};
