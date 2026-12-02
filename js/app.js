(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const $app = $('#app'), $title = $('#title'), $back = $('#btn-back');
  const $sound = $('#btn-sound'), $bubble = $('#bubble'), $owl = $('#owl');

  // ---------- Lưu trữ (trên máy, không cần server) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } },
  };
  const Progress = {
    all() { return store.get('bhc-progress', {}); },
    done(id) { return this.all()[id] || []; },
    isDone(id, i) { return this.done(id).includes(i); },
    complete(id, i) {
      const p = this.all();
      p[id] = [...new Set([...(p[id] || []), i])];
      store.set('bhc-progress', p);
    },
    reset() { store.set('bhc-progress', {}); },
  };

  // ---------- Tiếng ----------
  let soundOn = store.get('bhc-sound', true);
  function applySound() {
    Sound.setEnabled(soundOn);
    Speech.setEnabled(soundOn);
    $sound.textContent = soundOn ? '🔊' : '🔇';
  }
  $sound.onclick = () => {
    soundOn = !soundOn;
    store.set('bhc-sound', soundOn);
    applySound();
    if (soundOn) { Sound.click(); Speech.say('Đã bật tiếng!'); }
  };
  applySound();

  let bubbleTimer;
  Speech.setOnSay(text => {
    $bubble.textContent = text;
    $bubble.classList.add('show');
    $owl.classList.add('talk');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      $bubble.classList.remove('show');
      $owl.classList.remove('talk');
    }, Math.max(3000, text.length * 85));
  });
  $owl.onclick = () => { Sound.click(); Speech.repeat(); };
  $bubble.onclick = () => $bubble.classList.remove('show');

  // ---------- Điều hướng ----------
  let stack = [];
  function go(name, ...args) { stack.push({ name, args }); render(); }
  function replace(name, ...args) { stack.pop(); go(name, ...args); }
  function resetTo(name, ...args) { stack = []; go(name, ...args); }
  function backTo(name) {
    while (stack.length > 1 && stack[stack.length - 1].name !== name) stack.pop();
    render();
  }
  $back.onclick = () => { Sound.click(); if (stack.length > 1) { stack.pop(); render(); } };

  function render() {
    Speech.stop();
    const { name, args } = stack[stack.length - 1];
    $back.classList.toggle('hidden', stack.length <= 1);
    document.body.classList.toggle('on-splash', name === 'splash');
    $app.innerHTML = '';
    $app.className = 'screen screen-' + name;
    Screens[name](...args);
    window.scrollTo(0, 0);
  }
  const setTitle = t => { $title.textContent = t; };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const lessonById = id => CHESS_LESSONS.find(l => l.id === id);

  // ---------- Hiệu ứng chiến thắng ----------
  function confetti() {
    const box = document.createElement('div');
    box.className = 'confetti';
    const items = ['⭐', '🎉', '🌟', '🎈', '✨', '💖'];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('span');
      s.textContent = items[i % items.length];
      s.style.left = Math.random() * 100 + '%';
      s.style.animationDelay = Math.random() * 0.7 + 's';
      s.style.fontSize = 18 + Math.random() * 24 + 'px';
      box.appendChild(s);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4000);
  }

  function showWin({ text, nextLabel, onNext, onReplay }) {
    const ov = document.createElement('div');
    ov.className = 'overlay';
    ov.innerHTML = `
      <div class="win-card">
        <div class="trophy">🏆</div>
        <h2>${pick(PRAISE)}</h2>
        <div class="stars-big">⭐⭐⭐</div>
        <div class="row">
          <button class="btn" data-a="replay">🔄 Chơi lại</button>
          <button class="btn primary big" data-a="next">${nextLabel} ▶</button>
        </div>
      </div>`;
    $app.appendChild(ov);
    $('[data-a=replay]', ov).onclick = () => { Sound.click(); onReplay(); };
    $('[data-a=next]', ov).onclick = () => { Sound.click(); onNext(); };
    confetti();
    Sound.win();
    Speech.say(text);
  }

  function voiceWarnHtml() {
    return `<div class="notice">⚠️ Máy chưa có giọng đọc tiếng Việt nên bạn Cú chỉ hiện chữ.
      <br>Cách sửa nhanh: mở bằng trình duyệt <b>Microsoft Edge</b> (có giọng HoaiMy miễn phí),
      hoặc trên Android cài <b>Google Text-to-Speech</b> và tải tiếng Việt. Xem thêm ở Góc bố mẹ.</div>`;
  }

  function miniFace(pattern) { return RubikGame.faceHtml(pattern, 'mini'); }

  // ---------- Các màn hình ----------
  const Screens = {
    splash() {
      setTitle('');
      $app.innerHTML = `
        <div class="splash">
          <div class="splash-owl">🦉</div>
          <h1 class="logo">Bé Học Cờ</h1>
          <p class="sub">Cờ vua & Rubik cho bé 5–6 tuổi</p>
          <button class="btn huge primary" id="start">▶ Bắt đầu</button>
        </div>`;
      // Trình duyệt chỉ cho phát tiếng sau khi người dùng chạm lần đầu → cần nút Bắt đầu.
      $('#start').onclick = () => {
        Sound.click();
        resetTo('home');
        Speech.say('Xin chào bé! Mình là bạn Cú. Con muốn chơi Cờ Vua hay Rubik nào?');
      };
    },

    home() {
      setTitle('Bé Học Cờ');
      $app.innerHTML = `
        <div class="menu">
          <button class="big-card card-chess" id="go-chess">
            <span class="big-ic">${whitePieceHtml('N')}</span><span class="lbl">Cờ Vua</span>
          </button>
          <button class="big-card card-rubik" id="go-rubik">
            <span class="big-ic">${miniFace('RGBYWOGRB')}</span><span class="lbl">Rubik</span>
          </button>
        </div>
        <div id="voice-warn"></div>
        <button class="btn ghost" id="go-parents">👨‍👩‍👧 Góc bố mẹ</button>`;
      $('#go-chess').onclick = () => { Sound.click(); go('chessMap'); };
      $('#go-rubik').onclick = () => { Sound.click(); go('rubikHome'); };
      $('#go-parents').onclick = () => { Sound.click(); go('parents'); };
      setTimeout(() => {
        const w = $('#voice-warn');
        if (w && !Speech.hasVietnamese()) w.innerHTML = voiceWarnHtml();
      }, 1500);
    },

    chessMap() {
      setTitle('Cờ Vua');
      const cards = CHESS_LESSONS.map((l, i) => {
        const done = Progress.done(l.id).length, total = l.levels.length;
        return `
          <button class="lesson-card" data-id="${l.id}" style="--c:${l.color}">
            <span class="num">${i + 1}</span>
            <span class="glyph">${whitePieceHtml(l.piece)}</span>
            <span class="name">${l.name}</span>
            <span class="stars">${'⭐'.repeat(done)}<span class="off">${'☆'.repeat(total - done)}</span></span>
          </button>`;
      }).join('');
      $app.innerHTML = `<p class="lead">Chọn một quân cờ để học nhé!</p><div class="lesson-grid">${cards}</div>`;
      $$('.lesson-card').forEach(b => b.onclick = () => { Sound.click(); go('chessIntro', b.dataset.id); });
      Speech.say('Con chọn một quân cờ để học nhé!');
    },

    chessIntro(id) {
      const l = lessonById(id);
      setTitle('Quân ' + l.name);
      const lv = l.levels.map((_, i) => {
        const d = Progress.isDone(id, i);
        return `<button class="lvl ${d ? 'done' : ''}" data-i="${i}">${d ? '⭐' : i + 1}</button>`;
      }).join('');
      $app.innerHTML = `
        <div class="intro" style="--c:${l.color}">
          <div class="intro-top">
            <div class="intro-glyph">${whitePieceHtml(l.piece)}</div>
            <ul class="intro-text">${l.intro.map(t => `<li>${t}</li>`).join('')}</ul>
          </div>
          <p class="demo-cap">Chấm xanh là chỗ quân ${l.name} đi được:</p>
          <div id="demo"></div>
          <div class="row">
            <button class="btn" id="listen">🔊 Nghe lại</button>
            <button class="btn primary big" id="play">▶ Chơi thôi!</button>
          </div>
          <div class="level-pick"><span>Màn chơi:</span>${lv}</div>
        </div>`;
      ChessGame.renderDemo($('#demo'), l);
      const speak = () => Speech.say(l.intro.join(' '));
      $('#listen').onclick = () => { Sound.click(); speak(); };
      $$('.intro-text li').forEach(li => li.onclick = () => Speech.say(li.textContent));
      $('#play').onclick = () => {
        Sound.click();
        const next = l.levels.findIndex((_, i) => !Progress.isDone(id, i));
        go('chessLevel', id, next < 0 ? 0 : next);
      };
      $$('.lvl').forEach(b => b.onclick = () => { Sound.click(); go('chessLevel', id, +b.dataset.i); });
      speak();
    },

    chessLevel(id, i) {
      const l = lessonById(id);
      setTitle(`${l.name} · Màn ${i + 1}/${l.levels.length}`);
      ChessGame.create($app, l, l.levels[i], {
        onWin() {
          Progress.complete(id, i);
          const last = i + 1 >= l.levels.length;
          showWin({
            text: last ? `Hoan hô! Con đã học xong quân ${l.name}!` : `${pick(PRAISE)} Con đã qua màn ${i + 1}!`,
            nextLabel: last ? 'Học quân khác' : 'Màn tiếp',
            onNext: () => last ? backTo('chessMap') : replace('chessLevel', id, i + 1),
            onReplay: () => replace('chessLevel', id, i),
          });
        },
      });
    },

    rubikHome() {
      setTitle('Rubik');
      const chips = Object.entries(RUBIK_COLORS).map(([k, c]) =>
        `<button class="swatch" data-k="${k}" style="background:${c.hex}" aria-label="${c.name}"></button>`).join('');
      const cards = RUBIK_LEVELS.map((lv, i) => `
        <button class="lesson-card rubik-card" data-i="${i}">
          <span class="num">${i + 1}</span>
          ${miniFace(lv.pattern)}
          <span class="name">${lv.name}</span>
          <span class="stars">${Progress.isDone('rubik', i) ? '⭐' : '<span class="off">☆</span>'}</span>
        </button>`).join('');
      $app.innerHTML = `
        <div class="rubik-home">
          ${RubikGame.cube3dHtml()}
          <p class="lead">Rubik có 6 mặt, mỗi mặt một màu. Chạm vào màu để nghe tên nhé!</p>
          <div class="palette">${chips}</div>
          <h3>Trò chơi tô màu</h3>
          <div class="lesson-grid">${cards}</div>
        </div>`;
      $$('.palette .swatch, .cube3d .face').forEach(el => el.onclick = () => {
        Sound.click();
        Speech.say(RUBIK_COLORS[el.dataset.k].name);
      });
      $$('.rubik-card').forEach(b => b.onclick = () => { Sound.click(); go('rubikLevel', +b.dataset.i); });
      Speech.say('Đây là khối Rubik. Rubik có sáu mặt, mỗi mặt một màu: trắng, vàng, đỏ, cam, xanh dương và xanh lá. Con chọn một trò tô màu nhé!');
    },

    rubikLevel(i) {
      const lv = RUBIK_LEVELS[i];
      setTitle(`Rubik · ${lv.name}`);
      RubikGame.create($app, lv, {
        onWin() {
          Progress.complete('rubik', i);
          const last = i + 1 >= RUBIK_LEVELS.length;
          showWin({
            text: last ? 'Hoan hô! Con đã tô xong tất cả các mặt Rubik!' : `${pick(PRAISE)} Con tô giống hệt mẫu!`,
            nextLabel: last ? 'Về trang Rubik' : 'Mẫu tiếp',
            onNext: () => last ? backTo('rubikHome') : replace('rubikLevel', i + 1),
            onReplay: () => replace('rubikLevel', i),
          });
        },
      });
    },

    parents() {
      setTitle('Góc bố mẹ');
      const voice = Speech.hasVietnamese()
        ? `✅ Đang dùng giọng: <b>${Speech.voiceName()}</b>`
        : (Speech.supported() ? '❌ Chưa có giọng tiếng Việt trên máy này.' : '❌ Trình duyệt không hỗ trợ đọc giọng nói.');
      $app.innerHTML = `
        <div class="parents">
          <h3>🎯 Mục tiêu</h3>
          <p>Bé làm quen cách đi của từng quân cờ qua trò "lấy ngôi sao", và học tên màu qua trò tô mặt Rubik. Mỗi màn chỉ 1–3 phút.</p>
          <h3>👨‍👩‍👧 Gợi ý chơi cùng con</h3>
          <ul>
            <li>Mỗi ngày 10–15 phút là đủ. Dừng khi bé còn đang vui.</li>
            <li>Ngồi cạnh bé ở vài buổi đầu, khen khi bé làm đúng.</li>
            <li>Sau khi học trên máy, bày bàn cờ thật cho bé cầm quân đi thử.</li>
            <li>Học xong 6 quân: chơi "chỉ Tốt" (8 Tốt mỗi bên, ai lên cuối bàn trước thì thắng).</li>
            <li>Tên gọi khác: Tượng còn gọi là Tịnh, Mã còn gọi là Ngựa.</li>
          </ul>
          <h3>🔊 Giọng đọc tiếng Việt</h3>
          <p>${voice}</p>
          <button class="btn" id="test-voice">🔊 Nghe thử</button>
          <ul>
            <li><b>Máy tính:</b> dùng trình duyệt Microsoft Edge (giọng HoaiMy rất tự nhiên, miễn phí). Hoặc Windows: Cài đặt → Thời gian & ngôn ngữ → Giọng nói → thêm Tiếng Việt.</li>
            <li><b>Android:</b> cài "Google Text-to-Speech" (Dịch vụ lời nói của Google) và tải gói tiếng Việt.</li>
            <li><b>iPhone/iPad:</b> Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Việt → tải giọng Linh.</li>
          </ul>
          <h3>📱 Cài như ứng dụng</h3>
          <p>Mở trang web trên điện thoại → menu trình duyệt → "Thêm vào màn hình chính". Lần sau mở không cần mạng.</p>
          <h3>♻️ Tiến độ</h3>
          <button class="btn danger" id="reset">Xoá tiến độ của bé</button>
        </div>`;
      $('#test-voice').onclick = () => Speech.say('Xin chào bé! Mình là bạn Cú. Mình cùng học cờ vua nhé!');
      $('#reset').onclick = () => {
        if (confirm('Xoá toàn bộ ngôi sao bé đã đạt được?')) { Progress.reset(); Speech.say('Đã xoá tiến độ.'); }
      };
    },
  };

  // ---------- Chạy offline (PWA) ----------
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  resetTo('splash');
})();
