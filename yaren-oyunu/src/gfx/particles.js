// Tek çizimlik parçacık havuzu (toplamalı + normal karışım) ve hazır efektler
import * as THREE from 'three';
import { tex } from './fx.js';
import { wait, tween, E } from '../core.js';
const KINDS = ['glow', 'dot', 'star', 'ring', 'smoke', 'leaf', 'flame', 'slash', 'heart', 'flake', 'drop', 'chip', 'bolt', 'shadow', 'swirl', 'petal'];
let AT = null;
function atlas() {
  if (AT) return AT;
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  KINDS.forEach((k, i) => {
    const x = (i % 4) * 128,
      y = (i >> 2) * 128;
    if (k === 'petal') {
      g.fillStyle = '#fff';
      g.beginPath();
      g.ellipse(x + 64, y + 64, 26, 48, 0.3, 0, 7);
      g.fill();
    } else g.drawImage(tex(k).image, x + 3, y + 3, 122, 122);
  });
  AT = new THREE.CanvasTexture(c);
  AT.colorSpace = THREE.SRGBColorSpace;
  AT.flipY = false;
  return AT;
}
const N = 520;
/** yumuşak kenarlı ışık malzemesi: 'isin' ortası parlak, 'kubbe' kenarı parlak, 'dalga' köpüklü su perdesi */
function soft(kind, c, core = '#ffffff') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: kind === 'kubbe' ? THREE.FrontSide : THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { c: { value: new THREE.Color(c) }, k: { value: new THREE.Color(core) }, a: { value: 1 }, t: { value: 0 } },
    vertexShader:
      'varying vec3 n,v; varying vec2 u; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; n=normalMatrix*normal; u=uv; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform vec3 c,k; uniform float a,t; varying vec3 n,v; varying vec2 u;
void main(){ float f=abs(dot(normalize(n),normalize(v))); vec3 col; float al;
${kind === 'isin' ? 'float s=.82+.18*sin(u.y*26.-t*34.+sin(u.x*12.)*2.); al=smoothstep(.02,.75,f)*s; col=mix(c,k,smoothstep(.62,.97,f)); gl_FragColor=vec4(col*al,al*.72)*a;' : kind === 'kubbe' ? 'al=pow(1.-f,1.7)*.95+.07; col=mix(c,k,pow(1.-f,4.)); gl_FragColor=vec4(col*al,al*.65)*a;' : 'float y=u.y+sin(u.x*22.+t*9.)*.018+sin(u.x*9.-t*6.)*.03, e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x); float foam=smoothstep(.8,.9,y); float st=.5+.5*sin(y*40.+sin(u.x*14.)*2.-t*16.); col=mix(c*(.62+.5*y),k,max(foam,smoothstep(.86,1.,st)*.35)); al=e*smoothstep(0.,.12,u.y)*smoothstep(1.,.93,y)*(.62+.38*foam); gl_FragColor=vec4(col*al,al*.85)*a;'}
#include <colorspace_fragment>
}`,
  });
}
class Pool {
  constructor(add) {
    const g = (this.g = new THREE.InstancedBufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    const A = (n, s) => {
      const a = new THREE.InstancedBufferAttribute(new Float32Array(N * s), s);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(n, a);
      return a;
    };
    this.p = A('ip', 4);
    this.c = A('ic', 4);
    this.r = A('ir', 2);
    g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { m: { value: atlas() } },
      vertexShader:
        'attribute vec4 ip,ic; attribute vec2 ir; varying vec2 u; varying vec4 c; void main(){ float s=sin(ir.x),k=cos(ir.x); vec2 q=position.xy*ip.w; q=vec2(q.x*k-q.y*s,q.x*s+q.y*k); vec4 v=viewMatrix*vec4(ip.xyz,1.); v.xy+=q; gl_Position=projectionMatrix*v; float i=floor(ir.y+.5); u=(vec2(mod(i,4.),floor(i/4.))+vec2(position.x+.5,.5-position.y))/4.; c=ic; }',
      fragmentShader:
        'uniform sampler2D m; varying vec2 u; varying vec4 c; void main(){ vec4 t=texture2D(m,u); gl_FragColor=vec4(c.rgb*t.rgb,t.a*c.a); if(gl_FragColor.a<.004) discard; #include <colorspace_fragment>\n }'.replace(
          '#include',
          '\n#include',
        ),
    });
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = add ? 9 : 8;
    this.L = [];
  }
}
const col = new THREE.Color(),
  col2 = new THREE.Color(),
  rnd = (a, b) => a + Math.random() * (b - a),
  J = v => (Array.isArray(v) ? rnd(v[0], v[1]) : v);
export class Particles {
  constructor(scene) {
    this.A = new Pool(true);
    this.B = new Pool(false);
    this.scene = scene;
    scene.add(this.A.mesh, this.B.mesh);
    this.em = [];
    this.tmp = [];
  }
  /** o: kind,n,p(Vector3),r(yayılma),v(Vector3|[x,y,z]),sp(rastgele hız),s,s1,life,c,c1,g(yerçekimi),drag,add,rot,spin,a,orb,rise */
  emit(o) {
    const P = o.add === false ? this.B : this.A,
      n = o.n || 1;
    for (let i = 0; i < n; i++) {
      if (P.L.length >= N) return;
      const a = Math.random() * 6.283,
        z = Math.random() * 2 - 1,
        q = Math.sqrt(1 - z * z),
        d = Math.cbrt(Math.random()) * (o.r || 0),
        ux = Math.cos(a) * q,
        uz = Math.sin(a) * q,
        s = J(o.sp || 0),
        v = o.v;
      col.set(Array.isArray(o.c) ? o.c[(Math.random() * o.c.length) | 0] : o.c || '#fff');
      col2.set(o.c1 || col);
      const fl = o.flat;
      P.L.push({
        x: o.p.x + ux * d,
        y: o.p.y + (fl ? 0 : z * d),
        z: o.p.z + uz * d,
        vx: ux * s + (v ? (v.x ?? v[0]) : 0),
        vy: (fl ? Math.random() * s * 0.4 : z * s) + (v ? (v.y ?? v[1]) : 0),
        vz: uz * s + (v ? (v.z ?? v[2]) : 0),
        s: J(o.s || 0.3),
        s1: o.s1 ?? null,
        L: J(o.life || 0.7),
        t: -(o.delay ? J(o.delay) : 0),
        r: col.r,
        g: col.g,
        b: col.b,
        r1: col2.r,
        g1: col2.g,
        b1: col2.b,
        G: o.g || 0,
        dr: o.drag || 0,
        k: KINDS.indexOf(o.kind || 'glow'),
        ro: o.rot ?? Math.random() * 6.28,
        sn: J(o.spin || 0),
        a: o.a ?? 1,
        o: o.orb || 0,
        ox: o.p.x,
        oz: o.p.z,
        fi: o.fin ?? 0.12,
        al: o.fl,
      });
    }
  }
  /** süreli yayıcı: dur saniye boyunca hız adet/sn, pos fonksiyonu */
  stream(dur, rate, f) {
    const e = { t: dur, rate, f, ac: 0 };
    this.em.push(e);
    return e;
  }
  update(dt) {
    for (let i = this.em.length - 1; i >= 0; i--) {
      const e = this.em[i];
      e.t -= dt;
      e.ac += dt * e.rate;
      while (e.ac > 1) {
        e.ac--;
        this.emit(e.f());
      }
      if (e.t <= 0) this.em.splice(i, 1);
    }
    for (const P of [this.A, this.B]) {
      const L = P.L,
        p = P.p.array,
        c = P.c.array,
        r = P.r.array;
      let n = 0;
      for (let i = L.length - 1; i >= 0; i--) {
        const q = L[i];
        q.t += dt;
        if (q.t >= q.L) {
          L[i] = L[L.length - 1];
          L.pop();
        }
      }
      for (const q of L) {
        if (q.t < 0) continue;
        const k = q.t / q.L,
          d = Math.exp(-q.dr * dt);
        q.vx *= d;
        q.vz *= d;
        q.vy = q.vy * d - q.G * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.z += q.vz * dt;
        if (q.o) {
          const s = Math.sin(q.o * dt),
            C = Math.cos(q.o * dt),
            X = q.x - q.ox,
            Z = q.z - q.oz;
          q.x = q.ox + X * C - Z * s;
          q.z = q.oz + X * s + Z * C;
        }
        q.ro += q.sn * dt;
        const f = k < q.fi ? k / q.fi : 1 - (k - q.fi) / (1 - q.fi);
        p[n * 4] = q.x;
        p[n * 4 + 1] = q.y;
        p[n * 4 + 2] = q.z;
        p[n * 4 + 3] = q.s1 === null ? q.s : q.s + (q.s1 - q.s) * (1 - (1 - k) ** 2);
        c[n * 4] = q.r + (q.r1 - q.r) * k;
        c[n * 4 + 1] = q.g + (q.g1 - q.g) * k;
        c[n * 4 + 2] = q.b + (q.b1 - q.b) * k;
        c[n * 4 + 3] = q.a * (q.al ? Math.min(1, f * 2.4) : f);
        r[n * 2] = q.ro;
        r[n * 2 + 1] = q.k;
        n++;
      }
      P.g.instanceCount = n;
      P.mesh.visible = n > 0;
      if (n)
        for (const a of [P.p, P.c, P.r]) {
          a.clearUpdateRanges();
          a.addUpdateRange(0, n * a.itemSize);
          a.needsUpdate = true;
        }
    }
  }
  clear() {
    this.A.L.length = this.B.L.length = 0;
    this.em.length = 0;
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
    m.geometry.dispose();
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
  sm(geo, kind, c, core) {
    const m = new THREE.Mesh(geo, soft(kind, c, core));
    m.renderOrder = 7;
    m.frustumCulled = false;
    this.scene.add(m);
    return m;
  }
  /** a'dan b'ye ışın */
  async beam(a, b, c, w = 0.35, d = 0.55, core = '#ffffff') {
    const L = a.distanceTo(b),
      m = this.sm(new THREE.CylinderGeometry(w, w, 1, 20, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), 'isin', c, core);
    m.position.copy(a);
    m.lookAt(b);
    await tween(
      d,
      k => {
        const g = Math.min(1, k * 5),
          f = k > 0.7 ? (1 - k) / 0.3 : 1,
          j = 1 + Math.sin(k * 70) * 0.08;
        m.scale.set(f * j, f * j, L * g);
        m.material.uniforms.t.value = k * d;
      },
      E.lin,
    );
    this.kill(m);
  }
  /** a'dan b'ye ilerleyen dalga perdesi; her karede f(konum, k) */
  async wave(a, b, c, core, d, y, f) {
    const g = new THREE.CylinderGeometry(3, 2.6, 1.9, 40, 6, true, Math.PI - 0.95, 1.9).translate(0, 0.95, 2.6),
      m = this.sm(g, 'dalga', c, core);
    m.lookAt(b.x - a.x, 0, b.z - a.z);
    m.position.set(0, y, 0);
    await tween(
      d,
      k => {
        const x = a.x + (b.x - a.x) * k,
          z = a.z + (b.z - a.z) * k,
          h = Math.sin(Math.min(1, k * 1.15) * Math.PI) ** 0.6;
        m.position.set(x, y - 0.05, z);
        m.scale.set(1, 0.15 + h * 1.05, 1);
        m.material.uniforms.a.value = Math.min(1, k * 6) * (k > 0.82 ? (1 - k) / 0.18 : 1);
        m.material.uniforms.t.value = k * d;
        f && f(m.position, k);
      },
      E.lin,
    );
    this.kill(m);
  }
  /** kırık şimşek */
  async bolt(a, b, c, d = 0.32, w = 0.16) {
    for (let q = 0; q < 3; q++) {
      const pts = [],
        n = 9;
      for (let i = 0; i <= n; i++) {
        const p = a.clone().lerp(b, i / n);
        if (i && i < n) p.add(new THREE.Vector3(rnd(-0.35, 0.35), rnd(-0.2, 0.2), rnd(-0.35, 0.35)));
        pts.push(p);
      }
      const cv = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.05),
        m = this.mesh(new THREE.TubeGeometry(cv, 26, w, 5), { c, a: 0.5 }),
        m2 = this.mesh(new THREE.TubeGeometry(cv, 26, w * 0.4, 5), { c: '#fff', a: 1 });
      await wait(d / 3);
      this.kill(m);
      this.kill(m2);
    }
  }
}
