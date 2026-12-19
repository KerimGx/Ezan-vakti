// =====================================================================
//  OTTOMON v13 — TASARIM VERİSİ (önden görünüm, fantastik yaratıklar)
//  Gerçek şeyler yalnızca motif olarak kullanılır; her soy 3 ayrı aşama.
//  Anahtar: soy sırası. g:[gövde, en, boy]  b: baş  y: yüz
// =====================================================================
(function () {
  const T = {};
  const o = (a, b, c, d = {}) => {
    const D = Object.assign({ plan: 'on' }, d); D.p = Object.assign({ a, b, c }, d.p || {});
    if (d.g) D.govde = { sekil: d.g[0], w: d.g[1], h: d.g[2] };
    D.bas = d.b || {}; D.yuz = d.y || {}; delete D.g; delete D.b; delete D.y; return D;
  };
  const L = (i, ...st) => { T[i] = st.map((d, k) => Object.assign({ asama: st.length === 1 ? 3 : k + 1 }, d)); };
  const E = (i, d) => { T[i] = [Object.assign({ asama: 3, hedef: 58, efsane: 1 }, d)]; };
  const U = { bacak: 'yok', ucar: 1 }; // süzülen
  // ---- 0: Kıvılay > Alazbörü > Kızılbörü (köz ruhlu kurt)
  L(0, o('#f26a32', '#ffe2b0', '#ffcf40', { g: ['kure', 9, 8], b: { birlesik: 1, r: 9, kulak: 'sivri', tepe: 'alev' }, y: { goz: 'iri', agiz: 'kedi', yanak: 1 }, bacakUz: 1.5, kuyruk: 'alev' }),
    o('#e0502a', '#ffe0a0', '#ffc23a', { g: ['damla', 8, 9], b: { sekil: 'sivri', r: 7.5, kulak: 'sivri' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi' }, yele: 'alevyaka', kol: 'pence', bacak: 'pence', kuyruk: 'alev', desen: 'serit' }),
    o('#a82a1c', '#3a1a18', '#ffd040', { p: { d: '#2a1210' }, g: ['kalkan', 11, 12], b: { sekil: 'ejder', r: 7, kulak: 'uzunboynuz' }, y: { goz: 'keskin', agiz: 'dis', alin: 'tas' }, arka: 'alevyaka', kanat: 'alev', kol: 'kalin', bacak: 'kalin', pence: 1, desen: 'damar', kuyruk: 'alev' }));
  // ---- 1: Damlay > Dalgaçar > Ummanyar (su damlası > dalga kaplumbağa-ejder)
  L(1, o('#4a9af0', '#e0f4ff', '#8af0ff', { g: ['damla', 8.5, 9], b: { birlesik: 1, r: 8, kulak: 'yuzgec', tepe: 'damla' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1.5 }),
    o('#3a7ad8', '#d0ecff', '#6ae0f0', { g: ['genis', 10, 9], b: { sekil: 'yassi', r: 7, kulak: 'yuzgec' }, y: { goz: 'badem', agiz: 'genis' }, arka: 'su', kol: 'kisa', desen: 'halka', boyun: .3 }),
    o('#1e4a88', '#b8e0ff', '#50d8e8', { g: ['genis', 12, 11], b: { sekil: 'ejder', r: 7, kulak: 'boynuz', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis' }, arka: 'kabuk', kol: 'kalin', bacak: 'kalin', desen: 'pul', boyun: .3 }));
  // ---- 2: Filizen > Yaprakbars > Koruhan (filiz > yaprak yeleli pars > orman bekçisi)
  L(2, o('#8cd860', '#effcc8', '#ff8ab0', { g: ['armut', 8, 8], b: { birlesik: 1, r: 8, tepe: 'filiz', kulak: 'yaprak' }, y: { goz: 'iri', yanak: 1, agiz: 'kedi' }, bacakUz: 1.5 }),
    o('#4aa84a', '#d8f4b0', '#ff7aa8', { g: ['damla', 8, 9], b: { sekil: 'sivri', r: 7.5, kulak: 'kedi', tepe: 'cicek' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi' }, yele: 'yaprakyaka', kol: 'pence', bacak: 'pence', kuyruk: 'yaprak', desen: 'benek' }),
    o('#2a6a34', '#c0e490', '#ffe070', { g: ['kalkan', 12, 12], b: { sekil: 'koseli', r: 7, kulak: 'geyik' }, y: { goz: 'keskin', agiz: 'ciddi', burun: 'agizlik', alin: 'yildiz' }, arka: 'yaprakyaka', kol: 'kalin', bacak: 'kalin', desen: 'damar', sus: ['tepe_cicek'] }));
  // ---- 3: Pamuksu > Yumkulak > Bulutay (pamuk tüy > uzun kulaklı > bulut sultanı)
  L(3, o('#f4ecf8', '#ffffff', '#ffb0d0', { g: ['kure', 9, 8], b: { birlesik: 1, r: 9, kulak: 'yuvarlak' }, y: { goz: 'iri', agiz: 'kedi', yanak: 1 }, bacakUz: 1, karin: false }),
    o('#e8d8f0', '#ffffff', '#ff9ac8', { g: ['armut', 8, 9], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'uzun' }, y: { goz: 'badem', burun: 'nokta', agiz: 'kedi', yanak: 1 }, kol: 'kisa', bacak: 'kisa', kuyruk: 'top' }),
    o('#c8c8f0', '#ffffff', '#ffd24a', { g: ['ruh', 11, 11], b: { sekil: 'yuvarlak', r: 8, kulak: 'sarkik', tepe: 'hilal' }, y: { goz: 'kapali', agiz: 'gulum', yanak: 1 }, arka: 'bulut', kol: 'kisa', poz: 'acik', ...U, sus: ['yildizlar'] }));
  // ---- 4: Yelka > Borankuş > Tufankartal (rüzgâr kuşu)
  L(4, o('#8ac8f0', '#ffffff', '#ffe08a', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'tuy' }, y: { goz: 'iri', burun: 'gaga', gaga: .35 }, kanat: 'tuy', kanatBoy: .5, bacak: 'ince', bacakUz: 2 }),
    o('#4a90d8', '#e8f4ff', '#ffd24a', { g: ['damla', 8, 9], b: { sekil: 'uzun', r: 7, kulak: 'kanatcik' }, y: { goz: 'badem', burun: 'gaga', gaga: .5 }, kanat: 'tuy', kanatBoy: .9, bacak: 'ince', bacakUz: 4, kuyruk: 'tuy' }),
    o('#28488e', '#f0f0ff', '#ffcf3a', { p: { g: '#ffc040' }, g: ['kalkan', 10, 12], b: { sekil: 'koseli', r: 7, kulak: 'kanatcik', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .6 }, kanat: 'tuy', kanatBoy: 1.5, bacak: 'ince', bacakUz: 5, pence: 1, kuyruk: 'tuy', desen: 'simsek' }));
  // ---- 5: İpekur > Kozalit > Pervane (ipek tırtılı > ipek kozalı > ay pervanesi)
  L(5, o('#a8e070', '#f4ffd0', '#ffd040', { g: ['genis', 9, 7], b: { birlesik: 1, r: 8, kulak: 'anten' }, y: { goz: 'iri', agiz: 'gulum' }, bacak: 'cok', desen: 'halka' }),
    o('#e8dcb8', '#fff8e0', '#a8c070', { g: ['damla', 8, 11], b: { birlesik: 1, r: 7, kulak: 'anten' }, y: { goz: 'kapali', agiz: 'yok' }, bacak: 'yok', ucar: 1, desen: 'halka', karin: false, sus: ['yildizlar'] }),
    o('#6a4aa8', '#f0e0ff', '#ffb03a', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'hilal' }, y: { goz: 'iri', agiz: 'yok' }, kanat: 'kelebek', kanatBoy: 1.4, kol: 'ince', bacak: 'ince', ucar: 1, desen: 'goz' }));
  // ---- 6: Fokurtay > Gölbaga > Sazkıral (göl kurbağası)
  L(6, o('#58c8b0', '#e8fff4', '#ffe070', { g: ['genis', 9, 7], b: { birlesik: 1, r: 9, kulak: 'yuvarlak' }, y: { goz: 'iri', agiz: 'genis', gy: -.25 }, bacakUz: 1, desen: 'benek', karin: true }),
    o('#3aa070', '#e8f8c0', '#ffd860', { g: ['genis', 10, 9], b: { sekil: 'yassi', r: 8, kulak: 'yuvarlak' }, y: { goz: 'badem', agiz: 'genis', gy: -.3 }, kol: 'kisa', bacak: 'pence', desen: 'benek', boyun: .2, sus: ['damlalar'] }),
    o('#24604a', '#d8f0b0', '#ffc840', { g: ['genis', 12, 11], b: { sekil: 'yassi', r: 8.5, tepe: 'altin' }, y: { goz: 'keskin', agiz: 'genis', gy: -.3 }, arka: 'yaprakyaka', kol: 'kalin', bacak: 'kalin', desen: 'benek', boyun: .2 }));
  // ---- 7: Çakılon > Kayatur > Dağzırh (taş)
  L(7, o('#a89a88', '#d8ccb8', '#7ad0e0', { g: ['genis', 8, 6.5], b: { sekil: 'genis', r: 7, kulak: 'kristal' }, y: { goz: 'iri', burun: 'nokta' }, boyun: .3, kol: 'kisa', bacakUz: 1.5, kuyruk: 'surungen', desen: 'elmas', karin: false }),
    o('#8a7a6a', '#c8b8a0', '#e88a3a', { g: ['kare', 10, 10], b: { sekil: 'koseli', r: 6, kulak: 'boynuz' }, y: { goz: 'badem', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', desen: 'zirh', karin: false, boyun: .2 }),
    o('#6a5a50', '#b8a890', '#ff8a3a', { g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6, kulak: 'kristal' }, y: { goz: 'parlak', agiz: 'yok', alin: 'tas' }, arka: 'kristal', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'damar', karin: false, boyun: .1 }));
  // ---- 8: Közen > Alevkeler > Ejderkor (köz kertenkelesi > ejder)
  L(8, o('#ff9a4a', '#ffe8c0', '#ff4a3a', { g: ['armut', 8, 8], b: { birlesik: 1, r: 8, kulak: 'boynuz' }, y: { goz: 'iri', agiz: 'dis' }, bacakUz: 1.5, kuyruk: 'alev' }),
    o('#e86a2a', '#ffd8a0', '#ffe040', { g: ['armut', 9, 10], b: { sekil: 'ejder', r: 7, kulak: 'koc' }, y: { goz: 'badem', agiz: 'dis', burun: 'agizlik' }, kol: 'pence', bacak: 'pence', kuyruk: 'alev', desen: 'pul' }),
    o('#a8281e', '#ffc870', '#ffd040', { g: ['kalkan', 12, 13], b: { sekil: 'ejder', r: 7, kulak: 'uzunboynuz', tepe: 'alev' }, y: { goz: 'keskin', agiz: 'dis' }, kanat: 'zar', kanatBoy: 1.3, kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'alev', desen: 'pul', arka: 'diken' }));
  // ---- 9: Mantarel > Sporaz > Mantarata
  L(9, o('#f4e8d8', '#fffaf0', '#e83a4a', { g: ['armut', 6.5, 7], b: { sekil: 'yuvarlak', r: 7, kulak: 'sarkik', tepe: 'filiz' }, y: { goz: 'iri', agiz: 'gulum', yanak: 1 }, bacakUz: 1.5 }),
    o('#e8d8c0', '#fff8e8', '#c84ad8', { g: ['armut', 8, 9], b: { sekil: 'yuvarlak', r: 6.5, tepe: 'mantar' }, y: { goz: 'badem', agiz: 'kedi' }, kol: 'kisa', bacak: 'kisa', desen: 'benek', sus: ['yildizlar'] }),
    o('#a89070', '#e8d8b8', '#7a3a9a', { g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 6.5, tepe: 'mantar' }, y: { goz: 'parlak', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', arka: 'kristal', desen: 'benek', sus: ['aura'] }));
  // ---- 10: Çıtırka > Şimşekdiken > Yıldırımkirpi (şimşek kirpisi)
  L(10, o('#ffe050', '#fff8d0', '#4a5ae8', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'simsek' }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi' }, arka: 'diken', bacakUz: 1.5 }),
    o('#f0c030', '#fff0b0', '#3a4ad0', { g: ['genis', 10, 9], b: { sekil: 'sivri', r: 7, kulak: 'simsek' }, y: { goz: 'badem', burun: 'agizlik' }, arka: 'diken', kol: 'pence', bacak: 'kisa', desen: 'simsek' }),
    o('#c88a18', '#fff0b8', '#2a3aa8', { g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, arka: 'isin', kol: 'kalin', bacak: 'kalin', pence: 1, desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 11: Pilon > Şarjör > Megavolt (enerji çekirdekli golem)
  L(11, o('#4ac860', '#e8ffe8', '#ffe04a', { g: ['kure', 8, 8], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'parlak', agiz: 'gulum' }, bacakUz: 1.5, desen: 'simsek', karin: false }),
    o('#3a8a5a', '#d8f8e0', '#ffe04a', { g: ['kare', 10, 9], b: { sekil: 'koseli', r: 6.5, kulak: 'anten' }, y: { goz: 'parlak', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', desen: 'elmas', karin: false, sus: ['kivilcim'] }),
    o('#2a5a48', '#b8e0c8', '#ffe04a', { g: ['kalkan', 13, 12], b: { sekil: 'koseli', r: 6, kulak: 'simsek', tepe: 'kristal' }, y: { goz: 'parlak', agiz: 'yok' }, arka: 'disli', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'elmas', karin: false, sus: ['kivilcim'] }));
  // ---- 12: Kartopu > Buzayı > Kutupkaan
  L(12, o('#f0f8ff', '#ffffff', '#8ad8ff', { g: ['kure', 9, 8], b: { birlesik: 1, r: 9, kulak: 'yuvarlak', tepe: 'kristal' }, y: { goz: 'iri', burun: 'nokta', yanak: 1 }, bacakUz: 1, karin: false }),
    o('#d8ecf8', '#ffffff', '#5ab8f0', { g: ['armut', 10, 10], b: { sekil: 'genis', r: 7, kulak: 'yuvarlak' }, y: { goz: 'badem', burun: 'agizlik' }, kol: 'pence', bacak: 'kalin', arka: 'kristal', karin: false }),
    o('#a8c8e8', '#f8fcff', '#3a8ae0', { g: ['kalkan', 13, 13], b: { sekil: 'genis', r: 7, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, arka: 'kristal', kol: 'kalin', bacak: 'kalin', pence: 1, desen: 'zirh', sus: ['buz_omuz'] }));
  // ---- 13: Fokis > Buzfok > Morsalp (buz foku)
  L(13, o('#d8e8f4', '#ffffff', '#5a6a8a', { g: ['damla', 8.5, 9], b: { birlesik: 1, r: 8.5 }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi', yanak: 1 }, bacak: 'yok', kol: 'kanat', kuyruk: 'balik' }),
    o('#a8c8e0', '#f4fcff', '#5aa8e8', { g: ['damla', 9.5, 11], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'buz' }, y: { goz: 'badem', burun: 'agizlik' }, bacak: 'yok', kol: 'kanat', kuyruk: 'balik', desen: 'benek', sus: ['buz_omuz'] }),
    o('#6a7a98', '#e8e0d8', '#f8f8ff', { g: ['genis', 12, 12], b: { sekil: 'genis', r: 8, kulak: 'buz' }, y: { goz: 'keskin', burun: 'hortum', agiz: 'yok' }, arka: 'kristal', kol: 'kalin', bacak: 'kalin', desen: 'zirh', sus: ['buz_omuz'] }));
  // ---- 14: Hayalin > Gölgesar > Kâbusar
  L(14, o('#c0b0f4', '#f0e8ff', '#9ae8ff', { g: ['ruh', 9, 9], b: { birlesik: 1, r: 9 }, y: { goz: 'iri', agiz: 'acik' }, ...U, saydam: .75 }),
    o('#7464d0', '#e0d8ff', '#8af0ff', { g: ['ruh', 10, 11], b: { birlesik: 1, r: 9, kulak: 'yarasa' }, y: { goz: 'parlak', agiz: 'genis' }, kol: 'dokunac', ...U, karin: false, desen: 'yildiz' }),
    o('#34245e', '#c8b8ff', '#ff5aa0', { g: ['ruh', 12, 13], b: { sekil: 'koseli', r: 8, kulak: 'uzunboynuz', tepe: 'hale' }, y: { goz: 'parlak', agiz: 'dis', sayi: 3 }, kanat: 'ruh', kol: 'pence', poz: 'acik', ...U, karin: false, sus: ['zincir', 'aura'] }));
  // ---- 15: Fenerin > Ruhfener > Gecefener (fener ışıklı ruh)
  L(15, o('#3a3a5a', '#e0d0ff', '#b8a0ff', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, tepe: 'alev' }, p: { ates: '#9aff8a' }, y: { goz: 'parlak' }, ...U, desen: 'elmas' }),
    o('#4a2a6a', '#e0d0ff', '#9aff8a', { p: { ates: '#9aff8a' }, g: ['damla', 9, 10], b: { sekil: 'uzun', r: 7, kulak: 'anten' }, y: { goz: 'parlak', agiz: 'yok' }, kol: 'alev', poz: 'acik', ...U, desen: 'damar', karin: false }),
    o('#1e1638', '#a090e0', '#9aff8a', { p: { ates: '#9aff8a' }, g: ['ruh', 12, 12], b: { sekil: 'uzun', r: 7.5, kulak: 'alev', tepe: 'hale' }, y: { goz: 'parlak', agiz: 'dis', sayi: 3 }, arka: 'alevyaka', kanat: 'ruh', kol: 'pence', ...U, karin: false, sus: ['zincir'] }));
  // ---- 16: Kazgan > Tünelbaş > Yeraltıhan (köstebek-kazıcı)
  L(16, o('#b8865a', '#f0d8b0', '#e8e0d0', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'yuvarlak' }, y: { goz: 'boncuk', burun: 'nokta', agiz: 'kedi' }, kol: 'pence', bacakUz: 1 }),
    o('#8a6440', '#e0c098', '#d8d0c0', { g: ['genis', 10, 9], b: { sekil: 'sivri', r: 6.5, kulak: 'yuvarlak' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'dis' }, kol: 'kalin', pence: 1, bacak: 'kisa', desen: 'zirh' }),
    o('#5a3e2a', '#d0b088', '#f0e0a0', { g: ['kalkan', 12, 12], b: { sekil: 'sivri', r: 6.5, kulak: 'boynuz', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', pence: 1, arka: 'kristal', desen: 'zirh' }));
  // ---- 17: Mırnav > Pars > Arslanbey (kedi > pars > aslan bey)
  L(17, o('#f4dca0', '#fffaf0', '#e86a3a', { g: ['armut', 8, 8], b: { sekil: 'genis', r: 8, kulak: 'kedi' }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi', yanak: 1 }, boyun: .2, bacakUz: 1.5, kuyruk: 'kedi' }),
    o('#e0a040', '#fff0d0', '#5a3a2a', { p: { d: '#4a2a1a' }, g: ['damla', 8.5, 10], b: { sekil: 'genis', r: 7, kulak: 'kedi' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi' }, kol: 'pence', bacak: 'pence', kuyruk: 'kedi', desen: 'benek' }),
    o('#c8862a', '#fff0c8', '#8a3a1a', { p: { y: '#8a3a1a' }, g: ['kalkan', 12, 12], b: { sekil: 'genis', r: 7.5, kulak: 'yuvarlak', tepe: 'altin' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, yele: 'yaka', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'kedi', arka: 'pelerin' }));
  // ---- 18: Suyılan > Derinyılan > Deryaejderi
  L(18, o('#3aa8c8', '#e0f8ff', '#ffd04a', { g: ['yilan', 6, 4], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'yuzgec' }, y: { goz: 'iri', agiz: 'gulum' } }),
    o('#2a78a8', '#d0f0ff', '#5af0e0', { g: ['yilan', 7, 5], b: { sekil: 'ejder', r: 7, kulak: 'yuzgec' }, y: { goz: 'badem', agiz: 'dis' }, desen: 'halka', arka: 'su' }),
    o('#183c74', '#a8e0ff', '#ffd04a', { g: ['yilan', 9, 6], b: { sekil: 'ejder', r: 7.5, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis', alin: 'tas' }, desen: 'pul', arka: 'su', sus: ['damlalar'] }));
  // ---- 19: Yünel > Bulutkoç > Fırtınakoç
  L(19, o('#f8f4ec', '#ffffff', '#5a4a3a', { g: ['kure', 9, 8], b: { birlesik: 1, r: 9, kulak: 'sarkik' }, y: { goz: 'iri', agiz: 'kedi' }, bacakUz: 1.5, arka: 'bulut', karin: false }),
    o('#f0ece0', '#ffffff', '#8a6a4a', { g: ['genis', 10, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'koc' }, y: { goz: 'badem', burun: 'agizlik' }, arka: 'bulut', bacak: 'toynak', bacakUz: 4, karin: false }),
    o('#d8d8f0', '#ffffff', '#5a6ad8', { g: ['kalkan', 12, 12], b: { sekil: 'uzun', r: 6.5, kulak: 'koc', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'ciddi' }, arka: 'bulut', kol: 'kalin', bacak: 'toynak', karin: false, desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 20: Vızır > Baları > Arıhatun
  L(20, o('#ffd040', '#fff4c0', '#2a2a3a', { p: { d: '#2a2a3a' }, g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'anten' }, y: { goz: 'iri', agiz: 'gulum' }, kanat: 'bocek', kanatBoy: .5, desen: 'halka', karin: false, bacakUz: 1 }),
    o('#f0b820', '#fff0b0', '#3a2a1a', { p: { d: '#3a2a1a' }, g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'anten' }, y: { goz: 'badem', agiz: 'kiskac' }, kanat: 'bocek', kol: 'ince', bacak: 'ince', desen: 'halka', karin: false, ucar: 1 }),
    o('#c88a10', '#fff0b0', '#ff7aa8', { p: { d: '#2a1a10' }, g: ['kum', 9, 12], b: { sekil: 'uzun', r: 6.5, kulak: 'anten', tepe: 'altin' }, y: { goz: 'badem', agiz: 'kiskac' }, kanat: 'kelebek', kanatBoy: 1.3, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'yildiz', desen: 'halka', karin: false, ucar: 1 }));
  // ---- 21: Robit > Robotek > Titanbot
  L(21, o('#a8b8c8', '#e8f0f8', '#4af0ff', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'parlak', sayi: 1, agiz: 'yok' }, bacakUz: 1.5, desen: 'elmas', karin: false }),
    o('#7888a8', '#d8e0f0', '#ff5a5a', { g: ['kare', 9, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'anten' }, y: { goz: 'parlak', agiz: 'yok' }, kol: 'kiskac', bacak: 'kalin', desen: 'zirh', karin: false }),
    o('#4a5878', '#c8d0e0', '#4af0ff', { g: ['kalkan', 13, 12], b: { sekil: 'koseli', r: 6, kulak: 'simsek' }, y: { goz: 'parlak', sayi: 1, agiz: 'yok' }, arka: 'disli', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'elmas', karin: false, sus: ['kivilcim'] }));
  // ---- 22: Pulsu > Voltbalık > Fırtınabalık
  L(22, o('#ffd04a', '#fff8d0', '#3a8ae8', { g: ['damla', 8, 8], b: { birlesik: 1, r: 8, kulak: 'yuzgec' }, y: { goz: 'iri', agiz: 'acik' }, ...U, kuyruk: 'balik' }),
    o('#3a6ad8', '#e8f0ff', '#ffe040', { g: ['damla', 9, 10], b: { sekil: 'yassi', r: 7, kulak: 'yuzgec' }, y: { goz: 'badem', agiz: 'dis' }, ...U, kol: 'kanat', kuyruk: 'balik', desen: 'simsek' }),
    o('#1a2a6a', '#e0e8ff', '#ffe040', { g: ['yilan', 9, 6], b: { sekil: 'ejder', r: 7.5, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis' }, desen: 'halka', arka: 'isin', sus: ['kivilcim'] }));
  // ---- 23: Salyan > Kabukyurt > Yosunkale (kabuklu)
  L(23, o('#e8a8c0', '#f8ecd8', '#ffe08a', { g: ['genis', 8, 7], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'iri', agiz: 'gulum', yanak: 1 }, arka: 'kabuk', bacakUz: .5 }),
    o('#8a6a4a', '#d8f0c0', '#5ab84a', { g: ['genis', 9.5, 9], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'anten' }, y: { goz: 'badem', agiz: 'gulum' }, arka: 'kabuk', kol: 'kisa', bacak: 'kisa', desen: 'benek' }),
    o('#4a3a2a', '#a8d880', '#3a8a3a', { g: ['genis', 12, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'anten', tepe: 'filiz' }, y: { goz: 'keskin', agiz: 'ciddi' }, arka: 'kabuk', kol: 'kalin', bacak: 'kalin', desen: 'zirh', sus: ['tepe_yaprak'] }));
  // ---- 24: Çamurel > Balçıkar > Batakalp
  L(24, o('#8a6a4a', '#b8a080', '#5ab0d0', { g: ['damla', 9, 8], b: { birlesik: 1, r: 8.5 }, y: { goz: 'iri', agiz: 'acik' }, bacak: 'yok', sus: ['damlalar'], karin: false }),
    o('#6a5038', '#a89070', '#3a8ab8', { g: ['armut', 10, 10], b: { sekil: 'yassi', r: 7 }, y: { goz: 'badem', agiz: 'genis' }, kol: 'dokunac', bacak: 'yok', desen: 'benek', sus: ['damlalar'] }),
    o('#4a3828', '#8a7458', '#3ab8d0', { g: ['kalkan', 13, 12], b: { sekil: 'yassi', r: 7, kulak: 'boynuz' }, y: { goz: 'keskin', agiz: 'genis', sayi: 3 }, kol: 'kalin', bacak: 'kalin', arka: 'su', desen: 'damar', sus: ['damlalar'] }));
  // ---- 25: Bezbebek > İpkukla > Kuklausta
  L(25, o('#e8c8a8', '#fff0e0', '#c84a5a', { g: ['kure', 7.5, 7.5], b: { sekil: 'yuvarlak', r: 8, kulak: 'sarkik' }, y: { goz: 'boncuk', agiz: 'ciddi' }, boyun: .2, bacakUz: 1.5, kol: 'kisa', desen: 'cizgi' }),
    o('#d8a888', '#f8e8d8', '#a83a5a', { g: ['kum', 7.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'sarkik' }, y: { goz: 'boncuk', agiz: 'dis', yanak: 1 }, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'pelerin', sus: ['zincir'] }),
    o('#6a4a6a', '#e8d0c0', '#ff4a6a', { g: ['kum', 9, 13], b: { sekil: 'uzun', r: 7, kulak: 'sivri', tepe: 'sapka' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'ince', poz: 'acik', bacak: 'ince', bacakUz: 6, arka: 'pelerin', desen: 'rumi', sus: ['zincir', 'aura'] }));
  // ---- 26: Yarsa > Gecekanat > Zifirkanat (yarasa)
  L(26, o('#6a5a8a', '#c8b8d8', '#ff7a9a', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'yarasa' }, y: { goz: 'iri', agiz: 'dis' }, kanat: 'zar', kanatBoy: .55, ...U }),
    o('#4a3a6a', '#b8a8d0', '#ff5a7a', { g: ['damla', 8, 9], b: { sekil: 'sivri', r: 7, kulak: 'yarasa' }, y: { goz: 'badem', agiz: 'dis', burun: 'nokta' }, kanat: 'zar', kanatBoy: 1.0, bacak: 'ince', ucar: 1 }),
    o('#24183c', '#8a7aa8', '#ff3a5a', { g: ['kalkan', 10, 12], b: { sekil: 'sivri', r: 7, kulak: 'yarasa', tepe: 'hilal' }, y: { goz: 'parlak', agiz: 'dis' }, kanat: 'zar', kanatBoy: 1.6, bacak: 'ince', pence: 1, ucar: 1, arka: 'hilal', desen: 'damar' }));
  // ---- 27: Ejdin > Pulzırh > Gökejder
  L(27, o('#6ac8a0', '#f0ffe0', '#ffd04a', { g: ['armut', 8, 8], b: { sekil: 'yuvarlak', r: 8, kulak: 'boynuz' }, y: { goz: 'iri', agiz: 'dis' }, yumurtaKabuk: 1, boyun: .3, bacakUz: 1 }),
    o('#3aa088', '#e0f8c8', '#ffc040', { g: ['armut', 9, 10], b: { sekil: 'ejder', r: 7, kulak: 'boynuz' }, y: { goz: 'badem', agiz: 'dis', burun: 'agizlik' }, kanat: 'zar', kanatBoy: .7, kol: 'pence', bacak: 'pence', kuyruk: 'surungen', desen: 'pul' }),
    o('#1e6a6a', '#e8f0b0', '#ffc040', { g: ['kalkan', 12, 13], b: { sekil: 'ejder', r: 7, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis', alin: 'tas' }, kanat: 'zar', kanatBoy: 1.3, kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'pul', yele: 'isin' }));
  // ---- 28: Pengu > Buzpengu > Buzhakan
  L(28, o('#3a4a6a', '#ffffff', '#ffb03a', { p: { g: '#ffb03a' }, g: ['armut', 8, 9], b: { birlesik: 1, r: 8 }, y: { goz: 'iri', burun: 'gaga', gaga: .3, yanak: 1 }, kol: 'kanat', bacakUz: 1 }),
    o('#2a3a5a', '#ffffff', '#8ae0ff', { p: { g: '#ffb03a' }, g: ['armut', 9, 11], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'buz' }, y: { goz: 'badem', burun: 'gaga', gaga: .45 }, kol: 'kanat', bacakUz: 2, sus: ['boyun_atki'] }),
    o('#1a2440', '#f0f8ff', '#8ae0ff', { p: { g: '#ffc040' }, g: ['kalkan', 11, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'gaga', gaga: .55 }, arka: 'kristal', kol: 'kanat', kolUz: 1.3, bacak: 'pence', desen: 'zirh', sus: ['buz_omuz'] }));
  // ---- 29: Puhu > Gecepuhu > Bilgepuhu (baykuş)
  L(29, o('#b89a70', '#f0e0c8', '#ffb03a', { g: ['kure', 8.5, 8], b: { birlesik: 1, r: 8.5, kulak: 'tuy' }, y: { goz: 'iri', burun: 'gaga', gaga: .25, boy: 1.2 }, kanat: 'tuy', kanatBoy: .45, bacak: 'ince', bacakUz: 1.5 }),
    o('#6a5a7a', '#d8c8e0', '#ffd040', { g: ['armut', 9, 10], b: { sekil: 'genis', r: 7, kulak: 'tuy' }, y: { goz: 'parlak', burun: 'gaga', gaga: .35, boy: 1.2 }, kanat: 'tuy', kanatBoy: .9, bacak: 'ince', pence: 1, desen: 'benek' }),
    o('#3a2a5a', '#e0d0f0', '#ffd040', { g: ['kalkan', 11, 12], b: { sekil: 'genis', r: 7.5, kulak: 'tuy', tepe: 'kavuk' }, y: { goz: 'parlak', burun: 'gaga', gaga: .4, boy: 1.25, alin: 'yildiz' }, kanat: 'tuy', kanatBoy: 1.4, bacak: 'ince', pence: 1, arka: 'hale', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 30: Uğurel > Uğurböcek > Zırhböcek
  L(30, o('#e83a3a', '#fff0e0', '#1c1428', { p: { d: '#1c1428' }, g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'anten' }, y: { goz: 'iri', agiz: 'gulum' }, desen: 'benek', karin: false, bacak: 'cok' }),
    o('#d82a2a', '#fff0e0', '#1c1428', { p: { d: '#1c1428' }, g: ['genis', 10, 9], b: { sekil: 'yuvarlak', r: 6, kulak: 'anten' }, y: { goz: 'badem', agiz: 'kiskac' }, arka: 'kabuk', kanat: 'bocek', kol: 'ince', bacak: 'ince', desen: 'benek', karin: false }),
    o('#8a8aa0', '#e0e0f0', '#e83a3a', { p: { d: '#e83a3a' }, g: ['kalkan', 12, 12], b: { sekil: 'koseli', r: 6, kulak: 'anten', tepe: 'tekboynuz' }, y: { goz: 'keskin', agiz: 'kiskac' }, arka: 'kabuk', kol: 'kalin', bacak: 'kalin', desen: 'zirh', karin: false }));
  // ---- 31: Billur > Billurkanat > Billurejder (efsane)
  L(31, o('#c8e8ff', '#ffffff', '#ff9ae8', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1.5, kuyruk: 'kristal' }),
    o('#9ad0f8', '#f4fcff', '#e88aff', { g: ['damla', 9, 10], b: { sekil: 'ejder', r: 7, kulak: 'kristal' }, y: { goz: 'badem', agiz: 'dis' }, kanat: 'kristal', kol: 'pence', bacak: 'pence', kuyruk: 'kristal', desen: 'elmas' }),
    o('#5a8ae0', '#f0f8ff', '#ff8af0', { g: ['kalkan', 12, 13], b: { sekil: 'ejder', r: 7, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'keskin', agiz: 'dis', alin: 'tas' }, kanat: 'kristal', kanatBoy: 1.5, arka: 'kristal', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'kristal', desen: 'elmas', sus: ['aura'] }));
  // ---- 32: Fitil > Şamdanruh > Avizehan
  L(32, o('#f4ecf8', '#ffffff', '#b89aff', { p: { ates: '#b89aff' }, g: ['damla', 7, 8], b: { birlesik: 1, r: 7.5, tepe: 'alev' }, y: { goz: 'iri', agiz: 'acik' }, ...U }),
    o('#8a6ad0', '#f0e8ff', '#d8a83a', { p: { ates: '#b89aff' }, g: ['ruh', 9, 10], b: { birlesik: 1, r: 8.5, kulak: 'alev', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'genis' }, kol: 'alev', poz: 'acik', ...U, karin: false, desen: 'damar' }),
    o('#3a2060', '#d8c8f0', '#ffd040', { p: { ates: '#b89aff' }, g: ['ruh', 12, 12], b: { sekil: 'uzun', r: 7.5, kulak: 'alev', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'dis', sayi: 3 }, arka: 'alevyaka', kanat: 'alev', kol: 'pence', poz: 'acik', ...U, karin: false, desen: 'rumi', sus: ['aura'] }));
  // ---- 33: Fısıl > Uğultu > Feryatbaz (ses ruhu)
  L(33, o('#d8e8f8', '#ffffff', '#a8c8f0', { g: ['ruh', 8, 8], b: { birlesik: 1, r: 8 }, y: { goz: 'kapali', agiz: 'acik' }, ...U, saydam: .7, karin: false }),
    o('#8aa0c8', '#e8f0ff', '#5af0d0', { g: ['ruh', 9, 11], b: { sekil: 'uzun', r: 7, kulak: 'uzun' }, y: { goz: 'yarik', agiz: 'genis' }, kol: 'dokunac', ...U, saydam: .75, karin: false, sus: ['kivilcim'] }),
    o('#2a3a5a', '#b8c8e0', '#5affd0', { g: ['ruh', 12, 13], b: { sekil: 'uzun', r: 7.5, kulak: 'sarkik', tepe: 'buhar' }, y: { goz: 'parlak', agiz: 'genis', sayi: 3 }, kanat: 'ruh', kanatBoy: 1.3, kol: 'pence', poz: 'acik', ...U, karin: false, desen: 'damar', sus: ['aura'] }));
  // ---- 34: Kemiken > Kafatas > Kemikşah
  L(34, o('#f0ece0', '#ffffff', '#6a5a8a', { g: ['kure', 7, 7], b: { sekil: 'yuvarlak', r: 8.5 }, y: { goz: 'parlak', agiz: 'dis' }, boyun: .1, bacakUz: 1.5, desen: 'halka', karin: false }),
    o('#e8e4d8', '#ffffff', '#7a5ab8', { g: ['kum', 8, 10], b: { sekil: 'koseli', r: 7, kulak: 'boynuz' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'ince', bacak: 'ince', desen: 'halka', karin: false, sus: ['aura'] }),
    o('#d0c8b8', '#f8f4ec', '#9a5aff', { g: ['kalkan', 11, 13], b: { sekil: 'koseli', r: 7, kulak: 'koc', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'dis', alin: 'goz' }, arka: 'pelerin', kol: 'pence', bacak: 'ince', desen: 'halka', karin: false, sus: ['zincir', 'aura'] }));
  // ---- 35: Bakı > Gözgezer > Binbakış
  L(35, o('#6a4a9a', '#e8e0ff', '#c8a8ff', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'kanatcik' }, y: { goz: 'iri', sayi: 1, boy: 1.4, agiz: 'yok' }, ...U, karin: false }),
    o('#4a2a7a', '#e8e0ff', '#ff6ab8', { g: ['ruh', 9, 10], b: { birlesik: 1, r: 8.5 }, y: { goz: 'iri', sayi: 1, boy: 1.4, agiz: 'genis' }, kol: 'dokunac', ...U, desen: 'goz', karin: false }),
    o('#2a1a4a', '#e8e0ff', '#ffd040', { g: ['ruh', 12, 12], b: { sekil: 'uzun', r: 8, tepe: 'hale' }, y: { goz: 'iri', sayi: 1, boy: 1.4, agiz: 'dis', alin: 'goz' }, arka: 'yildiz', kanat: 'ruh', kol: 'dokunac', ...U, desen: 'goz', karin: false, sus: ['yorunge'] }));
  // ---- 36: Sandukan > Sandıkağız > Hazinehortlak (hazine mimiği)
  L(36, o('#a86a3a', '#e8c890', '#d8a83a', { g: ['kure', 9, 7], b: { birlesik: 1, r: 8 }, y: { goz: 'iri', agiz: 'genis' }, bacakUz: 1.5, desen: 'zirh', karin: false }),
    o('#7a3a2a', '#e8c890', '#e8c040', { g: ['kure', 10, 9], b: { birlesik: 1, r: 9, kulak: 'boynuz' }, y: { goz: 'keskin', agiz: 'genis' }, kol: 'dokunac', bacak: 'kalin', desen: 'zirh', karin: false }),
    o('#3a1a2a', '#c8a880', '#ffd040', { g: ['kure', 12, 11], b: { birlesik: 1, r: 10, kulak: 'uzunboynuz', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'genis', sayi: 3 }, kol: 'dokunac', poz: 'acik', ...U, arka: 'yildiz', desen: 'zirh', karin: false, sus: ['zincir', 'yildizlar'] }));
  // ---- 37: Pusbalığı > Sisyüzgeç > Batıkejder (sis balığı)
  L(37, o('#a8b8c8', '#e8f0f8', '#c8f0ff', { g: ['damla', 8, 8], b: { birlesik: 1, r: 8, kulak: 'yuzgec' }, y: { goz: 'iri', agiz: 'acik' }, ...U, saydam: .7, kuyruk: 'balik' }),
    o('#6a7a9a', '#d8e0f0', '#9af0ff', { g: ['ruh', 9, 10], b: { sekil: 'yassi', r: 7, kulak: 'yuzgec' }, y: { goz: 'parlak', agiz: 'dis' }, ...U, saydam: .75, kol: 'kanat', kuyruk: 'balik', karin: false }),
    o('#2a3048', '#a8b8d0', '#9af0ff', { g: ['yilan', 9, 6], b: { sekil: 'ejder', r: 7.5, kulak: 'yuzgec', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'dis' }, saydam: .8, arka: 'su', desen: 'halka', sus: ['zincir'] }));
  // ---- 38: Kömür > Karapati > Zifirpençe
  L(38, o('#3a3440', '#6a6070', '#ff6a2a', { p: { ates: '#ff6a2a' }, g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'kedi', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'kedi' }, bacakUz: 1.5, kuyruk: 'kedi' }),
    o('#2a2430', '#5a5060', '#ff6a2a', { p: { ates: '#ff5a1a' }, g: ['damla', 8.5, 10], b: { sekil: 'genis', r: 7, kulak: 'kedi' }, y: { goz: 'parlak', burun: 'agizlik', agiz: 'kedi' }, kol: 'pence', bacak: 'pence', kuyruk: 'alev', desen: 'damar' }),
    o('#1e1820', '#3a3040', '#ff4a1a', { p: { ates: '#ff4a1a' }, g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7, kulak: 'kedi', tepe: 'alev' }, y: { goz: 'parlak', burun: 'agizlik', agiz: 'dis' }, arka: 'alevyaka', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'alev', desen: 'damar' }));
  // ---- 39: Kuzgun > Karakuzgun > Kuzgunşah
  L(39, o('#3a3450', '#5a5470', '#9a7aff', { p: { g: '#5a5470' }, g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'tuy' }, y: { goz: 'iri', burun: 'gaga', gaga: .5 }, kanat: 'tuy', kanatBoy: .45, bacak: 'ince', bacakUz: 1.5 }),
    o('#24203a', '#4a4460', '#8a6aff', { p: { g: '#4a4460' }, g: ['damla', 8, 10], b: { sekil: 'uzun', r: 6.5, kulak: 'kanatcik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .75 }, kanat: 'tuy', bacak: 'ince', pence: 1, kuyruk: 'tuy' }),
    o('#1a1428', '#3a3450', '#c08aff', { p: { g: '#3a3450' }, g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 7, kulak: 'kanatcik', tepe: 'altin' }, y: { goz: 'parlak', burun: 'gaga', gaga: .85, alin: 'goz' }, kanat: 'tuy', kanatBoy: 1.6, arka: 'pelerin', bacak: 'ince', pence: 1, kuyruk: 'tuy', sus: ['aura'] }));
  // ---- 40: Gölgek > Ayçakal > Gecebörü
  L(40, o('#4a4060', '#8a80a0', '#ffe070', { g: ['kure', 8, 7.5], b: { sekil: 'sivri', r: 8, kulak: 'sivri' }, y: { goz: 'parlak', burun: 'nokta' }, boyun: .2, bacakUz: 1.5, kuyruk: 'tilki' }),
    o('#3a3050', '#7a7090', '#ffe070', { g: ['damla', 8.5, 10], b: { sekil: 'sivri', r: 7, kulak: 'sivri', tepe: 'hilal' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'dis' }, kol: 'pence', bacak: 'pence', kuyruk: 'tilki', desen: 'yildiz' }),
    o('#22203a', '#5a5070', '#ffe070', { g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7.5, kulak: 'sivri', tepe: 'hilal' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis', alin: 'hilal' }, arka: 'hilal', yele: 'yaka', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'kabarik', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 41: Ağcıl > Ağdokur > Zifirağ (örümcek)
  L(41, o('#5a4a6a', '#a898b8', '#ff5a8a', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8 }, y: { goz: 'iri', sayi: 4, agiz: 'kiskac' }, bacak: 'cok' }),
    o('#3a2a4a', '#8a7aa0', '#ff3a6a', { g: ['genis', 10, 9], b: { sekil: 'yuvarlak', r: 6, kulak: 'anten' }, y: { goz: 'badem', sayi: 4, agiz: 'kiskac' }, bacak: 'cok', kol: 'pence', desen: 'kalp' }),
    o('#22182c', '#6a5a80', '#ff2a5a', { g: ['kum', 11, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'boynuz', tepe: 'altin' }, y: { goz: 'parlak', sayi: 4, agiz: 'kiskac' }, bacak: 'cok', kol: 'pence', poz: 'acik', arka: 'yildiz', desen: 'kalp', sus: ['zincir'] }));
  // ---- 42: Cinel > Cinbaz > Cinkaan
  L(42, o('#5a3a8a', '#c8a8f0', '#ffd040', { g: ['ruh', 8, 8], b: { birlesik: 1, r: 8, kulak: 'sivri' }, y: { goz: 'parlak', agiz: 'dis' }, ...U, karin: false }),
    o('#3a2a6a', '#b8a0e0', '#ffd040', { g: ['ruh', 9, 10], b: { sekil: 'sivri', r: 7, kulak: 'uzun', tepe: 'kavuk' }, y: { goz: 'parlak', agiz: 'genis' }, kol: 'kisa', poz: 'acik', ...U, karin: false, sus: ['kivilcim'] }),
    o('#22184a', '#9a80d8', '#ffd040', { g: ['ruh', 12, 13], b: { sekil: 'sivri', r: 7.5, kulak: 'uzunboynuz', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'dis', alin: 'tas' }, arka: 'isin', kol: 'kalin', poz: 'acik', ...U, karin: false, desen: 'rumi', sus: ['yorunge', 'aura'] }));
  // ---- 43: Güvem > Karagüve > Tutulmagüve (güve)
  L(43, o('#8a8aa8', '#d8d8f0', '#ffe070', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'anten' }, y: { goz: 'iri' }, kanat: 'kelebek', kanatBoy: .5, ...U, karin: false }),
    o('#3a3a5a', '#9a9ab8', '#ffd040', { p: { d: '#ffd040' }, g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'tuy' }, y: { goz: 'parlak' }, kanat: 'kelebek', kol: 'ince', ...U, desen: 'goz' }),
    o('#1c1c30', '#4a4a6a', '#ff8a3a', { p: { d: '#ffd040' }, g: ['kum', 9, 12], b: { sekil: 'uzun', r: 6.5, kulak: 'tuy', tepe: 'hilal' }, y: { goz: 'parlak', alin: 'goz' }, kanat: 'kelebek', kanatBoy: 1.5, kol: 'ince', poz: 'acik', ...U, arka: 'hilal', desen: 'goz', sus: ['aura'] }));
  // ---- 44: Fıslan > Zehirdiş > Kobrahan
  L(44, o('#9ae04a', '#f4ffd0', '#c83a8a', { g: ['yilan', 5.5, 3.5], b: { sekil: 'yuvarlak', r: 7 }, y: { goz: 'iri', agiz: 'gulum' } }),
    o('#6ab83a', '#e8ffb8', '#a82a7a', { g: ['yilan', 7, 4.5], b: { sekil: 'ejder', r: 6.5 }, y: { goz: 'yarik', agiz: 'dis' }, desen: 'halka' }),
    o('#3a7a2a', '#e0f8a0', '#ff4ab0', { g: ['yilan', 9, 5.5], b: { sekil: 'ejder', r: 7, tepe: 'altin' }, y: { goz: 'yarik', agiz: 'dis', alin: 'tas' }, arka: 'kabuk', desen: 'halka', sus: ['damlalar'] }));
  // ---- 45: Benek > Zehirbenek > Ağusultan
  L(45, o('#c88aff', '#f8e8ff', '#5ae05a', { p: { d: '#5ae05a' }, g: ['genis', 9, 7.5], b: { birlesik: 1, r: 8.5 }, y: { goz: 'iri', agiz: 'acik', gy: -.2 }, desen: 'benek', bacakUz: 1 }),
    o('#9a5ad8', '#f0e0ff', '#5ae05a', { p: { d: '#5ae05a' }, g: ['genis', 10, 9], b: { sekil: 'yassi', r: 7.5, kulak: 'anten' }, y: { goz: 'badem', agiz: 'genis', gy: -.25 }, kol: 'kisa', bacak: 'pence', desen: 'benek', arka: 'diken' }),
    o('#5a2a8a', '#e0c8ff', '#7aff4a', { p: { d: '#7aff4a' }, g: ['kalkan', 12, 12], b: { sekil: 'yassi', r: 7.5, kulak: 'anten', tepe: 'altin' }, y: { goz: 'keskin', agiz: 'genis', gy: -.25 }, kol: 'kalin', bacak: 'kalin', desen: 'benek', arka: 'pelerin', sus: ['damlalar'] }));
  // ---- 46: Akrepin > Kuyrukiğne > Akrepşah
  L(46, o('#c8a060', '#f0e0b0', '#a85ad8', { g: ['genis', 8.5, 7], b: { birlesik: 1, r: 8 }, y: { goz: 'iri', agiz: 'kiskac' }, kol: 'kiskac', bacak: 'cok', kuyruk: 'diken' }),
    o('#a8784a', '#e8d0a0', '#8a3ab8', { g: ['genis', 10, 8.5], b: { sekil: 'koseli', r: 6.5 }, y: { goz: 'badem', agiz: 'kiskac', sayi: 4 }, kol: 'kiskac', bacak: 'cok', kuyruk: 'diken', kuyrukBoy: 1.4, desen: 'zirh' }),
    o('#5a3a2a', '#c8a880', '#c03aff', { g: ['kalkan', 12, 11], b: { sekil: 'koseli', r: 6.5, tepe: 'altin' }, y: { goz: 'keskin', agiz: 'kiskac', sayi: 4 }, kol: 'kiskac', kolKal: 1.4, bacak: 'cok', kuyruk: 'diken', kuyrukBoy: 1.8, desen: 'zirh', arka: 'diken' }));
  // ---- 47: Asitel > Asitbalçık > Erimehan
  L(47, o('#9aff5a', '#e8ffd0', '#e8ff5a', { g: ['damla', 8, 8.5], b: { birlesik: 1, r: 8 }, y: { goz: 'iri', agiz: 'acik' }, bacak: 'yok', karin: false, sus: ['damlalar'] }),
    o('#6ad83a', '#d8ffc0', '#c8ff3a', { g: ['armut', 10, 10], b: { birlesik: 1, r: 9 }, y: { goz: 'yarik', agiz: 'genis', sayi: 3 }, kol: 'dokunac', bacak: 'yok', saydam: .8, karin: false, sus: ['damlalar'] }),
    o('#3a9a2a', '#b8f090', '#e8ff3a', { g: ['genis', 13, 12], b: { birlesik: 1, r: 10, tepe: 'altin' }, y: { goz: 'parlak', agiz: 'genis', sayi: 4 }, kol: 'dokunac', poz: 'acik', bacak: 'yok', karin: false, desen: 'goz', sus: ['damlalar', 'aura'] }));
  // ---- 48: Ağulu > Ağudalga > Ağutaç (denizanası)
  L(48, o('#c8a8ff', '#f8f0ff', '#ff5aa0', { g: ['ruh', 8, 7], b: { birlesik: 1, r: 8 }, y: { goz: 'iri' }, kol: 'dokunac', ...U, saydam: .7, karin: false }),
    o('#9a6ad8', '#f0e8ff', '#ff5aa0', { g: ['ruh', 10, 8], b: { birlesik: 1, r: 9, tepe: 'tepelik' }, y: { goz: 'yarik', agiz: 'yok' }, kol: 'dokunac', kolUz: 1.4, ...U, saydam: .75, desen: 'benek', karin: false }),
    o('#5a2a9a', '#e0c8ff', '#ff3a8a', { g: ['ruh', 12, 10], b: { birlesik: 1, r: 10, tepe: 'kristal' }, y: { goz: 'parlak', agiz: 'dis', sayi: 3 }, kol: 'dokunac', kolUz: 1.7, kolKal: 1.2, ...U, saydam: .8, arka: 'isin', desen: 'halka', karin: false, sus: ['aura'] }));
  // ---- 49: Küfen > Küfbaş > Küfkral
  L(49, o('#e8e0b8', '#fffbe0', '#8aa83a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'mantar' }, p: { c: '#8aa83a' }, y: { goz: 'boncuk' }, bacakUz: 1.5 }),
    o('#a8b878', '#e0e8b8', '#6a8a2a', { g: ['armut', 9, 10], b: { sekil: 'yuvarlak', r: 6.5, tepe: 'mantar' }, y: { goz: 'yarik', agiz: 'dis' }, kol: 'dokunac', bacak: 'kisa', desen: 'benek', sus: ['yildizlar'] }),
    o('#5a6a3a', '#a8b880', '#c8ff4a', { g: ['kalkan', 12, 12], b: { sekil: 'koseli', r: 6.5, tepe: 'mantar' }, y: { goz: 'parlak', agiz: 'dis', sayi: 3 }, arka: 'yildiz', kol: 'kalin', bacak: 'kalin', desen: 'benek', sus: ['aura'] }));
  // ---- 50: Vidar > Dişliyar > Çarkalp
  L(50, o('#b8c0d0', '#e8ecf4', '#ffb84a', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'parlak', sayi: 1 }, arka: 'disli', bacakUz: 1.5, karin: false }),
    o('#8a94a8', '#d8e0ec', '#ffb84a', { g: ['kare', 9, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'boynuz' }, y: { goz: 'parlak', agiz: 'yok' }, arka: 'disli', kol: 'kalin', bacak: 'kalin', desen: 'zirh', karin: false }),
    o('#5a6478', '#c8d0e0', '#ffb84a', { g: ['kalkan', 13, 12], b: { sekil: 'koseli', r: 6, kulak: 'uzunboynuz', tepe: 'kristal' }, y: { goz: 'parlak', sayi: 1, agiz: 'yok' }, arka: 'disli', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'elmas', karin: false, sus: ['kivilcim'] }));
  // ---- 51: Sacel > Çelikkuş > Kılıçkanat
  L(51, o('#c8d0e0', '#f0f4ff', '#5a8ad8', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'tuy' }, y: { goz: 'iri', burun: 'gaga', gaga: .35 }, kanat: 'tuy', kanatBoy: .5, bacak: 'ince', bacakUz: 1.5 }),
    o('#9aa4b8', '#e8ecf4', '#3a6ad8', { g: ['damla', 8, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .6 }, kanat: 'tuy', bacak: 'ince', pence: 1, desen: 'zirh' }),
    o('#5a6478', '#d8e0ec', '#ff4a4a', { g: ['kalkan', 11, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .7 }, kanat: 'kristal', kanatBoy: 1.5, bacak: 'ince', pence: 1, desen: 'zirh', arka: 'isin' }));
  // ---- 52: Zırhlı > Zırhbey > Kalkanşah
  L(52, o('#a8b0c0', '#e0e4ec', '#d83a3a', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'yuvarlak' }, y: { goz: 'badem', agiz: 'gulum' }, desen: 'kalp', bacakUz: 1.5, karin: false }),
    o('#7a8498', '#d0d8e4', '#d83a3a', { g: ['kare', 9.5, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'yuvarlak', tepe: 'tepelik' }, y: { goz: 'keskin' }, kol: 'kalin', bacak: 'kalin', desen: 'kalp', karin: false, sus: ['kalkan_gogus'] }),
    o('#4a5468', '#c0c8d8', '#d8a83a', { g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'koc', tepe: 'sapka' }, y: { goz: 'keskin', agiz: 'ciddi' }, arka: 'kabuk', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'zirh', karin: false }));
  // ---- 53: Teneböcek > Pirinçböcek > Tunçboynuz
  L(53, o('#b8c0c8', '#e8ecf0', '#4ac8ff', { g: ['genis', 8, 7], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'iri' }, bacak: 'cok', desen: 'halka', karin: false }),
    o('#d8a848', '#fff0c0', '#8a5a2a', { g: ['genis', 10, 9], b: { sekil: 'koseli', r: 6, kulak: 'anten', tepe: 'tekboynuz' }, y: { goz: 'badem', agiz: 'kiskac' }, kanat: 'bocek', bacak: 'cok', kol: 'pence', desen: 'zirh', karin: false }),
    o('#a8682a', '#f0c880', '#3a2a1a', { g: ['kalkan', 12, 12], b: { sekil: 'koseli', r: 6, tepe: 'tekboynuz', kulak: 'boynuz' }, y: { goz: 'keskin', agiz: 'kiskac' }, arka: 'kabuk', kol: 'kalin', bacak: 'cok', desen: 'zirh', karin: false }));
  // ---- 54: Cevheris > Cevhertaş > Madenalp
  L(54, o('#5ad0a8', '#e0fff4', '#ffffff', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'kristal' }, y: { goz: 'iri' }, bacakUz: 1, desen: 'elmas', karin: false }),
    o('#7a6a68', '#c8b8b0', '#5ad0a8', { g: ['genis', 10, 9], b: { sekil: 'koseli', r: 6, kulak: 'kristal' }, y: { goz: 'badem', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', arka: 'kristal', desen: 'elmas', karin: false }),
    o('#4a4048', '#a89898', '#5af0c0', { g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'parlak', agiz: 'yok' }, arka: 'kristal', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'damar', karin: false }));
  // ---- 55: Çiğdem > Çiğperisi > Şafakperisi
  L(55, o('#ffe0f0', '#ffffff', '#ff8ac8', { g: ['damla', 7, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'cicek' }, y: { goz: 'iri', yanak: 1 }, ...U, sus: ['damlalar'] }),
    o('#ffc8e0', '#ffffff', '#ff6ab0', { g: ['kum', 7, 9], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'badem', yanak: 1 }, kanat: 'kelebek', kol: 'ince', ...U }),
    o('#ff9ac0', '#fff4f8', '#ffd040', { g: ['kum', 8, 11], b: { sekil: 'uzun', r: 7, kulak: 'yaprak', tepe: 'hale' }, y: { goz: 'badem', alin: 'yildiz' }, kanat: 'kelebek', kanatBoy: 1.5, kol: 'ince', poz: 'acik', ...U, arka: 'yaprakyaka', desen: 'rumi', sus: ['yildizlar'] }));
  // ---- 56: Ponpon > Pamukpus > Rüyabulut
  L(56, o('#fff0f8', '#ffffff', '#ff9ad8', { g: ['kure', 8.5, 8], b: { birlesik: 1, r: 8.5, kulak: 'yuvarlak' }, y: { goz: 'iri', agiz: 'kedi', yanak: 1 }, bacakUz: .8, karin: false, kuyruk: 'top' }),
    o('#f8e8ff', '#ffffff', '#ff8ad0', { g: ['genis', 10, 9], b: { birlesik: 1, r: 9, kulak: 'sarkik' }, y: { goz: 'kapali', agiz: 'gulum', yanak: 1 }, arka: 'bulut', ...U, karin: false }),
    o('#d8c8ff', '#ffffff', '#ffd040', { g: ['genis', 13, 11], b: { birlesik: 1, r: 10, kulak: 'sarkik', tepe: 'hilal' }, y: { goz: 'kapali', agiz: 'gulum', yanak: 1, alin: 'yildiz' }, arka: 'bulut', kol: 'kisa', poz: 'acik', ...U, karin: false, sus: ['yildizlar'] }));
  // ---- 57: Yıldıza > Işıltan > Gökyıldız
  L(57, o('#ffe060', '#fff8d0', '#ff8ad0', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'yildiz' }, y: { goz: 'iri', yanak: 1 }, ...U, arka: 'yildiz', karin: false }),
    o('#ffc840', '#fff4c0', '#8a8aff', { g: ['damla', 8, 9], b: { sekil: 'yuvarlak', r: 7, tepe: 'yildiz' }, y: { goz: 'badem', alin: 'yildiz' }, arka: 'yildiz', kol: 'ince', poz: 'acik', ...U, desen: 'yildiz' }),
    o('#ffb030', '#fff0b0', '#5a5aff', { g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 7, tepe: 'yildiz', kulak: 'kristal' }, y: { goz: 'keskin', alin: 'yildiz' }, arka: 'yildiz', kanat: 'kristal', kol: 'ince', poz: 'acik', ...U, desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  // ---- 58: Ayzıp > Aysekmen > Aytavşanı
  L(58, o('#e8e0f8', '#ffffff', '#ffd860', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 8, kulak: 'uzun' }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi', yanak: 1 }, bacakUz: 1, kuyruk: 'top' }),
    o('#d0c8f0', '#ffffff', '#ffd040', { g: ['armut', 8, 9], b: { sekil: 'yuvarlak', r: 7, kulak: 'uzun', tepe: 'hilal' }, y: { goz: 'badem', burun: 'nokta', agiz: 'kedi' }, kol: 'kisa', bacak: 'ince', bacakUz: 5, kuyruk: 'top', desen: 'yildiz' }),
    o('#9a90d8', '#f8f4ff', '#ffe060', { g: ['damla', 9, 11], b: { sekil: 'uzun', r: 7, kulak: 'uzun', tepe: 'hilal' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi', alin: 'hilal' }, arka: 'hilal', kol: 'ince', bacak: 'ince', bacakUz: 7, kuyruk: 'top', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 59: Ceylan > Işıkceylan > Nurgeyik
  L(59, o('#e8c090', '#fff4e0', '#ffffff', { g: ['kure', 7, 7], b: { sekil: 'uzun', r: 7.5, kulak: 'uzun' }, y: { goz: 'iri', burun: 'nokta' }, boyun: .3, bacak: 'ince', bacakUz: 3, desen: 'benek' }),
    o('#e0a870', '#fff0d8', '#fff8c0', { g: ['damla', 8, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'uzun', tepe: 'tekboynuz' }, y: { goz: 'badem', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 7, desen: 'benek' }),
    o('#f4f0ff', '#ffffff', '#ffd860', { g: ['damla', 9, 11], b: { sekil: 'uzun', r: 6.5, kulak: 'geyik' }, y: { goz: 'badem', burun: 'agizlik', alin: 'yildiz' }, arka: 'hale', bacak: 'toynak', bacakUz: 8, kuyruk: 'kabarik', sus: ['yildizlar', 'aura'] }));
  // ---- 60: Nergis > Sümbül > Gülsultan (çiçek perisi)
  L(60, o('#fff0a0', '#fffbe0', '#ffffff', { p: { cicek: '#ffffff' }, g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'cicek', kulak: 'yaprak' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1 }),
    o('#8a7ad8', '#f0e8ff', '#ffe060', { p: { cicek: '#a88aff' }, g: ['kum', 7.5, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'badem' }, kol: 'yaprak', bacak: 'ince', arka: 'yaprakyaka', desen: 'rumi' }),
    o('#d83a5a', '#ffe8f0', '#ffd040', { p: { cicek: '#ff4a6a' }, g: ['kum', 9, 12], b: { sekil: 'uzun', r: 6.5, kulak: 'yaprak', tepe: 'altin' }, y: { goz: 'badem', alin: 'tas' }, arka: 'yaprakyaka', kanat: 'yaprak', kol: 'ince', poz: 'acik', bacak: 'ince', desen: 'rumi', sus: ['tepe_cicek', 'yildizlar'] }));
  // ---- 61: Nazarlık > Gözbekçi > Nazarbey
  L(61, o('#2a5ad8', '#f4f8ff', '#5ab0f0', { p: { i: '#2a5ad8' }, g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'kanatcik' }, y: { goz: 'iri', sayi: 1, boy: 1.3 }, ...U }),
    o('#2a4ab8', '#e8f0ff', '#5ab0f0', { p: { i: '#5ab0f0' }, g: ['damla', 8, 10], b: { sekil: 'uzun', r: 7, kulak: 'kanatcik' }, y: { goz: 'badem', alin: 'goz', agiz: 'yok' }, kanat: 'tuy', ...U, desen: 'goz', kol: 'ince' }),
    o('#1a3090', '#e0e8ff', '#ffd040', { p: { i: '#5ab0f0' }, g: ['kalkan', 10, 12], b: { sekil: 'uzun', r: 7, tepe: 'altin' }, y: { goz: 'keskin', sayi: 3, agiz: 'yok' }, arka: 'hale', kanat: 'tuy', kanatBoy: 1.3, kol: 'ince', poz: 'acik', ...U, desen: 'goz', sus: ['yildizlar'] }));
  // ---- 62: Fincan > Telveci > Falcıbaşı (fal ruhu)
  L(62, o('#f4f0e8', '#ffffff', '#c83a3a', { g: ['genis', 8, 7], b: { birlesik: 1, r: 8, kulak: 'yuvarlak', tepe: 'buhar' }, y: { goz: 'iri', agiz: 'gulum' }, bacakUz: 1, desen: 'cini', karin: false }),
    o('#6a3a2a', '#e8d0b8', '#ffd040', { g: ['ruh', 9, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'sarkik', tepe: 'buhar' }, y: { goz: 'kapali', agiz: 'gulum', alin: 'goz' }, kol: 'kisa', poz: 'on', ...U, desen: 'yildiz' }),
    o('#3a1a2a', '#e8c8b8', '#ffd040', { g: ['ruh', 12, 12], b: { sekil: 'uzun', r: 7.5, kulak: 'sarkik', tepe: 'kavuk' }, y: { goz: 'parlak', agiz: 'gulum', alin: 'goz' }, arka: 'yildiz', kol: 'ince', poz: 'acik', ...U, desen: 'yildiz', sus: ['yorunge', 'aura'] }));
  // ---- 63: Mahmur > Rüyayiyen > Düşhan
  L(63, o('#b8a8e8', '#f0e8ff', '#ffd060', { g: ['kure', 8.5, 8], b: { birlesik: 1, r: 8.5, kulak: 'sarkik' }, y: { goz: 'kapali', agiz: 'acik' }, bacakUz: 1, sus: ['yildizlar'] }),
    o('#8a7ac8', '#e8e0ff', '#ffd060', { g: ['genis', 10, 9], b: { sekil: 'genis', r: 7.5, kulak: 'sarkik' }, y: { goz: 'kapali', burun: 'hortum' }, bacak: 'kalin', kol: 'kisa', desen: 'yildiz' }),
    o('#3a2a6a', '#b8a8e0', '#ffd060', { g: ['ruh', 12, 12], b: { sekil: 'genis', r: 8, kulak: 'sarkik', tepe: 'hilal' }, y: { goz: 'yarik', burun: 'hortum', alin: 'goz' }, arka: 'hilal', kol: 'ince', poz: 'acik', ...U, desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  // ---- 64: Sezgi > Zihinpus > Akılhan
  L(64, o('#ff9ad8', '#fff0f8', '#8a5aff', { g: ['kum', 6.5, 7], b: { sekil: 'uzun', r: 8.5, kulak: 'anten' }, y: { goz: 'parlak', agiz: 'yok' }, boyun: .2, ...U }),
    o('#d86ac0', '#ffe8f8', '#8a5aff', { g: ['kum', 7, 9], b: { sekil: 'uzun', r: 8, kulak: 'kedi', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'goz', agiz: 'kedi' }, kol: 'ince', ...U, kuyruk: 'ince' }),
    o('#7a3a9a', '#f0d8ff', '#ffd040', { g: ['kum', 8, 11], b: { sekil: 'uzun', r: 9, kulak: 'anten', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'goz', agiz: 'ciddi', sayi: 3 }, arka: 'hale', kol: 'ince', poz: 'acik', ...U, desen: 'damar', sus: ['yorunge'] }));
  // ---- 65: Tılsım > Muskacı > Tılsımhan
  L(65, o('#d84a3a', '#fff0d8', '#ffd040', { g: ['damla', 7, 8], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'iri' }, ...U, desen: 'yildiz' }),
    o('#a83a5a', '#fff0d8', '#ffd040', { g: ['ruh', 9, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'uzun', tepe: 'yildiz' }, y: { goz: 'badem' }, kol: 'kisa', poz: 'acik', ...U, desen: 'cini', sus: ['yildizlar'] }),
    o('#5a1a3a', '#e8c8b8', '#ffd040', { g: ['ruh', 12, 12], b: { sekil: 'uzun', r: 7.5, kulak: 'uzun', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'ciddi', alin: 'tas' }, arka: 'yildiz', kol: 'pence', poz: 'acik', ...U, desen: 'cini', sus: ['yorunge', 'zincir'] }));
  // ---- 66: Alaz > Yalım > Yalımhan (alev ruhu)
  L(66, o('#ffa030', '#fff0b0', '#ff4a2a', { p: { ates: '#ff9a2a' }, g: ['damla', 7.5, 8], b: { birlesik: 1, r: 7.5, kulak: 'alev', tepe: 'alev' }, y: { goz: 'iri', agiz: 'acik' }, ...U }),
    o('#ff6a2a', '#ffe0a0', '#ffd040', { g: ['ruh', 9, 10], b: { sekil: 'sivri', r: 7, kulak: 'alev', tepe: 'alev' }, y: { goz: 'keskin', agiz: 'dis' }, kol: 'alev', poz: 'acik', ...U, sus: ['kivilcim'] }),
    o('#c82a1a', '#ffd070', '#ffe040', { g: ['kalkan', 12, 12], b: { sekil: 'sivri', r: 7, kulak: 'alev', tepe: 'altin' }, y: { goz: 'keskin', agiz: 'dis', alin: 'tas' }, arka: 'alevyaka', kanat: 'alev', kol: 'kalin', bacak: 'kalin', desen: 'damar', sus: ['kivilcim'] }));
  // ---- 67: Lavren > Magmatoş > Volkanata
  L(67, o('#5a4038', '#a88a70', '#ff6a1a', { p: { ates: '#ff6a1a' }, g: ['genis', 9, 7], b: { birlesik: 1, r: 8, tepe: 'alev' }, y: { goz: 'parlak', agiz: 'gulum' }, bacakUz: .8, desen: 'damar', karin: false }),
    o('#4a3430', '#9a7a68', '#ff5a1a', { g: ['genis', 11, 10], b: { sekil: 'yassi', r: 7, kulak: 'boynuz' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', arka: 'diken', desen: 'damar', karin: false }),
    o('#3a2a28', '#8a6a58', '#ff4a1a', { g: ['kalkan', 14, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'uzunboynuz', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'genis' }, arka: 'alevyaka', kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'damar', karin: false, sus: ['tepe_alev'] }));
  // ---- 68: Kortay > Alazat > Ateşküheylan (ateş atı)
  L(68, o('#e88a3a', '#fff0d0', '#ff4a2a', { g: ['kure', 7, 7], b: { sekil: 'uzun', r: 7.5, kulak: 'sivri', tepe: 'alev' }, y: { goz: 'iri', burun: 'agizlik' }, boyun: .3, bacak: 'toynak', bacakUz: 3, kuyruk: 'alev' }),
    o('#d8502a', '#ffe0b0', '#ffd040', { g: ['damla', 8, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'sivri' }, y: { goz: 'badem', burun: 'agizlik' }, yele: 'alevyaka', bacak: 'toynak', bacakUz: 7, kuyruk: 'alev' }),
    o('#801a14', '#ffc870', '#ffe040', { g: ['kalkan', 10, 11], b: { sekil: 'uzun', r: 6.5, kulak: 'sivri', tepe: 'tekboynuz' }, y: { goz: 'keskin', burun: 'agizlik', alin: 'tas' }, yele: 'alevyaka', kanat: 'alev', bacak: 'toynak', bacakUz: 8, kuyruk: 'alev', desen: 'damar' }));
  // ---- 69: Kıvılkuş > Alevkuş > Kızılatmaca
  L(69, o('#ff8a3a', '#ffe8c0', '#ffd040', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'alev' }, y: { goz: 'iri', burun: 'gaga', gaga: .3 }, kanat: 'tuy', kanatBoy: .45, bacak: 'ince', bacakUz: 1.5 }),
    o('#e85a2a', '#ffd8a0', '#ffe040', { g: ['damla', 8, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'alev' }, y: { goz: 'badem', burun: 'gaga', gaga: .55 }, kanat: 'alev', bacak: 'ince', kuyruk: 'alev' }),
    o('#a82a1a', '#ffc870', '#ffe040', { p: { g: '#ffd040' }, g: ['kalkan', 11, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'alev', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .7 }, kanat: 'alev', kanatBoy: 1.5, arka: 'alevyaka', bacak: 'ince', pence: 1, kuyruk: 'alev' }));
  // ---- 70: Ahtapir > Mürekkepçi > Derinmürekkep
  L(70, o('#ff8a7a', '#fff0e8', '#5a3a8a', { g: ['ruh', 8, 7], b: { birlesik: 1, r: 8.5 }, y: { goz: 'iri', agiz: 'acik' }, kol: 'dokunac', ...U, karin: false }),
    o('#c84a6a', '#ffe0e8', '#3a2a5a', { g: ['ruh', 10, 9], b: { birlesik: 1, r: 9.5, kulak: 'kanatcik' }, y: { goz: 'badem', agiz: 'yok' }, kol: 'dokunac', kolUz: 1.3, ...U, desen: 'benek', karin: false }),
    o('#3a1a4a', '#c8a0d8', '#ff6a8a', { g: ['ruh', 12, 11], b: { birlesik: 1, r: 10.5, kulak: 'yuzgec', tepe: 'altin' }, y: { goz: 'keskin', agiz: 'yok', sayi: 3 }, kol: 'dokunac', kolUz: 1.6, kolKal: 1.3, ...U, desen: 'benek', karin: false, sus: ['damlalar'] }));
  // ---- 71: Kabukil > Yengeçer > Mercankıskaç
  L(71, o('#ff8a6a', '#ffe8d8', '#ffd040', { g: ['genis', 8.5, 6.5], b: { birlesik: 1, r: 8, kulak: 'anten' }, y: { goz: 'iri', agiz: 'gulum', gy: -.4 }, kol: 'kiskac', bacak: 'cok' }),
    o('#e85a3a', '#ffe0c8', '#ff3a3a', { g: ['genis', 10.5, 8], b: { birlesik: 1, r: 9, kulak: 'anten' }, y: { goz: 'badem', agiz: 'kiskac', gy: -.4 }, kol: 'kiskac', kolKal: 1.3, bacak: 'cok', desen: 'benek' }),
    o('#c82a4a', '#ffd0d8', '#ff8ab0', { g: ['kalkan', 12.5, 10], b: { birlesik: 1, r: 10, kulak: 'anten', tepe: 'kristal' }, y: { goz: 'keskin', agiz: 'kiskac', gy: -.45 }, kol: 'kiskac', kolKal: 1.7, bacak: 'cok', arka: 'kristal', desen: 'zirh' }));
  // ---- 72: Tosbağa > Kabuksırt > Adakabuk
  L(72, o('#6ab858', '#f0f8d0', '#a8784a', { g: ['genis', 8, 7], b: { sekil: 'yuvarlak', r: 7 }, y: { goz: 'iri', agiz: 'gulum' }, arka: 'kabuk', bacak: 'kalin', bacakUz: 1, boyun: .3 }),
    o('#4a8a48', '#e0f0b8', '#8a5a3a', { g: ['genis', 10, 9], b: { sekil: 'yuvarlak', r: 6.5 }, y: { goz: 'badem', agiz: 'ciddi' }, arka: 'kabuk', kol: 'kalin', bacak: 'kalin', desen: 'zirh', boyun: .4 }),
    o('#2a5a38', '#c8e0a0', '#5a4a3a', { g: ['genis', 13, 12], b: { sekil: 'koseli', r: 6.5, tepe: 'filiz' }, y: { goz: 'keskin', agiz: 'ciddi' }, arka: 'yaprakyaka', kol: 'kalin', bacak: 'kalin', desen: 'zirh', boyun: .4, sus: ['tepe_yaprak'] }));
  // ---- 73: Derinışık > Kandilbalık > Dipfeneri
  L(73, o('#3a4a7a', '#8a9ab8', '#ffe060', { g: ['damla', 8, 8], b: { birlesik: 1, r: 8, tepe: 'goz' }, y: { goz: 'iri', agiz: 'dis' }, ...U, kuyruk: 'balik' }),
    o('#2a3a6a', '#7a8ab0', '#fff080', { g: ['genis', 9.5, 8.5], b: { birlesik: 1, r: 9, kulak: 'yuzgec', tepe: 'alev' }, p: { ates: '#fff080' }, y: { goz: 'parlak', agiz: 'genis' }, ...U, kuyruk: 'balik', desen: 'yildiz' }),
    o('#141a38', '#3a4a6a', '#9affea', { p: { ates: '#9affea' }, g: ['genis', 12, 11], b: { birlesik: 1, r: 10, kulak: 'yuzgec', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'genis', sayi: 3 }, kanat: 'yelken', ...U, kuyruk: 'balik', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 74: Mercan > Mercanruh > Resifhan
  L(74, o('#ff7a8a', '#fff0f0', '#ffd040', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'kristal' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1 }),
    o('#ff5a7a', '#ffe0e8', '#ffd040', { g: ['ruh', 9, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'badem' }, kol: 'dokunac', ...U, arka: 'kristal', saydam: .85 }),
    o('#c83a5a', '#ffd0d8', '#5af0e0', { g: ['kalkan', 13, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'keskin', alin: 'tas' }, arka: 'kristal', kol: 'kalin', bacak: 'kalin', desen: 'damar', sus: ['damlalar'] }));
  // ---- 75: Tohum > Fidanbey > Çınarata
  L(75, o('#a8783a', '#e8d0a0', '#5ab84a', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'filiz' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, desen: 'halka', karin: false }),
    o('#7a5a2a', '#e0c8a0', '#5ab84a', { g: ['armut', 8.5, 10], b: { sekil: 'uzun', r: 6.5, kulak: 'yaprak', tepe: 'filiz' }, y: { goz: 'badem' }, kol: 'yaprak', bacak: 'kalin', arka: 'yaprakyaka' }),
    o('#5a3a1a', '#c8a878', '#3a8a3a', { p: { bitki: '#3a9a3a' }, g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6, kulak: 'geyik' }, y: { goz: 'keskin', agiz: 'ciddi' }, arka: 'yaprakyaka', kol: 'kalin', bacak: 'kalin', desen: 'damar', karin: false, sus: ['tepe_yaprak'] }));
  // ---- 76: Dikenli > Kaktüsar > Çölbekçisi
  L(76, o('#7ac85a', '#e8f8c8', '#ff6a8a', { g: ['damla', 7.5, 8.5], b: { birlesik: 1, r: 7.5, tepe: 'cicek' }, y: { goz: 'iri' }, bacakUz: 1, arka: 'diken', karin: false }),
    o('#5aa848', '#e0f0c0', '#ff6a8a', { g: ['kure', 8.5, 11], b: { birlesik: 1, r: 8, tepe: 'cicek' }, y: { goz: 'badem', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kisa', arka: 'diken', desen: 'serit', karin: false }),
    o('#3a7a3a', '#d0e8a0', '#ff5a8a', { g: ['kalkan', 12, 13], b: { sekil: 'koseli', r: 6.5, tepe: 'cicek', kulak: 'boynuz' }, y: { goz: 'keskin', agiz: 'ciddi' }, arka: 'diken', kol: 'kalin', bacak: 'kalin', desen: 'serit', karin: false, sus: ['damlalar'] }));
  // ---- 77: Kapan > Ağızçiçek > Yutançiçek
  L(77, o('#8ad860', '#f0ffd0', '#e83a5a', { g: ['armut', 7.5, 7.5], b: { birlesik: 1, r: 8, kulak: 'yaprak' }, y: { goz: 'iri', agiz: 'genis' }, bacakUz: 1 }),
    o('#5ab848', '#e8f8c0', '#e83a5a', { g: ['armut', 9, 10], b: { sekil: 'genis', r: 7.5, kulak: 'yaprak' }, y: { goz: 'badem', agiz: 'genis' }, kol: 'yaprak', bacak: 'kalin', arka: 'yaprakyaka' }),
    o('#2a7a3a', '#d8f0a0', '#c82a4a', { g: ['kalkan', 12, 12], b: { sekil: 'genis', r: 8.5, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'keskin', agiz: 'genis', sayi: 3 }, kol: 'dokunac', bacak: 'kalin', arka: 'yaprakyaka', desen: 'damar', sus: ['damlalar'] }));
  // ---- 78: Yosun > Yosunpati > Yosunalp
  L(78, o('#6a9a4a', '#c8e0a0', '#e8e070', { g: ['kure', 8.5, 7.5], b: { birlesik: 1, r: 8.5, kulak: 'yaprak' }, y: { goz: 'boncuk', agiz: 'gulum' }, bacakUz: .8, desen: 'benek', karin: false }),
    o('#4a7a3a', '#a8c880', '#c8d860', { g: ['genis', 10, 9.5], b: { sekil: 'genis', r: 7, kulak: 'yaprak' }, y: { goz: 'badem', burun: 'agizlik' }, kol: 'pence', bacak: 'kalin', desen: 'benek', arka: 'yaprakyaka' }),
    o('#2a4a2a', '#8aa860', '#e0e060', { g: ['kalkan', 13, 13], b: { sekil: 'genis', r: 7, kulak: 'yaprak', tepe: 'filiz' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', pence: 1, desen: 'benek', arka: 'yaprakyaka' }));
  // ---- 79: Uçurtma > Kâğıtkanat > Rüzgârgülü
  L(79, o('#ff5a5a', '#fff0e0', '#ffd040', { g: ['damla', 7, 8], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'iri' }, ...U, kuyruk: 'ince', desen: 'elmas' }),
    o('#e8d8b0', '#fff8e8', '#ff5a5a', { g: ['kum', 8, 9], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik' }, y: { goz: 'badem', burun: 'gaga', gaga: .4 }, kanat: 'yelken', ...U, kuyruk: 'ince', desen: 'rumi' }),
    o('#c8b8a0', '#f8f0e0', '#ff5a5a', { g: ['kalkan', 10, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'tepelik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .5 }, kanat: 'yelken', kanatBoy: 1.5, arka: 'isin', ...U, kuyruk: 'ince', desen: 'rumi', sus: ['kivilcim'] }));
  // ---- 80: Hindiba > Karahindiba > Tüyfırtına
  L(80, o('#f8f8ff', '#ffffff', '#ffe040', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'tuy' }, y: { goz: 'iri' }, ...U, arka: 'isin', karin: false }),
    o('#ffe060', '#ffffff', '#5ab84a', { g: ['kum', 7, 9], b: { sekil: 'yuvarlak', r: 7.5 }, y: { goz: 'badem' }, arka: 'yaprakyaka', kol: 'yaprak', ...U, karin: false }),
    o('#e8e8f8', '#ffffff', '#ffe040', { g: ['ruh', 11, 12], b: { sekil: 'yuvarlak', r: 8, kulak: 'kanatcik' }, y: { goz: 'keskin', agiz: 'acik' }, arka: 'isin', kanat: 'ruh', kol: 'ince', poz: 'acik', ...U, karin: false, sus: ['kivilcim', 'yorunge'] }));
  // ---- 81: Doğan > Kayadoğan > Gökdoğan
  L(81, o('#c89a6a', '#fff0d8', '#3a2a1a', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'tuy' }, y: { goz: 'keskin', burun: 'gaga', gaga: .4 }, kanat: 'tuy', kanatBoy: .5, bacak: 'ince', bacakUz: 1.5 }),
    o('#a8784a', '#f8e8d0', '#3a2a1a', { g: ['damla', 8.5, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik' }, y: { goz: 'keskin', burun: 'gaga', gaga: .6 }, kanat: 'tuy', kanatBoy: 1.1, bacak: 'ince', pence: 1, desen: 'benek' }),
    o('#6a4428', '#f0e0c8', '#ffd040', { p: { g: '#f0c040' }, g: ['kalkan', 11, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'keskin', burun: 'gaga', gaga: .7 }, kanat: 'tuy', kanatBoy: 1.7, bacak: 'ince', pence: 1, kuyruk: 'tuy', desen: 'benek', arka: 'isin' }));
  // ---- 82: Burgaç > Girdap > Girdaphan
  L(82, o('#9ae0f0', '#ffffff', '#5ab0f0', { g: ['ruh', 7.5, 8], b: { birlesik: 1, r: 7.5 }, y: { goz: 'iri', agiz: 'acik' }, ...U, desen: 'halka', karin: false }),
    o('#5ab0e0', '#e8f8ff', '#ffffff', { g: ['ruh', 9, 11], b: { sekil: 'uzun', r: 7, kulak: 'kanatcik' }, y: { goz: 'keskin', agiz: 'genis' }, kol: 'ince', poz: 'acik', ...U, arka: 'su', desen: 'halka', karin: false }),
    o('#2a6aa8', '#c8f0ff', '#ffffff', { g: ['ruh', 12, 13], b: { sekil: 'uzun', r: 7.5, kulak: 'kanatcik', tepe: 'hale' }, y: { goz: 'parlak', agiz: 'genis' }, arka: 'su', kanat: 'ruh', kol: 'pence', poz: 'acik', ...U, desen: 'halka', karin: false, sus: ['yorunge', 'kivilcim'] }));
  // ---- 83: Kumsolucan > Çölsolucan > Kumejderi
  L(83, o('#e8c890', '#fff4d8', '#a8783a', { g: ['yilan', 5.5, 3.5], b: { sekil: 'yuvarlak', r: 7 }, y: { goz: 'boncuk', agiz: 'genis' }, desen: 'halka' }),
    o('#c8a060', '#f8e8c0', '#8a5a2a', { g: ['yilan', 7, 4.5], b: { sekil: 'yassi', r: 6.5, kulak: 'boynuz' }, y: { goz: 'badem', agiz: 'genis', sayi: 4 }, desen: 'halka' }),
    o('#a8783a', '#f0d8a0', '#ff8a3a', { g: ['yilan', 9, 6], b: { sekil: 'ejder', r: 7.5, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis' }, arka: 'diken', desen: 'halka' }));
  // ---- 84: Balbal > Taştotem > Totemata
  L(84, o('#a8885a', '#e0d0b0', '#d84a3a', { g: ['kure', 7, 8], b: { birlesik: 1, r: 7.5 }, y: { goz: 'boncuk', agiz: 'ciddi' }, bacakUz: 1, desen: 'serit', karin: false }),
    o('#8a6a48', '#d8c8a8', '#3a8ad8', { g: ['kare', 8, 11], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik' }, y: { goz: 'keskin', agiz: 'genis' }, kol: 'kalin', bacak: 'kalin', desen: 'goz', karin: false }),
    o('#6a5038', '#c8b090', '#ffd040', { g: ['kare', 10, 13], b: { sekil: 'koseli', r: 7, kulak: 'kanatcik', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'genis', alin: 'goz' }, kanat: 'tuy', kol: 'kalin', bacak: 'kalin', desen: 'goz', karin: false, sus: ['aura'] }));
  // ---- 85: Fosil > Fosilkemik > Fosilejder
  L(85, o('#d8ccb0', '#f8f0e0', '#8a7a68', { g: ['kure', 7.5, 7.5], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'boynuz' }, y: { goz: 'boncuk', agiz: 'dis' }, yumurtaKabuk: 1, boyun: .3, bacakUz: 1 }),
    o('#c0b49a', '#f0e8d8', '#7a6a58', { g: ['kum', 8, 10], b: { sekil: 'ejder', r: 6.5, kulak: 'boynuz' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'ince', bacak: 'ince', kuyruk: 'surungen', desen: 'halka', karin: false }),
    o('#8a7e68', '#e8dcc8', '#ffb040', { g: ['kalkan', 12, 13], b: { sekil: 'ejder', r: 7, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'dis' }, kanat: 'zar', kol: 'pence', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'halka', karin: false, arka: 'diken' }));
  // ---- 86: Kuvars > Ametist > Elmasalp
  L(86, o('#e8e0ff', '#ffffff', '#c8a8ff', { g: ['kure', 7, 7.5], b: { birlesik: 1, r: 7, tepe: 'kristal', kulak: 'kristal' }, y: { goz: 'iri' }, bacakUz: 1, desen: 'elmas', karin: false }),
    o('#9a5ad8', '#f0e0ff', '#e8c8ff', { g: ['kum', 8.5, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'kristal' }, y: { goz: 'badem' }, kol: 'pence', bacak: 'kisa', arka: 'kristal', desen: 'elmas', karin: false }),
    o('#c8e8ff', '#ffffff', '#ff8af0', { g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'tas' }, arka: 'kristal', kanat: 'kristal', kol: 'kalin', bacak: 'kalin', desen: 'elmas', karin: false, sus: ['aura'] }));
  // ---- 87: Tosun > Boynuztoş > Kayagergedan
  L(87, o('#a8988a', '#e0d8c8', '#6a5a4a', { g: ['genis', 8.5, 7.5], b: { birlesik: 1, r: 8, kulak: 'koc' }, y: { goz: 'badem', burun: 'agizlik' }, bacakUz: 1.5 }),
    o('#8a7a6a', '#d0c4b0', '#5a4a3a', { g: ['genis', 10.5, 10], b: { sekil: 'genis', r: 6.5, kulak: 'boynuz', tepe: 'tekboynuz' }, y: { goz: 'keskin', burun: 'agizlik' }, kol: 'kalin', bacak: 'toynak', desen: 'zirh' }),
    o('#5a4a40', '#b8a890', '#ff8a3a', { g: ['kalkan', 13.5, 13], b: { sekil: 'genis', r: 7, kulak: 'koc', tepe: 'tekboynuz' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'ciddi' }, arka: 'kabuk', kol: 'kalin', bacak: 'toynak', desen: 'zirh' }));
  // ---- 88: Telin > Kablosar > Gerilimhan (tel-yılan)
  L(88, o('#4a4a5a', '#8a8a9a', '#ffe040', { g: ['yilan', 5, 3.2], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'anten' }, y: { goz: 'iri' }, desen: 'halka' }),
    o('#2a4a8a', '#a8c0e0', '#ffe040', { g: ['yilan', 6.5, 4.2], b: { sekil: 'koseli', r: 6.5, kulak: 'simsek' }, y: { goz: 'badem', agiz: 'dis' }, desen: 'halka', sus: ['kivilcim'] }),
    o('#1a1a3a', '#5a6a9a', '#ffe040', { g: ['yilan', 8.5, 5.5], b: { sekil: 'koseli', r: 7.5, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'dis' }, arka: 'isin', desen: 'halka', basSayi: 3, sus: ['kivilcim'] }));
  // ---- 89: Ampul > Işıldak > Kandilvolt
  L(89, o('#fff080', '#fffbe0', '#ffd040', { g: ['damla', 7, 8], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'iri' }, ...U, arka: 'isin', karin: false }),
    o('#f8d040', '#fff8d0', '#5a6aff', { g: ['kum', 7.5, 9], b: { sekil: 'yuvarlak', r: 7, kulak: 'simsek' }, y: { goz: 'parlak' }, kol: 'ince', poz: 'acik', ...U, arka: 'isin', desen: 'simsek' }),
    o('#e8c020', '#ffffff', '#5a6aff', { g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 7.5, kulak: 'simsek', tepe: 'hale' }, y: { goz: 'parlak', alin: 'yildiz' }, arka: 'isin', kanat: 'kristal', kol: 'pence', poz: 'acik', ...U, desen: 'simsek', sus: ['kivilcim', 'yorunge'] }));
  // ---- 90: Çakmak > Çakmakpati > Yıldırımpars
  L(90, o('#c8c8d8', '#f0f0f8', '#ffe040', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 8, kulak: 'kedi' }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi' }, bacakUz: 1.5, kuyruk: 'simsek' }),
    o('#9aa0b8', '#e8ecf4', '#ffe040', { g: ['damla', 8, 9.5], b: { sekil: 'genis', r: 7, kulak: 'kedi' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi' }, kol: 'pence', bacak: 'pence', kuyruk: 'simsek', desen: 'serit' }),
    o('#2a3048', '#8a90a8', '#ffe040', { p: { d: '#ffe040' }, g: ['kalkan', 11, 12], b: { sekil: 'genis', r: 7, kulak: 'simsek' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, yele: 'isin', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'simsek', desen: 'serit', sus: ['kivilcim'] }));
  // ---- 91: Gürlek > Gürkuş > Gökgürler
  L(91, o('#7a8ab8', '#d8e0f8', '#ffe040', { g: ['kure', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'kanatcik' }, y: { goz: 'iri', burun: 'gaga', gaga: .3 }, kanat: 'tuy', kanatBoy: .5, bacak: 'ince', bacakUz: 1.5 }),
    o('#5a6aa0', '#d0d8f0', '#ffe040', { g: ['damla', 8.5, 10], b: { sekil: 'uzun', r: 6.5, kulak: 'simsek' }, y: { goz: 'keskin', burun: 'gaga', gaga: .55 }, kanat: 'tuy', kanatBoy: 1.1, bacak: 'ince', kuyruk: 'simsek' }),
    o('#2a3a7a', '#c0c8f0', '#ffe040', { g: ['kalkan', 11, 12], b: { sekil: 'koseli', r: 6.5, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'parlak', burun: 'gaga', gaga: .7 }, kanat: 'tuy', kanatBoy: 1.7, arka: 'bulut', bacak: 'ince', pence: 1, kuyruk: 'simsek', desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 92: Kartanesi > Kırağı > Ayazkristal
  L(92, o('#c8f0ff', '#ffffff', '#5ab8f0', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'buz' }, y: { goz: 'iri', yanak: 1 }, ...U, arka: 'kristal', karin: false }),
    o('#a8d8f8', '#ffffff', '#5ab8f0', { g: ['ruh', 9, 10], b: { sekil: 'uzun', r: 7, kulak: 'buz' }, y: { goz: 'badem' }, kol: 'ince', poz: 'acik', ...U, arka: 'kristal', saydam: .85, desen: 'yildiz' }),
    o('#5a9ae0', '#e8f8ff', '#ffffff', { g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 7, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'keskin', alin: 'tas' }, arka: 'kristal', kanat: 'kristal', kanatBoy: 1.4, kol: 'ince', poz: 'acik', ...U, desen: 'elmas', sus: ['buz_omuz', 'yildizlar'] }));
  // ---- 93: Akça > Kartilki > Ayaztilki
  L(93, o('#f8f8ff', '#ffffff', '#8ad0ff', { g: ['kure', 7.5, 7.5], b: { sekil: 'sivri', r: 8, kulak: 'sivri' }, y: { goz: 'kapali', burun: 'nokta', agiz: 'kedi' }, boyun: .2, bacakUz: 1.5, kuyruk: 'kabarik' }),
    o('#e8f0f8', '#ffffff', '#5ab0f0', { g: ['damla', 8, 9.5], b: { sekil: 'sivri', r: 7, kulak: 'sivri' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'kedi' }, kol: 'kisa', bacak: 'ince', kuyruk: 'tilki', desen: 'yildiz' }),
    o('#b8d0f0', '#ffffff', '#3a7ad8', { g: ['damla', 9, 11], b: { sekil: 'sivri', r: 7.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'kedi', alin: 'tas' }, arka: 'kristal', kol: 'ince', bacak: 'ince', bacakUz: 7, kuyruk: 'dokuz', ciftKuyruk: 1, sus: ['buz_omuz'] }));
  // ---- 94: Kardan > Kardanbey > Ayazalp
  L(94, o('#f0f8ff', '#ffffff', '#5ab0f0', { g: ['kure', 7.5, 7.5], b: { sekil: 'genis', r: 7.5, kulak: 'kedi' }, y: { goz: 'iri', burun: 'nokta', yanak: 1 }, boyun: .2, bacakUz: 1.5, kol: 'kisa', desen: 'yildiz' }),
    o('#d8ecff', '#ffffff', '#3a6ad8', { g: ['genis', 10, 10.5], b: { sekil: 'genis', r: 6.5, kulak: 'buz' }, y: { goz: 'keskin', burun: 'nokta', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', pence: 1, yele: 'yaka', desen: 'yildiz' }),
    o('#a8c8f0', '#ffffff', '#3a8ad8', { g: ['kalkan', 13, 13], b: { sekil: 'genis', r: 6.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'parlak', agiz: 'dis' }, arka: 'kristal', kol: 'kalin', yumruk: 1, bacak: 'kalin', pence: 1, yele: 'kristal', desen: 'zirh', sus: ['buz_omuz'] }));
  // ---- 95: Mamut > Buzmamut > Kutupmamut
  L(95, o('#a8785a', '#d8b898', '#f8f0e0', { g: ['genis', 8.5, 7.5], b: { birlesik: 1, r: 8.5, kulak: 'sarkik' }, y: { goz: 'iri', burun: 'hortum' }, bacakUz: 1.5 }),
    o('#8a5a40', '#c8a080', '#f8f4e8', { g: ['genis', 10.5, 10], b: { sekil: 'genis', r: 7.5, kulak: 'sarkik', tepe: 'tepelik' }, y: { goz: 'badem', burun: 'hortum' }, bacak: 'kalin', kol: 'yok', arka: 'kristal', sus: ['buz_omuz'] }),
    o('#5a3a2a', '#a88060', '#e8f8ff', { g: ['genis', 13.5, 13], b: { sekil: 'genis', r: 8, kulak: 'sarkik', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'hortum' }, bacak: 'kalin', bacakUz: 6, arka: 'kristal', desen: 'zirh', sus: ['buz_omuz'] }));
  // ---- 96: Kırç > Kırağıruh > Ayazkraliçe
  L(96, o('#e0f4ff', '#ffffff', '#8ad8ff', { g: ['ruh', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'buz' }, y: { goz: 'iri', agiz: 'kedi' }, ...U, saydam: .7, karin: false }),
    o('#a8d8f8', '#ffffff', '#5ab0f0', { g: ['ruh', 9, 10], b: { sekil: 'uzun', r: 7, kulak: 'buz' }, y: { goz: 'badem' }, kol: 'ince', poz: 'acik', ...U, saydam: .75, karin: false, sus: ['buz_omuz', 'kivilcim'] }),
    o('#6aa0e0', '#f0f8ff', '#e8f8ff', { g: ['kum', 9, 13], b: { sekil: 'uzun', r: 7, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'badem', alin: 'tas' }, arka: 'kristal', kanat: 'kristal', kol: 'ince', poz: 'acik', ...U, arka2: 0, desen: 'rumi', sus: ['buz_omuz', 'aura'] }));
  // ---- 97: Evrek > Evrenyılan > Evrenhan
  L(97, o('#4a3a8a', '#c8b8ff', '#ffd040', { g: ['yilan', 5.5, 3.5], b: { sekil: 'yuvarlak', r: 7 }, y: { goz: 'iri' }, desen: 'yildiz' }),
    o('#2a1e6a', '#a898f0', '#ffe060', { g: ['yilan', 7, 4.5], b: { sekil: 'ejder', r: 6.5, kulak: 'boynuz' }, y: { goz: 'badem' }, desen: 'yildiz', sus: ['yildizlar'] }),
    o('#1a1240', '#7a6ad8', '#ffe060', { g: ['yilan', 9, 6], b: { sekil: 'ejder', r: 7.5, kulak: 'boynuz', tepe: 'hale' }, y: { goz: 'parlak', alin: 'yildiz' }, arka: 'yildiz', desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  // ---- 98: Pençe > Kayaejderi > Dağejderi
  L(98, o('#c88a4a', '#f0d8b0', '#ffd040', { g: ['armut', 8, 7.5], b: { birlesik: 1, r: 8, kulak: 'boynuz' }, y: { goz: 'iri', agiz: 'dis' }, kol: 'pence', bacakUz: 1.5, kuyruk: 'surungen' }),
    o('#a8683a', '#e8c890', '#e8c040', { g: ['genis', 10, 10], b: { sekil: 'ejder', r: 6.5, kulak: 'koc' }, y: { goz: 'keskin', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'zirh' }),
    o('#6a4028', '#d8b080', '#ffd040', { g: ['kalkan', 13, 13], b: { sekil: 'ejder', r: 7, kulak: 'koc', tepe: 'tekboynuz' }, y: { goz: 'keskin', agiz: 'dis' }, kanat: 'zar', kanatBoy: 1.2, arka: 'diken', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'zirh' }));
  // ---- 99: Tekbaş > İkibaş > Beşbaş
  L(99, o('#8a5ad8', '#e8d8ff', '#ff5a8a', { g: ['armut', 7.5, 7.5], b: { sekil: 'ejder', r: 7.5, kulak: 'boynuz' }, y: { goz: 'iri', agiz: 'dis' }, boyun: .4, bacakUz: 1.5, kuyruk: 'surungen' }),
    o('#6a3ab8', '#d8c8ff', '#ff4a7a', { g: ['armut', 10, 10], b: { sekil: 'ejder', r: 6.5, kulak: 'boynuz' }, y: { goz: 'keskin', agiz: 'dis' }, basSayi: 3, boyun: .9, kol: 'pence', bacak: 'kalin', kuyruk: 'surungen', desen: 'pul' }),
    o('#3a1a7a', '#b8a0f0', '#ff3a6a', { g: ['kalkan', 13, 12], b: { sekil: 'ejder', r: 6.5, kulak: 'uzunboynuz', tepe: 'altin' }, y: { goz: 'keskin', agiz: 'dis' }, basSayi: 5, boyun: 1.0, kanat: 'zar', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'pul' }));
  // ---- 100: Şişbalık > Dikenbalon > Kirpireis
  L(100, o('#f0d060', '#fff8d8', '#5a9ad8', { g: ['kure', 8.5, 8.5], b: { birlesik: 1, r: 8.5, kulak: 'yuzgec' }, y: { goz: 'iri', agiz: 'acik' }, ...U, kuyruk: 'balik', arka: 'diken', karin: false }),
    o('#d8a840', '#fff0c8', '#3a7ab8', { g: ['kure', 11, 11], b: { birlesik: 1, r: 11, kulak: 'yuzgec' }, y: { goz: 'keskin', agiz: 'dis' }, ...U, kol: 'kanat', kuyruk: 'balik', arka: 'diken', desen: 'benek', karin: false }),
    o('#8a6a2a', '#f0d898', '#3a6aa8', { g: ['genis', 12, 12], b: { sekil: 'genis', r: 6.5, kulak: 'yuzgec', tepe: 'kavuk' }, y: { goz: 'keskin', agiz: 'dis' }, ...U, kol: 'kalin', yumruk: 1, kuyruk: 'balik', arka: 'diken', desen: 'benek' }));
  // ---- 101: Sutay > Denizatı > Deryaatı
  L(101, o('#ff9a6a', '#fff0d8', '#5ab0e0', { g: ['damla', 6.5, 8], b: { sekil: 'uzun', r: 7, kulak: 'yuzgec' }, y: { goz: 'iri', burun: 'agizlik' }, ...U, kuyruk: 'surungen', desen: 'halka', karin: false }),
    o('#e86a4a', '#ffe8c8', '#3a9ad8', { g: ['kum', 8, 11], b: { sekil: 'uzun', r: 6.5, kulak: 'yuzgec', tepe: 'tepelik' }, y: { goz: 'badem', burun: 'agizlik' }, ...U, kol: 'ince', kanat: 'yelken', kanatBoy: .7, kuyruk: 'surungen', desen: 'halka' }),
    o('#a83a3a', '#ffd8b0', '#ffd040', { g: ['kalkan', 10, 13], b: { sekil: 'uzun', r: 7, kulak: 'yuzgec', tepe: 'altin' }, y: { goz: 'keskin', burun: 'agizlik' }, ...U, yele: 'su', kol: 'pence', kanat: 'yelken', kanatBoy: 1.1, kuyruk: 'surungen', desen: 'rumi' }));
  // ---- 102: Vatoz > Pelerinvatoz > Gecemanta
  L(102, o('#5a8ab8', '#e0f0ff', '#ffffff', { g: ['yassi', 10, 6], b: { birlesik: 1, r: 7 }, y: { goz: 'iri', agiz: 'kedi' }, ...U, kanat: 'yelken', kanatBoy: .6, kuyruk: 'ince', karin: false, g2: 0 }),
    o('#3a5a8a', '#d0e0f8', '#5ae0ff', { g: ['ruh', 10, 9], b: { sekil: 'genis', r: 7, kulak: 'yuzgec' }, y: { goz: 'badem' }, ...U, arka: 'pelerin', kanat: 'yelken', kanatBoy: 1, kuyruk: 'ince', desen: 'benek' }),
    o('#1a1e3a', '#5a6aa8', '#5ae0ff', { g: ['ruh', 12, 11], b: { sekil: 'genis', r: 7, kulak: 'yarasa', tepe: 'hilal' }, y: { goz: 'parlak' }, ...U, arka: 'pelerin', kanat: 'yelken', kanatBoy: 1.6, kuyruk: 'ince', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 103: İnci > İstiridyan > İncihatun
  L(103, o('#f8f0f8', '#ffffff', '#ff9ad0', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'yuvarlak' }, y: { goz: 'iri', yanak: 1 }, ...U, arka: 'kabuk', karin: false }),
    o('#e8b8d8', '#fff0f8', '#5ac8e0', { g: ['armut', 8.5, 9.5], b: { sekil: 'yuvarlak', r: 7, kulak: 'yuzgec', tepe: 'damla' }, y: { goz: 'badem' }, ...U, kol: 'ince', arka: 'kabuk', desen: 'kalp' }),
    o('#c878b8', '#fff0f8', '#ffffff', { g: ['kum', 9, 13], b: { sekil: 'uzun', r: 7, kulak: 'yuzgec', tepe: 'hale' }, y: { goz: 'badem', alin: 'damla' }, ...U, kol: 'ince', poz: 'acik', arka: 'kabuk', kanat: 'kelebek', kanatBoy: .8, desen: 'rumi', sus: ['yorunge'] }));
  // ---- 104: Yunus > Yunusbey > Dalgaşah
  L(104, o('#6ab0e8', '#e8f8ff', '#ffffff', { g: ['damla', 7.5, 8], b: { birlesik: 1, r: 8, kulak: 'yuzgec' }, y: { goz: 'iri', burun: 'gaga', gaga: .35 }, ...U, kuyruk: 'yuzgec' }),
    o('#3a8ad8', '#e0f4ff', '#ffd040', { g: ['damla', 9, 10.5], b: { sekil: 'yuvarlak', r: 7, kulak: 'yuzgec', tepe: 'kavuk' }, y: { goz: 'badem', burun: 'gaga', gaga: .5 }, ...U, kol: 'kanat', kuyruk: 'yuzgec', desen: 'serit' }),
    o('#1a5aa8', '#d8f0ff', '#ffd040', { g: ['kalkan', 11.5, 12], b: { sekil: 'yuvarlak', r: 7, kulak: 'yuzgec', tepe: 'altin' }, y: { goz: 'keskin', burun: 'gaga', gaga: .6 }, ...U, arka: 'su', kol: 'kanat', kuyruk: 'yuzgec', desen: 'serit', sus: ['damlalar'] }));
  // ---- 105: Fıskiye > Balina > Ummanata
  L(105, o('#7aa8d8', '#e8f4ff', '#ffffff', { g: ['genis', 9, 7.5], b: { birlesik: 1, r: 8.5, tepe: 'buhar' }, y: { goz: 'boncuk', agiz: 'genis' }, ...U, kuyruk: 'yuzgec', karin: true }),
    o('#4a7ab0', '#e0f0ff', '#ffffff', { g: ['genis', 12, 10], b: { birlesik: 1, r: 11, tepe: 'buhar' }, y: { goz: 'badem', agiz: 'genis' }, ...U, kol: 'kanat', kuyruk: 'yuzgec', desen: 'serit' }),
    o('#2a4a7a', '#d0e4f8', '#ffd040', { g: ['genis', 14, 12.5], b: { birlesik: 1, r: 13, tepe: 'altin' }, y: { goz: 'keskin', agiz: 'genis', alin: 'damla' }, ...U, arka: 'su', kol: 'kanat', kuyruk: 'yuzgec', desen: 'serit', sus: ['damlalar', 'aura'] }));
  // ---- 106: Rakun > Maskeli > Gecehırsızı
  L(106, o('#9a9aa8', '#e0e0e8', '#3a3a48', { g: ['kure', 7.5, 7.5], b: { sekil: 'genis', r: 8, kulak: 'yuvarlak' }, y: { goz: 'iri', burun: 'nokta', desen: 'maske' }, boyun: .2, bacakUz: 1.5, kuyruk: 'kabarik', desen: 'halka' }),
    o('#6a6a80', '#d0d0e0', '#2a2a3a', { g: ['damla', 8.5, 9.5], b: { sekil: 'genis', r: 7, kulak: 'kedi' }, y: { goz: 'keskin', burun: 'nokta', desen: 'maske', agiz: 'kedi' }, kol: 'pence', bacak: 'kisa', kuyruk: 'kabarik', sus: ['boyun_atki'] }),
    o('#3a3a58', '#a0a0c0', '#ffd040', { g: ['kum', 9.5, 12], b: { sekil: 'sivri', r: 7, kulak: 'kedi', tepe: 'hilal' }, y: { goz: 'parlak', burun: 'nokta', desen: 'maske', agiz: 'kedi' }, arka: 'pelerin', kol: 'ince', bacak: 'ince', kuyruk: 'kabarik', desen: 'yildiz' }));
  // ---- 107: Oğlak > Dağkeçisi > Sarpboynuz
  L(107, o('#e8dcc0', '#fff8e8', '#8a6a48', { g: ['kure', 7, 7.5], b: { sekil: 'uzun', r: 7.5, kulak: 'sarkik' }, y: { goz: 'iri', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 2.5 }),
    o('#c8a880', '#f8ecd8', '#6a4a30', { g: ['damla', 8.5, 9.5], b: { sekil: 'uzun', r: 6.5, kulak: 'koc' }, y: { goz: 'badem', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 5, kol: 'yok', yele: 1 }),
    o('#8a6a4a', '#e8d8b8', '#e8e0d0', { g: ['kalkan', 11, 12], b: { sekil: 'uzun', r: 6.5, kulak: 'uzunboynuz', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 6, kol: 'yok', yele: 1, arka: 'diken', desen: 'zirh' }));
  // ---- 108: Enik > Çobanit > Kangalbey
  L(108, o('#e8c898', '#fff4e0', '#3a2a1a', { g: ['kure', 7.5, 7.5], b: { sekil: 'genis', r: 8, kulak: 'sarkik' }, y: { goz: 'iri', burun: 'agizlik', yanak: 1 }, boyun: .2, bacakUz: 1.5, kuyruk: 'kedi' }),
    o('#d8b078', '#fff0d8', '#3a2a1a', { g: ['damla', 9, 10], b: { sekil: 'genis', r: 7, kulak: 'sarkik' }, y: { goz: 'badem', burun: 'agizlik', desen: 'maske' }, kol: 'pence', bacak: 'pence', kuyruk: 'kabarik', sus: ['zincir'] }),
    o('#b88a50', '#f8e8c8', '#ffd040', { g: ['kalkan', 12, 12.5], b: { sekil: 'genis', r: 7.5, kulak: 'sarkik', tepe: 'sorguc' }, y: { goz: 'keskin', burun: 'agizlik', desen: 'maske', agiz: 'dis' }, yele: 'yaka', kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'kabarik', sus: ['kalkan_gogus'] }));
  // ---- 109: Tilki > Kurnaz > Dokuzkuyruk
  L(109, o('#f08a3a', '#fff0d8', '#ffffff', { g: ['kure', 7, 7.5], b: { sekil: 'sivri', r: 8, kulak: 'sivri' }, y: { goz: 'iri', burun: 'nokta', agiz: 'kedi' }, boyun: .2, bacakUz: 1.5, kuyruk: 'tilki' }),
    o('#e86a2a', '#ffe8d0', '#ffffff', { g: ['damla', 8, 9.5], b: { sekil: 'sivri', r: 7, kulak: 'sivri' }, y: { goz: 'badem', burun: 'nokta', agiz: 'kedi' }, kol: 'ince', bacak: 'ince', kuyruk: 'tilki', ciftKuyruk: 1, desen: 'gozalti' }),
    o('#c83a2a', '#ffe0c8', '#ffd040', { g: ['damla', 9, 11], b: { sekil: 'sivri', r: 7.5, kulak: 'alev', tepe: 'alev' }, y: { goz: 'keskin', burun: 'nokta', agiz: 'kedi', alin: 'hilal' }, arka: 'alevyaka', kol: 'ince', bacak: 'ince', bacakUz: 6, kuyruk: 'dokuz', ciftKuyruk: 1, sus: ['kivilcim'] }));
  // ---- 110: Ayıcan > Bozayı > Dağayısı
  L(110, o('#a8784a', '#e8c8a0', '#4a3020', { g: ['kure', 8.5, 8.5], b: { sekil: 'genis', r: 8.5, kulak: 'yuvarlak' }, y: { goz: 'boncuk', burun: 'agizlik' }, boyun: .2, bacakUz: 1.5 }),
    o('#8a5a38', '#d8b088', '#3a2418', { g: ['genis', 11, 11], b: { sekil: 'genis', r: 7, kulak: 'yuvarlak' }, y: { goz: 'badem', burun: 'agizlik', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', pence: 1, desen: 'yildiz' }),
    o('#5a3a28', '#c89a70', '#a8c8e0', { g: ['genis', 14, 13.5], b: { sekil: 'genis', r: 7.5, kulak: 'yuvarlak', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik', agiz: 'dis' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', pence: 1, arka: 'kristal', desen: 'zirh' }));
  // ---- 111: Bobin > Teslacan > Teslahan
  L(111, o('#c87a3a', '#f8e0c0', '#5ae0ff', { g: ['kum', 6.5, 8], b: { birlesik: 1, r: 7, kulak: 'anten' }, y: { goz: 'iri' }, ...U, desen: 'halka', karin: false }),
    o('#a85a28', '#f0d0a8', '#5ae0ff', { g: ['kum', 8, 11], b: { sekil: 'yuvarlak', r: 7, kulak: 'simsek', tepe: 'kristal' }, y: { goz: 'parlak' }, kol: 'ince', poz: 'acik', ...U, desen: 'halka', sus: ['kivilcim'] }),
    o('#6a3a1a', '#e0b888', '#5ae0ff', { g: ['kum', 10, 13], b: { sekil: 'koseli', r: 7, kulak: 'simsek', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'goz' }, arka: 'disli', kol: 'kalin', poz: 'acik', ...U, desen: 'halka', sus: ['kivilcim', 'yorunge'] }));
  // ---- 112: Mıkna > Manyetis > Manyetar
  L(112, o('#d84a4a', '#f8d8d8', '#5a8ad8', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7, kulak: 'boynuz' }, y: { goz: 'tek', boy: 1.2 }, ...U, karin: false, desen: 'serit' }),
    o('#b83a5a', '#f0d0e0', '#5a8ad8', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8, kulak: 'uzunboynuz' }, y: { goz: 'tek', boy: 1.4 }, basSayi: 3, ...U, karin: false, desen: 'halka', sus: ['yorunge'] }),
    o('#7a2a5a', '#e0b8d8', '#5ab0ff', { g: ['kalkan', 11, 11], b: { sekil: 'koseli', r: 7, kulak: 'uzunboynuz', tepe: 'goz' }, y: { goz: 'tek', boy: 1.5 }, basSayi: 3, arka: 'disli', kol: 'kalin', poz: 'acik', ...U, desen: 'zirh', sus: ['yorunge', 'kivilcim'] }));
  // ---- 113: Çakım > Şimşekruh > Gökçakan
  L(113, o('#fff060', '#ffffff', '#5a8aff', { g: ['ruh', 7, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'simsek' }, y: { goz: 'iri', agiz: 'acik' }, ...U, karin: false, saydam: .85 }),
    o('#f8d020', '#fff8c0', '#5a6aff', { g: ['ruh', 9, 10], b: { sekil: 'sivri', r: 7, kulak: 'simsek' }, y: { goz: 'keskin', agiz: 'genis' }, kol: 'alev', poz: 'acik', ...U, karin: false, sus: ['kivilcim'] }),
    o('#e8a810', '#ffffff', '#4a5aff', { g: ['ruh', 12, 12], b: { sekil: 'sivri', r: 7.5, kulak: 'simsek', tepe: 'yildiz' }, y: { goz: 'parlak', agiz: 'genis' }, arka: 'isin', kanat: 'alev', kol: 'alev', poz: 'acik', ...U, karin: false, desen: 'simsek', sus: ['kivilcim', 'aura'] }));
  // ---- 114: Voltayak > Kırkvolt > Binayak
  L(114, o('#3a6ad8', '#d0e0ff', '#ffe040', { g: ['yilan', 5, 3.2], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'anten' }, y: { goz: 'iri' }, desen: 'halka' }),
    o('#2a4ab8', '#c0d0f8', '#ffe040', { g: ['kum', 8, 11], b: { sekil: 'yassi', r: 6.5, kulak: 'anten' }, y: { goz: 'badem', agiz: 'kiskac' }, bacak: 'cok', kol: 'ince', desen: 'halka' }),
    o('#1a2a78', '#a8b8f0', '#ffe040', { g: ['kalkan', 11.5, 13], b: { sekil: 'yassi', r: 7, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'kiskac' }, bacak: 'cok', kol: 'kiskac', arka: 'diken', desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 115: Dikenvolt > Çakırkirpi > Fırtınakirpi
  L(115, o('#d8b048', '#fff0c8', '#4a3a28', { g: ['kure', 8, 7], b: { birlesik: 1, r: 8, kulak: 'yuvarlak' }, y: { goz: 'boncuk', burun: 'nokta' }, bacakUz: 1, arka: 'diken' }),
    o('#b88a2a', '#f8e0a8', '#ffe040', { g: ['genis', 9.5, 9], b: { sekil: 'sivri', r: 7, kulak: 'simsek' }, y: { goz: 'keskin', burun: 'nokta' }, kol: 'pence', bacak: 'kisa', arka: 'diken', sus: ['kivilcim'] }),
    o('#3a3a5a', '#b8b8d0', '#ffe040', { g: ['kalkan', 11.5, 12], b: { sekil: 'sivri', r: 7, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'parlak', burun: 'nokta', agiz: 'dis' }, kol: 'pence', bacak: 'kalin', arka: 'diken', yele: 'isin', desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 116: Kıvılkarınca > Voltkarınca > Akımkraliçe
  L(116, o('#d84a2a', '#f8c8b0', '#ffe040', { g: ['kum', 6, 7.5], b: { sekil: 'yuvarlak', r: 7, kulak: 'anten' }, y: { goz: 'iri', agiz: 'kiskac' }, bacak: 'cok', bacakUz: 2, kol: 'ince' }),
    o('#a82a2a', '#f0b8a8', '#ffe040', { g: ['kum', 7.5, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'anten' }, y: { goz: 'keskin', agiz: 'kiskac' }, kanat: 'bocek', kanatBoy: .7, bacak: 'cok', kol: 'kiskac', desen: 'serit' }),
    o('#6a1a3a', '#e0a8c0', '#ffe040', { g: ['kum', 9.5, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'anten', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'kiskac' }, kanat: 'bocek', kanatBoy: 1.2, bacak: 'cok', kol: 'ince', poz: 'acik', arka: 'yaka', desen: 'elmas', sus: ['kivilcim'] }));
  // ---- 117: Direk > Paratoner > Şimşekboyun (zürafa motifi)
  L(117, o('#e8c860', '#fff4d0', '#8a6a3a', { g: ['kure', 7, 7], b: { sekil: 'uzun', r: 7, kulak: 'anten' }, y: { goz: 'iri', burun: 'agizlik' }, boyun: 1.1, bacakUz: 3, desen: 'benek', bacak: 'toynak' }),
    o('#d8a840', '#fff0c0', '#6a4a28', { g: ['damla', 8, 9], b: { sekil: 'uzun', r: 6.5, kulak: 'simsek' }, y: { goz: 'badem', burun: 'agizlik' }, boyun: 1.6, bacakUz: 5, bacak: 'toynak', kol: 'yok', desen: 'benek' }),
    o('#a87a28', '#f8e0a0', '#5a8aff', { g: ['kalkan', 9.5, 10], b: { sekil: 'uzun', r: 6.5, kulak: 'simsek', tepe: 'kristal' }, y: { goz: 'keskin', burun: 'agizlik' }, boyun: 2.2, bacakUz: 6, bacak: 'toynak', kol: 'yok', yele: 'isin', desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 118: Balonay > Balonvolt > Zeplinhan
  L(118, o('#ff8ab0', '#fff0f4', '#ffe040', { g: ['kure', 9, 9], b: { birlesik: 1, r: 9, kulak: 'anten' }, y: { goz: 'iri', yanak: 1 }, ...U, kuyruk: 'ince', karin: false }),
    o('#d85a90', '#ffe0ec', '#ffe040', { g: ['kure', 10.5, 10.5], b: { birlesik: 1, r: 10.5, kulak: 'simsek' }, y: { goz: 'badem', agiz: 'genis' }, kol: 'dokunac', ...U, desen: 'serit', karin: false }),
    o('#8a3a7a', '#f0c8e0', '#ffe040', { g: ['genis', 14, 11], b: { birlesik: 1, r: 12, kulak: 'kanatcik', tepe: 'kavuk' }, y: { goz: 'keskin', agiz: 'genis', sayi: 3 }, kol: 'dokunac', kanat: 'yelken', kanatBoy: .8, ...U, desen: 'simsek', sus: ['kivilcim'] }));
  // ---- 119: Akım > Volttimsah > Gerilimtimsah
  L(119, o('#5aa86a', '#e0f8d0', '#ffe040', { g: ['genis', 8, 6.5], b: { sekil: 'yassi', r: 7.5 }, y: { goz: 'iri', agiz: 'dis' }, bacakUz: 1, kuyruk: 'surungen' }),
    o('#3a8a5a', '#d0f0c0', '#ffe040', { g: ['genis', 10.5, 9.5], b: { sekil: 'yassi', r: 7, kulak: 'simsek' }, y: { goz: 'keskin', agiz: 'dis' }, kol: 'pence', bacak: 'kalin', kuyruk: 'surungen', desen: 'pul', arka: 'diken' }),
    o('#1a5a3a', '#a8d8a0', '#ffe040', { g: ['kalkan', 13, 12.5], b: { sekil: 'ejder', r: 7.5, kulak: 'simsek', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'zirh', arka: 'diken', sus: ['kivilcim'] }));
  // ---- 120: Köşek > Hörgüç > Kervanbaşı
  L(120, o('#e0b878', '#fff0d0', '#8a5a30', { g: ['kure', 7.5, 7.5], b: { sekil: 'uzun', r: 7.5, kulak: 'sarkik' }, y: { goz: 'kapali', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 3 }),
    o('#c89858', '#f8e4c0', '#d84a3a', { g: ['kum', 9.5, 10], b: { sekil: 'uzun', r: 6.5, kulak: 'sarkik' }, y: { goz: 'badem', burun: 'agizlik' }, boyun: .9, bacak: 'toynak', bacakUz: 5, kol: 'yok', desen: 'cini', sus: ['boyun_atki'] }),
    o('#a87840', '#f0d8a8', '#d83a3a', { g: ['kum', 12, 12], b: { sekil: 'uzun', r: 7, kulak: 'sarkik', tepe: 'kavuk' }, y: { goz: 'keskin', burun: 'agizlik' }, boyun: 1.1, bacak: 'toynak', bacakUz: 6, kol: 'yok', arka: 'yildiz', desen: 'cini', sus: ['zincir'] }));
  // ---- 121: Yelpaze > Tavus > Şahtavus
  L(121, o('#3a9ab8', '#d8f4ff', '#5ad88a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'tepelik' }, y: { goz: 'iri', burun: 'gaga', gaga: .3 }, bacak: 'ince', bacakUz: 2, arka: 'yaprakyaka' }),
    o('#2a7aa8', '#d0f0ff', '#5ad88a', { g: ['damla', 8, 9.5], b: { sekil: 'yuvarlak', r: 6.5, tepe: 'sorguc' }, y: { goz: 'badem', burun: 'gaga', gaga: .45 }, bacak: 'ince', kanat: 'tuy', kanatBoy: .7, arka: 'isin', desen: 'goz' }),
    o('#1a4a8a', '#c0e0ff', '#ffd040', { p: { d: '#5ad88a' }, g: ['damla', 9, 11], b: { sekil: 'yuvarlak', r: 6.5, tepe: 'altin' }, y: { goz: 'keskin', burun: 'gaga', gaga: .55, alin: 'tas' }, bacak: 'ince', bacakUz: 6, kanat: 'tuy', kanatBoy: 1, arka: 'hale', yele: 'isin', desen: 'goz', sus: ['aura'] }));
  // ---- 122: Kandil > Lambacin > Cinsultan (cin, alev motifi)
  L(122, o('#ffb040', '#fff4d8', '#ff5a3a', { g: ['ruh', 7, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'alev' }, y: { goz: 'iri', agiz: 'kedi' }, ...U, karin: false }),
    o('#8a5ad8', '#e8d8ff', '#ffb040', { g: ['ruh', 9, 10.5], b: { sekil: 'yuvarlak', r: 7, kulak: 'sivri', tepe: 'alev' }, y: { goz: 'badem', agiz: 'kedi' }, kol: 'ince', poz: 'on', ...U, karin: false, sus: ['kivilcim'] }),
    o('#5a2aa8', '#d8c0ff', '#ffd040', { g: ['ruh', 12, 13], b: { sekil: 'yuvarlak', r: 7, kulak: 'sivri', tepe: 'kavuk' }, y: { goz: 'keskin', agiz: 'genis', alin: 'tas' }, kol: 'kalin', poz: 'on', ...U, arka: 'alevyaka', karin: false, desen: 'rumi', sus: ['kivilcim', 'zincir'] }));
  // ---- 123: Lale > Lalezar > Laledevri
  L(123, o('#e83a5a', '#ffd8e0', '#5ab84a', { g: ['damla', 6.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'yaprak' }, y: { goz: 'iri', yanak: 1 }, bacak: 'yok', kol: 'yaprak' }),
    o('#d82a4a', '#ffd0dc', '#4aa83a', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'badem' }, bacak: 'kisa', kol: 'yaprak', poz: 'acik', arka: 'yaprakyaka', desen: 'cini' }),
    o('#a81a4a', '#ffc8d8', '#ffd040', { p: { d: '#3a9a3a' }, g: ['kum', 10, 13], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'altin' }, y: { goz: 'keskin', alin: 'damla' }, kanat: 'yaprak', kanatBoy: 1.2, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'yaprakyaka', desen: 'rumi', sus: ['tepe_cicek'] }));
  // ---- 124: Zerre > Zamanbaz > Asırbekçisi
  L(124, o('#d8c8ff', '#ffffff', '#ffd040', { g: ['kure', 6.5, 6.5], b: { birlesik: 1, r: 7, kulak: 'kanatcik' }, y: { goz: 'tek', boy: 1.3 }, ...U, sus: ['yorunge'], karin: false }),
    o('#8a7ad8', '#e8e0ff', '#ffd040', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'kanatcik', tepe: 'hale' }, y: { goz: 'parlak', alin: 'goz' }, kol: 'ince', poz: 'acik', ...U, arka: 'disli', karin: false }),
    o('#4a3a98', '#c8c0f8', '#ffd040', { g: ['kum', 10, 13], b: { sekil: 'koseli', r: 7, kulak: 'kanatcik', tepe: 'hale' }, y: { goz: 'parlak', alin: 'goz' }, kanat: 'kristal', kol: 'ince', poz: 'acik', ...U, arka: 'disli', desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  // ---- 125: İncebel > Demlik > Semaverbey (buhar ruhu; nesne değil)
  L(125, o('#d86a3a', '#ffe0c8', '#ffffff', { g: ['armut', 7.5, 8], b: { birlesik: 1, r: 7.5, tepe: 'buhar' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, kol: 'kisa' }),
    o('#b84a2a', '#ffd8c0', '#ffd040', { g: ['armut', 9.5, 10.5], b: { sekil: 'genis', r: 6.5, kulak: 'kanatcik', tepe: 'buhar' }, y: { goz: 'badem', agiz: 'genis' }, kol: 'kalin', poz: 'yan', bacak: 'kalin', desen: 'cini' }),
    o('#8a2a1a', '#f8c8a8', '#ffd040', { g: ['kalkan', 12.5, 13], b: { sekil: 'genis', r: 7, kulak: 'kanatcik', tepe: 'buhar' }, y: { goz: 'keskin', agiz: 'genis', alin: 'tas' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'bulut', desen: 'rumi', sus: ['kalkan_gogus'] }));
  // ---- 126: Gülle > Topçu > Şahitop
  L(126, o('#5a5a6a', '#a8a8b8', '#ff8a3a', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'alev' }, y: { goz: 'keskin' }, bacakUz: 1.5, karin: false }),
    o('#4a4a5a', '#9898a8', '#ff6a2a', { g: ['genis', 10, 10], b: { sekil: 'yuvarlak', r: 6, kulak: 'kanatcik', tepe: 'alev' }, y: { goz: 'keskin', agiz: 'ciddi' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', desen: 'halka', karin: false }),
    o('#2a2a3a', '#7a7a90', '#ffd040', { g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'parlak', agiz: 'ciddi' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'alevyaka', desen: 'zirh', sus: ['kalkan_gogus', 'kivilcim'] }));
  // ---- 127: Petek > Kovan > Balkalesi
  L(127, o('#ffc830', '#fff4c8', '#3a2a1a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'iri', yanak: 1 }, ...U, kanat: 'bocek', kanatBoy: .5, desen: 'serit' }),
    o('#f0a820', '#fff0b8', '#3a2a1a', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'anten' }, y: { goz: 'badem' }, ...U, kol: 'ince', kanat: 'bocek', kanatBoy: .9, desen: 'serit', arka: 'disli' }),
    o('#c87810', '#ffe8a0', '#3a2a1a', { g: ['kalkan', 12, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'anten', tepe: 'altin' }, y: { goz: 'parlak' }, ...U, kol: 'ince', poz: 'acik', kanat: 'bocek', kanatBoy: 1.3, desen: 'pul', arka: 'disli', sus: ['aura'] }));
  // ---- 128: Çini > Fağfur > İznikhan
  L(128, o('#ffffff', '#ffffff', '#2a6ad8', { g: ['kure', 7, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'yaprak' }, y: { goz: 'iri' }, bacakUz: 1.5, desen: 'cini', karin: false }),
    o('#f0f4ff', '#ffffff', '#1a4ab8', { g: ['kum', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'badem' }, kol: 'ince', bacak: 'kisa', desen: 'cini', karin: false, arka: 'yaka' }),
    o('#e0ecff', '#ffffff', '#d83a3a', { p: { d: '#2a5ad8' }, g: ['kalkan', 11, 13], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'altin' }, y: { goz: 'keskin', alin: 'yildiz' }, kanat: 'kelebek', kanatBoy: 1, kol: 'ince', poz: 'acik', bacak: 'ince', desen: 'cini', karin: false, arka: 'hale' }));
  // ---- 129: Ebrulu > Bukalemun > Alaca
  L(129, o('#8ad86a', '#f0ffe0', '#ff8ad8', { g: ['kure', 7.5, 7], b: { sekil: 'yuvarlak', r: 8 }, y: { goz: 'iri', agiz: 'kedi' }, boyun: .2, bacakUz: 1.5, kuyruk: 'surungen', desen: 'benek' }),
    o('#5ab84a', '#e0f8d0', '#d85ad8', { g: ['damla', 8.5, 9.5], b: { sekil: 'sivri', r: 7, tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'kedi' }, kol: 'pence', bacak: 'pence', kuyruk: 'surungen', desen: 'damar' }),
    o('#3a8a8a', '#d0f8f0', '#ff6ab0', { p: { d: '#ffd040' }, g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7, kulak: 'yuzgec', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'kedi', alin: 'goz' }, kol: 'pence', bacak: 'pence', kuyruk: 'surungen', arka: 'yaka', desen: 'damar', sus: ['aura'] }));
  // ---- 130: Ayça > Yarımay > Dolunay
  L(130, o('#f8f0c8', '#ffffff', '#5a6ad8', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'hilal' }, y: { goz: 'kapali', yanak: 1 }, ...U, karin: false }),
    o('#e8e0a8', '#ffffff', '#3a4ab8', { g: ['ruh', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'hilal' }, y: { goz: 'badem' }, kol: 'ince', ...U, arka: 'hilal', desen: 'yildiz' }),
    o('#d8d0f0', '#ffffff', '#2a2a8a', { p: { d: '#ffe060' }, g: ['ruh', 11, 12], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'tuy', tepe: 'hilal' }, y: { goz: 'parlak', alin: 'yildiz' }, kanat: 'tuy', kanatBoy: 1.2, kol: 'ince', poz: 'acik', ...U, arka: 'hale', desen: 'yildiz', sus: ['yildizlar'] }));
  // ---- 131: Kalkan > Siperli > Sipahikalkan
  L(131, o('#a8a8b8', '#e8e8f0', '#d83a3a', { g: ['kalkan', 7.5, 8], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'keskin' }, bacakUz: 1.5, desen: 'zirh', karin: false }),
    o('#8a8aa0', '#e0e0ec', '#d83a3a', { g: ['kalkan', 10, 10.5], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'keskin', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', arka: 'kabuk', desen: 'zirh', karin: false }),
    o('#5a5a78', '#c8c8e0', '#ffd040', { p: { d: '#d83a3a' }, g: ['kalkan', 13, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'parlak', agiz: 'ciddi', alin: 'hilal' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'pelerin', desen: 'zirh', karin: false, sus: ['kalkan_gogus'] }));
  // ---- 132: Fırıldak > Yeldeğirmeni > Değirmenhan
  L(132, o('#f0d8a8', '#fff8e8', '#5ab0e0', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'iri' }, ...U, arka: 'yildiz', karin: false }),
    o('#d8b888', '#fff0d8', '#3a90d8', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'kanatcik', tepe: 'sapka' }, y: { goz: 'badem' }, kol: 'kanat', ...U, arka: 'yildiz', desen: 'serit' }),
    o('#a8885a', '#f8e4c0', '#2a70c8', { g: ['kare', 11, 13], b: { sekil: 'koseli', r: 7, kulak: 'kanatcik', tepe: 'sapka' }, y: { goz: 'keskin', alin: 'cizgi' }, kol: 'kanat', kanat: 'yelken', kanatBoy: 1.4, bacak: 'kalin', arka: 'disli', desen: 'serit', sus: ['yorunge'] }));
  // ---- 133: Kalamar > Karamürekkep > Derinkraken
  L(133, o('#e88ab0', '#fff0f4', '#5a3a8a', { g: ['damla', 6.5, 8], b: { birlesik: 1, r: 7.5, kulak: 'yuzgec' }, y: { goz: 'iri' }, bacak: 'yok', kol: 'dokunac', ...U, karin: false }),
    o('#5a3a8a', '#e0d0f8', '#ff6ab0', { g: ['kum', 8, 11], b: { sekil: 'sivri', r: 7, kulak: 'yuzgec' }, y: { goz: 'badem' }, bacak: 'yok', kol: 'dokunac', poz: 'acik', ...U, desen: 'benek', sus: ['damlalar'] }),
    o('#2a1a4a', '#a890d8', '#ff4a8a', { g: ['genis', 12, 13], b: { sekil: 'sivri', r: 7.5, kulak: 'yuzgec', tepe: 'goz' }, y: { goz: 'parlak', sayi: 3 }, bacak: 'yok', kol: 'dokunac', poz: 'acik', kolUz: 1.4, ...U, arka: 'su', desen: 'goz' }));
  // ---- 134: Yüzgeç > Camgöz > Çekiçbaş
  L(134, o('#7aa0c8', '#e8f4ff', '#ffffff', { g: ['damla', 7.5, 8], b: { birlesik: 1, r: 8, tepe: 'tepelik' }, y: { goz: 'iri', agiz: 'dis' }, ...U, kuyruk: 'yuzgec', kol: 'kanat' }),
    o('#5a80b0', '#e0f0ff', '#ffffff', { g: ['damla', 9.5, 10.5], b: { sekil: 'sivri', r: 7, kulak: 'yuzgec', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis' }, ...U, kol: 'kanat', kuyruk: 'yuzgec', desen: 'serit' }),
    o('#3a5a88', '#d0e4f8', '#ff3a3a', { g: ['kalkan', 12, 12], b: { sekil: 'genis', r: 8, kulak: 'yuzgec', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'dis', ara: 1.6 }, ...U, kol: 'kanat', kuyruk: 'yuzgec', arka: 'diken', desen: 'zirh' }));
  // ---- 135: Kâğıtgemi > Yelkenci > Hayaletkadırga (hayalet denizci)
  L(135, o('#f0f0f8', '#ffffff', '#8ad0f0', { g: ['ruh', 7, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'iri', agiz: 'acik' }, ...U, saydam: .8, karin: false }),
    o('#c8d8e8', '#ffffff', '#5ab0e0', { g: ['ruh', 9, 10.5], b: { sekil: 'yuvarlak', r: 7, tepe: 'sapka' }, y: { goz: 'kapali', agiz: 'acik' }, kol: 'ince', ...U, kanat: 'yelken', kanatBoy: .9, saydam: .8, karin: false, sus: ['boyun_atki'] }),
    o('#5a6a8a', '#c8d8f0', '#5affc8', { g: ['ruh', 12, 13], b: { sekil: 'koseli', r: 7, tepe: 'sapka' }, y: { goz: 'yarik', agiz: 'genis' }, kol: 'pence', poz: 'acik', ...U, kanat: 'yelken', kanatBoy: 1.4, arka: 'pelerin', saydam: .85, karin: false, sus: ['zincir', 'aura'] }));
  // ---- 136: Istakoz > Kıskaçbey > Istakozpaşa
  L(136, o('#e85a3a', '#ffd8c8', '#ffffff', { g: ['kure', 7.5, 7], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'iri' }, kol: 'kiskac', bacak: 'cok', bacakUz: 1.5, desen: 'serit' }),
    o('#c83a2a', '#ffc8b8', '#ffffff', { g: ['genis', 10, 9.5], b: { sekil: 'yassi', r: 7, kulak: 'anten' }, y: { goz: 'keskin', agiz: 'kiskac' }, kol: 'kiskac', poz: 'acik', bacak: 'cok', desen: 'zirh' }),
    o('#8a1a1a', '#f8b0a0', '#ffd040', { g: ['kalkan', 12.5, 12.5], b: { sekil: 'yassi', r: 7, kulak: 'anten', tepe: 'kavuk' }, y: { goz: 'keskin', agiz: 'kiskac' }, kol: 'kiskac', poz: 'acik', kolKal: 1.3, bacak: 'cok', arka: 'kabuk', desen: 'zirh', sus: ['zincir'] }));
  // ---- 137: Buzküpü > Buzdağı > Buzulalp
  L(137, o('#b8e8ff', '#ffffff', '#5ab0f0', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7, kulak: 'buz' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, desen: 'elmas', karin: false, saydam: .85 }),
    o('#8ac8f0', '#ffffff', '#3a90e0', { g: ['kare', 10, 10], b: { sekil: 'koseli', r: 6.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'badem', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', arka: 'kristal', desen: 'elmas', karin: false }),
    o('#5a90d8', '#e8f8ff', '#ffffff', { g: ['kalkan', 13.5, 13.5], b: { sekil: 'koseli', r: 6.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'kristal', desen: 'zirh', karin: false, sus: ['buz_omuz'] }));
  // ---- 138: Sarmal > Amonit > Kadimsarmal
  L(138, o('#e8c8a0', '#fff4e0', '#a86a3a', { g: ['kure', 7, 7], b: { sekil: 'yuvarlak', r: 7, kulak: 'anten' }, y: { goz: 'iri' }, bacak: 'yok', kol: 'dokunac', arka: 'kabuk', ...U }),
    o('#c89a68', '#f8e8d0', '#6a8ad8', { g: ['kum', 8, 9.5], b: { sekil: 'sivri', r: 6.5, kulak: 'anten' }, y: { goz: 'badem' }, bacak: 'yok', kol: 'dokunac', poz: 'acik', arka: 'kabuk', desen: 'halka', ...U }),
    o('#8a5a38', '#f0d8b8', '#5ae0d8', { g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7, kulak: 'anten', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'goz' }, bacak: 'yok', kol: 'dokunac', poz: 'acik', kolUz: 1.3, arka: 'kabuk', desen: 'rumi', ...U, sus: ['yorunge'] }));
  // ---- 139: Kunduz > Barajcı > Kunduzusta
  L(139, o('#a8784a', '#e8c8a0', '#ffffff', { g: ['kure', 8, 7.5], b: { sekil: 'genis', r: 8, kulak: 'yuvarlak' }, y: { goz: 'boncuk', burun: 'nokta', agiz: 'dis' }, boyun: .2, bacakUz: 1.5, kuyruk: 'yuzgec' }),
    o('#8a5a30', '#d8b080', '#5ab0e0', { g: ['genis', 10, 10], b: { sekil: 'genis', r: 7, kulak: 'yuvarlak' }, y: { goz: 'badem', burun: 'nokta', agiz: 'dis' }, kol: 'kalin', bacak: 'kisa', kuyruk: 'yuzgec', desen: 'serit', sus: ['boyun_atki'] }),
    o('#5a3a20', '#c89a68', '#ffd040', { g: ['kalkan', 12.5, 12.5], b: { sekil: 'genis', r: 7, kulak: 'yuvarlak', tepe: 'sapka' }, y: { goz: 'keskin', burun: 'nokta', agiz: 'dis' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', kuyruk: 'yuzgec', arka: 'su', desen: 'zirh' }));
  // ---- 140: Camkanat > Kızkuşu > Zümrütkanat
  L(140, o('#8ae0c8', '#f0fff8', '#ffffff', { g: ['kum', 5.5, 7.5], b: { birlesik: 1, r: 7, kulak: 'anten' }, y: { goz: 'iri' }, ...U, kanat: 'bocek', kanatBoy: .7, kuyruk: 'ince' }),
    o('#3ab8a8', '#e0fff4', '#5ab0ff', { g: ['kum', 6.5, 10], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'anten' }, y: { goz: 'parlak', boy: 1.3 }, ...U, kol: 'ince', kanat: 'bocek', kanatBoy: 1.1, kuyruk: 'ince', desen: 'serit' }),
    o('#1a8a6a', '#d0f8e8', '#ffd040', { g: ['kum', 8, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'anten', tepe: 'kristal' }, y: { goz: 'parlak', boy: 1.4 }, ...U, kol: 'ince', poz: 'acik', kanat: 'kristal', kanatBoy: 1.5, kuyruk: 'ince', desen: 'elmas', sus: ['kivilcim'] }));
  // ---- 141: Çekirge > Orakkol > Oraksavaşçı
  L(141, o('#9ad84a', '#f0ffd0', '#3a6a1a', { g: ['kum', 6.5, 7.5], b: { sekil: 'uzun', r: 7, kulak: 'anten' }, y: { goz: 'iri' }, bacak: 'ince', bacakUz: 3, kanat: 'bocek', kanatBoy: .4 }),
    o('#6ab83a', '#e0f8c0', '#2a5a1a', { g: ['kum', 7.5, 10], b: { sekil: 'sivri', r: 6.5, kulak: 'anten' }, y: { goz: 'keskin' }, kol: 'pence', kolUz: 1.3, bacak: 'ince', kanat: 'bocek', kanatBoy: .8, desen: 'damar' }),
    o('#3a7a2a', '#c8f0a0', '#e8e8f0', { g: ['kalkan', 10, 12.5], b: { sekil: 'sivri', r: 6.5, kulak: 'anten', tepe: 'tepelik' }, y: { goz: 'keskin', agiz: 'kiskac' }, kol: 'pence', kolUz: 1.6, poz: 'acik', bacak: 'ince', bacakUz: 6, kanat: 'bocek', kanatBoy: 1.2, desen: 'zirh' }));
  // ---- 142: Göktaşı > Kuyrukluyıldız > Yıldızkayan
  L(142, o('#8a7a6a', '#c8b8a8', '#ff8a3a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'kristal' }, y: { goz: 'keskin' }, ...U, kuyruk: 'alev', karin: false, desen: 'benek' }),
    o('#5a6aa8', '#d0d8f8', '#ffd040', { g: ['damla', 8, 9], b: { sekil: 'sivri', r: 7, kulak: 'alev' }, y: { goz: 'parlak' }, ...U, kol: 'ince', poz: 'acik', kuyruk: 'alev', ciftKuyruk: 1, desen: 'yildiz', sus: ['yildizlar'] }),
    o('#2a2a6a', '#a8a8e8', '#ffd040', { g: ['kalkan', 11, 12], b: { sekil: 'sivri', r: 7, kulak: 'alev', tepe: 'yildiz' }, y: { goz: 'parlak', alin: 'yildiz' }, ...U, kanat: 'alev', kol: 'pence', poz: 'acik', kuyruk: 'alev', ciftKuyruk: 1, arka: 'yildiz', desen: 'yildiz', sus: ['yildizlar', 'kivilcim'] }));
  // ---- 143: Uydu > Halkagezen > Gökküre
  L(143, o('#c8c8e0', '#ffffff', '#5a8aff', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'anten' }, y: { goz: 'tek', boy: 1.2 }, ...U, sus: ['yorunge'], karin: false }),
    o('#a898d8', '#f0e8ff', '#ffb040', { g: ['kure', 9, 9], b: { birlesik: 1, r: 9, kulak: 'anten' }, y: { goz: 'iri', agiz: 'kedi' }, ...U, kol: 'ince', arka: 'hale', desen: 'halka', sus: ['yorunge'], karin: false }),
    o('#5a4aa8', '#d8d0ff', '#ffb040', { g: ['kure', 12, 12], b: { birlesik: 1, r: 12, kulak: 'kanatcik', tepe: 'yildiz' }, y: { goz: 'parlak', sayi: 2, alin: 'yildiz' }, ...U, kol: 'ince', poz: 'acik', arka: 'hale', desen: 'yildiz', sus: ['yorunge', 'yildizlar'], karin: false }));
  // ---- 144: Kumkurdu > Toprakağız > Çölejderi
  L(144, o('#d8b070', '#fff0c8', '#ff6a3a', { g: ['yilan', 5, 3.2], b: { birlesik: 1, r: 6.5 }, y: { goz: 'boncuk', agiz: 'dis' }, desen: 'halka' }),
    o('#b88a50', '#f8e0a8', '#ff5a3a', { g: ['kum', 8, 10], b: { sekil: 'genis', r: 7, kulak: 'boynuz' }, y: { goz: 'yarik', agiz: 'dis' }, kol: 'pence', bacak: 'kisa', kuyruk: 'surungen', desen: 'halka' }),
    o('#8a5a2a', '#f0c888', '#ff4a2a', { g: ['kalkan', 12, 12.5], b: { sekil: 'ejder', r: 7.5, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'yarik', agiz: 'dis' }, kanat: 'zar', kanatBoy: 1.2, kol: 'pence', bacak: 'kalin', pence: 1, kuyruk: 'diken', arka: 'diken', desen: 'pul' }));
  // ---- 145: Narin > Narçiçek > Narsultan
  L(145, o('#e83a4a', '#ffd8d8', '#ffd040', { g: ['kure', 7.5, 7.5], b: { birlesik: 1, r: 8, tepe: 'tac' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, desen: 'benek', karin: false }),
    o('#c82a3a', '#ffd0d0', '#5ab84a', { g: ['armut', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'badem' }, kol: 'yaprak', bacak: 'kisa', arka: 'yaprakyaka', desen: 'benek' }),
    o('#8a1a3a', '#ffc0c8', '#ffd040', { p: { d: '#5ab84a' }, g: ['kalkan', 11, 13], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'altin' }, y: { goz: 'keskin', alin: 'tas' }, kanat: 'yaprak', kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'yaprakyaka', desen: 'elmas', sus: ['tepe_cicek'] }));
  // ---- 146: Kabak > Oyukkabak > Kabakbaba (hayalet; yüz oyma motifi)
  L(146, o('#f8a030', '#fff0d0', '#5a3a1a', { g: ['genis', 8, 7.5], b: { birlesik: 1, r: 8, tepe: 'filiz' }, y: { goz: 'yarik', agiz: 'dis' }, bacak: 'yok', ...U, karin: false, desen: 'serit' }),
    o('#e07820', '#ffe0b0', '#ffe060', { g: ['ruh', 9.5, 10], b: { sekil: 'genis', r: 7, tepe: 'filiz' }, y: { goz: 'yarik', agiz: 'dis' }, kol: 'yaprak', poz: 'acik', ...U, arka: 'yaprakyaka', karin: false, desen: 'serit', sus: ['kivilcim'] }),
    o('#8a3a1a', '#f8c088', '#ffe060', { g: ['ruh', 12, 12.5], b: { sekil: 'genis', r: 7.5, tepe: 'sapka' }, y: { goz: 'yarik', agiz: 'dis', kizgin: 1 }, kol: 'pence', poz: 'acik', ...U, arka: 'pelerin', karin: false, desen: 'serit', sus: ['kivilcim', 'aura'] }));
  // ---- 147: Sargı > Sargılı > Sargısultan
  L(147, o('#e8dcc0', '#fff8e8', '#5ae0a8', { g: ['kum', 6.5, 8], b: { birlesik: 1, r: 7.5 }, y: { goz: 'tek', boy: 1.2 }, bacakUz: 1, kol: 'kisa', desen: 'serit', karin: false }),
    o('#d0c0a0', '#f8f0e0', '#5ae0a8', { g: ['kum', 8, 11], b: { sekil: 'yuvarlak', r: 7, kulak: 'sarkik' }, y: { goz: 'parlak', agiz: 'yok' }, kol: 'ince', poz: 'on', bacak: 'ince', desen: 'serit', karin: false, sus: ['zincir'] }),
    o('#a89870', '#f0e0c0', '#ffd040', { p: { d: '#3a8ad8' }, g: ['kalkan', 11, 13], b: { sekil: 'uzun', r: 7, kulak: 'sarkik', tepe: 'altin' }, y: { goz: 'parlak', agiz: 'yok', alin: 'goz' }, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'yaka', desen: 'serit', karin: false, sus: ['aura'] }));
  // ---- 148: Kazan > Fokurkazan > Cadıkazanı (fokurdayan iksir ruhu)
  L(148, o('#6ad84a', '#e0ffd0', '#3a3a48', { g: ['genis', 8, 7], b: { birlesik: 1, r: 8, tepe: 'buhar' }, y: { goz: 'iri', agiz: 'acik' }, bacakUz: 1, karin: false, desen: 'benek' }),
    o('#4ab83a', '#d0f8c0', '#8a3ad8', { g: ['genis', 10, 9.5], b: { sekil: 'genis', r: 7, kulak: 'kanatcik', tepe: 'buhar' }, y: { goz: 'parlak', agiz: 'genis' }, kol: 'dokunac', bacak: 'kisa', karin: false, desen: 'benek', sus: ['damlalar'] }),
    o('#2a6a3a', '#a8e8a0', '#c83ad8', { g: ['genis', 13, 12], b: { sekil: 'genis', r: 7.5, kulak: 'sivri', tepe: 'sapka' }, y: { goz: 'parlak', agiz: 'genis', sayi: 3 }, kol: 'dokunac', poz: 'acik', bacak: 'kalin', arka: 'bulut', karin: false, desen: 'goz', sus: ['damlalar', 'kivilcim'] }));
  // ---- 149: Tuğla > Burç > Kalebey
  L(149, o('#c86a4a', '#f8d0b8', '#5a3a2a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, kulak: 'kanatcik' }, y: { goz: 'boncuk', agiz: 'ciddi' }, bacakUz: 1, desen: 'zirh', karin: false }),
    o('#a85a3a', '#f0c8a8', '#d83a3a', { g: ['kare', 9.5, 10.5], b: { sekil: 'koseli', r: 6.5, tepe: 'tac' }, y: { goz: 'keskin', agiz: 'ciddi' }, kol: 'kalin', bacak: 'kalin', desen: 'zirh', karin: false }),
    o('#7a4a3a', '#e0b898', '#ffd040', { p: { d: '#d83a3a' }, g: ['kare', 13, 13], b: { sekil: 'koseli', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'parlak', agiz: 'ciddi', alin: 'hilal' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'kabuk', desen: 'zirh', karin: false, sus: ['kalkan_gogus'] }));
  // ---- 150: Dişli > Çarkıfelek > Saatçark
  L(150, o('#c8a860', '#fff0c8', '#5a5a6a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5 }, y: { goz: 'tek', boy: 1.3 }, ...U, arka: 'disli', karin: false }),
    o('#a88a48', '#f8e0a8', '#3a8ad8', { g: ['kure', 9, 9], b: { birlesik: 1, r: 9, kulak: 'anten' }, y: { goz: 'parlak', sayi: 2 }, kol: 'ince', poz: 'acik', ...U, arka: 'disli', desen: 'halka', karin: false }),
    o('#6a5a3a', '#e8d0a0', '#5ae0ff', { g: ['kum', 11, 13], b: { sekil: 'koseli', r: 7, kulak: 'anten', tepe: 'hale' }, y: { goz: 'parlak', alin: 'goz' }, kol: 'kalin', poz: 'acik', bacak: 'ince', arka: 'disli', desen: 'zirh', karin: false, sus: ['yorunge'] }));
  // ---- 151: Tüten > Lavtepe > Yanardağhan
  L(151, o('#6a4a3a', '#c89a80', '#ff6a2a', { g: ['kure', 7.5, 7], b: { birlesik: 1, r: 8, tepe: 'alev' }, y: { goz: 'keskin', yanak: 1 }, bacakUz: 1, desen: 'damar', karin: false }),
    o('#4a3a30', '#a88068', '#ff5a1a', { g: ['genis', 10.5, 10], b: { sekil: 'genis', r: 6.5, kulak: 'kristal', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'kalin', bacak: 'kalin', desen: 'damar', karin: false, sus: ['kivilcim'] }),
    o('#2a2028', '#806060', '#ff4a10', { g: ['kalkan', 13.5, 13.5], b: { sekil: 'koseli', r: 7, kulak: 'kristal', tepe: 'alev' }, y: { goz: 'parlak', agiz: 'dis' }, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'alevyaka', desen: 'damar', karin: false, sus: ['kivilcim', 'aura'] }));
  // ---- 152: Yağmur > Alkım > Ebemkuşağı
  L(152, o('#8ac8f8', '#ffffff', '#5a8ad8', { g: ['damla', 6.5, 7.5], b: { birlesik: 1, r: 7.5, tepe: 'damla' }, y: { goz: 'iri', yanak: 1 }, ...U, karin: false, sus: ['damlalar'] }),
    o('#a8b8ff', '#ffffff', '#ff8ad8', { g: ['ruh', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'damla' }, y: { goz: 'badem' }, kol: 'ince', poz: 'acik', ...U, arka: 'bulut', karin: false }),
    o('#f8f8ff', '#ffffff', '#ff6a8a', { p: { d: '#5ad8ff' }, g: ['ruh', 11, 12], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'hale' }, y: { goz: 'parlak', alin: 'damla' }, kanat: 'kelebek', kanatBoy: 1.4, kol: 'ince', poz: 'acik', ...U, arka: 'isin', desen: 'serit', karin: false, sus: ['yildizlar'] }));
  // ---- 153: Hançer > Yatağan > Kılıçruhu
  L(153, o('#c8d0e0', '#ffffff', '#5a6a8a', { g: ['ruh', 6.5, 7.5], b: { birlesik: 1, r: 7, tepe: 'tekboynuz' }, y: { goz: 'keskin' }, ...U, karin: false, saydam: .9 }),
    o('#a8b0c8', '#f0f4ff', '#d83a3a', { g: ['ruh', 8.5, 10.5], b: { sekil: 'sivri', r: 6.5, kulak: 'kanatcik', tepe: 'tekboynuz' }, y: { goz: 'yarik' }, kol: 'pence', kolUz: 1.3, ...U, karin: false, sus: ['zincir'] }),
    o('#5a6080', '#c8d0e8', '#ffd040', { g: ['ruh', 11, 13], b: { sekil: 'sivri', r: 6.5, kulak: 'kanatcik', tepe: 'sorguc' }, y: { goz: 'yarik', alin: 'hilal' }, kol: 'pence', kolUz: 1.6, poz: 'acik', ...U, arka: 'pelerin', kanat: 'kristal', karin: false, sus: ['aura'] }));
  // ---- 154: Mızrap > Bağlama > Ozansaz (ozan kuş-ruhu)
  L(154, o('#c88a4a', '#f8e0c0', '#3a2a1a', { g: ['damla', 6.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'tuy' }, y: { goz: 'kapali', agiz: 'acik' }, bacakUz: 2, bacak: 'ince', kanat: 'tuy', kanatBoy: .4 }),
    o('#a86a30', '#f0d0a8', '#d83a3a', { g: ['kum', 8, 10], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'tuy', tepe: 'sorguc' }, y: { goz: 'kapali', agiz: 'acik' }, kol: 'ince', bacak: 'ince', kanat: 'tuy', kanatBoy: .8, desen: 'cini', sus: ['boyun_atki'] }),
    o('#7a4a20', '#e8c090', '#ffd040', { p: { d: '#d83a3a' }, g: ['kum', 10, 12.5], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'kavuk' }, y: { goz: 'badem', agiz: 'acik' }, kol: 'ince', poz: 'acik', bacak: 'ince', kanat: 'tuy', kanatBoy: 1.3, arka: 'isin', desen: 'rumi', sus: ['yildizlar'] }));
  // ---- 155: Koruk > Salkım > Bağbozumu
  L(155, o('#8ad84a', '#e8ffd0', '#3a8a2a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'filiz' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, karin: false, desen: 'benek' }),
    o('#8a4ab8', '#e8d0ff', '#5ab84a', { g: ['damla', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'yaprak', tepe: 'filiz' }, y: { goz: 'badem' }, basSayi: 2, kol: 'yaprak', bacak: 'kisa', karin: false, desen: 'benek' }),
    o('#5a2a8a', '#d8c0f8', '#5ab84a', { p: { d: '#ffd040' }, g: ['kum', 11, 13], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'yaprak', tepe: 'cicek' }, y: { goz: 'keskin' }, basSayi: 3, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'yaprakyaka', karin: false, desen: 'benek' }));
  // ---- 156: Pusula > Usturlap > Yıldıznâme
  L(156, o('#d8b868', '#fff4d0', '#d83a3a', { g: ['kure', 7, 7], b: { birlesik: 1, r: 7.5, tepe: 'yildiz' }, y: { goz: 'iri' }, ...U, karin: false, desen: 'yildiz' }),
    o('#b89848', '#f8e8b8', '#3a5ad8', { g: ['kum', 8.5, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'kanatcik', tepe: 'yildiz' }, y: { goz: 'parlak' }, kol: 'ince', poz: 'acik', ...U, arka: 'hale', karin: false, desen: 'yildiz', sus: ['yorunge'] }),
    o('#3a3a8a', '#c8c8f0', '#ffd040', { g: ['kum', 10, 13], b: { sekil: 'uzun', r: 7, kulak: 'kanatcik', tepe: 'kavuk' }, y: { goz: 'parlak', alin: 'yildiz' }, kol: 'ince', poz: 'acik', ...U, arka: 'yildiz', kanat: 'tuy', karin: false, desen: 'yildiz', sus: ['yorunge', 'yildizlar'] }));
  // ---- 157: Ayna > Sırlıayna > Aynasaray (ayna-ruh)
  L(157, o('#d8e8f8', '#ffffff', '#a8c8f0', { g: ['ruh', 6.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'kristal' }, y: { goz: 'iri' }, ...U, karin: false, saydam: .85, desen: 'elmas' }),
    o('#b8c8e8', '#ffffff', '#ffd040', { g: ['ruh', 8.5, 10], b: { sekil: 'uzun', r: 7, kulak: 'kristal' }, y: { goz: 'badem', alin: 'tas' }, kol: 'ince', ...U, arka: 'kristal', karin: false, desen: 'elmas' }),
    o('#6a7aa8', '#e8f0ff', '#ffd040', { g: ['ruh', 11, 13], b: { sekil: 'uzun', r: 7, kulak: 'kristal', tepe: 'kristal' }, y: { goz: 'parlak', alin: 'tas' }, basSayi: 2, kol: 'ince', poz: 'acik', kanat: 'kristal', ...U, arka: 'kristal', karin: false, desen: 'elmas', sus: ['aura'] }));
  // ---- 158: Püskül > Kilimci > Uçanhalı (desenli uçan ruh-kanat)
  L(158, o('#d84a3a', '#ffd8c8', '#ffd040', { g: ['yassi', 8, 6], b: { birlesik: 1, r: 7, kulak: 'tuy' }, y: { goz: 'iri' }, ...U, kuyruk: 'tuy', desen: 'cini', karin: false }),
    o('#b83a3a', '#ffc8c0', '#2a5ab8', { g: ['ruh', 9, 9], b: { sekil: 'genis', r: 7, kulak: 'tuy' }, y: { goz: 'badem' }, ...U, kanat: 'yelken', kanatBoy: .9, kol: 'ince', desen: 'cini', karin: false }),
    o('#8a1a3a', '#f8b8c0', '#ffd040', { p: { d: '#2a5ab8' }, g: ['ruh', 12, 11], b: { sekil: 'genis', r: 7, kulak: 'tuy', tepe: 'sorguc' }, y: { goz: 'keskin', alin: 'elmas' }, ...U, kanat: 'yelken', kanatBoy: 1.5, kol: 'ince', poz: 'acik', arka: 'pelerin', desen: 'rumi', karin: false }));
  // ---- 159: Karküresi > Kartaneli > Kışsarayı
  L(159, o('#f0f8ff', '#ffffff', '#8ac8f8', { g: ['kure', 8, 8], b: { birlesik: 1, r: 8.5, kulak: 'yuvarlak' }, y: { goz: 'iri', yanak: 1 }, bacakUz: 1, karin: false, desen: 'yildiz' }),
    o('#d8ecff', '#ffffff', '#5aa8f0', { g: ['kum', 9, 10], b: { sekil: 'yuvarlak', r: 7, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'badem' }, kol: 'ince', bacak: 'kisa', arka: 'kristal', karin: false, desen: 'yildiz' }),
    o('#a8c8f0', '#ffffff', '#3a6ad8', { g: ['kalkan', 12, 13], b: { sekil: 'koseli', r: 7, kulak: 'buz', tepe: 'altin' }, y: { goz: 'keskin', alin: 'tas' }, kol: 'ince', poz: 'acik', bacak: 'ince', arka: 'kristal', kanat: 'kristal', karin: false, desen: 'elmas', sus: ['buz_omuz', 'yildizlar'] }));
  // ---- 160: Çıngırak > Tunççan > Kulebaşı
  L(160, o('#e8b840', '#fff4c8', '#8a5a2a', { g: ['damla', 7, 8], b: { birlesik: 1, r: 7.5, kulak: 'sarkik' }, y: { goz: 'kapali', agiz: 'acik' }, bacakUz: 1, karin: false, desen: 'halka' }),
    o('#c8902a', '#f8e0a0', '#5a3a1a', { g: ['kum', 9, 10.5], b: { sekil: 'yuvarlak', r: 6.5, kulak: 'sarkik', tepe: 'tepelik' }, y: { goz: 'badem', agiz: 'acik' }, kol: 'kalin', bacak: 'kalin', karin: false, desen: 'halka' }),
    o('#8a5a20', '#f0c880', '#5ae0ff', { g: ['kalkan', 12, 13], b: { sekil: 'koseli', r: 7, kulak: 'kanatcik', tepe: 'hilal' }, y: { goz: 'parlak', agiz: 'genis' }, kol: 'kalin', bacak: 'kalin', arka: 'isin', kanat: 'tuy', karin: false, desen: 'rumi', sus: ['yorunge'] }));
  // ---- 161: Darbuka > Davulcu > Mehterkös
  L(161, o('#d87a3a', '#ffe0c0', '#ffd040', { g: ['kum', 7, 8], b: { birlesik: 1, r: 7.5, kulak: 'yuvarlak' }, y: { goz: 'iri', agiz: 'acik' }, bacakUz: 1.5, karin: false, desen: 'cini' }),
    o('#b85a2a', '#f8d0a8', '#ffd040', { g: ['genis', 10, 10], b: { sekil: 'genis', r: 6.5, kulak: 'yuvarlak' }, y: { goz: 'badem', agiz: 'genis' }, kol: 'kalin', bacak: 'kalin', karin: false, desen: 'serit', sus: ['boyun_atki'] }),
    o('#8a2a1a', '#f0b890', '#ffd040', { g: ['genis', 13.5, 13], b: { sekil: 'genis', r: 7, kulak: 'boynuz', tepe: 'kavuk' }, y: { goz: 'keskin', agiz: 'genis' }, kol: 'kalin', yumruk: 1, poz: 'acik', bacak: 'kalin', arka: 'isin', karin: false, desen: 'rumi', sus: ['zincir'] }));
  // ---- 162: Varak > Defterhan > Büyükitap (bilge baykuş-ruh)
  L(162, o('#f8f0d8', '#ffffff', '#5a3a8a', { g: ['kure', 6.5, 7.5], b: { birlesik: 1, r: 7.5, kulak: 'tuy' }, y: { goz: 'iri', burun: 'gaga', gaga: .25 }, ...U, kanat: 'tuy', kanatBoy: .5, karin: false, desen: 'serit' }),
    o('#e0d0a8', '#fff8e8', '#5a3a8a', { g: ['damla', 8.5, 10], b: { sekil: 'genis', r: 7, kulak: 'tuy' }, y: { goz: 'parlak', boy: 1.3, burun: 'gaga', gaga: .3 }, bacak: 'ince', kanat: 'tuy', kanatBoy: .9, desen: 'cizgi', karin: true }),
    o('#5a3a8a', '#e8d8ff', '#ffd040', { g: ['kalkan', 11, 12.5], b: { sekil: 'genis', r: 7, kulak: 'tuy', tepe: 'kavuk' }, y: { goz: 'parlak', boy: 1.4, burun: 'gaga', gaga: .35, alin: 'yildiz' }, bacak: 'ince', pence: 1, kanat: 'tuy', kanatBoy: 1.4, arka: 'hale', desen: 'rumi', sus: ['yildizlar'] }));
  // ======== EFSANELER ========
  E(163, o('#ff6a2a', '#fff0c8', '#ffd040', { p: { d: '#5ad88a' }, g: ['damla', 10, 12], b: { sekil: 'uzun', r: 7, kulak: 'alev', tepe: 'sorguc' }, y: { goz: 'parlak', burun: 'gaga', gaga: .6, alin: 'tas' }, kanat: 'alev', kanatBoy: 1.9, bacak: 'ince', pence: 1, kuyruk: 'alev', ciftKuyruk: 1, arka: 'alevyaka', desen: 'rumi', sus: ['kivilcim', 'aura'] }));
  E(164, o('#5ab86a', '#f8f0d0', '#ffd040', { p: { d: '#8a3ad8' }, g: ['yilan', 10, 6.5], b: { sekil: 'yuvarlak', r: 7.5, kulak: 'yaprak', tepe: 'altin' }, y: { goz: 'badem', alin: 'tas', yanak: 1 }, kol: 'ince', poz: 'acik', arka: 'yaka', basSayi: 2, desen: 'pul', sus: ['aura', 'yildizlar'] }));
  E(165, o('#f8f0e0', '#ffffff', '#5ab0ff', { p: { d: '#ffd040' }, g: ['damla', 11, 11], b: { sekil: 'uzun', r: 7, kulak: 'sivri', tepe: 'tekboynuz' }, y: { goz: 'keskin', burun: 'agizlik' }, bacak: 'toynak', bacakUz: 7, kol: 'yok', yele: 'isin', kanat: 'tuy', kanatBoy: 1.8, kuyruk: 'kabarik', arka: 'bulut', sus: ['aura'] }));
  E(166, o('#8a8a9a', '#e8e8f0', '#5ae0ff', { p: { d: '#ffd040' }, g: ['kalkan', 12, 12], b: { sekil: 'sivri', r: 7.5, kulak: 'sivri' }, y: { goz: 'parlak', burun: 'agizlik', agiz: 'dis', alin: 'hilal' }, bacak: 'pence', bacakUz: 6, kol: 'kalin', yele: 'isin', kuyruk: 'kabarik', arka: 'hale', desen: 'yildiz', sus: ['yildizlar', 'aura'] }));
  E(167, o('#2a1a3a', '#6a5a8a', '#ff3a5a', { g: ['genis', 13, 13], b: { sekil: 'genis', r: 7.5, kulak: 'uzunboynuz', tepe: 'tepelik' }, y: { goz: 'parlak', agiz: 'dis', kizgin: 1, sayi: 3 }, kol: 'pence', kolUz: 1.4, poz: 'acik', bacak: 'kalin', pence: 1, kuyruk: 'diken', yele: 'diken', arka: 'pelerin', sus: ['aura', 'kivilcim'] }));
  E(168, o('#a8784a', '#f0d0a8', '#ff4a2a', { g: ['genis', 14, 13.5], b: { sekil: 'genis', r: 8, kulak: 'koc', tepe: 'tekboynuz' }, y: { goz: 'tek', boy: 1.15, agiz: 'dis' }, boyun: .3, kol: 'kalin', yumruk: 1, bacak: 'kalin', arka: 'diken', desen: 'zirh', sus: ['zincir'] }));
  E(169, o('#3a4a8a', '#c8d0f8', '#ff6a3a', { p: { d: '#ffd040' }, g: ['kalkan', 13, 12.5], b: { sekil: 'ejder', r: 6.5, kulak: 'uzunboynuz', tepe: 'altin' }, y: { goz: 'keskin', agiz: 'dis' }, basSayi: 7, boyun: 1.0, kanat: 'zar', kanatBoy: 1.5, kol: 'pence', bacak: 'kalin', pence: 1, kuyruk: 'diken', desen: 'pul', sus: ['aura'] }));
  E(170, o('#fff0f8', '#ffffff', '#ffd040', { p: { d: '#ff8ad8' }, g: ['kum', 10, 13], b: { sekil: 'yuvarlak', r: 7, kulak: 'tuy', tepe: 'hale' }, y: { goz: 'kapali', alin: 'yildiz', yanak: 1 }, kanat: 'tuy', kanatBoy: 1.9, kol: 'ince', poz: 'acik', ...U, arka: 'isin', desen: 'rumi', sus: ['yildizlar', 'aura'] }));
  E(171, o('#3a2a4a', '#8a7aa8', '#8affc8', { g: ['ruh', 13, 14], b: { sekil: 'koseli', r: 7.5, kulak: 'uzunboynuz', tepe: 'kavuk' }, y: { goz: 'yarik', agiz: 'dis', kizgin: 1, alin: 'goz' }, kol: 'pence', kolUz: 1.5, poz: 'acik', ...U, arka: 'alevyaka', kanat: 'ruh', kanatBoy: 1.6, saydam: .9, sus: ['zincir', 'aura'] }));
  E(172, o('#c8e8ff', '#ffffff', '#3a7ad8', { p: { d: '#ffffff' }, g: ['kalkan', 13, 14], b: { sekil: 'uzun', r: 7.5, kulak: 'buz', tepe: 'kristal' }, y: { goz: 'keskin', agiz: 'ciddi', alin: 'tas', desen: 'gozalti' }, kol: 'kalin', poz: 'acik', bacak: 'kalin', yele: 'kristal', arka: 'kristal', kanat: 'kristal', kanatBoy: 1.3, desen: 'elmas', sus: ['buz_omuz', 'yildizlar'] }));
  E(173, o('#3aa8c8', '#e0f8ff', '#ffffff', { p: { d: '#5ad88a' }, g: ['ruh', 12, 14], b: { sekil: 'uzun', r: 7.5, kulak: 'yuzgec', tepe: 'damla' }, y: { goz: 'badem', alin: 'damla' }, kol: 'dokunac', poz: 'acik', ...U, arka: 'su', kanat: 'yelken', kanatBoy: 1.4, kuyruk: 'yuzgec', desen: 'damar', sus: ['damlalar', 'aura'] }));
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
    try { c = TS.resimUret(D, arka ? 168 : 128, !!arka, golge || false, 'v13_' + tur.id); }
    catch (e) { console.warn('tasarim', tur.id, e); return eskiResim ? eskiResim(id, arka, golge) : null; }
    return (YRES[k] = c);
  };
  try { yaratikResmi = yeni; } catch (e) { }
  window.yaratikResmi = yeni;
  try { if (typeof RESIM !== 'undefined') for (const k in RESIM) delete RESIM[k]; } catch (e) { }
  try { if (typeof URL_ON !== 'undefined') for (const k in URL_ON) delete URL_ON[k]; } catch (e) { }
  try { if (typeof KUCUK !== 'undefined' && KUCUK.clear) KUCUK.clear(); } catch (e) { }
})();
