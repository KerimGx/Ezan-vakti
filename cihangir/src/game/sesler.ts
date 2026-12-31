/** Ses yönetmeni: oyun olaylarını gerçek kayıtlara çevirir, kameranın önündeki savaşı, atlıları, yangını ve köy yaşamını duyurur.
 *  Yalnız görüntü tarafında çalışır; simülasyona dokunmaz. */
import { type Ev, type Game, GAIA, type Unit } from '../sim/sim'; import type { Stage } from '../gfx/stage'; import { snd } from '../audio/audio';
const R = Math.random, hit = (k: number) => R() < k, BALTA = new Set(['Berserker', 'Huskarl', 'Vareg Muhafızı', 'Teberci', 'Alperen', 'Aybaltalı Alp', 'Dreng', 'Fyrd Milisi', 'Uç Gazisi', 'Candar']), KUNT = new Set(['Şaolin Keşişi', 'Kebteül', 'Otağ Muhafızı', 'Demirci Alp']), KADIN = new Set(['Kalkan Bakiresi', 'Onna-buşi', 'Urdubeygi']);
const kadin = (u: { t?: string; id?: number }) => u.t === 'vil' && u.id! % 3 === 1;
export class Ses {
  /** savaşın yoğunluğu (0-1, yavaşça değişir), süresi, sessizlik süresi */ heat = 0; private dur = 0; private calm = 0; private horn = false; private t = 0; private cry = 4; private life = 5; private lost = 0; private fled: number[] = []; private peak = 0;
  constructor(private g: Game, private st: Stage) { }
  private tags(e: Ev) { return e.p! < GAIA ? this.g.pl[e.p!].st[e.t as 'vil']?.tags ?? [] : []; }
  /** bir silahın bir bedene, zırha ya da duvara vuruşu */
  private strike(e: Ev) {
    const g = this.g, x = e.x!, z = e.z!, a = g.get(e.id!), s = a?.k === 'u' ? g.st(a) : null, fil = !!s?.tags.includes('fil'); if (e.t === 'ram') { snd.at('ram', x, z); return; }
    if (e.t === 'bld') { if (fil) snd.at('ram', x, z, .8); else snd.at('chopb', x, z, .8, s?.cls === 'spear' ? 1.15 : 1); if (hit(.12)) snd.at('grunt', x, z); return; }
    const v = this.g.pl[e.p!]?.st[e.q as 'vil'], T = v?.tags ?? [], axe = !!s && BALTA.has(s.name!), spear = s?.cls === 'spear' && !axe, kunt = !!s && KUNT.has(s.name!), r = axe ? .86 : 1; if (hit(.3)) snd.at('swing', x, z, 1, axe ? .85 : 1);
    if (fil) { snd.at('ram', x, z, .5, 1.2); snd.at('flesh', x, z); if (hit(.12)) snd.at('elephant', x, z); }
    else if (v?.cls === 'siege') snd.at('chopb', x, z, .8); else if (v?.cls === 'vil' || e.p === GAIA) snd.at('flesh', x, z, 1, spear ? 1.12 : r);
    else { const k = R(); if (kunt) { snd.at(k < .45 ? 'shield' : k < .7 && T.includes('heavy') ? 'plate' : 'flesh', x, z, 1, .82); if (k > .75) snd.at('plate', x, z, .7, .8); } else if (spear) { snd.at('spear', x, z); if (k < .3) snd.at('shield', x, z, .8); else if (k < .5) snd.at('plate', x, z, .8); } else if (k < .5) snd.at('clash', x, z, 1, r); else if (k < .7) snd.at('shield', x, z, 1, r); else if (k < (T.includes('heavy') ? .95 : .82)) snd.at('plate', x, z, 1, r); else snd.at('flesh', x, z, 1, r); }
    if (hit(.16)) snd.at('grunt', x, z, 1, s?.cls === 'hero' ? .92 : 1); if (hit(.12)) this.hurt(e.q, e.o, T, x, z, v?.name);
  }
  private hurt(t: string | undefined, id: number | undefined, T: string[], x: number, z: number, ad = '') { if (kadin({ t, id }) || KADIN.has(ad)) snd.at('fdie', x, z, .7, 1.05); else if (T.includes('fil')) snd.at('elephant', x, z, .8); else snd.at('pain', x, z, 1, 1, .06); if (T.includes('cav') && hit(.3)) snd.at('snort', x, z, 1.6); }
  ev(e: Ev, see: boolean) {
    if (e.k === 'panic') { if (see && e.p !== undefined) this.panic(e); return; } if (!see) return; const g = this.g, x = e.x!, z = e.z!;
    switch (e.k) {
      case 'shoot': { const t = e.t!; if (t === 'bullet') snd.at('gun', x, z); else if (t === 'ball' || t === 'bigball' || t === 'bomb') snd.at('cannon', x, z, t === 'bigball' ? 1.3 : 1, t === 'bigball' ? .86 : 1); else if (t === 'boulder' || t === 'rock2' || t === 'neftb') snd.at('catapult', x, z); else if (t === 'bolt') { snd.at('catapult', x, z, .8, 1.3); snd.at('bow', x, z, 1, .7); } else if (t === 'fire' || t === 'roket') snd.at('flame', x, z, 1, t === 'roket' ? 1.3 : 1); else if (t === 'axep' || t === 'jav' || t === 'zipkin' || t === 'tas' || t === 'gren' || t === 'lasso' || t === 'neft' || t === 'kartal' || t === 'tspear') { snd.at('throw', x, z); if (hit(.18)) snd.at('grunt', x, z); } else snd.at('bow', x, z); break; }
      case 'hit': this.strike(e); break;
      case 'ahit': { const gun = e.t === 'bullet'; if (e.id) snd.at(gun ? 'rock' : 'awood', x, z, gun ? .35 : 1, gun ? 1.5 : 1); else { snd.at('ahit', x, z, gun ? 1.1 : 1); if (hit(.14)) snd.at('pain', x, z, 1, 1, .08); } break; }
      case 'amiss': if (hit(.5)) snd.at('awood', x, z, .4, 1.25); break;
      case 'boom': { const t = e.t!; if (t === 'boulder' || t === 'rock2' || t === 'bolt') snd.at('rock', x, z); else if (t === 'fire' || t === 'neft' || t === 'neftb') snd.at('flame', x, z); else snd.at('boom', x, z, t === 'roket' ? .5 : 1, t === 'roket' ? 1.25 : 1); if (hit(.5)) snd.at('pain', x, z, 1, 1, .25); break; }
      case 'work': snd.at(e.t!, x, z); break; case 'treefall': snd.at('tree', x, z); break; case 'charge': snd.at('horse', x, z); if (hit(.5)) snd.at('shout', x, z); snd.at('spear', x, z, 1.2, .85); break; case 'flank': case 'slash': snd.at('clash', x, z, 1.15); break;
      case 'die': this.death(e); break; case 'raze': snd.at('raze', x, z, e.v! > 2 ? 1 : .7, e.v! > 2 ? 1 : 1.18); if (g.ally(e.p!, g.me)) this.lost += 2; break;
      case 'power': { snd.at('power', x, z); snd.at('charge', x, z, .8, 1, .5); if (e.t === 'nobunaga') for (let i = 0; i < 6; i++) setTimeout(() => snd.at('gun', x, z, 1.1), i * 90); if (e.t === 'henry') for (let i = 0; i < 6; i++) setTimeout(() => snd.at('bow', x, z, 1.2), i * 55); break; }
      case 'heal': snd.at('heal', x, z, .4); break; case 'vet': if (e.p === g.me) snd.at('heal', x, z, .7); break;
      case 'train': if (e.p === g.me) { const T = this.tags(e); snd.at('train', x, z, .8); if (T.includes('fil')) snd.at('elephant', x, z, .7); else if (T.includes('cav')) snd.at('horse', x, z, .7); else if (e.t !== 'vil' && !T.includes('siege')) snd.at('draw', x, z, .8); } break;
    }
  }
  private death(e: Ev) {
    const x = e.x!, z = e.z!; if (e.p === GAIA) { snd.at(e.t === 'deer' ? 'deer' : 'sheep', x, z, 1.1); snd.at('fall', x, z, .7, 1.2, .3); return; } const T = this.tags(e), cls = e.p! < GAIA ? this.g.pl[e.p!].st[e.t as 'vil']?.cls : ''; if (this.g.ally(e.p!, this.g.me)) this.lost++;
    if (cls === 'siege') { snd.at('raze', x, z, .5, 1.3); return; } if (T.includes('fil')) { snd.at('elephant', x, z, 1.2, .86); snd.at('fall', x, z, 1.8, .6, .7); return; } if (T.includes('cav')) { snd.at('horsedie', x, z); if (hit(.5)) snd.at('die', x, z, .8); snd.at('fall', x, z, 1.4, .75, .45); return; }
    if (kadin(e) || KADIN.has(this.g.pl[e.p!]?.st[e.t as 'vil']?.name ?? '')) snd.at('fdie', x, z); else snd.at('die', x, z, 1, e.t === 'hero' ? .9 : 1); snd.at('fall', x, z, 1, 1, .4 + R() * .2);
  }
  /** köylü çığlığı; birkaç köylü birden kaçıyorsa kalabalığın bağrışması */
  private panic(e: Ev) { const x = e.x!, z = e.z!, n = performance.now(); snd.at(kadin({ t: 'vil', id: e.id }) ? 'screamf' : 'screamm', x, z, 1, 1, R() * .25); this.fled = this.fled.filter(t => n - t < 2500); this.fled.push(n); if (this.fled.length === 4) snd.at('flee', x, z); }
  /** seçilen birliğin sesi */
  pick(l: Unit[]) { const u = l[0], s = this.g.st(u); snd.ui(u.t === 'vil' ? 'selvil' : s.tags.includes('cav') || s.tags.includes('fil') ? 'selcav' : s.cls === 'siege' ? 'selsiege' : 'selmil', .7); }
  /** saldırı emri: kılıçlar çekilir, kalabalık birlik nara atar */
  attack(us: Unit[]) { const s = us.filter(u => u.t !== 'vil' && this.g.st(u).cls !== 'siege'); snd.ui(s.length ? 'draw' : 'work', .55); if (s.length > 2) { const u = s[s.length >> 1]; snd.at(s.length > 7 ? 'charge' : 'shout', u.x, u.z, .75, 1, .15); } }
  /** her karede; dt: oyun akarken geçen süre */
  frame(dt: number, night: number) {
    if ((this.t -= dt || .016) > 0) return; const w = .25; this.t = w; const g = this.g, c = this.st.target, D = this.st.dist, Q = D * 1.1 + 7; let f = 0, us = 0, foe = 0, ride = 0, run = 0, fire = 0, mx = 0, mz = 0, own = 0; const L: [string, number, number, number][] = [];
    if (dt) for (const u of g.units) {
      const d = Math.hypot(u.x - c.x, u.z - c.z); if (d > Q * 1.25) continue; if (!g.all && !g.seeAt(u.x, u.z)) continue; const k = Math.max(0, 1 - (d / Q / 1.25) ** 2); if (u.p === GAIA) { L.push([u.t === 'deer' ? 'deer' : 'sheep', u.x, u.z, u.t === 'deer' ? .25 : 1]); continue; }
      const s = g.st(u), al = g.ally(u.p, g.me), mov = Math.hypot(u.x - u.px, u.z - u.pz) > .05, cav = s.tags.includes('cav'); if (u.t !== 'vil') { if (al) own++; else if (g.foe(u.p, g.me)) foe++; } if (u.act === 'atk' && u.t !== 'vil') { f += k * (s.cls === 'siege' ? 1.5 : 1); if (al) { us++; mx += u.x; mz += u.z; } } else if (mov) { if (cav) ride += k; else if (s.cls !== 'siege' && u.t !== 'vil') run += k; } else if (cav && L.length < 40) L.push([s.tags.includes('fil') ? 'elephant' : 'snort', u.x, u.z, .5]);
    }
    if (dt) for (const b of g.blds) { const d = Math.hypot(b.x - c.x, b.z - c.z); if (d > Q * 1.25) continue; if (!g.all && !g.seeAt(b.x, b.z)) continue; if (b.prog >= 1 && b.t !== 'wall') fire += Math.max(0, .72 - b.hp / b.mhp) * (1 - (d / Q / 1.25) ** 2) * (b.w > 2 ? 1.6 : 1); const ev = b.t === 'house' ? 1 : b.t === 'mill' || b.t === 'tc' || b.t === 'farm' ? 1.4 : 0; if (ev && b.prog >= 1) L.push([['rooster', 'cow', 'goat', 'goose', 'donkey', 'goat', 'cow'][(b.id * 7 + Math.floor(R() * 3)) % 7], b.x, b.z, ev]); else if (b.t === 'smith' && b.prog >= 1) L.push(['anvil', b.x, b.z, 2.5]); }
    const lv = Math.min(1, Math.max(0, f - .6) / 13) ** .55, up = lv > this.heat; this.heat += (lv - this.heat) * (1 - Math.exp(-w / (up ? .9 : 3.2))); if (this.heat < .015) this.heat = 0; const h = this.heat, sat = (v: number, m: number) => Math.min(1, v / m) ** .6; snd.scene({ savas: h, nal: sat(Math.max(0, ride - .5), 9), yuru: sat(Math.max(0, run - 2), 22), ates: sat(fire, 1.6) });
    if (!dt) return; const ax = us ? mx / us : c.x, az = us ? mz / us : c.z;
    if (h > .22) {
      // savaş başlıyor: boru, davul ve hep bir ağızdan nara
      if (!this.horn && us > 2) { this.horn = true; snd.at('horn', ax, az, .8); snd.at('charge', ax, az, 1, 1, .7); this.cry = 6 + R() * 4; } this.calm = 0; this.dur += w; this.peak = Math.max(this.peak, h);
      if ((this.cry -= w) < 0) { const k = R(); if (k < .22 && h > .6) snd.at('charge', ax, az, .6, .96); else if (k < .75) snd.at('shout', ax, az, .85); else if (this.lost > 5) snd.at('moan', ax, az, .8); else snd.at('horse', ax, az, ride > 1 ? .9 : 0); this.cry = 4 + R() * 6; }
    } else if (h < .06) {
      // savaş bitti: meydan bizdeyse zafer naraları, kayıp ağırsa inleyenler
      if (this.dur > 7 && this.peak > .35) { if (own > 3 && foe === 0) snd.at('cheer', c.x, c.z, .9); else if (this.lost > 3) snd.at('moan', c.x, c.z, 1); } if (this.dur) { this.dur = this.peak = this.lost = 0; } if ((this.calm += w) > 20) this.horn = false;
    }
    if ((this.life -= w) < 0) { this.life = 4 + R() * 7; if (h < .1 && L.length) { let s = 0; for (const q of L) s += q[3]; s *= R(); for (const q of L) if ((s -= q[3]) <= 0) { if (night > .5 && q[0] !== 'snort') { if (hit(.12)) snd.at('wolf', c.x + (R() - .5) * D * 2, c.z - D, .35, 1); } else snd.at(q[0], q[1], q[2], .7); break; } } else if (h < .1 && hit(.25) && night < .5) snd.at('crow', c.x + (R() - .5) * D * 2, c.z - D * .6, .6); }
  }
}
