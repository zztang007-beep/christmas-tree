/* ============ 主角：照着两个人设计的手办，牵着手 ============ */
let boy;
/* 模型在 Blender 里雕好再烘焙：身体是减面网格，头发只存每一束的中心线，进页面时现场长出来 */
const DOLLS = { g: /*__DOLL_G__*/, b: /*__DOLL_B__*/ };
const HAIRC = { g: [0x2c1914, 0x84523a, 0x6b4533, 0x25140f], b: [0x40291f, 0x40291f, 0x553a2e, 0x2a1b16] }, DG = 1.18, dcol = h => { const c = COL(h); return [c.r ** DG, c.g ** DG, c.b ** DG]; };
function dollMat(tex) { // 在小镇的手办漆面上，加针织纹、发丝光泽和贴脸的五官
  const add = `float ty=vM.y,ao=vM.w;vec3 kd=vec3(0.);
  if(ty>3.5){vec2 q=vec2((vL.x+.36)/.72,(vL.y+.03)/.54);if(vL.z>.05&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec2 e=smoothstep(vec2(0.),vec2(.05),min(q,1.-q));a=mix(a,pow(texture2D(uF,vec2(q.x*.5+uB*.5,q.y)).rgb,vec3(${DG.toFixed(2)})),e.x*e.y);}}
  else if(ty>1.5&&ty<2.5){float s=.5+.5*sin(vU.x),s2=.5+.5*sin(vU.x*2.7+1.);a*=(.80+.28*s)*(.92+.14*s2);vec3 h=normalize(normalize(cameraPosition-vW)+normalize(uMoonD+vec3(0.,.5,.35)));kd=(a*1.5+.03)*vec3(1.,.9,.82)*pow(max(dot(N,h),0.),14.)*(.4+.6*s);}
  else if(ty>.5&&ty<1.5){float w=fract(vL.x*38.);a*=.86+.2*smoothstep(0.,.5,abs(w-.5)*2.);}
  if(ty>1.5&&ty<2.5)a=mix(vec3(dot(a,vec3(.33))),a,.82)*vec3(.66,.64,.66);
  a*=mix(vec3(.30,.24,.27),vec3(1.),ao);`;
  const key = "vec3 V=normalize(cameraPosition-vW),K="; if (TOWN.fragmentShader.split(key).length !== 2) throw Error("doll shader");
  const bl = u(0), sw = u(new THREE.Vector2()), sp = "+vec3(1.,.96,.92)*(.10*pow(nh,14.)";
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, S, { uF: u(tex), uB: bl, uSw: sw }), vertexColors: true,
    vertexShader: TOWN.vertexShader.replace("void main(){", "uniform vec2 uSw;varying vec3 vL;varying vec2 vU;void main(){vL=position;vU=uv;").replace("vec4(position,1.)", "vec4(position+(aM.y>1.5&&aM.y<2.5?vec3(sign(position.x)*uSw.y*.22,uSw.x*uSw.x*.12,-uSw.x*.42)*pow(clamp(.12-position.y,0.,.7)/.7,1.4):vec3(0.)),1.)"),
    fragmentShader: TOWN.fragmentShader.replace("void main(){", "uniform sampler2D uF;uniform float uB;varying vec3 vL;varying vec2 vU;void main(){").replace(key, add + key).replace("f=pow(1.-nv,3.),nh=", "f=pow(1.-nv,3.)*(ty>1.5&&ty<2.5?.12:1.),nh=").replace("vec3(.33)),.35)", "vec3(.33)),.62)*1.06").replace("c+=vec3(1.,.96,.92)*(", "c+=kd;c+=(ty>2.5&&ty<3.5?1.6:ty>.5&&ty<2.5?.12:.8)*vec3(1.,.96,.92)*(") });
  return { m, bl, sw };
}
function doll(o) {
  const w = o.girl ? "g" : "b", D = DOLLS[w], bs = atob(D.bin), U8 = new Uint8Array(bs.length); for (let i = 0; i < bs.length; i++) U8[i] = bs.charCodeAt(i); const buf = U8.buffer, HC = HAIRC[w].map(dcol);
  const im = new Image(), tex = new THREE.Texture(im); tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; im.onload = () => { tex.needsUpdate = true; }; im.src = D.face; const M = dollMat(tex); faces.push({ bl: M.bl, next: rnd(1, 5) });
  const g = new THREE.Group(), grp = (x, y, z, par = g) => { const q = new THREE.Group(); q.position.set(x, y, z); par.add(q); return q; };
  const hairC = y => { const t = Math.max(0, Math.min(1, (1.75 - y - .95) / 1.33)); return [0, 1, 2].map(i => mix3(HC[0][i], HC[1][i], t)); };
  const mesh = (key, par, extra) => {
    const q = D.parts[key], n = q.v, A = { p: [], n: [], c: [], m: [], u: [], i: [] }, P = new Int16Array(buf, q.o, n * 3), N = new Int8Array(buf, q.o + n * 6, n * 3), O = new Uint8Array(buf, q.o + n * 9, n), I = new Uint16Array(buf, q.o + n * 10 + (n * 10 & 1), q.t * 3); let k = 0;
    q.r.forEach(([c, hx, ty]) => { const col = dcol(parseInt(hx, 16)); for (let e = k + c; k < e; k++) { const y = P[k * 3 + 1] / 16000; A.p.push(P[k * 3] / 16000, y, P[k * 3 + 2] / 16000); A.n.push(N[k * 3] / 127, N[k * 3 + 1] / 127, N[k * 3 + 2] / 127); A.c.push(...(ty === 2 ? hairC(y).map(v => v * .7) : col)); A.m.push(0, ty, 7, O[k] / 255); A.u.push(P[k * 3] / 16000 * 130, 0); } }); for (const i of I) A.i.push(i); if (extra) extra(A);
    const G = new THREE.BufferGeometry(); [["position", "p", 3], ["normal", "n", 3], ["color", "c", 3], ["aM", "m", 4], ["uv", "u", 2]].forEach(([a, b, s]) => G.setAttribute(a, new THREE.Float32BufferAttribute(A[b], s))); G.setIndex(A.i); const r = new THREE.Mesh(G, M.m); par.add(r); return r;
  };
  const grow = A => { // 每一束：扁平、圆背、尖尾
    const L = D.locks, C = new Int16Array(buf, D.lo, (D.ao - D.lo) / 2), O = new Uint8Array(buf, D.ao); let r0 = 0; const T = V3(), Q = V3(), B = V3(), c = V3(), X = 6;
    for (let l = 0; l < L.length; l += 7) {
      const [mt, n, W, H, tip, root, cv] = L.slice(l, l + 7), at = i => c.set(C[(r0 + i) * 3] / 16000, C[(r0 + i) * 3 + 1] / 16000, C[(r0 + i) * 3 + 2] / 16000), b0 = A.p.length / 3, P = [], ix = [], sd = l * 1.7, tn = 1 + ((l * 37) % 100 / 100 - .5) * .22, fq = Math.max(2, W / 1e4 * 150);
      for (let i = 0; i < n; i++) {
        const t = Math.pow(i / (n - 1), .92); T.copy(at(Math.min(n - 1, i + 1))); T.sub(at(Math.max(0, i - 1))).normalize(); at(i); Q.set(c.x, Math.max(c.y - .35, 0), c.z + 1e-6); Q.addScaledVector(T, -Q.dot(T)).normalize(); B.crossVectors(T, Q);
        const pw = Math.max(.004, Math.min(root / 100 + (1 - root / 100) * Math.pow(Math.min(1, t / .3), .7), 1) * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, Math.min(1, (t - .45) / .55)), tip / 100)), .75)), hc = mt ? HC[mt + 1] : hairC(c.y);
        for (let j = 0; j < X; j++) { const a = j < 5 ? j / 4 * Math.PI : Math.PI * 1.5, s = Math.sin(a), k = Math.cos(a), x = W / 1e4 * pw * k, y = H / 1e4 * Math.pow(pw, .6) * Math.sign(s) * Math.pow(Math.abs(s), .8) - x * x * cv / 100; P.push(c.x + B.x * x + Q.x * y, c.y + B.y * x + Q.y * y, c.z + B.z * x + Q.z * y); A.c.push(hc[0] * tn, hc[1] * tn, hc[2] * tn); A.m.push(0, 2, 7, O[r0 + i] / 255 * (j === 5 ? .5 : 1)); A.u.push(k * fq + sd, t); }
        if (i) for (let j = 0; j < X; j++) { const p = (i - 1) * X + j, q = (i - 1) * X + (j + 1) % X; ix.push(p, q, q + X, p, q + X, p + X); }
      }
      let N = ringN(P, ix); const m = (n >> 1) * X + 2; at(n >> 1); if (N[m * 3] * (P[m * 3] - c.x) + N[m * 3 + 1] * (P[m * 3 + 1] - c.y) + N[m * 3 + 2] * (P[m * 3 + 2] - c.z) < 0) { ix.reverse(); N = N.map(v => -v); }
      for (let i = 0; i < P.length; i++) A.p.push(P[i]); for (let i = 0; i < N.length; i += 3) { const q = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; A.n.push(N[i] / q, N[i + 1] / q, N[i + 2] / q); } for (const i of ix) A.i.push(b0 + i); r0 += n;
    }
  };
  const G = o.girl, sx = G ? .15 : .165, lx = G ? .095 : .10, body = grp(0, .47, 0), head = grp(0, .95, 0), L = grp(-lx, .42, -.01), R = grp(lx, .42, -.01), A = grp(-sx, .8, -.01), B = grp(sx, .8, -.01);
  mesh("O", body); mesh("H", head, grow); mesh("L", L); mesh("R", R); mesh("A", A); mesh("B", B); const vee = G ? grp(sx, .8, -.01) : null; if (G) { mesh("V", vee); vee.visible = false; }
  const cape = new THREE.Group(), tl = new THREE.Group(), tr = new THREE.Group(); let lan = new THREE.Group(); const OLD = MT;
  if (G) { MT = 5; lan = grp(0, -.46, .05, B); const K = new Kit(); K.add(tube([[0, -.02, -.05], [0, .02, .12], [0, .1, .3], [0, .08, .4]], .016, 20, 6), 0xb87a48, 0, 0, 0, 1, 1, 1, S5()).add(GEO.cylL, 0xf4b844, 0, .02, .4, .008, .12, .008, S5()); K.add(ext(starPts(.13, .55), .05, .03), 0xffdf8a, 0, -.16, .4, 1, 1, 1, { e: 1.7 }); K.add(torus(.036, .012, TAU, 14), 0xf4b844, 0, .0, .4, 1, 1, 1, S5({ g: .8 })); K.mesh(lan); const l = new Lamps(); l.add(0, -.16, .42, 0xffcf80, 1.4, .2); l.mesh(lan); } MT = OLD;
  scene.add(g); g.visible = false; g.rotation.order = "YXZ"; g.scale.setScalar(HS); return { g, body, head, L, R, A, B, cape, lan, tl, tr, vee, sw: M.sw.value, by: .47, hy: .95, idle: 0, vk: 0 };
}
function buildHero() { hero = doll({ girl: 1 }); boy = doll({}); Object.assign(boy, { hold: 1, back: 0 }); buildBlobs(); }
/* 男生跟在旁边牵着手；旁边走不下时退到身后 */
const PAIR = 1.08, HOLD = 1.02, REST = .36;
function stepBoy(dt) {
  poseBoy(dt); hero.sw.set((hero.tl.rotation.x + hero.tr.rotation.x) / 2, (hero.tr.rotation.z - hero.tl.rotation.z) / 2 * .6);
  // 站着不动时，她会放下星星灯比个耶
  const st = hero.g.visible && play.on && play.mode === "walk" && play.ground && !caster.on && casting !== "finale" && time - play.thr > .6 && Math.hypot(play.v.x, play.v.z) < .15; hero.idle = st ? hero.idle + dt : 0; hero.vk = ease(hero.vk, hero.idle > 3.5 ? 1 : 0, 9, dt); const k = hero.vk; hero.vee.visible = k > .5; hero.B.visible = !hero.vee.visible; hero.vee.rotation.x = (1 - k) * 1.5; if (hero.B.visible) hero.B.rotation.x -= k * 1.4;
}
const outw = (r, k) => { r.z = k < 0 ? Math.min(r.z, k) : Math.max(r.z, k); };
function poseBoy(dt) {
  boy.g.visible = hero.g.visible; if (!hero.g.visible) return; const H = hero.g, b = boy, s = HS * 1.06, ride = play.on && play.mode !== "walk" ? play.mode === "sleigh" ? "sleigh" : play.ride && play.ride.k : "", fin = casting === "finale";
  b.g.scale.setScalar(H.scale.x * 1.06); b.L.rotation.copy(hero.R.rotation); b.R.rotation.copy(hero.L.rotation); b.cape.rotation.copy(hero.cape.rotation); b.body.position.y = hero.body.position.y; b.head.position.y = hero.head.position.y; b.head.rotation.set(0, 0, -hero.head.rotation.z);
  if (ride && HALL.on) return hallBoy(b); if (ride) { b.hold = 0; outw(hero.A.rotation, -.2); outw(hero.B.rotation, .2); b.A.rotation.copy(hero.A.rotation); b.B.rotation.copy(hero.B.rotation); const at = (x, y, z) => b.g.position.copy(H.position).add(tmpV.set(x, y, z).applyQuaternion(H.quaternion)); b.g.quaternion.copy(H.quaternion);
    if (ride === "carousel") { const i = (play.ride.i + 7) % 8, p = horsePos(i); b.g.position.set(p.x, p.y - .12, p.z); b.g.rotation.set(0, -(i / 8 * TAU + movers.carousel.a), 0); } else if (ride === "train") { const q = (movers.train[3] || movers.train[2]).g, dx = Math.sin(q.rotation.y), dz = Math.cos(q.rotation.y); b.g.position.set(q.position.x - dx * .5, q.position.y + .62, q.position.z - dz * .5); b.g.rotation.set(0, q.rotation.y, 0); if (!movers.train[3]) b.g.visible = false; } else { const w = ride === "sleigh" ? .46 : .28; at(-w, 0, 0); H.position.add(tmpV.set(w, 0, 0).applyQuaternion(H.quaternion)); } return; }
  const yaw = H.rotation.y, c = Math.cos(yaw), n = Math.sin(yaw), P = H.position, side = V3(P.x - c * PAIR * HS, 0, P.z + n * PAIR * HS), full = HALL.on ? HALL.sol.some(o => Math.hypot(side.x - o[0], side.z - o[1]) < o[2] + .3) || Math.hypot(side.x, side.z) > HALL.R - .6 : solids.some(o => (o[3] > .5) && P.y < o[3] && Math.hypot(side.x - o[0], side.z - o[1]) < o[2] + .3) || (Math.abs(Math.hypot(side.x, side.z) - 5.05) < .3 && P.y < .2 && !fin && !HALL.on);
  b.back = ease(b.back, full ? 1 : 0, 7, dt); const k = b.back, ang = k * Math.PI / 2, r = PAIR * HS * (1 + .15 * Math.sin(k * Math.PI)), x = P.x - c * Math.cos(ang) * r - n * Math.sin(ang) * r, z = P.z + n * Math.cos(ang) * r - c * Math.sin(ang) * r, fy = play.on || fin ? floorY(x, z) : P.y, gy = play.on ? floorY(P.x, P.z) : P.y; b.g.position.set(x, fy + Math.max(0, P.y - gy), z); b.g.rotation.copy(H.rotation);
  const thr = time - play.thr < .4, cast = caster.on; b.hold = ease(b.hold, k > .08 || thr || cast ? 0 : 1, 9, dt); const h = b.hold, sw = Math.sin(play.walk) * .32 * (play.sw || 0);
  if (cast) { b.A.rotation.copy(hero.A.rotation); b.B.rotation.copy(hero.B.rotation); return; }
  b.A.rotation.set(-Math.sin(play.walk) * -.7 * (play.sw || 0) * (play.on ? 1 : 0), 0, -REST); b.B.rotation.set(sw * h, 0, mix3(REST, HOLD, h)); outw(hero.B.rotation, .3); outw(hero.A.rotation, -REST); if (play.on || fin) { const a = hero.A.rotation; a.x = mix3(a.x, sw, h); a.z = mix3(a.z, -HOLD, h); }
  const look = (play.on ? Math.max(0, Math.sin(time * .43)) ** 6 : 0) + (fin ? FIN.look || 0 : 0); hero.head.rotation.y = -look * .5; b.head.rotation.y = look * .55; if (fin) { hero.head.rotation.x = b.head.rotation.x = -.3 * (1 - (FIN.look || 0)); hero.head.rotation.z = (FIN.look || 0) * .16; b.head.rotation.z = -(FIN.look || 0) * .12; } else hero.head.rotation.x = b.head.rotation.x = 0;
}
/* 脚下的软影子，让每个角色都“站”在地上 */
let blobs; function buildBlobs() {
  blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, "rgba(6,10,40,.78)"); r.addColorStop(.45, "rgba(6,10,40,.45)"); r.addColorStop(1, "rgba(6,10,40,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), critters.length + 2); blobs.renderOrder = 3; blobs.frustumCulled = false; scene.add(blobs); noRefl.push(blobs);
}
function stepBlobs() { if (!blobs) return; const M = new THREE.Matrix4(); const put = (i, o, r, on) => { const p = o.position, f = floorY(p.x, p.z), h = Math.max(0, p.y - f), k = on && h < 3 ? r / (1 + h * .5) : 0; M.makeScale(k, 1, k).setPosition(p.x, f + .035, p.z); blobs.setMatrixAt(i, M); }; critters.forEach((c, i) => put(i, c.g, c.g.scale.x * .72, !HALL.on || c.pal)); const w = play.mode === "walk"; put(critters.length, hero.g, .62, hero.g.visible && w); put(critters.length + 1, boy.g, .64, boy.g.visible && w); blobs.instanceMatrix.needsUpdate = true; }
