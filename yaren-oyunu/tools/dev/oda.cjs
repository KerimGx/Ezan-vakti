// node tools/dev/oda.cjs out.jpg 'o_nine,o_ece' sütun genişlik yükseklik [opt]   (ad yerine 0-9: aralık)
const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path'),
  fs = require('fs');
(async () => {
  const [, , out, list, cols = 3, w = 640, h = 420, opt = '{}'] = process.argv;
  const { serve } = await import('./serve.mjs');
  const s = await serve(path.join(__dirname, '../..'));
  const b = await build({ entryPoints: [path.join(__dirname, 'oda.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 800, height: 400 } });
  p.on('console', m => /error/i.test(m.type()) && console.log(m.text().slice(0, 500)));
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  let ids = list.split(',');
  const m = list.match(/^(\d+)-(\d+)$/);
  if (m) ids = (await p.evaluate(() => odaIds())).slice(+m[1], +m[2]);
  const r = await p.evaluate(a => odaShots(...a), [ids, +cols, +w, +h, JSON.parse(opt)]);
  fs.writeFileSync(out, Buffer.from(r.d.split(',')[1], 'base64'));
  console.log(JSON.stringify(r.log));
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
