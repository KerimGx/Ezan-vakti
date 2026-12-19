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
    for (const p of FX.p) { // mermi kuyruğu: incelen parlak iz
      if (!p.mermi || !p.iz || p.iz.length < 4) continue;
      const tip = temaBul(p), rk = tip === 'ates' ? '#ff9a3a' : hex(p.renk), n2 = p.iz.length / 2, s2 = derin(p.y);
      g.lineCap = 'round';
      for (let i = 1; i < n2; i++) { const t = i / n2; g.globalAlpha = .55 * t; g.strokeStyle = rk; g.lineWidth = Math.max(1, p.boy * 1.3 * t * s2); g.beginPath(); g.moveTo(p.iz[i * 2 - 2], p.iz[i * 2 - 1]); g.lineTo(p.iz[i * 2], p.iz[i * 2 + 1]); g.stroke(); }
      g.globalAlpha = .9; g.drawImage(isikSprite(rk), p.x - p.boy * 3 * s2, p.y - p.boy * 3 * s2, p.boy * 6 * s2, p.boy * 6 * s2);
    }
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


  // =================== v17: belirgin mermiler (hedefe giden ateş, su, yaprak...) ===================
  const TEMA = {
    ates: { sekil: 'alev', boy: 9, renk: '#ff8c1a' }, su: { sekil: 'daire', boy: 7, renk: '#4aa8f0', kenarR: '#d8f4ff', parlak: 1 },
    bitki: { sekil: 'yaprak', boy: 7, renk: '#5fc84a', vr: 14 }, ruzgar: { sekil: 'halka', boy: 7, renk: '#c8f4ff' },
    tas: { sekil: 'kaya', boy: 7, renk: '#a8865a', vr: 9 }, elektrik: { sekil: 'daire', boy: 6, renk: '#fff060', kenarR: '#e8a000', parlak: 1 },
    buz: { sekil: 'sarkit', boy: 8, renk: '#c8f0ff' }, ruh: { sekil: 'daire', boy: 6, renk: '#ff7ac0', parlak: 1, kenarR: '#ffd0e8' },
    ejder: { sekil: 'daire', boy: 7, renk: '#7a6aff', parlak: 1, kenarR: '#d8d0ff' }, hayalet: { sekil: 'daire', boy: 7, renk: '#9a7ae0', kenarR: '#3a2a6a' },
    karanlik: { sekil: 'daire', boy: 7, renk: '#3a2a4a', kenarR: '#a080c0' }, zehir: { sekil: 'kabarcik', boy: 7, renk: '#c060e0' },
    metal: { sekil: 'daire', boy: 6, renk: '#d8e0ee', kenarR: '#6a7a90', parlak: 1 }, peri: { sekil: 'yildiz', boy: 6, renk: '#ffb0e0' },
    normal: { sekil: 'daire', boy: 6, renk: '#ffffff', parlak: 1, kenarR: '#c8c8b0' }
  };
  const temaBul = p => p.tip || (p.sekil === 'alev' ? 'ates' : p.sekil === 'kabarcik' ? 'su' : p.sekil === 'yaprak' ? 'bitki' : p.sekil === 'kaya' ? 'tas' : p.sekil === 'sarkit' || p.sekil === 'kar' ? 'buz' : null);
  // tipin mermisini k'den h'ye fırlatır (hafif kavisle), süre ms
  function mermiAt(tip, k, h, sure = 380) {
    const T = TEMA[tip] || TEMA.normal, t = sure / 1000;
    const p = Object.assign({ x: k.x, y: k.y + 4, vx: (h.x - k.x) / t, vy: (h.y - k.y) / t - 60, ay: 120 / t, omur: t, solma: 0, mermi: 1, tip, golge: 1,
      aci: Math.atan2(h.y - k.y, h.x - k.x) }, T);
    parcacik(p);
    for (let i = 0; i < 8; i++) parcacik({ x: k.x, y: k.y + 4, vx: rnd(-60, 60), vy: rnd(-60, 20), omur: .3, boy: 2.5, renk: T.renk, sekil: 'yildiz' });
    if (typeof bip === 'function') bip(tip === 'ates' ? 180 : tip === 'su' ? 300 : 420, .18, tip === 'elektrik' ? 'square' : 'sawtooth', .035);
  }
  window.mermiAt = mermiAt;
  // mermilerin arkasından tipine uygun iz
  function izBirak(p) {
    const tip = temaBul(p), sp = Math.hypot(p.vx, p.vy) || 1, nx = -p.vx / sp, ny = -p.vy / sp, b0 = Math.max(2, p.boy);
    const r = (a) => rnd(-a, a);
    switch (tip) {
      case 'ates':
        alevP(p.x + r(2), p.y + r(2), nx * 40 + r(20), ny * 40 - 30 + r(10), rnd(.25, .45), b0 * rnd(.45, .75));
        if (Math.random() < .5) parcacik({ x: p.x, y: p.y, vx: nx * 20 + r(10), vy: -25, sekil: 'toz', boy: b0 * .5, buyu: 6, omur: .6, renk: '#5a4a48' });
        break;
      case 'su': parcacik({ x: p.x + r(3), y: p.y + r(3), vx: nx * 30 + r(25), vy: ny * 30 + r(20), ay: 260, sekil: 'daire', boy: rnd(1, 2.2), omur: .45, renk: Math.random() < .5 ? '#d8f4ff' : '#5ab0f0' }); break;
      case 'bitki': parcacik({ x: p.x, y: p.y, vx: nx * 30 + r(30), vy: ny * 30 + r(30), vr: r(12), rot: r(3), sekil: 'yaprak', boy: rnd(2, 3.2), omur: .5, renk: Math.random() < .5 ? '#7ad85a' : '#3a9a3a' }); break;
      case 'tas': parcacik({ x: p.x, y: p.y, vx: nx * 30 + r(20), vy: ny * 20 + r(15), ay: 200, sekil: 'kaya', vr: r(8), boy: rnd(1.2, 2.4), omur: .45, renk: '#8a6a48', solma: 1 }); break;
      case 'buz': parcacik({ x: p.x + r(3), y: p.y + r(3), vx: nx * 20 + r(20), vy: ny * 20 + r(20), vr: r(5), sekil: 'kar', boy: rnd(1.5, 2.8), omur: .55, renk: '#e8f8ff' }); break;
      case 'elektrik': parcacik({ x: p.x + r(4), y: p.y + r(4), vx: r(70), vy: r(70), sekil: 'yildiz', boy: rnd(1.5, 3), omur: .2, renk: Math.random() < .5 ? '#fff470' : '#ffffff' });
        if (Math.random() < .25) simsek(p.x, p.y, p.x + nx * 18 + r(6), p.y + ny * 18 + r(6), '#fff470', 120); break;
      default: parcacik({ x: p.x + r(2), y: p.y + r(2), vx: nx * 25 + r(15), vy: ny * 25 + r(15), sekil: Math.random() < .6 ? 'daire' : 'yildiz', boy: b0 * rnd(.3, .55), omur: .4, renk: hex(p.renk) });
    }
  }
  const _fxG = fxGuncelle;
  fxGuncelle = function (dt) {
    _fxG(dt);
    if (typeof S === 'undefined' || !S || durum !== 'savas') return;
    const n = FX.p.length;
    for (let i = 0; i < n; i++) {
      const p = FX.p[i]; if (!p || !p.mermi) continue;
      (p.iz = p.iz || []).push(p.x, p.y); if (p.iz.length > 16) p.iz.splice(0, 2);
      const say = p.boy >= 4 ? 2 : (Math.random() < .5 ? 1 : 0);
      for (let j = 0; j < say && FX.p.length < 420; j++) izBirak(p);
    }
  };
  // mermi işaretleme: hızlı, sönmeyen (solma 0) kısa ömürlü parçacıklar mermidir; bir kat iri çizilir
  const _parc = parcacik;
  parcacik = function (o) {
    if (o && o.solma === 0 && !o.mermi && (o.vx || o.vy) && Math.hypot(o.vx || 0, o.vy || 0) > 150 && (o.omur || .6) < 1.2) { o.mermi = 1; o.golge = 1; o.boy = (o.boy || 2) * 1.5; }
    return _parc(o);
  };
  // hedefe yol almayan büyülü hamleler önce tip mermisini fırlatır; temas hamlelerinde hız çizgileri
  const TEMAS = new Set(['vurus', 'vurus2', 'pence', 'isirik', 'ezme', 'kuyruk', 'alevdisi', 'ejderpence', 'karapence', 'gecebicagi', 'metalpence', 'celikkanat', 'demirkuyruk', 'simsekdisi', 'buzdisi', 'dokunus', 'sinsi', 'kanat']);
  const _eo = efektOynat;
  efektOynat = async function (fx, kim) {
    const A = typeof S !== 'undefined' && S && S.afis, f = EFEKT[fx];
    if (A && f && A.H.guc && performance.now() - A.t0 < 4000 && !String(fx).startsWith('d_')) {
      const k = KONUM[kim], h = KONUM[kim === 'o' ? 'd' : 'o'], src = String(f), c = (TIP[A.tip] || TIP.normal).renk;
      if (TEMAS.has(fx)) {
        for (let i = 0; i < 10; i++) { const t = i / 10; parcacik({ x: k.x + (h.x - k.x) * t + rnd(-8, 8), y: k.y + (h.y - k.y) * t + rnd(-8, 8), vx: (h.x - k.x) * 2.5, vy: (h.y - k.y) * 2.5, sekil: 'cizgi', uzun: 14, aci: Math.atan2(h.y - k.y, h.x - k.x), boy: 1.6, omur: .22, renk: i % 2 ? '#ffffff' : c }); }
      } else if (!/yolla\(|h\.x - k\.x|isin\(|simsek\(/.test(src)) {
        mermiAt(A.tip, k, h, 380); await bekle(360);
      }
    }
    return _eo(fx, kim);
  };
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
