// v9: Ottomon çizim hattı — elle çizilmiş sprite görünümü.
// Çizim sırasında her parça ayrı bir "kimlik tamponuna" da çizilir. Böylece hangi parçanın önde olduğu bilinir ve
// önde duran her parçanın (bacak, kol, göbek, göz, kanat...) çevresine koyu bir iç kontur çekilir. Ardından parçaya
// göre hücre gölgelendirmesi (ışık sol üstten), soğuk tonlu gölgeler ve göz parıltıları eklenir.
let ARKA_CIZIM = false, HATA_AYIK = { golge: true, kontur: true, desen: true }, KALEM_GRUP = 0, AKTIF_KALEM = null, KONTUR_MIN = 22, KONTUR_ORAN = .03, YEREL_GOLGE = .3;
const PAL_N = 7, PAL_S = 42, PAL_TOP = PAL_N * PAL_N * PAL_N - 1;
const palRenk = p => [p % PAL_N * PAL_S + 2, Math.floor(p / PAL_N) % PAL_N * PAL_S + 2, Math.floor(p / PAL_N / PAL_N) % PAL_N * PAL_S + 2];
const CIZIM_ISLEM = new Set(['fill', 'stroke', 'fillRect', 'strokeRect', 'fillText', 'strokeText']);
const ATLA_OZ = new Set(['fillStyle', 'strokeStyle', 'shadowBlur', 'shadowColor', 'shadowOffsetX', 'shadowOffsetY', 'filter', 'globalAlpha']);

function ciftKalem(a, b) {
  const st = { id: 0, grupId: 0, son: new Int32Array(PAL_TOP + 1) }, onbellek = {};
  const opIsle = () => {
    let id;
    if (KALEM_GRUP > 0) { if (!st.grupId) st.grupId = ++st.id; id = st.grupId; } else id = ++st.id;
    const p = (id - 1) % PAL_TOP + 1, [r, g, bb] = palRenk(p);
    st.son[p] = id; const c = `rgb(${r},${g},${bb})`; b.fillStyle = c; b.strokeStyle = c;
    return a.globalAlpha >= .6;
  };
  const vekil = new Proxy(a, {
    get(t, k) {
      const v = t[k];
      if (typeof v !== 'function') return v;
      if (onbellek[k]) return onbellek[k];
      return onbellek[k] = (...args) => {
        if (CIZIM_ISLEM.has(k)) { const yaz = opIsle(); const r = v.apply(t, args); if (yaz) b[k](...args); return r; }
        const r = v.apply(t, args);
        if (typeof b[k] === 'function' && k !== 'createRadialGradient' && k !== 'createLinearGradient' && k !== 'createPattern') b[k](...args);
        return r;
      };
    },
    set(t, k, v) { t[k] = v; if (!ATLA_OZ.has(k)) { try { b[k] = v; } catch (e) { } } return true; }
  });
  return { vekil, st };
}
// Birleşik çizim yardımcıları tek parça sayılsın (ör. gElips'in gölge, gövde ve ışık katmanları)
for (const ad of ['gElips']) {
  const asil = window[ad]; if (typeof asil !== 'function') continue;
  window[ad] = function (...a) { KALEM_GRUP++; try { return asil.apply(this, a); } finally { KALEM_GRUP--; if (!KALEM_GRUP && AKTIF_KALEM) AKTIF_KALEM.grupId = 0; } };
}

const parlak = (r, g, b) => (r * .3 + g * .59 + b * .11) / 255;
function aile(a, b) { // aynı renk ailesi mi (yalnızca açıklık farkı)
  const sa = a[0] + a[1] + a[2] + 1, sb = b[0] + b[1] + b[2] + 1;
  return Math.abs(a[0] / sa - b[0] / sb) + Math.abs(a[1] / sa - b[1] / sb) + Math.abs(a[2] / sa - b[2] / sb) < .09;
}

// Desen parça parça uygulanır: bant desenleri yalnızca gövdeye, diğerleri büyük gövde renkli parçalara
const BANT_DESEN = new Set(['sirt', 'kusak', 'yarim']);
function desenParca(d, W, H, T, ID, boy, ESIK) {
  const s = T.s; if (!s.desen || T.tek) return;
  const ol = W / 64, ana = rgb(s.r), [ah, as, av] = rgbHsv(ana), kar = rgb(s.kr || '#ffffff');
  const govde = (p) => {
    const [h, sa, va] = rgbHsv(p);
    const dk = Math.hypot(p[0] - kar[0], p[1] - kar[1], p[2] - kar[2]), da = Math.hypot(p[0] - ana[0], p[1] - ana[1], p[2] - ana[2]);
    if (dk < da * .8) return false;
    if (as < .14) return sa < .22 && Math.abs(va - av) < .32;
    const dh = Math.min(Math.abs(h - ah), 360 - Math.abs(h - ah));
    return dh < 22 && sa > as * .45 && va > av * .35;
  };
  // parça kutuları ve gövde renkli piksel sayıları
  const kutu = new Map(), gsay = new Map();
  for (let i = 0; i < W * H; i++) {
    if (!d[i * 4 + 3]) continue; const v = ID[i], x = i % W, y = (i / W) | 0;
    const b = kutu.get(v) || [W, 0, H, 0]; if (x < b[0]) b[0] = x; if (x > b[1]) b[1] = x; if (y < b[2]) b[2] = y; if (y > b[3]) b[3] = y; kutu.set(v, b);
    if (govde([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]])) gsay.set(v, (gsay.get(v) || 0) + 1);
  }
  const bant = BANT_DESEN.has(s.desen);
  let enBuyuk = -1, eb = 0; for (const [v, n] of gsay) if (n > eb) { eb = n; enBuyuk = v; }
  const uygun = v => bant ? v === enBuyuk : (gsay.get(v) || 0) >= ESIK * .6;
  const asama = T.asama, dr = rgb(asama === 3 ? karisim(s.desenR, s.v || '#ffe08a', .5) : s.desenR);
  const AG = ({ baklava: .42, pul: .45, halka: .6, nokta: .8 }[s.desen] || 1) * (ARKA_CIZIM ? .65 : 1);
  const k = (asama === 1 ? .45 : asama === 2 ? .8 : .9) * AG, ref = ana[0] * .3 + ana[1] * .59 + ana[2] * .11;
  for (let i = 0; i < W * H; i++) {
    const q = i * 4; if (!d[q + 3]) continue; const v = ID[i]; if (!uygun(v)) continue;
    const b = kutu.get(v), x = i % W, y = (i / W) | 0, u = (x - b[0]) / (b[1] - b[0] + 1), vv = (y - b[2]) / (b[3] - b[2] + 1);
    if (asama === 1 && vv > .5) continue;
    if (!desenVar(s.desen, Math.floor(x / ol), Math.floor(y / ol), u, vv)) continue;
    const p = [d[q], d[q + 1], d[q + 2]]; if (!govde(p)) continue;
    const isik = p[0] * .3 + p[1] * .59 + p[2] * .11, f = Math.max(.6, Math.min(1.25, isik / Math.max(1, ref)));
    d[q] = d[q] * (1 - k) + Math.min(255, dr[0] * f) * k; d[q + 1] = d[q + 1] * (1 - k) + Math.min(255, dr[1] * f) * k; d[q + 2] = d[q + 2] * (1 - k) + Math.min(255, dr[2] * f) * k;
  }
}
// tek piksellik delikleri doldur, tek piksellik çıkıntıları sil
function hizliTemizle(c) {
  const W = c.width, H = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data;
  for (let gec = 0; gec < 2; gec++) {
    const A = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) A[i] = d[i * 4 + 3] ? 1 : 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const i = y * W + x, n = A[i - 1] + A[i + 1] + A[i - W] + A[i + W];
      if (A[i] && n <= 1) d[i * 4 + 3] = 0;
      else if (!A[i] && n >= 3) { let r = 0, gg = 0, bb = 0; for (const j of [i - 1, i + 1, i - W, i + W]) if (A[j]) { r += d[j * 4]; gg += d[j * 4 + 1]; bb += d[j * 4 + 2]; } const q = i * 4; d[q] = r / n; d[q + 1] = gg / n; d[q + 2] = bb / n; d[q + 3] = 255; }
    }
  }
  g.putImageData(im, 0, 0);
}
// c: renkli çizim (alfa eşiklenmiş), ci: kimlik tamponu
function spriteIsle(c, ci, st, T) {
  const W = c.width, H = c.height, N = W * H, OL = W / 64, g = c.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data;
  const kd = ci.getContext('2d').getImageData(0, 0, W, H).data, ID = new Int32Array(N).fill(-1);
  const op = i => d[i * 4 + 3] > 0;
  // 1) kimlikleri çöz (kenar karışımları reddedilir, komşulardan doldurulur)
  for (let i = 0; i < N; i++) {
    if (!op(i) || kd[i * 4 + 3] < 200) continue;
    const r = kd[i * 4], gg = kd[i * 4 + 1], bb = kd[i * 4 + 2];
    const ri = Math.round((r - 2) / PAL_S), gi = Math.round((gg - 2) / PAL_S), bi = Math.round((bb - 2) / PAL_S);
    if (Math.abs(r - ri * PAL_S - 2) > 8 || Math.abs(gg - gi * PAL_S - 2) > 8 || Math.abs(bb - bi * PAL_S - 2) > 8) continue;
    const p = ri + gi * PAL_N + bi * PAL_N * PAL_N; if (p >= 1 && p <= PAL_TOP && st.son[p]) ID[i] = st.son[p];
  }
  const N4 = [1, -1, W, -W];
  for (let gec = 0; gec < 4; gec++) {
    const yeni = [];
    for (let i = 0; i < N; i++) {
      if (!op(i) || ID[i] >= 0) continue;
      const x = i % W, say = {}; let en = -1, ens = 0;
      for (const o of N4) { const j = i + o; if (j < 0 || j >= N || (o === 1 && x === W - 1) || (o === -1 && x === 0)) continue; const v = ID[j]; if (v < 0) continue; say[v] = (say[v] || 0) + 1; if (say[v] > ens || (say[v] === ens && v > en)) { ens = say[v]; en = v; } }
      if (en >= 0) yeni.push(i, en);
    }
    for (let k = 0; k < yeni.length; k += 2) ID[yeni[k]] = yeni[k + 1];
  }
  for (let i = 0; i < N; i++) if (op(i) && ID[i] < 0) ID[i] = 0;
  // 2) parça istatistikleri: boyut, ortalama renk, sınır komşulukları
  const boy = new Map(), ort = new Map(), sinir = new Map(), cift = new Map();
  for (let i = 0; i < N; i++) {
    if (!op(i)) continue; const v = ID[i];
    boy.set(v, (boy.get(v) || 0) + 1);
    const o = ort.get(v) || [0, 0, 0]; o[0] += d[i * 4]; o[1] += d[i * 4 + 1]; o[2] += d[i * 4 + 2]; ort.set(v, o);
    const x = i % W;
    for (const of of N4) {
      const j = i + of; if ((of === 1 && x === W - 1) || (of === -1 && x === 0)) continue;
      const u = j >= 0 && j < N && op(j) ? ID[j] : -2; if (u === v) continue;
      sinir.set(v, (sinir.get(v) || 0) + 1);
      const ka = v * 100000 + u + 2; cift.set(ka, (cift.get(ka) || 0) + 1);
    }
  }
  for (const [v, o] of ort) { const n = boy.get(v); o[0] /= n; o[1] /= n; o[2] /= n; }
  let toplam = 0; for (const n of boy.values()) toplam += n;
  const ESIK = Math.max(KONTUR_MIN * OL * OL, toplam * KONTUR_ORAN);
  if (HATA_AYIK.desen) desenParca(d, W, H, T, ID, boy, ESIK);
  // iç konturu gereksiz olan çiftler: aynı renk ailesinden, tamamen içte kalan ışık/gölge katmanları
  const konturYok = (A, B) => {
    const ca = ort.get(A), cb = ort.get(B); if (!ca || !cb) return true;
    if ((boy.get(A) || 0) < ESIK || (boy.get(B) || 0) < ESIK) return true;
    const kapali = (cift.get(A * 100000 + B + 2) || 0) / Math.max(1, sinir.get(A) || 1);
    if (aile(ca, cb) && kapali > .8) return true;
    // neredeyse aynı renk ve küçük parça: süs gibi davran
    const fark = Math.abs(ca[0] - cb[0]) + Math.abs(ca[1] - cb[1]) + Math.abs(ca[2] - cb[2]);
    if (fark < 26 && kapali > .6) return true;
    if (parlak(cb[0], cb[1], cb[2]) < .2) return true;
    return false;
  };
  const karar = new Map();
  const cizilsin = (A, B) => { const k = A * 100000 + B; if (!karar.has(k)) karar.set(k, !konturYok(A, B)); return karar.get(k); };
  // 3) uzaklık alanları: siluete (genel hacim) ve parçaya (yerel hacim)
  // uzaklık alanı: aynı etiketli komşular içinden, farklı etiket/saydamlık sınır sayılır
  const uzak = (E) => {
    const D = new Float32Array(N), S2 = 1.41;
    for (let i = 0; i < N; i++) D[i] = E[i] >= 0 ? 99 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!D[i]) continue; const e = E[i]; let m = D[i], j;
      j = i - 1; m = Math.min(m, x > 0 && E[j] === e ? D[j] + 1 : 1);
      j = i - W; m = Math.min(m, y > 0 && E[j] === e ? D[j] + 1 : 1);
      j = i - W - 1; m = Math.min(m, x > 0 && y > 0 && E[j] === e ? D[j] + S2 : S2);
      j = i - W + 1; m = Math.min(m, x < W - 1 && y > 0 && E[j] === e ? D[j] + S2 : S2);
      D[i] = m;
    }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
      const i = y * W + x; if (!D[i]) continue; const e = E[i]; let m = D[i], j;
      j = i + 1; m = Math.min(m, x < W - 1 && E[j] === e ? D[j] + 1 : 1);
      j = i + W; m = Math.min(m, y < H - 1 && E[j] === e ? D[j] + 1 : 1);
      j = i + W + 1; m = Math.min(m, x < W - 1 && y < H - 1 && E[j] === e ? D[j] + S2 : S2);
      j = i + W - 1; m = Math.min(m, x > 0 && y < H - 1 && E[j] === e ? D[j] + S2 : S2);
      D[i] = m;
    }
    return D;
  };
  // kontur çekilmeyen komşu parçaları birleştir (birlik-bul)
  const ana = new Map(), bul = v => { let r = v; while (ana.has(r) && ana.get(r) !== r) r = ana.get(r); return r; };
  for (const v of boy.keys()) ana.set(v, v);
  for (const ka of cift.keys()) { const A = Math.floor(ka / 100000), B = ka % 100000 - 2; if (B < 0 || A <= B) continue; if (!cizilsin(A, B)) { const ra = bul(A), rb = bul(B); if (ra !== rb) ana.set(ra, rb); } }
  const Eg = new Int32Array(N), Ep = new Int32Array(N);
  for (let i = 0; i < N; i++) { if (op(i)) { Eg[i] = 0; Ep[i] = bul(ID[i]); } else Eg[i] = Ep[i] = -1; }
  const Dg = uzak(Eg), Dp = uzak(Ep);
  let y0 = H, y1 = 0; for (let i = 0; i < N; i++) if (op(i)) { const y = (i / W) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const k = new Uint8ClampedArray(d);
  const dv = (D, x, y) => x >= 0 && y >= 0 && x < W && y < H ? D[y * W + x] : 0;
  // 4) gölge bantları
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (!op(i)) continue;
    const q = i * 4, r = k[q], gg = k[q + 1], bb = k[q + 2], L = parlak(r, gg, bb);
    if (L < .14) continue;
    const isikHesap = (D, R) => { const v = D[i]; if (v > R) return 0; const gx = (x < W - 1 ? D[i + 1] : 0) - (x > 0 ? D[i - 1] : 0), gy = (y < H - 1 ? D[i + W] : 0) - (y > 0 ? D[i - W] : 0), l = Math.sqrt(gx * gx + gy * gy); if (!l) return 0; return (gx / l * .6 + gy / l * .8) * Math.max(0, 1 - (v - 1) / R); };
    let s = isikHesap(Dg, 7 * OL) * .75 + isikHesap(Dp, 4 * OL) * YEREL_GOLGE;
    const dikey = (y - y0) / Math.max(1, y1 - y0); if (dikey > .72) s -= (dikey - .72) * 1.1;
    let tn = 0;
    if (s > .5 && (boy.get(ID[i]) || 0) > 30 * OL * OL && Dp[i] >= 1.9 * OL && Dp[i] <= 3 * OL) tn = 2; else if (s > .3) tn = 1; else if (s < -.58) tn = -2; else if (s < -.24) tn = -1;
    if (!tn || !HATA_AYIK.golge) continue;
    if (L > .9 && tn > 0) continue;
    if (tn === 1) { d[q] = r + (255 - r) * .2; d[q + 1] = gg + (252 - gg) * .19; d[q + 2] = bb + (232 - bb) * .13; }
    else if (tn === 2) { d[q] = r + (255 - r) * .55; d[q + 1] = gg + (255 - gg) * .55; d[q + 2] = bb + (250 - bb) * .5; }
    else if (tn === -1) { d[q] = r * .72 + 12; d[q + 1] = gg * .72 + 10; d[q + 2] = bb * .76 + 34; }
    else { d[q] = r * .54 + 10; d[q + 1] = gg * .53 + 8; d[q + 2] = bb * .6 + 30; }
  }
  // 5) iç konturlar: önde duran parçanın çevresi, arkadaki parçanın pikseline çizilir
  const k2 = new Uint8ClampedArray(d);
  for (let i = 0; i < N; i++) {
    if (!op(i)) continue; const B = ID[i], x = i % W; let cz = false;
    for (const of of N4) {
      const j = i + of; if (j < 0 || j >= N || (of === 1 && x === W - 1) || (of === -1 && x === 0) || !op(j)) continue;
      const A = ID[j]; if (A > B && cizilsin(A, B)) { cz = true; break; }
    }
    if (!cz || !HATA_AYIK.kontur) continue;
    const q = i * 4, r = k[q], gg = k[q + 1], bb = k[q + 2];
    if (parlak(r, gg, bb) < .16) continue;
    d[q] = r * .36 + 14; d[q + 1] = gg * .34 + 10; d[q + 2] = bb * .42 + 30;
  }
  // tek piksellik kontur kırıntılarını sil (gürültü)
  for (let i = 0; i < N; i++) {
    if (!op(i)) continue; const q = i * 4; if (d[q] === k2[q] && d[q + 1] === k2[q + 1]) continue;
    const x = i % W; let ay = 0;
    for (const of of [1, -1, W, -W, W + 1, W - 1, -W + 1, -W - 1]) { const j = i + of; if (j < 0 || j >= N || Math.abs((j % W) - x) > 1) continue; const p = j * 4; if (d[p] !== k2[p] || d[p + 1] !== k2[p + 1]) ay++; }
    if (!ay) { d[q] = k2[q]; d[q + 1] = k2[q + 1]; d[q + 2] = k2[q + 2]; }
  }
  g.putImageData(im, 0, 0); return c;
}

// Bu dosya yüklenmeden önce eski yöntemle çizilmiş resimler varsa at
for (const k in RESIM) delete RESIM[k];
for (const k in URL_ON) delete URL_ON[k];
// Ottomon resmi: ön yüz 128×128, sırt 168×168 (savaştaki çizim boyutunun tam 2 katı)
const SPR_ON = 128, SPR_ARKA = 168;
yaratikResmi = function (tur, arka = false, golge = false) {
  const anahtar = tur + (arka ? 'A' : '') + (golge || '');
  if (RESIM[anahtar]) return RESIM[anahtar];
  const S = arka ? SPR_ARKA : SPR_ON, T = TUR[tur], c = tuval(S, S), g = c.getContext('2d'), Y = yaratikYerlesim(tur);
  const tasi = x => { x.scale(S / 64, S / 64); x.translate(Y.ox, Y.oy); x.scale(Y.k * (Y.sx || 1), Y.k * (Y.sy || 1)); };
  if (golge || !ROTUS) { tasi(g); yaratikCiz(g, T.s, arka, T.tip); g.setTransform(1, 0, 0, 1, 0, 0); }
  else {
    const ci = tuval(S, S), gi = ci.getContext('2d'); tasi(g); tasi(gi);
    const { vekil, st } = ciftKalem(g, gi); AKTIF_KALEM = st;
    try { yaratikCiz(vekil, T.s, arka, T.tip); } finally { AKTIF_KALEM = null; KALEM_GRUP = 0; }
    g.setTransform(1, 0, 0, 1, 0, 0);
    const a = g.getImageData(0, 0, S, S), dd = a.data; for (let i = 3; i < dd.length; i += 4) dd[i] = dd[i] > 110 ? 255 : 0; g.putImageData(a, 0, 0);
    hizliTemizle(c); ARKA_CIZIM = arka; try { spriteIsle(c, ci, st, T); } finally { ARKA_CIZIM = false; }
  }
  const hay = T.tip === 'hayalet';
  const sz = hay && (UCAN.includes(T.s.g) || T.s.ucan) && !(T.s.x || []).includes('mum');
  const once = golge ? null : new Uint8ClampedArray(g.getImageData(0, 0, S, S).data);
  yaratikPikselle(c, golge, { hayalet: sz, duz: !golge && ROTUS, kontur: hay ? karisim(T.s.v || '#c8b8ff', '#ffffff', .1) : null, isilti: T.efsane ? (T.s.v || '#ffe88a') : null });
  if (!golge && KALIN_KONTUR) kalinKontur(c, once, hay);
  if (!golge && !T.efsane && T.asama === 3) haleUygula(c, T.s.v || '#ffe88a');
  return RESIM[anahtar] = c;
};
// Dış konturu bir piksel daha kalınlaştır (yüksek çözünürlükte çizgi ince kalmasın)
let KALIN_KONTUR = true;
function kalinKontur(c, once, hay) {
  const W = c.width, H = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data, k = new Uint8ClampedArray(d);
  const kontur = i => k[i * 4 + 3] > 0 && !once[i * 4 + 3];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (k[i * 4 + 3]) continue;
    let n = 0, r = 0, gg = 0, bb = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = yy * W + xx; if (kontur(j)) { r += k[j * 4]; gg += k[j * 4 + 1]; bb += k[j * 4 + 2]; n++; } }
    if (!n) continue;
    const q = i * 4; d[q] = r / n * (hay ? 1 : .8); d[q + 1] = gg / n * (hay ? 1 : .8); d[q + 2] = bb / n * (hay ? 1 : .85); d[q + 3] = hay ? 170 : 255;
  }
  g.putImageData(im, 0, 0);
}
// Küçük çizimler (dünyada yürüyen ottomon, simgeler) için 64×64 kopya
const KUCUK = new Map();
function yaratikKucuk(tur) {
  let c = KUCUK.get(tur); if (c) return c;
  const buyuk = yaratikResmi(tur), B = buyuk.width, S = 64, f = B / S, kd = buyuk.getContext('2d').getImageData(0, 0, B, B).data;
  c = tuval(S, S); const g = c.getContext('2d'), im = g.createImageData(S, S), d = im.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let n = 0, r = 0, gg = 0, bb = 0, kar = 0;
    for (let yy = Math.floor(y * f); yy < Math.floor((y + 1) * f); yy++) for (let xx = Math.floor(x * f); xx < Math.floor((x + 1) * f); xx++) {
      const j = (yy * B + xx) * 4; if (kd[j + 3] < 128) continue; n++; r += kd[j]; gg += kd[j + 1]; bb += kd[j + 2];
      if (kd[j] * .3 + kd[j + 1] * .59 + kd[j + 2] * .11 < 50) kar++;
    }
    const top = Math.floor(f) * Math.floor(f); if (n * 2 < top) continue;
    const q = (y * S + x) * 4, kk = kar * 2 >= n ? .75 : 1; d[q] = r / n * kk; d[q + 1] = gg / n * kk; d[q + 2] = bb / n * kk; d[q + 3] = 255;
  }
  g.putImageData(im, 0, 0); KUCUK.set(tur, c); return c;
}
// Boşta önyükleme: takım (ön/sırt) ve defterdeki ottomonların resimleri oyun boştayken sırayla hazırlanır
(function onyukle() {
  const bos = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 12 }), 120));
  const sonraki = () => {
    if (!O) return null;
    for (const m of O.takim) { if (!RESIM[m.tur]) return () => yaratikResmi(m.tur); if (!RESIM[m.tur + 'A']) return () => yaratikResmi(m.tur, true); }
    for (const t in O.yakalanan) if (TUR[t] && !URL_ON[t]) return () => resimURL(t);
    for (const t in O.gorulen) if (TUR[t] && !O.yakalanan[t] && !URL_ON[t + 'G']) return () => resimURL(t, 1);
    return null;
  };
  const adim = (dl) => {
    try {
      if (!hareket && (durum === 'dunya' || durum === 'baslik')) {
        let n = 0; while (n < 6 && dl.timeRemaining() > 9) { const is = sonraki(); if (!is) break; is(); n++; }
      }
    } catch (e) { }
    setTimeout(() => bos(adim, { timeout: 2000 }), 250);
  };
  setTimeout(() => bos(adim, { timeout: 2000 }), 1500);
})();
