// Şehirlerin yöresel dokusu: evler, zanaat köşeleri, oyun alanları. Bölgenin kendi serpiştirmesinden önce kurulur, ağaçlar etrafından dolaşır
import * as P from './props.js';
import * as X from './props2.js';
import * as Y from './yore.js';
import { rng, mixc, ss } from './kit.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  H = PI / 2;
/** oyun: ekibin durduğu yer ve baktığı yön. usta: zanaatkârın yeri. lezzet: yöre yemeği ikram eden kişi */
export const KYER = {
  koy: { oyun: [7.5, 20.5, -H], usta: [-5.1, -14.05, PI + 0.45], lezzet: [4.7, -7.7, -0.9] },
  ova: { oyun: [21.5, 9.4, PI], usta: [-5.2, 13.25, PI], lezzet: [-14.1, 0.3, 0] },
  teras: { oyun: [12.2, 25, -H], usta: [6.35, 9.6, 1.18], lezzet: [8.3, -9, -H] },
  vadi: { oyun: [-2.2, -8.6, 0], usta: [8.35, 31.6, -H], lezzet: [6.2, 23.3, -H] },
  magara: { oyun: [-7.6, 17.2, 0], usta: [16.6, 0, H], lezzet: [8.5, 21.2, -0.3], usta2: [-16.9, 1.2, -H] },
  doruk: { oyun: [-4.6, 40, H], usta: [10.75, 22.35, 0.85], lezzet: [20.1, 12.8, H] },
  kale: { oyun: [-8.8, 18.2, H], usta: [7.35, 22.4, -H], lezzet: [6.1, 31.4, -H] },
  liman: { oyun: [18.2, 5.4, PI], usta: [-25.7, -4.6, -H - 0.2], lezzet: [-17.3, -0.6, 0] },
  orman: { oyun: [3.6, -14.5, -H], usta: [3, -20.6, PI], lezzet: [-17.4, -6.4, 1.1] },
  bozkir: { oyun: [-10, -7.5, H], usta: [-12.5, 22.45, PI], lezzet: [6.2, 4.6, -H], asik: [5.4, -26.4, -H] },
};
const EKBOS = {
  orman: [
    [3, -22.6, 3],
    [-20.2, -7.3, 3.4],
  ],
  kale: [
    [6.4, 21.2, 3],
    [-8, 5.6, 5],
  ],
  teras: [[8.4, -31, 6.5]],
  liman: [
    [-17, -12.8, 3.6],
    [-28.4, -4.4, 4.5],
  ],
  bozkir: [[4.6, -26.4, 2.4]],
  doruk: [[10.6, 38.2, 2.6]],
  vadi: [
    [-16.8, -1.2, 2.4],
    [9, 32, 3],
  ],
  magara: [[-17.4, 1.6, 2.2]],
};
/** yan yana duracak ekip ve kalabalık için boş tutulan daireler [x, z, r] */
const BOS = {
  koy: [[6.5, 20.5, 5]],
  ova: [
    [21.5, 8.6, 4.6],
    [-13, 27, 8.5],
  ],
  teras: [[11, 25, 5]],
  vadi: [[-2.2, -7.4, 4.8]],
  magara: [[-7.6, 18.6, 4]],
  doruk: [[-3.4, 40, 4.6]],
  kale: [[-7.6, 18.2, 4.6]],
  liman: [[18.2, 4.6, 4.4]],
  orman: [[-0.2, -14.5, 4.2]],
  bozkir: [[-10, -7.5, 5]],
};
/** otsuz zemin [x, z, r]: döşemeler; oyun alanları (BOS'un ilki) çiğnenmiş toprak olur */
const CIM = {
  teras: [
    [8.4, -31.4, 4.4],
    [8.3, 10.4, 1.7],
  ],
  kale: [[-8, 5.6, 1.9]],
  bozkir: [
    [-10, -7.5, 4],
    [-12.5, 20.9, 1.5],
    [4.4, -26.4, 1],
  ],
  doruk: [],
  koy: [],
  ova: [],
  vadi: [],
  magara: [],
  liman: [],
  orman: [[3, -21.4, 1.4]],
};
const TOP = {
  koy: '#c79a62',
  ova: '#cfa56c',
  teras: '#ddc9a0',
  vadi: '#d68a55',
  magara: '#4d3f86',
  doruk: '#dfe3f5',
  kale: '#5c477f',
  liman: '#c9ab7c',
  orman: '#a8824f',
  bozkir: '#d9b27a',
};
/** düzleştirilen zemin: [x, z, r, geçiş, kotu alınacak nokta x, z] */
const DUZ = {
  magara: [
    [29, 3.8, 4.2, 3, 25, 3.8],
    [-29.9, -0.4, 4.2, 3, -25, -0.4],
    [7.2, 16.9, 3.6, 2, 7.2, 21],
  ],
  teras: [
    [-6.6, 29, 3.2, 3, -2, 29],
    [-6.6, 36, 3.2, 3, -2, 36],
    [12.5, -5.5, 3.2, 4, 7, -5.5],
  ],
  doruk: [
    [7.2, 27.1, 3.2, 4, 9.5, 31],
    [-13.5, 35.5, 3.2, 4, -10, 32],
    [16.4, 18.8, 3.2, 4, 20, 22],
    [-4.2, 40, 4, 4, 0, 40],
    [21.5, 12.8, 2, 3, 24.5, 12.8],
  ],
  vadi: [
    [8.8, 19.5, 3.4, 3, 5, 19.5],
    [8.8, 37.5, 3.4, 3, 4, 37.5],
    [-2, -8, 4.4, 4, 2, -8],
  ],
  kale: [
    [8.4, 15, 3.2, 1.5, 3, 15],
    [-8.6, 33.5, 3.6, 3, -3, 33.5],
    [-9.8, -7, 3.6, 3, -3, -7],
    [9.8, -8, 3.6, 3, 3, -8],
  ],
  orman: [
    [-13.2, -13.6, 3.2, 4, -8, -13.6],
    [-12.8, -35, 3.2, 4, -7, -35],
    [0, -14.5, 5.4, 4, -4, -14.5],
  ],
  liman: [
    [-7, -32, 3.6, 4, -7, -28],
    [-20, -32.4, 3.6, 4, -20, -28],
    [-28.4, -4.4, 3.6, 3, -26, 0],
  ],
  bozkir: [
    [-10, -7.5, 4.6, 4, -4, -7.5],
    [8.4, 13, 3, 3, 4, 13],
    [8.8, 20.2, 3, 3, 4.5, 20],
  ],
  koy: [
    [24.5, -6.4, 3.2, 3, 24.5, -2],
    [32, -6.8, 3.2, 3, 32, -2],
    [7, -14, 3, 3, 3, -14],
    [7, -21, 3, 3, 3, -21],
  ],
  ova: [
    [-24.3, -3.8, 3.6, 3, -24.3, 1],
    [-17.7, -4.4, 3.6, 3, -17.7, 1],
    [-11, -4.2, 3.6, 3, -11, 1],
    [-17.4, 15, 3.6, 3, -17.4, 10],
    [-10.6, 15, 3.6, 3, -10.6, 10],
  ],
};
/** yapı: köşelerin en yükseğine oturur, temeli eğimi kapatır */
const EV = {
  trakya: [6.2, 5.3],
  ege: [5.9, 4.7],
  kapadokya: [5.4, 4.5],
  mardin: [6.3, 5],
  erzurum: [5.8, 4.8],
  karadeniz: [6.2, 5],
  canti: [5.9, 5],
  kerpic: [5.5, 4.6],
  ev: [5.2, 4.8],
  konak: [6.6, 5.4],
};
const F = {
  trakya: Y.trakyaEv,
  ege: Y.egeEv,
  kapadokya: Y.kapadokyaEv,
  mardin: Y.mardinEv,
  erzurum: Y.erzurumEv,
  karadeniz: Y.karadenizEv,
  canti: Y.cantiEv,
  kerpic: Y.kerpicEv,
  ev: P.house,
  konak: P.house,
};
const kur = {
  koy(K) {
    K.ev('ev', 24.5, -6.4, 0, { c: '#fff6e2', shut: '#c8553a', seed: 21, door: '#8f3f34' });
    K.ev('ev', 32, -6.8, 0, { c: '#f3dcc0', roof: '#c9603f', shut: '#4f7f5a', seed: 22, door: '#3f6f5a' });
    K.ev('ev', 25, 8, PI, { c: '#fbead0', roof: '#d9674c', shut: '#3f7fa8', seed: 23 });
    K.ev('ev', 7, -14, -H, { c: '#f6e3cf', shut: '#a8503a', seed: 24, door: '#a8503a' });
    K.ev('ev', 7, -21.3, -H, { c: '#fff6e2', roof: '#c9603f', shut: '#5f7f4a', seed: 25 });
    K.k(Y.dokumaTezgah(), -5.5, -14.9, 0.45, { box: [2.7, 0.9] });
    K.k(Y.tabure(), -5.1, -14.05, 0, {});
    K.k(Y.ip(4.6, 1), -7.2, -17.6, 0.2, { uc: 4.6 });
    K.k(Y.ip(4.2, 0), 28.3, -10.6, 0, { uc: 4.2 });
    K.k(Y.tandir(), 5.4, -9.3, -0.5, { col: 0.9 });
    K.k(Y.sofra(1), 4.2, -10.9, 0, { col: 0.55 });
    K.k(Y.kagni(), 5.6, -26.6, 0.4, { col: 1.1 });
    K.k(Y.odun(0), 9.2, -17.6, H, { col: 0.8 });
    K.k(Y.odun(1), 28.2, -8.6, 0, { col: 0.8 });
    K.k(Y.sedir(), 28.3, -3.9, 0, { box: [2.1, 0.8] });
    K.k(Y.sofra(0), 28.3, -2.8, 0, { col: 0.5 });
    K.sac(Y.kup, [
      [21, -4.1, 0],
      [20.6, -4.8, 1],
      [22, 6, 1],
      [4.6, -17.7, 0],
      [4.3, -24.6, 1],
      [35.6, -5, 0],
    ]);
    K.sak([
      [22.9, -3.6],
      [30.2, -4],
      [26.8, 5.2],
      [4.3, -12.4],
      [4.3, -19.6],
    ]);
    K.k(X.flama(9), 7.2, 26.2, 0, { uc: 9 });
    K.k(Y.sofra(2), 28.5, 5.2, 0, { col: 0.5 });
    K.k(X.balya(), 9.4, -25.2, 0.7, { col: 0.7 });
  },
  ova(K) {
    K.ev('trakya', -24.3, -3.8, 0, { seed: 1 });
    K.ev('trakya', -17.7, -4.4, 0, { c: '#f3f7ff', b: '#4f8f6a', seed: 2 });
    K.ev('trakya', -11, -4.2, 0, { b: '#c8553a', c: '#fff6ea', seed: 3 });
    K.ev('trakya', -17.4, 15, PI, { b: '#3f7fc0', c: '#fdf3e2', seed: 4 });
    K.ev('trakya', -10.6, 15, PI, { b: '#8f5fb0', c: '#fffaf0', seed: 5 });
    const r = rng(77);
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 7; j++)
        K.k(Y.aycicek((i * 3 + j) % 6), -20.2 + i * 1.75 + (r() - 0.5) * 0.4, 21.8 + j * 1.6 + (r() - 0.5) * 0.4, 0.7 + (r() - 0.5) * 0.5, {
          s: 0.92 + r() * 0.25,
          col: (i + j) % 2 ? 0 : 0.16,
        });
    K.k(Y.supurgeTezgah(), -5.2, 12.1, PI, { box: [2.9, 1.2] });
    K.k(Y.kagni(), -27.4, 14.6, 0.1, { col: 1.1 });
    K.k(X.yigin(), -23.2 + 2, 19, 0, { col: 1.1 });
    K.k(X.balya(), -4.6, 20.6, 0.6, { col: 0.7 });
    K.k(X.balya(), -3.6, 22.4, 1.4, { col: 0.7 });
    K.k(X.flama(9), 21.5, 12.6, 0, { uc: 9 });
    K.k(Y.sofra(2), -14.3, 11.3, 0, { col: 0.5 });
    K.k(Y.sofra(1), -14.1, -1.1, 0, { col: 0.5 });
    K.sac(Y.kup, [
      [-21, -0.6, 0],
      [-15, 0.1, 1],
      [-7.3, -1.2, 0],
      [-14, 11.9, 1],
    ]);
    K.sak(
      [
        [-26, -0.9],
        [-22.9, -0.9],
        [-16.2, -1.5],
        [-9.6, -1.4],
        [-19, 12.1],
        [-9, 12.1],
      ],
      '#e8443a',
    );
    K.k(Y.ip(4.4, 0), -21, -8.2, 0, { uc: 4.4 });
    K.k(P.fence(3), -12.4, -8.2, 0, {});
    K.k(Y.odun(0), -16.8, -8.6, 0, { col: 0.7 });
  },
  teras(K) {
    K.ev('ege', 12.5, -5.5, -H, { seed: 1 });
    K.ev('ege', 9.3, 4.3, -H, { b: '#3f9fb0', seed: 2, cc: '#b84fc0' });
    K.ev('ege', 9.8, 16.4, -H, { seed: 3, cc: '#f05f8f' });
    K.ev('ege', -6.6, 29, H, { b: '#2f7fc0', seed: 4 });
    K.ev('ege', -6.6, 36, H, { b: '#3f9f8f', seed: 5, cc: '#b84fc0' });
    K.k(Y.zeytinTasi(), 8.3, 10.4, 0, { col: 1.55 });
    K.k(Y.tiyatro(), 8.4, -32.6, 0, { y: K.W.T.h(8.4, -31) });
    for (let i = 0; i <= 12; i++) {
      const a = H + (PI * i) / 12,
        y = 4.7;
      K.W.collide(8.4 + S(a) * y, -32.6 + C(a) * y + 0.2, 1.5);
    }
    for (const s of [-1, 1]) K.W.collide(8.4 + s * 2.9, -29.5, 0.5);
    K.sac(
      Y.kup,
      [
        [6.3, 11.8, 1],
        [6.9, 12.6, 0],
        [11, 1, 0],
        [-4.6, 32.6, 1],
        [-4.2, 25.5, 0],
        [10.6, -11.7, 1],
      ],
      '#c8754a',
    );
    K.sak(
      [
        [6.5, 2.9],
        [6.5, 5.9],
        [7, 14.6],
        [10, -4],
        [10, -7.3],
        [-4.1, 30.6],
        [-4.1, 34.4],
        [-4.1, 37.6],
      ],
      '#e8443a',
    );
    K.k(Y.sofra(2), 9, -11.2, 0, { col: 0.5 });
    K.k(Y.sedir('#2f7fc0'), 10.1, -9.9, -H, { col: 0.7 });
    for (const [x, z, v] of [
      [14.5, 9.5, 0],
      [12.5, 11.5, 1],
      [15.4, 4, 2],
      [-9.8, 25, 0],
      [15.5, -1.6, 1],
      [5.2, -21.2, 0],
      [1.4, -28.2, 2],
    ])
      K.k(P.trees.zeytin(v), x, z, v * 2, { col: 0.4, s: 1.15 });
    K.k(X.asma(0), 14.5, 30.5, 0.4, { col: 0.5 });
    K.k(X.flama(8), 14.2, 25, H, { uc: 8 });
    K.k(Y.ip(4, 2), -10, 32.5, H, { uc: 4 });
  },
  vadi(K) {
    K.ev('kapadokya', 8.8, 19.5, -H, { seed: 1 });
    K.ev('kapadokya', 8.8, 37.5, -H, { seed: 2, k: '#3f6f8f' });
    K.k(Y.guvercinlik(), -22.4, -4.2, 0, { col: 2.5 });
    K.k(Y.testiAgac(), -16.8, -1.2, 0, { col: 0.4 });
    K.k(Y.cark(), 7.5, 31.6, -H, { col: 0.42 });
    K.k(Y.tabure('#a8593a'), 8.35, 31.6, 0, {});
    K.k(Y.comlekRaf(), 10, 32, -H, { box: [2.6, 0.7] });
    K.sac(
      Y.kup,
      [
        [6.2, 30, 0],
        [9.6, 33.9, 1],
        [6.3, 16.6, 1],
        [6.1, 40.8, 0],
        [-14.9, -0.4, 1],
        [-18.6, 0.2, 0],
        [-6.8, -11.6, 1],
      ],
      '#b8593a',
    );
    K.sak(
      [
        [6.2, 18.7],
        [6.2, 21.9],
        [6.2, 36.7],
      ],
      '#f0a03a',
    );
    K.k(Y.sofra(1), 5.7, 24.7, 0, { col: 0.5 });
    K.k(X.asma(0), 11.4, 25, 0, { col: 0.5 });
    K.k(X.asma(1), 14, 25.6, 0, { col: 0.5 });
    K.k(X.asma(2), 11.8, 27, 0, { col: 0.5 });
    K.k(Y.minder('#8f5fb0'), -6.8, -5.9, 0.5, {});
    K.k(Y.minder('#e8a04a'), -6.4, -7.4, 1, {});
    K.k(Y.minder('#c8392f'), -6.9, -8.8, 1.4, {});
    K.k(X.flama(8), -2.2, -12.6, 0, { uc: 8 });
  },
  magara(K) {
    K.ev('mardin', 7.2, 16.9, 0, { seed: 1 });
    K.ev('mardin', 29, 3.8, -H, { seed: 2, k: '#3f5f8f' });
    K.ev('mardin', -29.9, -0.4, H, { seed: 3, k: '#7a3f34' });
    K.k(Y.telkariTezgah(), 17.6, 0, H, { box: [2.1, 0.9] });
    K.k(Y.tabure('#3a3558'), 16.6, 0, 0, {});
    K.k(Y.bakirci(), -17.6, 1.9, -H, { col: 1.1 });
    K.k(Y.fenerDizi(8), 0, 20.4, 0, { uc: 8 });
    K.k(Y.fenerDizi(7), 23.8, -5.2, 0, { uc: 7 });
    K.k(Y.fenerDizi(7), -25.4, 4.4, 0, { uc: 7 });
    K.k(Y.fenerDizi(7), -7.6, 14.2, 0, { uc: 7 });
    K.sac(
      Y.kup,
      [
        [10.6, 20, 1],
        [4.2, 19.9, 0],
        [26.9, 7.4, 0],
        [-27, 3, 1],
        [15.8, -2, 0],
      ],
      '#b87a4a',
    );
    K.k(Y.sofra(0), 9.3, 20.1, 0, { col: 0.5 });
    K.k(Y.minder('#5f3f9f'), -11, 19.4, 0.8, {});
    K.k(Y.minder('#c8392f'), -11.4, 17.9, 1.2, {});
    K.k(Y.sedir('#5f3f9f'), 27, -0.8, -H, { col: 0.7 });
    K.W.glow(16.8, K.W.T.h(17.6, 0) + 1, 0.8, '#ffc46a', 1.6);
  },
  doruk(K) {
    K.ev('erzurum', 7.2, 27.1, 0.74, { seed: 1 });
    K.ev('erzurum', -13.5, 35.5, 2.67, { seed: 2, k: '#3f5f7a' });
    K.ev('erzurum', 16.4, 18.8, 0.86, { seed: 3, k: '#4f6f4a' });
    K.k(Y.oltuTezgah(), 11.5, 23, 0.85, { box: [2, 0.9] });
    K.k(Y.tabure('#3f5f7a'), 10.75, 22.35, 0, {});
    K.k(Y.semaver(), 10.6, 38.2, -2.36, { box: [1.8, 1] });
    K.k(Y.tabure(), 9.2, 38.5, 0, { col: 0.22 });
    K.k(Y.tabure(), 10.2, 36.8, 0, { col: 0.22 });
    K.k(Y.tabure(), 11.9, 38.9, 0, { col: 0.22 });
    K.k(Y.kizak(), -3.2, 29.6, 1.1, { col: 0.9 });
    K.k(Y.kizak('#2f5f8f'), -8, 25.8, 0.9, { col: 0.9 });
    K.k(Y.cag(), 21.5, 12.8, H, { box: [2.2, 1.3] });
    K.k(Y.odun(0), 3.6, 28.8, 0.74, { col: 0.8 });
    K.k(Y.odun(1), -17.6, 34.6, 2.67, { col: 0.8 });
    K.k(Y.odun(0), 13.2, 21.8, 0.86, { col: 0.8 });
    K.W.glow(21.5, K.W.T.h(21.5, 12.8) + 0.8, 12.8, '#ff9a4a', 2);
    K.k(P.brazier(1), -0.9, 43.4, 0, { col: 0.5 });
    K.k(X.flama(8), -8.4, 40, H, { uc: 8 });
    K.k(Y.sofra(0), -7.2, 44, 0, { col: 0.5 });
  },
  kale(K) {
    K.ev('konak', 8.4, 15, -H, { w: 5.6, d: 4.2, c: '#b8503f', roof: '#a8503f', shut: '#f0dcb4', wood: '#5a3426', seed: 31, door: '#5a3426' });
    K.ev('konak', -8.6, 33.5, H, { w: 5.6, d: 4.2, c: '#e0b04a', roof: '#a8503f', shut: '#7a3f2a', wood: '#5a3426', seed: 32, door: '#7a3f2a' });
    K.ev('konak', -9.8, -7, H, { w: 5.6, d: 4.2, c: '#f3ead8', roof: '#8f4a3f', shut: '#3f6f8f', wood: '#4a3028', seed: 33, door: '#3f6f8f' });
    K.ev('konak', 9.8, -8, -H, { w: 5.6, d: 4.2, c: '#7fa08f', roof: '#8f4a3f', shut: '#f3ead8', wood: '#4a3028', seed: 34, door: '#4a3028' });
    K.k(Y.ebruTekne(), 6.3, 22.4, -H, { box: [1.9, 1.2] });
    K.k(Y.fiskiye(), -8, 5.6, 0, { col: 1.8 });
    for (const [x, z, v, ry] of [
      [-12.3, 5.6, 0, H],
      [-8, 8.7, 1, 0],
      [-8, 2.6, 2, 0],
      [7.4, 5.6, 3, H],
      [10, 5.6, 1, H],
      [4.6, 36, 0, H],
      [-4.4, 30.6, 2, H],
      [5, -14.6, 3, H],
      [-5, -14.6, 0, H],
    ])
      K.k(Y.laleTarh(v), x, z, ry, { box: [2.7, 1.2] });
    K.k(Y.sedir('#2f5f8f'), 5, 12.8, -H, { col: 0.6 });
    K.k(X.flama(8), -13, 18.2, H, { uc: 8 });
    K.k(Y.tezhip(), 6.4, 19.9, -H, { col: 0.7 });
    K.sak(
      [
        [5.3, 14.8],
        [5.3, 17.6],
        [-5.5, 32],
        [-5.5, 35.2],
      ],
      '#d8428f',
    );
    K.k(Y.sofra(2), 4.9, 32.8, 0, { col: 0.5 });
  },
  liman(K) {
    K.ev('karadeniz', -7, -32, 0, { seed: 1 });
    K.ev('karadeniz', -20, -32.4, 0, { seed: 2, k: '#c8553a' });
    K.ev('karadeniz', -17, -21.3, PI, { seed: 3, k: '#3f6f9f' });
    K.ev('karadeniz', -24.4, -20.9, PI, { seed: 4, k: '#7a4f38' });
    K.k(Y.serender(), -17, -12.8, 0.1, { box: [3, 2.8] });
    const W = K.W,
      r = rng(41);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 7; i++) {
        const x = -39.5 + i * 4.6 + (j % 2) * 1.1,
          z = -38.6 - j * 1.9;
        if (Math.abs(x) < 4 || W.T.pd(x, z) < 2.5) continue;
        K.k(Y.cayOcagi(4, (i + j) % 3), x, z, (r() - 0.5) * 0.08, { y: W.T.h(x, z) - 0.06, rx: 0, egim: 1 });
        if (j < 2) for (const e of [-1.4, 0, 1.4]) W.collide(x + e, z, 0.5);
      }
    K.k(Y.balikTez(), -17.3, 0.7, 0, { box: [3.2, 1.5] });
    K.k(Y.takaYapim(), -28.4, -4.4, 0.1, { box: [2.6, 6] });
    K.k(X.flama(8), 18.2, 7.7, 0, { uc: 8 });
    K.k(Y.odun(0), -13.2, -31.2, H, { col: 0.8 });
    K.k(Y.odun(1), -20.7, -17.1, 0, { col: 0.8 });
    K.sac(
      Y.kup,
      [
        [-3.4, -30.4, 0],
        [-23.7, -29.4, 1],
        [-13.2, -23.2, 0],
      ],
      '#8f6a4a',
    );
    K.sak(
      [
        [-9.6, -29],
        [-5.4, -29],
        [-21.9, -29.4],
        [-16, -24.3],
        [-23.4, -23.9],
      ],
      '#5f7fd8',
    );
    K.k(Y.ip(4.4, 0), -25.6, -34.6, 0.2, { uc: 4.4 });
    for (const [x, z, v] of [
      [-2.9, -34.5, 0],
      [-11, -36.6, 1],
      [-27, -36.4, 2],
      [-13.4, -19.2, 0],
    ])
      K.k(P.trees.findik(v), x, z, v, { col: 0.5 });
  },
  orman(K) {
    K.ev('canti', -13.2, -13.6, H, { seed: 1 });
    K.ev('canti', -12.8, -35, H, { seed: 2, k: '#3f7f6a' });
    K.k(Y.perde(), 3.9, -14.5, -H, { box: [4.2, 2.3] });
    for (const [x, z] of [
      [-1.2, -16.2],
      [-1.2, -12.8],
      [-2.7, -14.5],
    ])
      K.k(X.bank(), x, z, H, { col: 0.5 });
    for (const [i, [x, z]] of [
      [-19.6, -8.6],
      [-20.8, -7.6],
      [-19.2, -6.7],
      [-20.6, -5.6],
      [-21.8, -9],
    ].entries())
      K.k(Y.kovan(['#f0c04a', '#5fa8d8', '#e87f5a', '#8fc26a', '#ffffff'][i]), x, z, 0.9 + i * 0.12, { col: 0.5 });
    K.k(Y.oymaTezgah(), 3, -21.8, PI, { box: [2.2, 0.9] });
    K.k(Y.odun(0), -15.6, -18, 0, { col: 0.8 });
    K.k(Y.odun(1), -15.3, -30.5, 0, { col: 0.8 });
    K.k(Y.odun(0), 6.4, -21.4, 0.2, { col: 0.8 });
    K.k(X.kutuk(0), 5.6, -24 + 1.5, 1.2, {});
    K.sak(
      [
        [-10.3, -15.4],
        [-10.3, -11.4],
        [-9.9, -36.8],
      ],
      '#f28fb0',
    );
    K.k(Y.sofra(2), -9.4, -31, 0, { col: 0.5 });
    K.sac(
      Y.kup,
      [
        [-10.6, -9.9, 1],
        [-10, -39, 0],
      ],
      '#a8764a',
    );
    K.k(Y.fenerDizi(6, 1), -0.4, -10.6, 0, { uc: 6 });
    K.k(Y.fenerDizi(6, 1), -0.4, -18.5, 0, { uc: 6 });
  },
  bozkir(K) {
    K.ev('kerpic', 7.8, -11.8, -H, { seed: 1 });
    K.ev('kerpic', 7.8, -4.4, -H, { seed: 2, k: '#3f7f5a' });
    K.ev('kerpic', 8.4, 13, -H, { seed: 3, k: '#a8503a' });
    K.ev('kerpic', 8.8, 20.2, -H, { seed: 4 });
    K.ev('kerpic', -5.2, 19.6, H, { seed: 5, k: '#c8803a' });
    K.k(Y.semahane(), -10, -7.5, 0, {});
    for (let i = 0; i < 9; i++) {
      const a = -H + (i - 4) * 0.36;
      K.k(Y.minder(i % 2 ? '#c8392f' : '#27608f'), -10 + S(a) * 4.5, -7.5 + C(a) * 4.5, a, { s: 0.85 });
    }
    K.k(Y.kece(), -12.5, 20.9, PI, { col: 1.0 });
    K.k(Y.ip(4.6, 1), -10.2, 25.9, 0.1, { uc: 4.6 });
    K.k(Y.kagni(), 6.4, 26, -0.3, { col: 1.1 });
    K.k(Y.minder('#c8392f'), 5.4, -26.4, 0, {});
    K.k(P.rug(), 4.4, -26.4, H, { s: 1.1 });
    K.sac(
      Y.kup,
      [
        [5, -8.1, 0],
        [5.4, -15.4, 1],
        [5.7, 16.6, 0],
        [-2.3, 23, 1],
        [5.6, 9.7, 1],
      ],
      '#c07a50',
    );
    K.sak(
      [
        [5.2, -10.7],
        [5.2, -3.3],
        [5.8, 14.2],
        [6.2, 21.4],
      ],
      '#f0a03a',
    );
    K.k(Y.sofra(1), 5, 3.4, 0, { col: 0.5 });
    K.k(X.balya(), 8.6, 8.5, 0.4, { col: 0.7 });
    K.k(X.balya(), 9.7, 9.5, 1.2, { col: 0.7 });
    K.k(X.cadir('#27608f'), -13.5, -14.6, 0.9, { col: 2.6 });
    K.k(X.oba(), -17.5, 21, 0, { col: 0.8 });
  },
};
/** zemin kotu: bölgenin yüksekliği ve önceki düzlükler */
const kot = (Z, x, z) => {
  let h = Z.h(x, z);
  const ss = (a, b, v) => {
    let t = (v - a) / (b - a);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return t * t * (3 - 2 * t);
  };
  for (const f of Z.flats || []) {
    const d = f.w ? Math.max(Math.abs(x - f.x) - f.w / 2, Math.abs(z - f.z) - f.d / 2) : Math.hypot(x - f.x, z - f.z);
    h += (f.h - h) * (1 - ss(f.w ? 0 : f.r, (f.w ? 0 : f.r) + (f.fall ?? 6), d));
  }
  return h;
};
class Kur {
  constructor(W, id) {
    this.W = W;
    this.id = id;
  }
  /** eşya: uc verilirse iki ucundaki direklere çarpışma konur */
  k(g, x, z, ry, o = {}) {
    const { uc, egim, ...q } = o,
      W = this.W;
    W.put(g, x, z, { ...q, ry });
    if (W.alan?.(x, z)) {
      (W.kulDis = W.kulDis || []).push([x, z]);
      return;
    }
    if (uc) for (const s of [-1, 1]) W.collide(x + (s * C(ry) * uc) / 2, z - (s * S(ry) * uc) / 2, 0.14);
  }
  ev(t, x, z, ry, o = {}) {
    const W = this.W,
      [w, d] = EV[t],
      c = C(ry),
      s = S(ry);
    let y = -99,
      m = 0;
    for (const u of [-0.45, 0.45])
      for (const v of [-0.45, 0.45]) {
        const h = W.T.h(x + u * w * c + v * d * s, z - u * w * s + v * d * c);
        y = Math.max(y, h);
        m += h / 4;
      }
    if (W.alan?.(x, z)) {
      (W.kulDis = W.kulDis || []).push([x, z]);
      return;
    }
    W.put(F[t](o), x, z, { y: Math.max(m, y - 0.22), ry, box: [w, d] });
  }
  sac(f, L, c) {
    for (const [x, z, v] of L) this.k(c ? f(v, c) : f(v), x, z, x, { col: 0.36, s: 0.8 + (Math.abs(x * 7 + z) % 1) * 0.3 });
  }
  sak(L, c) {
    L.forEach(([x, z], i) => this.k(Y.saksi(c, i % 3), x, z, i, { col: 0.2, s: 1.15 }));
  }
}
export function kultur(Z) {
  for (const id in kur) {
    const q = Z[id];
    const p0 = q.paint,
      tp = TOP[id],
      [mx, mz, mr] = BOS[id][0];
    q.paint = (x, z, h, ny, c, e) => {
      const o = p0 ? p0(x, z, h, ny, c, e) || {} : {};
      let g = 1;
      for (const [a, b, r] of CIM[id]) g = Math.min(g, ss(r - 0.3, r + 0.5, Math.hypot(x - a, z - b)));
      const u = Math.hypot(x - mx, z - mz) + (e.n2 - 0.5) * 1.6,
        m = 1 - ss(mr - 2.6, mr - 0.6, u);
      if (g >= 1 && m <= 0) return o;
      const gr = o.g ?? ss(0.72, 0.86, ny) * ss(0.2, 1.3, e.pd);
      return { ...o, c: m > 0 && id !== 'bozkir' ? mixc(o.c || c, mixc(tp, '#6b4a3a', e.n2 * 0.2), m * 0.85) : o.c || c, g: gr * g * (1 - m) };
    };
    q.flats = q.flats || [];
    for (const [x, z, r, fall, hx, hz] of DUZ[id] || []) q.flats.push({ x, z, r, fall, h: kot(q, hx, hz) });
    const b0 = q.build;
    q.build = W => {
      if (!W.arena) {
        const n = [W.boxes.length, W.cols.length];
        const k = KYER[id];
        W.rez = [...(BOS[id] || []), [k.usta[0], k.usta[1], 2.4], [k.lezzet[0], k.lezzet[1], 1.6], ...(EKBOS[id] || [])];
        const K = new Kur(W, id);
        kur[id](K);
        W.kul = { b: [n[0], W.boxes.length], c: [n[1], W.cols.length] };
      }
      b0.call(q, W);
    };
  }
}
