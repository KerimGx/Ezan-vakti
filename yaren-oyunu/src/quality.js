// Görüntü kalitesi: seçilen ya da ölçülen hıza göre
import { Q, World } from './world/world.js';
import { SET, saveSettings } from './game/state.js';
import { G } from './core.js';
const L = [
    { grass: 0, shadow: 0, dpr: 0.75, far: 0.85, golgeR: 20, depo: 1 },
    { grass: 1, shadow: 0, dpr: 1, far: 1, golgeR: 20, depo: 2 },
    { grass: 2, shadow: 1024, dpr: 1.25, far: 1, golgeR: 22, depo: 3 },
    { grass: 2, shadow: 1024, dpr: 1.6, far: 1, golgeR: 24, depo: 4 },
    { grass: 3, shadow: 1536, dpr: 2, far: 1, golgeR: 26, depo: 4 },
  ],
  TOP = L.length - 1;
let lv = 3,
  slow = 0,
  fast = 0,
  was = 0,
  seen = 0;
const put = i => {
  if (i !== lv) World.bosalt(); // saklanan bölgeler eski kaliteyle kurulmuştu
  lv = i;
  Object.assign(Q, L[i]);
  if (G.r) {
    G.resize?.();
    G.onq?.();
  }
};
const set = i => {
  SET.otoLv = i;
  put(i);
  saveSettings();
};
export function applyQuality() {
  const g = SET.grafik;
  put(g === 'az' ? 1 : g === 'orta' ? 2 : g === 'cok' ? 4 : (SET.otoLv ?? 3));
}
G.onfps = f => {
  if (SET.grafik !== 'oto') return;
  // düşürmek işe yaramadıysa (ör. pil tasarrufunun 30 kare sınırı) eski düzeye dön ve orada kal
  if (was) {
    if (++seen < 3) return;
    const ok = f > was * 1.07;
    was = 0;
    if (!ok && f > 26) {
      SET.otoS = 1;
      set(Math.min(TOP, lv + 1));
      return;
    }
  }
  if (f < 38) {
    fast = 0;
    if (!SET.otoS && ++slow >= 3 && lv > 0) {
      slow = seen = 0;
      was = f;
      SET.otoK = 1;
      set(lv - 1);
    }
  } else {
    slow = 0;
    if (f > 57 && lv < TOP && !SET.otoK) {
      if (++fast >= 14) {
        fast = 0;
        set(lv + 1);
      }
    } else fast = 0;
  }
};
export const quality = () => lv;
