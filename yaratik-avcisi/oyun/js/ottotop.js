"use strict";
// =====================================================================
//  OTTOTOP — oyuna özgü yakalama topu
//  Üç çeşit, her biri Osmanlı süsleme renklerinden:
//   • Ottotop        : İznik firuzesi kapak, altın kuşak, krem gövde, yakut düğme
//   • Süper Ottotop  : lacivert (lâciverdî) kapak, beyaz çini benekleri, firuze düğme
//   • Ultra Ottotop  : al kırmızı kapak, altın lale çizgileri, gece mavisi gövde, zümrüt düğme
//  Kapağın tepesinde küçük altın topuz, ortada altın halkalı taş düğme var.
// =====================================================================
const OTTOTOP = {
  kure: { kapak: '#1fa6ae', kapakAcik: '#7ee0d6', kapakKoyu: '#0e6a78', govde: '#f6ecd6', govdeKoyu: '#d2bf9a', kusak: '#e8b236', kusakKoyu: '#8a5a14', tas: '#d8283c', tasAcik: '#ff8a8a', benek: '#f6ecd6', motif: 'benek' },
  superKure: { kapak: '#2a48b8', kapakAcik: '#6a8ef0', kapakKoyu: '#16226a', govde: '#f8f6f0', govdeKoyu: '#c8ccd8', kusak: '#e8b236', kusakKoyu: '#8a5a14', tas: '#1fc0c8', tasAcik: '#a8fff4', benek: '#ffffff', motif: 'cini' },
  ultraKure: { kapak: '#b01c2e', kapakAcik: '#f0606a', kapakKoyu: '#5a0a1a', govde: '#22244a', govdeKoyu: '#121230', kusak: '#f0c040', kusakKoyu: '#8a5a14', tas: '#22c06a', tasAcik: '#a8ffc8', benek: '#f0c040', motif: 'lale' },
};
OTTOTOP.ad = { kure: 'Ottotop', superKure: 'Süper Ottotop', ultraKure: 'Ultra Ottotop' };
// x: bağlam (merkez 0,0'a çevrilmiş), yarıçap 6 birim. kapak: 0..1 açıklık. dugme: düğme rengini geçersiz kıl
function ottotopCiz(x, tur, kapak = 0, dugme) {
  const P = OTTOTOP[tur] || OTTOTOP.kure, K = '#1a1226', PI = Math.PI;
  const yarim = (r, a0, a1, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, a0, a1); x.closePath(); x.fill(); };
  // dış hat ve alt gövde (ışık sol üstten: alt-sağ koyu)
  x.fillStyle = K; x.beginPath(); x.arc(0, 0, 6.4, 0, PI * 2); x.fill();
  yarim(5.5, 0, PI, P.govde);
  x.save(); x.beginPath(); x.arc(0, 0, 5.5, 0, PI); x.closePath(); x.clip();
  x.fillStyle = P.govdeKoyu; x.beginPath(); x.arc(1.6, 1.4, 5.2, 0, PI * 2); x.arc(-.6, -.6, 5.2, 0, PI * 2, true); x.fill('evenodd');
  if (tur === 'ultraKure') { x.fillStyle = P.kusak; for (let i = 0; i < 5; i++) { x.beginPath(); x.arc(-3.6 + i * 1.8, 3.4 - Math.abs(i - 2) * .5, .35, 0, PI * 2); x.fill(); } }
  x.restore();
  // alt kuşak (altın)
  x.fillStyle = P.kusakKoyu; x.fillRect(-5.8, -.2, 11.6, 1.5); x.fillStyle = P.kusak; x.fillRect(-5.8, -.2, 11.6, .9);
  // açık ağız: içi nur gibi parlar
  if (kapak > 0) { x.fillStyle = '#fff4d0'; x.beginPath(); x.ellipse(0, -.5, 4.8, 1.5 + kapak * 1.2, 0, 0, PI * 2); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(0, -.5, 3, .9 + kapak * .7, 0, 0, PI * 2); x.fill(); }
  // kapak (arka menteşeden açılır)
  x.save(); x.translate(-5.6, 0); x.rotate(-kapak * 1.9); x.translate(5.6, 0);
  x.fillStyle = K; x.beginPath(); x.arc(0, 0, 6.4, PI, 0); x.closePath(); x.fill();
  yarim(5.5, PI, 0, P.kapak);
  x.save(); x.beginPath(); x.arc(0, 0, 5.5, PI, 0); x.closePath(); x.clip();
  x.fillStyle = P.kapakKoyu; x.beginPath(); x.arc(0, 0, 5.6, PI, 0); x.arc(-1.1, -.9, 4.9, 0, PI, true); x.fill(); // sağ-alt gölge hilali
  x.fillStyle = P.kapakAcik; x.beginPath(); x.ellipse(-2.4, -3.3, 1.7, .9, -.5, 0, PI * 2); x.fill(); // parıltı
  x.fillStyle = '#ffffff'; x.fillRect(-3.2, -3.9, .9, .7);
  if (P.motif === 'benek') { x.fillStyle = P.benek; for (const [a, b] of [[1.4, -3.6], [3.4, -2.2], [.2, -1.9], [-3.9, -1.4]]) { x.beginPath(); x.arc(a, b, .42, 0, PI * 2); x.fill(); } }
  else if (P.motif === 'cini') { x.fillStyle = P.benek; for (const [a, b] of [[1.6, -3.4], [3.6, -1.8], [-.4, -2.1], [-3.8, -1.3]]) { x.beginPath(); for (let k = 0; k < 4; k++) { const aa = k * PI / 2; x.moveTo(a, b); x.ellipse(a + Math.cos(aa) * .45, b + Math.sin(aa) * .45, .38, .22, aa, 0, PI * 2); } x.fill(); } }
  else if (P.motif === 'lale') { x.strokeStyle = P.benek; x.lineWidth = .55; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 1.1, -.4); x.quadraticCurveTo(s * 2.6, -2.6, s * 1.6, -4.9); x.stroke(); } x.fillStyle = P.benek; x.beginPath(); x.moveTo(0, -1.4); x.quadraticCurveTo(-1.3, -2.8, -.9, -4.2); x.lineTo(-.3, -3.4); x.lineTo(0, -4.6); x.lineTo(.3, -3.4); x.lineTo(.9, -4.2); x.quadraticCurveTo(1.3, -2.8, 0, -1.4); x.fill(); }
  x.restore();
  // üst kuşak + tepe topuzu
  x.fillStyle = P.kusakKoyu; x.fillRect(-5.8, -1.3, 11.6, 1.1); x.fillStyle = P.kusak; x.fillRect(-5.8, -1.3, 11.6, .55);
  x.fillStyle = K; x.beginPath(); x.arc(0, -6.3, 1.25, 0, PI * 2); x.fill();
  x.fillStyle = P.kusak; x.beginPath(); x.arc(0, -6.3, .8, 0, PI * 2); x.fill();
  x.fillStyle = '#fff4b0'; x.fillRect(-.45, -6.75, .45, .4);
  x.restore();
  // düğme: altın halka içinde taş
  x.fillStyle = K; x.beginPath(); x.arc(0, -.15, 2.35, 0, PI * 2); x.fill();
  x.fillStyle = P.kusak; x.beginPath(); x.arc(0, -.15, 1.85, 0, PI * 2); x.fill();
  x.fillStyle = P.kusakKoyu; x.beginPath(); x.arc(.3, .15, 1.3, 0, PI * 2); x.fill();
  x.fillStyle = dugme || P.tas; x.beginPath(); x.arc(0, -.15, 1.2, 0, PI * 2); x.fill();
  x.fillStyle = dugme ? '#ffffff' : P.tasAcik; x.fillRect(-.7, -.85, .6, .5);
}
// tek seferlik simge (menüler için, data URL)
const OTTOTOP_IKON = {};
function ottotopIkon(tur, boy = 22) {
  const k = tur + boy; if (OTTOTOP_IKON[k]) return OTTOTOP_IKON[k];
  const c = document.createElement('canvas'); c.width = c.height = boy; const g = c.getContext('2d');
  g.translate(boy / 2, boy / 2 + boy * .03); g.scale(boy / 15, boy / 15); ottotopCiz(g, tur, 0);
  return OTTOTOP_IKON[k] = c.toDataURL();
}
const ottotopImg = (tur, boy = 20) => `<img src="${ottotopIkon(tur, boy * 2)}" style="width:${boy}px;height:${boy}px;vertical-align:-4px;image-rendering:auto">`;
// adlar
(function () {
  if (typeof ESYA === 'undefined') return;
  ESYA.kure.ad = 'Ottotop'; ESYA.kure.ac = 'İznik firuzesi kapaklı, yakut düğmeli Ottotop. Vahşi ottomonları yakalar.';
  ESYA.superKure.ad = 'Süper Ottotop'; ESYA.superKure.ac = 'Lâciverdî kapaklı, çini benekli. Yakalama şansı daha yüksek.';
  ESYA.ultraKure.ad = 'Ultra Ottotop'; ESYA.ultraKure.ac = 'Al kapaklı, altın laleli. En güçlü Ottotop.';
})();
