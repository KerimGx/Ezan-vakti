// Sancak ve bayraklara basılan arma dokusu: arayüzdeki armaları (src/ui/arma.ts) 256'lık karelere çizer, public/gfx/arma.webp yapar.
// Sıra mats.py'deki DEVLET ile aynı; her devlet iki kare: dış süsleriyle ve sade. Arma değişince yeniden çalıştırılır: node tools/art/arma.cjs
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), ozet = require('crypto').createHash('sha256'), kok = path.join(__dirname, '../..'), es = require(path.join(kok, 'node_modules/esbuild'));
const D = 'osm sel gok mog bab cin jap biz vik ing'.split(' '), N = 256, /** sade armada simgenin kendi sınırı */ V = { sel: '0 0 128 128', jap: '4.5 4.5 119 119', vik: '11 11 106 106', ing: '11.5 14 105 105' };
(async () => {
  const r = await es.build({ entryPoints: [path.join(kok, 'src/ui/arma.ts')], bundle: true, write: false, format: 'cjs' }), m = { exports: {} }; new Function('module', 'exports', r.outputFiles[0].text)(m, m.exports); const svg = m.exports.armaSvg;
  const L = D.flatMap(c => [svg(c), svg(c, true).replace(/viewBox="[^"]*"/, `viewBox="${V[c] ?? '14.5 14.5 99 99'}"`)]).map(s => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', `<svg width="${N * 2}" height="${N * 2}" `)));
  const b = await chromium.launch(), p = await b.newPage(); const u = await p.evaluate(async ([L, N]) => {
    const cv = Object.assign(document.createElement('canvas'), { width: N * 10, height: N * 2 }), cx = cv.getContext('2d'); cx.imageSmoothingQuality = 'high';
    for (let i = 0; i < L.length; i++) { const im = new Image(); im.src = L[i]; await im.decode(); const x = (i % 10) * N, y = Math.floor(i / 10) * N, k = 5; cx.save(); cx.beginPath(); cx.rect(x, y, N, N); cx.clip(); /* koyu ince gölge: arma her takım renginde kumaştan ayrılsın */ cx.shadowColor = 'rgba(10,6,4,.85)'; cx.shadowBlur = 5; cx.drawImage(im, x + k, y + k, N - 2 * k, N - 2 * k); cx.restore(); }
    return cv.toDataURL('image/webp', .94);
  }, [L, N]); const f = path.join(kok, 'public/gfx/arma.webp'); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); fs.writeFileSync(path.join(__dirname, 'arma.ozet'), ozet.update(fs.readFileSync(path.join(kok, 'src/ui/arma.ts'))).digest('hex') + '\n'); console.log('arma.webp', (fs.statSync(f).size / 1024).toFixed(0) + ' KB'); await b.close();
})();
