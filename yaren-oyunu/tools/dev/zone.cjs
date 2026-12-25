const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path'),
  fs = require('fs');
(async () => {
  const [, , out, id, views, w = '960', h = '480', opt = '{}'] = process.argv;
  const root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root);
  const b = await build({ entryPoints: [path.join(__dirname, 'zone.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: +w, height: +h } });
  p.on(
    'console',
    m => /error|warn/i.test(m.type()) && !/GPU stall/.test(m.text()) && (global.nn = (global.nn || 0) + 1) < 4 && console.log(m.type(), m.text().slice(0, 700)),
  );
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  const r = await p.evaluate(([a, b, c, d, o]) => zoneShots(a, b, c, d, o), [id, JSON.parse(views), +w, +h, JSON.parse(opt)]);
  r.out.forEach((d, i) => fs.writeFileSync(out + '_' + i + '.png', Buffer.from(d.split(',')[1], 'base64')));
  console.log(id, 'kurulum', r.ms + 'ms', JSON.stringify(r.log));
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
