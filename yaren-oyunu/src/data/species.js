import { YENI } from './species2.js';
import { ATA, GUC, SOY } from './evrim.js';
import { USTA, MOVES, esi } from './moves.js';
import { yaradilis } from './ozellik.js';
// Ottomon Defteri: türler. b: [can, güç, savunma, hız]. r: bağ kolaylığı. ev: [seviye, tür] (soylar ve seviyeler: evrim.js)
const S = {};
let no = 0;
const sp = (id, n, el, b, r, o) => {
  S[id] = { id, no: ++no, n, el: el.split(' '), b, r, ...o };
};
const L = s =>
  s.split(' ').map(x => {
    const [l, m] = x.split(':');
    return [+l, m];
  });
const koz = L('1:koz_pati 5:kivilcim 9:tas_kabuk 13:kor_yurek 18:alev 25:kaya_firlat 31:sarsinti 37:yanardag'),
  su = L('1:damla 5:kopuk 9:kaynak 14:girdap 20:pirilti 26:isik_huzmesi 32:safak 37:tufan'),
  yp = L('1:yaprak_tokat 5:findik_yagmuru 9:sarmasik 14:bahar 19:cicek_firtinasi 25:kaya_firlat 31:sarsinti 37:orman_ofkesi');
sp('kozkuzu', 'Közkuzu', 'koz', [46, 50, 44, 48], 0.35, {
  t: 'Köz Kuzusu',
  ev: [15, 'korkoc'],
  L: koz,
  d: 'Yünü hiç sönmeyen kömürlerden. Üşüyen birini görünce hemen yanına kıvrılır. Hapşırınca kıvılcım saçar.',
});
sp('korkoc', 'Korkoç', 'koz', [60, 66, 57, 60], 0.22, {
  t: 'Kor Koçu',
  ev: [30, 'volkoc'],
  L: koz,
  d: 'Boynuzları içten içe yanar. İnatlaştığı zaman çevresindeki çimenler sararır.',
});
sp('volkoc', 'Volkoç', 'koz tas', [80, 88, 80, 70], 0.12, {
  t: 'Yanardağ Koçu',
  L: koz,
  d: 'Uyuyan bir yanardağın kalbinde doğduğu söylenir. Toslaştığında yer gürler.',
});
sp('suvan', 'Suvan', 'su', [46, 46, 44, 54], 0.35, {
  t: 'Göl Kedisi',
  ev: [15, 'dalvan'],
  L: su,
  d: 'Bir gözü göl, bir gözü gün batımı rengindedir. Sudan korkmayan tek kedi olmakla övünür.',
});
sp('dalvan', 'Dalvan', 'su', [59, 62, 57, 68], 0.22, {
  t: 'Dalga Kedisi',
  ev: [30, 'sahvan'],
  L: su,
  d: 'Kuyruğuyla küçük dalgalar yaratıp üzerinde kayar. Islanan tüyleri anında kurur.',
});
sp('sahvan', 'Şahvan', 'su isik', [78, 82, 74, 86], 0.12, {
  t: 'Göller Şahı',
  L: su,
  d: 'Yelesindeki su damlaları ay ışığını saklar. Gölün dibindeki batık fenerleri o korur.',
});
sp('findicik', 'Fındıcık', 'yaprak', [52, 47, 48, 42], 0.35, {
  t: 'Fındık Yavrusu',
  ev: [15, 'findayi'],
  L: yp,
  d: 'Kafasındaki fındığı kimseye yedirmez. Kışa hazırlık için sakladıklarının yerini hep unutur.',
});
sp('findayi', 'Fındayı', 'yaprak', [68, 62, 62, 54], 0.22, {
  t: 'Orman Ayısı',
  ev: [30, 'ulufindik'],
  L: yp,
  d: 'Yakasındaki yapraklar mevsimle renk değiştirir. Sarılması ünlüdür, biraz sıkıdır.',
});
sp('ulufindik', 'Ulufındık', 'yaprak tas', [90, 84, 82, 62], 0.12, {
  t: 'Koru Bekçisi',
  L: yp,
  d: 'Boynuzlarında fındık ağaçları yeşerir. Geçtiği her yerde yeni bir orman başlar.',
});
const ge = L('1:yaprak_tokat 4:kivilcim 8:sarmasik 13:polen 18:cicek_firtinasi 25:bahar 32:yel_dansi 38:orman_ofkesi');
sp('gelincik', 'Gelincik', 'yaprak', [42, 44, 38, 56], 0.85, {
  t: 'Çiçek Sansarı',
  ev: [18, 'gelinsah'],
  L: ge,
  d: 'Hem çiçek hem sansar: hangisi olduğuna kendi de karar verememiş. Tarlada durunca görünmez olur.',
});
sp('gelinsah', 'Gelinşah', 'yaprak', [66, 72, 58, 86], 0.35, {
  t: 'Gelincik Sultanı',
  L: ge,
  d: 'Kızıl eteğini savurunca bütün ova çiçeğe durur. Bakışları insanı uyutur.',
});
const le = L('1:kanat 4:hortum 9:yel_dansi 15:kopuk 21:yel_bicagi 28:kaynak 36:lodos');
sp('leylim', 'Leylim', 'yel', [44, 43, 41, 52], 0.85, {
  t: 'Yuva Kuşu',
  ev: [20, 'leyleka'],
  L: le,
  d: 'Yuvasını başında taşır, böylece hiç geç kalmaz. Gagasını takırdatarak türkü söyler.',
});
sp('leyleka', 'Leyleka', 'yel', [72, 74, 64, 82], 0.35, {
  t: 'Göç Kuşu',
  L: le,
  d: 'Her bahar tam aynı bacaya konar. Taşıdığı bohçadan mutlaka iyi haber çıkar.',
});
const pi = L('1:pirilti 4:isik_huzmesi 9:nazar_degmesi 14:hortum 19:polen 24:safak 30:sifa_isigi 38:gunes_halkasi');
sp('piril', 'Pırıl', 'isik', [40, 47, 38, 53], 0.8, {
  t: 'Ateşböceği',
  ev: [19, 'pervane'],
  L: pi,
  d: 'Karanlıkta yolunu şaşıranlara eşlik eder. Heyecanlanınca feneri yanıp söner.',
});
sp('pervane', 'Pervane', 'isik yel', [64, 79, 60, 84], 0.35, {
  t: 'Işık Kelebeği',
  L: pi,
  d: 'Kanatlarındaki desenler eski fenerlerin camlarına benzer. Işığa âşıktır ama artık yanmaz.',
});
const ka = L('1:tas_kafa 5:kaya_firlat 10:tas_kabuk 16:sinsi_bakis 21:sarsinti 29:kor_yurek 38:peri_bacasi');
sp('kangalcik', 'Kangalcık', 'tas', [54, 47, 52, 36], 0.8, {
  t: 'Sürü Yavrusu',
  ev: [22, 'kayakangal'],
  L: ka,
  d: 'Kocaman patilerine takılıp düşer ama belli etmez. Sürüsünü sayarken uyuyakalır.',
});
sp('kayakangal', 'Kayakangal', 'tas', [86, 78, 88, 52], 0.3, {
  t: 'Kaya Bekçisi',
  L: ka,
  d: 'Sırtındaki kayalar yılların yadigârı. Havladığında tepelerden çakıl yuvarlanır.',
});
const ha = L('1:damla 4:kopuk 10:yel_dansi 16:girdap 22:buz_sacagi 28:kaynak 36:tufan');
sp('hamsik', 'Hamsik', 'su', [40, 46, 38, 60], 0.85, {
  t: 'Horon Balığı',
  ev: [18, 'hamsikral'],
  L: ha,
  d: 'Kemençe sesi duyunca yerinde duramaz. Bütün sürü suyun içinde horon teper, dalgalar da onlara uyar.',
});
sp('hamsikral', 'Hamsikral', 'su', [68, 80, 62, 86], 0.35, {
  t: 'Deniz Beyi',
  L: ha,
  d: 'Bıyığı ve tacıyla pek gururludur. Bir ıslığıyla bütün sürü horona durur.',
});
sp('virnil', 'Vırnil', 'su yaprak', [58, 50, 54, 44], 0.7, {
  t: 'Nilüfer Kurbağası',
  L: L('1:damla 5:sarmasik 10:kopuk 15:polen 20:cicek_firtinasi 26:kaynak 32:girdap 39:orman_ofkesi'),
  d: 'Başındaki nilüfer keyfi yerindeyse açar. Akşamları en kalın sesiyle ninni söyler.',
});
const sa = L('1:tas_kafa 8:kaya_firlat 14:tas_kabuk 18:kivilcim 23:sarsinti 29:alev 38:peri_bacasi');
sp('salyabaca', 'Salyabaca', 'tas', [56, 48, 62, 26], 0.7, {
  t: 'Bacalı Salyangoz',
  ev: [27, 'bacakule'],
  L: sa,
  d: 'Kabuğunda minik bir oda vardır. Misafir gelince penceresinin ışığını yakar.',
});
sp('bacakule', 'Bacakule', 'tas', [84, 76, 98, 34], 0.3, {
  t: 'Kule Salyangozu',
  L: sa,
  d: 'Kabuğu yüzyıllardır büyüyen bir peri bacasıdır. İçinde bir güvercin ailesi oturur.',
});
sp('balonik', 'Balonik', 'yel koz', [62, 62, 52, 62], 0.55, {
  t: 'Balon Perisi',
  L: L('1:kanat 8:kivilcim 14:hortum 20:yel_dansi 25:alev 32:yel_bicagi 39:lodos'),
  d: 'Sepetinde oturan küçük peri dümeni hiç bırakmaz. Gün doğarken gökyüzüne ilk o çıkar.',
});
sp('semavur', 'Semavur', 'koz', [74, 64, 72, 40], 0.45, {
  t: 'Çay Ustası',
  L: L('1:koz_pati 8:kopuk 14:dem 20:alev 26:tas_kabuk 32:girdap 39:yanardag'),
  d: 'Demini almadan kimseye çay vermez. Kavga edenleri aynı masaya oturtmakta ustadır.',
});
const na = L('1:pirilti 6:sinsi_bakis 10:isik_huzmesi 16:nazar_degmesi 22:safak 28:kabus 34:sifa_isigi 40:gunes_halkasi');
sp('nazarcik', 'Nazarcık', 'isik', [48, 52, 58, 46], 0.5, {
  t: 'Göz Boncuğu',
  ev: [28, 'nazarhan'],
  L: na,
  d: 'Kötü bakışları üstüne çeker, sonra gözünü kırpıp unutur. Asla ilk o göz kırpmaz.',
});
sp('nazarhan', 'Nazarhan', 'isik', [76, 84, 86, 66], 0.22, {
  t: 'Boncuk Hanı',
  L: na,
  d: 'Kanatlarını açınca kem gözler yolunu şaşırır. Bin yıllık bir cam ustasının son eseri.',
});
const ca = L('1:citirti 8:simsek_oku 14:sarj 19:sinsi_bakis 24:cakim 31:kabus 39:gok_gurultusu');
sp('cakcakal', 'Çakçakal', 'simsek', [48, 56, 42, 64], 0.6, {
  t: 'Kıvılcım Çakalı',
  ev: [27, 'simcakal'],
  L: ca,
  d: 'Koşarken ardında mavi izler bırakır. Çok konuşur, konuştukça saçları dikilir.',
});
sp('simcakal', 'Şimçakal', 'simsek', [70, 88, 60, 98], 0.25, {
  t: 'Fırtına Çakalı',
  L: ca,
  d: 'Gök gürlemeden önce o ulur. Şimşekle yarışır, çoğu zaman kazanır.',
});
const ya = L('1:golge_pence 8:sis_oku 14:kanat 20:can_emme 26:kabus 31:yel_bicagi 39:tutulma');
sp('yarasis', 'Yarasis', 'golge yel', [48, 53, 46, 62], 0.65, {
  t: 'Sis Yarasası',
  ev: [29, 'karayaras'],
  L: ya,
  d: 'Baş aşağı uyur, dünyayı doğru sandığı için uyanınca şaşırır. Kuyruğunda kristal taşır.',
});
sp('karayaras', 'Karayaras', 'golge yel', [74, 82, 66, 88], 0.28, {
  t: 'Gece Kanadı',
  L: ya,
  d: 'Kanat sesi duyulmaz, yalnızca rüzgârı hissedilir. Kaybolanları mağaradan çıkarır.',
});
const go = L('1:golge_pence 8:sis_oku 15:sinsi_bakis 22:kiragi 26:kabus 32:can_emme 39:tutulma');
sp('golpar', 'Gölpar', 'golge', [56, 62, 50, 64], 0.45, {
  t: 'Gölge Yavrusu',
  ev: [32, 'karapars'],
  L: go,
  d: 'Kendi gölgesiyle saklambaç oynar. Benekleri karanlıkta yıldız gibi parlar.',
});
sp('karapars', 'Karapars', 'golge', [80, 96, 72, 94], 0.2, {
  t: 'Ay Parsı',
  L: go,
  d: 'Adımları karda bile iz bırakmaz. Dağların en eski ve en sessiz sakini.',
});
const kd = L('1:kiragi 8:buz_sacagi 14:kar_ortusu 20:yaprak_tokat 26:tipi 32:bahar 38:cicek_firtinasi 42:cig');
sp('kardelik', 'Kardelik', 'buz', [54, 54, 52, 66], 0.6, {
  t: 'Kar Tavşanı',
  ev: [34, 'kardelen'],
  L: kd,
  d: 'Karın altında baharı bekler. Kulaklarındaki çiçekler ilk güneşle çınlar.',
});
sp('kardelen', 'Kardelen', 'buz yaprak', [78, 80, 74, 92], 0.25, {
  t: 'Bahar Elçisi',
  L: kd,
  d: 'Bastığı yerde kar erir, çiçek açar. Kışın bittiğini herkese o haber verir.',
});
const bu = L('1:tas_kafa 8:kiragi 14:buz_sacagi 20:kar_ortusu 27:tipi 33:sarsinti 41:cig');
sp('buzag', 'Buzağ', 'buz', [66, 56, 60, 40], 0.6, {
  t: 'Ayaz Buzağısı',
  ev: [36, 'buzboga'],
  L: bu,
  d: 'Burnundan minik kar taneleri üfler. Sütü dondurmaya benzer, köyün çocukları bayılır.',
});
sp('buzboga', 'Buzboğa', 'buz', [98, 88, 90, 50], 0.2, {
  t: 'Zemheri Boğası',
  L: bu,
  d: 'Yelesinden sarkan buzlar hiç erimez. Çığların önünde durup köyleri korur.',
});
sp('kilimbaga', 'Kilimbağa', 'tas', [82, 66, 94, 28], 0.4, {
  t: 'Kilim Kaplumbağası',
  L: L('1:tas_kafa 8:kaya_firlat 14:kis_uykusu 20:tas_kabuk 24:sarsinti 32:sifa_isigi 40:peri_bacasi'),
  d: 'Sırtındaki her motif bir hatıradır. Çok yaşlıları bütün bir köyün masalını taşır.',
});
sp('karetta', 'Karetta', 'su', [74, 60, 80, 44], 0.5, {
  t: 'Mercan Kaplumbağası',
  L: L('1:damla 6:kopuk 11:tas_kabuk 16:kaynak 21:girdap 28:isik_huzmesi 37:tufan'),
  d: 'Doğduğu kumsala ne kadar uzağa gitse de döner. Sırtında küçük bir resif büyütür.',
});
sp('akrebik', 'Akrebik', 'tas', [58, 70, 68, 56], 0.55, {
  t: 'Ametist Akrebi',
  L: L('1:tas_kafa 8:sis_oku 14:kaya_firlat 20:sinsi_bakis 25:sarsinti 31:kabus 39:peri_bacasi'),
  d: 'Kıskaçları kristaldendir, kırılmasın diye çok nazik davranır. İğnesi yalnızca gıdıklar.',
});
sp('sahmeran', 'Şahmeran', 'yaprak', [100, 96, 90, 84], 0.1, {
  t: 'Yılanların Şahı',
  leg: 1,
  L: L('1:yaprak_tokat 8:sis_oku 14:sarmasik 20:polen 26:can_emme 32:cicek_firtinasi 38:bahar 42:orman_ofkesi'),
  d: 'Yeraltındaki bahçesinde bütün şifaların sırrını saklar. Bir kez ihanete uğradı ama umudunu yitirmedi.',
});
sp('tulpar', 'Tulpar', 'yel', [92, 98, 80, 108], 0.1, {
  t: 'Kanatlı At',
  leg: 1,
  L: L('1:kanat 8:isik_huzmesi 14:yel_dansi 24:yel_bicagi 32:safak 38:lodos 44:gunes_halkasi'),
  d: 'Yıldızların arasında at koşturan kahramanların yoldaşı. Yelesinden dökülen ışık yolu aydınlatır.',
});
sp('tepegoz', 'Tepegöz', 'tas', [120, 98, 96, 36], 0.1, {
  t: 'Mağara Devi',
  leg: 1,
  L: L('1:tas_kafa 8:kaya_firlat 16:sinsi_bakis 24:sarsinti 30:kor_yurek 38:peri_bacasi'),
  d: 'Koca gövdesine rağmen karanlıktan korkar. Yıllardır biri ona masal okusun diye bekliyor.',
});
sp('karabasan', 'Karabasan', 'hayalet golge', [118, 100, 90, 78], 0, {
  t: 'Uyku Çalan',
  leg: 1,
  L: L('1:golge_pence 10:bobo 18:sinsi_bakis 26:can_emme 32:mavi_alaz 37:kabus 41:tutulma 46:gece_treni'),
  d: 'Söylenmemiş korkulardan doğdu. Bir ışık yakılınca aslında ne kadar küçük olduğu görülür.',
});
sp('anka', 'Zümrüdüanka', 'koz isik', [108, 104, 94, 100], 0.1, {
  t: 'Küllerden Doğan',
  leg: 1,
  L: L('1:pirilti 8:kivilcim 18:isik_huzmesi 26:alev 32:sifa_isigi 38:safak 42:yanardag 46:gunes_halkasi'),
  d: "Kaf Dağı'nın ardında yaşar, her fener onun bir tüyünden yanar. Yanar, söner, yeniden doğar.",
});
/** elle yazılanların ham hâli (tools/build-species.mjs okur) */
export const ELLE = Object.fromEntries(Object.values(S).map(s => [s.id, { el: s.el.join(' '), b: s.b, L: [...s.L] }]));
// Yeni türler (tools/yarenler.mjs, tools/evrim → species2.js)
for (const [id, n, el, b, r, o, m, d] of YENI) sp(id, n, el, b, r, { ...o, L: L(m), d });
/** soylar: evrim bağı, aşama, kök ve defter sırası. Soyun üyeleri defterde yan yanadır, efsaneler sonda */
export const SOYU = {};
{
  const D = { ...S };
  for (const k in S) delete S[k];
  let i = 0;
  for (const [z, ...sv] of SOY) {
    const Z = z.split(' ').filter(x => D[x]);
    Z.forEach((x, k) => {
      const s = (S[x] = D[x]);
      s.no = ++i;
      s.as = k + 1;
      s.kok = Z[0];
      if (Z[k + 1]) s.ev = [sv[k], Z[k + 1]];
      else delete s.ev;
      if (GUC[x]) s.b = GUC[x];
      SOYU[x] = Z;
    });
  }
}
/** usta hareketleri: her tür, elementine göre 50 ile 72 arasında öğrenir (tek elementliler ikisini, çift elementliler dördünü) */
for (const k in S) {
  const [a, b] = S[k].el,
    ek = b
      ? [
          [50, USTA[a][0]],
          [56, USTA[b][0]],
          [64, USTA[a][1]],
          [70, USTA[b][1]],
        ]
      : [
          [52, USTA[a][0]],
          [64, USTA[a][1]],
        ];
  S[k].L = [...S[k].L, ...ek];
}
/** yaradılış: soy boyunca aynı kalır. Fiziksel türler vuruşlarını fiziksel eşleriyle, yetenek türleri yetenek eşleriyle öğrenir; ikisine de yatkın olanlar karışık */
{
  for (const k in S) {
    const s = S[k],
      a = ATA[s.kok] || s.kok;
    Object.assign(s, yaradilis(a, S[a].el, s.b));
    const var_ = new Set(s.L.map(x => x[1]));
    let n = 0;
    s.L = s.L.map(([l, m]) => {
      const t = MOVES[m].tr,
        e = t && esi(m);
      if (!e || var_.has(e)) return [l, m];
      // karma türde vuruşlar sırayla iki türden gelir
      const is = s.eg === 'k' ? 'fy'[n++ % 2] : s.eg;
      if (t === is) return [l, m];
      var_.add(e);
      return [l, e];
    });
  }
}
for (const x of SOYU.hamsik) S[x].h = 'su';
for (const x of SOYU.karetta) S[x].h = 'kiyi';
export const SPECIES = S;
export const DEX = Object.keys(S);
/** yalnızca suda yaşar: karada görünmez, yürümez */
export const suda = id => S[id].h === 'su';
