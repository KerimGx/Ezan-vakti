// Hile menüsü: açılıp kapatılabilen ayrıcalıklar (S.hile) ve tek seferlik armağanlar.
// Sınırsız kaynaklar kapatılınca oyuncunun gerçek miktarı geri gelir; hile açıkken kazandıkları da ona eklenir.
import * as V from './veri.js';
const { KAY, KUM, BINA, BILIM, ESYA, TUR } = V, hata = h => ({ hata: h });
export const SONSUZ = 999999999;
/** ad, açıklama, simge */
export const HILELER = {
  elmas: ['Sınırsız Elmas', 'Elmasın hiç bitmez.', 'elmas'],
  kaynak: ['Sınırsız Kaynak', 'Yiyecek, kereste, taş ve altın hiç bitmez.', 'canta'],
  ap: ['Sınırsız Hareket Puanı', 'Barbarlara dilediğin kadar saldır.', 'ap'],
  anlik: ['Anında Bitir', 'İnşaat, araştırma, eğitim ve şifa bir saniyede biter.', 'hiz'],
  kilit: ['Kilitleri Kaldır', 'Seviye koşulları aranmaz, dağ geçitleri sana açılır.', 'kilit'],
  olumsuz: ['Ölümsüz Ordu', 'Orduların ve şehrin savaşta asker kaybetmez.', 'savunma'],
  kalkan: ['Daimi Barış Sancağı', 'Şehrine kimse saldıramaz.', 'kalkan'],
  hizli: ['Rüzgâr Gibi', 'Ordular ve izciler 5 kat hızlı yürür, 20 kat hızlı toplar.', 'suvari'],
  dev: ['Dev Ordular', 'Bir orduya 10 kat fazla asker sığar.', 'piyade'],
};
export const Hile = {
  hv(k) { return this.S.hile?.[k] || 0; },
  /** ayrıcalığı aç/kapat ya da değerini değiştir (guc: 1|10|100, hiz: 1|2|5|10, saat: gün anı ya da null) */
  hileAyar(k, v) {
    const S = this.S, H = S.hile ||= {}, e = H[k] || 0; if (k === 'saat') { H.saat = v; this.ol('hile', k, v); return true; } v = +v || 0; if (e === v) return true;
    if (k === 'elmas') { if (v) H.gE = S.e; else { S.e = Math.floor(H.gE || 0) + Math.max(0, S.e - SONSUZ); delete H.gE; } }
    if (k === 'kaynak') { if (v) H.gR = { ...S.r }; else { for (const a of KAY) S.r[a] = (H.gR?.[a] || 0) + Math.max(0, S.r[a] - SONSUZ); delete H.gR; } }
    if (k === 'ap' && !v) S.ap = Math.min(1000, S.ap); if (k === 'kalkan') S.kalkan = v ? S.t + 3600 : Math.min(S.kalkan, S.t);
    H[k] = v; if (k === 'elmas' && v) S.e = SONSUZ; if (k === 'kaynak' && v) for (const a of KAY) S.r[a] = SONSUZ;
    if (k === 'anlik' && v) { for (const q of [...S.k.insa, S.k.bilim, S.k.sifa, ...Object.values(S.k.egit)]) if (q) q.b = Math.min(q.b, S.t + 1); if (S.sefer) S.sefer.bit = Math.min(S.sefer.bit, S.t + 3); }
    if (k === 'hizli') for (const o of S.ordu) if (o.sahip === 'ben') this.hizla(o); if (k === 'kilit') this._uk = null; this.kir = true; this.hileSaniye(); this.ol('hile', k, v); return true;
  },
  /** her saniye: tükenmez kaynakları tazele, bu arada kazanılanı gerçek hesaba yaz */
  hileSaniye() {
    const S = this.S, H = S.hile; if (!H) return; if (H.elmas) { if (S.e > SONSUZ) H.gE += S.e - SONSUZ; S.e = SONSUZ; }
    if (H.kaynak) for (const a of KAY) { if (S.r[a] > SONSUZ) H.gR[a] += S.r[a] - SONSUZ; S.r[a] = SONSUZ; } if (H.ap) S.ap = Math.max(S.ap, 1000); if (H.kalkan) S.kalkan = Math.max(S.kalkan, S.t + 3600);
  },
  /** savaş taraflarına oyuncunun ayrıcalıklarını işle (alt çizgili alanlar kaydedilmez) */
  hileSavas(L) { const H = this.S.hile; for (const t of L) { const b = H && (t.sahip === 'ben' || t.sehir); t._ol = b && H.olumsuz ? 1 : 0; t._guc = b && H.guc > 1 ? H.guc : 1; } },
  hileSans(p) { const H = this.S.hile; if (H?.guc > 1) p = p * H.guc / (p * H.guc + 1 - p); return H?.olumsuz ? Math.max(p, .99) : p; },
  /** tek seferlik armağanlar */
  hileYap(ad) {
    const S = this.S; switch (ad) {
      case 'elmas': this.ver({ e: 100000 }); if (this.hv('elmas')) this.hileSaniye(); break;
      case 'kaynak': this.ver({ y: 1e7, k: 1e7, t: 1e7, a: 1e7 }); if (this.hv('kaynak')) this.hileSaniye(); break;
      case 'esya': { const o = {}; for (const k in ESYA) o[k] = 99; this.ver(o, true); break; }
      case 'asker': for (const t of TUR) { let k = V.GUC.length; while (k > 1 && !this.kademeAcik(t, k)) k--; S.br[t + k] = (S.br[t + k] || 0) + (t === 'kusatma' ? 5000 : 20000); } break;
      case 'sifa': { if (!this.yaraliSay() && !S.k.sifa) return hata('Yaralı askerin yok.'); for (const L of [S.yr, S.k.sifa?.l || {}]) for (const a in L) S.br[a] = (S.br[a] || 0) + L[a]; S.yr = {}; S.k.sifa = null; break; }
      case 'kumandan': { let n = 0; for (const id in KUM) if (!S.kum[id]) { S.kum[id] = this.yeniKum(id); n++; } if (!n) return hata('Bütün kumandanlar zaten yanında.'); break; }
      case 'usta': for (const id in S.kum) Object.assign(S.kum[id], { sv: 60, xp: 0, y: 6, yt: [5, 5, 5, 5] }); break;
      case 'ekipman': for (const t in V.TEMA) for (const y of ['silah', 'migfer', 'zirh', 'bot']) S.ek.push({ id: S.ekId++, y, t, n: 4 }); break;
      case 'bina1': case 'bina25': {
        const e = S.b.merkez, m = ad === 'bina25' ? V.MAKS_SV : Math.min(V.MAKS_SV, e + 1); let n = 0; for (const id in BINA) if (BINA[id].a <= m && (S.b[id] || 0) < m) { S.b[id] = m; n++; if (['ciftlik', 'kereste', 'tas', 'altin'].includes(BINA[id].tip)) S.bir[id] ??= 0; }
        if (!n) return hata('Bütün binalar en yüksek seviyede.'); S.k.insa = []; this.kir = true; this.sayac('insa', n); if (m > e) this.merkezYuksel(m); break; }
      case 'bilim': for (const id in BILIM) S.bl[id] = BILIM[id].m; S.k.bilim = null; break;
      case 'harita': { let n = 0; for (let i = 0; i < this.sis.length; i++) if (!this.sis[i]) { this.sis[i] = 1; n++; } if (!n) return hata('Haritanın tamamı zaten açık.'); this._sisKir = true; this.sayac('sis', n); this.ol('sis'); break; }
      case 'ittifak': { if (!S.itt) return hata('Önce bir ittifak kurmalısın.'); S.itt.kredi += 50000; for (const k in V.ITT_BILIM) S.itt.bl[k] = V.ITT_BILIM[k].m; break; }
      case 'baskin': { if (this.hv('kalkan')) return hata('Önce Daimi Barış Sancağı’nı kapat.'); S.kalkan = 0; if (!this.baskinYap()) return hata('Akıncılar yol bulamadı, yeniden dene.'); break; }
      default: return hata('Böyle bir hile yok.');
    }
    this.kir = true; this.ol('hileYap', ad); return true;
  },
};
