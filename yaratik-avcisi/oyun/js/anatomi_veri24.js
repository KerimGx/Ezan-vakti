"use strict";
// =====================================================================
//  v24 — FANTASTİK MELEZ OTTOMONLAR
//  Her soy gerçek bir canlıdan yola çıkar, fantastik öğelerle harmanlanır.
//  Evrimlerde iskelet / gövde tipi değişir; büyülü öğeler (aura, rün,
//  ışık kanadı, yörünge küresi, ışıltı, ruh dumanı) aşama aşama artar.
//  Renk anahtarları: ra / rb / rc (ana, ikincil, vurgu) aşamaya özel renk.
// =====================================================================
(function () {
  if (typeof AN_VERI === 'undefined') return;
  const V = AN_VERI, L = (i, ...st) => { V[i] = st; };
  // ---------------- ATEŞ / KÖZ ----------------
  // 0: kor tilkisi > alev kanatlı börü > boynuzlu güneş kurdu
  L(0, 'dort:tilki kuyruk=alevpuf kuyrukUz=1.25 kuyrukAci=-.5 kuyrukKiv=-.8 kulak=sivri kulakUz=1.25 burun=.55 goz=iri yanak tuylu basOran=1.35 desen=benek',
    'dort:kurt kuyruk=alevpuf kuyrukUz=1.2 kulak=puskul sirt=alev desen=kaplan ayak=pence kanat=alev kanatBoy=.6 yanak',
    'dort:kurt kuyruk=alev kuyrukSayi=3 kulak=sivri boynuz=yay yele=yele kanat=alev agiz=dis ayak=pence goz=keskin boy=1.2 run kure=2');
  // 8: semender > ejder-kertenkele > kor ejderi
  L(8, 'dort:kertenkele kuyruk=alev basOran=1.2 goz=iri',
    'iki:dino kuyruk=alev sirt=diken el=pence kanat=zar kanatBoy=.55 duman',
    'dort:kertenkele kanat=alev kanatBoy=1.3 boyun=7 boynuz=yay kuyruk=alev bacak=7 bacakStil=parmak agiz=dis goz=keskin aura=alev yildiz boy=1.2');
  // 66: alev ruhu > ifrit > alev şahı
  L(66, 'ruh:alev goz=iri kulak=sivri',
    'ruh:cin el=alev boynuz=kanca tac=alev kivrim=1.3 duman',
    'dik govde=V ucar el=alev sirt=alev tac=alev boynuz=yay pelerin kizgin=1 kanat=alev aura=alev run boy=1.2');
  // 67: lav balçığı > magma kaplumbağası > volkan devi
  L(67, 'balcik desen=damar goz=iri',
    'dort:kabuk kabuk=diken kose sirt=alev desen=damar boyun=3 duman',
    'dik govde=fici kose tas desen=damar sirt=alev el=yumruk boynuz=koc boy=1.35 aura=alev duman');
  // 68: kor tayı > alev atı > kanatlı ateş küheylanı
  L(68, 'dort:at kuyruk=alev basOran=1.25 goz=iri',
    'dort:at yele=boyun kuyruk=alev boynuz=duz desen=simsek',
    'dort:at kanat=alev kanatBoy=1.3 kuyruk=alev boynuz=duz yele=boyun boy=1.25 aura=alev isik yildiz');
  // 69: kıvılcım serçesi > alev atmacası > güneş kuşu
  L(69, 'kus:serce kanat=alev kuyruk=alev goz=iri',
    'kus:kartal kanat=alev kuyruk=yelpaze tac=alev desen=pul',
    'kus:tavus kanat=alev kanatAcik=1 tac=sorguc kuyruk=alev boy=1.2 aura=isin kure=3');
  // 125: vazo ruhu > çaydanlık-kaplumbağa > semaver ejderi
  L(125, 'nesne:vazo goz=iri',
    'nesne:demlik el=pence ayakli duman',
    'nesne:semaver el=pence boynuz=yay tac=kavuk duman aura=alev boy=1.2');
  // 151: tüten tepe > lav sırtlı kaplumbağa > yanardağ boğası
  L(151, 'nesne:yanardag duman',
    'dort:kabuk kabuk=diken kose sirt=alev desen=damar duman',
    'dort:boga kose tas sirt=alev boynuz=koc desen=damar boy=1.3 aura=alev duman');
  // ---------------- SU ----------------
  // 1: su damlası tritonu > yunus-ejder > umman leviathan
  L(1, 'kus:serce gaga=konik kanatAcik=1 kuyruk=catal tac=tuy goz=iri basOran=1.3 yanak',
    'kus:kartal kanatAcik=1 tac=tuy kuyruk=yelpaze desen=pul goz=iri',
    'yilan kulak=yelpaze boynuz=yay sirt=yaprak biyik tac=hale kanat=tuy kanatBoy=1.2 boy=1.3 run kure=3');
  // 6: iribaş > kurbağa savaşçı > taçlı bataklık kralı
  L(6, 'balik:balik sisman goz=iri desen=benek',
    'kurbaga desen=benek kese sirt=diken',
    'iki:dino desen=benek sirt=yaprak tac=tac kese el=perde kuyruk=yok boy=1.25 run kure=2');
  // 13: fok yavrusu > buz fok > fildişi mors ruhu
  L(13, 'balik:fok goz=iri',
    'balik:fok sirt=kristal desen=benek tac=buz',
    'dort:fil tuylu agiz=fildisi kulak=yelpaze kuyruk=yuzgec sirt=kristal boy=1.25 aura=buz');
  // 18: su yılanı > yelpaze kulaklı deniz yılanı > derya ejderi
  L(18, 'yilan desen=benek goz=iri',
    'yilan kulak=yelpaze sirt=tuy desen=halka',
    'yilan boynuz=yay kulak=yelpaze sirt=yaprak kanat=zar biyik boy=1.3 aura run');
  // 22: elektrik balığı > volt yılanbalığı > fırtına ejderbalığı
  L(22, 'balik desen=simsek goz=iri',
    'yilan desen=simsek kulak=yelpaze',
    'balik:balik kuyruk=catal desen=simsek sirt=simsek kanat=kristal boy=1.2 aura=isin kure=3');
  // 23: salyangoz > yosun kabuklu salyangoz > kale kaplumbağası
  L(23, 'salyangoz goz=iri',
    'salyangoz desen=benek tac=yaprak boy=1.15',
    'dort:kabuk kabuk=kale boyun=4 sirt=yaprak run kure=2 boy=1.25');
  // 70: ahtapot > mürekkep büyücüsü > derin kraken
  L(70, 'ahtapot goz=iri',
    'ahtapot:kalamar desen=yildiz tac=hale',
    'ahtapot gozSayi=3 tac=tac kizgin=1 boy=1.35 run duman');
  // 71: yengeç > mercan kıskaçlı > mercan şövalyesi
  L(71, 'bocek:yengec goz=iri',
    'bocek:istakoz desen=halka',
    'dik govde=fici el=kiskac zirh desen=halka tac=tac sirt=kristal boy=1.2 kure=2');
  // 72: kaplumbağa yavrusu > ormanlı kaplumbağa > ada kaplumbağası
  L(72, 'dort:kabuk kabuk=kubbe goz=iri',
    'dort:kabuk kabuk=kubbe sirt=yaprak boyun=4 boynuz=duz',
    'dort:kabuk kabuk=ada boy=1.35 yildiz duman');
  // 73: fener balığı > kandil balığı > uçurum feneri
  L(73, 'balik:fener goz=iri',
    'balik:fener desen=yildiz yuzgec=uzun',
    'yilan desen=yildiz baslik agiz=dis gozSayi=3 boy=1.25 kure=4 duman');
  // 74: mercan filizi > mercan kalamarı > resif hükümdarı
  L(74, 'bitki:mercan goz=iri',
    'ahtapot:kalamar desen=benek tac=yaprak',
    'dik govde=kum el=dokunac sirt=kristal tac=tac pelerin boy=1.2 aura kure=3');
  // 100: balon balığı > dikenli balon > zehir reis
  L(100, 'balik:kirpi goz=iri',
    'balik:kirpi puf desen=benek',
    'balik:kirpi puf tac=tac sirt=diken kizgin=1 boy=1.2 duman');
  // 101: denizatı yavrusu > taçlı denizatı > deniz-at ejderi
  L(101, 'yilan:denizati goz=iri',
    'yilan:denizati tac=tuy kanat=yaprak',
    'dort:at kuyruk=yuzgec kulak=yelpaze yele=boyun kanat=zar boynuz=duz boy=1.2 aura isik');
  // 102: vatoz > pelerin vatoz > gece mantası
  L(102, 'balik:vatoz goz=iri',
    'balik:vatoz desen=halka kuyruk=diken',
    'balik:vatoz desen=yildiz boy=1.4 yildiz=12 isik');
  // 103: inci istiridyesi > istiridye perisi > inci hatun
  L(103, 'nesne:istiridye ucar goz=iri',
    'ruh:damla kanat=kelebek tac=hale el=yaprak',
    'dik govde=kum ucar tac=tac pelerin el=pence kanat=kristal boy=1.2 kure=5 yildiz');
  // 104: yunus > dalga yunusu > deniz şahı
  L(104, 'balik:yunus goz=iri',
    'balik:yunus desen=halka kanat=yaprak',
    'dort:at kuyruk=yuzgec kulak=yelpaze yele=boyun tac=tac boy=1.25 aura run');
  // 105: balina yavrusu > çizgili balina > umman ata
  L(105, 'balik:balina goz=iri',
    'balik:balina desen=serit sirt=yaprak',
    'balik:balina tac=tac sirt=kristal desen=yildiz boy=1.45 aura yildiz=10');
  // 133: kalamar > kara mürekkep > tek gözlü kraken
  L(133, 'ahtapot:kalamar goz=iri',
    'ahtapot:kalamar desen=halka kizgin=1',
    'ahtapot gozSayi=1 tac=tac boy=1.4 duman run');
  // 134: köpekbalığı yavrusu > benekli köpekbalığı > çekiçbaş
  L(134, 'balik:kopek goz=iri',
    'balik:kopek desen=benek sirt=diken',
    'balik:cekic desen=serit kizgin=1 boy=1.25 kure=2');
  // 135: kâğıt gemi > yelkenli ruh > hayalet kadırga
  L(135, 'nesne:gemi goz=iri',
    'nesne:gemi el=pence duman',
    'ruh:hayalet pelerin baslik el=pence tac=hilal boy=1.25 duman kure=3');
  // 136: ıstakoz > kıskaç bey > ıstakoz paşa
  L(136, 'bocek:istakoz goz=iri',
    'bocek:akrep desen=zirh',
    'dik govde=V el=kiskac zirh metal tac=sorguc pelerin boy=1.2 run');
  // 137: buz küpü > buzdağı kaplumbağası > buzul devi
  L(137, 'nesne:buzkup goz=iri',
    'dort:kabuk kose kabuk=diken desen=damar',
    'dik kose tas govde=fici sirt=kristal tac=buz el=pence boy=1.3 aura=buz');
  // 138: sarmal salyangoz > amonit > kadim sarmal
  L(138, 'salyangoz desen=serit goz=iri',
    'salyangoz desen=halka tac=kristal',
    'ahtapot gozSayi=3 tac=hale desen=halka boy=1.25 run kure=3');
  // 173: Su İyesi
  L(173, 'yilan biyik kulak=yelpaze sirt=tuy tac=hale kanat=zar boy=1.35 aura run kure=3');
  // ---------------- BİTKİ ----------------
  // 2: filiz > yapraklı pars > orman bekçisi
  L(2, 'dik govde=armut tac=mantar rc=#9a5a28 el=yaprak goz=iri yanak basOran=1.45 kanat=yaprak kanatBoy=.5',
    'dort:kedi kulak=yaprak kuyruk=yaprak yele=yele desen=benek sirt=yaprak yanak',
    'dik:agac govde=V boynuz=geyik el=yaprak sirt=yaprak burun=.3 goz=keskin run kure=3 boy=1.2');
  // 5: ipek böceği > koza > büyülü pervane
  L(5, 'bocek:tirtil goz=iri',
    'bocek:koza ucar desen=rumi',
    'bocek:guve kanat=kelebek kanatBoy=1.3 ucar tac=anten isik yildiz');
  // 9: mantar > yürüyen mantar > mantar ana
  L(9, 'bitki:mantar goz=iri',
    'iki:tavsan sirt=mantar kulak=yaprak',
    'bitki:mantar kol kok tac=mantar boy=1.25 duman kure=3');
  // 20: arı > bal arısı > arı hatun
  L(20, 'bocek:ari ucar goz=iri',
    'bocek:ari ucar kanatBoy=1.25 tac=anten desen=serit',
    'dik govde=kum ucar kanat=bocek el=pence tac=tac desen=serit boy=1.2 kure=3');
  // 75: tohum > fidan bey > çınar ata
  L(75, 'nesne:tohum tac=yaprak goz=iri',
    'dik govde=ince el=yaprak sirt=yaprak burun=.2 tac=yaprak',
    'dik:agac govde=fici el=yaprak boynuz=geyik sirt=yaprak tac=yaprak boy=1.35 aura run');
  // 76: kaktüs > kaktüs savaşçı > çöl bekçisi
  L(76, 'bitki:kaktus goz=iri',
    'bitki:kaktus cicek kol',
    'dik govde=V sirt=diken el=pence tac=sorguc desen=rumi boy=1.2 aura=isin');
  // 77: kapan çiçeği > ağızlı çiçek > yutan çiçek
  L(77, 'bitki:kapan goz=iri',
    'bitki:kapan kol',
    'yilan baslik agiz=dis sirt=yaprak tac=yaprak boy=1.3 duman');
  // 78: yosun > yosunlu ayı > yosun devi
  L(78, 'balcik desen=serit goz=iri',
    'dort:ayi tuylu sirt=yaprak',
    'dik govde=armut tuylu sirt=mantar el=yumruk boynuz=geyik boy=1.3 duman');
  // 123: lale > lalezar > lale devri perisi
  L(123, 'bitki:lale goz=iri',
    'bitki:lale kol',
    'dik govde=kum ucar el=yaprak tac=tac pelerin kanat=yaprak desen=cini boy=1.2 aura isik');
  // 140: yusufçuk > kız kuşu > zümrüt kanat ejderi
  L(140, 'bocek:yusufcuk goz=iri',
    'bocek:yusufcuk desen=serit kanatBoy=1.2',
    'dort:kertenkele kanat=bocek kanatBoy=1.4 boyun=5 kuyruk=ince desen=serit boy=1.2 isik');
  // 141: çekirge > orak kol > orak savaşçı
  L(141, 'bocek:cekirge goz=iri',
    'bocek:mantis',
    'dik govde=ince el=kilic kanat=bocek tac=sorguc zirh boy=1.2 run');
  // 145: nar > nar çiçeği > nar sultanı
  L(145, 'bitki:nar goz=iri',
    'bitki:nar kol tac=yaprak',
    'dik govde=armut el=yaprak tac=tac pelerin kanat=yaprak boy=1.2 kure=4');
  // 155: koruk > salkım > bağbozumu
  L(155, 'bitki:uzum goz=iri',
    'bitki:uzum kol tac=yaprak',
    'dik govde=armut el=yaprak sirt=yaprak tac=yaprak kok boy=1.2 kure=5 duman');
  // ---------------- NORMAL ----------------
  // 3: pamuk tavşan > yumuşak kulaklı > bulut tavşan
  L(3, 'dort:tavsan kulak=yuvarlak yun tuylu goz=iri',
    'iki:tavsan kulak=sarkik tuylu kuyruk=puf',
    'ruh:bulut kulak=uzun tac=tac el=pence yildiz isik');
  // 17: kedi yavrusu > pars > arslan bey
  L(17, 'dort:kedi goz=iri',
    'dort:kedi desen=benek kuyruk=puskul',
    'dort:kedi yele=yele kuyruk=puskul kanat=tuy boy=1.25 goz=keskin aura isik');
  // 19: kuzu > bulut koç > fırtına koç
  L(19, 'dort:koyun goz=iri',
    'dort:koyun boynuz=koc yun',
    'dort:koyun boynuz=koc sirt=simsek kanat=tuy boy=1.25 aura=isin');
  // 106: rakun > maskeli > gece hırsızı
  L(106, 'dort:rakun kuyrukHalka goz=iri',
    'iki:ayi kulak=yuvarlak kuyruk=puf',
    'iki:ayi kulak=yuvarlak kuyruk=puf pelerin el=pence tac=hilal duman');
  // 107: oğlak > dağ keçisi > sarp boynuz
  L(107, 'dort:keci goz=iri',
    'dort:keci boynuz=yay sirt=kaya',
    'dort:keci boynuz=kanca sirt=kristal kanat=tuy boy=1.2 aura');
  // 108: enik > çoban iti > kangal bey
  L(108, 'dort:kurt kulak=sarkik burun=.5 goz=iri',
    'dort:kurt kulak=sarkik desen=eyer yele=yele',
    'dort:kurt kulak=sarkik desen=eyer zirh tac=sorguc boy=1.3 run');
  // 109: tilki > üç kuyruk > dokuz kuyruk
  L(109, 'dort:tilki goz=iri',
    'dort:tilki kuyrukSayi=3 tac=hilal',
    'dort:tilki kuyrukSayi=5 tac=hale boy=1.2 aura kure=3 yildiz');
  // 110: ayı yavrusu > boz ayı > dağ ayısı
  L(110, 'dort:ayi goz=iri',
    'dort:ayi desen=eyer sirt=kaya',
    'iki:ayi el=pence boynuz=geyik tac=yaprak boy=1.3 aura run');
  // 120: köşek > hörgüç > kervanbaşı
  L(120, 'dort:deve goz=iri',
    'dort:deve desen=cini',
    'dort:deve desen=cini tac=kavuk kanat=tuy boy=1.2 kure=3');
  // 139: kunduz > barajcı > kunduz usta
  L(139, 'dort:kunduz goz=iri',
    'dort:kunduz desen=serit',
    'iki:ayi kuyruk=kalin el=kurek kulak=yuvarlak tac=kavuk run');
  // 154: mızrap > bağlama kuşu > ozan saz
  L(154, 'kus:serce goz=iri',
    'kus:balikcil tac=tuy',
    'kus:tavus tac=tuy kanatAcik=1 desen=rumi yildiz isik');
  // 161: darbuka > davulcu > mehter kös
  L(161, 'nesne:davul goz=iri',
    'nesne:davul el=pence ayakli',
    'dik govde=fici desen=rumi el=yumruk tac=kavuk pelerin boy=1.2 run');
  // ---------------- RÜZGÂR ----------------
  // 4: serçe > fırtına kuşu > tufan kartalı
  L(4, 'kus:serce gaga=konik goz=iri',
    'kus:serce kuyruk=catal tac=tuy kanatAcik=1',
    'kus:kartal tac=sorguc kuyruk=yelpaze boy=1.25 aura=isin isik');
  // 29: baykuş > gece baykuşu > bilge baykuş
  L(29, 'kus:baykus goz=iri',
    'kus:baykus kanatAcik=1 desen=yildiz',
    'kus:baykus tac=sorguc boy=1.2 gozSayi=3 run kure=3 yildiz');
  // 79: uçurtma > kâğıt kanat > rüzgâr gülü
  L(79, 'nesne:ucurtma ucar goz=iri',
    'kus:serce kanatAcik=1 desen=cini',
    'nesne:firildak ucar el=pence tac=hale aura=isin duman');
  // 80: hindiba > karahindiba > tüy fırtınası
  L(80, 'bitki:cicek sivriYaprak yaprakSayi=10 goz=iri',
    'bitki:karahindiba',
    'ruh:bulut kulak=tuy tac=tuy kanat=tuy yildiz=12 duman');
  // 81: doğan > kaya doğanı > gök doğanı
  L(81, 'kus:kartal goz=iri',
    'kus:kartal desen=pul kuyruk=catal',
    'kus:kartal kanatAcik=1 tac=sorguc kanat=kristal boy=1.3 aura isik');
  // 82: burgaç > girdap > girdap hanı
  L(82, 'ruh kivrim=1.4 kulak=yelpaze goz=iri',
    'ruh el=dokunac desen=halka duman',
    'yilan kulak=yelpaze tac=tac biyik kanat=tuy aura=isin duman');
  // 132: fırıldak > yel değirmeni > değirmen hanı
  L(132, 'nesne:firildak goz=iri',
    'nesne:firildak el=pence ayakli',
    'dik govde=ince kose el=kurek kanat=bocek tac=sorguc metal run');
  // 152: yağmur bulutu > alkım kuşu > ebem kuşağı
  L(152, 'ruh:bulut goz=iri',
    'kus:serce kuyruk=yelpaze kanatAcik=1',
    'kus:tavus kanatAcik=1 tac=hale yildiz=12 isik aura');
  // 158: püskül > kilim vatoz > uçan halı
  L(158, 'ruh desen=cini goz=iri',
    'balik:vatoz desen=cini',
    'balik:vatoz desen=rumi tac=sorguc boy=1.35 kure=3 yildiz');
  // 165: Tulpar
  L(165, 'dort:at kanat=tuy kanatBoy=1.4 yele=boyun boynuz=duz boy=1.35 aura=isin isik yildiz');
  // ---------------- ELEKTRİK ----------------
  // 10: kirpi > şimşek kirpi > yıldırım kirpisi
  L(10, 'dort:kirpi goz=iri',
    'dort:kirpi sirt=simsek kuyruk=simsek',
    'iki:dino sirt=simsek kuyruk=simsek el=pence boy=1.3 aura=isin kure=3');
  // 11: pil > şarj robotu > megavolt
  L(11, 'nesne:pil goz=iri',
    'dik govde=kum metal el=kiskac cekirdek',
    'dik govde=V metal el=yumruk cekirdek zirh sirt=simsek kanat=kristal boy=1.2 aura=isin run');
  // 21: robit > robotek > titanbot
  L(21, 'nesne:robot goz=iri',
    'dik govde=kare metal el=kiskac kose',
    'dik govde=V metal el=yumruk kose zirh boy=1.25 cekirdek run kure=2');
  // 88: tel > kablo yılanı > gerilim hanı
  L(88, 'yilan:tel goz=iri',
    'yilan:tel sirt=simsek',
    'yilan sirt=simsek tac=tac kanat=kristal boy=1.25 aura=isin kure=3');
  // 89: ampul > ışıldak > kandil volt
  L(89, 'nesne:ampul goz=iri',
    'nesne:ampul el=pence ayakli',
    'dik govde=armut el=yumruk boynuz=duz cekirdek metal tac=hale boy=1.25 aura=isin');
  // 90: çakmak kedi > şimşek pati > yıldırım pars
  L(90, 'dort:kedi desen=simsek goz=iri',
    'dort:kedi desen=simsek kuyruk=simsek kulak=puskul',
    'dort:kedi kuyruk=simsek sirt=simsek desen=kaplan kanat=kristal boy=1.25 aura=isin kure=2');
  // 91: gürlek > gür kuş > gök gürler
  L(91, 'kus:serce desen=simsek goz=iri',
    'kus:kartal desen=simsek tac=tuy',
    'kus:kartal kanatAcik=1 desen=simsek kuyruk=catal tac=sorguc boy=1.3 aura=isin isik');
  // 111: bobin > tesla can > tesla hanı
  L(111, 'nesne:bobin goz=iri',
    'dik metal el=kiskac govde=ince cekirdek',
    'dik metal el=yumruk govde=kum cekirdek sirt=simsek tac=hale kure=4 aura=isin');
  // 112: mıknatıs > manyetis > manyetar
  L(112, 'nesne:miknatis goz=iri',
    'nesne:miknatis el=pence ucar',
    'dik metal kose govde=kare el=yumruk zirh kure=4 run');
  // 113: çakım > şimşek ruhu > gök çakan
  L(113, 'ruh desen=simsek goz=iri',
    'ruh el=dokunac desen=simsek duman',
    'kus:balikcil kanat=kristal kanatAcik=1 desen=simsek tac=hale aura=isin isik');
  // 114: volt ayak > kırk volt > bin ayak
  L(114, 'bocek:kirkayak goz=iri',
    'bocek:kirkayak tuylu',
    'yilan:solucan desen=simsek sirt=simsek tac=anten boy=1.25 aura=isin');
  // 115: diken volt > çakır kirpi > fırtına kirpi
  L(115, 'dort:kirpi goz=iri',
    'iki:dino sirt=kirpi',
    'iki:dino sirt=kirpi el=pence kanat=kristal boy=1.2 aura=isin');
  // 116: karınca > volt karınca > akım kraliçesi
  L(116, 'bocek:karinca goz=iri',
    'bocek:karinca desen=simsek',
    'dik govde=kum ucar kanat=bocek tac=tac el=pence desen=simsek boy=1.2 kure=3');
  // 117: direk > paratoner zürafa > şimşek boyun
  L(117, 'dort:zurafa goz=iri',
    'dort:zurafa desen=benek boynuz=duz',
    'dort:zurafa desen=benek boynuz=duz sirt=simsek kanat=tuy aura=isin');
  // 118: balon > volt balon > zeplin hanı
  L(118, 'nesne:balon ucar goz=iri',
    'nesne:balon ucar desen=simsek',
    'nesne:zeplin ucar el=pence tac=sorguc kure=3');
  // 119: akım > volt timsah > gerilim timsahı
  L(119, 'dort:timsah goz=iri',
    'dort:timsah sirt=simsek',
    'iki:dino burun=1.6 agiz=dis sirt=simsek kanat=zar boy=1.2 aura=isin');
  // ---------------- BUZ ----------------
  // 12: kar yavrusu > buz ayısı > kutup kaanı
  L(12, 'dort:ayi yun kulak=yuvarlak goz=iri',
    'dort:ayi tuylu sirt=kristal',
    'dik:ayi govde=fici tuylu el=pence tac=buz sirt=kristal boy=1.2 aura=buz');
  // 28: penguen > buz penguen > buz hakanı
  L(28, 'kus:penguen goz=iri',
    'kus:penguen tac=buz',
    'kus:penguen tac=tac pelerin boy=1.25 aura=buz kure=3');
  // 92: kar tanesi > kırağı ruhu > ayaz kristali
  L(92, 'nesne:kartanesi ucar goz=iri',
    'ruh tac=buz kulak=yelpaze',
    'nesne:kartanesi ucar el=pence tac=buz boy=1.3 aura=buz yildiz');
  // 93: ak tilki > kar tilkisi > ayaz tilkisi
  L(93, 'dort:tilki tuylu goz=iri',
    'dort:tilki tuylu sirt=kristal',
    'dort:tilki tuylu kuyrukSayi=3 tac=buz boy=1.2 aura=buz isik');
  // 94: kardan adam > kardan bey > ayaz alp
  L(94, 'nesne:kardan goz=iri',
    'nesne:kardan el=pence tac=kavuk',
    'dik govde=kum kose el=yumruk sirt=kristal tac=buz boy=1.25 aura=buz');
  // 95: mamut yavrusu > buz mamutu > kutup mamutu
  L(95, 'dort:fil tuylu goz=iri',
    'dort:fil tuylu agiz=fildisi',
    'dort:fil tuylu agiz=fildisi sirt=kristal boy=1.3 aura=buz duman');
  // 96: kırç > kırağı ruhu > ayaz kraliçe
  L(96, 'ruh:damla tac=buz goz=iri',
    'ruh tac=buz el=dokunac',
    'dik ucar govde=kum pelerin tac=buz el=pence kanat=kristal aura=buz isik');
  // 159: kar küresi > kar taneli > kış sarayı
  L(159, 'nesne:kure ucar tac=buz goz=iri',
    'nesne:kure el=pence',
    'nesne:kule tac=buz el=pence aura=buz yildiz');
  // 172: Ayaz Ata
  L(172, 'dik govde=kum tuylu tac=buz el=pence favori yele boy=1.35 aura=buz yildiz');
  // ---------------- TAŞ ----------------
  // 7: çakıl > kaya adam > dağ zırhı
  L(7, 'dort:kabuk kose kabuk=yok kuyruk=yok burun=.2 tas goz=iri',
    'dik govde=fici kose tas el=yumruk poz=yan burun=.2',
    'dik govde=V kose tas el=yumruk poz=savas sirt=kaya burun=.15 goz=keskin boy=1.15 run');
  // 16: köstebek > tünel başı > yer altı hanı
  L(16, 'dort:kostebek goz=iri',
    'dik:kostebek el=kurek burun=1',
    'dik:kostebek el=kurek boynuz=matkap govde=V boy=1.2 run');
  // 84: balbal > taş totem > totem ata
  L(84, 'nesne:totem kose goz=iri',
    'nesne:totem kose el=yumruk',
    'nesne:totem kose el=yumruk tac=sorguc boy=1.3 run aura');
  // 86: kuvars > ametist keçi > elmas alp
  L(86, 'nesne:kristal ucar goz=iri',
    'dort:keci sirt=kristal boynuz=kristal',
    'dik kose tas govde=V sirt=kristal boynuz=kristal el=kilic boy=1.2 aura yildiz');
  // 87: tosun > boynuz toş > kaya gergedan
  L(87, 'dort:boga burun=.4 goz=iri',
    'dort:boga boynuz=duz',
    'dort:boga boynuz=matkap zirh sirt=kaya boy=1.3 run');
  // 142: göktaşı > kuyruklu yıldız > yıldız kayan
  L(142, 'nesne:kaya kose goz=iri',
    'ruh kanat=kristal duman',
    'kus:kartal kanat=kristal kanatAcik=1 tac=hale boy=1.2 aura=isin yildiz');
  // 144: kum kurdu > toprak ağız > çöl ejderi
  L(144, 'bocek:tirtil desen=zirh kose goz=iri',
    'yilan:solucan desen=zirh',
    'dort:kertenkele kanat=zar sirt=diken boyun=5 aura');
  // 149: tuğla > burç > kale bey
  L(149, 'nesne:kule goz=iri',
    'nesne:kule el=yumruk',
    'dik kose govde=kare tas el=yumruk tac=tac pelerin run');
  // 168: Tepegöz
  L(168, 'dik govde=fici gozSayi=1 boynuz=duz el=yumruk kose boy=1.35 tas run aura');
  // ---------------- HAYALET ----------------
  // 14: hayalet > gölge şeytan > kâbus
  L(14, 'ruh goz=iri',
    'ruh boynuz=duz el=pence duman',
    'ruh boynuz=yay el=pence gozSayi=3 kizgin=1 pelerin duman aura');
  // 15: fener > ruh fener > gece feneri
  L(15, 'ruh:fener goz=iri',
    'ruh:fener el=dokunac kure=2',
    'ruh:fener el=dokunac tac=hale boy=1.15 kure=4 duman');
  // 25: bez bebek > ip kukla > kukla ustası
  L(25, 'dik govde=armut desen=cini el=yumruk goz=iri',
    'dik govde=ince desen=cini poz=acik',
    'dik govde=V desen=rumi tac=kavuk pelerin el=pence duman run');
  // 32: fitil > şamdan ruhu > avize hanı
  L(32, 'nesne:mum goz=iri',
    'nesne:samdan el=alev',
    'nesne:kandil ucar el=alev tac=alev boy=1.2 kure=4 duman');
  // 33: fısıltı > uğultu > feryat
  L(33, 'ruh kulak=yelpaze goz=iri',
    'ruh:cin el=dokunac agiz=acik duman',
    'ruh:cin el=pence agiz=genis gozSayi=3 pelerin baslik duman aura');
  // 34: kemik köpeği > kafatası > kemik şah
  L(34, 'dort:iskelet kemik goz=iri',
    'dik govde=ince el=pence burun=.6 kose desen=zirh',
    'dik govde=V el=pence tac=tac pelerin boynuz=yay desen=zirh duman run');
  // 35: göz küresi > göz gezer > bin bakış
  L(35, 'nesne:kure gozSayi=1 ucar goz=iri',
    'ahtapot gozSayi=1',
    'ahtapot gozSayi=5 tac=tac boy=1.2 kure=3 duman');
  // 36: sandık > sandık ağız > hazine hortlağı
  L(36, 'nesne:sandik goz=iri',
    'nesne:sandik agiz=dis el=pence',
    'nesne:sandik agiz=genis el=pence boynuz=yay boy=1.3 gozSayi=3 kure=3');
  // 37: pus balığı > sis yüzgeç > batık ejder
  L(37, 'balik desen=yildiz goz=iri',
    'balik:kopek desen=halka duman',
    'yilan kanat=zar biyik boynuz=duz sirt=tuy duman aura');
  // 146: kabak > oyuk kabak > kabak baba
  L(146, 'nesne:kabak goz=iri',
    'nesne:kabak agiz=dis ucar',
    'nesne:kabak el=pence agiz=genis boy=1.3 duman kure=3');
  // 147: sargı > sargılı > sargı sultan
  L(147, 'dik sargi govde=armut goz=iri',
    'dik sargi govde=ince',
    'dik sargi govde=V tac=tac pelerin run duman');
  // 171: Erlik
  L(171, 'dik ucar govde=V pelerin boynuz=koc el=pence kizgin=1 sirt=alev aura=alev duman run');
  // ---------------- KARANLIK ----------------
  // 26: yarasa > gece kanat > zifir kanat
  L(26, 'kus:yarasa goz=iri',
    'kus:yarasa kanatBoy=1.2',
    'kus:yarasa kanatBoy=1.4 boynuz=duz boy=1.2 duman aura');
  // 38: kömür > kara pati > zifir pençe
  L(38, 'dort:kedi kulak=kesik kuyruk=ince goz=iri',
    'dort:kedi kuyruk=puskul desen=kaplan ayak=pence',
    'iki:kurt el=pence kulak=sivri kuyruk=ince goz=yarik duman');
  // 39: kuzgun > kara kuzgun > kuzgun şah
  L(39, 'kus:serce gaga=kalin goz=iri',
    'kus:kartal gaga=kalin kuyruk=catal',
    'kus:kartal gaga=kanca kanatAcik=1 tac=sorguc boy=1.2 gozSayi=3 duman');
  // 40: gölge tilki > ay çakalı > gece börüsü
  L(40, 'dort:tilki kulak=sivri goz=iri',
    'dort:kurt tac=hilal desen=eyer',
    'iki:kurt yele=yele el=pence kuyruk=puf goz=keskin boy=1.2 tac=hilal aura');
  // 41: örümcek > ağ dokur > zifir ağ
  L(41, 'bocek:orumcek goz=iri',
    'bocek:orumcek desen=halka',
    'bocek:orumcek desen=goz boy=1.25 duman');
  // 42: cin > cinbaz > cin kaanı
  L(42, 'ruh:cin kulak=sivri goz=iri',
    'ruh:cin el=pence boynuz=kanca',
    'dik govde=V ucar el=alev boynuz=yay tac=kavuk pelerin duman aura');
  // 43: güve tırtılı > kara güve > tutulma güvesi
  L(43, 'bocek:tirtil tuylu goz=iri',
    'bocek:guve ucar desen=goz',
    'bocek:guve ucar kanatBoy=1.3 tac=hilal yildiz');
  // 129: ebrulu kertenkele > bukalemun > alaca
  L(129, 'dort:kertenkele kuyruk=kivrik desen=benek goz=iri',
    'iki:dino kuyruk=kivrik desen=halka',
    'dort:kertenkele kuyruk=kivrik desen=rumi tac=sorguc run duman');
  // 130: ay ruhu > yarımay baykuşu > dolunay
  L(130, 'ruh tac=hilal goz=iri',
    'kus:baykus tac=hilal',
    'dik ucar govde=kum tac=hilal pelerin el=pence aura yildiz');
  // 167: Karakoncolos
  L(167, 'iki:kurt tuylu boynuz=yay el=pence gozSayi=3 kizgin=1 boy=1.3 duman aura');
  // ---------------- ZEHİR ----------------
  // 44: fıslan > zehir diş > kobra hanı
  L(44, 'yilan desen=benek burun=.3 goz=iri',
    'yilan agiz=dis desen=benek',
    'yilan baslik tac=tac boy=1.2 duman');
  // 45: benek kurbağa > zehir benek > ağu sultanı
  L(45, 'kurbaga desen=halka goz=iri',
    'kurbaga desen=benek sigil',
    'iki:dino desen=benek kuyruk=kalin sirt=mantar tac=tac duman');
  // 46: akrep > kuyruk iğne > akrep şah
  L(46, 'bocek:akrep goz=iri',
    'bocek:akrep desen=zirh kose',
    'bocek:akrep tac=tac boy=1.2 run');
  // 24: çamur balçığı > balçık golem > bataklık kalbi
  L(24, 'balcik goz=iri',
    'dik govde=armut tas el=yumruk desen=damar',
    'balcik kol dev desen=damar tac=yaprak duman kure=3');
  // 47: asit damla > asit solucan > erime hanı
  L(47, 'balcik desen=halka kol goz=iri',
    'yilan:solucan desen=benek',
    'ahtapot desen=halka duman');
  // 48: denizanası > ağu dalga > ağu taç
  L(48, 'ahtapot:medusa goz=iri',
    'ahtapot:medusa tac=hale',
    'ahtapot:medusa tac=tac boy=1.2 kure=3');
  // 49: küf > küf baş > küf kral
  L(49, 'balcik desen=benek goz=iri',
    'dort:kostebek sirt=mantar',
    'dik govde=armut sirt=mantar el=dokunac tac=mantar duman');
  // 127: petek > kovan > bal kalesi
  L(127, 'nesne:petek goz=iri',
    'nesne:petek el=pence',
    'nesne:kule el=pence tac=tac kure=4');
  // 148: kazan > fokur kazan > cadı kazanı
  L(148, 'nesne:kazan goz=iri',
    'nesne:kazan el=pence duman',
    'nesne:kazan el=dokunac gozSayi=3 boy=1.3 duman kure=3');
  // 164: Şahmeran
  L(164, 'yilan baslik tac=tac desen=pul boy=1.35 aura run yildiz');
  // ---------------- METAL ----------------
  // 30: uğur böceği > uğur böcek > zırh böcek
  L(30, 'bocek:ugur goz=iri',
    'bocek:ugur kanat=bocek',
    'bocek:gergedan desen=zirh boy=1.2 run');
  // 50: vida > dişli yar > çark alp
  L(50, 'nesne:vida goz=iri',
    'dik metal kose govde=kum el=kurek',
    'dik metal kose govde=V el=kilic zirh boy=1.2 run');
  // 51: sac > çelik kuş > kılıç kanat
  L(51, 'kus:serce desen=zirh goz=iri',
    'kus:kartal desen=zirh kuyruk=catal',
    'kus:kartal kanatAcik=1 kanat=kristal desen=zirh tac=sorguc aura');
  // 52: zırhlı > zırh bey > kalkan şah
  L(52, 'dort:kostebek zirh goz=iri',
    'dik govde=fici zirh el=yumruk metal',
    'dik govde=V zirh metal el=kilic pelerin tac=sorguc run');
  // 53: teneke böcek > pirinç böcek > tunç boynuz
  L(53, 'bocek:ugur desen=zirh goz=iri',
    'bocek:karinca desen=zirh',
    'bocek:gergedan boy=1.3 run');
  // 54: cevher kirpi > cevher taş > maden alp
  L(54, 'dort:kirpi sirt=kristal kose goz=iri',
    'dik govde=fici kose tas sirt=kristal el=yumruk',
    'dik govde=V kose tas sirt=kristal el=yumruk tac=kristal boy=1.3 aura yildiz');
  // 126: gülle > topçu > şahi top
  L(126, 'nesne:top goz=iri',
    'dik govde=fici metal el=yumruk',
    'dik govde=fici metal el=yumruk tac=sorguc zirh duman');
  // 131: kalkan > siperli > sipahi kalkan
  L(131, 'nesne:kalkan goz=iri',
    'dik metal zirh govde=kare el=yumruk',
    'dort:at zirh tac=sorguc run');
  // 150: dişli > çarkıfelek > saat çark
  L(150, 'nesne:disli goz=iri',
    'nesne:saat',
    'dik metal govde=kum el=pence tac=hale kure=3');
  // 153: hançer > yatağan > kılıç ruhu
  L(153, 'nesne:kilic ucar goz=iri',
    'ruh el=kilic',
    'dik ucar govde=V el=kilic pelerin zirh tac=sorguc aura');
  // 160: çıngırak > tunç can > kule başı
  L(160, 'nesne:can goz=iri',
    'nesne:can el=pence',
    'nesne:can el=yumruk tac=hilal boy=1.3 run');
  // ---------------- EJDER ----------------
  // 27: ejdin > pul zırh > gök ejder
  L(27, 'dort:kertenkele kanat=zar kanatBoy=.5 goz=iri',
    'iki:dino kanat=zar sirt=plaka',
    'dort:kertenkele kanat=zar boyun=8 boynuz=duz bacak=8 bacakStil=parmak boy=1.2 aura');
  // 31: billur tilki > billur kanat > billur ejder
  L(31, 'dort:tilki kuyruk=kristal sirt=kristal goz=iri',
    'kus:kartal kanat=kristal kanatAcik=1 tac=kristal kuyruk=catal',
    'dort:kertenkele kanat=kristal boyun=7 bacak=8 bacakStil=parmak sirt=kristal boynuz=kristal boy=1.2 aura yildiz');
  // 83: kum solucan > çöl solucan > kum ejderi
  L(83, 'yilan:solucan goz=iri',
    'yilan:solucan desen=zirh boy=1.2',
    'yilan boynuz=yay sirt=diken kanat=zar aura');
  // 85: fosil > fosil kemik > fosil ejder
  L(85, 'dort:iskelet kemik kuyruk=zincir goz=iri',
    'iki:dino desen=zirh kuyruk=zincir',
    'dort:kertenkele boyun=9 kemik kanat=zar kuyruk=zincir bacak=8 bacakStil=parmak duman');
  // 97: evrek > evren yılanı > evren hanı
  L(97, 'yilan desen=yildiz goz=iri',
    'yilan desen=yildiz kanat=bocek',
    'yilan desen=yildiz kanat=kelebek tac=hale biyik aura yildiz');
  // 98: pençe > kaya ejderi > dağ ejderi
  L(98, 'dort:kertenkele kose goz=iri',
    'iki:dino kose sirt=kaya',
    'dort:kertenkele kose kanat=zar sirt=kaya boyun=6 bacak=7 bacakStil=parmak boynuz=yay run');
  // 99: tek baş > iki baş > beş baş
  L(99, 'dort:kertenkele boyun=3 goz=iri',
    'dort:kertenkele basSayi=2 boyun=5',
    'dort:kertenkele basSayi=5 boyun=7 bacak=7 bacakStil=parmak aura');
  // 169: Yelbegen
  L(169, 'dort:kertenkele basSayi=7 boyun=8 kanat=zar bacak=8 bacakStil=parmak boy=1.25 aura=alev duman');
  // ---------------- PERİ ----------------
  // 55: çiğdem > çiğ perisi > şafak perisi
  L(55, 'bitki:cicek goz=iri',
    'ruh kanat=kelebek kulak=yaprak tac=yaprak',
    'ruh kanat=bocek tac=hale el=yaprak kulak=yaprak isik yildiz');
  // 56: ponpon > pamuk pus > rüya bulutu
  L(56, 'dort:koyun yun burun=.2 kulak=yuvarlak goz=iri',
    'ruh:bulut kulak=yuvarlak',
    'ruh:bulut kulak=sarkik tac=hilal el=dokunac boy=1.2 yildiz kure=3');
  // 57: yıldıza > ışıltan > gök yıldız
  L(57, 'ruh:damla kulak=kesik tac=hale goz=iri',
    'ruh kanat=kristal tac=hale',
    'kus:tavus kanat=kristal kanatAcik=1 tac=hale aura=isin yildiz');
  // 58: ay zıpı > ay sekmen > ay tavşanı
  L(58, 'dort:tavsan goz=iri',
    'iki:tavsan',
    'iki:tavsan tac=hilal desen=yildiz boy=1.2 isik yildiz');
  // 59: ceylan > ışık ceylan > nur geyik
  L(59, 'dort:geyik kulak=sivri goz=iri',
    'dort:geyik boynuz=duz desen=benek',
    'dort:geyik boynuz=geyik tac=hale boy=1.2 aura isik');
  // 60: nergis > sümbül > gül sultan
  L(60, 'bitki:cicek sivriYaprak goz=iri',
    'bitki:cicek yaprakSayi=6 sivriYaprak kol',
    'bitki:cicek yaprakSayi=8 tac=tac boy=1.2 kure=3');
  // 128: çini > fağfur > iznik hanı
  L(128, 'nesne:vazo desen=cini goz=iri',
    'nesne:vazo desen=cini el=pence',
    'dik govde=armut desen=cini tac=kavuk el=pence aura');
  // 157: ayna > sırlı ayna > ayna saray
  L(157, 'nesne:ayna ucar goz=iri',
    'ruh desen=yildiz kanat=kristal',
    'dik ucar govde=V kose kanat=kristal tac=kristal aura yildiz');
  // 170: Umay
  L(170, 'kus:kartal kanat=tuy kanatAcik=1 tac=hale kuyruk=yelpaze boy=1.35 aura=isin isik yildiz');
  // ---------------- RUH ----------------
  // 61: nazarlık > göz bekçi > nazar bey
  L(61, 'nesne:kure gozSayi=1 ucar desen=halka goz=iri',
    'ruh gozSayi=1 el=dokunac',
    'dik ucar govde=V gozSayi=1 pelerin tac=kavuk el=pence aura run');
  // 62: fincan > telveci > falcıbaşı
  L(62, 'nesne:fincan goz=iri',
    'nesne:demlik el=pence duman',
    'nesne:fincan ucar el=pence tac=kavuk boy=1.3 duman kure=3');
  // 63: mahmur > rüya yiyen > düş hanı
  L(63, 'dort:tapir goz=iri',
    'dort:tapir desen=yildiz',
    'iki:ayi hortum=.6 tac=hilal desen=yildiz yildiz');
  // 64: sezgi > zihin pus > akıl hanı
  L(64, 'dort:kedi kulak=genis tuylu goz=iri',
    'dik govde=ince ucar kulak=genis el=pence tac=hale',
    'dik govde=kum ucar kulak=genis tac=kristal pelerin gozSayi=3 aura kure=3');
  // 65: tılsım > muskacı > tılsım hanı
  L(65, 'nesne:muska goz=iri',
    'ruh baslik el=pence desen=rumi',
    'dik govde=V pelerin desen=rumi tac=sorguc el=pence ucar run aura');
  // 124: zerre > zaman baz > asır bekçisi
  L(124, 'nesne:kumsaati goz=iri',
    'nesne:kumsaati el=pence',
    'dik govde=kum metal pelerin el=kilic tac=hale run kure=3');
  // 143: uydu > halka gezen > gök küre
  L(143, 'nesne:robot ucar goz=iri',
    'nesne:kure ucar kure=2',
    'nesne:kure ucar el=pence tac=hale kure=4 yildiz');
  // 156: pusula > usturlap > yıldız nâme
  L(156, 'nesne:pusula goz=iri',
    'nesne:kure ucar el=pence',
    'dik ucar govde=kum pelerin tac=kavuk el=pence desen=yildiz run yildiz');
  // 162: varak > defter hanı > büyük kitap
  L(162, 'nesne:kitap goz=iri',
    'kus:baykus desen=serit',
    'nesne:kitap ucar el=pence tac=kavuk boy=1.3 run duman');
  // 122: kandil > lamba cini > cin sultan
  L(122, 'nesne:kandil goz=iri',
    'ruh:cin el=pence duman',
    'ruh:cin el=pence tac=kavuk pelerin baslik aura duman');
  // 121: yelpaze > tavus > şah tavus
  L(121, 'kus:serce kuyruk=yelpaze goz=iri',
    'kus:tavus',
    'kus:tavus tac=tac aura yildiz');
  // 163: Zümrüdüanka
  L(163, 'kus:tavus kanat=alev kanatAcik=1 tac=sorguc boy=1.35 aura=alev isik yildiz');
  // 166: Bozkurt
  L(166, 'dort:kurt yele=yele tac=hale boy=1.35 goz=keskin aura=isin run yildiz');
})();
