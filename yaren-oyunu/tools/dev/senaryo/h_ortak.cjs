// Hikâye denemelerinin ortak parçası: sahneleri kendi kendine oynayan sürücü.
// kur(p, { fl, zone, pos, taban }) kaydı yükler · oyna(p, shot, { ad, foto, en, sec }) serbest kalana dek oynar
const fs = require('fs'), path = require('path');
exports.kur = async (p, o = {}) => {
  const K = o.taban ? JSON.parse(JSON.stringify(o.taban)) : JSON.parse(fs.readFileSync(path.join(__dirname, '../son.json')));
  K.fl = { ...(o.temiz ? {} : K.fl), ...(o.fl || {}) };
  for (const k in K.fl) if (K.fl[k] === null) delete K.fl[k];
  Object.assign(K, o.ek || {});
  if (o.zone) { K.zone = o.zone; K.pos = o.pos || null; }
  await p.evaluate(k => localStorage.setItem('yaren.kayit', k), JSON.stringify(K));
  await p.reload(); await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 20000 });
  if (process.env.SADE) await p.addStyleTag({ content: '.toasts,.zone{opacity:0!important}' });
  await p.evaluate(() => { SET.zor = 0; const b = [...document.querySelectorAll('.tbtn .btn')].find(b => /Devam/.test(b.textContent)); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); });
  await p.until('F.W&&!F.busy', 30, { talk: 1 });
  await p.evaluate(() => {
    const H = window.HK = { satir: 0, harf: 0, sure: 0, gun: [], takil: 0, sec: 0, L: [] }, hyp = Math.hypot; const bekle = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    const bas = e => { const r = e.getBoundingClientRect(), o = { bubbles: true, clientX: r.x + 4, clientY: r.y + 4, pointerId: 9 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); }; H.bas = bas;
    const { IN } = __dev; let kam = null, hiz = 0, ky = 0;
    /** oynar; 'foto' (yeni kadraj oturdu), 'mini', 'gez', 'bitti', 'savas' döner */
    H.kos = async (sn, o = {}) => {
      const f = 30; for (let i = 0; i < sn * f; i++) {
        STEP(1 / f, false); H.sure += 1 / f; if (i % 3 === 0) await bekle();
        if (o.stop && eval(o.stop)) return 'dur';
        if (!F.busy && !F.auto) { IN.x = IN.y = 0; if (++H.bos > 8) return 'bitti'; } else H.bos = 0;
        if (window.__bt && !o.savas) { const b = window.__bt; if (b.pickA) { window.__bt = null; const q = b.B; for (const s of q.S || []) { } H.gun.push('savaş'); return 'savas'; } }
        if (window.__cr && document.querySelector('.credits')) { if ((H.cr = (H.cr || 0) + 1) > 60) window.__cr(); continue; }
        window.__sinavGec = 1; // fener sınavlarını h_sinav.cjs oynatır
        if (window.__ring) { const R = window.__ring; if (R.r() - R.T0 < 6) R.hit(); continue; }
        const G_ = window.__gez, m = window.__mini, op = document.querySelector('.opts .btn'), sh = [...document.querySelectorAll('#ui .shade')].pop();
        if (m) { if (H.mini !== m) { H.mini = m; H.mt = 0; H.gun.push('oyun:' + m.ad); return 'mini'; } H.mt += 1 / f; if (m.ad === 'ezgi' ? m.sira() >= 0 && i % 8 === 0 : false) m.vur(m.sira()); else if (m.ad === 'uyanik') { if (i % 24 === 0) m.bas(); } else if (m.ad !== 'ezgi' && H.mt > .6) { H.mt = -9; m.coz(); } continue; }
        if (window.__dlg) { const mt_ = document.querySelector('.dlg')?.textContent; if (o.her && H.dlg0 !== mt_) { H.dlgT = (H.dlgT || 0) + 1 / f; if (H.dlgT < .5) continue; H.dlgT = 0; H.dlg0 = mt_; __dlg(); return 'foto'; } if (F.camFix !== kam && o.foto) { ky += 1 / f; if (ky < 1.1) continue; kam = F.camFix; ky = 0; __dlg(); return 'foto'; } if (++H.dk % 4) continue; const t = document.querySelector('.dlg'); __dlg(); if (window.__dlg) { const y = t.querySelector('span')?.textContent || ''; H.satir++; H.harf += y.length; if (o.yaz) H.L.push((t.querySelector('.who')?.textContent || '*') + ': ' + y); __dlg(); } continue; }
        if (op) { const B = document.querySelectorAll('.opts .btn'), yz = [...B].map(b => b.textContent).join('|'); H.ayni = H.sonSec === yz ? H.ayni + 1 : 0; H.sonSec = yz; const k = [...B].some(b => /^Sonra$|bekle/i.test(b.textContent)) ? 0 : ((typeof o.sec === 'number' ? Math.min(o.sec, B.length - 1) : 0) + H.ayni) % B.length; H.sec++; if (o.yaz) H.L.push('  > ' + [...B].map(b => b.textContent).join(' | ')); bas(B[k]); continue; }
        if (sh) { const g = sh.querySelector('.btn.gold') || sh.querySelector('.btn'); if (o.kart && !H.kf) { H.kf = 1; return 'kart'; } H.kf = 0; if (g) bas(g); continue; }
        if (G_ && F.serbest) {
          if (H.gez !== G_) { H.gez = G_; H.tk = 0; H.gun.push('gezi:' + G_.o.t); H.gt = 0; } H.gt += 1 / f; if (o.foto && !G_.f && H.gt > 1.4) { G_.f = 1; return 'gez'; }
          const y = G_.K.yakin(), hd = G_.K.hedef(); if (y && H.gt > .3 && F.near && (!hd || !y.q || hyp(y.q.x - hd.x, y.q.z - hd.y) < .6)) { IN.x = IN.y = 0; F.action(); continue; }
          const q = G_.K.hedef() || (G_.o.bitti ? null : null); let t = q && [q.x, q.y];
          if (!t && G_.iz) t = G_.iz(); if (!t) continue; const dx = t[0] - F.p.x, dz = t[1] - F.p.z, d = hyp(dx, dz), kv = document.querySelector('.kvb.uy,.kvb.es');
          if (kv) { IN.x = IN.y = 0; hiz = 0; continue; } let a = Math.atan2(dx, dz) + (H.sap || 0); IN.x = Math.sin(a - F.cam.yaw); IN.y = Math.cos(a - F.cam.yaw);
          H.tk += 1 / f; if (H.tk > 1) { const g = H.eski == null ? 9 : H.eski - d; H.eski = d; H.tk = 0; if (g < .5) { H.sn = (H.sn || 0) + 1; H.sap = (H.sn % 2 ? 1 : -1) * Math.min(1.9, .5 + H.sn * .22); if (H.sn > 14) { H.takil++; H.gun.push('TAKILDI ' + G_.o.t + ' @' + F.p.x.toFixed(1) + ',' + F.p.z.toFixed(1)); F.p.set(t[0] + 1, F.W.height(t[0] + 1, t[1]), t[1]); H.sn = 0; H.sap = 0; } } else { H.sap = 0; if (g > 2) H.sn = 0; } }
          continue;
        }
      } H.gun.push('sure:' + [...document.querySelectorAll('#ui>*')].map(e => e.className).join('|') + ' mini=' + !!window.__mini + ' busy=' + F.busy + ' auto=' + !!F.auto); return 'sure';
    };
  });
};
exports.oyna = async (p, shot, o = {}) => {
  const L = []; let n = 0; await p.evaluate(() => { HK.bos = 0; HK.kf = 0; }); for (let k = 0; k < (o.tur || 90); k++) {
    const r = await p.evaluate(o => HK.kos(20, o), { foto: !!o.foto, sec: o.sec, yaz: o.yaz, stop: o.stop, kart: o.kart, savas: o.savas, her: +process.env.HER || 0 });
    if (r === 'foto' || r === 'mini' || r === 'gez' || r === 'kart') { if (o.foto && n < (o.en || 24)) { if (r === 'mini') await p.adv(.5, { hit: false }); await p.waitForTimeout(260); await shot(`${o.ad}_${String(n).padStart(2, '0')}`); n++; } continue; }
    L.push(r); if (r === 'bitti' || r === 'dur' || r === 'savas') break;
  } return L.join(',');
};
exports.rapor = async p => p.evaluate(() => { const H = HK; return { satir: H.satir, harf: H.harf, sure: +H.sure.toFixed(0), sec: H.sec, takil: H.takil, gun: H.gun.join(' · '), L: H.L }; });
/** oyuncuyu bir yere koyup yakındaki eylemi yapar */
exports.git = (p, x, z) => p.evaluate(([x, z]) => { F.p.set(x, F.W.height(x, z), z); F.hero.position.copy(F.p); F.grace = 0; }, [x, z]);
