// Zümrüdüanka: her teleği ayrı ayrı işlenmiş efsane kuş; zümrüt gövde, altın göğüs, kor uçlu kanatlar, gözlü kuyruk
import * as THREE from 'three';
import { iki, ss, lp, v, zar } from '../yontu.js';
import { govdeMat, R, parlak, hale, SAAT } from '../malzeme.js';
import { Yigin, cerceve, serp, boru } from '../parcalar.js';
const hp = [0, 1.06, 0.2],
  hr = 0.115;
/** telek: orta damarlı, hafif oluk, ucu yuvarlak. d yön, n dış yüz */
function telek(Y, a, d, n, uz, en, bag, o = {}) {
  d = v.n(d);
  let [, w] = cerceve(v.n(n), d),
    N = v.n(v.x(w, d));
  if (v.d(N, n) < 0) [w, N] = [v.k(w, -1), v.k(N, -1)];
  const U = o.U || 9,
    W = o.W || 4;
  Y.agla(
    U,
    W,
    (u0, t) => {
      const u = 1 - Math.pow(1 - u0, 1.7), // köşeler uca yığılır: ucu yuvarlak görünür
        q = (t - 0.5) * 2,
        g =
          en *
          Math.pow(Math.min(1, u * 4 + 0.25), 0.7) *
          Math.sqrt(Math.max(0, 1 - Math.pow(u, o.uc || 5))) *
          (o.sap ? lp(0.18, 1, ss(o.sap - 0.12, o.sap + 0.12, u)) : 1),
        eg = (o.kiv ?? 0.12) * uz * u * u,
        c = (0.3 * (1 - q * q) - 0.15) * g;
      return {
        p: [0, 1, 2].map(i => a[i] + d[i] * uz * u + w[i] * q * g + N[i] * (c - eg) + (o.dus ? o.dus[i] * uz * u * u : 0)),
        n: v.n(v.a(N, v.k(w, q * 0.45))),
        ek: [0, u, q, o.tip + Math.min(0.96, o.ton || 0)],
        ao: lp(o.ao ?? 0.45, 1, Math.min(1, u * 1.6)),
      };
    },
    bag,
  );
}
const TELEK = `vec3 renk(vec3 p,vec3 n){ float u=vTr.x,q=vTr.y,T=floor(vTr.z+.001),t=fract(vTr.z); vec3 z1=${R('#064f3e')},z2=${R('#16a874')},z3=${R('#7ff0b8')},al=${R('#ffc33d')},al2=${R('#fff0a8')},ko=${R('#e8421a')},ko2=${R('#ff9a2a')},la=${R('#1c3fa8')},c;
    float kv=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),1.4);
    if(T<.5){ c=mix(z1,z2,smoothstep(.15,.95,u)); c=mix(c,z3,smoothstep(.72,1.,u)*.55*(1.-abs(q)*.5)); c=mix(c,mix(${R('#1f7fd0')},${R('#7a3fd0')},kv),kv*.55*smoothstep(.3,.9,u)); } /* zümrüt örtü */
    else if(T<1.5){ c=mix(${R('#b8641a')},al,smoothstep(.1,.7,u)); c=mix(c,al2,smoothstep(.7,1.,u)*.7); } /* altın göğüs */
    else if(T<2.5){ c=mix(z1,z2,smoothstep(.05,.5,u)); c=mix(c,al,smoothstep(.52,.6,u)); c=mix(c,ko2,smoothstep(.62,.74,u)); c=mix(c,ko,smoothstep(.76,1.,u)); c=mix(c,la,.5*kv*(1.-smoothstep(.4,.6,u))); } /* uçuş teleği */
    else if(T<3.5){ c=mix(z1,z2,smoothstep(.0,.5,u)); float d=length(vec2(q*.62,(u-.82)*4.2)); c=mix(c,al,1.-smoothstep(.62,.68,d)); c=mix(c,ko,1.-smoothstep(.5,.56,d)); c=mix(c,${R('#13b8a6')},1.-smoothstep(.36,.42,d)); c=mix(c,${R('#132a7a')},1.-smoothstep(.2,.25,d)); } /* gözlü kuyruk */
    else { c=mix(al,ko2,smoothstep(.2,.7,u)); c=mix(c,ko,smoothstep(.7,1.,u)); } /* taç */
    c*=.86+.28*t; float or=1.-smoothstep(.05,.13,abs(q)); c=mix(c,c*1.5+.03,or*.5); c*=.88+.16*sin((u*1.6-abs(q)*.55)*95.); return c*(gl_FrontFacing?1.:.72); }`;
export default {
  ad: 'anka',
  isim: 'Zümrüdüanka',
  boy: 1.36,
  en: 0.75,
  meta: { plan: 'bird' },
  iskelet(S) {
    S.kemik('hips', 'root', [0, 0.52, -0.04])
      .kemik('chest', 'hips', [0, 0.62, 0.07])
      .kemik('neck', 'chest', [0, 0.76, 0.13])
      .kemik('neck2', 'neck', [0, 0.9, 0.17])
      .kemik('head', 'neck2', [0, 1.01, 0.18]);
    iki((s, n) =>
      S.kemik('leg' + n, 'hips', [s * 0.085, 0.42, -0.03])
        .kemik('leg' + n + '2', 'leg' + n, [s * 0.088, 0.23, -0.05])
        .kemik('wing' + n, 'chest', [s * 0.14, 0.72, 0.04])
        .kemik('wing' + n + '2', 'wing' + n, [s * 0.4, 0.9, -0.06]),
    );
    for (let i = 0; i < 7; i++) S.kemik('tail' + (i + 1), 'hips', [(i - 3) * 0.012, 0.55, -0.22]);
  },
  kur(A) {
    const r = zar(3),
      G = A.parca(0.06);
    G.top('chest', [0, 0.62, 0.06], [0.155, 0.17, 0.185], { d: [-0.35, 0, 0] }).top('hips', [0, 0.55, -0.1], [0.125, 0.125, 0.18], { d: [0.15, 0, 0], k: 0.1 });
    G.kap('neck', [0, 0.72, 0.12], [0, 0.88, 0.165], 0.108, 0.076, { k: 0.08 }).kap('neck2', [0, 0.88, 0.165], [0, 1.0, 0.18], 0.076, 0.074, { k: 0.05 });
    G.top('head', hp, [hr * 0.98, hr * 0.97, hr * 1.08], { k: 0.05 }).top('head', [0, hp[1] - 0.012, hp[2] + hr * 0.75], [0.062, 0.055, 0.06], { k: 0.04 });
    iki((s, n) =>
      G.kap('leg' + n, [s * 0.085, 0.47, -0.035], [s * 0.088, 0.29, -0.045], 0.075, 0.034, { k: 0.05 })
        .kap('wing' + n, [s * 0.1, 0.7, 0.05], [s * 0.4, 0.9, -0.05], 0.055, 0.036, { k: 0.05 })
        .kap('wing' + n + '2', [s * 0.4, 0.9, -0.05], [s * 0.66, 1.06, -0.11], 0.036, 0.018, { k: 0.03 }),
    );
    G.kap('hips', [0, 0.56, -0.2], [0, 0.56, -0.31], 0.075, 0.03, { k: 0.05 });
    const bel = `float bel(vec3 p){ return smoothstep(.09,-.03,abs(p.x)-.02-max(0.,p.z-.05)*.4)*smoothstep(-.02,.12,p.z); }`;
    const g = A.govde(
      G,
      { hucre: 0.0155, kem: 0.025, tuy: (p, n, b) => (b === 'head' && p[2] > hp[2] - 0.03 ? 0.0085 : 0.002), tarak: (p, n) => [p[0] * 2, 0.4 + (p[1] - hp[1]), -1] },
      {
        kok: 0.88,
        topla: 0.5,
        sik: 10,
        tutam: 4,
        rim: '#ffe9a8',
        rimK: 0.5,
        bas: bel,
        renk: `vec3 renk(vec3 p,vec3 n){ vec3 z=${R('#0b7a58')}, a=mix(${R('#f2a522')},${R('#ffd766')},smoothstep(${(hp[1] - 0.06).toFixed(3)},${(hp[1] + 0.1).toFixed(3)},p.y)); vec3 c=mix(z,a,max(smoothstep(.9,.96,p.y)*step(abs(p.x),.12),bel(p)));
          vec3 q=vec3(abs(p.x),p.yz); float m=smoothstep(.022,-.006,abs(q.y-${(hp[1] + 0.018).toFixed(3)}-(${(hp[2] + 0.07).toFixed(3)}-q.z)*.35)-.024*smoothstep(${(hp[2] - 0.07).toFixed(3)},${(hp[2] + 0.06).toFixed(3)},q.z))*smoothstep(${(hp[2] - 0.075).toFixed(3)},${(hp[2] - 0.03).toFixed(3)},q.z)*smoothstep(.025,.045,q.x); return mix(c,${R('#0a5f58')},m); }`, // göz sürmesi
      },
    ).geometry;
    // ---- teleklerin hepsi tek ağ
    const Y = new Yigin(),
      bz = p => Math.max(0, 1 - Math.max(0, Math.abs(p[0]) - 0.02) / 0.1) * ss(0.02, 0.14, p[2]);
    // örtü telekleri: balık pulu gibi bindirmeli
    const kolda = p => Math.abs(p[0]) > 0.17 && p[1] > 0.7;
    for (const k of serp(
      g,
      p => (kolda(p) ? 0.022 : p[1] > 0.93 ? 0.02 : p[1] > 0.84 ? 0.024 : 0.031),
      (p, n) => p[1] > 0.33 && (p[1] < 0.985 || (p[2] < hp[2] - 0.02 && p[1] < hp[1] + 0.1)) && !(p[2] < -0.3),
      9,
      14,
    )) {
      const [x, y, z] = k.p,
        s = Math.sign(x),
        kl = kolda(k.p),
        ba = y > 0.9 && !kl,
        go = !kl && (ba ? y > 0.93 + 0.05 * r() : bz(k.p) > 0.45 + 0.2 * r()),
        uz = kl ? lp(0.075, 0.05, ss(0.2, 0.6, Math.abs(x))) : ba ? 0.062 : lp(0.1, 0.066, ss(0.7, 0.9, y)) * (0.9 + 0.2 * r()) * (y < 0.42 ? 0.85 : 1),
        y0 = kl ? [s * 0.55, -0.75, -0.45] : ba && y > 1 ? [x * 2, -0.25, -1] : [x * 0.8, -1, y > 0.45 ? -0.55 : -0.05],
        d = v.n(v.c(y0, v.k(k.n, v.d(y0, k.n))));
      if (z > 0.05 && y > 0.93 && Math.abs(x) < 0.05 && z > 0.2) continue;
      telek(Y, v.a(k.p, v.k(k.n, 0.003)), v.n(v.a(d, v.k(k.n, kl ? 0.12 : 0.18))), k.n, uz, uz * (ba ? 0.3 : 0.36), k, {
        tip: go ? 1 : 0,
        ton: r() * 0.9,
        U: 6,
        W: 4,
        uc: 4,
        kiv: 0.16,
        ao: 0.6,
      });
    }
    // kanat: el telekleri, kol telekleri, iki sıra örtü
    const agr = (n, x) => {
      const t = ss(0.33, 0.47, Math.abs(x)),
        o = ss(0.2, 0.1, Math.abs(x));
      return { si: [A.isk.ix['wing' + n], A.isk.ix[`wing${n}2`], A.isk.ix.chest, 0], sw: [(1 - t) * (1 - o * 0.6), t, o * 0.6, 0] };
    };
    iki((s, n) => {
      const kol = t => (t < 0.5 ? v.l([s * 0.1, 0.71, 0.045], [s * 0.4, 0.9, -0.05], t * 2) : v.l([s * 0.4, 0.9, -0.05], [s * 0.67, 1.065, -0.11], t * 2 - 1)),
        dis = v.n([-s * 0.42, 0.55, 0.62]);
      const sira = (N, t0, t1, uz, en, f, tip, kal) => {
        for (let i = 0; i < N; i++) {
          const q = i / (N - 1),
            t = lp(t0, t1, q),
            p = kol(t),
            y = f(q);
          telek(Y, v.a(p, v.k(dis, kal - i * 0.0004)), y, dis, uz(q) * (0.97 + 0.06 * r()), en(q), agr(n, p[0]), {
            tip,
            ton: ((i * 3) % 7) / 8,
            U: 12,
            W: 4,
            uc: 6,
            kiv: 0.1,
            ao: 0.6,
          });
        }
      };
      // uca doğru yelpaze gibi açılır
      const yel = q => v.n([s * lp(0.02, 1.0, Math.pow(q, 1.25)), lp(-0.95, 0.62, Math.pow(q, 1.7)), lp(-0.42, -0.3, q)]);
      sira(
        21,
        0.06,
        1,
        q => lp(0.3, 0.5, Math.sin(Math.PI * Math.min(1, q * 0.72 + 0.08))),
        q => lp(0.036, 0.03, q),
        yel,
        2,
        0.002,
      );
      sira(
        17,
        0.05,
        0.95,
        q => lp(0.2, 0.25, q),
        () => 0.03,
        yel,
        0,
        0.014,
      );
      sira(
        15,
        0.03,
        0.97,
        q => lp(0.12, 0.13, q),
        () => 0.027,
        yel,
        0,
        0.026,
      );
      sira(
        14,
        0.03,
        0.99,
        () => 0.062,
        () => 0.021,
        yel,
        1,
        0.034,
      );
    });
    // kuyruk: yedi uzun gözlü telek + kısa örtüler
    for (let i = 0; i < 7; i++) {
      const q = (i - 3) / 3,
        b = { si: [A.isk.ix['tail' + (i + 1)], A.isk.ix.hips, 0, 0], sw: [0.92, 0.08, 0, 0] },
        d = v.n([q * 0.62, 0.42 - Math.abs(q) * 0.14, -1]);
      telek(Y, [q * 0.04, 0.565, -0.25], d, [q * 0.3, 1, 0.45], 0.86 - Math.abs(q) * 0.16, 0.074, b, {
        tip: 3,
        ton: 0.5 + 0.1 * (i % 2),
        U: 26,
        W: 6,
        uc: 9,
        sap: 0.62,
        kiv: 0.05,
        dus: [0, -0.42, 0],
        ao: 0.7,
      });
      telek(Y, [q * 0.045, 0.575, -0.225], v.n([q * 0.7, 0.32, -1]), [q * 0.3, 1, 0.45], 0.36 - Math.abs(q) * 0.06, 0.036, b, {
        tip: 2,
        ton: (i % 3) / 3,
        U: 12,
        W: 4,
        kiv: 0.2,
      });
    }
    // taç: altından kora yelpaze
    for (let i = 0; i < 7; i++) {
      const q = (i - 3) / 3;
      telek(
        Y,
        [q * 0.03, hp[1] + hr * 0.88, hp[2] - 0.02],
        v.n([q * 0.75, 1, -0.42 - 0.1 * Math.abs(q)]),
        [0, 0.35, 1],
        0.23 - Math.abs(q) * 0.06,
        0.026,
        { si: [A.isk.ix.head, 0, 0, 0], sw: [1, 0, 0, 0] },
        { tip: 4, ton: (i % 2) * 0.4 + 0.3, U: 14, W: 4, sap: 0.55, uc: 5, kiv: 0.12, ao: 0.75 },
      );
    }
    const m = govdeMat({
      puruz: 0.38,
      rim: '#ffe08a',
      rimK: 0.55,
      bas: '',
      renk: TELEK,
      kaba: `float kaba(vec3 p,vec3 n){ return .32+.14*vTr.x; }`,
      isi: `vec3 isi(vec3 p,vec3 n){ float u=vTr.x,T=floor(vTr.z+.001); float k=T>1.5&&T<2.5?smoothstep(.68,1.,u):T>3.5?smoothstep(.45,1.,u)*.9:0.; return ${R('#ff5a14')}*k*(.55+.25*sin(uSaat*2.6-u*7.+p.x*5.)); }`,
      vert: `{ float T=floor(aTuy.w+.001),u=aTuy.y; if(T>2.5&&T<3.5){ transformed.y+=sin(uSaat*1.5-u*2.6+position.x*5.)*.03*u*u; transformed.x+=sin(uSaat*1.1-u*3.+position.x*8.)*.022*u*u; } if(T>3.5) transformed.x+=sin(uSaat*2.2-u*2.)*.012*u*u; }`,
    });
    m.side = THREE.DoubleSide;
    A.deri(Y.bitir(), m);
    // ---- ayak: pullu altın bacak, üç ön bir arka parmak
    const B = A.parca(0.012);
    iki((s, n) => {
      const k = 'leg' + n + '2',
        a = [s * 0.088, 0.045, -0.03];
      B.kap(k, [s * 0.088, 0.29, -0.047], a, 0.02, 0.017, { k: 0.02 });
      for (const [x, z, u] of [
        [0, 1, 0.105],
        [0.62, 0.86, 0.095],
        [-0.62, 0.86, 0.095],
        [0, -1, 0.07],
      ]) {
        const d = v.n([x, 0, z]),
          b = v.a([a[0], 0.022, a[2]], v.k(d, u * 0.55)),
          c = v.a([a[0], 0.017, a[2]], v.k(d, u));
        B.kap(k, [a[0], 0.034, a[2]], b, 0.017, 0.015, { k: 0.012 }).kap(k, b, c, 0.0155, 0.012, { k: 0.008 });
      }
    });
    A.olcuAgi = A.govde(
      B,
      { hucre: 0.0085 },
      {
        puruz: 0.4,
        rim: '#fff0b0',
        renk: `vec3 renk(vec3 p,vec3 n){ return mix(${R('#d98a18')},${R('#ffd05a')},smoothstep(.0,.9,sin(p.y*230.)*.5+.5)*.5+.3)*(.9+.2*gur(p*80.)); }`,
        yuk: 'float yuk(vec3 p,vec3 n){ return .0016*sin(p.y*230.); }',
      },
    ).geometry;
    const tm = parlak('#2c2024', { clearcoat: 1, roughness: 0.25 });
    iki((s, n) => {
      for (const [x, z, u] of [
        [0, 1, 0.105],
        [0.62, 0.86, 0.095],
        [-0.62, 0.86, 0.095],
        [0, -1, 0.07],
      ]) {
        const d = v.n([x, 0, z]);
        A.tak(
          'leg' + n + '2',
          new THREE.Mesh(
            boru([[0, 0.004, 0], v.a(v.k(d, 0.022), [0, 0.004, 0]), v.a(v.k(d, 0.042), [0, -0.013, 0])], t => 0.0095 * (1 - t * 0.85), { U: 8, W: 8 }),
            tm,
          ),
          v.a([s * 0.088, 0.016, -0.03], v.k(d, u)),
        );
      }
    });
    // ---- gaga: iki parça, ucu kıvrık
    const gm = new THREE.MeshPhysicalMaterial({ color: '#e07a1c', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
      gg = (N, q, yas) => new THREE.Mesh(boru(N, q, { U: 18, W: 14, yas }), gm);
    A.tak(
      'head',
      gg(
        [
          [0, 0, 0],
          [0, 0.004, 0.045],
          [0, -0.012, 0.082],
          [0, -0.042, 0.098],
        ],
        t => 0.029 * Math.pow(1 - t * 0.97, 0.75),
        1.05,
      ),
      [0, hp[1] - 0.004, hp[2] + hr * 1.12],
    );
    A.tak(
      'head',
      gg(
        [
          [0, 0, 0],
          [0, -0.004, 0.035],
          [0, -0.008, 0.062],
        ],
        t => 0.02 * Math.pow(1 - t * 0.95, 0.7),
        0.7,
      ),
      [0, hp[1] - 0.026, hp[2] + hr * 1.1],
    );
    // ---- soylu göz
    iki(s =>
      A.goz(G, s, {
        x: 0.062,
        y: hp[1] + 0.018,
        r: [0.031, 0.034, 0.024],
        gom: 0.3,
        don: 1.4,
        yatik: -0.1,
        kapak: '#0f7a68',
        kirpik: '#05231f',
        kirpikN: 3,
        acik: 48,
        altAcik: -56,
        mal: { c: '#d8300f', c2: '#ffd55a', ak: '#fff3da', R: 0.86, bebek: 'return length(q)-.4;', isik: 0.4 },
      }),
    );
    const h = hale('#ff9a2a', 0.6, 0.16);
    A.tak('head', h, [0, hp[1] + 0.24, hp[2] - 0.12], { golge: false });
    A.tikler.push(() => (h.material.opacity = 0.15 + 0.04 * Math.sin(SAAT.value * 2.1)));
  },
};
