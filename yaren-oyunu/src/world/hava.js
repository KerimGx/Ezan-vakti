// Hava: bulut, yağmur, fırtına, kar, sis ve rüzgâr. Burada yalnız görüntüsü ve yumuşak geçişi var; hangi havanın olacağını game/iklim.js seçer.
import * as THREE from 'three';
import { U } from '../gfx/materials.js';
import { GH } from './gun.js';
/** t: hava, k: gücü (0–1). cak: şimdiye dek çakan şimşek sayısı. degis(): t değişince çağrılır (olay buradan yayılır) */
export const HAVA = {
  t: 'acik',
  k: 0,
  cak: 0,
  zor: null,
  degis: null,
  /** izin(t): bulunulan yerde o hava olabilir mi (iklim.js bağlar) */
  izin: null,
  /** hikâye ve deneme: havayı sabitler; zorla(null) kendi hâline bırakır. hemen: geçiş beklenmez */
  zorla(t, k = 1, hemen = false) {
    this.zor = t ? { t, k } : null;
    if (t) this.ol(t, k);
    if (hemen) this.simdi = true;
  },
  ol(t, k = 1) {
    if (this.izin && !this.izin(t)) t = 'acik';
    const eski = this.t;
    this.k = t === 'acik' ? 0 : k;
    if (t === eski) return;
    this.t = t;
    this.degis?.(t, eski);
  },
  simdi: true,
};
export const HAVA_AD = { acik: 'Açık', bulut: 'Bulutlu', yagmur: 'Yağmurlu', firtina: 'Fırtına', kar: 'Karlı', sis: 'Sisli', ruzgar: 'Rüzgârlı' };
// her havanın istediği: kapalılık, sis, yağmur, kar yağışı, ıslaklık, kar örtüsü, rüzgâr, bulut gölgesi
const H = {
  acik: [0, 0, 0, 0, 0, 0, 1, 0.3],
  bulut: [0.6, 0, 0, 0, 0, 0, 1.15, 0.36],
  yagmur: [0.82, 0.16, 0.8, 0, 1, 0, 1.35, 0],
  firtina: [1, 0.26, 1, 0, 1, 0, 2.3, 0],
  kar: [0.62, 0.2, 0, 1, 0, 0.75, 0.9, 0],
  sis: [0.35, 1, 0, 0, 0.25, 0, 0.55, 0],
  ruzgar: [0.12, 0, 0, 0, 0, 0, 2.5, 0.36],
};
const HIZ = [0.09, 0.08, 0.11, 0.1, 0.05, 0.035, 0.12, 0.05], // saniyede en çok değişim (artarken)
  INIS = [0.06, 0.06, 0.12, 0.12, 0.018, 0.018, 0.12, 0.05],
  D = [0, 0, 0, 0, 0, 0, 1, 0],
  hd = new Float64Array(8);
let simsek = 0,
  sira = 9,
  Y = null,
  bagli = null,
  isindi = 0,
  son = '';
const ADET = [240, 420, 700, 1000];
/** yağmur çizgileri, yerde sıçrayan damlalar, kar taneleri ve esinti çizgileri: her biri tek çizim */
function kur() {
  const kare = (n, ek) => {
    const g = new THREE.InstancedBufferGeometry(),
      a = new Float32Array(n * 4);
    let s = 7;
    for (let i = 0; i < a.length; i++) a[i] = (s = (s * 16807) % 2147483647) / 2147483647;
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('q', new THREE.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    ek?.(g);
    return g;
  };
  const u = {
    uTime: U.uTime,
    uWind: U.uWind,
    uGokM: U.uGokM,
    uSunCol: U.uSunCol,
    uPlayer: U.uPlayer,
    uK: { value: 0 },
    uO: { value: new THREE.Vector3() },
    uH: { value: null },
    uGP: { value: new THREE.Vector3(1, 0, -99) },
    uGur: U.uGur,
  };
  const mal = (v, f, k) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { ...u, uK: { value: 0 } },
      vertexShader: 'attribute vec4 q; uniform float uTime,uWind,uK; uniform vec3 uO,uPlayer,uGP; uniform sampler2D uH; varying vec2 vU; varying float vA;' + v,
      fragmentShader: `uniform vec3 uGokM,uSunCol; uniform sampler2D uGur; uniform float uTime; varying vec2 vU; varying float vA; void main(){ ${f}
        #include <colorspace_fragment>
      }`,
      ...k,
    });
  const isik = 'vec3 c=(uGokM*.6+.4)*(.35+.65*max(max(uSunCol.r,uSunCol.g),uSunCol.b));';
  // yağmur: düşüş yönünde uzayan ince çizgi, kamerayla birlikte sarılan kutu
  const yag = mal(
    `void main(){ vec3 B=vec3(13.,10.,13.); vec3 v=vec3((uWind-.7)*2.2,-(12.+q.w*5.),(uWind-.7)*.9); vec3 p=q.xyz*B+v*uTime; p=mod(p-uO,B)-B*.5+uO; vec3 y=normalize(v); float L=.34+q.w*.42;
      vec3 e=p-cameraPosition; float d=length(e); vec3 s=normalize(cross(y,e)); p+=y*(-position.y*L)+s*position.x*(.007+d*.0011); vU=vec2(position.x,position.y); vA=step(q.w*.98,uK)*smoothstep(.7,2.,d)*smoothstep(8.5,5.5,d); gl_Position=vA>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(2.,2.,2.,1.); }`,
    `${isik} float a=(1.-vU.x*vU.x)*(1.-vU.y)*vA; gl_FragColor=vec4(c*1.15,a*.62);`,
  );
  // yere çarpan damla: kısa ömürlü halka ve taç
  const sic = mal(
    `void main(){ float z=uTime*(1.5+q.z)+q.w*9., t=fract(z), n=floor(z); vec2 r=fract(q.xy+vec2(n*.618,n*.381))*17., p=mod(r-uPlayer.xz,17.)-8.5+uPlayer.xz; float h=max(texture2D(uH,(p+uGP.y+.5)/uGP.x).x,uGP.z)+.015;
      vec3 P=vec3(p.x,h,p.y); float d=distance(P,cameraPosition); vec3 sg=normalize(cross(vec3(0.,1.,0.),P-cameraPosition)); float s=.05+t*.09; P+=sg*position.x*s; P.y+=position.y*s*1.3; vU=vec2(position.x,position.y); vA=(1.-t)*step(q.z*.9,uK)*smoothstep(1.,2.5,d); gl_Position=vA>0.?projectionMatrix*viewMatrix*vec4(P,1.):vec4(2.,2.,2.,1.); }`,
    `${isik} float y=vU.y-.12, r=length(vec2(vU.x,y*2.4)); float a=smoothstep(.3,0.,abs(r-.72))*step(-.02,y+.1)+smoothstep(.16,0.,length(vec2(abs(vU.x)-.62,vU.y-.62))); gl_FragColor=vec4(c*1.2,min(a,1.)*vA*.5);`,
  );
  // kar: savrulan yuvarlak taneler
  const kar = mal(
    `void main(){ vec3 B=vec3(14.,9.,14.); vec3 p=q.xyz*B; p.y-=uTime*(1.+q.w*.9); p.x+=sin(uTime*.8+q.z*20.)*.6+uTime*uWind*.9; p.z+=cos(uTime*.6+q.x*18.)*.5; p=mod(p-uO,B)-B*.5+uO; vec4 v=viewMatrix*vec4(p,1.); float s=.02+q.w*.036; v.xy+=vec2(position.x,position.y*2.-1.)*s; vU=vec2(position.x,position.y*2.-1.); vA=step(q.w*.98,uK)*smoothstep(.8,2.5,-v.z)*smoothstep(9.,6.,-v.z); gl_Position=vA>0.?projectionMatrix*v:vec4(2.,2.,2.,1.); }`,
    `float a=smoothstep(1.,.35,length(vU))*vA; gl_FragColor=vec4(vec3(.42+.58*max(max(uSunCol.r,uSunCol.g),uSunCol.b)),a*.92);`,
  );
  // esinti: havada süzülüp kıvrılan ince çizgiler
  const es = mal(
    `void main(){ float z=uTime*(.16+q.w*.1)+q.x*7., t=fract(z), n=floor(z); vec3 r=fract(q.xyz+vec3(n*.618,n*.381,n*.733)); vec3 p=uPlayer+vec3(-13.+t*26.,.7+r.y*3.4,(r.z-.5)*15.); float u=position.x*.5+.5; float x=u*4.6; p.x+=x; float w=x*1.1+t*8.+r.y*6.; p.y+=sin(w)*.24+(position.y-.5)*.03*sin(u*3.1416); p.z+=cos(w*.8)*.34; vU=vec2(u,position.y); vA=sin(t*3.1416)*uK; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    `float a=sin(vU.x*3.1416)*vA; gl_FragColor=vec4(vec3(1.),a*.34);`,
  );
  const cizgi = g => {
    // esinti şeridi: 18 parçalı kıvrılabilen kuşak
    const p = [],
      ix = [];
    for (let i = 0; i <= 18; i++) p.push((i / 18) * 2 - 1, 0, 0, (i / 18) * 2 - 1, 1, 0);
    for (let i = 0; i < 18; i++) ix.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
  };
  const ag = (g, m) => {
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    o.renderOrder = 7;
    o.visible = false;
    o.userData.hava = 1; // bölge sökülürken yok edilmez
    o.matrixAutoUpdate = false;
    return o;
  };
  return { yag: ag(kare(ADET[3]), yag), sic: ag(kare(200), sic), kar: ag(kare(1100), kar), es: ag(kare(7, cizgi), es), u };
}
const git = (a, b, x, y) => (a < b ? Math.min(b, a + x) : Math.max(b, a - y));
/** her karede (gezinti ve savaş): W o an çizilen bölge */
export function havaKare(W, dt, t, odak, cam, sv = 2) {
  const Z = W.Z,
    kapali = Z.indoor || Z.dark,
    h = H[HAVA.t] || H.acik,
    a = H.acik,
    k = HAVA.t === 'acik' ? 0 : 0.55 + 0.45 * HAVA.k,
    s = GH.k + GH.s + GH.g,
    hemen = HAVA.simdi;
  HAVA.simdi = false;
  for (let i = 0; i < 8; i++) {
    const b = (hd[i] = a[i] + (h[i] - a[i]) * k);
    D[i] = hemen ? b : git(D[i], b, HIZ[i] * dt, INIS[i] * dt);
  }
  const cb = Math.max(0, Math.min(1, ((Z.sky?.cloud ?? 0.5) - 0.2) * 2));
  GH.k = kapali ? 0 : D[0];
  GH.s = kapali ? 0 : D[1];
  GH.g = D[7] * (HAVA.t === 'acik' ? cb : 1);
  // gökkuşağı: yağmur dinmiş, yer hâlâ ıslak, güneş açmışken
  GH.x = kapali ? 0 : Math.max(0, 1 - D[2] * 6) * Math.min(1, D[4] * 2.2) * Math.max(0, 1 - D[0] * 1.6);
  if (hemen || Math.abs(GH.k + GH.s + GH.g - s) > 0) {
    const im = Math.round(GH.k * 60) + ',' + Math.round(GH.s * 60) + ',' + Math.round(GH.g * 30) + ',' + Math.round(GH.x * 20) + W.id;
    if (im !== son) {
      son = im;
      W.gh = 99; // gün ışığı yeniden hesaplansın
    }
  }
  const u = U.uHava.value;
  u.x = kapali ? 0 : D[4];
  u.y = kapali || Z.snow ? 0 : D[5];
  u.z = kapali ? 0 : D[2];
  U.uWind.value = kapali ? 0.6 : D[6];
  // şimşek: iki kısa parıltı
  if (!kapali && HAVA.t === 'firtina' && D[2] > 0.5) {
    if ((sira -= dt) < 0) {
      sira = 7 + Math.random() * 9;
      simsek = 0.55;
      HAVA.cak++;
    }
  }
  if (simsek > 0) {
    simsek -= dt;
    const q = 0.55 - simsek;
    u.w = Math.max(0, q < 0.09 ? 1 - q * 5 : q < 0.16 ? 0.12 : 1.15 - (q - 0.16) * 3) * 0.5;
  } else u.w = 0;
  // --- yağış ağları yalnız gerektiğinde sahnededir ---
  const var_ = !kapali && (D[2] > 0.01 || D[3] > 0.01 || D[6] > 1.7);
  // ilk açık bölgede bir süre gizli olarak sahnede durur: gölgelendiricileri yükleme sırasında derlensin, yağmur başlarken takılmasın
  const isin = !kapali && isindi < 40 && ++isindi;
  if (!var_ && !isin) {
    if (bagli) {
      for (const o of [Y.yag, Y.sic, Y.kar, Y.es]) o.removeFromParent();
      bagli = null;
    }
    return;
  }
  Y = Y || kur();
  if (bagli !== W.scene || Y.yag.parent !== W.scene) {
    W.scene.add(Y.yag, Y.sic, Y.kar, Y.es);
    bagli = W.scene;
    Y.u.uH.value = W.T.htex;
    Y.u.uGP.value.set(W.T.N + 1, W.T.off, Z.water && !Z.water.at ? Z.water.y : -99);
  }
  const e = cam.matrixWorld.elements,
    n = ADET[sv] || ADET[0];
  Y.u.uO.value.set(cam.position.x - e[8] * 4.6, cam.position.y - e[9] * 3, cam.position.z - e[10] * 4.6);
  const ac = (o, k, n) => {
    o.visible = k > 0.01;
    o.material.uniforms.uK.value = k;
    if (n) o.geometry.instanceCount = n;
  };
  ac(Y.yag, D[2], n);
  ac(Y.sic, sv > 0 ? D[2] : 0, sv > 1 ? 190 : 90);
  ac(Y.kar, D[3], n);
  ac(Y.es, Math.max(0, Math.min(1, D[6] - 1.7)));
}
