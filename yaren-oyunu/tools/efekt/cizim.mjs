// Savaş efektlerinin çizilen görüntüleri: parçacık şekilleri (256) ve element mühürleri ile yer izleri (512).
// node tools/efekt/cizim.mjs → .cache/efekt/{sekil,muhur}.png (gri; koyuluk örtü ve parlaklıktır)
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url),
  { chromium } = require('playwright'),
  kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/* eslint-disable no-undef */
const sayfa = () => {
  const TAU = Math.PI * 2;
  let sd = 7;
  const rs = () => ((sd = (sd * 16807) % 2147483647), sd / 2147483647),
    ar = (a, b) => a + rs() * (b - a);
  let g, R;
  const gri = (v, a = 1) => `rgba(${(v * 255) | 0},${(v * 255) | 0},${(v * 255) | 0},${a})`,
    rad = (x, y, r, L) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      for (const [o, a, v = 1] of L) q.addColorStop(o, gri(v, a));
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    },
    yol = (f, dol, ciz, w) => {
      g.beginPath();
      f();
      if (dol != null) {
        g.fillStyle = typeof dol === 'number' ? gri(dol) : dol;
        g.fill();
      }
      if (ciz != null) {
        g.strokeStyle = gri(ciz);
        g.lineWidth = w;
        g.stroke();
      }
    },
    tekrar = (n, f) => {
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate((i / n) * TAU);
        f(i);
        g.restore();
      }
    },
    lin = (x0, y0, x1, y1, L) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      for (const [o, v, a = 1] of L) q.addColorStop(o, gri(v, a));
      return q;
    },
    cokgen = (n, r, q = 0, r2 = r) => {
      const m = r2 === r ? n : n * 2;
      for (let i = 0; i <= m; i++) {
        const a = (i / m) * TAU + q,
          d = i % 2 && r2 !== r ? r2 : r;
        g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, -Math.cos(a) * d);
      }
    },
    /** kırık çizgi: yıldırım */
    kirik = (x0, y0, x1, y1, sap, w, d = 0) => {
      let P = [
        [x0, y0],
        [x1, y1],
      ];
      for (let k = 0; k < 6; k++) {
        const Q = [P[0]];
        for (let i = 1; i < P.length; i++) {
          const [a, b] = P[i - 1],
            [c, e] = P[i],
            u = ar(-1, 1) * sap,
            L = Math.hypot(c - a, e - b) || 1;
          Q.push([(a + c) / 2 + (-(e - b) / L) * u, (b + e) / 2 + ((c - a) / L) * u], P[i]);
        }
        P = Q;
        sap *= 0.52;
      }
      for (let i = 1; i < P.length; i++) {
        const k = i / P.length;
        g.lineWidth = Math.max(1, w * (1 - k * (d ? 0.9 : 0.35)));
        g.beginPath();
        g.moveTo(...P[i - 1]);
        g.lineTo(...P[i]);
        g.stroke();
        if (d < 2 && rs() < 0.035 && k > 0.12 && k < 0.85) {
          const a = Math.atan2(y1 - y0, x1 - x0) + ar(-0.9, 0.9),
            l = Math.hypot(x1 - x0, y1 - y0) * ar(0.2, 0.42);
          kirik(P[i][0], P[i][1], P[i][0] + Math.cos(a) * l, P[i][1] + Math.sin(a) * l, l * 0.16, w * 0.5, d + 1);
        }
      }
    };
  /** ışıyan çizim: önce geniş ve sönük, sonra ince ve parlak */
  const isiyan = (f, b = [[22, 0.3], [9, 0.55], [0, 1]]) => {
    for (const [r, a] of b) {
      g.save();
      g.filter = r ? `blur(${r}px)` : 'none';
      g.globalAlpha = a;
      f();
      g.restore();
    }
  };
  // ================= 256'lık şekiller (merkez 0,0; yarı boy 120) =================
  const S = {
    glow: () => rad(0, 0, 124, [[0, 1], [0.1, 0.8], [0.28, 0.36], [0.55, 0.11], [0.8, 0.025], [1, 0]]),
    dot: () => rad(0, 0, 118, [[0, 1], [0.5, 1], [0.72, 0.55], [1, 0]]),
    star: () => {
      rad(0, 0, 90, [[0, 1], [0.15, 0.45], [0.5, 0.08], [1, 0]]);
      for (const [q, L, w] of [[0, 122, 7], [1, 122, 7], [0.5, 66, 5], [1.5, 66, 5]]) {
        g.save();
        g.rotate((q * Math.PI) / 2);
        for (const s of [1, -1]) {
          const f = lin(0, 0, L * s, 0, [[0, 1], [0.25, 1, 0.8], [1, 1, 0]]);
          yol(() => { g.moveTo(0, -w); g.quadraticCurveTo(L * 0.12 * s, -1.6, L * s, 0); g.quadraticCurveTo(L * 0.12 * s, 1.6, 0, w); }, f);
        }
        g.restore();
      }
    },
    ring: () => {
      isiyan(() => yol(() => g.arc(0, 0, 96, 0, TAU), null, 1, 7), [[10, 0.8], [3, 0.6], [0, 1]]);
    },
    leaf: () => {
      g.rotate(0.5);
      yol(() => { g.moveTo(0, -112); g.bezierCurveTo(70, -60, 62, 40, 0, 96); g.bezierCurveTo(-62, 40, -70, -60, 0, -112); }, lin(-60, 0, 60, 0, [[0, 0.62], [0.49, 0.78], [0.51, 1], [1, 0.9]]));
      yol(() => { g.moveTo(0, -104); g.lineTo(0, 118); }, null, 0.45, 6);
      for (let i = -3; i < 4; i++) for (const s of [1, -1]) yol(() => { g.moveTo(0, i * 24 + 10); g.quadraticCurveTo(22 * s, i * 24 - 6, 42 * s * (1 - Math.abs(i - 0.3) * 0.17), i * 24 - 26); }, null, 0.55, 3);
    },
    mese: () => {
      g.rotate(-0.4);
      yol(() => { g.moveTo(0, -112); for (const s of [1, -1]) { const L = s > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]; for (const i of L) { const y = -84 + i * 46, w = [36, 58, 60, 40][i]; if (s > 0) { g.quadraticCurveTo(w * 1.3, y - 14, w, y + 14); g.quadraticCurveTo(w * 0.6, y + 26, 20, y + 26); } else { g.quadraticCurveTo(-w * 0.6, y + 26, -w, y + 14); g.quadraticCurveTo(-w * 1.3, y - 14, i ? -20 : 0, i ? y - 20 : -112); } } if (s > 0) g.lineTo(-20, 82); } }, lin(-60, 0, 60, 0, [[0, 0.66], [0.49, 0.8], [0.51, 1], [1, 0.88]]));
      yol(() => { g.moveTo(0, -90); g.lineTo(0, 120); }, null, 0.45, 7);
    },
    petal: () => {
      g.rotate(0.35);
      yol(() => { g.moveTo(0, 108); g.bezierCurveTo(-88, 40, -70, -84, -18, -104); g.quadraticCurveTo(0, -84, 18, -104); g.bezierCurveTo(70, -84, 88, 40, 0, 108); }, lin(0, 108, 0, -108, [[0, 0.6], [0.45, 0.88], [1, 1]]));
      for (const x of [-20, 0, 20]) yol(() => { g.moveTo(0, 90); g.quadraticCurveTo(x * 1.5, 10, x * 1.7, -60); }, null, 0.72, 3);
    },
    feather: () => {
      g.rotate(0.55);
      yol(() => { g.moveTo(0, -118); g.bezierCurveTo(44, -70, 40, 40, 6, 76); g.lineTo(-6, 76); g.bezierCurveTo(-34, 30, -40, -60, 0, -118); }, lin(-40, 0, 44, 0, [[0, 0.68], [0.46, 0.86], [0.5, 1], [1, 0.9]]));
      g.globalCompositeOperation = 'destination-out';
      for (const [s, y] of [[1, -20], [1, 22], [-1, 2], [-1, 44], [1, 52]]) yol(() => { g.moveTo(4 * s, y + 8); g.lineTo(48 * s, y - 20); g.lineTo(48 * s, y - 9); }, 1);
      g.globalCompositeOperation = 'source-over';
      yol(() => { g.moveTo(0, -100); g.quadraticCurveTo(4, 20, 0, 120); }, null, 0.5, 5);
    },
    flake: () => {
      g.lineCap = 'round';
      isiyan(() => tekrar(6, () => { yol(() => { g.moveTo(0, 0); g.lineTo(0, -104); for (const [y, l] of [[-36, 20], [-60, 30], [-82, 18]]) for (const s of [1, -1]) { g.moveTo(0, y); g.lineTo(l * s, y - l * 0.62); } }, null, 1, 8); }), [[7, 0.6], [0, 1]]);
      yol(() => cokgen(6, 20, 0), 1);
    },
    kristal: () => {
      for (const [a, l, w, v] of [[-0.55, 74, 17, 0.72], [0.5, 82, 19, 0.8], [0, 112, 24, 0.95]]) {
        g.save(); g.translate(0, 92); g.rotate(a);
        yol(() => { g.moveTo(-w, 0); g.lineTo(-w, -l * 1.3); g.lineTo(0, -l * 1.78); g.lineTo(0, 0); }, v * 0.72);
        yol(() => { g.moveTo(w, 0); g.lineTo(w, -l * 1.3); g.lineTo(0, -l * 1.78); g.lineTo(0, 0); }, v);
        yol(() => { g.moveTo(-w * 0.3, -8); g.lineTo(-w * 0.3, -l * 1.42); }, null, 1, 3);
        g.restore();
      }
    },
    drop: () => {
      yol(() => { g.moveTo(0, -112); g.bezierCurveTo(22, -46, 66, -4, 66, 42); g.arc(0, 42, 66, 0, Math.PI); g.bezierCurveTo(-66, -4, -22, -46, 0, -112); }, lin(-60, -60, 60, 100, [[0, 0.98], [0.5, 0.72], [1, 0.9]]));
      yol(() => g.ellipse(-26, 34, 11, 26, 0.35, 0, TAU), 1);
    },
    chip: () => {
      yol(() => { g.moveTo(-72, -52); g.lineTo(34, -92); g.lineTo(90, 10); g.lineTo(24, 88); g.lineTo(-84, 44); g.closePath(); }, 0.62);
      yol(() => { g.moveTo(-72, -52); g.lineTo(34, -92); g.lineTo(8, -14); g.closePath(); }, 1);
      yol(() => { g.moveTo(34, -92); g.lineTo(90, 10); g.lineTo(8, -14); }, 0.82);
      yol(() => { g.moveTo(-72, -52); g.lineTo(8, -14); g.lineTo(-84, 44); }, 0.74);
      yol(() => { g.moveTo(24, 88); g.lineTo(-84, 44); g.lineTo(8, -14); }, 0.5);
    },
    kiymik: () => {
      yol(() => { g.moveTo(-18, -110); g.lineTo(26, -30); g.lineTo(16, 104); g.lineTo(-26, 30); }, 0.68);
      yol(() => { g.moveTo(-18, -110); g.lineTo(26, -30); g.lineTo(-2, 0); g.lineTo(-26, 30); }, 1);
    },
    bolt: () => {
      g.strokeStyle = '#fff'; g.lineCap = 'round';
      const q = sd; isiyan(() => { sd = q; kirik(0, -114, 6, 114, 46, 9); }, [[12, 0.7], [0, 1]]);
    },
    slash: () => {
      yol(() => { g.moveTo(-120, 56); g.quadraticCurveTo(-4, -96, 120, -62); g.quadraticCurveTo(10, -58, -120, 56); }, lin(-120, 0, 120, 0, [[0, 1, 0], [0.4, 1, 0.8], [1, 1]]));
    },
    swirl: () => {
      g.lineCap = 'round';
      for (let k = 0; k < 3; k++) for (let i = 0; i < 60; i++) {
        const f = t => { const a = t * 4.6 + k * 2.094, r = 12 + t * 104; return [Math.cos(a) * r, Math.sin(a) * r]; }, t = i / 60;
        g.globalAlpha = Math.min(1, (1 - t) * 1.7);
        yol(() => { g.moveTo(...f(t)); g.lineTo(...f(t + 0.018)); }, null, 1, 3 + 15 * Math.sin(Math.min(1, t * 1.6 + 0.15) * 3.1) * (1 - t * 0.6));
      }
    },
    heart: () => {
      yol(() => { g.moveTo(0, 96); g.bezierCurveTo(-150, -12, -84, -122, 0, -48); g.bezierCurveTo(84, -122, 150, -12, 0, 96); }, lin(0, -90, 0, 96, [[0, 1], [1, 0.74]]));
      yol(() => g.ellipse(-46, -42, 13, 22, 0.7, 0, TAU), 1);
    },
    shadow: () => rad(0, 0, 122, [[0, 0.8], [0.55, 0.45], [1, 0]]),
    /* ince uzun kıvılcım: hız yönünde uzar */
    kivil: () => {
      yol(() => g.ellipse(0, 0, 15, 116, 0, 0, TAU), lin(0, 116, 0, -116, [[0, 1, 0], [0.6, 1, 0.75], [0.9, 1], [1, 1, 0.7]]));
      g.filter = 'blur(6px)'; g.globalAlpha = 0.5; yol(() => g.ellipse(0, -30, 20, 74, 0, 0, TAU), 1);
    },
    baloncuk: () => {
      rad(0, 0, 112, [[0, 0.06], [0.72, 0.12], [0.9, 0.6], [0.955, 1], [1, 0]]);
      g.lineCap = 'round';
      yol(() => g.arc(0, 0, 84, 3.5, 4.5), null, 1, 14);
      yol(() => g.arc(0, 0, 86, 0.55, 0.9), null, 0.8, 9);
    },
    kum: () => { for (let i = 0; i < 90; i++) { const a = rs() * TAU, d = Math.sqrt(rs()) * 104; yol(() => g.arc(Math.cos(a) * d, Math.sin(a) * d, ar(2, 7), 0, TAU), ar(0.55, 1)); } },
    nota: () => {
      yol(() => { g.moveTo(-34, 74); g.lineTo(-34, -84); g.lineTo(64, -106); g.lineTo(64, 52); g.lineTo(48, 52); g.lineTo(48, -70); g.lineTo(-18, -54); g.lineTo(-18, 74); }, 0.95);
      for (const [x, y] of [[-44, 76], [38, 54]]) yol(() => g.ellipse(x, y, 30, 22, -0.4, 0, TAU), 1);
    },
    uyku: () => { yol(() => { g.moveTo(-62, -80); g.lineTo(66, -80); g.lineTo(66, -56); g.lineTo(-20, 54); g.lineTo(68, 54); g.lineTo(68, 84); g.lineTo(-70, 84); g.lineTo(-70, 58); g.lineTo(16, -50); g.lineTo(-62, -50); }, 1); },
    /* sekiz köşeli Selçuklu yıldızı */
    yildiz8: () => { for (const [r, v] of [[104, 0.75], [78, 1]]) for (const q of [0, Math.PI / 4]) yol(() => cokgen(4, r, q), v); yol(() => cokgen(8, 34, 0), 0.55); },
    fener: () => {
      rad(0, 8, 118, [[0, 0.8], [0.4, 0.35], [1, 0]]);
      yol(() => { g.moveTo(-30, -58); g.lineTo(30, -58); g.lineTo(50, -20); g.lineTo(34, 62); g.lineTo(-34, 62); g.lineTo(-50, -20); }, 1);
      for (const x of [-20, 0, 20]) yol(() => { g.moveTo(x * 1.3, -56); g.lineTo(x * 1.5, 62); }, null, 0.5, 4);
      yol(() => { g.moveTo(-36, -60); g.quadraticCurveTo(0, -104, 36, -60); }, 0.6);
      yol(() => g.rect(-38, 62, 76, 13), 0.6);
      yol(() => g.arc(0, -98, 11, 0, TAU), null, 0.7, 6);
    },
    ayak: () => { for (const [x, y, q] of [[-34, 26, -0.15], [36, -34, 0.15]]) { g.save(); g.translate(x, y); g.rotate(q); yol(() => g.ellipse(0, 16, 20, 34, 0, 0, TAU), 0.95); yol(() => g.ellipse(0, 58, 15, 14, 0, 0, TAU), 0.95); for (let i = 0; i < 5; i++) yol(() => g.arc(-19 + i * 9.5, -28 - Math.sin((i / 4) * 2.4 + 0.4) * 9, 6 - i * 0.4, 0, TAU), 1); g.restore(); } },
    goz: () => {
      yol(() => { g.moveTo(-114, 0); g.quadraticCurveTo(0, -96, 114, 0); g.quadraticCurveTo(0, 96, -114, 0); }, 1);
      yol(() => g.arc(0, 0, 42, 0, TAU), 0.35); yol(() => g.ellipse(0, 0, 13, 40, 0, 0, TAU), 0.06); yol(() => g.arc(-14, -18, 9, 0, TAU), 1);
    },
    cicek: () => {
      tekrar(6, i => yol(() => { g.moveTo(0, 0); g.bezierCurveTo(-50, -40, -36, -112, 0, -108); g.bezierCurveTo(36, -112, 50, -40, 0, 0); }, lin(0, 0, 0, -110, [[0, 0.5], [0.5, i % 2 ? 0.82 : 0.92], [1, 1]])));
      yol(() => g.arc(0, 0, 22, 0, TAU), 0.42); tekrar(8, () => yol(() => g.arc(0, -13, 4.4, 0, TAU), 1));
    },
    dis: () => {
      // karşılıklı iki çene: yay üzerinde kıvrık dişler, köpek dişleri uzun
      for (const s of [1, -1]) {
        yol(() => { for (let i = 0; i <= 20; i++) { const t = i / 10 - 1; g[i ? 'lineTo' : 'moveTo'](t * 104, s * (-112 + 40 * t * t)); } for (let i = 20; i >= 0; i--) { const t = i / 10 - 1; g.lineTo(t * 100, s * (-98 + 40 * t * t)); } }, 0.55);
        for (let i = 0; i < 7; i++) { const t = (i - 3) / 3.2, l = [34, 50, 82, 40, 82, 50, 34][i] * (s > 0 ? 1 : 0.86), w = [11, 13, 16, 13, 16, 13, 11][i], y = -100 + 40 * t * t; g.save(); g.scale(1, s); g.translate(t * 101, y); g.rotate(t * 0.42); const k = -t * 9; yol(() => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.8 + k, l * 0.55, k * 1.6, l); g.quadraticCurveTo(w * 0.9 + k, l * 0.5, w, 0); g.quadraticCurveTo(0, -7, -w, 0); }, lin(-w, 0, w, 0, [[0, 0.62], [0.4, 1], [1, 0.72]])); g.restore(); }
      }
    },
    isin: () => { yol(() => { g.moveTo(-7, 118); g.lineTo(7, 118); g.lineTo(52, -118); g.lineTo(-52, -118); }, lin(0, 118, 0, -118, [[0, 1], [0.35, 1, 0.55], [1, 1, 0]])); g.filter = 'blur(10px)'; g.globalAlpha = 0.5; yol(() => { g.moveTo(-8, 110); g.lineTo(8, 110); g.lineTo(34, -80); g.lineTo(-34, -80); }, lin(0, 118, 0, -118, [[0, 1], [1, 1, 0]])); },
    pul: () => { rad(0, 0, 100, [[0, 0.5], [0.5, 0.25], [1, 0]]); yol(() => { g.moveTo(0, -84); g.lineTo(26, 0); g.lineTo(0, 84); g.lineTo(-26, 0); }, lin(-26, 0, 26, 0, [[0, 0.6], [0.5, 1], [1, 0.8]])); },
    kalp2: () => { yol(() => cokgen(5, 108, 0, 46), lin(0, -108, 0, 108, [[0, 1], [1, 0.78]])); },
    findik: () => { yol(() => { g.moveTo(0, 92); g.bezierCurveTo(-78, 70, -84, -18, -58, -40); g.lineTo(58, -40); g.bezierCurveTo(84, -18, 78, 70, 0, 92); }, lin(-70, 0, 70, 0, [[0, 0.5], [0.35, 0.92], [1, 0.6]])); yol(() => { g.moveTo(-68, -28); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(-68 + i * 17 - 8, i % 2 ? -10 : -4, -68 + i * 17, -30); g.quadraticCurveTo(40, -92, 0, -92); g.quadraticCurveTo(-40, -92, -68, -28); }, 0.42); },
    pence: () => { for (const x of [-52, 0, 52]) { g.save(); g.translate(x, 0); g.rotate(0.24); yol(() => { g.moveTo(0, -116); g.quadraticCurveTo(24, 0, 0, 116); g.quadraticCurveTo(-7, 0, 0, -116); }, lin(0, -116, 0, 116, [[0, 1, 0.5], [0.3, 1], [1, 1, 0.3]])); g.restore(); } },
  };
  /* çarşaflı hayalet: şaşırtan yüz */
  S.hayaletcik = () => {
    g.save(); g.filter = 'blur(9px)'; g.globalAlpha = 0.5; yol(() => g.ellipse(0, 0, 84, 108, 0, 0, TAU), 0.9); g.restore();
    yol(() => { g.moveTo(-74, 104); g.bezierCurveTo(-88, 0, -86, -110, 0, -112); g.bezierCurveTo(86, -110, 88, 0, 74, 104); g.quadraticCurveTo(56, 82, 38, 104); g.quadraticCurveTo(18, 80, 0, 102); g.quadraticCurveTo(-18, 80, -38, 104); g.quadraticCurveTo(-56, 82, -74, 104); }, lin(-80, 0, 80, 0, [[0, 0.72], [0.4, 1], [1, 0.78]]));
    for (const s of [1, -1]) yol(() => g.ellipse(30 * s, -34, 15, 24, 0, 0, TAU), 0.12);
    yol(() => g.ellipse(0, 22, 20, 28, 0, 0, TAU), 0.12);
  };
  S.yarasa = () => {
    for (const s of [1, -1]) { g.save(); g.scale(s, 1); yol(() => { g.moveTo(0, -14); g.quadraticCurveTo(30, -64, 116, -54); g.quadraticCurveTo(96, -20, 104, 26); g.quadraticCurveTo(78, 4, 62, 34); g.quadraticCurveTo(42, 10, 24, 46); g.lineTo(0, 50); }, lin(0, 0, 116, 0, [[0, 0.75], [1, 1]])); yol(() => { g.moveTo(4, -30); g.lineTo(16, -62); g.lineTo(24, -20); }, 0.9); g.restore(); }
    yol(() => g.ellipse(0, 4, 24, 44, 0, 0, TAU), 0.7); for (const s of [1, -1]) yol(() => g.arc(9 * s, -18, 5, 0, TAU), 1);
  };
  S.kart = () => {
    g.rotate(-0.12); yol(() => g.rect(-84, -100, 168, 200), 1); yol(() => g.rect(-68, -84, 136, 128), 0.5); yol(() => { g.moveTo(-68, 44); g.lineTo(-20, -24); g.lineTo(10, 14); g.lineTo(34, -12); g.lineTo(68, 44); }, 0.74); yol(() => g.arc(30, -50, 15, 0, TAU), 0.95);
  };
  S.parilti = () => {
    // büyük parlama: dört uzun, dört kısa ince ışın ve yumuşak göbek
    rad(0, 0, 96, [[0, 0.95], [0.16, 0.6], [0.45, 0.17], [1, 0]]);
    for (let k = 0; k < 8; k++) { const l = k % 2 ? 62 : 122, w = k % 2 ? 6 : 8; g.save(); g.rotate((k * TAU) / 8); yol(() => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.25, -l * 0.35, 0, -l); g.quadraticCurveTo(w * 0.25, -l * 0.35, w, 0); }, lin(0, 0, 0, -l, [[0, 1], [0.55, 0.85, 0.85], [1, 0.6, 0]])); g.restore(); }
  };
  for (let i = 0; i < 6; i++) S['elektrik' + i] = () => {
    const q = sd + i * 911, n = 3 + (i % 3);
    isiyan(() => { sd = q; g.strokeStyle = '#fff'; g.lineCap = 'round'; const a0 = rs() * TAU; for (let k = 0; k < n; k++) { const a = a0 + (k / n) * TAU + ar(-0.4, 0.4), l = ar(70, 118); kirik(Math.cos(a) * 8, Math.sin(a) * 8, Math.cos(a) * l, Math.sin(a) * l, 30, 7, 1); } }, [[13, 0.65], [3, 0.6], [0, 1]]);
    sd = q + 77;
  };
  for (let i = 0; i < 4; i++) S['carpma' + i] = () => {
    const q = sd + i * 313; sd = q;
    rad(0, 0, 70, [[0, 1], [0.5, 0.75], [1, 0]]);
    const n = 15 + i * 2;
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU + ar(-0.12, 0.12), l = ar(56, 120) * (k % 3 ? 0.78 : 1), w = ar(5, 13); g.save(); g.rotate(a); yol(() => { g.moveTo(-w, 0); g.lineTo(0, -l); g.lineTo(w, 0); }, lin(0, 0, 0, -l, [[0, 1], [0.7, 1, 0.9], [1, 1, 0.1]])); g.restore(); }
  };
  // ================= 512'lik mühürler ve yer izleri (merkez 0,0; yarı boy 240) =================
  const cerceve = (dis = 232, dil = 0) => {
      yol(() => g.arc(0, 0, dis, 0, TAU), null, 1, 5);
      yol(() => g.arc(0, 0, dis - 13, 0, TAU), null, 0.7, 2.5);
      if (dil) tekrar(dil, () => yol(() => { g.moveTo(0, -dis + 16); g.lineTo(7, -dis + 28); g.lineTo(0, -dis + 40); g.lineTo(-7, -dis + 28); }, 0.9));
    },
    rumi = (y0, y1, w, v = 1, lw = 5) => yol(() => { g.moveTo(0, y0); g.bezierCurveTo(w, y0 + (y1 - y0) * 0.25, w * 0.9, y0 + (y1 - y0) * 0.75, 0, y1); g.bezierCurveTo(-w * 0.9, y0 + (y1 - y0) * 0.75, -w, y0 + (y1 - y0) * 0.25, 0, y0); }, null, v, lw);
  const M = {
    koz: () => {
      cerceve(232, 24);
      tekrar(8, () => { yol(() => { g.moveTo(0, -196); g.bezierCurveTo(44, -140, 34, -104, 0, -84); g.bezierCurveTo(-20, -104, -30, -124, -12, -146); g.bezierCurveTo(-8, -166, -8, -180, 0, -196); }, null, 1, 6); yol(() => { g.moveTo(2, -150); g.quadraticCurveTo(16, -118, 0, -100); g.quadraticCurveTo(-10, -116, 2, -150); }, 0.8); });
      tekrar(8, () => { g.rotate(TAU / 16); yol(() => { g.moveTo(-30, -78); g.quadraticCurveTo(0, -128, 30, -78); }, null, 0.85, 4); });
      yol(() => g.arc(0, 0, 76, 0, TAU), null, 1, 4); yol(() => cokgen(8, 66, 0, 34), null, 1, 5); rad(0, 0, 40, [[0, 1], [0.4, 0.5], [1, 0]]);
    },
    su: () => {
      cerceve(232);
      for (const [r, n, w] of [[196, 14, 20], [156, 11, 18], [116, 8, 16]]) tekrar(n, () => { const b = (Math.PI * r) / n; yol(() => { g.moveTo(-b, -r); g.quadraticCurveTo(-b * 0.4, -r - w * 1.4, 0, -r); g.quadraticCurveTo(b * 0.4, -r + w * 1.4, b, -r); }, null, 1, 5); });
      yol(() => g.arc(0, 0, 88, 0, TAU), null, 0.8, 3);
      tekrar(3, () => { yol(() => { g.moveTo(0, -78); g.bezierCurveTo(10, -50, 26, -40, 22, -22); g.arc(0, -24, 22, 0, Math.PI); g.bezierCurveTo(-26, -40, -10, -50, 0, -78); }, null, 1, 5); });
    },
    yaprak: () => {
      cerceve(232, 16);
      tekrar(8, () => { rumi(-200, -86, 46, 1, 5); yol(() => { g.moveTo(0, -186); g.lineTo(0, -92); for (const y of [-160, -138, -116]) for (const s of [1, -1]) { g.moveTo(0, y + 12); g.lineTo(18 * s, y - 4); } }, null, 0.7, 3); });
      tekrar(8, () => { g.rotate(TAU / 16); yol(() => { g.moveTo(0, -206); g.quadraticCurveTo(16, -186, 0, -166); g.quadraticCurveTo(-16, -186, 0, -206); }, 0.9); yol(() => { g.moveTo(0, -166); g.lineTo(0, -104); }, null, 0.7, 3); });
      tekrar(6, () => rumi(-74, -14, 34, 1, 5)); yol(() => g.arc(0, 0, 82, 0, TAU), null, 0.8, 3); yol(() => g.arc(0, 0, 13, 0, TAU), 1);
    },
    tas: () => {
      cerceve(232);
      for (const q of [0, 1, 2]) yol(() => cokgen(4, 216, (q * Math.PI) / 6), null, 0.9, 5);
      yol(() => cokgen(12, 150, 0, 112), null, 1, 5); for (const q of [0, Math.PI / 4]) yol(() => cokgen(4, 98, q), null, 1, 6); yol(() => cokgen(8, 52, Math.PI / 8), null, 0.9, 5); yol(() => cokgen(8, 24, 0, 11), 1);
    },
    yel: () => {
      cerceve(232); g.lineCap = 'round';
      tekrar(6, () => { yol(() => { for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * 1.9, r = 62 + t * 146; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); } }, null, 1, 6); yol(() => { for (let i = 0; i <= 30; i++) { const t = i / 30, a = 1.9 - t * 4.4, r = 26 * (1 - t * 0.75), X = Math.sin(1.72) * 182, Y0 = -Math.cos(1.72) * 182; g[i ? 'lineTo' : 'moveTo'](X + Math.sin(a) * r, Y0 - Math.cos(a) * r); } }, null, 0.9, 4); });
      yol(() => g.arc(0, 0, 56, 0, TAU), null, 0.8, 4); tekrar(3, () => yol(() => { for (let i = 0; i <= 24; i++) { const t = i / 24, a = t * 3, r = 6 + t * 40; g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, -Math.cos(a) * r); } }, null, 1, 5));
    },
    simsek: () => {
      cerceve(232);
      for (const [r, n, w, lw] of [[196, 20, 17, 6], [72, 10, 12, 5]]) yol(() => { for (let i = 0; i <= n * 2; i++) { const a = (i / (n * 2)) * TAU, d = r + (i % 2 ? w : -w); g[i ? 'lineTo' : 'moveTo'](Math.sin(a) * d, -Math.cos(a) * d); } }, null, 1, lw);
      tekrar(6, () => yol(() => { g.moveTo(10, -172); g.lineTo(-22, -122); g.lineTo(-1, -126); g.lineTo(-12, -88); g.lineTo(24, -142); g.lineTo(2, -138); }, 1));
      yol(() => g.arc(0, 0, 166, 0, TAU), null, 0.6, 2.5); rumi(-46, 46, 30, 1, 5); g.rotate(Math.PI / 2); rumi(-46, 46, 30, 1, 5);
    },
    buz: () => {
      cerceve(232, 12); g.lineCap = 'round';
      tekrar(6, () => { yol(() => { g.moveTo(0, 0); g.lineTo(0, -206); for (const [y, l] of [[-66, 40], [-104, 58], [-144, 42], [-176, 24]]) for (const s of [1, -1]) { g.moveTo(0, y); g.lineTo(l * s * 0.86, y - l * 0.5); } }, null, 1, 6); });
      tekrar(6, () => { g.rotate(TAU / 12); yol(() => { g.moveTo(0, -200); g.lineTo(12, -168); g.lineTo(0, -128); g.lineTo(-12, -168); g.closePath(); }, null, 0.9, 4); });
      yol(() => cokgen(6, 46, 0), null, 1, 5); yol(() => cokgen(6, 74, Math.PI / 6), null, 0.8, 4);
    },
    golge: () => {
      cerceve(232);
      tekrar(8, i => { const f = (i / 8) * TAU, r = 150, c = Math.abs(((i + 4) % 8) - 4) / 4; g.save(); yol(() => g.arc(0, -r, 25, 0, TAU), null, 0.8, 3); g.beginPath(); g.arc(0, -r, 25, 0, TAU); g.clip(); yol(() => g.arc(50 * c * (i < 4 ? 1 : -1), -r, 25, 0, TAU), 0); yol(() => { g.rect(-30, -r - 30, 60, 60); g.arc(26 * (0.2 + 1.6 * c) * (i < 4 ? 1 : -1), -r, 25, 0, TAU, true); }, 0.95); g.restore(); void f; });
      // ay tutulması: karanlık disk, çevresinde ince ışık tacı ve pırıltılar
      tekrar(24, i => yol(() => { g.moveTo(0, -192); g.lineTo(0, i % 3 ? -200 : -214); }, null, 0.9, 4));
      isiyan(() => yol(() => g.arc(0, 0, 80, 0, TAU), null, 1, 9), [[14, 0.8], [0, 1]]);
      tekrar(18, i => yol(() => { g.moveTo(-5, -88); g.lineTo(0, i % 2 ? -104 : -116); g.lineTo(5, -88); }, 1));
      yol(() => g.arc(0, 0, 58, 0, TAU), null, 0.6, 3); tekrar(6, () => rumi(-52, -16, 15, 0.9, 4));
    },
    hayalet: () => {
      cerceve(232); g.lineCap = 'round';
      tekrar(7, () => { yol(() => { g.moveTo(0, -204); g.bezierCurveTo(30, -196, 38, -150, 18, -128); g.quadraticCurveTo(12, -110, 26, -92); g.quadraticCurveTo(4, -96, 0, -112); g.quadraticCurveTo(-8, -98, -28, -98); g.quadraticCurveTo(-16, -112, -20, -130); g.bezierCurveTo(-36, -152, -28, -196, 0, -204); }, null, 1, 5); for (const s of [1, -1]) yol(() => g.ellipse(9 * s, -164, 4.6, 8, 0, 0, TAU), 1); });
      yol(() => g.arc(0, 0, 80, 0, TAU), null, 0.8, 3); yol(() => { g.moveTo(-20, -40); g.lineTo(20, -40); g.lineTo(34, -14); g.lineTo(23, 42); g.lineTo(-23, 42); g.lineTo(-34, -14); g.closePath(); g.moveTo(-24, -42); g.quadraticCurveTo(0, -70, 24, -42); }, null, 1, 5); rad(0, 6, 34, [[0, 1], [0.5, 0.4], [1, 0]]);
    },
    isik: () => {
      cerceve(232, 32);
      yol(() => cokgen(16, 190, 0, 148), null, 1, 5); yol(() => cokgen(16, 142, Math.PI / 16, 108), null, 0.9, 4);
      tekrar(8, () => rumi(-100, -30, 30, 1, 5)); tekrar(8, () => { g.rotate(TAU / 16); yol(() => g.arc(0, -88, 7, 0, TAU), 1); }); yol(() => cokgen(8, 28, 0, 13), 1);
    },
    /* kule saatinin kadranı */
    saat: () => {
      cerceve(232); tekrar(60, i => yol(() => { g.moveTo(0, -212); g.lineTo(0, i % 5 ? -204 : -194); }, null, 1, i % 5 ? 2.5 : 6));
      const N = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; g.fillStyle = '#fff'; g.font = '700 38px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; tekrar(12, i => g.fillText(N[i], 0, -166)); yol(() => g.arc(0, 0, 132, 0, TAU), null, 0.7, 3); tekrar(12, () => rumi(-122, -84, 14, 0.7, 3));
    },
    /* büyük güneş şemsesi */
    semse: () => { tekrar(24, i => yol(() => { g.moveTo(-11, -128); g.quadraticCurveTo(i % 2 ? 14 : -4, -176, 0, i % 2 ? -206 : -236); g.quadraticCurveTo(i % 2 ? 4 : 12, -176, 11, -128); }, lin(0, -128, 0, -236, [[0, 1], [1, 1, 0.25]]))); yol(() => g.arc(0, 0, 118, 0, TAU), null, 1, 8); yol(() => cokgen(12, 100, 0, 70), null, 1, 5); tekrar(12, () => rumi(-66, -20, 14, 0.9, 4)); rad(0, 0, 60, [[0, 1], [0.35, 0.5], [1, 0]]); },
    /* kilim bordürü halkası: kalkanlar */
    kilim: () => { cerceve(236); yol(() => g.arc(0, 0, 176, 0, TAU), null, 1, 4); tekrar(16, () => { yol(() => { g.moveTo(0, -218); g.lineTo(20, -199); g.lineTo(0, -180); g.lineTo(-20, -199); g.closePath(); }, null, 1, 5); yol(() => { g.moveTo(0, -207); g.lineTo(8, -199); g.lineTo(0, -191); g.lineTo(-8, -199); }, 1); }); },
    pati: () => { yol(() => { g.moveTo(0, 130); g.bezierCurveTo(-120, 150, -110, 40, -60, 0); g.quadraticCurveTo(0, -46, 60, 0); g.bezierCurveTo(110, 40, 120, 150, 0, 130); }, 1); for (const [x, y, q] of [[-128, -44, -0.5], [-50, -124, -0.15], [50, -124, 0.15], [128, -44, 0.5]]) yol(() => g.ellipse(x, y, 36, 54, q, 0, TAU), 1); },
    kapi: () => { yol(() => { g.moveTo(-120, 226); g.lineTo(-120, -80); g.quadraticCurveTo(-110, -190, 0, -226); g.quadraticCurveTo(110, -190, 120, -80); g.lineTo(120, 226); }, null, 1, 10); yol(() => { g.moveTo(-92, 226); g.lineTo(-92, -70); g.quadraticCurveTo(-84, -160, 0, -190); g.quadraticCurveTo(84, -160, 92, -70); g.lineTo(92, 226); g.moveTo(0, -190); g.lineTo(0, 226); }, null, 0.8, 5); for (const s of [1, -1]) for (const y of [-60, 50, 160]) { yol(() => g.rect(s > 0 ? 18 : -78, y - 40, 60, 80), null, 0.7, 4); g.save(); g.translate(48 * s, y); yol(() => cokgen(8, 24, 0, 13), 0.9); g.restore(); } },
    halay: () => { tekrar(5, i => rad(0, 0, 230, [[0, 0], [0.9, 0], [1, 0]]) || i); for (let k = 0; k < 5; k++) yol(() => g.arc(0, 0, 60 + k * 40, 0, TAU), null, 1 - k * 0.14, 9 - k); },
  };
  const cat = (n, dal, r0, r1, w) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (let k = 0; k < n; k++) { const f = (a, r, l, w2, d) => { let x = Math.cos(a) * r, y = Math.sin(a) * r; const N = 7; for (let i = 0; i < N; i++) { const b = a + ar(-0.55, 0.55), nx = x + (Math.cos(b) * l) / N, ny = y + (Math.sin(b) * l) / N; g.lineWidth = Math.max(1.4, w2 * (1 - i / N)); g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; if (d < dal && rs() < 0.45) { const s = [x, y]; g.save(); g.translate(...s); f(b + ar(0.5, 1) * (rs() < 0.5 ? 1 : -1), 0, l * 0.42, w2 * 0.55, d + 1); g.restore(); } } }; f((k / n) * TAU + ar(-0.25, 0.25), r0, ar(0.75, 1) * (r1 - r0), w, 0); } };
  // yer izleri: ikinci takım (yeşil kanal)
  const Z = {
    yanik: () => { for (let i = 0; i < 80; i++) { const a = rs() * TAU, d = rs() ** 0.7 * 150; rad(Math.cos(a) * d, Math.sin(a) * d, ar(30, 80), [[0, 0.3], [1, 0]]); } for (let i = 0; i < 34; i++) { const a = rs() * TAU; g.save(); g.rotate(a); g.globalAlpha = 0.4; g.filter = 'blur(4px)'; yol(() => { g.moveTo(-9, -90); g.lineTo(0, -ar(150, 236)); g.lineTo(9, -90); }, 1); g.restore(); } },
    catlak: () => { g.strokeStyle = '#fff'; const q = sd; isiyan(() => { sd = q; cat(9, 2, 8, 226, 17); }, [[12, 0.5], [0, 1]]); },
    catlak2: () => { g.strokeStyle = '#fff'; const q = sd; isiyan(() => { sd = q; cat(6, 2, 30, 236, 24); cat(10, 1, 60, 170, 9); }, [[10, 0.5], [0, 1]]); },
    don: () => { g.strokeStyle = '#fff'; const q = sd; rad(0, 0, 226, [[0, 0.75], [0.6, 0.5], [0.85, 0.3], [1, 0]]); sd = q; g.lineCap = 'round'; for (let k = 0; k < 16; k++) { g.save(); g.rotate((k / 16) * TAU + ar(-0.1, 0.1)); const L = ar(150, 232); yol(() => { g.moveTo(0, -20); g.lineTo(0, -L); for (let y = 46; y < L - 14; y += 24) for (const s of [1, -1]) { const l = (L - y) * 0.34; g.moveTo(0, -y); g.lineTo(l * s, -y - l * 0.6); } }, null, 1, 4.4); g.restore(); } },
    birikinti: () => { for (let i = 0; i < 26; i++) { const a = rs() * TAU, d = rs() * 120, r = ar(40, 92); yol(() => g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r, r * 0.86, a, 0, TAU), 0.62); } for (let i = 0; i < 26; i++) { const a = rs() * TAU, d = ar(170, 232); yol(() => g.arc(Math.cos(a) * d, Math.sin(a) * d, ar(3, 13), 0, TAU), 0.7); } for (const r of [60, 110, 156]) yol(() => g.arc(0, 0, r, 0, TAU), null, 1, 5); },
    kokler: () => { g.lineCap = 'round'; for (let k = 0; k < 9; k++) { let x = 0, y = 0, a = (k / 9) * TAU + ar(-0.2, 0.2); for (let i = 0; i < 26; i++) { const w = 26 * (1 - i / 27); a += Math.sin(i * 0.7 + k * 2) * 0.2; const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9; g.strokeStyle = gri(0.85); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; if (i % 6 === 4) { g.save(); g.translate(x, y); g.rotate(a + (i % 12 === 4 ? 1 : -1)); yol(() => { g.moveTo(0, 0); g.quadraticCurveTo(16, -18, 36, 0); g.quadraticCurveTo(16, 18, 0, 0); }, 1); g.restore(); } } } },
    havuz: () => { for (let i = 0; i < 40; i++) { const a = rs() * TAU, d = rs() * 120; rad(Math.cos(a) * d, Math.sin(a) * d, ar(60, 110), [[0, 0.5], [0.6, 0.35], [1, 0]]); } g.lineCap = 'round'; for (let k = 0; k < 13; k++) { let a = (k / 13) * TAU, r = 120; const s = k % 2 ? 1 : -1; for (let i = 0; i < 22; i++) { g.strokeStyle = gri(1, 0.9); g.lineWidth = 22 * (1 - i / 22); g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); a += s * 0.012 * i * 0.6; r += 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); } } },
    tozhalka: () => { for (let i = 0; i < 190; i++) { const a = rs() * TAU, d = ar(150, 206); rad(Math.cos(a) * d, Math.sin(a) * d, ar(10, 32), [[0, 0.45], [1, 0]]); } },
    yapraklar: () => { for (let i = 0; i < 80; i++) { const a = rs() * TAU, d = Math.sqrt(rs()) * 206; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(rs() * TAU); const r = ar(11, 24), v = ar(0.6, 1); yol(() => { g.moveTo(0, -r); g.quadraticCurveTo(r * 0.8, 0, 0, r); g.quadraticCurveTo(-r * 0.8, 0, 0, -r); }, v); g.restore(); } },
    lif: () => { g.strokeStyle = '#fff'; const q = sd; isiyan(() => { sd = q; for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU + ar(-0.15, 0.15), l = ar(150, 232); g.lineCap = 'round'; kirik(0, 0, Math.cos(a) * l, Math.sin(a) * l, 46, 9, 0); } }, [[10, 0.6], [0, 1]]); },
    sarmal: () => { g.lineCap = 'round'; for (let k = 0; k < 5; k++) for (let i = 0; i < 80; i++) { const t = i / 80, f = t2 => { const a = t2 * 5 + (k / 5) * TAU, r = 16 + t2 * 214; return [Math.cos(a) * r, Math.sin(a) * r]; }; g.globalAlpha = Math.sin(t * 3.14); yol(() => { g.moveTo(...f(t)); g.lineTo(...f(t + 0.014)); }, null, 1, 5 + 20 * t); } },
    krater: () => { rad(0, 0, 190, [[0, 0.9], [0.62, 0.55], [0.8, 0.95], [1, 0]]); g.strokeStyle = '#fff'; cat(14, 1, 128, 236, 11); },
    cicekler: () => { for (let i = 0; i < 34; i++) { const a = rs() * TAU, d = Math.sqrt(rs()) * 200, r = ar(13, 26); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(rs() * 6); tekrar(5, () => yol(() => g.ellipse(0, -r * 0.62, r * 0.36, r * 0.55, 0, 0, TAU), 1)); yol(() => g.arc(0, 0, r * 0.26, 0, TAU), 0.4); g.restore(); } },
    izler: () => { for (let i = 0; i < 12; i++) { const a = i * 1.1, d = 40 + i * 15; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + Math.PI); g.scale(0.62, 0.62); S.ayak(); g.restore(); } },
    lav: () => { const q = sd; rad(0, 0, 236, [[0, 0.95], [0.4, 0.5], [1, 0]]); g.strokeStyle = '#fff'; isiyan(() => { sd = q; cat(8, 2, 20, 236, 34); }, [[16, 0.7], [0, 1]]); },
    kus: () => { /* açık kanatlı kuş gölgesi: yukarı bakar */ for (const s of [1, -1]) { g.save(); g.scale(s, 1); yol(() => { g.moveTo(0, -60); g.bezierCurveTo(60, -120, 150, -130, 236, -170); g.bezierCurveTo(216, -90, 196, -70, 178, -52); g.lineTo(168, -8); g.lineTo(140, -30); g.lineTo(120, 26); g.lineTo(92, 0); g.lineTo(70, 54); g.lineTo(46, 30); g.quadraticCurveTo(28, 70, 0, 76); }, 1); yol(() => { g.moveTo(0, 60); g.lineTo(54, 200); g.lineTo(26, 176); g.lineTo(0, 226); }, 1); g.restore(); } yol(() => { g.moveTo(-24, -52); g.quadraticCurveTo(-22, -118, 0, -134); g.quadraticCurveTo(22, -118, 24, -52); }, 1); },
  };
  const ciz = (T, n, ad) => {
    const c = document.createElement('canvas'); c.width = c.height = 2048; const G = c.getContext('2d'); G.fillStyle = '#000'; G.fillRect(0, 0, 2048, 2048);
    const k = 2048 / n;
    ad.forEach((a, i) => {
      if (!a) return;
      const t = document.createElement('canvas'); t.width = t.height = k; g = t.getContext('2d'); R = k / 2; g.translate(R, R); sd = 7 + i * 1009; g.save(); T[a](); g.restore();
      G.drawImage(t, (i % n) * k, ((i / n) | 0) * k);
    });
    return c.toDataURL('image/png');
  };
  return { sekil: [Object.keys(S), ciz(S, 8, Object.keys(S))], muhur: [Object.keys(M), ciz(M, 4, Object.keys(M))], iz: [Object.keys(Z), ciz(Z, 4, Object.keys(Z))] };
};
const br = await chromium.launch(),
  p = await br.newPage();
p.on('pageerror', e => console.log('HATA', e.message));
const O = await p.evaluate(sayfa),
  ad = {};
fs.mkdirSync(path.join(kok, '.cache/efekt'), { recursive: true });
for (const [k, [L, u]] of Object.entries(O)) {
  fs.writeFileSync(path.join(kok, '.cache/efekt', k + '.png'), Buffer.from(u.split(',')[1], 'base64'));
  ad[k] = L;
  console.log(k, L.length);
}
fs.writeFileSync(path.join(kok, '.cache/efekt/ad.json'), JSON.stringify(ad));
await br.close();
