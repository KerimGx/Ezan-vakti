// İkinci Kitap'ın insanları: uzak diyarların bekçileri, halkları ve anılardaki gençlik hâlleri. Ortak iskelet people.mjs'te.
import { person, defs } from './people.mjs';
import { v, hex } from './sdf.mjs';
import { koni } from './tur.mjs';
export { defs };
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  add = v.add;
const ALTIN = '#f0c45a',
  AHSAP = '#9a6a42';
/** kısa parça açıcı: ayrıntılar ince hücrede çizilir */
const parca = (m, ad, cell, f) => {
  m.part(ad, { cell });
  f();
};
/** elde ya da sırtta taşınan küçük fener */
function fener(m, b, c, k, metal, isik, em = 1) {
  koni(m, b, add(c, [0, 0.045 * k, 0]), add(c, [0, 0.085 * k, 0]), 0.056 * k, 0.022 * k, metal, { gl: 0.7 });
  koni(m, b, add(c, [0, -0.075 * k, 0]), add(c, [0, -0.045 * k, 0]), 0.05 * k, 0.054 * k, metal, { gl: 0.7 });
  m.ball(b, c, [0.042 * k, 0.05 * k, 0.042 * k], isik, { em, k: 0, cs: 0.003 });
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * (PI / 2);
    m.cap(b, add(c, [S(a) * 0.045 * k, 0.05 * k, C(a) * 0.045 * k]), add(c, [S(a) * 0.045 * k, -0.05 * k, C(a) * 0.045 * k]), 0.008 * k, 0.008 * k, metal, { k: 0 });
  }
  m.torus(b, add(c, [0, 0.105 * k, 0]), 0.024 * k, 0.0075 * k, metal, { rot: [90, 0, 0], k: 0 });
}
/** örme sırt sepeti, içi dolu */
function sepet(m, renk, dolu, r = 0.115) {
  parca(m, 'sepet', 0.02, () => {
    koni(m, 'chest', [0, 0.47, -0.245], [0, 0.735, -0.255], r * 0.8, r * 1.12, renk, { yum: 0.012 });
    m.torus('chest', [0, 0.735, -0.255], r * 1.1, 0.018, '#8a5f38', { k: 0 });
  });
  m.tint((x, y, z) => (y < 0.72 && S(y * 150) * S(Math.atan2(x, z + 0.25) * 11) > 0.12 ? [...hex('#8a5f38'), 0.75] : null));
  parca(m, 'kayis', 0.0165, () => {
    for (const s of [1, -1])
      m.chain(
        'chest',
        [
          [s * 0.075, 0.745, -0.15],
          [s * 0.088, 0.8, -0.03],
          [s * 0.095, 0.7, 0.115],
          [s * 0.115, 0.56, 0.105],
        ],
        [0.016, 0.018, 0.016, 0.014],
        '#7a5236',
        { k: 0.004 },
      );
  });
  parca(m, 'yuk', 0.019, dolu);
}
/** uzun etekli giysinin önüne oturan bel önlüğü: giysinin biçimini izler */
function belOnlugu(m, renk, kenar) {
  parca(m, 'onluk', 0.0225, () => {
    m.cap('etek', [0, 0.44, 0], [0, 0.16, 0], 0.163, 0.213, renk, { k: 0.02 });
    m.box('etek', [0, 0.3, -0.24], [0.5, 0.6, 0.32], 0.02, '#000', { neg: 1, k: 0.01 }).box('etek', [0, 0.09, 0], [0.5, 0.13, 0.5], 0.03, '#000', { neg: 1, k: 0.01 });
    for (const s of [1, -1]) m.box('etek', [s * 0.44, 0.2, 0.1], [0.3, 0.215, 0.4], 0.04, '#000', { neg: 1, k: 0.01 });
  });
  m.tint((x, y, z) => (y < 0.25 || Math.abs(x) > 0.125 ? [...hex(kenar), 1] : null));
}
const cicekler = (m, b, L) =>
  parca(m, 'cicek', 0.0145, () => {
    for (const [p, r, c] of L) {
      for (let i = 0; i < 5; i++) m.ball(b, add(p, [S(i * 1.257) * r * 0.62, C(i * 1.257) * r * 0.62, 0]), [r * 0.46, r * 0.46, r * 0.3], c, { k: 0.003, cs: 0.002 });
      m.ball(b, add(p, [0, 0, r * 0.22]), r * 0.3, '#ffe07a', { k: 0, cs: 0.002 });
    }
  });

// ---- bekçiler ----
person('beste', {
  hair: '#5a3420',
  style: 'short',
  hat: 'esarp',
  hatC: '#57bfd6',
  hatC2: '#ffffff',
  hatC3: '#ff8ab8',
  fs: 12,
  skin: '#eebd92',
  top: '#fffaf0',
  top2: '#3f8fd0',
  tunik: [0.15, 0.215],
  tunC: '#57bfd6',
  bottom: '#eaf4fa',
  vest: '#3f8fd0',
  vest2: '#ffe9b0',
  sash: '#ff8ab8',
  shoe: '#c98a5a',
  staff: '#7fe8f0',
  iris: '#2f8f9f',
  browC: '#5a3420',
  eye: 'lady',
  ek(m, { hy }) {
    // asasının başında rüzgâr çanı: çıta ve dört boru
    parca(m, 'can', 0.0135, () => {
      m.bone('lamp', 'armR2', [-0.262, 1.2, 0.1]);
      m.cap('armR2', [-0.375, 1.19, 0.1], [-0.15, 1.19, 0.1], 0.012, 0.012, AHSAP, { k: 0 });
      for (let i = 0; i < 4; i++) {
        const x = -0.365 + i * 0.069,
          L = [0.1, 0.15, 0.12, 0.17][i];
        m.cap('lamp', [x, 1.19, 0.1], [x, 1.145, 0.1], 0.0065, 0.0065, '#e8dcc0', { k: 0 }).cap(
          'lamp',
          [x, 1.145, 0.1],
          [x, 1.145 - L, 0.1],
          0.0155,
          0.0155,
          ['#ffd98a', '#8fe0e8', '#ffc0d8', '#ffffff'][i],
          { gl: 1, k: 0, em: 0.12 },
        );
      }
      // deniz kabuğu kolye
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.3;
        m.ball('chest', [S(a) * 0.165, 0.7 - C(a) * 0.045, C(a) * 0.165], i === 3 ? [0.03, 0.026, 0.016] : [0.016, 0.016, 0.012], i === 3 ? '#ffd0dc' : '#ffffff', {
          gl: 0.8,
          k: 0,
        });
      }
    });
    cicekler(m, 'head', [
      [[0.205, hy + 0.16, 0.165], 0.046, '#ff6fb0'],
      [[0.255, hy + 0.09, 0.13], 0.036, '#ff9ac8'],
    ]);
  },
}); // İmbat Adası: rüzgâr çanlarının bekçisi
person('halit', {
  hair: '#b8aea4',
  style: 'bald',
  fat: 0.75,
  hat: 'takke',
  hatC: '#8a6a4c',
  hatC2: '#e8b060',
  skin: '#c98f62',
  beard: 0.35,
  mustache: 2,
  beardC: '#c4bab0',
  top: '#e0c49a',
  top2: '#a8683c',
  sleeve: 'short',
  bottom: '#6a5442',
  salvar: 1,
  boots: 1,
  shoe: '#4f3a2c',
  sash: '#b8472f',
  iris: '#6a4a2a',
  browC: '#a89e94',
  eye: 'sleepy',
  ek(m, { hy, w }) {
    // sırtında tokmak, kuşağında keski, alnında mum
    parca(m, 'alet', 0.0175, () => {
      m.cap('chest', [0.15, 0.42, -0.235], [-0.17, 0.86, -0.215], 0.022, 0.022, AHSAP, { k: 0 });
      m.box('chest', [-0.185, 0.885, -0.212], [0.105, 0.065, 0.065], 0.02, '#a49a90', { k: 0, rot: [0, 0, 36] });
      m.cap('hips', [-0.13 * w, 0.52, 0.13], [-0.15 * w, 0.37, 0.14], 0.015, 0.013, '#c8ccd0', { gl: 0.8, k: 0 }).cap(
        'hips',
        [-0.13 * w, 0.52, 0.13],
        [-0.125 * w, 0.565, 0.128],
        0.021,
        0.021,
        AHSAP,
        { k: 0 },
      );
      m.torus('head', [0, hy + 0.135, -0.025], 0.29, 0.017, '#5f4632', { rot: [-6, 0, 0], k: 0 });
      koni(m, 'head', [0, hy + 0.13, 0.275], [0, hy + 0.16, 0.285], 0.036, 0.044, ALTIN, { gl: 0.7 });
      m.cap('head', [0, hy + 0.16, 0.285], [0, hy + 0.21, 0.285], 0.021, 0.02, '#fff4dc', { k: 0 }).ball(
        'head',
        [0, hy + 0.247, 0.285],
        [0.019, 0.032, 0.019],
        '#ffb83d',
        { em: 1, k: 0 },
      );
    });
    // deri önlük: yalnız önde, iki askılı
    parca(m, 'onluk', 0.0225, () => {
      m.ball('chest', [0, 0.545, 0.035], [0.186 * w, 0.178, 0.192 * w], '#9a5a34', { k: 0.02 }).cap(
        'hips',
        [0, 0.44, 0.02],
        [0, 0.33, 0.03],
        0.158 * w,
        0.165 * w,
        '#9a5a34',
        { k: 0.03 },
      );
      m.box('chest', [0, 0.5, -0.22], [0.5, 0.6, 0.3], 0.02, '#000', { neg: 1, k: 0.01 })
        .box('chest', [0, 0.82, 0.1], [0.4, 0.13, 0.4], 0.02, '#000', { neg: 1, k: 0.01 })
        .box('hips', [0, 0.18, 0.1], [0.4, 0.13, 0.4], 0.02, '#000', { neg: 1, k: 0.01 });
    });
    m.tint((x, y, z) => (y > 0.655 || y < 0.335 ? [...hex('#6f3c20'), 1] : null));
    parca(m, 'aski', 0.0155, () => {
      for (const s of [1, -1])
        m.chain(
          'chest',
          [
            [s * 0.09, 0.67, 0.168 * w],
            [s * 0.095, 0.765, 0.085],
            [s * 0.09, 0.77, -0.07],
          ],
          [0.015, 0.016, 0.015],
          '#6f3c20',
          { k: 0 },
        );
    });
    // önlük cebinde cetvel
    parca(m, 'cep', 0.0155, () =>
      m
        .box('chest', [0.02, 0.475, 0.2 * w], [0.06, 0.042, 0.012], 0.01, '#7f4526', { k: 0 })
        .box('chest', [0.045, 0.53, 0.198 * w], [0.012, 0.055, 0.006], 0.004, '#ffd98a', { k: 0 }),
    );
  },
}); // Derin Şehir: taş kapıların ustası
person('gokce', {
  hair: '#3a2a22',
  style: 'short',
  hat: 'esarp',
  hatC: '#b8262f',
  hatC2: '#f6e8c8',
  hatC3: '#1f1c24',
  fs: 21,
  skin: '#f2c8a4',
  top: '#2f7a5a',
  top2: '#f0c45a',
  tunik: [0.17, 0.215],
  tunC: '#b8262f',
  bottom: '#3a3040',
  vest: '#2a2430',
  vest2: '#c8ccd4',
  shoe: '#3a2a26',
  boots: 1,
  sash: '#b8262f',
  iris: '#3f8a5a',
  browC: '#3a2a22',
  eye: 'round',
  ek(m) {
    // kolunun altında tulum: deri torba, çift kamış, ağızlık
    parca(m, 'tulum', 0.0235, () => {
      m.ball('chest', [0.2, 0.55, 0.1], [0.115, 0.13, 0.165], '#ecdcc0', { k: 0.02 }).cap('chest', [0.19, 0.5, 0.2], [0.14, 0.44, 0.27], 0.065, 0.034, '#ecdcc0', {
        k: 0.03,
      });
    });
    m.tint((x, y, z) => (Math.abs(z - 0.08) < 0.022 ? [...hex(S(y * 90) > 0 ? '#b8262f' : '#2a2430'), 1] : null));
    parca(m, 'nav', 0.0135, () => {
      for (const s of [1, -1]) m.cap('chest', [0.135 + s * 0.016, 0.445, 0.27], [0.09 + s * 0.016, 0.34, 0.37], 0.0135, 0.0135, '#e0b060', { k: 0 });
      koni(m, 'chest', [0.088, 0.335, 0.374], [0.058, 0.265, 0.44], 0.03, 0.052, AHSAP, { yum: 0.006 });
      m.chain(
        'chest',
        [
          [0.17, 0.66, 0.16],
          [0.12, 0.76, 0.24],
          [0.05, 0.83, 0.29],
        ],
        [0.014, 0.0125, 0.0125],
        '#e0b060',
        { k: 0 },
      );
      for (let i = 0; i < 3; i++) m.ball('chest', [0.126 - i * 0.012, 0.424 - i * 0.028, 0.302 + i * 0.027], 0.0075, '#5a3420', { k: 0 });
      for (let i = 0; i < 3; i++)
        m.ball('chest', [0.27 + (i - 1) * 0.004, 0.46, 0.06 + i * 0.045], 0.018, ['#f0c45a', '#b8262f', '#3f9a6a'][i], { k: 0 }).cap(
          'chest',
          [0.275, 0.45, 0.06 + i * 0.045],
          [0.28, 0.4, 0.06 + i * 0.045],
          0.011,
          0.016,
          ['#f0c45a', '#b8262f', '#3f9a6a'][i],
          { k: 0 },
        );
      // göğüste gümüş zincir ve muska biçimli süs
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.25;
        m.ball('chest', [S(a) * 0.17, 0.665 - C(a) * 0.05, C(a) * 0.168], 0.0125, '#dfe4ea', { gl: 1, k: 0 });
      }
    });
  },
}); // Bulut Yaylası: tulumcu
const VEFA = { iris: '#4a6f8f' };
person('vefa', {
  ...VEFA,
  hair: '#ffffff',
  style: 'bald',
  hat: 'kavuk',
  hatC: '#ffffff',
  hatC2: '#3f9a86',
  beard: 1.05,
  mustache: 1,
  beardC: '#ffffff',
  top: '#e4ecf6',
  top2: '#ffe3a0',
  robe: 1,
  on: '#ffffff',
  sash: '#6fb8a8',
  cape: '#a8bcd0',
  cape2: '#ffffff',
  brooch: '#ffe08a',
  shoe: '#8a7a6a',
  eye: 'sleepy',
  browC: '#ffffff',
  ek(m, { hy }) {
    // eteğinde ışıyan yıldızlar, yumuşak parıltı
    m.part('robe');
    m.tint((x, y, z) => {
      const a = Math.atan2(x, z) * 5,
        u = (((a % 1) + 1) % 1) - 0.5,
        t = (y - 0.2 - 0.05 * S(Math.floor(a) * 2.1)) / 0.03;
      return Math.hypot(u * 1.6, t) < 0.42 ? [1, 0.93, 0.66, 1, 0.9] : [0.93, 0.95, 1, 0.12, 0.1];
    });
    // sırtında eski el feneri: deri kayışla asılı
    parca(m, 'fener', 0.0165, () => {
      m.bone('lamp', 'chest', [0.02, 0.72, -0.23]);
      m.chain(
        'chest',
        [
          [0.13, 0.775, -0.02],
          [0.08, 0.79, -0.13],
          [0.03, 0.735, -0.225],
        ],
        [0.017, 0.017, 0.015],
        '#8a5f3c',
        { k: 0.004 },
      );
      m.chain(
        'chest',
        [
          [0.13, 0.775, -0.02],
          [0.08, 0.7, 0.14],
          [-0.03, 0.6, 0.165],
          [-0.13, 0.49, 0.1],
        ],
        [0.017, 0.017, 0.017, 0.015],
        '#8a5f3c',
        { k: 0.004 },
      );
      fener(m, 'lamp', [0.02, 0.555, -0.3], 1.45, '#b8894a', '#ffe9a8');
    });
    // sakalında buz tanesi gibi ışıltılar
    parca(m, 'isilti', 0.012, () => {
      for (const [x, y, z] of [
        [0.06, -0.25, 0.27],
        [-0.07, -0.3, 0.262],
        [0.01, -0.37, 0.258],
        [-0.13, -0.2, 0.225],
        [0.13, -0.19, 0.232],
      ])
        m.ball('head', [x, hy + y, z], 0.0105, '#fff4c8', { em: 1, k: 0 });
    });
  },
}); // Kaf Dağı: Unutulan Fener'in bekçisi, Nuri Dede'nin kardeşi

// ---- anılar: gençlik ve çocukluk ----
person('vefac', {
  ...VEFA,
  hair: '#6a4630',
  style: 'short',
  hat: 'takke',
  hatC: '#ffffff',
  hatC2: '#3f9a86',
  skin: '#f2c49b',
  top: '#dfe9f4',
  top2: '#3f9a86',
  tunik: [0.2, 0.2],
  tunC: '#ffe3a0',
  bottom: '#6a7a94',
  scarf: '#6fb8a8',
  scarf2: '#ffffff',
  shoe: '#8a6a4c',
  lamp: 1,
  browC: '#5a3a28',
  eye: 'round',
}); // küçük Vefa
person('nuric', {
  ...VEFA,
  hair: '#4a3224',
  style: 'short',
  hat: 'kavuk',
  hatC: '#f7f1e4',
  hatC2: '#b8323a',
  mustache: 1,
  beardC: '#4a3224',
  skin: '#f2c49b',
  top: '#5b6f9f',
  top2: '#f6c945',
  tunik: [0.17, 0.205],
  tunC: '#b8323a',
  bottom: '#3f4a6a',
  boots: 1,
  sash: '#b8323a',
  shoe: '#6b3f32',
  bag: '#a86a42',
  lamp: 1,
  browC: '#3f2a1e',
  eye: 'round',
}); // genç Nuri
person('gecec', {
  hair: '#a89ad0',
  style: 'braid',
  acc: '#ffd76a',
  skin: '#f0d6d4',
  top: '#6a5ab0',
  top2: '#ffc0d8',
  robe: 1,
  sash: '#ff9ac0',
  shoe: '#5a4a7a',
  lamp: 1,
  hat: 'band',
  hatC: '#ffd76a',
  iris: '#c05a9a',
  browC: '#8f80b8',
  eye: 'round',
  ek(m) {
    belOnlugu(m, '#fff4ec', '#ff9ac0');
    // önlüğünde ay ve yıldız yaması
    parca(m, 'yama', 0.0125, () => {
      m.ball('chest', [0.03, 0.36, 0.198], [0.036, 0.036, 0.01], '#ffd76a', { k: 0 }).ball('chest', [0.05, 0.37, 0.206], [0.03, 0.03, 0.02], '#fff4ec', { k: 0, neg: 1 });
      for (const [x, y] of [
        [-0.055, 0.4],
        [-0.045, 0.3],
      ])
        for (let i = 0; i < 5; i++) m.cap('chest', [x, y, 0.204], [x + S(i * 1.257) * 0.024, y + C(i * 1.257) * 0.024, 0.204], 0.0095, 0.004, '#ff9ac0', { k: 0.002 });
    });
  },
}); // çırak küçük Gece
person('nurana', {
  hair: '#4a3226',
  style: 'short',
  hat: 'ortu',
  hatC: '#fffaf0',
  hatC2: '#e8b64a',
  skin: '#eabf98',
  top: '#a8323f',
  top2: '#f0c45a',
  robe: 1,
  sash: '#e8b64a',
  cape: '#2f3f7f',
  cape2: '#f0c45a',
  brooch: '#ff9a3d',
  shoe: '#8a2f34',
  staff: '#ffb03d',
  iris: '#8a5a2a',
  browC: '#4a3226',
  eye: 'lady',
  ek(m, { hy }) {
    // alnında altın dizisi, asasının ucunda kök ateşin ilk alevi
    parca(m, 'alinlik', 0.0145, () => {
      m.torus('head', [0, hy + 0.135, -0.02], 0.3, 0.0165, ALTIN, { rot: [-9, 0, 0], gl: 1, k: 0 });
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.21;
        m.ball('head', [S(a) * 0.292, hy + 0.15 + C(a) * 0.012, -0.01 + C(a) * 0.29], [0.021, 0.024, 0.01], i === 4 ? '#ff9a3d' : '#ffe08a', {
          gl: 1,
          em: i === 4 ? 0.7 : 0.12,
          k: 0,
        });
      }
      m.ball('head', [0, hy + 0.2, 0.262], [0.026, 0.034, 0.014], '#ff7a3d', { gl: 1, em: 0.6, k: 0 });
      // omuzda altın işleme
      for (let i = 0; i < 11; i++) {
        const a = (i - 5) * 0.3;
        m.ball('chest', [S(a) * 0.222, 0.655, -0.005 + C(a) * 0.222], [0.0145, 0.02, 0.0145], '#ffe08a', { gl: 1, k: 0 });
      }
    });
    parca(m, 'alev', 0.0165, () => {
      const p = [-0.262, 1.36, 0.1];
      m.cap('armR2', p, add(p, [0.01, 0.17, 0]), 0.052, 0.006, '#ffb03d', { em: 1, k: 0.02 })
        .cap('armR2', add(p, [0.035, -0.01, 0]), add(p, [0.075, 0.1, 0]), 0.033, 0.006, '#ff7a3d', { em: 1, k: 0.02 })
        .cap('armR2', add(p, [-0.035, -0.01, 0]), add(p, [-0.065, 0.08, 0]), 0.033, 0.006, '#ff7a3d', { em: 1, k: 0.02 })
        .ball('armR2', add(p, [0, 0.015, 0.03]), 0.032, '#fff0b0', { em: 1, k: 0.01 });
    });
    // etekte altın dal
    m.part('robe');
    m.tint((x, y, z) => {
      const a = Math.atan2(x, z);
      return Math.abs(y - 0.175 - S(a * 8) * 0.022) < 0.0095 ? [...hex(ALTIN), 1] : null;
    });
  },
}); // Nur Ana: ilk fenerci

// ---- uzak diyarların halkları ----
person('adali_k', {
  hair: '#4a2f22',
  style: 'short',
  hat: 'yemeni',
  hatC: '#ffffff',
  hatC2: '#5fa8e0',
  skin: '#e4ac7e',
  top: '#5fa8e0',
  top2: '#ffffff',
  sleeve: 'short',
  robe: 1,
  sash: '#f0a03f',
  shoe: '#c98a5a',
  iris: '#3f6a3a',
  ek(m) {
    belOnlugu(m, '#fff4dc', '#f0a03f');
    sepet(m, '#d8a860', () => {
      const L = [
        [0, 0.76, -0.25],
        [0.06, 0.755, -0.29],
        [-0.06, 0.755, -0.21],
        [0.05, 0.765, -0.2],
        [-0.055, 0.76, -0.3],
        [0, 0.79, -0.27],
      ];
      L.forEach((p, i) => m.ball('chest', p, [0.036, 0.03, 0.036], i % 3 === 1 ? '#5a4a6a' : '#8fae4a', { gl: 0.6, k: 0 }));
      for (const [x, z] of [
        [0.05, -0.33],
        [-0.07, -0.26],
        [0.02, -0.17],
      ])
        m.leaf('chest', [x, 0.76, z], [x * 5, 1, -0.3], 0.13, 0.045, 0.3, '#a8c47a', { tip: 1 });
    });
  },
}); // zeytinci
person('adali_e', {
  hair: '#6a5a4e',
  style: 'short',
  hat: 'kasket',
  hatC: '#2f4f8a',
  skin: '#c98f62',
  mustache: 2,
  top: '#ffffff',
  stripe: '#2f6fb0',
  sleeve: 'short',
  vest: '#2f4f8a',
  vest2: '#ffd98a',
  bottom: '#e4d4b4',
  shoe: '#8a5a3a',
  sash: '#c8392f',
  iris: '#3a5a7a',
  browC: '#5a4a40',
  ek(m) {
    m.part('body');
    m.tint((x, y, z) => (y > 0.5 && y < 0.8 && Math.abs(x) < 0.16 && S(y * 105) > 0.25 ? [...hex('#2f6fb0'), 1] : null));
    // omzunda ağ ve cam şamandıra
    parca(m, 'ag', 0.0175, () => {
      m.chain(
        'chest',
        [
          [0.13, 0.42, 0.13],
          [0.165, 0.66, 0.15],
          [0.13, 0.8, 0],
          [0.1, 0.66, -0.19],
          [0.09, 0.42, -0.2],
        ],
        [0.032, 0.036, 0.04, 0.036, 0.034],
        '#c8b48a',
        { k: 0.01 },
      );
      m.ball('chest', [0.13, 0.385, 0.14], 0.046, '#6fd0c8', { gl: 1, em: 0.15, k: 0 }).ball('chest', [0.085, 0.375, -0.21], 0.042, '#ff9a5a', { gl: 0.6, k: 0 });
    });
    m.tint((x, y, z, c) => (c[0] > 0.6 && c[1] < 0.8 && S((x + y + z) * 120) * S((y - x - z) * 120) > 0.2 ? [...hex('#8a7650'), 0.9] : null));
  },
}); // kayıkçı
person('derinli_k', {
  hair: '#3a2620',
  style: 'short',
  hat: 'esarp',
  hatC: '#c8713a',
  hatC2: '#ffe9c4',
  hatC3: '#5f8f8a',
  fs: 33,
  skin: '#d8a27a',
  top: '#8a5a7a',
  top2: '#ffd98a',
  robe: 1,
  vest: '#e0b060',
  vest2: '#8f4a2a',
  sash: '#5f8f8a',
  shoe: '#6a4232',
  iris: '#5a3a22',
  ek(m) {
    // elinde kil kandil
    parca(m, 'kandil', 0.0145, () => {
      const c = [-0.247, 0.435, 0.13];
      m.ball('armR2', c, [0.055, 0.026, 0.055], '#c4713f', { k: 0 })
        .cap('armR2', add(c, [0, 0.004, 0.04]), add(c, [0, 0.014, 0.092]), 0.02, 0.014, '#c4713f', { k: 0.012 })
        .torus('armR2', add(c, [0, 0.012, -0.062]), 0.022, 0.008, '#a85a30', { rot: [0, 0, 90], k: 0 });
      m.cap('armR2', add(c, [0, 0.032, 0.094]), add(c, [0, 0.092, 0.096]), 0.02, 0.004, '#ffb83d', { em: 1, k: 0 }).ball(
        'armR2',
        add(c, [0, 0.036, 0.098]),
        0.013,
        '#fff4c0',
        { em: 1, k: 0 },
      );
    });
    parca(m, 'gerdan', 0.0145, () => {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.32;
        m.ball('chest', [S(a) * 0.205, 0.67 - C(a) * 0.012, C(a) * 0.205], 0.0165, i % 2 ? '#5fc0b0' : '#ffd98a', { gl: 0.8, k: 0 });
      }
    });
  },
}); // kandilci
person('derinli_e', {
  hair: '#2f221c',
  style: 'short',
  hat: 'posu',
  hatC: '#e8d4ae',
  hatC2: '#a8562f',
  skin: '#b87f56',
  beard: 0.2,
  mustache: 1,
  top: '#f0e4cc',
  top2: '#a8562f',
  cepken: '#8f4a2f',
  cepken2: '#ffcf7a',
  sash: '#4f7f8a',
  bottom: '#5f4a3c',
  salvar: 1,
  boots: 1,
  shoe: '#3f2c22',
  iris: '#4a2f1c',
  ek(m) {
    // sırtında kazma ve ip
    parca(m, 'kazma', 0.0165, () => {
      m.cap('chest', [-0.15, 0.4, -0.2], [0.15, 0.9, -0.2], 0.0205, 0.0205, AHSAP, { k: 0 });
      m.chain(
        'chest',
        [
          [0.0, 0.985, -0.2],
          [0.085, 0.965, -0.2],
          [0.165, 0.915, -0.2],
          [0.24, 0.825, -0.2],
          [0.27, 0.735, -0.2],
        ],
        [0.01, 0.026, 0.034, 0.026, 0.009],
        '#a8b0b8',
        { gl: 0.8, k: 0.004 },
      );
      for (let i = 0; i < 3; i++)
        m.torus('hips', [0.165, 0.42 - i * 0.012, -0.02 + i * 0.02], 0.06, 0.0145, i % 2 ? '#d8bc84' : '#e8d0a0', { rot: [8, 0, 82 + i * 5], k: 0 });
    });
  },
}); // dehliz kazıcısı
person('yaylaci_k', {
  hair: '#5a3626',
  style: 'short',
  hat: 'esarp',
  hatC: '#e8862f',
  hatC2: '#2a2430',
  hatC3: '#ffe9c4',
  fs: 41,
  skin: '#f4caa8',
  top: '#6a2f5a',
  top2: '#ffd98a',
  tunik: [0.2, 0.205],
  tunC: '#e8862f',
  vest: '#2f5f4a',
  vest2: '#ffd98a',
  bottom: '#fff4e0',
  shoe: '#4a3228',
  sash: '#c8322f',
  iris: '#5a7a3a',
  ek(m) {
    // desenli yün çorap
    m.part('body');
    m.tint((x, y, z) =>
      y < 0.27 && y > 0.075
        ? S(y * 120) > 0.3
          ? [...hex('#c8322f'), 1]
          : S(Math.atan2(x, z) * 9) * S(y * 120) < -0.35
            ? [...hex('#2f5f4a'), 1]
            : [...hex('#fff4e0'), 1]
        : null,
    );
    // peştamal: önde çizgili dokuma
    parca(m, 'pestamal', 0.0205, () => m.box('etek', [0, 0.345, 0.155], [0.125, 0.125, 0.034], 0.02, '#c8322f', { k: 0, rot: [-13, 0, 0] }));
    m.tint(x => (Math.abs(S(x * 62)) > 0.86 ? [...hex('#2a2430'), 1] : Math.abs(S(x * 62)) < 0.22 ? [...hex('#ffe9c4'), 1] : null));
    sepet(m, '#c89a5a', () => {
      const L = [
        [0, 0.765, -0.255],
        [0.07, 0.75, -0.3],
        [-0.07, 0.75, -0.22],
        [0.06, 0.755, -0.2],
        [-0.05, 0.755, -0.31],
      ];
      L.forEach((p, i) => m.ball('chest', p, [0.058, 0.04, 0.056], i % 2 ? '#6fb04a' : '#8fce5a', { k: 0.01 }));
      for (let i = 0; i < 9; i++)
        m.leaf('chest', [S(i * 2.4) * 0.07, 0.775, -0.255 + C(i * 2.4) * 0.07], [S(i * 2.4), 1.2, C(i * 2.4)], 0.085, 0.04, 0.3, i % 2 ? '#a8dc6a' : '#7cc04a', {
          tip: 1,
        });
    });
  },
}); // çaycı
person('yaylaci_e', {
  hair: '#4a2f20',
  style: 'short',
  hat: 'posu',
  hatC: '#2a2632',
  hatC2: '#3a3444',
  skin: '#eebd92',
  mustache: 2,
  top: '#f4ecd8',
  top2: '#2a2632',
  cepken: '#26222e',
  cepken2: '#c8ccd4',
  sash: '#c8322f',
  bottom: '#26222e',
  salvar: 1,
  boots: 1,
  shoe: '#3a2620',
  iris: '#4a7a8a',
  browC: '#4a2f20',
  ek(m) {
    // göğüste gümüş köstek, sırtta kemençe ve yay
    parca(m, 'kostek', 0.0125, () => {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.2;
          m.ball('chest', [S(a) * 0.172, 0.655 - j * 0.04 - C(a) * 0.035, C(a) * 0.17], 0.0095, '#dfe4ea', { gl: 1, k: 0 });
        }
      m.ball('chest', [0.115, 0.565, 0.135], [0.022, 0.022, 0.012], ALTIN, { gl: 1, k: 0 });
    });
    parca(m, 'kemence', 0.0165, () => {
      m.box('chest', [-0.02, 0.62, -0.2], [0.055, 0.16, 0.032], 0.03, '#a8562a', { k: 0, rot: [0, 0, 24] });
      m.cap('chest', [-0.08, 0.76, -0.2], [-0.13, 0.875, -0.2], 0.0215, 0.0185, '#7a3a1c', { k: 0.006 }).ball(
        'chest',
        [-0.138, 0.895, -0.2],
        [0.034, 0.03, 0.018],
        '#7a3a1c',
        { k: 0.006 },
      );
      for (const s of [-1, 0, 1]) m.cap('chest', [-0.13 + s * 0.012, 0.87, -0.235], [0.035 + s * 0.014, 0.5, -0.24], 0.0045, 0.0045, '#fff4dc', { k: 0 });
      m.chain(
        'chest',
        [
          [0.13, 0.44, -0.19],
          [0.115, 0.64, -0.215],
          [0.06, 0.86, -0.2],
        ],
        [0.0125, 0.0125, 0.0125],
        AHSAP,
        { k: 0 },
      );
    });
  },
}); // kemençeci çoban
