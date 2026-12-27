// Yetenek ve düğme simgeleri (24x24 tek renk çizim).
const S = {
  vur: 'M4 20 14 10M12 4c4-1 7 2 8 6-3-1-5-1-7 1-2-2-2-4-1-7z', agirDarbe: 'M5 21 13 11M10 4c4-2 9 1 10 6-3-1-6 0-8 2-2-2-3-5-2-8zM3 9l3 1M4 5l3 3M8 2l0 3',
  kasirga: 'M12 12c0-3 4-3 4 0s-4 6-8 3-2-10 4-10 10 5 8 10-8 7-12 5', baltaFirlat: 'M3 12h7M3 8h4M3 16h4M12 17l6-9M14 6c3-1 6 1 7 4-2-1-4 0-5 1-2-1-2-3-2-5z', yerSarsan: 'M2 19h20M5 19l3-6 2 3 3-9 2 7 2-3 2 8M4 7l3 2M19 5l-2 3',
  atilim: 'M3 12h12M11 6l7 6-7 6M3 7h5M3 17h5', savasNarasi: 'M4 10v4l5 1 6 5V4L9 9zM18 8c2 2 2 6 0 8M20 5c4 4 4 10 0 14', demirDeri: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 3v18M4 11h16', korkutan: 'M6 10a6 6 0 0 1 12 0v4l-2 2v3H8v-3l-2-2zM9 11h1M14 11h1M11 15h2',
  baltaUstaligi: 'M7 21 13 9M11 3c5-1 9 2 9 7-3-2-6-1-8 1-2-2-2-5-1-8zM4 4l2 2M3 9h3', kanEmici: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14a3 3 0 0 0 3 3', kalinKemik: 'M6 4a2 2 0 0 1 3 2l9 9a2 2 0 1 1-1 4 2 2 0 1 1-4-1L4 9a2 2 0 1 1 2-5z', sonNefes: 'M12 21C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 21zM4 12h4l2-4 3 7 2-3h5',
  canta: 'M6 8h12l1 12H5zM9 8a3 3 0 0 1 6 0M9 13h6', yetenek: 'M12 2l3 7 7 .5-5.500 4.500 2 7L12 17l-6.500 4 2-7L2 9.500 9 9z', kisi: 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c0-5 3-8 8-8s8 3 8 8', menu: 'M4 6h16M4 12h16M4 18h16',
};
export const simge = k => `<svg viewBox="0 0 24 24" fill="none" stroke="#f0dcae" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="${S[k] || S.vur}"/></svg>`;
