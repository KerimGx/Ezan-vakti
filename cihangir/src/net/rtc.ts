/** İki cihaz arasında doğrudan veri kanalı. Tanışma mesajları şifreli odadan geçer; kurulamazsa oyun aracı sunucu üzerinden sürer. */
import type { Chan } from './wire';
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] };
export const hasRtc = () => typeof RTCPeerConnection !== 'undefined';
export class Rtc implements Chan {
  kind = 'rtc' as const; private pc: RTCPeerConnection | null = null; private dc: RTCDataChannel | null = null; private n = 0; private dead = false; private tm = 0 as any;
  constructor(public peer: string, private offer: boolean, private sig: (m: any) => void, private rx: (b: Uint8Array<ArrayBuffer>, c: Chan) => void, private onUp: (c: Chan) => void) { if (offer) void this.start(); }
  up() { return this.dc?.readyState === 'open'; }
  private mk() { this.drop(); const pc = this.pc = new RTCPeerConnection(ICE); pc.onconnectionstatechange = () => { if (pc === this.pc && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) this.again(); }; return pc; }
  private drop() { const p = this.pc; this.pc = null; if (this.dc) { this.dc.onclose = null; this.dc = null; } try { p?.close(); } catch { } }
  private bind(d: RTCDataChannel) { this.dc = d; d.binaryType = 'arraybuffer'; d.onopen = () => { clearTimeout(this.tm); this.n = 0; this.onUp(this); }; d.onmessage = e => this.rx(new Uint8Array(e.data as ArrayBuffer), this); d.onclose = () => { if (d === this.dc) this.again(); }; }
  private again() { this.drop(); clearTimeout(this.tm); if (!this.dead && this.offer && this.n < 6) this.tm = setTimeout(() => void this.start(), 4000 * (1 + this.n)); }
  /** adres adayları toplanana kadar (en çok 2 sn) bekle: tek mesajla tanışılır */
  private gather(pc: RTCPeerConnection) { return new Promise<void>(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 2000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }; }); }
  private async start() { if (this.dead) return; this.n++; try { const pc = this.mk(); this.bind(pc.createDataChannel('g', { ordered: true })); await pc.setLocalDescription(await pc.createOffer()); await this.gather(pc); if (pc !== this.pc) return; this.sig({ k: 'r', o: pc.localDescription!.sdp }); clearTimeout(this.tm); this.tm = setTimeout(() => { if (!this.up()) this.again(); }, 12000); } catch { this.again(); } }
  async signal(m: any) { try { if (typeof m.o === 'string' && !this.offer) { const pc = this.mk(); pc.ondatachannel = e => this.bind(e.channel); await pc.setRemoteDescription({ type: 'offer', sdp: m.o }); await pc.setLocalDescription(await pc.createAnswer()); await this.gather(pc); if (pc === this.pc) this.sig({ k: 'r', a: pc.localDescription!.sdp }); } else if (typeof m.a === 'string' && this.offer && this.pc?.signalingState === 'have-local-offer') await this.pc.setRemoteDescription({ type: 'answer', sdp: m.a }); } catch { this.again(); } }
  send(b: Uint8Array) { if (this.up()) try { this.dc!.send(b as Uint8Array<ArrayBuffer>); } catch { } }
  close() { this.dead = true; clearTimeout(this.tm); this.drop(); }
}
