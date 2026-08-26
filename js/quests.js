/* 星崽星球 · 签到 / 每日任务 / 成就 */
(function () {
  var S = window.SC;

  S.ensureTasks = function () {
    var st = S.state;
    var today = S.todayStr();
    if (!st.tasks || st.tasks.date !== today) {
      st.tasks = { date: today, items: {}, signClaimed: false };
    }
    if (!st.tasks.items) st.tasks.items = {};
    S.data.TASKS.forEach(function (t) {
      if (!st.tasks.items[t.id]) st.tasks.items[t.id] = { progress: 0, claimed: false };
    });
    S.save();
  };

  S.doSign = function () {
    S.ensureTasks();
    var st = S.state;
    if (st.tasks.signClaimed) { S.toast('今天已经签到过啦', '📅'); return; }
    var y = new Date(Date.now() - 864e5);
    var yStr = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    st.signStreak = (st.lastSignDate === yStr) ? st.signStreak + 1 : 1;
    st.lastSignDate = S.todayStr();
    st.tasks.signClaimed = true;
    var reward = 20 + Math.min(st.signStreak, 7) * 5;
    S.addCoins(reward);
    S.sfx('coin');
    S.toast('签到成功！连续 ' + st.signStreak + ' 天，+' + reward + ' 星币', '📅');
    S.checkAchievements();
    S.save();
    S.renderAll();
  };

  S.claimTask = function (id) {
    var st = S.state;
    var def = null;
    S.data.TASKS.forEach(function (t) { if (t.id === id) def = t; });
    var it = st.tasks.items && st.tasks.items[id];
    if (!def || !it || it.claimed || (it.progress || 0) < def.target) return;
    it.claimed = true;
    S.addCoins(def.reward);
    S.sfx('coin');
    S.toast('任务完成「' + def.name + '」 +' + def.reward + ' 星币', '🎁');
    S.save();
    S.renderAll();
  };

  S.renderTasks = function () {
    var box = document.getElementById('taskList');
    if (!box) return;
    S.ensureTasks();
    var st = S.state;
    box.innerHTML = '';
    S.data.TASKS.forEach(function (t) {
      var it = st.tasks.items[t.id] || { progress: 0, claimed: false };
      var row = S.el('div', 'task-row');
      row.appendChild(S.el('span', 't-emoji', t.emoji));
      var mid = S.el('div', 't-mid');
      mid.appendChild(S.el('div', 't-name', t.name));
      var bar = S.el('div', 'bar small');
      var fill = S.el('i');
      fill.style.width = Math.min(100, (it.progress / t.target) * 100) + '%';
      bar.appendChild(fill);
      mid.appendChild(bar);
      row.appendChild(mid);
      var right;
      if (it.claimed) {
        right = S.el('span', 't-done', '已完成');
      } else if ((it.progress || 0) >= t.target) {
        right = S.el('button', 'btn mini', '领取 +' + t.reward);
        right.addEventListener('click', function () { S.claimTask(t.id); });
      } else {
        right = S.el('span', 't-prog', it.progress + '/' + t.target);
      }
      row.appendChild(right);
      box.appendChild(row);
    });
  };

  S.renderSign = function () {
    var box = document.getElementById('signBox');
    if (!box) return;
    box.innerHTML = '';
    var st = S.state;
    S.ensureTasks();
    var info = S.el('div', 'sign-info');
    info.appendChild(S.el('span', 'sign-streak', '🔥 连续签到 ' + st.signStreak + ' 天'));
    box.appendChild(info);
    var btn;
    if (st.tasks.signClaimed) {
      btn = S.el('button', 'btn mini disabled', '今日已签到');
      btn.disabled = true;
    } else {
      btn = S.el('button', 'btn mini', '立即签到');
      btn.addEventListener('click', S.doSign);
    }
    box.appendChild(btn);
  };

  S.renderAch = function () {
    var grid = document.getElementById('achGrid');
    if (!grid) return;
    grid.innerHTML = '';
    var st = S.state;
    S.data.ACHIEVEMENTS.forEach(function (a) {
      var un = !!st.achievements[a.id];
      var card = S.el('div', 'ach-card' + (un ? ' un' : ''));
      card.appendChild(S.el('div', 'ach-emoji', a.emoji));
      card.appendChild(S.el('div', 'ach-name', a.name));
      card.appendChild(S.el('div', 'ach-desc', un ? ('+' + a.reward + ' 星币') : a.desc));
      grid.appendChild(card);
    });
  };
})();
