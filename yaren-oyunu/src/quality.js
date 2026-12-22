// Görüntü kalitesi: seçilen ya da ölçülen hıza göre
import { Q } from './world/world.js'; import { SET, saveSettings } from './game/state.js'; import { G } from './core.js';
const L = [{ grass: 2200, shadow: 0, dpr: 1 }, { grass: 4000, shadow: 1024, dpr: 1.25 }, { grass: 6500, shadow: 1024, dpr: 1.6 }, { grass: 9000, shadow: 1536, dpr: 2 }]; let lv = 2, slow = 0, fast = 0;
const put = i => { lv = i; Object.assign(Q, L[i]); if (G.r) { G.r.shadowMap.enabled = Q.shadow > 0; G.resize?.(); G.onq?.(); } };
export function applyQuality() { const g = SET.grafik; put(g === 'az' ? 0 : g === 'orta' ? 1 : g === 'cok' ? 3 : SET.otoLv ?? 2); }
G.onfps = f => { if (SET.grafik !== 'oto') return; if (f < 38) { fast = 0; if (++slow >= 3 && lv > 0) { slow = 0; SET.otoLv = lv - 1; SET.otoK = 1; put(lv - 1); saveSettings(); } } else { slow = 0; if (f > 57 && lv < 3 && !SET.otoK) { if (++fast >= 14) { fast = 0; SET.otoLv = lv + 1; put(lv + 1); saveSettings(); } } else fast = 0; } };
export const quality = () => lv;
