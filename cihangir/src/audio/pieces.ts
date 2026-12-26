/** Oyundaki gerçek müzik kayıtları ve künyeleri. Dosyalar public/muzik altında; tools/audio/kayit.py hazırlar. */
import type { CivId } from '../sim/data';
export const LICS = { by4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], cc0: ['CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'], pd: ['Kamu malı', 'https://creativecommons.org/publicdomain/mark/1.0/'] } as const;
/** f dosya · ad parça · ne açıklama · kim çalan/söyleyen · yer kaydeden, yer, yıl · war savaş parçası */
export interface Piece { f: string; civ: CivId; ad: string; ne: string; kim: string; yer: string; lis: keyof typeof LICS; url: string; war?: true }
const fs = (u: string, n: number) => `https://freesound.org/people/${u}/sounds/${n}/`, ia = (n: string) => `https://archive.org/details/${n}`;
const SAZ = 'İstanbul Sazendeleri', BCN = 'Kayıt: xserra, Barselona konseri, 2011', TUR = 'Turfan\'da yaşlı bir usta ve oğlu', TK = 'Kayıt: RTB45, Turfan', POB = 'Pøbel topluluğu', BORK = 'Kayıt: Kyster, Bork Viking kilisesi, Danimarka, 2013', LOC = 'Kongre Kütüphanesi ses arşivi', TAI = 'Paris Taiko Ensemble', FETE = 'Kayıt: kevp888, Paris, 2019', PSA = '"Masters of the Psaltic Arts" dinletisinin korosu', NYC = 'Kayıt: RTB45, St. John the Divine Katedrali, New York';
export const PIECES: Piece[] = [
  { f: 'osm1', civ: 'osm', ad: 'Saz Eseri', ne: 'Ud, kanun, kemençe ve vurmalılarla Osmanlı klasik musikisi.', kim: SAZ, yer: BCN, lis: 'by4', url: fs('xserra', 126091) },
  { f: 'osm5', civ: 'osm', ad: 'Tasavvuf Musikisi', ne: 'Kanun, tanbur, rebap ve bendirle tekke musikisi provası.', kim: 'Ruhi Ayangil ve topluluğu', yer: 'Kayıt: xserra, İstanbul, 2012', lis: 'by4', url: fs('xserra', 162204) },
  { f: 'osm2', civ: 'osm', ad: 'Ud Taksimi', ne: 'Vurmalılar eşliğinde ud solosu.', kim: 'Yurdal Tokcan', yer: BCN, lis: 'by4', url: fs('xserra', 126093) },
  { f: 'osm3', civ: 'osm', ad: 'Kanun Taksimi', ne: 'Vurmalılar eşliğinde kanun solosu.', kim: 'Göksel Baktagir', yer: BCN, lis: 'by4', url: fs('xserra', 126094) },
  { f: 'osm4', civ: 'osm', ad: 'Tanbur', ne: 'Saray musikisinin baş sazı tanburla geleneksel ezgi.', kim: 'Selçuk Sipahioğlu', yer: 'Kayıt: xserra, Ankara, 2011', lis: 'by4', url: fs('xserra', 126099) },
  { f: 'osm_s1', civ: 'osm', war: true, ad: 'Davul ve Zurna', ne: 'Mehterin temel sazları olan davul ve zurna; bir Türk düğününden.', kim: 'Davul-zurna ekibi', yer: 'Kayıt: klankbeeld (freesound.org), 2014', lis: 'by4', url: fs('klankbeeld', 246334) },
  { f: 'osm_s2', civ: 'osm', war: true, ad: 'Topluluk Parçası', ne: 'Altı sazendenin birlikte çaldığı ritimli parça.', kim: SAZ, yer: BCN, lis: 'by4', url: fs('xserra', 126090) },
  { f: 'osm_s3', civ: 'osm', war: true, ad: 'Darbuka ve Tef', ne: 'Tef eşliğinde darbuka solosu.', kim: 'Bülent Elmas', yer: BCN, lis: 'by4', url: fs('xserra', 126096) },
  { f: 'gok1', civ: 'gok', ad: 'Uygur Türküsü I', ne: 'İpek Yolu üzerindeki Turfan\'da yaylı saz ve davulla söylenen türkü.', kim: TUR, yer: TK, lis: 'by4', url: fs('RTB45', 232409) },
  { f: 'gok2', civ: 'gok', ad: 'Uygur Türküsü II', ne: 'Aynı ustadan yaylı saz ve davul eşlikli türkü.', kim: TUR, yer: TK, lis: 'by4', url: fs('RTB45', 179390) },
  { f: 'gok3', civ: 'gok', ad: 'Bozkır Karşılama Türküsü', ne: 'Konukları karşılarken söylenen Moğol ezgisi.', kim: 'İç Moğolistanlı ozanlar', yer: 'Kayıt: RTB45, İç Moğolistan', lis: 'by4', url: fs('RTB45', 232410) },
  { f: 'gok_s1', civ: 'gok', war: true, ad: 'Uygur Saz Havası', ne: 'Sözsüz yaylı saz ve davul havası.', kim: TUR, yer: TK, lis: 'by4', url: fs('RTB45', 192677) },
  { f: 'gok_s2', civ: 'gok', war: true, ad: 'Uygur Türküsü III', ne: 'Davul eşlikli, hızlı türkü.', kim: TUR, yer: TK, lis: 'by4', url: fs('RTB45', 232408) },
  { f: 'vik1', civ: 'vik', ad: 'An Dro', ne: 'Breton halka dansı; Viking pazarındaki kilise dinletisinden.', kim: POB, yer: BORK, lis: 'by4', url: fs('Kyster', 197113) },
  { f: 'vik2', civ: 'vik', ad: 'Branle Simple', ne: '1500\'lerden kalma bir Fransız zincir dansı.', kim: POB, yer: BORK, lis: 'by4', url: fs('Kyster', 197111) },
  { f: 'vik3', civ: 'vik', ad: 'Stella Splendens', ne: '1400 dolaylarından kalma hacı ezgisi.', kim: POB, yer: BORK, lis: 'by4', url: fs('Kyster', 197109) },
  { f: 'vik_s1', civ: 'vik', war: true, ad: 'Viking Pazarı Çalgıcıları', ne: 'Viking pazarında dolaşarak çalan çalgıcılar; arkada pazarın sesi de duyulur.', kim: 'Bork Viking pazarı çalgıcıları', yer: 'Kayıt: Kyster, Danimarka', lis: 'by4', url: fs('Kyster', 103127) },
  { f: 'vik_s2', civ: 'vik', war: true, ad: 'Tocs Occitans', ne: 'Ritimli ortaçağ dans ezgisi.', kim: POB, yer: BORK, lis: 'by4', url: fs('Kyster', 197359) },
  { f: 'biz1', civ: 'biz', ad: 'Bizans İlahisi I', ne: 'Taş katedralde yankılanan Bizans koro ilahisi.', kim: PSA, yer: NYC, lis: 'by4', url: fs('RTB45', 157294) },
  { f: 'biz2', civ: 'biz', ad: 'Soma Hristu', ne: 'Paskalya\'da söylenen Bizans ilahisi.', kim: 'Edward Yong', yer: 'Kendi kaydı, yayımlanma 2006', lis: 'pd', url: ia('EdwardYongPaschalChants') },
  { f: 'biz_s1', civ: 'biz', war: true, ad: 'Bizans İlahisi II', ne: 'Aynı dinletinin son bölümü.', kim: PSA, yer: NYC, lis: 'by4', url: fs('RTB45', 157294) },
  { f: 'biz_s2', civ: 'biz', war: true, ad: 'Hristos Anesti', ne: 'Paskalya\'nın en bilinen ilahisi: "Mesih dirildi".', kim: 'Edward Yong', yer: 'Kendi kaydı, yayımlanma 2006', lis: 'pd', url: ia('EdwardYongPaschalChants') },
  { f: 'ing4', civ: 'ing', ad: 'Cease Sorrows Now', ne: 'Thomas Weelkes\'in 1597 tarihli madrigali.', kim: 'Trio Musica Humana', yer: 'Kayıt: kevp888, La Seine Musicale, 2026', lis: 'by4', url: fs('kevp888', 859576) },
  { f: 'ing1', civ: 'ing', ad: 'Goddesses', ne: 'İlk kez 1651\'de basılan İngiliz kır dansı.', kim: 'Victor Band, Cecil Sharp yönetiminde', yer: `${LOC}, 1915`, lis: 'pd', url: ia('loc-jukebox-13050-goddesses') },
  { f: 'ing2', civ: 'ing', ad: 'Sellenger\'s Round', ne: '16. yüzyıldan beri bilinen halka dansı.', kim: 'Victor Band, Cecil Sharp yönetiminde', yer: `${LOC}, 1916`, lis: 'pd', url: ia('loc-jukebox-15594-sellenger-s-round') },
  { f: 'ing3', civ: 'ing', ad: 'Gathering Peascods', ne: '17. yüzyıldan İngiliz kır dansı.', kim: 'Victor Band, Cecil Sharp yönetiminde', yer: `${LOC}, 1916`, lis: 'pd', url: ia('loc-jukebox-15589-gathering-peascods') },
  { f: 'ing_s1', civ: 'ing', war: true, ad: 'Rule, Britannia!', ne: 'Thomas Arne\'ın 1740 tarihli marşı.', kim: 'Prince\'s Military Band', yer: `${LOC}, 1910`, lis: 'pd', url: ia('loc-jukebox-645323-rule-britannia') },
  { f: 'ing_s2', civ: 'ing', war: true, ad: 'The Black Nag', ne: '17. yüzyıldan hızlı İngiliz kır dansı.', kim: 'Prince\'s Band, Cecil Sharp yönetiminde', yer: `${LOC}, 1916`, lis: 'pd', url: ia('loc-jukebox-654611-the-black-nag') },
  { f: 'jap1', civ: 'jap', ad: 'Kamakura Düğün Müziği', ne: 'Tapınaktaki törende çalınan geleneksel düğün müziği.', kim: 'Kamakura tapınak çalgıcıları', yer: 'Kayıt: RTB45, Tsurugaoka Hachiman-gū, Kamakura', lis: 'by4', url: fs('RTB45', 193801) },
  { f: 'jap2', civ: 'jap', ad: 'Ueno Şamiseni', ne: 'Kiraz çiçeği şenliğinde çalan bir telli saz ustası.', kim: 'Ueno Parkı\'nda bir saz ustası', yer: 'Kayıt: RTB45, Tokyo', lis: 'by4', url: fs('RTB45', 195521) },
  { f: 'jap_s1', civ: 'jap', war: true, ad: 'Taiko I', ne: 'Büyük Japon davulları; savaş alanında buyruk vermek için de çalınırdı.', kim: TAI, yer: FETE, lis: 'by4', url: fs('kevp888', 475191) },
  { f: 'jap_s2', civ: 'jap', war: true, ad: 'Taiko II', ne: 'Aynı topluluktan ikinci taiko parçası.', kim: TAI, yer: FETE, lis: 'by4', url: fs('kevp888', 475200) },
  { f: 'jap_s3', civ: 'jap', war: true, ad: 'Sanja Matsuri', ne: 'Asakusa\'daki şenlikte davul ve kaval.', kim: 'Şenlik çalgıcıları', yer: 'Kayıt: manuke, Tokyo, 2008', lis: 'cc0', url: fs('manuke', 315888) },
];
