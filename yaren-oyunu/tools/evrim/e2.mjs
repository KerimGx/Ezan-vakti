// Son hâller 2: çayır ve köy
import { E } from './kur.mjs';
import { W } from '../yarenler.mjs';
import * as G from './gorkem.mjs';
const { S, C, PI, T2, v, hex, P, Rr, add, mul, lerp, mix, cl, sub, govde, yuz, gaga, kulak, boynuz, tepe, tac, atki, sapka, serit, benek, ust, alt, cicek, kristal, kume, bulut, kaya, yildiz, kabarcik, sirt, zar, camkanat, dort, ayakta, kus, balik, etek, petal, disc, spike, mir, seed, burun, kuyruk, tek, torna, disc: disk, kelebek, kiskac, yilan, koni } = G;
const { kusakla, pervaz, tul, pelerin, ortu, dokuma, yele, hale, alevler, kavuk, migfer, levha, omuzluk, kolye, isilti, asa, pala, sakal, biyik, kule, agac, ev, kanatlar, tavus, yildirim, minik, tulkuyruk, tulsirt, tulyan, temel, baliktip, kusdur, ana } = G;

const Gs = '#ffd15c', AL = '#c8323e', YS = '#5fae4a';
ana({ gelinalay: { kafa: 'gelincik', o: { bas: 0.9 } }, karabashan: { kafa: 'kangal', o: { bas: 0.92 } }, tuneldar: { kafa: 'kostebek', o: { hr: 0.21 } }, nuktehan: { kafa: 'esek', o: { hr: 0.17, boyun: 1.05 } }, sofsultan: { kafa: 'keci', o: { bas: 0.88 } }, pofmehtap: { kafa: 'tavsan' }, hazinedar: { kafa: 'fare', o: { hr: 0.205 } } });
kusdur({ leylemir: { hs: [0.95, 0.95, 1.1], bas: 0.74 }, denizlihan: { hs: [0.92, 0.95, 1.06], bas: 0.82 }, kuzgunsah: { hs: [0.92, 0.88, 1.2], bas: 0.86 }, nurhuma: { hs: [0.96, 0.94, 1.06], bas: 0.86 }, ulakhan: { hs: [0.95, 0.95, 1.08], bas: 0.78 } });
/** gelincik çiçeği */
const gelin = (m, b, p, d, R) => { cicek(m, b, p, d, R, '#e8342e', '#2a1a20', { n: 5, w: 1.05, ac: 0.45 }); };
E('gelinalay', 'Gelinalay', 'Bin Gelincik Tarlası', 'yaprak', 'hizli', 'Koştuğu tarlada gelincikler onun arkasından açar. Hızına yetişen olmadı; yetişmek isteyenler çiçeklere takılıp gülmekten vazgeçti.', 'boncuk kararli #3a1a14 b=.6', m => {
  const q = 1.3, A = '#c98a4a', B = '#fff0d4', R = '#e8342e', k = dort(m, { st: 1, q, c: A, b: B, leg: A, foot: '#6f4526', en: 0.8, boy: 1.2, bac: 0.95, boyun: 1.1 });
  kulak(m, k.h, 'yuvarlak', A, B, { k: 0.8 }); burun(m, k.h, B, { w: 0.5, e: 0.4, l: 0.4 });
  for (let j = 0; j < 3; j++) sub(m, 'etek', 0.018, () => { const n = 9 - j; for (let i = 0; i < n; i++) { const a = (i / n) * T2 + j * 0.35, c = [0, k.top + (0.02 + j * 0.06) * q, k.L * (0.86 + j * 0.03)], rr = (0.13 - j * 0.015) * q; petal(m, 'neck', add(c, [S(a) * rr, C(a) * rr * 0.75, 0]), [S(a), C(a) * 0.8 - 0.05, -0.55 + j * 0.2], (0.25 - j * 0.035) * q, 0.19 * q, 0.3, R, { up: [0, 0, 1], cf: t => (t > 0.72 ? '#ff7a5e' : t < 0.2 ? '#3a1420' : R), k: 0.01 }); } });
  for (const [x, z, H] of [[0.06, 0.1, 0.2], [-0.07, 0.0, 0.26], [0.05, -0.13, 0.28], [-0.05, -0.26, 0.2], [0.1, -0.24, 0.17]]) { const p = [x * q, k.top - 0.02, z * q], e = add(p, [x * 0.8 * q, H * q, -0.05 * q]); sub(m, 'yaprak', 0.016, () => { m.cap('hips', p, e, 0.011 * q, 0.009 * q, YS, { k: 0 }); petal(m, 'hips', lerp(p, e, 0.35), [x * 8, 0.6, 0.2], 0.12 * q, 0.05 * q, 0.2, '#7cc25a', { tip: 1 }); }); gelin(m, 'hips', e, [x * 2, 1, 0.25], 0.115 * q); }
  const K = [k.kuy, add(k.kuy, [0, 0.12 * q, -0.2 * q]), add(k.kuy, [0.02 * q, 0.34 * q, -0.32 * q]), add(k.kuy, [-0.02 * q, 0.6 * q, -0.3 * q])];
  m.bone('tail1', 'hips', K[0]).bone('tail2', 'tail1', K[1]).bone('tail3', 'tail2', K[2]); m.chain(['tail1', 'tail2', 'tail3'], K, [0.07, 0.085, 0.07, 0.03].map(x => x * q), A, { k: 0.05 }); gelin(m, 'tail3', add(K[3], [0, 0.02 * q, 0]), [0, 1, 0.3], 0.2 * q); gelin(m, 'tail2', add(K[2], [0.05 * q, 0, -0.02]), [1, 0.4, -0.3], 0.1 * q);
  gelin(m, 'head', P(k.h, 0.45, 0.86, 0.3), [0.4, 1, 0.55], 0.11 * q); gelin(m, 'head', P(k.h, -0.1, 1.0, 0.2), [0, 1, 0.5], 0.085 * q);
  mir((s, n) => { for (const f of ['F', 'B']) sub(m, 'zirh', 0.015, () => m.torus('leg' + f + n + '2', [s * 0.09 * q, 0.09 * q, (f === 'F' ? 1 : -1) * k.L * 0.9], 0.055 * q, 0.012 * q, Gs, { gl: 0.9 })); });
  govde(m); yuz(m, k.h, { lid: A });
});
E('leylemir', 'Leylemir', 'Yuvanın Tacı', 'yel', 'denge', 'Yuvasını bacaya değil başına yapmış, yavruları dünyayı oradan öğrenir. Uzun yolda bir an bile sallamaz onları.', 'nokta asil #c8323e cc=#2a1a20 kir=2', m => {
  const q = 1.2, k = kus(m, { st: 1, q, c: '#ffffff', b: '#ffffff', a: '#e8402e', kc: '#f4f8fc', ku: '#1f2438', km: '#ffffff', kan: 'acik', kL: 0.85, bac: 1.5, boyun: 1.35, nr: 0.085 });
  gaga(m, k.h, 'uzun', '#e8402e', { k: 1.35 });
  kuyruk(m, 'yelpaze', k.kuy, 0.9 * q, '#1f2438', '#5a6f9a', { n: 7, ac: 1.6 });
  yele(m, 'neck', k.bo.p, 0.085 * q, 0.13 * q, '#ffffff', '#d8e4f0', { n: 9, sira: 2, eg: 24, w: 0.075 * q });
  const p = P(k.h, 0, 1.0, -0.1), R = 0.14 * q;
  sub(m, 'odun', 0.016, () => { const r = Rr(k.h); void r; for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const a = (i / 9) * T2 + j * 0.6, a2 = a + 0.95, y = (0.0 + j * 0.028) * q, rr = R * (0.82 + j * 0.09); m.cap('head', add(p, [S(a) * rr, y, C(a) * rr]), add(p, [S(a2) * rr * 1.06, y + 0.016 * q, C(a2) * rr * 1.06]), 0.0125 * q, 0.009 * q, (i + j) % 3 ? '#9a7044' : '#7a5230', { k: 0.002 }); } m.ball('head', add(p, [0, 0.03 * q, 0]), [R * 0.92, 0.04 * q, R * 0.92], '#c8a060', { k: 0 }); });
  sub(m, 'minikus', 0.016, () => { for (const [a, s] of [[0.5, 1], [-0.75, 0.9], [2.6, 0.95]]) { const c = add(p, [S(a) * 0.065 * q, 0.1 * q, C(a) * 0.065 * q]), r = 0.047 * q * s; m.ball('head', c, r * 1.05, '#fffdf4', { k: 0 }).ball('head', add(c, [0, r * 1.25, r * 0.2]), r * 0.82, '#ffffff', { k: 0.01 }).cap('head', add(c, [0, r * 1.2, r * 0.8]), add(c, [0, r * 1.5, r * 2.1]), r * 0.3, 0.003, '#ff9a4a', { k: 0 }); for (const t of [-1, 1]) m.ball('head', add(c, [t * r * 0.38, r * 1.4, r * 0.88]), r * 0.15, '#241a28', { gl: 1, k: 0 }); } });
  sub(m, 'zirh', 0.014, () => { m.torus('head', add(p, [0, -0.01 * q, 0]), R * 0.86, 0.014 * q, Gs, { gl: 0.9 }); });
  kolye(m, 'chest', add(k.bo.p, [0, -0.08 * q, -0.01]), 0.13 * q, Gs, '#2fd0c0', { eg: 26 });
  govde(m); yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.62, ey: 0.14, lid: '#ffffff' });
});
/** böcek gövdesi: baş, tüylü göğüs, boğumlu karın, ince bacaklar */
const bocek = (m, q, y, o) => {
  m.cur.cell = 0.032;
  m.bone('hips', 'root', [0, y - 0.1 * q, -0.02 * q]).bone('chest', 'hips', [0, y, 0]).bone('head', 'chest', [0, y + 0.1 * q, 0.02 * q]);
  const h = { p: [0, y + 0.2 * q, 0.04 * q], r: [0.165 * q, 0.15 * q, 0.145 * q], b: 'head' };
  m.ball('head', h.p, h.r, o.hc || o.c, { k: 0.03 }).ball('chest', [0, y, 0], [0.12 * q, 0.13 * q, 0.11 * q], o.gc || o.c, { k: 0.04 });
  for (let i = 0; i < 6; i++) { const t = i / 5; m.ball('hips', [0, y - (0.11 + t * 0.29) * q, (-0.03 - t * 0.09) * q], [(0.125 - t * 0.075) * q, 0.052 * q, (0.115 - t * 0.07) * q], i % 2 ? o.kc2 : o.kc, { k: 0.01, cs: 0.006 }); }
  mir((s, n) => { m.bone('arm' + n, 'chest', [s * 0.1 * q, y - 0.02 * q, 0.05 * q]); sub(m, 'bacak', 0.014, () => { m.chain('arm' + n, [[s * 0.09 * q, y - 0.01 * q, 0.05 * q], [s * 0.2 * q, y - 0.05 * q, 0.1 * q], [s * 0.17 * q, y + 0.03 * q, 0.2 * q]], [0.024 * q, 0.02 * q, 0.016 * q], o.bc || o.kc, { k: 0.01 }); for (let i = 0; i < 2; i++) m.chain('hips', [[s * 0.08 * q, y - (0.08 + i * 0.05) * q, 0.03 * q], [s * 0.19 * q, y - (0.17 + i * 0.06) * q, 0.06 * q], [s * 0.15 * q, y - (0.3 + i * 0.06) * q, 0.08 * q]], [0.02 * q, 0.016 * q, 0.006], o.bc || o.kc, { k: 0.008 }); }); });
  return h;
};
E('pervasems', 'Pervaşems', 'Güneşe Uçan', 'isik yel', 'buyucu', 'Bir ömür mum aradı, sonunda güneşi buldu ve yanmadı. Kanadındaki gözler geceyi gündüze çevirir.', 'isilti kararli #ffb52e #ff5e3a', m => {
  const q = 1.45, y = 0.62 * q, h = bocek(m, q, y, { c: '#fff0cc', gc: '#ffffff', kc: '#2f2a78', kc2: '#ffb52e', bc: '#2f2a78' });
  pervaz(m, [0.08 * q, y + 0.05 * q, -0.07 * q], q, { c: '#ff9a2e', c2: '#ffe48a', kenar: '#2f2a78', goz: '#fff8dc', goz2: '#e2453a', L: 0.72, em: 0.3, uc2: 0.6 });
  yele(m, 'chest', [0, y + 0.06 * q, 0.01], 0.115 * q, 0.1 * q, '#ffffff', '#ffe0a0', { n: 13, sira: 2, eg: 10, w: 0.075 * q });
  boynuz(m, h, 'firca', '#ffcf5a', '#ffffff', { k: 1.05 });
  hale(m, 'chest', [0, y + 0.22 * q, -0.1 * q], 0.24 * q, '#ffcf4a', { n: 16, L: 0.12 * q, ic: '#fff0a8', c2: '#ff8a3a', tas: '#ffffff' });
  alevler(m, 'hips', [[[0, y - 0.42 * q, -0.13 * q], [0, -1, -0.25], 0.26 * q, 0.13 * q]], '#ff9a2e', '#fff0a8');
  sub(m, 'tac', 0.013, () => { m.ball('head', P(h, 0, 0.62, 0.78), [0.026 * q, 0.034 * q, 0.016 * q], '#ff5e3a', { gl: 1, em: 0.5, k: 0 }); });
  isilti(m, 'chest', [[[0.36 * q, y - 0.3 * q, 0.1], 0.02 * q], [[-0.38 * q, y - 0.24 * q, 0.1], 0.024 * q], [[0.16 * q, y + 0.62 * q, 0], 0.02 * q]], '#ffe9a0');
  govde(m); yuz(m, h, { plan: 'fly', ex: 0.48, ey: 0.05, es: 0.6, my: -0.5, mw: 0.28, lid: '#fff0cc' });
});
E('karabashan', 'Karabaşhan', 'Yayla Kalkanı', 'tas', 'dayanikli', 'Dikenli tasmasını dedesinden devralmış, bir gün bile çıkarmamış. Sürünün başında durduğunda kurtlar başka yayla arar.', 'kopek dik #c98a2a kas=.7', m => {
  const q = 1.4, A = '#d8b078', B = '#f8e8c8', K = '#33282a', T = '#8f98a0', k = dort(m, { st: 1, q, c: A, b: B, leg: A, foot: '#f0dcb8', en: 1.2, boy: 1.05, bac: 1.05, boyun: 1.05 });
  m.paint('ball', [P(k.h, 0, -0.2, 0.95), [0.17 * q, 0.13 * q, 0.2 * q]], K, { soft: 0.025 }); kulak(m, k.h, 'sarkik', K, '#4a3a38', { k: 0.72 });
  yele(m, 'neck', [0, k.top + 0.03 * q, k.L * 0.72], 0.16 * q, 0.15 * q, '#e8c890', '#fff0d0', { n: 12, sira: 2, eg: 34, w: 0.1 * q });
  sub(m, 'zirh', 0.017, () => { const c = [0, k.top + 0.05 * q, k.L * 0.98]; m.torus('neck', c, 0.165 * q, 0.034 * q, '#b8262e', { gl: 0.3, rot: [38, 0, 0] }); for (let i = 0; i < 13; i++) { const a = (i / 13) * T2, x = S(a), Y = C(a), e = (38 * PI) / 180, p = add(c, [x * 0.185 * q, -Y * S(e) * 0.185 * q, Y * C(e) * 0.185 * q]); spike(m, 'neck', p, [x, -Y * S(e), Y * C(e)], 0.14 * q, 0.028 * q, '#e4ecf2', { gl: 1 }); } });
  // omuzlarda kaya kalkan
  mir((s, n) => { sub(m, 'kaya', 0.022, () => { for (const [Y, z, w] of [[0.05, 0.78, 0.11], [0.02, 0.5, 0.09], [-0.02, 0.98, 0.075]]) kaya(m, 'chest', [s * k.r * 0.98, k.y + Y * q, k.L * z], [0.05 * q, w * q, w * q], w > 0.1 ? T : '#a4adb4', { rot: [z * 90, s * 14, s * 12] }); kaya(m, 'hips', [s * k.r * 0.92, k.y + 0.05 * q, -k.L * 0.8], [0.045 * q, 0.1 * q, 0.1 * q], T, { rot: [30, 0, s * 12] }); }); levha(m, 'chest', [s * k.r * 1.16, k.y + 0.06 * q, k.L * 0.78], [s, 0.15, 0.1], 0.07 * q, '#c8d2da', Gs, { tas: '#5fd8f0' }); });
  ortu(m, k, { desen: dokuma(['#8a1f2a', '#f0c45a', '#fff0d8', '#1f3a6a']), sacak: Gs, sacak2: '#fff0d8' });
  for (const [x, z, r, H] of [[0, 0.05, 0.085, 0.2], [0.05, -0.12, 0.075, 0.15], [-0.05, -0.2, 0.06, 0.11]]) { sub(m, 'kaya', 0.022, () => m.cap('hips', [x * q, k.top, z * q], [x * q * 1.1, k.top + H * q, (z - 0.02) * q], r * q, r * 0.45 * q, T, { k: 0.02 })); sub(m, 'kar', 0.02, () => m.ball('hips', [x * q * 1.1, k.top + (H + 0.005) * q, (z - 0.02) * q], [r * 0.62 * q, r * 0.5 * q, r * 0.62 * q], '#ffffff', { k: 0.01 })); }
  kuyruk(m, 'sincap', add(k.kuy, [0, 0.02, 0.03]), 0.72 * q, A, B);
  govde(m); yuz(m, k.h, { lid: K });
});
E('kirpikale', 'Kirpikale', 'Yürüyen Meşelik', 'yaprak', 'dayanikli', 'Dikenleri filizlenip meşe olmuş, sincaplar kira ödemeden oturur. Fırtınada bütün orman onun altına sığınır.', 'nokta uykulu #ffcf5a cc=#241a14 b=1.2', m => {
  const q = 1.45, A = '#d8b484', B = '#fff0d4', k = dort(m, { st: 0, q, c: A, b: B, foot: '#8a5a3a', en: 1.25, boy: 1.35, bac: 0.88, bas: 0.86, hs: [1, 0.85, 1.05] });
  const b = burun(m, k.h, B, { w: 0.42, e: 0.36, l: 0.7, y: -0.2, nc: '#3a2028' }); kulak(m, k.h, 'yuvarlak', '#a87a4e', '#ffc8b0', { k: 0.72 });
  const gy = [0, k.y + 0.06 * q, -0.05 * q], gr = [k.r * 1.12, k.r * 1.05, k.L * 1.05 + k.r * 0.75];
  sub(m, 'cimen', 0.026, () => m.ball('hips', gy, gr, '#5a7f3a', { k: 0.03 }).box('hips', [0, k.y - 0.24 * q, 0], [0.8 * q, 0.22 * q, 0.9 * q], 0.01, A, { neg: 1, k: 0.02 }));
  sub(m, 'diken', 0.02, () => { for (let i = 0; i < 46; i++) { const Y = 0.95 - ((i + 0.5) / 46) * 1.05, a = i * 2.39996, r = Math.sqrt(1 - Y * Y), d = [S(a) * r, Y, C(a) * r]; if (d[2] > 0.72) continue; spike(m, 'hips', add(gy, [d[0] * gr[0] * 0.92, d[1] * gr[1] * 0.92, d[2] * gr[2] * 0.92]), [d[0], d[1] + 0.25, d[2] - 0.45], (0.17 + (i % 3) * 0.035) * q, 0.036 * q, i % 3 ? '#6a4a30' : '#8a6a44', { k: 0.004 }); } });
  for (const [x, z, H, s] of [[0, 0.02, 0.3, 1], [0.16, -0.1, 0.22, 0.8], [-0.17, -0.06, 0.24, 0.85], [0.05, -0.28, 0.26, 0.9], [-0.1, -0.33, 0.18, 0.65], [0.12, 0.17, 0.14, 0.55]]) { const Y = gy[1] + gr[1] * Math.sqrt(Math.max(0.05, 1 - (x * q / gr[0]) ** 2 - ((z + 0.05) * q / gr[2]) ** 2)) * 0.92; agac(m, 'hips', [x * q, Y, z * q], H * 0.75 * q, 0.105 * s * q, '#5fa03a', { c2: '#9ad05a', s: Math.round(H * 30) }); }
  sub(m, 'odun', 0.016, () => { for (const [x, z] of [[0.19, 0.12], [-0.2, 0.16], [0.22, -0.24]]) { const p = [x * q, gy[1] + 0.1 * q, z * q]; m.ball('hips', p, [0.03 * q, 0.04 * q, 0.03 * q], '#d89a4a', { gl: 0.6, k: 0 }).ball('hips', add(p, [0, 0.03 * q, 0]), [0.036 * q, 0.022 * q, 0.036 * q], '#7a5230', { k: 0 }); } });
  sub(m, 'yaprak', 0.018, () => { for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.5; petal(m, 'head', P(k.h, S(a) * 0.86, C(a) * 0.86, -0.35), [S(a), C(a) + 0.2, -0.5], 0.14 * q, 0.1 * q, 0.25, i % 2 ? '#7cc25a' : '#5fa03a', { tip: 1 }); } });
  govde(m); yuz(m, k.h, { b, lid: A });
});
E('tuneldar', 'Tüneldar', 'Yedi Kat Dibin Ustası', 'tas', 'guclu', 'Yerin yedi kat dibini kendi evi gibi bilir, kaybolan madenciyi kokusundan bulur. Matkabı yıldızla sertleştirilmiştir.', 'nokta kararli #ffd23a cc=#1a1420 b=1.1', m => {
  const q = 1.55, A = '#4f4a5e', B = '#a89ab0', E1 = '#f0b43a', k = ayakta(m, { q, y: 0.24, bh: 0.34, r: 0.25, hr: 0.21, c: A, b: B, foot: '#ffb0a0', hand: A, ar: 0.085, al: 0.28, lr: 0.09 });
  const b = burun(m, k.h, B, { w: 0.46, e: 0.36, l: 0.6, y: -0.2, nc: '#ff8a90', nw: 0.4 });
  // matkap baret
  sub(m, 'zirh', 0.018, () => { const p = P(k.h, 0, 0.62, -0.1), R = Rr(k.h); m.ball('head', p, [0.98 * R, 0.55 * R, 0.98 * R], E1, { gl: 0.7, k: 0 }).torus('head', add(p, [0, 0.02 * R, 0.02]), 1.0 * R, 0.09 * R, '#c8861e', { gl: 0.7 }); for (let i = 0; i < 9; i++) { const t = i / 9; m.cap('head', add(p, [0, (0.5 + t * 1.25) * R, 0]), add(p, [0, (0.64 + t * 1.25) * R, 0]), (0.36 - t * 0.33) * R, (0.42 - t * 0.38) * R, i % 2 ? '#dfe8ee' : '#8f9fae', { gl: 1, k: 0.004, cs: 0.005 }); } m.ball('head', add(p, [0, 0.12 * R, 0.96 * R]), [0.22 * R, 0.22 * R, 0.12 * R], '#fff6c0', { em: 1, k: 0 }).torus('head', add(p, [0, 0.12 * R, 0.95 * R]), 0.23 * R, 0.055 * R, '#7a8a98', { gl: 0.9, rot: [90, 0, 0] }); });
  mir((s, n) => { const e = k.el(s); sub(m, 'zirh', 0.018, () => { m.ball('arm' + n + '2', e, 0.1 * q, '#7a8a98', { gl: 0.7, k: 0.01 }); for (const [dx, dz] of [[-0.05, 0.03], [0, 0.06], [0.05, 0.03]]) m.chain('arm' + n + '2', [add(e, [dx * q, -0.03 * q, dz * q]), add(e, [dx * 1.5 * q, -0.1 * q, (dz + 0.06) * q]), add(e, [dx * 1.3 * q, -0.18 * q, (dz + 0.1) * q])], [0.034 * q, 0.028 * q, 0.005], '#e8f0f4', { gl: 1, k: 0.006 }); }); });
  omuzluk(m, k, '#7a8a98', E1, { kat: 2 });
  kume(m, 'chest', [0.2 * q, k.y + k.bh * 0.95, -0.1 * q], 4, 0.05 * q, 0.2 * q, 0.036 * q, '#5fe0f0', { c2: '#b08aff', em: 0.3 }); kume(m, 'chest', [-0.2 * q, k.y + k.bh * 0.95, -0.1 * q], 4, 0.05 * q, 0.2 * q, 0.036 * q, '#ff8ac0', { c2: '#ffd15c', em: 0.3, s: 7 });
  sub(m, 'heybe', 0.018, () => { m.torus('hips', [0, k.y + 0.03 * q, 0], k.r * 1.0, 0.034 * q, '#6a4228', { sy: 1 }); m.box('hips', [0, k.y + 0.03 * q, k.r * 1.02], [0.055 * q, 0.045 * q, 0.02 * q], 0.01, E1, { gl: 0.9, k: 0 }); for (const s of [-1, 1]) m.box('hips', [s * 0.15 * q, k.y + 0.0, k.r * 0.86], [0.05 * q, 0.055 * q, 0.035 * q], 0.016, '#8a5a34', { k: 0, rot: [0, s * 35, 0] }); });
  biyik(m, k.h, '#efe6f0', { y: -0.42, z: 1.05, k: 0.9 });
  kuyruk(m, 'ince', k.kuy, 0.6 * q, '#ffb0a0');
  govde(m); yuz(m, k.h, { b, plan: 'biped', lid: A });
});
E('karincahan', 'Karıncahan', 'Yüz Binlerin Hünkârı', 'tas', 'guclu', 'Karnındaki sarayda yüz bin karınca oturur, hepsinin adını bilir. Bir buğday tanesi için bile meclis toplar.', 'karinca kararli #ffb52e #ff5a3a', m => {
  const q = 1.55, y = 0.42 * q, A = '#8a2a2e', D = '#5a1a22';
  m.cur.cell = 0.036;
  m.bone('hips', 'root', [0, y, -0.1 * q]).bone('chest', 'hips', [0, y + 0.03 * q, 0.06 * q]).bone('head', 'chest', [0, y + 0.2 * q, 0.2 * q]);
  const h = { p: [0, y + 0.29 * q, 0.24 * q], r: [0.17 * q, 0.15 * q, 0.15 * q], b: 'head' };
  m.ball('chest', [0, y + 0.06 * q, 0.07 * q], [0.12 * q, 0.13 * q, 0.13 * q], A, { k: 0.04 }).cap('chest', [0, y + 0.1 * q, 0.1 * q], h.p, 0.07 * q, 0.07 * q, D, { k: 0.04 }).ball('head', h.p, h.r, A, { k: 0.04 }).ball('hips', [0, y + 0.03 * q, -0.08 * q], [0.06 * q, 0.06 * q, 0.07 * q], D, { k: 0.03 }).ball('hips', [0, y + 0.13 * q, -0.32 * q], [0.23 * q, 0.22 * q, 0.27 * q], A, { k: 0.03 });
  for (const t of [-0.14, -0.02, 0.1]) m.tint((x, Y, z) => (Math.abs(z + (0.32 - t) * q) < 0.012 * q ? [...hex(Gs), 1] : null));
  // karın sarayı: pencereler, kubbeler
  sub(m, 'isik', 0.016, () => mir(s => { for (const [a, z] of [[0.62, -0.42], [0.62, -0.3], [0.62, -0.18], [1.1, -0.36], [1.1, -0.24]]) { const r = Math.sqrt(1 - (((z + 0.32) / 0.27) ** 2)); m.ball('hips', [s * S(a) * 0.225 * q * r, y + (0.13 + C(a) * 0.21 * r) * q, z * q], [0.02 * q, 0.032 * q, 0.024 * q], '#ffe08a', { em: 0.9, k: 0 }); } }));
  kule(m, 'hips', [0, y + 0.31 * q, -0.32 * q], 0.075 * q, 0.12 * q, '#e8c890', Gs, { kubbe: 1, pen: 5, kusak: D }); for (const [x, z] of [[0.13, -0.24], [-0.13, -0.24], [0.13, -0.42], [-0.13, -0.42]]) kule(m, 'hips', [x * q, y + 0.27 * q, z * q], 0.036 * q, 0.11 * q, '#e8c890', '#2f8f9f', { pen: 2, kusak: D });
  mir((s, n) => { for (let i = 0; i < 3; i++) { const z = 0.12 - i * 0.07; m.bone(i === 1 ? 'lw' + n : 'leg' + (i ? 'B' : 'F') + n, 'chest', [s * 0.1 * q, y + 0.04 * q, z * q]); sub(m, 'bacak', 0.016, () => m.chain(i === 1 ? 'lw' + n : 'leg' + (i ? 'B' : 'F') + n, [[s * 0.09 * q, y + 0.04 * q, z * q], [s * 0.26 * q, y + 0.12 * q, (z * 2.1 - 0.05) * q], [s * 0.34 * q, y - 0.16 * q, (z * 2.7 - 0.08) * q], [s * 0.38 * q, 0.02, (z * 3 - 0.08) * q]], [0.036 * q, 0.03 * q, 0.022 * q, 0.012 * q], D, { k: 0.01 })); }
    m.bone('arm' + n, 'chest', [s * 0.1 * q, y + 0.12 * q, 0.13 * q]); sub(m, 'bacak', 0.016, () => m.chain('arm' + n, [[s * 0.09 * q, y + 0.12 * q, 0.13 * q], [s * 0.24 * q, y + 0.14 * q, 0.2 * q], [s * 0.27 * q, y + 0.3 * q, 0.28 * q]], [0.034 * q, 0.03 * q, 0.026 * q], A, { k: 0.01 }));
    sub(m, 'cene', 0.015, () => m.chain('head', [P(h, s * 0.45, -0.6, 0.8), P(h, s * 0.75, -0.95, 1.35), P(h, s * 0.15, -1.0, 1.7)], [0.034 * q, 0.028 * q, 0.004], '#ffcf8a', { gl: 0.6, k: 0.01 })); });
  asa(m, 'armR', [-0.29 * q, 0, 0.29 * q], y + 0.62 * q, '#7a5230', t => { spike(m, 'armR', t, [0, 1, 0], 0.17 * q, 0.036 * q, '#eaf2fa', { gl: 1 }); m.torus('armR', t, 0.03 * q, 0.014 * q, Gs, { gl: 0.9 }); for (const s of [-1, 1]) petal(m, 'armR', add(t, [0, -0.02 * q, 0]), [s, -0.7, 0.2], 0.12 * q, 0.05 * q, 0.25, AL, { tip: 1 }); }, { bog: [0.4, 0.9], r: 0.016 * q });
  levha(m, 'armL', [0.29 * q, y + 0.26 * q, 0.34 * q], [0.35, 0, 1], 0.13 * q, '#e8c890', Gs, { tas: '#2fd0c0' });
  boynuz(m, h, 'duyarga', D, Gs, { k: 1.0 }); tac(m, 'head', P(h, 0, 0.88, -0.05), 0.1 * q, Gs, { n: 8, H: 1.1, tas: '#ff4d5e', tas2: '#2fd0c0' });
  tul(m, 'chest', [0, y + 0.18 * q, -0.0], [0, -0.1, -1], 0.1, 0.1, AL, AL, { dis: 0 });
  govde(m); yuz(m, h, { plan: 'crab', ex: 0.5, ey: 0.12, es: 0.52, my: -0.5, mw: 0.3, lid: A });
});
E('ugurhuma', 'Uğurhüma', 'Bin Dilek Kanadı', 'yaprak yel', 'can', 'Yedi beneği yedi dileğe açılır. Dileğin gerçek olup olmadığını sormaz, sadece dileyenin yanında uçar.', 'petek neseli #2fae5a #d8ff7a', m => {
  const q = 1.5, y = 0.52 * q, R = '#e8382e', D = '#1f1a26';
  m.cur.cell = 0.034;
  m.bone('hips', 'root', [0, y, -0.05 * q]).bone('chest', 'hips', [0, y + 0.02 * q, 0.06 * q]).bone('head', 'chest', [0, y + 0.06 * q, 0.22 * q]);
  const h = { p: [0, y + 0.09 * q, 0.3 * q], r: [0.16 * q, 0.145 * q, 0.13 * q], b: 'head' };
  m.ball('hips', [0, y, -0.04 * q], [0.2 * q, 0.15 * q, 0.26 * q], D, { k: 0.04 }).ball('head', h.p, h.r, D, { k: 0.03 });
  mir(s => m.paint('ball', [P(h, s * 0.62, 0.55, 0.6), 0.05 * q], '#fff8ec', { soft: 0.01 }));
  mir((s, n) => {
    const p = [s * 0.05 * q, y + 0.13 * q, 0.12 * q]; m.bone('wing' + n, 'chest', p).bone('lw' + n, 'chest', p);
    // açılmış kızıl kın kanat
    m.sheet('wing' + n, 21, 17, (u, w) => { const a = w * PI * 0.52, l = u, W0 = S(Math.min(1, l * 1.04) * PI) ** 0.62; const X = S(a) * 0.27 * W0, Y = C(a) * 0.16 * W0; const c0 = add(p, mul([s * 0.62, 0.62, -0.62], l * 0.62 * q)); return add(c0, [s * (X * 0.75 + Y * 0.3) * q, (Y * 0.8 - X * 0.5) * q, (-X * 0.32 + Y * 0.25) * q]); }, (u, w) => { for (const [a, b, r] of [[0.28, 0.42, 0.105], [0.55, 0.3, 0.1], [0.55, 0.78, 0.1], [0.8, 0.5, 0.09]]) { const d = Math.hypot((u - a) * 1.0, (w - b) * 0.42); if (d < r * 0.45) return '#ffe9a0'; if (d < r) return D; } return w < 0.05 || w > 0.95 ? Gs : v.lerp(hex('#ff5a3a'), hex(R), u); }, { th: () => 0.016 * q, gl: 0.8 });
    sub(m, 'cam', 0.018, () => { for (const [d, L, w] of [[[s, 0.15, -0.55], 0.78, 0.26], [[s * 0.8, -0.18, -0.9], 0.62, 0.22]]) petal(m, 'lw' + n, add(p, [0, -0.02 * q, -0.03 * q]), d, L * q, w * q, 0.1, '#e4ffd8', { em: 0.3, cf: t => (t > 0.88 ? Gs : t > 0.6 ? '#ffffff' : '#c4f4b0'), k: 0.008 }); });
    for (let i = 0; i < 3; i++) sub(m, 'bacak', 0.014, () => m.chain('hips', [[s * 0.13 * q, y - 0.08 * q, (0.12 - i * 0.12) * q], [s * 0.25 * q, y - 0.12 * q, (0.17 - i * 0.14) * q], [s * 0.24 * q, y - 0.28 * q, (0.19 - i * 0.15) * q]], [0.024 * q, 0.02 * q, 0.008], D, { k: 0.008 }));
  });
  boynuz(m, h, 'duyarga', D, Gs, { k: 1.0 });
  for (let i = -2; i < 3; i++) cicek(m, 'head', P(h, i * 0.34, 0.9 - Math.abs(i) * 0.13, 0.25), [i * 0.3, 1, 0.5], (0.075 - Math.abs(i) * 0.008) * q, i % 2 ? '#ffffff' : '#ffb0d0', '#ffd54a', { n: 6 });
  tul(m, 'hips', [0, y + 0.06 * q, -0.26 * q], [0.12, -0.1, -1], 0.6 * q, 0.16 * q, '#ff7a5e', '#ffe9a0', { isin: 3, dal: 0.16, em: 0.2 });
  isilti(m, 'chest', [[[0.42 * q, y + 0.12 * q, 0.3 * q], 0.022 * q], [[-0.44 * q, y + 0.2 * q, 0.2 * q], 0.026 * q], [[0.1 * q, y + 0.42 * q, 0.2 * q], 0.02 * q]], '#ffe9a0', { yildiz: 1 });
  govde(m); yuz(m, h, { plan: 'fly', ex: 0.52, ey: 0.0, es: 0.58, my: -0.56, mw: 0.3, lid: D });
});
E('peteksaray', 'Peteksaray', 'Uçan Kovan', 'yaprak yel', 'buyucu', 'Etekleri kat kat petek, her katta başka çiçeğin balı durur. Kapıyı çalana önce şerbet ikram edilir.', 'petek asil #ff8a2e #ffe04a', m => {
  const q = 1.55, y = 0.66 * q, Y1 = '#ffc62e', D = '#4a2a18';
  m.cur.cell = 0.034;
  m.bone('hips', 'root', [0, y - 0.14 * q, 0]).bone('chest', 'hips', [0, y, 0]).bone('head', 'chest', [0, y + 0.12 * q, 0.02 * q]);
  const h = { p: [0, y + 0.23 * q, 0.03 * q], r: [0.17 * q, 0.155 * q, 0.15 * q], b: 'head' };
  m.ball('head', h.p, h.r, Y1, { k: 0.03 }).ball('chest', [0, y + 0.02 * q, 0], [0.12 * q, 0.13 * q, 0.11 * q], Y1, { k: 0.04 });
  // petek kovan etek: kat kat kubbe
  sub(m, 'siva', 0.024, () => { [[-0.12, 0.17, 0.07], [-0.23, 0.235, 0.075], [-0.35, 0.265, 0.08], [-0.47, 0.23, 0.075], [-0.57, 0.155, 0.065], [-0.65, 0.08, 0.05]].forEach(([Y, r, e], i) => m.ball('hips', [0, y + Y * q, -0.02 * q], [r * q, e * q, r * q], i % 2 ? '#f0a02e' : '#ffc04a', { k: 0.006, cs: 0.005 })); });
  m.tint((x, Y, z) => { const a = Math.atan2(x, z) * 9, b = (Y / q) * 42, s = C(a) + C(a * 0.5 + b * 0.866) + C(a * 0.5 - b * 0.866); return s < -1.15 ? [...hex('#b8661e'), 0.85] : null; }, 'siva');
  sub(m, 'isik', 0.016, () => { for (let i = 0; i < 9; i++) { const a = (i / 9) * T2 + 0.2; m.ball('hips', [S(a) * 0.255 * q, y - 0.35 * q, C(a) * 0.255 * q - 0.02 * q], [0.026 * q, 0.034 * q, 0.026 * q], '#fff0a0', { em: 1, k: 0 }); } });
  sub(m, 'bal', 0.016, () => { for (let i = 0; i < 11; i++) { const a = (i / 11) * T2, L = 0.05 + (i % 3) * 0.035; m.cap('hips', [S(a) * 0.17 * q, y - 0.11 * q, C(a) * 0.17 * q - 0.02 * q], [S(a) * 0.2 * q, y - (0.13 + L) * q, C(a) * 0.2 * q - 0.02 * q], 0.018 * q, 0.022 * q, '#ff9a1e', { gl: 1, em: 0.15, k: 0.02 }); } });
  yele(m, 'chest', [0, y + 0.08 * q, 0], 0.12 * q, 0.1 * q, '#fff4d8', '#ffe0a0', { n: 14, sira: 2, eg: 8, w: 0.075 * q });
  mir((s, n) => { const p = [s * 0.08 * q, y + 0.08 * q, -0.08 * q]; m.bone('wing' + n, 'chest', p).bone('lw' + n, 'chest', p); sub(m, 'cam', 0.018, () => { for (const [b, d, L, w] of [['wing', [s, 0.75, -0.35], 0.66, 0.26], ['lw', [s, 0.1, -0.5], 0.54, 0.22], ['lw', [s * 0.9, -0.4, -0.6], 0.4, 0.17]]) petal(m, b + n, p, d, L * q, w * q, 0.1, '#e4f6ff', { em: 0.3, cf: t => (t > 0.9 ? Gs : t > 0.55 ? '#ffffff' : '#ffe9b0'), k: 0.008 }); }); m.bone('arm' + n, 'chest', [s * 0.11 * q, y + 0.04 * q, 0.04 * q]); sub(m, 'bacak', 0.015, () => m.chain('arm' + n, [[s * 0.1 * q, y + 0.03 * q, 0.04 * q], [s * 0.22 * q, y - 0.03 * q, 0.1 * q], [s * 0.2 * q, y + 0.06 * q, 0.2 * q]], [0.028 * q, 0.024 * q, 0.022 * q], D, { k: 0.01 })); });
  boynuz(m, h, 'duyarga', D, Gs, { k: 1.0 }); tac(m, 'head', P(h, 0, 0.88, -0.05), 0.1 * q, Gs, { n: 9, H: 1.2, tas: '#ff5e9a', tas2: '#ffffff' });
  sub(m, 'asa', 0.015, () => { const p = [-0.23 * q, y - 0.2 * q, 0.22 * q]; m.cap('armR', p, add(p, [-0.03 * q, 0.36 * q, 0.02 * q]), 0.013 * q, 0.013 * q, '#a8703f', { k: 0 }); for (let i = 0; i < 5; i++) m.torus('armR', add(p, [-0.03 * q, (0.37 + i * 0.024) * q, 0.02 * q]), (0.024 + S((i / 4) * PI) * 0.014) * q, 0.01 * q, Gs, { gl: 0.8 }); });
  cicek(m, 'armL', [0.22 * q, y + 0.03 * q, 0.22 * q], [0.4, 0.6, 1], 0.085 * q, '#ff8fb8', '#ffd54a', { n: 7 });
  govde(m); yuz(m, h, { plan: 'fly', ex: 0.5, ey: 0.02, es: 0.6, my: -0.54, mw: 0.28, lid: Y1 });
});
E('ipeksultan', 'İpeksultan', 'Işık Dokuyan', 'yaprak yel', 'buyucu', 'Kanadından süzülen iplikle ay ışığı dokur. Dokuduğu örtünün altında uyuyan, sevdiğini rüyasında görür.', 'geyik asil #b85ae0 #ffc8f0 kir=3', m => {
  const q = 1.45, y = 0.64 * q, h = bocek(m, q, y, { c: '#ffffff', kc: '#f4d8f0', kc2: '#ffffff', bc: '#d8a8d8' });
  pervaz(m, [0.08 * q, y + 0.05 * q, -0.07 * q], q, { c: '#f0a8e0', c2: '#fff0fb', kenar: '#b06ad0', goz: '#fff6c8', goz2: '#6fd8c8', L: 0.74, uc: 0.3, uc2: 1.5, aci2: -52 });
  mir((s, n) => { tul(m, 'lw' + n, [s * 0.2 * q, y - 0.3 * q, -0.14 * q], [s * 0.45, -1, -0.25], 0.55 * q, 0.13 * q, '#ffd0f0', '#ffffff', { y: [1, 0, 0.2], isin: 3, dal: 0.16, em: 0.25, faz: s }); });
  yele(m, 'chest', [0, y + 0.06 * q, 0.01], 0.115 * q, 0.12 * q, '#ffffff', '#ffe0f4', { n: 14, sira: 2, eg: 10, w: 0.075 * q });
  boynuz(m, h, 'firca', '#ffffff', '#f0a8e0', { k: 1.2 });
  sub(m, 'tac', 0.013, () => { for (let i = -3; i < 4; i++) { const p = P(h, i * 0.2, 0.92 - Math.abs(i) * 0.07, 0.25); m.ball('head', p, 0.017 * q, i % 2 ? '#ffd0ec' : '#ffffff', { gl: 1, em: 0.4, k: 0 }); } m.ball('head', P(h, 0, 0.66, 0.78), [0.022 * q, 0.032 * q, 0.014 * q], '#6fe8d8', { gl: 1, em: 0.5, k: 0 }); });
  // iğ ve ışık ipliği
  sub(m, 'odun', 0.014, () => { const p = [0.19 * q, y + 0.03 * q, 0.22 * q]; m.cap('armL', add(p, [0, -0.13 * q, 0]), add(p, [0, 0.15 * q, 0]), 0.01 * q, 0.007 * q, '#c98a4a', { k: 0 }); m.ball('armL', add(p, [0, 0.01 * q, 0]), [0.04 * q, 0.07 * q, 0.04 * q], '#fff4c8', { em: 0.6, k: 0 }).torus('armL', add(p, [0, -0.08 * q, 0]), 0.03 * q, 0.014 * q, '#a8703f'); });
  sub(m, 'isik', 0.013, () => { const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([mix(0.19, -0.19, t) * q, y + (0.06 - S(t * PI) * 0.16) * q, (0.24 + S(t * PI) * 0.1) * q]); } m.chain('chest', pts, pts.map(() => 0.006 * q), '#fff4c8', { em: 1, k: 0 }); });
  isilti(m, 'chest', [[[0.5 * q, y + 0.5 * q, 0], 0.02 * q], [[-0.48 * q, y + 0.56 * q, 0], 0.024 * q], [[0.3 * q, y - 0.5 * q, 0], 0.018 * q]], '#fff6d0', { c2: '#ffd0f4', yildiz: 1 });
  govde(m); yuz(m, h, { plan: 'fly', ex: 0.48, ey: 0.05, es: 0.6, my: -0.5, mw: 0.24, lid: '#ffffff' });
});
E('nuktehan', 'Nüktehan', 'Bin Fıkra Bilen', 'tas', 'dayanikli', 'Bin fıkra bilir, bin birincisini her gün yeniden uydurur. Haklı çıkınca susar, haksız çıkınca daha çok güldürür.', 'at yaramaz #6a4a2a sc=#fff6e8 b=1.1', m => {
  const q = 1.5, A = '#8a8290', B = '#fff4e8', k = ayakta(m, { q, y: 0.34, bh: 0.4, r: 0.2, hr: 0.17, c: A, b: B, foot: '#4a4450', hand: '#4a4450', lr: 0.075, al: 0.3, boyun: 1.05 });
  m.cap('chest', [0, k.y + k.bh * 0.85, 0], [0, k.h.p[1] - 0.03 * q, 0.0], 0.095 * q, 0.085 * q, A, { k: 0.05 });
  const b = burun(m, k.h, B, { w: 0.62, e: 0.5, l: 0.7, y: -0.36, nw: 0.3 });
  kulak(m, k.h, 'yaprak', A, '#ffc8c0', { k: 1.05, uz: 1.7, out: 2.1 });
  // koca sarık
  sub(m, 'kavuk', 0.02, () => { const p = P(k.h, 0, 0.95, -0.1), R = 0.2 * q; for (let j = 0; j < 3; j++) m.torus('head', add(p, [0, (0.03 + j * 0.07) * q, 0]), R * (0.92 + S((j / 2) * PI) * 0.14), 0.055 * q, '#fffaf0', { rot: [j % 2 ? 7 : -6, 0, j % 2 ? 5 : -5], k: 0.012 }); m.ball('head', add(p, [0, 0.11 * q, 0]), [R * 0.95, 0.12 * q, R * 0.95], '#fffaf0', { k: 0.01 }).ball('head', add(p, [0, 0.22 * q, 0]), [0.12 * q, 0.09 * q, 0.12 * q], '#3f8a5a', { k: 0.008 }); });
  // kaftan: önü açık, işlemeli
  sub(m, 'kumas', 0.02, () => m.sheet((a, t) => (t < 0.45 ? [['chest', 1]] : [['hips', 1]]), 31, 13, (a, t) => { const an = 0.42 + a * (T2 - 0.84), r = mix(0.2, 0.31, t ** 0.9) * q * (1 + 0.05 * t * C(an * 9)); return [S(an) * r, k.y + (0.3 - t * 0.52) * q, C(an) * r * 0.95]; }, (a, t) => (a < 0.06 || a > 0.94 || t > 0.93 ? Gs : Math.abs(S(a * 38)) > 0.86 && Math.abs(S(t * 16)) > 0.7 ? '#ffd98a' : '#3f8a5a'), { th: () => 0.013 }));
  kusakla(m, k, AL, Gs, { R: 1.08, y: 0.05, c2: '#ffb52e' });
  mir((s, n) => sub(m, 'kumas', 0.02, () => { const e = k.el(s), a = [s * k.r * 0.95, k.y + k.bh * 0.72, 0]; m.cap('arm' + n, a, lerp(a, e, 0.75), 0.085 * q, 0.105 * q, '#3f8a5a', { k: 0.02 }).torus('arm' + n + '2', lerp(a, e, 0.8), 0.085 * q, 0.022 * q, Gs, { rot: [20, 0, s * 38] }); }));
  // kitap
  sub(m, 'sayfa', 0.015, () => { const e = add(k.el(1), [0.0, 0.05 * q, 0.08 * q]); m.box('armL2', e, [0.075 * q, 0.095 * q, 0.028 * q], 0.01, '#8a3a2a', { rot: [-18, -20, -8], k: 0 }).box('armL2', add(e, [0.006 * q, 0, 0.004 * q]), [0.07 * q, 0.088 * q, 0.02 * q], 0.004, '#fff4dc', { rot: [-18, -20, -8], k: 0 }).ball('armL2', add(e, [-0.01 * q, 0.01 * q, 0.032 * q]), 0.022 * q, Gs, { gl: 0.8, k: 0 }); });
  sakal(m, k.h, '#ffffff', { n: 5, L: 1.05, c2: '#e8e4e0' });
  kuyruk(m, 'puskul', k.kuy, 0.9 * q, A, '#4a4450');
  govde(m); yuz(m, k.h, { b, plan: 'biped', lid: A });
});
E('denizlihan', 'Denizlihan', 'Ufku Uyandıran', 'koz yel', 'guclu', 'Ötüşü yirmi saniye sürer, güneş bitmesini bekler. Tüylerinin ateşi köy ocaklarını tutuşturur, kimseyi yakmaz.', 'yirtici magrur #ff8a1e', m => {
  const q = 1.25, k = kus(m, { st: 1, q, c: '#7a1f1f', gc: '#ffa52e', nc: '#ffb83d', hc: '#ffb83d', a: '#ffcf5a', bac: 1.0, boyun: 1.5, kc: '#a8261e', ku: '#ff8a1e', km: '#ffd84a', nr: 0.12, kL: 1.15 });
  gaga(m, k.h, 'kisa', '#ffe07a', { k: 1.15 });
  sub(m, 'ibik', 0.018, () => { for (let i = 0; i < 6; i++) { const z = 0.75 - i * 0.32; petal(m, 'head', P(k.h, 0, Math.sqrt(Math.max(0.12, 1 - z * z)) * 0.86, z), [0, 1, 0.25 - i * 0.24], (0.16 + S((i / 5) * PI) * 0.09) * q, 0.12 * q, 0.35, '#ff3a2e', { up: [1, 0, 0], em: 0.35, cf: t => (t > 0.6 ? '#ff9a3a' : '#ff3a2e'), tip: 1 }); } mir(s => m.ball('head', P(k.h, s * 0.3, -0.95, 0.75), [0.034 * q, 0.07 * q, 0.034 * q], '#ff3a2e', { k: 0.02 })); });
  yele(m, 'neck', k.bo.p, 0.12 * q, 0.2 * q, '#ffb83d', '#ffe48a', { n: 13, sira: 3, eg: 18, w: 0.085 * q });
  // alev kuyruk: yay gibi dökülen uzun tüyler
  const T0 = add(k.kuy, [0, 0.05 * q, 0.03 * q]); m.bone('tail1', 'hips', T0).bone('tail2', 'tail1', add(T0, [0, 0.4 * q, -0.3 * q]));
  sub(m, 'tuy', 0.02, () => { const cs = ['#ff8a1e', '#1f8f7a', '#ffd84a', '#c8261e', '#2f6f9f', '#ff5a2e', '#1fa88a']; for (let i = 0; i < 13; i++) { const k0 = (i / 12) * 2 - 1, L = (0.8 - Math.abs(k0) * 0.18 - (i % 2) * 0.14) * q; m.sheet((u, t) => (t < 0.45 ? [['tail1', 1]] : [['tail2', 1]]), 5, 15, (u, t) => { const a = t * 2.35, X = k0 * (0.05 + t * 0.34) * q, w = 0.052 * q * S(Math.min(1, t * 0.92 + 0.1) * PI) ** 0.55; return add(T0, [X + (u - 0.5) * 2 * w, S(a) * L * 0.95 - (1 - C(a)) * 0.05 * q, -(1 - C(a)) * L * 0.62 - t * 0.05 * q]); }, (u, t) => (t > 0.86 ? '#fff0a0' : Math.abs(u - 0.5) < 0.12 ? '#ffe48a' : v.lerp(hex(cs[i % 7]), hex('#ff9a2e'), t * 0.35)), { th: () => 0.009 * q, em: 0.12 }); } });
  hale(m, 'chest', [0, k.Y + 0.5 * q, -0.06 * q], 0.3 * q, '#ffb52e', { n: 18, L: 0.1 * q, ic: '#ffe48a', c2: '#ff6a2e' });
  kolye(m, 'chest', add(k.bo.p, [0, -0.13 * q, 0.01]), 0.15 * q, Gs, '#5ff0e4', { eg: 24 });
  mir((s, n) => sub(m, 'zirh', 0.014, () => spike(m, 'leg' + n + '2', [s * 0.085 * q, 0.13 * q, -0.07 * q], [0, 0.4, -1], 0.13 * q, 0.02 * q, Gs, { gl: 0.9 })));
  govde(m); yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.54, ey: 0.12, lid: '#ffb83d' });
});
E('sofsultan', 'Sofsultan', 'Bulut Dokuyan', 'yel', 'buyucu', "Tüyünden dokunan kumaş üşüyeni ısıtır, terleyeni serinletir. Ankara'nın kedisiyle tavşanı kapı komşusudur.", 'keci asil #e0a02a', m => {
  const q = 1.3, A = '#fffaf0', B = '#ffe9d8', k = dort(m, { st: 1, q, c: A, b: B, leg: '#fff0e0', foot: '#8a6a5a', en: 1.1, bac: 0.95, boyun: 1.15 });
  sub(m, 'yun', 0.028, () => { const R = seed(4); for (let i = 0; i < 34; i++) { const Y = 0.92 - (i / 34) * 1.25, a = i * 2.39996, r = Math.sqrt(1 - Y * Y); m.ball(i % 2 ? 'chest' : 'hips', [S(a) * r * k.r * 1.05, k.y + Y * k.r * 1.0, C(a) * r * (k.L + k.r * 0.6)], (0.085 + R() * 0.035) * q, i % 5 ? '#ffffff' : '#ffeef6', { k: 0.018, cs: 0.03 }); } });
  // bulut etek: buklelerden sarkan
  mir((s, n) => { void n; sub(m, 'yele', 0.02, () => { for (let i = 0; i < 8; i++) { const z = 0.3 - i * 0.085, p = [s * k.r * 1.1, k.y - 0.02 * q, z * q]; m.chain(i < 4 ? 'chest' : 'hips', [p, add(p, [s * 0.05 * q, -0.1 * q, 0]), add(p, [s * 0.02 * q, -0.2 * q, 0.02 * q]), add(p, [s * 0.06 * q, -0.27 * q, 0])], [0.04, 0.038, 0.03, 0.01].map(x => x * q), i % 2 ? '#ffffff' : '#ffe4f0', { k: 0.02 }); } }); });
  boynuz(m, k.h, 'koc', '#e8b84a', '#fff0b8', { k: 1.25 });
  kulak(m, k.h, 'yan', A, '#ffc8c0', { k: 0.95, yuk: -0.3 });
  tepe(m, k.h, '#ffffff', { n: 5, L: 0.5, w: 0.3, z: 0.4 }); sakal(m, k.h, '#ffffff', { n: 5, L: 1.05, c2: '#ffe4f0' });
  for (const [x, Y, z, r] of [[0.32, 0.34, 0.1, 0.11], [-0.34, 0.28, -0.14, 0.12], [0.08, 0.5, -0.3, 0.13]]) bulut(m, 'chest', [x * q, k.top + (Y - 0.16) * q, z * q], r * q, 5, '#ffffff', { em: 0.25, s: Math.round(r * 90) });
  // kirmen (iğ) kolye ve mor kuşak
  atki(m, 'neck', [0, k.top + 0.1 * q, k.L * 0.98], 0.145 * q, '#8a5ad8', { uc: '#6a3ab8' });
  sub(m, 'odun', 0.014, () => { const p = [-0.12 * q, k.top - 0.02 * q, k.L * 1.12 + 0.1 * q]; m.cap('neck', add(p, [0, -0.12 * q, 0]), add(p, [0, 0.1 * q, 0]), 0.01 * q, 0.008 * q, '#a8703f', { k: 0 }).ball('neck', p, [0.038 * q, 0.055 * q, 0.038 * q], '#ffd0ec', { k: 0 }); });
  bulut(m, 'hips', add(k.kuy, [0, 0.03 * q, -0.03 * q]), 0.1 * q, 5, '#ffffff', { part: 'yun' });
  govde(m); yuz(m, k.h, { lid: A });
});
E('pofmehtap', 'Pofmehtap', 'Dolunay Sıçrayışı', 'yel isik', 'hizli', 'Dolunayda sıçrar, sabah başka bir vadide iner. Ayak bastığı yerde sis değil, ay ışığı kalır.', 'hilal tatli #ffe48a #7a8ae8', m => {
  const q = 1.35, A = '#f4f2ff', B = '#ffffff', M = '#ffe9a0', k = ayakta(m, { q, y: 0.24, bh: 0.26, r: 0.22, hr: 0.225, c: A, b: B, foot: '#ffe4f0', hand: '#ffe4f0', lr: 0.085 });
  const b = burun(m, k.h, B, { w: 0.42, e: 0.32, l: 0.24, nc: '#ff9ab8' });
  mir((s, n) => { const a = P(k.h, s * 0.4, 0.8, -0.1), e1 = add(a, [s * 0.09 * q, 0.3 * q, -0.05 * q]), e2 = add(a, [s * 0.26 * q, 0.5 * q, -0.16 * q]), e3 = add(a, [s * 0.44 * q, 0.44 * q, -0.24 * q]); m.bone('ear' + n, 'head', a).bone('ear' + n + '2', 'ear' + n, e1); m.chain(['ear' + n, 'ear' + n + '2', 'ear' + n + '2'], [a, e1, e2, e3], [0.05, 0.075, 0.07, 0.03].map(x => x * q), A, { k: 0.04, flat: [[0, 0, 1], 0.5] }); m.paint('chain', [[add(a, [0, 0.05 * q, 0.03 * q]), add(e1, [0, 0, 0.04 * q]), add(e2, [0, 0, 0.04 * q])], [0.03 * q, 0.045 * q, 0.03 * q]], '#b8b0f4', { soft: 0.012 }); bulut(m, 'ear' + n + '2', e3, 0.085 * q, 4, '#ffffff', { em: 0.2, part: 'yun' }); });
  yele(m, 'chest', [0, k.y + k.bh * 0.95, 0.01], 0.16 * q, 0.12 * q, '#ffffff', '#d8d4ff', { n: 14, sira: 2, eg: 10, w: 0.095 * q });
  // ay kursu ve hilal alınlık
  sub(m, 'ay', 0.02, () => { for (let i = 0; i < 25; i++) { const a = (-2.45 + (i / 24) * 4.9), r = 0.42 * q; m.ball('chest', [S(a) * r, k.h.p[1] - 0.02 * q - C(a) * r, -0.2 * q], (0.052 - Math.abs(i - 12) * 0.0036) * q, M, { em: 0.85, k: 0.015 }); } for (let i = 0; i < 9; i++) { const a = -1.7 + (i / 8) * 3.4, r = 0.055 * q, c = P(k.h, 0, 0.78, 0.68); m.ball('head', add(c, [S(a) * r, -C(a) * r + 0.03 * q, 0]), (0.016 - Math.abs(i - 4) * 0.0028) * q, M, { em: 1, k: 0.008 }); } });
  for (const [x, Y, r] of [[0.36, 0.66, 0.05], [-0.4, 0.5, 0.045], [-0.26, 0.86, 0.04], [0.45, 0.3, 0.04]]) yildiz(m, 'chest', [x * q, k.y + Y * q, -0.16 * q], r * q, '#fff6d0', { em: 1 });
  mir((s, n) => bulut(m, 'leg' + n + '2', [s * 0.1 * q, 0.05 * q, 0.02 * q], 0.1 * q, 5, '#ffffff', { part: 'yun', em: 0.12 }));
  bulut(m, 'hips', add(k.kuy, [0, 0.03 * q, -0.04 * q]), 0.12 * q, 6, '#ffffff', { part: 'yun' });
  tul(m, 'chest', [0, k.y + k.bh, -0.14 * q], [0.1, 0.1, -1], 0.55 * q, 0.2 * q, '#9a94f0', '#fff6d0', { y: [1, 0, 0], isin: 4, em: 0.25, dal: 0.16 });
  govde(m); yuz(m, k.h, { b, plan: 'biped', lid: A });
});
E('hazinedar', 'Hazinedar', 'Kırk Anahtarlı', 'tas', 'hizli', 'Kırk anahtarı vardır, kırkıncı kapıyı kimse görmemiştir. Kışın aç kalan olursa ambarı sormadan açar.', 'boncuk kurnaz #3a2420 b=.75', m => {
  const q = 1.5, A = '#8f7a8a', B = '#fff0e0', k = ayakta(m, { q, y: 0.24, bh: 0.3, r: 0.215, hr: 0.205, c: A, b: B, foot: '#ffb8b0', hand: '#ffb8b0', al: 0.27 });
  const b = burun(m, k.h, B, { w: 0.4, e: 0.3, l: 0.5, nc: '#ff8a98' }); kulak(m, k.h, 'buyuk', A, '#ffc0c8', { k: 1.05 });
  sapka(m, k.h, 'fes', AL, '#1f1a26', { k: 0.85 });
  pelerin(m, { y1: k.y + k.bh * 0.95, y0: 0.1 * q, R1: 0.2 * q, R0: 0.36 * q, c: '#3a2f78', c2: '#2a2058', tr: Gs, ac: 1.05 });
  sub(m, 'yelek', 0.02, () => m.sheet((a, t) => (t < 0.5 ? [['chest', 1]] : [['hips', 1]]), 27, 9, (a, t) => { const an = 0.5 + a * (T2 - 1.0), r = mix(0.205, 0.235, t) * q; return [S(an) * r, k.y + (0.24 - t * 0.26) * q, C(an) * r]; }, (a, t) => (a < 0.08 || a > 0.92 || t > 0.88 ? Gs : '#a8323e'), { th: () => 0.012 }));
  kusakla(m, k, '#2f7f8f', Gs, { R: 1.04 });
  const anahtar = (bone, p, L, c) => sub(m, 'anahtar', 0.013, () => { m.torus(bone, p, L * 0.24, L * 0.075, c, { gl: 1, rot: [90, 0, 0] }).cap(bone, add(p, [0, -L * 0.24, 0]), add(p, [0, -L, 0]), L * 0.065, L * 0.06, c, { gl: 1, k: 0.004 }); for (const t of [0.78, 0.96]) m.cap(bone, add(p, [0, -L * t, 0]), add(p, [L * 0.24, -L * t, 0]), L * 0.055, L * 0.055, c, { gl: 1, k: 0.003 }); });
  sub(m, 'anahtar', 0.013, () => m.torus('hips', [0, k.y + 0.0, 0.02 * q], k.r * 1.12, 0.013 * q, Gs, { gl: 1 }));
  for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.7; anahtar('hips', [S(a) * k.r * 1.14, k.y - 0.03 * q, C(a) * k.r * 1.14 + 0.02 * q], (0.11 + (i % 3) * 0.022) * q, ['#f0c45a', '#d8e4ea', '#e8965a'][i % 3]); }
  // elinde dev anahtar
  const e = k.el(-1); anahtar('armR2', add(e, [-0.02 * q, 0.42 * q, 0.06 * q]), 0.5 * q, '#ffd15c'); sub(m, 'anahtar', 0.013, () => m.ball('armR2', add(e, [-0.02 * q, 0.42 * q, 0.06 * q]), 0.055 * q, '#2fd0c0', { gl: 1, em: 0.3, k: 0 }));
  // sırtta sandık
  sub(m, 'odun', 0.018, () => { const p = [0, k.y + 0.13 * q, -0.32 * q]; m.box('chest', p, [0.17 * q, 0.1 * q, 0.1 * q], 0.02, '#8a5230', { k: 0 }).cap('chest', add(p, [-0.15 * q, 0.1 * q, 0]), add(p, [0.15 * q, 0.1 * q, 0]), 0.095 * q, 0.095 * q, '#a8683c', { k: 0 }); }); sub(m, 'zirh', 0.015, () => { const p = [0, k.y + 0.13 * q, -0.32 * q]; for (const s of [-0.12, 0, 0.12]) m.torus('chest', add(p, [s * q, 0.05 * q, 0]), 0.115 * q, 0.014 * q, Gs, { gl: 1, rot: [0, 0, 90], sy: 1 }); for (const [x, y, z] of [[0.05, 0.2, 0], [-0.06, 0.19, 0.03], [0, 0.22, -0.02], [0.1, 0.19, 0.02]]) m.ball('chest', add(p, [x * q, y * q, z * q]), 0.036 * q, y > 0.2 ? '#ff5e9a' : Gs, { gl: 1, em: 0.15, k: 0 }); });
  sub(m, 'gozluk', 0.012, () => { const p = P(k.h, 0.46, 0.14, 0.95); m.torus('head', p, 0.075 * q, 0.009 * q, Gs, { gl: 1, rot: [82, 0, -22] }).chain('head', [add(p, [0.06 * q, -0.04 * q, 0]), add(p, [0.09 * q, -0.15 * q, -0.02 * q]), add(p, [0.05 * q, -0.24 * q, -0.03 * q])], [0.005 * q, 0.005 * q, 0.005 * q], Gs, { gl: 1, k: 0 }); });
  kuyruk(m, 'ince', k.kuy, 1.05 * q, '#ffb8b0');
  govde(m); yuz(m, k.h, { b, plan: 'biped', lid: A });
});
E('lalesaray', 'Lalesaray', 'Sadabad Bahçesi', 'yaprak', 'buyucu', 'Üç yüzyıl önceki bir bahar şenliğinden beri hiç solmadı. Geceleri kaplumbağaların sırtında mum gezdirildiğini hâlâ anlatır.', 'cicek asil #e2356a #ffd15c kir=3', m => {
  const q = 1.45, y = 0.5 * q, G1 = '#4f9a4a', L1 = '#e8356a', L2 = '#ffd15c', h = { p: [0, y + 0.13 * q, 0.02 * q], r: [0.19 * q, 0.175 * q, 0.17 * q], b: 'head' };
  tek(m, { q, y0: 0.24, plan: 'float', kol: G1, ky: 0.34, kx: 0.15, kL: 0.24 }, () => m.cap('head', [0, 0.16 * q, 0], [0, y, 0], 0.1 * q, 0.12 * q, G1, { k: 0.06 }));
  m.ball('head', h.p, h.r, '#ffe9dc', { k: 0.04 });
  // etek: kat kat lale yaprakları
  etek(m, { n: 10, y: 0.33 * q, R: 0.1 * q, L: 0.36 * q, w: 0.2 * q, c: L1, uc: '#ffb0c8', ac: 0.75, tip: 1 }); etek(m, { n: 9, y: 0.39 * q, R: 0.09 * q, L: 0.24 * q, w: 0.17 * q, c: '#ffffff', uc: L2, ac: 0.95, tip: 1, a: 0.3 }); etek(m, { n: 8, y: 0.42 * q, R: 0.1 * q, L: 0.17 * q, w: 0.1 * q, c: G1, uc: '#a8dd7a', ac: 1.2, tip: 1, a: 0.1, part: 'yaprak' });
  // baş: dev lale kubbe, uçları kıvrık (taç yaprakları)
  sub(m, 'petal', 0.02, () => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const a = ((i + r * 0.5) / 6) * T2 + 0.5; if (r === 0 && C(a) > 0.75) continue; petal(m, 'head', [S(a) * 0.12 * q, y + 0.2 * q, C(a) * 0.12 * q - 0.05 * q], [S(a) * (0.42 + r * 0.25), 1, C(a) * (0.42 + r * 0.25) - 0.15], (0.44 - r * 0.1) * q, 0.2 * q, 0.35, r ? '#ff7a9a' : L1, { tip: 1, curve: 0.18, cf: t => (t > 0.86 ? L2 : t < 0.25 ? '#ffb0c8' : r ? '#ff7a9a' : L1), k: 0.012 }); } });
  // dört yanda lale kuleler
  for (const [x, z, H, c] of [[0.3, 0.02, 0.34, '#ffffff'], [-0.3, 0.02, 0.34, '#ffffff'], [0.2, -0.2, 0.52, L2], [-0.2, -0.2, 0.52, L2]]) { const b = 'skirt' + (x > 0 ? 1 : 3), p0 = [x * 0.5 * q, 0.34 * q, z * q], p1 = [x * q, (0.34 + H * 0.5) * q, z * q], p2 = [x * 1.15 * q, (0.34 + H) * q, z * q]; sub(m, 'yaprak', 0.017, () => { m.chain(b, [p0, p1, p2], [0.018 * q, 0.015 * q, 0.012 * q], G1, { k: 0.01 }); petal(m, b, p1, [x * 3, 0.9, 0.2], 0.2 * q, 0.06 * q, 0.3, '#7cc25a', { tip: 1 }); }); sub(m, 'petal', 0.018, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * T2; petal(m, b, add(p2, [S(a) * 0.022 * q, 0, C(a) * 0.022 * q]), [S(a) * 0.42, 1, C(a) * 0.42], 0.16 * q, 0.08 * q, 0.35, c, { tip: 1, cf: t => (t > 0.8 ? L1 : c), k: 0.008 }); } m.ball(b, add(p2, [0, 0.03 * q, 0]), 0.028 * q, '#fff0a0', { em: 0.9, k: 0 }); }); }
  tac(m, 'head', P(h, 0, 0.86, 0.25), 0.1 * q, Gs, { n: 7, H: 0.8, tas: '#2fd0c0', tas2: '#ffffff' });
  kolye(m, 'head', [0, y + 0.0 * q, 0.02 * q], 0.13 * q, Gs, '#2fd0c0', { eg: 16 });
  govde(m); yuz(m, h, { plan: 'float', ex: 0.42, ey: 0.0, es: 0.56, my: -0.46, mw: 0.28, lid: '#ffe9dc', cheek: 1 });
});
E('gunesah', 'Güneşah', 'Tarlanın Güneşi', 'yaprak isik', 'guclu', 'Güneşe dönmez, güneş ona döner. Bulutlu günde tarlanın bütün çiçekleri yüzünü ona çevirir.', 'gunes magrur #ff8a1e #ffe04a', m => {
  const q = 1.6, y = 0.62 * q, G1 = '#5f9a3a', G2 = '#8ac84a', R0 = 0.19 * q, h = { p: [0, y + 0.05 * q, 0.03 * q], r: [R0, R0, 0.13 * q], b: 'head' };
  tek(m, { q, y0: 0.16, ayak: '#6a4526', bacak: G1, kol: G1, kyap: 1, kc2: G2, ky: 0.36, kx: 0.09, kL: 0.26, lx: 0.085, lr: 0.05 }, () => m.cap('head', [0, 0.18 * q, 0], [0, y - 0.1 * q, -0.02], 0.12 * q, 0.075 * q, G1, { k: 0.05 }));
  m.ball('head', h.p, h.r, '#7a4a2a', { k: 0.03 }); m.paint('ball', [add(h.p, [0, 0, 0.12 * q]), [R0 * 0.82, R0 * 0.8, 0.1 * q]], '#ffe4b4', { soft: 0.014 });
  m.tint((x, Y, z) => { const d = Math.hypot(x, Y - h.p[1]) / R0; if (d < 0.8 || d > 1.08 || z < 0) return null; return S(x * 90) * S(Y * 90) > 0.1 ? [...hex('#4a2a18'), 1] : null; });
  sub(m, 'petal', 0.02, () => { for (let j = 0; j < 3; j++) { const n = [16, 16, 18][j]; for (let i = 0; i < n; i++) { const a = ((i + j * 0.5) / n) * T2, p = add(h.p, [S(a) * R0 * 0.86, C(a) * R0 * 0.86, (-0.01 - j * 0.028) * q]); petal(m, 'head', p, [S(a), C(a), 0.2 - j * 0.24], (0.17 + j * 0.07) * q, 0.075 * q, 0.25, ['#ffcf2e', '#ffb01e', '#ff8a1e'][j], { up: [0, 0, 1], tip: 1, em: 0.15, cf: t => (t > 0.75 ? ['#fff0a0', '#ffd84a', '#ffb52e'][j] : ['#ffcf2e', '#ffb01e', '#ff8a1e'][j]), k: 0.008 }); } } });
  hale(m, 'head', add(h.p, [0, 0, -0.13 * q]), 0.42 * q, '#ffd84a', { n: 16, L: 0.1 * q, ic: '#fff4b0', c2: '#ff9a2e', tas: '#ffffff' });
  sub(m, 'pelerin2', 0.02, () => { for (let j = 0; j < 2; j++) for (let i = 0; i < 9 - j; i++) { const a = ((i / (8 - j)) - 0.5) * 3.1; petal(m, 'hips', [S(a) * 0.11 * q, (0.4 - j * 0.03) * q, -C(a) * 0.1 * q], [S(a) * 0.85, -1 + j * 0.25, -C(a) * 0.85], (0.36 - j * 0.09) * q, 0.15 * q, 0.35, j ? G2 : G1, { tip: 1, curve: -0.12, cf: t => (Math.abs((t * 5) % 1) < 0.1 ? '#b8e87a' : j ? G2 : G1) }); } });
  kolye(m, 'chest', [0, 0.43 * q, 0.0], 0.12 * q, Gs, '#ff5e3a', { eg: 16, boncuk: 1, b1: Gs, b2: '#ffffff' });
  asa(m, 'armR', [-0.33 * q, 0, 0.1 * q], 0.78 * q, '#8a5a34', t => { m.ball('armR', add(t, [0, 0.07 * q, 0]), 0.055 * q, '#ffe04a', { em: 0.9, k: 0 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * T2; spike(m, 'armR', add(t, [S(a) * 0.05 * q, 0.07 * q + C(a) * 0.05 * q, 0]), [S(a), C(a), 0], 0.075 * q, 0.018 * q, '#ffa52e', { em: 0.5 }); } }, { bog: [0.5, 0.95], r: 0.015 * q });
  tac(m, 'head', add(h.p, [0, R0 * 0.92, 0.05 * q]), 0.09 * q, Gs, { n: 7, H: 0.9, tas: '#ff4d5e', tas2: '#2fd0c0' });
  govde(m); yuz(m, h, { plan: 'biped', ex: 0.4, ey: 0.08, es: 0.56, my: -0.42, mw: 0.42, lid: '#ffe4b4' });
  biyik(m, h, '#4a2a18', { y: -0.2, z: 1.02, k: 0.8 });
});
E('hunkarbey', 'Hünkârbey', 'Beğendi Sofrası', 'yaprak', 'guclu', 'Bir padişah misafirine öyle beğendirmiş ki adı böyle kalmış. Közün üstünden geçer, içi yumuşar ama yüreği hiç yanmaz.', 'biber magrur #ffb52e', m => {
  const q = 1.55, P1 = '#4a2a78', P2 = '#7a4ab0', h = { p: [0, 0.68 * q, 0.03 * q], r: [0.19 * q, 0.19 * q, 0.18 * q], b: 'head' };
  tek(m, { q, y0: 0.2, ayak: '#3a2058', bacak: P1, kol: P1, ky: 0.46, kx: 0.2, kL: 0.27, lx: 0.12, lr: 0.075 });
  torna(m, 'head', [[0.08 * q, 0.13 * q], [0.22 * q, 0.2 * q], [0.285 * q, 0.33 * q], [0.26 * q, 0.48 * q], [0.205 * q, 0.62 * q], [0.185 * q, 0.74 * q], [0.12 * q, 0.86 * q]], [P1, P1, P1, P1, P2, P2, P2], { k: 0.05, gl: 0.8 });
  // közde yarılmış göbek: beğendi ve nar
  sub(m, 'begendi', 0.018, () => { m.ball('head', [0, 0.36 * q, 0.2 * q], [0.15 * q, 0.13 * q, 0.1 * q], '#fff0c8', { k: 0 }).torus('head', [0, 0.36 * q, 0.235 * q], 0.135 * q, 0.022 * q, '#5a3088', { rot: [84, 0, 0], sy: 1 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (0.025 + (i / 9) * 0.075) * q; m.ball('head', [S(a) * r, 0.36 * q + C(a) * r * 0.85, 0.295 * q - r * 0.1], 0.02 * q, i % 3 ? '#c8502e' : '#6fb04a', { gl: 0.7, k: 0 }); } });
  kavuk(m, { ...h, p: add(h.p, [0, 0.05 * q, -0.01 * q]) }, '#fff8ee', '#ff4d5e', { y: 0.95, z: -0.05, fes: '#4f9a3a', tuy: '#8ad05a', k: 0.98 });
  sub(m, 'yaprak', 0.018, () => { for (let i = 0; i < 9; i++) { const a = (i / 9) * T2; petal(m, 'head', [S(a) * 0.15 * q, 0.57 * q, C(a) * 0.14 * q], [S(a), -0.75, C(a)], 0.16 * q, 0.1 * q, 0.35, i % 2 ? '#4f9a3a' : '#6fb84a', { tip: 1, curve: -0.1 }); } });
  pelerin(m, { y1: 0.58 * q, y0: 0.08 * q, R1: 0.24 * q, R0: 0.42 * q, c: '#b8262e', c2: '#8a1a26', tr: Gs, ac: 1.0, b1: 'head', b2: 'hips', desen: (u, w) => (Math.abs(S(u * 25)) > 0.9 && Math.abs(S(w * 13)) > 0.8 ? Gs : null) });
  // tepsi
  const T = [0.36 * q, 0.34 * q, 0.2 * q]; sub(m, 'tepsi', 0.017, () => { m.ball('armL', T, [0.17 * q, 0.016 * q, 0.17 * q], '#e08a4a', { gl: 1, k: 0 }).torus('armL', add(T, [0, 0.012 * q, 0]), 0.165 * q, 0.014 * q, '#f0a86a', { gl: 1 }); m.ball('armL', add(T, [0, 0.03 * q, 0]), [0.085 * q, 0.045 * q, 0.085 * q], '#fff0c8', { k: 0.01 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * T2; m.ball('armL', add(T, [S(a) * 0.05 * q, 0.075 * q, C(a) * 0.05 * q]), [0.03 * q, 0.026 * q, 0.03 * q], i % 2 ? '#a8502e' : '#c8683a', { k: 0.006 }); } petal(m, 'armL', add(T, [0, 0.09 * q, 0]), [0.3, 1, 0.1], 0.08 * q, 0.05 * q, 0.3, '#6fb84a', { tip: 1 }); });
  biyik(m, h, '#241438', { y: -0.36, z: 1.0, k: 1.05 });
  govde(m); yuz(m, h, { plan: 'biped', ex: 0.42, ey: 0.08, es: 0.5, my: -0.62, mw: 0.3, lid: P2, cheek: 0 });
});
E('zeytinata', 'Zeytinata', 'Barış Ağacı', 'yaprak', 'can', 'İki bin yaşında, hâlâ meyve verir. Küs olanlar gölgesinde oturur, dalından bir zeytin yer, konuşmaya başlar.', 'tohum uykulu #6a8a2e b=1.1', m => {
  const q = 1.6, O = '#8a7256', O2 = '#6a5640', Y1 = '#8aa05a', Y2 = '#b8c88a', k = G.dev(m, { q, y: 0.24, bh: 0.32, r: 0.23, hr: 0.2, c: O, b: '#b89a78', leg: O2, foot: O2, hand: O2, ar: 0.08, al: 0.32, lr: 0.11, lw: 0.13 });
  serit(m, O2, { eksen: 'x', f: 48 / q, w: 0.35, eg: 0, dal: 2.2 });
  // kökler
  sub(m, 'dal', 0.02, () => { for (let i = 0; i < 9; i++) { const a = (i / 9) * T2 + 0.2, b = 'leg' + (S(a) > 0 ? 'L' : 'R') + '2', p = [S(a) * 0.17 * q, 0.07 * q, C(a) * 0.13 * q]; m.cap(b, p, [S(a) * 0.32 * q, 0.015, C(a) * 0.27 * q], 0.04 * q, 0.008, O2, { k: 0.02 }); } });
  // taç: gümüşi yaprak bulutları, zeytinler
  const T = P(k.h, 0, 0.7, -0.15);
  sub(m, 'dal', 0.02, () => { for (const [x, Y, z] of [[0.3, 0.26, 0.0], [-0.3, 0.28, -0.02], [0.02, 0.36, -0.12], [0.16, 0.3, -0.24], [-0.18, 0.3, -0.22]]) m.chain('head', [T, add(T, [x * 0.45 * q, Y * 0.6 * q, z * 0.5 * q]), add(T, [x * q, Y * q, z * q])], [0.07 * q, 0.045 * q, 0.03 * q], O, { k: 0.03 }); });
  const B = [[0, 0.44, -0.08, 0.23], [0.31, 0.33, 0.0, 0.18], [-0.31, 0.35, -0.02, 0.18], [0.17, 0.4, -0.27, 0.19], [-0.19, 0.4, -0.25, 0.19], [0.14, 0.47, 0.1, 0.14], [-0.14, 0.48, 0.09, 0.14]];
  for (const [x, Y, z, r] of B) sub(m, 'yaprak', 0.026, () => m.ball('head', add(T, [x * q, Y * q, z * q]), [r * q, r * 0.72 * q, r * q], '#7a9050', { k: 0.05 }));
  sub(m, 'yaprak', 0.022, () => { let j = 0; for (const [x, Y, z, r] of B) for (let i = 0; i < 10; i++) { j++; const yy = 0.85 - (i / 10) * 1.35, a = j * 2.39996, w = Math.sqrt(Math.max(0, 1 - yy * yy)), d = [S(a) * w, yy, C(a) * w]; petal(m, 'head', add(T, [(x + d[0] * r * 0.85) * q, (Y + d[1] * r * 0.62) * q, (z + d[2] * r * 0.85) * q]), add(d, [0, 0.25, 0]), 0.13 * q, 0.05 * q, 0.25, j % 2 ? Y2 : Y1, { tip: 1 }); } });
  sub(m, 'zeytin', 0.016, () => { let j = 0; for (const [x, Y, z, r] of B) for (let i = 0; i < 3; i++) { j++; const a = j * 1.9; m.ball('head', add(T, [(x + S(a) * r * 0.9) * q, (Y - r * 0.5) * q, (z + Math.abs(C(a)) * r * 0.9) * q]), [0.024 * q, 0.034 * q, 0.024 * q], j % 3 ? '#3a2a4a' : '#8ab03a', { gl: 1, k: 0 }); } });
  sakal(m, k.h, '#c8d8a0', { n: 7, L: 1.35, c2: '#a8bc7a' });
  // beyaz güvercin ve kuşak
  sub(m, 'minikus', 0.016, () => { const c = add(k.el(1), [0.02 * q, 0.1 * q, 0.03 * q]); m.ball('armL2', c, [0.055 * q, 0.05 * q, 0.075 * q], '#ffffff', { k: 0 }).ball('armL2', add(c, [0, 0.055 * q, 0.055 * q]), 0.036 * q, '#ffffff', { k: 0.015 }).cap('armL2', add(c, [0, 0.05 * q, 0.085 * q]), add(c, [0, 0.045 * q, 0.12 * q]), 0.01 * q, 0.003, '#ffb04a', { k: 0 }); for (const s of [-1, 1]) { petal(m, 'armL2', add(c, [s * 0.035 * q, 0.02 * q, 0]), [s, 0.8, -0.5], 0.14 * q, 0.07 * q, 0.25, '#ffffff', { cf: t => (t > 0.7 ? '#dfe8f0' : '#ffffff') }); m.ball('armL2', add(c, [s * 0.018 * q, 0.065 * q, 0.083 * q]), 0.006 * q, '#241a28', { k: 0 }); } petal(m, 'armL2', add(c, [0, 0, -0.06 * q]), [0, 0.15, -1], 0.1 * q, 0.08 * q, 0.25, '#ffffff', {}); });
  asa(m, 'armR2', [k.el(-1)[0] - 0.01, 0, k.el(-1)[2] + 0.05 * q], 0.78 * q, O2, t => { m.chain('armR2', [t, add(t, [0.05 * q, 0.07 * q, 0]), add(t, [0.02 * q, 0.13 * q, 0]), add(t, [-0.05 * q, 0.1 * q, 0])], [0.024 * q, 0.022 * q, 0.02 * q, 0.012 * q], O2, { k: 0.01 }); petal(m, 'armR2', add(t, [0.02 * q, 0.13 * q, 0]), [0.8, 0.9, 0.1], 0.12 * q, 0.045 * q, 0.25, Y2, { tip: 1 }); }, { r: 0.022 * q });
  govde(m); yuz(m, k.h, { plan: 'biped', ex: 0.42, ey: 0.05, es: 0.44, my: -0.36, mw: 0.36, lid: O });
});
E('kuzgunsah', 'Kuzgunşah', 'Gecenin Hazinesi', 'golge yel', 'buyucu', 'Parlayan her şeyi toplar, sabah olunca sahibine geri bırakır. Kanadının altında bütün gecenin sırrı saklıdır ama sızdırmaz.', 'kus kurnaz #ffcf4a cc=#0c0a18 h=#8a6ae8', m => {
  const q = 1.3, A = '#15131f', B = '#3a2f6a', k = kus(m, { st: 1, q, c: A, b: '#221e34', a: '#4a4458', kc: A, ku: B, km: '#6a4ad8', kan: 'acik', kL: 0.8, bac: 0.9, boyun: 0.95 });
  benek(m, '#7a5ae8', { ...k.gb, n: 10, k: 0.028 * q, y0: 0.0, em: 0.5 });
  gaga(m, k.h, 'kanca', '#2a2636', { k: 1.45, uc: '#c8a04a' });
  yele(m, 'neck', k.bo.p, 0.11 * q, 0.16 * q, A, B, { n: 13, sira: 3, eg: 24, w: 0.08 * q });
  tac(m, 'head', P(k.h, 0, 0.78, -0.08), Rr(k.h) * 0.66, Gs, { n: 8, H: 1.15, tas: '#b08aff', tas2: '#ff5e9a' });
  pelerin(m, { y1: k.Y + 0.16 * q, y0: k.Y - 0.32 * q, R1: 0.2 * q, R0: 0.4 * q, c: '#2a1f5a', c2: '#15102e', tr: Gs, ac: 1.0, z: -0.02, sav: 0.24 * q, desen: (u, w) => { const a = u * 9, b = w * 6, d = Math.hypot((a % 1) - 0.5, (b % 1) - 0.5); return d < 0.13 && (Math.floor(a) + Math.floor(b)) % 2 ? '#ffe9a0' : null; } });
  kuyruk(m, 'yelpaze', k.kuy, 1.0 * q, A, '#6a4ad8', { n: 7, ac: 1.5 });
  kolye(m, 'chest', add(k.bo.p, [0, -0.07 * q, 0.01]), 0.14 * q, Gs, '#b08aff', { eg: 26 });
  sub(m, 'tas', 0.015, () => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; m.ball('chest', [S(a) * 0.19 * q, k.Y + (0.0 + Math.abs(a) * 0.05) * q, 0.1 * q + C(a) * 0.19 * q], [0.02 * q, 0.026 * q, 0.014 * q], ['#ff5e6c', '#2fd0c0', '#ffd15c', '#2fd0c0', '#ff5e6c'][i], { gl: 1, em: 0.35, k: 0 }); } mir((s, n) => m.torus('leg' + n + '2', [s * 0.085 * q, 0.1 * q, -0.05 * q], 0.03 * q, 0.011 * q, Gs, { gl: 1 })); });
  isilti(m, 'chest', [[[0.4 * q, k.Y + 0.42 * q, 0.1 * q], 0.024 * q], [[-0.42 * q, k.Y + 0.5 * q, 0], 0.028 * q], [[0.3 * q, k.Y - 0.12 * q, 0.2 * q], 0.02 * q]], '#c8b0ff', { yildiz: 1 });
  govde(m); yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.56, ey: 0.16, lid: A });
});
/** iç içe halkalı nazar boncuğu yüzü (öne bakan) */
const nazar = (m, b, p, R, o = {}) => { sub(m, o.part || 'cam2', o.cell || 0.018, () => { m.ball(b, p, [R, R, R * (o.y || 0.42)], '#1f3fc8', { gl: 1, k: 0 }); for (const [r, z, c] of [[0.72, 0.18, '#ffffff'], [0.5, 0.3, '#4fc0ff'], [0.26, 0.4, '#141a30']]) m.ball(b, add(p, [0, 0, R * z * (o.y || 0.42) * 1.6]), [R * r, R * r, R * 0.3 * (o.y || 0.42) / 0.42], c, { gl: 1, k: 0 }); }); };
E('nazargah', 'Nazargâh', 'Kem Göz Kovan', 'isik', 'buyucu', 'Kem gözle bakan, kendi gözündeki kıskançlığı görür ve utanır. Kapıya asıldığı evde kavga üç günden fazla sürmez.', 'mucevher asil #2f7fe0 #ffd15c', m => {
  const q = 1.5, y = 0.62 * q, h = { p: [0, y, 0.0], r: [0.27 * q, 0.27 * q, 0.13 * q], b: 'head' };
  tek(m, { q, y0: 0.4, plan: 'float' });
  sub(m, 'cam2', 0.026, () => m.ball('head', h.p, h.r, '#1f3fc8', { gl: 1, k: 0 }).ball('head', add(h.p, [0, 0, 0.055 * q]), [0.205 * q, 0.205 * q, 0.1 * q], '#ffffff', { gl: 1, k: 0 }).ball('head', add(h.p, [0, 0, 0.085 * q]), [0.15 * q, 0.15 * q, 0.09 * q], '#7fd0ff', { gl: 1, k: 0 }));
  sub(m, 'zirh', 0.018, () => { m.torus('head', h.p, 0.285 * q, 0.03 * q, Gs, { gl: 1, rot: [90, 0, 0] }); for (let i = 0; i < 24; i++) { const a = (i / 24) * T2; m.ball('head', add(h.p, [S(a) * 0.318 * q, C(a) * 0.318 * q, 0]), (i % 2 ? 0.014 : 0.022) * q, i % 2 ? '#fff0b8' : Gs, { gl: 1, k: 0.004 }); } });
  // kat kat tüy kanatlar: gözlü
  mir((s, n) => { m.bone('wing' + n, 'head', [s * 0.26 * q, y + 0.04 * q, -0.02]); sub(m, 'kanat', 0.02, () => { for (let j = 0; j < 2; j++) for (let i = 0; i < 7 - j; i++) { const a = 0.05 + (i / 6) * 1.9 - 0.35, L = (0.42 - Math.abs(i - 2.4) * 0.03 - j * 0.13) * q; petal(m, 'wing' + n, [s * 0.27 * q, y + (0.13 - i * 0.045) * q, -0.03 * q + j * 0.02 * q], [s * S(a + 0.5), C(a + 0.5), -0.25], L, 0.12 * q, 0.22, '#1f5fd8', { up: [0, 0.1, 1], tip: 1, k: 0.01, cf: t => (t > 0.88 ? Gs : t > 0.74 ? '#ffffff' : t > 0.62 ? '#141a30' : t > 0.48 ? '#4fc0ff' : j ? '#8fd8ff' : '#1f5fd8') }); } }); });
  tac(m, 'head', [0, y + 0.3 * q, 0], 0.11 * q, Gs, { n: 7, H: 1.1, tas: '#4fc0ff', tas2: '#ffffff' });
  // dönen küçük boncuklar, püsküller
  for (const [x, Y, r, b] of [[0.0, -0.4, 0.075, 'skirt0'], [0.17, -0.36, 0.055, 'skirt1'], [-0.17, -0.36, 0.055, 'skirt3']]) { if (!m.bones?.[b]) m.bone(b, 'head', [x * q * 0.6, y - 0.28 * q, 0]); sub(m, 'ip', 0.013, () => m.cap(b, [x * 0.75 * q, y - 0.29 * q, 0], [x * q, y + (Y + 0.06) * q, 0], 0.008 * q, 0.008 * q, Gs, { gl: 0.9, k: 0 })); nazar(m, b, [x * q, y + Y * q, 0], r * q); sub(m, 'puskul', 0.015, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * T2, p = [x * q, y + (Y - r - 0.02) * q, 0]; m.cap(b, p, add(p, [S(a) * 0.03 * q, -0.15 * q, C(a) * 0.03 * q]), 0.011 * q, 0.014 * q, i % 2 ? '#2fb8d8' : '#c83a6a', { k: 0.004 }); } }); }
  for (const [x, Y, z, r] of [[0.5, 0.42, 0.06, 0.04], [-0.52, 0.36, 0.08, 0.045], [0.42, -0.34, 0.1, 0.036]]) nazar(m, 'chest', [x * q, y + Y * q, z * q], r * q, { cell: 0.014 });
  isilti(m, 'chest', [[[0.3 * q, y + 0.52 * q, 0], 0.024 * q], [[-0.34 * q, y - 0.42 * q, 0.1], 0.024 * q]], '#dff4ff', { yildiz: 1 });
  govde(m); m.decal('eye' + 'L', 'head', add(h.p, [0.075 * q, 0.02 * q, 0.17 * q]), [0.12, 0, 1], 0.125 * q, 0.14 * q); m.decal('eyeR', 'head', add(h.p, [-0.075 * q, 0.02 * q, 0.17 * q]), [-0.12, 0, 1], 0.125 * q, 0.14 * q); m.decal('mouth', 'head', add(h.p, [0, -0.085 * q, 0.165 * q]), [0, -0.1, 1], 0.1 * q, 0.06 * q); m.meta = { plan: 'float', lid: '#7fd0ff' };
});
E('telvehan', 'Telvehan', 'Közde Pişen Hatır', 'koz', 'buyucu', 'Kırk yıllık hatırı bir fincanda ağırlar. Fal bakmaz; "niyetin iyiyse yolun da iyidir" der, kapatır.', 'kor magrur #ff8a2e #ffd23a', m => {
  const q = 1.5, C1 = '#c8703a', C2 = '#8a4526', h = { p: [0, 0.6 * q, 0.02 * q], r: [0.24 * q, 0.2 * q, 0.23 * q], b: 'head' };
  tek(m, { q, y0: 0.2, plan: 'float', kol: C1, kyap: 1, kc2: Gs, ky: 0.5, kx: 0.24, kL: 0.26 });
  // mangal: ayaklı, közlü
  sub(m, 'zirh', 0.022, () => { m.cap('hips', [0, 0.17 * q, 0], [0, 0.27 * q, 0], 0.2 * q, 0.27 * q, '#d8963a', { gl: 0.9, k: 0.01 }).torus('hips', [0, 0.3 * q, 0], 0.275 * q, 0.026 * q, Gs, { gl: 1 }); for (let i = 0; i < 4; i++) { const a = (i / 4) * T2 + 0.78; m.chain('hips', [[S(a) * 0.18 * q, 0.14 * q, C(a) * 0.18 * q], [S(a) * 0.26 * q, 0.09 * q, C(a) * 0.26 * q], [S(a) * 0.24 * q, 0.02, C(a) * 0.24 * q]], [0.034 * q, 0.026 * q, 0.032 * q], Gs, { gl: 1, k: 0.01 }); } });
  sub(m, 'kor', 0.02, () => { const R = seed(3); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt(i / 22) * 0.24 * q; m.ball('hips', [S(a) * r, (0.3 + R() * 0.02) * q, C(a) * r], (0.036 + R() * 0.014) * q, i % 3 ? '#ff6a1e' : '#ffc83a', { em: 0.9, k: 0.006 }); } });
  alevler(m, 'hips', [0, 1, 2, 3, 4, 5, 6].map(i => { const a = (i / 7) * T2; return [[S(a) * 0.24 * q, 0.31 * q, C(a) * 0.24 * q], [S(a) * 0.5, 1, C(a) * 0.5], (0.17 + (i % 2) * 0.05) * q, 0.09 * q]; }), '#ff7a1e', '#ffe04a');
  // cezve gövde
  torna(m, 'head', [[0.13 * q, 0.36 * q], [0.23 * q, 0.42 * q], [0.265 * q, 0.55 * q], [0.23 * q, 0.68 * q], [0.165 * q, 0.77 * q], [0.2 * q, 0.86 * q]], [C2, C1, C1, C1, C1, Gs], { k: 0.03, gl: 1 }); m.box('head', [0, 1.37 * q, 0], [0.6 * q, 0.5 * q, 0.6 * q], 0.01, C1, { neg: 1, k: 0.01 });
  m.tint((x, Y, z) => { const a = Math.atan2(x, z); if (Math.abs(a) < 0.95 && Y < 0.72 * q && Y > 0.45 * q) return null; const t = S(a * 8) * S((Y / q) * 34); return t > 0.62 ? [...hex(Gs), 1] : Math.abs(Y - 0.75 * q) < 0.012 * q ? [...hex(Gs), 1] : null; });
  sub(m, 'odun', 0.018, () => { m.cap('head', [-0.17 * q, 0.8 * q, -0.05 * q], [-0.3 * q, 0.86 * q, -0.1 * q], 0.034 * q, 0.03 * q, Gs, { gl: 1, k: 0.004 }).chain('head', [[-0.3 * q, 0.86 * q, -0.1 * q], [-0.48 * q, 0.96 * q, -0.15 * q], [-0.62 * q, 1.0 * q, -0.18 * q]], [0.03 * q, 0.034 * q, 0.042 * q], '#5a3420', { k: 0.004 }); });
  bulut(m, 'head', [0, 0.87 * q, 0], 0.17 * q, 9, '#e8c898', { part: 'yun', cell: 0.02 });
  // köpükten yükselen duman: hatır kuşu
  sub(m, 'buhar', 0.02, () => { const P1 = [[0.02, 0.92, 0], [0.09, 1.04, 0], [-0.03, 1.16, 0], [0.05, 1.27, 0], [0.0, 1.35, 0.03]]; m.chain('head', P1.map(p => mul(p, q)), [0.06, 0.05, 0.05, 0.055, 0.045].map(x => x * q), '#fff4e8', { em: 0.35, k: 0.04 }); m.ball('head', [0, 1.4 * q, 0.05 * q], 0.05 * q, '#fff4e8', { em: 0.35, k: 0.03 }).cap('head', [0, 1.4 * q, 0.09 * q], [0, 1.38 * q, 0.15 * q], 0.018 * q, 0.004, '#ffd8a8', { em: 0.35 }); mir(s => { for (let i = 0; i < 4; i++) petal(m, 'head', [s * 0.03 * q, 1.28 * q, 0], [s, 0.7 - i * 0.35, -0.2], (0.28 - i * 0.03) * q, 0.08 * q, 0.25, '#fff4e8', { em: 0.35, tip: 1, k: 0.02 }); }); });
  for (const s of [1, -1]) { const c = [s * 0.42 * q, 0.42 * q, 0.16 * q], b = s > 0 ? 'armL' : 'armR'; sub(m, 'porselen', 0.015, () => { m.ball(b, c, [0.1 * q, 0.012 * q, 0.1 * q], '#ffffff', { gl: 1, k: 0 }).torus(b, c, 0.095 * q, 0.008 * q, Gs, { gl: 1 }).cap(b, add(c, [0, 0.02 * q, 0]), add(c, [0, 0.09 * q, 0]), 0.036 * q, 0.056 * q, s > 0 ? '#2f6fc8' : '#c8323e', { gl: 1, k: 0.01 }).ball(b, add(c, [0, 0.1 * q, 0]), [0.052 * q, 0.012 * q, 0.052 * q], '#5a3018', { k: 0 }).torus(b, add(c, [0, 0.095 * q, 0]), 0.056 * q, 0.008 * q, Gs, { gl: 1 }).torus(b, add(c, [s * 0.062 * q, 0.055 * q, 0]), 0.026 * q, 0.008 * q, Gs, { gl: 1, rot: [90, 0, 0] }); }); }
  govde(m); yuz(m, h, { plan: 'float', ex: 0.42, ey: 0.1, es: 0.46, my: -0.32, mw: 0.42, lid: C1 }); biyik(m, h, '#3a2014', { y: -0.12, z: 1.0, k: 0.95 });
});
E('fanussah', 'Fanusşah', 'Kapalıçarşı Göğü', 'isik', 'buyucu', 'Bin renk camı vardır, her rengi başka bir masal anlatır. Altında duranların gölgesi bile renkli olur.', 'kristal asil #ff5ea8 #ffe04a', m => {
  const q = 1.45, y = 0.78 * q, h = { p: [0, y, 0.01], r: [0.23 * q, 0.22 * q, 0.22 * q], b: 'head' }, K = ['#e8453a', '#2f8fe0', '#ffc62e', '#8a4ad8', '#2fb86a', '#ff7a2e', '#22b8b8', '#e85aa8'];
  tek(m, { q, y0: 0.4, plan: 'float' });
  const cam = (b, p, r, faz) => { m.ball(b, p, [r, r * 0.96, r * 0.97], '#7a3ad0', { k: 0, em: 0.35, gl: 1 }); const pp = m.cur; void pp; m.tint((x, Y, z) => { const d = [x - p[0], Y - p[1], z - p[2]], L = Math.hypot(...d); if (L > r * 1.12) return null; const a = Math.atan2(d[0], d[2]), t = Math.asin(cl(d[1] / L, -1, 1)), i = Math.floor((a / T2 + 0.5) * 10 + (Math.floor((t + 1.6) * 3.4) % 2) * 0.5), j = Math.floor((t + 1.6) * 3.4), fa = (((a / T2 + 0.5) * 10 + (j % 2) * 0.5) % 1), ft = ((t + 1.6) * 3.4) % 1; if (fa < 0.1 || ft < 0.12) return [...hex('#f0c45a'), 1]; return [...hex(K[((i * 3 + j * 5 + faz) % 8 + 8) % 8]), 1, 0.45]; }); };
  sub(m, 'cam3', 0.022, () => cam('head', h.p, 0.235 * q, 0));
  sub(m, 'zirh', 0.018, () => { m.cap('head', [0, y + 0.2 * q, 0], [0, y + 0.27 * q, 0], 0.13 * q, 0.07 * q, Gs, { gl: 1, k: 0 }).torus('head', [0, y + 0.2 * q, 0], 0.135 * q, 0.018 * q, '#d89a2e', { gl: 1 }).cap('head', [0, y + 0.27 * q, 0], [0, y + 0.52 * q, 0], 0.018 * q, 0.014 * q, Gs, { gl: 1, k: 0 }).torus('head', [0, y + 0.55 * q, 0], 0.045 * q, 0.014 * q, Gs, { gl: 1, rot: [90, 0, 0] }).cap('head', [0, y - 0.2 * q, 0], [0, y - 0.27 * q, 0], 0.1 * q, 0.03 * q, Gs, { gl: 1, k: 0 }); });
  // iki katlı kollar ve küçük fanuslar
  for (let j = 0; j < 2; j++) { const n = j ? 6 : 8, R = (j ? 0.34 : 0.5) * q, Y = y + (j ? 0.4 : 0.25) * q; for (let i = 0; i < n; i++) { const a = (i / n) * T2 + (j ? 0 : 0.39), kb = 'skirt' + (Math.round(a / (PI / 2)) % 4), P1 = [S(a) * 0.05 * q, y + (j ? 0.42 : 0.3) * q, C(a) * 0.05 * q], P2 = [S(a) * R * 0.65, Y + 0.12 * q, C(a) * R * 0.65], P3 = [S(a) * R, Y + 0.05 * q, C(a) * R], c = add(P3, [0, -0.09 * q, 0]); for (const b of [0, 1, 2, 3]) if (j === 0 && i === 0) m.bone('skirt' + b, 'head', [S((b * PI) / 2) * 0.1 * q, y + 0.3 * q, C((b * PI) / 2) * 0.1 * q]); sub(m, 'zirh', 0.018, () => { m.chain(kb, [P1, P2, P3], [0.015 * q, 0.013 * q, 0.012 * q], Gs, { gl: 1, k: 0.004 }).cap(kb, add(c, [0, 0.045 * q, 0]), add(c, [0, 0.075 * q, 0]), 0.04 * q, 0.014 * q, Gs, { gl: 1, k: 0 }).ball(kb, add(c, [0, -0.062 * q, 0]), 0.014 * q, Gs, { gl: 1, k: 0 }); }); sub(m, 'cam3', 0.022, () => m.ball(kb, c, [0.056 * q, 0.06 * q, 0.056 * q], K[(i * 3 + j * 2) % 8], { em: 0.6, gl: 1, k: 0 })); } }
  sub(m, 'puskul', 0.015, () => { m.cap('hips', [0, y - 0.27 * q, 0], [0, y - 0.33 * q, 0], 0.03 * q, 0.035 * q, '#c83a6a', { k: 0 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * T2; m.cap('hips', [S(a) * 0.02 * q, y - 0.33 * q, C(a) * 0.02 * q], [S(a) * 0.07 * q, y - 0.56 * q, C(a) * 0.07 * q], 0.014 * q, 0.017 * q, i % 2 ? '#8a4ad8' : '#c83a6a', { k: 0.004 }); } });
  sub(m, 'hilalsiz', 0.014, () => { for (let i = 0; i < 16; i++) { const a = (i / 16) * T2; m.ball('head', [S(a) * 0.235 * q, y - 0.13 * q - Math.abs(S(a * 4)) * 0.035 * q, C(a) * 0.21 * q], 0.012 * q, '#ffffff', { gl: 1, em: 0.4, k: 0 }); } });
  govde(m); yuz(m, h, { plan: 'float', ex: 0.37, ey: 0.02, es: 0.44, my: -0.44, mw: 0.3, lid: '#7a3ad0' });
});
E('koshan', 'Köshan', 'Cihanı Titreten', 'simsek', 'guclu', 'Vurduğunda yedi dağ ötede kazanlar titrer. Savaş için değil, bayram sabahını haber vermek için dövülür.', 'simsek magrur #ffb01e kas=.6', m => {
  const q = 1.6, D = '#c8803a', D2 = '#8a4a22', h = { p: [0, 0.4 * q, 0.02 * q], r: [0.35 * q, 0.31 * q, 0.35 * q], b: 'head' };
  tek(m, { q, y0: 0.2, ayak: '#5a2f1a', bacak: D2, kol: '#a8323e', kyap: 1, kc2: Gs, ky: 0.42, kx: 0.33, kL: 0.22, lx: 0.17, lr: 0.085, ar: 0.06 });
  // koca bakır kazan
  torna(m, 'head', [[0.13 * q, 0.13 * q], [0.27 * q, 0.2 * q], [0.355 * q, 0.34 * q], [0.38 * q, 0.5 * q], [0.385 * q, 0.6 * q]], [D2, D, D, D, D], { k: 0.04, gl: 1 }); m.box('head', [0, 1.13 * q, 0], [0.6 * q, 0.5 * q, 0.6 * q], 0.01, D, { neg: 1, k: 0.01 });
  m.tint((x, Y, z) => { const a = Math.atan2(x, z); if (Math.abs(a) < 0.8) return null; const t = S(a * 7) + S((Y / q) * 30) * 0.9; return t > 1.35 ? [...hex(Gs), 1] : null; });
  sub(m, 'zirh', 0.02, () => { m.torus('head', [0, 0.6 * q, 0], 0.385 * q, 0.034 * q, Gs, { gl: 1 }).torus('head', [0, 0.22 * q, 0], 0.29 * q, 0.016 * q, Gs, { gl: 1 }); });
  sub(m, 'deri', 0.022, () => m.ball('head', [0, 0.61 * q, 0], [0.37 * q, 0.045 * q, 0.37 * q], '#fff0d0', { k: 0 }));
  sub(m, 'ip', 0.015, () => { const n = 14; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * T2, b = ((i + 1) / n) * T2, c = ((i) / n) * T2; if (C(a) > 0.72) continue; for (const e of [b, c]) m.cap('head', [S(a) * 0.4 * q, 0.58 * q, C(a) * 0.4 * q], [S(e) * 0.315 * q, 0.25 * q, C(e) * 0.315 * q], 0.011 * q, 0.011 * q, '#f4e4c0', { k: 0 }); } });
  // yıldırım boynuzlar, mehter külahı yerine sancaklar
  yildirim(m, 'head', [0.3 * q, 0.62 * q, -0.08 * q], [0.75, 1, 0], 0.42 * q, 0.036 * q, '#ffe14a'); yildirim(m, 'head', [-0.3 * q, 0.62 * q, -0.08 * q], [-0.75, 1, 0], 0.42 * q, 0.036 * q, '#ffe14a');
  mir((s, n) => { void n; sub(m, 'odun', 0.016, () => m.cap('head', [s * 0.16 * q, 0.55 * q, -0.33 * q], [s * 0.2 * q, 1.12 * q, -0.38 * q], 0.014 * q, 0.012 * q, '#7a5230', { k: 0 }).ball('head', [s * 0.2 * q, 1.14 * q, -0.38 * q], 0.03 * q, Gs, { gl: 1, k: 0 })); tul(m, 'head', [s * 0.198 * q, 1.0 * q, -0.38 * q], [s, 0.05, -0.3], 0.3 * q, 0.13 * q, s > 0 ? '#c8323e' : '#2f7f5a', Gs, { y: [0, 1, 0], w0: 0.95, dal: 0.12, part: 'sancak' }); });
  tavus(m, 'head', [0, 0.62 * q, -0.24 * q], 0.36 * q, '#c8323e', Gs, { n: 5, ac: 0.7, tas: '#ffffff' });
  // tokmaklar
  mir((s, n) => { const e = [s * 0.5 * q, 0.34 * q, 0.16 * q]; sub(m, 'odun', 0.017, () => { m.cap('arm' + n + '2', add(e, [0, -0.06 * q, 0]), add(e, [s * -0.03 * q, 0.36 * q, 0.06 * q]), 0.019 * q, 0.017 * q, '#7a5230', { k: 0 }).ball('arm' + n + '2', add(e, [s * -0.035 * q, 0.42 * q, 0.065 * q]), 0.075 * q, '#fff4dc', { k: 0 }).torus('arm' + n + '2', add(e, [s * -0.032 * q, 0.355 * q, 0.06 * q]), 0.03 * q, 0.013 * q, Gs, { gl: 1 }); }); });
  biyik(m, h, '#2a1a14', { y: -0.18, z: 1.02, k: 0.62 });
  govde(m); yuz(m, h, { plan: 'biped', ex: 0.36, ey: 0.16, es: 0.3, my: -0.36, mw: 0.34, lid: D, cheek: 0 });
});
E('amforhan', 'Amforhan', 'Bin Yıllık Kiler', 'tas', 'can', 'İçinde Hititlerden kalma nohut vardır, hâlâ pişer. Kırık çömleği bir bakışta tamamlar, çatlağa altın sürer.', 'tas uykulu #ffb84a k=0', m => {
  const q = 1.6, T1 = '#b85f36', T3 = '#8a3f22', h = { p: [0, 0.6 * q, 0.03 * q], r: [0.3 * q, 0.24 * q, 0.29 * q], b: 'head' };
  tek(m, { q, y0: 0.2, ayak: T3, bacak: T1, kol: T1, kyap: 1, kc2: '#e8c48a', ky: 0.5, kx: 0.31, kL: 0.25, lx: 0.14, lr: 0.085, ar: 0.055 });
  torna(m, 'head', [[0.14 * q, 0.13 * q], [0.24 * q, 0.22 * q], [0.33 * q, 0.42 * q], [0.335 * q, 0.6 * q], [0.27 * q, 0.76 * q], [0.15 * q, 0.86 * q], [0.14 * q, 0.95 * q], [0.2 * q, 1.0 * q]], [T3, T1, T1, T1, T1, T1, T1, T3], { k: 0.03, gl: 0.3 }); m.box('head', [0, 1.51 * q, 0], [0.6 * q, 0.5 * q, 0.6 * q], 0.01, T3, { neg: 1, k: 0.01 });
  m.tint((x, Y, z) => { const t = Y / q, a = Math.atan2(x, z); if (t > 0.735 && t < 0.8) return [...hex(((a / T2) * 22 + 22) % 1 < 0.5 ? '#2a1c1a' : '#f0d8a8'), 1]; if (t > 0.3 && t < 0.4) { const u = (((a / T2) * 14 + 14) % 1), w = (t - 0.3) / 0.1; return [...hex(Math.abs(u - 0.5) * 2 < w ? '#2a1c1a' : '#f0d8a8'), 1]; } if (Math.abs(t - 0.42) < 0.008 || Math.abs(t - 0.28) < 0.008 || Math.abs(t - 0.72) < 0.008 || Math.abs(t - 0.815) < 0.008) return [...hex('#2a1c1a'), 1]; return null; });
  // altınla onarılmış çatlaklar
  sub(m, 'zirh', 0.013, () => { m.chain('head', [[0.2 * q, 0.78 * q, 0.17 * q], [0.245 * q, 0.7 * q, 0.18 * q], [0.24 * q, 0.62 * q, 0.235 * q], [0.29 * q, 0.55 * q, 0.175 * q], [0.27 * q, 0.47 * q, 0.2 * q]], [0.006, 0.01, 0.009, 0.01, 0.004].map(x => x * q), Gs, { gl: 1, k: 0.002 }).chain('head', [[0.24 * q, 0.62 * q, 0.235 * q], [0.18 * q, 0.56 * q, 0.285 * q], [0.19 * q, 0.5 * q, 0.28 * q]], [0.008 * q, 0.007 * q, 0.003], Gs, { gl: 1, k: 0.002 }); m.torus('head', [0, 0.99 * q, 0], 0.195 * q, 0.02 * q, Gs, { gl: 1 }); });
  sub(m, 'kulp', 0.02, () => mir(s => m.chain('head', [[s * 0.14 * q, 0.93 * q, -0.02], [s * 0.3 * q, 0.98 * q, -0.03 * q], [s * 0.36 * q, 0.86 * q, -0.04 * q], [s * 0.29 * q, 0.7 * q, -0.03 * q]], [0.034 * q, 0.036 * q, 0.034 * q, 0.034 * q], T3, { k: 0.02 })));
  // omuzda küçük çömlekler, asma dalı, başakla dolu ağız
  for (const [x, z, s, c] of [[0.27, -0.14, 1, '#d8a05a'], [-0.27, -0.14, 1.05, '#8a4a5a'], [0.0, -0.3, 1.15, '#5a8a7a']]) { const p = [x * q, 0.76 * q, z * q]; sub(m, 'comlek', 0.018, () => m.ball('head', add(p, [0, 0.05 * s * q, 0]), [0.085 * s * q, 0.085 * s * q, 0.085 * s * q], c, { k: 0, gl: 0.6 }).cap('head', add(p, [0, 0.11 * s * q, 0]), add(p, [0, 0.17 * s * q, 0]), 0.04 * s * q, 0.055 * s * q, c, { k: 0.02, gl: 0.6 }).torus('head', add(p, [0, 0.06 * s * q, 0]), 0.086 * s * q, 0.01 * q, '#fff0d0', {})); }
  sub(m, 'basak', 0.016, () => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.03 + (i / 9) * 0.1, p = [S(a) * r * q, 0.98 * q, C(a) * r * q], e = [S(a) * r * 2.4 * q, (1.28 - r * 0.8) * q, C(a) * r * 2.4 * q]; m.cap('head', p, e, 0.007 * q, 0.006 * q, '#c8a04a', { k: 0 }); for (let j = 0; j < 4; j++) m.ball('head', add(lerp(p, e, 0.78 + j * 0.09), [(j % 2 ? 1 : -1) * 0.01 * q, 0, 0]), [0.017 * q, 0.024 * q, 0.017 * q], '#f0c45a', { k: 0.004 }); } });
  sakal(m, h, '#fff4e4', { n: 9, L: 1.35, c2: '#f0d8b8' }); biyik(m, h, '#fff4e4', { y: -0.24, z: 1.0, k: 0.72 });
  govde(m); yuz(m, h, { plan: 'biped', ex: 0.36, ey: 0.14, es: 0.34, my: -0.36, mw: 0.3, lid: T1 });
});
E('zamandar', 'Zamandar', 'Kumu ve Çarkı Bilen', 'tas', 'dayanikli', 'Kum saatini çevirmeyi unutursa bir köy bir saat daha uyur. Geç kalanlara kızmaz, zamanı biraz bekletir.', 'saat dik #f0b43a', m => {
  const q = 1.6, T1 = '#e8d8b4', T3 = '#b89a6a', K = '#1f7f6a', k = G.dev(m, { q, y: 0.36, bh: 0.44, r: 0.22, hr: 0.195, c: T1, b: '#fff4d8', leg: T3, foot: '#8a7048', hand: T3, ar: 0.07, al: 0.4, lr: 0.085, lw: 0.13, boyun: 0.95 });
  // gövdede kum saati penceresi
  sub(m, 'zirh', 0.018, () => { for (const Y of [0.36, 0.08]) m.cap('chest', [0, k.y + (Y - 0.015) * q, 0.15 * q], [0, k.y + (Y + 0.015) * q, 0.15 * q], 0.125 * q, 0.125 * q, Gs, { gl: 1, k: 0 }); for (const s of [-1, 1]) m.cap('chest', [s * 0.105 * q, k.y + 0.08 * q, 0.2 * q], [s * 0.105 * q, k.y + 0.36 * q, 0.2 * q], 0.013 * q, 0.013 * q, Gs, { gl: 1, k: 0 }); });
  sub(m, 'cam', 0.018, () => m.cap('chest', [0, k.y + 0.33 * q, 0.17 * q], [0, k.y + 0.225 * q, 0.17 * q], 0.09 * q, 0.02 * q, '#ffe9a8', { em: 0.35, gl: 1, k: 0 }).cap('chest', [0, k.y + 0.215 * q, 0.17 * q], [0, k.y + 0.11 * q, 0.17 * q], 0.02 * q, 0.09 * q, '#ffc84a', { em: 0.45, gl: 1, k: 0 }));
  const cark = (b, p, d, R, c, n = 10) => sub(m, 'zirh', 0.018, () => { const rot = d === 'x' ? [0, 0, 90] : [90, 0, 0]; m.torus(b, p, R * 0.78, R * 0.2, c, { gl: 0.9, rot }).ball(b, p, d === 'x' ? [R * 0.2, R * 0.28, R * 0.28] : [R * 0.28, R * 0.28, R * 0.2], c, { gl: 0.9, k: 0 }); for (let i = 0; i < n; i++) { const a = (i / n) * T2, u = d === 'x' ? [0, C(a), S(a)] : [S(a), C(a), 0]; m.cap(b, add(p, mul(u, R * 0.88)), add(p, mul(u, R * 1.16)), R * 0.13, R * 0.1, c, { gl: 0.9, k: 0.003 }); if (i % 2) m.cap(b, p, add(p, mul(u, R * 0.75)), R * 0.09, R * 0.09, c, { gl: 0.9, k: 0.003 }); } });
  mir((s, n) => { cark('arm' + n, [s * 0.27 * q, k.y + 0.36 * q, 0], 'x', 0.13 * q, s > 0 ? Gs : '#c8803a', 11); });
  cark('chest', [0.12 * q, k.y + 0.3 * q, -0.25 * q], 'z', 0.2 * q, '#c8803a', 13); cark('chest', [-0.15 * q, k.y + 0.14 * q, -0.24 * q], 'z', 0.15 * q, Gs, 10);
  // saat kulesi başlık: kurşun kubbe, dört yüz
  const p = P(k.h, 0, 0.78, -0.03);
  sub(m, 'siva', 0.02, () => m.box('head', add(p, [0, 0.1 * q, 0]), [0.135 * q, 0.11 * q, 0.135 * q], 0.02, '#fff0cc', { k: 0 })); sub(m, 'zirh', 0.017, () => { m.torus('head', p, 0.175 * q, 0.022 * q, Gs, { gl: 1 }).ball('head', add(p, [0, 0.13 * q, 0.13 * q]), [0.085 * q, 0.085 * q, 0.02 * q], '#ffffff', { k: 0 }).torus('head', add(p, [0, 0.13 * q, 0.14 * q]), 0.088 * q, 0.014 * q, Gs, { gl: 1, rot: [90, 0, 0] }).cap('head', add(p, [0, 0.13 * q, 0.155 * q]), add(p, [0, 0.185 * q, 0.155 * q]), 0.007 * q, 0.005 * q, '#241a28', { k: 0 }).cap('head', add(p, [0, 0.13 * q, 0.155 * q]), add(p, [0.036 * q, 0.115 * q, 0.155 * q]), 0.008 * q, 0.006 * q, '#241a28', { k: 0 }); });
  sub(m, 'kubbe', 0.02, () => { m.ball('head', add(p, [0, 0.23 * q, 0]), [0.165 * q, 0.13 * q, 0.165 * q], K, { gl: 0.6, k: 0 }).cap('head', add(p, [0, 0.33 * q, 0]), add(p, [0, 0.46 * q, 0]), 0.03 * q, 0.006 * q, Gs, { gl: 1, k: 0.02 }).ball('head', add(p, [0, 0.38 * q, 0]), 0.03 * q, Gs, { gl: 1, k: 0 }); });
  asa(m, 'armR2', [k.el(-1)[0] - 0.01, 0, k.el(-1)[2] + 0.05 * q], 0.92 * q, '#8a5a34', t => { sub(m, 'cam', 0.018, () => m.cap('armR2', add(t, [0, 0.13 * q, 0]), add(t, [0, 0.07 * q, 0]), 0.042 * q, 0.01 * q, '#ffe9a8', { em: 0.6, k: 0 }).cap('armR2', add(t, [0, 0.065 * q, 0]), add(t, [0, 0.0, 0]), 0.01 * q, 0.042 * q, '#ffc84a', { em: 0.6, k: 0 })); for (const Y of [-0.03, 0.165]) m.cap('armR2', add(t, [0, (Y - 0.008) * q, 0]), add(t, [0, (Y + 0.008) * q, 0]), 0.055 * q, 0.055 * q, Gs, { gl: 1, k: 0 }); }, { r: 0.017 * q });
  sakal(m, k.h, '#ffffff', { n: 7, L: 1.05, c2: '#e8e0d0' });
  govde(m); yuz(m, k.h, { plan: 'biped', ex: 0.42, ey: 0.06, es: 0.5, my: -0.4, mw: 0.3, lid: T1 });
});
E('akidehan', 'Akidehan', 'Bayram Sofrası', 'isik', 'can', 'Bayram sabahı ilk o uyanır, cebinde her çocuğa bir şeker bulunur. Şekeri bitince kendinden koparır, ertesi gün yine tamam olur.', 'pay neseli #e2356a sc=#fff4fa', m => {
  const q = 1.6, P1 = '#ff8fc0', P2 = '#ffd0e6', h = { p: [0, 0.6 * q, 0.02 * q], r: [0.24 * q, 0.21 * q, 0.2 * q], b: 'head' };
  tek(m, { q, y0: 0.2, ayak: '#c84a8a', bacak: P1, kol: P1, ky: 0.42, kx: 0.25, kL: 0.24, lx: 0.12, lr: 0.075 });
  // üç kat lokum
  sub(m, 'lokum', 0.026, () => { m.box('head', [0, 0.32 * q, 0], [0.29 * q, 0.16 * q, 0.25 * q], 0.07 * q, '#ff7ab0', { k: 0, gl: 0.7 }).box('head', [0, 0.6 * q, 0], [0.24 * q, 0.15 * q, 0.21 * q], 0.065 * q, P1, { k: 0, gl: 0.7 }).box('head', [0, 0.84 * q, -0.01], [0.17 * q, 0.1 * q, 0.155 * q], 0.05 * q, P2, { k: 0, gl: 0.7 }); });
  benek(m, '#ffffff', { p: [0, 0.35 * q, 0], r: [0.32 * q, 0.2 * q, 0.28 * q], n: 34, k: 0.022 * q, y0: -0.7 }); m.tint((x, Y, z) => (S(x * 70) * S(Y * 70 + 1) * S(z * 70 + 2) > 0.55 ? [1, 1, 1, 0.85] : null), 'lokum');
  const kagit = (Y, R, c) => sub(m, 'kagit', 0.018, () => { const n = 16; for (let i = 0; i < n; i++) { const a = (i / n) * T2, sx = 1.12, d = [S(a) * sx, -0.18, C(a)]; petal(m, 'head', [S(a) * R * sx * 0.95, Y, C(a) * R * 0.92], d, 0.085 * q, 0.1 * q, 0.3, i % 2 ? c : '#ffffff', { k: 0.004 }); } });
  kagit(0.475 * q, 0.255 * q, Gs); kagit(0.745 * q, 0.2 * q, '#8a5ad8');
  // akide şekerleri: çizgili çubuklar ve taç
  sub(m, 'seker', 0.016, () => { const cs = ['#e8453a', '#2fb86a', '#ffc62e', '#2f8fe0', '#8a4ad8', '#ff7a2e']; for (let i = 0; i < 6; i++) { const a = (i / 6) * T2 + 0.5, p = [S(a) * 0.1 * q, 0.93 * q, C(a) * 0.09 * q]; m.cap('head', p, add(p, [S(a) * 0.05 * q, 0.13 * q, C(a) * 0.05 * q]), 0.012 * q, 0.01 * q, '#ffffff', { k: 0 }).ball('head', add(p, [S(a) * 0.06 * q, 0.165 * q, C(a) * 0.06 * q]), 0.046 * q, cs[i], { gl: 1, em: 0.15, k: 0 }); } m.ball('head', [0, 1.02 * q, 0], [0.1 * q, 0.11 * q, 0.1 * q], '#ffffff', { k: 0 }).ball('head', [0, 1.14 * q, 0], 0.05 * q, '#e8453a', { gl: 1, k: 0 }); });
  m.tint((x, Y, z) => (Y > 0.93 * q && Y < 1.1 * q && Math.hypot(x, z) < 0.115 * q ? [...hex(S(Math.atan2(x, z) * 5 + (Y / q) * 44) > 0 ? '#ff5e9a' : '#ffffff'), 1] : null), 'seker');
  mir((s, n) => { sub(m, 'seker', 0.016, () => { const e = [s * 0.4 * q, 0.25 * q, 0.09 * q]; m.ball('arm' + n + '2', add(e, [s * 0.02 * q, 0, 0.06 * q]), [0.075 * q, 0.055 * q, 0.055 * q], s > 0 ? '#ffc62e' : '#2fb8d8', { gl: 1, k: 0 }); for (const d of [1, -1]) petal(m, 'arm' + n + '2', add(e, [(s * 0.02 + d * 0.065) * q, 0, 0.06 * q]), [d, 0.1, 0], 0.08 * q, 0.1 * q, 0.3, s > 0 ? '#ffe48a' : '#a8ecff', { k: 0.003 }); }); });
  pelerin(m, { y1: 0.7 * q, y0: 0.07 * q, R1: 0.24 * q, R0: 0.44 * q, c: '#7a3ac0', c2: '#5a2a9a', tr: Gs, ac: 1.0, b1: 'head', b2: 'hips', desen: (u, w) => (Math.abs(S(u * 22)) > 0.92 && Math.abs(S(w * 15)) > 0.85 ? '#ffd0e6' : null) });
  isilti(m, 'chest', [[[0.42 * q, 0.86 * q, 0.1 * q], 0.026 * q], [[-0.44 * q, 0.78 * q, 0.1 * q], 0.03 * q], [[0.36 * q, 1.12 * q, 0], 0.024 * q]], '#fff0f8', { yildiz: 1 });
  govde(m); yuz(m, h, { plan: 'biped', ex: 0.42, ey: 0.08, es: 0.46, my: -0.34, mw: 0.46, lid: P1, cheek: 1 });
});
E('nurhuma', 'Nurhüma', 'Şafak Kubbesi', 'yel isik', 'can', 'Işığı kandil gibi değil, sabah gibi yayılır. Gölgesi kimin üstüne düşse o gün hayırlı bir haber alır, derler.', 'isilti asil #f0a82e #fff0b8 b=.95', m => {
  const q = 1.25, A = '#fff8ea', k = kus(m, { st: 1, q, c: A, b: '#ffffff', a: Gs, kc: '#fff0cc', ku: '#ffc84a', km: '#ffe9a0', kan: 'acik', kL: 0.9, bac: 0.85, boyun: 1.0 });
  gaga(m, k.h, 'kisa', '#ffb84a', { k: 1.0 });
  hale(m, 'neck2', [0, k.h.p[1] + 0.02 * q, -0.08 * q], 0.27 * q, '#ffd15c', { n: 20, L: 0.13 * q, ic: '#fff4c0', c2: '#ffb52e', tas: '#ffffff' });
  tepe(m, k.h, '#ffe9a0', { sira: 1, n: 4, L: 1.0, w: 0.2, c2: '#ffb52e', em: 0.3 });
  tavus(m, 'hips', add(k.kuy, [0, 0.02, 0.05]), 0.72 * q, '#fff4d8', '#ffc84a', { n: 9, sira: 2, goz: '#ff9a5a', tas: '#ffffff', ac: 1.25, em: 0.15 });
  mir((s, n) => { void n; tul(m, 'hips', add(k.kuy, [s * 0.05 * q, 0, 0]), [s * 0.3, -0.25, -1], 0.75 * q, 0.12 * q, '#fff4d8', '#ffc84a', { y: [1, 0, 0], isin: 3, em: 0.3, dal: 0.16, faz: s }); });
  yele(m, 'neck', k.bo.p, 0.11 * q, 0.14 * q, '#ffffff', '#ffe9b0', { n: 12, sira: 2, eg: 24, w: 0.085 * q });
  kolye(m, 'chest', add(k.bo.p, [0, -0.07 * q, 0.02]), 0.135 * q, Gs, '#ff8a5a', { eg: 26 });
  isilti(m, 'chest', [[[0.36 * q, k.Y + 0.62 * q, 0], 0.028 * q], [[-0.4 * q, k.Y + 0.56 * q, 0.1], 0.03 * q], [[0.42 * q, k.Y - 0.08 * q, 0.1], 0.024 * q]], '#fff4c8', { yildiz: 1 });
  govde(m); yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.56, ey: 0.12, lid: A });
});
E('ulakhan', 'Ulakhan', 'Dört Ufkun Habercisi', 'yel', 'hizli', 'Dört yöne aynı anda dört mektup yetiştirir. Sevinçli haberi koşarak, üzgün haberi yanında oturarak verir.', 'serce kararli #ff8a2e h=#f4f8ff', m => {
  const q = 1.2, A = '#8fa8c8', B = '#eaf2fa', N = '#3f7f8a', k = kus(m, { st: 1, q, c: A, b: B, a: '#e85a5a', nc: N, hc: '#7f98ba', kc: '#7f98ba', ku: '#2f3a5a', km: '#ffffff', kan: 'acik', kL: 0.9, bac: 0.85, boyun: 0.95 });
  m.paint('ball', [k.bo.p, [0.15 * q, 0.07 * q, 0.15 * q]], '#a85ab0', { soft: 0.03 });
  gaga(m, k.h, 'kisa', '#4a4458', { k: 1.0 }); m.ball('head', P(k.h, 0, 0.02, 1.0), 0.022 * q, '#ffffff', { k: 0.004 });
  // pilot başlığı ve gözlük
  sub(m, 'deri', 0.017, () => { const R = Rr(k.h); m.ball('head', add(k.h.p, [0, 0.12 * R, -0.12 * R]), [R * 1.04, R * 0.98, R * 1.0], '#8a5230', { k: 0 }).ball('head', add(k.h.p, [0, -0.35 * R, 0.62 * R]), [R * 1.0, R * 0.86, R * 0.74], '#7f98ba', { k: 0.02 }); mir(s => m.torus('head', P(k.h, s * 0.4, 0.86, 0.42), 0.34 * R, 0.09 * R, Gs, { gl: 1, rot: [38, 0, 0] }).ball('head', P(k.h, s * 0.4, 0.86, 0.42), [0.3 * R, 0.2 * R, 0.24 * R], '#7fe0ff', { gl: 1, em: 0.3, k: 0 })); });
  // rüzgâr gülü
  sub(m, 'zirh', 0.016, () => { const c = [0, k.Y + 0.42 * q, -0.22 * q]; m.torus('chest', c, 0.25 * q, 0.014 * q, Gs, { gl: 1, rot: [90, 0, 0] }); for (let i = 0; i < 8; i++) { const a = (i / 8) * T2; spike(m, 'chest', add(c, [S(a) * 0.05 * q, C(a) * 0.05 * q, 0]), [S(a), C(a), 0], (i % 2 ? 0.24 : 0.42) * q, 0.036 * q, i % 2 ? '#e8f0f8' : i ? Gs : '#e2453a', { gl: 1, k: 0.004 }); } });
  sub(m, 'heybe', 0.017, () => { for (const s of [1, -1]) m.torus('chest', [0, k.Y + 0.05 * q, 0.04 * q], 0.2 * q, 0.017 * q, '#8a5230', { rot: [90, 0, s * 40] }); mir(s => { const p = [s * 0.2 * q, k.Y - 0.04 * q, 0.0]; m.box('hips', p, [0.036 * q, 0.065 * q, 0.085 * q], 0.018, '#a8683c', { k: 0 }).box('hips', add(p, [s * 0.012 * q, 0.034 * q, 0]), [0.032 * q, 0.036 * q, 0.09 * q], 0.014, '#7a4a28', { k: 0 }).ball('hips', add(p, [s * 0.046 * q, 0, 0]), 0.014 * q, Gs, { gl: 1, k: 0 }); }); });
  sub(m, 'sayfa', 0.015, () => { for (const [x, r, c] of [[-0.09, -16, '#e2453a'], [-0.03, -5, '#2f8fe0'], [0.03, 5, '#2fb86a'], [0.09, 16, '#ffc62e']]) { const a = [x * q, k.Y + 0.1 * q, -0.2 * q], b = [x * 1.9 * q, k.Y + 0.34 * q, -0.26 * q]; void r; m.cap('hips', a, b, 0.026 * q, 0.026 * q, '#fff4dc', { k: 0 }).cap('hips', lerp(a, b, 0.94), b, 0.03 * q, 0.03 * q, c, { k: 0 }).torus('hips', lerp(a, b, 0.55), 0.028 * q, 0.009 * q, c, { rot: [14, 0, x * -90] }); } });
  atki(m, 'neck', add(k.bo.p, [0, 0.02 * q, 0]), 0.105 * q, '#e2453a'); tul(m, 'neck', add(k.bo.p, [0, 0.01, -0.08 * q]), [-0.35, 0.18, -1], 0.42 * q, 0.1 * q, '#e2453a', '#ffb0a0', { y: [1, 0, 0], w0: 0.8, dal: 0.22, siv: 0.2 });
  kuyruk(m, 'yelpaze', k.kuy, 1.05 * q, '#2f3a5a', '#ffffff', { n: 7, ac: 1.5 });
  govde(m); yuz(m, k.h, { plan: 'bird', mouth: false, ex: 0.56, ey: 0.08, lid: '#7f98ba' });
});
