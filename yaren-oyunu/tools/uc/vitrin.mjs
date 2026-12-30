// Vitrin sayfasını tek dosya olarak üretir: node tools/uc/vitrin.mjs [çıktı.html]   (küçük resimler: .cache/uc/<ad>.webp, yoksa önce tools/uc/kucuk.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { pack } from '../sdf.mjs';
import { guvenliAcici } from '../build-web.mjs';
const kok = path.resolve(import.meta.dirname, '../..'),
  out = path.resolve(process.argv[2] || path.join(kok, '.cache/uc/vitrin.html')),
  L = { kozkuzu: 'Közkuzu', suvan: 'Suvan', findicik: 'Fındıcık', anka: 'Zümrüdüanka', nevresik: 'Nevreşik' },
  b = await build({
    entryPoints: [path.join(kok, 'tools/uc/vitrin.js')],
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    target: ['chrome80', 'safari15'],
    legalComments: 'none',
    plugins: [guvenliAcici],
  }),
  eski = Buffer.from(pack(Object.keys(L).flatMap(a => JSON.parse(fs.readFileSync(`${kok}/.cache/yeni/${a}.json`)).filter(m => !m.name.includes('@'))))),
  kucuk = a => {
    const f = `${kok}/.cache/uc/${a}.webp`;
    return fs.existsSync(f) ? 'data:image/webp;base64,' + fs.readFileSync(f).toString('base64') : '';
  },
  h = fs
    .readFileSync(path.join(import.meta.dirname, 'vitrin.html'), 'utf8')
    .replace('<!--TURLER-->', () =>
      Object.entries(L)
        .map(([a, n]) => `<button type="button" data-ad="${a}" aria-pressed="false"><img src="${kucuk(a)}" alt="">${n}</button>`)
        .join(''),
    )
    .replace('<!--ESKILER-->', () => eski.toString('base64'))
    .replace('<!--KOD-->', () => b.outputFiles[0].text.replace(/<\/script/g, '<\\/script'));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, h);
console.log(out, (h.length / 1e6).toFixed(2) + ' MB', 'kod', (b.outputFiles[0].text.length / 1e3) | 0, 'KB · eski modeller', (eski.length / 1e3) | 0, 'KB');
