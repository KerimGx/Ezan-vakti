// Hareket ölçümü (tarayıcısız): node tools/dev/olcum.mjs tum | hiz | kayma [model,...] | poz dosya.json | poz-kars a.json b.json
//   tum: bütün modeller bütün hareketlerle çalışır; sayı olmayan ya da aşırı açı arar
//   ad: model adları; boy dosya.json: türlerin boyu ve yarıçapı
//   hiz: Animator.update süresi; kayma: yerdeki ayağın kayması, yere batma ve havada durma; poz: bütün duruşların kemik açıları
// env: SRC başka kaynak kökü
import { build } from 'esbuild';
import path from 'path';
import fs from 'fs';
import { pathToFileURL } from 'url';
const root = process.env.SRC || path.resolve(import.meta.dirname, '../..'),
  [is, ...arg] = process.argv.slice(2);
if (is === 'poz-kars') {
  const [a, b] = arg.map(f => JSON.parse(fs.readFileSync(f)));
  let en = 0,
    ad = '',
    n = 0;
  for (const k in a) {
    if (!b[k]) {
      console.log('yok:', k);
      continue;
    }
    n++;
    // ilk yarım saniye geçiştir, sayılmaz
    a[k].forEach((v, i) => {
      if (i < a[k].length * 0.4) return;
      const d = Math.abs(v - b[k][i]);
      if (d > en) {
        en = d;
        ad = k + ' #' + i;
      }
    });
  }
  console.log(n, 'duruş karşılaştırıldı, en büyük fark', en.toFixed(6), ad);
  process.exit(0);
}
const bos = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'data' ? [] : bos()), apply: () => bos(), set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => bos(), width: 0, height: 0, style: {} }) };
globalThis.window = globalThis;
const f = path.join(root, '.cache/olcum-' + process.pid + '.mjs');
fs.mkdirSync(path.dirname(f), { recursive: true });
await build({
  stdin: {
    contents: `export { ACT } from './src/gfx/anim.js'; export { initModels, Actor, modelNames, modelInfo } from './src/gfx/models.js'; export { POZ } from './src/gfx/poz.js'; export * as THREE from 'three';`,
    resolveDir: root,
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: f,
  logLevel: 'error',
});
const { ACT, initModels, Actor, modelNames, modelInfo, POZ, THREE } = await import(pathToFileURL(f));
fs.unlinkSync(f);
const bin = fs.readFileSync(path.join(root, 'assets/models.bin'));
initModels(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length));
if (is === 'ad') {
  console.log(modelNames().join(' '));
  process.exit(0);
}
if (is === 'boy') {
  // türlerin boyu ve yarıçapı: savaş kadrajı hesapları için
  const o = {};
  for (const [k] of Object.entries((await import(pathToFileURL(path.join(root, 'src/data/species.js')))).SPECIES || {})) {
    const a = new Actor(k);
    o[k] = [a.height, a.radius];
  }
  fs.writeFileSync(arg[0], JSON.stringify(o));
  process.exit(0);
}
if (is === 'hiz') {
  const M = {
    human: ['hero4', 'dede', 'hanci', 'rakip'],
    quad: ['kozkuzu', 'tulpar', 'karapars'],
    biped: ['findicik', 'lalecik'],
    bird: ['leylim', 'badik'],
    hop: ['kardelik'],
    fly: ['piril'],
    float: ['balonik'],
    spirit: ['karabasan'],
    fish: ['hamsik'],
  };
  for (const hal of ['dur', 'yuru', 'kos', 'konus']) {
    const sat = [];
    let top = 0,
      say = 0;
    for (const p in M) {
      const A = Array.from({ length: 40 }, (_, i) => new Actor(M[p][i % M[p].length], { lo: true })),
        v = hal === 'yuru' ? 1.5 : hal === 'kos' ? 5.6 : 0;
      const tur = n => {
        for (let k = 0; k < n; k++)
          for (const a of A) {
            a.position.z += v / 60;
            a.anim.speed = v / 5;
            if (hal === 'konus') a.anim.talking = 1;
            a.anim.update(1 / 60);
          }
      };
      tur(120);
      let en = 1e9;
      for (let q = 0; q < 5; q++) {
        const t = performance.now();
        tur(60);
        en = Math.min(en, performance.now() - t);
      }
      const us = (en * 1000) / 60 / 40;
      sat.push(p + ' ' + us.toFixed(2));
      top += us;
      say++;
    }
    console.log(hal.padEnd(6), 'ort', (top / say).toFixed(2), 'µs |', sat.join('  '));
  }
}
if (is === 'poz') {
  const o = {};
  for (const m of ['hero1', 'hero2', 'hacK2', 'imam', 'cemaat2', 'hanim1'])
    for (const k in POZ) {
      const a = new Actor(m),
        A = a.anim;
      A.t = 3;
      A.seed = 0;
      A.blink = 9;
      A.bekle = false;
      a.update(1e-4);
      A.pose = k;
      const L = [];
      for (let i = 0; i < 100; i++) {
        if (k === 'otur') A.selam = i > 50 ? 1 : 0;
        a.update(1 / 60);
        if (i % 9 === 0)
          for (const b of a.bones) L.push(...[b.rotation.x, b.rotation.y, b.rotation.z, ...b.position.toArray(), ...b.scale.toArray()].map(x => +x.toFixed(6)));
      }
      o[m + '/' + k] = L;
    }
  fs.writeFileSync(arg[0], JSON.stringify(o));
  console.log(Object.keys(o).length, 'duruş yazıldı');
}
if (is === 'kayma') {
  const L = arg[0] ? arg[0].split(',') : ['hero1', 'hero4', 'dede', 'pehlivan', 'kozkuzu', 'tulpar', 'karapars', 'kilimbaga', 'findicik', 'lalecik', 'leylim', 'badik'],
    v3 = new THREE.Vector3();
  for (const m of L) {
    const out = [m.padEnd(10)];
    for (const v of [0.8, 1.5, 3, 5.6]) {
      const a = new Actor(m),
        g = a.body.geometry,
        si = g.attributes.skinIndex,
        sw = g.attributes.skinWeight,
        P = g.attributes.position,
        ayak = a.bones.map((b, i) => [b.name, i]).filter(([n]) => /^leg.*2$/.test(n));
      const T = ayak.map(([n, i]) => {
        const q = [];
        for (let k = 0; k < P.count; k++) if (si.getX(k) === i && sw.getX(k) > 0.5 && P.getY(k) < 0.045) q.push(k);
        return q.filter((_, k) => k % Math.max(1, Math.floor(q.length / 40)) === 0);
      });
      a.anim.bekle = false;
      let kay = 0,
        yer = 0,
        bat = 0,
        hav = 0,
        kare = 0;
      const once = T.map(q => q.map(() => null));
      for (let f = 0; f < 240; f++) {
        a.position.z += v / 60;
        a.anim.speed = v / (a.meta.plan === 'human' ? 5 : 4.6);
        a.update(1 / 60);
        a.updateMatrixWorld(true);
        a.body.skeleton.update();
        if (f < 90) continue;
        kare++;
        let en = 9;
        T.forEach((q, i) => {
          let lo = 9,
            lk = -1;
          q.forEach((k, j) => {
            v3.fromBufferAttribute(P, k);
            a.body.applyBoneTransform(k, v3);
            v3.applyMatrix4(a.body.matrixWorld);
            if (v3.y < lo) {
              lo = v3.y;
              lk = j;
            }
            const o = once[i][j];
            q.y = q.y || [];
            q.y[j] = [v3.y, v3.z, o ? v3.z - o[1] : null];
            once[i][j] = [v3.y, v3.z];
          });
          en = Math.min(en, lo);
          if (lo < 0.012 && q.y[lk][2] !== null) {
            kay += Math.abs(q.y[lk][2]);
            yer++;
          }
        });
        if (en < -0.012) bat++;
        if (en > 0.02) hav++;
      }
      out.push(
        `${v} m/sn: kayma %${((100 * kay) / Math.max(1, yer) / (v / 60)).toFixed(0)} batma %${((100 * bat) / kare).toFixed(0)} havada %${((100 * hav) / kare).toFixed(0)}`,
      );
    }
    console.log(out.join(' | '));
  }
}

if (is === 'tum') {
  let n = 0,
    kotu = 0;
  const L = modelNames();
  for (const m of L) {
    const a = new Actor(m, { lo: true }),
      A = a.anim,
      bak = ne => {
        for (const b of a.bones) {
          const e = b.rotation,
            p = b.position,
            t = e.x + e.y + e.z + p.x + p.y + p.z + b.scale.x + b.scale.y + b.scale.z;
          if (!Number.isFinite(t) || (p.length() > 4 && b.name !== 'root')) {
            if (kotu++ < 12) console.log('KÖTÜ', m, ne, b.name, e.toArray().slice(0, 3), p.toArray());
            return;
          }
        }
        n++;
      },
      sur = (sn, v, ne, w = 0) => {
        for (let i = 0; i < sn * 30; i++) {
          a.position.x += (Math.sin(a.rotation.y) * v) / 30;
          a.position.z += (Math.cos(a.rotation.y) * v) / 30;
          a.rotation.y += w / 30;
          A.speed = v / A.REF;
          a.update(1 / 30);
        }
        bak(ne);
      };
    sur(1, 0, 'dur');
    for (const v of [0.3, 1.5, 3, 5.6]) sur(1, v, 'v' + v, v);
    sur(0.5, 0, 'dön', 3);
    for (const k in ACT) {
      A.play(k);
      sur(0.35, 0, k);
      sur(0.6, 0, k + '+');
    }
    A.act = null;
    A.sleep = true;
    sur(1, 0, 'uyku');
    A.sleep = false;
    A.otur = 1;
    sur(1, 0, 'otur');
    A.otur = 0;
    A.talking = 1;
    sur(1, 0, 'konuş');
    a.dispose();
  }
  console.log(L.length, 'model,', n, 'hâl, kötü', kotu);
}
