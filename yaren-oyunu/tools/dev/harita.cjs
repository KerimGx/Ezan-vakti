// node tools/dev/harita.cjs ova,teras [adım]
const { chromium } = require('playwright'), { build } = require('esbuild'), path = require('path');
(async () => {
  const [, , zs, st = '2'] = process.argv,
    root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root),
    b = await build({ entryPoints: [path.join(__dirname, 'harita.js')], bundle: true, write: false, format: 'iife' }),
    br = await chromium.launch(),
    p = await br.newPage();
  p.on('pageerror', e => console.log('HATA', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  for (const z of zs.split(',')) console.log(await p.evaluate(([z, st]) => window.harita(z, st), [z, +st]));
  await br.close();
  process.exit(0);
})();
