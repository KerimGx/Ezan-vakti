// Kullanım: node tools/build.mjs [--dev]  → dist/ (ve varsa Android assets/www)
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..'), dist = path.join(root, 'dist'), dev = process.argv.includes('--dev'), android = process.argv.includes('--android');
fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(dist, { recursive: true }); fs.cpSync(path.join(root, 'public'), dist, { recursive: true });
const entry = { app: path.join(root, 'src/main.ts') }; if (!fs.existsSync(entry.app)) delete entry.app; if (dev && fs.existsSync(path.join(root, 'tools/dev.ts'))) entry.dev = path.join(root, 'tools/dev.ts');
await build({ entryPoints: entry, bundle: true, format: 'iife', target: 'chrome90', minify: !dev, sourcemap: dev ? 'inline' : false, outdir: dist, logLevel: 'warning', legalComments: 'none', loader: { '.css': 'css' }, external: ['*.woff2', '*.webp', '*.png'] });
if (dev) fs.writeFileSync(path.join(dist, 'dev.html'), '<!DOCTYPE html><meta charset=utf8><style>html,body{margin:0;height:100%;overflow:hidden;background:#000}canvas{width:100%;height:100%;display:block}</style><canvas id=c></canvas><script src=dev.js></script>');
if (android) { const www = path.join(root, 'android/app/src/main/assets/www'); fs.rmSync(www, { recursive: true, force: true }); fs.cpSync(dist, www, { recursive: true }); }
const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((a, f) => a + (f.isDirectory() ? size(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size), 0); console.log('dist', (size(dist) / 1e6).toFixed(1), 'MB');
