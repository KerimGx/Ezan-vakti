// node tools/dev/kus.cjs çıktı.png bölge [genişlik] [işaretler JSON [[x,z,ad]]] [kes JSON [x0,z0,x1,z1]]
const { chromium } = require('playwright'),
  { build } = require('esbuild'),
  path = require('path');
(async () => {
  const [, , out, id, px = 1100, isaret = '[]', kes = 'null'] = process.argv,
    { serve } = await import('./serve.mjs'),
    s = await serve(path.join(__dirname, '../..')),
    b = await build({ entryPoints: [path.join(__dirname, 'kus.js')], bundle: true, write: false, format: 'iife' }),
    br = await chromium.launch(),
    p = await br.newPage({ viewport: { width: +px, height: +px } });
  p.on('pageerror', e => console.log('HATA', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  await p.evaluate(([a, b, c, d]) => window.kus(a, b, c, d), [id, +px, JSON.parse(isaret), JSON.parse(kes)]);
  await p.screenshot({ path: out });
  await br.close();
  process.exit(0);
})();
