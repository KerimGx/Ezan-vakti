// Yöre kültürü: oyun ekipleri, zanaat ustaları, gölge oyunu, semâ ve âşık. Oyuncu ekibe katılır, ezginin vuruşunda oynar
import * as THREE from 'three';
import { G, wait, dampA, tween } from '../core.js';
import { S, fl, set, give, save, healAll, avgLv, kadinMi, kilik } from './state.js';
import { KYER } from '../world/kultur.js';
import { tasvir, tabure } from '../world/yore.js';
import { Actor } from '../gfx/models.js';
import { toon } from '../gfx/materials.js';
import { tak } from '../gfx/calgi.js';
import { Q } from '../world/world.js';
import { P } from '../data/story.js';
import { ITEMS } from '../data/items.js';
import { ritim } from './ritim.js';
import { h, icon, itIcon, btn, root } from '../ui/dom.js';
import { toast, fade, modal, cine } from '../ui/hud.js';
import { sfx, music, yore, yoreZaman, bolgeMuzigi } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  sn = Math.sin,
  cs = Math.cos,
  PI = Math.PI,
  H = PI / 2,
  hyp = Math.hypot,
  r = Math.random;
/** olcu: bir ölçüdeki adım; adim: adımın süresi (sn). e/k: erkek ve kadın sırası. cal: çalgıcılar [model, duruş, çalgı, sıra payı, geri] */
export const YORE = {
  koy: {
    ad: 'Halay',
    mus: 'y_koy',
    adim: 0.250057,
    olcu: 8,
    poz: 'halay',
    renk: '#d8443a',
    ara: 0.86,
    e: ['yr_koy_e', 'koylu2', 'yr_koy_e'],
    k: ['yr_koy_k', 'yr_koy_k'],
    cal: [
      ['yr_koy_e', 'davul', 'davul', -0.9, -1.7],
      ['yr_koy_e', 'zurna', 'zurna', 0.9, -1.8],
    ],
    bas: 'mendil',
    L: [
      [3, [0, 4]],
      [3, [0, 2, 4]],
      [4, [0, 2, 4, 6]],
      [1, [0]],
    ],
    satir: ['Sağ ayak öne, bir iki...', 'Dizini kır, omuzdan ayrılma!', 'Mendil havaya, hızlanıyoruz!', 'Son tur, hep beraber!'],
  },
  ova: {
    ad: 'Karşılama',
    mus: 'y_ova',
    adim: 0.209949,
    olcu: 9,
    poz: 'karsilama',
    renk: '#e8702a',
    ara: 1.12,
    e: ['yr_ova_e', 'yr_ova_e'],
    k: ['yr_ova_k', 'yr_ova_k'],
    cal: [
      ['yr_ova_e', 'zurna', 'zurna', -0.7, -1.8],
      ['koylu2', 'davul', 'davul', 0.9, -1.7],
    ],
    bas: 'mendil',
    L: [
      [3, [0, 4]],
      [4, [0, 4, 6]],
      [5, [0, 2, 4, 6]],
    ],
    satir: ['Say bakalım: iki, iki, iki, üç!', 'Kollar yukarı, sekerek...', 'Üçte dur, sonra yine sek!', 'Haydi, ova çınlasın!'],
  },
  teras: {
    ad: 'Zeybek',
    mus: 'y_teras',
    adim: 0.281414,
    olcu: 12,
    poz: 'zeybek',
    renk: '#2f7fc0',
    ara: 1.34,
    e: ['yr_teras_e', 'yr_teras_e'],
    k: ['yr_teras_k'],
    cal: [
      ['yr_teras_e', 'zurna', 'zurna', -0.8, -1.9],
      ['yr_teras_e', 'davul', 'davul', 0.9, -1.8],
    ],
    L: [
      [3, [0, 8]],
      [3, [0, 4, 8]],
      [3, [0, 2, 4, 8]],
    ],
    satir: ['Kollarını kartal gibi aç.', 'Ağır ol, acele etme.', 'Diz çök, toprağa dokun, kalk!', 'Başın dik, gözün ufukta.'],
  },
  vadi: {
    ad: 'Kaşık Oyunu',
    mus: 'y_vadi',
    adim: 0.385171,
    olcu: 8,
    poz: 'kasik',
    renk: '#e07a3a',
    ara: 1.0,
    elde: 'kasik',
    e: ['yr_vadi_e', 'yr_vadi_e'],
    k: ['yr_vadi_k', 'yr_vadi_k'],
    cal: [
      ['yr_vadi_u', 'saz', 'saz', -0.8, -1.7],
      ['yr_vadi_e', 'alkis', 'def', 0.9, -1.7],
    ],
    L: [
      [2, [0, 4]],
      [3, [0, 2, 4]],
      [3, [0, 2, 4, 6]],
      [1, [0]],
    ],
    satir: ['Kaşıklar şak şak, kulağın sazda.', 'Omzunu kır, sağa dön.', 'Sola dön, kaşığı şaklat!', 'Vadi sesini geri veriyor!'],
  },
  magara: {
    ad: 'Reyhani',
    mus: 'y_magara',
    adim: 0.240512,
    olcu: 8,
    poz: 'reyhani',
    renk: '#8f5fd8',
    ara: 1.02,
    e: ['yr_magara_e', 'yr_magara_e'],
    k: ['yr_magara_k', 'yr_magara_k'],
    cal: [
      ['yr_magara_e', 'saz', 'saz', -0.8, -1.6],
      ['yr_magara_e', 'alkis', 'def', 0.9, -1.6],
    ],
    L: [
      [4, [0, 4]],
      [4, [0, 4, 6]],
      [4, [0, 2, 4]],
      [1, [0]],
    ],
    satir: ['Ellerin reyhan dalı gibi salınsın.', 'Omzundan bileğine bir dalga...', 'Yavaş, yıldızlar da böyle döner.', 'Bir selam, bir gülümseme.'],
  },
  doruk: {
    ad: 'Bar',
    mus: 'y_doruk',
    adim: 0.28912,
    olcu: 8,
    poz: 'bar',
    renk: '#3f6fa8',
    ara: 0.84,
    e: ['yr_doruk_e', 'yr_doruk_e', 'yr_doruk_e'],
    k: ['yr_doruk_k', 'yr_doruk_k'],
    cal: [
      ['yr_doruk_e', 'davul', 'davul', -0.9, -1.7],
      ['yr_doruk_e', 'zurna', 'zurna', 0.9, -1.7],
    ],
    bas: 'mendilK',
    L: [
      [3, [0, 4]],
      [3, [0, 4, 6]],
      [3, [0, 2, 4, 6]],
      [1, [0]],
    ],
    satir: ['Omuz omuza ver, sıra bozulmasın.', 'Dizini kaldır, yere sağlam bas.', 'Kar bile bu adımlara eriyor!', 'Hep bir ağızdan: hey!'],
  },
  kale: {
    ad: 'Mehter',
    mus: 'y_kale',
    adim: 0.29182,
    olcu: 9,
    poz: 'mehter',
    renk: '#c8392f',
    ara: 0.95,
    e: ['yr_kale_m2', 'yr_kale_m', 'yr_kale_m2'],
    k: ['yr_kale_m'],
    cal: [
      ['yr_kale_m2', 'davul', 'davul', -0.9, -1.6],
      ['yr_kale_m', 'zurna', 'zurna', 0.9, -1.6],
      ['yr_kale_m2', 'davul', 'davul', 2.4, -1.6],
    ],
    kadinPoz: 'alkis',
    L: [
      [3, [0, 4]],
      [4, [0, 4, 6]],
      [4, [0, 2, 4, 6]],
      [1, [0]],
    ],
    satir: ['İki adım at, dur, selam ver.', 'Bir sağa selam, bir sola.', 'Kös gümbürdesin!', 'Rahmet olsun ustalara, nevbet tamam!'],
  },
  liman: {
    ad: 'Horon',
    mus: 'y_liman',
    adim: 0.112043,
    olcu: 28,
    poz: 'horon',
    renk: '#2f8f8f',
    ara: 0.82,
    e: ['yr_liman_e', 'yr_liman_e', 'yr_liman_e'],
    k: ['yr_liman_k', 'yr_liman_k'],
    cal: [['yr_liman_e', 'kemence', 'kemence', 0.2, -1.7]],
    L: [
      [2, [0, 14]],
      [3, [0, 7, 14]],
      [3, [0, 7, 14, 21]],
      [1, [0]],
    ],
    satir: ['Ellerini tut, omuzlar titresin.', 'Ağdaki hamsi gibi kıpır kıpır!', 'Alaşağı! Eğil, kalk, zıpla!', 'Uşağum sen bizdensun!'],
  },
};
/** kayıtların vuruşu: duruşların yere basma aralığı (π / hız) ezginin şu kadar adımına denk gelsin */
const VURUS = { halay: [5.2, 2], karsilama: [6, 2], zeybek: [1.35, 8], kasik: [4.4, 2], reyhani: [2.38, 4], bar: [2.6, 4], mehter: [3.1, 4.5], horon: [9.2, 3.5], alkis: [5.2, 1] };
export const hizi = Y => {
  const [w, k] = VURUS[Y.poz] || VURUS.alkis;
  return Math.PI / w / (k * Y.adim);
};
for (const z in YORE) YORE[z].hiz = hizi(YORE[z]);
const ORTAK = { adim: 0.3021, olcu: 8 }; /** zanaatlar: kam: [ileri, yan, yukarı] kamera payı; hy: kahramanın ustaya göre yeri */
export const ZANAAT = {
  koy: {
    ad: 'Kilim dokuma',
    urun: 'Elibelinde motifli kilim',
    tus: 'Kirkitle',
    poz: 'dokuma',
    otur: 1,
    kam: [-2.3, 2.5, 1.9],
    hy: [0, 1.0],
    ses: 'kumas',
    L: [
      [3, [0, 4]],
      [3, [0, 2, 4]],
      [1, [0]],
    ],
    satir: ['Atkıyı çözgünün arasından geçir.', 'Motifi say: üç kırmızı, bir sarı.', 'Kirkitle vur, sıkılaşsın.', 'Son sıra, elibelinde tamam!'],
  },
  ova: {
    ad: 'Edirne süpürgesi',
    urun: 'Aynalı süpürge',
    tus: 'Bağla',
    poz: 'cekic',
    kam: [-2.4, 2.4, 1.9],
    hy: [0, 1.0],
    ses: 'kumas',
    L: [
      [4, [0, 6]],
      [3, [0, 4, 6]],
      [1, [0]],
    ],
    satir: ['Süpürge otunu ıslat, yumuşasın.', 'Demetle, telle sıkıca sar.', 'Dikişini at, ucunu düzelt.', 'Aynasını tak, gelin evine gitsin!'],
  },
  teras: {
    ad: 'Zeytinyağı',
    urun: 'Bir şişe taş baskı zeytinyağı',
    tus: 'Çevir',
    poz: 'yogur',
    kam: [-2.0, 3.2, 2.3],
    hy: [0, 1.1],
    ses: 's_tas',
    L: [
      [3, [0, 8]],
      [3, [0, 4, 8]],
      [2, [0, 2, 4, 8]],
    ],
    satir: ['Zeytinleri taşın altına ser.', 'Taşı ağır ağır döndür.', 'Hamuru torbalara doldur, bastır.', 'Altın gibi damlıyor, bak!'],
  },
  vadi: {
    ad: 'Çömlekçilik',
    urun: 'Kendi yaptığın çömlek',
    tus: 'Tep',
    poz: 'carkta',
    otur: 1,
    kam: [3.7, 1.4, 1.7],
    hy: [0.2, 1.05],
    ses: 'nefes',
    L: [
      [3, [0, 4]],
      [3, [0, 2, 4]],
      [1, [0]],
    ],
    satir: ["Kızılırmak'ın kilini çarka otur.", 'Ayağınla çarkı tep, elin sakin dursun.', 'Başparmağınla içini aç.', 'Boynunu daralt, ağzını düzelt!'],
  },
  magara: {
    ad: 'Telkâri',
    urun: 'Gümüş telkâri lale',
    tus: 'Bük',
    poz: 't_cekic',
    otur: 1,
    kam: [3.1, 1.0, 2.9],
    hy: [0, 1.0],
    ses: 's_buz',
    L: [
      [3, [0, 4]],
      [3, [0, 4, 6]],
      [1, [0]],
    ],
    satir: ['Gümüşü saç teli kadar incelt.', 'Teli bük, küçük bir kıvrım yap.', 'Kıvrımları çerçeveye yerleştir.', 'Lehimle. Işığa tut, parlasın!'],
  },
  doruk: {
    ad: 'Oltu taşı',
    urun: 'Oltu taşından tespih',
    tus: 'Yont',
    poz: 't_cekic',
    otur: 1,
    kam: [3.1, 1.0, 2.9],
    hy: [0, 1.0],
    ses: 's_tas',
    L: [
      [3, [0, 4]],
      [3, [0, 4, 6]],
      [1, [0]],
    ],
    satir: ['Taş topraktan yumuşak çıkar, çabuk işle.', 'Tane tane yont, hepsi bir olsun.', 'Kumaşla ov, içindeki ışık çıksın.', 'İpe diz, imameyi bağla!'],
  },
  kale: {
    ad: 'Ebru',
    urun: 'Lale ebrusu',
    tus: 'Serp',
    poz: 'yogur',
    kam: [4, 1.4, 2.1],
    hy: [0, 1.05],
    ses: 'boncuk',
    L: [
      [4, [0, 4]],
      [4, [0, 4, 6]],
      [1, [0]],
    ],
    satir: ['Gül dalı fırçayla boyayı suya serp.', 'Tarakla incecik yollar aç.', 'Bizle bir lale çek, sapını uzat.', 'Kâğıdı yatır, nefesini tut, kaldır!'],
  },
  liman: {
    ad: 'Taka yapımı',
    urun: 'Maket taka',
    tus: 'Çak',
    poz: 'cekic',
    kam: [1.6, 4.3, 1.9],
    hy: [-0.2, 1.05],
    ses: 'vurus',
    L: [
      [3, [0, 14]],
      [3, [0, 7, 14]],
      [1, [0]],
    ],
    satir: ['Kestane tahtasını buharla yumuşat.', 'Omurgaya yasla, eğ, tut!', 'Çiviyi çak, bir daha çak.', 'Ziftle, suya hazır!'],
  },
  orman: {
    ad: 'Ağaç oymacılığı',
    urun: 'Şimşir kaşık takımı',
    tus: 'Oy',
    poz: 'cekic',
    kam: [-2.4, 2.4, 1.9],
    hy: [0, 1.0],
    ses: 's_tas',
    Y: { mus: 'y_orman', adim: 0.204692, olcu: 12, hiz: 0.984 },
    L: [
      [3, [0, 6]],
      [4, [0, 3, 6]],
      [1, [0]],
    ],
    satir: ['Damarına bak, ağaç sana yolu söyler.', 'Keseri hafif vur, çukurunu aç.', 'Sapına bir yaprak kondur.', 'Zımparala, cevizyağıyla parlat!'],
  },
  bozkir: {
    ad: 'Keçecilik',
    urun: 'Güneş desenli keçe',
    tus: 'Tep',
    poz: 'yogur',
    kam: [3.4, 1.4, 1.8],
    hy: [0, 1.0],
    ses: 'hali',
    Y: { mus: 'y_bozkir', adim: 0.579411, olcu: 4, hiz: 1.0427 },
    L: [
      [4, [0, 2]],
      [4, [0, 1, 2]],
      [1, [0]],
    ],
    satir: ['Yünü yaylı tokmakla at, kabarsın.', 'Renkli yünle güneşi ser.', 'Sıcak suyu serp, rulo yap.', 'Tep ha tep! Dağılmasın, tek yürek olsun.'],
  },
};
export const SEHIR = ['koy', 'ova', 'teras', 'vadi', 'magara', 'doruk', 'kale', 'liman', 'orman', 'bozkir'],
  OYUNAD = { orman: 'Karagöz', bozkir: 'Semâ' };
for (const z in YORE) OYUNAD[z] = YORE[z].ad;
export const Kl = () => (S.kul = Object.assign({ o: {}, z: {}, g: {}, l: {} }, S.kul));
export const kulN = () => Object.keys(Kl().o).length + Object.keys(Kl().z).length;
const acik = z => z !== 'kale' || fl('f_kale');
export class Kultur {
  constructor(F) {
    this.F = F;
    this.id = F.zone;
    this.T = 0;
    this.G = [];
    this.col = [];
    this.sus = 0;
    this.k0 = 0;
    this.yer = KYER[this.id];
    if (this.yer && !F.W.Z.indoor) this.kur();
  }
  kur() {
    if (this.hazir || !acik(this.id) || (this.id === 'koy' && !fl('starter'))) return;
    this.hazir = 1;
    const Y = (this.Y = YORE[this.id]);
    this.mus = Y?.mus || 'y_' + this.id;
    this.hiz = (Y || ZANAAT[this.id]?.Y)?.hiz || 1;
    if (Y) this.ekip(Y);
    else if (this.id === 'orman') this.golge();
    else this.semaKur();
  }
  /** ekip düzleminde nokta: u yana, v öne */
  nk(u, v = 0) {
    const [x, z, a] = this.yer.oyun;
    return [x + cs(a) * u + sn(a) * v, z - sn(a) * u + cs(a) * v];
  }
  kisi(m, x, z, ry, poz, o = {}) {
    const F = this.F,
      a = new Actor(m, { lo: true });
    a.position.set(x, F.W.height(x, z) + (o.dy || 0), z);
    a.rotation.y = ry;
    a.anim.bekle = false;
    a.anim.pose = poz;
    if (o.cal) tak(a, o.cal);
    F.W.scene.add(a);
    const g = { a, poz, x, z, ry, ...o };
    if (o.c !== 0) {
      g.col = F.W.collide(x, z, 0.36);
      this.col.push(g.col);
    }
    this.G.push(g);
    return g;
  }
  /** erkekler bir yanda, hanımlar öbür yanda; arada kahramanın yeri boş kalır */
  ekip(Y) {
    const A = this.yer.oyun[2],
      n = Y.e.length,
      az = !Q.shadow;
    Y.e.forEach((m, i) => {
      if (az && i > 1) return;
      const u = -0.62 - (i + 1) * Y.ara,
        [x, z] = this.nk(u);
      this.kisi(m, x, z, A, Y.poz, { cal: (i === n - 1 && Y.bas) || Y.elde, u });
    });
    Y.k.forEach((m, i) => {
      const u = 1.08 + (i + 1) * Y.ara,
        [x, z] = this.nk(u);
      this.kisi(m, x, z, A, Y.poz, { cal: Y.elde, u });
    });
    for (const [m, p, c, u, v] of Y.cal) {
      const [x, z] = this.nk(u, v);
      this.kisi(m, x, z, A, p, { cal: c, u });
    }
    this.r0 = 15;
  }
  // ---------- gölge oyunu ----------
  golge() {
    const [x, z, a] = this.yer.oyun,
      W = this.F.W,
      px = 3.9,
      pz = -14.5,
      y = W.T.h(px, pz),
      M = toon({ attr: 'acol', key: 'tasvir', side: THREE.DoubleSide });
    this.tas = ['karagoz', 'hacivat'].map((k, i) => {
      const m = new THREE.Mesh(tasvir(k).build(), M),
        g = new THREE.Group();
      g.position.set(px, y, pz);
      g.rotation.y = a;
      m.position.set(i ? 0.52 : -0.52, 1.42, 0.15);
      m.scale.setScalar(0.92);
      m.userData.keep = 1;
      g.add(m);
      W.scene.add(g);
      return { m, g, i, konus: 0 };
    });
    this.kisi('cocuk1', -0.4, -15.35, H, 'otur');
    this.kisi('cocuk2', -0.55, -13.75, H, 'otur');
    this.kisi('yr_orman_k', -1.05, -16.5, H, 'oturS', { c: 0, dy: 0.02 });
    this.r0 = 13;
  }
  golgeTik(dt) {
    const t = this.T;
    for (const q of this.tas) {
      const k = this.oynat ? q.konus : Math.max(0, sn(t * 0.55 + q.i * PI));
      q.k = (q.k || 0) + (k - (q.k || 0)) * Math.min(1, dt * 6);
      const s = q.i ? 1 : -1;
      q.m.position.x = s * (0.54 - q.k * 0.1) + sn(t * 0.9 + q.i) * 0.03;
      q.m.position.y = 1.42 + Math.abs(sn(t * 7)) * 0.06 * q.k;
      q.m.rotation.z = sn(t * 6 + q.i) * 0.09 * q.k + sn(t * 1.3 + q.i * 2) * 0.02;
    }
  }
  // ---------- semâ ----------
  semaKur() {
    const [x, z] = this.yer.oyun;
    for (let i = 0; i < (Q.shadow ? 4 : 3); i++) {
      const a = (i / (Q.shadow ? 4 : 3)) * 2 * PI;
      this.kisi('yr_bozkir_s', x + sn(a) * 2.05, z + cs(a) * 2.05, 0, 'sema', { sema: a, c: 0, dy: 0.07 });
    }
    this.kisi('yr_bozkir_s', x - 4.55, z - 0.55, H, 'ney', { cal: 'ney' });
    this.kisi('cemaat2', x - 4.6, z + 0.6, H, 'alkis', { cal: 'def', yavas: 0.5 });
    this.r0 = 13;
  }
  /** vakit girince çalgı susar, oyun durur */
  ezan() {
    if (!this.hazir) return;
    this.sus = 24;
    for (const g of this.G) g.a.anim.pose = g.poz === 'oturS' || g.poz === 'otur' ? g.poz : 'dik';
    yore(null);
  }
  update(dt) {
    if (!this.yer) return;
    const F = this.F,
      p = F.p;
    if (!this.hazir) {
      if ((this.kt = (this.kt || 0) - dt) < 0) {
        this.kt = 2;
        this.kur();
      }
      return;
    }
    const [ox, oz] = this.yer.oyun,
      d = hyp(ox - p.x, oz - p.z);
    if (this.sus > 0 && !F.busy) {
      this.sus -= dt;
      if (this.sus <= 0) for (const g of this.G) g.a.anim.pose = g.poz;
    }
    const sus = this.sus > 0;
    this.T += dt;
    const m = yoreZaman(this.mus);
    if (m != null && !this.oyunda) {
      const e = m - this.T;
      this.T += Math.abs(e) > 0.3 ? e : e * Math.min(1, dt * 5);
    }
    if (this.oyunda != null) this.T = this.oyunda;
    if ((this.st = (this.st || 0) - dt) < 0) {
      this.st = 0.25;
      const k = sus || this.sessiz || this.oyunda != null || !bolgeMuzigi(F.W.Z.music) ? 0 : Math.max(0, Math.min(1, (this.r0 + 11 - d) / 13)) ** 1.4;
      if (k > 0.02 || this.k0 > 0.02) yore(k > 0.02 ? this.mus : null, k);
      this.k0 = k;
    }
    if (d > 46) {
      for (const g of this.G) g.a.visible = false;
      return;
    }
    if (this.tas && d < 34) this.golgeTik(dt);
    const C = G.cam,
      fx = -sn(F.cam.yaw),
      fz = -cs(F.cam.yaw);
    for (const g of this.G) {
      const a = g.a,
        gx = a.position.x - C.position.x,
        gz = a.position.z - C.position.z,
        gor = this.sahne || (hyp(gx, gz) < 30 && (hyp(gx, gz) < 5 || gx * fx + gz * fz > -1));
      a.visible = d < 46;
      if (g.sema != null && !sus) {
        g.sema += dt * 0.16;
        const x = ox + sn(g.sema) * 2.05,
          z = oz + cs(g.sema) * 2.05;
        a.position.x = x;
        a.position.z = z;
      }
      if (!gor) continue;
      a.anim.t = this.T * this.hiz * (g.yavas || 1) - a.anim.seed - dt;
      a.update(dt);
    }
  }
  sustur() {
    yore(null);
    this.k0 = 0;
  }
  sil() {
    yore(null);
    const W = this.F.W;
    for (const g of this.G) {
      W?.scene.remove(g.a);
      g.a.dispose();
    }
    for (const q of this.tas || []) {
      W?.scene.remove(q.g);
      q.m.geometry.dispose();
    }
    for (const c of this.col) W?.uncollide(c);
    this.G = [];
  }
}
// ---------- kamera ----------
const cevir = (F, K, ox, oz, a, R, y, hiz = 0.12, gen = 0.42, ly = 0.95) => {
  let t = 0;
  return dt => {
    t += dt;
    const b = a + sn(t * hiz * 2) * gen,
      by = F.W.height(ox, oz);
    F.camFix = { p: V(ox + sn(b) * R, Math.max(by + y, F.W.height(ox + sn(b) * R, oz + cs(b) * R) + 1), oz + cs(b) * R), l: V(ox, by + ly, oz), k: t < 0.1 ? 99 : 3 };
  };
};
const yildizlar = n =>
    h(
      'div',
      'yld',
      [0, 1, 2].map(i => {
        const e = icon('yildiz', i < n ? 'on' : '');
        e.style.animationDelay = i * 0.18 + 's';
        return e;
      }),
    ),
  sat = (e, t) => h('div', 'osr', e, h('span', '', t));
/** ilk başarı büyük, sonrakiler günde bir küçük ödül */
async function odul(F, A, tip, id, y, ad, urun) {
  const K = Kl(),
    ilk = !K[tip][id],
    gk = tip + id,
    L = [];
  K[tip][id] = Math.max(K[tip][id] || 0, y);
  const m = ilk ? 200 + Math.round(avgLv() * 8) : K.g[gk] !== S.gun ? 40 + y * 20 : 0;
  if (m) {
    S.money += m;
    L.push(sat(icon('akce'), `${m} akçe`));
  }
  if (ilk) {
    const [it, n] = tip === 'o' ? ['lokum', 2] : ['altin_yag', 1];
    give(it, n);
    L.push(sat(itIcon(ITEMS[it]), `${n > 1 ? n + ' ' : ''}${ITEMS[it].n}`));
    if (urun) L.push(sat(icon('zanaat'), urun));
  }
  K.g[gk] = S.gun;
  sfx('gorev');
  F.hud.refresh();
  F.save();
  await modal(
    id === 'bozkir' && tip === 'o' ? 'Eyvallah' : ['', 'Eline sağlık!', 'Çok güzel!', 'Kusursuz!'][y],
    h('div', 'nod', yildizlar(y), h('p', 'sb', ad), h('div', 'osrs', L)),
    'Tamam',
  );
  if (ilk) toast(`Yöre kültürü: ${kulN()} / 20`, icon(tip === 'o' ? 'halay' : 'zanaat'), null);
  await hepsi(F, A);
}
async function hepsi(F, A) {
  if (kulN() < 20 || fl('kul_tam')) return;
  set('kul_tam');
  S.money += 5000;
  give('altin_yag', 5);
  give('ceviz', 3);
  music('zafer', { once: true });
  F.hud.refresh();
  F.save();
  await modal(
    "Anadolu'nun Renkleri",
    h(
      'div',
      'nod',
      h('p', 'sb', 'On şehrin oyununu oynadın, on ustanın elini öptün. Artık nereye gitsen hemşerin var.'),
      h('div', 'osrs', sat(icon('akce'), '5000 akçe'), sat(itIcon(ITEMS.altin_yag), '5 Altın Yağ'), sat(itIcon(ITEMS.ceviz), '3 Bilge Cevizi')),
    ),
    'Ne güzel!',
  );
}
// ---------- oyuna katıl ----------
export async function oyna(F, A) {
  const K = F.kul,
    Y = K.Y,
    kd = kadinMi(),
    a0 = K.yer.oyun[2],
    [sx, sz] = K.nk(kd ? 1.08 : -0.62),
    geri = [F.p.x, F.p.z, F.ry],
    [cx, cz] = K.nk(0, 0.2);
  await fade(1);
  F.p.set(sx, F.W.height(sx, sz), sz);
  F.ry = a0;
  F.hero.position.copy(F.p);
  F.hero.rotation.y = a0;
  F.hero.anim.bekle = false;
  const poz = (kd && Y.kadinPoz) || Y.poz,
    fx = [];
  if (Y.elde) {
    const n0 = new Set();
    F.hero.traverse(o => n0.add(o));
    tak(F.hero, Y.elde);
    F.hero.traverse(o => {
      if (!n0.has(o)) fx.push(o);
    });
  }
  {
    const [x, z] = K.nk(4.4, -0.8);
    F.folYer = { x, z, ry: a0 };
  }
  K.oyunda = 0;
  K.sahne = 1;
  await yore(null);
  const kam = cevir(F, K, cx, cz, a0, 6.7, 2.1);
  kam(0);
  cine(false);
  await fade(0);
  F.hero.anim.pose = 'dik';
  let yan = 0;
  const o = await ritim(F, {
    ad: Y.ad,
    ust: F.W.Z.name,
    tus: 'Oyna',
    ic: 'halay',
    renk: Y.renk,
    Y,
    L: Y.L,
    satir: Y.satir,
    kare: (dt, t) => {
      K.oyunda = t;
      kam(dt);
      const H0 = F.hero,
        bas = Math.ceil(2.6 / (Y.olcu * Y.adim)) * Y.olcu * Y.adim;
      H0.anim.pose = t > bas - 0.3 ? poz : 'dik';
      yan *= Math.exp(-dt * 1.8);
      H0.anim.t = t * Y.hiz - H0.anim.seed - yan * 0.35 - dt;
      if (r() < dt * 1.5)
        F.fx.emit({
          kind: 'glow',
          p: V(cx + (r() - 0.5) * 7, F.p.y + r() * 1.8, cz + (r() - 0.5) * 2),
          v: [0, 0.4, 0],
          c: ['#ffe9a0', Y.renk],
          s: [0.08, 0.2],
          life: 1.8,
        });
    },
    vurus: q => {
      if (!q) {
        yan = 1;
        return;
      }
      F.fx.emit({
        kind: q > 1 ? 'star' : 'glow',
        n: q > 1 ? 9 : 4,
        p: V(F.p.x, F.p.y + 0.5, F.p.z),
        r: 0.45,
        sp: [0.6, 1.7],
        v: [0, 1.2, 0],
        c: ['#ffe9a0', Y.renk],
        s: [0.14, 0.32],
        life: [0.4, 0.8],
      });
      const f = F.follow;
      if (f && q > 1 && !f.a.anim.act && r() < 0.35) f.a.anim.play('happy');
    },
    ses: (k, q) => sfx(Y.elde ? 's_tas' : 'tik', { g: q > 1 ? 0.6 : 0.4, r: Y.elde ? 1.7 : 1 }),
  });
  F.hero.anim.pose = null;
  F.hero.anim.bekle = true;
  F.hero.anim.play('happy');
  for (const m of fx) m.parent?.remove(m);
  K.oyunda = null;
  F.muzik(1);
  if (!o.vaz) {
    for (const g of K.G) if (r() < 0.5) g.a.anim.play('wave');
    const m = V(cx, F.p.y + 2.2, cz);
    F.fx.emit({ kind: 'star', n: 40, p: m, r: 2.4, sp: [0.5, 2], v: [0, 0.6, 0], c: ['#ffe9a0', Y.renk, '#ffffff'], s: [0.2, 0.5], life: [0.8, 1.6] });
    await wait(1.1);
  }
  F.folYer = null;
  K.sahne = 0;
  if (!o.vaz) await odul(F, A, 'o', F.zone, o.yildiz, `${Y.ad}: ${o.tam} tam, ${o.guzel} güzel vuruş`);
  {
    F.p.set(geri[0], F.W.height(geri[0], geri[1]), geri[1]);
    F.ry = geri[2];
    F.camFix = null;
    F.snap();
  }
  return o;
}
/** yalnız izleme: kamera ekibin çevresinde süzülür */
export async function izle(F, sn0 = 14, R = 7, y = 2.3, satir) {
  const K = F.kul,
    [x, z, a] = K.yer.oyun,
    kam = cevir(F, K, x, z, a, R, y, 0.16, 0.7),
    al = h('div', 'tapall');
  let bit = 0,
    t = 0;
  al.style.zIndex = 4;
  al.addEventListener('pointerdown', () => {
    if (t > 1) bit = 1;
  });
  root().append(al);
  cine(true);
  K.sessiz = 0;
  K.sahne = 1;
  const yz = h('div', 'panel dlg nop', h('span', '', ''));
  if (satir) {
    root().append(yz);
    yz.style.pointerEvents = 'none';
  }
  let s0 = -1;
  await new Promise(res => {
    F.tik = dt => {
      t += dt;
      kam(dt);
      if (satir) {
        const s = Math.min(satir.length - 1, ((t / sn0) * satir.length) | 0);
        if (s !== s0) {
          s0 = s;
          yz.firstChild.textContent = satir[s];
        }
      }
      if (bit || t > sn0) {
        F.tik = null;
        res();
      }
    };
    window.__izle = () => {
      bit = 1;
    };
  });
  window.__izle = null;
  al.remove();
  yz.remove();
  K.sahne = 0;
  cine(false);
}
// ---------- zanaat ----------
export async function zanaat(F, A) {
  const id = F.zone,
    Z = ZANAAT[id],
    K = F.kul,
    Y = Z.Y || YORE[id] || ORTAK,
    [ux, uz, ua] = K.yer.usta,
    I = P['us_' + id],
    f = [sn(ua), cs(ua)],
    g = [cs(ua), -sn(ua)],
    geri = [F.p.x, F.p.z, F.ry];
  await fade(1);
  let hx = ux + f[0] * Z.hy[0] + g[0] * Z.hy[1],
    hz = uz + f[1] * Z.hy[0] + g[1] * Z.hy[1];
  const oturur = Z.otur,
    us = F.npcs.find(n => n.d.who === 'us_' + id),
    H0 = F.hero;
  F.p.set(hx, F.W.height(hx, hz), hz);
  F.ry = ua;
  H0.position.copy(F.p);
  H0.rotation.y = ua;
  H0.anim.bekle = false;
  let tb = null;
  if (oturur) {
    tb = F.W.mesh(tabure('#8a6a4a'), hx, F.W.height(hx, hz), hz);
    F.W.scene.add(tb);
  }
  if (us) {
    us.want = null;
    us.a.rotation.y = ua;
  }
  K.oyunda = 0;
  await yore(null);
  {
    const [q, w] = Z.kam[0] < 0 ? [-0.5, -2.5] : [-2.3, 2.4],
      x = ux + f[0] * q + g[0] * w,
      z = uz + f[1] * q + g[1] * w;
    F.folYer = { x, z, ry: ua };
  }
  const mx = ux + g[0] * 0.5,
    mz = uz + g[1] * 0.5,
    by = F.W.height(ux, uz),
    [kf, kr, ky] = Z.kam;
  let kt = 0;
  const kam = dt => {
    kt += dt;
    const w = kr + sn(kt * 0.3) * 0.5;
    F.camFix = { p: V(mx + f[0] * kf + g[0] * w, by + ky, mz + f[1] * kf + g[1] * w), l: V(mx + f[0] * 0.35, by + 0.72, mz + f[1] * 0.35), k: kt < 0.1 ? 99 : 3 };
  };
  kam(0);
  cine(false);
  await fade(0);
  let yan = 0;
  const o = await ritim(F, {
    ad: Z.ad,
    ust: I.n,
    tus: Z.tus,
    ic: 'zanaat',
    renk: YORE[id]?.renk || '#c8803a',
    Y,
    L: Z.L,
    satir: Z.satir,
    kare: (dt, t) => {
      K.oyunda = t;
      kam(dt);
      H0.anim.pose = Z.poz;
      yan *= Math.exp(-dt * 2);
      H0.anim.t = t * (Y.hiz || 1) - H0.anim.seed - yan * 0.3 - dt;
    },
    vurus: q => {
      if (!q) {
        yan = 1;
        return;
      }
      F.fx.emit({
        kind: 'star',
        n: q > 1 ? 8 : 4,
        p: V(hx + f[0] * 0.55, F.p.y + 0.85, hz + f[1] * 0.55),
        r: 0.22,
        sp: [0.4, 1.3],
        v: [0, 0.9, 0],
        c: ['#ffe9a0', '#ffffff'],
        s: [0.1, 0.26],
        life: [0.4, 0.8],
      });
    },
    ses: (k, q) => sfx(Z.ses, { g: q > 1 ? 0.7 : 0.45, r: 0.95 + (k % 3) * 0.07 }),
  });
  H0.anim.pose = null;
  H0.anim.bekle = true;
  K.oyunda = null;
  if (tb) {
    F.W.scene.remove(tb);
  }
  F.muzik(1);
  F.folYer = null;
  if (!o.vaz) {
    H0.anim.play('happy');
    await wait(0.7);
    await odul(F, A, 'z', id, o.yildiz, Z.ad, !Kl().z[id] ? Z.urun : null);
  }
  F.p.set(geri[0], F.W.height(geri[0], geri[1]), geri[1]);
  F.ry = geri[2];
  F.camFix = null;
  F.snap();
  return o;
}
// ---------- Karagöz ile Hacivat ----------
const KG = { n: 'Karagöz', pt: 0.72 },
  HC = { n: 'Hacivat', pt: 1.12 };
/** [konuşan, söz] ya da { s: seçenekler, d: doğru, c: cevaplar } */
const PERDE = [
  [
    'Işık Yağı',
    [
      [1, "Hay Hak! Of, hay Hak! Karagöz'üm, köyün feneri sönmüş, yağ koymalı!"],
      [0, 'Yağmur mu koymalı? Islanırız be Hacivat!'],
      [1, 'Yağmur değil canım, yağ, yağ!'],
      [0, 'Dağ mı? Koca dağ minicik fenere sığar mı, bre kambur felek!'],
      [1, 'Aman birader, sen lafı hep ters anlarsın. Çocuklara soralım: fenere ne konur?'],
      {
        s: ['Işık yağı!', 'Yağmur!', 'Dağ!'],
        d: 0,
        c: [
          [
            [0, 'Hah, yağ! Baştan öyle desene Hacivat!'],
            [1, 'Deminden beri ne diyorum ben sana?'],
          ],
          [
            [0, 'Bak, seyirci de benden yana! Şemsiyeyi getir Hacivat!'],
            [1, 'Eyvah, bir Karagöz iken iki oldunuz...'],
          ],
          [
            [0, 'Hah! Dağı ben sırtlarım, feneri sen tut!'],
            [1, 'Eyvah, bir Karagöz iken iki oldunuz...'],
          ],
        ],
      },
      [0, 'Peki yağı koyduk, ya ben karanlıktan yine korkarsam?'],
      [1, "O zaman komşunun kapısını çal Karagöz'üm. İki kişi olunca karanlık yarıya iner."],
      [0, 'O zaman sen de gel, üçe böleriz!'],
    ],
  ],
  [
    'Bulunan Kese',
    [
      [0, 'Hacivat! Hacivat! Yolda bir kese buldum, içi akçe dolu!'],
      [1, 'Aman efendim, emaneti sahibine ulaştırmalı.'],
      [0, 'Ekmeği fırına mı ulaştırmalı? Ben daha yemedim ki!'],
      [1, "Ekmek değil, emanet! Kaybeden şimdi ağlıyordur Karagöz'üm."],
      [0, 'Benim karnım da ağlıyor. Çocuklar, ben bu keseyi ne yapayım?'],
      {
        s: ['Sahibini bul, geri ver', 'Yarısını sakla'],
        d: 0,
        c: [
          [
            [0, 'Öyle ya... Benim kesem kaybolsa, bulan getirsin isterdim.'],
            [1, 'Aferin sana! Bak, sahibi fırıncıymış. Sana koca bir somun yolladı.'],
            [0, 'Gördün mü? Ekmeği fırına ulaştırmalı dedim, doğru anlamışım!'],
          ],
          [
            [0, 'Yarısını mı? Peki ağlayan amca yarım mı ağlasın?'],
            [1, "Bak hele, Karagöz'üm bu sefer lafı doğru anladı!"],
            [0, 'Hepsini geri verdim. Karnım aç ama içim tok Hacivat!'],
          ],
        ],
      },
    ],
  ],
  [
    'Küs Ottomon',
    [
      [1, "Karagöz'üm, ottomonunla aranız nasıl?"],
      [0, 'Otuz mum mu? Akşama daha var, kim yakacak onca mumu!'],
      [1, 'Otuz mum değil, ottomon! Dost, arkadaş, yoldaş!'],
      [0, 'Haa, o! Dün ona bağırdım, bugün küsmüş, mindere sırtını dönmüş.'],
      [1, 'Vah vah! Ne yapmalı dersiniz çocuklar?'],
      {
        s: ['Özür dile, yanına otur', 'Daha yüksek sesle bağır'],
        d: 0,
        c: [
          [
            [0, 'Gittim, yanına oturdum. "Kusura bakma" dedim. Bir de simit böldüm.'],
            [1, 'Ne yaptı?'],
            [0, 'Simidin büyük parçasını aldı! Barıştık demektir bu.'],
          ],
          [
            [0, 'BAĞIRAYIM MI? Aman... Bak, sen bile irkildin Hacivat.'],
            [1, "Bağırınca söz büyümez Karagöz'üm, yalnız gönül küçülür."],
            [0, 'Peki... Yanına gidip usulca özür dileyeyim bari.'],
          ],
        ],
      },
      [1, 'Her ne kadar sürç-i lisan ettikse affola!'],
    ],
  ],
];
export async function golgeOyunu(F, A) {
  const K = F.kul,
    n = Math.max(0, await A.ask([...PERDE.map(p => p[0]), 'Vazgeç']));
  if (n >= PERDE.length) return;
  await fade(1);
  const x = -1.2,
    z = -14.5;
  F.p.set(x, F.W.height(x, z), z);
  F.ry = H;
  F.hero.position.copy(F.p);
  F.hero.rotation.y = H;
  F.hero.anim.pose = 'otur';
  F.folYer = { x: -2.3, z: -12.6, ry: H };
  K.oynat = 1;
  K.sahne = 1;
  const y = F.W.T.h(3.9, -14.5);
  F.camFix = { p: V(-3.6, y + 2.5, -14.1), l: V(3.8, y + 1.75, -14.5), k: 99 };
  F.camUp?.(0, true);
  await fade(0);
  cine(true);
  const soyle = async L => {
    for (const q of L) {
      if (!Array.isArray(q)) {
        const c = await A.ask(q.s);
        sfx(c === q.d ? 'iyi' : 'tik');
        await soyle(q.c[c]);
        continue;
      }
      K.tas.forEach((t, i) => {
        t.konus = i === (q[0] ? 1 : 0) ? 1 : 0;
      });
      await A.say(q[0] ? HC : KG, q[1]);
    }
  };
  F.camFix = { p: V(-1.5, y + 2.05, -14.35), l: V(3.8, y + 1.9, -14.5), k: 1.2 };
  await soyle(PERDE[n][1]);
  K.tas.forEach(t => {
    t.konus = 0;
  });
  K.oynat = 0;
  K.sahne = 0;
  F.hero.anim.pose = null;
  F.folYer = null;
  await odul(F, A, 'o', 'orman', 3, `Gölge oyunu: ${PERDE[n][0]}`);
  F.camFix = null;
  F.snap();
}
// ---------- semâ ----------
export async function semaIzle(F, A) {
  await izle(F, 26, 7.2, 2.7, [
    'Ney üfleniyor. Semazenler ağır ağır dönmeye başladı.',
    "Sağ avuç göğe açık, sol avuç yere dönük: Hak'tan alır, halka dağıtır.",
    'Ayaklar yerde, gönül dönüşte. Kimse kimseye çarpmıyor.',
    'Bir an, dönenin dünya mı yoksa sen mi olduğunu unuttun.',
  ]);
  S.nam.huz = Math.min(9, (S.nam.huz || 0) + 2);
  healAll();
  await odul(F, A, 'o', 'bozkir', 3, 'Semâyı edeple izledin. Ottomonların dinlendi.');
}
