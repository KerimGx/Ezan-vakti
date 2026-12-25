// Namaz: rekâtların adımları, huzur halkası, imam ve cemaatle uyum, tesbihat, dua
import * as THREE from 'three';
import { G, wait, tween, damp } from '../core.js';
import { Geo } from '../world/kit.js';
import { Actor } from '../gfx/models.js';
import { U } from '../gfx/materials.js';
import { Q } from '../world/world.js';
import { KIBLE } from '../world/cami.js';
import { SAF0, SAFA, CD, onDuvar } from '../world/camiic.js';
import { S, SET, healAll, avgLv, buzz, save, set, fl, kilik } from './state.js';
import { KB, kp, IMAMYER } from '../world/mekke.js';
import { SAF, A0 } from './hac.js';
import { ZONES } from '../world/zones.js';
import { VAKIT, simdiki, cumaMi, yaz, gunN } from './vakit.js';
import { ITEMS } from '../data/items.js';
import { h, html, icon, itIcon, btn, root, pause } from '../ui/dom.js';
import { toast, toastSil, fade, confirm, modal } from '../ui/hud.js';
import { sfx, music } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  PI = Math.PI;
// ---------- rekâtlar ----------
const TKB = 'Allâhu Ekber',
  TKBM = 'Allah en büyüktür.',
  SURE = [
    ['İhlâs', 'De ki: O Allah birdir.'],
    ['Kevser', 'Rabbin için namaz kıl.'],
    ['Asr', 'Birbirine hakkı ve sabrı öğütleyenler başka.'],
    ['Felak', 'Sabahın Rabbine sığınırım.'],
    ['Nâs', 'İnsanların Rabbine sığınırım.'],
    ['Nasr', 'Rabbini överek tesbih et.'],
  ];
const FATIHA = "Hamd, âlemlerin Rabbi Allah'a mahsustur.",
  SUB = "Allah'ım, seni hamdinle tesbih ederim.";
/** bir namazın adım listesi. o: {n, tur: farz|sunnet|vitir, gayr, cem, sesli} */
export function adimlar(o) {
  const L = [],
    n = o.n;
  for (let i = 1; i <= n; i++) {
    const zamm = o.tur !== 'farz' || i <= 2,
      sub = i === 1 || (o.gayr && i === 3),
      su = o.sure ? o.sure[(i - 1) % o.sure.length] : SURE[(i * 5 + (S.gun || 1) * 3 + n) % SURE.length],
      son = i === n,
      R = `${i}. rekât`;
    const oku = o.cem
      ? sub
        ? 'Sübhâneke, sonra imamı dinle'
        : o.sesli && i <= 2
          ? 'İmam okuyor, huzurla dinle'
          : 'İmamın ardında sessizce bekle'
      : [sub && 'Sübhâneke', 'Fâtiha', zamm && su[0] + ' sûresi'].filter(Boolean).join(', ');
    L.push({ i, b: 'kiyam', p: 'kiyam', g: TKB, t: `${R} · Kıyam`, z: oku, m: sub ? SUB : zamm && !o.cem ? su[1] : FATIHA, s: sub ? 3.1 : zamm ? 2.7 : 2.1 });
    if (o.tur === 'vitir' && son)
      L.push({
        i,
        b: 'tekbir',
        p: 'kiyam',
        ara: 'tekbir',
        g: TKB,
        t: `${R} · Kunut`,
        z: 'Kunut duaları',
        m: "Allah'ım, senden yardım ister, bağışlanma dileriz.",
        s: 2.8,
      });
    L.push(
      { i, b: 'ruku', p: 'ruku', g: TKB, t: `${R} · Rükû`, z: "Sübhâne Rabbiye'l-azîm", m: 'Yüce Rabbimi tesbih ederim.', s: 1.5, uc: 3 },
      { i, b: 'kiyam', p: 'dik', g: "Semi'allâhu limen hamideh", t: `${R} · Doğrulma`, z: "Rabbenâ leke'l-hamd", m: 'Rabbimiz, hamd yalnız sanadır.', s: 0.95 },
    );
    const sc = k => ({
      i,
      b: 'secde',
      p: 'secde',
      g: TKB,
      t: `${R} · ${k}. secde`,
      z: "Sübhâne Rabbiye'l-a'lâ",
      m: 'En yüce olan Rabbimi tesbih ederim.',
      s: 1.45,
      uc: 3,
    });
    L.push(sc('1'), { i, b: 'otur', p: 'otur', g: TKB, t: `${R} · Kısa oturuş`, z: 'Bir nefes kadar otur', m: 'Beden de kalp de sakinleşsin.', s: 0.7 }, sc('2'));
    if (son)
      L.push({
        i,
        b: 'otur',
        p: 'otur',
        g: TKB,
        t: 'Son oturuş',
        z: 'Ettehiyyâtü, Salli, Bârik, Rabbenâ',
        m: 'Rabbimiz, bize dünyada da âhirette de iyilik ver.',
        s: 3.4,
      });
    else if (i % 2 === 0)
      L.push({
        i,
        b: 'otur',
        p: 'otur',
        g: TKB,
        t: `${R} · Oturuş`,
        z: 'Ettehiyyâtü' + (o.gayr ? ', Salli, Bârik' : ''),
        m: "Selam bize ve Allah'ın iyi kullarına olsun.",
        s: o.gayr ? 2.6 : 2.1,
      });
  }
  return L;
}
/** vaktin bölümleri: sünnet, farz, son sünnet, vitir */
export function bolumler(v, o) {
  if (o.nafile) return [{ tur: 'sunnet', n: 2, ...o.nafile }];
  const L = [],
    N = v.n.toLocaleLowerCase('tr-TR'),
    cuma = o.cuma;
  const niyet = ne => `Niyet ettim Allah rızası için ${cuma ? 'cuma' : N} namazının ${ne} kılmaya`;
  if (o.sunnet && v.on) L.push({ ad: 'İlk sünnet', n: v.on, tur: 'sunnet', gayr: v.gayr, niyet: niyet(v.son ? 'ilk sünnetini' : 'sünnetini') });
  if (cuma) L.push({ hutbe: 1 });
  L.push({
    ad: 'Farz',
    n: cuma ? 2 : v.farz,
    tur: 'farz',
    cem: o.cem,
    sesli: cuma || v.sesli,
    niyet: niyet(o.kaza ? 'farzını kaza olarak' : 'farzını') + (o.cem ? ', uydum imama' : ''),
  });
  if (o.sunnet && v.son) L.push({ ad: 'Son sünnet', n: cuma ? 4 : v.son, tur: 'sunnet', niyet: niyet(v.on ? 'son sünnetini' : 'sünnetini') });
  if (o.sunnet && v.vitir) L.push({ ad: 'Vitir', n: 3, tur: 'vitir', niyet: 'Niyet ettim Allah rızası için vitir namazını kılmaya' });
  return L;
}
export const rekatN = (v, sunnet, cuma) => (cuma ? 2 + (sunnet ? 8 : 0) : v.farz + (sunnet ? v.on + v.son + v.vitir : 0));
// ---------- ekran ----------
const TUS = [
  ['kiyam', 'Kıyam'],
  ['ruku', 'Rükû'],
  ['secde', 'Secde'],
  ['otur', 'Oturuş'],
];
class Ekran {
  constructor(o) {
    this.o = o;
    this.Q = [];
    this.t = h('small', '');
    this.z = h('b', '');
    this.m = h('span', '');
    this.bi = h('i');
    this.nb = h('div', 'nb', this.bi);
    this.kart = h('div', 'nk', this.t, this.z, this.m, this.nb);
    this.b = {};
    this.dort = h(
      'div',
      'nt',
      TUS.map(([k, n], i) => {
        const e = (this.b[k] = h('div', 'nd touch', icon(k), h('span', '', n)));
        e.addEventListener('pointerdown', x => {
          x.stopPropagation();
          this.bas(k);
        });
        return e;
      }),
    );
    this.tek = h('div', 'nt', (this.tb = h('div', 'nd tek touch', (this.ti = h('span', 'ti')), (this.tn = h('span', '')))));
    this.tb.addEventListener('pointerdown', x => {
      x.stopPropagation();
      this.bas(this.tk);
    });
    this.hs = h('i');
    this.dt = h('div', 'nr');
    this.yan = h('div', 'ny', h('div', 'nh', icon('isik'), h('div', 'bar', this.hs), h('small', '', 'Huşû')), this.dt);
    this.ot = btn('soft sm', '', () => {
      this.oto = !this.oto;
      this.otoYaz();
    });
    this.oto = !!SET.oto;
    this.otoYaz();
    this.br = btn('soft sm', 'Bırak', async () => {
      if (this.sor) return;
      this.sor = 1;
      const c = await confirm('Namazı yarıda bırakmak istiyor musun?', 'Bırak', 'Devam et');
      this.sor = 0;
      if (c) this.vaz = 1;
    });
    this.el = h('div', 'nmz', this.kart, this.yan, h('div', 'nx2', this.ot, this.br), this.dort, this.tek);
    root().append(this.el);
    this.kd = e => {
      const k = { 1: 'kiyam', 2: 'ruku', 3: 'secde', 4: 'otur', arrowup: 'kiyam', arrowright: 'ruku', arrowdown: 'secde', arrowleft: 'otur' }[e.key.toLowerCase()];
      if (e.repeat) return;
      if (this.tk && (e.key === ' ' || e.key === 'e' || e.key === 'Enter')) this.bas(this.tk);
      else if (k) this.bas(k);
    };
    addEventListener('keydown', this.kd);
    this.goster(null);
    this.pu = 0;
    this.mx = 0;
    this.husu();
  }
  otoYaz() {
    this.ot.textContent = this.oto ? 'Kendim kılayım' : 'Kendiliğinden';
  }
  bas(k) {
    this.Q.push(k);
    const e = k === this.tk ? this.tb : this.b[k];
    if (e) {
      e.classList.remove('vur');
      void e.offsetWidth;
      e.classList.add('vur');
    }
  }
  al() {
    return this.Q.shift();
  }
  goster(k, n) {
    this.tk = k && k !== 'dort' ? k : null;
    this.dort.classList.toggle('yok', k !== 'dort');
    this.tek.classList.toggle('yok', !this.tk);
    if (this.tk) {
      this.ti.replaceChildren(icon(k));
      this.tn.textContent = n;
    }
  }
  yaz(t, z, m, buyuk) {
    this.t.textContent = t || '';
    this.z.textContent = z || '';
    this.m.textContent = m || '';
    this.kart.classList.toggle('by', !!buyuk);
    this.kart.classList.toggle('uz', (z || '').length > 34);
  }
  /** sıradaki düğmeyi parlat */
  isik(k) {
    for (const q in this.b) this.b[q].classList.toggle('sn', q === k);
    this.tb.classList.toggle('sn', !!k && k === this.tk);
  }
  dol(k) {
    this.bi.style.width = k * 100 + '%';
    this.nb.classList.toggle('ok', k >= 1);
  }
  husu() {
    this.hs.style.width = (this.mx ? this.pu / this.mx : 0) * 100 + '%';
  }
  puan(x) {
    this.pu += x;
    this.mx++;
    this.husu();
  }
  rek(i, n) {
    this.dt.replaceChildren(...Array.from({ length: n }, (_, k) => h('i', k < i - 1 ? 'ok' : k === i - 1 ? 'su' : '')));
  }
  kapat() {
    removeEventListener('keydown', this.kd);
    this.el.remove();
  }
}
// ---------- bir bölümü kıl ----------
async function kil(C, sg) {
  const { F, E, H } = C,
    L = adimlar(sg),
    iz = C.iz,
    acemi = S.nam.n < 4,
    im = sg.cem ? C.imam : null,
    sp = (a, p) => {
      a.anim.pose = p;
    },
    hoca = (p, s) => {
      if (im) sp(im.a, p);
      C.dalga(p, s, !!sg.cem);
    };
  const dur = t => {
    let u = 0;
    return iz(dt => {
      u += dt;
      if (E.vaz) return 'vaz';
      if (u >= t) return 1;
    });
  };
  E.rek(1, sg.n);
  E.dol(0);
  sp(H, 'dik');
  C.H = H;
  hoca('dik');
  C.kamera(1);
  E.goster('tekbir', 'Tekbir al');
  E.yaz(
    `${C.ad} · ${sg.ad}`,
    sg.niyet,
    sg.cem ? 'İmamla birlikte tekbir al.' : H.anim.kadin ? 'Ellerini omuz hizasına kaldır, tekbir al.' : 'Ellerini kulaklarına kaldır, tekbir al.',
  );
  E.Q.length = 0;
  let t = 0;
  let v = await iz(dt => {
    t += dt;
    if (E.vaz) return 'vaz';
    if (E.al() === 'tekbir' || (E.oto && t > 1.3)) return 1;
    E.isik(t > 1.2 ? 'tekbir' : null);
  });
  if (v === 'vaz') return 'vaz';
  const tekbir = async () => {
    sp(H, 'tekbir');
    hoca('tekbir');
    sfx('kumas');
    E.goster(null);
    E.yaz('Tekbir', TKB, TKBM, 1);
    buzz(12);
    return dur(1.05);
  };
  if ((await tekbir()) === 'vaz') return 'vaz';
  for (let k = 0; k < L.length; k++) {
    const s = L[k],
      tek = s.b === 'tekbir';
    let hata = 0,
      gec = 0;
    if (k) {
      // geçiş: imam tekbir alır, oyuncu doğru duruşa geçer
      const erken = E.erk === s.b;
      E.erk = null;
      E.goster(tek ? 'tekbir' : 'dort', 'Tekbir al');
      if (sg.cem) {
        hoca(s.ara || s.p);
        sfx('kumas', { g: 0.5 });
        E.yaz(`${s.t}`, s.g, s.g === TKB ? TKBM : 'Allah, kendisine hamd edeni işitir.', 1);
      } else E.yaz(s.t, tek ? 'Tekbir al, ellerini yeniden bağla' : k && s.b === 'kiyam' ? 'Doğrul' : 'Sırada: ' + (TUS.find(q => q[0] === s.b)?.[1] || ''), '');
      t = 0;
      if (!erken)
        v = await iz(dt => {
          t += dt;
          if (E.vaz) return 'vaz';
          const b = E.al();
          if (b) {
            if (b === s.b) return 1;
            if (!hata) {
              hata = 1;
              sfx('hayir', { g: 0.5 });
            }
            E.m.textContent = `Sırada ${tek ? 'tekbir' : TUS.find(q => q[0] === s.b)[1].toLocaleLowerCase('tr-TR')} var.`;
            E.isik(s.b);
          }
          if (E.oto && t > 0.42) return 1;
          if (acemi || t > 1.7) E.isik(s.b);
          if (t > 2.8) gec = 1;
        });
      else v = 1;
      if (v === 'vaz') return 'vaz';
      E.isik(null);
      if (tek) {
        if ((await tekbir()) === 'vaz') return 'vaz';
      }
      sp(H, s.p);
      if (tek) hoca(s.p);
      sfx('kumas');
      if (!sg.cem) E.yaz(s.t, s.g, '', 1);
      buzz(8);
      if (s.p === 'secde') sfx('hali', { g: 0.8 });
      if (s.i !== L[k - 1].i) {
        E.rek(s.i, sg.n);
        C.kamera(s.i);
      }
    } else {
      sp(H, 'kiyam');
      hoca('kiyam');
    }
    // huzur halkası: zikir tamamlanana dek dur
    E.goster('dort');
    E.yaz(s.t, s.z, s.m);
    E.Q.length = 0;
    E.erk = null;
    t = 0;
    const D = s.s * (E.oto ? 0.8 : 1) * C.hz;
    let ac = 0;
    v = await iz(dt => {
      t += dt;
      if (E.vaz) return 'vaz';
      const q = Math.min(1, t / D);
      E.dol(q);
      const b = E.al();
      if (b) {
        const nx = L[k + 1];
        if (q > 0.8 && nx && nx.b === b) E.erk = b;
        else if (b !== s.b && !ac) {
          ac = 1;
          E.m.textContent = sg.cem ? 'İmamı bekle, acele yok.' : 'Acele etme, zikrini tamamla.';
        }
      }
      if (s.uc) {
        const u = Math.min(s.uc, 1 + Math.floor(q * s.uc * 0.999));
        if (C.uc !== u) {
          C.uc = u;
          E.t.textContent = `${s.t} · ${u}/${s.uc}`;
        }
      }
      if (q >= 1) return 1;
    });
    C.uc = 0;
    if (v === 'vaz') return 'vaz';
    E.puan(Math.max(0.2, 1 - hata * 0.45 - (gec ? 0.2 : 0) - ac * 0.35) * (E.oto ? 0.8 : 1));
    if (!hata && !ac) C.nur();
  }
  // selam
  E.goster('selam', 'Selam ver');
  E.yaz('Selam', 'Önce sağa, sonra sola', 'Namaz selamla biter.');
  E.Q.length = 0;
  t = 0;
  v = await iz(dt => {
    t += dt;
    if (E.vaz) return 'vaz';
    if (E.al() === 'selam' || (E.oto && t > 0.5)) return 1;
    E.isik(acemi || t > 1.4 ? 'selam' : null);
  });
  if (v === 'vaz') return 'vaz';
  E.isik(null);
  E.goster(null);
  for (const y of [-1, 1]) {
    H.anim.selam = y;
    if (im) im.a.anim.selam = y;
    if (sg.cem) C.dalga(null, y, 1);
    E.yaz(y < 0 ? 'Sağa selam' : 'Sola selam', 'Es-selâmü aleyküm ve rahmetullâh', "Allah'ın selamı ve rahmeti üzerinize olsun.", 1);
    sfx('kumas', { g: 0.5 });
    if ((await dur(1.55)) === 'vaz') return 'vaz';
  }
  H.anim.selam = 0;
  if (im) im.a.anim.selam = 0;
  C.dalga(null, 0, 1);
  return dur(0.5);
}
/** 33 taneli tespih: basılı tut ya da dokun */
export async function tespih(
  C,
  L = [
    ['Sübhânallah', "Allah'ı tesbih ederim."],
    ['Elhamdülillah', "Hamd Allah'a mahsustur."],
    ['Allâhu Ekber', 'Allah en büyüktür.'],
  ],
) {
  const N = 33,
    el = h('div', 'tsp'),
    say = h('b', ''),
    ad = h('span', ''),
    an = h('small', ''),
    T = [];
  let ho = 0,
    gec = 0;
  const svg = html(
    'tss',
    `<svg viewBox="-50 -50 100 104">${Array.from({ length: N }, (_, i) => {
      const a = ((i + 1) / (N + 1)) * 6.283;
      return `<circle cx="${(Math.sin(a) * 42).toFixed(2)}" cy="${(Math.cos(a) * 42).toFixed(2)}" r="3.300"/>`;
    }).join(
      '',
    )}<path d="M0 40v7M0 47l-3.500 7M0 47l3.500 7M0 47v7" stroke="#e8c98a" stroke-width="1.600" fill="none" stroke-linecap="round"/><circle cx="0" cy="42" r="2.600" fill="#e8c98a"/></svg>`,
  );
  T.push(...[...svg.querySelectorAll('circle')].slice(0, N));
  el.append(
    svg,
    h('div', 'tso', say, ad, an),
    h('div', 'tsk', 'Basılı tut ya da dokun'),
    btn('soft sm', 'Geç', () => {
      gec = 1;
    }),
  );
  const tap = h('div', 'tapall');
  tap.addEventListener('pointerdown', () => {
    ho = 1;
    vur++;
  });
  for (const x of ['pointerup', 'pointercancel', 'pointerleave'])
    tap.addEventListener(x, () => {
      ho = 0;
    });
  const kd = e => {
    if (e.key === ' ' || e.key === 'e') {
      ho = e.type === 'keydown' ? 1 : 0;
      if (!e.repeat && ho) vur++;
    }
  };
  addEventListener('keydown', kd);
  addEventListener('keyup', kd);
  let vur = 0;
  root().append(tap, el);
  el.style.zIndex = 20;
  window.__tespih = v => {
    ho = v;
  };
  let top = 0;
  try {
    for (const [a, b] of L) {
      ad.textContent = a;
      an.textContent = b;
      T.forEach(c => c.classList.remove('ok'));
      let n = 0,
        u = 0;
      const v = await C.iz(dt => {
        if (C.E?.vaz || gec) return 'gec';
        if (vur) {
          vur = 0;
          u += 1;
        }
        const hz = ho ? 21 : SET.oto || C.E?.oto ? 24 : 0;
        u += hz * dt;
        while (n < N && u >= n + 1) {
          T[n].classList.add('ok');
          n++;
          if (n % 3 === 1) {
            sfx('tik', { g: 0.35, r: 1.25 });
            buzz(5);
          }
        }
        say.textContent = n;
        if (n >= N) return 1;
      });
      if (v === 'gec') break;
      top++;
      sfx('nota' + top, { g: 0.6 });
      await wait(0.35);
    }
  } finally {
    removeEventListener('keydown', kd);
    removeEventListener('keyup', kd);
    tap.remove();
    el.remove();
    window.__tespih = null;
  }
  return top;
}
const DUA = [
  ['Ailem için', 'Rabbim, anneme, babama ve sevdiklerime sağlık, huzur ver.'],
  ['Ottomonlarım için', 'Rabbim, yol arkadaşlarımı koru; hiçbiri incinmesin, hiçbiri yalnız kalmasın.'],
  ['Bütün dünya için', 'Rabbim, bütün çocukların geceleri aydınlık, sofraları bereketli olsun.'],
];
const HUTBE = [
  ['Kardeşlerim, bugün emanetten söz edelim. Ağaç emanet, su emanet, yol arkadaşlarımız emanet.', 'Emanete iyi bakan, onu verenin hatırını saymış olur.'],
  ['Kardeşlerim, yol uzun olunca insan yorulur. Bizi yolda tutan, birbirimize uzattığımız eldir.', 'Bu hafta küs olduğunuz biri varsa ilk selamı siz verin.'],
  ['Kardeşlerim, fener kendisi için yanmaz. Işığı hep başkasının yoluna düşer.', 'İyilik de böyledir. Az olsun, sürekli olsun.'],
  ['Kardeşlerim, korkmak ayıp değildir. Korkan kalp duaya daha yakındır.', 'Karanlıkta kalan birini görürseniz yanına oturun. Bazen bir ışık, bir de dost yeter.'],
];
// ---------- akış ----------
/** o: {yer: 'cami'|'acik', v, kaza, sunnet} → kılındıysa sonuç, bırakıldıysa null */
export async function namaz(F, A, o) {
  const W = F.W,
    v = o.v,
    cami = o.yer === 'cami',
    hr = o.yer === 'harem',
    nf = o.nafile,
    cuma = (cami || hr) && !nf && !o.kaza && v.id === 'ogle' && cumaMi(),
    kadin = /[24]$/.test(S.hero),
    cem = (cami || hr) && !nf && !o.kaza,
    p0 = { x: F.p.x, z: F.p.z, ry: F.ry };
  let E = null,
    cb = null,
    son = null,
    hali = null;
  const n = cami || (hr && cem) ? F.npcs.find(q => q.d.imam) : null,
    n0 = n && { x: n.x, z: n.z, ry: n.ry },
    dal = [];
  let kt = 0,
    k0 = null,
    k1 = null;
  await fade(1);
  music(null);
  toastSil();
  const dvr = cami ? W.mesh(onDuvar(W.Z.par), 0, 0, CD / 2) : null;
  const saf = kadin ? 3 : 0,
    hA = A0 + 0.5 / SAF[saf],
    yon = cami ? PI : hr ? hA + PI : kibleYon(F);
  F.kahraman(kilik(1));
  const H = F.hero;
  H.anim.bekle = false;
  if (F.follow && !hr)
    F.folYer = cami
      ? { gizle: 1 }
      : (() => {
          const L = 1.25 + F.follow.a.radius * 1.6;
          for (const s of [1, -1]) {
            const x = p0.x + Math.cos(yon) * L * s - Math.sin(yon) * 0.4,
              z = p0.z - Math.sin(yon) * L * s - Math.cos(yon) * 0.4,
              y = W.height(x, z);
            if (W.walkable(x, z, F.p.y) && Math.abs(y - F.p.y) < 0.5 && W.cols.every(c => hyp(c.x - x, c.z - z) > c.r + F.follow.a.radius))
              return { x, z, ry: yon, otur: 1 };
          }
          return { gizle: 1 };
        })();
  if (cami) {
    const saf = kadin ? 4 : 0;
    F.p.set(0.5, 0, SAF0 + saf * SAFA);
    if (n) {
      n.namaz = 1;
      n.a.anim.bekle = false;
      n.a.position.set(0, 0, SAF0 - 1.45);
      n.a.rotation.y = PI;
    }
    F.cemaatDiz?.(1);
  } else if (hr) {
    const [x, z] = kp(hA, SAF[saf]);
    F.p.set(x, W.height(x, z), z);
    if (n) {
      n.namaz = 1;
      n.a.anim.bekle = false;
      n.a.position.set(IMAMYER[0], W.height(...IMAMYER), IMAMYER[1]);
      n.a.rotation.y = A0 + PI;
    }
    if (cem) F.hac?.safKur(1, kadin);
  } else {
    hali = seccadeSer(F, yon);
  }
  F.ry = yon;
  H.position.copy(F.p);
  H.rotation.y = yon;
  F.spd = 0;
  const C = {
    F,
    H,
    imam: n,
    cem: F.cem || [],
    ad: nf ? nf.ad : cuma ? 'Cuma namazı' : `${v.n} namazı${o.kaza ? ' (kaza)' : ''}`,
    hz: 1,
    iz: f =>
      new Promise(res => {
        cb = dt => {
          const x = f(dt);
          if (x !== undefined) {
            cb = null;
            res(x);
          }
        };
      }),
    dalga: (p, s, hep) => {
      for (const c of F.cem || []) if (hep || p === 'dik') dal.push({ t: 0.16 + c.k * 0.42, a: c.a, p, s });
      if (F.hac?.saf && (hep || p === 'dik')) F.hac.dalga(p, s);
    },
    kamera: i => {
      const [p, l] = hr ? haremKam(i, F.p, yon, cem) : cami ? camiKam(i, F.p, kadin) : acikKam(F, yon, i);
      k0 = k1 ? { p: F.camFix.p.clone(), l: F.camFix.l.clone() } : null;
      k1 = { p, l };
      kt = 0;
      if (!k0) {
        F.camFix = { p: p.clone(), l: l.clone(), k: 60 };
        F.camUp(1, true);
      }
    },
    nur: () => {
      F.fx.emit({
        kind: 'glow',
        n: 3,
        p: V(F.p.x, F.p.y + 0.5, F.p.z),
        r: 0.45,
        sp: [0.1, 0.3],
        v: [0, 0.7, 0],
        c: ['#fff2c0', '#ffe0a0'],
        s: [0.14, 0.3],
        life: [0.9, 1.6],
      });
    },
  };
  F.tik = dt => {
    for (let i = dal.length - 1; i >= 0; i--) {
      const d = dal[i];
      if ((d.t -= dt) <= 0) {
        if (d.p) d.a.anim.pose = d.p;
        if (d.s != null) d.a.anim.selam = d.s;
        dal.splice(i, 1);
      }
    }
    if (k1) {
      kt += dt;
      const q = k0 ? Math.min(1, kt / 2.6) : 1,
        e = q * q * (3 - 2 * q),
        sx = Math.sin(kt * 0.22) * 0.22;
      F.camFix.k = 60;
      F.camFix.p.copy(k1.p);
      if (k0 && q < 1) F.camFix.p.lerpVectors(k0.p, k1.p, e);
      F.camFix.p.x += sx * Math.min(1, kt / 3);
      F.camFix.l.copy(k1.l);
      if (k0 && q < 1) F.camFix.l.lerpVectors(k0.l, k1.l, e);
    }
    cb?.(dt);
  };
  const topla = async () => {
    E?.kapat();
    E = null;
    await fade(1);
    F.tik = null;
    cb = null;
    F.folYer = null;
    H.anim.pose = null;
    F.kahraman(kilik());
    if (F.hac?.saf) F.hac.safKur(0);
    if (hali) hali();
    if (dvr) {
      W.scene.remove(dvr);
      dvr.geometry.dispose();
    }
    if (n) {
      n.namaz = 0;
      n.a.anim.pose = null;
      n.a.anim.selam = 0;
      n.a.anim.bekle = true;
      n.a.position.set(n0.x, hr ? W.height(n0.x, n0.z) : 0, n0.z);
      n.a.rotation.y = n0.ry;
      n.want = null;
    }
    F.cemaatDiz?.(0);
    if (!cami) F.p.set(p0.x, W.height(p0.x, p0.z), p0.z);
    F.camFix = null;
    F.muzik();
    F.snap();
  };
  try {
    E = C.E = new Ekran(C);
    window.__namaz = { E, C };
    H.anim.pose = 'dik';
    if (n) n.a.anim.pose = 'dik';
    C.kamera(1);
    await fade(0);
    if (cuma) toast('Bugün Cuma. İmam hutbe okuyacak.', icon('cami'), null);
    const B = bolumler(v, { sunnet: o.sunnet, cem, cuma, kaza: o.kaza, nafile: nf });
    let iptal = 0;
    for (const sg of B) {
      if (sg.hutbe) {
        await hutbe(C, A, kadin);
        continue;
      }
      C.hz = sg.tur === 'farz' ? 1 : 0.86;
      if (sg.cem) {
        E.goster(null);
        E.yaz('Kamet getiriliyor', 'Haydi namaza, haydi kurtuluşa', 'Saflar sıklaşıyor, omuzlar yan yana.', 1);
        C.dalga('dik', 0, 1);
        let t = 0;
        await C.iz(dt => {
          t += dt;
          if (t > 1.9 || E.vaz) return 1;
        });
      }
      if ((await kil(C, sg)) === 'vaz') {
        iptal = 1;
        break;
      }
    }
    if (iptal) {
      await topla();
      await fade(0);
      toast('Namaz yarıda kaldı. Vakit çıkmadan yeniden kılabilirsin.', icon('vakit'), null);
      return null;
    }
    son = { oran: E.mx ? E.pu / E.mx : 1 };
    son.yildiz = son.oran >= 0.9 ? 3 : son.oran >= 0.66 ? 2 : 1;
    E.el.classList.add('hide');
    H.anim.pose = 'otur';
    C.kamera(2);
    if (!nf) await tespih(C);
    H.anim.pose = 'dua';
    if (n) {
      n.a.anim.pose = 'dua';
    }
    C.dalga('dua', null, 1);
    if (hr) C.kamera(3);
    await A.say(null, nf?.son || 'Namazın bitti. Ellerini aç, içinden geçeni söyle.');
    const DL = nf?.dua || DUA,
      q = await A.ask(DL.map(d => d[0]));
    await A.say(null, DL[q][1] + ' Âmin.');
    await topla();
  } catch (e) {
    console.error(e);
    await topla();
    son = null;
  } finally {
    window.__namaz = null;
    E?.kapat();
    if (F.tik) await topla();
  }
  if (!son) {
    await fade(0);
    return null;
  }
  if (nf) {
    healAll();
    F.hud.refresh();
    save();
    await fade(0);
    return son;
  }
  const od = yaz(v, { yildiz: son.yildiz, sunnet: o.sunnet, cemaat: cem, kaza: o.kaza, lv: avgLv() });
  healAll();
  F.hud.refresh();
  save();
  await fade(0);
  await sonuc(F, A, C.ad, son, od, { cem, ...o });
  return { ...son, ...od };
}
async function hutbe(C, A, kadin) {
  const { F, H, E, imam: n } = C,
    hr = !!F.hac,
    L = HUTBE[((S.gun / 7) | 0) % HUTBE.length];
  E.el.classList.add('hide');
  await fade(1);
  H.anim.pose = 'otur';
  for (const c of C.cem) c.a.anim.pose = 'otur';
  if (hr) C.dalga('otur', null, 1);
  n.a.anim.pose = null;
  if (hr) n.a.rotation.y = A0;
  else {
    n.a.position.set(4.55, 1.76, -4.95);
    n.a.rotation.y = -0.25;
  }
  C.kamera('hutbe');
  await fade(0);
  await wait(0.4);
  for (const l of L) await A.say({ n: n.n, m: n.d.m, pt: 0.75 }, l);
  await A.say({ n: n.n, m: n.d.m, pt: 0.75 }, 'Yüce Rabbimiz buyuruyor: "Allah şüphesiz adaleti, iyilik yapmayı, yakınlara bakmayı emreder." (Nahl, 90)');
  await fade(1);
  if (hr) {
    n.a.rotation.y = A0 + PI;
    C.dalga('dik', null, 1);
  } else {
    n.a.position.set(0, 0, SAF0 - 1.45);
    n.a.rotation.y = PI;
  }
  n.a.anim.pose = 'dik';
  H.anim.pose = 'dik';
  for (const c of C.cem) c.a.anim.pose = 'dik';
  E.el.classList.remove('hide');
  C.kamera(1);
  await fade(0);
}
/** ödül kartları */
async function sonuc(F, A, ad, s, od, o) {
  const yl = h(
      'div',
      'yld',
      [1, 2, 3].map(i => {
        const e = icon('yildiz', i <= s.yildiz ? 'on' : '');
        e.style.animationDelay = i * 0.16 + 's';
        return e;
      }),
    ),
    it = (e, t) => h('div', 'osr', e, h('span', '', t));
  sfx('gorev');
  await modal(
    'Allah kabul etsin',
    h(
      'div',
      'nod',
      yl,
      h('p', 'sb', ad + '. ' + (s.yildiz === 3 ? 'Huşû içinde kıldın.' : s.yildiz === 2 ? 'Güzel bir namazdı.' : 'Biraz aceleye geldi. Bir dahaki sefere daha sakin.')),
      h(
        'div',
        'osrs',
        it(icon('akce'), `${od.para} akçe`),
        it(icon('can'), 'Ottomonların dinlendi'),
        od.huz ? it(icon('isik'), `Huzur: ${S.nam.huz} savaşta +%25 tecrübe`) : null,
        o.cem ? it(icon('cami'), 'Cemaat bereketi') : null,
      ),
      h(
        'div',
        'bes',
        VAKIT.map(v => h('div', S.nam.k[v.id] ? 'on' : '', icon(v.ic), v.n)),
      ),
    ),
    gunN() === 5 ? 'Elhamdülillah' : 'Âmin',
  );
  if (!od.tam) return;
  const T = od.tam;
  music('bereket', { once: true });
  F.fx.emit({
    kind: 'star',
    n: 50,
    p: V(F.p.x, F.p.y + 1, F.p.z),
    r: 0.8,
    sp: [1, 3.4],
    v: [0, 1.4, 0],
    c: ['#fff2c0', '#ffd15c', '#ffffff'],
    s: [0.2, 0.5],
    life: [0.9, 1.9],
  });
  buzz(60);
  const im = icon('cami');
  im.style.cssText = 'width:5.4rem;height:5.4rem;color:#1d8b8c;filter:drop-shadow(0 .25rem 0 #0f5f66)';
  await modal(
    'Beş vakit tamam!',
    h(
      'div',
      'nod',
      im,
      h('p', 'sb', T.seriOdul ? `${T.seriOdul}! Seri bereketi de eklendi.` : `Bugünün beş vaktini de kıldın. Seri: ${T.seri} gün`),
      h(
        'div',
        'osrs',
        it(icon('akce'), `${T.para} akçe`),
        T.esya.map(([k, n]) => it(itIcon(ITEMS[k]), `${ITEMS[k].n} ×${n}`)),
      ),
    ),
    'Çok şükür',
  );
  if (T.ilk && !fl('nurkus')) {
    set('nurkus');
    await A.say(null, 'Kubbeden bir kanat sesi geldi. Bembeyaz bir güvercin süzülüp omzuna kondu.');
    await A.say(null, 'Göğsündeki tüyler, her vakit için bir tane, beş küçük ışık gibi parlıyor.');
    A.cry('nurcuk');
    A.hediyeYaren('nurcuk', Math.max(8, Math.min(50, Math.round(avgLv()))));
    save();
    await wait(0.6);
  } else if (S.nam.seri < 3) toast(`${3 - S.nam.seri} gün daha sürdürürsen seri bereketi var.`, icon('yildiz'), null);
}
// ---------- kamera ----------
/** Harem'de: arkadan Kâbe'ye, önden saflara, yukarıdan bütün avluya */
function haremKam(i, p, yon, cem) {
  const a = Math.sin(yon),
    b = Math.cos(yon),
    q = (f, s, y) => V(p.x + a * f - b * s, p.y + y, p.z + b * f + a * s);
  if (i === 'hutbe') return [q(-1.7, 1.3, 1.5), V(IMAMYER[0], p.y + 1.05, IMAMYER[1])];
  return [
    [q(-3.9, 2.3, 1.95), q(8, 1.5, 2.1)],
    cem ? [q(3.3, 2.5, 1.7), q(-0.8, 0, 0.3)] : [q(-0.5, 3.2, 1.5), q(0.35, -0.4, 0.3)],
    [q(-7.5, -3, 7.6), V(KB.x, p.y + 3, KB.z)],
  ][(i - 1) % 3];
}
function camiKam(i, p, kadin) {
  const x = p.x,
    z = p.z;
  if (i === 'hutbe') return [V(1.0, 1.7, -0.4), V(4.1, 1.75, -5)];
  if (kadin)
    return [
      [V(x + 2.9, 2.3, z + 3.6), V(x - 0.3, 0.7, z - 1.8)],
      [V(x - 2.6, 1.7, z - 2.6), V(x, 0.5, z + 0.1)],
      [V(x + 3.4, 1.5, z - 1.6), V(x - 0.2, 0.5, z)],
    ][(i - 1) % 3];
  return [
    [V(x + 1.7, 2.15, z + 3.5), V(x - 0.4, 0.3, z - 0.9)],
    [V(2.7, 1.85, z - 2.6), V(0.2, 0.42, z + 0.3)],
    [V(x - 2.0, 2.15, z + 3.3), V(x + 0.15, 0.3, z - 0.9)],
  ][(i - 1) % 3];
}
function acikKam(F, yon, i) {
  const W = F.W,
    p = F.p,
    ac = [2.5, -2.5, 0.9][(i - 1) % 3];
  let b = null;
  for (const d of [0, 0.35, -0.35, 0.8, -0.8, 1.3, -1.3]) {
    const a = yon + ac + d,
      x = p.x + Math.sin(a) * 3.5,
      z = p.z + Math.cos(a) * 3.5;
    let bad = Math.abs(d) + Math.max(0, W.height(x, z) - p.y - 0.7) * 3;
    for (const c of W.cols) {
      const dx = c.x - p.x,
        dz = c.z - p.z,
        t = dx * Math.sin(a) + dz * Math.cos(a),
        y = Math.abs(dx * Math.cos(a) - dz * Math.sin(a));
      if (t > 0.4 && t < 4.4 && y < c.r + 0.5) bad += 2;
    }
    for (const q of W.boxes)
      for (const t of [1, 2, 3, 4]) {
        const X = p.x + Math.sin(a) * t - q.x,
          Z = p.z + Math.cos(a) * t - q.z;
        if (Math.abs(X * q.c - Z * q.s) < q.w + 0.3 && Math.abs(X * q.s + Z * q.c) < q.d + 0.3) {
          bad += 4;
          break;
        }
      }
    if (F.folYer?.x != null) {
      const dx = F.folYer.x - p.x,
        dz = F.folYer.z - p.z;
      if (Math.abs(((Math.atan2(dx, dz) - a + 9.42) % 6.283) - 3.14) < 1.05) bad += 5;
    }
    if (!b || bad < b.bad) b = { x, z, bad };
  }
  return [V(b.x, Math.max(p.y + 1.7, W.height(b.x, b.z) + 0.8), b.z), V(p.x, p.y + 0.74, p.z)];
}
// ---------- seccade ve kıble ----------
export const kibleYon = F => {
  const Z = F.W.Z,
    p = F.p,
    kb = (x, z) => Math.atan2(KB.x - x, KB.z - z);
  if (F.zone === 'mekke') return kb(p.x, p.z);
  if (Z.par === 'mekke') {
    const q = ZONES.mekke.doors.find(d => d.to === F.zone);
    return kb(q.x, q.z) - (Z.yon || 0);
  }
  return Z.indoor ? KIBLE - (Z.yon || 0) : (Z.kible ?? KIBLE);
};
const halG = () => {
  const g = new Geo(),
    W2 = 0.46,
    L = 0.78,
    c = '#8a2f3f',
    c2 = '#e8c98a',
    c3 = '#27506f';
  g.box(0, -0.02, 0, W2 * 2, 0.04, L * 2, c);
  const f = (p, q) =>
    g.face(
      p.map(([x, z, y = 0.024]) => [x, y, z]),
      q,
    );
  f(
    [
      [-W2 + 0.05, L - 0.06],
      [W2 - 0.05, L - 0.06],
      [W2 - 0.05, -L + 0.06],
      [-W2 + 0.05, -L + 0.06],
    ],
    c2,
  );
  f(
    [
      [-W2 + 0.09, L - 0.1],
      [W2 - 0.09, L - 0.1],
      [W2 - 0.09, -L + 0.1],
      [-W2 + 0.09, -L + 0.1],
    ].map(q => [...q, 0.027]),
    c3,
  );
  f(
    [
      [-0.3, L - 0.16],
      [0.3, L - 0.16],
      [0.3, -0.28],
      [0.16, -0.5],
      [0, -0.66],
      [-0.16, -0.5],
      [-0.3, -0.28],
    ].map(q => [...q, 0.03]),
    c,
  );
  f(
    [
      [0, -0.2],
      [0.1, -0.32],
      [0, -0.46],
      [-0.1, -0.32],
    ].map(q => [...q, 0.033]),
    c2,
  );
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) g.box(-W2 + 0.06 + i * 0.076, -0.015, s * (L + 0.04), 0.016, 0.012, 0.08, '#f6ead0');
  return g;
};
function seccadeSer(F, yon) {
  const W = F.W,
    m = W.mesh(halG(), 0, 0, 0),
    s = Math.sin(yon),
    c = Math.cos(yon),
    x = F.p.x + s * 0.3,
    z = F.p.z + c * 0.3,
    q = (u, v) => W.height(x + c * u + s * v, z - s * u + c * v);
  const on = q(0, 0.7),
    ar = q(0, -0.7),
    sa = q(0.42, 0),
    so = q(-0.42, 0);
  m.position.set(x, Math.max((on + ar) / 2, (sa + so) / 2, W.height(x, z)) + 0.022, z);
  m.rotation.set(Math.atan2(ar - on, 1.4), yon + PI, Math.atan2(so - sa, 0.84) * -1, 'YXZ');
  U.uSer.value.set(x, z, yon, 1);
  return () => {
    U.uSer.value.w = 0;
    W.scene.remove(m);
    m.geometry.dispose();
  };
}
/** seccade için düz, kuru ve açık bir yer mi? */
export function yerUygun(F) {
  const W = F.W,
    p = F.p,
    Z = W.Z;
  if (Z.indoor && Z.cami) return 0;
  const y = W.height(p.x, p.z),
    yon = kibleYon(F);
  for (const [u, v] of [
    [0, 0],
    [0, 1.1],
    [0, -0.5],
    [0.4, 0.4],
    [-0.4, 0.4],
  ]) {
    const x = p.x + Math.sin(yon) * v + Math.cos(yon) * u,
      z = p.z + Math.cos(yon) * v - Math.sin(yon) * u;
    if (
      !W.walkable(x, z, y) ||
      Math.abs(W.height(x, z) - y) > 0.34 ||
      (!Z.indoor && W.depth(x, z) > 0.02) ||
      W.cols.some(c => hyp(c.x - x, c.z - z) < c.r + 0.12) ||
      W.boxes.some(b => {
        const X = x - b.x,
          Q2 = z - b.z;
        return Math.abs(X * b.c - Q2 * b.s) < b.w + 0.1 && Math.abs(X * b.s + Q2 * b.c) < b.d + 0.1;
      })
    )
      return 0;
  }
  return 1;
}
/** pusulayla kıbleye dönme: sağa sola sürükle ya da okları basılı tut */
export async function kibleBul(F) {
  const yon = kibleYon(F),
    H = F.hero;
  let cb = null,
    sur = 0,
    bas = 0,
    t0 = 0,
    vaz = 0;
  const ig = html(
      'pus',
      '<svg viewBox="-50 -50 100 100"><circle r="46" fill="#fff7e6" stroke="#c9851a" stroke-width="5"/><g fill="#5d4f78" font-family="Baloo 2" font-size="9" font-weight="700" text-anchor="middle"><g class="gl"><text>K</text><text>D</text><text>G</text><text>B</text></g></g><g class="ib"><path d="M0-34L8-6H-8z" fill="#2f86c9"/><path d="M-7-7H7V6H-7z" fill="#2b2142"/><path d="M-7-3.500H7v2.200H-7z" fill="#f5b83d"/></g><path d="M0-50l5 9H-5z" fill="#ec6a4c"/></svg>',
    ),
    gl = ig.querySelector('.gl'),
    ib = ig.querySelector('.ib'),
    yz = h('div', 'ot', 'Kıbleyi bul: mavi ok yukarı gelene dek dön.');
  const ok = (s, t) => {
    const b = h('div', 'key touch', icon(t));
    b.addEventListener('pointerdown', e => {
      e.stopPropagation();
      bas = s;
    });
    for (const x of ['pointerup', 'pointercancel', 'pointerleave'])
      b.addEventListener(x, () => {
        bas = 0;
      });
    return b;
  };
  const el = h(
    'div',
    'kbl',
    yz,
    h('div', 'row', ok(1, 'geri'), ig, ok(-1, 'ileri')),
    btn('soft sm', 'Vazgeç', () => {
      vaz = 1;
    }),
  );
  const tap = h('div', 'tapall');
  let lx = null;
  tap.addEventListener('pointerdown', e => {
    lx = e.clientX;
  });
  tap.addEventListener('pointermove', e => {
    if (lx != null) {
      sur += (lx - e.clientX) * 0.008;
      lx = e.clientX;
    }
  });
  for (const x of ['pointerup', 'pointercancel'])
    tap.addEventListener(x, () => {
      lx = null;
    });
  const kd = e => {
    const s = /arrowleft|^a$/i.test(e.key) ? 1 : /arrowright|^d$/i.test(e.key) ? -1 : 0;
    if (s) bas = e.type === 'keydown' ? s : 0;
  };
  addEventListener('keydown', kd);
  addEventListener('keyup', kd);
  root().append(tap, el);
  el.style.zIndex = 20;
  window.__kible = v => {
    bas = v;
  };
  const kam = () => {
    const s = Math.sin(F.ry),
      c = Math.cos(F.ry),
      W = F.W,
      x = F.p.x - s * 3.1,
      z = F.p.z - c * 3.1;
    return { p: V(x, Math.max(F.p.y + 1.9, W.height(x, z) + 0.7), z), l: V(F.p.x + s * 1.2, F.p.y + 0.7, F.p.z + c * 1.2), k: 7 };
  };
  if (Math.abs(((((yon - F.ry + 9.4248) % 6.2832) + 6.2832) % 6.2832) - PI) < 0.3) F.ry += 1.3;
  F.tik = dt => cb?.(dt);
  if (F.follow) F.folYer = { gizle: 1 };
  const f = () => ((((yon - F.ry + 9.4248) % 6.2832) + 6.2832) % 6.2832) - PI;
  window.__kible.f = f;
  const v = await new Promise(res => {
    cb = dt => {
      let d = f();
      if (SET.oto) bas = Math.abs(d) > 0.04 ? Math.sign(d) : 0;
      F.ry += sur + bas * dt * 1.35;
      if (sur || bas) H.anim.turn = bas || Math.sign(sur) * 2;
      sur = 0;
      H.rotation.y = F.ry;
      d = f();
      F.camFix = kam();
      ib.style.transform = `rotate(${-d}rad)`;
      for (let i = 0; i < 4; i++) {
        const a = F.ry - PI + (i * PI) / 2,
          e = gl.children[i];
        e.setAttribute('x', Math.sin(a) * 35);
        e.setAttribute('y', 3.3 - Math.cos(a) * 35);
      }
      const iyi = Math.abs(d) < 0.13;
      ig.classList.toggle('ok', iyi);
      if (iyi) {
        F.ry += d * Math.min(1, dt * 5);
        t0 += dt;
      } else t0 = 0;
      if (vaz) res(0);
      else if (t0 > 0.7) res(1);
    };
  });
  cb = null;
  F.tik = null;
  removeEventListener('keydown', kd);
  removeEventListener('keyup', kd);
  tap.remove();
  el.remove();
  window.__kible = null;
  F.folYer = null;
  if (v) {
    F.ry = yon;
    sfx('nota3');
    toast('Kıbleye döndün.', icon('pusula'), null);
  }
  return !!v;
}
