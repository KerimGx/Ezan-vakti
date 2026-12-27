// Savaş simülasyonu. Ekrandan ve sesten habersizdir: olanları this.olay listesine yazar.
import { Rng, hashSeed } from '../core/rng.js';
import { generate } from '../world/gen.js';
import { Grid, FLOOR, WALL } from '../world/grid.js';
import { SKILLS } from '../data/skills.js';
import { MONSTERS, BOSS, RANKS, TRAITS, NAMES, FLOORS, DIFFICULTY } from '../data/monsters.js';
import { derive, armorCut, gainXp } from './hero.js';
import { lootFor, drop } from './loot.js';

export const canOlcek = l => Math.pow(1 + 0.22 * (l - 1), 1.35);
export const hasarOlcek = l => Math.pow(1 + 0.11 * (l - 1), 1.15);
export const xpOlcek = l => 1 + 0.25 * (l - 1);
const PROPS = {
  kir: [{ k: 'mezartasi', w: 5, solid: true }, { k: 'agac', w: 4, solid: true }, { k: 'kemik', w: 3 }],
  mezar: [{ k: 'lahit', w: 3, solid: true }, { k: 'kup', w: 4, solid: true }, { k: 'mesale', w: 4, solid: true }, { k: 'kemik', w: 3 }],
  magara: [{ k: 'kaya', w: 4, solid: true }, { k: 'kemik', w: 5 }, { k: 'mesale', w: 2, solid: true }],
};
const SHRINES = [
  { ad: 'Öfke Sunağı', sure: 45, etki: { hasarYuzde: 50 } }, { ad: 'Taş Sunağı', sure: 45, etki: { zirhYuzde: 100, direnc: 15 } },
  { ad: 'Rüzgâr Sunağı', sure: 45, etki: { yuru: 25, hizYuzde: 20 } }, { ad: 'Kan Sunağı', sure: 0, iyiles: true },
];
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const MAX_IKSIR = 8;

export class World {
  constructor({ hero, floor = -1, seed = 1 }) {
    this.h = hero; this.kat = floor; this.zor = DIFFICULTY[hero.zorluk];
    this.rng = new Rng(hashSeed(seed, floor, hero.zorluk));
    this.mon = []; this.mermi = []; this.bolge = []; this.yer = []; this.olay = []; this.t = 0; this.boss = null;
    if (floor < 0) this._camp(); else this._floor(FLOORS[floor], seed);
    const s = this.map.start;
    this.p = { x: s.x + 0.5, y: s.y + 0.5, yon: { x: 1, y: 0 }, hal: 'dur', ht: 0, sure: 0, bekleme: {}, dokunulmaz: 0, yavas: 0, sersem: 0, sersemKor: 0, iksirT: 0, zehir: null, olu: false };
    this.vis = new Uint8Array(this.g.w * this.g.h); this.kesif = new Uint8Array(this.g.w * this.g.h);
    this.akis = new Int16Array(this.g.w * this.g.h); this.hucre = -1; this._dT = 0;
    this.d = derive(hero, this.zor.direnc);
    this._sight();
  }
  _camp() {
    const g = new Grid(26, 26);
    for (let y = 0; y < 26; y++) for (let x = 0; x < 26; x++) { const r = Math.hypot(x - 12.5, y - 12.5); g.cells[g.i(x, y)] = r < 9.2 ? FLOOR : r < 10.8 ? WALL : 0; }
    this.g = g;
    this.map = { start: { x: 12, y: 14 }, exit: { x: 12, y: 5 }, chests: [], shrines: [], waypoint: null, arena: null,
      props: [{ x: 12, y: 11, k: 'ates' }, { x: 6, y: 8, k: 'cadir' }, { x: 18, y: 9, k: 'cadir' }, { x: 5, y: 15, k: 'mesale' }, { x: 19, y: 16, k: 'mesale' }],
      npc: [{ x: 8, y: 11, k: 'tuccar', ad: 'Tüccar Mahpeyker' }, { x: 17, y: 12, k: 'demirci', ad: 'Demirci Korkut' }, { x: 15, y: 17, k: 'sandik', ad: 'Sandık' }] };
    for (const o of [...this.map.props, ...this.map.npc]) g.block[g.i(o.x, o.y)] = 1;
    this.sev = 1;
  }
  _floor(f, seed) {
    this.f = f; this.sev = f.sev + this.zor.sev;
    this.map = generate({ ...f, seed: hashSeed(seed, f.ad, this.zor.ad), props: PROPS[f.kind] });
    this.map.npc = []; this.g = this.map.grid;
    for (const p of this.map.packs) this._pack(p);
    const H = this.h.hasim;
    if (H && H.kat === this.kat && H.zorluk === this.h.zorluk && this.map.packs.length) {
      // Can düşmanı: kahramanı öldüren canavar, yolun ortasındaki sürünün başına geçer.
      const p = [...this.map.packs].sort((a, b) => Math.abs(a.depth - 0.5) - Math.abs(b.depth - 0.5))[0], m = this._spawn(MONSTERS[H.tur], p.x + 0.5, p.y + 0.5, { rank: 'essiz', tur: H.tur, suru: { uyan: false } });
      const huy = [...new Set([...m.huy, ...this.rng.shuffle(Object.keys(TRAITS))])].slice(0, Math.min(4, 1 + H.kez));
      if (huy.includes('hizli') && !m.huy.includes('hizli')) m.hiz *= 1.2; m.huy = huy; m.ad = H.ad; m.hasim = true; m.canM = m.can = Math.round(m.can * (1 + 0.2 * H.kez)); this.hasim = m;
    }
    if (this.map.arena) this.boss = this._spawn(BOSS, this.map.arena.x + 0.5, this.map.arena.y + 0.5, { boss: true });
  }
  _pack(p) {
    const r = this.rng, tur = r.weighted(this.f.tur.map(([k, w]) => ({ k, w }))).k, def = MONSTERS[tur];
    const suru = { uyan: false }, az = def.yz === 'uzak' || def.yz === 'cagiran';
    const n = p.rank === 'sampiyon' ? r.int(2, 3) : (az ? r.int(2, 3) : r.int(3, 5)) + (p.depth > 0.6 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const rank = p.rank === 'essiz' ? (i ? 'sıradan' : 'essiz') : p.rank;
      let x = p.x + 0.5, y = p.y + 0.5;
      for (let k = 0; i && k < 12; k++) { const a = r.next() * 6.283, q = r.range(0.7, 2.2); if (this.g.free(p.x + 0.5 + Math.cos(a) * q, p.y + 0.5 + Math.sin(a) * q, 0.3)) { x = p.x + 0.5 + Math.cos(a) * q; y = p.y + 0.5 + Math.sin(a) * q; break; } }
      this._spawn(def, x, y, { rank, suru, tur });
    }
  }
  _spawn(def, x, y, { rank = 'sıradan', suru = { uyan: false }, tur = def.id, boss = false, cagrili = false } = {}) {
    const R = RANKS[rank], r = this.rng, l = this.sev + (rank === 'essiz' ? 2 : rank === 'sampiyon' ? 1 : 0);
    const m = { def, tur, rank, suru, boss, cagrili, x, y, sev: l, yon: { x: 0, y: 1 }, hal: 'uyku', ht: r.next(), bekle: r.range(0, 0.6), sersem: 0, korku: 0, yavas: 0, ozel: r.range(1, 4), olu: false, vurulma: 9,
      canM: Math.round(def.can * canOlcek(l) * R.can * this.zor.can), hiz: def.hiz, hasar: def.hasar.map(v => v * hasarOlcek(l) * R.hasar * this.zor.hasar), zirh: def.zirh * (1 + l * 0.35), huy: [], ad: def.ad, yaricap: boss ? 0.55 : 0.28 };
    if (rank === 'essiz') {
      m.huy = r.shuffle(Object.keys(TRAITS)).slice(0, 1 + (this.zor.sev > 0) + (this.zor.sev > 20));
      m.ad = r.pick(NAMES[0]) + r.pick(NAMES[1]) + ' ' + r.pick(NAMES[2]);
      if (m.huy.includes('hizli')) m.hiz *= 1.35;
      if (m.huy.includes('guclu')) m.hasar = m.hasar.map(v => v * 1.5);
      if (m.huy.includes('kalin')) m.zirh = m.zirh * 2 + 60;
    }
    m.can = m.canM; this.mon.push(m); return m;
  }
  ev(t, o = {}) { this.olay.push({ t, ...o }); }
  tazele() { this.d = derive(this.h, this.zor.direnc); this.h.can = Math.min(this.h.can, this.d.can); this.h.mana = Math.min(this.h.mana, this.d.mana); }
  _sight() {
    const cx = Math.floor(this.p.x), cy = Math.floor(this.p.y), c = this.g.i(cx, cy);
    if (c === this.hucre) return;
    this.hucre = c; this.g.fov(cx, cy, 12, this.vis);
    for (let i = 0; i < this.vis.length; i++) if (this.vis[i]) this.kesif[i] = 1;
    this.g.distance(cx, cy, 26, this.akis);
  }

  // in: { mx, my, vur, yetenek, iksir, nisan:{x,y}? }
  step(dt, inp = {}) {
    this.t += dt;
    const h = this.h, p = this.p;
    if (!p.olu) this._hero(dt, inp);
    this._sight();
    for (const m of this.mon) if (!m.olu) (m.boss ? this._boss(m, dt) : this._ai(m, dt));
    this._separate(); this._shots(dt); this._zones(dt);
    for (const o of this.yer) o.t += dt;
    if (!p.olu) this._pickup();
    for (const m of this.mon) if (m.olu) m.ht += dt;
    if (this.mon.length > 60) this.mon = this.mon.filter(m => !m.olu || m.ht < 25);
    if ((this._dT -= dt) <= 0) { this._dT = 0.2; h.etkiler = h.etkiler.filter(e => (e.kalan -= 0.2) > 0); this.tazele(); }
  }

  _hero(dt, inp) {
    const h = this.h, p = this.p, d = this.d;
    for (const k in p.bekleme) p.bekleme[k] -= dt;
    p.dokunulmaz -= dt; p.yavas -= dt; p.sersemKor -= dt; p.iksirT -= dt; p.ht += dt;
    h.mana = Math.min(d.mana, h.mana + d.manaYenile * dt);
    let yenile = d.canYenile;
    if (p.sifa) { yenile += p.sifa.hiz; if ((p.sifa.kalan -= dt) <= 0) p.sifa = null; }
    h.can = Math.min(d.can, h.can + yenile * dt);
    if (p.zehir) { this._yarala(p.zehir.hiz * dt, 'zehir', true); if (p.zehir && (p.zehir.kalan -= dt) <= 0) p.zehir = null; if (p.olu) return; }
    if (inp.iksir) this.iksir(inp.iksir);
    if (p.hal === 'atil') {
      const v = 15 * dt; this.g.move(p, p.yon.x * v, p.yon.y * v); p.kalan -= v; p.dokunulmaz = Math.max(p.dokunulmaz, 0.05);
      for (const m of this.mon) if (!m.olu && !p.vurdu.has(m) && dist(m, p) < 0.95 + m.yaricap) { p.vurdu.add(m); this.vur(m, p.carpan, { sersem: 0.4 }); if (!m.boss) this.g.move(m, p.yon.x * 0.8, p.yon.y * 0.8); }
      if (p.kalan <= 0) this._hal('dur');
      return;
    }
    if (p.sersem > 0) { p.sersem -= dt; return; }
    if (p.hal === 'saldir') {
      if (!p.indi && p.ht >= p.sure * 0.6) { p.indi = true; this._isabet(); }
      if (p.ht >= p.sure) this._hal('dur');
      return;
    }
    const l = Math.hypot(inp.mx || 0, inp.my || 0);
    if (inp.yetenek && this.yetenek(inp.yetenek, inp.nisan)) return;
    if (inp.vur) { this._savur(null, inp.nisan); return; }
    if (l > 0.15) {
      const k = Math.min(1, l) / l; p.yon = { x: inp.mx / l, y: inp.my / l };
      const v = d.yuru * (p.yavas > 0 ? 0.6 : 1) * dt; this.g.move(p, inp.mx * k * v, inp.my * k * v);
      if (p.hal !== 'yuru') this._hal('yuru');
    } else if (p.hal !== 'dur') this._hal('dur');
  }
  _hal(s) { this.p.hal = s; this.p.ht = 0; }

  // Dokunmatikte nişan: verilmediyse önce baktığı yöndeki, sonra en yakın düşman.
  hedef(menzil, nisan) {
    const p = this.p, y = nisan || p.yon; let best = null, bs = Infinity;
    for (const m of this.mon) {
      if (m.olu) continue;
      const q = dist(m, p) - m.yaricap; if (q > menzil || !this.g.los(p.x, p.y, m.x, m.y)) continue;
      const cos = ((m.x - p.x) * y.x + (m.y - p.y) * y.y) / (dist(m, p) || 1), s = q - cos * (nisan ? 4 : 1.4);
      if (s < bs) { bs = s; best = m; }
    }
    return best;
  }
  _savur(id, nisan) {
    const p = this.p, s = id && SKILLS[id], m = this.hedef(s?.tip === 'firlat' ? 9 : 2.6, nisan);
    if (nisan) p.yon = nisan;
    if (m) { const l = dist(m, p) || 1; p.yon = { x: (m.x - p.x) / l, y: (m.y - p.y) / l }; }
    this._hal('saldir'); p.sure = 1 / this.d.saldiriHizi; p.indi = false; p.yet = id; p.hedef = m; this.ev('savur', { id });
  }
  yetenek(id, nisan) {
    const h = this.h, p = this.p, s = SKILLS[id], l = h.skills[id] || 0;
    if (!l || s.tip === 'pasif' || (p.bekleme[id] || 0) > 0) return false;
    const mana = s.mana(l);
    if (h.mana < mana) { if (!(this._mu > this.t)) { this._mu = this.t + 1.2; this.ev('manaYok'); } return false; }
    h.mana -= mana; p.bekleme[id] = s.bekleme;
    if (s.tip === 'atilim') { if (nisan) p.yon = nisan; this._hal('atil'); p.dokunulmaz = Math.max(p.dokunulmaz, 0.1); p.kalan = s.mesafe; p.vurdu = new Set(); p.carpan = s.hasar(l); this.ev('atilim'); }
    else if (s.tip === 'ciglik') { h.etkiler = h.etkiler.filter(e => e.id !== id); h.etkiler.push({ id, ad: s.ad, kalan: s.sure(l), etki: s.etki(l) }); this.tazele(); this.ev('nara', { id, x: p.x, y: p.y }); }
    else if (s.tip === 'korku') { for (const m of this.mon) if (!m.olu && !m.boss && dist(m, p) < s.yaricap(l)) { m.korku = s.sure(l); m.hal = 'kovala'; } this.ev('nara', { id, x: p.x, y: p.y }); }
    else this._savur(id, nisan);
    return true;
  }
  _isabet() {
    const p = this.p, id = p.yet, s = id && SKILLS[id], l = this.h.skills[id] || 0;
    if (s?.tip === 'alan') { const r = s.yaricap(l); let n = 0; for (const m of this.mon) if (!m.olu && dist(m, p) - m.yaricap < r) { this.vur(m, s.hasar(l)); n++; } this.ev('kasirga', { x: p.x, y: p.y, r, n }); return; }
    if (s?.tip === 'firlat') { this.mermi.push({ x: p.x + p.yon.x * 0.5, y: p.y + p.yon.y * 0.5, vx: p.yon.x * s.hiz, vy: p.yon.y * s.hiz, bizim: true, tur: 'balta', carpan: s.hasar(l), delme: s.delme(l), kalan: 0.95, vurdu: new Set() }); return; }
    if (s?.tip === 'dalga') { for (let i = 1; i <= s.uzunluk; i++) { const x = p.x + p.yon.x * i, y = p.y + p.yon.y * i; if (!this.g.walk(Math.floor(x), Math.floor(y))) break; this.bolge.push({ x, y, r: 0.95, t: 0, gecik: i * 0.055, bizim: true, tur: 'yer', carpan: s.hasar(l), yavas: s.yavas(l), ortak: p.dalga || (p.dalga = new Set()) }); } p.dalga = null; return; }
    // Yakın vuruş: hedef kaçmadıysa ona, kaçtıysa önündeki yaydakilere.
    const menzil = s?.menzil || 1.55, ok = m => !m.olu && dist(m, p) - m.yaricap < menzil && this.g.los(p.x, p.y, m.x, m.y) && ((m.x - p.x) * p.yon.x + (m.y - p.y) * p.yon.y) / (dist(m, p) || 1) > 0.25;
    const m = p.hedef && ok(p.hedef) ? p.hedef : this.mon.filter(ok).sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (m) this.vur(m, s ? s.hasar(l) : 1, { sersem: s?.sersem?.(l) || 0 }); else this.ev('bosa', { x: p.x, y: p.y });
  }
  vur(m, carpan, { sersem = 0, yavas = 0, uzak = false } = {}) {
    const d = this.d, r = this.rng, krit = r.chance(d.kritik / 100);
    let fiz = r.range(d.hasar[0], d.hasar[1]) * carpan * (krit ? 2 : 1) * (1 + d.olum / 100);
    fiz *= 1 - armorCut(m.zirh, this.h.level); if (m.huy.includes('kalin')) fiz *= 0.8;
    const n = Math.max(1, Math.round(fiz + (d.ates + d.soguk) * carpan));
    if (d.canCalma) this.h.can = Math.min(d.can, this.h.can + Math.min(n, m.can) * d.canCalma / 100);
    if (d.soguk || yavas) m.yavas = Math.max(m.yavas, 1.6);
    if (sersem && !m.boss) m.sersem = Math.max(m.sersem, sersem * (m.rank === 'sıradan' ? 1 : 0.5));
    m.can -= n; m.vurulma = 0; this._uyan(m);
    this.ev('vurus', { x: m.x, y: m.y, n, krit, m });
    if (m.huy.includes('dikenli') && !uzak) this._yarala(Math.min(n * 0.15, d.can * 0.06), 'diken');
    if (m.huy.includes('atesli') && m.ozel <= 0) { m.ozel = 3.2; this._halka(m, 8, 'ates', 0.55); }
    if (m.can <= 0) this._oldu(m);
  }
  _oldu(m) {
    const h = this.h, r = this.rng, R = RANKS[m.rank]; m.olu = true; m.ht = 0; m.hal = 'olu';
    this.ev('oldu', { m, x: m.x, y: m.y });
    if (m.def.olunce === 'patla' || m.huy.includes('atesli')) this.bolge.push({ x: m.x, y: m.y, r: 1.5, t: 0, gecik: 0.65, hasar: this._zar(m) * 1.3, el: 'ates', tur: 'patla', kim: m });
    if (m.huy.includes('buzlu')) this._halka(m, 12, 'soguk', 0.6);
    if (m.cagrili) return;
    const fark = h.level - m.sev, xp = m.def.xp * xpOlcek(m.sev) * R.xp * (fark > 5 ? Math.max(0.05, 1 - (fark - 5) * 0.16) : 1), up = gainXp(h, xp);
    if (up) { this.tazele(); this.ev('seviye', { n: h.level }); }
    const q = m.boss ? 9 : R.ganimet * this.zor.sans, list = lootFor(r, m.sev, q, this.d.sans);
    if (m.boss) { list.push({ esya: drop(r, m.sev + 2, 9, this.d.sans, 'essiz') }, { esya: drop(r, m.sev + 2, 9, this.d.sans, 'nadir') }, { esya: drop(r, m.sev, 9, this.d.sans, 'nadir') }); this.ev('zafer', { m }); for (const o of this.mon) if (o.cagrili && !o.olu) { o.olu = true; o.ht = 0; } }
    if (m.hasim) { list.push({ altin: Math.round(h.hasim.altin * 1.5) + 20 }, { esya: drop(r, m.sev + 1, 6, this.d.sans, r.chance(0.12 + h.hasim.kez * 0.06) ? 'essiz' : 'nadir') }); this.ev('oc', { ad: m.ad }); h.hasim = null; }
    this.dok(m, list);
  }
  dok(o, list) {
    for (const e of list) {
      let x = o.x, y = o.y;
      for (let k = 0; k < 10; k++) { const a = this.rng.next() * 6.283, q = 0.35 + k * 0.09; if (this.g.free(o.x + Math.cos(a) * q, o.y + Math.sin(a) * q, 0.15)) { x = o.x + Math.cos(a) * q; y = o.y + Math.sin(a) * q; break; } }
      this.yer.push({ ...e, x, y, t: 0 }); if (e.esya) this.ev('dustu', { it: e.esya, x, y });
    }
  }
  _zar(m) { return this.rng.range(m.hasar[0], m.hasar[1]); }
  _halka(m, n, el, k) { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + this.t; this.mermi.push({ x: m.x, y: m.y, vx: Math.cos(a) * 5.2, vy: Math.sin(a) * 5.2, tur: el, el, hasar: this._zar(m) * k, kalan: 1.5, kim: m }); } this.ev('halka', { x: m.x, y: m.y, el }); }

  // Kahramanın aldığı hasar.
  yarala(n, el, kim) {
    const p = this.p; if (p.dokunulmaz > 0 || p.olu) return; if (kim) p.sonKim = kim;
    if (el && el !== 'fizik') n *= 1 - this.d.direnc / 100; else n *= 1 - armorCut(this.d.zirh, kim?.sev || this.sev);
    if (kim?.huy.includes('vampir')) kim.can = Math.min(kim.canM, kim.can + n * 2.5);
    if (el === 'soguk') p.yavas = 1.6;
    if (el === 'zehir') p.zehir = { hiz: n * 0.09, kalan: 4 };
    if (n > this.d.can * 0.13 && p.sersemKor <= 0 && p.hal !== 'atil') { p.sersem = 0.24; p.sersemKor = 1.1; this._hal('dur'); }
    this._yarala(n, el);
  }
  _yarala(n, el, sessiz) {
    const p = this.p; this.h.can -= n; if (!sessiz) this.ev('yara', { n: Math.max(1, Math.round(n)), el, x: p.x, y: p.y });
    if (this.h.can <= 0 && !p.olu) { const cal = this.h.altin - Math.floor(this.h.altin * 0.85); this._hasim(p.sonKim, cal); this.h.can = 0; p.olu = true; this._hal('ol'); this.h.olum++; this.h.altin = Math.floor(this.h.altin * 0.85); this.h.xp = Math.floor(this.h.xp * 0.9); this.h.etkiler = []; this.ev('olum'); }
  }
  _hasim(m, altin) {
    const h = this.h, H = h.hasim; if (!m || m.boss || m.cagrili || this.kat < 0) { if (H && H.kat === this.kat) H.altin += altin; return; }
    if (m.hasim && H) { H.kez++; H.altin += altin; this.ev('hasim', { ad: H.ad, yine: true }); return; }
    const r = this.rng, ad = m.rank === 'essiz' ? m.ad : r.pick(NAMES[0]) + r.pick(NAMES[1]) + ' ' + r.pick(NAMES[2]);
    h.hasim = { tur: m.tur, ad, kat: this.kat, zorluk: h.zorluk, kez: 1, altin }; this.ev('hasim', { ad });
  }
  iksir(k) {
    const h = this.h, p = this.p; if (p.iksirT > 0 || !h.iksir[k] || p.olu) return false;
    if (k === 'can' && h.can >= this.d.can || k === 'mana' && h.mana >= this.d.mana) return false;
    h.iksir[k]--; p.iksirT = 0.9;
    if (k === 'can') p.sifa = { hiz: this.d.can * 0.5 / 2.6, kalan: 2.6 }; else h.mana = Math.min(this.d.mana, h.mana + this.d.mana * 0.55);
    this.ev('iksir', { k }); return true;
  }

  _uyan(m) { if (m.suru.uyan) return; m.suru.uyan = true; if (m.hasim) this.ev('hasimGordu', { ad: m.ad, kez: this.h.hasim?.kez || 1 }); this.ev('uyandi', { m, x: m.x, y: m.y }); }
  _yuru(m, x, y, v) { const l = Math.hypot(x, y); if (l < 1e-4) return; m.yon = { x: x / l, y: y / l }; m.hal = 'yuru'; return this.g.move(m, x / l * v, y / l * v, m.boss ? 0.42 : 0.26); }
  _ai(m, dt) {
    const p = this.p, D = m.def, q = dist(m, p);
    m.ht += dt; m.vurulma += dt; m.bekle -= dt; m.ozel -= dt; m.yavas -= dt;
    if (m.sersem > 0) { m.sersem -= dt; if (m.hal === 'vur') m.hal = 'dur'; return; }
    const goruyor = q < D.gorus + 5 && this.g.los(m.x, m.y, p.x, p.y);
    if (!m.suru.uyan) { if (!p.olu && q < D.gorus && goruyor) this._uyan(m); else { m.hal = 'dur'; return; } }
    if (p.olu || q > 26) { m.hal = 'dur'; return; }
    const v = m.hiz * (m.yavas > 0 ? 0.55 : 1) * dt, ux = (p.x - m.x) / (q || 1), uy = (p.y - m.y) / (q || 1);
    if (m.korku > 0) { m.korku -= dt; this._yuru(m, -ux, -uy, v); return; }
    if (m.hal === 'vur') {
      if (!m.indi && m.ht >= m.vurSure) {
        m.indi = true;
        if (D.mermi) { const n = D.mermi.adet || 1, a0 = Math.atan2(uy, ux); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * 0.24; this.mermi.push({ x: m.x + Math.cos(a) * 0.4, y: m.y + Math.sin(a) * 0.4, vx: Math.cos(a) * D.mermi.hiz, vy: Math.sin(a) * D.mermi.hiz, tur: D.mermi.tur, el: D.element, hasar: this._zar(m), kalan: 1.8, kim: m }); } this.ev('buyu', { x: m.x, y: m.y }); }
        else if (q < D.menzil + 0.45) this.yarala(this._zar(m), m.huy.includes('buzlu') ? 'soguk' : D.element, m);
      }
      if (m.ht >= m.vurSure + 0.3) { m.hal = 'dur'; m.bekle = D.bekle * this.rng.range(0.8, 1.25) * (m.yavas > 0 ? 1.5 : 1); }
      return;
    }
    if (m.hal === 'sicra') { if (this.g.move(m, m.sx * 9.5 * dt, m.sy * 9.5 * dt, 0.26) || m.ht > 0.45 || q < 0.9) { m.hal = 'dur'; m.bekle = Math.min(m.bekle, 0.12); } return; }
    if (m.huy.includes('isinlanan') && m.can < m.canM * 0.6 && m.ozel <= 0) { m.ozel = 5; for (let k = 0; k < 12; k++) { const a = this.rng.next() * 6.283, x = p.x + Math.cos(a) * 3, y = p.y + Math.sin(a) * 3; if (this.g.free(x, y, 0.3) && this.g.los(p.x, p.y, x, y)) { this.ev('isinla', { x: m.x, y: m.y, x2: x, y2: y }); m.x = x; m.y = y; m.can += m.canM * 0.06; break; } } return; }
    const uzak = D.yz === 'uzak' || D.yz === 'cagiran';
    if (D.cagir && m.ozel <= 0 && goruyor && this.mon.filter(o => o.cagrili && !o.olu).length < 5) { m.ozel = 8.5; for (let i = 0; i < 2; i++) { const a = this.rng.next() * 6.283, x = m.x + Math.cos(a) * 1.2, y = m.y + Math.sin(a) * 1.2; if (this.g.free(x, y, 0.3)) this._spawn(MONSTERS[D.cagir], x, y, { tur: D.cagir, suru: { uyan: true }, cagrili: true }); } this.ev('cagir', { x: m.x, y: m.y }); }
    if (goruyor && q < D.menzil && m.bekle <= 0) { m.hal = 'vur'; m.ht = 0; m.indi = false; m.vurSure = D.vurus * (m.yavas > 0 ? 1.4 : 1); m.yon = { x: ux, y: uy }; return; }
    if (D.yz === 'atilgan' && goruyor && q > 2.2 && q < 4.6 && m.ozel <= 0) { m.ozel = this.rng.range(3, 5); m.hal = 'sicra'; m.ht = 0; m.sx = ux; m.sy = uy; m.yon = { x: ux, y: uy }; this.ev('sicra', { x: m.x, y: m.y }); return; }
    if (uzak && goruyor) { if (q < 3.4) this._yuru(m, -ux, -uy, v * 0.9); else if (q > D.menzil * 0.85) this._yuru(m, ux, uy, v); else { m.yan ??= this.rng.chance(0.5) ? 1 : -1; if (this._yuru(m, -uy * m.yan, ux * m.yan, v * 0.5)) m.yan *= -1; m.yon = { x: ux, y: uy }; } return; }
    if (goruyor && q < D.menzil * 0.8) { m.hal = 'dur'; m.yon = { x: ux, y: uy }; return; }
    const y = goruyor && q < 5 ? { x: ux, y: uy } : this.g.descend(this.akis, m.x, m.y) || (q < 2 ? { x: ux, y: uy } : null);
    if (y) this._yuru(m, y.x, y.y, v); else m.hal = 'dur';
  }
  _boss(m, dt) {
    const p = this.p, A = this.map.arena, q = dist(m, p), ux = (p.x - m.x) / (q || 1), uy = (p.y - m.y) / (q || 1);
    m.ht += dt; m.vurulma += dt; m.bekle -= dt; m.yavas -= dt;
    const pd = Math.hypot(p.x - A.x - 0.5, p.y - A.y - 0.5);
    if (!m.suru.uyan) { if (!p.olu && pd < A.r - 1) { this._uyan(m); m.bekle = 1.4; this.ev('bossBasladi', { m }); } return; }
    if (p.olu || pd > A.r + 7) { m.suru.uyan = false; m.can = m.canM; m.x = A.x + 0.5; m.y = A.y + 0.5; m.hal = 'dur'; m.evre = 0; for (const o of this.mon) if (o.cagrili) o.olu = true; this.ev('bossSifir'); return; }
    let e = 0; BOSS.evreler.forEach((x, i) => { if (m.can / m.canM <= x.can) e = i; });
    if (e !== (m.evre || 0)) { m.evre = e; m.bekle = 1; m.hal = 'dur'; this._halka(m, 18, 'ates', 0.6); this.ev('evre', { n: e, m }); return; }
    const E = BOSS.evreler[e], hz = E.hizla || 1;
    if (m.hal === 'savur') {
      if (!m.indi && m.ht > m.def.vurus / hz) { m.indi = true; this.ev('bossSavur', { x: m.x, y: m.y }); if (q < 2.9 && ux * m.yon.x + uy * m.yon.y > 0.1) this.yarala(this._zar(m), 'fizik', m); }
      if (m.ht > (m.def.vurus + 0.45) / hz) { m.hal = 'dur'; m.bekle = m.def.bekle / hz; } return;
    }
    if (m.hal === 'atil') {
      if (m.ht < 0.7 / hz) return;
      const vur = this.g.move(m, m.sx * 11 * dt, m.sy * 11 * dt, 0.42);
      if (q < 1.35 && !m.indi) { m.indi = true; this.yarala(this._zar(m) * 1.25, 'fizik', m); }
      if (vur || m.ht > 0.7 / hz + 0.7) { m.hal = 'dur'; m.bekle = 0.9 / hz; this.ev('sars', { g: 5 }); } return;
    }
    if (m.hal === 'buyu') { if (m.ht > 0.8 / hz) { m.hal = 'dur'; m.bekle = 1.1 / hz; this._bossBuyu(m); } return; }
    if (m.bekle <= 0) {
      const c = E.hamle.filter(k => k !== m.son && (k !== 'savur' || q < 2.6) && (k !== 'atil' || q > 2.6) && (k !== 'cagir' || this.mon.filter(o => o.cagrili && !o.olu).length < 4));
      if (c.length) {
        const k = this.rng.pick(c); m.son = k === 'savur' ? null : k; m.yon = { x: ux, y: uy }; m.ht = 0; m.indi = false; m.hamle = k;
        if (k === 'atil') { m.sx = ux; m.sy = uy; m.hal = 'atil'; this.ev('bossHazir', { x: m.x, y: m.y, dx: ux, dy: uy, sure: 0.7 / hz }); } else m.hal = k === 'savur' ? 'savur' : 'buyu';
        return;
      }
    }
    if (q > 1.7) { const y = this.g.los(m.x, m.y, p.x, p.y) ? { x: ux, y: uy } : this.g.descend(this.akis, m.x, m.y); if (y) this._yuru(m, y.x, y.y, m.hiz * hz * dt); } else { m.hal = 'dur'; m.yon = { x: ux, y: uy }; }
  }
  _bossBuyu(m) {
    const r = this.rng, p = this.p;
    if (m.hamle === 'halka') this._halka(m, 16, 'ates', 0.65);
    else if (m.hamle === 'cagir') { for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + r.next(), x = m.x + Math.cos(a) * 2.5, y = m.y + Math.sin(a) * 2.5; if (this.g.free(x, y, 0.3)) this._spawn(MONSTERS.kizilIskelet, x, y, { tur: 'kizilIskelet', suru: { uyan: true }, cagrili: true }); } this.ev('cagir', { x: m.x, y: m.y }); }
    else for (let i = 0; i < 8; i++) { const a = r.next() * 6.283, q = i ? r.range(0.8, 4.5) : 0; this.bolge.push({ x: p.x + Math.cos(a) * q, y: p.y + Math.sin(a) * q, r: 1.35, t: -i * 0.16, gecik: 1.05, hasar: this._zar(m) * 0.8, el: 'ates', tur: 'gok' }); }
  }
  _separate() {
    const a = this.mon; const p = this.p;
    for (let i = 0; i < a.length; i++) {
      const m = a[i]; if (m.olu || !m.suru.uyan || m.hal === 'sicra') continue;
      for (let j = i + 1; j < a.length; j++) { const o = a[j]; if (o.olu) continue; const dx = o.x - m.x, dy = o.y - m.y, r = m.yaricap + o.yaricap + 0.24, q = dx * dx + dy * dy; if (q >= r * r || q < 1e-6) continue; const l = Math.sqrt(q), k = (r - l) * 0.42 / l; if (!m.boss) this.g.move(m, -dx * k, -dy * k, 0.26); if (!o.boss) this.g.move(o, dx * k, dy * k, 0.26); }
      const dx = m.x - p.x, dy = m.y - p.y, l = Math.hypot(dx, dy), r = m.yaricap + 0.42; if (l < r && l > 1e-4 && !m.boss && p.hal !== 'atil') this.g.move(m, dx / l * (r - l) * 0.5, dy / l * (r - l) * 0.5, 0.26);
    }
  }
  _shots(dt) {
    const p = this.p;
    this.mermi = this.mermi.filter(s => {
      s.x += s.vx * dt; s.y += s.vy * dt; s.kalan -= dt;
      if (s.kalan <= 0 || !this.g.sight(Math.floor(s.x), Math.floor(s.y))) { this.ev('sondu', { x: s.x, y: s.y, tur: s.tur }); return false; }
      if (s.bizim) { for (const m of this.mon) if (!m.olu && !s.vurdu.has(m) && dist(m, s) < m.yaricap + 0.32) { s.vurdu.add(m); this.vur(m, s.carpan, { uzak: true }); if (s.delme-- <= 0) return false; } }
      else if (!p.olu && dist(p, s) < 0.42 && p.dokunulmaz <= 0) { this.yarala(s.hasar, s.el, s.kim); return false; }
      return true;
    });
  }
  _zones(dt) {
    const p = this.p;
    this.bolge = this.bolge.filter(z => {
      if ((z.t += dt) < z.gecik) return true;
      this.ev('patla', { x: z.x, y: z.y, r: z.r, tur: z.tur });
      if (z.bizim) { for (const m of this.mon) if (!m.olu && !z.ortak.has(m) && dist(m, z) < z.r + m.yaricap) { z.ortak.add(m); this.vur(m, z.carpan, { yavas: z.yavas, uzak: true }); } }
      else if (dist(p, z) < z.r) this.yarala(z.hasar, z.el, z.kim);
      return false;
    });
  }
  _pickup() {
    const h = this.h, p = this.p;
    this.yer = this.yer.filter(o => {
      if (o.esya || o.t < 0.35 || dist(o, p) > 1) return true;
      if (o.altin) { h.altin += o.altin; this.ev('altin', { n: o.altin, x: o.x, y: o.y }); return false; }
      if (h.iksir[o.iksir] >= MAX_IKSIR) return true;
      h.iksir[o.iksir]++; this.ev('iksirAl', { k: o.iksir }); return false;
    });
  }
  // Yakındaki etkileşim; dügme ekranda bunun adıyla görünür.
  yakin() {
    const p = this.p, M = this.map; let b = null, bs = 1.6;
    const bak = (o, tip, ad, r = 0) => { const q = dist({ x: o.x + (tip === 'esya' ? 0 : 0.5), y: o.y + (tip === 'esya' ? 0 : 0.5) }, p) - r; if (q < bs) { bs = q; b = { tip, o, ad }; } };
    for (const o of this.yer) if (o.esya) bak(o, 'esya', o.esya.ad, 0.2);
    for (const c of M.chests) if (!c.acik) bak(c, 'sandik', 'Sandığı aç');
    for (const c of M.shrines) if (!c.acik) bak(c, 'sunak', 'Sunağa dokun');
    for (const n of M.npc) bak(n, 'npc', n.ad);
    if (M.waypoint) bak(M.waypoint, 'gecit', 'Geçit taşı');
    if (this.kat < 0) bak(M.exit, 'cikis', 'Mezarlığa git'); else if (this.kat < FLOORS.length - 1) bak(M.exit, 'cikis', 'Aşağı in'); else if (this.boss.olu) bak(M.exit, 'cikis', 'Kampa dön');
    return b;
  }
  etkiles(b = this.yakin()) {
    if (!b || this.p.olu) return null; const h = this.h, r = this.rng;
    if (b.tip === 'esya') { if (!h.bag.add(b.o.esya)) { this.ev('cantaDolu'); return b; } this.yer.splice(this.yer.indexOf(b.o), 1); this.ev('aldi', { it: b.o.esya }); }
    else if (b.tip === 'sandik') { b.o.acik = true; const l = lootFor(r, this.sev, 2.4, this.d.sans); l.push({ altin: r.int(6, 14) * (1 + this.sev >> 1 || 1) }); if (r.chance(0.5)) l.push({ iksir: r.chance(0.65) ? 'can' : 'mana' }); this.dok({ x: b.o.x + 0.5, y: b.o.y + 0.5 }, l); this.ev('sandik', { x: b.o.x, y: b.o.y }); }
    else if (b.tip === 'sunak') { b.o.acik = true; const s = r.pick(SHRINES); if (s.iyiles) { h.can = this.d.can; h.mana = this.d.mana; } else h.etkiler.push({ id: s.ad, ad: s.ad, kalan: s.sure, etki: s.etki }); this.tazele(); this.ev('sunak', { ad: s.ad, x: b.o.x, y: b.o.y }); }
    return b;
  }
}
