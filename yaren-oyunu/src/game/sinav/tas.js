// Sınav Taşı: feneri yanmış kulenin dibinde durur; sınav yeniden oynanır, eksik yıldızlar toplanır
import { eklenti } from '../eklenti.js';
import { fl } from '../state.js';
import { sfx } from '../../audio.js';
import { ask, say } from '../../ui/hud.js';
import { F } from '../field.js';
import { G } from '../../core.js';
import { glowSprite } from '../../gfx/fx.js';
import { Geo } from '../../world/kit.js';
import { SINAV, TAS, sinavKayit, sinavOyna, sinavYildiz, sureYaz } from './cekirdek.js';
import { tasBagla } from './toren.js';
import { yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos;
const tasGeo = () => {
  const g = new Geo().blob(0, 0.2, 0, [0.62, 0.34, 0.52], '#a79fb4', { c2: '#6f6680', flat: 1, seed: 4, seg: 9 });
  g.blob(0, 0.86, 0, [0.4, 0.66, 0.2], '#c9c1d6', { c2: '#8f86a4', flat: 1, seed: 9, seg: 10 });
  for (let i = 0; i < 3; i++) g.blob((i - 1) * 0.19, 0.98 + (i === 1 ? 0.12 : 0), 0.2, 0.075, '#ffd76f', { em: 1, seg: 6, am: 0 });
  return g;
};
const bul = z => Object.values(SINAV).find(t => t.z === z);
export function tasKur(F) {
  const t = bul(F.zone),
    W = F.W;
  if (!t || F.sinavTas || !fl(t.f)) return;
  const T = W.Z.tower;
  let x, z;
  if (t.tas) [x, z] = t.tas;
  else {
    const a = Math.atan2(-T.x, -T.z + 3) + 0.55,
      d = (T.r || 1.7) * 1.6 + 1.6;
    [x, z] = yakinYer(W, T.x + S(a) * d, T.z + C(a) * d, 0.8);
  }
  const m = W.mesh(tasGeo(), x, W.height(x, z), z),
    g = glowSprite('#ffd76f', 1.7);
  m.rotation.y = T ? Math.atan2(x - T.x, z - T.z) : 0;
  g.position.y = 1;
  g.material.opacity = 0.4;
  m.add(g);
  F.sinavTas = { t, x, z, m, g, col: W.collide(x, z, 0.5) };
}
const YAZ = ['Bir', 'İki', 'Üç'];
TAS.konus = async t => {
  const k = sinavKayit(t.f);
  sfx('isilti');
  await say(null, `Sınav Taşı: "${t.ad}". ` + (k.y ? `${YAZ[k.y - 1]} yıldızın var${k.t ? `, en iyi süren ${sureYaz(k.t)}` : ''}.` : 'Bu sınavı henüz oynamadın.'));
  if (k.y >= 3) await say(null, `Bütün yıldızlar parlıyor. Topladığın sınav yıldızı: ${sinavYildiz()}.`);
  if ((await ask(['Sınavı oyna', 'Vazgeç'])) !== 0) return;
  await sinavOyna(t.f, { tekrar: 1 });
};
eklenti({
  kur: F => {
    F.sinavTas = null;
    tasKur(F);
  },
  sil: F => {
    F.sinavTas = null;
  },
  kare: F => {
    if (F.sinavTas) F.sinavTas.g.material.opacity = 0.36 + S(G.t * 2.4) * 0.12;
  },
  yenile: F => tasKur(F),
});
tasBagla(tasKur);
