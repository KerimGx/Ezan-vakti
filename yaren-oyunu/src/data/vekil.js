// Modeli henüz pişirilmemiş kişilerin yerine geçecek benzerleri: asıl model gelince kendiliğinden devreden çıkar
export const VEKIL = {
  beste: 'hanim1',
  halit: 'madenci',
  gokce: 'yr_doruk_k',
  vefa: 'usta',
  vefac: 'cocuk1',
  nuric: 'mico',
  gecec: 'cocuk2',
  nurana: 'yaprakana',
  adali_k: 'yr_teras_k',
  adali_e: 'balikci',
  derinli_k: 'yr_vadi_k',
  derinli_e: 'yr_vadi_e',
  yaylaci_k: 'yr_doruk_k',
  yaylaci_e: 'coban',
  unutus: 'karabasan',
  vefakus: 'posthan',
};
/** var: ad → bool taşıyan küme/tablo */
export const vekil = (ad, var_) => (var_.has(ad) || !VEKIL[ad] ? ad : VEKIL[ad]);
