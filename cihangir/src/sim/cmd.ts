/** Oyuncu komutları. Her emir küçük bir dizi olarak yazılır; tek kişilikte hemen, çok oyunculuda bütün cihazlarda aynı adımda işlenir. */
import { BLDS, type BType, RES, type Res, TECHS, UNITS, type UType } from './data'; import { DIF } from './ai'; import { type Bld, type Ent, Game, GAIA, type Unit } from './sim';
export type Cmd = (string | number | number[])[];
const num = (v: any, lo: number, hi: number) => { v = +v; return v >= lo && v <= hi ? v : lo; }; const own = <T extends object>(o: T, k: any): boolean => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const ids = (v: any): number[] => Array.isArray(v) ? v.slice(0, 260).filter(i => Number.isInteger(i)) : [];
/** komutu p oyuncusu adına uygular. Ağdan gelen her değer burada süzülür: geçersiz emir sessizce atlanır. */
export function exec(g: Game, p: number, c: Cmd): void {
  const P = g.pl[p]; if (!P || !P.alive || !Array.isArray(c) || g.over) return; const n = g.n, X = () => num(c[2], 0, n), Z = () => num(c[3], 0, n);
  const us = (v: any): Unit[] => { const o: Unit[] = [], S = new Set<number>(); for (const i of ids(v)) { const e = g.get(i); if (e && e.k === 'u' && e.p === p && !S.has(i)) { S.add(i); o.push(e); } } return o; }; const bl = (v: any): Bld | null => { const e = Number.isInteger(v) ? g.get(v as number) : null; return e && e.k === 'b' && e.p === p ? e : null; };
  switch (c[0]) {
    case 'm': { const U = us(c[1]); if (U.length) g.yuru(U, X(), Z(), c[4] === 1, num(c[5], 0, 3) | 0); break; }
    case 's': { const U = us(c[1]); const e = Number.isInteger(c[4]) ? g.get(c[4] as number) : null; if (U.length) g.smart(U, X(), Z(), e ?? null, c[5] === 1, num(c[6], 0, 3) | 0); break; }
    case 'x': g.stop(us(c[1])); break;
    case 'p': { const U = us(c[1]).filter(u => u.t !== 'vil'); if (U.length) g.patrol(U, X(), Z(), num(c[4], 0, 3) | 0); break; }
    case 'sn': for (const u of us(c[1])) { u.sn = num(c[2], 0, 2) | 0; if (u.o.k === 'none') { u.hx = u.x; u.hz = u.z; if (u.sn === 2) u.tgt = 0; } } break;
    case 'g': { const b = bl(c[2]); if (b) g.garrison(us(c[1]), b); break; }
    case 'lv': { const b = bl(c[1]); if (b) g.leave(b); break; }
    case 'bl': if (g.time - (g.mem['bl' + p] ?? -9) > 1) { g.mem['bl' + p] = g.time; g.bell(p, c[1] === 1); } break;
    case 'b': { if (!own(BLDS, c[1]) || !Array.isArray(c[2])) break; const t = c[1] as BType, L = (c[2] as number[]).slice(0, 160).map(v => num(v, 0, n) | 0), V = us(c[4]).filter(u => u.t === 'vil'); let k = 0; for (let i = 0; i + 1 < L.length; i += 2) { const b = g.place(p, t, L[i], L[i + 1], num(c[3], 0, 1) | 0, k ? [] : V); if (b && ++k > 1) for (const v of V) v.q.push({ k: 'build', x: b.x, z: b.z, id: b.id }); } break; }
    case 't': { const b = bl(c[1]); if (b && own(UNITS, c[2]) && g.makes(b, c[2] as UType)) g.train(b, c[2] as UType, Number.isInteger(c[3]) ? c[3] as number : -1); break; }
    case 'r': { const b = bl(c[1]); if (b && own(TECHS, c[2]) && TECHS[c[2] as string].at === b.t && (!TECHS[c[2] as string].civ || TECHS[c[2] as string].civ === P.civ)) g.research(b, c[2] as string); break; }
    case 'a': { const b = bl(c[1]); if (b && b.t === 'tc') g.ageUp(b); break; }
    case 'c': { const b = bl(c[1]), i = num(c[2], 0, 7) | 0; if (b && b.q[i] && b.q[i].t === c[3]) g.cancel(b, i); break; }
    case 'tr': if (c[1] === 'f' || c[1] === 'w' || c[1] === 's') g.trade(p, c[1], c[2] === 1); break;
    case 'd': for (const i of ids(c[1])) { const e = g.get(i); if (e && e.k !== 'r' && e.p === p) g.del(e); } break;
    case 'w': { const u = us([c[1]])[0]; if (u) g.power(u); break; }
    case 'ry': for (const i of ids(c[1])) { const b = bl(i); if (!b) continue; const t = Number.isInteger(c[4]) && c[4] ? g.get(c[4] as number) : null; b.rally = { x: X(), z: Z(), id: t ? t.id : 0 }; if (t && t.k === 'r') g.mem['rk' + b.id] = t.t; } break;
    case 'gv': { const q = num(c[1], 0, 7) | 0, r = c[2] as Res, a = Math.floor(num(c[3], 0, 5000)); if (g.pl[q] && q !== p && g.pl[q].alive && !g.pl[q].npc && g.ally(p, q) && RES.includes(r) && a > 0 && P.r[r] >= a) { P.r[r] -= a; g.pl[q].r[r] += a; g.ev.push({ k: 'gift', p, id: q, t: r, v: a }); } break; }
    case 'q': g.resign(p); break;
  }
}
/** yalnız kurucunun verebildiği komutlar: oyuncu ayrıldı/döndü */
export function hostExec(g: Game, c: Cmd): void { const q = g.pl[num(c[1], 0, 7) | 0]; if (!q || q.npc) return; if (c[0] === 'ai') { q.ai = num(c[2], 0, DIF.length - 1) | 0; delete g.mem['ai' + q.i]; } else if (c[0] === 'hu') q.ai = -1; }
/** arayüz geri bildirimi: bu dokunuş hangi emre dönüşecek */
export function intent(g: Game, us: Unit[], e: Ent | null, am: boolean, x = -1, z = -1): 'attack' | 'gather' | 'build' | 'amove' | 'move' | 'retreat' { const vil = us.some(u => u.t === 'vil'), p = us[0]?.p ?? 0; if (e) { if (e.k === 'r') { if (vil) return 'gather'; } else if (e.p === GAIA) { if (vil && e.k === 'u') return 'gather'; } else if (g.foe(p, e.p)) return 'attack'; else if (e.k === 'b' && e.p === p && vil) { if (e.prog < 1 || (e.hp < e.mhp && e.t !== 'farm')) return 'build'; if (e.t === 'farm') return 'gather'; return 'move'; } } return x >= 0 && g.cekil(us, x, z) ? 'retreat' : am ? 'amove' : 'move'; }
