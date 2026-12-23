// İnsan duruşları: namazın rükünleri, abdestin adımları, dua. Her biri iskelete doğrudan yazılır, geçişi anim.js yumuşatır
const S = Math.sin, C = Math.cos, iki = (r, n, x, y, z) => { r(n + 'L', x, y, z); r(n + 'R', x, -y, -z); };
const ayakta = (r, mv, t) => { const b = S(t * 1.5); r('chest', b * .01); r('head', .16 + b * .01); };
const TABURE = .02; // tabure yüksekliğinde kalça payı
const P = {
  /** el bağlayarak ayakta durma */
  kiyam(r, mv, sc, t) { ayakta(r, mv, t); r('armL', -.34, 0, -.42); r('armL2', -.95, 0, -1.0); r('armR', -.42, 0, .42); r('armR2', -.95, 0, 1.0); r('head', .16); },
  /** iftitah tekbiri: eller kulak hizasında */
  tekbir(r, mv, sc, t) { ayakta(r, mv, t); iki(r, 'arm', -.9, 0, 1.05); iki(r, 'arm', 0, 0, 0); r('armL2', -1.6, 0, .35); r('armR2', -1.6, 0, -.35); r('head', -.1); },
  /** ayakta, eller yanda */
  dik(r, mv, sc, t) { ayakta(r, mv, t); r('armL', 0, 0, -.02); r('armR', 0, 0, .02); },
  /** rükû: sırt düz, eller dizde */
  ruku(r, mv, sc, t) { const b = S(t * 1.4) * .012; mv('root', 0, -.01, -.1); r('chest', 1.38 + b); r('head', -.12); r('armL', -1.62, 0, -.12); r('armR', -1.62, 0, .12); r('armL2', -.12); r('armR2', -.12); r('legL', -.06); r('legR', -.06); r('hairB', -.9); r('cape', -.9); },
  /** secde: alın, eller, dizler yerde */
  secde(r, mv, sc, t) { const b = S(t * 1.2) * .01; mv('root', 0, -.115, -.16); r('hips', 1.12); r('legL', -1.2); r('legR', -1.2); r('legL2', 1.66); r('legR2', 1.66); r('chest', .62 + b); r('neck', -.05); r('head', .08); iki(r, 'arm', -2.35, 0, .62); r('armL2', -.7, 0, -.5); r('armR2', -.7, 0, .5); r('hairB', -1.0); r('cape', -1.2); },
  /** teşehhüt oturuşu */
  otur(r, mv, sc, t) { const b = S(t * 1.5); mv('root', 0, -.25, -.03); r('hips', -.02); r('legL', -1.42, .1, .05); r('legR', -1.42, -.1, -.05); r('legL2', 2.78); r('legR2', 2.78); r('chest', .05 + b * .01); r('head', .2); r('armL', -.5, 0, -.14); r('armR', -.5, 0, .14); r('armL2', -.12, 0, -.1); r('armR2', -.12, 0, .1); },
  /** oturarak dua: avuçlar göğe */
  dua(r, mv, sc, t, A) { P.otur(r, mv, sc, t, A); r('armL', -.45, 0, -.12); r('armR', -.45, 0, .12); r('armL2', -1.15, 0, -.1); r('armR2', -1.15, 0, .1); r('head', -.16); },
  /** ayakta dua */
  duaA(r, mv, sc, t) { ayakta(r, mv, t); r('armL', -.8, 0, -.15); r('armR', -.8, 0, .15); r('armL2', -1.35, 0, -.2); r('armR2', -1.35, 0, .2); r('head', -.1); },
  // --- abdest ---
  el(r, mv, sc, t) { r('chest', .3); r('head', .22); const k = S(t * 7) * .1; r('armL', -.95 + k, 0, -.42); r('armR', -.95 - k, 0, .42); r('armL2', -.5, 0, -.5); r('armR2', -.5, 0, .5); },
  agiz(r, mv, sc, t) { r('chest', .2); r('head', .12 + S(t * 8) * .03); r('armR', -1.55, 0, .62); r('armR2', -1.75 + S(t * 4) * .08, 0, .3); r('armL', -.4, 0, -.1); r('armL2', -.6); },
  burun(r, mv, sc, t) { r('chest', .2); r('head', -.08 + S(t * 5) * .04); r('armR', -1.65, 0, .62); r('armR2', -1.8 + S(t * 5) * .06, 0, .3); r('armL', -.4, 0, -.1); r('armL2', -.6); },
  yuz(r, mv, sc, t) { const k = S(t * 5) * .16; r('chest', .16); r('head', .16); iki(r, 'arm', -1.62 + k, 0, -.3); r('armL2', -1.5, 0, -.2); r('armR2', -1.5, 0, .2); },
  kolSag(r, mv, sc, t) { const k = S(t * 5) * .18; r('chest', .16, -.12); r('head', .18, -.22); r('armR', -1.05, 0, .1); r('armR2', -.25); r('armL', -1.0, 0, -.85 + k * .4); r('armL2', -.75 + k, 0, -1.0); },
  kolSol(r, mv, sc, t) { const k = S(t * 5) * .18; r('chest', .16, .12); r('head', .18, .22); r('armL', -1.05, 0, -.1); r('armL2', -.25); r('armR', -1.0, 0, .85 - k * .4); r('armR2', -.75 + k, 0, 1.0); },
  bas(r, mv, sc, t) { const k = S(t * 4) * .14; r('head', .24); iki(r, 'arm', -2.45 + k, 0, .28); r('armL2', -.9, 0, -.5); r('armR2', -.9, 0, .5); },
  ayak(r, mv, sc, t) { const k = S(t * 5) * .12; mv('root', 0, -.03, 0); r('chest', .95); r('head', -.15); r('legR', -1.1); r('legR2', .55); r('legL2', .18); r('legL', -.1); r('armR', -1.25 + k, 0, .1); r('armL', -1.25 - k, 0, -.32); r('armR2', -.25); r('armL2', -.35, 0, -.3); },
};
for (const k of ['secde', 'dua', 'duaA', 'yuz', 'bas']) P[k].goz = 2; P.dua.goz = 2;
// aynası: sol ayak. Şadırvan taburesinde oturarak: t_ önekli
const ayna = f => (r, mv, sc, t, A) => f((n, x, y = 0, z = 0) => r(n.replace(/([LR])(\d?)$/, (m, a, b) => (a === 'L' ? 'R' : 'L') + b), x, -y, -z), mv, sc, t, A); P.ayakSol = ayna(P.ayak);
P.t_ayak = (r, mv, sc, t) => { const k = S(t * 5) * .1; r('chest', .62, -.1); r('head', .05); r('legR', -1.72, 0, .02); r('legR2', .62); r('legL', -1.4, .14, .06); r('legL2', 1.3); r('armR', -1.28 + k, 0, .02); r('armL', -1.3 - k, 0, -.42); r('armR2', -.15); r('armL2', -.3, 0, -.25); }; const T0 = mv => mv('root', 0, TABURE, -.02);
const ta = P.t_ayak, tb = ayna(ta); P.t_ayak = (r, mv, sc, t, A) => { T0(mv); ta(r, mv, sc, t, A); }; P.t_ayakSol = (r, mv, sc, t, A) => { T0(mv); tb(r, mv, sc, t, A); };
for (const k of ['dik', 'el', 'agiz', 'burun', 'yuz', 'kolSag', 'kolSol', 'bas', 'duaA']) P['t_' + k] = (r, mv, sc, t, A) => { T0(mv); P[k](r, mv, sc, t, A); r('legL', -1.42, .16, .07); r('legR', -1.42, -.16, -.07); r('legL2', 1.36); r('legR2', 1.36); };
for (const k of ['yuz', 'bas']) P['t_' + k].goz = 2; export const POZ = P;
