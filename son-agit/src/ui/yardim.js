// Ortak arayüz yardımcıları: ikon, eşya metni, fiyat
import { RARITY, SLOT_NAME, AFFIX_BY, STAT_NAME, LEGEND, SETS_ITEM, GEMS, GEM_TIER, gemValue, MATS, TIER_LVL } from '../data/esyalar.js';
import { itemBase, baseName } from '../sim/esya.js';
import { ikonAdi } from '../render/gorunum.js';
export const IK = { L: {} }; export const ikon = (ad, c = '') => { const i = IK.L[ad] ?? 0; return `<i class="ik ${c}" style="background-position:${(i % 13) / 12 * 100}% ${Math.floor(i / 13) / 12 * 100}%"></i>`; };
export const sayi = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',') + ' Mn' : n >= 1e4 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace('.', ',') + ' B' : Math.round(n).toLocaleString('tr-TR'); export const vir = (v, d = 0) => (+v).toFixed(d).replace('.', ',').replace(/,0$/, '');
export const esyaIkon = it => ikon(ikonAdi(it)); export const tasIkon = g => ikon('t_' + g.g); export const matIkon = m => ikon({ akce: 'm_akce', kul: 'm_kul', cevher: 'm_cevher', gozyasi: 'm_goz', ruh: 'm_ruh' }[m]);
export const fiyat = (c, A) => Object.entries(c).filter(([, v]) => v).map(([k, v]) => { const var_ = k === 'akce' ? A.akce : k === 'ruh' ? A.ruh : A.mats[k]; return `<span class="fy ${var_ < v ? 'yok' : ''}">${matIkon(k)}${sayi(v)}</span>`; }).join('') || '<span class="fy">Bedava</span>';
export const hucre = (it, e, o = {}) => it ? `<div class="hc r${it.rar} ${o.c || ''}" data-e="${e}">${esyaIkon(it)}${it.up ? `<b class="up">+${it.up}</b>` : ''}${it.sock?.length ? `<span class="yv">${it.sock.map(g => `<u ${g ? `style="background:${GEMS[g.g].color}"` : ''}></u>`).join('')}</span>` : ''}${o.ok > 0 ? '<em class="iyi">▲</em>' : ''}${it.nw ? '<s></s>' : ''}${it.kt ? '<em class="kt">♦</em>' : ''}</div>` : `<div class="hc bos ${o.c || ''}" data-e="${e}">${o.ad ? `<small>${o.ad}</small>` : ''}</div>`;
const BN = { min: '', dmgp: 'Hasar', kaynr: 'Kaynak Kazancı', direnc: 'Tüm Direnç', zirh: 'Zırh' };
export function esyaMetin(it, h, acc, cmp) { // ayrıntı kartı
  const b = itemBase(it), am = 1 + it.up * .025, R = RARITY[it.rar]; let s = `<div class="em r${it.rar}"><div class="eb"><div class="hc r${it.rar}">${esyaIkon(it)}</div><div><h4 style="color:${R.color}">${it.nm}${it.up ? ` <b>+${it.up}</b>` : ''}</h4><p>${R.name} ${it.s === 'silah' ? ({ kilic: 'Ağır Kılıç', hancer: 'Çift Hançer', asa: 'Asa' })[it.w] : SLOT_NAME[it.s] || it.s} · Güç ${it.lvl}${it.nm !== baseName(it) && (it.leg || it.set) ? '' : ''}</p></div></div><ul>`;
  if (it.s === 'silah') s += `<li class="tb">${b.min}–${b.max} Hasar</li>`; else for (const k in b) s += `<li class="tb">${k === 'dmgp' || k === 'kaynr' ? '+%' : '+'}${vir(b[k], 1)} ${BN[k] || STAT_NAME[k]}</li>`;
  it.aff.forEach(([id, v], i) => { const a = AFFIX_BY[id]; s += `<li class="${it.rri === i ? 'rr' : ''}">${a.txt.replace('{v}', vir(v * am, a.dec || (v * am < 10 ? 1 : 0)))}</li>`; });
  it.sock.forEach(g => { if (g) { const [st, v] = gemValue(g.g, it.s, g.t); s += `<li class="ts" style="color:${GEMS[g.g].color}">${tasIkon(g)}${GEM_TIER[g.t]} ${GEMS[g.g].name}: +${vir(v, 1)} ${STAT_NAME[st]}</li>`; } else s += '<li class="ts bosy">◇ Boş taş yuvası</li>'; });
  s += '</ul>'; if (it.leg) { const L = LEGEND[it.leg]; s += `<p class="lg">${L.desc}</p><p class="fl">${L.fl}</p>`; }
  if (it.set) { const S = SETS_ITEM[it.set], n = h ? new Set(Object.values(h.eq).filter(x => x && x.set === it.set).map(x => x.s)).size : 0; s += `<p class="st">${S.name} (${n}/5)</p>` + [2, 3, 5].map(k => `<p class="sb ${n >= k ? 'ac' : ''}">(${k}) ${S.bonus[k].desc}</p>`).join(''); }
  if (cmp) s += `<div class="kr"><span class="${cmp.dp >= 0 ? 'art' : 'az'}">${cmp.dp >= 0 ? '▲' : '▼'} Güç ${cmp.dp >= 0 ? '+' : ''}${sayi(cmp.dp)}</span><span class="${cmp.dt >= 0 ? 'art' : 'az'}">${cmp.dt >= 0 ? '▲' : '▼'} Dayanıklılık ${cmp.dt >= 0 ? '+' : ''}${sayi(cmp.dt)}</span></div>`;
  return s + '</div>';
}
export const desc = (t, r) => t.replace(/\{([\d.]+)\}/g, (_, v) => vir(v * r, 1)); export const zamanY = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} sa ${m} dk` : `${m} dk`; };
export { MATS, GEMS, GEM_TIER, RARITY, SLOT_NAME, STAT_NAME, LEGEND, SETS_ITEM };
