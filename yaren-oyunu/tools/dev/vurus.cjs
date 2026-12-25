// Savaş film şeridi: node tools/dev/vurus.cjs çıktı.jpg hücreEn sütun "yaren rakip hareket [taraf] [aralık] [ek]" ...
// hareket: MOVES kimliği, 'nefes:koz' ya da '!olay' (faint, enter, evolve, dodge, zafer); ek: cr (can alıcı), son (son vuruş)
// env: SRC başka kaynak kökü, ENTRY btl sayfası
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  http = require('http');
(async () => {
  const [, , out, en, sut, ...L] = process.argv,
    root = process.env.SRC || path.join(__dirname, '../..'),
    dir = path.join(root, '.cache/vurus-' + process.pid);
  fs.mkdirSync(dir, { recursive: true });
  const { web } = await import(root + '/tools/build-web.mjs');
  await web('tools/dev/btl.js', dir);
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
  const br = await chromium.launch(),
    p = await br.newPage({ viewport: { width: 760, height: 400 } });
  let n = 0;
  p.on('console', m => /error/i.test(m.type()) && !/404/.test(m.text()) && n++ < 6 && console.log(m.type(), m.text().slice(0, 600)));
  p.on('pageerror', e => n++ < 6 && console.log('HATA', e.stack.slice(0, 700)));
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.evaluate(() => window.boot());
  const u = await p.evaluate(
    async ([L, en, sut]) => {
      const tik = () =>
          new Promise(r => {
            const c = new MessageChannel();
            c.port1.onmessage = r;
            c.port2.postMessage(0);
          }),
        yuk = Math.round((en * 400) / 760),
        cv = document.createElement('canvas'),
        g = cv.getContext('2d');
      cv.width = en * sut;
      cv.height = yuk * L.length;
      window.SET.hiz = 0;
      for (let i = 0; i < L.length; i++) {
        const [me, foe, mv, tar = '0', ara = '0.1', ek = ''] = L[i].split(' ');
        window.S.team = [window.mk(me, 40)];
        window.__bt = null;
        const o = { arena: 'cayir', foes: [window.mk(foe, 40)], wild: 1 };
        window.fight(o);
        for (let k = 0; k < 900 && !window.__bt; k++) {
          window.STP(1 / 30, false);
          await tik();
          if (k % 30 === 0) await new Promise(r => setTimeout(r, 30));
        }
        if (!window.__bt) throw new Error('savaş açılmadı: ' + L[i]);
        const b = window.__bt,
          s = +tar;
        for (let k = 0; k < 30; k++) {
          window.STP(1 / 30, false);
          await tik();
        }
        b.el.classList.add('busy');
        let is;
        if (mv[0] === '!') is = window.OLAY(b, mv.slice(1), s, ek);
        else {
          const m = mv.startsWith('nefes:') ? { id: 'ult', n: 'Nefes', el: mv.slice(6), pow: 165, cost: 5, an: 'nefes' } : window.MOVES[mv];
          is = (async () => {
            await b.e_hit({ s, m, n: 30, ab: 0, k: 1, cr: ek.includes('cr'), g: ek.includes('kalkan') ? 3 : 1, son: ek.includes('son') });
          })();
        }
        const N = Math.max(1, Math.round(+ara * 60));
        for (let c = 0; c < sut; c++) {
          for (let k = 0; k < N; k++) {
            window.STP(1 / 60, k === N - 1);
            if (k === N - 1) g.drawImage(window.G.r.domElement, c * en, i * yuk, en, yuk);
            await tik();
          }
        }
        g.fillStyle = '#000';
        g.font = '12px sans-serif';
        g.fillText(L[i], 4, i * yuk + 13);
        // savaşı bitir: sahneyi elle söker
        for (let k = 0; k < 60; k++) {
          window.STP(1 / 30, false);
          await tik();
        }
        b.dispose();
        window.JOBS();
        document.querySelectorAll('#ui > *').forEach(e => e.remove());
      }
      return cv.toDataURL('image/jpeg', 0.9);
    },
    [L, +en, +sut],
  );
  fs.writeFileSync(out, Buffer.from(u.split(',')[1], 'base64'));
  await br.close();
  fs.rmSync(dir, { recursive: true, force: true });
  process.exit(0);
})();
