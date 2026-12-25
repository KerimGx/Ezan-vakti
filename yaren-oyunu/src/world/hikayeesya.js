// Hikâye eşyaları: çay bardağı, tepsi, mektup, şişe, defter, atkı... Sahnelerde ve gönül görevlerinde kullanılır
import { Geo, mixc } from './kit.js';
import { memo } from './props.js';
const G = () => new Geo(),
  PI = Math.PI,
  W1 = '#a8703f',
  W2 = '#7a4f38',
  KG = '#fff4da';
/** ince belli bardak. d: 0 boş, 1 dolu */
export const bardak = (d = 1) =>
  memo('h_bardak' + d, () => {
    const g = G();
    g.lathe(
      [
        [0.02, 0.012],
        [0.1, 0.016],
        [0.115, 0.03],
        [0.02, 0.03],
      ],
      14,
      '#fff7ec',
      { gl: 0.5 },
    );
    g.lathe(
      [
        [0.001, 0.03],
        [0.05, 0.035],
        [0.056, 0.075],
        [0.036, 0.115],
        [0.05, 0.16],
        [0.062, 0.2],
      ],
      12,
      d ? '#b8391f' : '#dff1f2',
      { gl: 0.8, em: d ? 0.12 : 0.05 },
    );
    if (d) g.cyl(0, 0.17, 0, 0.053, 0.056, 0.012, 12, '#d9602f', { em: 0.2 });
    g.rod([0.075, 0.035, 0.02], [0.13, 0.05, 0.05], 0.007, 0.007, 5, '#d8dde2');
    return g;
  });
/** iki bardaklı küçük bakır tepsi. a, b: bardaklar dolu mu */
export const tepsi = (a = 1, b = 1) =>
  memo('h_tepsi' + a + b, () => {
    const g = G();
    g.cyl(0, 0, 0, 0.3, 0.34, 0.03, 20, '#d98a4a', { gl: 0.7, top: '#e8a263' });
    g.add(bardak(a), { x: -0.13, y: 0.03 });
    g.add(bardak(b), { x: 0.14, y: 0.03, z: 0.03 });
    return g;
  });
/** üstünde tepsi duran alçak tabure */
export const cayTabure = (a = 1, b = 1) =>
  memo('h_caytabure' + a + b, () => {
    const g = G();
    for (const [x, z] of [
      [-0.2, -0.2],
      [0.2, -0.2],
      [0.2, 0.2],
      [-0.2, 0.2],
    ])
      g.rod([x * 1.2, 0, z * 1.2], [x * 0.8, 0.42, z * 0.8], 0.03, 0.035, 6, W2);
    g.cyl(0, 0.4, 0, 0.36, 0.36, 0.06, 16, W1);
    g.add(tepsi(a, b), { y: 0.46 });
    return g;
  });
/** kapalı zarf. m: mühür rengi ya da 0 */
export const zarf = (m = '#c8392f') =>
  memo('h_zarf' + m, () => {
    const g = G();
    g.box(0, 0, 0, 0.46, 0.025, 0.3, KG);
    g.face(
      [
        [-0.23, 0.03, -0.15],
        [0, 0.032, 0.03],
        [0.23, 0.03, -0.15],
      ],
      '#ecd9b0',
    );
    g.rod([-0.23, 0.03, -0.15], [0, 0.034, 0.03], 0.006, 0.006, 4, '#c9ad78');
    g.rod([0.23, 0.03, -0.15], [0, 0.034, 0.03], 0.006, 0.006, 4, '#c9ad78');
    if (m) g.cyl(0, 0.028, 0.035, 0.045, 0.04, 0.016, 10, m, { gl: 0.4 });
    return g;
  });
/** açılmış mektup */
export const mektup = () =>
  memo('h_mektup', () => {
    const g = G();
    g.box(0, 0, 0, 0.36, 0.012, 0.5, KG);
    for (let i = 0; i < 6; i++) g.box(i % 2 ? -0.02 : 0, 0.0125, -0.17 + i * 0.065, 0.26 - (i === 5 ? 0.12 : 0), 0.003, 0.012, '#6b5a6a');
    return g;
  });
/** ipli mektup torbası */
export const torba = (dolu = 1) =>
  memo('h_torba' + dolu, () => {
    const g = G();
    g.blob(0, 0.32, 0, [0.36, 0.36, 0.32], '#c9a06a', { c2: '#9a744a', seg: 12, am: 0.12, cut: -0.85 });
    g.cyl(0, 0.6, 0, 0.16, 0.22, 0.1, 10, '#b98d58');
    g.rod([-0.16, 0.62, 0.08], [0.17, 0.62, 0.08], 0.018, 0.018, 5, '#7a4f38');
    if (dolu)
      for (const [x, z, r] of [
        [-0.06, 0.02, 0.4],
        [0.08, -0.03, -0.3],
        [0, 0.07, 0.1],
      ])
        g.add(zarf(0), { x, y: 0.72, z, rx: 1.35, rz: r, s: 0.6 });
    return g;
  });
/** mantar tıpalı şişe; içinde kıvrılmış kâğıt */
export const sise = (k = 1) =>
  memo('h_sise' + k, () => {
    const g = G();
    g.lathe(
      [
        [0.001, 0],
        [0.1, 0.01],
        [0.11, 0.06],
        [0.11, 0.24],
        [0.045, 0.32],
        [0.04, 0.42],
        [0.05, 0.43],
      ],
      12,
      '#8fd8c8',
      { gl: 0.9, em: 0.1 },
    );
    g.cyl(0, 0.41, 0, 0.036, 0.042, 0.07, 8, '#b98a5a');
    if (k) g.cyl(0, 0.05, 0, 0.055, 0.055, 0.2, 8, KG);
    return g;
  });
/** kalın hatıra defteri */
export const defter = (c = '#8f3f4a') =>
  memo('h_defter' + c, () => {
    const g = G();
    g.box(0, 0, 0, 0.42, 0.03, 0.54, c);
    g.box(0.01, 0.03, 0, 0.38, 0.07, 0.5, '#fff1d4');
    g.box(0, 0.1, 0, 0.42, 0.03, 0.54, c);
    g.box(-0.2, 0.0, 0, 0.03, 0.13, 0.54, mixc(c, '#2a1a2a', 0.35));
    g.cyl(0.02, 0.131, 0, 0.09, 0.09, 0.008, 12, '#f0c04a', { gl: 0.7 });
    return g;
  });
/** örgü atkı, katlanmış */
export const atki = (c = '#c8392f') =>
  memo('h_atki' + c, () => {
    const g = G();
    for (let i = 0; i < 3; i++) g.box(0, i * 0.05, 0, 0.42 - i * 0.03, 0.05, 0.26, i % 2 ? KG : c);
    for (let i = 0; i < 5; i++) g.rod([-0.16 + i * 0.08, 0.04, 0.13], [-0.16 + i * 0.08, 0.005, 0.22], 0.013, 0.008, 4, c);
    return g;
  });
/** oyuncak tahta kayık */
export const kayikcik = () =>
  memo('h_kayikcik', () => {
    const g = G();
    g.blob(0, 0.08, 0, [0.3, 0.1, 0.12], '#c98a4a', { seg: 12, am: 0, cut: -0.9 });
    g.box(0, 0.12, 0, 0.44, 0.02, 0.15, '#e2b67a');
    g.rod([0.02, 0.12, 0], [0.02, 0.5, 0], 0.012, 0.01, 5, W2);
    g.face(
      [
        [0.03, 0.48, 0],
        [0.03, 0.18, 0],
        [0.24, 0.18, 0],
      ],
      '#fff7ec',
    );
    g.face(
      [
        [0.24, 0.18, 0],
        [0.03, 0.18, 0],
        [0.03, 0.48, 0],
      ],
      '#fff7ec',
    );
    return g;
  });
/** küçük el feneri. y: yanıyor mu */
export const elfener = (y = 1) =>
  memo('h_elfener' + y, () => {
    const g = G();
    g.cyl(0, 0, 0, 0.13, 0.12, 0.05, 10, '#8a5a3a');
    g.cyl(0, 0.05, 0, 0.1, 0.1, 0.2, 10, y ? '#ffd76f' : '#cfd8dc', { em: y ? 0.9 : 0.05, gl: 0.6 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + 0.4;
      g.rod([Math.sin(a) * 0.115, 0.04, Math.cos(a) * 0.115], [Math.sin(a) * 0.115, 0.26, Math.cos(a) * 0.115], 0.012, 0.012, 4, '#8a5a3a');
    }
    g.cyl(0, 0.25, 0, 0.14, 0.03, 0.1, 10, '#a86a42');
    g.rod([-0.05, 0.35, 0], [0, 0.42, 0], 0.01, 0.01, 4, '#5a3a2a');
    g.rod([0.05, 0.35, 0], [0, 0.42, 0], 0.01, 0.01, 4, '#5a3a2a');
    return g;
  });
/** üstü açık uzun bank */
export const bank = (c = '#a8703f') =>
  memo('h_bank' + c, () => {
    const g = G();
    g.box(0, 0.38, 0, 1.7, 0.07, 0.44, c);
    g.box(0, 0.66, -0.2, 1.7, 0.2, 0.05, c);
    for (const s of [-1, 1]) {
      g.box(s * 0.68, 0, 0, 0.08, 0.4, 0.38, W2);
      g.box(s * 0.68, 0.4, -0.2, 0.07, 0.42, 0.06, W2);
    }
    return g;
  });
/** çiçek tacı (yere bırakılmış ya da asılı) */
export const tac = (c = '#e8443a') =>
  memo('h_tac' + c, () => {
    const g = G();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * PI * 2;
      g.blob(Math.sin(a) * 0.24, 0.04, Math.cos(a) * 0.24, 0.055, i % 3 ? c : '#fff2c0', { seg: 6, rows: 4, am: 0.1 });
      g.blob(Math.sin(a + 0.2) * 0.24, 0.02, Math.cos(a + 0.2) * 0.24, 0.04, '#5fa050', { seg: 5, rows: 4, am: 0.1 });
    }
    return g;
  });
/** ağız düdüğü */
export const duduk = () =>
  memo('h_duduk', () => {
    const g = G();
    g.rod([-0.18, 0.05, 0], [0.18, 0.05, 0], 0.035, 0.045, 8, '#c98a4a');
    for (let i = 0; i < 4; i++) g.cyl(-0.08 + i * 0.06, 0.088, 0, 0.012, 0.012, 0.004, 6, '#4a2f22');
    return g;
  });
/** boş isim levhası / tabela */
export const levha = (c = '#d9b27a') =>
  memo('h_levha' + c, () => {
    const g = G();
    g.rod([0, 0, 0], [0, 0.9, 0], 0.05, 0.045, 6, W2);
    g.box(0, 0.78, 0.05, 0.9, 0.42, 0.06, c);
    g.box(0, 0.83, 0.085, 0.76, 0.32, 0.01, mixc(c, '#ffffff', 0.35));
    return g;
  });
/** kar ya da toprak üstünde ayak izi çifti (yere yatık) */
export const iz = (c = '#8fa6c8') =>
  memo('h_iz' + c, () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.blob(s * 0.1, 0, s * 0.14, [0.07, 0.012, 0.13], c, { seg: 8, rows: 4, am: 0 });
    }
    return g;
  });
const CIZ = {
  V: [-0.22, 0.5, 0, 0, 0.22, 0.5, 0, 0],
  E: [-0.16, 0, -0.16, 0.5, -0.16, 0.5, 0.18, 0.5, -0.16, 0.26, 0.12, 0.26, -0.16, 0, 0.18, 0],
  F: [-0.16, 0, -0.16, 0.5, -0.16, 0.5, 0.18, 0.5, -0.16, 0.27, 0.12, 0.27],
  A: [-0.22, 0, 0, 0.5, 0, 0.5, 0.22, 0, -0.13, 0.18, 0.13, 0.18],
  N: [-0.17, 0, -0.17, 0.5, -0.17, 0.5, 0.17, 0, 0.17, 0, 0.17, 0.5],
};
/** çizgilerden harf (V E F A N), +z'ye bakar */
export const harf = (h = 'V', c = '#ffe2a0', em = 0.5) =>
  memo('h_harf' + h + c + em, () => {
    const g = G(),
      L = CIZ[h];
    for (let i = 0; i < L.length; i += 4) g.rod([L[i], L[i + 1], 0], [L[i + 2], L[i + 3], 0], 0.035, 0.035, 6, c, { em });
    return g;
  });
/** ateş üstünde kara tencere, içinde kaşık */
export const tencere = () =>
  memo('h_tencere', () => {
    const g = G();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * PI * 2;
      g.blob(Math.sin(a) * 0.42, 0.07, Math.cos(a) * 0.42, [0.13, 0.1, 0.12], i % 2 ? '#8a7f86' : '#a59a94', { seg: 7, rows: 5 });
    }
    for (let i = 0; i < 3; i++)
      g.rod([Math.sin(i * 2.1) * 0.3, 0.06, Math.cos(i * 2.1) * 0.3], [-Math.sin(i * 2.1) * 0.12, 0.14, -Math.cos(i * 2.1) * 0.12], 0.06, 0.05, 6, W2);
    g.blob(0, 0.2, 0, [0.16, 0.2, 0.16], '#ff9a3a', { seg: 8, rows: 6, em: 0.9 });
    g.lathe(
      [
        [0.001, 0.36],
        [0.24, 0.38],
        [0.33, 0.52],
        [0.3, 0.7],
        [0.34, 0.73],
        [0.27, 0.71],
        [0.27, 0.66],
        [0.001, 0.66],
      ],
      16,
      '#3a3444',
      { gl: 0.3 },
    );
    g.cyl(0, 0.665, 0, 0.26, 0.26, 0.01, 14, '#e09a3a');
    g.rod([0.05, 0.66, 0], [0.3, 1.02, 0.08], 0.022, 0.026, 6, W1);
    return g;
  });
/** direğe asılı rüzgâr çanı */
export const can = (c = '#e0b45a') =>
  memo('h_can' + c, () => {
    const g = G();
    g.rod([0, 0, 0], [0, 1.9, 0], 0.06, 0.045, 6, W2);
    g.rod([0, 1.85, 0], [0.5, 1.95, 0], 0.04, 0.03, 6, W2);
    g.rod([0.44, 1.93, 0], [0.44, 1.72, 0], 0.01, 0.01, 4, '#f2ead8');
    g.lathe(
      [
        [0.001, 1.74],
        [0.06, 1.72],
        [0.09, 1.6],
        [0.15, 1.48],
        [0.13, 1.47],
        [0.001, 1.6],
      ],
      12,
      c,
      { gl: 0.7 },
    );
    g.rod([0.44, 1.5, 0], [0.44, 1.3, 0], 0.008, 0.008, 4, '#f2ead8');
    g.box(0.44, 1.12, 0, 0.12, 0.18, 0.01, '#f07f9a');
    return g;
  });
/** su kabağı */
export const sukabagi = () =>
  memo('h_sukabagi', () => {
    const g = G();
    g.blob(0, 0.2, 0, [0.22, 0.2, 0.22], '#e0a64a', { seg: 10, rows: 8, gl: 0.3 });
    g.blob(0, 0.46, 0, [0.12, 0.14, 0.12], '#d9973c', { seg: 9, rows: 7, gl: 0.3 });
    g.rod([0, 0.56, 0], [0.05, 0.72, 0.02], 0.03, 0.02, 6, '#7a9a3f');
    return g;
  });
/** oyulmuş kabak feneri. yuz: 0 gülen, 1 şaşkın, 2 uykulu */
export const kabakfener = (yuz = 0, y = 1) =>
  memo('h_kabakfener' + yuz + y, () => {
    const g = G(),
      I = y ? '#ffe08a' : '#7a4a1c',
      em = y ? 1 : 0;
    g.blob(0, 0.27, 0, [0.34, 0.27, 0.34], '#f0862e', { seg: 12, rows: 9, gl: 0.25 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.5;
      g.blob(Math.sin(a) * 0.17, 0.27, Math.cos(a) * 0.17, [0.2, 0.275, 0.2], '#f59a3c', { seg: 8, rows: 7 });
    }
    g.rod([0, 0.5, 0], [0.05, 0.68, 0], 0.05, 0.035, 6, '#6f8f3a');
    const oz = 0.355;
    if (yuz === 2) for (const s of [-1, 1]) g.box(s * 0.12, 0.33, oz - 0.02, 0.11, 0.025, 0.04, I, { em });
    else for (const s of [-1, 1]) g.blob(s * 0.12, 0.34, oz - 0.03, [0.045, 0.06, 0.03], I, { seg: 7, rows: 5, em });
    if (yuz === 1) g.blob(0, 0.19, oz - 0.01, [0.05, 0.06, 0.03], I, { seg: 8, rows: 6, em });
    else for (let i = -2; i <= 2; i++) g.box(i * 0.05, 0.17 + i * i * 0.012 * (yuz ? 0.3 : 1), oz - 0.01, 0.052, 0.035, 0.04, I, { em });
    return g;
  });
/** Usta Kaya'nın kabartması: iki çocuk. yuz: -1 yüzü boş, 0 gülen, 1 inatçı, 2 meraklı */
export const kabartma = (yuz = -1) =>
  memo('h_kabartma' + yuz, () => {
    const g = G(),
      T = '#d9b48a',
      K = '#c49a70',
      O = '#8a6242';
    g.box(0, 0, 0, 1.7, 1.5, 0.3, T, { r: 0.06 });
    g.box(0, 0, 0, 1.95, 0.14, 0.55, K, { r: 0.04 });
    for (const [x, s, bos] of [
      [-0.36, 1, 0],
      [0.36, 0.84, yuz < 0],
    ]) {
      g.blob(x, 0.16 + 0.32 * s, 0.17, [0.2 * s, 0.32 * s, 0.1], K, { seg: 10, rows: 8 });
      g.blob(x, 0.16 + 0.82 * s, 0.19, [0.2 * s, 0.21 * s, 0.13], '#e6c49c', { seg: 12, rows: 9 });
      if (bos) continue;
      for (const e of [-1, 1]) g.blob(x + e * 0.075 * s, 0.17 + 0.85 * s, 0.315, [0.022, 0.03, 0.015], O, { seg: 6, rows: 4 });
      const k = x < 0 ? 0 : yuz;
      if (k === 0) for (let i = -1; i <= 1; i++) g.box(x + i * 0.045, 0.16 + (0.745 + i * i * 0.02) * s, 0.315, 0.05, 0.02, 0.02, O);
      else g.box(x, 0.16 + 0.745 * s, 0.315, 0.08, 0.02, 0.02, O);
      if (k === 1) for (const e of [-1, 1]) g.box(x + e * 0.075, 0.16 + 0.93 * s, 0.31, 0.07, 0.02, 0.02, O);
      if (k === 2) for (const e of [-1, 1]) g.box(x + e * 0.075, 0.16 + (0.95 + e * 0.02) * s, 0.31, 0.06, 0.018, 0.02, O);
    }
    g.rod([-0.16, 0.44, 0.24], [0.17, 0.42, 0.24], 0.035, 0.035, 6, K);
    return g;
  });
/** üç ayaklı dürbün */
export const teleskop = () =>
  memo('h_teleskop', () => {
    const g = G();
    for (let i = 0; i < 3; i++) g.rod([0, 0.95, 0], [Math.sin(i * 2.1) * 0.42, 0, Math.cos(i * 2.1) * 0.42], 0.035, 0.03, 6, W1);
    g.rod([0.2, 0.85, 0], [-0.55, 1.45, 0], 0.07, 0.1, 10, '#d9a23a', { gl: 0.7 });
    g.rod([-0.52, 1.43, 0], [-0.66, 1.54, 0], 0.115, 0.115, 10, '#8a5a24', { gl: 0.5 });
    g.blob(0, 0.98, 0, [0.09, 0.09, 0.09], '#8a5a24', { seg: 8, rows: 6 });
    return g;
  });
/** taş ocakta çaydanlık */
export const caydanlik = (yeni = 1) =>
  memo('h_caydanlik' + yeni, () => {
    const g = G(),
      c = yeni ? '#c86a3a' : '#8a8a92';
    for (let i = 0; i < 6; i++) g.blob(Math.sin(i * 1.05) * 0.3, 0.08, Math.cos(i * 1.05) * 0.3, [0.13, 0.12, 0.13], '#9a94a8', { seg: 7, rows: 5 });
    g.blob(0, 0.16, 0, [0.15, 0.13, 0.15], '#ff9a3a', { seg: 8, rows: 6, em: 0.9 });
    g.blob(0, 0.42, 0, [0.24, 0.2, 0.24], c, { seg: 12, rows: 9, gl: 0.7 });
    g.cyl(0, 0.6, 0, 0.1, 0.12, 0.05, 10, c, { gl: 0.7 });
    g.blob(0, 0.68, 0, [0.04, 0.04, 0.04], '#3a2a44', { seg: 6, rows: 5 });
    g.rod([0.2, 0.42, 0], [0.42, 0.6, 0], 0.05, 0.025, 7, c, { gl: 0.7 });
    g.rod([-0.2, 0.36, 0], [-0.38, 0.44, 0], 0.025, 0.025, 6, '#3a2a44');
    g.rod([-0.38, 0.44, 0], [-0.2, 0.56, 0], 0.025, 0.025, 6, '#3a2a44');
    return g;
  });
/** terlik. dolu: içi yuva olmuş */
export const terlik = (dolu = 0, c = '#d9487a') =>
  memo('h_terlik' + dolu + c, () => {
    const g = G();
    g.blob(0, 0.04, 0, [0.15, 0.04, 0.3], '#8a5a34', { seg: 12, rows: 5 });
    g.blob(0, 0.1, 0.12, [0.15, 0.1, 0.17], c, { seg: 12, rows: 7 });
    g.blob(0, 0.21, 0.13, [0.05, 0.04, 0.05], '#fff2c0', { seg: 7, rows: 5 });
    if (dolu) {
      for (let i = 0; i < 9; i++)
        g.rod(
          [Math.sin(i * 0.7) * 0.1, 0.08, -0.12 + Math.cos(i * 0.7) * 0.1],
          [Math.sin(i * 0.7) * 0.2, 0.17, -0.12 + Math.cos(i * 0.7) * 0.2],
          0.012,
          0.006,
          4,
          i % 2 ? '#c9b04a' : '#8aa04a',
        );
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.085;
        g.blob(x, 0.15, -0.1, [0.055, 0.05, 0.055], ['#c98a54', '#e0b078', '#a8683a'][i], { seg: 8, rows: 6 });
        g.blob(x, 0.155, -0.045, [0.012, 0.01, 0.01], '#3a2430', { seg: 5, rows: 4 });
      }
    }
    return g;
  });
export const bohca = (c = '#c8504a') =>
  memo('h_bohca' + c, () => {
    const g = G();
    g.blob(0, 0.16, 0, [0.24, 0.17, 0.22], c, { seg: 11, rows: 8 });
    for (const s of [-1, 1]) g.blob(s * 0.1, 0.36, 0, [0.1, 0.045, 0.05], mixc(c, '#ffffff', 0.2), { seg: 7, rows: 5 });
    g.blob(0, 0.33, 0, [0.055, 0.05, 0.055], mixc(c, '#000000', 0.2), { seg: 7, rows: 5 });
    return g;
  });
/** üç ayaklı ders tahtası */
export const tahta = () =>
  memo('h_tahta', () => {
    const g = G();
    for (const s of [-1, 1]) g.rod([s * 0.5, 0, 0.1], [s * 0.36, 1.6, 0], 0.035, 0.03, 6, W1);
    g.rod([0, 0, -0.45], [0, 1.5, -0.02], 0.035, 0.03, 6, W1);
    g.box(0, 0.66, 0.06, 1.15, 0.8, 0.05, W2, { r: 0.02 });
    g.box(0, 0.72, 0.09, 1.02, 0.68, 0.02, '#2f5a4a');
    for (const [x, y, w] of [
      [-0.2, 1.22, 0.4],
      [0.1, 1.08, 0.6],
      [-0.12, 0.94, 0.5],
    ])
      g.box(x, y, 0.103, w, 0.025, 0.004, '#f4f4e6');
    return g;
  });
/** renkli taş */
export const rtas = (c = '#e8884a') =>
  memo('h_rtas' + c, () => {
    const g = G();
    g.blob(0, 0.14, 0, [0.22, 0.16, 0.19], c, { seg: 8, rows: 6, gl: 0.6, am: 0.12 });
    g.blob(0.16, 0.08, 0.1, [0.1, 0.08, 0.09], mixc(c, '#ffffff', 0.25), { seg: 7, rows: 5, gl: 0.6 });
    return g;
  });
export const cuvalcik = (c = '#d9c08a', i = '#c8783a') =>
  memo('h_cuvalcik' + c + i, () => {
    const g = G();
    g.blob(0, 0.24, 0, [0.24, 0.26, 0.22], c, { seg: 10, rows: 8 });
    g.lathe(
      [
        [0.14, 0.42],
        [0.2, 0.5],
        [0.17, 0.5],
        [0.12, 0.44],
      ],
      10,
      c,
    );
    g.blob(0, 0.47, 0, [0.14, 0.06, 0.14], i, { seg: 9, rows: 5 });
    return g;
  });
/** direk üstünde pirinç usturlap */
export const usturlap = () =>
  memo('h_usturlap', () => {
    const g = G();
    g.rod([0, 0, 0], [0, 1.05, 0], 0.06, 0.05, 7, W2);
    g.cyl(0, 1.08, 0, 0.2, 0.2, 0.03, 16, '#d9a23a', { gl: 0.7 });
    for (let i = 0; i < 12; i++)
      g.rod(
        [Math.sin(i * 0.524) * 0.22, 1.34 + Math.cos(i * 0.524) * 0.22, 0],
        [Math.sin((i + 1) * 0.524) * 0.22, 1.34 + Math.cos((i + 1) * 0.524) * 0.22, 0],
        0.02,
        0.02,
        5,
        '#e8b84a',
        { gl: 0.7 },
      );
    g.rod([-0.16, 1.2, 0], [0.16, 1.48, 0], 0.015, 0.015, 5, '#8a5a24');
    return g;
  });
/** uzak ışığın çekirdeği */
export const zarre = (c = '#fff2c0') =>
  memo('h_zarre' + c, () => {
    const g = G();
    g.blob(0, 0, 0, [0.12, 0.12, 0.12], c, { seg: 7, rows: 5, em: 1 });
    return g;
  });
/** yuvarlanan taş kapı. c: üstündeki işaretin rengi */
export const taskapi = (c = '#ffd15c') =>
  memo('h_taskapi' + c, () => {
    const g = G(),
      T = '#cfa679';
    g.rod([0, 1.05, -0.17], [0, 1.05, 0.17], 1.05, 1.05, 22, T);
    g.rod([0, 1.05, 0.17], [0, 1.05, 0.2], 0.86, 0.86, 22, mixc(T, '#6a4426', 0.18));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      g.blob(Math.sin(a) * 0.62, 1.05 + Math.cos(a) * 0.62, 0.21, [0.075, 0.075, 0.04], mixc(T, '#6a4426', 0.4), { seg: 7, rows: 5 });
    }
    g.blob(0, 1.05, 0.22, [0.24, 0.24, 0.08], c, { seg: 12, rows: 8, em: 0.55 });
    return g;
  });
/** varagele sepeti */
export const sepet = (c = '#e2574c') =>
  memo('h_sepet' + c, () => {
    const g = G();
    g.cyl(0, 0, 0, 0.3, 0.38, 0.36, 12, W2);
    g.cyl(0, 0.36, 0, 0.4, 0.4, 0.05, 12, W1);
    g.blob(0, 0.38, 0, [0.3, 0.16, 0.3], c, { seg: 10, rows: 7 });
    for (const s of [-1, 1]) g.rod([s * 0.36, 0.38, 0], [0, 1.2, 0], 0.015, 0.015, 5, '#f2ead8');
    return g;
  });
/** ağaç gövdesine iliştirilmiş küçük not */
export const not = () =>
  memo('h_not', () => {
    const g = G();
    g.box(0, 1.1, 0, 0.42, 0.5, 0.02, '#fff6df');
    for (let i = 0; i < 4; i++) g.box(0, 1.2 + i * 0.085, 0.015, 0.28 - (i === 0 ? 0.1 : 0), 0.018, 0.005, '#7a5a8a');
    g.blob(0, 1.56, 0.02, [0.03, 0.03, 0.03], '#e2574c', { seg: 7, rows: 5 });
    return g;
  });
