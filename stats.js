/* 匿名遊玩統計（各款共用）。只送「哪一款、哪個事件、是不是第一次玩、從哪個平台來（固定代號，不送網址）」；不送識別碼、名字、選擇或存檔，不用 cookie。
   用法：<script src="stats.js" data-game="代號"></script>，之後呼叫 window.GSTAT && GSTAT('start'|'first'|'clear')。
   只在正式網站執行；瀏覽器要求不追蹤、玩家按了「關閉」、自動化測試時都不送。 */
(function () {
  var me = document.currentScript, g = me && me.getAttribute('data-game'), L = null, sent = {}, off = false;
  window.GSTAT = function () { };
  var test = window.GSTAT_TEST; // 本機測試用：攔截送出內容
  if (!g || (!test && (location.hostname !== 'cashwang77-dev.github.io' || navigator.webdriver))) return;
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  try { L = window.localStorage; if (L.getItem('gs-off')) return; } catch (e) { return; } // 記不住「關閉」就不統計
  var nw = L.getItem('gs-' + g) ? 0 : 1;
  // 來源平台：先看連結上的 ?from=代號，沒有才看上一頁的網域；認不得的一律記 other
  var SRC = ['blog', 'threads', 'fb', 'dcard', 'baha', 'yt', 'reddit', 'itch', 'game178', 'search', 'teacher', 'law', 'stream', 'share', 'duo', 'other', 'direct'];
  var RF = [['blogspot.', 'blog'], ['threads.', 'threads'], ['facebook.com', 'fb'], ['dcard.tw', 'dcard'], ['gamer.com.tw', 'baha'], ['youtube.com', 'yt'], ['reddit.com', 'reddit'], ['itch.', 'itch'], ['aigame178.com', 'game178'], ['google.', 'search'], ['bing.com', 'search'], ['duckduckgo.com', 'search'], ['yahoo.com', 'search']];
  var src = 'direct';
  try {
    var q = new URLSearchParams(location.search), f = q.get('from');
    if (f !== null) {
      src = SRC.indexOf(f) >= 0 ? f : 'other';
      // 拿掉代號，玩家再把網址傳給別人時才不會算錯來源；其他參數與 # 原樣保留
      var qs = location.search.slice(1).split('&').filter(function (x) { return !/^from=/.test(x); }).join('&');
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    } else if (document.referrer) {
      var h = new URL(document.referrer).hostname;
      if (h !== location.hostname) { src = 'other'; RF.some(function (r) { if (('.' + h).indexOf('.' + r[0]) >= 0) { src = r[1]; return true; } }); }
    }
  } catch (e) { }
  function send(e) {
    if (off || sent[e]) return; sent[e] = 1;
    var b = g + '|' + e + '|' + nw + '|' + src;
    if (test) return test(b);
    try { fetch('https://game-stats.edo-machi-server.workers.dev/e', { method: 'POST', body: b, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer' }).catch(function () { }); } catch (x) { }
  }
  window.GSTAT = function (e) { try { if (e === 'start') L.setItem('gs-' + g, '1'); send(e); } catch (x) { } };
  // 停留時間：只算畫面看得到的時間，由各時間點的人數落差看玩家在哪裡離開
  var vis = 0, marks = [[30, 't30s'], [180, 't3m'], [600, 't10m'], [1800, 't30m']];
  var tm = setInterval(function () {
    if (off) return clearInterval(tm);
    if (document.hidden) return;
    vis += 5; while (marks.length && vis >= marks[0][0]) send(marks.shift()[1]);
    if (!marks.length) clearInterval(tm);
  }, 5000);
  function note() {
    if (L.getItem('gs-seen2')) return;
    var en = !/^zh/i.test(document.documentElement.lang || 'zh'), d = document.createElement('div');
    d.id = 'gsNote';
    d.style.cssText = 'position:fixed;z-index:2147483000;left:0;right:0;margin:0 auto;top:calc(6px + env(safe-area-inset-top,0px));width:max-content;box-sizing:border-box;max-width:min(520px,calc(100vw - 24px));padding:5px 6px 5px 12px;border-radius:10px;background:rgba(18,18,24,.9);color:#e9e6df;font:12px/1.45 system-ui,"Microsoft JhengHei",sans-serif;letter-spacing:0;text-align:left;display:flex;gap:4px;align-items:center;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.4)';
    var t = document.createElement('span'); t.textContent = en ? 'Anonymous counts only: starts, clears, play time, referring site. Never who you are.' : '匿名統計：只記開始、過關、停留時間與從哪個平台來的次數，不記是誰。';
    d.appendChild(t);
    function btn(s, f) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s;
      b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;pointer-events:auto;white-space:nowrap;min-height:32px;padding:6px 8px;color:#ffd98a;font:inherit;text-decoration:underline';
      ['pointerdown', 'mousedown', 'touchstart', 'keydown'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); }); });
      b.addEventListener('click', function (e) { e.stopPropagation(); f(); d.remove(); }); d.appendChild(b);
    }
    function seen() { try { L.setItem('gs-seen2', '1'); } catch (e) { } }
    btn(en ? 'Turn off' : '關閉統計', function () { off = true; seen(); try { L.setItem('gs-off', '1'); } catch (e) { } });
    btn(en ? 'OK' : '知道了', seen);
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) { d.remove(); seen(); } }, 15000);
  }
  function boot() { note(); setTimeout(function () { send('open'); }, 4000); } // 留 4 秒讓人先按關閉
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
