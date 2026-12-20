// =====================================================================
//  v20: OSMANLI TARZI MENÜ
//  • Panel: lacivert zemin üstünde sekiz köşeli yıldız (geometrik) deseni,
//    altın tezhip çerçeve, üstte/altta çini şerit
//  • Başlık: altın kartuş (madalyon uçlu), Geri tuşu kırmızı mühür
//  • Ana menü: oyuncu kartı (akçe, rozet, defter, süre) + takım şeridi
//    + ikonlu, alt yazılı madalyon kartlar (her bölümün kendi rengi)
// =====================================================================
(function () {
  // ---------------- simgeler (24'lük kutu, tek renk) ----------------
  const S = {
    takim: '<path d="M12 13c-3.2 0-6 2.6-6 5.2 0 1.6 1.4 2.4 3 2.4 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-.8 3-2.4C18 15.6 15.2 13 12 13z"/><ellipse cx="6" cy="9.5" rx="2" ry="2.6"/><ellipse cx="9.6" cy="5.6" rx="2" ry="2.7"/><ellipse cx="14.4" cy="5.6" rx="2" ry="2.7"/><ellipse cx="18" cy="9.5" rx="2" ry="2.6"/>',
    canta: '<path d="M9 6V5a3 3 0 0 1 6 0v1h2.6c1 0 1.8.7 2 1.7l1.3 10.6c.2 1.5-1 2.7-2.4 2.7H5.5c-1.5 0-2.6-1.2-2.4-2.7L4.4 7.7c.2-1 1-1.7 2-1.7zm1.6 0h2.8V5a1.4 1.4 0 0 0-2.8 0z"/><path d="M7 11h10v2H7z" fill="#0004"/>',
    defter: '<path d="M4 4.5C6.5 3.4 9.4 3.6 11.2 5v15c-1.9-1.3-4.6-1.5-7.2-.5zM20 4.5c-2.5-1.1-5.4-.9-7.2.5v15c1.9-1.3 4.6-1.5 7.2-.5z"/><path d="M6 8h3.5M6 11h3.5M14.5 8H18M14.5 11H18" stroke="#0005" stroke-width="1.1"/>',
    gorev: '<path d="M6 3h11a3 3 0 0 1 3 3v1h-3v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-1h3z"/><path d="M8.5 8h6M8.5 11h6M8.5 14h4" stroke="#0005" stroke-width="1.3"/>',
    harita: '<path d="M3 6.2 8.6 4l6.8 2.4L21 4.2v13.6L15.4 20l-6.8-2.4L3 19.8z"/><path d="M8.6 4v13.6M15.4 6.4V20" stroke="#0005" stroke-width="1.2"/><path d="m11 10 2 2m0-2-2 2" stroke="#fff" stroke-width="1.3"/>',
    rozet: '<path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" opacity=".75"/><path d="m12 7.5 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" transform="translate(0 1.5)"/><circle cx="12" cy="14.3" r="7" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    namaz: '<path d="M12 3.2c.3 1.5 1.5 2.2 1.5 2.2-1.6-.2-2.6 1-2.4 2.2.2 1 1.2 1.6 2.4 1.4-.8.8-2.6.9-3.4-.4-1-1.7.2-4.4 1.9-5.4z"/><path d="M5 20v-6.5C5 10.5 8.2 8.4 12 8.4s7 2.1 7 5.1V20z"/><path d="M2.6 20V9.5l.9-1.6.9 1.6V20zM19.6 20V9.5l.9-1.6.9 1.6V20z"/><path d="M10.4 20v-3.6a1.6 1.6 0 0 1 3.2 0V20z" fill="#0005"/>',
    ayar: '<path d="M10.4 2h3.2l.5 2.6 1.8.8 2.2-1.5 2.3 2.3-1.5 2.2.8 1.8 2.6.5v3.2l-2.6.5-.8 1.8 1.5 2.2-2.3 2.3-2.2-1.5-1.8.8-.5 2.6h-3.2l-.5-2.6-1.8-.8-2.2 1.5-2.3-2.3 1.5-2.2-.8-1.8L2 13.6v-3.2l2.6-.5.8-1.8-1.5-2.2 2.3-2.3 2.2 1.5 1.8-.8zM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z"/>',
    kaydet: '<path d="M12 2.5 14 4.3l2.6-.4.8 2.5 2.5.8-.4 2.6 1.8 2-1.8 2 .4 2.6-2.5.8-.8 2.5-2.6-.4L12 21.5l-2-1.8-2.6.4-.8-2.5-2.5-.8.4-2.6-1.8-2 1.8-2-.4-2.6 2.5-.8.8-2.5 2.6.4z"/><path d="m8.4 12.2 2.4 2.4 4.8-5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    yon: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3" stroke="#0006" stroke-width="1.4" stroke-linecap="round"/><path d="M3.4 9.5a8.6 8.6 0 0 1 3-5M20.6 14.5a8.6 8.6 0 0 1-3 5" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>',
    cikis: '<path d="M4 3h9a2 2 0 0 1 2 2v3h-2V5H5v14h8v-3h2v3a2 2 0 0 1-2 2H4z"/><path d="M10 11h8.2l-2.6-2.6L17 7l5 5-5 5-1.4-1.4 2.6-2.6H10z"/>',
    kapat: '<path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
  };
  const svg = (k, cls = '') => `<svg class="msimge ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${S[k] || ''}</svg>`;
  window.MENU_SIMGE = svg;

  // ---------------- stil ----------------
  const yildiz = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='#e8c060' stroke-opacity='.10' stroke-width='1.2'><path d='M28 6l6.4 15.6L50 28l-15.6 6.4L28 50l-6.4-15.6L6 28l15.6-6.4z'/><path d='M12.4 12.4h31.2v31.2H12.4z' transform='rotate(45 28 28)'/><path d='M12.4 12.4h31.2v31.2H12.4z'/><circle cx='28' cy='28' r='5'/></g><g fill='#2a9aa8' fill-opacity='.10'><path d='M0 0l5 0 0 5zM56 0l-5 0 0 5zM0 56l5 0 0-5zM56 56l-5 0 0-5z'/></g></svg>`);
  const serit = 'repeating-linear-gradient(90deg,#2a46a0 0 6px,#26a6b4 6px 10px,#f6f8ff 10px 12px,#d2402c 12px 14px,#f6f8ff 14px 16px,#26a6b4 16px 20px)';
  const css = `
#panel{background:url("data:image/svg+xml,${yildiz}") center/56px 56px,radial-gradient(ellipse at 50% -10%,#30448af2,#141a3cfa 72%),#141a3c!important;
  padding:calc(12px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))!important;
  box-shadow:inset 0 0 0 3px #1d2f66,inset 0 0 0 5px #e8c060,inset 0 0 0 6px #7a5a1a,inset 0 0 40px #000a}
#panel::before,#panel::after{content:'';position:absolute;left:14px;right:14px;height:6px;border-radius:3px;background:${serit};opacity:.85;pointer-events:none}
#panel::before{top:9px}#panel::after{bottom:9px}
#panel .pust{position:relative;justify-content:center!important;margin:6px 0 10px;padding:7px 64px 7px!important;min-height:30px}
#panel .pust>b{position:relative;display:inline-block;padding:5px 26px;border-radius:999px;color:#3a2408!important;text-shadow:0 1px 0 #fff6!important;
  background:linear-gradient(#fff2b8,#e8c060 55%,#c8902a);box-shadow:0 0 0 2px #7a5a1a,0 0 0 4px #1d2f66,0 0 0 5px #e8c06088,0 3px 0 5px #0006;
  font-size:clamp(13px,3.8vw,19px);max-width:100%;text-align:center;line-height:1.2;border-radius:18px}
#panel .pust>b::before,#panel .pust>b::after{content:'✦';position:absolute;top:50%;transform:translateY(-50%);color:#8a2a1a;font-size:.8em}
#panel .pust>b::before{left:9px}#panel .pust>b::after{right:9px}
#panel .pust button{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:44px;height:44px;border-radius:50%!important;padding:0!important;font-size:0!important;
  background:radial-gradient(circle at 38% 32%,#f0604a,#a82a1c 70%)!important;border:2px solid #e8c060!important;box-shadow:0 0 0 2px #5a160e,0 3px 0 2px #0007}
#panel .pust button::after{content:'✖';font-size:17px;color:#fff3d0;text-shadow:0 1px 0 #0008}
#panel .icerik{border:2px solid #c8902a!important;border-radius:12px!important;box-shadow:inset 0 0 0 2px #fffbf0,inset 0 0 0 3px #2a9aa855,0 3px 0 #0005!important;position:relative}
#panel .mliste button{border:2px solid #c8a868!important;border-radius:10px!important;background:linear-gradient(#fffdf6,#f3e8d0)!important;box-shadow:inset 0 0 0 1px #fff,0 2px 0 #0003!important}
#panel .mliste button.sec{border-color:#e8a020!important;box-shadow:inset 0 0 0 1px #fff,0 0 0 3px #ffd86a,0 0 14px #ffd86a99!important;outline:2px solid #1d2f66!important}
#panel .mliste button.sec::before{color:#ffd86a;text-shadow:0 0 4px #000}
/* ana menü */
.oyKart{display:flex;gap:10px;align-items:center;margin:0 2px 10px;padding:10px 12px;border-radius:14px;color:#ffeebc;
  background:linear-gradient(135deg,#1d2f66ee,#2a46a0cc);border:2px solid #e8c060;box-shadow:inset 0 0 0 2px #0d1640,inset 0 0 0 3px #2a9aa866,0 3px 0 #0007}
.oyMuhur{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:24px;color:#fff3d0;
  background:radial-gradient(circle at 38% 32%,#e85a42,#9a2414 72%);box-shadow:0 0 0 2px #e8c060,0 0 0 4px #5a160e,0 0 0 5px #e8c06077;text-shadow:0 2px 0 #0007}
.oyBil{flex:1;min-width:0}
.oyAd{font-weight:900;font-size:clamp(16px,4.6vw,20px);color:#fff;text-shadow:0 2px 0 #0007;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oyUnvan{font-size:12px;color:#9fe0e6;margin-top:-1px}
.oyDeger{display:flex;flex-wrap:wrap;gap:4px 6px;margin-top:5px}
.oyDeger span{font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:#0d1640aa;border:1px solid #e8c06099;white-space:nowrap}
.oyTakim{display:flex;gap:6px;margin:0 2px 12px;padding:6px;border-radius:12px;background:#0d164099;border:1px solid #e8c06066;overflow-x:auto}
.oyTakim .ty{flex:1 1 0;min-width:46px;max-width:70px;display:flex;flex-direction:column;align-items:center;padding:3px 2px;border-radius:10px;background:radial-gradient(circle at 50% 70%,#2a46a088,transparent 70%)}
.oyTakim .ty img{width:46px;height:46px;image-rendering:pixelated}
.oyTakim .ty i{display:block;width:84%;height:4px;border-radius:2px;background:#0008;overflow:hidden;margin-top:1px}
.oyTakim .ty i b{display:block;height:100%}
.oyTakim .ty small{font-size:10px;color:#ffeebc;font-weight:700}
.oyTakim .ty.bos{opacity:.35;border:1px dashed #e8c06088}
#panel .mliste.anaIzgara{grid-template-columns:repeat(2,1fr)!important;gap:9px!important;padding-left:14px}
@media (orientation:landscape){#panel .mliste.anaIzgara{grid-template-columns:repeat(4,1fr)!important}
  .anaUst{display:flex;gap:8px;align-items:stretch}.anaUst .oyKart{flex:1.2;margin-bottom:6px;padding:5px 10px}.anaUst .oyTakim{flex:1;margin-bottom:6px;align-items:center;padding:3px}
  .oyMuhur{width:38px;height:38px;font-size:18px}.oyUnvan{display:none}.oyDeger{margin-top:3px}.oyDeger span{font-size:11px;padding:1px 6px}
  .oyTakim .ty{min-width:36px}.oyTakim .ty img{width:34px;height:34px}.oyTakim .ty small{font-size:9px}
  #panel .pust{margin:2px 0 6px}#panel .pust>b{padding:3px 24px;font-size:15px}#panel .pust button{width:36px;height:36px}
  #panel .mliste.anaIzgara{gap:6px!important}
  #panel .mliste button.anaK{min-height:48px!important;padding:5px 6px!important;gap:7px!important}
  .anaK .mad{width:32px;height:32px}.anaK .mad .msimge{width:19px;height:19px}.anaK .yz b{font-size:14px}.anaK .yz small{font-size:10.5px}
  #panel .mliste button.anaK.genis{grid-column:auto!important;min-height:48px!important}}
#panel .mliste button.anaK{min-height:64px!important;padding:8px 8px 8px 6px!important;gap:9px!important;align-items:center;overflow:hidden;
  border-left:6px solid var(--k)!important}
#panel .mliste button.anaK::after{content:'';position:absolute;right:-10px;bottom:-12px;width:46px;height:46px;opacity:.10;background:var(--k);
  clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)}
.anaK .mad{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff;
  background:radial-gradient(circle at 36% 30%,color-mix(in srgb,var(--k) 60%,#fff),var(--k) 55%,color-mix(in srgb,var(--k) 70%,#000));
  box-shadow:0 0 0 2px #e8c060,0 0 0 3.5px #6a4a12,0 2px 3px 3px #0003}
.anaK .mad .msimge{width:24px;height:24px;filter:drop-shadow(0 1px 0 #0006)}
.anaK .yz{display:flex;flex-direction:column;min-width:0;line-height:1.15}
.anaK .yz b{font-size:clamp(14px,3.9vw,17px);color:#2a1a08}
.anaK .yz small{all:unset;font-size:11.5px;color:#7a6440;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#panel .mliste button.anaK.genis{grid-column:auto;min-height:64px!important;justify-content:center;background:linear-gradient(#8a2a1a,#5a160e)!important;border-color:#e8c060!important}
#panel .mliste button.anaK.genis .yz b{color:#ffeebc}
#panel .mliste button.anaK.genis .mad{width:30px;height:30px}
#panel .mliste button.anaK.genis .mad .msimge{width:15px;height:15px}
`;
  const st = document.createElement('style'); st.id = 'menu20'; st.textContent = css; document.head.appendChild(st);

  // ---------------- menu(): ust (liste üstü HTML) ve listeCls desteği ----------------
  const eskiMenu = window.menu || menu;
  const yeniMenu = function (sec, a2 = {}) {
    const p = eskiMenu(sec, a2);
    if (a2.panel && (a2.ust || a2.listeCls)) {
      const kap = document.getElementById('panel'), l = kap.querySelector('.mliste');
      if (l && a2.listeCls) l.classList.add(...a2.listeCls.split(' '));
      if (l && a2.ust) { const u = document.createElement('div'); u.className = 'anaUst'; u.innerHTML = a2.ust; kap.insertBefore(u, l); }
    }
    return p;
  };
  try { menu = yeniMenu; } catch (e) { }
  window.menu = yeniMenu;

  // ---------------- ana menü ----------------
  const metin = h => String(h || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const kisalt = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
  function unvan() {
    const r = O.rozet.length;
    return r >= 8 ? 'Diyarın Kahramanı' : r >= 6 ? 'Paşa Adayı' : r >= 4 ? 'Usta Kâşif' : r >= 2 ? 'Yol Eri' : r >= 1 ? 'Acemi Kâşif' : 'Yeni Yolcu';
  }
  function ustHTML() {
    const sure = Math.floor((O.sure || 0) / 60), def = Object.keys(O.yakalanan || {}).length, top = (typeof TUR_SIRA !== 'undefined' ? TUR_SIRA.length : 500);
    const kart = `<div class="oyKart"><div class="oyMuhur">${(O.isim || 'K')[0].toLocaleUpperCase('tr')}</div><div class="oyBil">
      <div class="oyAd">${O.isim}</div><div class="oyUnvan">${unvan()}</div>
      <div class="oyDeger"><span>🪙 ${O.para} akçe</span><span>🏅 ${O.rozet.length}/${ROZETLER.length}</span><span>📖 ${def}/${top}</span><span>⏳ ${Math.floor(sure / 60)}sa ${sure % 60}dk</span></div></div></div>`;
    const ty = [];
    for (let i = 0; i < 6; i++) {
      const m = O.takim[i];
      if (!m) { ty.push('<div class="ty bos"><small>—</small></div>'); continue; }
      const o = Math.max(0, m.hp / stat(m).hp);
      ty.push(`<div class="ty"><img src="${resimURL(m.tur)}" alt=""><i><b style="width:${o * 100}%;background:${hpRenk(o)}"></b></i><small>Sv.${m.lv}</small></div>`);
    }
    return kart + `<div class="oyTakim">${ty.join('')}</div>`;
  }
  function kart(k, renk, baslik, alt, cls = '') {
    return { html: `<span class="mad">${svg(k)}</span><span class="yz"><b>${baslik}</b>${alt ? `<small>${alt}</small>` : ''}</span>`, cls: 'anaK ' + cls, stil: `--k:${renk}` };
  }
  function namazAlt() {
    try { const d = vakitBilgi(); return `${VAKIT_EK[d.sonraki]} ${sureYaz(d.kalan)}`; } catch (e) { return 'Vakitler, cemaat'; }
  }
  function haritaAlt() { try { return HARITALAR[O.harita].ad || 'Bölge haritası'; } catch (e) { return 'Bölge haritası'; } }
  function cantaAlt() { const n = Object.keys(ESYA).reduce((t, id) => t + (O.canta[id] > 0 ? O.canta[id] : 0), 0); return `${n} eşya`; }

  window.anaMenu = async function anaMenu20() {
    let son = 0;
    while (true) {
      const yatayMi = innerWidth > innerHeight;
      const sec = [
        kart('takim', '#c8402e', 'Takım', `${O.takim.length} Ottomon`),
        kart('canta', '#9a6a2a', 'Çanta', cantaAlt()),
        kart('defter', '#1f8a8e', 'Ottomon Defteri', `${Object.keys(O.yakalanan || {}).length} kayıt`),
        kart('gorev', '#d8801e', 'Görev', kisalt(metin(typeof hedefMetni === 'function' ? hedefMetni() : ''), 26)),
        kart('harita', '#3a8a3e', 'Harita', haritaAlt()),
        kart('rozet', '#c8962a', 'Rozetler', `${O.rozet.length}/${ROZETLER.length} rozet`),
        kart('namaz', '#1e7a5a', 'Namaz', namazAlt()),
        kart('ayar', '#4a5a8a', 'Ayarlar', 'Ses, ekran, görünüm'),
        kart('kaydet', '#6a3a9a', 'Kaydet', 'İlerlemeni mühürle'),
        kart('yon', '#2a5ab8', yatayMi ? 'Dikey oyna' : 'Yatay oyna', 'Ekran yönü'),
        kart('cikis', '#2e3a6a', 'Ana Menü', 'Başlık ekranına dön'),
        kart('kapat', '#8a2a1a', 'Kapat', '', 'genis')
      ];
      const i = await menu(sec, { panel: true, sutun: yatayMi ? 4 : 2, baslik: 'Kâşif Defteri', ust: ustHTML(), listeCls: 'anaIzgara', baslangic: son });
      son = Math.max(0, i);
      if (i === 0) await takimEkrani();
      else if (i === 1) await cantaEkrani();
      else if (i === 2) await defterEkrani();
      else if (i === 3) await bilgi('🎯 Görev', `<b>Şu anki hedefin:</b><br><br>${hedefMetni()}`);
      else if (i === 4) await haritaEkrani();
      else if (i === 5) await rozetEkrani();
      else if (i === 6) await namazMenusu();
      else if (i === 7) await ayarEkrani();
      else if (i === 8) { kaydet(); bip(880); await say('Oyun kaydedildi!'); }
      else if (i === 9) { ayar.yon = yatayMi ? 'dikey' : 'yatay'; ayarKaydet(); yonUygula(); if (!(window.Android && Android.yonAyarla)) await say('Telefonunu yan çevir; oyun yatay düzene kendiliğinden geçer.'); }
      else if (i === 10) {
        const j = await menu(['💾 Kaydet ve ana menüye dön', '↩️ Vazgeç'], { sutun: 1, baslik: 'Oyunun kaydedilip başlık ekranına dönülecek.' });
        if (j !== 0) continue;
        kaydet(); bip(660); await perde(1, 300);
        window.ANA_MENUYE_DON = true; return;
      }
      else return;
    }
  };
  try { anaMenu = window.anaMenu; } catch (e) { }
})();
