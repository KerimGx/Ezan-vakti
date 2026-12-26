// Model paketi okuyucu (araclar/model/kit.py -> yaz)
import * as T from 'three';
const depo = {};
export async function paketYukle(url, on = '') {
  const b = await (await fetch(url)).arrayBuffer(), dv = new DataView(b), jn = dv.getUint32(0, true);
  const bas = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, jn))), t = 4 + jn, S = 22;
  for (const ad in bas) {
    const h = bas[ad], n = h.n, p = new Float32Array(n * 3), nr = new Int8Array(n * 4), sl = new Uint8Array(n), uv = new Float32Array(n * 2), rk = new Uint8Array(n * 4), mt = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      const o = t + h.o + i * S;
      for (let k = 0; k < 3; k++) { p[i * 3 + k] = dv.getUint16(o + k * 2, true) / 65535 * h.ol[k] + h.mn[k]; nr[i * 4 + k] = dv.getInt8(o + 6 + k); }
      sl[i] = dv.getUint8(o + 9);
      for (let k = 0; k < 4; k++) { rk[i * 4 + k] = dv.getUint8(o + 10 + k); mt[i * 4 + k] = dv.getUint8(o + 18 + k); }
      uv[i * 2] = dv.getInt16(o + 14, true) / 512; uv[i * 2 + 1] = dv.getInt16(o + 16, true) / 512;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nr, 4, true)); g.setAttribute('aSalla', new T.BufferAttribute(sl, 1, true));
    g.setAttribute('aRenk', new T.BufferAttribute(rk, 4, true)); g.setAttribute('aUv', new T.BufferAttribute(uv, 2)); g.setAttribute('aMeta', new T.BufferAttribute(mt, 4));
    g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(t + h.fo, t + h.fo + h.fn * 2)), 1));
    g.computeBoundingSphere(); g.computeBoundingBox(); g.userData = h; depo[on + ad] = g;
  }
  return bas;
}
export const geo = ad => { const g = depo[ad]; if (!g) throw new Error('model yok: ' + ad); return g; };
export const varMi = ad => !!depo[ad];
export const birak = on => { for (const k in depo) if (k.startsWith(on)) { depo[k].dispose(); delete depo[k]; } };
