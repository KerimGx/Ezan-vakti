// Yenilenen ottomonları bütün modellerin arasına koyup paketler: node tools/yeni/paket.mjs çıktı.bin [yalnız bu modeller …]
import fs from 'node:fs'; import path from 'node:path'; import { pack } from '../sdf.mjs';
const kok = path.resolve(import.meta.dirname, '../..'), A = path.join(kok, '.cache/models'), Y = path.join(kok, '.cache/yeni'), y = new Set(fs.readdirSync(Y)), S = process.argv.slice(3), L = [...new Set([...fs.readdirSync(A), ...y])].sort().filter(f => !S.length || S.includes(f.slice(0, -5)));
fs.writeFileSync(process.argv[2], pack(L.flatMap(f => JSON.parse(fs.readFileSync(path.join(y.has(f) ? Y : A, f)))))); console.log((fs.statSync(process.argv[2]).size / 1e6).toFixed(2) + ' MB', y.size, 'yeni');
