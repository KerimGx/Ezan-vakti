// Model paketi (assets/models.bin): her model kendi başına sıkıştırılır; bellekte küçük durur, gerektiğinde tek tek açılır.
// Üçgenler şerit gibi dizilir, köşeler ilk kullanım sırasına girer, değerler komşudan tahmin edilir (bkz. src/gfx/tahmin.js).
import { deflateRawSync } from 'zlib';
import { komsular, tahmin, AYNI, ORTA, KENAR } from '../src/gfx/tahmin.js';
const kis = (x, a, b) => Math.max(a, Math.min(b, x));
/** üçgenleri komşudan komşuya dizer (Tipsify): hem dosya küçülür hem ekran kartı köşeleri yeniden hesaplamaz */
function diz(ix, nv, B = 14) {
  const nt = ix.length / 3,
    say = new Int32Array(nv + 1);
  for (const v of ix) say[v + 1]++;
  for (let i = 0; i < nv; i++) say[i + 1] += say[i];
  const yer = say.slice(),
    kom = new Int32Array(ix.length);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) kom[yer[ix[t * 3 + k]]++] = t;
  const canli = new Int32Array(nv),
    zaman = new Int32Array(nv),
    cikti = new Uint8Array(nt),
    yigin = [],
    O = [];
  for (let i = 0; i < nv; i++) canli[i] = say[i + 1] - say[i];
  let f = 0,
    s = B + 1,
    im = 0;
  while (f >= 0) {
    const N = [];
    for (let q = say[f]; q < say[f + 1]; q++) {
      const t = kom[q];
      if (cikti[t]) continue;
      cikti[t] = 1;
      for (let k = 0; k < 3; k++) {
        const v = ix[t * 3 + k];
        O.push(v);
        yigin.push(v);
        N.push(v);
        canli[v]--;
        if (s - zaman[v] > B) zaman[v] = s++;
      }
    }
    let en = -1;
    f = -1;
    for (const v of N) {
      if (canli[v] <= 0) continue;
      const p = s - zaman[v] + 2 * canli[v] <= B ? s - zaman[v] : 0;
      if (p > en) (en = p), (f = v);
    }
    if (f < 0) {
      while (yigin.length) {
        const v = yigin.pop();
        if (canli[v] > 0) {
          f = v;
          break;
        }
      }
      if (f < 0) {
        while (im < nv && canli[im] <= 0) im++;
        if (im < nv) f = im;
      }
    }
  }
  return O;
}
/** köşeleri ilk kullanım sırasına koy; dönüş: yeni üçgenler ve yeni → eski köşe */
function sirala(ix, nv) {
  const yeni = new Int32Array(nv).fill(-1),
    eski = [],
    O = new Uint32Array(ix.length);
  for (let t = 0; t < ix.length; t += 3) {
    // yeni köşe sona gelsin, yoksa en yeni köşe başa: sayılar düzenli olur, iyi sıkışır
    const T = [ix[t], ix[t + 1], ix[t + 2]],
      g = T.map(v => (yeni[v] < 0 ? 1e9 : yeni[v])),
      y = g.filter(x => x === 1e9).length;
    let k = 0;
    if (y === 1) k = (g.indexOf(1e9) + 1) % 3;
    else if (y === 2) k = g.findIndex(x => x < 1e9);
    else if (!y) k = g.indexOf(Math.max(...g));
    for (let q = 0; q < 3; q++) {
      const v = T[(k + q) % 3];
      if (yeni[v] < 0) {
        yeni[v] = eski.length;
        eski.push(v);
      }
      O[t + q] = yeni[v];
    }
  }
  return { ix: O, eski };
}
/** birim vektör → sekizyüzlü açılım, iki bileşen 0–126 */
export function sekiz(x, y, z) {
  const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let a = x / l,
    b = y / l;
  if (z < 0) [a, b] = [(1 - Math.abs(b)) * (a < 0 ? -1 : 1), (1 - Math.abs(a)) * (b < 0 ? -1 : 1)];
  return [Math.round((a * 0.5 + 0.5) * 126), Math.round((b * 0.5 + 0.5) * 126)];
}
export function pack(baked) {
  const head = [],
    out = [];
  let at = 0;
  for (const b of baked) {
    let S = 0,
      off = 0;
    const bufs = [];
    for (const p of b.pos) S = Math.max(S, Math.abs(p));
    for (const p of b.decal.pos) S = Math.max(S, Math.abs(p));
    S *= 1.0001;
    const put = ta => {
        const c = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength),
          o = off;
        bufs.push(c);
        off += c.length;
        return [o, c.length];
      },
      /** V: iç içe tam sayılar (n × st) → tahminden farkları bayt düzlemlerine */
      kod = (V, n, st, bayt, K, tur) => {
        const o = new Uint8Array(n * st * bayt);
        for (let c = 0; c < st; c++)
          for (let i = 0; i < n; i++) {
            const d = V[i * st + c] - tahmin(K, tur, V, st, c, i);
            if (bayt === 1) o[c * n + i] = d & 255;
            else {
              const z = (d << 1) ^ (d >> 31);
              if (z > 65535 || z < 0) throw new Error('fark ' + b.name);
              o[c * 2 * n + i] = z & 255;
              o[(c * 2 + 1) * n + i] = z >> 8;
            }
          }
        return put(o);
      },
      ucgen = ix => {
        const o = [];
        let en = 0;
        for (const v of ix) {
          let d = en - v;
          if (!d) en++;
          while (d > 127) o.push((d & 127) | 128), (d >>>= 7);
          o.push(d);
        }
        return put(Uint8Array.from(o));
      },
      al = (E, st, f, alt = st) => {
        const o = new Int32Array(E.length * st);
        for (let i = 0; i < E.length; i++) for (let c = 0; c < st; c++) o[i * st + c] = f(E[i] * alt + c);
        return o;
      },
      yon = (E, N) => {
        const o = new Int32Array(E.length * 2);
        E.forEach((v, i) => o.set(sekiz(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]), i * 2));
        return o;
      },
      lo = b.name.endsWith('@lo'),
      Y = lo ? 2047 : 4095,
      yer = P => k => Math.round((P[k] / S) * Y),
      bir = A => k => Math.round(kis(A[k], 0, 1) * 255);
    const nv0 = b.pos.length / 3;
    let y0 = 1e9,
      y1 = -1e9,
      r = 0;
    for (let i = 0; i < nv0; i++) {
      y0 = Math.min(y0, b.pos[i * 3 + 1]);
      y1 = Math.max(y1, b.pos[i * 3 + 1]);
      r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2]));
    }
    const { ix, eski: E } = sirala(diz(b.idx, nv0), nv0),
      nv = E.length,
      K = komsular(ix, nv),
      h = {
        n: b.name,
        S: +S.toFixed(5),
        Y,
        bones: b.bones.map(x => [x.name, x.parent, ...x.pos.map(c => +c.toFixed(4))]),
        meta: b.meta,
        bb: [y0, y1, r].map(x => +x.toFixed(3)),
        nv,
        ni: ix.length,
        i: ucgen(ix),
        p: kod(al(E, 3, yer(b.pos)), nv, 3, 2, K, KENAR),
        nn: kod(yon(E, b.nor), nv, 2, 1, K, ORTA),
        c: kod(al(E, 4, bir(b.col)), nv, 4, 1, K, ORTA),
        a: kod(al(E, 2, bir(b.aux), 4), nv, 2, 1, K, ORTA),
        si: kod(al(E, 2, k => b.si[k], 4), nv, 2, 1, K, AYNI),
        sw: kod(al(E, 2, k => b.sw[k], 4), nv, 2, 1, K, ORTA),
        d: null,
      };
    const D = b.decal;
    if (D.pos.length) {
      const nd = D.kind.length,
        q = sirala(D.idx, nd),
        n = q.eski.length,
        G = komsular(q.ix, n);
      h.d = {
        nv: n,
        ni: q.ix.length,
        i: ucgen(q.ix),
        p: kod(al(q.eski, 3, yer(D.pos)), n, 3, 2, G, KENAR),
        nn: kod(yon(q.eski, D.nor), n, 2, 1, G, ORTA),
        uv: kod(al(q.eski, 2, bir(D.uv)), n, 2, 1, G, KENAR),
        k: kod(al(q.eski, 1, k => D.kind[k]), n, 1, 1, G, AYNI),
        b: kod(al(q.eski, 1, k => D.bone[k]), n, 1, 1, G, AYNI),
        kinds: D.kinds,
      };
    }
    if (b.t) {
      // yenilenen modeller: kaplama yeri, tüy (boy, yön), renk ve kabartma görseli. Tüysüz üçgenlerin yönü boşa yer tutmasın
      const f = Uint8Array.from(b.t.kurk),
        lu = new Uint8Array(nv0);
      for (let t = 0; t < b.idx.length; t += 3) {
        const [x, y, z] = [b.idx[t], b.idx[t + 1], b.idx[t + 2]];
        if (f[x * 4] + f[y * 4] + f[z * 4] > 6) lu[x] = lu[y] = lu[z] = 1;
      }
      const tuylu = lu.some(x => x),
        F = al(E, 4, k => (lu[k >> 2] ? (k & 3 ? f[k] & 252 : f[k]) : k & 3 ? 128 : 0));
      h.t = {
        uv: kod(al(E, 2, k => Math.round(kis(b.t.uv[k], 0, 1) * 4095)), nv, 2, 2, K, KENAR),
        f: tuylu ? kod(F, nv, 4, 1, K, ORTA) : null,
        r: put(Buffer.from(b.t.renk, 'base64')),
        k: put(Buffer.from(b.t.kab, 'base64')),
        m: put(Buffer.from(b.t.mas, 'base64')),
        tb: b.t.tb,
      };
    }
    const rw = Buffer.concat(bufs),
      z = deflateRawSync(rw, { level: 9 });
    h.z = [at, z.length, rw.length];
    head.push(h);
    out.push(z);
    at += z.length;
  }
  const j = Buffer.from(JSON.stringify(head)),
    jl = Buffer.alloc(8);
  jl.write('YRN3', 0);
  const jp = Buffer.concat([j, Buffer.alloc((4 - (j.length % 4)) % 4, 32)]);
  jl.writeUInt32LE(jp.length, 4);
  return Buffer.concat([jl, jp, ...out]);
}
