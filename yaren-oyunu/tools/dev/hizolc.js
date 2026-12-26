// Hız ölçer (tarayıcıya eklenir): savaş dışında oyun saati gerçek saatle aynı akmalı, kimse koşudan hızlı gitmemeli.
// window.HIZ = { saat: en büyük saat çarpanı, kisi: { ad: { v: en yüksek hız, ... } } }; STEP'i sarar, HIZ.bas() sıfırlar
(() => {
  const H = (window.HIZ = { saat: 1, saatN: 0, kisi: {}, ham: 0, bas() {
    H.saat = 1; H.saatN = 0; H.kisi = {}; H.ham = 0;
  } });
  const kur = () => {
    const st = window.STEP;
    if (!st || st.olc) return;
    const f = (r, d) => {
      const L = [];
      const F = window.F, G = window.G;
      const alan = () => F.W && G.scene === F.W.scene && !G.paused;
      const a0 = alan();
      if (a0) {
        L.push(['ben', F.hero, F.hero.position.x, F.hero.position.z]);
        if (F.follow) L.push(['yoldaş', F.follow.a, F.follow.a.position.x, F.follow.a.position.z]);
        for (const n of F.npcs) L.push([n.who?.n || n.d?.who || n.d?.tr || n.n || '?', n.a, n.a.position.x, n.a.position.z]);
      }
      // GECB: konuşma açıkken rastgele gerçek "Geç" düğmesine basılır
      if (window.GECB && Math.random() < window.GECB) {
        const e = document.querySelector('.gecd');
        if (e) { H.gec = (H.gec || 0) + 1; e.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5, pointerId: 3 })); }
      }
      st(r, d);
      if (!a0 || !alan()) return;
      H.ham += r;
      const k = G.dt / r;
      if (k > 1.01) { H.saatN++; H.saat = Math.max(H.saat, k); }
      for (const [ad, a, x, z] of L) {
        const m = Math.hypot(a.position.x - x, a.position.z - z) / r;
        const q = (a.__hz = a.__hz || []);
        q.push(m);
        if (q.length > 6) q.shift();
        // altı kare üst üste süren hız; tek karelik yerleştirme sayılmaz
        if (q.length === 6) {
          const v = Math.min(...q);
          const o = (H.kisi[ad] = H.kisi[ad] || { v: 0 });
          if (window.HIZIZ && v > window.HIZIZ && ad === 'yoldaş') (H.iz = H.iz || []).length < 24 && H.iz.push([G.t.toFixed(2), F.zone, F.busy, F.p.x.toFixed(1), F.p.z.toFixed(1), F.follow.p.x.toFixed(1), F.follow.p.z.toFixed(1), a.position.x.toFixed(1), a.position.z.toFixed(1), F.follow.sp0?.toFixed(1), F.trail.length, !!F.folYer, !!F.camFix, v.toFixed(1)].join(' '));
          if (v > o.v) Object.assign(o, { hal: `${F.busy ? 'sahne' : 'gezi'} act=${a.anim?.act || ''} poz=${a.anim?.pose || ''} spd=${F.spd?.toFixed(1)} binek=${!!F.binek} folYer=${!!F.folYer}`, v: +v.toFixed(2), z: F.zone, gorev: F.ob?.t, soz: document.querySelector('.dlg span')?.textContent?.slice(0, 40) });
        }
      }
    };
    f.olc = 1;
    window.STEP = f;
  };
  H.kur = kur;
  // sayfa yenilense de ölçer bağlı kalır (HIZOTO=1 ile eklenince)
  if (window.HIZOTO) {
    const esk = JSON.parse(sessionStorage.hiz || 'null');
    if (esk) Object.assign(H, esk, { bas: H.bas, kur });
    let st;
    Object.defineProperty(window, 'STEP', { configurable: true, get: () => st, set: v => { st = v; if (!v.olc) kur(); } });
    addEventListener('pagehide', () => (sessionStorage.hiz = JSON.stringify(H)));
  }
})();
