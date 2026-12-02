// Trò chơi tô màu mặt Rubik: bé học tên màu và tô 3x3 ô giống mẫu.
const RubikGame = (() => {
  const EMPTY = '#d7dde2';

  function faceHtml(pattern, cls) {
    return `<div class="face-grid ${cls}">${pattern.split('').map(k =>
      `<div class="fc" data-k="${k}" style="background:${RUBIK_COLORS[k].hex}"></div>`).join('')}</div>`;
  }

  function cube3dHtml() {
    const faces = { front: 'G', back: 'B', right: 'R', left: 'O', top: 'W', bottom: 'Y' };
    return `<div class="scene"><div class="cube3d">${Object.entries(faces).map(([side, k]) =>
      `<div class="face ${side}" data-k="${k}">${'<i></i>'.repeat(9).replace(/<i>/g, `<i style="background:${RUBIK_COLORS[k].hex}">`)}</div>`
    ).join('')}</div></div>`;
  }

  function create(root, level, opts) {
    const cells = Array(9).fill(null);
    let brush = null;
    let done = false;

    root.innerHTML = `
      <div class="rubik-game">
        <div class="target-box"><div class="cap">Mẫu</div>${faceHtml(level.pattern, 'small target')}</div>
        <div class="arrow">➜</div>
        <div class="face-grid big work">${cells.map((_, i) => `<button class="fc" data-i="${i}" style="background:${EMPTY}"></button>`).join('')}</div>
      </div>
      <p class="lead small">Chọn màu ở dưới, rồi chạm vào ô để tô.</p>
      <div class="palette">${Object.entries(RUBIK_COLORS).map(([k, c]) =>
        `<button class="swatch" data-k="${k}" style="background:${c.hex}" aria-label="${c.name}"></button>`).join('')}</div>
      <div class="game-actions"><button class="btn" id="r-reset">🔄 Làm lại</button></div>`;

    const work = root.querySelector('.work');

    root.querySelectorAll('.swatch').forEach(b => b.onclick = () => {
      brush = b.dataset.k;
      root.querySelectorAll('.swatch').forEach(x => x.classList.toggle('sel', x === b));
      Sound.click();
      Speech.say(RUBIK_COLORS[brush].name);
    });

    root.querySelectorAll('.target .fc').forEach(c => c.onclick = () => {
      Sound.click();
      Speech.say('Ô này ' + RUBIK_COLORS[c.dataset.k].name);
    });

    work.addEventListener('click', e => {
      const cell = e.target.closest('.fc');
      if (!cell || done) return;
      if (!brush) { Sound.bad(); Speech.say('Con chọn một màu ở dưới trước nhé!'); return; }
      const i = +cell.dataset.i;
      cells[i] = brush;
      cell.style.background = RUBIK_COLORS[brush].hex;
      cell.classList.remove('pop'); void cell.offsetWidth; cell.classList.add('pop');
      Sound.move();
      check();
    });

    function check() {
      const pattern = level.pattern.split('');
      if (cells.every((k, i) => k === pattern[i])) {
        done = true;
        setTimeout(opts.onWin, 500);
      } else if (cells.every(Boolean)) {
        Sound.bad();
        Speech.say('Gần đúng rồi! Có ô chưa giống mẫu, con nhìn kỹ nhé!');
        work.querySelectorAll('.fc').forEach((c, i) => {
          if (cells[i] !== pattern[i]) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
        });
      }
    }

    root.querySelector('#r-reset').onclick = () => {
      Sound.click();
      cells.fill(null);
      done = false;
      work.querySelectorAll('.fc').forEach(c => c.style.background = EMPTY);
      Speech.say('Mình tô lại nhé!');
    };

    Speech.say(level.say);
  }

  return { create, faceHtml, cube3dHtml };
})();
