"use strict";
// =====================================================================
//  v7 ANİMASYONLAR: savaşa küreyle ottomon gönderme, geri çağırma,
//  vahşi ottomon girişi, saldırı öncesi güç toplama, seviye ve zafer
//  efektleri, tipe göre zenginleşen evrim gösterisi.
// =====================================================================

// ---------- küre çizimi (fırlatma için) ----------
function atisTopuCiz(x, px, py, olcek, aci, kapak, renk = '#e8443a') {
  x.save(); x.translate(Math.round(px), Math.round(py)); x.scale(olcek, olcek); x.rotate(aci);
  elips(x, 0, 0, 6, 6, '#1c1a2a'); x.fillStyle = '#f4f4f8'; x.beginPath(); x.arc(0, 0, 5, 0, Math.PI); x.fill();
  R(x, -5, -.6, 10, 1.4, '#1c1a2a');
  if (kapak > 0) { elips(x, 0, -.5, 4.6, 1.6 + kapak, '#fff8e0'); elips(x, 0, -.5, 3, 1 + kapak * .6, '#ffffff'); }
  x.save(); x.translate(-5, 0); x.rotate(-kapak * 1.9); x.translate(5, 0);
  x.fillStyle = '#1c1a2a'; x.beginPath(); x.arc(0, 0, 6, Math.PI, 0); x.fill();
  x.fillStyle = renk; x.beginPath(); x.arc(0, 0, 5, Math.PI, 0); x.fill();
  R(x, -3, -4, 2, 1, acik(renk, .5)); R(x, -5, -.6, 10, 1.4, '#1c1a2a');
  x.restore();
  elips(x, 0, 0, 1.9, 1.9, '#1c1a2a'); elips(x, 0, 0, 1.2, 1.2, kapak > 0 ? '#fff470' : '#ffffff');
  x.restore();
}

// Ottomonu küreyle sahaya gönder: eğitmen fırlatır → küre yay çizer → yere değip seker → havada açılır → ışıktan ottomon çıkar
async function kureyleGonder(kim, ara = false) {
  if (!S) return;
  const o = kim === 'o', m = o ? oA() : dA();
  const bas = ara ? (o ? { x: -8, y: 96 } : { x: 200, y: 20 }) : (o ? { x: 60, y: 100 } : { x: 132, y: 24 });
  const son = o ? { x: 54, y: 150 } : { x: 144, y: 70 };
  S.atis = { kim, bas, son, t0: performance.now(), ucus: 560, sekme: 300, ac: 0, olcek: o ? 1.5 : 1.1 };
  if (!ara) { if (o) S.benCikis = performance.now(); else S.egCikis = performance.now(); }
  bip(520, .04, 'triangle', .05); bip(780, .06, 'triangle', .04, .06);
  await bekle(S.atis.ucus * .5); bip(300, .05, 'square', .03);
  await bekle(S.atis.ucus * .5); bip(240, .05, 'square', .05); // yere değdi
  sars(1, 100); patla({ x: son.x, y: son.y + 4 }, 6, ['#e8e0d0', '#c8b898'], 30);
  await bekle(S.atis.sekme);
  if (!S) return;
  // açıl
  S.atis.ac = performance.now(); topSesi();
  if (!ara) { if (o) S.benGoster = false; else S.egGoster = false; }
  const c = TIP[TUR[m.tur].tip].renk, K = KONUM[kim];
  flas('#ffffff', 200, .55);
  parcacik({ x: K.x, y: K.y + (o ? 10 : 6), sekil: 'halka', boy: 4, buyu: 120, omur: .45, renk: '#ffffff' });
  parcacik({ x: K.x, y: K.y + (o ? 10 : 6), sekil: 'halka', boy: 2, buyu: 80, omur: .55, renk: c });
  patla(K, 22, ['#ffffff', c, acik(c, .5)], 110, { sekil: 'yildiz' });
  for (let i = 0; i < 10; i++) parcacik({ x: K.x + rnd(-16, 16), y: K.y + 20, vy: rnd(-120, -60), sekil: 'yildiz', boy: 2, omur: .6, renk: i % 2 ? c : '#ffffff' });
  S.girBeyaz = { kim, t0: performance.now(), sure: 420 };
  if (o) S.oGoster = true; else S.dGoster = true;
  await anim(kim, 'gir', 460);
  if (S) { S.atis = null; sars(2, 140); }
}
// Takıma geri çağır: kırmızı ışın, beyaz siluet küçülür, küreye girer
async function geriCagir(kim) {
  if (!S) return;
  const K = KONUM[kim], o = kim === 'o';
  isin(o ? { x: -10, y: 120 } : { x: 200, y: 30 }, K, '#ff5a4a', '#ffd0c8', 4, 520);
  bip(880, .06, 'triangle', .05); bip(440, .12, 'triangle', .04, .08);
  S.girBeyaz = { kim, t0: performance.now(), sure: 520 };
  for (let i = 0; i < 12; i++) parcacik({ x: K.x + rnd(-18, 18), y: K.y + rnd(-18, 18), vx: o ? -160 : 160, vy: rnd(-10, 10), sekil: 'yildiz', boy: 2, omur: .5, renk: i % 2 ? '#ff8a7a' : '#ffffff' });
  await anim(kim, 'geri', 500);
  if (!S) return;
  if (o) S.oGoster = false; else S.dGoster = false;
  S.girBeyaz = null;
}
// Vahşi ottomon çalıların arasından fırlar ve sahaya kayarak gelir
async function vahsiGiris(efsane) {
  const K = KONUM.d;
  if (efsane) {
    flas('#000000', 500, .6); sars(4, 700);
    for (let i = 0; i < 3; i++) sonra(i * 160, () => parcacik({ x: K.x, y: K.y, sekil: 'halka', boy: 70 - i * 10, buyu: -110, omur: .5, renk: i % 2 ? '#ffffff' : '#ffd84a' }));
    await bekle(450);
    S.girBeyaz = { kim: 'd', t0: performance.now(), sure: 600 }; S.dGoster = true; topSesi();
    patla(K, 30, ['#ffffff', '#ffd84a', '#ff8ac8'], 130, { sekil: 'yildiz' }); flas('#ffffff', 300, .8);
    await anim('d', 'gir', 700); return;
  }
  const yaprak = ['#5ac04a', '#8ad868', '#3a9a3a'];
  for (let i = 0; i < 16; i++) parcacik({ x: K.x + rnd(-24, 24), y: K.y + 22, vx: rnd(-60, 60), vy: rnd(-130, -60), ay: 220, sekil: 'yaprak', boy: 3, vr: 10, omur: .7, renk: yaprak[i % 3] });
  bip(200, .06, 'square', .04); bip(260, .06, 'square', .04, .08);
  S.dGoster = true;
  await anim('d', 'kay', 560);
  patla({ x: K.x, y: K.y + 22 }, 10, ['#e8e0d0', '#c8b898'], 50);
  darbeYazi('!', K.x + 22, K.y - 26, '#ffffff', 1.4, 0);
  await anim('d', 'durum', 380);
}
// Hasar veren hamleden önce saldıranın etrafında tipinin renginde güç toplanır
async function hazirlik(kim, tip, guc) {
  if (!S) return;
  const K = KONUM[kim], c = (TIP[tip] || TIP.normal).renk, n = guc >= 100 ? 14 : guc >= 70 ? 10 : 6;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = 30; parcacik({ x: K.x + Math.cos(a) * r, y: K.y + Math.sin(a) * r * .7, vx: -Math.cos(a) * r * 3.5, vy: -Math.sin(a) * r * 2.4, sekil: 'yildiz', boy: 2, omur: .26, renk: i % 2 ? c : '#ffffff' }); }
  if (guc >= 90) { parcacik({ x: K.x, y: K.y, sekil: 'halka', boy: 34, buyu: -100, omur: .3, renk: c }); bip(300 + guc * 2, .08, 'sawtooth', .03); }
  await anim(kim, 'guc', guc >= 90 ? 300 : 200);
}
function seviyeEfekti() {
  const K = KONUM.o;
  for (let i = 0; i < 3; i++) sonra(i * 140, () => parcacik({ x: K.x, y: K.y + 24, sekil: 'halka', boy: 10, buyu: 50, omur: .5, renk: i % 2 ? '#ffe070' : '#8affa8' }));
  for (let i = 0; i < 18; i++) parcacik({ x: K.x + rnd(-24, 24), y: K.y + rnd(0, 24), vy: rnd(-110, -50), sekil: 'ok', boy: 3, omur: .7, renk: i % 2 ? '#ffe070' : '#ffffff' });
  darbeYazi('SEVİYE!', K.x, K.y - 34, '#ffe070', 1.1, 0);
  anim('o', 'sevinc', 600);
}
function zaferEfekti() {
  const K = KONUM.o;
  for (let i = 0; i < 14; i++) parcacik({ x: K.x + rnd(-30, 30), y: K.y - rnd(10, 40), vy: rnd(-40, -10), sekil: 'yildiz', boy: 2.4, omur: .9, renk: ['#ffe070', '#ffffff', '#ff8ac8', '#8ad8ff'][i % 4] });
}

// beyaz siluet (giriş/çıkış)
(function () {
  const eski = darbeBeyaz;
  darbeBeyaz = function (kim, now) { const gb = S && S.girBeyaz; if (gb && gb.kim === kim && now - gb.t0 < gb.sure) return true; return eski(kim, now); };
})();

// fırlatılan küreyi çiz
(function () {
  const eski = savasCiz;
  savasCiz = function (now) {
    eski(now);
    const A = S && S.atis; if (!A) return;
    const x = b, t = (now - A.t0) / A.ucus;
    if (A.ac) {
      const k = (now - A.ac) / 260; if (k > 1) return;
      x.globalAlpha = 1 - k; atisTopuCiz(x, A.son.x, A.son.y - 8 - k * 6, A.olcek, 0, Math.min(1, k * 3)); x.globalAlpha = 1; return;
    }
    let px, py, aci, olc = A.olcek;
    if (t < 1) {
      px = A.bas.x + (A.son.x - A.bas.x) * t; py = A.bas.y + (A.son.y - A.bas.y) * t - Math.sin(t * Math.PI) * (A.kim === 'o' ? 46 : 26);
      aci = t * 14 * (A.kim === 'o' ? 1 : -1); olc = A.olcek * (A.kim === 'o' ? 1.25 - t * .25 : .8 + t * .2);
    } else {
      const k = Math.min(1, (now - A.t0 - A.ucus) / A.sekme);
      px = A.son.x + k * 3 * (A.kim === 'o' ? 1 : -1); py = A.son.y - Math.abs(Math.sin(k * Math.PI)) * 10 - k * 8; aci = (A.kim === 'o' ? 1 : -1) * (14 + k * 3);
    }
    elips(x, A.son.x, A.son.y + 6, 6 * olc * .7, 1.6, 'rgba(20,10,40,.3)');
    atisTopuCiz(x, px, py, olc, aci, 0);
  };
})();

// ---------- EVRİM: tipe özgü parçacık fırtınası, kristal koza, güç tablosu ----------
const EVRIM_TEMA = {
  ates: (x, y, t) => alevP(x + rnd(-40, 40), y + 50, rnd(-10, 10), rnd(-120, -60), .8, 4),
  su: (x, y) => parcacik({ x: x + rnd(-50, 50), y: y + 60, vy: rnd(-90, -50), sekil: 'kabarcik', boy: rnd(2, 4), omur: 1, renk: '#a8e0ff' }),
  bitki: (x, y) => { const a = rnd(0, 6.28); parcacik({ x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 60, vx: -Math.cos(a) * 80, vy: -Math.sin(a) * 70, sekil: 'yaprak', boy: 3, vr: 8, omur: .9, renk: Math.random() < .5 ? '#5ac04a' : '#a8e868' }); },
  elektrik: (x, y) => { if (Math.random() < .35) simsek(x + rnd(-40, 40), -5, x + rnd(-14, 14), y + rnd(-10, 10), '#fff470', 220); },
  buz: (x, y) => parcacik({ x: x + rnd(-70, 70), y: -5, vy: rnd(40, 80), vx: rnd(-10, 10), sekil: 'kar', boy: 2.4, vr: 3, omur: 1.6, renk: '#ffffff' }),
  ruzgar: (x, y) => parcacik({ x: -10, y: y + rnd(-50, 50), vx: rnd(200, 280), sekil: 'cizgi', uzun: 14, aci: 0, boy: 1.4, omur: .8, renk: '#e8f8ff' }),
  tas: (x, y) => { const a = rnd(0, 6.28); parcacik({ x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 40, vx: -Math.cos(a) * 60, vy: -Math.sin(a) * 40, sekil: 'kaya', boy: 3, vr: 6, omur: .9, renk: '#a8987a' }); },
  hayalet: (x, y) => parcacik({ x: x + rnd(-60, 60), y: y + rnd(-40, 60), vy: -30, sekil: 'daire', boy: rnd(3, 6), buyu: 4, omur: 1, renk: 'rgba(120,90,184,.5)' }),
  karanlik: (x, y) => parcacik({ x: x + rnd(-60, 60), y: y + rnd(-40, 60), vy: -20, sekil: 'daire', boy: rnd(3, 6), buyu: 4, omur: 1, renk: 'rgba(40,30,60,.6)' }),
  zehir: (x, y) => parcacik({ x: x + rnd(-50, 50), y: y + 60, vy: rnd(-80, -40), sekil: 'kabarcik', boy: rnd(2, 4), omur: 1, renk: '#c87ae8' }),
  metal: (x, y) => parcacik({ x: x + rnd(-20, 20), y: y + 40, vx: rnd(-120, 120), vy: rnd(-140, -60), ay: 260, sekil: 'kare', boy: 1.6, omur: .6, renk: Math.random() < .5 ? '#fff470' : '#d8e0f0' }),
  peri: (x, y) => parcacik({ x: x + rnd(-60, 60), y: y + rnd(-50, 50), sekil: 'yildiz', boy: rnd(2, 3.5), omur: .8, renk: ['#ff8ac8', '#ffffff', '#ffd0f0'][Math.floor(rnd(0, 3))] }),
  ruh: (x, y) => { if (Math.random() < .2) parcacik({ x, y, sekil: 'halka', boy: 70, buyu: -80, omur: .8, renk: '#ff8ac8' }); },
  ejder: (x, y) => alevP(x + rnd(-40, 40), y + 50, rnd(-10, 10), rnd(-120, -60), .8, 4, EJDER),
  normal: (x, y) => parcacik({ x: x + rnd(-60, 60), y: y + 60, vy: rnd(-90, -40), sekil: 'yildiz', boy: 2, omur: 1, renk: '#ffffff' })
};
(function () {
  const eski = evrimCiz;
  evrimCiz = function (now) {
    eski(now);
    if (!E) return;
    const x = b, Y = TUR[E.yeni], tip = Y.tip, V = Y.s.v || TIP[tip].renk, t = Math.min(1, (now - E.t0) / (E.sure || 3200));
    if (!E.bitti) {
      if (Math.random() < .55 + t * .4) (EVRIM_TEMA[tip] || EVRIM_TEMA.normal)(96, 84, t);
      // kristal koza: son anlarda ottomonun etrafında kapanır ve çatlar
      if (t > .55) {
        const k = Math.min(1, (t - .55) / .3), w = 54 * (1.4 - k * .4), h = 62 * (1.4 - k * .4);
        x.globalAlpha = .25 + k * .45; x.globalCompositeOperation = 'lighter';
        cokgen(x, [96, 84 - h, 96 + w * .8, 84 - h * .35, 96 + w * .7, 84 + h * .55, 96, 84 + h * .75, 96 - w * .7, 84 + h * .55, 96 - w * .8, 84 - h * .35], karisim(V, '#ffffff', .4));
        x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        x.strokeStyle = '#ffffff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(96, 84 - h); x.lineTo(96 + w * .8, 84 - h * .35); x.lineTo(96 + w * .7, 84 + h * .55); x.lineTo(96, 84 + h * .75); x.lineTo(96 - w * .7, 84 + h * .55); x.lineTo(96 - w * .8, 84 - h * .35); x.closePath(); x.stroke();
        if (t > .8) { // çatlaklar
          const c = (t - .8) / .2; x.strokeStyle = '#ffffff'; x.lineWidth = 1.2; x.beginPath();
          for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .4, r1 = 6, r2 = 6 + c * 50; x.moveTo(96 + Math.cos(a) * r1, 84 + Math.sin(a) * r1); x.lineTo(96 + Math.cos(a + .2) * r2 * .5, 84 + Math.sin(a + .2) * r2 * .5); x.lineTo(96 + Math.cos(a) * r2, 84 + Math.sin(a) * r2); }
          x.stroke(); if (Math.random() < c) sars(1 + c * 2, 80);
        }
      }
    } else {
      const k = (now - E.t1) / 1000;
      if (k < .1 && !E.kirik) { E.kirik = true; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; parcacik({ x: 96, y: 84, vx: Math.cos(a) * 160, vy: Math.sin(a) * 140, ay: 120, sekil: 'kare', boy: rnd(2, 4), omur: .9, renk: i % 2 ? '#ffffff' : karisim(V, '#ffffff', .4) }); } }
      if (k < 3 && Math.random() < .4) (EVRIM_TEMA[tip] || EVRIM_TEMA.normal)(96, 84, 1);
    }
  };
})();
// Evrim sonrası güç artışını göster
(function () {
  const eski = evrimles;
  evrimles = async function (m) {
    const once = stat(m), tur0 = m.tur;
    await eski(m);
    if (m.tur === tur0) return;
    const sonra2 = stat(m), ad2 = { hp: 'Can', atk: 'Saldırı', def: 'Savunma', spd: 'Hız' };
    const art = ['hp', 'atk', 'def', 'spd'].map(k => `${ad2[k]} +${Math.max(0, sonra2[k] - once[k])}`).join(' · ');
    await say(`${TUR[m.tur].ad} güçlendi! ${art}`, 2200);
  };
})();
