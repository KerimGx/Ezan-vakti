// Yeni diyarların iç mekânları: posta evi, işlik, kahve, mutfak, okuma odası, nöbet odası, yayla evleri, Vefa'nın kulübesi, hatıra salonu
import * as P from './props.js';
import * as M from './mobilya.js';
import * as X from './props2.js';
import * as Y from './yore.js';
import { Geo, rng } from './kit.js';
import { oda, K, duvar, tavan, FENER } from './rooms.js';
import * as E from './yeni/esya.js';
import * as O from './yeni/oyma.js';
import * as D from './yeni/dag.js';
import * as B from './yeni/masal.js';
import { ADA_EV } from './yeni/ada.js';
import { YAYLA_EV } from './yeni/yayla.js';
import { KAF_EV } from './yeni/kaf.js';
import { MUTFAK, OKUMA, NOBET } from './yeni/derin.js';
const { memo } = P,
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  L90 = PI / 2,
  R90 = -PI / 2,
  G = () => new Geo();
/** ev listesindeki bir evin kapısı: yerel x, z */
const kapi = ([x, z, ry], lx, lz) => [x, z, ry, lx, lz];
// ---------------------------------------------------------------- oda eşyaları
/** mektup gözleri: her gözde kıvrık mektuplar */
const mektupRaf = () =>
  memo('mektupR', () => {
    const g = G(),
      r = rng(4),
      R = ['#fff6e2', '#ffe2b8', '#d8ecff', '#ffd6d6'];
    g.box(0, 0, 0, 3, 2.2, 0.4, '#8a5a3f', { top: '#c9965f' });
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 0.41,
          y = 0.12 + j * 0.51;
        g.box(x, y, 0.19, 0.35, 0.43, 0.04, '#5a3a30');
        for (let k = 0; k < 1 + r() * 3; k++)
          g.box(x + (r() - 0.5) * 0.1, y + 0.02, 0.2 + k * 0.02, 0.24, 0.2 + r() * 0.16, 0.02, R[(r() * 4) | 0], { ry: (r() - 0.5) * 0.2 });
        g.box(x, y + 0.42, 0.22, 0.2, 0.05, 0.02, '#f2c65a');
      }
    return g;
  });
/** bağlı koliler */
const koli = (v = 0) =>
  memo('koli' + v, () => {
    const g = G(),
      L = [
        [-0.3, 0, 0, 0.7, 0.5, 0.6],
        [0.42, 0, 0.1, 0.5, 0.36, 0.5],
        [-0.22, 0.5, 0, 0.5, 0.34, 0.44],
      ];
    L.slice(0, 2 + (v % 2)).forEach(([x, y, z, w, h, d], i) => {
      g.box(x, y, z, w, h, d, i % 2 ? '#d9b27c' : '#c89a62');
      g.box(x, y, z, w + 0.02, h + 0.01, 0.05, '#c8392f').box(x, y, z, 0.05, h + 0.01, d + 0.02, '#c8392f');
      g.blob(x, y + h + 0.03, z, [0.09, 0.05, 0.05], '#e2574c', { seg: 6, rows: 4, am: 0 });
    });
    return g;
  });
/** peynir rafı: teker teker dizili */
const peynirRaf = () =>
  memo('peynirR', () => {
    const g = G();
    for (const s of [-1, 1]) g.box(s * 1.25, 0, 0, 0.1, 2.3, 0.5, '#7a4f38');
    for (let j = 0; j < 4; j++) {
      g.box(0, 0.2 + j * 0.56, 0, 2.5, 0.07, 0.52, '#c9965f');
      for (let i = 0; i < 4; i++)
        g.cyl(-0.9 + i * 0.6, 0.27 + j * 0.56, 0, 0.25, 0.24, 0.2 + ((i + j) % 2) * 0.07, 12, ['#ffe08a', '#fff2cc', '#f6c860'][(i + j) % 3], { top: '#fff2c0' });
    }
    return g;
  });
/** duvardaki düğüm levhası */
const dugumLevha = () =>
  memo('dugumL', () => {
    const g = G();
    g.box(0, 0, 0, 1.7, 1.1, 0.06, '#7a4f38').box(0, 0.06, 0.02, 1.56, 0.98, 0.05, '#2f6f9f');
    for (let i = 0; i < 6; i++) {
      const x = -0.52 + (i % 3) * 0.52,
        y = 0.3 + ((i / 3) | 0) * 0.46,
        n = 10,
        f = k => [x + S((k / n) * 6.283) * 0.15, y + S((k / n) * 12.566 + i) * 0.1, 0.09 + C((k / n) * 12.566) * 0.02];
      for (let k = 0; k < n; k++) g.rod(f(k), f(k + 1), 0.022, 0.022, 4, '#f6e6c0');
    }
    return g;
  });
/** yün yumağı sepeti */
const yunSepet = () =>
  memo('yunS', () => {
    const g = G().cyl(0, 0, 0, 0.34, 0.44, 0.4, 12, '#b98a5a', { top: '#7a5a3a' });
    ['#c8392f', '#fff2d8', '#2f8f86', '#f0b03f', '#7a4fc0'].forEach((c, i) => {
      const a = i * 1.26,
        q = i ? 0.22 : 0;
      g.blob(S(a) * q, 0.44 + (i ? 0 : 0.14), C(a) * q, 0.17, c, { seg: 8, rows: 6, am: 0.08 });
    });
    return g;
  });
/** taş kürsü üstünde diyar minyatürü: cam fanus içinde */
const HATIRA = [
  () => [P.trees.cinar(0), 0.13],
  () => [P.millBody(), 0.13],
  () => [P.travPool(), 0.2],
  () => [P.chimneyRock(1, 6, 1), 0.13],
  () => [P.crystal('#9dd8ff', '#4f6fd0', 1, 0.4), 0.5],
  () => [P.igloo(), 0.22],
  () => [X.tekne('#e2574c'), 0.17],
  () => [P.mushroom('#e2574c'), 0.62],
  () => [X.cadir('#c8392f', 1), 0.24],
  () => [Y.egeEv({ seed: 1 }), 0.17],
  () => [Y.kup(0, '#c8754a'), 0.7],
  () => [D.yaylaEv({ seed: 1 }), 0.15],
];
/** kürsülerin yeri; bakış sözleri de buradan okur */
export const KURSU = HATIRA.map((_, i) => {
  const s = i % 2 ? 1 : -1;
  return i < 8 ? [s * (i < 4 ? 6.3 : 4.1), [-2.8, 0.6, -0.9, 2.4][i >> 1]] : [s * (i < 10 ? 1.3 : 3.6), -4.4];
});
const kursu = i =>
  memo('kursu' + i, () => {
    const g = G(),
      [m, s] = HATIRA[i]();
    g.cyl(0, 0, 0, 0.62, 0.56, 0.24, 8, '#9fc8bc', { top: '#eafaf0' });
    g.cyl(0, 0.24, 0, 0.42, 0.4, 0.66, 8, '#cfe6da').cyl(0, 0.9, 0, 0.6, 0.62, 0.12, 12, '#f2c65a', { gl: 0.8 });
    g.cyl(0, 1.02, 0, 0.56, 0.54, 0.06, 12, i % 2 ? '#8fcf7a' : '#e6d2a0');
    g.add(m, { y: 1.08, s });
    return g;
  });
const fanus = (W, x, z) => W.glass(x, 1.66, z, 1.05, 1.15, 1.05, '#dffaff', 0.14);
// ---------------------------------------------------------------- İmbat Adası
oda('o_posta', 'ada', 'Posta Evi', kapi(ADA_EV[0], -0.35, 2.78), { w: 9, d: 7 }, 'deniz', W => {
  W.put(M.shell({ w: 9, d: 7, wall: '#fffdf6', low: '#2f7fc0', floor: 'tahta', trim: '#7a4f38' }), 0, 0, { y: 0 });
  K(W, [
    [M.tezgah(3.2, '#2f7fc0'), -0.9, -1.5, 0, [3.3, 0.85]],
    [mektupRaf(), -0.9, -3.15, 0, [3.1, 0.6]],
    [koli(1), 2.4, -2.7, 0.2, [1.6, 0.9]],
    [koli(0), 3.7, -2.2, 1.4, [0.9, 1.5]],
    [koli(1), 3.6, 0.2, 1.7, [0.9, 1.5]],
    [M.sedir(2.4, 1), -3.95, 0.6, L90, [2.5, 0.95]],
    [M.saksi(1), -3.9, -2.8, 0, 0.3],
    [M.saksi(0), 3.9, 2.6, 0, 0.3],
    [M.cuval(), 1.6, -2.9, 0.3, 0.4],
    [E.postaKutu(), -3.7, 2.6, 2.4, 0.4],
    [P.rug('#2f7fc0'), 0.5, 1.2, L90, 0, { s: 1.6 }],
  ]);
  duvar(W, 9, 7, [
    [M.pencere(1, 1.1), 'l', -0.7, 1.3],
    [M.pencere(1, 1.1), 'r', 1.6, 1.3],
    [M.tablo(1), 'r', -0.6, 1.5],
    [M.cini(4), 'a', 2.6, 2.1],
  ]);
  tavan(W, [
    [M.lamba(), -0.9, -0.8],
    [M.lamba(), 2.4, 1.2],
  ]);
});
oda('o_islik', 'ada', 'Zeytinyağı İşliği', kapi(ADA_EV[14], -0.35, 2.78), { w: 10, d: 7.6 }, 'yaz', W => {
  W.put(M.shell({ w: 10, d: 7.6, wall: '#f6ead0', low: '#8f9f5a', floor: 'tas', trim: '#6a4632' }), 0, 0, { y: 0 });
  K(W, [
    [Y.zeytinTasi(), -1.6, -1.1, 0.5, 1.45, { s: 0.9 }],
    [M.fici(1), 2.4, -3.1, 0, 0.45],
    [M.fici(1), 3.4, -3.1, 0, 0.45],
    [M.fici(1), 4.3, -2.7, 0, 0.45],
    [M.kup(1.2, '#c9834a'), 4.3, -1.4, 0, 0.42],
    [M.kup(1.1, '#b8734a'), 4.3, -0.4, 0, 0.42],
    [M.kup(0.9, '#c9834a'), 4.35, 0.5, 0, 0.36],
    [P.basket(), -4.2, -2.6, 0, 0.45],
    [P.basket(), -4.2, -1.5, 1, 0.45],
    [M.cuval(), -4.2, -0.4, 0.4, 0.4],
    [M.cuval(), -4.1, 0.5, 1.2, 0.4],
    [M.masa(1.6, 0), 1.6, 1.0, 0.1, [1.7, 0.95]],
    [M.kup(0.36, '#8f9f5a'), 1.2, 1.0, 0, 0, { y: 0.8 }],
    [M.kup(0.3, '#c9834a'), 1.9, 1.1, 0, 0, { y: 0.8 }],
    [M.tabure(), 0.4, 1.3, 0, 0.26],
    [M.raf(1.8, 1), 0.7, -3.55, 0, [1.9, 0.5]],
  ]);
  duvar(W, 10, 7.6, [
    [M.pencere(1, 1), 'l', 1.6, 1.4],
    [M.pencere(1, 1), 'a', -2.6, 1.6],
    [M.pencere(1, 1), 'r', 1.7, 1.4],
  ]);
  tavan(W, [
    [M.lamba(), -1.6, -0.6],
    [M.lamba(), 2, 0.6],
  ]);
});
oda('o_dkahve', 'ada', 'Denizci Kahvesi', kapi(ADA_EV[1], -0.35, 2.78), { w: 10, d: 7.4 }, 'deniz', W => {
  W.put(M.shell({ w: 10, d: 7.4, wall: '#fbf6e8', low: '#2f6f9f', floor: 'cini', trim: '#7a4f38' }), 0, 0, { y: 0 });
  K(W, [
    [M.tezgah(3, '#2f6f9f'), -2.7, -2, 0, [3.1, 0.85]],
    [M.raf(2.4, 1), -2.9, -3.4, 0, [2.5, 0.5]],
    [Y.semaver(), -3.7, -2, 0.4, 0, { y: 0.95 }],
    [E.kahveTakim('#2f7fc0'), 1.2, -0.3, 0.4, 0.75],
    [E.kahveTakim('#e2874c'), 3.3, 1.5, -0.4, 0.75],
    [E.kahveTakim('#2f8f86'), -2.4, 1.2, 0.2, 0.75],
    [M.sedir(2.8, 1), 4.48, -1.4, R90, [2.9, 0.95]],
    [M.gemi(), 1.4, -3.35, 0, 0, { y: 1.5 }],
    [M.oltalar(), 3, -3.2, 0, 0.4],
    [M.fici(), -4.4, 0.2, 0, 0.42],
    [M.saksi(0), -4.4, 2.8, 0, 0.3],
    [M.saksi(1), 0.3, -3.3, 0, 0.3],
  ]);
  duvar(W, 10, 7.4, [
    [dugumLevha(), 'l', 1.4, 1.3],
    [M.pencere(1.1, 1.1), 'l', -1.2, 1.3],
    [M.pencere(1.1, 1.1), 'r', 1.4, 1.3],
    [M.tablo(1), 'a', 2.9, 1.7],
  ]);
  tavan(W, [
    [M.lamba(), 1.2, -0.3],
    [M.lamba('#ffd0b0'), -2.4, 1.0],
    [M.lamba(), 3.3, 1.3],
  ]);
  E.duman(W, -3.7, 1.6, -2, '#ffffff', 0.35);
});
// ---------------------------------------------------------------- Derin Şehir
oda('o_mutfak', 'derin', 'Ortak Mutfak', kapi(MUTFAK, -0.8, 1.3), { w: 10.4, d: 8 }, 'tas', W => {
  W.put(M.shell({ w: 10.4, d: 8, h: 3.4, wall: '#e8c89c', low: '#c79a6c', floor: 'toprak', trim: '#7a4f38' }), 0, 0, { y: 0 });
  K(W, [
    [M.firin(), -3.4, -2.7, 0.3, 1.35],
    [O.kazan(), 0.2, -2.5, 0, 0.95],
    [M.ocak('#e2bc8c'), 3.4, -3.3, 0, [2.5, 1.6]],
    [M.masa(2.4, 1), -0.6, 0.6, 0, [2.5, 0.95]],
    [M.tabure(), -1.4, 1.5, 0, 0.26],
    [M.tabure(), 0.2, 1.5, 0, 0.26],
    [M.kup(1.2, '#c8754a'), 4.7, -1.2, 0, 0.42],
    [M.kup(1.1, '#a8583a'), 4.7, -0.2, 0, 0.42],
    [M.kup(1.2, '#d99a5a'), 4.7, 0.8, 0, 0.42],
    [Y.comlekRaf(), -4.8, 0.8, L90, [2, 0.8]],
    [M.cuval(), 1.9, -3.4, 0.2, 0.4],
    [P.basket(), 4.5, 2.4, 0, 0.45],
    [M.sofra(1), 2.6, 1.6, 0, 0.85],
    [M.minder(0), 1.5, 1.9, 0, 0],
    [M.minder(3), 3.6, 1.2, 0, 0],
  ]);
  duvar(W, 10.4, 8, [
    [M.kilimDuvar(0), 'l', -1.4, 0.4],
    [M.kilimDuvar(2), 'r', 2.2, 0.4],
  ]);
  tavan(W, [
    [M.lamba('#ffb86a'), -0.6, 0.4],
    [M.lamba('#ffb86a'), 3, 0.8],
  ]);
  W.glow(0.2, 0.5, -1.9, '#ff9a4a', 2.2, 0.9);
  E.duman(W, 0.2, 1.3, -2.5, '#fff2e0', 0.6);
});
oda('o_okuma', 'derin', 'Okuma Odası', kapi(OKUMA, -0.8, 1.3), { w: 9.2, d: 9.2, R: 4.6 }, 'tas', W => {
  W.put(M.round({ R: 4.6, h: 3.6, wall: '#ecd0a4', wall2: '#c79a6c', floor: '#cfa87d', floor2: '#b98f68', trim: '#7a4f38', dome: 0.3 }), 0, 0, { y: 0 });
  for (let i = 0; i < 5; i++) {
    const a = PI + (i - 2) * 0.72;
    W.put(O.kitapNis(i), S(a) * 4.15, C(a) * 4.15, { y: -0.3, ry: a + PI, s: 0.82, box: [2.6, 0.9] });
  }
  K(W, [
    [O.rahle(), -1.1, -0.4, 0.4, 0.4],
    [O.rahle(), 1.1, -0.6, -0.4, 0.4],
    [M.minder(0), -1.4, 0.6, 0.4, 0],
    [M.minder(2), 1.4, 0.5, -0.4, 0],
    [B.kitapYigin(1), -3.1, 1.2, 0.4, 0.36],
    [B.kitapYigin(2), 2.9, 1.7, 1.4, 0.36],
    [M.kure(), 0, -2.2, 0, 0.5],
    [P.rug('#2f7f8a'), 0, 0.4, L90, 0, { s: 2 }],
  ]);
  tavan(W, [[M.avize(), 0, 0, 3.2]]);
  B.isilti(W, 0, 0.6, 0, 3.4, 2.4, 22, '#ffe2a8', { s: 0.1 });
});
oda('o_nobet', 'derin', 'Kapı Nöbetçileri', kapi(NOBET, -0.8, 1.3), { w: 8.6, d: 7 }, 'tas', W => {
  W.put(M.shell({ w: 8.6, d: 7, wall: '#dcb98c', low: '#a87c54', floor: 'tas', trim: '#6a4632' }), 0, 0, { y: 0 });
  const h = i => M.fenerRaf(['#c8392f', '#2f8f86', '#f0b03f'][i % 3], 1);
  K(W, [
    [M.masa(1.8, 2), 0, -0.6, 0, [1.9, 0.95]],
    [M.sandalye(), -0.5, -1.6, 0, 0.26],
    [M.sandalye(), 0.6, 0.4, PI, 0.26],
    [M.yatak(1), -3.4, -2.2, 0, [1.4, 2.3]],
    [M.yatak(3), -1.7, -2.2, 0, [1.4, 2.3]],
    [M.soba(), 3.4, -2.6, 0, 0.55],
    [M.fici(), 2.4, -2.9, 0, 0.42],
    [M.kasa(0), 3.5, 0.4, 0.1, [0.8, 0.8]],
    [M.kasa(1), 3.5, 1.4, -0.1, [0.8, 0.8]],
    [Y.minder('#c8392f'), -3.4, 1.4, 0, 0],
    [P.rug('#b8392f'), 0.2, 1.3, L90, 0, { s: 1.4 }],
  ]);
  duvar(W, 8.6, 7, [
    [h(0), 'l', 1.2, 1.3],
    [h(1), 'l', 2.2, 1.3],
    [h(2), 'r', -0.8, 1.3],
    [M.tablo(2), 'a', 0.8, 1.5],
    [M.kilimDuvar(1), 'r', 2.2, 0.3],
  ]);
  tavan(W, [[M.lamba('#ffb86a'), 0, -0.4]]);
  W.glow(3.4, 0.55, -2.2, '#ff9a4a', 1.8);
});
// ---------------------------------------------------------------- Bulut Yaylası
oda('o_yayla', 'yayla', 'Yayla Evi', kapi(YAYLA_EV[0], 0, 4.5), { w: 9.4, d: 7.2 }, 'ev', W => {
  W.put(M.shell({ w: 9.4, d: 7.2, wall: '#d9a56a', low: '#a8703f', floor: 'tahta', trim: '#6a4632' }), 0, 0, { y: 0 });
  K(W, [
    [M.ocak('#c9c4b8'), -2.6, -3.0, 0, [2.5, 1.6]],
    [M.sedir(3, 0), 4.18, 0.2, R90, [3.1, 0.95]],
    [M.sedir(2.2, 3), 2.4, -3.05, 0, [2.3, 0.95]],
    [M.sofra(1), 0.6, 0.4, 0, 0.85],
    [M.minder(0), -0.6, 0.6, 0, 0],
    [M.minder(1), 0.6, 1.7, 0, 0],
    [M.minder(2), 1.8, 0.3, 0, 0],
    [M.yatak(2), -3.9, -0.4, 0, [1.4, 2.3]],
    [M.dolap('#5f8f6a'), 0.2, -3.2, 0, [1.4, 0.7]],
    [Y.odun(0), -3.8, 2.7, 0, [2, 0.9]],
    [yunSepet(), 3.9, 2.6, 0, 0.42],
    [P.rug('#c8392f'), 0.6, 0.6, L90, 0, { s: 1.8 }],
  ]);
  duvar(W, 9.4, 7.2, [
    [M.pencere(0.9, 1), 'a', 2.4, 1.4],
    [M.kilimDuvar(3), 'l', 1.6, 0.3],
    [M.pencere(0.9, 1), 'r', 1.9, 1.3],
    [M.tablo(0), 'r', -1.7, 1.5],
  ]);
  tavan(W, [
    [M.lamba(), 0.6, 0.4],
    [M.lamba(), -2.4, -0.6],
  ]);
  W.glow(-2.6, 0.6, -2.4, '#ff9a4a', 2.2);
});
oda('o_peynir', 'yayla', 'Peynirhane', kapi(YAYLA_EV[6], -1, 3.1), { w: 9.4, d: 7.2 }, 'tas', W => {
  W.put(M.shell({ w: 9.4, d: 7.2, wall: '#cfcabd', low: '#8f9690', floor: 'tas', trim: '#6a4632' }), 0, 0, { y: 0 });
  K(W, [
    [peynirRaf(), -3, -3.2, 0, [2.7, 0.6]],
    [peynirRaf(), 0, -3.2, 0, [2.7, 0.6]],
    [peynirRaf(), 4.3, 0.2, R90, [2.7, 0.6]],
    [O.kazan(), 3, -2.4, 0, 0.95],
    [M.tezgah(2.6, '#4f7f5a'), -0.8, -0.7, 0, [2.7, 0.85]],
    [M.fici(1), -4.1, -1.4, 0, 0.45],
    [M.fici(1), -4.1, -0.4, 0, 0.45],
    [M.kup(0.9, '#e6e2d4'), -4.1, 0.6, 0, 0.36],
    [M.cuval(), 3.9, 2.7, 0.4, 0.4],
    [M.tabure(), 1.6, 1.2, 0, 0.26],
    [M.saksi(1), -4, 2.8, 0, 0.3],
  ]);
  duvar(W, 9.4, 7.2, [
    [M.pencere(0.9, 0.9), 'l', 1.7, 1.4],
    [M.pencere(0.9, 0.9), 'r', 2.4, 1.5],
  ]);
  tavan(W, [
    [M.lamba(), -0.8, 0],
    [M.lamba(), 2.6, -0.6],
  ]);
  W.glow(3, 0.5, -1.8, '#ff9a4a', 2);
  E.duman(W, 3, 1.3, -2.4, '#ffffff', 0.5);
});
oda('o_dokuma', 'yayla', 'Dokuma Evi', kapi(YAYLA_EV[3], 0, 2.98), { w: 10, d: 7.4 }, 'ev', W => {
  W.put(M.shell({ w: 10, d: 7.4, wall: '#f6e6c8', low: '#b8443a', floor: 'tahta', trim: '#7a4f38' }), 0, 0, { y: 0 });
  K(W, [
    [M.dokuma(), -2.9, -2.4, 0.1, [2, 1.1]],
    [M.dokuma(), 0.2, -2.6, -0.1, [2, 1.1]],
    [M.dokuma(), 4.3, -0.4, R90, [2, 1.1]],
    [M.cark(), -3.6, 0.6, 0.8, 0.6],
    [yunSepet(), -4.4, -1.1, 0, 0.42],
    [yunSepet(), 1.9, -3, 0, 0.42],
    [yunSepet(), 2.7, -2.9, 1, 0.42],
    [M.masa(1.6, 0), 1.2, 0.9, 0, [1.7, 0.95]],
    [M.tabure(), -2.9, -1.2, 0, 0.26],
    [M.tabure(), 0.2, -1.4, 0, 0.26],
    [M.raf(1.8, 1), 4.0, -3.4, 0, [1.9, 0.5]],
    [M.sedir(2, 2), 4.46, 2.2, R90, [2.1, 0.95]],
    [P.rug('#7a4fc0'), -0.6, 1.8, L90, 0, { s: 1.6 }],
  ]);
  duvar(W, 10, 7.4, [
    [M.kilimDuvar(0), 'l', 1.8, 0.3],
    [M.kilimDuvar(1), 'l', -1, 0.3],
    [M.pencere(1, 1), 'a', -1.4, 1.6],
    [M.pencere(1, 1), 'a', 1.6, 1.6],
  ]);
  tavan(W, [
    [M.lamba(), -1.4, -0.8],
    [M.lamba(), 2.2, 0.8],
  ]);
});
// ---------------------------------------------------------------- Kaf Dağı
oda('o_vefa', 'kaf', "Vefa'nın Kulübesi", kapi(KAF_EV.vefa, 0, 3.7), { w: 8.4, d: 8.4, R: 4.2 }, 'gece', W => {
  W.put(M.round({ R: 4.2, h: 3.4, wall: '#f4efe0', wall2: '#5fb8a8', floor: '#b98a5f', trim: '#7a5fc0', dome: 0.45 }), 0, 0, { y: 0 });
  K(W, [
    [M.yatak(3), -2.7, -1.9, 0.5, [1.4, 2.2]],
    [M.teleskop(), 2.8, -1.9, -0.8, 0.5],
    [M.masa(1.4, 2), 0.3, -2.9, 0, [1.5, 0.95]],
    [M.sandalye('#7a4fc0'), 0.3, -1.9, PI, 0.26],
    [B.kitapYigin(0), -1.1, -3.4, 0.3, 0.36],
    [B.kitapYigin(1), 1.6, -3.3, 1, 0.36],
    [B.kitapYigin(2), -3.6, 0.3, 0.6, 0.36],
    [B.kitapYigin(1), 3.6, 0.2, 2, 0.36],
    [M.sofra(1), 0.2, 0.3, 0, 0.8],
    [M.minder(4 % 4), -0.9, 0.5, 0, 0],
    [M.minder(2), 1.3, 0.2, 0, 0],
    [M.saksi(1), 3.1, 1.9, 0, 0.3],
    [P.rug('#7a4fc0'), 0.2, 0.6, L90, 0, { s: 1.7 }],
  ]);
  for (const a of [2.3, 3.14, 4.0]) W.put(M.pencere(0.8, 1.1, '#c8f4ff'), S(a) * 4.12, C(a) * 4.12, { y: 1.4, ry: a + PI });
  tavan(W, [[M.lamba('#b8ffe6'), 0.2, 0.2, 2.7]]);
  B.isilti(W, 0, 0.6, 0, 3.2, 2.4, 24, '#ffe9a0', { s: 0.1 });
});
oda('o_hatira', 'kaf', 'Hatıra Salonu', kapi(KAF_EV.salon, 0, 2.3), { w: 15, d: 11 }, 'gece', W => {
  W.put(M.shell({ w: 15, d: 11, h: 4.6, wall: '#cfe6da', low: '#2f8f8a', floor: 'mermer', trim: '#f2c65a' }), 0, 0, { y: 0 });
  for (let i = 0; i < KURSU.length; i++) {
    const [x, z] = KURSU[i];
    W.put(kursu(i), x, z, { y: 0, col: 0.62 });
    fanus(W, x, z);
    if (i % 3 === 0) W.glow(x, 1.6, z, '#ffe9a0', 1.8, 0.5);
  }
  for (const s of [-1, 1]) for (const z of [-4.6, 4.2]) W.put(P.crystal('#7ff0c8', '#2f9f86', s > 0 ? 1 : 2, 0.45), s * 6.6, z, { y: 0, s: 1.2, col: 0.6 });
  W.put(P.rug('#2f8f86'), 0, 0.6, { y: 0, ry: L90, s: 2.4 });
  duvar(W, 15, 11, [
    [M.pencere(1.1, 1.6, '#b8ffe6'), 'a', -5, 1.7],
    [M.pencere(1.1, 1.6, '#e0c8ff'), 'a', 5, 1.7],
    [M.pencere(1.1, 1.6, '#ffe9a0'), 'l', -1, 1.8],
    [M.pencere(1.1, 1.6, '#c8e0ff'), 'r', -1, 1.8],
  ]);
  tavan(W, [
    [M.avize(), 0, 0, 3.9],
    [M.lamba('#b8ffe6'), -4.4, 0.6, 3.7],
    [M.lamba('#b8ffe6'), 4.4, 0.6, 3.7],
  ]);
  B.isilti(W, 0, 0.6, 0, 6.4, 3.4, 44, '#d8fff0', { s: 0.13 });
});
// fener odaları: [duvar, şerit, döşeme rengi, kapı uzaklığı katsayısı]
Object.assign(FENER, {
  ada: ['#ffffff', '#2f7fc0', 1, 2],
  derin: ['#f0d6a8', '#c8763a', 0, 2],
  yayla: ['#e8c090', '#b8443a', 3, 2],
  kaf: ['#eafaf0', '#2fae8c', 3, 2.4],
});
