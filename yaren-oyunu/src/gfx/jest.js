// Konuşma jestleri: söz cümlelere ayrılır, her cümleye duygusuna uyan bir el, baş ve yüz hareketi seçilir; ağız metnin ünlülerine göre açılır
import { r, mv, S, C, PI, cl, ss, pulse as nb } from './kemik.js';
import { g } from './govde.js';
import { el } from './huy.js';
// ---------- metinden duygu ----------
const DUYGU = [
  ['gul', /( ha ha| hah| hi hi| hihi| heh| kih| güldürme| şaka)/],
  ['salla', /(güle güle|hoşça kal|görüşürüz|yolun açık|yolunuz açık|elveda|yine gel |yine bekle|uğurlar)/],
  ['selam', /( selam| selâm|merhaba|hoş geldin|hayırlı |teşekkür|sağ ol|eyvallah|allah| şükür| maşallah|inşallah|kolay gelsin|rica ederim|minnet| esenlik|hoş bulduk)/],
  ['kork', /(eyvah| imdat|korku|korkuyor|korktu| canavar|tehlike|dikkat et)/],
  [
    'uzul',
    /(özür | üzgün| üzül|maalesef|ne yazık| yazık|kaybol|kaybett| ağla| özle| hasta | hastalan| söndü| sönmüş| hüzün| kırıldı| of | ah |çok yorgun|yalnız kal|unuttu|unutul|olmadı)/,
  ],
  ['sas', /( vay| aman |olamaz|inanamı|inanılmaz|şaşır|gerçekten mi|o da ne|bu da ne|nasıl yani| aa |\?!|!\?| oo )/],
  ['fisilda', /( sır |sırrı|sessiz|şşş|fısılda|kimseye|duymasın|aramızda)/],
  ['utan', /( utan|mahcup| şey, | şey\.\.|kusura bakma|kusuruma|affeder)/],
  ['sevin', /(yaşasın|harika|başard|aferin|kazand|ne güzel|muhteşem|sevindi|çok iyi|bravo|müjde|tebrik|seninle gurur|işte bu)/],
  ['omuz', /(bilmiyorum|bilmem | kim bilir|fark etmez|ne yapalım|nereden bile)/],
  ['kiz', /( kızdı| kızgın| yeter[.!]|^ yeter , |defol|haddini|utanmaz| hey! | dur! )/],
  ['hayir', /(^ hayır|^ yok |^ olmaz|asla | sakın |^ hiç|değil!)/],
  ['haydi', /( haydi| hadi | gel | gelin | koş |peşimden|beni takip)/],
  ['uzat', /(buyur| al bakalım|^ al | sana veri|sana bir|hediye|getirdim| işte | şunu al|bunu al|armağan)/],
  [
    'isaret',
    /( orada| şurada| şu | burada| kuzey| güney| doğu| batı| yukarı| aşağı| ileri| karşı| tarafında| bak |baksana| uzakta| ötesinde| kapısı| köprü| tepenin| tepede)/,
  ],
  ['dusun', /( hmm| acaba|sanırım|galiba| belki| düşün| hatırlı|merak ed|bir zamanlar|eskiden|derler ki|anlatırlar)/],
  ['onay', /(^ evet|^ tamam|^ elbette|^ tabii|^ peki|^ doğru|^ olur |^ aynen| anlaştık| haklısın)/],
];
/** tek cümlenin duygusu */
export function duyguBul(c) {
  const s =
    ' ' +
    c
      .toLocaleLowerCase('tr')
      .replace(/["“”'’()<>]/g, '')
      .replace(/[,:;]/g, ', ')
      .replace(/([.!?…]+)/g, ' $1 ')
      .replace(/\s+/g, ' ')
      .trim() +
    ' ';
  const duz = s.replace(/ ([.!?…]+) /g, '$1 ');
  for (const [d, k] of DUYGU) if (k.test(s) || k.test(duz)) return d;
  if (/\?/.test(c)) return 'soru';
  if (/!/.test(c)) return 'vurgu';
  if (/…|\.\.\./.test(c)) return 'dusun';
  return 'anlat';
}
let sira = 0;
/** sözü jest çizgisine çevirir. duygu: 'gul' ya da 'sas,gul' gibi elle seçim; sure: konuşma süresi */
export function jestKur(metin, duygu, sure) {
  const t = String(metin || '').replace(/\*[^*]*\*/g, ''),
    C = t.match(/[^.!?…]+[.!?…]*/g) || [t],
    el = duygu ? duygu.split(',') : null,
    L = [];
  let a = 0;
  C.forEach((c, i) => {
    if (c.trim().length < 2) return;
    const d = el ? el[Math.min(i, el.length - 1)] : duyguBul(c),
      s = Math.max(1.25, Math.min(3.2, c.length * 0.052)),
      o = L[L.length - 1];
    // art arda aynı jest tek uzun jest olur; uzadıysa öteki kola geçer
    if (o && o.d === d && o.b - o.a < 2.6) o.b += s;
    else L.push({ d, a, b: a + s, v: sira++ % 4 });
    a += s;
  });
  if (!L.length) L.push({ d: 'anlat', a: 0, b: 1, v: 0 });
  // çok uzun sözde el kol durulur: jestler en çok 9 saniye sürer
  const T = Math.min(9, L[L.length - 1].b);
  return { L, T, K: sure || Math.min(T, t.length * 0.05 + 0.2), M: t, i: 0 };
}
/** sözün en belirgin duygusu: dinleyenler buna tepki verir */
export function anaDuygu(J) {
  for (const q of J.L) if (!/^(anlat|vurgu|isaret|dusun)$/.test(q.d)) return q.d;
  return J.L[0].d;
}
/** dinleyenin vereceği karşılık */
export const KARSI = {
  gul: 'd_gul',
  sevin: 'd_gul',
  uzul: 'd_uzul',
  sas: 'd_sas',
  kork: 'd_sas',
  soru: 'd_dusun',
  dusun: 'd_dusun',
  omuz: 'd_dusun',
  selam: 'd_selam',
  salla: 'salla',
  utan: 'd_gul',
  hayir: 'd_uzul',
};
// ---------- ağız ----------
const UNLU = { a: 1, e: 1, ı: 3, i: 3, o: 4, ö: 4, u: 4, ü: 4 };
/** söylenen yerin ünlüsüne göre ağız (0 kapalı, 1 açık, 3 yayvan, 4 yuvarlak) */
export function agizBul(J, u) {
  if (u >= J.K || !J.M) return u < J.K ? (S(u * 19) > 0 ? 3 : 0) : null;
  const k = Math.floor(u / 0.08),
    p = Math.floor(((k * 0.08) / J.K) * J.M.length);
  if (k % 3 === 2) return 0;
  for (let i = p; i < p + 4; i++) {
    const c = J.M[i];
    if (!c || c === '.' || c === ',' || c === '!' || c === '?' || c === '…') return 0;
    const v = UNLU[c] ?? UNLU[c.toLocaleLowerCase('tr')];
    if (v !== undefined) return v;
  }
  return 0;
}
// ---------- jestler ----------
/** elini kullanır: yan 1 asıl el, -1 öteki. Feneri ya da değneği tutan el meşgul sayılır. x dışa doğru */
function elini(A, yan, x, y, z, w, py = -0.75, pz = -0.3) {
  const sagDolu = A.asa || A.hold === 'lamp' || A.ix.lamp !== undefined,
    s = sagDolu ? (yan > 0 ? 'L' : null) : yan > 0 === !A.solak ? 'R' : 'L';
  if (!s) return;
  const d = s === 'L' ? 1 : -1;
  // başörtüsünün göğse inen ucuna girmesin
  if (A.kadin && x < 0.14 && y > 0.6 && z > 0.05) z += A.a.modelName.startsWith('hero') ? 0.035 : 0.07;
  el(A, s, d * x, y, z, w, d, py, pz);
}
/** asıl elin yönü: solda 1 */
const yon = A => (A.asa || A.hold === 'lamp' || A.ix.lamp !== undefined || A.solak ? 1 : -1);
const vur = (t, f) => {
  // jest vuruşu: yavaş kalkar, sözün vurgusunda iner
  const x = (t * f) % 1;
  return x < 0.62 ? S((x / 0.62) * PI * 0.5) : C(((x - 0.62) / 0.38) * PI * 0.5);
};
export const JEST = {
  anlat(A, u, T, k, v) {
    const b = vur(u, 1.15),
      b2 = vur(u + 0.4, 0.8),
      y = yon(A);
    g.bas = (0.05 - b * 0.1) * k;
    g.by = S(u * 1.3 + v) * 0.12 * k;
    g.bz = S(u * 0.9 + v * 2) * 0.05 * k;
    r('chest', 0.03 * k, y * -0.05 * b * k);
    if (v === 0) elini(A, 1, 0.2 + b * 0.03, 0.58 + b * 0.08, 0.2, k);
    else if (v === 1) {
      // iki elini yana açarak
      elini(A, 1, 0.2 + b2 * 0.07, 0.56 + b2 * 0.05, 0.18, k);
      elini(A, -1, 0.2 + b2 * 0.07, 0.56 + b2 * 0.05, 0.18, k);
    } else if (v === 2) {
      // eliyle küçük halkalar çizer
      elini(A, 1, 0.16 + S(u * 7) * 0.035, 0.64 + C(u * 7) * 0.035, 0.22, k);
      elini(A, -1, 0.13, 0.5, 0.15, k * 0.7);
    } else {
      // bir göğsüne bir karşıya
      const c = nb((u * 0.55) % 1, 0.1, 0.35, 0.7, 0.95);
      elini(A, 1, 0.06 + c * 0.15, 0.66 - c * 0.04, 0.16 + c * 0.08, k);
    }
  },
  vurgu(A, u, T, k, v) {
    const b = vur(u, 1.7);
    g.pit = 0.05 * k;
    g.bas = (0.1 - b * 0.18) * k;
    g.y = b * 0.012 * k;
    elini(A, 1, 0.17, 0.62 + b * 0.13, 0.21, k);
    if (v % 2) elini(A, -1, 0.17, 0.62 + b * 0.13, 0.21, k);
    r('chest', 0, yon(A) * -0.06 * k);
  },
  soru(A, u, T, k) {
    const a = ss(0, 0.35, u),
      b = S(u * 3.2);
    g.pit = 0.06 * k;
    g.bz = -0.17 * a * k * yon(A);
    g.bas = (-0.05 + b * 0.03) * k;
    elini(A, 1, 0.23, 0.6 + b * 0.012, 0.19, k, -0.9, -0.2);
    elini(A, -1, 0.21, 0.57 + b * 0.012, 0.17, k, -0.9, -0.2);
  },
  onay(A, u, T, k) {
    g.bas = (0.06 + S(u * 9.5) * 0.17 * nb(u, 0, 0.12, 1.1, 1.5)) * k;
    g.pit = 0.03 * k;
    elini(A, 1, 0.15, 0.58 + Math.abs(S(u * 4.7)) * 0.04, 0.21, k);
    g.goz = u > 0.25 && u < 0.75 ? 2 : null;
  },
  hayir(A, u, T, k) {
    const h = nb(u, 0, 0.15, 1.3, 1.8);
    g.by = S(u * 8) * 0.3 * h * k;
    g.bas = 0.07 * k;
    elini(A, 1, 0.18 + S(u * 8) * 0.05 * h, 0.69, 0.22, k);
    g.goz = u < 0.5 ? 2 : null;
  },
  isaret(A, u, T, k) {
    const y = yon(A),
      b = nb(u, 0.1, 0.4, 0.95, 1.3),
      s = S(u * 5) * 0.015;
    // önce gösterdiği yere, sonra karşısındakine bakar
    g.by = y * 0.75 * b * k;
    g.bas = -0.06 * b * k;
    r('chest', 0, y * 0.16 * k);
    elini(A, 1, 0.38, 0.8 + s, 0.17 + s, k, -0.6, -0.4);
  },
  omuz(A, u, T, k) {
    const h = nb(u, 0, 0.22, 0.85, 1.25) * k;
    mv('armL', -0.012 * h, 0.034 * h, 0);
    mv('armR', 0.012 * h, 0.034 * h, 0);
    g.bz = 0.2 * h;
    g.bas = 0.04 * h;
    g.y = 0.006 * h;
    elini(A, 1, 0.27, 0.62, 0.13, k * (0.4 + h * 0.6), -0.9, -0.2);
    elini(A, -1, 0.27, 0.62, 0.13, k * (0.4 + h * 0.6), -0.9, -0.2);
    g.goz = u > 0.2 && u < 0.8 ? 2 : null;
    g.agiz = u > T * 0.75 ? 2 : null;
  },
  gul(A, u, T, k) {
    const h = nb(u, 0, 0.2, Math.max(0.8, T - 0.4), T + 0.3) * k,
      s = Math.abs(S(u * 13));
    g.y = s * 0.012 * h;
    g.pit = (-0.12 + s * 0.05 + ss(0.9, 1.4, u) * 0.2) * h;
    g.bas = (-0.16 + ss(0.9, 1.4, u) * 0.3 + s * 0.05) * h;
    g.gog = s * 0.02 * h;
    mv('armL', 0, s * 0.012 * h, 0);
    mv('armR', 0, s * 0.012 * h, 0);
    elini(A, 1, 0.03, 0.55, 0.17 + (A.fat || 0) * 0.05, k, -0.5, -0.4);
    g.goz = 3;
    g.agiz = s > 0.45 ? 1 : 3;
  },
  uzul(A, u, T, k) {
    const s = S(u * 2.4);
    g.pit = 0.1 * k;
    g.bas = (0.26 + s * 0.02) * k;
    g.by = s * 0.1 * k;
    g.bz = 0.08 * k;
    mv('armL', 0, -0.012 * k, 0.006 * k);
    mv('armR', 0, -0.012 * k, 0.006 * k);
    elini(A, 1, -0.02, 0.66, 0.15, k * 0.95, -0.8, -0.1);
    g.goz = (u * 0.7) % 1 > 0.55 ? 2 : 1;
    g.agiz = S(u * 11) > 0.3 ? 4 : 2;
  },
  sas(A, u, T, k) {
    const c = nb(u, 0, 0.1, 0.22, 0.55),
      h = nb(u, 0.02, 0.16, Math.max(0.7, T - 0.4), T + 0.2) * k;
    g.y = (0.045 * c + 0.006) * k;
    g.pit = (-0.12 - c * 0.1) * h;
    g.bas = -0.1 * h;
    elini(A, 1, 0.16, 0.8 + c * 0.03, 0.17, h, -0.8, 0);
    elini(A, -1, 0.16, 0.8 + c * 0.03, 0.17, h, -0.8, 0);
    g.goz = 0;
    g.agiz = u < 0.7 ? 4 : null;
  },
  dusun(A, u, T, k) {
    const y = yon(A);
    g.bz = y * 0.13 * k;
    g.bas = (-0.07 + S(u * 1.7) * 0.05) * k;
    g.by = -y * 0.24 * k;
    elini(A, 1, -0.02 + S(u * 5) * 0.006, 0.79, 0.17, k, -0.9, 0);
    elini(A, -1, -0.02, 0.56, 0.17, k, -0.7, -0.3);
    g.goz = (u * 0.45) % 1 > 0.72 ? 2 : null;
  },
  utan(A, u, T, k) {
    const s = S(u * 3.6),
      y = yon(A);
    g.bas = 0.24 * k;
    g.by = -y * 0.34 * k;
    g.bz = y * 0.1 * k;
    g.yat = s * 0.02 * k;
    r('chest', 0, s * 0.09 * k);
    elini(A, 1, 0.09, 0.95 + S(u * 12) * 0.008, -0.1, k, 0.35, 0.1);
    g.goz = 2;
    g.agiz = 3;
  },
  salla(A, u, T, k) {
    const s = S(u * 10.5);
    g.bz = -yon(A) * 0.09 * k;
    g.bas = -0.05 * k;
    g.y = Math.abs(S(u * 5.2)) * 0.006 * k;
    elini(A, 1, 0.31 + s * 0.05, 0.94 - Math.abs(s) * 0.012, 0.16, k, -0.8, -0.1);
    g.goz = 3;
    g.agiz = agizG(u);
  },
  selam(A, u, T, k) {
    const e = nb(u, 0.1, 0.45, 0.8, 1.25);
    g.pit = 0.15 * e * k;
    g.bas = (0.05 + 0.13 * e) * k;
    elini(A, 1, -0.045, 0.665, 0.145, k, -0.8, -0.1);
    g.goz = e > 0.6 ? 2 : null;
  },
  kiz(A, u, T, k) {
    const b = vur(u, 2);
    g.pit = 0.1 * k;
    g.bas = (0.08 - b * 0.08) * k;
    g.by = S(u * 7) * 0.09 * k;
    elini(A, 1, 0.12, 0.72 + b * 0.09, 0.27, k);
    elini(A, -1, 0.15, 0.5, 0.04, k, 0.1, -0.4);
    g.goz = 1;
  },
  sevin(A, u, T, k) {
    const s = Math.abs(S(u * 7.5)),
      h = nb(u, 0, 0.15, 1.1, 1.6) * k;
    g.y = s * 0.05 * h;
    g.hv = cl(s * 1.6 - 0.5) * 0.45 * h;
    g.ez = (0.12 - s * 0.2) * h;
    g.bas = -0.09 * k;
    elini(A, 1, 0.19, 0.84 + s * 0.12 * h, 0.14, k, -0.7, 0);
    elini(A, -1, 0.19, 0.84 + s * 0.12 * h, 0.14, k, -0.7, 0);
    g.goz = 3;
  },
  fisilda(A, u, T, k) {
    const y = yon(A);
    g.pit = 0.17 * k;
    g.by = y * 0.22 * S(u * 2) * k;
    g.bas = 0.02 * k;
    elini(A, 1, 0.08, 0.85, 0.19, k, -0.7, 0.2);
    g.goz = (u * 0.8) % 1 > 0.7 ? 1 : null;
  },
  kork(A, u, T, k) {
    const s = S(u * 38) * 0.006;
    mv('armL', -0.01 * k, 0.02 * k, 0);
    mv('armR', 0.01 * k, 0.02 * k, 0);
    g.x = s * k;
    g.pit = -0.08 * k;
    g.y = -0.014 * k;
    g.bas = 0.08 * k;
    g.by = S(u * 5) * 0.3 * k;
    elini(A, 1, 0.045, 0.73 + s, 0.17, k, -0.8, -0.1);
    elini(A, -1, 0.045, 0.71 - s, 0.17, k, -0.8, -0.1);
    g.agiz = u < 0.5 ? 4 : null;
  },
  uzat(A, u, T, k) {
    const h = nb(u, 0, 0.35, Math.max(0.8, T - 0.3), T + 0.3);
    g.pit = 0.1 * h * k;
    g.bas = 0.03 * k;
    elini(A, 1, 0.1, 0.6 + S(u * 3) * 0.01, 0.14 + 0.19 * h, k, -1, -0.2);
    elini(A, -1, 0.1, 0.58 + S(u * 3) * 0.01, 0.12 + 0.17 * h, k * 0.9, -1, -0.2);
    g.goz = u > 0.4 && u < 1.1 ? 3 : null;
  },
  haydi(A, u, T, k) {
    const s = vur(u, 1.9),
      y = yon(A);
    g.by = y * 0.2 * k;
    g.bas = -0.05 * s * k;
    g.pit = 0.05 * k;
    r('chest', 0, y * 0.14 * k);
    // eliyle "gel" der: dışarıdan omzuna doğru savurur
    elini(A, 1, 0.33 - s * 0.17, 0.74 + s * 0.11, 0.2, k, -0.6, -0.2);
  },
  // --- dinleyenin karşılıkları ---
  d_dinle(A, u, T, k) {
    g.bas = (0.05 + S(u * 9) * 0.12 * nb(u, 0.1, 0.25, 0.85, 1.1)) * k;
  },
  d_gul(A, u, T, k) {
    const s = Math.abs(S(u * 12));
    g.y = s * 0.008 * k;
    g.pit = -0.05 * k;
    g.bas = (-0.07 + s * 0.05) * k;
    elini(A, 1, 0.03, 0.84, 0.18, k * 0.9, -0.8, 0);
    g.goz = 3;
    g.agiz = s > 0.5 ? 1 : 3;
  },
  d_sas(A, u, T, k) {
    const c = nb(u, 0, 0.09, 0.2, 0.5);
    g.y = 0.03 * c * k;
    g.pit = (-0.07 - 0.07 * c) * k;
    g.bas = -0.06 * k;
    elini(A, 1, 0.05, 0.77, 0.18, k, -0.8, 0);
    g.agiz = 4;
  },
  d_uzul(A, u, T, k) {
    g.bas = 0.2 * k;
    g.by = S(u * 5) * 0.1 * k;
    g.pit = 0.05 * k;
    g.goz = u > 0.3 && u < 0.9 ? 2 : 1;
    g.agiz = 2;
  },
  d_dusun(A, u, T, k) {
    g.bz = yon(A) * 0.17 * k;
    g.bas = -0.05 * k;
    elini(A, 1, -0.02, 0.79, 0.17, k, -0.9, 0);
    g.goz = u > 0.7 && u < 0.85 ? 2 : null;
  },
  d_selam(A, u, T, k) {
    const e = nb(u, 0.1, 0.4, 0.7, 1.1);
    g.pit = 0.11 * e * k;
    g.bas = 0.14 * e * k;
    elini(A, 1, -0.045, 0.665, 0.145, k, -0.8, -0.1);
    g.goz = 3;
  },
};
const agizG = u => (S(u * 11) > 0 ? 1 : 3);
/** insan olmayan konuşur ya da dinlerken: baş, kulak ve küçük sekişler */
function yaratikJest(A, d, u, k) {
  const b = vur(u, 1.4);
  g.bas = (0.03 - b * 0.12) * k;
  g.kulak = b * 0.14 * k;
  if (/gul|sevin|haydi/.test(d)) {
    const s = Math.abs(S(u * 8));
    g.y = s * 0.07 * k;
    g.kan = s * 0.6 * k;
    g.kuyS = S(u * 14) * 0.4 * k;
    g.goz = 3;
  } else if (/uzul|utan/.test(d)) {
    g.bas = 0.3 * k;
    g.kulak = -0.35 * k;
    g.kuy = -0.3 * k;
  } else if (/sas|kork/.test(d)) {
    g.pit = -0.12 * k;
    g.kulak = 0.3 * k;
    g.kan = 0.5 * k;
  } else if (/soru|dusun/.test(d)) g.bz = 0.25 * k;
}
export function jest(A, d, u, T, k, v) {
  g.var = 1;
  if (A.plan === 'human') (JEST[d] || JEST.anlat)(A, u, T, k, v);
  else yaratikJest(A, d, u, k);
}
/** yalnız baş ve yüz: otururken, taşırken, el bir işteyken */
export function jestBas(A, d, u, k) {
  jest(A, d, u, 2, 0, 0);
  g.x = g.y = g.pit = g.yat = g.ez = g.hv = g.gog = 0;
  g.bas = (S(u * 7) * 0.06 + (/uzul|utan/.test(d) ? 0.12 : 0)) * k;
  g.by = (/hayir/.test(d) ? S(u * 8) * 0.24 : S(u * 1.7) * 0.07) * k;
  g.bz = (/soru|dusun|omuz/.test(d) ? 0.13 : 0) * k;
}
