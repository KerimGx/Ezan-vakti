// Doğrulama: görevler, yapay zekâ maçları, belirlenimcilik (iki cihaz aynı savaşı görüyor mu), ağ kopmaları.
// node tools/test.mjs [gorev|mac|esit|panik|savun|emir|nufus|tarla|er|harita|yol|silah|arma|renk|hava|ag ...]  (boş: hepsi)
import { build } from 'esbuild'; import { execFile } from 'node:child_process'; import os from 'node:os'; import path from 'node:path';
const out = path.join(os.tmpdir(), 'cihangir-test'), want = process.argv.slice(2); await build({ entryPoints: ['missiontest', 'silahtest', 'armatest', 'renktest', 'havatest', 'simtest', 'synctest', 'nettest', 'paniktest', 'savuntest', 'emirtest', 'nufustest', 'tarlatest', 'boltest', 'ertest', 'haritatest', 'yoltest'].map(f => `tools/${f}.ts`), bundle: true, platform: 'node', format: 'cjs', outExtension: { '.js': '.cjs' }, outdir: out, logLevel: 'error' });
const G = {
  gorev: ['egitim', 'otuken', 'lindisfarne', 'malazgirt', 'agincourt', 'siangyang', 'okehazama', 'surlar', 'taizhou', 'panipat', 'fetih'].map(m => ['missiontest', m, '22', '1']),
  mac: [['simtest', 'osm', 'gok', 'nehir', 'anadolu', '1', '12'], ['simtest', 'vik', 'jap', 'gol', 'kuzey', '2', '12'], ['simtest', 'biz', 'ing', 'gecit', 'col', '3', '12'], ['simtest', 'sel', 'mog', 'ova', 'bozkir', '4', '12'], ['simtest', 'cin', 'bab', 'nehir', 'hint', '5', '12']],
  esit: [['synctest', 'nehir', 'anadolu', '3', '176', '10', '2'], ['synctest', 'peri', 'bozkir', '5', '224', '8', '4'], ['synctest', 'orman', 'kuzey', '8', '176', '9', '3'], ['synctest', 'ada', 'hint', '1', '224', '9', '4']],
  panik: [...[6, 11, 13].map(t => ['paniktest', 'siginak', t]), ...['orman', 'yapi', 'emir'].map(s => ['paniktest', s])],
  savun: ['uzak', 'yakin', 'mevzi', 'kayit'].map(s => ['savuntest', s]),
  emir: ['kacis', 'varinca', 'dip', 'kalabalik', 'koy', 'sis', 'karma', 'uzun'].map(s => ['emirtest', s]),
  nufus: [['nufustest', 'sinir'], ['nufustest', 'kayit']],
  tarla: [['tarlatest']],
  er: ['osm', 'gok', 'vik', 'biz', 'ing', 'jap', 'sel', 'mog', 'cin', 'bab'].map(c => ['ertest', c]),
  harita: [0, 1, 2, 3].map(i => ['haritatest', i, 4, '--tohum=2']),
  yol: [['boltest'], ...[0, 1, 2, 3].map(i => ['yoltest', i, 4, 320])],
  silah: [['silahtest', path.resolve(import.meta.dirname, '..')]],
  renk: [['renktest']],
  arma: [['armatest', path.resolve(import.meta.dirname, '..')]],
  hava: [['havatest']],
  ag: ['duz', 'kopma', 'yeniden', 'kurucu'].map(s => ['nettest', s]),
};
let bad = 0; const one = ([f, ...a]) => new Promise(r => execFile(process.execPath, [path.join(out, f + '.cjs'), ...a.map(String)], { timeout: 150000 }, (e, so, se) => { const last = so.trim().split('\n').pop(); if (e) bad++; console.log(e ? '✗' : '✓', f, a.join(' '), '|', e ? (se || so || e.message).slice(-400) : last.slice(0, 170)); r(); }));
const cpu = [], net = []; for (const k in G) if (!want.length || want.includes(k)) (k === 'ag' ? net : cpu).push(...G[k]);
await Promise.all([...net.map(one), ...Array.from({ length: Math.max(1, os.cpus().length - 1) }, async () => { while (cpu.length) await one(cpu.shift()); })]); process.exit(bad ? 1 : 0);
