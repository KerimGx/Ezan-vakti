// Yeni diyarların yerlileri: köylüler, esnaf ve kısa sohbetler. Hikâye kişileri başka dosyada aynı STORY kayıtlarına eklenir
import { STORY } from './story.js';
import { ZONES } from '../world/zones.js';
for (const z of ['ada', 'derin', 'yayla', 'kaf', 'yol_ada', 'yol_derin', 'yol_yayla', 'yol_kaf', 'gz_sarnic', 'gz_kovuk', 'gz_ayna'])
  if (ZONES[z]) STORY[z] = STORY[z] || { npc: [], obj: [] };
