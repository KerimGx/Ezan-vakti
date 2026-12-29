// Yüzey sözlüğü: hangi ottomonun derisi ne, hangi parça hangi malzeme, tüyü ne kadar uzun
const L = s => s.trim().split(/\s+/);
const T = {};
const yaz = (y, boy, s) => L(s).forEach(a => (T[a] = { y, boy }));
// ---- memeliler: tüy boyu gövde ölçeğinin katı
yaz('tuy', 0.6, 'suvan dalvan sahvan findicik findayi ulufindik gelincik gelinsah kangalcik kayakangal golpar karapars kunduzan sincir sincinar kokarcicek devecan kervansah aslancik kaplanur');
yaz('tuy', 0.5, 'cakcakal simcakal tilkuyruk tilkandil kurtay ayulu tekirnaz vasik vasakar karakulik sirtik porsun porsukaga tarlakac pervane ipekhan kardelik kardelen');
yaz('tuy', 1.0, 'buzboga mamucuk mamudev gulyabani pofuduk pofsah tiftik tiftikhan');
yaz('tuy', 0.42, 'piril vizbal balsultan yarasis karayaras oruk dantelor domdom yabandom dikencik kestirpi');
yaz('kisa', 0.3, 'kozkuzu korkoc volkoc taycik yilkihan tulpar cemreyel cemresu cemretoprak sipik merkebey alacan alaguz mandacik mandabas buzag danacan yaylinek tulumcan tulumbey kayacan boynuzbey fokul fokbaba lulesam lulebey zumrutay kemircik ambarbey topragan kostebey alkimar semsik');
// ---- kuşlar: yavrular hav, büyükler sıra sıra tüy
yaz('tuy', 0.42, 'leylim badik martinaz alcik cikcik civcan puhucuk kartalik taklacik gakgak nurcuk');
yaz('kus', 0.16, 'leyleka anka badisah martireis capkinay allituna cikbey cikan horozan kabarik karskaz puhubilge kartalhan posthan kelaynik kelayhan kargabey tavusnaz keklin nurkanat huthut vefakus kartaslik kartaslan');
// ---- su
yaz('balikpul', 0, 'hamsik hamsikral palamik palamir kalkancik kalkanaga barbunik barbunaz atnil nilsuvar cizirik cizgol incikef incisultan kilcik kilicbey nurazan alabal alaselale firlanat sisecik imbathan');
yaz('deri', 0, 'fofik fofodev vatozcuk vatozhan kemirik disdalga kopuksah fenerik dipfener yunucan yunusay balinay umbalina orkay orkahan burgubal dolunaz virnil sekizik sekizbey murekka hattatmur dikenaz salyabaca bacakule ipekcik semendik semendag tepegoz sazende kuyucuk kuyudede');
yaz('kabuklu', 0, 'karidik karidar istakor yengiz yengebas badanak pansihan akrebik yildizan');
yaz('jole', 0, 'pelte peltenur esinti karayel yankil lambacin istirin incidede karabasan');
// ---- sürüngen, böcek
yaz('surungen', 0, 'sahmeran kivrik engerhan kertik kertenkor bukalim bukalemhan evrencik evrenbay uluevren vangol yedibas kilimbaga karetta');
yaz('kitin', 0, 'yusufcan yusufsah cekirgen circirnaz karincik karincabey ugurcan ugurhan gergedik gergehan zeybocek zeybeyi tespicik tespihan kirkpabuc');
// ---- bitki ve yemek
yaz('bitki', 0, 'lalecik lalezar gunebak gunebey frenkin cayan egreltik egreltan enginik enginarslan');
yaz('meyve', 0, 'patlicik karniyar sogancik biberik isotan narcik narsultan karpuzan kabakandil zeytinik salkim bagbozan');
yaz('mantar', 0, 'mantarik mantaraga pamutay');
yaz('hamur', 0, 'simitan muhlamik marasik');
yaz('seker', 0, 'lokumik lokumsah marasdag');
// ---- eşya
yaz('odun', 0, 'zeytinene davulcan davulbaz tefik sandukkan serendev yelkenik');
yaz('maden', 0, 'semavur cezvecik cezvehan ibrikan tiktik orsuk demirdoven aynacik');
yaz('comlek', 0, 'testicik kupdede');
yaz('porselen', 0, 'cinicik cinihan nazarcik nazarhan kandilik avizar singirik canozan');
yaz('kumas', 0, 'balonik uckilim hayalbaz carikcik takimyildiz kissahan unutus masalik');
yaz('mum', 0, 'mumyacik mumyabey');
// ---- hayaletler
yaz('kumas', 0, 'nevresik nevreshan ucurtay korkulcuk korkulbey');
yaz('kece', 0, 'kececik kepenaga');
yaz('jole', 0, 'fescik fesefendi tayfacik sisreis takunyacik alazik alazhan kervankiran');
yaz('maden', 0, 'dudukce karatren');
yaz('kisa', 0.3, 'akgeyik');
yaz('odun', 0, 'batikalyon tasplak konakhan');
yaz('bitki', 0, 'unutmanaz');
// ---- taş, hava, ışık
yaz('kaya', 0, 'erciyan tasaslan nemrutan billurcuk billurdev komuruk karaelmas cakmakik yildiray tekercik devrantas basamik merdivan');
yaz('traverten', 0, 'travercik traverdev sarkitik saatbaba hilalik mehtabi');
yaz('siva', 0, 'degirdev');
yaz('kor', 0, 'magmacik');
yaz('kar', 0, 'kartopik kardede tuzcuk tuzkale');
yaz('kum', 0, 'kumrak kumfirt');
yaz('bulut', 1.0, 'bulutcuk yagmurhan firtinabey');
yaz('isik', 0, 'yildizik');
/** parça adı → yüzey (gövdeden farklıysa) */
const P = {};
const par = (y, s) => L(s).forEach(a => (P[a] = y));
par('boynuz', 'boynuz horn gaga beak dis tooth claw pence diken kilic cene');
par('ayakderi', 'ayak leg cizgi');
par('kanat', 'kanat wing yelpaze plume fluff tepe sorguc tuy crest gogus ense kuyruk tac2 pelerin');
par('yuzgec', 'yuzgec fin');
par('bitki', 'stem sap dal filiz asma nest kamis');
par('yaprak', 'yaprak canak husk leaf egrelti cinar nilufer etek2 asma2 moss yosun cimen dugme ant');
par('cicek', 'cicek petal lale gul begonvil');
par('tuy', 'yele mane percem favori post sakal ruzgar yun fluff2 puskul tail foam biyik');
par('kumas', 'atki scarf sapka baret takke fes kavuk sarik yelek kaftan cepken pelerin capa kasket kurdele bant susler sus heybe canta hevut yelken bayrak sack kukuleta baslik yagmurluk yaka belt collar kemer sargi dantel zirh2 cilt ayrac kulah hood frak yen mektup');
par('odun', 'wood cubuk baston tokmak kalem kasnak direk merdiven kapi cati dam tekne guverte kurek dumen tipa basket keman govde2 ambar tava fener2 ceviz');
par('findik', 'nut palamut mese');
par('kaya', 'rock kaya tas shell parca burc kule krater zirve ev evince win rim kucuktas');
par('kristal', 'kristal cry ice sarkit cemre cam lamba2');
par('maden', 'tac crown gold metal bell zil can altin demir kose rozet halka yuzuk bilezik zirh gozluk teapot tap grate cerceve lamba duduk canak2 burundelik kandil anahtar hale halo sise2');
par('porselen', 'fincan bardak karo sise inci boncuk bub kabarcik kabarcık kure kabuk');
par('mercan', 'coral');
par('meyve', 'elma meyve tane cekirdek seed misir fistik susam');
par('isik', 'simsek bolt yildiz yildiz2 yildizlar gunes ay kor ember alev flame alevuc isik ses solungac1 core');
par('bulut', 'bulut bulut2 steam smoke duman bugu buhar mist puf');
par('su', 'pool su havuz deniz yagmur akinti yag yas kopuk adacik');
par('kagit', 'sayfa kagit iz');
par('mantar', 'mantar');
par('halat', 'rope');
par('hamur', 'simit');
par('zar', 'zar yelken2 solungac');
/** parça+tür özel durumları */
const OZEL = {
  leyleka: { wing: 'kanat', leg: 'ayakderi' }, yarasis: { wing: 'zar', fluff: 'tuy' }, karayaras: { wing: 'zar', fluff: 'tuy' }, tulpar: { wing: 'kanat', mane: 'tuy' }, pervane: { wing: 'kelebek', fluff: 'tuy' }, ipekhan: { kanat: 'kelebek' }, piril: { wing: 'zar' }, nazarhan: { wing: 'porselen' },
  ugurcan: { kabuk: 'kitin' }, ugurhan: { kabuk: 'kitin' }, karetta: { shell: 'kabukt' }, kilimbaga: { shell: 'kumas', tas: 'kumas' }, salyabaca: { shell: 'kaya' }, lulesam: { kabuk: 'porselen' }, lulebey: { kabuk: 'odun' }, magmacik: { kabuk: 'kaya' },
  kozkuzu: { wool: 'yun' }, korkoc: { wool: 'yun' }, volkoc: { wool: 'yun' }, tiftik: { yun: 'yun' }, tiftikhan: { yun: 'yun' }, pofuduk: { yun: 'tuy' }, pofsah: { yun: 'tuy' }, kardelik: { fluff: 'tuy' }, kardelen: { fluff: 'tuy' }, buzag: { fluff: 'tuy' }, buzboga: { fluff: 'tuy' },
  suvan: { tail: 'tuy', foam: 'tuy' }, dalvan: { tail: 'yuzgec', foam: 'tuy' }, sahvan: { tail: 'yuzgec', foam: 'tuy', mane: 'yuzgec' }, firlanat: { kanat: 'yuzgec' }, aynacik: { kanat: 'kristal', cam: 'porselen' }, dikencik: { diken: 'diken' }, kestirpi: { diken: 'diken' }, dikenaz: { diken: 'boynuz' }, fofik: { diken: 'boynuz' }, fofodev: { diken: 'boynuz' },
  tespicik: { zirh: 'kitin' }, tespihan: { zirh: 'kitin' }, sisecik: { sise: 'porselen' }, tepegoz: { belt: 'kumas', club: 'odun', horn: 'boynuz' }, karabasan: { horn: 'kristal', rib: 'isik', core: 'isik', smoke: 'bulut' }, yusufcan: { cam: 'zar' }, yusufsah: { cam: 'zar' }, vizbal: { cam: 'zar' }, balsultan: { cam: 'zar', etek: 'kanat', yaka: 'tuy' }, ugurhan2: {}, imbathan: { yele: 'yuzgec' }, tasaslan: { yele: 'kaya' }, uluevren: { yele: 'tuy' }, vangol: { yele: 'yuzgec' },
  lalecik: { yaprak: 'yaprak' }, gunebak: { yaprak: 'cicek' }, gunebey: { yaprak: 'cicek' }, narsultan: { pelerin: 'kumas' }, mehtabi: { pelerin: 'kumas' }, vefakus: { kuyruk: 'kanat', percem: 'kanat' }, horozan: { kuyruk: 'kanat', ibik: 'mercan' }, kabarik: { sakal: 'mercan' }, mumyacik: { sargi: 'mum' }, mumyabey: { sargi: 'mum' }, kuyudede: { cati: 'kiremit' }, serendev: { cati: 'odun' }, degirdev: { dam: 'kiremit', yelken: 'kumas' }, orkay: { yelken: 'deri' }, orkahan: { yelken: 'deri' }, davulcan: { govde2: 'odun' }, etek: {}, pelte: { etek: 'jole' }, peltenur: { etek: 'jole' }, murekka: { etek: 'deri' }, hattatmur: { etek: 'deri' }, hayalbaz: { etek: 'kumas' }, takimyildiz: { etek: 'kumas' }, kissahan: { etek: 'kumas' }, unutus: { etek: 'kumas' }, ibrikan: { etek: 'su' }, kabakandil: { etek: 'kumas' },
  fescik: { fes: 'kece' }, fesefendi: { fes: 'kece', papyon: 'kumas', body: 'kumas' }, tayfacik: { baslik: 'orgu' }, sisreis: { body: 'kumas' }, takunyacik: { havlu: 'kumas', tas3: 'maden' }, kervankiran: { body: 'kumas' }, korkulcuk: { cuval: 'kumas', saman: 'hasir', sapka: 'hasir' }, korkulbey: { cuval: 'kumas', saman: 'hasir', sapka: 'kece', karga: 'kanat', kandil: 'meyve' }, karatren: { dam: 'maden', baca: 'maden' }, tasplak: { plak: 'kitin', boru: 'maden' }, konakhan: { kapi: 'odun' }, ucurtay: { yama: 'kumas' }, dudukce: { metal: 'maden' }, carikcik: { orgu: 'orgu', kosele: 'kosele', yun: 'yun' }, bagbozan: { asma2: 'odun' },
  topragan: { pence: 'boynuz' }, mantarik: { sapka: 'mantar' }, mantaraga: { sapka: 'mantar' }, masalik: { cilt: 'kumas' }, marasik: { ust: 'kar' }, enginarslan: { yaprak: 'bitki' }, balonik: { bal: 'kumas', flame: 'isik' }, lambacin: { lamba: 'maden' }, badanak: { ev: 'siva', evince: 'odun' }, pansihan: { ev: 'siva', evince: 'odun' }, umbalina: { adacik: 'yaprak' }, cemretoprak: { cimen: 'yaprak' },
};
/** sırt dikenleri gövdeye göre: tüylüde yele, sürüngende boynuz */
const sirt = y => (y === 'tuy' || y === 'kisa' ? 'tuy' : y === 'surungen' || y === 'balikpul' || y === 'deri' ? 'yuzgec' : 'boynuz');
export const TOYNAK = new Set(L('akgeyik kozkuzu korkoc volkoc buzag buzboga mandacik mandabas alacan alaguz domdom yabandom danacan yaylinek tulumcan tulumbey kayacan boynuzbey tiftik tiftikhan cemreyel cemretoprak zumrutay alkimar'));
export const TEKTOY = new Set(L('taycik yilkihan tulpar sipik merkebey cemresu'));
/** patisi parmaksız kalsın (kalın ayaklı, taş, eşya) */
export const PATISIZ = new Set(L('mamucuk mamudev serendev muhlamik kilimbaga karaelmas'));
export const tur = ad => T[ad] || { y: 'duz', boy: 0 };
/** evrim hâli yüzeyini soyundaki komşusundan alır; ek: {y, boy, parca} */
export function miras(yeni, eski, ek = {}) {
  T[yeni] = { ...tur(eski), ...(ek.y ? { y: ek.y } : {}), ...(ek.boy !== undefined ? { boy: ek.boy } : {}) };
  OZEL[yeni] = { ...OZEL[eski], ...ek.parca };
  if (TOYNAK.has(eski)) TOYNAK.add(yeni);
  if (TEKTOY.has(eski)) TEKTOY.add(yeni);
  if (PATISIZ.has(eski)) PATISIZ.add(yeni);
}
for (const [y, s] of [['kumas', 'pelerin kavuk kusak sancak tul'], ['tuy', 'yele sakal biyik'], ['maden', 'zirh hale kilicuc'], ['isik', 'isilti alevuc isik2'], ['odun', 'asa kiris'], ['siva', 'kule ev2'], ['kiremit', 'cati2'], ['balikpul', 'minik']]) par(y, s);
export function yuzey(ad, parca) {
  const t = tur(ad);
  if (OZEL[ad]?.[parca]) return OZEL[ad][parca];
  if (parca === 'body' || parca === 'burun') return t.y;
  if (parca === 'sirt') return sirt(t.y);
  if (parca === 'etek') return 'yaprak';
  if (parca === 'kanat' && t.y === 'kitin') return 'zar';
  if (parca === 'tail' || /^ince|^inner|^ayrinti|^uc$|^ust$/.test(parca)) return t.y;
  return P[parca] || (/^tas/.test(parca) ? 'kaya' : t.y);
}
// ---- insanlar
const I = {};
const ins = (y, s) => L(s).forEach(a => (I[a] = y));
ins('ten', 'head');
ins('sac', 'hair beard');
ins('etekkumas', 'robe etek onluk pestamal ortu rida');
ins('odun', 'staff alet nav kazma kemence');
ins('hasir', 'sepet ag');
ins('kosele', 'kayis aski kostek');
ins('maden', 'lamp fener can kandil gerdan');
ins('duz', 'acc oya isilti');
ins('cicek', 'cicek');
ins('bitki', 'yuk');
ins('isik', 'alev');
/** insanda parça + başlık türü → yüzey */
export const insanYuzey = (parca, baslik) => (parca === 'hat' ? { wool: 'orgu', straw: 'hasir', fes: 'kece', sikke: 'kece', takke: 'kece', bork: 'kece', diver: 'kosele', goggles: 'kosele', crownice: 'kristal', band: 'kumas', kasket: 'kumas' }[baslik] || 'etekkumas' : I[parca] || 'kumas');
/** yüzeyin parlaklığı ve kürk davranışı */
export const PARLAK = { maden: 0.9, porselen: 0.85, meyve: 0.5, kitin: 0.55, balikpul: 0.4, deri: 0.3, kristal: 0.9, jole: 0.75, boynuz: 0.35, kabuklu: 0.4, surungen: 0.22, findik: 0.5, mum: 0.35, su: 0.8, kabukt: 0.35, seker: 0.15, burun: 1, zar: 0.35, yuzgec: 0.35, ayakderi: 0.2, bitki: 0.15, yaprak: 0.18, odun: 0.12, diken: 0.2, mercan: 0.25, kor: 0.3, ten: 0.1, sac: 0.18, kosele: 0.35 };
export const TUYLU = { tuy: 1, kisa: 1, kus: 1, bulut: 1.5, yun: 0.8 };
