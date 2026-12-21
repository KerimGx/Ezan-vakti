// Oyun verisi: elementler, saldırılar, canavar türleri (Ruhdaşlar)
export function rng(seed) { const s = seed | 0; let n = 0; return () => { n = n + 1; const a = (s + Math.imul(n, 0x6D2B79F5)) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const TYPES = {
  saf: { ad: 'Saf', c: '#b9ab94', i: '◯' }, alev: { ad: 'Alev', c: '#ff6a2b', i: '🔥' }, su: { ad: 'Su', c: '#3b9cff', i: '💧' },
  doga: { ad: 'Doğa', c: '#54c14e', i: '🌿' }, simsek: { ad: 'Şimşek', c: '#ffd02e', i: '⚡' }, buz: { ad: 'Buz', c: '#8fe3f5', i: '❄' },
  toprak: { ad: 'Toprak', c: '#c08a4e', i: '⛰' }, hava: { ad: 'Hava', c: '#a9c4f2', i: '🌀' }, metal: { ad: 'Metal', c: '#93a3b5', i: '⚙' },
  zehir: { ad: 'Zehir', c: '#a951d8', i: '☠' }, ruh: { ad: 'Ruh', c: '#ff6fae', i: '✦' }, isik: { ad: 'Işık', c: '#ffe9a0', i: '☀' },
  golge: { ad: 'Gölge', c: '#5d4a86', i: '☾' }, ejder: { ad: 'Ejder', c: '#5560e6', i: '🐉' }
};
export const TK = Object.keys(TYPES);
// saldıran: [2x], [0.5x]
const CH = {
  saf: [[], ['metal']],
  alev: [['doga', 'buz', 'metal'], ['su', 'alev', 'ejder', 'toprak']],
  su: [['alev', 'toprak'], ['su', 'doga', 'ejder']],
  doga: [['su', 'toprak'], ['alev', 'doga', 'hava', 'zehir', 'metal']],
  simsek: [['su', 'hava', 'metal'], ['toprak', 'simsek', 'doga']],
  buz: [['doga', 'hava', 'ejder', 'toprak'], ['alev', 'su', 'metal', 'buz']],
  toprak: [['alev', 'simsek', 'zehir', 'metal'], ['hava', 'doga']],
  hava: [['doga', 'zehir'], ['simsek', 'metal']],
  metal: [['buz', 'isik', 'saf'], ['alev', 'su', 'metal']],
  zehir: [['doga', 'su', 'isik'], ['zehir', 'toprak', 'metal', 'golge']],
  ruh: [['zehir', 'saf'], ['ruh', 'metal', 'golge']],
  isik: [['golge', 'ejder'], ['isik', 'alev', 'metal']],
  golge: [['ruh', 'isik'], ['golge', 'saf']],
  ejder: [['ejder', 'hava'], ['metal', 'isik']]
};
export function eff(atk, defs) { let m = 1; for (const d of defs) { if (CH[atk][0].includes(d)) m *= 2; else if (CH[atk][1].includes(d)) m *= .5; } return m; }

// Saldırılar: ad|güç|isabet|enerji|sınıf(f/o/d)|görsel|etki
// etkiler: yan:%, don:%, uyu:%, zeh:%, felc:%, sers:% ; a+1 kendine, a-1:% rakibe ; emi:.5 ; tep:.25 ; onc ; cok ; iyi:.5 ; krit
const MV = `
saf:Pençe|40|100|35|f|slash|;Hızlı Atılım|40|100|30|f|hit|onc;Kafa Darbesi|65|95|20|f|hit|;Çılgın Isırık|80|95|15|f|slash|;Kükreme|0|100|30|d|wave|a-1;Odaklan|0|100|20|d|aura|a+1,o+1;Sert Duruş|0|100|25|d|aura|d+1;Dinlenme Nefesi|0|100|8|d|heal|iyi:.5;Tam Güç|120|90|8|f|burst|tep:.25;Yankı Çığlığı|75|100|15|o|wave|;Ezici Son|150|85|5|f|burst|tep:.33
alev:Kıvılcım|40|100|30|o|ball|yan:10;Alev Pençesi|60|100|20|f|slash|yan:10;Alev Topu|75|100|18|o|ball|yan:10;Köz Yağmuru|25|90|15|o|rain|cok;Alev Seli|95|95|12|o|beam|yan:10;Volkan Yumruğu|100|90|10|f|burst|yan:20;İç Ateş|0|100|15|d|aura|a+2;Kavuran Nefes|0|90|15|d|wave|yan:100;Yıldız Cehennemi|130|85|5|o|rain|yan:30
su:Su Fışkırtma|40|100|30|o|ball|;Dalga Kuyruğu|60|100|20|f|slash|;Köpük Işını|65|100|20|o|beam|h-1:20;Girdap|80|95|14|o|burst|;Gelgit|95|95|12|o|wave|;Dip Akıntısı|90|95|12|f|hit|;Şifalı Yağmur|0|100|10|d|heal|iyi:.5;Damla Yağmuru|25|90|15|o|rain|cok;Derin Tufan|130|85|5|o|rain|
doga:Yaprak Bıçağı|45|100|30|f|slash|krit;Sarmaşık Kırbacı|60|100|20|f|slash|;Öz Emme|55|100|18|o|drain|emi:.5;Tohum Sağanağı|25|95|15|f|rain|cok;Orman Işını|85|100|14|o|beam|;Kök Kapanı|90|95|12|f|burst|h-1:30;Uyku Poleni|0|75|12|d|wave|uyu:100;Bahar Özü|0|100|10|d|heal|iyi:.5;Kadim Çiçek|130|85|5|o|burst|emi:.25
simsek:Çıtırtı|40|100|30|o|bolt|felc:10;Kıvılcım Dişi|60|100|20|f|slash|felc:15;Akım Işını|75|100|18|o|beam|felc:10;Yıldırım Hamlesi|50|100|20|f|hit|onc;Yıldırım|95|90|12|o|bolt|felc:20;Şok Ağı|0|90|15|d|wave|felc:100;Gerilim|0|100|15|d|aura|o+1,h+1;Volt Hücumu|110|95|8|f|burst|tep:.25;Gök Gürültüsü|130|80|5|o|bolt|felc:30
buz:Kırağı|40|100|30|o|ball|h-1:10;Buz Dişi|60|100|20|f|slash|don:10;Buz Kıymığı|25|95|15|f|rain|cok;Ayaz Işını|85|100|14|o|beam|don:10;Kristal Darbe|90|95|12|f|burst|;Tipi|105|80|8|o|rain|don:15;Buz Zırhı|0|100|15|d|aura|d+2;Donuk Bakış|0|90|15|d|wave|h-2;Mutlak Sıfır|130|80|5|o|burst|don:30
toprak:Çamur Atışı|40|100|30|o|ball|h-1:20;Kaya Fırlatma|60|95|20|f|ball|;Taş Yumruk|75|100|18|f|hit|;Kaya Çığı|85|95|12|f|rain|sers:15;Yer Yarığı|95|95|12|f|burst|;Kum Perdesi|0|100|15|d|wave|h-1,a-1;Taş Deri|0|100|15|d|aura|d+2;Çöl Işını|90|95|12|o|beam|;Tektonik Öfke|135|85|5|f|burst|
hava:Esinti|40|100|30|o|wave|;Kanat Vuruşu|60|100|20|f|slash|;Pike|70|100|18|f|hit|krit;Rüzgâr Bıçağı|75|95|16|o|slash|krit;Hortum|95|85|12|o|burst|sers:15;Kuyruk Rüzgârı|0|100|15|d|aura|h+2;Gök Dalışı|100|90|10|f|hit|;Süzülüş|45|100|20|f|hit|onc;Fırtınanın Gözü|130|80|5|o|burst|
metal:Demir Pençe|50|100|28|f|slash|;Çelik Kafa|75|100|16|f|hit|sers:15;Metal Yağmuru|25|95|15|f|rain|cok;Ayna Işını|85|100|14|o|beam|;Örs Darbesi|95|90|12|f|burst|d-1:20;Demir Kalkan|0|100|15|d|aura|d+2;Keskinleştir|0|100|15|d|aura|a+2;Gümüş Dalga|80|100|14|o|wave|;Dev Çekiç|135|80|5|f|burst|
zehir:Zehirli İğne|35|100|30|f|ball|zeh:30;Asit|50|100|25|o|ball|d-1:15;Zehir Dişi|65|100|18|f|slash|zeh:30;Zehir Bulutu|0|90|15|d|wave|zeh:100;Çürütme|80|100|14|o|burst|zeh:15;Balçık Bombası|95|90|12|o|ball|zeh:30;Parazit|60|100|15|o|drain|emi:.5;Eritici|0|100|15|d|wave|d-2;Kara Veba|125|85|5|o|rain|zeh:50
ruh:Zihin Dalgası|45|100|30|o|wave|;Hayal Işını|65|100|20|o|beam|;Ninni|0|70|12|d|wave|uyu:100;Rüya Emici|75|100|14|o|drain|emi:.5;Telekinezi|85|100|14|o|burst|;Kâhin Darbesi|80|95|14|f|hit|krit;Berrak Zihin|0|100|15|d|aura|o+2;Meditasyon|0|100|10|d|heal|iyi:.5;Zihin Kırılması|130|85|5|o|burst|
isik:Parıltı|40|100|30|o|ball|;Işık Mızrağı|65|100|20|f|hit|;Şafak Işını|80|100|15|o|beam|;Hale|0|100|10|d|heal|iyi:.5;Kutsal Kılıç|90|95|12|f|slash|;Güneş Yağmuru|25|95|15|o|rain|cok;Kör Edici|0|95|15|d|wave|a-2;Aydınlanma|0|100|12|d|aura|o+1,d+1;Yargı Güneşi|135|85|5|o|beam|
golge:Gölge Pençesi|45|100|30|f|slash|krit;Gölge Topu|70|100|18|o|ball|;Karanlık Diş|80|100|15|f|slash|sers:15;Korku|0|100|15|d|wave|a-1,o-1;Ruh Hırsızı|70|100|14|o|drain|emi:.5;Gece Işını|90|95|12|o|beam|;Pusu|55|100|20|f|hit|onc;Karanlık Pakt|0|100|10|d|aura|a+2,d-1;Hiçlik|135|85|5|o|burst|
ejder:Ejder Pençesi|55|100|25|f|slash|;Ejder Nefesi|70|100|18|o|beam|felc:10;Ejder Dansı|0|100|12|d|aura|a+1,h+1;Pul Kalkanı|0|100|15|d|aura|d+1,o+1;Ejder Hücumu|90|95|12|f|hit|;Meteor|100|85|10|o|rain|;Kadim Kükreme|85|100|12|o|wave|a-1:20;Kuyruk Fırtınası|95|95|12|f|burst|;Ejder Kıyameti|140|80|5|o|rain|`;
export const MOVES = {}; export const MOVES_BY = {};
for (const line of MV.trim().split('\n')) {
  const k = line.indexOf(':'), t = line.slice(0, k); MOVES_BY[t] = [];
  line.slice(k + 1).split(';').forEach((s, i) => {
    const [ad, g, acc, en, cl, fx, e] = s.split('|'); const id = t + i;
    const m = { id, ad, t, g: +g, acc: +acc, en: +en, cl, fx, onc: 0, st: [], stat: [] };
    for (const x of (e || '').split(',').filter(Boolean)) {
      let q;
      if (x === 'onc') m.onc = 1; else if (x === 'cok') m.cok = 1; else if (x === 'krit') m.krit = 1;
      else if ((q = x.match(/^(emi|tep|iyi):(.+)/))) m[q[1]] = +q[2];
      else if ((q = x.match(/^([adoh])([+-]\d)(?::(\d+))?/))) m.stat.push({ s: q[1], n: +q[2], p: q[3] ? +q[3] : 100, self: q[2][0] === '+' || ad === 'Karanlık Pakt' });
      else if ((q = x.match(/^(yan|don|uyu|zeh|felc|sers):(\d+)/))) m.st.push({ k: q[1], p: +q[2] });
    }
    MOVES[id] = m; MOVES_BY[t].push(id);
  });
}
MOVES.cirpin = { id: 'cirpin', ad: 'Çırpınış', t: 'saf', g: 45, acc: 100, en: 999, cl: 'f', fx: 'hit', onc: 0, st: [], stat: [], tep: .25 };
export const ST = { yan: { ad: 'YANIK', c: '#ff6a2b' }, don: { ad: 'DONUK', c: '#7fd8f0' }, uyu: { ad: 'UYKU', c: '#8d93b8' }, zeh: { ad: 'ZEHİR', c: '#a951d8' }, felc: { ad: 'FELÇ', c: '#e0b400' } };
export const STAT_AD = { a: 'Saldırı', d: 'Savunma', o: 'Ruh Gücü', h: 'Hız' };
export function moveDesc(m) {
  const p = []; if (m.onc) p.push('Her zaman ilk vurur.'); if (m.cok) p.push('2-5 kez vurur.'); if (m.krit) p.push('Kritik şansı yüksek.');
  if (m.emi) p.push('Verdiği hasarın bir kısmı kadar iyileştirir.'); if (m.tep) p.push('Kullanana da hasar verir.'); if (m.iyi) p.push('Canın yarısını yeniler.');
  for (const s of m.st) p.push(s.k === 'sers' ? `%${s.p} sersemletir.` : `%${s.p} ${ST[s.k].ad.toLocaleLowerCase('tr')} bırakır.`);
  for (const s of m.stat) p.push(`${s.p < 100 ? '%' + s.p + ' ' : ''}${s.self ? 'Kendi' : 'Rakibin'} ${STAT_AD[s.s]} ${s.n > 0 ? '+' : ''}${s.n}.`);
  return p.join(' ') || 'Doğrudan hasar verir.';
}

// Türler: id, gövde, üç evre adı, istatistik eğilimi [can,sal,sav,ruh,hız], özellikler, uyumlu elementler, tanım
const SP = [
  ['kurt', 'quad', ['enik', 'kurt', 'börü'], [1, 1.25, .9, .8, 1.1], { ear: 'point', tail: 'bushy', snout: 1, mane: .5 }, 'alev buz golge simsek saf metal', 'sürüsüne sadık bir avcı'],
  ['kedi', 'quad', ['mırık', 'pars', 'kaplan'], [.85, 1.2, .8, .95, 1.3], { ear: 'point', tail: 'long', snout: .45, slim: 1 }, 'golge simsek doga ruh isik alev', 'sessiz adımlı bir pusucu'],
  ['ayi', 'quad', ['bodur', 'ayı', 'azman'], [1.35, 1.25, 1.1, .7, .65], { ear: 'round', tail: 'stub', snout: .6, fat: 1 }, 'toprak buz saf doga metal', 'yavaş ama durdurulamaz bir dev'],
  ['tilki', 'quad', ['tilcik', 'tilki', 'dokuzkuyruk'], [.85, .85, .85, 1.3, 1.25], { ear: 'big', tail: 'multi', snout: .9, slim: 1 }, 'ruh alev isik buz golge', 'zekâsıyla ün salmış bir düzenbaz'],
  ['geyik', 'quad', ['oğlak', 'ceylan', 'maral'], [1, .95, .9, 1.15, 1.15], { ear: 'leaf', tail: 'stub', snout: .8, horn: 'antler', legs: 1.35, slim: 1 }, 'doga isik buz ruh toprak', 'zarif bir orman bekçisi'],
  ['boga', 'quad', ['dana', 'boğa', 'tosun'], [1.2, 1.3, 1.1, .65, .8], { ear: 'leaf', tail: 'tuft', snout: .7, horn: 'bull', fat: .6 }, 'toprak alev metal saf simsek', 'öfkesi dağları titreten bir hücumcu'],
  ['at', 'quad', ['tay', 'küheylan', 'tulpar'], [1, 1.05, .85, 1, 1.3], { ear: 'point', tail: 'bushy', snout: 1.2, legs: 1.45, mane: 1, slim: 1, wingAt: 3 }, 'hava isik alev simsek su', 'rüzgârla yarışan bir gezgin'],
  ['tavsan', 'quad', ['ponçik', 'tavşan', 'zıpır'], [.85, 1, .8, 1, 1.4], { ear: 'long', tail: 'puff', snout: .3, hop: 1 }, 'saf doga simsek buz ruh isik', 'bir an olsun yerinde duramayan bir koşucu'],
  ['gergedan', 'quad', ['tosbur', 'boynuz', 'gergedan'], [1.2, 1.25, 1.35, .6, .6], { ear: 'round', tail: 'tuft', snout: 1, horn: 'nose', fat: .8, plates: 1 }, 'toprak metal saf buz', 'yürüyen bir kale'],
  ['kertenkele', 'lizard', ['keler', 'kertenkele', 'varan'], [.95, 1.1, 1, 1, 1.05], { tail: 'thick', snout: .8, crest: 'spike' }, 'alev zehir toprak doga simsek', 'güneşi içen soğukkanlı bir avcı'],
  ['timsah', 'lizard', ['çenecik', 'timsah', 'leviyat'], [1.15, 1.3, 1.15, .75, .7], { tail: 'thick', snout: 1.6, crest: 'plates', fat: .5 }, 'su toprak zehir metal', 'çeneleriyle kayayı ufalayan bir pusucu'],
  ['ejder', 'dragon', ['ejdercik', 'ejder', 'ejderha'], [1.1, 1.2, 1.05, 1.2, 1], { tail: 'thick', snout: .9, horn: 'back', crest: 'spike' }, 'ejder alev buz simsek golge su', 'efsanelerin yaşayan mirasçısı'],
  ['kaplumbaga', 'turtle', ['tosbağa', 'kabuk', 'kalkan'], [1.15, .85, 1.5, 1, .5], { tail: 'stub', snout: .4 }, 'su toprak doga metal alev buz', 'sabrı kabuğu kadar sağlam bir bilge'],
  ['kus', 'bird', ['civcik', 'kanat', 'kartal'], [.9, 1.15, .8, .95, 1.3], { beak: 1, crest: 'feather' }, 'hava alev simsek isik saf', 'gökyüzünün keskin gözü'],
  ['baykus', 'bird', ['puhucuk', 'baykuş', 'puhu'], [1, .8, .95, 1.3, 1], { beak: .5, ear: 'tuft', fat: 1, bigeye: 1 }, 'ruh golge buz isik doga', 'gecenin sırlarını saklayan bir kâhin'],
  ['karga', 'bird', ['gakcık', 'karga', 'kuzgun'], [.85, 1.1, .8, 1.15, 1.2], { beak: 1.3, slim: 1 }, 'golge zehir metal hava', 'parlak şeyleri ve felaketleri toplayan bir haberci'],
  ['penguen', 'bird', ['badik', 'penguen', 'imparator'], [1.15, .95, 1.1, 1.1, .75], { beak: .6, fat: 1, flip: 1 }, 'buz su metal saf', 'fırtınada bile saf tutan bir asker'],
  ['zumrut', 'bird', ['pırpır', 'tavus', 'zümrüdüanka'], [1, .85, .9, 1.35, 1.1], { beak: .7, crest: 'feather', tail: 'fan', slim: 1 }, 'isik alev doga ruh', 'küllerinden doğan bir ihtişam'],
  ['yilan', 'serpent', ['solucuk', 'yılan', 'şahmeran'], [.95, 1.15, .95, 1.1, 1.1], { snout: .7, hood: 1 }, 'zehir golge doga toprak simsek metal', 'fısıltısı insanı uyutan bir gizemli'],
  ['evren', 'serpent', ['kıvrım', 'girdap', 'evren'], [1.15, 1, 1, 1.25, .9], { snout: 1, horn: 'back', fins: 1 }, 'su ejder hava buz isik', 'denizleri çalkalayan kadim bir kudret'],
  ['balik', 'fish', ['yüzgeç', 'balık', 'köpekbalığı'], [1, 1.25, .85, .95, 1.15], { snout: .8 }, 'su simsek buz golge zehir', 'havada yüzmeyi öğrenmiş bir akıntı sürücüsü'],
  ['vatoz', 'manta', ['pulcuk', 'vatoz', 'manta'], [1.1, .85, 1, 1.2, 1], { tail: 'whip' }, 'su hava simsek ruh golge', 'göğü deniz sanan bir süzülen'],
  ['ahtapot', 'octo', ['kolcuk', 'ahtapot', 'kraken'], [1.1, 1.05, .95, 1.25, .8], { bigeye: 1 }, 'su zehir golge ruh alev', 'sekiz ayrı düşünceyi aynı anda düşünen bir dahi'],
  ['denizanasi', 'jelly', ['damla', 'peçe', 'medusa'], [1.1, .7, .95, 1.35, .95], {}, 'su zehir isik ruh simsek', 'dokunuşu hem şifa hem ölüm olan bir peri'],
  ['yengec', 'crab', ['kıskaç', 'yengeç', 'zırhlı'], [1, 1.3, 1.35, .65, .75], { claw: 1 }, 'su toprak metal alev buz', 'geri adım atmayan, yalnızca yan yürüyen bir savaşçı'],
  ['orumcek', 'spider', ['ağcık', 'örümcek', 'tarantu'], [.9, 1.15, 1, 1.1, 1.05], { multieye: 1 }, 'zehir golge metal doga simsek', 'kaderi ağ gibi ören bir dokumacı'],
  ['akrep', 'spider', ['kuyrucuk', 'akrep', 'iğneli'], [.95, 1.3, 1.2, .7, .95], { claw: 1, sting: 1 }, 'zehir toprak alev metal', 'çölün sessiz celladı'],
  ['bocek', 'beetle', ['tırtıl', 'böcek', 'gergit'], [1, 1.3, 1.25, .65, .9], { horn: 'beetle' }, 'doga metal toprak simsek golge', 'kendi ağırlığının yüz katını kaldıran bir pehlivan'],
  ['kelebek', 'moth', ['koza', 'kelebek', 'pervane'], [.9, .65, .85, 1.4, 1.25], { ant: 1 }, 'hava doga ruh isik zehir alev', 'kanat tozuyla rüya gördüren bir sanatçı'],
  ['ari', 'moth', ['vızcık', 'arı', 'kraliçe'], [.9, 1.2, .9, .95, 1.25], { ant: 1, sting: 1, wingSmall: 1 }, 'zehir simsek doga isik', 'kovanı için canını veren bir muhafız'],
  ['golem', 'golem', ['çakıl', 'kaya', 'golem'], [1.2, 1.2, 1.5, .6, .45], { }, 'toprak metal buz alev doga isik', 'unutulmuş ustaların yonttuğu bir bekçi'],
  ['maymun', 'biped', ['şebek', 'maymun', 'goril'], [1, 1.25, .9, .85, 1.15], { ear: 'round', tail: 'long', snout: .4 }, 'alev doga simsek saf toprak', 'taklit ettiği her dövüşü kazanan bir usta'],
  ['pehlivan', 'biped', ['bacaksız', 'pehlivan', 'yeniçeri'], [1.1, 1.35, 1.05, .7, .95], { horn: 'crown', snout: .2, arms: 1.35 }, 'saf metal alev toprak golge isik', 'onuru için dövüşen bir savaşçı'],
  ['raptor', 'biped', ['pençecik', 'avcı', 'tiran'], [1, 1.35, .95, .75, 1.15], { tail: 'thick', snout: 1.4, crest: 'spike', arms: .6 }, 'ejder toprak doga buz zehir', 'eski çağlardan kalma bir yırtıcı'],
  ['yarasa', 'bat', ['cırcık', 'yarasa', 'vampir'], [.9, 1.05, .8, 1.15, 1.3], { ear: 'big', snout: .3 }, 'golge hava zehir ruh', 'yankılarla gören bir gece prensi'],
  ['hayalet', 'ghost', ['fısıltı', 'hayalet', 'karabasan'], [.95, .75, .9, 1.4, 1.1], { }, 'golge ruh buz zehir alev', 'iki dünya arasında unutulmuş bir hatıra'],
  ['mantar', 'plant', ['sporcuk', 'mantar', 'ulumantar'], [1.2, .85, 1.1, 1.2, .6], { cap: 1 }, 'doga zehir ruh golge', 'ormanın yeraltı fısıltılarını dinleyen bir ihtiyar'],
  ['cicek', 'plant', ['filiz', 'çiçek', 'gülşah'], [1.05, .75, 1, 1.35, .85], { flower: 1 }, 'doga isik ruh zehir buz', 'güneşle dans eden bir şifacı'],
  ['agac', 'plant', ['fidan', 'ağaç', 'uluçınar'], [1.35, 1.1, 1.25, .95, .45], { tree: 1 }, 'doga toprak golge buz', 'köklerinde bin yıllık anı taşıyan bir ata'],
  ['balcik', 'blob', ['jölecik', 'balçık', 'muhallebi'], [1.4, .8, .95, 1.1, .65], { }, 'zehir su saf ruh alev simsek', 'her şekle giren, hiçbirinde kalmayan bir muzip'],
  ['cin', 'wisp', ['kıvıl', 'cin', 'ifrit'], [.95, .9, .85, 1.4, 1.1], { }, 'alev ruh simsek buz hava isik', 'saf element enerjisinden doğmuş bir ruh']
];
export const SPECIES = {}; for (const [id, body, st, stat, f, types, desc] of SP) SPECIES[id] = { id, body, st, stat, f, types: types.split(' '), desc };

const ROOT = {
  saf: ['Boz', 'Ak', 'Kır', 'Tüy', 'Duru', 'Ova', 'Yel', 'Pamuk'], alev: ['Köz', 'Kor', 'Alaz', 'Yalaz', 'Lav', 'Kül', 'Yangın', 'Çıra', 'Ateş'],
  su: ['Mercan', 'Dalga', 'Köpük', 'Irmak', 'Çağla', 'Tufan', 'Derin', 'Göl', 'Yosun'], doga: ['Yaprak', 'Çınar', 'Sarmaşık', 'Bahar', 'Çimen', 'Defne', 'Fındık', 'Yonca', 'Orman'],
  simsek: ['Volt', 'Şimşek', 'Çakım', 'Yıldırım', 'Akım', 'Şerare', 'Gürle', 'Kıvılcım'], buz: ['Ayaz', 'Kırağı', 'Kar', 'Buzul', 'Tipi', 'Kristal', 'Don', 'Zemheri'],
  toprak: ['Kum', 'Kaya', 'Çakıl', 'Kil', 'Bozkır', 'Dağ', 'Obsidyen', 'Balkan'], hava: ['Bulut', 'Poyraz', 'Lodos', 'Meltem', 'Bora', 'Esin', 'Gök'],
  metal: ['Çelik', 'Demir', 'Krom', 'Bakır', 'Gümüş', 'Zırh', 'Tunç', 'Pas'], zehir: ['Ağu', 'Zift', 'Asit', 'Baldıran', 'Sam', 'Veba', 'Zakkum', 'Bataklık'],
  ruh: ['Düş', 'Rüya', 'Zihin', 'Tılsım', 'Hayal', 'Efsun', 'Sezgi', 'Kâhin'], isik: ['Şafak', 'Güneş', 'Nur', 'Parıltı', 'Yıldız', 'Altın', 'Seher'],
  golge: ['Gece', 'Kara', 'Zifir', 'Gölge', 'Karanlık', 'Mürekkep', 'Tutulma', 'İs'], ejder: ['Kadim', 'Pul', 'Hakan', 'Ulu', 'Pençe', 'Azur', 'Kağan']
};
const PAL = { // ana, ikincil, karın, vurgu
  saf: [['#d9b98c', '#8a6242', '#fff1da', '#e8775a'], ['#cfc6bd', '#6f6a70', '#ffffff', '#f2a65a'], ['#a87b5b', '#54382b', '#f3d9b8', '#6fb7c9']],
  alev: [['#f0552b', '#7a1f1a', '#ffd38a', '#ffb01f'], ['#e8842c', '#4b2620', '#ffe9b5', '#ff3d1a'], ['#b32a2f', '#2c1a22', '#f7a75c', '#ffd23f'], ['#3b2a30', '#1b1418', '#a33a26', '#ff6a1f']],
  su: [['#2f86e0', '#173f86', '#d6f3ff', '#46e0e6'], ['#38b8c9', '#155a78', '#eafcf3', '#ff9a76'], ['#4660d6', '#232a72', '#c8d8ff', '#7ff0ff'], ['#69c3f2', '#2f6fb0', '#ffffff', '#ffd76b']],
  doga: [['#5cb848', '#2a6636', '#f0f3b8', '#ff7fa5'], ['#8cc63e', '#4c6b22', '#fff7cf', '#ffc83a'], ['#3b9a74', '#1d4f46', '#cdf5cf', '#f2f06a'], ['#a48a55', '#54733a', '#eee2b3', '#79d64f']],
  simsek: [['#ffd12e', '#3a3140', '#fff6c4', '#46c8ff'], ['#f4b51d', '#7a4412', '#fff0b0', '#fffb8a'], ['#5b62d6', '#262452', '#dfe2ff', '#ffe838'], ['#3f4660', '#1c2036', '#ffdf4d', '#6ff0ff']],
  buz: [['#a5e3f5', '#4b8fc4', '#ffffff', '#5fd1ff'], ['#e6f4fb', '#8fb2d8', '#ffffff', '#6a8cff'], ['#7eb6ee', '#40549e', '#eaf8ff', '#c3f7ff'], ['#c9c8f5', '#6f6cc0', '#ffffff', '#8df3f0']],
  toprak: [['#b98549', '#6b4528', '#f0d8a8', '#e8a33a'], ['#8e7560', '#4a3b34', '#d9c4a5', '#5fc2a0'], ['#cf9b63', '#8a4f30', '#ffe9c4', '#c1452f'], ['#7b6a72', '#3d343f', '#c5b1ac', '#ff9d42']],
  hava: [['#b9d2f7', '#6a86c8', '#ffffff', '#ffd98a'], ['#9fe0e0', '#4b8fa8', '#fbffff', '#ff9ec2'], ['#e9e6f7', '#8f86c4', '#ffffff', '#7fd1ff']],
  metal: [['#8d9cb0', '#465064', '#d9e2ec', '#38d6e8'], ['#c08a5a', '#5f4238', '#efd2ad', '#59e0b8'], ['#5a6478', '#262c3b', '#a8b4c6', '#ff5a4d'], ['#c9ced8', '#7b8598', '#ffffff', '#ffc54a']],
  zehir: [['#9a4fd0', '#47206e', '#ecd1ff', '#9df03e'], ['#6fae3a', '#3b2a5c', '#e6f7a5', '#d04bd8'], ['#7a3f8f', '#2b1a3f', '#d7a6e0', '#ff5f8a'], ['#4c7f63', '#25323c', '#cfeec0', '#c8f03c']],
  ruh: [['#f58abd', '#8f3f86', '#ffe9f5', '#8ff0ff'], ['#b48cf0', '#5a3fa0', '#f7efff', '#ffd86f'], ['#7fc9e8', '#6a4fb5', '#ffffff', '#ff87c5']],
  isik: [['#fff0b8', '#d39b3a', '#ffffff', '#ffb52e'], ['#ffffff', '#d8b25a', '#fff8e0', '#6fc8ff'], ['#ffd98a', '#c9684a', '#fffbe8', '#fff27a']],
  golge: [['#443a68', '#1b1630', '#8d7ab8', '#ff3f6e'], ['#2c3148', '#12131f', '#6d7698', '#8a5bff'], ['#5c3350', '#200f24', '#b383a5', '#ffcf3f'], ['#30444c', '#10191f', '#7fa3a5', '#49ffc0']],
  ejder: [['#4a56dd', '#20236b', '#c6cdfa', '#ffb93a'], ['#2f8f8a', '#173f52', '#d3f3d2', '#ff6b4a'], ['#7d3fd0', '#321a66', '#e2cbff', '#5ff0d2'], ['#c23a4e', '#4c1428', '#ffd0b0', '#ffd84a']]
};
const SECOND = { saf: ['hava', 'toprak', 'metal'], alev: ['ejder', 'golge', 'toprak', 'metal', 'isik'], su: ['buz', 'hava', 'zehir', 'ejder', 'ruh'], doga: ['zehir', 'toprak', 'ruh', 'isik'], simsek: ['metal', 'hava', 'isik', 'golge'], buz: ['su', 'hava', 'ruh', 'metal'], toprak: ['metal', 'alev', 'doga', 'ejder'], hava: ['simsek', 'isik', 'ruh', 'ejder'], metal: ['toprak', 'simsek', 'golge'], zehir: ['golge', 'doga', 'su'], ruh: ['isik', 'golge', 'hava'], isik: ['ruh', 'hava', 'metal'], golge: ['zehir', 'ruh', 'ejder', 'alev'], ejder: ['alev', 'hava', 'buz', 'simsek', 'golge'] };

export const FAM = []; export const DEX = []; export const BYID = {};
const cap = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const HABITAT = { saf: 'açık çayırlarda', alev: 'yanardağ eteklerinde', su: 'mercan kıyılarında', doga: 'yaşlı ormanlarda', simsek: 'fırtınalı yaylalarda', buz: 'buzul mağaralarında', toprak: 'kızıl kumullarda', hava: 'bulut hizasındaki kayalıklarda', metal: 'terk edilmiş madenlerde', zehir: 'sisli bataklıklarda', ruh: 'eski mabetlerin çevresinde', isik: 'göksel harabelerde', golge: 'güneş görmeyen vadilerde', ejder: 'kimsenin çıkamadığı zirvelerde' };
const HABIT = ['Güvendiği birinin yanında usulca mırıldanır.', 'Dolunayda bütün gece dans ettiği söylenir.', 'Kızdığında çevresindeki hava titreşir.', 'Topladığı parlak taşları yuvasında saklar.', 'Yalan söyleyenleri kokusundan tanır.', 'Bir kez bağ kurdu mu ömür boyu unutmaz.', 'Çocukların korkularını yiyerek onları rahatlatır.', 'Uyurken vurduğu ritim kalp atışına benzer.', 'Yaralı yolculara yol gösterdiği anlatılır.', 'Rakibini yenince saygıyla başını eğer.', 'Yağmurdan önce kuyruğuyla toprağa işaret çizer.', 'Gözlerindeki ışık, ruhunun gücünü gösterir.', 'Aynı yoldan asla iki kez geçmez.', 'Tatlı meyvelere karşı koyamaz.', 'Eski savaşçılar onun izinde talim yaparmış.', 'Sesini duyan yedi gün boyunca şanslı olurmuş.'];
const STAGED = ['Henüz gücünü tanımayan', 'Gücünü sınamaya başlayan', 'Ustalığının doruğundaki'];
const POWD = { saf: 'Yalın gücüyle', alev: 'İçinde sönmeyen ateşle', su: 'Bedenindeki gelgitle', doga: 'Kökleriyle dinlediği toprakla', simsek: 'Tüylerinde biriken elektrikle', buz: 'Nefesindeki ayazla', toprak: 'Taş gibi iradesiyle', hava: 'Rüzgârla kurduğu dostlukla', metal: 'Dövülmüş çelik bedeniyle', zehir: 'Kendi ürettiği özel ağuyla', ruh: 'Zihin okuma yeteneğiyle', isik: 'Depoladığı gün ışığıyla', golge: 'Gölgelere karışarak', ejder: 'Damarlarındaki kadim kanla' };

function learnset(types, sp, r, stage) {
  const L = [], main = MOVES_BY[types[0]], sec = MOVES_BY[types[1] || 'saf'], saf = MOVES_BY.saf, phys = sp.stat[1] >= sp.stat[3];
  const pick = a => a.filter(id => { const m = MOVES[id]; return m.cl === 'd' || (m.cl === 'f') === phys || r() < .45; });
  L.push([1, r() < .5 ? 'saf0' : 'saf1'], [1, main[0]]);
  const pm = pick(main.slice(1, 8)); pm.sort((a, b) => (MOVES[a].g || 58) - (MOVES[b].g || 58));
  pm.forEach((id, i) => L.push([5 + Math.round(i * 38 / pm.length + r() * 3), id]));
  const ps = pick(sec.slice(1, types[1] ? 8 : 10)).filter(() => r() < (types[1] ? .75 : .55)); ps.sort((a, b) => (MOVES[a].g || 58) - (MOVES[b].g || 58));
  ps.forEach((id, i) => L.push([8 + Math.round(i * 38 / ps.length + r() * 4), id]));
  const cov = MOVES_BY[TK[1 + Math.floor(r() * 13)]]; L.push([24 + Math.floor(r() * 10), cov[3 + Math.floor(r() * 3)]]);
  L.push([30 + Math.floor(r() * 6), saf[8]]); L.push([50 + Math.floor(r() * 5), main[8]]); if (types[1]) L.push([58, MOVES_BY[types[1]][8]]);
  const seen = {}; return L.sort((a, b) => a[0] - b[0]).filter(([, id]) => id && !seen[id] && (seen[id] = 1));
}
function addFamily(spId, type, tier, seed, opt = {}) {
  const sp = SPECIES[spId], r = rng(seed), fam = { i: FAM.length, sp: spId, type, tier, ids: [], ...opt };
  const used = FAM.filter(f => f.type === type).map(f => f.root), roots = ROOT[type];
  let root = roots.filter(x => used.filter(u => u === x).length === Math.min(...roots.map(q => used.filter(u => u === q).length)));
  root = root[Math.floor(r() * root.length)]; fam.root = root;
  const second = opt.second !== undefined ? opt.second : (r() < .62 ? SECOND[type][Math.floor(r() * SECOND[type].length)] : null), secAt = r() < .45 ? 0 : 1 + Math.floor(r() * 2);
  const pal = PAL[type][Math.floor(r() * PAL[type].length)], hue = (r() - .5) * .035, pat = ['yok', 'cizgi', 'benek', 'leke', 'halka', 'degrade', 'pul', 'maske'][Math.floor(r() * 8)];
  const horns = ['yok', 'yok', 'back', 'crown', 'uni', 'crystal', 'ram'], hs = horns[Math.floor(r() * horns.length)], orn = ['yok', 'crystal', 'spike', 'leaf', 'flame', 'yok', 'orb'][Math.floor(r() * 7)];
  const e1 = 14 + Math.floor(r() * 7) + (tier > 6 ? 4 : 0), e2 = 32 + Math.floor(r() * 8) + (tier > 6 ? 3 : 0);
  const v = { hue, pat, hs, orn, w: .9 + r() * .25, head: .92 + r() * .22, leg: .9 + r() * .25, tail: .85 + r() * .4, ear: .85 + r() * .45, eye: Math.floor(r() * 4), pf: 5 + r() * 6, glow: r() < .4 };
  const bst0 = [285, 395, 510].map(x => x + Math.floor(r() * 30) + tier * 2), hab = HABIT[Math.floor(r() * HABIT.length)];
  for (let s = 0; s < 3; s++) {
    const id = DEX.length + 1, types = second && s >= secAt ? [type, second] : [type];
    const w = sp.stat.map(x => x * (.93 + rng(seed * 7 + x * 100)() * .14)), sum = w.reduce((a, b) => a + b);
    const m = { id, ad: cap(root.toLocaleLowerCase('tr') + sp.st[s]), fam: fam.i, sp: spId, stage: s, types, tier, seed, v, pal, stats: w.map(x => Math.round(bst0[s] * x / sum)), evo: s < 2 ? { lv: s ? e2 : e1, to: id + 1 } : null,
      cr: [200, 110, 50][s], xp: [62, 142, 230][s], boy: +((.35 + s * .55) * (.8 + v.w * .4) * (sp.f.fat ? 1.3 : 1)).toFixed(1), kg: Math.round((4 + s * s * 34 + s * 14) * v.w * (sp.f.fat ? 2 : 1) * (type === 'metal' || type === 'toprak' ? 1.8 : 1)),
      desc: `${STAGED[s]}, ${sp.desc}. ${POWD[type]} tanınır ve çoğunlukla ${HABITAT[type]} görülür. ${s === 1 ? HABIT[(HABIT.indexOf(hab) + 5) % 16] : s === 2 ? HABIT[(HABIT.indexOf(hab) + 9) % 16] : hab}` };
    m.learn = learnset(types, sp, rng(seed + s * 0 + 5), s); fam.ids.push(id); DEX.push(m); BYID[id] = m;
  }
  FAM.push(fam); return fam;
}
// Bölge 1..9 → element ağırlıkları
export const ZTYPE = { 1: ['saf', 'doga', 'hava', 'toprak'], 2: ['doga', 'zehir', 'ruh', 'golge'], 3: ['su', 'hava', 'simsek', 'saf'], 4: ['toprak', 'metal', 'alev', 'zehir'], 5: ['alev', 'toprak', 'metal', 'golge'], 6: ['zehir', 'golge', 'su', 'doga'], 7: ['buz', 'ruh', 'metal', 'saf'], 8: ['simsek', 'hava', 'metal', 'ejder'], 9: ['isik', 'ruh', 'ejder', 'golge', 'buz'] };
// Başlangıç üçlüsü
export const STARTERS = [addFamily('kurt', 'alev', 5, 90210, { second: 'golge', starter: 1 }), addFamily('kaplumbaga', 'su', 5, 1453, { second: 'ejder', starter: 1 }), addFamily('geyik', 'doga', 5, 1923, { second: 'isik', starter: 1 })].map(f => f.ids[0]);
{ // 9 bölge x 19 aile
  const used = new Set(['kurtalev', 'kaplumbagasu', 'geyikdoga']), cnt = {}, r = rng(77);
  for (let z = 1; z <= 9; z++) for (let k = 0; k < 19; k++) {
    let best = null, bs = -1;
    for (const sp of SP) for (const t of SPECIES[sp[0]].types) {
      if (used.has(sp[0] + t)) continue; const w = ZTYPE[z].indexOf(t); if (w < 0) continue;
      const s = 3 - w * .45 - (cnt[sp[0]] || 0) * 1.1 - (cnt['t' + t] || 0) * .06 + r() * 1.2; if (s > bs) { bs = s; best = [sp[0], t]; }
    }
    if (!best) continue; used.add(best[0] + best[1]); cnt[best[0]] = (cnt[best[0]] || 0) + 1; cnt['t' + best[1]] = (cnt['t' + best[1]] || 0) + 1;
    addFamily(best[0], best[1], z, 1000 + z * 137 + k * 31, { zone: z });
  }
}
// Efsaneler
export const LEGENDS = [];
[['Umay', 'zumrut', ['isik', 'hava'], 'Yaşamı koruyan ana ruh. Kanatları açıldığında yitik ruhların evine döndüğü söylenir.', 9], ['Erlik', 'ejder', ['golge', 'ejder'], 'Yeraltının efendisi. Hiçlik’ten yükselir; bakışı umudu bile üşütür.', 10], ['Ülgen', 'geyik', ['isik', 'doga'], 'Boynuzlarında yıldızları taşıyan yaratıcı ruh.', 9],
 ['Asena', 'kurt', ['buz', 'isik'], 'Yolunu yitirenlere kılavuzluk eden gök yeleli kurt.', 7], ['Tepegöz', 'pehlivan', ['toprak', 'metal'], 'Tek bir bakışıyla kayaları çatlatan kadim dev.', 4], ['Şahmaran', 'yilan', ['zehir', 'ruh'], 'Bin yılın bilgeliğini saklayan yılanların şahı.', 6],
 ['Yelbegen', 'ejder', ['alev', 'ejder'], 'Ay’ı yutmaya kalkan çok yaşlı ejder.', 5], ['Su İyesi', 'evren', ['su', 'ruh'], 'Bütün suların hafızası ve bekçisi.', 3], ['Tulpar Han', 'at', ['simsek', 'hava'], 'Şimşekten hızlı koşan kanatlı küheylan.', 8],
 ['Karakoncolos', 'maymun', ['golge', 'buz'], 'Zemheri gecelerinde ismini fısıldayan yaratık.', 7], ['Orman İyesi', 'agac', ['doga', 'ruh'], 'Her yaprağı tek tek tanıyan ormanın ruhu.', 2], ['Demirdağ', 'golem', ['metal', 'alev'], 'Eritilen dağdan doğan ilk demir.', 8]
].forEach(([ad, sp, types, desc, z], i) => {
  const id = DEX.length + 1, seed = 5000 + i * 97, r = rng(seed), S = SPECIES[sp], sum = S.stat.reduce((a, b) => a + b), t = types[0];
  const v = { hue: 0, pat: ['degrade', 'pul', 'halka', 'cizgi'][i % 4], hs: ['crown', 'crystal', 'back', 'ram'][i % 4], orn: ['orb', 'crystal', 'flame'][i % 3], w: 1.08, head: .95, leg: 1.1, tail: 1.3, ear: 1.2, eye: 1, pf: 8, glow: true, legend: 1 };
  const m = { id, ad, fam: -1 - i, sp, stage: 2, types, tier: 10, seed, v, pal: PAL[t][i % PAL[t].length], stats: S.stat.map(x => Math.round(650 * x / sum)), evo: null, cr: 12, xp: 320, boy: 3.5 + i * .3, kg: 300 + i * 60, desc, legend: 1, zone: z };
  m.learn = learnset(types, S, rng(seed), 2); LEGENDS.push(id); DEX.push(m); BYID[id] = m;
});

export const ITEMS = {
  bag1: { ad: 'Bağ Taşı', i: '🔹', f: 200, k: 'bag', m: 1, d: 'Yabani bir Ruhdaş ile bağ kurmaya yarar.' }, bag2: { ad: 'Gümüş Bağ Taşı', i: '🔷', f: 600, k: 'bag', m: 1.6, d: 'Bağ kurma şansı daha yüksektir.' }, bag3: { ad: 'Altın Bağ Taşı', i: '🔶', f: 1200, k: 'bag', m: 2.4, d: 'Ustaların kullandığı güçlü taş.' }, bag4: { ad: 'Kadim Bağ Taşı', i: '💠', f: 0, k: 'bag', m: 255, d: 'Asla başarısız olmaz. Çok nadirdir.' },
  can1: { ad: 'Şifa Otu', i: '🌱', f: 150, k: 'can', m: 40, d: '40 can yeniler.' }, can2: { ad: 'Şifa İksiri', i: '🧪', f: 500, k: 'can', m: 110, d: '110 can yeniler.' }, can3: { ad: 'Hayat Suyu', i: '⚗️', f: 1500, k: 'can', m: 9999, d: 'Canı tamamen yeniler.' },
  uyan: { ad: 'Can Tüyü', i: '🪶', f: 1200, k: 'dirilt', m: .5, d: 'Bayılan Ruhdaşı yarı canla uyandırır.' }, arin: { ad: 'Arınma Tozu', i: '✨', f: 250, k: 'arin', d: 'Tüm durum etkilerini giderir.' }, ener: { ad: 'Ruh Özü', i: '🔮', f: 900, k: 'ener', d: 'Tüm saldırıların enerjisini yeniler.' },
  seker: { ad: 'Bilgelik Meyvesi', i: '🍑', f: 3000, k: 'lv', d: 'Bir Ruhdaşın seviyesini 1 artırır.' }
};

export const xpFor = l => Math.round(l * l * l * .85);
export function makeMon(id, lv, o = {}) {
  const m = { id, lv, xp: xpFor(lv), iv: [0, 0, 0, 0, 0].map(() => Math.floor(Math.random() * 16)), st: null, shiny: o.shiny ?? Math.random() < 1 / 100, uid: Math.random().toString(36).slice(2, 10), mv: [] };
  if (BYID[id].legend) m.iv = m.iv.map(() => 15);
  const L = BYID[id].learn.filter(x => x[0] <= lv); const at = L.filter(x => MOVES[x[1]].g), de = L.filter(x => !MOVES[x[1]].g);
  let ch = at.slice(-3); if (de.length) ch.push(de[de.length - 1]); if (ch.length < 4) ch = [...new Set([...at.slice(-4 + (de.length ? 1 : 0)), ...ch])].slice(-4);
  m.mv = ch.map(x => ({ id: x[1], en: MOVES[x[1]].en })); m.hp = stats(m)[0]; return m;
}
export function stats(m) { const b = BYID[m.id].stats; return b.map((x, i) => i ? Math.floor((2 * x + m.iv[i] * 2) * m.lv / 100) + 5 : Math.floor((2 * x + m.iv[0] * 2) * m.lv / 100) + m.lv + 10); }
export const name = m => m.nick || BYID[m.id].ad;
// Belirli seviyede olması gereken evre
export function stageFor(famIdx, lv) { const f = FAM[famIdx]; let id = f.ids[0]; while (BYID[id].evo && BYID[id].evo.lv <= lv) id = BYID[id].evo.to; return id; }
