// Manzara fotoğrafları (gerçek oyunla): node tools/dev/foto.cjs çıktıKlasörü "koy,ova@x;z;yön;eğim;uzaklık,o_dede,savas:cayir"
//   env: KLASOR=derleme klasörü, SAAT=10,18.9,23  HAVA=yagmur  KAL=az|orta|cok|0-4  BUL=1 (yanan fener yerine sisli hâli)  ARAYUZ=1
// Yer yerine A yazılırsa doğuş yerinden kuleye, B yazılırsa fener taşından meydana, S yazılırsa en yakın suya bakılır.
// Aynı komut iki derlemeyle çalıştırılınca önce/sonra çiftleri aynı açıdan olur.
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  http = require('http');
(async () => {
  const [, , out, liste] = process.argv,
    dir = path.resolve(path.join(__dirname, '../..'), process.env.KLASOR || 'dist');
  fs.mkdirSync(out, { recursive: true });
  const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', ogg: 'audio/ogg', json: 'application/json' };
  const s = http
    .createServer((q, r) => {
      const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!fs.existsSync(f)) return (r.writeHead(404), r.end());
      r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    })
    .listen(0);
  const br = await chromium.launch(),
    p = await br.newPage({ viewport: { width: +(process.env.VW || 960), height: +(process.env.VH || 440) }, hasTouch: true, deviceScaleFactor: +(process.env.DSF || 1) });
  let hata = 0;
  p.on('console', m => /error|warn/i.test(m.type()) && !/GPU stall|favicon|404/.test(m.text()) && hata++ < 6 && console.log(m.type(), m.text().slice(0, 900)));
  p.on('pageerror', e => hata++ < 6 && console.log('HATA', e.stack.slice(0, 900)));
  const son = JSON.parse(fs.readFileSync(path.join(__dirname, 'son.json'), 'utf8')),
    K = Object.assign(son.fl ? son : JSON.parse(Object.values(son)[0]), { v11: 1, v12: 1, v13: 1, v14: 1, v20: 1, v21: 1, v22: 1, saat: 10, on: {} });
  await p.addInitScript(
    ([k, g]) => {
      window.__manual = true;
      let a = 777;
      Math.random = () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      localStorage.setItem('yaren.kayit', JSON.stringify(k));
      localStorage.setItem('yaren.ayar', JSON.stringify({ hiz: 1, muz: 0, ses: 0, grafik: isNaN(g) ? g : 'oto', otoLv: +g || 0 }));
    },
    [K, process.env.KAL || 'cok'],
  );
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 60000 });
  for (const t of ['pointerdown', 'pointerup']) await p.locator('.tbtn .btn.gold').first().dispatchEvent(t, { clientX: 5, clientY: 5 });
  await p.evaluate(async () => {
    for (let i = 0; i < 4000 && !(window.F.W && !window.F.busy); i++) {
      window.STEP(1 / 20, false);
      await new Promise(r => setTimeout(r, 4));
    }
  });
  const saatler = (process.env.SAAT || '10').split(',').map(Number);
  const isler = [];
  // savaş alanında saat savaş başlarken alınır: her saat ayrı savaş
  for (const x of liste.split(','))
    if (x.startsWith('savas:')) for (const h of saatler) isler.push([x, [h]]);
    else isler.push([x, saatler]);
  for (const [x, saatler] of isler) {
    const [z, yer] = x.split('@'),
      y = !yer ? null : /^[ABSG]/.test(yer) ? yer : yer.split(';').map(Number);
    await p.evaluate(
      async ([z, bul, ui, ilkSaat]) => {
        const F = window.F;
        document.querySelectorAll('#ui>.shade').forEach(e => e.remove());
        window.S.saat = 10;
        if (z.startsWith('savas:')) {
          window.S.saat = ilkSaat;
          window.STEP(1 / 60, false);
          if (!F.groups.length) {
            let b = 0;
            F.load('ova', null, { noenter: 1, nosave: 1, nofade: 1 }).then(() => (b = 1));
            while (!b) {
              window.STEP(1 / 20, false);
              await new Promise(r => setTimeout(r, 4));
            }
          }
          F.W.Z.arena = z.slice(6);
          if (!F.wild.length)
            F.spawnWild(
              F.groups.find(q => !q.su),
              true,
            );
          F.wildBattle(F.wild[0], false);
          for (let i = 0; i < 3000 && !window.__bt?.pickA; i++) {
            window.STEP(1 / 20, false);
            await new Promise(r => setTimeout(r, 2));
          }
          if (!ui) window.__bt.el.style.display = 'none';
        } else {
          if (z === F.zone && !F.__kirli) return;
          let b = 0;
          F.load(z, null, { noenter: 1, nosave: 1 }).then(() => (b = 1));
          while (!b) {
            window.STEP(1 / 10, false);
            await new Promise(r => setTimeout(r, 2));
          }
          document.querySelectorAll('.zone').forEach(e => e.remove());
          if (!F.W.Z.indoor) F.W.setLit(!bul);
          if (!ui) document.getElementById('ui').style.visibility = 'hidden';
        }
      },
      [z, process.env.BUL, process.env.ARAYUZ, saatler[0]],
    );
    for (const h of saatler) {
      await p.evaluate(
        async ([h, y, hv, savas]) => {
          const F = window.F,
            W = savas ? window.__bt.W : F.W;
          window.S.saat = h;
          window.HAVA?.zorla?.(hv || 'acik', 1, true);
          if (!savas) {
            F.busy = 0;
            F.grace = 999;
            let q = y || [];
            const Z = W.Z,
              yon = (a, b, e = 0.2) => [a.x, a.z, Math.atan2(a.x - b.x, a.z - b.z), e];
            if (y === 'A') q = yon(Z.spawn, Z.tower || { x: 0, z: 0 });
            else if (y === 'B')
              q = yon(
                Z.shrine ? { x: Z.shrine.x, z: Z.shrine.z + 2.4 } : Z.spawn,
                Z.shrine && Math.hypot(Z.shrine.x, Z.shrine.z) > 8 ? { x: 0, z: 0 } : { x: 9, z: -9 },
                0.3,
              );
            else if (y === 'S') {
              const s = Z.shrine || Z.spawn;
              let b = null,
                bd = 1e9;
              for (let X = -W.T.off + 3; X < W.T.off - 3; X++)
                for (let Q = -W.T.off + 3; Q < W.T.off - 3; Q++) {
                  const e = W.depth(X, Q),
                    d = Math.hypot(X - s.x, Q - s.z);
                  if (e > 0.5 && d < bd && d > 6) [b, bd] = [{ x: X, z: Q }, d];
                }
              if (b) {
                // kıyıya yaklaş
                let k = 0;
                while (k < 1 && W.T.h(s.x + (b.x - s.x) * k, s.z + (b.z - s.z) * k) > Z.water.y + 0.25) k += 0.02;
                k = Math.max(0, k - 0.03);
                q = yon({ x: s.x + (b.x - s.x) * k, z: s.z + (b.z - s.z) * k }, b, 0.26);
              }
            } else if (/^G\d*$/.test(y)) {
              // geniş görünüm: meydanın üstünden, G0-G7 sekiz yöne; ufuk, dağ ve gök kadrajda
              const s = Z.shrine || Z.spawn,
                t = Z.tower || { x: 0, z: 0 },
                a = Math.atan2(t.x - s.x, t.z - s.z) + ((+y.slice(1) || 0) * Math.PI) / 4,
                k = 13;
              let gx = s.x - Math.sin(a) * k,
                gz = s.z - Math.cos(a) * k;
              const L = W.T.off - 3;
              gx = Math.max(-L, Math.min(L, gx));
              gz = Math.max(-L, Math.min(L, gz));
              const gy = Math.max(W.height(s.x, s.z), W.T.h(gx, gz)) + 5.4;
              q = [s.x, s.z + 2.4];
              F.genis = { p: { x: gx, y: gy, z: gz }, l: { x: gx + Math.sin(a) * 20, y: gy - 2.6, z: gz + Math.cos(a) * 20 }, k: 99 };
            }
            if (!/^G/.test(y || '')) F.genis = null;
            F.camFix = F.genis;
            if (q.length) y = q;
            if (!isNaN(q[0])) F.p.set(q[0], W.height(q[0], q[1]), q[1]);
            F.hero.position.copy(F.p);
            if (y && q[2] !== undefined) F.cam.yaw = q[2];
            F.cam.pitch = q[3] ?? F.cam.pitch;
            F.cam.d = q[4] ?? 7.4;
            F.hud.visible(false);
          }
          for (let i = 0; i < 70; i++) {
            if (!savas) F.busy = i < 4 ? 0 : 1;
            if (!savas) F.cam.d = y?.[4] ?? 7.4;
            if (F.genis) F.camFix = F.genis;
            window.STEP(1 / 30, false);
          }
          if (!savas) F.snap();
          for (let i = 0; i < 3; i++) window.STEP(1 / 60, true);
          if (!savas) F.busy = 0;
          F.camFix = null;
        },
        [h, y, process.env.HAVA, z.startsWith('savas:')],
      );
      await p.waitForTimeout(h === saatler[0] ? 500 : 60);
      const ad = `${z.replace(':', '_')}${typeof y === 'string' ? '_' + y : y ? '_' + liste.split(',').indexOf(x) : ''}_${h}${process.env.HAVA ? '_' + process.env.HAVA : ''}`;
      await p.screenshot({ path: path.join(out, ad + '.jpg'), type: 'jpeg', quality: 88 });
    }
    if (z.startsWith('savas:'))
      await p.evaluate(async () => {
        while (window.F.busy) {
          window.__dlg?.();
          window.__bt?.pickA?.({ t: 'flee' });
          for (const b of document.querySelectorAll('#ui .shade .modal .row .btn'))
            for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
          window.STEP(1 / 15, false);
          await new Promise(r => setTimeout(r, 1));
        }
        window.__bt = null;
      });
  }
  console.log('bitti', out, 'uyarı', hata);
  await br.close();
  process.exit(0);
})().catch(e => {
  console.log(e.stack.slice(0, 900));
  process.exit(1);
});
