/* 夜校・如月　電影鏡頭（2026-12-19）
   ① 鏡頭前視：往前進的方向多看一點；追逐時拉遠、躲藏／對話時推近、換場景時由近拉遠
   ② 對話與演出時上下黑邊；被追時畫面邊緣發紅呼吸；受傷閃白
   ③ 細節：戶外踩水花、冷空氣中的白煙、跑步揚塵
   做法：縮放用 CSS transform 放大 #c（不重畫、不糊），提示泡泡跟著換算。?cine=0 關閉。
   載入順序：chase.js 之後。 */
const CINE = { on: Q.get('cine') !== '0', z: 1.3, lx: 0, ly: 0, zT: 0, scene: 0, bars: 0, fx: [], step: 0, breath: 0, hurt: 0, focus: null };
{
  const st = document.createElement('style');
  st.textContent = `.cbar{position:absolute;left:0;right:0;height:calc(var(--u)*24);background:#000;pointer-events:none;transition:transform .45s cubic-bezier(.2,.8,.2,1);z-index:3}
.cbar.t{top:0;transform:translateY(-101%)}.cbar.b{bottom:0;transform:translateY(101%)}.cine .cbar{transform:none}
#title .btns{display:grid;grid-template-columns:1fr 1fr;gap:calc(var(--u)*6) calc(var(--u)*8)}#title .btns button{width:calc(var(--u)*140);white-space:nowrap;letter-spacing:.1em}#title #bFull,#title #bStart,#title #bCont{grid-column:1/3;width:100%;letter-spacing:.3em}.phone #title .btns button{width:calc(var(--u)*160)}.phone #title #bFull,.phone #title #bStart,.phone #title #bCont{width:100%}
#cedge{position:absolute;inset:0;pointer-events:none;opacity:0;z-index:2;background:radial-gradient(ellipse at center,transparent 52%,rgba(120,0,0,.34) 100%)}
#cflash{position:absolute;inset:0;pointer-events:none;opacity:0;background:#f4e8e0;z-index:2}
#c{will-change:transform;transform-origin:0 0}`;
  document.head.appendChild(st);
  $('#c').insertAdjacentHTML('afterend', '<div id="cedge"></div><div id="cflash"></div><div class="cbar t"></div><div class="cbar b"></div>');
}
const cineEl = { edge: $('#cedge'), flash: $('#cflash'), c: $('#c'), wrap: $('#wrap') };
const cineChased = () => (GH.active && GH.state === 'chase') || (typeof CHS === 'object' && CHS.on) || threats().some(t => t.chase);
/* 劇情用：鏡頭移過去看一個地方（世界座標），看完回到玩家 */
async function cineLook(x, y, ms = 1600, z = 1.25) { if (!CINE.on || TEST) return; G.lock++; CINE.focus = { x, y, z }; await wait(ms); CINE.focus = null; await wait(350); G.lock--; }

function cineTick(dt) {
  if (CINE.scene !== G.scene) { CINE.scene = G.scene; CINE.z = 1.34; CINE.lx = CINE.ly = 0; }
  const chased = G.mode === 'play' && cineChased(), talk = G.lock > 0 || G.mode === 'cut';
  CINE.chased = chased;
  // 前視：沿著移動方向（走 16px、跑 34px）
  const v = P.moving && !P.hidden ? (P.run ? 34 : 16) : 0, [sx, sy] = SCR[P.dir] || [0, 0], m = Math.hypot(sx, sy) || 1, k = 1 - Math.exp(-dt * 1.9);
  CINE.lx += (sx / m * v - CINE.lx) * k; CINE.ly += (sy / m * v * .6 - CINE.ly) * k;
  const want = CINE.focus ? CINE.focus.z : talk ? 1.17 : P.hidden ? 1.24 : chased ? 1 : P.crouch ? 1.12 : 1.06;
  CINE.z += (want - CINE.z) * (1 - Math.exp(-dt * (chased ? 4 : 1.7)));
  CINE.hurt = Math.max(0, CINE.hurt - dt * 3);
  cineEl.wrap.classList.toggle('cine', talk && G.mode === 'play' && !sndPaused);
  cineEl.edge.style.opacity = chased ? (.55 + .35 * Math.sin(G.t * 7)).toFixed(2) : 0;
  cineEl.flash.style.opacity = (CINE.hurt * .5).toFixed(2);
  // 細節粒子
  const out = !isInside(P.x, P.y), wet = out && RAIN.length > 0;
  if (P.moving && !P.hidden && !P.crouch) {
    CINE.step -= dt; if (CINE.step <= 0) { CINE.step = P.run ? .17 : .3;
      if (wet) for (let i = 0; i < (P.run ? 5 : 2); i++) CINE.fx.push({ k: 'w', x: P.x, y: P.y, vx: (Math.random() - .5) * 34, vy: -18 - Math.random() * 26, t: 0, l: .38 });
      else if (P.run) CINE.fx.push({ k: 'd', x: P.x, y: P.y, vx: (Math.random() - .5) * 8, vy: -5, t: 0, l: .55 }); }
  }
  CINE.breath -= dt; if (CINE.breath <= 0 && !P.hidden) { CINE.breath = P.stam < 45 ? .9 : 2.6; if (P.dir !== 0) CINE.fx.push({ k: 'b', x: P.x, y: P.y, vx: (SCR[P.dir] || [0])[0] * 7, vy: -4, t: 0, l: 1.1 }); }
  for (const f of CINE.fx) f.t += dt; CINE.fx = CINE.fx.filter(f => f.t < f.l);
}
function cineDraw() {
  for (const f of CINE.fx) {
    const [x, y] = iso(f.x, f.y), a = 1 - f.t / f.l;
    if (f.k === 'w') { ctx.fillStyle = `rgba(190,210,235,${a * .75})`; ctx.fillRect(Math.round(x + f.vx * f.t), Math.round(y + f.vy * f.t + 95 * f.t * f.t), 1, 2); }
    else { const b = f.k === 'b', r = (b ? 2 : 3) + f.t * (b ? 4 : 7); ctx.fillStyle = b ? `rgba(220,228,240,${a * .2})` : `rgba(150,140,125,${a * .22})`; ctx.beginPath(); ctx.arc(x + f.vx * f.t + (b ? (SCR[P.dir] || [0])[0] * 5 : 0), y - (b ? 33 : 1) + f.vy * f.t, r, 0, 7); ctx.fill(); }
  }
}
if (CINE.on) {
  { const _u = update; update = function (dt) { _u(dt); cineTick(dt); }; }
  { const _d = damage; damage = function (n) { CINE.hurt = 1; return _d(n); }; }
  { const _r = render; render = function () {
      // 原本的鏡頭每格往玩家靠 12% → 先加上前視的偏移量，平衡點就會落在「玩家＋前視」
      const f = CINE.focus; let ax = CINE.lx, ay = CINE.ly;
      if (f) { const a = isoW(f.x, f.y), b = isoW(P.x, P.y); ax = a[0] - b[0]; ay = a[1] - b[1]; }
      camX += ax * .1364; camY += ay * .1364;
      _r(); cineDraw();
      const z = CINE.z, w = cineEl.c.clientWidth, h = cineEl.c.clientHeight, [sx, sy] = iso(f ? f.x : P.x, f ? f.y : P.y);
      // 放大中心＝角色附近，邊界夾住不露黑邊
      const ox = clamp(sx / VW, 0, 1) * w, oy = clamp((sy - 18) / VH, 0, 1) * h;
      cineEl.c.style.transform = z > 1.004 ? `translate(${(ox * (1 - z)).toFixed(2)}px,${(oy * (1 - z)).toFixed(2)}px) scale(${z.toFixed(4)})` : 'none';
      CINE.ox = ox; CINE.oy = oy;
      const pr = $('#prompt'); if (!pr.classList.contains('hide')) {
        const u = w / VW, [px, py] = iso(P.x, P.y); pr.style.left = ox + (px * u - ox) * z + 'px'; pr.style.top = oy + ((py - 60) * u - oy) * z + 'px';
      }
    }; }
}
