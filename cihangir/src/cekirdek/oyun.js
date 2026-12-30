// Oyun durumu ve ekonomi komutları. Komutlar true ya da {hata:'...'} döndürür.
import * as V from './veri.js'; import { Harita, rasgele } from './harita.js'; import { brGuc, bonusEkle, kumBonus } from './savas.js'; import { Dunya } from './dunya.js'; import { Gorev } from './gorev.js'; import { Hile } from './hile.js';
const { BINA, BILIM, KUM, ESYA, KAY, TUR } = V; const hata = h => ({ hata: h });
export const SURUM = 1;
export const elmasBedel = sn => sn <= 0 ? 0 : Math.max(1, Math.ceil(Math.pow(sn / 60, .8) * 1.4));
export const bicimSure = s => { s = Math.max(0, Math.ceil(s)); const g = s / 86400 | 0, h = (s % 86400) / 3600 | 0, m = (s % 3600) / 60 | 0, q = s % 60, i = x => String(x).padStart(2, '0'); return g ? `${g}g ${i(h)}:${i(m)}` : h ? `${h}:${i(m)}:${i(q)}` : `${i(m)}:${i(q)}`; };

export class Oyun {
  constructor(kayit, sec = {}) { this.dinle = []; this.kir = true; this.S = kayit || this.yeni(sec); this.h = new Harita(this.S.tohum); this.G = new Map(); this.dunyaKur(); this.sn = 0; this.gorevKur(); }
  ol(ad, ...v) { for (const f of this.dinle) f(ad, ...v); this.gorevOlay(ad, ...v); }
  yeni({ ad = 'Hükümdar', med = 'osmanli', tohum = 1453, simdi = Date.now() } = {}) {
    const S = { surum: SURUM, tohum, ad, med, t: 0, dog: simdi, son: simdi, r: { y: 8000, k: 8000, t: 2500, a: 800 }, e: 200, ap: 500, es: { hiz1: 10, hiz5: 5, hiz_insa5: 3, hiz_egitim5: 2, kitap1: 6, anahtar1: 3, py1: 5, pk1: 5 }, b: { merkez: 1, sur: 1, ciftlik1: 1, kereste1: 1, kisla: 1 }, bir: { ciftlik1: 0, kereste1: 0 }, k: { insa: [], bilim: null, egit: {}, sifa: null }, br: { piyade1: 180, okcu1: 60 }, yr: {}, kum: {}, hk: {}, bl: {}, ek: [], ekId: 1, guclen: [], kalkan: 0, posta: [], postaId: 1, sayac: {}, maksKamp: 0, san: { gumus: { n: 0, t: 0, c: 0 }, altin: { n: 0, t: 0, c: 0 } }, itt: null, v: {}, bey: null, ordu: [], oid: 1, sis: '', izT: 0, ayar: { muzik: .6, efekt: .8, kalite: 'oto', bildirim: false }, istat: { zafer: 0, bozgun: 0, kesilen: 0, topla: 0 } };
    S.kum[V.MED[med].kum] = this.yeniKum(V.MED[med].kum); if (!S.kum.zeynep) S.kum.zeynep = this.yeniKum('zeynep'); return S;
  }
  yeniKum(id) { return { sv: 1, xp: 0, y: 1, yt: [1, 0, 0, 0], ag: {}, ek: {} }; }
  sayac(k, n = 1) { this.S.sayac[k] = (this.S.sayac[k] || 0) + n; }

  // ------- bonuslar
  bonus() {
    if (!this.kir && this._b) return this._b; const S = this.S, h = {};
    bonusEkle(h, V.MED[S.med].bonus); for (const k in S.bl) bonusEkle(h, BILIM[k].b, S.bl[k]); if (S.itt) for (const k in S.itt.bl) bonusEkle(h, V.ITT_BILIM[k].b, S.itt.bl[k]);
    for (const y of this.h ? this.h.yerler : []) if (y.b_ && S.itt && S.v[y.id]?.sahip === 0) bonusEkle(h, y.b_);
    h.insaHiz = (h.insaHiz || 0) + (S.b.insaat || 0) * 1.5; h.saldiri = (h.saldiri || 0) + (S.b.anit || 0) * .5; h.savunma = (h.savunma || 0) + (S.b.kale || 0) * .3; if (S.tac) bonusEkle(h, { saldiri: 10, savunma: 10, can: 10, topla: 15 });
    for (const id in S.kum) KUM[id].y.forEach((y, i) => { if (y.sehir && S.kum[id].yt[i]) for (const k of ['insaHiz', 'izciHiz']) if (y.b[k]) h[k] = (h[k] || 0) + y.b[k][S.kum[id].yt[i] - 1]; });
    for (const g of S.guclen) if (g.b > S.t) h[g.ne] = (h[g.ne] || 0) + g.o;
    this.kir = false; return this._b = h;
  }
  uzman(id) { return this.S.kum[id].yt.every(x => x >= 5); }
  /** ordunun toplam bonusu: şehir + ana kumandan (yetenek, ağaç, ekipman) + yardımcı (yetenek) */
  orduBonus(kum) {
    const h = { ...this.bonus() }, S = this.S; for (const [i, id] of kum.entries()) { const k = S.kum[id]; if (!k) continue; kumBonus(id, k.yt, h, this.uzman(id)); if (i) continue; for (const a in k.ag) k.ag[a].forEach((n, j) => n && bonusEkle(h, V.AGAC[a].d[j].b, n)); for (const y in k.ek) { const e = S.ek.find(q => q.id === k.ek[y]); if (e) bonusEkle(h, V.ekBonus(e.y, e.t, e.n)); } } return h;
  }
  kapasite(kum) { const S = this.S, b = this.orduBonus(kum || []); let n = V.yuruyusKap(S.b.merkez); if (kum?.[0]) n += S.kum[kum[0]].sv * 40 + S.kum[kum[0]].y * 60; return Math.round(n * (1 + (b.yuruyus || 0) / 100) * (this.hv('dev') ? 10 : 1)); }
  orduMaks() { return V.orduSayisi(this.S.b.merkez); }
  izciMaks() { const s = this.S.b.izci || 0; return !s ? 0 : s >= 15 ? 3 : s >= 7 ? 2 : 1; }
  guc() { const S = this.S; let n = 0; for (const k in S.b) n += V.binaGuc(k, S.b[k]); for (const k in S.bl) for (let i = 1; i <= S.bl[k]; i++) n += V.bilimGuc(k, i); for (const k in S.br) n += S.br[k] * V.GUC[+k.slice(-1) - 1]; for (const o of S.ordu) if (o.sahip === 'ben' && o.br) n += brGuc(o.br.filter(b => !b.d)); for (const id in S.kum) n += V.kumGuc(KUM[id].n, S.kum[id].sv, S.kum[id].yt.reduce((a, b) => a + b, 0)); return Math.round(n); }

  // ------- kaynak & eşya
  yeter(b) { return KAY.every((k, i) => this.S.r[k] >= (b[i] || 0)); }
  eksik(b) { const o = {}; KAY.forEach((k, i) => { if (this.S.r[k] < (b[i] || 0)) o[k] = b[i] - this.S.r[k]; }); return o; }
  ode(b) { KAY.forEach((k, i) => this.S.r[k] -= b[i] || 0); }
  ver(o, sessiz) { const S = this.S; for (const k in o) { if (KAY.includes(k)) S.r[k] += o[k]; else if (k === 'e') S.e += o[k]; else if (k === 'ap') S.ap = Math.min(2000, S.ap + o[k]); else if (k.startsWith('heykel:')) S.hk[k.slice(7)] = (S.hk[k.slice(7)] || 0) + o[k]; else if (k.startsWith('kum:')) { const id = k.slice(4); if (S.kum[id]) S.hk[id] = (S.hk[id] || 0) + 10; else { S.kum[id] = this.yeniKum(id); this.kir = true; this.ol('kumandan', id); } } else if (k === 'kredi') { if (S.itt) S.itt.kredi += o[k]; } else if (ESYA[k]) S.es[k] = (S.es[k] || 0) + o[k]; } if (!sessiz) this.ol('odul', o); return o; }
  esyaDus(id, n = 1) { const S = this.S; if ((S.es[id] || 0) < n) return false; S.es[id] -= n; if (!S.es[id]) delete S.es[id]; return true; }
  esyaKullan(id, n = 1, hedef) {
    const S = this.S, e = ESYA[id]; if (!e || (S.es[id] || 0) < n) return hata('Bu eşyadan yok.');
    if (e.tur === 'kaynak') { this.esyaDus(id, n); this.ver({ [e.kay]: e.m * n }); } else if (e.tur === 'ap') { this.esyaDus(id, n); this.ver({ ap: e.ap * n }); } else if (e.tur === 'xp') { if (!S.kum[hedef]) return hata('Kumandan seç.'); if (this.kumDolu(hedef)) return hata('Önce yıldız yükselt.'); this.esyaDus(id, n); this.kumXp(hedef, e.xp * n); }
    else if (e.tur === 'kalkan') { if (S.ordu.some(o => o.sahip === 'ben' && o.durum === 'savas')) return hata('Savaş sırasında kullanılamaz.'); this.esyaDus(id); S.kalkan = Math.max(S.kalkan, S.t) + e.sa * 3600; this.ol('kalkan'); } else if (e.tur === 'guclen') { this.esyaDus(id); const v = S.guclen.find(g => g.ne === e.ne); if (v) v.b = Math.max(v.b, S.t) + e.sa * 3600; else S.guclen.push({ ne: e.ne, o: e.o, b: S.t + e.sa * 3600, id }); this.kir = true; this.ol('guclen', id); }
    else return hata('Bu eşya buradan kullanılmaz.'); this.ol('esya', id, n); return true;
  }
  // ------- kuyruklar
  sureH(sn) { return this.hv('anlik') ? 1 : Math.max(1, Math.round(sn)); }
  insaKuyruk() { return (this.S.b.insaat || 0) >= 1 ? 2 : 1; }
  insaDurum(id) { const S = this.S, sv = (S.b[id] || 0) + 1, q = S.k.insa.find(x => x.id === id); return { id, sv: S.b[id] || 0, yeni: sv, maks: sv > V.MAKS_SV, bedel: V.insaBedel(id, sv), sure: this.sureH(V.insaSure(id, Math.min(25, sv)) / (1 + (this.bonus().insaHiz || 0) / 100)), kosul: sv > V.MAKS_SV ? [] : V.insaKosul(id, sv).map(([k, s]) => ({ id: k, sv: s, tamam: (S.b[k] || 0) >= s || !!this.hv('kilit') })), kuyruk: q }; }
  insaEt(id) {
    const S = this.S, d = this.insaDurum(id); if (d.kuyruk) return hata('Zaten yükseltiliyor.'); if (d.maks) return hata('En yüksek seviyede.'); const k = d.kosul.find(x => !x.tamam); if (k) return hata(`${BINA[k.id].ad} ${k.sv}. seviye olmalı.`); if (S.k.insa.length >= this.insaKuyruk()) return hata('Tüm ustalar meşgul.'); if (!this.yeter(d.bedel)) return hata('Kaynak yetersiz.');
    this.ode(d.bedel); S.k.insa.push({ id, sv: d.yeni, b: S.t + d.sure, s: d.sure }); this.ol('insaBasla', id); return true;
  }
  bilimDurum(id) { const S = this.S, sv = (S.bl[id] || 0) + 1, B = BILIM[id]; return { id, sv: S.bl[id] || 0, yeni: sv, maks: sv > B.m, bedel: V.bilimBedel(id, Math.min(sv, B.m)), sure: this.sureH(V.bilimSure(id, Math.min(sv, B.m)) / (1 + (this.bonus().bilimHiz || 0) / 100)), kosul: [{ id: 'akademi', bina: 1, sv: B.ak, tamam: (S.b.akademi || 0) >= (this.hv('kilit') ? 1 : B.ak) }, ...B.on.map(([k, s]) => ({ id: k, sv: s, tamam: (S.bl[k] || 0) >= s || !!this.hv('kilit') }))], kuyruk: S.k.bilim?.id === id ? S.k.bilim : null }; }
  bilimYap(id) { const S = this.S, d = this.bilimDurum(id); if (S.k.bilim) return hata('Akademi meşgul.'); if (d.maks) return hata('Tamamlandı.'); const k = d.kosul.find(x => !x.tamam); if (k) return hata(`${k.bina ? 'Akademi' : BILIM[k.id].ad} ${k.sv}. seviye olmalı.`); if (!this.yeter(d.bedel)) return hata('Kaynak yetersiz.'); this.ode(d.bedel); S.k.bilim = { id, sv: d.yeni, b: S.t + d.sure, s: d.sure }; this.ol('bilimBasla', id); return true; }
  kademeAcik(tur, k) { const S = this.S; if (this.hv('kilit') && S.b[Oyun.kislaOf(tur)]) return true; if ((S.b[tur === 'piyade' ? 'kisla' : tur === 'suvari' ? 'ahir' : tur] || 0) < V.KADEME_SV[k - 1]) return false; return k < 4 || !!S.bl['kademe' + k]; }
  static kislaOf(tur) { return tur === 'piyade' ? 'kisla' : tur === 'suvari' ? 'ahir' : tur; }
  egitDurum(tur, k, n) { const b = V.EGIT_BED[tur][k - 1]; return { bedel: b.map(x => x * n), sure: this.sureH(V.EGIT_SN[k - 1] * n / (1 + (this.bonus().egitimHiz || 0) / 100)), maks: V.egitimKap(this.S.b[Oyun.kislaOf(tur)] || 0) }; }
  egit(tur, k, n) { const S = this.S; n = Math.floor(n); if (!S.b[Oyun.kislaOf(tur)]) return hata('Bina yok.'); if (S.k.egit[tur]) return hata('Eğitim sürüyor.'); if (!this.kademeAcik(tur, k)) return hata('Bu kademe kilitli.'); const d = this.egitDurum(tur, k, n); if (n < 1 || n > d.maks) return hata('Geçersiz sayı.'); if (!this.yeter(d.bedel)) return hata('Kaynak yetersiz.'); this.ode(d.bedel); S.k.egit[tur] = { k, n, b: S.t + d.sure, s: d.sure }; this.ol('egitBasla', tur); return true; }
  terfiDurum(tur, k, n) { const a = V.EGIT_BED[tur][k - 1], b = V.EGIT_BED[tur][k]; return { bedel: a.map((x, i) => Math.round((b[i] - x) * n)), sure: this.sureH((V.EGIT_SN[k] - V.EGIT_SN[k - 1]) * 1.1 * n / (1 + (this.bonus().egitimHiz || 0) / 100)) }; }
  terfi(tur, k, n) { const S = this.S, a = tur + k; n = Math.floor(n); if (S.k.egit[tur]) return hata('Eğitim sürüyor.'); if (!this.kademeAcik(tur, k + 1)) return hata('Üst kademe kilitli.'); if ((S.br[a] || 0) < n || n < 1) return hata('Yeterli birlik yok.'); const d = this.terfiDurum(tur, k, n); if (!this.yeter(d.bedel)) return hata('Kaynak yetersiz.'); this.ode(d.bedel); S.br[a] -= n; if (!S.br[a]) delete S.br[a]; S.k.egit[tur] = { k: k + 1, n, b: S.t + d.sure, s: d.sure, terfi: 1 }; this.ol('egitBasla', tur); return true; }
  hastaneKap() { const S = this.S; return V.hastaneKap(S.b.hastane1 || 0) + V.hastaneKap(S.b.hastane2 || 0) + 60; }
  yaraliSay() { let n = 0; for (const k in this.S.yr) n += this.S.yr[k]; return n; }
  sifaDurum() { const S = this.S; let sn = 0; const b = [0, 0, 0, 0]; for (const a in S.yr) { const k = +a.slice(-1), t = a.slice(0, -1); sn += S.yr[a] * V.EGIT_SN[k - 1] * .32; V.EGIT_BED[t][k - 1].forEach((x, i) => b[i] += x * S.yr[a] * .3); } return { n: this.yaraliSay(), bedel: b.map(Math.round), sure: this.sureH(sn / (1 + (this.bonus().sifaHiz || 0) / 100)) }; }
  sifaVer() { const S = this.S; if (S.k.sifa) return hata('Şifahane meşgul.'); const d = this.sifaDurum(); if (!d.n) return hata('Yaralı yok.'); if (!this.yeter(d.bedel)) return hata('Kaynak yetersiz.'); this.ode(d.bedel); S.k.sifa = { l: S.yr, n: d.n, b: S.t + d.sure, s: d.sure }; S.yr = {}; this.ol('sifaBasla'); return true; }
  kuyrukBul(tip, id) { const k = this.S.k; return tip === 'insa' ? k.insa.find(x => x.id === id) : tip === 'bilim' ? k.bilim : tip === 'sifa' ? k.sifa : k.egit[id]; }
  hizlandir(tip, id, esya, n = 1) { const q = this.kuyrukBul(tip, id), e = ESYA[esya]; if (!q) return hata('İş bitti.'); if (e?.tur !== 'hiz' || e.is !== 'hepsi' && e.is !== (tip === 'egit' ? 'egitim' : tip)) return hata('Uygun değil.'); n = Math.min(n, this.S.es[esya] || 0, Math.ceil((q.b - this.S.t) / (e.dk * 60))); if (n < 1 || !this.esyaDus(esya, n)) return hata('Eşya yok.'); q.b -= e.dk * 60 * n; this.sayac('hizlandir', n); this.ol('hizlandir', tip, id); this.kuyrukIsle(); return true; }
  elmasBitir(tip, id) { const q = this.kuyrukBul(tip, id); if (!q) return hata('İş bitti.'); const c = elmasBedel(q.b - this.S.t); if (this.S.e < c) return hata('Elmas yetersiz.'); this.S.e -= c; q.b = this.S.t; this.kuyrukIsle(); return true; }
  kuyrukIsle(t = this.S.t) {
    const S = this.S, k = S.k; for (const q of [...k.insa]) if (q.b <= t) { k.insa.splice(k.insa.indexOf(q), 1); S.b[q.id] = q.sv; if (['ciftlik', 'kereste', 'tas', 'altin'].includes(BINA[q.id].tip)) S.bir[q.id] ??= 0; this.kir = true; this.sayac('insa'); this.ol('insaBitti', q.id, q.sv); if (q.id === 'merkez') this.merkezYuksel(q.sv); }
    if (k.bilim && k.bilim.b <= t) { const q = k.bilim; k.bilim = null; S.bl[q.id] = q.sv; this.kir = true; this.sayac('bilim'); this.ol('bilimBitti', q.id, q.sv); }
    for (const tur in k.egit) { const q = k.egit[tur]; if (q.b <= t) { delete k.egit[tur]; S.br[tur + q.k] = (S.br[tur + q.k] || 0) + q.n; if (!q.terfi) { this.sayac('egit', q.n); this.sayac('egit_' + tur, q.n); } this.ol('egitBitti', tur, q.k, q.n, q.terfi); } }
    if (k.sifa && k.sifa.b <= t) { const q = k.sifa; k.sifa = null; for (const a in q.l) S.br[a] = (S.br[a] || 0) + q.l[a]; this.sayac('sifa', q.n); this.ol('sifaBitti', q.n); }
  }
  merkezYuksel(sv) { const o = { e: 40 + sv * 10, hiz_insa15: Math.ceil(sv / 3), kitap1: 4 + sv, anahtar1: 1 + (sv / 5 | 0) }; if (sv % 5 === 0) { o.anahtar2 = 1 + sv / 5; o.yildiz = 3 + sv / 5; } if (sv >= 6) o.kitap2 = sv / 2 | 0; this.ver(o, true); this.ol('merkez', sv, o); }
  // ------- üretim
  uretimHiz(id) { const t = BINA[id].tip, r = { ciftlik: 'y', kereste: 'k', tas: 't', altin: 'a' }[t]; return { r, h: Math.round(V.uretim(this.S.b[id] || 0) * (r === 'a' ? .5 : r === 't' ? .75 : 1) * (1 + (this.bonus()['uret.' + r] || 0) / 100)) }; }
  birikenTopla(id) { const S = this.S, { r } = this.uretimHiz(id); let n = 0; for (const k in S.bir) if (this.uretimHiz(k).r === r) { n += Math.floor(S.bir[k]); S.bir[k] = 0; } if (n < 1) return 0; S.r[r] += n; this.sayac('hasat'); this.ol('hasat', id, r, n); return n; }
  // ------- kumandan
  kumDolu(id) { const k = this.S.kum[id]; return k.sv >= k.y * 10; }
  kumXp(id, x) { const k = this.S.kum[id]; if (!k) return; const e = k.sv; k.xp += Math.round(x * (1 + (this.bonus().xp || 0) / 100)); while (k.sv < k.y * 10 && k.xp >= V.xpGerek(k.sv)) { k.xp -= V.xpGerek(k.sv); k.sv++; } if (this.kumDolu(id)) k.xp = Math.min(k.xp, V.xpGerek(k.sv)); if (k.sv > e) { this.kir = true; this.ol('kumSeviye', id, k.sv); } }
  yildizYukselt(id) { const k = this.S.kum[id]; if (k.y >= 6) return hata('En yüksek yıldız.'); if (!this.kumDolu(id)) return hata(`Önce ${k.y * 10}. seviyeye ulaş.`); const g = V.yildizGerek(k.y); if (!this.esyaDus('yildiz', g)) return hata(`${g} yıldız taşı gerekiyor.`); k.y++; this.kir = true; this.ol('yildiz', id, k.y); return true; }
  yetenekDurum(id, i) { const k = this.S.kum[id], n = KUM[id].n, sv = k.yt[i], acik = k.y > i, top = k.yt.reduce((a, b) => a + b, 0), g = !sv ? 0 : V.yetenekBedel(n, top), var_ = (this.S.hk[id] || 0), ev = (this.S.es.heykel4 || 0) + (n <= 3 ? this.S.es.heykel3 || 0 : 0); return { sv, acik, maks: sv >= 5, gerek: g, var: var_, evrensel: ev, yeter: var_ + ev >= g }; }
  heykelOde(id, g) { const S = this.S, n = KUM[id].n; let q = Math.min(g, S.hk[id] || 0); if (q) { S.hk[id] -= q; g -= q; } if (g && n <= 3) { q = Math.min(g, S.es.heykel3 || 0); if (q) { this.esyaDus('heykel3', q); g -= q; } } if (g) this.esyaDus('heykel4', g); }
  yetenekYukselt(id, i) { const d = this.yetenekDurum(id, i), k = this.S.kum[id]; if (!d.acik) return hata(`${i + 1} yıldızda açılır.`); if (d.maks) return hata('En yüksek seviyede.'); if (!d.yeter) return hata(`${d.gerek} heykel gerekiyor.`); this.heykelOde(id, d.gerek); k.yt[i]++; this.kir = true; this.sayac('yetenek'); this.ol('yetenekArtti', id, i, k.yt[i]); if (this.uzman(id)) this.ol('uzman', id); return true; }
  puan(id) { const k = this.S.kum[id]; let h = 0; for (const a in k.ag) h += k.ag[a].reduce((x, y) => x + y, 0); return { top: k.sv, kalan: k.sv - h }; }
  agacVer(id, ag, j) { const k = this.S.kum[id], N = V.AGAC[ag].d[j], L = k.ag[ag] ||= Array(6).fill(0), har = L.reduce((x, y) => x + y, 0); if (!KUM[id].ag.includes(ag)) return hata('Uygun değil.'); if (this.puan(id).kalan < 1) return hata('Yetenek puanı yok. Kumandanı seviye atlat.'); if (L[j] >= N.m) return hata('Tamamlandı.'); if (har < N.g) return hata(`Bu dalda ${N.g} puan harca.`); L[j]++; this.kir = true; this.ol('agac', id); return true; }
  agacSifirla(id) { if (this.S.e < 100) return hata('100 elmas gerekiyor.'); this.S.e -= 100; this.S.kum[id].ag = {}; this.kir = true; this.ol('agac', id); return true; }
  cagirDurum(id) { return { gerek: V.HEYKEL_AC[KUM[id].n], var: this.S.hk[id] || 0 }; }
  cagir(id) { const d = this.cagirDurum(id); if (this.S.kum[id]) return hata('Zaten senin.'); if (d.var < d.gerek) return hata(`${d.gerek} heykel gerekiyor.`); this.S.hk[id] -= d.gerek; this.S.kum[id] = this.yeniKum(id); this.kir = true; this.ol('kumandan', id); return true; }
  kumBos(id) { const o = this.S.ordu.find(o => o.sahip === 'ben' && o.kum?.some(k => k.id === id)); return !o && !(this.S.sefer?.kum || []).includes(id); }
  // ------- sandık
  sandikDurum(t) { const q = this.S.san[t], d = V.SANDIK[t]; const bek = Math.max(0, q.t + d.bedavaSure - this.S.t); return { bedava: q.n < d.bedava && (q.t === 0 || bek <= 0), kalan: d.bedava - q.n, bek, anahtar: this.S.es[d.anahtar] || 0, garanti: 10 - q.c % 10 }; }
  sandikAc(t, n = 1, bedava = false) {
    const S = this.S, d = V.SANDIK[t], q = S.san[t]; if (bedava) { if (!this.sandikDurum(t).bedava) return hata('Bedava hakkın yok.'); q.n++; q.t = S.t; n = 1; } else if (!this.esyaDus(d.anahtar, n)) return hata('Anahtar yetersiz.');
    const L = []; for (let i = 0; i < n; i++) { q.c++; let top = 0; for (const h of d.havuz) top += h[0]; let x = Math.random() * top, s = d.havuz[0][1]; for (const h of d.havuz) { x -= h[0]; if (x <= 0) { s = h[1]; break; } } if (t === 'altin' && q.c % 10 === 0) s = Math.random() < .3 ? 'k3' : 'h4'; if (typeof s === 'string') { const nd = +s[1], K = Object.keys(KUM).filter(k => KUM[k].n === nd), id = K[Math.random() * K.length | 0]; s = s[0] === 'k' ? (S.kum[id] ? { ['heykel:' + id]: 10 } : { ['kum:' + id]: 1 }) : { ['heykel:' + id]: [0, 3, 2, 2, 1][nd] * (t === 'altin' ? 2 : 1) }; } L.push(s); this.ver(s, true); }
    this.sayac('sandik', n); this.ol('sandik', t, L); return { odul: L };
  }
  // ------- demirci
  ekUret(y, t, n) { const S = this.S, d = V.ekBedel(y, n); if ((S.b.demirci || 0) < (this.hv('kilit') ? 1 : [1, 5, 10, 15, 20][n])) return hata(`Demirci ${[1, 5, 10, 15, 20][n]}. seviye olmalı.`); let al; if (n) { al = S.ek.find(e => e.y === y && e.t === t && e.n === n - 1 && !this.ekTakan(e.id)); if (!al) return hata(`Önce boşta bir "${V.ekAd(y, t, n - 1)}" gerekiyor.`); } for (const m in d.mal) if ((S.es[m] || 0) < d.mal[m]) return hata('Malzeme yetersiz.'); if (S.r.a < d.a) return hata('Altın yetersiz.'); for (const m in d.mal) this.esyaDus(m, d.mal[m]); S.r.a -= d.a; if (al) S.ek.splice(S.ek.indexOf(al), 1); const e = { id: S.ekId++, y, t, n }; S.ek.push(e); this.sayac('ekipman'); this.ol('ekipman', e); return true; }
  ekTakan(eid) { for (const id in this.S.kum) for (const y in this.S.kum[id].ek) if (this.S.kum[id].ek[y] === eid) return id; return null; }
  ekTak(kid, eid) { const e = this.S.ek.find(q => q.id === eid); if (!e) return hata('Yok.'); const k = this.ekTakan(eid); if (k) delete this.S.kum[k].ek[e.y]; this.S.kum[kid].ek[e.y] = eid; this.kir = true; this.ol('ekTak', kid); return true; }
  ekCikar(kid, y) { delete this.S.kum[kid].ek[y]; this.kir = true; this.ol('ekTak', kid); return true; }
  // ------- çarşı
  pazarMal() {
    const S = this.S, gun = this.gun(); if (S.pazar?.gun === gun) return S.pazar.l; const r = rasgele(gun * 97 + S.tohum + (S.pazar?.y || 0)), sv = S.b.pazar || 1, m = 1 + sv * .5, A = [['hiz_insa15', 3, 'k', 2500], ['hiz_bilim15', 3, 'y', 2500], ['hiz_egitim15', 3, 'y', 2200], ['hiz60', 1, 'e', 45], ['kitap2', 2, 'k', 3000], ['kitap3', 1, 'e', 60], ['anahtar1', 1, 'a', 900], ['anahtar2', 1, 'e', 160], ['ap50', 1, 'a', 700], ['yildiz', 2, 'e', 50], ['demir', 6, 't', 1500], ['deri', 6, 'y', 2500], ['kemik', 6, 'y', 2500], ['abanoz', 6, 'k', 2500], ['py2', 1, 'k', 7000], ['pt2', 1, 'y', 9000], ['pa2', 1, 'k', 12000], ['kalkan8', 1, 'e', 90], ['heykel3', 1, 'e', 70], ['gucT', 1, 'a', 800], ['isinlan', 1, 'e', 120]], L = [];
    while (L.length < 8 && A.length) { const [id, n, p, f] = A.splice(r() * A.length | 0, 1)[0], in_ = [0, 0, .2, .3, .5][r() * 5 | 0]; L.push({ id, n, p, f: Math.round(f * (p === 'e' ? 1 : m) * (1 - in_)), in: in_, al: 0 }); } S.pazar = { gun, y: 0, l: L }; return L;
  }
  pazarAl(i) { const q = this.pazarMal()[i], S = this.S; if (!q || q.al) return hata('Tükendi.'); if (q.p === 'e' ? S.e < q.f : S.r[q.p] < q.f) return hata(V.KAY_AD[q.p] + ' yetersiz.'); if (q.p === 'e') S.e -= q.f; else S.r[q.p] -= q.f; q.al = 1; this.ver({ [q.id]: q.n }); this.sayac('alisveris'); return true; }
  gun(ms = this.simdi()) { const d = new Date(ms); return Math.floor((ms - d.getTimezoneOffset() * 60000) / 86400000); }
  simdi() { return Date.now(); }
  // ------- ittifak
  ittifakKur(ad, kisa, renk) { const S = this.S; if (!S.b.ittifak) return hata('Önce İttifak Konağı kur.'); if (S.itt) return hata('Zaten bir ittifaktasın.'); ad = String(ad || '').trim().slice(0, 18); kisa = String(kisa || '').trim().toLocaleUpperCase('tr').slice(0, 4); if (ad.length < 3 || kisa.length < 2) return hata('Ad en az 3, kısaltma en az 2 harf olmalı.'); S.itt = { ad, kisa, renk, kredi: 50, bl: {}, il: {}, hed: [], yis: [], sonY: S.t + 20, bag: 0, sonHed: S.t }; this.kir = true; this.ol('ittifak'); return true; }
  yardimIste(tip, id) { const q = this.kuyrukBul(tip, id); if (!this.S.itt) return hata('İttifakın yok.'); if (!q || q.yar) return hata('Yardım zaten istendi.'); q.yar = { n: 0, m: 5 + Math.floor((this.S.b.ittifak || 1) * .8) }; this.ol('yardimIste'); return true; }
  yardimEt() { const I = this.S.itt; if (!I?.yis.length) return hata('Yardım bekleyen yok.'); const n = I.yis.length; I.yis = []; const k = Math.min(n * 8, Math.max(0, 400 - (I.gunK || 0))); I.gunK = (I.gunK || 0) + k; I.kredi += k; this.sayac('yardim', n); this.ol('yardimEt', n, k); return true; }
  bagisBedel() { const s = this.S.b.merkez; return [Math.round(400 * Math.pow(1.3, s)), 0, 0, 0]; }
  bagisla(id, k = 'y') { const S = this.S, I = S.itt; if (!I) return hata('İttifakın yok.'); const sv = I.bl[id] || 0; if (sv >= V.ITT_BILIM[id].m) return hata('Tamamlandı.'); if ((I.bagN || 0) >= 20) return hata('Bugünkü bağış hakkın doldu.'); const b = this.bagisBedel()[0]; if (S.r[k] < b) return hata('Kaynak yetersiz.'); S.r[k] -= b; I.bagN = (I.bagN || 0) + 1; I.kredi += 15; I.il[id] = (I.il[id] || 0) + 1 + (Math.random() < .15 ? 2 : 0); const g = 4 + sv * 3; if (I.il[id] >= g) { I.il[id] = 0; I.bl[id] = sv + 1; this.kir = true; this.ol('ittBilim', id, sv + 1); } this.sayac('bagis'); this.ol('bagis', id); return true; }
  static MAGAZA = [['hiz60', 1, 180], ['hiz_insa60', 1, 140], ['hiz_bilim60', 1, 140], ['ap50', 1, 120], ['kitap3', 1, 220], ['anahtar1', 1, 100], ['anahtar2', 1, 700], ['yildiz', 2, 260], ['heykel3', 1, 320], ['heykel4', 1, 900], ['kalkan8', 1, 400], ['isinlan', 1, 600]];
  magazaAl(i) { const [id, n, f] = Oyun.MAGAZA[i], I = this.S.itt; if (!I || I.kredi < f) return hata('Kredi yetersiz.'); I.kredi -= f; this.ver({ [id]: n }); return true; }
  hediyeAl() { const I = this.S.itt; if (!I?.hed.length) return hata('Hediye yok.'); const o = {}; for (const h of I.hed) for (const k in h.o) o[k] = (o[k] || 0) + h.o[k]; I.hed = []; this.ver(o); return true; }
  ittHediye(ad, o) { const I = this.S.itt; if (I && I.hed.length < 30) I.hed.push({ ad, o, t: this.S.t }); }
  // ------- posta
  postaKoy(p) { const S = this.S; p.id = S.postaId++; p.t = S.t; p.zaman = this.simdi(); S.posta.unshift(p); if (S.posta.length > 50) S.posta.length = 50; this.ol('posta', p); return p; }

  // ------- zaman
  /** oyun hızı hilesinde süre küçük adımlara bölünür; savaş ve yürüyüş aynı incelikte işler */
  adim(dt) { dt *= this.hv('hiz') || 1; for (let n = Math.ceil(dt / .25 - 1e-6), q = dt / n; n > 0; n--) { this.S.t += q; this.dunyaAdim(q); this.sn += q; while (this.sn >= 1) { this.sn -= 1; this.saniye(); } } }
  saniye() {
    const S = this.S; this.hileSaniye(); S.ap = S.ap >= 1000 ? S.ap : Math.min(1000, S.ap + (1 + (this.bonus().ap || 0) / 100) / 6); this.uret(1); this.kuyrukIsle(); const n = S.guclen.length; S.guclen = S.guclen.filter(g => g.b > S.t); if (S.guclen.length !== n) this.kir = true;
    if (S.itt) this.ittifakSaniye(); this.dunyaSaniye(); this.gorevSaniye();
  }
  uret(sn) { const S = this.S; for (const id in S.bir) { const { h } = this.uretimHiz(id); S.bir[id] = Math.min(h * 8, S.bir[id] + h / 3600 * sn); } }
  ittifakSaniye() {
    const S = this.S, I = S.itt, uy = S.bey.filter(b => b.itt === 0); const K = [...S.k.insa.map(q => ['insa', q]), ...(S.k.bilim ? [['bilim', S.k.bilim]] : []), ...(S.k.sifa ? [['sifa', S.k.sifa]] : [])];
    for (const [, q] of K) if (q.yar && q.yar.n < q.yar.m && Math.random() < .09) { q.yar.n++; q.b -= Math.max(20, (q.b - S.t) * .02); this.ol('yardimGeldi', uy[Math.random() * uy.length | 0]?.ad, q); }
    if (S.t > I.sonY) { I.sonY = S.t + 40 + Math.random() * 110; if (I.yis.length < 12 && uy.length) I.yis.push({ ad: uy[Math.random() * uy.length | 0].ad, ne: ['Şehir Merkezi', 'Sur', 'Akademi', 'Şifahane', 'Kışla', 'Ambar'][Math.random() * 6 | 0] }); } if (S.t > I.sonHed + 5400) { I.sonHed = S.t; this.ittHediye('İttifak üyelerinden', { hiz15: 1, kitap1: 2 }); }
  }
  cevrimdisi(sn) {
    const S = this.S, o0 = { r: { ...S.r } }, bit = []; sn = Math.min(sn, 86400 * 30); if (sn < 3) return null; const d = (ad, ...v) => { if (['insaBitti', 'bilimBitti', 'egitBitti', 'sifaBitti'].includes(ad)) bit.push([ad, ...v]); }; const es = this.dinle; this.dinle = [d]; this._kapali = true;
    const hz = Math.min(sn, 900); for (let i = 0; i < hz; i++) { S.t++; this.dunyaAdim(1); this.dunyaSaniye(); this.uret(1); this.kuyrukIsle(); } if (sn > hz) { S.t += sn - hz; this.uret(sn - hz); this.kuyrukIsle(); this.orduHizliDon(sn - hz); this.dunyaUzun(sn - hz); }
    S.ap = Math.max(S.ap, Math.min(1000, S.ap + sn / 6 * (1 + (this.bonus().ap || 0) / 100))); for (const q of ['insa']) for (const k of S.k[q]) if (k.yar) k.yar.n = k.yar.m; this._kapali = false; this.dinle = es; const bir = {}; for (const id in S.bir) { const { r } = this.uretimHiz(id); bir[r] = (bir[r] || 0) + S.bir[id]; } return { sn, bit, bir };
  }
  kaydet() { this.S.son = this.simdi(); return JSON.stringify(this.S, (k, v) => k === 'hedefT' || k === 'bekT' || k[0] === '_' ? undefined : typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1000) / 1000 : v); }
}
Object.assign(Oyun.prototype, Dunya, Gorev, Hile);
