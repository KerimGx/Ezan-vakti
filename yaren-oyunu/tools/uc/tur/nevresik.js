// Nevreşik: ipte unutulmuş çiçekli nevresimden doğan uysal hayalet; içinde ay ışığı yanar, dantel eteği havada dalgalanır
import * as THREE from 'three';
import { ag, iki, ss, lp, v } from '../yontu.js';
import { govdeMat, R, hale, parlak, SAAT } from '../malzeme.js';
import { Yigin } from '../parcalar.js';
const T = 0.86, // tepe
  Y0 = 0.1; // etek ucu
const GL_CICEK = `
  /* nakış: beş yapraklı mavi çiçek, sarı göbek, iki yaprak. q çiçeğin merkezine göre */
  vec4 cicek(vec2 q,float d){ float r=length(q),a=atan(q.y,q.x)+d; float y=.62+.38*cos(a*5.); float m=1.-smoothstep(y*.92,y,r); vec3 c=mix(${R('#8fb9ff')},${R('#3f6fd8')},smoothstep(.15,.9,r)); c*=.86+.22*cos(a*5.+r*2.)*.5+.12*sin(r*42.); float g=1.-smoothstep(.2,.27,r); c=mix(c,${R('#ffcf52')},g);
    vec2 l=vec2(abs(q.x)-.98,q.y+.62); l=mat2(.8,.6,-.6,.8)*l; float yp=1.-smoothstep(.8,1.,length(l*vec2(2.,4.2))); return vec4(mix(${R('#69b97c')},c,max(m,g)),max(max(m,g),yp*.9)); }
  vec4 nakis(vec2 p){ vec2 h=vec2(p.x*9.,p.y*8.2); h.x+=.5*mod(floor(h.y),2.); vec2 i=floor(h),f=fract(h)-.5; float k=h13(vec3(mod(i.x,9.),i.y,3.)); f+=(vec2(k,fract(k*7.3))-.5)*.16; return cicek(f*(3.1+k*1.3),k*6.); }`;
export default {
  ad: 'nevresik',
  isim: 'Nevreşik',
  boy: 0.98,
  en: 0.42,
  meta: { plan: 'spirit' },
  iskelet(S) {
    S.kemik('hips', 'root', [0, 0.36, 0]).kemik('chest', 'hips', [0, 0.44, 0]).kemik('head', 'chest', [0, 0.54, 0]);
    S.kemik('tail1', 'hips', [0, 0.28, -0.02]).kemik('tail2', 'tail1', [0, 0.15, -0.05]);
    iki((s, n) => S.kemik('arm' + n, 'chest', [s * 0.17, 0.5, 0.03]).kemik('arm' + n + '2', 'arm' + n, [s * 0.285, 0.485, 0.075]));
  },
  kur(A) {
    // gövde: tepeden inen kumaş; aşağı indikçe pilelenir
    const ix = A.isk.ix,
      kol = (x, y, z) => {
        // kumaşın altından kalkan kollar: yanlarda dışa çekilmiş iki uç
        let k = 0;
        for (const s of [1, -1]) {
          const d = Math.hypot((y - 0.475) / 0.085, (z - 0.05) / 0.085);
          if (Math.sign(x) === s) k = Math.exp(-d * d * 0.8);
        }
        return k;
      },
      yer = (u, a) => {
        // u: 0 tepe, 1 etek
        // tepe yarım küre gibi açıyla, aşağısı düz iner: sivri uç kalmaz
        const f = Math.min(1, u / 0.34) * Math.PI * 0.5,
          h = u < 0.34 ? 0.6 + (T - 0.6) * Math.cos(f) : lp(0.6, Y0, (u - 0.34) / 0.66),
          bas = Math.pow(Math.sin(f), 0.92),
          boyun = 1 - 0.06 * Math.exp(-(((h - 0.47) / 0.06) ** 2)) * ss(0.6, 0.55, h),
          ac = ss(0.5, Y0, h);
        let r = (h > 0.6 ? 0.225 * bas : 0.225 * boyun) + ac * ac * 0.125;
        const pl = ss(0.44, Y0, h);
        r += pl * (0.024 * Math.sin(a * 7 + 0.6) + 0.014 * Math.sin(a * 11 + 2.1 + u * 3) + 0.01 * Math.sin(a * 17));
        let x = Math.sin(a) * r * 1.02,
          z = Math.cos(a) * r * 0.93,
          y = h + ac * 0.026 * Math.sin(a * 5 + 1);
        const yan = Math.abs(Math.sin(a)) ** 5 * kol(x, y, z * 0.4 + 0.03);
        x += Math.sign(x) * yan * 0.15;
        z += yan * 0.055;
        y += yan * 0.012;
        return [x, y, z];
      },
      Y = new Yigin(),
      U = 74,
      W = 132,
      e = 0.004;
    Y.agla(U, W, (u, w) => {
      const a = (0.5 - w) * Math.PI * 2,
        p = yer(u, a),
        d1 = v.c(yer(Math.min(1, u + e), a), yer(Math.max(0, u - e), a)),
        d2 = v.c(yer(Math.max(u, 0.004), a + e * 4), yer(Math.max(u, 0.004), a - e * 4)),
        n = u < 0.006 ? [0, 1, 0] : v.n(v.x(d1, d2)),
        kx = Math.abs(p[0]),
        dis = ss(0.2, 0.3, kx) * ss(0.3, 0.42, p[1]) * ss(0.62, 0.54, p[1]),
        k = p[0] > 0 ? 'L' : 'R',
        A2 = ss(0.27, 0.34, kx) * dis,
        L = [
          [ix.head, ss(0.5, 0.6, p[1]) * (1 - dis)],
          [ix.chest, ss(0.36, 0.48, p[1]) * ss(0.62, 0.52, p[1]) * (1 - dis)],
          [ix.hips, ss(0.48, 0.36, p[1]) * ss(0.12, 0.34, p[1]) * (1 - dis)],
          [ix.tail1, ss(0.34, 0.2, p[1]) * 0.55 * (1 - dis)],
          [ix.tail2, ss(0.24, 0.1, p[1]) * 0.45 * (1 - dis)],
          [ix['arm' + k], dis - A2],
          [ix[`arm${k}2`], A2],
        ]
          .sort((q, w) => w[1] - q[1])
          .slice(0, 4),
        t = L.reduce((q, w) => q + w[1], 0) || 1,
        kiv = 0.5 + 0.5 * Math.sin(a * 7 + 0.6);
      return {
        p,
        n,
        uv: [w, u],
        si: L.map(q => q[0]),
        sw: L.map(q => (t === 1 && !L[0][1] ? 1 : q[1] / t)),
        ao: lp(1, lp(0.62, 1, kiv), ss(0.42, 0.15, p[1])),
        ek: [0, u, a, dis],
      };
    });
    const g = Y.bitir();
    A.olcuAgi = g;
    const dalga = `{ float u=aTuy.y,a=aTuy.z; float k=smoothstep(.5,1.,u); transformed+=normal*k*(sin(a*3.+uSaat*2.1)*.016+sin(a*5.-uSaat*1.7)*.009); transformed.y+=k*sin(a*4.+uSaat*1.6)*.012; }`,
      mal = {
        puruz: 0.82,
        rim: '#a9cbff',
        rimK: 0.95,
        vert: dalga,
        bas: GL_CICEK,
        renk: `vec3 renk(vec3 p,vec3 n){ float u=vTr.x,a=vTr.y; vec3 c=${R('#f3f4ff')}; c=mix(c,${R('#d5e2ff')},smoothstep(.35,1.,u)*.7);
          vec2 q=vec2(a/6.2832+.5,p.y); float yz=smoothstep(.15,.27,length(vec2(p.x,p.y-.66)*vec2(1.,1.05)))+step(p.z,0.); /* yüzde nakış yok */
          vec4 k=nakis(vec2(q.x*2.,p.y*1.25)); c=mix(c,k.rgb,k.a*saturate(yz)*(1.-smoothstep(.86,.89,u)));
          float dk=smoothstep(.0045,.003,abs(u-.875))*step(.35,fract(a*26.))+smoothstep(.0045,.003,abs(u-.855))*step(.35,fract(a*26.+.5)); c=mix(c,${R('#5d8ff0')},saturate(dk)); /* dikiş */
          c=mix(c,${R('#ffb9cf')},.6*mas(length((vec2(abs(p.x),p.y)-vec2(.128,.605))/vec2(.036,.022)),.6)*step(0.,p.z)); return c; }`,
        yuk: `float yuk(vec3 p,vec3 n){ float u=vTr.x,a=vTr.y; vec4 k=nakis(vec2((a/6.2832+.5)*2.,p.y*1.25)); float yz=saturate(smoothstep(.15,.27,length(vec2(p.x,p.y-.66)))+step(p.z,0.))*(1.-smoothstep(.86,.89,u)); return k.a*yz*.0016+.005*fbm(vec3(p.x*5.,p.y*9.,p.z*5.)); }`,
        isi: `vec3 isi(vec3 p,vec3 n){ float u=vTr.x; float s=.8+.2*sin(uSaat*1.4+p.y*6.); return ${R('#7fb2ff')}*(.1+.5*smoothstep(.55,1.,u))*s; }`,
        son: `{ /* dantel: etek ucunda delikli işleme */ float u=vTr.x,a=vTr.y; float w=smoothstep(.885,.9,u); vec2 q=vec2(a*11.,(u-.9)*42.); vec2 f=vec2(fract(q.x)-.5,q.y); float del=min(length((f-vec2(0.,1.1))*vec2(1.,.62))-.27,min(length(vec2(abs(f.x)-.5,(f.y-2.5)*.6))-.2,length((f-vec2(0.,3.)))-.13)); float dis=(u-1.)*42.+.9*(1.-abs(cos(q.x*3.14159)))+.05;
          diffuseColor.a=mix(1.,smoothstep(-.03,.03,del)*smoothstep(.02,-.06,dis),w)*mix(.97,.8,smoothstep(.5,1.,u)); if(diffuseColor.a<.02) discard; }`,
      },
      m = govdeMat(mal),
      ic = govdeMat({
        ...mal,
        rimK: 0,
        renk: `vec3 renk(vec3 p,vec3 n){ return ${R('#9fb9ee')}*.55; }`,
        yuk: undefined,
        isi: `vec3 isi(vec3 p,vec3 n){ return mix(${R('#bfe0ff')},${R('#4a78e8')},smoothstep(.1,.42,p.y))*.75; }`,
      });
    m.transparent = ic.transparent = true;
    m.shadowSide = THREE.DoubleSide;
    ic.side = THREE.BackSide;
    A.deri(g, ic, { golge: false, sira: 1 });
    A.deri(g, m, { sira: 2 });
    // ---- oyuk gözler: içlerinde minik yıldızlar
    const P = A.parca(0.02).top('head', [0, 0.6, 0], [0.225 * 1.02, 0.262, 0.225 * 0.93]);
    iki(s =>
      A.goz(P, s, {
        x: 0.092,
        y: 0.665,
        r: [0.06, 0.08, 0.05],
        gom: 0.55,
        don: 0.75,
        yatik: 0.24,
        kapak: '#eef0ff',
        kirpik: '#39406e',
        acik: 82,
        altAcik: -78,
        mal: {
          c: '#0d1138',
          c2: '#39459c',
          ak: '#0b0d26',
          siyah: '#080a1e',
          R: 1.25,
          bebek: 'return .2;',
          isik: 0.4,
          alt: 1.15,
          ic: `{ vec2 yq=qd*5.; vec2 yi=floor(yq); vec2 yf=fract(yq)-.5; float yk=h13(vec3(yi,2.)); float ys=smoothstep(.16,.02,length(yf-(vec2(fract(yk*17.),fract(yk*31.))-.5)*.5))*step(.62,yk); ir+=vec3(.8,.9,1.)*ys*(.6+.6*sin(uSaat*3.+yk*40.)); }`,
        },
      }),
    );
    A.agiz(P, 0.572, 0.04, { en: 0.6, gul: 0.7, cizgi: '#4a4f86' });
    // ---- tahta mandallar: yaylı, iki parçalı
    const ah = govdeMat({
      puruz: 0.7,
      renk: `vec3 renk(vec3 p,vec3 n){ return mix(${R('#c98f55')},${R('#f0c88c')},gur(vec3(p.x*30.,p.y*8.,p.z*140.)))*(.85+.2*gur(p*200.)); }`,
    });
    iki((s, n) => {
      const G = A.parca(0.006),
        c = [s * 0.112, 0.8, 0.01];
      for (const q of [-1, 1])
        G.kap('head', [c[0] + s * 0.005 + q * 0.012, c[1] - 0.03, c[2]], [c[0] + s * 0.028 + q * 0.021, c[1] + 0.085, c[2]], 0.0125, 0.012, { yas: [[0, 0, 1], 0.9] });
      A.deri(G.P.length && ag(G, { hucre: 0.0065 }), ah);
      const y = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0036, 6, 18), parlak('#aab4c0', { metalness: 0.9, roughness: 0.3 })),
        k = y.clone();
      const gr = new THREE.Group();
      k.position.z = 0.012;
      y.position.z = -0.012;
      gr.add(y, k);
      gr.rotation.z = -s * 0.2;
      A.tak('head', gr, [c[0] + s * 0.016, c[1] + 0.028, c[2]]);
    });
    // ---- içindeki ay ışığı
    const h = hale('#8fc0ff', 1.15, 0.2),
      li = new THREE.PointLight('#9cc8ff', 0.5, 1.4, 1.5);
    A.tak('hips', h, [0, 0.36, -0.12], { golge: false });
    A.tak('hips', li, [0, 0.02, 0], { golge: false });
    A.tikler.push(() => {
      const t = SAAT.value;
      h.material.opacity = 0.17 + 0.05 * Math.sin(t * 1.4);
      li.intensity = 0.5 + 0.12 * Math.sin(t * 1.4);
    });
  },
};
