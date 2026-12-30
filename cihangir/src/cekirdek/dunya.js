// Dünya simülasyonu: ordular, kamplar, kaynaklar, izciler, yapay zekâ beyleri, baskınlar, toplu seferler, taht.
// Oyun sınıfına karıştırılır (this = Oyun). Hedef kimlikleri: 'y12' yer, 'g3' geçit, 'o7' ordu.
import * as V from './veri.js'; import { tur, say, brGuc, tahmin, ORAN } from './savas.js'; import { rasgele, BOY, EN, EH } from './harita.js';
const { KUM, TUR, HIZ, YUK, KAY } = V, R = Math.random, uz = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), hata = h => ({ hata: h }), sec = L => L[R() * L.length | 0], sinir = (a, b, x) => Math.min(b, Math.max(a, x));
export const SIS = 60, SH = 10; // sis ızgarası
export const AP_KAMP = 40, AP_KALE = 100;
const MENZIL = { kamp: 4.3, sehir: 7.6, kale_b: 7, gecit: 5.6, sunak: 5.4, tapinak: 7.2, taht: 11.4 };
export const GAR = { kale_b: { 1: [3200, 1], 2: [7500, 2], 3: [17000, 3], 4: [31000, 4], 5: [48000, 5] }, sunak: { 1: [4500, 2] }, gecit: { 1: [6000, 2], 2: [24000, 4], 3: [55000, 5] }, tapinak: { 3: [32000, 4] }, taht: { 4: [90000, 5] } };
export const YAPI = ['kale_b', 'sunak', 'gecit', 'tapinak', 'taht'];
const kademe = sv => sv >= 21 ? 5 : sv >= 15 ? 4 : sv >= 9 ? 3 : sv >= 4 ? 2 : 1;
export const kampN = sv => Math.round(90 + 60 * Math.pow(sv, 1.55));
export const kampK = sv => Math.min(5, 1 + (sv / 6 | 0));
export const kampXp = sv => Math.round(180 * Math.pow(sv, 1.25));

export const Dunya = {
  dunyaKur() {
    const S = this.S, h = this.h; this.T = new Map(); this.gec = {}; h.gecitler.forEach((p, k) => this.gec['g' + k] = { ...p, id: 'g' + k, t: 'gecit', R: 5, k, b: h.bolge(p.x, p.z) });
    this.ben = h.yerler.find(y => y.ben); this.benH = 'y' + this.ben.id; if (!S.sehir) S.sehir = { x: this.ben.x, z: this.ben.z }; else if (S.sehir.x !== this.ben.x || S.sehir.z !== this.ben.z) { this.ben.x = S.sehir.x; this.ben.z = S.sehir.z; h.duz(S.sehir.x, S.sehir.z, 8.5); }
    if (!S.bey) this.beyKur(); this.bey = {}; for (const b of S.bey) this.bey[b.id] = b; S.haber ??= []; S.kin ??= {}; S.sonBaskin ??= 0; S.sefer ??= null; S.yeni ??= {};
    this.sis = new Uint8Array(SIS * SIS); if (S.sis) { const b = atob(S.sis); for (let i = 0; i < SIS * SIS; i++) this.sis[i] = b.charCodeAt(i >> 3) >> (i & 7) & 1; } else this.sisAc(S.sehir.x, S.sehir.z, 42);
    for (const o of S.ordu) { o.etki ??= []; delete o.hedefT; }
  },
  yerBul(h) { return !h ? null : h[0] === 'y' ? this.h.yer[+h.slice(1)] : h[0] === 'g' ? this.gec[h] : this.ordu(h); },
  ordu(h) { const id = typeof h === 'number' ? h : +h.slice(1); return this.S.ordu.find(o => o.id === id); },
  vd(h) { const k = h[0] === 'y' ? +h.slice(1) : h; return this.S.v[k] ||= {}; },
  vo(h) { return this.S.v[h[0] === 'y' ? +h.slice(1) : h] || {}; },
  ittifakOf(sahip) { return sahip === 'ben' ? 0 : sahip === 'barbar' ? -1 : this.bey[sahip.slice(1)]?.itt ?? -1; },
  ittAd(k) { return k === 0 && this.S.itt ? this.S.itt : V.ITTIFAK[k]; },
  sahipAd(o) { return o.sahip === 'ben' ? this.S.ad : o.sahip === 'barbar' ? (o.ad || 'Barbar Akıncıları') : this.bey[o.sahip.slice(1)].ad; },
  yerAd(h) { const y = this.yerBul(h); if (!y) return 'Kayıp hedef'; if (h[0] === 'o') return this.sahipAd(y) + ' ordusu'; return y.ad || { kamp: `Barbar Kampı (Sv ${this.kampSv(y)})`, kale_b: `Barbar Kalesi (Sv ${y.sv})`, kaynak: `${{ y: 'Tarla', k: 'Orman Ocağı', t: 'Taş Yatağı', a: 'Altın Damarı', e: 'Elmas Madeni' }[y.kay]} (Sv ${y.sv})`, koy: 'Köy', magara: 'Gizemli Mağara', sehir: y.ben ? this.S.ad : this.bey[y.id]?.ad }[y.t]; },
  haber(m, tur = 'dunya', h) { const S = this.S; S.haber.unshift({ m, tur, h, z: this.simdi() }); if (S.haber.length > 40) S.haber.length = 40; if (!this._kapali) this.ol('haber', m, tur, h); },

  // ---------- sis ve erişim
  sisAc(x, z, r) { let n = 0; const S = this.S; for (let j = Math.max(0, (z - r) / SH | 0); j <= Math.min(SIS - 1, (z + r) / SH | 0); j++) for (let i = Math.max(0, (x - r) / SH | 0); i <= Math.min(SIS - 1, (x + r) / SH | 0); i++) { const k = j * SIS + i; if (!this.sis[k] && Math.hypot(i * SH + 5 - x, j * SH + 5 - z) <= r) { this.sis[k] = 1; n++; } } if (n) { this._sisKir = true; this.sayac('sis', n); this.ol('sis'); } return n; },
  sisYaz() { if (!this._sisKir) return; let b = ''; for (let i = 0; i < SIS * SIS; i += 8) { let q = 0; for (let k = 0; k < 8; k++) q |= (this.sis[i + k] || 0) << k; b += String.fromCharCode(q); } this.S.sis = btoa(b); this._sisKir = false; },
  acik(x, z) { const i = x / SH | 0, j = z / SH | 0; return i >= 0 && j >= 0 && i < SIS && j < SIS && this.sis[j * SIS + i] === 1; },
  gecitAcik(k, itt = 0) { return itt === 0 && !!this.hv('kilit') || this.S.v['g' + k]?.sahip === itt; },
  gecisKey() { let s = ''; for (let k = 0; k < 18; k++) s += this.gecitAcik(k) && (this.S.itt || this.hv('kilit')) ? '1' : '0'; return s; },
  /** oyuncunun şu an yürüyebildiği hücreler */
  ulas() { const k = this.gecisKey() + this.S.sehir.x; if (this._uk === k) return this._u; const E = this.h.engel, g = new Uint8Array(EN * EN), b = this.S.sehir, q = [(b.z / EH | 0) * EN + (b.x / EH | 0)]; g[q[0]] = 1; while (q.length) { const c = q.pop(), i = c % EN, j = c / EN | 0; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + d; if (u < 0 || v < 0 || u >= EN || v >= EN) continue; const n = v * EN + u, e = E[n]; if (g[n] || e === 1 || e >= 10 && k[e - 10] !== '1') { if (e >= 10) g[n] = 1; continue; } g[n] = 1; q.push(n); } } this._uk = k; return this._u = g; },
  ulasir(x, z) { return !!this.ulas()[(z / EH | 0) * EN + (x / EH | 0)]; },
  gecis(o) { return o.sahip === 'ben' ? k => !!(this.S.itt || this.hv('kilit')) && this.gecitAcik(k) || o.gorev?.h === 'g' + k : () => true; },

  // ---------- yapay zekâ beyleri
  beyKur() {
    const S = this.S, r = rasgele(S.tohum * 13 + 5), M = Object.keys(V.MED), ad = [...V.LORD_AD]; S.bey = [];
    for (const y of this.h.yerler) if (y.t === 'sehir' && !y.ben) S.bey.push({ id: y.id, ad: ad.splice(r() * ad.length | 0, 1)[0] || 'Bey ' + y.id, med: M[r() * 7 | 0], itt: Math.min(5, y.b), of: Math.round((r() * 5 - 3 + (y.b ? .8 : 0)) * 10) / 10, sv: 2 + (r() * 2 | 0), kal: 0, kis: r() < .35 ? 1 : 0, tk: Math.floor(r() * 1e6) });
  },
  beyGuc(b) { return Math.round(170 * Math.pow(b.sv, 2.42) * (1 + (b.tk % 17) / 100)); },
  aiKum(tk, sv, n = 2) { const r = rasgele(tk), K = Object.keys(KUM).filter(k => KUM[k].n <= (sv < 8 ? 2 : sv < 15 ? 3 : 4) && !['sinan', 'pirireis', 'evliya', 'kleopatra'].includes(k)), L = [], s = sinir(1, 60, Math.round(sv * 2)); for (let i = 0; i < n; i++) { const id = K.splice(r() * K.length | 0, 1)[0]; const a = sinir(1, 5, 1 + (sv / 5 | 0)); L.push({ id, sv: s, yt: [a, sv > 4 ? a : 0, sv > 9 ? a - 1 : 0, sv > 14 ? a - 2 : 0], uz: false }); } return L; },
  aiBr(tk, n, k) { const r = rasgele(tk + 9), a = .25 + r() * .5, b = (1 - a) * (.3 + r() * .5), t = ['piyade', 'okcu', 'suvari'], i = r() * 3 | 0; const P = [[t[i], a], [t[(i + 1) % 3], b], [t[(i + 2) % 3], 1 - a - b]]; return P.map(([x, q]) => ({ t: x, k, n: Math.round(n * q) })).filter(b => b.n > 0); },
  aiBonus(sv) { return { saldiri: sv * 1.1, savunma: sv * 1.1, can: sv * .8, hiz: 5 + sv }; },
  ittUye(k) { return this.S.bey.filter(b => b.itt === k); },

  // ---------- kamp / kaynak
  kampSv(y) { return this.S.v[y.id]?.sv || y.sv; }, kampVar(y) { return !((this.S.v[y.id]?.o || 0) > this.S.t); },
  kayMaks(y) { return y.kay === 'e' ? 40 + y.sv * 30 : Math.round(9000 * Math.pow(y.sv, 1.4) * (y.kay === 't' ? .75 : y.kay === 'a' ? .5 : 1) / 100) * 100; },
  kayKalan(y) { const v = this.S.v[y.id]; return v?.m === undefined || v.o && v.o <= this.S.t ? this.kayMaks(y) : v.m; }, kayVar(y) { const v = this.S.v[y.id]; return !(v?.o > this.S.t); },
  toplayan(h) { return this.S.ordu.find(o => o.durum === 'topla' && o.gorev.h === h); },
  kampOdul(sv) {
    const o = {}, q = () => .8 + R() * .45, m = 450 * Math.pow(sv, 1.38); o.y = Math.round(m * q()); o.k = Math.round(m * q()); if (sv >= 3) o.t = Math.round(m * .45 * q()); if (sv >= 5) o.a = Math.round(m * .2 * q());
    const e = (p, id, n = 1) => { if (R() < p) o[id] = (o[id] || 0) + n; }; e(.45, sv < 8 ? 'hiz1' : 'hiz5', 1 + (R() * 2 | 0)); e(.2, sv < 10 ? 'hiz5' : 'hiz15'); e(.3, sv < 10 ? 'kitap1' : 'kitap2'); e(.16, 'anahtar1'); e(.07 + sv * .003, 'yildiz'); e(.14, sec(['demir', 'deri', 'kemik', 'abanoz']), 1 + (sv / 6 | 0)); e(.02 + sv * .001, 'anahtar2'); e(.06, 'ap50'); if (sv > 9) e(.05, 'heykel3'); e(.05, 'e', 5 + sv); return o;
  },

  // ---------- taraf üretimi
  taraf(h) {
    if (h[0] === 'o') { const o = this.ordu(h); return o && o.br && o.durum !== 'bozgun' ? o : null; } const S = this.S, y = this.yerBul(h); if (!y) return null; const e = this.T.get(h); if (e) return e; let t;
    if (y.t === 'kamp') { if (!this.kampVar(y)) return null; const sv = this.kampSv(y); t = { br: this.aiBr(y.id * 31 + sv, kampN(sv), kampK(sv)), kum: [], bonus: { saldiri: sv * .6, savunma: sv * .6 }, barbar: 1 }; }
    else if (y.t === 'sehir' && y.ben) t = this.sehirTaraf();
    else if (y.t === 'sehir') { const b = this.bey[y.id], v = this.vd(h); if (!v.gar) v.gar = this.aiBr(b.tk, V.yuruyusKap(b.sv) * 1.05, kademe(b.sv)); t = { br: v.gar, kum: this.aiKum(b.tk, b.sv), bonus: { ...this.aiBonus(b.sv), garnizon: b.sv }, garnizon: 1, yapi: 1, itt: b.itt }; }
    else if (YAPI.includes(y.t)) { const v = this.vd(h); v.sahip ??= -1; if (v.o > S.t) return null; if (!v.gar) v.gar = this.garKur(y, v.sahip); const sv = y.sv; t = { br: v.gar, kum: this.aiKum((y.k ?? y.id) * 77 + v.sahip, sv * 6 + 3), bonus: { saldiri: sv * 5, savunma: sv * 6, can: sv * 4 }, garnizon: 1, yapi: 1, barbar: y.t === 'kale_b' ? 1 : 0, itt: v.sahip }; }
    else return null; Object.assign(t, { h, x: y.x, z: y.z, ofke: 0, etki: [], n0: say(t.br), yer: y, son: S.t }); this.T.set(h, t); return t;
  },
  garKur(y, sahip) { const [n, k] = GAR[y.t][y.sv], m = sahip < 0 ? 1 : sahip === 0 ? .5 : .8; return this.aiBr((y.k ?? y.id) * 53, n * m, k); },
  garKumandan() { const S = this.S, L = (S.garKum || []).filter(id => S.kum[id] && this.kumBos(id)); if (L.length < 2) for (const id of Object.keys(S.kum).filter(id => this.kumBos(id) && !L.includes(id)).sort((a, b) => S.kum[b].sv * KUM[b].n - S.kum[a].sv * KUM[a].n)) if (L.length < 2) L.push(id); return L; },
  kumYaz(L) { return L.filter(Boolean).map(id => ({ id, sv: this.S.kum[id].sv, yt: [...this.S.kum[id].yt], uz: this.uzman(id) })); },
  sehirTaraf() { const S = this.S, kum = this.garKumandan(), b = this.orduBonus(kum); b.savunma = (b.savunma || 0) + (S.b.sur || 1) * 2; b.garnizon = (b.garnizon || 0) + (S.b.sur || 1); const br = Object.entries(S.br).filter(([, n]) => n > 0).map(([a, n]) => ({ t: a.slice(0, -1), k: +a.slice(-1), n })); br.push({ t: 'okcu', k: 1, n: 20 + (S.b.sur || 1) * 12, d: 1 }); return { br, kum: this.kumYaz(kum), bonus: b, garnizon: 1, yapi: 1, itt: 0, sehir: 1 }; },

  // ---------- oyuncu emirleri
  brYaz(br) { return Object.entries(br).filter(([, n]) => n >= 1).map(([a, n]) => ({ t: a.slice(0, -1), k: +a.slice(-1), n: Math.floor(n) })); },
  hedefUygun(h, sefer) {
    const S = this.S, y = this.yerBul(h); if (!y) return hata('Hedef artık yok.'); if (h[0] !== 'o' && !this.ulasir(y.x, y.z)) return hata('Yol kapalı. Önce geçidi ele geçirmelisin.');
    if (h[0] === 'o') { if (this.ittifakOf(y.sahip) === 0) return hata('Müttefike saldıramazsın.'); return !y.br || y.durum === 'bozgun' ? hata('Bu ordu dağıldı.') : true; }
    if (y.t === 'kamp') { if (!this.kampVar(y)) return hata('Kamp boş.'); if (this.kampSv(y) > S.maksKamp + 1 && !this.hv('kilit')) return hata(`Önce ${S.maksKamp + 1}. seviye barbarları yenmelisin.`); return true; }
    if (y.t === 'sehir') { if (y.ben) return hata('Burası senin şehrin.'); const b = this.bey[y.id]; if (b.itt === 0) return hata('Müttefike saldıramazsın.'); if (b.kal > S.t) return hata('Şehir barış sancağı altında.'); if (S.b.merkez < 6 && !this.hv('kilit')) return hata('Şehir Merkezi 6. seviye olmalı.'); return true; }
    if (YAPI.includes(y.t)) { if (!S.itt) return hata('Bunun için bir ittifak gerekir.'); if (!sefer) return hata('Buraya yalnızca toplu sefer düzenlenebilir.'); const v = this.vo(h); if (v.sahip === 0) return hata('Burası zaten senin ittifakının.'); if (v.o > S.t) return hata('Kale yıkıldı, yeniden kurulması bekleniyor.'); if (y.t === 'taht' && ![15, 16, 17].some(k => this.gecitAcik(k))) return hata('Tahta giden kapılardan birini almalısın.'); return true; }
    return hata('Buraya saldırılamaz.');
  },
  orduKontrol(kum, br, sefer) {
    const S = this.S; if (!kum?.[0]) return hata('Bir kumandan seç.'); for (const id of kum) if (id && !this.kumBos(id)) return hata(`${KUM[id].ad} görevde.`); let n = 0; for (const a in br) { if (br[a] > (S.br[a] || 0)) return hata('Yeterli birlik yok.'); n += Math.floor(br[a]); } if (n < 1) return hata('Birlik seç.'); if (n > this.kapasite(kum)) return hata('Yürüyüş kapasitesi aşıldı.');
    if (S.ordu.filter(o => o.sahip === 'ben' && o.br).length + (S.sefer ? 1 : 0) >= this.orduMaks()) return hata(`En fazla ${this.orduMaks()} ordu çıkarabilirsin.`); return true;
  },
  yeniOrdu(o) { const S = this.S; o = { id: S.oid++, etki: [], ofke: 0, durum: 'yuru', yuk: {}, zay: {}, a: 0, ...o }; o.h = 'o' + o.id; S.ordu.push(o); this.hizla(o); return o; },
  hizla(o) { if (!o.br) { o.v = 9 * (1 + ((o.sahip === 'ben' ? this.bonus().izciHiz : 0) || 0) / 100) * (o.sahip === 'ben' && this.hv('hizli') ? 5 : 1); return; } let v = 9; for (const b of o.br) if (b.n >= 1) v = Math.min(v, HIZ[b.t]); if (v === 9) v = 4.2; o.v = v * (1 + (o.bonus?.hiz || 0) / 100) * (o.durum === 'bozgun' ? 1.5 : 1) * (o.sahip === 'ben' && this.hv('hizli') ? 5 : 1); },
  yolla(o, x, z) { const y = this.h.yol(o.x, o.z, x, z, this.gecis(o)); if (!y) return false; o.yol = y; o.durum = o.durum === 'bozgun' ? 'bozgun' : 'yuru'; return true; },
  /** gonder({kum:[ana,yrd], br:{piyade1:n}, tip:'saldir'|'topla'|'git', h, x, z, kal}) */
  gonder({ kum, br, tip, h, x, z, kal }) {
    const S = this.S; kum = kum.filter(Boolean); let k = this.orduKontrol(kum, br); if (k !== true) return k; const y = h && this.yerBul(h);
    if (tip === 'saldir') { k = this.hedefUygun(h); if (k !== true) return k; if (h[0] === 'y' && y.t === 'kamp' && S.ap < AP_KAMP) return hata('Hareket puanın yetersiz.'); } if (tip === 'topla' && (k = this.toplaUygun(h)) !== true) return k; if (h) [x, z] = [y.x, y.z]; if (!h && !this.ulasir(x, z)) return hata('Oraya gidilemez.');
    const o = this.yeniOrdu({ sahip: 'ben', med: S.med, x: S.sehir.x, z: S.sehir.z, kum: this.kumYaz(kum), br: this.brYaz(br), bonus: this.orduBonus(kum), gorev: { tip, h }, kal: kal ? 1 : 0 }); if (!this.yolla(o, x, z)) { S.ordu.pop(); return hata('Yol bulunamadı.'); }
    for (const b of o.br) { S.br[b.t + b.k] -= b.n; if (S.br[b.t + b.k] < 1) delete S.br[b.t + b.k]; } if (tip === 'saldir') this.saldiriBedel(o, h); this.sayac('ordu'); this.ol('ordu+', o); return { ordu: o };
  },
  saldiriBedel(o, h) { const S = this.S, y = this.yerBul(h); if (h[0] === 'y' && y.t === 'kamp') { S.ap -= AP_KAMP; o.apOdendi = h; } if (h[0] === 'y' && y.t === 'sehir' && S.kalkan > S.t) { S.kalkan = 0; this.ol('kalkan'); } },
  toplaUygun(h) { const y = this.yerBul(h); if (y?.t !== 'kaynak') return hata('Burada toplanacak bir şey yok.'); if (!this.kayVar(y)) return hata('Kaynak tükendi.'); if (!this.ulasir(y.x, y.z)) return hata('Yol kapalı. Önce geçidi ele geçirmelisin.'); if (!this.hv('kilit') && (y.kay === 't' && this.S.b.merkez < 3 || y.kay === 'a' && this.S.b.merkez < 5)) return hata('Şehir Merkezi seviyen yetersiz.'); const t = this.toplayan(h); if (t && this.ittifakOf(t.sahip) === 0) return hata('Burada müttefik bir ordu topluyor.'); return true; },
  /** var olan orduya yeni emir: {tip:'saldir'|'topla'|'git'|'don', h, x, z} */
  emir(oid, { tip, h, x, z, kal }) {
    const S = this.S, o = this.ordu(oid); if (!o || o.sahip !== 'ben') return hata('Ordu yok.'); if (o.durum === 'bozgun') return hata('Bozguna uğrayan ordu eve dönüyor.'); if (!o.br) { if (tip === 'don') { this.don(o); return true; } return hata('İzciye bu emir verilemez.'); } let k;
    if (tip === 'don') { this.savasBirak(o); this.don(o); return true; } if (o.sefer) return hata('Toplu sefer ordusu yalnızca geri çağrılabilir.'); const y = h && this.yerBul(h);
    if (tip === 'saldir') { if ((k = this.hedefUygun(h)) !== true) return k; if (h[0] === 'y' && y.t === 'kamp' && S.ap < AP_KAMP) return hata('Hareket puanın yetersiz.'); } if (tip === 'topla' && (k = this.toplaUygun(h)) !== true) return k; if (h) [x, z] = [y.x, y.z]; if (!h && !this.ulasir(x, z)) return hata('Oraya gidilemez.');
    const eg = o.gorev, ed = o.durum; this.savasBirak(o); o.gorev = { tip, h }; if (kal !== undefined) o.kal = kal ? 1 : 0; if (!this.yolla(o, x, z)) { o.gorev = eg; o.durum = ed; return hata('Yol bulunamadı.'); } this.hizla(o); if (tip === 'saldir') this.saldiriBedel(o, h); this.ol('emir', o); return true;
  },
  don(o) { const e = this.ev(o); if (o.durum !== 'bozgun') o.durum = 'yuru'; o.gorev = { tip: 'don' }; o.hedefT = null; this.hizla(o); if (!this.yolla(o, e.x, e.z)) o.yol = [[e.x, e.z]]; },
  ev(o) { return o.sahip === 'ben' ? this.S.sehir : o.ev || this.h.yer[o.sahip.slice(1)]; },
  kapas(o) { let n = 0; for (const b of o.br) if (!b.d) n += b.n * YUK[b.t]; return Math.round(n * (1 + (o.bonus.yuk || 0) / 100)); },
  yukN(o) { let n = 0; for (const k in o.yuk) n += o.yuk[k] * (k === 'e' ? 40 : 1); return n; },
  toplaHiz(o, y) { const b = o.bonus; return (y.kay === 'e' ? .035 : 9) * (1 + .4 * (y.sv - 1)) * (y.kay === 'a' ? .5 : y.kay === 't' ? .75 : 1) * (1 + ((b.topla || 0) + (b['topla.' + y.kay] || 0)) / 100) * (this.S.olayCarp?.topla || 1) * (o.sahip === 'ben' && this.hv('hizli') ? 20 : 1); },

  // ---------- izciler
  izciler() { return this.S.ordu.filter(o => o.sahip === 'ben' && !o.br); },
  izciGonder(g) {
    const S = this.S; if (!S.b.izci) return hata('Önce İzci Karargâhı kur.'); if (this.izciler().length >= this.izciMaks()) return hata('Tüm izciler yolda.'); const o = this.yeniOrdu({ sahip: 'ben', izci: 1, x: S.sehir.x, z: S.sehir.z, gorev: { ...g, kalan: 6 + (S.b.izci / 2 | 0) } }); let ok;
    if (g.tip === 'sis') ok = this.sonrakiSis(o); else { const y = this.yerBul(g.h); if (!y || !this.ulasir(y.x, y.z)) { S.ordu.pop(); return hata('Yol kapalı.'); } ok = this.yolla(o, y.x, y.z); } if (!ok) { S.ordu.splice(S.ordu.indexOf(o), 1); return hata(g.tip === 'sis' ? 'Ulaşılabilen her yer keşfedildi.' : 'Yol bulunamadı.'); } this.sayac('izci'); this.ol('ordu+', o); return { ordu: o };
  },
  sonrakiSis(o) {
    const g = o.gorev; if (g.kalan-- <= 0) return false; const mes = this.izciler().filter(q => q !== o && q.gorev.hx).map(q => q.gorev); let ed = 1e9, bu = null;
    for (const y of this.h.yerler) if ((y.t === 'koy' || y.t === 'magara') && !this.S.v[y.id]?.al && this.acik(y.x, y.z) && this.ulasir(y.x, y.z)) { const d = Math.hypot(y.x - o.x, y.z - o.z) * .6; if (d < 30 && d < ed && !mes.some(m => m.hh === 'y' + y.id)) { ed = d; bu = { x: y.x, z: y.z, hh: 'y' + y.id }; } }
    if (!bu) for (let j = 0; j < SIS; j++) for (let i = 0; i < SIS; i++) { if (this.sis[j * SIS + i]) continue; const x = i * SH + 5, z = j * SH + 5; if (!this.ulasir(x, z)) continue; const d = Math.hypot(x - o.x, z - o.z) + Math.hypot(x - this.S.sehir.x, z - this.S.sehir.z) * .35 + (mes.some(m => Math.hypot(m.hx - x, m.hz - z) < 30) ? 80 : 0); if (d < ed) { ed = d; bu = { x, z }; } }
    if (!bu) return false; g.hx = bu.x; g.hz = bu.z; g.hh = bu.hh; return this.yolla(o, bu.x, bu.z);
  },
  koyAl(h) {
    const S = this.S, y = this.yerBul(h), v = this.vd(h); if (v.al) return; v.al = 1; const s = Math.max(1, S.b.merkez), r = R(); let od, m;
    if (y.t === 'koy') { od = r < .3 ? { py1: 1 + (s / 2 | 0), pk1: 1 + (s / 2 | 0) } : r < .5 ? { hiz5: 2 } : r < .7 ? { kitap1: 3 } : r < .85 ? { anahtar1: 1 } : { hiz_egitim15: 1 }; if (r > .5 && r < .6) { const n = 20 + s * 15; S.br.piyade1 = (S.br.piyade1 || 0) + n; m = `Köyün gençlerinden ${n} kişi orduna katıldı.`; } m ??= 'Köylüler izcini dostça karşıladı, armağan verdi.'; this.sayac('koy'); }
    else { od = r < .3 ? { yildiz: 1, kitap2: 2 } : r < .6 ? { hiz60: 1, demir: 3, kemik: 3 } : r < .85 ? { anahtar1: 2, e: 30 } : { anahtar2: 1 }; m = 'İzcin mağaranın derinliklerinde eski bir sandık buldu.'; this.sayac('magara'); }
    this.ver(od, true); this.ol('kesif', h, od, m); this.postaKoy({ tur: 'kesif', baslik: y.t === 'koy' ? 'Köy ziyareti' : 'Mağara keşfi', m, od, x: y.x, z: y.z, ok: 1 });
  },
  casusRapor(h) { const t = this.taraf(h), y = this.yerBul(h); if (!t) return; this.postaKoy({ tur: 'casus', baslik: 'Casus raporu: ' + this.yerAd(h), br: t.br.map(b => ({ t: b.t, k: b.k, n: Math.round(b.n) })), kum: t.kum.map(k => ({ id: k.id, sv: k.sv })), h, x: y.x, z: y.z }); },

  // ---------- toplu sefer
  seferBasla({ h, kum, br }) {
    const S = this.S; kum = kum.filter(Boolean); if (S.sefer) return hata('Zaten bir toplu sefer hazırlanıyor.'); let k = this.hedefUygun(h, true); if (k !== true) return k; if ((k = this.orduKontrol(kum, br)) !== true) return k; const y = this.yerBul(h); if (y.t === 'kale_b') { if (S.ap < AP_KALE) return hata(`${AP_KALE} hareket puanı gerekiyor.`); S.ap -= AP_KALE; }
    const L = this.brYaz(br); for (const b of L) { S.br[b.t + b.k] -= b.n; if (S.br[b.t + b.k] < 1) delete S.br[b.t + b.k]; } const kap = Math.max(0, V.seferKap(S.b.kale || S.b.ittifak || 1) * 3 - say(L)); let top = 0; const kat = []; for (const b of this.ittUye(0).sort(() => R() - .5)) { const n = Math.round(Math.min(kap - top, V.yuruyusKap(b.sv) * (.42 + R() * .2))); if (n < 50) continue; top += n; kat.push({ id: b.id, n, k: kademe(b.sv), t: S.t + (this.hv('anlik') ? 1 : 4 + R() * 30), tk: b.tk }); }
    S.sefer = { h, kum, br: L, kat, t0: S.t, bit: S.t + (this.hv('anlik') ? 3 : 42) }; this.sayac('sefer'); this.ol('sefer', S.sefer); return true;
  },
  seferIptal() { const S = this.S; if (!S.sefer) return; for (const b of S.sefer.br) S.br[b.t + b.k] = (S.br[b.t + b.k] || 0) + b.n; S.sefer = null; this.ol('sefer', null); return true; },
  seferCik() {
    const S = this.S, s = S.sefer; if (!s) return; S.sefer = null; if (this.hedefUygun(s.h, true) !== true) { for (const b of s.br) S.br[b.t + b.k] = (S.br[b.t + b.k] || 0) + b.n; this.ol('sefer', null); return; }
    const y = this.yerBul(s.h), br = [...s.br]; for (const q of s.kat) if (q.t <= S.t) for (const b of this.aiBr(q.tk, q.n, q.k)) br.push({ ...b, d: 1 }); const o = this.yeniOrdu({ sahip: 'ben', med: S.med, sefer: 1, x: S.sehir.x, z: S.sehir.z, kum: this.kumYaz(s.kum), br, bonus: this.orduBonus(s.kum), gorev: { tip: 'saldir', h: s.h } }); if (!this.yolla(o, y.x, y.z)) o.yol = [[y.x, y.z]]; this.ol('ordu+', o); this.ol('sefer', null); return o;
  },

  // ---------- hareket
  dunyaAdim(dt) {
    const S = this.S; for (const o of [...S.ordu]) {
      if (o.durum !== 'yuru' && o.durum !== 'bozgun' || !o.yol) continue; let kal = o.v * (o.yv ?? 1) * dt; const g = o.gorev; if (g.tip === 'saldir' && o.durum !== 'bozgun') { const t = this.yerBul(g.h); if (t && uz(o, t) <= this.menzil(g.h) - .2) continue; } else if (g.tip === 'topla' && o.yol.length === 1 && Math.hypot(o.yol[0][0] - o.x, o.yol[0][1] - o.z) < 2) { o.yol = null; this.vardi(o); continue; }
      while (kal > 0 && o.yol?.length) { const [x, z] = o.yol[0], dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d > .01) o.a = Math.atan2(dx, dz); if (d <= kal) { o.x = x; o.z = z; o.yol.shift(); kal -= d; } else { o.x += dx / d * kal; o.z += dz / d * kal; kal = 0; } } if (o.yol && !o.yol.length) { o.yol = null; this.vardi(o); }
    }
  },
  menzil(h) { return h[0] === 'o' ? 3.7 : MENZIL[this.yerBul(h).t] || 3; },
  kalanYol(o) { if (!o.yol) return 0; let d = 0, x = o.x, z = o.z; for (const p of o.yol) { d += Math.hypot(p[0] - x, p[1] - z); [x, z] = p; } return d / (o.v * (o.yv ?? 1)); },
  yolSure(x, z, v) { const s = this.S.sehir, y = this.h.yol(s.x, s.z, x, z, () => true); if (!y) return 0; let d = 0, a = s.x, b = s.z; for (const p of y) { d += Math.hypot(p[0] - a, p[1] - b); [a, b] = p; } return d / v; },
  vardi(o) {
    const S = this.S, g = o.gorev; if (o.izci) {
      if (g.tip === 'don') { S.ordu.splice(S.ordu.indexOf(o), 1); this.ol('ordu-', o); return; } if (g.tip === 'sis') { this.sisAc(o.x, o.z, 17); if (g.hh) this.koyAl(g.hh); if (!this.sonrakiSis(o)) this.don(o); return; } if (g.tip === 'koy') { o.durum = 'incele'; o.bek = S.t + 4; return; } if (g.tip === 'casus') { this.casusRapor(g.h); this.don(o); return; } this.don(o); return;
    }
    if (g.tip === 'don') { if (o.sahip === 'ben') this.eveVar(o); else this.kaldir(o); } else if (g.tip === 'git') o.durum = 'konak'; else if (g.tip === 'topla') {
      const y = this.yerBul(g.h), t = this.toplayan(g.h); if (!this.kayVar(y)) return this.hedefBitti(o); if (t && t !== o) { if (this.ittifakOf(t.sahip) !== this.ittifakOf(o.sahip) && o.sahip === 'ben') { o.gorev = { tip: 'saldir', h: t.h, sonra: g.h }; o.durum = 'yuru'; return; } return this.hedefBitti(o); } o.durum = 'topla'; o.a = Math.atan2(y.x - o.x, y.z - o.z); if (o.sahip !== 'ben') o.bek = S.t + 80 + R() * 160; this.ol('toplaBasla', o);
    }
  },
  kaldir(o) { const i = this.S.ordu.indexOf(o); if (i >= 0) this.S.ordu.splice(i, 1); this.ol('ordu-', o); },
  eveVar(o) {
    const S = this.S, od = {}; for (const b of o.br) if (!b.d && b.n >= .5) S.br[b.t + b.k] = (S.br[b.t + b.k] || 0) + Math.round(b.n); this.yaraliAl(o.zay); for (const k in o.yuk) { const n = Math.floor(o.yuk[k]); if (n > 0) { od[k] = n; if (k !== 'e') { this.sayac('topla', n); S.istat.topla += n; } } } if (Object.keys(od).length) this.ver(od, true); this.kaldir(o); this.ol('eveVardi', o, od);
  },
  /** zay: {piyade1:[hafif,ağır,ölü]} */
  yaraliAl(zay) { const S = this.S; let kap = this.hastaneKap() - this.yaraliSay() - (S.k.sifa?.n || 0), kay = 0; for (const a in zay) { const [h, g] = zay[a]; if (h >= .5) S.br[a] = (S.br[a] || 0) + Math.round(h); let n = Math.round(g); const al = Math.max(0, Math.min(n, kap)); kap -= al; kay += n - al; if (al) S.yr[a] = (S.yr[a] || 0) + al; } if (kay > 0) this.ol('hastaneDolu', kay); return kay; },

  // ---------- savaş
  savasBasla(o, t) { if (t.sehir && !t.saldiran) t.saldiran = { ad: this.sahipAd(o), n: Math.round(say(o.br)), br: o.br.map(b => ({ t: b.t, k: b.k, n: Math.round(b.n) })), kum: o.kum.map(k => ({ id: k.id, sv: k.sv })) }; o.sav = { t0: this.S.t, h: t.h, ad: this.yerAd(t.h), n0: say(o.br), z0: JSON.parse(JSON.stringify(o.zay || {})), v0: o.verilen || 0, d0: o.dostK || 0, dn: Math.round(say(t.br)), dbr: t.br.map(b => ({ t: b.t, k: b.k, n: Math.round(b.n) })), dk: (t.kum || []).map(k => ({ id: k.id, sv: k.sv })) }; if (o.sahip === 'ben' || t.sahip === 'ben' || t.sehir) this.ol('savasBasla', o, t); if (t.br && t.id && t.sahip === 'ben' && !t.sav) t.sav = { t0: this.S.t, h: o.h, ad: this.yerAd(o.h), n0: say(t.br), z0: JSON.parse(JSON.stringify(t.zay || {})), v0: t.verilen || 0, d0: 0, dn: Math.round(say(o.br)), dbr: o.br.map(b => ({ ...b, n: Math.round(b.n) })), dk: o.kum.map(k => ({ id: k.id, sv: k.sv })), sv: 1 }; },
  savasBirak(o) { if (o.sav) { if (o.sahip === 'ben') this.rapor(o, null); o.sav = null; } o.hedefT = null; },
  rapor(o, zafer, od, ek = {}) {
    const s = o.sav; if (!s) return; const f = [0, 0, 0]; for (const a in o.zay) for (let i = 0; i < 3; i++) f[i] += o.zay[a][i] - (s.z0[a]?.[i] || 0); o.sav = null; if (o.sahip !== 'ben') return; const kes = Math.round((o.verilen || 0) - s.v0); this.S.istat.kesilen += kes; if (zafer) this.S.istat.zafer++; else if (zafer === false) this.S.istat.bozgun++;
    return this.postaKoy({ tur: 'savas', zafer, baslik: s.ad, sure: Math.round(this.S.t - s.t0), n0: Math.round(s.n0), kalan: Math.round(say(o.br)), hafif: Math.max(0, Math.round(f[0])), agir: Math.max(0, Math.round(f[1])), olu: Math.max(0, Math.round(f[2])), dost: Math.round((o.dostK || 0) - s.d0), kes, dn: s.dn, dbr: s.dbr, dk: s.dk, kum: o.kum.map(k => ({ id: k.id, sv: k.sv })), od, savunma: s.sv, x: Math.round(o.x), z: Math.round(o.z), ...ek });
  },
  oran(r, s) { if (r.barbar || s?.barbar || r.sahip === 'barbar' || s?.sahip === 'barbar') return ORAN.barbar; if (r.garnizon) return ORAN.garnizon; if (s?.garnizon) return ORAN.kusatma; return ORAN.acik; },
  dusman(a, b) { const A = a.sahip ? this.ittifakOf(a.sahip) : a.barbar ? -1 : a.itt ?? -1, B = b.sahip ? this.ittifakOf(b.sahip) : b.barbar ? -1 : b.itt ?? -1; return A !== B; },
  savasSaniye() {
    const S = this.S, L = [], sal = new Map();
    for (const o of S.ordu) {
      if (!o.br || o.durum === 'bozgun') continue; const g = o.gorev; if (g.tip !== 'saldir') { if (o.durum === 'savas') { o.durum = g.tip === 'topla' ? 'topla' : 'konak'; } if (o.sahip === 'ben' && o.durum === 'konak') this.savunBak(o); continue; } if (g.h[0] !== 'o' && !this.T.has(g.h)) { // yapıya varana dek savunmayı kurma
        const y = this.yerBul(g.h); if (uz(o, y) > this.menzil(g.h)) { if (y.t === 'kamp' && !this.kampVar(y) || YAPI.includes(y.t) && (this.vo(g.h).o > S.t || (this.vo(g.h).sahip ?? -1) === this.ittifakOf(o.sahip)) || y.ben && S.kalkan > S.t) { this.hedefBitti(o); continue; } if (!o.yol && !this.yolla(o, y.x, y.z)) this.hedefBitti(o); continue; } }
      const t = this.taraf(g.h); if (!t || !this.dusman(o, t) || t.br && say(t.br) < 1) { this.hedefBitti(o); continue; }
      const d = uz(o, t); if (d <= this.menzil(g.h) + (o.durum === 'savas' ? 1.2 : 0)) { if (o.durum !== 'savas') { o.durum = 'savas'; o.yol = null; this.savasBasla(o, t); } o.hedefT = t; o.a = Math.atan2(t.x - o.x, t.z - o.z); L.push(o); if (!sal.has(t)) sal.set(t, []); sal.get(t).push(o); } else { if (o.durum === 'savas') o.durum = 'yuru'; if (g.h[0] === 'o' || !o.yol) { if (!this.yolla(o, t.x, t.z)) this.hedefBitti(o); } }
    }
    for (const [t, q] of sal) { t.son = S.t; if (L.includes(t)) continue; if (t.id && t.durum === 'yuru' && t.gorev.tip !== 'saldir' && t.gorev.tip !== 'topla') { t.hedefT = null; continue; } if (t.id && t.gorev.tip === 'saldir') continue; if (!t.hedefT || !q.includes(t.hedefT)) t.hedefT = q[0]; if (t.id) t.a = Math.atan2(t.hedefT.x - t.x, t.hedefT.z - t.z); L.push(t); }
    if (!L.length) { this.tarafTemizle(); return; }
    const hep = [...new Set([...L, ...sal.keys()])]; this.hileSavas(hep); tur(L, (r, s) => this.oran(r, s), (s, r) => [...S.ordu.filter(o => o.br && o.durum !== 'bozgun' && o !== r && this.dusman(s, o) && uz(o, r) < 7), ...hep.filter(q => !q.id && q !== r && this.dusman(s, q) && uz(q, r) < 7)], (ad, ...v) => this._kapali || this.ol('s:' + ad, ...v));
    const seh = this.T.get(this.benH); if (seh && sal.has(seh)) { const k = S.b.gozcu || 0; if (k) { const o = seh.hedefT; if (o) { let q = k * 1.6; for (const b of o.br) { const d = Math.min(b.n, q); b.n -= d; q -= d; if (q <= 0) break; } } } this.sehirEsle(seh); }
    for (const o of S.ordu) if (o.br) { let y = 0; for (const e of o.etki) { if (e.tip === 'yavas') y += e.k; if (e.tip === 'guclen' && e.ne === 'hiz') y -= e.k; } o.yv = 1 - y / 100; if (!L.includes(o) && o.etki.length) o.etki = o.etki.filter(e => --e.s > 0); }
    for (const t of hep) if (say(t.br) < 1) this.dustu(t, (sal.get(t) || []).filter(o => say(o.br) >= 1)); this.tarafTemizle();
  },
  sehirEsle(t) { const S = this.S; for (const b of t.br) if (!b.d) { const n = Math.round(b.n); if (n > 0) S.br[b.t + b.k] = n; else delete S.br[b.t + b.k]; } },
  tarafTemizle() { const S = this.S; for (const [h, t] of this.T) if (S.t - t.son > 8) { if (t.sehir && t.saldiran) this.sehirBitti(t, true); this.T.delete(h); if (h[0] === 'y' && !t.yapi) continue; const v = this.vo(h); if (v.gar) v.gt = S.t; } },
  savunBak(o) { if (o._sb > this.S.t) return; o._sb = this.S.t + 2; const S = this.S; for (const e of S.ordu) if (e.br && e.durum !== 'bozgun' && this.dusman(o, e) && (e.gorev.h === o.h || uz(o, e) < 15 && e.gorev.tip === 'saldir' && e.gorev.h[0] !== 'o' && (e.gorev.h === this.benH || this.vo(e.gorev.h).sahip === 0))) { o.gorev = { tip: 'saldir', h: e.h, geri: [o.x, o.z] }; o.durum = 'yuru'; if (!this.yolla(o, e.x, e.z)) { o.gorev = { tip: 'git' }; o.durum = 'konak'; } return; } },
  hedefBitti(o) {
    const g = o.gorev; this.savasBirak(o); if (o.sahip === 'ben' && !o.sefer) { if (g.sonra && this.toplaUygun(g.sonra) === true) { const y = this.yerBul(g.sonra); o.gorev = { tip: 'topla', h: g.sonra }; if (this.yolla(o, y.x, y.z)) return; } if (g.geri) { o.gorev = { tip: 'git' }; if (this.yolla(o, ...g.geri)) return; } if (o.kal) { o.gorev = { tip: 'git' }; o.durum = 'konak'; o.yol = null; return; } } this.don(o);
  },
  bozgun(o, kat) { o.durum = 'bozgun'; for (const b of o.br) b.n = 0; if (o.sahip === 'ben') { o.kal = 0; o.yuk = {}; this.rapor(o, false); } o.sav = null; this.ol('bozgun', o, kat); if (o.sahip !== 'ben') { o.bitis = this.S.t; } this.don(o); o.durum = 'bozgun'; this.hizla(o); },
  /** t tarafı düştü; K: ayakta kalan saldıranlar */
  dustu(t, K) {
    const S = this.S, ben = K.find(o => o.sahip === 'ben'), y = t.yer; if (t.id) { // ordu
      const s = S.ordu.filter(o => o.br && o.hedefT === t && say(o.br) >= 1); if (t.sahip === 'barbar' && t.akin) this.sayac('akin'); const b2 = s.find(o => o.sahip === 'ben'); if (b2) { const sv = t.sv || 5, od = { y: Math.round(300 * Math.pow(sv, 1.35)), k: Math.round(300 * Math.pow(sv, 1.35)) }; this.ver(od, true); this.xpVer(b2, kampXp(sv) * .8); this.rapor(b2, true, od); this.sayac('orduYen'); } this.bozgun(t, s[0]); return;
    }
    this.T.delete(t.h); const v = this.vd(t.h);
    if (y.t === 'kamp') {
      const sv = this.kampSv(y); v.o = S.t + 60 + R() * 70; const ev = y.b === 0; if (ev) v.sv = sinir(1, 30, y.yakin ? S.maksKamp + sec([-1, 0, 1, 1]) : S.maksKamp + sec([-3, -2, -1, 0, 1, 1, 2])); if (!ben) { K.forEach(o => this.hedefBitti(o)); return; }
      const od = this.kampOdul(sv); this.ver(od, true); const yeni = sv > S.maksKamp; if (yeni) { S.maksKamp = sv; const b = { e: 10 + sv * 2, hiz5: 1 + (sv / 5 | 0), kitap1: 2, ...(sv % 5 ? {} : { anahtar2: 1, yildiz: 2 }) }; this.ver(b, true); this.ol('ilkKamp', sv, b); } this.sayac('kamp'); this.sayac('kampSv', sv); for (const o of K) if (o.sahip === 'ben') { this.xpVer(o, kampXp(sv)); this.rapor(o, true, od); } this.ol('kampDustu', t.h, sv, od, ben); if (S.itt && R() < .3) this.ittHediye('Barbar ganimeti', { py1: 1, hiz1: 2 });
    } else if (y.t === 'sehir' && y.ben) return this.sehirDustu(t, K);
    else if (y.t === 'sehir') {
      const b = this.bey[y.id]; b.kal = S.t + 3600; v.yan = S.t + 240; v.gar = null; if (ben) { const m = 5200 * Math.pow(1.31, b.sv), kap = this.kapas(ben), od = {}, h = { y: m, k: m, t: m * .45, a: m * .22 }, top = h.y + h.k + h.t + h.a, f = Math.min(1, kap / top); for (const k in h) { od[k] = Math.round(h[k] * f); ben.yuk[k] = (ben.yuk[k] || 0) + od[k]; } this.xpVer(ben, kampXp(b.sv + 4) * 1.5); this.rapor(ben, true, od); S.kin[b.itt] = (S.kin[b.itt] || 0) + 1; this.sayac('fetih'); this.haber(`${S.ad}, ${b.ad} şehrini yağmaladı!`, 'savas', t.h); this.ol('sehirYagma', t.h, od); } else this.haber(`${this.sahipAd(K[0] || {})} ordusu ${b.ad} şehrini yağmaladı.`, 'savas', t.h);
    } else if (y.t === 'kale_b') {
      v.o = S.t + 2400; v.gar = null; if (ben) { const s = y.sv, od = { py2: s, pk2: s, pt2: s - 1, hiz60: s, kitap2: 2 + s * 2, anahtar1: 1 + s, anahtar2: s > 1 ? 1 + (s / 3 | 0) : R() < .5 ? 1 : 0, yildiz: 1 + s, heykel3: s, e: 40 * s, demir: s * 3, kemik: s * 3, deri: s * 3, abanoz: s * 3 }; if (s >= 4) od.heykel4 = s - 3; for (const k in od) if (!od[k]) delete od[k]; this.ver(od, true); this.xpVer(ben, 1500 * s * s); this.rapor(ben, true, od); this.sayac('kale'); this.ol('kaleDustu', t.h, od); this.haber(`${this.ittAd(0).ad} ittifakı ${y.sv}. seviye Barbar Kalesi'ni yıktı!`, 'ittifak', t.h); this.ittHediye('Barbar Kalesi ganimeti', { hiz15: 2, kitap1: 3, py1: 3 }); }
    } else { const k = K[0] ? this.ittifakOf(K[0].sahip) : -1; this.eleGecir(t.h, k); if (ben) { const s = y.sv, od = { e: 150 * s, anahtar2: s, yildiz: 2 * s, hiz60: 2 * s, heykel3: 2 * s }; this.ver(od, true); this.xpVer(ben, 4000 * s); this.rapor(ben, true, od); this.sayac('yapi'); this.sayac('yapi_' + y.t); this.ol('yapiAlindi', t.h, od); } }
    for (const o of K) this.hedefBitti(o);
  },
  eleGecir(h, k) { const S = this.S, v = this.vd(h), y = this.yerBul(h), e = v.sahip ?? -1; if (e === k) return; v.sahip = k; v.gar = null; v.t = S.t; this.T.delete(h); this.kir = true; if (y.t === 'gecit') this._uk = null; if (k >= 0) this.haber(`${this.ittAd(k).ad} ittifakı ${this.yerAd(h)} bölgesini ele geçirdi!`, k === 0 || e === 0 ? 'ittifak' : 'dunya', h); if (e === 0 && S.itt) this.ol('yapiKayip', h, k); this.ol('ele', h, k); if (y.t === 'taht') { if (k === 0) { S.taht = { bit: S.t + 600, son: S.t, d: 0 }; this.ol('tahtBasla'); } else if (S.taht) { S.taht = null; this.ol('tahtKayip'); } } },
  xpVer(o, x) { for (const k of o.kum) { const c = 1 + (o.bonus.xp || 0) / 100 - (this.bonus().xp || 0) / 100; this.kumXp(k.id, x * c); const s = this.S.kum[k.id]; if (s) k.sv = s.sv; } o.xp = (o.xp || 0) + x; },
  // şehir savunması
  sehirBitti(t, zafer) { // hafif yaralılar geri, ağırlar hastaneye
    if (t.bitti) return; t.bitti = 1; this.sehirEsle(t); const z = t.zay || {}, f = [0, 0, 0]; for (const a in z) for (let i = 0; i < 3; i++) f[i] += z[a][i]; this.yaraliAl(z); const s = t.saldiran || {}; for (const k of t.kum) this.kumXp(k.id, 400 * this.S.b.merkez); const od = zafer ? { e: 20 + this.S.b.merkez * 3, hiz15: 1, anahtar1: 1 } : null; if (od) { this.ver(od, true); this.sayac('savun'); }
    this.postaKoy({ tur: 'savas', zafer, savunma: 1, baslik: zafer ? 'Şehir savunuldu' : 'Şehrin yağmalandı', saldiran: s.ad, n0: Math.round(t.n0), kalan: Math.round(say(t.br.filter(b => !b.d))), hafif: Math.round(f[0]), agir: Math.round(f[1]), olu: Math.round(f[2]), kes: Math.round(t.verilen || 0), kum: t.kum.map(k => ({ id: k.id, sv: k.sv })), dbr: s.br, dn: s.n, dk: s.kum, od, kay: t.kay, x: t.x, z: t.z }); this.ol('sehirBitti', zafer, od, t.kay); this.kir = true;
  },
  sehirDustu(t, K) { const S = this.S, p = V.korunan(S.b.depo || 0), kap = K.reduce((a, o) => a + this.kapas(o), 0), kay = {}; let top = 0; for (const k of KAY) { kay[k] = Math.max(0, S.r[k] - p * (k === 'a' ? .4 : 1)) * .12; top += kay[k]; } const f = top ? Math.min(1, kap / top) : 0; for (const k of KAY) { kay[k] = Math.round(kay[k] * f); S.r[k] -= kay[k]; } t.kay = kay; S.yan = S.t + 180; S.kalkan = Math.max(S.kalkan, S.t + 1800); this.sehirBitti(t, false); for (const o of K) this.hedefBitti(o); this.ol('kalkan'); },
  onizle(h, kum, br, sefer) { const S = this.S, t = this.taraf(h); if (!t) return null; kum = kum.filter(Boolean); const L = this.brYaz(br); if (!L.length || !kum.length) return { p: 0, ad: '—', biz: 0, on: say(t.br) }; if (sefer) for (const b of this.ittUye(0)) L.push(...this.aiBr(b.tk, V.yuruyusKap(b.sv) * .5, kademe(b.sv))); const a = { br: L, kum: this.kumYaz(kum), bonus: this.orduBonus(kum), etki: [] }; const p = this.hileSans(tahmin(a, t)); if (!this.S.ordu.some(o => o.gorev.h === h && o.durum === 'savas')) this.T.delete(h); return { p, ad: p > .8 ? 'Çok kolay' : p > .62 ? 'Kolay' : p > .5 ? 'Dengeli' : p > .36 ? 'Zor' : 'Çok zor', biz: brGuc(L), on: Math.round(brGuc(t.br)), n: Math.round(say(t.br)) }; },

  // ---------- her saniye
  dunyaSaniye() {
    const S = this.S; this.savasSaniye();
    for (const o of [...S.ordu]) {
      if (o.sahip === 'ben' && o.durum !== 'topla' && (o.izci || (S.t + o.id | 0) % 2 === 0)) this.sisAc(o.x, o.z, o.izci ? 15 : 9);
      if (o.durum === 'incele' && S.t >= o.bek) { this.koyAl(o.gorev.h); this.don(o); } if (o.durum === 'topla') this.toplaSaniye(o); if (o.sahip !== 'ben' && o.durum === 'bozgun' && S.t - (o.bitis || 0) > 5) this.kaldir(o); if (o.sahip !== 'ben' && o.durum === 'konak') this.don(o); if (o.omur && S.t > o.omur && o.durum !== 'savas') this.kaldir(o);
    }
    if (S.sefer && S.t >= S.sefer.bit) this.seferCik(); if (this._kapali) return; this.aiSaniye(); if (S.taht) this.tahtSaniye(); this._dk = (this._dk || 0) + 1; if (this._dk % 60 === 0) this.dakika();
  },
  toplaSaniye(o) {
    const S = this.S, g = o.gorev, y = this.yerBul(g.h), v = this.vd(g.h); if (v.o && v.o <= S.t || v.m === undefined) { v.m = this.kayMaks(y); delete v.o; } const h = this.toplaHiz(o, y); let q = Math.min(h, v.m); if (o.sahip !== 'ben') { v.m -= q * .35; if (S.t > o.bek) this.don(o); } else { const bos = (this.kapas(o) - this.yukN(o)) / (y.kay === 'e' ? 40 : 1); q = Math.min(q, bos); o.yuk[y.kay] = (o.yuk[y.kay] || 0) + q; v.m -= q; if (q >= bos - .01) { this.ol('toplaBitti', o); this.don(o); } }
    if (v.m <= .5) { v.m = 0; v.o = S.t + 600 + R() * 600; this.ol('kaynakBitti', g.h); if (o.gorev.tip === 'topla') { this.ol('toplaBitti', o); this.don(o); } }
  },
  toplaKalan(o) { const y = this.yerBul(o.gorev.h); if (!y || y.t !== 'kaynak') return 0; return Math.min(this.kayKalan(y), (this.kapas(o) - this.yukN(o)) / (y.kay === 'e' ? 40 : 1)) / this.toplaHiz(o, y); },
  aiOrdu(b, g, n, ek = {}) { const y = this.h.yer[b.id], h = this.yerBul(g.h); const o = this.yeniOrdu({ sahip: 'b' + b.id, med: b.med, sv: b.sv, x: ek.x ?? y.x, z: ek.z ?? y.z, kum: this.aiKum(b.tk + (R() * 9 | 0), b.sv), br: this.aiBr(b.tk + (R() * 99 | 0), n, ek.k || kademe(b.sv)), bonus: this.aiBonus(b.sv), gorev: g, ...ek }); if (!this.yolla(o, h.x, h.z)) { this.S.ordu.pop(); return null; } this.ol('ordu+', o); return o; },
  aiSaniye() {
    const S = this.S, A = S.ordu.filter(o => o.sahip !== 'ben'); if (A.length < 12 && R() < .2) {
      const b = R() < .6 ? sec(S.bey.filter(b => [0, 1, 5].includes(b.itt))) : sec(S.bey); if (A.some(o => o.sahip === 'b' + b.id)) return; const e = this.h.yer[b.id], yak = (t, f) => this.h.yerler.filter(y => y.t === t && y.b === e.b && !y.yakin && f(y)).sort((p, q) => uz(p, e) - uz(q, e)).slice(0, 5), r = R(), n = V.yuruyusKap(b.sv) * (.45 + R() * .3);
      if (r < .62) { const y = sec(yak('kaynak', y => this.kayVar(y) && !this.toplayan('y' + y.id) && !S.ordu.some(o => o.gorev.h === 'y' + y.id))); if (y) this.aiOrdu(b, { tip: 'topla', h: 'y' + y.id }, n); } else if (r < .93) { const y = sec(yak('kamp', y => this.kampVar(y) && !S.ordu.some(o => o.gorev.h === 'y' + y.id))); if (y) this.aiOrdu(b, { tip: 'saldir', h: 'y' + y.id }, Math.max(n, kampN(this.kampSv(y)) * 1.6), { k: Math.max(kademe(b.sv), kampK(this.kampSv(y))) }); }
      else if (S.b.merkez >= 5) { const d = S.bey.filter(q => q.itt !== b.itt && q.kal < S.t && Math.abs((q.itt - b.itt + 6) % 6 - 3) > 1); const q = sec(d); if (q) this.aiOrdu(b, { tip: 'saldir', h: 'y' + q.id }, V.yuruyusKap(b.sv) * 1.5); }
    }
  },
  dakika() {
    const S = this.S, m = S.b.merkez; for (const b of S.bey) { const h = sinir(2, 25, Math.round(m * .95 + b.of)); if (b.sv < h && R() < .3) b.sv++; const v = S.v[b.id]; if (v?.gar && !this.T.has('y' + b.id) && S.t - (v.gt || 0) > 600) v.gar = null; }
    for (const h in S.v) { const v = S.v[h]; if (v.gar && v.sahip !== undefined && !this.T.has(h) && !this.T.has('y' + h) && S.t - (v.gt || 0) > 5400) v.gar = null; }
    // baskın
    if (m >= 6 && S.kalkan < S.t && !S.taht && S.t - S.sonBaskin > (S.baskinAra ||= 2400 + R() * 1800) && !S.ordu.some(o => o.gorev.h === this.benH)) { S.sonBaskin = S.t; S.baskinAra = 3000 + R() * 3000; this.baskinYap(); }
    // toplayana saldırı
    if (m >= 9 && R() < .035) { const o = S.ordu.find(o => o.sahip === 'ben' && o.durum === 'topla' && this.h.bolge(o.x, o.z) !== this.h.bolge(S.sehir.x, S.sehir.z)); if (o) { const b = sec(this.S.bey.filter(b => b.itt !== 0 && b.itt === Math.min(5, this.h.bolge(o.x, o.z)))); if (b && this.aiOrdu(b, { tip: 'saldir', h: o.h }, say(o.br) * (.5 + R() * .5))) this.ol('uyari', `${b.ad} toplayan ordunun üzerine geliyor!`, o.h); } }
    // ittifak yapılarına saldırı
    if (S.itt && !S.taht && R() < .022) { const Y = Object.keys(S.v).filter(k => S.v[k].sahip === 0); if (Y.length) { const k = sec(Y), h = isNaN(k) ? k : 'y' + k, y = this.yerBul(h); if (y.t !== 'taht') this.yapiSaldir(h, .55); } }
    // yapay zekâ ittifakları yapı ele geçirir
    const al = (h, k) => { if ((S.v[h[0] === 'y' ? +h.slice(1) : h]?.sahip ?? -1) === -1) { this.eleGecir(h, k); return true; } }; if (m >= 7 && R() < .05) { const k = 1 + (R() * 5 | 0), s = this.h.yerler.find(y => y.t === 'sunak' && y.b === k); if (s) al('y' + s.id, k); } if (m >= 9 && R() < .04) al('g' + (2 + (R() * 4 | 0)), 1 + (R() * 5 | 0)); if (m >= 13 && R() < .03) { const k = 1 + (R() * 5 | 0); al('g' + (6 + k), k); } if (m >= 18 && R() < .02) { const t = sec(this.h.yerler.filter(y => y.t === 'tapinak' && y.b !== 6)); if (t) al('y' + t.id, 1 + (R() * 5 | 0)); }
  },
  bosNokta(x, z, r0, r1) { const g = this.ulas(); for (let i = 0; i < 80; i++) { const a = R() * 6.283, d = r0 + R() * (r1 - r0), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (X > 5 && Z > 5 && X < BOY - 5 && Z < BOY - 5 && g[(Z / EH | 0) * EN + (X / EH | 0)] && this.h.bos(X, Z, 2)) return { x: X, z: Z }; } return null; },
  baskinYap(guc = .4 + R() * .3, tip) {
    const S = this.S, m = S.b.merkez, p = this.bosNokta(S.sehir.x, S.sehir.z, 75, 115) || this.bosNokta(S.sehir.x, S.sehir.z, 35, 80); if (!p) return; let n = 0; for (const a in S.br) n += S.br[a] * (+a.slice(-1) + 1) / (kademe(m) + 1); n = Math.max(V.yuruyusKap(m) * .3, Math.min(n, V.yuruyusKap(m) * 2.2)) * guc; const b = m >= 9 && tip !== 'barbar' && R() < .4 ? sec(S.bey.filter(b => b.itt !== 0)) : null, g = { tip: 'saldir', h: this.benH };
    const o = b ? this.aiOrdu(b, g, n, { ...p, baskin: 1, ev: p }) : (() => { const o = this.yeniOrdu({ sahip: 'barbar', ad: 'Korgan\'ın Akıncıları', sv: m, ...p, ev: p, kum: [], br: this.aiBr(R() * 1e5 | 0, n * 1.1, kademe(m)), bonus: { saldiri: m, savunma: m }, gorev: g, baskin: 1 }); if (!this.yolla(o, S.sehir.x, S.sehir.z)) { S.ordu.pop(); return null; } this.ol('ordu+', o); return o; })(); if (!o) return; o.omur = S.t + 900; this.ol('baskin', o); return o;
  },
  yapiSaldir(h, c, ek = {}) { const S = this.S, y = this.yerBul(h), t = this.taraf(h), b = sec(S.bey.filter(b => b.itt !== 0)), p = this.bosNokta(y.x, y.z, 35, 70); if (!p || !t || !b) return; const o = this.aiOrdu({ ...b, sv: Math.max(b.sv, y.sv * 5) }, { tip: 'saldir', h }, ek.n || say(t.br) * c, { ...p, ev: p, k: GAR[y.t][y.sv][1] }); if (o) this.ol('uyari', `${b.ad}, ${this.yerAd(h)} üzerine yürüyor!`, h); return o; },
  tahtSaniye() { const S = this.S, T = S.taht, y = this.h.yerler.find(y => y.t === 'taht'), h = 'y' + y.id; if (S.t >= T.bit) { S.taht = null; S.tac = { t: S.t, z: this.simdi() }; this.kir = true; this.haber(`${S.ad} Cihan Tahtı'na oturdu! Yeni Cihangir ilan edildi!`, 'taht', h); this.ver({ e: 5000, heykel4: 20, anahtar2: 20, yildiz: 40 }, true); this.ol('cihangir'); return; } if (S.t - T.son > 70) { T.son = S.t; T.d++; this.yapiSaldir(h, 1, { n: 8000 + T.d * 2200 }); } },
  // ---------- göç
  tasin(x, z) { const S = this.S; if (!S.es.isinlan) return hata('Göç Fermanı gerekiyor.'); if (S.ordu.some(o => o.sahip === 'ben') || S.sefer) return hata('Önce tüm orduların eve dönmeli.'); if (!this.ulasir(x, z) || !this.h.bos(x, z, 8.5) || this.h.yerler.some(y => !y.ben && Math.hypot(y.x - x, y.z - z) < y.R + 8.5) || this.h.gecitler.some(p => Math.hypot(p.x - x, p.z - z) < 18)) return hata('Buraya şehir kurulamaz. Daha geniş bir düzlük seç.'); this.esyaDus('isinlan'); S.sehir = { x, z }; this.ben.x = x; this.ben.z = z; this.ben.b = this.h.bolge(x, z); this.h.duz(x, z, 8.5); this._uk = null; this.sisAc(x, z, 30); this.ol('tasindi'); return true; },
  // ---------- uzun çevrimdışı
  orduHizliDon(sn) { const S = this.S; for (const o of [...S.ordu]) { if (o.sahip !== 'ben') { this.kaldir(o); continue; } if (o.izci) { this.kaldir(o); continue; } let t = 0; if (o.durum === 'topla') { const y = this.yerBul(o.gorev.h), v = this.vd(o.gorev.h); t = this.toplaKalan(o); const h = this.toplaHiz(o, y); const q = Math.min(sn, t) * h; o.yuk[y.kay] = (o.yuk[y.kay] || 0) + q; v.m = (v.m ?? this.kayMaks(y)) - q; if (v.m < 1) { v.m = 0; v.o = S.t + 300; } if (t < sn) this.don(o); else continue; } if (o.gorev.tip === 'don' && t + this.kalanYol(o) < sn) this.eveVar(o); else if (o.gorev.tip !== 'don' && o.durum !== 'konak') { this.savasBirak(o); this.don(o); if (this.kalanYol(o) < sn) this.eveVar(o); } } },
  dunyaUzun(sn) { const S = this.S; for (const b of S.bey) { const h = sinir(2, 25, Math.round(S.b.merkez * .95 + b.of)); b.sv = Math.min(h, b.sv + Math.round(sn / 1500)); } S.sonBaskin = S.t - 900; if (S.taht) S.taht = { ...S.taht, bit: S.t + 300 }; this.T.clear(); },
};
