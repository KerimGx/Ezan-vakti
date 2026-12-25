// Birlikte etkinlikler: kayıt, davet, ortak saat, ileti, bekletme, sonuç, rövanş.
// Her etkinlik `etkinlik({...})` ile yazılır; bir oturum (Oturum) iki cihazda birlikte yürür. Çağıranın saati ortak saattir.
import * as THREE from 'three';
import { G } from '../../core.js';
import { S, save, ihramda, give } from '../state.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { ZONES, outer } from '../../world/zones.js';
import { HAVA } from '../../world/hava.js';
import { rng } from '../../world/kit.js';
import { h, icon, pic, root } from '../../ui/dom.js';
import { closeDialog, confirm, fade, toast } from '../../ui/hud.js';
import { sfx, sfxYa } from '../../audio.js';
import { dostVer } from './dostluk.js';
import { gorevIleri } from './hedef.js';
import { sonucAc, bekleAc, sozCubugu } from '../../ui/ikipanel.js';
export const ET = {},
  SIRA = [];
export const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  sayi = (v, a, b, y = a) => (Number.isFinite(v) ? cl(v, a, b) : y),
  dk = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`,
  sn = t => (t >= 60 ? `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}` : t.toFixed(2) + ' sn');
/**
 * e: {
 *   id, n (ad), ic (simge), renk, ozet (kart yazısı), uzun (açıklama), sure ('2 dk'), yer ('Kar meydanı')
 *   cagri      'yarışa' : "Ece yarışa çağrılıyor"
 *   secenek(A) → [{ k, n, L: [[değer, yazı, kapalıMı]] }]      ilk: varsayılan seçimler
 *   temiz(a)   → seçimlerin denetlenmiş hali | null
 *   oynanir(a) → '' | neden oynanamaz
 *   davet(a)   → "… çağırıyor" cümlesinin devamı
 *   veri(a)    → karşı tarafa giden kendi bilgim (isteğe bağlı)
 *   yuru: 1    → oyuncu etkinlikte serbestçe yürür (değilse kumanda kapalı)
 *   hazir(O) async, oyna(O) async → sonuç | null, kare(O, dt), sil(O)
 *   az: 1      → rekorda küçük olan iyidir;  rk(v) → rekor yazısı
 * }
 * sonuç: { kaz: 0|1|-1 (berabere)|undefined (iş birliği), oz: iki tarafta aynı çıkması gereken özet, deger, alt (rekor anahtarı), b, y, L: [[yazı, ben, o]], yildiz, pay, dost }
 */
export const etkinlik = e => {
  if (ET[e.id]) throw new Error('aynı etkinlik iki kez: ' + e.id);
  ET[e.id] = e;
  SIRA.push(e);
  return e;
};
const rid = () => Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 5);
/** iki oyuncuya da açık bölge mi (yol, iki ucu da görülmüşse açıktır) */
export const ortakBolge = z => {
  const o = outer(z),
    E = G.ark?.E,
    y = ZONES[o]?.yol;
  if (!ZONES[o]) return false;
  if (o === 'koy' || (S.fl['v_' + o] && (!E?.ac || E.ac.has(o)))) return true;
  return !!y && y.every(ortakBolge);
};
export function neden(e, a) {
  if (ihramda()) return 'İhramdasın. Umreni tamamlayınca oynarsınız.';
  if (F.W?.Z.id === 'mekke' || outer(F.zone) === 'mekke') return 'Mekke’de değil; diyarlardan birine dönünce oynarsınız.';
  if (!S.fl.starter) return 'Önce Nuri Dede’den ilk ottomonunu al.';
  return e.oynanir?.(a) || '';
}
export function kayit(id) {
  const o = (S.on = S.on || {});
  o.et = o.et || {};
  return (o.et[id] = o.et[id] || { oyn: 0, kaz: 0 });
}
export class Oturum {
  constructor(A, e, o) {
    Object.assign(this, {
      A,
      e,
      id: o.id,
      a: o.a,
      ben: o.ben,
      es: 1 - o.ben,
      sd: o.sd >>> 0,
      veri: o.veri || [],
      tur: 0,
      dinle: {},
      kuy: new Map(),
      bek: new Map(),
      cop: [],
      T0: null,
      fark: 0,
      dur: 0,
      don: 0,
      bitti: '',
      yur: 0,
      mesg: 0,
      durum: null,
      eylem: null,
    });
    this.rnd = rng(this.sd % 999983);
  }
  // ---------- saat ----------
  /** çağıranın saati (ms) */
  ortak() {
    return Date.now() + (this.ben ? this.fark : 0);
  }
  get hiz() {
    return this.A.hiz || 1;
  }
  /** etkinlik saati (sn): geri sayımda eksi, bekletilince durur */
  get t() {
    return this.T0 == null ? -9 : this.dur ? this.don : ((this.ortak() - this.T0) / 1000) * this.hiz;
  }
  // ---------- iletiler ----------
  /** sıralı ve kayıpsız */
  yolla(k, v) {
    return this.A.yolla({ t: 'e', i: this.id, r: this.tur, k, v });
  }
  al(m) {
    if (m.i !== this.id || typeof m.k !== 'string') return;
    const { k, v } = m;
    if (IC[k]) {
      IC[k].call(this, v, m.r);
      return;
    }
    if (m.r !== this.tur) return;
    const f = this.dinle[k];
    if (f) {
      try {
        f(v);
      } catch (e) {
        console.error(e);
      }
      return;
    }
    const b = this.bek.get(k);
    if (b) {
      this.bek.delete(k);
      b(v ?? 0);
      return;
    }
    const L = this.kuy.get(k) || [];
    if (L.length < 200) L.push(v ?? 0);
    this.kuy.set(k, L);
  }
  /** iletiyi karşıla; önceden gelenler de verilir */
  karsila(k, f) {
    this.dinle[k] = f;
    const L = this.kuy.get(k);
    this.kuy.delete(k);
    for (const v of L || [])
      try {
        f(v);
      } catch (e) {
        console.error(e);
      }
  }
  /** tek ileti bekle; süre dolar ya da etkinlik biterse null */
  bekle(k, s = 30) {
    const L = this.kuy.get(k);
    if (L?.length) return Promise.resolve(L.shift());
    if (this.bitti) return Promise.resolve(null);
    return new Promise(r => {
      const f = v => {
          clearTimeout(z);
          r(v);
        },
        z = setTimeout(() => {
          if (this.bek.get(k) === f) this.bek.delete(k);
          r(null);
        }, s * 1000);
      this.bek.set(k, f);
    });
  }
  // ---------- akış ----------
  async calis() {
    const A = this.A;
    A.et = this;
    A.kilit = 1;
    this.kontrol();
    closeDialog();
    F.hud?.stop();
    root().classList.add('etkde');
    F.yon = null;
    this.el = h('div', 'etk et-' + this.e.id);
    root().append(this.el);
    this.yer0 = { z: F.zone, x: F.p.x, zz: F.p.z, ry: F.ry };
    try {
      for (;;) {
        await this.hazirlik();
        if (this.bitti) break;
        await this.sifir;
        if (this.bitti) break;
        const r = await Promise.race([this.e.oyna(this), this.son]);
        if (this.bitti || !r) break;
        const y = await this.sonuc(r);
        if (y !== 'yine' || this.bitti) break;
        await fade(1);
        this.temizle();
      }
    } catch (e) {
      console.error(e);
      this.kes('hata');
    } finally {
      await this.kapat();
    }
  }
  async hazirlik() {
    this.T0 = null;
    this.dur = 0;
    this.sonda = 0;
    this.ilk = 0;
    this.sayi = 9;
    this.fine = null;
    this.rnd = rng((this.sd + this.tur * 7919) % 999983);
    this.sifir = new Promise(r => (this.sifirR = r));
    this.son = new Promise(r => (this.bit = r));
    const olc = this.A.oda?.saatOlc(8, 120);
    await this.e.hazir?.(this);
    await olc;
    if (this.bitti) return;
    this.yolla('hz', 1);
    const P = setTimeout(() => (this.prd = bekleAc(`${this.A.ad} hazırlanıyor...`, () => this.kes('ben'))), 1500);
    const m = await this.bekle('hz', 75);
    clearTimeout(P);
    this.prd?.kapat();
    this.prd = null;
    if (m == null) {
      this.kes('gelmedi');
      return;
    }
    const o = this.A.oda;
    if (!this.ben) {
      const T = Date.now() + (this.e.saysiz ? 100 : 3450 / this.hiz) + Math.min(1500, o?.gecikme || 300);
      this.yolla('t0', T);
      this.T0 = T;
    } else {
      this.fark = o?.fark || 0;
      const T = await this.bekle('t0', 30);
      if (!Number.isFinite(T)) {
        this.kes('gelmedi');
        return;
      }
      this.T0 = cl(T, this.ortak() - 2e4, this.ortak() + 2e4);
    }
    F.hud?.visible(!!this.e.yuru);
    await fade(0);
  }
  /** her kare (F.update içinden) */
  her(dt) {
    if (this.bitti) return;
    const t = this.t;
    if (this.T0 != null && !this.dur && !this.sonda) {
      if (t < 0) {
        const n = Math.ceil(-t);
        if (n < this.sayi && n <= 3 && !this.e.saysiz) {
          this.sayi = n;
          this.buyuk(n, 0.8);
          sfxYa('geri3', 'sira');
        }
      } else if (!this.ilk) {
        this.ilk = 1;
        if (!this.e.saysiz) {
          this.buyuk(this.e.basYazi || 'Başla!', 0.9);
          sfxYa('basla', 'unlem');
        }
        this.yur = this.e.yuru ? 1 : 0;
        this.sifirR();
      }
    }
    this.kontrol();
    if (!this.dur) this.e.kare?.(this, dt, t);
  }
  /** kumanda açık mı */
  kontrol() {
    const ac = this.yur && !this.dur && !this.bitti && !this.sonda;
    if (ac && this.mesg) {
      F.busy--;
      this.mesg = 0;
    } else if (!ac && !this.mesg) {
      F.busy++;
      this.mesg = 1;
      F.hud?.stop();
    }
  }
  yakin() {
    const e = !this.dur && !this.sonda && this.eylem?.();
    return e ? { t: e.t, ic: e.ic, et: e.et } : null;
  }
  // ---------- bekletme ----------
  gozle() {
    if (this.bitti || this.T0 == null || this.sonda) return;
    const A = this.A,
      o = A.oda,
      s = Date.now(),
      kotu = document.hidden || !A.bagli || o.sessiz > 3800 || A.E?.dur === 5;
    if (!this.dur) {
      if (kotu) this.durakla(1);
      return;
    }
    if (kotu) {
      this.iyi = 0;
      this.dev = null;
      this.prd?.yaz(document.hidden ? '' : `${A.ad} bekleniyor...`);
    } else {
      this.iyi = this.iyi || s;
      if (s - this.iyi > 500 && s - (this.hz2 || 0) > 1400) {
        this.hz2 = s;
        this.yolla('hz2', this.don);
      }
      if (!this.ben && this.eh && s - this.eh.z < 4000 && !this.dev && s - this.iyi > 500) {
        const v = { t: Math.max(this.don, this.eh.t), at: s + 1700 + Math.min(1500, o.gecikme) };
        this.yolla('dvm', v);
        this.devam(v);
      }
    }
    if (this.dev && this.ortak() >= this.dev.at) {
      this.dur = 0;
      this.T0 = this.dev.at - (this.dev.t * 1000) / this.hiz;
      this.dev = this.eh = null;
      this.prd?.kapat();
      this.prd = null;
      this.buyuk('Devam!', 0.8);
      sfx('unlem');
      this.e.devam?.(this);
    } else if (s - this.durZ > 45000) this.kes('sure');
  }
  durakla(yolla) {
    if (this.dur || this.T0 == null || this.sonda) return;
    this.don = this.t;
    this.dur = 1;
    this.durZ = Date.now();
    this.iyi = this.hz2 = 0;
    this.dev = null;
    if (yolla) this.yolla('dur', 1);
    this.kontrol();
    this.prd = bekleAc(`${this.A.ad} bekleniyor...`, () => this.kes('ben'));
    this.e.durdu?.(this);
  }
  devam(v) {
    this.dev = v;
    this.prd?.yaz('Devam ediyorsunuz...');
  }
  // ---------- bitiş ----------
  kes(s, sessiz) {
    if (this.bitti) return;
    this.bitti = s;
    if (!sessiz) this.yolla('cik', 1);
    for (const b of [...this.bek.values()]) b(null);
    this.bek.clear();
    this.sifirR?.();
    this.bit?.(null);
    this.sonK?.();
    this.prd?.kapat();
    this.prd = null;
  }
  async cikSor() {
    if (this.soru || this.sonda || this.bitti) return;
    this.soru = 1;
    if (await confirm('Etkinlikten çıkmak istiyor musun? Arkadaşın da çıkar.', 'Çık', 'Oynayalım')) this.kes('ben');
    this.soru = 0;
  }
  async sonuc(r) {
    const A = this.A,
      e = this.e,
      oz = JSON.stringify(r.oz ?? null);
    this.sonda = 1;
    this.by?.remove();
    this.kontrol();
    this.eylem = null;
    this.yolla('oz', oz);
    const m = await this.bekle('oz', 14),
      fark = m != null && m !== oz;
    if (fark) console.warn('sonuç tutmadı', oz, m);
    if (this.bitti && m == null) return null;
    const K = kayit(e.id);
    let rekor = 0,
      dost = 0,
      pay = 0;
    if (!fark) {
      K.oyn++;
      if (r.kaz === this.ben) K.kaz++;
      if (Number.isFinite(r.deger)) {
        const iyi = (y, x) => x == null || (e.az ? y < x : y > x);
        if (r.alt) {
          K.rk = K.rk || {};
          if (iyi(r.deger, K.rk[r.alt])) {
            rekor = K.rk[r.alt] == null ? 0 : 1;
            K.rk[r.alt] = r.deger;
          }
        }
        if (iyi(r.deger, K.rekor)) {
          if (!r.alt && K.rekor != null) rekor = 1;
          K.rekor = r.deger;
        }
      }
      if (r.pay) {
        pay = Math.round(r.pay * (A.gunluk('e') > 12 ? 0.25 : 1));
        S.money += pay;
      }
      dost = dostVer(r.dost ?? 12, e.id);
      for (const [k, n] of r.ek || []) give(k, n);
      r.odul?.();
      gorevIleri();
      save();
      F.hud?.refresh();
    }
    if (!fark && r.kaz !== undefined) sfx(r.kaz === this.ben ? 'gorev' : 'selam');
    else if (!fark) sfx('gorev');
    this.yolla('sn', 1);
    return new Promise(z => {
      this.sonK = () => {
        this.sonE?.kapat();
        z(null);
      };
      this.sonE = sonucAc(this, { ...r, fark, rekor, dost, pay, K }, y => {
        this.kendi = y;
        this.yolla(y ? 'yine' : 'bit', 1);
        if (!y) {
          this.bitti = this.bitti || 'tamam';
          this.sonE.kapat();
          z(null);
        } else this.yineBak();
      });
      this.yineZ = z;
      this.sonE.es(this.esY);
    });
  }
  /** iki taraf da rövanş dediyse çağıran yeni turu açar */
  yineBak() {
    if (!this.kendi || !this.esY || this.ben) return;
    const sd = (Math.random() * 2 ** 31) | 0;
    this.yolla('yeni', sd);
    this.yeni(sd);
  }
  yeni(sd) {
    this.tur++;
    this.sd = sd >>> 0;
    this.kendi = this.esY = this.ilk = 0;
    this.T0 = null;
    this.kuy.clear();
    this.dinle = {};
    this.sonE?.kapat();
    this.sonK = null;
    this.yineZ?.('yine');
  }
  /** tur bitince kaldırılacaklar */
  sil(f) {
    this.cop.push(f);
  }
  temizle() {
    try {
      this.e.sil?.(this);
    } catch (e) {
      console.error(e);
    }
    for (const f of this.cop.splice(0).reverse())
      try {
        f();
      } catch (e) {
        console.error(e);
      }
    this.el?.replaceChildren();
    this.dinle = {};
    this.ust = null;
    this.durum = null;
    this.eylem = null;
    this.yur = 0;
    this.A.sabit = null;
    this.A.gizli = 0;
  }
  async kapat() {
    const A = this.A,
      y = this.yer0,
      n = this.bitti,
      tas = F.zone !== y.z || F.gecici || this.tasindi;
    this.bitti = n || 'tamam';
    this.prd?.kapat();
    this.sonE?.kapat();
    this.sc?.remove();
    if (tas) await fade(1);
    this.temizle();
    if (this.zor0 !== undefined) HAVA.zor = this.zor0;
    if (tas) {
      if (F.zone !== y.z || F.gecici) await F.load(y.z, { x: y.x, z: y.zz, ry: y.ry }, { nofade: 1, stay: 1, noenter: 1 });
      else yerles(y.x, y.zz, y.ry);
    }
    F.camFix = null;
    this.el.remove();
    root().classList.remove('etkde');
    A.et = null;
    A.kilit = 0;
    if (this.mesg) {
      F.busy--;
      this.mesg = 0;
    }
    F.grace = 2.6;
    F.kapiT = 1.5;
    F.setFollow();
    F.refresh();
    F.hud?.visible(true);
    F.hud?.refresh();
    F.muzik();
    await fade(0);
    const t =
      n === 'ayrildi'
        ? `${A.adSon || A.ad} ayrıldı, etkinlik yarım kaldı.`
        : n === 'vazgecti'
          ? `${A.ad} etkinlikten çıktı.`
          : n === 'sure' || n === 'gelmedi'
            ? 'Bağlantı geri gelmedi, etkinlik yarım kaldı.'
            : n === 'hata'
              ? 'Bir aksilik oldu, etkinlik yarım kaldı.'
              : '';
    if (t) toast(t, icon('dost'), 'hayir');
    this.sonu?.();
  }
  // ---------- yardımcılar ----------
  /** etkinlik sahnesine geç (kayıttaki yer değişmez); ekran kapalı kalır, hazır olunca açılır */
  async git(z, at, o = {}) {
    await fade(1);
    /* hava kayıttaki güne göredir: iki ekranda aynı olsun diye etkinlik boyunca sabit */
    if (this.zor0 === undefined) this.zor0 = HAVA.zor || null;
    HAVA.zorla(...(this.e.hava?.(this.a) || ['acik', 0]), true);
    if (F.zone !== z || !F.gecici || o.yeni) await F.load(z, { ...at }, { nofade: 1, stay: 1, noenter: 1, nosave: 1, gecici: 1, lit: 1 });
    else yerles(at.x, at.z, at.ry);
    F.hud?.visible(false);
    this.sakin(o);
    this.tasindi = 1;
  }
  /** yabaniler ve yoldaş etkinliğe karışmasın */
  sakin(o = {}) {
    for (const w of F.wild) F.drop(w);
    F.wild = [];
    F.groups = [];
    if (!o.yoldas && F.follow) {
      F.W.scene.remove(F.follow.a);
      F.follow.a.dispose();
      F.follow = null;
    }
  }
  /** ortada kocaman yazı */
  buyuk(t, s = 1.2, c = '') {
    this.by?.remove();
    const e = (this.by = h('div', 'etb ' + c + (String(t).length > 11 ? ' uzy' : ''), String(t)));
    root().append(e);
    setTimeout(() => e.remove(), s * 1000);
  }
  /** üst çubuk: ben, süre, arkadaş */
  ustKur(o = {}) {
    const k = (hr, c) => {
      const b = h('b', '', '0');
      return [h('div', 'ety ' + c, pic((hr || 'hero1').slice(0, 5), 'disc'), b), b];
    };
    const [e1, b1] = k(S.hero, 'b'),
      [e2, b2] = k(this.A.E?.hr, 'e'),
      s = h('b', '', ''),
      y = h('small', '', o.y || '');
    this.ust = { b1, b2, s, y, el: h('div', 'etu', e1, h('div', 'ets', s, y), e2) };
    if (o.tek) this.ust.el.classList.add('tek');
    this.el.append(this.ust.el);
  }
  ustYaz(a, s, b, y) {
    const u = this.ust;
    if (!u) return;
    for (const [e, v] of [
      [u.b1, a],
      [u.s, s],
      [u.b2, b],
      [u.y, y],
    ])
      if (v != null && e.textContent !== String(v)) e.textContent = v;
  }
  /** etkinlikte hızlı söz çubuğu */
  sozler() {
    if (this.sc) {
      this.sc.remove();
      this.sc = null;
      return;
    }
    this.sc = sozCubugu(
      this.A,
      () => {
        this.sc?.remove();
        this.sc = null;
      },
      this.e.sozler?.(this),
    );
  }
}
/** çekirdeğin kendi iletileri */
const IC = {
  dur() {
    this.eh = null;
    this.dev = null;
    if (!this.dur) this.durakla(0);
  },
  hz2(v) {
    this.eh = { t: sayi(v, -9, 1e5), z: Date.now() };
  },
  dvm(v) {
    if (!this.ben || !v || !Number.isFinite(v.t) || !Number.isFinite(v.at)) return;
    if (!this.dur) {
      this.don = this.t;
      this.dur = 1;
      this.durZ = Date.now();
    }
    this.fark = this.A.oda?.fark || this.fark;
    this.devam({ t: v.t, at: Math.min(v.at, this.ortak() + 6000) });
  },
  cik() {
    if (this.sonda && this.sonE) {
      this.esY = -1;
      this.sonE.es(-1);
    } else this.kes('vazgecti', true);
  },
  yine(v, r) {
    if (r !== this.tur) return;
    this.esY = 1;
    this.sonE?.es(1);
    this.yineBak();
  },
  bit(v, r) {
    if (r !== this.tur) return;
    this.esY = -1;
    this.sonE?.es(-1);
  },
  yeni(v) {
    if (this.ben && this.kendi) this.yeni(v | 0);
  },
};
export function yerles(x, z, ry = F.ry) {
  F.p.set(x, F.W.height(x, z), z);
  F.ry = ry;
  F.spd = 0;
  F.cam.yaw = ry + Math.PI;
  F.sabitY = null;
  F.hero.position.copy(F.p);
  F.hero.rotation.y = ry;
  if (F.follow) F.setPosFollow();
  F.snap();
}
// ---------- davet ----------
const red = (A, m, e) => {
  if (m?.s === 'eski') toast(`${A.ad} bu etkinliği açamıyor; oyununu güncellemesi gerek.`, icon(e.ic), 'hayir');
  else if (m?.s === 'olmaz') toast(`${A.ad} şu an ${e.n} için hazır değil.`, icon(e.ic), 'hayir');
  else A.red(m);
};
export async function cagir(A, id, a) {
  const e = ET[id];
  if (!e || !A.bagli || A.kilit || A.et) return;
  a = e.temiz ? e.temiz(a || {}) : {};
  const n = a ? neden(e, a) : 'Bu seçim oynanamıyor.';
  if (n) {
    sfx('hayir');
    toast(n, icon(e.ic), null);
    return;
  }
  const k = rid(),
    sd = (Math.random() * 2 ** 31) | 0,
    v = e.veri?.(a);
  let iptal = false,
    m = null;
  await A.panelKapat();
  if (F.busy) return;
  F.busy++;
  A.kilit = 1;
  A.teklif = { id: k, h: 'e', k: id };
  try {
    A.yolla({ t: 'e?', id: k, e: id, a, sd, v });
    A.hap(`${A.ad} ${e.cagri} çağrılıyor...`, () => {
      iptal = true;
      A.isler.get(k + 'e')?.(null);
    });
    m = await A.yanit(k, 'e', 32);
    A.hap(null);
  } finally {
    A.kilit = 0;
    A.teklif = null;
    F.busy--;
  }
  if (!m || m.t !== 'e+') {
    A.yolla({ t: 'x', id: k });
    if (!iptal) red(A, m, e);
    return;
  }
  await new Oturum(A, e, { id: k, a, sd, ben: 0, veri: [v, m.v] }).calis();
}
export async function davetGeldi(A, m) {
  if (typeof m.id !== 'string') return;
  const no = s => A.yolla({ t: 'e-', id: m.id, s }),
    e = Object.prototype.hasOwnProperty.call(ET, m.e) ? ET[m.e] : null,
    a = e && (e.temiz ? e.temiz(m.a && typeof m.a === 'object' ? m.a : {}) : {});
  if (!a) return no('eski');
  let oto = false;
  if (A.teklif && A.bagli) {
    /* ikimiz de aynı anda çağırdık: küçük olanın daveti geçerli */ if (A.oda.o < A.oda.es.o) return;
    const q = A.teklif;
    oto = q.h === 'e' && q.k === m.e;
    A.teklifBoz();
    await new Promise(r => setTimeout(r, 60));
  }
  if (A.mesgul) return no(A.mesgulNe());
  const n = neden(e, a);
  if (n) {
    toast(`${A.ad} seni ${e.cagri} çağırdı. ${n}`, icon(e.ic), null);
    return no('olmaz');
  }
  if (!oto && !(await A.sor(m.id, { b: e.n, y: `${A.ad} ${e.davet(a)}`, e: 'Katıl', h: 'Şimdi değil', sn: 28, hr: A.E?.hr, ic: e.ic }))) return no('hayir');
  if (!A.bagli || A.et) return;
  const v = e.veri?.(a);
  A.yolla({ t: 'e+', id: m.id, v });
  await new Oturum(A, e, { id: m.id, a, sd: m.sd | 0, ben: 1, veri: [m.v, v] }).calis();
}
eklenti({
  yolda: v => v || !!G.ark?.et,
  kare(F) {
    if (!G.ark?.et) return;
    F.grace = 3;
    F.kapiT = 3;
  },
});
export { ZONES };
