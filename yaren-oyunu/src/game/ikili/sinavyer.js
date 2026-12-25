// İkiz Sınavlar'ın yeri: su üstünde taş bahçe. Harita dünyaya buradan döner.
import * as THREE from 'three';
import { ZONES } from '../../world/zones.js';
import { SINAV, TEMA, HUCRE as C, MOTIF } from '../../data/sinav.js';
import { Geo, parca } from './arac.js';
export const ZEMIN = 0.5;
const DUVAR = { levha: 1, goz: 1, kaynak: 1 };
export const hx = i => (i - 9) * C;
export const hz = (b, j) => (j - (b.M.length - 1) / 2) * C;
export const hi = x => Math.round(x / C + 9);
export const hj = (b, z) => Math.round(z / C + (b.M.length - 1) / 2);
export const harf = (b, i, j) => b.M[j]?.[i] ?? '~';
export const duvar = (b, i, j) => {
  const c = harf(b, i, j);
  return c === '#' || !!DUVAR[b.N[c]?.t];
};
const su = c => c === '~';
/** bölümün durağan yapısı: zemin, çit, süs */
function yap(b) {
  const T = TEMA[b.tema];
  return W => {
    W.T.h = (x, z) => (su(harf(b, hi(x), hj(b, z))) ? -1.7 : ZEMIN);
    const g = new Geo(),
      R = b.M.length;
    for (let j = 0; j < R; j++)
      for (let i = 0; i < 19; i++) {
        const c = harf(b, i, j);
        if (su(c)) continue;
        const x = hx(i),
          z = hz(b, j),
          cam = b.N[c]?.t === 'cam',
          k = T.g[(i + j) % 2];
        if (cam) g.box(x, ZEMIN - 0.16, z, C - 0.1, 0.12, C - 0.1, '#a8d4e8', { gl: 0.6, bottom: 1 });
        else {
          g.box(x, -1.7, z, C, 2.2 - 0.05, C, T.c, { ao: 0.55 });
          g.box(x, ZEMIN - 0.06, z, C - 0.05, 0.06, C - 0.05, k);
        }
      }
    /* çit: yatay ve dikey uzanan sıralar */
    const cit = (x, z, w, d) => {
      g.box(x, ZEMIN, z, w, 0.82, d, T.c, { ao: 0.7 });
      g.box(x, ZEMIN + 0.82, z, w + 0.12, 0.13, d + 0.12, T.g[0]);
      W.boxes.push({ x, z, w: w / 2, d: d / 2, c: 1, s: 0 });
    };
    for (let j = 0; j < R; j++)
      for (let i = 0; i < 19; i++) {
        if (!duvar(b, i, j) || (duvar(b, i - 1, j) && i > 0)) continue;
        let n = 1;
        while (duvar(b, i + n, j)) n++;
        if (n > 1) cit(hx(i) + ((n - 1) * C) / 2, hz(b, j), n * C - (i === 0 || i + n === 19 ? 0.4 : 0), 0.8);
      }
    for (const i of [0, 18])
      for (let j = 0; j < R; j++) {
        if (!duvar(b, i, j) || (j > 0 && duvar(b, i, j - 1))) continue;
        let n = 1;
        while (duvar(b, i, j + n)) n++;
        cit(hx(i), hz(b, j) + ((n - 1) * C) / 2, 0.8, n * C - 0.4);
      }
    /* köşe direkleri ve fenerler */
    for (let j = 0; j < R; j++)
      if (b.M[j].startsWith('####') || b.M[j].startsWith('##'))
        for (const i of [0, 7, 11, 18]) {
          if (!duvar(b, i, j)) continue;
          const x = hx(i),
            z = hz(b, j);
          g.cyl(x, ZEMIN, z, 0.5, 0.42, 1.35, 8, T.g[1]);
          g.cyl(x, ZEMIN + 1.35, z, 0.56, 0.5, 0.14, 8, T.c);
          g.blob(x, ZEMIN + 1.72, z, 0.26, T.k, { em: 0.65, seg: 10 });
        }
    /* sudaki nilüferler */
    for (let q = 0; q < 26; q++) {
      const a = q * 2.399,
        r = q < 12 ? 0 : 19 + (q % 5) * 1.6,
        x = q < 12 ? Math.sin(a) * 1.5 : Math.sin(a) * r,
        z = q < 12 ? (q / 12 - 0.5) * R * C * 0.9 : Math.cos(a) * (r + R * 0.3);
      if (q >= 12 && Math.abs(x) < 15.6 && Math.abs(z) < (R * C) / 2 + 1) continue;
      g.cyl(x, 0.02, z, 0.42, 0.46, 0.04, 9, '#5fa86a');
      if (q % 3 === 0) g.blob(x, 0.16, z, [0.18, 0.14, 0.18], '#ffb0c8', { seg: 7 });
    }
    const m = parca(g);
    m.receiveShadow = true;
    W.scene.add(m);
  };
}
SINAV.forEach((b, n) => {
  const T = TEMA[b.tema],
    j = b.M.findIndex(r => r.includes('A'));
  Object.defineProperty(ZONES, 'ik_s' + n, {
    enumerable: false,
    value: {
      id: 'ik_s' + n,
      name: b.n,
      sub: b.d,
      size: 60,
      music: T.mus,
      amb: 'dalga_ses',
      arena: 'ova',
      gizli: 1,
      alcak: 1,
      aydin: 1,
      lvA: [40, 60],
      spawn: { x: hx(4), z: hz(b, j), ry: Math.PI },
      pal: { g1: '#7f9f8f', g2: '#6f8f82', g3: '#8faf9a', path: '#c4b79c', sand: '#8fa89f', rock: '#6f6f7c', rock2: '#565668', cl0: 0.7, cl1: 0.92 },
      flowers: ['#ffffff'],
      grassH: 0,
      light: { sun: T.s[2], c: T.s[0], i: T.s[1], sky: T.sky.mid, gr: T.w[1], hi: 1.5 },
      sky: T.sky,
      fog: T.fog,
      lamp: 0,
      water: { y: 0, a: T.w[0], b: T.w[1], foam: '#ffffff' },
      h: () => -1.7,
      flats: [],
      paths: [],
      exits: [],
      entry: {},
      build: yap(b),
    },
  });
});
// ---------- motif çizimi ----------
export function motifCiz(g, m, x, y, s, c) {
  const k = s / 11,
    M = MOTIF[m];
  g.fillStyle = c;
  for (let j = 0; j < 11; j++) for (let i = 0; i < 11; i++) if (M[j][i < 6 ? i : 10 - i] === '#') g.fillRect(x + i * k, y + j * k, k + 0.4, k + 0.4);
}
export const MOTIF_RENK = ['#e2574c', '#1d8b8c', '#e0902f', '#7a4fc0', '#3f8f4f', '#c0457f', '#3f6fc0', '#8f5a34', '#2b2142'];
/** motif dizisi levhası: L: [motif | -1 (bilinmiyor) | null (gizli)] */
export function motifDoku(L, o = {}) {
  const s = 96,
    c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = s * L.length;
  c.height = s;
  g.fillStyle = o.z || '#fff4dc';
  g.fillRect(0, 0, c.width, s);
  L.forEach((m, i) => {
    g.strokeStyle = o.k || '#b8925a';
    g.lineWidth = 6;
    g.strokeRect(i * s + 3, 3, s - 6, s - 6);
    if (m >= 0 && m != null) motifCiz(g, m, i * s + 15, 15, s - 30, MOTIF_RENK[m]);
    else {
      g.fillStyle = '#b8a888';
      g.font = `800 ${s * 0.6}px "Baloo 2",sans-serif`;
      g.textAlign = 'center';
      g.fillText('?', i * s + s / 2, s * 0.72);
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function levhaAg(w, hh, doku) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: doku, fog: false }));
  m.dok = d => {
    m.material.map.dispose();
    m.material.map = d;
    m.material.needsUpdate = true;
  };
  return m;
}
