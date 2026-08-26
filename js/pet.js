/* 星崽星球 · 宠物渲染与互动表现 */
(function () {
  var S = window.SC;
  var bubbleTimer = null;

  S.el = function (tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  };

  S.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };

  /* 气泡说话 */
  S.petSay = function (text, ms) {
    var b = document.getElementById('bubble');
    if (!b) return;
    b.textContent = text;
    b.classList.add('show');
    if (bubbleTimer) clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(function () { b.classList.remove('show'); }, ms || 2600);
  };

  /* 粒子特效 */
  S.particles = function (emoji, n) {
    var layer = document.getElementById('fxLayer');
    if (!layer) return;
    for (var i = 0; i < (n || 5); i++) {
      var sp = S.el('span', 'fx', emoji);
      sp.style.left = (30 + Math.random() * 40) + '%';
      sp.style.top = (35 + Math.random() * 30) + '%';
      sp.style.animationDelay = (Math.random() * 0.3) + 's';
      sp.addEventListener('animationend', function () { this.remove(); });
      layer.appendChild(sp);
    }
  };

  /* 点击孵化蛋 */
  function tapEgg () {
    var st = S.state;
    if (st.hatched) return;
    st.hatchTaps += 1;
    S.sfx('pop');
    S.particles('✨', 3);
    var egg = document.querySelector('.egg');
    if (egg) {
      egg.classList.remove('shake');
      void egg.offsetWidth;
      egg.classList.add('shake');
      egg.setAttribute('data-taps', String(st.hatchTaps));
    }
    if (st.hatchTaps >= 5) {
      st.hatched = true;
      S.save();
      S.sfx('win');
      S.particles('🌟', 10);
      S.toast(st.petName + ' 破壳而出！好好照顾它吧', '🐣');
      S.petSay('你好呀，我是' + st.petName + '！', 3200);
      S.checkAchievements();
      S.renderAll();
    } else {
      S.petSay('咔哒咔哒…（再点 ' + (5 - st.hatchTaps) + ' 次）', 1600);
      S.save();
    }
  }

  /* 渲染宠物 / 蛋 */
  S.renderPet = function () {
    var wrap = document.getElementById('petWrap');
    if (!wrap) return;
    var st = S.state;
    wrap.innerHTML = '';

    if (!st.hatched) {
      var egg = S.el('div', 'egg');
      egg.setAttribute('role', 'button');
      egg.setAttribute('aria-label', '轻点星蛋孵化');
      egg.setAttribute('data-taps', String(st.hatchTaps || 0));
      egg.appendChild(S.el('span', 'egg-star', '✦'));
      egg.appendChild(S.el('span', 'egg-star s2', '✧'));
      egg.appendChild(S.el('div', 'egg-shine'));
      egg.addEventListener('click', tapEgg);
      wrap.appendChild(egg);
      return;
    }

    var idx = S.stageIndex();
    var stage = S.data.STAGES[idx];
    var mood = S.moodLevel();
    var pet = S.el('div', 'pet stage' + idx + ' ' + mood + (st.sleeping ? ' sleeping' : ''));
    pet.setAttribute('role', 'button');
    pet.setAttribute('aria-label', '摸摸' + st.petName);
    pet.style.setProperty('--sz', stage.size + 'px');

    if (idx >= 2) {
      pet.appendChild(S.el('div', 'wing wl'));
      pet.appendChild(S.el('div', 'wing wr'));
    }
    var body = S.el('div', 'body');
    body.appendChild(S.el('span', 'acc-emoji', stage.acc));
    var el1 = S.el('div', 'eye l'); var el2 = S.el('div', 'eye r');
    body.appendChild(el1); body.appendChild(el2);
    body.appendChild(S.el('div', 'blush l')); body.appendChild(S.el('div', 'blush r'));
    body.appendChild(S.el('div', 'mouth'));
    pet.appendChild(body);
    pet.appendChild(S.el('div', 'pshadow'));
    pet.addEventListener('click', function () {
      if (st.sleeping) { S.petSay('Zzz…', 1200); return; }
      S.state.stats.mood = S.clamp(S.state.stats.mood + 1);
      S.particles('💗', 2);
      S.sfx('pop');
      S.petSay(S.pick(S.data.REACT.play), 1800);
      S.save();
    });
    wrap.appendChild(pet);
  };

  /* 小屋装饰渲染 */
  S.renderDecor = function () {
    var layer = document.getElementById('decorLayer');
    if (!layer) return;
    layer.innerHTML = '';
    var pos = [
      { left: '8%', top: '12%' }, { right: '8%', top: '16%' },
      { left: '12%', bottom: '18%' }, { right: '12%', bottom: '22%' }
    ];
    S.state.equippedDecor.forEach(function (id, i) {
      var def = null;
      S.data.DECORS.forEach(function (d) { if (d.id === id) def = d; });
      if (!def) return;
      var sp = S.el('span', 'decor', def.emoji);
      var p = pos[i % pos.length];
      for (var k in p) sp.style[k] = p[k];
      sp.style.animationDelay = (i * 0.6) + 's';
      layer.appendChild(sp);
    });
  };
})();
