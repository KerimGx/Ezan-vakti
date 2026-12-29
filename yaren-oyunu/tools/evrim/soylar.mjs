// Bütün soylar: "yavru orta son sv1 sv2". Yalnız burada adı geçen soyların evrim bağı buradan yazılır.
// Kural: her ottomon iki kez evrimleşir, efsaneler bir kez (EFSANE). Efsanelerin evrim seviyesi 70.
const L = s => s.trim().split('\n').map(x => x.trim().split(/\s+/)).map(z => (z.length === 5 ? [z.slice(0, 3), +z[3], +z[4]] : [z.slice(0, 2), +z[2]]));
export const SOY = L(`
kozkuzu korkoc volkoc 15 33
suvan dalvan sahvan 15 33
findicik findayi ulufindik 15 33
gelincik gelinsah gelinalay 18 34
leylim leyleka leylemir 20 36
piril pervane pervasems 19 35
kangalcik kayakangal karabashan 22 37
hamsik hamsikral hamsultan 18 34
vircik virnil viraga 14 32
salyabaca bacakule bacasaray 27 41
sepetik balonik balonhan 20 36
demlicik semavur demsultan 22 38
nazarcik nazarhan nazargah 28 42
cakcakal simcakal yildircakal 27 41
yarasis karayaras yarasultan 29 43
golpar karapars zifirpars 32 45
kardelik kardelen zemherin 34 46
buzag buzboga buzulhan 36 48
bagacik kilimbaga kilimdag 24 40
karetik karetta karethan 20 37
akrecik akrebik akrehan 24 40
palamik palamir torikhan 20 36
kalkancik kalkanaga kalkansah 24 39
barbunik barbunaz mercanaz 22 37
atnil nilsuvar nilhakan 23 38
pelte peltenur nurperde 21 37
sekizik sekizbey sekizpasa 26 40
cizirik cizgol yildirgol 25 40
fofik fofodev fofokale 23 38
vatozcuk vatozhan semavatoz 24 39
kemirik disdalga kopuksah 20 36
fenerik dipfener dipsultan 30 43
yunucan yunusay yakamozan 27 41
balinay umbalina umbalada 32 45
incikef incisultan vandilber 24 39
kilcik kilicbey kilichakan 26 40
nurpul nurazan nurderya 26 41
karidik karidar karidev 21 37
kiskacik istakor korzirh 24 40
kestanik dikenaz dikensultan 22 38
alabal alaselale alacaglayan 22 37
murekka hattatmur nakkasmur 27 41
istirin incidede sedefhan 28 42
beskol yildizan yildizmercan 20 37
yengiz yengebas yengekale 22 37
fokul fokbaba morsultan 23 38
lulesam lulebey samurreis 21 37
kunducuk kunduzan bentmimar 19 36
badik badisah sazhakan 18 34
martinaz martireis albatoros 20 36
yalicik capkinay yalikral 20 37
alcik allituna alsafak 24 39
semendik semendag buhardag 25 40
mandacik mandabas komushan 26 40
yusufcan yusufsah tayyarhan 20 36
cikcik cikbey cikan 14 30
dikencik kestirpi kirpikale 17 33
topragan kostebey tuneldar 18 34
karincik karincabey karincahan 16 33
ugurcan ugurhan ugurhuma 16 33
vizbal balsultan peteksaray 18 34
zipircik cekirgen cekirhan 16 33
ipekcik ipekhan ipeksultan 19 35
sipik merkebey nuktehan 20 36
civcan horozan denizlihan 20 36
hindicik kabarik kabarpasa 18 35
kazcik karskaz kazhakan 26 41
tiftik tiftikhan sofsultan 22 37
pofuduk pofsah pofmehtap 21 37
kemircik ambarbey hazinedar 17 33
sincir sincinar cinarhan 19 35
tilkuyruk tilkandil yedikandil 24 39
kurtay ayulu ayazhan 30 43
alacan alaguz guzhakan 26 40
domdom yabandom dagdom 23 38
miyavcan tekirnaz tekirsultan 18 35
lalecik lalezar lalesaray 20 36
gunebak gunebey gunesah 22 37
mantarik mantaraga ormantar 21 37
frenkik frenkin kaktushan 24 40
patlicik karniyar hunkarbey 22 37
sogancik soganbey sogansultan 18 34
biberik isotan acihakan 21 37
narcik narsultan narhazine 25 40
karpuzcuk karpuzan diyarhan 19 36
kabacik kabakandil kabakhan 24 40
zeytinik zeytinene zeytinata 23 38
salkim bagbozan asmasaray 22 37
caycik cayan caysultan 20 37
pamukcuk pamutay pamuthan 20 37
cezvecik cezvehan telvehan 24 39
tascik ibrikan cesmihan 20 37
kandilik avizar fanussah 26 40
davulcan davulbaz koshan 23 38
curacik sazende divansaz 20 37
zilcik tefik solentef 20 37
golgecik hayalbaz hayalhan 22 39
testicik kupdede amforhan 24 39
cinicik cinihan cinisaray 27 41
kilimcik uckilim herekehan 24 40
carikcik carikbey cizmehan 24 40
firildak degirdev degirkule 26 41
tiktik saatbaba zamandar 28 42
kutucuk sandukkan hazinekan 25 41
orsuk demirdoven demirhan 31 44
susamcik simitan firinhan 18 35
lokumik lokumsah akidehan 23 38
marasik marasdag dondursah 29 43
bulutcuk yagmurhan firtinabey 16 33
esinti karayel poyrazhan 27 41
kartopik kardede cigata 24 39
damlacik sarkitik sarkithan 28 43
alkimcik alkimar gokkusan 28 43
yildizik takimyildiz samanyol 30 43
hilalik mehtabi bedirhan 31 44
magmacik erciyan agrihan 30 43
tuzcuk tuzkale tuzsehir 25 40
kumrak kumfirt kumhakan 24 39
travercik traverdev pamuksaray 26 40
billurcuk billurdev billursaray 31 44
komuruk karaelmas elmashan 32 45
cakmakik yildiray gokors 28 42
kertik kertenkor kertemir 23 38
bukalim bukalemhan sehrayin 25 40
kivrik engerhan sahengerek 27 41
evrencik evrenbay uluevren 28 44
puhucuk puhubilge rasathan 24 39
kartalik kartalhan tugrulhan 29 43
taklacik posthan ulakhan 19 35
kelaynik kelayhan firathan 25 40
gakgak kargabey kuzgunsah 22 37
tavuscuk tavusnaz tavushan 24 40
kekcik keklin kinahan 25 40
vasik vasakar zirvasak 31 44
kulakcik karakulik karakulhan 25 40
kikirik sirtik kahkahan 26 41
kayacan boynuzbey tekehakan 27 41
devecan kervansah kervansaray 28 42
taycik yilkihan dortnal 26 40
porsun porsukaga porsudag 22 37
gelengik tarlakac nobethan 24 40
mamucuk mamudev mamuthan 34 46
aslancik tasaslan hattusan 30 43
kaplancik kaplanur kaplansah 32 46
kokucuk kokarcicek gulistan 22 38
oruk dantelor nakishatun 26 40
gergedik gergehan gergedag 27 41
circik circirnaz kemancir 18 35
onpabuc kirkpabuc binpabuc 20 37
gulyacik gulyabani gulyahan 32 46
lambacik lambacin dilekhan 30 45
nurcuk nurkanat nurhuma 30 43
badanak pansihan yengesehir 54 66
singirik canozan cankule 55 66
enginik enginarslan enginhakan 56 67
zeybocek zeybeyi zeybekbasi 54 66
yelkenik takahan kadirgan 53 65
firlacik firlanat gokbalik 50 63
orkay orkahan orkamiral 55 66
burgucuk burgubal burguhan 52 65
aypul dolunaz medcezir 52 65
sisecik damacan fanusderya 52 65
tekercik devrantas carkidevran 57 68
kuyucuk kuyudede sarnichan 56 67
mumyacik mumyabey samdanhan 56 67
tespicik tespihan kehribarhan 58 69
fisil yankil yankihan 55 67
danacan yaylinek yaylahatun 58 69
tulumcan tulumbey horonhan 57 68
egreltik egreltan ormanata 59 69
ambarcik serendev serenhan 56 68
muhlamik kuymakbey peynirdag 57 68
semsik semsiyan saganakhan 56 68
masalik kissahan destanhan 62 71
kartaslik kartaslan doruklan 64 73
basamik merdivan zumrutsaray 63 72
aynacik endamhan aynasaray 62 71
nevresik nevreshan cibinhan 22 37
kececik kepenaga suruhan 26 40
fescik fesefendi pasazade 27 41
dudukce karatren gecekspres 30 43
salcik hayalkayik batikalyon 24 39
tayfacik sisreis sisamiral 28 42
alazik alazhan mavikor 24 39
takunyacik tellakbey hamamhan 24 39
unutmacik unutmanaz hatirnaz 23 39
korkulcuk korkulbey harmansah 25 40
cizircik tasplak gramofhan 25 40
kapicik cumbali konakhan 26 41
ipcik ucurtay ucurhan 23 39
`);
export const EFSANE = L(`
sahmeran sahmeranur 70
tulpar goktulpar 70
tepegoz tepedag 70
karabasan dushakan 70
anka simurgan 72
vangol vanhakan 70
cemreyel cemregok 70
cemresu cemrederya 70
cemretoprak cemrebahar 70
nemrutan nemrutsems 70
huthut huthutsah 70
imbathan imbatulu 72
yedibas yediyurek 72
zumrutay zumrutgok 74
unutus hatirlayis 74
vefakus vefahuma 74
akgeyik akmasal 70
kervankiran cobanyildiz 70
`);
/** yeni ad → soydaki komşusu: yüzey, toynak ve göz çizgisi ondan miras kalır */
export const KOMSU = {};
export const EV = {};
export const ASAMA = {};
export const KOK = {};
for (const [z, a, b] of [...SOY, ...EFSANE]) {
  z.forEach((x, i) => {
    if (KOK[x]) throw Error('iki soyda: ' + x);
    KOK[x] = z[0];
    ASAMA[x] = i + 1;
    if (z[i + 1]) EV[x] = [i ? b : a, z[i + 1]];
    KOMSU[x] = z.length === 2 ? z[0] : i === 1 ? z[0] : z[1];
  });
}
