// Birlikte define: haritanın yarısı sende, yarısı onda. Üç adım: yırtık harita, yarım pusula, sırayla yanan ışık izi
import { G, damp, wait } from '../../core.js';
import { F } from '../field.js';
import { YolBul } from '../yolbul.js';
import { h, icon } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import { sandikG } from '../../world/sandik.js';
import { ZONES, outer } from '../../world/zones.js';
import { V, etkinlik, hyp, ortakBolge, sayi, sn } from './cekirdek.js';
import { Geo, glowSprite, kivilcim, kume, parca, toz } from './arac.js';
const YAKIN = 3.4, // birlikte sayılma uzaklığı
  KAZ = 2.6; // gömünün tutma payı
const uygunB = z => z !== 'mekke' && !ZONES[z].indoor && !ZONES[z].room && !ZONES[z].deniz && !ZONES[z].gizli && !/^gz_/.test(z);
const YERLER = () => Object.keys(ZONES).filter(z => uygunB(z) && ZONES[z].shrine);
const ODUL = [
  ['altin_yag', 2],
  ['gok_yag', 1],
  ['ceviz', 1],
  ['mesir', 2],
  ['lokum', 3],
  ['baklava', 2],
];
/** yer işaretleri: kapılar, çıkışlar, Fener Taşı */
const isaretler = Z => [
  ...(Z.doors || [])
    .filter(d => ZONES[d.to]?.name && !/cami/i.test(ZONES[d.to].name))
    .map(d => ({ n: `“${ZONES[d.to].name}” kapısı`, x: d.x + (d.nx || 0) * 1.6, z: d.z + (d.nz || 0) * 1.6 })),
  ...(Z.exits || []).filter(d => ZONES[d.to]?.name).map(d => ({ n: `“${ZONES[d.to].name}” çıkışı`, x: d.x, z: d.z })),
  ...(Z.shrine ? [{ n: 'Fener Taşı', x: Z.shrine.x, z: Z.shrine.z }] : []),
];
/** gömü yerlerini seç (yalnız davet eden hesaplar, ötekine yollar) */
async function sec(O) {
  const W = F.W,
    Z = W.Z,
    r = rng((O.sd + O.tur * 53) % 999983),
    Y = new YolBul(W),
    tara = async (x, z) => {
      Y.iste(x, z, 1);
      while (!Y.bitti && !O.bitti) {
        Y.adim(9, 1e6, 1e6);
        await new Promise(q => setTimeout(q, 0));
      }
    },
    cami = (Z.doors || []).filter(d => /cami/i.test(ZONES[d.to]?.name || ''));
  await tara(F.p.x, F.p.z);
  const o = W.T.off - 7,
    A = [];
  for (let i = 0; i < 1400 && A.length < 240; i++) {
    const x = Math.round((r() * 2 - 1) * o * 2) / 2,
      z = Math.round((r() * 2 - 1) * o * 2) / 2,
      c = Y.hucre(x, z);
    if (!Y.K[c] || Y.E[c] || Y.C[c] || Y.B[c] !== 1 || !W.free(x, z, 0.9) || W.T.slope(x, z) > 0.4) continue;
    if (cami.some(d => hyp(d.x - x, d.z - z) < 14) || F.npcs.some(n => hyp(n.x - x, n.z - z) < 2.6)) continue;
    A.push([x, z, Y.L[c]]);
  }
  const I = isaretler(Z).filter(q => Y.yakinH(q.x, q.z) >= 0),
    en = (L, f) => L.map(q => [f(q), q]).sort((a, b) => a[0] - b[0])[0]?.[1];
  let im = null,
    p1 = null;
  for (let i = 0; i < 40 && !p1; i++) {
    im = I[Math.floor(r() * I.length)];
    const d0 = hyp(im.x - F.p.x, im.z - F.p.z);
    if (I.length > 1 && i < 25 && (d0 < 12 || d0 > 75)) continue;
    const L = A.filter(q => {
      const d = hyp(q[0] - im.x, q[1] - im.z);
      return d > 7 && d < 18;
    });
    p1 = L[Math.floor(r() * L.length)];
  }
  p1 = p1 || A[0];
  if (!p1) return null;
  const p2 = en(A, q => Math.abs(hyp(q[0] - p1[0], q[1] - p1[1]) - 34) + r() * 14) || p1;
  await tara(p2[0], p2[1]);
  const p3 =
      en(
        A.filter(q => q !== p1 && q !== p2),
        q => Math.abs((Y.kalan(q[0], q[1]) ?? 999) - 46) + r() * 12,
      ) || p2,
    yol = (Y.yol(p3[0], p3[1]) || [[p3[0], p3[1]]]).reverse(),
    T = [];
  let g = 0;
  for (let i = 1; i < yol.length; i++) {
    g += hyp(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1]);
    if (g > 6.4 && T.length < 9) {
      g = 0;
      T.push([+yol[i][0].toFixed(1), +yol[i][1].toFixed(1)]);
    }
  }
  /* izin sonu sandığın yanı */ const s = T.length ? T[T.length - 1] : [p2[0], p2[1]];
  return { P: [p1.slice(0, 2), p2.slice(0, 2), hyp(s[0] - p3[0], s[1] - p3[1]) < 9 ? p3.slice(0, 2) : s], im: { n: im.n, x: im.x, z: im.z }, T: T.slice(0, 8) };
}
const nk = p => (Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) < 300 && Math.abs(p[1]) < 300 ? [p[0], p[1]] : null);
class Arama {
  constructor(O) {
    this.O = O;
    this.K = kume(O);
    this.ev = -1;
    this.bos = 0;
    this.iz = 0;
    this.ok = h('i', 'dfo', icon('yukari'));
    this.b = h('b', '', '');
    this.y = h('span', '', '');
    this.ed = h('div', 'dfe', h('i'), h('i'), h('i'));
    this.el = h('div', 'dfk', this.ok, h('div', '', this.b, this.y), this.ed);
    O.el.append(this.el);
    O.karsila('kaz', d => Array.isArray(d) && this.kaz(sayi(d[0], 0, 2, -1) | 0, sayi(d[1], -300, 300, 0), sayi(d[2], -300, 300, 0), O.es));
    O.karsila('iz', d => this.izGec(sayi(d, 0, 20, -1) | 0));
    O.karsila('acI', () => O.ben === 0 && this.bitir());
    O.karsila('ac', d => O.ben === 1 && this.bitir(Array.isArray(d) ? d : [0, 0]));
    this.isik = glowSprite('#ffe27a', 1.6);
    this.isik.visible = false;
    this.K.add(this.isik);
  }
  kur(d) {
    this.P = d.P;
    this.im = d.im;
    this.T = d.T;
    this.ev = 0;
  }
  es() {
    const q = this.O.A.gor?.p;
    return q ? hyp(q.x - F.p.x, q.z - F.p.z) : 99;
  }
  /** dünya yönü → ekrandaki ok */
  yon(dx, dz) {
    const f = Math.atan2(dx, dz) - F.cam.yaw;
    this.ok.style.transform = `rotate(${(Math.PI - f).toFixed(3)}rad)`;
  }
  yaz(b, y, ok = 1) {
    if (this.b.textContent !== b) this.b.textContent = b;
    if (this.y.textContent !== y) this.y.textContent = y;
    this.ok.style.opacity = ok ? 1 : 0.15;
  }
  kare(dt, t) {
    const O = this.O,
      ad = O.A.ad,
      p = F.p,
      be = O.ben;
    if (this.ev < 0) return;
    [...this.ed.children].forEach((e, i) => (e.className = this.ev > i ? 'ok' : this.ev === i ? 'su' : ''));
    const P = this.P[Math.min(2, this.ev)];
    if (this.ev === 0) {
      const im = this.im;
      if (((be + O.tur) & 1) === 0) {
        const d = hyp(im.x - p.x, im.z - p.z);
        if (d < 3.2) {
          this.yaz('Tam burası!', `Buradan ne yana? Onu ${ad} biliyor.`, 0);
        } else {
          this.yon(im.x - p.x, im.z - p.z);
          this.yaz(`Başlangıç: ${im.n}`, `${Math.round(d)} adım ötede. Öteki yarı onda: birlikte gidin.`);
        }
      } else {
        const d = hyp(P[0] - im.x, P[1] - im.z);
        this.yon(P[0] - im.x, P[1] - im.z);
        this.yaz(`Bu yana ${Math.round(d)} adım, sonra kaz`, `Ama nereden? Onu ${ad} biliyor, peşinden git.`);
      }
    } else if (this.ev === 1) {
      const x = ((be + O.tur) & 1) === 0,
        d = x ? P[0] - p.x : P[1] - p.z,
        a = Math.abs(d);
      if (a < 1.4) this.yaz('Senin iğnen durdu!', `Onunki de durunca gömünün üstündesiniz.`, 0);
      else {
        this.yon(x ? d : 0, x ? 0 : d);
        this.yaz(`Yarım pusula: ${Math.round(a)} adım`, `İğnen tek yönü bilir. Öteki yönü ${ad} görüyor.`);
      }
    } else if (this.ev === 2) this.izKare(dt, t, ad);
    /* sandık */ if (this.sn) {
      this.snk = damp(this.snk, 1, 5, dt);
      this.sn.scale.setScalar(Math.max(0.01, this.snk * 1.3));
      if (Math.random() < dt * 7)
        F.fx.emit({
          kind: 'star',
          p: V(this.sn.position.x, this.sn.position.y + 0.6, this.sn.position.z),
          r: 0.7,
          v: [0, 0.8, 0],
          c: ['#ffe27a', '#fff2c0'],
          s: [0.12, 0.3],
          life: 0.9,
        });
    }
    if (F.fr % 10 === 0 && !this.bit)
      O.ustYaz('', `${(t / 60) | 0}:${String(Math.max(0, t % 60) | 0).padStart(2, '0')}`, '', ['Yırtık harita', 'Yarım pusula', 'Işık izi', 'Sandık'][this.ev]);
    O.durum = this.kz > G.t ? [1] : [0];
    F.hero.anim.pose = this.kz > G.t ? 'topla' : null;
  }
  izKare(dt, t, ad) {
    const O = this.O,
      p = F.p,
      T = this.T[this.iz];
    if (!T) {
      this.ev = 3;
      this.isik.visible = false;
      const P = this.P[2],
        y = F.W.height(P[0], P[1]);
      this.sn = F.W.mesh(sandikG(outer(F.zone), 0, 0), P[0], y, P[1]);
      this.snk = 0;
      this.K.add(this.sn);
      toz(P[0], y + 0.3, P[1], '#c8a878', 14);
      sfx('hazine');
      this.yaz('İşte sandık!', 'Kapağı ağır. İkiniz de yanına gelip birlikte açın.', 0);
      return;
    }
    const bende = (this.iz + O.tur) % 2 === O.ben,
      y = F.W.height(T[0], T[1]),
      d = hyp(T[0] - p.x, T[1] - p.z);
    this.isik.visible = bende;
    this.isik.position.set(T[0], y + 0.9 + Math.sin(G.t * 3) * 0.12, T[1]);
    if (bende) {
      this.yon(T[0] - p.x, T[1] - p.z);
      this.yaz(`Işık sana göründü: ${Math.round(d)} adım`, `Dokun, sıradaki ona yansın. (${this.iz + 1}/${this.T.length})`);
      if (Math.random() < dt * 8) F.fx.emit({ kind: 'glow', p: V(T[0], y + 0.8, T[1]), r: 0.4, v: [0, 0.6, 0], c: '#ffe27a', s: [0.1, 0.25], life: 0.9 });
      if (d < 1.7) {
        if (this.es() > 14) {
          if (!(this.bk > G.t)) {
            this.bk = G.t + 5;
            toast(`${ad} geride kaldı, biraz bekle.`, icon('dost'), null);
          }
        } else {
          O.yolla('iz', this.iz);
          this.izGec(this.iz);
        }
      }
    } else this.yaz(`Işığı ${ad} görüyor`, `Peşinden git, sıradaki sana görünecek. (${this.iz + 1}/${this.T.length})`, 0);
  }
  izGec(k) {
    if (this.ev !== 2 || k !== this.iz) return;
    const T = this.T[k];
    kivilcim(T[0], F.W.height(T[0], T[1]) + 0.9, T[1], ['#ffe27a', '#ffffff'], 16);
    sfx('dol', { r: 1 + k * 0.06 });
    this.iz++;
  }
  /** kazma: yalnız ikiniz yan yanayken */
  eylem() {
    if (this.ev < 0 || this.bit) return null;
    const yan = this.es() < YAKIN;
    if (this.ev === 2) return null;
    if (this.ev === 3) {
      const P = this.P[2];
      if (hyp(P[0] - F.p.x, P[1] - F.p.z) > 2.6) return null;
      return yan
        ? { t: 'Aç', ic: 'sandik', et: () => this.ac() }
        : { t: 'Bekle', ic: 'dost', et: () => toast(`${this.O.A.ad} da gelsin, birlikte açacaksınız.`, icon('dost'), null) };
    }
    return yan
      ? { t: 'Kaz', ic: 'tas', et: () => this.kazBas() }
      : { t: 'Buluş', ic: 'dost', et: () => G.t > (this.bk || 0) && ((this.bk = G.t + 2), toast(`Kazmak için ${this.O.A.ad} yanında olmalı.`, icon('dost'), null)) };
  }
  kazBas() {
    if (this.kz > G.t) return;
    const x = +F.p.x.toFixed(2),
      z = +F.p.z.toFixed(2);
    this.O.yolla('kaz', [this.ev, x, z]);
    this.kaz(this.ev, x, z, this.O.ben);
  }
  async kaz(ev, x, z) {
    if (ev !== this.ev || this.bit || ev > 1) return;
    this.kz = G.t + 1.3;
    const y = F.W.height(x, z),
      P = this.P[ev],
      d = hyp(P[0] - x, P[1] - z),
      bul = d < KAZ;
    if (bul)
      this.ev = -2; // ikinci kazma sayılmasın
    else this.bos++;
    for (let i = 0; i < 3; i++) {
      sfx('tas', { g: 0.6 });
      toz(x, y + 0.2, z, '#b98a5a', 7);
      await wait(0.4);
      if (this.O.bitti) return;
    }
    if (!bul) {
      this.O.buyuk(d < 6 ? 'Çok yakın!' : d < 14 ? 'Ilık...' : 'Burada yok', 1, d < 6 ? 'kz' : 'kc');
      return;
    }
    kivilcim(P[0], y + 0.6, P[1], ['#ffe27a', '#ffffff'], 30, { sp: [1, 3] });
    sfxYa('gorev_adim', 'gorev');
    this.O.buyuk(ev ? 'Işık izi belirdi!' : 'Bir pusula çıktı!', 1.4, 'kz');
    this.ev = ev + 1;
  }
  ac() {
    if (this.O.ben) this.O.yolla('acI', 1);
    else this.bitir();
  }
  bitir(d) {
    if (this.bit || (!d && this.ev !== 3)) return;
    this.bit = 1;
    d = d || [+Math.max(1, this.O.t).toFixed(1), this.bos];
    if (!this.O.ben) this.O.yolla('ac', d);
    this.sure = sayi(d[0], 0, 9999, 0);
    this.bosS = sayi(d[1], 0, 999, 0) | 0;
    this.el.remove();
    const P = this.P[2],
      y = F.W.height(P[0], P[1]);
    sfxYa('gorev_bitti', 'gorev');
    kivilcim(P[0], y + 0.8, P[1], ['#ffe27a', '#ffd15c', '#ffffff'], 60, { sp: [2, 5] });
    F.hero.anim.pose = null;
    F.hero.anim.play('zafer');
    this.O.A.gor?.a.anim.play('zafer');
    this.O.buyuk('Gömü sizin!', 2, 'kz');
    this.bitR?.();
  }
}
etkinlik({
  id: 'define',
  n: 'Birlikte Define',
  ic: 'pusula',
  renk: '#b8772f',
  ozet: 'Haritanın yarısı sende, yarısı onda',
  uzun: 'İpuçlarını ikiniz ayrı ayrı görürsünüz. Konuşun, birbirinizi izleyin, yan yana gelince kazın. Boş çukur beş saniye yazar.',
  sure: '4 dk',
  yer: '',
  cagri: 'define aramaya',
  basYazi: 'Haydi!',
  yuru: 1,
  yoldas: 1,
  az: 1,
  rk: v => sn(v),
  secenek: () => [{ k: 'z', n: 'Yer', L: YERLER().map(z => [z, ZONES[z].name, !ortakBolge(z)]) }],
  temiz: a => (typeof a.z === 'string' && Object.prototype.hasOwnProperty.call(ZONES, a.z) && uygunB(a.z) ? { z: a.z } : { z: 'koy' }),
  oynanir: a => (!a || ortakBolge(a.z) ? '' : 'Bu diyarı ikiniz de görmüş olmalısınız.'),
  davet: a => `seni ${ZONES[a.z].name} yöresinde define aramaya çağırıyor.`,
  sozler: () => [33, 34, 35, 36, 37],
  async hazir(O) {
    const Z = ZONES[O.a.z],
      s = Z.spawn || { x: 0, z: 0, ry: 0 };
    let ver;
    const gel = new Promise(r => (ver = r));
    if (O.ben)
      O.karsila('ip', d => {
        const P = Array.isArray(d?.P) ? d.P.slice(0, 3).map(nk) : [],
          T = Array.isArray(d?.T) ? d.T.slice(0, 9).map(nk).filter(Boolean) : [];
        if (P.length === 3 && P.every(Boolean) && d.im && Number.isFinite(d.im.x) && Number.isFinite(d.im.z))
          ver({ P, T, im: { n: String(d.im.n || 'Fener Taşı').slice(0, 60), x: d.im.x, z: d.im.z } });
      });
    await O.git(
      O.a.z,
      { x: s.x + (O.ben ? 0.8 : -0.8) * Math.cos(s.ry || 0), z: s.z - (O.ben ? 0.8 : -0.8) * Math.sin(s.ry || 0), ry: s.ry || 0 },
      { yeni: 1, yoldas: 1 },
    );
    O.s = new Arama(O);
    O.sil(() => {
      O.s = null;
      if (F.hero) F.hero.anim.pose = null;
    });
    let d;
    if (O.ben) d = await Promise.race([gel, new Promise(r => setTimeout(r, 25000))]);
    else {
      d = await sec(O);
      if (d) O.yolla('ip', d);
    }
    if (O.bitti) return;
    if (!d) return O.kes('sure');
    O.s.kur(d);
    O.ustKur({ tek: 1 });
    O.eylem = () => O.s?.eylem();
    F.muzik?.(1);
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => ((s.bitR = r), O.sil(r)));
    if (O.bitti || !s.bit) return null;
    await wait(2);
    const p = s.sure + s.bosS * 5,
      y = p < 170 ? 3 : p < 270 ? 2 : 1,
      r = rng(O.sd % 99991);
    return {
      oz: [s.bosS, Math.round(p)],
      deger: +p.toFixed(1),
      skor: sn(p),
      yildiz: y,
      L: [
        ['Süre', sn(s.sure), null],
        ['Boş çukur', s.bosS, null],
      ],
      ek: [ODUL[Math.floor(r() * ODUL.length)], ...(y > 2 ? [['kabuk', 3]] : [])],
      pay: 90 + y * 25,
      dost: 14 + y * 2,
    };
  },
});
