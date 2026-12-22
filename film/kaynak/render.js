// kullanım: node render.js still <klasör> t1,t2,...   |   node render.js seg <i> <n> <çıktı.mp4>
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const LAY = process.env.LAY || 'lay', FPS = 24;
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\//, ''); if (p.startsWith('lay/')) p = LAY + p.slice(3); const f = path.join(__dirname, path.normalize(p).replace(/^(\.\.\/)+/, '')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end() } else { r.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' }[path.extname(f)] || 'application/octet-stream' }); r.end(d) } }) }).listen(0);
  const port = srv.address().port, b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1920, height: 1080 } }); pg.on('pageerror', e => { console.error('SAYFA HATASI', e.message); process.exitCode = 1 });
  await pg.goto(`http://127.0.0.1:${port}/page.html`); const TL = JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json')));
  const at = t => { const i = Math.max(0, TL.shots.findIndex(s => t < s.t1)); return [TL.shots[i].id, (TL.shots[i + 1] || {}).id] };
  const [mode, a, c, out] = process.argv.slice(2);
  if (mode === 'still') { const ts = c.split(',').map(Number); await pg.evaluate(i => init(i), [...new Set(ts.map(t => at(t)[0]))]); for (const t of ts) { const t0 = Date.now(), d = await pg.evaluate(t => frame(t, .9), t); fs.mkdirSync(a, { recursive: true }); fs.writeFileSync(`${a}/${t.toFixed(1).padStart(6, '0')}.jpg`, Buffer.from(d, 'base64')); console.log(t, Date.now() - t0, 'ms') } }
  else {
    const f0 = +a, f1 = +c, ids = new Set(); for (let f = f0; f < f1; f += 6) at(f / FPS).forEach(x => x && ids.add(x)); await pg.evaluate(i => init(i), [...ids]);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'film', '-g', '48', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise(r => ff.on('close', r)); for (let f = f0; f < f1; f++) { const d = await pg.evaluate(t => frame(t), f / FPS); if (!ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if ((f - f0) % 48 === 0) console.log(f) } ff.stdin.end(); const code = await done; console.log('SEG', f0, f1, 'ffmpeg', code); if (code) process.exitCode = 1
  } await b.close(); srv.close()
})().catch(e => { console.error('HATA', e); process.exit(1) });
