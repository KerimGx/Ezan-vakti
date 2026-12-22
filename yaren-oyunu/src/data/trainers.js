// Düellocular. team: [tür, seviye, seçenek]. ai: 1 acemi, 2 usta, 3 bekçi
export const starters = ['kozkuzu', 'suvan', 'findicik']; const LINE = { kozkuzu: ['kozkuzu', 'korkoc', 'volkoc'], suvan: ['suvan', 'dalvan', 'sahvan'], findicik: ['findicik', 'findayi', 'ulufindik'] };
const prey = { kozkuzu: 'findicik', findicik: 'suvan', suvan: 'kozkuzu' }, foeOf = { kozkuzu: 'suvan', suvan: 'findicik', findicik: 'kozkuzu' };
/** Aras'ın yareni: ilk düelloda kolay, sonra denk */
export const arasSp = (st, k) => LINE[k === 0 ? prey[st] : prey[st]][k]; export const lineOf = st => LINE[st]; export const rivalOf = st => foeOf[st];
export const TR = {
  aras0: { n: 'Aras', m: 'rakip', ai: 1, team: st => [[arasSp(st, 0), 4]], pay: 80, win: 'Vay canına! Sen bu işe doğuştan yatkınsın.' },
  // Gelincik Ovası
  efe: { n: 'Minik Efe', m: 'cocuk1', ai: 1, team: [['gelincik', 4]], pay: 60, pre: 'Benim Gelincik\'im en hızlı! İnanmıyorsan gel dene!', win: 'Yaa... Ama en hızlı yine de o, tamam mı?', post: 'Gelincik\'im sana bakıp kuyruk salladı. Sevdi seni!' },
  cem: { n: 'Rüzgâr Cem', m: 'koylu1', ai: 1, team: [['leylim', 6], ['gelincik', 6]], pay: 90, pre: 'Rüzgâr durunca canım sıkıldı. Hadi biraz eser savuralım!', win: 'Oh, sanki biraz esti gibi!', post: 'Işığın çabuk biterse temel vuruşunu kullan; hem vurur hem ışık doldurur.' },
  elif: { n: 'Değirmenci Elif', m: 'koylu2', ai: 1, team: [['kangalcik', 7], ['piril', 7]], pay: 110, pre: 'Değirmenler dursa da ben durmam. Kollarını sıva bakalım!', win: 'Un ufak ettin bizi!', post: 'Üç değirmen de dönmeye başlasın, bütün köye ekmek benden.' },
  lale: { n: 'Lale', t: 'Ova Bekçisi', m: 'bekci1', ai: 2, boss: 1, team: [['gelincik', 6], ['virnil', 7], ['gelinsah', 8, { boss: .9 }]], pay: 400, win: 'Ne güzel... Yarenlerin sana güveniyor, ben de öyle.' },
  // Ak Teraslar
  temel: { n: 'Temel Reis', m: 'balikci', ai: 1, team: [['hamsik', 11], ['hamsik', 11], ['hamsik', 12]], pay: 160, pre: 'Üç hamsi bir tava eder mi, eder! Ama bunlar başka hamsi.', win: 'Uy! Horonu bozdun gitti!', post: 'Hamsik\'i olan aç kalmaz, canı da sıkılmaz.' },
  naz: { n: 'Dalgıç Naz', m: 'cocuk2', ai: 1, team: [['karetta', 12], ['virnil', 12]], pay: 170, pre: 'Nefesimi tam iki dakika tutabiliyorum! Sen ne kadar dayanırsın?', win: 'Hıh... Nefesim kesildi!', post: 'Havuzların en tepesinde bir şey parlıyordu, gördün mü?' },
  sis1: { n: 'Sis Çırağı', m: 'golge', ai: 1, team: [['yarasis', 12], ['nazarcik', 13]], pay: 190, pre: 'Loncanın işine burnunu sokma, ufaklık!', win: 'Tüh... Gece Hanım buna çok kızacak.', post: 'Aslında ben de karanlığı pek sevmem. Kimseye söyleme.' },
  aras1: { n: 'Aras', m: 'rakip', ai: 2, team: st => [['leylim', 13], ['piril', 13], [arasSp(st, 1), 15]], pay: 300, win: 'Yine mi! Ama az kalmıştı, itiraf et.' },
  poyraz: { n: 'Poyraz', t: 'Teras Bekçisi', m: 'bekci2', ai: 2, boss: 1, team: [['karetta', 13], ['leylim', 14], ['hamsikral', 15, { boss: 1.1 }]], pay: 700, win: 'Hah! İşte böyle dalga istiyordum! Süpersin!' },
  // Peri Vadisi
  baloncu: { n: 'Baloncu Rıfat', m: 'tuccar', ai: 1, team: [['balonik', 18], ['balonik', 19]], pay: 260, pre: 'Balonlarım kadar hafif misin, yoksa taş gibi mi düşersin?', win: 'Pşşşşt... Havamız söndü.', post: 'Yukarıdan bakınca bütün dertler küçücük.' },
  ustabay: { n: 'Taşçı Bilal', m: 'madenci', ai: 1, team: [['salyabaca', 19], ['kangalcik', 19]], pay: 270, pre: 'Taşın dilinden anlar mısın? Bizimkiler çok konuşur.', win: 'Çatladık ortadan!', post: 'Taş kabuk takan yarene acele etme, kabuk bitince vur.' },
  sureyya: { n: 'Dokumacı Süreyya', m: 'nine', ai: 2, team: [['kilimbaga', 20], ['gelinsah', 20]], pay: 300, pre: 'Her düğüm bir sabır ister yavrum. Seninkini görelim.', win: 'Aferin, ipin ucunu hiç kaçırmadın.', post: 'Hayat kilim gibidir, tersinden bakınca hep karışık.' },
  uclu1: { n: 'Lonca Üyesi Kurum', m: 'golge', ai: 1, team: [['yarasis', 18], ['cakcakal', 18]], pay: 300, pre: 'Biz üç kişiyiz: Kurum, İs ve Duman! Ben Kurum. En yakışıklısı.', win: 'İs! Duman! Yetişin!', post: 'Yakışıklılık yetmedi...' },
  uclu2: { n: 'Lonca Üyesi İs', m: 'golge', ai: 2, team: [['akrebik', 19], ['golpar', 19]], pay: 320, pre: 'Kurum\'u yendiysen ne olmuş? Ben ondan iki kat daha ciddiyim.', win: 'Ciddiyetim sarsıldı.', post: 'Duman bizi çok fena azarlayacak.' },
  uclu3: { n: 'Lonca Üyesi Duman', m: 'golge', ai: 2, team: [['yarasis', 20], ['akrebik', 20], ['semavur', 20]], pay: 380, pre: 'Demek ikisini de yendin. Peki dumanı tutabilir misin?', win: 'Dağıldım... Duman gibi.', post: 'Ustanın kapısındaki zinciri çözdük, git hadi.' },
  kaya: { n: 'Usta Kaya', t: 'Vadi Bekçisi', m: 'bekci3', ai: 2, boss: 1, team: [['semavur', 23], ['kilimbaga', 23], ['balonik', 24], ['kayakangal', 25, { boss: 1.5 }]], pay: 1100, win: 'Ha ha! Kırk yıllık taşı yerinden oynattın evlat!' },
  // Kristal Mağara
  hasan: { n: 'Kristalci Hasan', m: 'madenci', ai: 2, team: [['akrebik', 26], ['bacakule', 28]], pay: 420, pre: 'Şşş, kristaller uyuyor. Sessizce düello edelim.', win: 'Uyandırdın hepsini!', post: 'Kristaller doğru sırayla çalınırsa şarkı söyler derler.' },
  derya: { n: 'Gezgin Derya', m: 'koylu2', ai: 2, team: [['pervane', 27], ['karetta', 27]], pay: 430, pre: 'Mağarada üç gündür kimseyi görmedim. Düello edelim, sonra muhabbet!', win: 'Bu muhabbet iyi geldi.', post: 'Kuzeyden soğuk bir hava geliyor. Kalın giyin.' },
  sis2: { n: 'Lonca Kalfası', m: 'golge', ai: 2, team: [['karayaras', 29], ['golpar', 29]], pay: 460, pre: 'Kristallerin ışığını biz kestik. Karanlık daha huzurlu, anlamıyor musun?', win: 'Işık... gözlerimi acıtıyor. Ama güzelmiş.', post: 'Rüyamda hep annemin feneri vardı.' },
  aras2: { n: 'Aras', m: 'rakip', ai: 2, team: st => [['leyleka', 28], ['simcakal', 28], [arasSp(st, 1), 30]], pay: 600, win: 'Artık yenilmek canımı sıkmıyor. Seninle yürümek güzel.' },
  yildiz: { n: 'Yıldız', t: 'Mağara Bekçisi', m: 'bekci4', ai: 3, boss: 1, team: [['pervane', 30], ['simcakal', 30], ['nazarcik', 30], ['nazarhan', 32, { boss: 1.45 }]], pay: 1500, win: 'Gökyüzünde hesapladığım her olasılıkta sen vardın.' },
  // Ak Doruk
  kerem: { n: 'Dağcı Aslı', m: 'dagci', ai: 2, team: [['kardelik', 33], ['buzag', 33], ['kayakangal', 33]], pay: 560, pre: 'Zirveye varmadan önce ısınmak ister misin?', win: 'Terledim, üşütmesem bari!', post: 'Buzlu yerlerde acele eden düşer.' },
  ozan: { n: 'Ozan Dadal', m: 'koylu1', ai: 2, team: [['leyleka', 34], ['karayaras', 34]], pay: 580, pre: 'Dağ başını duman almış... Bir türkü de senden olsun!', win: 'Nakaratı sen söyledin!', post: 'Bu düelloya bir türkü yakacağım.' },
  sis3: { n: 'Lonca Ustası Zifir', m: 'golge', ai: 3, team: [['karapars', 35], ['simcakal', 35]], pay: 640, pre: 'Meşaleler yanarsa Ayaz uyanır. Buna izin veremem.', win: 'Belki de... uyanmasının vakti gelmiştir.', post: 'Gece Hanım eskiden böyle değildi.' },
  ayaz: { n: 'Ayaz', t: 'Doruk Bekçisi', m: 'bekci5', ai: 3, boss: 1, team: [['leyleka', 35], ['kardelen', 36], ['karapars', 36], ['buzboga', 39, { boss: 1.4 }]], pay: 2000, win: 'Buz bile bir gün suya karışır. Yolun açık olsun.' },
  // Sis Kalesi
  muhafiz1: { n: 'Muhafız Kuyu', m: 'golge', ai: 3, team: [['karapars', 41], ['karayaras', 41]], pay: 800, pre: 'Buraya kadar. Kalenin ilk kilidi benim.', win: 'Kilit... açıldı.', post: 'İçeride biri ağlıyor. Hep geceleri.' },
  muhafiz2: { n: 'Muhafız Zindan', m: 'golge', ai: 3, team: [['nazarhan', 41], ['akrebik', 41], ['simcakal', 42]], pay: 850, pre: 'Işık getirdin demek. Söndürmesi kolay olur.', win: 'Sönmüyor... Bu nasıl bir ışık?', post: 'Yarenlerin sana neden bu kadar bağlı, anladım.' },
  muhafiz3: { n: 'Muhafız Gölge', m: 'golge', ai: 3, team: [['bacakule', 43], ['gelinsah', 43], ['karapars', 43]], pay: 900, pre: 'Son kapı. Arkasında yalnızca gece var.', win: 'O zaman... sabahı da sen getir.', post: 'Hanımıma nazik davran, olur mu?' },
  gece: { n: 'Gece Hanım', t: 'Sis Loncası\'nın Başı', m: 'gece', ai: 3, boss: 1, team: [['karayaras', 44], ['nazarhan', 44], ['simcakal', 44], ['karapars', 46, { boss: 1.45 }]], pay: 3000, win: 'Neden... neden hâlâ gülümsüyorsun?' },
  // Sonrası
  lale2: { n: 'Lale', t: 'Ova Bekçisi', m: 'bekci1', ai: 3, boss: 1, team: [['pervane', 48], ['virnil', 48], ['ulufindik', 49], ['gelinsah', 51, { boss: 1.35 }]], pay: 2500, win: 'Çiçeklerim bile alkışlıyor!' },
  poyraz2: { n: 'Poyraz', t: 'Teras Bekçisi', m: 'bekci2', ai: 3, boss: 1, team: [['karetta', 49], ['leyleka', 49], ['sahvan', 50], ['hamsikral', 52, { boss: 1.35 }]], pay: 2600, win: 'Dalga dalga üstüne! Harika!' },
  kaya2: { n: 'Usta Kaya', t: 'Vadi Bekçisi', m: 'bekci3', ai: 3, boss: 1, team: [['semavur', 50], ['bacakule', 50], ['volkoc', 51], ['kayakangal', 53, { boss: 1.35 }]], pay: 2700, win: 'Dağ dağa kavuşmaz, ama biz kavuştuk evlat!' },
  yildiz2: { n: 'Yıldız', t: 'Mağara Bekçisi', m: 'bekci4', ai: 3, boss: 1, team: [['pervane', 51], ['simcakal', 52], ['karayaras', 52], ['nazarhan', 54, { boss: 1.4 }]], pay: 2800, win: 'Yeni bir takımyıldız keşfettim: adı senin adın.' },
  ayaz2: { n: 'Ayaz', t: 'Doruk Bekçisi', m: 'bekci5', ai: 3, boss: 1, team: [['kardelen', 52], ['leyleka', 52], ['karapars', 53], ['buzboga', 55, { boss: 1.4 }]], pay: 2900, win: 'İçimde bir şey eridi. Teşekkür ederim.' },
  aras3: { n: 'Aras', m: 'rakip', ai: 3, boss: 1, team: st => [['leyleka', 52], ['simcakal', 52], ['kayakangal', 53], [arasSp(st, 2), 55, { boss: 1.3 }]], pay: 3000, win: 'Dünyanın en iyi ikinci fenercisi olmak da fena değil!' },
};
export const teamOf = (t, st, make) => (typeof t.team === 'function' ? t.team(st) : t.team).map(([s, l, o]) => make(s, l, o));
