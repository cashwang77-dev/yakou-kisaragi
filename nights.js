/* 夜校・如月　無盡怪談夜（2026-12-19）：每晚都不一樣的迷宮
   隨機房間＋走廊（場景 20，四種場地輪流），撿齊御札 → 鳥居打開 → 選一個加護 → 下一夜。
   鬼各有習性：裂口女（看到就追）／妃姬子（一直慢慢靠近）／Teke Teke（直線暴衝）／人體模型（沒看牠才動）／瑪莉（電話倒數，用光照退）
   今日怪談：同一天大家的地圖都一樣。只記本機紀錄。載入順序：sidestory.js 之後。 */
const NG_KEY = 'yakou_kisaragi_nights', N20 = 20;
const NG = { n: 0, seed: 1, boon: {}, gh: [], total: 0, t: 0, need: 3, got: 0, theme: 0, rule: '', rooms: [], field: null, fT: 0, gate: null, daily: false, doll: 0, busy: false };
const NG_THEME = [
  { art: 2, room: '_', hall: ':', name: () => _L('深夜的校舍'), lamp: '190,200,255', hide: ['locker', 'cabinet', 'desk'], deco: ['desk', 'shelf'] },
  { art: 4, room: '_', hall: ':', name: () => _L('舊校舍的夾層'), lamp: '255,190,120', hide: ['cabinet', 'box', 'locker'], deco: ['box', 'desk'] },
  { art: 5, room: '=', hall: '=', name: () => _L('沒有出口的月台'), lamp: '255,214,150', hide: ['locker', 'box', 'trash'], deco: ['bench', 'trash'] },
  { art: 1, room: ',', hall: '.', fence: 'f', name: () => _L('重複的後院'), lamp: '160,190,255', hide: ['bush', 'trash', 'box'], deco: ['tree', 'bush'] },
];
const NG_RULE = { '': () => '', dark: () => _L('停電：燈少了一半'), quiet: () => _L('寂靜：腳步聲傳得更遠'), rich: () => _L('遺失物：補給變多'), many: () => _L('百鬼：多一隻鬼，多一個箱子') };
const NG_BOON = [
  ['foot', () => _L('韋駄天的草鞋'), () => _L('移動快 8%'), 3],
  ['soft', () => _L('貓足襪'), () => _L('跑步的聲音減半'), 1],
  ['heart', () => _L('保健室的熱牛奶'), () => _L('回復 3 顆心'), 9],
  ['sense', () => _L('第六感'), () => _L('箭頭會指向最近的御札'), 1],
  ['lamp', () => _L('清明的燈'), () => _L('被手電筒照到的鬼變慢'), 2],
  ['bell', () => _L('神樂鈴'), () => _L('隔著牆也看得到附近的鬼'), 1],
  ['doll', () => _L('替身人偶'), () => _L('倒下時，代替妳一次'), 2],
  ['salt', () => _L('盛鹽'), () => _L('每夜開始時，鬼晚 12 秒才動'), 2],
  ['lung', () => _L('田徑隊的肺'), () => _L('體力回復加倍'), 1],
  ['bag', () => _L('夜行背包'), () => _L('護身符、滅火器、板擦各一個'), 9],
];
/* 走 w／追 c：格/秒（咪醬走 2.5、跑 4.3、蹲 1.4） */
const NG_KIND = {
  kuchi: { name: () => _L('裂口女'), w: 1.7, c: 3.3, see: 5.6, spr: g => IMG[g.chase > G.t ? 'kuchisake_chase' : 'kuchisake'] },
  hime: { name: () => _L('妃姬子'), w: 1.15, c: 1.5, see: 0, spr: () => IMG.hikiko },
  teke: { name: () => _L('Teke Teke'), w: 1.5, c: 7.2, see: 7.5, spr: () => IMG.teke },
  anat: { name: () => _L('人體模型'), w: 3.7, c: 3.7, see: 0, spr: () => IMG.anatomy },
  mary: { name: () => _L('瑪莉'), w: 0, c: 0, see: 0, spr: () => null },
};
const NG_MEMO = [
  () => _L('「數過的門，不要再數第二次。」'), () => _L('「箱子裡如果有人回答『有人』，請說對不起。」'), () => _L('「人體模型不會動。它只是，在妳眨眼的時候比較近。」'),
  () => _L('「接到第三通電話以前，把燈打開，照照後面。」'), () => _L('「Teke Teke 不會轉彎。」'), () => _L('「妃姬子不跑。因為她知道，妳總會停下來。」'),
  () => _L('「御札是用來封門的。撕下來，門就開了。……門後的東西，也是。」'), () => _L('「值日生：□□。請於天亮前離開。」'),
];
const ngOn = () => G.side === 'night' && G.scene === N20;

/* ---------- 地圖 ---------- */
SCENE_PATROL[N20] = [[1.5, 1.5]];
SCENES[N20] = function () {
  const th = NG_THEME[NG.theme], r = NG.r, n = NG.n, rows = Math.min(4, 2 + (n > 2) + (n > 7)), cols = Math.min(5, 3 + (n > 4) + (n > 10));
  ART_OF[N20] = th.art;
  const rooms = []; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const w = 5 + Math.floor(r() * 4), h = 4 + Math.floor(r() * 3), x0 = 3 + i * 12 + Math.floor(r() * (10 - w)), y0 = 3 + j * 11 + Math.floor(r() * (9 - h)); rooms.push({ i, j, x0, y0, x1: x0 + w - 1, y1: y0 + h - 1, cx: x0 + (w >> 1), cy: y0 + (h >> 1) }); }
  for (const q of rooms) fill(q.x0, q.y0, q.x1, q.y1, th.room);
  const carve = (x, y) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (at(x + a, y + b) === 'X') put(x + a, y + b, th.hall); };
  const link = (a, b) => {
    let x = a.cx, y = a.cy; const H = Math.abs(a.j - b.j) ? 'v' : 'h', mid = H === 'h' ? (a.x1 + b.x0) >> 1 : (a.y1 + b.y0) >> 1;
    const to = (tx, ty) => { while (x !== tx || y !== ty) { carve(x, y); if (x !== tx) x += Math.sign(tx - x); else y += Math.sign(ty - y); } carve(x, y); };
    if (H === 'h') { to(mid, a.cy); to(mid, b.cy); } else { to(a.cx, mid); to(b.cx, mid); } to(b.cx, b.cy);
  };
  // 隨機樹（一定連通）＋ 35% 的繞路（才有得逃）
  const id = (i, j) => j * cols + i, seen = new Set([0]), st = [0], ed = [];
  for (const q of rooms) { if (q.i + 1 < cols) ed.push([id(q.i, q.j), id(q.i + 1, q.j)]); if (q.j + 1 < rows) ed.push([id(q.i, q.j), id(q.i, q.j + 1)]); }
  const used = new Set();
  while (st.length) { const c = st.at(-1), o = ed.filter(([a, b], k) => !used.has(k) && ((a === c && !seen.has(b)) || (b === c && !seen.has(a)))); if (!o.length) { st.pop(); continue; } const e = o[Math.floor(r() * o.length)]; used.add(ed.indexOf(e)); const t = e[0] === c ? e[1] : e[0]; seen.add(t); st.push(t); }
  ed.forEach(([a, b], k) => { if (used.has(k) || r() < .35) link(rooms[a], rooms[b]); });
  const wall = th.fence || '#';
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (at(x, y) === 'X') for (let k = 0; k < 9; k++) { const c = at(x + k % 3 - 1, y + (k / 3 | 0) - 1); if (c !== 'X' && c !== wall) { put(x, y, wall); break; } }
  NG.rooms = rooms;
  rooms.forEach((q, k) => { if (NG.rule === 'dark' && k % 2) return; LIGHTS.push({ x: q.cx + .5, y: q.cy + .5, r: 2.6 + r() * 1.2, c: th.lamp }); });
};
/* 走不到旁邊的互動物件（reachTiles 會跳過道具附近的格子，這裡要精確的） */
function ngBad() { const d = chsBFS(Math.floor(P.x), Math.floor(P.y), 999); return OBJ.filter(o => o.act && ![[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => d.has((o.y + b) * W + o.x + a))); }
/* 物件要等玩家站好、確定不擋路才放 */
function ngFurnish() {
  const r = NG.r, th = NG_THEME[NG.theme], rooms = NG.rooms, solidN = (x, y) => '#f'.includes(at(x, y));
  const add = (t, x, y, e) => { const o = obj(t, x, y, e); OBJAT[x + ',' + y] = o; return o; };
  const free = (x, y) => !solidTile(x, y) && at(x, y) !== 'X' && !OBJAT[x + ',' + y] && !ITEMS.some(i => Math.floor(i.x) === x && Math.floor(i.y) === y);
  const pickIn = (q, edge) => { const c = []; for (let y = q.y0; y <= q.y1; y++) for (let x = q.x0; x <= q.x1; x++) if (free(x, y) && (!edge || solidN(x, y - 1) || solidN(x - 1, y)) && dist(x + .5, y + .5, P.x, P.y) > 1.6) c.push([x, y]); return c.length ? c[Math.floor(r() * c.length)] : null; };
  const d = chsBFS(Math.floor(P.x), Math.floor(P.y), 200), far = rooms.slice(1).sort((a, b) => (d.get(b.cy * W + b.cx) || 0) - (d.get(a.cy * W + a.cx) || 0));
  NG.gate = add('n_gate', far[0].cx, far[0].cy, { act: 'n_gate', label: _L('鳥居'), solid: false });
  // 御札：盡量不同房間
  const order = far.slice(1); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let k = 0; k < NG.need; k++) { const c = pickIn(order[k % order.length], true) || pickIn(order[k % order.length]); if (c) add('n_ofuda', c[0], c[1], { act: 'n_ofuda', label: _L('撕下御札'), solid: false }); }
  for (const q of rooms) {
    for (let k = 0; k < 2; k++) { const c = pickIn(q, true); if (c && !blocksPath(c[0], c[1])) add(th.hide[Math.floor(r() * th.hide.length)], c[0], c[1]); }
    if (r() < .7) { const c = pickIn(q); if (c && !blocksPath(c[0], c[1])) add(th.deco[Math.floor(r() * th.deco.length)], c[0], c[1]); }
  }
  const boxes = 3 + Math.floor(rooms.length / 4) + (NG.rule === 'rich' ? 3 : 0) + (NG.rule === 'many' ? 1 : 0);
  for (let k = 0; k < boxes; k++) { const c = pickIn(rooms[1 + Math.floor(r() * (rooms.length - 1))], true); if (c && !blocksPath(c[0], c[1])) add('n_box', c[0], c[1], { act: 'n_box', label: _L('翻找（會發出聲音）') }); }
  { const c = pickIn(order[0] || far[0]); if (c && !blocksPath(c[0], c[1])) add('n_memo', c[0], c[1], { act: 'n_memo', label: _L('撿起紙條'), solid: false, m: Math.floor(r() * NG_MEMO.length) }); }
  for (let k = 0; k < 3; k++) { const c = pickIn(rooms[1 + Math.floor(r() * (rooms.length - 1))]); if (c) item('can', c[0], c[1], _L('空罐')); }
  // 被家具包住：箱子拿掉；御札、鳥居、紙條旁邊擋路的家具拿掉
  const drop = o => { OBJ.splice(OBJ.indexOf(o), 1); delete OBJAT[o.x + ',' + o.y]; };
  for (let pass = 0; pass < 4; pass++) for (const o of ngBad()) {
    if (o.t === 'n_box') { drop(o); continue; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = OBJAT[(o.x + a) + ',' + (o.y + b)]; if (q && q.solid) drop(q); }
  }
  // 鬼：離起點遠的房間
  const n = NG.n, SET = { 1: ['kuchi'], 2: ['kuchi', 'hime'], 3: ['teke', 'hime'], 4: ['kuchi', 'anat'], 5: ['mary', 'kuchi', 'hime'] }[n];
  let ks = SET || (() => { const p = Object.keys(NG_KIND), o = []; const m = Math.min(5, 2 + Math.floor(n / 3)); while (o.length < m) { const k = p[Math.floor(r() * p.length)]; if (!o.includes(k) || (k === 'kuchi' && o.length >= 4)) o.push(k); } return o; })();
  if (NG.rule === 'many') { const rest = Object.keys(NG_KIND).filter(k => !ks.includes(k)); if (rest.length) ks = [...ks, rest[Math.floor(r() * rest.length)]]; }
  NG.gh = ks.map((k, i) => { const q = far[i % Math.max(1, far.length - 1)]; return { k, x: q.cx + .5, y: q.cy + .5, dir: 4, r: .25, stunT: G.t + 4 + (NG.boon.salt || 0) * 12, chase: 0, lost: 0, step: 4, stepT: G.t + 14, a: 1 }; });
}

/* ---------- 一夜的開始與結束 ---------- */
async function ngNight() {
  NG.busy = true; NG.n++; const n = NG.n, r = NG.r = rng(NG.seed + n * 7919);
  NG.theme = (n - 1 + (NG.seed % 4)) % 4; NG.rule = n < 3 ? '' : ['', 'dark', 'quiet', 'rich', 'many'][Math.floor(r() * 5)]; NG.need = Math.min(6, 3 + Math.floor((n - 1) / 3)); NG.got = 0; NG.gh = [];
  G.flags = { chase20: 1 }; G.triggers = {}; G.noises = []; G.projs = []; G.candies = [];
  loadScene(N20); if (NG.theme !== 3) RAIN.length = 0; else if (!RAIN.length && NG.rain) RAIN.push(...NG.rain);
  const q = NG.rooms[0]; Object.assign(P, { x: q.cx + .5, y: q.cy + .5, dir: 4, hidden: null, crouch: false, pose: null, inv: 2 }); GH.active = false; sideCut();
  ngFurnish(); G.cp = { name: 'night', ...snapshot() };
  chapter(_L`第 ${n} 夜`, NG_THEME[NG.theme].name()); setObj(_L`第 ${n} 夜　撕下 ${NG.need} 張御札，從鳥居離開`); updateHUD();
  NG.busy = false; await wait(TEST ? 5 : 2600); if (!ngOn()) return;
  toast(_L('今夜有：') + NG.gh.map(g => NG_KIND[g.k].name()).join('、') + (NG.rule ? '　／　' + NG_RULE[NG.rule]() : ''));
}
async function ngClear() {
  if (NG.busy) return; NG.busy = true; G.lock++; NG.gh = []; tone(523, 1, 'sine', .08); tone(784, 1.4, 'sine', .08, null, 0, .25); ngRecord();
  for (let k = 0; k <= 14; k++) { SS.white = k / 14; await wait(TEST ? 1 : 40); }
  const id = await ngPick(); NG.boon[id] = (NG.boon[id] || 0) + 1;
  if (id === 'heart') G.hearts = Math.min(5, G.hearts + 3); else G.hearts = Math.min(5, G.hearts + 1);
  if (id === 'bag') for (const k of ['charm', 'ext', 'eraser']) G.inv[k] = (G.inv[k] || 0) + 1;
  G.lock--; SS.white = 0; ngNight();
}
function ngPick() {
  const pool = NG_BOON.filter(b => (NG.boon[b[0]] || 0) < b[3] && !(b[0] === 'heart' && G.hearts >= 5)), L = [];
  while (L.length < 3 && pool.length) L.push(pool.splice(Math.floor(NG.r() * pool.length), 1)[0]);
  if (TEST) return Promise.resolve(L[0][0]);
  return new Promise(res => {
    const el = document.createElement('div'); el.className = 'ui full'; el.id = 'ngPick';
    el.innerHTML = `<h2>${_L`第 ${NG.n} 夜，過去了`}</h2><p>${_L('選一個帶到下一夜')}</p><div class="ngc">${L.map((b, i) => `<button data-i="${i}"><svg viewBox="0 0 24 24">${NG_ICON[b[0]]}</svg><b>${b[1]()}</b><span>${b[2]()}</span></button>`).join('')}</div>`;
    $('#wrap').appendChild(el); const fin = i => { if (!L[i]) return; removeEventListener('keydown', key, true); el.remove(); sfx.pick(); res(L[i][0]); };
    const key = e => { const i = '123'.indexOf(e.key); if (i >= 0 && e.key) { e.stopPropagation(); e.preventDefault(); fin(i); } };
    addEventListener('keydown', key, true); el.querySelectorAll('button').forEach(b => { b.onclick = e => { e.stopPropagation(); fin(+b.dataset.i); }; });
  });
}
const NG_ICON = {
  foot: '<path d="M6 20c-2-6 0-14 5-16 4 3 5 10 3 16z"/><path d="M8 9l5 2M7 14l7 0"/>', soft: '<circle cx="12" cy="15" r="4"/><circle cx="6" cy="9" r="2"/><circle cx="12" cy="6" r="2"/><circle cx="18" cy="9" r="2"/>',
  heart: '<path d="M6 6h11v9a5 5 0 0 1-11 0zM17 8h3v5h-3M9 2v2M13 2v2"/>', sense: '<path d="M2 12q10-10 20 0-10 10-20 0z"/><circle cx="12" cy="12" r="3"/>',
  lamp: '<path d="M8 4h8l2 6v8H6v-8zM9 21h6M12 10v5"/>', bell: '<path d="M6 16q0-11 6-11t6 11zM4 16h16M12 19v2"/>', doll: '<circle cx="12" cy="6" r="3"/><path d="M4 12h16M12 9v7l-4 6M12 16l4 6"/>',
  salt: '<path d="M4 20h16L12 5z"/>', lung: '<path d="M12 3v9M10 8q-7 3-6 12 6 0 6-6zM14 8q7 3 6 12-6 0-6-6z"/>', bag: '<path d="M5 9h14v12H5zM9 9V5h6v4M5 14h14"/>',
};
{ const st = document.createElement('style'); st.textContent = `#ngPick{background:rgba(8,6,12,.93);z-index:10;gap:calc(var(--u)*8);color:var(--ink)}#ngPick h2{font-family:"Noto Serif TC",serif;font-size:calc(var(--u)*22);letter-spacing:.2em;margin:0}#ngPick p{margin:0;font-size:calc(var(--u)*11);color:var(--dim)}
.ngc{display:flex;gap:calc(var(--u)*12)}.ngc button{font:inherit;color:var(--ink);width:calc(var(--u)*140);padding:calc(var(--u)*14) calc(var(--u)*8);background:#15111c;border:1px solid #5d5348;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*7);animation:ngup .5s backwards;transition:transform .15s,border-color .15s}.ngc button:nth-child(2){animation-delay:.1s}.ngc button:nth-child(3){animation-delay:.2s}.ngc button:hover,.ngc button:focus-visible{transform:translateY(calc(var(--u)*-4));border-color:#f0c674}
.ngc svg{width:calc(var(--u)*34);fill:none;stroke:#f0c674;stroke-width:1.3;stroke-linejoin:round}.ngc b{font-family:"Noto Serif TC",serif;font-size:calc(var(--u)*13)}.ngc span{font-size:calc(var(--u)*10.5);line-height:1.5;color:#c8bfb2}@keyframes ngup{from{opacity:0;transform:translateY(calc(var(--u)*16))}}`; document.head.appendChild(st); }
const ngRec = () => { try { return JSON.parse(localStorage.getItem(NG_KEY)) || {}; } catch (e) { return {}; } };
const ngDay = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
function ngRecord() {
  if (TEST) return; const s = ngRec(), k = NG.daily ? 'd' + ngDay() : 'best'; if ((s[k] || 0) < NG.n) { s[k] = NG.n; NG.newRec = true; }
  for (const q of Object.keys(s)) if (q[0] === 'd' && q !== 'd' + ngDay()) delete s[q];
  try { localStorage.setItem(NG_KEY, JSON.stringify(s)); } catch (e) { }
}
function startNights(daily) {
  audioInit(); fsOnStart(); if (!NG.rain) NG.rain = RAIN.slice(); resetWorld(); G.side = 'night';
  Object.assign(NG, { n: 0, daily, seed: daily ? ngDay() : 1 + Math.floor(Math.random() * 1e6), boon: {}, total: 0, t: 0, newRec: false, busy: false });
  Object.assign(G.inv, { flashlight: true, phone: true, cans: 1, charm: 1 }); P.light = true;
  for (const q of ['#chapSel', '#title', '#over']) $(q).classList.add('hide');
  startPlay(); return ngNight();
}

/* ---------- 互動 ---------- */
{ const _a = sceneAction; sceneAction = async function (o) {
    if (!ngOn() || !o.act || !o.act.startsWith('n_')) return _a(o);
    if (o.act === 'n_ofuda') {
      if (o.used) return true; o.used = true; o.act = null; NG.got++; NG.total++; sfx.whoosh(); tone(740, .5, 'sine', .07, 990); updateHUD();
      const left = NG.need - NG.got; if (left) { setObj(_L`第 ${NG.n} 夜　御札還有 ${left} 張`); addNoise(o.x, o.y, 6); }
      else { setObj(_L('鳥居打開了！快離開')); toast(_L('全部撕下來了。……牠們，也都知道了。')); sfx.sting(); shake = 6; for (const g of NG.gh) { g.chase = G.t + 6; g.last = [P.x, P.y]; } }
    } else if (o.act === 'n_gate') { if (NG.got < NG.need) toast(_L`注連繩擋住了。御札還有 ${NG.need - NG.got} 張`); else await ngClear(); }
    else if (o.act === 'n_memo') { o.act = null; o.used = true; sfx.pick(); await says([[_L('紙條'), NG_MEMO[o.m](), '']]); }
    else if (o.act === 'n_box') {
      o.act = null; o.used = true; addNoise(o.x + .5, o.y + .5, 5); noise(.25, .12, 'bandpass', 1400, 2);
      const k = ['cans', 'bandage', 'drink', 'charm', 'eraser', 'ext'][Math.floor(NG.r() * 6)], nm = { cans: _L('空罐'), bandage: _L('繃帶'), drink: _L('能量飲料'), charm: _L('護身符'), eraser: _L('板擦'), ext: _L('滅火器') }[k];
      G.inv[k] = (G.inv[k] || 0) + 1; sfx.pick(); toast(_L('得到：') + nm); updateHUD();
    }
    return true;
  }; }
{ const _d = sceneDrawObj; sceneDrawObj = function (o, cx, cy, sh) {
    switch (o.t) {
      case 'n_gate': { const open = NG.got >= NG.need, c = open ? '#d8402e' : '#6a2a24', p = .5 + .5 * Math.sin(G.t * 3);
        if (open) { const g = ctx.createRadialGradient(cx, cy - 20, 2, cx, cy - 20, 44); g.addColorStop(0, `rgba(255,230,170,${.4 + p * .3})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 46, cy - 66, 92, 92); }
        ctx.fillStyle = c; ctx.fillRect(cx - 17, cy - 46, 4, 48); ctx.fillRect(cx + 13, cy - 46, 4, 48); ctx.fillRect(cx - 20, cy - 39, 40, 3); ctx.fillRect(cx - 24, cy - 50, 48, 4); ctx.fillStyle = '#1c1416'; ctx.fillRect(cx - 26, cy - 53, 52, 3);
        if (!open) { ctx.strokeStyle = '#d8c890'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 15, cy - 32); ctx.quadraticCurveTo(cx, cy - 22, cx + 15, cy - 32); ctx.stroke(); ctx.fillStyle = '#f0ead8'; for (const q of [-8, 0, 8]) ctx.fillRect(cx + q - 1, cy - 28 + (q ? 0 : 2), 3, 7); }
        return true; }
      case 'n_ofuda': { if (o.used) return true; const b = Math.sin(G.t * 2.4 + o.x) * 2; ctx.fillStyle = 'rgba(255,220,150,.16)'; ctx.beginPath(); ctx.arc(cx, cy - 20 + b, 12, 0, 7); ctx.fill(); ctx.fillStyle = '#f2ead2'; ctx.fillRect(cx - 4, cy - 29 + b, 8, 17); ctx.fillStyle = '#b02a2a'; ctx.fillRect(cx - 1, cy - 27 + b, 2, 12); ctx.fillRect(cx - 3, cy - 24 + b, 6, 1); ctx.fillRect(cx - 3, cy - 19 + b, 6, 1); return true; }
      case 'n_memo': if (!o.used) { ctx.fillStyle = '#e8e0c8'; ctx.fillRect(cx - 5, cy - 4, 9, 6); ctx.fillStyle = '#7a7060'; ctx.fillRect(cx - 3, cy - 2, 5, 1); } return true;
      case 'n_box': box(o.x + .15, o.y + .2, .7, .6, 12 + sh, o.used ? '#4a3c2c' : '#a5804e', o.used ? '#33291d' : '#7a5c36', o.used ? '#2a2118' : '#684e2d'); if (!o.used) { ctx.fillStyle = '#e8dcb8'; ctx.fillRect(cx - 1, cy - 14, 2, 8); } return true;
    }
    return _d(o, cx, cy, sh);
  }; }

/* ---------- 鬼 ---------- */
function ngHit(g) {
  if (P.inv > 0 || G.mode !== 'play') return;
  P.inv = 2.2; g.stunT = G.t + 2.4; g.chase = 0; g.dash = 0; const w = G.inv.weapon;
  if (w) { if (--w.dur <= 0) G.inv.weapon = null; sfx.hit(); shake = 6; updateHUD(); return; }
  sfx.snip(); sfx.hurt(); damage(1);
}
function ngStep(g, f, sp, dt) {   // 沿距離場往低處走一格一格前進
  if (!g.to || dist(g.x, g.y, g.to[0], g.to[1]) < .1) {
    const x = Math.floor(g.x), y = Math.floor(g.y), k = f.get(y * W + x); let b = k === undefined ? 1e9 : k, t = null;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = f.get((y + dy) * W + x + dx); if (v !== undefined && v < b) { b = v; t = [x + dx + .5, y + dy + .5]; } }
    g.to = t; if (!t) { g.moving = false; g.frame = 0; return false; }
  }
  sideWalk(g, g.to[0], g.to[1], sp, dt); return true;
}
function ngGhost(g, dt) {
  const K = NG_KIND[g.k], up = 1 + Math.min(.3, (NG.n - 1) * .03), d = dist(g.x, g.y, P.x, P.y); g.moving = false;
  if (G.t < g.stunT) { g.frame = 0; return; }
  const gone = P.hidden || pInvis(), L = !gone && los(g.x, g.y, P.x, P.y);
  let lit = false; if (P.light && !P.hidden && d < 8 && L) { const v = DIRV[P.dir]; lit = ((g.x - P.x) * v[0] + (g.y - P.y) * v[1]) / (d || 1) > .82; }
  const slow = lit && NG.boon.lamp ? 1 - .22 * NG.boon.lamp : 1;
  if (g.k === 'mary') {   // 電話倒數：越來越近；回頭用手電筒照她就退回去
    g.a = g.step <= 1 ? 1 : .6;
    if (lit && d < 7) { g.step = 4; g.stepT = G.t + 16; g.stunT = G.t + 1; sfx.laugh(); toast(_L('瑪莉：「……被看見了。再來一次。」')); ngMaryMove(g); return; }
    if (G.t > g.stepT) {
      if (gone) { g.stepT = G.t + 5; return; }
      g.step--; g.stepT = G.t + Math.max(6, 11 - NG.n * .2); sfx.ring();
      if (g.step > 0) { toast([, _L('「我是瑪莉，現在在妳後面的轉角。」'), _L('「我是瑪莉，現在在走廊上。」'), _L('「我是瑪莉，現在在這棟建築裡。」')][g.step]); ngMaryMove(g); if (g.step === 1) g.stepT = G.t + 5; }
      else { toast(_L('「我是瑪莉。現在，在妳背後。」')); g.step = 4; g.stepT = G.t + 16; P.inv = Math.min(P.inv, 0); ngHit(g); ngMaryMove(g); }
    }
    return;
  }
  if (g.k === 'anat') {   // 沒有看著牠的時候才會動
    const v = DIRV[P.dir], seen = L && d < 9 && ((g.x - P.x) * v[0] + (g.y - P.y) * v[1]) / (d || 1) > .25; g.frozen = seen;
    if (seen || gone || d > 22) return; const s0 = g.ad || 0; if (NG.field) ngStep(g, NG.field, K.w * up, dt); if (Math.floor(s0) !== Math.floor(g.ad || 0) && d < 9) sfx.click();
  } else if (g.k === 'teke') {
    if (g.dash > 0) { g.dash -= dt; const ox = g.x, oy = g.y; moveEnt(g, g.vx * dt, g.vy * dt); g.dir = dirFromWorld(g.vx, g.vy); g.ad = (g.ad || 0) + 7 * dt; g.frame = 1 + Math.floor(g.ad / .5) % 3; g.moving = true; if (Math.hypot(g.x - ox, g.y - oy) < 7 * dt * .4 || g.dash <= 0) { g.dash = 0; g.stunT = G.t + 1.7; g.to = null; sfx.clank(0); } }
    else if (g.wind > 0) { g.wind -= dt; if (g.wind <= 0) { g.dash = 1.25; sfx.whoosh(); } }
    else if (L && d < K.see) { g.wind = .75; const m = d || 1; g.vx = (P.x - g.x) / m * K.c * up; g.vy = (P.y - g.y) / m * K.c * up; g.dir = dirFromWorld(g.vx, g.vy); g.chase = G.t + 2; sfx.sting(); }
    else ngRoam(g, K.w * up * slow, dt);
  } else if (g.k === 'hime') {   // 知道妳在哪裡，但是不跑
    if (gone || !NG.field) ngRoam(g, K.w, dt); else { if (d < 1.4 && L) sideWalk(g, P.x, P.y, K.c * up * slow, dt), g.to = null; else ngStep(g, NG.field, (d < 7 ? K.c : K.w) * up * slow, dt); }
  } else {
    const see = K.see * (P.crouch ? .6 : 1) + (P.light ? 1.6 : 0), v = DIRV[g.dir], front = ((P.x - g.x) * v[0] + (P.y - g.y) * v[1]) / (d || 1) > -.2;
    if (L && d < see && (front || d < 1.6 || g.chase > G.t)) { if (g.chase < G.t) { sfx.sting(); shake = 4; } g.chase = G.t + 2.6; g.saw = G.t; }
    if (g.chase > G.t) {
      if (P.hidden && d < 1.7 && G.t - NG.hideT < 3 && NG.hideSeen) { unhide(); P.inv = 0; ngHit(g); return; }
      if (gone) { g.chase = Math.min(g.chase, G.t + 1.2); if (NG.field) ngStep(g, NG.field, K.w * up, dt); }
      else if (d < 1.4 && L) { sideWalk(g, P.x, P.y, K.c * up * slow, dt); g.to = null; } else if (NG.field) ngStep(g, NG.field, K.c * up * slow, dt);
    } else ngRoam(g, K.w * up, dt);
  }
  if (!P.hidden && !pInvis() && dist(g.x, g.y, P.x, P.y) < (g.k === 'teke' ? .75 : .62)) ngHit(g);
}
function ngRoam(g, sp, dt) {
  if (!g.f || !ngStep(g, g.f, sp, dt)) { g.rest = (g.rest || 0) - dt; if (g.f && g.rest > 0) return; const q = NG.rooms[Math.floor(Math.random() * NG.rooms.length)]; ngGoal(g, q.cx, q.cy); g.rest = 1.2; }
}
function ngGoal(g, x, y) { g.f = chsBFS(Math.floor(x), Math.floor(y), 60); g.to = null; }
function ngMaryMove(g) { const want = [0, 4, 8, 14, 22][g.step] || 10; if (!NG.field) return; let b = 1e9, t = null; for (const [k, v] of NG.field) { const e = Math.abs(v - want) + Math.random(); if (e < b) { b = e; t = k; } } if (t !== null) { g.x = t % W + .5; g.y = Math.floor(t / W) + .5; } }
{ const _n = addNoise; addNoise = function (x, y, r) {
    if (ngOn()) { if (P.run && x === P.x && y === P.y && NG.boon.soft) r *= .5; if (NG.rule === 'quiet') r *= 1.6;
      for (const g of NG.gh) if (g.k !== 'mary' && g.k !== 'anat' && !(g.chase > G.t) && G.t > (g.heard || 0) && dist(g.x, g.y, x, y) < r) { g.heard = G.t + 1.2; ngGoal(g, x, y); } }
    return _n(x, y, r);
  }; }
{ const _h = hide; hide = function (o) { NG.hideT = G.t; NG.hideSeen = NG.gh.some(g => g.saw && G.t - g.saw < .7); return _h(o); }; }
{ const _t = threats; threats = function () { const t = _t(); if (ngOn()) for (const g of NG.gh) t.push({ e: g, chase: g.chase > G.t || g.dash > 0, stun: s => { g.stunT = G.t + s; g.dash = g.wind = 0; } }); return t; }; }
{ const _d = damage; damage = function (n) {
    if (ngOn() && G.hearts - n <= 0 && !G.inv.bandage && NG.boon.doll > 0) { NG.boon.doll--; G.hearts = 3 + n; toast(_L('替身人偶，碎掉了。')); for (const g of NG.gh) g.stunT = G.t + 5; }
    return _d(n);
  }; }
{ const _u = update; update = function (dt) {
    const x = P.x, y = P.y; _u(dt); if (!ngOn() || G.mode !== 'play' || G.lock || NG.busy) return;
    NG.t += dt; G.nextBolt = Math.max(G.nextBolt || 0, 5);
    const dx = P.x - x, dy = P.y - y; if (NG.boon.foot && !P.hidden && Math.hypot(dx, dy) < .4) moveEnt(P, dx * .08 * NG.boon.foot, dy * .08 * NG.boon.foot);
    if (NG.boon.lung && !P.run) P.stam = Math.min(100, P.stam + 16 * dt);
    if ((NG.fT -= dt) < 0) { NG.fT = .3; NG.field = chsBFS(Math.floor(P.x), Math.floor(P.y), 70); }
    let near = 99; for (const g of NG.gh) { ngGhost(g, dt); if (G.mode !== 'play') return; if (g.k !== 'mary' || g.step <= 2) near = Math.min(near, dist(g.x, g.y, P.x, P.y)); }
    G.danger = Math.max(G.danger || 0, clamp(1 - near / 6, 0, 1) * .6);
  }; }

/* ---------- 畫面 ---------- */
{ const _s = sceneSprites; sceneSprites = function (list) {
    _s(list); if (!ngOn()) return;
    for (const g of NG.gh) list.push({ d: g.x + g.y, f: () => {
      const st = G.t < g.stunT, o = { alpha: st ? .55 : g.a, jit: g.wind > 0 || (g.chase > G.t && !st) ? (Math.random() - .5) * 2 : 0, lean: g.dash > 0 ? .2 : g.chase > G.t ? .12 : 0 };
      if (g.k === 'mary') { const [x, y] = iso(g.x, g.y); if (IMG.mary) { ctx.globalAlpha = g.a; ctx.drawImage(IMG.mary, Math.round(x - 11), Math.round(y - 25 + Math.sin(G.t * 3) * 1.5), 22, 25); ctx.globalAlpha = 1; } }
      else drawSprite(NG_KIND[g.k].spr(g), g.x, g.y, g.dir || 0, g.moving ? g.frame || 0 : 0, o);
    } });
  }; }
{ const _p = ltPost; ltPost = function (dg) {
    _p(dg); if (!ngOn()) return; ctx.save(); ctx.textAlign = 'center'; ctx.font = 'bold 14px sans-serif';
    for (const g of NG.gh) {
      const [x, y] = iso(g.x, g.y), d = dist(g.x, g.y, P.x, P.y);
      if (NG.boon.bell && d < 10 && g.k !== 'mary') { ctx.globalAlpha = .4; ctx.fillStyle = '#ff6a50'; ctx.beginPath(); ctx.arc(x, y - 20, 4 + Math.sin(G.t * 5), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      const m = G.t < g.stunT ? '…' : g.wind > 0 || g.dash > 0 || g.chase > G.t ? '!' : g.frozen ? '×' : ''; if (m && d < 14) { ctx.fillStyle = m === '!' ? '#ff3b3b' : '#ffd35a'; ctx.fillText(m, x, y - 62); }
    }
    // 箭頭：御札齊了指向鳥居；有「第六感」指向最近的御札
    const tg = NG.got >= NG.need ? NG.gate : NG.boon.sense ? OBJ.filter(o => o.t === 'n_ofuda' && !o.used).sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y))[0] : null;
    if (tg && dist(tg.x, tg.y, P.x, P.y) > 2.5) { const [px, py] = iso(P.x, P.y), [tx, ty] = iso(tg.x + .5, tg.y + .5), a = Math.atan2(ty - py, tx - px); ctx.translate(px + Math.cos(a) * 40, py - 20 + Math.sin(a) * 28); ctx.rotate(a); ctx.globalAlpha = .6 + .3 * Math.sin(G.t * 5); poly([[8, 0], [-4, -5], [-1, 0], [-4, 5]], '#ffe09a'); }
    ctx.restore();
  }; }
{ const _h = sceneHUD; sceneHUD = function (s) { _h(s); if (!ngOn()) return; s.push(_L`<div class="s">第 ${NG.n} 夜</div>`, _L`<div class="s">御札　${NG.got} / ${NG.need}</div>`); if (NG.boon.doll) s.push(_L`<div class="s">替身人偶　${NG.boon.doll}</div>`); }; }
{ const _g = gameOver; gameOver = function () {
    _g(); if (G.side !== 'night') return; const b = ngRec(), k = NG.daily ? 'd' + ngDay() : 'best', m = Math.floor(NG.t / 60), s = String(Math.floor(NG.t % 60)).padStart(2, '0');
    $('#overTx').innerHTML = _L`走到第 ${NG.n} 夜　御札 ${NG.total} 張　${m}:${s}` + '<br>' + (NG.newRec ? _L('新紀錄！') : '') + _L`最佳：撐過 ${b[k] || 0} 夜`; $('#bRetry').textContent = _L('再挑戰一次');
  }; }
{ const _l = loadCP; loadCP = function (cp) { if (G.side === 'night') return startNights(NG.daily); return _l(cp); }; }

/* ---------- 入口 ---------- */
{
  $('#bLore').insertAdjacentHTML('beforebegin', `<button id="bNight">${_L('無盡怪談夜')}</button>`);
  $('#bNight').onclick = async () => {
    const s = ngRec(); $('#title').classList.add('hide');
    const k = await choose(_L('無盡怪談夜'), _L('每一夜都是不同的迷宮。撕下御札，從鳥居離開。'), [_L('隨機') + (s.best ? _L`（最佳 ${s.best} 夜）` : ''), _L('今日怪談（今天大家都一樣）') + (s['d' + ngDay()] ? _L`（最佳 ${s['d' + ngDay()]} 夜）` : ''), _L('返回')], 0);
    if (k === 2) { $('#title').classList.remove('hide'); return; } startNights(k === 1);
  };
}

/* ---------- 測試 ?test=nights：60 張地圖連通＋自動走 8 夜 ---------- */
async function testNights() {
  await startNights(false); NG.seed = 1000; let bad = [];
  for (let n = 0; n < 150; n++) { NG.n = n % 14; NG.seed = 1000 + n * 31; ngNight(); const u = ngBad().map(o => o.t + o.x + ',' + o.y), o = OBJ.filter(q => q.t === 'n_ofuda').length; if (u.length || o !== NG.need) bad.push([NG.n, NG.seed, o, u.join()]); }
  if (bad.length) throw 'map ' + JSON.stringify(bad.slice(0, 4));
  NG.n = 0; NG.seed = 4242; await ngNight(); const log = [];
  for (let k = 0; k < 8; k++) {
    for (let i = 0; i < 40; i++) update(.033);
    for (const o of OBJ.filter(q => q.t === 'n_ofuda')) { P.x = o.x + .5; P.y = o.y + .5; P.inv = 99; await sceneAction(o); for (let i = 0; i < 60; i++) update(.033); }
    P.inv = 99; G.hearts = 5; const n = NG.n, moved = NG.gh.filter(g => g.ad > 1 || g.k === 'mary' || g.k === 'teke').length; log.push(NG.gh.map(g => g.k).join('+') + ':' + moved); await sceneAction(NG.gate); await wait(40); if (NG.n !== n + 1) throw 'night ' + n + ' → ' + NG.n;
  }
  P.inv = 0; P.hidden = null; G.hearts = 1; G.inv.bandage = 0; NG.boon.doll = 0; ngHit(NG.gh[0]); if (G.mode !== 'over') throw 'no over';
  document.title = 'PASS nights ' + log.join(' ');
}
{ const _r = runTest; runTest = async function (k) { if (k !== 'nights') return _r(k); try { resetWorld(); await testNights(); } catch (e) { document.title = 'FAIL nights ' + (e.stack || e); } }; }
