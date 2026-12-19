// =====================================================================
//  OTTOMON v12 — TASARIM VERİSİ
//  Her soy için 3 ayrı aşama tasarımı (efsaneviler tek). Anahtar: soy sırası.
//  Aşama 1: küçük, sevimli; 2: yeni beden planı + yeni uzuvlar; 3: büyük, keskin, dramatik.
// =====================================================================
(function () {
  const T = {};
  // s(plan, ana, karın, vurgu, seçenekler)  — seçeneklerdeki p: ek palet
  const s = (plan, a, b, c, o = {}) => { const p = Object.assign({ a, b, c }, o.p || {}); const d = Object.assign({ plan }, o); d.p = p; return d; };
  const L = (i, ...st) => { T[i] = st.map((d, k) => Object.assign({ asama: st.length === 1 ? 3 : k + 1 }, d)); };
  const E = (i, d) => { T[i] = [Object.assign({ asama: 3, hedef: 57, efsane: 1 }, d)]; };
  const N = (nesne, a, b, c, o = {}) => s('nesne', a, b, c, Object.assign({ nesne }, o));

  // ---------------- 0–19 ----------------
  L(0, s('bebek', '#e8482a', '#ffe0a0', '#ffcf40', { govde: 'yassi', bas: { kulak: 'sivri', agiz: 'dis', goz: 'badem' }, kuyruk: 'alev', sus: ['tepe_alev'] }),
    s('dortayak', '#e45a28', '#ffe2b0', '#ffc23a', { basR: 7, bas: { tip: 'kopek', kulak: 'sivri', goz: 'badem', agiz: 'kedi' }, kuyruk: 'alev', yele: 'alev' }),
    s('dortayak', '#a82a1c', '#3a1a18', '#ffd040', { p: { d: '#2a1210' }, uz: 1.25, kal: 1.1, bacak: 1.3, bas: { tip: 'kurt', kulak: 'sivri', goz: 'keskin', agiz: 'dis', iris: '#ffe040' }, kuyruk: 'alev', kuyrukBoy: 1.3, yele: 'alev', pence: 1, desen: 'serit', sus: ['tepe_alev'] }));
  L(1, s('bebek', '#4a9af0', '#e0f4ff', '#8af0ff', { bas: { kulak: 'yuzgec' }, kuyruk: 'yuzgec', sus: ['tepe_damla'] }),
    s('dortayak', '#3a7ad8', '#d0ecff', '#6ae0f0', { kal: 1.2, bacak: .7, kambur: 1, bas: { tip: 'surungen', goz: 'badem', kulak: 'yuzgec' }, kuyruk: 'yuzgec', sirt: 'levha' }),
    s('dortayak', '#1e4a88', '#b8e0ff', '#50d8e8', { uz: 1.35, kal: 1.35, bacak: .9, kambur: 1, kalinBacak: 1, bas: { tip: 'surungen', goz: 'keskin', agiz: 'dis', kulak: 'boynuz' }, kuyruk: 'surungen', sirt: 'levha', desen: 'halka', sus: ['damlalar'] }));
  L(2, s('bebek', '#8cd860', '#effcc8', '#ff8ab0', { govde: 'armut', bas: { kulak: 'yaprak' }, sus: ['tepe_yaprak'] }),
    s('dortayak', '#4aa84a', '#d8f4b0', '#ff7aa8', { bas: { tip: 'kedi', kulak: 'yaprak', goz: 'badem' }, kuyruk: 'yaprak', sirt: 'cicek', desen: 'benek' }),
    s('dortayak', '#2a6a34', '#c0e490', '#ffe070', { uz: 1.3, kal: 1.25, bacak: 1.1, kalinBacak: 1, bas: { tip: 'boga', kulak: 'geyik', goz: 'keskin', agiz: 'ciddi' }, kuyruk: 'yaprak', sirt: 'yaprak', sus: ['tepe_cicek'] }));
  L(3, s('bebek', '#f4ecf8', '#ffffff', '#ffb0d0', { bas: { kulak: 'yuvarlak', agiz: 'kedi' }, kuyruk: 'top' }),
    s('dik', '#e8d8f0', '#ffffff', '#ff9ac8', { kal: .85, gen: 1.15, bas: { tip: 'kemirgen', kulak: 'uzun', goz: 'badem' }, kuyruk: 'kabarik' }),
    s('ruh', '#c8c8f0', '#ffffff', '#ffd24a', { boy: 1.3, ucar: 1, bas: { goz: 'kapali', agiz: 'gulum', kulak: 'sarkik' }, sus: ['yildizlar'] }));
  L(4, s('kus', '#8ac8f0', '#ffffff', '#ffe08a', { bacak: .4, bas: { goz: 'iri' } }),
    s('kus', '#4a90d8', '#e8f4ff', '#ffd24a', { acik: 1, bas: { goz: 'badem', kulak: 'tuy' }, kuyruk: 'tuy' }),
    s('dik', '#28488e', '#f0f0ff', '#ffcf3a', { p: { g: '#ffc040' }, kal: 1.1, kol: false, kanat: 'tuy', kanatBoy: 1.5, bas: { tip: 'kus', goz: 'keskin', kulak: 'tuy', kanca: 1, gagaUz: .7 }, pence: 1, kuyruk: 'tuy', desen: 'cizgi' }));
  L(5, s('kirkayak', '#a8e070', '#f4ffd0', '#ffd040', { halka: 4, bas: { goz: 'iri', kulak: 'anten' } }),
    N('koza', '#e8dcb8', '#fff8e0', '#a8c070', { bas: { goz: 'kapali', agiz: 'yok' } }),
    s('bocek', '#6a4aa8', '#f0e0ff', '#ffb03a', { boy: 1.3, kanat: 'kelebek', bas: { goz: 'iri', kulak: 'anten' }, desen: 'benek', ucar: 1 }));
  L(6, s('bebek', '#58c8b0', '#e8fff4', '#ffe070', { bas: { kulak: null, agiz: 'acik', yuz: 'yuvarlak' }, sus: ['damlalar'] }),
    s('dortayak', '#3aa070', '#e8f8c0', '#ffd860', { uz: .9, kal: 1.2, bacak: .8, basR: 9, bas: { tip: 'surungen', goz: 'badem', agiz: 'acik' }, desen: 'benek' }),
    s('dik', '#24604a', '#d8f0b0', '#ffc840', { gen: 1.35, kal: 1.15, basR: 9, bas: { tip: 'surungen', goz: 'keskin', agiz: 'dis', tac: 'altin' }, desen: 'benek', sirt: 'yaprak' }));
  L(7, N('kaya', '#a89a88', '#d8ccb8', '#7ad0e0', { taban: 'ayak', bas: { goz: 'boncuk' } }),
    s('dortayak', '#8a7a6a', '#c8b8a0', '#e88a3a', { uz: .9, kal: 1.3, bacak: .7, kalinBacak: 1, kambur: 1, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'badem' }, sirt: 'tas' }),
    s('dev', '#6a5a50', '#b8a890', '#ff8a3a', { omuz: 1, yumruk: 1, bas: { goz: 'keskin', kulak: 'boynuz' }, sirt: 'tas', desen: 'damar' }));
  L(8, s('bebek', '#ff9a4a', '#ffe8c0', '#ff4a3a', { bas: { kulak: 'boynuz', agiz: 'dis' }, kuyruk: 'alev' }),
    s('dortayak', '#e86a2a', '#ffd8a0', '#ffe040', { bas: { tip: 'surungen', kulak: 'kocboynuz', goz: 'badem', agiz: 'dis' }, kuyruk: 'surungen', sirt: 'alev', desen: 'pul' }),
    s('dik', '#a8281e', '#ffc870', '#ffd040', { kal: 1.25, gen: 1.15, kanat: 'zar', kanatBoy: 1.5, bas: { tip: 'surungen', kulak: 'boynuz', goz: 'keskin', agiz: 'dis' }, kuyruk: 'alev', pence: 1, sirt: 'diken', sus: ['tepe_alev'] }));
  L(9, s('bebek', '#ff6a6a', '#fff0e0', '#ffffff', { bas: { kulak: null }, sus: [], sirt: null, mantar: 1, desen: 'benek' }),
    N('mantar', '#c84ad8', '#f8e8d8', '#ffe8ff', { taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    s('dik', '#7a3a8a', '#e8d8c0', '#c8ff6a', { gen: 1.3, kal: 1.1, bas: { tip: 'yuvarlak', goz: 'keskin', agiz: 'ciddi' }, sirt: 'mantar', desen: 'benek', sus: ['aura'] }));
  L(10, s('bebek', '#ffe050', '#fff8d0', '#4a5ae8', { bas: { kulak: 'simsek' }, sirt: null, kuyruk: 'simsek' }),
    s('dortayak', '#f0c030', '#fff0b0', '#3a4ad0', { uz: .85, bacak: .8, bas: { tip: 'kemirgen', kulak: 'kedi', goz: 'badem' }, sirt: 'simsek', kuyruk: 'diken' }),
    s('dik', '#c88a18', '#fff0b8', '#2a3aa8', { kal: 1.15, gen: 1.25, bas: { tip: 'kemirgen', kulak: 'simsek', goz: 'keskin', agiz: 'dis' }, sirt: 'simsek', kuyruk: 'diken', sus: ['kivilcim'] }));
  L(11, N('pil', '#4ac860', '#e8ffe8', '#ffe04a', { taban: 'ayak', bas: { goz: 'iri' } }),
    N('robot', '#f0b820', '#fff0b0', '#4a6af0', { taban: 'bacak', kollar: 1 }),
    s('dev', '#c88a10', '#ffe08a', '#6a8aff', { omuz: 1, yumruk: 1, bas: { kulak: 'simsek', goz: 'parlak' }, sirt: 'simsek', sus: ['kivilcim'] }));
  L(12, s('bebek', '#f0f8ff', '#ffffff', '#8ad8ff', { govde: 'yassi', bas: { kulak: 'yuvarlak' }, sus: ['tepe_kristal'] }),
    s('dortayak', '#d8ecf8', '#ffffff', '#5ab8f0', { uz: .95, kal: 1.3, bacak: .8, kalinBacak: 1, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'badem' }, sirt: 'buz' }),
    s('dik', '#a8c8e8', '#f8fcff', '#3a8ae0', { gen: 1.4, kal: 1.25, basR: 8.5, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis', tac: 'kristal' }, pence: 1, sus: ['buz_omuz'] }));
  L(13, s('bebek', '#d8e8f4', '#ffffff', '#5a6a8a', { bas: { kulak: null, burun: 1, agiz: 'kedi' }, kuyruk: 'yuzgec' }),
    s('balik', '#a8c8e0', '#f4fcff', '#5aa8e8', { uz: 1.1, kal: 1.15, goz: 'badem', sus: ['buz_omuz'] }),
    s('dik', '#6a7a98', '#e8e0d8', '#f8f8ff', { gen: 1.5, kal: 1.1, basR: 9, bacak: .6, bas: { tip: 'ayi', kulak: null, goz: 'keskin', agiz: 'dis' }, kuyruk: 'yuzgec', sus: ['buz_omuz'] }));
  L(14, s('ruh', '#c0b0f4', '#f0e8ff', '#9ae8ff', { kol: false, saydam: .7, ucar: 1, bas: { goz: 'iri', agiz: 'acik' } }),
    s('ruh', '#7464d0', '#e0d8ff', '#8af0ff', { ucar: 1, saydam: .75, bas: { goz: 'parlak', kulak: 'sivri' }, sus: ['yorunge'] }),
    s('ruh', '#34245e', '#c8b8ff', '#ff5aa0', { boy: 1.35, ucar: 1, saydam: .8, bas: { goz: 'parlak', kulak: 'boynuz', tac: 'hale', agiz: 'dis' }, sus: ['yorunge', 'zincir'] }));
  L(15, N('fener', '#3a3a5a', '#e0d0ff', '#b8a0ff', { ucar: 1, bas: { goz: 'iri' } }),
    N('fener', '#4a2a6a', '#e0d0ff', '#9aff8a', { taban: 'ruh', kollar: 1, ucar: 1, bas: { goz: 'parlak', agiz: 'yok' }, sus: ['yorunge'] }),
    s('ruh', '#1e1638', '#a090e0', '#9aff8a', { boy: 1.4, ucar: 1, saydam: .8, bas: { goz: 'parlak', agiz: 'dis', kulak: 'sivri', tac: 'hale' }, sus: ['zincir', 'yorunge'] }));
  L(16, s('bebek', '#b8865a', '#f0d8b0', '#e8e0d0', { bas: { kulak: 'yuvarlak', burun: 1 }, sirt: null }),
    s('dortayak', '#8a6440', '#e0c098', '#d8d0c0', { uz: .95, kal: 1.15, bacak: .7, kalinBacak: 1, pence: 1, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'badem' }, sirt: 'tas' }),
    s('dik', '#5a3e2a', '#d0b088', '#f0e0a0', { gen: 1.4, kal: 1.15, pence: 1, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis' }, sirt: 'tas', sus: ['kalkan_gogus'] }));
  L(17, s('bebek', '#f4dca0', '#fffaf0', '#e86a3a', { govde: 'armut', bas: { kulak: 'kedi', agiz: 'kedi', burun: 1, goz: 'boncuk' }, kuyruk: 'kedi' }),
    s('dortayak', '#e0a040', '#fff0d0', '#5a3a2a', { p: { d: '#4a2a1a' }, uz: 1.15, bas: { tip: 'kedi', kulak: 'kedi', goz: 'badem', agiz: 'kedi' }, kuyruk: 'kedi', desen: 'benek' }),
    s('dortayak', '#c8862a', '#fff0c8', '#8a3a1a', { p: { y: '#7a3a1a' }, uz: 1.3, kal: 1.2, bacak: 1.2, basR: 8.5, pence: 1, bas: { tip: 'kedi', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis' }, kuyruk: 'kedi', yele: 1 }));
  L(18, s('balik', '#3aa8c8', '#e0f8ff', '#ffd04a', { uz: .8, kal: .9 }),
    s('yilan', '#2a78a8', '#d0f0ff', '#5af0e0', { bas: { goz: 'badem', kulak: 'yuzgec' }, sirt: 'levha' }),
    s('yilan', '#183c74', '#a8e0ff', '#ffd04a', { kal: 1.3, basR: 8.5, bas: { goz: 'keskin', kulak: 'boynuz', agiz: 'dis' }, sirt: 'diken', desen: 'pul', kuyrukUc: 'yuzgec', sus: ['tepe_kristal'] }));
  L(19, s('bebek', '#f8f4ec', '#ffffff', '#5a4a3a', { bas: { kulak: 'sarkik', agiz: 'kedi' }, desen: null }),
    s('dortayak', '#f0ece0', '#ffffff', '#8a6a4a', { kal: 1.25, bacak: .9, kambur: 1, bas: { tip: 'boga', kulak: 'kocboynuz', goz: 'badem' }, kuyruk: 'top' }),
    s('dik', '#d8d8f0', '#ffffff', '#5a6ad8', { gen: 1.3, basR: 8, bas: { tip: 'boga', kulak: 'kocboynuz', goz: 'keskin', agiz: 'ciddi' }, yele: 1, sus: ['kivilcim'] }));

  // ---------------- 20–39 ----------------
  L(20, s('bocek', '#ffd040', '#fff4c0', '#2a2a3a', { p: { d: '#2a2a3a' }, kanat: 'bocek', desen: 'halka', ucar: 1, bas: { goz: 'iri' } }),
    s('dik', '#f0b820', '#fff0b0', '#3a2a1a', { p: { d: '#3a2a1a' }, kal: .9, kanat: 'bocek', kanatBoy: 1.2, desen: 'halka', bas: { tip: 'yuvarlak', kulak: 'anten', goz: 'badem' }, kuyruk: 'diken' }),
    s('dik', '#c88a10', '#fff0b0', '#ff7aa8', { p: { d: '#2a1a10' }, kal: 1.2, gen: .9, kanat: 'kelebek', kanatBoy: 1.5, desen: 'halka', bas: { tip: 'yuvarlak', kulak: 'anten', goz: 'keskin', tac: 'altin' }, kuyruk: 'diken' }));
  L(21, N('kure', '#a8b8c8', '#e8f0f8', '#4af0ff', { taban: 'ayak', bas: { goz: 'parlak' } }),
    N('robot', '#7888a8', '#d8e0f0', '#ff5a5a', { taban: 'bacak', kollar: 1 }),
    s('dev', '#4a5878', '#c8d0e0', '#4af0ff', { omuz: 1, yumruk: 1, gen: 1.1, bas: { goz: 'parlak', kulak: 'anten', agiz: 'yok' }, sirt: 'levha', sus: ['kivilcim'] }));
  L(22, s('balik', '#ffd04a', '#fff8d0', '#3a8ae8', { uz: .75, kal: 1.0 }),
    s('balik', '#3a6ad8', '#e8f0ff', '#ffe040', { uz: 1.15, goz: 'badem', desen: 'serit', sus: ['kivilcim'] }),
    s('yilan', '#1a2a6a', '#e0e8ff', '#ffe040', { kal: 1.15, bas: { goz: 'keskin', agiz: 'dis', kulak: 'simsek' }, sirt: 'simsek', kuyrukUc: 'simsek', sus: ['kivilcim'] }));
  L(23, s('salyangoz', '#e8a8c0', '#f8ecd8', '#ffe08a', { boy: .85 }),
    s('salyangoz', '#8a6a4a', '#d8f0c0', '#5ab84a', { kabuk: 1.15, sirt: 'yaprak', goz: 'badem' }),
    s('salyangoz', '#4a3a2a', '#a8d880', '#3a8a3a', { boy: 1.25, kabuk: 1.3, sirt: 'cicek', goz: 'keskin', agiz: 'ciddi', desen: 'damar', sus: ['tepe_yaprak'] }));
  L(24, s('bebek', '#8a6a4a', '#b8a080', '#5ab0d0', { bas: { kulak: null, agiz: 'acik' }, sus: ['damlalar'] }),
    s('dortayak', '#6a5038', '#a89070', '#3a8ab8', { uz: .9, kal: 1.3, bacak: .6, basR: 9, bas: { tip: 'surungen', goz: 'badem', agiz: 'acik' }, desen: 'benek', sus: ['damlalar'] }),
    s('dev', '#4a3828', '#8a7458', '#3ab8d0', { gen: 1.15, bas: { goz: 'keskin', agiz: 'acik' }, sirt: 'tas', sus: ['damlalar'] }));
  L(25, s('bebek', '#e8c8a8', '#fff0e0', '#c84a5a', { bas: { kulak: 'sarkik', goz: 'boncuk', agiz: 'ciddi' }, desen: 'cizgi' }),
    s('dik', '#d8a888', '#f8e8d8', '#a83a5a', { kal: .9, bas: { tip: 'yuvarlak', kulak: 'sarkik', goz: 'boncuk', agiz: 'dis' }, desen: 'cizgi', sus: ['zincir'] }),
    s('dik', '#6a4a6a', '#e8d0c0', '#ff4a6a', { kal: 1.3, gen: .9, basR: 7.5, bas: { tip: 'yuvarlak', kulak: 'sivri', goz: 'parlak', agiz: 'dis', tac: 'sorguc' }, desen: 'cizgi', sus: ['zincir', 'aura'] }));
  L(26, s('bebek', '#6a5a8a', '#c8b8d8', '#ff7a9a', { bas: { kulak: 'sivri', agiz: 'dis' }, kanat: 'zar' }),
    s('dik', '#4a3a6a', '#b8a8d0', '#ff5a7a', { kal: .9, kol: false, kanat: 'zar', kanatBoy: 1.4, bas: { tip: 'kemirgen', kulak: 'uzun', goz: 'badem', agiz: 'dis' }, ucar: 1, bacak: .6 }),
    s('dik', '#24183c', '#8a7aa8', '#ff3a5a', { kal: 1.25, kol: false, kanat: 'zar', kanatBoy: 1.9, pence: 1, bas: { tip: 'kurt', kulak: 'uzun', goz: 'keskin', agiz: 'dis' }, ucar: 1, sus: ['aura'] }));
  L(27, s('bebek', '#6ac8a0', '#f0ffe0', '#ffd04a', { govde: 'uzun', bas: { kulak: 'boynuz' }, kuyruk: 'surungen', kanat: 'zar' }),
    s('dortayak', '#3aa088', '#e0f8c8', '#ffc040', { bas: { tip: 'surungen', kulak: 'boynuz', goz: 'badem' }, kuyruk: 'surungen', sirt: 'levha', desen: 'pul' }),
    s('dik', '#1e6a6a', '#e8f0b0', '#ffc040', { kal: 1.3, gen: 1.1, kanat: 'zar', kanatBoy: 1.8, pence: 1, bas: { tip: 'surungen', kulak: 'boynuz', goz: 'keskin', agiz: 'dis' }, kuyruk: 'surungen', sirt: 'diken', desen: 'pul' }));
  L(28, s('bebek', '#3a4a6a', '#ffffff', '#ffb03a', { bas: { kulak: null, yuz: 'kus' } }),
    s('dik', '#2a3a5a', '#ffffff', '#ffb03a', { p: { g: '#ffb03a' }, kal: 1.1, gen: .95, kol: false, kanat: 'katli', bas: { tip: 'kus', goz: 'badem', gagaUz: .6 }, sus: ['boyun_atki'] }),
    s('dik', '#1a2440', '#f0f8ff', '#8ae0ff', { p: { g: '#ffc040' }, kal: 1.35, gen: 1.15, kol: false, kanat: 'katli', kanatBoy: 1.3, bas: { tip: 'kus', goz: 'keskin', gagaUz: .8, tac: 'kristal' }, sus: ['buz_omuz'] }));
  L(29, s('kus', '#b89a70', '#f0e0c8', '#ffb03a', { bacak: .3, boy: .9, bas: { goz: 'iri', kulak: 'tuy' } }),
    s('kus', '#6a5a7a', '#d8c8e0', '#ffd040', { boy: 1.1, bas: { goz: 'parlak', kulak: 'tuy', kanca: 1, gagaUz: .5 }, desen: 'benek' }),
    s('dik', '#3a2a5a', '#e0d0f0', '#ffd040', { kal: 1.2, gen: 1.25, kol: false, kanat: 'tuy', kanatBoy: 1.4, bas: { tip: 'kus', goz: 'parlak', kulak: 'tuy', kanca: 1, gagaUz: .5, tac: 'hale' }, desen: 'benek', sus: ['yildizlar'] }));
  L(30, N('kure', '#e83a3a', '#fff0e0', '#1c1428', { p: { d: '#1c1428' }, taban: 'ayak', desen: 'benek', bas: { goz: 'iri' } }),
    s('bocek', '#d82a2a', '#fff0e0', '#1c1428', { p: { d: '#1c1428' }, boy: 1.1, kanat: 'bocek', desen: 'benek', bas: { goz: 'badem' } }),
    s('bocek', '#8a8aa0', '#e0e0f0', '#e83a3a', { p: { d: '#e83a3a' }, boy: 1.45, desen: 'benek', bas: { goz: 'keskin', kulak: 'boynuz' }, sus: ['kalkan_gogus'] }));
  L(31, s('bebek', '#c8e8ff', '#ffffff', '#ff9ae8', { bas: { kulak: 'kristal' }, kuyruk: 'kristal', sus: ['tepe_kristal'] }),
    s('dortayak', '#9ad0f8', '#f4fcff', '#e88aff', { kanat: 'zar', bas: { tip: 'surungen', kulak: 'kristal', goz: 'badem' }, kuyruk: 'kristal', sirt: 'kristal' }),
    s('dik', '#5a8ae0', '#f0f8ff', '#ff8af0', { kal: 1.35, gen: 1.1, kanat: 'zar', kanatBoy: 1.9, pence: 1, bas: { tip: 'surungen', kulak: 'kristal', goz: 'keskin', agiz: 'dis', tac: 'kristal' }, kuyruk: 'kristal', sirt: 'kristal', sus: ['aura'] }));
  L(32, N('mum', '#7a5aa8', '#f8f0e0', '#c8a8ff', { taban: 'ayak', p: { ates2: null }, bas: { goz: 'iri' } }),
    N('samdan', '#5a3a8a', '#f4ead8', '#d8a83a', { bas: { goz: 'parlak', agiz: 'yok' }, kollar: 0 }),
    N('avize', '#2a1a4a', '#f4ead8', '#d8a83a', { ucar: 1, bas: { goz: 'parlak', agiz: 'dis' }, sus: ['aura'] }));
  L(33, s('ruh', '#d8e8f8', '#ffffff', '#a8c8f0', { kol: false, boy: .85, saydam: .65, ucar: 1, bas: { goz: 'kapali', agiz: 'acik' } }),
    s('ruh', '#8aa0c8', '#e8f0ff', '#5af0d0', { ucar: 1, saydam: .7, bas: { goz: 'yarik', agiz: 'acik', kulak: 'uzun' }, sus: ['kivilcim'] }),
    s('ruh', '#2a3a5a', '#b8c8e0', '#5affd0', { boy: 1.4, ucar: 1, saydam: .75, bas: { goz: 'parlak', agiz: 'acik', kulak: 'sarkik' }, sus: ['aura', 'kivilcim'] }));
  L(34, s('bebek', '#f0ece0', '#ffffff', '#6a5a8a', { bas: { kulak: null, goz: 'boncuk', agiz: 'dis' }, desen: 'cizgi' }),
    s('dik', '#e8e4d8', '#ffffff', '#7a5ab8', { kal: .95, gen: .8, bas: { tip: 'yuvarlak', goz: 'parlak', agiz: 'dis' }, desen: 'halka', sus: ['aura'] }),
    s('dik', '#d0c8b8', '#f8f4ec', '#9a5aff', { kal: 1.35, gen: .9, basR: 8, bas: { tip: 'surungen', goz: 'parlak', agiz: 'dis', kulak: 'boynuz', tac: 'altin' }, desen: 'halka', sus: ['aura', 'zincir'] }));
  L(35, N('goz', '#6a4a9a', '#e8e0ff', '#c8a8ff', { ucar: 1 }),
    N('goz', '#4a2a7a', '#e8e0ff', '#ff6ab8', { ucar: 1, boy: 1.15, taban: 'ruh', sus: ['yorunge'] }),
    N('goz', '#2a1a4a', '#e8e0ff', '#ffd040', { ucar: 1, boy: 1.4, taban: 'ruh', bas: { tac: 'hale' }, sus: ['yorunge', 'yildizlar'] }));
  L(36, N('sandik', '#a86a3a', '#e8c890', '#d8a83a', { taban: 'ayak', bas: { goz: 'iri' } }),
    N('sandik', '#7a3a2a', '#e8c890', '#e8c040', { taban: 'bacak', boy: 1.15, bas: { goz: 'keskin', agiz: 'dis' } }),
    N('sandik', '#3a1a2a', '#c8a880', '#ffd040', { taban: 'ruh', boy: 1.35, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'altin' }, sus: ['zincir', 'yildizlar'] }));
  L(37, s('balik', '#a8b8c8', '#e8f0f8', '#c8f0ff', { uz: .8, saydam: .6, goz: 'iri' }),
    s('balik', '#6a7a9a', '#d8e0f0', '#9af0ff', { uz: 1.1, saydam: .65, goz: 'parlak', agiz: 'dis', sus: ['aura'] }),
    s('yilan', '#2a3048', '#a8b8d0', '#9af0ff', { kal: 1.2, saydam: .7, bas: { goz: 'parlak', agiz: 'dis', kulak: 'yuzgec' }, kuyrukUc: 'yuzgec', sirt: 'diken', sus: ['zincir'] }));
  L(38, s('bebek', '#3a3440', '#6a6070', '#ff6a2a', { govde: 'yassi', bas: { kulak: 'kedi', goz: 'parlak' }, kuyruk: 'kedi', sus: ['kivilcim'] }),
    s('dortayak', '#2a2430', '#5a5060', '#ff6a2a', { p: { ates: '#ff5a1a' }, bas: { tip: 'kedi', kulak: 'kedi', goz: 'parlak', agiz: 'kedi' }, kuyruk: 'kedi', pence: 1, sirt: 'alev' }),
    s('dortayak', '#141018', '#3a3040', '#ff4a1a', { p: { ates: '#ff4a1a' }, uz: 1.35, kal: 1.15, bacak: 1.25, pence: 1, bas: { tip: 'kurt', kulak: 'sivri', goz: 'parlak', agiz: 'dis', iris: '#ff6a2a' }, kuyruk: 'alev', yele: 'alev', sirt: 'alev' }));
  L(39, s('kus', '#3a3450', '#5a5470', '#9a7aff', { bacak: .4, bas: { goz: 'iri' } }),
    s('kus', '#24203a', '#4a4460', '#8a6aff', { boy: 1.15, acik: 1, bas: { goz: 'keskin', kulak: 'tuy', gagaUz: 1 } }),
    s('dik', '#141024', '#3a3450', '#c08aff', { p: { g: '#3a3450' }, kal: 1.3, kol: false, kanat: 'tuy', kanatBoy: 1.8, pence: 1, bas: { tip: 'kus', goz: 'parlak', kulak: 'tuy', gagaUz: 1, tac: 'altin' }, kuyruk: 'tuy', sus: ['aura'] }));

  // ---------------- 40–59 ----------------
  L(40, s('bebek', '#4a4060', '#8a80a0', '#ffe070', { govde: 'armut', bas: { kulak: 'sivri', goz: 'parlak' }, kuyruk: 'tilki', sus: ['yildizlar'] }),
    s('dortayak', '#3a3050', '#7a7090', '#ffe070', { bas: { tip: 'kopek', kulak: 'sivri', goz: 'badem' }, kuyruk: 'tilki', desen: 'yildiz' }),
    s('dortayak', '#1e1830', '#5a5070', '#ffe070', { uz: 1.35, kal: 1.15, bacak: 1.3, pence: 1, bas: { tip: 'kurt', kulak: 'sivri', goz: 'keskin', agiz: 'dis', tac: 'hale' }, kuyruk: 'kabarik', yele: 1, desen: 'yildiz', sus: ['yildizlar'] }));
  L(41, s('orumcek', '#5a4a6a', '#a898b8', '#ff5a8a', { boy: .8 }),
    s('orumcek', '#3a2a4a', '#8a7aa0', '#ff3a6a', { desen: 'benek' }),
    s('orumcek', '#1a1024', '#6a5a80', '#ff2a5a', { boy: 1.4, desen: 'yildiz', sus: ['zincir', 'aura'] }));
  L(42, s('ruh', '#5a3a8a', '#c8a8f0', '#ffd040', { kol: false, boy: .85, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', kulak: 'sivri' } }),
    s('dik', '#3a2a6a', '#b8a0e0', '#ffd040', { kal: .95, bas: { tip: 'yuvarlak', kulak: 'boynuz', goz: 'parlak', agiz: 'dis' }, kuyruk: 'ince', sus: ['kivilcim'] }),
    s('ruh', '#1e1240', '#9a80d8', '#ffd040', { boy: 1.45, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', kulak: 'boynuz', tac: 'altin' }, sus: ['yorunge', 'aura'] }));
  L(43, s('bocek', '#6a6a8a', '#c8c8e0', '#ffe070', { kanat: 'kelebek', boy: .85, ucar: 1, bas: { goz: 'iri' } }),
    s('bocek', '#3a3a5a', '#9a9ab8', '#ffd040', { p: { d: '#ffd040' }, kanat: 'kelebek', desen: 'benek', ucar: 1, bas: { goz: 'badem' } }),
    s('bocek', '#141428', '#4a4a6a', '#ff8a3a', { p: { d: '#ffd040' }, boy: 1.45, kanat: 'kelebek', desen: 'halka', ucar: 1, bas: { goz: 'parlak', tac: 'hale' }, sus: ['aura'] }));
  L(44, s('yilan', '#9ae04a', '#f4ffd0', '#c83a8a', { kal: .7, basR: 6, bas: { goz: 'iri', agiz: 'gulum' } }),
    s('yilan', '#6ab83a', '#e8ffb8', '#a82a7a', { bas: { goz: 'yarik', agiz: 'dis' }, desen: 'benek' }),
    s('yilan', '#3a7a2a', '#e0f8a0', '#ff4ab0', { kal: 1.25, basR: 8, kapuson: 1, bas: { goz: 'yarik', agiz: 'dis', tac: 'altin' }, desen: 'halka' }));
  L(45, s('bebek', '#c88aff', '#f8e8ff', '#5ae05a', { p: { d: '#5ae05a' }, desen: 'benek', bas: { kulak: null, agiz: 'acik' } }),
    s('dortayak', '#9a5ad8', '#f0e0ff', '#5ae05a', { p: { d: '#5ae05a' }, uz: .85, kal: 1.1, bacak: .5, basR: 8.5, bas: { tip: 'surungen', goz: 'badem', agiz: 'acik' }, desen: 'benek', sirt: 'diken' }),
    s('dik', '#5a2a8a', '#e0c8ff', '#7aff4a', { p: { d: '#7aff4a' }, kal: 1.2, gen: 1.2, bas: { tip: 'surungen', goz: 'keskin', agiz: 'dis', kulak: 'anten', tac: 'altin' }, desen: 'benek', sirt: 'diken', kuyruk: 'ince' }));
  L(46, s('kiskac', '#c8a060', '#f0e0b0', '#a85ad8', { boy: .8, kuyruk: 'diken' }),
    s('kiskac', '#a8784a', '#e8d0a0', '#8a3ab8', { kuyruk: 'diken', desen: 'halka', goz: 'badem' }),
    s('kiskac', '#5a3a2a', '#c8a880', '#c03aff', { boy: 1.4, kuyruk: 'diken', desen: 'halka', goz: 'keskin', agiz: 'dis', sus: ['aura'] }));
  L(47, N('damla', '#9aff5a', '#e8ffd0', '#e8ff5a', { taban: 'ayak', bas: { goz: 'iri' } }),
    s('ruh', '#6ad83a', '#d8ffc0', '#c8ff3a', { kol: true, saydam: .7, bas: { goz: 'yarik', agiz: 'acik' }, sus: ['damlalar'] }),
    s('dev', '#3a9a2a', '#b8f090', '#e8ff3a', { gen: 1.2, saydam: .9, bas: { goz: 'parlak', agiz: 'acik' }, sus: ['damlalar', 'aura'] }));
  L(48, s('ahtapot', '#c8a8ff', '#f8f0ff', '#ff5aa0', { boy: .8, kol: 4, saydam: .7, ucar: 1, bas: { goz: 'iri' } }),
    s('ahtapot', '#9a6ad8', '#f0e8ff', '#ff5aa0', { kol: 6, uzunKafa: 1, saydam: .75, ucar: 1, bas: { goz: 'yarik', agiz: 'yok' }, desen: 'benek' }),
    s('ahtapot', '#5a2a9a', '#e0c8ff', '#ff3a8a', { boy: 1.35, kol: 7, uzunKafa: 1, saydam: .8, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'kristal' }, desen: 'halka', sus: ['aura'] }));
  L(49, N('mantar', '#8aa83a', '#e0e8b8', '#c8ff6a', { taban: 'ayak', bas: { goz: 'boncuk' } }),
    s('dik', '#6a8a3a', '#d0d8a8', '#9aff4a', { kal: .9, gen: 1.2, bas: { tip: 'yuvarlak', goz: 'yarik', agiz: 'dis' }, sirt: 'mantar', desen: 'benek' }),
    s('dev', '#3a5a2a', '#a8b880', '#c8ff4a', { gen: 1.15, bas: { goz: 'parlak', agiz: 'dis', tac: 'sorguc' }, sirt: 'mantar', desen: 'benek', sus: ['aura'] }));
  L(50, N('vida', '#b8c0d0', '#e8ecf4', '#ffb84a', { taban: 'ayak' }),
    N('cark', '#8a94a8', '#d8e0ec', '#ffb84a', { taban: 'bacak', kollar: 1, bas: { goz: 'badem' } }),
    s('dev', '#5a6478', '#c8d0e0', '#ffb84a', { gen: 1.2, omuz: 1, yumruk: 1, bas: { goz: 'parlak', kulak: 'anten', agiz: 'ciddi' }, sirt: 'levha' }));
  L(51, s('kus', '#c8d0e0', '#f0f4ff', '#5a8ad8', { bacak: .4, boy: .9 }),
    s('kus', '#9aa4b8', '#e8ecf4', '#3a6ad8', { acik: 1, bas: { goz: 'badem', kanca: 1 } }),
    s('kus', '#5a6478', '#d8e0ec', '#ff4a4a', { boy: 1.35, acik: 1, bas: { goz: 'keskin', kanca: 1, kulak: 'tuy' }, sirt: 'levha' }));
  L(52, s('bebek', '#a8b0c0', '#e0e4ec', '#d83a3a', { bas: { kulak: 'yuvarlak', goz: 'badem' }, sus: ['kalkan_gogus'] }),
    s('dik', '#7a8498', '#d0d8e4', '#d83a3a', { kal: 1.05, gen: 1.2, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'keskin' }, sus: ['kalkan_gogus'] }),
    s('dev', '#4a5468', '#c0c8d8', '#d8a83a', { gen: 1.3, omuz: 1, bas: { goz: 'keskin', kulak: 'kocboynuz', tac: 'sorguc' }, sus: ['kalkan_gogus'] }));
  L(53, s('bocek', '#b8c0c8', '#e8ecf0', '#4ac8ff', { boy: .85, bas: { goz: 'iri' } }),
    s('bocek', '#d8a848', '#fff0c0', '#8a5a2a', { boy: 1.1, kanat: 'bocek', bas: { goz: 'badem', kulak: 'boynuz' } }),
    s('bocek', '#a8682a', '#f0c880', '#3a2a1a', { boy: 1.5, bas: { goz: 'keskin', kulak: 'kocboynuz' }, desen: 'damar', sus: ['kalkan_gogus'] }));
  L(54, N('gem', '#5ad0a8', '#e0fff4', '#ffffff', { taban: 'ayak' }),
    N('kaya', '#7a6a68', '#c8b8b0', '#5ad0a8', { taban: 'bacak', kollar: 1, sus: ['tepe_kristal'] }),
    s('dev', '#4a4048', '#a89898', '#5af0c0', { gen: 1.25, omuz: 1, bas: { goz: 'parlak', kulak: 'kristal' }, sirt: 'kristal', desen: 'damar' }));
  L(55, s('bebek', '#ffe0f0', '#ffffff', '#ff8ac8', { bas: { kulak: 'yaprak' }, sus: ['tepe_cicek', 'damlalar'] }),
    s('dik', '#ffc8e0', '#ffffff', '#ff6ab0', { kal: .9, gen: .85, kol: false, kanat: 'kelebek', bas: { tip: 'yuvarlak', goz: 'badem', kulak: 'yaprak' }, sus: ['tepe_cicek'], ucar: 1 }),
    s('dik', '#ff9ac0', '#fff4f8', '#ffd040', { kal: 1.3, gen: .9, kol: false, kanat: 'kelebek', kanatBoy: 1.7, bas: { tip: 'yuvarlak', goz: 'badem', kulak: 'yaprak', tac: 'hale' }, sus: ['tepe_cicek', 'yildizlar'], ucar: 1 }));
  L(56, s('bebek', '#fff0f8', '#ffffff', '#ff9ad8', { bas: { kulak: 'yuvarlak', agiz: 'kedi' }, kuyruk: 'top' }),
    N('bulut', '#f8e8ff', '#ffffff', '#ff8ad0', { ucar: 1, bas: { goz: 'kapali' } }),
    N('bulut', '#d8c8ff', '#ffffff', '#ffd040', { ucar: 1, boy: 1.4, bas: { goz: 'kapali', tac: 'hale' }, sus: ['yildizlar'] }));
  L(57, N('yildiz', '#ffe060', '#fff8d0', '#ff8ad0', { ucar: 1 }),
    N('yildiz', '#ffc840', '#fff4c0', '#8a8aff', { ucar: 1, boy: 1.15, taban: 'ruh', kollar: 1, sus: ['yildizlar'] }),
    N('yildiz', '#ffb030', '#fff0b0', '#5a5aff', { ucar: 1, boy: 1.5, bas: { goz: 'badem', tac: 'hale' }, sus: ['yorunge', 'yildizlar'] }));
  L(58, s('bebek', '#e8e0f8', '#ffffff', '#ffd860', { govde: 'armut', bas: { kulak: 'uzun' }, kuyruk: 'top' }),
    s('dik', '#d0c8f0', '#ffffff', '#ffd040', { kal: .9, bacak: 1.4, bas: { tip: 'kemirgen', kulak: 'uzun', goz: 'badem' }, kuyruk: 'top', sus: ['yildizlar'] }),
    s('dortayak', '#9a90d8', '#f8f4ff', '#ffe060', { uz: 1.05, bacak: 1.4, bas: { tip: 'kemirgen', kulak: 'uzun', goz: 'badem', tac: 'hale' }, kuyruk: 'top', desen: 'yildiz', sus: ['yildizlar'] }));
  L(59, s('bebek', '#e8c090', '#fff4e0', '#ffffff', { bas: { kulak: 'uzun' }, desen: 'benek' }),
    s('dortayak', '#e0a870', '#fff0d8', '#fff8c0', { uz: .95, bacak: 1.5, bas: { tip: 'at', kulak: 'boynuz', goz: 'badem' }, kuyruk: 'top', desen: 'benek' }),
    s('dortayak', '#f4f0ff', '#ffffff', '#ffd860', { uz: 1.15, bacak: 1.6, basR: 7.5, bas: { tip: 'at', kulak: 'geyik', goz: 'badem', tac: 'hale' }, kuyruk: 'kabarik', sus: ['yildizlar', 'aura'] }));

  // ---------------- 60–79 ----------------
  L(60, N('cicek', '#fff0a0', '#fffbe0', '#ffffff', { p: { cicek: '#ffffff' }, taban: 'ayak' }),
    s('dik', '#8a7ad8', '#f0e8ff', '#ffe060', { p: { cicek: '#a88aff' }, kal: .95, gen: .85, bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem' }, sirt: 'cicek', sus: ['tepe_cicek'] }),
    s('dik', '#d83a5a', '#ffe8f0', '#ffd040', { p: { cicek: '#ff4a6a' }, kal: 1.3, gen: .95, kanat: 'kelebek', bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem', tac: 'altin' }, sirt: 'cicek', sus: ['tepe_cicek', 'yildizlar'] }));
  L(61, N('nazar', '#2a5ad8', '#ffffff', '#5ab0f0', { ucar: 1 }),
    N('nazar', '#2a4ab8', '#ffffff', '#ffd040', { taban: 'ruh', kollar: 1, boy: 1.2, ucar: 1, sus: ['yorunge'] }),
    N('nazar', '#1a3090', '#ffffff', '#ffd040', { taban: 'ruh', boy: 1.5, ucar: 1, bas: { tac: 'altin' }, sus: ['yorunge', 'yildizlar'] }));
  L(62, N('fincan', '#f4f0e8', '#ffffff', '#c83a3a', { taban: 'ayak' }),
    N('caydanlik', '#c83a3a', '#fff0e0', '#ffd040', { taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    s('ruh', '#5a2a3a', '#e8c8b8', '#ffd040', { boy: 1.35, ucar: 1, bas: { goz: 'parlak', agiz: 'gulum', kulak: 'sarkik', tac: 'sorguc' }, sus: ['yorunge', 'aura'] }));
  L(63, s('bebek', '#b8a8e8', '#f0e8ff', '#ffd060', { bas: { kulak: 'sarkik', goz: 'kapali', agiz: 'acik' }, sus: ['yildizlar'] }),
    s('dortayak', '#8a7ac8', '#e8e0ff', '#ffd060', { uz: .9, kal: 1.25, bacak: .6, basR: 9, bas: { tip: 'ayi', kulak: 'sarkik', goz: 'kapali', agiz: 'acik' }, desen: 'yildiz' }),
    s('ruh', '#3a2a6a', '#b8a8e0', '#ffd060', { boy: 1.45, ucar: 1, bas: { goz: 'kapali', agiz: 'gulum', kulak: 'sarkik', tac: 'hale' }, sus: ['yildizlar', 'yorunge'] }));
  L(64, s('bebek', '#ff9ad8', '#fff0f8', '#8a5aff', { govde: 'uzun', bas: { kulak: 'anten', goz: 'parlak' }, sus: ['aura'] }),
    s('dik', '#d86ac0', '#ffe8f8', '#8a5aff', { kal: .9, gen: .85, bas: { tip: 'kedi', kulak: 'kedi', goz: 'parlak', agiz: 'kedi' }, kuyruk: 'kedi', sus: ['aura'] }),
    s('dik', '#7a3a9a', '#f0d8ff', '#ffd040', { kal: 1.3, gen: .9, basR: 9, bas: { tip: 'yuvarlak', kulak: 'anten', goz: 'parlak', agiz: 'ciddi', tac: 'kristal' }, sus: ['yorunge', 'aura'], ucar: 1, bacak: .5 }));
  L(65, N('muska', '#d84a3a', '#fff0d8', '#ffd040', { taban: 'ayak' }),
    N('muska', '#a83a5a', '#fff0d8', '#ffd040', { taban: 'ruh', kollar: 1, boy: 1.2, ucar: 1, sus: ['yildizlar'] }),
    s('ruh', '#5a1a3a', '#e8c8b8', '#ffd040', { boy: 1.4, ucar: 1, bas: { goz: 'parlak', agiz: 'ciddi', kulak: 'uzun', tac: 'altin' }, desen: 'yildiz', sus: ['yorunge', 'zincir'] }));
  L(66, N('alevruh', '#ffa030', '#fff0b0', '#ff4a2a', { p: { ates: '#ff9a2a' }, ucar: 1 }),
    s('ruh', '#ff6a2a', '#ffe0a0', '#ffd040', { ucar: 1, bas: { goz: 'keskin', agiz: 'dis', kulak: 'alev' }, sus: ['kivilcim'] }),
    s('dik', '#c82a1a', '#ffd070', '#ffe040', { kal: 1.25, gen: 1.05, basR: 8, bas: { tip: 'yuvarlak', kulak: 'alev', goz: 'keskin', agiz: 'dis', tac: 'altin' }, yele: 'alev', kuyruk: 'alev', sus: ['tepe_alev', 'kivilcim'] }));
  L(67, N('kaya', '#5a4038', '#a88a70', '#ff6a1a', { taban: 'ayak', desen: 'damar', sus: ['tepe_alev'] }),
    s('dortayak', '#4a3430', '#9a7a68', '#ff5a1a', { uz: 1.0, kal: 1.35, bacak: .7, kalinBacak: 1, kambur: 1, bas: { tip: 'surungen', goz: 'parlak', agiz: 'dis' }, sirt: 'alev', desen: 'damar' }),
    N('volkan', '#3a2a28', '#8a6a58', '#ff4a1a', { taban: 'bacak', kollar: 1, boy: 1.35, bas: { goz: 'parlak', agiz: 'dis' } }));
  L(68, s('dortayak', '#e88a3a', '#fff0d0', '#ff4a2a', { uz: .85, bacak: 1.3, basR: 7, bas: { tip: 'at', kulak: 'sivri', goz: 'iri' }, kuyruk: 'alev' }),
    s('dortayak', '#d8502a', '#ffe0b0', '#ffd040', { uz: 1.1, bacak: 1.45, basR: 7, bas: { tip: 'at', kulak: 'sivri', goz: 'badem' }, kuyruk: 'alev', yele: 'alev' }),
    s('dortayak', '#801a14', '#ffc870', '#ffe040', { uz: 1.3, kal: 1.1, bacak: 1.6, basR: 7.5, kanat: 'tuy', bas: { tip: 'at', kulak: 'boynuz', goz: 'keskin' }, kuyruk: 'alev', yele: 'alev', sus: ['tepe_alev'] }));
  L(69, s('kus', '#ff8a3a', '#ffe8c0', '#ffd040', { bacak: .4, boy: .9, sus: ['tepe_alev'] }),
    s('kus', '#e85a2a', '#ffd8a0', '#ffe040', { acik: 1, kuyruk: 'alev', bas: { goz: 'badem', kulak: 'alev' } }),
    s('kus', '#a82a1a', '#ffc870', '#ffe040', { boy: 1.4, acik: 1, kuyruk: 'alev', bas: { goz: 'keskin', kanca: 1, kulak: 'alev' }, sus: ['yele_alev'] }));
  L(70, s('ahtapot', '#ff8a7a', '#fff0e8', '#5a3a8a', { boy: .85, kol: 4 }),
    s('ahtapot', '#c84a6a', '#ffe0e8', '#3a2a5a', { kol: 6, uzunKafa: 1, desen: 'benek', bas: { goz: 'badem' } }),
    s('ahtapot', '#3a1a4a', '#c8a0d8', '#1c1428', { boy: 1.4, kol: 8, uzunKafa: 1, desen: 'benek', bas: { goz: 'keskin', agiz: 'ciddi' }, sus: ['damlalar'] }));
  L(71, s('kiskac', '#ff8a6a', '#ffe8d8', '#ffd040', { boy: .75 }),
    s('kiskac', '#e85a3a', '#ffe0c8', '#ff3a3a', { goz: 'badem', desen: 'benek' }),
    s('kiskac', '#c82a4a', '#ffd0d8', '#ff8ab0', { boy: 1.35, goz: 'keskin', agiz: 'dis', sirt: 'kristal', sus: ['tepe_kristal'] }));
  L(72, s('dortayak', '#6ab858', '#f0f8d0', '#a8784a', { uz: .85, kal: 1.1, bacak: .6, basR: 7.5, kambur: 1, bas: { tip: 'surungen', goz: 'iri' }, sirt: 'levha' }),
    s('dortayak', '#4a8a48', '#e0f0b8', '#8a5a3a', { kal: 1.35, bacak: .65, kalinBacak: 1, kambur: 1, bas: { tip: 'surungen', goz: 'badem' }, sirt: 'tas' }),
    s('dortayak', '#2a5a38', '#c8e0a0', '#5a4a3a', { uz: 1.4, kal: 1.6, bacak: .7, kalinBacak: 1, kambur: 1, bas: { tip: 'surungen', goz: 'keskin', agiz: 'ciddi' }, sirt: 'yaprak', sus: ['tepe_yaprak'] }));
  L(73, s('balik', '#3a4a7a', '#8a9ab8', '#ffe060', { uz: .8, goz: 'iri', sus: ['tepe_kristal'] }),
    N('fener', '#2a3a6a', '#7a8ab0', '#fff080', { ucar: 1, taban: 'ruh', bas: { goz: 'parlak' } }),
    s('balik', '#141a38', '#3a4a6a', '#9affea', { uz: 1.35, kal: 1.3, goz: 'parlak', agiz: 'dis', desen: 'yildiz', sus: ['tepe_kristal', 'yildizlar'] }));
  L(74, N('mercan', '#ff7a8a', '#fff0f0', '#ffd040', {}),
    s('ruh', '#ff5a7a', '#ffe0e8', '#ffd040', { ucar: 1, saydam: .8, bas: { goz: 'badem', kulak: 'kristal' }, sirt: 'kristal', sus: ['damlalar'] }),
    s('dev', '#c83a5a', '#ffd0d8', '#5af0e0', { gen: 1.2, bas: { goz: 'keskin', kulak: 'kristal', tac: 'kristal' }, sirt: 'kristal', sus: ['damlalar'] }));
  L(75, N('tohum', '#a8783a', '#e8d0a0', '#5ab84a', { taban: 'ayak' }),
    N('fidan', '#7a5a2a', '#e0c8a0', '#5ab84a', { taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    N('agac', '#5a3a1a', '#c8a878', '#3a8a3a', { p: { bitki: '#3a9a3a' }, taban: 'bacak', boy: 1.15, bas: { goz: 'keskin', agiz: 'ciddi' } }));
  L(76, s('bebek', '#7ac85a', '#e8f8c8', '#ff6a8a', { sirt: null, desen: 'cizgi', bas: { kulak: null }, sus: ['tepe_cicek'] }),
    N('kaktus', '#5aa848', '#e0f0c0', '#ff6a8a', { taban: 'ayak', bas: { goz: 'badem' } }),
    s('dev', '#3a7a3a', '#d0e8a0', '#ff5a8a', { gen: 1.1, kal: 1.2, bas: { goz: 'keskin', agiz: 'ciddi' }, sirt: 'diken', sus: ['tepe_cicek'] }));
  L(77, s('bebek', '#8ad860', '#f0ffd0', '#e83a5a', { bas: { kulak: 'yaprak', agiz: 'dis' } }),
    N('kapan', '#5ab848', '#e8f8c0', '#e83a5a', { taban: 'ayak', bas: { goz: 'badem' } }),
    N('kapan', '#2a7a3a', '#d8f0a0', '#c82a4a', { boy: 1.35, taban: 'bacak', bas: { goz: 'keskin' }, sus: ['damlalar'] }));
  L(78, s('bebek', '#6a9a4a', '#c8e0a0', '#e8e070', { bas: { kulak: 'yaprak', goz: 'boncuk' }, desen: 'benek' }),
    s('dortayak', '#4a7a3a', '#a8c880', '#c8d860', { uz: .9, kal: 1.2, bacak: .7, kalinBacak: 1, bas: { tip: 'ayi', kulak: 'yaprak', goz: 'badem' }, sirt: 'yaprak' }),
    s('dev', '#2a4a2a', '#8aa860', '#e0e060', { gen: 1.25, bas: { goz: 'keskin', kulak: 'yaprak' }, sirt: 'yaprak', desen: 'benek', sus: ['tepe_yaprak'] }));
  L(79, N('ucurtma', '#ff5a5a', '#fff0e0', '#ffd040', { ucar: 1 }),
    s('kus', '#e8d8b0', '#fff8e8', '#ff5a5a', { acik: 1, desen: 'cizgi', bas: { goz: 'badem' }, kuyruk: 'ince' }),
    N('degirmen', '#c8b8a0', '#f8f0e0', '#ff5a5a', { taban: 'bacak', boy: 1.3, kollar: 1, bas: { goz: 'keskin' } }));

  // ---------------- 80–99 ----------------
  L(80, N('hindiba', '#f8f8ff', '#ffffff', '#ffe040', { ucar: 0 }),
    N('hindiba', '#ffe060', '#ffffff', '#ffd040', { ucar: 1, taban: 'ruh', kollar: 1, bas: { goz: 'badem' } }),
    s('ruh', '#e8e8f8', '#ffffff', '#ffe040', { boy: 1.35, ucar: 1, bas: { goz: 'keskin', kulak: 'tuy', agiz: 'acik' }, sus: ['kivilcim', 'yorunge'] }));
  L(81, s('kus', '#c89a6a', '#fff0d8', '#3a2a1a', { bacak: .4, boy: .9, bas: { kanca: 1 } }),
    s('kus', '#a8784a', '#f8e8d0', '#3a2a1a', { acik: 1, desen: 'benek', bas: { goz: 'keskin', kanca: 1 } }),
    s('dik', '#6a4428', '#f0e0c8', '#ffd040', { p: { g: '#f0c040' }, kal: 1.3, kol: false, kanat: 'tuy', kanatBoy: 1.9, pence: 1, bas: { tip: 'kus', goz: 'keskin', kanca: 1, kulak: 'tuy', gagaUz: .7 }, kuyruk: 'tuy', desen: 'benek' }));
  L(82, N('girdap', '#9ae0f0', '#ffffff', '#5ab0f0', { ucar: 1 }),
    N('girdap', '#5ab0e0', '#e8f8ff', '#ffffff', { ucar: 1, boy: 1.2, kollar: 1, bas: { goz: 'keskin' }, sus: ['kivilcim'] }),
    s('ruh', '#2a6aa8', '#c8f0ff', '#ffffff', { boy: 1.4, ucar: 1, bas: { goz: 'parlak', agiz: 'acik', kulak: 'tuy', tac: 'hale' }, sus: ['yorunge', 'kivilcim'] }));
  L(83, s('kirkayak', '#e8c890', '#fff4d8', '#a8783a', { halka: 4, bas: { goz: 'iri', kulak: null } }),
    s('kirkayak', '#c8a060', '#f8e8c0', '#8a5a2a', { halka: 6, boy: 1.15, bas: { goz: 'badem', kulak: 'boynuz' } }),
    s('yilan', '#a8783a', '#f0d8a0', '#ff8a3a', { kal: 1.35, basR: 9, bas: { goz: 'keskin', agiz: 'dis', kulak: 'boynuz' }, sirt: 'tas', desen: 'halka' }));
  L(84, N('totem', '#a8885a', '#e0d0b0', '#d84a3a', { taban: 'ayak' }),
    N('totem', '#8a6a48', '#d8c8a8', '#3a8ad8', { taban: 'bacak', boy: 1.2, kollar: 1, bas: { goz: 'keskin', agiz: 'ciddi' } }),
    s('dev', '#6a5038', '#c8b090', '#ffd040', { gen: 1.1, kal: 1.2, bas: { goz: 'parlak', agiz: 'ciddi', kulak: 'tuy', tac: 'sorguc' }, desen: 'halka', sus: ['aura'] }));
  L(85, s('bebek', '#d8ccb0', '#f8f0e0', '#8a7a68', { bas: { kulak: null, goz: 'boncuk' }, desen: 'halka', kuyruk: 'surungen' }),
    s('dortayak', '#c0b49a', '#f0e8d8', '#7a6a58', { bas: { tip: 'surungen', goz: 'badem', agiz: 'dis' }, kuyruk: 'surungen', desen: 'halka', sirt: 'levha' }),
    s('dik', '#8a7e68', '#e8dcc8', '#ffb040', { kal: 1.35, gen: 1.1, pence: 1, bas: { tip: 'surungen', goz: 'parlak', agiz: 'dis', kulak: 'boynuz' }, kuyruk: 'surungen', desen: 'halka', sirt: 'diken' }));
  L(86, N('gem', '#e8e0ff', '#ffffff', '#c8a8ff', { taban: 'ayak' }),
    N('gem', '#9a5ad8', '#f0e0ff', '#e8c8ff', { taban: 'bacak', kollar: 1, boy: 1.2 }),
    s('dev', '#c8e8ff', '#ffffff', '#ff8af0', { gen: 1.2, bas: { goz: 'parlak', kulak: 'kristal', tac: 'kristal' }, sirt: 'kristal', sus: ['aura'] }));
  L(87, s('bebek', '#a8988a', '#e0d8c8', '#6a5a4a', { govde: 'yassi', bas: { kulak: 'kocboynuz', goz: 'badem' } }),
    s('dortayak', '#8a7a6a', '#d0c4b0', '#5a4a3a', { kal: 1.3, bacak: .9, kalinBacak: 1, bas: { tip: 'boga', kulak: 'boynuz', goz: 'keskin' }, sirt: 'tas' }),
    s('dortayak', '#5a4a40', '#b8a890', '#ff8a3a', { uz: 1.35, kal: 1.55, bacak: 1, kalinBacak: 1, kambur: 1, basR: 9, bas: { tip: 'boga', kulak: 'kocboynuz', goz: 'keskin', agiz: 'ciddi' }, sirt: 'tas', desen: 'damar' }));
  L(88, s('yilan', '#3a3a4a', '#8a8a9a', '#ffe040', { kal: .65, basR: 5.5, bas: { goz: 'iri' } }),
    s('yilan', '#2a4a8a', '#a8c0e0', '#ffe040', { bas: { goz: 'badem', kulak: 'simsek' }, desen: 'halka', sus: ['kivilcim'] }),
    s('yilan', '#1a1a3a', '#5a6a9a', '#ffe040', { kal: 1.3, basR: 8.5, bas: { goz: 'parlak', kulak: 'simsek', agiz: 'dis' }, sirt: 'simsek', kuyrukUc: 'simsek', sus: ['kivilcim', 'aura'] }));
  L(89, N('ampul', '#fff080', '#fffbe0', '#ffd040', { taban: 'ayak' }),
    N('lamba', '#f8d040', '#fff8d0', '#ffe040', { kollar: 1, bas: { goz: 'badem' } }),
    s('ruh', '#ffe040', '#ffffff', '#5a6aff', { boy: 1.4, ucar: 1, bas: { goz: 'parlak', kulak: 'simsek', tac: 'hale' }, sus: ['kivilcim', 'yorunge'] }));
  L(90, s('bebek', '#c8c8d8', '#f0f0f8', '#ffe040', { bas: { kulak: 'kedi' }, kuyruk: 'simsek', sus: ['kivilcim'] }),
    s('dortayak', '#9aa0b8', '#e8ecf4', '#ffe040', { bas: { tip: 'kedi', kulak: 'kedi', goz: 'badem' }, kuyruk: 'simsek', pence: 1, desen: 'serit' }),
    s('dortayak', '#2a3048', '#8a90a8', '#ffe040', { p: { d: '#ffe040' }, uz: 1.3, kal: 1.15, bacak: 1.25, pence: 1, bas: { tip: 'kedi', kulak: 'simsek', goz: 'keskin', agiz: 'dis' }, kuyruk: 'simsek', desen: 'serit', sus: ['kivilcim'] }));
  L(91, s('bebek', '#7a8ab8', '#d8e0f8', '#ffe040', { bas: { kulak: 'tuy', yuz: 'kus' }, kanat: 'tuy' }),
    s('kus', '#5a6aa0', '#d0d8f0', '#ffe040', { acik: 1, bas: { goz: 'keskin', kulak: 'simsek' }, kuyruk: 'simsek' }),
    s('kus', '#2a3a7a', '#c0c8f0', '#ffe040', { boy: 1.45, acik: 1, bas: { goz: 'parlak', kulak: 'simsek', kanca: 1 }, kuyruk: 'simsek', sus: ['kivilcim'] }));
  L(92, N('kartanesi', '#c8f0ff', '#ffffff', '#5ab8f0', { ucar: 1 }),
    s('ruh', '#a8d8f8', '#ffffff', '#5ab8f0', { ucar: 1, saydam: .8, bas: { goz: 'badem', kulak: 'buz' }, sus: ['buz_omuz'] }),
    N('kartanesi', '#5a9ae0', '#e8f8ff', '#ffffff', { ucar: 1, boy: 1.45, bas: { goz: 'keskin', tac: 'kristal' }, sus: ['aura', 'yildizlar'] }));
  L(93, s('bebek', '#f8f8ff', '#ffffff', '#8ad0ff', { govde: 'yassi', bas: { kulak: 'sivri', goz: 'kapali' }, kuyruk: 'tilki' }),
    s('dortayak', '#e8f0f8', '#ffffff', '#5ab0f0', { bas: { tip: 'kopek', kulak: 'sivri', goz: 'badem' }, kuyruk: 'kabarik' }),
    s('dortayak', '#b8d0f0', '#ffffff', '#3a7ad8', { uz: 1.25, bacak: 1.25, bas: { tip: 'kopek', kulak: 'buz', goz: 'keskin', tac: 'kristal' }, kuyruk: 'dokuz', sus: ['buz_omuz'] }));
  L(94, N('kardan', '#ffffff', '#ffffff', '#d83a3a', {}),
    N('kardan', '#f0f8ff', '#ffffff', '#3a6ad8', { boy: 1.25, kollar: 1, bas: { goz: 'keskin', tac: 'sorguc' } }),
    s('dev', '#c8e0f8', '#ffffff', '#3a8ad8', { gen: 1.3, omuz: 1, bas: { goz: 'parlak', kulak: 'buz', agiz: 'dis' }, sirt: 'buz', sus: ['buz_omuz'] }));
  L(95, s('bebek', '#a8785a', '#d8b898', '#f8f0e0', { bas: { kulak: 'sarkik', burun: 1 } }),
    s('dortayak', '#8a5a40', '#c8a080', '#f8f4e8', { kal: 1.35, bacak: .9, kalinBacak: 1, kambur: 1, basR: 9, bas: { tip: 'ayi', kulak: 'sarkik', goz: 'badem' }, sus: ['buz_omuz'] }),
    s('dortayak', '#5a3a2a', '#a88060', '#e8f8ff', { uz: 1.4, kal: 1.65, bacak: 1.0, kalinBacak: 1, kambur: 1, basR: 10, bas: { tip: 'ayi', kulak: 'sarkik', goz: 'keskin', agiz: 'dis' }, sirt: 'buz' }));
  L(96, s('ruh', '#e0f4ff', '#ffffff', '#8ad8ff', { kol: false, boy: .85, saydam: .7, ucar: 1, bas: { goz: 'iri', agiz: 'kedi' } }),
    s('ruh', '#a8d8f8', '#ffffff', '#5ab0f0', { ucar: 1, saydam: .75, bas: { goz: 'badem', kulak: 'buz' }, sus: ['buz_omuz', 'kivilcim'] }),
    s('dik', '#6aa0e0', '#f0f8ff', '#e8f8ff', { kal: 1.35, gen: .85, kol: true, bas: { tip: 'yuvarlak', goz: 'badem', kulak: 'buz', tac: 'kristal' }, sus: ['buz_omuz', 'aura'], ucar: 1, bacak: .4 }));
  L(97, s('yilan', '#4a3a8a', '#c8b8ff', '#ffd040', { kal: .7, basR: 6, desen: 'yildiz', bas: { goz: 'iri' } }),
    s('yilan', '#2a1e6a', '#a898f0', '#ffe060', { desen: 'yildiz', bas: { goz: 'badem', kulak: 'boynuz' }, sus: ['yildizlar'] }),
    s('yilan', '#120c3a', '#7a6ad8', '#ffe060', { kal: 1.3, basR: 8.5, desen: 'yildiz', bas: { goz: 'parlak', kulak: 'boynuz', tac: 'hale' }, sirt: 'kristal', sus: ['yorunge', 'yildizlar'] }));
  L(98, s('bebek', '#c88a4a', '#f0d8b0', '#ffd040', { bas: { kulak: 'boynuz', agiz: 'dis' }, kuyruk: 'surungen' }),
    s('dortayak', '#a8683a', '#e8c890', '#e8c040', { kal: 1.25, kalinBacak: 1, pence: 1, bas: { tip: 'surungen', kulak: 'boynuz', goz: 'keskin', agiz: 'dis' }, kuyruk: 'diken', sirt: 'tas' }),
    s('dik', '#6a4028', '#d8b080', '#ffd040', { kal: 1.35, gen: 1.3, kanat: 'zar', kanatBoy: 1.6, pence: 1, bas: { tip: 'surungen', kulak: 'kocboynuz', goz: 'keskin', agiz: 'dis' }, kuyruk: 'diken', sirt: 'tas' }));
  L(99, s('bebek', '#8a5ad8', '#e8d8ff', '#ff5a8a', { bas: { kulak: 'boynuz' }, kuyruk: 'surungen' }),
    s('dortayak', '#6a3ab8', '#d8c8ff', '#ff4a7a', { boyun: 1.1, bas: { tip: 'surungen', kulak: 'boynuz', goz: 'keskin', agiz: 'dis' }, kuyruk: 'surungen', sirt: 'diken', sus: ['yele_alev'] }),
    s('yilan', '#3a1a7a', '#b8a0f0', '#ff3a6a', { kal: 1.35, basR: 9, kapuson: 1, bas: { goz: 'keskin', agiz: 'dis', kulak: 'boynuz', tac: 'altin' }, sirt: 'diken', desen: 'pul' }));

  // ---------------- 100–119 ----------------
  L(100, s('bebek', '#f0d870', '#fff8d8', '#d86a3a', { bas: { kulak: null, agiz: 'acik' }, kuyruk: 'balik' }),
    N('kure', '#e0b850', '#fff0c8', '#c84a2a', { boy: 1.15, sirt: null, sus: ['kivilcim'], desen: 'benek', bas: { goz: 'badem', agiz: 'acik' } }),
    s('balik', '#a86a2a', '#f8e0a0', '#8a2a5a', { uz: 1.1, kal: 1.5, goz: 'keskin', agiz: 'dis', desen: 'benek', sus: ['tepe_kristal'] }));
  L(101, s('denizati', '#f0a040', '#ffe8b0', '#5af0ff', { boy: .8 }),
    s('denizati', '#e07a2a', '#ffe0a0', '#3ad8f0', { goz: 'badem', yele: 1 }),
    s('denizati', '#a03a1a', '#ffc870', '#3af0ff', { boy: 1.4, goz: 'keskin', yele: 1, tac: 'kristal' }));
  L(102, s('vatoz', '#5a8ab8', '#e0f0ff', '#ffd040', { boy: .8, desen: 'benek' }),
    s('vatoz', '#3a5a8a', '#c8e0f8', '#5af0e0', { pelerin: 1, desen: 'benek', goz: 'badem' }),
    s('vatoz', '#141838', '#4a5a8a', '#9a5aff', { boy: 1.4, pelerin: 1, desen: 'yildiz', goz: 'keskin', sus: ['yildizlar'] }));
  L(103, N('istiridye', '#c8b8d8', '#fff0ff', '#ffffff', {}),
    N('istiridye', '#9a88c0', '#ffe8ff', '#ff9ae0', { boy: 1.2, taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    s('dik', '#e8d8f8', '#ffffff', '#ff8ad8', { kal: 1.3, gen: .9, kuyruk: 'balik', bacak: .3, ucar: 1, bas: { tip: 'yuvarlak', kulak: 'yuzgec', goz: 'badem', tac: 'hale' }, sus: ['yorunge'] }));
  L(104, s('balik', '#8ac0f0', '#f4fcff', '#ffd860', { uz: .85, goz: 'iri', agiz: 'gulum' }),
    s('balik', '#4a8ad8', '#e8f4ff', '#5af0ff', { uz: 1.2, kal: 1.05, goz: 'badem', agiz: 'gulum', desen: 'cizgi' }),
    s('balik', '#2a4a9a', '#d8ecff', '#ffd040', { uz: 1.45, kal: 1.2, goz: 'keskin', agiz: 'gulum', desen: 'cizgi', sus: ['tepe_kristal', 'damlalar'] }));
  L(105, s('bebek', '#5a7ab8', '#e0ecff', '#8af0ff', { bas: { kulak: null }, kuyruk: 'balik', sus: ['tepe_damla'] }),
    s('balik', '#3a5a98', '#d8e8ff', '#5af0ff', { uz: 1.4, kal: 1.3, goz: 'badem', desen: 'cizgi', sus: ['tepe_damla'] }),
    s('balik', '#1a2e60', '#c0d8f8', '#ffd040', { uz: 1.75, kal: 1.55, goz: 'keskin', desen: 'serit', sus: ['tepe_damla', 'yildizlar'] }));
  L(106, s('bebek', '#8a8a98', '#e0e0e8', '#2a2a3a', { p: { d: '#2a2a3a' }, bas: { kulak: 'yuvarlak' }, desen: 'maske', kuyruk: 'halka' }),
    s('dik', '#6a6a7a', '#d8d8e0', '#2a2a3a', { p: { d: '#1c1c28' }, kal: .9, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'badem' }, desen: 'maske', kuyruk: 'kabarik' }),
    s('dik', '#3a3a4a', '#a8a8b8', '#ffd040', { p: { d: '#141420' }, kal: 1.2, gen: .95, pence: 1, bas: { tip: 'kurt', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis' }, desen: 'maske', kuyruk: 'kabarik', sus: ['boyun_atki'] }));
  L(107, s('bebek', '#f0e8d8', '#ffffff', '#8a6a4a', { bas: { kulak: 'kocboynuz', agiz: 'kedi' } }),
    s('dortayak', '#d8c8a8', '#f8f0e0', '#6a4a2a', { bacak: 1.3, bas: { tip: 'at', kulak: 'kocboynuz', goz: 'badem' }, kuyruk: 'top' }),
    s('dortayak', '#8a7058', '#e0d0b8', '#3a2a1a', { uz: 1.2, kal: 1.15, bacak: 1.4, basR: 8, bas: { tip: 'boga', kulak: 'kocboynuz', goz: 'keskin', agiz: 'ciddi' }, yele: 1, kuyruk: 'top' }));
  L(108, s('bebek', '#e8d0a0', '#fff4e0', '#5a3a2a', { govde: 'yassi', bas: { kulak: 'sarkik', burun: 1, agiz: 'acik' } }),
    s('dortayak', '#d8c098', '#fff4e0', '#3a2a2a', { p: { d: '#2a2a2a' }, bas: { tip: 'kopek', kulak: 'sarkik', goz: 'badem' }, kuyruk: 'kabarik', desen: 'maske' }),
    s('dortayak', '#c8a878', '#fff0d8', '#2a2020', { p: { d: '#2a2020' }, uz: 1.3, kal: 1.3, bacak: 1.25, kalinBacak: 1, basR: 9, bas: { tip: 'kurt', kulak: 'sarkik', goz: 'keskin', agiz: 'ciddi' }, kuyruk: 'kabarik', desen: 'maske', sus: ['boyun_atki'] }));
  L(109, s('bebek', '#ff9a4a', '#fff4e0', '#ffffff', { govde: 'yassi', bas: { kulak: 'sivri', agiz: 'kedi', goz: 'badem' }, kuyruk: 'kabarik', desen: 'maske' }),
    s('dortayak', '#f07a2a', '#fff0e0', '#ffffff', { uz: 1.05, bas: { tip: 'kopek', kulak: 'sivri', goz: 'badem', agiz: 'kedi' }, kuyruk: 'tilki', kuyrukBoy: 1.2 }),
    s('dortayak', '#f8f0e8', '#ffffff', '#ff6ab0', { uz: 1.25, bacak: 1.2, bas: { tip: 'kopek', kulak: 'sivri', goz: 'badem', agiz: 'kedi', tac: 'hale' }, kuyruk: 'dokuz', kuyrukBoy: 1.2, sus: ['yorunge'] }));
  L(110, s('bebek', '#a8784a', '#e8c8a0', '#5a3a2a', { govde: 'armut', bas: { kulak: 'yuvarlak', burun: 1, goz: 'boncuk' } }),
    s('dortayak', '#8a5a38', '#d8b088', '#3a2a1a', { kal: 1.35, bacak: .9, kalinBacak: 1, kambur: 1, basR: 9, pence: 1, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'badem' } }),
    s('dik', '#5a3a28', '#c8a078', '#e8e0d0', { gen: 1.5, kal: 1.3, basR: 9.5, pence: 1, bas: { tip: 'ayi', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis' }, desen: 'sirtbant' }));
  L(111, N('tesla', '#c87a3a', '#f8e0c0', '#5ab0ff', {}),
    N('tesla', '#a8683a', '#f0d8b8', '#8ae0ff', { taban: 'bacak', kollar: 1, boy: 1.15, bas: { goz: 'parlak' }, sus: ['kivilcim'] }),
    s('dev', '#6a4a3a', '#c8a888', '#8af0ff', { gen: 1.2, omuz: 1, yumruk: 1, bas: { goz: 'parlak', kulak: 'simsek', tac: 'hale' }, sirt: 'simsek', sus: ['kivilcim', 'aura'] }));
  L(112, N('miknatis', '#d83a3a', '#f0f0f8', '#3a6ad8', {}),
    N('miknatis', '#b8283a', '#e8e8f8', '#3a5ad8', { taban: 'bacak', boy: 1.2, kollar: 1, sus: ['kivilcim'] }),
    s('dev', '#5a6478', '#d0d8e8', '#d83a3a', { gen: 1.3, omuz: 1, yumruk: 1, bas: { goz: 'parlak', kulak: 'anten' }, sirt: 'levha', sus: ['yorunge'] }));
  L(113, s('ruh', '#fff080', '#ffffff', '#5a6aff', { kol: false, boy: .8, ucar: 1, bas: { goz: 'parlak' }, sus: ['kivilcim'] }),
    s('ruh', '#ffe040', '#fffbe0', '#4a5aff', { ucar: 1, bas: { goz: 'keskin', kulak: 'simsek', agiz: 'dis' }, sus: ['kivilcim'] }),
    s('kus', '#e8c020', '#fff4c0', '#3a4ad8', { boy: 1.45, acik: 1, kuyruk: 'simsek', bas: { goz: 'parlak', kulak: 'simsek', kanca: 1 }, sus: ['kivilcim', 'aura'] }));
  L(114, s('kirkayak', '#ffd040', '#fff4c0', '#3a3a4a', { halka: 4, desen: 'simsek', bas: { goz: 'iri' } }),
    s('kirkayak', '#e8b020', '#fff0b0', '#5a3a8a', { halka: 7, desen: 'simsek', bas: { goz: 'badem' } }),
    s('kirkayak', '#7a2a8a', '#e0b8f0', '#ffe040', { halka: 9, boy: 1.2, desen: 'simsek', bas: { goz: 'keskin', agiz: 'dis', kulak: 'simsek' }, sus: ['kivilcim'] }));
  L(115, s('bebek', '#f0e070', '#fffbe0', '#4a5ad8', { sirt: null, bas: { kulak: 'yuvarlak', burun: 1 }, sus: ['kivilcim'] }),
    s('dortayak', '#d8b840', '#fff0c0', '#3a4ac8', { uz: .85, bacak: .7, kal: 1.15, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'badem' }, sirt: 'simsek' }),
    s('dortayak', '#8a6a20', '#f0d890', '#4a5aff', { uz: 1.15, kal: 1.4, bacak: .8, kalinBacak: 1, kambur: 1, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis' }, sirt: 'diken', sus: ['kivilcim'] }));
  L(116, s('bocek', '#e85a2a', '#ffd8b0', '#ffe040', { boy: .8, bas: { goz: 'iri' } }),
    s('bocek', '#c83a1a', '#ffc8a0', '#ffe040', { boy: 1.1, bas: { goz: 'badem', agiz: 'dis' }, sus: ['kivilcim'] }),
    s('bocek', '#7a1a2a', '#ffb0a0', '#ffe040', { boy: 1.45, kanat: 'bocek', bas: { goz: 'keskin', tac: 'altin' }, sus: ['kivilcim', 'aura'] }));
  L(117, N('kule', '#8a8a9a', '#e0e0e8', '#ffe040', { boy: .8 }),
    N('kule', '#5a5a7a', '#d0d0e0', '#ffe040', { boy: 1.15, taban: 'bacak', sus: ['kivilcim'] }),
    s('dortayak', '#3a3a5a', '#a8a8c8', '#ffe040', { uz: 1.1, bacak: 1.5, boyun: 2.2, basR: 7, bas: { tip: 'at', kulak: 'simsek', goz: 'keskin' }, yele: 1, desen: 'benek', sus: ['kivilcim'] }));
  L(118, N('balon', '#ff8ab0', '#ffffff', '#ffe040', { ucar: 1 }),
    N('balon', '#ffd040', '#ffffff', '#5a6aff', { ucar: 1, boy: 1.2, sus: ['kivilcim'] }),
    N('zeplin', '#c8c8d8', '#f0f0f8', '#ffe040', { ucar: 1, boy: 1.1, bas: { goz: 'keskin' }, sus: ['kivilcim'] }));
  L(119, s('bebek', '#4a9ad8', '#e0f4ff', '#ffe040', { bas: { kulak: null, agiz: 'dis' }, kuyruk: 'surungen' }),
    s('dortayak', '#3a7a68', '#d8f0c0', '#ffe040', { uz: 1.25, kal: .9, bacak: .55, basR: 8, bas: { tip: 'surungen', goz: 'badem', agiz: 'dis' }, kuyruk: 'surungen', sirt: 'simsek' }),
    s('dortayak', '#1e4a48', '#c8e8a0', '#ffe040', { uz: 1.6, kal: 1.15, bacak: .6, kalinBacak: 1, basR: 9.5, bas: { tip: 'surungen', goz: 'keskin', agiz: 'dis' }, kuyruk: 'simsek', sirt: 'simsek', desen: 'pul', sus: ['kivilcim'] }));

  // ---------------- 120–139 ----------------
  L(120, s('bebek', '#e0b878', '#fff0d0', '#d84a3a', { bas: { kulak: 'sarkik', burun: 1 } }),
    s('dortayak', '#c89858', '#f8e8c8', '#d84a3a', { bacak: 1.3, kambur: 1, boyun: 1.2, bas: { tip: 'at', kulak: 'sarkik', goz: 'kapali' } }),
    s('dortayak', '#a87840', '#f0d8a8', '#d83a3a', { uz: 1.3, kal: 1.2, bacak: 1.4, kambur: 1, boyun: 1.3, bas: { tip: 'at', kulak: 'sarkik', goz: 'badem', tac: 'sorguc' }, sirt: 'tas', sus: ['boyun_atki'] }));
  L(121, s('kus', '#5ab8a8', '#e8fff8', '#ffd040', { bacak: .5, boy: .9, kuyruk: 'tuy' }),
    s('kus', '#2a8ad8', '#e0f0ff', '#5ae0a0', { boy: 1.05, bacak: 1.3, kuyruk: 'kabarik', bas: { goz: 'badem', kulak: 'tuy' }, desen: 'benek' }),
    s('kus', '#1a4ab8', '#d8e8ff', '#ffd040', { boy: 1.35, bacak: 1.4, acik: 1, kuyruk: 'dokuz', bas: { goz: 'keskin', kulak: 'tuy', tac: 'altin' }, desen: 'benek' }));
  L(122, N('lamba', '#d8a830', '#fff0c0', '#8a3ad8', {}),
    s('ruh', '#5a2a8a', '#d8b8f0', '#ffd040', { ucar: 1, bas: { goz: 'parlak', agiz: 'gulum', kulak: 'sivri' }, sus: ['kivilcim'] }),
    s('ruh', '#2a1050', '#b890e0', '#ffd040', { boy: 1.45, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', kulak: 'boynuz', tac: 'altin' }, desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  L(123, N('lale', '#e83a5a', '#ffe8f0', '#ffd040', { taban: 'ayak' }),
    s('dik', '#d82a4a', '#ffe0e8', '#ffd040', { p: { cicek: '#ff3a5a' }, kal: .95, gen: .85, bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem' }, sus: ['tepe_cicek'], sirt: 'cicek' }),
    s('dik', '#a81a3a', '#ffd8e0', '#ffd040', { p: { cicek: '#e82a4a' }, kal: 1.35, gen: .95, bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem', tac: 'altin' }, sirt: 'cicek', kanat: 'kelebek', sus: ['yildizlar'] }));
  L(124, N('kumsaati', '#d8b070', '#fff4d8', '#5ab0f0', {}),
    N('saat', '#a88a5a', '#f4ead8', '#5ab0f0', { taban: 'ayak', kollar: 1 }),
    s('ruh', '#4a3a6a', '#d8c8e8', '#ffd040', { boy: 1.4, ucar: 1, bas: { goz: 'parlak', agiz: 'ciddi', kulak: 'uzun', tac: 'hale' }, sus: ['yorunge', 'yildizlar'] }));
  L(125, N('bardak', '#c84a2a', '#f8f0e0', '#ffd040', {}),
    N('caydanlik', '#b8c0d0', '#f8f8ff', '#c84a2a', { taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    N('semaver', '#c8a040', '#fff0c0', '#d84a2a', { taban: 'bacak', boy: 1.3, kollar: 1, bas: { goz: 'keskin', tac: 'altin' }, sus: ['tepe_alev'] }));
  L(126, N('gulle', '#3a3a4a', '#8a8a9a', '#ff6a2a', {}),
    N('top', '#4a4a5a', '#9a9aa8', '#ff5a2a', { bas: { goz: 'keskin' } }),
    s('dev', '#2a2a38', '#7a7a8a', '#ff5a2a', { gen: 1.35, omuz: 1, yumruk: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'sorguc' }, sirt: 'alev', sus: ['kivilcim'] }));
  L(127, N('petek', '#f0b830', '#fff0b0', '#ffe080', {}),
    N('kovan', '#d8982a', '#fff0b0', '#3a2a1a', { taban: 'ayak', kollar: 1, bas: { goz: 'badem' } }),
    s('dik', '#c87a1a', '#fff0b0', '#3a2a1a', { p: { d: '#3a2a1a' }, kal: 1.25, gen: 1.15, kanat: 'bocek', kanatBoy: 1.3, desen: 'halka', bas: { tip: 'yuvarlak', kulak: 'anten', goz: 'keskin', tac: 'altin' }, kuyruk: 'diken' }));
  L(128, N('cini', '#2a6ad8', '#ffffff', '#3ab8a8', {}),
    N('vazo', '#2a5ab8', '#ffffff', '#e83a3a', { taban: 'ayak', kollar: 1 }),
    s('dik', '#f4f4fa', '#ffffff', '#2a5ad8', { p: { d: '#2a5ad8' }, kal: 1.3, gen: 1, bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem', tac: 'kristal' }, desen: 'benek', sirt: 'cicek', sus: ['aura'] }));
  L(129, s('bebek', '#5ad08a', '#f0ffe8', '#ff8ad0', { bas: { kulak: null, goz: 'iri' }, kuyruk: 'surungen', desen: 'benek' }),
    s('dortayak', '#3ab8a0', '#e8fff0', '#ff6ab0', { uz: 1.05, kal: .9, bacak: .7, basR: 7.5, bas: { tip: 'surungen', goz: 'iri', kulak: 'yuzgec' }, kuyruk: 'surungen', desen: 'benek' }),
    s('dortayak', '#4a2a6a', '#e8c8ff', '#ffd040', { p: { d: '#ff8a3a' }, uz: 1.2, kal: 1.05, bacak: .8, basR: 8, bas: { tip: 'surungen', goz: 'keskin', kulak: 'yuzgec', tac: 'kristal' }, kuyruk: 'surungen', desen: 'benek', sirt: 'levha' }));
  L(130, N('hilal', '#fff0a0', '#ffffff', '#c8b8ff', { ucar: 1 }),
    N('hilal', '#d8c8ff', '#ffffff', '#ffd040', { ucar: 1, boy: 1.2, sus: ['yildizlar'] }),
    N('dolunay', '#e8e0ff', '#ffffff', '#5a4aa8', { ucar: 1, boy: 1.35, bas: { goz: 'kapali', tac: 'hale' }, sus: ['yildizlar', 'yorunge'] }));
  L(131, N('kalkan', '#a8b0c0', '#e8ecf4', '#d83a3a', {}),
    N('kalkan', '#7a8498', '#d8e0ec', '#d8a83a', { taban: 'bacak', boy: 1.2, kollar: 1, bas: { goz: 'keskin' } }),
    s('dev', '#4a5468', '#c0c8d8', '#d83a3a', { gen: 1.25, omuz: 1, bas: { goz: 'keskin', agiz: 'ciddi', tac: 'sorguc' }, sus: ['kalkan_gogus'] }));
  L(132, N('firildak', '#ff5a5a', '#ffe040', '#3a8ad8', {}),
    N('degirmen', '#e8d8b8', '#fff8e8', '#c84a3a', { kollar: 0 }),
    N('degirmen', '#a89878', '#f0e8d8', '#3a6ad8', { taban: 'bacak', boy: 1.35, kollar: 1, bas: { goz: 'keskin', agiz: 'ciddi' }, sus: ['kivilcim'] }));
  L(133, s('ahtapot', '#f0b0c8', '#fff4f8', '#5a3a8a', { boy: .8, kol: 5, uzunKafa: 1, bas: { goz: 'iri' } }),
    s('ahtapot', '#7a3a6a', '#e8c8e0', '#1c1428', { kol: 6, uzunKafa: 1, desen: 'benek', bas: { goz: 'yarik' } }),
    s('ahtapot', '#2a1030', '#a07aa8', '#ff4a6a', { boy: 1.55, kol: 8, uzunKafa: 1, desen: 'halka', bas: { goz: 'parlak', agiz: 'dis' }, sus: ['aura'] }));
  L(134, s('balik', '#8aa8c8', '#f0f8ff', '#3a4a6a', { uz: .9, goz: 'iri', sus: [] }),
    s('balik', '#5a7898', '#e8f0f8', '#2a3a5a', { uz: 1.25, goz: 'keskin', agiz: 'dis' }),
    s('balik', '#2a3a58', '#d8e0ec', '#ff4a4a', { uz: 1.6, kal: 1.2, goz: 'keskin', agiz: 'dis', desen: 'cizgi', sus: ['tepe_kristal'] }));
  L(135, N('gemi', '#f4f0e8', '#ffffff', '#3a6ad8', {}),
    N('gemi', '#c8986a', '#f8f0e0', '#d83a3a', { boy: 1.25, kollar: 0, bas: { goz: 'badem' } }),
    N('gemi', '#3a3a5a', '#a8a8c8', '#9affea', { boy: 1.5, saydam: .7, bas: { goz: 'parlak', agiz: 'dis' }, sus: ['zincir', 'aura'] }));
  L(136, s('kiskac', '#ff7a5a', '#ffe8d8', '#ffd040', { boy: .8, kuyruk: 'yuzgec' }),
    s('kiskac', '#d8402a', '#ffe0c8', '#ffd040', { boy: 1.1, kuyruk: 'yuzgec', goz: 'badem', desen: 'halka' }),
    s('kiskac', '#7a2a2a', '#e8c0b0', '#b8c0d0', { boy: 1.45, kuyruk: 'yuzgec', goz: 'keskin', agiz: 'dis', desen: 'halka', sirt: 'levha', sus: ['kalkan_gogus'] }));
  L(137, N('kup', '#c8f0ff', '#ffffff', '#5ab8f0', {}),
    N('buzdagi', '#a8e0f8', '#ffffff', '#3a8ad8', { boy: 1.2, kollar: 1 }),
    s('dev', '#6aa8e0', '#f0f8ff', '#e8f8ff', { gen: 1.35, kal: 1.15, omuz: 1, bas: { goz: 'parlak', kulak: 'buz' }, sirt: 'buz', sus: ['buz_omuz'] }));
  L(138, N('sarmal', '#e8c8a0', '#fff4e0', '#ff8a6a', {}),
    s('salyangoz', '#c8986a', '#f0d8b8', '#8a5a3a', { kabuk: 1.25, desen: 'halka', goz: 'badem' }),
    s('ahtapot', '#8a5a3a', '#e8c8a0', '#ffd040', { boy: 1.4, kol: 7, uzunKafa: 1, desen: 'halka', bas: { goz: 'keskin', agiz: 'ciddi' }, sus: ['aura'] }));
  L(139, s('bebek', '#a8784a', '#e0c098', '#ff8a3a', { bas: { kulak: 'yuvarlak', agiz: 'dis', burun: 1 }, kuyruk: 'yaprak' }),
    s('dortayak', '#8a5a38', '#d8b088', '#ffb040', { uz: .95, kal: 1.15, bacak: .65, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'badem', agiz: 'dis' }, kuyruk: 'top', sirt: 'tas' }),
    s('dik', '#5a3a28', '#c89870', '#ffd040', { gen: 1.3, kal: 1.1, bas: { tip: 'kemirgen', kulak: 'yuvarlak', goz: 'keskin', agiz: 'dis', tac: 'sorguc' }, kuyruk: 'yaprak', sus: ['boyun_atki'] }));

  // ---------------- 140–162 ----------------
  L(140, s('bocek', '#8ae0a0', '#f0fff0', '#5ab8ff', { boy: .8, kanat: 'bocek', ucar: 1, bas: { goz: 'iri' } }),
    s('kirkayak', '#3ab8a0', '#e0fff0', '#ff5a8a', { halka: 6, ucar: 1, bas: { goz: 'iri', kulak: 'anten' }, sus: ['kivilcim'] }),
    s('yilan', '#1a8a5a', '#d0ffe0', '#5af0ff', { kal: .95, ucar: 1, bas: { goz: 'keskin', kulak: 'anten', agiz: 'dis' }, kuyrukUc: 'kristal', sirt: 'kristal', sus: ['aura'] }));
  L(141, s('bocek', '#a8d860', '#f4ffd8', '#5a8a3a', { boy: .85, bas: { goz: 'iri', kulak: 'anten' } }),
    s('dik', '#7ab848', '#e8f8c8', '#c8c8d8', { kal: 1.05, gen: .8, pence: 1, bas: { tip: 'surungen', kulak: 'anten', goz: 'badem' }, kanat: 'bocek' }),
    s('dik', '#4a8a3a', '#d8f0b8', '#d8e0f0', { kal: 1.4, gen: .85, pence: 1, bas: { tip: 'surungen', kulak: 'anten', goz: 'keskin', agiz: 'dis' }, kanat: 'bocek', kanatBoy: 1.4, sirt: 'levha' }));
  L(142, N('kaya', '#6a5a68', '#a898a8', '#ffb040', { ucar: 1, sus: ['tepe_alev'] }),
    N('kuyrukluyildiz', '#a8c8ff', '#ffffff', '#ffd040', { ucar: 1 }),
    s('yilan', '#2a2a5a', '#a8a8e0', '#ffd040', { kal: 1.2, ucar: 1, desen: 'yildiz', bas: { goz: 'parlak', kulak: 'kristal', agiz: 'dis' }, kuyrukUc: 'alev', sus: ['yildizlar'] }));
  L(143, N('kure', '#d8d8e8', '#ffffff', '#5a6ad8', { ucar: 1, sus: ['yorunge'], bas: { goz: 'iri' } }),
    N('gezegen', '#e8a860', '#fff0d8', '#c8b8ff', { ucar: 1, boy: 1.15 }),
    N('gezegen', '#5a4ab8', '#e0d8ff', '#ffd040', { ucar: 1, boy: 1.45, bas: { goz: 'badem', tac: 'hale' }, sus: ['yorunge', 'yildizlar'] }));
  L(144, s('kirkayak', '#d8b080', '#f8e8c8', '#8a6a4a', { halka: 4, bas: { goz: 'boncuk', kulak: null, agiz: 'dis' } }),
    s('yilan', '#b88a58', '#f0d8a8', '#e85a3a', { kal: 1.1, basR: 8, bas: { goz: 'badem', agiz: 'dis' }, desen: 'halka' }),
    s('dortayak', '#8a5a30', '#e8c890', '#ff8a3a', { uz: 1.6, kal: 1.0, bacak: .55, basR: 9, pence: 1, bas: { tip: 'surungen', goz: 'keskin', agiz: 'dis', kulak: 'boynuz' }, kuyruk: 'diken', sirt: 'diken', desen: 'halka' }));
  L(145, N('nar', '#d82a3a', '#ffe0e0', '#ffd040', {}),
    N('cicek', '#ff6a3a', '#fff0e0', '#ffd040', { p: { cicek: '#ff5a3a' }, taban: 'ayak', kollar: 1 }),
    s('dik', '#a81a2a', '#ffd8d8', '#ffd040', { p: { cicek: '#ff4a3a' }, kal: 1.3, gen: .95, bas: { tip: 'yuvarlak', kulak: 'yaprak', goz: 'badem', tac: 'altin' }, sirt: 'cicek', desen: 'benek', sus: ['yildizlar'] }));
  L(146, N('kabak', '#f08a2a', '#ffe8c0', '#5a8a2a', {}),
    N('kabak', '#d86a1a', '#ffd890', '#ffe040', { taban: 'ayak', kollar: 1, bas: { goz: 'parlak', agiz: 'dis' } }),
    N('kabak', '#8a3a1a', '#ffb860', '#ffe040', { taban: 'ruh', boy: 1.45, ucar: 1, kollar: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'sorguc' }, sus: ['aura', 'kivilcim'] }));
  L(147, N('sargi', '#e8dcc0', '#fff8e8', '#5a4a8a', {}),
    s('dik', '#d8ccb0', '#f8f0e0', '#7a5ab8', { kal: 1.0, gen: .9, bas: { tip: 'yuvarlak', goz: 'parlak', agiz: 'yok' }, desen: 'halka' }),
    s('dik', '#a89878', '#e8dcc0', '#ffd040', { kal: 1.35, gen: 1, bas: { tip: 'yuvarlak', goz: 'parlak', agiz: 'yok', kulak: 'sarkik', tac: 'altin' }, desen: 'halka', sus: ['aura', 'kalkan_gogus'] }));
  L(148, N('kazan', '#5a5a6a', '#9a9aa8', '#9aff4a', {}),
    N('kazan', '#4a4a5a', '#8a8a98', '#7aff3a', { taban: 'bacak', kollar: 1, boy: 1.15, bas: { goz: 'yarik', agiz: 'dis' }, sus: ['damlalar'] }),
    N('kazan', '#2a2a3a', '#6a6a7a', '#c8ff3a', { taban: 'ruh', boy: 1.45, ucar: 1, kollar: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'sorguc' }, sus: ['aura', 'yildizlar'] }));
  L(149, N('tugla', '#c8583a', '#f0c8a8', '#e8c8a8', { taban: 'ayak' }),
    N('burc', '#b8a888', '#e8dcc8', '#d83a3a', { taban: 'bacak', kollar: 1 }),
    N('kale', '#8a7a68', '#d8c8b0', '#d83a3a', { taban: 'bacak', boy: 1.3, kollar: 1, bas: { goz: 'keskin', agiz: 'ciddi' } }));
  L(150, N('cark', '#c8b070', '#f8f0d0', '#5a6a8a', {}),
    N('cark', '#a88a48', '#f0e0b0', '#4ab0ff', { taban: 'ayak', boy: 1.2, kollar: 1, bas: { goz: 'badem' }, sus: ['kivilcim'] }),
    N('saat', '#8a6a3a', '#f4ead8', '#4ab0ff', { taban: 'bacak', boy: 1.3, kollar: 1, sus: ['kivilcim', 'yorunge'] }));
  L(151, N('kaya', '#6a5a50', '#b8a890', '#ff6a2a', { sus: ['tepe_alev'], bas: { goz: 'boncuk' } }),
    N('volkan', '#5a4840', '#a88a78', '#ff5a1a', { taban: 'ayak', kollar: 1 }),
    s('dev', '#3a2a28', '#8a6a5a', '#ff4a1a', { gen: 1.35, kal: 1.15, omuz: 1, yumruk: 1, bas: { goz: 'parlak', agiz: 'dis' }, sirt: 'alev', desen: 'damar', sus: ['tepe_alev'] }));
  L(152, N('damla', '#8ad0ff', '#ffffff', '#ff9ad8', { ucar: 1 }),
    N('bulut', '#c8d8f0', '#ffffff', '#ff8ad8', { ucar: 1, sus: ['damlalar'] }),
    N('gokkusagi', '#ff5a5a', '#ffffff', '#ffd040', { ucar: 1, boy: 1.3, bas: { goz: 'badem' }, sus: ['yildizlar'] }));
  L(153, N('yatagan', '#c8d0e0', '#f0f4ff', '#d8a83a', { boy: .8 }),
    N('yatagan', '#9aa4b8', '#e8ecf4', '#d8a83a', { ucar: 1, taban: 'ruh', boy: 1.1 }),
    s('ruh', '#3a3a5a', '#b8c0d8', '#d8e0f0', { boy: 1.4, ucar: 1, bas: { goz: 'keskin', agiz: 'ciddi', kulak: 'sivri', tac: 'sorguc' }, sirt: 'levha', sus: ['aura'] }));
  L(154, N('saz', '#c8884a', '#f0d8b0', '#d84a3a', { boy: .8 }),
    N('saz', '#a8683a', '#f0d0a8', '#3a6ad8', { taban: 'ayak', kollar: 1, bas: { goz: 'kapali', agiz: 'acik' } }),
    s('dik', '#7a4a2a', '#e8c8a0', '#d83a3a', { kal: 1.25, gen: 1.05, bas: { tip: 'yuvarlak', goz: 'kapali', agiz: 'acik', kulak: 'sarkik', tac: 'sorguc' }, sus: ['boyun_atki', 'yildizlar'] }));
  L(155, N('uzum', '#9ad860', '#e8ffd0', '#5a8a2a', {}),
    N('uzum', '#7a3a9a', '#e8d0f0', '#5a8a2a', { taban: 'ayak', boy: 1.2, kollar: 1, bas: { goz: 'badem' } }),
    s('dev', '#4a1a6a', '#c8a0e0', '#5ab84a', { gen: 1.15, bas: { goz: 'keskin', agiz: 'dis', kulak: 'yaprak' }, sirt: 'yaprak', desen: 'benek', sus: ['tepe_yaprak', 'damlalar'] }));
  L(156, N('pusula', '#d8a83a', '#fff0c0', '#c83a3a', {}),
    N('usturlap', '#c8983a', '#fff0c0', '#3a6ad8', { boy: 1.2, taban: 'ayak', kollar: 1 }),
    s('ruh', '#1a2a5a', '#a8b8e0', '#ffd040', { boy: 1.4, ucar: 1, desen: 'yildiz', bas: { goz: 'parlak', agiz: 'ciddi', kulak: 'uzun', tac: 'hale' }, sus: ['yorunge', 'yildizlar'] }));
  L(157, N('ayna', '#c8b8e8', '#ffffff', '#d8a83a', {}),
    N('ayna', '#a898d8', '#ffffff', '#ffd040', { taban: 'ruh', ucar: 1, boy: 1.2, kollar: 1, sus: ['kivilcim'] }),
    s('dik', '#e8e0ff', '#ffffff', '#d8a83a', { kal: 1.35, gen: .9, kanat: 'kelebek', kanatBoy: 1.5, bas: { tip: 'yuvarlak', goz: 'badem', kulak: 'kristal', tac: 'kristal' }, sus: ['aura', 'yildizlar'], ucar: 1, bacak: .5 }));
  L(158, N('hali', '#c83a3a', '#ffe8c0', '#2a5ab8', {}),
    N('hali', '#2a5ab8', '#ffe8c0', '#d83a3a', { ucar: 1, boy: 1.2, bas: { goz: 'badem' } }),
    N('hali', '#8a1a3a', '#ffe0b0', '#ffd040', { ucar: 1, boy: 1.5, bas: { goz: 'keskin', tac: 'altin' }, sus: ['kivilcim', 'yildizlar'] }));
  L(159, N('karkuresi', '#e8f4ff', '#ffffff', '#5ab8f0', {}),
    N('karkuresi', '#c8e0f8', '#ffffff', '#ff8ad8', { boy: 1.2, taban: 'ayak', kollar: 1 }),
    N('kale', '#b8d8f8', '#ffffff', '#5a9ae0', { boy: 1.35, taban: 'bacak', bas: { goz: 'badem', tac: 'kristal' }, sus: ['buz_omuz', 'yildizlar'] }));
  L(160, N('can', '#d8a83a', '#fff0c0', '#c83a3a', { boy: .85 }),
    N('can', '#b8883a', '#f8e0b0', '#3a6ad8', { boy: 1.15, taban: 'ayak', kollar: 1, bas: { goz: 'badem', agiz: 'acik' } }),
    N('kule', '#8a6a3a', '#e8d0a0', '#d8a83a', { boy: 1.35, taban: 'bacak', kollar: 1, bas: { goz: 'parlak' }, sus: ['aura'] }));
  L(161, N('darbuka', '#c84a3a', '#f8e0c0', '#ffd040', { boy: .9 }),
    N('davul', '#d8a050', '#fff0d0', '#c83a3a', { taban: 'ayak', kollar: 1, bas: { goz: 'badem', agiz: 'acik' } }),
    s('dik', '#a82a2a', '#ffd8a0', '#ffd040', { kal: 1.25, gen: 1.35, bas: { tip: 'yuvarlak', goz: 'keskin', agiz: 'acik', kulak: 'sarkik', tac: 'sorguc' }, sus: ['kalkan_gogus', 'boyun_atki'] }));
  L(162, N('kitap', '#8a3a3a', '#f4ead8', '#d8a83a', {}),
    N('kitap', '#3a3a8a', '#f4ead8', '#ffd040', { taban: 'ruh', ucar: 1, boy: 1.2, kollar: 1, bas: { goz: 'badem' }, sus: ['yildizlar'] }),
    N('kitap', '#2a1a3a', '#e8dcc8', '#ffd040', { taban: 'ruh', ucar: 1, boy: 1.5, kollar: 1, bas: { goz: 'parlak', agiz: 'dis', tac: 'hale' }, sus: ['yorunge', 'aura'] }));

  // ---------------- EFSANEVİLER (163–173) ----------------
  E(163, s('kus', '#1a9a5a', '#e8ffd0', '#ffd040', { p: { ates: '#ffb040' }, boy: 1.5, acik: 1, kuyruk: 'dokuz', bas: { goz: 'keskin', kulak: 'alev', kanca: 1, tac: 'altin' }, sus: ['yele_alev', 'aura'] }));
  E(164, s('yilan', '#e8c040', '#fff4c0', '#3a8a3a', { kal: 1.35, basR: 9, kapuson: 1, bas: { tip: 'kedi', goz: 'badem', agiz: 'gulum', tac: 'altin', iris: '#3ab85a' }, desen: 'pul', sus: ['aura', 'yildizlar'] }));
  E(165, s('dortayak', '#f4f0e8', '#ffffff', '#5ab8f0', { uz: 1.3, bacak: 1.7, basR: 7.5, kanat: 'tuy', kanatBoy: 1.6, bas: { tip: 'at', kulak: 'sivri', goz: 'keskin' }, yele: 1, kuyruk: 'kabarik', sus: ['kivilcim', 'aura'] }));
  E(166, s('dortayak', '#8a90a0', '#e8e8f0', '#5ab8ff', { uz: 1.4, kal: 1.15, bacak: 1.35, pence: 1, bas: { tip: 'kurt', kulak: 'sivri', goz: 'keskin', agiz: 'dis', iris: '#7ad0ff' }, yele: 1, kuyruk: 'kabarik', desen: 'sirtbant', sus: ['aura', 'yildizlar'] }));
  E(167, s('dik', '#2a2238', '#6a5a78', '#ff3a3a', { kal: 1.35, gen: 1.35, basR: 9, pence: 1, bas: { tip: 'ayi', kulak: 'kocboynuz', goz: 'parlak', agiz: 'dis', iris: '#ff5a3a' }, kuyruk: 'kabarik', desen: 'sirtbant', sus: ['buz_omuz', 'aura'] }));
  E(168, s('dev', '#8a7058', '#d8c0a0', '#ff8a2a', { gen: 1.45, kal: 1.2, omuz: 1, yumruk: 1, basR: 8, bas: { goz: 'tek', agiz: 'dis', kulak: 'boynuz' }, sirt: 'tas', desen: 'damar', sus: ['aura'] }));
  E(169, s('dik', '#3a2a5a', '#b8a0e0', '#ffd040', { kal: 1.4, gen: 1.15, kanat: 'zar', kanatBoy: 2.0, pence: 1, bas: { tip: 'surungen', kulak: 'kocboynuz', goz: 'parlak', agiz: 'dis' }, kuyruk: 'diken', sirt: 'diken', sus: ['kivilcim', 'aura'] }));
  E(170, s('kus', '#ffe8a0', '#ffffff', '#ff8ad0', { boy: 1.55, acik: 1, kuyruk: 'dokuz', bas: { goz: 'badem', kulak: 'tuy', tac: 'hale' }, sus: ['yildizlar', 'aura'] }));
  E(171, s('ruh', '#140c20', '#5a4070', '#ff3a3a', { boy: 1.6, ucar: 1, bas: { goz: 'parlak', agiz: 'dis', kulak: 'kocboynuz', tac: 'altin', iris: '#ff4a2a' }, sus: ['zincir', 'yorunge', 'aura'] }));
  E(172, s('dik', '#d8ecff', '#ffffff', '#3a8ae0', { kal: 1.4, gen: 1.2, basR: 8.5, bas: { tip: 'yuvarlak', goz: 'badem', kulak: 'buz', agiz: 'ciddi', tac: 'kristal' }, yele: 'aksan', sus: ['buz_omuz', 'yildizlar', 'aura'] }));
  E(173, s('denizati', '#2a8ab8', '#d8f4ff', '#5af0e0', { boy: 1.55, goz: 'badem', yele: 1, tac: 'kristal', sus: ['damlalar', 'aura'] }));

  window.TASARIM = T;

  // =====================================================================
  //  ENTEGRASYON: yaratikResmi'ni yeni motorla değiştir
  // =====================================================================
  const eskiResim = window.yaratikResmi || (typeof yaratikResmi === 'function' ? yaratikResmi : null);
  function tasarimBul(tur) {
    if (!tur || tur.soy == null) return null;
    const st = T[tur.soy]; if (!st) return null;
    return st.length === 1 ? st[0] : st[Math.max(0, Math.min(2, (tur.asama || 1) - 1))];
  }
  window.tasarimBul = tasarimBul;
  const YRES = {};
  const yeni = function (id, arka, golge) {
    const tur = typeof id === 'object' ? id : TUR[id];
    const D = tasarimBul(tur);
    if (!D || typeof TS === 'undefined') return eskiResim ? eskiResim(id, arka, golge) : null;
    const k = tur.id + (arka ? 'A' : 'O') + (golge || '');
    if (YRES[k]) return YRES[k];
    let c;
    try { c = TS.resimUret(D, arka ? 168 : 128, !!arka, golge || false, 'v12_' + tur.id); }
    catch (e) { console.warn('tasarim', tur.id, e); return eskiResim ? eskiResim(id, arka, golge) : null; }
    return (YRES[k] = c);
  };
  try { yaratikResmi = yeni; } catch (e) { }
  window.yaratikResmi = yeni;
  try { if (typeof RESIM !== 'undefined') for (const k in RESIM) delete RESIM[k]; } catch (e) { }
  try { if (typeof URL_ON !== 'undefined') for (const k in URL_ON) delete URL_ON[k]; } catch (e) { }
  try { if (typeof KUCUK !== 'undefined' && KUCUK.clear) KUCUK.clear(); } catch (e) { }
})();
