// =====================================================================
//  v22: İÇ MEKÂNLAR EKRANA SIĞAR + BÜYÜK YÖN TUŞLARI + ANA MENÜYE DÖNÜŞ
//  • İç mekânda (cami, ev, çarşı…) yakınlaştırma odanın tamamı
//    görünecek şekilde hesaplanır; oda yine sığmıyorsa kamera oyuncuyu
//    o yönde takip eder (artık hiçbir köşe görünmez kalmaz).
//  • Yön tuşları büyüdü; MENÜ tuşu sol üst köşeye alındı.
//  • Ana menüdeki "Ana Menü" kartı oyunu kaydedip başlık ekranına döner.
// =====================================================================
(function () {
  const css = `
#yonTus{--dp:min(178px,45vw)!important;left:calc(10px + env(safe-area-inset-left))!important;bottom:calc(16px + env(safe-area-inset-bottom))!important}
.tus,#app.savasta .tus{width:70px!important;height:70px!important;font-size:25px!important}
#tMenu{left:calc(10px + env(safe-area-inset-left))!important;top:calc(10px + env(safe-area-inset-top))!important;bottom:auto!important;transform:none!important;padding:8px 16px!important;font-size:13px!important;border-radius:14px!important}
@media (orientation:landscape){
  #yonTus{--dp:166px!important;left:calc(20px + env(safe-area-inset-left))!important;bottom:calc(12px + env(safe-area-inset-bottom))!important}
  #ab{right:calc(20px + env(safe-area-inset-right))!important}
}
@media (orientation:landscape) and (max-height:420px){#yonTus{--dp:156px!important;bottom:calc(8px + env(safe-area-inset-bottom))!important}.tus{width:64px!important;height:64px!important}}
@media (orientation:landscape) and (max-height:340px){#yonTus{--dp:136px!important}.tus{width:58px!important;height:58px!important}}
`;
  const st = document.createElement('style'); st.id = 'v22'; st.textContent = css; document.head.appendChild(st);

  // ---------------- iç mekân kamerası ----------------
  // derinlik.js'teki iç mekân izdüşümüyle aynı sabitler (Z0 620, T .82, FY 108)
  const Z0 = 620, T = .82, FY = 108, K = T * Z0 * Z0, hY = FY - T * Z0;
  const izd = (wx, wy, Fx, Fy) => { const Z = Math.max(60, Z0 - (wy - Fy)), s = Z0 / Z; return [96 + (wx - Fx) * s, hY + K / Z, s]; };
  const ONB = {};
  function icOlcu(h) {
    const yatay = RLW > RLH, an = `${O.harita}|${RLW}|${RLH}`;
    if (ONB[an]) return ONB[an];
    const Fx = h.W * 8, Fy = h.H * 8 + 6;
    const ust = izd(0, 0, Fx, Fy), alt = izd(0, h.H * 16, Fx, Fy);
    const hw = Math.max(96 - ust[0], 96 - alt[0]);              // en geniş yarım genişlik (öndeki sıra)
    const tepe = ust[1] - 30 * ust[2], dip = alt[1] + 4;          // üst duvarın boyu ve alt kenar payı
    const hh = Math.max(96 - tepe, dip - 96);
    // ekran tuşları için pay: yatayda iki yan, dikeyde alt (tuşlar oyunun altında değil üstünde)
    const pX = yatay ? 10 : 4, pY = yatay ? 8 : 6;
    const zW = RLW / (2 * hw + 2 * pX), zH = RLH / (2 * hh + 2 * pY);
    const z = Math.max(.8, Math.min(DUNYA_ZOOM, zW, zH));
    const ex = Math.max(0, (2 * hw + 2 * pX - RLW / z) / 2) / alt[2], ey = Math.max(0, (2 * hh + 2 * pY - RLH / z) / 2);
    return ONB[an] = { z, ex, ey, Fx, Fy };
  }
  window.icOlcu = icOlcu;
  // derinlik.js iç mekânda bu işlevden kamera odağını alır
  window.icKamera = function (h, px, py) {
    const o = icOlcu(h);
    return [Math.max(o.Fx - o.ex, Math.min(o.Fx + o.ex, px)), Math.max(o.Fy - o.ey, Math.min(o.Fy + o.ey, py))];
  };
  const eskiGorunum = gorunum;
  const yeniGorunum = function (mod) {
    eskiGorunum(mod);
    if (mod !== 'dunya' || !O || typeof harita !== 'function') return;
    let h; try { h = harita(); } catch (e) { return; }
    if (!h || !h.ic || !(typeof p25Aktif === 'function' && p25Aktif())) return;
    ZOOM = icOlcu(h).z;
    LW = RLW / ZOOM; LH = RLH / ZOOM; OX = (LW - 192) / 2; OY = (LH - 192) / 2; HUD_OY = OY;
  };
  try { gorunum = yeniGorunum; } catch (e) { }
  window.gorunum = yeniGorunum;

  // ---------------- ana menüye (başlık ekranına) dönüş ----------------
  const eskiOlay = olay;
  const yeniOlay = async function (fn) {
    await eskiOlay(fn);
    if (!window.ANA_MENUYE_DON) return;
    window.ANA_MENUYE_DON = false;
    try { if (window.YON_TUS) YON_TUS.birak(); } catch (e) { }
    hareket = null; tusSifirla();
    durum = 'baslik';
    await perde(0, 300);
    baslat();
  };
  try { olay = yeniOlay; } catch (e) { }
  window.olay = yeniOlay;
})();
