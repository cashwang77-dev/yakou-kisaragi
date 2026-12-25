/* 夜校・如月　雙人篇「看不見的她」（2026-12-25）：兩個人看到的東西不一樣，要靠溝通才過得去。
   沿用 coop.js 的房間、連線、主機跑怪物、倒地救援。cfg.duo＝這一夜的資料 D，主機決定、整包同步（訊息 dz）。
   第一夜：一人只看得見怪物、一人只看得見御札，撕掉一半就交換。
   第二夜：一人看得見順序、一人看得見地藏上的字。
   第三夜：自己的站位只有對方看得見，兩人要同時站上去；怪物也輪流只有一人看得見。
   最後各自選「一起走／妳先走」，三種結局。載入順序：opening.js 之後、gpu.js 之前。 */
const DUO = { on: false, want: false, D: null, last: '', sendT: 0, lastT: 0, swT: 0, hold: 0, bub: {}, flash: 0 };
const DUO_SC = [[2, ['kuchi']], [3, ['am']], [4, ['hk']]];
const DUO_GL = ['月', '鈴', '狐', '火', '花'], DUO_GN = [_L('月亮'), _L('鈴鐺'), _L('狐狸'), _L('火'), _L('花')];
const DUO_Q = [_L('別動！'), _L('快跑！'), _L('在妳附近！'), _L('這裡安全'), _L('來我這裡'), _L('好！')];
const DUO_T = [_L('看不見的她'), _L('對不上的暗號'), _L('不要放手')];
const DUO_STORY = [
  _L('放學後的教室只剩妳們兩個。窗外的天黑得太快，她轉頭問：「妳看到了嗎？」妳什麼也沒看到。'),
  _L('走廊的地藏排成一列。牆上的字和地藏上的字，妳們各看見一半。'),
  _L('舊校舍的地板上有兩個位置，剛好站得下兩個人。她腳下該站的地方，只有妳看得見。')];
const DUO_END = {
  go: [_L('結局「第三個影子」'), _L('妳們牽著手一起衝出校門。<br>隔天的合照裡，妳們中間多了一個影子。')],
  one: [_L('結局「留下的約定」'), _L('門關上之前，她笑著說：「明天見。」<br>隔天，全班只有妳記得她坐在哪裡。')],
  me: [_L('結局「留下的約定」'), _L('妳把她推出門外，聽見鎖扣上的聲音。<br>至少有一個人，會記得妳。')],
  stay: [_L('真結局「看得見妳」'), _L('兩個人同時說了「妳先走」。<br>門等的就是這句話。天亮了，這次妳們看見的是同一片天空。')]
};
const duoIdx = id => DUO.D ? DUO.D.ids.indexOf(id) : 0;
const duoRole = id => (duoIdx(id) + DUO.D.sw) % 2;                       // 0／1
const duoSeeGhost = () => !DUO.on || DUO.D.st === 1 || duoRole(COOP.id) === 0;
const duoSeeItem = i => { const D = DUO.D; return D.st === 0 ? duoRole(COOP.id) === 1 : D.st === 1 ? true : i !== duoIdx(COOP.id); };
const duoOther = id => DUO.D.ids.find(x => x !== id);

/* ---------- 介面 ---------- */
(() => {
  const st = document.createElement('style');
  st.textContent = `#duoHud{position:absolute;left:calc(var(--u)*10);top:calc(var(--u)*44);z-index:8;pointer-events:none;font-size:calc(var(--u)*9);line-height:1.6;text-shadow:0 0 4px #000,0 0 2px #000;max-width:calc(var(--u)*150)}
.phone #duoHud{font-size:calc(var(--u)*10.5);top:calc(var(--u)*50)}#duoHud b{color:#ffd36a}#duoHud s{color:var(--dim);text-decoration:none}
#duoHud .seq{display:flex;gap:calc(var(--u)*3);margin-top:calc(var(--u)*3)}#duoHud .seq i,#duoQ i{font:700 calc(var(--u)*12)/1.5 "Noto Serif TC",serif;width:1.5em;text-align:center;background:#efe6cf;color:#7a1218;box-shadow:0 0 calc(var(--u)*4) rgba(255,220,150,.4)}#duoHud .seq i.ok{background:#4a4236;color:#9b8f78;box-shadow:none}
#duoCard{z-index:12;background:rgba(4,3,6,.9)!important;cursor:pointer;text-align:center}#duoCard>div{width:min(88vw,calc(var(--u)*360))}
#duoCard small{color:var(--red);letter-spacing:.3em;font-size:calc(var(--u)*10)}#duoCard h2{font-family:"Noto Serif TC",serif;font-size:calc(var(--u)*22);letter-spacing:.2em;margin:calc(var(--u)*4) 0 calc(var(--u)*8)}
#duoCard p{font-size:calc(var(--u)*10.5);line-height:1.8;margin:0 0 calc(var(--u)*8)}#duoCard p.r{border:1px solid #6b655c;padding:calc(var(--u)*6);color:#ffe9b8}#duoCard em{color:var(--dim);font-style:normal;font-size:calc(var(--u)*9)}
#duoCard>div>*{animation:duoIn .7s both}#duoCard h2{animation-delay:.15s!important}#duoCard p{animation-delay:.45s!important}#duoCard p.r{animation-delay:.9s!important}@keyframes duoIn{from{opacity:0;transform:translateY(calc(var(--u)*8))}}
#duoQ{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--u)*66);z-index:10;pointer-events:auto;display:grid;grid-template-columns:repeat(3,auto);gap:calc(var(--u)*4);background:rgba(8,6,10,.88);border:1px solid #6b655c;padding:calc(var(--u)*5)}
#duoQ button{font:inherit;font-size:calc(var(--u)*9.5);min-height:36px;padding:calc(var(--u)*3) calc(var(--u)*7);background:#17131a;color:var(--ink);border:1px solid #514c47;white-space:nowrap;touch-action:manipulation;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3)}
#duoVote{z-index:12;background:rgba(4,3,6,.88)!important;text-align:center}#duoVote p{font-size:calc(var(--u)*11);line-height:1.9;margin:0 0 calc(var(--u)*10);width:min(88vw,calc(var(--u)*340))}
#duoVote .bar{height:2px;width:calc(var(--u)*220);background:var(--red);margin-top:calc(var(--u)*10);transform-origin:0 0}
#duoStart{color:#ffb3b8!important;border-color:var(--red)!important}#duoStart:disabled{opacity:.45}
#coopP .duoOnly{display:none}#coopP.duo .duoOnly{display:block}#coopP.duo .notDuo,#coopP.duo #coopStart{display:none}
#title #bDuo{border-color:#8c2a33;color:#ffc9cc}
.phone #title .btns{grid-template-columns:repeat(3,1fr);gap:calc(var(--u)*5)}.phone #title .btns button{width:calc(var(--u)*118);font-size:calc(var(--u)*10);letter-spacing:0;padding-left:2px;padding-right:2px}.phone #title #bFull,.phone #title #bStart,.phone #title #bCont{grid-column:1/4;font-size:calc(var(--u)*13)}
.phone.duoOn #coopChat,.phone .duoOn #coopChat{width:34%}.duoOn #coopLog div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.phone .duoOn #coopLog div:nth-last-child(n+4){display:none}
#end h2{text-align:center}.en #end h2.duoE{font-size:calc(var(--u)*24);letter-spacing:.06em}.coopAgain button{width:auto!important;padding-left:calc(var(--u)*10);padding-right:calc(var(--u)*10)}`;
  document.head.appendChild(st);
  const w = $('#wrap'), add = (id, cls, html) => { const e = document.createElement('div'); e.id = id; e.className = cls; e.innerHTML = html || ''; w.appendChild(e); return e; };
  add('duoHud', 'hide'); add('duoQ', 'hide'); add('duoCard', 'ui full hide'); add('duoVote', 'ui full hide');
  $('#duoCard').addEventListener('click', () => $('#duoCard').classList.add('hide'));
  // 標題入口與大廳
  $('#title .btns').insertAdjacentHTML('beforeend', _L('<button id="bDuo">🔗 雙人篇</button>'));
  const p0 = $('#coopP .hb>p'); p0.classList.add('notDuo');
  p0.insertAdjacentHTML('afterend', _L('<p class="duoOnly">雙人篇「看不見的她」：2 人限定，共三夜。<br>她看得見的，妳看不見；妳看得見的，她也看不見。用標記、快速對話或語音告訴對方，才走得出去。</p>'));
  const h0 = $('#coopP h2').innerHTML, open = d => { DUO.want = d; $('#coopP').classList.toggle('duo', d); $('#coopP h2').innerHTML = d ? _L('雙人篇') : h0; };
  const _b = $('#bCoop').onclick; $('#bCoop').onclick = e => { open(false); _b(e); };
  $('#bDuo').onclick = e => { open(true); _b(e); };
  $('#coopStart').insertAdjacentHTML('afterend', '<button id="duoStart" disabled></button>');
  $('#duoStart').onclick = () => { if (Object.keys(COOP.P).length !== 2) return; DUO.on = true; duoStart(0); };
  $('#coopStart').addEventListener('click', () => { DUO.on = false; }, true);
  // 快速對話
  $('#coopBtns').insertAdjacentHTML('beforeend', _L('<button type="button" id="duoTalk">💬 說話</button>'));
  $('#duoTalk').style.cssText = $('#coopBtns button').style.cssText;
  const stop = e => { e.preventDefault(); e.stopPropagation(); };
  $('#duoTalk').addEventListener('pointerdown', e => { stop(e); $('#duoQ').classList.toggle('hide'); });
  $('#duoQ').addEventListener('pointerdown', e => { stop(e); const b = e.target.closest('button'); if (!b) return; $('#duoQ').classList.add('hide'); duoSayMine(+b.dataset.k); });
})();
{ const _w = coopWho; coopWho = function () { _w(); const n = Object.keys(COOP.P).length, b = $('#duoStart'); b.disabled = n !== 2; b.textContent = n < 2 ? _L('雙人篇：等待她加入…') : n > 2 ? _L('雙人篇限 2 人') : _L('🔗 開始雙人篇'); }; }
function duoHud() {
  const D = DUO.D, h = $('#duoHud'); if (!DUO.on || !D) return;
  const r = duoRole(COOP.id), see = (a, b) => _L`<div>妳看得見：<b>${a}</b></div><s>看不見：${b}</s>`; let t = '';
  if (D.ph !== 'play') t = '';
  else if (D.st === 0) t = r ? see(_L('御札'), _L('怪物')) : see(_L('怪物'), _L('御札'));
  else if (D.st === 1) t = r ? see(_L('地藏上的字'), _L('順序')) : see(_L('順序'), _L('地藏上的字')) + `<div class="seq">${D.seq.map((g, i) => `<i class="${i < D.k ? 'ok' : ''}">${DUO_GL[g]}</i>`).join('')}</div>`;
  else t = see(r ? _L('她該站的位置') : _L('她該站的位置、怪物'), r ? _L('自己的位置、怪物') : _L('自己的位置'));
  h.innerHTML = t;
  $('#duoQ').innerHTML = DUO_Q.map((q, i) => `<button type="button" data-k="${i}">${q}</button>`).join('') + (D.st === 1 ? DUO_GL.map((g, i) => `<button type="button" data-k="${10 + i}"><i>${g}</i>${DUO_GN[i]}</button>`).join('') : '');
}
function duoCard() {
  const D = DUO.D, c = $('#duoCard'), r = duoRole(COOP.id);
  const how = [r ? _L('妳看得見御札，看不見怪物。站在御札旁邊就能撕下。她會告訴妳哪裡危險。') : _L('妳看得見怪物，看不見御札。跟著她，告訴她怪物在哪裡。'),
    r ? _L('妳看得見地藏上的字。她知道順序，照她說的，站到對的地藏旁邊點亮。') : _L('左上角是點亮地藏的順序。只有她看得見地藏上的字，把順序告訴她。'),
    _L('妳看得見她該站的位置，她看得見妳的。站過去按「標記」告訴對方，然後兩個人同時站好。')][D.st];
  c.innerHTML = _L`<div><small>第 ${D.st + 1} 夜</small><h2>${DUO_T[D.st]}</h2><p>${DUO_STORY[D.st]}</p><p class="r">${how}</p><em>點一下開始（怪物 9 秒後才會動）</em></div>`;
  c.classList.remove('hide'); clearTimeout(DUO.cardT); DUO.cardT = setTimeout(() => c.classList.add('hide'), 9000);
}
function duoSayMine(k) { if (!DUO.on || G.mode !== 'play') return; if (COOP.host) duoSaid(COOP.id, k); else coopSend({ t: 'dq', k }); }
function duoSaid(id, k) {   // 傳代號，各自用自己的語言顯示
  const s = k >= 10 ? DUO_GL[k - 10] : DUO_Q[k], p = COOP.P[id]; if (!s || !p) return;
  DUO.bub[id] = { s: k >= 10 && LANG === 'en' ? s + ' ' + DUO_GN[k - 10] : s, until: G.t + 4 };
  coopLog(p.n + _L('：') + s); if (id !== COOP.id) tone(740, .1, 'sine', .06, 990);
  if (COOP.host) coopSend({ t: 'dq', id, k });
}

/* ---------- 主機：開局 ---------- */
function duoPick(n, far, gap, from) {   // 找 n 個走得到、彼此分散的格子
  const all = reachTiles(true), out = [], [fx, fy] = from || [P.x, P.y];
  for (const k of [1, .7, .45, .2]) {
    const c = all.filter(([x, y]) => dist(x + .5, y + .5, fx, fy) > far * k);
    for (let i = 0; i < 500 && out.length < n; i++) { const p = c[Math.random() * c.length | 0]; if (p && out.every(o => dist(o[0], o[1], p[0], p[1]) > gap * k)) out.push(p); }
    if (out.length >= n) break;
  }
  return out.map(([x, y]) => ({ x: x + .5, y: y + .5, s: 0, p: 0 }));
}
function duoSeq(D, n) { const g = [0, 1, 2, 3, 4].sort(() => Math.random() - .5); D.it.forEach((o, i) => { o.g = g[i]; o.s = o.p = 0; o.a = 0; }); D.seq = g.slice().sort(() => Math.random() - .5).slice(0, n); D.k = 0; }
function duoPads(D) {   // 兩個站位相距 3～7 格
  const all = reachTiles(true), old = D.it.length ? D.it[0] : { x: P.x, y: P.y }; let best = null;
  for (let i = 0; i < 400; i++) {
    const a = all[Math.random() * all.length | 0], b = all[Math.random() * all.length | 0], d = dist(a[0], a[1], b[0], b[1]);
    if (d < 3 || d > 7) continue; const m = dist(a[0], a[1], old.x, old.y); if (m > 6 && m < 20) { best = [a, b]; break; } if (!best) best = [a, b];
  }
  D.it = best.map(([x, y]) => ({ x: x + .5, y: y + .5, s: 0, p: 0 }));
}
function duoStart(st) {
  if (Object.keys(COOP.P).length !== 2) { toast(_L('雙人篇要剛好兩個人，請她用同一個房號重新加入')); return; }
  DUO.on = true; Object.values(COOP.P).forEach(p => Object.assign(p, { down: 0, rv: 0 }, st ? {} : { kc: 0, sv: 0, dn: 0, sh: 0, fs: 0 })); COOP.trans = 0;
  const other = Object.keys(COOP.P).find(i => i !== COOP.id);
  const D = { st, ids: [COOP.id, other], sw: Math.random() * 2 | 0, ph: 'play', it: [], seq: [], k: 0, r: 0, v: {}, end: '' };
  const cfg = { scene: DUO_SC[st][0], mons: DUO_SC[st][1], keys: [[-99, -99]], stage: st, total: 3, nk: 1, duo: D };
  coopBegin(cfg);   // 先用自己的地圖開局，才知道哪些格子走得到
  if (st === 0) D.it = duoPick(4, 8, 6); else if (st === 1) { D.it = duoPick(5, 5, 4); duoSeq(D, 3); } else duoPads(D);
  duoHud(); DUO.last = ''; coopSend({ t: 'start', cfg });
}
{ const _s = coopStartHost; coopStartHost = function (stage) { if (DUO.on) return duoStart(stage || 0); return _s(stage); }; }
{ const _b = coopBegin; coopBegin = function (cfg) {
    DUO.on = !!cfg.duo; DUO.D = cfg.duo || null;
    if (DUO.on) $('#coopLog').innerHTML = '';
    _b(cfg);
    $('#wrap').classList.toggle('duoOn', DUO.on); $('#end h2').classList.remove('duoE'); DUO.seenAt = performance.now(); DUO.warn = 0;
    $('#duoTalk').classList.toggle('hide', !DUO.on); $('#duoHud').classList.toggle('hide', !DUO.on); $('#duoQ').classList.add('hide'); $('#duoVote').classList.add('hide');
    if (!DUO.on) return;
    if (COOP.host) { DIFF.chase *= .9; DIFF.walk *= .9; }   // 有一個人看不見，怪物慢一點
    $('#coopLog').innerHTML = ''; DUO.bub = {}; DUO.hold = G.t + 9; DUO.swT = G.t + 29; DUO.lastT = G.t + 9; DUO.voteT = 0;
    chapter(_L`第 ${cfg.stage + 1} 夜`, DUO_T[cfg.stage]); DUO.seen = ''; duoSeen(); duoCard();
  }; }
{ const _o = coopObj; coopObj = function () {
    if (!DUO.on) return _o(); const D = DUO.D;
    setObj(_L`第 ${D.st + 1}/3 夜　` + (D.ph !== 'play' ? _L('一起回到出發點（地上發光的圈）！') : D.st === 0 ? _L`撕下御札 ${D.it.filter(o => o.s).length} / 4` : D.st === 1 ? _L`照順序點亮地藏（第 ${D.r + 1}/2 次）` : _L`同時站上兩人的位置 ${D.r} / 3`));
  }; }
for (const k of ['ghostUpdate', 'amUpdate', 'hkUpdate']) {   // 說明卡與交換視線時怪物停住
  const wrap = f => function (dt) { if (DUO.on && COOP.on && (G.t < DUO.hold || DUO.D.ph === 'vote')) return; return f(dt); };
  if (k === 'ghostUpdate') ghostUpdate = wrap(ghostUpdate); else if (k === 'amUpdate') amUpdate = wrap(amUpdate); else hkUpdate = wrap(hkUpdate);
}

/* ---------- 主機：每格更新 ---------- */
{ const _t = coopHostTick; coopHostTick = function (dt) {
    if (DUO.on) COOP.lastKeyT = G.t;   // 沒有鑰匙，不要跳鑰匙提示
    _t(dt); if (DUO.on && COOP.on && G.mode === 'play') duoTick(dt);
  }; }
function duoGood(msg) { DUO.lastT = G.t; coopObj(); coopSys(msg); sfx.pick(); }
function duoSwap() { const D = DUO.D; D.sw ^= 1; DUO.hold = Math.max(DUO.hold, G.t + 2.5); DUO.swT = G.t + 20; }
function duoExit() {
  const D = DUO.D, S = COOP_SCENES[COOP.cfg.scene].spawn, m = { t: 'pg', x: S[0], y: S[1], n: _L('出口'), c: '#8cffaa' };
  D.ph = 'exit'; COOP.keys[0].t = 1; if (D.st === 2) COOP.trans = 1;   // 第三夜自己收尾：先投票
  coopAddPing(m); coopSend(m); duoGood(_L('門開了！兩個人一起回到出發點'));
}
function duoTick(dt) {
  const D = DUO.D, ps = D.ids.map(i => COOP.P[i]);
  // 隊友沒有正常離開（關頁、手機鎖屏、斷網）：7 秒提醒、20 秒結束
  const quiet = COOP.conns.length ? performance.now() - DUO.seenAt : 0;
  if (quiet > 7000 && !DUO.warn) { DUO.warn = 1; toast(_L('她的連線不穩，等她一下……')); } else if (quiet < 2000) DUO.warn = 0;
  if (quiet > 20000) { const id = duoOther(COOP.id); COOP.conns.filter(c => c.peer === id).forEach(c => { try { c.close(); } catch (e) { } }); COOP.conns = COOP.conns.filter(c => c.peer !== id); delete COOP.P[id]; ps[D.ids.indexOf(id)] = null; }
  if (!ps[0] || !ps[1]) { D.end = 'left'; coopEnd(0); return; }
  const near = (p, o, r) => !p.down && dist(p.x, p.y, o.x, o.y) < r;
  if (D.ph === 'play' && D.st === 0) {
    const w = ps[duoRole(D.ids[1]) === 1 ? 1 : 0];   // 看得見御札的那位才撕得到
    for (const o of D.it) { if (o.s) continue; o.p = near(w, o, .95) ? o.p + dt : Math.max(0, o.p - dt);
      if (o.p >= 1.2) { o.s = 1; o.p = 0; w.kc = (w.kc || 0) + 1; addNoise(o.x, o.y, 8); const n = D.it.filter(q => q.s).length; duoGood(_L`${w.n} 撕下了一張御札（${n} / 4）`); if (n === 2) duoSwap(); if (n === 4) duoExit(); break; } }
  } else if (D.ph === 'play' && D.st === 1) {
    for (const o of D.it) { const w = ps.find(p => near(p, o, .95)); if (!w) { o.a = 0; o.p = 0; continue; } if (o.s || o.a) continue;   // o.a：點錯後要先離開
      o.p += dt; if (o.p < 1.2) continue; o.p = 0;
      if (o.g === D.seq[D.k]) { o.s = 1; D.k++; w.kc = (w.kc || 0) + 1;
        if (D.k < D.seq.length) duoGood(_L`地藏亮了（${D.k} / ${D.seq.length}）`);
        else if (!D.r) { D.r = 1; duoSwap(); duoSeq(D, 4); D.it.forEach(q => q.a = 1); duoGood(_L('全部亮了……字又變了！這次換另一個人看順序')); }
        else duoExit();
      } else { D.it.forEach(q => q.s = 0); D.k = 0; o.a = 1; addNoise(o.x, o.y, 14); if (G.t > DUO.hold) COOP.lure = { id: D.ids[ps.indexOf(w)], until: G.t + 4 }; DUO.lastT = G.t; coopSys(_L('順序錯了！地藏全部熄滅，怪物聽見了')); coopSend({ t: 'dx' }); duoBad(); }
      break; }
  } else if (D.ph === 'play') {
    const on = D.it.map((o, i) => near(ps[i], o, .9)); D.it.forEach((o, i) => o.s = on[i] ? 1 : 0);
    const both = on[0] && on[1], p = both ? D.it[0].p + dt : 0; D.it.forEach(o => o.p = p);
    if (p >= 1.4) { D.r++; if (D.r >= 3) duoExit(); else { duoPads(D); duoGood(_L`兩個人的影子重疊了（${D.r} / 3）`); } }
    if (G.t > DUO.swT) duoSwap();
  } else if (D.ph === 'exit' && D.st === 2) {
    const S = COOP_SCENES[COOP.cfg.scene].spawn;
    if (ps.every(p => p.down || dist(p.x, p.y, S[0], S[1]) < 2.6)) { D.ph = 'vote'; D.v = {}; DUO.voteT = G.t + 25; }
  } else if (D.ph === 'vote') {
    const v = D.ids.map(i => D.v[i]);
    if ((v[0] && v[1]) || G.t > DUO.voteT) {
      const a = v[0] || 'go', b = v[1] || 'go'; D.v = { [D.ids[0]]: a, [D.ids[1]]: b }; D.end = a === b ? a : 'one';
      duoSync(true); coopSend({ t: 'end', win: 1 }); coopEnd(1); return;
    }
  }
  // 太久沒進展：替兩個人標出下一個目標
  if (D.ph === 'play' && G.t - DUO.lastT > 75) { DUO.lastT = G.t - 35;
    const o = D.st === 1 ? D.it.find(q => q.g === D.seq[D.k]) : D.it.find(q => !q.s); if (o) { const m = { t: 'pg', x: o.x, y: o.y, n: '？', c: '#ffe08a' }; coopAddPing(m); coopSend(m); coopSys(_L('遠處有什麼東西亮了一下……（已標出來）')); } }
  DUO.sendT -= dt; if (DUO.sendT <= 0) { DUO.sendT = .12; duoSync(); }
  duoSeen();
}
function duoSync(force) { const s = JSON.stringify(DUO.D, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v); if (!force && s === DUO.last) return; DUO.last = s; coopSend({ t: 'dz', d: JSON.parse(s) }); }
// 兩邊共用：資料變了 → 更新目標、角色提示、投票畫面
function duoSeen() {
  const D = DUO.D, k = [D.st, D.sw, D.ph, D.k, D.r, D.it.filter(o => o.s).length].join();
  if (k === DUO.seen) return; const o = (DUO.seen || '').split(','); DUO.seen = k;
  if (o[0] === String(D.st) && o[1] !== String(D.sw) && D.ph === 'play') { DUO.flash = 1; sfx.whoosh(); toast(_L('視線交換了！')); }
  coopObj(); duoHud(); if (D.ph === 'vote' && o[2] !== 'vote') duoVote();
}
function duoBad() { shake = 7; G.flash = .5; sfx.sting(); }
function duoVote() {
  const e = $('#duoVote');
  e.innerHTML = _L('<p>校門只開了一條縫。廣播響起：<br>「請留下一位同學，協助關燈。」<br>她聽不到妳的選擇，妳也聽不到她的。</p><div class="btns"><button data-v="go">一起走</button><button data-v="stay">妳先走，我留下</button></div><div class="bar"></div>');
  e.classList.remove('hide'); $('#duoQ').classList.add('hide');
  e.querySelector('.bar').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: 25000, fill: 'forwards' });
  e.querySelectorAll('button').forEach(b => b.onclick = () => { if (COOP.host) DUO.D.v[COOP.id] = b.dataset.v; else coopSend({ t: 'dv', v: b.dataset.v }); e.querySelector('.btns').innerHTML = _L('<p>等她決定……</p>'); });
}

/* ---------- 訊息 ---------- */
{ const _h = coopHostMsg; coopHostMsg = function (id, m) {
    if (DUO.on) DUO.seenAt = performance.now();
    if (m.t === 'dq') { if (DUO.on && G.mode === 'play') duoSaid(id, m.k | 0); return; }
    if (m.t === 'dv') { if (DUO.on && DUO.D.ph === 'vote' && (m.v === 'go' || m.v === 'stay')) DUO.D.v[id] = m.v; return; }
    return _h(id, m);
  }; }
{ const _c = coopClientMsg; coopClientMsg = function (m) {
    if (m.t === 'dz') { if (DUO.on && m.d) { DUO.D = m.d; duoSeen(); } return; }
    if (m.t === 'dq') { if (DUO.on) duoSaid(m.id, m.k | 0); return; }
    if (m.t === 'dx') { duoBad(); return; }
    return _c(m);
  }; }

/* ---------- 結局 ---------- */
{ const _e = coopEnd; coopEnd = function (win) {
    if (G.mode !== 'play') return; _e(win);
    ['#duoHud', '#duoQ', '#duoCard', '#duoVote'].forEach(q => $(q).classList.add('hide')); if (!DUO.on) return;
    $('#end h2').classList.add('duoE');
    const D = DUO.D, e = $('#end'), r = document.querySelector('.coopRes'); if (r) r.remove();
    if (!win) { e.querySelector('h2').textContent = _L('兩個人都看不見了'); e.querySelector('p').innerHTML = D.end === 'left' ? _L('她的連線中斷了。') : _L`黑暗裡，妳們還牽著手。<br><small>（倒在第 ${D.st + 1} 夜）</small>`; return; }
    const k = D.end === 'one' && D.v[COOP.id] === 'stay' ? 'me' : D.end || 'go', E = DUO_END[k];
    let got = 0; try { got = +localStorage.getItem('yakou_kisaragi_duo') || 0; got |= { go: 1, one: 2, me: 2, stay: 4 }[k]; localStorage.setItem('yakou_kisaragi_duo', got); } catch (x) { }
    e.querySelector('h2').textContent = E[0]; e.querySelector('p').innerHTML = E[1] + _L`<br><small>雙人篇結局 ${[1, 2, 4].filter(b => got & b).length} / 3</small>`;
  }; }

/* ---------- 畫面 ---------- */
{ const _s = coopSprites; coopSprites = function (list) {
    _s(list); if (!DUO.on || !COOP.on || DUO.D.ph !== 'play') return; const D = DUO.D;
    D.it.forEach((o, i) => {
      if (D.st === 0 && (o.s || !duoSeeItem(i))) return;
      if (D.st === 2 && !duoSeeItem(i) && !o.s) return;
      list.push({ d: D.st === 2 ? o.x + o.y - 2 : o.x + o.y, f: () => {
        const [x, y] = iso(o.x, o.y), pu = .5 + .5 * Math.sin(G.t * 3 + i); ctx.save();
        if (D.st === 0) { const by = y - 17 + Math.sin(G.t * 2 + i) * 2; ctx.fillStyle = `rgba(255,214,120,${.12 + .12 * pu})`; ctx.beginPath(); ctx.arc(x, by, 15, 0, 7); ctx.fill(); ctx.fillStyle = '#efe0b4'; ctx.fillRect(x - 5, by - 10, 10, 20); ctx.fillStyle = '#a3161f'; ctx.fillRect(x - 3, by - 8, 6, 1.5); ctx.fillRect(x - .8, by - 6, 1.6, 12); ctx.fillRect(x - 3, by - 2, 6, 1.4); ctx.fillRect(x - 3, by + 3, 6, 1.4); }
        else if (D.st === 1) duoJizo(x, y, o, pu);
        else { ctx.strokeStyle = o.s ? '#a5ffc0' : '#8fd0ff'; ctx.fillStyle = o.s ? 'rgba(120,255,170,.28)' : `rgba(120,190,255,${.12 + .14 * pu})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 17, 8.5, 0, 0, 7); ctx.fill(); ctx.stroke(); }
        if (o.p > .05) { ctx.strokeStyle = '#ffe08a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - 14, 15, -Math.PI / 2, -Math.PI / 2 + Math.min(1, o.p / (D.st === 2 ? 1.4 : 1.2)) * Math.PI * 2); ctx.stroke(); }
        ctx.restore();
      } });
    });
  }; }
function duoJizo(x, y, o, pu) {   // 小地藏：石身、紅圍兜；亮了有燭光
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(x, y, 11, 5, 0, 0, 7); ctx.fill();
  if (o.s) { ctx.fillStyle = `rgba(255,190,90,${.22 + .16 * pu})`; ctx.beginPath(); ctx.arc(x, y - 12, 22, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#6f7278'; ctx.fillRect(x - 9, y - 3, 18, 5); ctx.fillStyle = '#9a9da3'; ctx.beginPath(); ctx.moveTo(x - 7, y - 2); ctx.lineTo(x - 5, y - 16); ctx.lineTo(x + 5, y - 16); ctx.lineTo(x + 7, y - 2); ctx.fill();
  ctx.fillStyle = '#b4171f'; ctx.beginPath(); ctx.moveTo(x - 6, y - 15); ctx.lineTo(x + 6, y - 15); ctx.lineTo(x, y - 6); ctx.fill();
  ctx.fillStyle = '#b3b6bb'; ctx.beginPath(); ctx.arc(x, y - 20, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#2b2b30'; ctx.fillRect(x - 3, y - 20, 2, 1); ctx.fillRect(x + 1, y - 20, 2, 1);
}
{ const _r = render; render = function () {
    if (!DUO.on || !COOP.on || !DUO.D) return _r();
    const hide = !duoSeeGhost(), a = GH.active, b = AM.state, c = HK.state;
    if (hide) { GH.active = false; AM.state = 'off'; HK.state = 'off'; }
    try { _r(); } finally { if (hide) { GH.active = a; AM.state = b; HK.state = c; } }
    const D = DUO.D; ctx.save(); ctx.textAlign = 'center';
    // 地藏上的字（暗處也看得到）
    if (D.st === 1 && D.ph === 'play') D.it.forEach(o => { const [x, y] = iso(o.x, o.y), see = duoRole(COOP.id) === 1; ctx.fillStyle = o.s ? '#ffc36a' : see ? '#efe6cf' : 'rgba(150,150,160,.8)'; ctx.fillRect(x - 9, y - 47, 18, 18); ctx.fillStyle = '#7a1218'; ctx.font = '700 14px "Noto Serif TC",serif'; ctx.fillText(see ? DUO_GL[o.g] : '？', x, y - 33); if (o.a && !o.s && dist(P.x, P.y, o.x, o.y) < .95) { ctx.font = '700 12px "Noto Sans TC",sans-serif'; ctx.fillStyle = '#ffe08a'; ctx.fillText(_L('退開一步再靠近'), x, y - 53); } });
    // 看得見的人：怪物有紅色輪廓光，畫面外用紅箭頭指方向
    if (D.ph !== 'vote' && D.st !== 1 && !hide) {
      const e = a ? GH : b !== 'off' ? AM : c !== 'off' ? HK : null;
      if (e) { const [x, y] = iso(e.x, e.y), k = .5 + .5 * Math.sin(G.t * 6), m = 20;
        if (x < m || x > VW - m || y < m || y > VH - m) { if (dist(e.x, e.y, P.x, P.y) < 18) { const an = Math.atan2(y - VH / 2, x - VW / 2), q = Math.min((VW / 2 - m) / Math.abs(Math.cos(an) || 1e-6), (VH / 2 - m) / Math.abs(Math.sin(an) || 1e-6)); ctx.translate(VW / 2 + Math.cos(an) * q, VH / 2 + Math.sin(an) * q); ctx.rotate(an); ctx.globalAlpha = .5 + .4 * k; ctx.fillStyle = '#ff4a55'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-6, -7); ctx.lineTo(-2, 0); ctx.lineTo(-6, 7); ctx.fill(); } }
        else { const g = ctx.createRadialGradient(x, y - 24, 3, x, y - 24, 34); g.addColorStop(0, `rgba(255,50,60,${.3 + .15 * k})`); g.addColorStop(1, 'rgba(255,50,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 34, y - 58, 68, 68); } }
    }
    ctx.restore(); ctx.save(); ctx.textAlign = 'center';
    for (const id in DUO.bub) { const q = DUO.bub[id], p = id === COOP.id ? P : COOP.view[id] || COOP.P[id]; if (!p || G.t > q.until) { delete DUO.bub[id]; continue; }   // 頭上的話
      const [x, y] = iso(p.x, p.y); ctx.font = '700 12px "Noto Sans TC",sans-serif'; const w = ctx.measureText(q.s).width + 14; ctx.globalAlpha = Math.min(1, (q.until - G.t) * 2); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - w / 2, y - 82, w, 19); ctx.beginPath(); ctx.moveTo(x - 4, y - 63); ctx.lineTo(x + 4, y - 63); ctx.lineTo(x, y - 57); ctx.fill(); ctx.fillStyle = '#1a1216'; ctx.fillText(q.s, x, y - 68); }
    if (DUO.flash > 0) { DUO.flash -= .035; const f = Math.max(0, DUO.flash), h = VH / 2 * Math.sin(f * Math.PI); ctx.globalAlpha = 1; ctx.fillStyle = '#050307'; ctx.fillRect(0, 0, VW, h); ctx.fillRect(0, VH - h, VW, h); }   // 眨眼
    ctx.restore();
  }; }

/* ---------- 測試（?test=duo／duoc／duoend） ---------- */
async function testDuo(kind) {
  const R = [], ok = (n, v) => { R.push(n + '=' + v); if (!v) throw 'FAIL ' + n; };
  const till = async (f, ms = 6000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(30); return !!f(); };
  try {
    COOP.id = 'H'; COOP.P = {}; coopAdd('H', 'A'); coopAdd('C', 'B'); COOP.host = kind !== 'duoc'; const sent = []; coopSend = o => sent.push(JSON.parse(JSON.stringify(o)));
    if (kind === 'duoc') {   // 客戶端：套用主機資料
      COOP.id = 'C'; const D = { st: 0, ids: ['H', 'C'], sw: 0, ph: 'play', it: [{ x: 6.5, y: 23.5, s: 0, p: 0 }], seq: [], k: 0, r: 0, v: {}, end: '' };
      coopClientMsg({ t: 'start', cfg: { scene: 2, mons: ['kuchi'], keys: [[-99, -99]], stage: 0, total: 3, duo: D } }); await wait(200);
      ok('on', DUO.on && G.mode === 'play'); ok('noGhost', !duoSeeGhost()); ok('seeItem', duoSeeItem(0));
      coopClientMsg({ t: 'dz', d: { ...D, sw: 1 } }); ok('swap', duoSeeGhost() && !duoSeeItem(0)); ok('flash', DUO.flash > 0);
      coopClientMsg({ t: 'dq', id: 'H', k: 1 }); ok('bubble', !!DUO.bub.H);
      coopClientMsg({ t: 'dz', d: { ...D, st: 2, ph: 'vote' } }); ok('vote', !$('#duoVote').classList.contains('hide')); $('#duoVote button[data-v=stay]').click(); ok('sent', sent.some(m => m.t === 'dv' && m.v === 'stay'));
      coopClientMsg({ t: 'dz', d: { ...D, st: 2, ph: 'vote', end: 'one', v: { H: 'go', C: 'stay' } } }); coopClientMsg({ t: 'end', win: 1 }); ok('end', $('#end h2').textContent === DUO_END.me[0] && !$('#end').classList.contains('hide'));
      document.title = 'PASS ' + R.join(' '); return;
    }
    const off = () => { GH.active = false; AM.state = 'off'; HK.state = 'off'; };
    const put = (i, o) => { const id = DUO.D.ids[i]; if (id === COOP.id) { P.x = o.x; P.y = o.y; } else Object.assign(COOP.P[id], { x: o.x, y: o.y }); };
    const from = +(Q.get('stage') || 0);
    duoStart(from); await wait(100); ok('start', sent.some(m => m.t === 'start' && m.cfg.duo.it.length));
    if (from === 0) { const D = DUO.D; ok('items', D.it.length === 4); off();
      const wr = duoRole('H') === 1 ? 1 : 0; put(wr, D.it[0]); await wait(1500); ok('blindCantTake', !D.it[0].s);
      for (let i = 0; i < 4; i++) { const w = duoRole('H') === 1 ? 0 : 1; put(1 - w, { x: P.x, y: P.y }); put(w, D.it[i]); ok('take' + i, await till(() => D.it[i].s)); if (i === 1) ok('swapped', G.t < DUO.hold + 1); }
      ok('exit', D.ph === 'exit'); const S = COOP_SCENES[2].spawn; put(0, { x: S[0], y: S[1] }); put(1, { x: S[0], y: S[1] }); ok('next', await till(() => DUO.D.st === 1, 8000)); }
    if (from <= 1) { const D = DUO.D; off(); ok('jizo', D.it.length === 5); const away = { x: P.x, y: P.y };
      const bad = D.it.find(o => o.g !== D.seq[0]); put(0, away); put(1, bad); ok('wrong', await till(() => sent.some(m => m.t === 'dx'))); ok('reset', D.k === 0);
      for (let r = 0; r < 2; r++) { const n = D.seq.length; for (let k = 0; k < n; k++) { put(1, { x: away.x, y: away.y }); await wait(60); put(1, D.it.find(o => o.g === D.seq[k])); const kk = k; ok('r' + r + 'k' + k, await till(() => D.k > kk || D.r > r || D.ph === 'exit')); } }
      ok('exit2', D.ph === 'exit'); const S = COOP_SCENES[3].spawn; put(0, { x: S[0], y: S[1] }); put(1, { x: S[0], y: S[1] }); ok('next2', await till(() => DUO.D.st === 2, 8000)); }
    { const D = DUO.D; off(); for (let r = 0; r < 3; r++) { const [a, b] = D.it; put(0, a); await wait(200); ok('alone' + r, D.r === r); put(1, b); ok('pad' + r, await till(() => D.r > r)); }
      const S = COOP_SCENES[4].spawn; put(0, { x: S[0], y: S[1] }); put(1, { x: S[0], y: S[1] }); ok('vote', await till(() => D.ph === 'vote')); await wait(200);
      const e = Q.get('end') || 'stay'; coopHostMsg('C', { t: 'dv', v: e === 'one' ? 'go' : e }); $(`#duoVote button[data-v=${e === 'one' ? 'stay' : e}]`).click();
      ok('end', await till(() => G.mode === 'end')); ok('text', $('#end h2').textContent === DUO_END[e === 'one' ? 'me' : e][0]); }
    document.title = 'PASS ' + R.join(' ');
  } catch (e) { document.title = 'ERR ' + e + ' ' + R.join(' '); }
}
async function testDuoMap() {   // 每夜各抽 40 次，物件都要走得到、數量夠
  let bad = 0, n = 0; COOP.id = 'H'; COOP.P = {}; COOP.host = true; coopAdd('H', 'A'); coopAdd('C', 'B');
  try { for (let st = 0; st < 3; st++) for (let i = 0; i < 25; i++) { duoStart(st); const t = new Set(reachTiles(true).map(q => q.join())); n++; if (DUO.D.it.length !== [4, 5, 2][st] || DUO.D.it.some(o => !t.has(Math.floor(o.x) + ',' + Math.floor(o.y))) || (st === 2 && dist(DUO.D.it[0].x, DUO.D.it[0].y, DUO.D.it[1].x, DUO.D.it[1].y) < 3)) bad++; }
    document.title = (bad ? 'FAIL ' : 'PASS ') + n + ' bad=' + bad; } catch (e) { document.title = 'ERR ' + e; }
}
{ const _t = runTest; runTest = async function (kind) { if (kind === 'duo' || kind === 'duoc') return testDuo(kind); if (kind === 'duomap') return testDuoMap(); return _t(kind); }; }
