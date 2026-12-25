// Yerleşim denetimi: node tools/dev/yer.cjs oda | node tools/dev/yer.cjs bolge koy,ova [yaz]
const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path'),
  fs = require('fs');
(async () => {
  const [, , ne, zs = '', yaz] = process.argv,
    root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root);
  const b = await build({ entryPoints: [path.join(__dirname, 'place.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch(),
    p = await br.newPage();
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.evaluate(
    z => {
      window.YALNIZ = z;
    },
    ne === 'bolge' && zs ? zs.split(',') : null,
  );
  await p.addScriptTag({ content: b.outputFiles[0].text });
  if (ne === 'yakin') {
    for (const q of JSON.parse(zs)) console.log(JSON.stringify(q), JSON.stringify(await p.evaluate(q => window.yakin(...q), q)));
  } else if (ne === 'oda') console.log((await p.evaluate(() => window.odalarim())).join('\n') || 'odalar temiz');
  else {
    const r = await p.evaluate(() => window.place());
    console.log(r.rep.join('\n') || 'temiz');
    if (yaz) {
      const f = path.join(root, '.cache/yer.json');
      const lock = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {};
      fs.writeFileSync(f.replace('.json', '_' + zs.replace(/,/g, '-') + '.json'), JSON.stringify(r.out));
    }
  }
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.message.slice(0, 900));
  process.exit(1);
});
