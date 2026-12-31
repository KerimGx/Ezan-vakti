/** Uzun yollar: her haritada üslerden bütün üs ve köylere tek aramada, yarım kalmadan yol bulunuyor mu; 40 kişilik ordu karşı üsse varıyor mu.
 *  yoltest [parça toplam] [boy] */
import { Game } from '../src/sim/sim';
import { MAPS } from '../src/sim/map';
import { hyp } from '../src/sim/dm';
const [pi, pn, n] = [+(process.argv[2] ?? 0), +(process.argv[3] ?? 1), +(process.argv[4] ?? 320)]; let bad = 0, son = '';
Object.keys(MAPS).forEach((t, ti) => {
  if (ti % pn !== pi) return; const mk = (seed: number, P: number, team: (i: number) => number) => new Game({ map: { n, type: t, biome: MAPS[t].biome, seed, players: P, v: 2 }, me: 0, wild: P > 2, reveal: true, players: ['osm', 'jap', 'vik', 'biz'].slice(0, P).map((c, i) => ({ civ: c as any, name: c, team: team(i), ai: -1, col: i })) });
  let yol = 0, yarim = 0, is = 0, enc = 0; { const g = mk(11, 4, i => i), N = g.nav, S = g.map.starts; for (const a of S) for (const b of [...S, ...g.sites.filter(s => s.k === 'koy')]) { if (a === b) continue; const s = N.freeNear(a.x, a.z, 20), e = N.freeNear(b.x, b.z, 20); if (!s || !e) continue; const R = { x0: e[0] | 0, z0: e[1] | 0, x1: e[0] | 0, z1: e[1] | 0 }; if (!N.reach(s[0], s[1], R, 0)) { yarim++; continue; } const r = N.astar(s[0], s[1], R, 0, 9000); yol++; is += N.work; enc = Math.max(enc, N.work); if (!r.full) yarim++; } }
  const g = mk(37, 2, () => 0), [A, B] = g.map.starts, us: any[] = [], hed = { x0: B.x | 0, z0: B.z | 0, x1: B.x | 0, z1: B.z | 0 }; for (let i = 0; us.length < 40 && i < 900; i++) { const x = A.x - 15 + (i % 30), z = A.z - 15 + ((i / 30) | 0); if (g.nav.okAt(x, z) && g.nav.reach(x, z, hed, 6)) us.push((g as any).addU(['cav1', 'sword', 'arch'][i % 3], 0, x, z)); }
  g.march(us, B.x - 7, B.z - 7); let v = 0, k = 0; for (; k < 4200; k++) { g.update(); g.ev.length = 0; if (k % 10 === 0 && (v = us.filter(u => hyp(u.x - B.x, u.z - B.z) < 24).length) === us.length) break; }
  const ok = !yarim && v === us.length; if (!ok) bad++; son = `${t} ${yol} yol, ${yarim} yarım, iş ort ${(is / yol) | 0} enç ${enc}, ordu ${v}/${us.length} ${(k / 10) | 0} sn`; if (!ok) console.log('✗ ' + son);
});
console.log(bad ? `${bad} HATA` : 'YOLLAR TAMAM · son: ' + son); process.exitCode = bad ? 1 : 0;
