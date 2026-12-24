/* ============ 烟花秀：真正拖着光尾的火花，按浏阳的编排放 ============ */
// 每朵花 N 颗火星，每颗是一条朝着镜头的光带。位置全在显卡里按时间算，几十朵一起放也不卡
const SHOW = { pool: [], geo: {}, last: 0 }, K_ = { peony: 0, willow: 1, ring: 2, heart: 3, thousand: 4, palm: 5, strobe: 6, flake: 7, sweepL: 8, sweepR: 9, open: 10, fans: 11, fountain: 12 };
const SHELL_V = `attribute vec4 aR;attribute float aS;uniform float uT,uKd,uRa,uW,uPx;uniform vec3 uO,uC1,uC2;varying vec3 vC;varying vec2 vU;varying float vG,vId;
vec3 dir,org;float ra,dr,gr;
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
vec3 P(float t){float s=max(t,0.),e=1.-exp(-dr*s);vec3 p=org+dir*ra*e;p.y-=gr*(s-e/dr);return p;}
vec3 hue(float x){return .55+.5*cos(6.2832*(x+vec3(0.,.33,.67)));}
void main(){float k=aR.x,T=uT,tl=.8,L=3.3,w=.13,hot=1.,on=1.;vec3 c1=uC1,c2=uC2;vG=0.;vId=aR.w*37.;
 dir=normalize(position)*(.93+.14*aR.y);org=uO;ra=uRa;dr=1.75;gr=2.6;vec3 p,q;
 if(uKd<7.5&&uT<0.){on=step(aR.w,.0001);float a=clamp(1.+(uT-k*.3)/1.05,0.,1.);float e=1.-pow(1.-a,2.1),e2=1.-pow(1.-min(a+.03,1.),2.1);vec3 g=vec3(uO.x*.96,4.,uO.z);p=mix(g,uO,e);q=mix(g,uO,e2)+vec3(0.,.02,0.);p.x+=sin(a*26.)*.16*(1.-a);c1=c2=vec3(1.,.78,.45);w=.1;L=99.;vG=.6;T=.5;}
 else{
 if(uKd<.5){if(aR.y<.24){dir*=.42;c1=c2;}}
 else if(uKd<1.5){dir=normalize(position+vec3(0.,.3,0.))*(.8+.28*aR.y);tl=2.2;L=6.8;dr=1.1;gr=4.9;w=.115;vG=1.;}
 else if(uKd<2.5){float a=aR.w*6.2832;if(aR.y>.42){vec3 r=vec3(cos(a),sin(a)*.3,sin(a)*.8);r.xy=mat2(.93,.36,-.36,.93)*r.xy;dir=r*1.12;c1=c2;}else dir*=.5;}
 else if(uKd<3.5){float a=aR.w*6.2832,s=sin(a);dir=vec3(s*s*s,(13.*cos(a)-5.*cos(2.*a)-2.*cos(3.*a)-cos(4.*a))/16.+.1,0.)*(aR.y<.2?.35+.5*aR.z:.97+.05*aR.z);tl=.36;gr=1.2;w=.17;L=3.9;}
 else if(uKd<4.5){float j=floor(aR.z*17.),y=1.-2.*(j+.5)/17.,a=j*2.39996;vec3 cd=vec3(cos(a)*sqrt(1.-y*y),y*.8,sin(a)*sqrt(1.-y*y));org+=cd*ra*(.55+.4*h1(j+3.));T=uT-.35-h1(j)*.85;ra*=.33;L=2.1;tl=.5;dr=2.2;w=.11;c1=mix(uC1,hue(j*.618),.8);c2=mix(c1,vec3(1.,.9,.7),.5);hot=1.15;}
 else if(uKd<5.5){float j=floor(aR.z*15.),y=.95-1.25*(j+.5)/15.,a=j*2.39996+1.;dir=normalize(vec3(cos(a)*sqrt(1.-y*y),y+.12,sin(a)*sqrt(1.-y*y))+(position)*.05)*(.72+.36*aR.y);tl=1.4;L=4.1;dr=1.3;gr=4.2;w=.22;vG=.7;}
 else if(uKd<6.5){tl=.18;L=4.8;dr=2.2;gr=1.5;vG=2.;w=.13;}
 else if(uKd<7.5){float a=floor(aR.w*6.)*1.0472,f=fract(aR.w*6.);vec2 v=vec2(0.,f/.4);if(f>.4){float m=f>.7?.42:.7,g=fract((f-.4)/.3),sd=aR.z>.5?1.:-1.;v=vec2(sd*g*.27,m+g*.2);}float C=cos(a),D=sin(a);dir=vec3(C*v.x-D*v.y,D*v.x+C*v.y,0.)*1.02;tl=.16;gr=1.3;w=.14;L=3.8;}
 else{float i=aR.w,s=i-.5,a=s*1.15,d=uKd<8.5?i*1.5:uKd<9.5?(1.-i)*1.5:uKd<10.5?abs(s)*2.4:floor(i*7.)*.0+aR.y*.12;org=uO+vec3(s*uW,0.,aR.z*4.);T=uT-d;tl=1.;L=2.5;dr=1.1;gr=9.;w=.19;vG=.55;ra=uRa*(.86+.28*aR.z);
  if(uKd>10.5){float n=floor(i*7.),f=fract(i*7.)-.5;org=uO+vec3((n/6.-.5)*uW,0.,0.);a=f*1.5;ra=uRa*(1.-.3*abs(f));}
  if(uKd>11.5){float n=floor(i*11.);org=uO+vec3((n/10.-.5)*uW,0.,0.);a=(aR.y-.5)*.5;ra=uRa*(.6+.5*aR.z);float per=1.5;T=mod(uT+h1(i*91.)*per,per);on=step(T,uT)*step(uT-T,uW>0.?6.4:6.4);tl=.42;L=1.5;gr=13.;w=.13;vG=1.;}
  dir=vec3(sin(a),cos(a),(aR.z-.5)*.1);c1=mix(uC1,uC2,uKd>10.5?aR.z:abs(s)*2.);c2=c1;}
 float t=T-k*min(tl,max(T,0.));on*=step(0.,T);p=P(t);q=P(t+.04);}
 vec4 A=viewMatrix*vec4(p,1.),B=viewMatrix*vec4(q,1.);vec2 d=B.xy/-B.z-A.xy/-A.z;float l=length(d);d=l>1e-6?d/l:vec2(0.,1.);
 float W=w*(.72+.018*uRa)*(1.+1.5*exp(-k*9.))*mix(1.,.45,k),px=W*uPx/-A.z,fd=min(px/1.15,1.);W=max(px,1.15)*-A.z/uPx;A.xy+=vec2(-d.y,d.x)*aS*W+d*step(k,.001)*W*1.2;gl_Position=projectionMatrix*A;
 float lf=1.-smoothstep(L*.42,L*(.8+.2*aR.z),T);vec3 c=mix(vec3(1.,.95,.82)*1.5,mix(c1,c2,smoothstep(.75,1.7,T)),smoothstep(0.,.3,T));
 vC=c*hot*1.9*on*lf*fd*(1.+1.4*exp(-T*7.));vU=vec2(aS,k);}`;
const SHELL_F = `uniform float uTime;varying vec3 vC;varying vec2 vU;varying float vG,vId;float h1(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){float a=1.-abs(vU.x),b=pow(1.-vU.y,1.1);a*=a*(1.6-.6*a)*1.5;float g=1.;if(vG>1.5)g=.12+2.2*step(.72,h1(floor(uTime*13.+vId*7.)+floor(vId*50.)));else if(vG>.01)g=mix(1.,.28+1.7*step(.5,h1(floor(vU.y*30.)+floor(uTime*15.)*3.+floor(vId*50.))),vG*smoothstep(.04,.25,vU.y));gl_FragColor=vec4(vC*a*b*g,1.);}`;
function shellGeo(n, sg) { // n 颗火星，每颗 sg 段
  const P = [], R = [], Sd = [], ix = [], ord = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[ord[i], ord[j]] = [ord[j], ord[i]]; }
  ord.forEach((i, m) => { const y = 1 - 2 * (i + .5) / n, s = Math.sqrt(1 - y * y), a = i * 2.39996, r = Math.random(), q = Math.random(); for (let k = 0; k <= sg; k++) { const t = Math.pow(k / sg, 1.25); for (const e of [-1, 1]) { P.push(Math.cos(a) * s, y, Math.sin(a) * s); R.push(t, r, q, i / n); Sd.push(e); } if (k < sg) { const o = m * (sg + 1) * 2 + k * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } });
  const g = geoFrom({ position: [new Float32Array(P), 3], aR: [new Float32Array(R), 4], aS: [new Float32Array(Sd), 1] }); g.setIndex(ix); return g;
}
function buildShow(par) {
  const few = isMobile || level > 1, n = few ? 130 : 250, geo = shellGeo(n, few ? 7 : 10), glowT = canvasTex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.25, "rgba(255,255,255,.42)"); r.addColorStop(.6, "rgba(255,255,255,.1)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: SHELL_V, fragmentShader: SHELL_F });
  for (let i = 0; i < (few ? 40 : 60); i++) { const m = mat.clone(), U = m.uniforms = { uT: u(-1), uKd: u(0), uRa: u(12), uW: u(90), uO: u(V3()), uC1: u(COL(0)), uC2: u(COL(0)), uPx: S.uPx, uTime: S.uTime }, o = new THREE.Mesh(geo, m), g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); o.frustumCulled = g.frustumCulled = false; o.visible = g.visible = false; o.renderOrder = 6; g.renderOrder = 5; par.add(o, g); SHOW.pool.push({ o, g, U, t0: -99, end: -99 }); }
}
const LIFE = [3.4, 7, 3.4, 4, 3.4, 4.2, 5, 4, 4.1, 4.1, 3.9, 2.8, 8];
function shell(x, y, z, ra, kind, c1, c2, w = 90) { // 花炮：先拖着尾巴升空 1.05 秒，再炸开；扇形、喷泉直接从地面打起来
  const k = K_[kind], b = SHOW.pool.reduce((a, q) => q.end < a.end ? q : a), air = k < 8, T = air ? 1.05 : 0; b.t0 = time + T; b.end = b.t0 + LIFE[k]; const U = b.U; U.uKd.value = k; U.uRa.value = ra; U.uW.value = w; U.uO.value.set(x, y, z); U.uC1.value.set(c1); U.uC2.value.set(c2); U.uT.value = -T; b.o.visible = true; b.air = air; b.g.visible = false; b.g.position.set(x, y, z); b.g.material.color.set(c1); b.ra = ra;
  after(T, () => { if (!FIN.g.visible) return; if (air) { S.uFlashP.value.set(x * .35, 17, 6); S.uFlashC.value.lerp(COL(c1).multiplyScalar(Math.min(2.4, 1 + ra * .05)), .6); shake = Math.max(shake, Math.min(.16, ra * .005)); } AudioEngine.bang(air ? Math.min(1, ra / 24) : .25, kind === "strobe" || kind === "willow" || kind === "thousand", x / 70); });
}
function stepShow() { SHOW.pool.forEach(b => { if (!b.o.visible) return; const t = time - b.t0; b.U.uT.value = t; if (time > b.end) { b.o.visible = b.g.visible = false; return; } const a = b.air && t > 0 ? Math.exp(-t * 3.4) * .5 + Math.exp(-t * .8) * .035 : 0; b.g.visible = a > .012; if (b.g.visible) { b.g.material.opacity = a; b.g.scale.setScalar(b.ra * (1.5 + Math.min(t, 1.2) * 1.1)); } }); }
/* 编排 */
const PALS = [[0xff4f7a, 0xffd9a0], [0x4fb4ff, 0xffffff], [0xa070ff, 0xff8ad8], [0xffb030, 0xff5a4a], [0x3fe0a8, 0xbff0ff], [0xff6ac0, 0x8ad0ff], [0xffd860, 0xffffff]], GOLDS = [0xffb648, 0xffd890];
function choreograph(wide, tN, tE0) { // tN：开始写名字的时刻；tE0：最后一轮的时刻
  const X = wide ? 1 : .4, YY = wide ? 0 : 12, at = (t, f) => after(t, f), R = wide ? 1 : .8; let pi = 0; const pal = () => PALS[pi++ % PALS.length], one = (t, x, y, ra, k, c = pal(), z = -50) => at(t, () => shell(x * X, 34 + (y - 34) * 1.32 + YY, z, ra * R * 1.32, k, c[0], c[1])), two = (t, x, y, ra, k, c = pal()) => { one(t, -x, y, ra, k, c); one(t, x, y, ra, k, c); }, fan = (t, k, c, ra = 30, w = 120) => at(t, () => shell(0, k === "fountain" ? 9 : 6, -47, ra * 1.35, k, c[0], c[1], w * X));
  // 第一幕 · 万箭齐发
  one(6.9, 0, 48, 19, "heart", [0xff4a80, 0xffb0c8], -45);
  fan(9, "sweepL", [0xffc050, 0xff5a7a]); fan(10.2, "sweepR", [0x6ac0ff, 0xb070ff]); fan(11.6, "open", [0xffd880, 0xff7ab0], 36); fan(12, "fans", GOLDS, 26, 104);
  two(10.6, 44, 36, 11, "peony"); two(11.3, 24, 44, 12, "peony"); one(12, 0, 54, 17, "strobe", [0xfff2d0, 0xffffff]);
  // 第二幕 · 百花齐放
  two(13.2, 52, 40, 13, "ring"); two(13.9, 18, 50, 14, "peony"); one(14.5, 0, 38, 13, "ring"); two(15, 38, 52, 14, "palm", [0xffc860, 0xffe0a0]); fan(15.4, "fans", [0xff6a9a, 0xffd890], 24, 110);
  two(15.9, 58, 34, 11, "peony"); one(16.2, 0, 52, 21, "thousand", [0xff9ac0, 0xffffff]); two(17, 40, 46, 13, "flake", [0x9adcff, 0xffffff]); two(17.7, 20, 36, 11, "peony"); two(18.2, 56, 50, 15, "thousand"); one(18.6, 0, 50, 16, "flake", [0xbfe8ff, 0xffffff]); fan(18.9, "open", [0x7ad0ff, 0xff8ad0], 32);
  two(12.6, 60, 28, 9, "peony"); two(14.6, 58, 48, 13, "peony"); two(16.8, 14, 34, 9, "ring"); two(17.4, 62, 30, 10, "strobe", [0xfff2d0, 0xffffff]); two(18.7, 28, 58, 13, "peony");
  // 第三幕 · 写她的名字：两侧喷泉托着，名字周围留干净
  const N = tE0 - tN; fan(tN + .2, "fountain", GOLDS, 24, 124); two(tN + 3.4, 62, 32, 10, "heart", [0xff4a80, 0xffb0d0]); two(tN + 5, 63, 26, 8, "peony"); fan(tN + 7, "fountain", [0xff8ab8, 0xffd890], 23, 124);
  for (let i = 0; tN + 8.6 + i * .8 < tE0 - .8; i++) two(tN + 8.6 + i * .8, 54 + (i % 2) * 9, 24 + (i % 3) * 5, 9, ["peony", "ring", "strobe"][i % 3]);
  // 第四幕 · 满天齐放，最后金色垂柳铺满整片天
  const e = tE0; fan(e, "sweepL", [0xff5a8a, 0xffd070], 34); fan(e + .5, "sweepR", [0x5ab8ff, 0xc080ff], 34); fan(e + 2, "fans", GOLDS, 30, 116); fan(e + 3.4, "open", [0xffe0a0, 0xff80b0], 38); fan(e + 4.5, "fans", [0xffc860, 0xff7ab0], 32, 116);
  const seq = ["peony", "ring", "peony", "palm", "thousand", "peony", "strobe", "heart"]; for (let i = 0; i < 34; i++) { const x = ((i * 7 % 13) / 12 - .5) * 2, y = 34 + (i * 5 % 9) * 2.9; one(e + .3 + i * .155, x * 62, y, 10.5 + (i * 3 % 5) * 1.7, seq[i % 8], seq[i % 8] === "palm" ? GOLDS : seq[i % 8] === "heart" ? [0xff4a80, 0xffc0d8] : pal(), -56 + (i % 4) * 4); }
  [[0, 56, 31], [-34, 50, 27], [34, 50, 27], [-66, 44, 24], [66, 44, 24]].forEach(([x, y, r], i) => one(e + 5.9 + [0, .22, .22, .5, .5][i], x, y, r, "willow", GOLDS, -52)); two(e + 7.6, 18, 60, 23, "willow", GOLDS); one(e + 7.9, 0, 46, 15, "heart", [0xff4a80, 0xffb8d0], -44);
}
