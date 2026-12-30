// Fındıcık: tepesinde cilalı fındık, boynunda taze yapraktan yaka taşıyan tombul ayı yavrusu
import * as THREE from 'three';
import { ag, iki, ss, lp, v } from '../yontu.js';
import { govdeMat, R, parlak } from '../malzeme.js';
import { Yigin, cerceve, boru } from '../parcalar.js';
const hp = [0, 0.63, 0.015],
  hr = 0.235,
  KAH = '#a8683a',
  KOY = '#6e3f22',
  ACIK = '#f7ddb0';
/** yaprak: iki yana kabaran, ortası oluklu, dişli kenarlı */
export function yaprak(Y, a, d, n, uz, en, bag, o = {}) {
  const [, w] = cerceve(v.n(n), d),
    N = v.n(v.x(w, v.n(d)));
  if (v.d(N, n) < 0) N.forEach((_, i) => (N[i] = -N[i]));
  Y.agla(
    16,
    10,
    (u, t) => {
      const q = (t - 0.5) * 2,
        g = en * Math.pow(Math.sin(Math.PI * Math.pow(u * 0.97 + 0.03, 0.75)), 0.85) * (1 + 0.1 * (((u * 9) % 1) - 0.5) * Math.abs(q)),
        b = (o.kiv ?? 0.3) * uz * u * u,
        oy = Math.abs(q) * g * 0.35 * (1 - u * 0.4) + 0.05 * g * Math.sin(u * 28) * q * q;
      return { p: [0, 1, 2].map(k => a[k] + d[k] * uz * u + w[k] * q * g + N[k] * (oy - b)), ek: [0, u, q, o.ton || 0], ao: lp(0.5, 1, Math.min(1, u * 2)) };
    },
    bag,
  );
}
export const yaprakMat = (o = {}) => {
  const m = govdeMat({
    puruz: 0.55,
    rim: '#e6ffb0',
    rimK: 0.5,
    renk: `vec3 renk(vec3 p,vec3 n){ float u=vTr.x,q=vTr.y; vec3 c=mix(${R(o.a || '#3f8a2c')},${R(o.b || '#9bd04e')},smoothstep(.1,1.,u)*.65+vTr.z*.35); float or=1.-smoothstep(.03,.09,abs(q)); float da=smoothstep(.78,.98,sin((u-abs(q)*.28)*38.)*.5+.5)*(1.-smoothstep(.75,1.,abs(q))); c=mix(c,${R(o.d || '#d6ee9a')},max(or*.7,da*.35)); return c*(.9+.2*gur(p*70.))*(gl_FrontFacing?1.:.8); }`,
    yuk: `float yuk(vec3 p,vec3 n){ float u=vTr.x,q=vTr.y; return -.004*(1.-smoothstep(.0,.1,abs(q)))-.0022*smoothstep(.7,1.,sin((u-abs(q)*.28)*38.)*.5+.5); }`,
    isi: `vec3 isi(vec3 p,vec3 n){ return ${R(o.b || '#9bd04e')}*.07; }`,
  });
  m.side = THREE.DoubleSide;
  return m;
};
export default {
  ad: 'findicik',
  isim: 'Fındıcık',
  boy: 1.05,
  en: 0.42,
  meta: { plan: 'biped' },
  iskelet(S) {
    S.kemik('hips', 'root', [0, 0.23, 0]).kemik('chest', 'hips', [0, 0.33, 0]).kemik('neck', 'chest', [0, 0.43, 0.005]).kemik('head', 'neck', [0, 0.49, 0.01]);
    iki((s, n) =>
      S.kemik('leg' + n, 'hips', [s * 0.095, 0.17, 0])
        .kemik('leg' + n + '2', 'leg' + n, [s * 0.1, 0.1, 0.01])
        .kemik('arm' + n, 'chest', [s * 0.155, 0.385, 0.01])
        .kemik('arm' + n + '2', 'arm' + n, [s * 0.235, 0.3, 0.035])
        .kemik('ear' + n, 'head', [s * hr * 0.76, hp[1] + hr * 0.72, 0]),
    );
    S.kemik('tail1', 'hips', [0, 0.23, -0.17]);
  },
  kur(A) {
    const G = A.parca(0.05);
    G.top('hips', [0, 0.215, 0.005], [0.178, 0.15, 0.165], { k: 0.08 })
      .top('chest', [0, 0.34, 0], [0.145, 0.145, 0.132], { k: 0.1 })
      .top('hips', [0, 0.235, 0.075], [0.135, 0.125, 0.115], { k: 0.06 });
    G.kap('neck', [0, 0.41, 0], [0, 0.5, 0.01], 0.11, 0.11, { k: 0.06 });
    G.top('head', hp, [hr * 1.06, hr * 0.94, hr * 0.94], { k: 0.05 });
    iki(s => G.top('head', [s * hr * 0.6, hp[1] - hr * 0.36, hp[2] + hr * 0.3], [hr * 0.5, hr * 0.4, hr * 0.46], { k: 0.06 }));
    G.top('head', [0, hp[1] - hr * 0.34, hp[2] + hr * 0.82], [hr * 0.37, hr * 0.28, hr * 0.33], { k: 0.04 }).top(
      'head',
      [0, hp[1] - hr * 0.55, hp[2] + hr * 0.7],
      [hr * 0.24, hr * 0.13, hr * 0.22],
      { k: 0.03 },
    );
    iki(s => G.top('head', [s * hr * 0.44, hp[1] - hr * 0.03, hp[2] + hr * 1.0], [hr * 0.22, hr * 0.23, hr * 0.12], { oy: 1, k: 0.05 }));
    iki((s, n) => {
      const e = [s * hr * 0.8, hp[1] + hr * 0.78, 0];
      G.top('ear' + n, e, [0.082, 0.082, 0.05], { k: 0.03, d: [0, s * 0.35, 0] }).top('ear' + n, v.a(e, [-s * 0.002, -0.004, 0.056]), [0.05, 0.05, 0.03], {
        k: 0.02,
        oy: 1,
      });
      G.kap('arm' + n, [s * 0.13, 0.385, 0.005], [s * 0.225, 0.305, 0.03], 0.062, 0.058, { k: 0.04 }).kap(
        'arm' + n + '2',
        [s * 0.225, 0.305, 0.03],
        [s * 0.262, 0.225, 0.065],
        0.058,
        0.061,
        { k: 0.04 },
      );
      G.top('leg' + n, [s * 0.098, 0.145, 0.01], [0.082, 0.09, 0.085], { k: 0.05 }).top('leg' + n + '2', [s * 0.104, 0.052, 0.035], [0.073, 0.054, 0.092], { k: 0.035 });
      for (const t of [-1, 0, 1]) G.top('leg' + n + '2', [s * 0.104 + t * 0.038, 0.043, 0.107 - Math.abs(t) * 0.012], [0.026, 0.028, 0.028], { k: 0.014 });
    });
    G.top('tail1', [0, 0.235, -0.172], [0.05, 0.05, 0.05], { k: 0.03 });
    const goz = [hr * 0.44, hp[1] - hr * 0.04];
    A.govde(
      G,
      {
        hucre: 0.0145,
        tuy: (p, n, b) => {
          const ax = Math.abs(p[0]);
          if (b === 'head') {
            let t = lp(0.024, 0.036, ss(0.15, 0.25, ax) * ss(hp[1] + 0.05, hp[1] - 0.08, p[1]));
            if (p[2] > hp[2]) t *= ss(0.045, 0.095, Math.hypot(ax - goz[0], p[1] - goz[1]));
            if (p[2] > hp[2] + hr * 0.6) t = Math.min(t, lp(0.0045, 0.02, ss(0.06, 0.1, Math.hypot(p[0] * 0.8, p[1] - (hp[1] - hr * 0.36)))));
            return Math.max(0.003, t);
          }
          if (/^ear/.test(b)) return n[2] > 0.5 ? 0.008 : 0.02;
          if (/2$/.test(b) && p[1] < 0.03) return 0.004;
          if (/^leg.2/.test(b)) return 0.013;
          return 0.027;
        },
        tarak: (p, n, b) =>
          b === 'head'
            ? [p[0] * 3.4, (p[1] - hp[1]) * 1.6 - 0.35, -0.55]
            : /^ear/.test(b)
              ? [Math.sign(p[0]) * 0.5, 0.8, -0.1]
              : /^arm/.test(b)
                ? [Math.sign(p[0]) * 0.45, -0.85, 0.15]
                : /^tail/.test(b)
                  ? [0, 0.4, -1]
                  : [p[0] * 1.5, -1, -0.12],
      },
      {
        kok: 0.5,
        topla: 0.66,
        sik: 8.2,
        tutam: 3.0,
        rim: '#ffd9a0',
        rimK: 0.5,
        renk: `vec3 renk(vec3 p,vec3 n){ float ax=abs(p.x),g=fbm(p*10.); vec3 k=mix(${R(KAH)},${R('#c4844a')},smoothstep(.35,.75,g)*.7), d=${R(KOY)}, a=${R(ACIK)}, c=k;
          c=mix(c,d,.55*smoothstep(.1,.02,p.y)); c=mix(c,d,.5*smoothstep(-.05,-.2,p.z)*smoothstep(.2,.45,p.y)*(1.-smoothstep(.8,.9,p.y)));
          float gm=mas(yum(p,vec3(0.,.255,.15),vec3(.118,.135,.12))+.16*(g-.5),.09); c=mix(c,a,gm*step(p.y,.45)); /* göbek */
          c=mix(c,a,mas(yum(p,vec3(0.,${(hp[1] - hr * 0.37).toFixed(3)},${(hp[2] + hr * 0.98).toFixed(3)}),vec3(.098,.078,.1))+.1*(g-.5),.08)); /* burun çevresi */
          c=mix(c,a,mas(yum(vec3(ax,p.yz),vec3(${(hr * 0.47).toFixed(3)},${(hp[1] + hr * 0.42).toFixed(3)},${(hp[2] + hr * 0.75).toFixed(3)}),vec3(.036,.021,.08))+.15*(g-.5),.16)); /* kaş */
          c=mix(c,${R('#ff9c74')},.6*mas(yum(vec3(ax,p.yz),vec3(${(hr * 0.84).toFixed(3)},${(hp[1] - hr * 0.33).toFixed(3)},${(hp[2] + hr * 0.5).toFixed(3)}),vec3(.048,.034,.08)),.6));
          if(p.y>${(hp[1] + hr * 0.45).toFixed(3)}) c=mix(c,mix(a,${R('#ffb58e')},.4),smoothstep(.5,.8,n.z)*mas(yum(vec3(ax,p.y,0.),vec3(${(hr * 0.8).toFixed(3)},${(hp[1] + hr * 0.76).toFixed(3)},0.),vec3(.056)),.12));
          return c; }`,
      },
    );
    // ---- gözler: ıslak boncuk
    iki(s =>
      A.goz(G, s, {
        x: goz[0],
        y: goz[1],
        r: [hr * 0.235, hr * 0.265, hr * 0.2],
        gom: 0.38,
        don: 0.7,
        kapak: '#b87a48',
        kirpik: '#22130e',
        acik: 64,
        altAcik: -64,
        mal: { c: '#3a1c0c', c2: '#b8722c', ak: '#2a140c', R: 1.06, bebek: 'return length(q)-.5;', isik: 0.2, alt: 1.25 },
      }),
    );
    const bh = G.vur([0, hp[1] - hr * 0.2, 2], [0, 0, -1]),
      bu = A.parca(0.014);
    bu.top('head', [0, 0.003, 0], [0.036, 0.022, 0.02]).top('head', [0, -0.012, 0.003], [0.015, 0.016, 0.014]);
    iki(s => bu.top('head', [s * 0.016, -0.004, 0.02], [0.006, 0.005, 0.01], { oy: 1, k: 0.005 }));
    A.tak('head', new THREE.Mesh(ag(bu, { hucre: 0.004 }), parlak('#2c1712', { roughness: 0.28, clearcoat: 1 })), [0, bh.p[1], bh.p[2] + 0.002]);
    A.agiz(G, hp[1] - hr * 0.48, 0.062, { en: 0.74, gul: 0.8, cizgi: '#4a2418' });
    // ---- tepesindeki fındık: damarlı, cilalı kabuk + yeşil püskül
    const F = A.parca(0.02),
      fy = hp[1] + hr * 0.86;
    F.top('head', [0, fy + 0.078, 0], [0.072, 0.074, 0.072]).kap('head', [0, fy + 0.1, 0], [0, fy + 0.166, 0], 0.05, 0.006, { k: 0.04 });
    const fm = govdeMat({
        puruz: 0.28,
        rim: '#ffe0b0',
        rimK: 0.6,
        renk: `vec3 renk(vec3 p,vec3 n){ float a=atan(p.z,p.x), t=p.y-${fy.toFixed(3)}; vec3 c=mix(${R('#8a4a1c')},${R('#cf8740')},.5+.5*sin(a*22.+gur(p*30.)*5.)*gur(vec3(a*9.,t*14.,2.))); c=mix(c,${R('#f0cf98')},smoothstep(.125,.16,t)*.8); return mix(${R('#e2b77a')},c,smoothstep(.02,.06,t)); }`,
        yuk: `float yuk(vec3 p,vec3 n){ return .0011*sin(atan(p.z,p.x)*22.+gur(p*30.)*5.); }`,
      }),
      fg = ag(F, { hucre: 0.0085 });
    A.deri(fg, fm);
    const Y = new Yigin(),
      bas = { si: [A.isk.ix.head, 0, 0, 0], sw: [1, 0, 0, 0] },
      gog = { si: [A.isk.ix.neck, A.isk.ix.chest, 0, 0], sw: [0.5, 0.5, 0, 0] };
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2,
        d = [Math.cos(a), 0, Math.sin(a)];
      yaprak(Y, v.a([0, fy + 0.012, 0], v.k(d, 0.03)), v.n([d[0], i % 2 ? 1.1 : 0.42, d[2]]), [-d[0] * 0.6, 1, -d[2] * 0.6], i % 2 ? 0.105 : 0.13, 0.036, bas, {
        kiv: i % 2 ? -0.22 : 0.3,
        ton: (i % 3) / 3,
      });
    }
    // ---- yaprak yaka: iki sıra
    for (const [n, uz, r0, yy, eg, en] of [
      [11, 0.125, 0.125, 0.437, -0.5, 0.046],
      [10, 0.1, 0.12, 0.458, -0.12, 0.042],
    ])
      for (let i = 0; i < n; i++) {
        const a = ((i + (n % 2 ? 0.5 : 0)) / n) * Math.PI * 2 + 0.3,
          d = [Math.cos(a), 0, Math.sin(a)];
        yaprak(Y, [d[0] * r0, yy, 0.006 + d[2] * r0 * 0.97], v.n([d[0], eg, d[2]]), [d[0], 0.9, d[2]], uz, en, gog, { kiv: 0.12, ton: ((i * 5) % 7) / 7 });
      }
    A.deri(Y.bitir(true), yaprakMat());
    // tepe filizi
    A.tak(
      'head',
      new THREE.Mesh(
        boru(
          [
            [0, 0, 0],
            [0.004, 0.02, 0],
            [0.018, 0.045, 0.004],
          ],
          t => 0.006 * (1 - t * 0.4),
          { U: 10, W: 7 },
        ),
        parlak('#7a5a2a', { clearcoat: 0.1, roughness: 0.8 }),
      ),
      [0, fy + 0.158, 0],
    );
  },
};
