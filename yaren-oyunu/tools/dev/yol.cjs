const { chromium } = require('playwright');
const { build } = require('esbuild');
const path = require('path');
(async () => {
  const root = path.join(__dirname, '../..');
  const { serve } = await import('./serve.mjs');
  const s = await serve(root);
  const b = await build({ entryPoints: [path.join(__dirname, 'yol.js')], bundle: true, write: false, format: 'iife' });
  const br = await chromium.launch();
  const p = await br.newPage();
  p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 900)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.addScriptTag({ content: b.outputFiles[0].text });
  for (const id of (process.argv[2] || 'yol_ova,yol_teras,yol_vadi,yol_magara,yol_doruk,yol_kale,yol_liman,yol_orman,yol_bozkir').split(',')) {
    const r = await p.evaluate(id => yolBak(id), id).catch(e => ({ id, out: [e.message.slice(0, 500)] }));
    console.log(r.id, JSON.stringify(r.boy), r.out.length ? '\n   ' + r.out.join('\n   ') : 'temiz');
  }
  await br.close();
  process.exit(0);
})();
