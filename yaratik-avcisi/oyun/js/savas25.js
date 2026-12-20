// v15: 2.5D savaş sahnesi — perspektif zemin, kalın 3D platformlar, derinliğe göre ölçeklenen dekorlar,
// paralaks gökyüzü ve sinematik kamera (giriş yakınlaşması, hafif salınım, vuruşta sarsıntısız zoom).
(function () {
  const HZ = 58;                // ufuk çizgisi (mantıksal piksel)
  const SAVAS_ZOOM = 1.14;      // v18: savaş kamerasının temel yakınlığı
  const W = 384;                // 2x çözünürlüklü arka plan tuvali
  const ARKA25 = {};
  window.savas25Sifirla = () => { for (const k in ARKA25) delete ARKA25[k]; };
  const aktif = () => typeof ayar === 'undefined' || ayar.d25 !== false;

  // --- Zemin dokusu (128x128 döşenebilir), türe göre
  function doku(T, tohumS) {
    const N = 128, c = tuval(N, N), x = c.getContext('2d'), r = tohum(tohumS);
    const [pa, pu, pk] = T.p;
    R(x, 0, 0, N, N, pa);
    const sar = (fn, px, py) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) fn(px + ox, py + oy); };
    // ince doku gürültüsü
    for (let i = 0; i < 420; i++) R(x, Math.floor(r() * N), Math.floor(r() * N), 1, 1, r() < .5 ? acik(pa, .12) : koyu(pa, .88));
    // büyük ton lekeleri
    for (let i = 0; i < 9; i++) { const px = r() * N, py = r() * N, rx = 8 + r() * 14; x.globalAlpha = .18; sar((a, b2) => elips(x, a, b2, rx, rx * .7, r() < .5 ? pu : pk), px, py); x.globalAlpha = 1; }
    const tutam = (px, py, renk, k2) => sar((a, b2) => { R(x, a, b2 - 3, 1, 3, renk); R(x, a - 1, b2 - 2, 1, 2, k2); R(x, a + 1, b2 - 2, 1, 2, k2); }, px, py);
    switch (T.tur) {
      case 'ot': for (let i = 0; i < 90; i++) tutam(Math.floor(r() * N), Math.floor(r() * N), acik(pa, .3), koyu(pa, .7)); break;
      case 'cicek': for (let i = 0; i < 60; i++) tutam(Math.floor(r() * N), Math.floor(r() * N), acik(pa, .3), koyu(pa, .7));
        for (let i = 0; i < 40; i++) { const rk = ['#ffffff', '#ffd84a', '#ff6a8a', '#c88aff'][i % 4], px = Math.floor(r() * N), py = Math.floor(r() * N); sar((a, b2) => { R(x, a - 1, b2, 3, 1, rk); R(x, a, b2 - 1, 1, 3, rk); R(x, a, b2, 1, 1, '#ffe070'); }, px, py); } break;
      case 'kum': for (let yy = 0; yy < N; yy += 6) for (let xx = 0; xx < N; xx++) { const dy = Math.round(Math.sin((xx + yy * 3) / 9) * 1.5); R(x, xx, (yy + dy + N) % N, 1, 1, koyu(pa, .86)); }
        for (let i = 0; i < 14; i++) { const px = Math.floor(r() * N), py = Math.floor(r() * N); sar((a, b2) => { elips(x, a, b2, 2, 1.3, '#fff4f0'); R(x, a - 1, b2, 1, 1, '#f0a0a0'); }, px, py); } break;
      case 'tas': case 'kor':
        for (let i = 0; i < 46; i++) { const px = r() * N, py = r() * N, w = 3 + r() * 5; sar((a, b2) => { elips(x, a, b2 + 1, w, w * .6, koyu(pa, .68)); elips(x, a, b2, w, w * .55, koyu(pa, .92)); elips(x, a - 1, b2 - 1, w * .6, w * .3, acik(pa, .18)); }, px, py); }
        if (T.tur === 'kor') for (let i = 0; i < 10; i++) { const px = r() * N, py = r() * N, L = 8 + r() * 16; sar((a, b2) => { x.strokeStyle = '#ff6a1a'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(a, b2); x.lineTo(a + L * .5, b2 + 3); x.lineTo(a + L, b2 - 1); x.stroke(); x.strokeStyle = '#ffd060'; x.lineWidth = .6; x.stroke(); }, px, py); } break;
      case 'kar': for (let i = 0; i < 12; i++) { const px = r() * N, py = r() * N; x.globalAlpha = .35; sar((a, b2) => elips(x, a, b2, 14, 5, '#ffffff'), px, py); x.globalAlpha = 1; }
        for (let i = 0; i < 70; i++) { const px = Math.floor(r() * N), py = Math.floor(r() * N); sar((a, b2) => { R(x, a, b2, 1, 1, '#ffffff'); R(x, a + 1, b2 + 1, 1, 1, '#b8d0e8'); }, px, py); } break;
      case 'kaldirim': for (let yy = 0; yy < N; yy += 16) { R(x, 0, yy, N, 1, koyu(pa, .65)); R(x, 0, yy + 1, N, 1, acik(pa, .15)); for (let xx = (yy / 16) % 2 ? 0 : 12; xx < N; xx += 24) { R(x, xx, yy, 1, 16, koyu(pa, .7)); R(x, xx + 1, yy, 1, 16, acik(pa, .12)); } } break;
      case 'mermer': for (let yy = 0; yy < N; yy += 32) for (let xx = 0; xx < N; xx += 32) { const ac = ((xx + yy) / 32) % 2; R(x, xx, yy, 32, 32, ac ? acik(pa, .35) : pa); R(x, xx, yy, 32, 1, koyu(pa, .7)); R(x, xx, yy, 1, 32, koyu(pa, .7)); }
        for (let i = 0; i < 8; i++) { const px = r() * N, py = r() * N; x.strokeStyle = 'rgba(140,120,170,.35)'; x.lineWidth = .7; sar((a, b2) => { x.beginPath(); x.moveTo(a, b2); x.quadraticCurveTo(a + 8, b2 + 4, a + 16, b2 - 2); x.stroke(); }, px, py); }
        for (let yy = 16; yy < N; yy += 32) for (let xx = 16; xx < N; xx += 32) { R(x, xx - 2, yy, 5, 1, '#e8c060'); R(x, xx, yy - 2, 1, 5, '#e8c060'); } break;
      case 'kamis': for (let i = 0; i < 10; i++) { const px = r() * N, py = r() * N; sar((a, b2) => { elips(x, a, b2, 10, 4, '#3a5a4a'); elips(x, a - 1, b2 - .5, 7, 2.5, '#4a7a6a'); }, px, py); }
        for (let i = 0; i < 50; i++) tutam(Math.floor(r() * N), Math.floor(r() * N), '#7a8a4a', koyu(pa, .7)); break;
      case 'hayalet': for (let i = 0; i < 16; i++) { const px = r() * N, py = r() * N; x.globalAlpha = .25; sar((a, b2) => elips(x, a, b2, 12, 3, '#8a7ac8'), px, py); x.globalAlpha = 1; }
        for (let i = 0; i < 30; i++) tutam(Math.floor(r() * N), Math.floor(r() * N), '#4a4668', koyu(pa, .7)); break;
    }
    return c;
  }

  // --- Dekor sprite'ları (billboard), dokuya uygun
  function dekor(tur, v, T) {
    const [pa, pu, pk] = T.p, c = tuval(96, 128), x = c.getContext('2d'), r = tohum(v * 77 + tur.length); x.scale(4, 4); x.imageSmoothingEnabled = true; // v27: yüksek çözünürlüklü dekor
    switch (tur) {
      case 'agac': x.drawImage(agacSprite(v % 3 === 2 ? 'servi' : 'yuvarlak', v), 0, 0, 16, 16, 0, 0, 24, 32); break;
      case 'cam': R(x, 11, 26, 3, 6, '#4a3020'); for (let i = 0; i < 4; i++) { const y0 = 2 + i * 6, w = 4 + i * 2.6; cokgen(x, [12, y0, 12 + w, y0 + 9, 12 - w, y0 + 9], '#1e4a3a'); cokgen(x, [12, y0 + 1, 12 + w - 1, y0 + 8, 12, y0 + 8], '#2e6a4e'); R(x, 12 - w, y0 + 8, w * 2, 1.4, '#ffffff'); } elips(x, 12, 3, 2, 1.4, '#ffffff'); break;
      case 'kaya': elips(x, 12, 26, 11, 6, koyu(pk, .8)); elips(x, 11, 24, 10, 6.5, pk); elips(x, 9, 21.5, 6, 3.5, acik(pk, .25)); R(x, 14, 22, 1, 5, koyu(pk, .6)); if (T.tur === 'kar') { elips(x, 10, 19.5, 7, 2.5, '#ffffff'); } if (T.tur === 'kor') { R(x, 6, 26, 8, 1, '#ff7a2a'); R(x, 8, 26, 3, 1, '#ffd060'); } break;
      case 'palmiye': x.strokeStyle = '#8a6438'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(13, 32); x.quadraticCurveTo(9, 20, 12, 9); x.stroke(); x.strokeStyle = '#2e8a42'; x.lineWidth = 2; for (const a of [-2.6, -2, -1.2, -.5, .2]) { x.beginPath(); x.moveTo(12, 9); x.quadraticCurveTo(12 + Math.cos(a) * 7, 9 + Math.sin(a) * 7 - 3, 12 + Math.cos(a) * 12, 9 + Math.sin(a) * 4 + 5); x.stroke(); } elips(x, 12, 10, 2, 2, '#6a4a28'); break;
      case 'kristal': for (const [dx, h, w] of [[-5, 14, 3], [0, 22, 4], [5, 12, 3]]) { cokgen(x, [12 + dx - w, 31, 12 + dx, 31 - h, 12 + dx + w, 31], T.isik || '#5ac8e8'); cokgen(x, [12 + dx - w, 31, 12 + dx, 31 - h, 12 + dx, 31], '#ffffff55'); } break;
      case 'fener': R(x, 11, 8, 2, 24, '#2a2438'); R(x, 9, 30, 6, 2, '#2a2438'); R(x, 8, 4, 8, 6, '#3a3456'); R(x, 9, 5, 6, 4, '#ffd870'); cokgen(x, [7, 4, 17, 4, 12, 0], '#2a2438'); break;
      case 'kamis': for (let i = 0; i < 6; i++) { const px = 4 + i * 3 + r() * 2, h = 16 + r() * 12; R(x, px, 32 - h, 1, h, '#4a5a30'); R(x, px - .5, 32 - h - 3, 2, 5, '#7a5a2a'); } break;
      case 'olu': x.strokeStyle = '#2a2a22'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(12, 32); x.lineTo(12, 8); x.moveTo(12, 16); x.lineTo(5, 9); x.moveTo(12, 13); x.lineTo(19, 6); x.moveTo(12, 22); x.lineTo(18, 18); x.stroke(); break;
      case 'mezar': R(x, 6, 14, 12, 18, '#4e4a6e'); elips(x, 12, 14, 6, 5, '#4e4a6e'); R(x, 6, 14, 3, 18, '#6e6a90'); R(x, 11, 15, 2, 8, '#2a2640'); R(x, 9, 17, 6, 2, '#2a2640'); elips(x, 12, 31, 9, 2, '#26223a'); break;
      case 'sutun': R(x, 7, 4, 10, 26, '#d8d0e8'); R(x, 7, 4, 3, 26, '#f4f0fa'); R(x, 15, 4, 2, 26, '#a8a0c0'); R(x, 5, 1, 14, 4, '#c8c0d8'); R(x, 5, 29, 14, 3, '#b8b0c8'); R(x, 6, 2, 12, 1, '#e8c060'); break;
      case 'cali': elips(x, 12, 27, 11, 6, koyu(pa, .55)); elips(x, 11, 25, 10, 6, koyu(pa, .8)); elips(x, 9, 23, 6, 3.5, acik(pa, .15)); for (let i = 0; i < 4; i++) R(x, 4 + Math.floor(r() * 15), 21 + Math.floor(r() * 6), 1, 1, ['#ffffff', '#ffd84a', '#ff6a8a', '#e04a3a'][i]); break;
    }
    return c;
  }
  const DEKOR_TUR = { ot: ['agac', 'cali', 'agac', 'kaya'], cicek: ['agac', 'cali', 'cali', 'agac'], kum: ['palmiye', 'kaya', 'palmiye', 'kaya'],
    tas: ['kaya', 'kristal', 'kaya', 'kaya'], kor: ['kaya', 'kaya', 'olu', 'kaya'], kar: ['cam', 'kaya', 'cam', 'cam'], kaldirim: ['fener', 'cali', 'fener', 'cali'],
    kamis: ['kamis', 'olu', 'kamis', 'cali'], hayalet: ['mezar', 'olu', 'mezar', 'mezar'], mermer: ['sutun', 'sutun', 'kaya', 'sutun'] };
  // ekran yerleşimi: (x, ayak y) — orta alan (savaşanlar) boş kalır
  const YER = [[6, 64], [28, 62], [62, 61], [104, 60], [184, 63], [176, 70], [10, 84], [188, 96], [4, 120], [186, 150]];

  // --- Sahneyi kur
  function sahne(ad2) {
    // v17: tam ekran — sahne karenin dışına (yanlara / alta / üste) taşacak kadar geniş çizilir
    const AX = OX + 12, AT = OYs + 12, AB = Math.max(0, LH - 192 - OYs) + 12, GW = 192 + 2 * AX, L = -AX, Bt = 192 + AB;
    const CW = GW * 2, CH = (192 + AT + AB) * 2;
    const T = ARKA_TEMA[ad2], c = tuval(CW, CH), x = c.getContext('2d'), r = tohum(ad2.length * 977 + 3);
    const ST = () => x.setTransform(2, 0, 0, 2, 2 * AX, 2 * AT);
    x.imageSmoothingEnabled = true;
    const [pa, pu, pk] = T.p;
    // 1) Gökyüzü/uzak manzara: eski çizimden (platformlar hariç) sıkıştırılarak ufka oturtulur
    const eskiElips = elips;
    elips = function (g, ex, ey, rx, ry, cl) {
      if ((ex === 144 && Math.abs(ey - 72) <= 3 && rx >= 30) || (ex === 52 && Math.abs(ey - 150) <= 3 && rx >= 40)) return;
      return eskiElips(g, ex, ey, rx, ry, cl);
    };
    let taban; try { if (ARKA_ON[ad2]) delete ARKA_ON[ad2]; taban = _eskiArkaPlan(ad2); } finally { elips = eskiElips; delete ARKA_ON[ad2]; }
    x.drawImage(taban, 0, 0, 192, 2, 0, 0, CW, 2 * AT + 2);
    x.drawImage(taban, 0, 0, 192, 92, 0, 2 * AT, CW, (HZ + 4) * 2);
    ST();
    if (T.gunes) {
      const hg = x.createRadialGradient(28, 12, 2, 28, 12, 60); hg.addColorStop(0, 'rgba(255,250,215,.85)'); hg.addColorStop(.2, 'rgba(255,240,190,.3)'); hg.addColorStop(1, 'rgba(255,240,190,0)');
      x.fillStyle = hg; x.fillRect(0, 0, 192, HZ); elips(x, 28, 12, 6, 6, '#fff8d8'); elips(x, 28, 12, 4, 4, '#ffffff');
    }
    // ufukta uzak tepe silueti (pus rengiyle)
    const pusR = T.karanlik ? '#6a6488' : '#c8dcea';
    x.fillStyle = koyu(pa, .85); x.globalAlpha = .55; x.beginPath(); x.moveTo(L, HZ + 2);
    for (let i = L; i <= 192 + AX; i += 3) x.lineTo(i, HZ - 2 - Math.abs(Math.sin(i / 17 + ad2.length)) * 4 - Math.abs(Math.sin(i / 7)) * 1.5);
    x.lineTo(192 + AX, HZ + 2); x.fill(); x.globalAlpha = 1;
    // 2) Perspektif zemin: her satır dokudan derinliğe göre örneklenir
    const tx = doku(T, ad2.length * 311 + 9), N = 128, genis = tuval(N * 10, N), gx = genis.getContext('2d');
    for (let i = 0; i < 10; i++) gx.drawImage(tx, i * N, 0);
    x.setTransform(1, 0, 0, 1, 0, 0);
    const C = 5400, K = 58;
    for (let Y = (HZ + AT) * 2; Y < CH; Y++) {
      const d = Y / 2 - AT - HZ + .5; // ufuktan uzaklık
      const v = ((C / d) % N + N) % N, sw = Math.min(N * 10 - 2, GW * K / d);
      x.drawImage(genis, N * 5 - sw / 2, Math.floor(v), sw, 1, 0, Y, CW, 1);
    }
    ST();
    // uzak pus + yakın gölge (derinlik hissi)
    const pus = x.createLinearGradient(0, HZ - 3, 0, HZ + 34); pus.addColorStop(0, pusR); pus.addColorStop(.25, T.karanlik ? 'rgba(106,100,136,.55)' : 'rgba(220,234,244,.55)'); pus.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = pus; x.fillRect(L, HZ - 3, GW, 37);
    const yg = x.createLinearGradient(0, 120, 0, Bt); yg.addColorStop(0, 'rgba(10,8,30,0)'); yg.addColorStop(1, 'rgba(10,8,30,.32)');
    x.fillStyle = yg; x.fillRect(L, 120, GW, Bt - 120);
    // 3) Dekorlar (uzaktan yakına), gölgeli
    const tl = DEKOR_TUR[T.tur] || DEKOR_TUR.ot;
    const yer = YER.slice();
    if (AX > 30) yer.push([-AX * .45, 66], [192 + AX * .5, 68], [-AX * .75, 96], [192 + AX * .7, 104], [-AX * .35, 140], [192 + AX * .4, 176], [-AX * .8, 186]);
    if (AB > 40) yer.push([-4, 192 + AB * .45], [196, 192 + AB * .3], [176, 192 + AB * .85]);
    yer.sort((a, b2) => a[1] - b2[1]);
    for (let i = 0; i < yer.length; i++) {
      const [px, py] = yer[i], s = Math.min(2.4, .35 + (py - HZ) / 60), sp = dekor(tl[i % tl.length], i + 1, T);
      const w = 24 * s, h = 32 * s;
      x.globalAlpha = .3; elips(x, px + 2 * s, py, w * .42, w * .12, '#0a0820'); x.globalAlpha = 1;
      x.drawImage(sp, Math.round(px - w / 2), Math.round(py - h + 1), w, h);
    }
    // 4) Kalın 3D platform diskleri
    const disk = (px, py, rx, ry, kal) => {
      x.globalAlpha = .32; elips(x, px + 4, py + kal + 3, rx + 4, ry + 2.5, '#0a0820'); x.globalAlpha = 1;
      // yan yüz
      const yan = x.createLinearGradient(px - rx, 0, px + rx, 0); yan.addColorStop(0, koyu(pk, .62)); yan.addColorStop(.35, pk); yan.addColorStop(1, koyu(pk, .5));
      x.fillStyle = yan; x.beginPath(); x.ellipse(px, py + kal, rx, ry, 0, 0, Math.PI); x.lineTo(px - rx, py); x.ellipse(px, py, rx, ry, 0, Math.PI, 0, true); x.closePath(); x.fill();
      // yan yüzde taş katmanları
      x.strokeStyle = koyu(pk, .55); x.lineWidth = .6; x.beginPath(); x.ellipse(px, py + kal * .55, rx, ry, 0, .1, Math.PI - .1); x.stroke();
      for (let a = .25; a < Math.PI; a += .45) { const ex = px + Math.cos(a) * rx; R(x, Math.round(ex), Math.round(py + Math.sin(a) * ry + 1), .6, kal * .5, koyu(pk, .5)); }
      // üst yüz
      elips(x, px, py, rx + .6, ry + .6, koyu(pa, .75));
      const ug = x.createRadialGradient(px - rx * .3, py - ry * .5, 1, px, py, rx); ug.addColorStop(0, pu); ug.addColorStop(.65, pa); ug.addColorStop(1, koyu(pa, .82));
      x.fillStyle = ug; x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2); x.fill();
      // halka deseni (arena işareti)
      x.globalAlpha = .35; x.strokeStyle = acik(pu, .4); x.lineWidth = .8; x.beginPath(); x.ellipse(px, py, rx * .62, ry * .62, 0, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1;
      x.globalAlpha = .6; x.strokeStyle = '#ffffff'; x.lineWidth = .8; x.beginPath(); x.ellipse(px, py - .3, rx - 1.5, ry - 1, 0, Math.PI * 1.1, Math.PI * 1.75); x.stroke(); x.globalAlpha = 1;
      const otlu = T.tur === 'ot' || T.tur === 'cicek' || T.tur === 'kamis';
      for (let a = .05; a < Math.PI - .05; a += .12) {
        const ex = px + Math.cos(a) * rx, ey = py + Math.sin(a) * ry;
        if (otlu) { const h = 1.5 + ((a * 100) | 0) % 3 * .8; R(x, ex, ey - h + 1, .8, h, acik(pa, .2)); R(x, ex + .8, ey - h + 1.6, .8, h - .6, koyu(pa, .72)); }
        else if (T.tur === 'kar') { if (((a * 50) | 0) % 2 === 0) R(x, ex, ey, .8, 1.5 + (a * 7 % 2), '#ffffff'); }
      }
    };
    disk(144, 72, 38, 9, 4); disk(52, 150, 48, 11, 7);
    // 5) Işık, karanlık ve vinyet
    if (T.karanlik) { x.fillStyle = `rgba(10,6,30,${T.karanlik})`; x.fillRect(L, -AT, GW, 192 + AT + AB); }
    if (T.isik) { x.globalCompositeOperation = 'lighter'; for (const [lx, ly, lr] of [[144, 62, 46], [52, 140, 60]]) { const lg = x.createRadialGradient(lx, ly, 2, lx, ly, lr); lg.addColorStop(0, T.isik + '30'); lg.addColorStop(1, T.isik + '00'); x.fillStyle = lg; x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); } x.globalCompositeOperation = 'source-over'; }
    const ek = Math.max(GW, 192 + AT + AB) / 192, my = (Bt - AT) / 2;
    const vg = x.createRadialGradient(96, my, 74 * ek, 96, my, 150 * ek); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,28,.4)');
    x.fillStyle = vg; x.fillRect(L, -AT, GW, 192 + AT + AB);
    c.ofs = [AX, AT]; c.pay = [AX - 12, AT - 12, AB - 12];
    return c;
  }

  const _oncekiArka = arkaPlan;
  arkaPlan = function (ad2) {
    if (!aktif() || ad2 === 'deniz' || !ARKA_TEMA[ad2]) return _oncekiArka(ad2);
    const key = ad2 + '|' + OX + '|' + OYs + '|' + LH;
    if (ARKA25[key]) return ARKA25[key];
    try { return ARKA25[key] = sahne(ad2); } catch (e) { console.warn('2.5D arena', e); return _oncekiArka(ad2); }
  };

  // --- Sinematik kamera: tüm savaş çizimi b tamponunda dönüşümle yapılır
  let camS = null, camT = 0;
  const _oncekiSavasCiz = savasCiz;
  savasCiz = function (now) {
    if (!aktif() || !S) return _oncekiSavasCiz(now);
    if (S !== camS) { camS = S; camT = now; }
    const k = Math.min(1, (now - camT) / 1100), e = 1 - Math.pow(1 - k, 3);
    let z = SAVAS_ZOOM + (1 - e) * .32; // v18: savaşta görüş alanı biraz daha dar
    // giriş: rakibe odaklanıp sahneye açılır
    const cy0 = LH / 2 - OY; // ekran merkezi (kare koordinatında)
    let fx = 144 + (96 - 144) * e, fy = 74 + (cy0 - 74) * e;
    const t = now / 1000;
    fx += Math.sin(t * .45) * 1.6; fy += Math.sin(t * .31) * 1;
    const an = S.anim;
    if (an && an.tur === 'vur') { const q = Math.min(1, (now - an.t0) / an.sure), p = Math.sin(q * Math.PI); z += .035 * p; const hx = an.kim === 'o' ? 144 : 52, hy = an.kim === 'o' ? 70 : 140; fx += (hx - fx) * .25 * p; fy += (hy - fy) * .25 * p; }
    // vuruş anında kısa kamera itkisi (2.5D darbe hissi)
    if (typeof DARBE !== 'undefined' && DARBE.itme) { const q = (now - DARBE.itme.t0) / DARBE.itme.sure; if (q >= 0 && q < 1) { const p = Math.pow(1 - q, 2); z += .045 * p; const hk = DARBE.itme.kim === 'd' ? [144, 60] : [52, 135]; fx += (hk[0] - fx) * .2 * p; fy += (hk[1] - fy) * .2 * p; } }
    if (window.SARS25) { const [sx, sy] = SARS25(now); if (sx || sy) { z += (Math.abs(sx) + Math.abs(sy)) / 96; fx -= sx; fy -= sy; } }
    const AX = OX + 10, AT = OY + 10, AB = LH - 192 - OY + 10, hx = (96 + OX) / z, hy = (LH / 2) / z;
    fx = Math.max(-AX + hx, Math.min(192 + AX - hx, fx)); fy = Math.max(-AT + hy, Math.min(192 + AB - hy, fy));
    b.setTransform(2 * z, 0, 0, 2 * z, 2 * (96 - fx * z), 2 * (cy0 - fy * z));
    try { _oncekiSavasCiz(now); } finally { b.setTransform(2, 0, 0, 2, 0, 0); }
  };
})();
