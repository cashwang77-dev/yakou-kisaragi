/* 夜校・如月　開場與第一章動線（2026-12-25）
   1. 第一次玩：按「開始遊戲」直接用普通難度開場，不先問難度（第二次起照舊）。
   2. 開場漫畫右上角「跳過」。
   3. 進校門就有第一個驚嚇：路燈下的人影，燈一閃就不見。
   4. 第一章目標指引：看不到目標時，畫面邊緣有淡淡的箭頭；走近時地上有微光。被追時不顯示。
   載入順序：nights.js 之後、gpu.js 之前。 */
const OPN = { fig: null, KEY: 'yakou_kisaragi_played' };
(() => {
  const st = document.createElement('style');
  st.textContent = `#cmSkip{position:absolute;right:calc(var(--u)*10);top:calc(var(--u)*8);z-index:5;font:inherit;font-size:calc(var(--u)*10);min-height:36px;padding:calc(var(--u)*3) calc(var(--u)*10);background:rgba(0,0,0,.72);color:var(--ink);border:1px solid #6b655c;cursor:pointer;touch-action:manipulation}
#title #bStart{border-color:var(--red);color:#fff;animation:opnGlow 2.4s ease-in-out infinite}@keyframes opnGlow{50%{box-shadow:0 0 calc(var(--u)*9) rgba(196,30,40,.65);background:rgba(90,8,16,.72)}}
@media (prefers-reduced-motion:reduce){#title #bStart{animation:none}}`;
  document.head.appendChild(st);
  // 第一次玩（沒有存檔、沒有章節紀錄、沒有設定過難度）→ 直接開始
  const fresh = () => { try { return !localStorage.getItem(OPN.KEY) && !localStorage.getItem(SAVE_KEY) && !localStorage.getItem(REACH_KEY) && !localStorage.getItem(RUN_KEY); } catch (e) { return false; } };
  const b = $('#bStart'), _b = b.onclick;
  b.onclick = () => {
    const f = fresh(); try { localStorage.setItem(OPN.KEY, '1'); } catch (e) { }
    _b(); if (f) $('#rsGo').click();   // 難度畫面照常產生，馬上用預設（普通）往下走，設定與統計的路徑都一樣
  };
  // 漫畫跳過
  const _c = comic;
  comic = function (steps) {
    let skip = false; const s = document.createElement('button'); s.id = 'cmSkip'; s.type = 'button'; s.textContent = _L('跳過 ▶▶');
    const eat = e => { e.stopPropagation(); };
    ['pointerdown', 'mousedown', 'touchstart'].forEach(k => s.addEventListener(k, eat));
    s.addEventListener('click', e => { e.stopPropagation(); skip = true; s.remove(); });
    $('#comic').appendChild(s);
    const iv = setInterval(() => { if (skip && advanceFn) advanceFn(); }, 8);
    return _c(steps).finally(() => { clearInterval(iv); s.remove(); });
  };
})();

/* ---------- 第一個驚嚇：路燈下的人影 ---------- */
async function opnFigure() {
  const f = OPN.fig = { x: 27.5, y: 31.4, a: 0, out: 0 };
  sfx.heart(.3); const look = cineLook(f.x, f.y, 1900, 1.4);
  if (!TEST) await wait(900);
  noise(.07, .22, 'highpass', 4200, 5); setTimeout(() => noise(.09, .26, 'highpass', 3200, 5), 170);   // 喀嚓
  if (!TEST) await wait(700);
  f.out = 1; G.flash = Math.max(G.flash || 0, .35); shake = 3; sfx.sting();
  await look; OPN.fig = null;
}
{ const g = TRIG.find(t => t.id === 'gate');
  g.run = async () => {
    await says([_L('整棟校舍黑漆漆的。只有警衛室好像還亮著燈。')]);
    await opnFigure();
    await says([_L('……剛剛，路燈下面是不是站著一個人？')]);
    setObj(_L('去亮著燈的警衛室看看'));
  }; }
{ const _s = coopSprites; coopSprites = function (list) {   // 場景 1 不呼叫 sceneSprites，掛在這裡
    _s(list); const f = OPN.fig; if (!f || G.scene !== 1) return;
    f.a = f.out ? Math.max(0, f.a - .12) : Math.min(.96, f.a + .06);
    list.push({ d: f.x + f.y, f: () => drawSprite(IMG.kuchisake, f.x, f.y, dirFromWorld(P.x - f.x, P.y - f.y), 0, { tint: 'rgba(0,0,0,1)', alpha: f.a, noShadow: true, jit: f.out ? (Math.random() - .5) * 8 : 0 }) });
  }; }

/* ---------- 第一章目標指引 ---------- */
function opnGoal() {
  if (G.scene !== 1 || G.mode !== 'play' || G.lock || COOP.on || G.side || G.inv.phone || !G.cp) return null;
  if (GH.active && GH.state === 'chase') return null;
  const n = G.cp.name, east = P.x > 42.5;
  if (n === 'start') return G.triggers.gate ? [32.5, 33.6] : [27.5, 36];
  if (n === 'log') return [5.8, 33.6];
  if (n === 'gymhint') return east ? [52.5, 14.5] : [42, 20.8];
  if (n === 'gymkey') return [57.5, 23.5];
  if (n === 'net') return [52.5, 35];
  if (n === 'key') return east ? [42, 20.8] : [8.5, 13.2];
  if (n === 'inside') return [18.5, 7];
  return null;
}
function opnGoalFx() {
  const q = opnGoal(); if (!q) { OPN.ga = 0; return; }
  OPN.ga = Math.min(1, (OPN.ga || 0) + .02);
  ctx.save();
  const [gx, gy] = iso(q[0], q[1]), pul = .6 + .4 * Math.sin(G.t * 3);
  if (goalFar(gx, gy)) {
    const cx = VW / 2, cy = VH / 2, a = Math.atan2(gy - cy, gx - cx);
    ctx.translate(cx + Math.cos(a) * VW * .2, cy + Math.sin(a) * VH * .3); ctx.rotate(a); ctx.globalAlpha = OPN.ga * (.55 + .4 * pul);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
  } else {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = OPN.ga * .5 * pul;
    const g = ctx.createRadialGradient(gx, gy, 1, gx, gy, 22); g.addColorStop(0, 'rgba(255,232,170,.8)'); g.addColorStop(1, 'rgba(255,232,170,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(gx, gy, 22, 12, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
{ const _o = overDark; overDark = function () { _o(); opnGoalFx(); }; }

/* 對話時點畫面任何地方都能繼續（原本只有點對話框或按 E） */
$('#wrap').addEventListener('pointerdown', e => {
  if (!advanceFn || $('#dlg').classList.contains('hide') || e.target.closest('button,input,a,#dlg,#card,#comic,#phone,.ui.full')) return;
  advanceFn();
});
