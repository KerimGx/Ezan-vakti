// Etkinlik alanları: haritada görünmeyen küçük düzlükler (kartopu, kovalamaca, halay meydanı)
import { ZONES } from '../../world/zones.js';
import { ss } from '../../world/kit.js';
import { F } from '../field.js';
export const DUZ = 0.5;
/** gizli bölge kur: yari [x, z] düzlüğün yarı boyu; kur(W) süsler */
export function alan(id, o) {
  const [ax, az] = o.yari,
    kis = o.kis;
  Object.defineProperty(ZONES, id, {
    enumerable: false,
    value: {
      id,
      name: o.n,
      sub: o.alt || '',
      size: 60,
      music: o.mus,
      amb: o.amb || 'ruzgar',
      arena: 'ova',
      gizli: 1,
      alcak: 1,
      aydin: 1,
      lvA: [40, 60],
      spawn: { x: 0, z: az - 2, ry: Math.PI },
      flowers: o.cicek || ['#ffffff', '#ffd15c', '#ff8fb8'],
      grassH: o.ot ?? 0,
      lamp: 0,
      water: null,
      snow: kis,
      flats: [],
      paths: [],
      exits: [],
      entry: {},
      h: (x, z) => DUZ + ss(0, 7, Math.max(Math.abs(x) - ax - 1.6, (Math.abs(z) - az - 1.6) * 0.9)) * (o.tepe ?? 3.2),
      pal: o.pal,
      light: o.light,
      sky: o.sky,
      fog: o.fog,
      mount: o.mount,
      ...(o.ek || {}),
      build(W) {
        /* görünmez sınır */ for (const s of [-1, 1]) {
          W.boxes.push({ x: s * (ax + 0.6), z: 0, w: 0.5, d: az + 1.2, c: 1, s: 0 });
          W.boxes.push({ x: 0, z: s * (az + 0.6), w: ax + 1.2, d: 0.5, c: 1, s: 0 });
        }
        o.kur(W);
      },
    },
  });
}
/** oyun sırasında açılıp kapanan engeller: çarpışma ızgarası yeniden kurulur (sayı aynı kalsa bile) */
export const kutuKoy = b => {
  if (!F.W.boxes.includes(b)) F.W.boxes.push(b);
  F.W.izs = -1;
};
export const kutuAl = b => {
  const i = F.W.boxes.indexOf(b);
  if (i >= 0) F.W.boxes.splice(i, 1);
  F.W.izs = -1;
};
