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
