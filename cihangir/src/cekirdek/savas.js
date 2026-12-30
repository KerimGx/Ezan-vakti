// Savaş motoru: saniyelik turlar, öfke, yetenekler, etkiler. "Taraf" = {br:[{t,k,n,d?}], kum:[{id,sv,yt,...}], bonus:{}, ofke, etki:[], ...}
import { STAT, USTUN, KUM, TUR, GUC } from './veri.js';
export const KATSAYI = .021;
export const say = br => { let n = 0; for (const b of br) n += b.n; return n; };
export const brGuc = br => { let n = 0; for (const b of br) n += b.n * GUC[b.k - 1]; return Math.round(n); };
export const bonusEkle = (h, b, c = 1) => { for (const k in b) h[k] = (h[k] || 0) + (Array.isArray(b[k]) ? 0 : b[k] * c); return h; };
/** kumandanın pasifleri. yt: [s1,s2,s3,s4] seviyeleri */
export function kumBonus(id, yt, h = {}, uz = false) { const y = KUM[id].y; for (let i = 0; i < 4; i++) if (y[i].t === 'P' && yt[i] > 0) for (const k in y[i].b) h[k] = (h[k] || 0) + y[i].b[k][yt[i] - 1]; if (uz) for (const k in KUM[id].uz) if (k !== 'alan') h[k] = (h[k] || 0) + KUM[id].uz[k]; return h; }
const etk = (s, ne) => { let v = 0; for (const e of s.etki) if (e.ne === ne) v += e.tip === 'zayiflat' ? -e.k : e.tip === 'guclen' ? e.k : 0; return v; };
export function stat(s, t, ne) { return 1 + Math.max(-.8, ((s.bonus[ne] || 0) + (s.bonus[t + '.' + ne] || 0) + etk(s, ne)) / 100); }
export function ortalama(s) { let n = 0, d = 0, c = 0, a = 0; const pay = {}; for (const b of s.br) { if (b.n <= 0) continue; const q = STAT[b.t][b.k - 1]; n += b.n; a += b.n * q[0] * stat(s, b.t, 'saldiri'); d += b.n * q[1] * stat(s, b.t, 'savunma'); c += b.n * q[2] * stat(s, b.t, 'can'); pay[b.t] = (pay[b.t] || 0) + b.n; } if (!n) return null; for (const t in pay) pay[t] /= n; return { n, a: a / n, d: d / n, c: c / n, pay }; }
const genel = (s, r, tur) => { let m = 1; const B = s.bonus; m += (B[tur] || 0) / 100; if (r.barbar) m += (B.barbarH || 0) / 100; if (r.yapi) m += (B.kusatmaH || 0) / 100; if (s.garnizon) m += (B.garnizon || 0) / 100; let az = (r.bonus.azalt || 0) + (r.garnizon ? (r.bonus.garnizon || 0) * .5 : 0); for (const e of r.etki) if (e.tip === 'isaret') m += e.k / 100; return m * (1 - Math.min(.6, az / 100)); };
/** bir normal vuruşun öldürdüğü birim */
export function vurus(s, r, tur = 'normalH') {
  const R = ortalama(r); if (!R) return 0; let T = 0, N = 0;
  for (const b of s.br) { if (b.n <= 0) continue; const u = R.pay[USTUN[b.t]] || 0; let z = 0; for (const t of TUR) if (USTUN[t] === b.t) z = R.pay[t] || 0; const km = b.t === 'kusatma' ? (r.yapi ? 2.2 : .75) : 1 + .20 * u - .13 * z; T += b.n * STAT[b.t][b.k - 1][0] * stat(s, b.t, 'saldiri') * km; N += b.n; }
  if (N < 1) return 0; return KATSAYI * T * Math.pow(Math.max(1, N) / Math.max(1, R.n), -.12) / (R.d * R.c / 100) * genel(s, r, tur) * (.94 + Math.random() * .12);
}
export function yetenekHasar(s, r, h) { const S = ortalama(s), R = ortalama(r); if (!S || !R) return 0; return KATSAYI * S.n * (h / 200) * S.a / (R.d * R.c / 100) * genel(s, r, 'yetenekH') * (1 + etk(s, 'yetenekH') / 100); }
/** hasarı dağıt; oran: [hafif, ağır, ölü] */
export function kayipVer(r, u, oran) {
  if (u <= 0 || r._ol) return 0; for (const e of r.etki) if (e.tip === 'kalkan' && e.birim > 0) { const q = Math.min(e.birim, u); e.birim -= q; u -= q; } if (u <= 0) return 0;
  const n = say(r.br); if (n <= 0) return 0; u = Math.min(u, n); const f = u / n; r.zay ??= {};
  for (const b of r.br) { if (b.n <= 0) continue; let k = b.n * f; b.n -= k; if (b.n < .5) { k += b.n; b.n = 0; } if (b.d) { r.dostK = (r.dostK || 0) + k; continue; } const z = r.zay[b.t + b.k] ??= [0, 0, 0]; z[0] += k * oran[0]; z[1] += k * oran[1]; z[2] += k * oran[2]; }
  r.kayipT = (r.kayipT || 0) + u; return u;
}
export function iyiles(s, u) { u *= 1 + (s.bonus.iyilesme || 0) / 100; if (!s.zay) return 0; let top = 0; for (const k in s.zay) top += s.zay[k][0]; if (top <= 0) return 0; const f = Math.min(1, u / top); let ver = 0; for (const b of s.br) { const z = s.zay[b.t + b.k]; if (!z || b.d) continue; const q = z[0] * f; z[0] -= q; b.n += q; ver += q; } return ver; }
export const ORAN = { barbar: [.58, .42, 0], acik: [.5, .4, .1], kusatma: [.42, .45, .13], garnizon: [.5, .44, .06] };

function etkiUygula(s, r, E, sv, olay) {
  for (const e of E || []) {
    const k = e.k[sv - 1];
    if (e.tip === 'iyiles') { const S = ortalama(s); if (S) { const v = iyiles(s, KATSAYI * S.n * k / 200 * S.a / 100); if (v > .5) olay('iyiles', s, v); } } else if (e.tip === 'kalkan') { const S = ortalama(s); if (S) s.etki.push({ tip: 'kalkan', s: e.s, birim: KATSAYI * S.n * k / 200, k }); } else if (e.tip === 'ofke') s.ofke = Math.min(1000, s.ofke + k); else if (e.tip === 'guclen') koyEtki(s, { tip: 'guclen', ne: e.ne, k, s: e.s });
    else if (r) { if (e.tip === 'zayiflat') koyEtki(r, { tip: 'zayiflat', ne: e.ne, k, s: e.s }); else if (e.tip === 'yavas') koyEtki(r, { tip: 'yavas', ne: 'hiz', k, s: e.s }); else if (e.tip === 'isaret') koyEtki(r, { tip: 'isaret', k, s: e.s }); else if (e.tip === 'zehir') r.etki.push({ tip: 'zehir', k, s: e.s, vur: yetenekHasar(s, r, k) }); }
  }
}
function koyEtki(h, e) { const v = h.etki.find(q => q.tip === e.tip && q.ne === e.ne); if (v) { v.k = Math.max(v.k, e.k); v.s = Math.max(v.s, e.s); } else h.etki.push(e); }

/** Bir saniyelik savaş turu. taraflar: [{..., hedef}], komsu(r)->yakındaki düşman taraflar. olay(ad, ...) geri çağrısı. */
export function tur(L, orn, komsu, olay = () => {}) {
  const K = new Map(), ekle = (r, u, s) => { const v = K.get(r) || []; v.push([u, s]); K.set(r, v); };
  for (const s of L) { if (say(s.br) < 1) continue; const r = s.hedefT; if (!r || say(r.br) < 1) continue; ekle(r, vurus(s, r), s); if (r.hedefT !== s) ekle(s, vurus(r, s, 'karsiH') * .8, r); s.ofke = (s.ofke || 0) + 92 * (1 + (s.bonus.ofke || 0) / 100); r.ofke = (r.ofke || 0) + 14; tetik(s, r, 'vurus'); tetik(r, s, 'vurulma'); }
  function tetik(s, r, ne) { (s.kum || []).forEach((k, i) => { KUM[k.id].y.forEach((y, j) => { if (y.t !== 'T' || y.olay !== ne || !k.yt[j]) return; const bek = s.bekT ??= {}; const an = k.id + j; if (bek[an] > 0) return; if (Math.random() < y.p) { bek[an] = 5; const sv = k.yt[j]; if (y.h) { const u = yetenekHasar(s, r, y.h[sv - 1]); ekle(r, u, s); } etkiUygula(s, r, y.et, sv, olay); olay('tetik', s, y.ad, r); } }); }); }
  function aktif(s, k, r) {
    const y = KUM[k.id].y[0], sv = k.yt[0] || 1; const alan = (y.alan || 1) + (k.uz && KUM[k.id].uz.alan ? KUM[k.id].uz.alan - y.alan : 0), H = [r]; if (alan > 1) for (const q of komsu(s, r)) { if (H.length >= alan) break; if (q !== r && say(q.br) >= 1) H.push(q); }
    H.forEach((q, i) => { if (y.h) { const u = yetenekHasar(s, q, y.h[sv - 1]) * (i ? .7 : 1); ekle(q, u, s); olay('yetenekVurus', s, q, u); } etkiUygula(s, q, (y.et || []).filter(e => i === 0 || ['zayiflat', 'yavas', 'zehir', 'isaret'].includes(e.tip)), sv, olay); }); olay('yetenek', s, k.id, y.ad, H); tetik(s, r, 'yetenek');
  }
  for (const s of L) { const r = s.hedefT; if (!r || say(s.br) < 1 || say(r.br) < 1 || !s.kum?.length) continue; if (s.ikinci) { s.ikinci = 0; if (s.kum[1]) aktif(s, s.kum[1], r); } if (s.ofke >= 1000) { s.ofke = 0; aktif(s, s.kum[0], r); if (s.kum[1]) s.ikinci = 1; } }
  const HEP = new Set([...L, ...K.keys()]); for (const s of HEP) { for (const e of s.etki) { if (e.tip === 'zehir') ekle(s, e.vur, null); e.s--; } s.etki = s.etki.filter(e => e.s > 0 && (e.tip !== 'kalkan' || e.birim > 0)); if (s.bekT) for (const k in s.bekT) s.bekT[k]--; }
  for (const [r, v] of K) { let top = 0; for (const [u, s] of v) { const g = kayipVer(r, u * (s?._guc || 1), orn(r, s)); top += g; if (s) s.verilen = (s.verilen || 0) + g; } if (top > .5) olay('hasar', r, top); }
}
/** kaba tahmin: 0..1 kazanma eğilimi */
export function tahmin(s, r) { const a = ortalama(s), b = ortalama(r); if (!b) return 1; if (!a) return 0; const A = vurus(s, r) / b.n, B = vurus(r, s) / a.n; return A / (A + B); }
