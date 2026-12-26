// İki cihazdaki aynı savaşı birbirine bağlar: her girdinin sırası bellidir; sahibi gönderir, öteki bekler.
import { SPECIES } from '../data/species.js';
import { MOVES } from '../data/moves.js';
import { STATUS } from '../data/elements.js';
import { OZ, HUY, MARIFET, CV_MAX, EM_MAX, EM_TOP } from '../data/ozellik.js';
import { stats, defaultMoves, MAX_LV } from './rules.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const adTemiz = (s, y = 'Fenerci', n = 12) =>
  String(s ?? '')
    .replace(/[<>&"'`\\\u0000-\u001f]/g, '')
    .trim()
    .slice(0, n) || y;
/** yaren → kısa dizi (can oranıyla) */
export const paketle = (c, tam) => [
  c.id,
  c.sp,
  c.lv,
  c.huy,
  c.mv,
  c.nick || '',
  c.sh ? 1 : 0,
  tam ? 1 : +(c.hp / stats(c).can).toFixed(4),
  tam || c.hp <= 0 ? '' : c.st || '',
  tam ? 0 : c.stT || 0,
  c.mist ? 1 : 0,
  c.boss || 0,
  c.basi || 0,
  c.mr || '',
  c.cv || 0,
  c.em || 0,
];
/** altılı sayı dizisi: bozuksa varsayılan */
const alti = (L, y, en) => OZ.map((_, i) => (Array.isArray(L) && Number.isFinite(+L[i]) ? cl(Math.round(+L[i]), 0, en) : y));
/** kısa dizi → savaş kopyası. Ağdan geldiği için her alan süzülür; lo-hi: sürpriz takımın seviyesi, es: cevher ve emek de eşitlenir */
export function coz(d, o = {}) {
  if (!Array.isArray(d) || !SPECIES[d[1]]) return null;
  const lv0 = cl(Math.round(+d[2]) || 1, 1, MAX_LV),
    lv = cl(lv0, o.lo || 1, Math.max(o.lo || 1, o.hi || MAX_LV)),
    sp = d[1];
  let mv = (Array.isArray(d[4]) ? d[4] : []).filter((m, i, L) => typeof m === 'string' && MOVES[m] && L.indexOf(m) === i).slice(0, 4);
  if (!mv.some(m => MOVES[m].pow && !MOVES[m].cost) || lv - lv0 > 4 || (lv > lv0 && mv.length < 4)) mv = defaultMoves(sp, lv);
  const c = { id: Math.round(+d[0]) || 0, sp, lv, xp: 0, huy: HUY[d[3]] ? d[3] : 'dengeli', mr: MARIFET[d[13]] ? d[13] : 'sicak', cv: alti(o.es ? 0 : d[14], 15, CV_MAX), em: alti(o.es ? 0 : d[15], 0, EM_MAX), mv, kn: [], st: null, stT: 0 };
  if (c.em.reduce((a, b) => a + b, 0) > EM_TOP) c.em = c.em.map(v => Math.floor((v * EM_TOP) / c.em.reduce((a, b) => a + b, 0)));
  if (d[5]) c.nick = adTemiz(d[5], '');
  if (!c.nick) delete c.nick;
  if (d[6]) c.sh = 1;
  if (d[10]) c.mist = 1;
  if (+d[11] > 0) c.boss = cl(+d[11], 0.5, 8);
  if (d[12]) c.basi = d[12] === 2 ? 2 : 1;
  const k = cl(+d[7] || 0, 0, 1);
  c.hp = k <= 0 ? 0 : Math.max(1, Math.round(stats(c).can * k));
  if (c.hp && STATUS[d[8]]) {
    c.st = d[8];
    c.stT = cl(Math.round(+d[9]) || 1, 1, 6);
  }
  return c;
}
export const cozL = (L, o) =>
  (Array.isArray(L) ? L : [])
    .slice(0, 6)
    .map(d => coz(d, o))
    .filter(Boolean);

export class Kopru {
  /** ben/es: yuva numaraları · yolla(m): arkadaşa sıralı mesaj · durum(): bağlantı durumu */
  constructor(o) {
    Object.assign(this, o);
    this.kutu = new Map();
    this.bek = new Map();
    this.no = {};
    this.devir = false;
    this.iptal = false;
  }
  anahtar(t, y) {
    const k = t + y.n;
    return k + '.' + (this.no[k] = (this.no[k] || 0) + 1);
  }
  io(s) {
    this.s = s;
    const cift =
      (t, benim, yedek) =>
      async (b, y, ...a) => {
        const k = this.anahtar(t, y);
        if (y.n === this.ben) {
          const v = await benim(b, y, ...a);
          this.yolla({ t: 'g', b: this.id, k, v });
          return v;
        }
        return (await this.al(k, () => yedek(b, y, ...a))).v;
      };
    return {
      ev: (t, d) => s['e_' + t]?.(d),
      sec: (b, y) => this.sec(b, y),
      vurus: cift(
        'v',
        (b, y, m, T) => s.vurus(b, y, m, T),
        () => 2,
      ),
      kalkan: cift(
        'k',
        (b, y, m) => s.kalkan(b, y, m),
        () => 2,
      ),
      sonraki: cift(
        'n',
        (b, y) => s.sonraki(b, y),
        (b, y) => y.team.findIndex(c => c.hp > 0),
      ),
      bag: cift(
        'b',
        (b, y, yag) => s.bagla(b, y, yag),
        () => 0.9,
      ),
    };
  }
  /** seçim: iki cihazın durum özeti de karşılaştırılır, ayrılmışsa 0. yuvanın durumu geçerli sayılır */
  async sec(b, y) {
    const k = this.anahtar('s', y),
      o = b.ozet();
    if (y.n === this.ben) {
      const v = await this.s.sec(b, y);
      if (!this.devir) this.yolla({ t: 'g', b: this.id, k, v, o });
      return v;
    }
    this.simdi = k;
    const m = await this.al(k, () => this.vekil(b, y));
    this.simdi = null;
    if (!this.devir && m.o !== undefined && m.o !== o) {
      this.duzelt = (this.duzelt || 0) + 1;
      if (this.ben < this.es) this.yolla({ t: 'g', b: this.id, k: 'z' + k, v: b.al() });
      else {
        const z = await this.al('z' + k, () => null);
        if (z.v) {
          try {
            b.koy(z.v);
            this.s.tazele();
          } catch (e) {
            console.error(e);
          }
        }
      }
    }
    const a = b.suz(y, m.v);
    if (!this.devir) this.s.esSecti(y.n, a);
    return a;
  }
  /** bağlantısı kopan arkadaşın yarenlerini oyun yönetir */
  vekil(b, y) {
    if (this.iptal) return { t: 'pes' };
    if (y.bos) return { t: 'moral', g: 2 };
    if (y.uy >= 100) return { t: 'ult', h: b.canli(1 - y.t)[0]?.n };
    return b.dusun(y);
  }
  al(k, yedek) {
    if (this.kutu.has(k)) {
      const m = this.kutu.get(k);
      this.kutu.delete(k);
      return Promise.resolve(m);
    }
    if (this.devir) return Promise.resolve({ v: yedek() });
    return new Promise(r => this.bek.set(k, { r, yedek, t: Date.now() }));
  }
  /** ağdan gelen girdi */
  gelen(m) {
    if (this.devir || typeof m.k !== 'string') return;
    const q = this.bek.get(m.k);
    if (q) {
      this.bek.delete(m.k);
      q.r(m);
    } else if (this.kutu.size < 200) this.kutu.set(m.k, m);
  }
  /** arkadaş seçiyorsa gösterilecek yazı; seçtiyse boş */
  beklenen(t) {
    if (this.devir || !this.simdi || !this.bek.has(this.simdi)) return null;
    return this.durum() === 'bagli' ? t : 'Bağlantı koptu, arkadaşın bekleniyor...';
  }
  /** arkadaş artık yok: beklenen her girdiyi yerel kararla tamamla. sonuc: düello sonuçsuz biter */
  devret(haber = true) {
    if (this.devir) return;
    this.devir = true;
    this.iptal = this.tur === 'duello';
    if (haber) this.yolla({ t: 'dv', b: this.id });
    for (const q of this.bek.values()) q.r({ v: q.yedek() });
    this.bek.clear();
    this.kutu.clear();
    if (this.s && !this.bitti) {
      this.s.koptu?.(this.iptal);
      if (this.iptal && this.b) {
        const y = this.b.Y[this.ben];
        this.s.pickA?.(this.b.temel(y));
      }
    }
  }
  /** saat: ne zamandır bekliyoruz? */
  gozle(koptuSn) {
    if (this.devir || this.bitti || !this.s) return;
    let e = 0;
    const t = Date.now();
    for (const q of this.bek.values()) e = Math.max(e, (t - q.t) / 1000);
    if (koptuSn > 25 || e > 150) this.devret();
    else if (this.bek.size) this.s.agDurum?.(koptuSn > 2.5);
  }
}
