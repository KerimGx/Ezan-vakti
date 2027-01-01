/** Eldeki silahlar: ağız düşmana bakıyor mu, vuruşta bilek bir karede ters dönüyor mu, atılan silah elden çıkıyor mu. Paketlenmiş hareket dosyasını okur.
 *  node silahtest.cjs <proje klasörü> */
import fs from 'node:fs'; import path from 'node:path';
const dir = path.join(process.argv[2] ?? '.', 'public/gfx'), J = JSON.parse(fs.readFileSync(path.join(dir, 'anim.json'), 'utf8')), B = fs.readFileSync(path.join(dir, 'anim.bin')), D = new Uint16Array(B.buffer.slice(B.byteOffset, B.byteOffset + B.length));
const half = (h: number) => { const e = h >> 10 & 31, m = h & 1023, s = h & 0x8000 ? -1 : 1; return e ? s * 2 ** (e - 15) * (1 + m / 1024) : s * m * 2 ** -24; };
const WR = 11, WL = 12, HC = 36; type M = number[];
/** klip → kemik → kare başına 3×4 matris */
const oku = () => { const C: Record<string, { n: number; b: Record<number, M[]> }> = {}; let o = 0; const sira = Object.entries(J.clips as Record<string, [number, number, number, number[]]>).sort((a, b) => a[1][0] - b[1][0]); for (const [k, [, n, lp, used]] of sira) { const b: Record<number, M[]> = {}; for (const u of used) b[u] = []; for (let f = 0; f < n + lp; f++) for (const u of used) { b[u].push(Array.from(D.subarray(o, o + 12), half)); o += 12; } C[k] = { n, b }; } if (o !== D.length) throw new Error(`dosya boyu uymuyor ${o} ${D.length}`); return C; };
const C = oku(); let bad = 0, klip = 0, enBuyuk = ['', 0] as [string, number]; const hata = (s: string) => { bad++; console.log('HATA ' + s); };
const kol = (m: M, j: number) => [m[j], m[4 + j], m[8 + j]], ac = (a: M, b: M) => { let t = 0; for (const j of [0, 1, 2]) { const p = kol(a, j), q = kol(b, j); t += (p[0] * q[0] + p[1] * q[1] + p[2] * q[2]) / (Math.hypot(...p) * Math.hypot(...q) || 1); } return Math.acos(Math.max(-1, Math.min(1, (t - 1) / 2))) * 180 / Math.PI; };
for (const [k, c] of Object.entries(C)) {
  const tur = k.split('_').pop()!, bos = /bow|hawk|shoot|^s_|^d_|ram|cat|can|bal|tow|tre|tra|carry|gather|cast|fire/.test(k); if (bos) continue; klip++;
  for (const [w, el] of [[WR, 'sağ'], [WL, 'sol']] as const) {
    const F = c.b[w]; if (!F || (w === WL && !/dual/.test(k))) continue;
    // duruş, yürüyüş, koşu, gard: ağız (silahın -y yanı) öne ya da aşağı bakar
    if (/^(i|w|r|g|ri|rw|rt|rs|fi|fw|fr)_(sword|spear|two|dual|tool|gun)$/.test(k)) { const T = F.filter(m => { const u = kol(m, 1); return u[2] - u[1] > .15; }).length; if (T) hata(`${k}: ${el} elde silah ${T}/${F.length} karede ters`); }
    for (let i = 1; i < F.length; i++) { const a = ac(F[i - 1], F[i]); if (a > enBuyuk[1]) enBuyuk = [`${k}:${i}`, a]; if (a > 75) hata(`${k}: ${el} elde silah ${i}. karede ${a.toFixed(0)}° sıçrıyor`); }
  }
}
const el = C.throw.b[HC], N = el.length - 1, boy = (i: number) => Math.hypot(...kol(el[Math.round(i * N)], 2)); if (boy(.3) < .95 || boy(.49) < .95) hata('atış: silah atılmadan kayboluyor'); if (boy(.6) > .05 || boy(.75) > .05) hata('atış: atılan silah elde kalıyor'); if (boy(.95) < .95) hata('atış: yeni silah ele gelmiyor');
console.log(bad ? `${bad} HATA` : `SİLAH TAMAM: ${klip} hareket, en büyük dönüş ${enBuyuk[1].toFixed(0)}° (${enBuyuk[0]})`); process.exit(bad ? 1 : 0);
