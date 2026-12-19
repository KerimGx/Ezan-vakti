"use strict";
// =====================================================================
//  v11 — belirgin hamleler (renkli hamle afişi, tip aurası),
//  8. rozete kadar kademeli zorlaşan ustalar ve eğitmenler
// =====================================================================

// ------------------------- HAMLE AFİŞİ -------------------------------
function hamleAfisi(kim, hId) {
  if (!S) return;
  const H = HAMLE[hId]; if (!H) return;
  S.afis = { kim, H, tip: H.tip, t0: performance.now() };
  const c = (TIP[H.tip] || TIP.normal).renk;
  // saldıranın etrafında tip renginde kısa bir parlama
  const K = KONUM[kim];
  parcacik({ x: K.x, y: K.y + 10, sekil: 'halka', boy: 8, buyu: 70, omur: .45, renk: c });
  parcacik({ x: K.x, y: K.y + 10, sekil: 'halka', boy: 4, buyu: 45, omur: .4, renk: '#ffffff' });
  for (let i = 0; i < 10; i++) parcacik({ x: K.x + rnd(-18, 18), y: K.y + rnd(0, 22), vy: rnd(-70, -35), sekil: 'yildiz', boy: rnd(1.6, 2.6), omur: rnd(.4, .7), renk: i % 3 ? c : '#ffffff' });
  if (typeof bip === 'function') { bip(520, .06, 'triangle', .04); bip(780, .08, 'triangle', .035, .06); }
}
const AFIS_SURE = 1150;
function afisCiz(g, now) {
  const A = S && S.afis; if (!A) return;
  const t = now - A.t0; if (t > AFIS_SURE) return;
  const T = TIP[A.tip] || TIP.normal, c = T.renk, yon = A.kim === 'o' ? -1 : 1;
  const gir = Math.min(1, t / 170), e = 1 - Math.pow(1 - gir, 3);
  const cik = t > AFIS_SURE - 200 ? (t - (AFIS_SURE - 200)) / 200 : 0;
  const dx = (1 - e) * 200 * yon + cik * 200 * -yon;
  const y = A.kim === 'o' ? 80 : 62, h = 18;
  g.save(); g.translate(Math.round(dx), 0);
  // gölge şerit
  g.globalAlpha = .45; cokgen(g, [2, y + 3, 192, y + 3, 186, y + h + 3, -4, y + h + 3], '#120a20'); g.globalAlpha = 1;
  // ana şerit (eğik uçlu)
  cokgen(g, [6, y, 196, y, 190, y + h, 0, y + h], koyu(c, .55));
  cokgen(g, [8, y + 1, 194, y + 1, 189, y + h - 1, 2, y + h - 1], c);
  g.globalAlpha = .35; R(g, 6, y + 1, 186, 5, '#ffffff'); g.globalAlpha = 1;
  // hız çizgileri
  g.globalAlpha = .5;
  for (let i = 0; i < 7; i++) { const lx = ((i * 37 + t * .25 * -yon) % 220 + 220) % 220 - 20; R(g, lx, y + 4 + (i % 3) * 4, 14 + (i % 2) * 8, 1, '#ffffff'); }
  g.globalAlpha = 1;
  // tip rozeti
  g.font = '900 6px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const tw = Math.max(26, g.measureText(T.ad.toLocaleUpperCase('tr')).width + 8);
  const rx = A.kim === 'o' ? 10 : 182 - tw;
  kutuCiz(g, rx, y + 4, tw, h - 8, 3, '#ffffff', koyu(c, .45), 1);
  g.fillStyle = koyu(c, .6); g.fillText(T.ad.toLocaleUpperCase('tr'), rx + tw / 2, y + h / 2 + .5);
  // hamle adı
  const pop = t < 260 ? 1 + Math.max(0, (1 - t / 260)) * .25 : 1, boy = 11 * pop;
  g.font = `900 ${boy}px system-ui, sans-serif`; g.lineJoin = 'round';
  const mx = A.kim === 'o' ? 10 + tw + (176 - tw) / 2 : (176 - tw) / 2 + 8, my = y + h / 2 + 1;
  g.strokeStyle = '#1a1028'; g.lineWidth = 3; g.strokeText(A.H.ad, mx, my);
  g.fillStyle = '#ffffff'; g.fillText(A.H.ad, mx, my);
  // güç göstergesi
  if (A.H.guc) {
    const n = A.H.guc >= 110 ? 5 : A.H.guc >= 90 ? 4 : A.H.guc >= 70 ? 3 : A.H.guc >= 45 ? 2 : 1;
    const sx = A.kim === 'o' ? 186 - n * 5 : 6;
    for (let i = 0; i < n; i++) { R(g, sx + i * 5, y + h - 5, 4, 3, '#1a1028'); R(g, sx + i * 5 + .5, y + h - 4.5, 3, 2, i < 2 ? '#ffffff' : '#ffe070'); }
  }
  g.restore(); g.textBaseline = 'alphabetic';
}
(function () {
  const eskiHUD = savasHUD;
  savasHUD = function () { eskiHUD(); afisCiz(g, performance.now()); };
  // hamle sürerken ekran kenarları hamlenin tip rengine bürünür
  const eskiCiz = savasCiz;
  savasCiz = function (now) {
    eskiCiz(now);
    const A = S && S.afis; if (!A) return;
    const t = now - A.t0, top = 2600; if (t > top) return;
    const a = (t < 250 ? t / 250 : 1) * (t > top - 600 ? (top - t) / 600 : 1);
    const c = (TIP[A.tip] || TIP.normal).renk, x = b;
    const ek = Math.max(LW, LH) / 192, my = LH / 2 - OY, gr = x.createRadialGradient(96, my, 70 * ek, 96, my, 140 * ek);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c);
    x.globalAlpha = .42 * a; x.fillStyle = gr; x.fillRect(-OX - 160, -OY - 160, LW + 320, LH + 320); x.globalAlpha = 1;
  };
  // efekt başlarken hedefte tip renginde zemin halkası + hafif tip parlaması
  const eskiEfekt = efektOynat;
  efektOynat = async function (fx, kim) {
    const A = S && S.afis;
    if (A && performance.now() - A.t0 < 3000 && !String(fx).startsWith('d_')) {
      const c = (TIP[A.tip] || TIP.normal).renk, hd = KONUM[A.H.guc ? (kim === 'o' ? 'd' : 'o') : kim];
      parcacik({ x: hd.x, y: hd.y + 22, sekil: 'halka', boy: 6, buyu: 60, omur: .5, renk: c });
      if (!FX.flas) flas(c, 260, .22);
    }
    return eskiEfekt(fx, kim);
  };
  // savaş biterken afişi temizle
  const eskiSifir = fxSifirla;
  fxSifirla = function () { eskiSifir(); if (typeof S !== 'undefined' && S) S.afis = null; };
})();

// ------------------------- ZORLUK EĞRİSİ -----------------------------
// Rozet sırasına göre ustalar: takım büyür, seviye düzenli artar,
// soy (IV) ve emek (EV) puanları yükselir, hamle seçimi akıllanır.
const USTA_SIRA = ['dalga', 'demir', 'alev', 'kirag', 'volt', 'yosun', 'golge', 'ejder'];
const USTA_TAKIM = {
  dalga: [['fokurtu', 14], ['foki', 15], ['golkurbaga', 17]],
  demir: [['kazicik', 20], ['cakilcan', 21], ['tunelci', 23], ['kayadev', 25]],
  alev: [['kozcuk', 27], ['alevkertenkele', 29], ['alazkurt', 30], ['volkankurt', 32]],
  kirag: [['buzfok', 34], ['buzayi', 35], ['golgecan', 36], ['kutupdev', 38]],
  volt: [['sarjor', 40], ['voltbalik', 41], ['simsekkirpi', 42], ['titanbot', 43], ['megavolt', 45]],
  yosun: [['kabukcan', 45], ['balcikdev', 46], ['mantarbaba', 47], ['bataklikral', 48], ['yosunkale', 50]],
  golge: [['kuklacan', 50], ['gecekanat', 51], ['hayaletcik', 51], ['ruhfener', 52], ['kabusdev', 53], ['kuklausta', 55]],
  ejder: [['pulcan', 55], ['karanlikkanat', 56], ['derinyilan', 56], ['ejderkor', 57], ['denizejderi', 58], ['gokejder', 60]]
};
const USTA_PARA = [2000, 3000, 4000, 5000, 6500, 8000, 9500, 12000];
(function () {
  for (const k in HARITALAR) for (const n of HARITALAR[k].npc || []) {
    const i = USTA_SIRA.indexOf(n.id); if (i < 0 || !n.egitmen) continue;
    const yeni = USTA_TAKIM[n.id].filter(([t]) => TUR[t]);
    if (yeni.length >= 3) n.egitmen.takim = yeni;
    n.egitmen.para = USTA_PARA[i];
    n.egitmen.kademe = i + 1;
  }
})();
// eğitmenin kademesi: usta ise sırası (1-8), değilse oyuncunun rozet sayısına göre
function egKademe(eg) {
  if (!eg) return 0;
  const i = USTA_SIRA.indexOf(eg.id); if (i >= 0) return i + 1;
  return Math.min(8, (typeof rozetSayisi === 'function' ? rozetSayisi() : 0) + .5) * .6;
}
function rakipGuclendir(takim, eg) {
  const kd = egKademe(eg); if (!kd) return;
  const usta = USTA_SIRA.includes(eg.id);
  const ivTaban = Math.round(usta ? 6 + kd * 2.6 : 2 + kd * 2);   // usta: 9..27
  const evHer = Math.round(usta ? kd * 14 : kd * 6);              // usta: 14..112
  for (const m of takim) {
    soyVer(m);
    for (const k of STAT4) { m.iv[k] = Math.max(m.iv[k], Math.min(31, ivTaban + Math.floor(Math.random() * 6))); m.ev[k] = Math.max(m.ev[k] || 0, evHer); }
    m.hp = stat(m).hp;
  }
}
(function () {
  const eskiSavas = savas;
  savas = function (dTakim, eg, ops) { try { rakipGuclendir(dTakim, eg); } catch (e) { } return eskiSavas(dTakim, eg, ops); };
  // akıllı rakip: kademe yükseldikçe en etkili hamleyi daha sık seçer, etkisiz hamleden kaçınır
  const eskiAI = dusmanHamle;
  dusmanHamle = function () {
    if (!S || !S.eg) return eskiAI();
    const kd = egKademe(S.eg), usta = USTA_SIRA.includes(S.eg.id);
    const zeka = usta ? Math.min(.97, .72 + kd * .032) : Math.min(.9, .66 + kd * .03);
    const d = dA(), o = oA(), hs = d.hamleler;
    const sifaH = hs.find(h => HAMLE[h].sifa);
    if (sifaH && d.hp < stat(d).hp * .35 && Math.random() < .55 + kd * .04) return sifaH;
    const durumHamle = hs.filter(h => HAMLE[h].d && !HAMLE[h].guc && !DURUM[HAMLE[h].d[0]].bagisik.includes(TUR[o.tur].tip));
    if (durumHamle.length && !o.durum && Math.random() < .2) return durumHamle[0];
    const guc = h => { const H = HAMLE[h]; return H.guc ? H.guc * ((ETKI[H.tip] || {})[TUR[o.tur].tip] ?? 1) * (H.tip === TUR[d.tur].tip ? 1.5 : 1) * ((H.is || 95) / 100) * (H.cok ? (H.cok[0] + H.cok[1]) / 2 : 1) : 10; };
    if (Math.random() < zeka) { let en = hs[0], ev = -1; for (const h of hs) { const v = guc(h); if (v > ev) { ev = v; en = h; } } return en; }
    const iyi = hs.filter(h => guc(h) > 0); return (iyi.length ? iyi : hs)[Math.floor(Math.random() * (iyi.length || hs.length))];
  };
})();
