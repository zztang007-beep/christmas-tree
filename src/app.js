"use strict";
// 必须在页面被改动之前保存一份“出厂”源码，导出时以它为模板
const HOSTED = !!document.querySelector('meta[name="gift-hosted"]'); // 链接版：手势模型从站内加载，下载走平台接口
const SITE = !!document.querySelector('meta[name="gift-site"]'); // 国内托管版：所有资源都在站内，不请求任何外网
let PRISTINE_HTML = "<!DOCTYPE html>\n" + document.documentElement.outerHTML + "\n</html>";
document.body.classList.remove("nojs");
const $ = id => document.getElementById(id);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const TAU = Math.PI * 2;

/* ============ 1. 主题与配置 ============ */
const THEMES = {
  aurora: { label: "极光夜", sub: "绿色的风吹过雪山", c: 0x4af0b0, sw: ["#1a6a72", "#3af0a8"], ui: ["244 250 255", "220 238 250", "255 226 170", "245 200 122", "222 164 74", "196 132 48", "9 18 44"] },
  rose: { label: "玫瑰蓝调", sub: "天空被你染成了粉色", c: 0xff8ad8, sw: ["#4a2a86", "#ff7ac8"], ui: ["255 246 252", "250 226 242", "255 214 226", "255 170 206", "232 112 170", "196 72 138", "28 14 48"] },
  sunset: { label: "落日熔金", sub: "把最后一缕光留给你", c: 0xffa05a, sw: ["#6a2a5c", "#ff8a4a"], ui: ["255 248 240", "255 232 214", "255 216 170", "255 184 116", "240 132 72", "206 92 52", "38 16 40"] },
  snow: { label: "蓝调雪夜", sub: "雪落下来，世界很安静", c: 0x8ac8ff, sw: ["#12306a", "#7ac0ff"], ui: ["246 250 255", "224 236 255", "206 226 255", "152 198 255", "92 150 236", "58 112 206", "10 20 52"] }
};
const DEFAULTS = {
  isExported: false, theme: "aurora", title: "Merry Christmas", recipient: "TO: 特别的你",
  message: "我在雪夜里\n为你点亮了一座小镇\n每一盏灯都是一个愿望\n愿你被温柔地爱着\n圣诞快乐",
  firework: "圣诞快乐", musicName: "", musicData: "", photos: []
};
const config = Object.assign({}, DEFAULTS, window.__GIFT_CONFIG__ || {});
config.photos = (config.photos || []).slice();
if (!THEMES[config.theme]) config.theme = "aurora";
const theme = () => THEMES[config.theme];
const isMobile = Math.min(innerWidth, innerHeight) < 600 || /Android|iPhone|iPad/i.test(navigator.userAgent);

function showToast(msg, ms = 2600) {
  $("toast-text").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => $("toast").classList.remove("show"), ms);
}

/* ============ 2. 文字与界面 ============ */
let shownMessage = null;
function applyTextAndThemeUI() {
  const names = ["--p50", "--p100", "--p200", "--p300", "--p400", "--p500", "--glass"];
  theme().ui.forEach((v, i) => document.documentElement.style.setProperty(names[i], v));
  ["display-title", "mobile-title", "welcome-title"].forEach(id => $(id).textContent = config.title);
  ["display-recipient", "mobile-recipient", "welcome-subtitle"].forEach(id => $(id).textContent = config.recipient);
  if (config.message !== shownMessage) { shownMessage = config.message; messageRun++; $("display-message").textContent = config.message; $("subtitle").classList.remove("show"); }
  const set = (id, v) => { if ($(id).value !== v) $(id).value = v; };
  set("input-title", config.title); set("input-recipient", config.recipient);
  set("input-message", config.message); set("input-firework", config.firework);
  document.querySelectorAll(".theme-btn").forEach(b => b.classList.toggle("on", b.dataset.theme === config.theme));
  $("music-status-badge").textContent = config.musicData ? (config.musicName || "已上传音乐") : "默认：圣诞音乐盒";
  if (config.isExported) $("settings-label").textContent = "编辑";
}

/* ============ 3. 音乐：自定义音频，或内置三首八音盒 ============ */
// [MIDI 音高, 拍数]；chords 为每小节和弦
const C = [60, 64, 67], F = [53, 57, 60], G = [55, 59, 62], A = [57, 61, 64], Dm = [50, 53, 57], Bb = [58, 62, 65];
const JB = [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5]];
const SONGS = [
  { bpm: 176, bar: 3, pickup: 1, chords: [F, Bb, G, C, A, Dm, Bb, F], notes: [[60,1],[65,1],[65,.5],[67,.5],[65,.5],[64,.5],[62,1],[62,1],[62,1],[67,1],[67,.5],[69,.5],[67,.5],[65,.5],[64,1],[60,1],[60,1],[69,1],[69,.5],[70,.5],[69,.5],[67,.5],[65,1],[62,1],[60,.5],[60,.5],[62,1],[67,1],[64,1],[65,3]], up: 12, repeat: 2 },
  { bpm: 190, bar: 4, pickup: 0, chords: [C, C, C, C, F, C, G, G, C, C, C, C, F, C, G, C], notes: [...JB, [76,1],[74,1],[74,1],[76,1],[74,2],[79,2], ...JB, [79,1],[79,1],[77,1],[74,1],[72,4]], up: 0, repeat: 1 },
  { bpm: 108, bar: 3, pickup: 0, chords: [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G, C, C, C, G, C, C],
    notes: [[67,1.5],[69,.5],[67,1],[64,3],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[71,3],[72,2],[72,1],[67,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[69,2],[69,1],[72,1.5],[71,.5],[69,1],[67,1.5],[69,.5],[67,1],[64,3],[74,2],[74,1],[77,1.5],[74,.5],[71,1],[72,3],[76,3],[72,1.5],[67,.5],[64,1],[67,1.5],[65,.5],[62,1],[60,6]], up: 0, repeat: 1 }
];
const AudioEngine = {
  isPlaying: false, el: null, ctx: null, bus: null, timer: 0, song: 0, queue: [], beats: [], nextStart: 0, analyser: null,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = .8; this.master.connect(this.ctx.destination);
      const delay = this.ctx.createDelay(1), fb = this.ctx.createGain(), wet = this.ctx.createGain();
      delay.delayTime.value = .27; fb.gain.value = .32; wet.gain.value = .3;
      this.echo = delay; delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(this.master);
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return true;
  },
  tone(midi, t, vol, dur, out) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    [[1, 1, dur], [2, .32, dur * .6], [4.01, .14, dur * .25]].forEach(([m, v, d]) => {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.frequency.value = f * m;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05);
    });
  },
  sfx(kind) {
    if (!this.isPlaying || !this.ctx) return;
    const t = this.ctx.currentTime + .01, seq = { pop: [84, 91], gift: [79, 84, 88, 91], boom: [48, 72, 79], tick: [84], morph: [72, 76, 79, 84, 88] }[kind];
    seq.forEach((n, i) => this.tone(n, t + i * .06, .07, .5, this.master));
  },
  queueSong(t0) {
    const s = SONGS[this.song++ % SONGS.length], spb = 60 / s.bpm;
    for (let r = 0; r < s.repeat; r++) {
      let t = t0;
      s.notes.forEach(([n, b]) => { this.queue.push([t, n + s.up, .13, 1.5]); t += b * spb; });
      s.chords.forEach((ch, i) => {
        const bt = t0 + (s.pickup + i * s.bar) * spb;
        for (let k = 0; k < s.bar; k++) this.queue.push([bt + k * spb, ch[k % 3] + (k === 3 ? 12 : 0), k ? .035 : .055, 1.1]);
      });
      t0 = t;
    }
    this.queue.sort((a, b) => a[0] - b[0]);
    this.nextStart = t0 + 1.2;
  },
  pump() {
    if (!this.isPlaying || config.musicData) return;
    const now = this.ctx.currentTime;
    if (!this.queue.length && now > this.nextStart - 1) this.queueSong(Math.max(this.nextStart, now + .1));
    while (this.queue.length && this.queue[0][0] < now + .6) {
      const [t, n, v, d] = this.queue.shift();
      if (t < now - .1) continue;
      this.tone(n, t, v, d, this.bus);
      if (v > .1) this.beats.push(t);
    }
    this.timer = setTimeout(() => this.pump(), 180);
  },
  start() {
    this.stop();
    if (!this.ensure()) return;
    this.isPlaying = true;
    this.bus = this.ctx.createGain(); this.bus.connect(this.master); this.bus.connect(this.echo);
    if (config.musicData) {
      this.el = new Audio(config.musicData); this.el.loop = true;
      try {
        const src = this.ctx.createMediaElementSource(this.el);
        this.analyser = this.ctx.createAnalyser(); this.analyser.fftSize = 128;
        src.connect(this.analyser); this.analyser.connect(this.master);
      } catch (e) { this.analyser = null; }
      this.el.play().catch(() => { this.stop(); showToast("请再点一次音乐按钮开始播放"); });
    } else { this.nextStart = this.ctx.currentTime + .3; this.pump(); }
    this.updateUI();
  },
  stop() {
    this.isPlaying = false; clearTimeout(this.timer); this.queue = []; this.beats = []; this.analyser = null;
    if (this.el) { this.el.pause(); this.el = null; }
    if (this.bus) { this.bus.disconnect(); this.bus = null; }
    this.updateUI();
  },
  toggle() { this.isPlaying ? this.stop() : this.start(); },
  // 返回 0~1 的节拍强度，用来让灯光跟着音乐闪
  level(prev, dt) {
    let v = prev * Math.exp(-dt * 5);
    if (this.analyser) {
      const d = this.buf || (this.buf = new Uint8Array(64));
      this.analyser.getByteFrequencyData(d);
      v = Math.max(v, Math.pow((d[1] + d[2] + d[3]) / 765, 2));
    } else if (this.isPlaying && this.ctx) while (this.beats.length && this.beats[0] <= this.ctx.currentTime) { this.beats.shift(); v = 1; }
    return v;
  },
  updateUI() {
    $("music-icon").textContent = this.isPlaying ? "🔊" : "🎵";
    $("music-label").textContent = this.isPlaying ? "暂停" : "音乐";
  }
};

/* ============ 4. 场景：材质与几何工具 ============ */
let scene, camera, renderer, composer, bloomPass, gradePass, controls, time = 0, beat = 0, started = false;
let shape = "tree", gal = 0, wall = 0, noGPU = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), COL = h => new THREE.Color(h);
const NARROW = innerWidth / innerHeight < .85;
const TREE_H = 12.4, ICE_R = 13.6, LMS = 110;
const NTEX = (() => { let sd = 20241225; const d = new Uint8Array(65536 * 4); for (let i = 0; i < d.length; i++) { sd = sd * 16807 % 2147483647; d[i] = sd >> 8 & 255; } return f => { const t = new THREE.DataTexture(d, 256, 256, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = f; t.needsUpdate = true; return t; }; })();
const tN = { value: NTEX(THREE.NearestFilter) }, tL = { value: NTEX(THREE.LinearFilter) };
const HASH = `uniform sampler2D tN;float h(vec2 p){vec4 t=texture2D(tN,(floor(p+.01)+.5)/256.);return t.r*.996+t.g/256.;}`;
const NOISE = HASH + `float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const NOISE1 = HASH + `uniform sampler2D tL;float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tL,(i+f+.5)/256.).r;}`;

const u = v => ({ value: v });
const S = { // 全场共用的光照参数
  uTime: u(0), uBeat: u(0), uWave: u(0), uGal: u(0), uPx: u(500), uGain: u(1), uMap: u(null), uLM: u(null), uSky: u(null), tN, tL,
  uMoonD: u(V3(-.45, .62, .5).normalize()), uMoonC: u(COL(0)), uSkyA: u(COL(0)), uGrdA: u(COL(0)), uFogC: u(COL(0)), uTreeC: u(COL(0xffb866)),
  uFlashP: u(V3(0, 6, 0)), uFlashC: u(COL(0)), uCast: u(0), uLanP: u(V3(0, 0, 0)), uLanK: u(0), uFoot: u(V3(0, 0, 0))
};
const LIGHT = `uniform vec3 uMoonD,uMoonC,uSkyA,uGrdA,uFogC,uTreeC,uFlashP,uFlashC;uniform vec3 uLanP;uniform float uWave,uTime,uBeat,uGal,uCast,uLanK;uniform sampler2D uLM,uSky;
vec3 sky(vec3 d){return texture2D(uSky,vec2(atan(d.z,d.x)/6.28318+.5,clamp(asin(clamp(d.y,0.,1.))/1.5708,.01,.99))).rgb;}
vec3 lit(vec3 alb,vec3 N,vec3 W,float gl){vec3 V=normalize(cameraPosition-W);float d=length(W.xz),on=smoothstep(0.,7.,uWave-d);
 vec3 L=uMoonC*max(dot(N,uMoonD),0.)+mix(uGrdA,uSkyA,N.y*.5+.5);
 L+=texture2D(uLM,W.xz/${LMS}.+.5).rgb*vec3(1.,.74,.5)*on*exp(-max(W.y,0.)*.17)*1.55;
 vec3 T=vec3(0.,4.5,0.)-W;float t=dot(T,T);L+=uTreeC*min(uWave*.2,1.)*(.3+.7*max(dot(N,normalize(T)),0.))*34./(34.+t)*(1.2+uBeat*.35);
 T=uFlashP-W;t=dot(T,T);L+=uFlashC*(.3+.7*max(dot(N,normalize(T)),0.))*160./(160.+t);
 if(uLanK>.01){T=uLanP-W;t=dot(T,T);L+=vec3(1.,.62,.28)*uLanK*(.35+.65*max(dot(N,normalize(T)),0.))*3.2/(1.+t*.55);}
 vec3 R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),4.);
 L*=1.-uGal*.55-uCast*.22;return alb*L+(gl>.01?sky(vec3(R.x,abs(R.y),R.z))*(gl*(.18+f))*(1.-uGal*.5):vec3(0.))+uSkyA*f*.35;}
vec3 fog(vec3 c,vec3 W){float d=length(W-cameraPosition);return mix(c,uFogC,1.-exp(-pow(d*.0068,1.8)));}
`;
const INST = `mat4 M=modelMatrix;
#ifdef USE_INSTANCING
M=M*instanceMatrix;
#endif
`;
// 一个材质画完整座小镇：顶点色 + (自发光, 积雪, 纹理, 光泽)
const townMat = () => new THREE.ShaderMaterial({ uniforms: S, vertexColors: true,
  vertexShader: `attribute vec4 aM;varying vec3 vN,vW,vK;varying vec4 vM;void main(){${INST}vec4 w=M*vec4(position,1.);vW=w.xyz;vN=mat3(M)*normal;vK=color;
#ifdef USE_INSTANCING_COLOR
vK*=instanceColor;
#endif
vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: LIGHT + NOISE1 + `varying vec3 vN,vW,vK;varying vec4 vM;void main(){vec3 N=normalize(vN),a=vK;float q=vW.x+vW.z;
 if(vM.z>.5&&vM.z<1.5){float r=floor(vW.y*2.2);vec2 b=vec2(q*.95+mod(r,2.)*.5,vW.y*2.2);vec2 f=abs(fract(b)-.5);a*=.72+.4*h(floor(b)+7.);a*=1.-.38*max(smoothstep(.4,.5,f.x),smoothstep(.38,.5,f.y));}
 else if(vM.z>1.5&&vM.z<2.5)a*=.72+.34*smoothstep(.0,.16,abs(fract(vW.y*2.6)-.5))+.12*n(vec2(q*3.,vW.y*14.));
 else if(vM.z>2.5&&vM.z<3.5){vec2 b=vec2(q*1.6+mod(floor(vW.y*2.4),2.)*.5,vW.y*2.4);a*=.66+.5*fract(b.y)*(.7+.3*h(floor(b)));}
 float s=vM.y>.01&&N.y>.05&&vM.z<3.5?vM.y*smoothstep(.34,.62,N.y+(n(vW.xz*1.7+vW.y)-.5)*.5):0.;if(vM.z>3.5){float k=n(vec2(q*.16,vW.y*.2))*.6+n(vec2(q*.5+vW.y*.3,vW.y*.55))*.4;s=smoothstep(.42,.86,vM.y+(k-.5)*1.25)*(.62+.38*smoothstep(-.3,.5,dot(N,uMoonD)));a*=.7+.6*k;}a=mix(a,vec3(.82,.88,1.),s);
 vec3 c=lit(a,N,vW,vM.w*(1.-s));
 float oo=smoothstep(0.,7.,uWave-length(vW.xz));if(vM.z>.5&&vM.z<1.5)c+=a*vec3(1.25,.72,.3)*oo*(exp(-max(vW.y-3.,0.)*.13)*1.0+.06)*(.4+.6*max(N.z,0.));if(vM.z<.5&&vM.w>.4)c+=a*vec3(1.,.8,.52)*min(vM.w,1.)*.75*oo;
 if(vM.x>0.){float on=smoothstep(0.,5.,uWave-length(vW.xz));float w=.86+.14*sin(uTime*2.+floor(q*.7)*9.);c=mix(c,vK*vK*vM.x*w*1.9*(1.-uGal*.4),on*.94);}
 gl_FragColor=vec4(fog(c,vW),1.);}` });
let TOWN;
const GEO = { box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 18, 12), sphL: new THREE.SphereGeometry(1, 9, 7), con: new THREE.ConeGeometry(1, 1, 14), con8: new THREE.ConeGeometry(1, 1, 8), pyr: new THREE.ConeGeometry(1, 1, 4), cyl: new THREE.CylinderGeometry(1, 1, 1, 14), cylL: new THREE.CylinderGeometry(1, 1, 1, 6), cylH: new THREE.CylinderGeometry(1, 1, 1, 32) };
GEO.prism = (() => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, 1); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();
const flat = new Map(), flatOf = g => { if (!flat.has(g)) flat.set(g, g.index ? g.toNonIndexed() : g); return flat.get(g); };
const torus = (r, t, a = TAU, s = 48) => new THREE.TorusGeometry(r, t, 6, s, a);
class Kit { // 把很多小零件合并成一个网格
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.st = [new THREE.Matrix4()]; }
  at(x, y, z, ry = 0, s = 1, rx = 0, rz = 0, fn) { this.st.push(this.st[this.st.length - 1].clone().multiply(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s)))); fn(); this.st.pop(); return this; }
  add(geo, hex, x, y, z, sx = 1, sy = sx, sz = sx, o = {}) {
    const g = flatOf(geo), P = g.attributes.position, N = g.attributes.normal, m = this.st[this.st.length - 1].clone().multiply(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V3(sx, sy, sz)));
    const nm = new THREE.Matrix3().getNormalMatrix(m), v = V3(), k = COL(hex);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b); this.m.push(o.e || 0, o.s === undefined ? 0 : o.s, o.t || 0, o.g || 0); }
    return this;
  }
  geo() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f("position", this.p, 3); f("normal", this.n, 3); f("color", this.c, 3); f("aM", this.m, 4); return g; }
  mesh(parent) { const m = new THREE.Mesh(this.geo(), TOWN); (parent || scene).add(m); return m; }
}
const GOLD = 0xe8b862, GO = { g: .55 }, WARM = 0xffc070;

/* ---------- 灯点：全镇的小灯串都在一个点云里 ---------- */
class Lamps {
  constructor() { this.p = []; this.c = []; this.d = []; }
  add(x, y, z, hex, size = .3, tw = 1) { const k = COL(hex); this.p.push(x, y, z); this.c.push(k.r, k.g, k.b); this.d.push(size, rnd(TAU), tw); }
  line(a, b, n, hex, size, sag = 0) { for (let i = 0; i <= n; i++) { const t = i / n; this.add(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t, Array.isArray(hex) ? pick(hex) : hex, size); } }
  ring(x, y, z, r, n, hex, size) { for (let i = 0; i < n; i++) this.add(x + Math.cos(i / n * TAU) * r, y, z + Math.sin(i / n * TAU) * r, Array.isArray(hex) ? pick(hex) : hex, size); }
  mesh(parent) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute("aC", new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute("aD", new THREE.Float32BufferAttribute(this.d, 3));
    const m = new THREE.Points(g, LAMP); m.frustumCulled = false; (parent || scene).add(m); return m;
  }
}
const ATLAS_FRAG = `uniform sampler2D uMap;uniform float uGain;varying vec4 vCol;varying float vType;void main(){vec2 c=vec2(mod(vType,2.),floor(vType*.5));float a=texture2D(uMap,(c+gl_PointCoord)*.5).a;gl_FragColor=vec4(vCol.rgb*(vCol.a*a*uGain),1.);}`;
const ptsMat = (vert, extra) => new THREE.ShaderMaterial({ uniforms: Object.assign({}, S, extra), transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: ATLAS_FRAG,
  vertexShader: "uniform float uTime,uBeat,uWave,uGal,uPx,uCast;varying vec4 vCol;varying float vType;\n" + vert });
const PS = (s, max = 90) => `float sz=${s}*uPx/-mv.z;float fd=min(sz/1.6,1.);gl_PointSize=clamp(sz,1.6,${max}.);gl_Position=projectionMatrix*mv;`;
let LAMP, lampList;
function geoFrom(o) { const g = new THREE.BufferGeometry(); for (const k in o) g.setAttribute(k, new THREE.BufferAttribute(o[k][0], o[k][1])); return g; }
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t; }
function heartPath(g, x, y, s) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU; g.lineTo(x + s * Math.pow(Math.sin(a), 3), y - s / 16 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))); } g.closePath(); }
function flake(g, r, w) { g.lineWidth = w; g.lineCap = "round"; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, r); [.45, .7].forEach((k, j) => { const q = r * (.3 - j * .08); g.moveTo(-q, r * k + q * .9); g.lineTo(0, r * k); g.lineTo(q, r * k + q * .9); }); g.stroke(); g.restore(); } }
// 粒子图集：光点 / 四芒星 / 雪花 / 爱心
function makeAtlas() {
  const t = canvasTex(256, 256, g => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 60); r.addColorStop(0, "#fff"); r.addColorStop(.16, "rgba(255,255,255,.8)"); r.addColorStop(.4, "rgba(255,255,255,.2)"); r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.fillStyle = "#fff"; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? 9 : 56; g.lineTo(192 + Math.cos(a) * q, 64 + Math.sin(a) * q); } g.fill();
    g.strokeStyle = "#fff"; g.save(); g.translate(64, 192); flake(g, 52, 6); g.restore(); heartPath(g, 192, 190, 48); g.fill();
  }); t.flipY = false; return t;
}

/* ---------- 光照贴图：每盏灯在雪地上投下的暖光 ---------- */
const pools = []; const pool = (x, z, r, hex, k = 1) => pools.push([x, z, r, hex, k]);
function bakePools() {
  const t = canvasTex(1024, 1024, (g, w) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, w); g.globalCompositeOperation = "lighter"; const q = w / LMS;
    pools.forEach(([x, z, r, hex, k]) => { const c = COL(hex), X = (x + LMS / 2) * q, Y = (z + LMS / 2) * q, R = r * q, f = a => `rgba(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0},${a * k})`, d = g.createRadialGradient(X, Y, 0, X, Y, R); d.addColorStop(0, f(.75)); d.addColorStop(.25, f(.36)); d.addColorStop(.6, f(.08)); d.addColorStop(1, f(0)); g.fillStyle = d; g.fillRect(X - R, Y - R, R * 2, R * 2); }); });
  t.flipY = false; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; S.uLM.value = t;
}

/* ---------- 天空：极光、漩涡先画进一张全景小图，再贴到天穹 ---------- */
const SKY = { uTop: u(COL(0)), uMid: u(COL(0)), uHor: u(COL(0)), uA1: u(COL(0)), uA2: u(COL(0)), uAur: u(1), uFire: u(0), uVor: u(0), uTime: S.uTime, uFlashC: S.uFlashC, tN, tL };
let skyRT, skyScene, skyCam, stars, moonSp;
function buildSky() {
  const o = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, depthBuffer: false, type: canFloat ? THREE.HalfFloatType : THREE.UnsignedByteType };
  skyRT = new THREE.WebGLRenderTarget(640, 224, o); S.uSky.value = skyRT.texture; skyScene = new THREE.Scene(); skyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const VQ = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: SKY, depthTest: false, vertexShader: VQ, fragmentShader: NOISE1 + `varying vec2 v;uniform vec3 uTop,uMid,uHor,uA1,uA2,uFlashC;uniform float uAur,uFire,uVor,uTime;
  float fb(vec2 p){return n(p)*.5+n(p*2.03+17.)*.27+n(p*4.1+41.)*.15+n(p*8.3)*.08;}
  void main(){float az=(v.x-.5)*6.28318,el=v.y*1.5708;vec3 d=vec3(cos(az)*cos(el),sin(el),sin(az)*cos(el));
   vec3 c=mix(uHor,uMid,smoothstep(0.,.32,d.y));c=mix(c,uTop,smoothstep(.2,.85,d.y));
   vec3 au=vec3(0.);
   for(int i=0;i<12;i++){float k=(float(i)+(mod(floor(gl_FragCoord.x),2.)+2.*mod(floor(gl_FragCoord.y),2.))*.25)/12.;vec2 p=d.xz*(1.+k*1.15)/(d.y+.3)*1.5;p+=vec2(n(p*.9+uTime*.04),n(p*.9+31.-uTime*.035))*1.1;
     float r=abs(n(p*vec2(.55,1.25)+vec2(uTime*.03,7.))-.5)*2.;r=pow(max(1.-r*1.25,0.),6.)*smoothstep(.25,.6,n(p*.5+60.));float ray=.25+1.35*pow(n(vec2(az*26.+p.y*1.5,uTime*.2+3.)),2.);
     au+=mix(uA1,uA2,smoothstep(.1,.85,k))*r*ray*exp(-k*2.1);}
   c+=au*.54*uAur*smoothstep(.0,.13,d.y)*smoothstep(1.05,.45,d.y)*(1.-uVor*.7);
   vec2 cp=d.xz/(d.y+.22);float cl=fb(cp*vec2(.8,1.5)+uTime*.012);c+=uHor*smoothstep(.42,.8,cl)*.55*(1.-d.y);
   if(uFire>.01){float f=fb(vec2(cp.x*.9,cp.y*.9)+vec2(uTime*.03,0.));f=pow(1.-abs(f*2.-1.),3.);c+=mix(vec3(1.,.22,.12),vec3(1.,.72,.25),f)*f*uFire*(1.15-d.y)*.95;}
   if(uVor>.01){vec3 a=normalize(vec3(0.,.8,-.55)),x=vec3(1.,0.,0.),y=cross(a,x);vec2 q=vec2(dot(d,x),dot(d,y));float r=acos(clamp(dot(d,a),-1.,1.)),t=atan(q.y,q.x);
     float w=t+log(r+.06)*2.4-uTime*.55;vec2 z=vec2(cos(w),sin(w));float s=fb(z*2.2+vec2(r*3.-uTime*.25,r*2.)),s2=pow(1.-abs(2.*(n(z*2.6+vec2(r*4.,uTime*.1))*.7+n(z*5.+vec2(r*7.,9.))*.3)-1.),6.);
     vec3 m=mix(vec3(.16,.05,.42),vec3(.86,.36,.92),smoothstep(.3,.75,s));m=mix(m,vec3(1.,.8,.55),smoothstep(.55,.85,s)*smoothstep(1.5,.5,r));m+=vec3(.75,.6,1.)*s2*.7;m+=vec3(1.,.85,.75)*exp(-r*r*16.)*.9;m*=smoothstep(.12,.42,r)*.75+.3;
     c=mix(c,m*.8,uVor*smoothstep(2.1,.7,r));}
   c+=uFlashC*.09;gl_FragColor=vec4(c,1.);}` }));
  q.frustumCulled = false; skyScene.add(q);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uSky: S.uSky, tN }, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;uniform sampler2D uSky,tN;void main(){vec3 e=normalize(d);vec2 q=vec2(atan(e.z,e.x)/6.28318+.5,clamp(asin(max(e.y,0.))/1.5708,.01,.99)),o=vec2(.5/640.,0.),r=vec2(0.,.5/224.);vec3 c=(texture2D(uSky,q+o+r).rgb+texture2D(uSky,q+o-r).rgb+texture2D(uSky,q-o+r).rgb+texture2D(uSky,q-o-r).rgb)*.25;c+=(texture2D(tN,gl_FragCoord.xy/256.).r-.5)*.012;gl_FragColor=vec4(c,1.);}` }));
  dome.renderOrder = 2; dome.name = "dome"; scene.add(dome);
  const N = 1700, p = new Float32Array(N * 3), a = new Float32Array(N * 3), v = V3();
  for (let i = 0; i < N; i++) { v.set(rnd(-1, 1), rnd(.02, 1), rnd(-1, 1)).normalize().multiplyScalar(175); v.toArray(p, i * 3); a.set([Math.pow(Math.random(), 5) * 1.5 + .38, rnd(TAU), Math.random()], i * 3); }
  stars = new THREE.Points(geoFrom({ position: [p, 3], aD: [a, 3] }), ptsMat(`attribute vec3 aD;uniform float uStar;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);${PS("aD.x")}vCol=vec4(mix(vec3(.75,.85,1.),vec3(1.,.9,.75),aD.z),fd*1.7*uStar*(.6+.4*sin(uTime*(1.+aD.z*2.)+aD.y)));vType=aD.x>1.1?1.:0.;}`, { uStar: u(1) }));
  stars.renderOrder = -9; stars.frustumCulled = false; scene.add(stars);
  const t = canvasTex(512, 512, g => { let r = g.createRadialGradient(256, 256, 60, 256, 256, 256); r.addColorStop(0, "rgba(190,215,255,.55)"); r.addColorStop(.3, "rgba(150,185,255,.16)"); r.addColorStop(1, "rgba(120,160,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 512, 512);
    g.save(); g.beginPath(); g.arc(256, 256, 84, 0, TAU); g.clip(); r = g.createRadialGradient(225, 220, 10, 256, 256, 100); r.addColorStop(0, "#fffdf4"); r.addColorStop(.7, "#e6e9f6"); r.addColorStop(1, "#b4c0e0"); g.fillStyle = r; g.fillRect(0, 0, 512, 512); [[230, 235, 22], [285, 275, 28], [262, 210, 12], [220, 290, 15], [300, 225, 10], [250, 312, 11]].forEach(([x, y, s]) => { const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, "rgba(140,155,195,.42)"); q.addColorStop(.75, "rgba(150,165,205,.26)"); q.addColorStop(1, "rgba(150,165,205,0)"); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); }); g.restore(); });
  moonSp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); moonSp.scale.setScalar(NARROW ? 46 : 42); moonSp.position.set(NARROW ? -30 : -49, NARROW ? 74 : 47, -128); moonSp.renderOrder = -8; scene.add(moonSp);
}

/* ---------- 地形 ---------- */
const HT = (() => { const a = []; let s = 77; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; a.push(s / 2147483647); } return a; })();
const hs = (x, y) => HT[((x & 63) + (y & 63) * 64)], n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return (hs(i, j) * (1 - f) + hs(i + 1, j) * f) * (1 - g) + (hs(i, j + 1) * (1 - f) + hs(i + 1, j + 1) * f) * g; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const CASTLE = NARROW ? [1.5, -31] : [14, -29], FERRIS = NARROW ? [11.5, -24, 6.6] : [31, -15, 8.6], CAROU = NARROW ? [-13.5, -20.5] : [-20.5, -8];
function gh(x, z) {
  const d = Math.hypot(x, z); let y = sm(19.5, 34, d) * (n2(x * .09 + 5, z * .09 + 9) * 3.4 + n2(x * .3, z * .3) * .5) + sm(14, 15.4, d) * .16 + sm(48, 80, d) * 4;
  const c = Math.hypot(x - CASTLE[0], z - CASTLE[1]); y += (3 - y) * (1 - sm(12, 21, c));
  [[FERRIS[0], FERRIS[1], 5, .3], [CAROU[0], CAROU[1], 5.5, .3]].forEach(([a, b, r, h]) => { y += (h - y) * (1 - sm(r, r + 5, Math.hypot(x - a, z - b))); });
  return y;
}
let ground, reflRT, reflCam, reflOn = true; const reflM = new THREE.Matrix4();
function buildGround() {
  const R = [0]; for (let r = 1.2; r < 170; r *= r < 13 ? 1.35 : r < 60 ? 1.045 : 1.12) R.push(r); const A = 180, p = [], ix = [];
  R.forEach(r => { for (let a = 0; a <= A; a++) { const x = Math.cos(a / A * TAU) * r, z = Math.sin(a / A * TAU) * r; p.push(x, gh(x, z), z); } });
  for (let i = 0; i < R.length - 1; i++) for (let a = 0; a < A; a++) { const k = i * (A + 1) + a; ix.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  ground = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: Object.assign({ uRefl: u(null), uRM: u(reflM), uRf: u(1), uIce: u(0) }, S), vertexShader: "varying vec3 vW,vN;varying vec4 vR;uniform mat4 uRM;void main(){vW=position;vN=normal;vR=uRM*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
    fragmentShader: LIGHT + NOISE1 + `varying vec3 vW,vN;varying vec4 vR;uniform sampler2D uRefl;uniform vec3 uFoot;uniform float uRf,uIce;
    void main(){vec2 p=vW.xz;float d=length(p);vec3 V=normalize(cameraPosition-vW),N=normalize(vN);N*=sign(N.y);
     float a=n(p*1.3),b=n(p*4.7+9.);vec3 sn=normalize(N+vec3(a-.5+(b-.5)*.5,0.,n(p*1.3+50.)-.5)*.42);
     vec3 c=lit(vec3(.7,.78,.95)*(.86+.2*a),sn,vW,0.);
     vec2 gp=floor(p*16.);float sp=h(gp);vec3 sd=normalize(vec3(h(gp+3.)-.5,.55,h(gp+11.)-.5));c+=vec3(.9,.95,1.)*step(.955,sp)*pow(max(dot(reflect(-V,sd),normalize(uMoonD+vec3(0.,.2,0.))),0.),6.)*1.6*exp(-length(vW-cameraPosition)*.022);
     float tr=abs(abs(d-17.)-.42);float an=atan(p.y,p.x);float sl=smoothstep(.3,.36,abs(fract(an*34.)-.5))*step(abs(d-17.),.72);c=mix(c,vec3(.10,.07,.08)+c*.1,sl*.75);c=mix(c,vec3(.5,.56,.72)+uTreeC*.2,smoothstep(.08,.04,tr));
     float ed=d+(n(p*.8)-.5)*.5,ice=smoothstep(13.9,13.5,ed);
     if(ice>0.){vec2 uvr=vR.xy/vR.w;float cr=pow(1.-abs(n(p*.42+n(p*1.1)*.8)*2.-1.),26.)+.6*pow(1.-abs(n(p*1.15+40.+n(p*2.)*.5)*2.-1.),30.);
      vec2 ds=vec2(n(p*2.6)-.5,n(p*2.6+20.)-.5)*.007;vec3 r=mix(sky(vec3(-V.x,V.y,-V.z)),texture2D(uRefl,uvr+ds).rgb,uRf);
      float f=.42+.5*pow(1.-max(V.y,0.),3.);vec3 base=lit(vec3(.07,.2,.32)+.05*n(p*.6),normalize(vec3(ds.x*4.,1.,ds.y*4.)),vW,0.);
      vec3 ic=base*.75+r*f+vec3(.5,.78,1.)*cr*.22;float dust=smoothstep(.56,.8,n(p*.5+3.)*.7+n(p*2.2)*.3);ic=mix(ic,c*.72+r*.12,dust*.6);
      ic+=vec3(.3,.7,1.)*uIce*(cr*1.3+.1);c=mix(c,ic,ice);}
     float on=smoothstep(0.,4.,uWave-d);c+=vec3(1.,.72,.34)*on*smoothstep(.09,.0,abs(d-14.15))*1.5;
     c*=1.-.5*uLanK*smoothstep(.62,.08,length(p-uFoot.xz))*exp(-max(uFoot.y-vW.y,0.)*.6);gl_FragColor=vec4(fog(c,vW),1.);}` }));
  ground.frustumCulled = false; ground.renderOrder = 1; scene.add(ground);
  reflRT = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: canFloat ? THREE.HalfFloatType : THREE.UnsignedByteType }); ground.material.uniforms.uRefl.value = reflRT.texture; reflCam = new THREE.PerspectiveCamera();
}
function renderReflection() { // 把相机翻到冰面以下再拍一张
  const p = camera.position, walk = play.on && !rig, t = walk ? play.look : controls.target, roll = walk ? play.mode === "sleigh" ? play.roll * .35 : 0 : rollA; reflCam.position.set(p.x, -p.y, p.z); reflCam.up.set(0, -1, 0); reflCam.lookAt(t.x, -t.y, t.z); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert();
  if (roll) { reflCam.rotateZ(-roll); reflCam.updateMatrixWorld(); reflCam.matrixWorldInverse.copy(reflCam.matrixWorld).invert(); }
  reflCam.projectionMatrix.copy(camera.projectionMatrix); reflCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  reflM.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
  const vis = noRefl.map(o => o.visible); noRefl.forEach(o => o.visible = false); const px = S.uPx.value; S.uPx.value = px * reflRT.height / composer.renderTarget1.height;
  renderer.setRenderTarget(reflRT); renderer.clear(); renderer.render(scene, reflCam); renderer.setRenderTarget(null); S.uPx.value = px; noRefl.forEach((o, i) => o.visible = vis[i]);
}
const noRefl = [];
function buildMountains() {
  const A = 260, g = new THREE.BufferGeometry(), p = [], c = [], m = [], ix = [];
  [[88, 26, 3, 0x141c3e], [112, 44, 40, 0x1c2850]].forEach(([R, H, sd, hex], L) => {
    const rows = 7, b0 = p.length / 3, k = COL(hex);
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= A; i++) {
      const a = i / A * TAU, x = Math.cos(a), z = Math.sin(a), pk = Math.pow(1 - Math.abs(2 * n2(x * 3 + sd + 9, z * 3 + sd) - 1), 1.3) * .65 + (1 - Math.abs(2 * n2(x * 8 + sd, z * 8 + 5) - 1)) * .25 + n2(x * 22 + 7, z * 22 + sd) * .1;
      const t = j / rows, h = H * (.25 + pk * .85), r = R + t * 13 + (n2(x * 26 + j * 3.1, z * 26 + sd) - .5) * 7 * (1 - t); p.push(x * r, h * Math.pow(t, 1.25) - 1.5 + (n2(i * .55, j * 1.7 + sd) - .5) * 3 * Math.sin(t * Math.PI), z * r); c.push(k.r, k.g, k.b); m.push(0, Math.min(1, h * Math.pow(t, 1.25) / H * 1.15), 4, 0);
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < A; i++) { const q = b0 + j * (A + 1) + i; ix.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); }
  });
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setAttribute("aM", new THREE.Float32BufferAttribute(m, 4)); g.setIndex(ix); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < N.count; i++) if (N.getX(i) * p[i * 3] + N.getZ(i) * p[i * 3 + 2] > 0 || N.getY(i) < 0) N.setXYZ(i, -N.getX(i), Math.abs(N.getY(i)), -N.getZ(i));
  const o = new THREE.Mesh(g, TOWN.clone()); o.material.uniforms = S; o.material.side = THREE.DoubleSide; scene.add(o);
}

/* ---------- 圣诞树 ---------- */
const TIERS = 9;
function treeR(h) { const t = (h * TIERS) % 1; return (Math.pow(1 - h, .92) * 4.5 + .12) * (1 - t * .27); }
const DIS = `float kr=fract(sin(dot(c0.xz+c0.y,vec2(12.9,78.2)))*437.5);float kd=smoothstep(kr*.55,kr*.55+.45,uGal);`; // 每一片枝叶各自飞散的时机
let core, sprigs, balls, dustPts, topper, ribbons = [], topRay;
function buildTree() {
  const K = new Kit();
  for (let i = 0; i < TIERS; i++) { const h = i / TIERS, r = treeR(h + .001) * .66, H = TREE_H / TIERS * 1.7; K.add(GEO.con, 0x0c2a22, 0, .9 + h * (TREE_H - .9) + H * .42, 0, r, H, r); }
  K.add(GEO.cyl, 0x4a2c1c, 0, .6, 0, .55, 1.4, .55, { t: 2 }); core = K.mesh();
  const tex = canvasTex(256, 128, g => { g.lineCap = "round"; g.strokeStyle = "#5a4630"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 64); g.lineTo(236, 64); g.stroke();
    const br = (x0, y0, a, L, n) => { for (let i = 0; i < n; i++) { const t = i / n, x = x0 + Math.cos(a) * L * t, y = y0 + Math.sin(a) * L * t, q = (1 - t * .55) * 30; [-1, 1].forEach(s => { const b = a + s * rnd(.55, 1), l = q * rnd(.75, 1.1), v = rnd(.62, 1); g.strokeStyle = `rgb(${70 * v + 40 * t | 0},${150 * v + 60 * t | 0},${84 * v + 40 * t | 0})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l); g.stroke(); }); } };
    br(0, 64, 0, 238, 46); br(50, 64, .5, 92, 20); br(50, 64, -.5, 92, 20); br(118, 64, .48, 78, 17); br(118, 64, -.48, 78, 17); });
  const pg = new THREE.PlaneGeometry(1.7, 1.05, 2, 1); pg.rotateX(-Math.PI / 2); pg.translate(.6, 0, 0); { const a = pg.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i); a.setY(i, -x * x * .13 + Math.abs(a.getZ(i)) * -.16); } }
  const N = 4200; sprigs = new THREE.InstancedMesh(pg, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: Object.assign({ uSp: u(tex) }, S),
    vertexShader: LIGHT + `varying vec2 v;varying vec3 vL;varying vec3 vW;varying float vO,vY;void main(){v=uv;vec3 c0=instanceMatrix[3].xyz;${DIS}vec3 q=mat3(instanceMatrix)*position;q.y+=sin(uTime*1.3+c0.x*2.+c0.y)*.03*uv.x;vec3 o=normalize(vec3(c0.x,.4,c0.z));vec3 w=c0+q*(1.-kd)+o*kd*9.;vO=uv.x;vec3 nn=normalize(o+vec3(0.,.45,0.)+normalize(q+1e-4)*.55);vY=nn.y;vL=lit(vec3(1.),nn,w,0.);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: "uniform float uWave,uBeat;" + NOISE1 + `uniform sampler2D uSp;varying vec2 v;varying vec3 vW,vL;varying float vO,vY;void main(){vec4 t=texture2D(uSp,v);if(t.a<.42)discard;
      vec3 g=t.rgb*mix(vec3(.2,.4,.4),vec3(.52,.66,.5),vO);float s=smoothstep(.78,1.02,vO*.55+n(vW.xz*3.+vW.y*2.)*.6)*step(.1,vY);g=mix(g,vec3(.8,.9,1.),s*.5);
      vec3 c=g*vL*(.35+.65*vO);float on=min(uWave*.25,1.);vec2 e=vec2(atan(vW.z,vW.x)*5.,vW.y*1.7);c+=(t.g*vec3(.95,.5,.15)+t.rgb*vec3(.4,.35,.1))*pow(n(e+3.),2.8)*1.35*on*(1.+uBeat*.5);gl_FragColor=vec4(c,1.);}` }), N);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, "YZX");
  const ord = Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - .5); for (let i = 0; i < N; i++) { const o = ord[i], h = 1 - Math.pow(1 - (o + .5) / N * .999, .64), a = o * 2.39996, r = treeR(h) * rnd(.6, .84), s = (.5 + .66 * (1 - h)) * rnd(.85, 1.2); E.set(rnd(-.7, .7), -a + rnd(-.3, .3), h > .93 ? .7 : rnd(-.42, -.05)); q.setFromEuler(E); M.compose(V3(Math.cos(a) * r, .95 + h * (TREE_H - 1), Math.sin(a) * r), q, V3(s, s, s)); sprigs.setMatrixAt(i, M); }
  sprigs.frustumCulled = false; scene.add(sprigs);
  // 挂球：用反射向量去采样天空，所以会映出极光
  const BN = 132, cols = [0xd6243c, 0xf0b04a, 0xf0b04a, 0x2c6fe0, 0xf4eee6, 0xd6243c, 0x9a4fe0]; balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), new THREE.ShaderMaterial({ uniforms: S,
    vertexShader: `uniform float uGal;varying vec3 vN,vW,vK;void main(){vec3 c0=instanceMatrix[3].xyz;${DIS}vec3 o=normalize(vec3(c0.x,.4,c0.z));vec3 w=c0+mat3(instanceMatrix)*position*(1.-kd)+o*kd*7.;vK=instanceColor;vN=normalize(mat3(instanceMatrix)*normal);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: LIGHT + `varying vec3 vN,vW,vK;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW),R=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),3.),on=min(uWave*.25,1.);
      vec3 e=sky(vec3(R.x,abs(R.y),R.z))*(R.y<0.?.5:1.);float w=pow(max(dot(R,normalize(vec3(.4,.35,.8))),0.),60.)*2.+pow(max(dot(R,normalize(vec3(-.6,.15,.7))),0.),90.)*1.6+pow(max(dot(R,uMoonD),0.),50.)*1.4;
      gl_FragColor=vec4(lit(vK*.55,N,vW,0.)+vK*e*2.2+mix(vK,vec3(1.),.6)*w+(e*.8+vK*.35)*f+vK*vec3(1.,.7,.4)*.22*on,1.);}` }), BN);
  for (let i = 0; i < BN; i++) { const h = 1 - Math.sqrt(1 - (i + .5) / BN * .9), a = i * 2.39996 + 1, r = treeR(h) * 1.0 + .1, s = rnd(.13, .25) * (1.1 - h * .4); M.compose(V3(Math.cos(a) * r, .85 + h * (TREE_H - 1), Math.sin(a) * r), q.identity(), V3(s, s, s)); balls.setMatrixAt(i, M); balls.setColorAt(i, COL(pick(cols))); }
  balls.frustumCulled = false; scene.add(balls);
  // 螺旋光带
  [[0, 5.5, 0xffc061, .035], [Math.PI, 5.5, 0xff4a5e, .05]].forEach(([ph, turns, hex, th]) => {
    const pts = []; for (let i = 0; i <= 260; i++) { const t = i / 260, a = ph + t * turns * TAU, r = (Math.pow(1 - t, .92) * 4.5 + .12) * 1.06 + .12; pts.push(V3(Math.cos(a) * r, 1.15 + t * (TREE_H - 1.6), Math.sin(a) * r)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 520, th, 5), new THREE.ShaderMaterial({ transparent: true, uniforms: Object.assign({ uC: u(COL(hex)) }, S), vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 v;uniform vec3 uC;uniform float uTime,uWave,uGal,uBeat;void main(){float on=smoothstep(v.x*9.,v.x*9.+1.,uWave);float p=pow(fract(v.x*3.-uTime*.16),14.);vec3 c=uC*(.18+on*(.75+uBeat*.5))+vec3(1.,.9,.7)*p*2.2*on;gl_FragColor=vec4(c,1.-smoothstep(.0,.35,uGal));}" })); scene.add(m); ribbons.push(m);
  });
  // 星尘：平时是树上的灯和微光，张开时铺成满天星河
  const D = 26000, a1 = new Float32Array(D * 3), a2 = new Float32Array(D * 3), a3 = new Float32Array(D * 4), a4 = new Float32Array(D * 3), L = [0xffd488, 0xffe9c0, 0xffb45a, 0xffffff, 0xff8a7a, 0x9fd4ff], GC = [0xffd9a0, 0xff9ad8, 0x9a7bff, 0x5ab4ff, 0x6cf0d8];
  for (let i = 0; i < D; i++) {
    const h = 1 - Math.sqrt(1 - Math.random() * .98), a = rnd(TAU), r = treeR(h) * (i < 1500 ? 1.02 : Math.sqrt(rnd(.4, 1.1))); a1.set([Math.cos(a) * r, .9 + h * (TREE_H - .8), Math.sin(a) * r], i * 3);
    const g = Math.pow(Math.random(), .62), arm = i % 4 * TAU / 4, R = 1 + g * 27, sp = (1 - g * .55) * rnd(-1, 1) * Math.random(); a2.set([R, arm + R * .19 + sp * 1.1, rnd(-1, 1) * Math.random() * (2.6 - g * 1.4)], i * 3);
    a3.set([i < 1500 ? rnd(.26, .46) : rnd(.045, .1), rnd(TAU), Math.random(), i < 1500 ? 1 : 0], i * 4);
    const c = COL(pick(L)), e = COL(GC[Math.min(4, Math.floor(g * 5 + rnd(-.6, .6)) & 7)] || GC[2]); a4.set([c.r, c.g, c.b], i * 3); a4b.push(e.r, e.g, e.b);
  }
  dustPts = new THREE.Points(geoFrom({ position: [a1, 3], aG: [a2, 3], aD: [a3, 4], aC: [a4, 3], aE: [new Float32Array(a4b), 3] }), ptsMat(`attribute vec3 aG,aC,aE;attribute vec4 aD;void main(){float k=smoothstep(aD.z*.45,aD.z*.45+.55,uGal);float an=aG.y+uTime*(.32/(1.+aG.x*.13));
    vec3 g=vec3(cos(an)*aG.x,aG.z,sin(an)*aG.x);float ct=cos(.36),st=sin(.36);g.yz=mat2(ct,st,-st,ct)*g.yz;g.y+=6.4;vec3 p=mix(position,g,k);p+=normalize(vec3(position.x,.3,position.z))*sin(k*3.14159)*(3.+aD.z*7.);
    vec4 mv=viewMatrix*vec4(p,1.);float tw=.55+.45*sin(uTime*(1.5+aD.z*3.)+aD.y);float on=smoothstep(position.y*.5,position.y*.5+1.4,uWave);float s=mix(aD.x*1.15,.1+aD.z*aD.z*.24,k);
    ${PS("s", 70)}vCol=vec4(mix(aC*mix(.6,1.8+uBeat*.8,aD.w),aE*(.9+aD.z*.8+2.*exp(-aG.x*.35)),k),fd*mix(on*tw,.55+.45*tw,k)*smoothstep(.6,3.5,-mv.z));vType=(aD.w>.5&&aD.z>.66)||(k>.5&&aD.z>.985)?1.:0.;}`));
  dustPts.frustumCulled = false; scene.add(dustPts);
  // 树顶星
  topper = new THREE.Group(); const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .36 : .88; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath();
  const eg = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .2, bevelSize: .1, bevelSegments: 1 }); eg.translate(0, 0, -.05); new Kit().add(eg, 0xffd27a, 0, 0, 0, 1, 1, 1, { e: 1.35, g: 1 }).mesh(topper);
  topRay = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 256, g => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, "rgba(255,225,160,.9)"); r.addColorStop(.12, "rgba(255,200,110,.34)"); r.addColorStop(.5, "rgba(255,170,80,.07)"); r.addColorStop(1, "rgba(255,170,80,0)"); g.fillStyle = r; g.fillRect(0, 0, 256, 256); g.globalCompositeOperation = "lighter"; g.fillStyle = "rgba(255,240,205,.85)"; for (let i = 0; i < 8; i++) { g.save(); g.translate(128, 128); g.rotate(i * TAU / 8); const L = i % 2 ? 58 : 124; g.beginPath(); g.moveTo(-2.2, 0); g.lineTo(0, -L); g.lineTo(2.2, 0); g.fill(); g.restore(); } }), transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); topRay.scale.setScalar(6); topper.add(topRay); topper.position.set(0, TREE_H + .75, 0); scene.add(topper);
}
const a4b = [];
const outBack = x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2);
/* ============ 5. 小镇 ============ */
const hits = [], critters = [], movers = {};
function addHit(parent, r, y, fn, x = 0, z = 0) { const h = new THREE.Mesh(GEO.sphL, new THREE.MeshBasicMaterial()); h.scale.setScalar(r); h.position.set(x, y, z); h.visible = false; h.userData.fn = fn; parent.add(h); hits.push(h); return h; }
const win = (K, x, y, z, w, h, ry = 0) => K.at(x, y, z, ry, 1, 0, 0, () => { K.add(GEO.box, 0xffb45c, 0, 0, 0, w, h, .06, { e: 1.45 }); K.add(GEO.box, 0x4a3524, 0, 0, .04, .07, h, .05).add(GEO.box, 0x4a3524, 0, h * .08, .04, w, .07, .05).add(GEO.box, GOLD, 0, -h / 2 - .05, .05, w + .2, .1, .18, GO); });
const archWin = (K, x, y, z, w, h, ry = 0) => K.at(x, y, z, ry, 1, 0, 0, () => { K.add(GEO.box, 0xffb45c, 0, 0, 0, w, h, .06, { e: 1.45 }); K.add(GEO.cylH, 0xffb45c, 0, h / 2, 0, w / 2, .06, w / 2, { e: 1.45, rx: Math.PI / 2 }); K.add(torus(w / 2 + .06, .06, Math.PI, 14), GOLD, 0, h / 2, .03, 1, 1, 1, GO); K.add(GEO.box, 0x4a3524, 0, h * .15, .04, .08, h * 1.3, .05); K.add(GEO.box, 0x4a3524, 0, h * .1, .04, w, .07, .05); [-1, 1].forEach(s => K.add(GEO.box, GOLD, s * (w / 2 + .06), 0, .03, .1, h, .1, GO)); });
function house(K, x, z, ry, w, d, h, wall, roof) {
  const y = gh(x, z) - .15; K.at(x, y, z, ry, 1, 0, 0, () => {
    K.add(GEO.box, wall, 0, h / 2, 0, w, h, d, { t: 2 }); K.add(GEO.prism, wall, 0, h, 0, w, w * .52, d, { t: 2 });
    const a = Math.atan2(w * .56, w / 2 + .35), L = Math.hypot(w * .56, w / 2 + .35) + .1; [-1, 1].forEach(s => { K.add(GEO.box, roof, s * (w / 4 + .16), h + w * .27, 0, L, .16, d + .7, { rz: -s * a, s: 1 }); K.add(GEO.box, 0xeaf1ff, s * (w / 4 + .17), h + w * .27 + .16, 0, L * 1.01, .2, d + .82, { rz: -s * a, s: 1 }); });
    K.add(GEO.box, 0x6a3b34, w * .24, h + w * .5, -d * .2, .5, 1.3, .5, { t: 1 }); K.add(GEO.box, 0xeaf1ff, w * .24, h + w * .5 + .7, -d * .2, .62, .16, .62);
    K.add(GEO.box, 0x5a2f22, -w * .22, .75, d / 2 + .02, .8, 1.5, .1); K.add(torus(.2, .06, TAU, 14), 0x2f8a4a, -w * .22, 1.05, d / 2 + .1); win(K, w * .2, h * .52, d / 2 + .03, .85, .85); win(K, 0, h + w * .18, d / 2 + .03, .5, .5); win(K, w / 2 + .03, h * .52, 0, .8, .8, Math.PI / 2); win(K, -w / 2 - .03, h * .52, 0, .8, .8, -Math.PI / 2);
  });
  const c = Math.cos(ry), s = Math.sin(ry), W2 = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c], e = d / 2 + .42, pal = [0xffd890, 0xff8a6a, 0x8ad0ff, 0xffd890];
  lampList.line(W2(-w / 2 - .3, h - .05, e), W2(0, h + w * .56, e), 9, pal, .26); lampList.line(W2(0, h + w * .56, e), W2(w / 2 + .3, h - .05, e), 9, pal, .26); pool(x + s * (d / 2 + 1.4), z + c * (d / 2 + 1.4), 6.5, 0xffa850, .95); solid(x, z, Math.max(w, d) * .6, h + w * .5, Math.max(w, d) * .66); houses.push([x + w * .24 * c, y + h + w * .5 + .9, z - w * .24 * s]);
}
const houses = [];
function castle() {
  const K = new Kit(), [cx, cz] = CASTLE, WL = 0x9a9cc4, RF = 0x2c4fb8, y0 = 2.7, L = lampList;
  const tower = (x, z, r, h, rh, o = {}) => { K.add(GEO.cylH, WL, x, h / 2, z, r, h, r, { t: 1 }); K.add(GEO.cylH, GOLD, x, h, z, r * 1.14, .3, r * 1.14, GO); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; K.add(GEO.box, WL, x + Math.cos(a) * r * 1.05, h + .4, z + Math.sin(a) * r * 1.05, .4, .55, .4, { ry: -a, t: 1 }); } K.add(new THREE.ConeGeometry(1, 1, 28), RF, x, h + .3 + rh / 2, z, r * 1.16, rh, r * 1.16, { t: 3, s: .34, g: .25 }); K.add(GEO.con8, GOLD, x, h + rh + .8, z, .1, 1.4, .1, { g: 1 }); K.add(GEO.sphL, 0xffe0a0, x, h + rh + 1.4, z, .2, .2, .2, { e: 1.7 });
    L.ring(cx + x, y0 + h + .15, cz + z, r * 1.2, Math.round(r * 13), 0xffd38a, .3); L.add(cx + x, y0 + h + rh + 1.4, cz + z, 0xffe8b8, 1.9); [.35, .7].forEach(t => L.ring(cx + x, y0 + h + .3 + rh * t, cz + z, r * 1.17 * (1 - t), Math.round(r * 9 * (1 - t)), 0x9cc8ff, .24)); (o.w || [h * .72]).forEach(y => archWin(K, x, y, z + r + .02, r * .55, r * .95)); };
  K.at(cx, y0, cz, 0, 1, 0, 0, () => {
    K.add(GEO.box, WL, 0, 4, 0, 15, 8, 6, { t: 1 }); K.add(GEO.box, WL, 0, 6, -1, 9, 12, 5.5, { t: 1 }); [[8, 15.3, 3.05, 0], [12, 9.3, 1.8, -.0]].forEach(([y, w, z]) => { K.add(GEO.box, GOLD, 0, y, z, w, .26, .3, GO); for (let i = 0; i < w / 1.05; i++) K.add(GEO.box, WL, -w / 2 + .5 + i * 1.05, y + .5, z - .25, .58, .8, .5, { t: 1, s: 1 }); L.line([cx - w / 2, y0 + y, cz + z + .22], [cx + w / 2, y0 + y, cz + z + .22], Math.round(w * 2.1), 0xffd38a, .27); });
    tower(-7.6, 2.4, 1.55, 9.6, 4.6); tower(7.6, 2.4, 1.55, 9.6, 4.6); tower(-4.4, 0, 1.45, 14, 5.2); tower(4.4, 0, 1.45, 14, 5.2); tower(0, -1.4, 2.3, 17.5, 7.6, { w: [14.6] }); tower(-10.6, -1.5, 1.1, 7, 3.6); tower(10.6, -1.5, 1.1, 7, 3.6);
    // 大门、玫瑰窗、台阶
    archWin(K, 0, 2.2, 3.06, 2.5, 3.9); [-5.1, -3, 3, 5.1].forEach(x => archWin(K, x, 4.6, 3.05, .85, 1.7));
    K.add(GEO.cylH, 0x2a5fd0, 0, 9.7, 1.82, 1.5, .1, 1.5, { rx: Math.PI / 2, e: 1.05 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; K.add(GEO.box, i % 2 ? 0xffe2a0 : 0x7fe0ff, Math.cos(a) * .85, 9.7 + Math.sin(a) * .85, 1.9, .95, .16, .05, { rz: a, e: 1.5 }); } K.add(torus(1.55, .13), GOLD, 0, 9.7, 1.9, 1, 1, 1, { g: 1 }); K.add(GEO.sphL, 0xfff0c0, 0, 9.7, 1.95, .3, .3, .12, { e: 1.8 });
    for (let i = 0; i < 5; i++) K.add(GEO.box, 0x8f9ccc, 0, -.1 - i * .28, 4 + i * .55, 4.2 + i * .8, .3, 1, { s: 1 });
    [-3.6, 3.6].forEach(x => { K.add(GEO.box, 0xc02c48, x * 1.12, 5.5, 3.12, .9, 3.6, .05).add(GEO.con8, 0xffd27a, x * 1.12, 5.7, 3.17, .24, .5, .04, { e: .8 }); });
  });
  K.mesh(); pool(cx, cz + 9, 15, 0xffa650, 1); pool(cx - 7, cz + 7, 9, 0xffa650, .8); pool(cx + 7, cz + 7, 9, 0xffa650, .8); L.ring(cx, y0 + 9.7, cz + 2, 0, 1, 0x9cd8ff, 4);
}
function ferris() {
  const [x, z, R] = FERRIS, y = gh(x, z), H = R + 1.7, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = NARROW ? -.3 : -.62; scene.add(g); const K = new Kit();
  [-1, 1].forEach(s => { [-1, 1].forEach(k => K.at(0, H / 2, s * 1.1, 0, 1, 0, k * .32, () => K.add(GEO.cylL, GOLD, 0, -.1, 0, .16, H * 1.06, .16, GO))); }); K.add(GEO.box, 0x3a4680, 0, .15, 0, R * .9, .5, 3.6, { s: 1 }); K.mesh(g);
  const w = new THREE.Group(); w.position.y = H; g.add(w); const Q = new Kit(), Lw = new Lamps(); [-.85, .85].forEach(s => { Q.add(torus(R, .1, TAU, 64), GOLD, 0, 0, s, 1, 1, 1, GO); Q.add(torus(R * .72, .06, TAU, 48), GOLD, 0, 0, s, 1, 1, 1, GO); for (let i = 0; i < 12; i++) Q.at(0, 0, s, 0, 1, 0, i / 12 * TAU, () => Q.add(GEO.cylL, 0xd8b878, 0, R / 2, 0, .045, R, .045, GO)); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; Lw.add(Math.cos(a) * R, Math.sin(a) * R, s * 1.12, [0xffd890, 0xff8ab0, 0x8ad0ff][Math.floor(i / 6) % 3], .42, 1); if (i % 2) Lw.add(Math.cos(a) * R * .72, Math.sin(a) * R * .72, s * 1.05, 0xffe6b0, .24); } });
  Q.add(GEO.cylH, GOLD, 0, 0, 0, .7, 2.6, .7, { rx: Math.PI / 2, g: 1 }); Q.mesh(w); Lw.add(0, 0, 1.5, 0xffe0a0, 2.6); Lw.mesh(w);
  const C = new Kit(); C.add(GEO.cylH, 0xffffff, 0, -.95, 0, .62, .75, .62, { g: .3 }).add(GEO.cylH, 0xffc878, 0, -.45, 0, .56, .3, .56, { e: 1.25 }).add(GEO.con, 0xffffff, 0, -.05, 0, .74, .5, .74, { s: .5 }).add(GEO.cylL, GOLD, 0, .1, 0, .05, .5, .05);
  const cab = new THREE.InstancedMesh(C.geo(), TOWN, 12); [0xe04a62, 0x3f7fe0, 0xf0b850, 0x4ab88a].forEach((c, i) => { for (let j = i; j < 12; j += 4) cab.setColorAt(j, COL(c)); }); cab.frustumCulled = false; w.add(cab); movers.ferris = { w, cab, R }; pool(x, z + 3, 10, 0xffa858, .9); addHit(g, R * .8, H, () => { movers.ferris.boost = 1; AudioEngine.sfx("gift"); showToast("摩天轮加速啦"); });
}
function carousel() {
  const [x, z] = CAROU, y = gh(x, z), g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(NARROW ? .95 : 1.12); scene.add(g);
  const B0 = new Kit(); B0.add(GEO.cylH, 0x8a2f4a, 0, .25, 0, 4.4, .5, 4.4, { s: 0 }).add(torus(4.42, .1), GOLD, 0, .5, 0, 1, 1, 1, { rx: Math.PI / 2, g: .8 }).add(torus(4.42, .07), GOLD, 0, .08, 0, 1, 1, 1, { rx: Math.PI / 2, g: .8 }); B0.mesh(g);
  const r = new THREE.Group(); g.add(r); const K = new Kit(), Lc = new Lamps(); K.add(GEO.cylH, GOLD, 0, 2.5, 0, .75, 4.2, .75, GO); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; K.add(GEO.box, 0xffc878, Math.cos(a) * .76, 2.5, Math.sin(a) * .76, .34, 2.4, .05, { ry: -a + Math.PI / 2, e: 1.1 }); }
  for (let i = 0; i < 16; i++) { const cg = new THREE.ConeGeometry(4.75, 1.9, 2, 1, true, i / 16 * TAU, TAU / 16); K.add(cg, i % 2 ? 0xfff2e2 : 0xd8385a, 0, 5.4, 0, 1, 1, 1, { s: .0 }); } K.add(torus(4.75, .13), GOLD, 0, 4.45, 0, 1, 1, 1, { rx: Math.PI / 2, g: 1 }); K.add(GEO.sph, GOLD, 0, 6.5, 0, .3, .3, .3, { g: 1 }).add(GEO.con8, 0xffe2a0, 0, 7.1, 0, .13, 1, .13, { e: 1.4 });
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU; K.add(GEO.sphL, i % 2 ? 0xd8385a : 0xfff2e2, Math.cos(a) * 4.7, 4.28, Math.sin(a) * 4.7, .42, .3, .42); } Lc.ring(0, 4.5, 0, 4.92, 48, [0xffe2a8, 0xffffff], .3); Lc.ring(0, 5.4, 0, 2.5, 24, 0xffd890, .24); Lc.add(0, 7.7, 0, 0xffe0a0, 1.8); Lc.ring(0, 3.4, 0, 1.1, 10, 0xffcf80, .9); K.mesh(r); Lc.mesh(r);
  const H = new Kit(); H.add(GEO.sph, 0xffffff, 0, 0, 0, .34, .36, .72, { g: .2 }).add(GEO.cyl, 0xffffff, 0, .42, .56, .17, .75, .2, { rx: .55 }).add(GEO.sph, 0xffffff, 0, .8, .9, .17, .19, .32, { g: .2 }).add(GEO.con8, 0xffffff, .08, 1.05, .74, .05, .2, .05).add(GEO.con8, 0xffffff, -.08, 1.05, .74, .05, .2, .05); [[.17, .46, .5], [-.17, .46, -.3], [.17, -.46, .4], [-.17, -.46, -.6]].forEach(([a, b, c]) => H.add(GEO.cylL, 0xffffff, a, -.5, b * 1.1, .07, .65, .07, { rx: c })); H.add(GEO.sph, 0xe0a83c, 0, .3, -.02, .3, .14, .34, { g: .6 }).add(GEO.sph, 0xffe2b0, 0, .62, .42, .07, .42, .16).add(GEO.sph, 0xffe2b0, 0, 0, -.84, .1, .4, .14, { rx: -.5 }).add(GEO.cylL, GOLD, 0, 1.3, 0, .045, 6, .045, GO);
  const h = new THREE.InstancedMesh(H.geo(), TOWN, 8); for (let i = 0; i < 8; i++) h.setColorAt(i, COL([0xffffff, 0xffb8cc, 0xb8d8ff, 0xffe2a8][i % 4])); h.frustumCulled = false; r.add(h); movers.carousel = { r, h }; pool(x, z, 11, 0xffb060, 1.1); addHit(g, 3.2, 3, () => { movers.carousel.boost = 1; AudioEngine.sfx("morph"); showToast("旋转木马转起来"); });
}
function lampPost(K, x, z) { const y = gh(x, z); K.add(GEO.cylL, 0x2a3358, x, y + 1.7, z, .09, 3.4, .09, GO).add(GEO.cylL, 0x2a3358, x, y + .2, z, .24, .4, .24).add(GEO.cylL, 0xffc878, x, y + 3.6, z, .24, .5, .24, { e: 1.7 }).add(GEO.con8, 0x2a3358, x, y + 4.02, z, .4, .4, .4, { s: 1 }); lampList.add(x, y + 3.6, z, 0xffc070, 2.3, .15); solid(x, z, .25, .8); pool(x, z, 7.5, 0xffa850, 1); return [x, y + 3.75, z]; }
function buildTown() {
  lampList = new Lamps(); const K = new Kit();
  // 树座和礼物
  K.add(GEO.cylH, 0xe8f0ff, 0, .12, 0, 5, .34, 5, { s: 1 }).add(torus(5, .1, TAU, 80), GOLD, 0, .27, 0, 1, 1, 1, { rx: Math.PI / 2, g: 1 }); lampList.ring(0, .42, 0, 5, 70, 0xffd890, .24);
  [[-2.9, 2.6, 1.3, 1.1, 0xc22a44, 0xffd27a], [-1.3, 3.8, 1.05, 1.25, 0xf0e4d0, 0xc22a44], [.5, 3.9, 1.35, .9, 0x2a57b8, 0xffe2a8], [2.2, 3.4, 1.1, 1.3, 0xe0a43c, 0xb0203a], [3.6, 1.9, 1.3, 1, 0x2f8a63, 0xffe2a8], [-3.9, .7, 1, 1, 0x7a4ac8, 0xffe2a8], [3.9, -.4, 1, 1.2, 0xc22a44, 0xffffff], [-2.2, 4.1, .7, .6, 0xe0a43c, 0x8a1c34], [1.3, 4.5, .65, .55, 0x4aa8c8, 0xffffff], [-3.6, -1.9, 1.2, 1.1, 0x2a57b8, 0xffd27a], [2.8, -3, 1.2, 1, 0xc22a44, 0xffd27a]].forEach(([x, z, w, h, a, b], i) => K.at(x, .28, z, i * 1.3, 1, 0, 0, () => { K.add(GEO.box, a, 0, h / 2, 0, w, h, w, { g: .12 }).add(GEO.box, a, 0, h, 0, w * 1.08, h * .2, w * 1.08, { g: .12 }).add(GEO.box, b, 0, h * .52, 0, w * 1.1, h * 1.18, w * .16, { g: .5 }).add(GEO.box, b, 0, h * .52, 0, w * .16, h * 1.18, w * 1.1, { g: .5 }); [-1, 1].forEach(s => K.add(torus(w * .17, w * .05, TAU, 12), b, s * w * .17, h * 1.25, 0, 1, 1, 1, { rz: s * .5, g: .5 })); }));
  // 房子
  const HS = NARROW ? [[-15, -3, .9, 4.2, 4, 2.6], [15.5, -4, -.9, 4.4, 4, 2.6], [-17, -13, .7, 4.6, 4.2, 2.8], [-8, -28, .3, 4.6, 4.4, 2.8], [20, -13, -.6, 4.4, 4, 2.6], [-20, 6, 1.3, 4.6, 4.2, 2.8], [21, 6, -1.3, 4.6, 4, 2.7], [-14, -36, .3, 4.6, 4.2, 2.8], [18, -36, -.3, 4.6, 4.2, 2.8]]
    : [[-23.5, 3.5, 1.05, 4.8, 4.2, 2.8], [-28, -4, .9, 4.6, 4.4, 3], [-17, -21, .5, 5, 4.4, 3], [-26, -17, .7, 4.6, 4.2, 2.7], [-9, -29, .2, 5, 4.6, 3], [-20, -33, .3, 4.8, 4.4, 2.9], [23.5, 1.5, -1.05, 4.8, 4.2, 2.8], [30, 3, -1.1, 4.8, 4.4, 2.9], [-4, -39, .1, 5, 4.4, 3], [33, -30, -.5, 5, 4.4, 3], [-34, 6, 1.1, 5, 4.4, 3]];
  const WC = [0x6e3f2c, 0x7a4a34, 0x51465e, 0x6a3a3a]; HS.forEach(([x, z, r, w, d, h], i) => house(K, x, z, r, w, d, h, WC[i % 4], 0x4a2a30));
  // 路灯和拱形灯串
  const n = 10, P = []; for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU + Math.PI / 2; P.push(Math.sin(a) > .9 ? null : lampPost(K, Math.cos(a) * 15.3, Math.sin(a) * 15.3)); }
  const LC = [0xffd890, 0xffd890, 0xffb070, 0xff9ab8, 0x9ad0ff]; P.forEach((p, i) => { if (p && P[(i + 1) % n]) lampList.line(p, P[(i + 1) % n], 26, LC, .27, 1.3); });
  const tw = NARROW ? 6 : 8; for (let i = 0; i < tw; i++) { const a = (i + .5) / tw * TAU + .4; const e = P[Math.round((a - Math.PI / 2) / TAU * n + n - .5) % n]; if (e) lampList.line([Math.cos(a) * 3.3, 4.6, Math.sin(a) * 3.3], e, 24, LC, .2, 2.2); }
  // 金色拱门（正前方的入口）
  const gz = -14.9; K.add(torus(2.7, .13, Math.PI, 36), GOLD, 0, 1.4, gz, 1, 1, 1, { g: .8 }).add(torus(2.25, .08, Math.PI, 36), GOLD, 0, 1.4, gz, 1, 1, 1, { g: .8 }); [-1, 1].forEach(s => K.add(GEO.cylL, GOLD, s * 2.48, .7, gz, .2, 1.5, .2, GO)); for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI; lampList.add(Math.cos(a) * 2.7, 1.4 + Math.sin(a) * 2.7, gz + .15, i % 3 ? 0xffe0a0 : 0xff9ab8, .28); } pool(0, gz, 6, 0xffb060, .7);
  // 冰晶簇
  [[-10.8, 5.2], [10.9, 4.4], [-11.6, -4.5], [11.8, -5.6]].forEach(([x, z], j) => { for (let i = 0; i < 6; i++) { const a = i * 1.2 + j, h = rnd(1, 2.7) * (i ? .7 : 1.15); K.at(x + Math.cos(a) * (i ? .5 : 0), 0, z + Math.sin(a) * (i ? .5 : 0), a, 1, (i ? .35 : 0) * Math.sin(a), (i ? -.35 : 0) * Math.cos(a), () => { K.add(new THREE.CylinderGeometry(.2, .28, h, 6), 0x7fc4ff, 0, h / 2, 0, 1, 1, 1, { e: .5, g: 1.2 }).add(new THREE.ConeGeometry(.2, .45, 6), 0xbfe6ff, 0, h + .22, 0, 1, 1, 1, { e: .75, g: 1 }); }); } pool(x, z, 4.5, 0x4aa0ff, 1); lampList.add(x, 1.6, z, 0x6ab8ff, 3); });
  K.mesh(); castle(); ferris(); carousel();
  // 冷杉林
  const F = new Kit(), T = 4; F.add(GEO.cylL, 0x3a2620, 0, .4, 0, .2, .9, .2); for (let i = 0; i < T; i++) { const r = 1.5 * (1 - i / T * .78); F.add(new THREE.ConeGeometry(r, 1.75 - i * .12, 9), 0x173c38, 0, 1.35 + i * .98, 0, 1, 1, 1, { s: .85, ry: i }); }
  const spots = []; let guard = 0; while (spots.length < 250 && guard++ < 9000) { const a = rnd(TAU), r = 20.5 + Math.pow(Math.random(), .8) * 56, x = Math.cos(a) * r, z = Math.sin(a) * r; if (HS.some(h => Math.hypot(h[0] - x, h[1] - z) < 4.6) || Math.hypot(x - CASTLE[0], z - CASTLE[1]) < 14.5 || (Math.abs(x - CASTLE[0] * (z / CASTLE[1])) < 6 && z < -10 && z > CASTLE[1]) || Math.hypot(x - FERRIS[0], z - FERRIS[1]) < 9 || Math.hypot(x - CAROU[0], z - CAROU[1]) < 7.5 || (z > 7 && Math.abs(x) < 15 + z * .6)) continue; if (spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 2.1)) continue; spots.push([x, z]); }
  const fir = new THREE.InstancedMesh(F.geo(), TOWN, spots.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = V3(0, 1, 0); spots.forEach(([x, z], i) => { const s = rnd(.8, 1.75) * (1 + Math.hypot(x, z) * .006); M.compose(V3(x, gh(x, z) - .15, z), q.setFromAxisAngle(Y, rnd(TAU)), V3(s, s * rnd(.95, 1.25), s)); fir.setMatrixAt(i, M); if (Math.hypot(x, z) < WORLD + 2) solid(x, z, .5 * s, 3.5 * s, 1.2 * s); fir.setColorAt(i, COL(0xffffff).multiplyScalar(rnd(.75, 1.2))); if (i % 9 === 0 && Math.hypot(x, z) < 42) for (let k = 0; k < 22; k++) { const t = Math.random(), a = rnd(TAU), y = 1 + t * 3.7; lampList.add(x + Math.cos(a) * 1.45 * (1 - t * .85) * s, gh(x, z) + y * s, z + Math.sin(a) * 1.45 * (1 - t * .85) * s, pick(LC), .24); } }); fir.frustumCulled = false; scene.add(fir);
  lampList.mesh(); buildTrain(); buildAir(); buildCritters(); movers.firGeo = F.geo(); buildPlay(); bakePools();
}
/* ---------- 小火车：绕着冰湖一圈圈开 ---------- */
function buildTrain() {
  const wheels = (K, zs) => zs.forEach(z => [-1, 1].forEach(s => K.add(GEO.cylH, 0x2a2436, s * .52, .28, z, .27, .12, .27, { rz: Math.PI / 2 }).add(GEO.cylH, GOLD, s * .59, .28, z, .12, .04, .12, { rz: Math.PI / 2, g: 1 }))); movers.train = [];
  const mk = (f, len) => { const K = new Kit(); f(K); const g = new THREE.Group(); K.mesh(g); scene.add(g); movers.train.push({ g, len }); return g; };
  const loco = mk(K => { wheels(K, [-.8, 0, .8]); K.add(GEO.box, 0xb8203c, 0, .62, 0, .95, .3, 2.6).add(GEO.cylH, 0xc82844, 0, 1.15, .45, .46, 1.6, .46, { rx: Math.PI / 2, g: .4 }).add(GEO.cylH, GOLD, 0, 1.15, 1.27, .48, .1, .48, { rx: Math.PI / 2, g: 1 }).add(GEO.cylH, GOLD, 0, 1.15, .4, .475, .1, .475, { rx: Math.PI / 2, g: 1 }).add(GEO.cyl, 0x2a2436, 0, 1.85, .85, .16, .7, .16).add(GEO.cyl, GOLD, 0, 2.2, .85, .25, .14, .25, { g: 1 }).add(GEO.sph, GOLD, 0, 1.66, .2, .18, .2, .18, { g: 1 }).add(GEO.box, 0xb8203c, 0, 1.35, -.8, 1, 1.3, .9).add(GEO.box, 0xffc070, 0, 1.6, -.8, 1.03, .5, .55, { e: 1.4 }).add(GEO.box, 0x27409a, 0, 2.08, -.8, 1.25, .14, 1.15, { s: 1 }).add(GEO.sphL, 0xfff0c8, 0, 1.2, 1.36, .2, .2, .1, { e: 2.4 }).add(GEO.con8, GOLD, 0, .42, 1.5, .5, .5, .4, { rx: 1.2, g: .8 }); }, 0);
  [0x2f7a5a, 0x2a57b8, 0xe0a43c].forEach((c, i) => mk(K => { wheels(K, [-.6, .6]); K.add(GEO.box, c, 0, .85, 0, .98, .7, 2, { g: .15 }).add(GEO.box, GOLD, 0, 1.22, 0, 1.04, .08, 2.06, { g: 1 }); if (i === 1) K.add(GEO.sph, 0xf4f0ff, 0, 1.45, 0, .42, .42, .42, { s: .4 }).add(GEO.sph, 0xf4f0ff, 0, 2, 0, .3, .3, .3).add(GEO.con8, 0xff8a3c, 0, 2, .36, .06, .3, .06, { rx: Math.PI / 2 }).add(GEO.sphL, 0x1a1428, .1, 2.08, .27, .04).add(GEO.sphL, 0x1a1428, -.1, 2.08, .27, .04).add(GEO.cyl, 0x2a2040, 0, 2.36, 0, .2, .3, .2).add(GEO.cyl, 0x2a2040, 0, 2.24, 0, .32, .05, .32); else [[-.2, .5, .5, 0xc22a44], [.2, -.4, .55, 0xf0e4d0], [-.15, -.5, .4, 0x7a4ac8], [.22, .3, .42, 0x4aa8c8]].forEach(([x, z, s, h]) => K.add(GEO.box, h, x, 1.25 + s / 2, z, s, s, s).add(GEO.box, 0xffd27a, x, 1.25 + s / 2, z, s * 1.04, s * 1.04, s * .2, { g: .5 })); }, 2.35 + i * 2.3));
  addHit(loco, 1.8, 1.2, () => { movers.whistle = 1; AudioEngine.sfx("boom"); showToast("呜——圣诞小火车来了"); });
}
/* ---------- 天上：热气球和驯鹿雪橇 ---------- */
function deer(K, z, x) { const c = 0xb07a4a; K.add(GEO.sph, c, x, 0, z, .26, .3, .58).add(GEO.cylL, c, x, .4, z + .5, .13, .6, .13, { rx: .5 }).add(GEO.sph, c, x, .74, z + .74, .15, .16, .27).add(GEO.sphL, 0xff3a4a, x, .74, z + 1.02, .07, .07, .07, { e: 1.8 }).add(GEO.box, 0xc22a44, x, .1, z + .06, .56, .5, .2); [[.13, .4, .7], [-.13, .4, .5], [.13, -.4, -.7], [-.13, -.4, -.5]].forEach(([a, b, r]) => K.add(GEO.cylL, c, x + a, -.42, z + b * 1.35, .05, .62, .05, { rx: -r })); [-1, 1].forEach(s => K.add(GEO.cylL, 0xe8d0a0, x + s * .16, 1.08, z + .66, .03, .5, .03, { rz: -s * .5 }).add(GEO.cylL, 0xe8d0a0, x + s * .3, 1.2, z + .78, .025, .3, .025, { rx: .7 })); }
function buildAir() {
  movers.balloons = (NARROW ? [[-9, 21, -30, 1.1], [13, 27, -44, 1.3], [7, 16, -12, .6]] : [[-19, 18.5, -22, 1.25], [33, 23, -40, 1.6], [-38, 25, -46, 1.6]]).map(([x, y, z, s], i) => {
    const K = new Kit(), pal = [[0xd8385a, 0xfff2e2], [0x2a57b8, 0xffd27a], [0x7a4ac8, 0xffb8d0]][i]; for (let k = 0; k < 12; k++) { const g = new THREE.SphereGeometry(2, 3, 14, k / 12 * TAU, TAU / 12), a = g.attributes.position; for (let j = 0; j < a.count; j++) { const v = a.getY(j); if (v < 0) { const q = 1 + v * .24; a.setX(j, a.getX(j) * q); a.setZ(j, a.getZ(j) * q); a.setY(j, v * 1.22); } } g.computeVertexNormals(); K.add(g, pal[k % 2], 0, 3.4, 0, 1, 1, 1, { e: .3, g: .3 }); }
    K.add(GEO.box, 0x8a5a34, 0, -.2, 0, .8, .6, .8, { t: 2 }).add(torus(.45, .06), GOLD, 0, .15, 0, 1, 1, 1, { rx: Math.PI / 2, g: 1 }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => K.add(GEO.cylL, 0xd8c8a0, a * .38, .5, b * .38, .02, 1.2, .02)); K.add(GEO.sphL, 0xffd080, 0, .5, 0, .16, .3, .16, { e: 2.2 });
    const g = new THREE.Group(); K.mesh(g); const l = new Lamps(); l.add(0, .8, 0, 0xffb050, 2.6); for (let k = 0; k < 30; k++) { const a = k / 30 * TAU; l.add(Math.cos(a) * 2.03, 3.4, Math.sin(a) * 2.03, 0xffe0a0, .24); } l.mesh(g); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g); addHit(g, 2.3, 3, () => { burst(g.getWorldPosition(V3()), 90, 9, 3, [0xff8ab8, 0xffffff, 0xffd27a], .7); AudioEngine.sfx("pop"); }); return { g, y, p: rnd(TAU) };
  });
  const K = new Kit(); [[3.2, -.42], [3.2, .42], [5.1, -.42], [5.1, .42]].forEach(([z, x]) => deer(K, z, x)); K.add(GEO.cylL, 0xe8c070, 0, .1, 3, .025, 5, .025, { rx: Math.PI / 2, e: .8 });
  K.add(GEO.box, 0xb8203c, 0, .1, 0, 1.2, .55, 2.2, { g: .3 }).add(GEO.box, 0xb8203c, 0, .75, -.95, 1.2, .9, .25, { g: .3 }).add(GEO.cylH, 0xb8203c, 0, .32, 1.1, .4, 1.2, .4, { rz: Math.PI / 2, g: .3 }); [-1, 1].forEach(s => K.add(GEO.box, GOLD, s * .55, -.45, .1, .08, .08, 3, { g: 1 }).add(GEO.box, GOLD, s * .62, .4, 0, .06, .08, 2.2, { g: 1 }).add(torus(.4, .045, 2.4, 14), GOLD, s * .55, -.08, 1.55, 1, 1, 1, { ry: Math.PI / 2, rz: -.3, g: 1 })); K.add(GEO.sph, 0x8a2f4a, 0, .9, -.5, .62, .7, .6).add(torus(.3, .05, TAU, 24), GOLD, 0, .72, -1.09, 1, 1, 1, { g: 1 }).add(GEO.box, 0xffd98a, 0, .72, -1.09, .42, .05, .04, { e: 1.5 }).add(GEO.box, 0xffd98a, 0, .72, -1.09, .42, .05, .04, { e: 1.5, rz: 1.047 }).add(GEO.box, 0xffd98a, 0, .72, -1.09, .42, .05, .04, { e: 1.5, rz: -1.047 }).add(GEO.box, GOLD, 0, 1.2, -.98, 1.3, .1, .34, { g: 1 }).add(GEO.box, GOLD, 0, -.15, -1.02, 1.28, .1, .3, { g: 1 }); [-1, 1].forEach(s => K.add(GEO.box, GOLD, s * .6, .5, -1.02, .1, 1.4, .26, { g: 1 }).add(GEO.sphL, 0xffd080, s * .6, 1.36, -.98, .13, .13, .13, { e: 2 })); K.add(GEO.sph, 0xd02c40, 0, .85, .3, .42, .5, .38).add(GEO.sph, 0xffd8c0, 0, 1.5, .34, .25).add(GEO.sph, 0xffffff, 0, 1.36, .5, .25, .28, .16).add(GEO.con, 0xd02c40, 0, 1.85, .3, .25, .5, .25).add(GEO.sphL, 0xffffff, 0, 2.12, .3, .09);
  const g = new THREE.Group(); K.mesh(g); const l = new Lamps(); [[0, .74, 6.15, .8, 0xff6a5a], [-.6, 1.36, -1, 1.3, 0xffc070], [.6, 1.36, -1, 1.3, 0xffc070], [0, .2, 0, 1.6, 0xffc070], [0, .1, 3.5, 1, 0xffc070]].forEach(([x, y, z, s, c]) => l.add(x, y, z, c, s)); l.mesh(g); scene.add(g); movers.sleigh = g;
}
/* ---------- 小动物：点一下会跳起来说话 ---------- */
const SAY = { bunny: ["雪地里有星星掉下来", "跳三下，愿望就升空啦", "抱抱你，冬天不冷"], bear: ["热可可给你留了一杯", "今天也要被好好爱着", "圣诞快乐，抱一个！"], penguin: ["滑冰吗？我教你", "我排练了一整年的舞步", "帽子是新买的，好看吧"], snow: ["我只融化给你看", "鼻子可以借你啃一口", "一起等第一颗流星"], fox: ["许个愿，我帮你叼上天", "跟着星光走就到家了", "嘘，礼物在树后面"] };
function critter(kind, x, z, ry, s) {
  const K = new Kit(), eye = (dx, y, z0, r = .055) => [-1, 1].forEach(k => K.add(GEO.sphL, 0x140e1c, k * dx, y, z0, r).add(GEO.sphL, 0xffffff, k * dx + .02, y + .025, z0 + r * .75, r * .35, r * .35, r * .35, { e: 1 })), blush = (dx, y, z0) => [-1, 1].forEach(k => K.add(GEO.sphL, 0xff8aa8, k * dx, y, z0, .08, .05, .03)), scarf = (y, r, c) => { K.add(torus(r, .1, TAU, 20), c, 0, y, 0, 1, 1, 1, { rx: Math.PI / 2 }).add(GEO.box, c, r * .5, y - .22, r * .85, .16, .45, .08, { rz: .2 }); };
  if (kind === "snow") { K.add(GEO.sph, 0xf4f6ff, 0, .5, 0, .6, .55, .6).add(GEO.sph, 0xf4f6ff, 0, 1.25, 0, .43).add(GEO.con8, 0xff8a3c, 0, 1.25, .56, .07, .34, .07, { rx: Math.PI / 2 }).add(GEO.cylH, 0x2a2a58, 0, 1.6, 0, .46, .06, .46).add(GEO.cylH, 0x2a2a58, 0, 1.8, 0, .3, .4, .3).add(GEO.cylH, 0xd02c40, 0, 1.68, 0, .31, .1, .31); eye(.15, 1.36, .38); blush(.26, 1.2, .35); scarf(.95, .38, 0xd02c40); [.45, .65].forEach(y => K.add(GEO.sphL, 0x2a2436, 0, y, .59, .05)); [-1, 1].forEach(k => K.add(GEO.cylL, 0x5a3a24, k * .72, .85, 0, .03, .6, .03, { rz: k * -.95 })); }
  else if (kind === "bunny") { K.add(GEO.sph, 0xffffff, 0, .36, 0, .36, .38, .36).add(GEO.sph, 0xffffff, 0, .92, .04, .36, .33, .33).add(GEO.sphL, 0xffffff, 0, .3, -.36, .13); [-1, 1].forEach(k => K.add(GEO.sph, 0xffffff, k * .15, 1.42, 0, .09, .36, .07, { rz: -k * .16 }).add(GEO.sph, 0xffb0c8, k * .155, 1.42, .05, .05, .27, .03, { rz: -k * .16 }).add(GEO.sphL, 0xffffff, k * .18, .06, .22, .13, .09, .2)); eye(.14, .97, .34); blush(.23, .86, .31); K.add(GEO.sphL, 0xff9ab8, 0, .9, .37, .045, .03, .03); scarf(.63, .27, 0x3f7fe0); }
  else if (kind === "penguin") { K.add(GEO.sph, 0x2a3a78, 0, .55, 0, .42, .56, .4).add(GEO.sph, 0xffffff, 0, .5, .12, .32, .46, .32).add(GEO.sph, 0x2a3a78, 0, 1.08, 0, .34, .3, .32).add(GEO.sph, 0xffffff, 0, 1.04, .1, .27, .23, .25).add(GEO.con8, 0xffb03c, 0, 1.03, .38, .07, .17, .05, { rx: Math.PI / 2 }); eye(.12, 1.12, .32); blush(.2, 1, .3); [-1, 1].forEach(k => K.add(GEO.sph, 0x2a3a78, k * .43, .6, 0, .08, .33, .16, { rz: k * .4 }).add(GEO.sphL, 0xffb03c, k * .17, .04, .18, .15, .05, .2)); K.add(GEO.con, 0xd02c40, .04, 1.5, 0, .27, .5, .27, { rz: -.2 }).add(torus(.27, .07, TAU, 18), 0xffffff, 0, 1.28, 0, 1, 1, 1, { rx: Math.PI / 2 }).add(GEO.sphL, 0xffffff, .1, 1.76, 0, .09); scarf(.82, .3, 0xe0a43c); }
  else { const c = kind === "bear" ? 0xc89468 : 0xf08a3c, m = 0xfff0e0; K.add(GEO.sph, c, 0, .42, 0, .4, .44, .38).add(GEO.sph, m, 0, .4, .14, .27, .32, .28).add(GEO.sph, c, 0, 1.06, .02, .42, .37, .37).add(GEO.sph, m, 0, .96, .28, kind === "bear" ? .17 : .22, .13, .16).add(GEO.sphL, 0x2a1820, 0, 1.03, .44, .055, .04, .04); eye(.17, 1.13, .345); blush(.29, 1, .29); [-1, 1].forEach(k => { if (kind === "bear") K.add(GEO.sph, c, k * .3, 1.38, 0, .13, .13, .08).add(GEO.sphL, 0xffb8a0, k * .3, 1.38, .06, .08, .08, .04); else K.add(GEO.con8, c, k * .25, 1.46, 0, .15, .36, .09, { rz: -k * .2 }).add(GEO.con8, 0x4a2a20, k * .275, 1.57, 0, .07, .15, .06, { rz: -k * .2 }); K.add(GEO.sph, c, k * .38, .52, .1, .11, .22, .12, { rz: k * .5 }).add(GEO.sphL, c, k * .2, .07, .16, .15, .1, .21); }); if (kind === "fox") K.add(GEO.sph, c, .3, .4, -.5, .17, .2, .44, { rx: .5, ry: -.4 }).add(GEO.sph, m, .43, .6, -.82, .11, .13, .2, { rx: .5 }); scarf(.76, .3, kind === "bear" ? 0xd02c40 : 0x2f8a63); }
  const g = new THREE.Group(); K.mesh(g); g.position.set(x, gh(x, z), z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g); const o = { g, kind, y: g.position.y, ry, jump: 0, p: rnd(TAU), h: 1.9, i: 0 }; addHit(g, .95, .8, () => { o.jump = 1; say(o, SAY[kind][o.i++ % 3]); AudioEngine.sfx("pop"); burst(o.g.position.clone().setY(o.y + 1.9 * s), 22, 3.2, 3, [0xff8ab8, 0xffffff, 0xffd27a], .34); }); critters.push(o);
}
function buildCritters() {
  (NARROW ? [["bear", -4.7, 6.6, .25, 1.3], ["bunny", -2.7, 7.7, .1, 1.25], ["penguin", 2.7, 7.6, -.15, 1.3], ["fox", 4.6, 6.4, -.3, 1.3], ["snow", -8.2, 3.6, .6, 1.5], ["bunny", 7.8, 4.4, -.6, 1.15]]
    : [["bear", -7.3, 5.6, .45, 1.45], ["bunny", -5.4, 7.2, .3, 1.35], ["penguin", 5.6, 7, -.3, 1.4], ["fox", 7.6, 5.2, -.45, 1.45], ["snow", -9.8, .6, .8, 1.6], ["bunny", 9.4, 1.4, -.8, 1.25], ["penguin", 9.9, 3.6, -.7, 1.1], ["snow", 18.8, 6, -.9, 1.6]]).forEach(a => critter(...a));
}
const bubble = { o: null, until: 0 }, tmpV = V3();
function say(o, text) { bubble.o = o; bubble.until = time + 2.8; $("bubble").textContent = text; }
function updateBubble() {
  const el = $("bubble"), show = bubble.o && time < bubble.until && !document.body.classList.contains("casting"); el.style.opacity = show ? 1 : 0; if (!show) return;
  const g = bubble.o.g; tmpV.copy(g.position); tmpV.y += bubble.o.h * g.scale.x + .3; tmpV.project(camera); const w = el.offsetWidth, x = Math.min(innerWidth - w / 2 - 8, Math.max(w / 2 + 8, (tmpV.x + 1) / 2 * innerWidth)), y = Math.max(play.on ? 124 : 70, (1 - tmpV.y) / 2 * innerHeight); el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
}
function stepTown(dt) {
  const f = movers.ferris; f.boost = Math.max(0, (f.boost || 0) - dt / 6); f.a = (f.a || 0) + dt * (.12 + f.boost * .9); f.w.rotation.z = f.a; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Zx = V3(0, 0, 1), one = V3(1, 1, 1);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; M.compose(V3(Math.cos(a) * f.R, Math.sin(a) * f.R, 0), q.setFromAxisAngle(Zx, -f.a + Math.sin(time * 1.3 + i) * .05), one); f.cab.setMatrixAt(i, M); } f.cab.instanceMatrix.needsUpdate = true;
  const c = movers.carousel; c.boost = Math.max(0, (c.boost || 0) - dt / 6); c.a = (c.a || 0) + dt * (.35 + c.boost * 1.3); c.r.rotation.y = -c.a; const Y = V3(0, 1, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, R = i % 2 ? 3.4 : 2.7; M.compose(V3(Math.cos(a) * R, 1.75 + Math.sin(c.a * 4 + i * 1.7) * .32, Math.sin(a) * R), q.setFromAxisAngle(Y, -a), one); c.h.setMatrixAt(i, M); } c.h.instanceMatrix.needsUpdate = true;
  movers.whistle = Math.max(0, (movers.whistle || 0) - dt / 4); movers.ta = (movers.ta || .4) + dt * (.085 + movers.whistle * .2); movers.train.forEach(t => { const a = -movers.ta + t.len / 17 + 1.2; t.g.position.set(Math.cos(a) * 17, .32, Math.sin(a) * 17); t.g.rotation.y = Math.PI - a; });
  const L = movers.train[0].g.position; if (started && (movers.st = (movers.st || 0) + dt) > .13) { movers.st = 0; emit(L.x, 2.7, L.z, rnd(-.2, .2), rnd(1, 1.6), rnd(-.2, .2), 0x5a627a, rnd(.9, 1.5), 1.8, 0, -.15); }
  if (started && (movers.sm = (movers.sm || 0) + dt) > .32) { movers.sm = 0; const h = pick(houses); emit(h[0], h[1], h[2], rnd(.1, .4), rnd(.8, 1.2), 0, 0x3a4260, rnd(1.2, 1.9), 3, 0, -.1); }
  movers.balloons.forEach((b, i) => { b.g.position.y = b.y + Math.sin(time * .35 + b.p) * 1.1; b.g.rotation.y = time * .07 + i; });
  const sl = movers.sleigh, a = time * .15 + 2.2, R = NARROW ? 14 : 23, P = t => V3(Math.cos(t) * R, 18.5 + Math.sin(t * 2) * 1.8, Math.sin(t) * R * .8 - 8); if (!play.on) { sl.position.copy(P(a)); sl.lookAt(P(a + .05)); } sl.visible = S.uCast.value < .5;
  if (sl.visible && !play.on && started) for (let k = 0; k < 2; k++) emit(sl.position.x + rnd(-.4, .4), sl.position.y - .4, sl.position.z + rnd(-.4, .4), rnd(-.4, .4), rnd(-.3, .2), rnd(-.4, .4), pick([0xffd27a, 0xffffff, 0xff9ab8]), rnd(.18, .42), rnd(1.4, 2.6), pick([0, 0, 1]), .25);
  critters.forEach(o => { o.jump = Math.max(0, o.jump - dt * 1.1); const j = o.jump > 0 ? Math.abs(Math.sin(o.jump * Math.PI * 3)) * o.jump : 0; o.g.position.y = o.y + j * 1.5 + Math.abs(Math.sin(time * 1.7 + o.p)) * .05; o.g.rotation.y = o.ry + Math.sin(time * .7 + o.p) * .14 + (o.jump > .4 ? (1 - o.jump) / .6 * TAU : 0); const q = 1 - j * .0; o.g.rotation.z = Math.sin(time * 1.7 + o.p) * .05 * q; });
}
/* ============ 6. 照片：树上 / 爱心墙 / 环绕 / 天幕，一套相框四种站位 ============ */
const photos = []; let photoMode = "tree", heartG;
function drawFrame(g, img, i) {
  const gr = g.createLinearGradient(0, 0, 384, 480); gr.addColorStop(0, "#ffe9b0"); gr.addColorStop(.35, "#d99f45"); gr.addColorStop(.6, "#fff0c0"); gr.addColorStop(1, "#b87a2a"); g.fillStyle = gr; g.fillRect(0, 0, 384, 480); g.fillStyle = "#3a2410"; g.fillRect(19, 19, 346, 442);
  if (img) { const W0 = 338, H0 = 434, k = Math.max(W0 / img.width, H0 / img.height), w = W0 / k, h = H0 / k; g.drawImage(img, (img.width - w) / 2, (img.height - h) * .32, w, h, 23, 23, W0, H0); }
  else { const b = g.createLinearGradient(0, 23, 0, 457); const c = [["#1c2f6e", "#0c1230"], ["#5a2058", "#1c0c2c"], ["#124a58", "#081c2c"], ["#6a2a2a", "#240c18"]][i % 4]; b.addColorStop(0, c[0]); b.addColorStop(1, c[1]); g.fillStyle = b; g.fillRect(23, 23, 338, 434); g.strokeStyle = g.fillStyle = "#ffe2a0"; g.save(); g.translate(192, 225); const k = i % 4; if (k === 0) flake(g, 82, 7); else if (k === 1) { heartPath(g, 0, -4, 74); g.lineWidth = 7; g.stroke(); } else if (k === 2) { g.beginPath(); for (let j = 0; j <= 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 36 : 84; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.lineWidth = 7; g.lineJoin = "round"; g.stroke(); } else { g.beginPath(); g.arc(0, 0, 74, .6, 5.1); g.arc(34, -22, 62, 4.6, 1.05, true); g.closePath(); g.lineWidth = 7; g.lineJoin = "round"; g.stroke(); } g.restore(); }
}
const PG = new THREE.PlaneGeometry(1.6, 2);
function buildPolaroids() {
  photos.forEach(p => { scene.remove(p.m); const k = hits.indexOf(p.m); if (k >= 0) hits.splice(k, 1); p.m.material.map.dispose(); p.m.material.dispose(); }); photos.length = 0;
  const n0 = config.photos.length, n = n0 ? Math.min(14, Math.max(n0, n0 < 5 ? n0 * 2 : 8, 8)) : 9;
  for (let i = 0; i < n; i++) {
    const it = n0 ? config.photos[i % n0] : null, t = canvasTex(384, 480, g => drawFrame(g, null, i)); if (it) { const im = new Image(); im.onload = () => { drawFrame(t.image.getContext("2d"), im, i); t.needsUpdate = true; }; im.src = it.data; }
    const m = new THREE.Mesh(PG, new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent: true })); m.renderOrder = 3; m.position.set(0, 6, 0); scene.add(m); hits.push(m);
    const p = { m, i, n, r: Math.random(), hov: 0, k: 1 }; m.userData.fn = () => n0 ? openPhotoModal(i % n0) : (showToast("点「自定义」可以换成你自己的照片", 3000), burst(m.position.clone(), 40, 5, 1, [0xffd27a, 0xffffff], .4)); photos.push(p);
  }
}
const heartPt = a => [16 * Math.pow(Math.sin(a), 3) / 16, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + .12];
const HARC = (() => { const L = [0], N = 400; let p = heartPt(0); for (let i = 1; i <= N; i++) { const q = heartPt(i / N * TAU); L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); p = q; } return t => { const d = t * L[N]; let i = 0; while (i < N && L[i] < d) i++; return i / N * TAU; }; })();
function buildHeartWall() {
  heartG = new THREE.Group(); [[1.27, 0xff7fb8, .05], [1.35, 0xffd8f0, .028]].forEach(([k, c, th]) => { const pts = []; for (let i = 0; i < 160; i++) { const h = heartPt(i / 160 * TAU); pts.push(V3(h[0] * k, h[1] * k, 0)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 320, th / 5, 6, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: u(COL(c)), uK: u(0), uTime: S.uTime }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform vec3 uC;uniform float uK,uTime;void main(){float e=abs(v.x-.5)*2.;if(1.-e>uK*1.02)discard;float p=pow(fract(v.x*2.-uTime*.35),10.);gl_FragColor=vec4(uC*(1.15+p*2.),1.);}" })); heartG.add(m); }); heartG.visible = false; scene.add(heartG); noRefl.push();
}
const PT = V3(), PQ = new THREE.Quaternion(), qa = new THREE.Quaternion(), Yax = V3(0, 1, 0);
function camSpace(nx, ny, D, out) { const h = Math.tan(camera.fov * Math.PI / 360) * D; return out.set(nx * h * camera.aspect, ny * h, -D).applyMatrix4(camera.matrixWorld); }
function stepPhotos(dt) {
  const az = Math.atan2(camera.position.x, camera.position.z), mode = photoMode, wallR = NARROW ? 3.75 : 4.9; wall = ease(wall, mode === "heart" ? 1 : 0, 2.6, dt);
  heartG.visible = wall > .02; if (heartG.visible) { heartG.rotation.y = az; heartG.position.set(Math.sin(az) * 6.4, 6.7, Math.cos(az) * 6.4); heartG.scale.setScalar(wallR * (1 + beat * .025)); heartG.children.forEach(m => m.material.uniforms.uK.value = wall); }
  photos.forEach(p => {
    const { i, n, m } = p; let s = 1, rate = 3.2; PQ.copy(camera.quaternion);
    if (mode === "heart") { const h = heartPt(HARC(.035 + .93 * (i + .5) / n)); PT.set(h[0] * wallR, h[1] * wallR + 6.7, 6.4 + Math.sin(time * 1.2 + i) * .08).applyAxisAngle(Yax, az); s = (NARROW ? .82 : 1.08) * Math.min(1, 10.5 / n); }
    else if (mode === "orbit") { const up = i % 2, a = i / n * TAU + time * (up ? .22 : -.18), R = up ? 9.5 : 7.4; PT.set(Math.cos(a) * R, (up ? 12.5 : 5) + Math.sin(time + i) * .5, Math.sin(a) * R); s = 1.35; }
    else if (mode === "arc") { const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, q = NARROW ? .84 : .74; camSpace(t * q, (NARROW ? .72 : .82) - t * t * .26 + Math.sin(time * 1.1 + i) * .012, 15, PT); PQ.multiply(qa.setFromAxisAngle(V3(0, 0, 1), -t * .32)); s = (NARROW ? .62 : 1.02) * Math.min(1, 10 / n); rate = 5; }
    else if (mode === "spiral") { const t = (i / n + time * .05) % 1, a = t * TAU * 1.6 + time * .25, R = 7.6 - t * 3.6; PT.set(Math.cos(a) * R, 1.8 + t * 13.5, Math.sin(a) * R); s = 1.15 * Math.min(1, Math.sin(t * Math.PI) * 4); }
    else if (gal > .4) { const a = i / n * TAU + time * .1, R = 9.6; PT.set(Math.cos(a) * R, 6.4 + Math.sin(a + .5) * 2.4, Math.sin(a) * R); s = 1.2; }
    else { const h = .1 + .62 * ((i + .5) / n), a = i * 2.39996 + .35 + time * .07, R = treeR(h) * 1.0 + .5; PT.set(Math.cos(a) * R, 1.2 + h * (TREE_H - 1), Math.sin(a) * R); PQ.setFromAxisAngle(Yax, Math.PI / 2 - a).multiply(qa.setFromAxisAngle(V3(1, 0, 0), -.16)); s = .78 - h * .22; }
    p.hov = ease(p.hov, p === gesture.hover ? 1 : 0, 10, dt); s *= 1 + p.hov * .28; const e = 1 - Math.exp(-rate * (.7 + p.r * .7) * dt); m.position.lerp(PT, e); m.quaternion.slerp(PQ, e); p.k += (s - p.k) * e; m.scale.setScalar(p.k * (started ? 1 : .001)); m.material.depthTest = mode !== "arc" && mode !== "heart"; m.material.color.setScalar(mode === "tree" && gal < .4 ? .3 + .62 * Math.min(1, S.uWave.value / 8) : .95 + p.hov * .3);
  });
}

/* ============ 7. 粒子池与烟花 ============ */
const FX = { N: 6400, i: 0 }, fxC = COL(0);
function buildFX() {
  const N = FX.N; FX.p = new Float32Array(N * 3); FX.v = new Float32Array(N * 3); FX.c = new Float32Array(N * 4); FX.d = new Float32Array(N * 2); FX.l = new Float32Array(N); FX.L = new Float32Array(N); FX.g = new Float32Array(N); FX.tgt = new Array(N);
  FX.pts = new THREE.Points(geoFrom({ position: [FX.p, 3], aCol: [FX.c, 4], aD: [FX.d, 2] }), ptsMat(`attribute vec4 aCol;attribute vec2 aD;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);${PS("aD.x")}vCol=vec4(pow(aCol.rgb,vec3(1.7))*2.1,aCol.a*fd);vType=aD.y;}`)); FX.pts.material.depthTest = false; FX.pts.frustumCulled = false; FX.pts.renderOrder = 5; scene.add(FX.pts);
}
function emit(x, y, z, vx, vy, vz, hex, size, life, type = 0, grav = 0, tgt = null) {
  const i = FX.i = (FX.i + 1) % FX.N, j = i * 3; fxC.set(hex); FX.p[j] = x; FX.p[j + 1] = y; FX.p[j + 2] = z; FX.v[j] = vx; FX.v[j + 1] = vy; FX.v[j + 2] = vz; FX.c[i * 4] = fxC.r; FX.c[i * 4 + 1] = fxC.g; FX.c[i * 4 + 2] = fxC.b; FX.c[i * 4 + 3] = 1; FX.d[i * 2] = size; FX.d[i * 2 + 1] = type; FX.l[i] = FX.L[i] = life; FX.g[i] = grav; FX.tgt[i] = tgt;
}
function burst(o, n, sp, type, cols, size = .4, grav = 2) { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(-1, 1), s = Math.sqrt(1 - q * q), v = sp * rnd(.35, 1); emit(o.x, o.y, o.z, Math.cos(a) * s * v, q * v + sp * .3, Math.sin(a) * s * v, pick(cols), size * rnd(.5, 1.3), rnd(.8, 1.8), type < 0 ? pick([0, 1, 3]) : type, grav); } }
function stepFX(dt) {
  const drag = Math.exp(-1.7 * dt); let alive = 0;
  for (let i = 0; i < FX.N; i++) { if (FX.l[i] <= 0) continue; alive++; const j = i * 3; FX.l[i] -= dt; const T = FX.tgt[i], k = Math.max(0, FX.l[i] / FX.L[i]);
    if (T && FX.l[i] > 1.1) { let [x, y, z, cam] = T; if (cam) { const m = camera.matrixWorld.elements, a = x, b = y, c = z; x = m[0] * a + m[4] * b + m[8] * c + m[12]; y = m[1] * a + m[5] * b + m[9] * c + m[13]; z = m[2] * a + m[6] * b + m[10] * c + m[14]; } const e = 1 - Math.exp(-(cam && FX.L[i] - FX.l[i] > 1.2 ? 14 : 4.2) * dt); FX.p[j] += (x - FX.p[j]) * e; FX.p[j + 1] += (y - FX.p[j + 1]) * e; FX.p[j + 2] += (z - FX.p[j + 2]) * e; }
    else { FX.v[j] *= drag; FX.v[j + 1] = FX.v[j + 1] * drag - FX.g[i] * dt; FX.v[j + 2] *= drag; FX.p[j] += FX.v[j] * dt; FX.p[j + 1] += FX.v[j + 1] * dt; FX.p[j + 2] += FX.v[j + 2] * dt; }
    FX.c[i * 4 + 3] = FX.l[i] <= 0 ? 0 : (T ? Math.min(1, FX.l[i]) : Math.min(1, k * 1.8, (FX.L[i] - FX.l[i]) * 12 + .1)) * (.75 + .25 * Math.sin(time * 14 + i)); }
  FX.pts.visible = alive > 0; if (alive) { const a = FX.pts.geometry.attributes; a.position.needsUpdate = a.aCol.needsUpdate = a.aD.needsUpdate = true; }
}
const timers = [], after = (s, fn) => timers.push([time + s, fn]);
function screenPoint(nx, ny, dist) { return V3(nx, ny, .5).unproject(camera).sub(camera.position).normalize().multiplyScalar(dist).add(camera.position); }
const flash = (x, y, z, hex, k) => { S.uFlashP.value.set(x, y, z); S.uFlashC.value.set(hex).multiplyScalar(k); };
const LIGHTS = [0xffd27a, 0xff7fb0, 0x7fd0ff, 0xffffff, 0xb48aff, 0x7ff0c0];
function firework(nx, ny, kind, D = 42) {
  const end = screenPoint(nx, ny, D), up = V3(0, 1, 0).applyQuaternion(camera.quaternion), right = V3(1, 0, 0).applyQuaternion(camera.quaternion), c = pick(LIGHTS), c2 = pick(LIGHTS), T = .75, q0 = D / 24;
  for (let s = 0; s < 16; s++) after(s / 16 * T, () => { const q = 1 - Math.pow(1 - s / 16, 2); for (let k = 0; k < 3; k++) emit(end.x + rnd(-.15, .15), end.y - 9 * q0 * (1 - q), end.z, rnd(-.4, .4), -1, 0, 0xffe6b8, .4 * q0, .5); });
  after(T, () => { AudioEngine.sfx("boom"); flash(end.x, end.y * .7, end.z * .5, c, 1.1); const n = isMobile ? 170 : 270;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; let x, y, z = 0, q = Math.random() < .75 ? 1 : rnd(.4, 1);
      if (kind === "heart") [x, y] = heartPt(a); else if (kind === "star") { const f = (a * 5 / TAU) % 1, r = .45 + .55 * Math.abs(f * 2 - 1); x = Math.sin(a) * r; y = Math.cos(a) * r; } else if (kind === "ring") { x = Math.cos(a); y = Math.sin(a) * .35; q = i % 3 ? 1 : .45; if (i % 3 === 0) { x = Math.cos(a) * 1.0; y = Math.sin(a); } } else { const w = rnd(-1, 1), s = Math.sqrt(1 - w * w); x = Math.cos(a) * s; y = w; z = Math.sin(a) * s; q = rnd(.75, 1); }
      const v = up.clone().multiplyScalar(y).addScaledVector(right, x).multiplyScalar(8 * q * q0); v.z += z * 8 * q0; emit(end.x, end.y, end.z, v.x, v.y, v.z, i % 5 ? (i % 2 ? c : c2) : 0xffffff, rnd(.32, .62) * q0, rnd(1.4, 2.3), kind === "heart" && i % 3 === 0 ? 3 : i % 6 === 0 ? 1 : 0, 1.2 * q0); } });
}
function textFirework(str, ny = .44, cols = [0xffe2a0, 0xffffff, 0xffb8d0], hold = 4.2) {
  str = (str || "").trim() || "Merry Christmas"; const W0 = 1000, c = document.createElement("canvas"); c.width = W0; c.height = 240; const g = c.getContext("2d"), f = s => `${s}px "Great Vibes","Songti SC","STSong","Noto Serif SC","PingFang SC","Microsoft YaHei",serif`;
  let fs = 180; g.font = f(fs); const w = g.measureText(str).width; if (w > W0 - 50) { fs *= (W0 - 50) / w; g.font = f(fs); } g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(str, W0 / 2, 120); const d = g.getImageData(0, 0, W0, 240).data, P = []; for (let y = 0; y < 240; y += 3) for (let x = 0; x < W0; x += 3) if (d[(y * W0 + x) * 4 + 3] > 120) P.push([x - W0 / 2, 120 - y]); if (!P.length) return;
  const n = Math.min(isMobile ? 1900 : 3000, P.length), D = 16, hh = Math.tan(camera.fov * Math.PI / 360) * D, hw = hh * camera.aspect, tw = Math.min(g.measureText(str).width, W0), sc = Math.min(hw * (NARROW ? 1.45 : 1.7) / tw, hh * .42 / fs), step = P.length / n, o = camera.localToWorld(V3(0, hh * ny * .4, -D)); AudioEngine.sfx("gift");
  for (let i = 0; i < n; i++) { const q = P[Math.floor(i * step)], t = [q[0] * sc, hh * ny + q[1] * sc, -D, 1]; emit(o.x + rnd(-2, 2), o.y + rnd(-1, 1), o.z, rnd(-3, 3), rnd(-1, 3), rnd(-2, 2), pick(cols), Math.max(sc * 7.6, .075) * rnd(.8, 1.3), hold + rnd(0, .8), 0, 1.6, t); }
}
function fireworkShow() { if (fireworkShow.busy > time || casting) return; fireworkShow.busy = time + 4; const k = ["heart", "ball", "star", "ring", "ball"]; [[-.62, .5], [.6, .58], [0, .78], [-.3, .7], [.32, .45]].forEach(([x, y], i) => after(i * .32, () => firework(x + rnd(-.08, .08), y, k[i]))); after(1.7, () => textFirework(config.firework)); after(4.2, () => { firework(-.5, .55, "ring"); firework(.5, .6, "heart"); }); }

/* ============ 8. 大招 ============ */
let casting = null, rig = null, rollA = 0, mood = "aurora"; const homeAz = () => Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
// 运镜：关键帧 [时刻, 方位角, 仰角, 距离, 目标x, y, z, 视角, 侧倾]
function fly(keys, done) { const o = camera.position.clone().sub(controls.target), d = o.length(); rig = { t: 0, done, keys: [[0, homeAz(), Math.asin(o.y / d), d, ...controls.target.toArray(), camera.fov, 0], ...keys.map(k => [k[0], k[1], k[2], k[3] * (k[9] ? 1 : fitK), k[4], k[5], k[6], k[7] || FOV, k[8] || 0])] }; controls.enabled = false; }
const FOV = 45, fitK = NARROW ? 1.42 : 1, HOME = () => [.0, .085, 24, 0, NARROW ? 6.6 : 5.7, 0];
function stepRig(dt) {
  if (!rig) return; rig.t += dt; const K = rig.keys, n = K.length; let i = 0; while (i < n - 2 && rig.t > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], T = b[0] - a[0], t = Math.min(1, (rig.t - a[0]) / T), pa = K[Math.max(0, i - 1)], pb = K[Math.min(n - 1, i + 2)], v = [];
  for (let j = 1; j < 9; j++) { const m0 = i ? (b[j] - pa[j]) / (b[0] - pa[0]) * T : 0, m1 = i < n - 2 ? (pb[j] - a[j]) / (pb[0] - a[0]) * T : 0, t2 = t * t, t3 = t2 * t; v[j] = (2 * t3 - 3 * t2 + 1) * a[j] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * b[j] + (t3 - t2) * m1; }
  controls.target.set(v[4], v[5], v[6]); const c = Math.cos(v[2]); camera.position.set(v[4] + Math.sin(v[1]) * c * v[3], Math.max(.7, v[5] + Math.sin(v[2]) * v[3]), v[6] + Math.cos(v[1]) * c * v[3]); camera.lookAt(controls.target); if (camera.fov !== v[7]) { camera.fov = v[7]; camera.updateProjectionMatrix(); setPx(); } rollA = v[8]; if (rollA) camera.rotateZ(rollA);
  if (rig.t >= K[n - 1][0]) { const d = rig.done; rig = null; rollA = 0; controls.enabled = !play.on; if (play.on) { play.from = camera.position.clone(); play.fromT = controls.target.clone(); play.blend = 0; } if (d) d(); }
}
/* 法阵：四层画好的线稿，各转各的，从圆心向外“写”出来 */
let circle, beam, rings = [], nodes; const RUNE = "平安喜乐·万事胜意·岁岁年年·得偿所愿·";
function circleTex(k) {
  return canvasTex(1024, 1024, g => {
    g.translate(512, 512); g.strokeStyle = g.fillStyle = "#fff"; g.lineCap = "round"; const C = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }, at = (a, r, fn) => { g.save(); g.rotate(a); g.translate(0, -r); fn(); g.restore(); };
    if (k === 0) { C(500, 5); C(488, 2); C(408, 3); C(398, 1.5); g.font = '56px "STKaiti","KaiTi","Songti SC","Noto Serif SC",serif'; g.textAlign = "center"; g.textBaseline = "middle"; const T = RUNE + RUNE; for (let i = 0; i < T.length; i++) at(i / T.length * TAU, 448, () => g.fillText(T[i], 0, 0)); }
    if (k === 1) { C(496, 3); C(470, 8); for (let i = 0; i < 72; i++) at(i / 72 * TAU, 470, () => { g.lineWidth = i % 6 ? 2 : 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, i % 6 ? 20 : 44); g.stroke(); }); C(420, 2); for (let i = 0; i < 12; i++) at((i + .5) / 12 * TAU, 372, () => { C(34, 3); g.save(); if (i % 3 === 0) { g.lineWidth = 3; flake(g, 24, 3); } else if (i % 3 === 1) { heartPath(g, 0, -1, 19); g.lineWidth = 3; g.stroke(); } else { g.beginPath(); for (let j = 0; j <= 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2, r = j % 2 ? 10 : 23; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.lineWidth = 3; g.stroke(); } g.restore(); }); C(326, 2); }
    if (k === 2) { C(500, 3); [0, 1].forEach(j => { g.lineWidth = 5; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 3 * TAU + j * Math.PI / 3; g.lineTo(Math.sin(a) * 498, -Math.cos(a) * 498); } g.stroke(); g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 4; i++) { const a = i / 3 * TAU + j * Math.PI / 3; g.lineTo(Math.sin(a) * 462, -Math.cos(a) * 462); } g.stroke(); }); C(250, 6); C(236, 2); for (let i = 0; i < 6; i++) at(i / 6 * TAU, 498, () => { g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); }); }
    if (k === 3) { C(496, 4); g.save(); flake(g, 440, 13); g.restore(); for (let i = 0; i < 6; i++) at((i + .5) / 6 * TAU, 0, () => { g.lineWidth = 5; g.beginPath(); g.moveTo(0, -120); g.lineTo(34, -210); g.lineTo(0, -330); g.lineTo(-34, -210); g.closePath(); g.stroke(); }); }
  });
}
function buildSpellKit() {
  circle = new THREE.Group(); circle.visible = false; scene.add(circle); circle.ls = [[17, 0, .05], [12.9, 1, -.09], [9.6, 2, .16], [4.7, 3, -.3]].map(([r, k, sp], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: u(circleTex(k)), uK: u(0), uC: u(COL([0xffd890, 0xffc0f0, 0xffe6a8, 0xbfe6ff][i])), uTime: S.uTime }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 v;uniform sampler2D t;uniform vec3 uC;uniform float uK,uTime;void main(){vec2 q=v-.5;float a=texture2D(t,v).a,an=atan(q.y,q.x)/6.28318+.5,e=uK*1.15-an,on=smoothstep(0.,.04,e),hd=exp(-abs(e)*26.)*step(uK,.98);float b=texture2D(t,.5+q*.985).a+texture2D(t,.5+q*1.015).a;float g=max(0.,1.-length(q)*2.);gl_FragColor=vec4(uC*(a*(1.35+hd*4.)+b*.16+g*.05)*max(on,hd),1.);}" })); m.position.z = -i * .5; m.renderOrder = 4; circle.add(m); return { m, sp, k, d: i * .28 }; });
  circle.rotation.order = "YXZ"; circle.rotation.x = 1.02; nodes = new Lamps(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; nodes.add(Math.sin(a) * 9.4, Math.cos(a) * 9.4, -1, [0xff6a5a, 0xffd27a, 0x7ff0a0, 0x6ac8ff, 0xb48aff, 0xff9ad8][i], 6, .2); } nodes = nodes.mesh(circle);
  const BF = "varying vec2 v;uniform float uK,uTime,uW;uniform vec3 uC;uniform sampler2D tL;void main(){float e=pow(abs(sin(v.x*3.14159)),uW);float f=texture2D(tL,vec2(v.x*.12+uW*.01,v.y*.05+uTime*.55)).r*.6+texture2D(tL,vec2(v.x*.3,v.y*.11+uTime*1.1)).r*.4;float top=smoothstep(1.-uK,1.-uK+.05,v.y)*smoothstep(1.,.86,v.y);gl_FragColor=vec4(uC*e*(.35+f*1.1)*top,1.);}", BV = "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  // 光柱始终面向镜头，边缘柔、中间亮
  const mk = (w, h, c, W) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: u(0), uC: u(COL(c)), uW: u(W), uTime: S.uTime, tL }, vertexShader: BV, fragmentShader: BF })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; scene.add(m); return m; };
  beam = { core: mk(3.4, 34, 0xffffff, 7), halo: mk(12, 34, 0xffb8e0, 3), side: [0xff6a5a, 0xffd27a, 0x7ff0a0, 0x6ac8ff, 0xb48aff, 0xff9ad8].map((c, i) => { const m = mk(1.7, 34, c, 4); const a = i / 6 * TAU; m.position.set(Math.sin(a) * 9.4, 0, Math.cos(a) * 9.4); return m; }) };
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: u(1), uC: u(COL(0xffd890)) }, vertexShader: BV, fragmentShader: "varying vec2 v;uniform float uK;uniform vec3 uC;void main(){float r=length(v-.5)*2.;float a=smoothstep(.78,.97,r)*smoothstep(1.,.98,r);gl_FragColor=vec4(uC*a*(1.-uK)*1.6,1.);}" })); m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 4; scene.add(m); rings.push({ m, t: 9 }); }
  buildCreatures(); buildFlakes();
}
const shock = (y, hex, max = 34, dur = 1.5) => { const r = rings.reduce((a, b) => a.t / (a.dur || 1) > b.t / (b.dur || 1) ? a : b); Object.assign(r, { t: 0, max, dur }); r.m.position.y = y; r.m.material.uniforms.uC.value.set(hex); r.m.visible = true; };
const show = (o, k, rate = 3) => { o.tk = k; o.rate = rate; if (k > 0) o.visible = true; }, lives = [];
/* 星光生物：整只身体沿飞行路线弯曲，一只鲸、一只凤凰 */
let whale, phoenix;
function creature(N, fill, body, len) {
  const p = new Float32Array(N * 3), c = new Float32Array(N * 3), d = new Float32Array(N * 4); for (let i = 0; i < N; i++) { const o = fill(i / N); p.set(o.p, i * 3); const k = COL(o.c); c.set([k.r * (o.b || 1), k.g * (o.b || 1), k.b * (o.b || 1)], i * 3); d.set([o.s || .12, rnd(TAU), Math.random(), o.w || 0], i * 4); }
  const m = new THREE.Points(geoFrom({ position: [p, 3], aC: [c, 3], aD: [d, 4] }), ptsMat(`attribute vec3 aC;attribute vec4 aD;uniform float uK,uP,uR,uH,uAmp,uSc,uHv,uAz;vec3 path(float a){return vec3(cos(a)*uR,uH+sin(a*2.+.6)*uAmp,sin(a)*uR);}
    void main(){float s=-position.z,t=uTime;vec3 q=position;${body}float a=uP-q.z*-1.*(-1.)/uR;a=uP+q.z*uSc/uR;vec3 P=path(a),F=normalize(path(a+.02)-P),Rr=normalize(cross(F,vec3(0.,1.,0.))),Up=cross(Rr,F);float bank=.32;vec3 R2=Rr*cos(bank)+Up*sin(bank),U2=Up*cos(bank)-Rr*sin(bank);
    vec3 w=P+(R2*q.x+U2*q.y)*uSc;if(uHv>.001){vec3 tc=vec3(sin(uAz),0.,cos(uAz)),hr=vec3(cos(uAz),0.,-sin(uAz)),hf=normalize(vec3(0.,1.,0.)+tc*.32),hu=cross(hr,hf);vec3 hp=vec3(0.,uH+uSc*4.6+sin(t*1.8)*.5,0.)-tc*2.;w=mix(w,hp+(hr*q.x+hf*q.z+hu*q.y)*uSc,smoothstep(0.,1.,clamp(uHv*1.5-aD.z*.5,0.,1.)));}w+=(vec3(sin(aD.y*7.),cos(aD.y*5.),sin(aD.y*3.)))*(1.-uK)*(1.-uK)*16.;vec4 mv=viewMatrix*vec4(w,1.);${PS("aD.x*1.75", 60)}vCol=vec4(aC*1.55,fd*uK*(.62+.38*sin(t*(2.+aD.z*4.)+aD.y)));vType=aD.x>.3?1.:0.;}`, { uK: u(0), uP: u(0), uR: u(16), uH: u(12), uAmp: u(1.6), uSc: u(1), uHv: u(0), uAz: u(0) }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 4; m.len = len; scene.add(m); lives.push(m); return m;
}
function buildCreatures() {
  // 鲸：z 从 0（头）到 -15（尾）
  const prof = s => s < .12 ? 1.95 * Math.sqrt(1 - Math.pow(1 - s / .12, 2)) * .92 + .1 : 1.95 * Math.pow(1 - (s - .12) / .9, 1.25) + .16;
  whale = creature(isMobile ? 9000 : 13000, t => {
    if (t < .62) { const s = Math.pow(Math.random(), .85), a = rnd(TAU), r = prof(s), y = Math.sin(a), belly = y < -.25; const gr = belly && s < .5 && Math.abs(Math.sin(a * 17)) < .35; return { p: [Math.cos(a) * r * 1.08, y * r * (belly ? .92 : .86), -s * 15], c: belly ? (gr ? 0x3a6ad0 : 0xcfeaff) : pick([0x2f6cff, 0x4a9aff, 0x6a6aff, 0x49d0ff]), s: Math.random() < .03 ? rnd(.3, .42) : rnd(.09, .17), b: belly ? .8 : 1 }; }
    if (t < .76) { const k = Math.random() < .5 ? 1 : -1, e = Math.random(), w = rnd(-1, 1); return { p: [k * (1.5 + e * 4.4), -.75 - e * .8, -3.6 - e * 2.6 + w * (1 - e) * .95], c: pick([0x4a9aff, 0x9adcff, 0x6a7aff]), s: rnd(.09, .16), w: 1 + e }; }
    if (t < .87) { const k = Math.random() < .5 ? 1 : -1, e = Math.random(), w = rnd(-1, 1); return { p: [k * e * 2.7, .1, -14.6 - Math.sin(e * 1.9) * 1.5 + w * (1 - e * .8) * .7 - (1 - e) * .3], c: pick([0x6ac8ff, 0xb8e8ff, 0x7a7aff]), s: rnd(.09, .17) }; }
    if (t < .885) { const k = Math.random() < .5 ? 1 : -1, a = rnd(TAU); return { p: [k * 1.86, -.1 + Math.cos(a) * .13, -2.5 + Math.sin(a) * .16], c: 0xfff4d0, s: .24, b: 1.5 }; }
    const s = Math.random() * 1.9, a = rnd(TAU), r = 1 + Math.random() * 3.2; return { p: [Math.cos(a) * r, Math.sin(a) * r * .7, -3 - s * 14], c: pick([0xb48aff, 0x7fd0ff, 0xff9ad8, 0xffffff]), s: rnd(.06, .26), b: .7 };
  }, "float ss=s/15.;q.y+=sin(t*1.5-ss*3.4)*ss*ss*1.9;if(aD.w>.5){float e=aD.w-1.;q.y+=sin(t*1.5+.8)*e*1.7;}", 15);
  // 凤凰：羽翼一层层展开，尾羽拖得很长
  const FC = [0xff5a2a, 0xff8a2a, 0xffc04a, 0xfff0b8, 0xff3a5a];
  phoenix = creature(isMobile ? 10000 : 14000, t => {
    if (t < .13) { const s = Math.random(), a = rnd(TAU), r = .62 * Math.sin(Math.PI * Math.pow(s * .94 + .03, .7)); return { p: [Math.cos(a) * r, Math.sin(a) * r, -1.4 - s * 3.2], c: pick([0xffc04a, 0xfff0b8, 0xff8a2a]), s: rnd(.09, .16) }; }
    if (t < .18) { const s = Math.random(), a = rnd(TAU), r = .26 + (s > .8 ? .1 : 0); return { p: [Math.cos(a) * r, .15 + s * 1.15 + Math.sin(a) * r, -1.3 + s * 1], c: 0xffe09a, s: rnd(.08, .14) }; }
    if (t < .205) { const k = Math.floor(rnd(3)) - 1, e = Math.random(); return { p: [k * .2 * e, 1.5 + e * 1.1, -.5 - e * .9], c: pick([0xff3a5a, 0xffc04a]), s: .12 + (e > .92 ? .3 : 0) }; }
    if (t < .225) { const a = rnd(TAU), z = rnd(-1, 1), q = Math.sqrt(1 - z * z); return Math.random() < .25 ? { p: [rnd(-.05, .05), 1.28 - Math.random() * .1, .2 + rnd(.5)], c: 0xffe09a, s: .13 } : { p: [Math.cos(a) * q * .34, 1.3 + Math.sin(a) * q * .34, -.1 + z * .42], c: pick([0xfff0b8, 0xffc04a]), s: .13 }; }
    if (t < .64) { const k = Math.random() < .5 ? 1 : -1, cov = Math.random() < .35, f = Math.floor(rnd(24)), e = (f + .5) / 24, l = Math.pow(Math.random(), .8) * (cov ? .45 : 1), L = 1.5 + Math.sin(e * 2.1 + .35) * 3.3; const x = .35 + e * 5.2 + l * (.25 + e * 3.6) + rnd(-.09, .09) * (1 + l) + (cov ? rnd(-.2, .2) : 0); return { p: [k * x, .25 + rnd(-.05, .05), -1.7 + Math.sin(e * Math.PI) * .7 - l * L * (1 - e * .28) + rnd(-.08, .08)], c: l < .25 ? 0xfff0b8 : l < .55 ? pick([0xffc04a, 0xffa03a]) : pick([0xff5a2a, 0xff3a5a, 0xff7a2a]), s: rnd(.08, .15) + (l > .96 ? .22 : 0), w: 1 + e }; }
    if (t < .92) { const f = Math.floor(rnd(7)) - 3, l = Math.pow(Math.random(), .8), eye = l > .92; return { p: [f * (.12 + l * .62) + rnd(-.1, .1) * (eye ? 3 : 1), -.1 + rnd(-.1, .1) + Math.abs(f) * -.05, -4.4 - l * (11 - Math.abs(f) * 1.1)], c: eye ? pick([0x7fe0ff, 0xfff0b8]) : pick(FC), s: rnd(.08, .15) + (eye ? .12 : 0), w: 0 }; }
    const s = Math.random(); return { p: [rnd(-5, 5) * (.4 + s), rnd(-2, 2), -3 - s * 18], c: pick(FC), s: rnd(.06, .24), b: .8 };
  }, "float ts=max(s-4.4,0.);q.y+=sin(t*2.4-ts*.42+q.x*.8)*ts*.09;q.x+=sin(t*1.7-ts*.34)*ts*.05;if(aD.w>.5){float e=aD.w-1.;float fl=sin(t*3.6-e*1.5);q.y+=(fl*e*e*4.2+e*1.3)*(1.-uHv*.75);q.z+=uHv*(sin(e*2.3)*5.2+fl*e*1.9);q.x*=1.-abs(fl)*e*.16;}", 15);
}
let bigFlakes; function buildFlakes() {
  const n = 46; bigFlakes = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: u(canvasTex(256, 256, g => { g.translate(128, 128); g.strokeStyle = "rgba(190,228,255,.35)"; flake(g, 112, 15); g.strokeStyle = "#fff"; flake(g, 112, 5); })), uK: u(0) }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 v;uniform sampler2D t;uniform float uK;void main(){vec4 c=texture2D(t,v);gl_FragColor=vec4(vec3(.62,.85,1.)*c.a*c.rgb*uK*1.25,1.);}" }), n); bigFlakes.frustumCulled = false; bigFlakes.visible = false; bigFlakes.renderOrder = 4; bigFlakes.d = Array.from({ length: n }, () => [rnd(TAU), rnd(3, 17), rnd(24), rnd(.35, 1.25), rnd(-1, 1), rnd(TAU)]); scene.add(bigFlakes); lives.push(bigFlakes);
}
const FM = new THREE.Matrix4(), FQ = new THREE.Quaternion(), FE = new THREE.Euler();
function stepSpells(dt) {
  if (circle.visible) { circle.k = ease(circle.k || 0, circle.tk, circle.tk ? 1.5 : 4, dt); circle.ls.forEach(l => { l.m.rotation.z += l.sp * dt * (1 + (circle.spin || 0) * 5); l.m.material.uniforms.uK.value = Math.min(1, Math.max(0, circle.tk ? (circle.t - l.d) / 1.1 : circle.k)); l.m.material.uniforms.uK.value *= 1; }); circle.t += dt; circle.scale.setScalar(circle.tk ? 1 : 1 + (1 - circle.k) * .7); nodes.visible = circle.tk > 0 && circle.t > 1.2; circle.position.y += (circle.ty - circle.position.y) * (1 - Math.exp(-2.4 * dt)); if (!circle.tk && circle.k < .02) circle.visible = false; }
  [beam.core, beam.halo, ...beam.side].forEach(m => { if (!m.visible) return; const U = m.material.uniforms; U.uK.value = Math.min(1, Math.max(0, U.uK.value + dt * (m.tk ? 4.2 : 0))); m.o = ease(m.o === undefined ? 1 : m.o, m.tk ? 1 : 0, m.tk ? 20 : 2.6, dt); m.scale.x = m.o * (1 + Math.sin(time * 30) * .04); m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); if (!m.tk && m.o < .02) { m.visible = false; U.uK.value = 0; } });
  rings.forEach(r => { if (!r.m.visible) return; r.t += dt; const k = Math.min(1, r.t / r.dur); r.m.scale.setScalar(.5 + r.max * (1 - Math.pow(1 - k, 3))); r.m.material.uniforms.uK.value = k; if (k >= 1) r.m.visible = false; });
  lives.forEach(m => { if (!m.visible) return; const U = m.material.uniforms; U.uK.value = ease(U.uK.value, m.tk || 0, m.rate || 2, dt); if (!m.tk && U.uK.value < .02) m.visible = false; });
  if (whale.visible) whale.material.uniforms.uP.value -= dt * -.27; if (phoenix.visible) { const U = phoenix.material.uniforms; U.uP.value += dt * .62; U.uHv.value = ease(U.uHv.value, phoenix.hv || 0, 1.9, dt); }
  if (bigFlakes.visible) { bigFlakes.d.forEach(([a, R, h, s, w, p], i) => { const y = ((h - time * (.5 + s * .5)) % 24 + 24) % 24 + .5, b = a + time * .06 * w; FM.compose(PT.set(Math.cos(b) * R, y, Math.sin(b) * R), FQ.setFromEuler(FE.set(Math.sin(time * .5 + p) * .5, p + time * .4 * w, time * w * .5)), tmpV.set(s, s, s)); bigFlakes.setMatrixAt(i, FM); }); bigFlakes.instanceMatrix.needsUpdate = true; }
}
const SPELLS = {
  star: { name: "星辰法阵", sub: "把愿望写在天上", icon: "🌟", sky: "vortex", dur: 13.5 }, ice: { name: "极光冰华", sub: "让整个冬天为你绽放", icon: "❄️", sky: "ice", dur: 11.5 },
  fire: { name: "赤羽凤凰", sub: "带着暖意，飞过长夜", icon: "🔥", sky: "fire", dur: 12.5 }, whale: { name: "星海巨鲸", sub: "它游过银河，只为见你", icon: "🐋", sky: "deep", dur: 13.5 }
};
function title(a, b) { const e = $("spell-title"); $("spell-name").textContent = a; $("spell-sub").textContent = b; e.classList.remove("go"); void e.offsetWidth; e.classList.add("go"); }
function cast(k) {
  if (!started || casting || rig) return; const sp = SPELLS[k]; if (!sp) return; closePhoto(); $("spell-tray").classList.remove("open"); casting = k; document.body.classList.add("casting"); if (shape !== "tree") setShape("tree", true); S.uCast.tv = 1; title(sp.name, sp.sub); AudioEngine.sfx("morph"); const az = Math.round(homeAz() / TAU) * TAU, H = HOME(), end = () => { photoMode = shape === "heart" ? "heart" : "tree"; }, tree = V3(0, 7, 0);
  // 蓄力：光点从四周往树里收
  for (let i = 0; i < 34; i++) after(i * .035, () => { for (let j = 0; j < 7; j++) { const a = rnd(TAU), R = rnd(8, 15); emit(Math.cos(a) * R, rnd(.5, 12), Math.sin(a) * R, 0, 0, 0, pick(k === "fire" ? [0xffb04a, 0xff5a3a] : k === "star" ? [0xffd890, 0xd89aff] : [0x8ad8ff, 0xffffff]), rnd(.12, .3), 2, 0, 0, [0, 7, 0]); } });
  if (k === "star") {
    after(.5, () => skyTo("vortex")); fly([[1.5, az + .12, -.1, 26, 0, 13, 0, 54], [3.8, az - .1, -.33, 29, 0, 16.5, 0, 62, .04], [5, az, -.24, 31, 0, 13.5, 0, 64, 0], [6.4, az + .05, -.06, 34, 0, 12.5, 0, 60], [9.5, az + .45, .03, 33, 0, 11.5, 0, 56], [13.4, az, H[1], H[2], ...H.slice(3)]]);
    after(1.1, () => { Object.assign(circle, { visible: true, tk: 1, k: 1, t: 0, ty: 21.5, spin: 0 }); circle.rotation.y = az; circle.position.set(0, 32, 0); circle.updateMatrixWorld(); beam.side.forEach((m, i) => { const a = i / 6 * TAU, v = V3(Math.sin(a) * 9.4, Math.cos(a) * 9.4, -1).applyMatrix4(circle.matrixWorld); m.position.set(v.x, 0, v.z); m.scale.y = (v.y - 10.5) / 34; }); [beam.core, beam.halo].forEach(m => m.scale.y = 21 / 34); AudioEngine.sfx("gift"); }); beam.side.forEach((m, i) => after(2.9 + i * .14, () => { show(m, 1); m.o = 1; AudioEngine.sfx("tick"); }));
    after(3.9, () => circle.spin = 1); after(4.5, () => { [beam.core, beam.halo].forEach(m => { show(m, 1); m.o = 1; }); }); after(4.72, () => { zoomFx = 1; whiteFx = .3; flash(0, 5, 0, 0xffd0f0, 4.5); shake = 1; shock(.35, 0xffe2a0, 40, 1.7); shock(6, 0xff9ae8, 26, 1.3); AudioEngine.sfx("boom"); burst(tree, isMobile ? 420 : 760, 24, 1, [0xffe2a0, 0xffffff, 0xff9ae8, 0xb48aff], .5, 3); });
    after(5.1, () => { shock(.5, 0xb48aff, 46, 2); photoMode = "orbit"; burst(tree, 260, 17, 2, [0xdff2ff, 0xffffff], .85, .7); }); after(6.1, () => { [beam.core, beam.halo, ...beam.side].forEach(m => m.tk = 0); }); after(8, () => textFirework(config.title, .5, [0xffe2a0, 0xffffff, 0xffc0f0], 3.6)); after(6.4, () => { firework(-.7, .7, "ring"); firework(.7, .72, "ring"); }); after(8, () => { firework(-.5, .3, "ball"); firework(.55, .35, "star"); }); after(7.7, () => circle.tk = 0); after(10.4, () => { skyTo(mood); end(); });
  }
  if (k === "ice") {
    after(.3, () => skyTo("ice")); fly([[1.6, az - .5, .03, 20, 0, 6, 0, 50], [4, az - .15, .0, 28, 0, 10.8, 0, 56], [8.2, az + .3, -.02, 29, 0, 11, 0, 56], [11.4, az, H[1], H[2], ...H.slice(3)]]);
    after(1.3, () => { S.uIceT = 1; flash(0, 3, 0, 0x7fd0ff, 3.4); shock(.3, 0x9adcff, 34, 1.8); show(bigFlakes, 1, 1.6); AudioEngine.sfx("boom"); growIce(1); }); after(1.8, () => { shock(.3, 0xffffff, 26, 1.8); for (let q = 0; q < 24; q++) after(q * .05, () => { const R = 2 + q * .7; for (let j = 0; j < 16; j++) { const a = j / 16 * TAU + q * .1; emit(Math.cos(a) * R, .3, Math.sin(a) * R, 0, rnd(3, 8), 0, pick([0xbfe8ff, 0xffffff]), rnd(.2, .5), rnd(1, 2), pick([0, 1, 2]), 2.4); } }); });
    after(2.6, () => photoMode = "arc"); after(3.4, () => textFirework(config.firework, .32, [0xd8f2ff, 0xffffff, 0x9adcff], 4.2)); after(5, () => { firework(-.8, .35, "star"); firework(.8, .35, "star"); }); after(8.6, () => { S.uIceT = 0; show(bigFlakes, 0, 1.4); growIce(0); skyTo(mood); end(); });
  }
  if (k === "fire") {
    after(.3, () => skyTo("fire")); phoenix.material.uniforms.uP.value = -az + Math.PI * .5 - 4.6; Object.assign(phoenix.material.uniforms.uR, { value: 11.5 }); phoenix.material.uniforms.uH.value = 14; phoenix.material.uniforms.uAmp.value = 2.4; phoenix.material.uniforms.uSc.value = NARROW ? .95 : 1.6; phoenix.material.uniforms.uHv.value = 0;
    fly([[1.6, az + .3, -.05, 27, 0, 10, 0, 54], [4.4, az + .1, -.2, 31, 0, 14.5, 0, 61, -.03], [8.6, az - .22, -.15, 33, 0, 14, 0, 60, .02], [12.4, az, H[1], H[2], ...H.slice(3)]]);
    after(.9, () => { show(phoenix, 1, 1.7); flash(0, 9, 0, 0xff8a3a, 3.2); shock(1, 0xff9a4a, 32, 1.8); AudioEngine.sfx("boom"); burst(V3(0, 8, 0), isMobile ? 300 : 520, 19, 0, [0xff5a2a, 0xffc04a, 0xfff0b8], .55, .4); }); phoenix.material.uniforms.uAz.value = az; phoenix.hv = 0; after(3.1, () => phoenix.hv = 1); after(4.3, () => { flash(0, 14, 2, 0xffa04a, 2.6); shock(1, 0xffc070, 38, 2); AudioEngine.sfx("boom"); }); after(1.8, () => photoMode = "spiral");
    for (let i = 0; i < 70; i++) after(1.5 + i * .1, () => { for (let j = 0; j < 5; j++) { const a = rnd(TAU), R = rnd(1, 14); emit(Math.cos(a) * R, rnd(0, 3), Math.sin(a) * R, rnd(-.5, .5), rnd(2, 5), rnd(-.5, .5), pick([0xff5a2a, 0xffa03a, 0xffe09a]), rnd(.1, .3), rnd(1.6, 3), 0, -.6); } });
    after(8.7, () => textFirework(config.title, .55, [0xffe2a0, 0xffb04a, 0xffffff], 2.8)); after(6.2, () => { firework(-.7, .5, "heart"); firework(.7, .55, "ball"); flash(0, 9, 0, 0xffa04a, 2); }); after(9.2, () => { show(phoenix, 0, 1.6); burst(V3(0, 13, 0), 420, 15, 1, [0xffc04a, 0xfff0b8, 0xff5a3a], .5, 1.2); skyTo(mood); end(); });
  }
  if (k === "whale") {
    after(.3, () => skyTo("deep")); const U = whale.material.uniforms; U.uR.value = NARROW ? 11.5 : 17; U.uH.value = NARROW ? 21 : 20.5; U.uAmp.value = 1.2; U.uSc.value = NARROW ? 1.05 : 1.95; U.uP.value = -az - Math.PI * .12 - 1.9; fly([[2, az + .2, -.1, 29, 0, 13.5, 0, 58], [6, az - .1, -.22, 33, 0, 15.5, 0, 61, .03], [10, az - .3, -.13, 33, 0, 14.5, 0, 59, -.02], [13.4, az, H[1], H[2], ...H.slice(3)]]);
    after(1, () => { show(whale, 1, 1.1); flash(0, 12, 0, 0x4a9aff, 2.4); AudioEngine.sfx("gift"); }); after(2.2, () => photoMode = "orbit"); for (let i = 0; i < 44; i++) after(1.4 + i * .19, () => { const x = rnd(-34, 34), y = rnd(24, 36); const v = [-15, -9, 0], z = rnd(-34, -14); for (let j = 0; j < 7; j++) emit(x + j * .55, y + j * .33, z, v[0], v[1], v[2], j ? pick([0x7fc8ff, 0xb48aff]) : 0xffffff, .62 - j * .06, 1.9 - j * .1, j ? 0 : 1, 0); });
    after(4.6, () => { textFirework(config.firework, .72, [0xbfe4ff, 0xffffff, 0xd8b8ff], 4.4); shock(.3, 0x6ab8ff, 36, 2); }); after(7.4, () => { flash(0, 12, 0, 0x8a8aff, 2); burst(V3(0, 13, 0), 300, 16, 0, [0x8ad8ff, 0xb48aff, 0xffffff], .5, .5); }); after(10.4, () => { show(whale, 0, 1.2); skyTo(mood); end(); });
  }
  after(sp.dur, () => { casting = null; S.uCast.tv = 0; document.body.classList.remove("casting"); });
}
/* 冰柱从湖面升起 */
let spikes; function growIce(on) { if (!spikes) { const K = new Kit(); for (let i = 0; i < 64; i++) { const a = i / 64 * TAU + rnd(.05), R = 9 + (i % 3) * 1.4 + rnd(.6), h = rnd(1.4, 4.6) * (i % 3 === 1 ? 1 : .6); if (Math.abs(Math.sin(a) - 1) < .14) continue; K.at(Math.cos(a) * R, -.1, Math.sin(a) * R, 0, 1, Math.sin(a) * .32, -Math.cos(a) * .32, () => K.add(new THREE.CylinderGeometry(.04, .3, h, 5), pick([0x7fc8ff, 0xa8e0ff, 0x6ab0ff]), 0, h / 2, 0, 1, 1, 1, { e: .55, g: 1.5 })); } spikes = K.mesh(); spikes.scale.y = .001; } spikes.visible = true; spikes.tk = on; }
/* ============ 10. 照片弹窗与压缩 ============ */
let currentPhoto = 0;
function openPhotoModal(i) {
  const n = config.photos.length; if (!n) return showToast("还没有照片，点「自定义」添加吧");
  currentPhoto = (i + n) % n; const it = config.photos[currentPhoto];
  $("modal-photo-img").src = it.data; $("modal-photo-caption").textContent = it.name || "美好瞬间";
  $("photo-modal").classList.add("open"); AudioEngine.sfx("pop");
  const pol = $("polaroid"); pol.style.setProperty("--tilt", rnd(-4, 4).toFixed(1) + "deg"); pol.classList.remove("deal"); void pol.offsetWidth; pol.classList.add("deal");
}
async function compressImage(file, max = 900) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", .8);
  } finally { URL.revokeObjectURL(url); }
}
function renderPhotoPreviews() {
  $("photo-count-badge").textContent = `${config.photos.length} 张`; const grid = $("photo-preview-grid"); grid.textContent = "";
  config.photos.forEach((p, i) => {
    const d = document.createElement("div"); d.className = "relative rounded-lg overflow-hidden";
    const im = new Image(); im.src = p.data; im.alt = p.name || ""; im.className = "w-full aspect-square object-cover";
    const b = document.createElement("button"); b.className = "absolute top-0 right-0 w-8 h-8 bg-black/60 text-white text-xs rounded-bl-lg"; b.textContent = "✕"; b.setAttribute("aria-label", "删除这张照片");
    b.onclick = () => { config.photos.splice(i, 1); renderPhotoPreviews(); buildPolaroids(); }; const cap = document.createElement("input"); cap.className = "cap"; cap.value = p.name || ""; cap.placeholder = "写一句话"; cap.maxLength = 24; cap.setAttribute("aria-label", "照片说明"); cap.oninput = () => p.name = cap.value; d.append(im, b, cap); grid.appendChild(d);
  });
}

/* ============ 10b. 导出单文件 ============ */
function buildExportHTML() {
  // 转义 < 和行分隔符，保证任何祝福语都不会破坏脚本
  const json = JSON.stringify(Object.assign({}, config, { isExported: true })).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const open = '<script id="gift-config-script">', a = PRISTINE_HTML.indexOf(open) + open.length, b = PRISTINE_HTML.indexOf("</" + "script>", a);
  if (SITE) return (PRISTINE_HTML.slice(0, a) + "window.__GIFT_CONFIG__ = " + json + ";" + PRISTINE_HTML.slice(b)); // 仍是站内版，可直接替换线上的 index.html
  return PRISTINE_HTML.slice(0, a) + "window.__GIFT_CONFIG__ = " + json + ";" + PRISTINE_HTML.slice(b);
}
async function exportSingleFileHTML() {
  if (HOSTED) {
    try {
      const dl = window.claude && await window.claude.use("downloads"); if (!dl) return showToast("这里不能下载文件，请用电脑浏览器打开链接再导出", 4000);
      PRISTINE_HTML = await (await fetch("template.txt")).text();
      await dl.save({ filename: "christmas-gift.html", data: new Blob([buildExportHTML()], { type: "text/html" }) }); showToast("已导出 christmas-gift.html");
    } catch (e) { showToast("没有导出成功，可以再点一次试试", 3600); }
    return;
  }
  const blob = new Blob([buildExportHTML()], { type: "text/html;charset=utf-8" }), url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; const fn = SITE ? "gift.html" : "christmas-town.html"; a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  showToast(`已导出 ${fn}（${(blob.size / 1048576).toFixed(1)} MB）`, 3600);
}

/* ============ 11. 摄像头手势（点开后才加载 MediaPipe） ============ */
const gesture = { on: false, busy: false, stream: null, hands: null, lastX: null, cand: "", n: 0, px: .5, py: .5, pointAt: -1e9, trail: [], swipeAt: 0, hover: null, dwell: 0, done: null, armed: 0, charge: 0, last: "", since: 0, fired: false };
const isPointing = () => gesture.on && performance.now() - gesture.pointAt < 400 && !$("photo-modal").classList.contains("open");
function swipe(x, now) {
  const t = gesture.trail; t.push([now, x]); while (now - t[0][0] > 450) t.shift();
  const d = x - t[0][1]; if (Math.abs(d) < .2 || now - gesture.swipeAt < 900) return;
  // 摄像头画面是镜像的：x 变大表示手往左挥，翻到下一张
  gesture.swipeAt = now; gesture.trail = []; stopMemories(); openPhotoModal(currentPhoto + (d > 0 ? 1 : -1));
}
function updatePointing(dt) {
  const cur = $("hand-cursor"), on = isPointing(); cur.classList.toggle("show", on);
  if (!on) { gesture.hover = gesture.done = null; gesture.dwell = 0; }
  else {
    const x = gesture.px * innerWidth, y = gesture.py * innerHeight; let best = null, bd = Math.max(70, innerHeight * .11);
    // 指到屏幕左右边缘时转动场景，露出背面的照片
    if (gesture.px < .12 || gesture.px > .88) spin += (gesture.px < .5 ? -1 : 1) * dt * .9;
    photos.forEach(p => {
      if (shape === "tree" && tmpV.copy(p.m.position).setY(0).normalize().dot(PT.copy(camera.position).setY(0).normalize()) < .25) return;
      tmpV.copy(p.m.position).project(camera); const d = Math.hypot((tmpV.x + 1) / 2 * innerWidth - x, (1 - tmpV.y) / 2 * innerHeight - y) * (p === gesture.hover ? .65 : 1);
      if (d < bd) { bd = d; best = p; }
    });
    if (best !== gesture.hover) { gesture.hover = best; gesture.dwell = 0; if (best) AudioEngine.sfx("tick"); }
    if (best !== gesture.done) gesture.done = null;
    if (best && !gesture.done) { gesture.dwell += dt; if (gesture.dwell >= 1) { gesture.dwell = 0; gesture.done = best; gesture.trail = []; gesture.swipeAt = performance.now(); best.m.userData.fn(); } }
    cur.style.transform = `translate(${x}px,${y}px)`; cur.style.setProperty("--p", gesture.dwell * 100 + "%");
  }
}
const loadScript = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("load")); }; document.head.appendChild(s); });
function classifyHand(lm) {
  const d = (a, b) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y), up = [[8, 6], [12, 10], [16, 14], [20, 18]].map(([t, p]) => d(t, 0) > d(p, 0) * 1.15), n = up.filter(Boolean).length;
  const hand = d(0, 9); if (n === 0 && lm[4].y < lm[3].y && lm[3].y < lm[2].y && Math.min(lm[5].y, lm[6].y) - lm[4].y > hand * .35) return "thumb";
  if (up[0] && up[1] && !up[2] && !up[3]) return "heart"; if (up[0] && n === 1) return "point"; return n >= 3 ? "galaxy" : n === 0 ? "tree" : "";
}
// 握拳画圈：累计拳头绕中心转过的角度，转满大半圈就蓄力成功
function trackCircle(x, y, now) {
  const c = gesture.circ || (gesture.circ = []); if (c.length && now - c[c.length - 1][0] > 500) c.length = 0; c.push([now, x, y * .75]); while (now - c[0][0] > 2600) c.shift(); if (c.length < 8) return 0;
  let mx = 0, my = 0; c.forEach(p => { mx += p[1] / c.length; my += p[2] / c.length; }); let sum = 0, rr = 0; for (let i = 0; i < c.length; i++) { rr += Math.hypot(c[i][1] - mx, c[i][2] - my) / c.length; if (i) { let a = Math.atan2(c[i][2] - my, c[i][1] - mx) - Math.atan2(c[i - 1][2] - my, c[i - 1][1] - mx); if (a > Math.PI) a -= TAU; if (a < -Math.PI) a += TAU; sum += a; } }
  return rr > .045 ? Math.min(1, Math.abs(sum) / 5) : 0;
}
function onHand(k, lm, now) { // 手势要稳住 0.3 秒才算数
  if (k === "tree") { const p = trackCircle(lm[9].x, lm[9].y, now); gesture.charge = Math.max(p, now < gesture.armed ? 1 : 0); if (p >= 1 && !(now < gesture.armed)) { gesture.armed = now + 2600; AudioEngine.sfx("gift"); showToast("蓄力完成，张开手！"); } }
  if (k !== gesture.last) { gesture.last = k; gesture.since = now; gesture.fired = false; }
  if (gesture.fired || now - gesture.since < (k === "galaxy" && now < gesture.armed ? 90 : 300)) return; gesture.fired = true;
  if (k === "galaxy" && now < gesture.armed) { gesture.armed = 0; if (gesture.circ) gesture.circ.length = 0; return play.on ? castPlay("star") : cast("star"); }
  if (casting) return; if (k === "thumb") fireworkShow(); else if (k === "tree" || k === "galaxy" || k === "heart") setShape(k);
}
function stopGesture() {
  gesture.on = false; if (gesture.stream) gesture.stream.getTracks().forEach(t => t.stop()); gesture.stream = null;
  $("camera-box").classList.add("hidden"); $("gesture-btn-label").textContent = "手势控制"; $("gesture-help").classList.add("hidden");
}
async function toggleGesture() {
  if (gesture.busy) return; if (gesture.on) { stopGesture(); return showToast("手势控制已关闭"); }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return showToast("这个浏览器不支持摄像头，用鼠标或触屏也能玩", 3600);
  gesture.busy = true; const video = $("gesture-video"), cv = $("gesture-canvas"), g = cv.getContext("2d"), badge = $("gesture-badge");
  try {
    gesture.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: 320, height: 240 } });
    video.srcObject = gesture.stream; await video.play(); cv.width = 240; cv.height = 180; $("camera-box").classList.remove("hidden"); badge.textContent = "正在加载手势模型";
    const base = HOSTED || SITE ? "hands/" : "https://cdn.jsdelivr.net/npm/@mediapipe/hands/";
    if (typeof Hands === "undefined") await loadScript(base + "hands.js");
    if (!gesture.hands) {
      gesture.hands = new Hands({ locateFile: f => base + f }); gesture.hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: .6, minTrackingConfidence: .55 });
      gesture.hands.onResults(r => {
        if (!gesture.on) return; g.drawImage(video, 0, 0, 240, 180); const lm = r.multiHandLandmarks && r.multiHandLandmarks[0];
        if (!lm) { gesture.lastX = null; badge.textContent = "把手放到镜头前"; return; }
        g.fillStyle = "#ffd27a"; lm.forEach(p => { g.beginPath(); g.arc(p.x * 240, p.y * 180, 3, 0, TAU); g.fill(); });
        const k = classifyHand(lm); gesture.n = k && k === gesture.cand ? gesture.n + 1 : 0; gesture.cand = k;
        const now = performance.now(), viewing = $("photo-modal").classList.contains("open"), busy = $("settings-modal").classList.contains("open");
        if (viewing) { // 看照片时：挥手翻页，握拳关闭
          swipe(lm[9].x, now); if (gesture.n === 4 && k === "tree") closePhoto();
          badge.textContent = k === "tree" ? "握拳：关闭照片" : "左右挥手翻页，握拳关闭"; gesture.lastX = null; return;
        }
        gesture.trail = [];
        if (k === "point" && !busy) { // 食指当光标；活动范围放大，手不用伸到画面边缘
          const x = Math.min(1, Math.max(0, (.85 - lm[8].x) / .7)), y = Math.min(1, Math.max(0, (lm[8].y - .1) / .6)), s = now - gesture.pointAt > 500 ? 1 : .4;
          gesture.px += (x - gesture.px) * s; gesture.py += (y - gesture.py) * s; gesture.pointAt = now; gesture.lastX = null; badge.textContent = "指住照片 1 秒打开"; return;
        }
        if (!busy) onHand(k, lm, now); const armed = now < gesture.armed;
        badge.textContent = armed ? "蓄力完成，张开手！" : k === "tree" && gesture.charge > .25 ? `画圈蓄力 ${Math.round(gesture.charge * 100)}%` : { tree: "握拳：聚成树", galaxy: "张开：星河", heart: "比耶：照片墙", thumb: "点赞：放烟花" }[k] || "识别中";
        if (k === "galaxy" && gesture.lastX !== null && Math.abs(lm[9].x - gesture.lastX) > .015) spin += (gesture.lastX - lm[9].x) * 2.2; gesture.lastX = lm[9].x;
      });
    }
    gesture.on = true; $("gesture-btn-label").textContent = "关闭手势"; $("gesture-help").classList.remove("hidden");
    (async function loop() { if (!gesture.on) return; try { if (video.readyState >= 2) await gesture.hands.send({ image: video }); } catch (e) { stopGesture(); return showToast("手势模型加载失败，请检查网络", 3600); } requestAnimationFrame(loop); })();
  } catch (e) { stopGesture(); showToast(e.message === "load" ? "手势模型加载失败，请检查网络" : "没有拿到摄像头权限，用鼠标或触屏也能玩", 3600); }
  finally { gesture.busy = false; }
}

/* ============ 9. 光影、初始化与主循环 ============ */
let canFloat = false, zoomFx = 0, whiteFx = 0, shake = 0; S.uIceT = 0; S.uCast.tv = 0;
const SKIES = { // 天顶、中段、地平线、极光两色、雾、月光、天光、地光、极光强度、火云、漩涡
  aurora: [0x050a24, 0x0c2350, 0x1d5a72, 0x2af0a0, 0x3a7aff, 0x16405e, 0x8fb4f0, 0x2a4a80, 0x101a38, 1.25, 0, 0], rose: [0x0c0828, 0x2c1658, 0x8a3a86, 0xff6ac8, 0x7a5aff, 0x4a2a66, 0xb0a8f0, 0x4a3a86, 0x201438, 1.05, 0, 0],
  sunset: [0x140c34, 0x4a1c5c, 0xe0623c, 0xff8a5a, 0xd04aa8, 0x6a3450, 0xd8b0c8, 0x5a3c70, 0x2c1830, .5, .38, 0], snow: [0x040a20, 0x0c2050, 0x2c569a, 0x4ab8ff, 0x6a7aff, 0x1c3a70, 0xa0c4ff, 0x30508e, 0x121e40, .55, 0, 0],
  vortex: [0x0a0424, 0x2a0e5a, 0xa8589a, 0xff8ae0, 0x9a6aff, 0x3e2468, 0xc8a8ff, 0x4a3490, 0x1c1240, .5, 0, 1], ice: [0x06143c, 0x1a4a9c, 0x7cc0ee, 0xbfeaff, 0x6a9aff, 0x3a72b0, 0xd0e8ff, 0x4a7cc0, 0x1c3464, 1.7, 0, 0],
  fire: [0x0c0418, 0x3a0c2a, 0xb84418, 0xff6a4a, 0xff3a8a, 0x481c2c, 0xe09a88, 0x4c2a48, 0x241020, .2, .5, 0], deep: [0x030618, 0x0a1450, 0x2a4ab0, 0x4a8aff, 0xb06aff, 0x14245c, 0x9ab8ff, 0x2a4494, 0x0e1638, 1.8, 0, 0]
};
const skyT = {}; let skyRate = 1.4;
function skyTo(n, now) { const v = SKIES[n], K = ["uTop", "uMid", "uHor", "uA1", "uA2"]; K.forEach((k, i) => skyT[k] = COL(v[i])); skyT.fog = COL(v[5]); skyT.moon = COL(v[6]).multiplyScalar(.62); skyT.sa = COL(v[7]); skyT.ga = COL(v[8]); skyT.n = [v[9], v[10], v[11]]; if (now) stepSky(1e3); }
function stepSky(dt) { const e = 1 - Math.exp(-skyRate * dt); ["uTop", "uMid", "uHor", "uA1", "uA2"].forEach(k => SKY[k].value.lerp(skyT[k], e)); S.uFogC.value.lerp(skyT.fog, e); S.uMoonC.value.lerp(skyT.moon, e); S.uSkyA.value.lerp(skyT.sa, e); S.uGrdA.value.lerp(skyT.ga, e); ["uAur", "uFire", "uVor"].forEach((k, i) => SKY[k].value += (skyT.n[i] - SKY[k].value) * e); stars.material.uniforms.uStar.value = 1 - SKY.uFire.value * .7 - SKY.uVor.value * .5; moonSp.material.opacity = 1 - SKY.uVor.value * .85; }
function setMood(k, quiet) { config.theme = mood = k; skyTo(k); applyTextAndThemeUI(); if (!quiet) { AudioEngine.sfx("morph"); title(THEMES[k].label, THEMES[k].sub); shock(.35, THEMES[k].c, 40, 2); } }
const LEVELS = [{ px: 2.4e6, refl: .45, aa: 2, part: 1, sp: 1, bloom: true, sky: 3 }, { px: 1.6e6, refl: .33, aa: 0, part: .75, sp: .85, bloom: true, sky: 3 }, { px: 1.05e6, refl: 0, aa: 0, part: .5, sp: .65, bloom: true, sky: 4 }, { px: .6e6, refl: 0, aa: 0, part: .35, sp: .5, bloom: false, sky: 5 }];
let level = isMobile ? 1 : 0, autoLevel = true, warm = 40, tried = null, settled = false, lastT = 0, slow = 0, frames = 0, tick = 0, snow;
const ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)), setPx = () => S.uPx.value = innerHeight * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * Math.PI / 360));
function setLevel(n) {
  level = Math.max(0, Math.min(3, n)); warm = 30; frames = slow = 0; const L = LEVELS[level]; bloomPass.enabled = L.bloom; [composer.renderTarget1, composer.renderTarget2].forEach(t => { if (t.isWebGLMultisampleRenderTarget) { t.samples = L.aa; t.dispose(); } }); reflOn = L.refl > 0; ground.material.uniforms.uRf.value = reflOn ? 1 : 0;
  dustPts.geometry.setDrawRange(0, Math.floor(26000 * L.part)); S.uGain.value = Math.pow(1 / L.part, .35); sprigs.count = Math.floor(4200 * L.sp); snow.geometry.setDrawRange(0, Math.floor(2600 * L.part)); lives.forEach(m => m.isPoints && m.geometry.setDrawRange(0, Math.floor(m.geometry.attributes.position.count * Math.max(.5, L.part)))); onResize();
}
// 没有硬件加速时一开始就用最省的画质
function detectGPU() { const gl = renderer.getContext(), x = gl.getExtension("WEBGL_debug_renderer_info"), n = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ""; if (/swiftshader|llvmpipe|softpipe|basic render|software/i.test(n)) { noGPU = true; return 3; } const b = isMobile ? 1 : 0; return /intel|mali-[gt][1-6]\d\b|adreno.*[3-5]\d\d/i.test(n) && !/arc|iris/i.test(n) ? Math.max(1, b) : b; }
function onResize() {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); const pr = Math.min(devicePixelRatio || 1, Math.sqrt(LEVELS[level].px / (innerWidth * innerHeight))); renderer.setPixelRatio(pr); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(pr); composer.setSize(innerWidth, innerHeight);
  const w = innerWidth * pr, h = innerHeight * pr, k = LEVELS[level].refl || .1; reflRT.setSize(Math.max(4, w * k | 0), Math.max(4, h * k | 0)); gradePass.uniforms.px.value.set(1 / w, 1 / h); gradePass.uniforms.asp.value = camera.aspect; setPx();
}
function buildSnow() {
  const N = 2600, p = new Float32Array(N * 3), d = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p.set([rnd(-32, 32), rnd(30), rnd(-32, 32)], i * 3); d.set([i % 14 ? rnd(.05, .11) : rnd(.2, .34), rnd(TAU), rnd(.6, 1.5)], i * 3); }
  snow = new THREE.Points(geoFrom({ position: [p, 3], aD: [d, 3] }), ptsMat(`attribute vec3 aD;void main(){vec3 q=position;q.y=mod(q.y-uTime*aD.z*1.1,30.)-.5;q.x+=sin(uTime*.5+aD.y)*1.1;q.z+=cos(uTime*.4+aD.y*2.)*1.1;vec4 mv=viewMatrix*vec4(q,1.);${PS("aD.x", 26)}vCol=vec4(.75,.86,1.,fd*.62*smoothstep(1.5,6.,-mv.z));vType=aD.x>.18?2.:0.;}`)); snow.frustumCulled = false; scene.add(snow);
}
function initScene() {
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(FOV, innerWidth / innerHeight, .4, 420); renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); renderer.autoClear = true; $("canvas-container").appendChild(renderer.domElement);
  const gl2 = renderer.capabilities.isWebGL2; canFloat = gl2 && !!renderer.extensions.get("EXT_color_buffer_float"); const opt = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: canFloat ? THREE.HalfFloatType : THREE.UnsignedByteType };
  const rt = gl2 ? new THREE.WebGLMultisampleRenderTarget(4, 4, opt) : new THREE.WebGLRenderTarget(4, 4, opt); composer = new THREE.EffectComposer(renderer, rt); composer.addPass(new THREE.RenderPass(scene, camera)); bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(256, 256), .4, .72, .95); composer.addPass(bloomPass); const bs = bloomPass.setSize.bind(bloomPass); bloomPass.setSize = (w, h) => bs(w * .4, h * .4);
  gradePass = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new THREE.Vector2() }, asp: { value: 1 }, uZ: { value: 0 }, uW: { value: 0 }, uT: { value: 0 } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 px;uniform float uZ,uW,uT,asp;varying vec2 v;vec3 T(vec2 p){return texture2D(tDiffuse,p).rgb;}float Y(vec3 c){return dot(min(c,vec3(1.)),vec3(.3,.59,.11));}
    void main(){vec3 c;vec2 d=v-vec2(.5,.46);if(uZ>.01){c=vec3(0.);for(int i=0;i<10;i++){float s=float(i)/10.;c+=vec3(T(v-d*uZ*.2*s*1.12).r,T(v-d*uZ*.2*s).g,T(v-d*uZ*.2*s*.88).b);}c*=.1;}
     else{c=T(v);vec3 n=T(v+vec2(0.,px.y)),s=T(v-vec2(0.,px.y)),e=T(v+vec2(px.x,0.)),w=T(v-vec2(px.x,0.));float a=Y(n),b=Y(s),f=Y(e),g=Y(w),m=Y(c),r=max(max(a,b),max(max(f,g),m))-min(min(a,b),min(min(f,g),m));
      if(r>.09){vec2 t=vec2(-(a-b),f-g);t=normalize(t+1e-5)*px;c=mix(c,(T(v+t*.9)+T(v-t*.9)+T(v+t*.4)+T(v-t*.4))*.25,.72);}else c+=(c-(n+s+e+w)*.25)*.25;}
     c=max(c,0.);c+=vec3(1.,.93,.96)*uW;float mx=max(c.r,max(c.g,c.b))+1e-4,tm=mx<.55?mx:.55+.45*(1.-exp(-(mx-.55)/.45*.8));vec3 hp=c*tm/mx,h=max(c-.55,0.),pc=min(c,.55)+.45*(1.-exp(-h/.45*.8));c=mix(hp,pc,.32);c=mix(c,c*c*(3.-2.*c),.42);float l=Y(c);c=mix(vec3(l),c,1.1);c+=vec3(-.004,.002,.014)*(1.-l);c*=1.-dot(d,d)*.62;gl_FragColor=vec4(c,1.);}` }); composer.addPass(gradePass);
  controls = new THREE.OrbitControls(camera, renderer.domElement); Object.assign(controls, { enableDamping: true, dampingFactor: .06, enablePan: false, minDistance: 9, maxDistance: 31 * fitK, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minPolarAngle: .75, maxPolarAngle: 1.6, rotateSpeed: .55, zoomSpeed: .7 });
  S.uMap.value = makeAtlas(); TOWN = townMat(); LAMP = ptsMat(`attribute vec3 aC,aD;void main(){vec4 w=modelMatrix*vec4(position,1.);vec4 mv=viewMatrix*w;float s=aD.x*(aD.x>1.2?1.15:1.45)*(1.+uBeat*.25);${PS("s", 120)}float on=smoothstep(0.,5.,uWave-length(w.xz));vCol=vec4(aC*(aD.x>1.2?1.1:2.1)*(1.-uGal*.55),on*fd*(1.-aD.z*.38+aD.z*.38*sin(uTime*2.2+aD.y))*exp(-length(mv.xyz)*.006));vType=aD.x>1.2&&aD.x<2.2&&aD.z>.5?1.:0.;}`);
  buildSky(); buildGround(); buildMountains(); buildTree(); buildTown(); buildSnow(); buildFX(); buildHeartWall(); buildSpellKit(); buildPolaroids(); noRefl.push(ground, snow); mood = config.theme; skyTo(mood, true); addHit(scene, 1.3, TREE_H + .8, () => { burst(topper.position, 140, 9, 1, [0xffd27a, 0xffffff], .5); fireworkShow(); });
  [[TREE_H * .25, 3], [TREE_H * .6, 2]].forEach(([y, r]) => addHit(scene, r, y, () => { burst(V3(0, y, 3), 60, 7, 1, [0xffd27a, 0xff7fb0, 0xffffff], .35); AudioEngine.sfx("gift"); }));
  setLevel(detectGPU()); const az = 2.1; controls.target.set(0, 7, 0); camera.position.set(Math.sin(az) * 44 * fitK, 25, Math.cos(az) * 44 * fitK); addEventListener("resize", onResize); bindPointer(renderer.domElement);
}
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); function hitAt(e) { ptr.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(ptr, camera); const h = ray.intersectObjects(hits, false).filter(h => shape !== "heart" || !h.object.parent || photos.some(p => p.m === h.object) || h.distance < 12)[0]; return h && h.object; }
function bindPointer(el) {
  let down = null, last = 0; el.addEventListener("pointerdown", e => { if (play.on) { down = null; $("spell-tray").classList.remove("open"); return; } down = [e.clientX, e.clientY, performance.now()]; $("spell-tray").classList.remove("open"); });
  el.addEventListener("pointerup", e => { if (!started || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || performance.now() - down[2] > 600) return; const o = hitAt(e); if (o) return o.userData.fn(); burst(screenPoint(ptr.x, ptr.y, 13), 14, 2.6, -1, LIGHTS, .3); });
  el.addEventListener("dblclick", e => { if (started && !play.on && !hitAt(e)) firework(ptr.x, ptr.y, pick(["heart", "star", "ball", "ring"])); });
  el.addEventListener("pointermove", e => { if (!started || play.on || e.pointerType !== "mouse" || performance.now() - last < 45) return; last = performance.now(); el.style.cursor = hitAt(e) ? "pointer" : "grab"; const p = screenPoint(ptr.x, ptr.y, 12); emit(p.x, p.y, p.z, rnd(-.5, .5), rnd(-.2, .6), 0, pick(LIGHTS), rnd(.12, .24), rnd(.5, 1), pick([0, 0, 1]), .8); });
}
function setShape(s, quiet) {
  if (s === shape && started) return; if (casting && !quiet) return; shape = s; photoMode = s === "heart" ? "heart" : "tree"; document.querySelectorAll("[data-shape]").forEach(b => { b.classList.toggle("on", b.dataset.shape === s); b.setAttribute("aria-pressed", b.dataset.shape === s); });
  if (!quiet) { AudioEngine.sfx("morph"); if (s === "galaxy") { burst(V3(0, 6, 0), isMobile ? 240 : 460, 28, 0, [0xffd9a0, 0xff9ad8, 0x9a7bff, 0xffffff], .34, 0); flash(0, 6, 0, 0xb48aff, 2.4); shock(6, 0xd8a8ff, 40, 1.8); } if (s === "heart") { flash(0, 6, 6, 0xff7fb8, 1.6); burst(V3(0, 6.5, 0), 160, 13, 3, [0xff7fb8, 0xffd0e8, 0xffffff], .5, .6); } if (s === "tree") { flash(0, 5, 0, 0xffc070, 1.4); shock(.4, 0xffd890, 26, 1.4); } }
}
let spin = 0;
/* 漫游：沿着小镇飞一圈 */
function tour() {
  if (!started || casting || rig) return; if (shape !== "tree") setShape("tree", true); casting = "tour"; document.body.classList.add("casting"); title("小镇漫游", "带你去每一盏灯下走走"); const az = Math.round(homeAz() / TAU) * TAU, H = HOME(), [cx, cz] = CASTLE, [fx, fz] = FERRIS, [ox, oz] = CAROU, A = (x, z) => Math.atan2(x, z);
  fly([[2.6, az + .9, .1, 14, 0, 3, 0, 52, 0, 1], [6, az + 1.0, .09, 11.5, ox, 3.4, oz, 52, 0, 1], [9.5, az + .5, .12, 13, ox, 3.6, oz, 52, .03, 1], [14, az - .25, -.04, 19, cx, 10.5, cz, 56, 0, 1], [18, az - .1, .02, 17, cx, 13, cz, 56, 0, 1], [22.5, az - .5, .05, 17, fx, 7.5, fz, 54, -.03, 1], [27, az - .7, .5, 33, 0, 4, 0, 52, 0], [32, az, H[1], H[2], ...H.slice(3)]], () => { casting = null; document.body.classList.remove("casting"); });
  [3, 8, 13, 18, 23].forEach((t, i) => after(t, () => { if (casting === "tour") critters[i % critters.length].jump = 1; })); after(6, () => movers.carousel.boost = 1); after(18, () => movers.ferris.boost = 1); after(27.5, () => { firework(-.5, .7, "heart"); firework(.5, .7, "ball"); });
}
function animate(ms) {
  requestAnimationFrame(animate); const raw = (ms - lastT) / 1000 || 0, dt = Math.min(raw, .05); lastT = ms; time += dt; tick++;
  if (raw < 2 && document.visibilityState === "visible" && autoLevel && !settled && (level < 3 || tried)) { if (warm > 0) warm--; else { frames++; slow += raw; if (frames >= 40) { const avg = slow / frames; frames = slow = 0; if (tried && avg > tried.avg * .88) { settled = true; setLevel(tried.level); tried = null; } else if (avg > 1 / 43) { tried = { avg, level }; setLevel(level + (avg > 1 / 20 ? 2 : 1)); } else tried = null; } } }
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= time) timers.splice(i, 1)[0][1]();
  step(dt); if (composer.off) return;
  if (tick % LEVELS[level].sky === 0) { renderer.setRenderTarget(skyRT); renderer.render(skyScene, skyCam); renderer.setRenderTarget(null); }
  if (reflOn && tick % 2 === 0) renderReflection(); composer.render(dt);
}
function step(dt) {
  beat = AudioEngine.level(beat, dt); S.uTime.value = time; S.uBeat.value = beat; gal = ease(gal, shape === "galaxy" ? 1 : 0, 1.7, dt); S.uGal.value = gal < .002 ? 0 : gal; S.uCast.value = ease(S.uCast.value, S.uCast.tv, 2.5, dt); if (S.igniting) S.uWave.value = Math.min(120, S.uWave.value + dt * (9 + S.uWave.value * .9));
  S.uFlashC.value.multiplyScalar(Math.exp(-2.3 * dt)); zoomFx = Math.max(0, zoomFx - dt * 1.5); whiteFx *= Math.exp(-3.2 * dt); shake *= Math.exp(-3 * dt); gradePass.uniforms.uZ.value = zoomFx * zoomFx; gradePass.uniforms.uW.value = whiteFx;
  stepSky(dt); stepTown(dt); if (play.on) stepPlay(dt); if (rig) stepRig(dt); else if (play.on) camPlay(dt); else { spin *= Math.exp(-2.5 * dt); controls.autoRotate = started && Math.abs(spin) > .002; controls.autoRotateSpeed = spin * 60; if (!started) { const a = NARROW ? Math.sin(time * .07) * .25 : -.4 + Math.sin(time * .07) * .25, d = 37 * fitK; camera.position.set(Math.sin(a) * d, 13, Math.cos(a) * d); controls.target.set(0, 7, 0); camera.lookAt(controls.target); } else controls.update(); }
  const ox = camera.position.x, oy = camera.position.y; if (shake > .02) { camera.position.x += Math.sin(time * 61) * shake * .22; camera.position.y += Math.sin(time * 47) * shake * .22; } camera.updateMatrixWorld();
  stepPhotos(dt); stepSpells(dt); updatePointing(dt); updateBubble(); stepFX(dt); if (shake > .02) { after(0, () => { }); }
  topper.rotation.y = time * .5; const on = Math.min(1, Math.max(0, (S.uWave.value - 6) / 2)), kt = Math.max(0, 1 - gal * 1.6); topper.scale.setScalar(Math.max(.001, (.35 + .65 * outBack(on)) * kt)); topRay.material.rotation = Math.sin(time * .3) * .2; topRay.scale.setScalar((5.4 + Math.sin(time * 2) * .5 + beat * 1.6) * on + .01); ribbons.forEach(r => r.visible = gal < .34); core.scale.setScalar(Math.max(.001, 1 - gal * 1.5)); sprigs.visible = balls.visible = gal < .97;
  const I = ground.material.uniforms.uIce; I.value = ease(I.value, S.uIceT, 1.6, dt); if (spikes && spikes.visible) { spikes.scale.y = ease(spikes.scale.y, spikes.tk ? 1 : .001, spikes.tk ? 3.4 : 2.2, dt); if (!spikes.tk && spikes.scale.y < .01) spikes.visible = false; }
}
/* 播放回忆：照片一张张落下 */
let memoryRun = 0; function stopMemories() { memoryRun++; $("photo-modal").classList.remove("playing"); } function closePhoto() { stopMemories(); $("photo-modal").classList.remove("open"); }
function playMemories() { const n = config.photos.length; if (!n) return showToast("还没有照片，点「自定义」添加吧"); if (casting) return; stopMemories(); const run = memoryRun; setShape("heart"); $("photo-modal").classList.add("playing"); for (let i = 0; i < n; i++) after(.8 + i * 3.8, () => { if (run === memoryRun) openPhotoModal(i); }); after(.8 + n * 3.8, () => { if (run === memoryRun) { closePhoto(); setShape("tree"); after(1.2, fireworkShow); } }); }

/* ============ 12. 事件与启动 ============ */
function startGift() {
  if (started) return; started = true; document.body.classList.remove("waiting"); $("welcome-overlay").classList.add("gone"); AudioEngine.start(); setShape("tree", true); casting = "intro"; if (noGPU) showToast("浏览器没有开启硬件加速，已切到流畅画质。打开“硬件加速”会好看很多", 7000);
  const az = homeAz(), H = HOME(); $("display-message").textContent = "";
  fly([[2.4, az + .55, .1, 21, 0, 4.4, 0, 50, .03], [5.1, .3, .03, 15.5, 0, 5.2, 0, 50], [6.8, .12, .07, 21, 0, 6.4, 0, 48], [9.4, 0, H[1], H[2], ...H.slice(3)]], () => { casting = casting === "intro" ? null : casting; enterPlay(); });
  ["3", "2", "1"].forEach((n, i) => after(2.6 + i * .85, () => { countdown(n); AudioEngine.sfx("tick"); })); after(5.15, () => { countdown("点亮！"); S.igniting = true; flash(0, 6, 0, 0xffc070, 2.6); shock(.35, 0xffe2a0, 60, 2.6); AudioEngine.sfx("boom"); critters.forEach((m, i) => after(.5 + i * .12, () => m.jump = 1)); });
  after(6.6, () => { burst(topper.position, 160, 9, 1, [0xffd27a, 0xffffff, 0xffb8d2], .5); firework(-.6, .6, "heart"); firework(.62, .66, "ring"); after(.4, () => firework(.05, .85, "ball")); }); 
}
function countdown(t) { const e = $("countdown"); e.textContent = t; e.classList.remove("go"); void e.offsetWidth; e.classList.add("go"); }
// 祝福语一句一句出现：宽屏写在右侧，手机像字幕一样浮现
let messageRun = 0;
function revealMessage() {
  const run = ++messageRun, lines = config.message.split("\n").filter(s => s.trim()), box = $("display-message"), sub = $("subtitle");
  box.textContent = ""; sub.classList.remove("show");
  lines.forEach((s, i) => after(i * 2.3, () => {
    if (run !== messageRun) return;
    const d = document.createElement("div"); d.className = "msg-line"; d.textContent = s; box.appendChild(d);
    sub.classList.remove("show"); after(.45, () => { if (run === messageRun) { sub.textContent = s; sub.classList.add("show"); } });
  }));
  after(lines.length * 2.3 + 1.6, () => { if (run === messageRun) sub.classList.remove("show"); });
}
/*__PLAY__*/
function bindEvents() {
  const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
  on("btn-start-gift", "click", startGift);
  document.querySelectorAll("[data-shape]").forEach(b => b.addEventListener("click", () => setShape(b.dataset.shape)));
  on("btn-firework", "click", fireworkShow); on("btn-music", "click", () => AudioEngine.toggle());
  on("btn-spell", "click", () => $("spell-tray").classList.toggle("open")); on("btn-tour", "click", tour); on("btn-mood", "click", () => { const K = Object.keys(THEMES); if (!casting) setMood(K[(K.indexOf(mood) + 1) % K.length]); });
  Object.keys(SPELLS).forEach(k => { const s = SPELLS[k], b = document.createElement("button"); b.className = "spell-btn"; b.dataset.spell = k; b.innerHTML = `<i>${s.icon}</i><b>${s.name}</b><small>${s.sub}</small>`; b.onclick = () => { b.blur(); $("spell-tray").classList.remove("open"); play.on ? castPlay(k) : cast(k); }; $("spell-tray").appendChild(b); });
  on("btn-random-photo", "click", playMemories); on("btn-toggle-gesture", "click", toggleGesture);
  on("btn-close-photo", "click", closePhoto); on("btn-prev-photo", "click", () => { stopMemories(); openPhotoModal(currentPhoto - 1); }); on("btn-next-photo", "click", () => { stopMemories(); openPhotoModal(currentPhoto + 1); });
  on("btn-open-settings", "click", () => $("settings-modal").classList.add("open")); on("btn-close-settings", "click", () => $("settings-modal").classList.remove("open"));
  ["photo-modal", "settings-modal"].forEach(id => on(id, "click", e => { if (e.target.id === id) { stopMemories(); $(id).classList.remove("open"); } }));
  addEventListener("keydown", e => { if (e.key === "Escape") $("spell-tray").classList.remove("open"), stopMemories(), document.querySelectorAll(".modal.open").forEach(m => m.classList.remove("open")); });
  Object.keys(THEMES).forEach(k => {
    const t = THEMES[k], b = document.createElement("button"), i = document.createElement("i"); b.className = "theme-btn"; b.dataset.theme = k; i.style.background = `linear-gradient(135deg,${t.sw[0]} 45%,${t.sw[1]})`; b.append(i, t.label); b.onclick = () => setMood(k); $("theme-grid").appendChild(b);
  });
  on("input-photos", "change", async e => {
    const files = Array.from(e.target.files); e.target.value = ""; if (!files.length) return; showToast(`正在处理 ${files.length} 张照片`); let bad = 0;
    for (const f of files) try { config.photos.push({ data: await compressImage(f), name: /^(img|dsc|mmexport|微信图片|wx_|screenshot|截图|pxl|\d)/i.test(f.name) ? "" : f.name.replace(/\.[^.]+$/, "") }); } catch (err) { bad++; }
    renderPhotoPreviews(); buildPolaroids(); showToast(bad ? `有 ${bad} 张打不开（可能是 HEIC 格式），请转成 JPG 再试` : "照片已经挂到树上啦", 3200);
  });
  on("input-music", "change", e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return; const r = new FileReader();
    r.onload = () => { config.musicData = r.result; config.musicName = f.name; applyTextAndThemeUI(); if (AudioEngine.isPlaying) AudioEngine.start(); showToast("音乐已换好"); }; r.readAsDataURL(f);
  });
  document.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => {
    const q = b.dataset.q; autoLevel = q === "auto"; tried = null; settled = false; setLevel(q === "auto" ? detectGPU() : +q);
    document.querySelectorAll("[data-q]").forEach(x => x.classList.toggle("on", x === b));
  }));
  on("btn-reset-music", "click", () => { config.musicData = config.musicName = ""; applyTextAndThemeUI(); if (AudioEngine.isPlaying) AudioEngine.start(); showToast("已恢复圣诞音乐盒"); });
  [["input-title", "title"], ["input-recipient", "recipient"], ["input-message", "message"], ["input-firework", "firework"]].forEach(([id, k]) => on(id, "input", e => { config[k] = e.target.value; applyTextAndThemeUI(); }));
  on("btn-export-html", "click", exportSingleFileHTML);
}
bindEvents(); applyTextAndThemeUI(); renderPhotoPreviews();
try { initScene(); bindPlay(); requestAnimationFrame(animate); }
catch (e) { console.error(e); showToast("这个浏览器打不开 3D 画面，请换用新版 Chrome、Edge 或 Safari", 60000); }
