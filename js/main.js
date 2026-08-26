/* 星崽星球 · 主入口（提示 / 音效 / 弹窗 / 循环 / 引导） */
(function () {
  var S = window.SC;

  /* ---------- 轻提示 ---------- */
  S.toast = function (msg, icon) {
    var root = document.getElementById('toastRoot');
    if (!root) return;
    var t = S.el('div', 'toast', (icon ? icon + ' ' : '') + msg);
    root.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { t.remove(); }, 300);
    }, 2400);
    while (root.children.length > 4) root.firstChild.remove();
  };

  /* ---------- WebAudio 音效 ---------- */
  S.sfx = function (name) {
    if (!S.state || !S.state.settings.sound) return;
    try {
      S._ac = S._ac || new (window.AudioContext || window.webkitAudioContext)();
      var ac = S._ac;
      if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime;
      var o = ac.createOscillator(), g = ac.createGain();
      o.connect(g); g.connect(ac.destination);
      var dur = 0.12;
      if (name === 'pop') { o.type = 'sine'; o.frequency.setValueAtTime(520, t); dur = 0.12; }
      else if (name === 'coin') { o.type = 'triangle'; o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(1319, t + 0.08); dur = 0.18; }
      else if (name === 'win') { o.type = 'triangle'; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.1); o.frequency.setValueAtTime(1100, t + 0.2); dur = 0.32; }
      else { o.type = 'square'; o.frequency.setValueAtTime(300, t); dur = 0.06; }
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.start(t); o.stop(t + dur + 0.05);
    } catch (e) { /* 无音频环境时静默 */ }
  };

  /* ---------- 弹窗 ---------- */
  S.modalToken = 0;
  S._onModalClose = null;
  S._modalCleanup = null;
  S.openModal = function (html, onClose, opts) {
    S.modalToken++;
    var root = document.getElementById('modalRoot');
    root.innerHTML = '<div class="modal-mask"><div class="modal-box">' + html + '</div></div>';
    var mask = root.firstElementChild;
    var closable = !(opts && opts.closable === false);
    mask.addEventListener('click', function (e) {
      if (e.target === mask && closable) S.closeModal();
    });
    S._onModalClose = onClose || null;
    S._modalCleanup = null;
    return root.querySelector('.modal-box');
  };
  S.closeModal = function () {
    S.modalToken++;
    var root = document.getElementById('modalRoot');
    if (root) root.innerHTML = '';
    var c = S._modalCleanup; S._modalCleanup = null;
    var f = S._onModalClose; S._onModalClose = null;
    if (c) { try { c(); } catch (e) {} }
    if (f) { try { f(); } catch (e) {} }
  };

  function escapeHtml (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 头部 / 我的 ---------- */
  function renderHeader () {
    var st = S.state;
    var c = document.getElementById('coins'); if (c) c.textContent = st.coins;
    var lv = document.getElementById('lvPill'); if (lv) lv.textContent = 'Lv.' + st.level;
    var snd = document.getElementById('sndBtn'); if (snd) snd.textContent = st.settings.sound ? '🔊' : '🔇';
  }

  function renderMe () {
    var st = S.state;
    var n = document.getElementById('meName'); if (n) n.textContent = st.petName;
    var sg = document.getElementById('meStage'); if (sg) sg.textContent = S.stageName() + ' · Lv.' + st.level;
    var f = document.getElementById('meXpFill'); if (f) f.style.width = Math.min(100, (st.xp / S.xpNeed(st.level)) * 100) + '%';
    var t = document.getElementById('meXpText'); if (t) t.textContent = '经验 ' + Math.floor(st.xp) + ' / ' + S.xpNeed(st.level);
    var c = document.getElementById('meCounters');
    if (c) c.textContent = '喂食 ' + st.counters.feeds + ' · 洗澡 ' + st.counters.baths + ' · 聊天 ' + st.counters.chats + ' · 专注 ' + st.counters.focusMin + ' 分钟';
  }

  function updateTheme () {
    var h = new Date().getHours();
    document.body.classList.toggle('night', h >= 18 || h < 6);
  }

  S.renderAll = function () {
    renderHeader();
    renderMe();
    S.renderPet();
    S.renderDecor();
    S.renderStats();
    S.renderActions();
    S.renderShop();
    S.renderBag();
    S.renderSign();
    S.renderTasks();
    S.renderAch();
    updateTheme();
  };

  /* ---------- 主循环 ---------- */
  function tickFn () {
    var st = S.state;
    var now = Date.now();
    var mins = (now - st.lastTick) / 60000;
    if (mins > 0.05) {
      S.decay(mins);
      st.lastTick = now;
      S.save();
    }
    var mood = S.moodLevel();
    if (mood !== S._lastMood) { S._lastMood = mood; S.renderPet(); }
    S.renderStats();
    updateTheme();
  }

  function idleFn () {
    var st = S.state;
    if (!st.hatched || document.hidden) return;
    if (Math.random() < 0.55) {
      var m = S.moodLevel();
      S.petSay(S.pick(S.data.IDLE[m] || S.data.IDLE.ok));
    }
  }

  /* ---------- 页签 ---------- */
  function bindTabs () {
    var btns = document.querySelectorAll('#tabbar button');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var tab = b.getAttribute('data-tab');
        document.querySelectorAll('.panel').forEach(function (p) { p.classList.remove('active'); });
        var panel = document.getElementById('panel-' + tab);
        if (panel) panel.classList.add('active');
        S.sfx('click');
      });
    });
  }

  /* ---------- 游戏入口 ---------- */
  function bindGames () {
    document.getElementById('gMem').addEventListener('click', S.openMemory);
    document.getElementById('gCatch').addEventListener('click', S.openCatch);
    document.getElementById('gMath').addEventListener('click', S.openMath);
    document.getElementById('gFocus').addEventListener('click', S.openFocus);
  }

  /* ---------- 设置 ---------- */
  function bindSettings () {
    document.getElementById('sndBtn').addEventListener('click', function () {
      S.state.settings.sound = !S.state.settings.sound;
      S.save();
      renderHeader();
      S.sfx('coin');
    });
    document.getElementById('renameBtn').addEventListener('click', function () {
      var box = S.openModal('<h3>✏️ 改名字</h3><input id="rnIn" class="input" maxlength="8" value="' + escapeHtml(S.state.petName) + '"><div class="row"><button class="btn wide" id="rnOk">保存</button></div>');
      box.querySelector('#rnOk').addEventListener('click', function () {
        var v = (box.querySelector('#rnIn').value || '').trim().slice(0, 8);
        if (v) {
          S.state.petName = v;
          S.toast('改名成功，现在它叫 ' + v, '✏️');
          S.save();
          S.renderAll();
        }
        S.closeModal();
      });
    });
    document.getElementById('resetBtn').addEventListener('click', function () {
      var box = S.openModal('<h3>⚠️ 重置存档</h3><p class="hint">将清空全部进度且无法恢复，确定要重置吗？</p><div class="row"><button class="btn ghost" id="rsNo">再想想</button><button class="btn danger" id="rsYes">重置</button></div>');
      box.querySelector('#rsNo').addEventListener('click', S.closeModal);
      box.querySelector('#rsYes').addEventListener('click', S.reset);
    });
  }

  /* ---------- 新手引导 ---------- */
  function intro () {
    var box = S.openModal(
      '<div class="intro"><div class="intro-emoji">🥚</div><h2>欢迎来到星崽星球</h2>' +
      '<p>一颗星之蛋从宇宙深处漂来，等待被你唤醒。<br>喂它、陪它、和它一起学习聊天，<br>它会慢慢长成只属于你的星之精灵。</p>' +
      '<label class="hint">给它起个名字</label>' +
      '<input id="nameIn" class="input" maxlength="8" placeholder="星崽">' +
      '<button class="btn wide" id="startBtn">开始旅程 ✨</button></div>',
      null, { closable: false }
    );
    box.querySelector('#startBtn').addEventListener('click', function () {
      var v = (box.querySelector('#nameIn').value || '').trim().slice(0, 8);
      S.state.petName = v || '星崽';
      S.save();
      S.closeModal();
      S.renderAll();
      S.toast('轻点星蛋 5 次，孵化 ' + S.state.petName + ' 吧', '🥚');
      S.petSay('点点蛋壳唤醒我~', 3000);
    });
  }

  /* ---------- 启动 ---------- */
  function init () {
    S.load();
    S.ensureTasks();
    S.initChat();
    bindTabs();
    bindGames();
    bindSettings();
    S.renderAll();
    S._lastMood = S.moodLevel();
    if (!S.state.hatched) intro();
    setInterval(tickFn, 5000);
    setInterval(idleFn, 20000);
    window.addEventListener('beforeunload', S.save);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) tickFn();
    });
  }

  init();
})();
