// Yürünebilir yol bulma: sınav güzergâhları arazi ve engeller değişse de geçerli kalsın diye çalışma anında hesaplanır
const hyp = Math.hypot;
/** bu noktada durulabilir mi? r: engellerden açıklık */
export function acik(W, x, z, r = 0.5) {
  if (!W.walkable(x, z, W.height(x, z))) return false;
  for (const c of W.cols) if (hyp(c.x - x, c.z - z) < c.r + r) return false;
  for (const b of W.boxes) {
    const u = x - b.x,
      w = z - b.z;
    if (Math.abs(u * b.c - w * b.s) < b.w + r && Math.abs(u * b.s + w * b.c) < b.d + r) return false;
  }
  return true;
}
/** en yakın açık nokta */
export function yakinYer(W, x, z, r = 0.6, R = 9) {
  if (acik(W, x, z, r)) return [x, z];
  for (let q = 0.5; q < R; q += 0.5)
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832,
        X = x + Math.sin(a) * q,
        Z = z + Math.cos(a) * q;
      if (acik(W, X, Z, r)) return [X, Z];
    }
  return [x, z];
}
/** iki nokta arası A*. o: { r açıklık, bedel(x,z) ek yol bedeli } → [[x,z]…] ya da null */
export function yolBul(W, a, b, o = {}) {
  const N = W.Z.size,
    f = N / 2,
    r = o.r ?? 0.55,
    w = N + 1,
    I = (i, j) => j * w + i,
    ok = new Int8Array(w * w),
    ac = (i, j) => {
      const k = I(i, j);
      if (!ok[k]) ok[k] = acik(W, i - f, j - f, r) ? 1 : -1;
      return ok[k] > 0;
    };
  const bas = yakinYer(W, a[0], a[1], r),
    son = yakinYer(W, b[0], b[1], r),
    en = ([x, z]) => {
      let m = null,
        d = 9;
      for (let i = Math.floor(x + f) - 1; i <= Math.floor(x + f) + 2; i++)
        for (let j = Math.floor(z + f) - 1; j <= Math.floor(z + f) + 2; j++) {
          const q = hyp(i - f - x, j - f - z);
          if (i > 0 && j > 0 && i < N && j < N && q < d && ac(i, j)) {
            d = q;
            m = [i, j];
          }
        }
      return m;
    },
    A = en(bas),
    B = en(son);
  if (!A || !B) return null;
  const G = new Float32Array(w * w).fill(1e9),
    P = new Int32Array(w * w).fill(-1),
    H = [];
  const it = (k, v) => {
    H.push([v, k]);
    let i = H.length - 1;
    while (i) {
      const p = (i - 1) >> 1;
      if (H[p][0] <= H[i][0]) break;
      [H[p], H[i]] = [H[i], H[p]];
      i = p;
    }
  };
  const cek = () => {
    const t = H[0],
      e = H.pop();
    if (H.length) {
      H[0] = e;
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= H.length) break;
        if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++;
        if (H[i][0] <= H[c][0]) break;
        [H[c], H[i]] = [H[i], H[c]];
        i = c;
      }
    }
    return t[1];
  };
  G[I(...A)] = 0;
  it(I(...A), 0);
  const hedef = I(...B);
  while (H.length) {
    const k = cek();
    if (k === hedef) break;
    const i = k % w,
      j = (k / w) | 0,
      y = W.height(i - f, j - f);
    for (let di = -1; di < 2; di++)
      for (let dj = -1; dj < 2; dj++) {
        const u = i + di,
          v = j + dj;
        if ((!di && !dj) || u < 1 || v < 1 || u >= N || v >= N || !ac(u, v) || (di && dj && (!ac(u, j) || !ac(i, v)))) continue;
        const L = di && dj ? 1.414 : 1,
          dh = W.height(u - f, v - f) - y;
        if (Math.abs(dh) > 0.9 * L) continue;
        const g = G[k] + L * (1 + Math.abs(dh) * 0.6 + (o.bedel ? o.bedel(u - f, v - f) : 0)),
          n = I(u, v);
        if (g < G[n]) {
          G[n] = g;
          P[n] = k;
          it(n, g + hyp(u - B[0], v - B[1]));
        }
      }
  }
  if (P[hedef] < 0 && hedef !== I(...A)) return null;
  const L = [];
  for (let k = hedef; k >= 0; k = P[k]) L.push([(k % w) - f, ((k / w) | 0) - f]);
  L.reverse();
  L[0] = bas;
  L[L.length - 1] = son;
  return L;
}
/** ara noktalardan geçen, yumuşatılmış yol. Her öğe [x, z, baştan uzaklık] */
export function rota(W, pts, o = {}) {
  let L = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p = yolBul(W, pts[i], pts[i + 1], o) || [pts[i], pts[i + 1]];
    L.push(...(i ? p.slice(1) : p));
  }
  for (let t = 0; t < 3; t++)
    L = L.map((p, i) => {
      if (!i || i === L.length - 1) return p;
      const q = [(L[i - 1][0] + p[0] * 2 + L[i + 1][0]) / 4, (L[i - 1][1] + p[1] * 2 + L[i + 1][1]) / 4];
      return acik(W, q[0], q[1], (o.r ?? 0.55) * 0.8) ? q : p;
    });
  // kendi üstüne dönen çıkmazları buda: yol hiç geri sarmaz
  for (let i = 0; i < L.length; i++)
    for (let j = Math.min(L.length - 1, i + 22); j > i + 3; j--)
      if (hyp(L[i][0] - L[j][0], L[i][1] - L[j][1]) < (o.buda ?? 0)) {
        L.splice(i + 1, j - i - 1);
        break;
      }
  let d = 0;
  return L.map((p, i) => {
    if (i) d += hyp(p[0] - L[i - 1][0], p[1] - L[i - 1][1]);
    return [p[0], p[1], d];
  });
}
/** yol üzerinde d metre ilerideki nokta */
export function yolda(L, d, o = [0, 0, 0]) {
  if (d <= 0) d = 0;
  let i = 1;
  while (i < L.length - 1 && L[i][2] < d) i++;
  const a = L[i - 1],
    b = L[i] || a,
    k = Math.max(0, Math.min(1, (d - a[2]) / (b[2] - a[2] || 1)));
  o[0] = a[0] + (b[0] - a[0]) * k;
  o[1] = a[1] + (b[1] - a[1]) * k;
  o[2] = Math.atan2(b[0] - a[0], b[1] - a[1]);
  return o;
}
/** (x,z)'ye en yakın yol noktasının baştan uzaklığı; yakın çevrede arar (i0: önceki sıra) */
export function yolYer(L, x, z, i0 = -1) {
  let b = 0,
    d = 1e9;
  const s = i0 < 0 ? 0 : Math.max(0, i0 - 6),
    e = i0 < 0 ? L.length : Math.min(L.length, i0 + 12);
  for (let i = s; i < e; i++) {
    const q = hyp(L[i][0] - x, L[i][1] - z);
    if (q < d) {
      d = q;
      b = i;
    }
  }
  return { i: b, d, u: L[b][2] };
}
/** (x, z) çevresinde R yarıçaplı en açık ve düz alanın ortası */
export function alanBul(W, x0, z0, R, cap = 10) {
  let b = [x0, z0],
    bs = -1e9;
  for (let i = 0; i < 90; i++) {
    const a = i * 2.4,
      m = cap * Math.sqrt(i / 90),
      x = x0 + Math.sin(a) * m,
      z = z0 + Math.cos(a) * m,
      y = W.height(x, z);
    let s = -m * 0.25;
    for (let k = 0; k < 48; k++) {
      const q = R * Math.sqrt((k + 0.5) / 48),
        X = x + Math.sin(k * 2.4) * q,
        Z = z + Math.cos(k * 2.4) * q;
      if (acik(W, X, Z, 0.4)) s += 1 - Math.min(1, Math.abs(W.height(X, Z) - y) * 0.4);
    }
    if (s > bs) {
      bs = s;
      b = [x, z];
    }
  }
  return b;
}
