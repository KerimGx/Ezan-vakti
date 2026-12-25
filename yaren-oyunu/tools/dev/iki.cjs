// iki tarayıcı, tek oda: node tools/dev/iki.cjs önek senaryo.cjs  (env: RTC=1 doğrudan bağlantı, GECIK, KAYIP, VW,VH,DSF)
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  http = require('http'),
  SPD = __dirname;
(async () => {
  const [, , out, file] = process.argv,
    dir = path.join(__dirname, '../..', process.env.KLASOR || 'dist');
  const { kur } = await import(SPD + '/aktar.mjs');
  const P1 = (20000 + Math.random() * 20000) | 0,
    R1 = await kur(P1, { gecik: +(process.env.GECIK || 40), kayip: +(process.env.KAYIP || 0) }),
    R2 = await kur(P1 + 1, { gecik: 90 });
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
  const br = await chromium.launch({
    args: [
      '--autoplay-policy=no-user-gesture-required',
      '--disable-features=WebRtcHideLocalIpsWithMdns',
      '--disable-backgrounding-occluded-windows',
      '--disable-renderer-backgrounding',
    ],
  });
  const son = JSON.parse(fs.readFileSync(SPD + '/son.json', 'utf8')),
    KAY = Object.assign(son.fl ? son : JSON.parse(Object.values(son)[0]), { v11: 1, v12: 1, v13: 1, v14: 1 });
  const ERR = [];
  const ac = async (ad, kayit, hash = '') => {
    const cx = await br.newContext({
      viewport: { width: +(process.env.VW || 800), height: +(process.env.VH || 380) },
      hasTouch: true,
      deviceScaleFactor: +(process.env.DSF || 1.4),
    });
    const p = await cx.newPage();
    p.ad = ad;
    p.errs = [];
    p.on('console', m => {
      if (/error|warn/i.test(m.type()) && !/GPU stall|favicon|404/.test(m.text())) {
        ERR.push(ad + ': ' + m.text());
        ERR.length < 9 && console.log(ad, m.type(), m.text().slice(0, 600));
      }
    });
    p.on('pageerror', e => {
      ERR.push(ad + ': ' + e.message);
      ERR.length < 9 && console.log(ad, 'HATA', e.stack.slice(0, 900));
    });
    await p.addInitScript(
      ([k, uc, rtc]) => {
        window.__manual = true;
        window.YAREN_AG = { uc, rtc };
        if (k && !localStorage.getItem('yaren.kayit')) {
          localStorage.setItem('yaren.kayit', JSON.stringify(k));
        }
        if (!localStorage.getItem('yaren.ayar')) localStorage.setItem('yaren.ayar', JSON.stringify({ hiz: 2 }));
      },
      [kayit, process.env.SABIT ? [process.env.SABIT] : [R1.url, R2.url], !!process.env.RTC],
    );
    p.kos = (hiz = 6) =>
      p.evaluate(hiz => {
        window.__kos = (window.__kos || 0) + 1;
        const me = window.__kos,
          f = 1 / 30;
        let t = performance.now(),
          b = 0;
        const c = new MessageChannel();
        const g = () => {
          if (window.__kos !== me) return;
          const n = performance.now();
          b = Math.min(0.5, b + ((n - t) / 1000) * hiz);
          t = n;
          let k = 0;
          while (b >= f && k++ < 5) {
            b -= f;
            window.STEP(f, false);
            window.__oto?.();
          }
          if (b < f) setTimeout(() => c.port2.postMessage(0), 4);
          else c.port2.postMessage(0);
        };
        c.port1.onmessage = g;
        c.port2.postMessage(0);
      }, hiz);
    p.dur = () =>
      p.evaluate(() => {
        window.__kos = (window.__kos || 0) + 1;
      });
    p.shot = async nm => {
      await p.evaluate(() => window.STEP(1 / 60, true));
      await p.waitForTimeout(80);
      await p.screenshot({ path: `${out}_${nm}.png` });
    };
    p.press = async (t, o = {}) => {
      const l = p.locator(t).first();
      await l.dispatchEvent('pointerdown', { clientX: 5, clientY: 5 }, { timeout: 6000 });
      await l.dispatchEvent('pointerup', { clientX: 5, clientY: 5 }, { timeout: 6000 }).catch(() => {});
    };
    p.bekle = (f, sn = 20, arg) => p.waitForFunction(f, arg, { timeout: sn * 1000, polling: 40 });
    /** savaşta kendi kendine oynar */ p.oto = (o = {}) =>
      p.evaluate(o => {
        let kd = 0;
        window.__otoN = 0;
        window.__oto = () => {
          if (window.__dlg && o.konus !== 0) window.__dlg();
          if (window.__ring) {
            const d = window.__ring.r() - window.__ring.T0;
            if (d < (o.kotu ? 40 : 6)) window.__ring.hit();
          }
          const b = window.__bt;
          if (b && b.pickA && b.B && !b.B.sonuc) {
            if (++kd < 4) return;
            kd = 0;
            window.__otoN++;
            const B = b.B,
              y = b.ben != null ? B.Y[b.ben] : B.S[0],
              M = window.__dev.MOVES,
              c = B.cur(b.ben != null ? y : 0),
              F = b.ben != null ? B.canli(1 - y.t) : [];
            const U = b.ben != null ? y.uy : B.uyum;
            if (o.sec) {
              const a = o.sec === 'kolla' && Math.random() < 0.4 && B.es(y) && !B.es(y).bos ? { t: 'kolla' } : null;
              if (a) {
                b.pickA(a);
                return;
              }
            }
            if (B.dost >= 100 && B.es(y) && !B.es(y).bos) {
              b.pickA({ t: 'dost' });
              return;
            }
            const h = F[(Math.random() * F.length) | 0]?.n;
            if (U >= 100) {
              b.pickA({ t: 'ult', h });
              return;
            }
            const L = c.mv.filter(m => M[m].cost <= y.en);
            b.pickA({ t: 'move', id: L[(Math.random() * L.length) | 0], h });
          }
          /* evrim sonundaki "Harika!" düğmesi pencere içinde değil */ const hr = o.gec && document.querySelector('#ui .shade > .opts .btn.gold');
          if (hr) for (const t of ['pointerdown', 'pointerup']) hr.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
          for (const q of document.querySelectorAll('#ui .shade .modal')) {
            const r = q.querySelector('.yr:not(.off)');
            if (q.querySelector('h2')?.textContent === 'Sırada kim var?' && r) {
              const e = t => r.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
              e('pointerdown');
              e('pointerup');
            } else if (q.classList.contains('res') || q.classList.contains('lrnm') || o.gec) {
              const L = [...q.querySelectorAll('.row .btn')],
                g = L[L.length - 1];
              if (g && !q.classList.contains('dvt')) {
                const e = t => g.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
                e('pointerdown');
                e('pointerup');
              }
            }
          }
        };
      }, o);
    await p.goto('http://localhost:' + s.address().port + '/' + hash);
    await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
    return p;
  };
  const t0 = Date.now();
  let kod = 0;
  try {
    await require(path.resolve(file))({
      ac,
      KAY,
      R1,
      R2,
      br,
      ERR,
      sure: () => ((Date.now() - t0) / 1000).toFixed(1),
      bek: ms => new Promise(r => setTimeout(r, ms)),
      ok: (a, c, x = '') => {
        console.log(c ? 'tamam ' : 'HATA  ', a, x);
        if (!c) kod = 1;
      },
    });
  } catch (e) {
    console.log('SENARYO', e.message.slice(0, 900));
    kod = 1;
    for (const [i, c] of br.contexts().entries())
      for (const p of c.pages()) await Promise.race([p.shot('hata' + i), new Promise(r => setTimeout(r, 8000))]).catch(() => {});
  }
  console.log('bitti', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'hata', ERR.length);
  await br.close();
  process.exit(kod);
})();
