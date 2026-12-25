// node tools/dev/btl.cjs outprefix senaryo.js  (senaryo: async (p, shot) => {...})
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  http = require('http');
(async () => {
  const [, , out, file] = process.argv,
    root = path.join(__dirname, '../..'),
    dir = path.join(root, '.cache/btl');
  fs.mkdirSync(dir, { recursive: true });
  const { web } = await import('../build-web.mjs');
  await web(process.env.ENTRY || 'tools/dev/btl.js', dir);
  const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', ogg: 'audio/ogg', json: 'application/json' };
  const s = http
    .createServer((q, r) => {
      const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!fs.existsSync(f)) {
        r.writeHead(404);
        r.end();
        return;
      }
      r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    })
    .listen(0);
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await br.newPage({ viewport: { width: 915, height: 412 }, hasTouch: true, deviceScaleFactor: +(process.env.DSF || 1.4) });
  let n = 0;
  p.on('console', m => /error|warn/i.test(m.type()) && !/GPU stall|favicon|404/.test(m.text()) && n++ < 6 && console.log(m.type(), m.text().slice(0, 600)));
  p.on('pageerror', e => n++ < 6 && console.log('HATA', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  const t0 = Date.now();
  let k = 0;
  p.fresh = () => p.goto('http://localhost:' + s.address().port + '/');
  const shot = async nm => {
    await p.waitForTimeout(80);
    await p.screenshot({ path: `${out}_${nm || k++}.png` });
  };
  try {
    await require(path.resolve(file))(p, shot);
  } catch (e) {
    console.log('SENARYO', e.message.slice(0, 600));
    await shot('hata');
  }
  console.log('bitti', Date.now() - t0 + 'ms');
  await br.close();
  process.exit(0);
})();
