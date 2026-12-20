// =====================================================================
//  v21: YÖN TUŞLARI (joystick yerine) + OSMANLI TARZI SAVAŞ ARAYÜZÜ
//  • Yön tuşları tek bir dokunma alanıdır: parmağı kaldırmadan başka
//    kola kaydırınca yön anında değişir; parmak tuşun dışına taşsa da
//    takip sürer (pointer capture). Ortada küçük ölü bölge var.
//  • Yatay ekranda boyut ve konum güvenli alana göre ayarlanır.
//  • Savaş: lacivert-altın tezhipli can kutuları, mühür seviye rozeti,
//    çini şeritli komut paneli ve madalyon komut tuşları.
// =====================================================================
(function () {
  const yildiz = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 56 56'><g fill='none' stroke='#e8c060' stroke-opacity='.12' stroke-width='1.2'><path d='M28 6l6.4 15.6L50 28l-15.6 6.4L28 50l-6.4-15.6L6 28l15.6-6.4z'/><path d='M12.4 12.4h31.2v31.2H12.4z' transform='rotate(45 28 28)'/><circle cx='28' cy='28' r='5'/></g></svg>`);
  const ok = r => `<svg viewBox="0 0 24 24" style="transform:rotate(${r}deg)"><path d="M12 5 20 15H4z" fill="currentColor"/></svg>`;
  const css = `
#joy{display:none!important}
#yonTus{position:absolute;left:calc(18px + env(safe-area-inset-left));bottom:calc(20px + env(safe-area-inset-bottom));width:var(--dp);height:var(--dp);--dp:150px;
  touch-action:none;user-select:none;-webkit-user-select:none;opacity:.58;transition:opacity .15s;z-index:6;pointer-events:auto}
#yonTus.bas{opacity:.92}
#yonTus .kol{position:absolute;display:grid;place-items:center;color:#f4e4b0;background:linear-gradient(#2c428c,#1a2a62);
  border:2px solid #e8c060;box-shadow:inset 0 0 0 2px #0e1840,inset 0 3px 0 #ffffff22,0 3px 0 #0007;transition:background .06s,transform .06s}
#yonTus .kol svg{width:42%;height:42%;filter:drop-shadow(0 1px 0 #0008)}
#yonTus .kol[data-y=yukari]{left:33.5%;top:0;width:33%;height:38%;border-radius:12px 12px 4px 4px}
#yonTus .kol[data-y=asagi]{left:33.5%;bottom:0;width:33%;height:38%;border-radius:4px 4px 12px 12px}
#yonTus .kol[data-y=sol]{top:33.5%;left:0;height:33%;width:38%;border-radius:12px 4px 4px 12px}
#yonTus .kol[data-y=sag]{top:33.5%;right:0;height:33%;width:38%;border-radius:4px 12px 12px 4px}
#yonTus .kol.bas{background:radial-gradient(circle at 50% 40%,#fff2b8,#e8c060 55%,#b07a20);color:#3a2408;transform:scale(.95)}
#yonTus .orta{position:absolute;left:31%;top:31%;width:38%;height:38%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#30489a,#141f4a);
  border:2px solid #e8c060;box-shadow:0 0 0 2px #0e1840;display:grid;place-items:center;pointer-events:none}
#yonTus .orta::before{content:'';width:56%;height:56%;background:#e8c060;opacity:.9;
  clip-path:polygon(50% 0,61% 29%,85% 15%,71% 39%,100% 50%,71% 61%,85% 85%,61% 71%,50% 100%,39% 71%,15% 85%,29% 61%,0 50%,29% 39%,15% 15%,39% 29%)}
#app.savasta #yonTus,#app.evrimde #yonTus{display:none}
@media (orientation:portrait){#yonTus{--dp:min(138px,34vw);left:calc(12px + env(safe-area-inset-left))}}
#ab{opacity:.62!important}
.tus,#app.savasta .tus{border-width:3px!important;box-shadow:0 0 0 2px #0e1840,inset 0 3px 0 #ffffff44,0 4px 0 #0007!important;text-shadow:0 2px 0 #0007}
@media (orientation:landscape){#yonTus{--dp:138px;left:calc(22px + env(safe-area-inset-left));bottom:calc(16px + env(safe-area-inset-bottom))}
  #ab{right:calc(22px + env(safe-area-inset-right))!important;bottom:calc(22px + env(safe-area-inset-bottom))!important}}
@media (orientation:landscape) and (max-height:420px){#yonTus{--dp:124px;bottom:calc(10px + env(safe-area-inset-bottom))}.tus{width:56px!important;height:56px!important}}
@media (orientation:landscape) and (max-height:340px){#yonTus{--dp:110px}}

/* ---- savaş paneli ---- */
#savasAlan{background:url("data:image/svg+xml,${yildiz}") center/48px 48px,linear-gradient(#1d2f66,#0e1638)!important}
#savasAlan #menu,#savasAlan #dialog{background:url("data:image/svg+xml,${yildiz}") center/48px 48px,linear-gradient(#24387a,#121a46)!important;color:#fff3d0!important;
  border:2px solid #e8c060!important;border-radius:14px!important;box-shadow:inset 0 0 0 2px #0e1840,inset 0 0 0 3px #7a5a1a,0 4px 0 #0008,0 0 18px #0006!important}
#savasAlan #dialog *{color:inherit}
#savasAlan #menu::after,#savasAlan #dialog::after{color:#e8c060!important}
#savasAlan #menu .mbaslik{color:#ffe8a8;text-shadow:0 2px 0 #0008;font-weight:800;letter-spacing:.2px}
#savasAlan #menu .mbaslik::before{content:'✦ ';color:#e8c060}
#savasAlan #menu .mliste button.kom{border:2px solid #e8c060!important;border-radius:12px!important;position:relative;overflow:hidden;letter-spacing:.3px;
  box-shadow:inset 0 0 0 2px #0004,inset 0 3px 0 #ffffff40,inset 0 -4px 0 #0003,0 3px 0 #0007!important;font-size:clamp(14px,4vw,18px)!important}
#savasAlan #menu .mliste button.kom::after{content:'';position:absolute;right:-8px;top:50%;width:40px;height:40px;transform:translateY(-50%);background:#fff;opacity:.13;
  clip-path:polygon(50% 0,61% 29%,85% 15%,71% 39%,100% 50%,71% 61%,85% 85%,61% 71%,50% 100%,39% 71%,15% 85%,29% 61%,0 50%,29% 39%,15% 15%,39% 29%)}
#savasAlan .mliste button.kom.k1{background:linear-gradient(#e0523c,#9a2414)!important}
#savasAlan .mliste button.kom.k2{background:linear-gradient(#e0a43a,#a06a14)!important}
#savasAlan .mliste button.kom.k3{background:linear-gradient(#36a88a,#1a6a56)!important}
#savasAlan .mliste button.kom.k4{background:linear-gradient(#4a72d0,#22408e)!important}
#savasAlan #menu .mliste button.kom.sec{outline:2px solid #fff3d0!important;outline-offset:1px;box-shadow:0 0 0 4px #e8c060aa,0 0 16px #ffd86acc,inset 0 3px 0 #ffffff50!important}
#savasAlan #menu .mliste button.hamleB{background:linear-gradient(#fffdf6,#f1e4c8)!important;border-top-color:#c8a050!important;border-right-color:#c8a050!important;border-bottom-color:#c8a050!important;
  border-radius:10px!important;box-shadow:inset 0 0 0 1px #fff,0 2px 0 #0006!important;color:#2a1a08}
#savasAlan #menu .mliste button.hamleB.sec{box-shadow:0 0 0 3px #ffd86a,0 0 14px #ffd86a99,inset 0 0 0 1px #fff!important;outline:2px solid #0e1840!important}
#savasAlan #menu .mliste button.sec::before{color:#ffd86a!important;text-shadow:0 0 4px #000!important}
#savasAlan #menu .maciklama{background:#0e1840cc!important;border:1px solid #e8c06099!important;color:#fff3d0!important}
#savasAlan #menu .maciklama *{color:inherit}
#savasAlan #menu .kapat{box-shadow:0 0 0 2px #5a160e,0 2px 0 #0007}
`;
  const st = document.createElement('style'); st.id = 'v21'; st.textContent = css; document.head.appendChild(st);

  // ---------------- yön tuşları ----------------
  const kap = document.getElementById('kontrol');
  const Y = document.createElement('div'); Y.id = 'yonTus';
  Y.innerHTML = `<div class="kol" data-y="yukari">${ok(0)}</div><div class="kol" data-y="asagi">${ok(180)}</div><div class="kol" data-y="sol">${ok(-90)}</div><div class="kol" data-y="sag">${ok(90)}</div><div class="orta"></div>`;
  if (kap) kap.appendChild(Y);
  const kollar = {}; Y.querySelectorAll('.kol').forEach(k => kollar[k.dataset.y] = k);
  let id = null, yon = null, tekrar = null;
  const yonAyarla = d => {
    if (d === yon) return;
    if (yon) { tus[yon] = 0; kollar[yon].classList.remove('bas'); }
    yon = d; clearInterval(tekrar); tekrar = null;
    if (!d) return;
    kollar[d].classList.add('bas');
    yonBas(d);
    let n = 0;
    tekrar = setInterval(() => { if (!yon) return; n++; if (aktifMenu) { if (n > 2) yonBas(yon); } else tus[yon] = 1; }, 130);
  };
  const birak = () => { id = null; Y.classList.remove('bas'); yonAyarla(null); };
  const hesapla = e => {
    const r = Y.getBoundingClientRect(), R0 = r.width / 2, dx = e.clientX - (r.left + R0), dy = e.clientY - (r.top + R0);
    if (Math.hypot(dx, dy) < R0 * .17) return yon; // ölü bölge: son yönü koru (parmak merkezden geçerken titremesin)
    // eksen değişimi için küçük bir histerezis: mevcut yön ekseni %15 avantajlı
    const yat = yon === 'sol' || yon === 'sag', dik = yon === 'yukari' || yon === 'asagi';
    const ax = Math.abs(dx) * (yat ? 1.15 : 1), ay = Math.abs(dy) * (dik ? 1.15 : 1);
    return ax > ay ? (dx > 0 ? 'sag' : 'sol') : (dy > 0 ? 'asagi' : 'yukari');
  };
  Y.addEventListener('pointerdown', e => {
    e.preventDefault(); sesBaslat();
    if (id !== null && id !== e.pointerId) return;
    id = e.pointerId; try { Y.setPointerCapture(id); } catch (er) { }
    Y.classList.add('bas'); yonAyarla(hesapla(e) || 'asagi');
  });
  Y.addEventListener('pointermove', e => { if (e.pointerId === id) { e.preventDefault(); yonAyarla(hesapla(e)); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) Y.addEventListener(t, e => { if (e.pointerId === id) birak(); });
  Y.addEventListener('contextmenu', e => e.preventDefault());
  // sekme gizlenince / pencere odak kaybedince takılı kalmasın
  addEventListener('blur', birak); document.addEventListener('visibilitychange', () => { if (document.hidden) birak(); });
  window.YON_TUS = { birak, durum: () => yon };

  // ---------------- savaş can kutusu ----------------
  const CINI = ['#2a46a0', '#26a6b4', '#f6f8ff', '#d2402c', '#f6f8ff', '#26a6b4'];
  const yeniKutu = function (x, y, w, m, gHP, oyuncu, iz) {
    const max = stat(m).hp, oran = Math.max(0, Math.min(1, gHP / max));
    const yk = oyuncu ? 35 : 25;
    kutuCiz(g, x + 1.5, y + 2.2, w, yk, 5, 'rgba(5,4,24,.45)');
    const zg = g.createLinearGradient(0, y, 0, y + yk); zg.addColorStop(0, '#2c428c'); zg.addColorStop(1, '#121a46');
    kutuCiz(g, x, y, w, yk, 5, zg, '#e8c060', 1.6);
    g.strokeStyle = '#7a5a1a'; g.lineWidth = .6; g.beginPath(); g.roundRect(x + 1.9, y + 1.9, w - 3.8, yk - 3.8, 3.6); g.stroke();
    // üst çini şerit
    for (let i = 0, xx = x + 8; xx < x + w - 30; i++, xx += 2) R(g, xx, y + 2.6, 2, .9, CINI[i % 6]);
    // köşe gülleri
    for (const [kx, ky] of [[x + 3, y + 3], [x + w - 3, y + 3], [x + 3, y + yk - 3], [x + w - 3, y + yk - 3]]) cokgen(g, [kx, ky - 1.7, kx + 1.7, ky, kx, ky + 1.7, kx - 1.7, ky], '#e8c060');
    // ad
    g.save(); g.shadowColor = '#000a'; g.shadowOffsetY = .6; yazi(ad(m), x + 6, y + 10.6, 7, '#fff3d0'); g.restore();
    // seviye mührü
    const sx = x + w - 25.5, sg = g.createLinearGradient(0, y + 3, 0, y + 12); sg.addColorStop(0, '#e85a42'); sg.addColorStop(1, '#8a1e10');
    kutuCiz(g, sx, y + 3.6, 21.5, 8.4, 4.2, sg, '#e8c060', .8); yazi('Sv.' + m.lv, sx + 10.75, y + 9.9, 5.8, '#fff3d0', 'center');
    // can çubuğu
    kutuCiz(g, x + 4, y + 13.4, w - 8, 7.2, 3.6, '#0a0f30', '#e8c06099', .6);
    const mg = g.createLinearGradient(0, y + 14, 0, y + 19.6); mg.addColorStop(0, '#fff2b8'); mg.addColorStop(1, '#c8902a');
    kutuCiz(g, x + 4.6, y + 14, 12.4, 6, 3, mg); yazi('CAN', x + 10.8, y + 18.6, 4.3, '#3a2408', 'center');
    const bx = x + 18.4, bw = w - 23.6;
    kutuCiz(g, bx, y + 15, bw, 4.2, 2.1, '#2a2f58');
    const izO = Math.max(0, Math.min(1, (iz || 0) / max));
    if (izO > oran + .002) { const t = Math.floor(performance.now() / 70) % 2; kutuCiz(g, bx, y + 15, Math.max(3, bw * izO), 4.2, 2.1, t ? '#fff4e0' : '#ff5a3a'); }
    if (oran > 0) {
      const hg = g.createLinearGradient(0, y + 15, 0, y + 19.2); hg.addColorStop(0, acik(hpRenk(oran), .4)); hg.addColorStop(.5, hpRenk(oran)); hg.addColorStop(1, koyu(hpRenk(oran), .7));
      kutuCiz(g, bx, y + 15, Math.max(3, bw * oran), 4.2, 2.1, hg);
      R(g, bx + 1.5, y + 15.6, Math.max(0, bw * oran - 3), .7, 'rgba(255,255,255,.45)');
    }
    if (oyuncu) {
      yazi(`${Math.ceil(gHP)} / ${max}`, x + w - 6, y + 27.6, 7, '#fff3d0', 'right');
      const a = gerekenTP(m.lv), bb = gerekenTP(m.lv + 1), xo = Math.max(0, Math.min(1, (m.xp - a) / (bb - a)));
      yazi('TP', x + 5.5, y + 32.6, 4.2, '#8ad0ff'); kutuCiz(g, x + 13, y + 29.8, w - 18, 2.8, 1.4, '#0a0f30', '#4aa8f066', .4);
      if (xo > 0) kutuCiz(g, x + 13, y + 29.8, Math.max(2, (w - 18) * xo), 2.8, 1.4, '#4aa8f0');
    }
    const t = TIP[TUR[m.tur].tip]; kutuCiz(g, x + 5, y - 5.2, 25, 7.4, 3.7, t.renk, '#e8c060', .7); yazi(t.ad, x + 17.5, y - .1, 5, '#fff', 'center');
    if (m.durum) { const dd = DURUM[m.durum]; kutuCiz(g, x + 32, y - 5.2, 17, 7.4, 3.7, dd.renk, '#e8c060', .7); yazi(dd.kisa, x + 40.5, y - .1, 5, '#fff', 'center'); }
  };
  try { hpKutu = yeniKutu; } catch (e) { }
  window.hpKutu = yeniKutu;
})();
