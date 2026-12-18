"use strict";
// =====================================================================
//  v7 YENİ GÖVDELER: 52 yeni beden planı. Her biri 3 aşamada (form 1-3)
//  belirgin biçimde değişir; yeni soyların her biri kendi bedenine sahiptir.
//  Çizim koordinatları: merkez (0,0), zemin ≈ +16. yz: yüzün yeri [x, y, ölçek].
// =====================================================================
const EK_GOVDE = (() => {
  const P = Math.PI;
  const yay = (g, renk, kalin, cx, cy, r, a0, a1) => { g.strokeStyle = renk; g.lineWidth = kalin; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); };
  const cizgi = (g, renk, kalin, pts) => { g.strokeStyle = renk; g.lineWidth = kalin; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); };
  const zikzak = (g, renk, x0, y0, x1, y1, n = 4, sap = 3) => { const p = [x0, y0]; for (let i = 1; i < n; i++) { const t = i / n; p.push(x0 + (x1 - x0) * t + (i % 2 ? sap : -sap), y0 + (y1 - y0) * t); } p.push(x1, y1); cizgi(g, '#ffffff', 2.2, p); cizgi(g, renk, 1.1, p); };
  const ayakcik = (g, x, y, D) => { gElips(g, x, y, 3.4, 2.2, D); };
  const kol = (g, x, y, a, uz, kal, c) => { g.save(); g.translate(x, y); g.rotate(a); gElips(g, 0, uz * .5, kal, uz * .6, c); elips(g, 0, uz, kal * .9, kal * .8, golgeR(c, .85)); g.restore(); };
  const yildizC = (g, x, y, r, c) => { const p = []; for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2 - P / 2, rr = i % 2 ? r * .45 : r; p.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } cokgen(g, p, c); };
  const ALTIN = '#e8b830', ALTIN2 = '#fff0a0';
  return {
    // ---------------- ELEKTRİK ----------------
    tesla: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) {
        ayakcik(g, -5, 14, D); ayakcik(g, 5, 14, D);
        gKutu(g, -9, -9, 18, 22, Rr); R(g, -9, -1, 18, 5, K); R(g, -3, -12, 6, 3, '#c8c8d8'); R(g, -2, -13, 4, 1, '#ffffff');
        R(g, 3.5, 6, 4, 1.2, V); R(g, 5, 4.6, 1.2, 4, V); return;
      }
      const n = f === 2 ? 5 : 7, ust = f === 2 ? -10 : -14;
      gKutu(g, f === 2 ? -11 : -14, 9, f === 2 ? 22 : 28, 7, D); if (f === 3) for (const sx of [-1, 1]) bacak(g, 11 * sx, 13, 18, 4, golgeR(D, .9));
      R(g, -3, ust, 6, 20 - ust, golgeR(Rr, .8));
      for (let i = 0; i < n; i++) { const y = 8 - i * ((8 - ust) / n); elips(g, 0, y, 7, 2.4, '#8a4a22'); elips(g, 0, y - .5, 6.4, 1.8, '#e0904a'); elips(g, -2, y - 1, 2, .6, '#ffd0a0'); }
      if (f === 2) { gElips(g, 0, ust - 3, 8, 7, Rr); zikzak(g, V, 6, ust - 6, 16, ust - 14); zikzak(g, V, -6, ust - 4, -15, ust - 10); }
      else { elips(g, 0, ust - 2, 17, 6, golgeR(Rr, .8)); elips(g, 0, ust - 3, 16, 5, Rr); elips(g, -4, ust - 5, 8, 1.6, isikR(Rr, .4)); gElips(g, 0, ust - 9, 7, 6.5, Rr);
        zikzak(g, V, 15, ust - 3, 26, ust - 16, 5); zikzak(g, V, -15, ust - 3, -26, ust - 14, 5); zikzak(g, V, 0, ust - 15, 4, ust - 27, 4, 2); }
    },
    miknatis: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [7, 9.5, 12][f - 1], kal = [6, 7.5, 9][f - 1], boy = [9, 12, 15][f - 1];
      const yol = () => { g.beginPath(); g.moveTo(-r, boy); g.lineTo(-r, 0); g.arc(0, 0, r, P, 0); g.lineTo(r, boy); };
      g.lineCap = 'butt'; g.strokeStyle = golgeR(Rr, .7); g.lineWidth = kal + 2; yol(); g.stroke(); g.strokeStyle = Rr; g.lineWidth = kal; yol(); g.stroke();
      g.strokeStyle = isikR(Rr, .35); g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r - kal * .25, P * 1.1, P * 1.55); g.stroke();
      for (const sx of [-1, 1]) { R(g, sx * r - kal / 2, boy - 1, kal, 5, '#d8dce8'); R(g, sx * r - kal / 2, boy - 1, kal, 1.2, '#ffffff'); }
      if (f >= 2) { kol(g, -r - kal / 2, 2, .5, 7, 2.2, D); kol(g, r + kal / 2, 2, -.5, 7, 2.2, D); }
      if (f === 3) { for (const [a, b] of [[-20, -12], [20, -14], [-22, 6], [22, 4], [0, -24]]) { cokgen(g, [a - 2, b, a, b - 3, a + 2, b, a, b + 3], '#a8b0c0'); R(g, a - .5, b - .5, 1, 1, '#ffffff'); } zikzak(g, V, -r, boy + 4, r, boy + 4, 5, 2); for (let i = -2; i <= 2; i++) cokgen(g, [i * 4 - 2, -r - kal / 2, i * 4, -r - kal / 2 - 5 + Math.abs(i), i * 4 + 2, -r - kal / 2], V); }
    },
    yildirimruh: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { for (let i = 0; i < 6; i++) { const a = i / 6 * P * 2; cokgen(g, [Math.cos(a - .3) * 7, Math.sin(a - .3) * 7, Math.cos(a) * 13, Math.sin(a) * 13, Math.cos(a + .3) * 7, Math.sin(a + .3) * 7], V); } gElips(g, 0, 0, 8.5, 8.5, Rr); if (!(arka)) gElips(g, 0, 3, 5, 3, K); return; }
      const k = f === 2 ? 1 : 1.35, P1 = [-3, -16, 9, -16, 3, -4, 10, -4, -6, 18, -1, 3, -8, 3].map(v => v * k);
      if (f === 3) { for (const sx of [-1, 1]) { cokgen(g, [sx * 4, -6, sx * 26, -18, sx * 18, -8, sx * 28, -4, sx * 14, 0, sx * 20, 6, sx * 6, 2], acik(V, .3)); cokgen(g, [sx * 5, -5, sx * 22, -15, sx * 16, -7, sx * 24, -3, sx * 12, 0, sx * 6, 1], V); }
        g.strokeStyle = V; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -8, 16, 4.5, 0, 0, P * 2); g.stroke(); }
      cokgen(g, P1.map((v, i) => v + (i % 2 ? 1.5 : 1.5)), golgeR(Rr, .7)); cokgen(g, P1, Rr); cokgen(g, [-1 * k, -14 * k, 6 * k, -14 * k, 1 * k, -6 * k], isikR(Rr, .45));
    },
    kirkayak: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [3, 5, 7][f - 1];
      for (let i = n - 1; i >= 0; i--) {
        const x = -6 + i * 4.4 - (f - 1) * 1, y = -6 - (f - 1) * 1.5 + i * 3 + Math.sin(i * 1.3) * 1.5, rr = i === 0 ? 6.5 : 5.2 - i * .12;
        for (const sx of [-1, 1]) cizgi(g, golgeR(Rr, .6), 1.3, [x, y + 2, x + sx * 3, y + 7, x + sx * 4.5, y + 10]);
        gElips(g, x, y, rr, rr * .9, i % 2 ? Rr : karisim(Rr, D, .25));
        if (i > 0 && f === 3) elips(g, x + 1, y - 2, 1.4, 1.4, V);
      }
      const hx = -6 - (f - 1), hy = -6 - (f - 1) * 1.5;
      cizgi(g, golgeR(Rr, .6), 1.2, [hx - 2, hy - 5, hx - 7, hy - 12]); cizgi(g, golgeR(Rr, .6), 1.2, [hx + 2, hy - 5, hx + 3, hy - 13]);
      elips(g, hx - 7, hy - 12, 1.4, 1.4, V); elips(g, hx + 3, hy - 13, 1.4, 1.4, V);
      if (f >= 2) for (const sx of [-1, 1]) cokgen(g, [hx + sx * 3, hy + 4, hx + sx * 7, hy + 9, hx + sx * 2, hy + 7], '#f0e0c0');
    },
    dikenkirpi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [6, 10, 14][f - 1], uz = [5, 8, 11][f - 1];
      ayakcik(g, -6, 13, D); ayakcik(g, 6, 13, D);
      for (let i = 0; i < n; i++) { const a = P * 1.05 + i / (n - 1) * P * .95, c1 = f === 3 && i % 2 ? V : golgeR(Rr, .7); cokgen(g, [Math.cos(a - .14) * 9 + 3, Math.sin(a - .14) * 8 + 2, Math.cos(a) * (10 + uz) + 3, Math.sin(a) * (9 + uz) + 2, Math.cos(a + .14) * 9 + 3, Math.sin(a + .14) * 8 + 2], c1); }
      gElips(g, 2, 3, 11, 9.5, Rr); gElips(g, -6, 5, 6, 5.5, K); elips(g, -11.5, 5, 1.6, 1.4, '#1a1428');
      if (f === 3) { zikzak(g, V, 8, -14, 14, -24, 3, 2); zikzak(g, V, -4, -16, -6, -26, 3, 2); }
    },
    karinca: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, ab = [5.5, 7, 10][f - 1];
      for (const [x, k] of [[-4, -.5], [0, 0], [4, .5]]) for (const sx of [-1, 1]) cizgi(g, golgeR(Rr, .6), 1.2, [x, 4, x + k * 3 + sx * 1, 8, x + k * 6 + sx * 2, 15]);
      if (f === 3) for (const sx of [-1, 1]) { g.save(); g.globalAlpha = .9; elips(g, 4 + sx * 3, -10, 4, 10, acik(V, .55)); g.restore(); }
      gElips(g, 9 + (f - 1) * 1.5, 3, ab, ab * .8, Rr); for (let i = 0; i < f; i++) R(g, 6 + i * 3.4, 3 - ab * .6, 1, ab * 1.2, golgeR(Rr, .8));
      gElips(g, 0, 2, 4.5, 3.6, karisim(Rr, D, .2));
      gElips(g, -9, -3, 6.5, 6, Rr);
      cizgi(g, golgeR(Rr, .6), 1.1, [-12, -7, -15, -14, -19, -15]); cizgi(g, golgeR(Rr, .6), 1.1, [-8, -8, -8, -15, -11, -18]);
      if (f >= 2) for (const sx of [-1, 1]) cokgen(g, [-13, -1 + sx * 2, -19, 0 + sx * 4, -15, 1 + sx * 1], '#5a3a2a');
      if (f === 3) { cokgen(g, [-14, -8, -14, -13, -11, -10, -9, -15, -7, -10, -4, -13, -4, -8], ALTIN); elips(g, -9, -11, 1, 1, '#ff5a7a'); }
    },
    zurafa: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, boyun = [6, 14, 22][f - 1];
      for (const x of [-8, -3, 5, 10]) bacak(g, x, 2, 16, 3, x < 0 ? golgeR(Rr, .85) : Rr);
      gElips(g, 1, 0, 12, 7, Rr); if (!arka) gElips(g, 1, 3, 8, 3, K);
      for (const [a, b] of [[-5, -2], [3, -3], [7, 1], [-1, 2]]) elips(g, a, b, 2, 1.6, golgeR(Rr, .65));
      cizgiC(g, golgeR(Rr, .8), 6, [-8, -2, -10, -2 - boyun / 2, -11, -2 - boyun]); cizgiC(g, Rr, 4.6, [-8, -2, -10, -2 - boyun / 2, -11, -2 - boyun]);
      for (let i = 1; i < 4; i++) elips(g, -10, -2 - boyun * i / 4, 1.3, 1, golgeR(Rr, .65));
      const hy = -6 - boyun; gElips(g, -12, hy, 5.5, 4.6, Rr); gElips(g, -16, hy + 2, 3.4, 2.4, K);
      for (const sx of [-1, 1]) { R(g, -12 + sx * 2.4 - .6, hy - 7, 1.2, 4, D); elips(g, -12 + sx * 2.4, hy - 7.5, 1.4, 1.4, f === 3 ? V : D); }
      if (f === 3) { zikzak(g, V, -14, hy - 8, -18, hy - 16, 3, 1.5); zikzak(g, V, -10, hy - 8, -6, hy - 16, 3, 1.5); }
      cizgiC(g, D, 1.4, [12, -2, 16, 2, 15, 8]);
    },
    balon: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 11, 13][f - 1];
      if (f === 1) { cizgiC(g, '#8a7a6a', .9, [0, r - 1, 3, r + 6, -1, r + 12]); }
      else { cizgi(g, '#6a5040', .8, [-r * .5, r * .7, -4, r + 5]); cizgi(g, '#6a5040', .8, [r * .5, r * .7, 4, r + 5]); kutuCiz(g, -5, r + 4, 10, 7, 1.5, '#a8784a'); R(g, -5, r + 4, 10, 1.4, '#c89a6a'); R(g, -5, r + 7, 10, .8, '#7a5030'); }
      gElips(g, 0, -2, r, r * 1.1, Rr);
      if (f >= 2) { g.save(); g.beginPath(); g.ellipse(0, -2, r, r * 1.1, 0, 0, P * 2); g.clip(); for (let i = -2; i <= 2; i += 2) { g.beginPath(); g.ellipse(i * r * .3, -2, r * .14, r * 1.1, 0, 0, P * 2); g.fillStyle = i ? K : V; g.fill(); } g.restore(); gElips(g, -r * .35, -r * .5, r * .25, r * .3, isikR(Rr, .5)); }
      if (f === 3) { for (const sx of [-1, 1]) { cizgi(g, '#6a5040', 1, [sx * r, 0, sx * (r + 7), -2]); cokgen(g, [sx * (r + 7), -6, sx * (r + 9), -2, sx * (r + 7), 2, sx * (r + 5), -2], V); } cizgi(g, '#6a5040', .8, [0, -r * 1.1 - 2, 0, -r * 1.1 - 8]); cokgen(g, [0, -r * 1.1 - 8, 7, -r * 1.1 - 6, 0, -r * 1.1 - 4], V); for (const sx of [-1, 1]) elips(g, sx * 6, r + 9, 1.8, 2.2, '#c8a878'); }
      if (f === 1) cokgen(g, [-2, r * 1.1 - 3, 2, r * 1.1 - 3, 0, r * 1.1], golgeR(Rr, .8));
    },
    timsah: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, L = [10, 14, 17][f - 1];
      cokgen(g, [L - 4, -3, L + 10 + f * 2, 2 + f, L - 2, 6], golgeR(Rr, .85)); cokgen(g, [L - 4, -2, L + 8 + f * 2, 2 + f, L - 3, 4], Rr);
      for (const x of [-L * .55, L * .5]) { bacak(g, x - 2, 3, 10, 3.6, golgeR(Rr, .85)); bacak(g, x + 2, 3, 10, 3.6, Rr); }
      gElips(g, 0, 1, L, 6, Rr); if (!arka) gElips(g, -1, 4, L * .8, 2.4, K);
      if (f >= 2) for (let i = 0; i < f + 2; i++) cokgen(g, [-L * .6 + i * 5 - 2, -4, -L * .6 + i * 5, -8 - (f === 3 ? 2 : 0), -L * .6 + i * 5 + 2, -4], f === 3 ? V : D);
      const sx = -L - 1; gElips(g, sx, -1, 9, 4.2, Rr); gElips(g, sx - 6, 0, 6, 3, Rr); elips(g, sx - 11, -1.5, 1, .8, '#1a1428');
      for (let i = 0; i < 4; i++) cokgen(g, [sx - 10 + i * 3, 1.6, sx - 9 + i * 3, 3.6, sx - 8 + i * 3, 1.6], '#fff8e8');
      if (f === 3) { R(g, sx - 12, 2.5, 12, 1, '#3a1a1a'); for (let i = 0; i < 4; i++) cokgen(g, [sx - 10 + i * 3, 3.6, sx - 9 + i * 3, 1.8, sx - 8 + i * 3, 3.6], '#fff8e8'); zikzak(g, V, sx + 2, -6, sx + 10, -14, 3, 2); }
      for (const e of [-3, 3]) gElips(g, sx + 3 + e * .6, -4.5, 2.6, 2.4, Rr);
    },
    // ---------------- DÜNYA / KÜLTÜR ----------------
    deve: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      for (const x of [-8, -4, 6, 10]) bacak(g, x, 2, 16, 3.2, x === -8 || x === 6 ? golgeR(Rr, .85) : Rr);
      gElips(g, 2, 0, 12, 7.5, Rr); if (!arka) gElips(g, 2, 3, 8, 3, K);
      if (f >= 2) gElips(g, f === 3 ? -1 : 3, -7, 6, 5.5, Rr);
      if (f === 3) { gElips(g, 8, -7, 5.5, 5, Rr); kutuCiz(g, -6, -6, 20, 8, 2, '#b8302a'); R(g, -6, -3, 20, 2, ALTIN); for (let i = 0; i < 5; i++) { R(g, -5 + i * 4, -6, 2, 2, '#2a5ab0'); elips(g, -5 + i * 4 + 1, 3, .9, 1.6, ALTIN); } }
      cizgiC(g, golgeR(Rr, .8), 6, [-8, -1, -10, -8, -13, -12]); cizgiC(g, Rr, 4.4, [-8, -1, -10, -8, -13, -12]);
      gElips(g, -14, -14, 5, 4, Rr); gElips(g, -18, -12.5, 3.4, 2.6, K); elips(g, -20, -13, .8, .6, '#1a1428');
      for (const sx of [-1, 1]) cokgen(g, [-14 + sx * 3, -17, -14 + sx * 4, -20, -14 + sx * 1, -18], Rr);
      if (f === 3) { R(g, -18, -11, 7, 1, ALTIN); elips(g, -11, -10, 1.6, 2.4, '#b8302a'); }
      cizgiC(g, D, 1.2, [14, -1, 17, 3, 16, 8]);
    },
    tavus: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f >= 2) { const n = f === 2 ? 7 : 13, r = f === 2 ? 15 : 22; for (let i = 0; i < n; i++) { const a = P * 1.08 + i / (n - 1) * P * .84; g.save(); g.translate(0, 4); g.rotate(a + P / 2); gElips(g, 0, -r * .5, 3.2, r * .55, i % 2 ? Rr : karisim(Rr, V, .3)); elips(g, 0, -r + 2, 3, 3.4, V); elips(g, 0, -r + 2, 1.8, 2, '#2a4ab0'); elips(g, 0, -r + 2.4, .8, .9, '#1a1428'); g.restore(); } }
      R(g, -3, 10, 1.4, 5, '#c8902a'); R(g, 2, 10, 1.4, 5, '#c8902a');
      if (f === 1) { gElips(g, 0, 3, 8.5, 8.5, Rr); if (!arka) gElips(g, 0, 6, 5, 3.4, K); cokgen(g, [-1, -5, 0, -9, 1, -5], D); cokgen(g, [-7, 3, -10, 2, -7, 1], '#f0a020'); return; }
      gElips(g, 0, 4, 7, 8, Rr); if (!arka) gElips(g, 0, 7, 4, 4, K);
      cizgiC(g, Rr, 4, [0, -1, -1, -5, -1, -8]); gElips(g, -1, -9, 4.6, 4.2, Rr); cokgen(g, [-5, -9, -9, -8, -5, -7], '#f0a020');
      for (let i = -1; i <= 1; i++) { cizgi(g, D, .8, [-1, -12, -1 + i * 2.5, -17]); elips(g, -1 + i * 2.5, -17.5, 1.2, 1.2, f === 3 ? ALTIN : V); }
    },
    lamba: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, y0 = f === 3 ? 12 : 6, k = f === 3 ? .75 : 1;
      g.save(); g.translate(0, y0); g.scale(k, k);
      cokgen(g, [-10, -1, -22, -5, -23, -3, -12, 3], golgeR(Rr, .8)); cokgen(g, [-10, -1, -21, -4, -12, 1.5], Rr);
      yay(g, golgeR(Rr, .7), 2.4, 12, 0, 4.5, -P / 2, P / 2);
      gElips(g, 0, 1, 12, 5.5, Rr); elips(g, 0, 6, 6, 1.6, golgeR(Rr, .7)); R(g, -4, 6, 8, 3, Rr); R(g, -6, 8.5, 12, 2, golgeR(Rr, .8));
      gElips(g, 0, -4, 6, 2.6, karisim(Rr, ALTIN, .3)); elips(g, 0, -7, 1.6, 1.6, ALTIN); R(g, -10, 1, 20, 1.2, ALTIN);
      g.restore();
      if (f >= 2) { const sy = f === 3 ? -2 : -6; g.save(); g.globalAlpha = .85; for (let i = 0; i < 6; i++) elips(g, -16 * k - i * .5 + i * 2.8, y0 - 4 - i * 3 + (f === 3 ? 0 : 0), 3 + i * .5, 2.6 + i * .3, acik(V, .4 - i * .03)); g.restore(); if (f === 2) { elips(g, -4, sy - 10, 2.4, 2.4, acik(V, .4)); } }
      if (f === 3) {
        gElips(g, 0, -10, 9, 8.5, karisim(V, Rr, .3)); kol(g, -8, -12, .9, 9, 2.6, karisim(V, Rr, .3)); kol(g, 8, -12, -.9, 9, 2.6, karisim(V, Rr, .3));
        R(g, -6, -18, 12, 2, ALTIN); gElips(g, 0, -20, 8, 4, '#f4f0e8'); gElips(g, 0, -23, 6.5, 4.5, '#e8e0d0'); elips(g, 0, -21, 2, 2, '#c83a5a'); cokgen(g, [0, -27, -2, -23, 2, -23], ALTIN);
        cizgi(g, ALTIN, 1, [-9, -8, -12, -4]); cizgi(g, ALTIN, 1, [9, -8, 12, -4]);
      }
    },
    lale: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, Y = '#3f9a3a', Y2 = '#2a7a30';
      cizgiC(g, Y2, 3, [0, 16, 1, 8, 0, f === 1 ? -2 : -4]); cizgiC(g, Y, 2, [0, 16, 1, 8, 0, f === 1 ? -2 : -4]);
      for (const sx of [-1, 1]) { cokgen(g, [0, 12, sx * (8 + f * 2), 2 - f * 2, sx * 3, 9], Y2); cokgen(g, [0, 12, sx * (6 + f * 2), 3 - f * 2, sx * 2.5, 9], Y); }
      if (f === 1) { gElips(g, 0, -6, 6, 8, Rr); cokgen(g, [-6, -8, 0, -16, 6, -8], golgeR(Rr, .85)); cokgen(g, [-4, -8, 0, -14, 4, -8], Rr); return; }
      const r = f === 2 ? 8 : 11, cy = f === 2 ? -8 : -10;
      gElips(g, 0, cy + 2, r, r * .95, Rr);
      for (const sx of [-1, 1]) { cokgen(g, [sx * r * .4, cy + 4, sx * (r + 3), cy - r * .9, sx * (r - 1), cy - r * 1.6, sx * r * .2, cy - 2], golgeR(Rr, .85)); cokgen(g, [sx * r * .4, cy + 3, sx * (r + 1), cy - r * .9, sx * (r - 2), cy - r * 1.4, sx * r * .2, cy - 2], Rr); }
      cokgen(g, [-r * .5, cy, 0, cy - r * 1.9, r * .5, cy], acik(Rr, .15)); cokgen(g, [-1.5, cy - 2, 0, cy - r * 1.6, 1.5, cy - 2], isikR(Rr, .5));
      if (!arka) gElips(g, 0, cy + 5, r * .5, r * .3, K);
      if (f === 3) { for (const sx of [-1, 1]) { kol(g, sx * 6, 4, sx * -.6, 8, 2.2, Y); } for (const [a, b] of [[-14, -18], [14, -20], [0, -32]]) yildizC(g, a, b, 2.4, V); }
    },
    kumsaati: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, h = [9, 12, 14][f - 1], w = [7, 9, 10][f - 1];
      if (f === 3) for (const sx of [-1, 1]) { cokgen(g, [sx * 8, -4, sx * 26, -14, sx * 24, -6, sx * 28, -2, sx * 22, 2, sx * 24, 6, sx * 10, 4], acik(V, .25)); for (let i = 0; i < 3; i++) cizgi(g, koyu(V, .7), .7, [sx * 10, -2 + i * 2, sx * (22 + i), -10 + i * 6]); }
      cokgen(g, [-w, -h, w, -h, 1.4, 0, w, h, -w, h, -1.4, 0], acik(K, .5));
      cokgen(g, [-w * .6, -h * .35, w * .6, -h * .35, 1, -.5, -1, -.5], '#e8c878'); cokgen(g, [-w + 1, h - .5, w - 1, h - .5, 0, h * .35], '#e8c878'); R(g, -.4, -1, .8, h * .65, '#f0d890');
      cokgen(g, [-w + 1, -h + 1, -w * .4, -h + 1, -w * .6, -h * .5], '#ffffff');
      for (const yy of [-h - 3, h]) kutuCiz(g, -w - 3, yy, w * 2 + 6, 3.4, 1.2, Rr);
      if (f >= 2) for (const sx of [-1, 1]) { R(g, sx * (w + 1.5) - 1, -h, 2, h * 2, golgeR(Rr, .85)); elips(g, sx * (w + 1.5), 0, 1.8, 1.8, ALTIN); }
      if (f === 3) { g.strokeStyle = V; g.lineWidth = 1.2; g.beginPath(); g.arc(0, -h - 9, 5, 0, P * 2); g.stroke(); cizgi(g, V, 1, [0, -h - 9, 0, -h - 13, 0, -h - 9, 3, -h - 8]); }
      ayakcik(g, -w, h + 5, D); ayakcik(g, w, h + 5, D);
    },
    semaver: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { // ince belli çay bardağı
        elips(g, 0, 14, 11, 2.6, golgeR(Rr, .8)); elips(g, 0, 13, 10, 2, Rr); R(g, -9, 12.5, 18, .8, ALTIN);
        cokgen(g, [-7, -10, 7, -10, 4, 0, 6.5, 11, -6.5, 11, -4, 0], acik('#ffffff', .1)); cokgen(g, [-6.4, -4, 6.4, -4, 3.8, 0, 6, 10.5, -6, 10.5, -3.8, 0], '#b8401a'); cokgen(g, [-6.4, -4, 6.4, -4, 5.6, -2.5, -5.6, -2.5], '#e86a2a');
        R(g, -5, -9, 1.2, 18, '#ffffffaa'); for (let i = 0; i < 3; i++) cizgiC(g, '#ffffff', .8, [-3 + i * 3, -12, -5 + i * 3, -16, -3 + i * 3, -20]); return;
      }
      if (f === 2) { // çaydanlık
        cokgen(g, [-9, 0, -18, -8, -19, -6, -11, 4], golgeR(Rr, .8)); yay(g, golgeR(Rr, .7), 2.4, 10, 0, 6, -P / 2, P / 2);
        gElips(g, 0, 3, 11, 10, Rr); R(g, -11, 3, 22, 1.4, ALTIN); gElips(g, 0, -7, 7, 3, golgeR(Rr, .9)); elips(g, 0, -10, 2, 2, ALTIN);
        ayakcik(g, -6, 13, D); ayakcik(g, 6, 13, D); for (let i = 0; i < 3; i++) elips(g, -20 - i * 2, -10 - i * 3, 1.6 + i * .5, 1.4 + i * .4, '#ffffffcc'); return;
      }
      for (const sx of [-1, 1]) { bacak(g, sx * 7, 13, 18, 3, D); yay(g, golgeR(Rr, .7), 2.2, sx * 12, -4, 3.5, sx > 0 ? -P / 2 : P / 2, sx > 0 ? P / 2 : P * 1.5); }
      kutuCiz(g, -9, 10, 18, 4, 1.5, golgeR(Rr, .8));
      gElips(g, 0, 0, 12, 12, Rr); R(g, -12, -3, 24, 1.4, ALTIN); R(g, -12, 6, 24, 1.4, ALTIN);
      kutuCiz(g, -7, -16, 14, 6, 2, golgeR(Rr, .9)); R(g, -3, -23, 6, 7, golgeR(Rr, .75)); R(g, -4, -24, 8, 1.6, ALTIN);
      R(g, 9, 4, 6, 2, ALTIN); R(g, 13, 5, 2, 3, ALTIN);
      for (let i = 0; i < 4; i++) elips(g, -2 + i * 2.4, -27 - i * 3.4, 2 + i * .5, 1.8 + i * .4, '#ffffffcc');
      if (!arka) gElips(g, 0, 3, 7, 5, K);
    },
    top: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { gElips(g, 0, 3, 10, 10, Rr); elips(g, -4, -2, 2.4, 1.6, isikR(Rr, .6)); cizgiC(g, '#8a6a3a', 1.6, [4, -6, 7, -12, 11, -12]); yildizC(g, 12, -13, 3, V); elips(g, 12, -13, 1.2, 1.2, '#ffffff'); ayakcik(g, -5, 13, D); ayakcik(g, 5, 13, D); return; }
      const L = f === 2 ? 20 : 28, r = f === 2 ? 5.5 : 7.5;
      g.save(); g.translate(0, f === 2 ? 2 : 0); g.rotate(-.35);
      kutuCiz(g, -L / 2, -r, L, r * 2, r, golgeR(Rr, .8)); kutuCiz(g, -L / 2, -r, L - 1, r * 2 - 1.5, r, Rr); R(g, -L / 2 + 3, -r + 1.5, L - 8, 1.4, isikR(Rr, .45));
      for (const x of (f === 2 ? [-L / 2 + 2, L / 2 - 4] : [-L / 2 + 2, -2, L / 2 - 5])) R(g, x, -r - .6, 2, r * 2 + 1.2, ALTIN);
      elips(g, -L / 2 - 1, 0, 2.6, r, golgeR(Rr, .6)); elips(g, -L / 2 - 1.5, 0, 1.4, r * .6, '#1a1428');
      if (f === 3) for (let i = 0; i < 3; i++) yildizC(g, -2 + i * 7, 0, 1.6, ALTIN);
      g.restore();
      const wr = f === 2 ? 6 : 8; for (const wx of (f === 2 ? [2] : [-6, 8])) { elips(g, wx, 10, wr, wr, '#5a3a1a'); elips(g, wx, 10, wr - 1.6, wr - 1.6, '#8a5a2a'); for (let i = 0; i < 4; i++) { const a = i * P / 4; cizgi(g, '#5a3a1a', 1, [wx + Math.cos(a) * wr, 10 + Math.sin(a) * wr, wx - Math.cos(a) * wr, 10 - Math.sin(a) * wr]); } elips(g, wx, 10, 1.6, 1.6, ALTIN); }
      if (f === 3) for (let i = 0; i < 5; i++) elips(g, -20 - i * 2, -6 - i * 2, 2 + i * .6, 2 + i * .6, i < 2 ? V : '#d8d0d8');
    },
    kovan: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [3, 4, 5][f - 1];
      ayakcik(g, -6, 15, D); ayakcik(g, 6, 15, D);
      for (let i = 0; i < n; i++) { const w = 13 - i * (8 / n) + (f - 1), y = 11 - i * 5.5; gElips(g, 0, y, w, 3.6, i % 2 ? Rr : karisim(Rr, D, .15)); R(g, -w * .7, y + 1.5, w * 1.4, .8, golgeR(Rr, .7)); }
      gElips(g, 0, 11 - n * 5.5 + 1, 4, 3, Rr);
      elips(g, 0, 9, 3, 3.4, '#2a1a0a'); elips(g, 0, 9.5, 2, 2.4, '#5a3a1a');
      if (f >= 2) for (const [a, b] of (f === 2 ? [[-14, -6], [14, -2]] : [[-16, -10], [16, -6], [-18, 6], [18, 8]])) { elips(g, a, b, 2.4, 1.8, '#f6c234'); R(g, a - .6, b - 1.8, 1.2, 3.6, '#2a2230'); elips(g, a, b - 2.6, 2, 1.2, '#ffffffcc'); }
      if (f === 3) { for (const [a, b] of [[-10, 2], [9, -4], [11, 8]]) { elips(g, a, b, 1.8, 2.6, '#f8a820'); elips(g, a, b + 2.4, 1.2, 1.6, '#f8a820'); } cokgen(g, [-6, -16, -6, -21, -3, -18, 0, -23, 3, -18, 6, -21, 6, -16], ALTIN); }
    },
    vazo: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [8, 10, 12][f - 1], h = [9, 12, 15][f - 1];
      const sek = [-w * .5, -h, w * .5, -h, w * .4, -h + 3, w, -h * .2, w * .9, h * .6, w * .5, h, -w * .5, h, -w * .9, h * .6, -w, -h * .2, -w * .4, -h + 3];
      if (f >= 2) for (const sx of [-1, 1]) yay(g, golgeR(Rr, .75), 2.4, sx * w * .85, -h * .45, 4, sx > 0 ? -P * .6 : P * .4, sx > 0 ? P * .4 : P * 1.4);
      cokgen(g, sek.map((v, i) => v + (i % 2 ? 1 : 1)), golgeR(Rr, .75)); cokgen(g, sek, Rr);
      R(g, -w * .5, -h, w, 1.6, K); R(g, -w * .8, h * .55, w * 1.6, 1.4, K);
      // çini lale deseni
      R(g, -.5, -h * .3, 1, h * .7, '#2a8a5a'); gElips(g, 0, -h * .35, 2.6, 3, '#d83a3a'); for (const sx of [-1, 1]) { cokgen(g, [0, h * .15, sx * 4, -h * .05, sx * 1, h * .25], '#2a8a5a'); elips(g, sx * w * .55, 0, 1.6, 1.6, K); }
      cokgen(g, [-w * .7, -h * .2, -w * .4, -h * .7, -w * .3, -h * .2], isikR(Rr, .5));
      if (f === 3) { for (let i = 0; i < 5; i++) { const a = -P / 2 + (i - 2) * .35; cokgen(g, [Math.cos(a) * 3, -h - 1, Math.cos(a) * 12, -h - 12 + Math.abs(i - 2) * 3, Math.cos(a) * 5 + 2, -h - 1], acik(V, .2)); } kol(g, -w - 1, -2, .7, 8, 2.2, acik(V, .2)); kol(g, w + 1, -2, -.7, 8, 2.2, acik(V, .2)); }
      if (f < 3) { ayakcik(g, -4, h + 1, D); ayakcik(g, 4, h + 1, D); }
    },
    bukalemun: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = f === 1 ? 1.4 : f === 2 ? 2 : 2.6;
      yay(g, golgeR(Rr, .8), 3.6, 10, 6, 4 * n * .6, -P * .2, P * 1.4); yay(g, Rr, 2.4, 10, 6, 4 * n * .6, -P * .2, P * 1.4);
      for (const x of [-5, 4]) bacak(g, x, 6, 14, 2.6, golgeR(Rr, .85));
      gElips(g, 0, 2, 11, 7, Rr); if (!arka) gElips(g, -1, 6, 8, 2.4, K);
      if (f === 3) { g.save(); g.globalCompositeOperation = 'source-atop'; ['#ff5a5a', '#ffd84a', '#5ae87a', '#5aa8ff'].forEach((c, i) => R(g, -11 + i * 6, -6, 4, 16, c + '88')); g.restore(); }
      gElips(g, -9, -1, 6.5, 5.5, Rr);
      if (f >= 2) cokgen(g, [-14, -2, -10, -11 - (f - 2) * 4, -3, -3], f === 3 ? V : D);
      gElips(g, -9, -2, 3.6, 3.6, acik(Rr, .2)); elips(g, -10, -2, 1.6, 1.6, '#1a1428'); R(g, -11, -3.4, .9, .9, '#ffffff');
      cizgi(g, '#ff6a8a', 1.2, [-14, 1, -18, 2]);
    },
    hilal: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [10, 12, 14][f - 1];
      if (f === 3) { gElips(g, 0, 0, r, r, Rr); for (const [a, b, rr] of [[-4, -5, 2.4], [5, 4, 3], [-6, 6, 1.6], [6, -6, 1.4]]) elips(g, a, b, rr, rr, golgeR(Rr, .85)); }
      else { g.save(); gElips(g, 0, 0, r, r, Rr); g.globalCompositeOperation = 'destination-out'; elips(g, f === 1 ? 6 : 8, -2, r * .85, r * .9, '#000'); g.restore(); }
      if (f >= 2) { // gece külahı
        cokgen(g, [-r * .7, -r * .55, r * .1, -r * .9, -r * .1, -r * 1.8, r * .6, -r * 1.6], f === 3 ? '#2a3a8a' : '#3a4aa8'); elips(g, r * .62, -r * 1.6, 1.8, 1.8, V); }
      if (f === 3) { for (const [a, b, rr] of [[-r - 6, -6, 2.6], [r + 6, -10, 2], [r + 4, 8, 3], [-r - 4, 10, 1.8]]) yildizC(g, a, b, rr, V); cokgen(g, [-6, r + 1, 6, r + 1, 0, r + 6], acik(V, .3)); }
    },
    kalkan: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { gElips(g, 0, 2, 11, 11, Rr); elips(g, 0, 2, 8, 8, golgeR(Rr, .85)); elips(g, 0, 2, 6.5, 6.5, Rr); gElips(g, 0, 2, 3, 3, ALTIN); for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2; elips(g, Math.cos(a) * 9, 2 + Math.sin(a) * 9, .9, .9, ALTIN); } ayakcik(g, -5, 14, D); ayakcik(g, 5, 14, D); return; }
      for (const sx of [-1, 1]) bacak(g, sx * 5, 8, 17, 3.4, D);
      if (f === 3) { // yatağan ve mızrak kolları
        g.save(); g.translate(14, -2); g.rotate(-.5); R(g, -1, -2, 2, 6, '#5a3a1a'); R(g, -3, -3, 6, 1.4, ALTIN); cokgen(g, [-1.2, -3, 1.2, -3, 2.5, -14, 0, -22, -1, -14], '#e8ecf4'); g.restore();
        g.save(); g.translate(-14, 0); g.rotate(.2); R(g, -.6, -20, 1.2, 30, '#7a5a3a'); cokgen(g, [-2, -20, 0, -26, 2, -20], '#e8ecf4'); g.restore();
        cokgen(g, [-3, -17, 0, -27, 3, -17], V); cokgen(g, [-1.4, -18, 0, -24, 1.4, -18], acik(V, .5));
      }
      const w = f === 2 ? 11 : 13, h = f === 2 ? 13 : 16;
      cokgen(g, [-w, -h * .6, 0, -h * .8, w, -h * .6, w * .9, h * .2, 0, h, -w * .9, h * .2], golgeR(Rr, .75));
      cokgen(g, [-w + 1.5, -h * .6 + .5, 0, -h * .8 + 1.5, w - 1.5, -h * .6 + .5, w * .9 - 1.5, h * .2, 0, h - 2, -w * .9 + 1.5, h * .2], Rr);
      g.strokeStyle = ALTIN; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w + 2, -h * .55); g.lineTo(0, -h * .75 + 2); g.lineTo(w - 2, -h * .55); g.lineTo(w * .9 - 2, h * .2); g.lineTo(0, h - 3); g.lineTo(-w * .9 + 2, h * .2); g.closePath(); g.stroke();
      if (!arka) { gElips(g, 0, 4, 4, 4, ALTIN); yildizC(g, 0, 4, 2.6, V); }
    },
    degirmen: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, kanat = [9, 13, 17][f - 1];
      if (f === 1) { R(g, -.8, 0, 1.6, 16, '#8a6a3a'); }
      else { cokgen(g, [-8, 16, -5, -4, 5, -4, 8, 16], golgeR(Rr, .85)); cokgen(g, [-7, 16, -4.5, -3, 4.5, -3, 7, 16], Rr); kutuCiz(g, -2, 8, 4, 8, 1.5, '#5a3a1a'); R(g, -1.5, 1, 3, 3, '#3a2a4a'); cokgen(g, [-7, -3, 0, -10, 7, -3], K); }
      const cy = f === 1 ? -2 : -7;
      for (let i = 0; i < 4; i++) { const a = i / 4 * P * 2 + .5; g.save(); g.translate(0, cy); g.rotate(a); if (f === 1) { cokgen(g, [0, 0, kanat, -2, kanat, 4], i % 2 ? V : acik(V, .4)); } else { R(g, -.7, 0, 1.4, kanat, '#7a5a3a'); for (let j = 0; j < 3; j++) R(g, .7, 3 + j * (kanat - 4) / 3, f === 3 ? 5 : 4, (kanat - 4) / 3 - .6, j % 2 ? '#f4efe4' : acik(V, .5)); } g.restore(); }
      gElips(g, 0, cy, 3, 3, f === 3 ? V : ALTIN);
      if (f === 3) { for (const sx of [-1, 1]) kol(g, sx * 6, 4, sx * -.5, 8, 2.4, Rr); }
    },
    // ---------------- SU ----------------
    kalamar: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [4, 6, 8][f - 1], uz = [8, 12, 18][f - 1];
      for (let i = 0; i < n; i++) { const x0 = -7 + i * 14 / (n - 1), d = i % 2 ? 1 : -1; cizgiC(g, golgeR(Rr, .75), 2.6, [x0, 6, x0 + d * 3, 6 + uz * .5, x0 - d * 2, 6 + uz]); cizgiC(g, Rr, 1.6, [x0, 6, x0 + d * 3, 6 + uz * .5, x0 - d * 2, 6 + uz]); }
      if (f >= 2) for (const sx of [-1, 1]) { cizgiC(g, Rr, 1.4, [sx * 4, 6, sx * 12, 12, sx * 10, 6 + uz + 4]); gElips(g, sx * 10, 6 + uz + 4, 2.4, 3, Rr); }
      const H = [10, 14, 18][f - 1];
      for (const sx of [-1, 1]) cokgen(g, [0, -H - 4, sx * 11, -H + 2, sx * 4, -H + 6], golgeR(Rr, .8));
      cokgen(g, [-8, 6, -7, -H * .4, 0, -H - 4, 7, -H * .4, 8, 6], Rr); gElips(g, 0, 0, 8.5, 7, Rr);
      if (!arka) for (let i = 0; i < f + 2; i++) elips(g, -4 + i * 2.4, -H * .3 + (i % 2) * 3, .9, .9, f === 3 ? V : golgeR(Rr, .7));
    },
    kopekbaligi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, L = [11, 15, 18][f - 1];
      cokgen(g, [L - 3, 0, L + 9, -10, L + 6, 0, L + 9, 9], golgeR(Rr, .8)); cokgen(g, [L - 3, 0, L + 7, -8, L + 4, 0, L + 7, 7], Rr);
      cokgen(g, [-2, -5, 3, -9 - f * 3.5, 8, -5], golgeR(Rr, .85)); cokgen(g, [-1, -5, 3, -7 - f * 3.5, 6, -5], Rr);
      gElips(g, 0, 0, L, 6.5, Rr); if (!arka) cokgen(g, [-L, 1, -L * .5, 5.5, L * .7, 4, L * .2, 1], K);
      cokgen(g, [-2, 4, 4, 11, 6, 4], golgeR(Rr, .8));
      for (let i = 0; i < 3; i++) R(g, -L * .35 + i * 2, -2, .7, 4, golgeR(Rr, .7));
      if (f === 3) { R(g, -L - 4, -4, 6, 8, Rr); gElips(g, -L - 4, -5, 3, 2.4, Rr); gElips(g, -L - 4, 5, 3, 2.4, Rr); elips(g, -L - 4, -5, 1.2, 1.2, V); elips(g, -L - 4, 5, 1.2, 1.2, V); }
      for (let i = 0; i < 4; i++) cokgen(g, [-L + 1 + i * 2, 2.5, -L + 2 + i * 2, 4.5, -L + 3 + i * 2, 2.5], '#fff8e8');
    },
    gemi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { cokgen(g, [-12, 4, 12, 4, 6, 12, -6, 12], '#f4f0e8'); cokgen(g, [-12, 4, 0, -8, 12, 4], '#e8e4dc'); cokgen(g, [0, -8, 12, 4, 2, 4], '#d8d4cc'); cizgi(g, '#c8c4bc', .6, [0, -8, 0, 4]); return; }
      const L = f === 2 ? 14 : 18;
      R(g, -.8, -20 - (f - 2) * 6, 1.6, 22 + (f - 2) * 6, '#5a3a1a'); if (f === 3) R(g, -9.8, -12, 1.4, 14, '#5a3a1a');
      const yel = (x, y, w, h) => { cokgen(g, [x, y, x + w, y + 2, x + w - 1, y + h, x + 1, y + h - 2], f === 3 ? acik(V, .5) : '#f4f0e8'); if (f === 3) for (let i = 0; i < 3; i++) R(g, x + 2 + i * 3, y + 2, 1, h - 4, karisim(V, '#ffffff', .2) + '66'); };
      yel(1, -18 - (f - 2) * 6, 10, 10); yel(1, -6 - (f - 2) * 2, 12, 8); if (f === 3) yel(-9, -11, 8, 9);
      cokgen(g, [-L, -1, L, -1, L + 3, -5, L - 3, 9, -L + 3, 9, -L - 4, -4], golgeR(Rr, .8)); cokgen(g, [-L, 0, L, 0, L + 2, -3, L - 3, 7, -L + 3, 7, -L - 3, -3], Rr);
      R(g, -L + 1, 2, L * 2 - 2, 1, ALTIN); for (let i = 0; i < (f === 2 ? 3 : 5); i++) { elips(g, -L * .6 + i * (L * 1.2 / (f === 2 ? 2 : 4)), 4.5, 1.2, 1.2, '#1a1428'); }
      if (f === 3) { for (let i = 0; i < 4; i++) elips(g, -L + 4 + i * 9, 10 + (i % 2), 3, 1.4, acik(V, .4)); cokgen(g, [0, -28, 6, -27, 0, -25], V); }
      cokgen(g, [-L - 2, 9, L + 2, 9, L - 2, 12, -L + 2, 12], '#5aa8e8');
    },
    istakoz: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [3, 4, 5][f - 1];
      for (let i = 0; i < n; i++) gElips(g, 6 + i * 4, 3 + i * .5, 4.2 - i * .3, 3.6 - i * .2, i % 2 ? Rr : karisim(Rr, D, .2));
      cokgen(g, [6 + n * 4, 2, 10 + n * 4, -3, 11 + n * 4, 4, 10 + n * 4, 9], golgeR(Rr, .8));
      for (let i = 0; i < 3; i++) cizgi(g, golgeR(Rr, .6), 1.1, [-4 + i * 4, 5, -6 + i * 4, 12, -8 + i * 4, 15]);
      gElips(g, -3, 2, 8, 6, Rr); gElips(g, -10, 0, 4.5, 4, Rr);
      cizgiC(g, golgeR(Rr, .6), .9, [-12, -3, -18, -10, -22, -6]); cizgiC(g, golgeR(Rr, .6), .9, [-11, -4, -14, -14, -19, -16]);
      const kk = [4, 6, 8.5][f - 1];
      for (const [y, a] of [[-6, -.5], [7, .4]]) { cizgi(g, Rr, 2.2, [-8, y * .4, -14, y]); g.save(); g.translate(-15 - kk * .5, y); g.rotate(a); gElips(g, 0, 0, kk, kk * .6, f === 3 ? karisim(Rr, V, .3) : Rr); cokgen(g, [-kk, -.5, -kk * .2, -kk * .2, -kk * .2, .6], '#1a1428'); g.restore(); }
    },
    buzdagi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      cokgen(g, [-16, 10, 16, 10, 14, 14, -14, 14], acik('#5aa8e8', .3));
      if (f === 1) { gKutu(g, -8, -4, 16, 15, Rr); cokgen(g, [-6, -2, -2, -2, -6, 4], '#ffffff'); return; }
      const h = f === 2 ? 16 : 22, w = f === 2 ? 13 : 16;
      cokgen(g, [-w, 11, -w + 2, -h * .3, -w * .4, -h, w * .1, -h * .5, w * .5, -h * .9, w, -h * .2, w, 11], golgeR(Rr, .82));
      cokgen(g, [-w + 1, 10, -w + 3, -h * .3, -w * .4, -h + 1.5, w * .1, -h * .5 + 1, w * .5, -h * .9 + 1.5, w - 1.5, -h * .2, w - 1.5, 10], Rr);
      cokgen(g, [-w * .4, -h + 1.5, -w * .2, -h * .6, -w + 3, -h * .3], '#ffffff'); cokgen(g, [w * .5, -h * .9 + 1.5, w * .7, -h * .4, w * .2, -h * .55], '#ffffff');
      if (!arka) gElips(g, 0, 4, w * .6, 4, K);
      if (f === 3) { for (const sx of [-1, 1]) { kol(g, sx * (w - 1), -2, sx * -.6, 10, 3.2, Rr); } for (const [a, b] of [[-w * .4, -h - 4], [w * .5, -h - 3]]) cokgen(g, [a - 2, b + 3, a, b - 4, a + 2, b + 3], V); }
    },
    amonit: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 11, 13][f - 1];
      if (f >= 2) { const n = f === 2 ? 4 : 7; for (let i = 0; i < n; i++) { const x0 = -r * .7 - 2 + i * 1.6; cizgiC(g, golgeR(K, .8), 2, [x0, 4, x0 - 4, 9, x0 - 2 + (i % 2) * 2, 14]); cizgiC(g, K, 1.2, [x0, 4, x0 - 4, 9, x0 - 2 + (i % 2) * 2, 14]); } }
      gElips(g, 2, 0, r, r, Rr);
      g.strokeStyle = golgeR(Rr, .65); g.lineWidth = 1.4; g.beginPath(); for (let t = 0; t < 4 * P; t += .15) { const rr = r * (1 - t / (4.6 * P)); g.lineTo(2 + Math.cos(t) * rr * .85, Math.sin(t) * rr * .85); } g.stroke();
      for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2; cizgi(g, golgeR(Rr, .75), .8, [2 + Math.cos(a) * r * .55, Math.sin(a) * r * .55, 2 + Math.cos(a) * r * .95, Math.sin(a) * r * .95]); }
      gElips(g, -r * .6, 3, 6, 5.5, K);
      if (f === 3) { for (let i = 0; i < 5; i++) { const a = -P * .9 + i * .35; cokgen(g, [2 + Math.cos(a) * r, Math.sin(a) * r, 2 + Math.cos(a + .08) * (r + 5), Math.sin(a + .08) * (r + 5), 2 + Math.cos(a + .16) * r, Math.sin(a + .16) * r], V); } }
    },
    // ---------------- DOĞA ----------------
    kunduz: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      g.save(); g.translate(9, 8); g.rotate(-.3); kutuCiz(g, 0, -3, 12, 7, 3, golgeR(Rr, .55)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) R(g, 2 + i * 3.4, -2 + j * 3, 2.4, 1.8, golgeR(Rr, .45)); g.restore();
      ayakcik(g, -6, 14, D); ayakcik(g, 4, 14, D);
      gElips(g, 0, 3, 10, 10, Rr); if (!arka) gElips(g, -2, 6, 6, 5, K);
      gElips(g, -5, -8, 7.5, 6.5, Rr); for (const sx of [-1, 1]) gElips(g, -5 + sx * 6, -13, 2.4, 2.2, Rr);
      gElips(g, -10, -5, 3.6, 2.8, K); elips(g, -12.5, -6, 1, .8, '#1a1428'); R(g, -11, -3, 2.6, 3.4, '#fff8e8'); R(g, -9.7, -3, .4, 3.4, '#c8c0b0');
      if (f >= 2) { g.save(); g.translate(8, -2); g.rotate(.4); kutuCiz(g, -2, -10, 4.4, 18, 1.8, '#8a5a32'); elips(g, 0, -10, 2.2, 1, '#c89a6a'); g.restore(); }
      if (f === 3) { gElips(g, -5, -13, 8, 3.4, '#f0c020'); R(g, -12, -12, 14, 1.4, '#c89a10'); elips(g, -5, -15, 2, 1.4, V); }
    },
    yusufcuk: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) cizgi(g, golgeR(Rr, .6), 1.1, [-2 + i * 4, 4, -2 + i * 4 + sx * 3, 9, -2 + i * 4 + sx * 4, 13]); gElips(g, 4, 2, 9, 6, Rr); gElips(g, -7, 0, 5.5, 5, Rr); for (let i = 0; i < 3; i++) R(g, 2 + i * 3.4, -3, .8, 9, golgeR(Rr, .75)); return; }
      const kw = f === 2 ? 15 : 22, kh = f === 2 ? 4 : 5.5;
      for (const [y, a] of [[-4, -.25], [0, .2]]) for (const sx of [-1, 1]) { g.save(); g.translate(sx * 2, y); g.rotate(sx * a); g.globalAlpha = .9; elips(g, sx * kw * .5, 0, kw * .5, kh, acik(V, .55)); g.globalAlpha = 1; g.strokeStyle = acik(V, .1); g.lineWidth = .6; g.beginPath(); g.ellipse(sx * kw * .5, 0, kw * .5, kh, 0, 0, P * 2); g.stroke(); if (f === 3) elips(g, sx * kw * .8, 0, 1.4, 1.4, V); g.restore(); }
      for (let i = 0; i < (f === 2 ? 6 : 8); i++) gElips(g, 0, 4 + i * 2.6, 2 - i * .1, 1.8, i % 2 ? Rr : karisim(Rr, V, .25));
      gElips(g, 0, -1, 3.6, 4.4, Rr); gElips(g, 0, -7, 4.6, 3.8, Rr);
      for (const sx of [-1, 1]) gElips(g, sx * 3, -8, 2.6, 2.6, f === 3 ? V : acik(Rr, .3));
    },
    mantis: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      for (const sx of [-1, 1]) { cizgi(g, golgeR(Rr, .7), 1.4, [2, 4, 2 + sx * 6, 10, 2 + sx * 7, 16]); }
      g.save(); g.translate(6, 4); g.rotate(-.6); gElips(g, 0, 0, 4.4, 10, Rr); for (let i = 0; i < 3; i++) R(g, -4, -4 + i * 3.4, 8, .7, golgeR(Rr, .75)); g.restore();
      if (f >= 2) for (const sx of [-1, 1]) { g.save(); g.translate(4, -3); g.rotate(-.9 + sx * .2); g.globalAlpha = .85; elips(g, 0, 8, 3.4, 9 + f * 2, acik(V, .5)); g.restore(); }
      gElips(g, -1, -4, 2.6, 7, Rr);
      const tirpan = f === 1 ? 5 : f === 2 ? 8 : 11;
      for (const sx of [-1, 1]) { g.save(); g.translate(-2 + sx * 1.5, -6); g.rotate(-.4 + sx * .2); cizgi(g, Rr, 2, [0, 0, -4, 4]); cizgi(g, f === 3 ? '#e8ecf4' : golgeR(Rr, .8), 1.8, [-4, 4, -4 - tirpan * .3, 4 - tirpan, -2, 4 - tirpan * 1.1]); if (f === 3) cokgen(g, [-4, 4, -4 - tirpan * .3, 4 - tirpan, -6 - tirpan * .3, 3 - tirpan * .6], '#ffffff'); g.restore(); }
      cokgen(g, [-8, -15, 0, -17, 4, -13, -2, -9, -6, -10], Rr); for (const sx of [-1, 1]) gElips(g, -2 + sx * 5, -14, 2.4, 2.6, acik(Rr, .2));
      cizgi(g, golgeR(Rr, .6), .8, [-3, -17, -6, -25]); cizgi(g, golgeR(Rr, .6), .8, [0, -17, 4, -25]);
    },
    kuyrukluyildiz: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [7, 9, 11][f - 1], uz = [10, 22, 32][f - 1];
      for (let i = 0; i < 5; i++) { const sp = (i - 2) * (2 + f); cokgen(g, [r * .3, -r * .8 + i * r * .4, r + uz, sp - 4, r + uz * .8, sp + 4], i % 2 ? acik(V, .35) : acik(Rr, .25)); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2, rr = r + (i % 2 ? 1.5 : 3); cokgen(g, [Math.cos(a - .3) * r, Math.sin(a - .3) * r, Math.cos(a) * rr, Math.sin(a) * rr, Math.cos(a + .3) * r, Math.sin(a + .3) * r], golgeR(Rr, .8)); }
      gElips(g, 0, 0, r, r, Rr); for (const [a, b, rr] of [[3, -3, 1.6], [-4, 4, 1.2], [4, 4, 1]]) elips(g, a, b, rr, rr, golgeR(Rr, .75));
      if (f === 3) { g.strokeStyle = V; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, r + 7, 3.5, -.4, 0, P * 2); g.stroke(); for (const [a, b] of [[-r - 6, -8], [-r - 2, 12]]) yildizC(g, a, b, 2.2, V); }
    },
    gezegen: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [8, 10, 12][f - 1];
      const halka = (on, rx, ry, c, a = -.3) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, rx, ry, a, on ? 0 : P, on ? P : 2 * P); g.stroke(); };
      if (f >= 2) halka(false, r + 8, 4, V); if (f === 3) halka(false, r + 13, 6, acik(V, .4), -.1);
      gElips(g, 0, 0, r, r, Rr); g.save(); g.beginPath(); g.arc(0, 0, r, 0, P * 2); g.clip(); for (let i = -2; i <= 2; i++) R(g, -r, i * r * .4 - 1, r * 2, r * .18, i % 2 ? K + 'aa' : golgeR(Rr, .85) + 'aa'); g.restore();
      if (f >= 2) halka(true, r + 8, 4, V); if (f === 3) halka(true, r + 13, 6, acik(V, .4), -.1);
      if (f === 1) { for (const [a, b, rr] of [[-3, -3, 1.6], [3, 3, 2]]) elips(g, a, b, rr, rr, golgeR(Rr, .75)); }
      if (f === 3) for (const [a, b, rr] of [[-r - 10, -10, 3], [r + 9, 10, 2.4]]) gElips(g, a, b, rr, rr, acik(V, .2));
    },
    kitap: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { kutuCiz(g, -10, -6, 20, 14, 2, '#f0e4c8'); for (let i = 0; i < 4; i++) R(g, -7, -3 + i * 3, 14, .7, '#a89878'); for (const sx of [-1, 1]) gElips(g, sx * 10, 1, 3, 8, '#c8a878'); return; }
      const w = f === 2 ? 12 : 15, h = f === 2 ? 10 : 13;
      if (f === 3) for (let i = 0; i < 5; i++) { const a = -P / 2 + (i - 2) * .5; g.save(); g.translate(Math.cos(a) * 22, Math.sin(a) * 16 - 4); g.rotate(a + P / 2); R(g, -3, -4, 6, 8, '#f8f0dc'); R(g, -2, -2, 4, .6, '#a89878'); R(g, -2, 0, 4, .6, '#a89878'); g.restore(); }
      for (const sx of [-1, 1]) { cokgen(g, [0, -h * .6, sx * w, -h * .8, sx * w, h * .5, 0, h * .7], golgeR(Rr, .8)); cokgen(g, [0, -h * .5, sx * (w - 2), -h * .7, sx * (w - 2), h * .4, 0, h * .55], '#f8f0dc'); for (let i = 0; i < 4; i++) R(g, sx > 0 ? 2 : -w + 3, -h * .4 + i * 3, w - 5, .7, '#a89878'); }
      R(g, -1, -h * .6, 2, h * 1.3, golgeR(Rr, .7)); if (f === 3) { yildizC(g, -w * .5, -h * .5, 2.4, V); yildizC(g, w * .5, -h * .5, 2.4, V); }
      if (f >= 2) R(g, 2, h * .5, 2, 8, V);
    },
    can: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [8, 11, 14][f - 1], h = [10, 13, 16][f - 1];
      if (f >= 2) { R(g, -1, -h - 6, 2, 5, '#7a5a3a'); if (f === 3) { R(g, -18, -h - 7, 36, 2.4, '#7a5a3a'); for (const sx of [-1, 1]) R(g, sx * 17 - 1, -h - 7, 2.4, h * 2 + 8, '#7a5a3a'); } }
      cokgen(g, [-w * .45, -h, w * .45, -h, w * .7, 0, w, h * .7, w + 2, h, -w - 2, h, -w, h * .7, -w * .7, 0], golgeR(Rr, .75));
      cokgen(g, [-w * .45 + 1, -h + 1, w * .45 - 1, -h + 1, w * .65, 0, w - 1, h * .7, w + .5, h - 1.5, -w - .5, h - 1.5, -w + 1, h * .7, -w * .65, 0], Rr);
      R(g, -w * .7, h * .55, w * 1.4, 1.4, K); cokgen(g, [-w * .35, -h + 2, -w * .15, -h + 2, -w * .5, h * .5, -w * .75, h * .5], isikR(Rr, .45));
      elips(g, 0, -h - 1, 2.6, 2, golgeR(Rr, .7));
      gElips(g, 0, h + 2.5, 3, 3, f === 3 ? V : golgeR(Rr, .7));
      if (f === 3) for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) yay(g, acik(V, .2), 1.2, sx * (w + 4), 2, 3 + i * 3, sx > 0 ? -.6 : P - .6, sx > 0 ? .6 : P + .6);
    },
    davul: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [9, 12, 15][f - 1], h = [8, 10, 12][f - 1];
      for (const sx of [-1, 1]) bacak(g, sx * w * .5, h * .5, h + 6, 3, D);
      R(g, -w, -h * .4, w * 2, h * 1.2, golgeR(Rr, .8)); R(g, -w + 1, -h * .4, w * 2 - 2, h * 1.1, Rr);
      for (let i = 0; i < 6; i++) { const x = -w + 2 + i * (w * 2 - 4) / 5; cizgi(g, ALTIN, .9, [x, -h * .35, x + (i % 2 ? -3 : 3), h * .6]); }
      elips(g, 0, h * .75, w, 2.4, golgeR(Rr, .7)); gElips(g, 0, -h * .4, w, 3.6, '#f4ecd8'); elips(g, 0, -h * .4, w - 2, 2.4, '#fff8e8');
      if (f >= 2) for (const sx of [-1, 1]) { kol(g, sx * (w + 1), -h * .2, sx * -.9, 7, 2.4, D); g.save(); g.translate(sx * (w + 5), -h * .3 - 4); g.rotate(sx * -.6); R(g, -.8, -8, 1.6, 10, '#c89a6a'); elips(g, 0, -8, 1.8, 1.8, '#f4ecd8'); g.restore(); }
      if (f === 3) { for (let i = 0; i < 3; i++) yay(g, acik(V, .3), 1.3, 0, -h * .4, w + 4 + i * 4, P * 1.15, P * 1.85); cokgen(g, [-4, -h * .4 - 3, 0, -h - 6, 4, -h * .4 - 3], V); }
    },
    nar: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 11, 13][f - 1];
      ayakcik(g, -5, r + 3, D); ayakcik(g, 5, r + 3, D);
      gElips(g, 0, 2, r, r * .95, Rr);
      for (const a of [-3, 0, 3]) cokgen(g, [a - 2, -r + 2, a, -r - 4 - Math.abs(a) * -.3, a + 2, -r + 2], golgeR(Rr, .75));
      if (f >= 2) { g.save(); g.beginPath(); g.moveTo(-r * .2, -r * .5); g.lineTo(r * .9, -r * .2); g.lineTo(r * .7, r * .6); g.lineTo(-r * .1, r * .5); g.closePath(); g.fillStyle = '#f8e0d0'; g.fill(); g.clip(); for (let i = 0; i < 14; i++) { const x = -r * .1 + (i % 4) * r * .25 + (i % 2), y = -r * .3 + Math.floor(i / 4) * r * .28; gElips(g, x, y, 1.6, 1.8, '#d8203a'); } g.restore(); }
      if (f === 3) { cokgen(g, [-6, -r - 3, -6, -r - 9, -3, -r - 6, 0, -r - 11, 3, -r - 6, 6, -r - 9, 6, -r - 3], ALTIN); for (let i = 0; i < 6; i++) { const a = i / 6 * P * 2; gElips(g, Math.cos(a) * (r + 8), 2 + Math.sin(a) * (r + 5), 1.8, 2, '#e8304a'); } }
    },
    kabak: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 12, 14][f - 1];
      if (f === 3) for (const sx of [-1, 1]) { cizgiC(g, '#2a7a30', 2.4, [sx * r * .8, -2, sx * (r + 8), -6, sx * (r + 10), 4]); cokgen(g, [sx * (r + 9), 2, sx * (r + 14), 0, sx * (r + 12), 6], '#3f9a3a'); }
      for (const [x, rx] of [[-r * .55, r * .55], [r * .55, r * .55], [0, r * .6]]) gElips(g, x, 3, rx, r * .85, x ? golgeR(Rr, .92) : Rr);
      R(g, -1.2, -r * .8 - 4, 2.4, 5, '#5a7a2a'); cokgen(g, [0, -r * .8 - 2, 6, -r * .8 - 6, 4, -r * .8], '#3f9a3a');
      if (f >= 2 && !arka) { g.save(); g.globalAlpha = .95; for (const sx of [-1, 1]) cokgen(g, [sx * 2, -2, sx * 7, -4, sx * 5, 1], '#2a1408'); cokgen(g, [-6, 5, -3, 7, 0, 5, 3, 7, 6, 5, 4, 10, -4, 10], '#2a1408'); g.restore(); for (const sx of [-1, 1]) cokgen(g, [sx * 3, -2, sx * 6, -3.4, sx * 4.8, -.4], V); }
    },
    kumkurdu: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, n = [3, 4, 6][f - 1], r = [6, 7.5, 9][f - 1];
      cokgen(g, [-18, 14, 18, 14, 14, 10, 6, 11, -4, 9, -14, 11], '#c8a868'); for (const [a, b] of [[-12, 12], [10, 12]]) elips(g, a, b, 1.4, 1, '#a88848');
      for (let i = n - 1; i >= 0; i--) { const y = 10 - i * r * 1.2, x = Math.sin(i * .9) * 3; gElips(g, x, y, r - i * .2, r * .75, i % 2 ? Rr : karisim(Rr, D, .2)); if (f === 3 && i > 0) for (const sx of [-1, 1]) cokgen(g, [x + sx * r * .8, y - 1, x + sx * (r + 4), y - 3, x + sx * r * .8, y + 2], V); }
      const ty = 10 - (n - 1) * r * 1.2, tx = Math.sin((n - 1) * .9) * 3;
      gElips(g, tx, ty - r * .5, r * 1.05, r * .7, Rr);
      if (f >= 2) { elips(g, tx, ty - r * .6, r * .65, r * .4, '#5a1a2a'); for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2; cokgen(g, [tx + Math.cos(a) * r * .6, ty - r * .6 + Math.sin(a) * r * .36, tx + Math.cos(a) * r * .3, ty - r * .6 + Math.sin(a) * r * .18, tx + Math.cos(a + .3) * r * .6, ty - r * .6 + Math.sin(a + .3) * r * .36], '#fff8e8'); } }
    },
    // ---------------- EŞYA RUHLARI ----------------
    sargi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      if (f === 1) { gElips(g, 0, 3, 10, 10, Rr); for (let i = 0; i < 5; i++) cizgi(g, golgeR(Rr, .75), 1, [-9, -3 + i * 3.6, 9, -5 + i * 3.6 + (i % 2)]); ayakcik(g, -5, 13, D); ayakcik(g, 5, 13, D); return; }
      for (const sx of [-1, 1]) bacak(g, sx * 4, 6, 16, 4, Rr);
      gElips(g, 0, 2, 8, 9, Rr); gElips(g, 0, -10, 7, 6.5, Rr);
      for (const sx of [-1, 1]) kol(g, sx * 9, -4, sx * -1.3, 9, 2.6, Rr);
      for (let i = 0; i < 7; i++) cizgi(g, golgeR(Rr, .75), .9, [-8, -14 + i * 3.6, 8, -15 + i * 3.6 + (i % 2) * 2]);
      cizgiC(g, Rr, 1.6, [6, 6, 12, 10, 10, 16]);
      if (f === 3) { R(g, -8, -16, 16, 3, ALTIN); for (const sx of [-1, 1]) cokgen(g, [sx * 6, -15, sx * 10, -6, sx * 7, -6], '#2a4a9a'); R(g, -7, -1, 14, 2.4, ALTIN); elips(g, 0, 0, 1.6, 1.6, V); for (let i = 0; i < 6; i++) elips(g, -12 + i * 5, -20 - (i % 2) * 3, 1.2, 1.2, V); }
    },
    kazan: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [9, 12, 14][f - 1];
      if (f >= 2) for (const sx of [-1, 1]) bacak(g, sx * w * .6, 6, 16, 2.6, D);
      gElips(g, 0, 4, w, w * .8, Rr); elips(g, 0, -w * .6 + 4, w, 3, golgeR(Rr, .7)); elips(g, 0, -w * .6 + 4, w - 1.5, 2, karisim(V, '#2a1a3a', .2));
      for (let i = 0; i < f + 2; i++) { const x = -w * .5 + i * w / (f + 1); gElips(g, x, -w * .6 + 2 - (i % 2) * 2, 1.6 + (i % 2), 1.6 + (i % 2), acik(V, .3)); }
      for (const sx of [-1, 1]) yay(g, golgeR(Rr, .7), 1.6, sx * (w + 1), 1, 2.6, sx > 0 ? -P / 2 : P / 2, sx > 0 ? P / 2 : P * 1.5);
      if (f === 3) { g.save(); g.globalAlpha = .85; for (let i = 0; i < 5; i++) elips(g, Math.sin(i) * 3, -w - 4 - i * 4, 4 + i * .6, 3, acik(V, .35)); g.restore(); cokgen(g, [-8, -w - 18, 8, -w - 18, 2, -w - 30, 5, -w - 26], '#3a2a5a'); R(g, -9, -w - 19, 18, 2, '#5a4a7a'); }
    },
    kale: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      const kule = (x, w, h, y0 = 14) => { R(g, x - w / 2, y0 - h, w, h, golgeR(Rr, .85)); R(g, x - w / 2, y0 - h, w - 1.4, h, Rr); for (let i = 0; i < 3; i++) R(g, x - w / 2 + i * w / 3, y0 - h - 3, w / 3 - 1.2, 3, Rr); for (let j = 0; j < h / 4 - 1; j++) R(g, x - w / 2, y0 - h + 3 + j * 4, w - 1.4, .6, golgeR(Rr, .7)); };
      if (f === 1) { gKutu(g, -9, -6, 18, 18, Rr); for (let j = 0; j < 4; j++) R(g, -9, -3 + j * 4, 17, .6, golgeR(Rr, .7)); for (let i = 0; i < 4; i++) R(g, -9 + i * 5, -9, 3, 3, Rr); return; }
      if (f === 2) { kule(0, 14, 26); kutuCiz(g, -3, 7, 6, 7, 3, '#3a2a2a'); return; }
      kule(-11, 9, 24); kule(11, 9, 24); kule(0, 14, 32); kutuCiz(g, -3, 7, 6, 7, 3, '#3a2a2a'); R(g, -.5, -26, 1, 8, '#5a3a2a'); cokgen(g, [.5, -26, 8, -24, .5, -22], V);
      for (const x of [-11, 11]) cokgen(g, [x - 5, -13, x, -20, x + 5, -13], koyu(V, .8));
    },
    cark: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      const disli = (x, y, r, n, c) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * P * 2, rr = i % 2 ? r : r + 3; p.push(x + Math.cos(a - .12) * rr, y + Math.sin(a - .12) * rr, x + Math.cos(a + .12) * rr, y + Math.sin(a + .12) * rr); } cokgen(g, p, golgeR(c, .75)); gElips(g, x, y, r, r, c); elips(g, x, y, r * .35, r * .35, golgeR(c, .6)); };
      if (f >= 2) disli(10, -8, 6, 7, karisim(Rr, ALTIN, .4));
      if (f === 3) { disli(-11, -10, 5, 6, karisim(Rr, V, .2)); for (const sx of [-1, 1]) bacak(g, sx * 5, 8, 17, 3.4, D); zikzak(g, V, 10, -8, -11, -10, 4, 2); }
      disli(0, f === 3 ? 0 : 3, [9, 10, 11][f - 1], [8, 9, 10][f - 1], Rr);
      if (f < 3) { ayakcik(g, -5, 15, D); ayakcik(g, 5, 15, D); }
    },
    volkan: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [10, 14, 17][f - 1], h = [9, 14, 18][f - 1];
      cokgen(g, [-w, 14, -w * .3, -h, w * .3, -h, w, 14], golgeR(Rr, .85)); cokgen(g, [-w + 1.5, 14, -w * .3 + 1, -h + 1, w * .3 - 1.5, -h + 1, w - 3, 14], Rr);
      cokgen(g, [-w * .3 + 1, -h + 1, -w * .1, -h * .5, w * .05, -h + 1], isikR(Rr, .3));
      elips(g, 0, -h, w * .3, 1.8, '#ff6a1a'); elips(g, 0, -h - .4, w * .2, 1, '#ffe27a');
      if (f >= 2) for (const [x0, uz] of [[-w * .15, h * .6], [w * .12, h * .45]]) { cizgi(g, '#ff6a1a', 2.2, [x0, -h + 1, x0 - 1, -h + uz]); cizgi(g, '#ffd04a', 1, [x0, -h + 1, x0 - 1, -h + uz]); }
      if (f === 3) { for (const sx of [-1, 1]) kol(g, sx * (w * .7), -2, sx * -.8, 10, 3.6, Rr); for (let i = 0; i < 7; i++) { const a = -P / 2 + (i - 3) * .3; elips(g, Math.cos(a) * (8 + i % 3 * 4), -h - 6 + Math.sin(a) * 8, 2.2, 2.2, i % 2 ? '#ff8a2a' : '#ffd04a'); } for (const [a, b, r] of [[-3, -h - 18, 3], [3, -h - 22, 3.6], [0, -h - 28, 3]]) elips(g, a, b, r, r, '#7a7080'); }
      else for (const [a, b, r] of [[-1, -h - 4, 2.2], [2, -h - 8, 2.8]]) elips(g, a, b, r, r, '#8a8090');
    },
    gokkusagi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 13, 16][f - 1], renk = ['#ff5a5a', '#ffa83a', '#fff05a', '#5ae87a', '#5aa8ff', '#a87aff'];
      renk.forEach((c, i) => yay(g, c, 2.2, 0, 8, r - i * 1.8, P, 2 * P));
      for (const sx of [-1, 1]) for (const [a, b, rr] of [[0, 0, 4.5], [3, -2, 3.6], [-3, -1, 3.4]]) gElips(g, sx * (r - 4) + a * sx, 9 + b, rr, rr * .8, '#ffffff');
      gElips(g, 0, 2, 7, 6, Rr);
      if (f === 3) { gElips(g, 0, -r - 6, 5, 5, '#ffe04a'); for (let i = 0; i < 8; i++) { const a = i / 8 * P * 2; cizgi(g, '#ffe04a', 1.2, [Math.cos(a) * 6, -r - 6 + Math.sin(a) * 6, Math.cos(a) * 9, -r - 6 + Math.sin(a) * 9]); } }
    },
    yatagan: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, L = [14, 20, 24][f - 1];
      if (f === 3) for (let i = 0; i < 4; i++) { const a = i / 4 * P * 2 + .4; g.save(); g.translate(Math.cos(a) * 18, Math.sin(a) * 14); g.rotate(a); cokgen(g, [-1, -5, 1, -5, 1.5, 4, 0, 7, -1.5, 4], acik(V, .4)); g.restore(); }
      g.save(); g.rotate(.15);
      R(g, -1.6, 6, 3.2, 8, '#5a3a1a'); for (let i = 0; i < 3; i++) R(g, -1.6, 7 + i * 2.4, 3.2, .7, ALTIN); gElips(g, 0, 15, 2.6, 2, '#e8e0d0');
      kutuCiz(g, -6, 4, 12, 2.6, 1.2, ALTIN);
      const yol = [-2.2, 4, 2.2, 4, 3.4, -L * .5, 1.5, -L, -1, -L - 2, -2, -L * .55, -2.8, -L * .3];
      cokgen(g, yol, golgeR(Rr, .75)); cokgen(g, yol.map((v, i) => i % 2 ? v : v * .7), Rr); R(g, -.4, -L * .8, .8, L * .75, '#ffffff');
      if (f >= 2) { R(g, -1, -L * .2, 2, 2, V); }
      g.restore();
      if (f >= 2) { kol(g, -6, 6, .6, 7, 2.2, D); kol(g, 6, 6, -.6, 7, 2.2, D); }
    },
    saz: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [8, 10, 12][f - 1], sap = [12, 18, 22][f - 1];
      R(g, -1.8, -r - sap + 4, 3.6, sap, golgeR(Rr, .65)); R(g, -1.4, -r - sap + 4, 2.6, sap, karisim(Rr, '#5a3a1a', .5));
      for (let i = 0; i < 6; i++) R(g, -1.8, -r - sap + 6 + i * (sap - 4) / 6, 3.6, .6, '#e8e0d0');
      kutuCiz(g, -3, -r - sap - 2, 6, 7, 2, golgeR(Rr, .7)); for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) R(g, sx * 3 + (sx < 0 ? -2 : 0), -r - sap + i * 3, 2, 1.2, ALTIN);
      cokgen(g, [0, -r - 2, r, 0, r * .8, r, 0, r + 3, -r * .8, r, -r, 0], golgeR(Rr, .8)); cokgen(g, [0, -r - 1, r - 1.5, 0, r * .8 - 1, r - 1, 0, r + 1.5, -r * .8 + 1, r - 1, -r + 1.5, 0], Rr);
      for (let i = 0; i < 3; i++) cizgi(g, '#f8f0e0', .5, [-1 + i, -r - sap + 3, -1 + i, r]);
      elips(g, 0, 2, 2.6, 2.6, golgeR(Rr, .5)); R(g, -4, r - 3, 8, 1.4, ALTIN);
      if (f >= 2) { kol(g, -r, 0, .7, 7, 2.2, D); kol(g, r, 0, -.7, 7, 2.2, D); }
      if (f === 3) for (const [a, b] of [[-14, -10], [14, -14], [-16, 8], [16, 4]]) { elips(g, a, b, 1.8, 1.4, V); R(g, a + 1.2, b - 5, .8, 5, V); }
      if (f < 3) { ayakcik(g, -4, r + 4, D); ayakcik(g, 4, r + 4, D); }
    },
    uzum: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2;
      const tane = f === 1 ? [[0, 2, 9]] : f === 2 ? [[-5, -4, 5], [5, -4, 5], [0, -6, 5], [-3, 3, 5], [3, 3, 5], [0, 9, 4.6]] : [[-8, -6, 5.5], [8, -6, 5.5], [0, -8, 5.5], [-4, 1, 5.5], [4, 1, 5.5], [-10, 2, 4.4], [10, 2, 4.4], [0, 8, 5], [-5, 13, 4], [5, 13, 4]];
      if (f === 3) for (const sx of [-1, 1]) { cizgiC(g, '#5a7a2a', 1.6, [sx * 10, -8, sx * 18, -12, sx * 20, -4]); cokgen(g, [sx * 18, -14, sx * 26, -12, sx * 22, -6], '#3f9a3a'); }
      R(g, -1, -14 - (f - 1) * 1, 2, 6, '#6a4a2a'); cokgen(g, [0, -12 - f, 8, -16 - f, 6, -10 - f], '#4aa04a');
      for (const [a, b, r] of tane) { gElips(g, a, b, r, r, Rr); elips(g, a - r * .35, b - r * .35, r * .2, r * .2, '#ffffff'); }
      if (f === 3) for (const [a, b] of [[-12, -16], [12, -18]]) yildizC(g, a, b, 2, V);
    },
    usturlap: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 11, 13][f - 1];
      if (f >= 2) for (const sx of [-1, 1]) bacak(g, sx * 4, r - 2, r + 6, 2.6, D);
      gElips(g, 0, 0, r, r, Rr); elips(g, 0, 0, r - 2, r - 2, golgeR(Rr, .8)); elips(g, 0, 0, r - 3, r - 3, K);
      for (let i = 0; i < 12; i++) { const a = i / 12 * P * 2; cizgi(g, golgeR(Rr, .5), .8, [Math.cos(a) * (r - 3), Math.sin(a) * (r - 3), Math.cos(a) * (r - 5), Math.sin(a) * (r - 5)]); }
      cokgen(g, [0, -r + 3, 1.6, 0, 0, r - 3, -1.6, 0], '#c83a3a'); cokgen(g, [0, -r + 3, 1.6, 0, -1.6, 0], '#f4ecd8');
      elips(g, 0, -r - 2.4, 2.6, 2.6, ALTIN); elips(g, 0, -r - 2.4, 1.2, 1.2, golgeR(Rr, .6));
      if (f === 3) { g.strokeStyle = ALTIN; g.lineWidth = 1.2; for (const [rx, ry, a] of [[r + 6, 4, .4], [r + 6, 4, -.4]]) { g.beginPath(); g.ellipse(0, 0, rx, ry, a, 0, P * 2); g.stroke(); } for (const [a, b] of [[-r - 8, -6], [r + 7, 8]]) yildizC(g, a, b, 2.4, V); }
    },
    ayna: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [7, 9, 11][f - 1], h = [9, 12, 15][f - 1];
      if (f === 1) { R(g, -1.6, h - 2, 3.2, 9, golgeR(Rr, .8)); }
      else for (const sx of [-1, 1]) bacak(g, sx * 5, h - 2, h + 6, 3, D);
      gElips(g, 0, 0, w + 3, h + 3, Rr); for (let i = 0; i < 10; i++) { const a = i / 10 * P * 2; elips(g, Math.cos(a) * (w + 2.4), Math.sin(a) * (h + 2.4), 1.2, 1.2, ALTIN); }
      elips(g, 0, 0, w, h, karisim(V, '#e8f4ff', .55)); cokgen(g, [-w * .6, -h * .4, -w * .2, -h * .8, w * .1, -h * .6, -w * .4, -h * .1], '#ffffff');
      if (f === 3) { cokgen(g, [-6, -h - 3, -6, -h - 9, -3, -h - 6, 0, -h - 11, 3, -h - 6, 6, -h - 9, 6, -h - 3], ALTIN); for (const sx of [-1, 1]) kol(g, sx * (w + 3), -2, sx * -.8, 9, 2.4, acik(V, .3)); }
    },
    hali: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, w = [10, 15, 19][f - 1], h = [8, 7, 8][f - 1], dal = f === 1 ? 0 : 2.5;
      const yol = []; for (let i = 0; i <= 8; i++) { const x = -w + i * w / 4; yol.push(x, -h + Math.sin(i * .9) * dal); } for (let i = 8; i >= 0; i--) { const x = -w + i * w / 4; yol.push(x, h + Math.sin(i * .9) * dal); }
      cokgen(g, yol.map((v, i) => v + (i % 2 ? 1.5 : 0)), golgeR(Rr, .7)); cokgen(g, yol, Rr);
      g.save(); g.beginPath(); g.moveTo(yol[0], yol[1]); for (let i = 2; i < yol.length; i += 2) g.lineTo(yol[i], yol[i + 1]); g.closePath(); g.clip();
      R(g, -w + 2, -h + 2 - dal, w * 2 - 4, 1.2, K); R(g, -w + 2, h - 3 + dal, w * 2 - 4, 1.2, K);
      cokgen(g, [0, -h * .6, w * .3, 0, 0, h * .6, -w * .3, 0], K); cokgen(g, [0, -h * .3, w * .15, 0, 0, h * .3, -w * .15, 0], V);
      for (const sx of [-1, 1]) cokgen(g, [sx * w * .65, -2, sx * w * .75, 0, sx * w * .65, 2, sx * w * .55, 0], V);
      g.restore();
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) R(g, sx * w + (sx > 0 ? 0 : -3), -h + 2 + i * (h * 2 - 4) / 3 + Math.sin((sx > 0 ? 8 : 0) * .9) * dal, 3, .9, ALTIN);
      if (f === 3) for (const [a, b] of [[-w - 6, -10], [w + 5, -12], [0, -h - 9]]) yildizC(g, a, b, 2, V);
    },
    karkuresi: (g, s, { Rr, K, D, V, arka }) => {
      const f = s.form || 2, r = [9, 11, 13][f - 1];
      kutuCiz(g, -r * .8, r - 2, r * 1.6, 6, 2, golgeR(Rr, .8)); R(g, -r * .8, r - 2, r * 1.6, 1.4, ALTIN);
      g.save(); g.globalAlpha = .55; elips(g, 0, -1, r, r, '#d8f0ff'); g.restore();
      g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.arc(0, -1, r, 0, P * 2); g.stroke();
      elips(g, 0, r * .5, r * .8, r * .3, '#ffffff');
      if (f >= 2) { R(g, -3, r * .1, 6, 4, '#c83a3a'); cokgen(g, [-4, r * .1, 0, -r * .3, 4, r * .1], '#5a3a2a'); R(g, -.8, r * .25, 1.6, 2, '#ffd04a'); }
      if (f === 3) { cokgen(g, [-6, -r - 2, -6, -r - 8, -3, -r - 5, 0, -r - 10, 3, -r - 5, 6, -r - 8, 6, -r - 2], ALTIN); for (const sx of [-1, 1]) kol(g, sx * r, 0, sx * -.7, 8, 2.4, Rr); }
      for (const [a, b] of [[-r * .5, -r * .4], [r * .3, -r * .6], [r * .5, 0], [-r * .2, 0], [0, -r * .7]].slice(0, 2 + f)) R(g, a, b, 1.2, 1.2, '#ffffff');
      cokgen(g, [-r * .6, -r * .5, -r * .3, -r * .8, -r * .2, -r * .6], '#ffffffcc');
    }
  };
})();
// Yüz yerleri (form'a göre stage tanımlarındaki yz ile ezilebilir)
Object.assign(SIRT, { zurafa: [3, -4], deve: [2, -6], kalkan: [0, -2], lale: [0, -4], timsah: [0, -4] });
UCAN.push('yildirimruh', 'balon', 'hilal', 'kuyrukluyildiz', 'gezegen', 'kitap', 'gokkusagi', 'hali', 'yatagan', 'kalamar', 'kopekbaligi', 'yusufcuk');

// ---------- Arketipler: [aşama1, aşama2, aşama3] (yz: yüz konumu) ----------
const EK_ARK = (() => {
  const A = (g, yz1, yz2, yz3, ek = {}) => () => [
    Object.assign({ g, form: 1, yz: yz1, goz: 'parlak', boy: .9 }, ek[0] || {}),
    Object.assign({ g, form: 2, yz: yz2 }, ek[1] || {}),
    Object.assign({ g, form: 3, yz: yz3, goz: 'yarik', boy: 1.12 }, ek[2] || {})];
  return {
    tesla: A('tesla', [0, -2, .8], [0, -13, .62], [0, -23, .6], { 2: { goz: 'parlayan' } }),
    miknatis: A('miknatis', [0, -6, .6], [0, -9, .66], [0, -12, .72], { 2: { goz: 'kizgin' } }),
    yildirimruh: A('yildirimruh', [0, 0, .75], [2, -10, .62], [2, -14, .78], { 2: { goz: 'parlayan' } }),
    kirkayak: A('kirkayak', [-6, -7, .7], [-7, -9, .72], [-8, -11, .8]),
    dikenkirpi: A('dikenkirpi', [-7, 2, .75], [-7, 2, .78], [-7, 2, .82], { 2: { goz: 'kizgin' } }),
    karinca: A('karinca', [-9, -3, .62], [-9, -3, .64], [-9, -3, .66]),
    zurafa: A('zurafa', [-12, -12, .5], [-12, -20, .5], [-12, -28, .5], { 2: { goz: 'parlayan' } }),
    balon: A('balon', [0, -2, .85], [0, -2, .95], [0, -2, 1.05], { 2: { goz: 'parlayan' } }),
    timsah: A('timsah', [-14, -5, .5], [-18, -5, .56], [-21, -5, .6], { 2: { goz: 'yarik', agiz: 'dis' } }),
    deve: A('deve', [-14, -15, .45], [-14, -15, .45], [-14, -15, .45], { 2: { goz: 'kizgin' } }),
    tavus: A('tavus', [0, 2, .8], [-1, -9, .5], [-1, -9, .52], { 2: { goz: 'parlayan' } }),
    lamba: A('lamba', [0, 7, .75], [0, 7, .75], [0, -10, .72], { 2: { goz: 'parlayan', agiz: 'sirit' } }),
    lale: A('lale', [0, -5, .6], [0, -6, .6], [0, -8, .7], { 2: { goz: 'parlayan' } }),
    kumsaati: A('kumsaati', [0, -6, .5], [0, -8, .6], [0, -9, .66], { 2: { goz: 'parlayan' } }),
    semaver: A('semaver', [0, 3, .65], [0, 3, .9], [0, 0, .9], { 2: { goz: 'kizgin' } }),
    top: A('top', [0, 4, .85], [-6, 0, .55], [-8, -1, .62], { 2: { goz: 'kizgin' } }),
    kovan: A('kovan', [0, 4, .7], [0, 2, .75], [0, 0, .8]),
    vazo: A('vazo', [0, -3, .55], [0, -4, .65], [0, -5, .75], { 2: { goz: 'parlayan' } }),
    bukalemun: A('bukalemun', [-9, -1, 0], [-9, -1, 0], [-9, -1, 0], { 0: { yuz: 'yok' }, 1: { yuz: 'yok' }, 2: { yuz: 'yok' } }),
    hilal: A('hilal', [-3, 0, .7], [-3, 1, .8], [0, 0, 1], { 2: { goz: 'parlayan' } }),
    kalkan: A('kalkan', [0, 2, .6], [0, -3, .7], [0, -4, .8], { 2: { goz: 'kizgin' } }),
    degirmen: A('degirmen', [0, 8, .5], [0, 6, .55], [0, 6, .6], { 0: { yz: [0, -2, .35] } }),
    kalamar: A('kalamar', [0, 1, .75], [0, 1, .8], [0, 1, .9], { 2: { goz: 'parlayan' } }),
    kopekbaligi: A('kopekbaligi', [-7, -1, .55], [-10, -1, .6], [-12, -1, .62], { 1: { goz: 'kizgin' }, 2: { goz: 'yarik' } }),
    gemi: A('gemi', [0, 7, .6], [-4, 3, .6], [-6, 3, .62], { 0: { goz: 'kucuk' }, 2: { goz: 'parlayan' } }),
    istakoz: A('istakoz', [-10, -1, .55], [-10, -1, .58], [-10, -1, .62], { 2: { goz: 'kizgin' } }),
    buzdagi: A('buzdagi', [0, 3, .7], [0, 0, .8], [0, -2, .9], { 2: { goz: 'parlayan' } }),
    amonit: A('amonit', [-5, 2, .6], [-7, 2, .65], [-8, 2, .7], { 2: { goz: 'parlayan' } }),
    kunduz: A('kunduz', [-6, -9, .7], [-6, -9, .7], [-6, -9, .7], { 2: { goz: 'kizgin' } }),
    yusufcuk: A('yusufcuk', [-7, 0, .6], [0, -8, 0], [0, -8, 0], { 1: { yuz: 'yok' }, 2: { yuz: 'yok' } }),
    mantis: A('mantis', [-2, -14, .55], [-2, -14, .55], [-2, -14, .55], { 0: { yuz: 'yok' }, 1: { yuz: 'yok' }, 2: { yuz: 'yok' } }),
    kuyrukluyildiz: A('kuyrukluyildiz', [0, 0, .7], [0, 0, .8], [0, 0, .95], { 2: { goz: 'parlayan' } }),
    gezegen: A('gezegen', [0, 0, .75], [0, 0, .85], [0, 0, 1], { 2: { goz: 'parlayan' } }),
    kitap: A('kitap', [0, 1, .7], [-6, 1, .5], [-7, 2, .55], { 1: { goz: 'parlak' }, 2: { goz: 'parlayan' } }),
    can: A('can', [0, -2, .6], [0, -3, .7], [0, -4, .8], { 2: { goz: 'yarik' } }),
    davul: A('davul', [0, 1, .7], [0, 2, .8], [0, 3, .9], { 2: { goz: 'kizgin' } }),
    nar: A('nar', [-3, 3, .7], [-4, 3, .75], [-5, 3, .8]),
    kabak: A('kabak', [0, 1, .8], [0, 0, 0], [0, 0, 0], { 1: { yuz: 'yok' }, 2: { yuz: 'yok' } }),
    kumkurdu: A('kumkurdu', [0, -3, .6], [0, -9, .6], [1, -20, .7], { 1: { yuz: 'yok' }, 2: { yuz: 'yok' } }),
    sargi: A('sargi', [0, 3, .7], [0, -10, .6], [0, -10, .62], { 1: { goz: 'parlayan' }, 2: { goz: 'parlayan' } }),
    kazan: A('kazan', [0, 5, .7], [0, 6, .8], [0, 7, .9], { 2: { goz: 'parlayan', agiz: 'sirit' } }),
    kale: A('kale', [0, 2, .7], [0, -3, .6], [0, -6, .7], { 2: { goz: 'kizgin' } }),
    cark: A('cark', [0, 3, .55], [0, 3, .6], [0, 0, .66], { 2: { goz: 'parlayan' } }),
    volkan: A('volkan', [0, 4, .6], [0, 4, .75], [0, 2, .85], { 2: { goz: 'kizgin', agiz: 'dis' } }),
    gokkusagi: A('gokkusagi', [0, 2, .6], [0, 2, .6], [0, 2, .62], { 2: { goz: 'parlayan' } }),
    yatagan: A('yatagan', [0, -4, .45], [0, -6, .5], [0, -8, .55], { 2: { goz: 'parlayan' } }),
    saz: A('saz', [0, 2, .6], [0, 2, .7], [0, 2, .8], { 2: { goz: 'parlayan' } }),
    uzum: A('uzum', [0, 2, .8], [0, -1, .7], [0, -1, .75], { 2: { goz: 'parlayan' } }),
    usturlap: A('usturlap', [0, -2, .5], [0, -3, .55], [0, -4, .6], { 2: { goz: 'parlayan' } }),
    ayna: A('ayna', [0, 1, .55], [0, 1, .65], [0, 1, .75], { 2: { goz: 'parlayan' } }),
    hali: A('hali', [0, 0, .55], [0, 0, .6], [0, 0, .65], { 2: { goz: 'parlayan' } }),
    karkuresi: A('karkuresi', [0, -3, .55], [0, -4, .6], [0, -5, .7], { 2: { goz: 'parlayan' } })
  };
})();

// ---------- 52 YENİ SOY ----------
// [adlar, tip(ler), arketip, renk, karın, parıltı, profil, yaşam alanları, açıklamalar, seçenekler]
const EK_SOY = [
  // ---- ELEKTRİK
  [['Bobincik', 'Teslacan', 'Teslahan'], 'elektrik', 'tesla', '#5a6a8a', '#fff4b0', '#7ae8ff', 'ozel', ['simsek'], ['Eski bir pilin içinden çıkıp kendine ayak uydurmuş.', 'Bakır bobinleri vızıldar; yanına yaklaşanın saçları dikilir.', 'Kulesinin tepesinden fırlattığı şimşekler bulutlara kadar ulaşır.']],
  [['Mıknacık', 'Mıknatıs', 'Manyetar'], ['elektrik', 'elektrik', 'metal'], 'miknatis', '#d8403a', '#e8ecf4', '#5a8aff', 'tank', ['simsek', 'magara'], ['Çivileri, iğneleri, hatta pusulaları kendine çeker.', 'İki kutbu arasında görünmez bir fırtına döner.', 'Çevresindeki demir parçaları onun etrafında yörüngeye girer.']],
  [['Çakımcık', 'Şimşekruh', 'Gökçakan'], 'elektrik', 'yildirimruh', '#ffd84a', '#fff8d8', '#8ae8ff', 'hizli', ['simsek', 'zirve'], ['Fırtınadan kopmuş minicik bir kıvılcım; hiç yerinde durmaz.', 'Bedeni tek bir şimşek çakımından ibarettir.', 'Kanatları şimşekten örülmüş; göğü bir uçtan öbür uca yarar.']],
  [['Voltayak', 'Kırkvolt', 'Şimşekkırkayak'], ['elektrik', 'elektrik', 'zehir'], 'kirkayak', '#3a4a7a', '#f0e8a0', '#ffe040', 'hizli', ['magara', 'simsek'], ['Kablo yığınlarının arasında kıvrılarak saklanır.', 'Her bir halkası ayrı bir pil gibi şarj olur.', 'Yüzlerce ayağıyla koşarken arkasında şimşek izi bırakır.']],
  [['Dikenvolt', 'Çakırkirpi', 'Fırtınakirpi'], 'elektrik', 'dikenkirpi', '#5a5a7a', '#f8e8c0', '#ffe040', 'denge', ['cayir', 'simsek'], ['Korkunca dikenleri çıt çıt kıvılcım saçar.', 'Dikenlerini sürterek gök gürültüsü gibi bir ses çıkarır.', 'Dikenleri birer paratoner; yıldırımları üstüne çekip saklar.']],
  [['Kıvılkarınca', 'Voltkarınca', 'Akımkraliçe'], 'elektrik', 'karinca', '#c8702a', '#ffe8b0', '#ffe040', 'hizli', ['simsek', 'cayir'], ['Yuvasına ışık taşıyan çalışkan bir karınca.', 'Çeneleri arasında kıvılcım sıkıştırarak avlanır.', 'Bütün koloniyi tek bir elektrik ağıyla yöneten kraliçe.']],
  [['Direkçik', 'Paratoner', 'Şimşekboyun'], ['elektrik', 'elektrik', 'ruzgar'], 'zurafa', '#e8c050', '#fff4d0', '#7ae8ff', 'denge', ['yayla', 'simsek'], ['Boynu henüz kısa ama şimşeklere kafa tutar.', 'Uzun boynu fırtınada yıldırımları kendine çeker.', 'Başındaki boynuzlar gökyüzünden şimşek toplar.']],
  [['Uçançık', 'Balonvolt', 'Zeplinhan'], ['ruzgar', 'elektrik', 'elektrik'], 'balon', '#e85a6a', '#ffe8e0', '#ffe040', 'ozel', ['yayla', 'simsek'], ['Bayram yerinden kaçmış bir balon; rüzgârla gezer.', 'Sepetinde şarj ettiği şimşekleri taşır.', 'Gökyüzünde süzülen dev bir hava gemisi; pervaneleri fırtına kopartır.']],
  [['Akımcık', 'Volttimsah', 'Gerilimtimsah'], ['su', 'elektrik', 'elektrik'], 'timsah', '#3a7a6a', '#e8f0c0', '#ffe040', 'guclu', ['bataklik'], ['Bataklıkta yalnızca gözlerini çıkarıp bekler.', 'Sırtındaki pullar suyun altında elektrik dalgaları yayar.', 'Çenesini kapattığında bataklığın her yerinde şimşek çakar.'], { amfibi: 1 }],
  // ---- NORMAL / TAŞ / ATEŞ
  [['Bodurcuk', 'Hörgüçcan', 'Kervanbaşı'], ['normal', 'normal', 'tas'], 'deve', '#d8b078', '#fff0d0', '#ffd040', 'tank', ['yayla', 'volkan'], ['Uzun kirpikleriyle tozdan korunur.', 'Hörgücünde haftalarca yetecek su saklar.', 'Sırtında ipek kilim taşır; eski kervan yollarını ezbere bilir.']],
  [['Yelpaze', 'Tavuscan', 'Şahtavus'], ['ruzgar', 'peri', 'peri'], 'tavus', '#3a9a9a', '#e8f8f0', '#ffd84a', 'ozel', ['orman', 'tapinak'], ['Kuyruğu henüz çıkmamış ama çok havalıdır.', 'Kuyruğunu açınca gözler parlar ve rakibini büyüler.', 'Saray bahçelerinin şahı; kuyruğundaki gözler geleceği görür.']],
  [['Kandilcik', 'Lambacin', 'Cinsultan'], ['karanlik', 'karanlik', 'ruh'], 'lamba', '#c8902a', '#fff0c0', '#8a5af0', 'ozel', ['perili', 'tapinak'], ['Eski bir yağ kandili; geceleri kendi kendine yanar.', 'Ovalandığında içinden mor bir duman yükselir.', 'Kandilden çıkan sarıklı cin; dilekleri tuhaf biçimde yerine getirir.']],
  [['Lalecik', 'Lalezar', 'Laledevri'], ['bitki', 'bitki', 'peri'], 'lale', '#e83a5a', '#ffe0e8', '#ffd84a', 'denge', ['cayir', 'orman'], ['Baharın ilk günü topraktan baş verir.', 'Açtığında etrafa mis gibi bir koku yayar.', 'Bahçeleri bir saray gibi süsler; geçtiği yerde laleler açar.']],
  [['Kumcuk', 'Zamanbaz', 'Asırbekçisi'], ['ruh', 'ruh', 'hayalet'], 'kumsaati', '#8a5a3a', '#f0e0c0', '#8affe0', 'tank', ['tapinak', 'magara'], ['İçindeki kumlar bazen yukarı doğru akar.', 'Bir dakikayı bir saat gibi uzatabilir.', 'Asırlardır zamanı bekler; kanatlarını açınca saniyeler durur.']],
  [['Bardakçık', 'Çaydancan', 'Semaverbey'], ['su', 'ates', 'ates'], 'semaver', '#c8783a', '#ffe8c8', '#ff7a3a', 'denge', ['kasaba', 'liman'], ['İnce belli bir bardak; içi hep tavşan kanı demli.', 'Fokurdayınca ıslık çalar; buharı kaynar sıcaktır.', 'Bütün mahalleyi doyuran pirinç semaver; ocağı hiç sönmez.']],
  [['Güllecik', 'Topçu', 'Şahitop'], ['metal', 'metal', 'ates'], 'top', '#4a4a5a', '#a8a8b8', '#ff8a3a', 'guclu', ['volkan', 'zirve'], ['Fitili yanınca heyecandan zıplar.', 'Tekerlekleri üzerinde gezip gülle fırlatır.', 'Surları bir atışta yıkabilen dev, altın kuşaklı top.']],
  [['Peteğcik', 'Kovancan', 'Balkalesi'], ['bitki', 'bitki', 'zehir'], 'kovan', '#d8a848', '#fff0c0', '#ffe040', 'tank', ['cayir', 'orman'], ['İçinde vızıldayan arılar ona dost olur.', 'Kapısından tatlı bir bal kokusu yayılır.', 'Bal damlayan bir kale; arı ordusu onu korur.']],
  [['Çinicik', 'Vazocan', 'İznikhan'], ['tas', 'tas', 'peri'], 'vazo', '#3a7ad8', '#f4f8ff', '#ffd84a', 'tank', ['tapinak', 'kasaba'], ['Üstüne lale deseni çizilmiş minik bir çömlek.', 'Kulpları kol gibi; düşmekten hiç korkmaz.', 'Ustaların yaptığı en güzel çini; içinden ruh alevleri yükselir.']],
  [['Renkçik', 'Bukalemun', 'Alaca'], ['bitki', 'normal', 'karanlik'], 'bukalemun', '#5ab84a', '#e8f8c0', '#ff5a8a', 'hizli', ['orman', 'bataklik'], ['Yaprakların arasında saklanır; rengi anında değişir.', 'Dilini fırlatıp bir anda böcek yakalar.', 'Gökkuşağı gibi renklenir; ama bir anda görünmez de olur.']],
  [['Ayçacık', 'Yarımay', 'Dolunay'], ['peri', 'karanlik', 'karanlik'], 'hilal', '#f4e8a8', '#ffffff', '#8ad8ff', 'ozel', ['perili', 'zirve'], ['Geceleri pencere kenarında uyuklar.', 'Gece külahını takıp yıldızları sayar.', 'Dolunay gecelerinde gücü doruğa çıkar; etrafında yıldızlar döner.']],
  [['Kalkancık', 'Siperli', 'Sipahikalkan'], ['metal', 'metal', 'metal'], 'kalkan', '#8a3a3a', '#f0e0c8', '#ffd84a', 'tank', ['zirve', 'magara'], ['Yuvarlak bir kalkan; altın çivileri parlar.', 'Ayakları çıktı; dostlarının önüne siper olur.', 'Yatağan ve mızrak kuşanmış yiğit bir kalkan ruhu.']],
  [['Fırıldak', 'Yeldeğirmeni', 'Değirmenhan'], 'ruzgar', 'degirmen', '#d8c8a8', '#fff8e8', '#5aa8ff', 'hizli', ['yayla', 'cayir'], ['Çocukların elinde dönen rengârenk bir fırıldak.', 'Kanatlarını rüzgârla çevirerek un öğütür.', 'Kolları olan dev bir değirmen; kanatları kasırga yaratır.']],
  // ---- SU (yalnızca suda)
  [['Kalamarcık', 'Karamürekkep', 'Derinkraken'], ['su', 'su', 'karanlik'], 'kalamar', '#d86a8a', '#ffe8f0', '#8affff', 'hizli', [], ['Tehlikede mürekkep fışkırtıp kaybolur.', 'Uzun kollarıyla balıkçıların oltasını çalar.', 'Derinlerden gelen dev; kolları gemileri sarabilir.'], { su: 1 }],
  [['Yüzgeççik', 'Köpekbalığı', 'Çekiçbaş'], ['su', 'su', 'karanlik'], 'kopekbaligi', '#6a8aa8', '#f0f4f8', '#ff5a6a', 'guclu', [], ['Sırt yüzgeci sudan çıkınca balıklar kaçışır.', 'Kan kokusunu kilometrelerce öteden alır.', 'Çekiç kafasıyla denizin dibini tarar; hiçbir şey ondan kaçamaz.'], { su: 1 }],
  [['Kâğıtgemi', 'Yelkenci', 'Hayaletkadırga'], ['su', 'su', 'hayalet'], 'gemi', '#8a5a3a', '#e8d8c0', '#8affe0', 'denge', [], ['Bir çocuğun suya bıraktığı kâğıt gemi canlanmış.', 'Minik yelkenleriyle limanlar arasında mektup taşır.', 'Batık bir kadırganın ruhu; sisli gecelerde yeşil yelkenleriyle süzülür.'], { su: 1 }],
  [['Istakozcuk', 'Kıskaçbey', 'Istakozpaşa'], ['su', 'su', 'metal'], 'istakoz', '#d84a3a', '#ffe0d0', '#ffd84a', 'tank', [], ['Taşların altında kıskaçlarını şıkırdatır.', 'Kıskaçları demir kadar serttir.', 'Dev kıskaçlarıyla demiri bile ikiye böler.'], { su: 1 }],
  [['Buzküpü', 'Buzdağı', 'Buzuldev'], ['su', 'buz', 'buz'], 'buzdagi', '#c8e8f8', '#ffffff', '#5ae8ff', 'tank', [], ['Suda yüzen minik bir buz parçası.', 'Görünen kısmı yalnızca küçük bir parçasıdır.', 'Kutup denizlerinin devi; kollarıyla gemileri durdurur.'], { su: 1 }],
  [['Sarmalcık', 'Amonit', 'Kadimsarmal'], ['su', 'tas', 'tas'], 'amonit', '#c8a878', '#f0e0c8', '#8affe0', 'tank', [], ['Milyonlarca yıldır suda yaşayan sarmal kabuklu.', 'Kabuğunun her kıvrımı bir yüzyılı saklar.', 'Kadim denizlerin bekçisi; kabuğu kristal dikenlerle kaplıdır.'], { su: 1 }],
  // ---- DOĞA
  [['Kunduzcuk', 'Barajcı', 'Kunduzusta'], ['normal', 'su', 'su'], 'kunduz', '#8a5a3a', '#e8c8a0', '#ffd040', 'tank', ['orman', 'bataklik'], ['Dişleriyle dalları kemirmeyi sever.', 'Bir gecede derenin önüne baraj kurar.', 'Baretiyle çalışan usta mühendis; nehirleri yönlendirir.'], { amfibi: 1 }],
  [['Yusufçuk', 'Kızkuşu', 'Zümrütkanat'], ['bitki', 'ruzgar', 'ejder'], 'yusufcuk', '#3ac8a0', '#e8fff0', '#5ae8ff', 'hizli', ['bataklik', 'cayir'], ['Suyun altında yaşayan bir larva olarak doğar.', 'Dört kanadıyla havada asılı kalabilir.', 'Zümrüt kanatları ejder pulu gibi parlar.']],
  [['Çekirgecik', 'Peygamberdevesi', 'Oraksavaşçı'], ['bitki', 'bitki', 'metal'], 'mantis', '#7ac84a', '#e8f8c0', '#e8ecf4', 'hizli', ['cayir', 'orman'], ['Ellerini birleştirip saatlerce sessizce bekler.', 'Ön kolları birer orak gibi keskindir.', 'Çelik oraklarıyla kılıç ustası gibi dövüşür.']],
  [['Göktaşçık', 'Kuyrukluyıldız', 'Yıldızkayan'], ['tas', 'peri', 'ejder'], 'kuyrukluyildiz', '#8a7a9a', '#e8e0f0', '#8ae8ff', 'hizli', ['zirve'], ['Gökten düşmüş, hâlâ sıcak minik bir taş.', 'Arkasında ışıktan uzun bir kuyruk bırakır.', 'Yüz yılda bir görünür; geçtiği yere dilekler yağar.']],
  [['Aycık', 'Halkagezen', 'Gökküre'], ['ruh', 'ruh', 'peri'], 'gezegen', '#c8784a', '#f8e0c0', '#a8c8ff', 'ozel', ['zirve', 'tapinak'], ['Kendi etrafında dönerek uyur.', 'Etrafındaki halka bir kalkan gibi döner.', 'İki halkası ve kendi uyduları olan minicik bir gezegen.']],
  [['Kumkurdu', 'Toprakağız', 'Çölejderi'], ['tas', 'tas', 'ejder'], 'kumkurdu', '#c8985a', '#f0d8a8', '#ff8a3a', 'guclu', ['volkan', 'magara'], ['Toprağın altında kıpır kıpır gezer.', 'Halka ağzıyla taşları bile yutar.', 'Kumların altından yükselen dev; geçtiği yerde zemin çöker.']],
  [['Narcık', 'Narçiçek', 'Narsultan'], ['bitki', 'bitki', 'peri'], 'nar', '#d83a4a', '#ffd0d0', '#ffd84a', 'denge', ['orman', 'kasaba'], ['Dalından düşüp yuvarlanarak kaçmış bir nar.', 'Kabuğu çatlayınca yakut gibi taneleri görünür.', 'Bin bir tanesini yörüngesinde döndüren taçlı nar.']],
  [['Kabakçık', 'Oyukkabak', 'Kabakbaba'], ['bitki', 'hayalet', 'hayalet'], 'kabak', '#e8882a', '#ffe0b0', '#ffe040', 'tank', ['perili', 'orman'], ['Bahçede unutulmuş tombul bir kabak.', 'İçi oyulunca gözlerinden ışık sızar.', 'Sarmaşık kollarıyla bağları koruyan kabak ihtiyarı.']],
  // ---- EŞYA RUHLARI
  [['Sargıcık', 'Sargılı', 'Sargısultan'], ['hayalet', 'hayalet', 'tas'], 'sargi', '#e8dcc0', '#f8f0e0', '#5af0c8', 'tank', ['tapinak', 'magara'], ['Sargıları hep çözülür; peşinde iz bırakır.', 'Sargılarını uzatıp rakiplerini sarmalar.', 'Altın başlıklı kadim bir hükümdar; asırlık uykusundan uyanmış.']],
  [['Kazancık', 'Fokurkazan', 'Cadıkazanı'], ['zehir', 'zehir', 'hayalet'], 'kazan', '#4a4a5a', '#8a8a9a', '#8aff5a', 'tank', ['bataklik', 'perili'], ['İçinde hep bir şeyler fokurdar.', 'Üç ayağı üstünde yürüyerek iksir pişirir.', 'Dumanından sivri bir şapka yükselir; ne pişirdiğini kimse bilmez.']],
  [['Tuğlacık', 'Burçcan', 'Kalebey'], ['tas', 'tas', 'metal'], 'kale', '#b8a890', '#e8e0d0', '#ff5a5a', 'tank', ['zirve', 'kasaba'], ['Eski bir surdan düşmüş taş; hâlâ nöbet tutar.', 'Tek kuleli bir burç; penceresinden etrafı gözetler.', 'Üç kuleli dev bir kale; içinde koca bir ordu saklanabilir.']],
  [['Dişlicik', 'Çarkcan', 'Saatçark'], ['metal', 'metal', 'elektrik'], 'cark', '#a8a8b8', '#e8e8f0', '#ffe040', 'denge', ['simsek', 'kasaba'], ['Durmadan döner; durursa uykusu gelir.', 'İki dişlisi birbirine kenetlenince güç kazanır.', 'Dişlileri arasında şimşek dolaşan kurmalı bir dev.']],
  [['Tütücük', 'Lavtepe', 'Yanardağhan'], ['ates', 'ates', 'tas'], 'volkan', '#7a5a52', '#c8a898', '#ff6a1a', 'guclu', ['volkan'], ['Tepesinden hep minik bir duman tüter.', 'Öfkelenince yamaçlarından lav akar.', 'Kollarıyla kayaları fırlatan, yürüyen bir yanardağ.']],
  [['Yağmurcuk', 'Alkım', 'Ebemkuşağı'], ['peri', 'peri', 'ruzgar'], 'gokkusagi', '#f8f0ff', '#ffffff', '#ffe04a', 'ozel', ['cayir', 'sahil'], ['Yağmurdan sonra bulutların arasından kıkırdar.', 'Yedi rengi bir araya gelince mutluluk saçar.', 'Güneşi taç gibi taşıyan dev bir gökkuşağı; altından geçen dilek tutar.']],
  [['Hançercik', 'Yatağan', 'Kılıçruhu'], ['metal', 'metal', 'hayalet'], 'yatagan', '#c8d0e0', '#f0f4fc', '#8affe0', 'hizli', ['tapinak', 'magara'], ['Kınından kaçmış küçük bir hançer.', 'Kavisli ağzıyla havayı ıslık çalarak keser.', 'Etrafında hayalet bıçaklar döner; usta bir kılıç ruhu.']],
  [['Sazcık', 'Bağlama', 'Ozansaz'], ['normal', 'normal', 'peri'], 'saz', '#c88a4a', '#f8e0c0', '#ffd84a', 'ozel', ['kasaba', 'yayla'], ['Telleri kendi kendine tıngırdar.', 'Çaldığı türküyle dinleyenleri büyüler.', 'Âşıkların ustası; sazı çalınca dağlar bile dinler.']],
  [['Üzümcük', 'Salkım', 'Bağbozumu'], ['bitki', 'zehir', 'zehir'], 'uzum', '#7a3a9a', '#e8c8f0', '#8aff5a', 'denge', ['orman', 'cayir'], ['Tek bir üzüm tanesi; çok tatlıdır.', 'Salkımındaki her tane ayrı bir göz gibi bakar.', 'Asmasıyla bütün bağı saran salkım; taneleri ekşi zehir saçar.']],
  [['Pusulacık', 'Usturlap', 'Yıldıznâme'], ['ruh', 'ruh', 'metal'], 'usturlap', '#c8a050', '#f8f0d8', '#8ae8ff', 'ozel', ['tapinak', 'liman'], ['İğnesi hep kuzeyi değil, maceraları gösterir.', 'Yıldızlara bakıp yolunu bulur.', 'Gökyüzünün haritasını taşıyan kadim alet; halkaları gezegenlerle döner.']],
  [['Aynacık', 'Sırlıayna', 'Aynasaray'], ['hayalet', 'peri', 'peri'], 'ayna', '#a87ad8', '#f8f0ff', '#c8a8ff', 'ozel', ['perili', 'tapinak'], ['Bakanın yansımasına dil çıkarır.', 'İçindeki yansımalar bazen başka yere bakar.', 'Taçlı bir saray aynası; içinde başka bir dünya saklar.']],
  [['Halıcık', 'Kilimci', 'Uçanhalı'], ['normal', 'ruzgar', 'ruzgar'], 'hali', '#b8303a', '#f0d8b8', '#ffd84a', 'hizli', ['kasaba', 'tapinak'], ['Püsküllerini sallayarak yürür.', 'Desenleri her gece biraz değişir.', 'Rüzgârla dalgalanan desenli halı; sahibini uzak diyarlara uçurur.']],
  [['Karküresi', 'Kartaneli', 'Kışsarayı'], ['buz', 'buz', 'peri'], 'karkuresi', '#8ac8e8', '#ffffff', '#c8a8ff', 'tank', ['karli'], ['Sallandığında içinde kar yağar.', 'İçindeki minik ev geceleri ışıl ışıl yanar.', 'Taçlı bir kar küresi; içinde bütün bir kış masalı saklar.']],
  [['Çıngırak', 'Çancan', 'Kulebaşı'], ['metal', 'metal', 'ruh'], 'can', '#d8a840', '#fff0c0', '#8ae8ff', 'tank', ['kasaba', 'tapinak'], ['Yürürken çın çın ses çıkarır.', 'Sesi bütün vadide yankılanır.', 'Kendi kulesinde asılı dev çan; çaldığında kötü ruhlar kaçar.']],
  [['Darbukacık', 'Davulcu', 'Mehterkös'], ['normal', 'normal', 'ruzgar'], 'davul', '#b8402a', '#f4ecd8', '#ffd84a', 'guclu', ['kasaba', 'yayla'], ['Karnına vurdukça neşeyle ritim tutar.', 'Tokmaklarıyla gümbür gümbür çalar.', 'Sesiyle orduları coşturan dev kös; her vuruşu şok dalgası yaratır.']],
  [['Kitapçık', 'Defterhan', 'Büyükitap'], ['ruh', 'ruh', 'hayalet'], 'kitap', '#5a3a8a', '#f8f0dc', '#ffd84a', 'ozel', ['tapinak', 'perili'], ['Rüzgârda sayfaları kendi kendine çevrilen bir tomar.', 'Okuyanı içine çekip hikâyesinin kahramanı yapar.', 'Havada süzülen büyü kitabı; sayfaları etrafında kanat gibi döner.']]
];
