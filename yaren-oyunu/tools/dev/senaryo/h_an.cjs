// Birinci Kitap anları: AN=veda,oyun,... node tools/dev/ow.cjs önek tools/dev/senaryo/h_an.cjs  (SEC seçenek, FOTO=0)
const H = require('./h_ortak.cjs');
const SIRA = ['starter', 't_aras0', 'ova_giris', 'mill0', 'mill1', 'mill2', 't_lale', 'f_ova', 'teras_giris', 't_sis1', 't_aras1', 'inci0', 'inci1', 'inci2', 't_poyraz', 'f_teras', 'vadi_giris', 't_uclu1', 't_uclu2', 't_uclu3', 't_kaya', 'f_vadi', 'magara_giris', 'kristal', 't_yildiz', 'f_magara', 'doruk_giris', 'mesale0', 'mesale1', 'mesale2', 't_ayaz', 'f_doruk', 'kale_giris', 't_muhafiz1', 't_muhafiz2', 't_muhafiz3', 't_gece', 't_kara', 'f_kale', 'son', 'f_liman', 'f_orman', 'f_bozkir', 'ani_bozkir'];
exports.SIRA = SIRA; const asama = exports.asama = f => Object.fromEntries(SIRA.slice(0, SIRA.indexOf(f) + 1).map(k => [k, k === 'kristal' ? 4 : 1]));
// ad: [bölge, x, z, son bayrak, ek bayrak, kişiyle konuş]
const L = {
  veda: ['koy', 34, 1, 't_aras0'], oyun: ['koy', 5, 7.4, 'f_ova'], cay_koy: ['koy', 4.6, -1.2, 'f_ova', {}, 1], iki_bardak: ['koy', 1.8, 0.9, 'son', {}, 1],
  aras_kusku: ['ova', -14.6, 9.4, 'mill0'], agac_is: ['ova', 8.6, 5, 'mill1'], gece_ova: ['ova', 3.4, -34, 'f_ova'], lale: ['ova', 2.6, -35.2, 'f_ova', { an_gece_ova: 1 }, 1],
  poyraz: ['teras', 34, -29.6, 'inci1', {}, 1], sis1: ['teras', 7.6, -11.4, 'inci1', {}, 1], gulce: ['teras', -9.4, 13.4, 'inci1', {}, 1], gece_teras: ['teras', 35, -28, 'f_teras'],
  kamp: ['vadi', 6, -7.6, 't_uclu3'], gunbatimi: ['vadi', 31.4, -24.6, 'f_vadi'], kaya: ['vadi', 31.8, -24.4, 't_uclu1', {}, 1],
  ninni: ['magara', -16.6, -17, 'magara_giris', { kristal: 3 }], yildiz: ['magara', 1.6, 3.4, 'f_magara', {}, 1],
  nobet: ['doruk', 22.6, -11, 'doruk_giris'], aras_tipi: ['doruk', 8, -2, 'mesale1'], ayaz: ['doruk', 2.8, -27.8, 'f_doruk', {}, 1],
  uclu_kale: ['kale', 0, 16, 't_muhafiz1'], aras_kapi: ['kale', 0, -5, 't_muhafiz2'], gece_huy: ['kale', 0, -27.6, 't_muhafiz3', { battaniye: 1 }, 1], kapi_kale: ['kale', 0, -24, 'f_kale'],
  sise: ['liman', -8, 6.6, 'son', {}, 1], sandal: ['liman', 9, 5, 'f_liman'], yaprak: ['orman', 3, 36.8, 'f_orman', {}, 1], elvan: ['bozkir', 5.2, 37, 'f_bozkir', {}, 1], zarf: ['o_kervan', 3.4, -0.6, 'ani_bozkir', {}, 1],
};
/** çevresine bakınıp hikâye konuşması ya da eşyası olan yönü bulur, eylemi yapar */
const ESAS = exports.ESAS = () => { for (let i = 0; i < 16; i++) { F.ry = i * .393; const n = F.nearest(); if (n && (n.n?.d.on?.some(q => q.if()) || n.o?.d.esya || n.ek?.hik)) { F.near = n; F.action(); return n.t; } } return 'YOK'; };
module.exports = async (p, shot) => {
  const sec = +(process.env.SEC || 0), foto = process.env.FOTO !== '0'; for (const id of (process.env.AN || Object.keys(L).join()).split(',')) {
    const [z, x, y, f, ek, kon] = L[id]; await H.kur(p, { zone: z, pos: { x, z: y, ry: Math.PI }, temiz: 1, fl: { intro: 1, ...asama(f), ['v_' + z]: 1, ani_ova: 1, ani_teras: 1, ani_vadi: 1, ani_magara: 1, ani_doruk: 1, ani_kale: 1, ani_koy: 1, ani_liman: 1, ani_orman: 1, ani_bozkir: 1, ...(ek || {}) }, ek: { huyum: { sefkat: 0, cesaret: 0, akil: 0 } } });
    let r = await p.evaluate(() => ({ s: HK.satir })), nr = ''; if (kon) { await p.adv(.3); nr = await p.evaluate(ESAS); } else await p.adv(1.2, { stop: 'F.busy' });
    const b = await p.evaluate(() => F.busy), s = await H.oyna(p, shot, { ad: id, foto, sec, yaz: process.env.YAZ, en: 12 }), R = await H.rapor(p);
    console.log(b ? 'tamam' : 'BAŞLAMADI', id, s, nr, `satır ${R.satir} harf ${R.harf} seçim ${R.sec} takıldı ${R.takil}`, await p.evaluate(id => 'an=' + (S.fl['an_' + id] || 0) + ' z=' + F.zone + ' busy=' + F.busy + ' kişi=' + F.npcs.filter(n => n.sahne).length, id));
  }
};
Object.assign(module.exports, { SIRA, asama, ESAS });
