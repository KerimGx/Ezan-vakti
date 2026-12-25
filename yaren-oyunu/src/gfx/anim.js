// Hareket çekirdeği: her kare bütün kemiklerin duruşunu hesaplar, tek seferde yazar.
// Yürüyüşler insan.js ve yaratik.js'te, duruşlar poz.js ve durus.js'te, bir kerelik hareketler eylem.js'te, bekleme huyları huy.js'te
import { POZ } from './poz.js';
import { bagla, r, mv, sc, oku, S, C, PI, P2, cl, ease, ss } from './kemik.js';
import { insanKur, insanAdim, insanYuru, insanDur, kumas, fener } from './insan.js';
import { yaratikKur, yaratikAdim, yaratik } from './yaratik.js';
import { ACT, eylem, savasDur } from './eylem.js';
import { g, sifirla, govde } from './govde.js';
import { jest, jestBas, jestKur, agizBul, anaDuygu } from './jest.js';
import { BEKLE, SURE, SAKALLI, huy } from './huy.js';
export const HANIM = /^(hero[24]|hanim|hacK|mkzehra|beste|gokce|nurana|yr_\w+_k$|\w+li_k$|\w+ci_k$)/;
export { ACT };
/** geçiş süresi: darbe hızlı, duruşlar yavaş */
const GEC = { hurt: 0.05, attack: 0.08, dodge: 0.05, guard: 0.08, faint: 0.12, spawn: 0 },
  YOK = {};
const YURUR = /^(quad|hop|biped|bird|human)$/;
export class Animator {
  constructor(a) {
    const n = a.bones.length,
      insan = (a.meta.plan || 'quad') === 'human';
    this.a = a;
    this.t = Math.random() * 20;
    this.speed = 0;
    this.act = null;
    this.at = 0;
    this.blink = 1 + Math.random() * 3;
    this.plan = a.meta.plan || 'quad';
    this.phase = 0;
    this.mood = null;
    this.sleep = false;
    this.talking = 0;
    this.lookY = 0;
    this.lookX = 0;
    this.hold = null;
    this.k = 1;
    this.names = a.bones.map(b => b.name);
    this.tails = this.names.filter(n => /^tail\d/.test(n));
    this.ears = this.names.filter(n => /^ear[LR]$/.test(n));
    this.seed = Math.random() * 9;
    /** hanımlar rükünleri kendi duruşlarıyla kılar */
    this.kadin = HANIM.test(a.modelName || '');
    /** otur: 1 olunca dört ayaklı çöker. pose: 'kiyam', 'ruku'... (poz.js). selam: başın sağa sola dönüşü. bekle: beklerken kendi kendine kıpırdasın mı */
    this.otur = 0;
    this.ot = 0;
    this.pose = null;
    this.selam = 0;
    this.sl = 0;
    this.bekle = true;
    this.bt = 3 + Math.random() * 6;
    this.act2 = null;
    this.a2 = 0;
    this.ek = YOK;
    /** savas: savaş duruşu. yara: ağır yaralı (0 ya da 1) */
    this.savas = this.yara = 0;
    this.sv = this.yr = 0;
    /** jest: süren konuşma (jestKur), jt: başlayalı geçen süre */
    this.jest = null;
    this.jt = this.yum = 0;
    this.boy = 1;
    // kemik dizileri: K o kare, K0 dinlenme, prev son yazılan, off eriyen geçiş farkı
    this.ix = Object.create(null);
    this.K0 = new Float32Array(n * 9);
    a.bones.forEach((b, i) => {
      this.ix[b.name] = i * 9;
      this.K0.set([0, 0, 0, b.position.x, b.position.y, b.position.z, 1, 1, 1], i * 9);
    });
    this.K = new Float32Array(this.K0);
    this.prev = new Float32Array(this.K0);
    this.off = new Float32Array(n * 9);
    this.bk = 0;
    this.bd = 0.2;
    this.no = 0;
    this.kNo = this.kHold = this.kPoz = this.kUyku = null;
    this.hazir = false;
    // ölçülen gerçek hız (model boyuna göre m/sn), dönüş hızı, yokuş; yaylar
    this.v = 0;
    this.yon = 1;
    this.turn = 0;
    this.egim = 0;
    this.dn = 0;
    this.yw = 0;
    this.px = this.py = this.pz = this.ry0 = NaN;
    this.sp0 = 0;
    this.yl = this.ylv = this.pl = this.plv = this.dl = this.dlv = this.fs = this.fsv = this.ku = 0;
    this.ky0 = 0;
    /** seyrek: uzaktakiler kaç karede bir hesaplansın */
    this.seyrek = 1;
    this.sn = (Math.random() * 6) | 0;
    this.bdt = 0;
    /** zemin(x, z): verilirse dururken iki ayak ayrı yüksekliğe basar */
    this.zemin = null;
    this.REF = insan ? 5 : 4.6;
    if (insan) insanKur(this, a.ent);
    else yaratikKur(this, a.ent);
    /** bakY: yareninin ya da arkadaşının kahramana göre yönü (varsa beklerken ona bakar) */
    this.bakY = null;
    /** usur: soğuk yerde arada bir titrer */
    this.usur = 0;
    this.huylar = BEKLE[insan ? this.stil : this.plan];
    if (insan) {
      if (this.ix.lamp !== undefined) this.huylar = [...this.huylar, 'fener', 'yaren', 'yaren', 'fener'];
      if (SAKALLI.test(a.modelName)) this.huylar = [...this.huylar, 'sakal', 'sakal'];
    }
  }
  /** bir kerelik hareket. o: hareketin ayarı (attack: {tur}, hurt: {g}, guard: {tam}, dodge: {yon}) */
  play(n, cb, o) {
    this.act = n;
    this.ek = o || YOK;
    this.at = 0;
    this.cb = cb;
    this.dur = ACT[n] || SURE[n] || 1;
    this.no++;
    this.act2 = null;
    this.bt = 5 + Math.random() * 6;
  }
  /** gerçek hız, dönüş ve yokuş ölçülür: adım boyu buna göre ayarlanınca ayak yerde kaymaz */
  olc(dt) {
    const a = this.a,
      p = a.position,
      ry = a.rotation.y,
      k = a.scale.x || 1;
    let d = ry - this.ry0,
      dx = p.x - this.px,
      dz = p.z - this.pz,
      dy = p.y - this.py;
    this.ry0 = ry;
    this.px = p.x;
    this.py = p.y;
    this.pz = p.z;
    if (!(d === d && dx === dx && dt > 0)) return;
    d %= P2;
    if (d > PI) d -= P2;
    if (d < -PI) d += P2;
    // ani yön değişikliği (yerleştirme) dönme sayılmaz
    const w = Math.abs(d) > 1.2 ? 0 : cl(d / dt, -9, 9);
    this.turn += (w - this.turn) * (1 - Math.exp(-9 * dt));
    let m = Math.hypot(dx, dz),
      v = 0,
      egim = 0;
    if (m > 1.5 + 12 * dt) m = 0;
    if (this.speed > 0.02) {
      v = m / dt / k;
      if (v < 0.06) v = Math.abs(this.turn) > 0.5 && this.speed < 0.45 ? 0 : this.speed * this.REF;
      else {
        egim = cl(dy / m, -0.9, 0.9);
        const y = (dx * S(ry) + dz * C(ry)) / m;
        this.yon = y < -0.35 ? -1 : 1;
      }
    }
    const e = 1 - Math.exp(-(v > this.v ? 14 : 11) * dt);
    this.v += (v - this.v) * e;
    this.egim += (egim - this.egim) * (1 - Math.exp(-8 * dt));
    // yerinde dönerken küçük adımlar
    const don = v < 0.06 && Math.abs(this.turn) > (this.dn ? 0.35 : 0.75) && YURUR.test(this.plan) && !this.act && this.bekle;
    if (don) this.dn = 1;
    else if (this.yw < 0.15 || v > 0.06) this.dn = 0;
    const g = v > 0.06 || don ? 1 : 0;
    this.yw += cl(g - this.yw, -dt * 4.6, dt * 8);
  }
  /** hareketten doğan gecikme: kuyruk, saç, pelerin, kulak ve fener geriden gelir */
  savrul(dt) {
    const n = Math.max(1, Math.ceil(dt / 0.02 - 0.01)),
      h = Math.min(dt, 0.12) / n,
      sp = this.v / this.REF,
      acc = dt > 0 ? cl((sp - this.sp0) / dt, -6, 6) : 0;
    this.sp0 = sp;
    this.ku += (cl(sp * 0.92) - this.ku) * (1 - Math.exp(-4.5 * dt));
    for (let i = 0; i < n; i++) {
      this.ylv += ((-this.turn * 0.11 - this.yl) * 90 - this.ylv * 9) * h;
      this.yl = cl(this.yl + this.ylv * h, -1, 1);
      this.plv += ((acc * 0.07 - this.pl) * 80 - this.plv * 9) * h;
      this.pl = cl(this.pl + this.plv * h, -0.7, 0.7);
      // düşey: gövde yükselirken sarkanlar aşağıda kalır
      this.dlv += ((this.dy0 || 0) * 0.16 - this.dl) * 150 * h - this.dlv * 11 * h;
      this.dl = cl(this.dl + this.dlv * h, -0.6, 0.6);
      this.fsv += ((acc * -0.06 - this.fs) * 55 - this.fsv * 3.2) * h;
      this.fs = cl(this.fs + this.fsv * h, -0.8, 0.8);
    }
  }
  update(dt) {
    this.t += dt;
    if (this.seyrek > 1 && !this.act && ++this.sn % this.seyrek) {
      this.bdt += dt;
      return;
    }
    if (this.bdt) {
      dt += this.bdt;
      this.bdt = 0;
    }
    const a = this.a,
      P = this.plan,
      insan = P === 'human',
      K = this.K;
    K.set(this.K0);
    bagla(K, this.ix);
    this.olc(dt);
    this.savrul(dt);
    const t = this.t + this.seed,
      v = this.v,
      w = ease(this.yw),
      sp = this.speed,
      br = S(t * 2.1),
      poz = insan && this.pose ? (this.kadin && POZ['k_' + this.pose]) || POZ[this.pose] : null,
      tam = poz && !poz.ust;
    if (this.yw > 0) this.phase += (insan ? insanAdim(this, v) * PI : yaratikAdim(this, v)) * dt * this.yon * (this.yw > 0.3 ? 1 : this.yw * 3.3);
    this.ot += ((this.otur && (P === 'quad' || P === 'hop') && this.yw < 0.1 && !this.act ? 1 : 0) - this.ot) * (1 - Math.exp(-5 * dt));
    this.sl += (this.selam - this.sl) * (1 - Math.exp(-4.5 * dt));
    // --- soluk ve bakış ---
    if (!tam) {
      sc('chest', 1 + br * 0.014, 1 + br * 0.02, 1 + br * 0.014);
      r('head', S(t * 1.05) * 0.03 + br * 0.012 + this.lookX, S(t * 0.47) * 0.09 + this.lookY, S(t * 0.73) * 0.025);
    } else r('head', this.lookX, this.lookY);
    if (!insan) this.kulakKuyruk(t, w);
    // --- yürüyüş ve duruş ---
    if (insan) {
      if (tam) {
        poz(r, mv, sc, t, this);
        r('head', 0, this.sl * 1.15);
        r('hairB', S(t * 1.6) * 0.03);
        if (poz.fener) fener(this, t);
        else sc('lamp', 0.01, 0.01, 0.01);
      } else {
        const kw = poz ? 0 : 1;
        if (w < 0.999) insanDur(this, 1 - w, kw, t, dt);
        if (w > 0.001) insanYuru(this, w, kw, t);
        kumas(this, t, w);
        if (poz) poz(r, mv, sc, t, this);
        else this.tut(t, w);
        if ((poz && !poz.fener) || this.hold === 'olta') sc('lamp', 0.01, 0.01, 0.01);
        else fener(this, t);
      }
    } else {
      yaratik(this, w, t, dt);
      if (this.ot > 0.004) this.cok(this.ot, t);
    }
    // --- beklerken küçük huylar ---
    sifirla();
    const L = this.huylar;
    if (L && this.bekle && !poz && !this.act && !this.sleep && this.yw < 0.1 && sp < 0.03 && !this.hold && this.talking <= 0 && !this.jest && this.ot < 0.1) {
      if (this.act2) {
        this.a2 += dt;
        const q = this.a2 / SURE[this.act2];
        if (q >= 1) {
          this.act2 = null;
          this.bt = 4 + Math.random() * 7;
        } else huy(this, this.act2, q, this.a2);
      } else if ((this.bt -= dt) < 0) {
        // aynı huy art arda gelmez
        let i = (Math.random() * L.length) | 0;
        if (L[i] === this.sonHuy) i = (i + 1) % L.length;
        this.act2 = this.sonHuy = L[i];
        if (this.act2 === 'yaren' && this.bakY == null) this.act2 = 'look';
        if (this.usur && Math.random() < 0.45) this.act2 = 'titre';
        this.a2 = 0;
      }
    } else if (this.act2) {
      this.act2 = null;
      this.no++;
      this.bt = 3 + Math.random() * 5;
    }
    if (this.jest || this.talking > 0) this.konus(dt, w, tam ? 1 : poz ? 1 : 0);
    // --- savaş duruşu ve bir kerelik hareketler: önce gövde diline yazılır, sonra iskelete uygulanır ---
    const e6 = 1 - Math.exp(-6 * dt);
    this.sv += ((this.savas && !this.sleep && this.yw < 0.1 && !poz ? 1 : 0) - this.sv) * e6;
    this.yr += (this.yara - this.yr) * e6;
    if (this.sv > 0.01) savasDur(this, t, this.sv * (this.act ? 0.25 : 1), this.yr);
    if (this.act) {
      this.at += dt;
      const n = this.act;
      this.boy = 1;
      eylem(this, n, cl(this.at / this.dur), this.at, this.ek);
      if (this.boy !== 1) sc('root', this.boy, this.boy, this.boy);
      if (this.at >= this.dur) {
        const cb = this.cb;
        this.cb = null;
        if (n === 'faint') this.at = this.dur;
        else {
          this.act = null;
          this.no++;
        }
        if (cb) this.son = cb;
      }
    }
    if (this.sleep) this.uyu(t, dt);
    else this.uy = 0;
    if (g.var) govde(this);
    this.yuz(dt, poz, t);
    // sarkan parçalar için gövdenin düşey hızı (bir sonraki kare kullanır)
    const y = oku('root', 4);
    this.dy0 = dt > 0 && this.hazir ? cl((y - this.ky0) / dt, -3, 3) : 0;
    this.ky0 = y;
    this.gecis(dt);
    this.yaz();
    if (this.son) {
      const f = this.son;
      this.son = null;
      f();
    }
  }
  /** uyku: yere çöker, başını indirir, derin derin soluklanır */
  uyu(t, dt) {
    this.uy += ((this.act ? 0 : 1) - this.uy) * (1 - Math.exp(-4 * dt));
    const k = this.uy,
      b = S(t * 1.15),
      bc = (this.BL || 0.2) / (0.55 + this.uzun * 0.45);
    g.var = 1;
    g.bas += (0.42 + b * 0.035) * k;
    g.bz += 0.16 * k;
    g.gog += (0.03 + b * 0.035) * k;
    g.kulak -= 0.35 * k;
    if (this.plan === 'human') return;
    if (this.L.length) {
      g.y -= bc * 0.66 * k;
      g.pit += 0.06 * k;
    } else g.y -= 0.05 * k;
    g.ez += (0.14 + b * 0.05) * k;
    g.kan -= 0.15 * k;
    g.kuyS += 0.5 * k;
    g.goz = 2;
  }
  /** kulak ve kuyruk gövdeyi geriden izler */
  kulakKuyruk(t, w) {
    const ku = this.ku,
      pl = this.pl,
      yl = this.yl,
      dl = this.dl,
      tw = Math.max(0, S(t * 0.9 + 1) - 0.93) * 14;
    for (let i = 0; i < this.ears.length; i++) {
      const e = this.ears[i],
        s = e === 'earL' ? 1 : -1;
      r(e, S(t * 2.1 + i) * 0.03 - ku * 0.38 + pl * 0.5 - dl * 0.7, yl * 0.25, s * (S(t * 1.7) * 0.05 + (i ? tw : 0) * S(t * 34) * 0.16 + dl * 0.35) + yl * 0.3);
    }
    r('earL2', pl * 0.4 - dl * 0.9 - ku * 0.2, 0, S(t * 2.6) * 0.13 + yl * 0.3);
    r('earR2', pl * 0.4 - dl * 0.9 - ku * 0.2, 0, S(t * 2.6 + 0.7) * 0.13 + yl * 0.3);
    for (let i = 0; i < this.tails.length; i++)
      r(
        this.tails[i],
        S(t * 1.6 - i * 0.55) * 0.055 + w * 0.03 - pl * (0.25 + i * 0.12) + dl * (0.45 + i * 0.12),
        S(t * (2.3 + ku * 4) - i * 0.6) * (0.11 + w * 0.09) + yl * (0.4 + i * 0.22),
        0,
      );
  }
  /** elde tutulan: fener ya da olta */
  tut(t, w) {
    if (this.hold === 'lamp') {
      const s = S(this.phase + 0.25);
      r('armR', -oku('armR') * 0.85 - 0.95 + s * 0.06 * w, -oku('armR', 1), -oku('armR', 2) * 0.6 + 0.12);
      r('armR2', -oku('armR2') - 0.42 - this.ku * 0.25);
    } else if (this.hold === 'olta') {
      const g = this.gerili || 0;
      r('armR', -1.02 - g * 0.3 + S(t * 2) * 0.02, 0, 0.3);
      r('armR2', -0.35 - g * 0.25);
      r('armL', -1.0 - g * 0.35 + S(t * 2) * 0.02, 0, -0.45);
      r('armL2', -0.46 - g * 0.2, 0, -0.3);
      r('chest', -0.2 * g + S(t * 9) * 0.02 * g);
      r('head', 0.1 * g);
      r('hips', -0.05 * g);
    }
  }
  /** konuşur: jestler ve ağız metinden çıkar. duygu: elle seçim ('gul' ya da 'sas,gul'); sure: ağzın oynayacağı süre. En belirgin duyguyu döndürür */
  soyle(metin, duygu, sure) {
    const J = (this.jest = jestKur(metin, duygu, sure));
    this.jt = 0;
    this.talking = J.K;
    this.jestGec();
    return anaDuygu(J);
  }
  /** söylenene karşılık verir (gec: kaç saniye sonra). Konuşan ya da bir iş yapan karışmaz */
  tepki(d, gec = 0.3, sure = 1.5) {
    if (this.act || (this.jest && this.talking > 0) || this.sleep) return;
    this.jest = { L: [{ d, a: gec, b: gec + sure, v: 0 }], T: gec + sure, K: 0, M: '', i: 0 };
    this.jt = 0;
  }
  /** sözü biter: eller yavaşça iner */
  sus() {
    this.talking = 0;
    if (this.jest) {
      this.jest.K = 0;
      this.jest.T = Math.min(this.jest.T, this.jt + 0.5);
    }
  }
  jestGec() {
    this.no++;
    this.yum = 0.26;
  }
  /** sıradaki jest: birinden ötekine yumuşak geçer */
  konus(dt, w, poz) {
    const J = this.jest;
    if (!J) {
      // yalnız talking verilmişse sade anlatım
      if (this.talking > 0 && !this.act) this.soyle('', 'anlat', this.talking);
      return;
    }
    const u = (this.jt += dt);
    if (u >= J.T + 0.35 || this.act) {
      this.jest = null;
      return;
    }
    while (J.i < J.L.length - 1 && u >= J.L[J.i + 1].a) {
      J.i++;
      this.jestGec();
    }
    const q = J.L[J.i],
      s = u - q.a;
    if (s < 0) return;
    const k = (J.i ? 1 : ss(0, 0.24, s)) * (1 - ss(J.T - 0.15, J.T + 0.35, u)) * (1 - w * 0.6);
    // oturan ya da bir iş yapan yalnız başı ve yüzüyle konuşur
    if (poz) jestBas(this, q.d, s, k);
    else jest(this, q.d, s, q.b - q.a, k, q.v);
  }
  yuz(dt, poz) {
    let eye = g.goz,
      mo = g.agiz;
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = Math.random() < 0.18 ? 0.12 : 1.6 + Math.random() * 3.6;
    if (poz && poz.goz != null && eye === null) eye = poz.goz;
    if (eye === null) eye = this.sleep ? 2 : this.mood === 'happy' ? 3 : this.mood === 'hurt' ? 1 : this.blink < 0 ? 2 : 0;
    if (mo === null) {
      mo = this.mood === 'happy' ? 3 : this.mood === 'hurt' ? 2 : 0;
      if (this.talking > 0) {
        this.talking -= dt;
        mo = this.jest ? agizBul(this.jest, this.jt) : S(this.t * 19) > 0 ? 3 : 0;
      }
    }
    this.a.setFace(eye, mo);
  }
  /** dört ayaklı oturuşu: arka ayaklar kıvrılır, ön ayaklar dik kalır */
  cok(k, t) {
    const R = this.a.rest,
      bl = R.legBL,
      fl = R.legFL;
    if (!bl || !fl) return;
    const A = 0.5 * k,
      zz = Math.abs((R.chest?.z || 0) + fl.z),
      H = R.hips?.y || 0.35;
    mv('root', 0, -Math.min(H * 0.34, S(A) * zz + H * 0.06 * k), 0);
    r('hips', -A);
    r('legFL', A);
    r('legFR', A);
    r('legBL', A - 1.25 * k);
    r('legBR', A - 1.25 * k);
    r('legBL2', 1.5 * k);
    r('legBR2', 1.5 * k);
    r('head', A * 0.75);
    for (let i = 0; i < this.tails.length; i++) r(this.tails[i], 0.16 * k, S(t * 3.1 - i * 0.5) * 0.12 * k);
  }
  /** duruş değişince eski duruşla fark saklanır, kısa sürede erir: hiçbir geçiş sıçramaz */
  gecis(dt) {
    const K = this.K,
      p = this.prev,
      o = this.off,
      n = K.length;
    if (this.no !== this.kNo || this.hold !== this.kHold || this.sleep !== this.kUyku || this.pose !== this.kPoz) {
      this.bd = this.pose !== this.kPoz ? 0.42 : this.act ? (GEC[this.act] ?? 0.16) : this.yum || 0.2;
      this.yum = 0;
      this.kNo = this.no;
      this.kHold = this.hold;
      this.kUyku = this.sleep;
      this.kPoz = this.pose;
      if (this.hazir && this.bd > 0) {
        this.bk = 1;
        for (let i = 0; i < n; i++) o[i] = p[i] - K[i];
      } else this.bk = 0;
      if (this.bk) this.bk = 1 - Math.min(0.5, dt / this.bd) + dt / this.bd;
    }
    if (this.bk > 0) {
      this.bk -= dt / this.bd;
      if (this.bk > 0) {
        const w = ease(this.bk);
        for (let i = 0; i < n; i++) K[i] += o[i] * w;
      }
    }
  }
  /** diziyi iskelete yazar: yalnız değişen kemikler, kemik başına bir kez */
  yaz() {
    const K = this.K,
      p = this.prev,
      L = this.a.bones;
    for (let i = 0, k = 0; i < L.length; i++, k += 9) {
      const b = L[i];
      if (K[k] !== p[k] || K[k + 1] !== p[k + 1] || K[k + 2] !== p[k + 2]) b.rotation.set(K[k], K[k + 1], K[k + 2]);
      if (K[k + 3] !== p[k + 3] || K[k + 4] !== p[k + 4] || K[k + 5] !== p[k + 5]) b.position.set(K[k + 3], K[k + 4], K[k + 5]);
      if (K[k + 6] !== p[k + 6] || K[k + 7] !== p[k + 7] || K[k + 8] !== p[k + 8]) b.scale.set(K[k + 6], K[k + 7], K[k + 8]);
    }
    p.set(K);
    this.yazN = (this.yazN || 0) + 1;
    this.hazir = true;
  }
}
