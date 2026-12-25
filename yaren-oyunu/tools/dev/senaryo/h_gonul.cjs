// Görev zincirleri: GN=gn_lale,... node tools/dev/ow.cjs önek tools/dev/senaryo/h_gonul.cjs  (SEC, FOTO=0, YAZ=1)
const H = require('./h_ortak.cjs'), { asama } = require('./h_an.cjs');
/** önce işaretli kişi, sonra eşya */
const ESAS = () => { for (const tur of [0, 1]) for (let i = 0; i < 20; i++) { F.ry = i * .314; const n = F.nearest(); if (n && (tur ? n.o?.d.esya || n.n : n.n && (n.n.d.on?.some(q => q.if()) || n.n.d.mark?.()))) { F.near = n; F.action(); return n.t; } } return 'YOK'; };
const ANI = Object.fromEntries('ova teras vadi magara doruk kale koy liman orman bozkir'.split(' ').map(k => ['ani_' + k, 1]));
const EV = Object.fromEntries('koy ova teras vadi magara doruk kale liman orman bozkir ada derin yayla kaf'.split(' ').map(k => ['v_' + k, 1]));
/** bütün anlar görülmüş sayılır ki araya girmesin */
exports.TUM = { intro: 1, ...asama('ani_bozkir'), ...ANI, ...EV, ani_ilk: 1, ani_tam: 1, q_temel: 1, q_ece: 1, t_temel: 1, t_kerem: 1, t_hasan: 1, liman_giris: 1, orman_giris: 1, bozkir_giris: 1 };
const oyna = (exports.zincirOyna = async (p, shot, id, o = {}) => {
  let once = -1, ayni = 0; for (let t = 0; t < (o.tur || 30); t++) {
    const d = await p.evaluate(id => { const q = __zincir.find(q => q.id === id), g = __zincir.GOREV.find(g => g.id === id); if (S.fl[id]) return { bitti: 1 }; const h = g.hedef(), a = S.gonul?.[id]?.a || 0, s = q.adim[a]; return { a, h, t: g.t(), gece: s.gece || (s.topla && /gece/i.test(g.t())), k: Object.keys(S.gonul?.[id]?.k || {}).length, acik: g.acik() }; }, id);
    if (d.bitti) return 'BİTTİ'; if (!d.h) return 'HEDEF YOK ' + d.a; if (!d.acik) return 'KAPALI';
    const an = d.a + '.' + d.k; if (an === once && ++ayni > 1) return `İLERLEMEDİ adım ${an} (${d.t}) son: ${o.son}`; if (an !== once) ayni = 0; once = an;
    if (d.gece && !o.gunduz) await p.evaluate(() => { S.saat = 20.5; });
    await p.evaluate(h => { window.__yuk = 1; if (F.zone !== h.z) { window.__yuk = 0; F.load(h.z, { x: h.x, z: h.y + 2.2, ry: Math.PI }, { nofade: 1, noenter: 1 }).then(() => (window.__yuk = 1)); } }, d.h); await p.until('window.__yuk&&!F.busy', 30, { talk: 1 });
    await p.evaluate(([h, a]) => { const M = F.W; let b = null; for (let r = 1.3; r < 2.2 && !b; r += .4) for (let i = 0; i < 12; i++) { const t = i * .52, x = h.x + Math.sin(t) * r, z = h.y + Math.cos(t) * r; if (Math.abs(M.height(x, z) - M.height(h.x, h.y)) < .8) { b = [x, z]; break; } } b = b || [h.x + 1.3, h.y]; F.p.set(b[0], M.height(...b), b[1]); F.hero.position.copy(F.p); F.grace = 0; F.refresh(); }, [d.h, 0]);
    await p.adv(1.3, { stop: 'F.busy' }); let nr = await p.evaluate(() => (F.busy ? 'yer' : 0)); if (!nr) nr = await p.evaluate(ESAS);
    o.son = `${an}@${d.h.z} ${nr}`; const s = await H.oyna(p, shot, { ad: id + '_' + an.replace('.', ''), foto: o.foto, sec: o.sec, yaz: o.yaz, en: o.en || +(process.env.EN || 3) }); if (s !== 'bitti') console.log('  !', id, an, s);
  } return 'TUR DOLDU';
});
module.exports = async (p, shot) => {
  const L = (process.env.GN || '').split(',').filter(Boolean);
  for (const id of L) {
    await H.kur(p, { zone: 'koy', temiz: 1, fl: exports.TUM, ek: { huyum: { sefkat: 0, cesaret: 0, akil: 0 }, gonul: {}, balik: { hamsicik: { n: 3, max: 20 } }, dex: { semavur: 2 }, box: [{ sp: 'semavur', lv: 20, xp: 0, mv: [], id: 991 }], ...(process.env.EK ? JSON.parse(process.env.EK) : {}) } });
    await p.evaluate(() => { for (const k of __an.tr) S.fl['t_' + k] = 1; for (const a of __an.AN.filter(a => !a.tekrar)) S.fl['an_' + a.id] = 1; for (const a of ['iki_bardak','lale','poyraz','sis1','gulce','kaya','yildiz','ayaz','gece_huy','yaprak','elvan']) S.fl['an_' + a] = 1; });
    const o = { foto: process.env.FOTO !== '0', sec: +(process.env.SEC || 0), yaz: process.env.YAZ }; if (id === 'gn_temel') await p.evaluate(() => { __zincir.olay('balik', {}); const ek = setInterval(() => __zincir.olay('balik', {}), 300); });
    const s = await oyna(p, shot, id, o), R = await H.rapor(p); console.log(id, s, `satır ${R.satir} harf ${R.harf} seçim ${R.sec} süre ${R.sure} takıldı ${R.takil}`, R.takil ? R.gun : ''); if (process.env.YAZ) console.log(R.L.join('\n'));
  }
};
Object.assign(module.exports, exports);
