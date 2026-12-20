"use strict";
// =====================================================================
//  v26 — NAKIŞ MOTORU
//  Ottomonlar düz şekillerden değil, hacimli ilkellerden kurulur:
//    e: elipsoit   t: tüp zinciri (bacak, kuyruk, boyun, boynuz)
//    r: torna (dönel cisim: vazo, çan, mantar şapkası)
//    s: şişirilmiş 2B şekil (kanat, yaprak, alev, yüzgeç)
//  Her piksel için yüzey derinliği ve normali hesaplanır; aynı gruptaki
//  parçalar yumuşakça kaynaşır. Işık sol üstten gelir: bantlı piksel
//  gölgesi, titreşimli geçiş, düşen gölge, parlama, tüy/pul dokusu,
//  iç kontur ve dış kontur. Göz, ağız gibi yüz ayrıntıları en son işlenir.
// =====================================================================
const M26 = {};
(function () {
  if (typeof TS === 'undefined') return;
  const { h2r, r2hsl, hsl2h } = TS;
  const PI = Math.PI, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // ---------------- gürültü ----------------
  function hash(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 982451653)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function gurultu(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const sst = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // yumuşak hücre: bant eşiklerinde dar, pürüzsüz geçiş (piksel/dither yok)
  function bantF(v, B, w) { let f = 0; for (let i = 0; i < B.length; i++) f += sst(B[i] - w, B[i] + w, v); return f; }
  function rampRenk(R6, f, out) { f = clamp(f, 0, R6.length - 1); const i = Math.min(R6.length - 2, Math.floor(f)), t = f - i, a = R6[i], b = R6[i + 1]; out[0] = a[0] + (b[0] - a[0]) * t; out[1] = a[1] + (b[1] - a[1]) * t; out[2] = a[2] + (b[2] - a[2]) * t; return out; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .47);
  // ---------------- renk rampası: 0 en koyu .. 5 parıltı (gölge mora, ışık sarıya kayar) ----------------
  const RC = {};
  function rampa(hex) {
    if (RC[hex]) return RC[hex];
    const [h, s, l] = r2hsl(h2r(hex)), gri = s < 10;
    const yon = (hh, hedef, mx) => { if (gri) return hh; const d = ((hedef - hh + 540) % 360) - 180; return hh + clamp(d, -mx, mx); };
    const r = [hsl2h(yon(h, 258, 24), s + 6, l * .38 + 5), hsl2h(yon(h, 252, 13), s + 6, l * .64 + 4), l < 16 ? hsl2h(h, s, l + 6) : hex,
      hsl2h(yon(h, 50, 8), s + 4, l + (100 - l) * .26), hsl2h(yon(h, 52, 14), s, l + (100 - l) * .5), hsl2h(yon(h, 55, 20), s - 18, l + (100 - l) * .8)];
    return RC[hex] = r.map(h2r);
  }
  const ALEV = { kor: ['#7a1210', '#c42a14', '#f0621a', '#ffa52a', '#ffdc52', '#fff7c8'], mavi: ['#10206a', '#1a48c0', '#2a8cf0', '#5ad0ff', '#b0f0ff', '#f4feff'], mor: ['#3a0a5a', '#6a1aa8', '#a040e0', '#d080ff', '#f0c0ff', '#fff4ff'], yesil: ['#0a3a1a', '#147a2a', '#2ac040', '#7af06a', '#d0ffb0', '#f8fff0'], altin: ['#5a3008', '#9a5a10', '#d89a20', '#ffd040', '#fff090', '#fffde8'], beyaz: ['#4a5a8a', '#7a90c0', '#b0c8f0', '#dce8ff', '#f4f8ff', '#ffffff'] };
  for (const k in ALEV) ALEV[k] = ALEV[k].map(h2r);

  // ---------------- parça kurucuları ----------------
  const E = (x, y, z, rx, ry, rz, m, o) => Object.assign({ k: 'e', x, y, z, rx, ry, rz, m }, o);
  const T = (p, m, o) => Object.assign({ k: 't', p, m }, o);
  const R = (x, y, z, h, prof, m, o) => Object.assign({ k: 'r', x, y, z, h, prof, m }, o);
  const S = (pts, z, d, m, o) => Object.assign({ k: 's', pts, z, d, m }, o);
  M26.E = E; M26.T = T; M26.R = R; M26.S = S;

  // catmull-rom: tüp noktalarını yumuşat
  function yumusat(p, n) {
    if (p.length < 3) return p;
    const out = [], P = i => p[clamp(i, 0, p.length - 1)];
    for (let i = 0; i < p.length - 1; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push(b.map((_, j) => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3))); }
    }
    out.push(p[p.length - 1]); return out;
  }
  function sinir(q) {
    if (q.k === 'e') { const m = Math.max(q.rx, q.ry) * (1 + (q.tuy || 0)); return [q.x - m, q.y - m, q.x + m, q.y + m]; }
    if (q.k === 't') { let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, y, , r] of q.p) { const rr = r * (1 + (q.tuy || 0)); a = [Math.min(a[0], x - rr), Math.min(a[1], y - rr), Math.max(a[2], x + rr), Math.max(a[3], y + rr)]; } return a; }
    if (q.k === 'r') { const m = Math.max(...q.prof.map(p => p[1])); return [q.x - m, q.y, q.x + m, q.y + q.h]; }
    let a = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < q.pts.length; i += 2) a = [Math.min(a[0], q.pts[i]), Math.min(a[1], q.pts[i + 1]), Math.max(a[2], q.pts[i]), Math.max(a[3], q.pts[i + 1])]; return a;
  }
  // tüy püskülü: uçları sivri üçgen dalga
  const puskul = (f) => { const x = f - Math.floor(f); return Math.pow(1 - Math.abs(x * 2 - 1), 1.6); };

  // ---------------- yol (2B şekil) ----------------
  function yolKur(g, pts, egri, k, ox, oy) {
    const n = pts.length / 2, P = i => [pts[((i % n) + n) % n * 2] * k + ox, pts[((i % n) + n) % n * 2 + 1] * k + oy];
    g.beginPath();
    if (!egri) { for (let i = 0; i < n; i++) { const [x, y] = P(i); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); return; }
    const [x0, y0] = P(0); g.moveTo(x0, y0);
    for (let i = 0; i < n; i++) { const [ax, ay] = P(i - 1), [bx, by] = P(i), [cx, cy] = P(i + 1), [dx, dy] = P(i + 2); g.bezierCurveTo(bx + (cx - ax) / 6, by + (cy - ay) / 6, cx - (dx - bx) / 6, cy - (dy - by) / 6, cx, cy); }
    g.closePath();
  }

  // =====================================================================
  //  ÇİZİM
  // =====================================================================
  // model: { parca:[], mat:{}, yuz:{goz:[],agiz,burun,yanak}, cizgi:[], hedef(0..1), ucar, tohum }
  function ciz(model, Sz, arka) {
    const W = Sz, H = Sz, N = W * H, P = model.parca.filter(Boolean);
    // sığdır
    let b = [1e9, 1e9, -1e9, -1e9];
    for (const q of P) { if (q.sigma) continue; const s = sinir(q); b = [Math.min(b[0], s[0]), Math.min(b[1], s[1]), Math.max(b[2], s[2]), Math.max(b[3], s[3])]; }
    const bw = b[2] - b[0], bh = b[3] - b[1], hedef = model.hedef || .8;
    const k = Math.min(H * hedef / bh, W * .95 / bw, H * .95 / bh);
    const zemin = model.ucar ? H * .5 + bh * k / 2 : H * .975;
    const ox = W / 2 - (b[0] + b[2]) / 2 * k, oy = zemin - b[3] * k;
    const lx = arka ? .55 : -.55, L = [lx, -.62, .76], Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
    const Hh = [L[0], L[1], L[2] + 1], Hn = Math.hypot(...Hh); Hh[0] /= Hn; Hh[1] /= Hn; Hh[2] /= Hn;
    // tamponlar
    const Z = new Float32Array(N).fill(-1e9), NX = new Float32Array(N), NY = new Float32Array(N), NZ = new Float32Array(N), U = new Float32Array(N), V = new Float32Array(N);
    const ID = new Int16Array(N).fill(-1), PR = [];
    // parçaları piksel uzayına çevir
    P.forEach((q, i) => {
      const p = { q, i, g: q.g || null, m: q.m, tuy: q.tuy || 0, tn: q.tn || 9, faz: q.faz || 0, uzak: q.uzak || 0, kose: q.kose || 0, us: q.us || 0 };
      if (q.k === 'e') { Object.assign(p, { cx: q.x * k + ox, cy: q.y * k + oy, cz: (q.z || 0) * k, rx: q.rx * k, ry: q.ry * k, rz: (q.rz ?? Math.min(q.rx, q.ry)) * k, ca: Math.cos(q.a || 0), sa: Math.sin(q.a || 0) }); }
      else if (q.k === 't') { const pp = yumusat(q.p, q.n || 5).map(([x, y, z, r]) => [x * k + ox, y * k + oy, (z || 0) * k, Math.max(.35, r * k)]); p.pp = pp; let L0 = 0; p.uz = [0]; for (let j = 1; j < pp.length; j++) { L0 += Math.hypot(pp[j][0] - pp[j - 1][0], pp[j][1] - pp[j - 1][1]); p.uz.push(L0); } p.L = L0 || 1; }
      else if (q.k === 'r') { Object.assign(p, { cx: q.x * k + ox, cy: q.y * k + oy, cz: (q.z || 0) * k, h: q.h * k, prof: q.prof.map(([t, r]) => [t, r * k]), d: q.d ?? 1 }); }
      else { // şekil: maske + bulanık yükseklik
        const c = tuval(W, H), g = c.getContext('2d', { willReadFrequently: true });
        yolKur(g, q.pts, q.egri !== false, k, ox, oy); g.fillStyle = '#000'; g.fill();
        const md = g.getImageData(0, 0, W, H).data;
        const c2 = tuval(W, H), g2 = c2.getContext('2d', { willReadFrequently: true }); g2.filter = `blur(${Math.max(1, (q.yum ?? 1.6) * k)}px)`; g2.drawImage(c, 0, 0);
        const hd = g2.getImageData(0, 0, W, H).data, A = new Uint8Array(N), HB = new Float32Array(N);
        for (let j = 0; j < N; j++) { A[j] = md[j * 4 + 3]; HB[j] = hd[j * 4 + 3] / 255; }
        const s = sinir(q); Object.assign(p, { A, HB, cz: (q.z || 0) * k, d: (q.d ?? 2) * k, bx0: s[0] * k + ox, by0: s[1] * k + oy, bw: (s[2] - s[0]) * k || 1, bh: (s[3] - s[1]) * k || 1 });
      }
      const s = sinir(q); p.x0 = Math.max(0, Math.floor(s[0] * k + ox) - 2); p.y0 = Math.max(0, Math.floor(s[1] * k + oy) - 2); p.x1 = Math.min(W - 1, Math.ceil(s[2] * k + ox) + 2); p.y1 = Math.min(H - 1, Math.ceil(s[3] * k + oy) + 2);
      PR.push(p);
    });
    const kb = 1.4 * k; // kaynaşma yumuşaklığı
    const hit = { z: 0, nx: 0, ny: 0, nz: 1, u: 0, v: 0 }, TC = [];
    function vur(p, x, y) {
      if (p.q.k === 'e') {
        const dx = x - p.cx, dy = y - p.cy, u = dx * p.ca + dy * p.sa, v = -dx * p.sa + dy * p.ca;
        if (p.us) { // yuvarlatılmış kutu (süperelips)
          const n = p.us, au = Math.abs(u) / p.rx, av = Math.abs(v) / p.ry, q = au ** n + av ** n; if (q >= 1) return false;
          const zf = Math.pow(1 - q, 1 / n), zl = p.rz * zf;
          let nu = Math.sign(u) * au ** (n - 1) / p.rx, nv = Math.sign(v) * av ** (n - 1) / p.ry, nz = zf ** (n - 1) / p.rz; const nn = Math.hypot(nu, nv, nz) || 1; nu /= nn; nv /= nn; nz /= nn;
          hit.z = p.cz + zl; hit.nx = nu * p.ca - nv * p.sa; hit.ny = nu * p.sa + nv * p.ca; hit.nz = nz; hit.u = u / p.rx; hit.v = v / p.ry; return true;
        }
        let q = (u / p.rx) ** 2 + (v / p.ry) ** 2;
        if (p.tuy) { const th = Math.atan2(v / p.ry, u / p.rx), lim = 1 + p.tuy * puskul(th / (2 * PI) * p.tn + p.faz); q /= lim * lim; }
        if (q >= 1) return false;
        const zl = p.rz * Math.sqrt(1 - q);
        let nu = u / (p.rx * p.rx), nv = v / (p.ry * p.ry), nz = zl / (p.rz * p.rz); const nn = Math.hypot(nu, nv, nz) || 1; nu /= nn; nv /= nn; nz /= nn;
        hit.z = p.cz + zl; hit.nx = nu * p.ca - nv * p.sa; hit.ny = nu * p.sa + nv * p.ca; hit.nz = nz; hit.u = u / p.rx; hit.v = v / p.ry; return true;
      }
      if (p.q.k === 't') {
        const pp = p.pp; let bz = -1e9, n = 0; const C = TC;
        for (let j = 0; j < pp.length - 1; j++) {
          const A = pp[j], B = pp[j + 1], ex = B[0] - A[0], ey = B[1] - A[1], l2 = ex * ex + ey * ey || 1e-6;
          let t = ((x - A[0]) * ex + (y - A[1]) * ey) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
          const cx = A[0] + ex * t, cy = A[1] + ey * t, dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
          let r = A[3] + (B[3] - A[3]) * t;
          const side = ex * dy - ey * dx, us = p.uz[j] + (p.uz[j + 1] - p.uz[j]) * t;
          if (p.tuy) r *= 1 + p.tuy * puskul(us / p.L * p.tn + (side > 0 ? 0 : .5) + p.faz);
          if (d >= r) continue;
          const zl = Math.sqrt(r * r - d * d), z = A[2] + (B[2] - A[2]) * t + zl;
          C[n++] = [z, d / r, dx / r, dy / r, zl / r, us / p.L, side > 0 ? d / r : -d / r, r];
          if (z > bz) bz = z;
        }
        if (!n) return false;
        let sec = null;
        for (let i = 0; i < n; i++) { const c = C[i]; if (c[0] > bz - c[7] * .6 && (!sec || c[1] < sec[1])) sec = c; }
        hit.z = sec[0]; hit.nx = sec[2]; hit.ny = sec[3]; hit.nz = sec[4]; hit.u = sec[5]; hit.v = sec[6]; return true;
      }
      if (p.q.k === 'r') {
        const dy = y - p.cy, t = dy / p.h; if (t < 0 || t > 1) return false;
        const pr = p.prof; let j = 0; while (j < pr.length - 2 && pr[j + 1][0] < t) j++;
        const a = pr[j], c = pr[j + 1], f = clamp((t - a[0]) / ((c[0] - a[0]) || 1), 0, 1), r = a[1] + (c[1] - a[1]) * f;
        const dx = x - p.cx; if (Math.abs(dx) >= r || r <= 0) return false;
        const zl = Math.sqrt(r * r - dx * dx) * p.d, dr = (c[1] - a[1]) / (((c[0] - a[0]) || 1) * p.h);
        let nx = dx, ny = -r * dr, nz = zl / p.d; const nn = Math.hypot(nx, ny, nz) || 1;
        hit.z = p.cz + zl; hit.nx = nx / nn; hit.ny = ny / nn; hit.nz = nz / nn; hit.u = dx / r; hit.v = t; return true;
      }
      const j = Math.round(y) * W + Math.round(x); if (!(p.A[j] >= 128)) return false;
      const hb = p.HB[j], hx = (p.HB[j + 1] || 0) - (p.HB[j - 1] || 0), hy = (p.HB[j + W] || 0) - (p.HB[j - W] || 0);
      let nx = -hx * .5 * p.d, ny = -hy * .5 * p.d, nz = 1; const nn = Math.hypot(nx, ny, nz);
      hit.z = p.cz + hb * p.d; hit.nx = nx / nn; hit.ny = ny / nn; hit.nz = nz / nn; hit.u = (x - p.bx0) / p.bw; hit.v = (y - p.by0) / p.bh; hit.h = hb; return true;
    }
    const HBUF = new Float32Array(N);
    for (const p of PR) {
      for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) {
        hit.h = 0; if (!vur(p, x, y)) continue;
        const j = y * W + x, o = ID[j];
        if (o >= 0 && p.g && PR[o].g === p.g) { // yumuşak kaynaşma
          const z1 = Z[j], hh = clamp(.5 + .5 * (hit.z - z1) / kb, 0, 1);
          Z[j] = z1 * (1 - hh) + hit.z * hh + kb * hh * (1 - hh);
          let nx = NX[j] * (1 - hh) + hit.nx * hh, ny = NY[j] * (1 - hh) + hit.ny * hh, nz = NZ[j] * (1 - hh) + hit.nz * hh; const nn = Math.hypot(nx, ny, nz) || 1;
          NX[j] = nx / nn; NY[j] = ny / nn; NZ[j] = nz / nn;
          if (hh > .5) { ID[j] = p.i; U[j] = hit.u; V[j] = hit.v; HBUF[j] = hit.h; }
        } else if (hit.z > Z[j]) { Z[j] = hit.z; NX[j] = hit.nx; NY[j] = hit.ny; NZ[j] = hit.nz; U[j] = hit.u; V[j] = hit.v; ID[j] = p.i; HBUF[j] = hit.h; }
      }
    }
    // ---------------- boyama ----------------
    const c = tuval(W, H), g = c.getContext('2d', { willReadFrequently: true }), im = g.createImageData(W, H), d = im.data;
    const MAT = model.mat, seed = model.tohum || 1, mk = 1 / k; // model birimi / piksel
    const BAND = [.17, .37, .62, .84], IBAND = [.2, .42, .62, .82], CC = [0, 0, 0], rs = W / 128;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const j = y * W + x, id = ID[j]; if (id < 0) continue;
      const p = PR[id], m = MAT[p.m] || MAT.ana, nx = NX[j], ny = NY[j], nz = NZ[j], mx = (x - ox) * mk, my = (y - oy) * mk;
      let renk = m.c, ramp;
      // desen: yumuşak kenarlı katmanlar (ağırlıklar 0..1)
      const isT = p.q.k === 't', aE = m.altEsik ?? .12, wa = m.alt ? sst(aE - .07, aE + .07, ny) : 0;
      const wu = m.uc && isT ? sst((m.ucEsik ?? .78) - .025, (m.ucEsik ?? .78) + .025, U[j]) : 0;
      let wd = 0; const ds = m.desen;
      if (ds && wa < 1) {
        const ee = mk * .9;
        if (ds === 'serit') { const dw = m.dw || 3.2, sv = Math.sin(PI * (mx * .9 + my * .35) / dw), es = PI * ee / dw; wd = sst(es, -es, sv); }
        else if (ds === 'kaplan') { const sv = Math.sin((mx + (gurultu(mx * .15, my * .4, seed) - .5) * 9) * (m.df || .55)); wd = sst(.55, .7, sv) * sst(.32, .2, ny); }
        else if (ds === 'benek') { const cs = m.dw || 4.5, cx = Math.floor(mx / cs), cy = Math.floor(my / cs), hx = (hash(cx, cy, seed) * .6 + .2) * cs, hy = (hash(cy, cx, seed + 3) * .6 + .2) * cs, rr = cs * (.18 + hash(cx, cy, seed + 7) * .14); if (hash(cx, cy, seed + 9) < (m.dy ?? .55)) wd = sst(rr + ee * .6, rr - ee * .6, Math.hypot(mx - cx * cs - hx, my - cy * cs - hy)); }
        else if (ds === 'halka') { const val = isT ? U[j] * (m.dn || 6) : my / (m.dw || 4), f = ((val - .19) % 1 + 1) % 1, dd = Math.abs(f > .5 ? f - 1 : f), eh = isT ? .05 : ee / (m.dw || 4); wd = sst(.19 + eh, .19 - eh, dd); }
        else if (ds === 'yildiz') { if (hash(Math.floor(mx * 1.3), Math.floor(my * 1.3), seed) < .035) { const fx = (mx * 1.3) % 1 - .5, fy = (my * 1.3) % 1 - .5; wd = sst(.5, .2, Math.hypot(fx, fy)); } }
        else if (ds === 'damar') wd = sst(.062, .035, Math.abs(gurultu(mx * .35, my * .35, seed) - .5));
        else if (ds === 'cini') { const cs = m.dw || 5, ux = ((mx / cs) % 1 + 1) % 1 - .5, uy = ((my / cs) % 1 + 1) % 1 - .5, rr = Math.hypot(ux, uy), e2 = ee / cs; wd = Math.max(sst(.16 + e2, .16 - e2, rr), sst(.06 + e2, .06 - e2, Math.abs(rr - .38))); }
        else if (ds === 'uc' && isT) wd = sst(.67, .73, U[j]);
        else if (ds === 'tepe') wd = sst(-.3, -.4, ny);
        else if (ds === 'yan') wd = sst(-.16, -.24, U[j]);
        wd *= 1 - wa;
      }
      if (wd > .5) renk = m.dc || '#fff8d0'; if (wu > .5) renk = m.uc; if (wa > .5) renk = m.alt;
      if (m.isik) { // ışıyan malzeme (alev, enerji): çekirdekten dışa renk
        const R6 = ALEV[m.isik] || ALEV.kor, core = p.q.k === 's' ? HBUF[j] : nz;
        const v = core * 1.05 + (gurultu(mx * .4, my * .4 - (seed % 7), seed) - .5) * .22;
        const cc = rampRenk(R6, 1 + bantF(v, IBAND, .09), CC);
        const q = j * 4; d[q] = cc[0]; d[q + 1] = cc[1]; d[q + 2] = cc[2]; d[q + 3] = m.alfa || 255; continue;
      }
      ramp = rampa(renk);
      let nxx = nx, nyy = ny, nzz = nz;
      if (m.kose || p.kose) { // köşeli yüzeyler (kaya, kristal, zırh)
        const a = Math.atan2(ny, nx), st = PI / 3, aa = Math.round(a / st) * st, t = Math.hypot(nx, ny), tt = t > .75 ? .9 : t > .3 ? .55 : 0;
        nxx = Math.cos(aa) * tt; nyy = Math.sin(aa) * tt; nzz = Math.sqrt(Math.max(0, 1 - tt * tt));
      }
      const dif = Math.max(0, nxx * L[0] + nyy * L[1] + nzz * L[2]);
      let v = .05 + .84 * dif;
      // yansıyan alt ışık (karın altını tamamen karartmaz)
      if (nyy > .55) v += .06;
      // düşen gölge: ışık yönündeki daha yüksek yüzey
      { let gl = 0; // yumuşak düşen gölge: birkaç örnek, kısmi kararma
        for (const st of [1.6, 2.8, 4.2, 5.6]) {
          const sx = Math.round(x + L[0] * st * rs), sy = Math.round(y + L[1] * st * rs);
          if (sx >= 0 && sy >= 0 && sx < W && sy < H) { const jj = sy * W + sx; if (ID[jj] >= 0 && ID[jj] !== id && !(p.g && PR[ID[jj]].g === p.g) && Z[jj] > Z[j] + 2.2 * k / 4) gl++; }
        }
        if (gl) v *= 1 - .38 * Math.min(1, gl / 2.5); }
      if (p.uzak) v *= .74;
      // doku
      if (m.tuy) { const fa = Math.atan2(ny, nx) * .9; v += (gurultu(mx * 1.3 + Math.cos(fa) * my * .5, my * 1.3 + Math.sin(fa) * mx * .5, seed) - .5) * .13 * m.tuy; }
      if (m.doku === 'pul') { const s = m.pw || 2.4, cy = Math.floor(my / (s * .7)), ux = mx / s + (cy % 2) * .5, fx = ux - Math.floor(ux) - .5, fy = my / (s * .7) - cy; v -= .2 * (1 - sst(.05, .12, Math.abs(Math.hypot(fx, fy - .1) - .5))); }
      if (m.doku === 'tas') v += (gurultu(mx * .9, my * .9, seed + 5) - .5) * .28;
      if (m.doku === 'kumas') v += Math.sin(mx * 3.8) * Math.sin(my * 3.8) * .04;
      if (m.doku === 'yaprak' && p.q.k === 's') { const cx = .5, dvx = Math.abs(U[j] - cx - (V[j] - .5) * .1); if (dvx < .03) v += .22; else if (Math.abs(((V[j] * 6 + Math.abs(U[j] - cx) * 4) % 1)) < .1) v -= .12; }
      let bf = bantF(v, BAND, .055);
      // parlama
      if (m.parla) { const sp = Math.pow(Math.max(0, nxx * Hh[0] + nyy * Hh[1] + nzz * Hh[2]), m.parlaUs || 26) * m.parla; bf += sst(.12, .6, sp) * (5 - bf); }
      // kenar ışığı (arka ışık): ışığın tersindeki ince kenar
      if (m.kenar !== 0) { const ki = sst(.4, .1, nzz) * sst(.35, .7, nxx * -L[0] + nyy * -L[1]); if (ki > 0 && bf < 2.6) bf += (2.6 - bf) * ki * .85; }
      let cc = rampRenk(rampa(m.c), bf, CC); const q = j * 4; let r0 = cc[0], g0 = cc[1], b0 = cc[2];
      const kat = (col, w) => { if (w <= 0 || !col) return; const c2 = rampRenk(rampa(col), bf, CC); r0 += (c2[0] - r0) * w; g0 += (c2[1] - g0) * w; b0 += (c2[2] - b0) * w; };
      kat(m.dc || '#fff8d0', wd); kat(m.uc, wu); kat(m.alt, wa);
      d[q] = r0; d[q + 1] = g0; d[q + 2] = b0; d[q + 3] = m.alfa || 255;
    }
    // ---------------- kenar yumuşatma: siluet kenarında alt-örnekleme ile kaplama ----------------
    { const SS = 4, ins = j => ID[j] >= 0;
      const kap = (x, y) => { let n = 0; for (let a = 0; a < SS; a++) for (let b = 0; b < SS; b++) { const sx = x + (a + .5) / SS - .5, sy = y + (b + .5) / SS - .5; for (const p of PR) { if (sx < p.x0 || sx > p.x1 || sy < p.y0 || sy > p.y1) continue; if (vur(p, sx, sy)) { n++; break; } } } return n / (SS * SS); };
      const DIS = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const j = y * W + x, i0 = ins(j);
        if (i0 === ins(j - 1) && i0 === ins(j + 1) && i0 === ins(j - W) && i0 === ins(j + W)) continue;
        const cv = kap(x, y), q = j * 4;
        if (i0) d[q + 3] = d[q + 3] * Math.max(.25, cv);
        else if (cv > 0) DIS.push(j, cv);
      }
      for (let i = 0; i < DIS.length; i += 2) { const j = DIS[i], q = j * 4; let src = -1;
        for (const jj of [j - 1, j + 1, j - W, j + W, j - W - 1, j - W + 1, j + W - 1, j + W + 1]) if (ins(jj)) { src = jj; break; }
        if (src < 0) continue; const qs = src * 4; d[q] = d[qs]; d[q + 1] = d[qs + 1]; d[q + 2] = d[qs + 2]; d[q + 3] = (MAT[PR[ID[src]].m] || MAT.ana).alfa || 255; d[q + 3] *= DIS[i + 1]; }
    }
    g.putImageData(im, 0, 0);
    // ---------------- ayrıntı çizgileri (parçaya kırpılmış) ----------------
    if (model.cizgi && model.cizgi.length) {
      const d2 = g.getImageData(0, 0, W, H);
      for (const cz of model.cizgi) {
        if (arka && cz.yuz) continue;
        const pid = P.indexOf(cz.p), cc = tuval(W, H), cg = cc.getContext('2d', { willReadFrequently: true });
        cg.strokeStyle = '#000'; cg.lineWidth = Math.max(1.2, (cz.lw || .5) * k * .85); cg.lineCap = 'round'; cg.lineJoin = 'round';
        for (const yol of cz.yollar) { cg.beginPath(); for (let i = 0; i < yol.length; i += 2) { const X = yol[i] * k + ox, Y = yol[i + 1] * k + oy; i ? cg.lineTo(X, Y) : cg.moveTo(X, Y); } cg.stroke(); }
        const md = cg.getImageData(0, 0, W, H).data, col = cz.renk ? h2r(cz.renk) : null;
        for (let j = 0; j < N; j++) {
          const a = md[j * 4 + 3] / 255; if (a < .04 || (pid >= 0 && ID[j] !== pid) || ID[j] < 0) continue;
          const q = j * 4, D2 = d2.data;
          if (col) { D2[q] += (col[0] - D2[q]) * a; D2[q + 1] += (col[1] - D2[q + 1]) * a; D2[q + 2] += (col[2] - D2[q + 2]) * a; }
          else { const f = 1 + ((cz.acik ? 1.28 : .62) - 1) * a, fb = 1 + ((cz.acik ? 1.28 : .67) - 1) * a; D2[q] = Math.min(255, D2[q] * f); D2[q + 1] = Math.min(255, D2[q + 1] * f); D2[q + 2] = Math.min(255, D2[q + 2] * fb); }
        }
      }
      g.putImageData(d2, 0, 0);
    }
    // ---------------- kontur ----------------
    const im2 = g.getImageData(0, 0, W, H), e = im2.data, kk = new Uint8ClampedArray(e);
    const KON = h2r(model.kontur || '#1a0e22');
    // iç kontur: farklı parçalar arasında, geride kalan parçanın kenarına (yumuşak, çözünürlüğe göre kalınlık)
    const ICR = Math.max(1, Math.round(rs * .9));
    for (let y = ICR; y < H - ICR; y++) for (let x = ICR; x < W - ICR; x++) {
      const j = y * W + x, id = ID[j]; if (id < 0) continue;
      const p = PR[id]; if ((MAT[p.m] || {}).isik) continue;
      let w = 0;
      for (let r = 1; r <= ICR && !w; r++) for (const jj of [j - r, j + r, j - W * r, j + W * r]) {
        const o = ID[jj]; if (o < 0 || o === id) continue;
        if (p.g && PR[o].g === p.g) continue;
        if (Z[jj] > Z[j] + 1.1 * k / 4) { w = r === 1 ? 1 : (ICR - r + 1) / ICR * .7; break; }
      }
      if (w) { const q = j * 4, f = 1 - .55 * w, t = .3 * w; e[q] = kk[q] * f + KON[0] * t; e[q + 1] = kk[q + 1] * f + KON[1] * t; e[q + 2] = kk[q + 2] * (f + .05 * w) + KON[2] * t; }
    }
    // kenar yumuşatma (FXAA benzeri): yalnız karşıtlığı yüksek piksellerde küçük bulanıklık
    { const src = new Uint8ClampedArray(e), lum = q => src[q] * .3 + src[q + 1] * .59 + src[q + 2] * .11;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const j = y * W + x; if (ID[j] < 0) continue; const q = j * 4, l0 = lum(q); let mx = 0;
        for (const jj of [j - 1, j + 1, j - W, j + W]) if (ID[jj] >= 0) { const dl = Math.abs(lum(jj * 4) - l0); if (dl > mx) mx = dl; }
        if (mx < 26) continue;
        let r = src[q] * 4, gg = src[q + 1] * 4, bb = src[q + 2] * 4, n = 4;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const jj = j + dy * W + dx; if (ID[jj] < 0) continue; const w = dx && dy ? 1 : 2, qq = jj * 4; r += src[qq] * w; gg += src[qq + 1] * w; bb += src[qq + 2] * w; n += w; }
        const t = Math.min(1, (mx - 26) / 40) * .85 + .15; e[q] = src[q] + (r / n - src[q]) * t; e[q + 1] = src[q + 1] + (gg / n - src[q + 1]) * t; e[q + 2] = src[q + 2] + (bb / n - src[q + 2]) * t;
      } }
    g.putImageData(im2, 0, 0);
    // ---------------- yüz ----------------
    if (!arka && model.yuz) yuzCiz(g, model.yuz, k, ox, oy, model);
    // dış kontur: siluetin pürüzsüz genişletilmesi (gölge yanında biraz daha kalın)
    const sil = tuval(W, H), sg = sil.getContext('2d');
    sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = model.kontur || '#1a0e22'; sg.fillRect(0, 0, W, H);
    const out = tuval(W, H), og = out.getContext('2d'), OR = Math.max(1, 1.05 * rs), bx = -L[0] * OR * .35, by = OR * .3;
    og.imageSmoothingEnabled = true;
    for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; og.drawImage(sil, Math.cos(a) * OR + bx, Math.sin(a) * OR + by); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; og.drawImage(sil, Math.cos(a) * OR * .55 + bx * .5, Math.sin(a) * OR * .55 + by * .5); }
    og.drawImage(c, 0, 0);
    const cF = out;
    if (arka) { const c2 = tuval(W, H), g2 = c2.getContext('2d'); g2.translate(W, 0); g2.scale(-1, 1); g2.drawImage(cF, 0, 0); return c2; }
    return cF;
  }

  // ---------------- yüz ayrıntıları ----------------
  function yuzCiz(g, Y, k, ox, oy, model) {
    const X = v => v * k + ox, Yy = v => v * k + oy;
    g.save();
    for (const y of (Y.yanak || [])) { g.fillStyle = y.renk || 'rgba(255,110,140,.55)'; g.beginPath(); g.ellipse(X(y.x), Yy(y.y), y.r * k, y.r * k * .6, 0, 0, 7); g.fill(); }
    for (const gz of (Y.goz || [])) goz(g, X(gz.x), Yy(gz.y), Math.max(2.2, gz.s * k), gz);
    if (Y.burun) { const b = Y.burun; g.fillStyle = b.renk || '#22141e'; g.beginPath(); g.ellipse(X(b.x), Yy(b.y), Math.max(1.2, b.r * k), Math.max(1, b.r * k * .75), 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(X(b.x) - b.r * k * .3, Yy(b.y) - b.r * k * .35, Math.max(.6, b.r * k * .28), Math.max(.5, b.r * k * .18), 0, 0, 7); g.fill(); }
    if (Y.agiz) agiz(g, X(Y.agiz.x), Yy(Y.agiz.y), Math.max(3, Y.agiz.w * k), Y.agiz);
    g.restore();
  }
  function goz(g, x, y, s, o) {
    const tip = o.tip || 'iri', kon = '#160a1c', iris = o.renk || '#3a8af0', [ih, is, il] = r2hsl(h2r(iris));
    const rx = s * (tip === 'keskin' ? .95 : tip === 'badem' ? .78 : .74) * (o.uzak ? .62 : 1), ry = s * (tip === 'keskin' ? .62 : 1);
    const ti = (o.yon || -1) * (tip === 'keskin' ? -.18 : 0);
    if (tip === 'boncuk') { g.fillStyle = kon; g.beginPath(); g.ellipse(x, y, s * .5, s * .62, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - s * .05, y - s * .25, Math.max(.6, s * .15), 0, 7); g.fill(); return; }
    if (tip === 'isik') { g.fillStyle = hsl2h(ih, is, Math.min(92, il + 25)); g.beginPath(); g.ellipse(x, y, rx, ry, ti, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - rx * .1, y - ry * .2, rx * .5, ry * .45, 0, 0, 7); g.fill(); return; }
    g.fillStyle = kon; g.beginPath(); g.ellipse(x, y, rx + .4 + s * .1, ry + .4 + s * .1, ti, 0, 7); g.fill();
    g.fillStyle = '#fbf8ff'; g.beginPath(); g.ellipse(x, y, rx, ry, ti, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, ti, 0, 7); g.clip();
    const ix = x + (o.yon || -1) * rx * .18, ir = Math.min(rx, ry) * (tip === 'iri' ? 1.0 : .86);
    const gr = g.createLinearGradient(0, y - ir, 0, y + ir); gr.addColorStop(0, hsl2h(ih, is, il * .45)); gr.addColorStop(.45, iris); gr.addColorStop(1, hsl2h(ih - 10, is, Math.min(90, il + 28)));
    g.fillStyle = gr; g.beginPath(); g.ellipse(ix, y + ry * .06, ir * (o.uzak ? .8 : 1), ir * 1.08, 0, 0, 7); g.fill();
    g.fillStyle = kon; g.beginPath();
    if (tip === 'yarik') g.ellipse(ix, y, ir * .2, ir * .9, 0, 0, 7); else g.ellipse(ix, y + ry * .06, ir * .48 * (o.uzak ? .8 : 1), ir * .55, 0, 0, 7);
    g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ix - (o.yon || -1) * ir * .32, y - ry * .38, Math.max(.9, ir * .34), Math.max(.9, ir * .3), 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(ix + (o.yon || -1) * ir * .3, y + ry * .42, Math.max(.6, ir * .15), Math.max(.6, ir * .15), 0, 0, 7); g.fill();
    // üst kapak gölgesi
    { const lg = g.createLinearGradient(0, y - ry, 0, y - ry * .2); lg.addColorStop(0, 'rgba(22,10,28,.5)'); lg.addColorStop(1, 'rgba(22,10,28,0)'); g.fillStyle = lg; g.fillRect(x - rx - 1, y - ry - 1, rx * 2 + 2, ry * .9); }
    g.restore();
    if (tip === 'keskin' || o.kizgin) { // sivrilen, hafif kavisli kaş
      const yy = o.yon || -1, x0 = x - yy * rx * 1.05, y0 = y - ry * (1.45 + (o.kizgin ? .15 : 0)), x1 = x + yy * rx * 1.05, y1 = y - ry * (1.0 - (o.kizgin ? .3 : 0)), t = Math.max(.8, s * .2);
      g.fillStyle = kon; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, y0 - ry * .25, x1, y1 - t * .5); g.lineTo(x1, y1 + t * .6); g.quadraticCurveTo((x0 + x1) / 2, y0 + t * .2, x0, y0 + t * .25); g.closePath(); g.fill(); }
    else if (o.kirpik) { g.strokeStyle = kon; g.lineWidth = Math.max(1, s * .18); g.beginPath(); g.moveTo(x - (o.yon || -1) * rx * .9, y - ry * .9); g.lineTo(x - (o.yon || -1) * rx * 1.5, y - ry * 1.35); g.stroke(); }
  }
  function agiz(g, x, y, w, o) {
    const kon = '#2a1220', tip = o.tip || 'gulum', yon = o.yon || -1;
    g.strokeStyle = kon; g.lineWidth = Math.max(1, Math.min(2, w * .12)); g.lineCap = 'round';
    if (tip === 'gulum') { g.beginPath(); g.moveTo(x - w * .5, y - w * .1); g.quadraticCurveTo(x, y + w * .45, x + w * .5, y - w * .1); g.stroke(); }
    else if (tip === 'kedi') { g.beginPath(); g.moveTo(x - w * .5, y); g.quadraticCurveTo(x - w * .25, y + w * .35, x, y); g.quadraticCurveTo(x + w * .25, y + w * .35, x + w * .5, y); g.stroke(); }
    else if (tip === 'acik' || tip === 'dis') {
      g.fillStyle = '#5a1428'; g.beginPath(); g.moveTo(x - w * .5, y - w * .05); g.quadraticCurveTo(x, y + w * .9, x + w * .5, y - w * .05); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(x, y + w * .35, w * .22, w * .12, 0, 0, 7); g.fill();
      if (tip === 'dis') { g.fillStyle = '#ffffff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * w * .32, y); g.lineTo(x + s * w * .2, y + w * .32); g.lineTo(x + s * w * .1, y); g.fill(); } }
    } else if (tip === 'ciddi') { g.beginPath(); g.moveTo(x - w * .5, y); g.lineTo(x + w * .5, y + w * .08); g.stroke(); }
    else if (tip === 'gaga') { /* gaga ayrı parça */ }
    if (o.dis1) { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x + yon * w * .25, y - w * .05); g.lineTo(x + yon * w * .1, y + w * .45); g.lineTo(x, y - w * .05); g.fill(); }
  }
  M26.ciz = ciz; M26.rampa = rampa; M26.gurultu = gurultu; M26.hash = hash;
})();
