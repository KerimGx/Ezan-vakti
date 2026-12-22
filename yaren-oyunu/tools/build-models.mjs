import { Worker, isMainThread, workerData, parentPort } from 'node:worker_threads';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { bake, pack } from './sdf.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), cache = path.join(here, '../.cache/models');
async function load() { const a = (await import('./creatures.mjs')).defs; let b = {}; try { b = (await import('./people.mjs')).defs; } catch (e) { if (e.code !== 'ERR_MODULE_NOT_FOUND') throw e; } return { ...a, ...b }; }
if (isMainThread) {
  fs.mkdirSync(cache, { recursive: true }); const defs = await load(), want = process.argv.slice(2), names = Object.keys(defs), todo = names.filter(n => want.length ? want.some(w => n.startsWith(w)) : true).concat(names.filter(n => want.length && !want.some(w => n.startsWith(w)) && !fs.existsSync(path.join(cache, n + '.json'))));
  const q = [...todo], t0 = Date.now(); let bad = 0; await Promise.all(Array.from({ length: Math.min(os.cpus().length, q.length) }, () => new Promise(res => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: 1 }); const next = () => { const n = q.shift(); if (!n) { w.terminate(); return res(); } w.postMessage(n); }; w.on('message', m => { if (m.err) { bad++; console.error(m.n, m.err); } else console.log(m.n.padEnd(14), m.v, 'nokta', m.lo, 'düşük', m.ms + 'ms'); next(); }); w.on('error', e => { console.error(e); bad++; res(); }); next(); })));
  const all = names.filter(n => fs.existsSync(path.join(cache, n + '.json'))).map(n => JSON.parse(fs.readFileSync(path.join(cache, n + '.json')))); fs.mkdirSync(path.join(here, '../assets'), { recursive: true });
  fs.writeFileSync(path.join(here, '../assets/models.bin'), pack(all.flatMap(a => a))); console.log('models.bin', (fs.statSync(path.join(here, '../assets/models.bin')).size / 1e6).toFixed(1) + 'MB', ((Date.now() - t0) / 1000).toFixed(1) + 's', bad ? bad + ' HATA' : '');
} else {
  const defs = await load(); parentPort.on('message', n => { const t = Date.now(); try { const m = defs[n](), hi = bake(m, 1), m2 = defs[n](), lo = bake(m2, 2.1); lo.name = n + '@lo'; const r = x => JSON.parse(JSON.stringify(x, (k, v) => typeof v === 'number' ? Math.round(v * 1e5) / 1e5 : v)); fs.writeFileSync(path.join(cache, n + '.json'), JSON.stringify([r(hi), r(lo)])); parentPort.postMessage({ n, v: hi.pos.length / 3, lo: lo.pos.length / 3, ms: Date.now() - t }); } catch (e) { parentPort.postMessage({ n, err: e.stack }); } });
}
