// node tools/dev/prop.cjs out.png '[["masa",2,1],["sedir",3]]' sütun aralık [genişlik yükseklik opt]
const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path'),
  fs = require('fs');
(async () => {
  const [, , out, list, cols = 6, step = 3, w = 1500, h = 900, opt = '{}'] = process.argv;
  const { serve } = await import('./serve.mjs');
  const s = await serve(path.join(__dirname, '../..'));
  const b = await build({ entryPoints: [path.join(__dirname, 'prop.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 800, height: 400 } });
  p.on('console', m => /error/i.test(m.type()) && console.log(m.text().slice(0, 500)));
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  const d = await p.evaluate(a => propShot(...a), [JSON.parse(list), +cols, +w, +h, +step, JSON.parse(opt)]);
  fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
