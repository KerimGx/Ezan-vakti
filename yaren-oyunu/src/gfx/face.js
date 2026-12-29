// Yüz çizimleri: göz/ağız/burun atlası (5 sütun = ifade, satır = parça)
import * as THREE from 'three';
import { gozCiz } from './goz.js';
const K = '#2a1c2e',
  shade = (h, f) => {
    const c = new THREE.Color(h);
    const g = i => Math.round(Math.max(0, Math.min(255, f > 0 ? c.getComponent(i) : 0)));
    const s = new THREE.Color(h).convertLinearToSRGB();
    const a = [s.r, s.g, s.b].map(x => (f < 0 ? x * (1 + f) : x + (1 - x) * f));
    return `rgb(${a.map(x => Math.round(x * 255)).join()})`;
  };
const C = 160;
function ell(g, x, y, rx, ry, f) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = f;
  g.fill();
}
function line(g, pts, w, col) {
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  if (pts.length === 4) g.lineTo(pts[2], pts[3]);
  else if (pts.length === 6) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else g.bezierCurveTo(...pts.slice(2));
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = col;
  g.stroke();
}
// yenilenen göz: ışınlı iris, derin gölge, alttan vuran ışık, incelen kirpik çizgisi
function eye2(g, st, side, iris, lid) {
  const cx = 80,
    cy = 82,
    RX = 54,
    RY = 67,
    r = i => {
      const s = Math.sin(i * 91.7 + 3.1) * 43758.5;
      return s - Math.floor(s);
    };
  g.save();
  if (side < 0) {
    g.translate(160, 0);
    g.scale(-1, 1);
  }
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, RX, RY, 0, 0, 7);
  g.clip();
  let q = g.createRadialGradient(76, 92, 20, 80, 82, 72);
  q.addColorStop(0, '#ffffff');
  q.addColorStop(0.7, '#f4eef2');
  q.addColorStop(1, '#c9b6c4');
  g.fillStyle = q;
  g.fillRect(0, 0, 160, 160);
  const ix = 75,
    iy = 86,
    ir = 47,
    iR = 58;
  g.save();
  g.translate(ix, iy);
  g.scale(ir, iR);
  ell(g, 0, 0, 1.06, 1.05, shade(iris, -0.78));
  q = g.createRadialGradient(0, 0.25, 0.1, 0, 0, 1);
  q.addColorStop(0, shade(iris, 0.45));
  q.addColorStop(0.55, iris);
  q.addColorStop(0.86, shade(iris, -0.38));
  q.addColorStop(1, shade(iris, -0.7));
  ell(g, 0, 0, 0.98, 0.98, q);
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * 6.2832 + r(i) * 0.08,
      b = 0.46 + r(i + 70) * 0.12,
      c = 0.74 + r(i + 140) * 0.2;
    g.beginPath();
    g.moveTo(Math.cos(a) * b, Math.sin(a) * b);
    g.lineTo(Math.cos(a) * c, Math.sin(a) * c);
    g.lineWidth = 0.02 + r(i + 200) * 0.03;
    g.lineCap = 'round';
    g.globalAlpha = 0.16 + r(i + 260) * 0.3;
    g.strokeStyle = i % 3 ? shade(iris, 0.55) : shade(iris, -0.5);
    g.stroke();
  }
  g.globalAlpha = 1;
  // alttan vuran ışık
  q = g.createRadialGradient(0, 0.62, 0.02, 0, 0.55, 0.62);
  q.addColorStop(0, 'rgba(255,255,255,.62)');
  q.addColorStop(0.5, 'rgba(255,255,255,.2)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  ell(g, 0, 0, 0.92, 0.92, q);
  q = g.createRadialGradient(0, -0.02, 0.3, 0, -0.02, 0.56);
  q.addColorStop(0, '#140b1a');
  q.addColorStop(0.82, '#1b1022');
  q.addColorStop(1, 'rgba(27,16,34,0)');
  ell(g, 0, -0.02, 0.56, 0.58, q);
  g.restore();
  // üst kapağın gölgesi
  q = g.createLinearGradient(0, 14, 0, 84);
  q.addColorStop(0, 'rgba(38,18,46,.72)');
  q.addColorStop(0.45, 'rgba(38,18,46,.26)');
  q.addColorStop(1, 'rgba(38,18,46,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, 160, 160);
  g.save();
  g.translate(58, 60);
  g.rotate(-0.35);
  ell(g, 0, 0, 16.5, 19, '#fff');
  g.restore();
  ell(g, 97, 108, 8, 8.5, 'rgba(255,255,255,.92)');
  ell(g, 91, 55, 4.6, 5, 'rgba(255,255,255,.75)');
  if (st === 1) {
    g.fillStyle = lid;
    g.fillRect(0, 0, 160, 86);
    g.fillStyle = 'rgba(40,20,50,.2)';
    g.fillRect(0, 0, 160, 86);
  }
  g.restore();
  if (st === 1) line(g, [cx - RX, 86, cx, 92, cx + RX, 86], 10, K);
  else {
    // kirpik: ortası kalın, uçları ince
    g.beginPath();
    g.moveTo(24, 70);
    g.bezierCurveTo(28, 26, 58, 9, 82, 9);
    g.bezierCurveTo(114, 10, 134, 34, 141, 64);
    g.bezierCurveTo(130, 38, 110, 21, 82, 20);
    g.bezierCurveTo(56, 20, 34, 38, 24, 70);
    g.fillStyle = K;
    g.fill();
    g.beginPath();
    g.ellipse(cx, cy, RX, RY, 0, 0.3, Math.PI - 0.3);
    g.lineCap = 'round';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(58,34,44,.6)';
    g.stroke();
  }
  g.restore();
}
// side: +1 yaratığın solu (ekranda sağ), tek göz için 1
function eye(g, st, side, iris, style, lid, yeni) {
  if (yeni && st < 2) return eye2(g, st, side, iris, lid);
  const cx = 80,
    cy = 82;
  g.save();
  if (side < 0) {
    g.translate(160, 0);
    g.scale(-1, 1);
  } // iç köşe solda
  if (style === 'nazar') {
    const R = 74;
    g.save();
    g.beginPath();
    g.arc(80, 80, R, 0, 7);
    g.clip();
    ell(g, 80, 80, R, R, '#1f3fae');
    if (st === 2 || st === 3 || st === 4) {
      ell(g, 80, 80, R * 0.94, R * 0.94, '#2b52c8');
      if (st === 4) {
        line(g, [48, 62, 80, 82], 11, '#fff');
        line(g, [48, 102, 80, 82], 11, '#fff');
        line(g, [112, 62, 80, 82], 11, '#fff');
        line(g, [112, 102, 80, 82], 11, '#fff');
      } else line(g, st === 3 ? [34, 96, 80, 42, 126, 96] : [34, 74, 80, 106, 126, 74], 11, '#fff');
    } else {
      ell(g, 80, 80, R * 0.8, R * 0.8, '#fff');
      ell(g, 80, 82, R * 0.6, R * 0.6, '#58c9f2');
      ell(g, 80, 82, R * 0.36, R * 0.36, '#101a3a');
      ell(g, 68, 66, 11, 12, '#fff');
      ell(g, 94, 96, 6, 6, 'rgba(255,255,255,.85)');
      if (st === 1) {
        g.fillStyle = '#1f3fae';
        g.fillRect(0, 0, 160, 62);
      }
    }
    g.restore();
    g.restore();
    return;
  }
  if (style === 'evil') {
    const gr = g.createLinearGradient(0, 40, 0, 120);
    gr.addColorStop(0, '#fff');
    gr.addColorStop(0.35, shade(iris, 0.35));
    gr.addColorStop(1, iris);
    g.shadowColor = iris;
    g.shadowBlur = 16;
    g.fillStyle = gr;
    g.beginPath();
    if (st === 2 || st === 1) {
      g.moveTo(24, 92);
      g.quadraticCurveTo(80, 104, 138, 66);
      g.quadraticCurveTo(84, 90, 24, 92);
    } else {
      g.moveTo(20, 96);
      g.quadraticCurveTo(80, 28, 142, 48);
      g.quadraticCurveTo(130, 124, 74, 122);
      g.quadraticCurveTo(38, 118, 20, 96);
    }
    g.fill();
    g.shadowBlur = 0;
    if (st !== 2 && st !== 1) ell(g, 84, 84, 9, 24, '#2a0b28');
    g.restore();
    return;
  }
  if (st === 2) {
    line(g, [26, 86, 80, 116, 136, 84], 11, K);
    if (style === 'lady') {
      line(g, [126, 92, 146, 104], 8, K);
    }
    g.restore();
    return;
  }
  if (st === 3) {
    line(g, [28, 104, 80, 44, 132, 104], 12, K);
    g.restore();
    return;
  }
  if (st === 4) {
    line(g, [40, 56, 112, 84], 12, K);
    line(g, [40, 112, 112, 84], 12, K);
    g.restore();
    return;
  }
  const f = style === 'fierce',
    sl = style === 'sleepy' || style === 'smug',
    RX = f ? 56 : 52,
    RY = f ? 52 : 66;
  g.save();
  g.beginPath();
  if (f) {
    g.moveTo(16, 78);
    g.quadraticCurveTo(60, 34, 146, 26);
    g.quadraticCurveTo(152, 112, 92, 136);
    g.quadraticCurveTo(36, 134, 16, 78);
  } else g.ellipse(cx, cy, RX, RY, 0, 0, 7);
  g.clip();
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 160, 160);
  let gr = g.createLinearGradient(0, 16, 0, 80);
  gr.addColorStop(0, 'rgba(90,70,130,.55)');
  gr.addColorStop(1, 'rgba(90,70,130,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 160, 160);
  const ix = f ? 78 : 74,
    iy = f ? 84 : 86,
    ir = f ? 37 : 45,
    iR = f ? 43 : 56;
  ell(g, ix, iy, ir + 3, iR + 3, shade(iris, -0.72));
  gr = g.createLinearGradient(0, iy - iR, 0, iy + iR);
  gr.addColorStop(0, shade(iris, -0.62));
  gr.addColorStop(0.5, iris);
  gr.addColorStop(1, shade(iris, 0.5));
  ell(g, ix, iy, ir, iR, gr);
  ell(g, ix, iy + iR * 0.52, ir * 0.62, iR * 0.32, 'rgba(255,255,255,.22)');
  ell(g, ix, iy - 1, ir * (f ? 0.42 : 0.55), iR * (f ? 0.62 : 0.58), '#190f20');
  ell(g, ix - ir * 0.34, iy - iR * 0.42, ir * 0.33, iR * 0.27, '#fff');
  ell(g, ix + ir * 0.42, iy + iR * 0.38, ir * 0.16, iR * 0.13, 'rgba(255,255,255,.95)');
  ell(g, ix + ir * 0.3, iy - iR * 0.5, ir * 0.1, iR * 0.08, 'rgba(255,255,255,.7)');
  const cover = st === 1 ? 88 : sl ? 62 : 0;
  if (cover) {
    g.fillStyle = lid;
    g.fillRect(0, 0, 160, cover);
    g.fillStyle = 'rgba(40,20,50,.18)';
    g.fillRect(0, 0, 160, cover);
  }
  g.restore();
  if (cover)
    line(g, [cx - Math.sqrt(Math.max(0, 1 - ((cover - cy) / RY) ** 2)) * RX, cover, cx + Math.sqrt(Math.max(0, 1 - ((cover - cy) / RY) ** 2)) * RX, cover], 10, K);
  if (f) {
    line(g, [12, 82, 60, 32, 148, 24], 13, K);
    line(g, [148, 24, 152, 112, 94, 136], 5, shade(iris, -0.7));
  } else if (!cover) {
    g.beginPath();
    g.ellipse(cx, cy, RX, RY, 0, Math.PI * 1.08, Math.PI * 1.93);
    g.lineWidth = 11;
    g.lineCap = 'round';
    g.strokeStyle = K;
    g.stroke();
    g.beginPath();
    g.ellipse(cx, cy, RX, RY, 0, 0, 7);
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(42,28,46,.55)';
    g.stroke();
  }
  if (style === 'lady' && !cover) {
    line(g, [118, 36, 140, 14], 8, K);
    line(g, [128, 54, 153, 40], 8, K);
    line(g, [131, 74, 154, 70], 7, K);
  }
  g.restore();
}
function mouth(g, st, k, c = K) {
  const W = 7.5;
  if (k === 'none') {
    if (st === 1 || st === 3) k = 'cat';
    else return;
  }
  const col = k === 'light' ? '#e8c9b4' : c;
  const open = (w, h, y = 58) => {
    g.beginPath();
    g.moveTo(80 - w, y);
    g.quadraticCurveTo(80, y + 14, 80 + w, y);
    g.quadraticCurveTo(80 + w * 0.85, y + h, 80, y + h);
    g.quadraticCurveTo(80 - w * 0.85, y + h, 80 - w, y);
    g.fillStyle = '#7a2036';
    g.fill();
    g.save();
    g.clip();
    ell(g, 80, y + h, w * 0.72, h * 0.45, '#ff8a92');
    if (k === 'fang' || k === 'grin') {
      g.fillStyle = '#fff';
      for (const x of k === 'grin' ? [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75] : [-0.55, 0.55]) {
        g.beginPath();
        g.moveTo(80 + x * w - 9, y - 2);
        g.lineTo(80 + x * w + 9, y - 2);
        g.lineTo(80 + x * w, y + 26);
        g.fill();
      }
    }
    g.restore();
    g.lineWidth = 5;
    g.strokeStyle = c;
    g.stroke();
  };
  if (st === 1) return open(48, 74, 48);
  if (st === 3) return open(40, 54, 56);
  if (st === 2) return k === 'grin' ? open(56, 34) : line(g, [48, 96, 80, 66, 112, 96], W, col);
  if (st === 4) {
    ell(g, 80, 84, 16, 20, c);
    ell(g, 80, 90, 9, 10, '#d9606e');
    return;
  }
  if (k === 'ciddi') line(g, [46, 88, 80, 80, 114, 88], W, col);
  else if (k === 'somurt') line(g, [42, 96, 80, 70, 118, 96], W, col);
  else if (k === 'uyku') line(g, [58, 82, 80, 92, 102, 82], W, col);
  else if (k === 'sirit') {
    line(g, [40, 84, 88, 104, 124, 66], W, col);
    line(g, [118, 58, 132, 72], W * 0.9, col);
  } else if (k === 'sivridis') {
    line(g, [36, 80, 80, 96, 124, 80], W, col);
    g.fillStyle = '#fffaf0';
    for (const x of [50, 98]) {
      g.beginPath();
      g.moveTo(x, 87);
      g.lineTo(x + 13, 89);
      g.lineTo(x + 6, 110);
      g.fill();
    }
  } else if (k === 'hirla') {
    g.beginPath();
    g.moveTo(26, 74);
    g.quadraticCurveTo(80, 92, 134, 74);
    g.quadraticCurveTo(128, 112, 80, 114);
    g.quadraticCurveTo(32, 112, 26, 74);
    g.fillStyle = '#5a1626';
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = '#fffaf0';
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 12.5,
        y = 78 + Math.sin(((x - 26) / 108) * 3.14) * 6;
      g.beginPath();
      g.moveTo(x - 6.5, y - 6);
      g.lineTo(x + 6.5, y - 6);
      g.lineTo(x, y + (i === 1 || i === 7 ? 26 : 13));
      g.fill();
    }
    g.restore();
    g.beginPath();
    g.moveTo(26, 74);
    g.quadraticCurveTo(80, 92, 134, 74);
    g.quadraticCurveTo(128, 112, 80, 114);
    g.quadraticCurveTo(32, 112, 26, 74);
    g.lineWidth = 5;
    g.strokeStyle = col;
    g.stroke();
  } else if (k === 'cat') {
    line(g, [44, 74, 48, 100, 78, 96, 80, 72], W, col);
    line(g, [80, 72, 82, 96, 112, 100, 116, 74], W, col);
  } else if (k === 'o') {
    ell(g, 80, 84, 15, 18, c);
    ell(g, 80, 90, 8, 9, '#d9606e');
  } else if (k === 'wide') {
    line(g, [8, 66, 40, 104, 120, 104, 152, 66], W, col);
    line(g, [2, 72, 14, 60], W, col);
    line(g, [158, 72, 146, 60], W, col);
  } else if (k === 'fang') {
    line(g, [38, 74, 80, 108, 122, 74], W, col);
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(54, 86);
    g.lineTo(74, 92);
    g.lineTo(62, 112);
    g.fill();
    g.beginPath();
    g.moveTo(106, 86);
    g.lineTo(86, 92);
    g.lineTo(98, 112);
    g.fill();
  } else if (k === 'grin') {
    g.save();
    g.shadowColor = '#ff5d8f';
    g.shadowBlur = 12;
    g.fillStyle = '#ffd1e0';
    g.beginPath();
    g.moveTo(4, 50);
    g.quadraticCurveTo(80, 92, 156, 50);
    g.quadraticCurveTo(128, 124, 80, 124);
    g.quadraticCurveTo(32, 124, 4, 50);
    g.fill();
    g.restore();
    for (let i = 1; i < 9; i++) line(g, [4 + i * 17, 54 + Math.sin((i / 9) * 3.14) * 18, 14 + i * 14.6, 122 - Math.abs(i - 4.5) * 6], 5, '#2a1a40');
    line(g, [12, 72, 80, 118, 148, 72], 5, '#2a1a40');
  } else line(g, [46, 74, 80, 104, 114, 74], W, col);
}
const cache = new Map();
export function faceAtlas(kinds, meta) {
  const key = JSON.stringify([kinds, meta]);
  if (cache.has(key)) return cache.get(key);
  const R = kinds.length,
    cv = document.createElement('canvas');
  const buyut = meta.yuz === 2 ? 1.75 : 1;
  cv.width = C * 5 * buyut;
  cv.height = C * R * buyut;
  const g = cv.getContext('2d');
  g.scale(buyut, buyut);
  kinds.forEach((k, r) => {
    for (let c = 0; c < 5; c++) {
      g.save();
      g.translate(c * C, r * C);
      g.beginPath();
      g.rect(0, 0, C, C);
      g.clip();
      const ir = meta.iris || '#6b4a2a',
        lid = meta.lid || '#fff';
      if (meta.goz && /^eye/.test(k)) gozCiz(g, c, k === 'eyeR' ? -1 : 1, k === 'eyeR' && meta.goz.sag ? { ...meta.goz, c: meta.goz.sag } : meta.goz);
      else if (k === 'eyeL') eye(g, c, 1, ir, meta.eye || 'round', lid, meta.yuz === 2);
      else if (k === 'eyeR') eye(g, c, -1, meta.iris2 || ir, meta.eye || 'round', lid, meta.yuz === 2);
      else if (k === 'eyeX') eye(g, c, 1, ir, 'evil', lid);
      else if (k === 'nazar') eye(g, c, 1, ir, 'nazar', lid);
      else if (k === 'mouth') mouth(g, c, meta.mouth, meta.mouthC);
      else if (k === 'nose') {
        g.fillStyle = meta.nose || '#4a2c34';
        g.beginPath();
        if (meta.noseK === 'wide') {
          g.ellipse(80, 80, 66, 44, 0, 0, 7);
          g.fill();
          ell(g, 48, 84, 10, 14, shade(meta.nose, -0.45));
          ell(g, 112, 84, 10, 14, shade(meta.nose, -0.45));
        } else {
          g.moveTo(26, 56);
          g.quadraticCurveTo(80, 26, 134, 56);
          g.quadraticCurveTo(134, 92, 80, 128);
          g.quadraticCurveTo(26, 92, 26, 56);
          g.fill();
        }
        ell(g, 60, 58, 14, 8, 'rgba(255,255,255,.55)');
      } else if (k === 'cheek') {
        const q = g.createRadialGradient(80, 80, 6, 80, 80, 74);
        q.addColorStop(0, meta.cheekC || 'rgba(255,120,120,.6)');
        q.addColorStop(1, 'rgba(255,120,120,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, C, C);
      } else if (k === 'dot') {
        ell(g, 80, 80, 60, 66, '#1c1424');
        ell(g, 62, 54, 18, 18, '#fff');
      } else if (k === 'brow') {
        line(g, c === 1 || c === 2 ? [24, 60, 80, 74, 138, 96] : [22, 92, 80, 58, 138, 76], 20, meta.browC || K);
      } else if (k === 'browR') {
        line(g, c === 1 || c === 2 ? [136, 60, 80, 74, 22, 96] : [138, 92, 80, 58, 22, 76], 20, meta.browC || K);
      }
      g.restore();
    }
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.premultiplyAlpha = true;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  const out = { tex: t, rows: R };
  cache.set(key, out);
  return out;
}
