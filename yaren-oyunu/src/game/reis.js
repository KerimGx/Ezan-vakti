// Reis motoru: büyük vuruş sayacı, evreler ve reise özel kurallar. Görüntüden bağımsızdır; tek kişilik (rules.js)
// ve çok kişilik (meydan.js) savaş aynı sınıfı kullanır. Rastgelelik yalnız m.r() ile çekilir, durum düz nesnededir (al/koy).
import { REIS, reisAdi } from '../data/reisler.js';
import { MOVES } from '../data/moves.js';
import { SPECIES } from '../data/species.js';
import { ELEM } from '../data/elements.js';
import { stats, nameOf } from './rules.js';
/** zorluğa göre büyük vuruşun gücü */
const BUYUK = [0.8, 1.35, 1.5];
/** vuruşları iki yuvaya birden dokunan görsel türler */
export const genis = m => m.an === 'dalga' || m.an === 'nefes';
const agirMi = (R, v) => v.k > 1 || v.n >= stats(R.m.c()).can * 0.2;
/**
 * Kurallar. kur: reis sahneye girince · tur: tur başı · al/ver: aldığı ve verdiği hasarın çarpanı (saf) · vuruldu: oyuncu vurunca
 * buyuk: büyük vuruştan sonra · evre: evre değişince · son: tur sonu · cip: kartta görünen küçük yazı
 */
const KURAL = {
  tas: {
    tur(R) {
      R.d.k = Math.min(3, R.d.k + 1);
    },
    hazir: R => R.d.k >= 3,
    async vuruldu(R, v) {
      if (R.d.k < 1 || !agirMi(R, v)) return;
      R.d.k--;
      await R.olay('Bir taş yuvarlandı!', 1, 'kir');
    },
    buyuk(R) {
      R.d.k = 0;
    },
    cip: R => ({ ic: 'tas', y: `Taş ${R.d.k}/3`, c: '#b08a62' }),
  },
  kristal: {
    async kur(R) {
      const L = [];
      for (const T of R.m.T()) for (const c of T) if (c.hp > 0) for (const id of c.mv) if (MOVES[id].pow && !L.includes(MOVES[id].el)) L.push(MOVES[id].el);
      R.d.el = L.length ? L[Math.floor(R.m.r() * L.length)] : 'isik';
      R.d.k = 4;
      await R.olay(`Kristal kalkan parladı. Rengi: <b>${ELEM[R.d.el].n}</b>`, 0, 'kur');
    },
    al: (R, m) => (R.d.k > 0 && m.el !== R.d.el ? 0.45 : 1),
    async vuruldu(R, v) {
      if (R.d.k <= 0) return;
      if (v.m.el === R.d.el) {
        R.d.k = 0;
        R.sersemlet();
        await R.olay('Kristal tek vuruşta kırıldı! {ad} sersemledi.', 1, 'kir');
      } else if (--R.d.k === 0) await R.olay('Kristal sonunda çatladı!', 1, 'kir');
    },
    buyuk: R => KURAL.kristal.kur(R),
    evre: R => KURAL.kristal.kur(R),
    cip: R => (R.d.k > 0 ? { ic: R.d.el, y: 'Kristal: ' + ELEM[R.d.el].n, c: ELEM[R.d.el].c } : null),
  },
  zirh: {
    kur(R) {
      R.d.k = 3;
      return R.olay('{ad} buz zırhını kuşandı!', 0, 'kur');
    },
    al: R => (R.d.k > 0 ? 0.6 : 1),
    async vuruldu(R, v) {
      if (R.d.k <= 0) return;
      R.d.k = v.m.el === 'koz' ? 0 : Math.max(0, R.d.k - (v.k > 1 ? 2 : 1));
      if (R.d.k) await R.olay('', 1, 'soy');
      else await R.olay(v.m.el === 'koz' ? 'Köz, buz zırhını eritti!' : 'Buz zırhı çatladı!', 1, 'kir');
    },
    evre: R => KURAL.zirh.kur(R),
    cip: R => (R.d.k > 0 ? { ic: 'kalkan', y: 'Buz zırhı ' + R.d.k, c: '#62b9ea' } : null),
  },
  karanlik: {
    async cok(R) {
      if (R.d.ok) return;
      R.d.ok = 1;
      await R.olay('Gece çöktü. Işığın dolmaz oldu!', 0, 'gece');
    },
    ver: R => (R.d.ok ? 1.1 : 1),
    async vuruldu(R, v) {
      if (!R.d.ok || (v.g !== 3 && v.m.el !== 'isik')) return;
      R.d.ok = 0;
      await R.olay('Işığın karanlığı dağıttı!', 1, 'safak');
    },
    buyuk: R => (R.d.e ? KURAL.karanlik.cok(R) : null),
    evre: R => KURAL.karanlik.cok(R),
    cip: R => (R.d.ok ? { ic: 'golge', y: 'Gece çöktü', c: '#5b3fa8' } : null),
  },
  korku: {
    ver: (R, m, S, c) => (c.st === 'urkek' || c.st === 'uyku' ? 1.35 : 1),
    cip: R => (R.m.K().some(h => h.c.st === 'urkek' || h.c.st === 'uyku') ? { ic: 'golge', y: 'Korkuyu kokladı', c: '#7a55c7' } : null),
  },
  yelken: {
    tur(R) {
      R.d.k = (R.d.k % 4) + 1;
    },
    al: R => (R.d.k > 2 ? 1.25 : 0.8),
    ver: R => (R.d.k > 2 ? 1.22 : 0.88),
    cip: R => (R.d.k > 2 ? { ic: 'yel', y: 'Yelken açık', c: '#d9674c' } : { ic: 'yel', y: 'Yelken toplu', c: '#3a93e0' }),
  },
  kok: {
    kur(R) {
      R.d.ok = 1;
    },
    async tur(R) {
      if (R.d.ok || --R.d.k > 0) return;
      R.d.ok = 1;
      await R.olay('{ad} yeniden kök saldı!', 0, 'kur');
    },
    async vuruldu(R, v) {
      if (!R.d.ok || v.k <= 1) return;
      R.d.ok = 0;
      R.d.k = 3;
      await R.olay('Kökler söküldü!', 1, 'kir');
    },
    evre(R) {
      R.d.ok = 1;
    },
    son: R => (R.d.ok ? R.iyiles(0.05) : null),
    cip: R => (R.d.ok ? { ic: 'yaprak', y: 'Kök saldı', c: '#56b04a' } : null),
  },
  nisan: {
    ver: (R, m, S, c) => (m.buyuk && R.d.hi != null && c.id !== R.d.hi ? 0.3 : 1),
    cip: R => {
      const h = R.d.tp && R.m.K().find(q => q.n === R.d.h);
      return h ? { ic: 'goz', y: 'Gözü: ' + nameOf(h.c), c: '#d9674c' } : null;
    },
  },
  ruzgar: {
    tur(R) {
      R.d.k = (R.d.k % 4) + 1;
    },
    al: R => (R.d.k > 2 ? 0.85 : 1.2),
    ver: R => (R.d.k > 2 ? 1.15 : 0.88),
    cip: R => (R.d.k > 2 ? { ic: 'yel', y: 'Rüzgâr ondan yana', c: '#d9674c' } : { ic: 'yel', y: 'Rüzgâr senden yana', c: '#2f9f7a' }),
  },
  kapi: {
    al: R => (R.d.tp || R.d.kap ? 0.25 : 1.25),
    async tur(R) {
      R.d.kap = !R.d.tp && R.d.s === 2 ? 1 : 0;
      if (R.d.kap) await R.olay('Taş kapı kapandı! Vuruşlar işlemiyor.', 0, 'kur');
      else if (R.d.tp) await R.olay('Kapı açılıyor!', 1, 'kir');
    },
    bekle: R => R.d.kap,
    cip: R => (R.d.tp || R.d.kap ? { ic: 'kapi', y: 'Kapı kapalı', c: '#8a6a4a' } : { ic: 'kapi', y: 'Kapı açık', c: '#2f9f7a' }),
  },
  horon: {
    ver: R => 1 + R.d.k * 0.08,
    async vuruldu(R, v) {
      if (v.g !== 3 || !R.d.k) return;
      R.d.k = Math.max(0, R.d.k - 2);
      await R.olay('Tempo bozuldu!', 1, 'kir');
    },
    son(R) {
      R.d.k = Math.min(5, R.d.k + 1);
    },
    cip: R => ({ ic: 'nota', y: 'Tempo ' + (R.d.k + 1), c: R.d.k > 2 ? '#d9674c' : '#e0a516' }),
  },
  alisik: {
    al: (R, m) => (m.el === R.d.el ? 0.72 : 1),
    vuruldu(R, v) {
      R.d.el = v.m.el;
    },
    cip: R => (R.d.el ? { ic: R.d.el, y: ELEM[R.d.el].n + ' vuruşuna alıştı', c: ELEM[R.d.el].d } : null),
  },
  animsa: {
    ver: R => 1 - R.d.k * 0.09,
    async vuruldu(R, v) {
      if (v.g !== 3 || R.d.k >= 4) return;
      R.d.k++;
      if (R.d.k === 4) {
        R.sersemlet();
        await R.olay('Aras durdu: "Fenerci... Sen benim <b>arkadaşımsın!</b>"', 1, 'safak');
      } else
        await R.olay(
          ['Aras gözlerini kırptı: "Bu ışık..."', 'Aras fısıldadı: "Gelincikler açmıştı..."', 'Aras gülümser gibi oldu: "İki fenerci..."'][R.d.k - 1],
          1,
          'safak',
        );
    },
    cip: R => ({ ic: 'can', y: `Anı ${R.d.k}/4`, c: '#e07a9c' }),
  },
  uyukla: {
    buyuk(R) {
      R.sersemlet();
    },
  },
  dogus: {
    async dus(R) {
      if (R.d.ok) return false;
      R.d.ok = 1;
      const c = R.m.c();
      c.hp = Math.round(stats(c).can * 0.3);
      c.st = null;
      c.stT = 0;
      await R.olay('{ad} küllerinden yeniden doğdu!', 0, 'dogus');
      return true;
    },
    cip: R => (R.d.ok ? null : { ic: 'koz', y: 'Küllerinden doğar', c: '#f2643d' }),
  },
  unut: {
    async tur(R) {
      if (R.d.t === 2) await KURAL.unut.unuttur(R);
      for (const h of R.m.K()) if (h.S.unut && --h.S.unut.s <= 0) await R.hatirlat(h);
    },
    async unuttur(R) {
      for (const h of R.m.K()) {
        let t = ['hamle', 'uyum', 'element'][Math.min(2, R.d.e)],
          id = null;
        if (t === 'hamle') {
          const L = h.c.mv.filter(x => MOVES[x].cost && MOVES[x].pow).sort((a, b) => MOVES[b].pow - MOVES[a].pow);
          id = L[0] || null;
          if (!id) t = 'uyum';
        }
        h.S.unut = { t, id, k: 0, s: 4 };
        await R.m.ev('unuttu', { R, h, t, id });
      }
    },
    evre: R => KURAL.unut.unuttur(R),
    async vurdu(R, v) {
      if (!v.sav) await KURAL.unut.unuttur(R);
    },
    cip: R => ({ ic: 'sis', y: ['Hareketleri unutturur', 'Uyumu unutturur', 'Elementi unutturur'][Math.min(2, R.d.e)], c: '#8d9ab8' }),
  },
};
/** oyuncunun yarenlerine Unutuş'un yaptığı: bu hareket şu an seçilebilir mi */
export const unuttu = (S, id) => !!S.unut && S.unut.t === 'hamle' && S.unut.id === id;
export class Reis {
  /** m: {r(), y (reisin yuvası), c() (reis), K() → [{c, S, n}] karşıdaki ayaktakiler, T() → takımlar, ev(t, d), buff(b), can(n), zor} */
  constructor(id, m) {
    this.id = reisAdi(id);
    this.q = REIS[this.id];
    this.kr = KURAL[this.q.kural] || {};
    this.m = m;
    this.d = { e: 0, t: 0, s: this.q.sayac || this.q.ilk || 2, tp: 0, x: 0, sr: 0, h: -1, hi: null, k: 0, el: '', ok: 0, kap: 0 };
    this.nt = null;
  }
  yaz(t) {
    return String(t || '').replace(/\{ad\}/g, nameOf(this.m.c()));
  }
  olay(t, iyi, ne) {
    return this.m.ev('kural', { R: this, yaz: this.yaz(t), iyi, ne });
  }
  sersemlet() {
    this.d.x = 1;
  }
  async iyiles(k) {
    const c = this.m.c(),
      M = stats(c).can,
      n = Math.min(M - c.hp, Math.round(M * k));
    if (n <= 0 || c.hp <= 0) return;
    c.hp += n;
    await this.m.can(n);
  }
  get ara() {
    let a = this.q.ara ?? 2;
    for (let i = 0; i < this.d.e; i++) a = this.q.evre[i].ara ?? a;
    return a;
  }
  /** büyük vuruş bir hareket gibi yürür */
  get buyuk() {
    const b = this.q.b;
    return { id: 'buyuk', n: b.n, el: b.el || SPECIES[this.m.c().sp].el[0], pow: Math.round(b.pow * BUYUK[this.m.zor ?? 1]), cost: 0, an: b.an, buyuk: 1, crit: -1 };
  }
  async gir() {
    await this.m.ev('reis', { R: this });
    await this.kr.kur?.(this);
  }
  hedefle() {
    const K = this.m.K();
    if (!K.length) return;
    const h = K[Math.floor(this.m.r() * K.length)];
    this.d.h = h.n;
    this.d.hi = h.c.id;
  }
  /** tur başı: bu tur reisin kesin bir işi varsa döner ({t:'buyuk'|'topla'|'bos'}), yoksa null (yapay zekâ seçer) */
  async tur() {
    const d = this.d,
      q = this.q;
    d.t++;
    await this.kr.tur?.(this);
    let p = null;
    d.sr = 0;
    if (d.x > 0) {
      d.x--;
      d.sr = 1;
      if (d.tp) {
        d.tp = 0;
        d.s = this.ara + 1;
      }
      p = { t: 'bos' };
      this.nt = { t: 'sersem' };
    } else if (this.kr.hazir) {
      if (this.kr.hazir(this)) p = this.vur();
    } else if (q.sayac) {
      if (--d.s <= 0) {
        d.s = q.sayac;
        p = this.vur();
      }
    } else if (d.tp) {
      d.tp = 0;
      d.s = this.ara + 1;
      p = this.vur(1);
    } else if (--d.s <= 0) {
      d.tp = 1;
      this.hedefle();
      p = { t: 'topla' };
      this.nt = { t: 'topla' };
    } else if (this.kr.bekle?.(this)) {
      p = { t: 'bos', kapali: 1 };
      this.nt = { t: 'bekle' };
    }
    if (!p) this.nt = null;
    return p;
  }
  vur(hazir) {
    const K = this.m.K();
    if (!hazir || !K.some(h => h.n === this.d.h)) this.hedefle();
    this.nt = { t: 'buyuk', h: this.d.h };
    return { t: 'buyuk', h: this.d.h };
  }
  /** büyük vuruş hâlâ yapılabilir mi (taşı düşen reis vuramaz) */
  get gecerli() {
    return !this.kr.hazir || this.kr.hazir(this);
  }
  /** yapay zekânın seçtiği olağan hareketi niyet olarak göster */
  niyet(a) {
    if (!this.nt && a?.t === 'move') this.nt = { t: 'hamle', id: a.id, h: a.h };
  }
  /** sayaçlı reislerde büyük vuruşa kalan tur (yoksa 0) */
  get kalan() {
    return this.q.sayac && this.nt?.t !== 'buyuk' ? this.d.s : 0;
  }
  /** reisin aldığı hasarın çarpanı */
  al(m) {
    return (this.kr.al?.(this, m) ?? 1) * (this.d.sr ? 1.25 : 1);
  }
  /** reisin verdiği hasarın çarpanı */
  ver(m, S, c) {
    const g = this.m.zor ? this.q.guc || 1 : 1;
    return (this.kr.ver?.(this, m, S, c) ?? 1) * (m.buyuk ? Math.min(1, g) : g);
  }
  /** evre eşiği tek vuruşta geçilemez: canın inebileceği en alt sınır */
  taban() {
    const v = this.q.evre?.[this.d.e];
    return this.q.kilit && v ? Math.floor(stats(this.m.c()).can * v.h) : 0;
  }
  /** v: {m, k, g, n, S, c} oyuncu reise vurdu */
  async vuruldu(v) {
    if (this.m.c().hp > 0) await this.kr.vuruldu?.(this, v);
  }
  /** v: {m, S, c, n: yuva, sav: savuşturdu mu} reis vurdu */
  async vurdu(v) {
    if (!v.m.buyuk) return;
    const e = this.q.b.ek;
    if (e && !v.sav && v.c.hp > 0) {
      if (e.isik && v.S.en > 0) {
        v.S.en = Math.max(0, v.S.en + e.isik);
        await this.m.ev('isikgitti', { R: this, h: v });
      }
      if (e.st && !v.c.st) await this.m.durum(v, e.st);
    }
    await this.kr.vurdu?.(this, v);
  }
  async buyukSon() {
    if (this.m.c().hp > 0) await this.kr.buyuk?.(this);
  }
  /** can değişti: evre atladı mı */
  async evre() {
    const c = this.m.c(),
      M = stats(c).can;
    while (c.hp > 0 && this.d.e < (this.q.evre?.length || 0) && c.hp <= M * this.q.evre[this.d.e].h + 0.5) {
      const v = this.q.evre[this.d.e++],
        y = this.m.y;
      for (const k in y.sg) y.sg[k] = Math.max(0, y.sg[k]);
      c.st = null;
      c.stT = 0;
      await this.m.ev('evre', { R: this, n: this.d.e, yaz: this.yaz(v.yaz) });
      if (v.self) await this.m.buff(v.self.guc ? { ...v.self, yet: v.self.guc } : v.self);
      await this.kr.evre?.(this);
    }
  }
  async tick() {
    if (this.m.c().hp > 0) await this.kr.son?.(this);
  }
  /** can bitti: reis yeniden doğar mı */
  async dus() {
    return this.kr.dus ? this.kr.dus(this) : false;
  }
  /** Işık tur sonunda dolar mı */
  get isikVar() {
    return !(this.q.kural === 'karanlik' && this.d.ok);
  }
  /** oyuncunun zamanlaması Unutuş'un sildiğini geri getirir */
  async zaman(h, g) {
    const u = h.S.unut;
    if (!u || g < 2) return;
    u.k += g - 1;
    if (u.k >= 2) await this.hatirlat(h);
  }
  async hatirlat(h) {
    const u = h.S.unut;
    if (!u) return;
    h.S.unut = null;
    await this.m.ev('hatirladi', { R: this, h, t: u.t, id: u.id });
  }
  cip() {
    return this.kr.cip?.(this) || null;
  }
  ozet() {
    const d = this.d;
    return [d.e, d.t, d.s, d.tp, d.x, d.h, d.k, d.el, d.ok].join('.');
  }
  al_() {
    return { d: { ...this.d }, nt: this.nt && { ...this.nt } };
  }
  koy(q) {
    Object.assign(this.d, q.d);
    this.nt = q.nt || null;
  }
}
