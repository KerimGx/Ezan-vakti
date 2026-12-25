// Yarış parkurları: mevcut yollar üzerinde. z: bölge · yol: bölgedeki yol sırası (birden çoksa uç uca) · ters: yol ters yönde · bas/son: uçlardan kırpma (m) · tur · zor 0..2
export const PARKUR = {
  sogut: { n: 'Söğütlü Yol', z: 'yol_ova', yol: [0], bas: 14, son: 14, zor: 0, d: 'Köprülü, geniş, ilk yarış için' },
  marti: { n: 'Martı Yolu', z: 'yol_liman', yol: [0], bas: 14, son: 14, zor: 0, d: 'Deniz kokusu, uzun virajlar' },
  zeytin: { n: 'Zeytinli Yokuş', z: 'yol_teras', yol: [0], bas: 14, son: 14, zor: 0, d: 'Ağaçların arasından yukarı' },
  bag: { n: 'Bağlar Yolu', z: 'yol_vadi', yol: [0], bas: 14, son: 14, zor: 1, d: 'Yuvarlanan fıçılara dikkat' },
  findik: { n: 'Fındıklı Patika', z: 'yol_orman', yol: [0], bas: 14, son: 14, zor: 1, d: 'Çamurlu orman yolu' },
  kervan: { n: 'Kervan Yolu', z: 'yol_bozkir', yol: [0], bas: 14, son: 14, zor: 1, d: 'Kervansarayların izinde' },
  kizil: { n: 'Kızıl Geçit', z: 'yol_magara', yol: [0], bas: 14, son: 14, zor: 1, d: 'Kayaların dar geçidi' },
  cam: { n: 'Çam Yokuşu', z: 'yol_doruk', yol: [0], bas: 14, son: 14, zor: 2, d: 'Karlı, dik ve kaygan' },
  kiragi: { n: 'Kırağı Sırtı', z: 'yol_kale', yol: [0], bas: 14, son: 14, zor: 2, d: 'Sisin kıyısında en uzun yol' },
  guvercin: { n: 'Güvercin Boğazı', z: 'yol_derin', yol: [0], bas: 14, son: 14, zor: 2, d: 'Güvercinliklerin altından' },
  kuyu: { n: 'Kuyu Dönemeci', z: 'derin', yol: [1], bas: 4, son: 8, zor: 2, d: 'Yerin altına sarmal iniş' },
  zumrut: { n: 'Zümrüt Tur', z: 'kaf', yol: [1, -2], bas: 6, son: 6, zor: 2, d: 'Kaf Dağı’nın çevresinde bir tur' },
};
