// Resimli diyar haritası
import { ZONES, YOL_IDS } from '../world/zones.js';
import { fl } from '../game/state.js';
export const MP = {
  koy: [150, 318],
  ova: [350, 318],
  teras: [300, 152],
  vadi: [572, 330],
  magara: [614, 200],
  doruk: [712, 108],
  kale: [866, 82],
  liman: [142, 462],
  orman: [352, 466],
  bozkir: [556, 468],
  mekke: [868, 420],
  ada: [150, 600],
  derin: [420, 600],
  yayla: [660, 600],
  kaf: [880, 600],
};
export const ORDER = ['koy', 'ova', 'teras', 'vadi', 'magara', 'doruk', 'kale', 'liman', 'orman', 'bozkir', 'mekke', 'ada', 'derin', 'yayla', 'kaf'];
const T = {
  koy: ['#a9d57f', '#7fb35e'],
  ova: ['#bfe07f', '#e2574c'],
  teras: ['#eef4f2', '#5fd0dc'],
  vadi: ['#f0c79a', '#d9905f'],
  magara: ['#a596dd', '#6a56b0'],
  doruk: ['#f4fbff', '#a9cdea'],
  kale: ['#a295bd', '#574a78'],
  liman: ['#ffe2ac', '#3f7fc0'],
  orman: ['#7fbf72', '#3f7f46'],
  bozkir: ['#fbe6cf', '#c0603f'],
  mekke: ['#fff3cf', '#c8922e'],
  ada: ['#fdfaf0', '#2f7fc0'],
  derin: ['#e2bd8c', '#a8704a'],
  yayla: ['#a8dc84', '#7a5a44'],
  kaf: ['#7fdcb8', '#2f8f86'],
};
const lamp = on =>
  `<g transform="translate(0,-44)"><path d="M-9 18h18l3 26h-24z" fill="#fff4dc" stroke="#4b3a63" stroke-width="3"/><path d="M-12 18h24l-4-14h-16z" fill="${on ? '#ffd15c' : '#8b80a3'}" stroke="#4b3a63" stroke-width="3"/><path d="M-14 5L0-9 14 5z" fill="${on ? '#e2574c' : '#75698f'}" stroke="#4b3a63" stroke-width="3" stroke-linejoin="round"/>${on ? '<circle r="30" cy="11" fill="#ffe08a" opacity=".28"/><circle r="17" cy="11" fill="#fff2b8" opacity=".45"/>' : ''}</g>`;
const ART = {
  koy: '<g stroke="#4b3a63" stroke-width="2.500" stroke-linejoin="round"><path d="M-58 6v-22h28V6z" fill="#fff4dc"/><path d="M-62-15l18-16 18 16z" fill="#e2574c"/><path d="M30 14v-18h24v18z" fill="#fbe3c2"/><path d="M26-3l16-15 16 15z" fill="#d9674c"/></g>',
  ova: '<g stroke="#4b3a63" stroke-width="2.500"><path d="M-62 10l4-30h12l4 30z" fill="#fff4dc"/><path d="M-52-24l-22-14M-52-24l14-22M-52-24l22 14M-52-24l-14 22" stroke-width="4"/></g><g fill="#e2574c"><circle cx="38" cy="8" r="5"/><circle cx="54" cy="0" r="5"/><circle cx="50" cy="16" r="5"/><circle cx="30" cy="20" r="4"/></g>',
  teras:
    '<g stroke="#8fb9c0" stroke-width="2.500"><ellipse cx="-46" cy="-6" rx="22" ry="9" fill="#5fd0dc"/><ellipse cx="-56" cy="10" rx="24" ry="9" fill="#7fe0e6"/><ellipse cx="44" cy="8" rx="24" ry="9" fill="#5fd0dc"/><ellipse cx="54" cy="-8" rx="18" ry="7" fill="#7fe0e6"/></g>',
  vadi: '<g stroke="#7a4a3a" stroke-width="2.500" stroke-linejoin="round"><path d="M-66 14l8-38 8 38z" fill="#fbe0bd"/><path d="M-48 16l10-50 10 50z" fill="#f4cfa3"/><path d="M34 14l9-42 9 42z" fill="#fbe0bd"/><path d="M-63-14l5-12 5 12zM-44-22l6-14 6 14zM38-18l5-12 5 12z" fill="#b5654a"/></g><g transform="translate(66,-44)"><path d="M-12 0a12 12 0 1 1 24 0c0 8-8 12-9 16h-6c-1-4-9-8-9-16z" fill="#ff6b5e" stroke="#4b3a63" stroke-width="2.500"/><rect x="-4" y="19" width="8" height="6" fill="#a8703f"/></g>',
  magara:
    '<g stroke="#3d2f70" stroke-width="2.500" stroke-linejoin="round"><path d="M-58 12l6-26 8 8 4 18z" fill="#6fe8ff"/><path d="M-40 14l8-34 10 34z" fill="#ff8fd0"/><path d="M28 14l8-30 10 30z" fill="#9dffcf"/><path d="M44 14l6-20 9 20z" fill="#b98cff"/></g>',
  doruk:
    '<g stroke="#5f86ad" stroke-width="2.500" stroke-linejoin="round"><path d="M-78 16l26-50 26 50z" fill="#c4dcf0"/><path d="M-62-14l10-20 10 20-6 5-4-6-5 6z" fill="#fff"/><path d="M22 16l24-44 24 44z" fill="#b4d2ec"/><path d="M37-12l9-16 9 16-5 4-4-5-4 5z" fill="#fff"/></g>',
  kale: '<g stroke="#2f2450" stroke-width="2.500" stroke-linejoin="round"><path d="M-52 14v-34h10v8h8v-8h10v34z" fill="#7d6fa0"/><path d="M-56-20l9-16 9 16zM-38-20l9-16 9 16z" fill="#574a78"/><path d="M26 14v-30h22v30z" fill="#7d6fa0"/><path d="M22-16l15-20 15 20z" fill="#574a78"/></g>',
  liman:
    '<g stroke="#4b3a63" stroke-width="2.500" stroke-linejoin="round"><path d="M-70 4h34l-7 13h-21z" fill="#a8623f"/><path d="M-54 3v-34l20 27z" fill="#fff"/><path d="M-58 3v-26l-13 23z" fill="#e2574c"/><path d="M32 12v-20h28v20z" fill="#fff4dc"/><path d="M28-7l18-15 18 15z" fill="#3f7fc0"/></g><path d="M-74 22q7-6 14 0t14 0 14 0M30 22q7-6 14 0t14 0" fill="none" stroke="#3f9fc0" stroke-width="3" stroke-linecap="round"/>',
  orman:
    '<g stroke="#2f4a34" stroke-width="2.500" stroke-linejoin="round"><path d="M-56 16v-12" stroke-width="6"/><circle cx="-56" cy="-12" r="18" fill="#5fa860"/><path d="M-28 16l-13 0 13-36 13 36z" fill="#3f8f5a"/><path d="M52 16v-14" stroke-width="6"/><circle cx="52" cy="-14" r="19" fill="#6fb45a"/><path d="M27 16v-9h6v9z" fill="#fff4dc"/><path d="M18 8a12 12 0 0 1 24 0z" fill="#e2574c"/></g>',
  bozkir:
    '<g stroke="#7a4a3a" stroke-width="2.500" stroke-linejoin="round"><path d="M-72 14v-22h40v22z" fill="#e0bd8a"/><path d="M-76 14v-30h9v30zM-37 14v-30h9v30z" fill="#d6a870"/><path d="M-57 14v-10a5 5 0 0 1 10 0v10z" fill="#8a4f38"/><path d="M34 14c-3-10-2-26 10-28s15 16 12 28z" fill="#cbb49a"/><path d="M40-2h4M48-2h4M43 6h6" stroke-width="2"/></g><ellipse cx="16" cy="20" rx="24" ry="6" fill="#ffdfe2" stroke="#e8b8bc" stroke-width="2"/>',
  mekke:
    '<g stroke="#6a5030" stroke-width="2.500" stroke-linejoin="round"><path d="M-74 14v-44l4-9 4 9v44zM66 14v-44l4-9 4 9v44z" fill="#fff7e6"/><path d="M-64 14v-15h128v15z" fill="#f3e2c0"/><path d="M-54 14v-7a4 4 0 0 1 8 0v7M46 14v-7a4 4 0 0 1 8 0v7" fill="#c9a96f"/><path d="M-24 20v-42l22-7 24 7v42l-24 7z" fill="#241f2c"/><path d="M-2-29v56" stroke="#4a4258" stroke-width="1.500"/><path d="M-24-10l22-6 24 6v7l-24-6-22 6z" fill="#f0c04a" stroke="none"/></g>',
};
/** yolun haritadaki eğrisi: t 0 (a) → 1 (b) */
const orta = id => {
    const [a, b] = ZONES[id].yol,
      A = MP[a],
      B = MP[b];
    return [(A[0] + B[0]) / 2 + 14, (A[1] + B[1]) / 2 + 20];
  },
  egri = (id, t) => {
    const [a, b] = ZONES[id].yol,
      A = MP[a],
      B = MP[b],
      M = orta(id),
      k = 1 - t;
    return [0, 1].map(i => k * k * A[i] + 2 * k * t * M[i] + t * t * B[i]);
  };
/** oyuncunun haritadaki yeri (yoldaysa yol üstündeki oranı) */
export const pin = (id, p) => {
  const Y = ZONES[id]?.Y;
  if (!Y) return MP[id] || MP.koy;
  const [u] = Y.t(p.x, p.z),
    N = ZONES[id].size;
  return egri(id, 0.24 + 0.52 * Math.max(0, Math.min(1, u / N + 0.5)));
};
/** görev iğneleri: [{ z, n (kaç görev), iz (izlenen) }] */
const igneler = L =>
  (L || [])
    .filter(q => MP[q.z])
    .map(
      q =>
        `<g transform="translate(${MP[q.z][0] + 66},${MP[q.z][1] - 34})"><path d="M0 17C-15-2-14-20 0-20S15-2 0 17z" fill="${q.iz ? '#ffc53d' : '#1fa8a0'}" stroke="#fff" stroke-width="3"/><text y="2" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="17" fill="#fff">${q.iz && q.n < 2 ? '!' : q.n}</text></g>`,
    )
    .join('');
export function mapSvg(cur, sel, target, yer = MP[cur], es = null, igne = null) {
  const lit = z => (ZONES[z].aydin ? true : z === 'koy' ? !!fl('son') : !!fl(ZONES[z].lit)),
    seen = z => !!fl('v_' + z);
  return `<svg viewBox="0 0 1000 670" preserveAspectRatio="xMidYMid meet"><defs><pattern id="wv" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M6 14q7-7 14 0t14 0" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/></pattern><filter id="bl"><feGaussianBlur stdDeviation="9"/></filter></defs><rect x="-600" y="-600" width="2200" height="1700" fill="#5dbcc4"/><rect x="-600" y="-600" width="2200" height="1700" fill="url(#wv)"/><path d="M42 330C28 262 98 236 158 240 196 196 172 150 210 112 262 58 380 74 424 118 470 156 516 148 560 116 604 54 706 40 766 34 826 4 946 14 968 74 986 134 906 172 842 178 796 206 756 240 726 286 722 330 736 392 740 442 738 500 690 532 616 530 548 534 510 504 470 516 420 536 330 532 282 504 262 480 246 470 226 484 200 520 96 524 62 492 34 462 66 420 52 388 46 370 46 350 42 330z" fill="#fff" opacity=".5" transform="translate(0,5)" stroke="#fff" stroke-width="26" stroke-linejoin="round"/><path d="M42 330C28 262 98 236 158 240 196 196 172 150 210 112 262 58 380 74 424 118 470 156 516 148 560 116 604 54 706 40 766 34 826 4 946 14 968 74 986 134 906 172 842 178 796 206 756 240 726 286 722 330 736 392 740 442 738 500 690 532 616 530 548 534 510 504 470 516 420 536 330 532 282 504 262 480 246 470 226 484 200 520 96 524 62 492 34 462 66 420 52 388 46 370 46 350 42 330z" fill="#f3e2b8" stroke="#c9a96f" stroke-width="5"/><path d="M752 470C742 424 772 372 822 352 880 334 948 340 972 382 988 420 976 476 936 498 884 520 790 520 752 470z" fill="#fff" opacity=".5" transform="translate(0,5)" stroke="#fff" stroke-width="22"/><path d="M700 494C728 470 742 452 752 428 772 380 790 362 822 352 880 334 948 340 972 382 988 420 976 476 936 498 884 520 760 526 700 520z" fill="#f3e2b8" stroke="#c9a96f" stroke-width="5"/><path d="M690 500l40-12v34l-44-2z" fill="#f3e2b8"/>
${ORDER.map(z => `<ellipse cx="${MP[z][0]}" cy="${MP[z][1]}" rx="104" ry="58" fill="${T[z][0]}" filter="url(#bl)" opacity="${seen(z) ? 1 : 0.35}"/>`).join('')}
${YOL_IDS.map(id => {
  const [a, b] = ZONES[id].yol,
    g = seen(id),
    d = `M${MP[a]} Q${orta(id)} ${MP[b]}`;
  return g
    ? `<path d="${d}" fill="none" stroke="#a97b4a" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#f3dcaa" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${seen(b) ? '#c9563a' : '#b9a27a'}" stroke-width="4" stroke-dasharray="2 13" stroke-linecap="round"/>`
    : `<path d="${d}" fill="none" stroke="#b9a27a" stroke-width="6" stroke-dasharray="3 15" stroke-linecap="round"/>`;
}).join('')}
${ORDER.map(z => {
  const s = seen(z);
  return `<g data-z="${z}" transform="translate(${MP[z]})"><ellipse rx="84" ry="52" fill="${z === sel ? '#fff' : 'transparent'}" fill-opacity=".45" stroke="${z === sel ? '#ec6a4c' : 'none'}" stroke-width="4" stroke-dasharray="10 7"/>${s ? ART[z] || '' : '<g fill="#8d80a8"><circle cx="-34" cy="-6" r="20"/><circle cx="-8" cy="-14" r="24"/><circle cx="24" cy="-8" r="22"/><circle cx="6" cy="4" r="22"/></g>'}${s ? (z === 'mekke' ? '' : lamp(lit(z))) : '<text y="4" text-anchor="middle" font-family="Lemonada" font-size="30" fill="#fff">?</text>'}<g transform="translate(0,34)"><rect x="-76" y="-15" width="152" height="28" rx="14" fill="#fff7e6" stroke="${z === cur ? '#ec6a4c' : '#c9a96f'}" stroke-width="3"/><text y="6" text-anchor="middle" font-family="'Baloo 2'" font-weight="700" font-size="19" fill="#2b2142">${s ? ZONES[z].name : '???'}</text></g>${z === target ? '<g transform="translate(58,-46)"><circle r="15" fill="#f5b83d" stroke="#2b2142" stroke-width="3"/><path d="M-3-8h6l-1.500 9h-3zM-2.500 4h5v5h-5z" fill="#2b2142"/></g>' : ''}</g>`;
}).join('')}
${YOL_IDS.filter(seen)
  .map(id => {
    const [x, y] = egri(id, 0.5);
    return `<g data-z="${id}" transform="translate(${x},${y})"><circle r="26" fill="transparent"/><circle r="11" fill="${id === sel ? '#ec6a4c' : '#fff7e6'}" stroke="#8a6238" stroke-width="3.5"/><path d="M-4 4L0-5 4 4" fill="none" stroke="${id === sel ? '#fff' : '#8a6238'}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  })
  .join('')}
<g transform="translate(${yer[0]},${yer[1] - (YOL_IDS.includes(cur) ? 22 : 62)})"><g><animateTransform attributeName="transform" type="translate" values="0 0;0 -8;0 0" dur="1s" repeatCount="indefinite"/><path d="M0 16C-16-4-16-24 0-24S16-4 0 16z" fill="#ec6a4c" stroke="#fff" stroke-width="4"/><circle cy="-9" r="6" fill="#fff"/></g></g>${es ? `<g transform="translate(${es.x},${es.y})"><path d="M0 16C-16-4-16-24 0-24S16-4 0 16z" fill="#1d8b8c" stroke="#fff" stroke-width="4"/><circle cy="-9" r="6" fill="#fff"/><text y="-32" text-anchor="middle" font-family="'Baloo 2'" font-weight="700" font-size="18" fill="#0f5f66" stroke="#fff" stroke-width="5" paint-order="stroke">${es.ad}</text></g>` : ''}<g transform="translate(76,76)" stroke="#fff7e6" stroke-width="3" fill="none"><circle r="34" fill="#fff7e6" fill-opacity=".25"/><path d="M0-30L8 0 0 30-8 0z" fill="#ec6a4c" stroke="#fff7e6"/><path d="M-30 0L0-8 30 0 0 8z" fill="#fff7e6" fill-opacity=".8"/></g>${igneler(igne)}</svg>`;
}
