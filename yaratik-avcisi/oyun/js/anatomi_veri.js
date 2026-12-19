"use strict";
// =====================================================================
//  v19 — OTTOMON ANATOMİ VERİSİ
//  Her soy için 3 aşamanın iskelet planı + belirleyici parçaları.
//  Biçim: "plan:tip anahtar=değer bayrak ..."  (renkler eski tasarımdan gelir)
// =====================================================================
const AN_VERI = {};
(function () {
  const V = AN_VERI, L = (i, ...st) => { V[i] = st; };
  // ---- 0: Kıvılay > Alazbörü > Kızılbörü (köz ruhlu kurt)
  L(0, 'dort:kurt kuyruk=alev kulak=sivri burun=.5',
    'dort:kurt kuyruk=alev kulak=puskul sirt=alev desen=kaplan ayak=pence',
    'dort:kurt kuyruk=alev kulak=sivri boynuz=yay yele=yele kanat=alev agiz=dis ayak=pence goz=keskin boy=1.15');
  // ---- 1: Damlay > Dalgaçar > Ummanyar
  L(1, 'ruh:damla kulak=yelpaze',
    'balik:yunus kulak=yelpaze sirt=tuy',
    'dort:kabuk kabuk=diken boynuz=duz kuyruk=yuzgec boyun=6 sirt=yaprak agiz=dis goz=keskin');
  // ---- 2: Filizen > Yaprakbars > Koruhan
  L(2, 'bitki:filiz',
    'dort:kedi kulak=yaprak kuyruk=yaprak yele=yele desen=benek',
    'dik:agac govde=V boynuz=geyik el=yaprak sirt=yaprak burun=.3 goz=keskin');
  // ---- 3: Pamuksu > Yumkulak > Bulutay
  L(3, 'dort:tavsan kulak=yuvarlak yun tuylu',
    'dort:tavsan kulak=sarkik tuylu kuyruk=puf',
    'ruh:bulut kulak=uzun tac=tac el=pence');
  // ---- 4: Yelka > Borankuş > Tufankartal
  L(4, 'kus:serce gaga=konik',
    'kus:serce kuyruk=catal tac=tuy kanatAcik=1',
    'kus:kartal tac=tuy kuyruk=yelpaze boy=1.15');
  // ---- 5: İpekur > Kozalit > Pervane
  L(5, 'bocek:tirtil', 'bocek:koza ucar', 'bocek:guve kanat=kelebek ucar');
  // ---- 6: Fokurtay > Gölbaga > Sazkıral
  L(6, 'kurbaga', 'kurbaga desen=benek', 'kurbaga tac=tac sirt=yaprak boy=1.3');
  // ---- 7: Çakılon > Kayatur > Dağzırh
  L(7, 'dort:kabuk kose kabuk=yok kuyruk=yok burun=.2 tas',
    'dik govde=fici kose tas el=yumruk poz=yan burun=.2',
    'dik govde=V kose tas el=yumruk poz=savas sirt=kaya burun=.15 goz=keskin boy=1.1');
  // ---- 8: Közen > Alevkeler > Ejderkor
  L(8, 'dort:kertenkele kuyruk=alev',
    'iki:dino kuyruk=alev sirt=diken',
    'dort:kertenkele kanat=zar boyun=6 boynuz=yay kuyruk=alev bacak=7 bacakStil=parmak agiz=dis goz=keskin');
  // ---- 9: Mantarel > Sporaz > Mantarata
  L(9, 'bitki:mantar', 'bitki:mantar kol', 'bitki:mantar kol kok boy=1.2');
  // ---- 10: Çıtırka > Şimşekdiken > Yıldırımkirpi
  L(10, 'dort:kirpi', 'dort:kirpi sirt=simsek', 'dort:kirpi sirt=simsek kuyruk=simsek bacak=7 boy=1.3');
  // ---- 11: Pilon > Şarjör > Megavolt
  L(11, 'nesne:pil', 'dik govde=kum metal el=kiskac cekirdek', 'dik govde=V metal el=yumruk cekirdek zirh sirt=simsek boy=1.1');
  // ---- 12: Kartopu > Buzayı > Kutupkaan
  L(12, 'dort:ayi yun kulak=yuvarlak', 'dort:ayi tuylu sirt=kristal', 'dik:ayi govde=fici tuylu el=pence tac=buz sirt=kristal boy=1.15');
  // ---- 13: Fokis > Buzfok > Morsalp
  L(13, 'balik:fok', 'balik:fok sirt=kristal', 'balik:fok agiz=fildisi boy=1.3');
  // ---- 14: Hayalin > Gölgesar > Kâbusar
  L(14, 'ruh', 'ruh boynuz=duz el=pence', 'ruh boynuz=yay el=pence gozSayi=3 kizgin=1 pelerin');
  // ---- 15: Fenerin > Ruhfener > Gecefener
  L(15, 'ruh:fener', 'ruh:fener el=dokunac', 'ruh:fener el=dokunac tac=hale boy=1.15');
  // ---- 16: Kazgan > Tünelbaş > Yeraltıhan
  L(16, 'dort:kostebek', 'dik:kostebek el=kurek burun=1', 'dik:kostebek el=kurek boynuz=matkap govde=V boy=1.15');
  // ---- 17: Mırnav > Pars > Arslanbey
  L(17, 'dort:kedi', 'dort:kedi desen=benek bacak=8', 'dort:kedi yele=yele kuyruk=puskul boy=1.2 goz=keskin');
  // ---- 18: Suyılan > Derinyılan > Deryaejderi
  L(18, 'yilan', 'yilan kulak=yelpaze', 'yilan boynuz=yay kulak=yelpaze sirt=yaprak boy=1.2');
  // ---- 19: Yünel > Bulutkoç > Fırtınakoç
  L(19, 'dort:koyun', 'dort:koyun boynuz=koc', 'dort:koyun boynuz=koc sirt=simsek boy=1.2');
  // ---- 20: Vızır > Baları > Arıhatun
  L(20, 'bocek:ari ucar', 'bocek:ari ucar kanatBoy=1.25 tac=anten', 'bocek:ari ucar tac=tac boy=1.2');
  // ---- 21: Robit > Robotek > Titanbot
  L(21, 'nesne:robot', 'dik govde=kare metal el=kiskac kose', 'dik govde=V metal el=yumruk kose zirh boy=1.2');
  // ---- 22: Pulsu > Voltbalık > Fırtınabalık
  L(22, 'balik', 'balik yuzgec=uzun desen=simsek', 'balik kuyruk=catal desen=simsek sirt=simsek boy=1.2');
  // ---- 23: Salyan > Kabukyurt > Yosunkale
  L(23, 'salyangoz', 'salyangoz desen=benek boy=1.15', 'dort:kabuk kabuk=kale boyun=4');
  // ---- 24: Çamurel > Balçıkar > Batakalp
  L(24, 'balcik', 'balcik kol', 'balcik kol dev');
  // ---- 25: Bezbebek > İpkukla > Kuklausta
  L(25, 'dik govde=armut desen=cini el=yuvarlak', 'dik govde=ince desen=cini poz=acik', 'dik govde=V desen=rumi tac=kavuk pelerin el=pence');
  // ---- 26: Yarsa > Gecekanat > Zifirkanat
  L(26, 'kus:yarasa', 'kus:yarasa kanatBoy=1.2', 'kus:yarasa kanatBoy=1.4 boynuz=duz boy=1.2');
  // ---- 27: Ejdin > Pulzırh > Gökejder
  L(27, 'dort:kertenkele kanat=zar kanatBoy=.5', 'iki:dino kanat=zar sirt=plaka', 'dort:kertenkele kanat=zar boyun=8 boynuz=duz bacak=8 bacakStil=parmak boy=1.2');
  // ---- 28: Pengu > Buzpengu > Buzhakan
  L(28, 'kus:penguen', 'kus:penguen tac=buz', 'kus:penguen tac=tac boy=1.25');
  // ---- 29: Puhu > Gecepuhu > Bilgepuhu
  L(29, 'kus:baykus', 'kus:baykus kanatAcik=1', 'kus:baykus tac=sorguc boy=1.2');

  // ---- 30..162
  L(30, 'bocek:ugur', 'bocek:ugur kanat=bocek', 'bocek:gergedan desen=zirh boy=1.2');
  L(31, 'dort:tilki kuyruk=kristal sirt=kristal', 'kus:kartal kanat=kristal kanatAcik=1 tac=kristal kuyruk=catal', 'dort:kertenkele kanat=kristal boyun=7 bacak=8 bacakStil=parmak sirt=kristal boynuz=kristal boy=1.2');
  L(32, 'nesne:mum', 'nesne:samdan el=alev', 'nesne:kandil ucar el=alev tac=alev boy=1.2');
  L(33, 'ruh kulak=yelpaze', 'ruh:cin el=dokunac agiz=acik', 'ruh:cin el=pence agiz=genis gozSayi=3 pelerin baslik');
  L(34, 'dort:iskelet kemik', 'dik govde=ince el=pence burun=.6 kose desen=zirh', 'dik govde=V el=pence tac=tac pelerin boynuz=yay desen=zirh');
  L(35, 'nesne:kure gozSayi=1 ucar', 'ahtapot gozSayi=1', 'ahtapot gozSayi=5 tac=tac boy=1.2');
  L(36, 'nesne:sandik', 'nesne:sandik agiz=dis el=pence', 'nesne:sandik agiz=genis el=pence boynuz=yay boy=1.3 gozSayi=3');
  L(37, 'balik desen=yildiz', 'balik:kopek desen=halka', 'yilan kanat=zar biyik boynuz=duz sirt=tuy');
  L(38, 'dort:kedi kulak=kesik kuyruk=ince', 'dort:kedi kuyruk=puskul desen=kaplan ayak=pence', 'iki:kurt el=pence kulak=sivri kuyruk=ince goz=yarik');
  L(39, 'kus:serce gaga=kalin', 'kus:kartal gaga=kalin kuyruk=catal', 'kus:kartal gaga=kanca kanatAcik=1 tac=sorguc boy=1.2');
  L(40, 'dort:tilki kulak=sivri', 'dort:kurt tac=hilal desen=eyer', 'iki:kurt yele=yele el=pence kuyruk=puf goz=keskin boy=1.2');
  L(41, 'bocek:orumcek', 'bocek:orumcek desen=halka', 'bocek:orumcek desen=goz boy=1.25');
  L(42, 'ruh:cin kulak=sivri', 'ruh:cin el=pence boynuz=kanca', 'dik govde=V ucar el=alev boynuz=yay tac=kavuk pelerin');
  L(43, 'bocek:tirtil tuylu', 'bocek:guve ucar desen=goz', 'bocek:guve ucar kanatBoy=1.3 tac=hilal');
  L(44, 'yilan desen=benek burun=.3', 'yilan agiz=dis desen=benek', 'yilan baslik tac=tac boy=1.2');
  L(45, 'kurbaga desen=halka', 'kurbaga desen=benek sigil', 'iki:dino desen=benek kuyruk=kalin sirt=mantar tac=tac');
  L(46, 'bocek:akrep', 'bocek:akrep desen=zirh kose', 'bocek:akrep tac=tac boy=1.2');
  L(47, 'balcik desen=halka kol', 'yilan:solucan desen=benek', 'ahtapot desen=halka');
  L(48, 'ahtapot:medusa', 'ahtapot:medusa tac=hale', 'ahtapot:medusa tac=tac boy=1.2');
  L(49, 'balcik desen=benek', 'dort:kostebek sirt=mantar', 'dik govde=armut sirt=mantar el=dokunac tac=mantar');
  L(50, 'nesne:vida', 'dik metal kose govde=kum el=kurek', 'dik metal kose govde=V el=kilic zirh boy=1.2');
  L(51, 'kus:serce desen=zirh', 'kus:kartal desen=zirh kuyruk=catal', 'kus:kartal kanatAcik=1 kanat=kristal desen=zirh tac=sorguc');
  L(52, 'dort:kostebek zirh', 'dik govde=fici zirh el=yumruk metal', 'dik govde=V zirh metal el=kilic pelerin tac=sorguc');
  L(53, 'bocek:ugur desen=zirh', 'bocek:karinca desen=zirh', 'bocek:gergedan boy=1.3');
  L(54, 'dort:kirpi sirt=kristal kose', 'dik govde=fici kose tas sirt=kristal el=yumruk', 'dik govde=V kose tas sirt=kristal el=yumruk tac=kristal boy=1.3');
  L(55, 'bitki:cicek', 'ruh kanat=kelebek kulak=yaprak tac=yaprak', 'ruh kanat=bocek tac=hale el=yaprak kulak=yaprak');
  L(56, 'dort:koyun yun burun=.2 kulak=yuvarlak bacak=2.5', 'ruh:bulut kulak=yuvarlak', 'ruh:bulut kulak=sarkik tac=hilal el=dokunac boy=1.2');
  L(57, 'ruh:damla kulak=kesik tac=hale', 'ruh kanat=kristal tac=hale', 'kus:tavus kanat=kristal kanatAcik=1 tac=hale');
  L(58, 'dort:tavsan', 'iki:tavsan', 'iki:tavsan tac=hilal desen=yildiz boy=1.2');
  L(59, 'dort:geyik kulak=sivri', 'dort:geyik boynuz=duz desen=benek', 'dort:geyik boynuz=geyik tac=hale boy=1.2');
  L(60, 'bitki:cicek sivriYaprak', 'bitki:cicek yaprakSayi=6 sivriYaprak kol', 'bitki:cicek yaprakSayi=8 tac=tac boy=1.2');
  L(61, 'nesne:kure gozSayi=1 ucar desen=halka', 'ruh gozSayi=1 el=dokunac', 'dik ucar govde=V gozSayi=1 pelerin tac=kavuk el=pence');
  L(62, 'nesne:fincan', 'nesne:demlik el=pence', 'nesne:fincan ucar el=pence tac=kavuk boy=1.3');
  L(63, 'dort:tapir', 'dort:tapir desen=yildiz', 'iki:ayi hortum=.6 tac=hilal desen=yildiz');
  L(64, 'dort:kedi kulak=genis tuylu', 'dik govde=ince ucar kulak=genis el=pence tac=hale', 'dik govde=kum ucar kulak=genis tac=kristal pelerin gozSayi=3');
  L(65, 'nesne:muska', 'ruh baslik el=pence desen=rumi', 'dik govde=V pelerin desen=rumi tac=sorguc el=pence ucar');
  L(66, 'ruh:alev', 'ruh:alev el=alev', 'dik govde=V ucar el=alev sirt=alev tac=alev kizgin=1');
  L(67, 'balcik desen=damar', 'dort:kabuk kabuk=diken kose sirt=alev', 'dik govde=fici kose tas desen=damar sirt=alev el=yumruk boy=1.3');
  L(68, 'dort:at kuyruk=alev', 'dort:at yele=boyun kuyruk=alev', 'dort:at kanat=alev kuyruk=alev boynuz=duz boy=1.2');
  L(69, 'kus:serce kanat=alev', 'kus:kartal kanat=alev kuyruk=yelpaze', 'kus:kartal kanat=alev kanatAcik=1 tac=alev boy=1.2');
  L(70, 'ahtapot', 'ahtapot desen=yildiz', 'ahtapot tac=tac boy=1.3 kizgin=1');
  L(71, 'bocek:yengec', 'bocek:yengec kose', 'bocek:yengec tac=tac desen=halka boy=1.2');
  L(72, 'dort:kabuk kabuk=kubbe', 'dort:kabuk kabuk=kubbe sirt=yaprak boyun=4', 'dort:kabuk kabuk=ada boy=1.3');
  L(73, 'balik:fener', 'balik:fener desen=yildiz', 'balik:fener boy=1.3 agiz=dis');
  L(74, 'bitki:mercan', 'ahtapot:kalamar desen=benek', 'dik govde=kum el=dokunac sirt=kristal tac=tac');
  L(75, 'nesne:tohum tac=yaprak', 'dik govde=ince el=yaprak sirt=yaprak burun=.2 tac=yaprak', 'dik govde=fici el=yaprak boynuz=tac sirt=yaprak tac=yaprak boy=1.3');
  L(76, 'bitki:kaktus', 'bitki:kaktus cicek', 'bitki:kaktus cicek tac=sorguc boy=1.2');
  L(77, 'bitki:kapan', 'bitki:kapan kol', 'bitki:kapan kol kok boy=1.3');
  L(78, 'balcik desen=serit', 'dort:ayi tuylu sirt=yaprak', 'dik govde=armut tuylu sirt=mantar el=yumruk boy=1.25');
  L(79, 'nesne:ucurtma ucar', 'kus:serce kanatAcik=1 desen=cini', 'nesne:firildak ucar el=pence');
  L(80, 'bitki:cicek sivriYaprak yaprakSayi=10', 'bitki:karahindiba', 'ruh:bulut kulak=tuy tac=tuy');
  L(81, 'kus:kartal', 'kus:kartal desen=pul kuyruk=catal', 'kus:kartal kanatAcik=1 tac=sorguc boy=1.3');
  L(82, 'ruh kivrim=1.4 kulak=yelpaze', 'ruh el=dokunac desen=halka', 'yilan kulak=yelpaze tac=tac biyik');
  L(83, 'yilan:solucan', 'yilan:solucan desen=zirh boy=1.2', 'yilan boynuz=yay sirt=diken kanat=zar');
  L(84, 'nesne:totem kose', 'nesne:totem kose el=yumruk', 'nesne:totem kose el=yumruk tac=sorguc boy=1.3');
  L(85, 'dort:iskelet kemik kuyruk=zincir', 'iki:dino desen=zirh kuyruk=zincir', 'dort:kertenkele boyun=9 kemik kanat=zar kuyruk=zincir bacak=8 bacakStil=parmak');
  L(86, 'nesne:kristal ucar', 'dort:keci sirt=kristal boynuz=kristal', 'dik kose tas govde=V sirt=kristal boynuz=kristal el=kilic');
  L(87, 'dort:boga burun=.4', 'dort:boga boynuz=duz', 'dort:boga boynuz=matkap zirh boy=1.3');
  L(88, 'yilan:tel', 'yilan:tel sirt=simsek', 'yilan:tel sirt=simsek tac=tac boy=1.2');
  L(89, 'nesne:ampul', 'nesne:ampul el=pence', 'nesne:ampul el=yumruk boy=1.3 boynuz=duz');
  L(90, 'dort:kedi desen=simsek', 'dort:kedi desen=simsek kuyruk=simsek', 'dort:kedi kuyruk=simsek sirt=simsek desen=kaplan kanat=kristal');
  L(91, 'kus:serce desen=simsek', 'kus:kartal desen=simsek tac=tuy', 'kus:kartal kanatAcik=1 desen=simsek kuyruk=catal boy=1.3');
  L(92, 'nesne:kartanesi ucar', 'ruh tac=buz kulak=yelpaze', 'nesne:kartanesi ucar el=pence tac=buz boy=1.3');
  L(93, 'dort:tilki tuylu', 'dort:tilki tuylu sirt=kristal', 'dort:tilki tuylu kuyrukSayi=3 tac=buz');
  L(94, 'nesne:kardan', 'nesne:kardan el=pence tac=kavuk', 'dik govde=kum kose el=yumruk sirt=kristal tac=buz');
  L(95, 'dort:fil tuylu', 'dort:fil tuylu agiz=fildisi', 'dort:fil tuylu agiz=fildisi sirt=kristal boy=1.25');
  L(96, 'ruh:damla tac=buz', 'ruh tac=buz el=dokunac', 'dik ucar govde=kum pelerin tac=buz el=pence kanat=kristal');
  L(97, 'yilan desen=yildiz', 'yilan desen=yildiz kanat=bocek', 'yilan desen=yildiz kanat=kelebek tac=hale biyik');
  L(98, 'dort:kertenkele kose', 'iki:dino kose sirt=kaya', 'dort:kertenkele kose kanat=zar sirt=kaya boyun=6 bacak=7 bacakStil=parmak boynuz=yay');
  L(99, 'dort:kertenkele boyun=3', 'dort:kertenkele basSayi=2 boyun=5', 'dort:kertenkele basSayi=5 boyun=7 bacak=7 bacakStil=parmak');
  L(100, 'balik:kirpi', 'balik:kirpi puf', 'balik:kirpi puf tac=tac');
  L(101, 'yilan:denizati', 'yilan:denizati tac=tuy', 'dort:at kuyruk=yuzgec kulak=yelpaze yele=boyun');
  L(102, 'balik:vatoz', 'balik:vatoz desen=halka', 'balik:vatoz desen=yildiz boy=1.3');
  L(103, 'nesne:istiridye ucar', 'nesne:istiridye el=pence', 'dik govde=kum ucar tac=tac pelerin el=pence');
  L(104, 'balik:yunus', 'balik:yunus desen=halka', 'balik:yunus tac=tac boy=1.3');
  L(105, 'balik:balina', 'balik:balina desen=serit', 'balik:balina tac=tac boy=1.4');
  L(106, 'dort:rakun kuyrukHalka', 'iki:ayi kulak=yuvarlak kuyruk=puf', 'iki:ayi kulak=yuvarlak kuyruk=puf pelerin el=pence');
  L(107, 'dort:keci', 'dort:keci boynuz=yay', 'dort:keci boynuz=kanca boy=1.2');
  L(108, 'dort:kurt kulak=sarkik burun=.5', 'dort:kurt kulak=sarkik desen=eyer', 'dort:kurt kulak=sarkik desen=eyer boy=1.3 zirh');
  L(109, 'dort:tilki', 'dort:tilki kuyrukSayi=3', 'dort:tilki kuyrukSayi=5 tac=hale');
  L(110, 'dort:ayi', 'dort:ayi desen=eyer', 'iki:ayi el=pence boy=1.3');
  L(111, 'nesne:bobin', 'dik metal el=kiskac govde=ince cekirdek', 'dik metal el=yumruk govde=kum cekirdek sirt=simsek');
  L(112, 'nesne:miknatis', 'nesne:miknatis el=pence ucar', 'dik metal kose govde=kare el=yumruk zirh');
  L(113, 'ruh desen=simsek', 'ruh el=dokunac desen=simsek', 'kus:balikcil kanat=kristal kanatAcik=1 desen=simsek');
  L(114, 'bocek:kirkayak', 'bocek:kirkayak tuylu', 'bocek:kirkayak boy=1.2');
  L(115, 'dort:kirpi bacak=6', 'iki:dino sirt=kirpi', 'iki:dino sirt=kirpi el=pence boy=1.2');
  L(116, 'bocek:karinca', 'bocek:karinca desen=simsek', 'bocek:karinca kanat=bocek tac=tac boy=1.2');
  L(117, 'dort:zurafa', 'dort:zurafa desen=benek', 'dort:zurafa desen=benek boynuz=duz sirt=simsek');
  L(118, 'nesne:balon ucar', 'nesne:balon ucar desen=simsek', 'nesne:zeplin ucar el=pence');
  L(119, 'dort:timsah', 'dort:timsah sirt=simsek', 'iki:dino burun=1.6 agiz=dis sirt=simsek boy=1.2');
  L(120, 'dort:deve', 'dort:deve desen=cini', 'dort:deve desen=cini tac=kavuk boy=1.2');
  L(121, 'kus:serce kuyruk=yelpaze', 'kus:tavus', 'kus:tavus tac=tac');
  L(122, 'nesne:kandil', 'ruh:cin el=pence', 'ruh:cin el=pence tac=kavuk pelerin baslik');
  L(123, 'bitki:lale', 'bitki:lale kol', 'bitki:lale kol kok boy=1.3');
  L(124, 'nesne:kumsaati', 'nesne:kumsaati el=pence', 'dik govde=kum metal pelerin el=kilic tac=hale');
  L(125, 'nesne:vazo', 'nesne:demlik', 'nesne:semaver el=pence');
  L(126, 'nesne:top', 'dik govde=fici metal el=yumruk', 'dik govde=fici metal el=yumruk tac=sorguc zirh');
  L(127, 'nesne:petek', 'nesne:petek el=pence', 'nesne:kule el=pence tac=tac');
  L(128, 'nesne:vazo desen=cini', 'nesne:vazo desen=cini el=pence', 'dik govde=armut desen=cini tac=kavuk el=pence');
  L(129, 'dort:kertenkele kuyruk=kivrik desen=benek', 'iki:dino kuyruk=kivrik desen=halka', 'dort:kertenkele kuyruk=kivrik desen=rumi tac=sorguc');
  L(130, 'ruh tac=hilal', 'kus:baykus tac=hilal', 'dik ucar govde=kum tac=hilal pelerin el=pence');
  L(131, 'nesne:kalkan', 'dik metal zirh govde=kare el=yumruk', 'dort:at zirh tac=sorguc');
  L(132, 'nesne:firildak', 'nesne:firildak el=pence', 'dik govde=ince kose el=kurek kanat=bocek');
  L(133, 'ahtapot:kalamar', 'ahtapot:kalamar desen=halka', 'ahtapot gozSayi=1 tac=tac boy=1.4');
  L(134, 'balik:kopek', 'balik:kopek desen=benek', 'balik:cekic');
  L(135, 'nesne:gemi', 'nesne:gemi el=pence', 'ruh pelerin baslik el=pence');
  L(136, 'bocek:istakoz', 'bocek:istakoz kose', 'bocek:istakoz tac=tac');
  L(137, 'nesne:buzkup', 'dort:kabuk kose kabuk=diken', 'dik kose tas govde=fici sirt=kristal tac=buz el=pence');
  L(138, 'salyangoz desen=serit', 'salyangoz desen=halka', 'ahtapot gozSayi=3');
  L(139, 'dort:kunduz', 'dort:kunduz desen=serit', 'iki:ayi kuyruk=kalin el=kurek kulak=yuvarlak');
  L(140, 'bocek:yusufcuk', 'bocek:yusufcuk desen=serit', 'bocek:yusufcuk kanatBoy=1.3');
  L(141, 'bocek:cekirge', 'bocek:mantis', 'bocek:mantis tac=sorguc boy=1.2');
  L(142, 'nesne:kaya kose', 'ruh kanat=kristal', 'kus:kartal kanat=kristal kanatAcik=1 tac=hale');
  L(143, 'nesne:robot ucar', 'nesne:kure ucar', 'nesne:kure ucar el=pence tac=hale');
  L(144, 'bocek:tirtil desen=zirh kose', 'dort:kostebek burun=.8', 'dort:kertenkele kanat=zar sirt=diken boyun=5');
  L(145, 'bitki:nar', 'bitki:nar kol', 'dik govde=armut el=yaprak tac=tac');
  L(146, 'nesne:kabak', 'nesne:kabak agiz=dis ucar', 'nesne:kabak el=pence agiz=genis boy=1.3');
  L(147, 'dik sargi govde=armut', 'dik sargi govde=ince', 'dik sargi govde=V tac=tac pelerin');
  L(148, 'nesne:kazan', 'nesne:kazan el=pence', 'nesne:kazan el=dokunac gozSayi=3 boy=1.3');
  L(149, 'nesne:kule', 'nesne:kule el=yumruk', 'dik kose govde=kare tas el=yumruk tac=tac');
  L(150, 'nesne:disli', 'nesne:saat', 'dik metal govde=kum el=pence tac=hale');
  L(151, 'nesne:yanardag', 'nesne:yanardag el=pence', 'dort:boga kose tas sirt=alev boy=1.3');
  L(152, 'ruh:bulut', 'kus:serce kuyruk=yelpaze kanatAcik=1', 'kus:tavus kanatAcik=1');
  L(153, 'nesne:kilic ucar', 'ruh el=kilic', 'dik ucar govde=V el=kilic pelerin zirh tac=sorguc');
  L(154, 'kus:serce', 'kus:balikcil', 'kus:balikcil tac=tuy kanatAcik=1');
  L(155, 'bitki:uzum', 'bitki:uzum kol', 'dik govde=armut el=yaprak sirt=yaprak tac=yaprak');
  L(156, 'nesne:pusula', 'nesne:kure ucar el=pence', 'dik ucar govde=kum pelerin tac=kavuk el=pence desen=yildiz');
  L(157, 'nesne:ayna ucar', 'ruh desen=yildiz kanat=kristal', 'dik ucar govde=V kose kanat=kristal tac=kristal');
  L(158, 'ruh desen=cini', 'balik:vatoz desen=cini', 'balik:vatoz desen=rumi tac=sorguc boy=1.3');
  L(159, 'nesne:kure ucar tac=buz', 'nesne:kure el=pence', 'nesne:kule tac=buz el=pence');
  L(160, 'nesne:can', 'nesne:can el=pence', 'nesne:can el=yumruk tac=hilal boy=1.3');
  L(161, 'nesne:davul', 'nesne:davul el=pence', 'dik govde=fici desen=rumi el=yumruk tac=kavuk');
  L(162, 'nesne:kitap', 'kus:baykus desen=serit', 'nesne:kitap ucar el=pence tac=kavuk boy=1.3');
  // ======== EFSANELER ========
  L(163, 'kus:tavus kanat=alev kanatAcik=1 tac=sorguc boy=1.3');
  L(164, 'yilan baslik tac=tac desen=pul boy=1.3');
  L(165, 'dort:at kanat=tuy yele=boyun boy=1.3');
  L(166, 'dort:kurt yele=yele tac=hale boy=1.35 goz=keskin');
  L(167, 'iki:kurt tuylu boynuz=yay el=pence gozSayi=3 kizgin=1 boy=1.3');
  L(168, 'dik govde=fici gozSayi=1 boynuz=duz el=yumruk kose boy=1.35');
  L(169, 'dort:kertenkele basSayi=7 boyun=8 kanat=zar bacak=8 bacakStil=parmak boy=1.2');
  L(170, 'kus:kartal kanat=tuy kanatAcik=1 tac=hale kuyruk=yelpaze boy=1.3');
  L(171, 'dik ucar govde=V pelerin boynuz=koc el=pence kizgin=1 sirt=alev');
  L(172, 'dik govde=kum tuylu tac=buz el=pence favori yele boy=1.3');
  L(173, 'yilan biyik kulak=yelpaze sirt=tuy tac=hale boy=1.3');
})();

// =====================================================================
//  ENTEGRASYON
// =====================================================================
(function () {
  if (typeof TS === 'undefined' || typeof AN === 'undefined' || !AN.PLAN) return;
  function coz(spec) {
    const P = {}, t = spec.trim().split(/\s+/);
    const [plan, tip] = t[0].split(':'); P.plan = plan; if (tip) P.tip = tip;
    for (const w of t.slice(1)) { const i = w.indexOf('='); if (i < 0) P[w] = 1; else { const v = w.slice(i + 1); P[w.slice(0, i)] = isNaN(+v) ? v : +v; } }
    return P;
  }
  for (const ad in AN.PLAN) TS.PLAN['an_' + ad] = (D, R) => {
    AN.cek.tohum(D.tohum); R.zar = R.zar || TS.rampa(TS.karis(R.aksan[2], R.ana[2], .3)); R.toynak = '#4a3a3a';
    AN.PLAN[ad](D.P, R);
  };
  const ONB = {};
  function tasarimAn(tur) {
    if (!tur || tur.soy == null || !AN_VERI[tur.soy]) return null;
    if (ONB[tur.id]) return ONB[tur.id];
    const st = AN_VERI[tur.soy], i = st.length === 1 ? 0 : Math.max(0, Math.min(2, (tur.asama || 1) - 1));
    const eski = (window.TASARIM && window.TASARIM[tur.soy]) ? window.TASARIM[tur.soy][Math.min(i, window.TASARIM[tur.soy].length - 1)] : null;
    const P = coz(st[i]); P.asama = st.length === 1 ? 3 : i + 1;
    if (!AN.PLAN[P.plan]) return null;
    if (eski && !P.goz && eski.yuz && eski.yuz.goz) P.goz = eski.yuz.goz === 'kapali' ? 'iri' : eski.yuz.goz;
    if (eski && P.kizgin == null && eski.yuz && eski.yuz.kizgin) P.kizgin = eski.yuz.kizgin;
    const D = { plan: 'an_' + P.plan, P, asama: P.asama, p: eski ? eski.p : { a: '#8a8ab8', b: '#e8e8f8', c: '#ffd040' }, tohum: 1013 + tur.soy * 97 + i * 31, ucar: !!(P.ucar || ['ruh', 'balik'].includes(P.plan) && P.ucar !== 0), saydam: eski && eski.saydam, efsane: eski && eski.efsane, hedef: eski && eski.efsane ? 58 : undefined };
    if (P.plan === 'balik' && P.tip === 'fok') D.ucar = false;
    return (ONB[tur.id] = D);
  }
  window.tasarimAn = tasarimAn;
  const onceki = window.yaratikResmi, ON = {};
  const yeni = function (id, arka, golge) {
    const tur = typeof id === 'object' ? id : TUR[id], D = tasarimAn(tur);
    if (!D) return onceki(id, arka, golge);
    const k = tur.id + (arka ? 'A' : 'O') + (golge || '');
    if (ON[k]) return ON[k];
    let c;
    try { c = TS.resimUret(D, arka ? 168 : 128, !!arka, golge || false, 'v19_' + tur.id); }
    catch (e) { console.warn('anatomi', tur.id, e && e.stack); return onceki(id, arka, golge); }
    return (ON[k] = c);
  };
  try { yaratikResmi = yeni; } catch (e) { }
  window.yaratikResmi = yeni;
  try { if (typeof RESIM !== 'undefined') for (const k in RESIM) delete RESIM[k]; } catch (e) { }
  try { if (typeof URL_ON !== 'undefined') for (const k in URL_ON) delete URL_ON[k]; } catch (e) { }
  try { if (typeof KUCUK !== 'undefined' && KUCUK.clear) KUCUK.clear(); } catch (e) { }
})();
