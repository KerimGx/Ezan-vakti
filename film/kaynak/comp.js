/* Kurgu/birleştirme motoru: 3B katmanları gökyüzü, ışık, parçacık ve yazıyla birleştirir.
   renderFrame(t) tamamen deterministiktir (aynı t → aynı kare). */
const W = 1920, H = 1080, cv = document.getElementById('c'), g = cv.getContext('2d', { alpha: false, willReadFrequently: true });
let TL, IMG = {}, META = {}, DEVE = [[], []], CLOUD = [], NOISE = [], DOTS = [], GLOWS = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t;
const rnd = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const load = u => new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => j(new Error('yüklenemedi: ' + u)); i.src = u });

/* gökyüzü: [konum, renk] geçişleri, yıldız ve bulut miktarı */
const NIGHT = [[0, [3, 6, 20]], [.35, [8, 16, 44]], [.62, [26, 40, 82]], [.8, [48, 62, 104]]];
const LOOK = {
  karanlik: { sky: [[0, [4, 6, 16]], [.4, [12, 17, 38]], [.62, [34, 40, 66]]], stars: .55, cloud: .6, cc: [70, 78, 110], dust: { n: 260, v: 260, c: [150, 150, 175], a: .20 } },
  baslik: { sky: [[0, [5, 9, 28]], [.35, [20, 28, 66]], [.55, [96, 72, 92]], [.68, [214, 142, 96]]], stars: .8, cloud: .35, cc: [190, 130, 110], dust: { n: 120, v: 60, c: [240, 200, 150], a: .18 }, sun: [.5, .60, [255, 190, 120], 780, .55] },
  dogum: { sky: [[0, [8, 14, 44]], [.25, [32, 38, 84]], [.42, [128, 84, 104]], [.56, [226, 146, 110]]], stars: .9, cloud: .5, cc: [200, 130, 120], star: [.5, .15], dust: { n: 60, v: 14, c: [255, 205, 150], a: .3 } },
  yetim: { sky: [[0, [58, 88, 140]], [.3, [146, 146, 160]], [.52, [250, 196, 138]]], cloud: .9, cc: [255, 214, 170], sun: [.17, .42, [255, 206, 140], 760, .75], dust: { n: 120, v: 70, c: [255, 222, 170], a: .28 } },
  emin: { sky: [[0, [56, 40, 92]], [.25, [150, 72, 92]], [.45, [244, 132, 66]], [.62, [255, 196, 106]]], cloud: 1, cc: [255, 150, 96], sun: [.60, .455, [255, 196, 110], 860, 1], disc: [.60, .455, 62, [255, 238, 200]], dust: { n: 170, v: 90, c: [255, 190, 110], a: .34 } },
  hira: { sky: NIGHT, stars: 1.25, milky: 1, cloud: .25, cc: [70, 90, 140], dust: { n: 40, v: 10, c: [190, 205, 255], a: .16 } },
  oku: { sky: [[0, [4, 8, 28]], [.35, [16, 28, 70]], [.7, [60, 76, 124]]], stars: 1.1, dust: { n: 150, v: 10, c: [255, 220, 160], a: .5, front: 1 } },
  davet: { sky: [[0, [22, 28, 62]], [.25, [74, 58, 92]], [.5, [210, 128, 92]]], stars: .3, cloud: .8, cc: [210, 130, 110], dust: { n: 420, v: 330, c: [235, 180, 125], a: .30, front: 1 } },
  mirac: { sky: [[0, [3, 6, 24]], [.35, [12, 22, 62]], [.62, [44, 60, 116]]], stars: 1.5, milky: 1, dust: { n: 40, v: 8, c: [210, 220, 255], a: .18 } },
  yol: { sky: [[0, [4, 8, 28]], [.3, [14, 26, 64]], [.5, [48, 66, 112]]], stars: .9, cloud: .35, cc: [90, 110, 160], moon: [.74, .17, 46], dust: { n: 170, v: 120, c: [190, 205, 240], a: .22 } },
  sevr: { sky: [[0, [14, 20, 54]], [.3, [50, 56, 104]], [.58, [136, 122, 150]]], stars: .7, moon: [.60, .24, 34], dust: { n: 70, v: 9, c: [200, 215, 255], a: .35, front: 1 } },
  medine: { sky: [[0, [52, 104, 158]], [.22, [128, 160, 180]], [.42, [250, 208, 156]]], cloud: 1, cc: [255, 226, 196], sun: [.11, .385, [255, 196, 118], 880, .62], dust: { n: 110, v: 24, c: [255, 232, 180], a: .4 }, birds: [16, .30, 5] },
  ates: { sky: NIGHT.map(([p, c]) => [p * .8, c]), stars: 1, cloud: .4, cc: [80, 80, 110], dust: { n: 200, v: 16, up: 46, c: [255, 160, 70], a: .7, front: 1 } },
  fetih: { sky: [[0, [44, 100, 166]], [.22, [130, 164, 190]], [.42, [255, 214, 158]]], cloud: 1, cc: [255, 228, 196], sun: [.15, .30, [255, 200, 124], 900, .62], dust: { n: 90, v: 26, c: [255, 232, 190], a: .34 }, birds: [44, .26, 2] },
  veda: { sky: [[0, [70, 92, 142]], [.22, [172, 140, 140]], [.42, [255, 196, 124]]], cloud: 1.1, cc: [255, 206, 156], sun: [.70, .30, [255, 206, 126], 860, .72], dust: { n: 150, v: 40, c: [255, 220, 160], a: .4 } },
  vefat: { sky: [[0, [3, 6, 22]], [.35, [12, 20, 54]], [.6, [40, 54, 98]]], stars: 1.1, milky: .6, cloud: .3, cc: [80, 96, 140], moon: [.80, .17, 40, 1], dust: { n: 40, v: 8, c: [255, 210, 150], a: .22 } },
  ravza: { sky: [[0, [58, 92, 156]], [.3, [148, 142, 172]], [.55, [252, 190, 146]]], cloud: 1, cc: [255, 206, 180], sun: [.06, .42, [255, 190, 126], 860, .62], dust: { n: 70, v: 16, c: [255, 230, 190], a: .3 }, birds: [36, .30, 8] },
};
const CAP = { dogum: ['571', 'Mekke'], yetim: ['Çocukluk', 'Yetim büyüyen bir çocuk'], emin: ['Gençlik', 'Kervan yolları'], hira: ['610', 'Nur Dağı · Hira'], davet: ['Davet', 'Mekke yılları'], mirac: ['İsrâ ve Miraç', 'Kudüs'], yol: ['622', 'Hicret'], medine: ['Medine', 'Mescid-i Nebevî'], ates: ['630', 'Mekke\'nin fethi'], veda: ['632', 'Arafat · Vedâ Haccı'], vefat: ['8 Haziran 632', 'Medine'], ravza: ['Bugün', 'Mescid-i Nebevî · Medine'] };
/* kamera: yakınlaşma ve kayma, katman derinliğine göre (paralaks) */
const CAM = { karanlik: [1.02, 1.07, -10, 14, 0, 0], baslik: [1.07, 1.10, 14, 24, 0, -4], dogum: [1.10, 1.02, 0, 0, 14, -6], yetim: [1.03, 1.08, -20, 20, 0, 0], emin: [1.05, 1.05, 22, -22, 0, 0], hira: [1.02, 1.10, 0, 0, -8, 10], oku: [1.00, 1.09, 0, 0, 0, 0], davet: [1.0, 1.09, 0, 0, 0, 0], mirac: [1.09, 1.02, 0, 0, -10, 34], yol: [1.04, 1.06, 18, -18, 0, 0], sevr: [1.09, 1.01, 6, -6, 0, 0], medine: [1.02, 1.09, -8, 8, 0, 0], ates: [1.05, 1.03, -20, 20, 0, 0], fetih: [1.09, 1.02, -12, 12, 6, -4], veda: [1.03, 1.08, -14, 14, 0, 0], vefat: [1.07, 1.02, 10, -10, 0, 6], ravza: [1.03, 1.08, 16, -10, 4, -4] };
const BLOOM = {};
function bloom(c, n) { const w = 1040, h = 585, q = mk(w, h), x = q.getContext('2d'); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), a = d.data, th = n === 'oku' ? 150 : 178; for (let i = 0; i < a.length; i += 4) { const k = clamp((a[i] - th) / 60) * (a[i] > a[i + 2] * 1.12 ? 1 : 0) * a[i + 3] / 255; a[i] = 255; a[i + 1] = 158; a[i + 2] = 70; a[i + 3] = 255 * k } x.putImageData(d, 0, 0); const o = mk(w, h), y = o.getContext('2d'); y.globalCompositeOperation = 'lighter'; for (const [b, k] of [[2, .6], [6, 1], [15, 1]]) { y.filter = `blur(${b}px)`; y.globalAlpha = k; y.drawImage(q, 0, 0); if (b > 5) y.drawImage(q, 0, 0) } return o }
const DEPTH = { sky: .16, far: .34, mid: 1, near: 2.1 };

function vn(w, h, seed, sc, oct, sx = 1) { // değer gürültüsü → Float32
  const P = new Float32Array(65536), r = rnd(seed); for (let i = 0; i < 65536; i++) P[i] = r();
  const out = new Float32Array(w * h), at = (x, y) => P[((x & 255) + (y & 255) * 256)];
  for (let y = 0; y < h; y++)for (let x = 0; x < w; x++) {
    let s = 0, a = 1, n = 0, fx = x / sc * sx, fy = y / sc;
    for (let o = 0; o < oct; o++) { const ix = Math.floor(fx), iy = Math.floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); s += a * mix(mix(at(ix, iy), at(ix + 1, iy), u), mix(at(ix, iy + 1), at(ix + 1, iy + 1), u), v); n += a; a *= .52; fx = fx * 2.03 + 11.3; fy = fy * 2.03 + 5.7 } out[y * w + x] = s / n
  } return out
}
function glow(c) { const k = c.join(); if (GLOWS[k]) return GLOWS[k]; const q = mk(256, 256), x = q.getContext('2d'), d = x.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 24; i++) { const u = i / 24; d.addColorStop(u, rgb(c, Math.pow(1 - u, 2.6))) } x.fillStyle = d; x.fillRect(0, 0, 256, 256); return GLOWS[k] = q }
function add(c, x, y, r, a, mode = 'lighter') { if (a <= .002) return; g.globalCompositeOperation = mode; g.globalAlpha = Math.min(1, a); g.drawImage(glow(c), x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }

async function init(ids) {
  TL = await (await fetch('timeline.json')).json(); const fonts = [['Amiri', 'amiri-arabic-400-normal'], ['AmiriQ', 'amiri-quran-arabic-400-normal'], ['Corm', 'cormorant-garamond-latin-500-normal', 1], ['CormI', 'cormorant-garamond-latin-500-italic', 1], ['EB', 'eb-garamond-latin-400-normal', 1], ['EBI', 'eb-garamond-latin-400-italic', 1]];
  for (const [n, f, ext] of fonts) { for (const [file, ur] of ext ? [[f, 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02DC,U+2000-206F'], [f.replace('latin', 'latin-ext'), 'U+0100-0130,U+0132-0151,U+0154-02BA,U+1E00-1E9F,U+1EF2-1EFF']] : [[f, 'U+0-10FFFF']]) { const F = new FontFace(n, `url(f/${file}.woff2)`, { unicodeRange: ur }); await F.load(); document.fonts.add(F) } }
  const need = new Set(TL.shots.filter(s => ids.includes(s.id) && s.img && s.img !== 'alem').map(s => s.img));
  for (const n of need) { META[n] = await (await fetch(`lay/${n}.json`)).json(); IMG[n] = {}; for (const l of META[n].layers) { const im = await load(`lay/${n}_${l}.png`); const c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0); IMG[n][l] = c; if (['dogum', 'ates', 'davet', 'mirac', 'vefat', 'oku'].includes(n)) BLOOM[n + l] = bloom(c, n) } }
  if (need.has('emin') || need.has('yol')) for (const v of [0, 1]) for (let i = 0; i < 16; i++)DEVE[v].push(await load(`spr/deve${v}_${String(i).padStart(2, '0')}.png`));
  for (let k = 0; k < 2; k++) { const w = 1100, h = 330, n = vn(w, h, 5 + k * 9, 150, 6, .42), c = mk(w, h), x = c.getContext('2d'), d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const y = (i / w | 0) / h, X = (i % w) / w, e = Math.sin(Math.PI * y) ** .8 * sm(0, .12, X) * sm(1, .88, X); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = 255 * clamp((n[i] - .5) * 3.1) * e } x.putImageData(d, 0, 0); CLOUD.push(c) }
  const r = rnd(99); for (let k = 0; k < 6; k++) { const c = mk(480, 270), x = c.getContext('2d'), d = x.createImageData(480, 270); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() + r() + r() - 1.5) * 74; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } x.putImageData(d, 0, 0); NOISE.push(c) }
  if (ids.includes('alem')) DOTS = await (await fetch('land.json')).json()
}
const tint = {}; function cloudC(k, c) { const key = k + c.join(); if (tint[key]) return tint[key]; const s = CLOUD[k], q = mk(s.width, s.height), x = q.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = rgb(c); x.fillRect(0, 0, s.width, s.height); return tint[key] = q }

function camOf(id, p) { const c = CAM[id], e = p * .85 + .15 * sm(0, 1, p); return { z: mix(c[0], c[1], e), x: mix(c[2], c[3], e), y: mix(c[4], c[5], e) } }
function xf(id, p, d) { const c = camOf(id, p), z = 1 + (c.z - 1) * (.45 + .55 * d); return { z, x: c.x * d, y: c.y * d } } // katman dönüşümü
function pt(id, p, d, u, v) { const k = xf(id, p, d); return [W / 2 + (u - .5) * W * 1.0 * k.z + k.x, H / 2 + (v - .5) * H * k.z + k.y, k.z] }
function drawLayer(id, img, l, p, a = 1) { const k = xf(id, p, DEPTH[l]), w = W * k.z, h = H * k.z; g.globalAlpha = a; g.drawImage(IMG[img][l], W / 2 - w / 2 + k.x, H / 2 - h / 2 + k.y, w, h); g.globalAlpha = 1; const B = BLOOM[img + l]; if (B && !(img === 'oku' && l === 'near')) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (img === 'vefat' ? .16 : 1) * .72 + (img === 'vefat' ? .012 : .07) * Math.sin(NOW * 7.3) * Math.sin(NOW * 4.1 + 1); g.drawImage(B, W / 2 - w / 2 + k.x, H / 2 - h / 2 + k.y, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' } }

function stars(L, t, seed, k, rise = 0) {
  const r = rnd(seed), n = 1100; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    let x = r() * (W + 160) - 80, y = r() * H * .95; const m = Math.pow(r(), 7), ph = r() * 6.28, sp = 1 + r() * 3, hue = r(), far = .3 + r();
    if (rise) y = ((y + (t - L.t0) * rise * 9 * far) % (H * .95)); x += Math.sin(seed) * t * 1.2;
    const tw = .72 + .28 * Math.sin(t * sp + ph), a = L.stars * (.16 + .84 * m) * tw * sm(H * .82, H * .1, y) * k; if (a < .02) continue;
    const s = .7 + 1.7 * m; g.fillStyle = hue < .2 ? `rgba(255,220,180,${a})` : hue < .5 ? `rgba(190,210,255,${a})` : `rgba(255,255,255,${a})`;
    if (rise > .02) { g.globalAlpha = .55; g.fillRect(x - s * .3, y - rise * 2.4 * far, s * .6, rise * 2.4 * far); g.globalAlpha = 1; g.beginPath(); g.arc(x, y, s * .8, 0, 6.3); g.fill() } else { g.beginPath(); g.arc(x, y, s * .8, 0, 6.3); g.fill() }
    if (m > .55) { g.globalAlpha = a * .5; g.drawImage(glow([190, 210, 255]), x - 11, y - 11, 22, 22); g.globalAlpha = 1 }
  } g.globalCompositeOperation = 'source-over'
}
function milky(t, k) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(W * .52, H * .24); g.rotate(-.42); g.globalAlpha = .20 * k; g.drawImage(cloudC(0, [130, 150, 215]), -1300, -190, 2600, 400); g.globalAlpha = .13 * k; g.drawImage(cloudC(1, [235, 190, 170]), -1200, -110, 2400, 230); g.restore(); const r = rnd(404); g.fillStyle = 'rgba(225,232,255,.34)'; for (let i = 0; i < 900; i++) { const u = (r() - .5) * 2300, v = (r() + r() + r() - 1.5) * 150, x = W * .52 + u * .913 + v * .408, y = H * .24 - u * .408 + v * .913, s = .5 + r() * .8; if (y < H * .6) g.fillRect(x, y, s, s) } }
function moon(m, id, p) { if (m[3]) { const [x, y] = pt(id, p, DEPTH.sky, m[0], m[1]), r = m[2]; add([170, 190, 235], x, y, r * 9, .5); g.fillStyle = '#efece0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.globalAlpha = .26; g.drawImage(cloudC(0, [120, 122, 140]), 300, 60, 260, 200, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; const d = g.createRadialGradient(x + r * .35, y, r * .8, x + r * .35, y, r * 1.42); d.addColorStop(0, 'rgba(10,16,44,0)'); d.addColorStop(1, 'rgba(10,16,44,.95)'); g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); return } const [x, y] = pt(id, p, DEPTH.sky, m[0], m[1]), r = m[2]; add([170, 190, 235], x, y, r * 9, .42); add([225, 232, 255], x, y, r * 2.6, .5); const c = mk(r * 2 + 4, r * 2 + 4), q = c.getContext('2d'); q.translate(r + 2, r + 2); q.fillStyle = '#f3f1e6'; q.beginPath(); q.arc(0, 0, r, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; q.filter = 'blur(1.2px)'; q.beginPath(); q.arc(-r * .48, -r * .22, r * .90, 0, 7); q.fill(); g.drawImage(c, x - r - 2, y - r - 2) }

function dust(D, t, seed, dir = 1) {
  const r = rnd(seed); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < D.n; i++) {
    const z = .35 + r() * r() * 2.2, bx = r(), by = r(), ph = r() * 6.28; let x = ((bx * W * 1.3 + dir * t * D.v * z) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * .15, y = by * H * (D.up ? 1.2 : 1) + Math.sin(t * .7 + ph) * 16 * z; if (D.up) { y = H * 1.05 - ((by * H + t * D.up * z) % (H * .9)); x += Math.sin(t * 1.3 + ph) * 24 }
    else y = H * (.28 + .74 * by) + Math.sin(t * .7 + ph) * 16 * z;
    const a = D.a * (.35 + .65 * Math.sin(t * 1.1 + ph) ** 2) * (D.up ? sm(H * .15, H * .7, y) : 1); g.globalAlpha = clamp(a); const s = 2.2 * z + 1.4, st = Math.min(26, D.v * z * .035); g.drawImage(glow(D.c), x - s - st, y - s, 2 * s + 2 * st, 2 * s)
  } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
}
function birds(B, t, seed, id, p) { const [n, cy, sd] = B, r = rnd(sd * 77); g.strokeStyle = 'rgba(30,26,34,.78)'; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const ox = (r() - .5) * 560, oy = (r() - .5) * 170, s = 5 + r() * 6, ph = r() * 6.28, v = 40 + r() * 12; const a = t * .22 + r() * .5, x = W * .12 + ox + t * v * 1.35 + Math.sin(a) * 60, y = H * cy + oy + Math.cos(a * 1.3) * 34 - t * 2, f = Math.sin(t * (8.5 + r() * 3) + ph) * (Math.sin(t * .6 + ph) > -.4 ? 1 : .15); g.lineWidth = s * .2; g.beginPath(); g.moveTo(x - s, y - f * s * .55); g.quadraticCurveTo(x - s * .4, y - s * .28 - f * s * .2, x, y); g.quadraticCurveTo(x + s * .4, y - s * .28 - f * s * .2, x + s, y - f * s * .55); g.stroke() } }
function camels(t, id, p, n, y0, sc, spd, dark, gap) { // ray: sırt çizgisi
  const k = xf(id, p, DEPTH.mid); const spr = [];
  for (let i = 0; i < n; i++) { const u = CREST[id].x0 + t * spd - i * gap * sc / 1; const v = crest(id, u); const [x, y] = [W / 2 + (u - .5) * W * k.z + k.x, H / 2 + (v - .5) * H * k.z + k.y]; const w = 640 * sc * k.z * 1.0, h = 400 * sc * k.z, slope = Math.atan2((crest(id, u + .01) - crest(id, u - .01)) * H, .02 * W); const cyc = u * W / (sc * 640 / 4.4 * 1.16) + i * .37; spr.push([x, y, w, h, slope, ((Math.floor(cyc * 16) % 16) + 16) % 16, i % 2]) }
  g.strokeStyle = 'rgba(40,20,12,.8)'; g.lineWidth = Math.max(1, 2.2 * sc);
  for (let i = 0; i + 1 < n; i++) { const a = spr[i + 1], b = spr[i]; const x1 = a[0] + a[2] * .39, y1 = a[1] - a[3] * .80, x2 = b[0] - b[2] * .33, y2 = b[1] - b[3] * .55; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 16 * sc, x2, y2); g.stroke() }
  for (const [x, y, w, h, s, f, v] of spr) { g.save(); g.translate(x, y); g.rotate(s * .7); if (dark) g.filter = dark; g.drawImage(DEVE[v][f], -w * .5, -h * .955, w, h); g.restore() } g.filter = 'none'
}
const CREST = { emin: { x0: .06 }, yol: { x0: .14 } }, crestCache = {};
function crest(id, u) { // orta katmanın üst sınırını alfa kanalından bul
  if (!crestCache[id]) { const c = IMG[id].mid, w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, a = new Float32Array(w); for (let x = 0; x < w; x++) { let y = 0; while (y < h && d[(y * w + x) * 4 + 3] < 128) y++; a[x] = y / h } const b = new Float32Array(w); for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let q = -26; q <= 26; q++) { const X = x + q; if (X >= 0 && X < w) { s += a[X]; n++ } } b[x] = s / n } crestCache[id] = b } const b = crestCache[id]; return b[Math.round(clamp(u) * (b.length - 1))] + .0035
}
function web(t, id, p) { // Sevr: örümcek ağı
  const k = xf(id, p, DEPTH.near), cx = W / 2 + (-.075) * W * k.z + k.x, cy = H / 2 + (-.13) * H * k.z + k.y, R = 250 * k.z, r = rnd(77), n = 17, A = []; const s = sm(0, 5, t); for (let i = 0; i < n; i++)A.push([i / n * 6.283 + (r() - .5) * .16, .86 + r() * .5]);
  g.save(); g.translate(cx, cy); g.rotate(Math.sin(t * .7) * .008); g.lineWidth = 1.1; const P = (i, q) => { const a = A[(i + n) % n]; return [Math.cos(a[0]) * a[1] * R * q * 1.12, Math.sin(a[0]) * a[1] * R * q * .92] };
  for (let i = 0; i < n; i++) { const e = P(i, 1.25); g.strokeStyle = `rgba(215,225,255,${.34 * s})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(e[0], e[1]); g.stroke() }
  for (let j = 1; j < 17; j++) { const q = (j / 17) ** .9; for (let i = 0; i < n; i++) { const a = P(i, q), b = P(i + 1, q), m = [(a[0] + b[0]) / 2 * .93, (a[1] + b[1]) / 2 * .93 + 3 * q]; const li = .5 + .5 * Math.sin(i * 1.3 + j * .35 - t * .8); g.strokeStyle = `rgba(222,232,255,${(.14 + .34 * li) * s})`; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); if ((i * 7 + j * 13) % 9 === 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = s * (.3 + .6 * li); g.drawImage(glow([210, 225, 255]), a[0] - 6, a[1] - 6, 12, 12); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' } } } g.restore()
}
function rays(x, y, c, a, t, n = 14, len = 1500, seed = 3) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); const r = rnd(seed); for (let i = 0; i < n; i++) { const an = r() * 6.283 + Math.sin(t * .07 + i) * .06, w = .03 + r() * .07, al = a * (.35 + .65 * Math.sin(t * .35 + r() * 6.3) ** 2); const d = g.createRadialGradient(0, 0, 0, 0, 0, len); d.addColorStop(0, rgb(c, al)); d.addColorStop(1, rgb(c, 0)); g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - w) * len, Math.sin(an - w) * len); g.lineTo(Math.cos(an + w) * len, Math.sin(an + w) * len); g.fill() } g.restore() }
let COL = null;
function column(x, y, w, a, c = [255, 236, 200]) { // yumuşak kenarlı, tabanda eriyen ışık sütunu
  if (a <= .003) return; if (!COL) { COL = mk(256, 256); const q = COL.getContext('2d'), d = q.createImageData(256, 256); for (let j = 0; j < 256; j++)for (let i = 0; i < 256; i++) { const u = Math.abs(i - 127.5) / 127.5, v = j / 255, k = (j * 256 + i) * 4, wd = 1 - .35 * v; d.data[k] = 255; d.data[k + 1] = 238; d.data[k + 2] = 208; d.data[k + 3] = 255 * (Math.exp(-((u / wd * 3.4) ** 2)) * .55 + Math.exp(-((u / wd * 9) ** 2)) * .45) * (1 - sm(.80, 1, v)) * (.55 + .45 * (1 - v)) } q.putImageData(d, 0, 0) }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a); g.drawImage(COL, x - w, -40, 2 * w, y + 70); g.restore(); return g.save(); g.globalCompositeOperation = 'lighter'; for (const [k, q] of [[1, .35], [.45, .5], [.12, .8]]) { const d = g.createLinearGradient(x - w * k, 0, x + w * k, 0); for (let i = 0; i <= 12; i++) { const u = i / 12; d.addColorStop(u, rgb(c, a * q * Math.sin(Math.PI * u) ** 2.4)) } g.fillStyle = d; g.fillRect(x - w * k, -10, 2 * w * k, y + 10) } g.restore() }

function sky(L, id, p, t, seed) {
  const G = g.createLinearGradient(0, 0, 0, H); for (const [q, c] of L.sky) G.addColorStop(q, rgb(c)); g.fillStyle = G; g.fillRect(0, 0, W, H);
  if (L.milky) milky(t, L.milky); if (L.stars) stars(L, t, seed, 1, L.rise || 0);
  if (L.sun) { const [u, v, c, r, a] = L.sun, [x, y] = pt(id, p, DEPTH.sky, u, v); const S = 'screen'; add(c, x, y, r * 1.6, .62 * a, S); add(c, x, y, r * .6, .75 * a, S); if (!L.disc && id !== 'baslik' && id !== 'ravza') { add([255, 214, 140], x, y, r * .26, .95, S); add([255, 240, 205], x, y, r * .11, 1, S); add([255, 240, 205], x, y, r * .07, 1, S) } }
  if (L.disc) { const [u, v, r, c] = L.disc, [x, y] = pt(id, p, DEPTH.sky, u, v); add([255, 220, 160], x, y, r * 3, .9); g.fillStyle = rgb(c); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }
  if (L.moon) moon(L.moon, id, p);
  if (L.cloud) { const k = xf(id, p, DEPTH.sky); for (const [q, y, w, h, a, v] of [[0, .13, 2600, 340, .5, 7], [1, .26, 2300, 230, .55, 11], [0, .37, 2100, 130, .5, 15]]) { g.globalAlpha = a * L.cloud * .8; g.drawImage(cloudC(q, L.cc), W / 2 - w / 2 + k.x + (t - 8) * v * (q ? -1 : 1), H * y - h / 2 + k.y, w, h) } g.globalAlpha = 1 }
}
function text(s, x, y, font, size, col, a, o = {}) { if (a <= .003) return; s = s.replace(/'/g, '’'); g.save(); g.globalAlpha = clamp(a); g.font = `${size}px ${font}`; g.textAlign = o.al || 'center'; g.textBaseline = 'alphabetic'; if (o.ls) g.letterSpacing = o.ls + 'px'; if (o.rtl) g.direction = 'rtl'; if (o.gl) { g.shadowColor = o.gl; g.shadowBlur = o.gb || 30; g.fillStyle = col; g.fillText(s, x, y) } if (o.sh) { g.shadowColor = `rgba(0,0,0,${o.sh})`; g.shadowBlur = 16; g.shadowOffsetY = 1; g.fillStyle = col; g.fillText(s, x, y); g.shadowBlur = 5 } g.fillStyle = col; g.fillText(s, x, y); g.restore() }
function rule(x, y, w, a) { if (a <= 0) return; const d = g.createLinearGradient(x - w, 0, x + w, 0); d.addColorStop(0, 'rgba(241,216,154,0)'); d.addColorStop(.5, `rgba(241,216,154,${a})`); d.addColorStop(1, 'rgba(241,216,154,0)'); g.fillStyle = d; g.fillRect(x - w, y, 2 * w, 1.6); g.save(); g.translate(x, y + .8); g.rotate(Math.PI / 4); g.fillStyle = `rgba(241,216,154,${a})`; g.fillRect(-4.5, -4.5, 9, 9); g.restore() }
function shade(y0, y1, a) { const d = g.createLinearGradient(0, H * y0, 0, H * y1); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, `rgba(0,0,0,${a})`); g.fillStyle = d; g.fillRect(0, H * Math.min(y0, y1), W, H * Math.abs(y1 - y0)) }
function star8(x, y, r, rot, a, lw = 1.4) { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = `rgba(241,216,154,${a})`; g.lineWidth = lw; for (const q of [0, Math.PI / 4]) { g.save(); g.rotate(q); g.strokeRect(-r, -r, 2 * r, 2 * r); g.restore() } g.restore() }
function girih(cx, cy, a, t, R = 620) { // sekiz köşeli yıldızlardan ağır dönen tezyinat
  for (let k = 0; k < 6; k++) { const r = R * (.32 + k * .13), n = 8 + k * 4 | 0; g.save(); g.translate(cx, cy); g.rotate(t * .012 * (k % 2 ? -1 : 1)); for (let i = 0; i < 16; i++) { const q = i / 16 * 6.283; star8(Math.cos(q) * r, Math.sin(q) * r, r * .135, q, a * (1 - k * .13), 1.1) } g.restore() }
}
const HAFIZA = { besmele: 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ', oku: 'ٱقۡرَأۡ بِٱسۡمِ رَبِّكَ ٱلَّذِي خَلَقَ', rahmet: 'وَمَآ أَرۡسَلۡنَٰكَ إِلَّا رَحۡمَةٗ لِّلۡعَٰلَمِينَ', salavat: 'اللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى اٰلِ سَيِّدِنَا مُحَمَّدٍ' };
const GOLD = '#f1d89a', PAPER = '#fbf4e4';

function globe(t, d) { // âlem: noktalardan oluşan dünya; ışık Hicaz'dan yayılır
  const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#02040c'); G.addColorStop(1, '#071026'); g.fillStyle = G; g.fillRect(0, 0, W, H); stars({ stars: .9 }, t, 1234, 1); const e = sm(9.5, 15, t), R = mix(430, 1150, sm(0, 1, e)), cx = W / 2, cy = mix(H * .47, H * 1.72, e), a0 = sm(0, 1.6, t);
  add([60, 110, 190], cx, cy, R * 1.42, .55 * a0); const b = g.createRadialGradient(cx - R * .3, cy - R * .45, R * .1, cx, cy, R); b.addColorStop(0, '#12305a'); b.addColorStop(.7, '#0a1a38'); b.addColorStop(1, '#050c1e'); g.globalAlpha = a0; g.fillStyle = b; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.globalAlpha = 1;
  const lon0 = (44 - 6 + t * .9) * Math.PI / 180, lat0 = mix(20, 8, e) * Math.PI / 180, front = clamp((t - 1.6) / 9) * 185, s0 = Math.sin(lat0), c0 = Math.cos(lat0), mk = [39.83 * Math.PI / 180, 21.42 * Math.PI / 180]; g.globalCompositeOperation = 'lighter'; const gl = glow([255, 200, 110]);
  for (const [lo, la, q] of DOTS) { const L = lo * Math.PI / 180, B = la * Math.PI / 180, dl = L - lon0, cz = s0 * Math.sin(B) + c0 * Math.cos(B) * Math.cos(dl); if (cz < .02) continue; const x = cx + R * Math.cos(B) * Math.sin(dl), y = cy - R * (c0 * Math.sin(B) - s0 * Math.cos(B) * Math.cos(dl)); if (y > H + 5) continue; const dist = Math.acos(clamp(Math.sin(B) * Math.sin(mk[1]) + Math.cos(B) * Math.cos(mk[1]) * Math.cos(L - mk[0]), -1, 1)) * 57.3, on = sm(dist - 2, dist + 9, front), wave = Math.exp(-(((front - dist) / 7) ** 2)); const s = Math.pow(R / 430, .55) * 3.1 * (.6 + .4 * cz); const tw = .7 + .3 * Math.sin(t * 1.7 + q * 40); g.fillStyle = `rgba(${mix(70, 255, on) | 0},${mix(105, 206, on) | 0},${mix(165, 130, on) | 0},${a0 * (.35 + .65 * cz) * mix(.75, 1 * tw, on)})`; g.fillRect(x - s / 2, y - s / 2, s, s); if ((on > .5 && q > .86) || wave > .3) { g.globalAlpha = a0 * (wave > .3 ? .42 * wave : .5 * tw) * cz; const r = Math.pow(R / 430, .6) * 13; g.drawImage(gl, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1 } }
  const dl = mk[0] - lon0, X = cx + R * Math.cos(mk[1]) * Math.sin(dl), Y = cy - R * (c0 * Math.sin(mk[1]) - s0 * Math.cos(mk[1]) * Math.cos(dl)); g.globalCompositeOperation = 'source-over'; add([255, 214, 140], X, Y, 120 * (1 + e * .8), a0 * .9 * sm(.8, 2.4, t)); add([255, 246, 225], X, Y, 26, a0 * sm(.8, 2.4, t));
  const rim = g.createRadialGradient(cx, cy, R * .985, cx, cy, R * 1.06); rim.addColorStop(0, 'rgba(130,185,255,0)'); rim.addColorStop(.18, `rgba(140,190,255,${.42 * a0})`); rim.addColorStop(1, 'rgba(90,150,255,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = rim; g.beginPath(); g.arc(cx, cy, R * 1.06, 0, 2 * Math.PI); g.closePath(); g.moveTo(cx + R * .985, cy); g.arc(cx, cy, R * .985, 0, 2 * Math.PI, true); g.closePath(); g.fill(); g.globalCompositeOperation = 'source-over'
}

function shot(s, T, G) {
  const t = T - s.t0, D = s.t1 - s.t0, id = s.id, p = clamp((t + .7) / (D + 1.4)), L = { ...(LOOK[id] || {}) }, seed = 1000 + TL.shots.indexOf(s) * 37, vo = s.voice0 - s.t0;
  if (id === 'besmele') { g.fillStyle = '#04070f'; g.fillRect(0, 0, W, H); const a = sm(.6, 2.6, t) * sm(D + .1, D - 1.2, t); add([40, 60, 110], W / 2, H / 2, 900, .55 * a); add([200, 150, 80], W / 2, H * .5, 640, .26 * a); girih(W / 2, H / 2, .15 * a, t, 760); dust({ n: 70, v: 10, c: [255, 220, 160], a: .3 }, T, seed); text(HAFIZA.besmele, W / 2, H * .535, 'AmiriQ', 124, GOLD, a, { rtl: 1, gl: 'rgba(255,200,110,.55)', gb: 46 }); text('Rahmân ve Rahîm olan Allah\'ın adıyla', W / 2, H * .70, 'CormI', 40, PAPER, sm(1.8, 3.4, t) * sm(D + .1, D - 1.2, t) * .88, { ls: 1 }); return }
  if (id === 'alem') { globe(t, D);  const v = vo, a = sm(v - 1.2, v + .6, t) * sm(v + 10.4, v + 9.2, t); if (a > 0) { g.fillStyle = `rgba(2,5,14,${.56 * a})`; g.fillRect(0, 0, W, H); text(HAFIZA.rahmet, W / 2, H * .455, 'AmiriQ', 100, GOLD, a, { rtl: 1, gl: 'rgba(255,200,110,.5)', gb: 40 }); rule(W / 2, H * .56, 220, a * .8); text('“Biz seni ancak âlemlere rahmet olarak gönderdik.”', W / 2, H * .645, 'CormI', 54, PAPER, a, { sh: .6 }); text('Enbiyâ sûresi, 107', W / 2, H * .70, 'EB', 27, GOLD, a * .85, { ls: 3 }) }
    const b = sm(v + 10.6, v + 12.6, t) * sm(D - .2, D - 2.4, t); if (b > 0) { text(HAFIZA.salavat, W / 2, H * .33, 'Amiri', 70, GOLD, b, { rtl: 1, gl: 'rgba(255,200,110,.5)', gb: 40 }); rule(W / 2, H * .43, 200, b * .8); text('Âlemlere Rahmet', W / 2, H * .53, 'Corm', 84, PAPER, b, { sh: .5 }); text('Salât ve selâm, Peygamber Efendimiz Hz. Muhammed\'in (s.a.v.) üzerine olsun.', W / 2, H * .60, 'CormI', 37, PAPER, sm(v + 11.8, v + 13.8, t) * sm(D - .2, D - 2.4, t) * .92, { sh: .6 }) } return }
  const img = s.img, ly = META[img].layers;
  if (id === 'mirac') { L.rise = 7 * sm(vo + D * .30, vo + D * .60, t); L.t0 = s.t0 + vo + D * .30 } if (id === 'baslik') { L.sun = [...L.sun]; L.sun[4] = .15 + .75 * sm(0, 4, t) }
  sky(L, id, p, T, seed);
  if (id === 'dogum') { const k = sm(vo + 2, vo + 6.5, t), [x, y] = pt(id, p, DEPTH.sky, L.star[0], L.star[1]), tw = .92 + .08 * Math.sin(T * 3.1); add([190, 205, 255], x, y, 50 + 210 * k, (.35 + .5 * k) * tw); add([255, 250, 235], x, y, 9 + 24 * k, 1); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.2 + .7 * k) * tw; g.translate(x, y); for (let q = 0; q < 8; q++) { g.rotate(Math.PI / 8); const w = (q % 2 ? 70 : 118) * (.5 + .75 * k); g.drawImage(glow([235, 240, 255]), -w, -2.2, 2 * w, 4.4) } g.restore() }
  if (id === 'mirac') { const k = sm(vo + 6.2, vo + 9.5, t), [x, y] = pt(id, p, DEPTH.mid, META[img].top[0], META[img].top[1]); column(x, y + 46, 330, .80 * k); add([255, 236, 205], x, 0, 760, .34 * k); add([255, 236, 205], x, y + 20, 420, .22 * k) }
  for (const l of ly) {
    if (l === 'near' && L.dust && !L.dust.front) dust(L.dust, T, seed);
    if (l === 'mid' && id === 'emin') { }
    if (id === 'yetim' && l === 'mid') { g.save(); g.translate(0, 26); drawLayer(id, img, l, p); g.restore() }
    drawLayer(id, img, l, p);
    if (l === 'far' && L.sun) { const [u, v, c, r, a] = L.sun, [x, y] = pt(id, p, DEPTH.sky, u, v); add(c, x, y + 30, r * .9, .26 * a, 'screen') }
    if (l === 'mid') {
      if (id === 'emin') camels(t, id, p, 6, 0, .30, .027, null, .40);
      if (id === 'yol') camels(t, id, p, 2, 0, .22, .0200, 'brightness(.42) saturate(.35) hue-rotate(185deg)', .42);
      if (id === 'hira') { const [x, y] = pt(id, p, DEPTH.mid, META[img].peak[0], META[img].peak[1] - .01), k = .45 + .55 * sm(vo + 4, vo + 9, t); add([255, 226, 180], x, y, 460 * k, .26 * k); add([255, 246, 228], x, y, 120 * k, .34 * k); column(x, y + 20, 200, .5 * sm(vo + 6.5, vo + 10, t)) }
      if (id === 'vefat') { const [x, y] = pt(id, p, DEPTH.mid, META[img].oda[0], META[img].oda[1]), fl = .9 + .1 * Math.sin(T * 9) * Math.sin(T * 5.3); add([255, 176, 90], x, y + 10, 300, .16 * fl); const k = sm(vo + 1.5, vo + 7.5, t), yy = mix(y - 60, H * .10, k), q = sm(vo + 1, vo + 2.6, t); add([255, 232, 190], x, yy, 150, .8 * q); add([255, 250, 235], x, yy, 34, q); column(x, y - 30, 120, .34 * q * sm(D, D - 3, t)) }
      if (id === 'davet') { for (const [u, v, r] of [[.30, .66, 200], [.72, .63, 170], [.40, .60, 120], [.61, .59, 100]]) { const [x, y] = pt(id, p, 1, u, v); add([255, 160, 80], x, y, r * 1.6, .26 * (.85 + .15 * Math.sin(T * 7 + u * 30))) } }
      if (id === 'dogum') { const [x, y] = pt(id, p, 1, META[img].kaaba[0], META[img].kaaba[1]); add([255, 190, 120], x, y + 30, 420, .20) }
      if (L.sun) { const [u, v, c, r, a] = L.sun, [x, y] = pt(id, p, DEPTH.sky, u, v); add(c, x, y + 60, r * 1.5, .22 * a, 'screen'); rays(x, y, c, .016 * a, T, 34, 1700, seed) }
    }
  }
  if (id === 'sevr') web(t, id, p);
  if (id === 'oku') { const k = sm(.8, vo + 1.5, t), x = W * .5, y = H * .42; add([255, 226, 170], x, y, 1000, .62 * k); add([255, 246, 226], x, y, 380, .42 * k); rays(x, y, [255, 226, 170], .05 * k, T, 54, 1500, 9) }
  if (L.birds) birds(L.birds, t, seed, id, p); if (L.dust && L.dust.front) dust(L.dust, T, seed);
  if (id === 'ates') { add([255, 120, 40], W * .5, H * .9, 1100, .16 + .02 * Math.sin(T * 6)) }
  if (id === 'davet') { const k = xf(id, p, 1); g.globalCompositeOperation = 'lighter'; for (const [q, y, a, v] of [[0, .72, .16, 60], [1, .58, .12, 90]]) { g.globalAlpha = a; g.drawImage(cloudC(q, [225, 160, 110]), -500 + (t * v) % 500, H * y - 200, 3000, 460) } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
  if (['fetih', 'medine', 'veda', 'ravza'].includes(id)) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = `rgba(255,176,96,${id === 'fetih' ? .16 : .28})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over' }
  // yazılar
  if (id === 'baslik') { const a = sm(1.2, 3.2, t) * sm(D + .2, D - 1.1, t), w = 1 + .02 * p; g.save(); g.translate(W / 2, H * .36); g.scale(w, w); add([255, 210, 140], 0, -20, 560, .30 * a); text('ÂLEMLERE RAHMET', 0, 0, 'Corm', 132, PAPER, a, { ls: 14, sh: .45, gl: 'rgba(255,200,120,.45)', gb: 40 }); rule(0, 48, 330 * sm(1.6, 3.6, t), a); text('Hz. Muhammed\'in (s.a.v.) hayatı', 0, 112, 'CormI', 50, GOLD, sm(2.3, 4, t) * sm(D + .2, D - 1.1, t), { ls: 2, sh: .5 }); g.restore() }
  if (id === 'oku') { const a = sm(vo - 1.1, vo + .8, t) * sm(D + .1, D - 1.0, t); if (a > 0) { const d = g.createRadialGradient(W / 2, H * .47, 60, W / 2, H * .47, 900); d.addColorStop(0, `rgba(10,8,14,${.62 * a})`); d.addColorStop(.6, `rgba(10,8,14,${.42 * a})`); d.addColorStop(1, 'rgba(10,8,14,0)'); g.fillStyle = d; g.fillRect(0, 0, W, H); text(HAFIZA.oku, W / 2, H * .465, 'AmiriQ', 128, '#ffe7b0', a, { rtl: 1, gl: 'rgba(255,200,100,.75)', gb: 54 }); rule(W / 2, H * .575, 220, a * .85); text('“Yaratan Rabbinin adıyla oku!”', W / 2, H * .665, 'CormI', 62, PAPER, sm(vo - .4, vo + 1.2, t) * a, { sh: .8 }); text('Alak sûresi, 1', W / 2, H * .72, 'EB', 27, GOLD, a * .9, { ls: 3, sh: .8 }) } }
  if (CAP[id]) { const q = t - (id === 'mirac' ? vo + 5.9 : 0), a = sm(.8, 1.9, q) * sm(6.6, 5.4, q), dx = (1 - sm(.8, 2.4, q)) * -18; if (a > 0) { const d = g.createRadialGradient(90, 90, 0, 90, 90, 760); d.addColorStop(0, `rgba(0,0,0,${.42 * a})`); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 900, 560); text(CAP[id][0], 118 + dx, 150, 'Corm', 76, PAPER, a, { al: 'left', sh: .55 }); g.fillStyle = `rgba(241,216,154,${a})`; g.fillRect(92 + dx, 92, 2.5, 116); text(CAP[id][1], 120 + dx, 200, 'EB', 33, GOLD, a, { al: 'left', ls: 1.2, sh: .6 }) } }
}
const VG = mk(W, H); { const x = VG.getContext('2d'), d = x.createRadialGradient(W / 2, H * .5, H * .52, W / 2, H * .5, H * 1.12); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.52)'); x.fillStyle = d; x.fillRect(0, 0, W, H) }
const B2 = mk(W, H), b2 = B2.getContext('2d'), XF = 1.3;
let NOW = 0;
function renderFrame(T) { NOW = T;
  const i = Math.max(0, TL.shots.findIndex(s => T < s.t1)), s = TL.shots[i], n = TL.shots[i + 1], k = n ? sm(s.t1 - XF, s.t1, T) : 0; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  if (k > 0) { shot(n, T); b2.drawImage(cv, 0, 0); shot(s, T); g.globalAlpha = k; g.drawImage(B2, 0, 0); g.globalAlpha = 1 } else shot(s, T);
  g.drawImage(VG, 0, 0);
  const u = TL.subs.find(q => T >= q.t0 - .25 && T < q.t1 + .25); if (u) { const a = sm(u.t0 - .25, u.t0 + .15, T) * sm(u.t1 + .25, u.t1 - .05, T); g.globalAlpha = a; shade(.80, 1, .5); g.globalAlpha = 1; text(u.s, W / 2, H * .925, 'EB', 43, '#fffaf0', a, { sh: .9, ls: .3 }) }
  const f = Math.round(T * 24); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .05; const o = (f * 131) % 97, c = NOISE[f % 6]; g.imageSmoothingEnabled = false; g.drawImage(c, -o * 2, -(o * 53 % 61) * 2, 2160, 1215); g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const b = Math.max(1 - sm(0, 1.2, T), sm(TL.total - 1.6, TL.total - .1, T)); if (b > 0) { g.fillStyle = `rgba(0,0,0,${b})`; g.fillRect(0, 0, W, H) }
}
async function frame(T, q = .94) { renderFrame(T); return cv.toDataURL('image/jpeg', q).slice(23) }
