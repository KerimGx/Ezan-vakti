"use strict";
// =====================================================================
//  v26 — NAKIŞ ŞABLONLARI
//  Her şablon bir beden tipini (dört ayaklı, kuş, iki ayaklı, yılan,
//  balık, böcek, bitki, ruh, nesne, ahtapot, balçık, kurbağa, salyangoz)
//  hacimli parçalardan kurar. Her Ottomon kendi parametreleri, renkleri
//  ve ekleriyle (kanat, boynuz, yele, alev, kristal, takı...) ayrı ayrı
//  modellenir: bkz. ottomon26.js
// =====================================================================
const SB26 = {};
(function () {
  if (typeof M26 === 'undefined') return;
  const { E, T, S } = M26, PI = Math.PI;
  const ac = (x, y, a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l];
  const lerp = (a, b, t) => a + (b - a) * t;

  // ---------------- model kurucu ----------------
  function yeni(o) {
    const r = o.renk || ['#c87a4a', '#f4e4c8', '#ffd040'];
    const m = {
      ana: { c: r[0], alt: o.karin === false ? null : r[1], tuy: o.tuy ?? 0, desen: o.desen, dc: o.dc || r[2], dw: o.dw, doku: o.doku, parla: o.parla, kose: o.kose },
      karin: { c: r[1], tuy: o.tuy ? o.tuy * .8 : 0 },
      vurgu: { c: r[2], parla: .25, tuy: o.tuy ? o.tuy * .5 : 0 },
      koyu: { c: o.koyuRenk || TS.ton(r[0], 0, 0, -24), tuy: o.tuy ?? 0 },
      ic: { c: o.icRenk || '#f49aac' },
      beyaz: { c: '#f4f2fa', tuy: o.tuy ?? 0 },
      tirnak: { c: o.tirnakRenk || '#3a2a34', parla: .4 },
      boynuz: { c: o.boynuzRenk || '#ece0c4', parla: .35, desen: o.boynuzDesen, dc: TS.ton(o.boynuzRenk || '#ece0c4', 0, 0, -18) },
      altin: { c: '#e8b236', parla: .9, parlaUs: 18 },
      cevher: { c: o.tasRenk || '#e8324a', parla: 1.2, parlaUs: 14 },
      alev: { isik: o.alevTip || 'kor' },
      alev2: { isik: o.alevTip2 || 'altin' },
      kristal: { c: o.kristalRenk || '#9ae8ff', parla: 1.1, parlaUs: 12, kose: 1 },
      tas: { c: o.tasMat || '#8a8088', doku: 'tas', kose: 1 },
      metal: { c: o.metalRenk || '#9aa8bc', parla: 1, parlaUs: 16 },
      yaprak: { c: o.yaprakRenk || '#4ab84a', doku: 'yaprak' },
      yaprak2: { c: o.yaprakRenk2 || '#2e8a3a', doku: 'yaprak' },
      cicek: { c: o.cicekRenk || '#ff6aa0' },
      kanat: { c: o.kanatRenk || r[0], alt: null, desen: o.kanatDesen, dc: o.kanatDc || r[2], tuy: o.tuy ? o.tuy * .4 : 0 },
      zar: { c: o.zarRenk || TS.ton(r[0], 0, -10, 10), alfa: o.zarAlfa || 255 },
      cam: { c: o.camRenk || '#cfeaff', alfa: 150, parla: 1 },
      kumas: { c: o.kumasRenk || '#b02a3a', doku: 'kumas', desen: o.kumasDesen, dc: o.kumasDc || '#e8b236' },
      kumas2: { c: o.kumasRenk2 || '#2a3a8a', doku: 'kumas' },
      su: { c: o.suRenk || '#5ab8f0', parla: 1, alfa: 210 },
      siyah: { c: '#2a2030', parla: .6 },
      gaga: { c: o.gagaRenk || '#f2a22a', parla: .5 },
      dis: { c: '#fbf6ec', parla: .5 },
      ruh: { c: r[0], alt: r[1], alfa: o.alfa || 215, parla: .3 },
    };
    if (o.mat) for (const k in o.mat) m[k] = Object.assign({}, m[k] || {}, o.mat[k]);
    return { parca: [], mat: m, yuz: { goz: [], yanak: [] }, cizgi: [], o };
  }
  const ekle = (b, ...ps) => { for (const p of ps) if (p) b.parca.push(p); return ps[0]; };
  SB26.yeni = yeni; SB26.ekle = ekle;

  // ---------------- ortak parçalar ----------------
  // kulak: taban (x,y,z), boy, açı (yukarı = -PI/2), tip
  function kulak(b, tip, x, y, z, s, a, uzak, o = {}) {
    const g = uzak ? 'gk' : 'g', m = o.m || 'ana', u = uzak ? 1 : 0;
    if (!tip || tip === 'yok') return;
    if (tip === 'sivri' || tip === 'uzun' || tip === 'tilki') {
      const L = s * (tip === 'uzun' ? 2.1 : tip === 'tilki' ? 1.5 : 1.15), w = s * (tip === 'uzun' ? .42 : tip === 'tilki' ? .62 : .55);
      const n = [-Math.sin(a), Math.cos(a)], P = (t, k) => { const [px, py] = ac(x, y, a, L * t); return [px + n[0] * w * k, py + n[1] * w * k]; };
      const dis = [...P(0, -1), ...P(.45, -.9), ...P(.8, -.45), ...P(1, 0), ...P(.8, .4), ...P(.45, .85), ...P(0, 1)];
      ekle(b, S(dis, z, w * .9, m, { yum: w * .35, uzak: u, tuy: o.tuy }));
      const ic = [...P(.1, -.62), ...P(.45, -.55), ...P(.78, -.22), ...P(.88, .05), ...P(.72, .3), ...P(.4, .5), ...P(.1, .5)];
      ekle(b, S(ic, z + w * 1.0, w * .3, o.ic || 'ic', { yum: w * .25, uzak: u }));
      if (o.puskul) ekle(b, E(...P(1, 0), z + .5, s * .22, s * .42, s * .2, o.puskulM || 'koyu', { a: a + PI / 2, tuy: .4, tn: 5, uzak: u }));
      return;
    }
    if (tip === 'yuvarlak') { const [cx, cy] = ac(x, y, a, s * .45); ekle(b, E(cx, cy, z, s * .55, s * .5, s * .3, m, { g, uzak: u })); ekle(b, E(cx - s * .05, cy + s * .05, z + s * .25, s * .32, s * .28, s * .12, o.ic || 'ic', { uzak: u })); return; }
    if (tip === 'sarkik') { const p = [[x, y, z, s * .32], ac(x, y, a + 1.9, s * .6).concat([z + .5, s * .36]), ac(x, y, a + 2.3, s * 1.3).concat([z + .8, s * .3])]; ekle(b, T(p, m, { g: 'kulak' + u, uzak: u, tuy: o.tuy || 0 })); return; }
    if (tip === 'genis') { const [cx, cy] = ac(x, y, a, s * .7); ekle(b, E(cx, cy, z - .5, s * .95, s * .75, s * .25, m, { a: a, uzak: u })); ekle(b, E(cx, cy, z, s * .65, s * .5, s * .12, o.ic || 'ic', { a: a, uzak: u })); return; }
    if (tip === 'yelpaze' || tip === 'yuzgec') { const p = []; for (let i = 0; i < 5; i++) { const aa = a - .7 + i * .35, l = s * (1.3 - Math.abs(i - 2) * .12); p.push(...ac(x, y, aa, l)); } p.push(x, y); ekle(b, S(p, z, 1.2, o.m || 'vurgu', { yum: .8, uzak: u })); for (let i = 0; i < 5; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[x, y, ...ac(x, y, a - .7 + i * .35, s * 1.1)]], lw: .35 }); return; }
    if (tip === 'yaprak') { yaprak(b, x, y, z, s * 1.5, s * .55, a, o.m || 'yaprak', u); return; }
    if (tip === 'tuy') { for (let i = 0; i < 3; i++) { const aa = a - .3 + i * .3; ekle(b, E(...ac(x, y, aa, s * .7), z + i * .1, s * .2, s * .8, s * .15, o.m || 'vurgu', { a: aa + PI / 2, uzak: u, g: 'tuy' + u })); } return; }
    if (tip === 'kivrik') { const p = [[x, y, z, s * .3]]; for (let i = 1; i <= 4; i++) p.push(ac(x, y, a + i * .45, s * .35 * i).concat([z, s * .3 * (1 - i * .18)])); ekle(b, T(p, m, { g: 'kulak' + u, uzak: u })); return; }
  }
  function yaprak(b, x, y, z, L, w, a, m = 'yaprak', uzak = 0, d = 1.2) {
    const [tx, ty] = ac(x, y, a, L), n = [-Math.sin(a), Math.cos(a)], pts = [x, y];
    for (const [t, s] of [[.25, .8], [.55, 1], [.82, .6]]) { const [px, py] = ac(x, y, a, L * t); pts.push(px + n[0] * w * s, py + n[1] * w * s); }
    pts.push(tx, ty);
    for (const [t, s] of [[.82, .6], [.55, 1], [.25, .8]]) { const [px, py] = ac(x, y, a, L * t); pts.push(px - n[0] * w * s, py - n[1] * w * s); }
    const p = ekle(b, S(pts, z, d, m, { yum: Math.max(.6, w * .35), uzak }));
    const yol = [x, y, tx, ty]; b.cizgi.push({ p, yollar: [yol], lw: .3, acik: 1 });
    for (const t of [.3, .5, .7]) { const [px, py] = ac(x, y, a, L * t), [qx, qy] = ac(x, y, a, L * (t + .14)); b.cizgi.push({ p, yollar: [[px, py, qx + n[0] * w * .6, qy + n[1] * w * .6], [px, py, qx - n[0] * w * .6, qy - n[1] * w * .6]], lw: .25 }); }
    return p;
  }
  // alev dili: taban (x,y), boy, açı
  function alev(b, x, y, z, L, w, a, m = 'alev', dil = 3) {
    const n = [-Math.sin(a), Math.cos(a)], pts = [];
    const P = (t, s) => { const [px, py] = ac(x, y, a, L * t); return [px + n[0] * w * s, py + n[1] * w * s]; };
    pts.push(...P(0, -1), ...P(.35, -1.05));
    for (let i = 0; i < dil; i++) { const t0 = .45 + i * (.5 / dil); pts.push(...P(t0 + .18, -.55 + i * .25), ...P(t0 + .08, -.35 + i * .2)); }
    pts.push(...P(1, .1));
    for (let i = dil - 1; i >= 0; i--) { const t0 = .42 + i * (.5 / dil); pts.push(...P(t0 + .06, .45 - i * .1), ...P(t0 + .16, .7 - i * .15)); }
    pts.push(...P(.35, 1.05), ...P(0, 1));
    return ekle(b, S(pts, z, 2, m, { yum: w * .5 }));
  }
  function kristal(b, x, y, z, L, w, a, m = 'kristal') {
    const n = [-Math.sin(a), Math.cos(a)], [tx, ty] = ac(x, y, a, L), [mx, my] = ac(x, y, a, L * .7);
    const p = ekle(b, S([x + n[0] * w * .7, y + n[1] * w * .7, mx + n[0] * w, my + n[1] * w, tx, ty, mx - n[0] * w, my - n[1] * w, x - n[0] * w * .7, y - n[1] * w * .7], z, 1.6, m, { egri: false, yum: .25 }));
    b.cizgi.push({ p, yollar: [[x, y, tx, ty]], lw: .3, acik: 1 });
    return p;
  }
  function boynuz(b, tip, x, y, z, s, a, uzak, m = 'boynuz') {
    const u = uzak ? 1 : 0, g = 'bz' + u;
    if (tip === 'duz' || tip === 'tek') { ekle(b, T([[x, y, z, s * .32], ac(x, y, a, s * .7).concat([z, s * .22]), ac(x, y, a, s * 1.5).concat([z, .15])], m, { g, uzak: u, n: 3 })); return; }
    if (tip === 'yay') { const p = [[x, y, z, s * .32]]; for (let i = 1; i <= 4; i++) p.push(ac(x, y, a + i * .22, s * .42 * i).concat([z, s * .32 * (1 - i * .23)])); ekle(b, T(p, m, { g, uzak: u })); return; }
    if (tip === 'koc') { const p = []; for (let i = 0; i <= 7; i++) { const aa = a + i * .75, rr = s * (.25 + i * .12); p.push([x + Math.cos(aa) * rr * .8 + i * s * .05, y + Math.sin(aa) * rr, z + 1, s * (.38 - i * .035)]); } ekle(b, T(p, m, { g, uzak: u, desen: 'halka' })); return; }
    if (tip === 'geyik') { const p = [[x, y, z, s * .2], ac(x, y, a, s * .9).concat([z, s * .16]), ac(x, y, a + .25, s * 1.8).concat([z, .12])]; ekle(b, T(p, m, { g, uzak: u })); for (const [t, d] of [[.45, -.9], [.75, .8], [.9, -.6]]) { const [px, py] = ac(x, y, a + .12, s * 1.8 * t); ekle(b, T([[px, py, z, s * .13], ac(px, py, a + d, s * .7).concat([z, .1])], m, { g, uzak: u })); } return; }
    if (tip === 'kristal') { kristal(b, x, y, z, s * 1.6, s * .45, a, 'kristal'); return; }
    if (tip === 'kanca') { const p = [[x, y, z, s * .3]]; for (let i = 1; i <= 4; i++) p.push(ac(x, y, a - i * .3, s * .38 * i).concat([z, s * .3 * (1 - i * .22)])); ekle(b, T(p, m, { g, uzak: u })); return; }
    if (tip === 'matkap') { ekle(b, T([[x, y, z, s * .5], ac(x, y, a, s * 1.6).concat([z, .2])], m, { g, uzak: u, desen: 'halka', n: 2 })); return; }
  }
  // kuyruk: taban (x,y,z), boy, kalınlık, tip, açı (sağa = 0, yukarı eksi)
  function kuyruk(b, tip, x, y, z, L, w, a = -.6, kiv = -.6, o = {}) {
    if (!tip || tip === 'yok') return;
    const m = o.m || 'ana', tuy = o.tuy ?? 0;
    const yol = (n, sk = 1) => { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, aa = a + kiv * t * sk; p.push([x + Math.cos(a) * L * t + Math.cos(aa) * L * t * .25, y + Math.sin(a) * L * t * .9 + Math.sin(aa) * L * t * .35, z - t * 1.5]); } return p; };
    if (tip === 'puf') { const p = yol(4), rr = [.55, 1, 1.25, 1.05, .45]; ekle(b, T(p.map((q, i) => q.concat([w * rr[i]])), m, { tuy: Math.max(.22, tuy), tn: 10, mat: 0 })); return; }
    if (tip === 'alevpuf' || tip === 'alev') {
      const p = yol(4), rr = tip === 'alev' ? [.6, .58, .5, .42, .3] : [.55, .95, 1.1, .9, .4];
      ekle(b, T(p.map((q, i) => q.concat([w * rr[i]])), tip === 'alev' ? m : 'alev', { tuy: tip === 'alev' ? tuy : .3, tn: 8 }));
      const e = p[4], e0 = p[2]; alev(b, e[0], e[1], z + 1, L * (tip === 'alev' ? .75 : .85), w * (tip === 'alev' ? 1.1 : 1.1), Math.atan2(e[1] - e0[1], e[0] - e0[0]) - .3, 'alev', 3);
      return;
    }
    if (tip === 'ince' || tip === 'puskul' || tip === 'kivrik' || tip === 'kalin' || tip === 'top' || tip === 'diken' || tip === 'simsek' || tip === 'kristal' || tip === 'yaprak' || tip === 'zincir') {
      const kal = tip === 'kalin' ? 1.4 : tip === 'ince' || tip === 'puskul' || tip === 'simsek' || tip === 'kristal' || tip === 'yaprak' ? .62 : .8;
      const p = yol(5, tip === 'kivrik' ? 2.4 : 1), q = p.map((v, i) => v.concat([w * kal * (1 - i / 5 * (tip === 'top' ? .4 : .85))]));
      ekle(b, T(q, m, { tuy: tip === 'kalin' ? 0 : tuy * .6, tn: 8, g: tip === 'kalin' ? 'g' : null, desen: tip === 'zincir' ? 'halka' : undefined }));
      const e = p[5], e0 = p[4], ea = Math.atan2(e[1] - e0[1], e[0] - e0[0]);
      if (tip === 'puskul') ekle(b, E(e[0] + Math.cos(ea) * w * .6, e[1] + Math.sin(ea) * w * .6, z, w * 1.1, w * .75, w * .7, o.uc || 'koyu', { a: ea, tuy: .45, tn: 7 }));
      if (tip === 'top') ekle(b, E(e[0], e[1], z, w * .95, w * .95, w * .9, o.uc || 'beyaz', { tuy: .35, tn: 9 }));
      if (tip === 'kristal') kristal(b, e[0], e[1], z + 1, w * 2.6, w * .9, ea, 'kristal');
      if (tip === 'yaprak') yaprak(b, e[0], e[1], z + 1, w * 3, w * 1.1, ea);
      if (tip === 'simsek') { const s = w * 1.2, pts = [e[0], e[1] - s * .3]; let px = e[0], py = e[1]; for (let i = 0; i < 3; i++) { px += Math.cos(ea - .5) * s * 1.2; py += Math.sin(ea - .5) * s * 1.2 - s * .6; pts.push(px, py, px - s * .4, py + s * .5); } ekle(b, S(pts, z + 1, 1, 'vurgu', { egri: false, yum: .4 })); }
      if (tip === 'diken') for (let i = 1; i < 5; i++) { const v = q[i], n = q[i + 1], aa = Math.atan2(n[1] - v[1], n[0] - v[0]) - PI / 2; ekle(b, T([[v[0], v[1], z + 1, v[3] * .7], ac(v[0], v[1], aa, v[3] * 2.4).concat([z + 1, .15])], 'vurgu', { n: 2 })); }
      return;
    }
    if (tip === 'yelpaze' || tip === 'tuy') { for (let i = 0; i < 5; i++) { const aa = a - .5 + i * .25, l = L * (1 - Math.abs(i - 2) * .1); ekle(b, E(...ac(x, y, aa, l * .55), z - i * .2, l * .55, w * .45, w * .2, i % 2 ? (o.m2 || 'vurgu') : m, { a: aa, g: 'kyr' })); } return; }
    if (tip === 'yuzgec' || tip === 'catal') {
      const p = yol(3, .5); ekle(b, T(p.map((q, i) => q.concat([w * (1 - i * .25)])), m, { g: 'g' }));
      const e = p[3], ea = Math.atan2(e[1] - p[2][1], e[0] - p[2][0]), sp = tip === 'catal' ? .55 : .85;
      const pts = [e[0], e[1], ...ac(e[0], e[1], ea - sp, L * .7), ...ac(e[0], e[1], ea, L * .3), ...ac(e[0], e[1], ea + sp, L * .7)];
      const f = ekle(b, S(pts, z, 1, o.m2 || 'vurgu', { yum: .7 }));
      for (const d of [-sp * .6, 0, sp * .6]) b.cizgi.push({ p: f, yollar: [[e[0], e[1], ...ac(e[0], e[1], ea + d, L * .55)]], lw: .3 });
      return;
    }
  }
  // kanat: omuz (x,y), boy, tip, açık (yukarı kalkık) / kapalı
  function kanat(b, tip, x, y, z, L, acik, uzak, o = {}) {
    const u = uzak ? 1 : 0, a0 = acik ? -PI / 2 - .25 + (uzak ? .3 : 0) : -.2 + (uzak ? -.25 : 0), yon = 1;
    if (tip === 'tuy' || tip === 'kus') {
      const n = 6, m = o.m || 'kanat', m2 = o.m2 || 'vurgu';
      for (let i = n - 1; i >= 0; i--) { // birincil tüyler
        const aa = a0 + i * (acik ? .2 : .1) * yon, l = L * (1 - i * .07);
        const [mx, my] = ac(x, y, aa, l * .55);
        ekle(b, E(mx, my, z - i * .15, l * .55, L * .11, L * .06, i % 2 ? m : m2, { a: aa, g: 'kn' + u, uzak: u }));
      }
      ekle(b, E(...ac(x, y, a0 + (acik ? .5 : .25), L * .32), z + .6, L * .38, L * .22, L * .12, m, { a: a0 + .5, g: 'kn' + u, uzak: u, tuy: .15, tn: 6 }));
      return;
    }
    if (tip === 'zar' || tip === 'yarasa') {
      const pts = [x, y], kemik = [];
      for (let i = 0; i < 4; i++) { const aa = a0 + i * (acik ? .38 : .2), l = L * (1 - i * .1); const [px, py] = ac(x, y, aa, l); kemik.push([px, py]); pts.push(px, py); const [qx, qy] = ac(x, y, aa + (acik ? .19 : .1), l * .62); pts.push(qx, qy); }
      pts.push(...ac(x, y, a0 + (acik ? 1.5 : .8), L * .3));
      const f = ekle(b, S(pts, z, 1, o.m || 'zar', { egri: false, yum: .5, uzak: u }));
      for (const [px, py] of kemik) ekle(b, T([[x, y, z + .5, L * .05], [px, py, z + .5, L * .025]], o.km || 'koyu', { uzak: u, n: 2 }));
      return;
    }
    if (tip === 'alev') { for (let i = 0; i < 3; i++) alev(b, x, y, z - i * .2, L * (1 - i * .15), L * .2, a0 + i * (acik ? .32 : .2), 'alev', 3); return; }
    if (tip === 'kristal') { for (let i = 0; i < 4; i++) kristal(b, x, y, z - i * .2, L * (1 - i * .14), L * .13, a0 + i * (acik ? .28 : .16)); return; }
    if (tip === 'yaprak') { for (let i = 0; i < 3; i++) yaprak(b, x, y, z - i * .2, L * (1 - i * .12), L * .22, a0 + i * .35, i % 2 ? 'yaprak2' : 'yaprak', u); return; }
    if (tip === 'bocek' || tip === 'cam') { for (let i = 0; i < 2; i++) { const aa = a0 + i * .35, [mx, my] = ac(x, y, aa, L * .5); const f = ekle(b, E(mx, my, z - i * .3, L * .52, L * .2, L * .04, 'cam', { a: aa, uzak: u })); b.cizgi.push({ p: f, yollar: [[x, y, ...ac(x, y, aa, L * .95)], [...ac(x, y, aa, L * .4), ...ac(x, y, aa + .18, L * .8)]], lw: .25 }); } return; }
    if (tip === 'kelebek') {
      const m = o.m || 'kanat';
      const ust = ekle(b, E(...ac(x, y, a0, L * .45), z, L * .55, L * .38, L * .05, m, { a: a0, uzak: u }));
      const alt = ekle(b, E(...ac(x, y, a0 + .9, L * .35), z - .3, L * .38, L * .3, L * .05, o.m2 || m, { a: a0 + .9, uzak: u }));
      ekle(b, E(...ac(x, y, a0, L * .6), z + .4, L * .14, L * .12, L * .03, 'vurgu', { uzak: u }));
      ekle(b, E(...ac(x, y, a0, L * .6), z + .6, L * .06, L * .06, L * .02, 'koyu', { uzak: u }));
      return;
    }
  }
  // sırt dizisi: omurga üzerindeki noktalar
  function sirt(b, tip, noktalar, s, z = 0) {
    noktalar.forEach(([x, y, a], i) => {
      const k = s * (.7 + Math.sin((i + .5) / noktalar.length * PI) * .45);
      if (tip === 'diken') ekle(b, T([[x, y, z, k * .35], ac(x, y, a, k).concat([z, .12])], 'vurgu', { n: 2, g: 'sirt' }));
      else if (tip === 'plaka') { const n = [-Math.sin(a), Math.cos(a)]; ekle(b, S([x - n[0] * k * .4, y - n[1] * k * .4, ...ac(x, y, a, k * 1.1), x + n[0] * k * .4, y + n[1] * k * .4], z - .5, 1, 'vurgu', { egri: true, yum: .5 })); }
      else if (tip === 'alev') alev(b, x, y, z - .3, k * 1.3, k * .35, a, 'alev', 2);
      else if (tip === 'kristal') kristal(b, x, y, z - .3, k * 1.4, k * .32, a);
      else if (tip === 'yaprak') yaprak(b, x, y, z - .3, k * 1.4, k * .38, a, i % 2 ? 'yaprak2' : 'yaprak');
      else if (tip === 'simsek') { const p = [x - 1, y, ...ac(x, y, a - .4, k * .6), ...ac(x, y, a + .2, k * .55), ...ac(x, y, a - .1, k * 1.2), x + 1, y]; ekle(b, S(p, z - .2, 1, 'vurgu', { egri: false, yum: .3 })); }
      else if (tip === 'kirpi') ekle(b, T([[x, y, z, k * .25], ac(x, y, a, k * 1.2).concat([z, .1])], i % 2 ? 'koyu' : 'vurgu', { n: 2 }));
      else if (tip === 'kaya') ekle(b, E(...ac(x, y, a, k * .3), z, k * .55, k * .45, k * .4, 'tas', { kose: 1 }));
      else if (tip === 'mantar') { const [cx, cy] = ac(x, y, a, k * .5); ekle(b, E(cx, cy, z, k * .55, k * .32, k * .4, 'cicek', { desen: 'benek' })); }
      else if (tip === 'tuy') ekle(b, E(...ac(x, y, a, k * .6), z, k * .2, k * .7, k * .15, 'vurgu', { a: a + PI / 2 }));
    });
  }
  // altın kolye ve taş sarkaç (boyun çevresi)
  function kolye(b, x, y, z, r, o = {}) {
    const pts = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6, aa = -PI * .3 + t * PI * 1.05; pts.push([x + Math.cos(aa) * r * .55 - r * .15, y + Math.sin(aa) * r * .62, z + Math.sin(t * PI) * r * .5 + r * .4, Math.max(.5, r * .1)]); }
    ekle(b, T(pts, 'altin', { n: 3 }));
    const [gx, gy] = [pts[3][0], pts[3][1] + r * .18], gs = o.tas ?? r * .26;
    ekle(b, E(gx, gy + gs * .3, pts[3][2] + 1.5, gs * 1.15, gs * 1.3, gs * .7, 'altin'));
    ekle(b, E(gx, gy + gs * .35, pts[3][2] + 2.2, gs * .78, gs * .95, gs * .6, 'cevher'));
  }
  // göz ekle (model birimi)
  const goz = (b, x, y, s, o = {}) => b.yuz.goz.push(Object.assign({ x, y, s, renk: b.o.goz || '#3a8af0', tip: b.o.gozTip || 'iri' }, o));
  Object.assign(SB26, { kulak, yaprak, alev, kristal, boynuz, kuyruk, kanat, sirt, kolye, goz });

  // ---------------- baş (profil 3/4) ----------------
  // hx,hy: kafa merkezi; r: yarıçap; o: burun (0..2), kulak, gaga, ...
  function bas(b, hx, hy, z, r, o) {
    const sn = o.burun ?? .8, tuy = o.tuy ?? 0, m = o.basM || 'ana';
    const bs = o.basSekil, bsx = bs === 'genis' ? 1.16 : bs === 'uzun' ? .86 : 1, bsy = bs === 'genis' ? .84 : bs === 'uzun' ? 1.12 : .92;
    const kafa = ekle(b, E(hx, hy, z, r * bsx, r * bsy, r * .9, bs === 'kask' ? 'metal' : m, { g: 'g', tuy: tuy ? tuy * .35 : 0, tn: 12, us: bs === 'kare' || bs === 'kask' ? 2.5 : 0, kose: bs === 'kaya' ? 1 : 0 }));
    if (bs === 'sivri') ekle(b, E(hx + r * .1, hy - r * .75, z - r * .1, r * .55, r * .6, r * .5, m, { g: 'g', a: .3 }));
    if (bs === 'kask') { ekle(b, E(hx - r * .1, hy + r * .05, z + r * .55, r * .78, r * .42, r * .45, 'koyu', { us: 2.4 })); b.mat.koyu.parla = .8; ekle(b, T([[hx + r * .05, hy - r * .95, z, r * .14], [hx + r * .1, hy - r * 1.45, z, r * .1]], 'metal', { n: 2 })); ekle(b, E(hx + r * .1, hy - r * 1.5, z, r * .2, r * .2, r * .2, 'cevher')); }
    if (bs === 'kaya') for (let i = 0; i < 3; i++) ekle(b, E(hx + r * (-.5 + i * .5), hy - r * .8, z - r * .2, r * .32, r * .3, r * .3, m, { kose: 1 }));
    if (o.kas) ekle(b, E(hx - r * .25, hy - r * .42, z + r * .65, r * .7, r * .16, r * .2, 'koyu', { a: -.12 }));
    // uzak kulak / boynuz
    if (o.kulak && o.on) { kulak(b, o.kulak, hx + r * .5, hy - r * .62, z - r * .2, r * (o.kulakBoy || 1), -PI / 2 + .45 + (o.kulakAci || 0), false, { tuy: o.kulakTuy, puskul: o.puskul }); }
    else if (o.kulak) kulak(b, o.kulak, hx + r * .45, hy - r * .65, z - r * .55, r * (o.kulakBoy || 1), -PI / 2 + .35 + (o.kulakAci || 0), true, { tuy: o.kulakTuy, puskul: o.puskul });
    if (o.boynuz) boynuz(b, o.boynuz, hx + r * .35, hy - r * .6, z - r * .5, r * (o.boynuzBoy || 1), -PI / 2 + .45, true);
    if (o.yanak) ekle(b, E(hx + r * .35, hy + r * .42, z + r * .25, r * .62, r * .42, r * .5, o.yanakM || 'karin', { g: 'g', tuy: .35, tn: 7, a: -.3 }));
    let burunUc = [hx - r * .85, hy + r * .1];
    if (o.gaga) {
      const gl = r * (o.gagaBoy || 1.1), gw = r * .38, gx = hx - r * (o.on ? .3 : .7), gy = hy + r * (o.on ? .25 : .12);
      if (o.gaga === 'kanca') ekle(b, T([[gx, gy - gw * .3, z + 2, gw], [gx - gl * .6, gy - gw * .1, z + 2, gw * .65], [gx - gl * .95, gy + gw * .4, z + 2, gw * .2], [gx - gl * .85, gy + gw * .8, z + 2, .2]], 'gaga', { n: 3 }));
      else if (o.gaga === 'uzun') ekle(b, T([[gx, gy, z + 2, gw * .85], [gx - gl * 1.6, gy + gw * .3, z + 2, .25]], 'gaga', { n: 2 }));
      else ekle(b, T([[gx, gy, z + 2, gw], [gx - gl * .7, gy + gw * .2, z + 2, .25]], 'gaga', { n: 2 }));
      burunUc = null;
    } else if (sn > .05) {
      const sx = o.on ? hx - r * (.14 + .2 * sn) : hx - r * (.5 + .38 * sn), sy = hy + r * (o.on ? .36 : .3), srx = o.on ? r * (.3 + .14 * sn) : r * (.32 + .34 * sn), sry = r * (o.on ? .3 : .4);
      ekle(b, E(sx, sy, z + r * (o.on ? .55 : .35), srx, sry, r * (o.on ? .35 + sn * .25 : .45), o.burunM || (o.agizlik === false ? m : 'karin'), { g: 'g', a: -.08 }));
      burunUc = o.on ? [sx - srx * .2, sy - sry * .5] : [sx - srx * .9, sy - sry * .38];
      b.yuz.burun = { x: burunUc[0] + r * .05, y: burunUc[1], r: r * .14, renk: o.burunRenk };
      b.yuz.agiz = { x: o.on ? sx - srx * .2 : sx - srx * .35, y: sy + sry * .45, w: r * .34, tip: o.agiz || 'kedi', dis1: o.dis1 };
    } else {
      b.yuz.burun = o.burunYok ? null : { x: hx - r * .78, y: hy + r * .2, r: r * .1, renk: o.burunRenk };
      b.yuz.agiz = { x: hx - r * .55, y: hy + r * .45, w: r * .4, tip: o.agiz || 'gulum', dis1: o.dis1 };
    }
    if (o.agiz === 'yok') b.yuz.agiz = null;
    // yakın kulak / boynuz
    if (o.kulak && o.on) kulak(b, o.kulak, hx - r * .55, hy - r * .6, z + r * .1, r * (o.kulakBoy || 1), -PI / 2 - .4 - (o.kulakAci || 0), false, { tuy: o.kulakTuy, puskul: o.puskul });
    else if (o.kulak) kulak(b, o.kulak, hx + r * .05, hy - r * .7, z + r * .35, r * (o.kulakBoy || 1), -PI / 2 + .12 + (o.kulakAci || 0), false, { tuy: o.kulakTuy, puskul: o.puskul });
    if (o.boynuz) boynuz(b, o.boynuz, hx - r * .1, hy - r * .62, z + r * .4, r * (o.boynuzBoy || 1), -PI / 2 + .25, false);
    if (o.tac) tac(b, o.tac, hx + r * .05, hy - r * .85, z + r * .2, r);
    // gözler
    const gs = r * (o.gozK || .36), gx = hx - r * (o.on ? -.08 : o.gaga ? .25 : .3), gy = hy - r * (o.gaga ? .18 : .1);
    const gt = o.gozTip || b.o.gozTip || 'iri';
    if (o.gozSayi === 1) goz(b, gx - r * .2, gy, gs * 1.3, { tip: gt, kizgin: o.kizgin });
    else {
      goz(b, gx - r * (o.on ? .62 : o.gaga ? .46 : .52), gy + r * .01, gs * (o.on ? .92 : .8), { uzak: o.on ? 0 : 1, tip: gt, kizgin: o.kizgin });
      goz(b, gx, gy, gs, { tip: gt, kizgin: o.kizgin });
      if (o.gozSayi >= 3) goz(b, gx + r * .1, gy - r * .45, gs * .6, { tip: gt });
    }
    if (o.allik !== false && (o.allik || b.o.asama === 1)) b.yuz.yanak.push({ x: gx + r * .05, y: gy + r * .5, r: r * .18 });
    return kafa;
  }
  function tac(b, tip, x, y, z, r) {
    if (tip === 'tac') { const pts = [x - r * .55, y + r * .15]; for (let i = 0; i < 5; i++) { const px = x - r * .55 + i * r * .275; pts.push(px, y - r * (i % 2 ? .25 : .65), px + r * .14, y - r * .05); } pts.push(x + r * .55, y + r * .15); const p = ekle(b, S(pts, z + 1, 1, 'altin', { egri: false, yum: .3 })); ekle(b, E(x, y - r * .1, z + 2.5, r * .12, r * .12, r * .1, 'cevher')); return; }
    if (tip === 'kavuk' || tip === 'sarik') { ekle(b, E(x, y - r * .05, z, r * .75, r * .5, r * .6, 'kumas', { g: 'kv' })); for (let i = 0; i < 3; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[x - r * .7, y - r * (.2 - i * .15), x + r * .7, y - r * (.35 - i * .15)]], lw: .3 }); ekle(b, E(x - r * .1, y - r * .25, z + r * .55, r * .14, r * .16, r * .1, 'cevher')); ekle(b, T([[x - r * .1, y - r * .4, z + r * .5, r * .05], [x + r * .1, y - r * 1.1, z + r * .3, r * .12]], 'beyaz', { tuy: .4, tn: 4 })); return; }
    if (tip === 'sorguc' || tip === 'tuy') { for (let i = 0; i < 3; i++) ekle(b, E(x + r * (.1 + i * .18), y - r * (.35 + i * .05), z - i * .2, r * .14, r * .55, r * .1, i % 2 ? 'vurgu' : 'kanat', { a: .3 + i * .25, tuy: .2, tn: 5 })); return; }
    if (tip === 'hale') { ekle(b, T(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI * 2; return [x + Math.cos(a) * r * .6, y - r * .35 + Math.sin(a) * r * .16, z + Math.sin(a) * r * .5, r * .07]; }), 'altin', { n: 3 })); return; }
    if (tip === 'hilal') { const p = []; for (let i = 0; i <= 10; i++) { const a = PI * .15 + i / 10 * PI * 1.3; p.push(x + Math.cos(a) * r * .5, y - r * .5 + Math.sin(a) * r * .5); } for (let i = 10; i >= 0; i--) { const a = PI * .15 + i / 10 * PI * 1.3; p.push(x + r * .15 + Math.cos(a) * r * .38, y - r * .56 + Math.sin(a) * r * .38); } ekle(b, S(p, z + 1, 1, 'altin', { yum: .3 })); return; }
    if (tip === 'alev') { alev(b, x, y + r * .1, z, r * 1.2, r * .4, -PI / 2, 'alev', 3); return; }
    if (tip === 'kristal' || tip === 'buz') { for (let i = -1; i <= 1; i++) kristal(b, x + i * r * .3, y, z + 1, r * (i ? .7 : 1.05), r * .18, -PI / 2 + i * .35); return; }
    if (tip === 'yaprak') { for (let i = -1; i <= 1; i++) yaprak(b, x + i * r * .15, y + r * .1, z + 1, r * .9, r * .3, -PI / 2 + i * .6); return; }
    if (tip === 'mantar') { ekle(b, E(x, y - r * .1, z, r * .9, r * .45, r * .62, 'vurgu', { tuy: .12, tn: 14 })); ekle(b, T([[x, y - r * .5, z, r * .12], [x + r * .2, y - r * .8, z, r * .08]], 'koyu', { n: 2 })); return; }
    if (tip === 'anten') { for (const s of [-1, 1]) { ekle(b, T([[x + s * r * .2, y, z, r * .06], [x + s * r * .45, y - r * .9, z, r * .05]], 'koyu', { n: 2 })); ekle(b, E(x + s * r * .45, y - r * .95, z + .5, r * .14, r * .14, r * .12, 'vurgu')); } return; }
  }
  SB26.bas = bas; SB26.tac = tac;

  // =====================================================================
  //  DÖRT AYAKLI
  // =====================================================================
  const DORT = {
    kurt: { L: 34, H: 18, bas: 10, burun: 1.1, kulak: 'sivri', bacak: 14, bk: 3.8, kuyruk: 'puf', boyun: 5, ayak: 'pati' },
    tilki: { L: 30, H: 15, bas: 10, burun: 1.15, kulak: 'tilki', bacak: 11, bk: 3.2, kuyruk: 'puf', kuyrukBoy: 1.3, boyun: 4, yanak: 1, ayak: 'pati' },
    kedi: { L: 30, H: 15, bas: 10, burun: .35, kulak: 'sivri', bacak: 12, bk: 3.4, kuyruk: 'ince', kuyrukBoy: 1.4, boyun: 3, ayak: 'pati' },
    ayi: { L: 36, H: 24, bas: 11, burun: .7, kulak: 'yuvarlak', bacak: 10, bk: 6, kuyruk: 'top', kuyrukBoy: .3, boyun: 2, ayak: 'pati' },
    at: { L: 36, H: 19, bas: 8.5, burun: 1.7, kulak: 'sivri', kulakBoy: .9, bacak: 21, bk: 3.8, kuyruk: 'puskul', kuyrukBoy: 1.3, boyun: 12, ayak: 'toynak' },
    geyik: { L: 32, H: 16, bas: 8, burun: 1.3, kulak: 'sivri', bacak: 20, bk: 2.8, kuyruk: 'top', kuyrukBoy: .4, boyun: 9, ayak: 'toynak' },
    keci: { L: 30, H: 17, bas: 8.5, burun: 1.1, kulak: 'sarkik', bacak: 15, bk: 3.4, kuyruk: 'top', kuyrukBoy: .35, boyun: 6, ayak: 'toynak' },
    koyun: { L: 32, H: 22, bas: 8.5, burun: .9, kulak: 'sarkik', bacak: 11, bk: 3.2, kuyruk: 'top', kuyrukBoy: .3, boyun: 3, ayak: 'toynak', yun: 1 },
    boga: { L: 38, H: 24, bas: 10, burun: 1, kulak: 'sivri', kulakBoy: .7, bacak: 13, bk: 5.5, kuyruk: 'puskul', kuyrukBoy: 1.1, boyun: 3, ayak: 'toynak' },
    fil: { L: 38, H: 27, bas: 12.5, burun: 0, kulak: 'genis', kulakBoy: 1.3, bacak: 13, bk: 7, kuyruk: 'ince', kuyrukBoy: .7, boyun: 1, ayak: 'toynak', hortum: 1 },
    tavsan: { L: 24, H: 18, bas: 10, burun: .35, kulak: 'uzun', bacak: 7, bk: 4.5, kuyruk: 'top', kuyrukBoy: .25, boyun: 2, ayak: 'pati' },
    kertenkele: { L: 32, H: 14, bas: 8.5, burun: 1.3, kulak: 'yok', bacak: 8, bk: 3.6, kuyruk: 'kalin', kuyrukBoy: 1.05, boyun: 3, ayak: 'pence', yayvan: 1, karinPul: 1 },
    timsah: { L: 40, H: 13, bas: 8.5, burun: 1.9, kulak: 'yok', bacak: 7, bk: 3.8, kuyruk: 'kalin', kuyrukBoy: 1.15, boyun: 1, ayak: 'pence', yayvan: 1 },
    kabuk: { L: 30, H: 16, bas: 7.5, burun: .7, kulak: 'yok', bacak: 7, bk: 4, kuyruk: 'ince', kuyrukBoy: .35, boyun: 5, ayak: 'pati', kabuk: 1 },
    kostebek: { L: 28, H: 18, bas: 9, burun: 1.1, kulak: 'yok', bacak: 6, bk: 4.4, kuyruk: 'ince', kuyrukBoy: .3, boyun: 1, ayak: 'pence' },
    kirpi: { L: 26, H: 16, bas: 8.5, burun: 1, kulak: 'yuvarlak', kulakBoy: .6, bacak: 6, bk: 3.2, kuyruk: 'yok', boyun: 1, ayak: 'pati', kirpi: 1 },
    deve: { L: 34, H: 18, bas: 7.5, burun: 1.2, kulak: 'yuvarlak', kulakBoy: .6, bacak: 22, bk: 3.4, kuyruk: 'puskul', kuyrukBoy: .7, boyun: 14, ayak: 'pati', horguc: 1 },
    zurafa: { L: 28, H: 16, bas: 7, burun: 1.2, kulak: 'sivri', kulakBoy: .7, bacak: 24, bk: 2.8, kuyruk: 'puskul', kuyrukBoy: .7, boyun: 26, ayak: 'toynak', boynuz: 'duz', boynuzBoy: .5 },
    rakun: { L: 28, H: 16, bas: 9.5, burun: .8, kulak: 'yuvarlak', kulakBoy: .85, bacak: 9, bk: 3.4, kuyruk: 'puf', kuyrukBoy: 1.1, boyun: 2, ayak: 'pati', maske: 1 },
    kunduz: { L: 30, H: 18, bas: 9, burun: .8, kulak: 'yuvarlak', kulakBoy: .55, bacak: 6, bk: 4, kuyruk: 'kurek', boyun: 1, ayak: 'pati', dis: 1 },
    tapir: { L: 34, H: 20, bas: 9, burun: 1.2, kulak: 'yuvarlak', kulakBoy: .7, bacak: 11, bk: 4.5, kuyruk: 'top', kuyrukBoy: .25, boyun: 2, ayak: 'toynak', hortumK: 1 },
    iskelet: { L: 32, H: 14, bas: 9, burun: 1.1, kulak: 'yok', bacak: 13, bk: 2.4, kuyruk: 'zincir', kuyrukBoy: 1.2, boyun: 4, ayak: 'pence', kemik: 1 },
  };
  SB26.DORT = DORT;
  function dort(o) {
    const b = yeni(o), a = o.asama || 2, beb = a === 1, P = Object.assign({}, DORT[o.tur] || DORT.kurt, o);
    const kk = P.boy || 1;
    const L = P.L * (beb ? .78 : 1 + (a - 2) * .1) * (P.uzunluk || 1) * kk, Hb = P.H * (beb ? .85 : 1 + (a - 2) * .1) * (P.kalinlik || 1) * kk;
    const r = P.bas * (beb ? 1.32 : 1 + (a - 2) * .04) * (P.basOran || 1) * kk, bl = P.bacak * (beb ? .62 : 1 + (a - 2) * .08) * (P.bacakOran || 1) * kk;
    const bk = P.bk * (beb ? 1.05 : 1 + (a - 2) * .12) * kk, G = Hb * .4 + bl, tuy = P.tuy ?? 0, yay = P.yayvan;
    b.o.asama = a;
    // kuyruk (gövdenin arkasında)
    const kBoy = (P.kuyrukBoy || 1) * L * (P.kuyruk === 'puf' || P.kuyruk === 'alevpuf' ? .62 : .8);
    const kGen = P.kuyruk === 'puf' || P.kuyruk === 'alevpuf' ? Hb * .42 : P.kuyruk === 'kalin' ? Hb * .42 : P.kuyruk === 'alev' ? Hb * .34 : Hb * .26;
    if (P.kuyruk === 'kurek') ekle(b, E(L * .62, Hb * .2, -1, L * .28, Hb * .16, Hb * .12, 'koyu', { a: .25, doku: 'pul' }));
    else if (P.kuyruk === 'kalin') kuyruk(b, 'kalin', L * .42, -Hb * .05, -1, kBoy, kGen, .15, .35, { tuy });
    else { const ince = ['ince', 'puskul', 'simsek', 'kristal', 'yaprak', 'zincir', 'kivrik', 'diken'].includes(P.kuyruk); kuyruk(b, P.kuyruk, L * .44, -Hb * .2, -2, kBoy * (ince ? .72 : 1), kGen, P.kuyrukAci ?? (ince ? -.35 : -.65), P.kuyrukKiv ?? (ince ? -1.5 : -.7), { tuy, uc: P.kuyrukUc }); }
    if (P.kuyrukSayi > 1) for (let i = 1; i < P.kuyrukSayi; i++) kuyruk(b, P.kuyruk, L * .44, -Hb * .2, -2.5 - i, kBoy * (1 - i * .06), kGen * .9, (P.kuyrukAci ?? -.65) - i * .38, (P.kuyrukKiv ?? -.7) + i * .1, { tuy, uc: P.kuyrukUc });
    // uzak kanat
    const KB = Math.max(Hb * 1.6, L * .62); if (P.kanat) kanat(b, P.kanat, -L * .12, -Hb * .4, -Hb * .5, KB * (P.kanatBoy || 1), P.kanatAcik ?? 1, true, { m: P.kanatM });
    // uzak bacaklar
    const bacak = (x, z, uz, arkaB) => {
      const ty = Hb * .05, gg = uz ? 'gu' : 'g', bm = P.bacakM || 'ana';
      if (yay) { const sx = x + (arkaB ? 1 : -1) * bk * .4; ekle(b, T([[x, ty, z, bk * 1.15], [sx - bk, (ty + G) / 2, z + (z > 0 ? 2 : -2), bk * .95], [sx - bk * .6, G - bk * .5, z, bk * .8]], 'ana', { g: gg, uzak: uz })); ekle(b, E(sx - bk * 1.1, G - bk * .42, z + 1, bk * 1.05, bk * .5, bk * .6, 'koyu', { g: gg, uzak: uz })); return; }
      let ax;
      if (arkaB) { // uyluk + diz (sinirli arka bacak)
        ekle(b, E(x + bk * .3, ty + Hb * .05, z, Hb * .36, Hb * .46, Hb * .3, bm, { g: gg, uzak: uz, tuy: tuy * .3, tn: 6, a: .3 }));
        const dx = x + bk * 1.1, dy = lerp(ty, G, .62); ax = x + bk * .2;
        ekle(b, T([[x + bk * .2, ty + Hb * .1, z, bk * 1.25], [dx, dy, z, bk * .8], [ax, G - bk * .7, z, bk * .7]], bm, { g: gg, uzak: uz, tuy: tuy * .2, tn: 5, n: 4 }));
      } else {
        const dx = x - bk * .05, dy = lerp(ty, G, .5); ax = x - bk * .25;
        ekle(b, T([[x, ty - Hb * .05, z, bk * 1.35], [dx, dy, z, bk * .85], [ax, G - bk * .8, z, bk * .72]], bm, { g: gg, uzak: uz, tuy: tuy * .2, tn: 5, n: 4 }));
      }
      if (P.ayak === 'toynak') { ekle(b, E(ax, G - bk * .55, z + .5, bk * .82, bk * .58, bk * .7, 'tirnak', { g: uz ? 'gu2' : 'g2', uzak: uz })); }
      else { const pt = ekle(b, E(ax - bk * .35, G - bk * .55, z + bk * .2, bk * 1.05, bk * .58, bk * .75, P.patiM || bm, { g: gg, uzak: uz })); if (!uz) b.cizgi.push({ p: pt, yollar: [[ax - bk * .85, G - bk * .75, ax - bk * .9, G - bk * .2], [ax - bk * .35, G - bk * .8, ax - bk * .4, G - bk * .15]], lw: .28 }); if (P.ayak === 'pence') for (let i = 0; i < 3; i++) ekle(b, T([[ax - bk * (1.0 + i * .02), G - bk * (.6 - i * .2), z + bk * .5, bk * .2], [ax - bk * 1.55, G - bk * (.45 - i * .22), z + bk * .5, .15]], 'dis', { n: 2 })); }
    };
    bacak(-L * .3 + bk * .3, -Hb * .26, 1, 0); bacak(L * .3 + bk * .3, -Hb * .26, 1, 1);
    // gövde
    const gv = ekle(b, E(0, -Hb * .04, 0, L * .46, Hb * .42, Hb * .44, 'ana', { g: 'g', tuy: tuy * .2, tn: 16, kose: P.kose, a: -.04 }));
    ekle(b, E(-L * .27, -Hb * .06, 1, Hb * .54, Hb * .58, Hb * .5, 'ana', { g: 'g', tuy: tuy * .45, tn: 9, kose: P.kose, a: -.3 }));
    ekle(b, E(L * .28, -Hb * .08, 0, Hb * .5, Hb * .48, Hb * .46, 'ana', { g: 'g', tuy: tuy * .2, tn: 9, kose: P.kose }));
    if (P.gogus !== false && tuy) ekle(b, E(-L * .36, Hb * .02, Hb * .35, Hb * .36, Hb * .48, Hb * .3, 'karin', { g: 'gg', tuy: .32, tn: 7, a: .25 }));
    if (P.horguc) ekle(b, E(L * .05, -Hb * .5, 0, L * .2, Hb * .4, Hb * .35, 'ana', { g: 'g' }));
    if (P.yun) for (let i = 0; i < 7; i++) ekle(b, E(-L * .32 + i * L * .11, -Hb * (.28 + (i % 2) * .08), 1 + (i % 2), Hb * .36, Hb * .34, Hb * .34, 'beyaz', { g: 'yun', tuy: .22, tn: 8, faz: i * .3 }));
    if (P.yun) ekle(b, E(0, 0, 1.5, L * .5, Hb * .45, Hb * .45, 'beyaz', { g: 'yun', tuy: .2, tn: 18 }));
    if (P.kabuk) { const kb = ekle(b, E(L * .02, -Hb * .18, 2, L * .56, Hb * .62, Hb * .6, P.kabukM || 'koyu', { desen: P.kabukDesen })); for (let i = 0; i < 4; i++) b.cizgi.push({ p: kb, yollar: [[-L * .45 + i * L * .25, Hb * .35, -L * .35 + i * L * .25, -Hb * .7]], lw: .35 }); b.cizgi.push({ p: kb, yollar: [[-L * .55, Hb * .1, L * .55, Hb * .1]], lw: .35 }); }
    if (P.kirpi) sirt(b, 'kirpi', Array.from({ length: 12 }, (_, i) => { const t = i / 11, aa = -PI * .95 + t * PI * .85; return [L * .05 + Math.cos(aa) * L * .5, -Hb * .05 + Math.sin(aa) * Hb * .55, aa]; }), Hb * .55, 1);
    if (P.kemik) for (let i = 0; i < 4; i++) b.cizgi.push({ p: gv, yollar: [[-L * .25 + i * L * .14, -Hb * .4, -L * .2 + i * L * .14, Hb * .35]], renk: '#f4ecdc', lw: .9 });
    // sırt dizisi
    if (P.sirt) sirt(b, P.sirt, Array.from({ length: P.sirtSayi || 6 }, (_, i) => { const t = i / ((P.sirtSayi || 6) - 1), x = lerp(-L * .3, L * .4, t); return [x, -Hb * (.46 - Math.abs(t - .45) * .2), -PI / 2 + .35 + t * .15]; }), Hb * .55 * (P.sirtOlcu || 1), -1.5);
    // zırh
    if (P.zirh) { const z1 = ekle(b, E(-L * .05, -Hb * .2, Hb * .1, L * .42, Hb * .38, Hb * .45, 'metal', { kose: 1 })); b.cizgi.push({ p: z1, yollar: [[-L * .3, -Hb * .45, -L * .2, Hb * .1], [L * .05, -Hb * .55, L * .1, Hb * .1]], lw: .35 }); }
    if (P.eyer) { const ey = ekle(b, E(0, -Hb * .4, Hb * .2, L * .22, Hb * .18, Hb * .3, 'kumas', { desen: 'cini' })); }
    // boyun ve baş
    const hx = -L * .5 - r * .15 - P.boyun * .35, hy = -Hb * .5 - P.boyun * .85 - r * .2 * (beb ? 1.4 : 1);
    ekle(b, T([[-L * .3, -Hb * .08, 1, Hb * .42], [lerp(-L * .3, hx, .55), lerp(-Hb * .08, hy, .55), 1.5, Math.min(Hb * .38, r * .7)], [hx + r * .25, hy + r * .3, 2, r * .62]], 'ana', { g: 'g', tuy: tuy * .35, tn: 8 }));
    if (P.yele) { const ys = P.yele === 'boyun' ? 1 : 0; if (ys) ekle(b, T([[hx + r * .6, hy - r * .55, 3, r * .35], [lerp(-L * .3, hx, .45) + r * .4, lerp(-Hb * .1, hy, .45) - r * .2, 2, r * .42], [-L * .2, -Hb * .45, 1, r * .3]], 'koyu', { tuy: .45, tn: 9 })); else ekle(b, E(hx + r * .75, hy + r * .3, -r * .5, r * 1.35, r * 1.3, r * .75, P.yeleM || 'koyu', { tuy: .32, tn: 13 })); }
    if (P.hortum) ekle(b, T([[hx - r * .5, hy + r * .15, r * .5, r * .4], [hx - r * 1.05, hy + r * .65, r * .5, r * .32], [hx - r * 1.1, hy + r * 1.35, r * .5, r * .26], [hx - r * .85, hy + r * 1.75, r * .5, r * .22]], 'ana', { g: 'g', desen: 'halka', dn: 7, dc: TS.ton(P.renk ? P.renk[0] : '#8a8a9a', 0, 0, -8) }));
    if (P.dis) ekle(b, T([[hx - r * .7, hy + r * .5, r * .6, r * .14], [hx - r * .72, hy + r * .85, r * .6, r * .12]], 'dis', { n: 2 }));
    if (P.fildisi) ekle(b, T([[hx - r * .45, hy + r * .55, r * .7, r * .16], [hx - r * .9, hy + r * 1.1, r * .7, r * .12], [hx - r * 1.3, hy + r * .9, r * .7, r * .05]], 'dis', { n: 3 }));
    const kafa = bas(b, hx, hy, 3, r, { burun: P.hortum ? 0 : P.burun, kulak: P.kulak, kulakBoy: (P.kulakBoy || 1) * (beb ? .82 : 1), kulakTuy: tuy * .5, puskul: P.puskul, boynuz: P.boynuz, boynuzBoy: P.boynuzBoy, yanak: P.yanak, tuy, tac: P.tac, agiz: P.agiz, dis1: P.dis1, gozK: P.gozK, gozSayi: P.gozSayi, kizgin: P.kizgin, gozTip: P.gozTip, allik: P.allik, burunYok: P.hortum });
    if (P.maske) { b.cizgi.push({ p: kafa, yollar: [[hx - r * .9, hy - r * .1, hx + r * .3, hy - r * .15]], renk: '#2a2030', lw: r * .22 }); }
    if (P.basSayi > 1) for (let i = 1; i < P.basSayi; i++) { const ax = hx + i * r * .6 * (i % 2 ? 1 : -.2), ay = hy - i * r * .5 - r * .2; ekle(b, T([[-L * .25, -Hb * .2, -i, r * .5], [ax + r * .3, ay + r * .3, -i, r * .5]], 'ana', { g: 'b' + i, uzak: 1 })); ekle(b, E(ax, ay, -i, r * .8, r * .72, r * .7, 'ana', { g: 'b' + i, uzak: 1 })); ekle(b, E(ax - r * .7, ay + r * .25, -i + r * .3, r * .5, r * .3, r * .3, 'ana', { g: 'b' + i, uzak: 1 })); }
    // yakın bacaklar
    bacak(-L * .3 - bk * .2, Hb * .3, 0, 0); bacak(L * .3 - bk * .2, Hb * .3, 0, 1);
    // yakın kanat
    if (P.kanat) kanat(b, P.kanat, -L * .1, -Hb * .45, Hb * .45, KB * .95 * (P.kanatBoy || 1), P.kanatAcik ?? 1, false, { m: P.kanatM });
    if (P.kolye) kolye(b, lerp(-L * .3, hx, .55) + r * .1, lerp(-Hb * .08, hy, .55) + r * .15, 1.5, Math.min(Hb * .38, r * .7) * 1.25, {});
    if (P.ek) P.ek(b, { L, Hb, r, hx, hy, G, bk });
    return son(b, o, { hedef: [0, .58, .76, .92][a] });
  }
  function son(b, o, v) { b.hedef = o.hedef || v.hedef; b.ucar = o.ucar ?? v.ucar; b.tohum = o.tohum || 7; b.kontur = o.kontur; return b; }
  SB26.son = son; SB26.dort = dort;
})();
