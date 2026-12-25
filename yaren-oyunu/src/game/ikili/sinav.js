// İkiz Sınavlar: iki yolcu, iki ayrı yol, tek çözüm. Her nesnenin durumunu yalnız onu kullanan yarı değiştirir; sıra ve kilitleri çağıran taraf tutar
import * as THREE from 'three';
import { G, damp, dampA, wait } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { h, itIcon } from '../../ui/dom.js';
import { ITEMS } from '../../data/items.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import { SK, sandikG, sandikK } from '../../world/sandik.js';
import { SINAV, TEMA, HUCRE as C, MOTIF, MOTIF_SOZ } from '../../data/sinav.js';
import { V, cl, dk, etkinlik, hyp, sayi, yerles } from './cekirdek.js';
import { Geo, glowSprite, isikli, kivilcim, kume, parca, yerHalka } from './arac.js';
import { MOTIF_RENK, ZEMIN, duvar, harf, hi, hj, hx, hz, levhaAg, motifDoku } from './sinavyer.js';
const RENK = ['#ff8a5c', '#3fd0c0', '#ffd04a', '#c98cff', '#7fd45a', '#ff7fb0', '#6fb0ff', '#ffffff'],
  YON = { D: [1, 0], B: [-1, 0], K: [0, -1], G: [0, 1] };
const kar = (r, L) => {
  const q = [...L];
  for (let i = q.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [q[i], q[j]] = [q[j], q[i]];
  }
  return q;
};
/** tohumdan bölümün gizli yanıtları (iki tarafta aynı) */
export function kurgu(b, sd) {
  const r = rng(sd % 1e6),
    q = { cark: {}, mozaik: {}, kol: {}, cam: {} };
  const L = {};
  b.M.forEach((s, j) => [...s].forEach((c, i) => b.N[c] && (L[c] = L[c] || []).push([i, j])));
  q.L = L;
  for (const c in b.N) {
    const d = b.N[c];
    if (d.t === 'cark') {
      const k = (q.cark[d.g] = q.cark[d.g] || { L: [], sec: kar(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 6), yan: [], ilk: [] });
      k.L.push(c);
      k.yan.push(Math.floor(r() * 6));
      k.ilk.push((k.yan.at(-1) + 1 + Math.floor(r() * 5)) % 6);
    } else if (d.t === 'mozaik') {
      const m = kar(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
      q.mozaik[d.g] = { c, m, sira: kar(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, d.kac) };
    } else if (d.t === 'kol') {
      const k = (q.kol[d.g] = q.kol[d.g] || { L: [], m: kar(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]) });
      k.L.push(c);
    } else if (d.t === 'cam') {
      /* aşağıdan yukarı kıvrılan yol */
      const H = L[c],
        i0 = Math.min(...H.map(x => x[0])),
        i1 = Math.max(...H.map(x => x[0])),
        j0 = Math.min(...H.map(x => x[1])),
        j1 = Math.max(...H.map(x => x[1])),
        yol = new Set();
      let i = i0 + Math.floor(r() * (i1 - i0 + 1));
      for (let j = j1; j >= j0; j--) {
        yol.add(i + ',' + j);
        if (j === j0) break;
        const yn = r() < 0.5 ? -1 : 1,
          kac = 1 + Math.floor(r() * 2);
        for (let n = 0; n < kac; n++) {
          const s = i + yn;
          if (s < i0 || s > i1) break;
          i = s;
          yol.add(i + ',' + j);
        }
      }
      q.cam[d.g] = { c, i0, i1, j0, j1, yol };
    }
  }
  for (const g in q.kol) q.kol[g].sira = kar(r, q.kol[g].L);
  return q;
}
/** ışığın yolu: doğru parçaları ve değdiği gözler. ay(i,j) → 0 '/', 1 '\\' ya da null; kap(i,j) → kapalı mı */
export function isinYolu(b, L, ay, kap) {
  const P = [],
    G2 = new Set();
  for (const c in b.N) {
    if (b.N[c].t !== 'kaynak') continue;
    let [i, j] = L[c][0],
      [dx, dy] = YON[b.N[c].yon],
      bi = i,
      bj = j;
    for (let n = 0; n < 90; n++) {
      i += dx;
      j += dy;
      const h2 = harf(b, i, j),
        t = b.N[h2]?.t;
      if (i < 0 || j < 0 || i > 18 || j >= b.M.length) break;
      if (t === 'goz') G2.add(h2);
      if (duvar(b, i, j) || kap(i, j)) break;
      const a = ay(i, j);
      if (a != null) {
        P.push([bi, bj, i, j]);
        bi = i;
        bj = j;
        [dx, dy] = a ? [dy, dx] : [-dy, -dx];
      }
    }
    P.push([bi, bj, i, j]);
  }
  return { P, G: G2 };
}
class Sinav {
  constructor(O, no) {
    this.O = O;
    this.no = no;
    const b = (this.b = SINAV[no]);
    this.Q = kurgu(b, O.sd + O.tur * 7);
    this.D = {};
    this.ben = O.ben;
    this.K = kume(O);
    this.ob = [];
    this.elde = [null, null];
    this.renk = {};
    this.cevap = 0;
    this.dus = 0;
    this.yanlis = 0;
    this.gor = 99;
    this.kur();
    O.karsila('d', m => this.gelen(m));
    O.karsila('iste', c => O.ben === 0 && typeof c === 'string' && this.Q.L[c] && b.N[c]?.t === 'kol' && this.cek(c));
    O.karsila('ses', k => this.olay(k));
    O.karsila('son', t => O.ben === 1 && this.bitti(sayi(t, 0, 7200, 1)));
  }
  yari = i => (i < 9 ? 0 : 1);
  koy(id, v, sus) {
    this.D[id] = v;
    if (!sus) this.O.yolla('d', [id, v]);
    this.degis();
  }
  gelen(m) {
    if (!Array.isArray(m) || typeof m[0] !== 'string' || !(m[0] in this.D)) return;
    let [id, v] = m;
    if (Array.isArray(v)) {
      if (v.length > 3 || !v.every(Number.isFinite)) return;
    } else if (!Number.isFinite(v)) return;
    if (Array.isArray(this.D[id]) !== Array.isArray(v)) return;
    /* alevi ikimiz birden aldıysak çağıranınki geçerli */ if (id === 'alev' && v === this.O.es && this.D.alev === this.ben) {
      if (this.ben === 0) return void this.O.yolla('d', ['alev', 0]);
    }
    const once = this.D[id];
    this.D[id] = v;
    if (id === 'alev' && v === this.ben && once !== v) {
      sfxYa('alev', 'dol');
      this.O.buyuk('Alev sende!', 1, 'kz');
    }
    if (id[0] === 'e' && v[0] === 1 && v[1] === this.ben) sfx('at');
    this.degis();
  }
  // ---------- kuruluş ----------
  kur() {
    const { b, Q, K, D } = this,
      T = TEMA[b.tema];
    /* renkler: kapıyı açan her şeyin kendi rengi */ let n = 0;
    for (const c in b.N) if (b.N[c].ac) for (const k of b.N[c].ac.split('&')) this.renk[k] ??= RENK[n++ % RENK.length];
    for (const c in b.N) if (b.N[c].t === 'ruzgar') this.renk[b.N[c].dur] ??= RENK[n++ % RENK.length];
    const koy = (m, i, j, y = 0) => {
      m.position.set(hx(i), ZEMIN + y, hz(b, j));
      K.add(m);
      return m;
    };
    const engel = (i, j, r = 0.42) => F.W.cols.push({ x: hx(i), z: hz(b, j), r });
    for (const c in b.N) {
      const d = b.N[c],
        L = Q.L[c],
        [i, j] = L[0],
        o = { c, d, i, j, t: d.t, x: hx(i), z: hz(b, j), y: this.yari(i) };
      if (d.t === 'bas') {
        D[c] = 0;
        const g = new Geo();
        g.cyl(0, 0, 0, 0.74, 0.78, 0.05, 16, T.c);
        koy(parca(g, 0), i, j);
        const q = new Geo();
        q.cyl(0, 0, 0, 0.6, 0.56, 0.16, 16, this.renk[c] || '#ffffff', { em: 0.25 });
        q.cyl(0, 0.16, 0, 0.26, 0.24, 0.03, 12, '#ffffff', { em: 0.5 });
        o.m = koy(parca(q, 0), i, j);
      } else if (d.t === 'kapi') {
        D['k' + c] = 0;
        o.ac = d.ac.split('&');
        const g = new Geo();
        for (const s of [-1, 1]) g.cyl(s * 0.74, 0, 0, 0.17, 0.14, 1.95, 8, T.c);
        g.box(0, 1.95, 0, 1.9, 0.2, 0.36, T.g[0]);
        const q = new Geo();
        for (let k = -2; k <= 2; k++) q.cyl(k * 0.27, 0, 0, 0.07, 0.07, 1.6, 6, '#8a5a3a');
        for (const y of [0.35, 1.2]) q.box(0, y, 0, 1.34, 0.12, 0.13, '#a06c3e');
        o.gv = koy(parca(g), i, j);
        o.m = koy(parca(q), i, j);
        if (d.ic) o.gv.rotation.y = o.m.rotation.y = Math.PI / 2;
        o.gem = o.ac.map((k, n) => {
          const r = this.renk[k],
            m = glowSprite(r, 0.5);
          koy(m, i, j, 2.32);
          m.position.x += (n - (o.ac.length - 1) / 2) * 0.5;
          const t = new Geo();
          t.blob(0, 0, 0, 0.13, r, { em: 0.5, seg: 8 });
          const u = koy(parca(t, 0), i, j, 2.3);
          u.position.x = m.position.x;
          return m;
        });
        o.kut = { x: o.x, z: o.z, w: d.ic ? 0.2 : 0.8, d: d.ic ? 0.8 : 0.2, c: 1, s: 0 };
        F.W.boxes.push(o.kut);
        o.kapali = 1;
      } else if (d.t === 'tas' || d.t === 'ayna_e') {
        D['e' + c] = [0, i, j];
        const g = new Geo();
        if (d.t === 'tas') {
          g.blob(0, 0.3, 0, [0.42, 0.34, 0.38], '#8f8a9c', { seg: 10, am: 0.12, seed: 3 });
          g.blob(0.05, 0.5, 0.1, [0.2, 0.12, 0.2], '#7fae4f', { seg: 8, am: 0.2 });
        } else {
          g.box(0, 0.05, 0, 0.8, 0.8, 0.08, '#d99a3a');
          g.box(0, 0.12, 0.05, 0.64, 0.64, 0.02, '#dff4ff', { em: 0.5 });
        }
        o.m = koy(parca(g), i, j);
      } else if (d.t === 'uzat') {
        const g = new Geo(),
          s = i < 9 ? 1 : -1;
        g.cyl(0, 0, 0, 0.42, 0.34, 0.7, 8, T.c);
        g.cyl(0, 0.7, 0, 0.5, 0.5, 0.1, 10, T.g[0]);
        for (let k = 0; k < 3; k++) g.box(s * (0.75 + k * 0.32), 0.72, 0, 0.18, 0.06, 0.5 - k * 0.12, T.k, { em: 0.4 });
        koy(parca(g), i, j);
        engel(i, j);
      } else if (d.t === 'cark') {
        const q = Q.cark[d.g],
          k = q.L.indexOf(c);
        D[c] = q.ilk[k];
        D[d.g] = 0;
        const g = new Geo();
        g.cyl(0, 0, 0, 0.44, 0.36, 0.62, 8, T.c);
        g.box(0, 0.62, 0, 1.1, 1.1, 0.16, this.renk[d.g]);
        koy(parca(g), i, j);
        o.dok = q.sec.map(m => motifDoku([m]));
        o.m = koy(levhaAg(0.94, 0.94, o.dok[D[c]]), i, j, 1.17);
        o.m.position.z += 0.09;
        engel(i, j, 0.5);
      } else if (d.t === 'kol') {
        const q = Q.kol[d.g],
          m = q.m[q.L.indexOf(c)];
        D[d.g] = 0;
        const g = new Geo();
        g.cyl(0, 0, 0, 0.4, 0.34, 0.5, 8, T.c);
        g.box(0, 0.9, -0.12, 0.86, 0.86, 0.1, '#a06c3e');
        koy(parca(g), i, j);
        const l = koy(levhaAg(0.74, 0.74, motifDoku([m])), i, j, 1.33);
        l.position.z -= 0.06;
        const s = new Geo();
        s.rod([0, 0, 0], [0, 0.62, 0], 0.05, 0.05, 6, '#5a4a4a');
        s.blob(0, 0.68, 0, 0.13, '#e2574c', { em: 0.2, seg: 8 });
        o.m = koy(parca(s), i, j, 0.45);
        o.m.position.z += 0.2;
        engel(i, j);
      } else if (d.t === 'levha') {
        o.g = d.g;
        const L2 = this.levha(o),
          w = 0.78 * L2.length,
          g = new Geo();
        g.box(0, 0, 0, w + 0.3, 2.05, 0.24, T.c);
        g.box(0, 2.05, 0, w + 0.5, 0.18, 0.4, this.renk[d.g]);
        koy(parca(g), i, j, 0.2);
        o.m = koy(levhaAg(w, 0.78, motifDoku(L2, { z: o.y === this.ben ? '#fff4dc' : '#d8ccb4' })), i, j, 1.55);
        o.m.position.z += 0.14;
      } else if (d.t === 'mozaik') {
        D[d.g] = 0;
        o.hu = L.map(([a, z], k) => {
          const m = levhaAg(1.3, 1.3, motifDoku([Q.mozaik[d.g].m[k]], { k: this.renk[d.g] }));
          m.rotation.x = -Math.PI / 2;
          koy(m, a, z, 0.025);
          return m;
        });
      } else if (d.t === 'kaynak' || d.t === 'goz') {
        const g = new Geo(),
          [dx, dy] = d.t === 'kaynak' ? YON[d.yon] : [0, 1];
        g.cyl(0, 0, 0, 0.5, 0.42, 0.95, 8, T.c);
        g.blob(0, 1.25, 0, 0.42, d.t === 'goz' ? '#3a4468' : '#ffe9a0', { em: d.t === 'goz' ? 0.1 : 0.9, seg: 12 });
        g.lathe(
          [
            [0.5, 0],
            [0.42, 0.12],
            [0.3, 0.05],
          ],
          12,
          '#d99a3a',
          { x: 0, y: 0.92 },
        );
        koy(parca(g), i, j);
        o.par = koy(glowSprite(d.t === 'goz' ? this.renk[c] || '#ffffff' : '#ffe08a', 1.7), i, j, 1.25);
        o.par.position.x += dx * 0.3;
        o.par.position.z += dy * 0.3;
      } else if (d.t === 'ayna' || d.t === 'kaide') {
        D[c] = d.t === 'kaide' ? -1 : d.d;
        const g = new Geo();
        g.cyl(0, 0, 0, 0.44, 0.34, 0.78, 8, T.c);
        g.cyl(0, 0.78, 0, 0.42, 0.42, 0.08, 12, '#d99a3a');
        koy(parca(g), i, j);
        const q = new Geo();
        q.box(0, 0, 0, 1.06, 0.92, 0.1, '#d99a3a');
        for (const s of [-1, 1]) q.box(0, 0.08, s * 0.055, 0.88, 0.76, 0.02, '#dff4ff', { em: 0.45 });
        o.m = koy(parca(q), i, j, 0.84);
        o.don = d.d ? -Math.PI / 4 : Math.PI / 4;
        engel(i, j);
      } else if (d.t === 'cam') {
        const q = Q.cam[d.g];
        o.hu = [];
        if (o.y !== this.ben) {
          /* karşı kıyının yolu: yalnız gören tarafta */ const ma = isikli(T.k, 0.75, 0);
          for (const k of q.yol) {
            const [a, z] = k.split(',').map(Number),
              m = new THREE.Mesh(new THREE.PlaneGeometry(C * 0.72, C * 0.72).rotateX(-Math.PI / 2), ma);
            koy(m, a, z, 0.03);
          }
          this.harita(o, q);
        } else {
          o.basili = new Set();
          o.ma = isikli('#ffffff', 0.5, 0);
        }
      } else if (d.t === 'ocak' || d.t === 'mangal') {
        const g = new Geo();
        g.cyl(0, 0, 0, 0.3, 0.2, 0.55, 8, T.c);
        g.lathe(
          [
            [0.2, 0.5],
            [0.52, 0.86],
            [0.5, 0.92],
            [0.4, 0.8],
            [0.001, 0.74],
          ],
          12,
          d.t === 'ocak' ? '#d99a3a' : this.renk[c] || '#8a7a8c',
          {},
        );
        koy(parca(g), i, j);
        if (d.t === 'mangal') D[c] = 0;
        o.alev = this.alevYap();
        koy(o.alev, i, j, 0.82);
        engel(i, j, 0.45);
      } else if (d.t === 'ruzgar') o.L = L;
      this.ob.push(o);
    }
    if (this.ob.some(o => o.t === 'ocak')) {
      D.alev = -1;
      this.elAlev = this.alevYap();
      const g = new Geo();
      g.lathe(
        [
          [0.1, -0.16],
          [0.2, -0.02],
          [0.17, 0],
          [0.001, -0.06],
        ],
        10,
        '#d99a3a',
      );
      this.elAlev.add(parca(g));
      K.add(this.elAlev);
      this.sonMangal = null;
    }
    /* ortak sandık ve eş taşlar */ D.x = D.y = 0;
    this.son = ['x', 'y'].map((c, n) => {
      const j = b.M.findIndex(r => r.includes(c)),
        i = b.M[j].indexOf(c),
        g = new Geo();
      g.cyl(0, 0, 0, 0.72, 0.68, 0.12, 18, n ? '#e2574c' : '#1d8b8c', { em: 0.3 });
      const m = koy(parca(g, 0), i, j);
      const u = koy(yerHalka(0.78, 0.95, '#ffe9a0', 0.6), i, j, 0.05);
      return { x: hx(i), z: hz(b, j), i, j, m, u };
    });
    const js = b.M.findIndex(r => r.includes('S'));
    this.sandik = new THREE.Group();
    this.sandik.add(parca(sandikG('koy')), (this.kapak = new THREE.Group()));
    this.kapak.position.set(0, SK.H + 0.012, -SK.D / 2 - 0.012);
    this.kapak.add(parca(sandikK('koy')));
    koy(this.sandik, 9, js);
    this.sandik.scale.setScalar(1.25);
    engel(9, js, 0.8);
    /* ışın çizgileri */ if (this.ob.some(o => o.t === 'kaynak')) {
      this.igeo = new THREE.BoxGeometry(1, 1, 1);
      this.ima = [isikli('#fff6d0', 0.95), isikli('#ffd76f', 0.35)];
      this.ici = [];
    }
    this.sec = yerHalka(0.62, 0.76, '#ffffff', 0.8, 0);
    K.add(this.sec);
    this.degis();
  }
  alevYap() {
    const g = new THREE.Group(),
      q = new Geo();
    q.lathe(
      [
        [0.02, 0, '#ff9a3a'],
        [0.2, 0.16, '#ffb84a'],
        [0.13, 0.36, '#ffe07a'],
        [0.001, 0.62, '#fff6c8'],
      ],
      9,
      '#ffc04a',
      { em: 1 },
    );
    const m = parca(q, 0),
      s = glowSprite('#ffb45a', 2.2);
    s.position.y = 0.25;
    g.add(m, s);
    g.ic = m;
    return g;
  }
  /** levhada gördüklerim: karşı yarının yanıtı */
  levha(o) {
    const { Q, ben } = this,
      g = o.g,
      gor = o.y === ben;
    if (Q.cark[g]) return Q.cark[g].yan.map(k => (gor ? Q.cark[g].sec[k] : -1));
    if (Q.mozaik[g]) return Q.mozaik[g].sira.map(k => (gor ? Q.mozaik[g].m[k] : -1));
    const q = Q.kol[g];
    return q.sira.map((c, i) => (gor && i % 2 === o.d.yari ? q.m[q.L.indexOf(c)] : -1));
  }
  /** görünmez köprünün küçük haritası (yalnız görende) */
  harita(o, q) {
    const e = h('div', 'snh', h('small', '', `${this.O.A.ad} buradan geçecek`));
    const g = h('div', 'snhg');
    g.style.gridTemplateColumns = `repeat(${q.i1 - q.i0 + 1},1fr)`;
    o.hc = new Map();
    for (let j = q.j0; j <= q.j1; j++)
      for (let i = q.i0; i <= q.i1; i++) {
        const c = h('i', q.yol.has(i + ',' + j) ? 'v' : '');
        o.hc.set(i + ',' + j, c);
        g.append(c);
      }
    e.append(g);
    e.style.display = 'none';
    this.O.el.append(e);
    o.he = e;
    o.hq = q;
  }
  // ---------- durum ----------
  /** bir koşulun sağlanıp sağlanmadığı */
  deg(k) {
    const { D, Q, b } = this;
    if (Q.cark[k] || Q.kol[k] || Q.mozaik[k]) return Q.cark[k] ? Q.cark[k].L.every((c, i) => D[c] === Q.cark[k].yan[i]) : D[k] >= (Q.kol[k] || Q.mozaik[k]).sira.length;
    const d = b.N[k];
    if (d?.t === 'goz') return !!this.isin?.G.has(k);
    if (d?.t === 'mangal') return !!D[k] && (!d.sure || this.O.t - D[k] < d.sure);
    if (d?.t === 'bas') {
      if (D[k]) return true;
      const [i, j] = Q.L[k][0];
      for (const o of this.ob) if (o.t === 'tas' && D['e' + o.c][0] === 0 && D['e' + o.c][1] === i && D['e' + o.c][2] === j) return true;
      return false;
    }
    return !!D[k];
  }
  acik(o) {
    return !!this.D['k' + o.c] || (!o.d.kal && o.ac.every(k => this.deg(k)));
  }
  aynaYon = (i, j) => {
    const c = harf(this.b, i, j),
      t = this.b.N[c]?.t;
    return (t === 'ayna' || t === 'kaide') && this.D[c] >= 0 ? this.D[c] : null;
  };
  /** bir şey değişince: ışığı yeniden çiz, eldekini bul */
  degis() {
    const { D, b } = this;
    if (!this.son) return;
    this.elde[0] = this.elde[1] = null;
    for (const o of this.ob) if ((o.t === 'tas' || o.t === 'ayna_e') && D['e' + o.c][0] === 1) this.elde[D['e' + o.c][1]] = o.c;
    if (D.alev >= 0) this.elde[D.alev] = 'alev';
    if (!this.igeo) return;
    this.isin = isinYolu(b, this.Q.L, this.aynaYon, (i, j) => {
      const o = b.N[harf(b, i, j)]?.t === 'kapi' && this.ob.find(q => q.c === harf(b, i, j));
      return !!o && !this.acik(o);
    });
    for (const m of this.ici) m.visible = false;
    this.isin.P.forEach(([a, z, c, d], n) => {
      for (let k = 0; k < 2; k++) {
        let m = this.ici[n * 2 + k];
        if (!m) {
          m = this.ici[n * 2 + k] = new THREE.Mesh(this.igeo, this.ima[k]);
          m.renderOrder = 5;
          this.K.add(m);
        }
        m.visible = true;
        const e = k ? 0.24 : 0.07;
        m.position.set((hx(a) + hx(c)) / 2, ZEMIN + 1.25, (hz(b, z) + hz(b, d)) / 2);
        m.scale.set(Math.abs(a - c) * C || e, e, Math.abs(z - d) * C || e);
      }
    });
  }
  olay(k) {
    if (k === 'yanlis') {
      this.yanlis++;
      sfx('hayir');
      this.O.buyuk('Baştan!', 0.9, 'kc');
      for (const o of this.ob) if (o.t === 'kol') o.cek = 0;
    } else if (k === 'dogru') sfxYa('nota' + (this.D.k || 0 % 4), 'dol');
    else if (k === 'dustu') sfx('s_su');
  }
  ses(k) {
    this.O.yolla('ses', k);
    this.olay(k);
  }
  /** sıralı kol: yalnız çağıran tarafta karar verilir */
  cek(c) {
    const g = this.b.N[c].g,
      q = this.Q.kol[g],
      n = this.D[g];
    if (n >= q.sira.length) return;
    if (q.sira[n] === c) {
      this.koy(g, n + 1);
      this.ses(n + 1 >= q.sira.length ? 'tamam' : 'dogru');
    } else {
      this.koy(g, 0);
      this.ses('yanlis');
    }
  }
  // ---------- eylemler ----------
  /** önümdeki nesneyle yapılabilecek iş */
  bul() {
    const p = F.p,
      { D, b, ben, O } = this,
      el = this.elde[ben];
    let en = null,
      eu = 9;
    const aday = (o, x, z, e, r = 0) => {
      const m = hyp(x - p.x, z - p.z);
      if (!e || m - r > 2.05) return;
      const d = m - r - (m > 0.3 ? 0.45 * (((x - p.x) * Math.sin(F.ry) + (z - p.z) * Math.cos(F.ry)) / m) : 0);
      if (d < eu) {
        eu = d;
        en = e;
        this.hx = x;
        this.hz = z;
      }
    };
    for (const o of this.ob) {
      if (o.t !== 'mozaik' && o.y !== ben && o.t !== 'tas' && o.t !== 'ayna_e') continue;
      if (o.t === 'cark' && !el)
        aday(
          o,
          o.x,
          o.z,
          this.is(o, 'Çevir', 'degis', () => (this.koy(o.c, (D[o.c] + 1) % 6), sfx('tik'), this.deg(o.d.g) && this.ses('tamam'))),
        );
      else if (o.t === 'kol' && !el)
        aday(
          o,
          o.x,
          o.z,
          this.is(o, 'Çek', 'el', () => (sfxYa('cark', 'tik'), (o.cekT = G.t), O.ben === 0 ? this.cek(o.c) : O.yolla('iste', o.c))),
        );
      else if (o.t === 'ayna' || (o.t === 'kaide' && D[o.c] >= 0))
        !el &&
          aday(
            o,
            o.x,
            o.z,
            this.is(o, 'Döndür', 'degis', () => (this.koy(o.c, D[o.c] ? 0 : 1), sfxYa('cark', 'tik'))),
          );
      else if (o.t === 'kaide' && el && b.N[el]?.t === 'ayna_e')
        aday(
          o,
          o.x,
          o.z,
          this.is(o, 'Yerleştir', 'ok', () => {
            this.koy('e' + el, [2, o.i, o.j]);
            this.koy(o.c, o.d.d);
            sfx('kalkan');
          }),
          0.4,
        );
      else if (o.t === 'uzat' && el) {
        aday(
          o,
          o.x,
          o.z,
          this.is(o, 'Uzat', 'ileri', () => {
            const q = this.ob.find(u => u.c === o.d.es),
              e = O.A.gor?.a.position;
            if (this.elde[O.es]) return O.buyuk(`${O.A.ad} elini boşaltmalı`, 1.3, 'kc');
            if (!e || hyp(e.x - q.x, e.z - q.z) > 3.2) return O.buyuk(`${O.A.ad} karşı taşa gelmeli`, 1.3, 'kc');
            sfx('at');
            this.uc = { t: 0, x: o.x, z: o.z, x1: q.x, z1: q.z, c: el };
            if (el === 'alev') this.koy('alev', O.es);
            else this.koy('e' + el, [1, O.es, 0]);
          }),
          0.5,
        );
      } else if ((o.t === 'mangal' || o.t === 'ocak') && el === 'alev') {
        if (o.t === 'mangal' && !this.deg(o.c))
          aday(
            o,
            o.x,
            o.z,
            this.is(o, 'Yak', 'koz', () => {
              this.koy(o.c, Math.max(0.01, +O.t.toFixed(2)));
              sfxYa('alev', 'dol');
              kivilcim(o.x, ZEMIN + 1.2, o.z, ['#ffb84a', '#ffe07a'], 18);
            }),
            0.4,
          );
      } else if ((o.t === 'mangal' || o.t === 'ocak') && !el && D.alev === -1 && (o.t === 'ocak' || this.deg(o.c)))
        aday(
          o,
          o.x,
          o.z,
          this.is(o, 'Alevi al', 'koz', () => (this.koy('alev', ben), sfxYa('alev', 'dol'))),
        );
      else if ((o.t === 'tas' || o.t === 'ayna_e') && !el && D['e' + o.c][0] === 0 && this.yari(D['e' + o.c][1]) === ben) {
        const e = D['e' + o.c];
        aday(
          o,
          hx(e[1]),
          hz(b, e[2]),
          this.is(o, 'Al', 'el', () => (this.koy('e' + o.c, [1, ben, 0]), sfx('at'))),
        );
      } else if (o.t === 'mozaik' && o.y === ben && !el && !this.deg(o.d.g)) {
        const k = this.Q.L[o.c].findIndex(([i, j]) => hyp(hx(i) - p.x, hz(b, j) - p.z) < 0.85);
        if (k >= 0)
          aday(
            o,
            p.x,
            p.z,
            this.is(o, 'Seç', 'ok', () => {
              const q = this.Q.mozaik[o.d.g],
                k2 = this.Q.L[o.c].findIndex(([i, j]) => hyp(hx(i) - F.p.x, hz(b, j) - F.p.z) < 0.95),
                n = D[o.d.g];
              if (k2 < 0) return;
              if (q.sira[n] === k2) {
                this.koy(o.d.g, n + 1);
                this.ses(n + 1 >= q.sira.length ? 'tamam' : 'dogru');
              } else {
                this.koy(o.d.g, 0);
                this.ses('yanlis');
              }
            }),
          );
      }
    }
    this.hv = !!en;
    if (!en && el && el !== 'alev') {
      const i = hi(p.x),
        j = hj(b, p.z),
        t = b.N[harf(b, i, j)]?.t;
      if (!t || t === 'bas')
        en = this.is({ c: 'birak' }, 'Bırak', 'geri', () => {
          this.koy('e' + el, [0, hi(F.p.x), hj(b, F.p.z)]);
          sfx('dus');
        });
    }
    return en;
  }
  /** düğme nesnesi: her nesne için bir kez kurulur, içeriği yenilenir */
  is(o, t, ic, et) {
    const e = (o.dg = o.dg || {});
    e.t = t;
    e.ic = ic;
    e.et = et;
    return e;
  }
  dustum(o) {
    const q = o.q || (o.q = this.Q.cam[o.d.g]),
      i = cl(hi(F.p.x), q.i0, q.i1);
    this.dus++;
    this.ses('dustu');
    F.fx?.emit({ kind: 'glow', n: 26, p: { x: F.p.x, y: 0.3, z: F.p.z }, r: 0.5, sp: [1, 3], v: [0, 3, 0], g: 7, c: ['#bfe8ff', '#ffffff'], s: [0.1, 0.24], life: 0.7 });
    this.O.buyuk('Cup!', 0.8, 'kc');
    yerles(hx(i), hz(this.b, q.j1 + 1), Math.PI);
    F.hero.anim.play('hurt');
  }
  // ---------- kare ----------
  kare(dt, t) {
    const { b, D, O, ben } = this,
      p = F.p,
      e = O.A.gor?.a.position,
      fr = F.fr % 4 === 0;
    const mi = hi(p.x),
      mj = hj(b, p.z);
    for (const o of this.ob) {
      if (o.t === 'bas') {
        const v = o.y === ben && hyp(o.x - p.x, o.z - p.z) < 0.85 ? 1 : 0;
        if (o.y === ben && v !== D[o.c]) {
          this.koy(o.c, v);
          sfx(v ? 'kalkan' : 'tik');
        }
        const a = this.deg(o.c);
        o.m.position.y = damp(o.m.position.y, ZEMIN + (a ? -0.09 : 0), 12, dt);
      } else if (o.t === 'kapi') {
        const a = this.acik(o);
        if (O.ben === 0 && o.d.kal && !D['k' + o.c] && t > 0 && o.ac.every(k => this.deg(k))) {
          this.koy('k' + o.c, 1);
          this.ses('tamam');
        }
        /* geçen, kapıyı arkasında açık bırakır */ if (
          !o.d.kal &&
          !o.d.ic &&
          o.y === ben &&
          !D['k' + o.c] &&
          a &&
          p.z < o.z - 0.7 &&
          p.z > o.z - 2.5 &&
          Math.abs(p.x - o.x) < 2.5
        )
          this.koy('k' + o.c, 1);
        const icte = Math.abs(p.x - o.x) < 1.1 && Math.abs(p.z - o.z) < 0.6;
        if (a && o.kapali) {
          o.kapali = 0;
          const i = F.W.boxes.indexOf(o.kut);
          if (i >= 0) F.W.boxes.splice(i, 1);
          sfxYa('kapi', 'isik');
          this.igeo && this.degis();
        } else if (!a && !o.kapali && !icte) {
          o.kapali = 1;
          F.W.boxes.push(o.kut);
          this.igeo && this.degis();
        }
        o.m.position.y = damp(o.m.position.y, o.kapali ? ZEMIN : ZEMIN - 1.75, 7, dt);
        o.gem.forEach((g, n) => (g.material.opacity = damp(g.material.opacity, D['k' + o.c] || this.deg(o.ac[n]) ? 1 : 0.12, 8, dt)));
      } else if (o.t === 'tas' || o.t === 'ayna_e') {
        const q = D['e' + o.c],
          el = q[0] === 1;
        o.m.visible = q[0] !== 2;
        if (el) this.elKoy(o.m, q[1], e, 0.95);
        else o.m.position.lerp(V2.set(hx(q[1]), ZEMIN + (b.N[harf(b, q[1], q[2])]?.t === 'bas' ? 0.08 : 0), hz(b, q[2])), Math.min(1, dt * 14));
        if (!el) o.m.rotation.set(0, 0, 0);
      } else if (o.t === 'cark') {
        if (o.son !== D[o.c]) {
          o.son = D[o.c];
          o.m.material.map = o.dok[D[o.c]];
          o.ds = 1;
        }
        o.ds = damp(o.ds || 0, 0, 9, dt);
        o.m.scale.x = 1 - Math.min(0.9, o.ds);
      } else if (o.t === 'kol') {
        const q = this.Q.kol[o.d.g],
          a = q.sira.indexOf(o.c) < D[o.d.g] || G.t - (o.cekT || -9) < 0.35;
        o.m.rotation.x = damp(o.m.rotation.x, a ? 0.9 : -0.5, 9, dt);
      } else if (o.t === 'ayna' || o.t === 'kaide') {
        o.m.visible = D[o.c] >= 0;
        o.don = dampA(o.don, D[o.c] === 1 ? -Math.PI / 4 : Math.PI / 4, 10, dt);
        o.m.rotation.y = o.don;
      } else if (o.t === 'goz') {
        const a = this.deg(o.c);
        if (a && !o.yan) kivilcim(o.x, ZEMIN + 1.3, o.z);
        if (a !== !!o.yan) sfx(a ? 'isik' : 'tik');
        o.yan = a;
        o.par.material.opacity = damp(o.par.material.opacity, a ? 1 : 0.08, 8, dt);
      } else if (o.t === 'kaynak') o.par.scale.setScalar(1.6 + Math.sin(G.t * 5) * 0.15);
      else if (o.t === 'mangal' || o.t === 'ocak') {
        const a = o.t === 'ocak' || this.deg(o.c),
          k = a && o.d.sure && !D.k3 ? cl(1 - (O.t - D[o.c]) / o.d.sure, 0.25, 1) : 1;
        o.alev.visible = a;
        if (a) {
          o.alev.scale.setScalar(k);
          o.alev.ic.scale.set(1 + Math.sin(G.t * 9 + o.x) * 0.09, 1 + Math.sin(G.t * 7.3) * 0.15, 1);
        }
        if (o.yan && !a) sfxYa('ruzgar_es', 'tik');
        o.yan = a;
      } else if (o.t === 'mozaik') {
        const q = this.Q.mozaik[o.d.g],
          n = D[o.d.g];
        if (o.n !== n) {
          o.n = n;
          o.hu.forEach((m, k) => {
            const i = q.sira.indexOf(k);
            m.material.color.set(i >= 0 && i < n ? '#ffe07a' : '#ffffff');
            m.position.y = ZEMIN + (i >= 0 && i < n ? 0.06 : 0.025);
          });
        }
      } else if (o.t === 'cam') this.camKare(o, mi, mj, e);
      else if (o.t === 'ruzgar') {
        const du = this.deg(o.d.dur),
          s = o.y ? -1 : 1;
        if (!du && Math.random() < dt * 26) {
          const [i, j] = o.L[(Math.random() * o.L.length) | 0];
          F.fx?.emit({
            kind: 'glow',
            p: V(hx(i) - s * 2, ZEMIN + 0.3 + Math.random() * 1.5, hz(b, j) + Math.random() - 0.5),
            r: 0.1,
            v: [s * 9, 0, 0],
            sp: [0, 0.3],
            c: ['#ffffff', '#cfe8ff'],
            s: [0.12, 0.3],
            life: 0.6,
          });
        }
        if (!du && o.y === ben && D.alev === ben && harf(b, mi, mj) === o.c) {
          this.koy('alev', -1);
          sfxYa('ruzgar_es', 'hayir');
          O.buyuk('Rüzgâr söndürdü!', 1.3, 'kc');
        }
      }
    }
    if (this.elAlev) {
      const q = this.elAlev;
      q.visible = D.alev >= 0;
      if (q.visible) {
        this.elKoy(q, D.alev, e, 1.12);
        q.ic.scale.set(1 + Math.sin(G.t * 9) * 0.09, 1 + Math.sin(G.t * 7.3) * 0.15, 1);
      }
    }
    F.hero.anim.pose = this.elde[ben] ? 'tasi' : null;
    /* öğüt */ if (mj < this.gor && t > 0) {
      const q = b.soz.find(s => mj <= s[0] && s[0] < this.gor);
      this.gor = mj;
      if (q) this.ogut(q[1]);
    }
    /* eş taşlar ve sandık */ this.son.forEach((q, n) => {
      const v = hyp(q.x - p.x, q.z - p.z) < 0.95 ? 1 : 0,
        k = n ? 'y' : 'x',
        id = n === ben ? k : null;
      /* herkes herhangi bir taşa basabilir: benim taşım = üstünde durduğum */ if (id) {
        const u = v || hyp(this.son[1 - n].x - p.x, this.son[1 - n].z - p.z) < 0.95 ? 1 + (v ? n : 1 - n) : 0;
        if (u !== D[k]) this.koy(k, u);
      }
      const a = D.x === n + 1 || D.y === n + 1;
      q.m.position.y = damp(q.m.position.y, ZEMIN + (a ? -0.07 : 0), 12, dt);
      q.u.material.opacity = a ? 0.9 : 0.35 + Math.sin(G.t * 3) * 0.15;
    });
    if (O.ben === 0 && !this.bit && D.x && D.y && D.x !== D.y && t > 3) {
      this.bekT = (this.bekT || 0) + dt;
      if (this.bekT > 0.5) {
        const s = +O.t.toFixed(1);
        O.yolla('son', s);
        this.bitti(s);
      }
    } else this.bekT = 0;
    if (this.bit) this.kapak.rotation.x = damp(this.kapak.rotation.x, -1.9, 5, dt);
    if (fr) {
      this.eyl = this.bit ? null : this.bul();
      this.sec.visible = !!this.eyl && this.hv;
      if (this.sec.visible) this.sec.position.set(this.hx, ZEMIN + 0.06, this.hz);
    }
    this.sec.scale.setScalar(1 + Math.sin(G.t * 6) * 0.05);
    if (this.uc) {
      this.uc.t += dt * 2.2;
      if (this.uc.t >= 1) this.uc = null;
    }
  }
  camKare(o, mi, mj, e) {
    const q = this.Q.cam[o.d.g];
    if (o.y === this.ben) {
      const c = harf(this.b, mi, mj);
      if (c !== o.c || this.O.t < 0) return;
      const k = mi + ',' + mj,
        dx = Math.abs(F.p.x - hx(mi)),
        dz = Math.abs(F.p.z - hz(this.b, mj));
      if (q.yol.has(k)) {
        if (!o.basili.has(k)) {
          o.basili.add(k);
          const m = new THREE.Mesh(new THREE.PlaneGeometry(C * 0.78, C * 0.78).rotateX(-Math.PI / 2), o.ma);
          m.position.set(hx(mi), ZEMIN + 0.03, hz(this.b, mj));
          this.K.add(m);
          sfx('tik', { r: 1.2 });
        }
      } else if (dx < C * 0.36 && dz < C * 0.36) this.dustum(o);
      return;
    }
    if (F.fr % 5 || !e) return;
    const i = hi(e.x),
      j = hj(this.b, e.z),
      ac = this.yari(i) !== this.ben && j >= q.j0 - 1 && j <= q.j1 + 2;
    if (o.ha !== ac) {
      o.ha = ac;
      o.he.style.display = ac ? '' : 'none';
    }
    const k = i + ',' + j;
    if (o.hk !== k) {
      o.hc.get(o.hk)?.classList.remove('o');
      o.hc.get(k)?.classList.add('o');
      o.hk = k;
    }
  }
  elKoy(m, s, e, y) {
    if (this.uc && m === (this.uc.c === 'alev' ? this.elAlev : this.ob.find(o => o.c === this.uc.c)?.m)) {
      const u = this.uc;
      m.position.set(u.x + (u.x1 - u.x) * u.t, ZEMIN + 1 + Math.sin(u.t * Math.PI) * 1.2, u.z + (u.z1 - u.z) * u.t);
      return;
    }
    const ben = s === this.ben,
      p = ben ? F.hero.position : e,
      r = ben ? F.hero.rotation.y : this.O.A.gor?.a.rotation.y || 0;
    if (p) m.position.set(p.x + Math.sin(r) * 0.36, p.y + y * 0.82, p.z + Math.cos(r) * 0.36);
    m.rotation.y = r;
  }
  ogut(t) {
    this.og?.remove();
    const e = (this.og = h('div', 'snog', t));
    this.O.el.append(e);
    setTimeout(() => e.remove(), 7500);
  }
  bitti(t) {
    if (this.bit) return;
    this.bit = t;
    F.hero.anim.pose = null;
    this.O.yur = 0;
    sfxYa('bitis', 'gorev');
    this.O.buyuk('Birlikte başardınız!', 1.8, 'kz');
    const p = this.sandik.position;
    kivilcim(p.x, p.y + 1, p.z, ['#ffe27a', '#ff8fb8', '#8ff0e0'], 50, { sp: [1.5, 4.5] });
    F.hero.anim.play('zafer');
    this.cevap2?.();
  }
}
const V2 = new THREE.Vector3();
const ODUL = [
  ['simit', 4],
  ['altin_yag', 1],
  ['baklava', 3],
  ['ayran', 5],
  ['gok_yag', 2],
  ['altin_yag', 3],
];
const yildizi = (b, t) => (t <= b.yildiz[0] ? 3 : t <= b.yildiz[1] ? 2 : 1);
etkinlik({
  id: 'sinav',
  n: 'İkiz Sınavlar',
  ic: 'kapi',
  renk: '#7a5fc0',
  ozet: 'İki yol, tek çözüm: birbirinize kapı açın',
  uzun: 'İkiniz suyun iki yanında ilerlersiniz. Birinin bastığı taş ötekinin kapısını açar, birinin gördüğünü öteki göremez. Konuşun, tarif edin, birbirinizi bekleyin. Yalnız iki kişiyle açılır!',
  sure: '3-6 dk',
  yer: '6 bölüm',
  cagri: 'İkiz Sınavlar’a',
  basYazi: 'Haydi!',
  saysiz: 1,
  yuru: 1,
  is: 1,
  az: 1,
  icice: 1,
  rk: v => dk(v),
  secenek: () => [{ k: 'b', n: 'Bölüm', L: SINAV.map((b, i) => [i, `${i + 1}. ${b.n}`, i > 0 && !S.on.sv?.[i - 1]]) }],
  bilgi: a => {
    const b = SINAV[a.b],
      y = S.on.sv?.[a.b] | 0;
    return b && [h('span', '', b.d), y ? h('b', '', ` · ${'★'.repeat(y)}${'☆'.repeat(3 - y)}`) : null];
  },
  temiz: a => {
    const b = sayi(a.b, 0, SINAV.length - 1, 0) | 0;
    return { b };
  },
  oynanir: () => '',
  davet: a => `seni İkiz Sınavlar’ın ${a.b + 1}. bölümüne çağırıyor: ${SINAV[a.b].n}.`,
  sozler(O) {
    const s = O.s;
    if (!s) return [0, 6, 12, 13];
    const N = s.b.N,
      t = k => Object.values(N).some(d => d.t === k);
    return [12, 13, 14, 15, ...(t('levha') ? MOTIF_SOZ : []), ...(t('cam') ? [33, 34, 35, 36] : []), ...(t('ayna') ? [17] : []), ...(t('bas') ? [18] : []), 37, 6];
  },
  async hazir(O) {
    const b = SINAV[O.a.b],
      z = 'ik_s' + O.a.b,
      c = O.ben ? 'B' : 'A',
      j = b.M.findIndex(r => r.includes(c)),
      at = { x: hx(b.M[j].indexOf(c)), z: hz(b, j), ry: Math.PI };
    await O.git(z, at, { yeni: 1 });
    O.s = new Sinav(O, O.a.b);
    O.sil(() => (O.s = null));
    F.cam.pitch = 0.56;
    O.ustKur({ tek: 1 });
    O.ust.el.classList.add('solda');
    O.eylem = () => O.s?.eyl;
    music(TEMA[b.tema].mus);
  },
  kare(O, dt, t) {
    const s = O.s;
    if (!s) return;
    s.kare(dt, t);
    if (F.fr % 10 === 0) O.ustYaz(null, dk(Math.max(0, s.bit || t)), null, s.b.n);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => ((s.cevap2 = r), O.sil(r)));
    if (O.bitti || !s.bit) return null;
    await wait(2.4);
    const n = O.a.b,
      y = yildizi(s.b, s.bit),
      ilk = !S.on.sv?.[n];
    return {
      oz: [n, s.bit],
      deger: s.bit,
      alt: 'b' + n,
      yildiz: y,
      skor: dk(s.bit),
      L: [['Suya düşme', s.dus, null]].filter(() => s.b.N && Object.values(s.b.N).some(d => d.t === 'cam')),
      pay: 140 + n * 30 + y * 20,
      dost: 22 + n * 3,
      ek: ilk ? [ODUL[n]].filter(([k]) => ITEMS[k]) : [],
      odul() {
        S.on.sv = S.on.sv || {};
        S.on.sv[n] = Math.max(S.on.sv[n] | 0, y);
      },
    };
  },
});
globalThis.__ik = Object.assign(globalThis.__ik || {}, { SINAV, kurgu, isinYolu, hx, hz, hi, hj, harf, duvar, itIcon, MOTIF, MOTIF_RENK });
