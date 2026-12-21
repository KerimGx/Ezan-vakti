import * as T from 'three';
import { BYID, SPECIES, TYPES, clamp } from './data.js';
import { buildMonster, buildHuman } from './mesh.js';

export const U = { time: { value: 0 }, rim: { value: new T.Color(.55, .7, 1) }, rimP: { value: .32 } };
// Ayrıntı dokuları (r: yükseklik, g/b: eğim) — kürk, pul, kaya
const lat = (() => { let s = 7; const a = []; for (let i = 0; i < 4096; i++) a.push((s = (s * 16807) % 2147483647) / 2147483647); return a; })();
export function vnoise(x, y, p = 64) { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const L = (a, b) => lat[(((b % p + p) % p) & 63) * 64 + (((a % p + p) % p) & 63)]; return (L(X, Y) * (1 - u) + L(X + 1, Y) * u) * (1 - v) + (L(X, Y + 1) * (1 - u) + L(X + 1, Y + 1) * u) * v; }
export function hTex(N, f, str) { const h = new Float32Array(N * N), d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = f(x / N, y / N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4, g = (a, b) => h[((b + N) % N) * N + (a + N) % N]; d[o] = clamp(g(x, y), 0, 1) * 255; d[o + 1] = clamp(.5 + (g(x + 1, y) - g(x - 1, y)) * str, 0, 1) * 255; d[o + 2] = clamp(.5 + (g(x, y + 1) - g(x, y - 1)) * str, 0, 1) * 255; d[o + 3] = 255; } const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; }
const G = 14, pts = []; for (let i = 0; i < G * G; i++) pts.push([(i % G + .25 + lat[i] * .5), (Math.floor(i / G) + .25 + lat[i + 300] * .5)]);
export const rockF = (u, v) => vnoise(u * 8, v * 8, 8) * .45 + vnoise(u * 20, v * 20, 20) * .3 + vnoise(u * 48, v * 48, 48) * .25;
const TX = [hTex(256, (u, v) => vnoise(u * 52, v * 9 + vnoise(u * 8, v * 4, 4), 52) * .6 + vnoise(u * 26, v * 5, 26) * .4, 1.4),
  hTex(256, (u, v) => { let a = 9, b = 9; const x = u * G, y = v * G, gx = Math.floor(x), gy = Math.floor(y); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = gx + i, Y = gy + j, p = pts[((Y + G) % G) * G + (X + G) % G], q = Math.hypot(X - (X + G) % G + p[0] - x, Y - (Y + G) % G + p[1] - y); if (q < a) { b = a; a = q; } else if (q < b) b = q; } return clamp((b - a) * 2, 0, 1) * (1 - a * .3); }, 1.2), hTex(256, rockF, 2.2)];
const SK = { fur: [.85, 0, 0, 1.5, .55], scale: [.45, .05, 1, 1.7, .6], feather: [.75, 0, 0, 1.1, .4], slick: [.18, .02, 2, .8, .1], rock: [.92, 0, 2, 1, 1.1], metal: [.32, .7, 2, 1, .25], shell: [.28, .1, 2, .9, .25], cloth: [.9, 0, 2, 2.5, .15] };
export function creatureMat(skin) {
  const q = SK[skin] || SK.fur, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: q[0], metalness: q[1] });
  const u = m.userData.u = { uBlink: { value: 0 }, uMood: { value: 0 }, uFlash: { value: new T.Vector4(1, 1, 1, 0) }, uDis: { value: 0 }, uTint: { value: new T.Vector4(0, 0, 0, 0) }, uSpark: { value: 0 } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uTime: U.time, uRim: U.rim, uRimP: U.rimP, tDet: { value: TX[q[2]] } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aM;attribute vec3 aEye;varying vec3 vM;varying vec3 vE;varying vec3 vR;varying vec3 vRN;varying mat3 vNM;uniform float uTime;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vM=aM;vE=aEye;vR=position;vRN=normal;vNM=normalMatrix;float wb=aM.y;if(wb>0.){transformed+=vec3(sin(uTime*7.+position.y*9.+position.x*5.),abs(sin(uTime*9.+position.x*20.))*.6*step(.8,aM.x),cos(uTime*6.+position.y*11.))*wb*.03;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vM;varying vec3 vE;varying vec3 vR;varying vec3 vRN;varying mat3 vNM;uniform float uTime,uBlink,uMood,uDis,uSpark,uRimP;uniform vec4 uFlash,uTint;uniform vec3 uRim;uniform sampler2D tDet;float eyeMask=0.;float detH=.5;vec3 detG=vec3(0.);
      float det(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(3.));w/=w.x+w.y+w.z;p*=${q[3].toFixed(2)};vec3 a=texture2D(tDet,p.zy).rgb,b=texture2D(tDet,p.xz).rgb,c=texture2D(tDet,p.xy).rgb;detG=vec3(0.,a.b-.5,a.g-.5)*w.x+vec3(b.g-.5,0.,b.b-.5)*w.y+vec3(c.g-.5,c.b-.5,0.)*w.z;return a.r*w.x+b.r*w.y+c.r*w.z;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uDis>0.){float dn=det(vR*1.7,vRN)+vR.y*.12;if(dn<uDis*1.3)discard;}
      if(vM.z<.5){detH=det(vR,normalize(vRN));diffuseColor.rgb*=${skin === 'cloth' ? '.92+detH*.16' : skin === 'slick' ? '.95+detH*.1' : '.7+detH*.6'};}
      if(abs(vE.z)>.5){eyeMask=1.;vec2 e=vE.xy;float k=abs(vE.z);vec3 ir=vColor.rgb;
        if(k>2.5){float r=length(e);diffuseColor.rgb=mix(ir*1.1,ir*.35,smoothstep(.5,1.,r));}
        else{e.x-=sign(vE.z)*-.1;float r=length(e*vec2(1.,.9));vec3 c=mix(vec3(.93,.94,.96),vec3(.6,.62,.72),smoothstep(.1,1.,e.y*.5+.5)*.55);
        float ri=k>1.5?0.:.7;vec3 ic=mix(ir*1.7+.06,ir*.3,smoothstep(-.6,.6,e.y));ic*=.85+.25*sin(atan(e.y,e.x)*14.);c=mix(c,ic,1.-smoothstep(ri-.05,ri+.01,r));c=mix(c,vec3(.012,.01,.02),smoothstep(ri-.12,ri-.02,r)*(1.-smoothstep(ri,ri+.05,r)));
        c=mix(c,vec3(.008,.008,.015),1.-smoothstep(ri*.52,ri*.6,length(e*vec2(1.12,.9))));if(k>1.5)c=ir*1.6+.1;
        c+=vec3(1.)*(1.-smoothstep(.13,.2,length(e-vec2(-.22,.32))))*.95+vec3(.6)*(1.-smoothstep(.06,.11,length(e-vec2(.24,-.3))));
        float lid=mix(1.15,-1.1,uBlink)-uMood*(.34-e.x*sign(vE.z)*-.42);if(e.y>lid)c=vec3(.16,.09,.08)*.5+ir*.08;else if(e.y>lid-.1)c*=.25;c*=1.-smoothstep(.86,.99,length(vE.xy))*.9;diffuseColor.rgb=c;}}
      diffuseColor.rgb=mix(diffuseColor.rgb,uTint.rgb,uTint.a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=eyeMask>0.?.08:clamp(roughness+(detH-.5)*.25,.05,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=eyeMask>0.?0.:metalness;')
      .replace('#include <normal_fragment_maps>', `if(vM.z<.5){normal=normalize(normal-vNM*detG*${q[4].toFixed(2)}*2.);}`)
      .replace('#include <emissivemap_fragment>', `float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=vColor.rgb*vM.x*(1.35+.35*sin(uTime*2.5+vR.y*5.))*step(uTint.a,.5)+(uRim*.5+diffuseColor.rgb*.8)*fr*uRimP*(1.-eyeMask);
      if(uSpark>0.){float sp=step(.985,fract(sin(dot(floor(vR*22.),vec3(12.9,78.2,37.7)))*43758.5+uTime*.35));totalEmissiveRadiance+=vec3(1.,.95,.7)*sp*1.5;}
      if(uDis>0.){float dn=det(vR*1.7,vRN)+vR.y*.12;totalEmissiveRadiance+=vec3(.6,.8,1.)*3.*(1.-smoothstep(0.,.09,dn-uDis*1.3));}totalEmissiveRadiance=mix(totalEmissiveRadiance,uFlash.rgb*1.4,uFlash.a);`);
  }; m.customProgramCacheKey = () => 'cr' + skin; return m;
}
// --- geometri önbelleği + worker ---
const cache = new Map(), wait = new Map(); let W = null, wbad = false;
try { if (globalThis.__WORKER) { W = new Worker(URL.createObjectURL(new Blob([globalThis.__WORKER], { type: 'text/javascript' }))); W.onmessage = e => { const { k, g, err } = e.data; if (err) console.error(err); const w = wait.get(k); wait.delete(k); if (w) w.done(g || w.sync()); }; W.onerror = () => { wbad = true; for (const w of wait.values()) w.done(w.sync()); wait.clear(); }; } } catch (e) { wbad = true; }
function toGeo(g) { const G = new T.BufferGeometry(), A = (n, a, s) => G.setAttribute(n, new T.BufferAttribute(a, s)); A('position', g.pos, 3); A('normal', g.nor, 3); A('color', g.col, 3); A('skinIndex', g.si, 4); A('skinWeight', g.sw, 4); A('aM', g.m, 3); A('aEye', g.eye, 3); G.setIndex(new T.BufferAttribute(g.idx, 1)); G.boundingSphere = new T.Sphere(new T.Vector3(0, g.h / 2, 0), Math.max(g.h, g.rad) * 1.4); return { G, bones: g.bones, rig: g.rig, h: g.h, rad: g.rad }; }
function get(k, kind, a, res, sh) {
  if (cache.has(k)) { const p = cache.get(k); cache.delete(k); cache.set(k, p); return p; }
  const sync = () => kind === 'm' ? buildMonster(a, sh, res) : buildHuman(a, res);
  const p = new Promise(ok => { const done = g => ok(toGeo(g)); if (W && !wbad) { wait.set(k, { done, sync }); W.postMessage({ k, kind, a, res, sh }); } else setTimeout(() => done(sync()), 0); });
  cache.set(k, p); if (cache.size > 90) { const o = cache.keys().next().value, q = cache.get(o); cache.delete(o); q.then(x => { x.dead = true; if (!x.ref) x.G.dispose(); }); } return p;
}
const mdef = id => { const m = BYID[id]; return { ...m, spd: SPECIES[m.sp], tc2: m.types[1] && TYPES[m.types[1]].c, learn: null, desc: null }; };
const _q = new T.Quaternion(), _e = new T.Euler();

export class Actor extends T.Group {
  constructor() { super(); this.t = Math.random() * 10; this.speed = 0; this.act = null; this.actT = 0; this.blinkT = 2; this.ready = false; this.inner = new T.Group(); this.add(this.inner); this.moodV = 0; }
  static monster(id, o = {}) { const a = new Actor(), m = BYID[id]; a.mon = m; a.shiny = !!o.shiny; const sz = o.size ?? [.95, 1.35, 1.85][m.stage] * (m.legend ? 1.35 : 1); a.promise = get(`m${id}${o.shiny ? 's' : ''}${o.res || 52}`, 'm', mdef(id), o.res || 52, !!o.shiny).then(g => a.init(g, sz, o)); return a; }
  static human(def, o = {}) { const a = new Actor(); a.promise = get('h' + JSON.stringify(def), 'h', def, o.res || 60).then(g => a.init(g, def.boy || 1, o)); return a; }
  init(g, sz, o) {
    if (this.gone) return this; this.g = g; g.ref = (g.ref || 0) + 1; this.rig = g.rig; const bs = this.bs = {}; const list = g.bones.map(b => { const x = new T.Bone(); x.rest = b.pos; bs[b.n] = x; return x; }); g.bones.forEach((b, i) => { const x = list[i]; if (b.p >= 0) { const q = g.bones[b.p].pos; x.position.set(b.pos[0] - q[0], b.pos[1] - q[1], b.pos[2] - q[2]); list[b.p].add(x); } x.p0 = x.position.clone(); });
    const mat = this.mat = creatureMat(g.rig.skin); this.u = mat.userData.u; const M = this.mesh = new T.SkinnedMesh(g.G, mat); M.add(list[0]); M.bind(new T.Skeleton(list)); M.castShadow = o.shadow !== false; M.receiveShadow = false; M.frustumCulled = o.cull !== false; if (this.shiny) this.u.uSpark.value = 1; const k = this.k = this.mon ? sz / Math.pow(Math.max(g.h, g.rad * 1.15), .75) : sz; M.scale.setScalar(k); this.H = g.h * k; this.R = g.rad * k; this.inner.add(M); this.ready = true; this.update(0); return this;
  }
  play(act, d = .8) { this.act = act; this.actT = 0; this.actD = d; return new Promise(r => setTimeout(r, d * 1000)); }
  rot(n, x, y, z) { const b = this.bs[n]; if (b) b.quaternion.setFromEuler(_e.set(x, y, z)); }
  addRot(n, x, y, z) { const b = this.bs[n]; if (b) b.quaternion.multiply(_q.setFromEuler(_e.set(x, y, z))); }
  update(dt) {
    if (!this.ready) return; const r = this.rig; this.t += dt; const t = this.t, s = this.speed, run = clamp(s, 0, 1.6), hum = r.type === 'human'; if (this.act) { this.actT += dt; if (this.actT > this.actD && this.act !== 'faint' && this.act !== 'sit') this.act = null; }
    const A = this.act, a = A ? clamp(this.actT / this.actD, 0, 1) : 0, pk = Math.sin(a * Math.PI), S = Math.sin; this.ph = (this.ph || 0) + dt * (hum ? 7.6 : r.hop ? 9 : r.type === 'crab' ? 16 : 9.5) * (.35 + run * .75) * (run > .02 ? 1 : 0); const ph = this.ph, wk = clamp(run * 1.6, 0, 1), br = S(t * 2.1);
    this.blinkT -= dt; if (this.blinkT < 0) this.blinkT = 1.5 + Math.random() * 4; this.u.uBlink.value = A === 'faint' || this.sleep ? 1 : Math.max(0, 1 - Math.abs(this.blinkT - .09) / .09); this.moodV += ((this.mood || 0) - this.moodV) * Math.min(1, dt * 6); this.u.uMood.value = this.moodV;
    const I = this.inner; let y = 0, rx = 0, rz = 0, z = 0, sy = 1 + br * (r.type === 'blob' ? .035 : .008); const B = this.bs, body = B.body; if (body) body.position.copy(body.p0);
    this.rot('body', 0, 0, 0); this.rot('chest', br * .018, 0, 0); this.rot('neck', S(t * 1.3) * .03, S(t * .7) * .1 * (1 - wk), 0); this.rot('head', S(t * 1.7) * .04 + (this.look || 0), S(t * .9 + 1) * .12 * (1 - wk) + (this.lookY || 0), S(t * .6) * .04);
    if (hum) {
      const sw = S(ph) * wk * (.45 + run * .35); this.rot('lR', sw, 0, 0); this.rot('lL', -sw, 0, 0); this.rot('lR2', Math.max(0, -S(ph + .9 + 3.14)) * wk * 1.0 * (.6 + run * .6) * 1, 0, 0); this.rot('lL2', Math.max(0, S(ph + .9 + 3.14)) * wk * 1.0 * (.6 + run * .6), 0, 0);
      this.rot('aR', -sw * .9, 0, .05 + br * .02); this.rot('aL', sw * .9, 0, -.05 - br * .02); const el = -.15 - run * .75 * wk; this.rot('aR2', el, 0, 0); this.rot('aL2', el, 0, 0); this.rot('body', run * .12 * wk, S(ph) * .06 * wk, 0); this.rot('chest', br * .015 + run * .06, -S(ph) * .12 * wk, 0); if (body) body.position.y += Math.abs(S(ph)) * .045 * wk - .02 * wk;
      if (A === 'throw') { const w = a < .4 ? a / .4 : 1 - (a - .4) / .6, fw = a < .4 ? 2.4 * w : -1.9 * w; this.rot('aR', a < .4 ? -2.6 * w : -2.6 + (a - .4) / .6 * 2.6, 0, .3 * w); this.addRot('chest', fw * .06, -.35 * w, 0); this.rot('aR2', -.9 * w, 0, 0); } if (A === 'talk') { this.rot('aR', -.7 * pk, 0, .3 * pk); this.rot('aR2', -1.1 * pk, 0, 0); this.addRot('head', S(t * 9) * .05, 0, 0); } if (A === 'cheer') { this.rot('aR', -2.9 * Math.min(1, a * 5), 0, .3); this.rot('aL', -2.9 * Math.min(1, a * 5), 0, -.3); y += Math.abs(S(a * 12)) * .18; } if (A === 'point') { this.rot('aR', -1.5 * Math.min(1, a * 6) * Math.min(1, (1 - a) * 6), 0, .1); this.rot('aR2', 0, 0, 0); }
    } else {
      const n = r.legs.length; for (const l of r.legs) { const p = ph + l.ph * 6.2832; if (r.type === 'crab') { this.rot(l.n, 0, S(p) * .4 * wk, Math.max(0, Math.cos(p)) * .3 * wk * (l.n.endsWith('R') ? 1 : -1)); } else if (r.hop) { this.rot(l.n, S(ph + (l.n[0] === 'f' ? .8 : 0)) * .7 * wk, 0, 0); } else { this.rot(l.n, S(p) * .62 * wk * (.6 + run * .5), 0, 0); this.rot(l.n + '2', Math.max(0, S(p + 2.2)) * .8 * wk, 0, 0); } }
      if (r.type === 'quad') { y += (r.hop ? Math.max(0, S(ph)) * .2 : Math.abs(S(ph)) * .035) * wk; this.rot('body', S(ph * (run > 1 ? 1 : 2)) * .035 * wk * (r.hop ? 3 : 1), 0, 0); this.rot('hip', 0, S(ph) * .06 * wk, 0); } if (r.type === 'biped') { y += Math.abs(S(ph)) * .04 * wk; this.rot('body', run * .08 * wk, S(ph) * .08 * wk, S(ph) * .05 * wk); } if (r.type === 'blob') { sy *= 1 + S(ph) * .16 * wk; y += Math.max(0, S(ph)) * .12 * wk; }
      if (r.ears) for (const e of r.ears) this.rot(e, S(t * 3 + e.length) * .03 - wk * .25 + (S(t * .8) > .97 ? .3 : 0), 0, S(t * 1.1) * .05);
      for (const [i, c] of r.tails.entries()) c.forEach((b, j) => r.tent ? this.rot(b, S(t * 2.2 + i * 1.1 - j * .9) * .16 + wk * .1, 0, Math.cos(t * 1.9 + i * 1.7 - j * .8) * .14) : this.rot(b, S(t * 1.6 + i - j * .5) * .06, S(t * (2 + wk * 5) + i * .7 - j * .75) * (r.type === 'fish' ? .3 : .17 + wk * .1), 0));
      const fly = r.fly && (r.type !== 'bird' || wk > .15 || r.floaty || this.air); for (const w of r.wings) { const am = w.amp; if (r.type === 'manta') { this.rot(w.n, 0, 0, w.s * S(t * 2.4) * .4); this.rot(w.n + '2', 0, 0, w.s * S(t * 2.4 - .8) * .5); } else if (fly) { const f = r.type === 'moth' ? 15 : 9.5; if (r.type === 'moth') this.rot(w.n, 0, w.s * (S(t * f) * .75 * am + .1), 0); else { this.rot(w.n, 0, 0, w.s * (S(t * f) * .75 + .12) * am); this.rot(w.n + '2', 0, 0, w.s * S(t * f - 1) * .55 * am); } } else if (A === 'cast' || A === 'roar') { this.rot(w.n, 0, 0, w.s * .5 * pk); this.rot(w.n + '2', 0, 0, w.s * .3 * pk); } else { this.rot(w.n, -.15, w.s * .45, w.s * (.38 + br * .05)); this.rot(w.n + '2', 0, w.s * .5, w.s * (-.55 + br * .05)); } }
      if (r.fly && fly && r.type === 'bird' && !r.floaty) { y += .35 * Math.max(wk, this.air ? 1 : 0) + S(t * 9.5) * .02; } for (const m of r.arms) { if (m.fin) this.rot(m.n, 0, 0, m.s * S(t * 4) * .35); else this.rot(m.n, S(t * 1.8 + m.s) * .06 + S(ph + (m.s > 0 ? 3.14 : 0)) * .5 * wk, 0, m.s * (.04 + br * .04)); }
      if (r.spine) r.spine.forEach((b, i) => this.rot(b, S(t * 1.5 - i * .6) * .06, S(t * (1.2 + wk * 4) - i * .7) * (.07 + wk * .09), 0)); if (r.slither) r.slither.forEach((b, i) => this.rot(b, 0, S(t * (1.4 + wk * 6) + i * .9) * (.05 + wk * .2), 0));
      if (r.floaty) y += S(t * 1.9) * r.floaty * .5 + r.floaty * .5; const big = r.type === 'serpent' || r.type === 'ghost' ? .6 : 1;
      if (A === 'attack') { const w = a < .35 ? -a / .35 : a < .55 ? -1 + (a - .35) / .2 * 2.4 : 1.4 * (1 - (a - .55) / .45); rx += w * .28 * big; z += w * .22; this.addRot('head', -w * .25, 0, 0); this.addRot('jaw', .5, 0, 0); for (const m of r.arms) this.addRot(m.n, -w * 1.1, 0, 0); for (const l of r.legs) if (l.n.startsWith('fl')) this.addRot(l.n, -Math.max(0, w) * .8, 0, 0); }
      if (A === 'cast' || A === 'roar') { rx -= pk * .2 * big; y += pk * .08; this.addRot('head', -.35 * pk + (A === 'roar' ? S(t * 40) * .03 : 0), 0, 0); this.addRot('neck', -.15 * pk, 0, 0); for (const m of r.arms) this.addRot(m.n, -1.4 * pk, 0, m.s * .7 * pk); for (const l of r.legs) if (l.n.startsWith('fl')) this.addRot(l.n, -.5 * pk, 0, 0); }
      if (A === 'happy') { y += Math.abs(S(a * 12.6)) * .28; rz += S(a * 12.6) * .08; }
    }
    if (A === 'hit') { const w = (1 - a) * S(a * 30); I.position.x = w * .12; rx -= pk * .22; z -= pk * .16; } else I.position.x = 0; if (A === 'faint') { const e = 1 - Math.pow(1 - a, 3); rz = e * 1.25; y = -e * .05 * (r.floaty ? 4 : 1); this.u.uDis.value = clamp((a - .55) / .45, 0, 1); }
    I.rotation.set(rx, 0, rz); I.position.y = y * (this.k || 1); I.position.z = z * (this.k || 1); I.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); if (this.flashT > 0) { this.flashT -= dt; this.u.uFlash.value.w = Math.max(0, this.flashT / .25); }
  }
  flash(c = '#ffffff') { const q = new T.Color(c); this.u && this.u.uFlash.value.set(q.r, q.g, q.b, 1); this.flashT = .25; }
  dispose() { this.gone = true; if (this.parent) this.parent.remove(this); if (this.mat) { this.mat.dispose(); this.mesh.skeleton.dispose(); this.g.ref--; if (this.g.dead && !this.g.ref) this.g.G.dispose(); } }
}
