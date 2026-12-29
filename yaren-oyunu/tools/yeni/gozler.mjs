// Her ottomonun gözü: ad | tip bakış #iris(/sağ göz) #ikinci renk  seçenek=değer
// Tipler ve bakışlar src/gfx/goz.js içinde. Seçenekler: b boyut, x/y gözün baştaki yeri, e eğim, kas kaş kemiği (0-1), n fazladan göz,
// h göz halkası, sc göz akı, pc bebek rengi, cc çizgi rengi, c2 ikinci renk, k iris biçimi, p bebek biçimi, kir kirpik, i iris ölçeği, hal halka kalınlığı
import { TIP } from '../../src/gfx/goz.js';
const LISTE = `
kozkuzu | bebek tatli #e8501c #ffd23a k=ates p=alev b=.92
korkoc | keci kararli #ff8a1e #ffe25a k=ates
volkoc | kor ofkeli #ff6a1c kas=1
suvan | yavrukedi neseli #f2a01e/#2f9df0 b=.82
dalvan | kedi kurnaz #f2a01e/#2f9df0
sahvan | kedi asil #f2a01e/#2f9df0 kas=.5
findicik | boncuk saskin #7a4a20 b=.62
findayi | ayi dik #8a5426
ulufindik | ayi sert #d8902a kas=1 b=.56
gelincik | boncuk yaramaz #3a1a14 b=.58
gelinsah | cicek asil #d23a2a #ffb48a
leylim | serce saskin #2a1c24 h=#ffffff
leyleka | kus asil #8a2414 h=#241c26
piril | petek saskin #e09a1c #fff3a0
pervane | sinek asil #7a4bd0 #ffc8f4
kangalcik | kopek huzunlu #7a4a20
kayakangal | kopek sert #d8902e kas=.8
hamsik | balik saskin #2a3a4a sc=#e4edf4
hamsikral | balik magrur #d89a2a sc=#cfe0ee
virnil | kurbaga sakin #e8a02a
salyabaca | mantis sakin #f6e6cc b=1.05
bacakule | mantis uykulu #f0c09a b=1.05
balonik | dugme tatli #c8503a
semavur | lamba sakin #ff9a2e
nazarcik | nazar
nazarhan | nazar
cakcakal | kurt yaramaz #f0b41e
simcakal | simsek ofkeli #ffd83d kas=.8
yarasis | boncuk saskin #9a5af0 b=.72
karayaras | golge kurnaz #6ff2dc
golpar | golgeyuvar tatli #8df0c8
karapars | golge sert #f3e35a
kardelik | boncuk tatli #2f5fa8 b=.66
kardelen | kar asil #3f8fd8
buzag | inek huzunlu #2d5f90
buzboga | buz ofkeli #6fdcff kas=1
kilimbaga | kaplumbaga uykulu #7a5a2a
karetta | kaplumbaga sakin #1d7f9f
akrebik | mucevher kurnaz #a05ae8 #e6bcff
sahmeran | ejder asil #1fa06e #d8ff9a
tulpar | yildiz asil #4a5ac8
tepegoz | kaplan ofkeli #e89a1e b=.9 kas=1
karabasan | golge ofkeli #ff5d8f
anka | gunes asil #e2452f #ffe07a kir=3
palamik | balik kararli #c8962e
palamir | balik sert #f2a92e
kalkancik | balik saskin #c8a04a sc=#efe6cf
kalkanaga | balik uykulu #d98a2e sc=#e6d8b8
barbunik | altinbalik neseli #e07a2a #ffd070
barbunaz | altinbalik asil #c83a5a #ffc0a0 kir=3
atnil | bukalemun tatli #d87a20 h=#ffd07a
nilsuvar | bukalemun asil #c23f7a h=#6fdccc
pelte | nokta tatli #4a1f4a
peltenur | fer huzunlu #8ab4ff
sekizik | ahtapot saskin #e8b04a
sekizbey | ahtapot kurnaz #ffcf3d
cizirik | balik saskin #f0a41f sc=#fff3b8
cizgol | simsek sert #ffd23a
fofik | altinbalik saskin #2f96c0 #9fe4ff
fofodev | altinbalik ofkeli #c0502e #ffb070
vatozcuk | balik neseli #b8903a
vatozhan | balik kurnaz #e8a02e sc=#d8c8a0
kemirik | kopekbaligi saskin #3a5674 b=.6
disdalga | kopekbaligi sert #33506c kas=.6
kopuksah | buz ofkeli #6ff0ff kas=1 b=.6
fenerik | derin saskin #ffbe4a
dipfener | derin ofkeli #ff6a7f b=.85
yunucan | yunus neseli #2f5fb0
yunusay | yunus asil #5a4ab8 b=.7
balinay | boncuk sakin #2a4a70 b=.4
umbalina | yunus uykulu #2f8f9f b=.82 sc=#eaf4fa
incikef | balik tatli #7a8ab0 sc=#f4f7ff
incisultan | balik asil #b03fa0 sc=#fff0fa kir=4
kilcik | balik kararli #e0762a
kilicbey | balik ofkeli #ffc53d sc=#b8c8e8
nurazan | isilti sakin #e0a02a
karidik | boncuk saskin #1c1424 b=.72
karidar | boncuk sert #3a0c10 b=.72
istakor | mantis ofkeli #ffc85a
dikenaz | boncuk kurnaz #a03aa0 b=.8
alabal | balik neseli #c9a03a sc=#f0eccc
alaselale | balik magrur #3f8fb0
murekka | ahtapot saskin #f08ac0
hattatmur | ahtapot magrur #d9a441
istirin | boncuk tatli #5a3a8a b=.7
incidede | yumuk
yildizan | nokta neseli #4a1a14
vangol | ejder sakin #6fdcff/#ffb84a b=1.12
yengiz | boncuk yaramaz #1a1220 b=.7
yengebas | mantis magrur #ffd060
fokul | boncuk huzunlu #241a2a b=1.0
fokbaba | kopek magrur #4a6a88 b=.62
lulesam | boncuk neseli #3a2016
lulebey | ayi kurnaz #6a3a1c b=.46
kunduzan | boncuk kararli #3a2016
badik | serce saskin #1c1a26 h=#fff3b0
badisah | kus magrur #a8601e
martinaz | kus yaramaz #f2dc7a h=#e8583a
martireis | yirtici sert #f4e48a h=#e8583a hal=6
capkinay | serce kararli #120e18 b=.62
alcik | kus saskin #f6e2a6
allituna | kus asil #ffd84a kir=3 h=#ffe0ea
semendik | kertenkele saskin #ffb63d #fff0a0
semendag | ejder kurnaz #ff9a2d
mandacik | inek uykulu #3a2418
mandabas | inek magrur #a86a20 kas=.7
yusufcan | sinek saskin #d0407f #8fe4ff
yusufsah | sinek sert #18b088 #5a9aff
cikcik | serce neseli #160e0c
cikbey | serce magrur #24140c b=.6
cikan | yirtici sert #e87a1e
dikencik | boncuk tatli #1c1210
kestirpi | boncuk kurnaz #2a180e
topragan | nokta uykulu #120c12 b=.4
kostebey | nokta dik #120c12 b=.4
karincik | karinca saskin #5a1c14
karincabey | petek sert #d8901e #ffe08a
ugurcan | pay tatli #22141c
ugurhan | petek yaramaz #2f8a3a #c8f070
vizbal | petek saskin #5a2e14 #d89a5a
balsultan | petek asil #8a2436 #ff9a6a
cekirgen | mantis yaramaz #f0c24a b=.95
ipekcik | nokta tatli #2e1c3a b=.7
ipekhan | sinek asil #8a5ac0 #f4d8ff b=.9
sipik | at huzunlu #3a2418
merkebey | at uykulu #4a3018
civcan | serce saskin #2a120c
horozan | yirtici ofkeli #ff9420
kabarik | kus magrur #2e1c1a h=#9ad4ee
karskaz | kus sakin #3f86d8 h=#f7a23e
tiftik | keci tatli #cfa870
tiftikhan | keci asil #e0a42e kir=3
pofuduk | boncuk saskin #5a3226 b=.72
pofsah | hilal asil #5a6ad0
kemircik | boncuk saskin #241414 b=.6
ambarbey | boncuk kurnaz #54301a b=.6
sincir | boncuk neseli #241208 b=.66
sincinar | boncuk yaramaz #34200c b=.66
tilkuyruk | tilki kurnaz #c8761c
tilkandil | tilki asil #ffc53d kas=.3
kurtay | kurt tatli #6fa8f0 b=.95
ayulu | kurt sert #8fe6ff k=buz kas=.8
alacan | geyik tatli #6a3c1e
alaguz | geyik asil #2f7a3a
domdom | domuz saskin #54321a
yabandom | domuz ofkeli #f0902a kas=1
tekirnaz | kedi kurnaz #5fc85a
lalecik | yaprak tatli #3a8a3f #b8ec6a
lalezar | cicek asil #c03f7a #ffc6dc
gunebak | tohum neseli #2e1c10 b=.8
gunebey | gunes magrur #e88a1e
mantarik | nokta saskin #3e2214
mantaraga | isilti uykulu #3fc09a
frenkin | cicek yaramaz #d0407f #ffd45a
patlicik | yaprak yaramaz #d8a02e #fff0a0
karniyar | pay magrur #1c0c24 c2=#ffe6a8
sogancik | yagmur huzunlu #4a9ac0
biberik | biber yaramaz #3f9a3a #f4ff8a
isotan | biber ofkeli #ff4a14 kas=.6
narcik | kristal saskin #e0304a #ff9ab0
narsultan | mucevher magrur #e02a4a #ffb0b8
karpuzan | tohum neseli #1c1010 b=.72
kabakandil | kor kurnaz #ffb02a
zeytinik | nokta tatli #22141f
zeytinene | yumuk
salkim | yaprak tatli #4a9a3f #d0f090
bagbozan | pay kurnaz #1c0e2a c2=#ffe08a
cayan | yaprak uykulu #b8481e #ffc07a
pamutay | bebek uykulu #5f8fd0 b=.85
cezvecik | pay yaramaz #30140a c2=#ffdca8
cezvehan | pay magrur #200c06 c2=#ffc56a
ibrikan | su asil #2f8fc0 kir=3
kandilik | lamba tatli #ffb02e
avizar | kristal asil #ffc83d #c8a0ff
davulcan | pay neseli #4a1812
davulbaz | simsek kararli #ffc020
sazende | nota uykulu #c08ae8
tefik | nota saskin #3fae9e
hayalbaz | pay yaramaz #1a0e12 b=1
testicik | nokta saskin #241208
kupdede | yumuk b=.9
cinicik | cini saskin #1f7fb8 #d8403a
cinihan | cini asil #1f9fa8 #d8403a
uckilim | dugme neseli #e8b830 c2=#2a5a6a
carikcik | dugme saskin #4a2c1e c2=#ffe0b0
degirdev | ruzgar sakin #4a9fc8
tiktik | saat saskin #c9402e
saatbaba | cark magrur #d8a83a
sandukkan | golge kurnaz #ffd04a
orsuk | tas dik #ff9a3d
demirdoven | kaya sert #ff8a2a kas=.8
simitan | pay neseli #3e1a0a c2=#fff0d0 b=.95
lokumik | nokta tatli #54102e
lokumsah | mucevher kurnaz #f0b030 #fff0a0
marasik | kar saskin #5fa0d8
marasdag | buz neseli #3f8fd0
bulutcuk | nokta uykulu #34466a b=.7
yagmurhan | yagmur huzunlu #3f7fd0
firtinabey | simsek ofkeli #ffe14a kas=.6
esinti | ruzgar tatli #2fa88f
karayel | buz ofkeli #9aeaff
kartopik | komur tatli
kardede | buz uykulu #3f7fc0
sarkitik | tas uykulu #6ae0f0
alkimar | gokkusagi asil #c04fb0
yildizik | isilti saskin #8a5ae8
takimyildiz | yildiz asil #3a3a9a
hilalik | yumuk uykulu
mehtabi | hilal huzunlu #6a7ae0
magmacik | lav saskin #ff7a1c
erciyan | kor ofkeli #ffb03d kas=1
tuzcuk | nokta saskin #7a2440
tuzkale | tas kararli #ff8ab0
kumrak | kum saskin #a8602a
kumfirt | kum ofkeli #2fb0a0
travercik | su tatli #2fa8c0
traverdev | tas sakin #4ae0f0
billurcuk | kristal saskin #8a5af0 #70e0f0
billurdev | mucevher sert #4ae8ff #c8a8ff
komuruk | kor yaramaz #ff7a2e
karaelmas | mucevher dik #a8f4ff #ffffff
cakmakik | simsek yaramaz #ffb01e
yildiray | kaya ofkeli #ffe14a kas=1
kertik | kertenkele tatli #a8c83a
kertenkor | kertenkele sert #ffcf3d kas=.7
bukalim | bukalemun tatli #e0762a h=#9ade72
bukalemhan | bukalemun kurnaz #c04fd0 h=#f2d868
kivrik | yilan kurnaz #e0a02e
engerhan | yilan ofkeli #ffcf3d kas=.6
evrencik | kertenkele saskin #3fb05a
evrenbay | ejder sert #ffa31e
uluevren | ejder asil #2fc07a #f4ffb0 kas=.8
puhucuk | baykus saskin #ff9a1a #ffe25a
puhubilge | baykus magrur #ffc22d #fff0a0
kartalik | yirtici kararli #b8702a
kartalhan | yirtici sert #ffcf3d kas=1
taklacik | kus saskin #e05a28 h=#f8f4ee
posthan | kus kararli #ff8420 h=#ffffff
kelaynik | kus yaramaz #d8702e h=#c8483a
kelayhan | kus magrur #f0701e h=#a83028
gakgak | kus yaramaz #e4ecf8
kargabey | kus kurnaz #ffcf5a
tavusnaz | kus asil #7a3aa8 kir=4 h=#f6f8ff
keklin | kus kararli #a83a28 h=#ee3a2c
vasik | yavrukedi yaramaz #4a9fd0 b=.8
vasakar | kaplan sert #ffd83d p=simsek kas=.5
karakulik | kedi sert #5fc86a kas=.4
sirtik | kurt kurnaz #c88a2a
kayacan | keci saskin #d8a850
boynuzbey | keci dik #e8a02a kas=.5
devecan | deve tatli #5a3418
kervansah | deve magrur #9a5a20
taycik | at saskin #5a3018
yilkihan | at sert #8a4a18 kas=.4
porsun | boncuk yaramaz #1a1218 b=.52
porsukaga | ayi ofkeli #e09a2a kas=.6
tarlakac | boncuk kararli #2a1810
mamucuk | boncuk huzunlu #3a2420
mamudev | deve kararli #4a90b0
aslancik | kaplan saskin #c9802a b=.88
tasaslan | kaya dik #ffc84a
kaplanur | kaplan ofkeli #ffc81e kas=.6
kokarcicek | cicek kurnaz #e0608f #ffdcea
oruk | orumcek tatli #e05aa8 n=2
dantelor | orumcek asil #ffa0f0 n=4
gergedik | karinca kararli #3a6a2a
gergehan | petek sert #e8b030 #fff4a0
circirnaz | nota uykulu #e0a02e
kirkpabuc | mantis neseli #ffe48a
gulyabani | oyuk dik #c8ff6a b=1
lambacin | isilti kurnaz #ffc02a
cemreyel | ruzgar asil #7ad0f0
cemresu | su asil #2a90e0
cemretoprak | yaprak asil #e8a82a #f8ffa8
nemrutan | tas huzunlu #5fe0d8
nurcuk | serce sakin #241c28 h=#fff6d8
nurkanat | isilti sakin #a880f0
huthut | kus saskin #7a4a18 h=#fff0d8
badanak | boncuk neseli #182850 b=.75
pansihan | mantis magrur #ffe0a0
singirik | cini neseli #2a7ab8 #e87a2a
canozan | nota asil #ffcf3d
enginik | yaprak saskin #7a4ac0 #e6b0ff
enginarslan | kaplan sert #a05ae0 #f0c8ff k=cicek
zeybocek | mantis yaramaz #eef4b0
zeybeyi | mantis sert #ffd870
yelkenik | pay neseli #16304a
firlanat | balik saskin #ff8a3d
orkay | yunus yaramaz #2a5a80
orkahan | kopekbaligi ofkeli #5fd0f0 kas=.6 b=1.05
burgubal | yunus sakin #3a5fb0
dolunaz | balik uykulu #8a7ad8 sc=#fffbe0
sisecik | balik saskin #2f7fb8
tekercik | tas saskin #ffb060
devrantas | kaya sert #ff9a3d kas=.6
kuyucuk | derin saskin #8ae0ff
kuyudede | derin huzunlu #ffd76a
mumyacik | oyuk saskin #ffb040
mumyabey | oyuk kurnaz #ff9a3d
tespicik | karinca saskin #22303c
tespihan | yumuk
yankil | fer saskin #c8a8ff
danacan | inek tatli #4a2c18
yaylinek | inek asil #5a3418
tulumcan | keci neseli #d8a048
tulumbey | keci magrur #e8a02e
egreltik | mantis sakin #dcf4a4
egreltan | kaplumbaga uykulu #c8a03a
serendev | tas sakin #ffc04a
muhlamik | nokta uykulu #4e2008
semsik | serce tatli #14202e
masalik | yildiz neseli #5a3ab0
kissahan | yildiz asil #4a3a9a
kartaslik | yirtici saskin #3fae8a
kartaslan | yirtici sert #ffb03d kas=1
basamik | tas tatli #a8ffd8
merdivan | mucevher magrur #e8c02e #fff6b0
aynacik | isilti asil #4a8fd8
imbathan | ejder magrur #e8a02e #fff0a0
yedibas | ejder kurnaz #ff7a2e kas=.6
zumrutay | geyik asil #1a8a60 kas=0
unutus | yok
vefakus | isilti asil #9a70e8
nevresik | oyuk saskin #bcd4ff
nevreshan | oyuk uykulu #d8b0ff
kececik | fer saskin #ffd76a
kepenaga | sis huzunlu #ffd76a
fescik | hilal yaramaz #6a4fd0
fesefendi | kedi asil #7a5fd8
dudukce | saat saskin #ff8a2e
karatren | lamba kararli #ffa040
akgeyik | geyik asil #8fb4ff kas=0
tayfacik | su saskin #2f9fb0
sisreis | yagmur magrur #3f8fa0
batikalyon | derin huzunlu #8fffe0
alazik | nokta yaramaz #14285a
alazhan | yildiz magrur #3a3fc0
kervankiran | hilal huzunlu #4a3fa0 #ffe08a
takunyacik | boncuk neseli #24507a b=.66
unutmanaz | cicek huzunlu #ffd76a #4f7fe0
korkulcuk | dugme dik #3f6a8a c2=#fff0c8
korkulbey | kor kurnaz #ffb03d
tasplak | nota uykulu #e0a040
konakhan | tas uykulu #ffd98a
ucurtay | ruzgar neseli #7a5fe0
`;
/** tipe göre: b eski göze göre boyut, x gözün yana açıklığı (yok: modeldeki yer) */
const DURUS = {
  bebek: { b: 0.98 }, kedi: { b: 0.98 }, yavrukedi: { b: 1 }, kaplan: { b: 0.84 }, kurt: { b: 0.9 }, tilki: { b: 0.96 }, kopek: { b: 0.8 }, boncuk: { b: 0.55 }, ayi: { b: 0.52 }, geyik: { b: 0.76, x: 0.6 }, at: { b: 0.74, x: 0.64 }, keci: { b: 0.74, x: 0.58 },
  koyun: { b: 0.72 }, inek: { b: 0.8, x: 0.58 }, domuz: { b: 0.7, x: 0.56 }, deve: { b: 0.78, x: 0.58 }, kus: { b: 0.62, x: 0.6 }, serce: { b: 0.52, x: 0.6 }, yirtici: { b: 0.72, x: 0.54 }, baykus: { b: 1.12 }, balik: { b: 0.8, x: 0.78 }, altinbalik: { b: 0.8, x: 0.76 },
  kopekbaligi: { b: 0.7, x: 0.74 }, yunus: { b: 0.62, x: 0.76 }, derin: { b: 0.95 }, ahtapot: { b: 0.9 }, kurbaga: { b: 1.2 }, kertenkele: { b: 0.76, x: 0.62 }, yilan: { b: 0.7, x: 0.62 }, ejder: { b: 0.88 }, bukalemun: { b: 1 }, kaplumbaga: { b: 0.76, x: 0.6 },
  petek: { b: 1.02, x: 0.58 }, sinek: { b: 1.15, x: 0.6 }, karinca: { b: 0.8 }, orumcek: { b: 0.66 }, mantis: { b: 0.85 }, tohum: { b: 0.7 }, yaprak: { b: 0.86 }, cicek: { b: 0.92 }, biber: { b: 0.84 }, pay: { b: 0.84 }, nokta: { b: 0.66 }, dugme: { b: 0.76 }, cini: { b: 0.9 },
  saat: { b: 0.9 }, cark: { b: 0.84 }, nota: { b: 0.92 }, lamba: { b: 0.88 }, kum: { b: 0.84 }, ruzgar: { b: 0.92 }, simsek: { b: 0.92 }, yagmur: { b: 1 }, su: { b: 0.9 }, buz: { b: 0.86 }, kar: { b: 0.88 }, komur: { b: 0.6 }, tas: { b: 0.9 }, kaya: { b: 0.9 }, kor: { b: 0.92 }, lav: { b: 0.92 },
  kristal: { b: 0.88 }, mucevher: { b: 0.92 }, yildiz: { b: 0.96 }, isilti: { b: 0.96 }, hilal: { b: 0.94 }, gunes: { b: 0.92 }, gokkusagi: { b: 0.96 }, golge: { b: 0.94 }, golgeyuvar: { b: 0.82 }, oyuk: { b: 0.95 }, fer: { b: 0.88 }, sis: { b: 0.92 }, yumuk: { b: 0.8 },
};
export const GOZ = {};
for (const s of LISTE.trim().split('\n')) {
  const [ad, t] = s.split('|').map(x => x.trim());
  GOZ[ad] = coz(t);
}
export function coz(t) {
  const g = {}, renk = [];
  for (const w of t.split(/\s+/)) {
    const m = w.match(/^(\w+)=(.+)$/);
    if (m) g[m[1]] = /^-?[\d.]+$/.test(m[2]) ? +m[2] : m[2];
    else if (w[0] === '#') renk.push(w);
    else if (!g.t) g.t = w;
    else g.bak = w;
  }
  if (renk[0]) [g.c, g.sag] = renk[0].split('/');
  if (renk[1]) g.c2 ??= renk[1];
  return { ...DURUS[g.t], ...g, tip: TIP[g.t] };
}
/** çizime giden bölüm */
const CIZIM = ['c2', 'cc', 'sc', 'h', 'hal', 'pc', 'i', 'p', 'k', 'kir', 'kk', 'pr'];
export function cizim(g, ek = {}) {
  const s = { t: g.t, b: g.bak || 'tatli' };
  if (g.c) s.c = g.c;
  if (g.sag) s.sag = g.sag;
  for (const k of CIZIM) if (g[k] !== undefined) s[k] = g[k];
  return Object.assign(s, ek);
}
