// Eski kayıtla dönen oyuncuya yenilik mektupları
import { S, fl } from './state.js';
import { icon } from '../ui/dom.js';
import { say, toast } from '../ui/hud.js';
import { sfx } from '../audio.js';
import { asil } from './rules.js';
export const Mektup = {
  async mektuplar() {
    if (!S.v11) await this.mektup();
    if (!S.v12) await this.mektup12();
    if (!S.v13) await this.mektup13();
    if (!S.v14) await this.mektup14();
    if (!S.v20) await this.mektup20();
    if (!S.v21) await this.mektup21();
    if (!S.v22) await this.mektup22();
  },
  /** 2.1 ve öncesi: cevher, emek, huy ve marifet geldi */
  async mektup22() {
    S.v22 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bir baykuş omzuna kondu. Pençesinde küçük bir kese ve Nuri Dede\'nin el yazısı var:');
      await say(null, '"Her ottomon başkadır evladım. Kiminin pençesi kuvvetlidir, kiminin ışığı. Artık vuruşların kimi fiziksel, kimi yetenek vuruşu."');
      await say(null, '"Doğuştan bir cevheri, savaştıkça biriken bir emeği, kendine göre bir huyu ve bir marifeti var. Menüde ottomonuna dokun, Gelişim sayfasını aç."');
      await say(null, '"Kesede birkaç macun, bir cila, bir de huy çayı var. Dostlarının eski alın teri de boşa gitmedi: hepsinin emeği yazıldı."');
      const L = [...S.team].sort((a, b) => b.lv - a.lv)[0];
      const g = this.A.odul([
        [L && asil(L) === 'yet' ? 'tilsim_macunu' : 'kuvvet_macunu', 3],
        ['cila', 1],
        ['huy_cayi', 1],
      ]);
      g();
    });
    this.save();
  },
  /** 2.0 ve öncesi: yarenlerin adı ottomon oldu */
  async mektup21() {
    S.v21 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bir serçe omzuna kondu. Gagasında incecik bir not var:');
      await say(null, '"Nuri Dede sandıktan eski bir defter çıkardı. İlk sayfasında yarenlerin ilk adı yazılıymış: Ottomon."');
      await say(null, '"Artık herkes onlara ottomon diyor. Dostların aynı dostların, fenerlerin de yerli yerinde."');
    });
    this.save();
  },
  /** 1.4 kaydıyla dönen oyuncuya yenilikler */
  async mektup20() {
    S.v20 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Sırtında minik bir eyer, gagasında kalın bir zarf... Yorgun bir posta güvercini önüne kondu:');
      await say(null, '"Haritanın kenarında dört yeni diyar belirdi: İmbat Adası, Derin Şehir, Bulut Yaylası ve Kaf Dağı."');
      if (fl('son')) await say(null, '"Köyde bir tuhaflık var. İnsanlar bir şeyi unutuyor. Çınaraltı\'na uğra, Nuri Dede seni soruyor."');
      else await say(null, '"Işıkların hepsi yanınca başka bir hikâye başlayacakmış. Acele etme, yol seni bekler."');
      await say(null, '"Gelincik Ovası\'nda Saraç Bekir eyer dikiyor, köyde Otacı Safiye tencere kaynatıyor. Şehir meydanlarındaki ilan tahtalarına da bak."');
      await say(null, '"Her fenerin artık kendi sınavı var. Arkadaşın yanındaysa Birlikte sayfasını aç: yarış, saklambaç, kartopu ve daha neler."');
    });
    this.save();
  },
  /** 1.3 kaydıyla dönen oyuncuya yenilikler */
  async mektup14() {
    S.v14 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Kanadı mürekkepli bir kırlangıç omzuna kondu. İki kişilik bir mektup getirmiş:');
      await say(null, '"Artık yolculuk tek başına değil! Sağ üstteki iki kişilik düğmeye dokun, bir oda kur, kodunu arkadaşına gönder."');
      await say(null, '"Aynı diyarda gezin, birbirinize düelloda meydan okuyun, ikili savaşlara omuz omuza girin."');
    });
    this.save();
  },
  /** 1.2 kaydıyla dönen oyuncuya yenilikler */
  async mektup13() {
    S.v13 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Taçlı bir kuş başının üstünde bir tur attı, önüne kum kokan bir mektup düştü:');
      await say(null, '"Bozkırın doğusunda yeni bir yol açıldı: Hicaz Yolu. Ucunda, sisin hiç uğramadığı bir şehir var: Mekke."');
      await say(null, '"Kervancı Bekir, Çınaraltı\'nda develerini yüklüyor. Kâbe\'yi görmek, umre yapmak istersen seni götürür."');
      await say(null, '"Bir de şehirleri yeniden dolaş. Her birinin artık kendi oyunu, kendi zanaatı, kendi ezgisi var."');
    });
    this.save();
  },
  /** 1.1 kaydıyla dönen oyuncuya yenilikler */
  async mektup12() {
    S.v12 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bembeyaz bir güvercin önüne bir mektup bıraktı:');
      await say(null, '"Şehirlerin arasına uzun yollar döşendi. Fener Taşı\'yla geçmeden önce bir kez yürü, yol güzeldir."');
      await say(null, '"On şehrin onunda da bir cami yükseldi. Artık gün doğuyor, gün batıyor; beş vakit namaz kılınıyor."');
      await say(null, '"Sağ üstteki saate dokun, en yakın caminin yolunu bul. İmam seni bekliyor."');
    });
    this.save();
  },
  /** 1.0 kaydıyla dönen oyuncuya yenilikler */
  async mektup() {
    S.v11 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bir martı omzuna kondu. Gagasında üç satırlık bir mektup var:');
      await say(null, '"Köyün güneyindeki yol açıldı! Yakamoz Limanı\'nda deniz seni bekliyor. Ovanın güneyinde bir orman, vadinin güneyinde bir göl var."');
      await say(null, '"Artık bütün evlerin kapısı açık, içeri buyur. Diyarlara da yüzlerce yeni ottomon geldi."');
      await say(null, '"Balıklar suya döndü. Onlarla tanışmak istersen köydeki göletin iskelesinde Can\'ı bul, sana bir olta versin."');
      if (!S.olta) toast('Yeni: Olta için göletteki Can ile konuş.', icon('olta'), 'gorev');
    });
    this.save();
  },
};
