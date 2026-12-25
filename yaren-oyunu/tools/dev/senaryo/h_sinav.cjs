// İkinci Kitap'ın dört fener sınavı hikâyenin içinden: kartta vazgeç, yenilip bırak, dönüp geç. Işınlanma yalnız başta.
//   node tools/dev/iki.cjs önek tools/dev/senaryo/h_sinav.cjs   (YER=kaf: tek diyar, FOTO=1: fotoğraf)
const { bolgeAc } = require('./s_ortak.cjs'), { TUM, kitap } = require('./h_gonul.cjs');
const L = {
  ada: { q: 'k2_ada', f: 'f_ada', who: 'beste', d: 't_beste', h: 'harf0' },
  derin: { q: 'k2_derin', f: 'f_derin', who: 'halit', d: 't_halit', h: 'harf1', pos: { x: -45.6, z: -11, ry: 0 } },
  yayla: { q: 'k2_yayla', f: 'f_yayla', who: 'gokce', d: 't_gokce', h: 'harf2' },
  kaf: { q: 'k2_kaf', f: 'f_kaf', ek: ['unutus_yendi'], h: 'k2_vefa_bulundu' },
};
module.exports = async t => {
  const { ok, bek, sure } = t;
  for (const z of (process.env.YER || 'ada,derin,yayla,kaf').split(',')) {
    const q = L[z], fl = { ...TUM, ...kitap(q.q), [q.q + '_a']: 1, [z + '_giris']: 1, ...(q.d ? { [q.d]: 1 } : {}), ...Object.fromEntries((q.ek || []).map(k => [k, 1])) };
    for (const k of [q.f, q.h, q.q]) delete fl[k];
    const n = await (async () => { const A = await bolgeAc({ ...t, KAY: { ...t.KAY, fl } }, 'koy', null, [], { gonul: {} }); const r = await A.evaluate(([id, w]) => { const Q = __zincir.find(q => q.id === id); return w ? Q.adim.findLastIndex(s => s.sar?.[1] === w) : Q.adim.length - 1; }, [q.q, q.who]); return r; })();
    if (process.env.IZ) console.log(z, 'adım', n, sure());
    const a = await bolgeAc({ ...t, KAY: { ...t.KAY, fl } }, z, q.pos || null, [], { gonul: { [q.q]: { a: n, k: {} } } });
    /** kip: kart (Sonra der) · kotu (yenilir, bırakır) · usta (oynar) */
    const oto = kip => a.evaluate(kip => {
      const P = { ...SB.PROF.usta }, bas = b => { for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5, pointerId: 1 })); }; let k = 0, mt = 0; window.__soz = [];
      window.__oto = () => {
        k++; const m = window.__mini, E = window.__sinav, sh = [...document.querySelectorAll('.shade .btn')], op = document.querySelector('.opts .btn'), d = document.querySelector('.dlg')?.textContent; if (window.__dlg && d && __soz[__soz.length - 1] !== d) __soz.push(d);
        if (m) { if (++mt === 20) m.coz?.(); return; } mt = 0;
        if (window.__dlg) return window.__dlg();
        if (k % 9 === 0 && sh.length) { const b = sh.find(b => (kip === 'kart' ? /^Sonra|Vazge/ : kip === 'kotu' ? /Başlayalım|Bırak/ : /Başlayalım|Yeniden dene|^Devam|Yola devam/).test(b.textContent)); return b && bas(b); }
        if (k % 9 === 0 && op) return bas(op);
        if (!E?.on) { P.k0 = null; P.bas = 1; return; }
        if (kip === 'kotu') { E.can = Math.max(0.01, E.can - 0.02); if (E.can < 0.02) E.yenil('deneme'); } else SB.oyna(E, P, 1 / 30);
      };
    }, kip);
    const git = () => a.evaluate(([who, id]) => { const Q = __zincir.find(q => q.id === id), n = who && F.npcs.find(n => n.d.who === who), h = n ? [n.x, n.z] : [Q.hedefi().x, Q.hedefi().y]; const uz = n ? 1.5 : 0; F.p.set(h[0] + Math.sin(n?.ry || 0) * uz, F.W.height(h[0], h[1]), h[1] + Math.cos(n?.ry || 0) * uz); F.snap(); if (n) { F.near = { n, t: 'Konuş' }; F.action(); } }, [q.who, q.q]);
    const hal = () => a.evaluate(([f, id, h]) => ({ f: !!S.fl[f], a: S.gonul[id]?.a, bit: !!S.fl[id], h: !!S.fl[h], bos: !F.busy, cam: !F.camFix, sin: !window.__sinav && !document.querySelector('.snv'), n: S.sinav?.[f]?.n || 0, soz: __soz.slice(-2).join(' / '), hud: !document.querySelector('.hud.hide'), zam: F.npcs.filter(n => n.sahne && !n.kal).length }), [q.f, q.q, q.h]);
    const dene = async kip => { await oto(kip); await git(); if (process.env.IZ) console.log(kip, sure()); await a.bekle(() => window.F.busy, 30); if (process.env.FOTO && kip === 'usta') { await a.bekle(() => window.__sinav?.on, 200); for (let i = 0; i < 6; i++) { await bek(1300); await a.shot(z + '_' + i); } } for (let i = 0; process.env.IZ && i < 5; i++) { await bek(6000); console.log(await a.evaluate(() => JSON.stringify({ b: F.busy, E: window.__sinav && [__sinav.on, __sinav.nokta, __sinav.sure | 0, __sinav.can, __sinav.son], p: [F.p.x | 0, F.p.z | 0], ui: [...document.querySelectorAll('#ui>*')].map(e => e.className).join('|').slice(0, 200), sh: [...document.querySelectorAll('.shade .btn')].map(b => b.textContent), m: !!window.__mini, d: !!window.__dlg }))); } await a.bekle(() => !window.F.busy, 420); await bek(400); return hal(); };
    let r = await dene('kart'); ok(z + ' kartta vazgeçince bekler', !r.f && r.a === n && !r.h && r.bos && r.cam && r.sin && r.hud && !r.zam, JSON.stringify(r) + ' ' + sure());
    if (z === 'kaf') { await a.evaluate(() => { F.p.set(F.p.x, F.W.height(F.p.x, F.p.z + 12), F.p.z + 12); }); await bek(400); }
    r = await dene('kotu'); ok(z + ' yenilip bırakınca bekler', !r.f && r.a === n && !r.h && r.bos && r.cam && r.sin && r.n >= 1 && r.hud && !r.zam, JSON.stringify(r));
    if (process.env.FOTO) await a.shot(z + '_birak');
    if (z === 'kaf') { await a.evaluate(() => { F.p.set(F.p.x, F.W.height(F.p.x, F.p.z + 12), F.p.z + 12); }); await bek(400); }
    r = await dene('usta'); ok(z + ' geçince hikâye sürer', r.f && r.h && (r.bit || r.a > n) && r.bos && r.cam && r.sin && r.hud && !r.zam, JSON.stringify(r) + ' ' + sure());
    if (process.env.FOTO) await a.shot(z + '_son');
    ok(z + ' kayıtta', await a.evaluate(([f, id, n]) => { const k = JSON.parse(localStorage.getItem('yaren.kayit')); return !!k.fl[f] && (!!k.fl[id] || k.gonul[id].a > n); }, [q.f, q.q, n]));
  }
};
