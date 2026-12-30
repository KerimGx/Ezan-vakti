// Parçacıklar: bütün parçacıklar tek çizimde. Alev, patlama, duman ve su kare kare canlanır; kıvılcımlar uçtuğu yöne uzar, taşlar yerde seker.
// Büyük ağ efektleri (ışın, dalga, kristal, mühür...) gfx/efekt.js'te
import * as THREE from 'three';
import { EFD, bolluk } from './efektdoku.js';
import { SEKIL } from './efektad.js';
import { tween, E } from '../core.js';
// kare kare canlananlar: ilk karenin yeri
const FILM = { alev: 0, patlama: 16, duman: 32, su: 48, sis: 112 },
  // eski adlar
  AD = { flame: 'alev', smoke: 'duman' },
  // boyalı şekiller: ışık gibi değil, cisim gibi durur
  DOLU = new Set([
    'leaf',
    'mese',
    'petal',
    'feather',
    'kristal',
    'drop',
    'chip',
    'kiymik',
    'heart',
    'nota',
    'uyku',
    'yildiz8',
    'fener',
    'ayak',
    'goz',
    'cicek',
    'dis',
    'kalp2',
    'findik',
    'baloncuk',
    'kum',
    'hayaletcik',
    'yarasa',
    'kart',
  ]),
  // tek tek seçilen çeşitler
  CESIT = { elektrik: 6, carpma: 4 };
const YER = new Map();
/** şekil adı → [ilk kare, film mi (0 değil, 1 film, n çeşit), dolu mu] */
function sekil(k) {
  let y = YER.get(k);
  if (y) return y;
  const a = AD[k] || k;
  if (a in FILM) y = [FILM[a], 1, 0];
  else if (a in CESIT) y = [64 + SEKIL.indexOf(a + '0'), CESIT[a], 0];
  else y = [64 + Math.max(0, SEKIL.indexOf(a)) + (DOLU.has(a) ? 64 : 0), 0, 1];
  YER.set(k, y);
  return y;
}
const N = 1200;
const VS = /* glsl */ `
attribute vec4 ip,ic,ih,ir,iv; varying vec2 u; varying vec4 c; varying vec3 h; varying vec4 r; uniform float uIt;
void main(){ float b=abs(ip.w); vec2 q=position.xy; u=vec2(ip.w<0.?.5-q.x:q.x+.5,.5-q.y); c=ic; h=ih.rgb; r=vec4(ir.y,ir.z,ir.w,ih.w);
  vec4 v=viewMatrix*vec4(ip.xyz,1.);
  if(iv.w>0.){ vec3 w=(viewMatrix*vec4(iv.xyz,0.)).xyz; float L=length(w.xy); vec2 y=L>1e-4?w.xy/L:vec2(0.,1.); v.xy+=vec2(y.y,-y.x)*q.x*b+y*q.y*(b+L*iv.w); }
  else { float s=sin(ir.x),k=cos(ir.x); q*=b; v.xy+=vec2(q.x*k-q.y*s,q.x*s+q.y*k); }
  gl_Position=projectionMatrix*v;
  /* derinlikte biraz öne alınır: yere ya da gövdeye girdiği yerde keskin çizgi kalmasın */
  if(uIt>0.){ vec4 w=projectionMatrix*vec4(v.xy,min(v.z+b*uIt,-.3),1.); gl_Position.z=w.z/w.w*gl_Position.w; }
}`;
const FS = /* glsl */ `
uniform sampler2D m; varying vec2 u; varying vec4 c; varying vec3 h; varying vec4 r;
vec2 yer(float i){ return (vec2(mod(i,8.),floor(i/8.+.001))+clamp(u,.004,.996))/8.; }
void main(){ float i=floor(r.x+.5), d, k; vec3 col;
  if(i<64.){ vec2 a=texture2D(m,yer(i)).rg; if(r.y>0.) a=mix(a,texture2D(m,yer(i+1.)).rg,r.y); d=a.r; k=a.g/max(d,.08);
    if(i>47.){ /* su: dolu yeri saydam, üst kıyısı köpük */ vec2 t=yer(i); float e=clamp(d*2.-texture2D(m,t+vec2(-.0035,-.0045)).r-texture2D(m,t+vec2(.0035,-.0045)).r,0.,1.); k=clamp(max(k*.75,e*1.3),0.,1.); d*=mix(.5,1.,smoothstep(.3,.75,k)); } }
  else if(i<128.){ float a=texture2D(m,yer(i-64.)).b; if(r.y>0.) a=mix(a,texture2D(m,yer(i-63.)).b,r.y); d=a; k=smoothstep(.35,1.,a); }
  else { float a=texture2D(m,yer(i-128.)).b; d=min(1.,a*3.2); k=a*a*.92; }
  float al=d*c.a; if(al<.004) discard;
  /* gövde rengi koyu yanında doyar, çekirdeğe doğru açılır */
  col=k<.5?mix(c.rgb*(c.rgb*.62+.2),c.rgb,k*2.):mix(c.rgb,h,(k*2.-1.)*r.w);
  gl_FragColor=linearToOutputTexel(vec4(col,1.)); gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-r.z));
}`;
const col = new THREE.Color(),
  rnd = (a, b) => a + Math.random() * (b - a),
  J = v => (Array.isArray(v) ? rnd(v[0], v[1]) : v),
  sec = c => (Array.isArray(c) ? c[(Math.random() * c.length) | 0] : c);
let GEO = null;
export class Particles {
  constructor(scene) {
    const g = (this.g = new THREE.InstancedBufferGeometry());
    GEO = GEO || [
      new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3),
      new THREE.BufferAttribute(new Uint16Array([0, 1, 2, 0, 2, 3]), 1),
    ];
    g.setAttribute('position', GEO[0]);
    g.setIndex(GEO[1]);
    this.at = ['ip', 'ic', 'ih', 'ir', 'iv'].map(n => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(n, a);
      return a;
    });
    g.instanceCount = 0;
    this.u = { m: EFD.efekt, uIt: { value: 0 } };
    this.ag = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: this.u,
        vertexShader: VS,
        fragmentShader: FS,
      }),
    );
    this.ag.frustumCulled = false;
    this.ag.renderOrder = 9;
    this.scene = scene;
    scene.add(this.ag);
    this.L = [];
    this.em = [];
    this.ek = []; // her karede çağrılanlar (kuyruklar, uçuşan taşlar): f(dt) false dönerse biter
    this.yer = null; // (x, z) → zemin yüksekliği
  }
  /** o: kind, n, p, r (yayılma), v, sp (rastgele hız), s, s1, life, c, c1 (bitiş rengi), ck (çekirdek rengi), g (yerçekimi), drag, add (0–1 ya da false),
   *  rot, spin, a, orb (dönme), flat, delay, fin (belirme payı), uz (hız yönünde uzama, sn), tb (çalkantı), sek (yerde sekme 0–1), kac (ilk film karesi) */
  emit(o) {
    const n0 = o.n || 1,
      n = n0 > 3 ? Math.ceil(n0 * bolluk()) : n0,
      [k0, film, dolu] = sekil(o.kind || 'glow'),
      ad = o.add === false ? 0 : o.add === true || o.add == null ? 1 : o.add,
      alev = k0 === 0 && film;
    for (let i = 0; i < n; i++) {
      if (this.L.length >= N) return;
      const a = Math.random() * 6.283,
        z = Math.random() * 2 - 1,
        q = Math.sqrt(1 - z * z),
        d = Math.cbrt(Math.random()) * (o.r || 0),
        ux = Math.cos(a) * q,
        uz = Math.sin(a) * q,
        s = J(o.sp || 0),
        v = o.v,
        fl = o.flat,
        p = {};
      col.set(sec(o.c) || '#fff');
      p.r = col.r;
      p.g = col.g;
      p.b = col.b;
      if (o.c1) col.set(sec(o.c1));
      p.r1 = col.r;
      p.g1 = col.g;
      p.b1 = col.b;
      if (o.ck) col.set(o.ck);
      else col.setRGB(p.r + (1 - p.r) * (dolu ? 0.3 : 0.62), p.g + (1 - p.g) * (dolu ? 0.3 : 0.62), p.b + (1 - p.b) * (dolu ? 0.3 : 0.62));
      p.hr = col.r;
      p.hg = col.g;
      p.hb = col.b;
      p.x = o.p.x + ux * d;
      p.y = o.p.y + (fl ? 0 : z * d);
      p.z = o.p.z + uz * d;
      p.vx = ux * s + (v ? (v.x ?? v[0]) : 0);
      p.vy = (fl ? Math.random() * s * 0.4 : z * s) + (v ? (v.y ?? v[1]) : 0);
      p.vz = uz * s + (v ? (v.z ?? v[2]) : 0);
      p.s = J(o.s || 0.3);
      p.s1 = o.s1 == null ? null : J(o.s1);
      p.L = J(o.life || 0.7);
      p.t = -(o.delay ? J(o.delay) : 0);
      p.G = o.g || 0;
      p.dr = o.drag || 0;
      p.k = film > 1 ? k0 + ((Math.random() * film) | 0) : k0;
      p.fl = film === 1;
      p.ka = o.kac || 0;
      p.ay = Math.random() < 0.5 ? -1 : 1;
      p.ro = o.rot ?? (alev ? rnd(-0.3, 0.3) : Math.random() * 6.28);
      p.sn = alev && !o.spin ? 0 : J(o.spin || 0);
      p.a = o.a ?? 1;
      p.ad = ad;
      p.o = o.orb || 0;
      p.ox = o.p.x;
      p.oz = o.p.z;
      p.fi = o.fin ?? (film === 1 ? 0.06 : 0.12);
      p.al = o.fl || film === 1;
      p.uz = o.uz || 0;
      p.tb = o.tb || 0;
      p.sk = o.sek ?? -1;
      p.f = Math.random() * 40;
      this.L.push(p);
    }
  }
  /** süreli yayıcı: dur saniye boyunca hız adet/sn, pos fonksiyonu */
  stream(dur, rate, f) {
    const e = { t: dur, rate: rate * (rate > 12 ? bolluk() : 1), f, ac: 0 };
    this.em.push(e);
    return e;
  }
  /** her karede çağrılacak iş; false dönünce biter */
  her(f) {
    this.ek.push(f);
    return f;
  }
  update(dt) {
    for (let i = this.ek.length - 1; i >= 0; i--) if (this.ek[i](dt) === false) this.ek.splice(i, 1);
    for (let i = this.em.length - 1; i >= 0; i--) {
      const e = this.em[i];
      e.t -= dt;
      e.ac += dt * e.rate;
      while (e.ac > 1) {
        e.ac--;
        const o = e.f();
        if (o) this.emit(o);
      }
      if (e.t <= 0) this.em.splice(i, 1);
    }
    const L = this.L,
      [P, C, H, R, W] = this.at.map(a => a.array);
    let n = 0;
    for (let i = L.length - 1; i >= 0; i--) {
      const q = L[i];
      q.t += dt;
      if (q.t >= q.L) {
        L[i] = L[L.length - 1];
        L.pop();
      }
    }
    // önce örtenler, sonra ışıyanlar çizilir
    for (let tur = 0; tur < 2; tur++)
      for (const q of L) {
        if (q.t < 0 || q.ad > 0.6 !== !!tur) continue;
        const k = q.t / q.L,
          d = Math.exp(-q.dr * dt);
        q.vx *= d;
        q.vz *= d;
        q.vy = q.vy * d - q.G * dt;
        if (q.tb) {
          const f = q.f + q.t * 3;
          q.vx += Math.sin(q.y * 2.6 + f) * q.tb * dt;
          q.vy += Math.sin(q.z * 2.9 + f * 1.3) * q.tb * 0.6 * dt;
          q.vz += Math.sin(q.x * 2.7 + f * 0.8) * q.tb * dt;
        }
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        if (q.sk >= 0 && q.vy < 0) {
          const y = (this.yer ? this.yer(q.x, q.z) : 0) + q.s * 0.3;
          if (q.y < y) {
            q.y = y;
            q.vy = q.vy < -0.6 ? -q.vy * q.sk : 0;
            q.vx *= 0.6;
            q.vz *= 0.6;
            q.sn *= 0.45;
            if (!q.sk) q.t = Math.max(q.t, q.L * 0.8);
          }
        }
        if (q.o) {
          const s = Math.sin(q.o * dt),
            c = Math.cos(q.o * dt),
            X = q.x - q.ox,
            Z = q.z - q.oz;
          q.x = q.ox + X * c - Z * s;
          q.z = q.oz + X * s + Z * c;
        }
        q.ro += q.sn * dt;
        const f = k < q.fi ? k / q.fi : 1 - (k - q.fi) / (1 - q.fi),
          i = n * 4;
        P[i] = q.x;
        P[i + 1] = q.y;
        P[i + 2] = q.z;
        P[i + 3] = (q.s1 === null ? q.s : q.s + (q.s1 - q.s) * (1 - (1 - k) ** 2)) * q.ay;
        C[i] = q.r + (q.r1 - q.r) * k;
        C[i + 1] = q.g + (q.g1 - q.g) * k;
        C[i + 2] = q.b + (q.b1 - q.b) * k;
        C[i + 3] = q.a * (q.al ? Math.min(1, f * 3) : f);
        H[i] = q.hr;
        H[i + 1] = q.hg;
        H[i + 2] = q.hb;
        H[i + 3] = 1 - k * 0.5;
        R[i] = q.ro;
        if (q.fl) {
          const ka = Math.min(14.99, q.ka + (15 - q.ka) * k),
            t = ka | 0;
          R[i + 1] = q.k + t;
          R[i + 2] = ka - t;
        } else {
          R[i + 1] = q.k;
          R[i + 2] = 0;
        }
        R[i + 3] = q.ad;
        W[i] = q.vx;
        W[i + 1] = q.vy;
        W[i + 2] = q.vz;
        W[i + 3] = q.uz;
        n++;
      }
    this.g.instanceCount = n;
    this.ag.visible = n > 0;
    if (n)
      for (const a of this.at) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, n * 4);
        a.needsUpdate = true;
      }
  }
  clear() {
    this.L.length = this.em.length = 0;
  }
  // --- ağ tabanlı geçici efektler ---
  mesh(geo, o = {}) {
    const m = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({
        color: o.c || '#fff',
        transparent: true,
        opacity: o.a ?? 1,
        blending: o.add === false ? THREE.NormalBlending : THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        map: o.map || null,
        fog: false,
      }),
    );
    m.renderOrder = 7;
    this.scene.add(m);
    return m;
  }
  kill(m) {
    this.scene.remove(m);
    if (!m.geometry.userData.ortak) m.geometry.dispose();
    m.material.dispose();
  }
  /** yerde yayılan şok halkası */
  async shock(p, c, R = 3, d = 0.5, o = {}) {
    const m = this.mesh(new THREE.RingGeometry(0.74, 1, 48), { c, a: 0.9, add: o.add ?? false });
    m.position.copy(p);
    if (!o.up) m.rotation.x = -Math.PI / 2;
    else m.lookAt(o.up);
    await tween(
      d,
      k => {
        m.scale.setScalar(0.2 + k * R);
        m.material.opacity = (1 - k) * 0.75;
      },
      E.out,
    );
    this.kill(m);
  }
}
