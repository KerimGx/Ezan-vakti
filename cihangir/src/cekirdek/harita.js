// Prosedürel krallık haritası: 6 dış bölge, 3 iç bölge, merkez; dağ setleri ve geçitler; ızgara üzerinde A*.
import { KUTSAL } from './veri.js';
export const BOY = 600, MRK = 300, GN = 300, HUC = 2; // yükseklik ızgarası 301x301
export const EN = 150, EH = 4; // engel ızgarası
export const SU = -.45;
export const rasgele = t => { let a = t >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
const D2 = Math.PI / 180, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function gurultu(tohum) {
  const r = rasgele(tohum), p = new Uint8Array(512), g = new Float32Array(256); for (let i = 0; i < 256; i++) { p[i] = i; g[i] = r(); } for (let i = 255; i > 0; i--) { const j = r() * (i + 1) | 0; [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 256; i++) p[i + 256] = p[i];
  const n = (x, z) => { const X = Math.floor(x), Z = Math.floor(z), u = x - X, v = z - Z, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (i, j) => g[p[(i & 255) + p[j & 255]]]; return (h(X, Z) * (1 - a) + h(X + 1, Z) * a) * (1 - b) + (h(X, Z + 1) * (1 - a) + h(X + 1, Z + 1) * a) * b; };
  n.f = (x, z, o = 4) => { let s = 0, k = .5, t = 0; for (let i = 0; i < o; i++) { s += n(x, z) * k; t += k; x = x * 2.03 + 17.1; z = z * 2.03 + 9.7; k *= .5; } return s / t; }; return n;
}
export const kutup = (aci, r) => [MRK + Math.cos(aci * D2) * r, MRK + Math.sin(aci * D2) * r];

export class Harita {
  constructor(tohum = 1453) {
    this.tohum = tohum; this.g = gurultu(tohum); this.gecitler = [];
    const G = (ad, aci, r, sv, radyal) => { const [x, z] = kutup(aci, r); this.gecitler.push({ ad, x, z, sv, a: aci, radyal }); }; // radyal: halka geçidi, geçiş yönü yarıçap boyunca
    ['Sefa', 'Hazan', 'Kum', 'Ayaz', 'Bozkır', 'Servi'].forEach((ad, k) => G(ad + ' Geçidi', k * 60, 217, 1, false));
    ['Yayla', 'Yaprak', 'Akrep', 'Buzul', 'Kurt', 'Liman'].forEach((ad, k) => G(ad + ' Kapısı', 30 + k * 60, 150, 2, true));
    ['Bulut', 'Kadim', 'Ejder'].forEach((ad, k) => G(ad + ' Boğazı', k * 120, 106, 2, false));
    ['Şafak', 'Alacakaranlık', 'Yıldız'].forEach((ad, k) => G(ad + ' Kapısı', 60 + k * 120, 62, 3, true));
    this.y = new Float32Array((GN + 1) * (GN + 1)); this.dag = new Float32Array((GN + 1) * (GN + 1));
    for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++) { const [h, w] = this.ham(i * HUC, j * HUC); this.y[j * (GN + 1) + i] = h; this.dag[j * (GN + 1) + i] = w; }
    this.engelKur(); this.yerlestir(); this.engelKur(); this.ayikla();
  }
  ham(x, z) {
    const g = this.g, dx = x - MRK, dz = z - MRK, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx), wr = (g.f(x * .022 + 5, z * .022) - .5) * 26, wr2 = (g.f(x * .09, z * .09 + 40) - .5) * 5;
    let w = 0; const set = (d, y) => { w = Math.max(w, 1 - sm(y * .25, y, Math.abs(d))); };
    set(r + wr * .55 + wr2 - 62, 11); set(r + wr * .7 + wr2 - 150, 13);
    if (r > 140) for (let k = 0; k < 6; k++) { const q = a - k * 60 * D2, c = Math.cos(q); if (c > 0) set(r * Math.sin(q) + wr * .6 + wr2, 11.5); }
    if (r > 55 && r < 158) for (let k = 0; k < 3; k++) { const q = a - k * 120 * D2, c = Math.cos(q); if (c > 0) set(r * Math.sin(q) + wr * .5 + wr2, 10); }
    // serpme dağlar
    const s = g.f(x * .021 + 90, z * .021 + 30, 3); let ek = r > 80 ? sm(.66, .76, s) * .55 : 0;
    for (const p of this.gecitler) { const X = x - p.x, Z = z - p.z; if (Math.abs(X) > 30 || Math.abs(Z) > 30) continue; const ca = Math.cos(p.a * D2), sa = Math.sin(p.a * D2), rad = X * ca + Z * sa, tan = -X * sa + Z * ca, [boy, yan] = p.radyal ? [rad, tan] : [tan, rad]; const k = sm(3.6, 8.5, Math.abs(yan)) + sm(17, 24, Math.abs(boy)); w *= Math.min(1, k); ek *= Math.min(1, Math.hypot(X, Z) / 30); }
    w = Math.max(w, ek);
    const sirt = 1 - Math.abs(g.f(x * .06 + 3, z * .06 + 70, 4) * 2 - 1), ince = g.f(x * .2, z * .2, 2);
    let h = .25 + (g.f(x * .03, z * .03 + 12, 3) - .5) * 1.7 + Math.pow(w, 1.25) * (7.5 + sirt * sirt * 11 + ince * 3);
    const gol = sm(.67, .72, g.f(x * .019 + 200, z * .019 + 77, 3)) * (1 - sm(.05, .3, w)) * sm(70, 90, r); h = h * (1 - gol) - 1.9 * gol;
    const kiyi = sm(276, 292, r + wr * .9); return [h * (1 - kiyi) - 3.4 * kiyi, w];
  }
  yuk(x, z) { const u = Math.min(GN - .001, Math.max(0, x / HUC)), v = Math.min(GN - .001, Math.max(0, z / HUC)), i = u | 0, j = v | 0, a = u - i, b = v - j, n = GN + 1, y = this.y, o = j * n + i; return (y[o] * (1 - a) + y[o + 1] * a) * (1 - b) + (y[o + n] * (1 - a) + y[o + n + 1] * a) * b; }
  bolge(x, z) { const dx = x - MRK, dz = z - MRK, r = Math.hypot(dx, dz); let a = Math.atan2(dz, dx) / D2; if (a < 0) a += 360; return r > 292 ? -1 : r > 150 ? a / 60 | 0 : r > 62 ? 6 + (a / 120 | 0) : 9; }
  engelKur() {
    const E = this.engel = new Uint8Array(EN * EN);
    for (let j = 0; j < EN; j++) for (let i = 0; i < EN; i++) { let mx = -9, mn = 9; for (let b = 0; b <= 2; b++) for (let a = 0; a <= 2; a++) { const h = this.y[Math.min(GN, j * 2 + b) * (GN + 1) + Math.min(GN, i * 2 + a)]; mx = Math.max(mx, h); mn = Math.min(mn, h); } if (mx > 2.6 || mn < SU - .1) E[j * EN + i] = 1; }
    this.gecitler.forEach((p, k) => { // koridoru aç, kapı hücrelerini işaretle
      const ca = Math.cos(p.a * D2), sa = Math.sin(p.a * D2); for (let j = 0; j < EN; j++) for (let i = 0; i < EN; i++) { const X = i * EH + 2 - p.x, Z = j * EH + 2 - p.z; if (Math.abs(X) > 26 || Math.abs(Z) > 26) continue; const rad = X * ca + Z * sa, tan = -X * sa + Z * ca, [boy, yan] = p.radyal ? [rad, tan] : [tan, rad]; if (Math.abs(yan) < 3.4 && Math.abs(boy) < 22) E[j * EN + i] = 0; if (Math.abs(boy) < 3.4 && Math.abs(yan) < 9) E[j * EN + i] = E[j * EN + i] === 1 ? 1 : 10 + k; }
    });
  }
  duz(x, z, R, h = this.yuk(x, z)) { h = Math.max(.15, Math.min(1.2, h)); const n = GN + 1; for (let j = Math.max(0, (z - R * 1.7) / HUC | 0); j <= Math.min(GN, (z + R * 1.7) / HUC + 1); j++) for (let i = Math.max(0, (x - R * 1.7) / HUC | 0); i <= Math.min(GN, (x + R * 1.7) / HUC + 1); i++) { const d = Math.hypot(i * HUC - x, j * HUC - z), k = 1 - sm(R, R * 1.65, d); this.y[j * n + i] = this.y[j * n + i] * (1 - k) + h * k; } }
  bos(x, z, R) { for (let a = 0; a < 8; a++) for (const q of [.5, 1]) { const X = x + Math.cos(a * .785) * R * q, Z = z + Math.sin(a * .785) * R * q; if (this.eng(X, Z)) return false; } return !this.eng(x, z); }
  eng(x, z) { const i = x / EH | 0, j = z / EH | 0; return i < 0 || j < 0 || i >= EN || j >= EN ? 1 : this.engel[j * EN + i]; }
  /** Sabit yerler: şehirler, kaynaklar, kamplar, köyler... -> this.yerler [{t,x,z,sv,b,...}] */
  yerlestir() {
    let ulas = () => 1; const r = rasgele(this.tohum * 7 + 3), L = this.yerler = []; const uz = (x, z, R) => L.every(o => Math.hypot(o.x - x, o.z - z) > R + o.R) && this.gecitler.every(o => Math.hypot(o.x - x, o.z - z) > R + 13);
    const koy = (t, b, R, o = {}, den = 400) => { for (let i = 0; i < den; i++) { let x, z; if (b < 6) { const a = b * 60 + 5 + r() * 50, q = 164 + r() * 104; [x, z] = kutup(a, q); } else if (b < 9) { const a = (b - 6) * 120 + 6 + r() * 108, q = 78 + r() * 58; [x, z] = kutup(a, q); } else { [x, z] = kutup(r() * 360, 22 + r() * 24); } if (this.bolge(x, z) !== b || !ulas(x, z, b) || !this.bos(x, z, R + 1.5) || !uz(x, z, R)) continue; const y = { t, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, b, R, ...o }; L.push(y); return y; } return null; };
    L.push({ t: 'taht', x: MRK, z: MRK, b: 9, R: 11, ad: 'Cihan Tahtı', sv: 4 });
    // oyuncu şehri: 0. bölgede ferah bir yer
    for (let i = 0; i < 900; i++) { const [x, z] = kutup(18 + r() * 26, 205 + r() * 30); if (this.bos(x, z, 14 - i / 100)) { L.push({ t: 'sehir', ben: 1, x: Math.round(x), z: Math.round(z), b: 0, R: 7 }); break; } }
    const ben = L.find(o => o.ben), A = this.sel(ben, true), B = this.sel(ben, false); ulas = (x, z, b) => (b ? A : B)[(z / EH | 0) * EN + (x / EH | 0)];
    for (let b = 0; b < 6; b++) { for (let i = 0; i < (b ? 6 : 5); i++) koy('sehir', b, 7); koy('sunak', b, 4, { kut: b, ad: KUTSAL.sunak[b].ad, b_: KUTSAL.sunak[b].b, sv: 1 }); koy('kale_b', b, 5.5, { sv: 1 }); koy('kale_b', b, 5.5, { sv: 2 }); }
    for (let b = 6; b < 9; b++) { koy('tapinak', b, 6, { kut: b - 6, ad: KUTSAL.tapinak[b - 6].ad, b_: KUTSAL.tapinak[b - 6].b, sv: 3 }); koy('kale_b', b, 5.5, { sv: 3 }); koy('kale_b', b, 5.5, { sv: 4 }); koy('kale_b', b, 5.5, { sv: 5 }); }
    const yakin = (t, n, R, o) => { for (let i = 0, k = 0; i < 900 && k < n; i++) { const a = r() * 360, q = 15 + r() * 22, x = ben.x + Math.cos(a * D2) * q, z = ben.z + Math.sin(a * D2) * q; if (ulas(x, z, 0) && this.bos(x, z, R + .5) && uz(x, z, R - .3)) { L.push({ t, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, b: 0, R, yakin: 1, ...(typeof o === 'function' ? o(k) : o) }); k++; } } };
    yakin('kaynak', 5, 3, k => ({ kay: ['y', 'k', 'y', 'k', 't'][k], sv: 1 })); yakin('kamp', 4, 3, k => ({ sv: [1, 1, 2, 3][k] })); yakin('koy', 2, 3); yakin('magara', 1, 3);
    for (let b = 0; b < 9; b++) {
      const ic = b > 5, say = ic ? 1 : 1; for (let i = 0; i < 5 * say; i++) koy('koy', b, 3); for (let i = 0; i < 4 * say; i++) koy('magara', b, 3);
      for (let i = 0; i < 22; i++) koy('kaynak', b, 3, { kay: i % 11 === 10 && (ic || i > 11) ? 'e' : ['y', 'k', 't', 'a'][i % 4], sv: ic ? 4 + (r() * 3 | 0) : 1 + (r() * 4 | 0) });
      for (let i = 0; i < 18; i++) koy('kamp', b, 3, { sv: ic ? 14 + (r() * 9 | 0) : 1 + (r() * 14 | 0) });
    }
    for (let i = 0; i < 8; i++) koy('kaynak', 9, 3, { kay: ['e', 'a', 't', 'a'][i % 4], sv: 7 }, 120);
    for (const o of L) this.duz(o.x, o.z, o.R + (o.t === 'sehir' ? 1.5 : .3)); for (const p of this.gecitler) this.duz(p.x, p.z, 4.5, .5);
  }
  /** oyuncu şehrinden yürünebilen hücreler; ac: geçitler açık mı */
  sel(ben, ac) { const g = new Uint8Array(EN * EN), q = [(ben.z / EH | 0) * EN + (ben.x / EH | 0)]; g[q[0]] = 1; while (q.length) { const c = q.pop(), i = c % EN, j = c / EN | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= EN || v >= EN) continue; const n = v * EN + u, e = this.engel[n]; if (g[n] || e === 1 || e >= 10 && !ac) continue; g[n] = 1; q.push(n); } } return g; }
  /** ulaşılamayan yerleri çıkar, numaralandır */
  ayikla() {
    const ben = this.yerler.find(o => o.ben), A = this.sel(ben, true), B = this.sel(ben, false); this.yerler = this.yerler.filter(o => (o.b === 0 ? B : A)[(o.z / EH | 0) * EN + (o.x / EH | 0)]); this.yerler.forEach((o, i) => o.id = i + 1); this.yer = Object.fromEntries(this.yerler.map(o => [o.id, o]));
  }
  gorus(x0, z0, x1, z1, ac) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 1.6); for (let i = 1; i < n; i++) { const t = i / n, e = this.eng(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t); if (e === 1 || e >= 10 && !ac(e - 10)) return false; } return true; }
  /** @returns {[number,number][]|null} hedefe giden noktalar (başlangıç hariç) */
  yol(x0, z0, x1, z1, ac = () => true) {
    if (this.gorus(x0, z0, x1, z1, ac)) return [[x1, z1]];
    const E = this.engel, N = EN, S = N * N, serb = c => { const e = E[c]; return e === 0 || e >= 10 && ac(e - 10); }, yk = (x, z) => { let i = Math.min(N - 1, Math.max(0, x / EH | 0)), j = Math.min(N - 1, Math.max(0, z / EH | 0)); if (serb(j * N + i)) return j * N + i; for (let q = 1; q < 6; q++) for (let b = -q; b <= q; b++) for (let a = -q; a <= q; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < N && v < N && serb(v * N + u)) return v * N + u; } return -1; };
    const s = yk(x0, z0), h = yk(x1, z1); if (s < 0 || h < 0) return null;
    const G = this._G ??= new Float32Array(S), K = this._K ??= new Int32Array(S); G.fill(1e9); G[s] = 0; K[s] = -1; const hx = h % N, hz = h / N | 0, H = c => { const a = Math.abs(c % N - hx), b = Math.abs((c / N | 0) - hz); return Math.max(a, b) + .414 * Math.min(a, b); };
    const Y = [[H(s), s]], it = (f, c) => { let i = Y.length; Y.push([f, c]); while (i) { const p = i - 1 >> 1; if (Y[p][0] <= f) break; Y[i] = Y[p]; i = p; } Y[i] = [f, c]; }, ck = () => { const u = Y[0], e = Y.pop(); if (Y.length) { let i = 0; for (;;) { let q = 2 * i + 1; if (q >= Y.length) break; if (q + 1 < Y.length && Y[q + 1][0] < Y[q][0]) q++; if (Y[q][0] >= e[0]) break; Y[i] = Y[q]; i = q; } Y[i] = e; } return u; };
    let bul = false; while (Y.length) { const [f, c] = ck(); if (c === h) { bul = true; break; } if (f > G[c] + H(c) + .01) continue; const i = c % N, j = c / N | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= N || v >= N) continue; const n = v * N + u; if (!serb(n) || a && b && (!serb(j * N + u) || !serb(v * N + i))) continue; const g = G[c] + (a && b ? 1.414 : 1); if (g < G[n] - 1e-4) { G[n] = g; K[n] = c; it(g + H(n), n); } } }
    if (!bul) return null; const P = []; for (let c = h; c !== -1; c = K[c]) P.push([c % N * EH + 2, (c / N | 0) * EH + 2]); P.reverse(); P[P.length - 1] = [x1, z1];
    const out = []; let cx = x0, cz = z0, i = 0; while (i < P.length) { let k = Math.min(P.length - 1, i + 24); while (k > i && !this.gorus(cx, cz, P[k][0], P[k][1], ac)) k--; out.push(P[k]); [cx, cz] = P[k]; i = k + 1; } return out;
  }
}
