/* 夜校・如月　外傳「等妳的人」（2026-12-19）：2004 年 2 月，澄香的最後一個放學後
   場景 8 黃昏的校舍：找回被藏起來的東西、閃開同學、寫一封信（選的句子會留到結局）
   場景 9 逢魔時的放學路：三個岔路認記號，走錯會繞回來；影子一直跟著，不能停太久 → 平交道
   場景 10 如月車站第二月台：守住五盞燈，從 2004 等到 2026
   存檔另外放（不動主線存檔）。載入順序：cinema.js 之後。 */
const SIDE_KEY = 'yakou_kisaragi_side', SIDE_DONE = 'yakou_kisaragi_side_done';
const SS = { npc: [], trail: [], fol: null, year: 0, pax: [], lamps: [], spawnT: 0, actors: [], bak: null, white: 0 };
const SF = 'assets/face_sumika.png', CF = 'assets/face_conductor.png';
const su = t => [_L('澄香'), t, SF], hm = t => [_L('妃姬子'), t, 'assets/face_hikiko2.png'], cd = t => [_L('車掌'), t, CF];
const asScene = (n, f) => { const s = G.scene; G.scene = n; try { return f(); } finally { G.scene = s; } };   // 借用別的場景的畫法
const sideLS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
loadImages(['sumi', 'sumi_crouch', 'sumi_hurt', 'sumi_throw', 'sumi_down', 'sumi_light', 'hime']).then(() => {
  for (const k in LOOK_ROWS) { const im = IMG['sumi' + k.slice(2)]; if (im) im.rows = LOOK_ROWS[k]; }
  if (IMG.hime) IMG.hime.rows = 9;
});
function sideWear() { if (SS.bak) return; SS.bak = {}; for (const k in LOOK_ROWS) { SS.bak[k] = IMG[k]; IMG[k] = IMG['sumi' + k.slice(2)] || IMG[k]; } }

/* ---------- 存檔分開 ---------- */
{ const _s = saveCP; saveCP = function (name) {
    if (!G.side) return _s(name);
    G.cp = { name, ...snapshot() };
    if (G.side === 'side' && !TEST) try { localStorage.setItem(SIDE_KEY, JSON.stringify(G.cp)); } catch (e) { }
  }; }
if (typeof xmDecorate === 'function') {
  const _x = xmDecorate; xmDecorate = function () { if (!G.side) return _x(); XM.scene = G.scene; };
  if (typeof xmVest === 'function') { const _v = xmVest; xmVest = function () { if (!G.side) return _v(); }; }
}

/* ---------- 場景 8：黃昏的校舍 ---------- */
SCENE_PATROL[8] = SCENE_PATROL[9] = SCENE_PATROL[10] = [[1.5, 1.5]];
SCENES[8] = function () {
  const room = (x0, y0, x1, y1, c) => { for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (at(x, y) === 'X') put(x, y, '#'); fill(x0, y0, x1, y1, c); };
  room(2, 12, 37, 14, ':'); room(3, 4, 12, 10, '_'); room(15, 4, 21, 10, '_'); room(24, 4, 35, 10, '_');
  room(4, 16, 9, 20, '_'); room(15, 16, 24, 22, ':'); room(28, 16, 36, 20, '_');
  door(8, 11, { sign: '2-B' }); door(18, 11, { sign: _L('同好會') }); door(30, 11, { sign: _L('音樂教室') });
  door(6, 15, { sign: _L('打掃用具') }); door(31, 15, { sign: _L('保健室') }); put(19, 15, ':'); put(20, 15, ':');
  // 二年B班
  for (const x of [4, 6, 8, 10]) for (const y of [6, 8]) {
    if (x === 10 && y === 6) obj('sdesk', x, y, { act: 's_mine', label: _L('我的座位') });
    else if (x === 6 && y === 8) obj('hdesk', x, y, { act: 's_hdesk', label: _L('妃姬子的座位') });
    else obj('desk', x, y);
  }
  obj('tdesk', 7, 4); obj('s_board', 4, 4, { act: 's_board', label: _L('看黑板'), solid: false });
  // 神秘學同好會（倉庫改的）
  obj('sdesk', 17, 6, { act: 's_note', label: _L('同好會的筆記') }); obj('sdesk', 18, 6, { act: 's_letter', label: _L('坐下來寫信') });
  obj('cabinet', 15, 4); obj('shelf', 20, 4); obj('box', 21, 9);
  // 音樂教室
  obj('piano', 27, 5, { act: 's_piano', label: _L('坐到鋼琴前') }); obj('s_bag', 33, 9, { act: 's_mary', label: _L('角落有個娃娃'), solid: false });
  for (const x of [30, 32, 34]) obj('desk', x, 6);
  // 打掃用具室
  obj('locker', 4, 16); obj('locker', 5, 16); obj('s_bag', 9, 18, { act: 's_books', label: _L('水桶裡有東西'), solid: false }); obj('trash', 4, 20, { act: 's_shoes', label: _L('翻垃圾桶'), hide: false }); obj('box', 8, 20);
  // 保健室
  obj('bed', 34, 16); obj('bed', 36, 16); obj('medcab', 28, 16); obj('s_bag', 33, 20, { act: 's_pencil', label: _L('床底下有東西'), solid: false }); obj('ndesk', 30, 18, { act: 's_nurse', label: _L('保健室的登記簿') });
  // 走廊、玄關
  for (const x of [11, 12, 22, 23, 35]) obj('locker', x, 12);
  obj('cabinet', 2, 14); obj('cabinet', 26, 12);
  for (const x of [16, 17, 22, 23]) { obj('shoe', x, 18, x === 22 ? { act: 's_shoebox', label: _L('妃姬子的鞋箱') } : {}); obj('shoe', x, 20); }
  for (const x of [19, 20]) obj('s_exit', x, 22, { act: 's_exit', label: _L('走出校舍'), solid: false });
  for (const x of [5.5, 9.5, 18.5, 26.5, 31.5]) LIGHTS.push({ x, y: 5.2, r: 3.6, c: '255,150,70' });
  for (let x = 5.5; x < 37; x += 6) LIGHTS.push({ x, y: 13, r: 3, c: '255,140,60' });
  LIGHTS.push({ x: 20, y: 21.6, r: 4, c: '255,160,80' }, { x: 6.5, y: 18, r: 2, c: '200,150,110' }, { x: 32, y: 18, r: 3, c: '255,170,110' });
};
const S8_NPC = () => [
  { lk: 1, x: 14.5, y: 13, pts: [[14.5, 13.2], [33.5, 13.2]], i: 1 },
  { lk: 3, x: 33.5, y: 13.8, pts: [[33.5, 13.8], [4.5, 13.8]], i: 1 },
  { lk: 1, x: 21.5, y: 17, pts: [[21.2, 17], [18.5, 17], [18.5, 21.4], [21.2, 21.4]], i: 1 },
];

/* ---------- 場景 9：逢魔時的放學路 ---------- */
const SEG9 = [{ y: 9, g: 'r' }, { y: 25, g: ',' }, { y: 41, g: ',' }];
SCENES[9] = function () {
  SEG9.forEach((s, i) => {
    fill(3, s.y - 1, 22, s.y + 1, s.g); fill(21, s.y - 6, 23, s.y + 6, s.g);
    for (let x = 5; x < 20; x += 5) obj('lamp', x, s.y - 1);
    if (i === 0) { for (let x = 2; x <= 20; x++) { put(x, s.y - 2, '#'); put(x, s.y + 2, '#'); } for (const x of [7, 13, 17]) obj('trash', x, s.y - 1); }
    else for (let x = 3; x < 20; x += 3) obj('bush', x, s.y + 1);
    obj('s_mark', 20, s.y - 1, { act: 's_clue', label: _L('看看這裡'), solid: false, seg: i });
    obj('s_sign', 23, s.y - 4, { act: 's_side', label: _L('看看那邊'), up: 1, seg: i }); obj('s_sign', 23, s.y + 4, { act: 's_side', label: _L('看看那邊'), up: 0, seg: i });
    LIGHTS.push({ x: 10, y: s.y, r: 4, c: '255,130,60' }, { x: 22, y: s.y - 5, r: 2.6, c: '255,140,70' }, { x: 22, y: s.y + 5, r: 2.6, c: '255,140,70' });
  });
  // 平交道
  fill(40, 10, 42, 40, ','); fill(40, 24, 42, 25, '=');
  for (const x of [39, 43]) for (const y of [23, 26]) obj('xsig', x, y, { solid: false });
  obj('s_doll', 41, 24, { act: 's_doll', label: _L('瑪莉……？'), solid: false });
  LIGHTS.push({ x: 41.5, y: 25, r: 3.4, c: '255,110,50' }, { x: 41.5, y: 37, r: 3, c: '255,140,70' }, { x: 41.5, y: 13, r: 3, c: '255,140,70' });
};
/* ---------- 場景 10：第二月台 ---------- */
const LAMP10 = [6, 13, 20, 27, 34];
SCENES[10] = function () {
  fill(3, 8, 37, 11, '=');
  for (const x of LAMP10) obj('s_lamp', x, 8, { act: 's_lamp', label: _L('添燈油') });
  for (const x of [9, 17, 24, 31]) obj('bench', x, 8, { hide: false });
  obj('stsign', 11, 8, { act: 's_kisa', label: _L('看站牌') });
  for (const x of LAMP10) LIGHTS.push({ x: x + .5, y: 9.2, r: 3.6, c: '255,214,150', id: 'l10' + x });
};

/* ---------- 畫法 ---------- */
function sideRails(g, ys, x0, x1, col) { g.strokeStyle = col; g.lineWidth = 1.3; for (const o of ys) { const a = isoW(x0, o), b = isoW(x1, o); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } }
{ const _f = sceneFloor; sceneFloor = function (g) {
    if (G.scene === 9) {
      for (let y = 14; y < 50; y++) for (let x = 0; x < 60; x++) {
        if (at(x, y) !== 'X') continue;
        if (x > 30 && (y === 24 || y === 25)) { diamond(g, x, y, '#3a302a'); speck(g, x, y, ['#564a40', '#2a221c'], 10); continue; }
        diamond(g, x, y, (x + y) % 2 ? '#4a3a26' : '#50402a');
        { const [a, b] = isoW(x + .3, y + .6); g.fillStyle = 'rgba(255,170,90,.2)'; g.fillRect(a | 0, b | 0, 5, 1); }
        g.fillStyle = '#7a6a34'; for (const u of [.25, .75]) for (const v of [.25, .75]) { const [a, b] = isoW(x + u, y + v); g.fillRect(a | 0, (b | 0) - 4, 1, 4); g.fillRect((a | 0) + 1, (b | 0) - 3, 1, 3); }
      }
      return sideRails(g, [24.7, 25.3], 31, 60, '#9a8a78');
    }
    if (G.scene === 10) {
      for (let y = 12; y < 19; y++) for (let x = 0; x < 50; x++) { diamond(g, x, y, (x + y) % 2 ? '#22201f' : '#262423'); speck(g, x, y, ['#3a3734', '#171615'], 9); }
      return sideRails(g, [14.4, 16], 0, 50, '#6a6660');
    }
    return _f(g);
  }; }
const ART_OF = { 8: 2, 9: 7, 10: 5 };
{ const _t = sceneTile; sceneTile = function (g, x, y, c) { const a = ART_OF[G.scene]; return a && (a !== 7 || c === '=') ? asScene(a, () => _t(g, x, y, c)) : _t(g, x, y, c); }; }
{ const _w = sceneWall; sceneWall = function (x, y) { const a = ART_OF[G.scene]; return a ? asScene(a, () => _w(x, y)) : _w(x, y); }; }
{ const _d = sceneDrawObj; sceneDrawObj = function (o, cx, cy, sh) {
    const { x, y } = o, F = G.flags;
    switch (o.t) {
      case 's_exit': return true;
      case 's_board': faceRect(x, y - 1, 'L', 0, 1, 16, 38, '#2c4a3a'); return true;
      case 's_bag':
        if (F['g_' + o.act]) return true;
        if (o.act === 's_mary' && IMG.mary) { ctx.drawImage(IMG.mary, cx - 9, cy - 20, 18, 21); return true; }
        box(x + .25, y + .3, .5, .4, 7, '#5a3a2e', '#3e271e', '#332018'); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(cx - 4, cy - 11, 7, 3); return true;
      case 's_mark': ctx.fillStyle = '#6a5a48'; ctx.fillRect(cx - 1, cy - 34, 3, 34); ctx.fillStyle = '#d8ccb0'; ctx.fillRect(cx - 6, cy - 34, 13, 9); ctx.fillStyle = '#6a3a2a'; ctx.fillRect(cx - 4, cy - 31, 9, 1); ctx.fillRect(cx - 4, cy - 28, 6, 1); return true;
      case 's_sign': {
        const ok = o.up === +((F.way || [1, 0, 1])[o.seg]);
        if (o.seg === 0) { box(x + .1, y + .15, .8, .7, 34, ok ? '#c8403a' : '#5a7a9a', ok ? '#a02a26' : '#3e5a78', ok ? '#7c1f1c' : '#2e465e'); faceRect(x, y, 'L', .25, .8, 14, 30, ok ? '#ffe9b0' : '#26313c'); }
        else if (o.seg === 1) { ctx.fillStyle = '#6a5236'; ctx.fillRect(cx - 1, cy - 36, 3, 36); ctx.fillRect(cx - 11, cy - 27, 23, 2); ctx.fillStyle = '#b8a068'; ctx.beginPath(); ctx.arc(cx, cy - 36, 5, 0, 7); ctx.fill(); ctx.fillStyle = ok ? '#c03a44' : '#4a4a50'; ctx.fillRect(cx - 6, cy - 31, 12, 3); ctx.fillRect(cx + 2, cy - 30, 3, 9); }
        else { ctx.fillStyle = '#7a7068'; ctx.fillRect(cx - 2, cy - 52, 4, 52); ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 1; for (let k = 0; k < (ok ? 2 : 3); k++) { ctx.beginPath(); ctx.arc(cx - 4 + k * 5, cy - 22, 2, 0, 7); ctx.stroke(); } }
        return true; }
      case 's_doll': if (IMG.mary && !F.sideHit) ctx.drawImage(IMG.mary, cx - 8, cy - 18, 16, 18); return true;
      case 's_lamp': {
        const L = SS.lamps.find(l => l.x === x), a = L ? L.oil / 100 : 1;
        ctx.fillStyle = '#2e2a28'; ctx.fillRect(cx - 1, cy - 44, 3, 44); ctx.fillStyle = '#4a423c'; ctx.fillRect(cx - 5, cy - 55, 11, 12);
        ctx.fillStyle = a > 0 ? `rgba(255,${170 + 60 * a | 0},${90 + 80 * a | 0},${.35 + .65 * a})` : '#181614'; ctx.fillRect(cx - 3, cy - 53, 7, 8);
        return true; }
    }
    const a = G.scene === 8 ? (o.t === 'piano' ? 3 : o.t === 'hdesk' || o.t === 'sdesk' ? 4 : 2) : ART_OF[G.scene];
    return a ? asScene(a, () => _d(o, cx, cy, sh)) : _d(o, cx, cy, sh);
  }; }
{ const _s = sceneSprites; sceneSprites = function (list) {
    if (!ART_OF[G.scene]) return _s(list);
    for (const n of SS.npc) list.push({ d: n.x + n.y, f: () => drawSprite(coopLookImg(n.lk, 'mi'), n.x, n.y, n.dir || 0, n.moving ? n.frame : 0, { sc: MI_SC, bob: n.moving && n.frame % 2 ? 1 : 0 }) });
    const f = SS.fol; if (f && f.on) list.push({ d: f.x + f.y, f: () => drawSprite(IMG.hime, f.x, f.y, f.dir || 0, f.frame || 0, { sc: MI_SC, tint: 'rgba(8,4,10,1)', alpha: .8, noShadow: true }) });
    for (const p of SS.pax) list.push({ d: p.x + p.y, f: () => drawSprite(IMG.passenger, p.x, p.y, p.dir || 0, p.moving ? p.frame : 0, { alpha: .92 * p.a }) });
    for (const a of SS.actors) list.push({ d: a.x + a.y, f: () => {
      if (a.glow) { const [x, y] = iso(a.x, a.y), g = ctx.createRadialGradient(x, y - 20, 2, x, y - 20, 46); g.addColorStop(0, 'rgba(255,240,200,.5)'); g.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 70, 100, 100); }
      drawSprite(a.im, a.x, a.y, a.dir || 0, a.moving ? a.frame : 0, { sc: MI_SC, tint: a.tint, alpha: a.a ?? 1 });
    } });
    if (G.scene === 10) list.push({ d: 99, f: () => drawTrain(13, 15.2, true) });
  }; }
{ const _p = ltPost; ltPost = function (dg) {
    _p(dg); if (G.side !== 'side') return;
    ctx.save();
    if (G.scene === 8 || G.scene === 9) {   // 夕陽與斜光
      const r = G.scene === 9 ? .5 : .34, g = ctx.createLinearGradient(0, 0, VW, VH);
      g.addColorStop(0, `rgba(255,150,60,${r})`); g.addColorStop(.6, `rgba(240,90,60,${r * .8})`); g.addColorStop(1, `rgba(90,30,90,${r})`);
      ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .05;
      for (let i = 0; i < 4; i++) { const x = (i * 190 - camX * .3 % 190 + 760) % 760 - 60; poly([[x, 0], [x + 46, 0], [x - 60, VH], [x - 140, VH]], '#ffb060'); }
    } else if (G.scene === 10) {
      ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = 'rgba(70,90,150,.2)'; ctx.fillRect(0, 0, VW, VH); ctx.globalCompositeOperation = 'source-over';
      if (G.flags.waiting) for (const l of SS.lamps) {   // 燈油量：畫在暗幕之上，看不到的燈用邊緣箭頭提示
        const [x, y] = iso(l.x + .5, 8.5), a = l.oil / 100, low = a < .35, X = clamp(x, 14, VW - 14), Y = clamp(y - 62, 40, VH - 60);
        if (X !== x && !low) continue;
        if (low && Math.sin(G.t * 8) < -.3) continue;
        ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(X - 10, Y - 1, 20, 5); ctx.fillStyle = low ? '#ff5a3a' : '#ffd36a'; ctx.fillRect(X - 9, Y, 18 * a, 3);
        if (X !== x) { const s = X < x ? 1 : -1; poly([[X + s * 13, Y + 1.5], [X + s * 9, Y - 3], [X + s * 9, Y + 6]], '#ff5a3a'); }
      }
    }
    ctx.restore();
    if (SS.white > 0) { ctx.fillStyle = `rgba(255,250,240,${Math.min(1, SS.white)})`; ctx.fillRect(0, 0, VW, VH); }
  }; }
const sideClock = () => { const m = 245 + Math.floor(G.flags.min || 0); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
const THREE8 = ['s_books', 's_pencil', 's_mary'], foundN = () => THREE8.filter(k => G.flags['g_' + k]).length;
{ const _h = sceneHUD; sceneHUD = function (s) {
    _h(s); if (G.side !== 'side') return;
    if (G.scene === 8 || G.scene === 9) s.push(`<div class="s">${sideClock()}</div>`);
    if (G.scene === 8) s.push(_L`<div class="s">妃姬子的東西　${foundN()} / 3</div>`);
    if (G.scene === 10) s.push(`<div class="s">${Math.min(2026, 2004 + Math.floor(SS.year))}</div>`);
  }; }

/* ---------- 每格更新 ---------- */
function sideWalk(e, tx, ty, sp, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy); if (d < .08) { e.moving = false; e.frame = 0; return true; }
  const k = Math.min(d, sp * dt); e.x += dx / d * k; e.y += dy / d * k; e.dir = dirFromWorld(dx, dy); e.moving = true; e.ad = (e.ad || 0) + k; e.frame = 1 + Math.floor(e.ad / .34) % 4; return false;
}
{ const _u = sceneUpdate; sceneUpdate = function (dt) {
    _u(dt); if (G.side !== 'side' || G.mode !== 'play' || G.lock) return;
    const F = G.flags; G.nextBolt = 99;
    if (A.ctx && A.rain) A.rain.gain.setTargetAtTime(0, A.ctx.currentTime, .3);
    if (G.scene === 8) {
      const m0 = Math.floor(F.min || 0); F.min = (F.min || 0) + dt / 16; if (Math.floor(F.min) !== m0) updateHUD();
      for (const n of SS.npc) {
        n.wait = (n.wait || 0) - dt; if (n.wait > 0) { n.moving = false; n.frame = 0; }
        else { const [x, y] = n.pts[n.i]; if (sideWalk(n, x, y, 1.25, dt)) { n.i = (n.i + 1) % n.pts.length; n.wait = 1.6; } }
        n.cd = (n.cd || 0) - dt; const d = dist(n.x, n.y, P.x, P.y);
        if (n.cd < 0 && !P.hidden && d < (P.crouch ? 2.2 : 4.2) && los(n.x, n.y, P.x, P.y)) {
          const v = DIRV[n.dir || 0], dot = ((P.x - n.x) * v[0] + (P.y - n.y) * v[1]) / (d || 1);
          if (dot > .6) { n.cd = 14; sideSeen(n); return; }
        }
      }
    } else if (G.scene === 9) {
      if (SS.fol) sideFollow(dt);
      const seg = SEG9[F.seg || 0];
      if (!F.cross && seg && P.x > 20 && Math.abs(P.y - .5 - seg.y) > 4.8) sideFork(P.y < seg.y);
    } else if (G.scene === 10 && F.waiting) sideWait(dt);
  }; }
async function sideSeen(n) {
  n.wait = 3; n.moving = false; sfx.whoosh(); G.flags.min += 2; G.flags.seen = (G.flags.seen || 0) + 1; updateHUD();
  const L = [[_L('「欸，澄香。妳又要去找那個怪人喔？」'), _L('……是我的朋友。')], [_L('「神秘學同好會，聽說要被收掉了耶。」'), _L('還差一個人。只差一個人而已。')], [_L('「妳跟她走太近，小心下一個就是妳。」'), _L('……沒關係。')]][(G.flags.seen - 1) % 3];
  await says([[_L('同學'), L[0]], su(L[1])]); toast(_L('被纏住了……時間過了 2 分鐘'));
}
/* 影子照著走過的路跟上來：一直走就追不到，停下來就會被碰到 */
function sideFollow(dt) {
  const f = SS.fol; f.t += dt; SS.trail.push([f.t, P.x, P.y]);
  if (f.t < 4) return; f.on = true;
  while (SS.trail.length > 2 && SS.trail[1][0] < f.t - f.lag) SS.trail.shift();
  const [, x, y] = SS.trail[0], dx = x - f.x, dy = y - f.y;
  if (Math.hypot(dx, dy) > .002) { f.dir = dirFromWorld(dx, dy); f.ad = (f.ad || 0) + Math.hypot(dx, dy); f.frame = 1 + Math.floor(f.ad / .34) % 4; } else f.frame = 0;
  f.x = x; f.y = y; const d = dist(x, y, P.x, P.y);
  G.danger = Math.max(G.danger || 0, clamp(1 - d / 5, 0, 1));
  f.say = (f.say || 0) - dt; if (d < 2.6 && f.say < 0) { f.say = 9; toast(_L('（背後的影子變近了。不要停下來。）')); }
  if (d < .45) { damage(1); sfx.sting(); sideFolReset(); }
}
function sideFolReset() { SS.trail = [[0, P.x, P.y]]; SS.fol = { x: P.x, y: P.y, lag: Math.max(2.2, 3.6 - .4 * (G.flags.loops || 0)), t: 0, on: false }; }
function sideCut() { const [x, y] = isoW(P.x, P.y); camX = x - VW / 2; camY = y - VH / 2 - 14; CINE.z = 1.4; CINE.lx = CINE.ly = 0; }
async function sideFork(up) {
  const F = G.flags, i = F.seg || 0, ok = up === !!F.way[i]; G.lock++; SS.fol = null; F.min += ok ? 4 : 3;
  if (ok) {
    F.seg = i + 1; sfx.pick();
    if (F.seg >= 3) { G.lock--; return sideCross(); }
    P.x = 4.5; P.y = SEG9[F.seg].y + .5;
  } else { F.loops = (F.loops || 0) + 1; sfx.sting(); shake = 4; P.x = 4.5; P.y = SEG9[i].y + .5; }
  sideCut(); updateHUD(); await wait(TEST ? 5 : 500); G.lock--;
  if (ok) { await says([su([_L('對，是這邊。再過去就是田邊的路。'), _L('地藏還在。……再一個彎，就是平交道了。')][F.seg - 1])]); saveCP('seg' + F.seg); }
  else {
    await says([su([_L('……咦。剛剛，走過這裡了。'), _L('路燈的數量，跟剛才不一樣。'), _L('不對。這不是我們的路。'), _L('妃姬子說過，逢魔時的路會騙人。要認「只有我們知道的記號」。')][Math.min(3, F.loops - 1)])]);
    if (F.loops === 2) {
      SS.actors = [{ im: SS.bak.mi, x: 12.5, y: SEG9[i].y + .5, dir: 6, tint: 'rgba(0,0,0,1)', a: .8, glow: 1 }];
      await says([su(_L('前面有人……？拿著手電筒。不認識的制服。')), [_L('？？？'), _L('「……我會把門打開的。再等一下。」')]]); SS.actors = [];
    }
  }
  sideFolReset();
}
const CLUE9 = () => [
  [[_L('褪色的告示'), _L('「往車站　請小心岔路」')], su(_L('在紅色的販賣機買一罐熱可可，兩個人分著喝，再往「那邊」走。每天都是這樣。'))],
  [[_L('木牌'), _L('「天黑以後，請不要跟稻草人說話」')], su(_L('妃姬子怕稻草人冷，把她的紅圍巾送給了其中一個。我們走的是圍巾那邊。'))],
  [[_L('電線桿'), _L('（刻痕的位置，好像會動。）')], su(_L('我們在電線桿上刻了圈圈。一個人一個，兩個人——兩個。'))],
];

/* ---------- 互動 ---------- */
async function sideGot(k, lines) {
  const F = G.flags; if (F['g_' + k]) return; F['g_' + k] = 1; sfx.pick(); updateHUD(); await says(lines);
  if (foundN() === 3) { setObj(_L('去同好會的教室，把話寫下來')); await says([su(_L('都找到了。……可是，光是還給她還不夠。')), su(_L('有些話，當面總是說不出口。寫下來吧。'))]); saveCP('found'); }
}
{ const _a = sceneAction; sceneAction = async function (o) {
    if (G.side !== 'side' || !o.act || !o.act.startsWith('s_')) return _a(o);
    const F = G.flags;
    switch (o.act) {
      case 's_board': await says([[_L('黑板'), _L('2004．2．□　值日生：澄香')], su(_L('今天輪到我。……等一下再擦好了。'))]); break;
      case 's_mine': await says([su(_L('我的座位。靠窗，看得到舊校舍。')), su(_L('抽屜裡的交換日記，今天輪到妃姬子寫。封面被她貼滿了星星貼紙。'))]); break;
      case 's_hdesk':
        if (F.wiped) { await says([su(_L('擦乾淨了。……明天也會擦。'))]); break; }
        await says([su(_L('又來了。用油性筆寫的。「噁心」「舊校舍的鬼」……')), su(_L('書包不見了。課本、鉛筆盒，連我送的娃娃也是。'))]);
        if (await choose(_L('澄香'), _L('放學的廣播已經響了。'), [_L('擦乾淨（花 3 分鐘）'), _L('先去找東西')], 0, SF) === 0) { F.wiped = 1; F.min += 3; updateHUD(); await says([su(_L('橡皮擦、濕抹布、指甲。一個字一個字，慢慢擦。')), su(_L('這樣，她明天早上來的時候，就只會看到一張普通的桌子。'))]); }
        break;
      case 's_books': await sideGot('s_books', [su(_L('課本被泡在水桶裡。……封面上的名字，還看得見。')), su(_L('一頁一頁吹乾的話，應該還能用。'))]); break;
      case 's_pencil': await sideGot('s_pencil', [su(_L('鉛筆盒。裡面的護身符還在，是我們去神社的時候買的，一人一個。'))]); break;
      case 's_mary': await sideGot('s_mary', [su(_L('瑪莉！……太好了，沒有壞。')), su(_L('妃姬子生日的時候送她的。她說：「這樣我不在的時候，瑪莉會打電話給妳。」')), su(_L('……她的笑話，每次都有點恐怖。'))]); break;
      case 's_nurse': F.nurse = 1; await says([[_L('保健室登記簿'), _L('最近一週，同一個名字寫了四次。')], su(_L('「跌倒」「跌倒」「跌倒」「跌倒」。')), su(_L('……老師沒有問嗎？我也沒有問。'))]); break;
      case 's_note': await says([[_L('同好會筆記'), _L('「七大不思議，其實是七扇門。」　——妃姬子')], [_L('同好會筆記'), _L('「那門的另一邊呢？」　——澄香')], [_L('同好會筆記'), _L('「月台。終點站的月台。那裡沒有人會把誰的書包藏起來。」')], su(_L('「如果有一天走散了，就在第二月台等。」這是我們的約定。'))]); break;
      case 's_letter': await sideLetter(); break;
      case 's_piano': await sidePiano(); break;
      case 's_shoes':
        if (F.shoes) { await says([su(_L('已經沒有東西了。'))]); break; }
        F.shoes = 1; sfx.pick(); await says([su(_L('……妃姬子的皮鞋，被丟在這裡。')), su(_L('那就是說，她還沒有離開學校？')), su(_L('她會穿著室內鞋，在哪裡找呢。'))]); break;
      case 's_shoebox':
        if (!F.letter) { await says([su(_L('妃姬子的鞋箱。……裡面是空的。')), su(F.shoes ? _L('鞋子在我手上。要先把東西都找齊。') : _L('她先走了嗎？不會吧，說好一起回家的。'))]); break; }
        if (F.posted) break;
        F.posted = 1; sfx.door(); await says([su(_L('把信放進去。她明天早上打開的時候，就會看到。'))]);
        if (F.shoes) await says([su(_L('鞋子也擺好。……這樣她就回得了家了。'))]);
        await says([[_L('同學'), _L('「妳在等她？她早就走了啦。往平交道那邊跑掉了。」')], [_L('同學'), _L('「還抱著一個娃娃，一邊哭一邊跑。」')], su(F.shoes ? _L('可是，鞋子明明……。不，萬一是真的呢？') : _L('抱著娃娃……？瑪莉不是在我這裡嗎。')), su(_L('不管了。我去追她！'))]);
        setObj(_L('走出校舍，追上妃姬子')); saveCP('posted'); break;
      case 's_exit':
        if (!F.posted) { await says([su(_L('還不能走。妃姬子的東西還沒有找回來。'))]); break; }
        await sideRoad(); break;
      case 's_clue': await says(CLUE9()[o.seg]); if (SS.fol) sideFolReset(); break;
      case 's_side': { const ok = o.up === +F.way[o.seg]; await says([su([[_L('藍色的販賣機。按鈕的燈全都是滅的。'), _L('紅色的販賣機。熱可可的燈亮著。')], [_L('稻草人圍著灰色的布。……它剛剛是朝這邊的嗎？'), _L('稻草人圍著紅圍巾。')], [_L('電線桿上有三個圈圈。……第三個，是誰的？'), _L('電線桿上有兩個圈圈。')]][o.seg][+ok])]); if (SS.fol) sideFolReset(); break; }
      case 's_doll': await sideDoll(); break;
      case 's_lamp': { const L = SS.lamps.find(l => l.x === o.x); if (L) { L.oil = 100; tone(660, .3, 'sine', .06, 880); } break; }
      case 's_kisa': await says([[_L('站牌'), _L('きさらぎ')], su(_L('……跟日記裡寫的一樣。真的有。')), su(_L('那，等就好了。她一定會來的。'))]); break;
    }
    return true;
  }; }
async function sideLetter() {
  const F = G.flags;
  if (F.letter) { await says([su(_L('信寫好了。去放進她的鞋箱吧。'))]); return; }
  if (foundN() < 3) { await says([su(_L('先把東西找回來，再坐下來寫。'))]); return; }
  await says([su(_L('便條紙，原子筆。……「給妃姬子」。'))]);
  const L = [], T = LETTER(), Q3 = [_L('第一句，寫什麼好？'), _L('然後呢？'), _L('最後……')];
  for (let i = 0; i < 3; i++) L.push(Math.max(0, await choose(_L('信'), Q3[i], T[i], 0, SF)));
  F.letter = L; sfx.pick(); setObj(_L('把信放進妃姬子的鞋箱（玄關）'));
  await says([su(_L('摺成四折，貼上星星貼紙。')), su(_L('……放進她的鞋箱吧。'))]); saveCP('letter');
}
const LETTER = () => [
  [_L('「對不起，我早就知道了，卻什麼都沒說。」'), _L('「今天的夕陽很漂亮，想跟妳一起看。」'), _L('「明天，換我去妳家接妳。」')],
  [_L('「妳寫的怪談，我每一篇都留著。」'), _L('「《月光》後面的部分，妳還沒有教我。」'), _L('「那張桌子，我會每天擦。」')],
  [_L('「不管妳在哪裡迷路，我都會去接妳。」'), _L('「如果走散了，就在第二月台等。我一定會等妳。」'), _L('「兩個人，也可以是一個社團。」')],
];
async function sidePiano() {
  const F = G.flags; if (F.piano) { await says([su(_L('G#、C#、E。……後面的，等她教我。'))]); return; }
  await says([su(_L('《月光》。我只會開頭的三個音。是從低到高，一階一階爬上去的……'))]);
  const N = [['G#', 415], ['C#', 554], ['E', 659], ['A', 440]], play = f => { tone(f, 1.6, 'sine', .16); tone(f * 2, .9, 'triangle', .04); };
  for (let i = 0; i < 3; i++) { const k = await choose(_L('鋼琴'), _L`第 ${i + 1} 個音`, N.map(n => n[0]), 0); play(N[Math.max(0, k)][1]); await wait(TEST ? 5 : 420); if (k !== i && !TEST) { await says([su(_L('……不對。再來一次吧。'))]); return; } }
  F.piano = 1; if (!TEST) for (let r = 0; r < 2; r++) for (const n of [0, 1, 2]) { play(N[n][1] / 2); await wait(330); }
  await says([su(_L('對了。就是這個。')), su(_L('夕陽照在琴鍵上的時候，這首歌聽起來就不那麼寂寞了。')), su(_L('（走廊的另一頭，好像有人停下來聽。）'))]);
}

/* ---------- 章節 ---------- */
function sidePlace(x, y, dir) { Object.assign(P, { x, y, dir, hidden: null, crouch: false, pose: null }); GH.active = false; Object.assign(SS, { npc: [], actors: [], pax: [], fol: null, white: 0 }); }
async function sideRoad() {
  const F = G.flags; F.min = Math.max(F.min, 24);
  await card('card_gate', [_L('從學校到車站，要走二十分鐘。'), _L('商店街、田邊的路、平交道。每天，兩個人一起走的路。'), _L('太陽快要下山的時候，人們叫它「逢魔時」。')]);
  loadScene(9); F.way = TEST ? [1, 0, 1] : [0, 1, 2].map(() => +(Math.random() < .5)); F.seg = 0; F.loops = 0;
  sidePlace(4.5, SEG9[0].y + .5, 5); chapter(_L('外傳・二'), _L('逢魔時')); saveCP('road');
  await says([su(_L('妃姬子——！')), su(_L('……奇怪。商店街的鐵門，今天怎麼全部都關著。'))]);
  setObj(_L('沿著兩個人的路走到平交道（岔路要認記號）')); sideFolReset();
}
const farGirl = () => [{ im: IMG.hime, x: 41.5, y: 12.5, dir: 4, tint: 'rgba(10,6,14,1)', a: .85 }];
async function sideCross() {
  const F = G.flags; F.cross = 1; F.min = Math.max(F.min, 37);
  sidePlace(41.5, 39, 1); SS.actors = farGirl(); sideCut();
  updateHUD(); saveCP('cross'); setObj(_L('走到平交道'));
  await says([su(_L('平交道。……柵欄沒有放下來。警鈴也沒有響。'))]); await cineLook(41.5, 14, 2200);
  await says([su(_L('對面有人。……是妃姬子！')), su(_L('軌道上，有什麼東西掉在那裡。'))]);
}
async function sideDoll() {
  const F = G.flags; if (F.sideHit) return;
  await says([su(_L('瑪莉……？')), su(_L('不對。瑪莉明明在我的書包裡。')), su(_L('打開書包。……裡面是空的。'))]);
  await choose(_L('對岸的人影'), _L('「澄香。幫我撿起來，好嗎？」'), [_L('撿起娃娃'), _L('「妳，真的是妃姬子嗎？」')], 0);
  F.sideHit = 1; G.lock++;
  await says([su(_L('她笑了。……妃姬子笑的時候，不是這樣的。'))]);
  SS.actors = []; if (!TEST) { noise(2.4, .5, 'lowpass', 500, .6, 0, 0, .9); tone(330, 2, 'sawtooth', .06, 300); }
  for (let k = 0; k <= 20; k++) { SS.white = k / 18; shake = k / 2; await wait(TEST ? 1 : 70); }
  shake = 0; await wait(TEST ? 5 : 900); G.lock--;
  await card('card_station', [_L('4 點 44 分。'), _L('警鈴，沒有響。'), _L('……等我。')]);
  await sideStation();
}
async function sideStation() {
  const F = G.flags; loadScene(10); sidePlace(20.5, 10, 4); G.hearts = 5; sideLampInit();
  chapter(_L('外傳・三'), _L('第二月台')); saveCP('wait0');
  await wait(TEST ? 5 : 1500);
  await says([su(_L('……這裡，是哪裡？')), su(_L('月台。沒有人。電車停著，門開著。')), cd(_L('「本班列車即將發車。請上車。」')), su(_L('我在等人。')), cd(_L('「……等待的人尚未抵達。那麼，不予發車。」')), cd(_L('「月台的燈，請妳自己顧。燈全部滅掉的話，就沒有人找得到這裡了。」'))]);
  F.waiting = 1; F.wy = 0; SS.year = 0; SS.spawnT = 3; setObj(_L('顧好五盞燈，等她來')); updateHUD(); saveCP('wait');
  toast(_L('走到燈旁調查＝添油；靠近黑影，就能把他們請回車上'));
}
function sideLampInit() { SS.lamps = LAMP10.map((x, i) => ({ x, oil: 100 - i * 9 })); }
const YEARS10 = () => ({ 2: _L('第二年。她的聲音，我還記得。'), 5: _L('第五年。月台上沒有四季。我在牆上刻圈圈，一年兩個。'), 8: _L('第八年。她應該已經是大人了吧。……會不會，忘記了？'), 11: _L('第十一年。信，她看到了嗎。'), 14: _L('第十四年。燈油快用完的時候，車掌會默默放一罐在長椅上。'), 17: _L('第十七年。《月光》的第四個音，我自己找到了。好像是對的。'), 20: _L('第二十年。……隧道那邊，有腳步聲。') });
function sideWait(dt) {
  const F = G.flags, y0 = Math.floor(SS.year); SS.year += dt / (TEST ? .12 : 4); F.wy = SS.year;
  const y = Math.floor(SS.year); if (y !== y0) { updateHUD(); const t = YEARS10()[y]; if (t) toast(t); if (y % 6 === 2) saveCP('wait'); }
  for (const l of SS.lamps) { l.oil = Math.max(0, l.oil - dt * (2.3 + SS.year * .05)); const L = LIGHTS.find(q => q.id === 'l10' + l.x); if (L) L.r = l.oil > 0 ? 1.4 + 2.4 * Math.min(1, l.oil / 50) : .01; }
  SS.spawnT -= dt; if (SS.spawnT <= 0 && SS.year < 21) { SS.spawnT = Math.max(3, 7 - SS.year * .2); SS.pax.push({ x: [8, 14, 20, 26, 32][Math.floor(Math.random() * 5)], y: 11.6, st: 'go', a: 0 }); }
  for (const p of SS.pax) {
    p.a = clamp(p.a + dt * (p.st === 'gone' ? -2 : 1.5), 0, 1);
    if (p.st === 'go') {
      const T = SS.lamps.filter(l => l.oil > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (T && sideWalk(p, T.x + .5, 9.4, 1.15 + SS.year * .02, dt)) T.oil = Math.max(0, T.oil - dt * 26);
      if (dist(p.x, p.y, P.x, P.y) < 1.15) { p.st = 'back'; p.bx = p.x; sfx.whoosh(); }
    } else if (p.st === 'back' && sideWalk(p, p.bx, 11.7, 2.4, dt)) p.st = 'gone';
  }
  SS.pax = SS.pax.filter(p => p.st !== 'gone' || p.a > 0);
  if (SS.lamps.every(l => l.oil <= 0)) { SS.lamps.forEach(l => { l.oil = 45; }); SS.pax.forEach(p => { p.st = 'gone'; }); sfx.sting(); damage(1); if (G.mode === 'play') toast(_L('一片漆黑裡，妳用手護住了最後一點火。')); }
  if (SS.year >= 22) sideFinale();
}
async function sideFinale() {
  const F = G.flags; F.waiting = 0; SS.pax = []; G.lock++; sideLampInit(); for (const L of LIGHTS) L.r = 4; setObj('');
  const M = { im: SS.bak.mi, x: 36.5, y: 10.4, glow: 1 }, H2 = { im: IMG.hime, x: 37.2, y: 9.8 }, px = Math.min(P.x, 32); SS.actors = [M, H2];
  P.x = px; P.dir = dirFromWorld(1, 0); await wait(TEST ? 50 : 900); G.lock--;
  await says([su(_L('光。……不是燈。是手電筒的光。')), su(_L('月台的另一頭，有人走過來了。兩個人。'))]);
  G.lock++;
  for (let i = 0; i < 700; i++) { const a = sideWalk(M, px + 2.6, 10.6, 2.6, .033), b = sideWalk(H2, px + 1.3, 9.9, 2.5, .033); if (a && b) break; await wait(TEST ? 1 : 33); }
  M.dir = H2.dir = dirFromWorld(-1, 0); G.lock--;
  await says([hm(_L('……澄香。')), su(_L('妳遲到了。')), hm(_L('嗯。……遲到了二十二年。一直，找不到門。')), su(_L('沒關係。我有顧著燈。')), hm(_L('這個，鞋箱裡找到的。是這個拿手電筒的女生，陪我一起打開的。')), hm(_L('我可以……唸出來嗎？'))]);
  const L = F.letter || [0, 0, 0], T = LETTER();
  const RE = [
    [_L('……妳有說。妳每天都陪我走回家。那就是妳說的話。'), _L('這裡沒有夕陽。……可是，妳在這裡就夠漂亮了。'), _L('那天早上，我在門口等了好久哦。')],
    [_L('那現在要多一篇了。是有好結局的那種。'), _L('第四個音是 G#。……跟第一個一樣。繞了一圈，就回來了。'), F.wiped ? _L('那天早上，桌子是乾淨的。……我一直不知道是誰。') : _L('……我知道。我看過妳指甲裡的墨水。')],
    [_L('結果，是我來接妳。'), _L('嗯。妳真的，一直在等。'), _L('三個人了哦。……妳看，社團成立了。')]];
  for (let i = 0; i < 3; i++) await says([[_L('信'), T[i][L[i]], ''], hm(RE[i][L[i]])]);
  if (F.shoes) await says([hm(_L('還有，鞋子。有人幫我擺好了。所以我才走得到這裡。'))]);
  await says([[_L('咪醬'), _L('那個……末班車，好像要開了。'), 'assets/face_mi.png'], cd(_L('「等待的人已經抵達。本班列車，準點發車。」')), su(_L('走吧。')), hm(_L('嗯。一起回家。'))]);
  if (!TEST) { G.lock++; tone(523, 1.2, 'sine', .08); tone(659, 1.4, 'sine', .08, null, 0, .4); for (let k = 0; k <= 30; k++) { SS.white = k / 28; await wait(60); } G.lock--; }
  sideEnd();
}
function sideEnd() {
  G.mode = 'end'; if (!TEST) try { localStorage.setItem(SIDE_DONE, '1'); localStorage.removeItem(SIDE_KEY); } catch (e) { }
  const F = G.flags, sec = [F.wiped, F.piano, F.shoes, F.nurse].filter(Boolean).length; $('#hud').classList.add('hide'); $('#touch').classList.add('hide');
  const e = $('#end'); e.style.backgroundImage = 'url(assets/card_station.jpg)'; e.querySelector('h2').textContent = _L('等妳的人');
  e.querySelector('p').innerHTML = _L('2026 年 2 月，如月高校重新登記了一個社團。<br>「神秘學同好會　成員：澄香、妃姬子、咪醬」') + '<br>' + (sec >= 4 ? _L('舊校舍的鞋箱裡，留著一張便條：「謝謝妳擦了桌子。」') : _L`（那個放學後，還有 ${4 - sec} 件沒注意到的事）`);
  e.classList.remove('hide'); if (TEST) document.title = 'PASS side';
}

/* ---------- 入口 ---------- */
async function startSide() {
  audioInit(); fsOnStart(); resetWorld(); G.side = 'side'; RAIN.length = 0; sideWear();
  $('#chapSel').classList.add('hide'); $('#title').classList.add('hide'); startPlay();
  await card('card_class', [_L('二〇〇四年，二月。'), _L('這是電車來之前，最後一個放學後的故事。'), _L('那時候，還沒有人叫她「等待的人」。')]);
  loadScene(8); sidePlace(10.5, 7.6, 4); SS.npc = S8_NPC(); G.flags.min = 0;
  chapter(_L('外傳・一'), _L('放學後 4:05')); setObj(_L('找回妃姬子被藏起來的東西（三樣）')); saveCP('side0');
  await wait(TEST ? 5 : 1500);
  await says([su(_L('妃姬子今天，又沒有回教室。')), su(_L('她的書包也不見了。……又是那些人吧。')), su(_L('說好要一起回家的。先幫她把東西找回來。')), su(_L('（走廊上的同學看到我，又會被纏住。蹲著走，或是從背後繞過去。）'))]);
}
{ const _o = sceneOnLoad; sceneOnLoad = function (cp) {
    if (G.side !== 'side') return G.side ? undefined : _o(cp);
    sideWear(); RAIN.length = 0; const F = G.flags; sidePlace(P.x, P.y, P.dir);
    if (G.scene === 8) SS.npc = S8_NPC();
    if (G.scene === 9) { if (F.cross) SS.actors = farGirl(); else sideFolReset(); }
    if (G.scene === 10) { sideLampInit(); SS.year = F.wy || 0; SS.spawnT = 3; if (SS.year >= 22) setTimeout(sideFinale, 50); else if (!F.waiting) setTimeout(sideStation, 50); }
  }; }
{ const _g = gameOver; gameOver = function () { _g(); if (G.side === 'side') $('#overTx').textContent = G.scene === 10 ? _L('燈，全部滅了。可是，約定還在。') : _L('影子從背後輕輕蓋住了妳的眼睛。'); }; }
{
  const done = !!sideLS(SIDE_DONE), open = done || getReach() >= 6 || (typeof cleared === 'function' && cleared()) || Q.get('all') === '1';
  $('#bLore').insertAdjacentHTML('beforebegin', `<button id="bSide"${open ? '' : ' style="opacity:.5"'}>${open ? _L('外傳　等妳的人') : _L('外傳（終章後開放）')}${done ? '　✓' : ''}</button>`);
  $('#bSide').onclick = async () => {
    if (!open) return toast(_L('先陪咪醬走到如月車站吧。'));
    let s = null; try { s = JSON.parse(sideLS(SIDE_KEY)); } catch (e) { }
    if (s) {
      $('#title').classList.add('hide');
      if (await choose(_L('外傳'), _L('有上次的進度。'), [_L('接著玩'), _L('從頭開始')], 0) === 0) { audioInit(); fsOnStart(); resetWorld(); G.side = 'side'; G.cp = s; loadCP(s); startPlay(); return; }
    }
    startSide();
  };
}

/* ---------- 測試 ?test=side：從頭走到結局 ---------- */
function unreachable() { const r = new Set(reachTiles().map(t => t[0] + ',' + t[1])); return OBJ.filter(o => o.act && ![[0, 0], [0, 1], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => r.has((o.x + a) + ',' + (o.y + b)))).map(o => o.act + '@' + o.x + ',' + o.y); }
async function testSide() {
  const go = async act => { const o = OBJ.find(q => q.act === act); if (!o) throw 'no obj ' + act; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [0, 0]]) if (!solidTile(o.x + dx, o.y + dy)) { P.x = o.x + dx + .5; P.y = o.y + dy + .5; break; } await wait(30); await sceneAction(o); await waitFree(); };
  await startSide(); await waitFree(); SS.npc = [];
  const bad = unreachable(); if (bad.length) throw 'unreachable ' + bad;
  for (const a of ['s_board', 's_mine', 's_hdesk', 's_books', 's_pencil', 's_nurse', 's_mary', 's_note', 's_piano', 's_letter', 's_shoes', 's_shoebox']) await go(a);
  if (!G.flags.posted) throw 'posted'; await go('s_exit'); if (G.scene !== 9) throw 'scene9';
  for (let i = 0; i < 4; i++) { await waitFree(); const s = G.flags.seg, up = i === 0 ? !G.flags.way[0] : !!G.flags.way[s]; P.x = 22.5; P.y = SEG9[s].y + (up ? -5.6 : 6.6); await wait(400); await waitFree(); await wait(100); await waitFree(); }
  if (!G.flags.cross) throw 'cross ' + JSON.stringify(G.flags);
  { const b = unreachable().filter(s => s.startsWith('s_doll')); if (b.length) throw 'doll unreachable'; }
  await go('s_doll'); if (G.scene !== 10) throw 'scene10';
  const cp = JSON.parse(JSON.stringify(G.cp)); loadCP(cp); if (!G.flags.waiting) throw 'reload';
  for (let i = 0; i < 400 && G.mode === 'play'; i++) { SS.lamps.forEach(l => { l.oil = 100; }); await wait(50); }
  if (G.mode !== 'end') throw 'no end';
}
{ const _r = runTest; runTest = async function (k) { if (k !== 'side') return _r(k); try { resetWorld(); await testSide(); } catch (e) { document.title = 'FAIL side ' + (e.stack || e); } }; }
