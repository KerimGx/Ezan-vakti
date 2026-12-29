// Göz atölyesi: her türün kendi gözü. Tip (biçim, iris, göz bebeği) + bakış (kapakların duruşu) + renkler → 5 ifade
// Hücre 160×160, göz merkezi 80,82; iç köşe solda çizilir, sağ göz aynalanır.
import { Color } from 'three';
const { sin, cos, PI, min, max, abs, sqrt, floor } = Math,
  T2 = PI * 2,
  CX = 80,
  CY = 82,
  KOYU = '#2a1c2e';
const rgb = h => {
  const s = new Color(h).convertLinearToSRGB();
  return [s.r, s.g, s.b];
};
const yaz = (a, al = 1) => `rgba(${a.map(x => Math.round(max(0, min(1, x)) * 255)).join()},${al})`;
/** koyult (f<0) ya da aç (f>0) */
export const ton = (h, f, al = 1) => yaz(rgb(h).map(x => (f < 0 ? x * (1 + f) : x + (1 - x) * f)), al);
const kar = (a, b, t, al = 1) => {
  const p = rgb(a),
    q = rgb(b);
  return yaz(p.map((x, i) => x + (q[i] - x) * t), al);
};
const rnd = i => {
  const s = sin(i * 91.7 + 3.1) * 43758.5;
  return s - floor(s);
};
function el(g, x, y, rx, ry, f, a = 0) {
  g.beginPath();
  g.ellipse(x, y, max(0.01, rx), max(0.01, ry), a, 0, T2);
  g.fillStyle = f;
  g.fill();
}
const rad = (g, x, y, r0, r1, ...s) => {
  const q = g.createRadialGradient(x, y, r0, x, y, r1);
  for (const [t, c] of s) q.addColorStop(t, c);
  return q;
};
const cizgi = (g, w, c) => {
  g.lineWidth = w;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = c;
  g.stroke();
};

// ================= DIŞ BİÇİM =================
/** o: {rx, ry üst, rb alt, tx/bx tepe kayması, ic/oc köşe yüksekliği, kr köşe yuvarlaklığı 0-1, k: altigen|kare|damla|tohum} */
function yol(g, o, b = 0, dy = 0) {
  const { rx: X, ry: Y, rb = Y, tx = 0, bx = 0, ic = 0, oc = 0, kr = 1, k } = o,
    rx = X + b,
    ry = Y + b,
    rB = rb + b,
    y0 = CY + dy;
  if (k === 'altigen' || k === 'besgen' || k === 'kare') {
    const n = k === 'kare' ? 4 : k === 'besgen' ? 5 : 6,
      a0 = k === 'kare' ? PI / 4 : k === 'besgen' ? -PI / 2 : 0,
      u = k === 'kare' ? 1.32 : 1.06,
      p = [];
    for (let i = 0; i < n; i++) p.push([CX + cos(a0 + (i / n) * T2) * rx * u, y0 + sin(a0 + (i / n) * T2) * ry * u]);
    const r = o.yu ?? 8;
    g.moveTo((p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2);
    for (let i = 0; i < n; i++) g.arcTo(...p[i], ...p[(i + 1) % n], r);
    g.closePath();
    return;
  }
  if (k === 'damla') {
    g.moveTo(CX, y0 - ry);
    g.bezierCurveTo(CX + rx * 0.35, y0 - ry * 0.45, CX + rx, y0 - ry * 0.1, CX + rx, y0 + rB * 0.35);
    g.bezierCurveTo(CX + rx, y0 + rB * 0.8, CX + rx * 0.5, y0 + rB, CX, y0 + rB);
    g.bezierCurveTo(CX - rx * 0.5, y0 + rB, CX - rx, y0 + rB * 0.8, CX - rx, y0 + rB * 0.35);
    g.bezierCurveTo(CX - rx, y0 - ry * 0.1, CX - rx * 0.35, y0 - ry * 0.45, CX, y0 - ry);
    g.closePath();
    return;
  }
  const I = [CX - rx, y0 + ic],
    O = [CX + rx, y0 + oc],
    T = [CX + tx, y0 - ry],
    B = [CX + bx, y0 + rB],
    kose = (P, yon, h) => [P[0] + yon * (1 - kr) * rx * 0.3, P[1] + h * (0.552 * kr + 0.42 * (1 - kr))];
  g.moveTo(...I);
  g.bezierCurveTo(...kose(I, 1, T[1] - I[1]), T[0] - (T[0] - I[0]) * 0.552, T[1], ...T);
  g.bezierCurveTo(T[0] + (O[0] - T[0]) * 0.552, T[1], ...kose(O, -1, T[1] - O[1]), ...O);
  g.bezierCurveTo(...kose(O, -1, B[1] - O[1]), B[0] + (O[0] - B[0]) * 0.552, B[1], ...B);
  g.bezierCurveTo(B[0] - (B[0] - I[0]) * 0.552, B[1], ...kose(I, 1, B[1] - I[1]), ...I);
  g.closePath();
}
// ================= BAKIŞ =================
/** ui/uo: üst kapak iç/dış (0 açık, 1 kapalı), lo/li: alt kapak dış/iç, bu: kapak kavsi, dx/dy: göz bebeği kayması, k: göz bebeği ölçeği */
export const BAKIS = {
  tatli: { ui: 0, uo: 0 },
  sakin: { ui: 0.16, uo: 0.16, bu: 0.1 },
  sert: { ui: 0.36, uo: 0.08, bu: 0.02 },
  ofkeli: { ui: 0.5, uo: 0.06, lo: 0.12, li: 0.08, bu: -0.03, k: 0.86 },
  uykulu: { ui: 0.42, uo: 0.48, bu: 0.05, dy: 0.12 },
  kurnaz: { ui: 0.3, uo: 0.2, lo: 0.24, li: 0.12, bu: 0.02, dx: 0.14 },
  asil: { ui: 0.24, uo: 0.17, bu: 0.05 },
  saskin: { ui: 0, uo: 0, k: 0.74 },
  huzunlu: { ui: 0.06, uo: 0.38, bu: 0.06, dy: -0.04 },
  dik: { ui: 0.3, uo: 0.28, bu: 0, k: 0.9 },
  yaramaz: { ui: 0.26, uo: 0.02, lo: 0.2, li: 0.16, bu: 0.04, dx: -0.06 },
  neseli: { ui: 0, uo: 0, lo: 0.24, li: 0.24, bu: 0.1 },
  magrur: { ui: 0.4, uo: 0.3, bu: 0.04, dy: 0.08 },
  kararli: { ui: 0.24, uo: 0.05, lo: 0.08, li: 0.05, bu: 0.02 },
};
// ================= İRİS =================
const RENK = ['#ff5a4a', '#ff9a2e', '#ffd93d', '#4fca5a', '#35a7e8', '#8a5cd8'];
/** iris çizimi; (0,0) merkezli birim daire. c ana renk, c2 ikinci renk */
const IRIS = {
  // ışınlı, alttan ışık alan iris
  isin(g, c, c2) {
    el(g, 0, 0, 1.05, 1.05, ton(c, -0.78));
    el(g, 0, 0, 0.97, 0.97, rad(g, 0, 0.12, 0.1, 1, [0, ton(c2 || c, 0.42)], [0.55, c], [0.86, ton(c, -0.36)], [1, ton(c, -0.68)]));
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * T2 + rnd(i) * 0.08,
        b = 0.42 + rnd(i + 70) * 0.12,
        e = 0.72 + rnd(i + 140) * 0.2;
      g.beginPath();
      g.moveTo(cos(a) * b, sin(a) * b);
      g.lineTo(cos(a) * e, sin(a) * e);
      g.globalAlpha = 0.16 + rnd(i + 260) * 0.3;
      cizgi(g, 0.02 + rnd(i + 200) * 0.03, i % 3 ? ton(c, 0.55) : ton(c, -0.5));
    }
    g.globalAlpha = 1;
    el(g, 0, 0, 0.93, 0.93, rad(g, 0, 0.6, 0.02, 0.62, [0, 'rgba(255,255,255,.5)'], [0.5, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']));
  },
  // koyu, ıslak göz (geyik, ayı, fare): renk yalnızca alt kenarda
  koyu(g, c) {
    el(g, 0, 0, 1.03, 1.03, ton(c, -0.86));
    el(g, 0, 0, 0.98, 0.98, rad(g, 0, -0.3, 0.2, 1.3, [0, '#120a12'], [0.55, ton(c, -0.78)], [0.82, ton(c, -0.32)], [1, ton(c, 0.1)]));
  },
  // tek renk, dışta koyu halka (kuş, yılan)
  duz(g, c, c2) {
    el(g, 0, 0, 1.04, 1.04, ton(c, -0.72));
    el(g, 0, 0, 0.95, 0.95, rad(g, 0, 0, 0.3, 0.98, [0, c2 || ton(c, 0.28)], [0.6, c], [1, ton(c, -0.3)]));
  },
  // iç içe halkalar (baykuş, balık)
  halka(g, c, c2) {
    el(g, 0, 0, 1.04, 1.04, ton(c, -0.75));
    for (const [r, k] of [[0.96, -0.12], [0.84, 0.16], [0.72, -0.04], [0.62, 0.32]]) el(g, 0, 0, r, r, ton(k > 0 && c2 ? c2 : c, k));
  },
  // altın serpinti (kertenkele, kurbağa)
  benek(g, c, c2) {
    IRIS.duz(g, c, c2);
    for (let i = 0; i < 110; i++) {
      const a = rnd(i) * T2,
        r = 0.4 + sqrt(rnd(i + 200)) * 0.52;
      g.globalAlpha = 0.25 + rnd(i + 300) * 0.5;
      el(g, cos(a) * r, sin(a) * r, 0.018 + rnd(i + 90) * 0.034, 0.018 + rnd(i + 90) * 0.02, i % 2 ? ton(c2 || c, 0.55) : ton(c, -0.55), a);
    }
    g.globalAlpha = 1;
  },
  // dikey damarlı ateş (ejder)
  ates(g, c, c2 = '#ffe25a') {
    el(g, 0, 0, 1.05, 1.05, ton(c, -0.8));
    el(g, 0, 0, 0.97, 0.97, rad(g, 0, 0, 0.12, 1, [0, c2], [0.45, kar(c2, c, 0.45)], [0.8, c], [1, ton(c, -0.5)]));
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * T2 + rnd(i) * 0.1,
        e = 0.62 + rnd(i + 5) * 0.34;
      g.beginPath();
      g.moveTo(cos(a) * 0.22, sin(a) * 0.22);
      g.quadraticCurveTo(cos(a + 0.2) * e * 0.6, sin(a + 0.2) * e * 0.6, cos(a) * e, sin(a) * e);
      g.globalAlpha = 0.35;
      cizgi(g, 0.035, i % 2 ? ton(c2, 0.4) : ton(c, -0.35));
    }
    g.globalAlpha = 1;
  },
  // karanlıkta parlayan kor
  kor(g, c, c2 = '#fff0a0') {
    el(g, 0, 0, 1, 1, rad(g, 0, 0, 0, 1, [0, '#fffbe0'], [0.22, c2], [0.48, c], [0.78, ton(c, -0.45)], [1, ton(c, -0.75, 0)]));
  },
  // petek göz (böcek)
  petek(g, c, c2) {
    el(g, 0, 0, 1.03, 1.03, ton(c, -0.8));
    el(g, 0, 0, 0.98, 0.98, rad(g, -0.25, -0.35, 0.05, 1.5, [0, c2 || ton(c, 0.45)], [0.45, c], [1, ton(c, -0.72)]));
    g.save();
    g.beginPath();
    g.arc(0, 0, 0.97, 0, T2);
    g.clip();
    const s = 0.125;
    for (let j = -9; j < 10; j++)
      for (let i = -9; i < 10; i++) {
        const x = (i + (j & 1) * 0.5) * s * 1.74,
          y = j * s * 1.5,
          d = x * x + y * y;
        if (d > 1.15) continue;
        g.beginPath();
        for (let q = 0; q < 6; q++) g.lineTo(x + cos((q / 6) * T2 + PI / 6) * s, y + sin((q / 6) * T2 + PI / 6) * s);
        g.closePath();
        g.globalAlpha = 0.5;
        cizgi(g, 0.028, ton(c, -0.7));
        g.globalAlpha = 0.34;
        el(g, x - 0.02, y - 0.03, s * 0.42, s * 0.36, ton(c2 || c, 0.6));
      }
    g.restore();
    g.globalAlpha = 1;
  },
  // yontulmuş mücevher
  mucevher(g, c, c2) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * T2,
        b = ((i + 1) / n) * T2,
        o = (a + b) / 2;
      for (const [p, k] of [[[[0, 0], [cos(a) * 0.5, sin(a) * 0.5], [cos(b) * 0.5, sin(b) * 0.5]], 0.45 - 0.5 * ((i * 3) % 5) * 0.2], [[[cos(a) * 0.5, sin(a) * 0.5], [cos(b) * 0.5, sin(b) * 0.5], [cos(o) * 1.04, sin(o) * 1.04]], sin(o * 1 + 2.4) * 0.5], [[[cos(a) * 0.5, sin(a) * 0.5], [cos(o) * 1.04, sin(o) * 1.04], [cos(o - T2 / n) * 1.04, sin(o - T2 / n) * 1.04]], sin(a + 1.2) * -0.45]]) {
        g.beginPath();
        p.forEach(q => g.lineTo(...q));
        g.closePath();
        g.fillStyle = ton(i % 2 && c2 ? c2 : c, max(-0.6, min(0.75, k)));
        g.fill();
        cizgi(g, 0.012, ton(c, 0.5, 0.6));
      }
    }
  },
  // su: yarısı dolu, dalgalı
  su(g, c, c2) {
    el(g, 0, 0, 1.04, 1.04, ton(c, -0.7));
    g.save();
    g.beginPath();
    g.arc(0, 0, 0.96, 0, T2);
    g.clip();
    g.fillStyle = ton(c2 || c, 0.55);
    g.fillRect(-1, -1, 2, 2);
    for (const [y, k, al] of [[-0.12, 0, 0.8], [0.12, -0.18, 1], [0.42, -0.42, 1]]) {
      g.beginPath();
      g.moveTo(-1, 1);
      for (let x = -1; x <= 1.01; x += 0.08) g.lineTo(x, y + sin(x * 6 + y * 9) * 0.07);
      g.lineTo(1, 1);
      g.closePath();
      g.fillStyle = ton(c, k, al);
      g.fill();
    }
    g.restore();
  },
  // çiçek taç yaprakları (bitki) ve çini
  cicek(g, c, c2) {
    el(g, 0, 0, 1.03, 1.03, ton(c, -0.72));
    el(g, 0, 0, 0.96, 0.96, ton(c, -0.25));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2 - PI / 2;
      g.save();
      g.rotate(a);
      el(g, 0.62, 0, 0.32, 0.185, rad(g, 0.5, 0, 0.02, 0.42, [0, ton(c2 || c, 0.5)], [1, c2 || ton(c, 0.12)]));
      g.restore();
    }
  },
  cini(g, c, c2 = '#e0533a') {
    el(g, 0, 0, 1.03, 1.03, ton(c, -0.55));
    el(g, 0, 0, 0.96, 0.96, '#fbfdfb');
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate((i / 8) * T2);
      g.beginPath();
      g.moveTo(0.42, 0);
      g.quadraticCurveTo(0.6, -0.26, 0.94, 0);
      g.quadraticCurveTo(0.6, 0.26, 0.42, 0);
      g.fillStyle = i % 2 ? c2 : c;
      g.fill();
      g.restore();
    }
    el(g, 0, 0, 0.5, 0.5, c);
  },
  // dönen girdap (rüzgâr, kum)
  girdap(g, c, c2) {
    el(g, 0, 0, 1.03, 1.03, ton(c, -0.7));
    el(g, 0, 0, 0.96, 0.96, rad(g, 0, 0, 0.05, 1, [0, ton(c2 || c, 0.6)], [1, c]));
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      for (let i = 0; i <= 30; i++) {
        const t = i / 30,
          a = t * 4.6 + (k / 3) * T2;
        g.lineTo(cos(a) * t * 0.94, sin(a) * t * 0.94);
      }
      cizgi(g, 0.1, ton(c, -0.42, 0.8));
    }
  },
  // saat kadranı
  saat(g, c) {
    el(g, 0, 0, 1.04, 1.04, ton(c, -0.6));
    el(g, 0, 0, 0.94, 0.94, '#fffaf0');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * T2;
      g.beginPath();
      g.moveTo(cos(a) * (i % 3 ? 0.76 : 0.66), sin(a) * (i % 3 ? 0.76 : 0.66));
      g.lineTo(cos(a) * 0.86, sin(a) * 0.86);
      cizgi(g, i % 3 ? 0.05 : 0.09, '#3a2a30');
    }
  },
  gokkusagi(g, c) {
    el(g, 0, 0, 1.04, 1.04, '#3a2a4a');
    RENK.forEach((r, i) => el(g, 0, 0, 0.96 - i * 0.1, 0.96 - i * 0.1, r));
    void c;
  },
  // gece göğü
  gece(g, c, c2 = '#ffe9a0') {
    el(g, 0, 0, 1.04, 1.04, '#0c0a22');
    el(g, 0, 0, 0.97, 0.97, rad(g, 0.1, 0.4, 0.05, 1.2, [0, ton(c, 0.3)], [0.4, c], [1, '#0f0c2a']));
    for (let i = 0; i < 26; i++) {
      const a = rnd(i) * T2,
        r = 0.38 + rnd(i + 40) * 0.52;
      g.globalAlpha = 0.5 + rnd(i + 80) * 0.5;
      el(g, cos(a) * r, sin(a) * r, 0.02 + rnd(i + 20) * 0.03, 0.02 + rnd(i + 20) * 0.03, i % 3 ? '#fff' : c2);
    }
    g.globalAlpha = 1;
  },
  // buz: açık renk, beyaz kristal ışınlar
  buz(g, c, c2) {
    el(g, 0, 0, 1.05, 1.05, ton(c, -0.7));
    el(g, 0, 0, 0.96, 0.96, rad(g, 0, 0, 0.2, 1, [0, c2 || '#ffffff'], [0.5, ton(c, 0.5)], [1, c]));
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * T2,
        e = i % 2 ? 0.9 : 0.72;
      g.beginPath();
      g.moveTo(cos(a - 0.09) * 0.4, sin(a - 0.09) * 0.4);
      g.lineTo(cos(a) * e, sin(a) * e);
      g.lineTo(cos(a + 0.09) * 0.4, sin(a + 0.09) * 0.4);
      g.fillStyle = 'rgba(255,255,255,.62)';
      g.fill();
    }
  },
  yok() {},
};
// ================= GÖZ BEBEĞİ =================
const yildizYol = (g, n, R, r, a0 = -PI / 2) => {
  g.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = a0 + (i / (n * 2)) * T2,
      q = i % 2 ? r : R;
    g.lineTo(cos(a) * q, sin(a) * q);
  }
  g.closePath();
};
const BEBEK = {
  yuvar: (g, r, c) => el(g, 0, 0, r, r, c),
  dikey: (g, r, c) => {
    g.beginPath();
    g.moveTo(0, -r * 1.7);
    g.quadraticCurveTo(r * 0.95, 0, 0, r * 1.7);
    g.quadraticCurveTo(-r * 0.95, 0, 0, -r * 1.7);
    g.fillStyle = c;
    g.fill();
  },
  ince: (g, r, c) => {
    g.beginPath();
    g.moveTo(0, -r * 2);
    g.quadraticCurveTo(r * 0.42, 0, 0, r * 2);
    g.quadraticCurveTo(-r * 0.42, 0, 0, -r * 2);
    g.fillStyle = c;
    g.fill();
  },
  oval: (g, r, c) => el(g, 0, 0, r * 0.66, r * 1.12, c),
  yatay: (g, r, c) => {
    const w = r * 1.5,
      h = r * 0.48,
      k = r * 0.34;
    g.beginPath();
    g.moveTo(0, -h);
    g.arcTo(w, -h, w, h, k);
    g.arcTo(w, h, -w, h, k);
    g.arcTo(-w, h, -w, -h, k);
    g.arcTo(-w, -h, w, -h, k);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  },
  fasulye: (g, r, c) => {
    g.beginPath();
    g.moveTo(-r * 1.4, -r * 0.1);
    g.bezierCurveTo(-r * 1.3, -r * 0.8, r * 1.3, -r * 0.8, r * 1.4, -r * 0.1);
    g.bezierCurveTo(r * 1.3, r * 0.66, r * 0.5, r * 0.38, 0, r * 0.38);
    g.bezierCurveTo(-r * 0.5, r * 0.38, -r * 1.3, r * 0.66, -r * 1.4, -r * 0.1);
    g.fillStyle = c;
    g.fill();
  },
  dalga: (g, r, c) => {
    g.beginPath();
    g.moveTo(-r * 1.35, -r * 0.35);
    g.quadraticCurveTo(-r * 0.75, r * 0.75, 0, r * 0.05);
    g.quadraticCurveTo(r * 0.75, r * 0.75, r * 1.35, -r * 0.35);
    cizgi(g, r * 0.62, c);
  },
  yildiz: (g, r, c) => {
    yildizYol(g, 5, r * 1.35, r * 0.62);
    g.fillStyle = c;
    g.fill();
    cizgi(g, r * 0.16, c);
  },
  isilti: (g, r, c) => {
    yildizYol(g, 4, r * 1.6, r * 0.42);
    g.fillStyle = c;
    g.fill();
  },
  hilal: (g, r, c) => {
    g.beginPath();
    g.arc(0, 0, r * 1.15, 0.7, T2 - 0.7);
    g.arc(r * 0.62, 0, r * 0.82, T2 - 0.98, 0.98, true);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  },
  alev: (g, r, c) => {
    g.beginPath();
    g.moveTo(0, -r * 1.75);
    g.bezierCurveTo(r * 0.3, -r * 0.9, r * 1.1, -r * 0.4, r * 0.92, r * 0.42);
    g.bezierCurveTo(r * 0.8, r * 1.15, -r * 0.8, r * 1.15, -r * 0.92, r * 0.42);
    g.bezierCurveTo(-r * 1.0, -r * 0.1, -r * 0.55, -r * 0.35, -r * 0.42, -r * 0.8);
    g.bezierCurveTo(-r * 0.2, -r * 0.6, -r * 0.05, -r * 1.0, 0, -r * 1.75);
    g.fillStyle = c;
    g.fill();
  },
  simsek: (g, r, c) => {
    g.beginPath();
    for (const [x, y] of [[0.35, -1.5], [-0.75, 0.15], [-0.08, 0.15], [-0.4, 1.5], [0.8, -0.35], [0.1, -0.35]]) g.lineTo(x * r, y * r);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    cizgi(g, r * 0.12, c);
  },
  kar: (g, r, c) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(cos(a) * r * 1.4, sin(a) * r * 1.4);
      for (const s of [-1, 1]) {
        g.moveTo(cos(a) * r * 0.85, sin(a) * r * 0.85);
        g.lineTo(cos(a + s * 0.36) * r * 1.3, sin(a + s * 0.36) * r * 1.3);
      }
      cizgi(g, r * 0.24, c);
    }
  },
  cark: (g, r, c) => {
    yildizYol(g, 8, r * 1.15, r * 0.86);
    g.fillStyle = c;
    g.fill();
    cizgi(g, r * 0.24, c);
    el(g, 0, 0, r * 0.4, r * 0.4, '#ffe9b0');
  },
  kol: (g, r, c) => {
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-r * 0.62, -r * 0.62);
    g.moveTo(0, 0);
    g.lineTo(r * 0.24, -r * 1.35);
    cizgi(g, r * 0.3, c);
    el(g, 0, 0, r * 0.3, r * 0.3, c);
  },
  damla: (g, r, c) => {
    g.beginPath();
    g.moveTo(0, -r * 1.6);
    g.bezierCurveTo(r * 0.4, -r * 0.7, r * 0.95, -r * 0.1, r * 0.95, r * 0.4);
    g.bezierCurveTo(r * 0.95, r * 1.2, -r * 0.95, r * 1.2, -r * 0.95, r * 0.4);
    g.bezierCurveTo(-r * 0.95, -r * 0.1, -r * 0.4, -r * 0.7, 0, -r * 1.6);
    g.fillStyle = c;
    g.fill();
  },
  yaprak: (g, r, c) => {
    g.save();
    g.rotate(0.5);
    g.beginPath();
    g.moveTo(0, -r * 1.55);
    g.quadraticCurveTo(r * 1.35, -r * 0.1, 0, r * 1.45);
    g.quadraticCurveTo(-r * 1.35, -r * 0.1, 0, -r * 1.55);
    g.fillStyle = c;
    g.fill();
    g.restore();
  },
  nota: (g, r, c) => {
    el(g, -r * 0.35, r * 0.7, r * 0.62, r * 0.46, c, -0.35);
    g.beginPath();
    g.moveTo(r * 0.18, r * 0.6);
    g.lineTo(r * 0.18, -r * 1.25);
    g.quadraticCurveTo(r * 0.5, -r * 0.6, r * 1.0, -r * 0.5);
    cizgi(g, r * 0.26, c);
  },
  elmas: (g, r, c) => {
    g.beginPath();
    for (const [x, y] of [[0, -1.6], [0.8, 0], [0, 1.6], [-0.8, 0]]) g.lineTo(x * r, y * r);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  },
  yok() {},
};
const DUZ = new Set(['nota', 'simsek', 'kol', 'hilal', 'yaprak']);
// ================= TİPLER =================
/** o biçim, s göz akı ('' yok), i iris yarıçapı, ik iris, p göz bebeği, pr oranı, u üst çizgi kalınlığı, a alt çizgi, kk köşe uzantısı, kir kirpik, pa parıltı, pc bebek rengi, cc çizgi rengi, isil: parlama */
const Y = (r, x) => ({ rx: r, ry: r, ...x }),
  B = (rx, ry, x) => ({ rx, ry, kr: 0, ...x });
export const TIP = {
  // --- memeli
  bebek: { o: { rx: 53, ry: 66 }, s: '#fff', i: 49, isy: 1.2, ik: 'isin', p: 'yuvar', pr: 0.54, u: 11, a: 3, pa: 'buyuk', iy: 4 },
  kedi: { o: B(70, 52, { ry: 50, rb: 44, ic: 12, oc: -10, tx: 4 }), s: '#eef3d8', i: 50, ik: 'isin', p: 'dikey', pr: 0.4, u: 10, a: 5, kk: 12, pa: 'tek' },
  yavrukedi: { o: { rx: 60, ry: 60, kr: 0.6, ic: 8, oc: -4 }, s: '#fff', i: 54, ik: 'isin', p: 'oval', pr: 0.6, u: 10, a: 4, kk: 7, pa: 'buyuk' },
  kaplan: { o: B(70, 44, { rb: 40, ic: 16, oc: -12, tx: 6 }), s: '#fff3dc', i: 40, ik: 'isin', p: 'yuvar', pr: 0.42, u: 14, a: 8, kk: 16, ick: 10, pa: 'tek' },
  kurt: { o: B(70, 42, { rb: 36, ic: 16, oc: -14, tx: 4 }), s: '#f3f1ee', i: 37, ik: 'isin', p: 'yuvar', pr: 0.4, u: 13, a: 7, kk: 14, ick: 12, pa: 'tek' },
  tilki: { o: B(72, 38, { rb: 32, ic: 18, oc: -18, tx: 8 }), s: '#fff4dc', i: 37, ik: 'isin', p: 'dikey', pr: 0.42, u: 12, a: 6, kk: 18, ick: 8, pa: 'tek' },
  kopek: { o: { rx: 60, ry: 50, rb: 48, kr: 0.45, ic: 6, oc: 6 }, s: '#fbf4ee', i: 44, ik: 'isin', p: 'yuvar', pr: 0.56, u: 10, a: 5, pa: 'iki' },
  boncuk: { o: Y(58), s: '', i: 58, ik: 'koyu', p: 'yok', u: 4, a: 2, pa: 'boncuk' },
  ayi: { o: { rx: 56, ry: 52 }, s: '', i: 57, ik: 'koyu', p: 'yuvar', pr: 0.46, u: 9, a: 4, pa: 'boncuk' },
  geyik: { o: { rx: 68, ry: 56, rb: 54, kr: 0.55, ic: 8, oc: -2 }, s: '#f2e4d6', i: 62, ik: 'koyu', p: 'yok', u: 9, a: 5, kk: 10, kir: 3, pa: 'pencere' },
  at: { o: { rx: 68, ry: 48, rb: 50, kr: 0.4, ic: 12, oc: 2 }, s: '#f4e8dc', i: 58, ik: 'koyu', p: 'yok', u: 12, a: 4, kir: 4, kia: 1, pa: 'pencere' },
  keci: { o: { rx: 64, ry: 52, rb: 50, kr: 0.6, ic: 6 }, s: '', i: 66, ik: 'benek', p: 'yatay', pr: 0.34, u: 9, a: 5, pa: 'tek' },
  koyun: { o: { rx: 60, ry: 50, kr: 0.8 }, s: '#fff', i: 48, ik: 'duz', p: 'yatay', pr: 0.36, u: 9, a: 4, kir: 2, pa: 'tek' },
  inek: { o: { rx: 66, ry: 54, rb: 52, kr: 0.7, ic: 6 }, s: '#fff6ee', i: 54, ik: 'koyu', p: 'yok', u: 12, a: 4, kir: 5, pa: 'pencere' },
  domuz: { o: { rx: 50, ry: 42, kr: 0.5, ic: 8, oc: -6 }, s: '#f6e6da', i: 34, ik: 'isin', p: 'yuvar', pr: 0.5, u: 12, a: 6, pa: 'tek' },
  deve: { o: { rx: 68, ry: 46, rb: 46, kr: 0.45, ic: 8, oc: 4 }, s: '#fff3e2', i: 46, ik: 'koyu', p: 'yok', u: 13, a: 4, kir: 6, kia: 2, pa: 'pencere' },
  // --- kuş
  kus: { o: Y(56), s: '', i: 57, ik: 'duz', p: 'yuvar', pr: 0.52, u: 3, a: 3, hal: 8, pa: 'nokta' },
  serce: { o: Y(54), s: '', i: 54, ik: 'koyu', p: 'yok', u: 2, a: 2, hal: 9, pa: 'boncuk' },
  yirtici: { o: Y(60, { rb: 56 }), s: '', i: 60, ik: 'duz', p: 'yuvar', pr: 0.44, u: 15, a: 6, pa: 'nokta' },
  baykus: { o: Y(68), s: '', i: 69, ik: 'halka', p: 'yuvar', pr: 0.5, u: 8, a: 8, pa: 'iki' },
  // --- su
  balik: { o: Y(60), s: '#dfe9ee', i: 40, ik: 'halka', p: 'yuvar', pr: 0.66, u: 4, a: 4, pa: 'nokta', met: 1 },
  altinbalik: { o: Y(60), s: '', i: 61, ik: 'halka', p: 'yuvar', pr: 0.46, u: 5, a: 5, pa: 'iki' },
  kopekbaligi: { o: B(56, 38, { rb: 34, ic: 10, oc: -6, kr: 0.35 }), s: '#cfd8de', i: 34, ik: 'koyu', p: 'yok', u: 9, a: 6, pa: 'nokta' },
  yunus: { o: { rx: 58, ry: 46, rb: 40, kr: 0.5, ic: 8, oc: 2 }, s: '#eef6fa', i: 42, ik: 'koyu', p: 'yok', u: 8, a: 4, pa: 'iki' },
  derin: { o: Y(62), s: '', i: 62, ik: 'halka', p: 'yuvar', pr: 0.2, u: 6, a: 6, pa: 'tek', isil: 10 },
  ahtapot: { o: { rx: 66, ry: 56, rb: 50 }, s: '#fff8e4', i: 52, ik: 'duz', p: 'dalga', pr: 0.42, u: 9, a: 5, pa: 'tek' },
  // --- soğukkanlı
  kurbaga: { o: { rx: 66, ry: 58 }, s: '', i: 67, ik: 'benek', p: 'fasulye', pr: 0.42, u: 8, a: 6, pa: 'iki' },
  kertenkele: { o: Y(60), s: '', i: 61, ik: 'benek', p: 'dikey', pr: 0.42, u: 9, a: 7, pa: 'tek' },
  yilan: { o: Y(58), s: '', i: 59, ik: 'duz', p: 'ince', pr: 0.42, u: 9, a: 6, pa: 'tek' },
  ejder: { o: B(72, 46, { rb: 40, ic: 18, oc: -16, tx: 4 }), s: '#ffeec0', i: 46, ik: 'ates', p: 'ince', pr: 0.42, u: 15, a: 8, kk: 18, ick: 10, pa: 'tek' },
  bukalemun: { o: Y(66), k: 'bukalemun', pa: 'nokta' },
  kaplumbaga: { o: { rx: 62, ry: 50, rb: 48, kr: 0.6, ic: 4, oc: 8 }, s: '#f3efda', i: 38, ik: 'isin', p: 'yuvar', pr: 0.52, u: 11, a: 5, pa: 'tek' },
  // --- böcek
  petek: { o: { rx: 56, ry: 68 }, s: '', i: 69, isx: 0.83, ik: 'petek', p: 'yok', u: 4, a: 4, pa: 'yay' },
  sinek: { o: { rx: 66, ry: 60, ic: 8, oc: -6 }, s: '', i: 67, isy: 0.92, ik: 'petek', p: 'yok', u: 5, a: 5, pa: 'yay' },
  karinca: { o: { rx: 46, ry: 58 }, s: '', i: 59, isx: 0.8, ik: 'koyu', p: 'yok', u: 3, a: 3, pa: 'yay' },
  orumcek: { o: Y(60), s: '', i: 60, ik: 'koyu', p: 'yok', u: 3, a: 3, pa: 'orumcek' },
  mantis: { o: { rx: 52, ry: 66, tx: 8, bx: -6 }, s: '', i: 67, isx: 0.8, ik: 'duz', p: 'yuvar', pr: 0.13, u: 5, a: 4, pa: 'yay' },
  // --- bitki, yemek
  tohum: { o: { rx: 34, ry: 56, k: 'damla' }, s: '', i: 60, ik: 'koyu', p: 'yok', u: 2, a: 2, pa: 'boncuk' },
  yaprak: { o: B(56, 62, { rb: 56, kr: 0.75, tx: 10 }), s: '#fbffe8', i: 44, ik: 'cicek', p: 'yuvar', pr: 0.38, u: 10, a: 4, kk: 8, pa: 'iki' },
  cicek: { o: { rx: 58, ry: 60, kr: 0.6, oc: -8 }, s: '#fff', i: 50, ik: 'cicek', p: 'yuvar', pr: 0.36, u: 10, a: 4, kir: 3, pa: 'iki' },
  biber: { o: B(64, 46, { rb: 42, ic: 14, oc: -12 }), s: '#fff7e0', i: 38, ik: 'ates', p: 'alev', pr: 0.36, u: 13, a: 6, pa: 'tek' },
  pay: { o: { rx: 40, ry: 60 }, k: 'pay' },
  nokta: { o: { rx: 34, ry: 46 }, s: '', i: 50, isx: 0.74, ik: 'koyu', p: 'yok', u: 1, a: 1, pa: 'boncuk' },
  // --- eşya
  dugme: { o: Y(58), k: 'dugme' },
  cini: { o: { rx: 60, ry: 60, kr: 0.8 }, s: '#fff', i: 54, ik: 'cini', p: 'yuvar', pr: 0.28, u: 9, a: 5, pa: 'tek' },
  saat: { o: Y(60), s: '', i: 61, ik: 'saat', p: 'kol', pr: 0.42, u: 7, a: 7, pa: 'yok' },
  cark: { o: Y(58), s: '#fff3d0', i: 46, ik: 'duz', p: 'cark', pr: 0.46, u: 9, a: 7, pa: 'tek' },
  nota: { o: { rx: 56, ry: 60 }, s: '#fff', i: 50, ik: 'duz', p: 'nota', pr: 0.46, u: 10, a: 4, pa: 'nokta' },
  lamba: { o: { rx: 56, ry: 62, k: 'damla' }, s: '', i: 66, ik: 'kor', p: 'alev', pr: 0.3, u: 7, a: 7, pa: 'yok', dolgu: '#3a1c14', isil: 12, pc: '#fffbe0' },
  kum: { o: { rx: 60, ry: 54, kr: 0.6 }, s: '#fff2d0', i: 46, ik: 'girdap', p: 'yuvar', pr: 0.26, u: 10, a: 5, pa: 'tek' },
  // --- hava, taş, ışık
  ruzgar: { o: { rx: 56, ry: 60, kr: 0.8 }, s: '#f6ffff', i: 50, ik: 'girdap', p: 'yuvar', pr: 0.24, u: 7, a: 4, pa: 'tek' },
  simsek: { o: B(66, 48, { rb: 42, ic: 14, oc: -14 }), s: '#fffbe0', i: 42, ik: 'duz', p: 'simsek', pr: 0.46, u: 13, a: 6, kk: 14, pa: 'nokta' },
  yagmur: { o: { rx: 50, ry: 64, k: 'damla' }, s: '#f4fbff', i: 44, ik: 'su', p: 'yuvar', pr: 0.34, u: 6, a: 4, iy: 18, pa: 'tek' },
  su: { o: { rx: 56, ry: 58 }, s: '#f6fcff', i: 50, ik: 'su', p: 'yuvar', pr: 0.4, u: 9, a: 4, pa: 'iki' },
  buz: { o: B(64, 48, { rb: 42, kr: 0.3, ic: 10, oc: -10 }), s: '#f4fbff', i: 42, ik: 'buz', p: 'yuvar', pr: 0.3, u: 11, a: 6, kk: 10, pa: 'tek' },
  kar: { o: Y(58), s: '#f8fdff', i: 50, ik: 'buz', p: 'kar', pr: 0.38, u: 8, a: 5, pa: 'nokta' },
  komur: { o: Y(50, { k: 'altigen', yu: 6 }), k: 'komur' },
  tas: { o: { rx: 50, ry: 38, k: 'kare', yu: 9 }, k: 'oyuk' },
  kaya: { o: B(62, 40, { rb: 34, kr: 0.15, ic: 10, oc: -14 }), k: 'oyuk' },
  kor: { o: B(66, 48, { rb: 40, kr: 0.2, ic: 14, oc: -14 }), k: 'oyuk' },
  lav: { o: { rx: 56, ry: 60 }, s: '', i: 56, ik: 'kor', p: 'alev', pr: 0.28, u: 6, a: 6, dolgu: '#3a0c08', pa: 'yok', pc: '#5a1008' },
  kristal: { o: Y(60, { k: 'altigen', yu: 5 }), s: '', i: 66, ik: 'mucevher', p: 'elmas', pr: 0.26, u: 6, a: 6, pa: 'isilti' },
  mucevher: { o: B(66, 46, { rb: 42, kr: 0.1, ic: 8, oc: -10 }), s: '', i: 70, ik: 'mucevher', p: 'ince', pr: 0.3, u: 10, a: 7, pa: 'isilti' },
  yildiz: { o: { rx: 56, ry: 62 }, s: '', i: 63, ik: 'gece', p: 'yildiz', pr: 0.34, u: 7, a: 4, pa: 'tek', pc: '#fff3b8', isilp: 8 },
  isilti: { o: { rx: 56, ry: 60 }, s: '#fffdf0', i: 50, ik: 'isin', p: 'isilti', pr: 0.42, u: 8, a: 4, pa: 'nokta', pc: '#fffbe6', isilp: 6 },
  hilal: { o: { rx: 56, ry: 60 }, s: '', i: 61, ik: 'gece', p: 'hilal', pr: 0.38, u: 7, a: 4, pa: 'yok', pc: '#fff0b0', isilp: 8 },
  gunes: { o: { rx: 60, ry: 52, kr: 0.6, ic: 6, oc: -6 }, s: '#fffbe4', i: 46, ik: 'ates', p: 'yuvar', pr: 0.34, u: 11, a: 5, kk: 8, pa: 'isilti' },
  gokkusagi: { o: { rx: 56, ry: 60 }, s: '#fff', i: 50, ik: 'gokkusagi', p: 'yuvar', pr: 0.36, u: 9, a: 4, kir: 2, pa: 'iki' },
  // --- gölge ve hayalet
  golge: { o: B(68, 42, { rb: 36, ic: 18, oc: -18 }), k: 'isiyan' },
  golgeyuvar: { o: Y(54), k: 'isiyan' },
  oyuk: { o: { rx: 52, ry: 64, tx: 4, bx: -4 }, k: 'hayalet' },
  fer: { o: { rx: 46, ry: 56 }, k: 'fer' },
  sis: { o: { rx: 60, ry: 44, kr: 0.6, oc: 10 }, k: 'fer' },
  yumuk: { o: { rx: 60, ry: 40 }, k: 'yumuk' },
};
// ================= ÇİZİM =================
/** kapak eğrisi: x'e göre y (üst ve alt) */
function kapaklar(o, b, st) {
  const { rx, ry, rb = ry } = o,
    H = ry + rb;
  let { ui = 0, uo = 0, lo = 0, li = 0, bu = 0 } = b;
  if (st === 1) {
    ui = max(ui, 0.5) + 0.04;
    uo = max(uo, 0.5);
    lo = max(lo, 0.14);
    li = max(li, 0.14);
    bu = 0.05;
  }
  const t = CY - ry,
    a = CY + rb,
    p = (x, y0, y1, k) => {
      const u = max(-0.3, min(1.3, (x - (CX - rx)) / (2 * rx)));
      return y0 + (y1 - y0) * u - k * H * 4 * u * (1 - u);
    };
  return {
    ust: ui || uo ? x => p(x, t + ui * H, t + uo * H, bu) : null,
    alt: lo || li ? x => p(x, a - li * H, a - lo * H, -0.02 + (lo + li) * 0.12) : null,
  };
}
const egri = (g, f, x0, x1, ilk = 1) => {
  for (let i = 0; i <= 16; i++) {
    const x = x0 + ((x1 - x0) * i) / 16;
    if (!i && ilk) g.moveTo(x, f(x));
    else g.lineTo(x, f(x));
  }
};
/** görünen bölgeye kırp: dış biçim ∩ kapaklar arası */
function kirp(g, o, L, b = 0) {
  g.beginPath();
  yol(g, o, b);
  g.clip();
  for (const [f, y] of [[L.ust, 170], [L.alt, -10]])
    if (f) {
      g.beginPath();
      egri(g, f, -6, 166);
      g.lineTo(166, y);
      g.lineTo(-6, y);
      g.closePath();
      g.clip();
    }
}
/** üst kalın çizgi: dış biçimin büyütülmüş hâlinden kendisi çıkarılır */
function hilalCizgi(g, o, L, u, c, alt) {
  g.save();
  if (alt) {
    g.beginPath();
    g.rect(0, CY + 6, 160, 90);
    g.clip();
  }
  for (const f of [L.ust]) if (f) kirpUst(g, f);
  if (L.alt) kirpAlt(g, L.alt);
  g.beginPath();
  yol(g, o, u, alt ? 0 : -u * 0.42);
  yol(g, o, -0.6);
  g.fillStyle = c;
  g.fill('evenodd');
  g.restore();
}
const kirpUst = (g, f) => {
    g.beginPath();
    egri(g, f, -6, 166);
    g.lineTo(166, 170);
    g.lineTo(-6, 170);
    g.closePath();
    g.clip();
  },
  kirpAlt = (g, f) => {
    g.beginPath();
    egri(g, f, -6, 166);
    g.lineTo(166, -10);
    g.lineTo(-6, -10);
    g.closePath();
    g.clip();
  };
/** kapak kenarı çizgisi: ortası kalın, iki ucu ince */
function kapakCizgi(g, o, f, w, c, dis = 7) {
  g.save();
  g.beginPath();
  yol(g, o, dis);
  g.clip();
  g.beginPath();
  egri(g, x => f(x) - w * 0.62, CX - o.rx - 12, CX + o.rx + 12);
  egri(g, x => f(x) + w * 0.38, CX + o.rx + 12, CX - o.rx - 12, 0);
  g.closePath();
  g.fillStyle = c;
  g.fill();
  g.restore();
}
/** dış köşede incelerek uzayan sürme çizgisi, iç köşe gagası, kirpik */
function kose(g, o, t, c) {
  const { rx, oc = 0, ic = 0 } = o;
  if (t.kk) {
    const x = CX + rx,
      y = CY + oc;
    g.beginPath();
    g.moveTo(x - 9, y - 8);
    g.quadraticCurveTo(x + t.kk * 0.3, y - 6, x + t.kk, y - t.kk * 0.66);
    g.quadraticCurveTo(x + t.kk * 0.3, y + 2, x - 8, y + 7);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
  if (t.ick) {
    const x = CX - rx,
      y = CY + ic;
    g.beginPath();
    g.moveTo(x + 12, y - 9);
    g.quadraticCurveTo(x, y, x - t.ick, y + t.ick * 0.8);
    g.quadraticCurveTo(x + 2, y + 6, x + 12, y + 7);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
}
function kirpik(g, o, L, n, c, alt) {
  const { rx, ry, rb = ry } = o;
  for (let i = 0; i < n; i++) {
    const a = alt ? PI * (0.2 + i * 0.12) : -PI * (0.08 + i * (n > 4 ? 0.1 : 0.12)),
      dx = cos(a),
      dy = sin(a),
      x = CX + dx * rx * 0.97;
    let y = CY + (o.oc || 0) * max(0, dx) + dy * (alt ? rb : ry) * 0.98;
    if (!alt && L.ust) y = max(y, L.ust(x));
    const l = (alt ? 9 : 20 - i * 1.6) * (alt ? 1 : 0.9);
    g.beginPath();
    g.moveTo(x - 4, y + 3);
    g.quadraticCurveTo(x + dx * l * 0.7, y + dy * l * 0.35, x + dx * l + 3, y + dy * l - (alt ? -1 : 5));
    g.quadraticCurveTo(x + dx * l * 0.5 + 4, y + dy * l * 0.3 + 3, x + 3, y + 5);
    g.closePath();
    g.fillStyle = c;
    g.fill();
  }
}
/** ışık yansımaları; kapağın altında kalmasın */
function parilti(g, k, x, y, R, L, c, yon = 1) {
  const Y0 = (px, py, r) => (L.ust ? max(py, L.ust(px) + r * 1.05 + 3) : py),
    n = (dx, dy, rx, ry, a = 0.96, eg = -0.35) => {
      const X = x + dx * R * yon,
        Yy = Y0(X, y + dy * R, ry * R);
      el(g, X, Yy, rx * R, ry * R, `rgba(255,255,255,${a})`, eg * yon);
    };
  if (k === 'buyuk') {
    n(-0.34, -0.42, 0.3, 0.34, 1);
    n(0.42, 0.42, 0.15, 0.16, 0.92);
    n(0.3, -0.5, 0.085, 0.09, 0.75);
  } else if (k === 'iki') {
    n(-0.32, -0.4, 0.22, 0.24, 1);
    n(0.36, 0.38, 0.1, 0.1, 0.85);
  } else if (k === 'tek') n(-0.34, -0.38, 0.17, 0.2, 0.95);
  else if (k === 'nokta') n(-0.26, -0.3, 0.13, 0.13, 0.98);
  else if (k === 'boncuk') {
    n(-0.28, -0.36, 0.24, 0.21, 0.96);
    g.beginPath();
    g.ellipse(x, y, R * 0.7, R * 0.72, 0, 0.5, 1.9);
    cizgi(g, R * 0.09, 'rgba(255,240,230,.3)');
  } else if (k === 'pencere') {
    n(-0.34, -0.34, 0.24, 0.2, 0.95, -0.2);
    n(0.38, 0.3, 0.13, 0.1, 0.55);
    g.beginPath();
    g.ellipse(x, y, R * 0.8, R * 0.76, 0, 0.6, 2.4);
    cizgi(g, R * 0.07, ton(c, 0.4, 0.55));
  } else if (k === 'yay') {
    g.beginPath();
    g.ellipse(x - R * 0.06, y, R * 0.58, R * 0.68, -0.2, PI * 1.08, PI * 1.5);
    cizgi(g, R * 0.15, 'rgba(255,255,255,.85)');
    n(0.3, 0.5, 0.09, 0.07, 0.4);
  } else if (k === 'orumcek') {
    n(-0.28, -0.36, 0.26, 0.2, 0.95);
    g.beginPath();
    g.ellipse(x, y, R * 0.72, R * 0.74, 0, 0.3, 2.2);
    cizgi(g, R * 0.16, ton(c, 0.2, 0.8));
  } else if (k === 'isilti') {
    g.save();
    g.translate(x - R * 0.34, Y0(x - R * 0.34, y - R * 0.4, R * 0.3));
    BEBEK.isilti(g, R * 0.22, '#fff');
    g.restore();
    n(0.4, 0.36, 0.08, 0.08, 0.85);
  }
}
/** kapalı, mutlu ve canı yanan hâller */
function kapali(g, st, o, b, c, w) {
  const x = min(58, o.rx * 0.94),
    sert = (b.ui || 0) - (b.uo || 0) > 0.12,
    e = sert ? 12 : (b.uo || 0) - (b.ui || 0) > 0.12 ? -10 : 0;
  g.beginPath();
  if (st === 2) {
    g.moveTo(CX - x, 88 + e);
    g.quadraticCurveTo(CX, (sert ? 104 : 116) + e * 0.3, CX + x, 88 - e);
  } else if (st === 3) {
    g.moveTo(CX - x, 104);
    g.quadraticCurveTo(CX, 104 - min(66, o.ry * 1.05) * 1.1, CX + x, 104);
  } else {
    g.moveTo(CX - x * 0.76, 56);
    g.lineTo(CX + x * 0.62, 84);
    g.lineTo(CX - x * 0.76, 112);
  }
  cizgi(g, w, c);
}
/**
 * s: {t tip, b bakış, c iris, c2 ikinci renk, cc çizgi, sc göz akı, h halka rengi, pc bebek rengi, i iris ölçeği, p bebek türü, k iris türü, kir, kk}
 * st: 0 açık, 1 yarı kapalı, 2 kapalı, 3 mutlu, 4 canı yandı
 */
export function gozCiz(g, st, side, s) {
  const t0 = TIP[s.t] || TIP.bebek,
    t = { ...t0, ...(s.o || {}) },
    b = BAKIS[s.b] || BAKIS.tatli,
    o = s.rx ? { ...t.o, rx: s.rx, ry: s.ry || s.rx, rb: s.rb || s.ry || s.rx } : t.o,
    c = s.c || '#7a4a2a',
    cc = s.cc || KOYU;
  g.save();
  if (side < 0) {
    g.translate(160, 0);
    g.scale(-1, 1);
  }
  if (OZEL[t.k]) OZEL[t.k](g, st, s, t, o, b, c, cc);
  else if (st > 1) kapali(g, st, o, b, cc, 11);
  else {
    const L = kapaklar(o, b, st),
      R = t.i * (s.i || 1) * (b.k || 1),
      ix = CX + (b.dx || 0) * R + (t.s ? -4 : 0),
      iy = CY + (t.iy || 0) + (b.dy || 0) * R + (o.rb ? (o.rb - o.ry) * 0.3 : 0),
      hal = s.h && (t.hal || 7);
    if (hal) {
      g.beginPath();
      yol(g, o, hal);
      g.fillStyle = s.h;
      g.fill();
      g.beginPath();
      yol(g, o, hal);
      cizgi(g, 1.6, ton(s.h, -0.4, 0.8));
    }
    if (t.isil) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = t.isil * 1.75;
      g.beginPath();
      yol(g, o, -2);
      g.fillStyle = ton(c, -0.3);
      g.fill();
      g.restore();
    }
    g.save();
    kirp(g, o, L);
    const sk = s.sc || t.s || t.dolgu || ton(c, -0.6);
    if (t.met) g.fillStyle = rad(g, 66, 62, 8, 82, [0, '#ffffff'], [0.5, sk], [0.85, ton(sk, -0.34)], [1, ton(sk, -0.6)]);
    else g.fillStyle = rad(g, 76, 92, 20, 78, [0, ton(sk, 0.3)], [0.68, sk], [1, ton(sk, -0.22)]);
    g.fillRect(0, 0, 160, 160);
    g.save();
    g.translate(ix, iy);
    g.scale(R * (t.isx || 1), R * (t.isy || 1));
    (IRIS[s.k || t.ik] || IRIS.isin)(g, c, s.c2);
    const pr = s.pr || t.pr || 0.5,
      pc = s.pc || t.pc || '#160d1c';
    if (t.isilp) {
      g.shadowColor = pc;
      g.shadowBlur = t.isilp * 1.75;
    }
    g.scale(1 / (t.isx || 1), 1 / sqrt(t.isy || 1));
    if (DUZ.has(s.p || t.p)) g.scale(side, 1); // yazı gibi okunan bebekler aynalanmaz
    (BEBEK[s.p || t.p] || BEBEK.yuvar)(g, pr, pc);
    g.restore();
    // üst kapağın gözün üstüne düşen gölgesi
    if (L.ust)
      for (const [w, a] of [[34, 0.12], [22, 0.16], [12, 0.22]]) {
        g.beginPath();
        egri(g, L.ust, 0, 160);
        cizgi(g, w, `rgba(38,18,46,${a})`);
      }
    else {
      const q = g.createLinearGradient(0, CY - o.ry, 0, CY + 4);
      q.addColorStop(0, `rgba(38,18,46,${t.met || t.isil ? 0.2 : 0.55})`);
      q.addColorStop(0.5, `rgba(38,18,46,${t.met || t.isil ? 0.06 : 0.16})`);
      q.addColorStop(1, 'rgba(38,18,46,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 160, 160);
    }
    parilti(g, s.pa || t.pa, ix, iy, min(R, o.ry * 1.05, o.rx * 1.1), L, c, side);
    g.restore();
    const u = s.u || t.u,
      al = s.a || t.a;
    if (al) hilalCizgi(g, o, L, al, cc, 1);
    if (u) hilalCizgi(g, o, L, u, cc);
    if (L.ust) kapakCizgi(g, o, L.ust, max(8, u * 0.95), cc);
    if (L.alt) kapakCizgi(g, o, L.alt, 5, cc, 3);
    kose(g, L.ust && st === 1 ? { ...o, oc: L.ust(CX + o.rx) - CY } : o, t, cc);
    const kr = s.kir ?? t.kir;
    if (kr) kirpik(g, o, L, kr, cc);
    if (t.kia) kirpik(g, o, L, t.kia, cc, 1);
  }
  g.restore();
}
/** kendi çizimi olan tipler */
const OZEL = {
  // düğme göz (kumaş, kukla)
  dugme(g, st, s, t, o, b, c, cc) {
    if (st > 1) return kapali(g, st, o, b, cc, 10);
    const R = 54,
      y = CY;
    g.save();
    if (st === 1) {
      g.translate(0, y);
      g.scale(1, 0.55);
      g.translate(0, -y);
    }
    el(g, 80, y + 3, R + 2, R + 2, ton(c, -0.68));
    el(g, 80, y, R, R, rad(g, 62, 58, 6, 82, [0, ton(c, 0.45)], [0.5, c], [1, ton(c, -0.42)]));
    g.beginPath();
    g.arc(80, y, R * 0.74, 0, T2);
    cizgi(g, 5, ton(c, -0.42));
    g.beginPath();
    g.arc(80, y + 1.6, R * 0.71, 0, T2);
    cizgi(g, 2.4, ton(c, 0.45));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) el(g, 80 + x * 13, y + z * 13, 7, 7, ton(c, -0.78));
    g.beginPath();
    g.moveTo(67, y - 13);
    g.lineTo(93, y + 13);
    g.moveTo(93, y - 13);
    g.lineTo(67, y + 13);
    cizgi(g, 5.5, s.c2 || '#fff3dc');
    el(g, 58, y - 30, 11, 6, 'rgba(255,255,255,.75)', -0.7);
    g.restore();
  },
  // çizgi film gözü: diliminden kesilmiş siyah oval (eşya, hamur işi)
  pay(g, st, s, t, o, b, c, cc) {
    if (st > 1) return kapali(g, st, o, b, cc, 12);
    const L = kapaklar(o, b, st);
    g.save();
    kirp(g, o, L);
    el(g, CX, CY, o.rx, o.ry, rad(g, 70, 60, 8, 90, [0, ton(c, 0.06)], [1, ton(c, -0.55)]));
    g.beginPath();
    g.moveTo(CX, CY);
    g.lineTo(CX + 70, CY - 66);
    g.lineTo(CX + 80, CY - 12);
    g.closePath();
    g.fillStyle = s.c2 || '#fff6e6';
    g.fill();
    el(g, CX - 13, CY - 30, 9, 12, 'rgba(255,255,255,.9)', -0.3);
    g.restore();
    if (L.ust) kapakCizgi(g, o, L.ust, 9, cc);
    if (L.alt) kapakCizgi(g, o, L.alt, 5, cc, 3);
  },
  // kar adamının kömür gözü
  komur(g, st, s, t, o, b, c, cc) {
    if (st > 1) return kapali(g, st, o, b, cc, 11);
    g.save();
    if (st === 1) {
      g.translate(0, CY);
      g.scale(1, 0.5);
      g.translate(0, -CY);
    }
    g.beginPath();
    yol(g, o, 0);
    g.fillStyle = rad(g, 62, 60, 5, 80, [0, '#6b6470'], [0.45, '#322c38'], [1, '#141018']);
    g.fill();
    for (const [p, k] of [[[[40, 60], [78, 40], [92, 74], [58, 88]], 0.2], [[[92, 74], [122, 62], [118, 104], [96, 112]], 0.08], [[[58, 88], [92, 74], [96, 112], [66, 122]], -0.2]]) {
      g.beginPath();
      p.forEach(q => g.lineTo(...q));
      g.closePath();
      g.fillStyle = k > 0 ? `rgba(255,255,255,${k})` : 'rgba(0,0,0,.25)';
      g.fill();
    }
    el(g, 64, 60, 10, 7, 'rgba(255,255,255,.9)', -0.5);
    g.restore();
  },
  // taşa oyulmuş göz yuvası, içinde ışık
  oyuk(g, st, s, t, o, b, c) {
    const L = kapaklar(o, st > 1 ? { ui: 0, uo: 0 } : b, st),
      dip = s.sc || '#1a1216';
    if (st > 1) {
      g.save();
      g.shadowColor = c;
      g.shadowBlur = 14;
      kapali(g, st, o, b, dip, 20);
      kapali(g, st, o, b, c, 9);
      g.restore();
      return;
    }
    // oyuğun kenarı: üstte gölge, altta ışık
    g.beginPath();
    yol(g, o, 7, 3);
    g.fillStyle = 'rgba(255,255,255,.3)';
    g.fill();
    g.beginPath();
    yol(g, o, 6, -1);
    g.fillStyle = 'rgba(20,10,16,.72)';
    g.fill();
    g.save();
    kirp(g, o, L);
    g.fillStyle = rad(g, 80, 84, 6, 74, [0, kar(dip, c, 0.4)], [1, dip]);
    g.fillRect(0, 0, 160, 160);
    const R = (t.i || min(o.ry, o.rb || o.ry) * 0.92) * (s.i || 1) * (b.k || 1);
    g.translate(CX + (b.dx || 0) * R - 3, CY + 2 + (b.dy || 0) * R);
    g.scale(R, R);
    IRIS.kor(g, c, s.c2);
    if (s.p) BEBEK[s.p](g, s.pr || 0.3, s.pc || '#fffbe6');
    g.restore();
    if (L.ust) kapakCizgi(g, o, L.ust, 8, 'rgba(20,10,16,.85)');
  },
  // karanlıkta ışıyan göz: beyaz yok, göz akı da ışık
  isiyan(g, st, s, t, o, b, c) {
    const L = kapaklar(o, b, st);
    g.save();
    g.shadowColor = c;
    g.shadowBlur = 26;
    if (st > 1) {
      kapali(g, st, o, b, c, 11);
      kapali(g, st, o, b, ton(c, 0.6), 5);
      g.restore();
      return;
    }
    // ışığın sığdığı koyu yuva
    g.save();
    g.shadowBlur = 0;
    g.beginPath();
    yol(g, o, 9);
    g.fillStyle = s.sc || 'rgba(24,10,34,.85)';
    g.fill();
    g.restore();
    kirp(g, o, L);
    const q = g.createLinearGradient(0, CY - o.ry, 0, CY + (o.rb || o.ry));
    q.addColorStop(0, ton(c, 0.72));
    q.addColorStop(0.4, ton(s.c2 || c, 0.25));
    q.addColorStop(1, c);
    g.fillStyle = q;
    g.fillRect(0, 0, 160, 160);
    g.translate(CX + (b.dx || 0) * 40, CY);
    BEBEK[s.p || 'dikey'](g, (s.pr || 0.34) * o.ry * 1.05, s.pc || '#22082e');
    g.restore();
  },
  // hayalet: kenarı dağılan boş yuva, dibinde küçük bir ışık
  hayalet(g, st, s, t, o, b, c) {
    const dip = s.sc || '#1b1533',
      L = kapaklar(o, b, st);
    if (st > 1) {
      g.save();
      g.shadowColor = dip;
      g.shadowBlur = 10;
      kapali(g, st, o, b, dip, 15);
      g.restore();
      return;
    }
    g.save();
    if (L.ust) kirpUst(g, L.ust);
    if (L.alt) kirpAlt(g, L.alt);
    for (const [k, a] of [[7, 0.18], [4, 0.3], [0, 1]]) {
      g.beginPath();
      yol(g, o, k);
      g.fillStyle = k ? ton(dip, 0, a) : rad(g, 80, 96, 6, 78, [0, kar(dip, c, 0.34)], [0.6, dip], [1, ton(dip, -0.35)]);
      g.fill();
    }
    g.shadowColor = c;
    g.shadowBlur = 30;
    const r = 15 * (s.i || 1) * (b.k || 1),
      x = CX + (b.dx || 0) * 60 - 3,
      y = CY + 6 + (b.dy || 0) * 60;
    g.translate(x, y);
    BEBEK[s.p || 'yuvar'](g, r, c);
    g.shadowBlur = 8;
    BEBEK[s.p || 'yuvar'](g, r * 0.6, '#ffffff');
    g.restore();
  },
  // fer: bebeksiz, süt gibi ışıyan göz
  fer(g, st, s, t, o, b, c, cc) {
    const L = kapaklar(o, b, st);
    g.save();
    g.shadowColor = c;
    g.shadowBlur = 22;
    if (st > 1) {
      kapali(g, st, o, b, s.cc || ton(c, -0.45), 10);
      g.restore();
      return;
    }
    if (L.ust) kirpUst(g, L.ust);
    if (L.alt) kirpAlt(g, L.alt);
    g.beginPath();
    yol(g, o, 0);
    g.fillStyle = rad(g, 74, 72, 6, 74, [0, '#ffffff'], [0.5, ton(c, 0.62)], [1, c]);
    g.fill();
    g.shadowBlur = 0;
    if (s.p) {
      g.save();
      g.translate(CX, CY);
      BEBEK[s.p](g, (s.pr || 0.24) * o.ry, s.pc || ton(c, -0.6));
      g.restore();
    }
    g.restore();
    if (L.ust) kapakCizgi(g, o, L.ust, 7, s.cc || ton(c, -0.6), 2);
    void cc;
  },
  // bilge: hep gülümseyen yumuk göz, kenarında kaz ayağı
  yumuk(g, st, s, t, o, b, c, cc) {
    if (st === 4) return kapali(g, 4, o, b, cc, 11);
    const u = s.b === 'uykulu';
    g.beginPath();
    if (u) {
      g.moveTo(24, 78);
      g.quadraticCurveTo(80, 118, 136, 78);
    } else {
      g.moveTo(24, 100);
      g.quadraticCurveTo(80, 44, 136, 100);
    }
    cizgi(g, 11, cc);
    for (const [x0, y0, x1, y1] of [[140, 92, 156, 82], [141, 101, 158, 101], [138, 110, 153, 119]]) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 2, x1, y1);
      cizgi(g, 4, ton(s.lid || '#c9a58a', -0.42, 0.75));
    }
  },
  // bukalemun: pullu kule, ortasında küçük delik
  bukalemun(g, st, s, t, o, b, c) {
    const h = s.h || '#8fd46a';
    for (let i = 0; i < 6; i++) el(g, 80, 82, 74 - i * 8, 74 - i * 8, ton(h, i % 2 ? -0.16 : 0.14));
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * T2;
      g.beginPath();
      g.moveTo(80 + cos(a) * 38, 82 + sin(a) * 38);
      g.lineTo(80 + cos(a) * 70, 82 + sin(a) * 70);
      cizgi(g, 2.4, ton(h, -0.35, 0.5));
    }
    if (st > 1) {
      g.save();
      g.translate(80, 84);
      g.scale(0.62, 0.62);
      g.translate(-80, -84);
      kapali(g, st, { rx: 58, ry: 50 }, b, '#1a1220', 13);
      g.restore();
      return;
    }
    const ky = st ? 0.5 : 1;
    el(g, 80, 82, 36, 36 * ky, '#1a1220');
    el(g, 80, 82, 31, 31 * ky, rad(g, 80, 82, 4, 32, [0, ton(c, 0.4)], [1, c]));
    el(g, 80, 82, 18, 18 * ky, '#120a14');
    el(g, 73, 82 - 9 * ky, 6, 6 * ky, '#fff');
  },
};
