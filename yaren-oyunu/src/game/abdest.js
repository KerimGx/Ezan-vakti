// Abdest: şadırvanda, çeşmede ya da su başında; adımları sırasıyla
import * as THREE from 'three';
import { G, wait, tween, damp } from '../core.js';
import { S, SET, buzz } from './state.js';
import { h, icon, btn, root } from '../ui/dom.js';
import { toast } from '../ui/hud.js';
import { sfx } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot;
/** [ad, duruş, damlaların yüksekliği, açıklama, farz mı] */
export const ADIM = [
  ['Niyet ve besmele', 'dik', 0, 'Niyet edilir, "Bismillâhirrahmânirrahîm" denir.'],
  ['Eller', 'el', 0.72, 'Eller bileklere kadar üç kez yıkanır, parmak araları ovulur.'],
  ['Ağız', 'agiz', 1.1, 'Sağ elle ağza üç kez su alınır, çalkalanır.'],
  ['Burun', 'burun', 1.15, 'Sağ elle buruna üç kez su çekilir, sol elle temizlenir.'],
  ['Yüz', 'yuz', 1.15, 'Yüz, saç bitiminden çene altına kadar üç kez yıkanır.', 1],
  ['Sağ kol', 'kolSag', 0.8, 'Sağ kol dirsekle birlikte üç kez yıkanır.', 1],
  ['Sol kol', 'kolSol', 0.8, 'Sol kol dirsekle birlikte üç kez yıkanır.', 1],
  ['Başı mesh', 'bas', 1.35, 'Islak elle başın üstü bir kez mesh edilir.', 1],
  ['Kulak ve boyun', 'bas', 1.2, 'Kulakların içi ve arkası, ardından boyun mesh edilir.'],
  ['Sağ ayak', 'ayak', 0.2, 'Sağ ayak topukla birlikte üç kez yıkanır.', 1],
  ['Sol ayak', 'ayak', 0.2, 'Sol ayak topukla birlikte üç kez yıkanır.', 1],
];
/** yakında abdest alınacak su var mı? */
export function suYeri(F) {
  const W = F.W,
    p = F.p,
    Z = W.Z;
  if (Z.indoor) return null;
  if (Z.cami && hyp(Z.cami.sad[0] - p.x, Z.cami.sad[1] - p.z) < 4.6) return { tip: 'sad', x: Z.cami.sad[0], z: Z.cami.sad[1], ry: Z.cami.ry, h: Z.cami.h };
  if (Z.sad && hyp(Z.sad.x - p.x, Z.sad.z - p.z) < 4.6) return { tip: 'sad', ...Z.sad };
  if (Z.cesme && hyp(Z.cesme[0] - p.x, Z.cesme[1] - p.z) < 3) return { tip: 'su', x: Z.cesme[0], z: Z.cesme[1] };
  if (!Z.water) return null;
  for (const d of [0.8, 1.4, 2, 2.6])
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        x = p.x + Math.sin(a) * d,
        z = p.z + Math.cos(a) * d;
      if (W.depth(x, z) > 0.06 && W.height(x, z) < Z.water.y + 0.02) return { tip: 'su', x, z };
    }
  return null;
}
export async function abdest(F, A, q) {
  const W = F.W,
    H = F.hero,
    N = S.nam;
  if (N.abd) {
    await A.say(null, 'Abdestin var. Dilersen doğruca namaza geçebilirsin.');
    return true;
  }
  const dn = N.abdN || 0,
    sad = q.tip === 'sad';
  let kendi = !!SET.oto,
    el = null,
    cb = null,
    y0 = 0,
    vaz = 0;
  const p0 = { x: F.p.x, z: F.p.z };
  if (dn >= 2 && !kendi) {
    const c = await A.ask(['Abdest al', 'Kendiliğinden alsın', 'Vazgeç']);
    if (c === 2) return false;
    kendi = c === 1;
  }
  let ux,
    uz,
    cx = q.x,
    cz = q.z;
  if (sad) {
    const a0 = Math.atan2(p0.x - cx, p0.z - cz),
      i = Math.round((a0 - q.ry) / (Math.PI / 4)),
      a = q.ry + (i * Math.PI) / 4;
    ux = Math.sin(a);
    uz = Math.cos(a);
  } else {
    const L = hyp(p0.x - cx, p0.z - cz) || 1;
    ux = (p0.x - cx) / L;
    uz = (p0.z - cz) / L;
  }
  const git = async (x, z, y) => {
    const a = F.p.clone(),
      t = Math.min(0.9, hyp(x - a.x, z - a.z) * 0.3 + 0.15);
    F.ry = Math.atan2(x - a.x, z - a.z);
    H.anim.speed = 0.4;
    await tween(t, k => {
      F.p.x = a.x + (x - a.x) * k;
      F.p.z = a.z + (z - a.z) * k;
      F.sabitY = y ?? W.height(F.p.x, F.p.z);
    });
  };
  if (sad) {
    await git(cx + ux * 3.1, cz + uz * 3.1, q.h + 0.06);
    await git(cx + ux * 2.12, cz + uz * 2.12, q.h + 0.06);
    y0 = q.h;
  } else {
    y0 = F.p.y;
  }
  F.ry = Math.atan2(-ux, -uz);
  H.rotation.y = F.ry;
  const px = F.p.x,
    pz = F.p.z,
    on = sad ? 't_' : '';
  const tx = uz,
    tz = -ux;
  let sd = 1;
  {
    const kol = s => {
      const X = px + ux * 2.1 + tx * 1.9 * s,
        Z = pz + uz * 2.1 + tz * 1.9 * s;
      let b = Math.max(0, W.height(X, Z) - y0 - 1);
      for (const c of W.cols) if (hyp(c.x - X, c.z - Z) < c.r + 0.5) b += 1;
      return b;
    };
    if (kol(-1) < kol(1)) sd = -1;
  }
  if (F.follow) F.folYer = { x: px + ux * 1.7 - tx * sd * 1.7, z: pz + uz * 1.7 - tz * sd * 1.7, ry: F.ry, otur: 1 };
  F.camFix = sad
    ? { p: V(px + ux * 0.12 + tx * 2.5 * sd, y0 + 1.35, pz + uz * 0.12 + tz * 2.5 * sd), l: V(px - ux * 0.02, y0 + 0.72, pz - uz * 0.02), k: 3.5 }
    : {
        p: V(
          px - ux * 0.7 + tx * 2.7 * sd,
          Math.max(y0 + 1.25, W.height(px - ux * 0.7 + tx * 2.7 * sd, pz - uz * 0.7 + tz * 2.7 * sd) + 0.7),
          pz - uz * 0.7 + tz * 2.7 * sd,
        ),
        l: V(px, y0 + 0.62, pz),
        k: 3.5,
      };
  H.anim.pose = on + 'dik';
  let poz = null,
    py = 0;
  F.tik = dt => {
    cb?.(dt);
    if (poz && r() < dt * 15)
      F.fx.emit({
        kind: 'drop',
        p: V(px - ux * 0.3, y0 + py + (sad ? 0.02 : 0), pz - uz * 0.3),
        r: 0.16,
        sp: [0.2, 0.7],
        v: [0, 0.2, 0],
        c: ['#dff6ff', '#9fdcf2'],
        s: [0.06, 0.14],
        life: 0.5,
        g: 6,
      });
  };
  const iz = f =>
    new Promise(res => {
      cb = dt => {
        const v = f(dt);
        if (v !== undefined) {
          cb = null;
          res(v);
        }
      };
    });
  try {
    const k = [],
      dz = ADIM.map((_, i) => i);
    if (dn > 0)
      for (let i = dz.length - 1; i > 0; i--) {
        const j = (r() * (i + 1)) | 0;
        [dz[i], dz[j]] = [dz[j], dz[i]];
      }
    const ust = h('b', ''),
      alt = h('span', ''),
      QU = [];
    let sira = 0;
    const bas = i => {
      if (sira >= ADIM.length || k[i].classList.contains('ok') || QU.includes(i)) return;
      const bek = sira + QU.length + (poz !== null || k.mesgul ? 1 : 0);
      if (i !== bek) {
        if (!k[i].classList.contains('sal')) {
          hata++;
          sfx('hayir');
          k[i].classList.add('sal');
          setTimeout(() => k[i].classList.remove('sal'), 400);
          if (bek < ADIM.length) alt.textContent = `Sırada: ${ADIM[bek][0]}`;
        }
        return;
      }
      QU.push(i);
      k[i].classList.add('se');
      sfx('tik');
    };
    let hata = 0;
    ADIM.forEach((a, i) => {
      k[i] = h('button', 'btn soft sm abk', h('i', '', icon('ok')), a[0]);
      k[i].addEventListener('pointerdown', () => bas(i));
    });
    el = h(
      'div',
      'abw',
      h('div', 'abt', ust, alt),
      h(
        'div',
        'abd',
        h(
          'div',
          'abg',
          dz.map(i => k[i]),
        ),
        h(
          'div',
          'row',
          btn('soft sm', 'Göster', () => {
            kendi = true;
          }),
          btn('soft sm', 'Vazgeç', () => {
            vaz = 1;
          }),
        ),
      ),
    );
    root().append(el);
    ust.textContent = 'Abdest';
    alt.textContent = 'Adımları sırasıyla seç.';
    window.__abdest = {
      get sira() {
        return sira;
      },
      bas,
    };
    for (sira = 0; sira < ADIM.length; sira++) {
      const a = ADIM[sira];
      k.forEach((b, i) => b.classList.toggle('sn', i === sira && (dn < 2 || kendi)));
      let t = 0;
      const v = await iz(dt => {
        t += dt;
        if (vaz) return 'vaz';
        if (kendi && t > 0.12) return 'ok';
        if (QU.length) return 'ok';
        if (t > 3.2) k[sira].classList.add('sn');
      });
      if (v === 'vaz') return false;
      if (QU.length) QU.shift();
      k.mesgul = 1;
      k[sira].classList.remove('sn', 'se');
      k[sira].classList.add('ok');
      ust.textContent = a[0];
      alt.textContent = H.anim.kadin && a[0] === 'Başı mesh' ? 'Örtünün altından, ıslak elle başın üstü bir kez mesh edilir.' : a[3];
      H.anim.pose = on + a[1] + (a[1] === 'ayak' && sira === 10 ? 'Sol' : '');
      if (a[2]) {
        py = a[2];
        poz = a[1];
        sfx('su');
      } else sfx('isilti', { g: 0.5 });
      const D = a[2] ? (kendi ? 0.75 : 1.05) : 0.8;
      t = 0;
      await iz(dt => {
        t += dt;
        if (t > D * (QU.length ? 0.7 : 1)) return 1;
      });
      poz = null;
      k.mesgul = 0;
    }
    H.anim.pose = on + 'duaA';
    ust.textContent = 'Abdestin tamam';
    alt.textContent = '"Temizlik imanın yarısıdır." (Müslim, Tahâret 1)';
    el.querySelector('.abg').remove();
    el.querySelector('.row').remove();
    sfx('nota2');
    buzz(20);
    F.fx.emit({ kind: 'star', n: 16, p: V(px, y0 + 0.9, pz), r: 0.5, sp: [0.3, 1], v: [0, 0.9, 0], c: ['#dff6ff', '#fff2c0'], s: [0.16, 0.34], life: [0.7, 1.3] });
    await wait(1.9);
    N.abd = 1;
    N.abdN = dn + 1;
    return true;
  } finally {
    window.__abdest = null;
    el?.remove();
    F.tik = null;
    H.anim.pose = null;
    F.folYer = null;
    if (F.follow) F.follow.a.visible = true;
    if (sad) {
      H.anim.pose = null;
      await git(cx + ux * 3.3, cz + uz * 3.3);
    }
    F.sabitY = null;
    F.p.y = W.height(F.p.x, F.p.z);
  }
}
