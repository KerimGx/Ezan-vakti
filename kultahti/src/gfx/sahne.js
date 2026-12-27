// Simülasyonu ekrana çeviren sahne: kamera, derinlik sıralama, ışık, parçacık, hasar sayıları.
import { FLOOR, WALL } from '../world/grid.js';
import { rgba } from './gl.js';
import { RARITY } from '../data/items.js';
export const HW = 32, HH = 16;
export const iso = (x, y) => [(x - y) * HW, (x + y) * HH];
export const dunyaYon = (sx, sy) => { const x = sx / HW + sy / HH, y = sy / HH - sx / HW, l = Math.hypot(x, y) || 1, g = Math.hypot(sx, sy); return { x: x / l * g, y: y / l * g }; };
const YON = [['E', 0], ['SE', 0], ['S', 0], ['SE', 1], ['E', 1], ['NE', 1], ['N', 0], ['NE', 0]], YEDEK = { S: ['SE', 'E'], E: ['SE', 'NE'], N: ['NE', 'E'], SE: ['S', 'E'], NE: ['N', 'E'] };
const yon8 = v => YON[Math.round(Math.atan2((v.x + v.y) / 2, v.x - v.y) / (Math.PI / 4)) & 7];
const EL = { ates: [1, 0.5, 0.15], soguk: [0.35, 0.7, 1], zehir: [0.4, 1, 0.3], balta: [1, 0.95, 0.8] };
const h2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const ORTAM = { kir: { amb: [0.3, 0.33, 0.46], ton: [0.97, 1, 1.06], kah: 7.4 }, mezar: { amb: [0.17, 0.165, 0.225], ton: [1.03, 1, 0.98], kah: 7 }, magara: { amb: [0.2, 0.16, 0.165], ton: [1.06, 0.99, 0.94], kah: 6.8 }, kamp: { amb: [0.32, 0.31, 0.42], ton: [1.06, 1, 0.95], kah: 4.5 } };

export class Sahne {
  constructor(gl) { this.gl = gl; this.par = []; this.sayi = []; this.leke = []; this.sars = 0; this.kam = null; this.kol = []; this.yaraT = 0; }
  dunya(w) {
    this.w = w; this.ortam = ORTAM[w.kat < 0 ? 'kamp' : w.f.kind]; this.tema = w.kat < 0 ? 'kir' : w.f.kind;
    this.sis = new Float32Array(w.g.w * w.g.h * 2); this.sisD = new Uint8Array(w.g.w * w.g.h * 4); this.par = []; this.sayi = []; this.leke = []; this.kol = []; this.kam = null;
    const M = w.map; this.sabit = [...M.props.map(o => ({ ...o, tip: 'n' })), ...M.npc.map(o => ({ ...o, tip: 'npc' })), ...M.shrines.map(o => ({ o, x: o.x, y: o.y, tip: 'sunak' })), ...M.chests.map(o => ({ o, x: o.x, y: o.y, tip: 'sandik' }))];
    if (M.waypoint) this.sabit.push({ ...M.waypoint, k: 'gecit', tip: 'n' });
    this.sabit.push({ ...M.exit, k: w.kat < 0 ? 'kapi' : 'merdiven', tip: 'cikis' });
  }
  sac(x, y, n, { r = [1, 1, 1], hiz = 2, yuk = 2.4, om = 0.6, boy = 2, isik = false, yer = 9, z = 0.5 } = {}) {
    for (let i = 0; i < n && this.par.length < 700; i++) { const a = Math.random() * 6.283, v = hiz * (0.3 + Math.random()); this.par.push({ x, y, z: z + Math.random() * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: yuk * (0.3 + Math.random()), t: 0, om: om * (0.6 + Math.random() * 0.8), r, boy: Math.random() < 0.4 ? boy + 1 : boy, isik, yer }); }
  }
  // Simülasyon olaylarını görsel etkiye çevirir.
  olay(e) {
    if (e.t === 'vurus') {
      const kemik = e.m.def.gorsel === 'iskelet', hay = e.m.def.gorsel === 'hayalet';
      this.sac(e.x, e.y, e.krit ? 16 : 8, { r: kemik ? [0.85, 0.8, 0.65] : hay ? [0.4, 0.8, 1] : [0.6, 0.04, 0.05], isik: hay, hiz: e.krit ? 3.2 : 2.2 });
      if (!kemik && !hay && Math.random() < 0.5) this.lekele(e.x, e.y, [0.34, 0.02, 0.03]);
      this.sayi.push({ x: e.x, y: e.y, n: e.n, t: 0, r: e.krit ? [1, 0.75, 0.15] : [1, 1, 1], b: e.krit ? 2 : 1 }); if (e.krit) this.sars = Math.max(this.sars, 2.5);
    } else if (e.t === 'yara') { this.yaraT = 0.5; this.sars = Math.max(this.sars, 3); this.sac(e.x, e.y, 6, { r: [0.7, 0.03, 0.04] }); this.sayi.push({ x: e.x, y: e.y, n: e.n, t: 0, r: [1, 0.25, 0.2], b: 1 }); }
    else if (e.t === 'oldu') { const k = e.m.def.gorsel === 'iskelet'; this.sac(e.x, e.y, 26, { r: k ? [0.85, 0.8, 0.65] : e.m.def.ucar ? [0.4, 0.8, 1] : [0.55, 0.03, 0.04], isik: !!e.m.def.ucar, hiz: 3, yuk: 3.4, om: 0.9, boy: 2 }); if (!k && !e.m.def.ucar) for (let i = 0; i < 3; i++) this.lekele(e.x + Math.random() - 0.5, e.y + Math.random() - 0.5, [0.3, 0.02, 0.03]); if (e.m.boss) this.sars = 12; }
    else if (e.t === 'patla') { const yer = e.tur === 'yer'; this.sac(e.x, e.y, yer ? 10 : 34, { r: yer ? [0.45, 0.38, 0.3] : [1, 0.45, 0.1], isik: !yer, hiz: yer ? 1.6 : 4, yuk: 3.5, om: 0.6 }); this.kol.push({ x: e.x, y: e.y, t: 0, om: 0.35, R: e.r, r: yer ? [0.5, 0.4, 0.3] : [1, 0.5, 0.15] }); this.sars = Math.max(this.sars, yer ? 2.5 : 4); if (!yer) this.lekele(e.x, e.y, [0.06, 0.05, 0.05]); }
    else if (e.t === 'kasirga') { this.kol.push({ x: e.x, y: e.y, t: 0, om: 0.28, R: e.r, r: [0.9, 0.9, 1] }); this.sac(e.x, e.y, 18, { r: [0.7, 0.7, 0.8], hiz: 5, yuk: 0.8, om: 0.3, isik: true }); }
    else if (e.t === 'nara' || e.t === 'sunak') { this.kol.push({ x: e.x, y: e.y, t: 0, om: 0.6, R: 5, r: e.t === 'sunak' ? [0.4, 0.8, 1] : [1, 0.6, 0.2] }); this.sars = Math.max(this.sars, 3); }
    else if (e.t === 'halka' || e.t === 'evre' || e.t === 'cagir') { this.kol.push({ x: e.x ?? e.m.x, y: e.y ?? e.m.y, t: 0, om: 0.5, R: 3, r: e.t === 'cagir' ? [0.6, 0.3, 1] : EL[e.el] || EL.ates }); this.sars = Math.max(this.sars, 4); }
    else if (e.t === 'isinla') { this.sac(e.x, e.y, 20, { r: [0.6, 0.3, 1], isik: true }); this.sac(e.x2, e.y2, 20, { r: [0.6, 0.3, 1], isik: true }); }
    else if (e.t === 'bossSavur' || e.t === 'sars') this.sars = Math.max(this.sars, e.g || 4);
    else if (e.t === 'seviye') { const p = this.w.p; this.kol.push({ x: p.x, y: p.y, t: 0, om: 1, R: 4, r: [1, 0.85, 0.35] }); this.sac(p.x, p.y, 60, { r: [1, 0.85, 0.35], isik: true, hiz: 1.6, yuk: 5, om: 1.2 }); }
    else if (e.t === 'sondu') this.sac(e.x, e.y, 5, { r: EL[e.tur] || [1, 1, 1], isik: true, hiz: 1.5, om: 0.3 });
  }
  lekele(x, y, r) { this.leke.push({ x, y, r, k: (Math.random() * 4) | 0, a: 0.85 }); if (this.leke.length > 160) this.leke.shift(); }
  anim(ad, a, yon, t, dongu, fps) {
    const K = this.gl.meta.karakter[ad]; if (!K) return null; let [y, ters] = yon8(yon); const A = K.anim[a]; let k = null;
    if (A) { k = A[y] ? y : YEDEK[y].find(q => A[q]) || Object.keys(A)[0]; if (k) { const n = A[k], i = dongu ? Math.floor(t * fps) % n : Math.min(n - 1, Math.floor(t * n)); return [this.gl.kare[`${ad}/${a}/${k}/${i}`], ters, true]; } }
    return [this.gl.kare[`${ad}/dur/${y}/0`], ters, false];
  }
  ciz(dt, an) {
    const { gl, w } = this, { g, p, map: M } = w, W = gl.w, H = gl.h, isiklar = [], parlak = [];
    // --- kamera ---
    const [px, py] = iso(p.x, p.y), hx = px + p.yon.x * 10 - p.yon.y * 10, hy = py - 22;
    if (!this.kam) this.kam = [hx, hy]; const kk = 1 - Math.exp(-dt * 9); this.kam[0] += (hx - this.kam[0]) * kk; this.kam[1] += (hy - this.kam[1]) * kk;
    this.sars = Math.max(0, this.sars - dt * 16); const s = this.sars;
    const cx = this.kam[0] + (Math.random() - 0.5) * s - W / 2, cy = this.kam[1] + (Math.random() - 0.5) * s - H / 2, ox = Math.floor(cx), oy = Math.floor(cy); this.org = [cx, cy];
    const E = (x, y, z = 0) => [(x - y) * HW - ox, (x + y) * HH - oy - z * HH * 1.6];
    // --- sis ---
    const hz = Math.min(1, dt * 7); for (let i = 0; i < w.vis.length; i++) { this.sis[i * 2] += ((w.vis[i] ? 1 : 0) - this.sis[i * 2]) * hz; this.sis[i * 2 + 1] += ((w.kesif[i] ? 1 : 0) - this.sis[i * 2 + 1]) * hz; this.sisD[i * 4] = this.sis[i * 2] * 255; this.sisD[i * 4 + 1] = this.sis[i * 2 + 1] * 255; this.sisD[i * 4 + 3] = 255; }
    gl.sisYukle(g.w, g.h, this.sisD);
    gl.basla('renk', [0.012, 0.01, 0.018]);
    // --- zemin ---
    const liste = [], kahD = p.x + p.y, a0 = Math.floor((oy / HH - 4)), a1 = Math.ceil((oy + H) / HH + 6), b0 = Math.floor(ox / HW - 2), b1 = Math.ceil((ox + W) / HW + 2);
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) {
      if ((a + b) & 1) continue; const x = (a + b) >> 1, y = (a - b) >> 1; if (x < 0 || y < 0 || x >= g.w || y >= g.h) continue; const i = g.i(x, y); if (!w.kesif[i]) continue;
      const c = g.cells[i]; if (!c) continue; const n = h2(x, y), sx = (x - y) * HW - ox, sy = (x + y) * HH - oy;
      if (c === FLOOR) { const k = gl.kare[`z/${this.tema}/${x & 3}${y & 3}`], v = 0.88 + n * 0.2; if (k) gl.dort(sx + k[4], sy + k[5], sx + k[4] + k[2], sy + k[5] + k[3], k[0], k[1], k[0] + k[2], k[1] + k[3], rgba(v, v, v), x - 0.5, y + 0.5, x + 0.5, y - 0.5, x + 0.5, y + 1.5, x + 1.5, y + 0.5); }
      else if (c === WALL) liste.push([x + y + 1, () => { const on = x + y + 1 > kahD && Math.abs(sx - (px - ox)) < 46 && sy + HH - (py - oy) > 0 && sy - (py - oy) < 78, v = 0.9 + n * 0.16; gl.kareCiz(`d/${this.tema}/${(n * 4) | 0}`, sx, sy, { renk: rgba(v, v, v, on ? 0.34 : 1), gx: x + 0.5, gy: y + 0.5 }); }]);
    }
    for (const l of this.leke) { const [x, y] = E(l.x, l.y); gl.kareCiz(`leke/${l.k}`, x | 0, y | 0, { renk: rgba(...l.r, l.a), gx: l.x, gy: l.y }); }
    // --- yerdeki uyarı halkaları ---
    for (const z of w.bolge) if (!z.bizim) { const [x, y] = E(z.x, z.y), f = Math.max(0, z.t / z.gecik), R = z.r * HW * 1.42 / 64; gl.kareCiz('cember', x, y, { renk: rgba(1, 0.25, 0.1, 0.9), sx: R, sy: R }); gl.kareCiz('cember', x, y, { renk: rgba(1, 0.5, 0.1, 0.9), sx: R * f, sy: R * f }); isiklar.push([z.x, z.y, z.r * 1.5, [0.7 * f, 0.25 * f, 0.05]]); if (z.tur === 'gok' && z.t > 0) { const q = E(z.x, z.y, (1 - f) * 16); parlak.push(['hale', q[0], q[1], [1, 0.5, 0.15], 0.45]); } }
    // --- sabit eşyalar ---
    const golge = (x, y, k, gx, gy) => gl.kareCiz('golge', x, y, { sx: k, sy: k, gx, gy });
    for (const o of this.sabit) {
      const X = o.x + 0.5, Y = o.y + 0.5, [x, y] = E(X, Y); if (x < -90 || x > W + 90 || y < -30 || y > H + 130) continue;
      const ad = o.tip === 'sunak' ? (o.o.acik ? 'sunakBos' : 'sunak') : o.tip === 'sandik' ? (o.o.acik ? 'sandikAcik' : 'sandik') : o.tip === 'npc' && o.k === 'sandik' ? 'depo' : o.k, r = h2(o.x * 7, o.y * 3), yan = Math.sin(an * 9 + r * 40) * 0.05 + Math.sin(an * 23 + r * 9) * 0.03;
      const duz = ad === 'kemik' || ad === 'merdiven', cz = () => { if (!duz && gl.kare['n/' + ad]) golge(x, y, 1.1, X, Y); gl.kareCiz('n/' + ad, x | 0, y | 0, { ters: r > 0.5 && !['merdiven', 'kapi', 'gecit'].includes(ad) && o.tip !== 'npc', gx: X, gy: Y, sy: o.tip === 'npc' ? 1 + Math.round(Math.sin(an * 2 + r * 9)) * 0.013 : 1 }); };
      if (duz) cz(); else liste.push([o.x + o.y + 1, cz]);
      if (ad === 'mesale' || ad === 'ates') { const b = ad === 'ates'; isiklar.push([X, Y, (b ? 7.5 : 4.6) * (1 + yan), [0.62 + yan, 0.34, 0.13]]); if (w.vis[g.i(o.x, o.y)]) { const q = E(X, Y, b ? 0.35 : 1.75); parlak.push(['hale', q[0], q[1], [0.75, 0.33, 0.08], (b ? 0.75 : 0.42) * (1 + yan * 2)]); if (Math.random() < dt * (b ? 26 : 9)) this.par.push({ x: X, y: Y, z: b ? 0.4 : 1.8, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, vz: 1.4, t: 0, om: 0.9, r: [1, 0.5, 0.12], boy: 1, isik: true, yer: -9, hafif: 1 }); } }
      else if (ad === 'sunak') isiklar.push([X, Y, 3.4, [0.12, 0.32, 0.55]]); else if (ad === 'gecit') isiklar.push([X, Y, 3, [0.15, 0.25, 0.6]]); else if (ad === 'portal') { isiklar.push([X, Y, 4, [0.2, 0.35, 0.8]]); const q = E(X, Y, 1.4); parlak.push(['hale', q[0], q[1], [0.25, 0.4, 0.9], 1 + yan * 3]); } else if (o.tip === 'cikis') isiklar.push([X, Y, 3.2, [0.4, 0.28, 0.14]]);
    }
    // --- ganimet ---
    for (const o of w.yer) { const [x, y] = E(o.x, o.y, Math.max(0, Math.sin(Math.min(1, o.t * 3) * Math.PI)) * 0.9); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue; const ad = o.esya ? 'e/' + o.esya.taban : o.altin ? 'e/altin' : 'e/iksir' + (o.iksir === 'can' ? 'Can' : 'Mana'), k = gl.kare[ad], [gx, gy] = [o.x, o.y];
      liste.push([o.x + o.y - 0.2, () => { golge(x, y, 0.5, gx, gy); if (k) { const b = o.esya ? 20 / Math.max(k[2], k[3]) : 12 / Math.max(k[2], k[3]); gl.kareCiz([k[0], k[1], k[2], k[3], -k[2] / 2, -k[3]], x | 0, y + 2 | 0, { sx: b, sy: b, gx, gy }); } else gl.kareCiz('beyaz', x - 3, y - 6, { sx: 1.5, sy: 1.5, renk: o.altin ? rgba(1, 0.8, 0.2) : rgba(0.8, 0.8, 0.85), gx, gy }); }]);
      if (o.esya && o.esya.nadir !== 'siradan' && w.vis[g.i(o.x | 0, o.y | 0)]) { const c = RARITY[o.esya.nadir].renk, C = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), u = { buyulu: 0.25, nadir: 0.6, essiz: 1 }[o.esya.nadir]; isiklar.push([o.x, o.y, 1.6 + u, C.map(v => v * 0.45 * (0.5 + u))]); if (u > 0.5) parlak.push(['isin', x, y, C, u]); } }
    // --- canavarlar ---
    for (const m of w.mon) {
      const [x0, y0] = E(m.x, m.y); if (x0 < -90 || x0 > W + 90 || y0 < -40 || y0 > H + 130) continue; const ci = g.i(m.x | 0, m.y | 0); if (this.sis[ci * 2] < 0.03) continue; if (m.olu && m.ht > 1.1) continue;
      const ucar = m.def.ucar, vuruyor = m.hal === 'vur' || m.hal === 'savur' || m.hal === 'buyu' || m.hal === 'atil', sure = m.hal === 'vur' ? m.vurSure + 0.3 : m.hal === 'savur' ? m.def.vurus + 0.45 : m.hal === 'atil' ? 1.4 : 0.8;
      const A = this.anim(m.def.gorsel, vuruyor ? 'attack' : m.hal === 'yuru' || m.hal === 'sicra' ? 'walk' : 'dur', m.yon, vuruyor ? Math.min(0.999, m.ht / sure) : an + m.sev * 0.37 + m.x * 0.01, !vuruyor, 7 + m.hiz * 1.6); if (!A) continue;
      liste.push([m.x + m.y, () => {
        let x = x0, y = y0, sy = m.def.boy * (m.boss ? 1 : 1), sx = sy, a = ucar ? 0.86 : 1; const renk0 = m.def.renk || [1, 1, 1], rr = RANKS_RENK[m.rank] || [1, 1, 1];
        if (!m.olu) { golge(x, y, m.boss ? 2 : 1.15 * m.def.boy, m.x, m.y); if (ucar) y -= 7 + Math.sin(an * 2.4 + m.x) * 3; else if (!A[2]) y -= m.hal === 'yuru' ? Math.abs(Math.sin(an * 9 + m.y)) * 3 : 0; if (m.hal === 'dur' || m.hal === 'uyku') sy *= 1 + Math.sin(an * 2.6 + m.y * 3) * 0.012;
          if (vuruyor && !A[2]) { const f = Math.min(1, m.ht / sure), it = f < 0.45 ? -4 * f / 0.45 : 9 * (1 - f) / 0.55; x += (m.yon.x - m.yon.y) * it; y += (m.yon.x + m.yon.y) * it * 0.5; } if (m.hal === 'sicra') y -= Math.sin(Math.min(1, m.ht / 0.45) * Math.PI) * 14; if (m.sersem > 0) x += Math.sin(an * 60) * 1.2; }
        else { const f = Math.min(1, m.ht / 0.55); sy *= 1 - f * 0.78; sx *= 1 + f * 0.18; a *= 1 - Math.max(0, (m.ht - 0.35) / 0.75); if (ucar) y -= m.ht * 26; }
        const so = m.yavas > 0 ? [0.6, 0.8, 1.35] : [1, 1, 1]; gl.kareCiz(A[0], Math.round(x), Math.round(y), { ters: !!A[1], sx, sy, renk: rgba(renk0[0] * rr[0] * so[0], renk0[1] * rr[1] * so[1], renk0[2] * rr[2] * so[2], a), gx: m.x, gy: m.y, flas: m.vurulma < 0.07 ? 0.75 : 0, gizle: 1 });
      }]);
      if (!m.olu) { if (m.boss) isiklar.push([m.x, m.y, 4.6, [0.6, 0.25, 0.06]]); else if (m.rank === 'essiz') isiklar.push([m.x, m.y, 2.6, [0.4, 0.3, 0.1]]); else if (ucar) isiklar.push([m.x, m.y, 2.2, [0.08, 0.25, 0.35]]); else if (m.def.element === 'ates') isiklar.push([m.x, m.y, 1.9, [0.4, 0.13, 0.03]]); }
    }
    // --- kahraman ---
    { const sal = p.hal === 'saldir', at = p.hal === 'atil', tip = sal ? 'attack' : at || p.hal === 'yuru' ? 'walk' : p.olu ? 'death' : 'dur', A = this.anim('akinci', tip, p.yon, sal || p.olu ? Math.min(0.999, p.ht / (p.olu ? 0.9 : p.sure)) : an, !sal && !p.olu, at ? 20 : 10.5);
      if (A && !this.gizli) liste.push([p.x + p.y + 0.01, () => { const [x, y] = E(p.x, p.y); golge(x, y, 1.25, p.x, p.y); if (at) for (let i = 1; i < 4; i++) { const [a, b] = E(p.x - p.yon.x * i * 0.55, p.y - p.yon.y * i * 0.55); gl.kareCiz(A[0], a | 0, b | 0, { ters: !!A[1], renk: rgba(1, 0.5, 0.35, 0.3 / i), gx: p.x, gy: p.y }); }
        const f = p.olu && !A[2] ? Math.min(1, p.ht / 0.7) : 0; gl.kareCiz(A[0], Math.round(x), Math.round(y), { ters: !!A[1], sy: (1 - f * 0.75) * (tip === 'dur' ? 1 + Math.sin(an * 2.2) * 0.012 : 1), renk: p.yavas > 0 ? rgba(0.7, 0.85, 1.3) : rgba(1, 1, 1), gx: p.x, gy: p.y, flas: this.yaraT > 0.43 ? 0.6 : 0 }); }]); }
    liste.sort((a, b) => a[0] - b[0]); for (const l of liste) l[1]();
    // --- mermiler ve parçacıklar ---
    for (const s of w.mermi) { const [x, y] = E(s.x, s.y, 0.9), c = EL[s.tur] || EL.balta; if (s.tur === 'balta') { const k = gl.kare['e/baltacik'], d = (an * 26 | 0) & 3; if (k) gl.kareCiz([k[0], k[1], k[2], k[3], -k[2] / 2, -k[3] / 2], x | 0, y | 0, { ters: d > 1, sx: 20 / k[2], sy: (d & 1 ? 0.5 : 1) * 20 / k[2] }); else gl.kareCiz('beyaz', x - 4, y - 4, { sx: 2, sy: 2 }); } else { parlak.push(['hale', x, y, c, 0.34]); parlak.push(['hale', x, y, [1, 1, 1], 0.12]); isiklar.push([s.x, s.y, 2.1, c.map(v => v * 0.5)]); if (Math.random() < dt * 40) this.par.push({ x: s.x, y: s.y, z: 0.9, vx: 0, vy: 0, vz: 0.2, t: 0, om: 0.35, r: c, boy: 2, isik: true, yer: 9, hafif: 1 }); } }
    this.par = this.par.filter(q => { if ((q.t += dt) > q.om) return false; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (!q.hafif) q.vz -= 11 * dt; if (q.z < 0) { q.z = 0; q.vx *= 0.3; q.vy *= 0.3; q.vz = -q.vz * 0.25; } const [x, y] = E(q.x, q.y, q.z), k = q.boy / 4; if (q.isik) parlak.push(['beyaz', x, y, q.r.map(v => v * (1 - q.t / q.om)), k]); else gl.kareCiz('beyaz', x | 0, y | 0, { sx: k, sy: k, renk: rgba(...q.r), gx: q.x, gy: q.y }); return true; });
    gl.bosalt();
    // --- ışık katmanı ---
    const am = this.ortam.amb; gl.basla('isik', am.map(v => v / 2)); const yak = 1 + Math.sin(an * 7.3) * 0.02 + Math.sin(an * 13.1) * 0.015; isiklar.push([p.x, p.y, this.ortam.kah * yak, [0.72, 0.62, 0.5]]);
    for (const k of this.kol) isiklar.push([k.x, k.y, k.R * 1.4, k.r.map(v => v * 0.6 * (1 - k.t / k.om))]);
    for (const [x, y, r, c] of isiklar) { const [X, Y] = E(x, y, 0.5), k = r * HW * 1.42 / 32; gl.kareCiz('isik', X, Y, { sx: k, sy: k * 0.62, renk: rgba(...c) }); } gl.bosalt();
    // --- kendi ışıyanlar ---
    gl.basla('par');
    for (const [t, x, y, c, k] of parlak) if (t === 'isin') { for (let i = 0; i < 5; i++) gl.kareCiz('hale', x, y - 8 - i * 9, { sx: 0.16, sy: 0.5, renk: rgba(...c.map(v => v * k * (0.55 - i * 0.1) * (0.85 + Math.sin(an * 3 + x) * 0.15))) }); } else if (t === 'beyaz') gl.kareCiz(t, x | 0, y | 0, { sx: k, sy: k, renk: rgba(...c) }); else gl.kareCiz(t, x, y, { sx: k, sy: k, renk: rgba(...c) });
    this.kol = this.kol.filter(k => { if ((k.t += dt) > k.om) return false; const f = k.t / k.om, [x, y] = E(k.x, k.y), R = k.R * HW * 1.42 / 64 * (0.25 + 0.75 * Math.sqrt(f)); gl.kareCiz('cember', x, y, { sx: R, sy: R, renk: rgba(...k.r.map(v => v * (1 - f))) }); return true; });
    this.sayi = this.sayi.filter(n => { if ((n.t += dt) > 0.85) return false; const s = String(n.n), b = n.b, [x, y] = E(n.x, n.y, 2.5 + Math.min(1, n.t * 2.2) * 1.1), f = n.t > 0.55 ? 1 - (n.t - 0.55) / 0.3 : 1; for (let i = 0; i < s.length; i++) gl.kareCiz('r/' + s[i], (x - s.length * 3 * b + i * 6 * b) | 0, y | 0, { sx: b, sy: b, renk: rgba(...n.r.map(v => v * f)) }); return true; });
    gl.bosalt(); this.yaraT = Math.max(0, this.yaraT - dt);
    const az = w.h.can / w.d.can; gl.bitir({ kx: cx - ox, ky: cy - oy, an, ton: this.ortam.ton, yara: Math.max(this.yaraT * 0.9, az < 0.3 ? (0.3 - az) * 1.6 : 0) });
  }
  // Dünya noktasını CSS pikseline çevirir (etiketler için).
  ekran(x, y, z = 0) { const k = this.gl.k / (this.gl.cv.width / this.gl.cv.clientWidth), [a, b] = iso(x, y); return [(a - this.org[0] - 1) * k, (b - z * HH * 1.6 - this.org[1] - 1) * k]; }
}
const RANKS_RENK = { sampiyon: [0.75, 0.88, 1.5], essiz: [1.4, 1.15, 0.55] };
