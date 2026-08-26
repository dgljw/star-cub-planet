/* 星崽星球 · 专注自习室（番茄钟） */
(function () {
  var S = window.SC;

  function fmt (s) {
    var m = Math.floor(s / 60);
    var ss = s % 60;
    return (m < 10 ? '0' + m : m) + ':' + (ss < 10 ? '0' + ss : ss);
  }

  S.openFocus = function () {
    var cleaner = null;
    var box = S.openModal(
      '<h3>⏰ 专注自习室</h3><p class="hint">放下手机，专心做一件事。完成后星崽会为你庆祝！</p><div class="focus-opts" id="fOpts"></div>',
      function () { if (cleaner) cleaner(); }
    );
    var my = S.modalToken;

    [15, 25, 45].forEach(function (m) {
      var b = S.el('button', 'btn', '专注 ' + m + ' 分钟');
      b.addEventListener('click', function () { start(m); });
      box.querySelector('#fOpts').appendChild(b);
    });

    function start (min) {
      var endAt = Date.now() + min * 60000;
      box.innerHTML = '<h3>⏰ 专注中</h3><div class="focus-timer" id="fT">' + fmt(min * 60) + '</div><p class="hint">专心学习吧，星崽在陪你一起努力~</p><button class="btn ghost wide" id="fQuit">放弃本次专注</button>';
      box.querySelector('#fQuit').addEventListener('click', function () {
        S.closeModal();
        S.toast('专注中断啦，下次加油', '💪');
      });
      var iv = setInterval(function () {
        if (S.modalToken !== my) { clearInterval(iv); return; }
        var left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
        var el = box.querySelector('#fT');
        if (el) el.textContent = fmt(left);
        if (left <= 0) {
          clearInterval(iv);
          cleaner = null;
          box.innerHTML = '<h3>⏰ 专注完成！</h3><div class="result-emoji">🎉</div><p class="result-text">坚持了 ' + min + ' 分钟，星崽为你骄傲！</p><p class="result-reward">+' + min + ' 星币 · +' + min + ' 经验</p><button class="btn wide" id="fOk">开心收下</button>';
          box.querySelector('#fOk').addEventListener('click', function () {
            S.addCoins(min);
            S.addXp(min);
            S.state.counters.focusMin += min;
            S.taskProgress('focus', min);
            S.checkAchievements();
            S.sfx('win');
            S.save();
            S.renderAll();
            S.closeModal();
          });
        }
      }, 500);
      cleaner = function () { clearInterval(iv); };
    }
  };
})();
