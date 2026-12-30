// Büyük savaş efektleri: akan enerji yüzeyleri, kristal ve kaya, yer mühürleri, şerit ve şimşek, ışın, dalga, hortum, hayal nesneler.
// Hepsinin ilk değişkeni parçacık sahnesidir (Particles); bitince kendileri kalkar.
import * as THREE from 'three';
import { U } from './materials.js';
import { EFD, bolluk } from './efektdoku.js';
import { MUHUR, IZ } from './efektad.js';
import { tween, wait, E } from '../core.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  R = Math.random,
  rnd = (a, b) => a + R() * (b - a),
  YUK = V(0, 1, 0),
  Z1 = V(0, 0, 1);
const CIKTI = 'gl_FragColor=linearToOutputTexel(vec4(col,1.)); gl_FragColor=vec4(gl_FragColor.rgb*al,al*(1.-add));';
const mal = (u, vs, fs, o = {}) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: u,
    vertexShader: vs,
    fragmentShader: fs,
    ...o,
  });
const renk = c => ({ value: c?.isColor ? c : new THREE.Color(c) }),
  d4 = a => ({ value: new THREE.Vector4(...a) });
// ================= malzemeler =================
const AKIS_V = /* glsl */ `
uniform sampler2D uGur; uniform float uTime,dis,faz; uniform vec4 ns,ky; varying vec2 u; varying float f; varying vec3 nw;
void main(){ u=uv; vec3 p=position; if(dis>0.) p+=normal*(texture2D(uGur,uv*ns.xy*.6+ky.xy*uTime*.8+faz).r-.45)*dis;
  vec4 v=modelViewMatrix*vec4(p,1.); vec3 n=normalize(normalMatrix*normal); f=abs(dot(n,normalize(-v.xyz))); nw=n; gl_Position=projectionMatrix*v; }`;
const AKIS_F = /* glsl */ `
uniform sampler2D uGur; uniform float uTime,a,er,add,fr,faz,pr,su,sg; uniform vec3 c0,c1,c2; uniform vec4 ns,ky,ke; varying vec2 u; varying float f; varying vec3 nw;
void main(){
  float n1=texture2D(uGur,u*ns.xy+ky.xy*uTime+faz).r, n2=texture2D(uGur,u*ns.zw+ky.zw*uTime+faz*1.7).g;
  float n=clamp((n1*.62+n2*.38-.24)*1.9,0.,1.), m=1.;
  if(ke.x>0.) m*=smoothstep(0.,ke.x,u.x); if(ke.y>0.) m*=smoothstep(0.,ke.y,1.-u.x);
  if(ke.z>0.) m*=smoothstep(0.,ke.z,u.y); if(ke.w>0.) m*=smoothstep(0.,ke.w,1.-u.y);
  if(fr>0.) m*=smoothstep(0.,fr,f); else if(fr<0.) m*=pow(1.-f,-fr);
  if(su<8.) m*=smoothstep(su,su-.1,u.x)*smoothstep(su-sg,su-sg*.25,u.x);
  vec3 col; float al;
  if(pr>1.5){ /* su dalgası: dip koyu, tepe köpük */
    float kop=smoothstep(.7,.92,u.y+(n-.5)*.4), cz=smoothstep(.5,.82,texture2D(uGur,vec2(u.x*5.+n1*.35,u.y*.55+ky.y*uTime*.7)).b);
    col=mix(c0,c1,clamp(u.y*1.05+(n-.5)*.5,0.,1.)); col+=c1*pow(1.-f,2.)*.5; col=mix(col,c2,clamp(kop+cz*.34,0.,1.)); al=smoothstep(0.,.5,m*1.2-er+n*.3)*(.8+.2*kop)*a; }
  else {
    if(pr>.5) m*=pow(u.y,1.5)*smoothstep(1.,.93,u.y);
    float q=m*1.55+n*.95-1.-er; al=smoothstep(0.,.32,q)*a; float h=smoothstep(.1,1.7,q); if(pr>.5) h=max(h,smoothstep(.62,.9,u.y)*m*1.6);
    h=min(h,1.); col=h<.5?mix(c0,c1,h*2.):mix(c1,c2,h*2.-1.); col*=1.-.3*add; }
  if(al<.004) discard;
  ${CIKTI}
}`;
/** akan enerji yüzeyi. o: c0 kenar, c1 gövde, c2 çekirdek, ns (iki gürültünün sıklığı), ky (kayma hızları), ke (uv kenar yumuşaması), fr (>0 kenarı erir, <0 kenarı parlar), pr (1 kesik, 2 su) */
export const akis = o =>
  mal(
    {
      uGur: U.uGur,
      uTime: U.uTime,
      a: { value: o.a ?? 1 },
      er: { value: o.er || 0 },
      add: { value: o.add ?? 0.75 },
      fr: { value: o.fr || 0 },
      faz: { value: R() * 9 },
      pr: { value: o.pr || 0 },
      su: { value: o.su ?? 9 },
      sg: { value: o.sg ?? 0.7 },
      dis: { value: o.dis || 0 },
      c0: renk(o.c0),
      c1: renk(o.c1),
      c2: renk(o.c2),
      ns: d4(o.ns || [2, 1, 5, 2]),
      ky: d4(o.ky || [0, -0.6, 0.1, -1.1]),
      ke: d4(o.ke || [0, 0, 0, 0]),
    },
    AKIS_V,
    AKIS_F,
  );
const KATI_V = /* glsl */ `
varying vec3 w,o,nn; varying float ku;
void main(){ vec4 p=vec4(position,1.); vec3 n=normal; o=position;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=mat3(instanceMatrix)*n; o+=instanceMatrix[3].xyz*3.7;
  #endif
  ku=uv.y; p=modelMatrix*p; w=p.xyz; nn=normalize(mat3(modelMatrix)*n); gl_Position=projectionMatrix*viewMatrix*p; }`;
const KATI_F = /* glsl */ `
uniform sampler2D uGur; uniform vec3 uSun,uSunCol,c0,c1,c2,uVurC; uniform vec4 uVur; uniform float tur,er,a,isi,uTime,uLos,yy; varying vec3 w,o,nn; varying float ku;
void main(){ vec3 W=normalize(cameraPosition-w), N=tur>1.5&&tur<3.5?normalize(nn):normalize(cross(dFdx(w),dFdy(w))); if(dot(N,W)<0.) N=-N;
  float n1=texture2D(uGur,o.xy*.31+o.z*.23).r, n2=texture2D(uGur,o.zy*1.1+o.x*.7).g;
  if(er>0.&&n1*.6+n2*.4<er) discard;
  float d=max(dot(N,uSun),0.), fr=pow(1.-max(dot(N,W),0.),3.), ay=.5+.5*N.y; vec3 H=normalize(W+uSun); vec3 isik=(uSunCol*d*.62+mix(vec3(.30,.27,.36),vec3(.56,.62,.72),ay))*(1.-uLos*.6);
  vec3 col; float al=a, sp=pow(max(dot(N,H),0.),40.);
  if(tur<.5){ /* taş */ col=mix(c0,c1,clamp(n1*1.25-.1+N.y*.22,0.,1.))*(.72+.5*n2)*isik*1.25; col+=c2*isi*smoothstep(.085,.0,abs(n1-.47))*(.7+.3*sin(uTime*9.+o.x*4.)); }
  else if(tur<1.5){ /* buz, billur */ float ic=texture2D(uGur,vec2(o.x*2.2+o.z*2.,o.y*.3)).r; col=mix(c0,c1,clamp(d*.7+ic*.55+ku*.25,0.,1.))*(.55+.6*max(isik.r,isik.b)); col+=c2*(fr*.6+sp*1.1+smoothstep(.62,.8,ic)*.25)+mix(c1,c2,.4)*isi*(.1+.45*ku*ku); al*=.8+.2*fr; }
  else if(tur<2.5){ /* odun, kök */ float iz=texture2D(uGur,vec2(o.x*2.+o.z*2.,o.y*.35)).b; col=mix(c0,c1,clamp(iz*1.3-.1+N.y*.2,0.,1.))*(.75+.45*n2)*isik*1.3; col+=c2*isi*fr; }
  else { /* maden, kabuk: parlak */ col=mix(c0,c1,clamp(.35+.5*N.y+.35*d,0.,1.))*(.9+.2*n2)*isik*1.2; col+=c2*(sp*1.2+fr*(.45+isi*.4))+c1*isi*(.22+.25*n2); }
  if(uVur.w>0.){ vec3 l=uVur.xyz-w; float q=length(l), k=max(0.,1.-q/uVur.w); col+=mix(c1,c0,.3)*uVurC*k*k*(.35+.65*max(0.,dot(N,l/q)))*1.4; }
  if(yy>-90.) col*=mix(.45,1.,smoothstep(0.,.35,w.y-yy));
  if(er>0.) col=mix(c2*1.4,col,smoothstep(er,er+.09,n1*.6+n2*.4));
  col=min(col,.75)+.25*(1.-exp(-max(col-.75,0.)*3.)); gl_FragColor=linearToOutputTexel(vec4(col,1.)); gl_FragColor=vec4(gl_FragColor.rgb*al,al); }`;
/** kristal, kaya, kök, maden. tur: 0 taş, 1 buz, 2 odun, 3 maden */
export const kati = o =>
  mal(
    {
      uGur: U.uGur,
      uTime: U.uTime,
      uSun: U.uSun,
      uSunCol: U.uSunCol,
      uVur: U.uVur,
      uVurC: U.uVurC,
      uLos: U.uLos,
      c0: renk(o.c0),
      c1: renk(o.c1),
      c2: renk(o.c2),
      tur: { value: o.tur || 0 },
      er: { value: 0 },
      a: { value: o.a ?? 1 },
      isi: { value: o.isi || 0 },
      yy: { value: o.yy ?? -99 },
    },
    KATI_V,
    KATI_F,
    { depthWrite: true },
  );
const YER_F = /* glsl */ `
uniform sampler2D m,uGur; uniform float i,kn,a,k,q,isi,add,uTime,nu; uniform vec3 c,ck; varying vec2 u;
void main(){ vec2 p=mat2(cos(q),sin(q),-sin(q),cos(q))*u*.5+.5; if(max(abs(p.x-.5),abs(p.y-.5))>.497) discard; float r=length(u);
  vec3 t=texture2D(m,(vec2(mod(i,4.),floor(i/4.+.001))+vec2(p.x,1.-p.y))/4.).rgb; float s=kn<.5?t.r:t.g, g=kn<.5?t.b:s*s*.4;
  float on=k*1.3-r, ac=smoothstep(0.,.2,on), ce=smoothstep(.2,0.,abs(on-.07))*step(k,.985); float al=min(1.,(s+g*isi*(.85+.15*sin(uTime*7.)))*ac*a); if(al<.004) discard;
  vec3 col=mix(c,ck,clamp(s*s*.8*isi+ce,0.,1.));
  if(nu>0.){ float n=texture2D(uGur,u*.55+vec2(0.,uTime*-.8)).r, n2=texture2D(uGur,u*1.4+vec2(.3,uTime*-1.3)).g; n=n*.6+n2*.4; col=mix(c*c*.9,c,smoothstep(.25,.45,n)); col=mix(col,ck,smoothstep(.46,.68,n+(1.-r)*.16)); al*=smoothstep(.18,.36,n+(1.-r)*.3); }
  ${CIKTI}
}`;
const yerMal = o =>
  mal(
    {
      m: EFD.muhur,
      uGur: U.uGur,
      uTime: U.uTime,
      nu: { value: o.nu || 0 },
      i: { value: o.i },
      kn: { value: o.kn },
      a: { value: 0 },
      k: { value: 0 },
      q: { value: o.q || 0 },
      isi: { value: o.isi || 0 },
      add: { value: o.add || 0 },
      c: renk(o.c),
      ck: renk(o.ck || '#ffffff'),
    },
    'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    YER_F,
    { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 },
  );
const SERIT_V = /* glsl */ `
attribute vec3 teg; attribute vec4 sb; varying vec3 s;
void main(){ vec4 v=modelViewMatrix*vec4(position,1.), w=modelViewMatrix*vec4(position+teg,1.); vec2 d=w.xy*(v.z/min(w.z,-.01))-v.xy; float L=length(d); d=L>1e-5?d/L:vec2(0.,1.);
  v.xy+=vec2(-d.y,d.x)*sb.x*sb.y; s=vec3(sb.x,sb.z,sb.w); gl_Position=projectionMatrix*v; }`;
const SERIT_F = /* glsl */ `
uniform sampler2D uGur; uniform float uTime,a,add,gz,ic; uniform vec3 c,ck; varying vec3 s;
void main(){ float x=abs(s.x), n=gz>0.?texture2D(uGur,vec2(s.y*1.7-uTime*1.4,s.x*.22+s.z)).r:.5; float q=smoothstep(ic+.22,ic*.4,x), h=pow(1.-x,2.1);
  float al=max(q,h*.62)*s.z*a; if(gz>0.) al*=smoothstep(0.,.35,n*1.5-gz*(1.-s.z)-x*.45); if(al<.004) discard; vec3 col=mix(c,ck,q*min(1.,s.z*1.6));
  ${CIKTI}
}`;
const KUBBE_V =
  'varying vec3 n,v,w; varying vec2 u; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; n=normalMatrix*normal; w=(modelMatrix*vec4(position,1.)).xyz; u=uv; gl_Position=projectionMatrix*p; }';
const KUBBE_F = /* glsl */ `
uniform sampler2D uGur; uniform vec3 c,k; uniform float a,t,ag,hy,er,add,uTime; varying vec3 n,v,w; varying vec2 u;
void main(){ float f=abs(dot(normalize(n),normalize(v))), al; vec3 col;
  float g=texture2D(uGur,w.xy*.35+w.z*.3+vec2(0.,-uTime*.25)).r;
  if(hy>.5){ /* hayal nesne: içi sis, kenarı ışık */ float fr=pow(1.-f,1.6); al=(.34+.3*g+fr*.7)*smoothstep(er-.12,er+.12,g+.02); col=mix(c,k,min(1.,fr*1.1+smoothstep(.12,0.,abs(g-er))*step(.001,er))); }
  else { float fr=pow(1.-f,1.7); al=fr*.95+.07; col=mix(c,k,pow(1.-f,4.));
    if(ag>0.){ /* sekiz köşeli yıldız örgüsü */ vec2 p=fract(u*vec2(12.,6.))-.5; vec2 q=vec2(p.x+p.y,p.x-p.y)*.7071; p=abs(p); q=abs(q); float y=min(max(p.x,p.y),max(q.x,q.y)), cz=smoothstep(.035,.01,abs(y-.3))+smoothstep(.03,.01,abs(max(p.x,p.y)-.49))*.6;
      float ba=smoothstep(.25,0.,abs(u.y-1.15+t*1.3)); al+=cz*ag*(.3+ba*.9)*(.35+fr); col=mix(col,k,cz*.7); } }
  al=min(al,1.)*a; if(al<.004) discard;
  ${CIKTI}
}`;
export const kubbeMal = o =>
  mal(
    {
      uGur: U.uGur,
      uTime: U.uTime,
      c: renk(o.c),
      k: renk(o.k || '#ffffff'),
      a: { value: o.a ?? 1 },
      t: { value: 0 },
      ag: { value: o.ag || 0 },
      hy: { value: o.hy ? 1 : 0 },
      er: { value: o.er || 0 },
      add: { value: o.add ?? 0.4 },
    },
    KUBBE_V,
    KUBBE_F,
    { side: o.hy ? THREE.DoubleSide : THREE.FrontSide },
  );
/** gece: içi yıldızlı karanlık, kenarı ışıyan yüzey (kubbe ve kuyu). o: c derin, c1 sis, k kenar, yl yıldız miktarı */
export const geceMal = o =>
  mal(
    {
      uGur: U.uGur,
      uTime: U.uTime,
      c: renk(o.c || '#0a0420'),
      c1: renk(o.c1 || '#34186e'),
      k: renk(o.k || '#b48aff'),
      a: { value: o.a ?? 1 },
      er: { value: o.er || 0 },
      yl: { value: o.yl ?? 1 },
      add: { value: 0.05 },
    },
    KUBBE_V,
    /* glsl */ `
uniform sampler2D uGur; uniform vec3 c,c1,k; uniform float a,er,yl,add,uTime; varying vec3 n,v,w; varying vec2 u;
float kar(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
void main(){ float f=abs(dot(normalize(n),normalize(v)));
  float g=texture2D(uGur,u*vec2(3.,1.2)+vec2(uTime*.05,0.)).r, g2=texture2D(uGur,u*vec2(6.,3.)-vec2(uTime*.08,uTime*.05)).g, s=g*.6+g2*.4;
  vec3 col=mix(c,c1,smoothstep(.34,.72,s)*(.35+.65*(1.-f)));
  if(yl>0.) for(int i=0;i<2;i++){ vec2 q=u*vec2(34.,17.)*(1.+float(i)*.8), h=floor(q); float z=kar(h+float(i)*17.); if(z>.72){ vec2 d=fract(q)-vec2(.3+.4*kar(h+3.),.3+.4*kar(h+7.)); d*=vec2(1.,1.2); float r=length(d), p=.5+.5*sin(uTime*5.+z*90.); col+=yl*mix(k,vec3(1.),.6)*(smoothstep(.1,.02,r)+smoothstep(.3,.0,r)*.3+smoothstep(.02,.0,abs(d.x))*smoothstep(.24,.0,abs(d.y))+smoothstep(.02,.0,abs(d.y))*smoothstep(.24,.0,abs(d.x)))*(.4+.6*p); } }
  col+=k*pow(1.-f,2.6)*1.1; float e=smoothstep(er-.02,er+.1,s); if(er>0.) col+=k*smoothstep(.2,.0,s-er)*1.2; float al=(.9+.1*(1.-f))*(er>0.?e:1.)*a; if(al<.004) discard;
  ${CIKTI}
}`,
  );
// ================= ortak geometriler =================
const G0 = new Map(),
  ortak = (ad, f) => {
    let g = G0.get(ad);
    if (!g) {
      g = f();
      g.userData.ortak = 1;
      G0.set(ad, g);
    }
    return g;
  };
/** ağları tek geometride toplar: [[geometri, matris], …] */
export function birlestir(L) {
  const P = [],
    N = [],
    T = [],
    v = V(0, 0, 0),
    nm = new THREE.Matrix3();
  for (const [g0, m] of L) {
    const g = g0.index ? g0.toNonIndexed() : g0,
      p = g.attributes.position,
      n = g.attributes.normal,
      t = g.attributes.uv;
    if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (m) v.applyMatrix4(m);
      P.push(v.x, v.y, v.z);
      v.fromBufferAttribute(n, i);
      if (m) v.applyMatrix3(nm).normalize();
      N.push(v.x, v.y, v.z);
      T.push(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  return g;
}
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz));
const silindir = () => ortak('sil', () => new THREE.CylinderGeometry(1, 1, 1, 22, 6, true).translate(0, 0.5, 0).rotateX(Math.PI / 2)),
  kure = () => ortak('kure', () => new THREE.SphereGeometry(1, 28, 18)),
  halkaG = () =>
    ortak('halka', () => {
      // uv.x çevrede, uv.y içten dışa
      const n = 64,
        P = [],
        T = [],
        I = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j < 4; j++) {
          const a = (i / n) * 6.28319,
            r = 0.55 + j * 0.15;
          P.push(Math.cos(a) * r, 0, Math.sin(a) * r);
          T.push(i / n, j / 3);
          if (i < n && j < 3) {
            const k = i * 4 + j;
            I.push(k, k + 1, k + 4, k + 1, k + 5, k + 4);
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
      g.setAttribute(
        'normal',
        new THREE.Float32BufferAttribute(
          new Float32Array(P.length).map((_, i) => +(i % 3 === 1)),
          3,
        ),
      );
      g.setIndex(I);
      return g;
    }),
  kristalG = () =>
    ortak(
      'kristal',
      () =>
        new THREE.LatheGeometry(
          [
            [0.0001, -0.12],
            [0.15, -0.1],
            [0.19, 0.12],
            [0.155, 0.72],
            [0.0001, 1],
          ].map(p => new THREE.Vector2(...p)),
          6,
        ),
    ),
  kayaG = () =>
    ortak('kaya', () => {
      const g = new THREE.IcosahedronGeometry(1, 1),
        p = g.attributes.position,
        v = V(0, 0, 0);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const k = 1 + 0.17 * Math.sin(v.x * 5.1 + v.y * 3.3) + 0.13 * Math.sin(v.z * 6.7 - v.y * 4.9);
        p.setXYZ(i, v.x * k, v.y * k * 0.88, v.z * k);
      }
      g.computeVertexNormals();
      return g;
    });
/** hilal: kesik izleri. uv.x yay boyunca, uv.y içten dışa */
const hilalG = () =>
  ortak('hilal', () => {
    const n = 40,
      P = [],
      T = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = -1.35 + t * 2.7,
        w = 0.36 * Math.sin(t * Math.PI) ** 0.75;
      for (let j = 0; j < 4; j++) {
        const r = 1 - w * (1 - j / 3);
        P.push(Math.sin(a) * r, Math.cos(a) * r - 0.55, Math.sin(t * Math.PI) * 0.16 * (1 - j / 3));
        T.push(t, j / 3);
        if (i < n && j < 3) {
          const k = i * 4 + j;
          I.push(k, k + 1, k + 4, k + 1, k + 5, k + 4);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  });
/** kıvrılan dalga: kesiti ene doğru çekilir, ortası önde gider */
const dalgaG = () =>
  ortak('dalga', () => {
    const K = [
        [-1.5, 0],
        [-0.95, 0.28],
        [-0.5, 0.78],
        [-0.16, 1.2],
        [0.14, 1.42],
        [0.44, 1.42],
        [0.66, 1.24],
        [0.74, 1],
        [0.66, 0.84],
      ],
      e = new THREE.CatmullRomCurve3(K.map(([z, y]) => V(0, y, z))),
      n = 34,
      m = 18,
      P = [],
      T = [],
      I = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        x = (t - 0.5) * 2,
        h = Math.max(0.05, Math.sin(t * Math.PI) ** 0.55);
      for (let j = 0; j <= m; j++) {
        const q = e.getPoint(j / m);
        P.push(x * 2.3, q.y * h * (0.92 + 0.1 * Math.sin(x * 7)), q.z * (0.55 + 0.45 * h) - x * x * 1.15);
        T.push(t, j / m);
        if (i < n && j < m) {
          const k = i * (m + 1) + j;
          I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  });
const huniG = () =>
  ortak('huni', () => {
    const L = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      L.push(new THREE.Vector2(0.16 + 0.84 * t ** 1.5 + 0.06 * Math.sin(t * 9), t));
    }
    return new THREE.LatheGeometry(L, 44);
  });
/** bir süre duracak ağ: sahneye eklenir */
export function koy(F, g, m, p, sira = 7) {
  const x = new THREE.Mesh(g, m);
  x.renderOrder = sira;
  x.frustumCulled = false;
  if (p) x.position.copy(p);
  F.scene.add(x);
  return x;
}
export const kaldir = (F, m) => F.kill(m);
/** ağın u uniform'u */
const u = (m, ad, d) => (m.material.uniforms[ad].value = d);
// ================= ortam: ışık vuruşu ve loşluk =================
let losN = 0,
  vurN = 0;
/** çevreyi bir an aydınlatır */
export function isikVer(p, c, g = 1.6, r = 6, d = 0.45) {
  const n = ++vurN,
    k = new THREE.Color(c);
  U.uVur.value.set(p.x, p.y + 0.3, p.z, r);
  return tween(
    d,
    q => {
      if (n !== vurN) return;
      const s = g * (q < 0.12 ? q / 0.12 : (1 - (q - 0.12) / 0.88) ** 1.6);
      U.uVurC.value.setRGB(k.r * s, k.g * s, k.b * s);
      if (q >= 1) U.uVur.value.w = 0;
    },
    E.lin,
  );
}
/** çevreyi karartır; k 0 iken açılır */
export function los(k, d = 0.35) {
  const n = ++losN,
    a = U.uLos.value;
  k = 1 - (1 - k) ** 1.8; // ışık doğrusaldır: gözün göreceği karartma
  return tween(d, q => n === losN && (U.uLos.value = a + (k - a) * q));
}
export function efektSifir() {
  losN++;
  vurN++;
  U.uLos.value = 0;
  U.uVur.value.w = 0;
}
// ================= yer mührü ve iz =================
/** ad: MUHUR ya da IZ içinden. o: c, ck, R, d (kalma süresi), ac (açılma), don (dönüş hızı), dik (bakacağı nokta: havada durur), add, a, isi */
export function muhur(F, p, ad, o = {}) {
  const iz = IZ.indexOf(ad),
    kn = iz >= 0 ? 1 : 0,
    Rr = o.R || 1.3,
    yer = F.yer && !o.dik && !o.duz,
    n = yer ? 10 : 1,
    g = new THREE.PlaneGeometry(2, 2, n, n),
    P = g.attributes.position;
  if (!o.dik) g.rotateX(-Math.PI / 2);
  if (yer) for (let i = 0; i < P.count; i++) P.setY(i, (F.yer(p.x + P.getX(i) * Rr, p.z + P.getZ(i) * Rr) - p.y) / Rr);
  // uv: −1..1
  const T = g.attributes.uv;
  for (let i = 0; i < T.count; i++) T.setXY(i, T.getX(i) * 2 - 1, T.getY(i) * 2 - 1);
  const m = koy(
    F,
    g,
    yerMal({ i: kn ? iz : MUHUR.indexOf(ad), kn, nu: o.nu, q: o.rot ?? R() * 6, isi: o.isi ?? (kn ? 0.25 : 0.8), add: o.add ?? (kn ? 0 : 0.7), c: o.c, ck: o.ck }),
    V(p.x, p.y + (o.dik ? 0 : (o.yk ?? 0.03)), p.z),
    o.dik ? 7 : 4,
  );
  m.scale.setScalar(Rr);
  if (o.dik) m.lookAt(o.dik);
  const ac = o.ac ?? 0.3,
    top = ac + (o.d ?? 0.7) + (o.kap ?? 0.35);
  tween(
    top,
    k => {
      const t = k * top,
        kap = o.kap ?? 0.35;
      u(m, 'k', Math.min(1, t / ac));
      u(m, 'a', (o.a ?? 1) * Math.min(1, t / 0.12) * Math.min(1, (top - t) / kap));
      if (o.don) m.material.uniforms.q.value += o.don * 0.016;
      if (o.buyu) m.scale.setScalar(Rr * (1 + o.buyu * k));
    },
    E.lin,
  ).then(() => F.kill(m));
  return m;
}
// ================= şeritler: kuyruk ve şimşek =================
const seritMal = o =>
  mal(
    {
      uGur: U.uGur,
      uTime: U.uTime,
      c: renk(o.c),
      ck: renk(o.ck || '#ffffff'),
      a: { value: o.a ?? 1 },
      add: { value: o.add ?? 0.8 },
      gz: { value: o.gz ?? 0 },
      ic: { value: o.ic ?? 0.2 },
    },
    SERIT_V,
    SERIT_F,
  );
/** çizgiler: [{P: noktalar, w0, w1, a0, a1}] → tek geometri */
function seritG(L) {
  let nv = 0,
    ni = 0;
  for (const { P } of L) {
    nv += P.length * 2;
    ni += (P.length - 1) * 6;
  }
  const p = new Float32Array(nv * 3),
    t = new Float32Array(nv * 3),
    s = new Float32Array(nv * 4),
    I = new Uint16Array(ni);
  let v = 0,
    i = 0;
  for (const { P, w0, w1, a0 = 1, a1 = 1 } of L)
    P.forEach((q, j) => {
      const n = P.length - 1,
        k = j / n,
        A = P[Math.max(0, j - 1)],
        B = P[Math.min(n, j + 1)];
      for (const y of [-1, 1]) {
        p.set([q.x, q.y, q.z], v * 3);
        t.set([B.x - A.x, B.y - A.y, B.z - A.z], v * 3);
        s.set([y, w0 + (w1 - w0) * k, k, a0 + (a1 - a0) * k], v * 4);
        v++;
      }
      if (j < n) {
        const b = v - 2;
        I.set([b, b + 1, b + 2, b + 1, b + 3, b + 2], i);
        i += 6;
      }
    });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('teg', new THREE.BufferAttribute(t, 3));
  g.setAttribute('sb', new THREE.BufferAttribute(s, 4));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  return g;
}
/** sabit çizgi demeti */
export const serit = (F, L, o) => koy(F, seritG(L), seritMal(o), null, 8);
/** ardında iz bırakan kuyruk. dönen: {ekle(nokta), bit()} */
export function kuyruk(F, o = {}) {
  const n = o.n || 14,
    P = Array.from({ length: n }, () => V(0, 0, 0)),
    m = serit(F, [{ P, w0: 0, w1: o.w || 0.16, a0: 0, a1: 1 }], { gz: 0.8, ...o });
  let dolu = 0,
    bit = 0;
  m.visible = false;
  const yaz = () => {
    const p = m.geometry.attributes.position,
      t = m.geometry.attributes.teg;
    for (let j = 0; j < n; j++) {
      const A = P[Math.max(0, j - 1)],
        B = P[Math.min(n - 1, j + 1)];
      for (let y = 0; y < 2; y++) {
        p.setXYZ(j * 2 + y, P[j].x, P[j].y, P[j].z);
        t.setXYZ(j * 2 + y, B.x - A.x, B.y - A.y, B.z - A.z);
      }
    }
    p.needsUpdate = t.needsUpdate = true;
  };
  return {
    m,
    ekle(q) {
      if (!dolu) for (const p of P) p.copy(q);
      dolu = 1;
      P.push(P.shift().copy(q));
      m.visible = true;
      yaz();
    },
    bit(d = 0.25) {
      if (bit) return;
      bit = 1;
      const a = m.material.uniforms.a.value;
      tween(
        d,
        k => {
          u(m, 'a', a * (1 - k));
          P.push(P.shift().copy(P[n - 2]));
          yaz();
        },
        E.lin,
      ).then(() => F.kill(m));
    },
  };
}
const dik = (d, v = V(0, 0, 0)) => {
  // d yönüne dik rastgele birim
  v.set(R() - 0.5, R() - 0.5, R() - 0.5);
  v.addScaledVector(d, -v.dot(d));
  return v.normalize();
};
function kirik(a, b, sap, kat) {
  let P = [a, b];
  const d = b.clone().sub(a).normalize();
  for (let k = 0; k < kat; k++) {
    const Q = [P[0]];
    for (let i = 1; i < P.length; i++)
      Q.push(
        P[i - 1]
          .clone()
          .lerp(P[i], 0.42 + R() * 0.16)
          .addScaledVector(dik(d), sap * (0.4 + R() * 0.6)),
        P[i],
      );
    P = Q;
    sap *= 0.54;
  }
  return P;
}
/** dallı şimşek. o: c, ck, w, d, dal (dal sayısı), sap (kırıklık), kez (kaç kez çakar) */
export async function simsek(F, a, b, o = {}) {
  const L = a.distanceTo(b),
    w = o.w || 0.16,
    kez = o.kez || 3,
    d = (o.d || 0.34) / kez,
    sap = o.sap ?? L * 0.16;
  for (let q = 0; q < kez; q++) {
    const P = kirik(a, b, sap, L > 2.5 ? 5 : 4),
      T = [{ P, w0: w, w1: w * 0.75 }],
      n = o.dal ?? 3;
    for (let i = 0; i < n; i++) {
      const j = 2 + ((R() * (P.length - 6)) | 0),
        k = P[j],
        yon = P[Math.min(P.length - 1, j + 3)]
          .clone()
          .sub(k)
          .normalize()
          .addScaledVector(dik(b.clone().sub(a).normalize()), 0.9)
          .normalize();
      T.push({ P: kirik(k, k.clone().addScaledVector(yon, L * rnd(0.14, 0.32)), sap * 0.4, 3), w0: w * 0.55, w1: 0.01, a1: 0.3 });
    }
    const m = serit(F, T, { c: o.c || '#ffd52e', ck: o.ck || '#fffbe0', add: 0.85, ic: 0.22 });
    await tween(d, k => u(m, 'a', k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45), E.lin);
    F.kill(m);
  }
}
// ================= enerji: ışın, halka, küre, kesik =================
/** a'dan b'ye akan ışın. o: c0,c1,c2, w, d, sar (sarmal şerit sayısı), add, ns, hiz, uc (vardığında sıçrayan parçacık) */
export async function isin(F, a, b, o = {}) {
  const L = a.distanceTo(b),
    w = o.w || 0.3,
    d = o.d || 0.55,
    h = o.hiz || 1,
    son = o.son ?? (b.y - a.y > L * 0.8 ? 0.55 : 0.05), // yukarı fışkıranın ucu dağılır
    dis = koy(
      F,
      silindir(),
      akis({
        c0: o.c0,
        c1: o.c1,
        c2: o.c2,
        add: o.add ?? 0.7,
        fr: 0.95,
        ns: o.ns || [1, 0.55, 2, 1.1],
        ky: [0.35 * h, -1.7 * h, -0.5 * h, -3 * h],
        ke: [0, 0, 0.06, son],
        dis: w * 0.9,
        a: o.a ?? 0.85,
      }),
      a,
      7,
    ),
    ic = koy(
      F,
      silindir(),
      akis({
        c0: o.c1,
        c1: o.c2,
        c2: new THREE.Color(o.c2).lerp(new THREE.Color('#ffffff'), 0.4),
        add: 0.9,
        fr: 1.15,
        a: o.ica ?? ((o.add ?? 0.7) < 0.25 ? 0.42 : 0.62),
        ns: [1, 0.3, 1, 0.8],
        ky: [0, -3 * h, 0, -4 * h],
        er: 0.2,
        ke: [0, 0, 0.02, son > 0.1 ? son * 1.2 : 0.05],
      }),
      a,
      8,
    ),
    S = [];
  for (let i = 0; i < (o.sar ?? 2); i++) {
    const P = [];
    for (let j = 0; j <= 26; j++) {
      const t = j / 26,
        q = t * (L * 1.7) + (i / (o.sar ?? 2)) * 6.283,
        r = w * (1.12 + 0.2 * Math.sin(t * 9)) * Math.min(1, t * 6);
      P.push(V(Math.cos(q) * r, Math.sin(q) * r, t));
    }
    S.push(serit(F, [{ P, w0: w * 0.17, w1: w * 0.12, a0: 0.75, a1: 0.6 }], { c: o.c1, ck: o.c2, add: 0.8, gz: 0.5 }));
  }
  for (const m of [dis, ic, ...S]) {
    m.position.copy(a);
    m.lookAt(b);
  }
  const q0 = dis.quaternion.clone(),
    dn = new THREE.Quaternion();
  await tween(
    d,
    k => {
      const g = Math.min(1, (k * d) / 0.11),
        s = k > 0.72 ? (1 - k) / 0.28 : 1,
        j = 1 + Math.sin(k * 60) * 0.06;
      dis.scale.set(w * 1.3 * (0.35 + 0.65 * s) * j, w * 1.3 * (0.35 + 0.65 * s) * j, L * g);
      ic.scale.set(w * 0.62 * s * j, w * 0.62 * s * j, L * g);
      u(dis, 'er', (1 - s) * 1.1);
      dn.setFromAxisAngle(Z1, k * d * 9);
      for (const m of S) {
        m.scale.set(s, s, L * g);
        m.quaternion.copy(q0).multiply(dn);
        u(m, 'a', s);
      }
      if (o.uc && g >= 1 && s >= 1) o.uc(b, k);
    },
    E.lin,
  );
  for (const m of [dis, ic, ...S]) F.kill(m);
}
/** genişleyen enerji halkası. o: c0,c1,c2, R, d, yuz (dik dururken bakacağı nokta), duvar (yükselen etek boyu), add */
export async function halka(F, p, o = {}) {
  const Rr = o.R || 2.4,
    A = { c0: o.c0, c1: o.c1, c2: o.c2, add: o.add ?? 0.65, a: 0.82 },
    m = koy(F, halkaG(), akis({ ...A, ns: [4, 0.5, 9, 1], ky: [0.05, -0.8, 0.1, -1.4], ke: [0, 0, 0.55, 0.12] }), p, 6),
    e = o.duvar
      ? koy(
          F,
          ortak('etek', () => new THREE.CylinderGeometry(1.12, 1, 1, 40, 3, true).translate(0, 0.5, 0)),
          akis({ ...A, ns: [3, 0.6, 8, 1], ky: [0.06, -0.9, 0, -1.6], ke: [0, 0, 0.02, 0.8] }),
          p,
          7,
        )
      : null;
  if (o.yuz) {
    m.lookAt(o.yuz);
    m.rotateX(Math.PI / 2);
  } else if (F.yer) m.position.y += 0.05;
  await tween(
    o.d || 0.5,
    k => {
      const s = 0.15 + (1 - (1 - k) ** 2.6) * Rr;
      m.scale.set(s, s, s);
      u(m, 'er', 0.15 + k * 1.25);
      if (e) {
        e.scale.set(s * 0.94, o.duvar * (0.35 + 0.65 * Math.sin(Math.min(1, k * 1.5) * 1.57)), s * 0.94);
        u(e, 'er', 0.1 + k * 1.3);
      }
    },
    E.lin,
  );
  F.kill(m);
  if (e) F.kill(e);
}
/** ışıyan enerji topu; dönen ağın scale ve position'ı oynatılır, er uniform'u ile dağılır */
export function top(F, p, o = {}) {
  const g = new THREE.Group(),
    m = new THREE.Mesh(
      kure(),
      akis({
        c0: o.c0,
        c1: o.c1,
        c2: o.c2,
        add: o.add ?? 0.6,
        fr: o.fr ?? 0.5,
        ns: o.ns || [2, 1.2, 5, 3],
        ky: [0.35, -0.5, -0.5, -0.9],
        dis: o.dis ?? 0.35,
        er: o.er ?? -0.35,
      }),
    ),
    k = new THREE.Mesh(kure(), kubbeMal({ c: o.c1, k: o.c2, add: 0.8, a: 0.9 }));
  if (o.mal) {
    m.material.dispose();
    m.material = o.mal;
  }
  k.scale.setScalar(1.18);
  g.add(m, k);
  for (const x of [m, k]) {
    x.renderOrder = 7;
    x.frustumCulled = false;
  }
  g.position.copy(p);
  g.scale.setScalar(o.R || 0.35);
  F.scene.add(g);
  g.sil = () => {
    F.scene.remove(g);
    m.material.dispose();
    k.material.dispose();
  };
  g.er = v => {
    u(m, 'er', v);
    u(k, 'a', Math.max(0, 0.9 - v));
  };
  return g;
}
/** hilal kesik: p'de, kameraya dönük. o: c0,c1,c2, R, rot, d, ters, egim */
export async function kesik(F, p, kam, o = {}) {
  const m = koy(
    F,
    hilalG(),
    akis({ c0: o.c0, c1: o.c1, c2: o.c2, add: o.add ?? 0.75, pr: 1, ns: [1.6, 0.5, 4, 1], ky: [-0.9, 0, -1.6, 0], su: 0, sg: 0.95, er: -0.15 }),
    p,
    8,
  );
  m.lookAt(kam);
  m.rotateZ(o.rot || 0);
  if (o.egim) m.rotateX(o.egim);
  const s = o.R || 1.2,
    t = o.ters ? -1 : 1;
  await tween(
    o.d || 0.3,
    k => {
      m.scale.set(s * t * (0.9 + k * 0.25), s * (0.9 + k * 0.25), s);
      u(m, 'su', 0.1 + Math.min(1, k * 2.6) * 1.05 + k * 0.7);
      u(m, 'er', -0.15 + Math.max(0, k - 0.45) * 1.9);
    },
    E.lin,
  );
  F.kill(m);
}
/** uçan hilal: yerini, yönünü ve boyunu çağıran oynatır */
export const hilal = (F, p, o) =>
  koy(
    F,
    hilalG(),
    akis({ c0: o.c0, c1: o.c1, c2: o.c2, add: o.add ?? 0.75, pr: 1, ns: [1.6, 0.5, 4, 1], ky: [-0.9, 0, -1.6, 0], ke: [0.12, 0.12, 0, 0], er: -0.3 }),
    p,
    8,
  );
// ================= dalga ve hortum =================
/** a'dan b'ye yürüyen kıvrık dalga; f(konum, k) her karede. o: c0,c1,c2, en, boy, d */
export async function dalga(F, a, b, o, f) {
  const m = koy(
    F,
    dalgaG(),
    akis({ c0: o.c0, c1: o.c1, c2: o.c2, add: o.add ?? 0.08, a: o.a ?? 1, pr: 2, ns: [1.4, 0.7, 3.4, 2.2], ky: [0.05, 0.75, -0.08, 1.3], ke: [0.1, 0.1, 0.1, 0.03] }),
    a,
    6,
  );
  m.lookAt(b.x, a.y, b.z);
  const e = o.en || 1,
    y = o.boy || 1,
    q = m.position;
  await tween(
    o.d || 0.8,
    k => {
      q.lerpVectors(a, b, k);
      if (F.yer) q.y = F.yer(q.x, q.z);
      q.y -= 0.06;
      const h = Math.min(1, k * 3.2) * (k > 0.8 ? 1 - ((k - 0.8) / 0.2) ** 2 * 0.85 : 1);
      m.scale.set(e * (0.75 + 0.25 * h), y * (0.12 + 0.88 * h), 1);
      u(m, 'er', k > 0.8 ? (k - 0.8) * 4.5 : 0);
      f && f(q, k, h);
    },
    E.lin,
  );
  F.kill(m);
}
/** yerden göğe burgaç. o: c0,c1,c2, R, h, d, add, sar (şerit), gz; p oynatılırsa peşinden gider */
export async function hortum(F, p, o = {}) {
  const Rr = o.R || 1.1,
    h = o.h || 2.4,
    A = { c0: o.c0, c1: o.c1, c2: o.c2, add: (o.add ?? 0.4) * 0.6 },
    K = [
      [1, 1.9, [1, 2.6, 3, 4.5], o.a ?? 0.7],
      [0.66, 2.7, [1, 2, 2, 3.6], o.a ?? 0.8],
    ].map(([s, hz, ns, a]) => {
      const m = koy(F, huniG(), akis({ ...A, a, ns, ky: [hz * 0.35, -0.35, hz * 0.6, -0.8], ke: [0, 0, 0.1, 0.3], dis: 0.13, er: 1.3 }), p, 7);
      return [m, s];
    }),
    S = [];
  for (let i = 0; i < (o.sar ?? 3); i++) {
    const P = [];
    for (let j = 0; j <= 30; j++) {
      const t = j / 30,
        q = t * 8 + i * 2.1,
        r = 0.2 + 0.9 * t ** 1.4;
      P.push(V(Math.cos(q) * r, t, Math.sin(q) * r));
    }
    S.push(serit(F, [{ P, w0: 0.03, w1: 0.1, a0: 0.4, a1: 0.9 }], { c: o.c1, ck: o.c2, add: A.add, gz: 0.4 }));
  }
  let don = 0;
  await tween(
    o.d || 0.95,
    k => {
      const b = Math.min(1, k * 4.5),
        s = k > 0.75 ? (k - 0.75) / 0.25 : 0;
      don = k * (o.d || 0.95) * 13;
      for (const [m, c] of K) {
        m.position.copy(p);
        m.scale.set(Rr * c * (0.5 + 0.5 * b + s * 0.35), h * b, Rr * c * (0.5 + 0.5 * b + s * 0.35));
        u(m, 'er', 1.3 - b * (1.3 - (o.er ?? 0.2)) + s * 1.3);
      }
      S.forEach((m, i) => {
        m.position.copy(p);
        m.rotation.y = don * (1 + i * 0.13);
        m.scale.set(Rr * (0.5 + 0.5 * b), h * b, Rr * (0.5 + 0.5 * b));
        u(m, 'a', b * (1 - s));
      });
    },
    E.lin,
  );
  for (const [m] of K) F.kill(m);
  for (const m of S) F.kill(m);
}
// ================= katı: kristal, kaya, kök =================
const o3 = new THREE.Object3D();
/** yerden fışkıran sivri öbek. o: n, R, h, tur (0 kaya, 1 buz), c0,c1,c2, d (kalma), yat (dışa yatıklık), isi, kir(p) kırılınca */
export async function sivri(F, p, o = {}) {
  const n = o.n || 7,
    Rr = o.R ?? 0.8,
    h = o.h || 1.3,
    m = new THREE.InstancedMesh(kristalG(), kati({ tur: o.tur ?? 1, c0: o.c0, c1: o.c1, c2: o.c2, isi: o.isi || 0, a: o.a ?? 1, yy: p.y }), n),
    L = [];
  m.renderOrder = 5;
  m.frustumCulled = false;
  F.scene.add(m);
  for (let i = 0; i < n; i++) {
    const a = (i / Math.max(1, n - 1)) * 6.283 + rnd(-0.3, 0.3),
      r = i ? Rr * rnd(0.45, 1) : 0,
      x = p.x + Math.cos(a) * r,
      z = p.z + Math.sin(a) * r;
    L.push({
      x,
      z,
      y: F.yer ? F.yer(x, z) : p.y,
      a,
      r: i ? (o.yat ?? 0.42) * (0.6 + 0.5 * (r / (Rr || 1))) : rnd(-0.08, 0.08),
      h: h * (i ? rnd(0.42, 0.82) : 1),
      w: (o.w || 1) * h * (i ? rnd(0.62, 0.95) : 1.12),
      t: (r / (Rr || 1)) * 0.45,
      q: R() * 6,
    });
  }
  const yaz = (k, bat) => {
    L.forEach((c, i) => {
      const e = Math.min(1, Math.max(0, (k - c.t) / 0.5)),
        s = e < 1 ? 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2 : 1;
      o3.position.set(c.x, c.y - bat * c.h, c.z);
      o3.rotation.set(0, 0, 0);
      o3.rotateY(-c.a);
      o3.rotateZ(-c.r);
      o3.rotateY(c.q);
      o3.scale.set(c.w * (0.4 + 0.6 * Math.max(0.001, s)), Math.max(0.001, c.h * s), c.w * (0.4 + 0.6 * Math.max(0.001, s)));
      o3.updateMatrix();
      m.setMatrixAt(i, o3.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  };
  await tween(0.2, k => yaz(k, 0), E.lin);
  await wait(o.d ?? 0.4);
  if (o.kir) {
    for (const c of L) o.kir(V(c.x, c.y + c.h * 0.45, c.z), c.h);
    await tween(0.16, k => u(m, 'er', k * 0.95), E.lin);
  } else await tween(0.32, k => yaz(1, k * 1.25), E.in);
  F.scene.remove(m);
  m.material.dispose();
  m.dispose();
}
/** tek kaya ağı */
export const kaya = (F, p, r = 0.4, o = {}) => {
  const m = koy(F, kayaG(), kati({ tur: 0, c0: '#6f5a4c', c1: '#cfae8a', c2: '#ffb060', ...o }), p, 5);
  m.scale.setScalar(r);
  m.rotation.set(R() * 6, R() * 6, 0);
  return m;
};
/** eğri boyunca incelen boru */
function boruG(e, n, w, m = 7) {
  const P = [],
    N = [],
    T = [],
    I = [],
    C = e.computeFrenetFrames(n, false);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      p = e.getPointAt(t),
      r = w * (1 - t) ** 0.7 + 0.004;
    for (let j = 0; j <= m; j++) {
      const a = (j / m) * 6.283,
        x = Math.cos(a),
        y = Math.sin(a),
        v = V(0, 0, 0).addScaledVector(C.normals[i], x).addScaledVector(C.binormals[i], y);
      P.push(p.x + v.x * r, p.y + v.y * r, p.z + v.z * r);
      N.push(v.x, v.y, v.z);
      T.push(j / m, t);
      if (i < n && j < m) {
        const k = i * (m + 1) + j;
        I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  g.setIndex(I);
  g.userData.adim = m * 6;
  return g;
}
/** noktalardan geçen kök ya da dal: uzar, bekler, geri çekilir. o: w, c0,c1,c2, d, uz (uzama süresi), yap (uçta yaprak saçar: renkler) */
export async function kok(F, L, o = {}) {
  const e = new THREE.CatmullRomCurve3(L),
    n = o.n || 26,
    m = koy(F, boruG(e, n, o.w || 0.14), kati({ tur: 2, c0: o.c0 || '#4a3222', c1: o.c1 || '#a8794a', c2: o.c2 || '#c9ee7a', isi: o.isi || 0 }), null, 5),
    ad = m.geometry.userData.adim,
    q = V(0, 0, 0);
  await tween(o.uz || 0.3, k => {
    m.geometry.setDrawRange(0, Math.ceil(n * k) * ad);
    if (o.yap && k > 0.1) {
      e.getPointAt(Math.min(1, k), q);
      F.emit({
        kind: R() < 0.6 ? 'leaf' : 'mese',
        p: q,
        r: 0.12,
        c: o.yap,
        sp: [0.2, 0.9],
        s: [0.14, 0.26],
        life: [0.7, 1.2],
        g: 0.7,
        drag: 2,
        spin: [-3, 3],
        add: 0,
        tb: 2,
      });
    }
  });
  await wait(o.d ?? 0.35);
  await tween(0.32, k => m.geometry.setDrawRange(0, Math.ceil(n * (1 - k)) * ad), E.in);
  F.kill(m);
}
// ================= kubbe, kalkan, hayal nesne =================
/** koruyucu kubbe: sekiz köşeli yıldız örgülü. o: c, k, R, d */
export async function kubbe(F, p, o = {}) {
  const m = koy(F, kure(), kubbeMal({ c: o.c, k: o.k || '#ffffff', ag: o.ag ?? 1, add: 0.5 }), p, 7),
    d = o.d || 0.7;
  await tween(
    d,
    k => {
      const b = Math.min(1, k * 4);
      m.scale.setScalar((o.R || 1) * (0.7 + 0.3 * b + 0.06 * k));
      m.rotation.y = k * 0.7;
      u(m, 't', k);
      u(m, 'a', k > 0.55 ? 1 - (k - 0.55) / 0.45 : b);
    },
    E.lin,
  );
  F.kill(m);
}
/** eski çağrı: elle yönetilen kubbe ağı */
export const kubbeAg = (F, r, c, k) => {
  const m = koy(F, kure(), kubbeMal({ c, k, add: 0.45 }), null, 7);
  m.scale.setScalar(r);
  return m;
};
/** ışıktan yapılmış nesne (tren, konak, çekiç...). ad: HAYAL içinden */
export function hayal(F, ad, p, o = {}) {
  const m = koy(F, ortak('hy_' + ad, HAYAL[ad]), kubbeMal({ c: o.c || '#4f7cff', k: o.k || '#e6f0ff', hy: 1, add: o.add ?? 0.35, er: o.er ?? 0, a: o.a ?? 1 }), p, 6);
  m.scale.setScalar(o.R || 1);
  return m;
}
/** madenden ya da ağaçtan yapılmış nesne */
export function nesne(F, ad, p, o = {}) {
  const m = koy(F, ortak('hy_' + ad, HAYAL[ad]), kati({ tur: o.tur ?? 3, c0: o.c0, c1: o.c1, c2: o.c2, isi: o.isi || 0 }), p, 5);
  m.scale.setScalar(o.R || 1);
  return m;
}
const kutu = (x, y, z) => new THREE.BoxGeometry(x, y, z, 1, 1, 1),
  sil = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n),
  HAYAL = {
    /* kara tren: burnu +z */
    tren: () => {
      const L = [
        [sil(0.42, 0.42, 1.7, 18), M4(0, 0.78, 0.35, Math.PI / 2)],
        [sil(0.45, 0.45, 0.08, 18), M4(0, 0.78, 1.2, Math.PI / 2)],
        [sil(0.13, 0.17, 0.42), M4(0, 1.36, 0.92)],
        [sil(0.21, 0.13, 0.14), M4(0, 1.62, 0.92)],
        [new THREE.SphereGeometry(0.17, 12, 8), M4(0, 1.22, 0.25)],
        [kutu(0.98, 1.05, 0.85), M4(0, 1.02, -0.9)],
        [kutu(1.16, 0.1, 1.02), M4(0, 1.6, -0.9)],
        [kutu(0.9, 0.16, 2.6), M4(0, 0.38, -0.05)],
        [sil(0.12, 0.15, 0.16), M4(0, 1.02, 1.28, Math.PI / 2)],
        [new THREE.ConeGeometry(0.62, 0.5, 4), M4(0, 0.24, 1.32, 0, Math.PI / 4, 0, 1, 0.8, 0.7)],
      ];
      for (const x of [-0.5, 0.5]) {
        for (const z of [0.85, 0.35]) L.push([sil(0.21, 0.21, 0.09, 16), M4(x, 0.22, z, 0, 0, Math.PI / 2)]);
        L.push([sil(0.34, 0.34, 0.09, 18), M4(x, 0.34, -0.55, 0, 0, Math.PI / 2)], [kutu(0.05, 0.07, 1.5), M4(x * 1.14, 0.3, 0.1)]);
      }
      // iki vagon
      for (const z of [-2.35, -3.9]) {
        L.push([kutu(0.92, 0.85, 1.3), M4(0, 0.86, z)], [kutu(1.04, 0.1, 1.42), M4(0, 1.33, z)]);
        for (const x of [-0.5, 0.5]) for (const q of [-0.4, 0.4]) L.push([sil(0.19, 0.19, 0.08, 14), M4(x, 0.2, z + q, 0, 0, Math.PI / 2)]);
      }
      return birlestir(L);
    },
    /* iki katlı cumbalı eski konak */
    konak: () => {
      const L = [
        [kutu(1.5, 0.9, 1.1), M4(0, 0.45, 0)],
        [kutu(1.8, 0.8, 1.3), M4(0, 1.3, 0.06)],
        [new THREE.ConeGeometry(1.42, 0.62, 4), M4(0, 2.02, 0.04, 0, Math.PI / 4, 0, 1, 1, 0.82)],
        [kutu(0.62, 0.62, 0.3), M4(0, 1.32, 0.78)],
        [kutu(0.16, 0.5, 0.16), M4(0.52, 2.2, -0.1)],
        [kutu(0.36, 0.62, 0.06), M4(0, 0.31, 0.57)],
      ];
      for (const x of [-0.62, 0.62]) L.push([kutu(0.26, 0.4, 0.06), M4(x, 1.32, 0.73)], [kutu(0.24, 0.34, 0.06), M4(x * 0.82, 0.52, 0.57)]);
      return birlestir(L);
    },
    /* balyoz: menteşe sapın ucunda (0,0,0), baş x=1.9'da, vuran yüzü −y */
    cekic: () =>
      birlestir([
        [sil(0.4, 0.4, 0.86, 8), M4(1.9, 0, 0, 0, Math.PI / 8)],
        [sil(0.5, 0.44, 0.2, 8), M4(1.9, 0.46, 0, 0, Math.PI / 8)],
        [sil(0.44, 0.5, 0.2, 8), M4(1.9, -0.46, 0, 0, Math.PI / 8)],
        [new THREE.TorusGeometry(0.42, 0.05, 6, 8), M4(1.9, 0, 0, Math.PI / 2, 0, Math.PI / 8)],
        [sil(0.075, 0.1, 1.7, 8), M4(0.8, 0, 0, 0, 0, Math.PI / 2)],
        [new THREE.SphereGeometry(0.15, 10, 8), M4(-0.05, 0, 0)],
        [sil(0.13, 0.13, 0.5, 8), M4(0.3, 0, 0, 0, 0, Math.PI / 2)],
      ]),
    capa: () => {
      const t = new THREE.TorusGeometry(0.62, 0.1, 8, 20, 2.5).rotateZ(Math.PI + 0.32),
        L = [
          [sil(0.09, 0.11, 1.5, 10), M4(0, 0, 0)],
          [new THREE.TorusGeometry(0.17, 0.05, 8, 16), M4(0, 0.92, 0)],
          [sil(0.07, 0.07, 0.9, 8), M4(0, 0.55, 0, Math.PI / 2)],
          [t, M4(0, -0.12, 0)],
        ];
      for (const s of [-1, 1]) L.push([new THREE.ConeGeometry(0.2, 0.36, 4), M4(0.62 * s, -0.24, 0, 0, 0, -0.55 * s)]);
      return birlestir(L);
    },
    fener: () =>
      birlestir([
        [sil(0.2, 0.15, 0.42, 8), M4(0, 0, 0)],
        [new THREE.ConeGeometry(0.25, 0.2, 8), M4(0, 0.31, 0)],
        [sil(0.17, 0.2, 0.07, 8), M4(0, -0.24, 0)],
        [new THREE.TorusGeometry(0.08, 0.018, 6, 14), M4(0, 0.47, 0)],
      ]),
    /* mızrak: ucu +z */
    mizrak: () =>
      birlestir([
        [new THREE.ConeGeometry(0.19, 1.1, 6), M4(0, 0, 0.75, Math.PI / 2)],
        [new THREE.ConeGeometry(0.19, 0.34, 6), M4(0, 0, 0.03, -Math.PI / 2)],
        [new THREE.CylinderGeometry(0.05, 0.07, 1.1, 6), M4(0, 0, -0.5, Math.PI / 2)],
        [new THREE.ConeGeometry(0.09, 0.5, 5), M4(0.14, 0, 0.2, Math.PI / 2, 0, -0.45)],
        [new THREE.ConeGeometry(0.09, 0.5, 5), M4(-0.14, 0, 0.2, Math.PI / 2, 0, 0.45)],
      ]),
    /* altıgen buz aynası: yüzü ±z */
    ayna: () =>
      birlestir([
        [sil(0.42, 0.42, 0.06, 6), M4(0, 0, 0, Math.PI / 2)],
        [new THREE.TorusGeometry(0.44, 0.045, 5, 6), M4(0, 0, 0, 0, 0, Math.PI / 6)],
      ]),
    nazar: () =>
      birlestir([
        [sil(1, 1, 0.16, 30), M4(0, 0, 0, Math.PI / 2)],
        [new THREE.TorusGeometry(0.98, 0.09, 8, 30), null],
      ]),
    /* boynuz çifti: uçları +z */
    boynuz: () => {
      const L = [];
      for (const s of [-1, 1])
        L.push([boruG(new THREE.CatmullRomCurve3([V(0.1 * s, 0, -0.5), V(0.5 * s, 0.15, -0.35), V(0.62 * s, 0.22, 0.15), V(0.34 * s, 0.2, 0.75)]), 16, 0.115, 8), null]);
      return birlestir(L);
    },
    /* dev yumruk: bilekten yukarı; parmaklar önde (+z) kıvrık, başparmak üstlerinde */
    yumruk: () => {
      const tas = (x, y, z) => {
          // köşeleri yontulmuş blok
          const g = new THREE.BoxGeometry(x, y, z, 3, 3, 3),
            p = g.attributes.position;
          for (let i = 0; i < p.count; i++) {
            const X = p.getX(i) / x,
              Y = p.getY(i) / y,
              Z = p.getZ(i) / z,
              r = Math.hypot(X, Y, Z),
              k = r > 0.62 ? 0.62 / r + 0.12 : 1,
              n = 1 + 0.05 * Math.sin(X * 9 + Y * 7 + Z * 11);
            p.setXYZ(i, p.getX(i) * k * n, p.getY(i) * k * n, p.getZ(i) * k * n);
          }
          return g;
        },
        L = [
          [tas(1.25, 1.1, 0.85), M4(0, 0, -0.08)],
          [sil(0.4, 0.62, 1.5, 9), M4(0, -1.2, -0.08)],
          [sil(0.56, 0.5, 0.26, 9), M4(0, -0.62, -0.08)],
        ];
      for (let i = 0; i < 4; i++) {
        const x = -0.45 + i * 0.3,
          h = [0.02, 0.07, 0.05, -0.03][i];
        L.push([tas(0.3, 0.36, 0.62), M4(x, 0.44 + h, 0.2, 0.15)], [tas(0.3, 0.52, 0.32), M4(x, 0.14 + h, 0.52, -0.08)]);
      }
      L.push([tas(0.78, 0.3, 0.34), M4(0.2, -0.18, 0.56, 0, 0, 0.5)], [tas(0.36, 0.5, 0.42), M4(0.58, -0.24, 0.28, 0, 0, 0.35)]);
      return birlestir(L);
    },
    /* peri bacaları: birbirine yaslanmış, katman katman oyulmuş sivri külahlar */
    peri: () => {
      const L = [],
        kulah = (x, z, h, r, y) => {
          const P = [];
          for (let i = 0; i <= 9; i++) {
            const t = i / 9;
            P.push(new THREE.Vector2(r * (1 - t) ** 0.85 * (1 + (i % 2 ? 0.1 : -0.04)) + 0.05 * (1 - t) + 0.03, h * t));
          }
          L.push([new THREE.LatheGeometry(P, 9), M4(x, 0, z, y * 0.4, x * 5, y)]);
        };
      kulah(0, 0, 2.5, 0.78, 0.03);
      kulah(-0.62, 0.22, 1.75, 0.6, 0.08);
      kulah(0.64, 0.15, 2, 0.62, -0.07);
      kulah(0.18, 0.55, 1.3, 0.55, 0);
      kulah(-0.3, -0.5, 1.6, 0.6, 0.05);
      return birlestir(L);
    },
    /* bacaların tepesindeki koyu taşlar */
    peritas: () =>
      birlestir([
        [kayaG(), M4(-0.06, 2.34, 0, 0.25, 0.4, 0.1, 0.34, 0.17, 0.3)],
        [kayaG(), M4(-0.76, 1.62, 0.26, 0.1, 1, 0.3, 0.27, 0.14, 0.24)],
        [kayaG(), M4(0.78, 1.86, 0.16, -0.2, 2, -0.2, 0.28, 0.15, 0.26)],
        [kayaG(), M4(0.18, 1.2, 0.56, 0.2, 3, 0, 0.24, 0.13, 0.22)],
      ]),
  };
let ISI = null;
/** çalışırken takılmasın: malzemeler ilk savaş açılırken derlenir; örnekleri tutulur ki derlenmişi atılmasın */
export function isit(r, scene, cam) {
  if (ISI) return;
  const g = (ISI = new THREE.Group()),
    b = new THREE.PlaneGeometry(0.01, 0.01),
    c = { c0: '#000', c1: '#000', c2: '#000', c: '#000' },
    T = [akis(c), kati(c), kubbeMal(c), seritMal(c), yerMal({ ...c, i: 0, kn: 0 })];
  for (const m of T) g.add(new THREE.Mesh(b, m));
  g.add(new THREE.InstancedMesh(b, T[1], 1));
  scene.add(g);
  r.compile?.(scene, cam);
  scene.remove(g);
}
export { bolluk, YUK };
