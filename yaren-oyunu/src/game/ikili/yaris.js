// Yarış: yol boyunca kapılar, hız halkaları, kütükler, çamur ve yuvarlanan fıçılar; sonunda fotoğraf finiş
import { G, damp, dampA, wait } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { IN } from '../../ui/hud.js';
import { h, icon, pic, root } from '../../ui/dom.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import { ZONES } from '../../world/zones.js';
import * as X from '../../world/props2.js';
import * as M from '../../world/mobilya.js';
import { PARKUR } from '../../data/parkur.js';
import { V, cl, etkinlik, hyp, kayit, ortakBolge, sn, yerles } from './cekirdek.js';
import { Geo, halka, kivilcim, kume, okIsaret, parca, toz, yerHalka } from './arac.js';
const KOSU = 6.6,
  EN = 4.4,
  YOK = 999;
/** parkurun koşu çizgisi: metre aralıklı noktalar */
export function hat(W, p) {
  let q = [];
  for (const i of p.yol) {
    const L = W.T.paths[Math.abs(i)].pts,
      P = i < 0 ? [...L].reverse() : L;
    q.push(...(q.length && hyp(P[0][0] - q[q.length - 1][0], P[0][1] - q[q.length - 1][1]) < 2 ? P.slice(1) : P));
  }
  for (let k = 0; k < 3; k++) q = q.map((a, i) => (i && i < q.length - 1 ? [(q[i - 1][0] + 2 * a[0] + q[i + 1][0]) / 4, (q[i - 1][1] + 2 * a[1] + q[i + 1][1]) / 4] : a));
  const N = [];
  let kal = 0;
  for (let i = 0; i < q.length - 1; i++) {
    const [ax, az] = q[i],
      [bx, bz] = q[i + 1],
      d = hyp(bx - ax, bz - az);
    let u = kal;
    for (; u < d; u++) N.push([ax + ((bx - ax) * u) / d, az + ((bz - az) * u) / d]);
    kal = u - d;
  }
  const L = N.slice(p.bas, N.length - p.son);
  return L.map(([x, z], i) => {
    const a = L[Math.max(0, i - 2)],
      b = L[Math.min(L.length - 1, i + 2)],
      d = hyp(b[0] - a[0], b[1] - a[1]) || 1;
    return { x, z, tx: (b[0] - a[0]) / d, tz: (b[1] - a[1]) / d };
  });
}
/** çizgideki s metresinin sağa y kadar kaymış yeri */
const nokta = (L, s, y = 0) => {
  const i = cl(Math.floor(s), 0, L.length - 2),
    k = s - i,
    a = L[i],
    b = L[i + 1];
  return [a.x + (b.x - a.x) * k - a.tz * y, a.z + (b.z - a.z) * k + a.tx * y, Math.atan2(a.tx, a.tz)];
};
/** çizgideki engeller: parkura bağlı, herkeste ve her yarışta aynı */
export function dizilis(W, L, id, zor) {
  const r = rng([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7)),
    E = [],
    bos = (s, y) => {
      const [x, z] = nokta(L, s, y);
      return !W.cols.some(c => hyp(c.x - x, c.z - z) < c.r + 0.7) && W.walkable(x, z, W.height(...nokta(L, s).slice(0, 2)) + 0.3);
    };
  let onceki = '';
  for (let s = 13; s < L.length - 12; s += 7.5 - zor * 0.8 + r() * 4) {
    const D = [
      ['halka', 3],
      ['kutuk', 2.4],
      ['camur', 1.6 + zor * 0.2],
      ['fici', zor ? 1.4 + zor * 0.5 : 0.7],
    ].filter(x => x[0] !== onceki || x[0] === 'halka');
    let u = r() * D.reduce((a, x) => a + x[1], 0),
      k = 'halka';
    for (const [n, w] of D)
      if ((u -= w) < 0) {
        k = n;
        break;
      }
    let y = k === 'kutuk' ? 0 : (r() * 2 - 1) * 1.7;
    if (!bos(s, y)) y = 0;
    if (k !== 'halka' && (!bos(s, 0) || (W.bridge && hyp(nokta(L, s)[0] - W.bridge.x, nokta(L, s)[1] - W.bridge.z) < 8))) k = 'halka';
    E.push({ k, s, y, f: r() * 6.28, w: 1.5 + r() * 0.7 + zor * 0.2 });
    onceki = k;
  }
  return E;
}
const yeri = (e, t) => (e.k === 'fici' ? Math.sin(t * e.w + e.f) * 2 : e.y);
function kur(O) {
  const W = F.W,
    p = PARKUR[O.a.p],
    L = hat(W, p),
    B = L.length - 1,
    K = kume(O),
    y = (O.y = { p, L, B, E: dizilis(W, L, O.a.p, p.zor), s: 0, i: 0, yan: 0, hk: 0, tk: 0, zip: 9, hal: 0, tok: 0, kapi: 0, KP: [], es: 0, esHiz: 0, sik: 0, dv: 0 });
  const koy = (m, s, yy = 0, dy = 0) => {
    const [x, z, a] = nokta(L, s, yy);
    m.position.set(x, W.height(x, z) + dy, z);
    m.rotation.y = a;
    K.add(m);
    return m;
  };
  for (let s = 22; s < B - 8; s += 24) {
    koy(parca(X.flama(7)), s);
    y.KP.push(s);
  }
  /* başlangıç ve bitiş çizgisi: damalı şerit ve kapı */ for (const s of [0.6, B - 1]) {
    const g = new Geo();
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) g.box(-3.3 + i * 0.5, 0, j * 0.45 - 0.2, 0.5, 0.05, 0.45, (i + j) % 2 ? '#ffffff' : '#2b2142');
    koy(parca(g, 0), s, 0, 0.03);
    const q = new Geo();
    for (const k of [-1, 1]) {
      q.cyl(k * 3.7, 0, 0, 0.16, 0.12, 3.6, 8, k > 0 ? '#e2574c' : '#1d8b8c');
      q.blob(k * 3.7, 3.7, 0, 0.24, '#ffd15c', { em: 0.5, seg: 8 });
    }
    q.box(0, 2.9, 0, 7.4, 0.75, 0.12, s < 2 ? '#1d8b8c' : '#e2574c');
    for (let i = 0; i < 15; i++) q.box(-3.36 + i * 0.48, 2.92, 0.07, 0.24, 0.24, 0.02, '#fff4dc');
    koy(parca(q), s);
  }
  const kt = X.kutuk(0);
  for (const e of y.E) {
    if (e.k === 'halka') {
      e.m = koy(halka(0.95, '#ffe27a', 0.09), e.s, e.y, 1.05);
      e.m2 = koy(yerHalka(0.5, 0.95, '#ffd15c', 0.4), e.s, e.y, 0.06);
    } else if (e.k === 'kutuk') {
      const g = new Geo();
      g.add(kt, { x: -1.55, s: 0.92 });
      g.add(kt, { x: 1.55, s: 0.92 });
      e.m = koy(parca(g), e.s, 0, -0.12);
    } else if (e.k === 'camur') {
      const g = new Geo();
      for (let i = 0; i < 6; i++)
        g.blob(Math.sin(i * 1.7 + e.f) * 0.8, 0, Math.cos(i * 2.3 + e.f) * 0.7, [0.75, 0.07, 0.62], W.Z.snow ? '#a9dcf6' : '#6b4a33', { seg: 10, am: 0.1, seed: i });
      e.m = koy(parca(g, 0), e.s, e.y, 0.02);
    } else {
      const g = new Geo();
      g.add(M.fici(), { rz: Math.PI / 2, x: 0.4, y: 0 });
      e.m = parca(g);
      K.add(e.m);
    }
  }
  y.ok = okIsaret();
  K.add(y.ok);
  O.sil(() => (O.y = null));
}
/** çizgideki yerim: yalnız yakın çevrede aranır, kestirme olmaz */
function ilerle(y, x, z) {
  const { L } = y;
  let b = 1e9,
    bi = y.i;
  for (let i = Math.max(0, y.i - 5); i <= Math.min(L.length - 1, y.i + 9); i++) {
    const d = hyp(L[i].x - x, L[i].z - z);
    if (d < b) {
      b = d;
      bi = i;
    }
  }
  y.i = bi;
  const a = L[bi],
    dx = x - a.x,
    dz = z - a.z;
  y.s = bi + cl(dx * a.tx + dz * a.tz, -1, 1);
  y.yan = -dx * a.tz + dz * a.tx;
  y.uz = b;
}
const ziplama = y => (y.zip < 0.62 ? Math.sin((y.zip / 0.62) * Math.PI) * 0.95 : 0);
const donus = (y, s) => {
  const [x, z, a] = nokta(y.L, Math.max(1, s));
  yerles(x, z, a);
  y.i = Math.max(1, Math.floor(s));
  y.hk = y.tk = 0;
};
function bitir(O, t) {
  const y = O.y;
  if (y.bitti != null) return;
  y.bitti = t;
  const v = { t: +t.toFixed(3), h: y.hal, k: y.tok, s: +y.s.toFixed(1) };
  O.veriler[O.ben] = v;
  O.yolla('fin', v);
  O.yur = 0;
  if (t < YOK) {
    sfxYa('bitis', 'gorev');
    O.buyuk('Bitti!', 1, 'kz');
    F.hero.anim.play('zafer');
    const q = F.p;
    kivilcim(q.x, q.y + 1.4, q.z, ['#ffe27a', '#ff8fb8', '#8ff0e0'], 40, { sp: [1.5, 4] });
  } else O.buyuk('Süre doldu', 1.2, 'kc');
}
eklenti({
  hiz(v, F) {
    const O = G.ark?.et,
      y = O?.e.id === 'yaris' && O.y;
    if (!y) return v;
    if (y.bitti != null) return v;
    if (v < 0.4) return v;
    let k = Math.min(1, v / 5) * KOSU;
    if (y.tk > 0) k *= 0.32;
    else if (y.hk > 0) k *= 1.5;
    if (y.cam) k *= 0.55;
    if (y.uz > EN) k *= 0.62;
    return k;
  },
});
etkinlik({
  id: 'yaris',
  n: 'Yarış',
  ic: 'hiz',
  renk: '#e2734c',
  ozet: 'Yollarda koş, halkadan geç, engelden atla',
  uzun: 'Işıklı halkalar seni hızlandırır; kütüklerin, çamurun ve yuvarlanan fıçıların üstünden “Atla”. Yoldan çıkan yavaşlar. Çizgiyi önce geçen kazanır!',
  sure: '1 dk',
  yer: '12 parkur',
  cagri: 'yarışa',
  yuru: 1,
  az: 1,
  icice: 1,
  rk: v => sn(v),
  basYazi: 'Koş!',
  secenek: () => [{ k: 'p', n: 'Parkur', L: Object.entries(PARKUR).map(([k, p]) => [k, p.n, !ortakBolge(p.z)]) }],
  bilgi: a => {
    const p = PARKUR[a.p],
      r = kayit('yaris').rk?.[a.p];
    return p && [h('span', '', p.d), r ? h('b', '', ` · En iyin ${sn(r)}`) : null];
  },
  temiz: a => (Object.prototype.hasOwnProperty.call(PARKUR, a.p) && ZONES[PARKUR[a.p].z] ? { p: a.p } : null),
  oynanir: a => (ortakBolge(PARKUR[a.p].z) ? '' : 'Bu yolu ikiniz de yürüyerek geçmiş olmalısınız.'),
  davet: a => `seni ${PARKUR[a.p].n} parkurunda yarışa çağırıyor.`,
  async hazir(O) {
    const p = PARKUR[O.a.p],
      Z = ZONES[p.z];
    await O.git(p.z, { ...(Z.spawn || { x: 0, z: 0, ry: 0 }) });
    kur(O);
    const y = O.y,
      [x, z, a] = nokta(y.L, 2.4, O.ben ? 1.1 : -1.1);
    yerles(x, z, a);
    ilerle(y, x, z);
    F.cam.pitch = 0.34;
    O.veriler = [null, null];
    O.karsila('fin', v => {
      if (!v || !Number.isFinite(v.t)) return;
      const enaz = (y.B - 3) / (KOSU * 1.5) - 0.5;
      O.veriler[O.es] = { t: v.t < enaz ? YOK : Math.min(YOK, v.t), h: v.h | 0, k: v.k | 0, s: +v.s || 0 };
      if (y.bitti == null && v.t < YOK) O.buyuk(`${O.A.ad} çizgide!`, 1.4, 'kc');
    });
    O.ustKur({ tek: 1 });
    O.el.append(
      (y.cu = h('div', 'yrp', (y.ce = h('i', 'e', pic((O.A.E?.hr || 'hero1').slice(0, 5), 'disc'))), (y.cb = h('i', 'b', pic(S.hero, 'disc'))))),
      (y.sr = h('div', 'yrs', '')),
    );
    O.eylem = () => (y.bitti == null ? y.dg : null);
    y.dg = {
      t: 'Atla',
      ic: 'yukari',
      et: () => {
        if (y.zip > 0.7 && y.tk <= 0) {
          y.zip = 0;
          sfxYa('sicra', 'kop');
        }
      },
    };
    music('yaris');
  },
  anlik(O, d) {
    const y = O.y;
    if (!y || !Array.isArray(d)) return;
    y.es = cl(+d[0] || 0, 0, y.B);
    if (d[1] && !y.esZ) y.esz = 0;
    y.esZ = d[1];
  },
  kare(O, dt, t) {
    const y = O.y;
    if (!y) return;
    const { L, B } = y,
      p = F.p,
      H = F.hero;
    for (const e of y.E) {
      if (e.k === 'halka') {
        e.m.rotation.z = G.t * 1.4;
        const k = e.al ? Math.max(0, e.al - G.t) : 0;
        e.m.scale.setScalar(k ? 1 + k * 1.4 : 1 + Math.sin(G.t * 4 + e.f) * 0.05);
        e.m.material.opacity = k ? 0.4 : 0.9;
      } else if (e.k === 'fici') {
        const u = yeri(e, Math.max(0, t)),
          [x, z, a] = nokta(L, e.s, u);
        e.m.position.set(x, F.W.height(x, z) + 0.36, z);
        e.m.rotation.set(0, a, 0);
        e.m.rotation.order = 'YXZ';
        e.m.rotateX(0);
        e.m.rotation.z = 0;
        e.m.rotateY(Math.PI / 2);
        e.m.rotateX(-u / 0.36);
      }
    }
    y.zip += dt;
    y.esz = (y.esz ?? 9) + dt;
    const hz = ziplama(y);
    if (hz > 0) H.position.y = p.y + hz;
    y.hk -= dt;
    y.tk -= dt;
    const s0 = y.s;
    ilerle(y, p.x, p.z);
    y.cam = 0;
    if (t >= 0 && y.bitti == null) {
      for (const e of y.E) {
        const u = yeri(e, t),
          gec = s0 < e.s && y.s >= e.s,
          d = Math.abs(y.yan - u);
        if (e.k === 'halka') {
          if (Math.abs(y.s - e.s) < 0.9 && d < 1.15 && !(e.al > G.t - 1.5)) {
            e.al = G.t + 0.35;
            y.hk = 1.5;
            y.hal++;
            sfx('dol', { r: 1.3 });
            kivilcim(p.x, p.y + 1, p.z, ['#ffe27a', '#ffffff'], 12);
          }
        } else if (e.k === 'camur') {
          if (Math.abs(y.s - e.s) < 1.3 && d < 1.35 && hz < 0.2) {
            y.cam = 1;
            if (Math.random() < dt * 14) toz(p.x, p.y + 0.1, p.z, F.W.Z.snow ? '#d9f2ff' : '#6b4a33', 2);
          }
        } else if ((e.k === 'kutuk' ? gec : Math.abs(y.s - e.s) < 0.55 && d < 0.85) && hz < 0.32 && y.tk <= -0.4) {
          y.tk = 0.75;
          y.hk = 0;
          y.tok++;
          sfx('vurus');
          G.shake = 0.12;
          F.hero.anim.play('hurt');
          toz(p.x, p.y + 0.3, p.z);
        }
      }
      if (y.hk > 0 && Math.random() < dt * 30) F.fx.emit({ kind: 'glow', p: V(p.x, p.y + 0.5, p.z), r: 0.35, c: ['#ffe27a', '#ffb84a'], s: [0.2, 0.4], life: 0.4 });
      /* çok uzaklaşan ya da takılan yola döner */ if (y.uz > 13) donus(y, y.s);
      if (hyp(IN.x, IN.y) > 0.4 && Math.abs(y.s - y.ss) < 0.4 * dt * 5) y.sik += dt;
      else y.sik = Math.max(0, y.sik - dt * 2);
      y.ss = y.s;
      if (y.sik > 3) {
        y.sik = 0;
        donus(y, y.s + 1);
      }
      if (y.s >= B - 1) bitir(O, t - (y.s - B + 1) / Math.max(3, F.spd));
      else {
        const ilk = O.veriler[O.es]?.t;
        if (ilk < YOK && t > ilk + 30) bitir(O, YOK);
        else if (t > 240) bitir(O, YOK);
      }
    }
    if (t < 0) F.cam.yaw = dampA(F.cam.yaw, F.ry + Math.PI, 5, dt);
    else if (F.spd > 1 && G.t - IN.drag > 0.9) {
      const [ax, az] = nokta(L, Math.min(B, y.s + 7));
      F.cam.yaw = dampA(F.cam.yaw, Math.atan2(ax - p.x, az - p.z) + Math.PI, 2.6, dt);
    }
    const kp = y.KP.find(s => s > y.s) ?? B - 1,
      [ox, oz] = nokta(L, kp);
    y.ok.position.set(ox, F.W.height(ox, oz) + 3.5 + Math.sin(G.t * 4) * 0.2, oz);
    y.ok.rotation.y = G.t * 2;
    y.ok.visible = y.bitti == null;
    O.durum = [+y.s.toFixed(1), y.zip < 0.62 ? 1 : 0];
    y.esp = damp(y.esp ?? 0, y.es, 6, dt);
    y.cb.style.left = (y.s / B) * 100 + '%';
    y.ce.style.left = (y.esp / B) * 100 + '%';
    if (F.fr % 6 === 0) {
      const v = O.veriler,
        ben = v[O.ben]?.t ?? 1e4 - y.s,
        es = v[O.es]?.t ?? 1e4 - y.es,
        ss = t < 1.5 ? '' : ben <= es ? '1.' : '2.';
      if (y.sr.textContent !== ss) {
        y.sr.textContent = ss;
        y.sr.className = 'yrs ' + (ss === '1.' ? 'bir' : '');
      }
      O.ustYaz(null, sn(Math.max(0, y.bitti < YOK ? y.bitti : t)).replace(' sn', ''), null, y.bitti != null && !v[O.es] ? `${O.A.ad} bekleniyor` : p.n);
    }
    if (O.veriler[0] && O.veriler[1]) O.bitR?.();
  },
  kareSon(O) {
    const y = O.y,
      q = G.ark.gor;
    if (y && q && y.esz < 0.62) q.a.position.y += Math.sin((y.esz / 0.62) * Math.PI) * 0.95;
  },
  async oyna(O) {
    await new Promise(r => {
      O.bitR = r;
      O.sil(r);
      if (O.veriler[0] && O.veriler[1]) r();
    });
    if (O.bitti) return null;
    const v = O.veriler,
      f = v[0].t - v[1].t,
      kaz = Math.abs(f) < 0.004 ? -1 : f < 0 ? 0 : 1,
      b = v[O.ben],
      e = v[O.es];
    await wait(0.6);
    if (Math.abs(f) < 1.6 && v[0].t < YOK && v[1].t < YOK) await foto(O, kaz, Math.abs(f));
    const z = x => (x.t < YOK ? sn(x.t) : 'Bitiremedi');
    return {
      kaz,
      oz: [v[0].t, v[1].t],
      deger: b.t < YOK ? b.t : undefined,
      alt: O.a.p,
      skor: Math.abs(f) < 20 ? `${Math.abs(f).toFixed(2)} sn fark` : '',
      L: [
        ['Süre', z(b), z(e)],
        ['Halka', b.h, e.h],
        ['Tökezleme', b.k, e.k],
      ],
      pay: kaz === O.ben ? 120 : 70,
      dost: 12,
    };
  },
});
/** fotoğraf finiş: kazanan çizgide, öteki farkı kadar geride; yandan tek kare */
async function foto(O, kaz, fark) {
  const y = O.y,
    { L, B } = y,
    k = kaz < 0 ? 0 : kaz,
    ger = cl(fark * KOSU, 0.15, 5.5);
  if (!y) return;
  const yer = r => nokta(L, B - 1 - (r === k ? 0 : ger), r ? 0.75 : -0.75);
  const [bx, bz, ba] = yer(O.ben),
    [ex, ez, ea] = yer(O.es),
    [cx, cz] = nokta(L, B - 1 - ger * 0.4, 0),
    a = L[B - 1],
    cy = F.W.height(cx, cz);
  yerles(bx, bz, ba);
  O.A.sabit = { x: ex, z: ez, ry: ea, pose: null };
  const uz = 5.2 + ger * 0.55;
  /* önü açık taraftan çek */
  let en = null;
  for (const [yn, il] of [
    [1, 0],
    [-1, 0],
    [1, 0.7],
    [-1, 0.7],
    [0, 1],
  ]) {
    const n = hyp(yn, il),
      dx = (-a.tz * yn + a.tx * il) / n,
      dz = (a.tx * yn + a.tz * il) / n;
    let kot = il * 0.5;
    for (let u = 1.6; u <= uz + 0.6; u += 0.5) {
      const px = cx + dx * u,
        pz = cz + dz * u;
      if (F.W.cols.some(c => hyp(c.x - px, c.z - pz) < c.r + 0.35)) kot += 1;
      if (F.W.height(px, pz) > cy + 1) kot += 1;
    }
    if (!en || kot < en.kot) en = { kot, dx, dz };
  }
  F.camFix = { p: V(cx + en.dx * uz, Math.max(cy, F.W.height(cx + en.dx * uz, cz + en.dz * uz)) + 1.7, cz + en.dz * uz), l: V(cx, cy + 1, cz), k: 60 };
  root().classList.add('fotoda');
  O.sil(() => root().classList.remove('fotoda'));
  O.ust.el.style.display = y.cu.style.display = y.sr.style.display = 'none';
  const e = h('div', 'ftf', h('b', '', icon('goz'), 'Fotoğraf finiş'), h('span', '', kaz < 0 ? 'Göz göze!' : `${fark.toFixed(2)} saniye`));
  O.el.append(e);
  sfxYa('cark', 'tik');
  await wait(0.25);
  F.hero.anim.speed = 1;
  O.el.append(h('div', 'flas'));
  sfx('tik');
  await wait(2.6);
  O.A.sabit = null;
  F.camFix = null;
  root().classList.remove('fotoda');
}
/** deneme araçları */
globalThis.__ik = Object.assign(globalThis.__ik || {}, { PARKUR, hat, dizilis });
