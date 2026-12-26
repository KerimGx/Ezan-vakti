// Oyun havalarının gerçek kayıtları: kim çalmış, hangi izinle, nerede. Ayarlar sayfası, jenerik ve lisanslar.txt buradan okur
const FMA = 'https://freemusicarchive.org/music/Turku_Nomads_of_the_Silk_Road/',
  IA = 'https://archive.org/details/',
  FS = 'https://freesound.org/people/',
  BY4 = 'CC BY 4.0',
  KM = 'Kamu malı';
/** [mus, oyun, eser, çalan, izin, adres] */
export const HAVA = [
  ['y_koy', 'Halay', 'Konya Binkonutlar düğünü, davul zurna (1997)', 'Kaydeden: ReBO42', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:1997_y%C4%B1l%C4%B1_konya_binkonutlar_Part_1_Kent_sitesi_dugun_davul_zurna_eski_videolar-(480p).webm'],
  ['y_ova', 'Karşılama', 'Rampi Rampi', 'Turku, Nomads of the Silk Road', BY4, FMA + 'Alleys_of_Istanbul/05_-Rampi_Rampi/'],
  ['y_teras', 'Zeybek', 'Harmandalı', 'Turku, Nomads of the Silk Road', BY4, FMA + 'Alleys_of_Istanbul/12_-Harman_Dali/'],
  ['y_vadi', 'Kaşık oyunu', 'Misket', 'Turku, Nomads of the Silk Road', BY4, FMA + 'Alleys_of_Istanbul/06_-Misket/'],
  ['y_magara', 'Reyhani', 'Süt İçtim Dilim Yandı', 'Turku, Nomads of the Silk Road', BY4, FMA + 'Nomads_of_the_Silk_Road/11_-Sut_Ictim_Dilim_Yandi/'],
  ['y_doruk', 'Bar', 'Halay Havası (Ağrı Dağından Uçtum), taş plak', 'Zurnacı Halil', KM, IA + 'HalayHavasiagriDagindanUctum-ZurnaciHalil'],
  ['y_kale', 'Mehter', 'Mehter takımı, Kielce (2013)', 'Kaydeden: Pibwl', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Mehteran_military_band_MSPO2.webm'],
  ['y_liman', 'Horon', 'Erkek Kadın Oyun Havası, taş plak', 'Rizeli Sadık, kemençe', KM, IA + 'RizeliSadik-ErkekKadinOyunHavasi'],
  ['y_orman', 'Karagöz ve oymacılık', 'Aman Avcı Vurma Beni', 'Turku, Nomads of the Silk Road', BY4, FMA + 'Alleys_of_Istanbul/13_-Aman_Avci_Vurma_Mani/'],
  ['y_bozkir', 'Semâ', 'Ney', 'avnonsen', 'CC0', FS + 'avnonsen/sounds/440816/'],
  ['y_bozkir', 'Semâ', 'Kudüm', 'xserra', BY4, FS + 'xserra/sounds/115397/'],
];
export const HAVA_NOT = 'Kayıtlar kısaltıldı, temizlendi, vuruşu eşitlendi ve başa saracak biçimde kesildi. Mehter kaydının oyundaki hâli de CC BY-SA 4.0 iznini taşır. Öteki bütün müzikler bu oyun için yapıldı.';
