// 夜校・如月：教室後面的黑板、各結局的比例。
// 詞句表只能往後加，不能改順序或刪除：線上存的是編號，改了舊留言會變成別句。
PLAZA.init({
  game: 'yoruko', en: function () { return LANG === 'en'; },
  theme: { bg: '#17302a', fg: '#eef3ea', accent: '#ffe08a', line: '#6b4d34', btn: '#22443b', radius: '4px' },
  words: {
    place: [['走廊', 'the hallway'], ['女廁', 'the restroom'], ['音樂教室', 'the music room'], ['體育館', 'the gym'], ['美術教室', 'the art room'], ['平交道', 'the crossing'], ['月台', 'the platform'], ['舊校舍', 'the old wing']],
    do: [['先蹲下來', 'crouch first'], ['先找地方躲', 'find a place to hide'], ['先關手電筒', 'turn off your flashlight'], ['聽聲音再走', 'listen before you move'], ['不要回頭', 'do not look back'], ['慢慢走，不要跑', 'walk, do not run']],
    who: [['澄香', 'Sumika'], ['瑪莉', 'Mary'], ['花子', 'Hanako'], ['妃姬子', 'Hikiko']]
  },
  lines: [
    [['在{0}，{1}。', 'In {0}, {1}.'], 'place', 'do'],
    [['{0}有東西。', 'There is something in {0}.'], 'place'],
    [['我在{0}躲了很久。', 'I hid in {0} for a long time.'], 'place'],
    [['聽到聲音的時候，{0}。', 'When you hear it, {0}.'], 'do'],
    [['{0}，我記得妳。', '{0}, I remember you.'], 'who'],
    [['{0}的話，要想清楚再回答。', 'Think before you answer {0}.'], 'who'],
    [['我也還沒回家。', 'I have not gone home yet either.']],
    [['不是只有妳一個人在這裡。', 'You are not alone in here.']],
    [['值日生：下一個看到的人。', 'On duty tomorrow: whoever reads this.']]
  ]
});
(function () {
  var wall = { id: 'board', title: ['教室後面的黑板', 'The blackboard at the back'], sub: ['粉筆字。都是別的玩家寫的。', 'Chalk writing, left by other players.'], btn: ['走到黑板前', 'Walk up to the board'] }, K = ['true', 'tunnel', 'bad', 'hidden'];
  window.PZ_END = function (k, ENDINGS, got) {
    var e = document.getElementById('end'), h = document.getElementById('pzEnd'); if (!PLAZA.on || K.indexOf(k) < 0) return;
    if (h) h.remove(); h = document.createElement('div'); h.id = 'pzEnd'; h.style.cssText = 'width:100%;max-width:560px'; e.querySelector('.btns').before(h);
    PLAZA.poll(h, { id: 'end', each: true, mine: K.indexOf(k), title: ENDINGS[k][0], see: ['看看其他人走到哪裡', 'See where others ended up'], opts: K.map(function (x) { return got.indexOf(x) >= 0 ? ENDINGS[x][0] : '？？？'; }) });
    PLAZA.wall(h, wall);
  };
  var l = document.getElementById('bLore'); if (!l || !PLAZA.on) return;
  var b = document.createElement('button'); b.id = 'bBoard'; b.type = 'button'; b.textContent = LANG === 'en' ? 'Blackboard' : '黑板留言'; l.after(b);
  b.onclick = function (e) { e.stopPropagation(); PLAZA.open(wall); };
})();
