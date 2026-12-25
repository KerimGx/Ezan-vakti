// Gövde dili: bir hareket "öne eğil, çömel, kanadı aç" der; burası onu her iskelete kendi yoluyla uygular, basan ayakları yerde tutar
import { r, mv, sc, oku, S, C, cl, ss } from './kemik.js';
import { bacak, taban } from './bacak.js';
import { kanatAc } from './yaratik.js';
/** y, z, x: yer değiştirme (boya oranlı). pit: öne eğilme, don: dönme, yat: yana yatma, ez: ezilme (+) ya da uzama (-). bas, by, bz: baş.
 *  kol, yan, dir: kolların kalkması, açılması, dirsek; sagKol, sagYan, sagDir: yalnız sağ kol. on: sağ ön pençe. kan: kanat açısı. kuy, kuyS: kuyruk
 *  hv: havada olma (ayaklar toplanır). ark: arka ayakları öne uzatma. tit: titreme */
export const g = { goz: null, agiz: null };
const AD = [
  'x',
  'y',
  'z',
  'pit',
  'don',
  'yat',
  'ez',
  'bas',
  'by',
  'bz',
  'kol',
  'yan',
  'dir',
  'sagKol',
  'sagYan',
  'sagDir',
  'on',
  'kan',
  'kuy',
  'kuyS',
  'hv',
  'ark',
  'gog',
  'kulak',
];
export const sifirla = () => {
  for (let i = 0; i < AD.length; i++) g[AD[i]] = 0;
  g.goz = g.agiz = null;
  g.var = 0;
};
sifirla();
const sil = n => r(n, -oku(n), -oku(n, 1), -oku(n, 2));
/** ayakları dinlenme yerinde tutarak gövdeyi y kadar indirir/kaldırır, z kadar kaydırır. kal: ön ve arka ayakların yerden kesilmesi */
function basili(A, y, z, x, ph, pc, on, arka, rz) {
  const HB = A.HB,
    CB = A.CB,
    ch = C(ph),
    sh = S(ph),
    ct = C(ph + pc),
    st = S(ph + pc),
    gy = HB.y + y + CB.y * ch - CB.z * sh,
    gz = HB.z + z + CB.y * sh + CB.z * ch;
  for (const q of A.L) {
    let jy, jz, pit;
    if (q.gog) {
      const oy = q.hy - HB.y - CB.y,
        oz = q.hz - HB.z - CB.z;
      jy = gy + oy * ct - oz * st;
      jz = gz + oy * st + oz * ct;
      pit = ph + pc;
    } else {
      const oy = q.hy - HB.y,
        oz = q.hz - HB.z;
      jy = HB.y + y + oy * ch - oz * sh;
      jz = HB.z + z + oy * sh + oz * ch;
      pit = ph;
    }
    const k = q.on ? on : arka;
    if (k > 0.001) bacak(q, jy, jz, pit, taban(q, q.a * 0.5), q.fz, k, -rz * 0.8 - (cl(x, -0.1, 0.1) / Math.max(q.boy, 0.1)) * 0.9, 0);
    else q.a = 0;
  }
}
export function govde(A) {
  const P = A.plan,
    insan = P === 'human',
    b = insan ? 1 : 0.55 + A.uzun * 0.45,
    // kısa bacaklılar çömelirken yere gömülmesin
    y = (P === 'biped' || P === 'bird') && A.act !== 'faint' && !A.sleep ? Math.max(g.y * b, -0.6 * A.BL) : g.y * b,
    z = g.z * b,
    x = g.x * b;
  mv('root', x, y, z);
  if (g.ez) sc('root', 1 + g.ez * 0.16, 1 - g.ez * 0.24, 1 + g.ez * 0.16);
  if (g.don) r('root', 0, g.don);
  let ph = 0,
    pc = 0;
  if (P === 'quad' || P === 'hop') {
    ph = g.pit * (g.pit < 0 ? 0.85 : 0.6);
    pc = g.pit - ph;
    r('hips', ph, 0, g.yat);
    r('chest', pc);
    const kalkik = ss(0.22, 0.5, -g.pit),
      yer = 1 - g.hv,
      on = yer * (1 - kalkik);
    basili(A, y, z, x, ph, pc, on, yer, g.yat);
    // yerden kesilen ayaklar toplanır
    const t = 1 - on;
    for (const q of A.L) {
      if (q.on) {
        const s = q.yan < 0 ? g.on : g.on * 0.25;
        r(q.ad, (-0.55 - 0.25 * g.hv) * t - s * 1.5, 0, 0);
        r(q.ad2, (1.05 - 0.4 * g.hv) * t - s * 0.5);
        if (yer * (1 - t) > 0 && s) r(q.ad, 0, 0, 0);
      } else {
        r(q.ad, 0.55 * g.hv - g.ark * 1.7);
        r(q.ad2, 0.5 * g.hv * (1 - g.ark) - g.ark * 0.2);
      }
    }
  } else if (P === 'biped' || P === 'bird') {
    ph = g.pit * 0.55;
    pc = g.pit * 0.45;
    r('hips', ph, 0, g.yat);
    r('chest', pc);
    basili(A, y, z, x, ph, pc, 1 - g.hv, 1 - g.hv, g.yat);
    for (const q of A.L) {
      r(q.ad, -0.35 * g.hv + q.yan * 0.12 * g.hv - g.ark * 1.5);
      r(q.ad2, 0.75 * g.hv * (1 - g.ark));
    }
  } else if (insan) {
    ph = g.pit * 0.4;
    pc = g.pit * 0.6;
    r('hips', ph, 0, g.yat);
    r('chest', pc);
    if (Math.abs(y) > 0.004 || Math.abs(ph) > 0.01 || z || x || g.yat) {
      for (const q of [A.bl, A.br]) {
        const k = 1 - g.hv;
        sil(q.ad);
        sil(q.ad2);
        if (k > 0.001) bacak(q, q.hy + oku('root', 4), q.hz + z, ph, taban(q, q.a * 0.6), q.fz, k, -g.yat - (cl(oku('root', 3), -0.1, 0.1) / q.boy) * 0.9, 0);
        r(q.ad, (-0.5 - q.yan * 0.25) * g.hv);
        r(q.ad2, (0.95 + q.yan * 0.2) * g.hv);
      }
      if (A.etek) sc('etek', 1 + Math.max(0, -y) * 0.8 + g.hv * 0.1, 1 - Math.max(0, -y) * 1.1, 1 + Math.max(0, -y) * 2.4 + g.hv * 0.35);
    }
  } else if (P === 'serpent') {
    r('hips', g.pit * 0.12, 0, g.yat * 0.5);
    r('chest', g.pit * 0.55);
    r('neck', g.pit * 0.4);
  } else if (P === 'snail') {
    r('root', g.pit * 0.25, 0, g.yat);
    r('neck', g.pit * 0.6);
    r('chest', g.pit * 0.2);
  } else if (P === 'crab' || P === 'frog') {
    r('root', g.pit * 0.55, 0, g.yat);
    r('chest', g.pit * 0.3);
  } else {
    r('root', g.pit, 0, g.yat);
  }
  if (g.gog) sc('chest', 1 + g.gog, 1 + g.gog * 0.7, 1 + g.gog);
  // baş: boynu olan paylaşır
  const bo = A.ix.neck !== undefined ? 0.4 : 0;
  r('neck', g.bas * bo, g.by * bo);
  r('head', g.bas * (1 - bo) - (ph + pc) * (insan ? 0.55 : 0.35), g.by * (1 - bo), g.bz);
  if (g.kol || g.yan || g.dir || g.sagKol || g.sagYan || g.sagDir) {
    r('armL', -g.kol, 0, g.yan);
    r('armR', -g.kol - g.sagKol, 0, -g.yan - g.sagYan);
    r('armL2', -g.dir);
    r('armR2', -g.dir - g.sagDir);
  }
  if (g.on && P === 'crab') {
    r('armR', -g.on * 0.5, g.on * 0.5);
    r('armL', -g.on * 0.3, g.on * -0.4);
  }
  if (g.kan) {
    if (A.kd) kanatAc(A, g.kan * 0.95 - 0.1, cl(Math.abs(g.kan) * 1.6));
    else {
      r('wingL', 0, 0, g.kan);
      r('wingR', 0, 0, -g.kan);
      r('wingL2', 0, 0, g.kan * 0.35);
      r('wingR2', 0, 0, -g.kan * 0.35);
    }
  }
  if (g.kuy || g.kuyS) {
    const n = A.tails.length;
    for (let i = 0; i < n; i++) r(A.tails[i], g.kuy * (n > 2 ? 0.5 : 0.8), (g.kuyS * (0.6 + i * 0.3)) / (n > 2 ? 1.6 : 1));
  }
  if (g.kulak) {
    r('earL', g.kulak, 0, 0);
    r('earR', g.kulak, 0, 0);
  }
}
