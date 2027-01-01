/** Sancak armaları: her devletin paketinde yalnız kendi arması vardır, sancak ve bayraklar armasız kalmaz, doku arayüzdeki armalarla günceldir.
 *  kullanım: armatest <kök> */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { CIVS } from '../src/sim/data';
const kok = process.argv[2], D = 'osm sel gok mog bab cin jap biz vik ing'.split(' '), hata: string[] = []; let top = 0;
const ol = (k: unknown, s: string) => { if (!k) hata.push(s); };
ol(D.join() === CIVS.join(), 'devlet listesi oyunla aynı değil'); ol(fs.readFileSync(path.join(kok, 'tools/art/mats.py'), 'utf8').includes(`DEVLET = "${D.join(' ')}"`), 'mats.py DEVLET sırası farklı');
ol(fs.readFileSync(path.join(kok, 'tools/art/arma.ozet'), 'utf8').trim() === crypto.createHash('sha256').update(fs.readFileSync(path.join(kok, 'src/ui/arma.ts'))).digest('hex'), 'armalar değişmiş, doku eski: node tools/art/arma.cjs');
for (const g of ['common', ...D]) {
  const M = JSON.parse(fs.readFileSync(path.join(kok, `public/gfx/${g}.json`), 'utf8')), b = fs.readFileSync(path.join(kok, `public/gfx/${g}.bin`)), i = D.indexOf(g), var_ = new Set<string>();
  for (const n in M) { const e = M[n], x = e.o + e.n * 20, u = e.o + e.n * 12; let a = 9, z = -9; for (let k = 0; k < e.n; k++) { const m = b[x + k * 4]; if (m < 64) continue; var_.add(n); ol(i >= 0 && m >> 1 === 32 + i, `${g}/${n}: başka devletin arması (${m})`); const U = b.readInt16LE(u + k * 4) / 1024; a = Math.min(a, U); z = Math.max(z, U); } if (var_.has(n)) { top++; ol(a < .15 && z > .85 && a > -6 && z < 7, `${g}/${n}: arma kumaşa oturmuyor (${a.toFixed(2)}..${z.toFixed(2)})`); } }
  if (i < 0) { ol(!var_.size, 'ortak pakette arma var'); continue; }
  for (const n of ['sancak0', 'sancak1', 'bayrak', 'rally', 'castle', 'tc1', 'tc2', 'tc3', 'gate', 'barracks', 'archery', 'stable', 'siege', 'tower', 'wonder']) ol(var_.has(n), `${g}/${n}: arma yok`);
}
if (hata.length) { console.error([...new Set(hata)].slice(0, 12).join('\n')); process.exit(1); } console.log(`arma: ${D.length} devlet, ${top} modelde kendi arması, doku güncel`);
