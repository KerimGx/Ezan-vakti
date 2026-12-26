/**
 * Eşzamanlı oyun: herkes aynı simülasyonu çalıştırır, ağdan yalnız emirler geçer.
 * Kurucu emirleri adımlara dizer ve yayımlar; diğerleri aynı adımda aynı emri işler. Kopan oyuncu geri dönebilir,
 * kurucu giderse kalanlardan biri oyunu sürdürür.
 */
import { DT, type Game } from '../sim/sim'; import { type Cmd, exec, hostExec } from '../sim/cmd'; import type { Room } from './room'; import { b64, clean, unb64, unzip, zip } from './wire';
type Turn = [number, Cmd][]; const now = () => performance.now(); const CH = 42000;
export interface Status { t: string; d: string; b: [string, () => void][] }
export class Lock {
  g: Game | null = null; host: string; e = 1; log = new Map<number, Turn>(); have = 0; ready = false; go = false; pend: Turn = []; seqN = 0; out: [number, Cmd][] = []; cs: Record<number, number> = {}; ack: Record<number, number> = {}; gone = new Set<number>(); z = -1; wait: number[] = []; hostT = now(); tSend = 0; tAck = 0; still = true; hs = new Map<number, number>(); snap: { t: number; n: number; p: string[]; at: number } | null = null; snapOut: Record<string, { t: number; p: string[] }> = {}; sync = false; syncT = -1e9; fresh = false; load: { p: number; n: string }[] = []; loadT = now(); arr: number[] = []; waitT = 0; since: Record<number, number> = {}; electT = 0; dead = false; hs0: [number, number] | null = null; stats = { ds: 0, snaps: 0, stall: 0, hic: 0 }; hold = true; private holdT = 0; rej = new Set<number>(); byeP = new Set<number>(); zT = 0;
  onSnap: ((save: any) => void) | null = null; onSay: ((p: number, m: string) => void) | null = null; onPing: ((p: number, x: number, z: number) => void) | null = null; onInfo: ((m: string, bad: boolean) => void) | null = null; onLeave: (() => void) | null = null;
  /** pid: oyuncu sırasına göre cihaz kimliği ('' = yapay zekâ) */
  constructor(public room: Room, public pid: string[], public names: string[], public team: number[], public me: number, host: string) { this.host = host; }
  get isHost() { return this.host === this.room.id; } private hp() { return this.pid.indexOf(this.host); } nm(p: number) { return this.names[p] ?? 'Oyuncu'; }
  private men() { return this.pid.map((id, i) => ({ id, i })).filter(q => q.id && q.i !== this.me && !this.gone.has(q.i)); }
  attach(g: Game) { this.g = g; if (g.tick > this.have) this.have = g.tick; for (const p of this.men()) if (this.ack[p.i] === undefined) this.ack[p.i] = g.tick; this.ready = true; this.fresh = false; this.sync = false; this.snap = null; this.hs.clear(); this.hostT = now(); if (!this.isHost) this.sendAck(); }
  // ---- emirler ----
  cmd(c: Cmd) { if (this.dead || !this.g || this.g.over) return; if (this.isHost) { this.pend.push([this.me, JSON.parse(JSON.stringify(c))]); return; } this.out.push([++this.seqN, c]); this.sendAck(); }
  say(m: string) { const t = clean(m, 80); if (!t) return; this.room.send({ k: 'y', m: t }); this.onSay?.(this.me, t); } ping(x: number, z: number) { this.room.send({ k: 'w', x, z }); this.onPing?.(this.me, x, z); }
  pause(on: boolean) { if (this.isHost) { this.z = on ? this.me : -1; this.zT = now(); this.flush(true); } else { this.out.push([++this.seqN, ['pz', on ? 1 : 0]]); this.sendAck(); } }
  /** oyundan ayrıl: yerini yapay zekâ alır */ leave() { this.dead = true; }
  // ---- gelen paketler ----
  msg(from: string, m: any) {
    const p = this.pid.indexOf(from); if (p < 0 || this.dead) return; switch (m.k) {
      case 'c': if (this.isHost) this.fromClient(p, m); else if (+m.e > this.e) this.demote(from, +m.e); break;
      case 't': this.turns(from, p, m); break;
      case 'e': if (+m.e > this.e || (+m.e === this.e && m.p < this.hp() && !this.isHost)) { if (this.gone.has(p)) break; this.e = +m.e; this.host = from; this.hostT = now(); this.wait = []; this.z = -1; this.arr.length = 0; if (this.have > m.a) this.room.send({ k: 'u', e: this.e, f: m.a + 1, t: this.span(m.a + 1, Math.min(this.have, m.a + 600)) }, from); this.sendAck(); this.onInfo?.(`Oyunu artık ${this.nm(p)} yürütüyor`, false); } break;
      case 'u': if (this.isHost && +m.e === this.e && Array.isArray(m.t)) this.take(+m.f, m.t); break;
      case 'ds': if (this.isHost && this.g) void this.sendSnap(from, p); break;
      case 'sg': if (this.isHost && this.g) { const S = this.snapOut[from]; if (!S || S.t !== m.t) { if (!m.t || now() - (this.since[100 + p] ?? 0) > 2500) void this.sendSnap(from, p); } else for (const i of (Array.isArray(m.m) ? m.m : []).slice(0, 12)) if (S.p[i]) this.room.send({ k: 's', e: this.e, t: S.t, i, n: S.p.length, d: S.p[i] }, from); } break;
      case 's': if (from === this.host && !this.isHost && (this.sync || this.fresh)) this.chunk(m); break;
      case 'y': this.onSay?.(p, clean(m.m, 80)); break;
      case 'w': if (this.team[p] === this.team[this.me] && this.g) this.onPing?.(p, Math.max(0, Math.min(this.g.n, +m.x || 0)), Math.max(0, Math.min(this.g.n, +m.z || 0))); break;
      case 'x': this.bye(p); break;
    }
  }
  private bye(p: number) { if (this.gone.has(p)) return; this.byeP.add(p); if (this.isHost) { this.drop(p); this.onInfo?.(`${this.nm(p)} ayrıldı, yerini yapay zekâ aldı`, true); } else if (this.pid[p] === this.host) { this.hostT = 0; if (this.heir() === this.me) this.promote(); } }
  /** kurucu: oyuncunun yerini yapay zekâ alsın */
  drop(p: number) { if (this.gone.has(p)) return; this.gone.add(p); this.rej.delete(p); this.pend.push([-1, ['ai', p, 1]]); if (this.z === p) this.z = -1; }
  private fromClient(p: number, m: any) {
    const a = +m.a; if (Array.isArray(m.c) && Number.isInteger(m.b)) { let s = m.b as number; for (const c of (m.c as Cmd[]).slice(0, 60)) { if (s > (this.cs[p] ?? 0)) { this.cs[p] = s; if (Array.isArray(c)) { if (c[0] === 'pz') { this.z = c[1] ? p : -1; this.zT = now(); this.tSend = 0; } else if (!this.gone.has(p) && JSON.stringify(c).length < 9000) this.pend.push([p, c]); } } s++; } }
    if (Number.isInteger(a) && a >= 0 && a <= this.have) { if (!(a < (this.ack[p] ?? 0)) || this.rej.has(p)) this.ack[p] = a; } if (this.rej.has(p) && a >= (this.snapOut[this.pid[p]]?.t ?? 1e9)) { this.rej.delete(p); if (this.gone.has(p)) { this.gone.delete(p); this.byeP.delete(p); this.pend.push([-1, ['hu', p]]); this.onInfo?.(`${this.nm(p)} oyuna döndü`, false); } }
  }
  private take(f: number, t: any[]) { if (!Number.isInteger(f) || f > this.have + 1) return false; for (let i = 0; i < t.length && i < 2000; i++) if (f + i === this.have + 1) { this.log.set(++this.have, Array.isArray(t[i]) ? t[i] : []); } return true; }
  private turns(from: string, p: number, m: any) {
    if (+m.e < this.e || (this.isHost && +m.e === this.e)) return; if (this.gone.has(p) && from !== this.host) return; if (+m.e > this.e || from !== this.host) { if (this.isHost) { this.demote(from, +m.e); return; } this.e = +m.e; this.host = from; this.arr.length = 0; }
    this.hostT = now(); this.go = true; this.wait = Array.isArray(m.w) ? m.w : []; this.z = Number.isInteger(m.z) ? m.z : -1; const g = new Set<number>(Array.isArray(m.g) ? m.g : []); if (g.has(this.me) && !this.fresh && !this.sync) { this.resync(true); } g.delete(this.me); this.gone = g; if (this.fresh) return; const h0 = this.have; if (Array.isArray(m.t) && !this.take(+m.f, m.t)) { this.sendAck(); return; }
    const q = m.q?.[this.me]; if (Number.isInteger(q) && q > this.seqN) { this.out.forEach((o, i) => o[0] = q + 1 + i); this.seqN = q + this.out.length; } else if (Number.isInteger(q)) while (this.out.length && this.out[0][0] <= q) this.out.shift(); for (const k in m.q) this.cs[+k] = m.q[k]; if (this.have > h0) { this.arr.push(now() - this.have * DT * 1000); if (this.arr.length > 45) this.arr.shift(); } if (Array.isArray(m.h)) { this.hs0 = m.h; this.check(); }
  }
  private check() { const h = this.hs0; if (!h || this.sync || this.isHost) return; const m = this.hs.get(h[0]); if (m === undefined || m === h[1]) return; console.warn('eşzamanlama ayrıldı', h[0]); this.stats.ds++; this.resync(false); }
  private resync(back: boolean) { this.sync = true; this.syncT = now(); this.snap = null; this.hs0 = null; this.onInfo?.(back ? 'Oyuna dönülüyor…' : 'Oyun eşitleniyor…', false); this.room.send(back ? { k: 'hi', re: 1, a: 0 } : { k: 'ds' }, this.host); }
  private demote(to: string, e: number) { if (this.gone.has(this.pid.indexOf(to))) return; this.e = e; this.host = to; this.hostT = now(); this.pend = []; this.wait = []; this.z = -1; this.arr.length = 0; this.resync(true); }
  // ---- anlık görüntü ----
  /** dönen oyuncu: güncel durumu gönder */ rejoin(id: string) { const p = this.pid.indexOf(id); if (p >= 0 && this.isHost && this.g && now() - (this.since[100 + p] ?? -1e9) > 2500) { this.rej.add(p); if (this.z === p) this.z = -1; void this.sendSnap(id, p); } }
  private async sendSnap(id: string, p: number) { const g = this.g; if (!g) return; this.since[100 + p] = now(); const t = g.tick, s = JSON.stringify(g.save()); this.ack[p] = t; const d = b64(await zip(s)); const P: string[] = []; for (let i = 0; i < d.length; i += CH) P.push(d.slice(i, i + CH)); this.snapOut[id] = { t, p: P }; this.stats.snaps++; P.forEach((c, i) => this.room.send({ k: 's', e: this.e, t, i, n: P.length, d: c }, id)); }
  private chunk(m: any) { if (!Number.isInteger(m.n) || m.n < 1 || m.n > 400 || typeof m.d !== 'string') return; if (!this.snap || m.t > this.snap.t) this.snap = { t: m.t, n: m.n, p: [], at: 0 }; const S = this.snap; if (m.t !== S.t) return; S.p[m.i | 0] = m.d; S.at = now(); this.syncT = now(); let k = 0; for (let i = 0; i < S.n; i++) if (S.p[i]) k++; if (k < S.n) return; const t = S.t, d = S.p.join(''); this.snap = null; void unzip(unb64(d)).then(j => { if (this.dead) return; const s = JSON.parse(j); if (s.tick !== t) throw 0; this.log.clear(); this.have = t; this.hs.clear(); this.hs0 = null; this.arr.length = 0; this.stats.snaps++; this.onSnap?.(s); }).catch(e => { console.error('anlık görüntü bozuk', e); this.syncT = 0; }); }
  // ---- gönderme ----
  private span(a: number, b: number) { const o: (Turn | 0)[] = []; for (let i = a; i <= b; i++) { const t = this.log.get(i); o.push(t && t.length ? t : 0); } return o; }
  private flush(force = false) {
    const g = this.g; if (!g) return; const M = this.men(); const lag = M.filter(p => (this.ack[p.i] ?? 0) < this.have - 24); let a = this.have; for (const p of M) if (!lag.includes(p)) a = Math.min(a, this.ack[p.i] ?? 0); this.tSend = now(); const o = { k: 't', e: this.e, z: this.z, w: this.wait, g: [...this.gone], q: this.cs, h: this.hs0 };
    this.room.send({ ...o, f: a + 1, t: this.span(a + 1, this.have) }); for (const p of lag) if (force || now() - (this.since[200 + p.i] ?? 0) > 700) { this.since[200 + p.i] = now(); const f = (this.ack[p.i] ?? 0) + 1; this.room.send({ ...o, f, t: this.span(f, Math.min(this.have, f + 500)) }, p.id); }
  }
  private sendAck() { if (this.isHost || this.dead) return; this.tAck = now(); this.room.send({ k: 'c', e: this.e, a: this.sync || this.fresh || !this.ready ? -1 : this.have, x: this.g?.tick ?? 0, b: this.out[0]?.[0] ?? 0, c: this.out.slice(0, 40).map(o => o[1]) }, this.host); }
  private direct() { const M = this.men(); return M.length > 0 && M.every(p => this.room.via(p.id)?.direct); }
  // ---- zaman ----
  /** saniyede birkaç kez: onay, yeniden isteme, kopma denetimi */
  beat() {
    if (this.dead) return; const T = now(); if (this.isHost) {
      if (this.electT && T > this.electT) { this.electT = 0; this.go = true; } if (this.g && this.go && T - this.tSend > (this.z >= 0 || this.wait.length ? 450 : 900)) this.flush(); if (!this.g || !this.go) return; const w: number[] = []; for (const p of this.men()) { const P = this.room.peers.get(p.id), sil = P ? T - P.t : 1e9, lag = this.have - (this.ack[p.i] ?? 0); if (sil > 5000 || lag > (this.wait.includes(p.i) ? 12 : 45)) w.push(p.i); } if (w.length && !this.wait.length) this.waitT = T; this.wait = w; return;
    }
    if (this.fresh || this.sync) { if (T - this.syncT > 3500) { this.syncT = T; const S = this.snap; if (S && S.p.length) { const m: number[] = []; for (let i = 0; i < S.n; i++) if (!S.p[i]) m.push(i); this.room.send({ k: 'sg', t: S.t, m }, this.host); } else this.room.send({ k: 'hi', re: 1, a: 0 }, this.host); } }
    if (T - this.tAck > (this.out.length ? 350 : this.direct() ? 300 : 550)) this.sendAck(); if (this.byeP.has(this.hp()) && this.heir() === this.me && this.ready) this.promote();
  }
  /** kurucu kaybolursa oyunu kim sürdürür: bağlantısı süren en küçük sıradaki oyuncu */
  private heir() { const T = now(), h = this.hp(); for (let i = 0; i < this.pid.length; i++) { if (!this.pid[i] || i === h || this.gone.has(i) || this.byeP.has(i)) continue; if (i === this.me) return i; const P = this.room.peers.get(this.pid[i]); if (P && T - P.t < 6000) return i; } return this.me; }
  private promote() { if (this.isHost || !this.g) return; const old = this.hp(); this.e++; this.host = this.room.id; this.sync = false; this.go = false; this.wait = []; this.z = -1; this.ack = {}; for (const p of this.men()) if (p.i !== old) this.ack[p.i] = this.g.tick; const m = { k: 'e', e: this.e, p: this.me, a: this.have }; this.room.shout(m); this.drop(old); for (const [, c] of this.out) if (c[0] !== 'pz') this.pend.push([this.me, c]); this.out = []; const oth = this.men().length; this.electT = now() + (oth ? 1600 : 50); if (oth) setTimeout(() => { if (!this.dead) this.room.shout({ ...m, a: this.have }); }, 600); this.onInfo?.(`${this.nm(old)} ayrıldı; oyunu siz yürütüyorsunuz`, true); }
  private one(g: Game) { const t = g.tick + 1; for (const [p, c] of this.log.get(t) ?? []) { if (p < 0) hostExec(g, c); else exec(g, p, c); } g.update(); if (t % 50 === 0) { const h = g.hash(); this.hs.set(t, h); if (this.hs.size > 12) this.hs.delete(this.hs.keys().next().value!); if (this.isHost) this.hs0 = [t, h]; else this.check(); } }
  /** görüntü karesi başına çağrılır; biriken süreyi döndürür */
  step(dt: number, acc: number): number {
    const g = this.g; if (!g || this.dead) { this.still = true; return acc; } if (g.over) { this.still = false; if (this.isHost && now() - this.tSend > 500) this.flush(); return DT; }
    if (this.isHost) {
      if (!this.go || this.z >= 0 || this.wait.length) { this.still = true; return acc; } this.still = false; acc += Math.min(dt, .6); let n = 0, dirty = false; while (acc >= DT && n < 7 && !g.over) { const t = g.tick + 1; if (t > this.have) { this.log.set(t, this.pend); this.have = t; if (this.pend.length) dirty = true; this.pend = []; } this.one(g); acc -= DT; n++; } if (n && (dirty || g.over || now() - this.tSend > (this.direct() ? 90 : 190))) this.flush(); return Math.min(acc, DT);
    }
    const buf = this.have - g.tick; if (this.fresh || this.sync || !this.go) { this.still = true; return acc; } this.still = (this.z >= 0 || this.wait.length > 0) && buf <= 0; if (buf > 30) { const t0 = now(); while (g.tick < this.have - 3 && now() - t0 < 22 && !g.over) this.one(g); return 0; }
    let lo = 1e18, hi = -1e18; for (const a of this.arr) { if (a < lo) lo = a; if (a > hi) hi = a; } const jit = this.arr.length > 4 ? hi - lo : 200, want = Math.max(1.2, Math.min(9, jit / 100 + .7));
    // tampon bitince kısa bir kez bekle ve doldur; her karede takılıp ilerlemekten iyidir
    if (this.hold) { this.holdT ||= now(); if (buf >= want || this.z >= 0 || this.wait.length || now() - this.holdT > 900) { this.hold = false; this.holdT = 0; } else { this.stats.stall++; return Math.min(acc, DT); } }
    const over = buf - acc / DT - want; acc += Math.min(dt, .3) * (over > .8 ? 1 + Math.min(1.5, over * .1) : over < -.8 ? .93 : 1); let n = 0; while (acc >= DT && n < 6 && g.tick < this.have && !g.over) { this.one(g); acc -= DT; n++; } if (acc >= DT && !this.still) { this.stats.stall++; this.stats.hic++; this.hold = true; } return Math.min(acc, DT);
  }
  // ---- arayüz ----
  quality(): { ms: number; via: string } | null { let b: { ms: number; via: string } | null = null; for (const p of this.men()) { if (!this.isHost && p.id !== this.host) continue; const v = this.room.via(p.id); if (v && (!b || v.ms > b.ms)) b = v; } return b; }
  status(): Status | null {
    const T = now(), s = (t: number) => Math.max(0, Math.floor((T - t) / 1000)); if (this.fresh || this.sync) return { t: 'Oyun eşitleniyor…', d: this.snap ? `%${Math.round(this.snap.p.filter(Boolean).length / this.snap.n * 100)}` : 'Güncel durum bekleniyor', b: [] }; if (!this.go) return { t: 'Diğer oyuncular hazırlanıyor…', d: this.load.map(q => q.n).join(', '), b: this.isHost && this.load.length && T - this.loadT > 30000 ? [['Beklemeden başla', () => { for (const q of this.load) this.drop(q.p); }]] : [] };
    if (this.isHost) { if (this.z >= 0) return { t: this.z === this.me ? 'Oyunu duraklattınız' : `${this.nm(this.z)} oyunu duraklattı`, d: '', b: [['Sürdür', () => this.pause(false)]] }; if (this.wait.length) { const w = s(this.waitT), n = this.wait.map(p => this.nm(p)).join(', '); return { t: `${n} bekleniyor…`, d: `Bağlantı koptu ya da yetişmeye çalışıyor · ${w} sn`, b: w >= 8 ? [['Beklemeden sürdür', () => { for (const p of [...this.wait]) this.drop(p); this.wait = []; }]] : [] }; } return null; }
    const h = s(this.hostT), H = this.hp(); if (h >= 3) { const me = this.heir() === this.me; return { t: 'Bağlantı bekleniyor…', d: `${this.nm(H)} ile bağlantı kesildi · ${h} sn`, b: h >= 10 && me ? [['Onsuz sürdür', () => this.promote()]] : [] }; } if (this.z >= 0) return { t: this.z === this.me ? 'Oyunu duraklattınız' : `${this.nm(this.z)} oyunu duraklattı`, d: '', b: [['Sürdür', () => this.pause(false)]] }; const o = this.wait.filter(p => p !== this.me); if (o.length) return { t: `${o.map(p => this.nm(p)).join(', ')} bekleniyor…`, d: '', b: [] }; const buf = this.have - (this.g?.tick ?? 0); return buf > 30 ? { t: 'Oyuna yetişiliyor…', d: `${Math.ceil(buf / 10)} sn geride`, b: [] } : null;
  }
}
