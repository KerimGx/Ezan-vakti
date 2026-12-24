// Görev izcisi: hedef, pusula, yol bulma ve kişi işaretleri
import * as THREE from 'three';
import { G, toScreen } from '../core.js';
import { her } from './eklenti.js';
import { ZONES, outer } from '../world/zones.js';
import { fl } from './state.js';
import { umreAdim } from './umre.js';
import { objective } from '../data/story.js';
import { h, icon, root } from '../ui/dom.js';
import { camiId } from '../world/camiler.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot;
export const Izci = {
  refresh() {
    if (!this.W) return;
    this.populate();
    her('yenile', this);
    const o = (this.ob = umreAdim() || objective()),
      q = this.hedef || o;
    this.hud?.quest(q.t, q.s);
    this.hud?.refresh();
  },
  hedefKoy(o) {
    this.hedef = { s: 'Yol', ...o };
    this.refresh();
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
        if (!seen.has(e.to)) {
          seen.add(e.to);
          q.push(e.to);
        }
    }
  },
  mark(n, d) {
    const k = !this.busy && d < 26 ? (n.d.mark ? n.d.mark() : n.d.tr && !fl('t_' + n.d.tr) ? 'unlem' : null) : null,
      nm = !this.busy && d < 4.5;
    const key = (k || '') + (nm ? 'n' : '');
    if (n.mk !== key) {
      n.mk = key;
      n.el?.remove();
      n.el = null;
      if (key) {
        n.el = h('div', 'mark', k && icon(k), nm && n.n);
        if (k) n.el.style.setProperty('--m', k === 'akce' ? '#3aa39f' : k === 'can' ? '#e0607e' : k === 'yildiz' ? '#4aa85a' : n.d.tr ? '#ec6a4c' : '#f0a428');
        root().append(n.el);
      }
    }
    if (n.el) {
      const s = toScreen(V(n.x, n.a.position.y + 1.72 + (k ? Math.sin(G.t * 4) * 0.06 : 0), n.z));
      const R = Math.min(innerHeight * 0.0365, innerWidth * 0.0195),
        hud = s.y < 5.4 * R && (s.x > innerWidth - 17 * R || s.x < 25 * R);
      n.el.style.display = s.v && !hud ? '' : 'none';
      n.el.style.left = s.x + 'px';
      n.el.style.top = s.y + 'px';
    }
  },
  compass() {
    const sb = this.serbest,
      o = sb ? sb.hedef() : this.hedef || this.ob;
    if (!o || !o.z || (this.busy && !sb)) {
      this.hud?.point(null);
      return;
    }
    let x = o.x,
      z = o.y;
    if (o.z !== this.zone) {
      const e = this.route(this.zone, o.z);
      if (!e) {
        this.hud.point(null);
        return;
      }
      x = e.x;
      z = e.z;
    }
    const d = hyp(x - this.p.x, z - this.p.z);
    if (d < 3) {
      if (!sb && this.hedef && o.z === this.zone) {
        this.hedef = null;
        this.refresh();
      }
      this.hud.point(null);
      return;
    }
    const a = Math.atan2(x - this.p.x, z - this.p.z) - this.cam.yaw;
    this.hud.point(Math.PI - a);
  },
  route(a, b) {
    const yol = z => [...(ZONES[z].exits || []), ...(ZONES[z].doors || [])],
      seen = new Set([a]),
      q = yol(a).map(e => [e.to, e]);
    while (q.length) {
      const [z, e] = q.shift();
      if (z === b) return e;
      if (seen.has(z)) continue;
      seen.add(z);
      for (const x of yol(z)) if (!seen.has(x.to)) q.push([x.to, e]);
    }
    return null;
  },
};
