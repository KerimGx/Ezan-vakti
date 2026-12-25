// Görev noktaları: her zincirin eşya/kişi/varış yeri yürünebilir mi, başka bir kişiyle ya da çıkışla üst üste mi (GN='^ky' süzgeci)
const H = require('./h_ortak.cjs'), { TUM, kitap } = require('./h_gonul.cjs');
module.exports = async p => {
  await H.kur(p, { zone: 'koy', temiz: 1, fl: { ...TUM, ...kitap('ky_') } });
  const N = await p.evaluate(re => { const L = []; for (const q of __zincir) if (new RegExp(re).test(q.id)) q.adim.forEach((s, i) => { const e = (z, x, y, t) => L.push({ id: q.id, i, z, x, y, t }); if (s.topla) s.topla.yer.forEach(([z, x, y], k) => e(z, x, y, 'topla' + k)); if (s.esya) e(s.esya.z, s.esya.x, s.esya.y, 'esya'); if (s.kisi) e(s.kisi.z, s.kisi.x, s.kisi.y, 'kisi'); if (s.yer) e(s.yer[0], s.yer[1], s.yer[2], 'yer'); }); return L; }, process.env.GN || '.');
  for (const z of [...new Set(N.map(n => n.z))]) {
    await H.kur(p, { zone: z, pos: z === 'derin' ? { x: -45.6, z: -11, ry: 0 } : null, temiz: 1, fl: { ...TUM, ...kitap('ky_') } }); await p.adv(1.5); if (!(await p.evaluate(z => F.zone === z, z))) console.log('bölge açılmadı', z);
    const s = await p.evaluate(L => {  const W = F.W, o = [], g = W.Z.spawn || { x: 0, z: 0 }; for (const n of L) { const h = [], hyp = Math.hypot, f = n.t.startsWith('yer') ? 0 : 1; let yol = 0; for (let i = 0; i < 12; i++) for (const r of [1, 1.6]) { const x = n.x + Math.sin(i * .52) * r, y = n.y + Math.cos(i * .52) * r; if (W.walkable(x, y, W.height(x, y) + .2)) yol++; } if (yol < 6) h.push('dar yer ' + yol); if (f) for (const k of F.npcs) if (hyp(k.x - n.x, k.z - n.y) < 2.4) h.push('kişi ' + (k.d.who || k.d.tr)); if (f) for (const k of F.objs) if (hyp(k.x - n.x, k.z - n.y) < 1.6) h.push('eşya ' + (k.d?.id || k.id)); for (const k of W.Z.exits) if (hyp(k.x - n.x, k.z - n.y) < (k.r || 1) + 1.2) h.push('çıkış ' + k.to); for (const k of W.doors || []) if (hyp(k.x - n.x, k.z - n.y) < 1.6) h.push('kapı ' + k.to); if (h.length) o.push(`${n.id}.${n.i} ${n.t} @${n.z} ${(+n.x).toFixed(1)},${(+n.y).toFixed(1)}: ${h.join(', ')}`); } return o; }, N.filter(n => n.z === z));
    for (const l of s) console.log(l);
  }
  console.log('bakılan nokta', N.length);
};
