/** Bütün haritaları üretir ve denetler: üsler ve köyler birbirine bağlı mı, kaynaklar herkese eşit mi, süre makul mü.
 *  haritatest [parça toplam] [--boy=176,224] [--tohum=3] [--cikti=dosya] (cikti: küçük harita resmi için ham veri) */
import { MapData, MAPS, SIZES } from '../src/sim/map';
import { hyp } from '../src/sim/dm';
const A = process.argv.slice(2), F = (k: string, d: string) => A.find(a => a.startsWith('--' + k + '='))?.split('=')[1] ?? d, [pi, pn] = [+(A[0] ?? 0) || 0, +(A[1] ?? 1) || 1]; const boy = F('boy', SIZES.map(s => s[0]).join()).split(',').map(Number), toh = +F('tohum', '3'), out = F('cikti', ''), tek = F('tur', '');
let bad = 0, k = 0; const rows: string[] = [], imgs: any[] = [];
for (const t of Object.keys(MAPS)) for (const n of boy) for (const P of [2, 3, 4]) for (let s = 1; s <= toh; s++) {
  if (k++ % pn !== pi || (tek && !tek.split(',').includes(t))) continue; const t0 = performance.now(), m = new MapData({ n, type: t, biome: MAPS[t].biome, seed: s * 37, players: P, wild: true, v: 2 }), ms = performance.now() - t0; const E: string[] = [];
  for (const a of m.starts) { if (a !== m.starts[0] && !m.reach(m.starts[0], a)) E.push('üs kopuk'); if (Math.min(a.x, a.z, n - a.x, n - a.z) < 20) E.push('üs kenarda'); }
  let md = 1e9; for (const a of m.starts) for (const b of m.starts) if (a !== b) md = Math.min(md, hyp(a.x - b.x, a.z - b.z)); if (md < n * .39) E.push('üsler yakın ' + md.toFixed(0));
  for (const q of m.sites) if (!m.reach(m.starts[0], q)) E.push('köy/kamp kopuk'); const C = (r: string, R: number) => m.starts.map(a => m.res.filter(q => q.t === r && hyp(q.x - a.x, q.z - a.z) < R).length);
  const g = C('gold', 24), st = C('stone', 24), b = C('bush', 14), w = C('tree', 26), sh = C('sheep', 14); if (Math.min(...g) < 3 || Math.max(...g) - Math.min(...g) > 1) E.push('altın ' + g); if (Math.min(...st) < 1) E.push('taş ' + st); if (Math.min(...b) < 5) E.push('çalı ' + b); if (Math.min(...w) < 40) E.push('ağaç ' + w); if (Math.min(...sh) < 4) E.push('koyun ' + sh);
  // başlangıç çevresinde kurulacak düz yer
  const yer = m.starts.map(a => { let c = 0; for (let z = -16; z <= 16; z++) for (let x = -16; x <= 16; x++) if (!m.block[(Math.floor(a.z) + z) * n + Math.floor(a.x) + x]) c++; return c; }); if (Math.min(...yer) < 780) E.push('yer dar ' + yer);
  const say = (r: string) => m.res.filter(q => q.t === r).length, koy = m.sites.filter(q => q.k === 'koy').length, kamp = m.sites.filter(q => q.k === 'kamp').length; if (koy < P) E.push('köy az ' + koy); if (ms > 2500) E.push('yavaş');
  let acik = 0; for (let i = 0; i < m.block.length; i++) if (!m.block[i]) acik++; if (E.length) bad++; rows.push(`${E.length ? '✗' : '✓'} ${t.padEnd(7)} ${n} ${P}o t${s} ${ms.toFixed(0).padStart(4)}ms açık%${(acik / n / n * 100).toFixed(0)} ağaç ${say('tree')} altın ${say('gold')} taş ${say('stone')} av ${say('deer') + say('sheep')} köy ${koy} kamp ${kamp} süs ${m.decor.length} uzaklık ${md.toFixed(0)} ${E.join('; ')}`);
  if (out && s === 1) { const q = new Uint8Array(n * n * 4); for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { const o = (z * n + x) * 4; q[o] = Math.max(0, Math.min(255, m.heightAt(x + .5, z + .5) * 24 + 80)); q[o + 1] = m.block[z * n + x]; } for (const r of m.res) q[((r.z | 0) * n + (r.x | 0)) * 4 + 2] = { tree: 1, gold: 2, stone: 3, bush: 4, sheep: 5, deer: 5 }[r.t]; for (const d of m.decor) if (!/^(rock|shrub|reeds)/.test(d.m)) q[((d.z | 0) * n + (d.x | 0)) * 4 + 3] = 1; imgs.push({ t, n, P, s, S: m.starts, K: m.sites, d: Buffer.from(q).toString('base64') }); }
}
console.log(rows.join('\n')); if (out) { const fs = require('fs'); fs.writeFileSync(out, JSON.stringify(imgs)); } console.log(bad ? `${bad} HATA` : 'HARİTALAR TAMAM'); process.exitCode = bad ? 1 : 0;
