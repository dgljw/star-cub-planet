/* 星崽星球 · 三款小游戏 */
(function () {
  var S = window.SC;

  function shuffle (a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  S.gameResult = function (coins, xp, won) {
    var st = S.state;
    st.counters.gamesPlayed += 1;
    if (won) st.counters.gamesWon += 1;
    S.addCoins(coins);
    S.addXp(xp);
    S.taskProgress('game');
    S.toast('获得 ' + coins + ' 星币、' + xp + ' 经验', '🎁');
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  function showResult (box, title, text, coins, xp, won) {
    box.innerHTML = '<h3>' + title + '</h3>' +
      '<div class="result-emoji">🎁</div>' +
      '<p class="result-text">' + text + '</p>' +
      '<p class="result-reward">+' + coins + ' 星币 · +' + xp + ' 经验</p>' +
      '<button class="btn wide" id="rOk">开心收下</button>';
    box.querySelector('#rOk').addEventListener('click', function () {
      S.gameResult(coins, xp, won);
      S.closeModal();
    });
  }

  /* ---------- 记忆翻牌 ---------- */
  S.openMemory = function () {
    var box = S.openModal('<h3>🎴 记忆翻牌</h3><div class="g-info">步数 <b id="memMoves">0</b></div><div class="mem-grid" id="memGrid"></div>');
    var my = S.modalToken;
    var emojis = ['🍎', '⭐', '🌙', '🎈', '', '', '🐟', '🎁'];
    var cards = shuffle(emojis.concat(emojis));
    var first = null, lock = false, matched = 0, moves = 0;
    var grid = box.querySelector('#memGrid');

    function finish () {
      var coins = Math.max(12, 46 - moves);
      setTimeout(function () {
        if (S.modalToken !== my) return;
        showResult(box, '🎴 记忆翻牌', '用 ' + moves + ' 步完成配对！', coins, 15, true);
      }, 450);
    }

    function flip (c) {
      if (lock || c.classList.contains('open') || c.classList.contains('done')) return;
      c.classList.add('open');
      S.sfx('click');
      if (!first) { first = c; return; }
      moves += 1;
      var mv = box.querySelector('#memMoves');
      if (mv) mv.textContent = moves;
      if (first.getAttribute('data-em') === c.getAttribute('data-em')) {
        first.classList.add('done');
        c.classList.add('done');
        first = null;
        matched += 2;
        S.sfx('pop');
        if (matched === cards.length) finish();
      } else {
        lock = true;
        var a = first;
        first = null;
        setTimeout(function () {
          if (S.modalToken !== my) return;
          a.classList.remove('open');
          c.classList.remove('open');
          lock = false;
        }, 650);
      }
    }

    cards.forEach(function (em) {
      var c = S.el('div', 'mem-card');
      c.setAttribute('data-em', em);
      c.appendChild(S.el('div', 'mem-face back', '✦'));
      c.appendChild(S.el('div', 'mem-face front', em));
      c.addEventListener('click', function () { flip(c); });
      grid.appendChild(c);
    });
  };

  /* ---------- 接星星 ---------- */
  S.openCatch = function () {
    var box = S.openModal('<h3>⭐ 接星星</h3><div class="g-info">时间 <b id="cTime">30</b>s · 得分 <b id="cScore">0</b></div><div class="catch-area" id="cArea"></div><p class="hint">点击落下的星星，小心别点到 💣！</p>');
    var my = S.modalToken;
    var area = box.querySelector('#cArea');
    var score = 0;
    var endAt = Date.now() + 30000;

    var spawn = setInterval(function () {
      if (S.modalToken !== my) { clearInterval(spawn); return; }
      var bomb = Math.random() < 0.18;
      var st = S.el('span', 'catch-star' + (bomb ? ' bomb' : ''), bomb ? '💣' : S.pick(['⭐', '🌟', '💫']));
      st.style.left = (4 + Math.random() * 86) + '%';
      st.style.top = '-40px';
      var H = area.clientHeight || 340;
      var anim = st.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(' + (H + 60) + 'px)' }],
        { duration: 2600 + Math.random() * 1600, easing: 'linear' }
      );
      anim.onfinish = function () { st.remove(); };
      st.addEventListener('click', function () {
        if (S.modalToken !== my) return;
        if (bomb) {
          score = Math.max(0, score - 2);
          S.sfx('click');
          area.classList.remove('shake');
          void area.offsetWidth;
          area.classList.add('shake');
        } else {
          score += 1;
          S.sfx('pop');
        }
        var sc = box.querySelector('#cScore');
        if (sc) sc.textContent = score;
        st.remove();
      });
      area.appendChild(st);
    }, 600);

    var timer = setInterval(function () {
      if (S.modalToken !== my) { clearInterval(timer); return; }
      var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      var tEl = box.querySelector('#cTime');
      if (tEl) tEl.textContent = left;
      if (left <= 0) {
        clearInterval(timer);
        clearInterval(spawn);
        showResult(box, '⭐ 接星星', '接到了 ' + score + ' 颗星星！', score * 2, score, score > 0);
      }
    }, 250);

    S._modalCleanup = function () { clearInterval(spawn); clearInterval(timer); };
  };

  /* ---------- 口算冲刺 ---------- */
  S.openMath = function () {
    var box = S.openModal('<h3>🧮 口算冲刺</h3><div class="g-info">时间 <b id="mTime">60</b>s · 答对 <b id="mScore">0</b></div><div class="math-q" id="mQ"></div><input id="mIn" class="input" type="number" inputmode="numeric" placeholder="输入答案" autocomplete="off"><div class="row"><button class="btn wide" id="mOk">提交</button></div>');
    var my = S.modalToken;
    var score = 0, ans = 0;
    var endAt = Date.now() + 60000;

    function newQ () {
      var op = S.pick(['+', '-', '×']);
      var a, b;
      if (op === '×') { a = 2 + Math.floor(Math.random() * 8); b = 2 + Math.floor(Math.random() * 8); }
      else {
        a = 5 + Math.floor(Math.random() * 40);
        b = 2 + Math.floor(Math.random() * 30);
        if (op === '-' && b > a) { var t = a; a = b; b = t; }
      }
      ans = op === '+' ? a + b : (op === '-' ? a - b : a * b);
      var q = box.querySelector('#mQ');
      if (q) q.textContent = a + ' ' + op + ' ' + b + ' = ?';
    }
    newQ();

    var inp = box.querySelector('#mIn');
    function submit () {
      if (S.modalToken !== my) return;
      var v = parseInt(inp.value, 10);
      if (isNaN(v)) return;
      if (v === ans) {
        score += 1;
        S.sfx('pop');
        var sc = box.querySelector('#mScore');
        if (sc) sc.textContent = score;
        newQ();
      } else {
        S.sfx('click');
        inp.classList.remove('shake');
        void inp.offsetWidth;
        inp.classList.add('shake');
      }
      inp.value = '';
      inp.focus();
    }
    box.querySelector('#mOk').addEventListener('click', submit);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });

    var timer = setInterval(function () {
      if (S.modalToken !== my) { clearInterval(timer); return; }
      var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      var tEl = box.querySelector('#mTime');
      if (tEl) tEl.textContent = left;
      if (left <= 0) {
        clearInterval(timer);
        showResult(box, '🧮 口算冲刺', '答对了 ' + score + ' 题！', score * 3, score * 2, score > 0);
      }
    }, 250);

    S._modalCleanup = function () { clearInterval(timer); };
  };
})();
