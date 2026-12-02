// Trò chơi "Lấy ngôi sao": bé điều khiển 1 quân cờ đi đúng luật để lấy sao và ăn quân đen.
// ︎ ép hiển thị dạng chữ (không biến thành emoji) trên điện thoại.
const GLYPH_FILLED = { K: '♚︎', Q: '♛︎', R: '♜︎', B: '♝︎', N: '♞︎', P: '♟︎' };
const GLYPH_OUTLINE = { K: '♔︎', Q: '♕︎', R: '♖︎', B: '♗︎', N: '♘︎', P: '♙︎' };

function whitePieceHtml(p) {
  return `<span class="pc white"><b>${GLYPH_FILLED[p]}</b><i>${GLYPH_OUTLINE[p]}</i></span>`;
}
function blackPieceHtml(p) {
  return `<span class="pc black">${GLYPH_FILLED[p]}</span>`;
}

const ChessGame = (() => {
  const DIRS = {
    R: [[1, 0], [-1, 0], [0, 1], [0, -1]],
    B: [[1, 1], [1, -1], [-1, 1], [-1, -1]],
  };
  DIRS.Q = DIRS.R.concat(DIRS.B);
  const KNIGHT = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];

  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const has = (list, sq) => list.some(x => same(x, sq));

  function legalMoves(piece, pos, size, enemies, moved) {
    const [r, c] = pos;
    const inside = (y, x) => y >= 0 && x >= 0 && y < size && x < size;
    const isEnemy = (y, x) => has(enemies, [y, x]);
    const res = [];

    if (DIRS[piece]) {
      for (const [dr, dc] of DIRS[piece]) {
        let y = r + dr, x = c + dc;
        while (inside(y, x)) {
          res.push([y, x]);
          if (isEnemy(y, x)) break; // không đi xuyên qua quân khác
          y += dr; x += dc;
        }
      }
    } else if (piece === 'K') {
      for (let dr = -1; dr <= 1; dr++)
        for (let dc = -1; dc <= 1; dc++)
          if ((dr || dc) && inside(r + dr, c + dc)) res.push([r + dr, c + dc]);
    } else if (piece === 'N') {
      for (const [dr, dc] of KNIGHT) if (inside(r + dr, c + dc)) res.push([r + dr, c + dc]);
    } else if (piece === 'P') {
      if (inside(r - 1, c) && !isEnemy(r - 1, c)) {
        res.push([r - 1, c]);
        if (!moved && inside(r - 2, c) && !isEnemy(r - 2, c)) res.push([r - 2, c]);
      }
      for (const dc of [-1, 1]) if (isEnemy(r - 1, c + dc)) res.push([r - 1, c + dc]);
    }
    return res;
  }

  function drawBoard(el, s) {
    el.style.setProperty('--n', s.size);
    let html = '';
    for (let r = 0; r < s.size; r++) {
      for (let c = 0; c < s.size; c++) {
        const sq = [r, c];
        const cls = ['sq', (r + c) % 2 ? 'dark' : 'light'];
        let inner = '';
        if (has(s.stars, sq)) inner += '<span class="star">⭐</span>';
        if (has(s.enemies, sq)) {
          const e = s.enemies.find(x => same(x, sq));
          inner += blackPieceHtml(e[2] || 'P');
        }
        if (same(s.pos, sq)) {
          inner += whitePieceHtml(s.piece);
          cls.push('me');
          if (s.pop) cls.push('pop');
        }
        if (s.showMoves && has(s.moves, sq)) cls.push(has(s.enemies, sq) ? 'can-eat' : 'can');
        html += `<div class="${cls.join(' ')}" data-r="${r}" data-c="${c}">${inner}</div>`;
      }
    }
    el.innerHTML = html;
  }

  function renderDemo(el, lesson) {
    const size = 5;
    const isPawn = lesson.piece === 'P';
    const pos = isPawn ? [4, 2] : [2, 2];
    const enemies = isPawn ? [[3, 1, 'P'], [3, 3, 'P']] : [];
    el.className = 'board demo';
    drawBoard(el, {
      size, pos, piece: lesson.piece, stars: [], enemies,
      moves: legalMoves(lesson.piece, pos, size, enemies, false), showMoves: true,
    });
  }

  function create(root, lesson, level, opts) {
    root.innerHTML = `
      <div class="hud" id="hud"></div>
      <div class="board" id="board"></div>
      <div class="game-actions">
        <button class="btn" id="hint">💡 Gợi ý</button>
        <button class="btn" id="restart">🔄 Chơi lại</button>
      </div>`;
    const board = root.querySelector('#board');
    const hud = root.querySelector('#hud');
    let s;

    function init() {
      s = {
        size: level.size,
        piece: lesson.piece,
        pos: level.start.slice(),
        stars: level.stars.map(x => x.slice()),
        enemies: (level.enemies || []).map(x => x.slice()),
        moved: false, wrong: 0, forceHint: false, done: false, pop: false,
      };
      draw();
    }

    function moves() { return legalMoves(s.piece, s.pos, s.size, s.enemies, s.moved); }

    function draw() {
      s.moves = moves();
      s.showMoves = level.hints !== false || s.wrong >= 2 || s.forceHint;
      drawBoard(board, s);
      hud.innerHTML =
        `<span class="chip">⭐ còn ${s.stars.length}</span>` +
        (s.enemies.length || (level.enemies || []).length ? `<span class="chip">${blackPieceHtml('P')} còn ${s.enemies.length}</span>` : '');
    }

    function stuck() {
      if (!moves().length) return true;
      if (s.piece === 'P') return s.stars.concat(s.enemies).some(t => t[0] >= s.pos[0]);
      return false;
    }

    board.addEventListener('click', e => {
      const cell = e.target.closest('.sq');
      if (!cell || s.done) return;
      const sq = [+cell.dataset.r, +cell.dataset.c];

      if (same(sq, s.pos)) { Sound.click(); Speech.say(lesson.howTo); return; }

      if (!has(moves(), sq)) {
        s.wrong++;
        Sound.bad();
        draw();
        board.querySelector('.me').classList.add('shake');
        Speech.say(s.wrong === 2 && level.hints === false ? lesson.wrong + ' Con nhìn các chấm xanh nhé.' : lesson.wrong);
        return;
      }

      // Đi hợp lệ
      s.pos = sq; s.moved = true; s.pop = true;
      let msg = null;
      const ei = s.enemies.findIndex(x => same(x, sq));
      const si = s.stars.findIndex(x => same(x, sq));
      if (ei >= 0) { s.enemies.splice(ei, 1); Sound.capture(); msg = 'Ăn quân đen rồi! Giỏi quá!'; }
      if (si >= 0) { s.stars.splice(si, 1); Sound.star(); }
      if (ei < 0 && si < 0) Sound.move();
      if (s.piece === 'P' && sq[0] === 0) {
        s.piece = 'Q';
        Sound.magic();
        msg = 'Ồ! Quân Tốt đi đến cuối bàn cờ đã biến thành quân Hậu! Hậu rất mạnh đấy!';
      }
      draw();
      s.pop = false;

      if (!s.stars.length && !s.enemies.length) {
        s.done = true;
        setTimeout(opts.onWin, 650);
      } else if (stuck()) {
        s.done = true;
        Speech.say('Ồ, quân Tốt không đi lùi được. Mình chơi lại màn này nhé!');
        setTimeout(init, 3500);
      } else if (msg) {
        Speech.say(msg);
      } else if (si >= 0) {
        Speech.say(PRAISE[Math.floor(Math.random() * PRAISE.length)]);
      }
    });

    root.querySelector('#hint').onclick = () => {
      Sound.click();
      s.forceHint = true;
      draw();
      Speech.say(`Các chấm xanh là chỗ quân ${PIECE_NAME[s.piece]} đi được.`);
    };
    root.querySelector('#restart').onclick = () => { Sound.click(); init(); Speech.say('Mình chơi lại nhé!'); };

    init();
    const target = (level.enemies || []).length ? ' và ăn hết quân đen' : '';
    Speech.say(level.say || `Con đưa quân ${lesson.name} đi lấy hết ngôi sao${target} nhé!`);
  }

  return { create, renderDemo, legalMoves };
})();

const PIECE_NAME = { K: 'Vua', Q: 'Hậu', R: 'Xe', B: 'Tượng', N: 'Mã', P: 'Tốt' };
