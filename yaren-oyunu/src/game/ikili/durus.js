// İki kişilik duruşlar: çak, sarıl, el ele, tokalaş, dans, kartopu, birlikte fotoğraf
import * as THREE from 'three';
import { G, tween, wait } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { btn, h, icon, root } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { sfx } from '../../audio.js';
import { dostVer, gunDefteri } from './dostluk.js';
import { V, hyp, sayi } from './cekirdek.js';
import { Geo, kivilcim, parca, toz } from './arac.js';
import { fotoCek } from './foto.js';
/** yuz: karşı karşıya; ara: iki kişinin arası; anim: bir kerelik; sn: duruşun süresi */
export const DURUS = {
  cak: { n: 'Çak', ic: 'el', s: 'Çakalım mı?', yuz: 1, ara: 0.62, anim: 'cak', bekle: 'cak', sn: 1.1 },
  saril: { n: 'Sarıl', ic: 'kalp', s: 'Sarılalım mı?', yuz: 1, ara: 0.42, poz: 'saril', sn: 2.6 },
  tokalas: { n: 'Tokalaş', ic: 'dost', s: 'Tokalaşalım mı?', yuz: 1, ara: 0.68, poz: 'tokalas', sn: 2.4 },
  elele: { n: 'El ele', ic: 'dost', s: 'El ele tutuşalım mı?', ara: 0.53, poz: 'elele', sn: 3.4 },
  dans: { n: 'Dans', ic: 'nota', s: 'Dans edelim mi?', ara: 1.15, poz: 'dans', sn: 4.5 },
  foto: { n: 'Fotoğraf', ic: 'goz', s: 'Birlikte fotoğraf çekilelim mi?', ara: 0.53, poz: 'elele', sn: 3.2, foto: 1 },
};
let kart = null,
  sure = 0; // yeni istek arası
/** iki kahraman yerini alıp duruşa geçer. ben: 0 isteyen, 1 kabul eden; a: isteyenden ötekine yön */
export async function durusOyna(A, k, x, z, a, ben, o = {}) {
  const D = DURUS[k],
    H = F.hero,
    q = A.gor;
  if (!D || !H || A.drsS) return;
  A.drsS = 1;
  F.busy++;
  F.hud?.stop();
  const s = ben ? 1 : -1,
    d = (D.ara / 2) * s,
    bx = x + Math.sin(a) * d,
    bz = z + Math.cos(a) * d,
    ex = x - Math.sin(a) * d,
    ez = z - Math.cos(a) * d,
    bak = a + Math.PI / 2, // yan yana dururken ikisi de buraya bakar
    ry = D.yuz ? (ben ? a + Math.PI : a) : bak,
    ery = D.yuz ? (ben ? a : a + Math.PI) : bak,
    // sol el arkadaştaysa 1
    yan = D.yuz ? 1 : (ex - bx) * Math.cos(ry) - (ez - bz) * Math.sin(ry) > 0 ? 1 : -1,
    p0 = { x: F.p.x, z: F.p.z },
    eski = F.camFix,
    folE = F.folYer,
    ka = D.yuz ? a + Math.PI / 2 : bak + 0.25, // kameranın yönü
    yaren = (px, pz, w) => ({ x: px + Math.sin(a) * w * 0.95 - Math.sin(ka) * 0.55, z: pz + Math.cos(a) * w * 0.95 - Math.cos(ka) * 0.55, ry: ka }),
    sab = A.sabit;
  let dy = ry - F.ry;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  const r0 = F.ry;
  try {
    if (!o.kam) {
      const kr = D.foto ? 2.9 : 3.3,
        kx = x + Math.sin(ka) * kr,
        kz = z + Math.cos(ka) * kr;
      F.camFix = { p: V(kx, Math.max(F.p.y + 1.35, F.W.height(kx, kz) + 0.7), kz), l: V(x, F.p.y + 0.82, z), k: 5 };
    }
    root().classList.add('fotoda');
    if (F.follow) F.folYer = yaren(bx, bz, s);
    A.sabit = { x: ex, z: ez, ry: ery, pose: D.bekle || null, fol: yaren(ex, ez, -s) };
    await tween(0.4, k => {
      F.p.x = p0.x + (bx - p0.x) * k;
      F.p.z = p0.z + (bz - p0.z) * k;
      F.p.y = F.W.height(F.p.x, F.p.z);
      F.ry = H.rotation.y = r0 + dy * k;
    });
    H.anim.yan = yan;
    if (q?.a) q.a.anim.yan = D.yuz ? 1 : -yan;
    if (D.anim) {
      H.anim.pose = D.bekle;
      await wait(ben ? 0.35 : 0.2);
      H.anim.pose = null;
      A.sabit && (A.sabit.pose = null);
      H.anim.play(D.anim);
      A.gor?.a.anim.play(D.anim);
      await wait(0.36);
      sfx('tik', { r: 1.4 });
      kivilcim(x, F.p.y + 0.98, z, ['#ffe27a', '#ffffff'], 14, { sp: [1, 2.6] });
      await wait(D.sn - 0.36);
    } else {
      H.anim.pose = D.poz;
      A.sabit.pose = D.poz;
      await wait(0.5);
      if (!D.foto) kivilcim(x, F.p.y + 1.3, z, k === 'dans' ? ['#ffd15c', '#8ff0e0'] : ['#ff8fb0', '#ffd0dc'], 12, { sp: [0.4, 1.2] });
      if (D.foto) {
        for (const n of [3, 2, 1]) {
          const e = h('div', 'etb', String(n));
          root().append(e);
          sfx('tik');
          await wait(0.7);
          e.remove();
        }
        sfx('isik');
        await fotoCek(A, o);
      } else await wait(D.sn - 0.5);
    }
  } finally {
    if (F.hero === H) H.anim.pose = null;
    root().classList.remove('fotoda');
    F.folYer = folE || null;
    A.sabit = sab || null;
    F.camFix = eski || null;
    F.busy--;
    A.drsS = 0;
  }
  if (!o.kam) {
    const g = gunDefteri();
    g.il = g.il || {};
    if (!g.il['d_' + k]) dostVer(3, 'd_' + k); // her duruşun günlük küçük payı
  }
}
const uygun = A => A.bagli && F.p && !F.binek && !F.kayik && !F.busy && !A.et && !A.drsS && !A.mesgul;
/** arkadaşa duruş öner */
export function durusIste(A, k) {
  window.__menuClose?.();
  if (k === 'kartopu') return kartopuAt(A);
  if (!A.yakin(14)) return toast(`${A.ad} yakınında değil.`, icon('dost'), 'hayir');
  if (F.binek || F.kayik) return toast('Önce in, sonra birlikte.', icon('dost'), 'hayir');
  if (G.t < sure) return;
  sure = G.t + 2.5;
  A.drsK = k;
  A.drsT = Date.now() + 12000;
  A.yolla({ t: 'drs', k });
  toast(`${A.ad} bekleniyor: ${DURUS[k].n}`, icon(DURUS[k].ic), null);
}
const kapat = () => {
  kart?.remove();
  kart = null;
};
function kartopuAt(A) {
  if (G.t < sure || A.et || F.busy || !A.yakin(18) || !A.gor) return;
  sure = G.t + 1.3;
  const e = A.gor.p;
  F.ry = F.hero.rotation.y = Math.atan2(e.x - F.p.x, e.z - F.p.z);
  A.yolla({ t: 'drs', k: 'kartopu' });
  top(F.hero, () => A.gor?.p, F.W.Z.snow);
}
/** elden çıkan topun uçuşu */
async function top(kim, hedef, kar) {
  const W = F.W;
  kim.anim.play('kartopu');
  await wait(0.34);
  if (F.W !== W) return;
  const m = parca(new Geo().blob(0, 0, 0, 0.13, kar ? '#ffffff' : '#ffe27a', { seg: 9, am: 0, em: kar ? 0.1 : 0.9 })),
    p0 = kim.position.clone().add(new THREE.Vector3(0, 1, 0)),
    son = p0.clone();
  W.scene.add(m);
  sfx('at', { g: 0.6 });
  await tween(
    0.5,
    k => {
      const q = hedef();
      if (q) son.set(q.x, q.y + 0.75, q.z);
      m.position.lerpVectors(p0, son, k);
      m.position.y += Math.sin(k * Math.PI) * 0.9;
    },
    k => k,
  );
  W.scene.remove(m);
  m.geometry.dispose();
  if (F.W !== W) return;
  toz(son.x, son.y, son.z, kar ? '#ffffff' : '#ffe9a0', 10);
  kivilcim(son.x, son.y, son.z, kar ? ['#ffffff', '#dff4ff'] : ['#ffe27a', '#ffffff'], 10);
  sfx('dus', { g: 0.5 });
}
export function durusKur(A) {
  A.durusIste = k => durusIste(A, k);
  A.dinle.drs = m => {
    const k = typeof m.k === 'string' ? m.k : '';
    if (k === 'kartopu') {
      if (G.t < (A.drsG || 0) || !A.gor || !F.p || A.et) return;
      A.drsG = G.t + 1;
      top(A.gor.a, () => F.p, F.W.Z.snow);
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(DURUS, k) || kart) return;
    if (!uygun(A) || !A.yakin(18)) return A.yolla({ t: 'drsN' });
    const D = DURUS[k],
      t = setTimeout(() => {
        kapat();
      }, 9000);
    kart = h(
      'div',
      'drk',
      icon(D.ic),
      h('b', '', `${A.ad}: ${D.s}`),
      btn('gold sm', 'Olur', () => {
        clearTimeout(t);
        kapat();
        if (!uygun(A) || !A.gor || !A.yakin(20)) return A.yolla({ t: 'drsN' });
        const e = A.gor.p,
          d = hyp(e.x - F.p.x, e.z - F.p.z),
          a = d > 0.1 ? Math.atan2(F.p.x - e.x, F.p.z - e.z) : F.ry,
          y = F.W.height(F.p.x, F.p.z);
        let x = (e.x + F.p.x) / 2,
          z = (e.z + F.p.z) / 2;
        /* ortası uygun değilse benim yanımda */ if (!F.W.free(x, z, 0.4) || !F.W.walkable(x, z, y) || Math.abs(F.W.height(x, z) - y) > 0.5) {
          x = F.p.x;
          z = F.p.z;
        }
        A.yolla({ t: 'drsE', k, x: +x.toFixed(2), z: +z.toFixed(2), a: +a.toFixed(3) });
        durusOyna(A, k, x, z, a, 1);
      }),
      btn('soft sm', 'Sonra', () => {
        clearTimeout(t);
        kapat();
        A.yolla({ t: 'drsN' });
      }),
    );
    root().append(kart);
    sfx('unlem');
  };
  A.dinle.drsN = () => {
    if (!A.drsK) return;
    A.drsK = null;
    toast(`${A.ad} şu an uygun değil.`, icon('dost'), null);
  };
  A.dinle.drsE = m => {
    const k = A.drsK;
    if (!k || m.k !== k || Date.now() > A.drsT || !uygun(A)) return;
    A.drsK = null;
    const x = sayi(m.x, -200, 200, NaN),
      z = sayi(m.z, -200, 200, NaN);
    if (!(hyp(x - F.p.x, z - F.p.z) < 22)) return;
    durusOyna(A, k, x, z, sayi(m.a, -10, 10, 0), 0);
  };
}
/** "Birlikte" sayfasındaki duruş düğmeleri */
export const durusDugme = A =>
  A.E && !A.et && A.yakin(14) ? [...Object.entries(DURUS).map(([k, D]) => [D.n, D.ic, () => durusIste(A, k)]), ['Kartopu', 'buz', () => durusIste(A, 'kartopu')]] : [];
