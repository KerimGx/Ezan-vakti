// Umre: mîkat ve ihram, telbiye, tavaf, tavaf namazı, zemzem, sa'y, saç kısaltma
import * as THREE from 'three';
import { G, wait, tween, damp, dampA } from '../core.js';
import { S, SET, fl, set, give, save, healAll, buzz, avgLv, ihramda, kilik, kadinMi } from './state.js';
import { KB, kp, HACER, YEMANI, enYakin, SAY, ZEMZEM, haremde } from '../world/mekke.js';
import { SAF, A0 } from './hac.js';
import { P } from '../data/story.js';
import { ITEMS } from '../data/items.js';
import { abdestli } from './vakit.js';
import { namaz } from './namaz.js';
import { glowSprite } from '../gfx/fx.js';
import { h, html, icon, itIcon, btn, root } from '../ui/dom.js';
import { toast, fade, modal, cine, IN } from '../ui/hud.js';
import { sfx, music } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  sn = Math.sin,
  cs = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  r = Math.random;
/** a: 0 yok, 1 tavaf, 2 namaz, 3 zemzem, 4 sa'y, 5 saç · n: biten şavt · iz: sağ omuz açık · kac: tamamlanan umre */
export const Um = () => (S.umre = Object.assign({ a: 0, n: 0, iz: 0, kac: 0, hs: 0, hm: 0 }, S.umre));
export const BERBER = [43.7, -22.6],
  SAFA = [SAY.x, 24.4],
  hacer = r => kp(HACER, r),
  NAMAZYER = () => kp(A0 + 0.5 / SAF[0], SAF[kadinMi() ? 3 : 0]);
/** umre sürerken görev satırı */
export function umreAdim() {
  if (!ihramda()) return null;
  const g = (t, [x, y], z = 'mekke') => ({ t, x, y, z, s: 'Umre' }),
    u = S.umre;
  return [
    null,
    () => g(u.n ? `Tavafa devam et. (${u.n}/7 şavt)` : 'Yeşil çizgiden, Hacerülesved hizasından tavafa başla.', hacer(10.5)),
    () => g("Makam-ı İbrahim'in ardında iki rekât tavaf namazı kıl.", NAMAZYER()),
    () => g('Zemzem iç.', [ZEMZEM[0] - 1.4, ZEMZEM[1] - 1.6]),
    () => g(u.n ? `Sa'ye devam et. (${u.n}/7)` : "Safa tepesinden sa'ye başla.", SAFA),
    () => g("Merve'de saçını kısalt.", BERBER),
  ][u.a]();
}
// ---------- ekran ----------
class Yuz {
  constructor(o = {}) {
    this.t = h('small', '');
    this.z = h('b', '');
    this.m = h('span', '');
    this.bi = h('i');
    this.kart = h('div', 'nk', this.t, this.z, this.m, h('div', 'nb', this.bi));
    this.hs = h('i');
    this.dt = h('div', 'nr yd');
    this.yan = h('div', 'ny', h('div', 'nh', icon('isik'), h('div', 'bar', this.hs), h('small', '', 'Huşû')), this.dt);
    this.oto = !!SET.oto;
    this.ot = btn('soft sm', '', () => {
      this.oto = !this.oto;
      this.otoYaz();
    });
    this.otoYaz();
    this.br = btn('soft sm', o.birak || 'Ara ver', () => {
      this.vaz = 1;
    });
    this.ti = h('span', 'ti');
    this.tn = h('span', '');
    this.tb = h('div', 'nd tek touch', this.ti, this.tn);
    this.tek = h('div', 'nt yok', this.tb);
    this.vur = 0;
    this.bas = 0;
    this.tb.addEventListener('pointerdown', e => {
      e.stopPropagation();
      if (!this.acik) return;
      this.vur++;
      this.bas = 1;
      this.tb.classList.remove('vur');
      void this.tb.offsetWidth;
      this.tb.classList.add('vur');
    });
    for (const x of ['pointerup', 'pointercancel', 'pointerleave'])
      this.tb.addEventListener(x, () => {
        this.bas = 0;
      });
    this.kd = e => {
      if (e.key !== ' ' && e.key !== 'e' && e.key !== 'Enter') return;
      if (e.type === 'keyup') {
        this.bas = 0;
        return;
      }
      if (!this.acik) return;
      this.bas = 1;
      if (!e.repeat) this.vur++;
    };
    addEventListener('keydown', this.kd);
    addEventListener('keyup', this.kd);
    this.el = h('div', 'nmz umr', this.kart, o.sade ? null : this.yan, h('div', 'nx2', this.ot, o.birak === null ? null : this.br), this.tek);
    root().append(this.el);
    window.__umre = this;
    this.hu = 0.7;
    this.husu(0);
  }
  otoYaz() {
    this.ot.textContent = this.oto ? 'Kendim yapayım' : 'Kendiliğinden';
  }
  yaz(t, z, m, by) {
    this.t.textContent = t || '';
    this.z.textContent = z || '';
    this.m.textContent = m || '';
    this.kart.classList.toggle('by', !!by);
    this.kart.classList.toggle('uz', (z || '').length > 34);
  }
  dol(k) {
    this.bi.style.width = Math.max(0, Math.min(1, k)) * 100 + '%';
  }
  husu(d) {
    this.hu = Math.max(0.08, Math.min(this.oto ? Math.max(0.8, this.hu) : 1, this.hu + d));
    this.hs.style.width = this.hu * 100 + '%';
  }
  say(n, N = 7) {
    this.dt.replaceChildren(...Array.from({ length: N }, (_, k) => h('i', k < n ? 'ok' : k === n ? 'su' : '')));
  }
  tus(n, ic) {
    this.acik = n || null;
    this.vur = 0;
    if (!n) this.bas = 0;
    this.tek.classList.toggle('yok', !n);
    if (n) {
      this.ti.replaceChildren(icon(ic));
      this.tn.textContent = n;
    }
    this.tb.classList.toggle('sn', !!n);
  }
  kapat() {
    if (window.__umre === this) window.__umre = null;
    removeEventListener('keydown', this.kd);
    removeEventListener('keyup', this.kd);
    this.el.remove();
  }
}
/** kare kare çalışan sahne: f(dt) bir değer döndürünce biter */
const sahne = F => {
  let cb = null;
  F.tik = dt => cb?.(dt);
  return {
    iz: f =>
      new Promise(res => {
        cb = dt => {
          const v = f(dt);
          if (v !== undefined) {
            cb = null;
            res(v);
          }
        };
      }),
    son: () => {
      cb = null;
      F.tik = null;
    },
  };
};
const bekle = (Z, s) => {
  let t = 0;
  return Z.iz(dt => {
    t += dt;
    if (t >= s) return 1;
  });
};
// ---------- mîkat: ihrama giriş ----------
const TELBIYE = [
  ['Lebbeyk Allâhümme lebbeyk', "Buyur Allah'ım, buyur! Davetine geldim."],
  ['Lebbeyke lâ şerîke leke lebbeyk', 'Buyur, senin ortağın yoktur.'],
  ["İnne'l-hamde ve'n-ni'mete leke ve'l-mülk", 'Hamd senin, nimet senin, mülk de senindir.'],
  ['Lâ şerîke lek', 'Senin ortağın yoktur.'],
];
async function telbiye(F) {
  const E = new Yuz({ sade: 1, birak: null }),
    Z = sahne(F),
    kd = kadinMi(),
    p = F.p,
    a = F.ry;
  F.hero.anim.pose = 'dua';
  F.camFix = { p: V(p.x + sn(a + 0.5) * 3, p.y + 1.35, p.z + cs(a + 0.5) * 3), l: V(p.x, p.y + 0.95, p.z), k: 3 };
  try {
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 4; i++) {
        const [s, m] = TELBIYE[i];
        E.yaz(`Telbiye · ${k + 1}/3`, s, k ? m : kd ? 'Kendi duyacağın bir sesle söyle.' : 'Sesini yükselterek söyle.', 1);
        E.dol((k * 4 + i) / 12);
        E.tus('Söyle', 'dua');
        let t = 0;
        const hz = k ? 1.5 : 2.6;
        await Z.iz(dt => {
          t += dt;
          if (E.vur && t > 0.25) return 1;
          if (E.oto && t > hz) return 1;
        });
        E.tus(null);
        sfx('nota' + (1 + (i % 3)), { g: 0.55, r: k ? 1 : 0.94 });
        buzz(8);
        F.fx.emit({
          kind: 'glow',
          n: 5,
          p: V(p.x, p.y + 1.1, p.z),
          r: 0.5,
          sp: [0.2, 0.6],
          v: [0, 0.8, 0],
          c: ['#ffffff', '#fff2c0'],
          s: [0.16, 0.36],
          life: [0.9, 1.6],
        });
        await bekle(Z, 0.28);
      }
    E.dol(1);
    await bekle(Z, 0.5);
  } finally {
    E.kapat();
    Z.son();
    F.hero.anim.pose = null;
    F.camFix = null;
  }
}
const IHRAM = {
  ad: 'İhram namazı',
  n: 2,
  tur: 'sunnet',
  niyet: 'Niyet ettim Allah rızası için ihram namazını kılmaya',
  sure: [
    ['Kâfirûn', 'Sizin dininiz size, benim dinim bana.'],
    ['İhlâs', 'De ki: O Allah birdir.'],
  ],
  son: 'Ellerini aç. Yol buradan sonra başka bir yol.',
  dua: [
    ['Kolay gelsin diye', 'Rabbim, bu yolculuğu bana kolay kıl, kalbimi de yol boyunca uyanık tut.'],
    ['Geride kalanlar için', 'Rabbim, köyümü, ailemi, dostlarımı sana emanet ettim.'],
  ],
};
export async function ihram(F, A, I) {
  const u = Um(),
    kd = kadinMi(),
    Zn = F.W.Z.namaz;
  if (ihramda()) {
    await A.say(I, "İhramın mübarek olsun. Yol seni Mekke'ye götürür; Kâbe'yi görünce ne isteyeceğini şimdiden düşün.");
    return;
  }
  if (!abdestli()) {
    await A.say(I, 'İhrama temizlenip girilir. Önce şuradaki muslukta bir abdest al, sonra gel.');
    const c = F.W.Z.cesme;
    F.hedefKoy({ z: F.zone, x: c[0], y: c[1], t: 'Mîkat musluğunda abdest al.', bit: abdestli });
    return;
  }
  await A.say(
    I,
    kd
      ? 'Hanımlar kendi sade, bol kıyafetleriyle ihrama girer. Yüz açık kalır, saç örtülüdür. Sana yol için ferah bir giysi hazırladık.'
      : 'Erkekler dikişsiz iki parça beyaz örtüye bürünür: biri belden aşağı, biri omuzdan. Baş açık kalır. Zengin fakir belli olmaz, herkes birdir.',
  );
  if ((await A.ask(['Hazırım, giyineyim', 'Biraz daha bekleyeyim'])) !== 0) return;
  await fade(1);
  sfx('kumas');
  Object.assign(u, { a: 1, n: 0, iz: 0, hs: 0, hm: 0 });
  F.kahraman(kilik());
  if (Zn) {
    F.p.set(Zn.x - 0.9, F.W.height(Zn.x - 0.9, Zn.z), Zn.z);
    F.ry = PI / 2;
    F.hero.position.copy(F.p);
    F.hero.rotation.y = F.ry;
  }
  F.camFix = null;
  F.snap();
  await wait(0.35);
  await fade(0);
  u.a = 0;
  const c = await A.ask(['İki rekât ihram namazı kıl', 'Doğrudan niyet et']);
  u.a = 1;
  if (c === 0) await namaz(F, A, { yer: 'acik', nafile: IHRAM });
  await A.say(null, 'Niyetini içinden geçir, dilinle de söyle:');
  await A.say({ n: S.name, m: kilik(), pt: 1.2 }, '"Allah\'ım, umre yapmak istiyorum, onu bana kolay kıl ve benden kabul eyle."');
  await telbiye(F);
  sfx('gorev');
  toast('İhrama girdin. Yolun açık olsun!', icon('cami'), 'gorev');
  await A.say(
    I,
    'Artık ihramlısın. ' +
      (kd ? 'Koku sürünmek, saç tırnak kesmek, avlanmak, kavga etmek yok.' : 'Koku sürünmek, baş örtmek, saç tırnak kesmek, avlanmak, kavga etmek yok.') +
      ' Karıncayı bile incitme.',
  );
  await A.say(I, 'Tavafa başlayana kadar yolda telbiye getir. Mekke doğuda, yarım saatlik yol bile değil.');
  F.hedef = null;
  F.refresh();
  F.save();
}
export async function ihramSor(A, I) {
  for (;;) {
    const q = await A.ask(['Umre nedir?', 'Umre sırayla nasıl yapılır?', 'İhramda neler yapılmaz?', 'Anladım']);
    if (q === 3) return;
    if (q === 0) {
      await A.say(I, "Umre, ihrama girip Kâbe'yi tavaf etmek, Safa ile Merve arasında sa'y yapmak, sonra saçı kısaltıp ihramdan çıkmaktır.");
      await A.say(I, 'Haccın belli günleri vardır; umre ise yılın hemen her günü yapılabilir.');
    } else if (q === 1) {
      await A.say(I, "Önce burada, mîkatta niyet ve telbiye. Sonra Kâbe'nin çevresinde yedi tur; her tura şavt denir.");
      await A.say(I, "Ardından iki rekât tavaf namazı, zemzem ve Safa'dan başlayıp Merve'de biten yedi gidiş geliş: sa'y.");
      await A.say(I, 'En sonunda saç kısaltılır, ihramdan çıkılır. Umren tamam olur.');
    } else {
      await A.say(I, "Koku sürünülmez, saç ve tırnak kesilmez, av avlanmaz, Harem'in otu koparılmaz.");
      await A.say(I, 'Erkek dikişli elbise giymez, başını örtmez. Kadın elbisesini giyer, yüzünü örtmez.');
      await A.say(I, 'Hele kötü söz ve kavga... Onlar her zaman yasaktır, ihramda daha da ağırdır.');
    }
  }
}
// ---------- Kâbe'yi ilk görüş ----------
const ILK = [
  ['Ailem için', 'Rabbim, beni buraya getirdin. Annemi, babamı, sevdiklerimi de getir.'],
  ['Dünyadaki çocuklar için', 'Rabbim, hiçbir çocuk aç, korkmuş ve yalnız kalmasın.'],
  ['Kalbim için', 'Rabbim, kalbimi bu an kadar temiz tut.'],
  ['Yalnızca sustum', 'Söyleyecek söz bulamadın. Gözlerin doldu. O da bir duaydı.'],
];
export async function ilkGorus(F, A) {
  await F.run(async () => {
    cine(true);
    music('kabe');
    const p = F.p,
      y = p.y;
    F.ry = Math.atan2(KB.x - p.x, KB.z - p.z);
    F.hero.rotation.y = F.ry;
    const ux = sn(F.ry),
      uz = cs(F.ry);
    F.camFix = { p: V(p.x + ux * 2.7 + uz * 0.9, y + 1.15, p.z + uz * 2.7 - ux * 0.9), l: V(p.x, y + 1, p.z), k: 2.4 };
    await A.say(null, 'Kapıdan girince adımların kendiliğinden yavaşladı.');
    F.camFix = { p: V(p.x - ux * 3.4 + uz * 1.3, y + 1.9, p.z - uz * 3.4 - ux * 1.3), l: V(KB.x, y + 4.4, KB.z), k: 1.1 };
    await wait(1.9);
    await A.say(null, 'İşte orada. Namazda her gün yüzünü döndüğün yer: Kâbe.');
    await A.say(null, 'Dünyanın dört bir yanından insanlar aynı merkezin çevresinde dönüyor. Renk renk yüz, tek bir ses.');
    F.hero.anim.pose = 'dua';
    const P0 = V(-12, y + 11.5, 15),
      L0 = V(KB.x, y + 3, KB.z);
    F.camFix = { p: P0, l: L0, k: 0.8 };
    await wait(1.4);
    await A.say(null, 'Ellerini açtın. İlk duan ne olsun?');
    const q = await A.ask(ILK.map(d => d[0]));
    await A.say(null, ILK[q][1] + (q < 3 ? ' Âmin.' : ''));
    F.hero.anim.pose = null;
    set('kabe0');
    F.muzik(1);
    F.save();
  });
}
// ---------- tavaf ----------
const ZIKIR = [
  ['Sübhânallah', "Allah'ı tesbih ederim."],
  ['Elhamdülillah', "Hamd Allah'a mahsustur."],
  ['Lâ ilâhe illallah', "Allah'tan başka ilah yoktur."],
  ['Allâhu Ekber', 'Allah en büyüktür.'],
  ['Lâ havle ve lâ kuvvete illâ billâh', "Güç ve kuvvet yalnız Allah'tandır."],
  ['Estağfirullah', "Allah'tan bağışlanma dilerim."],
];
const TEMA = [
  ['Şükür', 'Sağlığım, evim, yolum için sana şükürler olsun.'],
  ['Anne ve baba', 'Beni büyütenlere merhamet et, yüzlerini güldür.'],
  ['Dostlar', 'Yol arkadaşlarımı ve bütün dostlarımı koru.'],
  ['Çocuklar', 'Bütün çocukların geceleri aydınlık olsun.'],
  ['Hastalar', 'Hastalara şifa, dertlilere ferahlık ver.'],
  ['Barış', 'Yeryüzünden korkuyu ve savaşı kaldır.'],
  ['Kendi duan', 'İçinden geçeni söyle. O, fısıltını da duyar.'],
];
const RABBENA = ['Rabbenâ âtinâ', 'Rabbimiz! Bize dünyada da iyilik ver, âhirette de iyilik ver ve bizi cehennem azabından koru. (Bakara, 201)'];
export async function tavaf(F, A) {
  const u = Um(),
    um = u.a === 1,
    W = F.W,
    kd = kadinMi(),
    H0 = F.hac;
  if (!abdestli()) {
    await A.say(null, 'Tavaf abdestli yapılır. Meydandaki şadırvanda abdest al.');
    const s = W.Z.sad;
    F.hedefKoy({ z: 'mekke', x: s.x + 3, y: s.z, t: 'Şadırvanda abdest al.', bit: abdestli });
    return;
  }
  if (!um) {
    if (ihramda()) {
      await A.say(null, 'Tavafını yaptın. Sıradaki adımı tamamla, sonra yine gelirsin.');
      return;
    }
    if ((await A.ask(['Nafile tavaf yap', 'Vazgeç'])) !== 0) return;
    u.nf = 0;
  }
  let n = um ? u.n : 0;
  await fade(1);
  if (um && !kd) {
    u.iz = 1;
    F.kahraman(kilik());
  }
  music('kabe');
  cine(false);
  const E = new Yuz(),
    Z = sahne(F),
    H = F.hero;
  if (um && u.hm) E.hu = u.hs / u.hm;
  F.hud.yuru(1);
  let a = HACER - 0.02,
    R = 10.2,
    v = 0,
    faz = 0,
    adN = 0,
    sonuc = 0,
    carp = 0,
    q0 = n,
    gst = 0,
    gstT = 0,
    sel = 0,
    yz = '',
    yzT = 0,
    ker = 0;
  const cam = { p: V(0, 0, 0), l: V(0, 0, 0) };
  let ilk = 1;
  const nur = [];
  const top = L => L[(q0 + n) % L.length];
  const yazi = (k, t, z, m, by, s = 0) => {
    if (yzT > 0 && s <= 0) return;
    if (k === yz && s <= 0) return;
    yz = k;
    yzT = s;
    E.yaz(t, z, m, by);
  };
  const nurAt = () => {
    const da = 0.5 + r() * 0.5,
      s = glowSprite('#ffe9a8', 0.95),
      a1 = a + da;
    const R1 = Math.max(enYakin(a1) + 0.7, 7.6 + r() * 5.4);
    s.position.set(KB.x + sn(a1) * R1, W.height(KB.x, KB.z) + 0.95, KB.z + cs(a1) * R1);
    W.scene.add(s);
    nur.push({ s, a: a1, R: R1, f: r() * 6 });
  };
  const sil = i => {
    W.scene.remove(nur[i].s);
    nur[i].s.material.dispose();
    nur.splice(i, 1);
  };
  const kare = dt => {
    const y0 = W.height(KB.x + sn(a) * R, KB.z + cs(a) * R),
      x = KB.x + sn(a) * R,
      z = KB.z + cs(a) * R,
      tx = cs(a),
      tz = -sn(a),
      ox = sn(a),
      oz = cs(a);
    F.p.set(x, y0, z);
    F.spd = 0;
    const cp = V(x - tx * 3.7 + ox * 2.3, y0 + 2.85, z - tz * 3.7 + oz * 2.3),
      cl = V(x + tx * 2.3 - ox * 1.5, y0 + 1.2, z + tz * 2.3 - oz * 1.5),
      k = ilk ? 1 : 1 - Math.exp(-5 * dt);
    ilk = 0;
    cam.p.lerp(cp, k);
    cam.l.lerp(cl, k);
    F.camFix = { p: cam.p, l: cam.l, k: 60 };
  };
  kare(0);
  F.ry = a - PI / 2 + PI;
  H.position.copy(F.p);
  E.say(n);
  F.camUp(1, true);
  await fade(0);
  if (um && !n) {
    E.yaz('Tavaf', "Hacerülesved'i selamla", 'Çizgiye gelince ellerini kaldır: "Bismillâhi Allâhu Ekber."');
  }
  const selamla = () => {
    gst = 1;
    gstT = 1.15;
    sel = 1;
    E.tus(null);
    E.husu(0.05);
    H.anim.pose = 'istilam';
    sfx('kumas');
    buzz(14);
    yazi('sel', n >= 7 ? 'Son selam' : `${n + 1}. şavt`, 'Bismillâhi Allâhu Ekber', "Allah'ın adıyla. Allah en büyüktür.", 1, 1.7);
    F.fx.emit({
      kind: 'glow',
      n: 8,
      p: V(F.p.x, F.p.y + 1.2, F.p.z),
      r: 0.5,
      sp: [0.2, 0.8],
      v: [0, 0.9, 0],
      c: ['#fff2c0', '#ffffff'],
      s: [0.18, 0.4],
      life: [0.9, 1.6],
    });
  };
  let prog = -0.02; // şavt içindeki yer (radyan)
  sonuc = await Z.iz(dt => {
    dt = Math.min(dt, 0.05);
    if (E.vaz) return 'ara';
    const erkek3 = um && !kd && n < 3,
      up = Math.max(-1, Math.min(1, -IN.y)),
      hz = gst ? 0.25 : (erkek3 ? 3 : 2.5) * (E.oto ? 1.12 : 1 + (up > 0 ? up * 0.4 : up * 0.72));
    v = damp(v, hz, 5, dt);
    let dr = IN.x * 2.2;
    if (E.oto) {
      const t0 = nur.find(q => q.a > a && q.a < a + 0.9);
      dr = Math.max(-1.2, Math.min(1.2, ((t0 ? t0.R : 9.6) - R) * 1.4));
    }
    const yk = H0?.yakin(F.p.x, F.p.z);
    if (yk && yk[0] < 0.74) {
      const dx = F.p.x - yk[1],
        dz = F.p.z - yk[2],
        dis = dx * sn(a) + dz * cs(a);
      dr += (dis >= 0 ? 1 : -1) * 2.6;
      v = damp(v, 0.9, 6, dt);
      if (!E.oto) {
        E.husu(-0.09 * dt);
        carp += dt;
        if (carp > 0.55 && ker < G.t) {
          ker = G.t + 9;
          carp = 0;
          yazi('yol', 'Kalabalık', 'Yavaşça, kimseyi itmeden', 'Biraz dışarıdan dolaş, yer açılır.', 0, 2.2);
        }
      }
    } else carp = Math.max(0, carp - dt);
    const mn = enYakin(a) + 0.42;
    R = Math.max(mn, Math.min(17.4, R + dr * dt));
    const R1 = R,
      da = (v * dt) / R;
    a += da;
    prog += da;
    R = Math.max(R, enYakin(a) + 0.42);
    kare(dt);
    F.ry = dampA(
      F.ry,
      gst ? a + PI : Math.atan2(cs(a) * R + (sn(a) * (R - R1)) / Math.max(da, 0.001), -sn(a) * R + (cs(a) * (R - R1)) / Math.max(da, 0.001)),
      gst ? 14 : 9,
      dt,
    );
    F.hizA = gst ? 0 : v;
    faz += v * dt;
    const ad = (faz / 1.05) | 0;
    if (ad !== adN) {
      adN = ad;
      sfx('hali', { g: 0.35 });
    }
    if (gst) {
      gstT -= dt;
      if (gstT <= 0) {
        gst = 0;
        H.anim.pose = null;
      }
    }
    yzT -= dt;
    F.fx &&
      r() < dt * 1.2 &&
      F.fx.emit({
        kind: 'glow',
        p: V(F.p.x + (r() - 0.5) * 5, F.p.y + 0.3 + r() * 1.6, F.p.z + (r() - 0.5) * 5),
        v: [0, 0.25, 0],
        c: ['#fff6d8', '#ffe9b0'],
        s: [0.08, 0.2],
        life: 2.4,
      });
    for (let i = nur.length - 1; i >= 0; i--) {
      const q = nur[i];
      q.s.position.y = F.p.y + 0.95 + sn(G.t * 2 + q.f) * 0.12;
      q.s.material.opacity = 0.75 + sn(G.t * 3 + q.f) * 0.2;
      const d = hyp(q.s.position.x - F.p.x, q.s.position.z - F.p.z);
      if (d < 1.15) {
        const [z1, z2] = ZIKIR[(r() * ZIKIR.length) | 0];
        sfx('nota' + (1 + ((r() * 3) | 0)), { g: 0.5 });
        E.husu(0.07);
        yazi('zk' + G.t, `${Math.min(7, n + 1)}. şavt`, z1, z2, 1, 1.9);
        F.fx.emit({ kind: 'star', n: 9, p: q.s.position.clone(), r: 0.2, sp: [0.4, 1.3], v: [0, 0.8, 0], c: ['#fff2c0', '#ffe08a'], s: [0.14, 0.3], life: [0.5, 1] });
        sil(i);
      } else if (q.a < a - 0.5) sil(i);
    }
    if (nur.length < 2 && prog > 0.1 && prog < 5.2 && r() < dt * 1.1) nurAt();
    const f = prog / (2 * PI),
      w0 = -0.02,
      yem = (((YEMANI - HACER) % (2 * PI)) + 2 * PI) % (2 * PI);
    E.dol(f);
    const on = f > 0.93 || (n === q0 && prog < 0.3 && !sel); // selam penceresi
    if (on && !sel && !E.acik) {
      E.tus('Selamla', 'tekbir');
      if (f > 0.9) yazi('cz', `${n + 1}. şavtın sonu`, 'Hacerülesved hizası', 'Yeşil çizgide ellerini kaldırıp selamla.', 0, 1.2);
    }
    if (E.acik && (E.vur || (E.oto && (f > 0.985 || (n === q0 && prog > 0.06 && prog < 0.3))))) selamla();
    if (f > 0.3 && f < 0.9) sel = 0;
    if (f >= 1) {
      prog -= 2 * PI;
      n++;
      if (um) {
        u.n = n;
        u.hs += E.hu;
        u.hm++;
      }
      E.say(n);
      if (!sel) {
        E.husu(-0.06);
        if (n < 7) yazi('gc', `${n + 1}. şavt`, 'Allâhu Ekber', 'Selamı kaçırdın, bir sonrakinde el kaldır.', 1, 1.6);
      }
      sfx('nota' + (1 + (n % 3)), { g: 0.7 });
      E.tus(null);
      if (n >= 7) {
        if (!sel) selamla();
        return 'tamam';
      }
      sel = 1;
      F.save();
    }
    if (n === q0 && prog >= 0.3 && !sel) {
      E.tus(null);
      sel = 1;
    }
    if (!E.acik) {
      const T = TEMA[Math.min(6, n)],
        b = `${n + 1}. şavt`;
      if (f > w0 && f < 0.16)
        yazi(
          'b' + n,
          b,
          erkek3 ? 'Çalımlı ve dik yürü' : um && n === 3 && !kd ? 'Artık sakin adımlarla' : 'Kâbe hep solunda',
          erkek3 ? 'İlk üç şavtta erkekler hızlı, kısa adımlarla yürür. Buna remel denir.' : 'Dilinde zikir, gözünde Kâbe.',
        );
      else if (f >= 0.16 && f < 0.34) yazi('t' + n, `${b} · ${T[0]}`, 'Rabbim...', T[1]);
      else if (f >= 0.34 && f < 0.56)
        yazi(
          'h' + n,
          b,
          n === 0 ? "Hicr'in dışından dolaş" : "Altınoluk'un önündesin",
          n === 0 ? "Yarım daire duvarın içi Kâbe'den sayılır; tavaf onun da dışından yapılır." : 'Duvarın dışından, acele etmeden dön.',
        );
      else if (f * 2 * PI >= yem && f < 0.93) yazi('r' + n, 'Rükn-i Yemânî ile Hacerülesved arası', RABBENA[0], RABBENA[1]);
    }
  });
  while (nur.length) sil(0);
  if (sonuc === 'tamam') {
    let t = 0;
    await Z.iz(dt => {
      kare(dt);
      t += dt;
      F.ry = dampA(F.ry, a + PI, 10, dt);
      F.hizA = 0;
      if (t > 1.5) return 1;
    });
  }
  H.anim.pose = null;
  F.hizA = null;
  const hs = E.hu;
  E.kapat();
  Z.son();
  F.hud.yuru(0);
  await fade(1);
  if (um && !kd) {
    u.iz = 0;
    F.kahraman(kilik());
  }
  {
    const [x, z] = hacer(Math.max(12, R + 1.5));
    F.p.set(x, W.height(x, z), z);
    F.ry = HACER + PI;
  }
  F.camFix = null;
  F.cam.yaw = HACER;
  F.snap();
  F.muzik(1);
  await fade(0);
  if (sonuc === 'ara') {
    if (um) toast(`Ara verdin. ${n} şavt sayıldı, kaldığın yerden sürer.`, icon('vakit'), null);
    F.refresh();
    F.save();
    return;
  }
  if (um) {
    u.a = 2;
    u.n = 0;
    u.hs += hs;
    u.hm++;
    sfx('gorev');
    await A.say(null, 'Yedi şavt tamam. Kalbin hâlâ dönüyor sanki.');
    await A.say(null, (kd ? '' : 'Omzunu ört. ') + "Şimdi Makam-ı İbrahim'in ardında iki rekât tavaf namazı kılacaksın.");
  } else {
    S.nam.huz = Math.min(9, S.nam.huz + 2);
    healAll();
    sfx('gorev');
    await modal(
      'Allah kabul etsin',
      h(
        'div',
        'nod',
        h('p', 'sb', 'Nafile tavafını tamamladın.'),
        h('div', 'osrs', satir(icon('can'), 'Ottomonların dinlendi'), satir(icon('isik'), `Huzur: ${S.nam.huz} savaş`)),
      ),
      'Âmin',
    );
  }
  F.refresh();
  F.save();
}
const satir = (e, t) => h('div', 'osr', e, h('span', '', t));
const TNMZ = {
  ad: 'Tavaf namazı',
  n: 2,
  tur: 'sunnet',
  niyet: 'Niyet ettim Allah rızası için tavaf namazını kılmaya',
  sure: IHRAM.sure,
  son: "Makam-ı İbrahim'in ardında, Kâbe'nin karşısındasın. Ellerini aç.",
  dua: [
    ['Kabul olsun diye', 'Rabbim, attığım her adımı, tuttuğum her nefesi kabul et.'],
    ['Yolda kalanlar için', 'Rabbim, buraya gelmeyi isteyip de gelemeyenlere de nasip et.'],
    ['Affetmek için', 'Rabbim, bana kırılanların gönlünü al, benim kırıldıklarımı da affettir bana.'],
  ],
};
export async function tavafNamazi(F, A) {
  const u = Um();
  if (!abdestli()) {
    await A.say(null, 'Namaz için abdest almalısın. Şadırvan batı meydanında.');
    return;
  }
  const s = await namaz(F, A, { yer: 'harem', nafile: TNMZ });
  if (!s) return;
  if (u.a === 2) {
    u.a = 3;
    u.hs += s.oran;
    u.hm++;
    await A.say(null, 'Şimdi zemzem vakti. Avlunun doğu köşesindeki sebile git.');
  }
  F.refresh();
  F.save();
}
// ---------- zemzem ----------
export async function zemzem(F, A) {
  const u = Um(),
    um = u.a === 3,
    [zx, zz] = ZEMZEM,
    H = F.hero,
    W = F.W,
    ux = KB.x - zx,
    uz = KB.z - zz,
    L = hyp(ux, uz);
  if (!um) {
    const c = await A.ask(['Zemzem iç', S.nam.zem ? null : 'Şişene doldur', 'Vazgeç'].filter(Boolean));
    if (c === (S.nam.zem ? 1 : 2)) return;
    if (c === 1 && !S.nam.zem) {
      S.nam.zem = S.gun;
      sfx('su');
      A.give('zemzem', 2);
      await A.say(null, 'Şişeni doldurdun. Yarın yine doldurabilirsin.');
      F.save();
      return;
    }
  }
  const x = zx + (ux / L) * 2.5,
    z = zz + (uz / L) * 2.5;
  F.p.set(x, W.height(x, z), z);
  F.ry = Math.atan2(KB.x - x, KB.z - z);
  H.rotation.y = F.ry;
  H.position.copy(F.p);
  const E = new Yuz({ sade: 1, birak: null }),
    Z = sahne(F),
    s = sn(F.ry),
    c = cs(F.ry);
  F.camFix = { p: V(x + s * 2.6 + c * 1.5, F.p.y + 1.4, z + c * 2.6 - s * 1.5), l: V(x, F.p.y + 0.9, z), k: 4 };
  try {
    for (let i = 0; i < 3; i++) {
      E.yaz(
        `Zemzem · ${i + 1}/3`,
        ["Kâbe'ye dön, besmele çek", 'Bir yudum daha', 'Kana kana iç'][i],
        ['Bismillâhirrahmânirrahîm.', 'Yavaşça, nefes ala ala.', 'Elhamdülillah.'][i],
        1,
      );
      E.dol(i / 3);
      E.tus('Yudumla', 'su');
      let t = 0;
      await Z.iz(dt => {
        t += dt;
        if ((E.vur && t > 0.3) || (E.oto && t > 1.2)) return 1;
      });
      E.tus(null);
      H.anim.pose = 'ic';
      sfx('su');
      F.fx.emit({
        kind: 'drop',
        n: 6,
        p: V(x + s * 0.25, F.p.y + 1.05, z + c * 0.25),
        r: 0.08,
        sp: [0.1, 0.4],
        v: [0, 0.2, 0],
        c: ['#dff6ff', '#9fdcf2'],
        s: [0.06, 0.12],
        life: 0.5,
        g: 6,
      });
      await bekle(Z, 1.25);
      H.anim.pose = 'dik';
      await bekle(Z, 0.3);
    }
    E.dol(1);
    E.el.classList.add('hide');
    H.anim.pose = 'dua';
    await A.say(null, 'Rabbim, bana faydalı ilim, bol rızık ve her derde şifa ver. Âmin.');
    healAll();
    F.hud.refresh();
  } finally {
    E.kapat();
    Z.son();
    H.anim.pose = null;
    F.camFix = null;
  }
  if (um) {
    u.a = 4;
    u.n = 0;
    A.give('zemzem', 3);
    toast('Ottomonların için de şişene doldurdun.', icon('su'), null);
    await A.say(null, "Sıra sa'yde. Güneydeki kayalıklara, Safa'ya git.");
  } else toast('Ottomonların tazelendi.', icon('can'), null);
  F.refresh();
  F.save();
}
// ---------- sa'y ----------
const HACER_H = [
  ['Hz. Hâcer', 'Bu ıssız vadide küçük oğlu İsmail ile yalnızdı. Suları bitmişti.'],
  ['Hz. Hâcer', "Safa'ya çıktı, ufka baktı. Kimse yoktu. Merve'ye koştu."],
  ['Hz. Hâcer', 'Vadinin çukurunda yavrusunu göremeyince adımları hızlandı.'],
  ['Hz. Hâcer', 'Yoruldu ama oturmadı. Umut, ayakta kalmaktı.'],
  ['Hz. Hâcer', 'Bir tepeden ötekine... Hem arıyor hem dua ediyordu.'],
  ['Hz. Hâcer', 'Altıncı geçiş. Hâlâ su yok, hâlâ umut var.'],
  ['Zemzem', 'Yedincinin sonunda döndü ki yavrusunun yanında su kaynıyor. O su bugün hâlâ akıyor.'],
];
export async function say7(F, A) {
  const u = Um();
  if (u.a !== 4) {
    await A.say(
      null,
      ihramda()
        ? "Sa'y tavaftan sonra yapılır. Önce sıradaki adımı tamamla."
        : '"Safâ ile Merve Allah\'ın nişânelerindendir." (Bakara, 158) Umre yaparken buradan sa\'ye başlanır.',
    );
    return;
  }
  const W = F.W,
    kd = kadinMi(),
    H0 = F.hac;
  let n = u.n,
    d = n % 2 ? 1 : -1,
    z = -d * 24.6,
    x = 0,
    v = 0,
    faz = 0,
    adN = 0,
    cy = d > 0 ? 0 : PI,
    ilk = 1,
    ker = 0,
    yes = 0,
    yz = '',
    yzT = 0,
    don = 1,
    dt0 = 0,
    ey = 0;
  if (!n) {
    await A.say(null, 'Safa tepesi. "Safâ ile Merve Allah\'ın nişânelerindendir." (Bakara, 158)');
    await A.say(null, "Buradan Merve'ye gidiş bir, oradan dönüş iki sayılır. Yedincisi Merve'de biter.");
  }
  await fade(1);
  music('kabe');
  const E = new Yuz(),
    Z = sahne(F),
    H = F.hero;
  F.hud.yuru(1);
  E.say(n);
  const cam = { p: V(0, 0, 0), l: V(0, 0, 0) };
  if (u.hm) E.hu = Math.max(0.3, u.hs / u.hm);
  const yazi = (k, t, a, m, by, s = 0) => {
      if (yzT > 0 && s <= 0) return;
      if (k === yz && s <= 0) return;
      yz = k;
      yzT = s;
      E.yaz(t, a, m, by);
    },
    kare = dt => {
      const X = SAY.x + x,
        y0 = W.height(X, z);
      F.p.set(X, y0, z);
      F.spd = 0;
      const T = d > 0 ? 0 : PI;
      let q = (T - cy) % 6.2832;
      if (q > PI) q -= 6.2832;
      if (q < -PI) q += 6.2832;
      if (Math.abs(Math.abs(q) - PI) < 0.05) q = PI;
      cy += q * (ilk ? 1 : 1 - Math.exp(-2.6 * dt));
      const cp = V(X * 0.55 + SAY.x * 0.45 - sn(cy) * 4.3, y0 + 2.35, z - cs(cy) * 4.3),
        cl = V(X + sn(cy) * 3, y0 + 1.05, z + cs(cy) * 3),
        k = ilk ? 1 : 1 - Math.exp(-7 * dt);
      ilk = 0;
      cam.p.lerp(cp, k);
      cam.l.lerp(cl, k);
      F.camFix = { p: cam.p, l: cam.l, k: 60 };
    };
  kare(0);
  F.ry = cy;
  H.position.copy(F.p);
  F.camUp(1, true);
  await fade(0);
  const kdon = Math.atan2(KB.x - SAY.x, KB.z - z);
  const duaBas = () => {
    don = 1;
    dt0 = 0;
    H.anim.pose = 'dua';
    E.tus('Dua et', 'dua');
    const s = d < 0 ? 'Safa' : 'Merve';
    yz = '';
    yzT = 0;
    E.yaz(`${s} · ${n}/7`, "Kâbe'ye dön, ellerini aç", 'Allâhu Ekber. Lâ ilâhe illallah.', 1);
  };
  duaBas();
  const son = await Z.iz(dt => {
    dt = Math.min(dt, 0.05);
    if (E.vaz) return 'ara';
    yzT -= dt;
    if (don) {
      dt0 += dt;
      v = damp(v, 0, 8, dt);
      kare(dt);
      F.hizA = 0;
      F.ry = dampA(F.ry, Math.atan2(KB.x - F.p.x, KB.z - F.p.z), 7, dt);
      if ((E.vur && dt0 > 0.5) || (E.oto && dt0 > 1.8)) {
        don = 0;
        H.anim.pose = null;
        E.tus(null);
        E.husu(0.05);
        sfx('nota' + (1 + (n % 3)), { g: 0.6 });
        if (n >= 7) return 'tamam';
        const T = HACER_H[n];
        yazi('h' + n, `${n + 1}. gidiş · ${T[0]}`, d < 0 ? "Safa'dan Merve'ye" : "Merve'den Safa'ya", T[1], 0, 5.5);
      }
      return;
    }
    const up = Math.max(-1, Math.min(1, -IN.y)),
      yesil = z > SAY.y0 && z < SAY.y1;
    if (yesil !== !!yes) {
      yes = yesil ? 1 : 0;
      if (yes && !kd) {
        E.tus('Hervele', 'geri');
        E.ti.replaceChildren(icon('ileri'));
        yazi('hv' + n, 'Yeşil ışıklar', 'Hervele: canlı ve çalımlı yürü', 'Düğmeye basılı tut.', 0, 2.6);
      } else if (yes) yazi('hv' + n, 'Yeşil ışıklar', 'Sakin adımlarla yürü', 'Hervele yalnız erkekler içindir. Hanımlar kendi hâlinde yürür.', 0, 3);
      else {
        if (!kd && E.acik && ey < 0.5 && !E.oto) E.husu(-0.04);
        E.tus(null);
        ey = 0;
      }
    }
    const hv = yes && !kd && (E.bas || E.oto);
    if (hv) {
      ey += dt;
      E.husu(0.04 * dt);
    }
    const hz = hv ? 4.2 : 2.6 * (E.oto ? 1.12 : 1 + (up > 0 ? up * 0.38 : up * 0.75));
    v = damp(v, hz, 5, dt);
    let dx = -d * IN.x * 2.4;
    const yk = H0?.yakin(F.p.x, F.p.z);
    if (yk && yk[0] < 0.72) {
      dx += (F.p.x >= yk[1] ? 1 : -1) * 2.8;
      v = damp(v, 1.1, 6, dt);
      if (!E.oto) {
        E.husu(-0.08 * dt);
        if (ker < G.t && yk[0] < 0.5) {
          ker = G.t + 9;
          yazi('yol', 'Kalabalık', 'Yavaşça, kimseyi itmeden', 'Biraz yana kay, yer açılır.', 0, 2);
        }
      }
    } else if (E.oto) dx = (-d * 1.6 - x) * 0.8;
    x = Math.max(-3.3, Math.min(3.3, x + dx * dt));
    z += d * v * dt;
    kare(dt);
    F.ry = dampA(F.ry, Math.atan2(dx * 0.7, d * v), 9, dt);
    F.hizA = v;
    faz += v * dt;
    const ad = (faz / 1.05) | 0;
    if (ad !== adN) {
      adN = ad;
      sfx('adim_tahta', { g: 0.5 });
    }
    E.dol((d * z + 24.6) / 49.2);
    if (yzT <= 0 && !yes) {
      const f = (d * z + 24.6) / 49.2;
      if (f > 0.6 || f < 0.3) {
        const i = (n * 2 + (f > 0.5 ? 1 : 0)) % ZIKIR.length;
        yazi('z' + n + (f > 0.5), `${n + 1}. gidiş`, ZIKIR[i][0], ZIKIR[i][1]);
      }
    }
    if (z * d >= 24.6) {
      z = d * 24.6;
      n++;
      u.n = n;
      u.hs += E.hu;
      u.hm++;
      E.say(n);
      E.tus(null);
      yes = 0;
      d = -d;
      sfx('gorev', { g: 0.5 });
      buzz(20);
      F.save();
      duaBas();
    }
  });
  H.anim.pose = null;
  F.hizA = null;
  E.kapat();
  Z.son();
  F.hud.yuru(0);
  await fade(1);
  const X = SAY.x - 1,
    zz = z > 0 ? 23.2 : -22.2;
  F.p.set(X, W.height(X, zz), zz);
  F.ry = -PI / 2;
  F.camFix = null;
  F.cam.yaw = PI / 2;
  F.snap();
  F.muzik(1);
  await fade(0);
  if (son === 'ara') {
    toast(`Ara verdin. ${n} gidiş sayıldı.`, icon('vakit'), null);
    F.refresh();
    F.save();
    return;
  }
  u.a = 5;
  u.n = 0;
  await A.say(null, "Yedincisi Merve'de bitti. Ayakların yorgun, yüzün aydınlık.");
  await A.say(null, 'Son bir adım kaldı: saçını kısaltıp ihramdan çıkacaksın. ' + (kd ? 'Zehra Abla hemen yanında.' : 'Berber hemen yanında.'));
  F.refresh();
  F.save();
}
// ---------- saç kısaltma ve bitiş ----------
export async function sac(F, A) {
  const u = Um(),
    kd = kadinMi(),
    I = kd ? P.zehra : P.berber;
  if (u.a !== 5) {
    await A.say(
      I,
      ihramda()
        ? 'Daha vakti var. Önce sıradaki adımları tamamla, seni burada bekliyorum.'
        : kd
          ? 'Umresini bitiren hanımlara burada yardım ediyorum. Saçın ucundan parmak ucu kadar, o kadar.'
          : 'Makasım keskin, elim hafiftir! Umresini bitiren buraya gelir.',
    );
    return;
  }
  await A.say(
    I,
    kd
      ? 'Allah kabul etsin güzel kardeşim! Gel, perdenin ardına geçelim. Saçının ucundan bir parmak ucu kadar keseceksin.'
      : 'Allah kabul etsin yiğidim! Otur bakalım. Saçından biraz kısaltacağız.',
  );
  await fade(1);
  for (let i = 0; i < 4; i++) {
    sfx('makas', { g: 0.7, r: 0.95 + r() * 0.15 });
    await wait(0.36);
  }
  const hs = u.hm ? u.hs / u.hm : 0.8,
    y = hs >= 0.82 ? 3 : hs >= 0.55 ? 2 : 1,
    ilk = !u.kac;
  Object.assign(u, { a: 0, n: 0, iz: 0, kac: u.kac + 1, hs: 0, hm: 0 });
  F.kahraman(kilik());
  S.nam.huz = 9;
  healAll();
  await wait(0.3);
  await fade(0);
  music('bereket', { once: true });
  F.fx.emit({
    kind: 'star',
    n: 60,
    p: V(F.p.x, F.p.y + 1, F.p.z),
    r: 0.9,
    sp: [1, 3.4],
    v: [0, 1.5, 0],
    c: ['#fff2c0', '#ffd15c', '#ffffff'],
    s: [0.2, 0.5],
    life: [0.9, 2],
  });
  buzz(60);
  await A.say(I, 'İhramdan çıktın, umren tamam! Yüzün nasıl da parlıyor.');
  const pr = Math.round((ilk ? 1500 : 500) * (0.8 + y * 0.1) + avgLv() * 20),
    es = ilk
      ? [
          ['zemzem', 3],
          ['hurma', 10],
          ['gok_yag', 3],
          ['ceviz', 2],
        ]
      : [
          ['zemzem', 2],
          ['hurma', 4],
          ['altin_yag', 2],
        ];
  S.money += pr;
  for (const [k, n] of es) give(k, n);
  save();
  F.hud.refresh();
  const yl = h(
    'div',
    'yld',
    [1, 2, 3].map(i => {
      const e = icon('yildiz', i <= y ? 'on' : '');
      e.style.animationDelay = i * 0.16 + 's';
      return e;
    }),
  );
  await modal(
    'Umren mübarek olsun!',
    h(
      'div',
      'nod',
      yl,
      h('p', 'sb', ilk ? 'İlk umreni tamamladın. Allah kabul etsin.' : `Bu ${u.kac}. umren. Allah kabul etsin.`),
      h(
        'div',
        'osrs',
        satir(icon('akce'), `${pr} akçe`),
        es.map(([k, n]) => satir(itIcon(ITEMS[k]), `${ITEMS[k].n} ×${n}`)),
        satir(icon('isik'), 'Huzur: 9 savaş'),
      ),
    ),
    'Elhamdülillah',
  );
  set('q_umre');
  if (ilk) {
    await A.say(null, 'Omzunda bir kanat sesi duydun. Taçlı bir kuş, uzun gagasıyla başını eğip seni selamladı.');
    await A.say(null, 'Hüthüt... Haber getiren kuş. Belli ki senin haberini uzaklara götürmek istiyor.');
    A.cry('huthut');
    A.hediyeYaren('huthut', Math.max(10, Math.min(55, Math.round(avgLv() + 1))));
    await wait(0.8);
  }
  await A.say(I, ilk ? 'Giderken arkana bakma derler ama sen bak. Buraya bir kez gelen, hep geri gelmek ister.' : 'Yine bekleriz. Kapı hep açık.');
  F.refresh();
  F.save();
}
/** yolda ve şehirde ihramlıyken: telbiye fısıltısı ve ilk görüş */
export function umreTik(F, dt) {
  if (F.busy) return;
  const z = F.zone;
  if (z === 'mekke' && !fl('kabe0') && haremde(F.p.x, F.p.z, -2.5) && F.grace <= 0) {
    ilkGorus(F, F.A);
    return;
  }
  if (!ihramda() || S.umre.a !== 1 || S.umre.n || F.W.Z.indoor) return;
  F.tlb = (F.tlb ?? 9) - dt * (F.spd > 1 ? 1 : 0.4);
  if (F.tlb < 0) {
    F.tlb = 22;
    F.tli = ((F.tli ?? -1) + 1) % 4;
    const [a, b] = TELBIYE[F.tli];
    toast(`${a}. ${b}`, icon('dua'), null);
    sfx('nota' + (1 + (F.tli % 3)), { g: 0.3 });
  }
}
/** ihramlıyken kapalı yönler */
export const ihramYol = e => ihramda() && (e.to === 'bozkir' || (e.to === 'yol_mekke' && S.umre.a > 1));
