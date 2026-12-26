// İki kişilik oda: aynı kodu yazan iki oyuncu buluşur. Hesap ve özel sunucu yok.
// Herkese açık aktarıcılar yalnızca şifreli paketleri taşır (anahtar oda kodundan türetilir); mümkünse iki cihaz WebRTC ile doğrudan konuşur.
import { Aktarici } from './mqtt.js';
/** 1: 1.x · 2: 2.0 (birlikte etkinlikler) · 3: 2.2.0 (cevher, emek, huy) · 4: 2.2.1 (herkes kendi seviyesiyle). Değişirse eski ve yeni oyunlar birbirini görür ama oynayamaz */
export const SURUM = 5,
  YAZI = '2.2.1',
  HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789',
  KODN = 6;
export const AKTARICILAR = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
  'wss://mqtt.eclipseprojects.io/mqtt',
  'wss://test.mosquitto.org:8081/mqtt',
];
const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const rs = n => {
  const L = crypto.getRandomValues(new Uint8Array(n * 4));
  let s = '';
  for (const b of L) {
    if (b >= 232) continue;
    s += HARF[b % 29];
    if (s.length === n) return s;
  }
  return s + rs(n - s.length);
};
export const yeniKod = () => rs(KODN),
  kodDuzelt = s =>
    [...String(s || '').toUpperCase()]
      .filter(c => HARF.includes(c))
      .join('')
      .slice(0, KODN),
  kodYaz = k => k.slice(0, 3) + ' ' + k.slice(3);
const enc = new TextEncoder(),
  dec = new TextDecoder();
async function anahtar(kod) {
  const h = await crypto.subtle.importKey('raw', enc.encode(kod), 'PBKDF2', false, ['deriveBits']),
    b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('yaren-oda-1'), iterations: 120000 }, h, 384));
  return {
    k: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']),
    konu: 'yrn1/' + [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''),
  };
}

export class Oda {
  /** ben: {ad, hr, cihaz}; olay: {durum(d), mesaj(d), ani(d), es(bilgi, yeni)} */
  constructor(kod, ben, olay, o = {}) {
    Object.assign(this, {
      kod,
      ben,
      olay,
      uc: o.uc || AKTARICILAR,
      rtcAc: o.rtc !== false,
      o: rs(10),
      es: null,
      durum: 'aciliyor',
      R: [],
      cikan: [],
      bek: 1,
      sira: 0,
      tut: new Map(),
      aniS: 0,
      aniG: 0,
      son: 0,
      rttD: 9999,
      deneme: 0,
      esV: 0,
      olcu: [],
      fark: 0,
    });
  }
  async ac() {
    if (!globalThis.crypto?.subtle) {
      this.d('destek');
      return;
    }
    try {
      const a = await anahtar(this.kod);
      this.K = a.k;
      this.konu = a.konu;
    } catch {
      this.d('destek');
      return;
    }
    if (this.bitti) return;
    this.t0 = Date.now();
    this.d('bekliyor');
    this.R = this.uc.map((u, i) =>
      Object.assign(
        new Aktarici(u, this.konu + '/+', {
          ac: r => {
            this.merhaba(r);
          },
          al: (k, v, r) => this.coz(k, v, r),
          kapandi: () => {},
        }),
        { no: i },
      ),
    );
    this.iv = setInterval(() => this.tik(), 250);
  }
  d(s) {
    if (this.durum === s) return;
    const e = this.durum;
    this.durum = s;
    this.olay.durum?.(s, e);
  }
  /** arkadaşın saatiyle bizimki arasındaki fark (ms): onun saati = Date.now() + fark. En kısa gidiş dönüşlü ölçüm geçerlidir */
  olc(q, s, t) {
    if (!Number.isFinite(s)) return;
    const L = this.olcu;
    L.push({ q, f: s - (t - q / 2), t });
    if (L.length > 14) L.shift();
    let b = L[0];
    for (const m of L) if (m.q + (t - m.t) / 2000 < b.q + (t - b.t) / 2000) b = m;
    this.fark = b.f;
    this.enaz = b.q;
  }
  /** art arda saat ölçümü (etkinlik başlamadan) */
  async saatOlc(n = 6, ara = 110) {
    for (let i = 0; i < n && !this.bitti; i++) {
      this.gonder({ k: 'q', t: Date.now() });
      await new Promise(r => setTimeout(r, ara));
    }
  }
  /** hiç aktarıcıya bağlanılamadı mı (internet yok ya da adres engelli) */
  get aktarici() {
    return this.R.filter(r => r.hazir).length;
  }
  get dogrudan() {
    return this.dc?.readyState === 'open';
  }
  get gecikme() {
    return Math.round(this.dogrudan ? this.rttD : Math.min(9999, ...this.R.filter(r => r.hazir).map(r => r.rtt)) / 1);
  }
  // --- paketler ---
  async sar(p) {
    const iv = crypto.getRandomValues(new Uint8Array(12)),
      c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.K, enc.encode(JSON.stringify(p)))),
      b = new Uint8Array(12 + c.length);
    b.set(iv);
    b.set(c, 12);
    return b;
  }
  /** yol: 'hep' bütün aktarıcılar · Aktarici · boş: en iyi yol */
  async gonder(p, yol) {
    if (this.bitti) return;
    p.o = this.o;
    if (this.es && !p.y) p.y = this.es.o;
    if (!yol && this.dogrudan) {
      try {
        this.dc.send(JSON.stringify(p));
        return;
      } catch {}
    }
    if (yol === 'hep' && this.dogrudan)
      try {
        this.dc.send(JSON.stringify(p));
      } catch {}
    let L;
    if (yol && yol !== 'hep') L = [yol];
    else {
      L = this.R.filter(r => r.hazir);
      if (!yol) {
        const t = Date.now(),
          iyi = L.filter(r => t - r.son < 9000).sort((a, b) => a.rtt - b.rtt)[0];
        if (iyi) L = [iyi];
      }
    }
    if (!L.length) return;
    const b = await this.sar(p);
    for (const r of L) r.yayinla(this.konu + '/' + this.o, b);
  }
  async coz(konu, v, r) {
    if (konu.endsWith('/' + this.o) || v.length < 29) return;
    let p;
    try {
      p = JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: v.slice(0, 12) }, this.K, v.slice(12))));
    } catch {
      return;
    }
    this.al(p, r);
  }
  merhaba(r, y) {
    const p = { k: 'm', v: SURUM, sy: YAZI, c: this.ben.cihaz, ad: this.ben.ad, hr: this.ben.hr, t: Date.now() };
    if (y) p.y = y;
    return this.gonder(p, r || 'hep');
  }
  al(p, r) {
    if (this.bitti || !p || typeof p !== 'object' || p.o === this.o) return;
    const t = Date.now();
    if (p.k === 'm') {
      if (p.v !== SURUM) {
        this.esV = +p.v || 0;
        if (!this.es) this.d('surum');
        return;
      }
      if (typeof p.o !== 'string') return;
      const E = this.es;
      if (E && p.o !== E.o) {
        if (p.c !== E.c && t - this.son < 12000) {
          if (!p.y || p.y === this.o) this.gonder({ k: 'd', y: p.o }, r);
          return;
        }
        if (p.y && p.y !== this.o) return;
        this.esle(p);
      } else if (!E) {
        if (p.y && p.y !== this.o) {
          this.yabanci = t;
          return;
        }
        this.esle(p);
      }
      if (r) r.son = t;
      this.canli(t);
      if (p.ad !== this.es.ad || p.hr !== this.es.hr) {
        this.es.ad = p.ad;
        this.es.hr = p.hr;
        this.olay.es?.(this.es, false);
      }
      this.gonder({ k: 'p', t: p.t, s: t }, r || undefined);
      return;
    }
    if (p.k === 'd' && p.y === this.o && !this.es) {
      this.d('dolu');
      return;
    }
    if (!this.es || p.o !== this.es.o || p.y !== this.o) return;
    if (r) r.son = t;
    this.canli(t);
    if (p.k === 'q') this.gonder({ k: 'p', t: p.t, s: t }, r || undefined);
    else if (p.k === 'p') {
      const q = t - p.t;
      if (q >= 0 && q < 20000) {
        this.olc(q, p.s, t);
        if (r) r.rtt = r.rtt > 9000 ? q : r.rtt * 0.7 + q * 0.3;
        else this.rttD = this.rttD > 9000 ? q : this.rttD * 0.7 + q * 0.3;
      }
    } else if (p.k === 'g') {
      if (p.n >= this.bek && p.n < this.bek + 400) this.tut.set(p.n, p.d);
      while (this.tut.has(this.bek)) {
        const d = this.tut.get(this.bek);
        this.tut.delete(this.bek++);
        this.teslim(d);
      }
      if (!this.at)
        this.at = setTimeout(() => {
          this.at = 0;
          this.gonder({ k: 'a', n: this.bek - 1 });
        }, 15);
    } else if (p.k === 'a') {
      while (this.cikan.length && this.cikan[0].n <= p.n) this.cikan.shift();
    } else if (p.k === 'u') {
      if (p.s > this.aniG) {
        this.aniG = p.s;
        try {
          this.olay.ani?.(p.d);
        } catch (e) {
          console.error(e);
        }
      }
    } else if (p.k === 'b') {
      this.rtcKapat();
      this.es = null;
      this.d('ayrildi');
    }
  }
  esle(p) {
    this.rtcKapat();
    this.es = { o: p.o, c: p.c, ad: p.ad, hr: p.hr };
    this.cikan = [];
    this.sira = 0;
    this.bek = 1;
    this.tut.clear();
    this.aniS = this.aniG = 0;
    this.olcu = [];
    this.fark = 0;
    this.deneme = 0;
    for (const r of this.R) r.son = 0;
    this.merhaba();
    this.olay.es?.(this.es, true);
    setTimeout(() => this.rtcBaslat(), 600);
  }
  canli(t) {
    this.son = t;
    if (this.durum !== 'bagli') this.d('bagli');
  }
  teslim(d) {
    if (d && d._ === 'rtc') {
      this.rtcAl(d);
      return;
    }
    try {
      this.olay.mesaj?.(d);
    } catch (e) {
      console.error(e);
    }
  }
  /** sıralı ve kayıpsız mesaj */
  yolla(d) {
    if (!this.es || this.bitti) return false;
    const m = { n: ++this.sira, d, t: Date.now(), c: 0 };
    this.cikan.push(m);
    this.gonder({ k: 'g', n: m.n, d });
    return true;
  }
  /** son iletinin üzerinden geçen süre (ms) */
  get sessiz() {
    return Date.now() - this.son;
  }
  /** kaybolabilir, yalnızca sonuncusu önemli mesaj (konum) */
  ani(d) {
    if (this.es && this.durum === 'bagli') this.gonder({ k: 'u', s: ++this.aniS, d });
  }
  tik() {
    const t = Date.now(),
      E = this.es;
    if (t - (this.mt || 0) > (E ? (this.durum === 'bagli' ? 2500 : 1500) : 1400)) {
      this.mt = t;
      this.merhaba();
    }
    if (!E) return;
    if (this.durum === 'bagli' && t - this.son > 9000) this.d('koptu');
    const rto = Math.max(600, Math.min(2500, this.gecikme * 2.5));
    for (const m of this.cikan.slice(0, 24))
      if (t - m.t > rto * Math.min(4, 1.5 ** m.c)) {
        m.t = t;
        m.c++;
        this.gonder({ k: 'g', n: m.n, d: m.d }, 'hep');
      }
    if (this.rtcAc && !this.dogrudan && this.durum === 'bagli' && this.deneme && this.deneme < 4 && t - this.rt > 25000) this.rtcBaslat();
  }
  uyan() {
    for (const r of this.R) r.durt();
    this.mt = 0;
  }
  // --- doğrudan bağlantı ---
  async rtcBaslat() {
    if (!this.rtcAc || this.bitti || !this.es || this.dogrudan || typeof RTCPeerConnection === 'undefined') return;
    this.deneme++;
    this.rt = Date.now();
    if (this.o > this.es.o) return;
    try {
      const no = this.deneme,
        pc = this.pcKur(no);
      this.dcKur(pc.createDataChannel('y'));
      await pc.setLocalDescription(await pc.createOffer());
      this.yolla({ _: 'rtc', no, s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
    } catch {
      this.rtcKapat();
    }
  }
  pcKur(no) {
    this.rtcKapat();
    const pc = (this.pc = new RTCPeerConnection({ iceServers: STUN }));
    this.pcNo = no;
    this.aday = [];
    pc.onicecandidate = e => {
      if (e.candidate && this.pc === pc) this.yolla({ _: 'rtc', no, i: e.candidate.toJSON() });
    };
    pc.onconnectionstatechange = () => {
      if (this.pc === pc && ['failed', 'closed'].includes(pc.connectionState)) this.rtcKapat();
    };
    return pc;
  }
  dcKur(dc) {
    this.dc = dc;
    dc.onmessage = e => {
      if (this.dc !== dc) return;
      let p;
      try {
        p = JSON.parse(e.data);
      } catch {
        return;
      }
      this.al(p, null);
    };
    dc.onopen = () => {
      if (this.dc === dc) {
        this.merhaba();
        this.olay.durum?.(this.durum, this.durum);
      }
    };
    dc.onclose = () => {
      if (this.dc === dc) {
        this.dc = null;
        this.rt = Date.now();
      }
    };
  }
  async rtcAl(d) {
    if (typeof RTCPeerConnection === 'undefined' || !this.rtcAc) return;
    try {
      if (d.s?.type === 'offer') {
        const pc = this.pcKur(d.no);
        this.rt = Date.now();
        this.deneme = Math.max(1, this.deneme);
        pc.ondatachannel = e => this.dcKur(e.channel);
        await pc.setRemoteDescription(d.s);
        await pc.setLocalDescription(await pc.createAnswer());
        this.yolla({ _: 'rtc', no: d.no, s: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } });
        for (const i of this.aday.splice(0)) await pc.addIceCandidate(i).catch(() => {});
      } else if (this.pc && d.no === this.pcNo) {
        if (d.s) {
          await this.pc.setRemoteDescription(d.s);
          for (const i of this.aday.splice(0)) await this.pc.addIceCandidate(i).catch(() => {});
        } else if (d.i) {
          if (this.pc.remoteDescription) await this.pc.addIceCandidate(d.i).catch(() => {});
          else this.aday.push(d.i);
        }
      }
    } catch {
      this.rtcKapat();
    }
  }
  rtcKapat() {
    const { pc, dc } = this;
    this.pc = this.dc = null;
    this.rttD = 9999;
    try {
      dc?.close();
    } catch {}
    try {
      pc?.close();
    } catch {}
  }
  async kapat() {
    if (this.bitti) return;
    if (this.es) {
      const p = this.gonder({ k: 'b' }, 'hep');
      await Promise.race([p, new Promise(r => setTimeout(r, 400))]);
    }
    this.bitti = true;
    clearInterval(this.iv);
    clearTimeout(this.at);
    await new Promise(r => setTimeout(r, 60));
    this.rtcKapat();
    for (const r of this.R) r.kapat();
    this.d('kapali');
  }
}
