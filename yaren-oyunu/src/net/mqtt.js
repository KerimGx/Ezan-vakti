// Küçük MQTT 3.1.1 istemcisi (WebSocket üzerinden, QoS 0): yalnızca odanın ihtiyacı olan kadarı
const enc = new TextEncoder(),
  dec = new TextDecoder();
const uz = n => {
  const b = [];
  do {
    let x = n % 128;
    n = (n / 128) | 0;
    b.push(n ? x | 128 : x);
  } while (n);
  return b;
};
const metin = s => {
    const b = enc.encode(s);
    return [b.length >> 8, b.length & 255, ...b];
  },
  paket = (bas, g) => {
    const u = uz(g.length),
      p = new Uint8Array(1 + u.length + g.length);
    p[0] = bas;
    p.set(u, 1);
    p.set(g, 1 + u.length);
    return p;
  };
export class Aktarici {
  /** ac(this): abonelik onaylandı · al(konu, Uint8Array, this) */
  constructor(url, abone, { ac, al, kapandi }) {
    Object.assign(this, { url, abone, ac, al, kapandi, hazir: false, dene: 0, rtt: 9999, son: 0, bitti: false });
    this.bagla();
  }
  bagla() {
    if (this.bitti) return;
    let w;
    this.hazir = false;
    try {
      w = this.w = new WebSocket(this.url, 'mqtt');
    } catch {
      return this.tekrar();
    }
    w.binaryType = 'arraybuffer';
    let buf = new Uint8Array(0);
    this.sure = setTimeout(
      () => {
        if (!this.hazir)
          try {
            w.close();
          } catch {}
      },
      9000 + Math.min(4, this.dene) * 5000,
    ); /* yavaş ağda her denemede biraz daha uzun bekle */
    w.onopen = () => {
      const id = 'yrn' + Math.random().toString(36).slice(2, 14);
      w.send(paket(0x10, [...metin('MQTT'), 4, 2, 0, 40, ...metin(id)]));
    };
    w.onmessage = e => {
      if (this.w !== w) return;
      const g = new Uint8Array(e.data),
        n = new Uint8Array(buf.length + g.length);
      n.set(buf);
      n.set(g, buf.length);
      buf = n;
      for (;;) {
        if (buf.length < 2) return;
        let L = 0,
          k = 1,
          i = 1;
        for (;;) {
          if (i >= buf.length) return;
          const b = buf[i++];
          L += (b & 127) * k;
          k *= 128;
          if (!(b & 128)) break;
          if (i > 4) {
            w.close();
            return;
          }
        }
        if (buf.length < i + L) return;
        this.oku(buf[0], buf.subarray(i, i + L));
        buf = buf.slice(i + L);
      }
    };
    w.onclose = w.onerror = () => {
      if (this.w !== w) return;
      this.w = null;
      clearTimeout(this.sure);
      clearInterval(this.nabiz);
      const v = this.hazir;
      this.hazir = false;
      if (v) this.kapandi?.(this);
      this.tekrar();
    };
  }
  tekrar() {
    if (this.bitti || this.zt) return;
    this.zt = setTimeout(
      () => {
        this.zt = 0;
        this.bagla();
      },
      Math.min(15000, 700 * 1.8 ** this.dene++),
    );
  }
  /** uygulama öne gelince beklemeden yeniden dene */
  durt() {
    if (this.bitti || this.hazir) return;
    this.dene = 0;
    if (this.zt) {
      clearTimeout(this.zt);
      this.zt = 0;
      this.bagla();
    }
  }
  oku(b, g) {
    const t = b >> 4;
    if (t === 2) {
      if (g[1] !== 0) {
        this.w.close();
        return;
      }
      this.w.send(paket(0x82, [0, 1, ...metin(this.abone), 0]));
      this.nabiz = setInterval(() => this.ham(new Uint8Array([0xc0, 0])), 20000);
    } else if (t === 9) {
      if (g[2] === 128) {
        this.w.close();
        return;
      }
      this.hazir = true;
      this.dene = 0;
      clearTimeout(this.sure);
      this.ac?.(this);
    } else if (t === 3) {
      const n = (g[0] << 8) | g[1],
        q = (b >> 1) & 3,
        i = 2 + n + (q ? 2 : 0);
      this.al?.(dec.decode(g.subarray(2, 2 + n)), g.slice(i), this);
    }
  }
  ham(p) {
    if (this.w?.readyState === 1) {
      try {
        this.w.send(p);
        return true;
      } catch {}
    }
    return false;
  }
  yayinla(konu, veri) {
    return this.hazir && this.ham(paket(0x30, [...metin(konu), ...veri]));
  }
  kapat() {
    this.bitti = true;
    clearTimeout(this.zt);
    clearTimeout(this.sure);
    clearInterval(this.nabiz);
    const w = this.w;
    this.w = null;
    this.hazir = false;
    try {
      w?.readyState === 1 && w.send(new Uint8Array([0xe0, 0]));
      w?.close();
    } catch {}
  }
}
