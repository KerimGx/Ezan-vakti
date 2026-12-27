// Oyunu telefon boyutunda açar, senaryoları oynar, ekran görüntüsü alır. node test/ekran.cjs <çıktı klasörü> [senaryo...]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const K = path.join(__dirname, '../web'), out = process.argv[2], sec = process.argv.slice(3);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.woff2': 'font/woff2' };
const s = http.createServer((q, r) => { const f = path.join(K, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(f)] || 'x' }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), hata = []; const p = await b.newPage({ viewport: { width: 860, height: 390 }, deviceScaleFactor: 1, hasTouch: true });
  p.on('pageerror', e => hata.push('SAYFA ' + e.message)); p.on('console', m => m.type() === 'error' && hata.push('KONSOL ' + m.text())); await p.goto(`http://127.0.0.1:${s.address().port}/`); await p.waitForFunction(() => window.oyun?.w, null, { timeout: 15000 });
  const cek = n => p.screenshot({ path: path.join(out, n + '.png') });
  const kat = async (i, sv = 8) => { await p.evaluate(([i, sv]) => { const o = window.oyun, h = o.h; h.level = sv; h.skills = { agirDarbe: 4, kasirga: 4, atilim: 2, savasNarasi: 2, baltaUstaligi: 3 }; h.bar = ['agirDarbe', 'kasirga', 'atilim', 'savasNarasi']; h.dirilik = 60; o.ui.bar(); return o.kataGit(i); }, [i, sv]); await p.waitForTimeout(700); };
  const S = {
    menu: async () => { await p.waitForTimeout(900); await cek('menu'); }, kamp: async () => { await p.waitForTimeout(2600); await cek('kamp'); },
    mezar: async () => { await kat(1); await p.evaluate(() => { const w = oyun.w, m = w.mon.filter(m => w.map.packs.length)[3]; w.p.x = m.x + 1.2; w.p.y = m.y; w.h.can = w.d.can; w._sight(); oyun.sahne.kam = null; }); await p.waitForTimeout(900); await p.keyboard.down('KeyJ'); await p.waitForTimeout(1300); await cek('mezar'); await p.keyboard.up('KeyJ'); },
    kir: async () => { await kat(0, 3); await p.waitForTimeout(900); await cek('kir'); }, magara: async () => { await kat(2); await p.waitForTimeout(900); await cek('magara'); },
    boss: async () => { await kat(4, 16); await p.evaluate(() => { const w = oyun.w, A = w.map.arena; w.p.x = A.x + 3.5; w.p.y = A.y + 3.5; w.h.can = w.d.can; oyun.sahne.kam = null; }); await p.waitForTimeout(2800); await cek('boss'); },
    canta: async () => { await p.evaluate(() => { const o = oyun; for (let i = 0; i < 9; i++) o.w.dok(o.w.p, []); }); await p.keyboard.press('KeyI'); await p.waitForTimeout(200); await p.click('.yuva canvas'); await p.waitForTimeout(150); await cek('canta'); await p.keyboard.press('Escape'); },
    yetenek: async () => { await p.keyboard.press('KeyK'); await p.waitForTimeout(200); await cek('yetenek'); await p.keyboard.press('Escape'); },
  };
  for (const k of sec.length ? sec : Object.keys(S)) { if (k !== 'menu' && !(await p.evaluate(() => oyun.oynuyor))) { await p.click('#ana .dg:last-child'); await p.waitForTimeout(600); } await S[k](); }
  const f = await p.evaluate(() => new Promise(r => { let n = 0, t = performance.now(); const k = () => (++n < 30 ? requestAnimationFrame(k) : r(30000 / (performance.now() - t))); k(); })); console.log('kare/sn (yazılım çizimi):', f.toFixed(1), '| hatalar:', hata.length ? hata.slice(0, 5) : 'yok'); await b.close(); s.close(); process.exit(hata.length ? 1 : 0);
});
