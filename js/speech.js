// Đọc tiếng Việt bằng Web Speech API có sẵn trong trình duyệt (miễn phí, chạy offline nếu máy có giọng vi-VN).
// Giọng hay nhất: trình duyệt Microsoft Edge có giọng "HoaiMy Online (Natural)" miễn phí.
const Speech = (() => {
  const synth = window.speechSynthesis || null;
  let viVoice = null;
  let enabled = true;
  let last = '';
  let onSay = null;

  function pickVoice() {
    if (!synth) return;
    const vi = synth.getVoices().filter(v => /^vi/i.test(v.lang));
    viVoice =
      vi.find(v => /hoaimy/i.test(v.name)) ||
      vi.find(v => /natural|online/i.test(v.name)) ||
      vi.find(v => /google/i.test(v.name)) ||
      vi[0] || null;
  }

  if (synth) {
    pickVoice();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice;
  }

  function say(text) {
    if (!text) return;
    last = text;
    if (onSay) onSay(text);
    if (!enabled || !synth) return;
    synth.cancel();
    // Chia câu ngắn để tránh lỗi Chrome tự ngắt câu dài.
    text.split(/(?<=[.!?])\s+/).forEach(part => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = 'vi-VN';
      if (viVoice) u.voice = viVoice;
      u.rate = 0.9;
      u.pitch = 1.15;
      synth.speak(u);
    });
  }

  return {
    say,
    repeat() { say(last); },
    stop() { if (synth) synth.cancel(); },
    setEnabled(v) { enabled = v; if (!v) this.stop(); },
    setOnSay(fn) { onSay = fn; },
    supported() { return !!synth; },
    hasVietnamese() { pickVoice(); return !!viVoice; },
    voiceName() { return viVoice ? viVoice.name : null; },
  };
})();
