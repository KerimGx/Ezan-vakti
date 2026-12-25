// Görev izcisi: etkin görev, kilitleri bilen yol, pusula ve kişi işaretleri
import * as THREE from 'three';
import { G, toScreen } from '../core.js';
import { her } from './eklenti.js';
import { ZONES, outer } from '../world/zones.js';
import { S, fl } from './state.js';
import { umreAdim, ihramYol } from './umre.js';
import { objective } from '../data/story.js';
import { gAdim, gBitti, gBul } from '../data/gorev.js';
import { h, icon, root } from '../ui/dom.js';
import { camiId } from '../world/camiler.js';
const M = new THREE.Vector3(),
  hyp = Math.hypot,
  ALTIN = '#f0a428',
  TURKUAZ = '#1fa8a0',
  RENK = { akce: '#3aa39f', yildiz: '#4aa85a', duel: '#ec6a4c', unlem: TURKUAZ },
  GOREVLI = new Set(['unlem', 'yildiz', 'duel']);
/** geçit kapalı mı (hangi diyarda olursa olsun) */
const kapaliMi = (z, e) => {
  if (e.kapi) return false;
  if (e.nx == null && ihramYol(e)) return true;
  if (e.nx == null && z === 'koy') return !fl('t_aras0');
  return [].concat(e.need || []).some(k => !fl(k));
};
const gecitler = z => [...(ZONES[z]?.exits || []), ...(ZONES[z]?.doors || [])];
export const Izci = {
  refresh() {
    if (!this.W) return;
    this.populate();
    this.yollar = null;
    this.ob = umreAdim() || objective();
    const o = (this.adim = this.etkin());
    this.yon = this.yonBul(o);
    her('yenile', this);
    this.hud?.quest(o);
    this.hud?.refresh();
  },
  /** şu an gösterilen adım: geçici hedef, umre, izlenen görev ya da ana hikâye. tur: 'yol' | 'ana' | 'yan' */
  etkin() {
    const g = this.hedef;
    if (g && (g.bit?.() || S.time > g.son)) this.hedef = null;
    if (this.hedef) return { ...this.hedef, tur: 'yol' };
    const u = umreAdim();
    if (u) return { ...u, tur: 'ana' };
    if (S.izle) {
      const q = gBul(S.izle);
      if (q && !gBitti(q)) return { ...gAdim(q), tur: 'yan' };
      if (q) S.izle = null;
    }
    return { ...objective(), tur: 'ana' };
  },
  /** görevi izle (null: ana hikâyeye dön) */
  izle(id) {
    S.izle = id || null;
    this.hedef = null;
    this.refresh();
  },
  /** geçici hedef: varınca (ya da bit() tutunca), en geç dört dakikada kendiliğinden kalkar */
  hedefKoy(o) {
    this.hedef = { s: 'Yol', son: S.time + 240, ...o };
    this.refresh();
  },
  /** adımın bu bölgedeki karşılığı: { x, z, r, tip: 'yer' | 'kapi' | 'cikis', e, n, engel } */
  yonBul(o) {
    if (!o?.z || !ZONES[o.z]) return null;
    if (o.z === this.zone && o.x == null) return null; // belli bir noktası yok
    if (o.z === this.zone) return { x: o.x, z: o.y, r: o.r ? Math.max(1.3, o.r * 0.6) : 1.3, tip: 'yer', n: 0 };
    let q = this.rota(this.zone, o.z);
    const engel = q?.kapali || null;
    if (engel && o.tur === 'yan') {
      // izlenen görevin yolu kapalı: yolu ana hikâye açar
      const a = objective();
      if (a.z === this.zone) return { x: a.x, z: a.y, r: 1.3, tip: 'yer', n: 0, engel };
      q = a.z ? this.rota(this.zone, a.z) : q;
    }
    if (!q?.e) return null;
    const e = q.e,
      k = e.nx != null;
    return { x: k ? e.x + e.nx : e.x, z: k ? e.z + e.nz : e.z, r: k ? 0.7 : (e.r || 1) + (e.kapi ? 0.2 : 0.4), tip: k ? 'kapi' : 'cikis', e, n: q.n, engel };
  },
  /** en yakın caminin kapısını pusulaya ver */
  camiyeYol() {
    const z0 = this.zone,
      seen = new Set([outer(z0)]),
      q = [outer(z0)];
    while (q.length) {
      const z = q.shift();
      if (z === 'mekke') {
        this.hedefKoy({ z, x: 12, y: 0, t: 'Mescid-i Haram yolunu izle.' });
        return;
      }
      if (ZONES[z].cami && !ZONES[z].indoor && (z === outer(z0) || fl('v_' + z) || !ZONES[z].yol)) {
        this.hedefKoy({ z: camiId(z), x: 0, y: 3, t: ZONES[z].cami.ad + ' yolunu izle.' });
        return;
      }
      for (const e of ZONES[z].exits || [])
        if (!seen.has(e.to) && !kapaliMi(z, e)) {
          seen.add(e.to);
          q.push(e.to);
        }
    }
  },
  /** kişinin başındaki işaret: ana görev altın, yan görev turkuaz, teslim yeşil yıldız, düello mercan; uzaklaştıkça küçülür */
  mark(n, d) {
    let k = null,
      a = 0;
    if (!this.busy && d < 46) {
      k = n.d.mark ? n.d.mark() : n.d.tr && !fl('t_' + n.d.tr) ? 'duel' : null;
      const o = this.ob;
      if (o && o.z === this.zone && hyp(o.x - n.x, o.y - n.z) < 1.4) {
        a = 1;
        if (k !== 'yildiz') k = 'unlem';
      }
      if (k && !GOREVLI.has(k) && d > 17) k = null;
      // hedefin üstündeki büyük işaret zaten gösteriyor
      const y = this.yon;
      if (k && y?.tip === 'yer' && this.gisaret && hyp(y.x - n.x, y.z - n.z) < 1.2) k = null;
    }
    const nm = !this.busy && d < 4.5,
      key = (k || '') + (a ? 'a' : '') + (nm ? 'n' : '');
    if (n.mk !== key) {
      n.mk = key;
      n.el?.remove();
      n.el = null;
      if (k || nm) {
        n.el = h('div', 'mark', k && icon(k), nm && n.n);
        if (k) n.el.style.setProperty('--m', a ? ALTIN : RENK[k] || ALTIN);
        root().append(n.el);
      }
    }
    if (n.el) {
      M.set(n.x, n.a.position.y + 1.72 + (k ? Math.sin(G.t * 4) * 0.06 : 0), n.z);
      const s = toScreen(M, SP);
      const R = Math.min(innerHeight * 0.0365, innerWidth * 0.0195),
        hud = s.y < 6.6 * R && (s.x > innerWidth - 21 * R || s.x < 31 * R),
        c = nm ? 1 : Math.max(0.5, Math.min(1, 13 / d));
      n.el.style.display = s.v && !hud ? '' : 'none';
      n.el.style.left = s.x + 'px';
      n.el.style.top = s.y + 'px';
      n.el.style.transform = c < 1 ? `translate(-50%,-100%) scale(${c.toFixed(2)})` : '';
      n.el.style.opacity = c < 0.7 ? 0.85 : '';
    }
  },
  /** karttaki ok ve uzaklık */
  compass() {
    const sb = this.serbest;
    if (sb) {
      // sahne içi gezinti: hedef her karede yeniden sorulur
      const o = sb.hedef();
      this.yon = o ? Object.assign(this.yonS || (this.yonS = { r: 1.3, tip: 'yer', n: 0 }), { x: o.x, z: o.y }) : null;
    }
    const y = this.yon;
    if (!y || (this.busy && !sb)) {
      this.hud?.point(null);
      if (!y) this.hud?.uzaklik(this.adim?.z === this.zone ? 'Bu diyarda' : '');
      return;
    }
    const d = hyp(y.x - this.p.x, y.z - this.p.z);
    if (!sb && this.hedef && !this.hedef.bit && y.tip === 'yer' && d < 3) {
      this.hedef = null;
      this.refresh();
      return;
    }
    // ok, yürünecek yolun birkaç adım ilerisini gösterir
    const i = d > 5 && this.ilk ? this.ilk : null,
      a = Math.atan2((i ? i[0] : y.x) - this.p.x, (i ? i[1] : y.z) - this.p.z) - this.cam.yaw;
    this.hud.point(d < 2.2 ? null : Math.PI - a);
    this.hud.uzaklik(this.uzakYaz(d));
  },
  /** "124 m" ya da "› Peri Vadisi (2 durak)" */
  uzakYaz(d) {
    const y = this.yon,
      o = this.adim;
    if (!y || !o) return '';
    if (y.engel) return 'Yol henüz kapalı';
    const m = Math.round(y.tip === 'yer' && d < 3 ? d : (this.kalanYol ?? d));
    if (y.tip === 'yer') return m < 3 ? 'Buradasın' : m + ' m';
    if (y.e?.kapi && outer(o.z) === outer(this.zone)) return 'Dışarıda';
    if (outer(o.z) === outer(this.zone)) return m + ' m · ' + ZONES[o.z].name;
    return `› ${ZONES[o.z].indoor ? ZONES[outer(o.z)].name : ZONES[o.z].name} (${y.n} durak)`;
  },
  /** a'dan b'ye: ilk geçit (e), geçilecek durak (n) ve yolu kesen kapalı geçit (kapali). Önce açık yollar denenir */
  rota(a, b) {
    if (a === b) return { e: null, n: 0, kapali: null };
    const Y = (this.yollar ||= {}),
      key = a + '>' + b;
    if (key in Y) return Y[key];
    for (const hepsi of [0, 1]) {
      const g = new Map([[a, null]]),
        q = [a];
      while (q.length) {
        const z = q.shift();
        if (z === b) {
          let e = null,
            n = 0,
            kapali = null;
          for (let k = b; g.get(k); k = g.get(k).z) {
            e = g.get(k).e;
            n++;
            if (kapaliMi(g.get(k).z, e)) kapali = e;
          }
          return (Y[key] = { e, n, kapali });
        }
        for (const e of gecitler(z))
          if (!g.has(e.to) && (hepsi || !kapaliMi(z, e))) {
            g.set(e.to, { z, e });
            q.push(e.to);
          }
      }
    }
    return (Y[key] = null);
  },
  /** bulunulan yerden kaç durak uzakta (kapalıysa 99) */
  durak(z) {
    if (!this.zone) return 0;
    const q = this.rota(this.zone, z);
    return !q || q.kapali ? 99 : q.n;
  },
  route(a, b) {
    return this.rota(a, b)?.e || null;
  },
};
const SP = {};
