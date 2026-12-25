// Hız ölçümü: node tools/dev/hiz.cjs çıktı.json [bölge,bölge,...]   (env: KLASOR=derleme klasörü, KAL=az|orta|cok|0-4, SAAT=10, KARE=240)
//   karşılaştır: node tools/dev/hiz.cjs --kiyas önce.json sonra.json
// Ekran kartı olmayan makinede de anlamlı ölçüler: çizimsiz JS süresi, çizim çağrısı, üçgen, saydam dolgu, çöp, yükleme takılması.
// 'savas:cayir' gibi adlar savaş alanını ölçer.
const path = require('path'),
  fs = require('fs'),
  http = require('http');
const SEHIR = 'koy,ova,liman,orman,vadi,teras,magara,doruk,kale,bozkir,mekke,ada,derin,yayla,kaf,yol_teras,yol_bozkir,yol_kale,o_dede,o_saray,savas:cayir,savas:kar';
const yaz = (ad, L) => {
  const w = L[0].map((_, i) => Math.max(...L.map(r => String(r[i]).length)));
  console.log('\n' + ad);
  for (const r of L) console.log(r.map((x, i) => (i ? String(x).padStart(w[i]) : String(x).padEnd(w[i]))).join('  '));
};
if (process.argv[2] === '--kiyas') {
  const [a, b] = [3, 4].map(i => JSON.parse(fs.readFileSync(process.argv[i], 'utf8')));
  const K = [
    ['js', 'JS ms'],
    ['cizjs', 'çizim JS'],
    ['cagri', 'çağrı'],
    ['ucgen', 'üçgen b'],
    ['gcagri', 'gölge çağrı'],
    ['gucgen', 'gölge üçgen b'],
    ['dolgu', 'dolgu'],
    ['cop', 'çöp KB'],
    ['dom', 'DOM/kare'],
    ['enuzun', 'takılma ms'],
    ['cpu', 'kare ms'],
    ['yuk', 'yükleme ms'],
    ['don', 'geri dönüş ms'],
  ];
  const T = [['bölge', ...K.map(k => k[1])]],
    top = K.map(() => [0, 0]);
  for (const z in b.B)
    if (a.B[z])
      T.push([
        z,
        ...K.map(([k], i) => {
          const x = a.B[z][k] ?? 0,
            y = b.B[z][k] ?? 0;
          top[i][0] += x;
          top[i][1] += y;
          return `${x}→${y}`;
        }),
      ]);
  T.push(['toplam', ...top.map(([x, y]) => (x ? `%${Math.round((y / x - 1) * 100)}` : '-'))]);
  yaz('ÖNCE → SONRA', T);
  process.exit(0);
}
(async () => {
  const { chromium } = require('playwright');
  const [, , out, liste = SEHIR] = process.argv,
    dir = path.resolve(path.join(__dirname, '../..'), process.env.KLASOR || 'dist');
  const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', webp: 'image/webp', woff2: 'font/woff2', ogg: 'audio/ogg', json: 'application/json' };
  const s = http
    .createServer((q, r) => {
      const f = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
      if (!fs.existsSync(f)) return (r.writeHead(404), r.end());
      // ince saat (5 µs) için kökenler arası yalıtım
      r.writeHead(200, {
        'content-type': T[f.split('.').pop()] || 'application/octet-stream',
        'cross-origin-opener-policy': 'same-origin',
        'cross-origin-embedder-policy': 'require-corp',
      });
      fs.createReadStream(f).pipe(r);
    })
    .listen(0);
  const br = await chromium.launch({
    args: ['--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', '--js-flags=--expose-gc --min-semi-space-size=64 --max-semi-space-size=64'],
  });
  const p = await br.newPage({ viewport: { width: 800, height: 380 }, hasTouch: true, deviceScaleFactor: 1 });
  p.on('pageerror', e => console.log('HATA', e.stack.slice(0, 700)));
  const son = JSON.parse(fs.readFileSync(path.join(__dirname, 'son.json'), 'utf8')),
    K = Object.assign(son.fl ? son : JSON.parse(Object.values(son)[0]), { v11: 1, v12: 1, v13: 1, v14: 1, v20: 1, v21: 1, v22: 1, saat: +(process.env.SAAT || 10), on: {} });
  if (!process.env.GOREVSIZ) delete K.fl.son; // görev işareti, iz ve uzaklık yazısı da ölçülsün
  await p.addInitScript(
    ([k, g]) => {
      window.__manual = true;
      let a = 12345;
      Math.random = () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
      localStorage.setItem('yaren.kayit', JSON.stringify(k));
      localStorage.setItem('yaren.ayar', JSON.stringify({ hiz: 1, muz: 0, ses: 0, grafik: isNaN(g) ? g : 'oto', otoLv: +g || 0 }));
      window.__ilk = performance.now();
      const f = WebGL2RenderingContext.prototype,
        l = f.linkProgram;
      window.__bagla = 0;
      f.linkProgram = function (q) {
        window.__bagla++;
        return l.call(this, q);
      };
    },
    [K, process.env.KAL || 'cok'],
  );
  await p.goto('http://localhost:' + s.address().port + '/');
  await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 60000 });
  const R = { acilis: await p.evaluate(() => Math.round(performance.now() - window.__ilk)), B: {} };
  await p.evaluate(() => {
    const nefes = () =>
      new Promise(r => {
        const c = new MessageChannel();
        c.port1.onmessage = r;
        c.port2.postMessage(0);
      });
    // f bitene dek saat gibi işler; en uzun kesintisiz işi ölçer
    window.__surdur = async f => {
      let bitti = 0,
        enuzun = 0,
        top = 0;
      const t0 = performance.now();
      f().then(() => (bitti = 1));
      let t = t0,
        tick = 0;
      while (!bitti) {
        await nefes();
        const n = performance.now(),
          d = n - t;
        enuzun = Math.max(enuzun, d);
        if (d > 50) top += d;
        t = performance.now();
        if (t - tick > 15) {
          tick = t;
          window.STEP(1 / 20, false);
          t = performance.now(); // adımın kendisi kesinti sayılmasın: yalnız yükleme işi
        }
        if (performance.now() - t0 > 60000) break;
      }
      return { yuk: Math.round(performance.now() - t0), enuzun: Math.round(enuzun), takilma: Math.round(top) };
    };
    window.__say = { t: {}, n: {} };
    window.__sar = (o, k, ad) => {
      const f = o?.[k];
      if (!f || f.__s) return;
      const g = function (...a) {
        const t = performance.now(),
          r = f.apply(this, a);
        window.__say.t[ad] = (window.__say.t[ad] || 0) + performance.now() - t;
        window.__say.n[ad] = (window.__say.n[ad] || 0) + 1;
        return r;
      };
      g.__s = f;
      o[k] = g;
    };
    window.__coz = (o, k) => {
      if (o?.[k]?.__s) o[k] = o[k].__s;
    };
  });
  await p.locator('.tbtn .btn.gold').first().dispatchEvent('pointerdown', { clientX: 5, clientY: 5 });
  await p.locator('.tbtn .btn.gold').first().dispatchEvent('pointerup', { clientX: 5, clientY: 5 });
  await p.evaluate(async () => {
    for (let i = 0; i < 4000 && !(window.F.W && !window.F.busy); i++) {
      window.STEP(1 / 20, false);
      await new Promise(r => setTimeout(r, 5));
    }
    window.STEP(1 / 60, true);
  });
  // işlemci süresi: makine başka işlerle doluyken duvar saati yanıltır, iş parçacığının kendi süresi yanıltmaz
  const cdp = await p.context().newCDPSession(p);
  await cdp.send('Performance.enable', { timeDomain: 'threadTicks' });
  const olcu = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
  const cpu = async (f, a) => {
    const x = await olcu(),
      d = await p.evaluate(f, a),
      y = await olcu();
    return [(y.ThreadTime - x.ThreadTime) * 1000, d];
  };
  const yukle = z => window.__surdur(() => window.F.load(z, null, { noenter: 1, nosave: 1, nofade: 1 }));
  for (const z of liste.split(',')) {
    // yükleme: saklanan bölge olmadan üç kez, en hızlısı; sonra bir de geri dönüş
    const Y = { yuk: 0, don: 0, enuzun: 0 };
    if (!z.startsWith('savas:')) {
      const d = await p.evaluate(() => {
        const Q = window.__dev.Q,
          d = Q?.depo;
        if (Q) Q.depo = 0;
        return d;
      });
      for (let i = 0; i < 3; i++) {
        const [t, q] = await cpu(yukle, z);
        if (!Y.yuk || t < Y.yuk) Object.assign(Y, { yuk: Math.round(t), enuzun: q.enuzun });
      }
      if (d) {
        await p.evaluate(d => (window.__dev.Q.depo = d), d);
        await p.evaluate(yukle, z);
      }
      Y.don = Math.round((await cpu(yukle, z))[0]);
    }
    const r = await p.evaluate(
      async ([z, KARE]) => {
        const F = window.F,
          G = window.G,
          IN = window.__dev.IN,
          savas = z.startsWith('savas:') && z.slice(6),
          med = L => L.sort((a, b) => a - b)[L.length >> 2],
          yuv = (x, n = 2) => +x.toFixed(n);
        document.querySelectorAll('#ui>.shade').forEach(e => e.remove());
        let R;
        if (savas) {
          if (!F.wild.length) await window.__surdur(() => F.load('ova', null, { noenter: 1, nosave: 1 }));
          const g = F.groups.find(q => !q.su) || { x: 0, z: 0, r: 5, n: 1, lv: [5, 5], t: [['findicik', 1]] };
          F.W.Z.arena = savas;
          if (!F.wild.length) F.spawnWild(g, true);
          const w = F.wild[0];
          R = await window.__surdur(async () => {
            F.wildBattle(w, false);
            while (!window.__bt?.pickA) await new Promise(r => setTimeout(r, 8));
          });
        } else {
          // yükleme: saklanan bölge olmadan üç kez, en hızlısı; sonra bir de geri dönüş
          R = { yuk: 0, enuzun: 0, takilma: 0 };
        }
        const yer = () => {
          if (savas) return;
          F.grace = 99;
          F.p.set(yer.x, yer.y, yer.z);
        };
        if (!savas) [yer.x, yer.y, yer.z] = [F.p.x, F.p.y, F.p.z];
        const adim = (n, c) => {
          for (let i = 0; i < n; i++) {
            if (!savas) {
              IN.x = 0;
              IN.y = -1;
              IN.yaw = 0.012;
              IN.drag = G.t;
            }
            window.STEP(1 / 60, c);
          }
        };
        const gl = G.r.getContext(),
          px = new Uint8Array(4),
          bitir = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        yer();
        adim(40, false);
        adim(3, true);
        bitir();
        // --- çizimsiz JS ---
        const L = [];
        for (let b = 0; b < KARE / 5; b++) {
          if (b % 12 === 0) yer();
          const t = performance.now();
          adim(10, false);
          L.push((performance.now() - t) / 10);
        }
        R.js = yuv(L.sort((a, b) => a - b)[(L.length / 5) | 0], 3);
        // --- parçalar ---
        const A = Object.getPrototypeOf(savas ? window.__bt.hero : F.hero),
          An = Object.getPrototypeOf((savas ? window.__bt.hero : F.hero).anim),
          P = savas
            ? [
                [window.__bt.W, 'update', 'dünya'],
                [window.__bt.F, 'update', 'parçacık'],
                [An, 'update', 'animasyon'],
              ]
            : [
                [F.W, 'update', 'dünya'],
                [F.W, 'move', 'yürüme'],
                [F.fx, 'update', 'parçacık'],
                [F, 'camUp', 'kamera'],
                [F, 'mark', 'işaret'],
                [F, 'kapilar', 'kapı'],
                [F, 'wildAI', 'yabani(+anim)'],
                [F, 'fol', 'yoldaş(+anim)'],
                [F, 'camiCanli', 'cami'],
                [F, 'nearest', 'yakın'],
                [F, 'compass', 'pusula'],
                [F.kul, 'update', 'kültür'],
                [An, 'update', 'animasyon'],
                [G.ark, 'kare', 'ark'],
              ];
        for (const [o, k, ad] of P) window.__sar(o, k, ad);
        window.__say.t = {};
        window.__say.n = {};
        yer();
        adim(120, false);
        R.parca = Object.fromEntries(Object.entries(window.__say.t).map(([k, v]) => [k, yuv(v / 120, 3)]));
        R.adet = Object.fromEntries(Object.entries(window.__say.n).map(([k, v]) => [k, yuv(v / 120, 1)]));
        for (const [o, k] of P) window.__coz(o, k);
        // --- çöp ---
        yer();
        window.gc?.();
        const h0 = performance.memory.usedJSHeapSize;
        adim(90, false);
        R.cop = yuv((performance.memory.usedJSHeapSize - h0) / 90 / 1024, 1);
        // --- DOM: kare başına gerçekten değişen yazım sayısı ---
        const mo = new MutationObserver(() => {});
        mo.observe(document.body, { attributes: true, childList: true, characterData: true, subtree: true });
        yer();
        let dom = 0;
        for (let i = 0; i < 60; i++) {
          adim(1, false);
          dom += mo.takeRecords().length;
        }
        mo.disconnect();
        R.dom = yuv(dom / 60, 1);
        // --- çizim: dört yöne bakıp ortalama ---
        const I = G.r.info,
          sm = G.r.shadowMap,
          say = { c: 0, u: 0, gc: 0, gu: 0, n: 0, js: 0 };
        let gc = 0,
          gu = 0;
        const f0 = sm.render;
        sm.render = (...a) => {
          const c = I.render.calls,
            u = I.render.triangles;
          f0.apply(sm, a);
          gc += I.render.calls - c;
          gu += I.render.triangles - u;
        };
        const kendi = I.golge; // oyunun kendi gölge geçişi varsa sayacı buradan
        const TM = [];
        I.autoReset = false;
        const CZ = [];
        yer();
        for (let y = 0; y < 8; y++) {
          if (!savas) {
            F.p.set(yer.x, yer.y, yer.z);
            F.cam.yaw = (y / 8) * 6.283;
            F.snap();
          }
          for (let q = 0; q < 4; q++) {
            I.reset();
            gc = gu = 0;
            const t = performance.now();
            window.STEP(1 / 60, true);
            CZ.push(performance.now() - t);
            bitir();
            TM.push(performance.now() - t);
            if (kendi) {
              gc += kendi.c;
              gu += kendi.u;
            }
            say.c += I.render.calls - gc;
            say.u += I.render.triangles - gu;
            say.gc += gc;
            say.gu += gu;
            say.n++;
          }
        }
        // çizilen her şeyin saydam alanı (ekran katı): sprite, parçacık
        const cam = G.cam,
          v = cam.position.clone(),
          tan = Math.tan((cam.fov * Math.PI) / 360);
        let dolgu = 0;
        G.scene.updateMatrixWorld();
        const alan = (x, y, z, w, h) => {
          v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
          if (v.z > -0.3) return;
          const e = -v.z * tan,
            X = v.x / e / cam.aspect,
            Y = v.y / e,
            W = w / 2 / e / cam.aspect,
            H = h / 2 / e;
          const a = Math.max(0, Math.min(1, X + W) - Math.max(-1, X - W)) * Math.max(0, Math.min(1, Y + H) - Math.max(-1, Y - H));
          dolgu += a / 4;
        };
        G.scene.traverseVisible(o => {
          const e = o.matrixWorld.elements;
          if (o.isSprite && o.material.opacity > 0) alan(e[12], e[13], e[14], Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]));
          const ip = o.geometry?.attributes?.ip;
          if (ip && o.geometry.attributes.ic) for (let i = 0; i < o.geometry.instanceCount; i++) alan(ip.getX(i), ip.getY(i), ip.getZ(i), ip.getW(i), ip.getW(i));
        });
        sm.render = f0;
        I.autoReset = true;
        Object.assign(R, {
          cizjs: yuv(med(CZ), 1),
          cpu: yuv(TM.sort((a, b) => a - b)[TM.length >> 2], 1),
          bagla: window.__bagla,
          cagri: Math.round(say.c / say.n),
          ucgen: Math.round(say.u / say.n / 1000),
          gcagri: Math.round(say.gc / say.n),
          gucgen: Math.round(say.gu / say.n / 1000),
          dolgu: yuv(dolgu),
          doku: I.memory.textures,
          geo: I.memory.geometries,
          prog: I.programs.length,
        });
        // geometri baytı
        const gor = new Set();
        let bayt = 0;
        G.scene.traverse(o => {
          const g = o.geometry;
          if (!g || gor.has(g)) return;
          gor.add(g);
          for (const k in g.attributes) {
            const a = g.attributes[k],
              ar = a.data?.array || a.array;
            if (ar && !gor.has(ar)) {
              gor.add(ar);
              bayt += ar.byteLength;
            }
          }
          bayt += g.index?.array.byteLength || 0;
        });
        R.geoMB = yuv(bayt / 1e6, 1);
        window.gc?.();
        R.yigin = Math.round(performance.memory.usedJSHeapSize / 1e6);
        R.bag = Math.round((performance.memory.totalJSHeapSize || 0) / 1e6);
        if (savas) {
          while (window.F.busy) {
            window.__dlg?.();
            window.__bt?.pickA?.({ t: 'flee' });
            for (const b of document.querySelectorAll('#ui .shade .modal .row .btn'))
              for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
            window.STEP(1 / 15, false);
            await new Promise(r => setTimeout(r, 1));
          }
          window.__bt = null;
        }
        IN.x = IN.y = IN.yaw = 0;
        return R;
      },
      [z, +(process.env.KARE || 240)],
    );
    Object.assign(r, Y);
    R.B[z] = r;
    fs.writeFileSync(out, JSON.stringify(R));
    if (process.env.AYRINTI) console.log(z, JSON.stringify(r));
  }
  await br.close();
  fs.writeFileSync(out, JSON.stringify(R));
  const S = ['js', 'cizjs', 'cpu', 'cagri', 'ucgen', 'gcagri', 'gucgen', 'dolgu', 'cop', 'dom', 'yuk', 'don', 'enuzun', 'doku', 'geo', 'prog', 'bagla', 'geoMB', 'yigin'];
  yaz(`açılış ${R.acilis} ms · ${process.env.KLASOR || 'dist'} · ${process.env.KAL || 'cok'}`, [
    ['bölge', ...S],
    ...Object.entries(R.B).map(([z, r]) => [z, ...S.map(k => r[k])]),
  ]);
  const pk = [...new Set(Object.values(R.B).flatMap(r => Object.keys(r.parca)))];
  yaz('parçalar (ms/kare)', [['bölge', ...pk], ...Object.entries(R.B).map(([z, r]) => [z, ...pk.map(k => r.parca[k] ?? '-')])]);
  process.exit(0);
})().catch(e => {
  console.log(e.stack.slice(0, 900));
  process.exit(1);
});
