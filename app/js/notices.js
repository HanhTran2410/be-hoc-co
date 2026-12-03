// Báo có bản app mới (giống kid-english): kiểm tra số phiên bản trong sw.js trên mạng lúc mở app,
// khi quay lại app và mỗi 30 phút. Cần mạng; lỗi / offline thì im lặng, giữ kết quả cũ.

const CHECK_EVERY_MS = 30 * 60_000;

/** Số phiên bản trong sw.js ("const VERSION = '0.10.0'"). */
export const parseSwVersion = (text) => String(text ?? '').match(/const VERSION = '([\d.]+)'/)?.[1] ?? null;

/** a mới hơn b (so từng số: 0.10.0 > 0.9.9). */
export function isNewer(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d > 0;
  }
  return false;
}

const state = { update: null };
const listeners = new Set();
export const notices = () => state;
export function onNotices(fn) { listeners.add(fn); return () => listeners.delete(fn); }
const emit = () => { for (const fn of [...listeners]) fn(state); };

/** Kiểm tra bản mới so với `current`. Trả về số phiên bản mới hoặc null. */
export async function checkUpdate(current, fetchFn = (...a) => fetch(...a)) {
  try {
    const res = await fetchFn(`sw.js?v=${Date.now()}`, { cache: 'no-store' });
    const v = res.ok ? parseSwVersion(await res.text()) : null;
    state.update = v && isNewer(v, current) ? v : null;
  } catch {
    // offline: giữ kết quả cũ
  }
  emit();
  return state.update;
}

/** Áp dụng bản mới: service worker mới đã tải xong thì cho nhận quyền (trang tự tải lại); chưa thì nhờ tải rồi tải lại trang. */
export async function applyUpdate(reg) {
  if (reg?.waiting) { reg.waiting.postMessage({ type: 'SKIP_WAITING' }); return; }
  try { await reg?.update(); } catch { /* bỏ qua */ }
  if (reg?.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
  else location.reload();
}

/** Bắt đầu kiểm tra định kỳ (gọi một lần lúc mở app). */
export function startNotices(current) {
  const run = () => checkUpdate(current).catch(() => {});
  setTimeout(run, 2000);
  setInterval(run, CHECK_EVERY_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') run(); });
}
