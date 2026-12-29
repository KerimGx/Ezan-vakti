// Yenilenen ottomonlar: ince yontu + tüy bilgisi. İskelet (kemik adı ve yeri) eskisiyle aynıdır, bütün hareketler olduğu gibi çalışır.
// Her model ayrıca şunları taşır: m.kurk(p,n,parça,kemik,renk) → tüy boyu (m), m.doku[parça] → yüzey deseni, m.tarak → tüyün yattığı yön
import { v, hex } from '../sdf.mjs';
import { quad, biped, face, petal, spike, tail, mir, defs as ESKI } from '../creatures.mjs';
const S = Math.sin, C = Math.cos, PI = Math.PI, D = PI / 180, cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
import { Model } from '../sdf.mjs';
import { GOZ } from './gozler.mjs';
export const defs = {};
const def = (n, f) => { defs[n] = () => { const m = new Model(n); f(m); return m; }; };
const LEG = [['FL', 1, 1], ['FR', -1, 1], ['BL', 1, -1], ['BR', -1, -1]];
/** pati: üç parmak, aralarında ince yarık */
function pati(m, o, c, pad) { const { lw, lz, lr } = o, fr = o.fr || lr * 1.08; for (const [n, sx, sz] of LEG) { const w = lw * (sz < 0 ? 1.03 : 1) * sx, z = sz * lz; for (const t of [-1, 0, 1]) m.ball('leg' + n + '2', [w + t * fr * .56, fr * .5, z + .025 + fr * (t ? .86 : 1.02)], [fr * .4, fr * .44, fr * .5], c, { k: .008, cs: .004 }); if (pad) m.paint('ball', [[w, 0, z + .03], [fr, fr * .16, fr * 1.4]], pad, { soft: .004 }); } }
/** göz yuvası: gözün oturduğu hafif kabarık küre, kapanınca göz kapağı olur */
function gozYuva(m, hp, hr, o0, c) { const G = GOZ[m.name] || {}, o = { ...o0, ex: G.x || o0.ex, es: o0.es * (G.b || 1) }, [rx, ry, rz] = hr, ex = o.ex, ey = o.ey, R = (rx + ry + rz) / 3, z = Math.sqrt(1 - ex * ex - ey * ey); mir(s => m.ball('head', [hp[0] + ex * s * rx * .93, hp[1] + ey * ry * .96, hp[2] + z * rz * .9], [o.es * R * .74, o.es * R * .92, o.es * R * .5], c, { k: .028, cs: .01, rot: [0, s * 32, 0] })); }

// ================= KÖZ KUZUSU =================
def('kozkuzu', m => {
  const coal = '#5a4752', coal2 = '#5e4a56', cream = '#ffe2c2', cream2 = '#f6c79a', glow = '#ff8a2e', y = .4, L = .15, r = .2, hp = [0, .74, .3], hr = .235, P = { y, L, r, lw: .115, lz: .14, lr: .056, hp, hr };
  quad(m, { ...P, c: cream, leg: cream, foot: cream, shin: cream, neckR: .12 });
  // iki tırnaklı toynak
  m.part('toynak', { cell: .012 }); for (const [n, sx, sz] of LEG) { const w = P.lw * (sz < 0 ? 1.03 : 1) * sx, z = sz * P.lz + .012; for (const t of [-1, 1]) { m.ball('leg' + n + '2', [w + t * .03, .036, z + .022], [.034, .042, .062], '#4a3038', { k: .006, cs: .004, gl: .55 }); } m.box('leg' + n + '2', [w, -.03, z], [.2, .034, .2], .004, '#000', { neg: 1, k: .006 }); }
  // yün: iki halka büyük kıvrım, aralarında közün parladığı yarıklar
  m.part('koz', { cell: .02 }); m.ball('chest', [0, y + .03, L * .62], [r * 1.24, r * 1.2, r * 1.14], glow, { em: 1 }).ball('hips', [0, y + .02, -L * .75], [r * 1.24, r * 1.18, r * 1.24], glow, { em: 1 }).ball('chest', [0, y + .02, L + .06], [r * .98, r * 1.0, r * .8], glow, { em: 1 });
  m.part('yun', { cell: .013, ks: .03 }); m.kivrim = [];
  const top = (bone, c, d, q) => { m.ball(bone, c, q, coal, { k: .005, cs: .003 }); m.kivrim.push([c, v.norm(d), q]); };
  const sar = (bone, c, R, n, pr, a0, skip) => { for (let i = 0; i < n; i++) { const Y = 1 - 2 * (i + .5) / n, a = i * 2.39996 + a0, q = Math.sqrt(1 - Y * Y), d = [C(a) * q, Y, S(a) * q]; if (skip(d)) continue; top(bone, [c[0] + d[0] * R[0], c[1] + d[1] * R[1], c[2] + d[2] * R[2]], d, pr * (.86 + ((i * 37) % 10) / 34)); } };
  sar('chest', [0, y + .045, L * .72], [r * 1.22, r * 1.18, r * 1.12], 24, .084, .3, d => d[1] < -.74); sar('hips', [0, y + .035, -L * .82], [r * 1.22, r * 1.16, r * 1.22], 26, .086, 1.2, d => d[1] < -.74);
  for (const [a, b, q] of [[0, .62, .07], [.5, .34, .078], [-.5, .34, .078], [0, .02, .084], [.62, -.24, .078], [-.62, -.24, .078], [.02, -.6, .08], [.36, -.78, .066], [-.36, -.78, .066]]) { const c = Math.sqrt(Math.max(.1, 1 - a * a - b * b)); top('chest', [a * r * 1.0, y + .02 + b * r * 1.0, L + .05 + c * r * .84], [a, b, c], q); } // göğüs
  m.part('body'); m.cur.cell = .014; m.ball('head', hp, [hr * 1.0, hr * .97, hr * .98], cream, { k: .05 }); mir(s => m.ball('head', [s * hr * .42, hp[1] - hr * .36, hp[2] + hr * .5], [hr * .44, hr * .36, hr * .42], cream, { k: .05 })); // yanaklar
  m.ball('head', [0, hp[1] - hr * .3, hp[2] + hr * .82], [hr * .42, hr * .32, hr * .4], cream, { k: .07 }).ball('head', [0, hp[1] - hr * .58, hp[2] + hr * .72], [hr * .26, hr * .16, hr * .24], cream, { k: .04 });
  gozYuva(m, hp, [hr, hr * .97, hr * .98], { ex: .5, ey: .06, es: .47 }, cream);
  m.paint('ball', [[0, hp[1] - hr * .3, hp[2] + hr * 1.16], [hr * .3, hr * .22, hr * .24]], '#ffc9b0', { soft: .03 }); mir(s => m.paint('ball', [[s * hr * .8, hp[1] - hr * .28, hp[2] + hr * .6], [hr * .22, hr * .15, hr * .3]], '#ff9f80', { soft: .035 }));
  for (const [n, sx, sz] of LEG) m.paint('ball', [[sx * P.lw, .07, sz * P.lz], [.1, .07, .1]], cream2, { soft: .04 });
  mir((s, n) => { const b = [s * hr * .84, hp[1] + hr * .24, hp[2] - .02]; m.bone('ear' + n, 'head', [s * hr * .85, hp[1] + hr * .22, hp[2] - .02]); m.part('kulak', { cell: .012 }); const u = [s * hr * 1.72, hp[1] - hr * .16, hp[2] - .05]; m.cap('ear' + n, b, u, hr * .2, hr * .1, cream, { flat: [[S(20 * D) * s, C(20 * D), .35], .42], k: .02 }).cap('ear' + n, v.lerp(b, u, .5), u, hr * .27, hr * .09, cream, { flat: [[S(20 * D) * s, C(20 * D), .35], .38], k: .03 }); m.paint('cap', [v.add(v.lerp(b, u, .2), [0, -.02, .045]), v.add(u, [-s * .03, -.01, .04]), hr * .13, hr * .05], '#ffab94', { soft: .012 }); m.part('body'); });
  // alın yünü
  m.part('yun'); for (const [a, b, c, q] of [[0, 1.02, .18, .44], [.44, .9, .16, .36], [-.44, .9, .16, .36], [.2, .92, .5, .33], [-.2, .92, .5, .33], [.26, .98, -.24, .4], [-.26, .98, -.24, .4], [0, .72, -.6, .42], [.52, .66, -.3, .36], [-.52, .66, -.3, .36], [.4, .3, -.68, .38], [-.4, .3, -.68, .38]]) top('head', [a * hr, hp[1] + b * hr, hp[2] + c * hr], [a, b * .8, c], q * hr);
  for (const [a, b, q] of [[0, -.02, .05], [.07, .03, .045], [-.07, .03, .045]]) top('neck', [a, y + r * .9 + b, L * 1.25 + .1], [a * 4, .1, 1], q); // gerdan
  // alevler
  m.part('alev', { cell: .012 }); const alev = (b, p, sc, d) => { for (const [dx, dz, e, l, c] of [[0, 0, [0, 1, -.15], .2, '#ffd35c'], [.034, .012, [.4, 1, 0], .135, '#ff9a35'], [-.034, .012, [-.4, 1, 0], .145, '#ff9a35'], [0, -.036, [.1, 1, -.55], .14, '#ff7426']]) { const q = v.norm([e[0], e[1] * d[1], e[2] + d[2]]), a = [p[0] + dx * sc, p[1], p[2] + dz * sc]; m.cap(b, a, v.add(a, v.mul(q, l * .45 * sc)), .042 * sc, .032 * sc, c, { em: 1, k: .02, cs: .012 }).cap(b, v.add(a, v.mul(q, l * .45 * sc)), v.add(a, v.add(v.mul(q, l * sc), [dx * sc * .4, 0, .02 * sc])), .032 * sc, .005, '#fff0a0', { em: 1, k: .02, cs: .02 }); } };
  alev('head', [0, hp[1] + hr * 1.3, hp[2] + .02], .9, [0, 1, 0]); m.alevler = [[hp[1] + hr * 1.32, hp[2], .16], [y + .16, -.33, .1]];
  const ty = y + .1, tz = -L - r * .85; m.bone('tail1', 'hips', [0, ty, tz + .06]); m.part('yun'); top('tail1', [0, ty, tz - .015], [0, .3, -1], .078); m.part('alev'); alev('tail1', [0, ty + .055, tz - .05], .6, [0, .8, -.8]);
  // boynuzcuk: halkalı, ucu kor
  m.part('boynuz', { cell: .007 }); mir(s => { const a = [s * hr * .62, hp[1] + hr * .72, hp[2] + .02], e = v.add(a, [s * .055, .05, -.012]), u = v.add(e, [s * .02, .055, .004]); m.cap('head', a, e, .036, .028, '#7a4a3c', { k: .01, gl: .4 }).cap('head', e, u, .027, .008, '#ffab4a', { k: .012, cs: .02, em: .8, gl: .4 }); });
  // burun
  m.part('burun', { cell: .009 }); m.ball('head', [0, hp[1] - hr * .16, hp[2] + hr * 1.2], [.028, .019, .016], '#6a3540', { gl: 1 });
  m.part('body'); face(m, hp, hr, { ex: .5, ey: .06, es: .47, mp: [0, hp[1] - hr * .46, hp[2] + hr * 1.12], mn: [0, -.1, 1], mw: .58 });
  m.meta = { plan: 'quad', iris: '#e0561c', lid: cream, brow: 0, eye: 'round', yuz: 2 };
  m.doku = { yun: 'yun', body: 'kisa', kulak: 'kisa', toynak: 'boynuz', boynuz: 'halka', koz: 'kor', alev: 'alev', burun: 'burun' };
  m.kurk = (p, n, part) => (part === 'yun' ? .014 : part === 'kulak' ? .01 : part === 'body' ? .0095 * ss(.05, .1, p[1]) : 0);
});

// ================= SUVAN =================
def('suvan', m => {
  const W = '#fbf8f3', A = '#3fb7ca', A2 = '#a9e4e3', A3 = '#2391b3', y = .34, L = .14, r = .165, hp = [0, .68, .22], hr = .26, P = { y, L, r, lw: .095, lz: .13, lr: .055, hp, hr };
  m.cur.cell = .014; quad(m, { ...P, c: W, neckR: .1, foot: W }); pati(m, P, W, '#ffb9b4');
  const H = [hr * 1.06, hr * .93, hr * .95]; m.ball('head', hp, H, W, { k: .06 }); mir(s => m.ball('head', [s * hr * .56, hp[1] - hr * .34, hp[2] + hr * .36], [hr * .5, hr * .4, hr * .44], W, { k: .05 }).ball('head', [s * hr * .15, hp[1] - hr * .37, hp[2] + hr * .86], [hr * .19, hr * .155, hr * .17], W, { k: .022 }));
  m.ball('head', [0, hp[1] - hr * .55, hp[2] + hr * .74], [hr * .2, hr * .13, hr * .18], W, { k: .03 }).ball('head', [0, hp[1] - hr * .14, hp[2] + hr * .84], [hr * .14, hr * .2, hr * .16], W, { k: .05 });
  gozYuva(m, hp, H, { ex: .47, ey: -.02, es: .47 }, W);
  mir((s, n) => {
    const b = [s * hr * .62, hp[1] + hr * .62, hp[2] - .01]; m.bone('ear' + n, 'head', b); m.part('kulak', { cell: .012 });
    m.cap('ear' + n, [s * hr * .56, hp[1] + hr * .56, hp[2] - .012], [s * hr * .94, hp[1] + hr * 1.5, hp[2] - .03], hr * .4, .016, A, { flat: [[-s * .25, 0, 1], .42], cs: .03, c2: A3, grad: [[0, hp[1] + hr * .7, 0], [0, hp[1] + hr * 1.5, 0]] }); m.cap('ear' + n, [s * hr * .62, hp[1] + hr * .66, hp[2] + .05], [s * hr * .9, hp[1] + hr * 1.26, hp[2] + .02], hr * .24, .012, '#000', { neg: 1, flat: [[-s * .25, 0, 1], .4], k: .02 });
    m.paint('cap', [[s * hr * .62, hp[1] + hr * .66, hp[2] + .045], [s * hr * .9, hp[1] + hr * 1.24, hp[2] + .018], hr * .23, .02], '#ffc2bd', { soft: .012 });
    // yanak yüzgeçleri: ışınlı, ince, parlak
    m.part('yuzgec'); for (let i = 0; i < 3; i++) petal(m, 'head', [s * hr * .95, hp[1] - hr * (.06 + i * .2), hp[2] - hr * .02], [s, .5 - i * .45, -.28], hr * (.74 - i * .12), hr * .52, .35, A, { cf: t => t > .55 ? A2 : t > .25 ? A : A3, tip: 1, curve: .22 }); m.part('body');
    m.paint('ball', [[s * hr * .55, hp[1] + hr * .82, hp[2] + hr * .06], [hr * .46, hr * .48, hr * .66]], A, { soft: .014 }); m.paint('ball', [[s * hr * .84, hp[1] - hr * .3, hp[2] + hr * .5], [hr * .2, hr * .13, hr * .3]], '#ffb0b4', { soft: .035 });
  });
  // sırtta dalga lekesi, patilerde açık çorap
  m.tint((x, Y, z) => { const t = ss(y + .06 + .03 * S(z * 26), y + .1 + .03 * S(z * 26), Y) * ss(.17, .1, Math.abs(z + .04)) * (z < .2 ? 1 : 0); return t > .01 ? [...hex(A), t] : null; }, 'body');
  // göğüs köpüğü: tutam tutam
  m.part('body'); const fy = y + r * .62, fz = L + r * .74; for (const [a, l, q] of [[0, .15, 1], [.075, .125, .86], [-.075, .125, .86], [.135, .09, .7], [-.135, .09, .7]]) m.cap('chest', [a * .8, fy + .045 - Math.abs(a) * .1, fz - .012 - Math.abs(a) * .42], [a * 1.06, fy + .04 - l, fz + .012 - Math.abs(a) * .5], .056 * q, .012, W, { k: .022, cs: .02, c2: A2, grad: [[0, fy + .02, 0], [0, fy - .1, 0]] });
  // dalga kuyruk
  m.part('kuyruk', { cell: .015 }); const z0 = -L - r * .7, pts = [[0, y + .06, z0], [0, y + .1, z0 - .13], [0, y + .24, z0 - .215], [0, y + .4, z0 - .18], [0, y + .475, z0 - .05], [0, y + .42, z0 + .045]];
  tail(m, 'hips', pts, [.045, .06, .082, .1, .078, .045], [W, W, A2, A, A], { k: .04, cs: .035 }); m.cap('tail5', pts[5], [0, y + .36, z0 + .02], .045, .012, A2, { k: .04, cs: .035 }); for (const [a, b, q] of [[.02, .5, .034], [-.03, .47, .03], [.03, .42, .028], [-.015, .385, .024]]) m.ball('tail5', [a, y + b - .02, z0 + .04 - (.5 - b) * .1], q, W, { k: .012, cs: .006 });
  // bıyık
  m.part('biyik'); mir(s => { for (let i = 0; i < 3; i++) { const a = [s * hr * .27, hp[1] - hr * (.34 + i * .05), hp[2] + hr * .97], d = v.norm([s, .24 - i * .22, .02]); m.sheet('head', 2, 5, (u, t) => v.add(a, v.add(v.mul(d, t * .17), [0, (u - .5) * .0045 * (1.2 - t) - t * t * .03, -t * t * .03])), () => '#ffffff', { th: () => .0014 }); } });
  m.part('burun', { cell: .009 }); m.ball('head', [0, hp[1] - hr * .2, hp[2] + hr * 1.02], [.025, .016, .014], '#ff8f98', { gl: 1 });
  m.part('body'); face(m, hp, H, { ex: .47, ey: -.02, es: .47, mp: [0, hp[1] - hr * .5, hp[2] + hr * 1.0], mn: [0, -.1, 1], mw: .54 });
  m.meta = { plan: 'quad', iris: '#f2a01e', iris2: '#2f9df0', lid: W, mouth: 'cat', eye: 'round', yuz: 2 };
  m.doku = { body: 'tuy', kulak: 'kisa', yuzgec: 'yuzgec', kuyruk: 'tuy', biyik: 'duz', burun: 'burun' };
  m.kurk = (p, n, part, b) => (part === 'kuyruk' ? .034 : part === 'kulak' ? (n[2] > .35 ? .004 : .014) : part === 'body' ? lp(.006, b.startsWith('head') ? .021 + .017 * ss(.1, .2, Math.abs(p[0])) * ss(hp[1] + .05, hp[1] - .12, p[1]) : b.startsWith('leg') ? .015 : .025 + .014 * ss(.2, .27, p[2]), ss(.05, .14, p[1])) : 0);
});

// ================= FINDICIK =================
def('findicik', m => {
  const B = '#9c6741', B2 = '#75482b', CR = '#f6dcae', G = '#86b84a', G2 = '#cfe486', G3 = '#5d8f33', P = { y: .24, bh: .2, r: .19, hp: [0, .68, .03], hr: .27, lr: .075, ar: .058, al: .2, lw: .1 }, { hp, hr, y, bh, r } = P;
  m.cur.cell = .014; biped(m, { ...P, c: B, belly: CR, foot: B2, hand: B2 }); const H = [hr * 1.05, hr * .95, hr * .95];
  m.ball('head', hp, H, B, { k: .07 }); mir(s => m.ball('head', [s * hr * .6, hp[1] - hr * .34, hp[2] + hr * .3], [hr * .5, hr * .42, hr * .5], B, { k: .06 }).ball('head', [s * hr * .15, hp[1] - hr * .34, hp[2] + hr * .92], [hr * .24, hr * .2, hr * .22], CR, { k: .04, cs: .01 })); m.ball('head', [0, hp[1] - hr * .24, hp[2] + hr * .8], [hr * .4, hr * .32, hr * .34], CR, { k: .05, cs: .012 }).ball('head', [0, hp[1] - hr * .56, hp[2] + hr * .76], [hr * .24, hr * .14, hr * .2], CR, { k: .035, cs: .01 });
  gozYuva(m, hp, H, { ex: .44, ey: .06, es: .44 }, B);
  // ayak ve el parmakları, taban
  mir((s, n) => { const f = [s * .11, .075 * .7, .045]; for (const t of [-1, 0, 1]) m.ball('leg' + n + '2', [f[0] + t * .04, .045, f[2] + .092 - Math.abs(t) * .012], [.026, .03, .03], B2, { k: .009, cs: .005 }); const sh = [s * r * .92, y + bh * .72, 0], a = [s * .62, -.78, .22], ha = v.add(sh, v.mul(a, P.al + .05)); for (const t of [-1, 0, 1]) m.ball('arm' + n + '2', v.add(ha, [s * .008, -.012, t * .03 + .008]), [.022, .024, .02], B2, { k: .008, cs: .005 });
    const b = [s * hr * .74, hp[1] + hr * .68, hp[2] - .02]; m.bone('ear' + n, 'head', b); m.ball('ear' + n, v.add(b, [s * .03, .03, 0]), [hr * .35, hr * .35, hr * .2], B, { k: .035 }).ball('ear' + n, v.add(b, [s * .034, .034, hr * .21]), [hr * .21, hr * .21, hr * .13], '#000', { neg: 1, k: .03 }); m.paint('ball', [v.add(b, [s * .033, .032, hr * .16]), [hr * .22, hr * .22, hr * .16]], '#f0bd90', { soft: .012 });
    m.paint('ball', [[s * hr * .46, hp[1] + hr * .52, hp[2] + hr * .75], [hr * .16, hr * .09, hr * .25]], CR, { soft: .012 }); m.paint('ball', [[s * hr * .86, hp[1] - hr * .24, hp[2] + hr * .55], [hr * .2, hr * .14, hr * .3]], '#ef8f6c', { soft: .035 }); });
  m.paint('ball', [[0, hp[1] + hr * .8, hp[2] - hr * .2], [hr * .5, hr * .5, hr * .9]], B2, { soft: .06 }); m.paint('ball', [[0, y + bh * .5, -r], [r * .7, bh * .9, r * .5]], B2, { soft: .07 });
  // çotanak yaka: iki sıra, damarlı, kenarı dişli yaprak
  m.part('yaprak'); const ny = y + bh * .98, nr = r * .78; for (let k = 0; k < 2; k++) { const N = 9; for (let i = 0; i < N; i++) { const a = (i + k * .5) / N * 2 * PI, q = 1 - k * .16; m.leaf('chest', [S(a) * nr * .6, ny + .012 + k * .014, C(a) * nr * .58], [S(a), -.5 + k * .34, C(a)], nr * 1.12 * q, .15 * q, .3, G, { cf: t => t > .72 ? G2 : t < .25 ? G3 : G, tip: 1.1, curve: -.28 }); } }
  // fındık
  m.part('findik', { cell: .01 }); const hy = hp[1] + hr * .92; m.ball('head', [0, hy + .062, hp[2] - .02], [.076, .084, .074], '#b8743a', { gl: .75 }).cap('head', [0, hy + .128, hp[2] - .02], [0, hy + .172, hp[2] - .018], .022, .004, '#8d5426', { k: .035, gl: .5 }); m.paint('ball', [[0, hy - .004, hp[2] - .02], [.1, .04, .1]], '#e8c792', { soft: .008 });
  m.part('yaprak'); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI + .3, u = i % 2; m.leaf('head', [S(a) * .03, hy - .012, hp[2] - .02 + C(a) * .03], [S(a), u ? .35 : .85, C(a)], u ? .16 : .13, .1, .3, G, { cf: t => t > .72 ? G2 : t < .25 ? G3 : G, tip: 1, curve: u ? -.35 : .1 }); }
  m.bone('tail1', 'hips', [0, y, -r]); m.part('body'); m.ball('tail1', [0, y + .02, -r * 1.05], r * .34, B, { k: .03 });
  m.part('burun', { cell: .009 }); m.ball('head', [0, hp[1] - hr * .14, hp[2] + hr * 1.12], [.036, .026, .02], '#3d2620', { gl: 1 });
  m.part('body'); face(m, hp, H, { ex: .44, ey: .06, es: .44, mp: [0, hp[1] - hr * .47, hp[2] + hr * 1.1], mn: [0, -.12, 1], mw: .56 });
  m.meta = { plan: 'biped', iris: '#5d9a2c', lid: B, nose: '#4a2f24', eye: 'round', yuz: 2 };
  m.doku = { body: 'tuy', yaprak: 'yaprak', findik: 'findik', burun: 'burun' };
  m.kurk = (p, n, part, b, c) => (part !== 'body' ? 0 : b.startsWith('ear') ? (n[2] > .5 && c[2] > .4 ? .005 : .02) : b.startsWith('leg') || b.startsWith('arm') ? .02 * ss(.03, .1, p[1]) + (p[1] > .1 ? 0 : -.0) : b.startsWith('head') ? lp(.028, .009, ss(hp[2] + hr * .7, hp[2] + hr * .95, p[2])) + .012 * ss(.17, .26, Math.abs(p[0])) : b.startsWith('tail') ? .036 : c[2] > .55 ? .023 : .032);
});

// ================= KARETTA =================
def('karetta', m => {
  const F = '#4fb8b0', F2 = '#f3ecca', F3 = '#2b8289', y = .42; m.cur.cell = .014; m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y, .18]).bone('neck', 'chest', [0, y + .03, .34]).bone('head', 'neck', [0, y + .06, .44]).bone('shell', 'hips', [0, y, 0]).bone('tail1', 'hips', [0, y - .02, -.4]);
  const hp = [0, y + .11, .56], H = [.2, .18, .195];
  m.ball('hips', [0, y - .03, 0], [.31, .13, .4], F2, { k: .06 }).cap('neck', [0, y, .32], [0, y + .06, .46], .11, .1, F, { k: .06 }).ball('head', hp, H, F, { k: .06 }); mir(s => m.ball('head', [s * .1, hp[1] - .06, hp[2] + .07], [.1, .08, .11], F, { k: .05 })); m.ball('head', [0, hp[1] - .05, hp[2] + .15], [.09, .066, .075], F, { k: .05 });
  gozYuva(m, hp, H, { ex: .56, ey: .12, es: .54 }, F); m.cap('tail1', [0, y - .02, -.36], [0, y - .03, -.5], .05, .012, F, { k: .04 });
  m.paint('ball', [[0, hp[1] - .15, hp[2] + .06], [.16, .075, .2]], F2, { soft: .03 }); mir(s => m.paint('ball', [[s * .165, hp[1] - .05, hp[2] + .1], [.045, .03, .06]], '#ff9d8f', { soft: .025 }));
  mir((s, n) => { m.bone('legF' + n, 'chest', [s * .25, y - .02, .22]).bone('legF' + n + '2', 'legF' + n, [s * .46, y - .04, .16]).bone('legB' + n, 'hips', [s * .22, y - .03, -.28]); const f = q => ({ k: .05, flat: [[0, 1, 0], q] }); m.cap('legF' + n, [s * .24, y - .02, .22], [s * .46, y - .04, .18], .085, .105, F, f(.42)).cap('legF' + n + '2', [s * .46, y - .04, .18], [s * .66, y - .06, .04], .105, .075, F, f(.34)).cap('legF' + n + '2', [s * .66, y - .06, .04], [s * .78, y - .085, -.14], .075, .02, F, f(.32)).cap('legB' + n, [s * .22, y - .03, -.27], [s * .4, y - .06, -.42], .075, .07, F, f(.4)); });
  // kabuk: altı pullu halka, üstünde traverten basamakları
  m.part('kabuk', { cell: .013 }); const c0 = [0, y + .03, -.02]; m.ball('shell', c0, [.365, .205, .435], '#d9b98a', { k: .02 }); m.box('shell', [0, y - .2, 0], [.6, .205, .7], .01, '#000', { neg: 1, k: .02 });
  m.part('kenar', { cell: .012 }); for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * 2 * PI, d = [S(a), 0, C(a)]; m.ball('shell', [d[0] * .368, y + .012, -.02 + d[2] * .44], [.05, .03, .05], i % 2 ? '#c89a62' : '#e6cfa0', { k: .006, cs: .004, gl: .35, rot: [0, a / D, 0] }); }
  const ter = [[0, .198, -.035, .25, .285], [0, .245, -.05, .186, .212], [0, .292, -.065, .126, .143], [0, .336, -.075, .068, .078]]; m.part('tas', { cell: .0125 }); for (const [x, h, z, a, b] of ter) { m.ball('shell', [x, y + h - .045, z], [a, .075, b], '#fbf6ea', { k: .01, cs: .02 }); const N = Math.round(a * 175); for (let i = 0; i < N; i++) { const t = i / N * 2 * PI + h * 9; m.ball('shell', [x + S(t) * a * .95, y + h - .022 - (i % 3) * .008, z + C(t) * b * .95], [.021, .034 + (i % 3) * .008, .021], '#fff8ea', { k: .014, cs: .01 }); } m.ball('shell', [x, y + h + .034, z], [a * .88, .038, b * .88], '#000', { neg: 1, k: .005 }); }
  m.part('kaynak', { cell: .012 }); for (const [x, h, z, a, b] of ter) { const N = Math.round(a * 120); for (let i = 0; i < N; i++) { const t = i / N * 2 * PI; m.ball('shell', [x + S(t) * a * .99, y + h + .002, z + C(t) * b * .99], [.022 + .004 * S(t * 7), .017, .022 + .004 * S(t * 5)], '#fffaf0', { k: .014, cs: .01 }); } }
  m.part('su'); for (const [x, h, z, a, b] of ter) m.sheet('shell', 4, 25, (u, t) => [x + S(t * 2 * PI) * a * u, y + h + .006, z + C(t * 2 * PI) * b * u], () => '#35c4dc', { th: () => .004, gl: 1, em: .16 });
  // mercanlar: çatallı, uçları açık renk
  m.part('mercan', { cell: .01 }); const dal = (p, d, L, r0, c, n, sd) => { const u = v.add(p, v.mul(d, L)); m.cap('shell', p, u, r0, r0 * .8, c, { k: .008, cs: .012, c2: '#fff0e4', grad: [[0, y + .2, 0], [0, y + .42, 0]] }); if (n > 0) for (const s of [-1, 1]) dal(u, v.norm([d[0] + s * .62 * C(sd), d[1] + .12, d[2] + s * .62 * S(sd)]), L * .74, r0 * .78, c, n - 1, sd + 1.3); };
  dal([.24, y + .1, .15], [.25, 1, .1], .075, .021, '#ff6f6a', 2, .3); dal([-.26, y + .09, -.1], [-.3, 1, -.05], .08, .022, '#ffa04a', 2, 1.1); dal([.17, y + .09, -.3], [.15, 1, -.3], .066, .019, '#ff86b8', 2, 2.0); dal([-.17, y + .1, .24], [-.12, 1, .3], .05, .017, '#c58cff', 1, .8);
  m.part('body'); face(m, hp, H, { ex: .56, ey: .12, es: .54, mp: [0, hp[1] - .085, hp[2] + .22], mn: [0, -.15, 1], mw: .5 }); m.meta = { plan: 'swim', iris: '#1d7f9f', lid: F, eye: 'round', yuz: 2 };
  m.doku = { body: 'pul', kabuk: 'kabuk', kenar: 'boynuz', tas: 'tas', kaynak: 'tas', su: 'su', mercan: 'mercan' }; m.pulRenk = [F, F3, F2]; m.kurk = () => 0;
});
// iskelet denetimi: kemik adları ve yerleri eskisiyle aynı mı
export function iskeletAyni(ad) { const a = ESKI[ad]().bones, b = defs[ad]().bones, f = []; if (a.length !== b.length) f.push(`${a.length} / ${b.length} kemik`); for (const x of a) { const y = b.find(q => q.name === x.name); if (!y) f.push('eksik ' + x.name); else { const d = Math.hypot(...x.pos.map((c, i) => c - y.pos[i])); if (d > .03) f.push(x.name + ' ' + d.toFixed(3)); } } return f; }
