// v15: 2.5D savaş efektleri — yazısız hamleler, derinliğe göre ölçeklenen parçacıklar,
// ışıma (bloom), uçan mermilere zemin gölgesi, zeminde şok dalgaları, tip rengi aura ve ışık sütunu.
(function () {
  const AYAK = { d: { x: 144, y: 72 }, o: { x: 52, y: 150 } };
  // derinlik ölçeği: rakip tarafı biraz küçük, oyuncu tarafı büyük
  const derin = y => Math.max(.72, Math.min(1.4, .86 + (y - 42) / 76 * .36));

  // ---- Ekran sarsıntısı kamera içinde yapılır (kenarlarda siyah boşluk kalmaz)
  const _sars = sarsOfset;
  window.SARS25 = _sars;
  sarsOfset = function (now) { return (typeof ayar === 'undefined' || ayar.d25 !== false) ? [0, 0] : _sars(now); };

  // ---- Savaş ekranında yazı yok: hamle afişi ve uçan yazılar kaldırıldı
  afisCiz = function () {};
  darbeYazi = function () {};

  // ---- Işıma sprite'ları (renk başına önbellek)
  const ISIK = {};
  function isikSprite(renk) {
    if (ISIK[renk]) return ISIK[renk];
    const c = tuval(32, 32), x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    let r = 255, g2 = 255, b2 = 255; try { [r, g2, b2] = rgb(renk); } catch (e) { }
    gr.addColorStop(0, `rgba(${r},${g2},${b2},1)`); gr.addColorStop(.35, `rgba(${r},${g2},${b2},.45)`); gr.addColorStop(1, `rgba(${r},${g2},${b2},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    return ISIK[renk] = c;
  }
  const hex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c : '#ffffff';

  // ---- Yeni şekiller: 'zemin' (yere yatık şok halkası), 'sutun' (ışık sütunu), 'toz' (zemin tozu)
  function ozelCiz(g, p, now) {
    const k = p.yas / p.omur, a = Math.max(0, 1 - k);
    if (p.sekil === 'zemin') {
      g.globalAlpha = a * (p.guc || 1); g.strokeStyle = p.renk; g.lineWidth = (p.kalin || 2) * (1 - k * .6);
      g.beginPath(); g.ellipse(p.x, p.y, p.boy, p.boy * .26, 0, 0, Math.PI * 2); g.stroke();
      g.globalAlpha = a * .25 * (p.guc || 1); g.fillStyle = p.renk; g.fill();
    } else if (p.sekil === 'sutun') {
      const h = p.yuk || 70, w = p.boy * (1 - k * .5), gr = g.createLinearGradient(0, p.y - h, 0, p.y);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); const rk = hex(p.renk); gr.addColorStop(.6, rk + '88'); gr.addColorStop(1, rk);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .8; g.fillStyle = gr; g.fillRect(p.x - w / 2, p.y - h, w, h);
      g.globalAlpha = a * .45; g.fillStyle = '#ffffff'; g.fillRect(p.x - w / 8, p.y - h * .75, w / 4, h * .75);
      g.globalCompositeOperation = 'source-over';
    } else if (p.sekil === 'toz') {
      g.globalAlpha = a * .7; elips(g, p.x, p.y, p.boy, p.boy * .6, p.renk);
    }
    g.globalAlpha = 1;
  }

  const _fxCiz = fxCiz;
  fxCiz = function (g, now) {
    if (typeof S === 'undefined' || !S || durum !== 'savas') return _fxCiz(g, now);
    // 1) mermi gölgeleri ve zemin şekilleri (yaratıkların arkasında kalmasın diye hepsi burada)
    for (const p of FX.p) {
      if (p.golge && p.yas < p.omur) {
        const t = Math.max(0, Math.min(1, (p.y - 42) / 76)), yer = p.y + 30 + t * 2, s = derin(p.y);
        g.globalAlpha = .28 * (1 - p.yas / p.omur * .5); elips(g, p.x, yer, Math.max(1.5, p.boy * 1.1 * s), Math.max(.8, p.boy * .3 * s), '#0a0820'); g.globalAlpha = 1;
      }
      if (p.sekil === 'zemin' || p.sekil === 'sutun' || p.sekil === 'toz') ozelCiz(g, p, now);
    }
    // 2) derinliğe göre ölçekle, asıl çizimi yap, ölçeği geri al
    const eskiB = [];
    for (const p of FX.p) { eskiB.push(p.boy); p.boy = p.boy * derin(p.y); }
    const eskiK = FX.isin.map(i => i.kalin); for (const i of FX.isin) i.kalin *= 1.35;
    try { _fxCiz(g, now); } finally {
      FX.p.forEach((p, i) => { if (i < eskiB.length) p.boy = eskiB[i]; });
      FX.isin.forEach((i, j) => { if (j < eskiK.length) i.kalin = eskiK[j]; });
    }
    // 3) ışıma: parçacıklar ve ışınlar parlak bir hale ile belirginleşir
    g.globalCompositeOperation = 'lighter';
    let n = 0;
    for (const p of FX.p) {
      if (n++ > 160) break;
      if (p.sekil === 'zemin' || p.sekil === 'sutun' || p.sekil === 'toz' || p.sekil === 'kaya') continue;
      const k = p.yas / p.omur, s = derin(p.y), r = Math.min(16, Math.max(3, p.boy * 2 * s));
      const renk = p.sekil === 'alev' ? (p.renkSet || ALEV)[Math.min(3, Math.floor(k * 4))] : hex(p.renk);
      const [cr, cg, cb] = rgb(renk), acikR = cr + cg + cb > 640; // beyaza yakın renkler ekranı patlatmasın
      if (p.sekil === 'halka' || p.sekil === 'darbe') continue;
      g.globalAlpha = (acikR ? .1 : .32) * (p.solma === 0 ? 1 : 1 - k);
      g.drawImage(isikSprite(renk), p.x - r, p.y - r, r * 2, r * 2);
    }
    for (const b of FX.isin) {
      const k = (now - b.t0) / b.sure; if (k > 1) continue;
      const u = Math.min(1, k * 3), ex = b.k.x + (b.h.x - b.k.x) * u, ey = b.k.y + (b.h.y - b.k.y) * u;
      g.globalAlpha = .5 * (1 - k); g.drawImage(isikSprite(hex(b.renk)), ex - 18, ey - 18, 36, 36);
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  };

  // ---- Mermiler: zemin gölgesi + hafif kavisli uçuş (yükseklik hissi)
  const _yolla = yolla;
  yolla = function (k, h, sure, o = {}) { return _yolla(k, h, sure, Object.assign({ golge: 1 }, o)); };

  // ---- Hamle başlarken: yazı yerine saldıranın platformunda tip renginde aura + ışık sütunu
  const _afis = hamleAfisi;
  hamleAfisi = function (kim, hId) {
    _afis(kim, hId);
    const H = HAMLE[hId]; if (!H) return;
    const c = (TIP[H.tip] || TIP.normal).renk, A = AYAK[kim], s = kim === 'o' ? 1.25 : .9;
    parcacik({ x: A.x, y: A.y, sekil: 'zemin', boy: 10 * s, buyu: 60 * s, omur: .55, renk: c, kalin: 2.5 });
    parcacik({ x: A.x, y: A.y, sekil: 'zemin', boy: 4 * s, buyu: 38 * s, omur: .5, renk: '#ffffff', kalin: 1.5, guc: .8 });
    parcacik({ x: A.x, y: A.y, sekil: 'sutun', boy: 34 * s, buyu: 0, omur: .5, renk: c, yuk: 80 * s });
    for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, r = 22 * s; parcacik({ x: A.x + Math.cos(a) * r, y: A.y + Math.sin(a) * r * .26, vy: -rnd(50, 110) * s, sekil: 'yildiz', boy: rnd(1.5, 2.6), omur: rnd(.4, .7), renk: i % 3 ? c : '#ffffff' }); }
  };

  // ---- Vuruş: zeminde şok dalgası, toz, kritik/çok etkili için yazısız görsel işaretler
  const _vd = vurusDarbesi;
  vurusDarbesi = function (hk, h, oran, etki, kritik, renk = '#ffffff') {
    _vd(hk, h, oran, etki, kritik, renk);
    const A = AYAK[hk], s = hk === 'o' ? 1.25 : .9, guc = Math.min(1, oran * 2.2);
    parcacik({ x: A.x, y: A.y, sekil: 'zemin', boy: 8 * s, buyu: (120 + guc * 120) * s, omur: .45, renk, kalin: 3 });
    parcacik({ x: A.x, y: A.y, sekil: 'zemin', boy: 4 * s, buyu: (70 + guc * 80) * s, omur: .38, renk: '#ffffff', kalin: 2 });
    const tozR = (ARKA_TEMA[S && S.arka] || { p: ['#c8b898', '#e8dcc0', '#8a7a5a'] }).p[1];
    for (let i = 0; i < 10 + guc * 10; i++) { const yon = Math.random() < .5 ? -1 : 1; parcacik({ x: A.x + yon * rnd(8, 22) * s, y: A.y + rnd(-2, 3), vx: yon * rnd(30, 80) * s, vy: -rnd(8, 30), ay: 40, sekil: 'toz', boy: rnd(2, 4) * s, buyu: 6, omur: rnd(.4, .7), renk: tozR }); }
    if (etki > 1) { // çok etkili: tip renginde çift şok halkası ve yukarı fışkıran ışık
      parcacik({ x: A.x, y: A.y, sekil: 'sutun', boy: 46 * s, omur: .45, renk, yuk: 110 * s });
      sonra(90, () => parcacik({ x: A.x, y: A.y, sekil: 'zemin', boy: 6, buyu: 200 * s, omur: .5, renk: '#ff7a3a', kalin: 3 }));
      patla(h, 16, ['#ffffff', renk, '#ffb050'], 170, { sekil: 'yildiz', boy: 3 });
    }
    if (kritik) { // kritik: altın yıldız patlaması ve kısa altın flaş
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; parcacik({ x: h.x, y: h.y, vx: Math.cos(a) * 150, vy: Math.sin(a) * 150, sekil: 'yildiz', boy: 4.5, omur: .45, renk: '#ffd23a' }); }
      parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 6, buyu: 260, omur: .4, renk: '#ffd23a' });
      flas('#ffe680', 160, .45);
    }
    if (etki < 1) { // az etkili: sönük gri tozlanma
      patla(h, 8, ['#c8c8d8', '#8a8a9a'], 50, { boy: 2 });
    }
  };
})();
