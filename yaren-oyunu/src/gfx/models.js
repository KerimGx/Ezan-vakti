import * as THREE from 'three';
import { tekKare, KARE } from './kare.js';
import { komsular, tahmin, AYNI, ORTA, KENAR } from './tahmin.js';
import { inflateSync } from 'fflate';
import { toon } from './materials.js';
import { faceAtlas } from './face.js';
import { Animator } from './anim.js';
import { dokuTakimi, dokuMalzeme, kurkMalzeme, kurkAgi, katSay } from './kurk.js';
let HEAD = null,
  BUF = null,
  CUR = null;
const geoCache = new Map();
let tick = 0,
  GELEN = Infinity,
  YEDEK = null;
/** tarayıcıda modellerin sonu arkadan iner. bayt: şimdiye dek gelen · yedek: gelmemiş modelin yerine geçici görünecek olan */
export function gelenModel(bayt, yedek) {
  GELEN = bayt;
  if (yedek) YEDEK = yedek;
}
/** modelin baytları indi mi */
export const modelGeldi = n => {
  const h = HEAD.get(n);
  return !!h && BUF.base + h.z[0] + h.z[1] <= GELEN;
};
export function initModels(ab) {
  const dv = new DataView(ab),
    n = dv.getUint32(4, true);
  HEAD = new Map(JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 8, n))).map(h => [h.n, h]));
  BUF = ab;
  BUF.base = 8 + n;
}
export const hasModel = n => HEAD.has(n);
export const modelInfo = n => HEAD.get(n);
export const modelNames = () => [...HEAD.keys()].filter(n => !n.includes('@'));
const raw = ([o, n]) => CUR.subarray(o, o + n),
  open = h => {
    const [o, n, r] = h.z;
    CUR = inflateSync(new Uint8Array(BUF, BUF.base + o, Math.min(n + 8, BUF.byteLength - BUF.base - o)), { out: new Uint8Array(r) });
  }; // sondaki birkaç bayt pay: açıcı dizinin dışını okumasın
/** kullanılmayan ağları bellekten at (yaklaşık `keep` model kalır) */
export function trimModels(keep = 26) {
  const L = [...geoCache.values()].filter(e => e.use <= 0).sort((a, b) => a.at - b.at);
  let n = geoCache.size - keep;
  for (const e of L) {
    if (n-- <= 0) break;
    e.g.dispose();
    e.d?.dispose();
    e.k?.dispose();
    e.tx?.dispose();
    geoCache.delete(e.h.n);
  }
}
export const modelCount = () => geoCache.size;
/** kaplaması olan modellerin görselleri açılana dek bekle (araçlar ve ön yükleme) */
export const kaplamaBekle = ad => Promise.all(ad.filter(n => HEAD.has(n)).map(n => geos(n).tx?.bitti));
/** üçgenler: her sayı "görülen en yeni köşeden kaç geride" (0: yeni köşe). Dizinin dışı hiç okunmaz, bir sayı en çok 4 bayttır: bozuk veride bile döngü biter */
function ucgenler(e, n, nv) {
  const a = raw(e),
    L = a.length,
    o = nv > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  let p = 0,
    en = 0;
  for (let i = 0; i < n; i++) {
    let d = 0;
    for (let s = 0; s < 28 && p < L; s += 7) {
      const b = a[p];
      p = (p + 1) | 0;
      d = d | ((b & 127) << s);
      if (b < 128) break;
    }
    o[i] = en - d;
    if (!d) en = (en + 1) | 0;
  }
  return o;
}
/** bayt düzlemlerindeki farklar + komşudan tahmin → iç içe değerler. T: çıktı dizisi, pad: hedef adım (ör. 3 → 4) */
function coz(e, n, st, bayt, K, tur, T, pad = st) {
  const a = raw(e),
    o = new T(n * pad);
  for (let c = 0; c < st; c++)
    if (bayt === 1) for (let v = 0, k = c * n; v < n; v++) o[v * pad + c] = tahmin(K, tur, o, pad, c, v) + a[k + v];
    else
      for (let v = 0, k = c * 2 * n; v < n; v++) {
        const z = a[k + v] | (a[k + n + v] << 8);
        o[v * pad + c] = tahmin(K, tur, o, pad, c, v) + ((z >>> 1) ^ -(z & 1));
      }
  return o;
}
const BA = THREE.BufferAttribute;
const yer = (e, n, K, k) => {
  const q = coz(e, n, 3, 2, K, KENAR, Int32Array),
    o = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) o[i] = q[i] * k;
  return new BA(o, 3);
};
/** sekizyüzlü açılımdan birim normal */
const yonler = (e, n, K) => {
  const q = coz(e, n, 2, 1, K, ORTA, Uint8Array),
    o = new Int8Array(n * 4);
  for (let i = 0; i < n; i++) {
    let x = q[i * 2] / 63 - 1,
      y = q[i * 2 + 1] / 63 - 1;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const t = (1 - Math.abs(y)) * (x < 0 ? -1 : 1);
      y = (1 - Math.abs(x)) * (y < 0 ? -1 : 1);
      x = t;
    }
    const l = 127 / Math.sqrt(x * x + y * y + z * z);
    o[i * 4] = x * l;
    o[i * 4 + 1] = y * l;
    o[i * 4 + 2] = z * l;
  }
  return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(o, 4), 3, 0, true);
};
function geos(name) {
  if (geoCache.has(name)) return geoCache.get(name);
  if (GELEN !== Infinity && HEAD.has(name) && !modelGeldi(name)) name = YEDEK(name.replace('@lo', ''));
  if (geoCache.has(name)) return geoCache.get(name);
  const h = HEAD.get(name);
  if (!h) throw new Error('model yok: ' + name);
  const n = h.nv;
  open(h);
  const g = new THREE.BufferGeometry();
  const ix = ucgenler(h.i, h.ni, n),
    K = komsular(ix, n);
  g.setAttribute('position', yer(h.p, n, K, h.S / h.Y));
  g.setAttribute('normal', yonler(h.nn, n, K));
  g.setAttribute('acol', new BA(coz(h.c, n, 4, 1, K, ORTA, Uint8Array), 4, true));
  g.setAttribute('aux', new BA(coz(h.a, n, 2, 1, K, ORTA, Uint8Array, 4), 4, true));
  g.setAttribute('skinIndex', new BA(coz(h.si, n, 2, 1, K, AYNI, Uint8Array, 4), 4));
  g.setAttribute('skinWeight', new BA(coz(h.sw, n, 2, 1, K, ORTA, Uint8Array, 4), 4, true));
  g.setIndex(new BA(ix, 1));
  let k = null,
    tx = null;
  if (h.t) {
    const u = coz(h.t.uv, n, 2, 2, K, KENAR, Int32Array),
      q = new Uint16Array(n * 2),
      f = h.t.f ? coz(h.t.f, n, 4, 1, K, ORTA, Uint8Array) : new Uint8Array(n * 4);
    for (let i = 0; i < q.length; i++) q[i] = Math.round((u[i] / 4095) * 65535);
    g.setAttribute('kuv', new BA(q, 2, true));
    g.setAttribute('kurk', new BA(f, 4, true));
    tx = dokuTakimi(raw(h.t.r).slice(), raw(h.t.k).slice(), raw(h.t.m).slice());
    if (h.t.f) k = [ix, f];
  }
  const R = Math.max(h.bb[1], h.bb[2]) * 1.3;
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h.bb[1] / 2, 0), R);
  g.boundingBox = new THREE.Box3(new THREE.Vector3(-R, h.bb[0], -R), new THREE.Vector3(R, h.bb[1], R));
  let d = null;
  if (h.d) {
    const q = h.d,
      n = q.nv,
      dx = ucgenler(q.i, q.ni, n),
      K = komsular(dx, n),
      k = coz(q.k, n, 1, 1, K, AYNI, Uint8Array),
      b = coz(q.b, n, 1, 1, K, AYNI, Uint8Array);
    d = new THREE.BufferGeometry();
    d.setAttribute('position', yer(q.p, n, K, h.S / h.Y));
    d.setAttribute('normal', yonler(q.nn, n, K));
    d.setAttribute('duv', new BA(coz(q.uv, n, 2, 1, K, KENAR, Uint8Array), 2, true));
    const dc = new Float32Array(n * 2),
      si = new Uint8Array(n * 4),
      sw = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      const kn = q.kinds[k[i]];
      dc[i * 2] = k[i];
      dc[i * 2 + 1] = kn.startsWith('eye') || kn === 'nazar' || kn.startsWith('brow') ? 0 : kn === 'mouth' ? 1 : 2;
      si[i * 4] = b[i];
      sw[i * 4] = 255;
    }
    d.setAttribute('dcell', new BA(dc, 2));
    d.setAttribute('skinIndex', new BA(si, 4));
    d.setAttribute('skinWeight', new BA(sw, 4, true));
    d.setIndex(new BA(dx, 1));
    d.boundingSphere = g.boundingSphere;
  }
  if (k) k = kurkAgi(g, ...k);
  CUR = null;
  const r = { g, d, h, k, tx, use: 0, at: 0 };
  geoCache.set(name, r);
  return r;
}
const kure = new THREE.Sphere();
/** çizicinin nesne taramasına girmeyen kemik: üstüne bir ağ (fener, eyer) takılırsa kendisi ve üst kemikleri açılır */
class Kemik extends THREE.Bone {
  constructor() {
    super();
    this.visible = false;
  }
  add(...o) {
    super.add(...o);
    if (o.some(x => !x.isBone || x.visible)) for (let p = this; p?.isBone; p = p.parent) p.visible = true;
    return this;
  }
}
/** Canlı model: iskelet + gövde + yüz + animatör */
export class Actor extends THREE.Group {
  constructor(name, o = {}) {
    super();
    const lo = o.lo && HEAD.has(name + '@lo'),
      E = geos(lo ? name + '@lo' : name),
      { g, d, h } = E;
    E.use++;
    E.at = ++tick;
    this.ent = E;
    this.modelName = name;
    this.info = h;
    this.meta = h.meta;
    this.bones = h.bones.map(b => {
      const x = new Kemik();
      x.name = b[0];
      return x;
    });
    this.rest = {};
    h.bones.forEach((b, i) => {
      const p = b[1] < 0 ? [0, 0, 0] : h.bones[b[1]].slice(2);
      this.bones[i].position.set(b[2] - p[0], b[3] - p[1], b[4] - p[2]);
      if (b[1] >= 0) this.bones[b[1]].add(this.bones[i]);
      this.rest[b[0]] = this.bones[i].position.clone();
    });
    this.B = Object.fromEntries(this.bones.map(b => [b.name, b]));
    this.add(this.bones[0]);
    this.updateMatrixWorld(true);
    const sk = tekKare(new THREE.Skeleton(this.bones));
    const mat = E.tx ? dokuMalzeme(E.tx) : toon({ attr: 'acol', creature: 1 });
    this.mat = mat;
    this.body = new THREE.SkinnedMesh(g, mat);
    this.body.bind(sk, new THREE.Matrix4());
    this.body.boundingSphere = g.boundingSphere; // yoksa ilk çizimde bütün köşeler gezilir
    this.body.castShadow = o.shadow !== false;
    this.body.receiveShadow = false;
    this.body.frustumCulled = o.cull !== false;
    this.add(this.body);
    this.u = mat.userData.u;
    const hal = this.meta.hal; // hayalet: [renk, güç, dağılmanın alt ve üst yüksekliği]
    if (hal) {
      const c = new THREE.Color(hal[0]);
      this.u.uHay.value.set(c.r, c.g, c.b, hal[1]);
      this.u.uHayY.value.set(hal[2], hal[3]);
    }
    if (E.tx) this.u.uDoku = mat.userData.u.uDoku = E.tx.hazir;
    if (E.k && KARE.tuy > 0) {
      this.kurk = new THREE.SkinnedMesh(E.k, kurkMalzeme(E.tx, this.u));
      this.kurk.bind(sk, new THREE.Matrix4());
      this.kurk.boundingSphere = g.boundingSphere;
      this.kurk.frustumCulled = this.body.frustumCulled;
      const n = this.kurk.material.userData.u.uKatN;
      this.kurk.onBeforeRender = (r, s, cam, geo, m) => {
        const e = this.matrixWorld.elements,
          c = cam.matrixWorld.elements;
        n.value = katSay(Math.hypot(e[12] - c[12], e[13] - c[13], e[14] - c[14]));
        geo.instanceCount = E.tx.hazir.value ? n.value : 0; // kaplama açılmadan tüy çizilmez (tel boyu haritası da onda)
        m.uniformsNeedUpdate = true;
      };
      this.add(this.kurk);
    }
    if (d) {
      const at = faceAtlas(h.d.kinds, this.meta);
      this.cells = { value: new THREE.Vector4(0, 0, at.rows, 0) };
      const dm = toon({ decal: 1, creature: 1, transparent: true, noRim: 1, uniforms: { uAtlas: { value: at.tex }, uCells: this.cells } });
      for (const k of ['uFlash', 'uHue', 'uMist', 'uDiss']) dm.userData.u[k] = this.u[k];
      dm.userData.u.uHue = { value: 0 };
      dm.polygonOffset = true;
      dm.polygonOffsetFactor = -1;
      dm.polygonOffsetUnits = -2;
      dm.depthWrite = false;
      this.face = new THREE.SkinnedMesh(d, dm);
      this.face.bind(sk, new THREE.Matrix4());
      this.face.boundingSphere = d.boundingSphere;
      this.face.frustumCulled = this.body.frustumCulled;
      this.face.renderOrder = 1;
      this.add(this.face);
    }
    this.anim = new Animator(this);
    this.height = h.bb[1];
    this.radius = h.bb[2];
  }
  setFace(e, m) {
    if (this.cells) {
      if (e != null) this.cells.value.x = e;
      if (m != null) this.cells.value.y = m;
    }
  }
  flash(r, g, b, a) {
    this.u.uFlash.value.set(r, g, b, a);
  }
  /** kameraya uzaklığa göre sade örgüye geçer (aynı iskelet, dörtte bir üçgen): hem gövde hem gölge hafifler */
  ayrinti(d) {
    // uzaktakinin duruşu iki üç karede bir hesaplanır; hafif kalitede daha yakından başlar
    const y = KARE.ince;
    this.anim.seyrek = this.disarda ? (d < 6 ? 2 : 6) : d < y ? 1 : d < y + 11 ? 2 : 3;
    const az = this.az ? d > 10 : d > 11.5;
    if (az === !!this.az || !this.ent || (!this.entS && (this.modelName.includes('@') || !HEAD.has(this.modelName + '@lo') || this.ent.h.n.includes('@')))) return;
    if (!this.entS) {
      this.entS = geos(this.modelName + '@lo');
      this.entS.use++;
    }
    this.entS.at = this.ent.at = ++tick;
    this.az = az;
    const E = az ? this.entS : this.ent;
    if (E.d && this.face && E.h.d.kinds.join() === this.ent.h.d.kinds.join()) this.face.geometry = E.d;
    this.body.geometry = E.g;
    if (this.kurk) this.kurk.visible = !az;
  }
  update(dt) {
    this.anim.update(dt);
  }
  /** kıpırdamayan canlının kemikleri yeniden hesaplanmaz; görünmeyen hiç hesaplanmaz; yüzü kameradan dönükse yüz çizilmez */
  updateMatrixWorld(force) {
    if (!KARE.n || !this.anim) return super.updateMatrixWorld(force);
    if (!this.visible) return;
    this.updateMatrix();
    const M = this.matrix.elements,
      E = this.eskiM || (this.eskiM = new Float64Array(16).fill(NaN)),
      sk = this.body.skeleton;
    let ayni = !force && this.anim.yazN === this.yazN;
    for (let i = 0; i < 16; i++)
      if (M[i] !== E[i]) {
        ayni = false;
        E[i] = M[i];
      }
    sk.durgun = ayni && !!sk.kareN;
    kure.center.set(M[12], M[13] + this.height * 0.5 * this.scale.y, M[14]);
    kure.radius = Math.max(this.height, this.radius) * 1.3 * this.scale.y;
    this.disarda = !!this.parent?.isScene && !KARE.kesit.intersectsSphere(kure);
    if (!ayni) {
      this.yazN = this.anim.yazN;
      super.updateMatrixWorld(true);
    }
    if (this.face) {
      const e = (this.B.head || this.bones[0]).matrixWorld.elements,
        x = KARE.p.x - e[12],
        y = KARE.p.y - e[13],
        z = KARE.p.z - e[14],
        d = Math.sqrt(x * x + y * y + z * z);
      this.face.visible = !this.disarda && d < 30 && x * e[8] + y * e[9] + z * e[10] > -0.3 * d * this.scale.y;
    }
  }
  dispose() {
    if (this.ent) {
      this.ent.use--;
      this.ent = null;
    }
    if (this.entS) {
      this.entS.use--;
      this.entS = null;
    }
    this.body.skeleton.dispose();
    this.mat.dispose();
    this.face?.material.dispose();
    this.kurk?.material.dispose();
  }
}
