// Görüntü kalitesi: seçilen düzeyde ya da ölçülen hıza göre. Önce çözünürlük ince ince oynar, yetmezse düzey değişir.
import { Q, World } from './world/world.js';
import { SET, saveSettings } from './game/state.js';
import { G } from './core.js';
import { KARE } from './gfx/kare.js';
const L = [
    { grass: 0, shadow: 0, golge2: 0, golgeK: 0, dpr: 0.9, far: 0.8, golgeR: 20, depo: 1, parla: 0, tuy: 0 },
    { grass: 1, shadow: 0, golge2: 0, golgeK: 0, dpr: 1.1, far: 0.95, golgeR: 20, depo: 2, parla: 0, tuy: 0.45 },
    { grass: 2, shadow: 1024, golge2: 1024, golgeK: 0, dpr: 1.3, far: 1, golgeR: 22, depo: 3, parla: 0, tuy: 0.6 },
    { grass: 2, shadow: 1536, golge2: 1024, golgeK: 1, dpr: 1.65, far: 1, golgeR: 24, depo: 4, parla: 0, tuy: 0.8 },
    { grass: 3, shadow: 2048, golge2: 2048, golgeK: 2, dpr: 2, far: 1, golgeR: 26, depo: 4, parla: 1, tuy: 1 },
  ],
  TOP = L.length - 1,
  EN_AZ = 0.7; // çözünürlük çarpanı 0.7–1, 0.1 adımla
let lv = 3,
  yavas = 0,
  hizli = 0,
  sakin = 8, // yükseltmeden önce beklenen rahat ölçüm sayısı; boşa çıkan her denemede ikiye katlanır
  deneme = null, // son değişiklik: { ne, f } işe yarayıp yaramadığına bakılır
  kilit = 0; // düşürmek işe yaramıyor (ör. pil tasarrufunun 30 kare sınırı): bu oturumda dokunma
const put = i => {
  if (i !== lv) World.bosalt(); // saklanan bölgeler eski kaliteyle kurulmuştu
  lv = i;
  Object.assign(Q, L[i]);
  KARE.tuy = L[i].tuy; // tüy katmanlarının sıklığı
  KARE.kap = i < 2 || (navigator.deviceMemory || 4) < 3 ? 256 : 0; // canlı kaplamalarının boyu (0: tam)
  if (G.r) G.resize?.();
};
const olcek = k => {
  Q.olcek = Math.round(k * 10) / 10;
  G.resize?.();
};
const duzey = i => {
  SET.otoLv = i;
  put(i);
  saveSettings();
};
export function applyQuality() {
  const g = SET.grafik;
  yavas = hizli = kilit = 0;
  sakin = 8;
  deneme = null;
  Q.olcek = 1;
  put(g === 'az' ? 0 : g === 'orta' ? 2 : g === 'cok' ? TOP : Math.min(TOP, SET.otoLv ?? ((navigator.deviceMemory || 4) < 4 ? 2 : 3)));
}
/** ilk açılışta kenar yumuşatma: hafif düzeyde kapalı (çizici bir kez kurulur) */
export const yumusak = () => SET.grafik !== 'az' && !(SET.grafik === 'oto' && SET.otoLv === 0);
/** f: son ölçümün ortanca karesinden hız (kare/sn); js: karedeki iş süresi (ms). Tek tük takılmalar ortancayı oynatmaz. */
G.onfps = (f, js = 0) => {
  if (SET.grafik !== 'oto' || kilit) return;
  const h = SET.kare === 30 ? 30 : 60,
    az = f < h * 0.8,
    iyi = f > h * 0.94;
  if (deneme && ++deneme.n >= 2) {
    const d = deneme;
    deneme = null;
    if (d.ne === 'in') {
      // çözünürlüğü indirmek hızı hiç oynatmadıysa: ya ekran 30'a kilitli ya da yük işlemcide
      if (f < d.f * 1.06 && f > 27 && f < 33 && js < 14) {
        kilit = 1;
        olcek(1);
        return;
      }
    } else if (az) {
      // yükseltme fazla geldi: geri al, bir dahakine daha uzun bekle
      sakin = Math.min(120, sakin * 2);
      if (d.ne === 'duzey') {
        SET.otoT = lv - 1;
        duzey(lv - 1);
      } else olcek(Q.olcek - 0.1);
      yavas = hizli = 0;
      return;
    }
  }
  if (az) {
    hizli = 0;
    if (++yavas < 2) return;
    yavas = 0;
    const islemci = js > (1000 / h) * 0.7; // yük çizimde değil hesapta: çözünürlük kısmak işe yaramaz
    if (!islemci && Q.olcek > EN_AZ + 0.01) {
      deneme = { ne: 'in', f, n: 0 };
      olcek(Q.olcek - (f < h * 0.6 ? 0.2 : 0.1) < EN_AZ ? EN_AZ : Q.olcek - (f < h * 0.6 ? 0.2 : 0.1));
    } else if (lv > 0) {
      SET.otoT = lv - 1;
      Q.olcek = islemci ? Q.olcek : 0.9;
      duzey(lv - 1);
    }
  } else {
    yavas = 0;
    if (!iyi) return void (hizli = Math.max(0, hizli - 1));
    if (++hizli < sakin) return;
    hizli = 0;
    if (Q.olcek < 0.99) {
      deneme = { ne: 'boy', f, n: 0 };
      olcek(Q.olcek + 0.1);
    } else if (lv < Math.min(TOP, SET.otoT ?? TOP)) {
      deneme = { ne: 'duzey', f, n: 0 };
      Q.olcek = 0.9;
      duzey(lv + 1);
    }
  }
};
export const quality = () => lv;
