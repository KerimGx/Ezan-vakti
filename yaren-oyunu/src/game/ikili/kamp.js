// Birlikte kamp: odun topla, ateşi birlikte üfle, yemeği paylaşarak pişir, çay içip soru kartı çek, sonunda fotoğraf
import { G, damp, wait } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { h, icon, btn } from '../../ui/dom.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { TARIF, mlzB } from '../../data/tarif.js';
import { rng } from '../../world/kit.js';
import * as P from '../../world/props.js';
import * as X from '../../world/props2.js';
import { kazan, sacayak } from '../../world/otg.js';
import { fenerDizi, minder } from '../../world/yore.js';
import { V, etkinlik, hyp, sayi } from './cekirdek.js';
import { Geo, glowSprite, kivilcim, kume, parca } from './arac.js';
import { DUZ, alan } from './alan.js';
import { DURUS, durusOyna } from './durus.js';
const ODUN = 6,
  ADIM = 10,
  SORU = 5,
  OTUR = 1.32; // ateşe uzaklık
const YEM = ['tarhana', 'mihlama', 'guvec', 'asure', 'sutlac', 'salep'].filter(k => TARIF[k]),
  KATIK = ['nane', 'un', 'sut', 'tuz', 'bal', 'yumurta', 'kekik', 'mantar', 'nohut', 'findik', 'elma', 'pirinc'];
/** aynı mı düşünüyoruz: soru, dört seçenek */
const SRL = [
  ['Sabah sofrasında elin ilk neye gider?', 'Peynir', 'Zeytin', 'Reçel', 'Sıcak ekmek'],
  ['Yarın hangi hava olsun?', 'Güneş', 'Yağmur', 'Kar', 'Rüzgâr'],
  ['Bir günlüğüne ne olmak isterdin?', 'Kuş', 'Balık', 'Kedi', 'Ağaç'],
  ['Yolculuk neyle güzel?', 'Tren', 'Gemi', 'Bisiklet', 'Yürüyerek'],
  ['En güzel koku hangisi?', 'Yağmur sonrası toprak', 'Taze ekmek', 'Deniz', 'Ihlamur'],
  ['Boş bir günün var. Ne yaparsın?', 'Uyurum', 'Gezerim', 'Oyun oynarım', 'Bir şey pişiririm'],
  ['Hangi mevsim senin?', 'İlkbahar', 'Yaz', 'Sonbahar', 'Kış'],
  ['Gökyüzünde en çok neye bakarsın?', 'Ay', 'Yıldızlar', 'Bulutlar', 'Kuşlar'],
  ['Arkadaşın üzgün. İlk ne yaparsın?', 'Sarılırım', 'Dinlerim', 'Güldürürüm', 'Çay yaparım'],
  ['Bir evin olsa nerede olurdu?', 'Dağda', 'Deniz kıyısında', 'Köyde', 'Şehirde'],
  ['Bir çalgı çalsan hangisi?', 'Bağlama', 'Ney', 'Davul', 'Kemençe'],
  ['Kar yağınca ilk iş?', 'Kardan adam', 'Kartopu', 'Pencereden izlemek', 'Salep içmek'],
  ['Hangi tatlı bitmesin?', 'Baklava', 'Sütlaç', 'Aşure', 'Lokum'],
  ['Hangi renk bugün senin rengin?', 'Mavi', 'Yeşil', 'Sarı', 'Kırmızı'],
  ['Uzaktaki birine ne yollarsın?', 'Mektup', 'Çiçek', 'Fotoğraf', 'Kurabiye'],
  ['Karanlıkta en çok ne içini rahatlatır?', 'Bir ışık', 'Bir ses', 'Bir el', 'Bir türkü'],
  ['Pazardan ne almadan dönmezsin?', 'Meyve', 'Simit', 'Çiçek', 'Peynir'],
  ['Hangi ses sana evi hatırlatır?', 'Çaydanlık', 'Kapı zili', 'Kedi mırıltısı', 'Yağmur'],
  ['Bir masal kahramanı olsan?', 'Keloğlan', 'Bilge baykuş', 'Zümrüdüanka', 'Cesur terzi'],
  ['Birlikte ilk nereye gidelim?', 'Dağa', 'Denize', 'Ormana', 'Eski bir şehre'],
  ['Hangi ottomon yanında uyusun?', 'Tüylü ve sıcak', 'Minik ve sessiz', 'Kocaman ve güçlü', 'Işıldayan'],
  ['Çayın yanına ne gider?', 'Kurabiye', 'Simit', 'Lokum', 'Sohbet'],
  ['Bir dilek hakkın var. Kimin için?', 'Ailem', 'Arkadaşlarım', 'Bütün çocuklar', 'Hayvanlar'],
  ['En sevdiğin vakit?', 'Seher', 'Öğle', 'İkindi', 'Gece'],
];
const POZ = ['elele', 'saril', 'dans', 'tokalas'];
alan('ik_kamp', {
  n: 'Yıldızlı Göl',
  mus: 'huzur',
  amb: 'gece_ses',
  yari: [11, 9],
  tepe: 1.6,
  ot: 0.6,
  cicek: ['#c8b8ff', '#ffe8a0', '#8fa8ff'],
  pal: { g1: '#5f8a58', g2: '#527a50', g3: '#78a068', path: '#a88f70', sand: '#b8a888', rock: '#6f7088', rock2: '#50506a', cl0: 0.6, cl1: 0.85 },
  light: { sun: [-0.5, 0.7, 0.5], c: '#a8b8ff', i: 1.15, sky: '#6f7fc8', gr: '#3a3a5a', hi: 1.25 },
  sky: { top: '#0f1440', mid: '#2f3f8f', low: '#8f7fc0', cloud: 0.22, cc: '#5a5f9f', cs: '#33386a', stars: 1, aurora: 0.25, sun: 0.4 },
  fog: { a: '#3f4a8f', b: '#6f6fb0', near: 24, far: 80, y: 0, h: 0.1 },
  ek: {
    lamp: 9,
    water: { y: 0, a: '#4f8fc0', b: '#1a2f68', foam: '#c8d8ff' },
    h: (x, z) => {
      const k = Math.max(0, Math.min(1, (z + 7.2 + Math.sin(x * 0.35) * 0.8) / 2.6)),
        u = Math.max(0, Math.min(1, (-z - 19 + Math.sin(x * 0.3)) / 4)),
        y = Math.max(0, Math.min(1, (Math.abs(x) - 12) / 7));
      return -1.8 + (DUZ + 1.8) * k * k * (3 - 2 * k) + 3.2 * u + y * 1.4 * k;
    },
  },
  kur(W) {
    W.put(X.cadir('#2f7f86', 0), -6.6, -1.6, { ry: 0.9, s: 0.72, col: 1.9 });
    W.put(X.cadir('#b8443a', 0), 6.6, -1.6, { ry: -0.9, s: 0.72, col: 1.9 });
    for (const [x, z, ry] of [
      [-2.9, -1.9, 0.9],
      [2.9, -1.9, -0.9],
    ])
      W.put(X.kutuk(0), x, z, { ry, s: 0.75, box: [2, 0.5] });
    W.put(fenerDizi(7, 0), 0, -4.6, {});
    const g = new Geo();
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2;
      g.blob(Math.sin(a) * 0.62, DUZ + 0.07, Math.cos(a) * 0.62, [0.18, 0.15, 0.16], i % 2 ? '#a59a94' : '#8a7f86', { seg: 7, am: 0.18, seed: i });
    }
    g.blob(0, DUZ, 0, [0.5, 0.06, 0.5], '#4a3f44', { seg: 10, am: 0.1 });
    W.scene.add(parca(g));
    const r = rng(12);
    for (let i = 0; i < 24; i++) {
      const a = -1.9 + (i / 23) * 3.8,
        R = 13 + r() * 5;
      W.put(i % 3 ? P.trees.cam(i % 3, 0) : P.trees.yaprakli(i % 3), Math.sin(a) * R, Math.cos(a) * R - 1, { s: 0.9 + r() * 0.6, ry: a * 5 });
    }
    for (let i = 0; i < 8; i++) W.put(X.saz(), -9 + i * 2.5 + r(), -7.4 - r() * 0.8, { s: 0.8 + r() * 0.4 });
  },
});
const odunG = () => {
  const g = new Geo();
  g.rod([-0.42, 0.1, 0], [0.42, 0.13, 0.04], 0.085, 0.075, 7, '#8a5f42')
    .rod([-0.36, 0.1, 0.17], [0.4, 0.12, 0.14], 0.07, 0.065, 7, '#7a4f38')
    .rod([-0.3, 0.24, 0.08], [0.34, 0.25, 0.1], 0.065, 0.06, 7, '#96704c');
  return parca(g);
};
class Kamp {
  constructor(O) {
    this.O = O;
    this.K = kume(O);
    this.ev = 0;
    this.k = 0; // ateşin boyu
    const r = rng((O.sd + O.tur * 97) % 999983);
    /* odunlar */ this.od = [];
    for (let i = 0; i < ODUN; i++) {
      const a = 0.4 + (i / ODUN) * 6.28 + r() * 0.5,
        R = 5 + r() * 3.2,
        m = odunG();
      let x = Math.sin(a) * R * 1.1,
        z = Math.max(-5, Math.cos(a) * R);
      if (Math.abs(x) > 4.4 && z < 1) z = 2 + r() * 3; // çadırların önü boş kalsın
      m.position.set(x, F.W.height(x, z), z);
      m.rotation.y = r() * 6.28;
      m.add(this.isikli());
      this.K.add(m);
      this.od.push({ x, z, m, h: 0 });
    }
    this.kucak = [null, null];
    /* yemek sırası: her malzeme yalnız birinin tepsisinde */ const id = O.a.y,
      T = [...new Set([...Object.keys(TARIF[id].m), ...KATIK.sort((a, b) => (a < b ? -1 : 1))])].slice(0, 12),
      H = Object.keys(TARIF[id].m).length,
      ek = T.slice(H).sort(() => 0);
    for (let i = ek.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [ek[i], ek[j]] = [ek[j], ek[i]];
    }
    const L = [...T.slice(0, H), ...ek].slice(0, 8);
    for (let i = L.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [L[i], L[j]] = [L[j], L[i]];
    }
    this.tep = [L.filter((_, i) => i % 2 === 0), L.filter((_, i) => i % 2)];
    this.sira = [];
    for (let i = 0; i < ADIM; i++) {
      let q;
      do q = L[Math.floor(r() * L.length)];
      while (q === this.sira[i - 1]);
      this.sira.push(q);
    }
    this.ad = 0;
    this.iyi = 0;
    /* sorular */ const Q = SRL.map((_, i) => i);
    for (let i = Q.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [Q[i], Q[j]] = [Q[j], Q[i]];
    }
    this.sr = Q.slice(0, SORU);
    this.cv = [[], []];
    this.ayni = 0;
    this.kor = glowSprite('#ff9a4a', 0.1);
    this.kor.position.set(0, DUZ + 0.45, 0);
    this.K.add(this.kor);
    F.W.ates = [0, DUZ + 1, 0, 1];
    this.gv = h('div', 'kpg', (this.gb = h('b', '', '')), (this.gs = h('span', '', '')), h('div', 'kpb', (this.gi = h('i'))));
    this.alt = h('div', 'kpa');
    O.el.append(this.gv, this.alt);
    O.karsila('al', i => this.al(sayi(i, 0, ODUN - 1, -1) | 0, O.es));
    O.karsila('koy', i => this.koy(sayi(i, 0, ODUN - 1, -1) | 0, O.es));
    O.karsila('uf', () => this.ufle(O.es));
    O.karsila('ev', n => O.ben === 1 && this.gec(sayi(n, 0, 5, 0) | 0));
    O.karsila('at', d => Array.isArray(d) && this.atildi(sayi(d[0], 0, ADIM, -1) | 0, d[1] ? 1 : 0, O.es));
    O.karsila('cv', d => Array.isArray(d) && this.cevap(O.es, sayi(d[0], 0, SORU, -1) | 0, sayi(d[1], -1, 3, -1) | 0));
    O.karsila('pzI', n => O.ben === 0 && this.pozSec(sayi(n, 0, POZ.length - 1, 0) | 0));
    O.karsila('pz', n => O.ben === 1 && this.pozOyna(sayi(n, 0, POZ.length - 1, 0) | 0));
    O.karsila('son', () => {
      this.esSon = 1;
      this.bak();
    });
    O.sil(() => {
      if (F.W) F.W.ates = null;
      F.folYer = null;
      this.bitR?.();
    });
    this.yazi();
  }
  isikli() {
    const s = glowSprite('#ffe27a', 0.9);
    s.position.y = 0.5;
    return s;
  }
  yazi() {
    const [b, s] = [
      ['Odun toplayın', 'Parlayan odunları ateş yerine taşıyın.'],
      ['Ateşi uyandırın', 'Sırayla üfleyin: bir sen, bir o. Birlikte daha çabuk tutar.'],
      [TARIF[this.O.a.y].n, 'Tencerenin istediği sende varsa hemen at!'],
      ['Aynı mı düşünüyoruz?', 'Çayını al, içinden geleni seç.'],
      ['Bu geceden bir hatıra', 'Bir duruş seçin.'],
    ][this.ev] || ['', ''];
    this.gb.textContent = b;
    this.gs.textContent = s;
  }
  // ---------- odun ----------
  al(i, kim) {
    const q = this.od[i];
    if (!q || q.h || this.kucak[kim] != null) return;
    this.kucak[kim] = i;
    q.kim = kim;
    q.m.children.at(-1).visible = false;
    if (kim === this.O.ben) sfx('at', { g: 0.5 });
  }
  koy(i, kim) {
    const q = this.od[i];
    if (!q) return;
    if (this.kucak[kim] === i) this.kucak[kim] = null;
    if (q.h) return;
    q.h = 1;
    q.m.children.at(-1).visible = false;
    const n = this.od.filter(o => o.h).length,
      a = n * 1.05;
    q.m.scale.setScalar(0.62);
    q.m.position.set(Math.sin(a) * 0.12, DUZ + 0.02 + n * 0.035, Math.cos(a) * 0.12);
    q.m.rotation.set(0, a, 0.1);
    sfx('tas', { r: 1.2 });
    kivilcim(0, DUZ + 0.4, 0, ['#ffd15c', '#ffffff'], 8);
    if (n >= ODUN && !this.O.ben) this.sonraki(1);
  }
  sonraki(n) {
    if (this.ev >= n || this.gk === n) return;
    this.gk = n;
    setTimeout(
      () => {
        if (this.O.bitti || this.ev >= n) return;
        this.O.yolla('ev', n);
        this.gec(n);
      },
      700 / (this.O.hiz || 1),
    );
  }
  otur() {
    const O = this.O,
      s = O.ben ? 1 : -1,
      z = 0.55;
    O.yur = 0;
    F.hud?.visible(false);
    O.kontrol?.();
    F.p.set(s * OTUR, DUZ, z);
    F.ry = F.hero.rotation.y = -s * 1.25;
    O.A.sabit = { x: -s * OTUR, z, ry: s * 1.25, pose: 'ufle', fol: { x: -s * 2.6, z: 0.7, ry: s * 0.9 } };
    if (F.follow) F.folYer = { x: s * 2.6, z: 0.7, ry: -s * 0.9 };
    F.camFix = { p: V(0, DUZ + 2.15, 5.2), l: V(0, DUZ + 0.62, 0), k: 3 };
    for (const x of [-1, 1]) this.K.add(F.W.mesh(minder(x < 0 ? '#2f7f86' : '#c8392f'), x * (OTUR + 0.06), DUZ, z));
  }
  gec(n) {
    if (n <= this.ev || this.O.bitti) return;
    this.ev = n;
    this.alt.replaceChildren();
    this.yazi();
    sfxYa('gorev_adim', 'gorev');
    const H = F.hero;
    if (n === 1) {
      for (const q of this.od) q.h || this.K.remove(q.m);
      this.kucak = [null, null];
      this.otur();
      H.anim.pose = 'ufle';
      this.alt.append(btn('gold', 'Üfle', () => this.ufBas()));
    } else if (n === 2) {
      this.k = 1;
      H.anim.pose = this.O.A.sabit.pose = 'karistir';
      const s = F.W.mesh(sacayak(), 0, DUZ, 0);
      s.scale.setScalar(1.05);
      this.kz = F.W.mesh(kazan(), 0, DUZ + 0.42, 0);
      this.K.add(s, this.kz);
      this.ist = h('div', 'kpi');
      this.tb = {};
      this.alt.append(
        h('div', 'kpw', h('small', '', 'Tencere istiyor'), this.ist),
        h(
          'div',
          'kmt',
          this.tep[this.O.ben].map(k => {
            const m = mlzB(k),
              b = h('button', 'kmb', icon(m.ic), h('span', '', m.n));
            b.style.setProperty('--c', m.c);
            b.addEventListener('pointerdown', () => this.atBas(k, b));
            return b;
          }),
        ),
      );
      this.at0 = null;
      this.iste();
    } else if (n === 3) {
      H.anim.pose = this.O.A.sabit.pose = 'cay';
      this.y = this.iyi >= 9 ? 3 : this.iyi >= 6 ? 2 : 1;
      this.O.buyuk(`${TARIF[this.O.a.y].n} ${'★'.repeat(this.y)}`, 2, 'kz');
      setTimeout(() => !this.O.bitti && this.soru(0), 2200 / (this.O.hiz || 1));
    } else if (n === 4) {
      H.anim.pose = null;
      this.O.A.sabit.pose = null;
      this.alt.append(
        h(
          'div',
          'row',
          POZ.map((k, i) => btn('gold sm', [icon(DURUS[k].ic), DURUS[k].n], () => (this.O.ben ? this.O.yolla('pzI', i) : this.pozSec(i)))),
        ),
      );
    }
  }
  // ---------- ateş ----------
  ufBas() {
    if (this.ev !== 1 || this.O.dur || G.t < (this.ut || 0)) return;
    this.ut = G.t + 0.28;
    this.O.yolla('uf', 1);
    this.ufle(this.O.ben);
  }
  ufle(kim) {
    if (this.ev !== 1) return;
    const es = this.son != null && this.son !== kim && G.t - this.sonT < 1.4;
    this.k = Math.min(1, this.k + (es ? 0.095 : 0.035));
    this.son = kim;
    this.sonT = G.t;
    sfx('at', { g: 0.35, r: 0.7 });
    const x = kim === this.O.ben ? F.p.x : this.O.A.sabit?.x || 0;
    F.fx.emit({
      kind: 'glow',
      n: es ? 9 : 4,
      p: V(x * 0.3, DUZ + 0.35, 0.15),
      r: 0.25,
      sp: [0.3, 1],
      v: [0, 1.4, 0],
      c: ['#ffb04a', '#ff7a3a'],
      s: [0.08, 0.2],
      life: [0.5, 1],
    });
    if (this.k > 0.985 && !this.O.ben) this.sonraki(2);
  }
  // ---------- yemek ----------
  iste() {
    const k = this.sira[this.ad];
    if (this.ad >= ADIM) {
      this.ist.replaceChildren(icon('tamam'));
      if (!this.O.ben) this.sonraki(3);
      return;
    }
    const m = mlzB(k);
    this.ist.replaceChildren(icon(m.ic), h('b', '', m.n));
    this.ist.style.setProperty('--c', m.c);
    this.ist.classList.remove('v');
    void this.ist.offsetWidth;
    this.ist.classList.add('v');
    this.at0 = this.O.t;
  }
  atBas(k, b) {
    if (this.ev !== 2 || this.O.dur || this.ad >= ADIM) return;
    if (this.sira[this.ad] !== k) {
      sfx('hayir');
      b.classList.remove('yn');
      void b.offsetWidth;
      b.classList.add('yn');
      return;
    }
    this.O.yolla('at', [this.ad, 1]);
    this.atildi(this.ad, 1, this.O.ben);
  }
  atildi(i, ok, kim) {
    if (this.ev !== 2 || i !== this.ad || !this.tep[kim].includes(this.sira[i])) return;
    const m = mlzB(this.sira[i]);
    this.ad++;
    if (ok) {
      this.iyi++;
      sfx('dol', { r: 0.9 + i * 0.05 });
      const a = parca(new Geo().blob(0, 0, 0, 0.12, m.c, { seg: 8, am: 0.1 }), 0),
        x = kim === this.O.ben ? F.p.x : this.O.A.sabit?.x || 0;
      this.K.add(a);
      this.uc = this.uc || [];
      this.uc.push({ a, x, t: 0, c: m.c });
    } else {
      sfx('geri');
      this.O.buyuk('Geç kaldık!', 0.7, 'kc');
    }
    this.iste();
  }
  // ---------- sorular ----------
  soru(i) {
    if (this.ev !== 3) return;
    if (i >= SORU) {
      if (!this.O.ben) this.sonraki(4);
      return;
    }
    this.sn = i;
    this.st = G.t;
    const q = SRL[this.sr[i]];
    this.sb = [0, 1, 2, 3].map(c => {
      const b = h('button', 'ksb', q[c + 1]);
      b.addEventListener('click', () => this.sec(i, c));
      return b;
    });
    this.sq = h('small', '', `${i + 1} / ${SORU}`);
    this.alt.replaceChildren(h('div', 'ksk', this.sq, h('b', '', q[0]), h('div', 'ksg', this.sb)));
    sfx('tik');
    if (this.cv[0][i] != null && this.cv[1][i] != null) this.acikla(i);
  }
  sec(i, c) {
    if (this.sn !== i || this.cv[this.O.ben][i] != null) return;
    this.O.yolla('cv', [i, c]);
    this.cevap(this.O.ben, i, c);
    if (c >= 0) {
      sfx('tik', { r: 1.2 });
      this.sb[c].classList.add('be');
    }
    if (this.cv[this.O.es][i] == null) this.sq.textContent = `${this.O.A.ad} düşünüyor...`;
  }
  cevap(kim, i, c) {
    if (i < 0 || i >= SORU || this.cv[kim][i] != null) return;
    this.cv[kim][i] = c;
    if (this.sn === i && this.cv[0][i] != null && this.cv[1][i] != null) this.acikla(i);
  }
  acikla(i) {
    const [a, b] = [this.cv[this.O.ben][i], this.cv[this.O.es][i]],
      es = a === b && a >= 0,
      q = SRL[this.sr[i]];
    if (this.acl === i) return;
    this.acl = i;
    this.sb[a]?.classList.add('be');
    this.sb[b]?.classList.add('es');
    if (es) {
      this.ayni++;
      this.sq.textContent = `İkiniz de “${q[a + 1]}” dediniz!`;
      sfx('gorev');
      kivilcim(0, DUZ + 1.6, 0.3, ['#ff8fb0', '#ffd0dc', '#ffe27a'], 22, { sp: [0.5, 1.8] });
    } else {
      this.sq.textContent = b >= 0 ? `${this.O.A.ad}: “${q[b + 1]}”` : `${this.O.A.ad} kararsız kaldı.`;
      sfx('nota0');
    }
    setTimeout(() => !this.O.bitti && this.soru(i + 1), 3000 / (this.O.hiz || 1));
  }
  // ---------- fotoğraf ----------
  pozSec(i) {
    if (this.pz) return;
    this.O.yolla('pz', i);
    this.pozOyna(i);
  }
  async pozOyna(i) {
    if (this.pz || this.O.bitti) return;
    if (this.ev < 4) this.gec(4);
    this.pz = 1;
    const O = this.O,
      k = POZ[i];
    this.gv.remove();
    this.alt.remove();
    O.ust?.el.remove();
    F.camFix = { p: V(0, DUZ + 1.75, 5.1), l: V(0, DUZ + 0.78, 0.6), k: 4 };
    /* ateş arkada, ikisi önde */ const D = DURUS[k];
    DURUS.kamp = { ...D, foto: 1, bekle: null, anim: null };
    O.dahasi = 1;
    try {
      await durusOyna(O.A, 'kamp', 0, 1.35, -Math.PI / 2, 1 - O.ben, { kam: 1, yer: 'Yıldızlı Göl', sn: 25 });
    } finally {
      delete DURUS.kamp;
    }
    if (O.bitti) return;
    this.benSon = 1;
    O.yolla('son', 1);
    this.bak();
  }
  bak() {
    if (this.benSon && this.esSon) {
      this.bit = 1;
      this.bitR?.();
    }
  }
  // ---------- her kare ----------
  kare(dt, t) {
    const O = this.O,
      q = O.A.gor?.a;
    /* ateş */ const k = this.ev === 0 ? 0 : this.k;
    if (this.ev === 1) this.k = Math.max(0, this.k - dt * 0.05);
    F.W.ates[3] = 1.5 + k * 13;
    this.kor.scale.setScalar(0.1 + k * 2.6 + Math.sin(G.t * 9) * 0.1 * k);
    if (k > 0.02 && Math.random() < dt * (4 + k * 26))
      F.fx.emit({
        kind: 'flame',
        p: V((Math.random() - 0.5) * 0.4, DUZ + 0.2, (Math.random() - 0.5) * 0.4),
        r: 0.1,
        v: [0, 1.1 + k, 0],
        c: ['#ffb04a', '#ff7a3a', '#ffe27a'],
        s: [0.2 + k * 0.25, 0.35 + k * 0.4],
        s1: 0.05,
        life: [0.4, 0.8],
      });
    if (k > 0.4 && Math.random() < dt * 3)
      F.fx.emit({ kind: 'glow', p: V(0, DUZ + 0.7, 0), r: 0.3, sp: [0.1, 0.4], v: [0, 1.5, 0], c: '#ffb04a', s: [0.04, 0.09], life: [1, 2] });
    if (this.ev === 2 && Math.random() < dt * 4)
      F.fx.emit({ kind: 'smoke', p: V(0, DUZ + 1.05, 0), r: 0.15, v: [0, 0.7, 0], c: '#ffffff', s: 0.25, s1: 0.8, life: 1.3, a: 0.25, add: false });
    if (Math.random() < dt * 0.12) {
      /* kayan yıldız */ const x = -20 + Math.random() * 40;
      F.fx.emit({ kind: 'star', p: V(x, 15 + Math.random() * 5, -34), v: [-14, -6, 0], c: '#ffffff', s: [0.6, 0.9], s1: 0.05, life: 0.9 });
    }
    /* odun taşıma */ if (this.ev === 0) {
      const be = this.kucak[O.ben];
      if (be == null) {
        for (let i = 0; i < ODUN; i++) {
          const o = this.od[i];
          if (o.h || this.kucak[O.es] === i || hyp(o.x - F.p.x, o.z - F.p.z) > 1.05) continue;
          this.al(i, O.ben);
          O.yolla('al', i);
          break;
        }
      } else if (hyp(F.p.x, F.p.z) < 1.9) {
        this.koy(be, O.ben);
        O.yolla('koy', be);
      }
      F.hero.anim.pose = this.kucak[O.ben] != null ? 'tasi' : null;
      for (const i of [0, 1]) {
        const n = this.kucak[i],
          a = i === O.ben ? F.hero : q;
        if (n == null || !a) continue;
        const m = this.od[n].m,
          ry = a.rotation.y;
        m.position.set(a.position.x + Math.sin(ry) * 0.34, a.position.y + 0.62, a.position.z + Math.cos(ry) * 0.34);
        m.rotation.set(0, ry, 0);
        m.scale.setScalar(0.7);
      }
    }
    /* yemek süresi: malzeme kimdeyse saat onun */ if (this.ev === 2 && this.ad < ADIM && this.at0 != null) {
      const s = this.sira[this.ad],
        kal = 1 - (t - this.at0) / 5;
      this.ist.style.setProperty('--k', Math.max(0, kal).toFixed(3));
      if (kal <= 0 && this.tep[O.ben].includes(s)) {
        O.yolla('at', [this.ad, 0]);
        this.atildi(this.ad, 0, O.ben);
      }
    }
    for (const u of this.uc || []) {
      u.t += dt * 2;
      u.a.position.set(u.x * (1 - u.t), DUZ + 0.7 + Math.sin(Math.min(1, u.t) * Math.PI) * 1.1, 0.5 * (1 - u.t));
      if (u.t >= 1 && u.a.parent) {
        this.K.remove(u.a);
        u.a.geometry.dispose();
        F.fx.emit({ kind: 'drop', n: 6, p: V(0, DUZ + 0.9, 0), r: 0.15, sp: [0.4, 1.2], v: [0, 1.4, 0], c: u.c, s: [0.05, 0.12], life: 0.5, g: 6 });
      }
    }
    if (this.uc) this.uc = this.uc.filter(u => u.t < 1);
    if (this.ev === 3 && this.sn != null && this.acl !== this.sn && G.t - this.st > 25 && this.cv[O.ben][this.sn] == null) this.sec(this.sn, -1);
    /* ilerleme */ const p = [this.od.filter(o => o.h).length / ODUN, this.k, this.ad / ADIM, ((this.acl ?? -1) + 1) / SORU, 1][this.ev];
    this.gi.style.width = p * 100 + '%';
  }
}
etkinlik({
  id: 'kamp',
  n: 'Birlikte Kamp',
  ic: 'isik',
  renk: '#d9772f',
  ozet: 'Ateş, yemek, sohbet ve bir hatıra fotoğrafı',
  uzun: 'Yıldızların altında acele yok: odun toplayın, ateşi birlikte üfleyin, yemeği paylaşarak pişirin. Sonra çay eşliğinde soru kartları ve kilim çerçeveli bir fotoğraf.',
  sure: '5 dk',
  yer: 'Yıldızlı Göl',
  cagri: 'kampa',
  basYazi: 'Hoş geldiniz!',
  yuru: 1,
  yoldas: 1,
  saysiz: 1,
  icice: 1,
  rk: v => `${v}/${SORU} aynı`,
  secenek: () => [{ k: 'y', n: 'Yemek', L: YEM.map(k => [k, TARIF[k].n]) }],
  temiz: a => ({ y: YEM.includes(a.y) ? a.y : YEM[0] }),
  davet: a => `seni kampa çağırıyor. Ocakta ${TARIF[a.y].n} var!`,
  async hazir(O) {
    const s = O.ben ? 1 : -1;
    await O.git('ik_kamp', { x: s * 1.1, z: 3.6, ry: Math.PI }, { yeni: 1, yoldas: 1 });
    O.s = new Kamp(O);
    O.sil(() => {
      O.s = null;
      O.A.sabit = null;
      F.camFix = null;
      if (F.hero) F.hero.anim.pose = null;
    });
    music('huzur');
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => (s.bitR = r));
    if (O.bitti || !s.bit) return null;
    await wait(0.2);
    const y = s.y || 1,
      id = O.a.y;
    return {
      oz: [s.iyi, s.ayni],
      deger: s.ayni || undefined,
      skor: `${s.ayni} / ${SORU} aynı`,
      yildiz: y,
      L: [
        ['Yemek', TARIF[id].n, null],
        ['Tencereye yetişen', `${s.iyi} / ${ADIM}`, null],
        ['Heybende', 'Bir tabak', null],
      ],
      pay: 60 + y * 15,
      dost: 20 + s.ayni * 2,
      odul() {
        S.yem = S.yem || {};
        S.yem[id] = S.yem[id] || [0, 0, 0];
        S.yem[id][y - 1]++;
      },
    };
  },
});
