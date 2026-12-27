// Karşılaştırma sayfasını kurar: node tools/yeni/sayfa/yap.mjs çıktıKlasörü
import fs from 'node:fs'; import path from 'node:path'; import { build } from 'esbuild'; import { pack } from '../../sdf.mjs';
const kok = path.resolve(import.meta.dirname, '../../..'), out = process.argv[2], oku = (d, a) => JSON.parse(fs.readFileSync(path.join(kok, '.cache', d, a + '.json')))[0]; fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'modeller.bin'), pack(['kozkuzu', 'suvan', 'findicik', 'karetta'].flatMap(a => [{ ...oku('models', a), name: a + '_e' }, oku('yeni', a)])));
await build({ entryPoints: [path.join(import.meta.dirname, 'app.js')], outfile: path.join(out, 'app.js'), bundle: true, format: 'iife', target: 'es2020', minify: true, legalComments: 'inline' }); fs.copyFileSync(path.join(import.meta.dirname, 'index.html'), path.join(out, 'index.html')); for (const f of fs.readdirSync(out)) console.log(f, Math.round(fs.statSync(path.join(out, f)).size / 1024) + ' KB');
