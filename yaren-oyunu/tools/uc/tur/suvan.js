// Suvan: iki gözü iki renk, kuyruğu kıvrılan dalga, yanakları yüzgeçli su kedisi (Van kedisinden esinli)
import * as THREE from 'three';
import { ag, iki, ss, lp, v } from '../yontu.js';
import { govdeMat, R, parlak, SAAT } from '../malzeme.js';
import { Yigin, boru } from '../parcalar.js';
const y = 0.34,
  L = 0.14,
  hp = [0, 0.66, 0.2],
  hr = 0.245,
  z0 = -0.25,
  KN = [
    [0, y + 0.05, z0],
    [0, y + 0.08, z0 - 0.13],
    [0, y + 0.21, z0 - 0.215],
    [0, y + 0.37, z0 - 0.2],
    [0, y + 0.475, z0 - 0.095],
    [0, y + 0.455, z0 + 0.03],
    [0, y + 0.375, z0 + 0.035],
  ],
  BAC = [
    ['FL', 1, 1],
    ['FR', -1, 1],
    ['BL', 1, -1],
    ['BR', -1, -1],
  ],
  BEYAZ = '#fffaf2',
  SU = '#2bb5cc',
  SU2 = '#9be8e6',
  SU3 = '#127a9e';
export default {
  ad: 'suvan',
  isim: 'Suvan',
  boy: 1.02,
  en: 0.5,
  meta: { plan: 'quad' },
  iskelet(S) {
    S.kemik('hips', 'root', [0, y, -0.08]).kemik('chest', 'hips', [0, y, 0.08]).kemik('neck', 'chest', [0, 0.43, 0.14]).kemik('head', 'neck', [0, 0.54, 0.16]);
    for (const [n, sx, sz] of BAC)
      S.kemik('leg' + n, sz > 0 ? 'chest' : 'hips', [sx * 0.092, 0.3, sz * 0.128]).kemik('leg' + n + '2', 'leg' + n, [sx * 0.092, 0.15, sz * 0.128]);
    iki((s, n) => S.kemik('ear' + n, 'head', [s * hr * 0.6, hp[1] + hr * 0.62, hp[2] - 0.01]));
    for (let i = 0; i < 5; i++) S.kemik('tail' + (i + 1), i ? 'tail' + i : 'hips', KN[i]);
  },
  kur(A) {
    const G = A.parca(0.05);
    G.top('chest', [0, y + 0.015, L * 0.62], [0.15, 0.165, 0.16], { k: 0.09 }).top('hips', [0, y - 0.005, -L * 0.8], [0.148, 0.155, 0.17], { k: 0.09 });
    G.top('chest', [0, y + 0.03, L + 0.035], [0.12, 0.135, 0.09], { k: 0.06 }); // göğüs
    G.kap('neck', [0, 0.42, 0.12], [0, 0.54, 0.16], 0.115, 0.11, { k: 0.06 });
    for (const [n, sx, sz] of BAC) {
      const x = sx * 0.092,
        z = sz * 0.128;
      if (sz < 0) G.top('leg' + n, [x * 0.95, 0.27, z - 0.012], [0.068, 0.105, 0.092], { k: 0.05 });
      G.kap('leg' + n, [x, 0.3, z], [x, 0.15, z], 0.062, 0.05, { k: 0.035 }).kap('leg' + n + '2', [x, 0.15, z], [x, 0.055, z + 0.006], 0.05, 0.048, { k: 0.03 });
      G.top('leg' + n + '2', [x, 0.04, z + 0.032], [0.056, 0.042, 0.066], { k: 0.03 });
      for (const t of [-1, 0, 1]) G.top('leg' + n + '2', [x + t * 0.03, 0.03, z + 0.078 - Math.abs(t) * 0.01], [0.02, 0.024, 0.026], { k: 0.012 });
    }
    // baş: geniş yanaklı, kısa burunlu
    G.top('head', hp, [hr * 1.08, hr * 0.92, hr * 0.92], { k: 0.06 });
    iki(s =>
      G.top('head', [s * hr * 0.55, hp[1] - hr * 0.34, hp[2] + hr * 0.34], [hr * 0.52, hr * 0.42, hr * 0.46], { k: 0.06 }).top(
        'head',
        [s * hr * 0.155, hp[1] - hr * 0.36, hp[2] + hr * 0.84],
        [hr * 0.2, hr * 0.16, hr * 0.17],
        { k: 0.025 },
      ),
    );
    G.top('head', [0, hp[1] - hr * 0.56, hp[2] + hr * 0.72], [hr * 0.2, hr * 0.13, hr * 0.18], { k: 0.03 }).top(
      'head',
      [0, hp[1] - hr * 0.12, hp[2] + hr * 0.8],
      [hr * 0.15, hr * 0.22, hr * 0.17],
      { k: 0.06 },
    );
    iki(s => G.top('head', [s * hr * 0.48, hp[1], hp[2] + hr * 1.0], [hr * 0.27, hr * 0.27, hr * 0.13], { oy: 1, k: 0.05 }));
    // kulak: iri, içi kepçe gibi oyuk
    iki((s, n) => {
      const a = [s * hr * 0.58, hp[1] + hr * 0.55, hp[2] - 0.012],
        b = [s * hr * 0.98, hp[1] + hr * 1.5, hp[2] - 0.03],
        E = [-s * 0.3, 0, 1];
      G.kap('ear' + n, a, b, hr * 0.42, 0.02, { yas: [E, 0.4], k: 0.035 });
      G.kap('ear' + n, v.a(v.l(a, b, 0.12), [0, 0, 0.062]), v.a(v.l(a, b, 0.86), [0, 0, 0.024]), hr * 0.25, 0.008, { yas: [E, 0.55], k: 0.02, oy: 1 });
    });
    // kuyruk: kendi üstüne kırılan dalga
    G.boru(['tail1', 'tail2', 'tail3', 'tail4', 'tail5', 'tail5'], KN, [0.045, 0.058, 0.076, 0.09, 0.086, 0.064, 0.02], { k: 0.045 });
    const goz = [hr * 0.485, hp[1] - hr * 0.02],
      bas = (p, b) => /^(head|ear)/.test(b);
    A.govde(
      G,
      {
        hucre: 0.0145,
        tuy: (p, n, b) => {
          const ax = Math.abs(p[0]);
          if (/^leg/.test(b)) return p[1] < 0.02 ? 0.003 : lp(0.005, 0.02, ss(0.06, 0.2, p[1]));
          if (/^tail/.test(b)) return 0.036;
          if (/^ear/.test(b)) return lp(0.011, 0.034 * ss(hp[1] + hr * 1.05, hp[1] + hr * 0.6, p[1]) + 0.006, ss(0.3, 0.7, n[2]));
          if (b === 'head') {
            const on = p[2] > hp[2] + 0.02;
            let t = 0.018 + 0.038 * ss(0.13, 0.23, ax) * ss(hp[1] + 0.06, hp[1] - 0.1, p[1]);
            if (on) t *= ss(0.055, 0.105, Math.hypot(ax - goz[0], p[1] - goz[1]));
            if (p[2] > hp[2] + hr * 0.6) t *= ss(0.03, 0.1, Math.hypot(p[0] * 0.8, p[1] - (hp[1] - hr * 0.35)));
            return Math.max(0.0028, t);
          }
          return 0.032 + 0.034 * ss(0.12, 0.22, p[2]) * ss(0.25, 0.4, p[1]);
        },
        tarak: (p, n, b) => {
          if (/^leg/.test(b)) return [0, -1, -0.1];
          if (/^tail/.test(b)) {
            let en = 9,
              k = 0;
            for (let i = 0; i < KN.length - 1; i++) {
              const d = Math.hypot(...v.c(p, v.l(KN[i], KN[i + 1], 0.5)));
              if (d < en) {
                en = d;
                k = i;
              }
            }
            return v.n(v.c(KN[k + 1], KN[k]));
          }
          if (/^ear/.test(b)) return [Math.sign(p[0]) * 0.35, 1, 0];
          if (b === 'head') return [p[0] * 4, (p[1] - hp[1]) * 1.4 - 0.45, -0.75 + ss(hp[2] + 0.1, hp[2] - 0.1, p[2]) * -0.2];
          return [0, -0.75 - 0.4 * ss(0.12, 0.2, p[2]), -0.6];
        },
      },
      {
        kok: 0.76,
        topla: 0.62,
        sik: 8.5,
        tutam: 3.1,
        rim: '#c9f3ff',
        rimK: 0.42,
        renk: `vec3 renk(vec3 p,vec3 n){ vec3 b=${R(BEYAZ)}, s=${R(SU)}, a=${R(SU2)}, k=${R(SU3)}; b*=.96+.08*fbm(p*8.); float ax=abs(p.x), g=fbm(p*11.), z=0.;
          vec3 mv=mix(s,k,smoothstep(.35,.8,fbm(p*5.+3.))*.55);
          if(p.z<${(z0 + 0.02).toFixed(2)}&&p.y>${(y - 0.03).toFixed(2)}){ /* kuyruk: beyazdan dalga mavisine, ucu köpük */
            float t=smoothstep(-.3,-.44,p.z+.03*g)*smoothstep(${(y + 0.02).toFixed(2)},${(y + 0.2).toFixed(2)},p.y+.05*g), u=smoothstep(${(y + 0.3).toFixed(2)},${(y + 0.52).toFixed(2)},p.y);
            vec3 q=mix(a,mix(s,k,u*.6),smoothstep(.15,.75,t)); float ho=smoothstep(-.34,-.23,p.z)*smoothstep(${(y + 0.34).toFixed(2)},${(y + 0.38).toFixed(2)},p.y); q=mix(q,vec3(1.),ho*smoothstep(.3,.62,g+ho*.25)); q=mix(q,a,.7*smoothstep(.62,.7,sin((p.y*1.3+p.z)*46.+g*5.)*.5+.5)*smoothstep(.3,.8,t)*(1.-ho)); return mix(b,q,t); }
          if(p.y>${(hp[1] - 0.1).toFixed(2)}&&p.z>-.1){ /* başlık: iki kulağın arasından enseye */
            float ar=smoothstep(${(hp[2] + 0.1).toFixed(2)},${(hp[2] - 0.04).toFixed(2)},p.z); /* 0 önde, 1 arkada */
            float e=p.y-mix(${(hp[1] + hr * 0.5).toFixed(3)}+.2*smoothstep(.055,.0,ax),${(hp[1] - hr * 0.35).toFixed(3)}+ax*.35,ar)+.035*(g-.5); z=smoothstep(-.012,.018,e); }
          float ic=0.; if(p.y>${(hp[1] + hr * 0.62).toFixed(3)}&&ax>.1){ ic=smoothstep(.45,.85,n.z)*smoothstep(-.02,.1,p.y-${(hp[1] + hr * 0.62).toFixed(3)}+.03*g); b=mix(b,vec3(1.),0.); mv=mix(mv,${R(BEYAZ)},smoothstep(.45,.8,n.z)*smoothstep(.1,.0,p.y-${(hp[1] + hr * 0.62).toFixed(3)})); }
          b=mix(b,mv,z); b=mix(b,${R('#ffc6c0')},ic*.92);
          b=mix(b,${R('#ffa9ae')},.55*mas(yum(vec3(ax,p.yz),vec3(${(hr * 0.8).toFixed(3)},${(hp[1] - hr * 0.34).toFixed(3)},${(hp[2] + hr * 0.55).toFixed(3)}),vec3(.05,.034,.07)),.6));
          float sr=smoothstep(${(y + 0.075).toFixed(3)},${(y + 0.115).toFixed(3)},p.y+.035*sin(p.z*30.+1.)+.02*g)*smoothstep(.13,.06,p.z); if(p.y<.56) b=mix(b,mv,sr*step(ax,.2)); /* sırtta dalga */
          b=mix(b,a,.6*smoothstep(.1,.045,p.y+.02*(g-.5))*step(p.y,.12)); return b; }`,
      },
    );
    // ---- yanak yüzgeçleri: ışınlı, saydam kenarlı
    const Y = new Yigin();
    iki(s => {
      for (let i = 0; i < 4; i++) {
        const e = 0.62 - i * 0.42,
          uz = hr * (0.86 - Math.abs(i - 1) * 0.13),
          a = [s * hr * 0.93, hp[1] + hr * (0.12 - i * 0.17), hp[2] + hr * 0.02],
          d = v.n([s, e, -0.42]),
          w = v.n(v.x(d, [0, 0.25, 1])),
          bag = { si: [A.isk.ix.head, 0, 0, 0], sw: [1, 0, 0, 0] };
        Y.agla(
          10,
          8,
          (u, t) => {
            const q = (t - 0.5) * 2,
              g = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.08)), 0.7) * uz * 0.23 * (1 - 0.12 * Math.abs(Math.sin(q * 7)) * u),
              bk = u * u * uz * 0.22;
            return { p: [0, 1, 2].map(k => a[k] + d[k] * uz * u * (1 - 0.1 * q * q) + w[k] * q * g + [0, bk * 0.8, -bk][k]), ek: [0, u, q, i], ao: lp(0.55, 1, u) };
          },
          bag,
        );
      }
    });
    const ym = govdeMat({
      puruz: 0.25,
      rim: '#d8ffff',
      rimK: 0.9,
      renk: `vec3 renk(vec3 p,vec3 n){ float u=vTr.x,q=vTr.y; float is=.5+.5*cos(q*13.); vec3 c=mix(${R(SU3)},${R(SU)},smoothstep(0.,.4,u)); c=mix(c,${R('#c6fff6')},smoothstep(.35,1.,u)*.85); return c*(.72+.42*is); }`,
      isi: `vec3 isi(vec3 p,vec3 n){ return ${R('#27d3dd')}*.16*vTr.x*(1.+.6*sin(uSaat*2.-vTr.x*6.)); }`,
      vert: 'transformed.x+=sign(position.x)*sin(uSaat*2.4+aTuy.w*.9)*.012*aTuy.y*aTuy.y; transformed.z+=cos(uSaat*2.+aTuy.w)*.01*aTuy.y*aTuy.y;',
      son: 'diffuseColor.a=mix(.96,.72,vTr.x);',
    });
    ym.side = THREE.DoubleSide;
    ym.transparent = true;
    A.deri(Y.bitir(true), ym, { sira: 2 });
    // ---- gözler: sağı kehribar, solu mavi
    const bebek = 'return length(vec2(q.x*1.75,q.y*.92))-.5;',
      ort = { ak: '#ffffff', R: 0.9, bebek, isik: 0.26 };
    iki(s =>
      A.goz(G, s, {
        x: goz[0],
        y: goz[1],
        r: [hr * 0.32, hr * 0.35, hr * 0.26],
        gom: 0.42,
        don: 0.7,
        yatik: -0.14,
        kapak: '#efe6dc',
        kirpik: '#1b2c3a',
        kirpikN: 2,
        acik: 56,
        altAcik: -60,
        mal: { ...ort, c: '#d17a10', c2: '#ffd75a' },
        mal2: { ...ort, c: '#1267c4', c2: '#6fe0ff' },
      }),
    );
    // ---- burun, ağız, bıyık
    const bh = G.vur([0, hp[1] - hr * 0.2, 2], [0, 0, -1]),
      bu = A.parca(0.01);
    bu.top('head', [0, 0.002, 0], [0.024, 0.013, 0.013]).top('head', [0, -0.009, 0.002], [0.01, 0.011, 0.01]);
    A.tak('head', new THREE.Mesh(ag(bu, { hucre: 0.003 }), parlak('#ff8b97', { roughness: 0.3, clearcoat: 1 })), [0, bh.p[1], bh.p[2]]);
    A.agiz(G, hp[1] - hr * 0.46, 0.066, { kedi: 1, en: 0.8, gul: 0.85, cizgi: '#54303a' });
    const bm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
    iki(s => {
      for (let i = 0; i < 3; i++) {
        const h = G.vur([s * hr * (0.24 + 0.03 * i), hp[1] - hr * (0.32 + i * 0.055), 2], [0, 0, -1]),
          d = v.n([s, 0.22 - i * 0.2, 0.12]);
        A.tak(
          'head',
          new THREE.Mesh(
            boru([[0, 0, 0], v.a(v.k(d, 0.09), [0, 0.008, 0]), v.a(v.k(d, 0.19), [0, -0.012, -0.03])], t => 0.0022 * (1 - t * 0.8), { U: 12, W: 5 }),
            bm,
          ),
          h.p,
          { golge: false },
        );
      }
    });
    // ---- köpük damlaları: kuyruğun ucunda döner
    const dm = new THREE.MeshPhysicalMaterial({ color: '#bdf6ff', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.62, envMapIntensity: 1.6 }),
      dg = new THREE.SphereGeometry(1, 16, 12),
      dl = [0.02, 0.014, 0.017, 0.011].map((q, i) => {
        const m = new THREE.Mesh(dg, dm);
        m.scale.setScalar(q);
        m.renderOrder = 4;
        A.tak('tail5', m, [0, y + 0.4, z0 + 0.03], { golge: false });
        m.userData = { i, y: m.position.clone(), q };
        return m;
      });
    A.tikler.push(() => {
      for (const m of dl) {
        const t = SAAT.value * 0.9 + m.userData.i * 1.57,
          k = m.userData.y;
        m.position.set(k.x + Math.cos(t) * 0.1, k.y + 0.05 + Math.sin(t * 1.3) * 0.07, k.z + 0.05 + Math.sin(t) * 0.07);
      }
    });
  },
};
