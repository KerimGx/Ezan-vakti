// Son hâller 1: deniz ve kıyı
import { E } from './kur.mjs';
import { W } from '../yarenler.mjs';
import * as G from './gorkem.mjs';
const { S, C, PI, T2, v, hex, P, Rr, add, mul, lerp, mix, cl, sub, govde, yuz, gaga, kulak, boynuz, tepe, tac, atki, sapka, serit, benek, ust, alt, cicek, kristal, kume, bulut, kaya, yildiz, kabarcik, sirt, zar, camkanat, dort, ayakta, kus, balik, etek, petal, disc, spike, mir, seed, burun, kuyruk, tek, torna, disc: disk, kelebek, kiskac, yilan, koni } = G;
const { kusakla, tul, pelerin, ortu, dokuma, yele, hale, alevler, kavuk, migfer, levha, omuzluk, kolye, isilti, asa, pala, sakal, biyik, kule, agac, ev, kanatlar, tavus, yildirim, minik, tulkuyruk, tulsirt, tulyan, temel, baliktip, kusdur, ana } = G;

baliktip({ hamsultan: ['mekik', 1.5], torikhan: ['mekik', 1.62], mercanaz: ['dolgun', 1.15], kilichakan: ['mekik', 1.4], vandilber: ['mekik', 1.4], alacaglayan: ['mekik', 1.55], dipsultan: ['fener', 1.1], yakamozan: ['yunus', 1.4], umbalada: ['balina', 1.3], orkamiral: ['orka', 1.2], nurderya: ['dolgun', 1.35] });

E('hamsultan', 'Hamsultan', 'Sürünün Donanması', 'su', 'hizli', 'Arkasında yüz binlerce hamsi yüzer; o döndüğünde bütün Karadeniz döner. Kavuğunun taşı, sürünün en küçüğüne yol gösteren fenerdir.', 'balik magrur #e0a02a sc=#dbe8f4 kir=2', m => {
  const q = 1.95, y = 0.82, k = balik(m, { q, y, g: [0.13, 0.145, 0.29], c: '#dfeaf4', b: '#ffffff', kar: -0.5, ky: 'catal', kL: 0.6, sy: 'yok', f: '#f2a51e', f2: '#ffe08a', pL: 0.12 });
  m.tint((x, Y) => { const t = (Y - y) / q; return t > 0.03 ? [...hex('#1d4a9a'), cl((t - 0.03) * 60)] : t > 0.008 ? [...hex('#ffb52e'), 1] : t > -0.006 && t < 0.002 ? [...hex('#4aa3e0'), 1] : null; });
  tulkuyruk(m, k, 0.62, 0.3, '#f2a51e', '#fff0b8', { ac: 0.75 });
  tulsirt(m, k, 0.52, 0.5, '#1d4a9a', '#ffc94d', { eg: 0.95, z: -0.05 });
  tulyan(m, k, 0.42, 0.2, '#ffb52e', '#fff0b8');
  kavuk(m, { ...k.h, r: k.h.r.map(x => x * 0.6) }, '#fff8ec', '#ff4d5e', { y: 1.42, z: -0.05, fes: '#c8323e', tuy: '#7fd0ff' });
  biyik(m, k.h, '#2b2836', { y: -0.2, z: 1.12, k: 0.8 });
  for (const [x, Y, z, L] of [[0.42, 0.16, 0.12, 0.15], [-0.46, -0.02, -0.1, 0.17], [0.4, -0.22, -0.3, 0.14], [-0.38, 0.32, 0.3, 0.12]]) minik(m, 'chest', [x, y + Y, z], L, '#cfe2f0', '#ffb52e');
  govde(m);
  yuz(m, k.h, { plan: 'fish', ag: 'none', lid: '#1d4a9a' });
});
E('torikhan', 'Torikhan', 'Akıntının Oku', 'su yel', 'hizli', 'Palamut büyüyünce torik olur derler; bu ise fırtına olmuş. İstanbul Boğazı’nı bir nefeste geçer, arkasında köpükten bir ok izi kalır.', 'balik sert #ffd23a sc=#cfe6ee', m => {
  const q = 1.9, y = 0.8, k = balik(m, { q, y, g: [0.13, 0.145, 0.29], c: '#1b4d92', b: '#eaf5fb', ky: 'hilal', kL: 1.35, sy: 'uc', sL: 1.25, f: '#19c2c9', f2: '#d8fff6', pL: 0.27, pw: 0.1, ay: 1 });
  serit(m, '#0c2550', { f: 46 / q, w: 0.5, eg: 0, dal: 1.6, kosul: (x, Y, z) => Y > y + 0.05 * q && z < 0.1 * q });
  m.tint((x, Y, z) => (Math.abs(Y - y - 0.02 * q - S(z * 16) * 0.02) < 0.011 * q ? [...hex('#5ff0e4'), 1, 0.7] : null));
  sub(m, 'yuzgec', 0.018, () => { for (let i = 0; i < 7; i++) for (const s of [1, -1]) petal(m, i > 3 ? 'tail2' : 'tail1', [0, y + s * (0.12 - i * 0.012) * q, (-0.14 - i * 0.055) * q], [0, s, -1.1], 0.1 * q, 0.05 * q, 0.2, '#19c2c9', { up: [1, 0, 0], tip: 1, cf: t => (t > 0.5 ? '#d8fff6' : '#19c2c9') }); });
  // alında oksu zırh
  sub(m, 'zirh', 0.015, () => { m.cap('head', P(k.h, 0, 0.66, 0.8), P(k.h, 0, 1.0, -0.5), 0.022 * q, 0.018 * q, '#e8f2fa', { gl: 0.8, k: 0.01 }); m.cap('head', P(k.h, 0, 0.98, -0.4), add(P(k.h, 0, 0.98, -0.4), [0, 0.09 * q, -0.11 * q]), 0.02 * q, 0.004, '#f6c945', { gl: 0.9, k: 0.01 }); });
  mir(s => { tul(m, 'tail1', [s * 0.1 * q, y + 0.03 * q, -0.12 * q], [s * 0.5, 0.25, -1], 0.62, 0.1, '#bff4ff', '#ffffff', { dal: 0.16, y: [0, 1, 0], part: 'ruzgar', em: 0.35, siv: 0.8 }); tul(m, 'chest', [s * 0.12 * q, y - 0.05 * q, 0.02 * q], [s * 0.6, -0.12, -1], 0.5, 0.08, '#bff4ff', '#ffffff', { dal: 0.18, y: [0, 1, 0], part: 'ruzgar', em: 0.35, siv: 0.8, faz: 2 }); });
  govde(m);
  yuz(m, k.h, { ...W, lid: '#1b4d92', cheek: 0 });
});
E('kalkansah', 'Kalkanşah', 'Yüz Kabaralı', 'su tas', 'dayanikli', 'Sırtındaki kalkan, batık bir kadırganın sancak kalkanıdır. Fırtınada küçük balıkları altına toplar, dalga dinene kadar kıpırdamaz.', 'balik kararli #e8b64a sc=#e6d8b8', m => {
  const q = 1.95, y = 0.52, A = '#5b6b78', k = balik(m, { q, y, g: [0.31, 0.1, 0.29], bas: 0.9, c: A, b: '#f2e6cc', kar: -0.35, ky: 'duz', sy: 'yok', f: '#2f8f9f', f2: '#ffd76a', pL: 0.2, pz: 0.1 });
  const T = [0, y + 0.075 * q, -0.07 * q];
  sub(m, 'zirh', 0.018, () => {
    m.ball('hips', T, [0.235 * q, 0.075 * q, 0.225 * q], '#b03a32', { gl: 0.5, k: 0.004 });
    m.torus('hips', add(T, [0, 0.012 * q, 0]), 0.222 * q, 0.02 * q, '#f0c45a', { gl: 0.95, k: 0.002 });
    m.torus('hips', add(T, [0, 0.055 * q, 0]), 0.125 * q, 0.012 * q, '#f0c45a', { gl: 0.95, k: 0.002 });
    m.ball('hips', add(T, [0, 0.07 * q, 0]), [0.06 * q, 0.045 * q, 0.06 * q], '#f0c45a', { gl: 0.95, k: 0.004 }).cap('hips', add(T, [0, 0.09 * q, 0]), add(T, [0, 0.19 * q, 0]), 0.022 * q, 0.004, '#fff0b0', { gl: 0.9, k: 0.01 });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * T2; m.ball('hips', add(T, [S(a) * 0.175 * q, 0.047 * q, C(a) * 0.168 * q]), 0.018 * q, '#ffe08a', { gl: 0.95, k: 0 }); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * T2 + 0.5; m.ball('hips', add(T, [S(a) * 0.09 * q, 0.066 * q, C(a) * 0.088 * q]), 0.014 * q, '#5fd0e0', { gl: 1, em: 0.3, k: 0 }); }
  });
  sub(m, 'yuzgec', 0.018, () => { for (let i = 0; i < 17; i++) { const a = 0.55 + (i / 16) * (T2 - 1.1), p = [S(a) * 0.29 * q, y, C(a) * 0.27 * q - 0.03 * q]; if (p[2] > 0.17 * q) continue; petal(m, 'hips', p, [S(a), 0.16, C(a)], (0.13 + (i % 2) * 0.035) * q, 0.08 * q, 0.2, '#2f8f9f', { tip: 1, cf: t => (t > 0.62 ? '#ffd76a' : '#2f8f9f') }); } });
  govde(m);
  mir(s => m.ball('head', [s * 0.105 * q, y + 0.085 * q, 0.165 * q], [0.075 * q, 0.075 * q, 0.07 * q], A, { k: 0.03 }));
  sub(m, 'boynuz', 0.015, () => mir(s => { m.cap('head', P(k.h, s * 0.4, -0.2, 0.9), add(P(k.h, s * 0.5, -0.2, 0.9), [s * 0.03, 0.12 * q, 0.03 * q]), 0.02 * q, 0.004, '#fff4dc', { gl: 0.5, k: 0.01 }); }));
  govde(m);
  mir((s, n) => m.decal('eye' + n, 'head', [s * 0.108 * q, y + 0.11 * q, 0.222 * q], [s * 0.25, 0.35, 1], 0.12 * q, 0.13 * q));
  m.decal('mouth', 'head', P(k.h, 0, -0.1, 1.02), [0, 0.1, 1], 0.17 * q, 0.1 * q);
  m.meta = { plan: 'fish', lid: A };
});
E('mercanaz', 'Mercanaz', 'Resifin Gelini', 'su', 'buyucu', 'Yüzgeçlerinin değdiği kayada mercan açar. Gece olunca bütün resif, onun geçtiği yolu pembe pembe aydınlatır.', 'altinbalik asil #7a2a5a #ffd0a0 kir=3', m => {
  const q = 1.75, y = 0.86, A = '#d8385f', k = balik(m, { q, y, g: [0.155, 0.165, 0.27], c: A, b: '#ffd9cf', cz: '#ffcf6a', ky: 'yelpaze', kL: 0.6, sy: 'yok', pL: 0.12, f: '#ff8a6a', f2: '#fff0c4' });
  benek(m, '#ffd9a8', { p: [0, y, -0.08 * q], r: [0.15 * q, 0.16 * q, 0.22 * q], n: 14, k: 0.03 * q, y0: 0.1 });
  tulkuyruk(m, k, 0.86, 0.46, '#e2456c', '#ffc9a0', { ac: 0.62, uc3: 1, dal: 0.13, isin: 5, dis: 0.06, kenar: '#fff0d0' });
  tulsirt(m, k, 0.56, 0.58, '#e2456c', '#ffc9a0', { eg: 0.8, dis: 0.08, kenar: '#fff0d0' });
  tulyan(m, k, 0.52, 0.28, '#ff7a72', '#ffe0b8', { kenar: '#fff0d0' });
  tul(m, 'hips', [0, y - k.b * 0.8, -0.05 * q], [0, -1, -0.9], 0.44, 0.34, '#e2456c', '#ffc9a0', { y: [0, 0, 1], isin: 4, dis: 0.06 });
  // mercan taç
  sub(m, 'coral', 0.015, () => { for (let i = -2; i < 3; i++) { const a = P(k.h, i * 0.22, 0.86 - Math.abs(i) * 0.06, 0.05), d = [i * 0.28, 1, -0.35 + Math.abs(i) * 0.1], L = (0.17 - Math.abs(i) * 0.03) * q, u = v.norm(d), b = add(a, mul(u, L)); m.cap('head', a, b, 0.022 * q, 0.014 * q, '#ff6f5e', { k: 0.008 }); m.ball('head', b, 0.02 * q, '#ffe8d8', { k: 0.004 }); for (const s of [1, -1]) { const c = lerp(a, b, 0.5), e = add(c, mul(v.norm([u[0] + s * 0.8, u[1], u[2]]), L * 0.42)); m.cap('head', c, e, 0.016 * q, 0.011 * q, '#ff6f5e', { k: 0.008 }).ball('head', e, 0.016 * q, '#ffe8d8', { k: 0.004 }); } } });
  sub(m, 'biyik', 0.013, () => mir(s => m.chain('head', [P(k.h, s * 0.3, -0.5, 0.8), P(k.h, s * 0.6, -0.8, 1.1), P(k.h, s * 1.0, -0.95, 1.05), P(k.h, s * 1.35, -0.7, 0.8)], [0.013 * q, 0.012 * q, 0.009 * q, 0.004], '#ffcf6a', { k: 0.012 })));
  sub(m, 'inci', 0.012, () => { for (let i = 0; i < 9; i++) { const a = -1.3 + (i / 8) * 2.6; m.ball('chest', [S(a) * k.a * 1.02, y - C(a) * k.b * 0.98, 0.07 * q], 0.019 * q, i === 4 ? '#ffe08a' : '#fff6f0', { gl: 1, k: 0 }); } });
  govde(m);
  yuz(m, k.h, { ...W, lid: A, cheek: 1 });
});
E('nilhakan', 'Nilhakan', 'Derinlerin Tuğu', 'su', 'hizli', 'Yosun yelesi savruldukça akıntılar yön değiştirir. Denizatları sıraya girince en önde o yürür, tuğunu kimse geçemez.', 'bukalemun kararli #ff8a2e h=#0f5a60', m => {
  const q = 1.95, y = 0.98, A = '#1f8f93', B = '#ffe9b0', F = '#ff9a4d';
  m.cur.cell = 0.044;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.12 * q, 0.02 * q]).bone('head', 'chest', [0, y + 0.3 * q, 0.05 * q]).bone('tail1', 'hips', [0, y - 0.12 * q, 0]).bone('tail2', 'tail1', [0, y - 0.32 * q, 0.06 * q]);
  m.ball('hips', [0, y, 0.03 * q], [0.125 * q, 0.17 * q, 0.14 * q], A, { k: 0.08 }).cap('chest', [0, y + 0.1 * q, 0], [0, y + 0.28 * q, 0.01 * q], 0.1 * q, 0.075 * q, A, { k: 0.08 });
  const T = [[0, y - 0.12 * q, 0.01], [0, y - 0.27 * q, -0.03 * q], [0, y - 0.4 * q, 0.03 * q], [0, y - 0.42 * q, 0.15 * q], [0, y - 0.32 * q, 0.2 * q], [0, y - 0.26 * q, 0.14 * q], [0, y - 0.3 * q, 0.1 * q]];
  m.chain(['tail1', 'tail1', 'tail2', 'tail2', 'tail2', 'tail2'], T, [0.095, 0.072, 0.052, 0.04, 0.03, 0.02, 0.012].map(x => x * q), A, { k: 0.05 });
  const h = { p: [0, y + 0.41 * q, 0.06 * q], r: [0.12 * q, 0.115 * q, 0.135 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.08 }).cap('head', P(h, 0, -0.2, 0.7), P(h, 0, -0.5, 2.1), 0.062 * q, 0.036 * q, A, { k: 0.06 }).ball('head', P(h, 0, -0.52, 2.16), [0.05 * q, 0.048 * q, 0.04 * q], B, { k: 0.02 });
  m.tint((x, Y, z, c, n) => (n[2] > 0.5 && Y < y + 0.3 * q && Y > y - 0.36 * q && z > -0.05 * q ? [...hex(S((Y * 62) / q) > 0.2 ? B : '#ffd27a'), 1] : null));
  // kat kat pul zırh kuşakları
  sub(m, 'zirh', 0.016, () => { for (const [Y, r, z] of [[0.24, 0.092, 0.008], [0.14, 0.108, 0.01], [-0.13, 0.104, 0.005], [-0.24, 0.082, -0.02]]) m.torus(Y > 0 ? 'chest' : 'tail1', [0, y + Y * q, z * q], r * q, 0.014 * q, '#f0c45a', { gl: 0.9, sy: 1.5 }); });
  // yosun yele, sırt yaprakları
  sub(m, 'yele', 0.02, () => { for (let i = 0; i < 9; i++) { const t = i / 8, p = [0, y + (0.5 - t * 0.62) * q, (-0.06 - S(t * PI) * 0.05) * q], b = t < 0.35 ? 'head' : t < 0.75 ? 'chest' : 'hips'; for (const s of [1, -1]) petal(m, b, p, [s * 0.75, 0.75 - t * 0.7, -0.8], (0.34 - Math.abs(t - 0.4) * 0.14) * q, 0.12 * q, 0.22, i % 2 ? F : '#ffb86a', { tip: 1, curve: -0.25, cf: u => (u > 0.6 ? '#fff0c0' : i % 2 ? F : '#ffb86a'), k: 0.012 }); } });
  mir((s, n) => { m.bone('wing' + n, 'chest', [s * 0.09 * q, y + 0.12 * q, -0.03 * q]); tul(m, 'wing' + n, [s * 0.085 * q, y + 0.12 * q, -0.03 * q], [s, 0.35, -0.55], 0.27 * q, 0.2 * q, F, '#fff0c0', { y: [0, 1, 0.1], isin: 5, dis: 0.1, w0: 0.3 }); });
  tac(m, 'head', P(h, 0, 0.92, -0.1), 0.075 * q, '#f6c945', { n: 7, H: 1.05, tas: '#ff5e6c', tas2: '#7ff0ff' });
  tul(m, 'tail2', T[6], [0.2, 0.2, 1], 0.16 * q, 0.1 * q, F, '#fff0c0', { y: [1, 0, 0] });
  govde(m);
  yuz(m, h, { ...W, plan: 'fish', ex: 0.72, ey: 0.16, es: 0.62, mp: P(h, 0, -0.62, 2.1), mn: [0, -0.35, 1], mw: 0.4, lid: A, cheek: 0 });
});
E('nurperde', 'Nurperde', 'Kutup Işığı', 'su isik', 'buyucu', 'Eteğini açınca denizin dibine kuzey ışıkları iner. Yolunu kaybeden dalgıçlar onu gökyüzü sanıp yukarı yüzer.', 'fer sakin #9affdc', m => {
  const q = 1.8, y = 0.98, A = '#5a6ff0', B = '#e2f6ff', E1 = '#6dffc8';
  m.cur.cell = 0.045;
  m.bone('hips', 'root', [0, y - 0.1 * q, 0]).bone('chest', 'hips', [0, y, 0]).bone('head', 'chest', [0, y + 0.02, 0]);
  m.ball('head', [0, y + 0.05 * q, 0], [0.25 * q, 0.25 * q, 0.24 * q], A, { k: 0.06, em: 0.2 }).ball('head', [0, y - 0.03 * q, 0], [0.3 * q, 0.1 * q, 0.29 * q], '#7f9dff', { k: 0.06, em: 0.25 }).torus('head', [0, y - 0.06 * q, 0], 0.27 * q, 0.035 * q, B, { k: 0.03, em: 0.4 });
  benek(m, E1, { p: [0, y + 0.06 * q, 0], r: [0.24 * q, 0.24 * q, 0.23 * q], n: 12, k: 0.028 * q, y0: 0.35, em: 0.8 });
  for (let i = 0; i < 4; i++) m.bone('skirt' + i, 'hips', [S((i * PI) / 2) * 0.15 * q, y - 0.08 * q, C((i * PI) / 2) * 0.15 * q]);
  // kutup ışığı perdeleri: iki kat, uçta mora döner
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = (i / 6) * T2 + j * 0.52, R = (0.25 - j * 0.1) * q, b = 'skirt' + (Math.round(a / (PI / 2)) % 4); tul(m, b, [S(a) * R, y - 0.07 * q, C(a) * R], [S(a) * (0.42 - j * 0.2), -1, C(a) * (0.42 - j * 0.2)], (0.48 + j * 0.14 + (i % 2) * 0.06) * q, (0.26 - j * 0.08) * q, j ? '#ff9ae8' : E1, j ? '#ffe9a8' : '#a06bff', { y: [C(a), 0, -S(a)], dal: 0.1, faz: i, isin: 6, dis: 0.08, em: 0.55, part: 'etek', w0: 0.6 }); }
  sub(m, 'isik', 0.014, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * T2 + 0.26, p = [S(a) * 0.2 * q, y - 0.08 * q, C(a) * 0.2 * q], e = [S(a) * 0.3 * q, y - (0.5 + (i % 2) * 0.12) * q, C(a) * 0.3 * q]; m.chain('skirt' + (Math.round(a / (PI / 2)) % 4), [p, add(lerp(p, e, 0.5), [S(a + 1) * 0.03, 0, C(a + 1) * 0.03]), e], [0.01 * q, 0.008 * q, 0.006 * q], '#fff6c0', { em: 1, k: 0 }).ball('skirt' + (Math.round(a / (PI / 2)) % 4), e, 0.026 * q, '#fff6c0', { em: 1, k: 0 }); } });
  tac(m, 'head', [0, y + 0.27 * q, 0], 0.1 * q, '#d8f4ff', { n: 8, H: 1.1, tas: '#ffe45a', tas2: '#ff9ae8' });
  isilti(m, 'head', [[[0.36 * q, y + 0.2 * q, 0.1], 0.022 * q], [[-0.38 * q, y + 0.12 * q, 0.02], 0.026 * q], [[0.2 * q, y + 0.4 * q, -0.1], 0.02 * q], [[-0.18 * q, y + 0.43 * q, 0.05], 0.017 * q]], '#ffffff', { c2: E1 });
  govde(m);
  yuz(m, { p: [0, y + 0.03 * q, 0], r: [0.26 * q, 0.24 * q, 0.25 * q], b: 'head' }, { plan: 'spirit', ex: 0.36, ey: -0.02, es: 0.42, my: -0.36, mw: 0.3, lid: A, isil: E1 });
});
/** sekiz kollu gövde: kollar yukarı kıvrık */
const kollar = (m, q, y, A, B, o = {}) => {
  for (let i = 0; i < 4; i++) m.bone('skirt' + i, 'hips', [S((i * PI) / 2) * 0.12 * q, y, C((i * PI) / 2) * 0.12 * q]);
  const U = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * T2 + 0.39, b = 'skirt' + (Math.round(a / (PI / 2)) % 4), G0 = (R, Y, e = 0) => [S(a + e) * R * q, Y * q, C(a + e) * R * q], z = i % 2 ? 1 : 0.86;
    const L = [G0(0.09, 0.3), G0(0.24 * z, 0.13), G0(0.38 * z, 0.05), G0(0.52 * z, 0.09, 0.1), G0(0.57 * z, 0.21, 0.18), G0(0.5 * z, 0.28, 0.24)];
    m.chain(b, L, [0.078, 0.066, 0.054, 0.042, 0.028, 0.012].map(x => x * q * (o.kal || 1)), A, { k: 0.03 });
    for (const [t, r] of [[1, 0.024], [2, 0.022], [3, 0.019], [4, 0.014]]) m.paint('ball', [add(L[t], [S(a) * 0.02 * q, 0.03 * q, C(a) * 0.02 * q]), r * q], B, { soft: 0.004 });
    U.push([b, L[4], a, L[5]]);
  }
  return U;
};
E('sekizpasa', 'Sekizpaşa', 'Kaptan-ı Derya', 'su', 'guclu', 'Sekiz kolunun her biri ayrı bir kadırgayı yönetir. Harita okurken dokuzuncu bir kola ihtiyaç duyar, o yüzden hep bir çırak arar.', 'ahtapot kararli #ffb52e sc=#fff0dc kas=.6', m => {
  const q = 1.75, y = 0.34 * q, A = '#5b2f9a', B = '#ffd9f0', E1 = '#f0c45a';
  m.cur.cell = 0.045;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.06, 0]).bone('head', 'chest', [0, y + 0.1 * q, 0]);
  const h = { p: [0, y + 0.27 * q, 0.03 * q], r: [0.215 * q, 0.2 * q, 0.2 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.07 }).ball('head', [0, y + 0.42 * q, -0.1 * q], [0.2 * q, 0.24 * q, 0.22 * q], A, { k: 0.08 }).ball('hips', [0, y + 0.04 * q, 0], [0.18 * q, 0.16 * q, 0.17 * q], A, { k: 0.08 });
  benek(m, '#8f5fd0', { p: [0, y + 0.42 * q, -0.1 * q], r: [0.2 * q, 0.24 * q, 0.22 * q], n: 12, k: 0.035 * q, y0: 0.0 });
  const U = kollar(m, q, y, A, B, { kal: 1.08 });
  sub(m, 'zirh', 0.015, () => { for (const [b, p] of U.filter((_, i) => i % 2)) m.torus(b, add(p, [0, -0.02 * q, 0]), 0.034 * q, 0.012 * q, E1, { gl: 0.9 }); });
  kavuk(m, { ...h, p: add(h.p, [0, 0.1 * q, 0]) }, '#fff8ee', '#2fd0c0', { k: 0.98, y: 0.9, z: -0.25, fes: '#b8262e', tuy: '#ff5e6c' });
  pelerin(m, { y1: y + 0.2 * q, y0: 0.13 * q, R1: 0.19 * q, R0: 0.42 * q, c: '#1f3a78', c2: '#152a5c', tr: E1, ac: 1.25, n: 8 });
  biyik(m, h, '#2a1a40', { y: -0.36, z: 0.98, k: 0.95 });
  sub(m, 'zirh', 0.014, () => { const p = U[0][1], e = U[7][1]; m.cap(U[0][0], add(p, [0, 0.02, 0.0]), add(p, [0.02 * q, 0.03 * q, 0.13 * q]), 0.03 * q, 0.026 * q, '#8a5a34', { k: 0 }).cap(U[0][0], add(p, [0.02 * q, 0.03 * q, 0.13 * q]), add(p, [0.035 * q, 0.04 * q, 0.24 * q]), 0.034 * q, 0.03 * q, E1, { gl: 0.9, k: 0 }); pala(m, U[7][0], e, [-0.35, 1, 0.35], 0.42 * q, '#eaf2fa'); });
  kolye(m, 'chest', [0, y + 0.13 * q, 0.02 * q], 0.165 * q, E1, '#2fd0c0', { eg: 12 });
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.06, es: 0.5, ag: 'none', lid: A });
});
E('yildirgol', 'Yıldırgöl', 'Fırtına Ejderi', 'su simsek', 'buyucu', 'Göle düşen bütün yıldırımları içine çeker, geceleri ninni gibi mırıldanarak geri verir. Kıvrımlarının arası hiç karanlık olmaz.', 'simsek kararli #fff05a kas=.6', m => {
  const q = 1.7, A = '#24347a', B = '#c8d8ff', E1 = '#ffe14a', y = 0.62;
  m.cur.cell = 0.042;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.2, 0.05]).bone('neck', 'chest', [0, y + 0.42, 0.1]).bone('head', 'neck', [0, y + 0.68, 0.2]).bone('tail1', 'hips', [0.16, y - 0.12, -0.24]).bone('tail2', 'tail1', [-0.1, y - 0.2, -0.62]);
  const G1 = [[0, y + 0.7, 0.22], [0, y + 0.5, 0.06], [0.03, y + 0.26, 0.04], [0.16, y + 0.02, 0.1], [0.27, y - 0.14, -0.08], [0.14, y - 0.2, -0.32], [-0.14, y - 0.17, -0.44], [-0.3, y - 0.05, -0.62], [-0.16, y + 0.08, -0.84], [0.06, y + 0.2, -0.94]], r = [0.13, 0.135, 0.155, 0.165, 0.155, 0.14, 0.12, 0.095, 0.065, 0.025];
  m.chain(['neck', 'chest', 'chest', 'hips', 'hips', 'tail1', 'tail1', 'tail2', 'tail2'], G1, r, A, { k: 0.06 });
  const h = { p: [0, y + 0.8, 0.32], r: [0.17, 0.145, 0.2], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.07 }).cap('head', P(h, 0, -0.1, 0.6), P(h, 0, -0.28, 1.45), 0.12, 0.075, A, { k: 0.06 }).cap('head', P(h, 0, -0.55, 0.3), P(h, 0, -0.62, 1.3), 0.085, 0.05, B, { k: 0.01 });
  m.tint((x, Y, z, c, n) => (n[2] > 0.45 && Y < y + 0.68 && Y > y + 0.02 && z > 0 ? [...hex(S(Y * 46) > -0.2 ? B : '#9fb4ff'), 1] : null));
  // sırtta şimşek yelken ve gövdede ışıklı damarlar
  sub(m, 'yuzgec', 0.018, () => { const n = 15; for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * 8.4 + 0.2, k = Math.floor(t), p = lerp(G1[k], G1[k + 1], t - k), rr = mix(r[k], r[k + 1], t - k), b = ['neck', 'chest', 'chest', 'hips', 'hips', 'tail1', 'tail1', 'tail2', 'tail2'][k], yk = k < 2; petal(m, b, add(p, yk ? [0, 0.04, -rr * 0.85] : [0, rr * 0.86, 0]), yk ? [0, 0.7, -1] : [(k % 2 ? 0.2 : -0.2), 1, -0.5], 0.2 + 0.1 * S((i / n) * PI), 0.12, 0.2, E1, { up: [1, 0, 0], tip: 1, em: 0.5, cf: u => (u > 0.6 ? '#fffbe0' : E1), k: 0.01 }); } });
  m.tint((x, Y, z) => (Math.abs(S((x + z) * 15 + S(Y * 17) * 1.4)) < 0.11 && Y < y + 0.6 ? [...hex(E1), 1, 1] : null));
  boynuz(m, h, 'geyik', '#ffd23a', '#fff6c0', { k: 0.78, em: 0.7 });
  sub(m, 'biyik', 0.013, () => mir(s => m.chain('head', [P(h, s * 0.4, -0.3, 1.35), P(h, s * 1.3, -0.2, 1.7), P(h, s * 2.0, -0.9, 1.4), P(h, s * 2.5, -0.6, 0.7)], [0.018, 0.015, 0.011, 0.004], E1, { k: 0.01, em: 0.8 })));
  mir((s, n) => { m.bone('wing' + n, 'chest', [s * 0.13, y + 0.3, 0.02]); tul(m, 'wing' + n, [s * 0.13, y + 0.32, 0.0], [s, 0.35, -0.5], 0.62, 0.4, '#3f5fd0', E1, { y: [0, 0.6, 1], isin: 5, dis: 0.14, nd: 10, em: 0.25, w0: 0.3 }); for (let i = 0; i < 3; i++) petal(m, 'head', P(h, s * 0.85, 0.1 - i * 0.3, -0.3), [s, 0.3 - i * 0.3, -0.8], 0.24 - i * 0.03, 0.09, 0.2, '#3f5fd0', { tip: 1, cf: u => (u > 0.6 ? E1 : '#3f5fd0') }); });
  tul(m, 'tail2', G1[9], [0.3, 0.55, -0.7], 0.42, 0.3, '#3f5fd0', E1, { y: [0, 0.8, 0.6], isin: 5, dis: 0.16, nd: 11, em: 0.3 });
  for (const [x, Y, z, s] of [[0.5, 0.2, 0.1, 1], [-0.52, 0.05, -0.2, -1], [0.34, -0.36, 0.2, 1]]) yildirim(m, 'hips', [x, y + Y, z], [s * 0.4, -1, 0.1], 0.26, 0.014, E1);
  govde(m);
  yuz(m, h, { ...W, plan: 'serpent', ex: 0.74, ey: 0.3, es: 0.54, mp: P(h, 0, -0.44, 1.5), mn: [0, -0.2, 1], mw: 0.5, ag: 'fang', lid: A, cheek: 0 });
});
E('fofokale', 'Fofokale', 'Yüzen Kale', 'su tas', 'dayanikli', 'Şişince içinde küçük bir balık kasabası uyanır; burçlarında nöbet değişir. Kimseyi içeri zorla almaz ama kapısı hep açıktır.', 'altinbalik kararli #e0702a #ffc890', m => {
  const q = 1.95, y = 0.86, A = '#a57f5f', B = '#fff3dc', k = balik(m, { q, y, g: [0.245, 0.235, 0.24], bas: 1.2, ku: 1.15, c: A, b: B, kar: -0.15, ky: 'yelpaze', sy: 'yok', kL: 0.75, f: '#c85a3a', f2: '#ffd08a', pL: 0.18 });
  benek(m, '#6f5140', { p: [0, y, -0.02 * q], r: [0.24 * q, 0.235 * q, 0.24 * q], n: 14, k: 0.04 * q, y0: 0.1 });
  // sur halkası ve burçlar
  sub(m, 'kule', 0.018, () => {
    for (let i = 0; i < 22; i++) { const a = (i / 22) * T2; m.box(C(a) > 0.2 ? 'head' : 'hips', [S(a) * 0.19 * q, y + 0.175 * q, C(a) * 0.185 * q], [0.027 * q, (i % 2 ? 0.055 : 0.036) * q, 0.018 * q], 0.004, i % 2 ? '#d8c4a4' : '#c4ae8c', { rot: [0, (a * 180) / PI, 0], k: 0.002, cs: 0.002 }); }
  });
  kule(m, 'hips', [0, y + 0.17 * q, -0.03 * q], 0.075 * q, 0.2 * q, '#e2cfae', '#c8463a', { kusak: '#b89a70', pen: 4, py: 0.6 });
  for (const [x, z, H] of [[0.15, 0.08, 0.1], [-0.15, 0.08, 0.1], [0.14, -0.13, 0.12], [-0.14, -0.13, 0.12]]) kule(m, z > 0 ? 'head' : 'hips', [x * q, y + 0.15 * q, z * q], 0.042 * q, H * q, '#d8c4a4', '#2f8f9f', { kusak: '#b89a70', pen: 3, pa: 0.2 });
  sub(m, 'sancak', 0.013, () => { const t = [0, y + 0.55 * q, -0.03 * q]; m.cap('hips', t, add(t, [0, 0.13 * q, 0]), 0.008 * q, 0.006 * q, '#7a5230', { k: 0 }); tul(m, 'hips', add(t, [0, 0.1 * q, 0]), [0.9, 0, -0.5], 0.13 * q, 0.07 * q, '#e2574c', '#ffd15c', { y: [0, 1, 0], w0: 0.9, dal: 0.14, part: 'sancak' }); });
  sub(m, 'diken', 0.017, () => { const n = 38; for (let i = 0; i < n; i++) { const Y = 0.5 - (1.5 * (i + 0.5)) / n, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - Y * Y)), d = [S(a) * r, Y, C(a) * r]; if (d[2] > 0.5 && Math.abs(Y) < 0.62) continue; spike(m, d[2] > 0.2 ? 'head' : 'hips', [d[0] * 0.225 * q, y + d[1] * 0.225 * q, d[2] * 0.225 * q - 0.01], d, 0.15 * q, 0.042 * q, i % 3 ? '#fff0d0' : '#ffb06a', { gl: 0.4 }); } });
  govde(m);
  yuz(m, { ...k.h, p: [0, y - 0.01, 0.05 * q], r: [0.25 * q, 0.235 * q, 0.225 * q] }, { ...W, ex: 0.5, es: 0.42, ey: 0.04, ag: 'wide', lid: A });
});
E('semavatoz', 'Semavatoz', 'Göğe Değen Kanat', 'su yel', 'hizli', 'Fırtınalı günlerde denizden çıkıp bulutların altında süzülür. Kanadının altına giren kayık, limana varana kadar ıslanmaz.', 'nokta asil #1c2c5a b=.9', m => {
  const q = 1.95, y = 0.8, A = '#2a4a9a', B = '#eef8ff', E1 = '#ffd76a', M = '#4fd0e8';
  m.cur.cell = 0.045;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y, 0.05]).bone('head', 'chest', [0, y, 0.12 * q]).bone('tail1', 'hips', [0, y, -0.2 * q]).bone('tail2', 'tail1', [0, y, -0.42 * q]);
  m.ball('hips', [0, y, -0.02 * q], [0.16 * q, 0.085 * q, 0.25 * q], A, { k: 0.06 }).ball('head', [0, y + 0.02 * q, 0.17 * q], [0.15 * q, 0.095 * q, 0.13 * q], A, { k: 0.06 });
  mir(s => m.cap('head', [s * 0.09 * q, y + 0.01 * q, 0.26 * q], [s * 0.075 * q, y - 0.015 * q, 0.38 * q], 0.034 * q, 0.014 * q, A, { k: 0.03 }));
  mir((s, n) => {
    m.bone('wing' + n, 'chest', [s * 0.1 * q, y, 0]).bone('wing' + n + '2', 'wing' + n, [s * 0.36 * q, y + 0.05 * q, -0.04 * q]);
    m.sheet((u, w) => (w < 0.4 ? [['wing' + n, 1]] : w > 0.65 ? [['wing' + n + '2', 1]] : [['wing' + n, (0.65 - w) / 0.25], ['wing' + n + '2', (w - 0.4) / 0.25 + 0.001]]), 15, 17, (u, w) => { const z0 = 0.27 - w * 0.3 - w * w * 0.12, z1 = -0.27 + w * 0.02 - S(w * PI) * -0.06; return [s * (0.07 + w * 0.66) * q, y + (0.24 * w * w - 0.02 * S(u * PI)) * q + 0.015, (z0 + (z1 - z0) * u * (1 - w * 0.72)) * q]; }, (u, w) => { if (w > 0.93 || u < 0.05) return E1; if (u > 0.93) return M; const k = S(w * 19 + S(u * 6) * 1.5) + S(u * 13 + w * 5) * 0.6; return k > 1.05 ? B : k > 0.72 ? M : v.lerp(hex(A), hex('#1a2f70'), w); }, { th: (u, w) => 0.028 * q * Math.sqrt(Math.max(0, S(PI * Math.min(0.995, Math.max(0.005, u))))) * (1 - w * 0.88) + 0.003 });
    tul(m, 'wing' + n + '2', [s * 0.72 * q, y + 0.23 * q, -0.16 * q], [s * 0.4, 0.25, -1], 0.5, 0.09, '#bff0ff', '#ffffff', { y: [0, 1, 0], part: 'ruzgar', em: 0.4, dal: 0.2, siv: 0.7 });
  });
  m.cap('tail1', [0, y, -0.22 * q], [0, y + 0.01, -0.46 * q], 0.05 * q, 0.026 * q, A, { k: 0.05 }).cap('tail2', [0, y + 0.01, -0.46 * q], [0, y + 0.1 * q, -0.9 * q], 0.026 * q, 0.009, A, { k: 0.02 });
  alt(m, B, y - 0.02 * q, 0.015);
  tul(m, 'tail2', [0, y + 0.1 * q, -0.88 * q], [0, 0.3, -1], 0.3 * q, 0.2 * q, M, E1, { y: [1, 0, 0], isin: 5, dis: 0.1 });
  sub(m, 'yuzgec', 0.018, () => { for (let i = 0; i < 5; i++) petal(m, i < 3 ? 'hips' : 'tail1', [0, y + (0.075 - i * 0.008) * q, (0.02 - i * 0.085) * q], [0, 1, -1], (0.12 - i * 0.012) * q, 0.07 * q, 0.2, M, { up: [1, 0, 0], tip: 1, cf: t => (t > 0.55 ? E1 : M) }); });
  sub(m, 'tac', 0.013, () => { m.ball('head', [0, y + 0.112 * q, 0.18 * q], [0.03 * q, 0.02 * q, 0.036 * q], '#7ff8ff', { gl: 1, em: 0.6, k: 0 }); mir(s => m.chain('head', [[0, y + 0.115 * q, 0.22 * q], [s * 0.05 * q, y + 0.11 * q, 0.2 * q], [s * 0.075 * q, y + 0.1 * q, 0.12 * q], [s * 0.05 * q, y + 0.1 * q, 0.03 * q]], [0.01, 0.012, 0.012, 0.004], E1, { gl: 0.9, k: 0.002 })); });
  govde(m);
  const h = { p: [0, y + 0.02 * q, 0.17 * q], r: [0.15 * q, 0.095 * q, 0.13 * q], b: 'head' };
  mir((s, n) => { m.ball('head', [s * 0.105 * q, y + 0.075 * q, 0.2 * q], 0.05 * q, A, { k: 0.03 }); m.decal('eye' + n, 'head', [s * 0.112 * q, y + 0.085 * q, 0.243 * q], [s * 0.4, 0.25, 1], 0.1 * q, 0.1 * q); });
  m.decal('mouth', 'head', P(h, 0, -0.16), [0, 0, 1], 0.11 * q, 0.07 * q);
  m.meta = { plan: 'fish', lid: A };
});
E('dipsultan', 'Dipsultan', 'Sönmeyen Uçurum', 'su isik', 'guclu', 'Işığın hiç inmediği yerde kendi göğünü kurmuş; yıldızların hepsi onun fenerleri. Karanlıktan korkanı en dibe çağırır, orası en aydınlık yerdir.', 'derin ofkeli #ffcf4a', m => {
  const q = 1.95, y = 0.86, A = '#231a4a', E1 = '#ffd15c', M = '#5ff0e4', k = balik(m, { q, y, g: [0.22, 0.21, 0.24], bas: 1.2, ku: 1.25, c: A, b: '#54409a', kar: -0.3, ky: 'yelpaze', kL: 0.6, sy: 'yok', f: '#7a4ad8', f2: M, pL: 0.12 });
  benek(m, M, { p: [0, y, -0.02 * q], r: [0.215 * q, 0.21 * q, 0.24 * q], n: 22, k: 0.02 * q, y0: -0.5, y1: 0.9, em: 1 });
  m.tint((x, Y, z) => (z < 0.15 * q && Math.abs(Y - y + 0.03 * q - S(z * 11) * 0.03) < 0.007 * q ? [...hex(M), 1, 1] : null));
  tulkuyruk(m, k, 0.62, 0.4, '#5a34b8', M, { uc3: 1, em: 0.25, dis: 0.12 });
  tulsirt(m, k, 0.5, 0.56, '#5a34b8', M, { em: 0.25, dis: 0.14, nd: 12 });
  tulyan(m, k, 0.42, 0.26, '#5a34b8', M, { em: 0.25, dis: 0.1 });
  // üç fener: ortada büyük, iki yanda küçük
  const fener = (kb, T, r) => { m.bone(kb, 'head', T[0]); sub(m, 'kamis', 0.015, () => { m.chain(kb, T, T.map((_, i) => (0.026 - i * 0.005) * q), A, { k: 0.02 }); const L = T[T.length - 1], c = add(L, [0, -r * 1.5, 0]); m.ball(kb, c, [r * 0.86, r * 1.05, r * 0.86], E1, { em: 1, k: 0 }).cap(kb, add(c, [0, r * 0.75, 0]), add(c, [0, r * 1.5, 0]), r * 0.95, r * 0.12, '#e0a02e', { gl: 0.9, k: 0 }).torus(kb, add(c, [0, -r * 0.85, 0]), r * 0.62, r * 0.18, '#e0a02e', { gl: 0.9 }); for (let i = 0; i < 6; i++) { const b = (i / 6) * T2; m.cap(kb, add(c, [S(b) * r * 0.9, r * 0.8, C(b) * r * 0.9]), add(c, [S(b) * r * 0.68, -r * 0.85, C(b) * r * 0.68]), r * 0.09, r * 0.09, '#e0a02e', { gl: 0.9, k: 0 }); } m.ball(kb, add(c, [0, -r * 1.15, 0]), r * 0.16, '#ff6f9a', { em: 0.6, k: 0 }); }); };
  fener('earL', [[0, y + 0.2 * q, 0.08 * q], [0, y + 0.42 * q, 0.12 * q], [0, y + 0.5 * q, 0.28 * q], [0, y + 0.42 * q, 0.4 * q]], 0.066 * q);
  fener('earR', [[0.09 * q, y + 0.18 * q, 0.02 * q], [0.22 * q, y + 0.36 * q, 0.04 * q], [0.33 * q, y + 0.34 * q, 0.14 * q]], 0.042 * q);
  fener('ek1', [[-0.09 * q, y + 0.18 * q, 0.02 * q], [-0.22 * q, y + 0.36 * q, 0.04 * q], [-0.33 * q, y + 0.34 * q, 0.14 * q]], 0.042 * q);
  tac(m, 'head', [0, y + 0.2 * q, -0.02 * q], 0.09 * q, '#f6c945', { n: 8, tas: '#ff5e9a', tas2: M });
  sub(m, 'dis', 0.014, () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 0.042 * q; spike(m, 'head', [x, y - 0.08 * q, Math.sqrt(Math.max(0.01, 1 - (x / (0.21 * q)) ** 2)) * 0.155 * q + 0.14 * q], [x * 0.8, 1, 0.2], (0.075 + (i % 2) * 0.045) * q, 0.018 * q, '#fff4dc', { gl: 0.5, k: 0.005 }); } });
  govde(m);
  yuz(m, k.h, { ...W, ex: 0.52, ey: 0.22, es: 0.4, my: -0.35, mw: 1, ag: 'wide', lid: A, isil: E1, cheek: 0 });
});
E('yakamozan', 'Yakamozan', 'Yakamoz Elçisi', 'su isik', 'hizli', 'Atladığı yerde deniz ışıldamaya başlar. Ayın denize bıraktığı mektupları kıyıya o taşır.', 'yunus asil #6a4ae0 #a8f0ff b=.8', m => {
  const q = 1.9, y = 0.84, A = '#2f55b0', E1 = '#9ff4ff', Y1 = '#ffe9a0', k = balik(m, { q, y, g: [0.15, 0.16, 0.3], c: A, b: '#f4fbff', kar: -0.08, ky: 'duz', sy: 'uc', sL: 1.35, kL: 1.45, f: '#2f55b0', f2: E1, pL: 0.27, pw: 0.11, pz: -0.3 });
  m.tint((x, Y, z) => { const t = (y - 0.012 * q + S((z / q) * 13) * 0.03 * q - Y) / (0.012 * q); return Math.abs(t) < 1 ? [...hex(E1), 1, 0.9] : null; });
  benek(m, '#ffffff', { p: [0, y + 0.02 * q, -0.08 * q], r: [0.145 * q, 0.16 * q, 0.27 * q], n: 18, k: 0.018 * q, y0: 0.15, em: 1 });
  sub(m, 'ay', 0.015, () => { for (let i = 0; i < 13; i++) { const a = -2.1 + (i / 12) * 4.2, r = 0.085 * q; m.ball('hips', [S(a) * r, y + 0.3 * q - C(a) * r, -0.02 * q], (0.026 - Math.abs(i - 6) * 0.0036) * q, Y1, { em: 1, k: 0.012 }); } });
  mir((s, n) => { tul(m, 'wing' + n, [s * 0.13 * q, y - 0.05 * q, 0.02 * q], [s * 0.9, -0.05, -0.9], 0.7, 0.24, '#5f8fe8', E1, { y: [0, 0.4, 1], isin: 4, em: 0.35, dal: 0.12 }); tul(m, 'tail2', [s * 0.12 * q, y, k.z1 - 0.12 * q], [s * 0.6, 0.12, -1], 0.62, 0.22, '#5f8fe8', E1, { y: [0, 1, 0.1], isin: 4, em: 0.4, dal: 0.14, faz: s }); });
  isilti(m, 'chest', [[[0.42, y + 0.28, 0.1], 0.03], [[-0.4, y + 0.38, -0.2], 0.036], [[0.36, y - 0.26, -0.5], 0.03], [[-0.34, y - 0.2, 0.3], 0.026], [[0.24, y + 0.5, -0.5], 0.024]], '#ffffff', { c2: Y1 });
  govde(m);
  yuz(m, k.h, { ...W, ex: 0.66, ey: 0.02, es: 0.5, mp: P(k.h, 0, -0.55, 1.45), mn: [0, -0.3, 1], mw: 0.3, lid: A, cheek: 0 });
});
E('umbalada', 'Umbalada', 'Gezen Ada', 'su', 'can', 'Sırtındaki kasabada her sabah horozlardan önce martılar uyanır. Balina derin nefes alınca köprü biraz yükselir, kimse bunu garipsemez.', 'yunus uykulu #2f8f9f b=.82 sc=#eaf4fa', m => {
  const q = 2.35, y = 0.8, A = '#2f5a94', k = balik(m, { q, y, g: [0.24, 0.215, 0.31], bas: 1.15, ku: 1.3, c: A, b: '#eef6fb', kar: -0.15, ky: 'duz', sy: 'yok', kL: 1.05, f: A, f2: '#7fb0e0', pL: 0.24, pw: 0.13, pz: -0.2 });
  const T = y + k.b * 0.9;
  sub(m, 'cimen', 0.026, () => { m.ball('hips', [0, T, -0.05 * q], [0.21 * q, 0.055 * q, 0.27 * q], '#6fbf5a', { k: 0.03 }).ball('hips', [0, T - 0.02 * q, -0.05 * q], [0.235 * q, 0.045 * q, 0.3 * q], '#e8d3a0', { k: 0.02 }); });
  for (const [x, z, s, r, c, d] of [[-0.1, 0.08, 1, 20, '#fff4e4', '#d0553f'], [0.02, 0.0, 0.85, -14, '#ffe2b8', '#c8463a'], [-0.12, -0.1, 0.9, 40, '#f4f8ff', '#3f7fb0'], [0.11, -0.13, 0.95, -30, '#ffe8d0', '#d0553f']]) ev(m, 'hips', [x * q, T + 0.03 * q, z * q], [0.04 * q * s, 0.036 * q * s, 0.036 * q * s], c, d, { rot: r, baca: '#8a5a44' });
  kule(m, 'hips', [0.13 * q, T + 0.03 * q, 0.04 * q], 0.036 * q, 0.2 * q, '#fff6e8', '#e2574c', { kusak: '#e2574c', pen: 4, py: 0.93, part: 'fener' });
  agac(m, 'hips', [-0.16 * q, T + 0.02 * q, 0.0], 0.045 * q, 0.042 * q, '#4a9a4f', { c2: '#6fbf5a' });
  agac(m, 'hips', [0.02 * q, T + 0.03 * q, -0.2 * q], 0.06 * q, 0.05 * q, '#3f8a4a', { c2: '#5fb05a', s: 8 });
  agac(m, 'hips', [0.17 * q, T + 0.01 * q, -0.06 * q], 0.04 * q, 0.034 * q, '#4a9a4f', { c2: '#ff9ac0', s: 3 });
  sub(m, 'iskele', 0.014, () => { for (let i = 0; i < 4; i++) m.box('hips', [(0.2 + i * 0.022) * q, T - 0.012 * q, 0.1 * q], [0.009 * q, 0.005 * q, 0.03 * q], 0.002, '#a8743f', { k: 0 }); });
  m.tint((x, Y, z) => (Y < y - 0.07 * q && z > -0.12 * q && S((x * 95) / q) > 0.72 ? [...hex('#b8cfe0'), 0.9] : null));
  benek(m, '#cfe0ee', { p: [0, y, 0], r: [k.a, k.b, k.c], n: 14, k: 0.016 * q, y0: -0.05, y1: 0.4 });
  sub(m, 'su', 0.018, () => { const t = [0, y + 0.2 * q, 0.22 * q]; m.cap('head', t, add(t, [0, 0.11 * q, 0]), 0.014 * q, 0.018 * q, '#c4f1ff', { em: 0.35, gl: 1 }); mir(s => m.chain('head', [add(t, [0, 0.1 * q, 0]), add(t, [s * 0.04 * q, 0.15 * q, 0]), add(t, [s * 0.08 * q, 0.11 * q, 0]), add(t, [s * 0.09 * q, 0.06 * q, 0])], [0.018 * q, 0.018 * q, 0.014 * q, 0.006 * q], '#c4f1ff', { em: 0.35, gl: 1, k: 0.02 })); });
  govde(m);
  yuz(m, k.h, { ...W, ex: 0.78, ey: 0.1, es: 0.26, my: -0.42, mw: 0.78, ag: 'wide', lid: A, cy: -0.35 });
});
E('vandilber', 'Vandilber', 'Gölün Dilberi', 'su', 'buyucu', 'Akıntıya karşı bin kere yüzünce pulları inciye dönmüş. Van Gölü onu görünce dalgalanmayı unutur.', 'altinbalik asil #5a4ad0 #ffc8f0 kir=3', m => {
  const q = 1.85, y = 0.84, A = '#cfc4ee', P1 = '#8f6fd8', k = balik(m, { q, y, g: [0.125, 0.14, 0.3], c: A, b: '#ffffff', ky: 'catal', kL: 0.5, sy: 'yok', f: P1, f2: '#ffd0ec', pL: 0.1 });
  m.tint((x, Y, z) => (Y > y + 0.05 * q ? [...hex(P1), cl((Y - y - 0.05 * q) / (0.05 * q)) * 0.9] : null));
  tulkuyruk(m, k, 0.92, 0.36, '#a884ea', '#ffe0f4', { ac: 0.55, uc3: 1, kenar: '#ffffff', dal: 0.14 });
  tulsirt(m, k, 0.5, 0.5, '#a884ea', '#ffe0f4', { eg: 1.0, kenar: '#ffffff' });
  tulyan(m, k, 0.56, 0.22, '#c4a8f4', '#ffe0f4', { kenar: '#ffffff', dz: 0.85 });
  // inci örgülü taç, gümüş işlemeli gerdan
  sub(m, 'tac', 0.012, () => { for (let i = -3; i < 4; i++) { const p = P(k.h, i * 0.17, 0.92 - Math.abs(i) * 0.05, 0.12), H = (0.12 - Math.abs(i) * 0.022) * q; m.cap('head', p, add(p, [i * 0.012 * q, H, -0.02 * q]), 0.012 * q, 0.004, '#dfe6f2', { gl: 1, k: 0.004 }); m.ball('head', add(p, [i * 0.012 * q, H, -0.02 * q]), 0.018 * q, i % 2 ? '#ffd0ec' : '#fffaf4', { gl: 1, em: 0.3, k: 0 }); } });
  sub(m, 'inci', 0.012, () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) { const a = -1.5 + (i / 10) * 3; m.ball('chest', [S(a) * k.a * 1.03, y - C(a) * k.b * (0.98 + r * 0.02), (0.1 - r * 0.045) * q], 0.015 * q, (i + r) % 3 ? '#fffaf4' : '#9fd8ff', { gl: 1, em: 0.15, k: 0 }); } });
  isilti(m, 'chest', [[[0.36, y + 0.3, 0.2], 0.03], [[-0.38, y + 0.2, -0.1], 0.026], [[0.3, y - 0.3, -0.3], 0.028]], '#fff6ff');
  govde(m);
  yuz(m, k.h, { ...W, lid: A, cheek: 1 });
});
E('kilichakan', 'Kılıçhakan', 'Dalgayı Bölen', 'su', 'guclu', 'Kılıcını bir kez savurdu mu deniz ikiye ayrılır, kapanması bir gün sürer. Balıkçı ağlarını kesmesi kızdırmaz: içindekiler çok gençti.', 'kopekbaligi kararli #ffb52e kas=.7', m => {
  const q = 1.95, y = 0.86, A = '#22347c', R = '#d23a3a', k = balik(m, { q, y, g: [0.13, 0.145, 0.31], c: A, b: '#e8f0fa', ky: 'hilal', kL: 1.6, sy: 'yok', f: R, f2: '#ffc05a', pL: 0.26, pw: 0.1 });
  tulsirt(m, k, 0.72, 0.78, R, '#ffc05a', { eg: 0.45, z: -0.05, isin: 8, dis: 0.1, nd: 14, kenar: '#ffe08a' });
  serit(m, '#4f6fd0', { f: 40 / q, w: 0.35, eg: 0.3, kosul: (x, Y, z) => Y > y + 0.0 && z < 0.02 });
  const a = P(k.h, 0, -0.02, 0.85);
  sub(m, 'kilic', 0.015, () => {
    m.chain('head', [a, add(a, [0, 0.01 * q, 0.2 * q]), add(a, [0, 0.05 * q, 0.42 * q]), add(a, [0, 0.14 * q, 0.62 * q])], [0.046 * q, 0.05 * q, 0.044 * q, 0.006], '#eef6fc', { gl: 1, k: 0.01, flat: [[1, 0, 0], 0.32] });
    m.cap('head', add(a, [0, 0.012 * q, 0.1 * q]), add(a, [0, 0.06 * q, 0.44 * q]), 0.014 * q, 0.008 * q, '#f0c45a', { gl: 1, k: 0.002, flat: [[1, 0, 0], 1.8] });
    m.torus('head', add(a, [0, 0, 0.03 * q]), 0.066 * q, 0.018 * q, '#f0c45a', { gl: 1, rot: [90, 0, 0] });
    for (const s of [1, -1]) m.cap('head', add(a, [0, s * 0.05 * q, 0.03 * q]), add(a, [0, s * 0.12 * q, 0.07 * q]), 0.022 * q, 0.008 * q, '#f0c45a', { gl: 1, k: 0.01 });
  });
  // zırh yakalık ve kaşlık
  sub(m, 'zirh', 0.016, () => { for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const an = -1.5 + (i / 6) * 3, p = [S(an) * k.a * 0.98, y + C(an) * k.b * 0.96, (0.09 - j * 0.07) * q]; petal(m, j ? 'hips' : 'chest', p, [S(an) * 0.35, C(an) * 0.35, -1], 0.12 * q, 0.085 * q, 0.28, '#c4d2e6', { up: [S(an), C(an), 0], gl: 0.8, cf: t => (t > 0.72 ? '#f0c45a' : '#c4d2e6'), k: 0.006 }); } mir(s => m.cap('head', P(k.h, s * 0.2, 0.62, 0.86), P(k.h, s * 0.9, 0.62, 0.1), 0.026 * q, 0.014 * q, '#f0c45a', { gl: 0.9, k: 0.006 })); m.ball('head', P(k.h, 0, 0.66, 0.86), 0.03 * q, '#ff4d5e', { gl: 1, em: 0.3, k: 0 }); });
  govde(m);
  yuz(m, k.h, { ...W, my: -0.45, mw: 0.34, lid: A, cheek: 0 });
});
E('karidev', 'Karidev', 'Mercan Zırhlısı', 'su', 'guclu', 'Zırhını her dolunayda kendi elleriyle parlatır. Meydan okuyanı önce çaya çağırır, düelloya sıra pek gelmez.', 'boncuk kararli #ffb52e sc=#401a1a b=.8 kas=.5', m => {
  const q = 1.75, y = 0.7, A = '#b8322e', B = '#ff9a6a', E1 = '#ffcf4a';
  m.cur.cell = 0.042;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.12, 0.08 * q]).bone('head', 'chest', [0, y + 0.3, 0.14 * q]).bone('tail1', 'hips', [0, y - 0.04, -0.16 * q]).bone('tail2', 'tail1', [0, y - 0.16, -0.32 * q]);
  const h = { p: [0, y + 0.36, 0.2 * q], r: [0.14 * q, 0.14 * q, 0.16 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.05 }).ball('chest', [0, y + 0.14, 0.08 * q], [0.17 * q, 0.17 * q, 0.15 * q], A, { k: 0.06 });
  [[0.02, -0.02, 0.155], [-0.02, -0.13, 0.145], [-0.07, -0.23, 0.13], [-0.14, -0.31, 0.11], [-0.22, -0.35, 0.09]].forEach(([Y, z, r], i) => { m.ball(i < 2 ? 'hips' : i < 3 ? 'tail1' : 'tail2', [0, y + Y * q, z * q], [r * q, r * q, r * q * 0.66], i % 2 ? B : A, { k: 0.014, cs: 0.005 }); sub(m, 'zirh', 0.016, () => { for (const a of [-1.1, 0, 1.1]) spike(m, i < 2 ? 'hips' : i < 3 ? 'tail1' : 'tail2', [S(a) * r * q * 0.92, y + (Y + C(a) * r * 0.92) * q, (z - 0.02) * q], [S(a), C(a), -0.8], 0.1 * q, 0.026 * q, E1, { gl: 0.7 }); }); });
  sub(m, 'yuzgec', 0.018, () => { for (const a of [-0.95, -0.5, 0, 0.5, 0.95]) petal(m, 'tail2', [0, y - 0.25 * q, -0.36 * q], [S(a) * 1.2, -0.45, -0.8], 0.24 * q, 0.1 * q, 0.28, A, { cf: t => (t > 0.6 ? E1 : t > 0.45 ? B : A) }); });
  mir((s, n) => {
    m.bone('ear' + n, 'head', P(h, s * 0.3, 0.6));
    sub(m, 'biyik', 0.013, () => m.chain('ear' + n, [P(h, s * 0.35, 0.75, 0.6), P(h, s * 0.8, 2.0, 0.9), P(h, s * 1.6, 2.7, 0.1), P(h, s * 2.4, 2.6, -1.3)], [0.018 * q, 0.015 * q, 0.011 * q, 0.004], E1, { k: 0.01 }));
    // kocaman kıskaçlar: biri kalkan biri mızrak
    const e = [s * 0.33 * q, y + 0.12 * q, 0.2 * q], g = [s * 0.36 * q, y + 0.24 * q, 0.34 * q];
    m.bone('wing' + n, 'chest', [s * 0.15 * q, y + 0.12 * q, 0.1 * q]).bone('wing' + n + '2', 'wing' + n, e);
    m.cap('wing' + n, [s * 0.14 * q, y + 0.12 * q, 0.1 * q], e, 0.045 * q, 0.042 * q, B, { k: 0.03 }).cap('wing' + n + '2', e, g, 0.045 * q, 0.06 * q, A, { k: 0.03 });
    const K = s > 0 ? 1.25 : 0.95;
    m.ball('wing' + n + '2', add(g, [0, 0.05 * q, 0.03 * q]), [0.085 * q * K, 0.1 * q * K, 0.11 * q * K], A, { k: 0.03 });
    for (const t of [1, -1]) m.cap('wing' + n + '2', add(g, [t * 0.045 * q * K, 0.11 * q * K, 0.07 * q]), add(g, [t * 0.012 * q, 0.24 * q * K, 0.13 * q]), 0.044 * q * K, 0.01, t > 0 ? E1 : B, { gl: 0.5, k: 0.012 });
    sub(m, 'zirh', 0.016, () => { for (let j = 0; j < 2; j++) { m.ball('wing' + n, [s * (0.17 + j * 0.035) * q, y + (0.2 - j * 0.04) * q, 0.09 * q], [0.08 * q, 0.045 * q, 0.095 * q], '#8a1f2a', { gl: 0.6, rot: [0, 0, -s * 25], k: 0.004 }); m.torus('wing' + n, [s * (0.175 + j * 0.035) * q, y + (0.185 - j * 0.04) * q, 0.09 * q], 0.075 * q, 0.011 * q, E1, { gl: 0.9, rot: [0, 0, -s * 25] }); } });
    for (let i = 0; i < 4; i++) sub(m, 'leg', 0.016, () => m.chain('hips', [[s * 0.1 * q, y - 0.06 * q, (0.1 - i * 0.08) * q], [s * 0.2 * q, y - 0.12 * q, (0.13 - i * 0.1) * q], [s * 0.18 * q, y - 0.32 * q, (0.17 - i * 0.12) * q]], [0.026 * q, 0.02 * q, 0.006], B, { k: 0.01 }));
  });
  migfer(m, h, '#8a1f2a', E1, { tas: '#5ff0e4', H: 0.25, burun: 0 });
  sub(m, 'zirh', 0.015, () => mir(s => m.chain('head', [P(h, s * 0.5, 0.85, 0.2), P(h, s * 1.0, 1.45, 0.1), P(h, s * 0.85, 2.0, 0.3)], [0.03 * q, 0.022 * q, 0.004], E1, { gl: 0.9, k: 0.01 })));
  govde(m);
  yuz(m, h, { plan: 'fish', ex: 0.5, ey: 0.02, es: 0.5, my: -0.46, mw: 0.42, lid: A, cheek: 0 });
});
E('alacaglayan', 'Alaçağlayan', 'Dağdan İnen Nehir', 'su', 'denge', 'Bir çağlayanı tersine tırmanmış, tepesinde nehrin kendisi olmuş. Geçtiği derenin iki yakası bahar boyu yeşil kalır.', 'balik asil #ffd24a sc=#e8f6e8', m => {
  const q = 1.9, y = 0.84, A = '#1f7f6a', k = balik(m, { q, y, g: [0.125, 0.14, 0.3], c: A, b: '#eafaf0', cz: '#ff9a6a', ky: 'catal', kL: 0.6, sy: 'yok', f: '#2fb89a', f2: '#c8fff0', pL: 0.14 });
  benek(m, '#ffb45a', { p: [0, y, -0.06 * q], r: [0.12 * q, 0.14 * q, 0.26 * q], n: 18, k: 0.022 * q, y0: 0.05, ic: '#c8402e' });
  // çağlayan yele: baştan kuyruğa akan su
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.24; tul(m, i % 2 ? 'chest' : 'head', P(k.h, x, 0.88 - Math.abs(x) * 0.3, 0.1 - i * 0.05), [x * 0.7, 0.5 - Math.abs(x) * 0.3, -1], (0.62 - Math.abs(x) * 0.3), 0.17, '#5fd8f0', '#ffffff', { y: [1, 0, 0], dal: 0.12, faz: i * 1.3, isin: 4, em: 0.25, part: 'akinti', kiv: -0.16 }); }
  tulkuyruk(m, k, 0.8, 0.36, '#3fc8d8', '#ffffff', { uc3: 1, dis: 0.1, em: 0.15 });
  tulyan(m, k, 0.5, 0.26, '#2fb89a', '#dafff4', { dis: 0.1 });
  tulsirt(m, k, 0.34, 0.56, '#2fb89a', '#dafff4', { eg: 1.2, dis: 0.12, nd: 12, z: -0.4 });
  sub(m, 'su', 0.016, () => { for (const [x, Y, z, r] of [[0.3, 0.3, -0.2, 0.034], [-0.28, 0.34, 0.1, 0.028], [0.34, 0.1, 0.3, 0.024], [-0.36, -0.1, -0.3, 0.03], [0.2, 0.44, -0.5, 0.026]]) m.ball('chest', [x, y + Y, z], [r * 0.8, r * 1.2, r * 0.8], '#c4f6ff', { gl: 1, em: 0.4, k: 0 }); });
  boynuz(m, k.h, 'geyik', '#c98a4a', '#ffd08a', { k: 0.62, yap: '#7fd06a' });
  sub(m, 'biyik', 0.013, () => mir(s => m.chain('head', [P(k.h, s * 0.35, -0.35, 1.0), P(k.h, s * 0.9, -0.6, 1.35), P(k.h, s * 1.5, -0.9, 1.0), P(k.h, s * 1.8, -0.5, 0.4)], [0.016, 0.014, 0.01, 0.004], '#ffb45a', { k: 0.01 })));
  govde(m);
  yuz(m, k.h, { ...W, lid: A, cheek: 0 });
});
E('nakkasmur', 'Nakkaşmur', 'Fermanı Yazan', 'su golge', 'buyucu', 'Yazdığı söz denizde bin yıl silinmez. Yalan yazmaya kalkışınca mürekkebi kurur; bu yüzden ona herkes güvenir.', 'ahtapot asil #ffd15c sc=#efe4ff', m => {
  const q = 1.7, y = 0.44 * q, A = '#241f5c', B = '#b49cff', E1 = '#f0c45a';
  m.cur.cell = 0.04;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.05, 0]).bone('head', 'chest', [0, y + 0.08 * q, 0]);
  const h = { p: [0, y + 0.13 * q, 0.02], r: [0.165 * q, 0.15 * q, 0.165 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.05 });
  for (let i = 0; i < 4; i++) m.bone('skirt' + i, 'hips', [S((i * PI) / 2) * 0.09 * q, y, C((i * PI) / 2) * 0.09 * q]);
  // manto başlık: sivri, tuğralı
  m.chain('head', [[0, y + 0.2 * q, -0.02], [0, y + 0.42 * q, -0.05 * q], [0, y + 0.62 * q, -0.12 * q], [0.02, y + 0.74 * q, -0.24 * q]], [0.175 * q, 0.15 * q, 0.085 * q, 0.02 * q], A, { k: 0.06 });
  m.tint((x, Y, z) => { if (Y < y + 0.25 * q) return null; const a = Math.atan2(x, z), t = S(a * 4 + (Y * 24) / q) + 0.6 * S(a * 8 - (Y * 34) / q); return t > 1.05 ? [...hex(E1), 1, 0.35] : null; });
  sub(m, 'zirh', 0.015, () => { m.torus('head', [0, y + 0.245 * q, -0.01], 0.178 * q, 0.016 * q, E1, { gl: 0.9 }); m.torus('head', [0, y + 0.47 * q, -0.065 * q], 0.142 * q, 0.012 * q, E1, { gl: 0.9, rot: [-12, 0, 0] }); m.ball('head', P(h, 0, 0.72, 0.86), [0.032 * q, 0.04 * q, 0.02 * q], '#ff5e9a', { gl: 1, em: 0.4, k: 0 }); });
  mir((s, n) => { m.bone('wing' + n, 'head', [s * 0.13 * q, y + 0.45 * q, -0.04]); tul(m, 'wing' + n, [s * 0.12 * q, y + 0.46 * q, -0.06], [s, 0.45, -0.25], 0.36 * q, 0.3 * q, '#4a3aa0', B, { y: [0, 1, 0.2], isin: 6, dis: 0.14, nd: 10, em: 0.15, kenar: E1 }); });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * T2 + 0.39, b = 'skirt' + (Math.round(a / (PI / 2)) % 4), g = (R, Y, e = 0) => [S(a + e) * R * q, y + Y * q, C(a + e) * R * q], uzun = i === 0 || i === 7; const L = uzun ? [g(0.08, 0), g(0.22, -0.1), g(0.36, -0.02), g(0.4, 0.16)] : [g(0.08, 0), g(0.17, -0.18), g(0.24, -0.34), g(0.38, -0.36, 0.1), g(0.4, -0.27, 0.2)]; m.chain(b, L, [0.044, 0.038, 0.03, 0.02, 0.008].slice(0, L.length).map(x => x * q), A, { k: 0.02 }); for (let j = 1; j < 3; j++) m.paint('ball', [add(L[j], [S(a) * 0.015 * q, 0.02 * q, C(a) * 0.02 * q]), 0.02 * q], B, { soft: 0.004, em: 0.3 }); }
  // tüy kalem ve ferman
  const kp = [S(0.39) * 0.4 * q + 0.12 * q, y + 0.1 * q, C(0.39) * 0.4 * q - 0.04 * q], fp = [-S(0.39) * 0.42 * q, y + 0.1 * q, C(0.39) * 0.4 * q];
  sub(m, 'kalem', 0.014, () => { m.cap('skirt0', add(kp, [-0.02, -0.12 * q, 0.03]), add(kp, [0.05 * q, 0.16 * q, -0.02 * q]), 0.008 * q, 0.008 * q, '#fff4dc', { k: 0 }); petal(m, 'skirt0', add(kp, [0.02 * q, 0.04 * q, 0]), [0.9, 1, -0.2], 0.36 * q, 0.12 * q, 0.25, '#ffffff', { cf: t => (t > 0.6 ? B : '#ffffff'), curve: -0.2, tip: 1 }); });
  sub(m, 'sayfa', 0.014, () => { m.sheet('skirt3', 7, 13, (u, t) => add(fp, [(u - 0.5) * 0.24 * q, (0.17 - t * 0.44) * q, (S(t * 5) * 0.03 + 0.02) * q]), (u, t) => { if (u < 0.08 || u > 0.92) return E1; if (t < 0.28 && Math.hypot((u - 0.5) * 1.1, (t - 0.17) * 1.8) < 0.17 && S(u * 40 + t * 20) > -0.1) return '#c8323e'; return t > 0.32 && ((t * 13) % 1) < 0.4 && u > 0.16 && u < 0.84 ? '#3a2f6a' : '#fff4dc'; }, { th: () => 0.006 }); for (const t of [0.17, -0.27]) m.cap('skirt3', add(fp, [-0.15 * q, t * q, 0.02 * q]), add(fp, [0.15 * q, t * q, 0.02 * q]), 0.016 * q, 0.016 * q, E1, { gl: 0.8, k: 0 }); });
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.46, ey: 0.02, es: 0.56, my: -0.52, mw: 0.34, lid: A });
});
E('sedefhan', 'Sedefhan', 'Sedef Tahtı', 'su isik', 'can', 'Kabuğu açılınca içinden bir saray odası görünür: duvarı sedef, tavanı deniz. Derdi olan inci tanesi gibi yanına oturur, hafifler.', 'boncuk asil #6a4ad0 sc=#ffeaf4 kir=2 b=.7', m => {
  const q = 1.7, y = 0.42 * q, A = '#5a5fa0', B = '#f0fbff', E1 = '#f0c45a', PN = '#ffb0cc';
  tek(m, { q, y0: 0.24, plan: 'float' });
  // yelpaze biçimli iki kabuk
  const kabuk = (up, R, cA, cB) => m.sheet('head', 57, 13, (u, r) => { const a = u * T2, e = 1 + 0.06 * C(a * 13), rr = R * q * r * e, x = S(a) * rr * 1.08, z = C(a) * rr, H = (1 - r * r) * 0.19 * q; return up ? [x, y + 0.02 * q + z * 0.95 + 0.33 * q + H * 0.35, -0.22 * q + z * -0.1 - H * 0.9] : [x, y - 0.06 * q - H, z * 0.95]; }, (u, r) => { const a = u * T2, k = 0.5 + 0.5 * C(a * 13); return r > 0.94 ? E1 : r > 0.86 ? B : v.lerp(hex(cA), hex(cB), k * 0.75 * r + (up ? 0.18 : 0)); }, { th: (u, r) => 0.022 * q * Math.sqrt(Math.max(0, 1 - r * r)) + 0.007, gl: 0.7 });
  kabuk(true, 0.4, A, '#ffd0ec');
  kabuk(false, 0.38, A, '#a8d8ff');
  m.ball('head', [0, y - 0.05 * q, 0], [0.31 * q, 0.07 * q, 0.3 * q], '#ff9fc0', { k: 0.05 }).ball('head', [0, y + 0.12 * q, -0.02 * q], [0.2 * q, 0.21 * q, 0.18 * q], PN, { k: 0.06 });
  sub(m, 'inci', 0.015, () => { for (let i = 0; i < 17; i++) { const a = -1.75 + (i / 16) * 3.5; m.ball('head', [S(a) * 0.33 * q, y - 0.02 * q, C(a) * 0.31 * q], (0.026 + (i % 2) * 0.008) * q, i % 4 ? '#fffaf4' : '#ffd0ec', { gl: 1, em: 0.25, k: 0 }); } for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) { const a = (i - (6 - r) / 2) * 0.24; m.ball('head', [S(a) * 0.2 * q, y + (0.0 + r * -0.012 + Math.abs(a) * 0.07) * q - r * 0.03 * q, (C(a) * 0.17 + r * 0.02) * q], 0.019 * q, '#fffaf4', { gl: 1, em: 0.25, k: 0 }); } });
  const h = { p: [0, y + 0.14 * q, -0.02 * q], r: [0.2 * q, 0.19 * q, 0.18 * q], b: 'head' };
  tac(m, 'head', P(h, 0, 0.9, 0), 0.1 * q, E1, { n: 9, H: 0.9, tas: '#ffffff', tas2: '#7fe0ff' });
  sub(m, 'inci', 0.015, () => m.ball('head', add(P(h, 0, 0.9, 0), [0, 0.13 * q, 0]), 0.06 * q, '#ffffff', { gl: 1, em: 0.6, k: 0 }));
  isilti(m, 'head', [[[0.42 * q, y + 0.4 * q, 0.1], 0.02 * q], [[-0.44 * q, y + 0.3 * q, 0.12], 0.024 * q], [[0.3 * q, y + 0.66 * q, 0], 0.018 * q]], '#ffffff', { c2: '#ffd0ec' });
  govde(m);
  yuz(m, h, { plan: 'float', ex: 0.4, ey: 0.0, es: 0.6, my: -0.36, mw: 0.28, lid: PN, cheek: 1 });
});
E('yengekale', 'Yengekale', 'Mercan Hisarı', 'su tas', 'dayanikli', 'Dalgakıran diye yapılmış sanılır, oysa her gece birkaç adım yer değiştirir. Limanın en sakin köşesi hep onun arkasıdır.', 'boncuk kararli #ffb03a b=.8 kas=.5', m => {
  const q = 1.75, A = '#255f74', E1 = '#f0c45a', y = 0.34;
  const k = G.kiskac(m, { q, y, g: [0.29, 0.19, 0.23], c: A, b: '#cfeee6', leg: '#2f7f8f', kis: 1.6, kc: A, ku: E1, br: 0.048, bL: 1.05, ka: 0.13, diz: 0.1 });
  benek(m, '#5fc8d0', { p: [0, k.y, 0], r: [k.a, k.b, k.c], n: 12, k: 0.03 * q, y0: 0.2 });
  // hisar: sur, burçlar, kapı
  sub(m, 'kaya', 0.026, () => { m.ball('chest', [0, k.y + 0.14 * q, -0.04 * q], [0.25 * q, 0.1 * q, 0.2 * q], '#7f8c96', { k: 0.03 }); for (const [x, z, w] of [[0.18, 0.02, 0.07], [-0.19, -0.03, 0.08], [0.02, -0.2, 0.09]]) kaya(m, 'chest', [x * q, k.y + 0.15 * q, z * q], [w * q, 0.06 * q, w * q], '#8f98a0', { rot: [x * 60, x * 200, 0] }); });
  sub(m, 'kule', 0.018, () => { for (let i = 0; i < 18; i++) { const a = (i / 18) * T2; m.box('chest', [S(a) * 0.17 * q, k.y + 0.24 * q, (C(a) * 0.14 - 0.04) * q], [0.03 * q, (i % 2 ? 0.062 : 0.044) * q, 0.018 * q], 0.004, i % 2 ? '#dccba8' : '#c8b48e', { rot: [0, (a * 180) / PI, 0], k: 0.002, cs: 0.002 }); } });
  kule(m, 'chest', [0, k.y + 0.2 * q, -0.06 * q], 0.075 * q, 0.24 * q, '#e2d2b0', '#d8503f', { kusak: '#b89a70', pen: 4, py: 0.7 });
  for (const [x, z, H] of [[0.155, 0.06, 0.13], [-0.155, 0.06, 0.13], [0.14, -0.16, 0.16], [-0.14, -0.16, 0.16]]) kule(m, 'chest', [x * q, k.y + 0.18 * q, z * q], 0.042 * q, H * q, '#dccba8', '#ff8f7a', { kusak: '#b89a70', pen: 3 });
  sub(m, 'coral', 0.016, () => { for (const [x, z, c, s] of [[0.24, -0.06, '#ff7f7a', 1], [-0.25, 0.02, '#ff9ec4', 1.1], [0.05, -0.27, '#ffb35c', 1]]) { const p = [x * q, k.y + 0.13 * q, z * q]; for (const d of [-0.6, 0, 0.6]) { const e = add(p, [d * 0.09 * q * s, (0.15 - Math.abs(d) * 0.05) * q * s, 0]); m.cap('chest', p, e, 0.02 * q, 0.014 * q, c, { k: 0.01 }).ball('chest', e, 0.018 * q, '#ffe8d8', { k: 0.004 }); } } });
  mir((s, n) => sub(m, 'zirh', 0.016, () => { const g = [s * (0.29 + 0.15) * q, k.y + 0.09 * q, 0.24 * q]; m.torus('arm' + n + '2', g, 0.085 * q, 0.02 * q, E1, { gl: 0.9, rot: [80, 0, 0] }); }));
  govde(m);
  yuz(m, k.h, { plan: 'crab', ex: 0.32, ey: 0.16, es: 0.4, my: -0.32, mw: 0.34, lid: A, cx: 0.62, cy: -0.2 });
});
E('morsultan', 'Morsultan', 'Kutup Divanı', 'su buz', 'dayanikli', 'Buzdağının üstüne oturunca buzdağı değil, o daha ağır gelir. Hikâyeleri uzundur; kış da uzun olduğu için kimse şikâyet etmez.', 'ayi uykulu #7fd8ff b=.5', m => {
  const q = 1.95, A = '#6a5a7f', B = '#cfc4dc', y = 0.22 * q;
  m.cur.cell = 0.048;
  m.bone('hips', 'root', [0, y, -0.08 * q]).bone('chest', 'hips', [0, y + 0.08 * q, 0.1 * q]).bone('neck', 'chest', [0, y + 0.24 * q, 0.15 * q]).bone('head', 'neck', [0, y + 0.36 * q, 0.17 * q]).bone('tail1', 'hips', [0, y - 0.04 * q, -0.34 * q]);
  m.ball('hips', [0, y, -0.12 * q], [0.25 * q, 0.21 * q, 0.31 * q], A, { k: 0.12 }).ball('chest', [0, y + 0.12 * q, 0.09 * q], [0.24 * q, 0.26 * q, 0.2 * q], A, { k: 0.12 }).cap('tail1', [0, y - 0.03 * q, -0.35 * q], [0, y - 0.07 * q, -0.52 * q], 0.12 * q, 0.06 * q, A, { k: 0.06 }).cap('neck', [0, y + 0.2 * q, 0.12 * q], [0, y + 0.36 * q, 0.17 * q], 0.2 * q, 0.16 * q, A, { k: 0.1 });
  const h = { p: [0, y + 0.44 * q, 0.2 * q], r: [0.185 * q, 0.165 * q, 0.18 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.08 });
  m.paint('ball', [[0, y + 0.06 * q, 0.27 * q], [0.15 * q, 0.2 * q, 0.13 * q]], B, { soft: 0.03 });
  mir(s => m.ball('head', P(h, s * 0.34, -0.36, 0.98), [0.1 * q, 0.085 * q, 0.085 * q], B, { k: 0.03 }));
  m.ball('head', P(h, 0, -0.08, 1.08), [0.05 * q, 0.035 * q, 0.035 * q], '#3a2f48', { gl: 0.8, k: 0.008 });
  sub(m, 'dis', 0.015, () => mir(s => m.chain('head', [P(h, s * 0.34, -0.55, 1.12), P(h, s * 0.42, -1.5, 1.32), P(h, s * 0.3, -2.4, 1.2)], [0.04 * q, 0.032 * q, 0.006], '#fffbea', { gl: 0.7, k: 0.005 })));
  sub(m, 'biyik', 0.013, () => mir(s => { for (let i = 0; i < 4; i++) m.chain('head', [P(h, s * (0.25 + i * 0.1), -0.42, 1.38), P(h, s * (0.55 + i * 0.16), -0.75 - i * 0.05, 1.5), P(h, s * (0.8 + i * 0.2), -1.15 + i * 0.12, 1.3)], [0.012, 0.01, 0.004], '#fff6f0', { k: 0.004 }); }));
  mir((s, n) => { for (const [K, z, L] of [['F', 0.13, 0.27], ['B', -0.5, 0.24]]) { const p = [s * (K === 'F' ? 0.2 : 0.04) * q, y - (K === 'F' ? 0.03 : 0.06) * q, z * q], d = K === 'F' ? [s, -0.62, 0.15] : [s * 0.75, -0.05, -1]; m.bone('leg' + K + n, K === 'F' ? 'chest' : 'tail1', p).bone('leg' + K + n + '2', 'leg' + K + n, add(p, mul(d, L * 0.5 * q))); petal(m, 'leg' + K + n, p, d, L * q, 0.16 * q, 0.45, A, { k: 0.03 }); } });
  // kürk kaftan yakası, buz taht tacı
  yele(m, 'neck', [0, y + 0.27 * q, 0.13 * q], 0.19 * q, 0.15 * q, '#ffffff', '#cfe8ff', { n: 15, sira: 2, eg: 12, w: 0.11 * q, sark: 0.6, geri: 0.05, tip: 0, adimy: 0.05 });
  pelerin(m, { y1: y + 0.26 * q, y0: 0.08 * q, R1: 0.22 * q, R0: 0.4 * q, c: '#3a2f8a', c2: '#241f5c', tr: '#ffffff', ac: 1.2, z: -0.04 * q, sav: 0.24 * q, ez: 0.9 });
  sub(m, 'buz', 0.017, () => { m.torus('head', P(h, 0, 0.82, -0.05), 0.12 * q, 0.026 * q, '#f0c45a', { gl: 0.9 }); });
  for (let i = -3; i < 4; i++) kristal(m, 'head', add(P(h, 0, 0.82, -0.05), [S(i * 0.75) * 0.11 * q, 0, C(i * 0.75) * 0.11 * q]), [S(i * 0.75) * 0.35, 1, C(i * 0.75) * 0.2], (0.17 - Math.abs(i) * 0.018) * q, 0.024 * q, '#a8ecff', { c2: '#ffffff' });
  kolye(m, 'chest', [0, y + 0.18 * q, 0.13 * q], 0.2 * q, '#f0c45a', '#7ff0ff', { eg: 38 });
  govde(m);
  yuz(m, h, { plan: 'swim', ex: 0.46, ey: 0.2, es: 0.42, mp: P(h, 0, -0.62, 1.12), mn: [0, -0.3, 1], mw: 0.24, lid: A });
});
ana({ samurreis: { kafa: 'samur', o: { hr: 0.2 } }, buhardag: { kafa: 'semender', o: { bas: 0.9 } }, komushan: { kafa: 'inek', o: { bas: 0.9 } } });
kusdur({ sazhakan: { hs: [0.92, 0.94, 1.14], bas: 0.86 }, albatoros: { hs: [0.92, 0.9, 1.2], bas: 0.8 }, alsafak: { hs: [0.95, 0.95, 1.1], bas: 0.7 } });
E('samurreis', 'Samurreis', 'Irmak Kaptanı', 'su', 'denge', 'Irmağın kaynağından denize kadar her taşını tanır. Lülesini yalnız fırtına dindikten sonra yakar; o zaman herkes bilir ki yol açıktır.', 'boncuk kararli #6a4a2a b=.7', m => {
  const q = 1.55, A = '#6f4a30', B = '#f0d6ae', E1 = '#f0c45a', k = ayakta(m, { q, y: 0.26, bh: 0.34, r: 0.195, hr: 0.2, c: A, b: B, foot: '#4a3020', hand: '#4a3020', lr: 0.075, al: 0.27 });
  const b = burun(m, k.h, B, { w: 0.6, e: 0.4, l: 0.3 });
  kulak(m, k.h, 'yuvarlak', A, '#4a3020', { k: 0.5 });
  kuyruk(m, 'uzunkalin', k.kuy, 0.85 * q, A);
  pelerin(m, { y1: k.y + k.bh * 0.92, y0: k.y - 0.12 * q, R1: 0.185 * q, R0: 0.33 * q, c: '#1f4f8a', c2: '#17386a', tr: E1, ac: 1.0, desen: (u, w) => (w > 0.78 && w < 0.86 && S(u * 60) > -0.2 ? '#f6ead0' : null) });
  sapka(m, k.h, 'takke', '#1f4f8a', E1, { k: 1.1 });
  sub(m, 'tac', 0.014, () => { const p = P(k.h, 0, 1.12, 0.45); m.ball('head', p, 0.036 * q, '#ff5e6c', { gl: 1, em: 0.3, k: 0 }).torus('head', p, 0.044 * q, 0.011 * q, E1, { gl: 0.9, rot: [80, 0, 0] }); for (const s of [-0.6, 0, 0.6]) petal(m, 'head', add(p, [0, 0.03 * q, 0]), [s, 1.1, -0.35], 0.2 * q, 0.07 * q, 0.25, s ? '#ffffff' : '#7fe0ff', { tip: 1 }); });
  kusakla(m, k, '#c8323e', E1);
  const el = k.el(-1);
  asa(m, 'armR2', [el[0] - 0.02, 0.02, el[2] + 0.04 * q], k.h.p[1] + 0.28 * q, '#8a5a34', t => { for (const s of [-1, 0, 1]) { m.cap('armR2', add(t, [s * 0.05 * q, -0.02, 0]), add(t, [s * 0.075 * q, 0.13 * q, 0]), 0.012 * q, 0.012 * q, E1, { gl: 0.9, k: 0.006 }); spike(m, 'armR2', add(t, [s * 0.075 * q, 0.12 * q, 0]), [0, 1, 0], 0.08 * q, 0.02 * q, '#e8f4fa', { gl: 0.9 }); } m.cap('armR2', add(t, [-0.055 * q, -0.01, 0]), add(t, [0.055 * q, -0.01, 0]), 0.014 * q, 0.014 * q, E1, { gl: 0.9, k: 0.004 }); }, { bog: [0.3, 0.45, 0.88] });
  sub(m, 'lule', 0.014, () => { const p = add(b.mp, [0.03 * q, 0, 0]); m.chain('head', [p, add(p, [0.05 * q, -0.02 * q, 0.07 * q]), add(p, [0.07 * q, -0.03 * q, 0.12 * q])], [0.011 * q, 0.011 * q, 0.014 * q], '#8a5a34', { k: 0.004 }); m.cap('head', add(p, [0.07 * q, -0.03 * q, 0.12 * q]), add(p, [0.07 * q, 0.03 * q, 0.13 * q]), 0.02 * q, 0.028 * q, '#f6ead0', { k: 0.006 }); for (const [y, r] of [[0.09, 0.016], [0.14, 0.022], [0.2, 0.028]]) m.ball('head', add(p, [0.07 * q + S(y * 40) * 0.015, y * q, 0.13 * q]), r * q, '#d8f4ff', { em: 0.5, k: 0 }); });
  govde(m);
  yuz(m, k.h, { b, plan: 'biped', lid: A });
});
E('sazhakan', 'Sazhakan', 'Sazlığın Tacı', 'su yel', 'denge', 'Kanadını açınca sazlar rüzgâr esmiş gibi eğilir. Sazlıkta kaybolanı kendi izinden kıyıya çıkarır, karşılığında susam ister.', 'kus magrur #e8a02a cc=#1a2a20', m => {
  const q = 1.2, A = '#17785a', B = '#f4e4c4', E1 = '#f0c45a', k = kus(m, { st: 1, q, c: '#8a5a3c', b: B, a: '#f08a2e', kc: '#6f452e', ku: '#2f6fe0', km: '#ffffff', hc: A, nc: A, gc: '#a2643c', kan: 'acik', perde: 1, kL: 1.2 });
  gaga(m, k.h, 'yassi', '#f0b83a', { k: 1.05, c2: '#c87f1e' });
  m.tint((x, Y, z) => (Math.abs(Y - k.bo.p[1] + 0.02 * q) < 0.02 * q && z > 0 ? [...hex('#ffffff'), 1] : null));
  tac(m, 'head', P(k.h, 0, 0.8, -0.05), Rr(k.h) * 0.62, E1, { n: 7, tas: '#2fd0c0', tas2: '#ff5e6c' });
  sub(m, 'saz', 0.017, () => { for (let i = -2; i < 3; i++) { const p = P(k.h, i * 0.2, 0.78, -0.4), e = add(p, [i * 0.055 * q, (0.3 - Math.abs(i) * 0.035) * q, -0.1 * q]); m.cap('head', p, e, 0.008 * q, 0.007 * q, '#6fae4a', { k: 0 }).cap('head', lerp(p, e, 0.62), e, 0.022 * q, 0.02 * q, '#7a4a28', { k: 0.004 }).cap('head', e, add(e, [0, 0.04 * q, 0]), 0.007 * q, 0.003, '#d8b86a', { k: 0 }); } });
  kuyruk(m, 'yelpaze', k.kuy, 0.95 * q, '#2f6fe0', '#ffffff', { n: 7, ac: 1.8 });
  kuyruk(m, 'yelpaze', add(k.kuy, [0, 0.04 * q, 0.02]), 0.6 * q, A, E1, { n: 5, ac: 1.3 });
  ortu(m, { ...k, top: k.Y + 0.16 * q, r: 0.17 * q, L: 0.22 * q, y: k.Y, kan: [0.1, 0, 0] }, { desen: dokuma(['#1f6f8a', '#f0c45a', '#fff6e0', '#143f5c']), sacak: E1 });
  kolye(m, 'chest', add(k.bo.p, [0, -0.04 * q, 0]), 0.125 * q, E1, '#2fd0c0', { eg: 24 });
  govde(m);
  yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.56, ey: 0.16, lid: A });
});
E('albatoros', 'Albatoros', 'Yedi Deniz Kanadı', 'su yel', 'hizli', 'Kanadını çırpmadan bir ay uçar, rüzgârı yormadan kullanır. Yedi denizin haritası tüylerine çizilmiştir, okumak isteyen önce ona balık getirmeli.', 'kus asil #2f6fb0 cc=#1a2438', m => {
  const q = 1.15, A = '#ffffff', D = '#27406e', E1 = '#ffcf5a', k = kus(m, { st: 1, q, c: A, b: '#ffffff', a: '#ff9a3d', kc: '#e8f0f8', ku: D, km: '#5fb8e8', kan: 'acik', perde: 1, kL: 1.3, bac: 0.75, boyun: 0.8 });
  gaga(m, k.h, 'kanca', '#ffb04a', { k: 1.5 });
  kanatlar(m, [0.1 * q, k.Y + 0.1 * q, -0.16 * q], 0.55 * q, D, '#5fb8e8', { dx: 0.9, dy: 0.42, dz: -0.75, N: 7 });
  m.paint('ball', [P(k.h, 0, 0.62, -0.1), [Rr(k.h) * 0.95, Rr(k.h) * 0.42, Rr(k.h) * 1.0]], '#a8c8e8', { soft: 0.02 });
  kuyruk(m, 'yelpaze', k.kuy, 1.0 * q, D, '#ffffff', { n: 7, ac: 1.5 });
  // kaptan şapkası, dürbünlü kemer
  sub(m, 'sapka', 0.016, () => { const R = Rr(k.h), p = P(k.h, 0, 0.82, -0.08); m.cap('head', p, add(p, [0, 0.2 * R, 0]), 0.66 * R, 0.74 * R, '#1f3a78', { k: 0 }).ball('head', add(p, [0, 0.42 * R, -0.03 * R]), [0.92 * R, 0.24 * R, 0.86 * R], '#ffffff', { k: 0.01 }).torus('head', add(p, [0, 0.12 * R, 0]), 0.7 * R, 0.06 * R, E1, { gl: 0.9 }); petal(m, 'head', add(p, [0, 0.06 * R, 0.5 * R]), [0, -0.12, 1], 0.55 * R, 1.0 * R, 0.25, '#17254a', { w0: 0.6 }); m.torus('head', add(p, [0, 0.3 * R, 0.72 * R]), 0.13 * R, 0.045 * R, E1, { gl: 0.9, rot: [80, 0, 0] }).ball('head', add(p, [0, 0.3 * R, 0.74 * R]), 0.09 * R, '#7fe0ff', { gl: 1, em: 0.3, k: 0 }); });
  sub(m, 'heybe', 0.017, () => { m.torus('chest', [0, k.Y + 0.05 * q, 0.02 * q], 0.2 * q, 0.02 * q, '#8a5a34', { rot: [90, 0, 38] }); const p = [0.19 * q, k.Y - 0.06 * q, 0.02]; m.box('hips', p, [0.035 * q, 0.06 * q, 0.075 * q], 0.02, '#a8703f', { k: 0 }).box('hips', add(p, [0.012 * q, 0.03 * q, 0]), [0.03 * q, 0.035 * q, 0.08 * q], 0.014, '#7a4a28', { k: 0 }).ball('hips', add(p, [0.045 * q, 0.0, 0]), 0.012 * q, E1, { gl: 1, k: 0 }); });
  tul(m, 'neck', add(k.bo.p, [0, 0, -0.08 * q]), [0.25, 0.15, -1], 0.4 * q, 0.12 * q, '#e2574c', '#ffd0a0', { y: [1, 0, 0], w0: 0.8, dal: 0.2, siv: 0.2 });
  atki(m, 'neck', k.bo.p, 0.115 * q, '#e2574c');
  govde(m);
  yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.58, ey: 0.14, lid: A });
});
E('alsafak', 'Alşafak', 'Tuz Gölü Şafağı', 'su yel', 'buyucu', 'Güneş doğmadan önce göle iner, gökyüzünün rengini suya o verir. Tek ayak üstünde uyurken dünyayı dengede tuttuğu söylenir.', 'nokta asil #ffd04a cc=#4a1830 b=1.1 kir=2', m => {
  const q = 1.3, A = '#ff7f9f', B = '#ffd0dc', D = '#e0305f', E1 = '#ffd76a';
  m.cur.cell = 0.032; govde(m); m.cur.cell = 0.032;
  const Y = 0.78 * q, N1 = [[0, Y + 0.06 * q, 0.14 * q], [0, Y + 0.18 * q, 0.27 * q], [0, Y + 0.34 * q, 0.26 * q], [0, Y + 0.48 * q, 0.14 * q], [0, Y + 0.62 * q, 0.13 * q], [0, Y + 0.7 * q, 0.22 * q]];
  m.bone('hips', 'root', [0, Y, 0]).bone('chest', 'hips', [0, Y + 0.02, 0.08 * q]).bone('neck', 'chest', N1[1]).bone('neck2', 'neck', N1[3]).bone('head', 'neck2', N1[4]);
  m.ball('hips', [0, Y, -0.03 * q], [0.15 * q, 0.14 * q, 0.22 * q], A, { k: 0.08 }).ball('chest', [0, Y + 0.03 * q, 0.09 * q], [0.13 * q, 0.13 * q, 0.13 * q], A, { k: 0.08 });
  m.chain(['neck', 'neck', 'neck2', 'neck2', 'head'], N1, [0.075, 0.05, 0.044, 0.042, 0.045, 0.06].map(x => x * q), [A, A, B, A, A, A], { k: 0.04 });
  const h = { p: [0, Y + 0.72 * q, 0.24 * q], r: [0.085 * q, 0.082 * q, 0.1 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.05 });
  sub(m, 'gaga', 0.015, () => { const a = P(h, 0, -0.1, 0.7); m.chain('head', [a, add(a, [0, -0.02 * q, 0.1 * q]), add(a, [0, -0.09 * q, 0.15 * q]), add(a, [0, -0.15 * q, 0.13 * q])], [0.045 * q, 0.04 * q, 0.03 * q, 0.012 * q], ['#ffe8e0', '#ffb0a0', '#3a2030', '#3a2030'], { gl: 0.5, k: 0.02 }); });
  mir((s, n) => { const x = s * 0.055 * q; m.bone('leg' + n, 'hips', [x, Y, 0]).bone('leg' + n + '2', 'leg' + n, [x, Y * 0.5, -0.03 * q]); m.cap('leg' + n, [x, Y - 0.06 * q, 0], [x, Y * 0.72, -0.01], 0.05 * q, 0.022 * q, A, { k: 0.05 }); sub(m, 'ayak', 0.016, () => { m.cap('leg' + n, [x, Y * 0.76, -0.01], [x, Y * 0.5, -0.03 * q], 0.016 * q, 0.02 * q, D).cap('leg' + n + '2', [x, Y * 0.5, -0.03 * q], [x, 0.02, 0], 0.017 * q, 0.015 * q, D); for (const a of [-0.55, 0, 0.55]) petal(m, 'leg' + n + '2', [x, 0.02, -0.01], [S(a), 0, C(a)], 0.13 * q, 0.07 * q, 0.2, D, { k: 0.01 }); }); });
  kanatlar(m, [0.11 * q, Y + 0.07 * q, 0.03 * q], 0.78 * q, A, D, { dx: 0.75, dy: 0.75, dz: -0.55, N: 9 });
  tavus(m, 'hips', [0, Y + 0.02 * q, -0.18 * q], 0.5 * q, A, '#ffe2b0', { n: 9, sira: 1, goz: E1, tas: D, ac: 1.7 });
  // güneş kursu: şafak halesi
  hale(m, 'neck2', [0, Y + 0.74 * q, 0.02 * q], 0.22 * q, '#ffb04a', { n: 13, L: 0.13 * q, ic: '#ffe48a', c2: '#ff7f6a', tas: '#fff4c8' });
  tepe(m, h, D, { sira: 1, n: 4, L: 0.9, w: 0.26, c2: E1 });
  kolye(m, 'neck', [0, Y + 0.17 * q, 0.255 * q], 0.062 * q, E1, '#ff5e8a', { eg: 40 });
  govde(m);
  yuz(m, h, { plan: 'bird', mouth: false, ex: 0.72, ey: 0.16, lid: A });
});
E('buhardag', 'Buhardağ', 'Kaplıca Ejderi', 'koz su', 'buyucu', 'Sırtındaki havuzlarda dağ köylerinin yorgunluğu demlenir. Öfkelendiğini gören olmamış, sadece suyu biraz fazla ısınır.', 'kertenkele uykulu #ffd23a #ff7a2a', m => {
  const q = 1.3, A = '#33242e', D = '#ff8a2e', k = dort(m, { st: 1, q, c: A, b: '#ffb46a', leg: A, foot: '#ff9a3d', en: 1.25, boy: 1.15, bac: 0.72, boyun: 0.7 });
  benek(m, D, { ...k.gov, n: 18, k: 0.05 * q, y0: -0.05, em: 0.55, ic: '#ffd84a' });
  benek(m, D, { p: k.h.p, r: k.h.r, n: 6, k: 0.035 * q, y0: 0.3, em: 0.5 });
  kuyruk(m, 'uzunkalin', k.kuy, 1.15 * q, A); alevler(m, 'tail3', [[[0, k.kuy[1] + 0.1 * q, k.kuy[2] - 0.86 * q], [0, 1, -0.2], 0.3 * q, 0.13 * q], [[0.05, k.kuy[1] + 0.05 * q, k.kuy[2] - 0.8 * q], [0.6, 1, 0], 0.2 * q, 0.1 * q]], '#ff7a2a', '#ffd84a');
  // dağ: kat kat kaplıca havuzları
  const T = k.top - 0.02 * q;
  sub(m, 'kaya', 0.026, () => { m.ball('hips', [0, T + 0.01 * q, -0.08 * q], [0.24 * q, 0.12 * q, 0.32 * q], '#7a6a72', { k: 0.04 }).cap('hips', [0, T + 0.05 * q, -0.16 * q], [0, T + 0.27 * q, -0.17 * q], 0.19 * q, 0.1 * q, '#6a5a64', { k: 0.05 }); });
  for (const [x, Y, z, r] of [[0, 0.1, 0.11, 0.105], [0.14, 0.13, -0.06, 0.085], [-0.14, 0.17, -0.11, 0.08], [0.0, 0.3, -0.17, 0.085]]) { const p = [x * q, T + Y * q, z * q]; sub(m, 'havuz', 0.018, () => { m.cap('hips', add(p, [0, -0.04 * q, 0]), p, r * 0.92 * q, r * 1.08 * q, '#fff2dc', { k: 0.01 }); }); sub(m, 'pool', 0.018, () => m.ball('hips', add(p, [0, 0.055 * q, 0]), [r * 0.9 * q, 0.055 * q, r * 0.9 * q], '#5fe0e8', { gl: 1, em: 0.35, k: 0 })); }
  bulut(m, 'hips', [0.02 * q, T + 0.5 * q, -0.18 * q], 0.11 * q, 5, '#ffffff', { em: 0.3, part: 'buhar' }); bulut(m, 'hips', [-0.09 * q, T + 0.66 * q, -0.22 * q], 0.075 * q, 4, '#ffffff', { em: 0.3, part: 'buhar' });
  sirt(m, ['neck', 'head'], P(k.h, 0, 0.7, -0.9), P(k.h, 0, 0.98, 0.1), 3, 0.16 * q, 0.08 * q, D, { yaprak: 1 });
  mir((s, n) => { for (let i = 0; i < 3; i++) alevler(m, 'head', [[P(k.h, s * 0.92, 0.35 - i * 0.35, -0.45), [s, 0.55 - i * 0.35, -0.7], (0.24 - i * 0.03) * q, 0.09 * q]], '#ff6a1e', '#ffd84a'); });
  govde(m);
  yuz(m, k.h, { lid: A });
});
E('komushan', 'Kömüşhan', 'Bataklık Hakanı', 'tas su', 'dayanikli', 'Sırtında nilüferler, omuzunda leylek yuvası taşır; ağır yürüdüğü için hiçbiri düşmez. Bir kere yola çıktı mı bataklık ona yol olur.', 'inek dik #ffb84a kas=.6', m => {
  const q = 1.3, A = '#3a3440', B = '#6a5f6c', E1 = '#f0c45a', k = dort(m, { st: 1, q, c: A, b: B, leg: '#2c2732', foot: '#1f1b24', en: 1.38, boy: 1.12, bac: 0.88, bas: 1.02, boyun: 0.72, one: 1.02 });
  sub(m, 'boynuz', 0.017, () => mir(s => { m.chain('head', [P(k.h, s * 0.62, 0.62, -0.05), P(k.h, s * 1.55, 0.85, -0.3), P(k.h, s * 2.15, 1.5, -0.65), P(k.h, s * 1.7, 2.3, -0.7), P(k.h, s * 1.0, 2.5, -0.4)], [0.075, 0.07, 0.055, 0.035, 0.01].map(x => x * q), ['#574b58', '#6d5f6c', '#a8978f', '#e8d8b8', '#fff4d8'], { k: 0.03, gl: 0.4 }); for (const t of [0.3, 0.6]) m.torus('head', lerp(P(k.h, s * 1.55, 0.85, -0.3), P(k.h, s * 2.15, 1.5, -0.65), t), 0.07 * q, 0.012 * q, E1, { gl: 0.9, rot: [0, 0, s * -45] }); }));
  kulak(m, k.h, 'yan', A, B, { k: 0.95 });
  yele(m, 'neck', [0, k.top - 0.02 * q, k.L * 0.75], 0.17 * q, 0.15 * q, '#4f4550', '#8a7a78', { n: 11, sira: 2, eg: 30, w: 0.1 * q });
  tepe(m, k.h, '#5a4e58', { n: 5, L: 0.5, w: 0.3, z: 0.4 });
  // sırt gölcüğü: nilüfer, saz, yosun
  const T = k.top;
  sub(m, 'cimen', 0.024, () => { m.ball('hips', [0, T, -0.05 * q], [0.22 * q, 0.05 * q, 0.3 * q], '#5f9a4a', { k: 0.02 }); });
  sub(m, 'pool', 0.02, () => m.ball('hips', [0, T + 0.03 * q, -0.05 * q], [0.17 * q, 0.035 * q, 0.24 * q], '#3fa8b8', { gl: 1, em: 0.2, k: 0 }));
  for (const [x, z, r, c] of [[0.06, 0.06, 0.085, '#ff8fb8'], [-0.08, -0.1, 0.075, '#ffffff'], [0.07, -0.2, 0.065, '#ffb0d0']]) { const p = [x * q, T + 0.06 * q, z * q]; disc(m, 'hips', p, [r * 1.35 * q, 0, 0], [0, 0, r * 1.35 * q], (R, a) => (Math.abs(S(a * 4)) < 0.15 ? '#a8dd7a' : '#5fb84e'), { th: 0.01 }); cicek(m, 'hips', add(p, [0, 0.015, 0]), [0, 1, 0.1], r * 1.25 * q, c, '#ffd54a', { n: 8, ac: 0.7 }); }
  sub(m, 'saz', 0.017, () => { for (const [x, z, H] of [[-0.17, 0.05, 0.3], [-0.19, 0.0, 0.24], [0.17, -0.27, 0.27], [0.13, -0.3, 0.21]]) { const p = [x * q, T, z * q], e = add(p, [x * 0.3 * q, H * q, -0.02]); m.cap('hips', p, e, 0.009 * q, 0.008 * q, '#6fae4a', { k: 0 }).cap('hips', lerp(p, e, 0.62), e, 0.022 * q, 0.02 * q, '#7a4a28', { k: 0.004 }); } });
  mir((s, n) => sub(m, 'yosun', 0.02, () => { for (let i = 0; i < 7; i++) petal(m, 'hips', [s * k.r * 0.86, T - 0.09 * q, (0.22 - i * 0.075) * q], [s * 0.3, -1, 0], (0.13 + (i % 3) * 0.05) * q, 0.06 * q, 0.3, i % 2 ? '#6fae5a' : '#8ac76a', { up: [0, 0, 1], tip: 1 }); }));
  kolye(m, 'neck', [0, k.top - 0.17 * q, k.L * 0.98], 0.15 * q, E1, '#2fd0c0', { eg: 28 });
  kuyruk(m, 'puskul', k.kuy, 1.1 * q, A, '#8a7a78');
  govde(m);
  yuz(m, k.h, { lid: A });
});
E('tayyarhan', 'Tayyarhan', 'Gölün Tayyaresi', 'yaprak yel', 'hizli', 'Altı kanadı altı ayrı yöne çırpar, yine de çiçekten tek toz düşürmez. Gölün üstünde çizdiği daireleri balıklar okur.', 'petek neseli #ff4d7a #ffd23a', m => {
  const q = 1.5, y = 0.75 * q, A = '#1fa89a', A2 = '#0f6f7a', E1 = '#ffd15c', R0 = '#ff5e7a';
  m.cur.cell = 0.032;
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y + 0.02, 0.05 * q]).bone('head', 'chest', [0, y + 0.06 * q, 0.2 * q]).bone('tail1', 'hips', [0, y - 0.01, -0.12 * q]).bone('tail2', 'tail1', [0, y + 0.02 * q, -0.4 * q]);
  const h = { p: [0, y + 0.1 * q, 0.28 * q], r: [0.15 * q, 0.13 * q, 0.13 * q], b: 'head' };
  m.ball('head', h.p, h.r, A, { k: 0.04 }).ball('chest', [0, y + 0.03 * q, 0.06 * q], [0.13 * q, 0.14 * q, 0.16 * q], A2, { k: 0.05 });
  for (let i = 0; i < 9; i++) { const t = i / 8, z = -0.12 - t * 0.74, Y = 0.01 + S(t * PI * 0.8) * 0.05; m.ball(i < 4 ? 'tail1' : 'tail2', [0, y + Y * q, z * q], [(0.07 - t * 0.022) * q, (0.066 - t * 0.02) * q, 0.06 * q], i % 2 ? A2 : A, { k: 0.01, cs: 0.006 }); if (i % 2) sub(m, 'zirh', 0.014, () => m.torus(i < 4 ? 'tail1' : 'tail2', [0, y + Y * q, (z + 0.045) * q], (0.062 - t * 0.02) * q, 0.01 * q, E1, { gl: 0.9, rot: [90, 0, 0] })); }
  for (const a of [-0.7, 0, 0.7]) petal(m, 'tail2', [0, y + 0.03 * q, -0.86 * q], [S(a), 0.25, -C(a)], 0.24 * q, 0.1 * q, 0.2, R0, { cf: t => (t > 0.6 ? E1 : R0) });
  const kn = (bn, p, d, L, w) => { sub(m, 'cam', 0.018, () => petal(m, bn, p, d, L, w, 0.08, '#b8f4e8', { em: 0.3, k: 0.008, cf: t => (t > 0.86 ? E1 : t > 0.8 ? '#ffffff' : t > 0.62 ? R0 : t < 0.12 ? A : '#c4f8ec') })); };
  mir((s, n) => { [[0.13, 0.75, 0.25, 0.72], [0.05, 0.55, -0.3, 0.76], [-0.05, 0.35, -0.85, 0.62]].forEach(([z, yk, dz, L], i) => { const p = [s * 0.08 * q, y + 0.12 * q, z * q], bn = i === 0 ? 'wing' + n : i === 1 ? 'lw' + n : 'ek' + (s > 0 ? 1 : 2); m.bone(bn, 'chest', p); kn(bn, p, [s, yk, dz], L * q, 0.2 * q); }); for (let i = 0; i < 3; i++) sub(m, 'bacak', 0.014, () => m.chain('chest', [[s * 0.08 * q, y - 0.06 * q, (0.14 - i * 0.06) * q], [s * 0.18 * q, y - 0.12 * q, (0.18 - i * 0.09) * q], [s * 0.14 * q, y - 0.24 * q, (0.17 - i * 0.1) * q]], [0.016 * q, 0.013 * q, 0.005], A2, { k: 0.006 })); });
  boynuz(m, h, 'duyarga', A2, E1, { k: 0.9 });
  cicek(m, 'head', P(h, 0, 0.92, 0.2), [0, 1, 0.45], 0.11 * q, R0, E1, { n: 8 });
  yele(m, 'chest', [0, y + 0.06 * q, 0.13 * q], 0.13 * q, 0.09 * q, '#fff4dc', '#ffd0a8', { n: 13, sira: 1, eg: 66, w: 0.07 * q });
  govde(m);
  yuz(m, h, { plan: 'fly', ex: 0.62, ey: 0.1, es: 0.62, my: -0.62, mw: 0.3, lid: A });
});
E('orkamiral', 'Orkamiral', 'Kara Donanma', 'su', 'guclu', 'Sürüsü onun tek kuyruk vuruşuyla hizaya girer. Savaşmadan kazanmayı sever; gölgesini gören fırtına bile yön değiştirir.', 'yunus kararli #e8b23a b=.9', m => {
  const q = 2.1, y = 0.86, A = '#141a2c', E1 = '#f0c45a', k = balik(m, { q, y, g: [0.17, 0.18, 0.31], bas: 1.05, c: A, b: '#ffffff', kar: -0.12, ky: 'duz', sy: 'uc', sL: 2.1, kL: 1.25, f: A, f2: '#2f4a7a', pL: 0.26, pw: 0.13 });
  mir(s => m.paint('ball', [P(k.h, s * 0.78, 0.42, -0.1), [0.07 * q, 0.045 * q, 0.085 * q]], '#ffffff', { soft: 0.012 }));
  m.tint((x, Y, z) => (z < -0.02 * q && z > -0.2 * q && Y > y + 0.08 * q ? [...hex('#8fa0c0'), 0.75] : null));
  // apoletler, nişan, kalyon başlığı
  sub(m, 'zirh', 0.016, () => { mir(s => { const p = [s * k.a * 0.86, y + 0.09 * q, 0.1 * q]; m.ball('chest', p, [0.06 * q, 0.03 * q, 0.075 * q], E1, { gl: 0.9, k: 0, rot: [0, 0, -s * 38] }); for (let i = 0; i < 7; i++) { const a = -1.3 + (i / 6) * 2.6, g = add(p, [s * C(a) * 0.05 * q, -0.01 * q, S(a) * 0.07 * q]); m.cap('chest', g, add(g, [s * 0.015 * q, -0.06 * q, 0]), 0.011 * q, 0.009 * q, '#ffe08a', { gl: 0.8, k: 0 }); } }); m.torus('hips', [0, y, -0.02 * q], 0.178 * q, 0.014 * q, E1, { gl: 0.9, rot: [90, 0, 0] }); for (const [i, c] of [[0, '#ff4d5e'], [1, '#2fd0c0'], [2, '#7fb8ff']]) { const p = [(0.04 + i * 0.045) * q, y - 0.1 * q + i * 0.012 * q, 0.235 * q - i * 0.012 * q]; m.ball('chest', p, 0.022 * q, c, { gl: 1, em: 0.25, k: 0 }); } });
  sub(m, 'sapka', 0.018, () => { const p = P(k.h, 0, 0.92, 0.1); m.sheet('head', 21, 7, (u, w) => { const a = (u - 0.5) * PI * 1.05, R = 0.19 * q; return [S(a) * R * (1 + w * 0.12), p[1] - 0.045 * q + w * (0.09 + 0.06 * C(a * 1)) * q, p[2] + C(a) * R * 0.42 * (1 - w * 0.2)]; }, (u, w) => (w > 0.82 ? E1 : '#1f3a78'), { th: () => 0.016 * q }); m.ball('head', add(p, [0, 0.03 * q, 0]), [0.15 * q, 0.08 * q, 0.1 * q], '#1f3a78', { k: 0 }).ball('head', add(p, [0, 0.055 * q, 0.095 * q]), 0.026 * q, '#ff4d5e', { gl: 1, em: 0.3, k: 0 }).torus('head', add(p, [0, 0.055 * q, 0.088 * q]), 0.034 * q, 0.009 * q, E1, { gl: 0.9, rot: [80, 0, 0] }); });
  for (const s of [-1, 0, 1]) petal(m, 'head', add(P(k.h, 0, 0.92, 0.1), [0, 0.1 * q, 0.05 * q]), [s * 0.6, 1, -0.4], 0.22 * q, 0.08 * q, 0.25, s ? '#ffffff' : '#ff5e6c', { tip: 1 });
  tul(m, 'hips', [0, y + 0.17 * q, -0.1 * q], [0.15, 0.32, -1], 0.62, 0.34, '#b8262e', E1, { y: [1, 0, 0], w0: 0.75, siv: 0.15, dal: 0.12, part: 'pelerin', nd: 9, dis: 0.05 });
  govde(m);
  yuz(m, k.h, { ...W, ex: 0.72, ey: -0.02, es: 0.38, my: -0.4, mw: 0.62, ag: 'fang', lid: A });
});
