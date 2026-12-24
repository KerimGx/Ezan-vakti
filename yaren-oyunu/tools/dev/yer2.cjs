// node tools/dev/yer2.cjs [bölgeler] [harita]   yeni diyarların yer denetimi
const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path');
(async () => {
  const [, , zs = 'ada,derin,yayla,kaf,yol_ada,yol_derin,yol_yayla,yol_kaf,gz_sarnic,gz_kovuk,gz_ayna', harita] = process.argv,
    root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root);
  const b = await build({ entryPoints: [path.join(__dirname, 'yer2.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch(),
    p = await br.newPage();
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  for (const id of zs.split(',')) {
    const r = await p.evaluate(id => yer2Bak(id), id).catch(e => ({ id, m2: 0, L: [e.message.slice(0, 500)] }));
    console.log(r.id, r.m2 + ' m²', r.L.length ? '\n   ' + r.L.join('\n   ') : 'temiz');
    if (harita) console.log(await p.evaluate(id => harita2(id), id));
  }
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
