"use strict";
// =====================================================================
//  v14 — Camiler şehir merkezine: her kentte cami, kentin ortasına en
//  yakın uygun binayla yer değiştirir. Yollar ve kapı önleri açık kalır.
//  (icmekan.js binaları ve iç mekânları bundan sonra kurar.)
// =====================================================================
(function () {
  const YURUNUR = new Set('.gPFKBCvuNGmIXdjz0_:~=@?ı'.split(''));
  const BOS = new Set('.FPKCvNmdj0'.split(''));
  const kapiMi = c => KAPI.includes(c);
  function binalar(h) {
    const gor = new Set(), l = [];
    for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
      const ch = h.m[y][x]; if (!CATI[ch] || gor.has(x + ',' + y)) continue;
      let x1 = x; while (x1 + 1 < h.W && h.m[y][x1 + 1] === ch) x1++;
      let y1 = y; while (y1 + 1 < h.H && h.m[y1 + 1][x] === ch) y1++;
      for (let yy = y; yy <= y1; yy++) for (let xx = x; xx <= x1; xx++) gor.add(xx + ',' + yy);
      const on = h.m[y1 + 1]; if (!on) continue;
      let kapi = null; for (let xx = x; xx <= x1; xx++) if (kapiMi(on[xx])) { kapi = on[xx]; break; }
      if (!kapi) continue;
      const w = x1 - x + 1, H = y1 - y + 2;
      l.push({ x, y, w, H, kapi, cami: kapi === ')', blok: Array.from({ length: H }, (_, i) => h.m[y + i].slice(x, x1 + 1)) });
    }
    return l;
  }
  function baglanti(h) { // tüm yürünür hücrelerin bileşen sayısı ve kapı önlerinin ulaşılabilirliği
    const id = new Map(); let n = 0;
    for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
      if (!YURUNUR.has(h.m[y][x]) || id.has(x + ',' + y)) continue;
      n++; const q = [[x, y]]; id.set(x + ',' + y, n);
      while (q.length) { const [a, b] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = a + dx, Y = b + dy; if (X < 0 || Y < 0 || X >= h.W || Y >= h.H) continue; const k = X + ',' + Y; if (id.has(k) || !YURUNUR.has(h.m[Y][X])) continue; id.set(k, n); q.push([X, Y]); } }
    }
    return id;
  }
  // önemli noktalar: kapı önleri ve harita kenarındaki açık hücreler
  function onemli(h) {
    const l = [];
    for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
      const c = h.m[y][x];
      if (kapiMi(c) && h.m[y + 1] && YURUNUR.has(h.m[y + 1][x])) l.push([x, y + 1]);
      else if ((x === 0 || y === 0 || x === h.W - 1 || y === h.H - 1) && YURUNUR.has(c)) l.push([x, y]);
    }
    return l;
  }
  function grupla(h, noktalar) { const id = baglanti(h); return noktalar.map(([x, y]) => id.get(x + ',' + y) || 0); }
  function dolgu(h) { return YURUNUR.has(h.zemin) ? h.zemin : '.'; }
  function dolu(h, x, y) {
    return h.npc.some(n => n.x === x && n.y === y) || (h.esya || []).some(e => e.x === x && e.y === y) ||
      (h.engel || []).some(e => e.x === x && e.y === y) || (h.gizliEsya || []).some(e => e.x === x && e.y === y);
  }
  // A binasını (blok) B'nin yerine, B'yi A'nın yerine koymayı dene
  function dene(h, A, B) {
    const yedek = h.m.map(r => r.slice());
    const eski = new Set();
    for (const Q of [A, B]) for (let i = 0; i < Q.H; i++) for (let j = 0; j < Q.w; j++) eski.add((Q.x + j) + ',' + (Q.y + i));
    const yer = (P, Q) => ({ x: Q.x + Math.round((Q.w - P.w) / 2), y: Q.y + Q.H - P.H }); // Q'nun yerine P: alt kenar hizalı, ortalı
    const yA = yer(A, B), yB = yer(B, A);
    const once = onemli(h), onceGrup = grupla(h, once);
    const f = dolgu(h);
    for (const Q of [A, B]) for (let i = 0; i < Q.H; i++) for (let j = 0; j < Q.w; j++) h.m[Q.y + i][Q.x + j] = f;
    const yaz = (P, p) => {
      for (let i = 0; i < P.H; i++) for (let j = 0; j < P.w; j++) {
        const X = p.x + j, Y = p.y + i;
        if (X < 0 || Y < 0 || X >= h.W || Y >= h.H) return false;
        const k = X + ',' + Y, c = h.m[Y][X];
        if (!eski.has(k) && (!BOS.has(c) || dolu(h, X, Y))) return false;
        if (eski.has(k) && c !== f) return false; // diğer yeni blokla çakışma
        h.m[Y][X] = P.blok[i][j];
      }
      // kapı önleri yürünür olmalı, aynı çatı rengi komşu binaya yapışmamalı
      for (let j = 0; j < P.w; j++) if (kapiMi(P.blok[P.H - 1][j])) { const r = h.m[p.y + P.H]; if (!r || !YURUNUR.has(r[p.x + j]) || dolu(h, p.x + j, p.y + P.H)) return false; }
      const cat = P.blok[0][0];
      for (let i = -1; i <= P.H; i++) for (const j of [-1, P.w]) if (h.m[p.y + i] && h.m[p.y + i][p.x + j] === cat) return false;
      for (const i of [-1]) for (let j = 0; j < P.w; j++) if (h.m[p.y + i] && h.m[p.y + i][p.x + j] === cat) return false;
      return true;
    };
    let ok = yaz(A, yA) && yaz(B, yB);
    if (ok) { // bağlantı korunmalı: önceden aynı bileşendeki önemli noktalar yine aynı bileşende
      const sonra = grupla(h, once);
      for (let i = 0; i < once.length && ok; i++) for (let j = i + 1; j < once.length; j++) if (onceGrup[i] && onceGrup[i] === onceGrup[j] && sonra[i] !== sonra[j]) { ok = false; break; }
      for (const [x, y] of onemli(h)) if (!grupla(h, [[x, y]])[0]) { ok = false; break; }
      if (ok) { const yeni = onemli(h), g2 = grupla(h, yeni), ana = g2.filter(Boolean).sort((a, b) => g2.filter(v => v === b).length - g2.filter(v => v === a).length)[0]; if (yeni.some(([x, y], i) => kapiMi(h.m[y - 1] && h.m[y - 1][x]) && g2[i] !== ana)) ok = false; }
    }
    if (!ok) { h.m = yedek; return false; }
    return true;
  }
  const SABIT = new Set(['H', 'D']); // şifahane ve oyuncunun evi yerinde kalır
  window.CAMI_TASINDI = [];
  for (const k in HARITALAR) {
    const h = HARITALAR[k]; if (h.ic) continue;
    const l = binalar(h), A = l.find(b => b.cami); if (!A || l.length < 3) continue;
    const orta = [l.reduce((s, b) => s + b.x + b.w / 2, 0) / l.length, l.reduce((s, b) => s + b.y + b.H / 2, 0) / l.length];
    const uz = b => Math.hypot(b.x + b.w / 2 - orta[0], (b.y + b.H / 2 - orta[1]) * 1.2);
    const aday = l.filter(b => b !== A && !b.cami && !SABIT.has(b.kapi) && uz(b) < uz(A) - 3).sort((a, b) => uz(a) - uz(b));
    for (const B of aday) if (dene(h, A, B)) { CAMI_TASINDI.push(k); break; }
  }
})();
