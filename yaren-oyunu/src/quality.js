// Görüntü kalitesi: seçilen ya da ölçülen hıza göre
import { Q } from './world/world.js';
import { SET, saveSettings } from './game/state.js';
import { G } from './core.js';
const L = [
    { grass: 1100, shadow: 0, dpr: 0.75 },
    { grass: 2200, shadow: 0, dpr: 1 },
    { grass: 4000, shadow: 1024, dpr: 1.25 },
    { grass: 6500, shadow: 1024, dpr: 1.6 },
    { grass: 9000, shadow: 1536, dpr: 2 },
  ],
  TOP = L.length - 1;
let lv = 3,
  slow = 0,
  fast = 0,
  was = 0,
  seen = 0;
const put = i => {
  lv = i;
  Object.assign(Q, L[i]);
  if (G.r) {
    G.r.shadowMap.enabled = Q.shadow > 0;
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
