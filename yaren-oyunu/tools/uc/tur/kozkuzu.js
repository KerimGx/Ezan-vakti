// Közkuzu: kömür rengi burgulu yünü közlerin üstüne sarılmış, tepesi alevli kuzu
import * as THREE from 'three';
import { ag, iki, ss, v, zar } from '../yontu.js';
import { govdeMat, R, alevMat, parlak, hale } from '../malzeme.js';
import { serp, Yigin, lule, boru, alevAg } from '../parcalar.js';
const y = 0.4,
  L = 0.15,
  hp = [0, 0.73, 0.27],
  hr = 0.225,
  BAC = [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['BL', 1, -1],
    ['BR', -1, -1],
  ],
  KREM = '#ffe6cc';
export default {
  ad: 'kozkuzu',
  isim: 'Közkuzu',
  boy: 1.16,
  en: 0.5,
  meta: { plan: 'quad' },
  iskelet(S) {
    S.kemik('hips', 'root', [0, y, -0.09]).kemik('chest', 'hips', [0, y, 0.09]).kemik('neck', 'chest', [0, 0.52, 0.16]).kemik('head', 'neck', [0, 0.62, 0.21]);
    for (const [n, sx, sz] of BAC)
      S.kemik('leg' + n, sz > 0 ? 'chest' : 'hips', [sx * 0.115, 0.34, sz * 0.135]).kemik('leg' + n + '2', 'leg' + n, [sx * 0.115, 0.17, sz * 0.135]);
    iki((s, n) => S.kemik('ear' + n, 'head', [s * hr * 0.86, hp[1] + hr * 0.3, hp[2] - 0.03]));
    S.kemik('tail1', 'hips', [0, 0.5, -0.27]);
  },
  kur(A) {
    const r = zar(7);
    // ---- kadife gövde: baş, kulak, bacak
    const G = A.parca(0.05);
    G.top('head', hp, [hr, hr * 0.95, hr * 0.95]);
    iki(s => G.top('head', [s * hr * 0.46, hp[1] - hr * 0.36, hp[2] + hr * 0.42], [hr * 0.46, hr * 0.4, hr * 0.46]));
    G.top('head', [0, hp[1] - hr * 0.34, hp[2] + hr * 0.78], [hr * 0.42, hr * 0.33, hr * 0.42], { k: 0.07 }).top(
      'head',
      [0, hp[1] - hr * 0.66, hp[2] + hr * 0.6],
      [hr * 0.3, hr * 0.16, hr * 0.3],
      { k: 0.05 },
    );
    G.kap('neck', [0, 0.5, 0.13], [0, 0.62, 0.2], 0.12, 0.12, { k: 0.05 });
    iki(s => G.top('head', [s * hr * 0.46, hp[1] - hr * 0.03, hp[2] + hr * 1.02], [hr * 0.26, hr * 0.28, hr * 0.12], { oy: 1, k: 0.05 }));
    for (const [n, sx, sz] of BAC) {
      const x = sx * 0.115,
        z = sz * 0.135;
      G.kap('leg' + n, [x, 0.36, z], [x, 0.18, z], 0.07, 0.054, { k: 0.03 }).kap('leg' + n + '2', [x, 0.18, z], [x, 0.075, z + 0.004], 0.053, 0.056, { k: 0.03 });
    }
    iki((s, n) => {
      const a = [s * hr * 0.86, hp[1] + hr * 0.28, hp[2] - 0.03],
        b = [s * hr * 1.42, hp[1] + hr * 0.12, hp[2] - 0.01],
        c = [s * hr * 1.86, hp[1] - hr * 0.3, hp[2] + 0.01],
        E = [s * 0.35, 0.75, 0.62];
      G.kap('ear' + n, a, b, 0.036, 0.062, { yas: [E, 0.34], k: 0.03 }).kap('ear' + n, b, c, 0.062, 0.028, { yas: [E, 0.34], k: 0.03 });
    });
    // ---- közlü iç gövde
    const I = A.parca(0.06);
    I.top('chest', [0, y + 0.05, L * 0.6], [0.215, 0.205, 0.19])
      .top('hips', [0, y + 0.04, -L * 0.8], [0.22, 0.205, 0.21])
      .top('chest', [0, y + 0.08, L + 0.05], [0.165, 0.185, 0.13]);
    const goz = [
      [hr * 0.475, hp[1] - hr * 0.02],
      [-hr * 0.475, hp[1] - hr * 0.02],
    ];
    A.govde(
      G,
      {
        hucre: 0.0145,
        komsu: [I],
        tuy: (p, n, b) => {
          if (p[1] < 0.075) return 0.002;
          if (/^leg/.test(b)) return 0.009;
          if (/^ear/.test(b)) return n[2] > 0.4 ? 0.004 : 0.011;
          let t = 0.0105;
          for (const g of goz) t *= ss(0.055, 0.1, Math.hypot(p[0] - g[0], p[1] - g[1]) + (p[2] < hp[2] ? 1 : 0));
          t *= ss(0.02, 0.07, Math.hypot(p[0] * 0.7, p[1] - (hp[1] - hr * 0.42)) + (p[2] < hp[2] + hr * 0.7 ? 1 : 0));
          return Math.max(0.0022, t);
        },
        tarak: (p, n, b) => (/^leg/.test(b) ? [0, -1, 0] : /^ear/.test(b) ? [Math.sign(p[0]), -0.6, 0.1] : [p[0] * 2.5, -0.25 + (p[1] - hp[1]) * 2, -0.9]),
      },
      {
        kok: 0.74,
        topla: 0.3,
        sik: 11,
        tutam: 4.6,
        rim: '#ffd9b0',
        rimK: 0.5,
        renk: `vec3 renk(vec3 p,vec3 n){ vec3 c=${R(KREM)}; c*=.95+.1*fbm(p*9.);
          float ax=abs(p.x); c=mix(c,${R('#ffb59a')},.75*mas(yum(vec3(ax,p.yz),vec3(${(hr * 0.72).toFixed(3)},${(hp[1] - hr * 0.42).toFixed(3)},${(hp[2] + hr * 0.62).toFixed(3)}),vec3(.052,.038,.075)),.55)); /* yanak */
          c=mix(c,${R('#ffd2b6')},.7*mas(yum(p,vec3(0.,${(hp[1] - hr * 0.3).toFixed(3)},${(hp[2] + hr * 1.15).toFixed(3)}),vec3(.085,.06,.07)),.5)); /* burun çevresi */
          if(ax>.2&&p.y>.6){ float ic=smoothstep(.15,.6,n.z)*smoothstep(.21,.27,ax); c=mix(c,${R('#ff9f8d')},ic*.85); }
          c=mix(c,${R('#7a5148')},smoothstep(.115,.075,p.y+.014*gur(p*60.))*.85); /* bilek */
          return c; }`,
      },
    );
    // ---- toynak: iki tırnak, cilalı
    const T = A.parca(0.004);
    for (const [n, sx, sz] of BAC)
      for (const t of [-1, 1])
        T.top('leg' + n + '2', [sx * 0.115 + t * 0.027, 0.034, sz * 0.135 + 0.018], [0.031, 0.05, 0.056], { k: 0.004 }).top(
          'leg' + n + '2',
          [sx * 0.115 + t * 0.027, -0.05, sz * 0.135 + 0.018],
          [0.08, 0.05, 0.1],
          { oy: 1, k: 0.012 },
        );
    A.govde(
      T,
      { hucre: 0.0085, komsu: [G] },
      {
        puruz: 0.32,
        rim: '#ffb27a',
        rimK: 0.4,
        renk: `vec3 renk(vec3 p,vec3 n){ return mix(${R('#2b1c22')},${R('#6b4343')},smoothstep(.015,.085,p.y))*(.9+.2*gur(vec3(p.xz*40.,p.y*160.))); }`,
      },
    );
    // ---- köz
    const gi = ag(I, { hucre: 0.02 });
    A.deri(
      gi,
      govdeMat({
        renk: `vec3 renk(vec3 p,vec3 n){ return ${R('#3a0d04')}; }`,
        isi: `vec3 isi(vec3 p,vec3 n){ float a=fbm(p*14.+vec3(0.,-uSaat*.22,0.)), b=.75+.25*sin(uSaat*2.3+p.x*9.)*sin(uSaat*1.7+p.z*8.); return mix(${R('#ff3a08')},${R('#ffc24a')},smoothstep(.35,.7,a))*(1.1+1.5*a)*b; }`,
        rimK: 0,
      }),
      { golge: false },
    );
    // ---- burgulu yün
    const Y = new Yigin(),
      yun = (k, q) => lule(Y, { ...k, ton: r() }, q, { don: r() * 6.28, yon: r() < 0.5 ? 1 : -1, tur: 1.95 + r() * 0.35 });
    for (const k of serp(
      gi,
      p => 0.083 + 0.01 * Math.sin(p[0] * 37 + p[2] * 23),
      (p, n) => n[1] > -0.86 && !(p[1] > 0.55 && p[2] > 0.16 && Math.abs(p[0]) < 0.08),
      5,
      14,
    ))
      yun(k, 0.062 * (k.a / 0.084));
    // başındaki yün: tepe ve ense
    const H = A.parca(0.04).top('head', [0, hp[1] + 0.012, hp[2] - 0.022], [hr * 1.0, hr * 0.98, hr * 0.95]);
    for (const k of serp(ag(H, { hucre: 0.016 }), 0.064, (p, n) => p[1] - hp[1] > hr * 0.52 + (p[2] - hp[2]) * 0.36 - (p[2] < hp[2] - 0.05 ? 0.15 : 0), 11, 16))
      yun({ ...k, kor: 0.25 }, 0.05 + 0.006 * r());
    // alnına düşen perçem
    for (const [x, q, e] of [
      [0, 0.054, 0.64],
      [0.074, 0.05, 0.69],
      [-0.074, 0.05, 0.69],
      [0.138, 0.046, 0.6],
      [-0.138, 0.046, 0.6],
    ]) {
      const h = G.vur([x, hp[1] + hr * e, 2], [0, 0, -1]);
      if (h) yun({ p: h.p, n: v.n(v.a(h.n, [0, -0.25, 0.3])), si: [A.isk.ix.head, 0, 0, 0], sw: [1, 0, 0, 0], kor: 0.12 }, q);
    }
    // gerdan
    for (const [a, b, c, q] of [
      [0, 0.52, 0.3, 0.052],
      [0.09, 0.53, 0.265, 0.05],
      [-0.09, 0.53, 0.265, 0.05],
    ])
      yun({ p: [a, b, c], n: v.n([a * 5, -0.15, 1]), si: [A.isk.ix.neck, 0, 0, 0], sw: [1, 0, 0, 0] }, q);
    yun({ p: [0, 0.5, -0.31], n: v.n([0, 0.5, -1]), si: [A.isk.ix.tail1, 0, 0, 0], sw: [1, 0, 0, 0] }, 0.066);
    A.deri(
      Y.bitir(),
      govdeMat({
        puruz: 0.95,
        rim: '#ff9a5a',
        rimK: 0.55,
        renk: `vec3 renk(vec3 p,vec3 n){ float t=vTr.y, h=vTr.x; vec3 c=mix(${R('#443840')},${R('#85737c')},smoothstep(.1,1.15,h)*.75+t*.3); c*=.8+.4*gur(p*150.)*.6+.22*gur(p*45.); return c; }`,
        isi: `vec3 isi(vec3 p,vec3 n){ float h=vTr.x, k=smoothstep(.36,-.12,h)*vTr.z; return ${R('#ff5a12')}*k*k*(1.1+.45*sin(uSaat*2.1+p.x*13.+p.z*9.)); }`,
      }),
    );
    // ---- göz, burun, ağız
    const bebek = 'float y=q.y+.1; float g=y<0.?1.:(1.+2.2*y*y+1.1*smoothstep(.0,.7,y)); return length(vec2(q.x*1.08*g,y*(y<0.?1.08:.78)))-.46;'; // alev damlası
    iki(s =>
      A.goz(G, s, {
        x: hr * 0.475,
        y: hp[1] - hr * 0.02,
        r: [hr * 0.325, hr * 0.38, hr * 0.27],
        gom: 0.42,
        don: 0.75,
        yatik: 0.06,
        kapak: '#f6cfae',
        kapak2: '#ffdcc2',
        kirpik: '#33181a',
        kirpikN: 2,
        acik: 58,
        altAcik: -58,
        mal: { c: '#c9320c', c2: '#ffbe3c', ak: '#fff4e4', R: 0.86, bebek, isik: 0.42 },
      }),
    );
    const bh = G.vur([0, hp[1] - hr * 0.2, 2], [0, 0, -1]),
      bu = A.parca(0.012);
    bu.top('head', [0, 0, 0], [0.026, 0.017, 0.016]).top('head', [0, -0.011, 0.002], [0.011, 0.012, 0.012]);
    iki(s => bu.top('head', [s * 0.012, -0.004, 0.016], [0.0045, 0.0035, 0.008], { oy: 1, k: 0.004 }));
    A.tak('head', new THREE.Mesh(ag(bu, { hucre: 0.0032 }), parlak('#5c2a30', { roughness: 0.3, clearcoat: 1 })), [0, bh.p[1], bh.p[2] - 0.002]);
    A.agiz(G, hp[1] - hr * 0.5, 0.062, { en: 0.78, gul: 0.75, cizgi: '#5a2a28' });
    // ---- boynuz: halkalı, ucu kor
    const bm = new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.4, vertexColors: true });
    iki(s => {
      const N = [
          [0, 0, 0],
          [s * 0.045, 0.05, -0.012],
          [s * 0.095, 0.045, -0.03],
          [s * 0.115, -0.005, -0.025],
          [s * 0.1, -0.035, 0.006],
        ],
        g = boru(N, t => 0.031 * (1 - t * 0.86) * (1 + 0.09 * Math.sin(t * 58)), { U: 60, W: 14 }),
        c = [],
        a = new THREE.Color('#6a4238'),
        b = new THREE.Color('#e89a4a');
      for (let i = 0; i < g.attributes.uv.count; i++) {
        const t = g.attributes.uv.getX(i),
          q = a
            .clone()
            .lerp(b, ss(0.35, 1, t))
            .multiplyScalar(0.8 + 0.3 * Math.sin(t * 58));
        c.push(q.r, q.g, q.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
      A.tak('head', new THREE.Mesh(g, bm), [s * hr * 0.62, hp[1] + hr * 0.7, hp[2] + 0.035]);
    });
    // ---- alevler
    const fa = alevAg(),
      alev = (k, p, L) => {
        for (const [x, z, b, e, ey, faz] of L) {
          const m = new THREE.Mesh(fa, alevMat({ faz }));
          m.scale.set(b * 0.78, b, b * 0.78);
          m.rotation.set(ey, 0, e);
          m.renderOrder = 4;
          A.tak(k, m, [p[0] + x, p[1], p[2] + z], { golge: false });
        }
      };
    const tp = [0, hp[1] + hr * 1.12, hp[2] - 0.02];
    alev('head', tp, [
      [0, -0.012, 0.25, 0, -0.12, 0],
      [0.036, 0.004, 0.165, -0.42, 0, 1.7],
      [-0.036, 0.004, 0.18, 0.4, 0, 3.1],
      [0.004, 0.034, 0.12, 0.05, 0.35, 4.4],
    ]);
    alev(
      'tail1',
      [0, 0.555, -0.35],
      [
        [0, 0, 0.13, 0, -0.55, 0.8],
        [0.02, 0.012, 0.085, -0.5, -0.4, 2.2],
      ],
    );
    const h1 = hale('#ff6a1a', 0.62, 0.42),
      h2 = hale('#ff7a20', 0.34, 0.4);
    A.tak('head', h1, v.a(tp, [0, 0.09, 0]), { golge: false });
    A.tak('tail1', h2, [0, 0.6, -0.38], { golge: false });
    const li = new THREE.PointLight('#ff8a35', 0.35, 1.1, 1.6);
    A.tak('head', li, v.a(tp, [0, 0.14, 0.05]), { golge: false });
    A.tikler.push(() => {
      const t = A.anim.t,
        f = 0.85 + 0.15 * Math.sin(t * 7.3) * Math.sin(t * 4.1);
      h1.material.opacity = 0.42 * f;
      h2.material.opacity = 0.4 * f;
      li.intensity = 0.35 * f;
    });
  },
};
