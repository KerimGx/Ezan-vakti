// İnsan duruşları: namazın rükünleri, abdestin adımları, dua. Her biri iskelete doğrudan yazılır, geçişi anim.js yumuşatır
const S = Math.sin,
  C = Math.cos,
  iki = (r, n, x, y, z) => {
    r(n + 'L', x, y, z);
    r(n + 'R', x, -y, -z);
  };
const ayakta = (r, mv, t) => {
  const b = S(t * 1.5);
  r('chest', b * 0.01);
  r('head', 0.16 + b * 0.01);
};
/** otururken etek yere yayılır, dizleri örter */
const etekOtur = (mv, sc) => {
  mv('etek', -0.03, 0, 0.1);
  sc('etek', 1.32, 0.53, 1.62);
};
const TABURE = 0.02; // tabure yüksekliğinde kalça payı
const P = {
  /** el bağlayarak ayakta durma */
  kiyam(r, mv, sc, t) {
    ayakta(r, mv, t);
    r('armL', -0.34, 0, -0.42);
    r('armL2', -0.95, 0, -1.0);
    r('armR', -0.42, 0, 0.42);
    r('armR2', -0.95, 0, 1.0);
    r('head', 0.16);
  },
  /** iftitah tekbiri: eller kulak hizasında */
  tekbir(r, mv, sc, t) {
    ayakta(r, mv, t);
    iki(r, 'arm', -0.9, 0, 1.05);
    iki(r, 'arm', 0, 0, 0);
    r('armL2', -1.6, 0, 0.35);
    r('armR2', -1.6, 0, -0.35);
    r('head', -0.1);
  },
  /** ayakta, eller yanda */
  dik(r, mv, sc, t) {
    ayakta(r, mv, t);
    r('armL', 0, 0, -0.02);
    r('armR', 0, 0, 0.02);
  },
  /** rükû: sırt düz, eller dizde */
  ruku(r, mv, sc, t) {
    const b = S(t * 1.4) * 0.012;
    mv('root', 0, -0.01, -0.1);
    r('chest', 1.38 + b);
    r('head', -0.12);
    r('armL', -1.62, 0, -0.12);
    r('armR', -1.62, 0, 0.12);
    r('armL2', -0.12);
    r('armR2', -0.12);
    r('legL', -0.06);
    r('legR', -0.06);
    r('hairB', -0.9);
    r('cape', -0.9);
  },
  /** secde: alın, eller, dizler yerde */
  secde(r, mv, sc, t) {
    const b = S(t * 1.2) * 0.01;
    mv('root', 0, -0.115, -0.16);
    r('hips', 1.12);
    r('legL', -1.2);
    r('legR', -1.2);
    r('legL2', 1.66);
    r('legR2', 1.66);
    r('chest', 0.62 + b);
    r('neck', -0.05);
    r('head', 0.08);
    iki(r, 'arm', -2.35, 0, 0.62);
    r('armL2', -0.7, 0, -0.5);
    r('armR2', -0.7, 0, 0.5);
    r('hairB', -1.0);
    r('cape', -1.2);
  },
  /** teşehhüt oturuşu */
  otur(r, mv, sc, t) {
    const b = S(t * 1.5);
    etekOtur(mv, sc);
    mv('root', 0, -0.25, -0.03);
    r('hips', -0.02);
    r('legL', -1.42, 0.1, 0.05);
    r('legR', -1.42, -0.1, -0.05);
    r('legL2', 2.78);
    r('legR2', 2.78);
    r('chest', 0.05 + b * 0.01);
    r('head', 0.2);
    r('armL', -0.5, 0, -0.14);
    r('armR', -0.5, 0, 0.14);
    r('armL2', -0.12, 0, -0.1);
    r('armR2', -0.12, 0, 0.1);
  },
  /** oturarak dua: avuçlar göğe */
  dua(r, mv, sc, t, A) {
    P.otur(r, mv, sc, t, A);
    r('armL', -0.45, 0, -0.12);
    r('armR', -0.45, 0, 0.12);
    r('armL2', -1.15, 0, -0.1);
    r('armR2', -1.15, 0, 0.1);
    r('head', -0.16);
  },
  /** ayakta dua */
  duaA(r, mv, sc, t) {
    ayakta(r, mv, t);
    r('armL', -0.8, 0, -0.15);
    r('armR', -0.8, 0, 0.15);
    r('armL2', -1.35, 0, -0.2);
    r('armR2', -1.35, 0, 0.2);
    r('head', -0.1);
  },
  // --- abdest ---
  el(r, mv, sc, t) {
    r('chest', 0.3);
    r('head', 0.22);
    const k = S(t * 7) * 0.1;
    r('armL', -0.95 + k, 0, -0.42);
    r('armR', -0.95 - k, 0, 0.42);
    r('armL2', -0.5, 0, -0.5);
    r('armR2', -0.5, 0, 0.5);
  },
  agiz(r, mv, sc, t) {
    r('chest', 0.2);
    r('head', 0.12 + S(t * 8) * 0.03);
    r('armR', -1.55, 0, 0.62);
    r('armR2', -1.75 + S(t * 4) * 0.08, 0, 0.3);
    r('armL', -0.4, 0, -0.1);
    r('armL2', -0.6);
  },
  burun(r, mv, sc, t) {
    r('chest', 0.2);
    r('head', -0.08 + S(t * 5) * 0.04);
    r('armR', -1.65, 0, 0.62);
    r('armR2', -1.8 + S(t * 5) * 0.06, 0, 0.3);
    r('armL', -0.4, 0, -0.1);
    r('armL2', -0.6);
  },
  yuz(r, mv, sc, t) {
    const k = S(t * 5) * 0.16;
    r('chest', 0.16);
    r('head', 0.16);
    iki(r, 'arm', -1.62 + k, 0, -0.3);
    r('armL2', -1.5, 0, -0.2);
    r('armR2', -1.5, 0, 0.2);
  },
  kolSag(r, mv, sc, t) {
    const k = S(t * 5) * 0.18;
    r('chest', 0.16, -0.12);
    r('head', 0.18, -0.22);
    r('armR', -1.05, 0, 0.1);
    r('armR2', -0.25);
    r('armL', -1.0, 0, -0.85 + k * 0.4);
    r('armL2', -0.75 + k, 0, -1.0);
  },
  kolSol(r, mv, sc, t) {
    const k = S(t * 5) * 0.18;
    r('chest', 0.16, 0.12);
    r('head', 0.18, 0.22);
    r('armL', -1.05, 0, -0.1);
    r('armL2', -0.25);
    r('armR', -1.0, 0, 0.85 - k * 0.4);
    r('armR2', -0.75 + k, 0, 1.0);
  },
  bas(r, mv, sc, t) {
    const k = S(t * 4) * 0.14;
    r('head', 0.24);
    iki(r, 'arm', -2.45 + k, 0, 0.28);
    r('armL2', -0.9, 0, -0.5);
    r('armR2', -0.9, 0, 0.5);
  },
  ayak(r, mv, sc, t) {
    const k = S(t * 5) * 0.12;
    mv('root', 0, -0.03, 0);
    r('chest', 0.95);
    r('head', -0.15);
    r('legR', -1.1);
    r('legR2', 0.55);
    r('legL2', 0.18);
    r('legL', -0.1);
    r('armR', -1.25 + k, 0, 0.1);
    r('armL', -1.25 - k, 0, -0.32);
    r('armR2', -0.25);
    r('armL2', -0.35, 0, -0.3);
  },
};
for (const k of ['secde', 'dua', 'duaA', 'yuz', 'bas']) P[k].goz = 2;
P.dua.goz = 2;
// aynası: sol ayak. Şadırvan taburesinde oturarak: t_ önekli
const ayna = f => (r, mv, sc, t, A) =>
  f(
    (n, x, y = 0, z = 0) =>
      r(
        n.replace(/([LR])(\d?)$/, (m, a, b) => (a === 'L' ? 'R' : 'L') + b),
        x,
        -y,
        -z,
      ),
    mv,
    sc,
    t,
    A,
  );
P.ayakSol = ayna(P.ayak);
P.t_ayak = (r, mv, sc, t) => {
  const k = S(t * 5) * 0.1;
  r('chest', 0.62, -0.1);
  r('head', 0.05);
  r('legR', -1.72, 0, 0.02);
  r('legR2', 0.62);
  r('legL', -1.4, 0.14, 0.06);
  r('legL2', 1.3);
  r('armR', -1.28 + k, 0, 0.02);
  r('armL', -1.3 - k, 0, -0.42);
  r('armR2', -0.15);
  r('armL2', -0.3, 0, -0.25);
};
const T0 = (mv, sc) => {
  mv('root', 0, TABURE, -0.02);
  mv('etek', 0, 0, 0.12);
  sc('etek', 1.12, 0.92, 1.75);
};
const ta = P.t_ayak,
  tb = ayna(ta);
const T1 = (mv, sc) => {
  mv('root', 0, TABURE, -0.02);
  mv('etek', 0, 0, 0.04);
  sc('etek', 1.12, 0.5, 1.3);
};
/* ayak yıkarken etek toplanır */ P.t_ayak = (r, mv, sc, t, A) => {
  T1(mv, sc);
  ta(r, mv, sc, t, A);
};
P.t_ayakSol = (r, mv, sc, t, A) => {
  T1(mv, sc);
  tb(r, mv, sc, t, A);
};
for (const k of ['dik', 'el', 'agiz', 'burun', 'yuz', 'kolSag', 'kolSol', 'bas', 'duaA'])
  P['t_' + k] = (r, mv, sc, t, A) => {
    T0(mv, sc);
    P[k](r, mv, sc, t, A);
    r('legL', -1.42, 0.16, 0.07);
    r('legR', -1.42, -0.16, -0.07);
    r('legL2', 1.36);
    r('legR2', 1.36);
  };
for (const k of ['yuz', 'bas']) P['t_' + k].goz = 2;
// ---- hanımların namazı: eller göğüste, rükû daha az eğik, secde toplu, ayaklar sağa çıkarılıp oturulur ----
Object.assign(P, {
  k_tekbir(r, mv, sc, t) {
    ayakta(r, mv, t);
    iki(r, 'arm', -0.62, 0, 0.3);
    r('armL2', -2.05, 0, 0.1);
    r('armR2', -2.05, 0, -0.1);
    r('head', -0.06);
  },
  k_kiyam(r, mv, sc, t) {
    ayakta(r, mv, t);
    r('armL', -0.92, 0, -0.4);
    r('armL2', -0.98, 0, -1.12);
    r('armR', -1.02, 0, 0.4);
    r('armR2', -0.98, 0, 1.12);
    r('head', 0.16);
  },
  k_ruku(r, mv, sc, t) {
    const b = S(t * 1.4) * 0.012;
    mv('root', 0, -0.03, -0.06);
    r('chest', 0.92 + b);
    r('head', 0.02);
    r('armL', -1.16, 0, -0.05);
    r('armR', -1.16, 0, 0.05);
    r('armL2', -0.2, 0, -0.06);
    r('armR2', -0.2, 0, 0.06);
    r('legL', -0.2);
    r('legR', -0.2);
    r('legL2', 0.3);
    r('legR2', 0.3);
    r('cape', -0.6);
  },
  k_secde(r, mv, sc, t) {
    const b = S(t * 1.2) * 0.01;
    mv('root', 0, -0.17, -0.12);
    r('hips', 1.08);
    r('legL', -1.62, 0, 0.02);
    r('legR', -1.62, 0, -0.02);
    r('legL2', 2.2);
    r('legR2', 2.2);
    r('chest', 0.72 + b);
    r('neck', -0.05);
    r('head', 0.02);
    iki(r, 'arm', -2.2, 0, -0.02);
    r('armL2', -0.95, 0, -0.12);
    r('armR2', -0.95, 0, 0.12);
    r('cape', -1.2);
  },
  k_otur(r, mv, sc, t) {
    const b = S(t * 1.5);
    etekOtur(mv, sc);
    mv('root', 0.05, -0.27, -0.03);
    r('hips', -0.02, 0.1, 0.05);
    r('legL', -1.45, -0.35, 0.02);
    r('legR', -1.4, -0.75, -0.1);
    r('legL2', 2.35, 0, -0.55);
    r('legR2', 2.35, 0, -0.5);
    r('chest', 0.05 + b * 0.01, -0.1, -0.05);
    r('head', 0.2);
    r('armL', -0.5, 0, -0.12);
    r('armR', -0.5, 0, 0.12);
    r('armL2', -0.12, 0, -0.12);
    r('armR2', -0.12, 0, 0.12);
  },
  k_dua(r, mv, sc, t, A) {
    P.k_otur(r, mv, sc, t, A);
    r('armL', -0.1, 0, 0.0);
    r('armR', -0.1, 0, 0);
    r('armL2', -1.1, 0, -0.1);
    r('armR2', -1.1, 0, 0.1);
    r('head', -0.34);
  },
  // --- umre ---
  /** istilâm: avuçlar Hacerülesved'e dönük, eller kaldırılır */
  istilam(r, mv, sc, t) {
    ayakta(r, mv, t);
    iki(r, 'arm', -1.32, 0, 0.12);
    r('armL2', -0.62, 0, 0.12);
    r('armR2', -0.62, 0, -0.12);
    r('head', -0.12);
  },
  ic(r, mv, sc, t) {
    ayakta(r, mv, t);
    r('head', -0.2 + S(t * 3) * 0.03);
    r('armR', -1.35, 0, 0.5);
    r('armR2', -1.75, 0, 0.3);
    r('armL', -1.1, 0, -0.4);
    r('armL2', -1.5, 0, -0.5);
  },
  // --- yöresel oyunlar (t sürekli akar; ekip aynı anda oynasın diye A.t eşitlenir) ---
  halay(r, mv, sc, t) {
    const q = t * 5.2,
      b = Math.abs(S(q)),
      k = S(q * 0.5);
    mv('root', S(q * 0.25) * 0.05, b * 0.045, 0);
    r('chest', 0.06, 0, S(q * 0.5) * 0.05);
    r('head', S(q) * 0.05);
    r('armL', -0.55 + b * 0.25, 0, 0.62);
    r('armR', -0.55 + b * 0.25, 0, -0.62);
    r('armL2', -0.7);
    r('armR2', -0.7);
    r('legL', -Math.max(0, k) * 0.95);
    r('legL2', Math.max(0, k) * 0.8);
    r('legR', -Math.max(0, -k) * 0.95);
    r('legR2', Math.max(0, -k) * 0.8);
    r('cape', b * 0.2);
  },
  zeybek(r, mv, sc, t) {
    const q = t * 1.35,
      k = S(q),
      d = Math.max(0, S(q * 0.5 - 0.6)) ** 3;
    r('root', 0, S(q * 0.5) * 0.55, 0);
    mv('root', 0, -0.1 * d, 0);
    r('chest', 0.05 + d * 0.2, S(q) * 0.16, k * 0.06);
    r('head', -0.05, -S(q) * 0.12, k * 0.06);
    r('armL', -0.25, 0, 1.45 + k * 0.1);
    r('armL2', -0.35 + S(q * 2) * 0.2, 0, 1.0);
    r('armR', -0.25, 0, -1.45 + k * 0.1);
    r('armR2', -0.35 - S(q * 2) * 0.2, 0, -1.0);
    r('legL', -Math.max(0, k) * 0.85 - d * 0.7);
    r('legL2', Math.max(0, k) * 0.95 + d * 1.1);
    r('legR', -d * 0.5 + Math.max(0, -k) * -0.35);
    r('legR2', d * 1.1 + Math.max(0, -k) * 0.4);
  },
  horon(r, mv, sc, t) {
    const q = t * 9.2,
      b = Math.abs(S(q)),
      e = S(t * 1.15) > 0.15 ? 1 : 0,
      tt = S(t * 38) * 0.035;
    mv('root', 0, b * 0.035 - e * 0.03, 0);
    r('chest', 0.1 + e * 0.22, 0, tt);
    r('head', -0.1 * e, 0, tt);
    r('armL', -0.4 - e * 0.4, 0, 1.0 + (1 - e) * 1.05);
    r('armR', -0.4 - e * 0.4, 0, -1.0 - (1 - e) * 1.05);
    r('armL2', -0.2 + tt * 2);
    r('armR2', -0.2 - tt * 2);
    r('legL', -Math.max(0, S(q)) * 0.5 - e * 0.25);
    r('legL2', Math.max(0, S(q)) * 0.7 + e * 0.35);
    r('legR', -Math.max(0, -S(q)) * 0.5 - e * 0.25);
    r('legR2', Math.max(0, -S(q)) * 0.7 + e * 0.35);
  },
  bar(r, mv, sc, t) {
    const q = t * 2.6,
      k = S(q),
      b = Math.abs(k);
    mv('root', S(q * 0.5) * 0.06, b * 0.03, 0);
    r('chest', 0.02, 0, S(q * 0.5) * 0.07);
    r('head', -0.03, S(q * 0.25) * 0.2);
    r('armL', -0.3, 0, 1.38);
    r('armR', -0.3, 0, -1.38);
    r('armL2', -0.12, 0, 0.15);
    r('armR2', -0.12, 0, -0.15);
    r('legL', -Math.max(0, k) * 1.1);
    r('legL2', Math.max(0, k) * 1.15);
    r('legR', -Math.max(0, -k) * 0.5);
    r('legR2', Math.max(0, -k) * 0.6);
  },
  kasik(r, mv, sc, t) {
    const q = t * 4.4,
      k = S(q),
      b = Math.abs(k);
    r('root', 0, S(t * 0.8) * 0.7);
    mv('root', 0, b * 0.03, 0);
    r('hips', 0, 0, k * 0.07);
    r('chest', 0.03, k * 0.12, k * -0.07);
    r('head', 0.02, 0, k * 0.08);
    r('armL', -0.7, 0, 0.85 + S(q * 0.5) * 0.35);
    r('armR', -0.7, 0, -0.85 + S(q * 0.5) * 0.35);
    r('armL2', -1.35 + S(q * 2) * 0.12, 0, 0.25);
    r('armR2', -1.35 - S(q * 2) * 0.12, 0, -0.25);
    r('legL', -Math.max(0, k) * 0.45);
    r('legL2', Math.max(0, k) * 0.6);
    r('legR', -Math.max(0, -k) * 0.45);
    r('legR2', Math.max(0, -k) * 0.6);
  },
  karsilama(r, mv, sc, t) {
    const q = t * 6,
      k = S(q * 0.5),
      b = Math.abs(S(q));
    mv('root', S(q * 0.25) * 0.1, b * 0.055, 0);
    r('root', 0, S(q * 0.125) * 0.4);
    r('chest', 0.02, 0, k * 0.08);
    r('head', -0.04, 0, k * 0.06);
    r('armL', -0.2, 0, 1.9 + S(q) * 0.15);
    r('armR', -0.2, 0, -1.9 + S(q) * 0.15);
    r('armL2', -0.35, 0, 0.3 + S(q) * 0.3);
    r('armR2', -0.35, 0, -0.3 + S(q) * 0.3);
    r('legL', -Math.max(0, k) * 0.75);
    r('legL2', Math.max(0, k) * 0.75);
    r('legR', -Math.max(0, -k) * 0.75);
    r('legR2', Math.max(0, -k) * 0.75);
  },
  /** reyhani: ağır ağır salınan eller, omuzdan akan bir dalga */
  reyhani(r, mv, sc, t) {
    const q = t * 2.38,
      k = S(q),
      b = Math.abs(k),
      e = S(q * 2);
    mv('root', k * 0.06, b * 0.02, 0);
    r('root', 0, S(q * 0.25) * 0.22);
    r('hips', 0, 0, k * 0.05);
    r('chest', 0.03, k * 0.1, -k * 0.08);
    r('head', 0.04, -k * 0.12, k * 0.09);
    r('armL', -0.45, 0, 1.05 + k * 0.3);
    r('armR', -0.45, 0, -1.05 + k * 0.3);
    r('armL2', -0.95 + e * 0.16, 0, 0.15 + k * 0.55);
    r('armR2', -0.95 - e * 0.16, 0, -0.15 + k * 0.55);
    r('legL', -Math.max(0, k) * 0.3);
    r('legL2', Math.max(0, k) * 0.42);
    r('legR', -Math.max(0, -k) * 0.3);
    r('legR2', Math.max(0, -k) * 0.42);
  },
  /** seyirci: ezgiye el çırpar */
  alkis(r, mv, sc, t) {
    const q = t * 5.2,
      k = Math.abs(S(q));
    mv('root', S(q * 0.5) * 0.02, k * 0.012, 0);
    r('chest', 0.05, 0, S(q * 0.5) * 0.04);
    r('head', 0.02, 0, S(q * 0.5) * 0.06);
    r('armL', -0.95, 0, 0.12 + k * 0.3);
    r('armR', -0.95, 0, -0.12 - k * 0.3);
    r('armL2', -0.75, 0, -0.62 + k * 0.2);
    r('armR2', -0.75, 0, 0.62 - k * 0.2);
  },
  ney(r, mv, sc, t) {
    r('chest', 0.04, S(t * 0.8) * 0.05);
    r('head', 0.06, 0.12 + S(t * 0.8) * 0.04, 0.1);
    r('armL', -1.0, 0, -0.2);
    r('armL2', -0.85 + S(t * 3.1) * 0.03, 0, -0.55);
    r('armR', -0.75, 0, 0.12);
    r('armR2', -0.85 + S(t * 2.7 + 1) * 0.03, 0, 0.45);
  },
  /** semâ: sağ avuç göğe, sol avuç yere, sola doğru dönüş */
  sema(r, mv, sc, t) {
    const g = Math.min(1, Math.max(0, S(t * 0.16) * 3 + 1.6));
    r('root', 0, t * 2.7);
    r('chest', 0, 0, 0.05);
    r('head', 0.06, 0.25, 0.22);
    r('armL', -0.12, 0, 1.25 * g);
    r('armR', -0.12, 0, -1.42 * g);
    r('armL2', 0.06, 0, -0.2 * g);
    r('armR2', -0.25, 0, -0.25 * g);
    sc('cape', 1 + 0.5 * g, 1 - 0.14 * g, 1 + 0.5 * g);
    mv('root', 0, Math.abs(S(t * 2.7)) * 0.008, 0);
    r('legL', S(t * 2.7) * 0.12);
    r('legR', -S(t * 2.7) * 0.12);
  },
  /** mehter yürüyüşü: iki adım, bir sağa bir sola selam */
  mehter(r, mv, sc, t) {
    const q = t * 3.1,
      k = S(q),
      b = Math.abs(k),
      y = Math.sign(S(q * 0.5)) * Math.min(1, Math.abs(S(q * 0.5)) * 2);
    mv('root', 0, b * 0.03, 0);
    r('chest', -0.02, y * 0.3);
    r('head', -0.05, y * 0.35);
    r('legL', -Math.max(0, k) * 0.8);
    r('legL2', Math.max(0, k) * 0.7);
    r('legR', -Math.max(0, -k) * 0.8);
    r('legR2', Math.max(0, -k) * 0.7);
    r('armL', k * 0.4, 0, 0.05);
    r('armR', -k * 0.4, 0, -0.05);
  },
  davul(r, mv, sc, t) {
    const q = t * 5.2,
      k = S(q),
      k2 = S(q * 2 + 1);
    mv('root', 0, Math.abs(k) * 0.02, 0);
    r('chest', -0.08, k * 0.08);
    r('head', 0.1, k * 0.1);
    r('armR', -0.95 + Math.max(0, k) * 0.55, 0, -0.32);
    r('armR2', -0.8 + Math.max(0, k) * 0.4, 0, 0.4);
    r('armL', -0.75 + Math.max(0, k2) * 0.2, 0, 0.42);
    r('armL2', -0.7 + Math.max(0, k2) * 0.25, 0, -0.4);
    r('legL', -Math.max(0, k) * 0.2);
    r('legL2', Math.max(0, k) * 0.25);
  },
  zurna(r, mv, sc, t) {
    const q = t * 5.2;
    r('chest', -0.1 + S(q * 0.5) * 0.06, S(q * 0.25) * 0.15);
    r('head', -0.12 + S(q * 0.5) * 0.05);
    r('armL', -1.18, 0, -0.3);
    r('armR', -1.0, 0, 0.34);
    r('armL2', -1.0 + S(q * 2) * 0.05, 0, -0.4);
    r('armR2', -1.25 + S(q * 2 + 2) * 0.05, 0, 0.42);
  },
  saz(r, mv, sc, t) {
    const q = t * 5.2;
    r('chest', 0.06, S(t * 0.9) * 0.06);
    r('head', 0.1, S(t * 0.9) * 0.16, S(t * 1.3) * 0.05);
    r('armL', -0.85, 0, 0.5);
    r('armL2', -1.05 + S(t * 1.7) * 0.16, 0, 0.1);
    r('armR', -0.38, 0, -0.18);
    r('armR2', -1.25 + S(q * 2) * 0.16, 0, 0.85);
  },
  kemence(r, mv, sc, t) {
    const q = t * 9.2;
    r('chest', 0.04, 0, S(q * 0.5) * 0.05);
    r('head', 0.1, 0.15, S(q * 0.5) * 0.05);
    r('armL', -0.8, 0, 0.1);
    r('armL2', -1.25 + S(q) * 0.06, 0, -0.2);
    r('armR', -0.6 + S(q) * 0.06, 0, -0.1);
    r('armR2', -0.95, S(q) * 0.35, 0.3 + S(q) * 0.3);
    r('legR', -Math.max(0, S(q * 0.5)) * 0.2);
  },
  // --- iş başında ---
  yogur(r, mv, sc, t) {
    const k = S(t * 3);
    r('chest', 0.28 + k * 0.05);
    r('head', 0.2);
    iki(r, 'arm', -0.85 - k * 0.22, 0, 0.08);
    r('armL2', -0.62 + k * 0.25, 0, -0.1);
    r('armR2', -0.62 + k * 0.25, 0, 0.1);
  },
  cekic(r, mv, sc, t) {
    const q = t * 3.4,
      k = Math.max(0, S(q)) ** 0.6;
    r('chest', 0.2 - k * 0.08);
    r('head', 0.25);
    r('armR', -0.75 - k * 1.1, 0, 0.1);
    r('armR2', -0.6 - k * 0.4, 0, 0.12);
    r('armL', -0.85, 0, -0.22);
    r('armL2', -0.5, 0, -0.3);
  },
  t_cekic(r, mv, sc, t) {
    P.t_dik(r, mv, sc, t);
    const k = Math.max(0, S(t * 3.4)) ** 0.6;
    r('chest', 0.24 - k * 0.05);
    r('head', 0.2);
    r('armR', -0.85 - k * 0.6, 0, 0.12);
    r('armR2', -0.7 - k * 0.35, 0, 0.2);
    r('armL', -0.85, 0, -0.24);
    r('armL2', -0.55, 0, -0.35);
  },
  carkta(r, mv, sc, t) {
    P.t_dik(r, mv, sc, t);
    const k = S(t * 2.2) * 0.07;
    r('chest', 0.3);
    r('head', 0.2);
    r('armL', -0.95 + k, 0, -0.34);
    r('armR', -0.95 - k, 0, 0.34);
    r('armL2', -0.45, 0, -0.3);
    r('armR2', -0.45, 0, 0.3);
  },
  dokuma(r, mv, sc, t) {
    P.t_dik(r, mv, sc, t);
    const k = S(t * 2.6),
      v = S(t * 1.1);
    r('chest', 0.1, v * 0.12);
    r('head', 0.08, v * 0.16);
    r('armL', -1.2 - k * 0.12, 0, -0.05 + v * 0.2);
    r('armR', -1.2 + k * 0.2, 0, 0.05 + v * 0.2);
    r('armL2', -0.45);
    r('armR2', -0.45 + k * 0.2);
  },
  t_saz(r, mv, sc, t, A) {
    P.t_dik(r, mv, sc, t, A);
    const q = t * 4;
    r('chest', 0.06, S(t * 0.9) * 0.05);
    r('head', 0.08, S(t * 0.9) * 0.14, S(t * 1.3) * 0.05);
    r('armL', -0.85, 0, 0.5);
    r('armL2', -1.05 + S(t * 1.7) * 0.16, 0, 0.1);
    r('armR', -0.38, 0, -0.18);
    r('armR2', -1.25 + S(q * 2) * 0.16, 0, 0.85);
  },
  yazi(r, mv, sc, t) {
    P.otur(r, mv, sc, t);
    r('chest', 0.22);
    r('head', 0.22, S(t * 0.8) * 0.06);
    r('armR', -0.35, 0, 0.05);
    r('armR2', -0.7 + S(t * 4) * 0.05, 0, 0.3 + S(t * 2.3) * 0.14);
    r('armL', -0.3, 0, -0.05);
    r('armL2', -0.6, 0, -0.3);
  },
  oturS(r, mv, sc, t) {
    P.t_dik(r, mv, sc, t);
    r('head', S(t * 0.7) * 0.04, S(t * 0.45) * 0.25);
    r('armL', -0.45, 0, -0.1);
    r('armR', -0.45, 0, 0.1);
    r('armL2', -0.35, 0, -0.2);
    r('armR2', -0.35, 0, 0.2);
  },
});
for (const k of ['k_secde', 'k_dua']) P[k].goz = 2;
P.sema.goz = 1;
// ---- uğraşlar: binek, kürek, toplama, ocak ----
Object.assign(P, {
  /** binek sırtında. A.binV: 0-1 hız (dörtnala öne eğilir), A.binF: bineğin adım evresi, A.binG: sırt genişliği 0-1. Kök, eyerin üstüdür */
  bin(r, mv, sc, t, A) {
    const v = A.binV || 0,
      f = A.binF || 0,
      g = 0.5 + (A.binG ?? 0.5) * 0.6,
      z = S(f + 0.6) * v,
      b = S(t * 1.5) * 0.012;
    mv('root', 0, -0.35 + Math.max(0, z) * 0.05, -0.02);
    r('hips', -0.04 + v * 0.1);
    r('legL', -1.02 - v * 0.12, 0, g);
    r('legR', -1.02 - v * 0.12, 0, -g);
    r('legL2', 1.05 + v * 0.35 + z * 0.05, 0, -g * 0.55);
    r('legR2', 1.05 + v * 0.35 + z * 0.05, 0, g * 0.55);
    mv('etek', 0, 0.02, 0.05);
    sc('etek', 1.34, 0.62, 1.3);
    r('chest', 0.04 + v * 0.3 - z * 0.07 + b, A.yl * 0.25, A.yl * 0.12);
    r('head', -0.02 - v * 0.26 + z * 0.05, A.yl * -0.3);
    r('armL', -0.82 - v * 0.22 + z * 0.06, 0, -0.2);
    r('armR', -0.82 - v * 0.22 + z * 0.06, 0, 0.2);
    r('armL2', -0.62 + v * 0.18, 0, -0.32);
    r('armR2', -0.62 + v * 0.18, 0, 0.32);
    r('cape', 0.05 + v * 0.75 + S(t * 7) * 0.07 * v, A.yl * 0.4);
    r('cape2', v * 0.25 + S(t * 7 - 1) * 0.12 * v);
    r('hairB', v * 0.55 + S(t * 6) * 0.08 * v, A.yl * 0.4);
  },
  /** kayıkta oturup kürek çekme. A.kurF: çekiş evresi, A.kurV: 0-1 güç */
  kurek(r, mv, sc, t, A) {
    const f = A.kurF || 0,
      v = A.kurV || 0,
      k = S(f) * v;
    mv('root', 0, -0.33, 0);
    r('legL', -1.5, 0.12, 0.1);
    r('legR', -1.5, -0.12, -0.1);
    r('legL2', 0.62);
    r('legR2', 0.62);
    mv('etek', 0, 0.02, 0.1);
    sc('etek', 1.12, 0.6, 1.5);
    r('chest', 0.14 + k * 0.34);
    r('head', -0.04 - k * 0.2 + S(t * 1.5) * 0.01);
    r('armL', -1.12 - k * 0.42, 0, 0.2);
    r('armR', -1.12 - k * 0.42, 0, -0.2);
    r('armL2', -0.72 + k * 0.62 + C(f) * 0.12 * v);
    r('armR2', -0.72 + k * 0.62 + C(f) * 0.12 * v);
    r('cape', 0.1 + k * 0.1);
  },
  /** eğilip yerden toplama: A.topF 0-1-0 iner kalkar */
  topla(r, mv, sc, t, A) {
    const k = A.topF ?? 1;
    mv('root', 0, -0.1 * k, -0.05 * k);
    r('hips', 0.18 * k);
    r('legL', -0.78 * k);
    r('legL2', 1.05 * k);
    r('legR', -0.2 * k);
    r('legR2', 0.95 * k);
    r('chest', 0.62 * k);
    r('head', -0.2 * k);
    r('armR', -1.12 * k + S(t * 9) * 0.12 * k, 0, 0.12);
    r('armR2', -0.25 * k);
    r('armL', -0.55 * k, 0, -0.2);
    r('armL2', -0.8 * k);
    r('cape', -0.45 * k);
    r('hairB', -0.4 * k);
  },
  /** ocak başında: sağ el kepçede döner (A.karF), sol el kulpta */
  ocak(r, mv, sc, t, A) {
    const f = A.karF || 0;
    r('chest', 0.24 + C(f) * 0.03, S(f) * 0.05);
    r('head', 0.24, S(f) * 0.05);
    r('armR', -1.12 + C(f) * 0.14, 0, 0.16 + S(f) * 0.16);
    r('armR2', -0.62 + C(f + 0.6) * 0.12);
    r('armL', -0.82, 0, -0.12);
    r('armL2', -0.75, 0, -0.2);
  },
  /** iki eli öne uzatıp yarene işaret verme (hüner) */
  isaret(r, mv, sc, t, A) {
    ayakta(r, mv, t);
    r('chest', 0.1);
    r('head', -0.02);
    r('legL', -0.22);
    r('legR', 0.24);
    r('armR', -1.5 + S(t * 4) * 0.03, 0, 0.06);
    r('armR2', -0.08);
    r('armL', -0.35, 0, -0.32);
    r('armL2', -0.9, 0, 0.3);
  },
});
export const POZ = P;
