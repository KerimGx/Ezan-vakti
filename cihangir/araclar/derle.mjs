// Derleme: node araclar/derle.mjs [web|apk]
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const K = path.resolve(import.meta.dirname, '..'), Y = path.join(K, 'yapi'), W = path.join(Y, 'web'), ne = process.argv[2] || 'apk'; const p = (...a) => path.join(K, ...a);
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(path.join(W, 'font'), { recursive: true });
await build({ entryPoints: [p('src/ana.js')], bundle: true, minify: true, format: 'iife', target: 'chrome87', outfile: path.join(W, 'oyun.js'), loader: { '.json': 'json' }, legalComments: 'none', logLevel: 'info' });
await build({ entryPoints: [p('src/stil.css')], minify: true, target: 'chrome87', outfile: path.join(W, 'stil.css'), external: ['*.woff2', '*.webp'], bundle: true, logLevel: 'warning' });
fs.copyFileSync(p('src/index.html'), path.join(W, 'index.html')); fs.cpSync(p('varlik'), path.join(W, 'varlik'), { recursive: true });
const F = (k, a, w) => p('node_modules/@fontsource', k, 'files', `${k}-${a}-${w}-normal.woff2`); for (const [c, k, w] of [['as4', 'alegreya-sans', 400], ['as7', 'alegreya-sans', 700], ['sc7', 'alegreya-sc', 700]]) { fs.copyFileSync(F(k, 'latin', w), path.join(W, 'font', c + '.woff2')); fs.copyFileSync(F(k, 'latin-ext', w), path.join(W, 'font', c + 'e.woff2')); }
const oku = f => fs.readFileSync(p(f), 'utf8').trim(); fs.writeFileSync(path.join(W, 'lisanslar.txt'), ['=== three.js (MIT) ===', oku('node_modules/three/LICENSE'), '\n=== Alegreya Sans (SIL OFL 1.1) ===', oku('node_modules/@fontsource/alegreya-sans/LICENSE'), '\n=== Alegreya SC (SIL OFL 1.1) ===', oku('node_modules/@fontsource/alegreya-sc/LICENSE'), '\n=== FluidR3 GM (MIT) — müziğin çalındığı ses bankası ===', oku('android/fluidr3.txt')].join('\n'));
const boy = d => fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? boy(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0); console.log('web', (boy(W) / 1e6).toFixed(1), 'MB'); if (ne === 'web') process.exit(0);
await import('./apk.mjs').then(m => m.apk({ K, Y, W }));
