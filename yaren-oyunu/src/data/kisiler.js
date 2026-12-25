// Anılarda ve İkinci Kitap'ta konuşan kişiler (P tablosuna eklenir)
import { P } from './story.js';
Object.assign(P, {
  nurana: { n: 'Nur Ana', m: 'nurana', pt: 0.9 },
  nuric: { n: 'Genç Nuri', m: 'nuric', pt: 1 },
  gecec: { n: 'Küçük Gece', m: 'gecec', pt: 1.35 },
  vefac: { n: '???', m: 'vefac', pt: 1.4, sil: 1 },
  vefa: { n: 'Vefa', m: 'vefa', pt: 0.78 },
  beste: { n: 'Beste', m: 'beste', pt: 1.2 },
  halit: { n: 'Usta Halit', m: 'halit', pt: 0.72 },
  gokce: { n: 'Tulumcu Gökçe', m: 'gokce', pt: 1.1 },
  bekir: { n: 'Kervancı Bekir', m: 'mkkervan', pt: 0.8 },
});
Object.assign(P, {
  kurum: { n: 'Kurum', m: 'golge', pt: 0.72 },
  is: { n: 'İs', m: 'golge', pt: 1.25 },
  duman: { n: 'Duman', m: 'golge', pt: 0.95 },
});
