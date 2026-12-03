// Vẽ khối Rubik bằng CSS 3D — kiểu C "Giấy phẳng" (SPEC-rubik 6.4). Không dùng thư viện.
// View chỉ ĐỌC trạng thái khối từ mô hình (rubik-model.js) để vẽ; hướng nhìn (view) giữ riêng, không đổi khối (3.2).

import { MOVES, WHOLE, rotation, applyM, faceIndexOf } from './rubik-model.js';

export const RUBIK_HEX = { W: '#ffffff', Y: '#ffd60a', G: '#2a9d3f', B: '#1e6fd9', R: '#e63946', O: '#fb8500' };
const DIRS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// Xoay hướng nhìn: ◀ mặt trước chạy sang trái; ▶ sang phải; ▲ mặt trước lật lên trên; ▼ lật xuống.
export const VIEW_TURNS = { left: [1, -1], right: [1, 1], up: [0, -1], down: [0, 1] };
// Ba mặt nhìn thấy ở hướng nhìn ban đầu (nghiêng thấy mặt trên, trước, phải).
const VISIBLE = ['0,1,0', '0,0,1', '1,0,0'];

const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]); return r; };
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
// CSS: y hướng xuống → đổi hệ toạ độ bằng ma trận lật F = diag(1, -1, 1).
const FLIP = [1, 0, 0, 0, -1, 0, 0, 0, 1];
const toCss = (m) => mul(mul(FLIP, m), FLIP);
const m3d = (m) => `matrix3d(${m[0]},${m[3]},${m[6]},0,${m[1]},${m[4]},${m[7]},0,${m[2]},${m[5]},${m[8]},0,0,0,0,1)`;
const FACE_TF = {
  '1,0,0': 'rotateY(90deg)', '-1,0,0': 'rotateY(-90deg)', '0,1,0': 'rotateX(90deg)',
  '0,-1,0': 'rotateX(-90deg)', '0,0,1': '', '0,0,-1': 'rotateY(180deg)',
};
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, reduced() ? 0 : ms));
export const T_VIEW = 450;
export const T_TURN = 340;
export const T_WHOLE = 450;
export const T_SLOW = 1600;

/**
 * Tạo khối trong `stage`. opts.onTap({ face, index, color }) khi bé chạm một ô màu.
 * Trả về { render(cube), turn(move, nextCube), rotateView(dir), resetView(), visible(face), dirToShow(face),
 *          highlight(face|null), flashSticker(face, index), get busy }.
 */
export function createCubeView(stage, opts = {}) {
  stage.classList.add('rk-stage');
  stage.innerHTML = '<div class="rk-scene"><div class="rk-cube"></div></div>';
  const root = stage.querySelector('.rk-cube');
  const cubies = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const el = document.createElement('div');
    el.className = 'rk-cubie';
    const faces = {};
    for (const d of DIRS) {
      const i = document.createElement('i');
      i.style.transform = `${FACE_TF[d.join(',')]} translateZ(calc(var(--rk) / 2))`;
      el.appendChild(i);
      faces[d.join(',')] = i;
    }
    root.appendChild(el);
    cubies.push({ pos: [x, y, z], el, faces });
  }
  let cube = null;
  let V = I3.slice();
  let busy = false;
  let hl = null;
  let mask = null; // Set khoá "x,y,z|nx,ny,nz" của các ô được tô; ô khác vẽ xám (SPEC-rubik-that C3)
  let slow = false; // 🐢 quay chậm

  // Co theo cạnh ngắn hơn của khung (ô chọn hình có thể rộng hơn cao).
  const size = () => Math.max(24, Math.round(Math.min(stage.clientWidth, stage.clientHeight || stage.clientWidth) * 0.17));
  function place(cb, extra = '') {
    const s = size();
    cb.el.style.transform = `${extra} translate3d(${cb.pos[0] * s}px, ${-cb.pos[1] * s}px, ${cb.pos[2] * s}px)`;
  }
  function setView() {
    root.style.transform = `rotateX(-28deg) rotateY(-38deg) ${m3d(toCss(V))}`;
    stage.dataset.view = V.join(',');
  }
  function layout() {
    stage.style.setProperty('--rk', `${size() - 2}px`);
    cubies.forEach((cb) => place(cb));
    setView();
  }

  function render(next) {
    cube = next;
    const at = new Map(cube.map((s) => [`${s.p.join(',')}|${s.n.join(',')}`, s]));
    for (const cb of cubies) {
      for (const [dir, i] of Object.entries(cb.faces)) {
        const s = at.get(`${cb.pos.join(',')}|${dir}`);
        if (!s) { i.className = 'rk-body'; delete i.dataset.face; i.style.removeProperty('--c'); continue; }
        const { face, index } = faceIndexOf(s.p, s.n);
        const grey = mask && !mask.has(`${s.p.join(',')}|${s.n.join(',')}`);
        i.className = `rk-st${hl === face ? ' hl' : ''}${grey ? ' masked' : ''}`;
        i.style.setProperty('--c', grey ? '#d3d7db' : RUBIK_HEX[s.c]);
        Object.assign(i.dataset, { face, index: String(index), color: s.c });
      }
    }
    stage.dataset.cube = cube.length ? cubeKey(cube) : '';
  }

  stage.addEventListener('click', (e) => {
    const i = e.target.closest('i.rk-st');
    if (!i || busy) return;
    opts.onTap?.({ face: i.dataset.face, index: Number(i.dataset.index), color: i.dataset.color, el: i });
  });

  async function turn(m, next, nextMask) {
    if (busy) return false;
    busy = true;
    stage.classList.toggle('slow', slow);
    // Xoay một tầng (U, R'…) hoặc quay CẢ khối (y, x', z…: mọi viên cùng quay, chậm hơn một chút, không viền sáng).
    const whole = WHOLE[m];
    const { axis, layer, q } = whole ?? MOVES[m];
    const moving = whole ? cubies : cubies.filter((cb) => cb.pos[axis] === layer);
    const axisCss = [axis === 0 ? 1 : 0, axis === 1 ? -1 : 0, axis === 2 ? 1 : 0];
    if (!reduced()) {
      moving.forEach((cb) => { cb.el.classList.add(whole ? 'rk-whole' : 'rk-turning'); place(cb, 'rotate3d(1,0,0,0deg)'); });
      void root.offsetWidth;
      moving.forEach((cb) => { cb.el.classList.add('rk-anim'); place(cb, `rotate3d(${axisCss.join(',')},${-q * 90}deg)`); });
      await wait(slow ? T_SLOW : whole ? T_WHOLE : T_TURN);
      moving.forEach((cb) => { cb.el.classList.remove('rk-anim', 'rk-turning', 'rk-whole'); place(cb); });
    }
    if (nextMask !== undefined) mask = nextMask;
    render(next);
    busy = false;
    return true;
  }

  async function rotateView(dir) {
    if (busy) return false;
    busy = true;
    const [axis, q] = VIEW_TURNS[dir];
    V = mul(rotation(axis, q), V);
    setView();
    await wait(T_VIEW);
    busy = false;
    return true;
  }
  async function resetView() {
    if (V.join() === I3.join()) return;
    busy = true;
    V = I3.slice();
    setView();
    await wait(T_VIEW);
    busy = false;
  }
  const worldNormal = (face) => applyM(V, { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] }[face]);
  const visible = (face) => VISIBLE.includes(worldNormal(face).join(','));
  /** Nút xoay hướng nhìn giúp thấy mặt `face` (ưu tiên một lần bấm). */
  function dirToShow(face) {
    const n = { U: [0, 1, 0], D: [0, -1, 0], F: [0, 0, 1], B: [0, 0, -1], R: [1, 0, 0], L: [-1, 0, 0] }[face];
    for (const [dir, [axis, q]] of Object.entries(VIEW_TURNS)) {
      if (VISIBLE.includes(applyM(mul(rotation(axis, q), V), n).join(','))) return dir;
    }
    return 'left';
  }
  function highlight(face) {
    hl = face;
    root.querySelectorAll('i.rk-st').forEach((i) => i.classList.toggle('hl', i.dataset.face === face));
  }
  function flashSticker(face, index) {
    root.querySelectorAll('i.rk-st.flash').forEach((i) => i.classList.remove('flash'));
    const i = root.querySelector(`i.rk-st[data-face="${face}"][data-index="${index}"]`);
    i?.classList.add('flash');
    setTimeout(() => i?.classList.remove('flash'), 2400);
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(layout) : null;
  ro?.observe(stage);
  layout();
  return {
    render, turn, rotateView,
    /** Chỉ tô các ô trong `set` (null = tô hết). Vẽ lại ngay nếu đã có khối. */
    setMask(set) { mask = set; if (cube) render(cube); },
    setSlow(v) { slow = Boolean(v); },
    get slow() { return slow; }, resetView, visible, dirToShow, highlight, flashSticker,
    get busy() { return busy; },
    get cube() { return cube; },
    destroy() { ro?.disconnect(); },
  };
}

/** Khoá ngắn gọn của khối để test so sánh (6 mặt × 9 ô). */
export function cubeKey(cube) {
  const order = ['U', 'F', 'R', 'D', 'B', 'L'];
  const f = Object.fromEntries(order.map((k) => [k, Array(9)]));
  for (const s of cube) { const { face, index } = faceIndexOf(s.p, s.n); f[face][index] = s.c; }
  return order.map((k) => f[k].join('')).join(' ');
}
