// Ocak: evlerde ve Fener Taşlarının yanında yemek pişirme, sofra bereketi, Otacı Safiye
import { G, damp, wait } from '../core.js';
import { BER, KILER, OCAK_IC, OTACI, SOFRA_N, TARIF, mlzB } from '../data/tarif.js';
import { P, STORY } from '../data/story.js';
import { gorevEkle } from '../data/gorev.js';
import { btn, h, icon, root } from '../ui/dom.js';
import { say, toast } from '../ui/hud.js';
import { gosterge } from '../ui/hudek.js';
import { ocakPanel } from '../ui/mutfak.js';
import { kampOcak, kazan, sacayak } from '../world/otg.js';
import { S, SET, fl, set } from './state.js';
import { stats } from './rules.js';
import { eklenti, olay } from './eklenti.js';
import { V, hyp, ses } from './mek.js';
import { enYakinBitki, mlz, mlzVer, tarifBilir, tarifVer } from './toplama.js';
const sin = Math.sin,
  cos = Math.cos;
/** Fener Taşının yanında kamp ocağına uygun, boş ve düz köşe */
export const kampYer = (W, kacin = []) => {
  const s = W.Z.shrine;
  if (!s || W.Z.indoor) return null;
  let b = null;
  for (const d of [3.4, 4.1, 4.9, 5.8])
    for (let i = 0; i < 24; i++) {
      const a = i * 0.2618,
        x = s.x + sin(a) * d,
        z = s.z + cos(a) * d,
        y = W.T.h(x, z);
      if (!W.free(x, z, 1.35) || Math.abs(y - W.T.h(s.x, s.z)) > 1.6 || !W.walkable(x, z, y) || W.T.slope(x, z) > 0.4 || (W.Z.water && y < W.Z.water.y + 0.2)) continue;
      if (kacin.some(q => hyp(q[0] - x, q[1] - z) < q[2])) continue;
      const p = W.T.pd(x, z),
        c = d * 0.6 + (p < 1.6 ? 4 : p * 0.15) + W.T.slope(x, z) * 3;
      if (!b || c < b.c) b = { x, z, y, c, a: Math.atan2(s.x - x, s.z - z) };
    }
  return b;
};
/** kamp ocağının uzak durması gerekenler: kişiler, nesneler, kapılar, çıkışlar */
export const kampKac = (W, st) => [
  ...(st?.npc || []).map(n => [n.x, n.z, 2.2]),
  ...(st?.obj || []).map(n => [n.x, n.z, 2.2]),
  ...(W.Z.doors || []).map(k => [k.x + k.nx * 1.5, k.z + k.nz * 1.5, 2.8]),
  ...(W.Z.exits || []).map(k => [k.x, k.z, k.r + 2.5]),
  ...Object.values(W.Z.entry || {}).map(k => [k.x, k.z, 2]),
];
let F0 = null,
  O = null, // bölgedeki ocak: { x, z, y, kx, kz, m, ic }
  oy = null; // süren pişirme oyunu
// ---------------- pişirme oyunu ----------------
/** 1 malzemeleri at, 2 ateşi ortada tut, 3 tam kıvamında indir. Döner: 1-3 yıldız */
const oyna = (F, t, malz) =>
  new Promise(ok => {
    const el = h('div', 'pis'),
      bas = h('div', 'pisb', h('b', '', t.n), h('span', '', '')),
      yazi = bas.lastChild,
      kutu = h('div', 'pisk');
    el.append(bas, kutu);
    root().append(el);
    const q = { ev: 0, t: 0, isi: 0.35, bant: 0.5, iyi: 0, top: 0, basili: false, el, son: 0 };
    const bitir = () => {
      removeEventListener('keydown', td);
      removeEventListener('keyup', tu);
      el.remove();
      oy = null;
      const p = q.top ? q.iyi / q.top : 0.5,
        s = p * 0.55 + q.son * 0.45;
      ok(s > 0.74 ? 3 : s > 0.42 ? 2 : 1);
    };
    let bekle = malz.length;
    const at = b => {
      if (b.classList.contains('git')) return;
      b.classList.add('git');
      ses('su', 'su', { g: 0.6, r: 1.2 });
      F.fx.emit({
        kind: 'drop',
        n: 8,
        p: V(O.x, O.ky + 0.4, O.pz),
        r: 0.15,
        sp: [0.5, 1.4],
        v: [0, 1.8, 0],
        g: -6,
        c: [t.c, '#ffffff'],
        s: [0.1, 0.2],
        life: 0.5,
        add: false,
      });
      if (!--bekle) evre(1);
    };
    const evre = i => {
      q.ev = i;
      q.t = 0;
      kutu.replaceChildren();
      if (i === 0) {
        yazi.textContent = 'Malzemeleri tencereye at';
        for (const k of malz) {
          const b = h('div', 'pism touch', icon(mlzB(k).ic));
          b.style.setProperty('--c', mlzB(k).c);
          b.addEventListener('pointerdown', () => at(b));
          kutu.append(b);
        }
      } else if (i === 1) {
        yazi.textContent = 'Basılı tut, ateşi yeşil aralıkta gezdir';
        q.b = h('div', 'pisband');
        q.i = h('div', 'pisi', icon('ates'));
        const u = h('div', 'pisu touch', icon('ates'), 'Üfle');
        u.addEventListener('pointerdown', v => {
          v.preventDefault();
          q.basili = true;
          u.classList.add('dn');
        });
        for (const e of ['pointerup', 'pointerleave', 'pointercancel'])
          u.addEventListener(e, () => {
            q.basili = false;
            u.classList.remove('dn');
          });
        kutu.append(h('div', 'pisbar', q.b, q.i), u);
      } else {
        yazi.textContent = 'Altın rengini alınca indir!';
        q.g = h('div', 'pisi', icon('tencere'));
        const u = h('div', 'pisu touch gold', icon('tencere'), 'İndir!');
        u.addEventListener('pointerdown', indir);
        kutu.append(h('div', 'pisbar renk', q.g), u);
      }
    };
    const indir = () => {
      if (q.ev !== 2 || q.t < 0.25) return;
      const d = Math.abs(q.poz - 0.68);
      q.son = d < 0.075 ? 1 : d < 0.17 ? 0.55 : 0.1;
      ses(q.son > 0.9 ? 'kusursuz' : q.son > 0.5 ? 'iyi' : 'tik', 'tik');
      bitir();
    };
    const td = e => {
        if (e.repeat || !/ |Enter/.test(e.key)) return;
        if (q.ev === 0) at([...kutu.children].find(b => !b.classList.contains('git')) || kutu.firstChild);
        else if (q.ev === 1) q.basili = true;
        else indir();
      },
      tu = () => {
        q.basili = false;
      };
    addEventListener('keydown', td);
    addEventListener('keyup', tu);
    q.kare = dt => {
      q.t += dt;
      if (q.ev === 0) {
        if (q.t > (SET.oto ? 0.5 : 7)) for (const b of [...kutu.children]) at(b);
      } else if (q.ev === 1) {
        if (SET.oto) q.basili = q.isi < q.bant;
        q.hz = damp(q.hz || 0, q.basili ? 0.62 : -0.5, 5, dt);
        q.isi = Math.max(0, Math.min(1, q.isi + q.hz * dt));
        if (q.isi <= 0 || q.isi >= 1) q.hz = 0;
        q.bant = 0.5 + 0.24 * sin(q.t * 0.95) + 0.06 * sin(q.t * 2.3);
        const ic = Math.abs(q.isi - q.bant) < 0.15;
        q.top += dt;
        if (ic) q.iyi += dt;
        q.b.style.left = (q.bant - 0.15) * 100 + '%';
        q.i.style.left = q.isi * 100 + '%';
        q.i.classList.toggle('ic', ic);
        if (Math.random() < dt * (6 + q.isi * 30))
          F.fx.emit({
            kind: 'flame',
            p: V(O.x, O.y + 0.15, O.pz),
            r: 0.22,
            v: [0, 0.8 + q.isi, 0],
            c: ['#ffd27a', '#ff8a3a'],
            s: [0.2, 0.3 + q.isi * 0.4],
            life: [0.25, 0.5],
          });
        if (q.t - (q.fk || 0) > 0.8) {
          q.fk = q.t;
          ses('pisir', 'dem', { g: 0.35 });
        }
        if (q.t > 7.5) evre(2);
      } else {
        q.poz = Math.min(1, q.t / 2.6);
        q.g.style.left = q.poz * 100 + '%';
        if (SET.oto && q.poz > 0.64) indir();
        else if (q.poz >= 1) indir();
      }
    };
    oy = q;
    evre(0);
  });
const kartGoster = (F, id, y) =>
  new Promise(ok => {
    const t = TARIF[id],
      b = BER[t.b],
      ic = icon(t.kap, 'it buyuk'),
      yl = h('div', 'yld iri');
    ic.style.setProperty('--c', t.c);
    for (let i = 0; i < 3; i++) yl.append(icon('yildiz', i < y ? 'on' : ''));
    const el = h('div', 'shade'),
      bit = v => {
        el.remove();
        ok(v);
      };
    el.append(
      h(
        'div',
        'sheet modal',
        ic,
        h('h2', '', t.n),
        yl,
        h('p', '', `${b.n}: ${b.y(b.v[y - 1])}`),
        h(
          'div',
          'row',
          btn('', 'Sakla', () => bit(0)),
          btn('gold', 'Sofraya Koy', () => bit(1)),
        ),
      ),
    );
    root().append(el);
    ses(y > 2 ? 'gorev_bitti' : 'gorev_adim', 'hazine');
  });
/** yemeği sofraya koy: takım can toplar, bereket başlar */
export const sofraKur = (id, y) => {
  const Y = S.yem?.[id];
  if (!Y || !Y[y - 1]) return false;
  Y[y - 1]--;
  for (const c of S.team) {
    const M = stats(c).can;
    if (c.hp > 0) c.hp = Math.min(M, Math.round(c.hp + M * [0.35, 0.6, 1][y - 1]));
  }
  S.sofra = { id, n: SOFRA_N, k: y };
  S.n.sofra = (S.n.sofra || 0) + 1;
  ses('sifa', 'sifa');
  toast(`Afiyet olsun! ${BER[TARIF[id].b].n} ${SOFRA_N} savaş seninle.`, icon('sofra'), null);
  olay('sofra', { id, y });
  gosterS();
  return true;
};
window.__sofra = sofraKur;
const gosterS = () => gosterge('sofra', 'sofra', S.sofra?.n ? `${S.sofra.n}` : '');
const pozda = async (F, f) => {
  const A = F.hero.anim,
    a = Math.atan2(F.p.x - O.x, F.p.z - O.z),
    x = O.x + sin(a) * O.r,
    z = O.z + cos(a) * O.r;
  if (F.binek) await wait(0.6);
  if (O.ic) {
    F.p.x = O.x;
    F.p.z = O.z + O.r;
  } else if (F.W.walkable(x, z, F.p.y)) {
    F.p.x = x;
    F.p.z = z;
  }
  F.face(O);
  // evde kazan yalnız pişirirken, sacayağın üstünde ocağın önüne konur
  const ev = O.ic ? [F.W.mesh(kazan(), O.x, O.ky, O.pz), F.W.mesh(sacayak(), O.x, 0, O.pz)] : [];
  for (const m of ev) m.scale.setScalar(0.86);
  const s = F.ry + 1.25,
    kx = (O.x + F.p.x) / 2 + sin(s) * 3.9,
    kz = (O.z + F.p.z) / 2 + cos(s) * 3.9;
  F.camFix = O.ic
    ? { p: V(O.x + (O.x > 0.5 ? -2.7 : 2.7), 1.9, O.z + 2.3), l: V(O.x, 0.72, O.z + 0.85), k: 5 }
    : { p: V(kx, Math.max(F.p.y + 2, F.W.height(kx, kz) + 0.8), kz), l: V((O.x + F.p.x) / 2, O.y + 0.72, (O.z + F.p.z) / 2), k: 4 };
  A.pose = 'karistir';
  try {
    return await f(A);
  } finally {
    for (const m of ev) F.W.scene.remove(m);
    A.pose = null;
    F.camFix = null;
  }
};
const harca = m => {
  let p = 0;
  for (const k in m)
    if (KILER[k]) p += KILER[k].p * m[k];
    else mlzVer(k, -m[k]);
  S.money -= p;
};
const malzL = m => Object.entries(m).flatMap(([k, n]) => Array(n).fill(k));
const pisir = async (F, id) => {
  const t = TARIF[id];
  harca(t.m);
  const y = await pozda(F, async A => {
    if (!fl('pis0')) {
      set('pis0');
      await say(null, 'Önce malzemeleri at. Sonra Üfle düğmesine basıp bırakarak ateşi yeşil aralıkta gezdir. En son altın rengini alınca indir!');
    }
    const y = await oyna(F, t, malzL(t.m));
    A.pose = 'tat';
    F.fx.emit({ kind: 'smoke', n: 8, p: V(O.x, O.ky + 0.5, O.pz), r: 0.2, v: [0, 1.1, 0], c: '#ffffff', s: 0.3, s1: 1, life: 1.2, a: 0.4, add: false });
    F.fx.emit({ kind: 'star', n: 6 + y * 6, p: V(O.x, O.ky + 0.8, O.pz), r: 0.4, sp: [0.6, 1.8], v: [0, 1.4, 0], c: ['#ffe9a0', '#ffffff'], s: [0.18, 0.36], life: 1 });
    await wait(0.9);
    return y;
  });
  S.yem = S.yem || {};
  S.yem[id] = S.yem[id] || [0, 0, 0];
  S.yem[id][y - 1]++;
  S.pis = S.pis || {};
  S.pis[id] = Math.max(S.pis[id] || 0, y);
  S.n.pisir = (S.n.pisir || 0) + 1;
  if (y === 3) S.n.pis3 = (S.n.pis3 || 0) + 1;
  olay('yemek', { id, y });
  F.save();
  if (await kartGoster(F, id, y)) sofraKur(id, y);
  F.save();
  return y;
};
const ayni = (a, b) => {
  const K = new Set([...Object.keys(a), ...Object.keys(b)]);
  let f = 0;
  for (const k of K) f += Math.abs((a[k] || 0) - (b[k] || 0));
  return f;
};
/** deneme: bilinen ya da bilinmeyen bir tarife tıpatıp uyarsa pişer */
const dene = async (F, m) => {
  const id = Object.keys(TARIF).find(k => !ayni(TARIF[k].m, m));
  if (id) {
    if (!tarifBilir(id)) {
      await say(null, `Kokusu birden değişti... Buldun! Bu bir "${TARIF[id].n}"!`);
      tarifVer(id);
      S.n.kesif = (S.n.kesif || 0) + 1;
    }
    return pisir(F, id);
  }
  const yakin = Object.keys(TARIF).find(k => !tarifBilir(k) && ayni(TARIF[k].m, m) === 1);
  harca(m);
  await pozda(F, async A => {
    ses('pisir', 'dem');
    await wait(1.4);
    A.pose = 'tat';
    await wait(0.8);
  });
  for (const c of S.team) if (c.hp > 0) c.hp = Math.min(stats(c).can, Math.round(c.hp + stats(c).can * 0.2));
  await say(
    null,
    yakin
      ? 'Çok yaklaştın! Tadı bir şeyi andırıyor ama ya bir eksik ya bir fazla. Ottomonlar yine de tabağı sıyırdı.'
      : [
          'Adı yok, tadı da biraz tuhaf. Ottomonlar kibarlık edip yedi.',
          'Rengi mora döndü. Neyse ki karın doyuruyor.',
          'Karışık Güveç dedin, geçtin. Bir daha başka türlü dene.',
        ][(Math.random() * 3) | 0],
  );
  F.save();
};
export const ocakBasi = async F => {
  for (;;) {
    const r = await ocakPanel(F);
    if (!r) return;
    if (r.tarif) await pisir(F, r.tarif);
    else await dene(F, r.dene);
  }
};
eklenti({
  kur(F) {
    const W = F.W;
    F0 = F;
    O = null;
    oy = null;
    const ic = OCAK_IC[F.zone];
    if (ic) O = { x: ic[0], z: ic[1], pz: ic[1] + 0.5, y: 0.1, ky: 0.42, ic: 1, r: 1.5 };
    else if (fl('t_aras0') && W.Z.shrine && !W.Z.mekke) {
      const k = kampYer(W, kampKac(W, STORY[F.zone]));
      if (k) {
        O = { ...k, pz: k.z, ky: k.y + 0.52, r: 1.25 };
        W.mesh(kampOcak(), k.x, k.y, k.z).rotation.y = k.a;
        O.kz2 = W.mesh(kazan(), k.x, k.y + 0.55, k.z);
        W.collide(k.x, k.z, 0.72);
      }
    }
    gosterS();
  },
  sil() {
    O = null;
    oy?.el.remove();
    oy = null;
    gosterge('sofra');
  },
  kare(F, dt) {
    oy?.kare(dt);
    if (O?.kz2 && hyp(F.p.x - O.x, F.p.z - O.z) < 34) {
      O.kz2.rotation.z = sin(G.t * 1.3) * 0.03;
      if (Math.random() < dt * 12)
        F.fx.emit({ kind: 'flame', p: V(O.x, O.y + 0.14, O.z), r: 0.2, v: [0, 0.8, 0], c: ['#ffd27a', '#ff8a3a', '#ff6a2a'], s: [0.2, 0.42], life: [0.25, 0.5] });
      if (Math.random() < dt * 1.6)
        F.fx.emit({ kind: 'smoke', p: V(O.x, O.ky + 0.45, O.pz), r: 0.1, v: [0.1, 0.6, 0], c: '#ffffff', s: 0.2, s1: 0.8, life: 1.8, a: 0.22, add: false });
    }
  },
  yakin(F, px, pz) {
    if (!O || F.kayik) return null;
    const d = hyp(O.x - px, O.z - pz);
    if (d > (O.ic ? 2 : 1.75)) return null;
    return {
      d: d * 0.9,
      t: 'Pişir',
      ic: 'tencere',
      do: async () => {
        if (!fl('ocak')) return void (await say(null, "Bakır kazan usul usul tütüyor. Çınaraltı'nda ot toplayan Otacı Safiye bu işin ustasıymış."));
        await ocakBasi(F);
      },
    };
  },
  bopt(o) {
    const q = S.sofra;
    if (!q?.n) return o;
    const t = TARIF[q.id];
    if (!t) return o;
    const v = BER[t.b].v[q.k - 1];
    if (t.b === 'guc') o.gucK = (o.gucK || 1) * (1 + v);
    if (t.b === 'xp') {
      o.xpk = (o.xpk || 1) * (1 + v);
      o.xpNot = o.xpNot || 'Sofra bereketi';
    }
    if (t.b === 'bag') o.bagK = (o.bagK || 0) + v;
    return o;
  },
  olay(ad, v) {
    if (ad === 'savas' && !v.ikili && S.sofra?.n) {
      const t = TARIF[S.sofra.id];
      if (t?.b === 'can' && v.res !== 'lose') {
        const k = BER.can.v[S.sofra.k - 1];
        for (const c of S.team) if (c.hp > 0) c.hp = Math.min(stats(c).can, Math.round(c.hp + stats(c).can * k));
      }
      if (!--S.sofra.n) toast('Sofranın bereketi bitti. Yeni bir yemek pişirmeye ne dersin?', icon('sofra'), null);
      gosterS();
    }
  },
});
// ================= Otacı Safiye (Çınaraltı) =================
P.otaci = { n: 'Otacı Safiye', m: 'hanim2', pt: 0.95 };
export const OT = { x: 7.8, z: 13 };
const sonraki = () => OTACI.find(([id, k]) => !tarifBilir(id) && (!k || fl(k)));
STORY.koy.npc.push({
  who: 'otaci',
  x: OT.x,
  z: OT.z,
  ry: -2.5,
  if: () => fl('t_aras0'),
  mark: () => (!fl('g_ot_a') ? 'unlem' : !fl('g_ot') ? (mlz('isirgan') >= 2 || mlz('nane') >= 2 || fl('g_ot_t') ? 'yildiz' : null) : sonraki() ? 'yildiz' : null),
  talk: async A => {
    const s = P.otaci;
    if (!fl('g_ot_a')) {
      await A.say(s, 'Dur evladım, basma! Ayağının dibinde nane var. Ben Otacı Safiye. Bu dağların otunu bilirim, dilinden anlarım.');
      await A.say(s, 'Dizlerim tutmuyor artık. Şu dağarcığı al, bana üç tutam bir şey topla. Parlayan otlara eğil, yeter.');
      A.set('g_ot_a');
      A.set('topla');
      A.quest('Dağarcık');
      toast('Dağarcığı aldın! Parlayan otları, meyveleri topla.', icon('ot'), 'gorev');
      S.ot0 = S.n.topla || 0;
      return;
    }
    if (!fl('g_ot')) {
      const k = (S.n.topla || 0) - (S.ot0 || 0);
      if (k < 3 && !fl('g_ot_t')) {
        await A.say(s, `${k ? `${k} oldu, ${3 - k} daha.` : 'Daha dağarcığın boş.'} Çimenlerin arasında ışıldayanlara bak. Her sabah yenileri biter.`);
        return;
      }
      if (!fl('g_ot_t')) {
        await A.say(s, 'Mis gibi! Elin bereketliymiş. Şimdi sıra tencerede. Sana ninemin tarhanasını öğreteyim.');
        tarifVer('tarhana');
        A.set('g_ot_t');
        A.set('ocak');
        for (const q of ['nane']) if (mlz(q) < 1) mlzVer(q, 1);
        await A.say(s, 'Bak, Fener Taşının yanında kamp ocağı tütüyor. Un ile sütü kilerden alırsın. Pişir, tadına bakalım.');
        S.pis0 = S.n.pisir || 0;
        return;
      }
      if ((S.n.pisir || 0) <= (S.pis0 || 0)) {
        await A.say(s, 'Kazan şurada, Fener Taşının yanında. Ateşi ne kıs ne harla, ortasını tut.');
        return;
      }
      await A.say(s, 'Kokusu buraya kadar geldi! Ellerine sağlık. Yediğin yemeğin bereketi savaşta bile yanında olur.');
      await A.say(s, 'Dünyanın her yerinde uçuşan tarif sayfaları var, rüzgâr dağıtmış. Topla onları. Evlerdeki ocakları da kullan, kimse gücenmez.');
      A.set('g_ot');
      olay('gorev', { id: 'g_ot' });
      A.money(60);
      mlzVer('isirgan', 2);
      mlzVer('nane', 2);
      A.save();
      return;
    }
    const q = sonraki();
    if (q) {
      await A.say(s, 'Gel bakalım, sana bir tarif daha sakladım. Aklında tut, eline sağlık.');
      tarifVer(q[0]);
      A.save();
      return;
    }
    const bos = Object.keys(TARIF).filter(k => !tarifBilir(k));
    if (bos.length) await A.say(s, `Defterinde ${Object.keys(TARIF).length - bos.length} tarif var. Kulağıma çalınan: ${TARIF[bos[(Math.random() * bos.length) | 0]].y}`);
    else await A.say(s, 'Bütün tarifleri biliyorsun! Artık ben senden öğreneyim, otacı.');
  },
});
gorevEkle({
  id: 'g_ot',
  grup: 'usta',
  n: 'Dağarcık',
  t: () =>
    !fl('g_ot_a')
      ? "Çınaraltı'nda Fener Taşının yanında otlara eğilmiş bir otacı var."
      : !fl('g_ot_t') && (S.n.topla || 0) - (S.ot0 || 0) < 3
        ? 'Parlayan otları topla: çimenlerin arasında üç tutam yeter.'
        : !fl('g_ot_t')
          ? "Topladıklarını Otacı Safiye'ye göster."
          : (S.n.pisir || 0) <= (S.pis0 || 0)
            ? 'Fener Taşının yanındaki kamp ocağında tarhana pişir.'
            : "Otacı Safiye'ye dön.",
  hedef: () => {
    const q =
      fl('g_ot_a') && !fl('g_ot_t') && (S.n.topla || 0) - (S.ot0 || 0) < 3
        ? enYakinBitki('koy')
        : fl('g_ot_t') && (S.n.pisir || 0) <= (S.pis0 || 0) && O && !O.ic && F0?.zone === 'koy'
          ? O
          : null;
    return { z: 'koy', x: q ? q.x : OT.x, y: q ? q.z : OT.z };
  },
  ileri: () => (fl('g_ot_a') && !fl('g_ot_t') ? [Math.min(3, (S.n.topla || 0) - (S.ot0 || 0)), 3] : null),
  acik: () => fl('t_aras0'),
  odul: 'Tarif defteri, kamp ocakları',
});
