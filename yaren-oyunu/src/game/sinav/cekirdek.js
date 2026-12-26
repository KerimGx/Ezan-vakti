// Fener sınavları: ortak düzen. Kart → 3-2-1 → oyun → ara noktadan yeniden dene / bırak → yıldızlı sonuç
// Bir sınav = sinavEkle('f_ova', { ad, ic, soz, nasil, yar, ara, sure, hata, kur(E), basla(E, n), kare(E, dt) }). Bütün oynanış kare() içindedir (bekleme yok)
import * as THREE from 'three';
import { G, damp, dampA, toScreen, wait } from '../../core.js';
import { U } from '../../gfx/materials.js';
import { rng } from '../../world/kit.js';
import { GUN } from '../../world/gun.js';
import { SPECIES } from '../../data/species.js';
import { ELEM } from '../../data/elements.js';
import { S, SET, buzz, give, save } from '../state.js';
import { F } from '../field.js';
import { eklenti, olay } from '../eklenti.js';
import { btn, h, icon, pic, root, tap } from '../../ui/dom.js';
import { IN, cine, closeDialog, fade, gecDur, itemToast, say } from '../../ui/hud.js';
import { music, muzikVar, sesVar, sfx } from '../../audio.js';
import { hunerler } from '../huner.js';
import { Arac } from './arac.js';
import { acik, yolBul, yolda } from './yol.js';
const hyp = Math.hypot,
  kis = (x, a, b) => Math.max(a, Math.min(b, x));
const tmpY = [0, 0, 0],
  isP = new THREE.Vector3(),
  isS = { x: 0, y: 0, v: 0 };
export const SINAV = {};
export const sinavEkle = (f, t) => (SINAV[f] = { f, ara: 3, sure: 120, hata: 2, canAd: 'Alev', canIc: 'koz', ...t });
/** kayıt: { y yıldız, t en iyi süre, h en az hata, n deneme, k üst üste yenilgi } */
export const sinavKayit = f => S.sinav?.[f] || { y: 0, n: 0, k: 0 };
export const sinavYildiz = () => Object.values(S.sinav || {}).reduce((a, q) => a + (q.y || 0), 0);
const YEDEK = {
  geri3: 'tik',
  basla: 'iyi',
  bitis: 'gorev',
  alev: 's_koz',
  ruzgar_es: 'yel',
  cark: 'gurle',
  topla: 'boncuk',
  buz_kir: 'kir',
  duduk: 'gurle',
  islik: 'selam',
  koyun: 'gel',
};
export const sureYaz = t => `${(t / 60) | 0}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
let AKT = null;
export const sinavda = () => AKT;
/** takımda bu elementlerden birini taşıyan ilk yaren */
export const yarBul = (el = []) => S.team.find(c => SPECIES[c.sp] && SPECIES[c.sp].el.some(e => el.includes(e)));
export class Sinav extends Arac {
  constructor(t, o = {}) {
    super(F.W, F.fx, !!o.hizli);
    this.t = t;
    this.F = F;
    this.p = F.p;
    this.d = {};
    this.nokta = 0;
    this.sure = this.hata = this.zaman = 0;
    this.can = 1;
    this.on = false;
    this.mod = 'yuru';
    this.vmax = 4.6;
    this.vk = 1;
    this.yz = this.vy = 0;
    this.kilit = 0;
    this.kk = { yaw: null, pitch: 0.5, d: 8.6 };
    this.basili = this.basildi = false;
    this.kay = o.kay || sinavKayit(t.f);
    this.yen = 0;
    this.yanlis = 0;
    this.zor = o.zor ?? [0.55, 1, 1.25][SET.zor] ?? 1;
    this.kol = o.kol || 0; // kaçıncı hazırlık adımı
    this.o = o;
    this.rnd = rng(o.tohum ?? ((Math.random() * 1e5) | 0) + 1);
    this.yar = o.yar === undefined ? yarBul(t.yar?.el) : o.yar;
    this.yk = this.yar ? 1 : 0;
  }
  /** o anki zorluk: ayar × üst üste yenilgiyle yumuşama */
  get z() {
    return kis(this.zor * (1 - 0.09 * Math.min(4, this.yen + (this.kay.k || 0) * 0.5)), 0.35, 1.3);
  }
  /** Masal, Yolcu, Usta değerleri arasından zorluğa uyan */
  m(a, b, c) {
    const z = this.z;
    return z < 1 ? b + ((a - b) * (1 - z)) / 0.45 : b + ((c - b) * (z - 1)) / 0.25;
  }
  // ---- oynanış yardımcıları ----
  yer(x, z, ry) {
    const p = F.p;
    p.set(x, this.W.height(x, z), z);
    F.ry = ry;
    F.spd = 0;
    this.yz = this.vy = 0;
    if (this.hizli) return;
    F.hero.position.copy(p);
    F.trail = [];
    F.follow && F.setPosFollow();
    F.cam.yaw = this.kk.yaw ?? ry + Math.PI;
    F.cam.pitch = this.kk.pitch;
    F.cam.d = this.kk.d;
    if (!F.camFix) F.snap();
  }
  hasar(k, neden, sessiz) {
    if (!this.on) return;
    this.can = Math.max(0, this.can - k);
    if (!sessiz) {
      this.ses('hayir');
      this.vur();
    }
    if (this.can <= 0) this.yenil(neden);
  }
  iyi(k) {
    this.can = Math.min(1, this.can + k);
  }
  yanlisYap(k = 1) {
    this.hata += k;
  }
  /** ara noktaya varıldı */
  araNokta(n = this.nokta + 1) {
    this.nokta = n;
    this.can = Math.min(1, this.can + 0.6);
    this.yanlis = 0;
    this.ses('fener');
    this.soyle('Ara nokta!', 'i');
    const p = this.p;
    this.sok(new THREE.Vector3(p.x, p.y + 0.15, p.z), '#ffd98a', 4, 0.9);
    this.fx({ kind: 'star', n: 22, p: new THREE.Vector3(p.x, p.y + 1.2, p.z), r: 0.8, sp: [0.8, 2.4], c: ['#ffe9a0', '#ffd15c'], s: [0.2, 0.5], life: 1 });
  }
  yenil(neden) {
    if (!this.on) return;
    this.on = false;
    this.neden = neden;
    this.son = 'yenil';
    this.coz?.('yenil');
  }
  basar() {
    if (!this.on) return;
    this.on = false;
    this.son = 'basar';
    this.coz?.('basar');
  }
  /** yol boyunca ileride parlayan oklar; her karede yolIz(u) */
  izKur(L, c = '#ffe08a', n = 5) {
    this.izL = L;
    this.izler = this.hizli ? [] : Array.from({ length: n }, () => this.ok(0.8, c, { a: 0.75 }));
  }
  yolIz(u, ara = 3.2) {
    this.izler.forEach((o, i) => {
      const d = (Math.floor(u / ara) + 1 + i) * ara,
        q = yolda(this.izL, d, tmpY);
      o.visible = d < this.izL[this.izL.length - 1][2];
      if (o.visible && o.du !== d) {
        o.du = d;
        o.koy(q[0], q[1], q[2]);
      }
      o.material.opacity = 0.75 * (1 - (d - u) / (ara * (this.izler.length + 1)));
    });
  }
  /** taşınan alev: kahramanın önünde parlar, can azaldıkça küçülür */
  alevKare(dt, c = '#ffb45a') {
    if (this.hizli) return;
    const a = (this.alev = this.alev || this.parilti(c, 1, 0, 0, 0)),
      p = F.p,
      y = p.y + this.yz + 1.25;
    a.position.set(p.x + Math.sin(F.ry) * 0.42 - Math.cos(F.ry) * 0.3, y, p.z + Math.cos(F.ry) * 0.42 + Math.sin(F.ry) * 0.3);
    a.scale.setScalar((0.7 + this.can * 1.3) * (0.92 + Math.sin(this.zaman * 17) * 0.08));
    if (Math.random() < dt * (6 + this.can * 16))
      this.fx({ kind: 'flame', p: a.position, r: 0.05, v: [0, 0.9, 0], c: ['#fff0b0', c, '#ff7a4a'], s: 0.2 + this.can * 0.16, s1: 0.04, life: 0.45 });
  }
  /** kamera yolun ileri yönüne bakar */
  kamYol(u, on = 7) {
    const p = F.p,
      q = yolda(this.izL, u + on, tmpY);
    this.kk.yaw = Math.atan2(q[0] - p.x, q[1] - p.z) + Math.PI;
  }
  /** ekran dışında kalan hedefleri kenarda gösteren oklar. L: [{ x, y, z, c }] */
  isaret(L) {
    if (this.hizli || !this.el) return;
    this.oklar = this.oklar || [];
    const W = innerWidth,
      H = innerHeight,
      m = Math.min(W, H) * 0.13;
    for (let i = 0; i < Math.max(L.length, this.oklar.length); i++) {
      let e = this.oklar[i];
      const q = L[i];
      if (!e) {
        e = this.oklar[i] = h('div', 'so', icon('yukari'));
        this.el.append(e);
      }
      if (!q) {
        e.style.opacity = 0;
        continue;
      }
      const s = toScreen(isP.set(q.x, q.y, q.z), isS),
        on = s.v && s.x > m * 0.6 && s.x < W - m * 0.6 && s.y > m * 1.6 && s.y < H - m * 0.4;
      e.style.opacity = on ? 0 : 1;
      if (on) continue;
      let dx = s.x - W / 2,
        dy = s.y - H / 2;
      if (!s.v) {
        // arkada kalan hedef: kameraya göre yön
        const a = Math.atan2(q.x - F.p.x, q.z - F.p.z) - Math.atan2(F.p.x - G.cam.position.x, F.p.z - G.cam.position.z);
        dx = -Math.sin(a);
        dy = -Math.cos(a);
      }
      const k = Math.min((W / 2 - m) / (Math.abs(dx) || 1), (H / 2 - m * (dy < 0 ? 2.1 : 1)) / (Math.abs(dy) || 1));
      e.style.color = q.c || '#ffe08a';
      e.style.transform = `translate(${W / 2 + dx * k}px,${H / 2 + dy * k}px) translate(-50%,-50%) rotate(${Math.atan2(dx, -dy)}rad)`;
    }
  }
  /** sabit meydan kamerası: o ortası, bütün alan ekranda; kahramanı hafifçe izler */
  meydan(o, { d = 19, pitch = 0.92, yaw = 0, iz = 0.3, dy = 0 } = {}) {
    this.kk = { yaw, pitch, d: 8 };
    F.cam.yaw = yaw;
    if (this.hizli) return;
    this.md = { o, d, pitch, yaw, iz, y: this.W.height(o[0], o[1]) + dy };
    F.camFix = { p: new THREE.Vector3(), l: new THREE.Vector3(), k: 5 };
    this.ayak = this.ayak || this.halka(0.62, '#fff2c0', { a: 0.85, w: 0.13, n: 24 });
    this.mdKare();
    F.camUp(1, true);
  }
  mdKare() {
    const m = this.md,
      f = F.camFix;
    if (!m || !f) return;
    const x = m.o[0] + (F.p.x - m.o[0]) * m.iz,
      z = m.o[1] + (F.p.z - m.o[1]) * m.iz,
      c = Math.cos(m.pitch) * m.d;
    this.ayak.koy(F.p.x, F.p.z);
    f.l.set(x, m.y + 0.5, z);
    f.p.set(x + Math.sin(m.yaw) * c, m.y + Math.sin(m.pitch) * m.d, z + Math.cos(m.yaw) * c);
  }
  zipla(v = 5.2) {
    if (this.yz > 0.02) return false;
    this.vy = v;
    this.yz = 0.03;
    this.ses('sicra');
    return true;
  }
  /** dış itki (rüzgâr, akıntı) */
  it(dx, dz) {
    this.W.move(F.p, dx, dz, 0.32);
  }
  kahraman(ad) {
    if (!this.hizli) F.hero.anim.play(ad);
  }
  /** kahramanın duruşu (siper, tasi, cek...); null bırakır */
  durus(ad) {
    if (!this.hizli && F.hero.anim.pose !== ad) F.hero.anim.pose = ad;
  }
  ses(n, o) {
    if (!this.hizli) sfx(sesVar(n) ? n : YEDEK[n] || n, o);
  }
  vur() {
    if (this.hizli) return;
    buzz(30);
    G.shake = Math.max(G.shake, 0.12);
    this.el.classList.remove('vr');
    void this.el.offsetWidth;
    this.el.classList.add('vr');
  }
  bas() {
    if (!this.tus_ || this.panel || !this.on) return;
    if (!this.basili) this.basildi = true;
    this.basili = true;
    this.tb?.classList.add('dn');
  }
  birak() {
    this.basili = false;
    this.tb?.classList.remove('dn');
  }
  // ---- döngü ----
  hiz(dt) {
    if (this.mod !== 'yuru' || !this.on || this.panel) return 0;
    const m = Math.min(1, hyp(IN.x, IN.y));
    if (m < 0.06 || this.kilit > 0) return 0;
    F.ry = dampA(F.ry, Math.atan2(IN.x, IN.y) + F.cam.yaw, 13, dt);
    return this.yalnizDon ? 0 : (m > 0.82 ? 1 : m * 0.8) * this.vmax * this.vk;
  }
  kare(dt) {
    if (this.bitti) return;
    if (this.panel) {
      G.paused = true;
      return;
    }
    this.zaman += dt;
    if (this.saat != null) GUN.h = this.saat;
    if (this.kilit > 0) this.kilit -= dt;
    if (this.yz > 0) {
      this.vy -= 14.5 * dt;
      this.yz = Math.max(0, this.yz + this.vy * dt);
      if (!this.hizli) F.hero.position.y = F.p.y + this.yz;
    }
    if (this.on) {
      this.sure += dt;
      this.t.kare(this, dt);
      this.basildi = false;
    }
    this.t.hep?.(this, dt);
    if (this.hizli) return;
    for (const a of this.A) a.update(dt);
    if (!this.W.lit && !this.W.wave) U.uWave.value.z = damp(U.uWave.value.z, this.renk ?? 4.5 + this.can * 6.5, 3, dt);
    if (this.md) this.mdKare();
    const k = this.kk,
      c = F.cam;
    if (!F.camFix && k.yaw != null) {
      if (G.t - IN.drag > 0.9) c.yaw = dampA(c.yaw, k.yaw, k.hiz || 2.2, dt);
      c.pitch = damp(c.pitch, k.pitch, 2, dt);
      c.d = damp(c.d, k.d, 2, dt);
    }
    this.goster(dt);
  }
  /** görüntüsüz hızlı adım (zorluk ölçümü) */
  adim(dt) {
    const mv = this.hiz(dt);
    F.spd = damp(F.spd, mv, 11, dt);
    if (F.spd > 0.08) this.W.move(F.p, Math.sin(F.ry) * F.spd * dt, Math.cos(F.ry) * F.spd * dt, 0.32);
    else F.p.y = this.W.height(F.p.x, F.p.z);
    if (this.kk.yaw != null) F.cam.yaw = dampA(F.cam.yaw, this.kk.yaw, this.kk.hiz || 2.2, dt);
    this.kare(dt);
  }
  // ---- gösterge ----
  arayuz() {
    gecDur();
    const t = this.t;
    this.gb = h('i');
    this.gn = h('div', 'sn', ...Array.from({ length: t.ara }, () => icon('fener')));
    this.gs = h('b', '', '0:00');
    this.gx = h('span', 'sx', '');
    this.gm = h('div', 'sm');
    this.gp = h('div', 'sp');
    this.gy = this.yar && h('div', 'sy', pic(this.yar.sp, 'disc', { sh: this.yar.sh }));
    this.tb = h('div', 'act touch none snt', (this.ti = h('span', '')), (this.tt = h('span', '')));
    const bir = () => this.birak();
    this.tb.addEventListener('pointerdown', e => {
      e.stopPropagation();
      try {
        this.tb.setPointerCapture(e.pointerId);
      } catch (x) {
        /* yapay dokunuş */
      }
      this.bas();
    });
    for (const x of ['pointerup', 'pointercancel']) this.tb.addEventListener(x, bir);
    this.kd = e => {
      if (e.key === 'Escape' && e.type === 'keydown') window.__menuClose?.();
      if (e.key !== ' ' && e.key !== 'e' && e.key !== 'Enter') return;
      if (e.type === 'keyup') bir();
      else if (!e.repeat) this.bas();
    };
    addEventListener('keydown', this.kd);
    addEventListener('keyup', this.kd);
    this.gizli = () => {
      if (document.hidden) this.duraklat();
    };
    document.addEventListener('visibilitychange', this.gizli);
    this.el = h(
      'div',
      'snv' + (SET.sol ? ' sol' : '') + (t.hafif ? ' hf' : ''),
      h('div', 'sk'),
      h('div', 'su', icon(t.canIc, 'sc'), h('div', 'bar', this.gb), this.gn, this.gx, this.gs, this.gy),
      this.gm,
      this.gp,
      this.tb,
      tap(h('div', 'key touch sd', icon('menu')), () => this.duraklat()),
    );
    root().append(this.el);
  }
  goster() {
    if (!this.el) return;
    const c = Math.round(this.can * 50) * 2,
      s = Math.floor(this.kalan ?? this.sure);
    if (c !== this.c0) {
      this.c0 = c;
      this.gb.style.width = c + '%';
      this.gb.parentNode.className = 'bar' + (c < 28 ? ' low' : c < 55 ? ' mid' : '');
      this.el.classList.toggle('az', c < 28);
    }
    if (s !== this.s0) {
      this.s0 = s;
      this.gs.textContent = sureYaz(Math.max(0, s));
    }
    if (this.nokta !== this.n0) {
      this.n0 = this.nokta;
      [...this.gn.children].forEach((e, i) => e.classList.toggle('on', i < this.nokta));
    }
    if (this.sayac !== this.x0) {
      this.x0 = this.sayac;
      this.gx.textContent = this.sayac || '';
    }
    if (this.mt > 0 && (this.mt -= G.dt) <= 0) this.gm.classList.remove('on');
  }
  /** eylem düğmesi: yazısı ve simgesi; null gizler */
  tus(t, ic = 'el') {
    const k = t ? t + ic : null;
    if (k === this.tus_) return;
    this.tus_ = k;
    if (!t) this.basili = false;
    if (this.hizli) return;
    this.tb.classList.toggle('none', !t);
    if (t) {
      this.ti.replaceChildren(icon(ic));
      this.tt.textContent = t;
    }
  }
  /** üstteki yönlendirme satırı */
  yaz(t, sn = 4) {
    if (this.hizli) return;
    this.gm.textContent = t;
    this.gm.classList.add('on');
    this.mt = sn;
  }
  /** ortada bir anlık sözcük. c: 'i' iyi, 'k' kötü, 'u' uyarı */
  soyle(t, c = 'i') {
    if (this.hizli) return;
    this.gp.textContent = t;
    this.gp.className = 'sp';
    void this.gp.offsetWidth;
    this.gp.className = 'sp a ' + c;
  }
  /** duraklat penceresi */
  duraklat() {
    if (this.panel || !this.el || !this.acikMi || this.hizli) return;
    this.panel = 1;
    G.paused = true;
    F.hud.stop();
    this.birak();
    const kapa = v => {
      if (!this.panel) return;
      sh.remove();
      this.panel = null;
      G.paused = false;
      window.__menuClose = () => this.duraklat();
      if (v && this.on) {
        this.on = false;
        this.coz?.(v);
      } else if (v) this.istek = v;
    };
    const sh = h(
      'div',
      'shade',
      h(
        'div',
        'panel modal',
        h('h2', '', this.t.hafif ? this.t.ad : 'Sınav bekliyor'),
        h('p', '', this.t.hafif ? this.t.birak : 'Nefeslen, acele yok. Bırakırsan düelloyu yeniden yapman gerekmez.'),
        h(
          'div',
          'row',
          btn('gold', 'Devam et', () => kapa()),
          btn('soft', this.t.hafif ? 'Baştan' : 'Ara noktadan', () => kapa('yeniden')),
          btn('red', 'Bırak', () => kapa('birak')),
        ),
      ),
    );
    root().append(sh);
    window.__menuClose = () => kapa();
  }
  // ---- akış ----
  kur() {
    const W = this.W;
    this.once = { x: F.p.x, z: F.p.z, ry: F.ry, lit: W.lit, d: F.cam.d, pitch: F.cam.pitch, yaw: F.cam.yaw, saat: GUN.h };
    this.kenaraAl();
    if (!this.hizli) {
      if (W.lit && !this.t.hafif) {
        W.wave = null;
        W.setLit(false);
      }
      F.camFix = null;
      F.folYer = this.t.yoldas === 'yanda' ? null : { gizle: 1 }; // kamera sınavı göstersin
    }
    this.t.kur(this);
  }
  basla(n) {
    this.nokta = n;
    this.can = 1;
    this.kilit = 0;
    this.yalnizDon = false;
    this.vk = 1;
    this.basili = this.basildi = false;
    this.t.basla(this, n);
  }
  bitir(ok, tekrar) {
    const W = this.W,
      o = this.once;
    this.on = false;
    this.bitti = true;
    this.acikMi = 0;
    this.t.sil?.(this);
    this.alev = null;
    this.temizle();
    if (this.hizli) return;
    this.el?.remove();
    this.el = null;
    removeEventListener('keydown', this.kd);
    removeEventListener('keyup', this.kd);
    document.removeEventListener('visibilitychange', this.gizli);
    window.__menuClose = null;
    if (F.W !== W) return;
    F.camFix = null;
    F.sabitY = null;
    F.folYer = null;
    F.hizA = null;
    F.hero.visible = true;
    F.hero.rotation.x = F.hero.rotation.z = 0;
    F.hero.anim.pose = null;
    F.cam.d = 7.4;
    F.cam.pitch = o.pitch;
    F.cam.yaw = o.yaw;
    U.uWind.value = 1;
    GUN.h = o.saat;
    F.hud.yuru(0);
    if (!ok || !this.t.kal) this.yerineDon();
    if (this.t.hafif) return;
    if (o.lit) tekrar && ok ? W.ignite() : W.setLit(true);
    else if (!W.lit) W.setLit(false);
  }
  yerineDon() {
    const o = this.once;
    F.p.set(o.x, this.W.height(o.x, o.z), o.z);
    F.ry = o.ry;
    F.spd = 0;
    F.hero.position.copy(F.p);
    F.trail = [];
    F.follow && F.setPosFollow();
    F.snap();
  }
  tur() {
    return new Promise(res => {
      this.coz = r => {
        this.coz = null;
        res(r);
      };
      if (this.istek) {
        const i = this.istek;
        this.istek = null;
        this.coz(i);
        return;
      }
      this.on = true;
    });
  }
  async geriSay() {
    for (const t of ['3', '2', '1']) {
      this.soyle(t, 'g');
      this.ses('geri3');
      await wait(0.62);
      if (this.istek || F.W !== this.W) return;
    }
    this.soyle('Başla!', 'i');
    this.ses('basla');
  }
}
const yildizlar = (n, c = '') =>
  h(
    'div',
    'ysr ' + c,
    [0, 1, 2].map(i => icon('yildiz', i < n ? 'on' : '')),
  );
/** başlangıç kartı → true başla */
function kart(t, E, tekrar) {
  const k = sinavKayit(t.f),
    el = t.yar?.el || [],
    y = E.yar;
  return new Promise(res => {
    const son = v => {
      sh.remove();
      window.__menuClose = null;
      res(v);
    };
    const sh = h(
      'div',
      'shade',
      h(
        'div',
        'panel modal snk',
        h(
          'div',
          'sb',
          icon(t.ic, 'bk'),
          h('div', '', h('small', '', tekrar ? 'Fener sınavı · yeniden' : 'Fener sınavı'), h('h2', '', t.ad)),
          k.y ? yildizlar(k.y, 'kc') : null,
        ),
        h(
          'div',
          'sl',
          t.nasil.map(([ic, a]) => h('div', '', icon(ic), h('span', '', a))),
        ),
        t.yar
          ? h(
              'div',
              'sya' + (y ? ' on' : ''),
              y ? pic(y.sp, 'disc', { sh: y.sh }) : icon('pati'),
              h('span', '', y ? `${y.ad || SPECIES[y.sp].n} yanında: ${t.yar.iyi}.` : `Takımında ${el.map(e => ELEM[e].n).join(' ya da ')} ottomonu olursa ${t.yar.iyi}.`),
            )
          : null,
        h(
          'div',
          'shd',
          h('span', '', icon('yildiz'), 'Bitir'),
          h('span', '', icon('yildiz'), sureYaz(t.sure) + ' içinde'),
          h('span', '', icon('yildiz'), t.hata ? `En çok ${t.hata} hata` : 'Hatasız'),
        ),
        h(
          'div',
          'row',
          btn('gold', 'Başlayalım!', () => son(true)),
          btn('soft', 'Sonra', () => son(false)),
        ),
      ),
    );
    root().append(sh);
    window.__menuClose = () => son(false);
  });
}
/** yenilgi penceresi → 'dene' | 'gec' | 'birak' */
function yenildi(E, neden) {
  return new Promise(res => {
    const son = v => {
      sh.remove();
      res(v);
    };
    const g = E.yanlis >= 3;
    const sh = h(
      'div',
      'shade',
      h(
        'div',
        'panel modal',
        h('h2', '', E.t.sonuk || 'Alev söndü...'),
        h('p', '', neden || 'Bir nefes al, yeniden dene.'),
        h('p', 'hint2', E.nokta ? 'Son ara noktadan başlayacaksın.' : 'Baştan başlayacaksın.', ' ', E.yen > 1 ? 'Yol bu kez biraz daha yumuşak.' : ''),
        h(
          'div',
          'row',
          btn('gold', 'Yeniden dene', () => son('dene')),
          g ? btn('', 'Ottomonuna güven', () => son('gec')) : null,
          btn('soft', 'Bırak', () => son('birak')),
        ),
        g ? h('p', 'hint2 ust', 'Ottomonun bu bölümü senin yerine geçer; sınav tek yıldızla biter.') : null,
      ),
    );
    root().append(sh);
  });
}
const ODUL = [
  ['altin_yag', 2],
  ['lokum', 2],
  ['ceviz', 1],
];
async function sonuc(E, tekrar) {
  const t = E.t,
    k = { ...sinavKayit(t.f) },
    y = E.gecti ? 1 : 1 + (E.sure <= t.sure ? 1 : 0) + (E.hata <= t.hata ? 1 : 0),
    yeni = Math.max(0, y - (k.y || 0));
  const L = ODUL.slice(k.y || 0, (k.y || 0) + yeni);
  k.t = k.t ? Math.min(k.t, E.sure) : E.sure;
  k.t = +k.t.toFixed(1);
  k.h = k.h == null ? E.hata : Math.min(k.h, E.hata);
  k.y = Math.max(k.y || 0, y);
  k.k = 0;
  S.sinav = { ...S.sinav, [t.f]: k };
  olay('sinav', { f: t.f, y, sure: E.sure, hata: E.hata, tekrar: !!tekrar });
  sfx(sesVar('bitis') ? 'bitis' : 'gorev');
  const ys = yildizlar(0, 'by');
  const p = new Promise(res => {
    const b = btn('gold', 'Devam', () => {
      sh.remove();
      res();
    });
    const sh = h(
      'div',
      'shade',
      h(
        'div',
        'panel modal snk',
        h('h2', '', t.basari || 'Sınavı geçtin!'),
        ys,
        h(
          'div',
          'shd',
          h('span', E.sure <= t.sure ? 'ok' : '', icon('vakit'), sureYaz(E.sure) + ' / ' + sureYaz(t.sure)),
          h('span', E.hata <= t.hata ? 'ok' : '', icon('kalkan'), E.hata ? `${E.hata} hata` : 'Hatasız'),
        ),
        h('p', 'hint2', y < 3 ? 'Eksik yıldızları sonra kulenin yanındaki Sınav Taşı ile toplayabilirsin.' : 'Üç yıldız! Bekçiler bunu yıllarca anlatır.'),
        h('div', 'row', b),
      ),
    );
    root().append(sh);
  });
  for (let i = 0; i < y; i++) {
    await wait(0.32);
    ys.children[i].classList.add('on');
    sfx('nota' + i);
  }
  await p;
  for (const [a, n] of L) {
    give(a, n);
    itemToast(a, n);
    olay('esya', { k: a, n });
  }
  return y;
}
const kayipYaz = (f, E) => {
  const k = { y: 0, ...sinavKayit(f) };
  k.k = Math.min(8, (k.k || 0) + (E.yen ? 1 : 0));
  S.sinav = { ...S.sinav, [f]: k };
};
/** sınavı oynat → { ok, y } . Bu bayrağın sınavı yoksa hemen { ok: true, yok: 1 } */
export async function sinavOyna(f, o = {}) {
  const t = SINAV[f];
  if (!t || AKT || (t.z && t.z !== F.zone) || window.__sinavGec) return { ok: true, yok: 1 };
  closeDialog();
  cine(false);
  if (o.kim && !o.tekrar && !sinavKayit(f).n) for (const l of t.soz || []) await say(o.kim, l);
  const E = new Sinav(t);
  if (!(await kart(t, E, o.tekrar))) return { ok: false };
  const k = { ...sinavKayit(f) };
  k.n = (k.n || 0) + 1;
  S.sinav = { ...S.sinav, [f]: k };
  await fade(1);
  AKT = window.__sinav = E;
  let son = 'birak';
  try {
    E.arayuz();
    F.hud.yuru(1);
    E.kur();
    E.basla(0);
    if (!F.camFix) F.snap();
    window.__menuClose = () => E.duraklat();
    E.acikMi = 1;
    music(muzikVar(t.muz) ? t.muz : muzikVar('sinav') ? 'sinav' : 'gerilim');
    await fade(0);
    for (;;) {
      await E.geriSay();
      if (F.W !== E.W) break;
      const r = await E.tur();
      E.birak();
      if (r === 'basar') {
        son = 'basar';
        await wait(t.bek ?? 0.7);
        break;
      }
      if (r === 'birak' || r === 'iptal') break;
      if (r === 'yeniden') E.hata++;
      if (r === 'yenil') {
        E.yen++;
        E.yanlis++;
        E.hata++;
        E.kahraman('scared');
        sfx('fener_son');
        F.hud.stop();
        await wait(0.8);
        E.acikMi = 0;
        const c = await yenildi(E, E.neden);
        E.acikMi = 1;
        if (c === 'birak') break;
        if (c === 'gec') {
          E.gecti = 1;
          E.yanlis = 0;
          if (E.nokta + 1 >= t.ara) {
            son = 'basar';
            break;
          }
          E.nokta++;
        }
      }
      await fade(1);
      E.basla(E.nokta);
      if (!F.camFix) F.snap();
      await fade(0);
    }
    if (son === 'basar') {
      E.acikMi = 0;
      E.y = await sonuc(E, o.tekrar);
    } else kayipYaz(f, E);
  } catch (e) {
    console.error(e);
  }
  if (F.W === E.W) {
    await fade(1);
    E.bitir(son === 'basar', o.tekrar);
    await fade(0);
  } else E.bitir(false);
  AKT = window.__sinav = null;
  if (son !== 'basar' || o.tekrar) F.muzik();
  if (son !== 'basar' || o.tekrar) save();
  return { ok: son === 'basar', y: E.y };
}
/** hazırlık adımı: kartsız, yıldızsız, kaybı olmayan küçük bölüm → true bitti, false bırakıldı */
export async function hafifOyna(f, kol = 0, o = {}) {
  const t = SINAV[f];
  if (!t || AKT || (t.z && t.z !== F.zone)) return true;
  closeDialog();
  cine(false);
  const E = new Sinav(t, { ...o, kay: {}, kol });
  await fade(1);
  AKT = window.__sinav = E;
  let ok = false;
  try {
    E.arayuz();
    F.hud.yuru(1);
    E.kur();
    E.basla(0);
    if (!F.camFix) F.snap();
    window.__menuClose = () => E.duraklat();
    E.acikMi = 1;
    await fade(0);
    for (;;) {
      if (F.W !== E.W) break;
      const r = await E.tur();
      E.birak();
      ok = r === 'basar';
      if (ok) {
        await wait(0.8);
        break;
      }
      if (r === 'birak' || r === 'iptal') break;
      if (r === 'yenil') {
        E.yen++;
        E.kahraman('scared');
        E.ses('fener_son');
        E.soyle(E.yen >= 3 ? 'Ottomonun yetişti!' : t.sonuk || 'Bir daha!', E.yen >= 3 ? 'i' : 'k');
        F.hud.stop();
        await wait(1.1);
        if ((ok = E.yen >= 3)) break; // üçüncüde yarenin tamamlar
      }
      await fade(1);
      E.basla(0);
      if (!F.camFix) F.snap();
      await fade(0);
    }
  } catch (e) {
    console.error(e);
  }
  if (F.W === E.W) {
    await fade(1);
    E.bitir(ok);
    await fade(0);
  } else E.bitir(false);
  AKT = window.__sinav = null;
  return ok;
}
eklenti({
  hiz: (v, F, dt) => (AKT ? AKT.hiz(dt) : v),
  kare: (F, dt) => AKT?.kare(dt),
  sil: () => {
    if (!AKT) return;
    AKT.on = false;
    AKT.coz ? AKT.coz('iptal') : (AKT.istek = 'iptal');
  },
  /** kulenin yanındaki Sınav Taşı: yanmış fenerin sınavı yeniden oynanır */
  yakin: (F, px, pz) => {
    const q = F.sinavTas;
    if (!q) return null;
    const d = hyp(q.x - px, q.z - pz);
    return d < 1.9 ? { d, t: 'Sınav Taşı', ic: 'yildiz', do: () => tasKonus(q.t) } : null;
  },
});
export const TAS = { konus: null };
const tasKonus = t => TAS.konus(t);
window.__sinavDur = () => AKT?.duraklat();
window.__sinavlar = { Sinav, SINAV, kayit: sinavKayit, yolBul, acik, hunerler };
export { ELEM, kis };
