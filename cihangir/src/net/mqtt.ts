/** Küçük MQTT 3.1.1 istemcisi (WebSocket üzerinden, QoS 0). Yalnız şifreli paket taşır. */
import type { Chan } from './wire';
export const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io/mqtt', 'wss://test.mosquitto.org:8081/mqtt'];
const T = new TextEncoder(); const str = (s: string) => { const b = T.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
function packet(h: number, ...parts: (number[] | Uint8Array)[]): Uint8Array<ArrayBuffer> { let n = 0; for (const p of parts) n += p.length; const l: number[] = []; let x = n; do { let d = x & 127; x >>= 7; if (x) d |= 128; l.push(d); } while (x); const o = new Uint8Array(1 + l.length + n); o[0] = h; o.set(l, 1); let i = 1 + l.length; for (const p of parts) { o.set(p, i); i += p.length; } return o; }
export class Mqtt implements Chan {
  kind = 'mqtt' as const; peer = ''; private ws: WebSocket | null = null; private ok = false; private n = 0; private dead = false; private tm = 0 as any; private kp = 0 as any; private buf = new Uint8Array(0); private at = 0;
  constructor(public url: string, private base: string, private id: string, private rx: (b: Uint8Array<ArrayBuffer>, c: Chan) => void, private onUp: (c: Chan) => void) { this.open(); }
  up() { return this.ok; }
  private open() {
    if (this.dead) return; clearTimeout(this.tm); let ws: WebSocket; try { ws = new WebSocket(this.url, ['mqtt']); } catch { this.again(); return; } this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0); this.tm = setTimeout(() => ws.close(), 9000);
    ws.onopen = () => ws.send(packet(0x10, str('MQTT'), [4, 2, 0, 60], str('c' + this.id + Math.random().toString(36).slice(2, 6)))); ws.onmessage = e => { if (ws === this.ws) this.feed(new Uint8Array(e.data as ArrayBuffer)); }; ws.onerror = () => { }; ws.onclose = () => { if (ws !== this.ws) return; this.ok = false; this.again(); };
  }
  private again() { clearInterval(this.kp); clearTimeout(this.tm); if (this.dead) return; if (Date.now() - this.at > 30000) this.n = 0; this.tm = setTimeout(() => this.open(), Math.min(10000, 700 * 2 ** this.n++)); }
  private feed(d: Uint8Array) {
    if (this.buf.length) { const b = new Uint8Array(this.buf.length + d.length); b.set(this.buf); b.set(d, this.buf.length); d = b; } let i = 0;
    while (i < d.length) { let n = 0, m = 1, j = i + 1, e = 128; while (e & 128) { if (j >= d.length) { this.buf = d.slice(i); return; } e = d[j++]; n += (e & 127) * m; m *= 128; if (m > 268435456) { this.ws?.close(); return; } } if (j + n > d.length) { this.buf = d.slice(i); return; } this.one(d[i], d.slice(j, j + n)); i = j + n; } this.buf = new Uint8Array(0);
  }
  private one(h: number, b: Uint8Array<ArrayBuffer>) { const t = h >> 4; if (t === 2) { if (b[1]) { this.ws?.close(); return; } this.ws?.send(packet(0x82, [0, 1], str(this.base + '/a'), [0], str(this.base + '/' + this.id), [0])); } else if (t === 9) { clearTimeout(this.tm); this.ok = true; this.at = Date.now(); clearInterval(this.kp); this.kp = setInterval(() => { if (this.ok) this.ws?.send(packet(0xc0)); }, 25000); this.onUp(this); } else if (t === 3) { const n = (b[0] << 8) | b[1]; this.rx(b.slice(2 + n + ((h >> 1) & 3 ? 2 : 0)), this); } }
  send(b: Uint8Array, to: string) { if (this.ok && this.ws?.readyState === 1) this.ws.send(packet(0x30, str(this.base + '/' + (to || 'a')), b)); }
  /** uyku sonrası hemen yeniden bağlan */
  wake() { if (!this.ok && !this.dead) { this.n = 0; this.ws && (this.ws.onclose = null); this.ws?.close(); this.open(); } }
  close() { this.dead = true; this.ok = false; clearInterval(this.kp); clearTimeout(this.tm); try { this.ws?.close(); } catch { } }
}
