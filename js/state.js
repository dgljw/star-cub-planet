/* 星崽星球 · 状态管理（存档 / 衰减 / 经验 / 成就） */
(function () {
  var KEY = 'star-cub-save-v1';
  var S = window.SC;

  function defState () {
    return {
      v: 1,
      hatched: false,
      hatchTaps: 0,
      petName: '星崽',
      level: 1,
      xp: 0,
      stats: { hunger: 80, mood: 80, clean: 80, energy: 80, health: 100 },
      sleeping: false,
      coins: 100,
      inventory: { apple: 3 },
      ownedToys: ['ball'],
      ownedDecor: [],
      equippedDecor: [],
      tasks: { date: '', items: {} },
      signStreak: 0,
      lastSignDate: '',
      achievements: {},
      counters: { feeds: 0, baths: 0, plays: 0, chats: 0, stories: 0, gamesWon: 0, gamesPlayed: 0, focusMin: 0, coinsEarned: 0 },
      lastTick: Date.now(),
      createdAt: Date.now(),
      settings: { sound: true }
    };
  }

  function merge (base, saved) {
    var out = {};
    for (var k in base) out[k] = base[k];
    if (saved && typeof saved === 'object') {
      for (var k2 in saved) { if (Object.prototype.hasOwnProperty.call(base, k2)) out[k2] = saved[k2]; }
    }
    out.stats = Object.assign({}, base.stats, (saved && saved.stats) || {});
    out.counters = Object.assign({}, base.counters, (saved && saved.counters) || {});
    out.settings = Object.assign({}, base.settings, (saved && saved.settings) || {});
    out.inventory = (saved && saved.inventory && typeof saved.inventory === 'object') ? saved.inventory : base.inventory;
    out.ownedToys = (saved && Array.isArray(saved.ownedToys)) ? saved.ownedToys : base.ownedToys;
    out.ownedDecor = (saved && Array.isArray(saved.ownedDecor)) ? saved.ownedDecor : [];
    out.equippedDecor = (saved && Array.isArray(saved.equippedDecor)) ? saved.equippedDecor : [];
    out.tasks = (saved && saved.tasks && saved.tasks.date) ? saved.tasks : { date: '', items: {} };
    out.achievements = (saved && saved.achievements && typeof saved.achievements === 'object') ? saved.achievements : {};
    return out;
  }

  S.load = function () {
    try {
      var raw = localStorage.getItem(KEY);
      S.state = raw ? merge(defState(), JSON.parse(raw)) : defState();
    } catch (e) { S.state = defState(); }
  };

  S.save = function () {
    try {
      S.state.lastTick = Date.now();
      localStorage.setItem(KEY, JSON.stringify(S.state));
    } catch (e) { /* 隐私模式等场景下静默失败 */ }
  };

  S.reset = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  };

  S.clamp = function (v) { return Math.max(0, Math.min(100, v)); };

  S.todayStr = function () {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  };

  S.stageIndex = function () {
    var lv = S.state.level, idx = 0;
    S.data.STAGES.forEach(function (st, i) { if (lv >= st.min) idx = i; });
    return idx;
  };
  S.stageName = function () { return S.data.STAGES[S.stageIndex()].name; };
  S.xpNeed = function (lv) { return 30 + lv * 20; };

  S.addCoins = function (n) {
    S.state.coins = Math.max(0, S.state.coins + n);
    if (n > 0) S.state.counters.coinsEarned += n;
  };

  S.addXp = function (n) {
    var st = S.state;
    st.xp += Math.max(0, n);
    var leveled = false;
    while (st.xp >= S.xpNeed(st.level)) {
      st.xp -= S.xpNeed(st.level);
      var before = S.stageIndex();
      st.level += 1;
      leveled = true;
      var reward = 30 + st.level * 5;
      S.addCoins(reward);
      S.toast('升级啦！Lv.' + st.level + '，获得 ' + reward + ' 星币', '🎉');
      if (S.stageIndex() !== before) S.toast('星崽进化到「' + S.stageName() + '」！', '🌟');
    }
    if (leveled && S.sfx) S.sfx('win');
    S.save();
  };

  /* 属性随时间衰减（minutes 可为小数；离线最多结算 12 小时） */
  S.decay = function (minutes) {
    var st = S.state;
    if (!st.hatched) return;
    var m = Math.max(0, Math.min(minutes, 720));
    if (m <= 0) return;
    var s = st.stats;
    var decorMult = Math.max(0.75, 1 - 0.07 * st.equippedDecor.length);
    if (st.sleeping) {
      s.energy = S.clamp(s.energy + 3 * m);
      s.hunger = S.clamp(s.hunger - 0.3 * m);
      s.mood = S.clamp(s.mood - 0.1 * m * decorMult);
    } else {
      s.hunger = S.clamp(s.hunger - 0.8 * m);
      s.mood = S.clamp(s.mood - 0.6 * m * decorMult);
      s.clean = S.clamp(s.clean - 0.5 * m);
      s.energy = S.clamp(s.energy - 0.4 * m);
    }
    if (s.hunger < 25 || s.mood < 25 || s.clean < 25) s.health = S.clamp(s.health - 0.6 * m);
    else if (Math.min(s.hunger, s.mood, s.clean) > 60) s.health = S.clamp(s.health + 0.4 * m);
  };

  S.moodLevel = function () {
    var st = S.state, s = st.stats;
    if (st.sleeping) return 'sleep';
    var avg = (s.hunger + s.mood + s.clean + s.energy) / 4;
    if (avg >= 70 && s.health >= 60) return 'happy';
    if (avg >= 40) return 'ok';
    return 'sad';
  };

  /* 每日任务进度 */
  S.taskProgress = function (id, n) {
    n = n || 1;
    var st = S.state;
    if (S.ensureTasks) S.ensureTasks();
    var def = null;
    S.data.TASKS.forEach(function (t) { if (t.id === id) def = t; });
    if (!def) return;
    var it = st.tasks.items && st.tasks.items[id];
    if (!it || it.claimed) return;
    it.progress = Math.min((it.progress || 0) + n, def.target);
    S.save();
    if (S.renderTasks) S.renderTasks();
  };

  /* 成就检测 */
  S.checkAchievements = function () {
    var st = S.state;
    S.data.ACHIEVEMENTS.forEach(function (a) {
      if (!st.achievements[a.id] && a.test(st)) {
        st.achievements[a.id] = Date.now();
        S.addCoins(a.reward);
        S.toast('解锁成就「' + a.name + '」 +' + a.reward + ' 星币', a.emoji);
        if (S.sfx) S.sfx('win');
      }
    });
    S.save();
  };
})();
