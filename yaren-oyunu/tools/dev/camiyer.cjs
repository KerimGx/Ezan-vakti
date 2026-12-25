// node tools/dev/camiyer.cjs [koy,ova] [tol]
const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path');
(async () => {
  const [, , zs = '', tol = 0] = process.argv,
    root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root);
  const b = await build({ entryPoints: [path.join(__dirname, 'camiyer.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch(),
    p = await br.newPage();
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  const r = await p.evaluate(([z, tol]) => window.camiyer(z, { tol }), [zs ? zs.split(',') : null, +tol]);
  for (const k in r) {
    console.log(k);
    for (const c of r[k]) console.log('  ', JSON.stringify(c));
  }
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
