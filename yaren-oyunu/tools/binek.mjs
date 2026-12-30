// Binek ölçüleri: pişmiş modellerin sırtını ölçer → src/data/binek.js   (node tools/binek.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { SPECIES } from '../src/data/species.js';
import { SOY } from '../src/data/evrim.js';
const root = path.resolve(import.meta.dirname, '..');
/** tür: 'kara' yürür, 'su' yalnız suda, 'hava' süzülür. İkinci değer sırt düz değilse elle verilen oturma z'si (model birimi) */
const L = {
  kara: 'yilkihan taycik kervansah devecan buzboga mamudev kayakangal volkoc mandabas merkebey kilimbaga tasaslan alaguz ayulu boynuzbey yabandom karapars sahvan porsukaga kaplanur cemresu cemretoprak enginarslan pansihan tespihan devrantas yaylinek tulumbey egreltan yedibas zumrutay',
  su: 'umbalina vatozhan karetta kopuksah vangol yunusay orkahan burgubal',
  hava: 'tulpar cemreyel uckilim kartalhan leyleka kartaslan imbathan',
};
// [z, y, ölçek]: sırtında kubbe, billur, çardak taşıyanların oturma yeri
const ELLE = { tugrulhan: [-0.2, 1.14], imbatulu: [-0.35, 1.72], mamuthan: [0.5, 1.92], cemrebahar: [0.06, 1.45], kilimdag: [0.36, 1.2], herekehan: [-0.16, 0.88, 1.08] };
/** binilebilen türün evrilmiş hâllerine de binilir; sırtı buna elvermeyenler */
const OLMAZ = new Set(['nuktehan', 'carkidevran']);
for (const t in L) {
  const S = new Set(L[t].split(' '));
  for (const [z] of SOY) {
    const q = z.split(' '),
      i = q.findIndex(id => S.has(id));
    if (i >= 0) for (const id of q.slice(i + 1)) if (!OLMAZ.has(id)) S.add(id);
  }
  L[t] = [...S].join(' ');
}
const oku = id => ['.cache/yeni', '.cache/models'].map(k => path.join(root, k, id + '.json')).find(f => fs.existsSync(f));
/** pişmiş modelden oturma yeri: yukarıdan indirilen ışınla sırt çizgisi; boyun ile kuyruk arasındaki en alçak düzlük */
export function olc(id) {
  const m = [JSON.parse(fs.readFileSync(oku(id)))].flat()[0],
    { pos: p, idx: T } = m,
    H = m.pos.reduce((a, y, i) => (i % 3 === 1 ? Math.max(a, y) : a), 0),
    kemik = n => m.bones.find(b => b.name === n)?.pos,
    yurur = /quad|bird|hop/.test(m.meta.plan), // yürüyenlerde baş sırttan sayılmaz; balık ve süzülende baş gövdenin kendisidir
    dis = new Set(m.bones.map((b, i) => ((yurur ? /^(head|neck2|ear|wing|arm|tail2|tail3|trunk)/ : /^(ear|wing|arm|trunk)/).test(b.name) ? i : -1))),
    z0 = (kemik('hips') || kemik('root'))[2],
    z1 = (kemik('chest') || kemik('hips') || kemik('root'))[2],
    dz = Math.max(0.12, z1 - z0);
  const isin = (x, z) => {
    let en = -9;
    for (let i = 0; i < T.length; i += 3) {
      const [a, b, c] = [T[i], T[i + 1], T[i + 2]];
      if (dis.has(m.si[a * 4])) continue;
      const ax = p[a * 3] - x,
        az = p[a * 3 + 2] - z,
        bx = p[b * 3] - x,
        bz = p[b * 3 + 2] - z,
        cx = p[c * 3] - x,
        cz = p[c * 3 + 2] - z,
        A = bx * cz - cx * bz,
        B = cx * az - ax * cz,
        C = ax * bz - bx * az,
        t = A + B + C;
      if (Math.abs(t) < 1e-9 || !((A >= 0 && B >= 0 && C >= 0) || (A <= 0 && B <= 0 && C <= 0))) continue;
      en = Math.max(en, (A * p[a * 3 + 1] + B * p[b * 3 + 1] + C * p[c * 3 + 1]) / t);
    }
    return en;
  };
  const ust = z => Math.max(...[-0.05, 0.003, 0.05].map(x => isin(x, z)));
  if (ELLE[id]) return { y: +(ELLE[id][1] / H).toFixed(3), z: +(ELLE[id][0] / H).toFixed(3), H, sirt: ELLE[id][1], s: ELLE[id][2] };
  let z;
  {
    let en = 99;
    for (let q = z0 - dz * 0.2; q <= z1 + 0.001; q += 0.02) {
      const y = ust(q),
        c = Math.max(y, ust(q - 0.08), ust(q + 0.08)) + Math.abs(q - (z0 + z1) / 2) * 0.7;
      if (y > 0 && c < en) {
        en = c;
        z = q;
      }
    }
  }
  return { y: +(ust(z) / H).toFixed(3), z: +(z / H).toFixed(3), H, sirt: ust(z) };
}
if (process.argv[1] === import.meta.filename) {
  const out = [];
  for (const [tur, s] of Object.entries(L))
    for (const id of s.split(' ')) {
      if (!SPECIES[id]) throw Error('tür yok ' + id);
      const o = olc(id),
        s = o.s || +Math.min(1.7, Math.max(0.8, 0.82 / o.sirt)).toFixed(2);
      out.push(`  ${id}: { y: ${o.y}, z: ${o.z}, s: ${s}, tur: '${tur}' },`);
      console.log(id.padEnd(12), tur.padEnd(5), 'boy', o.H.toFixed(2), 'sırt', o.sirt.toFixed(2), 'z', o.z, 's', s);
    }
  fs.writeFileSync(
    path.join(root, 'src/data/binek.js'),
    `// tools/binek.mjs üretir (modellerden ölçülür). Sırtına binilebilen ottomonlar.
// y: sırtın yüksekliği / modelin boyu (Actor.height), z: oturma yerinin ileri kayması / boy, s: insana göre önerilen ölçek (sırt ~0.82 birim)
// tur: 'kara' yürür, 'su' yalnız suda, 'hava' süzülür. Oturma noktası (dünya): a.height * s * y yukarı, a.height * s * z ileri.
export const BINEK = {\n${out.join('\n')}\n};\nexport const binekMi = id => !!BINEK[id];\n`,
  );
  console.log(out.length, 'binek');
}
