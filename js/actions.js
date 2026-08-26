/* 星崽星球 · 照顾动作 / 商店 / 背包 */
(function () {
  var S = window.SC;
  S._toyCd = {};
  S._studyCd = 0;

  function findItem (list, id) {
    var r = null;
    list.forEach(function (x) { if (x.id === id) r = x; });
    return r;
  }

  /* ---------- 属性面板 ---------- */
  S.renderStats = function () {
    var box = document.getElementById('statsBox');
    if (!box) return;
    var st = S.state;
    box.innerHTML = '';
    var rows = [
      ['🍗', '饱食', st.stats.hunger],
      ['😊', '心情', st.stats.mood],
      ['🫧', '清洁', st.stats.clean],
      ['⚡', '精力', st.stats.energy],
      ['❤️', '健康', st.stats.health]
    ];
    rows.forEach(function (r) {
      var row = S.el('div', 'stat-row');
      row.appendChild(S.el('span', 's-emoji', r[0]));
      row.appendChild(S.el('span', 's-name', r[1]));
      var bar = S.el('div', 'bar');
      var f = S.el('i');
      var v = Math.round(r[2]);
      f.style.width = v + '%';
      if (v < 25) f.className = 'low';
      else if (v < 50) f.className = 'mid';
      bar.appendChild(f);
      row.appendChild(bar);
      row.appendChild(S.el('span', 's-val', String(v)));
      box.appendChild(row);
    });
  };

  /* ---------- 动作按钮 ---------- */
  S.renderActions = function () {
    var box = document.getElementById('actionsBox');
    if (!box) return;
    var st = S.state;
    box.innerHTML = '';
    function mk (emoji, label, fn, disabled) {
      var b = S.el('button', 'act' + (disabled ? ' disabled' : ''));
      b.appendChild(S.el('span', 'act-emoji', emoji));
      b.appendChild(S.el('span', 'act-label', label));
      if (!disabled && fn) b.addEventListener('click', fn);
      box.appendChild(b);
    }
    var no = !st.hatched;
    if (st.sleeping) {
      mk('🍎', '喂食', null, true);
      mk('🛁', '洗澡', null, true);
      mk('🎾', '玩耍', null, true);
      mk('☀️', '唤醒', S.toggleSleep, false);
      mk('📚', '学习', null, true);
    } else {
      mk('🍎', '喂食', S.openFoodMenu, no);
      mk('🛁', '洗澡', S.doBath, no);
      mk('🎾', '玩耍', S.openToyMenu, no);
      mk('💤', '睡觉', S.toggleSleep, no);
      mk('📚', '学习', S.doStudy, no);
    }
  };

  /* ---------- 喂食 ---------- */
  S.doFeed = function (id) {
    var st = S.state;
    var food = findItem(S.data.FOODS, id);
    if (!food) return;
    if ((st.inventory[id] || 0) <= 0) { S.toast('没有存货啦，去商店买一点吧', '🛒'); return; }
    st.inventory[id] -= 1;
    st.stats.hunger = S.clamp(st.stats.hunger + food.hunger);
    if (food.mood) st.stats.mood = S.clamp(st.stats.mood + food.mood);
    if (food.energy) st.stats.energy = S.clamp(st.stats.energy + food.energy);
    st.counters.feeds += 1;
    S.addXp(food.xp || 5);
    S.taskProgress('feed');
    S.particles(food.emoji, 4);
    S.sfx('pop');
    S.petSay(S.pick(S.data.REACT.feed), 1800);
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  S.openFoodMenu = function () {
    var box = S.openModal('<h3>🍎 选择食物</h3><div class="menu-list" id="fmList"></div>');
    var list = box.querySelector('#fmList');
    S.data.FOODS.forEach(function (f) {
      var n = S.state.inventory[f.id] || 0;
      var row = S.el('div', 'menu-row');
      row.appendChild(S.el('span', 'm-emoji', f.emoji));
      var mid = S.el('div', 'm-mid');
      mid.appendChild(S.el('div', 'm-name', f.name + ' ×' + n));
      mid.appendChild(S.el('div', 'm-desc', f.desc));
      row.appendChild(mid);
      var b = S.el('button', 'btn mini' + (n <= 0 ? ' disabled' : ''), '喂食');
      if (n > 0) b.addEventListener('click', function () { S.closeModal(); S.doFeed(f.id); });
      else b.disabled = true;
      row.appendChild(b);
      list.appendChild(row);
    });
  };

  /* ---------- 洗澡 ---------- */
  S.doBath = function () {
    var st = S.state;
    if (!st.hatched || st.sleeping) return;
    st.stats.clean = S.clamp(st.stats.clean + 40);
    st.stats.mood = S.clamp(st.stats.mood + 5);
    st.counters.baths += 1;
    S.addXp(4);
    S.taskProgress('bath');
    S.particles('🫧', 6);
    S.sfx('pop');
    S.petSay(S.pick(S.data.REACT.bath), 1800);
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  /* ---------- 玩耍 ---------- */
  S.playToy = function (id) {
    var st = S.state;
    var toy = findItem(S.data.TOYS, id);
    if (!toy) return;
    var now = Date.now();
    if ((S._toyCd[id] || 0) > now) { S.toast('玩具也要休息一下啦~', '⏳'); return; }
    if (st.stats.energy < 15) { S.petSay(S.pick(S.data.REACT.tired), 2000); S.toast('星崽太累了，先睡一觉吧', '💤'); return; }
    S._toyCd[id] = now + 20000;
    st.stats.mood = S.clamp(st.stats.mood + toy.mood);
    st.stats.energy = S.clamp(st.stats.energy - 8);
    st.counters.plays += 1;
    S.addXp(toy.xp || 6);
    S.particles(toy.emoji, 4);
    S.sfx('pop');
    S.petSay(S.pick(S.data.REACT.play), 1800);
    S.save();
    S.renderAll();
  };

  S.openToyMenu = function () {
    var box = S.openModal('<h3>🎾 选择玩具</h3><div class="menu-list" id="tmList"></div>');
    var list = box.querySelector('#tmList');
    S.data.TOYS.forEach(function (t) {
      if (S.state.ownedToys.indexOf(t.id) < 0) return;
      var row = S.el('div', 'menu-row');
      row.appendChild(S.el('span', 'm-emoji', t.emoji));
      var mid = S.el('div', 'm-mid');
      mid.appendChild(S.el('div', 'm-name', t.name));
      mid.appendChild(S.el('div', 'm-desc', t.desc));
      row.appendChild(mid);
      var b = S.el('button', 'btn mini', '玩！');
      b.addEventListener('click', function () { S.closeModal(); S.playToy(t.id); });
      row.appendChild(b);
      list.appendChild(row);
    });
  };

  /* ---------- 睡觉 ---------- */
  S.toggleSleep = function () {
    var st = S.state;
    if (!st.hatched) return;
    st.sleeping = !st.sleeping;
    if (st.sleeping) S.petSay('晚安… 💤', 2000);
    else S.petSay(S.pick(S.data.REACT.wake), 2000);
    S.sfx('click');
    S.save();
    S.renderAll();
  };

  /* ---------- 学习 ---------- */
  S.doStudy = function () {
    var st = S.state;
    if (!st.hatched || st.sleeping) return;
    var now = Date.now();
    if (S._studyCd > now) { S.toast('刚学过啦，让我消化一下', '⏳'); return; }
    if (st.stats.energy < 15) { S.toast('星崽太累了，先休息一下吧', '💤'); return; }
    S._studyCd = now + 30000;
    st.stats.energy = S.clamp(st.stats.energy - 10);
    st.stats.mood = S.clamp(st.stats.mood - 3);
    S.addCoins(5);
    S.addXp(12);
    S.particles('📚', 4);
    S.sfx('pop');
    S.petSay(S.pick(S.data.REACT.study), 2000);
    S.toast('学习完成 +12 经验 +5 星币', '📚');
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  /* ---------- 商店 ---------- */
  S.buyItem = function (type, id) {
    var st = S.state;
    var list = type === 'food' ? S.data.FOODS : (type === 'toy' ? S.data.TOYS : S.data.DECORS);
    var item = findItem(list, id);
    if (!item) return;
    if (type === 'toy' && st.ownedToys.indexOf(id) >= 0) return;
    if (type === 'decor' && st.ownedDecor.indexOf(id) >= 0) return;
    if (st.coins < item.price) { S.toast('星币不够啦，去做任务或玩小游戏赚一点吧', '💰'); S.sfx('click'); return; }
    S.addCoins(-item.price);
    if (type === 'food') st.inventory[id] = (st.inventory[id] || 0) + 1;
    if (type === 'toy') st.ownedToys.push(id);
    if (type === 'decor') st.ownedDecor.push(id);
    S.sfx('coin');
    S.toast('买下 ' + item.name + '！', item.emoji);
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  S.renderShop = function () {
    var box = document.getElementById('shopBox');
    if (!box) return;
    var st = S.state;
    box.innerHTML = '';
    function sec (title, list, type) {
      box.appendChild(S.el('h3', 'sec-title', title));
      var grid = S.el('div', 'shop-grid');
      list.forEach(function (it) {
        var owned = (type === 'toy' && st.ownedToys.indexOf(it.id) >= 0) || (type === 'decor' && st.ownedDecor.indexOf(it.id) >= 0);
        var card = S.el('div', 'shop-card');
        card.appendChild(S.el('div', 'sh-emoji', it.emoji));
        card.appendChild(S.el('div', 'sh-name', it.name));
        card.appendChild(S.el('div', 'sh-desc', it.desc));
        var b;
        if (owned) { b = S.el('button', 'btn mini disabled', '已拥有'); b.disabled = true; }
        else {
          b = S.el('button', 'btn mini', '🪙 ' + it.price);
          b.addEventListener('click', function () { S.buyItem(type, it.id); });
        }
        card.appendChild(b);
        grid.appendChild(card);
      });
      box.appendChild(grid);
    }
    sec('🍽️ 美味食物', S.data.FOODS, 'food');
    sec('🧸 好玩玩具', S.data.TOYS, 'toy');
    sec('🏮 小屋装饰', S.data.DECORS, 'decor');
  };

  /* ---------- 背包 ---------- */
  S.toggleDecor = function (id) {
    var st = S.state;
    if (st.ownedDecor.indexOf(id) < 0) return;
    var i = st.equippedDecor.indexOf(id);
    if (i >= 0) st.equippedDecor.splice(i, 1);
    else {
      if (st.equippedDecor.length >= 3) { S.toast('最多同时装备 3 件装饰', '🏮'); return; }
      st.equippedDecor.push(id);
    }
    S.sfx('click');
    S.save();
    S.renderAll();
  };

  S.renderBag = function () {
    var box = document.getElementById('bagBox');
    if (!box) return;
    var st = S.state;
    box.innerHTML = '';
    var any = false;
    S.data.FOODS.forEach(function (f) {
      var n = st.inventory[f.id] || 0;
      if (n <= 0) return;
      any = true;
      var row = S.el('div', 'menu-row');
      row.appendChild(S.el('span', 'm-emoji', f.emoji));
      var mid = S.el('div', 'm-mid');
      mid.appendChild(S.el('div', 'm-name', f.name + ' ×' + n));
      mid.appendChild(S.el('div', 'm-desc', f.desc));
      row.appendChild(mid);
      var b = S.el('button', 'btn mini', '喂食');
      b.addEventListener('click', function () { S.doFeed(f.id); });
      row.appendChild(b);
      box.appendChild(row);
    });
    S.data.TOYS.forEach(function (t) {
      if (st.ownedToys.indexOf(t.id) < 0) return;
      any = true;
      var row = S.el('div', 'menu-row');
      row.appendChild(S.el('span', 'm-emoji', t.emoji));
      var mid = S.el('div', 'm-mid');
      mid.appendChild(S.el('div', 'm-name', t.name));
      mid.appendChild(S.el('div', 'm-desc', t.desc));
      row.appendChild(mid);
      var b = S.el('button', 'btn mini', '玩！');
      b.addEventListener('click', function () { S.playToy(t.id); });
      row.appendChild(b);
      box.appendChild(row);
    });
    S.data.DECORS.forEach(function (d) {
      if (st.ownedDecor.indexOf(d.id) < 0) return;
      any = true;
      var eq = st.equippedDecor.indexOf(d.id) >= 0;
      var row = S.el('div', 'menu-row');
      row.appendChild(S.el('span', 'm-emoji', d.emoji));
      var mid = S.el('div', 'm-mid');
      mid.appendChild(S.el('div', 'm-name', d.name));
      mid.appendChild(S.el('div', 'm-desc', d.desc));
      row.appendChild(mid);
      var b = S.el('button', 'btn mini' + (eq ? ' ghost' : ''), eq ? '卸下' : '装备');
      b.addEventListener('click', function () { S.toggleDecor(d.id); });
      row.appendChild(b);
      box.appendChild(row);
    });
    if (!any) box.appendChild(S.el('p', 'hint', '背包空空的，去商店逛逛吧~'));
  };
})();
