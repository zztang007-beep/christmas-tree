/* ============ 开场：一颗心、一片星河、长成一棵树，再把小镇点亮 ============ */
const INTRO = { on: true, solo: false, fast: false, bloom: .0, rise: 0, s: 0, out: 0, open: 0, heart: 0, t: -1, px: 0, py: 0 };
const IU = { uSpin: u(0), uBloom: u(0), uRise: u(0), uOut: u(0), uTr: u(0), uHt: u(0), uHa: u(0), uAll: u(0) };
const starAt = s => { const a = Math.min(1, s / .14), b = Math.max(0, (s - .14) / .86), r = 5.4 * a * a * (3 - 2 * a) * Math.pow(1 - b, .85), g = s * TAU * 3.25; return V3(Math.sin(g) * r, .4 + .5 * a + b * (TREE_H - .15), Math.cos(g) * r); };
function buildIntro() {
  const N = isMobile ? 13000 : 24000, P = [], T = [], R = [], C = [], Q = [], mix = (a, b, t) => COL(a).lerp(COL(b), t);
  // 位置记成 [半径, 角度, 高度]；T 是长成树以后的 [半径, 多转的角度, 高度]
  const put = (r, a, y, c, size, type, kind, tr) => { P.push(r, a, y); T.push(...tr); R.push(Math.random(), Math.random(), Math.random()); C.push(c.r, c.g, c.b); Q.push(size, type, kind); };
  const leaf = a => { const h = 1 - Math.sqrt(Math.random()), y = .5 + h * TREE_H * .97, d = Math.pow(Math.random(), .35); return [treeR(h) * d * 1.02, TAU * (.8 + Math.random() * .5), y]; };
  const wreath = a => { const h = Math.random(), want = h * TAU * 5.5; return [treeR(h) * 1.06 + .1, ((want - a) % TAU + TAU) % TAU + TAU, .6 + h * TREE_H * .94]; };
  const nF = N * .2 | 0, nA = N * .56 | 0, nO = 900, nG = N * .16 | 0;
  for (let i = 0; i < nF; i++) { // 雪花：六根主枝，带小杈
    const b = i % 6, tw = Math.random() < .55, t = tw ? pick([.34, .48, .62, .76]) : 0, L = 7.2; let r, off = 0;
    if (tw) { const k = Math.random(), len = (.95 - t) * 3.4; r = t * L + k * len * .62; off = k * len * .78 * (i % 4 < 2 ? 1 : -1); } else r = 2.9 + Math.random() * (L - 2.9);
    const x = off + rnd(-.035, .035), rr = Math.hypot(r, x), a = b * TAU / 6 + Math.atan2(x, r) + rr * .035; put(rr, a, rnd(-.04, .04), mix(0xffd98c, 0xfff6e0, Math.random()), rnd(.08, .16), 0, 1, wreath(a));
  }
  for (let i = 0; i < nA; i++) { // 星河旋臂
    const arm = i % 3, q = Math.pow(Math.random(), .8), r = 2.2 + q * 11, sp = (.2 + q * .55) * (Math.random() + Math.random() + Math.random() - 1.5), a = arm * TAU / 3 + Math.log(r) * 2.1 + sp * .8, c = arm === 0 ? mix(0x4aa8ff, 0xbfe8ff, Math.random()) : arm === 1 ? mix(0xff6fae, 0xffd0e6, Math.random()) : mix(0x8a6cff, 0xd8ccff, Math.random());
    put(r, a, rnd(-.28, .28) * (1 - q * .5), Math.random() < .08 ? COL(0xfff2d0) : c, Math.random() < .03 ? rnd(.28, .5) : rnd(.06, .17), Math.random() < .025 ? 1 : 0, 1, leaf(a));
  }
  for (let i = 0; i < 260; i++) { const a = rnd(TAU), r = 3 + Math.random() * 8, h = Math.random() * .92; put(r, a, 0, COL(pick([0xff4a6a, 0xffc24a, 0xff8ac0, 0x8ad4ff, 0xffffff])), rnd(.36, .62), i % 5 ? 0 : 1, 1, [treeR(h) * 1.08, TAU * rnd(.8, 1.3), .6 + h * TREE_H * .94]); }
  for (let i = 0; i < nO; i++) { const k = i % 3, r = [8.6, 10.6, 12.8][k], a = (i / nO) * TAU * 1.0 + (k * 2.1), big = i % 75 === k; put(r, a, Math.sin(a + k) * .5, COL(0xffe6b8), big ? .62 : .06, big ? 1 : 0, 2, [r, 0, 0]); }
  for (let i = 0; i < nG; i++) { const r = 1 + Math.pow(Math.random(), .7) * 13, a = rnd(TAU); put(r, a, rnd(-.1, .1), mix(0x5aa8ff, 0xe0c4ff, Math.random()), rnd(.04, .1), 0, 2, [r, 0, 0]); }
  for (let i = 0; i < 1500; i++) { const t = i / 1500 * TAU, h = heartPt(t), k = i % 5 ? 2.05 : 2.05 * Math.sqrt(Math.random()), j = i % 5 ? .05 : 0; put(h[0] * k + rnd(-j, j), h[1] * k + rnd(-j, j), 0, mix(0xff5c98, 0xffd2e4, Math.random()), rnd(.07, .15), 0, 3, [0, 0, 0]); }
  for (let i = 0; i < 900; i++) { const q = rnd(-1, 1); put(Math.sqrt(1 - q * q), rnd(TAU), q, mix(0xa8c8ff, 0xffe8d0, Math.random()), Math.random() < .06 ? 1.5 : rnd(.25, .6), Math.random() < .03 ? 1 : 0, 4, [0, 0, 0]); }
  const f = (a, n) => [new Float32Array(a), n], UN = "attribute vec3 aT,aR,aC,aQ;uniform float uSpin,uBloom,uRise,uOut,uAll;";
  const dust = new THREE.Points(geoFrom({ position: f(P, 3), aT: f(T, 3), aR: f(R, 3), aC: f(C, 3), aQ: f(Q, 3) }), ptsMat(UN + `void main(){float kd=aQ.z,h=aT.z/13.,k=0.,al=1.,s=aQ.x;vec3 p;float bl=mix(.42,1.,uBloom);
    if(kd<1.5){float g=clamp((uRise*1.42-h*.86-aR.x*.2)/.36,0.,1.);k=g*g*(3.-2.*g);float a=position.y+uSpin+k*aT.y,r=mix(position.x*bl,aT.x,k)+sin(g*3.14)*1.1*aR.y;p=vec3(sin(a)*r,mix(.2+position.z,aT.z,k),cos(a)*r);al=mix(smoothstep(0.,.25,uBloom*1.25+.32-position.x/14.),1.,k);al*=mix(1.,.8,k);}
    else if(kd<2.5){float a=position.y+uSpin*(position.x>8.4&&position.x<13.?.55:.8),r=position.x*mix(.6,1.,uBloom)*(1.-.32*smoothstep(.2,1.,uRise));p=vec3(sin(a)*r,.1+position.z*(1.-uRise),cos(a)*r);al=(aQ.x<.05||aQ.x>.7)?uBloom*.9:.9;}
    else if(kd<3.5){float b=1.+.09*pow(max(0.,sin(uTime*3.4)),6.)+.05*pow(max(0.,sin(uTime*3.4-.9)),6.);float g=clamp(uRise*3.-aR.x*.5,0.,1.);p=vec3(position.x*b,.3,-position.y*b)*mix(.85,1.,uBloom);p=mix(p,vec3(0.,.3,0.),g*g);p.y+=g*2.;al=(1.-g)*1.2;}
    else{p=cameraPosition+vec3(position.x*sin(position.y),position.z,position.x*cos(position.y))*90.;al=.85;}
    float o=uOut*uOut;if(kd<3.5){p.xz*=1.+o*(1.2+aR.y*2.6);p.y+=o*(aR.z-.25)*9.;}al*=1.-smoothstep(.15,1.,uOut*(.7+aR.x*.6));
    vec4 mv=viewMatrix*vec4(p,1.);float tw=.62+.38*sin(uTime*(1.4+aR.z*3.2)+aR.y*40.);${PS("s", 80)}vCol=vec4(aC*(kd>2.5&&kd<3.5?1.7:2.1),fd*tw*al*uAll);vType=aQ.y;}`, IU));
  // 领路的星星拖着光尾巴
  const M = 900, I = new Float32Array(M * 3), J = new Float32Array(M * 3); for (let i = 0; i < M; i++) { I[i * 3] = i / M; J.set([Math.random() - .5, Math.random() - .5, Math.random() - .5], i * 3); }
  const trail = new THREE.Points(geoFrom({ position: [I, 3], aR: [J, 3] }), ptsMat(`attribute vec3 aR;uniform float uTr,uOut,uAll;void main(){float l=position.x,s=uTr-l*.3;float a=clamp(s/.14,0.,1.),b=max(0.,(s-.14)/.86),r=5.4*a*a*(3.-2.*a)*pow(max(1.-b,0.),.85),g=s*20.4204;vec3 p=vec3(sin(g)*r,.4+.5*a+b*${(TREE_H - .15).toFixed(2)},cos(g)*r)+aR*(.08+l*1.3);p.y-=l*l*.9;vec4 mv=viewMatrix*vec4(p,1.);float z=mix(.34,.05,sqrt(l))*(.7+fract(aR.x*37.)*.8);${PS("z", 60)}vCol=vec4(mix(vec3(1.,.93,.72),vec3(1.,.55,.62),l),fd*step(.004,s)*(1.-l)*1.1*(1.-uOut)*(.6+.4*sin(uTime*9.+aR.y*60.)));vType=fract(aR.z*53.)>.9?1.:0.;}`, IU));
  // 两颗流星一左一右画出一颗大爱心
  const H = 1400, A = new Float32Array(H * 3), B = new Float32Array(H * 3); for (let i = 0; i < H; i++) { const k = (i >> 1) / (H / 2), a = Math.PI * (1 - k) * (i % 2 ? 1 : -1), h = heartPt(a); A.set([h[0], h[1], k], i * 3); B.set([Math.random() - .5, Math.random() - .5, Math.random() - .5], i * 3); }
  const heart = new THREE.Points(geoFrom({ position: [A, 3], aR: [B, 3] }), ptsMat(`attribute vec3 aR;uniform float uHt,uHa;void main(){float d=uHt-position.z,on=step(.0005,d),hd=exp(-d*16.);vec4 mv=viewMatrix*vec4(position.xy*${NARROW ? "6.6" : "8.6"}+vec2(0.,8.6),0.,1.);mv.xyz+=aR*(.1+(1.-uHa)*2.);mv.y-=(1.-uHa)*(.5+aR.y)*2.;float z=.2+.22*fract(aR.x*31.)+hd*.5;${PS("z", 70)}vCol=vec4(mix(vec3(1.,.42,.62),vec3(1.,.94,.8),hd+.25*fract(aR.y*17.)),fd*on*uHa*(1.9+hd*1.6)*(.65+.35*sin(uTime*6.+aR.z*50.)));vType=hd>.6?1.:0.;}`, IU));
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uR: u(-1), uC: { value: new THREE.Vector2(.5, .5) }, uA: u(1), uG: u(0), uTime: S.uTime }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform vec2 uC;uniform float uR,uA,uG,uTime;float hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y);}void main(){vec2 q=(v-uC)*vec2(uA,1.),c=(v-.5)*vec2(uA,1.);float d=length(q),n=vn(c*3.+uTime*.05)*.55+vn(c*7.-uTime*.04)*.3+vn(c*15.+uTime*.03)*.15;vec3 b=mix(vec3(.004,.006,.026),vec3(.03,.035,.12),smoothstep(.95,0.,length(c)));b+=vec3(.34,.12,.46)*pow(max(n-.3,0.),1.6)*smoothstep(1.,.1,length(c));b+=vec3(.05,.09,.2)*uG*exp(-dot(c,c)*7.);
      float e=d-uR+(n-.5)*.05,al=uR<-.5?1.:smoothstep(0.,.12,e),rim=uR<-.5?0.:exp(-abs(e)*20.)+.35*exp(-abs(e+.09)*46.);rim*=smoothstep(1.7,.5,uR);b+=(hs(gl_FragCoord.xy*.01)-.5)*.004;gl_FragColor=vec4(max(b,0.)*al+mix(vec3(1.,.72,.42),vec3(.8,.68,1.),smoothstep(0.,.8,uR))*rim*1.1,al);}` }));
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: topRay.material.map, color: 0xfff0d0, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  const grp = new THREE.Group(), own = new THREE.Scene(); [veil, dust, trail, heart, star].forEach((m, i) => { m.frustumCulled = false; m.material.depthTest = false; m.renderOrder = 900 + i; grp.add(m); }); scene.add(grp); noRefl.push(grp); Object.assign(INTRO, { grp, own, veil, star, dust, trail, heartM: heart });
}
// 只画开场的星星，不画小镇，手机上也轻
function introSolo(on) { if (INTRO.solo === on) return; INTRO.solo = on; (on ? INTRO.own : scene).add(INTRO.grp); composer.passes[0].scene = on ? INTRO.own : scene; warm = 30; frames = slow = 0; }
const ramp = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function stepIntro(dt) {
  if (!INTRO.on) return; const t = INTRO.t < 0 ? -1 : time - INTRO.t; if (t < 0 && tick === 6) introSolo(true);
  IU.uAll.value = ease(IU.uAll.value, 1, 1.2, dt); IU.uSpin.value += dt * (.1 + 1.1 * ramp(.1, 1.4, t) * (1 - ramp(2.4, 4.6, t)) + .22 * ramp(3, 5, t));
  IU.uBloom.value = .5 + .03 * Math.sin(time * 1.1) + .5 * ramp(0, 2.3, t); IU.uRise.value = ramp(2.7, 7.2, t) * .6 + .4 * Math.min(1, Math.max(0, (t - 2.7) / 4.3)); if (t < 0) IU.uRise.value = 0;
  const s = t < 2.5 ? 0 : Math.min(1, ramp(2.5, 7.3, t) * .5 + .5 * Math.min(1, (t - 2.5) / 4.8)); IU.uTr.value = s; INTRO.star.position.copy(starAt(s)); const b = Math.max(0, t - 7.4); IU.uOut.value = Math.min(1, b / 2.1);
  INTRO.star.scale.setScalar((2.6 + Math.sin(time * 3.4) * .3 + 1.6 * ramp(0, 1.2, t) + 5 * ramp(6.9, 7.4, t)) * (1 - ramp(7.5, 8.4, t)) * Math.max(.01, IU.uAll.value) + .001); INTRO.star.material.rotation = time * .25;
  const vu = INTRO.veil.material.uniforms; vu.uA.value = camera.aspect; vu.uG.value = .5 + .5 * ramp(0, 2, t); if (t >= 7.4) { const p = topper.position.clone().project(camera); vu.uC.value.set(p.x * .5 + .5, p.y * .5 + .5); vu.uR.value = -.12 + 2.1 * Math.pow(Math.min(1, b / 2), 1.5); if (b > 2) INTRO.veil.visible = false; }
  IU.uHt.value = 1.02 * ramp(8.5, 10.5, t); IU.uHa.value = 1 - ramp(11.6, 13, t);
  if (t > 13.2) { INTRO.on = false; introSolo(false); scene.remove(INTRO.grp); INTRO.fast = false; [INTRO.dust, INTRO.trail, INTRO.heartM, INTRO.veil].forEach(m => { m.geometry.dispose(); m.material.dispose(); }); }
}
function introCam() { const a = Math.sin(time * .16) * .1 + INTRO.px * .16, e = 1.3 - INTRO.py * .1, d = 27 * fitK * (NARROW ? .94 : 1); const z = NARROW ? .6 : 3; controls.target.set(0, 0, z); camera.position.set(Math.sin(a) * Math.cos(e) * d, Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d + z); camera.lookAt(controls.target); }
addEventListener("pointermove", e => { if (started) return; INTRO.px += ((e.clientX / innerWidth * 2 - 1) - INTRO.px) * .12; INTRO.py += ((e.clientY / innerHeight * 2 - 1) - INTRO.py) * .12; });
function startGift() {
  if (started) return; started = true; $("welcome-overlay").classList.add("gone"); document.body.classList.add("intro"); AudioEngine.start(); AudioEngine.sfx("morph"); setShape("tree", true); casting = "intro"; INTRO.t = time; $("display-message").textContent = ""; const H = HOME();
  fly([[2.3, .12, 1.22, 23, 0, .5, 0, 50], [4.3, .5, .3, 19.5, 0, 3.2, 0, 50, .03], [6.1, .22, .07, 18, 0, 7.4, 0, 48], [7.3, .06, .03, 15.5, 0, 9.6, 0, 46], [9.6, 0, .07, 27, 0, 7.4, 0, 46], [12, -.05, .07, 25.5, 0, 7.1, 0, 46], [13, 0, H[1], H[2], ...H.slice(3)]], () => { document.body.classList.remove("waiting", "intro"); casting = casting === "intro" ? null : casting; enterPlay(); if (noGPU) showToast("浏览器没有开启硬件加速，已切到流畅画质。打开“硬件加速”会好看很多", 7000); });
  [3.2, 4.1, 5, 5.9, 6.7].forEach(k => after(k, () => AudioEngine.sfx("tick"))); after(7.15, () => introSolo(false));
  after(7.4, () => { S.igniting = true; flash(0, 8, 0, 0xffc070, 2.4); whiteFx = .14; shock(.35, 0xffe2a0, 60, 2.6); AudioEngine.sfx("boom"); critters.forEach((m, i) => after(.9 + i * .12, () => m.jump = 1)); burst(topper.position, 160, 9, 1, [0xffd27a, 0xffffff, 0xffb8d2], .5); });
  after(8.5, () => $("intro-title").classList.add("go")); after(9.3, () => document.body.classList.remove("intro")); after(10.7, () => { firework(-.7, .8, "ball"); after(.4, () => firework(.72, .84, "ball")); }); after(12.1, () => $("intro-title").classList.remove("go"));
}
