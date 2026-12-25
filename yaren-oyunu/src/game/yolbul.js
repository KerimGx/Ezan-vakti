// Yol bulma: yürünebilir ızgara üstünde hedeften geriye doğru en kısa yol alanı. Kare bütçesini aşmamak için dilim dilim hesaplanır.
const R = 0.36, // yürüyenin yarıçapı (move: 0.32) ve küçük pay
  DIK = 1.0, // çıkılabilen en dik eğim (move: 1.35)
  YON = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, Math.SQRT2],
    [1, -1, Math.SQRT2],
    [-1, 1, Math.SQRT2],
    [-1, -1, Math.SQRT2],
  ];
export class YolBul {
  constructor(W) {
    const q = W.Z.room;
    this.W = W;
    this.h = q ? 0.4 : 0.6;
    const o = (this.o = q ? Math.max(q.w, q.d, (q.R || 0) * 2) / 2 + 2.4 : W.T.off - 2),
      n = (this.n = Math.floor((o * 2) / this.h) + 1),
      N = n * n;
    this.Y = new Float32Array(N); // yükseklik
    this.B = new Uint8Array(N); // 0 bakılmadı, 1 yürünür, 2 su ya da sınır dışı
    this.E = new Uint8Array(N); // engel
    this.C = new Uint8Array(N); // hedef olmayan kapı ve geçitlerin önü: uzak durulur
    this.D = new Float32Array(N); // hedefe maliyet
    this.L = new Float32Array(N); // hedefe metre
    this.S = new Int32Array(N); // sıradaki hücre
    this.K = new Uint8Array(N); // kesinleşti
    this.hp = new Int32Array(N); // yığın
    this.hi = new Int32Array(N); // yığındaki yeri + 1
    this.hn = 0;
    this.key = '';
    this.imza = '';
    this.hazir = false;
  }
  ix(v) {
    return Math.max(0, Math.min(this.n - 1, Math.round((v + this.o) / this.h)));
  }
  x(i) {
    return (i % this.n) * this.h - this.o;
  }
  z(i) {
    return ((i / this.n) | 0) * this.h - this.o;
  }
  hucre(x, z) {
    return this.ix(z) * this.n + this.ix(x);
  }
  /** arazi: ilk bakışta hesaplanır, bölge boyunca saklanır */
  yer(i) {
    if (!this.B[i]) {
      const x = this.x(i),
        z = this.z(i);
      this.Y[i] = this.W.height(x, z);
      const su = this.W.suKotu(x, z); // sığ su yürünür ama pahalıdır (3): kıyıya sıfır gidilmez
      this.B[i] = this.W.walkable(x, z, 1e9) && !(this.Y[i] < su - 0.39) ? (this.Y[i] < su - 0.12 || this.kenar(x, z, this.Y[i]) ? 3 : 1) : 2;
    }
    return this.B[i] !== 2 && !this.E[i];
  }
  /** iskele, köprü ve uçurum kenarı: ortasından yürünsün, ok da kenarı kestirmesin */
  kenar(x, z, y) {
    const W = this.W,
      u = W.Z.ucurum ? 0.7 : 0.45;
    if (W.Z.room || (!W.Z.ucurum && y < W.T.h(x, z) + 0.3)) return false;
    return W.height(x + u, z) < y - 0.6 || W.height(x - u, z) < y - 0.6 || W.height(x, z + u) < y - 0.6 || W.height(x, z - u) < y - 0.6;
  }
  /** engelleri ızgaraya işler; gezen kişiler sayılmaz */
  engeller(gez) {
    const { E, W, h, n, o } = this;
    E.fill(0);
    const isle = (x, z, u, f) => {
      const a = Math.max(0, Math.ceil((x - u + o) / h)),
        b = Math.min(n - 1, Math.floor((x + u + o) / h)),
        c = Math.max(0, Math.ceil((z - u + o) / h)),
        d = Math.min(n - 1, Math.floor((z + u + o) / h));
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (f(i * h - o - x, j * h - o - z)) E[j * n + i] = 1;
    };
    for (const c of W.cols) {
      if (gez?.has(c)) continue;
      const r = c.r + R;
      isle(c.x, c.z, r, (x, z) => x * x + z * z < r * r);
    }
    for (const b of W.boxes) {
      const w = b.w + R,
        d = b.d + R;
      isle(b.x, b.z, Math.hypot(w, d), (x, z) => Math.abs(x * b.c - z * b.s) < w && Math.abs(x * b.s + z * b.c) < d);
    }
  }
  /** hedef olmayan kapıların ve çıkışların önünden geçilmez (yanlışlıkla içeri girilmesin) */
  kapilar(x, z) {
    const { C, h, n, o } = this,
      Z = this.W.Z;
    C.fill(0);
    for (const k of [...(Z.doors || []), ...(Z.exits || [])]) {
      const kx = k.x + (k.nx || 0) * 0.4,
        kz = k.z + (k.nz || 0) * 0.4,
        r = k.nx != null ? 2 : (k.r || 1) + 0.5;
      if (Math.hypot(kx - x, kz - z) < r + 1.6) continue;
      for (let j = Math.max(0, Math.ceil((kz - r + o) / h)); j <= Math.min(n - 1, (kz + r + o) / h); j++)
        for (let i = Math.max(0, Math.ceil((kx - r + o) / h)); i <= Math.min(n - 1, (kx + r + o) / h); i++)
          if (Math.hypot(i * h - o - kx, j * h - o - kz) < r) C[j * n + i] = 1;
    }
  }
  /** a hücresinden b hücresine (bitişik) yürünebilir mi */
  gecer(a, b, d) {
    const u = this.Y[b] - this.Y[a];
    const uc = this.W.Z.ucurum; // uçurumlu bölge: dik iniş kapalı (World.move), sarp set yerine rampa seçilir
    const k = uc ? 0.8 : u > d * 0.9 && !this.W.Z.room && this.W.T.pd(this.x(b), this.z(b)) < 0 && this.W.T.pd(this.x(a), this.z(a)) < 0 ? 1.35 : 1; // yolun ortasında dik geçit
    if (u > d * DIK * k) return false;
    if (u < 0.1 && u > (uc ? -0.12 : -0.6)) return true;
    // basamak ve köprü kenarı: arada dik bir sıçrama var mı
    const x = this.x(a),
      z = this.z(a),
      p = this.x(b) - x,
      q = this.z(b) - z,
      n = 5;
    let y = this.Y[a];
    for (let i = 1; i <= n; i++) {
      const v = this.W.height(x + (p * i) / n, z + (q * i) / n);
      if (v - y > (d / n) * 1.25 * k || (uc && u < -0.7 && v - y < (-d / n) * 1.6)) return false;
      y = v;
    }
    return true;
  }
  /** yeni hedef: aynıysa bir şey yapmaz. r: hedefe ne kadar yaklaşmak yeter */
  iste(x, z, r, gez) {
    const im = this.W.cols.length + ':' + this.W.boxes.length,
      k = x.toFixed(1) + ',' + z.toFixed(1);
    if (this.key === k && this.imza === im) return;
    this.key = k;
    this.imza = im;
    this.hazir = false;
    this.bitti = false;
    this.hn = 0;
    this.gez = gez;
    this.engeller(gez);
    this.kapilar(x, z);
    this.D.fill(1e9);
    this.K.fill(0);
    this.S.fill(-1);
    this.hi.fill(0);
    this.hx = x;
    this.hz = z;
    // hedefin çevresindeki boş hücreler başlangıçtır; uzaktakiler pahalıdır (tezgâh ardındaki kişiye önünden varılır)
    // uçurumlu bölgede önce hedefle aynı kattakiler: üst yoldaki hücre, alttaki kişiye "vardın" sayılmaz
    const hy = this.W.height(x, z);
    for (let R1 = r + 2.4, kat = this.W.Z.ucurum ? 1 : 0; kat >= 0 && !this.hn; R1 = R1 + 1.2 < r + 7 ? R1 + 1.2 : (kat--, r + 2.4)) {
      const u = Math.ceil(R1 / this.h),
        ci = this.ix(x),
        cj = this.ix(z);
      for (let j = Math.max(0, cj - u); j <= Math.min(this.n - 1, cj + u); j++)
        for (let i = Math.max(0, ci - u); i <= Math.min(this.n - 1, ci + u); i++) {
          const c = j * this.n + i,
            d = Math.hypot(this.x(c) - x, this.z(c) - z);
          if (d <= R1 && this.yer(c) && (!kat || Math.abs(this.Y[c] - hy) < 1.6)) {
            this.D[c] = d + Math.max(0, d - r) * 6;
            this.L[c] = d;
            this.S[c] = c;
            this.it(c);
          }
        }
    }
    if (!this.hn) this.bitti = true;
  }
  it(c) {
    let i = this.hi[c] ? this.hi[c] - 1 : this.hn++;
    const { hp, hi, D } = this,
      d = D[c];
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (D[hp[p]] <= d) break;
      hp[i] = hp[p];
      hi[hp[i]] = i + 1;
      i = p;
    }
    hp[i] = c;
    hi[c] = i + 1;
  }
  cek() {
    const { hp, hi, D } = this,
      c = hp[0],
      s = hp[--this.hn],
      n = this.hn;
    hi[c] = 0;
    if (n) {
      let i = 0;
      const d = D[s];
      for (;;) {
        let k = 2 * i + 1;
        if (k >= n) break;
        if (k + 1 < n && D[hp[k + 1]] < D[hp[k]]) k++;
        if (D[hp[k]] >= d) break;
        hp[i] = hp[k];
        hi[hp[i]] = i + 1;
        i = k;
      }
      hp[i] = s;
      hi[s] = i + 1;
    }
    return c;
  }
  /** en çok ms kadar çalışır; oyuncunun hücresine ulaşılınca hazir olur, kalanı sonraki karelerde sürer */
  adim(ms, px, pz) {
    if (this.bitti || !this.key) return;
    const t0 = performance.now(),
      { n, D, L, S, K, E, W } = this;
    let say = 0;
    while (this.hn) {
      if ((++say & 63) === 0 && performance.now() - t0 > ms) break;
      const c = this.cek();
      K[c] = 1;
      const ci = c % n,
        cj = (c / n) | 0;
      for (let q = 0; q < 8; q++) {
        const [dx, dz, u] = YON[q],
          i = ci + dx,
          j = cj + dz;
        if (i < 0 || j < 0 || i >= n || j >= n) continue;
        const a = j * n + i;
        if (K[a] || !this.yer(a)) continue;
        if (q > 3 && (E[cj * n + i] || E[j * n + ci])) continue;
        const d = u * this.h,
          pd = W.Z.room ? 0 : W.T.pd(this.x(a), this.z(a)),
          m = D[c] + d * (this.C[a] ? 6 : this.B[a] === 3 ? 4 : pd > 0.4 ? (this.Y[c] - this.Y[a] > d * 0.7 ? 4 : 1.35) : 1);
        if (m >= D[a] || !this.gecer(a, c, d)) continue;
        D[a] = m;
        L[a] = L[c] + d;
        S[a] = c;
        this.it(a);
      }
    }
    if (!this.hn) this.bitti = true;
    if (this.bitti || this.yakinH(px, pz) >= 0) this.hazir = true;
  }
  /** noktaya en yakın, yolu bilinen hücre (yoksa -1) */
  yakinH(x, z) {
    const ci = this.ix(x),
      cj = this.ix(z),
      { n, K, D, Y } = this,
      y = this.W.height(x, z);
    let b = -1,
      bd = 1e9;
    for (let u = 0; u <= 3; u++) {
      for (let j = Math.max(0, cj - u); j <= Math.min(n - 1, cj + u); j++)
        for (let i = Math.max(0, ci - u); i <= Math.min(n - 1, ci + u); i++) {
          const c = j * n + i;
          if (!K[c]) continue;
          const d = D[c] + Math.hypot(this.x(c) - x, this.z(c) - z) * 1.6 + Math.max(0, Math.abs(Y[c] - y) - 0.9) * 40; // iskele altındaki, iskeledeki hücreyi yakın sanmasın
          if (d < bd) {
            bd = d;
            b = c;
          }
        }
      if (b >= 0 && Math.abs(Y[b] - y) < 1) return b;
    }
    return b;
  }
  /** noktadan hedefe kalan yürüme yolu (metre); bilinmiyorsa null */
  kalan(x, z) {
    const c = this.key ? this.yakinH(x, z) : -1;
    return c < 0 ? null : this.L[c];
  }
  /** noktadan hedefe yol: [[x, z], …] (en çok uz metre). Ulaşılamıyorsa null */
  yol(x, z, uz = 1e9) {
    let c = this.yakinH(x, z);
    if (c < 0) return null;
    const P = [];
    let g = 0;
    for (let k = 0; k < 4000; k++) {
      P.push([this.x(c), this.z(c)]);
      const s = this.S[c];
      if (s === c || s < 0 || g > uz) break;
      g += Math.hypot(this.x(s) - this.x(c), this.z(s) - this.z(c));
      c = s;
    }
    return this.duz(P);
  }
  /** iki nokta arası düz yürünebilir mi: engellere gerçek uzaklık, araziye gerçek eğim */
  acik(a, b) {
    const W = this.W,
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      L = Math.hypot(dx, dz) || 1e-6,
      ux = dx / L,
      uz = dz / L;
    for (const c of W.cols) {
      if (this.gez?.has(c)) continue;
      const ex = c.x - a[0],
        ez = c.z - a[1],
        t = Math.max(0, Math.min(L, ex * ux + ez * uz)),
        r = c.r + 0.34,
        px = ex - ux * t,
        pz = ez - uz * t;
      if (px * px + pz * pz < r * r) return false;
    }
    for (const q of W.boxes) {
      const ex = a[0] - q.x,
        ez = a[1] - q.z,
        w = q.w + 0.34,
        d = q.d + 0.34;
      // kutunun kendi eksenlerinde doğru parçası
      const u = ex * q.c - ez * q.s,
        v = ex * q.s + ez * q.c,
        du = dx * q.c - dz * q.s,
        dv = dx * q.s + dz * q.c;
      let t0 = 0,
        t1 = 1;
      for (const [p, k, m] of [
        [u, du, w],
        [v, dv, d],
      ]) {
        if (Math.abs(k) < 1e-6) {
          if (Math.abs(p) >= m) t0 = 2;
          continue;
        }
        const A = (-m - p) / k,
          B = (m - p) / k;
        t0 = Math.max(t0, Math.min(A, B));
        t1 = Math.min(t1, Math.max(A, B));
      }
      if (t0 < t1) return false;
    }
    const n = Math.ceil(L / 0.13),
      k0 = this.C[this.hucre(a[0], a[1])] || this.C[this.hucre(b[0], b[1])], // zaten kapı önündeyse serbest
      k3 = !W.Z.ucurum || this.B[this.hucre(a[0], a[1])] === 3 || this.B[this.hucre(b[0], b[1])] === 3, // kenardaysa ya da uçurum yoksa serbest
      suA = Math.min(W.height(a[0], a[1]), W.height(b[0], b[1])) - 0.02;
    let y = W.height(a[0], a[1]);
    const dip = W.Z.ucurum ? suA - 0.35 : -1e9; // halka yolda iç kenardan aşağı sarkan kestirme
    for (let i = 1; i <= n; i++) {
      const x = a[0] + (dx * i) / n,
        z = a[1] + (dz * i) / n;
      const h = W.height(x, z);
      const e = this.hucre(x, z);
      if (!this.yer(e) || h < Math.min(W.suKotu(x, z) - 0.15, suA) || (this.C[e] && !k0) || (!k3 && this.B[e] === 3)) return false;
      if (h < dip || (W.Z.ucurum && h - y < (-L / n) * 1.6)) return false;
      // iskele kenarına sürtünme: bir omuz payı bırak
      if (this.B[e] === 3 && !W.Z.room && !W.Z.ucurum && i > 3 && (W.height(x - uz * 0.3, z + ux * 0.3) < h - 0.6 || W.height(x + uz * 0.3, z - ux * 0.3) < h - 0.6))
        return false;
      if (h - y > (L / n) * 1.22 && (h - y > (L / n) * 1.75 || W.Z.room || W.T.pd(x, z) > 0)) return false;
      y = h;
    }
    return true;
  }
  /** basamaklı ızgara yolunu düzleştirir */
  duz(P) {
    if (P.length < 3) return P;
    const Q = [P[0]];
    let i = 0;
    while (i < P.length - 1) {
      let j = Math.min(P.length - 1, i + 14);
      while (j > i + 1 && !this.acik(P[i], P[j])) j--;
      Q.push(P[j]);
      i = j;
    }
    return Q;
  }
}
