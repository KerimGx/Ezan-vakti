// Anı sahneleri baştan sona: ANI=ova,teras node tools/dev/ow.cjs önek tools/dev/senaryo/h_ani.cjs   (SEC=0..2 seçenek, FOTO=0 fotoğrafsız)
const H = require('./h_ortak.cjs');
module.exports = async (p, shot) => {
  const L = (process.env.ANI || 'ova').split(','), sec = +(process.env.SEC || 0), foto = process.env.FOTO !== '0';
  for (const id of L) {
    const q = { ova: ['ova', 6.4, -38.6], teras: ['teras', 31.6, -28.4], vadi: ['vadi', 31, -23.4], magara: ['magara', 2.6, 6.4], doruk: ['doruk', -3.4, -30], kale: ['kale', -4, -25.6], koy: ['koy', 3.2, -27.2], liman: ['liman', 34.4, 33.4], orman: ['orman', 3.4, 38.6], bozkir: ['bozkir', 5.4, 39.6] }[id];
    await H.kur(p, { zone: q[0], pos: { x: q[1] + 1, z: q[2] + 1, ry: -2.3 }, fl: { f_liman: 1, f_orman: 1, f_bozkir: 1 } });
    if (process.env.TAM) await p.evaluate(id => { for (const k of ['ova', 'teras', 'vadi', 'magara', 'doruk', 'kale', 'koy', 'liman', 'orman', 'bozkir']) if (k !== id) S.fl['ani_' + k] = 1; }, id);
    const y = await p.evaluate(([x, z]) => { const W = F.W; return { yuru: W.walkable(x, z, W.height(x, z)), kol: W.cols.filter(c => Math.hypot(c.x - x, c.z - z) < c.r + .3).length, near: F.near?.t }; }, [q[1], q[2]]);
    await p.adv(.6); if (foto) await shot(id + '_a'); const nr = await p.evaluate(() => { const n = F.near?.t; F.action(); return n; });
    const r = await H.oyna(p, shot, { ad: id, foto, sec, yaz: process.env.YAZ, kart: 1 }); const R = await H.rapor(p); console.log(id, r, JSON.stringify(y), nr, JSON.stringify({ ...R, L: undefined }), await p.evaluate(id => ({ fl: S.fl['ani_' + id], z: F.zone, busy: F.busy, ani: !!F.ani, hediye: S.ani_hediye, x: +F.p.x.toFixed(1), speed: G.speed }), id)); if (process.env.YAZ) console.log(R.L.join('\n'));
  }
};
