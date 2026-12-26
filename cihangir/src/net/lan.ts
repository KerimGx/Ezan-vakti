/** Aynı Wi‑Fi: Android tarafı odaları yerel ağda duyurur ve cihazları doğrudan bağlar; internet gerekmez. */
import { b64, type Chan, clean, CODE_AB, CODE_N, unb64 } from './wire';
interface Bridge { lanStart(topic: string, id: string, code: string, name: string): void; lanSend(id: string, d: string): void; lanStop(): void; lanScan(on: boolean): void }
const B = (): Bridge | null => { const a = (globalThis as any).Android; return a && typeof a.lanStart === 'function' ? a : null; };
export const hasLan = () => !!B(); export interface Near { code: string; name: string; id: string; t: number }
export class LanChan implements Chan { kind = 'lan' as const; on = true; constructor(public peer: string) { } up() { return this.on; } send(b: Uint8Array) { if (this.on) B()?.lanSend(this.peer, b64(b)); } close() { this.on = false; } }
export const lan = {
  near: new Map<string, Near>(), links: new Map<string, LanChan>(), rx: null as null | ((b: Uint8Array<ArrayBuffer>, c: Chan) => void), onUp: null as null | ((c: Chan) => void), onNear: null as null | (() => void),
  start(topic: string, id: string, code: string, name: string) { B()?.lanStart(topic, id, code, name); }, stop() { this.rx = this.onUp = null; for (const l of this.links.values()) l.on = false; this.links.clear(); B()?.lanStop(); }, scan(on: boolean) { if (!on) this.near.clear(); B()?.lanScan(on); },
  event(k: string, a: string, d: string) { if (k === 'up') { const c = new LanChan(a), o = this.links.get(a); if (o) o.on = false; this.links.set(a, c); this.onUp?.(c); } else if (k === 'down') { const c = this.links.get(a); if (c) { c.on = false; this.links.delete(a); } } else if (k === 'msg') { const c = this.links.get(a); if (c) this.rx?.(unb64(d), c); } else if (k === 'room') { try { const [code, name] = d.split('|').map(s => new TextDecoder().decode(unb64(s))); if (code.length !== CODE_N || [...code].some(c => !CODE_AB.includes(c))) return; const nw = !this.near.has(a); this.near.set(a, { code, name: clean(name) || 'Oda', id: a, t: Date.now() }); if (nw) this.onNear?.(); } catch { } } },
}; (globalThis as any).onLan = (k: string, a: string, d: string) => lan.event(k, a, d);
