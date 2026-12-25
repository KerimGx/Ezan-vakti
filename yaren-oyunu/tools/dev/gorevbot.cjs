// Görev yürüyücüsü: gerçek oyunda ışınlanmadan, ekrandaki okun ve yolun gösterdiği yere yürüyerek görev yapar.
//   INIT=tools/dev/bot.js [KAYIT=kayıt.json] [KIP=ana|yan|kes] [BIT=bayrak] [GOREV=id,id] [YAZ=son.json] node tools/dev/ow.cjs önek tools/dev/gorevbot.cjs
// KIP=ana: ana hikâyeyi BIT bayrağına dek; yan: GOREV'deki görevleri; kes: her adımda kaydet-yükle ve savaşta yenilme
const fs = require('fs');
const sayfa = () => {
  window.__sinavGec = 1; // fener sınavları s_*.cjs ile ayrıca denenir
  const B = window.BOT,
    D = window.__dev,
    hyp = Math.hypot,
    G = (window.GB = { uy: [], adimlar: [], yol: 0, kac: 0, yenil: 0 });
  Object.assign(B, { IN: D.IN, MV: D.MOVES, max: c => D.stats(c).can, f: 20, bond: 0 });
  G.uyar = m => {
    G.uy.push(`${F.zone} (${F.p.x.toFixed(1)},${F.p.z.toFixed(1)}): ${m}`);
  };
  // savaş gerçek akışla oynanır, yalnız sonucu hızlandırılır
  let bt = null;
  Object.defineProperty(window, '__bt', {
    configurable: true,
    get: () => (bt?.rakN ? null : bt), // ikili savaşı aşağıda ufak() oynar
    set: b => {
      bt = b;
      const q = b?.B;
      if (b?.rakN) for (const y of b.Y0) for (const c of y?.team || []) c.hp = b.rakN.includes(b.Y0.indexOf(y)) ? Math.min(c.hp, 1) : 9999;
      if (!q?.S) return;
      const [ben, o] = q.S,
        kay = G.yenil ? ben : o,
        kaz = G.yenil ? o : ben;
      for (const c of kaz.team) c.hp = 9999;
      if (G.yenil || !B.bond || S.got[q.foe.sp]) for (const c of kay.team) c.hp = Math.min(c.hp, 1);
    },
  });
  // olta: vurunca çek, misinayı kopmadan sar; kart çıkınca yareni al
  // bilmece: yanlış çıkan seçeneği unutmaz, sonrakini dener
  G.cev = {};
  B.opt = t => {
    G.soru = t;
    if (/^\d+\. geceye geç/.test(t)) return S.tower >= 5 ? 1 : 0;
    if (G.cev[t]) return G.cev[t];
    // aynı soru yine geldiyse sıradaki seçeneği dene
    const n = document.querySelectorAll('.opts .btn').length;
    G.sr = G.sk === t ? G.sr + 1 : 0;
    G.sk = t;
    return ((G.sr / 3) | 0) % n;
  };
  // sahne içi küçük oyunlar ve gezintiler: gezintide de ekrandaki yol izlenir, uyarı yanınca durulur
  let mini = null,
    mt = 0,
    gz = null,
    gt = 0,
    en = 1e9,
    dur = 0,
    sap = 0,
    gh = null,
    gk = 0;
  const ufak = () => {
    const m = window.__mini,
      g = window.__gez;
    if (bt?.rakN && bt.pickA && ++mt % 10 === 0) bt.pickA(bt.B.temel(bt.y(bt.ben)));
    if (m) {
      if (m !== mini) [mini, mt] = [m, 0];
      mt++;
      if (m.ad === 'ezgi') m.sira() >= 0 && mt % 8 === 0 && m.vur(m.sira());
      else if (m.ad === 'uyanik') mt % 24 === 0 && m.bas();
      else if (mt === 14) m.coz();
      return;
    }
    if (!g || !F.serbest || document.querySelector('.opts .btn')) return;
    if (g !== gz) [gz, gt, en, dur, sap, gh] = [g, 0, 1e9, 0, 0, null];
    gt++;
    const h = g.K.hedef(),
      t = (h && [h.x, h.y]) || g.iz?.();
    B.IN.x = B.IN.y = 0;
    const yk = g.K.yakin();
    if (yk && gt > 6 && F.near && (!h || !yk.q || hyp(yk.q.x - h.x, yk.q.z - h.y) < 0.6)) return F.action();
    if (!t || document.querySelector('.kvb.uy,.kvb.es')) return;
    const d = hyp(t[0] - F.p.x, t[1] - F.p.z),
      n = d > 2 && F.yon && hyp(F.yon.x - t[0], F.yon.z - t[1]) < 1 && F.ilk ? F.ilk : t;
    // hedef değişince kalan yol baştan ölçülür (yakındaki bitince uzaktakine dönmek takılma değildir)
    if (!gh || hyp(gh[0] - t[0], gh[1] - t[1]) > 1) [gh, en, dur, sap, gk] = [[t[0], t[1]], 1e9, 0, 0, 0];
    if (F.kalanYol != null ? F.kalanYol < en - 0.8 : d < en - 0.8) [en, dur, sap] = [F.kalanYol ?? d, 0, 0];
    else if (++dur > B.f * 4) {
      [dur, en] = [0, 1e9];
      sap = sap > 0 ? -1.1 : 1.1;
      G.kac++;
      if (++gk % 8 === 0) {
        G.uyar(`GEZİNTİDE TAKILDI → ${g.o.t} (${t.map(v => v.toFixed(1))})`);
        F.p.set(t[0] + 1, F.W.height(t[0] + 1, t[1]), t[1]);
      }
    }
    const a = Math.atan2(n[0] - F.p.x, n[1] - F.p.z) + sap - F.cam.yaw;
    B.IN.x = Math.sin(a);
    B.IN.y = Math.cos(a);
  };
  const adimla = window.STEP;
  window.STEP = (...a) => {
    adimla(...a);
    ufak();
    const o = window.__olta;
    if (o?.hal === 'vur') o.dokun();
    else if (o?.hal === 'cek') o.tut(o.ge < 0.55 && !o.as ? 1 : 0);
    if (window.__kart) window.__kart(1);
    if (window.__sinav?.on && window.SB) SB.oyna(__sinav, (G.prof ||= { ...SB.PROF.usta }), a[0]);
    const ab = window.__abdest && !G.abd && [...document.querySelectorAll('.abw .btn')].find(e => /Göster/.test(e.textContent));
    if (ab) B.click(ab);
    G.abd = !!window.__abdest;
    // binek görevi: Bin düğmesi
    if (/Bin düğmesine/.test(F.adim?.t || '') && !F.binek && !F.busy && S.time !== G.bin) {
      G.bin = S.time;
      dispatchEvent(new KeyboardEvent('keydown', { key: 'b', code: 'KeyB' }));
    }
    // ocak: ilk hazır tarifi bir kez pişirir, sofrayı kurar, çıkar
    const pis = S.n.pisir || 0,
      oc = document.querySelector('.ocp .btn.gold:not(.off)');
    if (oc && G.pis !== pis) {
      G.pis = pis;
      B.click(oc);
    } else if (document.querySelector('.ocp') && window.__ocakKapat) window.__ocakKapat();
    const yl = document.querySelector('.shade .modal .yld') && document.querySelector('.shade .modal .btn.gold');
    if (yl) {
      G.pis = S.n.pisir || 0;
      B.click(yl);
    }
    if (G.soru && /Yok, öyle değil/.test(document.querySelector('.dlg')?.textContent || '')) {
      G.cev[G.soru] = (G.cev[G.soru] || 0) + 1;
      G.soru = null;
    }
    for (const k of ['__izle', '__abdest', '__kible', '__tespih']) if (window[k] && G.el?.[k]) G.el[k](window[k]);
  };
  const metin = () => `${F.adim?.s} | ${F.adim?.t}${F.adim?.k ? ' ' + F.adim.k.join('/') : ''}`;
  G.metin = metin;
  window.SET.oto = 1; // namaz ve umre kendiliğinden kılınsın
  /** ekrandaki yolu izleyerek yürü. dur(): bitti mi */
  G.yuru = async (dur, max = 90) => {
    let x = F.p.x,
      z = F.p.z,
      t = 0,
      kac = 0,
      ks = 0;
    const T = max * B.f;
    for (let i = 0; i < T; i++) {
      if (F.busy) {
        B.IN.x = B.IN.y = 0;
        if (!(await B.idle(300))) return 'takildi';
        if (dur()) return 'tamam';
        t = 0;
        x = F.p.x;
        z = F.p.z;
      }
      if (dur()) {
        B.IN.x = B.IN.y = 0;
        return 'tamam';
      }
      const y = G.hedef || F.yon;
      if (!y) return 'hedef yok';
      const n = (!G.hedef && F.ilk) || [y.x, y.z],
        a = Math.atan2(n[0] - F.p.x, n[1] - F.p.z) + ks - F.cam.yaw;
      B.IN.x = Math.sin(a);
      B.IN.y = Math.cos(a);
      await B.adv(1 / B.f);
      const l = hyp(F.p.x - x, F.p.z - z);
      if (l > 1.2) {
        G.yol += l;
        x = F.p.x;
        z = F.p.z;
        t = 0;
        ks = 0;
      } else if (++t > B.f * 3) {
        // gerçek oyuncu da takılınca biraz yana kaçar; üçüncüde hata sayılır
        t = 0;
        ks = ++kac % 2 ? 1.1 : -1.1;
        G.kac++;
        if (kac > 6) {
          B.IN.x = B.IN.y = 0;
          G.uyar(`TAKILDI → ${metin()} yön ${y.tip} (${y.x},${y.z}) kalan ${F.kalanYol}`);
          return 'takildi';
        }
      }
    }
    B.IN.x = B.IN.y = 0;
    G.uyar(`SÜRE DOLDU → ${metin()}`);
    return 'sure';
  };
  /** ekrandaki adımın yerine git; yakındaki eylemi yap */
  G.adim = async () => {
    F.grace = 0;
    F.refresh();
    const m0 = metin(),
      z0 = F.zone,
      y0 = F.yon;
    if (!y0) return (G.uyar(`YÖN YOK → ${m0}`), false);
    if (y0.engel) return (G.uyar(`KAPALI YOL → ${m0}`), false);
    if (y0.e && F.locked(y0.e)) return (G.uyar(`KİLİTLİ GEÇİDİ GÖSTERİYOR → ${y0.e.to}`), false);
    const n0 = y0.n;
    let ok = await B.adv(12, () => F.kalanYol != null || F.busy);
    if (!ok) G.uyar(`YÜRÜNEBİLİR YOL YOK → ${m0} (${y0.x},${y0.z})`);
    if (y0.tip !== 'yer') {
      await G.yuru(() => F.zone !== z0 || metin() !== m0);
      await B.idle(60);
      if (F.zone !== z0 && F.yon && metin() === m0 && F.yon.n >= n0) G.uyar(`OK YAKLAŞTIRMIYOR ${z0} → ${F.zone} ${m0}`);
      return true;
    }
    const kim = F.npcs.find(n => hyp(n.x - y0.x, n.z - y0.z) < 1.2),
      son = () => {
        const d = hyp(F.yon?.x - F.p.x, F.yon?.z - F.p.z);
        return (
          F.zone !== z0 ||
          metin() !== m0 ||
          d < 1.4 ||
          (F.near && d < 2.6 && (kim ? F.near.n === kim : F.near.o ? hyp(F.near.o.x - y0.x, F.near.o.z - y0.z) < 1.4 : !F.near.n))
        );
      };
    await G.yuru(son);
    if (F.zone === z0 && metin() === m0 && !F.busy) {
      for (let k = 0; k < 8 && !F.near && !F.busy; k++) {
        G.hedef = y0;
        await B.adv(0.25, () => F.near || F.busy);
        G.hedef = null;
      }
      if (F.near) {
        G.son = F.near.n?.n || F.near.t;
        F.action();
        await B.adv(1, () => F.busy > 0);
      }
    }
    await B.idle(300);
    await B.adv(0.5);
    return true;
  };
  /** koşul gerçekleşene dek ekrandaki görevi yap */
  G.yap = async (dur, max = 160) => {
    let son = '',
      ayni = 0;
    for (let k = 0; k < max; k++) {
      if (dur()) return true;
      const m = metin() + F.zone;
      if (m === son) {
        if (++ayni > (G.son === 'Olta At' || F.near?.q ? 60 : 5)) return (G.uyar(`İLERLEMİYOR → ${metin()} son eylem: ${G.son}`), false);
      } else {
        son = m;
        ayni = 0;
        G.adimlar.push(`${F.zone} › ${F.adim?.t}`);
        if ((F.hud.qb || F.hud.qo)?.t !== F.adim?.t) G.uyar(`KART ESKİ → ${F.hud.qo?.t}`);
      }
      B.heal();
      if (!(await G.adim())) return false;
    }
    return (G.uyar('ÇOK ADIM'), false);
  };
};
module.exports = async (p, shot) => {
  const E = process.env,
    ac = async k => {
      if (k)
        await p.evaluate(k => {
          localStorage.setItem('yaren.kayit', k);
        }, k);
      await p.reload();
      await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
      await p.press('.tbtn .btn');
      await p.waitForTimeout(400);
      if (!k) {
        await p.evaluate(() => {
          document.querySelector('.sheet input, input').value = 'Deniz';
          [...document.querySelectorAll('.btn')]
            .find(e => /Masala başla/.test(e.textContent))
            ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
          [...document.querySelectorAll('.btn')]
            .find(e => /Masala başla/.test(e.textContent))
            ?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
        });
        await p.waitForTimeout(700);
      }
      await p.evaluate(sayfa);
      await p.addScriptTag({ path: __dirname + '/sinavbot.js' });
      await p.evaluate(async () => {
        await BOT.adv(60, () => window.F?.W && F.hud && !F.busy);
        await BOT.idle(120);
      });
    };
  const oku = () => p.evaluate(() => (F.save(), localStorage.getItem('yaren.kayit')));
  let k0 = null;
  if (E.KAYIT) {
    k0 = fs.readFileSync(E.KAYIT, 'utf8');
    const j = JSON.parse(k0);
    if (!j.fl) k0 = Object.values(j)[0];
  } else await p.evaluate(() => localStorage.clear());
  await ac(k0);
  if (E.ONCE) await p.evaluate(E.ONCE);
  const t0 = Date.now();
  if ((E.KIP || 'ana') === 'ana') {
    const ok = await p.evaluate(bit => GB.yap(() => S.fl[bit]), E.BIT || 'f_ova');
    console.log(E.BIT, ok ? 'GEÇTİ' : 'KALDI');
  }
  if (E.KIP === 'kes') {
    // her yeni adımda: kaydet, oyunu kapatıp aç, aynı adım mı; sonra savaşı kaybet, denetim geri geliyor mu; bölgeden çık-gir
    const UY = [];
    let son = '',
      ayni = 0,
      say = 0,
      bitti = 0;
    for (let i = 0; i < 160 && !bitti; i++) {
      const d = () =>
        p.evaluate(bit => ({ m: GB.metin(), z: F.zone, b: F.busy, x: !!S.fl[bit], env: JSON.stringify([S.money, S.inv, S.team.length + S.box.length]) }), E.BIT);
      const a = await d();
      bitti = a.x;
      if (bitti) break;
      const key = a.m + a.z;
      if (key !== son) {
        son = key;
        ayni = 0;
        say++;
        const k = await oku();
        UY.push(...(await p.evaluate(() => GB.uy)));
        await ac(k);
        const b = await d();
        if (b.m !== a.m || b.z !== a.z) UY.push(`YÜKLEYİNCE DEĞİŞTİ: ${a.z} ${a.m} → ${b.z} ${b.m}`);
        if (b.env !== a.env) UY.push(`YÜKLEYİNCE ENVANTER DEĞİŞTİ: ${a.m} ${a.env} → ${b.env}`);
        await p.evaluate(async () => {
          GB.yenil = 1;
          await GB.adim();
          GB.yenil = 0;
        });
        const c = await d();
        if (c.b) UY.push(`YENİLGİDEN SONRA DENETİM DÖNMEDİ: ${a.m}`);
      } else if (++ayni > 8) {
        UY.push('İLERLEMİYOR ' + a.m);
        break;
      }
      await p.evaluate(async () => {
        BOT.heal();
        await GB.adim();
      });
    }
    UY.push(...(await p.evaluate(() => GB.uy)));
    console.log(E.BIT, bitti && !UY.length ? 'GEÇTİ' : 'KALDI', say, 'adım kesildi', UY.length ? '\n  ' + UY.join('\n  ') : '');
  }
  if (E.KIP === 'yan')
    for (const g of E.GOREV.split(',')) {
      const [id, ver, bit] = g.split(':');
      const ok = await p.evaluate(
        async ([id, ver, bit]) => {
          const q = __dev.GOREV.find(q => q.id === id),
            b = () => (bit ? !!S.fl[bit] : q.bitti ? q.bitti() : !!S.fl[id]);
          if (ver) {
            F.run(() => F.A.hediyeYaren(ver, 20));
            await BOT.adv(1);
            await BOT.idle(60);
          }
          const n = GB.uy.length;
          F.izle(id);
          GB.adimlar.push(`== ${q.n}`);
          if (F.adim.tur !== 'yan' && !b()) GB.uyar('İZLENMİYOR ' + id);
          const ok = await GB.yap(b);
          await BOT.adv(6);
          await BOT.idle(60);
          return ok && GB.uy.length === n;
        },
        [id, ver, bit],
      );
      console.log(id, ok ? 'GEÇTİ' : 'KALDI');
    }
  const r = await p.evaluate(() => ({
    uy: GB.uy,
    ad: GB.adimlar,
    yol: Math.round(GB.yol),
    kac: GB.kac,
    log: BOT.log.slice(-5),
    lv: S.team.map(c => c.lv),
    t: Math.round(S.time / 60),
  }));
  console.log(r.ad.join('\n'));
  console.log(
    'uyarı:',
    r.uy.length ? '\n  ' + r.uy.join('\n  ') : 'yok',
    '| yol',
    r.yol,
    'm | kaçış',
    r.kac,
    '| günlük',
    r.log.join(' / '),
    '| sv',
    r.lv.join(','),
    '|',
    ((Date.now() - t0) / 1000) | 0,
    'sn',
  );
  if (p.errs.length) console.log('HATALAR', [...new Set(p.errs)].slice(0, 6));
  if (E.YAZ) fs.writeFileSync(E.YAZ, await oku());
  await shot('son');
};
