// Uğraş senaryolarının ortak açılışı: hazır kaydı değiştirip oyunu sürdürür
module.exports = async (p, o = {}) => {
  const K = JSON.parse(JSON.stringify(require('../son.json')));
  Object.assign(K, { zone: 'ova', pos: { x: -33, z: 9, ry: 2 }, on: { ip: 9, dn: 1, du: 1 } }, o.k || {});
  K.fl = o.temiz ? { ...o.fl } : { ...K.fl, ...(o.fl || {}) };
  for (const k of o.sil || []) delete K.fl[k];
  for (const c of K.team) {
    c.hp = 9999;
    c.st = null;
  }
  if (o.dz) o.dz(K);
  await p.evaluate(k => localStorage.setItem('yaren.kayit', JSON.stringify(k)), K);
  await p.reload();
  await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
  await p.press('.tbtn .btn.gold');
  await p.until('window.F.W && !window.F.busy && window.F.hud', 40, { talk: 1 });
  await p.evaluate(() => {
    for (const c of window.S.team) c.hp = Math.min(c.hp, window.__dev.stats(c).can);
    if (window.__sade !== 0) document.head.insertAdjacentHTML('beforeend', '<style>.toasts,.zone,.grade{display:none!important}</style>'); // fotoğrafta sahne görünsün
    window.__say = (a, b) => console.log('DENETIM ' + (b ? 'geçti ' : 'KALDI ') + a);
  });
  let kaldi = 0;
  const ok = (ad, v, ek = '') => {
    if (!v) kaldi++;
    console.log((v ? 'geçti  ' : 'KALDI  ') + ad, ek);
  };
  /** çubuğu dünya yönüne iter */
  const yuru = (x, z) =>
    p.evaluate(
      ([x, z]) => {
        const F = window.F,
          I = window.__dev.IN,
          f = () => {
            const d = Math.hypot(x - F.p.x, z - F.p.z);
            if (d < 1.1) {
              I.x = I.y = 0;
              return true;
            }
            const a = Math.atan2(x - F.p.x, z - F.p.z) - F.cam.yaw;
            I.x = Math.sin(a);
            I.y = Math.cos(a);
          };
        window.__yuru = f;
      },
      [x, z],
    );
  /** noktaya yürür (ya da sürer); süre biterse yanlış döner */
  const git = async (x, z, sn = 25, o2 = {}) => {
    await yuru(x, z);
    const v = await p.until('window.__yuru()', sn, o2);
    await p.evaluate(() => {
      window.__dev.IN.x = window.__dev.IN.y = 0;
    });
    return v;
  };
  /** çevredeki eylemi çalıştırır ve bitmesini bekler */
  const eylem = async (sn = 40) => {
    await p.adv(0.4);
    const t = await p.evaluate(() => window.F.near?.t || null);
    await p.evaluate(() => window.F.action());
    await p.adv(0.3, { talk: 1 });
    await p.until('!window.F.busy', sn, { talk: 1 });
    return t;
  };
  const isin = (x, z, ry) =>
    p.evaluate(
      ([x, z, ry]) => {
        const F = window.F;
        F.p.set(x, F.W.height(x, z), z);
        if (ry != null) F.ry = ry;
        F.hero.position.copy(F.p);
        F.setPosFollow && F.follow && F.setPosFollow();
        F.snap();
        F.grace = 3;
      },
      [x, z, ry],
    );
  /** açılan savaşı kazanır, alana dönene dek oynatır */
  const kazan = async () => {
    let v = false; // modeller gerçek zamanda yüklenir: arada bekle
    for (let i = 0; i < 40 && !v; i++) {
      v = await p.until('window.__bt && window.__bt.B && window.F.busy', 2, { talk: 1 });
      await p.waitForTimeout(120);
    }
    if (!v) return false;
    for (let i = 0; i < 90; i++) {
      await p.evaluate(() => {
        const b = window.__bt;
        if (b?.pickA) {
          b.B.foe.hp = Math.min(b.B.foe.hp, 1);
          b.pickA({ t: 'move', id: b.B.me.mv[0] });
        }
        // "Sırada kim var?": ayakta kalan ilk ottomon
        const g =
          [...document.querySelectorAll('.shade .modal .row .btn')].pop() ||
          (b?.B?.me?.hp <= 0 && [...document.querySelectorAll('.shade .modal > .col > *')].find(e => e.style.opacity !== '0.5'));
        if (g) for (const t of ['pointerdown', 'pointerup']) g.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      });
      await p.adv(0.8, { talk: 1 });
      if (await p.evaluate(() => !window.F.busy && window.F.W.scene === window.G.scene)) return true;
    }
    return false;
  };
  return { ok, kazan, yuru, git, eylem, isin, son: () => console.log(kaldi ? `KALAN: ${kaldi}` : 'HEPSİ GEÇTİ', 'hata:', p.errs.length) };
};
