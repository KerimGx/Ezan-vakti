"use strict";
// =====================================================================
//  Savaş efektleri: parçacıklar, ışınlar, şimşekler, ekran sarsıntısı
// =====================================================================
const FX = { p: [], isin: [], simsek: [], flas: null, sars: null };
const rnd = (a, b) => a + Math.random() * (b - a);
const sonra = (ms, f) => setTimeout(f, ms);
function fxSifirla() { FX.p.length = 0; FX.isin.length = 0; FX.simsek.length = 0; FX.flas = null; FX.sars = null; if (typeof darbeSifirla === 'function') darbeSifirla(); }
function parcacik(o) {
  FX.p.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, yas: 0, omur: .6, boy: 2, buyu: 0, renk: '#fff', sekil: 'daire', rot: 0, vr: 0, solma: 1 }, o));
}
function flas(renk, sure = 250, guc = .7) { FX.flas = { renk, t0: performance.now(), sure, guc }; }
function sars(guc = 3, sure = 300) { FX.sars = { guc, t0: performance.now(), sure }; }
function isin(k, h, renk, renk2, kalin = 4, sure = 500) { FX.isin.push({ k, h, renk, renk2, kalin, t0: performance.now(), sure }); }
function simsek(x1, y1, x2, y2, renk = '#fff470', sure = 350) { FX.simsek.push({ x1, y1, x2, y2, renk, t0: performance.now(), sure }); }
function ak(n, aralik, f) { for (let i = 0; i < n; i++) sonra(i * aralik, () => f(i)); }
// k'den h'ye mermi
function yolla(k, h, sure, o = {}) {
  const t = sure / 1000, dx = h.x - k.x, dy = h.y - k.y;
  parcacik(Object.assign({ x: k.x + rnd(-3, 3), y: k.y + rnd(-3, 3), vx: dx / t, vy: dy / t, omur: t, solma: 0 }, o));
}
function patla(h, n, renkler, hiz = 60, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = rnd(hiz * .4, hiz);
    parcacik(Object.assign({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, omur: rnd(.3, .6), renk: renkler[i % renkler.length], boy: rnd(1.5, 3) }, o));
  }
}
function vurusIzi(h, renk = '#ffffff', boy = 1) {
  parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 4 * boy, buyu: 60 * boy, omur: .28, renk });
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; parcacik({ x: h.x, y: h.y, vx: Math.cos(a) * 70 * boy, vy: Math.sin(a) * 70 * boy, sekil: 'yildiz', boy: 3 * boy, omur: .3, renk: i % 2 ? '#fff6a0' : renk }); }
}
const ALEV = ['#fff2a0', '#ffc23a', '#ff8c1a', '#e8501a'];
function alevP(x, y, vx, vy, omur = .5, boy = 3, renkSet) { parcacik({ x, y, vx, vy, omur, boy, buyu: -3, sekil: 'alev', renkSet }); }
const EJDER = ['#e0d8ff', '#a89aff', '#6a5ad8', '#3a2a8a'];

// Her efekt: (k = saldıran konumu, h = hedef konumu) -> süre (ms)
const EFEKT = {
  vurus: (k, h) => { sonra(80, () => { vurusIzi(h); sars(2, 150); }); return 420; },
  vurus2: (k, h) => { sonra(80, () => { vurusIzi(h, '#ffe0a0', 1.5); sars(4, 250); flas('#ffffff', 120, .4); }); return 520; },
  patlama: (k, h) => { sonra(100, () => { vurusIzi(h, '#ffb050', 2); patla(h, 20, ['#fff', '#ffd860', '#ff8c3a'], 110); sars(6, 400); flas('#fff', 200, .7); }); return 700; },
  pence: (k, h) => { ak(3, 90, i => parcacik({ x: h.x - 10 + i * 8, y: h.y - 12, vx: 20, vy: 60, sekil: 'cizgi', uzun: 16, aci: 1.1, boy: 2, omur: .25, renk: '#ffffff' })); sonra(250, () => sars(2, 120)); return 480; },
  isirik: (k, h) => { parcacik({ x: h.x, y: h.y - 16, vy: 60, sekil: 'dis', boy: 10, omur: .25, renk: '#fff' }); parcacik({ x: h.x, y: h.y + 16, vy: -60, sekil: 'dis', ters: 1, boy: 10, omur: .25, renk: '#fff' }); sonra(250, () => { vurusIzi(h); sars(3, 150); }); return 500; },
  hiz: (k, h) => { ak(8, 20, () => parcacik({ x: k.x, y: k.y + rnd(-10, 10), vx: (h.x - k.x) * 4, vy: (h.y - k.y) * 4, sekil: 'cizgi', uzun: 10, aci: Math.atan2(h.y - k.y, h.x - k.x), omur: .25, renk: '#ffffff' })); sonra(220, () => vurusIzi(h)); return 450; },
  sesdalga: (k, h) => { ak(4, 100, () => yolla(k, h, 400, { sekil: 'halka', boy: 4, buyu: 25, renk: '#ffd0a0', solma: 1 })); return 750; },
  guc: (k) => { ak(10, 50, () => parcacik({ x: k.x + rnd(-14, 14), y: k.y + 14, vy: -70, sekil: 'ok', boy: 4, omur: .55, renk: '#ff6a4a' })); flas('#ff4a3a', 200, .25); return 650; },
  kalkan: (k) => { parcacik({ x: k.x, y: k.y, sekil: 'halka', boy: 22, buyu: 4, omur: .6, renk: '#8ad8ff' }); ak(8, 50, () => parcacik({ x: k.x + rnd(-14, 14), y: k.y + 14, vy: -60, sekil: 'ok', boy: 4, omur: .5, renk: '#5ab0ff' })); return 650; },
  dans: (k) => { ak(14, 35, i => { const a = i / 14 * Math.PI * 4; parcacik({ x: k.x + Math.cos(a) * 18, y: k.y + 10 - i * 2, vx: -Math.sin(a) * 40, vy: -30, sekil: 'yaprak', renk: '#c8f0ff', boy: 3, omur: .5, vr: 10 }); }); return 650; },
  toz: (k, h) => { ak(14, 25, () => parcacik({ x: h.x + rnd(-20, 20), y: h.y + 14, vx: rnd(-25, 25), vy: rnd(-30, -5), boy: rnd(3, 6), buyu: 8, renk: '#c8a878', omur: .6 })); return 650; },
  nota: (k, h) => { ak(5, 90, i => yolla(k, h, 450, { sekil: 'nota', boy: 8, renk: ['#ff7ab8', '#7ab8ff', '#ffd84a'][i % 3], vy2: 1 })); return 800; },
  kivilcim: (k, h) => { ak(10, 30, () => yolla(k, h, 300, { sekil: 'alev', boy: 2.5, buyu: -1 })); sonra(330, () => { patla(h, 10, ALEV, 50, { sekil: 'alev' }); sars(2, 120); }); return 600; },
  alevdisi: (k, h) => { EFEKT.isirik(k, h); sonra(260, () => { for (let i = 0; i < 16; i++) alevP(h.x + rnd(-14, 14), h.y + rnd(-6, 12), rnd(-10, 10), rnd(-60, -30), .5, 3.5); flas('#ff8a3a', 150, .3); }); return 700; },
  alevtopu: (k, h) => {
    const t = .4; parcacik({ x: k.x, y: k.y, vx: (h.x - k.x) / t, vy: (h.y - k.y) / t, sekil: 'alev', boy: 7, omur: t, solma: 0 });
    ak(12, 30, () => sonra(0, () => { const p = FX.p.find(q => q.boy === 7 && q.sekil === 'alev'); if (p) alevP(p.x, p.y, rnd(-15, 15), rnd(-15, 15), .3, 3); }));
    sonra(400, () => { patla(h, 22, ALEV, 90, { sekil: 'alev' }); sars(4, 250); flas('#ff7a2a', 180, .4); }); return 800;
  },
  alevdalga: (k, h) => { ak(36, 18, () => alevP(h.x + rnd(-26, 26), h.y + 22, rnd(-8, 8), rnd(-110, -60), rnd(.4, .7), rnd(3, 5))); sonra(150, () => { flas('#ff6a1a', 350, .35); sars(3, 400); }); return 900; },
  cehennem: (k, h) => { ak(60, 14, () => alevP(h.x + rnd(-30, 30), h.y + 26, rnd(-12, 12), rnd(-160, -80), rnd(.5, .8), rnd(4, 7))); sonra(100, () => { flas('#ff3a0a', 600, .55); sars(7, 700); }); return 1150; },
  kabarcik: (k, h) => { ak(9, 45, () => yolla(k, h, 420, { sekil: 'kabarcik', boy: rnd(2.5, 4.5), renk: '#a8e0ff', dalga: rnd(3, 6) })); sonra(440, () => patla(h, 8, ['#d8f4ff', '#7ac4f4'], 50, { sekil: 'kabarcik', boy: 2 })); return 750; },
  sutopu: (k, h) => { yolla(k, h, 350, { sekil: 'kabarcik', boy: 8, renk: '#5ab0f0' }); sonra(360, () => { patla(h, 18, ['#d8f4ff', '#7ac4f4', '#3a8ad4'], 90, { ay: 160 }); sars(3, 200); }); return 700; },
  hortum: (k, h) => { isin(k, h, '#3a8ad4', '#bfe8ff', 6, 600); ak(14, 35, () => patla(h, 2, ['#d8f4ff', '#7ac4f4'], 70, { ay: 150 })); sonra(200, () => sars(3, 400)); return 800; },
  dalga: (k, h) => { const yon = h.x > k.x ? 1 : -1; ak(40, 15, i => parcacik({ x: yon > 0 ? -10 : 202, y: 120 - (i % 10) * 9 + rnd(-3, 3), vx: 330 * yon, vy: -10, boy: rnd(4, 7), renk: ['#3a8ad4', '#7ac4f4', '#e8f8ff'][i % 3], omur: .7, solma: 0 })); sonra(250, () => { flas('#3a8ad4', 400, .35); sars(4, 400); }); return 950; },
  tufan: (k, h) => { EFEKT.dalga(k, h); ak(40, 20, () => parcacik({ x: rnd(0, 192), y: -5, vx: -30, vy: 260, sekil: 'cizgi', uzun: 6, aci: 1.7, renk: '#a8d8ff', omur: .7 })); sonra(300, () => sars(7, 600)); return 1150; },
  yaprak: (k, h) => { ak(8, 45, () => yolla(k, h, 380, { sekil: 'yaprak', boy: 3, renk: Math.random() < .5 ? '#5ac04a' : '#8ad86a', vr: 14 })); sonra(420, () => vurusIzi(h, '#c8f0a0')); return 700; },
  sarmasik: (k, h) => { ak(2, 180, i => parcacik({ x: h.x - 18 + i * 36, y: h.y - 14, vx: i ? -90 : 90, vy: 60, sekil: 'cizgi', uzun: 22, aci: i ? 2.2 : .9, boy: 3, renk: '#3a9a34', omur: .25 })); ak(2, 180, () => sonra(150, () => { vurusIzi(h, '#a8e080'); sars(2, 120); })); return 650; },
  diken: (k, h) => { ak(6, 50, () => yolla(k, h, 300, { sekil: 'cizgi', uzun: 6, aci: Math.atan2(h.y - k.y, h.x - k.x), boy: 1.5, renk: '#b85ad8' })); sonra(350, () => patla(h, 8, ['#c87ae8', '#8a3aa8'], 50)); return 650; },
  emme: (k, h) => { sonra(50, () => vurusIzi(h, '#a8e080')); ak(10, 50, () => sonra(200, () => yolla(h, k, 450, { boy: 3, renk: '#7aec6a', sekil: 'yildiz' }))); return 1000; },
  spor: (k, h) => { ak(24, 25, i => parcacik({ x: h.x + rnd(-22, 22), y: h.y - 30, vx: rnd(-10, 10), vy: rnd(30, 55), boy: rnd(1.5, 2.5), renk: i % 2 ? '#bfe8ff' : '#fff0a0', omur: .9 })); return 950; },
  zehirtozu: (k, h) => { ak(24, 25, i => parcacik({ x: h.x + rnd(-22, 22), y: h.y - 30, vx: rnd(-10, 10), vy: rnd(30, 55), boy: rnd(1.5, 2.5), renk: i % 2 ? '#c87ae8' : '#8a3aa8', omur: .9 })); return 950; },
  orman: (k, h) => { ak(30, 20, i => { const a = i / 30 * Math.PI * 4; parcacik({ x: h.x + Math.cos(a) * 28, y: h.y + Math.sin(a) * 18, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 40, sekil: 'yaprak', boy: 3, vr: 12, renk: i % 2 ? '#3a9a34' : '#8ad86a', omur: .5 }); }); sonra(500, () => { flas('#5ac04a', 250, .35); sars(4, 300); vurusIzi(h, '#c8f0a0', 1.4); }); return 950; },
  gunes: (k, h) => { ak(20, 25, () => { const a = Math.random() * 6.28; parcacik({ x: k.x + Math.cos(a) * 30, y: k.y + Math.sin(a) * 30, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 60, boy: 2, renk: '#fff8c0', sekil: 'yildiz', omur: .5 }); }); sonra(550, () => { isin(k, h, '#fff4a0', '#ffffff', 9, 450); flas('#ffffff', 350, .6); sars(5, 400); }); return 1200; },
  esinti: (k, h) => { ak(10, 40, i => { const a = i * .9; parcacik({ x: h.x + Math.cos(a) * 18, y: h.y + Math.sin(a) * 10, vx: -Math.sin(a) * 90, vy: Math.cos(a) * 50, sekil: 'hilal', boy: 5, renk: '#e8f8ff', omur: .35, rot: a }); }); sonra(300, () => sars(2, 150)); return 650; },
  kanat: (k, h) => { ak(2, 150, i => parcacik({ x: h.x + (i ? 14 : -14), y: h.y - 16, vx: i ? -100 : 100, vy: 90, sekil: 'cizgi', uzun: 20, aci: i ? 2.3 : .85, boy: 3, renk: '#ffffff', omur: .25 })); sonra(320, () => { patla(h, 8, ['#ffffff', '#d8e8f8'], 60, { sekil: 'yaprak', vr: 8, ay: 40 }); sars(3, 150); }); return 650; },
  havakesici: (k, h) => { ak(3, 90, () => yolla(k, h, 300, { sekil: 'hilal', boy: 8, renk: '#e0f4ff', rot: Math.atan2(h.y - k.y, h.x - k.x) })); sonra(450, () => { vurusIzi(h, '#c8ecff'); sars(3, 180); }); return 700; },
  kasirga: (k, h) => { ak(60, 14, i => { const a = i * .5; parcacik({ x: h.x + Math.cos(a) * (8 + i * .3), y: h.y + 24 - i * .9, vx: -Math.sin(a) * 80, vy: -40, sekil: 'hilal', boy: 4, rot: a, renk: i % 3 ? '#e8f8ff' : '#a8d0e8', omur: .45 }); }); sonra(200, () => sars(5, 700)); return 1100; },
  cakil: (k, h) => { ak(5, 60, () => yolla(k, h, 320, { sekil: 'kaya', boy: rnd(2, 3.5), renk: '#9a8a78', vr: 10 })); sonra(380, () => { patla(h, 8, ['#c8b8a0', '#8a7a68'], 50, { sekil: 'kare', boy: 1.5 }); sars(2, 150); }); return 700; },
  kaya: (k, h) => { ak(4, 110, i => parcacik({ x: h.x + rnd(-14, 14), y: -10, vy: (h.y + 10) / .3, sekil: 'kaya', boy: rnd(5, 7), renk: '#8a7a68', vr: 6, omur: .3, solma: 0 })); ak(4, 110, () => sonra(300, () => { patla({ x: h.x + rnd(-10, 10), y: h.y + 8 }, 6, ['#c8b8a0', '#6a5a48'], 50, { sekil: 'kare' }); sars(3, 120); })); return 900; },
  heyelan: (k, h) => { ak(12, 60, () => parcacik({ x: h.x + rnd(-26, 26), y: -10, vy: 330, sekil: 'kaya', boy: rnd(5, 9), renk: Math.random() < .5 ? '#8a7a68' : '#6a5a48', vr: 6, omur: (h.y + 20) / 330, solma: 0 })); sonra(250, () => sars(6, 700)); ak(6, 100, () => sonra(300, () => patla({ x: h.x + rnd(-14, 14), y: h.y + 10 }, 5, ['#c8b8a0', '#6a5a48'], 60, { sekil: 'kare' }))); return 1100; },
  deprem: (k, h) => { sars(9, 900); ak(30, 25, () => parcacik({ x: rnd(0, 192), y: rnd(70, 150), vx: rnd(-20, 20), vy: rnd(-60, -20), ay: 140, boy: rnd(2, 4), renk: '#a8906a', sekil: 'kare', omur: .6 })); flas('#a8906a', 500, .25); return 1050; },
  sok: (k, h) => { ak(6, 60, () => { const x = h.x + rnd(-16, 16), y = h.y + rnd(-14, 14); simsek(x, y - 8, x + rnd(-6, 6), y + 8, '#fff470', 160); }); sonra(100, () => flas('#fff470', 120, .3)); return 550; },
  voltopu: (k, h) => { yolla(k, h, 380, { boy: 6, renk: '#fff470', sekil: 'daire', parlak: 1 }); ak(10, 35, i => { const t = i * 35 / 380; simsek(k.x + (h.x - k.x) * t, k.y + (h.y - k.y) * t - 6, k.x + (h.x - k.x) * t + rnd(-6, 6), k.y + (h.y - k.y) * t + 6, '#fff8b0', 120); }); sonra(400, () => { patla(h, 14, ['#fff470', '#ffffff'], 80, { sekil: 'yildiz' }); flas('#fff470', 150, .4); sars(3, 200); }); return 750; },
  sokdalga: (k, h) => { ak(4, 90, () => yolla(k, h, 380, { sekil: 'halka', boy: 4, buyu: 22, renk: '#fff470', solma: 1 })); sonra(420, () => EFEKT.sok(k, h)); return 900; },
  simsek: (k, h) => { sonra(100, () => { simsek(h.x + rnd(-6, 6), -5, h.x, h.y, '#fff8a0', 450); flas('#ffffff', 220, .7); sars(5, 350); patla(h, 14, ['#fff470', '#ffffff'], 90, { sekil: 'yildiz' }); }); return 750; },
  yildirim: (k, h) => { ak(3, 160, i => { simsek(h.x + (i - 1) * 12, -5, h.x + (i - 1) * 4, h.y, '#fff8a0', 400); flas(i % 2 ? '#ffffff' : '#fff470', 160, .7); sars(6, 300); }); sonra(450, () => patla(h, 20, ['#fff470', '#ffffff'], 110, { sekil: 'yildiz' })); return 1000; },
  buzruzgar: (k, h) => { ak(20, 25, () => yolla(k, h, 420, { sekil: 'kar', boy: rnd(2, 3.5), renk: '#e8f8ff', vr: 6 })); sonra(450, () => flas('#bfe8ff', 200, .3)); return 800; },
  sarkit: (k, h) => { ak(5, 70, () => yolla(k, h, 300, { sekil: 'sarkit', boy: 6, renk: '#bfefff', aci: Math.atan2(h.y - k.y, h.x - k.x) })); sonra(400, () => { patla(h, 10, ['#ffffff', '#bfefff'], 60, { sekil: 'kar' }); sars(3, 150); }); return 700; },
  buzisini: (k, h) => { isin(k, h, '#7ad8f8', '#ffffff', 5, 500); sonra(300, () => { ak(10, 30, () => parcacik({ x: h.x + rnd(-16, 16), y: h.y + rnd(-14, 14), sekil: 'sarkit', boy: 5, aci: -1.57, renk: '#d8f8ff', omur: .6 })); flas('#bfefff', 300, .4); }); return 900; },
  tipi: (k, h) => { const yon = h.x > k.x ? 1 : -1; ak(70, 12, () => parcacik({ x: yon > 0 ? -5 : 197, y: rnd(0, 150), vx: rnd(200, 300) * yon, vy: rnd(20, 60), sekil: 'kar', boy: rnd(2, 4), vr: 8, renk: '#ffffff', omur: 1, solma: 0 })); sonra(200, () => { flas('#ffffff', 600, .55); sars(4, 600); }); return 1100; },
  dokunus: (k, h) => { ak(6, 50, i => { const a = i / 6 * 6.28; parcacik({ x: h.x + Math.cos(a) * 20, y: h.y + Math.sin(a) * 16, vx: -Math.cos(a) * 50, vy: -Math.sin(a) * 40, boy: 3.5, renk: '#b88ae8', omur: .45 }); }); sonra(350, () => { flas('#7a5aa8', 180, .35); sars(2, 150); }); return 650; },
  golgetopu: (k, h) => { yolla(k, h, 420, { boy: 7, renk: '#3a1a5a', sekil: 'daire', kenarR: '#b88ae8' }); sonra(430, () => { patla(h, 16, ['#7a5aa8', '#3a1a5a', '#c8a8ff'], 80); flas('#3a1a5a', 220, .45); sars(4, 250); }); return 800; },
  kabus: (k, h) => { ak(16, 40, i => { const a = i * .8; parcacik({ x: h.x + Math.cos(a) * 16, y: h.y + Math.sin(a) * 12, vx: -Math.sin(a) * 50, vy: Math.cos(a) * 40, boy: 3, renk: i % 2 ? '#3a1a5a' : '#8a5ac8', omur: .5 }); }); sonra(200, () => flas('#2a0a3a', 500, .5)); return 900; },
  ruhfirtina: (k, h) => { ak(40, 20, i => { const a = i * .6; parcacik({ x: h.x + Math.cos(a) * 34, y: h.y + Math.sin(a) * 26, vx: -Math.cos(a) * 80, vy: -Math.sin(a) * 60, boy: 4, renk: ['#b88ae8', '#3a1a5a', '#ffffff'][i % 3], omur: .45 }); }); sonra(300, () => { flas('#3a1a5a', 600, .55); sars(6, 600); }); return 1150; },
  ejdernefes: (k, h) => { ak(24, 20, () => yolla(k, { x: h.x + rnd(-10, 10), y: h.y + rnd(-10, 10) }, 380, { sekil: 'alev', boy: rnd(3, 5), renkSet: EJDER })); sonra(420, () => { flas('#6a5ad8', 200, .4); sars(3, 200); }); return 850; },
  ejderpence: (k, h) => { ak(3, 80, i => parcacik({ x: h.x - 14 + i * 10, y: h.y - 16, vx: 30, vy: 80, sekil: 'cizgi', uzun: 22, aci: 1.15, boy: 3, omur: .3, renk: '#a89aff' })); sonra(280, () => { vurusIzi(h, '#a89aff', 1.3); sars(4, 200); }); return 650; },
  ejderofke: (k, h) => { ak(60, 14, () => alevP(h.x + rnd(-30, 30), h.y + 24, rnd(-14, 14), rnd(-150, -80), rnd(.5, .8), rnd(4, 7), EJDER)); sonra(100, () => { flas('#5a4ad8', 650, .55); sars(8, 750); }); return 1200; },
  kristal: (k, h) => { const renk = ['#ff7a7a', '#ffd84a', '#7aec6a', '#7ad8f8', '#a87aff']; renk.forEach((r, i) => sonra(i * 70, () => isin(k, { x: h.x + (i - 2) * 6, y: h.y + (i - 2) * 3 }, r, '#ffffff', 3, 500))); sonra(400, () => { patla(h, 24, renk, 100, { sekil: 'yildiz' }); flas('#ffffff', 300, .6); sars(5, 350); }); return 1000; },
  // durum efektleri
  d_yanik: (k, h) => { for (let i = 0; i < 12; i++) alevP(h.x + rnd(-14, 14), h.y + rnd(0, 14), 0, rnd(-50, -20), .5, 3); return 500; },
  d_felc: (k, h) => EFEKT.sok(k, h),
  d_donma: (k, h) => { patla(h, 14, ['#ffffff', '#bfefff'], 50, { sekil: 'kar' }); flas('#bfefff', 300, .35); return 550; },
  d_uyku: (k, h) => { ak(3, 160, i => parcacik({ x: h.x + 8 + i * 4, y: h.y - 8, vx: 15, vy: -25, sekil: 'z', boy: 6 + i * 2, renk: '#ffffff', omur: .8 })); return 800; },
  d_zehir: (k, h) => { ak(10, 40, () => parcacik({ x: h.x + rnd(-14, 14), y: h.y + rnd(0, 12), vy: -30, sekil: 'kabarcik', boy: rnd(2, 3.5), renk: '#c87ae8', omur: .6 })); return 600; },
  // ---- Ruh
  zihin: (k, h) => { ak(5, 80, i => yolla(k, h, 380, { sekil: 'halka', boy: 3, buyu: 22, renk: i % 2 ? '#ff8ac8' : '#e85aa8', solma: 1 })); sonra(420, () => { flas('#ff5ab0', 200, .3); sars(2, 200); }); return 800; },
  odak: (k) => { ak(3, 120, i => parcacik({ x: k.x, y: k.y, sekil: 'halka', boy: 26 - i * 6, buyu: -40, omur: .5, renk: '#ff8ac8' })); ak(8, 50, () => parcacik({ x: k.x + rnd(-12, 12), y: k.y + 12, vy: -60, sekil: 'yildiz', boy: 3, omur: .5, renk: '#ffd0f0' })); return 750; },
  kehanet: (k, h) => { ak(6, 60, i => { const a = i / 6 * 6.28; parcacik({ x: h.x + Math.cos(a) * 24, y: h.y + Math.sin(a) * 20 - 6, vx: -Math.cos(a) * 20, vy: -Math.sin(a) * 16, sekil: 'yildiz', boy: 4, omur: .6, renk: '#ffb8e8' }); }); sonra(380, () => { parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 4, buyu: 90, omur: .35, renk: '#ff5ab0' }); flas('#ff7ac8', 300, .5); sars(5, 350); }); return 950; },
  // ---- Hayalet
  lanet: (k, h) => { ak(12, 40, i => parcacik({ x: h.x + rnd(-18, 18), y: h.y + 18, vy: rnd(-50, -25), sekil: 'hilal', rot: rnd(0, 6), vr: 4, boy: 3.5, omur: .6, renk: i % 2 ? '#8a5ad8' : '#3a1a5a' })); sonra(250, () => flas('#1a0a2a', 400, .55)); return 850; },
  ruhemme: (k, h) => { sonra(50, () => vurusIzi(h, '#b88ae8')); ak(10, 50, () => sonra(200, () => yolla(h, k, 450, { boy: 3, renk: '#c8a8ff', sekil: 'daire', kenarR: '#5a3a8a' }))); return 1000; },
  ciglik: (k, h) => { ak(6, 70, i => yolla(k, h, 380, { sekil: 'halka', boy: 4, buyu: 30, renk: i % 2 ? '#c8a8ff' : '#7a5ab8', solma: 1 })); sonra(400, () => { sars(6, 450); flas('#5a3a8a', 300, .4); }); return 900; },
  otealem: (k, h) => {
    parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 30, buyu: -50, omur: .5, renk: '#7a5ab8' });
    ak(30, 22, i => { const a = i * .7; parcacik({ x: h.x + Math.cos(a) * 32, y: h.y + Math.sin(a) * 24, vx: -Math.cos(a) * 70, vy: -Math.sin(a) * 52, boy: 3.5, renk: ['#c8a8ff', '#2a0a3a', '#ffffff'][i % 3], omur: .45 }); });
    sonra(450, () => { patla(h, 20, ['#b88ae8', '#3a1a5a', '#ffffff'], 110); flas('#0a0018', 500, .7); sars(7, 600); }); return 1200;
  },
  // ---- Karanlık
  sinsi: (k, h) => { flas('#000000', 120, .4); sonra(120, () => { parcacik({ x: h.x - 12, y: h.y - 10, vx: 160, vy: 120, sekil: 'cizgi', uzun: 20, aci: .65, boy: 2, omur: .2, renk: '#e8e0f0' }); sars(2, 150); }); return 500; },
  tehdit: (k, h) => { ak(4, 90, () => yolla(k, h, 350, { sekil: 'halka', boy: 4, buyu: 25, renk: '#6a4a7a', solma: 1 })); sonra(200, () => flas('#2a1a2a', 300, .4)); return 700; },
  karapence: (k, h) => { flas('#1a0a1a', 150, .4); ak(3, 80, i => parcacik({ x: h.x - 12 + i * 8, y: h.y - 14, vx: 24, vy: 70, sekil: 'cizgi', uzun: 18, aci: 1.1, boy: 2.5, omur: .28, renk: i % 2 ? '#8a3a6a' : '#1a0a1a' })); sonra(260, () => { sars(3, 160); vurusIzi(h, '#6a3a6a'); }); return 600; },
  gecebicagi: (k, h) => { flas('#000000', 200, .55); sonra(150, () => { for (const a of [.7, -.7]) parcacik({ x: h.x - Math.cos(a) * 20, y: h.y - Math.sin(a) * 20, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, sekil: 'cizgi', uzun: 26, aci: a, boy: 2.5, omur: .2, renk: '#d8c8f0' }); sars(4, 200); }); sonra(330, () => patla(h, 10, ['#3a2a4a', '#d8c8f0'], 70)); return 750; },
  karadelik: (k, h) => {
    ak(40, 18, i => { const a = rnd(0, 6.28), r = rnd(26, 40); parcacik({ x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * .8, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 1.8, boy: rnd(1.5, 3), renk: i % 3 ? '#4a2a5a' : '#d8a8ff', omur: .45 }); });
    parcacik({ x: h.x, y: h.y, sekil: 'daire', boy: 2, buyu: 22, omur: .8, renk: '#05000a', kenarR: '#8a5ab8', solma: 0 });
    sonra(200, () => flas('#000000', 700, .6)); sonra(800, () => { patla(h, 18, ['#8a5ab8', '#ffffff', '#2a0a3a'], 120); sars(8, 500); }); return 1300;
  },
  // ---- Zehir
  zehirigne: (k, h) => { ak(4, 60, () => yolla(k, h, 260, { sekil: 'cizgi', uzun: 8, aci: Math.atan2(h.y - k.y, h.x - k.x), boy: 1.6, renk: '#c87ae8' })); sonra(300, () => patla(h, 8, ['#a048b8', '#e0a8ff'], 40, { sekil: 'kabarcik' })); return 650; },
  asit: (k, h) => { ak(6, 50, () => yolla(k, h, 380, { sekil: 'kabarcik', boy: rnd(3, 5), renk: '#b8e84a' })); sonra(400, () => { ak(14, 25, () => parcacik({ x: h.x + rnd(-14, 14), y: h.y + rnd(-10, 6), vy: rnd(20, 60), boy: rnd(1.5, 3), renk: ['#9ad83a', '#a048b8'][rnd(0, 2) | 0], omur: .5 })); sars(2, 200); }); return 850; },
  zehirseli: (k, h) => { ak(40, 16, i => parcacik({ x: h.x + rnd(-30, 30), y: h.y + 24, vx: rnd(-10, 10), vy: rnd(-120, -60), sekil: i % 3 ? 'kabarcik' : 'daire', boy: rnd(2, 5), renk: ['#a048b8', '#c87ae8', '#6a2a8a'][i % 3], omur: rnd(.4, .7) })); sonra(150, () => { flas('#6a2a8a', 400, .4); sars(5, 450); }); return 1000; },
  // ---- Metal
  metalpence: (k, h) => { ak(3, 80, i => parcacik({ x: h.x - 10 + i * 8, y: h.y - 12, vx: 20, vy: 60, sekil: 'cizgi', uzun: 16, aci: 1.1, boy: 2.4, omur: .25, renk: i % 2 ? '#e8f0ff' : '#8a9ab0' })); sonra(250, () => { patla(h, 6, ['#ffffff', '#c8d8e8'], 60, { sekil: 'yildiz' }); sars(2, 120); }); return 520; },
  celikzirh: (k) => { parcacik({ x: k.x, y: k.y, sekil: 'halka', boy: 24, buyu: -6, omur: .6, renk: '#c8d8e8' }); ak(6, 70, i => parcacik({ x: k.x + (i - 2.5) * 6, y: k.y - 14, sekil: 'yildiz', boy: 3, omur: .4, renk: '#ffffff' })); flas('#d8e8ff', 200, .3); return 700; },
  celikkanat: (k, h) => { for (const s of [-1, 1]) parcacik({ x: h.x + s * 22, y: h.y - 14, vx: -s * 120, vy: 80, sekil: 'cizgi', uzun: 22, aci: s > 0 ? 2.5 : .6, boy: 3, omur: .25, renk: '#d8e4f4' }); sonra(220, () => { vurusIzi(h, '#c8d8e8', 1.2); sars(3, 200); }); return 600; },
  demirkuyruk: (k, h) => { parcacik({ x: h.x + 26, y: h.y - 20, vx: -150, vy: 110, sekil: 'kaya', boy: 6, vr: 12, omur: .2, renk: '#8a9ab0' }); sonra(200, () => { vurusIzi(h, '#e8f0ff', 1.6); sars(5, 300); flas('#ffffff', 150, .5); }); return 650; },
  metalpatlama: (k, h) => { isin(k, h, '#c8d8e8', '#ffffff', 6, 600); sonra(350, () => { patla(h, 26, ['#ffffff', '#c8d8e8', '#8a9ab0'], 130, { sekil: 'yildiz' }); flas('#ffffff', 300, .7); sars(7, 500); }); return 1000; },
  // ---- Peri
  perituzu: (k, h) => { ak(12, 30, i => yolla(k, h, 380, { sekil: 'yildiz', boy: 2.5, renk: ['#ffb8e8', '#ffffff', '#f07ac0'][i % 3] })); sonra(400, () => patla(h, 10, ['#ffd0f0', '#ffffff'], 50, { sekil: 'yildiz' })); return 800; },
  buyulu: (k, h) => { ak(5, 80, () => yolla(k, h, 450, { sekil: 'nota', boy: 9, renk: '#ff7ab8' })); sonra(480, () => { ak(6, 40, () => parcacik({ x: h.x + rnd(-12, 12), y: h.y + rnd(-10, 6), vy: -40, sekil: 'yildiz', boy: 3, omur: .5, renk: '#ffd0f0' })); flas('#ffc0e8', 250, .35); }); return 900; },
  parilti: (k, h) => { sonra(80, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; parcacik({ x: h.x, y: h.y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, sekil: 'yildiz', boy: 4, omur: .4, renk: i % 2 ? '#ffffff' : '#f07ac0' }); } flas('#ffe0f4', 220, .5); sars(2, 150); }); return 600; },
  ayisigi: (k, h) => { parcacik({ x: h.x + 20, y: h.y - 40, sekil: 'daire', boy: 7, omur: .8, renk: '#fff8d8', parlak: 1, solma: 0 }); sonra(250, () => isin({ x: h.x + 20, y: h.y - 40 }, h, '#fff0c0', '#ffffff', 5, 500)); sonra(550, () => { patla(h, 16, ['#fff8d8', '#f07ac0', '#ffffff'], 90, { sekil: 'yildiz' }); flas('#fff0f8', 300, .55); sars(4, 300); }); return 1050; },
  yildizyagmuru: (k, h) => { ak(24, 30, i => parcacik({ x: h.x + rnd(-30, 30) - 30, y: h.y - 60, vx: 140, vy: 220, sekil: 'yildiz', boy: rnd(3, 5), omur: .3, renk: ['#ffe88a', '#ffffff', '#f07ac0'][i % 3] })); sonra(450, () => { patla(h, 22, ['#ffe88a', '#f07ac0', '#ffffff'], 120, { sekil: 'yildiz' }); flas('#ffffff', 350, .6); sars(6, 500); }); return 1150; },
  anka: (k, h) => { ak(50, 14, i => alevP(h.x + rnd(-30, 30), h.y + 24, rnd(-14, 14), rnd(-170, -90), rnd(.5, .8), rnd(4, 7), i % 2 ? ['#e8fff0', '#5ae8a0', '#20a870', '#0a6a5a'] : ALEV)); sonra(150, () => { flas('#3ae8a0', 600, .5); sars(8, 700); }); return 1200; }
};

function fxGuncelle(dt) {
  if (typeof DARBE !== 'undefined' && performance.now() < DARBE.donma) return;
  const s = dt / 1000;
  for (let i = FX.p.length - 1; i >= 0; i--) {
    const p = FX.p[i]; p.yas += s;
    if (p.yas >= p.omur) { FX.p.splice(i, 1); continue; }
    p.vx += p.ax * s; p.vy += p.ay * s; p.x += p.vx * s; p.y += p.vy * s; p.rot += p.vr * s; p.boy = Math.max(.3, p.boy + p.buyu * s);
    if (p.dalga) p.y += Math.sin(p.yas * 20) * p.dalga * s * 6;
  }
}
function simsekYol(g, x1, y1, x2, y2, renk, kalin) {
  g.strokeStyle = renk; g.lineWidth = kalin; g.beginPath(); g.moveTo(x1, y1);
  const n = 7; for (let i = 1; i < n; i++) { const t = i / n; g.lineTo(x1 + (x2 - x1) * t + rnd(-6, 6), y1 + (y2 - y1) * t + rnd(-3, 3)); }
  g.lineTo(x2, y2); g.stroke();
}
function fxCiz(g, now) {
  for (const b of FX.isin) {
    const k = (now - b.t0) / b.sure; if (k > 1) continue;
    const u = Math.min(1, k * 3), a = 1 - Math.max(0, (k - .7) / .3);
    g.globalAlpha = a; g.lineCap = 'round';
    const ex = b.k.x + (b.h.x - b.k.x) * u, ey = b.k.y + (b.h.y - b.k.y) * u;
    g.strokeStyle = b.renk; g.lineWidth = b.kalin + Math.sin(now / 30); g.beginPath(); g.moveTo(b.k.x, b.k.y); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = b.renk2; g.lineWidth = b.kalin * .4; g.stroke(); g.globalAlpha = 1;
  }
  FX.isin = FX.isin.filter(b => now - b.t0 < b.sure);
  for (const s of FX.simsek) {
    const k = (now - s.t0) / s.sure; if (k > 1) continue;
    g.globalAlpha = 1 - k; simsekYol(g, s.x1, s.y1, s.x2, s.y2, s.renk, 3); simsekYol(g, s.x1, s.y1, s.x2, s.y2, '#ffffff', 1); g.globalAlpha = 1;
  }
  FX.simsek = FX.simsek.filter(s => now - s.t0 < s.sure);
  for (const p of FX.p) {
    const k = p.yas / p.omur;
    g.globalAlpha = p.solma ? Math.max(0, 1 - k) : 1;
    const x = Math.round(p.x), y = Math.round(p.y), b = p.boy;
    switch (p.sekil) {
      case 'daire': if (p.parlak) elips(g, x, y, b + 2, b + 2, 'rgba(255,255,200,.35)'); if (p.kenarR) elips(g, x, y, b + 1, b + 1, p.kenarR); elips(g, x, y, b, b, p.renk); break;
      case 'kare': R(g, x - b / 2, y - b / 2, b, b, p.renk); break;
      case 'darbe': { const n = 10, pts = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + p.yas * 3, r = i % 2 ? b * .42 : b * (i % 4 === 0 ? 1.15 : .9); pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } cokgen(g, pts, p.renk); const ic = []; for (let i = 0; i < pts.length; i += 2) ic.push(x + (pts[i] - x) * .55, y + (pts[i + 1] - y) * .55); cokgen(g, ic, '#ffffff'); break; }
      case 'halka': g.strokeStyle = p.renk; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, b, 0, Math.PI * 2); g.stroke(); break;
      case 'yildiz': R(g, x - b, y - .5, b * 2, 1, p.renk); R(g, x - .5, y - b, 1, b * 2, p.renk); R(g, x - 1, y - 1, 2, 2, '#ffffff'); break;
      case 'cizgi': { const u = (p.uzun || 10) * Math.min(1, k * 3); g.strokeStyle = p.renk; g.lineWidth = p.boy; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(p.aci || 0) * u, y + Math.sin(p.aci || 0) * u); g.stroke(); break; }
      case 'yaprak': g.save(); g.translate(x, y); g.rotate(p.rot); elips(g, 0, 0, b, b * .5, p.renk); R(g, -b, -.3, b * 2, .6, koyu(p.renk, .7)); g.restore(); break;
      case 'kar': g.save(); g.translate(x, y); g.rotate(p.rot); R(g, -b, -.5, b * 2, 1, p.renk); R(g, -.5, -b, 1, b * 2, p.renk); g.rotate(.785); R(g, -b * .7, -.5, b * 1.4, 1, p.renk); R(g, -.5, -b * .7, 1, b * 1.4, p.renk); g.restore(); break;
      case 'kaya': g.save(); g.translate(x, y); g.rotate(p.rot); cokgen(g, [-b, b * .4, -b * .6, -b * .8, b * .5, -b, b, b * .2, b * .3, b], p.renk); cokgen(g, [-b * .6, -b * .8, b * .5, -b, 0, -b * .2], acik(p.renk, .3)); g.restore(); break;
      case 'alev': { const set = p.renkSet || ALEV, c = set[Math.min(set.length - 1, Math.floor(k * set.length))]; elips(g, x, y, b, b * 1.3, c); if (k < .4) elips(g, x, y + b * .2, b * .5, b * .6, set[0]); break; }
      case 'kabarcik': g.strokeStyle = p.renk; g.lineWidth = 1; g.beginPath(); g.arc(x, y, b, 0, Math.PI * 2); g.stroke(); R(g, x - b * .5, y - b * .5, 1, 1, '#ffffff'); break;
      case 'hilal': g.save(); g.translate(x, y); g.rotate(p.rot || 0); g.strokeStyle = p.renk; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, b, -1.2, 1.2); g.stroke(); g.restore(); break;
      case 'ok': cokgen(g, [x, y - b, x - b, y, x - b * .4, y, x - b * .4, y + b, x + b * .4, y + b, x + b * .4, y, x + b, y], p.renk); break;
      case 'dis': cokgen(g, p.ters ? [x - b, y, x + b, y, x + b * .6, y - b * .4, x + b * .3, y - b * .1, x, y - b * .5, x - b * .3, y - b * .1, x - b * .6, y - b * .4] : [x - b, y, x + b, y, x + b * .6, y + b * .4, x + b * .3, y + b * .1, x, y + b * .5, x - b * .3, y + b * .1, x - b * .6, y + b * .4], p.renk); break;
      case 'sarkit': g.save(); g.translate(x, y); g.rotate(p.aci || 0); cokgen(g, [b, 0, -b, -b * .4, -b, b * .4], p.renk); R(g, -b, -.5, b, 1, '#ffffff'); g.restore(); break;
      case 'nota': g.font = `bold ${b}px sans-serif`; g.fillStyle = p.renk; g.textAlign = 'center'; g.fillText('♪', x, y); break;
      case 'z': g.font = `bold ${b}px sans-serif`; g.fillStyle = p.renk; g.strokeStyle = '#2a2a4a'; g.lineWidth = 1; g.textAlign = 'center'; g.strokeText('Z', x, y); g.fillText('Z', x, y); break;
    }
  }
  g.globalAlpha = 1;
}
function sarsOfset(now) {
  const s = FX.sars; if (!s) return [0, 0];
  const k = (now - s.t0) / s.sure; if (k > 1) { FX.sars = null; return [0, 0]; }
  const a = s.guc * (1 - k); return [Math.round(rnd(-a, a)), Math.round(rnd(-a, a))];
}
function flasCiz(g, now) {
  const f = FX.flas; if (!f) return;
  const k = (now - f.t0) / f.sure; if (k > 1) { FX.flas = null; return; }
  g.globalAlpha = f.guc * (1 - k); R(g, -OX - 160, -OY - 160, LW + 320, LH + 320, f.renk); g.globalAlpha = 1;
}

// =====================================================================
//  v5 — belirgin vuruşlar: duraksama (hit-stop), beyaz parlama, geri
//  savrulma, darbe yıldızı, kıvılcımlar ve uçuşan hasar sayıları
// =====================================================================
const DARBE = { donma: 0, yazilar: [], beyaz: null, itme: null };
function darbeSifirla() { DARBE.donma = 0; DARBE.yazilar.length = 0; DARBE.beyaz = null; DARBE.itme = null; }
function vurusDarbesi(hk, h, oran, etki, kritik, renk = '#ffffff') {
  const now = performance.now(), guc = Math.min(1, oran * 2.2), buyuk = kritik || etki > 1;
  DARBE.donma = now + 70 + guc * 70 + (buyuk ? 70 : 0);
  DARBE.beyaz = { kim: hk, t0: now, sure: 120 + guc * 60 };
  DARBE.itme = { kim: hk, t0: now, sure: 340, guc: 6 + guc * 9 + (buyuk ? 3 : 0) };
  parcacik({ x: h.x, y: h.y, sekil: 'darbe', boy: 7 + guc * 4, buyu: 90 + guc * 90, omur: .2, renk, solma: 1 });
  parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 5, buyu: 130 + guc * 80, omur: .3, renk: '#ffffff' });
  if (buyuk) parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 3, buyu: 200, omur: .36, renk: kritik ? '#ffd23a' : '#ff7a3a' });
  const n = 8 + Math.round(guc * 6);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + rnd(-.15, .15), v = rnd(130, 210) * (1 + guc * .4);
    parcacik({ x: h.x + Math.cos(a) * 6, y: h.y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sekil: 'cizgi', uzun: 9 + guc * 10, aci: a, boy: 1.6 + guc, omur: .2, renk: i % 2 ? '#ffffff' : renk });
  }
  patla(h, 8 + Math.round(guc * 14), ['#ffffff', '#fff6a0', renk], 120 + guc * 80, { ay: 220, boy: 1.6 });
  sars(3 + guc * 6 + (buyuk ? 3 : 0), 240 + guc * 220);
  flas(buyuk ? '#fff4d0' : '#ffffff', 100, .3 + (buyuk ? .25 : 0) + guc * .15);
}
function darbeYazi(m, x, y, renk, boy = 1, gecikme = 0) { x = Math.max(34, Math.min(158, x)); DARBE.yazilar.push({ m, x, y, renk, boy, t0: performance.now() + gecikme, sure: 950 }); }
function darbeYazilariCiz(g, now) {
  DARBE.yazilar = DARBE.yazilar.filter(y => now - y.t0 < y.sure);
  for (const y of DARBE.yazilar) {
    const t = now - y.t0; if (t < 0) continue;
    const k = t / y.sure, pop = t < 110 ? 1 + (1 - t / 110) * .8 : 1, yuk = -Math.min(1, t / 400) * 12 - k * 4;
    const boy = 9 * y.boy * pop;
    g.globalAlpha = k > .75 ? (1 - k) / .25 : 1;
    g.font = `900 ${boy}px system-ui, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round';
    g.strokeStyle = '#1a1028'; g.lineWidth = boy / 3.2; g.strokeText(y.m, y.x, y.y + yuk);
    g.fillStyle = y.renk; g.fillText(y.m, y.x, y.y + yuk);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText(y.m, y.x, y.y + yuk - boy * .08);
    g.fillStyle = y.renk; g.save(); g.beginPath(); g.rect(y.x - 60, y.y + yuk - boy * .25, 120, boy); g.clip(); g.fillText(y.m, y.x, y.y + yuk); g.restore();
    g.globalAlpha = 1;
  }
}
const BEYAZ_ON = new WeakMap();
function beyazSiluet(img) {
  let c = BEYAZ_ON.get(img); if (c) return c;
  c = tuval(img.width, img.height); const x = c.getContext('2d');
  x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
  BEYAZ_ON.set(img, c); return c;
}
function darbeOfset(kim, now) {
  const t = DARBE.itme; if (!t || t.kim !== kim) return [0, 0];
  const k = (now - t.t0) / t.sure; if (k >= 1) { DARBE.itme = null; return [0, 0]; }
  const e = Math.pow(1 - k, 2.2), yon = kim === 'd' ? 1 : -1;
  return [yon * t.guc * e, -yon * t.guc * .35 * e];
}
function darbeBeyaz(kim, now) { const b = DARBE.beyaz; return !!b && b.kim === kim && now - b.t0 < b.sure; }
function darbeSesi(oran, etki, kritik) {
  if (typeof bip !== 'function') return;
  const g2 = Math.min(1, oran * 2);
  bip(110 - g2 * 30, .16 + g2 * .08, 'square', .09); bip(70, .22, 'sawtooth', .07, .015);
  bip(etki > 1 ? 1320 : 880, .05, 'square', .035, .01);
  if (kritik) { bip(1568, .08, 'square', .04, .09); bip(2093, .1, 'square', .035, .16); }
  if (etki > 1) bip(196, .25, 'sawtooth', .06, .05);
}
