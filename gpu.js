/* 夜校・如月　GPU 光影（PixiJS 8，2026-12-22）
   遊戲邏輯、人物與物件排序不變，仍畫在 640×360 的畫布上；
   暗幕、路燈、手電筒、霧、雨、後製改由這裡用螢幕原生解析度合成。
   ?gpu=0 切回原本畫法；初始化失敗也會自動退回。載入順序：最後一個。 */
(() => {
  if (Q.get('gpu') === '0' || typeof PIXI === 'undefined') return;
  const mk = () => document.createElement('canvas');
  const wC = mk(), oC = mk(), mC = mk(), wctx = wC.getContext('2d'), octx = oC.getContext('2d'), mctx = mC.getContext('2d');
  const OS = 2;                       // 疊加層（星光、驚嘆號、名字）用 2 倍解析度
  const grid = new Uint8Array(W * H * 4), F = 11;
  let R, view, sW, sO, sM, sG, rt, lBuf, lMesh, cMesh, lStage, cStage, U, buf = new Float32Array(F * 3 * 1200), n = 0, scene = -1, dead = 0, lastT = 0, time = 0, vw = 0, vh = 0, ow = 0, oh = 0;

  const VER = '#version 300 es\nprecision highp float;\n';
  const VERT = VER + `in vec2 aPosition; out vec2 vP; uniform mat3 uProjectionMatrix, uWorldTransformMatrix, uTransformMatrix;`;
  const L_V = VERT + ` in vec4 aL; in vec3 aCol; in vec2 aDir; out vec4 vL; out vec3 vCol; out vec2 vDir;
    void main(){ vP=aPosition; vL=aL; vCol=aCol; vDir=aDir; gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(aPosition,1.)).xy,0.,1.); }`;
  const L_F = VER + `in vec2 vP; in vec4 vL; in vec3 vCol; in vec2 vDir; out vec4 o;
    void main(){ vec2 q=vP-vL.xy; float d=length(q)/vL.z; if(d>1.) discard; float f;
      if(vL.w>1.5){ f=(1.-d); f=f*mix(1.,f,.35)*.8; o=vec4(0.,0.,0.,f)*.5; return; }          // 角色周圍微光
      if(vL.w>.5){                                                                         // 手電筒：邊緣柔和、中心較亮
        float a=abs(atan(q.x*vDir.y-q.y*vDir.x, dot(q,vDir)));
        float c=smoothstep(.54,.36,a), hot=smoothstep(.34,.0,a), e=1.-smoothstep(.55,1.,d);
        o=vec4(vCol*c*e*(.10+.16*hot)*(1.-.45*d), c*e*(.95+.35*hot))*.5; return; }
      f=1.-d; o=vec4(vCol*f*f*.46, f*1.05)*.5;  /* 存一半的值，重疊時才不會爆掉 */ }`;
  const C_V = VERT + ` void main(){ vP=aPosition; gl_Position=vec4((uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix*vec3(aPosition,1.)).xy,0.,1.); }`;
  const C_F = VER + `in vec2 vP; out vec4 o; uniform sampler2D uWorld,uOver,uMask,uLight,uGrid;
    uniform vec4 uView; /* vw vh outW outH */ uniform vec4 uCam; /* camX camY orx ory */ uniform vec4 uA; /* 時間 暗度 閃電 色偏 */ uniform vec4 uB; /* 危險 躲藏 雨 遊戲時間 */ uniform vec2 uN;
    float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
    vec2 sharp(vec2 p){ vec2 s=floor(p+.5), w=uView.xy/uView.zw; return (s+clamp((p-s)/w,-.5,.5))/uView.xy; }   // 像素邊緣乾淨、不會大小不一
    vec4 light(vec2 uv){ vec2 e=1.6/uView.xy; vec4 c=texture(uLight,uv)*.28; for(int i=0;i<4;i++){ float a=float(i)*1.5708; vec2 d=vec2(cos(a),sin(a)); c+=texture(uLight,uv+d*e)*.11+texture(uLight,uv+vec2(d.x-d.y,d.x+d.y)*e*1.5)*.07; } return c*2.; }
    float rain(vec2 p,float sc,float sp,float seed){ p.x+=p.y*.16; vec2 g=p/vec2(9.,64.)*sc; float col=floor(g.x), r=h1(vec2(col,seed)); g.y-=uA.x*sp*(.8+.4*r); g.y+=r*17.; float row=floor(g.y), k=h1(vec2(col+seed,row)); vec2 f=fract(g); return step(.62,k)*smoothstep(.07,.0,abs(f.x-.2-.6*r))*smoothstep(0.,.2,f.y)*smoothstep(.34,.2,f.y); }
    void main(){ vec2 uv=vP/uView.xy, c=uv-.5; float k=uA.w; vec2 ab=vec2((.0009+.004*k)*(.6+dot(c,c)*3.),0.);
      vec3 w=texture(uWorld,sharp(vP)).rgb; if(k>.02){ w.r=texture(uWorld,sharp(vP+ab*uView.xy)).r; w.b=texture(uWorld,sharp(vP-ab*uView.xy)).b; }
      vec4 L=light(uv); float rev=1.-exp(-L.a*1.9), m=texture(uMask,uv).a, dark=1.-(1.-uA.y+uA.z*.4)*(1.-m*(1.-uA.z*.7)), cov=clamp(dark,0.,1.)*(1.-rev);
      vec3 col=mix(w,vec3(.012,.016,.039),cov); col*=mix(vec3(.84,.94,1.14),vec3(1.),rev);
      col+=w*L.rgb*1.5+L.rgb*.16;
      vec3 b=vec3(0.); for(int i=0;i<6;i++){ float a=float(i)*1.047+.3; vec2 q=uv+vec2(cos(a),sin(a))*(i%2==0?3.:7.)/uView.xy; vec3 s=texture(uWorld,q).rgb; b+=max(s-.52,0.)*min(texture(uLight,q).a*2.+.15,1.); } col+=b*.16;   // 亮處光暈
      vec2 s=vP+uCam.xy-uCam.zw; vec2 g=vec2(s.x/16.+s.y/8.,s.y/8.-s.x/16.)*.5; vec4 gd=texture(uGrid,g/uN); float outd=1.-smoothstep(.1,.7,gd.r);
      vec2 fp=vec2(s.x+s.y*.3,s.y*1.9-s.x*.2)/95.; fp+=ns(fp*.7+uA.x*.03)*.9; float fg=ns(fp+vec2(uA.x*.07,uA.x*.02))*.52+ns(fp*2.3-vec2(uA.x*.09,-uA.x*.04))*.3+ns(fp*5.1+uA.x*.11)*.18; fg=smoothstep(.25,.85,fg)*(.18+.82*outd);
      col+=fg*(vec3(.40,.46,.62)*(.10+.10*rev)*(1.-m)+L.rgb*.75);                                    // 霧：會被燈和手電筒照亮
      vec2 dp=s+vec2(sin(uA.x*.5+s.y*.04)*5.,-uA.x*4.); vec2 dc=floor(dp/11.); float dh=h1(dc); vec2 df=fract(dp/11.)-vec2(.2+.6*h1(dc+3.),.2+.6*h1(dc+7.));
      col+=step(.72,dh)*smoothstep(.075,.02,length(df))*(.5+.5*sin(uA.x*1.6+dh*40.))*L.rgb*2.6;         // 光束裡的灰塵
      if(uB.z>.5){ float r=rain(s,1.,7.5,1.)*.30+rain(s*1.0+31.,1.7,6.2,5.)*.17; col+=r*(vec3(.50,.56,.68)*(.35+.65*rev)+L.rgb*3.)*uB.z; }
      vec4 ov=texture(uOver,uv); col=col*(1.-ov.a)+ov.rgb;
      if(uA.z>.5) col=mix(col,vec3(.78,.82,1.),(uA.z-.5)*.5);
      float vd=length((vP-uView.xy*.5)/uView.y), v=smoothstep(.3,.9,vd); float pulse=.6+uB.x*.2*(1.+sin(uB.w*8.))*.5;
      col=uB.y>.5?mix(col,vec3(0.),v*.92):mix(col,vec3(.59*uB.x,0.,0.),v*pulse);
      float gr=h1(floor(vP*1.5)+fract(floor(uA.x*24.)*.137)*91.)-.5; col+=gr*(.035+.05*uB.x)*(.35+col);
      col+=(h1(gl_FragCoord.xy+fract(uA.x)*61.)-.5)/255.;                                              // 消除漸層色階
      o=vec4(clamp(col,0.,1.),1.);}`;

  function size() {
    if (vw !== VW || vh !== VH) {
      vw = VW; vh = VH; wC.width = vw; wC.height = vh; oC.width = vw * OS; oC.height = vh * OS; mC.width = vw >> 1; mC.height = vh >> 1;
      wctx.imageSmoothingEnabled = false; octx.imageSmoothingEnabled = false;
      sW.resize(wC.width, wC.height); sO.resize(oC.width, oC.height); sM.resize(mC.width, mC.height); rt.resize(vw, vh);
    }
    const d = Math.min(2, devicePixelRatio || 1), cw = $('#wrap').clientWidth || vw, q = Math.min(1, 1920 / (cw * d)), w = Math.round(cw * d * q), h = Math.round(w * vh / vw);
    if (w !== ow || h !== oh) { ow = w; oh = h; R.resize(w, h); cMesh.scale.set(w / vw, h / vh); quad.data = new Float32Array([0, 0, vw, 0, vw, vh, 0, 0, vw, vh, 0, vh]); quad.update(); }
  }
  let quad;
  function vtx(x, y, cx, cy, r, kind, cr, cg, cb, dx, dy) {
    if ((n + 1) * F > buf.length) { const b = new Float32Array(buf.length * 2); b.set(buf); buf = b; }
    const i = n++ * F; buf[i] = x; buf[i + 1] = y; buf[i + 2] = cx; buf[i + 3] = cy; buf[i + 4] = r; buf[i + 5] = kind; buf[i + 6] = cr; buf[i + 7] = cg; buf[i + 8] = cb; buf[i + 9] = dx; buf[i + 10] = dy;
  }
  /* 多邊形三角化：不能用扇形，光源中心比投射原點高，扇形會自我重疊而出現亮條 */
  const triC = new WeakMap();
  function fan(poly, cx, cy, ...a) {
    const src = poly.src; let ix = src && triC.get(src);
    if (!ix) { ix = PIXI.earcut(poly.flatMap(p => [p[0], p[1]]), null, 2); if (src) triC.set(src, ix); }
    for (const i of ix) vtx(poly[i][0], poly[i][1], cx, cy, ...a);
  }
  const box = (x, y, r) => [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
  const cols = new Map(), rgb = c => { let v = cols.get(c); if (!v) cols.set(c, v = c.split(',').map(x => x / 255)); return v; };
  const hits = new Map(); let hitS = -1;   // 比原版投射得更遠，光池邊緣才不會被切平
  function lampPoly(l, sy) { if (hitS !== G.scene) { hits.clear(); hitS = G.scene; } let h = hits.get(l); if (!h) hits.set(l, h = ltCastWorld(l.x, l.y, l.r * 2.1 + .5, 96)); const p = ltPoly(h, sy, isInside(l.x, l.y) ? 0 : WALLH * .9); p.src = h; return p; }
  function lights() {
    n = 0;
    for (const l of LIGHTS) {
      const o = OBJAT[Math.floor(l.x) + ',' + Math.floor(l.y)]; if (o && o.t === 'lamp' && o.on === false) continue;
      const [sx, sy] = iso(l.x, l.y), r = l.r * 22; if (sx < -r || sx > vw + r || sy < -r || sy > vh + r) continue;
      const fl = 1 + .05 * Math.sin(time * 9 + l.x * 5) * Math.sin(time * 2.3 + l.y), [a, b, c] = rgb(l.c);
      fan(LT.on ? lampPoly(l, sy) : box(sx, sy - 4, r), sx, sy - 4, r, 0, a * fl, b * fl, c * fl, 0, 0);
    }
    if (!P.hidden) {
      const [x, y] = iso(P.x, P.y); fan(box(x, y - 18, 64), x, y - 18, 64, 2, 0, 0, 0, 0, 0);
      const bad = (G.fear || 0) > 75 && Math.random() < .08;                                              // 手電筒接觸不良
      if (P.light && !bad) { const [fx, fy] = SCR[P.dir], a = Math.atan2(fy * .55, fx); fan(LT.on ? ltGetPoly('P') : box(x, y - 14, 200), x, y - 14, 200, 1, 1, .88, .66, Math.cos(a), Math.sin(a)); }
    }
    if (!n) vtx(0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0), vtx(0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0), vtx(0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0);
    lBuf.data = buf.subarray(0, n * F); lBuf.update();
  }
  let gridT = 0;
  function gridUp() {   // 哪些格子是室內（霧、雨用）；換場景馬上更新，平常每秒檢查一次
    if (scene === G.scene && time - gridT < 1) return; scene = G.scene; gridT = time; let ch = false;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = isInside(x, y) || at(x, y) === '#' ? 255 : 0, i = (y * W + x) * 4; if (grid[i] !== v) { grid[i] = v; ch = true; } grid[i + 3] = 255; }
    if (ch) sG.update();
  }
  // game.js render()：物件畫完、要開始畫暗幕時呼叫 → 後面的東西改畫到疊加層
  GFX.over = () => { octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, oC.width, oC.height); octx.setTransform(OS, 0, 0, OS, 0, 0); octx.globalAlpha = 1; octx.globalCompositeOperation = 'source-over'; ctx = octx; };
  function frame() {
    const t = performance.now(), dt = Math.min(.1, (t - lastT) / 1000); lastT = t; time = (time + dt) % 3600;
    lights(); gridUp();
    mctx.clearRect(0, 0, mC.width, mC.height); mctx.drawImage(maskC, -Math.round(camX) / 2, -Math.round(camY) / 2, FW / 2, FH / 2);
    sW.update(); sO.update(); sM.update();
    const u = U.uniforms, dg = G.danger || 0, fear = Math.max(0, ((G.fear || 0) / 100 - .5) * 2);
    u.uView.set([vw, vh, ow, oh]); u.uCam.set([Math.round(camX), Math.round(camY), ORX, ORY]);
    u.uA.set([time, DARK, G.flash, LT.post ? Math.min(1, Math.max(dg > .35 ? (dg - .35) / .65 : 0, shake / 5, fear * .7)) : 0]);
    u.uB.set([dg, P.hidden ? 1 : 0, !isInside(P.x, P.y) && RAIN.length ? 1 : 0, G.t]); U.update();
    R.render({ container: lStage, target: rt, clear: true, clearColor: [0, 0, 0, 0] });
    R.render({ container: cStage, clear: true });
  }
  const _r = render;
  render = function () {
    if (!GFX.on) return _r();
    size(); ctx = wctx; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    try { _r(); frame(); dead = 0; guard(); } catch (e) { console.error('GPU 光影', e); if (++dead > 5) stop(); } finally { ctx = ctx0; }
  };
  const ctx0 = ctx;
  /* 保險：前幾格有 WebGL 錯誤（著色器在這台裝置不能用）→ 退回；連續約 5 秒低於 25fps → 這次遊玩改用原畫法 */
  let gN = 0, slow = 0, slowT = 0, gT = 0;
  function guard() {
    if (gN < 4) { gN++; if (R.gl.getError()) { console.warn('GPU 光影在這台裝置無法使用，改用原畫法'); stop(); } return; }
    const t = performance.now(), d = t - gT; gT = t; if (d > 250) { slow = slowT = 0; return; }
    slow++; slowT += d; if (slowT > 5000) { if (slowT / slow > 40 && !TEST) { console.warn('GPU 光影太慢，改用原畫法'); stop(); } slow = slowT = 0; }
  }
  let stopped = false; function stop() { stopped = true; off(); }
  function off() { GFX.on = false; if (view) view.style.display = 'none'; cvs.style.display = ''; if (typeof cineEl === 'object') cineEl.c = cvs; }
  (async () => {
    R = new PIXI.WebGLRenderer(); await R.init({ width: 640, height: 360, antialias: false, backgroundAlpha: 1, backgroundColor: 0, powerPreference: 'high-performance', preference: 'webgl' });
    const cs = (c, m) => new PIXI.CanvasSource({ resource: c, scaleMode: m, autoDensity: false }); wC.width = oC.width = mC.width = 2; wC.height = oC.height = mC.height = 2;
    sW = cs(wC, 'linear'); sO = cs(oC, 'linear'); sM = cs(mC, 'linear');
    sG = new PIXI.BufferImageSource({ resource: grid, width: W, height: H, scaleMode: 'linear', alphaMode: 'no-premultiply-alpha' });
    rt = PIXI.RenderTexture.create({ width: 640, height: 360, resolution: 1, scaleMode: 'linear' });
    lBuf = new PIXI.Buffer({ data: new Float32Array(F * 3), usage: PIXI.BufferUsage.VERTEX | PIXI.BufferUsage.COPY_DST });
    const at_ = (offset, format) => ({ buffer: lBuf, format, stride: F * 4, offset });
    lMesh = new PIXI.Mesh({ geometry: new PIXI.Geometry({ attributes: { aPosition: at_(0, 'float32x2'), aL: at_(8, 'float32x4'), aCol: at_(24, 'float32x3'), aDir: at_(36, 'float32x2') } }), shader: PIXI.Shader.from({ gl: { vertex: L_V, fragment: L_F } }) }); lMesh.blendMode = 'add';
    quad = new PIXI.Buffer({ data: new Float32Array(12), usage: PIXI.BufferUsage.VERTEX | PIXI.BufferUsage.COPY_DST });
    const v4 = () => ({ value: new Float32Array(4), type: 'vec4<f32>' });
    U = new PIXI.UniformGroup({ uView: v4(), uCam: v4(), uA: v4(), uB: v4(), uN: { value: new Float32Array([W, H]), type: 'vec2<f32>' } });
    cMesh = new PIXI.Mesh({ geometry: new PIXI.Geometry({ attributes: { aPosition: { buffer: quad, format: 'float32x2', stride: 8, offset: 0 } } }), shader: PIXI.Shader.from({ gl: { vertex: C_V, fragment: C_F }, resources: { U, uWorld: sW, uOver: sO, uMask: sM, uLight: rt.source, uGrid: sG } }) });
    lStage = new PIXI.Container(); lStage.addChild(lMesh); cStage = new PIXI.Container(); cStage.addChild(cMesh);
    view = R.canvas; view.id = 'cg'; view.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;will-change:transform;transform-origin:0 0';
    cvs.insertAdjacentElement('afterend', view); cvs.style.display = 'none'; if (typeof cineEl === 'object') cineEl.c = view;
    view.addEventListener('webglcontextlost', off); view.addEventListener('webglcontextrestored', () => { if (stopped) return; GFX.on = true; cvs.style.display = 'none'; view.style.display = 'block'; if (typeof cineEl === 'object') cineEl.c = view; });
    GFX.on = true; GFX.info = () => ({ out: ow + 'x' + oh, verts: n });
  })().catch(e => { console.error('GPU 光影初始化失敗，使用原畫法', e); off(); });
})();
