// Kaf Dağı · Hatırlama Merdiveni: göğe asılı basamaklar yalnız hatırlayana yol verir. Her bölüm önceki fenerlerden bir parça taşır:
// ovanın rüzgârı, peri ezgisi, kalenin gölge gözü ve en sonunda oyuncunun kendi yolculuğu. Yanlış basamak silinir
import * as THREE from 'three';
import { ucanTas } from '../../world/yeni/masal.js';
import { icon } from '../../ui/dom.js';
import { ART, T as RENKLER } from '../../ui/map.js';
import { IN } from '../../ui/hud.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
/** bölümlerin basamak sayısı, başladıkları sahanlık ve bütün merdiven */
const SAY = [7, 6, 7, 7],
  SAH = [0, 8, 15, 23],
  SON = 31,
  ADIM = 60.1 / 31;
/** yolculuğun sırası: önce sönen yedi fener */
const YOL = ['ova', 'teras', 'vadi', 'magara', 'doruk', 'kale', 'koy'],
  AD = {
    ova: 'Gelincik Ovası',
    teras: 'Ak Teraslar',
    vadi: 'Peri Vadisi',
    magara: 'Kristal Mağara',
    doruk: 'Ak Doruk',
    kale: 'Sis Kalesi',
    koy: 'Çınaraltı',
    liman: 'Yakamoz Limanı',
    orman: 'Fısıltı Ormanı',
  };
const EZGI = [
    ['koz', '#ef6a5a'],
    ['yildiz', '#f0b53a'],
    ['yaprak', '#55b56a'],
    ['su', '#4f9fe0'],
  ],
  SIMGE = ['simsek', 'buz', 'kilit', 'kitap', 'fener', 'pusula', 'nota', 'boncuk', 'pati', 'kalkan'],
  SRENK = ['#8f6ac8', '#4f9fe0', '#c98a3a', '#55a57a', '#e07a5a', '#5a86c8', '#c86a9a', '#3aa0a0', '#a5764a', '#7a8a5a'];
const ortaX = z => 5.6 * Math.exp(-(((z - 5) / 9) ** 2));
/** g. sıranın k. basamağı (k: -1 sol, 0 orta, 1 sağ) */
const yerG = (W, g, k = 0) => {
  const z = 28.5 - g * ADIM,
    x = ortaX(z),
    e = ortaX(z - 0.5) - ortaX(z + 0.5),
    L = hyp(e, 1);
  if (g >= SON) return [0, W.height(0, -31.6), -31.6];
  // ileri (e,-1)/L; sağ (1,e)/L
  return [x + (k * 2.6) / L, 3.7 + (g / SON) * 12.4, z + (k * 2.6 * e) / L];
};
const yonG = g => {
  const z = 28.5 - g * ADIM;
  return Math.atan2(ortaX(z - 0.5) - ortaX(z + 0.5), -1);
};
// ---- basamak işaretleri: tuvale çizilen yuvarlak levhalar ----
let DOKU = new Map();
const levha = (ad, c, svg, yazi) => {
  if (DOKU.has(ad)) return DOKU.get(ad);
  const el = document.createElement('canvas');
  el.width = 192;
  el.height = yazi ? 240 : 192;
  const g = el.getContext('2d'),
    t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = THREE.LinearFilter;
  const ciz = im => {
    g.clearRect(0, 0, el.width, el.height);
    g.fillStyle = '#fff6e0';
    g.beginPath();
    g.arc(96, 96, 92, 0, 7);
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    g.arc(96, 96, 80, 0, 7);
    g.fill();
    if (im) {
      g.save();
      g.clip();
      yazi ? g.drawImage(im, 14, 26, 164, 164) : g.drawImage(im, 44, 44, 104, 104);
      g.restore();
    }
    if (yazi) {
      g.font = '800 30px Nunito, sans-serif';
      const w = Math.min(188, g.measureText(yazi).width + 22);
      g.fillStyle = '#fff6e0';
      g.fillRect(96 - w / 2, 186, w, 44);
      g.fillStyle = '#3b2f55';
      g.textAlign = 'center';
      g.fillText(yazi, 96, 219, 182);
    }
    t.needsUpdate = true;
  };
  ciz();
  const im = new Image();
  im.onload = () => ciz(im);
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  DOKU.set(ad, t);
  return t;
};
const simgeSvg = n =>
  icon(n)
    .innerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="104" height="104" ')
    .replace(/currentColor/g, '#fffaf0');
const doku = (tur, i) => {
  if (tur === 'e') return levha('e' + i, EZGI[i][1], simgeSvg(EZGI[i][0]));
  if (tur === 's') return levha('s' + i, SRENK[i], simgeSvg(SIMGE[i]));
  return levha('y' + i, RENKLER[i][0], `<svg xmlns="http://www.w3.org/2000/svg" width="164" height="164" viewBox="-76 -80 152 152">${ART[i]}</svg>`, AD[i]);
};
const gozDoku = () => {
  if (DOKU.has('goz')) return DOKU.get('goz');
  const el = document.createElement('canvas');
  el.width = 256;
  el.height = 128;
  const g = el.getContext('2d');
  g.translate(128, 64);
  const goz = (a, b, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-a, 0);
    g.quadraticCurveTo(0, -b, a, 0);
    g.quadraticCurveTo(0, b, -a, 0);
    g.fill();
  };
  goz(126, 124, 'rgba(60,30,100,0.55)');
  goz(112, 104, '#2a1746');
  goz(100, 90, '#e8d0ff');
  const r = g.createRadialGradient(0, 0, 4, 0, 0, 42);
  r.addColorStop(0, '#ffd15c');
  r.addColorStop(0.6, '#c04fd0');
  r.addColorStop(1, '#4a2080');
  g.fillStyle = r;
  g.beginPath();
  g.arc(0, 0, 40, 0, 7);
  g.fill();
  g.fillStyle = '#1a0c30';
  g.beginPath();
  g.ellipse(0, 0, 9, 34, 0, 0, 7);
  g.fill();
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  DOKU.set('goz', t);
  return t;
};
sinavEkle('f_kaf', {
  z: 'kaf',
  ad: 'Hatırlama Merdiveni',
  ic: 'kitap',
  ara: 4,
  sure: 130,
  hata: 2,
  canAd: 'Hatıra',
  canIc: 'yildiz',
  soz: [
    'Bu merdiven taştan değil, hatıradan yapıldı. Basamakları ancak hatırlayanı taşır.',
    'Rüzgârı, ezgiyi, gölgenin gözünü tanıyorsun. En sonunda sana kendi yolunu soracak. Unutma, yeter.',
  ],
  nasil: [
    ['yildiz', 'Yıldız önce doğru yolu gösterir. İzle ve aklında tut.'],
    ['yukari', 'Çubukla sol, orta ya da sağ basamağı seç, ATLA düğmesine dokun.'],
    ['kalkan', 'Rüzgârda düğmeyi basılı tut. Gölge gözü açılınca hiç kıpırdama.'],
  ],
  yar: { el: ['isik', 'golge', 'hayalet'], iyi: 'duraksarsan bölüm başına iki kez doğru basamağı fısıldar' },
  sonuk: 'Hatıra bulandı...',
  basari: 'Hepsini hatırladın!',
  kur(E) {
    const d = E.d;
    d.B = [];
    if (!E.hizli) {
      d.sah = [...SAH].map(g => {
        const [x, y, z] = yerG(E.W, g);
        return E.esya(ucanTas(g % 3), x, z, { y: y - 0.02, s: 1.75, ry: g });
      });
      d.yl = E.parilti('#ffe9a0', 1.5, 0, -50, 0);
      d.ha = E.halka(1, '#ffe08a', { a: 0.9, w: 0.17, n: 28 });
      d.rz = E.ruzgar(34, '#f0fff8');
      const sp = m => {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: m, transparent: true, depthWrite: false, fog: false }));
        s.renderOrder = 6;
        E.kat(s);
        return s;
      };
      d.sp = sp;
      d.gs = sp(doku('e', 0));
      d.gs.visible = false;
      d.goz = sp(gozDoku());
      d.goz.visible = false;
    }
    E.kk = { yaw: 0, pitch: 0.5, d: 8.6, hiz: 2.6 };
  },
  temiz(E) {
    for (const r of E.d.B)
      for (const b of r)
        for (const k of ['m', 's']) {
          if (b[k]) E.cikar(b[k]);
          b[k] = null;
        }
    E.d.B = [];
  },
  basla(E, n) {
    const d = E.d,
      W = E.W,
      N = SAY[n],
      kar = L => {
        for (let i = L.length - 1; i > 0; i--) {
          const j = (E.rnd() * (i + 1)) | 0;
          [L[i], L[j]] = [L[j], L[i]];
        }
        return L;
      };
    this.temiz(E);
    E.mod = 'merdiven';
    d.n = n;
    d.g0 = SAH[n];
    d.i = -1; // sahanlık
    d.k = 0;
    d.sec = 0;
    d.zp = null;
    d.ip = 2;
    d.bek = 0;
    d.yan = 0;
    d.te = 0; // bekleyen tehlike
    d.tt = 3.2;
    d.sy = 0;
    // işaretler ve doğru basamaklar
    const tur = ['', 'e', 's', 'y'][n],
      hav = n === 2 ? kar([...SIMGE.keys()]) : null;
    let on = -9;
    d.dog = [];
    for (let i = 0; i < N; i++) {
      let k = (E.rnd() * 3) | 0;
      if (n === 0 && k === on && E.rnd() < 0.6) k = (k + 1 + ((E.rnd() * 2) | 0)) % 3;
      on = k;
      let im = [0, 0, 0],
        c = 0;
      if (n === 1) {
        c = (E.rnd() * 4) | 0;
        const o = kar([0, 1, 2, 3].filter(q => q !== c));
        im = [o[0], o[1], o[1]];
        if (k === 0) im = [c, o[0], o[1]];
        else if (k === 1) im = [o[0], c, o[1]];
        else im = [o[0], o[1], c];
      } else if (n === 2) {
        c = hav[i];
        const o = kar(hav.filter(q => q !== c));
        im = [o[0], o[1], o[2]];
        im[k] = c;
      } else if (n === 3) {
        c = YOL[i];
        // yanlışlar çoğunlukla henüz gelinmemiş yerlerden
        const o = kar([...YOL.slice(i + 1), 'liman', 'orman']).slice(0, 2);
        im = [o[0], o[1], o[1]];
        if (k === 0) im = [c, o[0], o[1]];
        else if (k === 1) im = [o[0], c, o[1]];
        else im = [o[0], o[1], c];
      }
      d.dog.push(k - 1);
      const sira = [];
      for (let q = -1; q <= 1; q++) {
        const [x, y, z] = yerG(W, d.g0 + 1 + i, q),
          b = { x, y, z, im: im[q + 1], yok: 0, sil: 0 };
        if (!E.hizli) {
          b.m = E.esya(ucanTas((i + q + 3) % 3), x, z, { y, s: 0.86, ry: i * 2 + q });
          b.m.userData.ortak = 1;
          if (n) {
            b.s = d.sp(doku(tur, b.im));
            b.s.scale.set(1.25, n === 3 ? 1.56 : 1.25, 1);
            b.s.position.set(x, y + 1.05, z);
          }
        }
        sira.push(b);
      }
      d.B.push(sira);
    }
    d.c = n ? d.B.map((r, i) => r[d.dog[i] + 1].im) : null;
    const [x, y, z] = yerG(W, d.g0);
    E.yer(x, z, yonG(d.g0));
    this.koy(E, x, y, z);
    E.kk.yaw = yonG(d.g0) + PI;
    E.F.cam.yaw = E.kk.yaw;
    if (!E.hizli) E.F.snap();
    // önce yıldız yolu gösterir; son bölümde yolu yalnız oyuncu bilir
    d.gos = n < 3 ? { i: -1, t: E.m(1, 0.9, 0.8) } : null;
    E.tus(null);
    E.yaz(
      [
        'Yıldız hangi basamaklara dokunuyor? İzle, sonra aynı yoldan çık.',
        'Ezgiyi dinle, renkleri aklında tut. Bu basamaklar çabuk ufalanır, oyalanma!',
        'Simgelerin sırasını tut. Gölge gözünü açınca hiç kıpırdama!',
        'Yıldız sustu. Fenerleri hangi sırayla yaktın? Yolculuğunu baştan hatırla.',
      ][n],
      n === 3 ? 6 : 5,
    );
  },
  koy(E, x, y, z) {
    E.p.set(x, y, z);
    E.F.sabitY = E.hizli ? null : y;
    if (!E.hizli) E.F.hero.position.set(x, y, z);
  },
  /** kahramanın şimdiki basamağı */
  simdi(E) {
    const d = E.d;
    return d.i < 0 ? yerG(E.W, d.g0) : [d.B[d.i][d.k + 1].x, d.B[d.i][d.k + 1].y, d.B[d.i][d.k + 1].z];
  },
  atla(E, b, son, s = 0.44) {
    const d = E.d,
      a = [E.p.x, E.p.y, E.p.z];
    d.zp = { a, b, t: 0, s, son };
    E.F.ry = Math.atan2(b[0] - a[0], b[2] - a[2]);
    E.kahraman('jump');
    E.ses('sicra');
  },
  hasarla(E, k, neden) {
    E.yanlisYap();
    E.kahraman('hurt');
    E.hasar(k, neden);
    return E.on;
  },
  kare(E, dt) {
    const d = E.d,
      n = d.n,
      N = SAY[n];
    E.F.spd = 0;
    E.sayac = `${Math.max(0, d.i + 1)} / ${N} basamak`;
    // havada
    if (d.zp) {
      const q = d.zp;
      q.t += dt / q.s;
      const u = Math.min(1, q.t);
      this.koy(E, q.a[0] + (q.b[0] - q.a[0]) * u, q.a[1] + (q.b[1] - q.a[1]) * u + S(u * PI) * 1.05, q.a[2] + (q.b[2] - q.a[2]) * u);
      if (u >= 1) {
        d.zp = null;
        q.son?.();
      }
      return;
    }
    // gösterim
    if (d.gos) {
      const s = d.gos;
      s.t -= dt;
      if (s.t <= 0) {
        s.i++;
        if (s.i >= N) {
          d.gos = null;
          d.tt = 2.6;
          E.soyle('Şimdi sen!', 'i');
          return;
        }
        s.t = [E.m(0.8, 0.5, 0.43), E.m(0.95, 0.62, 0.55), E.m(1.1, 0.74, 0.65)][n];
        s.s = s.t;
        E.ses(n === 1 ? 'nota' + d.c[s.i] : 'isilti', { g: n === 1 ? 1 : 0.4 });
      }
      return;
    }
    E.can -= dt / E.m(200, 54, 47);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Hatıra dağıldı. Sırayı içinden tekrar ederek çık, uzun uzun düşünme.');
    }
    // tehlikeler: 1 rüzgâr (basılı tut), 2 gölgenin gözü (kıpırdama)
    if (n !== 1) {
      d.tt -= dt;
      if (d.te) {
        if (d.fz === 0 && d.tt <= 0) {
          d.fz = 1;
          d.tt = d.te === 1 ? E.m(0.7, 1, 1.1) : E.m(0.9, 1.4, 1.6);
          d.vur = 0;
          if (d.te === 1) E.ses('yel');
        } else if (d.fz === 1) {
          const kotu = d.te === 1 ? !E.basili : hyp(IN.x, IN.y) > 0.3 || E.basildi;
          if (kotu && !d.vur) {
            d.vur = 1;
            E.soyle(d.te === 1 ? 'Rüzgâr çarptı!' : 'Göz seni gördü!', 'k');
            if (
              !this.hasarla(
                E,
                E.m(0.08, 0.27, 0.31),
                d.te === 1 ? 'Rüzgâr hatırayı savurdu. Düğme SİPER olunca hemen basılı tut.' : 'Göz seni yakaladı. Göz titremeye başlayınca çubuğu bırak, bekle.',
              )
            )
              return;
          }
          if (d.tt <= 0) {
            d.te = 0;
            d.tt = E.m(5.5, 2.3, 1.9) + E.rnd() * 1.8;
          }
        }
      } else if (d.tt <= 0) {
        d.te = n === 0 ? 1 : n === 2 ? 2 : E.rnd() < 0.5 ? 1 : 2;
        d.fz = 0;
        d.tt = E.m(1.3, 0.85, 0.72);
        E.soyle(d.te === 1 ? 'Rüzgâr! Siper al!' : 'Göz açılıyor!', 'u');
        E.ses(d.te === 1 ? 'ruzgar_es' : 'gurle', { g: 0.5 });
      }
    } else if (d.i >= 0) {
      // ufalanan basamak
      d.yan += dt / E.m(6.5, 2.5, 2.2);
      if (d.yan >= 1) {
        d.yan = 0;
        E.soyle('Basamak ufalandı!', 'k');
        E.ses('kir');
        const b = d.B[d.i][d.k + 1];
        if (!E.hizli)
          E.fx({ kind: 'smoke', n: 8, p: V(b.x, b.y, b.z), r: 0.6, sp: [0.4, 1.4], c: ['#b8d8c8', '#8fb8a8'], s: 0.5, s1: 1.1, life: 0.8, a: 0.6, add: false });
        if (!this.hasarla(E, E.m(0.08, 0.27, 0.31), 'Basamaklar altından ufalandı. Ezgiyi aklında tut, durmadan çık.')) return;
        d.i--;
        d.k = d.i < 0 ? 0 : d.dog[d.i];
        this.atla(E, this.simdi(E), null, 0.5);
        return;
      }
    }
    // seçim: çubuk bırakılınca son seçim kalır
    if (d.te !== 2 || d.fz === 0) {
      if (IN.x < -0.4) d.sec = -1;
      else if (IN.x > 0.4) d.sec = 1;
      else if (IN.y < -0.45) d.sec = 0;
    }
    if (d.te === 1) {
      E.tus('Siper', 'kalkan');
      E.durus(E.basili ? 'siper' : null);
      return;
    }
    E.durus(null);
    E.tus('Atla', 'yukari');
    if (d.te === 2 && d.fz === 1) return;
    // yoldaşın fısıltısı ve yumuşak ipucu
    d.bek += dt;
    d.ipu = (E.yk && d.ip > 0 && d.bek > 2.4) || (d.sy >= (E.z < 0.8 ? 1 : 2) && d.bek > 0.6);
    if (E.basildi) {
      const j = d.i + 1,
        b = d.B[j][d.sec + 1];
      if (b.yok) {
        E.ses('hayir', { g: 0.5 });
        return;
      }
      if (E.yk && d.ip > 0 && d.bek > 2.4) d.ip--;
      const k = d.sec,
        dogru = k === d.dog[j],
        geri = this.simdi(E);
      d.bek = 0;
      this.atla(E, [b.x, b.y, b.z], () => {
        if (dogru) {
          d.i = j;
          d.k = k;
          d.yan = 0;
          d.sy = 0;
          b.ok = 1;
          E.iyi(E.m(0.1, 0.02, 0.015));
          E.ses(n === 1 ? 'nota' + b.im : 'nota' + (j % 4));
          if (!E.hizli) E.fx({ kind: 'star', n: 10, p: V(b.x, b.y + 0.4, b.z), r: 0.5, sp: [0.8, 2.2], c: ['#ffe9a0', '#b8ffe6'], s: [0.18, 0.42], life: 0.8 });
          if (n === 3) E.soyle(AD[YOL[j]], 'i');
          if (j === N - 1) {
            E.tus(null);
            this.atla(
              E,
              yerG(E.W, n === 3 ? SON : SAH[n + 1]),
              () => {
                if (n === 3) return E.basar();
                E.araNokta();
                this.basla(E, n + 1);
              },
              n === 3 ? 0.8 : 0.5,
            );
          }
        } else {
          // yanlış basamak silinir, geri sıçrar
          b.yok = 1;
          d.sy++;
          E.soyle('Bu basamak silindi!', 'k');
          E.ses('kir');
          if (!E.hizli)
            E.fx({
              kind: 'smoke',
              n: 12,
              p: V(b.x, b.y, b.z),
              r: 0.7,
              sp: [0.5, 1.8],
              c: ['#d8a8ff', '#b8d8c8'],
              s: 0.5,
              s1: 1.2,
              life: 0.9,
              a: 0.6,
              add: false,
            });
          if (
            !this.hasarla(
              E,
              E.m(0.1, 0.37, 0.41),
              n === 3
                ? 'Yolculuğun sırası karıştı. İlk fener Gelincik Ovası, son fener Çınaraltı idi.'
                : 'Yanlış basamaklar hatırayı sildi. Yıldızı izlerken sırayı içinden söyle.',
            )
          )
            return;
          this.atla(E, geri, null, 0.5);
        }
      });
    }
  },
  sil(E) {
    this.temiz(E);
    for (const t of DOKU.values()) t.dispose();
    DOKU = new Map();
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      n = d.n;
    if (n == null) return;
    const p = E.p,
      g = d.g0 + d.i + 1;
    E.kk.yaw = yonG(Math.min(SON - 1, g + 0.5)) + PI;
    // yıldız
    const s = d.gos;
    d.gs.visible = !!(s && n && s.i >= 0);
    if (s && s.i >= 0) {
      const u = 1 - s.t / s.s;
      if (!n) {
        const b = d.B[s.i][d.dog[s.i] + 1];
        d.yl.position.set(b.x, b.y + 0.7 + Math.abs(C(u * PI)) * 0.7, b.z);
        d.yl.scale.setScalar(2.4 + S(u * PI) * 1.4);
        if (Math.random() < dt * 30) E.fx({ kind: 'star', p: V(b.x, b.y + 0.4, b.z), r: 0.5, sp: [0.5, 1.6], c: ['#ffe9a0', '#ffffff'], s: [0.2, 0.45], life: 0.6 });
      } else {
        const q = yerG(E.W, d.g0 + 0.9);
        d.gs.material.map = doku(n === 1 ? 'e' : 's', d.c[s.i]);
        d.gs.position.set(q[0], q[1] + 1, q[2]);
        d.gs.scale.setScalar(2.1 * Math.min(1, 0.55 + u * 3) * (u > 0.85 ? 1 - (u - 0.85) * 3 : 1));
        d.yl.position.set(q[0], q[1] + 1, q[2] - 0.3);
        d.yl.scale.setScalar(5);
      }
    } else d.yl.position.y = -50;
    // basamaklar
    d.B.forEach((r, i) => {
      const u = i - d.i;
      r.forEach((b, k) => {
        if (b.yok) b.sil = Math.min(1, b.sil + dt * 2.2);
        else if (u < 0)
          b.sil = Math.min(1, b.sil + dt * 0.8); // geride kalan basamak usulca söner
        else b.sil = Math.max(0, b.sil - dt * 3);
        const f = S(t * 1.1 + i * 1.7 + k) * 0.05,
          ti = u === 0 && k === d.k + 1 && n === 1 ? d.yan : 0;
        b.m.visible = b.sil < 1;
        b.m.position.set(b.x + (ti > 0.45 ? S(t * 46) * 0.05 * ti : 0), b.y + (u === 0 ? 0 : f) - b.sil * 2.4, b.z);
        b.m.scale.setScalar(0.86 * (1 - b.sil * 0.7));
        const ip = u === 1 && d.ipu && k === d.dog[i] + 1;
        if (b.s) {
          const o = b.sil > 0 || s || u < 1 ? 0 : u === 1 ? 1 : u === 2 && n < 3 ? 0.4 : 0;
          b.s.material.opacity += (o - b.s.material.opacity) * Math.min(1, dt * 9);
          b.s.visible = b.s.material.opacity > 0.03;
          const bu = n === 3 ? 1.45 : 1,
            sc = (u === 1 && k === d.sec + 1 ? 1.5 + S(t * 6) * 0.06 : 1.2) * bu;
          b.s.scale.set(sc, n === 3 ? sc * 1.25 : sc, 1);
          b.s.position.y = b.y + (n === 3 ? 1.35 : 1.1) + f;
        }
        if (ip && Math.random() < dt * 26) E.fx({ kind: 'star', p: V(b.x, b.y + 0.4, b.z), r: 0.6, sp: [0.5, 1.6], c: ['#ffe9a0', '#b8ffe6'], s: [0.2, 0.5], life: 0.7 });
      });
    });
    // seçilen basamağın halkası
    const j = d.i + 1,
      b = !s && !d.zp && d.B[j]?.[d.sec + 1];
    d.ha.visible = !!b;
    if (b) {
      d.ha.yuk = b.y + 0.1;
      d.ha.koy(b.x, b.z);
      d.ha.material.color.set(b.yok ? '#8f86a0' : '#ffe08a');
      d.ha.material.opacity = 0.75 + S(t * 6) * 0.2;
    }
    // gölgenin gözü
    const ac = d.te === 2 ? (d.fz ? 1 : 0.22 + Math.abs(S(t * 22)) * 0.12) : 0;
    d.gz = (d.gz || 0) + (ac - (d.gz || 0)) * Math.min(1, dt * 12);
    d.goz.visible = d.gz > 0.03;
    if (d.goz.visible) {
      const q = yerG(E.W, Math.min(SON - 1, g + 3));
      d.goz.position.set(q[0], q[1] + 1.7, q[2]);
      d.goz.scale.set(6, 3 * d.gz, 1);
    }
    const ru = d.te === 1;
    d.rz.ayar(E.kk.yaw + PI / 2, ru ? (d.fz ? 1 : 0.35) : 0.05, ru && d.fz ? 17 : 8);
    d.rz.kare(dt, p.x, p.y, p.z);
  },
});
