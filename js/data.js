/* 星崽星球 · 数据表 */
window.SC = window.SC || {};

SC.data = {
  /* 进化阶段 */
  STAGES: [
    { min: 1,  name: '幼崽期',   size: 96,  acc: '🌱' },
    { min: 6,  name: '成长期',   size: 116, acc: '🎀' },
    { min: 12, name: '闪耀期',   size: 132, acc: '🪽' },
    { min: 20, name: '星辉形态', size: 148, acc: '👑' }
  ],

  /* 食物（消耗品） */
  FOODS: [
    { id: 'apple', name: '苹果',     emoji: '🍎', price: 10, hunger: 15, mood: 2,           desc: '清爽可口的基础食物' },
    { id: 'candy', name: '彩虹糖',   emoji: '🍬', price: 18, hunger: 8,  mood: 10,          desc: '甜甜的，心情变好' },
    { id: 'milk',  name: '星星牛奶', emoji: '🥛', price: 22, hunger: 14, mood: 3, energy: 8, desc: '睡前一杯，能量满满' },
    { id: 'cake',  name: '云朵蛋糕', emoji: '🍰', price: 30, hunger: 25, mood: 8,           desc: '松软香甜的大满足' },
    { id: 'fruit', name: '星光果',   emoji: '🍇', price: 55, hunger: 35, mood: 12, xp: 6,   desc: '稀有水果，额外 +6 经验' }
  ],

  /* 玩具（买断制，可反复玩） */
  TOYS: [
    { id: 'ball',      name: '弹力皮球', emoji: '⚽', price: 40,  mood: 14,          desc: '你丢我接，快乐简单' },
    { id: 'music',     name: '音乐盒',   emoji: '🎵', price: 70,  mood: 20,          desc: '治愈旋律，心情 +20' },
    { id: 'console',   name: '星之掌机', emoji: '🎮', price: 120, mood: 28,          desc: '双人小游戏，快乐加倍' },
    { id: 'telescope', name: '观星望远镜', emoji: '🔭', price: 160, mood: 24, xp: 8, desc: '一起看星星，还涨知识' }
  ],

  /* 小屋装饰（买断制，装备后降低心情消耗） */
  DECORS: [
    { id: 'lamp',    name: '星星灯', emoji: '🏮', price: 150, desc: '装备后心情消耗 -7%' },
    { id: 'rainbow', name: '彩虹桥', emoji: '🌈', price: 260, desc: '装备后心情消耗 -7%' },
    { id: 'balloon', name: '热气球', emoji: '🎈', price: 320, desc: '装备后心情消耗 -7%' },
    { id: 'ufo',     name: '月亮船', emoji: '🛸', price: 480, desc: '装备后心情消耗 -7%' }
  ],

  /* 每日任务 */
  TASKS: [
    { id: 'feed', name: '喂食 3 次',       target: 3,  reward: 15, emoji: '🍎' },
    { id: 'bath', name: '洗澡 1 次',       target: 1,  reward: 10, emoji: '🛁' },
    { id: 'game', name: '玩 2 次小游戏',   target: 2,  reward: 20, emoji: '🎮' },
    { id: 'chat', name: '和星崽聊天 1 次', target: 1,  reward: 10, emoji: '💬' },
    { id: 'focus', name: '专注 25 分钟',   target: 25, reward: 30, emoji: '⏰' }
  ],

  /* 成就 */
  ACHIEVEMENTS: [
    { id: 'hatch',  emoji: '🐣', name: '破壳而出',   desc: '孵化你的星崽',             reward: 20,  test: s => s.hatched },
    { id: 'feed1',  emoji: '🍎', name: '第一口饭',   desc: '喂食 1 次',                reward: 10,  test: s => s.counters.feeds >= 1 },
    { id: 'feed50', emoji: '🍱', name: '美食家',     desc: '累计喂食 50 次',           reward: 60,  test: s => s.counters.feeds >= 50 },
    { id: 'bath10', emoji: '🫧', name: '干干净净',   desc: '累计洗澡 10 次',           reward: 40,  test: s => s.counters.baths >= 10 },
    { id: 'lv5',    emoji: '🌟', name: '成长之路',   desc: '达到 5 级',                reward: 30,  test: s => s.level >= 5 },
    { id: 'lv10',   emoji: '💫', name: '十级星崽',   desc: '达到 10 级',               reward: 60,  test: s => s.level >= 10 },
    { id: 'lv20',   emoji: '👑', name: '星辉闪耀',   desc: '达到 20 级，解锁最终形态', reward: 120, test: s => s.level >= 20 },
    { id: 'coin500', emoji: '💰', name: '小富翁',    desc: '累计获得 500 星币',        reward: 50,  test: s => s.counters.coinsEarned >= 500 },
    { id: 'game1',  emoji: '🕹️', name: '游戏新手',   desc: '玩 1 次小游戏',            reward: 10,  test: s => s.counters.gamesPlayed >= 1 },
    { id: 'game10', emoji: '🏆', name: '游戏高手',   desc: '小游戏获胜 10 次',         reward: 60,  test: s => s.counters.gamesWon >= 10 },
    { id: 'focus60', emoji: '⏰', name: '专注一小时', desc: '累计专注 60 分钟',         reward: 60,  test: s => s.counters.focusMin >= 60 },
    { id: 'sign7',  emoji: '📅', name: '七日之约',   desc: '连续签到 7 天',            reward: 80,  test: s => s.signStreak >= 7 },
    { id: 'chat20', emoji: '💬', name: '知心好友',   desc: '和星崽聊天 20 次',         reward: 50,  test: s => s.counters.chats >= 20 },
    { id: 'story5', emoji: '📖', name: '故事收藏家', desc: '听 5 个 AI 睡前故事',      reward: 50,  test: s => s.counters.stories >= 5 },
    { id: 'decor3', emoji: '🏮', name: '小屋设计师', desc: '拥有 3 件小屋装饰',        reward: 60,  test: s => s.ownedDecor.length >= 3 },
    { id: 'hp100',  emoji: '❤️', name: '元气满满',   desc: '照顾星崽后健康值达到 100', reward: 30,  test: s => s.stats.health >= 100 && s.counters.feeds >= 1 }
  ],

  /* 星崽闲聊台词 */
  IDLE: {
    happy: ['今天也是元气满满的一天！', '和你在一起最开心啦~', '要不要一起玩小游戏呀？', '我感觉自己快要进化啦！', '谢谢你把我照顾得这么好 ✨'],
    ok:    ['有点无聊了呢…', '主人，陪我玩一会儿吧~', '肚子好像有点饿了…', '今天要不要去专注自习室呀？'],
    sad:   ['我有点难受…', '主人，记得给我洗澡哦…', '好饿呀…', '理理我嘛…'],
    sleep: ['Zzz…', '（睡得正香）']
  },

  /* 互动反应台词 */
  REACT: {
    feed:  ['好吃！', '谢谢主人的投喂~', '唔姆唔姆…', '太美味啦！'],
    bath:  ['泡泡好多呀~', '洗得干干净净！', '好舒服呀~'],
    play:  ['太好玩啦！', '再来一次再来一次！', '哈哈哈好开心~'],
    study: ['学到了新知识！', '一起进步的感觉真好~', '我是不是越来越聪明啦'],
    wake:  ['早安！睡得好香~', '精神满满！'],
    tired: ['我有点累了，先睡一觉吧…']
  }
};
