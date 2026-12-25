// node tools/dev/mek.cjs tara|su|topla bolge,bolge çıktı.json
const { chromium } = require('playwright'),
  { build } = require('esbuild'),
  path = require('path'),
  fs = require('fs');
(async () => {
  const [, , ne, zs, cikti] = process.argv,
    root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root),
    b = await build({ entryPoints: [path.join(__dirname, 'mek.js')], bundle: true, write: false, format: 'iife' }),
    br = await chromium.launch(),
    p = await br.newPage();
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  const out = {};
  const ek = JSON.parse(process.argv[5] || '[]');
  for (const z of zs.split(',')) out[z] = await p.evaluate(([n, z, ek]) => window[n](z, ...ek), [ne, z, ek]);
  if (cikti && cikti !== '-') fs.writeFileSync(cikti, JSON.stringify(out));
  else for (const z in out) console.log(z, JSON.stringify(out[z]));
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
