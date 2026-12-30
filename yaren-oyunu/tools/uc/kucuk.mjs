// Vitrinin küçük resimleri: node tools/uc/kucuk.mjs → .cache/uc/<ad>.webp
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { build } from 'esbuild';
import { serve } from '../dev/serve.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'),
  kok = path.resolve(import.meta.dirname, '../..'),
  L = {
    kozkuzu: { fon: '#f4b98d', uz: 1.85, y: 0.8, yon: 0.4 },
    suvan: { fon: '#a4dcec', uz: 1.7, y: 0.74, yon: 0.4 },
    findicik: { fon: '#d3dfa0', uz: 1.75, y: 0.72, yon: 0.4 },
    anka: { fon: '#f5d9c6', uz: 1.6, y: 1.09, yon: 0.6 },
    nevresik: { fon: '#4c5a94', uz: 1.75, y: 0.7, yon: 0.35 },
  },
  b = await build({ entryPoints: [path.join(kok, 'tools/uc/foto.js')], bundle: true, write: false, format: 'iife', logLevel: 'error' }),
  s = await serve(kok),
  br = await chromium.launch(),
  p = await br.newPage();
await p.goto(`http://localhost:${s.address().port}/`);
await p.addScriptTag({ content: b.outputFiles[0].text });
fs.mkdirSync(kok + '/.cache/uc', { recursive: true });
for (const [ad, o] of Object.entries(L)) {
  const u = await p.evaluate(
    async ([ad, o]) => {
      const i = new Image();
      i.src = cek(ad, { ...o, boy: [480, 480], eg: 0.1 }).u;
      await i.decode();
      const c = document.createElement('canvas');
      c.width = c.height = 144;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(i, 0, 0, 144, 144);
      return c.toDataURL('image/webp', 0.86);
    },
    [ad, o],
  );
  fs.writeFileSync(`${kok}/.cache/uc/${ad}.webp`, Buffer.from(u.split(',')[1], 'base64'));
}
await br.close();
process.exit(0);
