/** Medeniyetlerin müzikleri: her devlete tek, sözsüz, gerçek kayıt. Dosyalar public/muzik altında; tools/audio/kayit.py hazırlar. */
import type { CivId } from '../sim/data';
export const LICS = { by4: ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'], sa4: ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'], by3: ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'], pd: ['Kamu malı', 'https://creativecommons.org/publicdomain/mark/1.0/'] } as const;
/** f dosya · ad parça · ne açıklama · kim çalan · yer kaydeden, yer, yıl · ek parçaya katılan ikinci kaydın künyesi */
export interface Piece { f: string; civ: CivId; ad: string; ne: string; kim: string; yer: string; lis: keyof typeof LICS; url: string; ek?: { yer: string; lis: keyof typeof LICS; url: string } }
const fs = (u: string, n: number) => `https://freesound.org/people/${u}/sounds/${n}/`, ia = (n: string) => `https://archive.org/details/${n}`, LOC = 'Kongre Kütüphanesi ses arşivi';
export const PIECES: Piece[] = [
  { f: 'osm', civ: 'osm', ad: 'Mehter', ne: 'Mehter takımının marşı; arada mehterin temel sazları davul ve zurna tek başına çalar.', kim: 'Mehter takımı ve bir davul-zurna ekibi', yer: 'Kayıt: Pibwl, Kielce, 2013', lis: 'sa4', url: 'https://commons.wikimedia.org/wiki/File:Mehteran_military_band_MSPO2.webm', ek: { yer: 'Kayıt: klankbeeld (freesound.org), 2014', lis: 'by4', url: fs('klankbeeld', 246334) } },
  { f: 'gok', civ: 'gok', ad: 'Tambura Doğaçlaması', ne: 'Dombrayla aynı aileden, uzun saplı ve dem telli tamburayla çalınan ezgi.', kim: 'Boris Todorović', yer: 'Kayıt: Tomlija (freesound.org)', lis: 'by3', url: fs('Tomlija', 110333) },
  { f: 'vik', civ: 'vik', ad: 'An Dro', ne: 'Danimarka\'daki Viking pazarında çalınan sözsüz bir halka dansı.', kim: 'Pøbel topluluğu', yer: 'Kayıt: Kyster, Bork, Danimarka, 2013', lis: 'by4', url: fs('Kyster', 197113) },
  { f: 'biz', civ: 'biz', ad: 'Sakız\'dan Gelen Gemi', ne: 'Ege adalarından, kemanın öne çıktığı sözsüz bir Rum ezgisi.', kim: 'Makrigiannis Üçlüsü', yer: `${LOC}, 1918`, lis: 'pd', url: ia('loc-jukebox-27512-ship-from-chios') },
  { f: 'ing', civ: 'ing', ad: 'Sellenger\'s Round', ne: '16. yüzyıldan beri bilinen İngiliz halka dansı.', kim: 'Victor Band, Cecil Sharp yönetiminde', yer: `${LOC}, 1916`, lis: 'pd', url: ia('loc-jukebox-15594-sellenger-s-round') },
  { f: 'jap', civ: 'jap', ad: 'Ueno Telleri', ne: 'Tokyo\'da kiraz çiçeği şenliğinde bir telli saz ustasının çaldığı geleneksel ezgi.', kim: 'Ueno Parkı\'nda bir saz ustası', yer: 'Kayıt: RTB45, Tokyo', lis: 'by4', url: fs('RTB45', 195521) },
];
