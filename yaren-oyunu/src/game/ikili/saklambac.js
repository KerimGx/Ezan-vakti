// Saklambaç: saklanan bir eşyanın kılığına girer, arayan süreyle bulur; sonra roller değişir. Bulma kararını arayan verir
import { G, wait } from '../../core.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { btn, h, icon, pic, tap } from '../../ui/dom.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import * as P from '../../world/props.js';
import * as M from '../../world/mobilya.js';
import * as U from '../../world/yore.js';
import { V, cl, etkinlik, hyp, sayi, sn, yerles } from './cekirdek.js';
import { kivilcim, kume, parca, toz } from './arac.js';
import { DUZ, alan } from './alan.js';
const AX = 13,
  AZ = 11,
  SAK = 22, // saklanma süresi
  ARA = 80, // arama süresi
  CEZA = 6, // yanlış yoklama
  ISI = [
    [3, 'Yanıyor!', '#ff5a3c'],
    [6, 'Sıcak', '#ff9a3c'],
    [10, 'Ilık', '#ffd15c'],
    [15, 'Soğuk', '#8fd0f0'],
    [999, 'Buz gibi', '#6f9fe8'],
  ];
const E = {
  fici: ['Fıçı', () => M.fici(0), 1.1],
  kup: ['Küp', () => U.kup(0), 1],
  kasa: ['Kasa', () => M.kasa(0), 1],
  cuval: ['Çuval', () => M.cuval(), 1.1],
  sepet: ['Sepet', () => P.basket(), 1.3],
  cali: ['Çalı', () => P.bush(), 1.05],
  kutuk: ['Kütük', () => P.stump(), 1],
  mantar: ['Mantar', () => P.mushroom(), 1.2],
  kaya: ['Kaya', () => P.rock(1), 0.55],
  saksi: ['Saksı', () => U.saksi(), 1.3],
  odun: ['Odun', () => U.odun(0), 0.9],
  kovan: ['Kovan', () => U.kovan(), 1],
};
const isikGun = (c, i, sky, gr) => ({ sun: [0.48, 0.78, 0.35], c, i, sky, gr, hi: 1.5 });
const YER = {
  pazar: {
    n: 'Pazar Yeri',
    L: ['fici', 'kup', 'kasa', 'cuval', 'sepet'],
    mus: 'y_ova',
    amb: 'kus',
    ot: 0.5,
    pal: { g1: '#c9b88a', g2: '#b8a878', g3: '#d6c89a', path: '#d9c8a0', sand: '#d9c8a0', rock: '#a08f7f', rock2: '#7f6f62', cl0: 0.6, cl1: 0.85 },
    light: isikGun('#fff0d0', 2.5, '#bcd8f0', '#a08a6a'),
    sky: { top: '#5fb0e8', mid: '#b0def4', low: '#fff0d0', cloud: 0.4 },
    fog: { a: '#e0e8e8', b: '#fff0d0', near: 30, far: 95, y: 0, h: 0.08 },
    sus(W, bos) {
      for (const [x, z, a, c] of [
        [-8.5, -6, 0.3, '#e2574c'],
        [0, -8, 0, '#3f8fc0'],
        [8.5, -5.5, -0.3, '#e0902f'],
        [-9.5, 3, 1.4, '#3f8f4f'],
        [9.5, 3.5, -1.4, '#7a4fc0'],
      ]) {
        W.put(P.stall(c), x, z, { ry: a, box: [2.8, 1.6] });
        bos.push([x, z, 2.2]);
      }
      W.put(P.cesme(), 0, 0, { col: 1.3 });
      bos.push([0, 0, 2]);
    },
  },
  orman: {
    n: 'Orman Açıklığı',
    L: ['cali', 'kutuk', 'mantar', 'kaya', 'odun'],
    mus: 'y_orman',
    amb: 'kus',
    ot: 1,
    pal: { g1: '#7faa58', g2: '#6a9a4c', g3: '#9ab868', path: '#b89a6a', sand: '#b0a070', rock: '#8f8a86', rock2: '#6a6662', cl0: 0.6, cl1: 0.85 },
    light: isikGun('#fff4d8', 2.2, '#b8e0c8', '#5a6a44'),
    sky: { top: '#5fa8d0', mid: '#b0e0d8', low: '#f4f8d8', cloud: 0.4 },
    fog: { a: '#c0dcc8', b: '#f0f4d0', near: 24, far: 80, y: 0, h: 0.1 },
    sus(W, bos) {
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          u = 4 + (i % 4) * 2.4,
          x = Math.sin(a) * u * 1.05,
          z = Math.cos(a) * u * 0.85;
        W.put(i % 3 ? P.trees.yaprakli(i % 3) : P.trees.cam(i % 2), x, z, { col: 0.45, ry: a });
        bos.push([x, z, 1.4]);
      }
    },
  },
  avlu: {
    n: 'Çiçekli Avlu',
    L: ['saksi', 'kup', 'cali', 'sepet', 'kovan'],
    mus: 'huzur',
    amb: 'kus',
    ot: 0.6,
    pal: { g1: '#b8c890', g2: '#a8b880', g3: '#c8d4a0', path: '#dcccb0', sand: '#dcccb0', rock: '#a89a90', rock2: '#80746c', cl0: 0.6, cl1: 0.85 },
    light: isikGun('#ffeedc', 2.4, '#d0dcf4', '#a09478'),
    sky: { top: '#7fb0e8', mid: '#d0def4', low: '#ffe8e0', cloud: 0.5 },
    fog: { a: '#e4e4ec', b: '#ffeadc', near: 30, far: 95, y: 0, h: 0.08 },
    sus(W, bos) {
      for (const [x, z] of [
        [-6, -4],
        [6, -4],
        [-6, 4],
        [6, 4],
      ]) {
        W.put(P.wallStone(3.4, 1.1), x, z, { ry: x * z > 0 ? 0.6 : -0.6, box: [3.4, 0.5] });
        W.put(P.trees.servi(x > 0 ? 1 : 0), x * 1.6, z * 1.5, { col: 0.4 });
        bos.push([x, z, 2.1], [x * 1.6, z * 1.5, 1.1]);
      }
      W.put(P.well(), 0, 0, { col: 1.1 });
      bos.push([0, 0, 1.9]);
    },
  },
};
for (const k in YER)
  alan('ik_sk_' + k, {
    ...YER[k],
    yari: [AX, AZ],
    kur(W) {
      const r = rng(k.length * 11);
      YER[k].sus(W, (W.skBos = []));
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283,
          u = 1.2 + r() * 0.5;
        W.put(i % 3 ? P.trees.yaprakli(i % 3) : P.trees.servi(0), Math.sin(a) * (AX + 3) * u, Math.cos(a) * (AZ + 3) * u, { s: 0.9 + r() * 0.5, ry: a });
      }
      for (let x = -AX; x <= AX; x += 3.2) for (const z of [-AZ - 0.7, AZ + 0.7]) W.put(P.fence(3), x, z, {});
      for (let z = -AZ + 1; z <= AZ; z += 3.2) for (const x of [-AX - 0.7, AX + 0.7]) W.put(P.fence(3), x, z, { ry: Math.PI / 2 });
    },
  });
/** tohumdan eşya dizilişi (iki tarafta aynı) */
function diz(W, L, sd) {
  const r = rng(sd % 1e6),
    Q = [];
  for (let n = 0; n < 900 && Q.length < 34; n++) {
    const x = (r() * 2 - 1) * (AX - 0.9),
      z = (r() * 2 - 1) * (AZ - 0.9);
    if (W.skBos.some(b => hyp(b[0] - x, b[1] - z) < b[2]) || Q.some(q => hyp(q.x - x, q.z - z) < 1.75) || hyp(x, z - (AZ - 2)) < 2.4) continue;
    Q.push({ x, z, k: L[Q.length % L.length], ry: r() * 6.28 });
  }
  return Q;
}
class Saklambac {
  constructor(O) {
    this.O = O;
    this.Y = YER[O.a.y];
    this.K = kume(O);
    this.raunt = 0;
    this.sure = [null, null]; // her arayanın bulma süresi
    this.L = diz(F.W, this.Y.L, O.sd + O.tur * 13);
    for (const q of this.L) {
      q.m = this.esya(q.k);
      q.m.position.set(q.x, DUZ, q.z);
      q.m.rotation.y = q.ry;
      this.K.add(q.m);
      F.W.cols.push({ x: q.x, z: q.z, r: 0.5 });
    }
    O.karsila('kl', d => this.kilik(O.es, d));
    O.karsila('haz', T => this.saklar() !== O.ben && this.basla(sayi(T, 0, 9999, O.t)));
    O.karsila('yok', i => {
      const q = this.L[i | 0];
      if (q) this.sars(q);
      if (this.saklar() === O.ben) O.buyuk('Yanlış yokladı!', 1, 'kz');
    });
    O.karsila('bitr', d => this.saklar() === O.ben && this.bitir(d));
    this.yeni(0);
  }
  esya(k) {
    const m = parca(E[k][1]());
    m.scale.setScalar(E[k][2]);
    return m;
  }
  saklar = () => this.raunt % 2; // 0: çağıran saklanır
  yeni(T) {
    const O = this.O,
      b = this.saklar() === O.ben;
    this.T0 = T;
    this.Ta = T + SAK; // aramanın başı
    this.ev = 0;
    this.ceza = this.bul = this.isiT = 0;
    this.kk = this.gx = null;
    if (this.km) this.K.remove(this.km);
    this.km = null;
    yerles(b ? -1 : 1, AZ - 2, Math.PI);
    F.cam.pitch = 0.45;
    F.hero.visible = true;
    this.pn?.remove();
    if (b) {
      const kap = () => {
        const p = Math.max(O.t + 0.6, this.T0 + 2);
        O.yolla('haz', +p.toFixed(2));
        this.basla(p);
      };
      this.pn = h(
        'div',
        'skp',
        this.Y.L.map(k => tap(h('button', 'skb', E[k][0]), () => this.kilik(O.ben, { k }, 1))),
        btn('gold sm', 'Hazırım', kap),
      );
      this.kilik(O.ben, { k: this.Y.L[(Math.random() * this.Y.L.length) | 0] }, 1);
      O.buyuk('Saklan!', 1.2, 'kz');
    } else
      this.pn = h(
        'div',
        'skk',
        pic((O.A.E?.hr || 'hero1').slice(0, 5), 'disc'),
        h('b', '', `${O.A.ad} saklanıyor`),
        (this.say = h('span', '', '')),
        h('small', '', 'Gözlerini kapa, say bakalım!'),
      );
    this.O.el.append(this.pn);
    this.is?.remove();
    this.O.el.append((this.is = h('div', 'ski', icon(b ? 'goz' : 'pusula'), (this.it = h('span', '', b ? 'Saklanıyorsun' : 'Arıyorsun')))));
  }
  /** saklananın kılığı */
  kilik(kim, d, ben) {
    if (kim !== this.saklar() || !d || !this.Y.L.includes(d.k) || this.ev > 1 || this.kk === d.k) return;
    this.kk = d.k;
    if (this.km) this.K.remove(this.km);
    this.km = this.esya(d.k);
    this.km.rotation.y = Math.random() * 6;
    this.K.add(this.km);
    if (!ben) return;
    this.O.yolla('kl', { k: d.k });
    toz(F.p.x, F.p.y + 0.4, F.p.z, '#ffffff', 12);
    sfx('atil');
    [...this.pn.children].forEach((c, i) => c.classList.toggle('on', this.Y.L[i] === d.k));
  }
  basla(T) {
    if (!this.ev) this.Ta = Math.min(this.Ta, T);
  }
  sars(q) {
    q.sr = G.t;
    sfx('hayir');
    toz(q.x, DUZ + 0.4, q.z, '#ffffff', 6);
  }
  /** arayan: önümdeki eşya (−1: arkadaşım) */
  hedef() {
    const p = F.p,
      e = this.O.A.gor?.a.position;
    let en = null,
      eu = 9;
    const bak = (x, z, o) => {
      const m = hyp(x - p.x, z - p.z),
        d = m - 0.5 * (m > 0.2 ? ((x - p.x) * Math.sin(F.ry) + (z - p.z) * Math.cos(F.ry)) / m : 0);
      if (m < 2 && d < eu) {
        eu = d;
        en = o;
      }
    };
    this.L.forEach((q, i) => !q.bos && bak(q.x, q.z, i));
    if (e) bak(e.x, e.z, -1);
    return en;
  }
  yokla() {
    const O = this.O,
      i = this.hd;
    if (i == null || this.ev !== 1 || this.bul || G.t < (this.yt || 0)) return;
    this.yt = G.t + 0.7;
    F.hero.anim.play('nod');
    if (i < 0) return this.bitirBen(+cl(O.t - this.Ta + this.ceza, 0.1, ARA).toFixed(2), 1);
    this.L[i].bos = 1;
    this.ceza += CEZA;
    this.sars(this.L[i]);
    O.yolla('yok', i);
    O.buyuk(`+${CEZA} sn`, 0.8, 'kc');
  }
  bitirBen(s, b) {
    const d = { r: this.raunt, s, b, T: +(this.O.t + 5.5).toFixed(2) };
    this.O.yolla('bitr', d);
    this.bitir(d);
  }
  async bitir(d) {
    const O = this.O;
    if (!d || d.r !== this.raunt || this.bul) return;
    this.bul = 1;
    this.ev = 2;
    this.sure[1 - this.saklar()] = d.b ? sayi(d.s, 0, ARA, ARA) : ARA;
    const sak = this.saklar() === O.ben,
      p = sak ? F.p : O.A.gor?.a.position || F.p;
    /* kılık açılır */ if (this.km) this.K.remove(this.km);
    this.km = null;
    O.A.gizli = 0;
    F.hero.visible = true;
    kivilcim(p.x, DUZ + 1, p.z, ['#ffe27a', '#ffffff'], 26);
    sfxYa(d.b ? 'unlem' : 'gorev', 'unlem');
    O.buyuk(d.b ? (sak ? 'Yakalandın!' : 'Buldun!') : sak ? 'Bulamadı!' : 'Süre doldu', 1.8, !!d.b === !sak ? 'kz' : 'kc');
    (sak ? F.hero : O.A.gor?.a)?.anim.play(d.b ? 'hurt' : 'zafer');
    this.pn?.remove();
    if (this.raunt >= 1) {
      this.bit = 1;
      this.bitR?.();
      return;
    }
    await wait(2.6);
    if (O.bitti || O.s !== this) return;
    this.raunt++;
    for (const q of this.L) q.bos = 0;
    this.yeni(Math.max(sayi(d.T, 0, 9999, O.t + 1), O.t));
  }
  kare(dt, t) {
    const O = this.O,
      p = F.p,
      a = O.A.gor?.a,
      sak = this.saklar() === O.ben;
    if (this.ev === 0 && t >= this.Ta) {
      this.ev = 1;
      this.pn?.remove();
      sfxYa('basla', 'unlem');
      O.buyuk(sak ? 'Kıpırdama!' : 'Ara!', 1.2);
      this.son = t;
    }
    O.yur = this.bul || t < 0 ? 0 : this.ev === 0 ? (sak ? 1 : 0) : 1;
    /* saklananın yerine kılığı görünür */ if (!this.bul) {
      O.A.gizli = sak ? 0 : 1;
      if (sak) F.hero.visible = false;
      const q = sak ? p : a?.position;
      if (this.km && q) {
        const har = this.gx != null && hyp(q.x - this.gx, q.z - this.gz) > 0.004;
        this.km.visible = sak || this.ev > 0;
        this.km.position.set(q.x, DUZ + (har ? Math.abs(Math.sin(G.t * 11)) * 0.09 : 0), q.z);
        this.gx = q.x;
        this.gz = q.z;
      }
    }
    for (const q of this.L)
      if (q.sr) {
        const u = G.t - q.sr;
        q.m.rotation.z = u < 0.5 ? Math.sin(u * 40) * 0.16 * (1 - u * 2) : 0;
        if (u > 0.5) q.sr = 0;
      }
    const kal = Math.max(0, Math.ceil(this.ev === 0 ? this.Ta - t : ARA - (t - this.Ta) - this.ceza));
    if (this.ev === 0 && !sak && this.say.textContent !== String(kal)) {
      this.say.textContent = kal;
      sfx('tik');
    }
    if (this.ev === 1 && !this.bul) {
      const e = a?.position,
        d = e ? hyp(e.x - p.x, e.z - p.z) : 99;
      if (sak) {
        if (F.fr % 12 === 0) this.it.textContent = `${O.A.ad} ${Math.round(d)} m`;
      } else {
        if (t > this.isiT) {
          /* sıcak soğuk: altı saniyede bir */ this.isiT = t + 6;
          const q = ISI.find(x => d < x[0]);
          this.is.style.setProperty('--r', q[2]);
          this.it.textContent = q[1];
          this.is.classList.remove('nab');
          void this.is.offsetWidth;
          this.is.classList.add('nab');
        }
        if (F.fr % 4 === 0) this.hd = this.hedef();
        if (t - this.Ta + this.ceza >= ARA) this.bitirBen(ARA, 0);
      }
      if (t > this.son + 18) {
        /* saklanan ara ara kıkırdar */ this.son = t;
        const q = sak ? p : e;
        if (q && d < 14) {
          sfx('s_yel', { g: cl(1.2 - d / 14, 0.1, 1) });
          F.fx?.emit({ kind: 'star', n: 3, p: V(q.x, DUZ + 1.2, q.z), r: 0.2, sp: [0.2, 0.5], v: [0, 1, 0], c: ['#ffffff'], s: [0.12, 0.2], life: 0.9 });
        }
      }
    }
    if (F.fr % 8 === 0) O.ustYaz(null, this.bul ? '' : kal, null, this.ev === 0 ? 'Saklanma' : `${this.raunt + 1}. tur`);
  }
}
eklenti({
  hiz(v) {
    const s = G.ark?.et?.e.id === 'saklambac' && G.ark.et.s;
    return s && s.saklar() === G.ark.et.ben && s.ev === 1 ? v * 0.24 : v;
  },
});
etkinlik({
  id: 'saklambac',
  n: 'Saklambaç',
  ic: 'goz',
  renk: '#3f9f6f',
  ozet: 'Fıçı ol, çalı ol; bakalım bulacak mı',
  uzun: 'Biriniz bir eşyanın kılığına girip saklanır, öteki süreyle arar. Sıcak soğuk ipucu verir, yanlış yoklama süreden götürür. Sonra roller değişir; çabuk bulan kazanır.',
  sure: '3 dk',
  yer: '3 meydan',
  cagri: 'saklambaca',
  basYazi: 'Başla!',
  yuru: 1,
  az: 1,
  icice: 1,
  rk: v => sn(v),
  secenek: () => [{ k: 'y', n: 'Yer', L: Object.entries(YER).map(([k, y]) => [k, y.n]) }],
  temiz: a => (Object.prototype.hasOwnProperty.call(YER, a.y) ? { y: a.y } : null),
  davet: a => `seni saklambaca çağırıyor: ${YER[a.y].n}.`,
  async hazir(O) {
    await O.git('ik_sk_' + O.a.y, { x: O.ben ? 1 : -1, z: AZ - 2, ry: Math.PI }, { yeni: 1 });
    O.s = new Saklambac(O);
    O.sil(() => {
      O.s = null;
      O.A.gizli = 0;
      if (F.hero) F.hero.visible = true;
    });
    O.ustKur({ tek: 1 });
    const dg = { t: 'Yokla', ic: 'el', et: () => O.s?.yokla() };
    O.eylem = () => (O.s && O.s.ev === 1 && !O.s.bul && O.s.saklar() !== O.ben && O.s.hd != null ? dg : null);
    music(YER[O.a.y].mus);
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => ((s.bitR = r), O.sil(r)));
    if (O.bitti || !s.bit) return null;
    await wait(2.2);
    const [a, b] = s.sure,
      z = v => (v >= ARA ? 'Bulamadı' : sn(v));
    return {
      kaz: Math.abs(a - b) < 0.05 ? -1 : a < b ? 0 : 1,
      oz: [a, b],
      deger: s.sure[O.ben] < ARA ? s.sure[O.ben] : undefined,
      L: [['Bulma süresi', z(s.sure[O.ben]), z(s.sure[O.es])]],
      pay: 100,
      dost: 15,
    };
  },
});
