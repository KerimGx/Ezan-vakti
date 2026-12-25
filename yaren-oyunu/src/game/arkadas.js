// Arkadaşla oyun: oda, aynı dünyada görünme, davetler, düello, ikili savaş ve Sis Nöbeti.
// Tek kişilik oyun buna yalnızca G.ark?.… ile dokunur; oda yoksa hiçbir şey değişmez.
import * as THREE from 'three';
import { G, damp, dampA, toScreen, wait } from '../core.js';
import { S, SET, fl, set, save, give, healAll, avgLv, alive, kilik, ihramda, kutu } from './state.js';
import { F } from './field.js';
import { runBattle } from './battle.js';
import { MeydanSahne } from './meydansahne.js';
import { Kopru, paketle, cozL, adTemiz } from './kopru.js';
import { Oda, SURUM, yeniKod, kodDuzelt, kodYaz } from '../net/oda.js';
import { Actor, modelInfo } from '../gfx/models.js';
import { ZONES, DIYAR, outer } from '../world/zones.js';
import { SPECIES } from '../data/species.js';
import { evAt } from '../data/yasam.js';
import { ciftPay, MAX_LV, heal, make, stats, zorluk } from './rules.js';
import { sec, seviye } from './canli.js';
import { h, icon, pic, tap, btn, root, itIcon, yerles, goster } from '../ui/dom.js';
import { fade, ask, toast, closeDialog, cine } from '../ui/hud.js';
import { panelAc, davetAc, takimSec, duelSonuc } from '../ui/arkpanel.js';
import { ITEMS } from '../data/items.js';
import { sfx } from '../audio.js';
import { SOZ } from './ikili/soz.js';
import { cagir as etCagir, davetGeldi } from './ikili/cekirdek.js';
import { FENER, KILIK, UNVAN, dostVer, duzey, fenerRenk, susKare, susTemiz } from './ikili/dostluk.js';
import { TK, takasDinle } from './ikili/takas.js';
import { dunyaKur } from './ikili/dunya.js';
import { sinavda } from './sinav/index.js';
import { KURAL, NOBET, dalga, dalgaKur, kuralTemiz, odul as nobetOdul } from './ikili/nobet.js';
import { durusKur } from './ikili/durus.js';
import './ikili/index.js';
const sayi = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : a);
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  rid = () => Math.random().toString(36).slice(2, 10);
const ADRES = 'https://kerimgx.github.io/Ezan-vakti/ottomon/';
export const DURUM = [null, 'Savaşta', 'Menüde', 'Meşgul', 'Namazda', 'Uzakta', 'Etkinlikte', 'Fener sınavında'];
const OYNA = /^(t_|halay|horon|zeybek|kasik|karsilama|bar|reyhani|mehter|yogur|cekic|dokuma|carkta)/;
const AR = ['cayir', 'kiyi', 'kanyon', 'magara', 'kar', 'sis'];
const cihaz = () => {
  let c = kutu.al('yaren.cihaz');
  if (!c) {
    c = rid() + rid();
    kutu.koy('yaren.cihaz', c);
  }
  return c;
};
/** ağdan gelen model adı gerçekten var mı */
const hrTemiz = s => {
  if (typeof s === 'string' && /^hero[1-4][niz]?$/.test(s))
    try {
      modelInfo(s);
      return s;
    } catch {}
  return 'hero1';
};
const modelTemiz = s => {
  try {
    if (typeof s === 'string' && modelInfo(s)) return s;
  } catch {}
  return 'cocuk1';
};
export const Ark = {
  oda: null,
  E: null,
  P: null,
  isler: new Map(),
  erken: new Map(),
  eskiG: new Map(),
  bek: null,
  kop: 0,
  et: null,
  teklif: null,
  sabit: null,
  gizli: 0,
  rid,
  topla: { davet: 0 },
  on() {
    return (S.on = S.on || {});
  },
  get ikili() {
    return this.on().tek !== 1;
  },
  get bagli() {
    return this.oda?.durum === 'bagli' && !!this.E;
  },
  get ad() {
    return this.E?.ad || 'Arkadaşın';
  },
  // ---------- oda ----------
  baglanti() {
    return ADRES + '#oda=' + this.oda?.kod;
  },
  gir(kod, yeni) {
    this.cik(true);
    this.kurdum = !!yeni;
    kod = kod || yeniKod();
    const o = this.on();
    o.oda = kod;
    o.ot = Date.now();
    save();
    this.oda = new Oda(
      kod,
      this.ben(),
      { durum: (d, e) => this.durum(d, e), mesaj: m => this.mesaj(m), ani: m => this.ani(m), es: (e, y) => this.es(e, y) },
      window.YAREN_AG || {},
    );
    this.oda.ac();
    if (!this.iv) this.iv = setInterval(() => this.tik(), 100);
    this.hud();
    return kod;
  },
  async cik(sessiz) {
    const q = this.oda;
    if (!q) return;
    this.oda = null;
    this.dagit();
    this.E = null;
    if (!sessiz) {
      const o = this.on();
      delete o.oda;
      save();
    }
    this.hud();
    this.P?.ciz();
    await q.kapat();
  },
  /** kayıt açıldıktan sonra: davet bağlantısı, başlıkta seçilen oda ya da az önceki oda */
  basla() {
    TK.yukle();
    const o = this.on(),
      s = this.sonra;
    this.sonra = null;
    if (s) {
      this.gir(s.kod, s.yeni);
      if (s.yeni) this.panel();
      else toast(`${kodYaz(s.kod)} odasına giriliyor...`, icon('dost'), null);
    } else if (o.oda && Date.now() - (o.ot || 0) < 30 * 6e4) {
      this.gir(o.oda);
      toast('Arkadaşının odasına dönülüyor...', icon('dost'), null);
    }
  },
  linkten() {
    const m = /[#&?]oda=([A-Za-z0-9]{6})/.exec(location.hash + location.search);
    if (!m) return;
    const k = kodDuzelt(m[1]);
    try {
      history.replaceState(null, '', location.pathname);
    } catch {}
    if (k.length === 6) this.sonra = { kod: k };
    return this.sonra?.kod;
  },
  ben() {
    return { ad: adTemiz(S.name), hr: S.hero, cihaz: cihaz() };
  },
  durum(d, e) {
    if (d === 'bagli' && e !== 'bagli') {
      this.kop = 0;
      if (e === 'koptu') toast(`${this.ad} geri döndü.`, icon('dost'), 'iyi');
    } else if (d === 'koptu') {
      this.kop = Date.now();
      toast('Bağlantı koptu, yeniden deneniyor...', icon('dost'), 'hayir');
    } else if (d === 'ayrildi') {
      if (!this.et) toast(`${this.ad} odadan ayrıldı.`, icon('dost'), null);
      this.dagit();
      this.E = null;
    } else if (d === 'dolu') toast('Bu odada zaten iki kişi var.', icon('kilit'), 'hayir');
    else if (d === 'surum') toast(this.surumYazi(), icon('kilit'), 'hayir');
    this.hud();
    this.P?.ciz();
  },
  /** protokol uyuşmazlığı: kimin oyunu eski */
  surumYazi() {
    return this.oda?.esV > SURUM ? 'Senin oyunun eski sürüm. Güncelleyince arkadaşınla buluşursunuz.' : 'Arkadaşının oyunu eski sürüm, güncellemesi gerekiyor.';
  },
  es(e, yeni) {
    if (yeni) {
      this.dagit(true);
      this.kaldir();
      this.E = { ad: adTemiz(e.ad), hr: hrTemiz(e.hr), lv: 0, buf: [], dur: 0, j: 0, zone: null };
      this.kim(true);
      toast(`${this.E.ad} ile buluştun!`, icon('dost'), 'gorev');
      const o = this.on();
      o.ot = Date.now();
      o.bul = (o.bul || 0) + 1;
      TK.bulus(this);
    }
    this.hud();
    this.P?.ciz();
  },
  /** arkadaş gitti: açık davetleri ve savaşı kapat */
  dagit(yenilendi) {
    this.kaldir();
    this.kopru?.devret(!yenilendi);
    for (const b of this.isler.values()) b(null);
    this.isler.clear();
    this.erken.clear();
    this.eskiG.clear();
    this.davet?.kapat();
    this.adSon = this.ad;
    this.et?.kes('ayrildi', true);
  },
  /** bekleyen kendi davetimizi geri al (karşı davet geçerli) */
  teklifBoz() {
    const q = this.teklif,
      k = q && q.id + q.h,
      f = k && this.isler.get(k);
    if (!f) return;
    this.isler.delete(k);
    f({ t: q.h + '-', s: 'karsi' });
  },
  yolla(m) {
    return this.oda?.yolla(m);
  },
  /** kimliğimiz: ad, kılık, peşimizdeki yaren, seviye */
  kim(zorla) {
    if (!this.oda?.es) return;
    const f = F.follow?.c,
      o = this.on(),
      b = F.binek,
      ky = F.kayik,
      m = {
        t: 'ben',
        ad: adTemiz(S.name),
        hr: kilik(),
        lv: S.team.length ? Math.round(avgLv()) : 0,
        fo: f ? [f.sp, f.sh ? 1 : 0] : null,
        n: S.team.length,
        ac: DIYAR.filter(z => S.fl['v_' + z]).join(),
        sus: [o.ft || 0, o.un || 0, o.yk || 0, duzey().i],
        bn: b?.sp ? [b.sp, b.c?.sh ? 1 : 0] : 0,
        ky: ky ? [typeof ky.tur === 'string' ? ky.tur.slice(0, 12) : 'kayik', ky.sp || 0] : 0,
        hd: this.hedefim?.() || 0,
      },
      k = JSON.stringify(m);
    if (!zorla && k === this.kimS) return;
    this.kimS = k;
    this.yolla(m);
  },
  // ---------- saat (oyun döngüsünden bağımsız) ----------
  get panelde() {
    return this.P ? 1 : 0;
  },
  get mesgul() {
    return !F.W || !!this.kilit || !!this.et || !!this.kopru || G.paused || document.hidden || F.busy - this.panelde > 0;
  },
  /** davet geri çevrilirken söylenecek neden; sınavdaysa bitince arkadaşa haber verilir */
  mesgulNe() {
    if (!sinavda()) return 'mesgul';
    this.bekler = 1;
    return 'sinav';
  },
  hal() {
    return document.hidden
      ? 5
      : sinavda()
        ? 7
        : this.kopru || (F.W && G.scene !== F.W.scene)
          ? 1
          : this.et
            ? 6
            : F.busy && F.hero?.anim.pose && !OYNA.test(F.hero.anim.pose)
              ? 4
              : G.paused
                ? 2
                : F.busy - this.panelde > 0 || this.kilit
                  ? 3
                  : 0;
  },
  tik() {
    const o = this.oda;
    if (!o) return;
    this.n = (this.n || 0) + 1;
    this.et?.gozle();
    if (this.n % 20 === 0 || (this.n % 5 === 0 && !!F.binek + 2 * !!F.kayik !== this.bnS)) {
      this.bnS = !!F.binek + 2 * !!F.kayik;
      this.kim();
      if (this.bagli) this.on().ot = Date.now();
    }
    if (this.kopru) this.kopru.gozle(this.kop && o.durum !== 'bagli' ? (Date.now() - this.kop) / 1000 : 0);
    if (!this.bagli || !F.W || !F.p) return;
    const w = F.W.scene === G.scene,
      p = F.p,
      H = F.hero,
      s = [
        F.zone,
        +p.x.toFixed(2),
        +p.z.toFixed(2),
        +F.ry.toFixed(2),
        +F.spd.toFixed(1),
        this.hal(),
        H?.anim.pose || 0,
        this.ikili && alive() && S.team.length ? 1 : 0,
        F.sabitY != null || F.binek || F.kayik ? +p.y.toFixed(2) : null,
      ],
      ek = this.et?.durum || 0,
      k = s.join() + JSON.stringify(ek),
      ara = o.dogrudan || this.et ? 1 : 3;
    if (k === this.sonS ? this.n % (this.et ? 5 : 10) === 0 : this.n % ara === 0) {
      this.sonS = k;
      s.push(Date.now() % 1e8, ek);
      o.ani(s);
    }
    if (!w) return;
  },
  ani(s) {
    const E = this.E;
    if (!E || !Array.isArray(s) || !ZONES[s[0]]) return;
    const [z, x, zz, ry, sp, dur, poz, j, y, ts, ek] = s;
    if (![x, zz, ry].every(Number.isFinite)) return;
    if (E.zone !== z) {
      E.zone = z;
      E.buf = [];
      E.ta = null;
      this.P?.ciz();
    }
    const d0 = E.dur;
    E.dur = dur | 0;
    E.poz = typeof poz === 'string' ? poz : null;
    E.j = j ? 1 : 0;
    E.x = x;
    E.z = zz;
    E.ry = ry;
    /* gönderenin saatiyle dizilir: ağdaki dalgalanma yürüyüşe yansımaz */ const nw = performance.now();
    let t = nw;
    if (Number.isFinite(ts)) {
      const f = nw - ts;
      if (E.ta == null || Math.abs(f - E.ta) > 4000) {
        E.ta = f;
        E.ge = 120;
      }
      E.ta = f < E.ta ? f : E.ta + Math.min(2, (f - E.ta) * 0.01);
      const g = f - E.ta;
      E.ge = g > E.ge ? g : E.ge + (g - E.ge) * 0.03;
      t = ts + E.ta;
    }
    const sn = E.buf[E.buf.length - 1];
    if (sn && t <= sn.t) t = sn.t + 1;
    E.ar = sn ? cl((E.ar || 150) * 0.9 + (t - sn.t) * 0.1, 90, 400) : 150;
    E.buf.push({ t, x, z: zz, ry, y: Number.isFinite(y) ? y : null, v: sayi(sp, 0, 16) });
    if (E.buf.length > 16) E.buf.shift();
    if (ek && this.et) this.et.e.anlik?.(this.et, ek);
    if (d0 !== E.dur) {
      this.hud();
      this.P?.ciz();
    }
  },
  /** aynı bölgede ve yakında mı */
  yakin(m = 16) {
    const E = this.E;
    return this.bagli && E.zone === F.zone && F.p && hyp(E.x - F.p.x, E.z - F.p.z) < m;
  },
  // ---------- dünyada görünme (F.update çağırır) ----------
  kare(dt) {
    this.et?.her(dt);
    if (this.bekler && !sinavda() && !F.busy) {
      this.bekler = 0;
      if (this.bagli) {
        this.yolla({ t: 'bos' });
        toast(`Sen sınavdayken ${this.ad} seni çağırdı.`, icon('dost'), null);
      }
    }
    susKare(F, this, dt);
    this.kareEk?.(dt);
    const E = this.E,
      W = F.W;
    if (!E || E.zone !== F.zone || !E.buf.length || this.oda?.durum !== 'bagli') {
      if (this.gor) this.kaldir();
      return;
    }
    let q = this.gor;
    if (q && (q.W !== W || q.hr !== E.hr)) {
      this.kaldir();
      q = null;
    }
    if (!q) {
      const a = new Actor(E.hr);
      W.scene.add(a);
      q = this.gor = { W, a, hr: E.hr, p: V(E.x, 0, E.z), v: 0, el: h('div', 'mark ark' + (E.sus?.[3] >= 9 ? ' alt' : ''), h('span', 'ad', E.ad), h('small', '')) };
      root().append(q.el);
      q.p.y = W.height(E.x, E.z);
      a.position.copy(q.p);
      F.fx.emit({ kind: 'star', n: 18, p: V(E.x, q.p.y + 0.8, E.z), r: 0.5, sp: [0.6, 1.6], v: [0, 1, 0], c: ['#ffe9a0', '#8ff0e0'], s: [0.2, 0.4], life: 1 });
    }
    const B = E.buf,
      T = performance.now() - cl((E.ge || 200) + (E.ar || 150) + 40, 130, 900);
    while (B.length > 2 && B[1].t <= T) B.shift();
    const a = B[0],
      b = B[1] || a,
      /* paket gecikirse kısa süre aynı yönde yürümeye devam eder */ k =
        b === a ? 1 : cl((T - a.t) / Math.max(1, b.t - a.t), 0, B.length > 2 ? 1 : 1 + 250 / Math.max(60, b.t - a.t)),
      x = a.x + (b.x - a.x) * k,
      z = a.z + (b.z - a.z) * k,
      d = hyp(x - q.p.x, z - q.p.z);
    if (d > 9) q.p.set(x, W.height(x, z), z);
    else {
      q.p.x = damp(q.p.x, x, 16, dt);
      q.p.z = damp(q.p.z, z, 16, dt);
    }
    const v = hyp(b.x - a.x, b.z - a.z) / Math.max(0.06, (b.t - a.t) / 1000);
    q.v = damp(q.v, k < 1 || d > 0.06 ? Math.min(12, v) : 0, 9, dt);
    const ix = q.p.x - F.p.x,
      iz = q.p.z - F.p.z,
      il = hyp(ix, iz);
    if (il < 0.8 && !E.poz && !this.et?.e.icice) {
      const a = il > 0.05 ? Math.atan2(ix, iz) : F.cam.yaw + 1.57,
        u = Math.min(1, dt * 8) * (0.8 - il);
      q.p.x += Math.sin(a) * u;
      q.p.z += Math.cos(a) * u;
    }
    /* iç içe durmasınlar */ q.p.y = damp(q.p.y, b.y ?? W.height(q.p.x, q.p.z), 14, dt);
    if (this.sabit) {
      /* etkinlik arkadaşı belli bir yere koyar (düet, kamp) */ q.p.set(this.sabit.x, this.sabit.y ?? W.height(this.sabit.x, this.sabit.z), this.sabit.z);
      q.v = 0;
    }
    const A = q.a,
      uz = A.position.distanceTo(G.cam.position);
    A.position.copy(q.p);
    A.rotation.y = this.sabit ? this.sabit.ry : dampA(A.rotation.y, b.ry, 12, dt);
    A.anim.speed = q.v / 5;
    const pz = this.sabit?.pose ?? E.poz;
    if (A.anim.pose !== pz) A.anim.pose = pz || null;
    A.anim.hold = this.sabit?.hold ? this.sabit.hold : !pz && (!W.lit || (W.Z.dark && !W.Z.indoor) || F.geceMi()) ? 'lamp' : null;
    fenerRenk(q, E.sus?.[0], G.t);
    A.visible = uz < 60 && uz > 1.1 && !this.gizli;
    if (A.visible) {
      A.ayrinti(uz);
      A.update(dt);
    }
    this.yoldas(q, dt);
    this.binekKare?.(q, dt);
    const s = toScreen(V(q.p.x, q.p.y + (E.poz ? 1.35 : 1.85), q.p.z)),
      uzk = hyp(q.p.x - F.p.x, q.p.z - F.p.z);
    goster(q.el, s.v && !this.gizli && (!F.camFix || !!this.et) && (!F.busy || !!this.panelde || (!!this.et && !this.et.sonda)));
    yerles(q.el, s.x, s.y);
    const y = (this.et ? '' : DURUM[E.dur]) || (uzk > 25 ? Math.round(uzk) + ' m' : UNVAN[E.sus?.[1]]?.n || '');
    if (q.yz !== y) {
      q.yz = y;
      q.el.lastChild.textContent = y;
    }
    this.et?.e.kareSon?.(this.et, dt);
    this.balonYer(q, s);
    this.benBalon();
  },
  /** arkadaşın peşindeki yaren */
  yoldas(q, dt) {
    const fo = this.E.fo,
      W = q.W,
      key =
        fo && !(W.Z.indoor && (W.Z.cami || modelInfo(fo[0]).bb[2] > 0.95)) && (!this.E.poz || this.drsS) && !(this.et && !this.et.e.yoldas)
          ? fo.join() + this.E.sus?.[2]
          : null;
    if (q.fk !== key) {
      q.fk = key;
      if (q.f) {
        W.scene.remove(q.f);
        q.f.dispose();
        q.f = null;
      }
      if (key) {
        q.f = new Actor(fo[0]);
        q.f.u.uHue.value = KILIK[this.E.sus?.[2]]?.h || (fo[1] ? 1.35 : 0);
        q.f.position.copy(q.p);
        q.f.position.x += 1.2;
        W.scene.add(q.f);
        q.fv = 0;
      }
    }
    const f = q.f;
    if (!f) return;
    const g = 1.15 + f.radius * 0.75,
      ry = q.a.rotation.y,
      fy = this.sabit?.fol, // duruşta yaren yana çekilir
      tx = fy ? fy.x : q.p.x - Math.sin(ry) * g * 0.8 + Math.cos(ry) * 0.8,
      tz = fy ? fy.z : q.p.z - Math.cos(ry) * g * 0.8 - Math.sin(ry) * 0.8,
      dx = tx - f.position.x,
      dz = tz - f.position.z,
      d = hyp(dx, dz);
    if (d > 9) f.position.set(tx, W.height(tx, tz), tz);
    const v = d > (q.fv > 0.2 ? 0.12 : 0.9) ? Math.min(6.4, q.v * 0.8 + d * 2.4) : 0;
    q.fv = damp(q.fv, v, 9, dt);
    if (v) {
      f.position.x += (dx / d) * Math.min(d, v * dt);
      f.position.z += (dz / d) * Math.min(d, v * dt);
      f.rotation.y = dampA(f.rotation.y, Math.atan2(dx, dz), 9, dt);
    } else if (fy) f.rotation.y = dampA(f.rotation.y, fy.ry, 7, dt);
    f.position.y = damp(f.position.y, W.height(f.position.x, f.position.z), 14, dt);
    f.anim.speed = q.fv / 4.6;
    const u = f.position.distanceTo(G.cam.position);
    f.visible = u < 50 && u > f.radius + 1.2;
    if (f.visible) {
      f.ayrinti(u);
      f.update(dt);
    }
  },
  kaldir() {
    const q = this.gor;
    if (!q) return;
    this.gor = null;
    this.binekKalk?.(q);
    q.el.remove();
    q.bl?.remove();
    for (const a of [q.a, q.f])
      if (a) {
        q.W.scene?.remove(a);
        a.dispose();
      }
  },
  balonYer(q, s) {
    if (q.bl && Date.now() > q.bt) {
      q.bl.remove();
      q.bl = null;
    }
    if (this.E.soz) {
      const [t, son] = this.E.soz;
      this.E.soz = null;
      q.bl?.remove();
      q.bl = h('div', 'balon', t);
      q.bt = son;
      root().append(q.bl);
      q.a.anim.play(t === SOZ[0] ? 'wave' : 'nod');
    }
    if (q.bl) {
      goster(q.bl, q.el.gor);
      yerles(q.bl, s.x, s.y - Math.min(innerHeight * 0.0365, innerWidth * 0.0195) * 2.6);
    }
  },
  benBalon() {
    const b = this.bb;
    if (!b) return;
    if (Date.now() > b.t || !F.hero) {
      b.el.remove();
      this.bb = null;
      return;
    }
    const H = F.hero.position,
      s = toScreen(V(H.x, H.y + 1.85, H.z));
    yerles(b.el, s.x, s.y);
  },
  soyle(i) {
    if (!this.bagli) return;
    this.yolla({ t: 'soz', i });
    if (this.yakin(60)) {
      this.bb?.el.remove();
      const el = h('div', 'balon ben', SOZ[i]);
      root().append(el);
      this.bb = { el, t: Date.now() + 3200 };
    } else toast(`Sen: ${SOZ[i]}`, icon('konus'), null);
    F.hero?.anim.play(i ? 'nod' : 'wave');
  },
  /** gezintide arkadaşın yanındayken eylem düğmesi */
  yakinda(px, pz) {
    const q = this.gor;
    if (!q || this.mesgul) return null;
    const d = hyp(q.p.x - px, q.p.z - pz);
    return d < 1.8 ? [d, { t: 'Arkadaşın', ic: 'dost', ark: 1 }] : null;
  },
  harita() {
    const E = this.E;
    return this.bagli && E.zone ? { z: outer(E.zone), p: { x: E.x || 0, z: E.z || 0 }, ad: E.ad } : null;
  },
  hud() {
    const k = F.hud?.dk;
    if (!k) return;
    const d = this.oda?.durum;
    k.classList.toggle('yok', !d || d === 'kapali');
    k.dataset.d = d === 'bagli' ? 'bagli' : d === 'koptu' ? 'koptu' : d ? 'bekle' : '';
  },
  async panel() {
    if (this.et) {
      if (F.hud && !this.et.sonda) this.et.sozler();
      return;
    }
    if (this.P || !F.W || F.busy) return;
    F.busy++;
    F.hud.stop();
    try {
      await panelAc(this);
    } finally {
      this.P = null;
      F.busy--;
      F.grace = Math.max(F.grace, 1);
    }
  },
  // ---------- mesajlar ----------
  mesaj(m) {
    if (!m || typeof m !== 'object') return;
    const t = m.t;
    if (typeof t !== 'string') return;
    if (t === 'e') {
      if (this.et?.id === m.i) this.et.al(m);
      else if (typeof m.i === 'string' && m.k === 'hz') this.yolla({ t: 'e', i: m.i, k: 'cik' });
      return;
    }
    if (t === 'g' || t === 'dv') {
      const K = this.kopru;
      if (K && K.id === m.b) {
        if (t === 'g') K.gelen(m);
        else K.devret(false);
      } else if (typeof m.b === 'string') {
        const L = this.eskiG.get(m.b) || [];
        if (L.length < 60) L.push(m);
        this.eskiG.set(m.b, L);
        if (this.eskiG.size > 3) this.eskiG.delete(this.eskiG.keys().next().value);
      }
      return;
    }
    if (t === 'ben') {
      const E = this.E;
      if (!E) return;
      const a0 = E.ad;
      E.ad = adTemiz(m.ad);
      E.hr = hrTemiz(m.hr);
      E.lv = cl(m.lv | 0, 0, MAX_LV);
      E.n = cl(m.n | 0, 0, 5);
      E.fo = Array.isArray(m.fo) && SPECIES[m.fo[0]] ? [m.fo[0], m.fo[1] ? 1 : 0] : null;
      E.ac = typeof m.ac === 'string' ? new Set(m.ac.slice(0, 600).split(',')) : null;
      const u = Array.isArray(m.sus) ? m.sus : [];
      E.sus = [susTemiz(FENER, u[0]), susTemiz(UNVAN, u[1]), susTemiz(KILIK, u[2]), cl(u[3] | 0, 0, 9)];
      E.bn = Array.isArray(m.bn) && SPECIES[m.bn[0]] ? [m.bn[0], m.bn[1] ? 1 : 0] : null;
      E.ky = Array.isArray(m.ky) ? [String(m.ky[0]).slice(0, 12), SPECIES[m.ky[1]] ? m.ky[1] : null] : null;
      E.hd =
        m.hd && ZONES[m.hd.z] && typeof m.hd.t === 'string'
          ? { z: m.hd.z, x: Number.isFinite(m.hd.x) ? m.hd.x : null, y: Number.isFinite(m.hd.y) ? m.hd.y : null, t: m.hd.t.slice(0, 120) }
          : null;
      if (a0 !== E.ad && this.gor) this.kaldir();
      this.P?.ciz();
      return;
    }
    if (t === 'soz') {
      const y = SOZ[m.i | 0];
      if (!y || !this.E) return;
      sfx('konus', { r: 1.2 });
      if (this.gor && F.W?.scene === G.scene) this.E.soz = [y, Date.now() + 3400];
      else toast(`${this.ad}: ${y}`, icon('konus'), null);
      return;
    }
    if (t === 'e+' && !this.isler.has(m.id + 'e')) {
      /* biz vazgeçtikten sonra gelen kabul */ this.yolla({ t: 'e', i: m.id, k: 'cik' });
      return;
    }
    if (t === 'x' && this.et?.id === m.id) {
      this.et.kes('vazgecti', true);
      return;
    }
    if (t === 'e?') {
      davetGeldi(this, m);
      return;
    }
    if (this.dinle?.[t]) {
      this.dinle[t](m);
      return;
    }
    if (typeof m.id === 'string' && this.isler.has(m.id + t[0])) {
      const f = this.isler.get(m.id + t[0]);
      this.isler.delete(m.id + t[0]);
      f(m);
      return;
    }
    if (t === 'x' && this.davet?.id === m.id) {
      this.davet.kapat();
      return;
    }
    if (t === 'bos') toast(`${this.ad} sınavını bitirdi, şimdi çağırabilirsin.`, icon('dost'), 'gorev');
    else if (t === 'g-') this.red({ s: 'sinav' });
    else if (t === 'gel') this.gelDavet(m);
    else if (t === 'd?') this.duelDavet(m);
    else if (t === 'c?') this.ciftDavet(m);
    else if (t === 'n?') this.nobetDavet(m);
    else if (typeof m.id === 'string' && 'xchT'.includes(t[0])) {
      this.erken.set(m.id + t[0], m);
      if (this.erken.size > 6) this.erken.delete(this.erken.keys().next().value);
    }
  },
  /** id'li yanıt bekle (tür harfiyle); sn sonra null */
  yanit(id, tur, sn) {
    return new Promise(r => {
      const k = id + tur,
        e = this.erken.get(k);
      if (e) {
        this.erken.delete(k);
        r(e);
        return;
      }
      const f = m => {
          clearTimeout(z);
          r(m);
        },
        z = setTimeout(() => {
          if (this.isler.get(k) === f) this.isler.delete(k);
          r(null);
        }, sn * 1000);
      this.isler.set(k, f);
    });
  },
  /** birlikte etkinlik başlat */
  etkinlik(id, a) {
    return etCagir(this, id, a);
  },
  dostVer,
  async panelKapat() {
    if (!this.P) return;
    this.P.kapat();
    await new Promise(r => setTimeout(r, 0));
  },
  /** altta küçük bilgi; vazgeç düğmesi isteğe bağlı */
  hap(t, vaz) {
    this.hp?.remove();
    this.hp = null;
    if (!t) return;
    this.hp = h('div', 'hap', icon('dost'), h('span', '', t), vaz && btn('soft sm', 'Vazgeç', vaz));
    document.body.append(this.hp);
  },
  red(m, ne = 'daveti') {
    if (m?.s === 'karsi') return;
    sfx('hayir');
    toast(
      !m
        ? `${this.ad} yanıt vermedi.`
        : m.s === 'sinav'
          ? `${this.ad} şu an fener sınavında. Bitirince haber vereceğiz.`
          : m.s === 'mesgul'
            ? `${this.ad} şu an meşgul.`
            : m.s === 'yorgun'
              ? `${this.ad}: ottomonları çok yorgun.`
              : m.s === 'yok'
                ? `${this.ad} henüz ottomon edinmedi.`
                : `${this.ad} ${ne} geri çevirdi.`,
      icon('dost'),
      null,
    );
  },
  /** davet penceresi: kabul edilirse true */
  async sor(id, o) {
    await this.panelKapat();
    F.busy++;
    F.hud?.stop();
    this.kilit = 1;
    try {
      this.davet = davetAc(o);
      this.davet.id = id;
      return await this.davet.soz;
    } finally {
      this.davet = null;
      this.kilit = 0;
      F.busy--;
    }
  },
  // ---------- yanına gitme ----------
  gidebilir(z) {
    const o = outer(z);
    if (ZONES[z]?.ikili) return `${this.ad} şimdi bir etkinlikte.`;
    return ihramda()
      ? 'İhramdasın. Umreni tamamlamadan başka diyara geçilmez.'
      : !fl('starter') && o !== 'koy'
        ? "Önce Nuri Dede'den ilk ottomonunu al."
        : !fl('v_' + o)
          ? `Önce ${ZONES[o].name} diyarına yürüyerek ulaşmalısın.`
          : '';
  },
  async git() {
    const E = this.E;
    if (!this.bagli || !E.zone) return;
    const ayni = E.zone === F.zone,
      n = ayni ? '' : this.gidebilir(E.zone);
    if (n) {
      sfx('hayir');
      toast(n, icon('kilit'), null);
      return;
    }
    await this.panelKapat();
    if (F.busy) return;
    const a = E.ry + Math.PI * 0.8,
      yer = () => {
        for (const [u, k] of [
          [1.6, 0],
          [1.6, 1.2],
          [1.6, -1.2],
          [2.4, 2.4],
          [1, 0],
        ]) {
          const x = E.x + Math.sin(a + k) * u,
            z = E.z + Math.cos(a + k) * u;
          if (F.bos(x, z, F.W.height(E.x, E.z), 0.4)) return [x, z];
        }
        return [E.x, E.z];
      };
    sfx('kapi');
    if (ayni) {
      F.busy++;
      await fade(1);
      const [x, z] = yer();
      F.p.set(x, F.W.height(x, z), z);
      F.ry = Math.atan2(E.x - x, E.z - z);
      F.follow && F.setPosFollow();
      F.snap();
      F.grace = 2.5;
      await fade(0);
      F.busy--;
    } else await F.load(E.zone, ZONES[E.zone].indoor ? 'in' : { x: E.x + Math.sin(a) * 1.6, z: E.z + Math.cos(a) * 1.6, ry: E.ry });
  },
  cagir() {
    if (!this.bagli) return;
    this.yolla({ t: 'gel', id: rid(), z: F.zone });
    toast(`${this.ad} yanına çağrıldı.`, icon('dost'), null);
  },
  async gelDavet(m) {
    if (this.mesgul || !ZONES[m.z]) {
      if (sinavda()) this.yolla({ t: 'g-', s: this.mesgulNe() });
      return;
    }
    const n = this.gidebilir(m.z);
    if (n && m.z !== F.zone) {
      toast(`${this.ad} seni çağırıyor. ${n}`, icon('dost'), null);
      return;
    }
    if (await this.sor(m.id, { b: 'Yanıma gel!', y: `${this.ad} seni ${ZONES[m.z].name} diyarına çağırıyor.`, e: 'Yanına git', h: 'Şimdi değil', sn: 20, hr: this.E.hr }))
      this.git();
  },
  // ---------- ortak kurulum ----------
  /** iki cihazda da aynı savaşı kurar */
  kur(c, ben, ek = {}) {
    const [A, B] = [cozL(c.A, c.la), cozL(c.B, c.lb)],
      F0 = cozL(c.fo),
      ya = { ad: adTemiz(c.ay?.[0]), hr: hrTemiz(c.ay?.[1]) },
      yb = { ad: adTemiz(c.by?.[0]), hr: hrTemiz(c.by?.[1]) };
    const D = c.tur === 'duello',
      yuva = D
        ? [
            { t: 0, s: 'a', team: A, uy: 0, ...ya },
            { t: 1, s: 'b', team: B, uy: 0, ...yb },
          ]
        : [
            { t: 0, s: 'a', team: A, uy: c.ua, ...ya },
            { t: 0, s: 'b', team: B, uy: c.ub, ...yb },
            ...(c.cf
              ? [{ t: 1, s: 'ai', team: F0, cift: 1 }]
              : c.w
                ? F0.map(f => ({ t: 1, s: 'ai', team: [f] }))
                : [
                    { t: 1, s: 'ai', team: F0 },
                    { t: 1, s: 'ai', team: F0 },
                  ]),
          ];
    const K = (this.kopru = new Kopru({ id: c.id, tur: c.tur, ben, es: 1 - ben, yolla: m => this.yolla(m), durum: () => this.oda?.durum }));
    const L = this.eskiG.get(c.id);
    this.eskiG.delete(c.id);
    if (L) for (const m of L) m.t === 'dv' ? ((K.devir = true), (K.iptal = D)) : K.gelen(m);
    if (!this.oda || !this.E) {
      K.devir = true;
      K.iptal = D;
    }
    return {
      tur: c.tur,
      ben,
      yuva,
      tohum: c.sd | 0,
      arena: c.ar,
      kopru: K,
      wild: c.w ? 1 : 0,
      trainer: c.tr ? { n: adTemiz(c.tr.n, 'Rakip', 26), m: modelTemiz(c.tr.m), boss: c.tr.boss } : null,
      ai: c.ai | 0,
      ult: c.ul ? 1 : 0,
      ease: +c.ez || 1,
      zor: cl(c.zr ?? 1, 0, 2) | 0,
      reis: typeof c.rs === 'string' ? c.rs.slice(0, 20) : null,
      canta: (Array.isArray(c.ck) ? c.ck : []).filter(i => ITEMS[i]).slice(0, 3),
      nobond: c.nb ? 1 : 0,
      iri: c.nt && c.cf ? 1 : 0,
      bagKim: c.bk ?? null,
      noflee: c.nf ? 1 : 0,
      mus: c.mu || null,
      xpk: 1,
      yaz: D || c.nt ? 0 : 1,
      pay: Math.max(0, Math.round(+c.pay || 0)),
      ara: c.nt && c.nt.i < c.nt.n - 1 ? `${c.nt.i + 1}. dalga dağıldı! Ottomonlar soluklanıyor...` : null,
      hide: () => {
        this.P?.kapat();
        this.hap(null);
        F.kul?.sustur();
        F.hud.visible(false);
      },
      back: () => {
        F.W.apply();
        F.hud.visible(true);
        F.muzik();
        F.setFollow();
        F.refresh();
      },
      ...ek,
    };
  },
  async savas(c, ben, ek) {
    const o = this.kur(c, ben, ek),
      K = o.kopru;
    try {
      const x = await runBattle(o, MeydanSahne);
      x.takim = o.yuva;
      x.koptu = K.devir;
      return x;
    } finally {
      K.bitti = true;
      if (c.tur === 'ikili') this.sonIk = Date.now();
      if (this.kopru === K) this.kopru = null;
    }
  },
  denge(foes) {
    const a = avgLv(),
      t = S.team.map(c => c.lv),
      f = Math.max(...foes.map(c => c.lv));
    return { lo: Math.max(1, Math.round(a) - 2), hi: Math.min(MAX_LV, Math.max(...t, f) + 1) };
  },
  // ---------- ikili savaş ----------
  /** tek kişilik savaş başlarken çağrılır; arkadaş katılmazsa null döner ve savaş her zamanki gibi oynanır */
  async ortak(o) {
    if (!this.bagli || o.tek || o.tut || this.kopru || this.kilit || !S.team.length) return null;
    const E = this.E,
      yk = this.yakin();
    /* az önceki ikili savaşın sonuç ekranından çıkmasını bekle */ if (yk && this.ikili && E.n && E.dur && E.dur < 4 && Date.now() - (this.sonIk || 0) < 9000) {
      this.hap(`${E.ad} bekleniyor...`);
      for (let i = 0; i < 14 && this.bagli && this.E === E && E.dur; i++) await new Promise(r => setTimeout(r, 250));
      this.hap(null);
      if (!this.bagli || this.E !== E) return null;
    }
    const f0 = o.foes[0],
      sade = o.wild && !f0.boss && !f0.mist;
    const oto = yk && this.ikili && E.j;
    if (E.dur || !E.n || (sade && !oto)) return null;
    if (!oto && (await ask([`${E.ad} ile birlikte`, 'Tek başıma']))) return null;
    const id = rid();
    let iptal = false;
    this.kilit = 1;
    try {
      this.yolla({ t: 'c?', id, o: oto ? 1 : 0, n: o.trainer ? o.trainer.n : SPECIES[f0.sp].n, w: o.wild ? 1 : 0 });
      this.hap(
        oto ? `${E.ad} geliyor...` : `${E.ad} çağrılıyor...`,
        oto
          ? null
          : () => {
              iptal = true;
              this.isler.get(id + 'c')?.(null);
            },
      );
      const m = await this.yanit(id, 'c', oto ? 6 : 22);
      this.hap(null);
      if (!m || m.t !== 'c+' || !Array.isArray(m.T) || !m.T.length) {
        this.yolla({ t: 'x', id });
        if (!iptal && (!oto || !m)) this.red(m);
        return null;
      }
      const foes = o.foes.map(x => x);
      let cf = 0;
      if (sade) {
        const w = F.wild.find(q => q.c === f0),
          g = w?.g;
        if (g) {
          const lv = seviye(F, g.lv);
          foes.push(make(evAt(sec(g.t), lv, 0.35), lv));
        } else foes.push(make(f0.sp, Math.max(2, f0.lv - 1)));
      } else if (foes.length < 2) {
        cf = 1;
        const x = foes[0];
        foes[0] = { ...x, boss: +((x.boss || 1) * 1.75 * ciftPay(x.lv)).toFixed(2) };
        heal(foes[0]);
      }
      const ez = +(zorluk(SET.zor).gelen * (o.ease || 1)).toFixed(3),
        pay = o.trainer ? Math.round(o.trainer.pay || 100) : Math.round(6 + f0.lv * 2.2);
      const c = {
        t: 'c=',
        id,
        tur: 'ikili',
        sd: (Math.random() * 2 ** 31) | 0,
        ar: o.arena,
        w: o.wild ? 1 : 0,
        tr: o.trainer && { n: o.trainer.n, m: o.trainer.m, boss: o.trainer.boss ? 1 : 0 },
        ai: o.trainer?.ai ?? (o.ai || 0),
        ul: o.ult || o.trainer?.boss ? 1 : 0,
        ez,
        zr: SET.zor,
        rs: o.reis || null,
        ck: o.canta || o.trainer?.canta,
        nb: o.nobond ? 1 : 0,
        bk: sade ? null : 0,
        nf: o.wild && !o.noflee ? 0 : 1,
        mu: o.mus || null,
        fo: foes.map(x => paketle(x)),
        cf,
        A: S.team.map(x => paketle(x)),
        B: m.T,
        lb: this.denge(foes),
        ay: [S.name, kilik()],
        by: [m.ad, m.hr],
        ua: Math.round(S.uyum || 0),
        ub: cl(m.uy | 0, 0, 100),
        pay,
      };
      this.yolla({ ...c, pay: Math.round(pay * 0.6) });
      const x = await this.savas(c, 0, { hide: o.hide, back: o.back });
      this.sayac('ik');
      return x;
    } finally {
      this.kilit = 0;
      this.hap(null);
    }
  },
  async ciftDavet(m) {
    const no = s => this.yolla({ t: 'c-', id: m.id, s });
    if (!S.team.length) return no('yok');
    if (!alive()) return no('yorgun');
    if (this.mesgul) return no(this.mesgulNe());
    const ne = m.w ? 'yabaniye karşı' : 'düellosunda';
    if (
      !(m.o && this.ikili) &&
      !(await this.sor(m.id, {
        b: 'İkili savaş!',
        y: `${this.ad}, ${adTemiz(m.n, 'rakip')} ${ne} seni yanında istiyor.`,
        e: 'Katıl',
        h: 'Şimdi değil',
        sn: 18,
        hr: this.E?.hr,
      }))
    )
      return no('hayir');
    if (!this.bagli) return;
    F.busy++;
    this.kilit = 1;
    F.hud.stop();
    try {
      const T = S.team.map(x => paketle(x));
      this.yolla({ t: 'c+', id: m.id, T, uy: Math.round(S.uyum || 0), ad: S.name, hr: kilik() });
      this.hap(`${this.ad} ile savaşa giriyorsun!`);
      sfx('karsilas');
      const c = await Promise.race([this.yanit(m.id, 'c', 12), this.yanit(m.id, 'x', 12)]);
      this.hap(null);
      if (!c || c.t !== 'c=') return;
      const x = await this.savas({ ...c, tur: 'ikili' }, 1);
      await this.misafirSon(x);
    } catch (e) {
      console.error(e);
      this.kopru = null;
      await fade(0);
    } finally {
      this.kilit = 0;
      this.hap(null);
      F.busy--;
      F.grace = 2.6;
      F.refresh();
    }
  },
  /** davetli tarafın savaş sonrası: yer değişmez, yenilirse yarenleri dinlenir */
  async misafirSon(x) {
    this.sayac('ik');
    if (x.res === 'lose') {
      healAll();
      F.setFollow();
    }
    F.hud.refresh();
    await fade(0);
    if (x.res === 'lose') toast('Arkadaşınla bir soluk aldınız. Ottomonların dinlendi.', icon('can'), null);
    F.save();
  },
  sayac(k) {
    const o = this.on();
    o[k] = (o[k] || 0) + 1;
  },
  /** bugünün kaçıncı ödülü */ gunluk(k) {
    const o = this.on(),
      g = new Date().toDateString();
    if (o.gun !== g) {
      o.gun = g;
      o.gs = {};
    }
    o.gs = o.gs || {};
    return (o.gs[k] = (o.gs[k] || 0) + 1);
  },
  // ---------- Sis Nöbeti ----------
  async nobet(z, kr = -1) {
    if (!this.bagli || this.kilit || !NOBET[z]) return;
    kr = kuralTemiz(kr);
    const N = dalga(z, kr),
      K = KURAL[kr] || {};
    if (!S.team.length || !alive()) {
      toast('Önce ottomonlarını dinlendir.', icon('pati'), 'hayir');
      return;
    }
    const id = rid();
    let iptal = false;
    await this.panelKapat();
    if (F.busy) return;
    F.busy++;
    this.kilit = 1;
    let bozuk = false;
    try {
      this.yolla({ t: 'n?', id, z, kr });
      this.hap(`${this.ad} çağrılıyor...`, () => {
        iptal = true;
        this.isler.get(id + 'n')?.(null);
      });
      const m = await this.yanit(id, 'n', 32);
      this.hap(null);
      if (!m || m.t !== 'n+' || !Array.isArray(m.T) || !m.T.length) {
        this.yolla({ t: 'x', id });
        if (!iptal) this.red(m);
        return;
      }
      const L = Math.round(avgLv()),
        lb = this.denge([{ lv: cl(L + NOBET[z].k, 3, MAX_LV) }]);
      let A = S.team.map(x => paketle(x, 1)),
        B = m.T,
        onceki = [],
        son = null,
        i = 0,
        ua = K.uyum || Math.round(S.uyum || 0),
        ub = K.uyum || cl(m.uy | 0, 0, 100);
      const ar = AR[(Math.random() * 6) | 0],
        pay = Math.round((NOBET[z].para + L * 5) * (K.para || (kr >= 0 ? 1.2 : 1)) * (this.gunluk('n') > 5 ? 0.4 : 1));
      for (; i < N; i++) {
        const { f, rs } = dalgaKur(z, i, L, kr),
          dev = f.length < 2,
          c = {
            t: 'c=',
            id,
            tur: 'ikili',
            nt: { i, z, n: N, kr },
            sd: (Math.random() * 2 ** 31) | 0,
            ar,
            w: 1,
            ai: NOBET[z].ai,
            ul: dev && z > 0 ? 1 : 0,
            ez: +(zorluk(SET.zor).gelen * (K.ez || 1)).toFixed(3),
            zr: SET.zor,
            rs,
            nb: 1,
            nf: 1,
            mu: i === N - 1 ? 'boss' : null,
            fo: f.map(x => paketle(x)),
            cf: dev ? 1 : 0,
            A,
            B,
            lb: i ? undefined : lb,
            ay: [S.name, kilik()],
            by: [m.ad, m.hr],
            ua,
            ub,
            pay,
          };
        this.yolla(c);
        const x = await this.savas(c, 0, this.nobetEk(z, i, onceki, kr));
        onceki = [...onceki, ...x.yenilen];
        son = x;
        if (x.res !== 'win' || x.koptu || i === N - 1) break;
        const T = x.takim;
        for (const y of T.slice(0, 2)) this.solukla(y.team, K.sol || NOBET[z].sol);
        A = T[0].team.map(q => paketle(q));
        B = T[1].team.map(q => paketle(q));
        ua = K.uyum || Math.round(S.uyum || 0);
        ub = K.uyum || (T[1].uy = cl(T[1].uy | 0, 0, 100));
        const hz = await this.yanit(id, 'h', 45);
        if (!hz) {
          bozuk = true;
          break;
        }
      }
      await this.nobetSon(z, i, son, bozuk, N);
    } catch (e) {
      console.error(e);
      this.kopru = null;
      await fade(0);
    } finally {
      this.kilit = 0;
      this.hap(null);
      F.busy--;
      F.grace = 2.6;
      F.refresh();
    }
  },
  solukla(T, k = 0.4) {
    for (const c of T) {
      const M = stats(c).can;
      c.hp = c.hp <= 0 ? Math.round(M * Math.max(0.3, k * 0.75)) : Math.min(M, c.hp + Math.round(M * k));
      c.st = null;
      c.stT = 0;
    }
  },
  nobetEk(z, i, onceki, kr) {
    return {
      onceki,
      wild: 1,
      sonYazi: `${NOBET[z].ad} nöbeti tamam!`,
      ekOdul:
        i < dalga(z, kr) - 1
          ? null
          : async () => {
              for (const [k, n] of nobetOdul(z, kr)) {
                give(k, n);
                toast(`${ITEMS[k].n}${n > 1 ? ' ×' + n : ''} aldın!`, itIcon(ITEMS[k]));
              }
              const o = this.on();
              o.nb = Math.max(o.nb || 0, z + 1);
              this.sayac('nt');
              dostVer(12 + z * 3, 'nobet');
            },
    };
  },
  async nobetSon(z, i, x, bozuk, N) {
    F.setFollow();
    F.hud.refresh();
    await fade(0);
    if (x.res === 'lose') toast(`${i + 1}. dalgada geri çekildiniz. Ottomonların sapasağlam; yeniden deneyin!`, icon('fener'), null);
    else if (bozuk || (x.koptu && i < N - 1)) toast('Arkadaşının bağlantısı koptu, nöbet yarım kaldı.', icon('dost'), 'hayir');
    F.save();
  },
  async nobetDavet(m) {
    const no = s => this.yolla({ t: 'n-', id: m.id, s }),
      z = cl(m.z | 0, 0, NOBET.length - 1),
      kr = kuralTemiz(m.kr),
      N = dalga(z, kr);
    if (!S.team.length) return no('yok');
    if (this.mesgul) return no(this.mesgulNe());
    if (
      !(await this.sor(m.id, {
        b: 'Sis Nöbeti',
        y: `${this.ad} seni ${NOBET[z].ad} nöbetine çağırıyor: art arda ${N} dalga sisli ottomon.${kr >= 0 ? ` Haftanın kuralı: ${KURAL[kr].ad}.` : ''}`,
        e: 'Katıl',
        h: 'Şimdi değil',
        sn: 28,
        hr: this.E?.hr,
      }))
    )
      return no('hayir');
    if (!this.bagli) return;
    F.busy++;
    this.kilit = 1;
    F.hud.stop();
    try {
      this.yolla({ t: 'n+', id: m.id, T: S.team.map(x => paketle(x, 1)), uy: Math.round(S.uyum || 0), ad: S.name, hr: kilik() });
      let onceki = [],
        x = null,
        i = 0,
        bozuk = false;
      for (; i < N; i++) {
        this.hap(i ? `${i + 1}. dalga yaklaşıyor...` : 'Sis yaklaşıyor...');
        const c = await Promise.race([this.yanit(m.id, 'c', 60), this.yanit(m.id, 'x', 60)]);
        this.hap(null);
        if (!c || c.t !== 'c=') {
          bozuk = true;
          break;
        }
        x = await this.savas({ ...c, tur: 'ikili', nt: { i, z, n: N } }, 1, this.nobetEk(z, i, onceki, kr));
        onceki = [...onceki, ...x.yenilen];
        if (x.res !== 'win' || x.koptu || i === N - 1) break;
        this.yolla({ t: 'h', id: m.id });
      }
      if (x) await this.nobetSon(z, i, x, bozuk, N);
      else {
        toast('Nöbet başlamadı.', icon('fener'), 'hayir');
        await fade(0);
      }
    } catch (e) {
      console.error(e);
      this.kopru = null;
      await fade(0);
    } finally {
      this.kilit = 0;
      this.hap(null);
      F.busy--;
      F.grace = 2.6;
      F.refresh();
    }
  },
  // ---------- düello ----------
  /** a: {n: yaren sayısı, e: eşit seviye, g: eşit cevher ve emek, s: sürpriz takım} */
  async duello(a) {
    if (!this.bagli || this.kilit) return;
    if (!a.s && !S.team.length) {
      toast('Ottomonun yok; "Sürpriz takım" ile oynayabilirsiniz.', icon('pati'), 'hayir');
      return;
    }
    const id = rid(),
      sd = (Math.random() * 2 ** 31) | 0,
      ar = AR[(Math.random() * 6) | 0];
    let iptal = false;
    await this.panelKapat();
    if (F.busy) return;
    F.busy++;
    this.kilit = 1;
    this.teklif = { id, h: 'd' };
    let m = null;
    try {
      this.yolla({ t: 'd?', id, a, sd, ar });
      this.hap(`${this.ad} düelloya çağrılıyor...`, () => {
        iptal = true;
        this.isler.get(id + 'd')?.(null);
      });
      m = await this.yanit(id, 'd', 32);
      this.hap(null);
    } finally {
      this.kilit = 0;
      this.teklif = null;
      F.busy--;
    }
    if (!m || m.t !== 'd+') {
      this.yolla({ t: 'x', id });
      if (!iptal) this.red(m, 'düelloyu');
      return;
    }
    await this.duelloya(id, a, sd, ar, 0);
  },
  async duelDavet(m) {
    const a = { n: [1, 3, 5].includes(m.a?.n) ? m.a.n : 3, e: m.a?.e ? 1 : 0, g: m.a?.g ? 1 : 0, s: m.a?.s ? 1 : 0 },
      no = s => this.yolla({ t: 'd-', id: m.id, s });
    /* rövanş: sonuç ekranı kapanana dek bekle */ for (let i = 0; i < 100 && this.dsn && this.bagli; i++) {
      window.__dson?.yaz(`${this.ad} rövanş istiyor!`);
      await new Promise(r => setTimeout(r, 250));
    }
    if (this.erken.delete(m.id + 'x')) return;
    if (this.teklif && this.bagli) {
      if (this.oda.o < this.oda.es.o) return;
      /* ikimiz de aynı anda çağırdık: küçük olanın daveti geçerli */ this.karsi = this.teklif.h === 'd' ? 1 : 0;
      this.teklifBoz();
      await new Promise(r => setTimeout(r, 60));
    }
    if (this.mesgul) return no(this.mesgulNe());
    if (!a.s && !S.team.length) return no('yok');
    if (
      !this.karsi &&
      !(await this.sor(m.id, {
        b: 'Düello!',
        y: `${this.ad} seni düelloya çağırıyor. ${a.s ? 'Sürpriz takım' : 'Kendi ottomonlarınızla'}, ${a.n}'e ${a.n}${a.e && !a.s ? ', eşit seviye' : ''}${a.g && !a.s ? ', eşit cevher ve emek' : ''}.`,
        e: 'Kabul et',
        h: 'Şimdi değil',
        sn: 28,
        hr: this.E?.hr,
      }))
    ) {
      this.karsi = 0;
      return no('hayir');
    }
    this.karsi = 0;
    if (!this.bagli) return;
    this.yolla({ t: 'd+', id: m.id });
    await this.duelloya(m.id, a, m.sd, AR.includes(m.ar) ? m.ar : 'cayir', 1);
  },
  async duelloya(id, a, sd, ar, ben) {
    F.busy++;
    this.kilit = 1;
    F.hud.stop();
    let x = null;
    try {
      const gel = this.yanit(id, 'T', 110),
        T = await takimSec(a, S.team, 60);
      if (!T) {
        this.yolla({ t: 'Tx', id });
        return;
      }
      const P = T.map(c => paketle(c, 1));
      this.yolla({ t: 'T', id, T: P });
      let iptal = false;
      this.hap(`${this.ad} takımını seçiyor...`, () => {
        iptal = true;
        this.yolla({ t: 'Tx', id });
        this.isler.get(id + 'T')?.(null);
      });
      const m = await gel;
      this.hap(null);
      if (!m || m.t !== 'T' || !cozL(m.T).length) {
        if (!iptal) toast(m ? `${this.ad} düellodan vazgeçti.` : 'Düello başlamadı.', icon('dost'), 'hayir');
        return;
      }
      const lv = { ...(a.e || a.s ? { lo: 40, hi: 40 } : {}), es: a.g || a.s ? 1 : 0 },
        ben2 = [S.name, kilik()],
        o2 = [this.ad, this.E?.hr],
        c = { id, tur: 'duello', sd, ar, A: ben ? m.T.slice(0, a.n) : P, B: ben ? P : m.T.slice(0, a.n), la: lv, lb: lv, ay: ben ? o2 : ben2, by: ben ? ben2 : o2 };
      this.dsn = 1;
      x = await this.savas(c, ben);
      await fade(0);
    } catch (e) {
      console.error(e);
      this.kopru = null;
      await fade(0);
    } finally {
      this.hap(null);
      if (!x) {
        this.dsn = 0;
        this.kilit = 0;
        F.busy--;
        F.grace = 2;
        F.hud.visible(true);
      }
    }
    if (!x) return;
    let yine = false;
    try {
      const o = this.on();
      let od = 0;
      if (!x.koptu) {
        if (x.res === 'win') o.gal = (o.gal || 0) + 1;
        else if (x.res === 'lose') o.mag = (o.mag || 0) + 1;
        else o.ber = (o.ber || 0) + 1;
        if (this.gunluk('d') <= 6) {
          od = x.res === 'win' ? 150 : 60;
          S.money += od;
        }
      }
      F.hud.refresh();
      F.save();
      yine = await duelSonuc({ x, ad: this.ad, od, on: o, hr: this.E?.hr });
    } finally {
      this.kilit = 0;
      F.busy--;
      F.grace = 2;
      F.hud.visible(true);
    }
    if (yine && this.bagli) await Promise.race([this.duello(a), new Promise(r => setTimeout(r, 120))]);
    this.dsn = 0;
  },
  async paylas() {
    const u = this.baglanti(),
      t = `Ottomon'da birlikte oynayalım! Oda kodum: ${kodYaz(this.oda.kod)}\n${u}`;
    try {
      if (window.YarenApp?.paylas) {
        window.YarenApp.paylas(t);
        return;
      }
    } catch {}
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Ottomon', text: t });
        return;
      }
    } catch (e) {
      if (e?.name === 'AbortError') return;
    }
    this.kopyala(t);
  },
  async kopyala(t = this.baglanti()) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch {
      try {
        const a = h('textarea');
        a.value = t;
        a.style.cssText = 'position:fixed;opacity:0;user-select:text;-webkit-user-select:text';
        document.body.append(a);
        a.select();
        ok = document.execCommand('copy');
        a.remove();
      } catch {}
    }
    toast(ok ? 'Davet kopyalandı. Arkadaşına yapıştır.' : 'Kopyalanamadı. Kodu arkadaşına söyle.', icon('ok'), null);
  },
};
takasDinle(Ark);
dunyaKur(Ark);
durusKur(Ark);
G.ark = Ark;
window.ARK = Ark;
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) Ark.oda?.uyan();
});
addEventListener('online', () => Ark.oda?.uyan());
/* oyun açıkken davet bağlantısına dokunulursa sayfa yenilenmez, yalnızca adres değişir */
addEventListener('hashchange', () => {
  const k = Ark.linkten();
  if (!k) return;
  if (!F.W) {
    toast(`${kodYaz(k)} odasına davetlisin. Oyuna girince buluşursunuz.`, icon('dost'), null);
    return;
  }
  Ark.sonra = null;
  if (Ark.oda?.kod === k) return;
  if (Ark.kopru || Ark.kilit) {
    toast('Önce bu savaşı bitir, sonra bağlantıya yeniden dokun.', icon('dost'), 'hayir');
    return;
  }
  Ark.gir(k);
  toast(`${kodYaz(k)} odasına giriliyor...`, icon('dost'), null);
});
