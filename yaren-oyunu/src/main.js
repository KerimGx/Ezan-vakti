// Giriş: yükleme, başlık, kahraman seçimi, oyunun açılışı
import './uyum.js';
import * as THREE from 'three';
import { initCore, G, wait, tween, E, step } from './core.js';
import { dokuYukle } from './gfx/doku.js';
import { efektYukle } from './gfx/efektdoku.js';
import { KARE } from './gfx/kare.js';
import { initModels, gelenModel, modelGeldi, Actor } from './gfx/models.js';
import { World, Q } from './world/world.js';
import { Particles } from './gfx/particles.js';
import { h, btn, pic, root, icon, setPortraits, pause } from './ui/dom.js';
import { PORTRAITS } from './data/portraits.js';
import { SOYU } from './data/species.js';
import { S, SET, loadSettings, newGame, loadGame, hasSave, save, fl, set } from './game/state.js';
import { F } from './game/field.js';
import './game/betik.js';
import './game/sahne.js';
import './game/ani.js';
import './data/anlar.js';
import './data/gonul.js';
import './data/kitap2.js';
import './data/yan2.js';
import './data/hayalet.js';
import './data/posta.js';
import './ui/hatira.js';
import './game/sevme.js';
import './game/gorevisik.js';
import { havaNe } from './game/iklim.js';
import { HAVA } from './world/hava.js';
import './ui/hudek.js';
import './game/binek.js';
import './game/kayik.js';
import './game/ocak.js';
import { izListe, izAl } from './game/iz.js';
import { TOPLA_YER } from './data/topla_yer.js';
import { PANO } from './data/ilan.js';
import { STORY } from './data/story.js';
import { ILT, IL, ilanlar, rutbe, ulakSure } from './game/ilan.js';
import { bitkiler } from './game/toplama.js';
import { olay } from './game/eklenti.js';
import { hunerler } from './game/huner.js';
import { HUNER } from './data/huner.js';
import { YolBul } from './game/yolbul.js';
import { GOREV } from './data/gorev.js';
import { Ark } from './game/arkadas.js';
import { kodYaz } from './net/oda.js';
import { kodKutu } from './ui/arkpanel.js';
import { fade, say, cine, GEC, gecKur } from './ui/hud.js';
import { settingsPanel } from './ui/menu.js';
import { initAudio, music, sfx, cry, amb, duck } from './audio.js';
import { applyQuality, yumusak } from './quality.js';
import { ZONES } from './world/zones.js';
import { U } from './gfx/materials.js';
import { P } from './data/story.js';
import { efsaneYerlestir } from './data/efsane2.js';
import { namazgahlar } from './game/camihayat.js';
import { glowSprite } from './gfx/fx.js';
import { IN } from './ui/hud.js';
import { stats } from './game/rules.js';
import { BINEK } from './data/binek.js';
import { MOVES } from './data/moves.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
window.STEP = step;
window.__dev = {
  MOVES,
  IN,
  stats,
  ZONES,
  YolBul,
  GOREV,
  HUNER,
  hunerler,
  bitkiler,
  olay,
  ILT,
  IL,
  ilanlar,
  rutbe,
  TOPLA_YER,
  STORY,
  PANO,
  ulakSure,
  izListe,
  izAl,
  Q,
  U,
  havaNe,
  World,
  BINEK,
};
window.HAVA = HAVA;
window.G = G;
window.F = F;
window.S = S;
window.SET = SET;
window.yarenBack = () => {
  if (window.__menuClose) {
    window.__menuClose();
    return 1;
  }
  if (F.W && !F.busy) {
    F.menu();
    return 1;
  }
  return 0;
};
window.yarenPause = on => {
  if (on) window.__sinavDur?.();
  G.paused = !!on;
  duck(on);
  if (on && F.W && S.v && !F.busy) F.save();
};
/**
 * Model dosyasını (ya da sitedeki parçalarını) sırayla tek belleğe indirir; kopan parça yeniden istenir.
 * ilk: oyunun başlayabileceği bayt (0: hepsi). Dönen bellek o ana dek dolmuştur, gerisi arkadan dolar.
 */
async function modelIndir(U, boy, ilk, goster) {
  let data = boy && new Uint8Array(boy),
    got = 0,
    hazir = false,
    tamam;
  const basla = new Promise(r => (tamam = r)),
    parca = async (u, yer) => {
      const r = await fetch(u);
      if (!r.ok) throw new Error('dosya indirilemedi');
      got = yer;
      const n = boy || +r.headers.get('content-length');
      if (!n || !r.body?.getReader) {
        const p = new Uint8Array(await r.arrayBuffer());
        if (!data) data = new Uint8Array(p.length);
        data.set(p, got);
        got += p.length;
        return;
      }
      data = data || new Uint8Array(n);
      for (const rd = r.body.getReader(); ;) {
        const { done, value } = await rd.read();
        if (done) break;
        data.set(value, got);
        got += value.length;
        if (!hazir) goster(got, ilk || n);
        else gelenModel(got);
        if (ilk && got >= ilk && !hazir) {
          hazir = true;
          tamam();
        }
      }
    },
    hepsi = (async () => {
      for (const u of U)
        for (let k = 0, yer = got; ; k++)
          try {
            await parca(u, yer);
            break;
          } catch (e) {
            if (!window.YAREN_SITE || (!hazir && k > 3)) throw e;
            await pause(Math.min(30, 2 ** k) * 1000);
          }
      gelenModel(Infinity);
    })();
  await Promise.race([basla, hepsi]);
  if (hazir) hepsi.catch(() => {});
  if (got < (ilk || data.length)) throw new Error('dosya eksik indi');
  if (hazir) gelenModel(got, n => SOYU[n]?.find(modelGeldi) || 'kozkuzu');
  return data.buffer;
}
async function boot() {
  const b = h('i'),
    L = h('div', 'load', h('h1', '', 'Ottomon'), h('div', 'bar', b));
  b.style.width = '4%';
  root().parentNode.append(L);
  loadSettings();
  applyQuality();
  try {
    const st = window.YAREN_SITE,
      mb = st && h('p', '', '');
    if (mb) L.append(mb);
    const kayit = hasSave(),
      // yolun başındakiler ilk bölümle oynamaya başlar, gerisi arkadan iner; ilerlemiş kayıt hepsini bekler
      ilk = st && !(kayit?.team || []).concat(kayit?.box || []).some(c => c.lv > 18) ? st.ilk : 0,
      data = await modelIndir(st ? st.modeller : ['models.bin'], st ? st.boy : 0, ilk, (g, n) => {
        b.style.width = 4 + Math.min(1, g / n) * 70 + '%';
        if (mb) mb.textContent = `İndiriliyor: ${(g / 1e6) | 0} / ${Math.round(n / 1e6)} MB`;
      });
    if (mb) mb.textContent = 'Fenerler yakılıyor...';
    b.style.width = '78%';
    await pause(20);
    initModels(data);
    const im = new Image();
    im.src = PORTRAITS.sayfa[0].url;
    await im.decode?.().catch(() => {});
    setPortraits(PORTRAITS);
    efektYukle('efekt');
    const dk = dokuYukle(KARE.kap || 512).catch(e => console.warn('doku', e));
    await Promise.all(["700 20px 'Baloo 2'", '700 20px Lemonada', '700 20px Nunito'].map(f => document.fonts?.load(f, 'ğış').catch(() => {})));
    const man = await fetch('ses/ses.json')
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null);
    initAudio(man || { fx: {}, mus: {} });
    await dk;
    b.style.width = '90%';
    initCore(document.getElementById('c'), yumusak());
    await pause(20);
    await title();
    b.style.width = '100%';
    await pause(60);
    G.start();
    L.style.pointerEvents = 'none';
    L.style.opacity = 0;
    setTimeout(() => L.remove(), 500);
  } catch (e) {
    console.error(e);
    L.append(h('p', '', 'Oyun açılamadı: ' + (e.message || e)));
  }
}
// ---------- başlık ----------
let T = null;
async function title() {
  const W = World.al('koy', { lit: true }),
    c = hasSave(),
    who = [c?.hero || 'hero1', ...(c?.team?.length ? c.team.slice(0, 3).map(x => x.sp) : ['kozkuzu', 'suvan', 'findicik'])];
  const A = [];
  const at = [
    [-8.1, 13.6, -0.25],
    [-7.1, 14.6, -0.4],
    [-9.5, 14.4, 0.1],
    [-5.8, 13.2, -0.5],
  ];
  who.forEach((m, i) => {
    const a = new Actor(m);
    a.position.set(at[i][0], W.height(at[i][0], at[i][1]), at[i][1]);
    a.rotation.y = at[i][2];
    if (i && c?.team?.[i - 1]?.sh) a.u.uHue.value = 1.35;
    W.scene.add(a);
    A.push(a);
    a.anim.t0 = i;
  });
  W.apply();
  const fx = new Particles(W.scene),
    cam = G.cam;
  cam.fov = 40;
  cam.updateProjectionMatrix();
  const y = W.height(at[0][0], at[0][1]);
  let t = 0;
  G.scene = W.scene;
  G.update = d => {
    t += d;
    const s = Math.sin(t * 0.12) * 0.7;
    cam.position.set(-10.4 + s, y + 1.35 + Math.sin(t * 0.17) * 0.12, 20.2);
    cam.lookAt(-10.7 + s * 0.4, y + 1.35, 13);
    for (const a of A) a.update(d);
    if (Math.random() < d * 0.22) A[(1 + Math.random() * (A.length - 1)) | 0]?.anim.play('happy');
    if (Math.random() < d * 5)
      fx.emit({
        kind: 'petal',
        p: V(-16 + Math.random() * 12, y + 3 + Math.random() * 3, 10 + Math.random() * 7),
        v: [0.8, -0.5, 0.3],
        c: ['#ffc3d4', '#ffffff'],
        s: 0.14,
        life: 5,
        spin: 2,
        add: false,
      });
    fx.update(d);
    W.update(d, G.t, V(-13, y, 14), cam);
  };
  music('title');
  amb('koy');
  const devam = async () => {
      el.remove();
      await fade(1);
      drop();
      loadGame();
      await F.load(S.zone, S.pos, { nofade: 1 });
      await F.mektuplar();
      Ark.basla();
    },
    kod = Ark.linkten();
  const el = h(
    'div',
    'title',
    h('div', 'logo', h('h1', '', 'Ottomon'), h('p', '', 'Sönen Fenerler')),
    h(
      'div',
      'tbtn uc',
      c && btn('gold', 'Devam et', devam),
      c && btn('ark', [icon('dost'), 'Arkadaşınla oyna'], () => arkadasla(el, c, devam)),
      btn(c ? 'soft' : 'gold', 'Yeni oyun', async () => {
        if (c) {
          const { confirm } = await import('./ui/hud.js');
          if (!(await confirm('Eski yolculuğunun kaydı silinecek. Yeni oyuna başlayalım mı?', 'Yeni oyun', 'Vazgeç'))) return;
        }
        el.remove();
        create();
      }),
      !c && btn('ark', [icon('dost'), 'Arkadaşınla oyna'], () => arkadasla(el, c, devam)),
      btn('soft', 'Ayarlar', async () => {
        el.classList.add('hide');
        await settingsPanel();
        el.classList.remove('hide');
      }),
    ),
  );
  root().append(el);
  if (kod)
    el.append(
      h('div', 'dvb', icon('dost'), h('span', '', h('b', '', 'Arkadaşın seni bekliyor'), `Oda ${kodYaz(kod)} · ${c ? 'Devam et' : 'Yeni oyun'} düğmesine dokun`)),
    );
  window.YAREN_SITE?.baslik?.(el);
  T = { W, A, fx, el };
  const drop = (T.drop = () => {
    A.forEach(a => a.dispose());
    W.dispose();
    T = null;
  });
}
/** başlıktan arkadaşla oyun: önce oda seçilir, oyun açılınca bağlanılır */
function arkadasla(el, c, devam) {
  const sh = h('div', 'shade'),
    git = s => {
      Ark.sonra = s;
      sh.remove();
      if (c) devam();
      else {
        el.remove();
        create();
      }
    },
    [i, tamam] = kodKutu(kod => git({ kod }));
  if (Ark.sonra?.kod) i.value = kodYaz(Ark.sonra.kod);
  const X = btn('soft', 'Geri', () => sh.remove(), 'geri');
  sh.append(
    h(
      'div',
      'panel modal arkp gen',
      h('h2', '', 'Arkadaşınla Oyna'),
      h(
        'div',
        'ark2',
        h(
          'div',
          'sheet',
          icon('fener', 'bk'),
          h('h3', '', 'Oda kur'),
          h('p', '', 'Sana bir kod verilir. Kodu arkadaşına gönder.'),
          btn('gold', 'Oda kur', () => git({ yeni: 1 })),
        ),
        h('div', 'sheet', icon('kapi', 'bk'), h('h3', '', 'Odaya katıl'), h('p', '', 'Arkadaşının söylediği kodu yaz.'), i, btn('', 'Katıl', tamam)),
      ),
      h('p', 'dip', c ? 'Kaldığın yerden devam edersin; arkadaşın yanında belirir.' : 'Önce kahramanını seçersin, sonra arkadaşınla aynı köyde buluşursun.'),
      h('div', 'row', X),
    ),
  );
  root().append(sh);
}
// ---------- kahraman ----------
function create() {
  const W = T.W;
  let k = 'hero1';
  const mk = () => {
    const o = T.A[0],
      a = new Actor(k);
    a.position.copy(o.position);
    a.rotation.copy(o.rotation);
    W.scene.remove(o);
    o.dispose();
    W.scene.add(a);
    T.A[0] = a;
    a.anim.play('wave');
  };
  T.A.slice(1).forEach(a => (a.visible = false));
  const up = G.update;
  let q = 0;
  G.update = d => {
    up(d);
    q = Math.min(1, q + d * 0.9);
    const e = E.io(q),
      y = T.A[0].position.y,
      p = T.A[0].position;
    G.cam.position.lerp(V(p.x + 0.3, y + 1.25, p.z + 3.9), e);
    const l = V(-11.4, y + 1.35, 13).lerp(V(p.x + 1, y + 0.72, p.z), e);
    G.cam.lookAt(l);
  };
  mk();
  const ps = ['hero1', 'hero2', 'hero3', 'hero4'].map(n => {
    const e = pic(n, n === k ? 'on' : '');
    e.addEventListener('pointerdown', () => {
      k = n;
      ps.forEach(x => x.classList.toggle('on', x === e));
      sfx('tik');
      mk();
    });
    return e;
  });
  const i = h('input');
  i.maxLength = 12;
  i.placeholder = 'Adını yaz';
  i.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') i.blur();
  });
  const p = h(
    'div',
    'panel create',
    h('h2', '', 'Sen kimsin?'),
    h('label', '', 'Görünüş'),
    h('div', 'row', ps),
    h('label', '', 'Ad'),
    i,
    h(
      'div',
      'row',
      btn('gold', 'Masala başla', async () => {
        const n = i.value.trim().slice(0, 12) || 'Deniz';
        i.blur();
        p.remove();
        await fade(1);
        T.drop();
        newGame(n, k);
        await intro();
      }),
    ),
  );
  root().append(p);
}
// ---------- açılış sahnesi ----------
async function intro() {
  await F.load('koy', null, { nofade: 1, stay: 1, lit: 1, noenter: 1, nosave: 1 });
  F.busy++;
  F.hud.visible(false);
  const W = F.W,
    t = W.Z.tower,
    ly = W.towerY;
  cine(true);
  F.camFix = { p: V(16, ly + 5, 12), l: V(0, ly - 4, -20), k: 20 };
  F.camUp(1, true);
  music('koy');
  const sk = btn('soft sm', 'Geç', () => {
    gecKur(1);
    window.__dlg?.(); // yazı akıyorsa tamamlar
    window.__dlg?.(); // satırı kapatır
  });
  // konuşma kutusundaki "Geç" de bu sahneyi atlar
  let skip = false;
  const gecti = () => (skip = skip || !!GEC.v);
  sk.style.cssText = 'position:absolute;right:1.4rem;top:11vh;z-index:9';
  root().append(sk);
  await fade(0);
  F.camFix = { p: V(9, ly + 1.5, -6), l: V(0, ly - 1, -33), k: 0.25 };
  const L = [
    [null, 'Bir varmış, bir yokmuş... Yedi diyarın yedi feneri varmış.'],
    [null, 'Fenerler yandıkça insanlar ve ottomonlar yan yana, korkusuzca yaşarmış.'],
  ];
  for (const [w, s] of L) if (!gecti()) await say(w, s);
  if (!gecti()) {
    F.camFix = { p: V(7, ly + 0.5, -20), l: V(0, ly, -33), k: 1.2 };
    await wait(1.2);
  }
  music('gerilim');
  sfx('gurle');
  G.shake = 0.3;
  const gl = W.towerGlow;
  for (let i = 0; i < 5 && !gecti(); i++) {
    gl.visible = W.towerLamp.visible = false;
    await wait(0.09 + Math.random() * 0.1);
    gl.visible = W.towerLamp.visible = true;
    sfx('tik');
    await wait(0.25 - i * 0.03);
  }
  sfx('fener_son');
  gl.visible = W.towerLamp.visible = W.beam.visible = false;
  F.fx.stream(1.4, 40, () => ({ kind: 'smoke', p: V(t.x, ly, t.z), r: 0.8, v: [0, 1, 0.4], c: ['#5a4a88', '#8f7fc0'], s: 1.2, s1: 4, life: 2, a: 0.6, add: false }));
  W.darken(gecti() ? 0.1 : 3.6);
  if (!skip) {
    F.camFix = { p: V(-3, W.height(-3, 20) + 6.5, 22), l: V(-4, 1, -4), k: 0.8 };
    await wait(3);
    await say(null, "Ta ki bir akşamüstü, Çınaraltı Köyü'nün feneri de sönene dek...");
  }
  sk.remove();
  gecKur(0); // atlama açılışla biter; ne yapılacağını söyleyen satır hep görünür
  F.hero.anim.play('scared');
  F.camFix = null;
  await fade(1);
  W.darkDone();
  F.snap();
  music(W.Z.music);
  await fade(0);
  cine(false);
  await say({ n: S.name, m: S.hero, pt: 1.2 }, 'Fener söndü! Nuri Dede ne yapacağımızı bilir. Onu bulmalıyım.');
  F.busy--;
  F.hud.visible(true);
  F.refresh();
  F.save();
  F.hint();
  Ark.basla();
}
efsaneYerlestir();
namazgahlar();
boot();
