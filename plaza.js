/* 玩家廣場（各款共用，正本在「玩家廣場」資料夾；各款的詞句與掛點寫在自己的 plaza-game.js）。
   大家怎麼選＋留給後來的人的話。留言只能用遊戲裡的詞句拼，送出的是編號；玩家自己按下才會連線，不送名字、識別碼或存檔。
   詞句表只能往後加，不能改順序或刪除，否則舊留言會變成別句。
   只在正式網站連線；自動化測試與本機要設 window.PLAZA_MOCK（假後端），否則整個功能不出現。 */
(function () {
  var API = 'https://game-plaza.edo-machi-server.workers.dev', mock = window.PLAZA_MOCK;
  var live = /^cashwang77-dev\.github\.io$/.test(location.hostname) && !navigator.webdriver;
  var D = null, P = window.PLAZA = { on: !!(mock || live) };
  var TX = {
    zh: { see: '看看其他玩家怎麼選', you: '你', sum: '共 {n} 次選擇', only: '目前只有你這一票。下一個人會看到。', none: '還沒有人留話。你可以當第一個。', leave: '留一句話', send: '留在這裡', sent: '留下了。後來的人會看到。', same: '我也是', done: '已附和', last: '最近 {n}', n: '{n} 人', close: '關上', fail: '現在連不上，等一下再試。', busy: '留太多了，晚點再來。', note: '只能用現成的詞句，不會記下你是誰。', roll: '換一句' },
    en: { see: 'See what other players chose', you: 'You', sum: '{n} choices so far', only: 'Only yours so far. The next player will see it.', none: 'No messages yet. Yours can be the first.', leave: 'Leave a line', send: 'Leave it here', sent: 'Left here for whoever comes next.', same: 'Me too', done: 'Added', last: 'Latest {n} (UTC+8)', n: '{n}', close: 'Close', fail: 'Could not connect. Try again later.', busy: 'That is a lot of messages. Come back later.', note: 'Preset words only. Nothing about you is recorded.', roll: 'Shuffle' }
  };
  function en() { var e = D && D.en; return typeof e === 'function' ? !!e() : !!e; }
  function L(v) { return Array.isArray(v) ? v[en() ? 1 : 0] || v[0] : v; } // 詞句可寫成 [中文, 英文]
  function tx(k, n) { return TX[en() ? 'en' : 'zh'][k].replace('{n}', n); }
  function get(k) { try { return localStorage.getItem('pz-' + D.game + '-' + k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem('pz-' + D.game + '-' + k, v); } catch (e) { } }
  function net(path, body, k) {
    if (mock) return Promise.resolve(mock(path, body || (D.game + '|' + k)));
    var o = { credentials: 'omit', referrerPolicy: 'no-referrer' }, u = API + path;
    if (body) { o.method = 'POST'; o.body = body; } else u += '?g=' + D.game + '&k=' + k;
    if (window.AbortSignal && AbortSignal.timeout) o.signal = AbortSignal.timeout(8000);
    return fetch(u, o).then(function (r) { if (!r.ok) throw r.status; return r.json(); });
  }
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  var CSS = ':host{all:initial;display:block;box-sizing:border-box;width:100%}*{box-sizing:border-box}' +
    '.b{font:15px/1.65 var(--f);color:var(--fg);background:var(--bg);border:1px solid var(--ln);border-radius:var(--r);padding:14px 16px;text-align:left;margin:12px auto;max-width:560px}' +
    'h3{text-wrap:balance;font:600 16px/1.5 var(--f);color:var(--ac);margin:0 0 6px}p{margin:4px 0}.s{font-size:13px;opacity:.78}' +
    'button,select{font:inherit;color:var(--fg);background:var(--b2);border:1px solid var(--ln);border-radius:calc(var(--r) * .6);min-height:44px;padding:6px 14px;cursor:pointer;max-width:100%}' +
    'button:focus-visible,select:focus-visible{outline:2px solid var(--ac);outline-offset:2px}button.p{background:var(--ac);color:var(--on);border-color:var(--ac)}button:disabled{opacity:.55;cursor:default}option{color:#111;background:#fff}' +
    '.row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.o{position:relative;padding:5px 10px;margin:5px 0;border:1px solid var(--ln);border-radius:calc(var(--r) * .5);overflow:hidden;display:flex;justify-content:space-between;gap:12px}' +
    '.o i{position:absolute;inset:0 auto 0 0;background:var(--ac);opacity:.26}.o span{position:relative}.o.me{border-color:var(--ac)}' +
    '.l{max-height:var(--h,260px);overflow:auto;margin:8px 0;overscroll-behavior:contain}.m{display:flex;align-items:center;gap:10px;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--ln)}.m button{flex:none;font-size:13px;padding:4px 10px}' +
    '.m b{font-weight:400;overflow-wrap:anywhere}.m small{display:block;font-size:12px;opacity:.72;margin-top:2px}.say{font-size:17px;margin:10px 0 2px;color:var(--ac);overflow-wrap:anywhere}.pk{display:grid;gap:8px;margin-top:8px}select{width:100%}' +
    '.ov{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:14px}.ov .b{width:100%;max-height:calc(100dvh - 28px);overflow:auto;margin:0}.b.n{border:0;padding:0;margin:0 0 14px;max-width:none}';
  function box(host, over) {
    var h = el('div', 'plaza'), t = D.theme || {}, r = h.attachShadow({ mode: 'open' }), st = el('style'), b = el('div', host.host ? 'b n' : 'b'); // 放在蓋板裡時不再加一層外框
    var v = { f: t.font || 'system-ui,"Microsoft JhengHei","PingFang TC",sans-serif', bg: t.bg || 'rgba(16,16,22,.88)', b2: t.btn || 'rgba(255,255,255,.08)', fg: t.fg || '#ece7dc', ac: t.accent || '#e8c06a', on: t.on || '#17130b', ln: t.line || 'rgba(255,255,255,.2)', r: t.radius || '10px' };
    for (var k in v) h.style.setProperty('--' + k, v[k]);
    st.textContent = CSS; r.appendChild(st);
    // 遊戲多半在 window／document 聽按鍵與點擊，面板裡的操作不外傳
    ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown', 'keyup', 'keypress', 'wheel'].forEach(function (n) { h.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
    if (over) { var o = el('div', 'ov'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.appendChild(b); r.appendChild(o); } else r.appendChild(b);
    host.appendChild(h); b.host = h; return b;
  }
  function err(e) { return tx(e === 429 ? 'busy' : 'fail'); }
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  P.day = function () { var d = new Date(Date.now() + 288e5); return '' + d.getUTCFullYear() + p2(d.getUTCMonth() + 1) + p2(d.getUTCDate()); };
  P.week = function () { return 'w' + Math.floor((Date.now() + 288e5 + 2592e5) / 6048e5); };
  P.init = function (d) { D = d; };

  /* 大家怎麼選。o={id,title,sub,opts:[…]}，另外：
     mine:遊戲裡已經選了第幾個；或 ask:true＝在面板上才問
     each:true 同一題的每個選項各算一次（例如結局）；again:true 每次都算（例如陣營勝場）；now:true 直接打開不必再按 */
  P.poll = function (host, o) {
    if (!P.on || !D || !host || !(o.ask || o.mine >= 0)) return null;
    var b = box(host), mine = o.mine, vk = 'v-' + o.id + (o.each ? '-' + mine : ''), was = o.again ? null : get(vk);
    if (o.ask && was !== null) mine = +was;
    b.appendChild(el('h3', '', L(o.title)));
    if (o.sub) b.appendChild(el('p', 's', L(o.sub)));
    var row = el('div', 'row'), go = el('button', 'p', L(o.see) || tx('see')), msg = el('p', 's'); go.type = 'button'; msg.setAttribute('role', 'status');
    b.appendChild(row); b.appendChild(msg);
    var bs = [go];
    if (o.ask && was === null) bs = o.opts.map(function (s, i) { var x = el('button', '', L(s)); x.type = 'button'; x.onclick = function () { mine = i; run(); }; return x; });
    else go.onclick = run;
    bs.forEach(function (x) { row.appendChild(x); });
    function run() {
      bs.forEach(function (x) { x.disabled = true; }); msg.textContent = '';
      (was === null ? net('/v', D.game + '|' + o.id + '|' + mine) : net('/v', null, o.id)).then(function (r) {
        if (was === null) { was = '' + mine; if (!o.again) set(vk, was); }
        row.remove(); var c = {}, n = 0; (r.v || []).forEach(function (x) { if (x[0] < o.opts.length) { c[x[0]] = x[1]; n += x[1]; } });
        o.opts.forEach(function (s, i) {
          var k = c[i] || 0, pc = n ? Math.round(k * 100 / n) : 0, d = el('div', 'o' + (i === mine ? ' me' : '')), bar = el('i'); bar.style.width = pc + '%';
          d.appendChild(bar); d.appendChild(el('span', '', L(s) + (i === mine ? '（' + tx('you') + '）' : ''))); d.appendChild(el('span', '', pc + '%')); b.insertBefore(d, msg);
        });
        msg.textContent = (n <= 1 ? tx('only') : tx('sum', n)) + (o.foot ? ' ' + (L(o.foot(c, n)) || '') : '');
      }).catch(function (e) { bs.forEach(function (x) { x.disabled = false; }); msg.textContent = err(e); });
    }
    if (o.now && !(o.ask && was === null)) run();
    return b.host;
  };

  function line(m) {
    var t = D.lines[m[0]]; if (!t) return null; var ok = true;
    var s = L(t[0]).replace(/\{([01])\}/g, function (_, i) { var w = (D.words[t[+i + 1]] || [])[m[+i + 1]]; if (w == null) { ok = false; return ''; } return L(w); });
    return ok ? s : null;
  }
  P.line = line;
  /* 台灣時間 YYYY-MM-DD HH:MM */
  function when(t) { return new Date(t + 288e5).toISOString().slice(0, 16).replace('T', ' '); }
  /* 留言處。o={id,title,sub,only:[可用句型編號]} */
  function wall(b, o) {
    b.appendChild(el('h3', '', L(o.title))); if (o.sub) b.appendChild(el('p', 's', L(o.sub)));
    var list = el('div', 'l'), say = el('p', 'say'), pk = el('div', 'pk'), row = el('div', 'row'), msg = el('p', 's'), add = el('button', '', tx('leave')), use = o.only || D.lines.map(function (_, i) { return i; });
    list.tabIndex = 0; add.type = 'button'; msg.setAttribute('role', 'status'); add.style.display = 'none';
    var cur = [use[0], 0, 0];
    b.appendChild(list); b.appendChild(add); b.appendChild(say); b.appendChild(pk); b.appendChild(row); b.appendChild(msg);
    function show(ms) {
      list.textContent = ''; var n = 0;
      (ms || []).forEach(function (m) {
        var s = line(m); if (!s || use.indexOf(m[0]) < 0) return; n++;
        var id = m.slice(0, 3).join(','), r = el('div', 'm'), q = el('button', '', get('m-' + o.id + id) ? tx('done') + ' ' + m[3] : tx('same') + ' ' + m[3]); q.type = 'button';
        var w = el('b', '', s); if (m[4]) w.appendChild(el('small', '', tx('last', when(m[4])))); r.appendChild(w); r.appendChild(q); list.appendChild(r);
        if (get('m-' + o.id + id)) q.disabled = true;
        q.setAttribute('aria-label', s + ' ' + tx('same')); q.onclick = function () { q.disabled = true; post(m, function () { q.disabled = false; }); };
      });
      if (!n) list.appendChild(el('p', 's', tx('none')));
    }
    function post(m, bad) {
      net('/m', [D.game, o.id, m[0], m[1], m[2]].join('|')).then(function (r) { set('m-' + o.id + m.slice(0, 3).join(','), '1'); show(r.m); msg.textContent = tx('sent'); say.textContent = ''; pk.textContent = ''; row.textContent = ''; add.style.display = ''; list.scrollTop = 0; })
        .catch(function (e) { msg.textContent = err(e); bad && bad(); });
    }
    function rnd(n) { return Math.floor(Math.random() * n); }
    function roll() { var t = use[rnd(use.length)], d = D.lines[t]; cur = [t, d[1] ? rnd(D.words[d[1]].length) : 0, d[2] ? rnd(D.words[d[2]].length) : 0]; }
    function sel(items, v, f, name) { var s = el('select'); s.setAttribute('aria-label', name); items.forEach(function (x) { var op = el('option', '', x[1]); op.value = x[0]; s.appendChild(op); }); s.value = v; s.onchange = function () { f(+s.value); compose(); }; pk.appendChild(s); }
    function compose() {
      add.style.display = 'none'; msg.textContent = tx('note'); pk.textContent = ''; row.textContent = ''; var d = D.lines[cur[0]];
      say.textContent = line(cur);
      sel(use.map(function (i) { return [i, L(D.lines[i][0]).replace(/\{[01]\}/g, '＿＿')]; }), cur[0], function (v) { cur = [v, 0, 0]; }, tx('leave'));
      [1, 2].forEach(function (i) { if (d[i]) sel(D.words[d[i]].map(function (w, j) { return [j, L(w)]; }), cur[i], function (v) { cur[i] = v; }, tx('leave') + ' ' + i); });
      var a = el('button', 'p', tx('send')), c = el('button', '', tx('roll')); a.type = c.type = 'button';
      a.onclick = function () { a.disabled = true; post(cur, function () { a.disabled = false; }); }; c.onclick = function () { roll(); compose(); };
      row.appendChild(a); row.appendChild(c);
    }
    add.onclick = function () { roll(); compose(); };
    net('/m', null, o.id).then(function (r) { show(r.m); add.style.display = ''; }).catch(function (e) { msg.textContent = err(e); });
  }
  /* 結局頁用：先放一個按鈕，按了才連線展開 */
  P.wall = function (host, o) {
    if (!P.on || !D || !host) return null;
    var b = box(host); b.appendChild(el('h3', '', L(o.title))); if (o.sub) b.appendChild(el('p', 's', L(o.sub)));
    var row = el('div', 'row'), g = el('button', '', L(o.btn)); g.type = 'button'; row.appendChild(g); b.appendChild(row);
    g.onclick = function () { b.textContent = ''; wall(b, o); }; return b.host;
  };
  /* 遊戲途中用：蓋在畫面上的留言處。回傳 Promise，關上才完成 */
  P.open = function (o) {
    return new Promise(function (done) {
      if (!P.on || !D) return done(false);
      var back = document.activeElement, b = box(document.fullscreenElement || document.body, true);
      if (o.poll) P.poll(b, o.poll);
      if (o.id) { if (o.poll) P.wall(b, o); else wall(b, o); }
      var r = el('div', 'row'), c = el('button', '', tx('close')); c.type = 'button'; r.appendChild(c); b.appendChild(r);
      function end() { b.host.remove(); window.removeEventListener('keydown', esc, true); if (back && back.focus) try { back.focus(); } catch (e) { } done(true); }
      function esc(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); end(); } else if (e.target !== b.host) { e.stopImmediatePropagation(); if (e.key === 'Tab') { e.preventDefault(); c.focus(); } } } // 開著時按鍵不傳給遊戲
      c.onclick = end; window.addEventListener('keydown', esc, true); setTimeout(function () { c.focus(); }, 0);
    });
  };
})();
