// Ottomonun altı özelliği, huyu (doğuştan mizaç) ve marifeti (küçük bir özel yetenek)
/** dizilerdeki sıra: cv (cevher) ve em (emek) hep bu sırayla durur */
export const OZ = ['can', 'guc', 'yet', 'sav', 'dir', 'hiz'];
export const OZN = {
  can: { n: 'Can', ic: 'can', c: '#e2574c', d: 'Ne kadar darbeye dayanır.' },
  guc: { n: 'Güç', ic: 'fiz', c: '#e07a2f', d: 'Fiziksel hareketlerin hasarı.' },
  yet: { n: 'Yetenek', ic: 'yet', c: '#5b6fe0', d: 'Yetenek hareketlerinin hasarı.' },
  sav: { n: 'Savunma', ic: 'kalkan', c: '#b8862f', d: 'Fiziksel darbeye karşı korur.' },
  dir: { n: 'Direnç', ic: 'direnc', c: '#8a5fc8', d: 'Yetenek darbesine karşı korur.' },
  hiz: { n: 'Hız', ic: 'hiz', c: '#2f9f8f', d: 'Hızlı olan önce vurur.' },
};
/** savaşta kademe adları; ikisi birden değişince tek yazı çıkar */
export const BN = { guc: 'Güç', yet: 'Yetenek', sav: 'Savunma', dir: 'Direnç', hiz: 'Hız', 'guc+yet': 'Güç/Yetenek', 'sav+dir': 'Savunma/Direnç' };
export const TUR = { f: { n: 'Fiziksel', ic: 'fiz', c: '#e07a2f' }, y: { n: 'Yetenek', ic: 'yet', c: '#5b6fe0' } };
/** cevher 0-30: doğuştan gelir. emek 0-100: savaştıkça ve macunla kazanılır, hepsi birlikte en çok 240 */
export const CV_MAX = 30,
  EM_MAX = 100,
  EM_TOP = 240;
export const cvK = v => 0.91 + v * 0.006,
  emK = v => 1 + v * 0.0016;
/** huylar: a artan, e eksilen özellik (%10). Beşi dengelidir */
export const HUY = {
  cesur: { n: 'Cesur', a: 'guc', e: 'yet' },
  atesli: { n: 'Ateşli', a: 'guc', e: 'sav' },
  haylaz: { n: 'Haylaz', a: 'guc', e: 'dir' },
  agirbasli: { n: 'Ağırbaşlı', a: 'guc', e: 'hiz' },
  hayalci: { n: 'Hayalci', a: 'yet', e: 'guc' },
  dalgin: { n: 'Dalgın', a: 'yet', e: 'sav' },
  delidolu: { n: 'Delidolu', a: 'yet', e: 'dir' },
  bilge: { n: 'Bilge', a: 'yet', e: 'hiz' },
  temkinli: { n: 'Temkinli', a: 'sav', e: 'guc' },
  inatci: { n: 'İnatçı', a: 'sav', e: 'yet' },
  dikbasli: { n: 'Dik başlı', a: 'sav', e: 'dir' },
  oturakli: { n: 'Oturaklı', a: 'sav', e: 'hiz' },
  yumusak: { n: 'Yumuşak başlı', a: 'dir', e: 'guc' },
  sabirli: { n: 'Sabırlı', a: 'dir', e: 'yet' },
  nazli: { n: 'Nazlı', a: 'dir', e: 'sav' },
  vakur: { n: 'Vakur', a: 'dir', e: 'hiz' },
  cekingen: { n: 'Çekingen', a: 'hiz', e: 'guc' },
  kipir: { n: 'Kıpır kıpır', a: 'hiz', e: 'yet' },
  aceleci: { n: 'Aceleci', a: 'hiz', e: 'sav' },
  sensakrak: { n: 'Şen şakrak', a: 'hiz', e: 'dir' },
  uysal: { n: 'Uysal' },
  dengeli: { n: 'Dengeli' },
  sakin: { n: 'Sakin' },
  kanaatkar: { n: 'Kanaatkâr' },
  mutevazi: { n: 'Mütevazı' },
};
/** altı cevherin toplamına göre derece (ortalama 78) */
const CVAD = [
  [165, 'Kusursuz', '#d8482f'],
  [140, 'Eşsiz', '#c2388f'],
  [118, 'Nadide', '#7d4fd0'],
  [95, 'Parlak', '#2f7fc8'],
  [70, 'Sıradan', '#5f8f4a'],
  [0, 'Ham', '#8d7a62'],
];
export const cevherAd = t => {
  const [, n, c] = CVAD.find(x => t >= x[0]);
  return { n, c };
};
export const huyYaz = k => (HUY[k]?.a ? `+%10 ${OZN[HUY[k].a].n}, −%10 ${OZN[HUY[k].e].n}` : 'Hiçbir özelliği öne çıkmaz');
/** marifetler. v: verdiği hasar çarpanı (c kendisi, d rakip, t hareketin türü, h can oranı) · g: gelen hasar çarpanı */
export const MARIFET = {
  sicak: { n: 'Sıcakkanlı', d: 'Uyum %30 hızlı dolar.' },
  kismetli: { n: 'Kısmetli', d: 'Can alıcı vuruş ihtimali %8 fazladır.' },
  merakli: { n: 'Meraklı', d: 'Savaştan %15 fazla deneyim kazanır.' },
  obur: { n: 'Obur', d: 'Yiyecekler ona %30 fazla can verir.' },
  caliskan: { n: 'Çalışkan', d: 'Savaştan yarı yarıya fazla emek kazanır.' },
  sogukkanli: { n: 'Soğukkanlı', d: 'Durum etkileri onda bir tur kısa sürer.' },
  pehlivan: { n: 'Pehlivan', d: 'Fiziksel hareketleri %8 güçlüdür.', v: (c, d, t) => (t === 'f' ? 1.08 : 1) },
  tilsimli: { n: 'Tılsımlı', d: 'Yetenek hareketleri %8 güçlüdür.', v: (c, d, t) => (t === 'y' ? 1.08 : 1) },
  dayanikli: { n: 'Dayanıklı', d: 'Fiziksel hareketlerden %9 az hasar alır.', g: (d, t) => (t === 'f' ? 0.91 : 1) },
  duru: { n: 'Duru gönüllü', d: 'Yetenek hareketlerinden %9 az hasar alır.', g: (d, t) => (t === 'y' ? 0.91 : 1) },
  yilmaz: { n: 'Yılmaz', d: 'Canı üçte birin altına inince %20 güçlü vurur.', v: (c, d, t, h) => (h(c) < 0.34 ? 1.2 : 1) },
  atilgan: { n: 'Atılgan', d: 'Canı tam dolu rakibe %18 güçlü vurur.', v: (c, d, t, h) => (h(d) >= 1 ? 1.18 : 1) },
  avci: { n: 'Avcı', d: 'Durum etkisindeki rakibe %15 güçlü vurur.', v: (c, d) => (d.st ? 1.15 : 1) },
  tedbirli: { n: 'Tedbirli', d: 'Canı tam doluyken gelen darbeyi dörtte bir hafifletir.', g: (d, t, h) => (h(d) >= 1 ? 0.75 : 1) },
};
/** türün yaradılışı: 'f' fiziksel, 'y' yetenek, 'k' ikisi de. Aynı soydan gelenler aynıdır */
const EG = { koz: 0.52, su: 0.42, yaprak: 0.56, tas: 0.74, yel: 0.52, simsek: 0.36, buz: 0.45, golge: 0.45, isik: 0.3, hayalet: 0.38 },
  SD = { koz: 0.15, su: -0.1, yaprak: 0.1, tas: 0.6, yel: -0.1, simsek: -0.1, buz: -0.2, golge: -0.25, isik: -0.45, hayalet: -0.3 };
/** elle verilenler: başlangıç dostları ve efsaneler */
export const EGELLE = {
  kozkuzu: 'f',
  suvan: 'y',
  findicik: 'f',
  sahmeran: 'y',
  tulpar: 'f',
  tepegoz: 'f',
  karabasan: 'y',
  anka: 'y',
  vangol: 'f',
  cemreyel: 'f',
  cemresu: 'y',
  cemretoprak: 'k',
  nemrutan: 'f',
  huthut: 'y',
  imbathan: 'f',
  yedibas: 'k',
  zumrutay: 'y',
  unutus: 'y',
  vefakus: 'k',
};
const ozut = (s, k) => {
  let n = 2166136261 ^ k;
  for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619);
  n = Math.imul(n ^ (n >>> 15), 2246822507);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
};
/** kok: soyun ilk türü. b: [can, güç, savunma, hız] → altı özellik */
export function yaradilis(kok, el, b) {
  const ort = T => el.reduce((a, e) => a + T[e], 0) / el.length,
    r = ozut(kok, 1),
    eg = EGELLE[kok] || (ozut(kok, 2) < 0.14 ? 'k' : r < ort(EG) ? 'f' : 'y'),
    q = Math.max(-1, Math.min(1, ort(SD) + (ozut(kok, 3) - 0.5) * 1.5)),
    [m, z] = eg === 'k' ? [0.96, 0.96] : [1.02, 0.77];
  const B = {
    can: b[0],
    guc: b[1] * (eg === 'y' ? z : m),
    yet: b[1] * (eg === 'f' ? z : m),
    sav: b[2] * (1 + 0.3 * q),
    dir: b[2] * (1 - 0.3 * q),
    hiz: b[3],
  };
  // yenilince kazandırdığı emek: en güçlü yanı, büyük türlerde ikinci yanı da
  const T = b[0] + b[1] + b[2] + b[3],
    s = OZ.map((k, i) => [i, k === 'can' ? B.can * 0.94 : B[k]]).sort((x, y) => y[1] - x[1]),
    ye = [0, 0, 0, 0, 0, 0];
  ye[s[0][0]] = T < 225 ? 1 : T < 330 ? 2 : 3;
  if (T >= 270) ye[s[1][0]] = 1;
  return { eg, B, ye };
}
