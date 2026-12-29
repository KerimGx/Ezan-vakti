// Küçük DOM araçları, simgeler ve portreler
import { ELEM } from '../data/elements.js';
import { SPECIES } from '../data/species.js';
import { sfx } from '../audio.js';
export const h = (t, c, ...k) => {
  const e = document.createElement(t);
  if (c) e.className = c;
  add(e, k);
  return e;
};
export const add = (e, k) => {
  for (const x of [k].flat(9)) if (x != null && x !== false) e.append(x.nodeType ? x : document.createTextNode(x));
  return e;
};
export const html = (c, s) => {
  const e = document.createElement('div');
  if (c) e.className = c;
  e.innerHTML = s;
  return e;
};
export const root = () => document.getElementById('ui');
/** işareti ekranda (x, y) noktasının üstüne koyar, c: boyu; yarım pikselden küçük kaymada DOM'a dokunmaz. Yerini el.ex, el.ey'den oku. */
export function yerles(el, x, y, c = 1) {
  x = Math.round(x * 2) / 2;
  y = Math.round(y * 2) / 2;
  c = Math.round(c * 50) / 50;
  if (el.ex === x && el.ey === y && el.ec === c) return;
  el.ex = x;
  el.ey = y;
  el.ec = c;
  el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)${c < 1 ? ` scale(${c})` : ''}`;
}
/** görünürlük: yalnız değişince yazar */
export function goster(el, on) {
  if (el.gor === on) return;
  el.gor = on;
  el.style.display = on ? '' : 'none';
}
/** dokunma: kaydırmayı bozmadan çalışır */
export function tap(e, f, s = 'tik') {
  let x,
    y,
    on = false;
  e.addEventListener('pointerdown', v => {
    on = true;
    x = v.clientX;
    y = v.clientY;
    e.classList.add('dn');
  });
  const up = () => {
    e.classList.remove('dn');
  };
  e.addEventListener('pointerup', v => {
    up();
    if (on && Math.hypot(v.clientX - x, v.clientY - y) < 14 && !e.disabled && !e.classList.contains('off')) {
      s && sfx(s);
      f(v);
    } else if (on && e.classList.contains('off')) sfx('hayir');
    on = false;
  });
  e.addEventListener('pointercancel', () => {
    on = false;
    up();
  });
  e.addEventListener('pointerleave', () => {
    up();
  });
  return e;
}
export const btn = (c, k, f, s) => tap(h('button', 'btn ' + (c || ''), k), f, s);
const P = (d, o = '') => `<path d="${d}" ${o}/>`;
const W = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const IC = {
  koz: P('M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.5-6.500C10 9 11 10 11 11c1.500-2 2-5 1-9z'),
  su: P('M12 2.500C15.500 7.500 18.500 11 18.500 15a6.500 6.500 0 0 1-13 0C5.500 11 8.500 7.500 12 2.500z'),
  yaprak: P(
    'M20 3.500C9 3.500 4 8.500 4.500 16.500L3 21l2 .5 1.800-3.500C15.500 18.500 20.500 13 20 3.500zM7.500 15.500C10 11.500 13 9 16.500 7.500 13 10.500 10.500 13 8.600 16z',
    'fill-rule="evenodd"',
  ),
  tas: P('M8 4l8-.500 5 7-3 8.500H6L2.500 12zM8 4l3 6 5-6.500M11 10l-8.500 2M11 10l3 9.500', 'stroke="rgba(0,0,0,.22)" stroke-width="1"'),
  yel: P('M3 9h11a3 3 0 1 0-2.800-4M3 13h15a3 3 0 1 1-2.800 4M3 17h7a2.300 2.300 0 1 1-2 3.300', W),
  simsek: P('M13.500 1.500L4.500 13.500h6L9 22.500l10.500-13h-6.500z'),
  buz: `<g ${W}>${[0, 60, 120].map(a => `<g transform="rotate(${a} 12 12)">${P('M12 2.500v19M9.500 5l2.500 2.500L14.500 5M9.500 19l2.500-2.500 2.500 2.500')}</g>`).join('')}</g>`,
  hayalet: P(
    'M12 2.200c4.600 0 7.600 3.300 7.600 8v10.300c0 .9-1 1.300-1.600.7l-1.700-1.600-2 1.900a1.200 1.200 0 0 1-1.600 0L12 20.900l-.7.6a1.200 1.200 0 0 1-1.600 0l-2-1.900L6 21.200c-.6.6-1.600.2-1.600-.7V10.200c0-4.700 3-8 7.600-8zM9 8.600a1.700 2.100 0 1 0 .01 0zM15 8.600a1.700 2.100 0 1 0 .01 0zM12 13.400a1.500 1.800 0 1 0 .01 0z',
    'fill-rule="evenodd"',
  ),
  golge: P('M14.500 2.500a9.700 9.700 0 1 0 7 13.500A8 8 0 0 1 14.500 2.500z'),
  isik: `<circle cx="12" cy="12" r="4.700"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="11" y="1.500" width="2" height="4.200" rx="1" transform="rotate(${a} 12 12)"/>`).join('')}`,
  hurma:
    '<ellipse cx="8" cy="13.500" rx="4.300" ry="6.500" transform="rotate(18 8 13.500)"/><ellipse cx="16" cy="14.500" rx="4.100" ry="6.200" transform="rotate(-16 16 14.500)"/>' +
    P('M9.500 7.500C10.500 4 13 2.500 15.500 2.500M14.800 8.500C13.500 6 12 4.500 10 4', W) +
    P('M6 11.500c-.6 2-.4 4 .3 5.500M14 12.500c-.4 1.800-.2 3.500.5 5', 'fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.300" stroke-linecap="round"'),
  yag:
    P('M9 2h6v3l-1 1.500c3 1.500 5 4 5 7.500a7 7 0 0 1-14 0c0-3.500 2-6 5-7.500L9 5z') +
    P('M12 9.500c.500 2 2.500 3 2.500 5a2.500 2.500 0 0 1-5 0c0-1.300 1-1.700 1.200-2.700z', 'fill="rgba(255,255,255,.85)"'),
  simit:
    '<path fill-rule="evenodd" d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zm0 6a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7z"/>' +
    [
      [6, 8],
      [9, 5.5],
      [15.5, 5.7],
      [18, 9.5],
      [18, 14.5],
      [14, 18.3],
      [8.5, 17.8],
      [5.5, 13],
    ]
      .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.100" ry=".7" fill="#fff2cf" transform="rotate(${x * 40} ${x} ${y})"/>`)
      .join(''),
  borek: P('M3 9l9-5 9 5v7l-9 5-9-5z') + P('M3 9l9 4.500L21 9M12 13.500V21M4 12.500l8 4 8-4', 'fill="none" stroke="rgba(120,70,20,.45)" stroke-width="1.300"'),
  baklava: P('M12 3l9.500 7L12 17 2.500 10z') + P('M2.500 10v4L12 21l9.500-7v-4L12 17z', 'opacity=".72"') + '<ellipse cx="12" cy="10" rx="3" ry="1.700" fill="#8fc35a"/>',
  lokum:
    '<rect x="3.500" y="8" width="11" height="11" rx="2.500"/><rect x="11" y="4" width="9.500" height="9.500" rx="2.200" opacity=".72"/>' +
    [
      [6.5, 11],
      [11, 15.5],
      [7, 16],
      [14.5, 7],
      [18, 10.5],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#fff"/>`)
      .join(''),
  cay:
    P('M7 5h10c0 3-1.800 4.500-1.800 7S17 16 17 19H7c0-3 1.800-4.500 1.800-7S7 8 7 5z') +
    '<ellipse cx="12" cy="20.500" rx="8" ry="1.600" fill="#f1e6d6"/>' +
    P('M10 1.500c-.8 1 .8 1.500 0 2.500M14 1.500c-.8 1 .8 1.500 0 2.500', 'fill="none" stroke="#fff" stroke-width="1.200" opacity=".8"'),
  ayran: P('M6 6h12l-1.300 15H7.300z') + P('M5 6c0-2 2-2 3-3 1.500-1 3 0 4-.5s3-.5 4 .5 3 1 3 3z', 'fill="#fff"'),
  mesir:
    '<rect x="6" y="8" width="12" height="13" rx="3"/><rect x="5" y="4" width="14" height="4" rx="1.500" fill="#f4c651"/>' +
    P('M9 12h6v5H9z', 'fill="#fff" opacity=".85"'),
  ceviz:
    P('M12 3c5 0 8.500 4 8.500 9.500S17 21 12 21s-8.500-3-8.500-8.500S7 3 12 3z') +
    P(
      'M12 3.500v17M8 7c2 1.500 1 3-.5 4.500M16 7c-2 1.500-1 3 .5 4.500M8 17c1-1 1.500-2 .5-3.500M16 17c-1-1-1.500-2-.5-3.500',
      'fill="none" stroke="rgba(60,30,10,.5)" stroke-width="1.400" stroke-linecap="round"',
    ),
  gozleme:
    P('M2.500 15.500a9.500 9.500 0 0 1 19 0z') +
    P('M4.500 17.500h15a1 1 0 0 1 0 2h-15a1 1 0 0 1 0-2z', 'opacity=".7"') +
    P('M8 12.500l1.500-2M12 14l.5-3M15.500 12.500l-1-2', 'stroke="rgba(120,60,10,.6)" stroke-width="1.500" stroke-linecap="round"'),
  sis:
    P('M2 12h20', W.replace('2.2', '1.600')) +
    '<rect x="5" y="7.500" width="4" height="9" rx="1.800"/><rect x="10.200" y="6.500" width="4" height="11" rx="1.800"/><rect x="15.400" y="8" width="3.600" height="8" rx="1.700"/>',
  testi:
    P('M9 2.500h6v3l-1 1.500c3.500 1.200 5.500 4 5.500 7.500 0 4-3 7-7.500 7s-7.500-3-7.500-7c0-3.500 2-6.300 5.500-7.500L9 5.500z') +
    P('M5.500 13h13', 'stroke="rgba(255,255,255,.75)" stroke-width="1.500"') +
    P('M16 7c3 0 4 2 3.500 4.500', W.replace('2.2', '1.600')),
  ekmek:
    '<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-24 12 12)"/>' +
    [
      [7.5, 14],
      [11, 12.5],
      [14.5, 11],
      [17.5, 9.2],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.200" fill="#b8382c"/>`)
      .join(''),
  kase:
    P('M2.500 11.500h19c0 4.500-3.500 8-7.500 8.500v1.500h-4V20C6 19.500 2.500 16 2.500 11.500z') +
    P('M8.500 8.500c-.8-1 .8-1.800 0-3M12 8.500c-.8-1 .8-1.800 0-3M15.500 8.500c-.8-1 .8-1.800 0-3', W.replace('2.2', '1.400')),
  surahi: P('M7 8h9l1 11a2.500 2.500 0 0 1-2.500 2.500h-6A2.500 2.500 0 0 1 6 19z') + P('M16.500 10.500c4 0 4 6 .5 6M7 8L5.500 4.500H15L16 8', W.replace('2.2', '1.700')),
  halay:
    '<circle cx="5.500" cy="6" r="2.200"/><circle cx="12" cy="4.800" r="2.200"/><circle cx="18.500" cy="6" r="2.200"/>' +
    P(
      'M3.500 9.500h4l.5 5-1 6.500H5l-.5-5-2 4.500-1.300-.8 1.600-5zM10 8.300h4l.6 5-1 7H11l-.5-5.300-1.500 4.500-1.300-.5 1.500-5.500zM16.500 9.500h4l.7 5-.6 6.500h-1.700l-.4-5-2.300 4.300-1.200-.8 1.500-5z',
    ) +
    P('M7 10.500l3.500-1.500M13.500 9l3.500 1.500', W.replace('2.2', '1.600')),
  zanaat: P(
    'M4 20.500l7.500-8.500M9.500 4.500l4-2.500 6.500 6-2.500 3.500-2.500-1.500-2 2.300-2.500-2.300 2-2.200z',
    'stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"',
  ),
  perde:
    P('M2.500 3h19v3h-19zM3.500 7h3.200c.5 5-.5 9.500-2 13.500H3.500zM20.500 7h-3.200c-.5 5 .5 9.500 2 13.500h1.200z') +
    P('M9.500 19.500c0-4 .3-5 1-6.500a2 2 0 1 1 3 0c.7 1.500 1 2.500 1 6.500z', 'opacity=".75"'),
  olta:
    P('M3 21.500L17.500 4M17.500 4c3 1 3.500 4.500 3 8.500', W) +
    P('M20.500 12.500v3.500a2.600 2.600 0 1 1-4.600-1.700', W.replace('2.2', '1.900')) +
    '<circle cx="7.500" cy="18" r="2.300"/>',
  balik:
    P('M2.500 12c3-5 8-6.500 12-4.500 1.300.7 2.400 1.700 3.300 2.900L22 7.500c-.8 3-.8 6 0 9l-4.200-2.900c-.9 1.200-2 2.200-3.300 2.900-4 2-9 .5-12-4.500z') +
    '<circle cx="7.300" cy="10.900" r="1.200" fill="#fff"/>',
  kapi:
    P('M5 21.500V8a7 7 0 0 1 14 0v13.500z') +
    '<circle cx="15.300" cy="14" r="1.400" fill="#fff"/>' +
    P('M8.500 9a3.500 3.500 0 0 1 7 0v1h-7z', 'fill="#fff" opacity=".55"'),
  kabuk:
    P('M12 3c5.500 0 9.500 4.500 9.500 9.500 0 2-1 3.500-2.500 4.500l-4.500 3h-5L5 17c-1.500-1-2.500-2.500-2.500-4.500C2.500 7.500 6.500 3 12 3z') +
    P(
      'M12 19.500V5M10 19.500L6.500 7M14 19.500L17.500 7M8.500 19L3.800 12M15.500 19l4.700-7',
      'fill="none" stroke="rgba(255,255,255,.65)" stroke-width="1.300" stroke-linecap="round"',
    ),
  kitap:
    P('M3 4.500c3.500-1 6.500-.5 9 1.500 2.500-2 5.500-2.500 9-1.500V19c-3.500-1-6.500-.5-9 1.500-2.500-2-5.500-2.500-9-1.500z') +
    P('M12 6v14.500', 'stroke="#fff" stroke-width="1.400" opacity=".7"'),
  yatak: P('M2.500 6v13M2.500 15.500h19M21.500 19v-5.500a3 3 0 0 0-3-3h-8v5', W) + '<circle cx="6.500" cy="11.500" r="2"/>',
  nota: P('M9.500 17.500V5l9-2v12', W) + '<ellipse cx="7" cy="17.800" rx="3" ry="2.400"/><ellipse cx="16" cy="15.300" rx="3" ry="2.400"/>',
  pusula: P('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.500 5.500l-3 6-6 3 3-6z', 'fill-rule="evenodd"') + '<circle cx="12" cy="12" r="1.300"/>',
  cami:
    P(
      'M2.500 21.500V8l1.300-4.500L5.100 8v13.500zM7 21.500V15c0-3.800 3.300-5 6.500-8.200 3.200 3.200 6.500 4.400 6.500 8.200v6.500h-4.300V18a2.200 2.200 0 0 0-4.400 0v3.500zM13 3.200h1V7h-1z',
    ) + '<circle cx="13.500" cy="3" r="1.100"/>',
  safak: P('M5 17a7 7 0 0 1 14 0zM2 18.800h20v1.800H2z') + P('M12 7V3M9.500 5L12 2.500 14.500 5M4.200 11L2.600 9.800M19.800 11l1.600-1.200', W.replace('2.2', '1.900')),
  ikindi: '<circle cx="12" cy="12.500" r="5"/>' + P('M12 4.500v-2M5.500 7L4 5.500M18.500 7L20 5.500M3.500 13h-2M22.500 13h-2', W) + P('M3 19.500h18v1.900H3z'),
  aksam:
    P('M5 17a7 7 0 0 1 14 0zM2 18.800h20v1.800H2z') + P('M12 2.500V7M9.500 5L12 7.500 14.500 5M4.200 11L2.600 9.800M19.800 11l1.600-1.200', W.replace('2.2', '1.900')),
  seccade:
    P('M5 3h14v18H5zM7 19h10v-8c0-2.500-3-3-5-5.500C10 8 7 8.500 7 11z', 'fill-rule="evenodd"') +
    P(
      'M12 9.500c1.200 1.300 2.600 1.700 2.600 3.200v3.800H9.400v-3.800c0-1.500 1.400-1.900 2.600-3.200zM6 1.200v1.300M9 1.200v1.300M12 1.200v1.300M15 1.200v1.300M18 1.200v1.300M6 21.500v1.300M9 21.500v1.300M12 21.500v1.300M15 21.500v1.300M18 21.500v1.300',
      'stroke="currentColor" stroke-width="1"',
    ),
  tespih:
    Array.from({ length: 13 }, (_, i) => {
      const a = ((i + 0.5) / 13) * 6.283 + 3.14;
      return `<circle cx="${(12 + Math.sin(a) * 7.5).toFixed(1)}" cy="${(9.5 - Math.cos(a) * 7.5).toFixed(1)}" r="1.700"/>`;
    }).join('') + P('M12 16.500v2.500M12 19l-1.800 3.500M12 19l1.800 3.500M12 19v3.500', W.replace('2.2', '1.400')),
  kiyam:
    '<circle cx="12" cy="4" r="2.600"/>' +
    P('M8 22l.6-11.500c.2-3.600 6.600-3.600 6.800 0L16 22h-3l-1-6-1 6z') +
    P('M8.800 12.600h6.400', 'stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".85"'),
  ruku: '<circle cx="4.600" cy="8.600" r="2.500"/>' + P('M7.500 7.300h9c2.200 0 3.300 1.200 3.300 3.200V22h-3.600v-8.500l-8.700-1.700z') + P('M9.500 12l4.800 4.800', W),
  secde:
    '<circle cx="4.800" cy="18.800" r="2.500"/>' +
    P('M7.600 21.300c.2-5 3-9.300 7.200-9.300 4.700 0 6.900 4 6.900 9.300h-7.200l-1-3.600-2.300 3.600z') +
    P('M7.500 18.500L3 21.300', W),
  otur:
    '<circle cx="10.500" cy="5" r="2.600"/>' +
    P('M6.800 21.300c-.8-2.400 0-4.200.8-5.800l-.3-4.300c.4-3.400 6-3.400 6.400 0l.3 4 5.700 1.800c2.500.9 2.300 4.300-.4 4.300z') +
    P('M12.500 12.500l3.300 3', 'stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".85"'),
  tekbir:
    '<circle cx="12" cy="5" r="2.600"/>' +
    P('M8.600 22l.5-11c.2-2.600 5.600-2.600 5.800 0l.5 11z') +
    P('M9 11L5.800 9.500V4M15 11l3.200-1.500V4', W.replace('2.2', '2.400')),
  selam:
    '<circle cx="10.500" cy="7" r="2.600"/>' +
    P('M6.800 21.800c-.8-2 0-3.700.8-5l-.3-3.400c.4-3.200 6-3.200 6.400 0l.3 3.200 5.700 1.600c2.500.8 2.300 3.600-.4 3.600z') +
    P('M5 5.500C6.500 1.800 14 1.200 17 5M17.500 1.800V5.300H14', W.replace('2.2', '1.900')),
  dua:
    '<circle cx="12" cy="4.500" r="2.500"/>' +
    P('M7.500 22l.7-10.500c.2-3.300 7.400-3.300 7.600 0L16.500 22z', 'opacity=".55"') +
    P('M5 10c.5 4 3 5.500 6.300 5.500V13C9 13 7.500 12 7 9.500zM19 10c-.5 4-3 5.500-6.300 5.500V13c2.300 0 3.800-1 4.300-3.500z'),
  vakit: P('M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.800a7.200 7.200 0 1 1 0 14.400 7.200 7.200 0 0 1 0-14.400z', 'fill-rule="evenodd"') + P('M12 7.500V12l3 2', W),
  duel:
    P('M3 2.500l3.800.8 9.700 9.700-2.700 2.700L4.100 6zM21 2.500l-3.800.8-3.900 3.900 2.700 2.700L19.900 6zM10.300 10.200l-2.800 2.800 2.700 2.700 2.800-2.800z') +
    P('M4.500 13.500l6 6M19.500 13.500l-6 6M6.800 17.200L3 21M17.200 17.200L21 21', W.replace('2.2', '2.400')),
  dost:
    '<circle cx="8" cy="7.500" r="3.600"/><circle cx="16.800" cy="8.500" r="3"/>' +
    P('M1.500 20.500c0-5 2.500-7.500 6.500-7.500s6.500 2.500 6.500 7.500zM16.300 20.500c0-3-.7-5.300-2.300-7 .8-.4 1.700-.6 2.800-.6 3.600 0 5.700 2.300 5.700 7.600z'),
  kalp: P(
    'M12 20.500C5.500 15.800 2.500 12.300 2.500 8.600 2.500 5.900 4.600 4 7.100 4c2 0 3.800 1.100 4.900 3 1.100-1.900 2.900-3 4.900-3 2.500 0 4.600 1.900 4.600 4.600 0 3.700-3 7.200-9.500 11.900z',
  ),
  menu: P('M4 6.500h16M4 12h16M4 17.500h16', W),
  iz:
    P('M4.5 20.5c5.5-.5 1.500-6.500 7-7.500s2.500-5.500 7-6.500', W.replace('2.2', '1.700') + ' stroke-dasharray=".1 3.4"') +
    '<circle cx="4.500" cy="20" r="2.200"/><circle cx="12" cy="12.600" r="2.600"/><circle cx="19" cy="5.500" r="3.300"/>',
  harita: P('M3 6l6-2.500 6 2.500 6-2.500v15L15 21l-6-2.500L3 21zM9 3.500v15M15 6v15', W),
  kapat: P('M5.500 5.500l13 13M18.500 5.500l-13 13', W.replace('2.2', '3')),
  geri: P('M14.500 5l-7 7 7 7', W.replace('2.2', '3')),
  ileri: P('M9.500 5l7 7-7 7', W.replace('2.2', '3')),
  konus: P('M4 4.500h16a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500h-8L7 21v-4.500H4A1.500 1.500 0 0 1 2.500 15V6A1.500 1.500 0 0 1 4 4.500z'),
  el: P(
    'M8 11V5a1.600 1.600 0 0 1 3.200 0v5V3.600a1.600 1.600 0 0 1 3.200 0V10 5a1.600 1.600 0 0 1 3.200 0v9.500c0 4-2.300 7-6 7-3 0-4.500-1.300-6-3.800L3.300 13.500c-.8-1.500 1.200-2.800 2.400-1.500z',
  ),
  fener:
    P('M9 6h6l2.500 3.500v8L15 20H9l-2.500-2.500v-8z') +
    P('M12 9.500c.5 1.700 2 2.500 2 4.300a2 2 0 0 1-4 0c0-1 .8-1.500 1-2.300z', 'fill="#fff" opacity=".9"') +
    P('M9 6a3 3 0 0 1 6 0M12 3V1.500M8 21.500h8', W.replace('2.2', '1.800')),
  canta:
    P('M5 9h14l1 11.500H4zM8.500 9V7a3.500 3.500 0 0 1 7 0v2', 'stroke="currentColor" stroke-width="1.800" stroke-linejoin="round"') +
    P('M9.500 12.500h5v3h-5z', 'fill="#fff" opacity=".85"'),
  degis: P('M4 8.500h13l-3.500-4M20 15.500H7l3.500 4', W),
  kac: P('M13 4H5v16h8M10 12h11M17.500 8l4 4-4 4', W),
  defter: P('M5 3.500h12a2 2 0 0 1 2 2v15H7a2 2 0 0 1-2-2zM5 18.500a2 2 0 0 1 2-2h12M9 7.500h6', W),
  gorev: P('M6 3.500h12v17l-6-3.500-6 3.500z'),
  ayar: P(
    'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM10.500 2.500h3l.5 2.600 1.900.8 2.200-1.500 2.100 2.100-1.500 2.200.8 1.900 2.600.5v3l-2.600.5-.8 1.900 1.500 2.200-2.100 2.100-2.200-1.500-1.900.8-.5 2.600h-3l-.5-2.600-1.900-.8-2.200 1.500-2.100-2.100 1.500-2.200-.8-1.900-2.600-.5v-3l2.600-.5.8-1.900L3.800 6.500l2.100-2.100 2.200 1.500 1.900-.8z',
    'fill-rule="evenodd"',
  ),
  pati: '<ellipse cx="12" cy="15.500" rx="5" ry="4.200"/><circle cx="5.500" cy="10.500" r="2.200"/><circle cx="9.500" cy="6.500" r="2.300"/><circle cx="14.500" cy="6.500" r="2.300"/><circle cx="18.500" cy="10.500" r="2.200"/>',
  akce: '<circle cx="12" cy="12" r="9.500"/>' + P('M12 6l1.700 3.700 4 .5-3 2.700.8 4-3.500-2-3.500 2 .8-4-3-2.700 4-.5z', 'fill="rgba(120,70,0,.45)"'),
  kilit: P('M7 10V7.500a5 5 0 0 1 10 0V10h1.500v11h-13V10zm2.500 0h5V7.500a2.500 2.500 0 0 0-5 0z', 'fill-rule="evenodd"'),
  ok: P('M4.500 12.500l5 5 10-11', W.replace('2.2', '3.200')),
  unlem: P('M10 2.500h4l-.8 12h-2.400zM10.200 17.500h3.600v3.800h-3.600z'),
  yildiz: P('M12 2.500l2.900 6.200 6.600.8-4.900 4.600 1.300 6.700-5.900-3.300-5.900 3.300 1.300-6.700L2.500 9.500l6.600-.8z'),
  goz: '<circle cx="12" cy="12" r="10" fill="#1f49b8"/><circle cx="12" cy="12" r="7" fill="#fff"/><circle cx="12" cy="12" r="4.800" fill="#58c9f2"/><circle cx="12" cy="12" r="2.500" fill="#101a3a"/>',
  yukari: P('M12 4l8 9h-5v7H9v-7H4z'),
  asagi: P('M12 20l-8-9h5V4h6v7h5z'),
  kalkan: P('M12 2.500l8 3v6c0 5-3.300 8.300-8 10-4.700-1.700-8-5-8-10v-6z'),
  can: P('M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.700 4.700 4.700 0 0 1 9.500 1.700c0 3.500-2.500 7-9.500 12z'),
  guc: P('M3 17l8-8 4 4-8 8H3zM12.500 7.500L18 2h4v4l-5.500 5.500z'),
  hiz: P('M2 8h9M4 12h7M2 16h9M12 5l8 7-8 7z', 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'),
  sandik: P('M3 11a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1h-6v-1H9v1H3zM3 13.500h6V15h6v-1.500h6V20H3z'),
};
/** başka dosyalardan simge ekler: { ad: '<path .../>' } */
export const simgeEkle = o => Object.assign(IC, o);
export const icon = (n, c = '') => {
  const s = document.createElement('span');
  s.className = 'ic ' + c;
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor">${IC[n] || IC.yildiz}</svg>`;
  return s;
};
export const elIcon = (e, c = '') => {
  const s = icon(e, 'el ' + c);
  s.style.setProperty('--c', ELEM[e].c);
  s.style.setProperty('--d', ELEM[e].d);
  return s;
};
export const elTag = e => {
  const s = h('span', 'eltag', icon(e), ELEM[e].n);
  s.style.setProperty('--c', ELEM[e].c);
  s.style.setProperty('--d', ELEM[e].d);
  return s;
};
export const itIcon = (it, c = '') => {
  const s = icon(it.ic, 'it ' + c);
  s.style.setProperty('--c', it.c);
  return s;
};
let PMAP = null;
export const setPortraits = m => {
  PMAP = m;
};
/** portre sayfasındaki yeri (tuvale çizmek için) */
export const portre = n => PMAP?.at[n] && { url: PMAP.url, cols: PMAP.cols, rows: PMAP.rows, x: PMAP.at[n][0], y: PMAP.at[n][1] };
/** portre: yaratık ya da kişi */
export function pic(name, c = '', o = {}) {
  const s = h('div', 'pic ' + c),
    m = PMAP && PMAP.at[name];
  if (m) {
    const n = PMAP.cols,
      r = PMAP.rows;
    s.style.backgroundImage = `url(${PMAP.url})`;
    s.style.backgroundSize = `${n * 100}% ${r * 100}%`;
    s.style.backgroundPosition = `${(m[0] / (n - 1)) * 100}% ${(m[1] / (r - 1)) * 100}%`;
  }
  if (o.sh) s.style.filter = 'hue-rotate(75deg) saturate(1.15)';
  if (o.dark) s.classList.add('sil');
  if (SPECIES[name]) {
    const e = ELEM[SPECIES[name].el[0]];
    s.style.setProperty('--e', e.l);
    s.style.setProperty('--e2', e.c);
  }
  return s;
}
export const pause = ms => new Promise(r => setTimeout(r, ms));
export const show = (e, on = true) => e.classList.toggle('hide', !on);
export const fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
