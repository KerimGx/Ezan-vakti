// Görev zincirleri: GN=gn_lale,... node tools/dev/ow.cjs önek tools/dev/senaryo/h_gonul.cjs  (SEC, FOTO=0, YAZ=1)
const H = require('./h_ortak.cjs'), { asama } = require('./h_an.cjs');
/** önce işaretli kişi, sonra eşya */
const ESAS = () => { for (const tur of [0, 1]) for (let i = 0; i < 20; i++) { F.ry = i * .314; const n = F.nearest(); if (n && (tur ? n.o?.d.esya || n.t === 'Hazırım' || n.n : n.n && (n.n.d.on?.some(q => q.if()) || n.n.d.mark?.()))) { F.near = n; F.action(); return n.t; } } return 'YOK'; };
const ANI = Object.fromEntries('ova teras vadi magara doruk kale koy liman orman bozkir'.split(' ').map(k => ['ani_' + k, 1]));
const EV = Object.fromEntries('koy ova teras vadi magara doruk kale liman orman bozkir ada derin yayla kaf'.split(' ').map(k => ['v_' + k, 1]));
/** bütün anlar görülmüş sayılır ki araya girmesin */
exports.TUM = { intro: 1, ...asama('ani_bozkir'), ...ANI, ...EV, ani_ilk: 1, ani_tam: 1, q_temel: 1, q_ece: 1, t_temel: 1, t_kerem: 1, t_hasan: 1, liman_giris: 1, orman_giris: 1, bozkir_giris: 1 };
const oyna = (exports.zincirOyna = async (p, shot, id, o = {}) => {
  if (process.env.TEK) o.tur = 1;
  let once = -1, ayni = 0; for (let t = 0; t < (o.tur || 30); t++) {
    const d = await p.evaluate(id => { const q = __zincir.find(q => q.id === id); if (S.fl[id]) return { bitti: 1 }; let h = q.hedefi(); const a = S.gonul?.[id]?.a || 0, s = q.adim[a]; if (s.sar && s.hedef) { const n = __zincir.STORY[s.sar[0]].npc.find(d => d.who === s.sar[1]); h = { z: s.sar[0], x: n.x, y: n.z }; } if (s.yer && h && s.yer[0] !== h.z) h = { z: s.yer[0], x: s.yer[1], y: s.yer[2] }; return { a, h, t: q.metin(), gece: s.gece || (s.topla && /gece/i.test(q.metin())), k: Object.keys(S.gonul?.[id]?.k || {}).length, acik: S.fl[id + '_a'] || q.acik() || id === 'k2_koy' }; }, id);
    if (d.bitti) return 'BİTTİ'; if (!d.h) return 'HEDEF YOK ' + d.a; if (!d.acik) return 'KAPALI';
    const an = d.a + '.' + d.k; if (an === once && ++ayni > 3) return `İLERLEMEDİ adım ${an} (${d.t}) son: ${o.son}`; if (an !== once) ayni = 0; once = an;
    if (d.gece && !o.gunduz) await p.evaluate(() => { S.saat = 20.5; });
    await p.evaluate(h => { window.__yuk = 1; if (F.zone !== h.z) { window.__yuk = 0; F.load(h.z, { x: h.x, z: h.y + 2.2, ry: Math.PI }, { nofade: 1, noenter: 1 }).then(() => (window.__yuk = 1)); } }, d.h); await p.until('window.__yuk&&!F.busy', 30, { talk: 1 });
    await p.evaluate(([h, a]) => { const M = F.W; let b = null; for (let r = 1.3; r < 2.2 && !b; r += .4) for (let i = 0; i < 12; i++) { const t = i * .52, x = h.x + Math.sin(t) * r, z = h.y + Math.cos(t) * r; if (Math.abs(M.height(x, z) - M.height(h.x, h.y)) < .8) { b = [x, z]; break; } } b = b || [h.x + 1.3, h.y]; F.p.set(b[0], M.height(...b), b[1]); F.hero.position.copy(F.p); F.grace = 1e6; F.refresh(); }, [d.h, 0]);
    await p.adv(1.3, { stop: 'F.busy' }); let nr = await p.evaluate(() => (F.busy ? 'yer' : 0)); if (!nr) nr = await p.evaluate(ESAS);
    o.son = `${an}@${d.h.z} ${nr}`; const s = await H.oyna(p, shot, { ad: id + '_' + an.replace('.', ''), foto: o.foto, sec: ayni ? 0 : o.sec, yaz: o.yaz, en: o.en || +(process.env.EN || 3) }); if (s !== 'bitti') console.log('  !', id, an, s.slice(0, 60), /sure,sure,sure/.test(s) ? (await p.evaluate(() => HK.gun.slice(-1)[0] + ' SON: ' + (document.querySelector('.dlg')?.textContent || '') + ' ring=' + !!window.__ring)) : '');
  } return 'TUR DOLDU';
});
/** İkinci Kitap'ın önceki bölümleri bitmiş sayılır */
const BOL = ['k2_koy', 'k2_ada', 'k2_derin', 'k2_yayla', 'k2_kaf', 'k2_son'], EK = { k2_koy: ['k2'], k2_ada: ['ada_giris', 'f_ada', 'harf0', 't_beste'], k2_derin: ['f_derin', 'harf1', 't_halit', 'aras_unuttu'], k2_yayla: ['f_yayla', 'harf2', 't_aras4', 't_gokce', 't_aksis1'], k2_kaf: ['f_kaf', 'harf3', 't_gece2', 't_aksis2', 'k2_ad'], k2_son: ['k2_vefa', 'son2'] };
const kitap = (exports.kitap = id => { const o = {}, n = BOL.indexOf(id); for (const k of n < 0 && !/^k2|^vp|^ky/.test(id) ? [] : BOL.slice(0, n < 0 ? 6 : n)) for (const b of [k, k + '_a', ...EK[k]]) o[b] = 1; return { ...o, ...(n >= 0 || /^vp|^ky/.test(id) ? { duduk: 1, patik: 1, bos_zarf: 1, im_sise: 1 } : {}) }; });
module.exports = async (p, shot) => {
  const L = (process.env.GN || '').split(',').filter(Boolean);
  for (const id of L) {
    await H.kur(p, { zone: 'koy', temiz: 1, fl: { ...exports.TUM, ...kitap(id), ...(/^vp_/.test(id) && id !== 'vp_bas' ? { vp_bas: 1, vp_bas_a: 1, ky_yesil: 1 } : {}), ...(id === 'vp_son' ? Object.fromEntries('nine tas kurus yildiz cicek tohum deniz corba sise'.split(' ').map(k => ['vp_' + k, 1])) : {}), ...Object.fromEntries((process.env.FL || '').split(',').filter(Boolean).map(k => [k, 1])) }, ek: { huyum: { sefkat: 0, cesaret: 0, akil: 0 }, ani_hediye: 'ceviz', gonul: {}, balik: { hamsicik: { n: 3, max: 20 } }, dex: { semavur: 2 }, box: [{ sp: 'semavur', lv: 20, xp: 0, mv: [], id: 991 }], ...(process.env.EK ? JSON.parse(process.env.EK) : {}) } });
    await p.evaluate(() => { for (const k of __an.tr) S.fl['t_' + k] = 1; for (const a of __an.AN.filter(a => !a.tekrar)) S.fl['an_' + a.id] = 1; for (const a of ['iki_bardak','lale','poyraz','sis1','gulce','kaya','yildiz','ayaz','gece_huy','yaprak','elvan']) S.fl['an_' + a] = 1; });
    if (!process.env.SAVAS) await p.evaluate(() => { const A = F.A; A.duel = async k => ((S.fl['t_' + k] = 1), true); A.reis = async () => true; A.cift = async k => (typeof k === 'string' && (S.fl['t_' + k] = 1), true); });
    if (process.env.ADIM) await p.evaluate(([id, a]) => { S.gonul[id] = { a, k: {} }; S.fl[id + '_a'] = 1; F.refresh(); }, [id, +process.env.ADIM]);
    const o = { foto: process.env.FOTO !== '0', sec: +(process.env.SEC || 0), yaz: process.env.YAZ }; if (id === 'gn_temel') await p.evaluate(() => { __zincir.olay('balik', {}); const ek = setInterval(() => __zincir.olay('balik', {}), 300); });
    const s = await oyna(p, shot, id, o), R = await H.rapor(p); console.log(id, s, `satır ${R.satir} harf ${R.harf} seçim ${R.sec} süre ${R.sure} takıldı ${R.takil}`, R.takil ? R.gun : ''); if (process.env.YAZ) console.log(R.L.join('\n'));
  }
};
Object.assign(module.exports, exports);
