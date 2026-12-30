// node tools/uc/foto.mjs çıktı.png 'ad{"yon":0.4}' 'ad{…}' …  [sut=3]  → yan yana resimler
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';
import { serve } from '../dev/serve.mjs';
const require = createRequire(import.meta.url),
  { chromium } = require('playwright'),
  kok = path.resolve(import.meta.dirname, '../..'),
  [, , out, ...L] = process.argv,
  sut = +(L.find(x => x.startsWith('sut=')) || 'sut=3').slice(4),
  is = L.filter(x => !x.startsWith('sut=')).map(x => {
    const i = x.indexOf('{');
    return [i < 0 ? x : x.slice(0, i), i < 0 ? {} : JSON.parse(x.slice(i))];
  }),
  b = await build({ entryPoints: [path.join(kok, 'tools/uc/foto.js')], bundle: true, write: false, format: 'iife', logLevel: 'error' }),
  s = await serve(kok),
  br = await chromium.launch(),
  p = await br.newPage();
let hata = '';
p.on('console', m => m.type() === 'log' && console.log('  ', m.text()));
p.on('pageerror', e => (hata += e.message + '\n'));
p.on('console', m => m.type() === 'error' && (hata += m.text().slice(0, 1200) + '\n'));
await p.goto(`http://localhost:${s.address().port}/`);
await p.addScriptTag({ content: b.outputFiles[0].text });
const R = [];
for (const [ad, o] of is) {
  const q = await p.evaluate(([a, o]) => cek(a, o), [ad, o]).catch(e => ((hata += e.message.slice(0, 900) + '\n'), null));
  if (q) {
    R.push(q.u);
    console.log(ad, 'kurma', Math.round(q.sure) + 'ms', 'üçgen', q.uc, 'çizim', q.cizim, q.ucgen);
  }
}
if (R.length) {
  const u = await p.evaluate(
    async ([R, sut]) => {
      const I = await Promise.all(
          R.map(
            u =>
              new Promise(r => {
                const i = new Image();
                i.onload = () => r(i);
                i.src = u;
              }),
          ),
        ),
        w = I[0].width,
        h = I[0].height,
        c = document.createElement('canvas');
      sut = Math.min(sut, I.length);
      c.width = w * sut;
      c.height = h * Math.ceil(I.length / sut);
      const g = c.getContext('2d');
      I.forEach((i, k) => g.drawImage(i, (k % sut) * w, ((k / sut) | 0) * h));
      return c.toDataURL('image/png');
    },
    [R, sut],
  );
  fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64'));
}
if (hata) console.log(hata.slice(0, 4000));
await br.close();
process.exit(R.length ? 0 : 1);
