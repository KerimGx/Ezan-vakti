// Fener yakma töreni: ışık kuleye uçar, renk dalgası yayılır, bekçi ve yoldaş sevinir
import { E, G, tween, wait } from '../../core.js';
import { Actor } from '../../gfx/models.js';
import { glowSprite } from '../../gfx/fx.js';
import { cry, music, sfx } from '../../audio.js';
import { cine, closeDialog, modal } from '../../ui/hud.js';
import { h, icon } from '../../ui/dom.js';
import { fl, healAll, set } from '../state.js';
import { olay } from '../eklenti.js';
import { V } from './arac.js';
const S = Math.sin,
  C = Math.cos;
export const KAYIP = ['f_liman', 'f_orman', 'f_bozkir'],
  YEDI = ['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk', 'f_kale', 'son'],
  DORT = ['f_ada', 'f_derin', 'f_yayla', 'f_kaf'];
const RENK = {
  f_ova: ['#ff5a4a', '#ffd15c', '#9ed15f'],
  f_teras: ['#7df0e4', '#ffffff', '#ff9ec4'],
  f_vadi: ['#ff8f5a', '#ffd54a', '#c98cff'],
  f_magara: ['#6fe8ff', '#ff8fd0', '#9dffcf'],
  f_doruk: ['#9fe8ff', '#ffffff', '#8affc8'],
  f_kale: ['#c98cff', '#ff8fc0', '#ffe9a0'],
  son: ['#ffd76f', '#ff8fae', '#7fd1ff'],
  f_liman: ['#7ae6e4', '#ffe9b0', '#5f9fff'],
  f_orman: ['#b8f08a', '#fff2a0', '#7ff0d8'],
  f_bozkir: ['#ffb86f', '#ffd9dc', '#8fd0ff'],
  f_ada: ['#7fd0f0', '#ff9ec4', '#fff0b0'],
  f_derin: ['#ffc46f', '#7ff0e0', '#ffe9b8'],
  f_yayla: ['#a8f0c0', '#ffffff', '#ffb0a0'],
  f_kaf: ['#7ff0b8', '#ffe9a0', '#d8a8ff'],
};
const sayac = f =>
  KAYIP.includes(f)
    ? `Kayıp fener: ${KAYIP.filter(fl).length} / 3`
    : DORT.includes(f)
      ? `Uzak fener: ${DORT.filter(fl).length} / 4`
      : `Yanan fener: ${YEDI.filter(fl).length} / 7`;
/** kulenin göğünde havai ışık çiçekleri */
function cicek(F, x, y, z, R, c) {
  const p = V(x, y, z);
  F.fx.emit({ kind: 'star', n: 26, p, r: 0.2, sp: [R * 0.7, R * 1.3], c, s: [0.35, 0.8], s1: 0.05, life: [1, 1.7], drag: 1.6, g: 1.1 });
  F.fx.emit({ kind: 'glow', n: 1, p, c: c[0], s: R * 1.3, s1: 0.2, life: 0.5 });
  sfx('isilti', { g: 0.5, r: 0.9 + Math.random() * 0.4 });
}
export async function toren(F, flag, seal, o = {}) {
  const W = F.W,
    t = W.Z.tower || { x: 0, z: -34 },
    ly = W.towerY || W.height(t.x, t.z) + 8,
    R = RENK[flag] || ['#ffd15c', '#ffffff', '#ff9ec4'],
    kose = (a, d, y) => V(t.x + S(a) * d, Math.max(y, W.height(t.x + S(a) * d, t.z + C(a) * d) + 2), t.z + C(a) * d);
  closeDialog();
  cine(true);
  music('toren', { once: true });
  const a = Math.atan2(F.p.x - t.x, F.p.z - t.z),
    D = 15;
  // 1. fener kalkar: çevrede dönen kıvılcımlar elde toplanır
  F.face(t);
  F.hero.anim.play('lift');
  F.camFix = { p: V(F.p.x + S(a + 0.5) * 3.4, F.p.y + 1.5, F.p.z + C(a + 0.5) * 3.4), l: V(F.p.x, F.p.y + 1.1, F.p.z), k: 3 };
  sfx('fener');
  const el = V(F.p.x, F.p.y + 1.7, F.p.z);
  await tween(
    1.5,
    k => {
      for (let i = 0; i < 2; i++) {
        const q = k * 9 + i * 3.14,
          r = 2.2 * (1 - k) + 0.1;
        F.fx.emit({ kind: 'star', p: V(el.x + S(q) * r, el.y - 1 + k, el.z + C(q) * r), c: R, s: [0.2, 0.42], s1: 0.04, life: 0.7 });
      }
    },
    E.lin,
  );
  // 2. ışık kuleye uçar
  const p = V(0, 0, 0),
    e = V(t.x, ly, t.z),
    gl = glowSprite('#ffd98a', 1.8);
  W.scene.add(gl);
  F.camFix = { p: kose(a + 0.35, D, ly + 1.5), l: V(t.x, ly - 1.6, t.z), k: 1.6 };
  await tween(
    2.1,
    k => {
      p.lerpVectors(el, e, k);
      const w = (1 - k) * 1.6;
      p.x += S(k * 14) * w;
      p.z += C(k * 14) * w;
      p.y += S(k * 3.14) * 2;
      gl.position.copy(p);
      gl.scale.setScalar(1.8 + k * 1.6);
      F.fx.emit({ kind: 'star', n: 3, p, r: 0.12, c: ['#fff2c0', ...R], s: [0.2, 0.55], s1: 0.05, life: 1.1, g: 0.4 });
    },
    E.io,
  );
  W.scene.remove(gl);
  gl.material.dispose();
  // 3. bir anlık sessizlik, sonra patlama ve renk dalgası
  await wait(0.35);
  set(flag);
  olay('fener', { f: flag });
  G.shake = 0.32;
  sfx('isilti');
  sfx('gurle');
  for (const [r, d] of [
    [14, 1.4],
    [22, 2],
  ])
    F.fx.shock(e, d > 1.5 ? R[0] : '#fff0b8', r, d, { up: G.cam.position });
  F.fx.emit({ kind: 'star', n: 80, p: e, r: 0.6, sp: [3, 9], c: ['#fff6d0', '#ffd15c', ...R], s: [0.4, 1.05], life: [1, 2.2], drag: 1.5 });
  F.fx.emit({ kind: 'glow', n: 1, p: e, c: '#fff6d8', s: 16, s1: 2, life: 0.7 });
  W.ignite();
  tasKur(F);
  await wait(1.5);
  // 4. kule çevresinde geniş bir dönüş, gökte ışık çiçekleri
  const cam = (F.camFix = { p: kose(a + 0.7, D + 9, ly + 5), l: V(t.x, ly - 2.4, t.z), k: 0.9 });
  let n = 0;
  await tween(
    4.6,
    k => {
      const q = kose(a + 0.7 + k * 1.15, D + 9 + k * 5, ly + 5 + k * 5);
      cam.p.copy(q);
      if (k * 5 > n) {
        n++;
        const b = a + 2.4 + n * 1.3;
        cicek(F, t.x + S(b) * (5 + n), ly + 3 + (n % 3) * 2, t.z + C(b) * (5 + n), 5, [R[n % 3], '#fff6d0']);
      }
      if (Math.random() < 0.7)
        F.fx.emit({
          kind: 'petal',
          p: V(t.x + (Math.random() - 0.5) * 22, ly + 3 + Math.random() * 3, t.z + (Math.random() - 0.5) * 22),
          v: [0.6, -1.1, 0.3],
          c: R,
          s: 0.24,
          life: 3.4,
          spin: 2.4,
          add: false,
        });
    },
    E.lin,
  );
  // 5. bekçi ve yoldaş sevinir
  const bk = o.bekci || F.npcs.find(q => q.d.keeper),
    f = F.follow;
  if (bk || f) {
    if (f) F.setPosFollow();
    F.hero.visible = true;
    const mx = bk ? (bk.x + F.p.x) / 2 : F.p.x,
      mz = bk ? (bk.z + F.p.z) / 2 : F.p.z,
      b = Math.atan2(t.x - mx, t.z - mz) + Math.PI + 0.5,
      y = W.height(mx, mz);
    F.ry = b;
    if (bk) bk.want = b;
    F.camFix = { p: V(mx + S(b) * 5, Math.max(y + 1.8, W.height(mx + S(b) * 5, mz + C(b) * 5) + 1), mz + C(b) * 5), l: V(mx, y + 1, mz), k: 9 };
    await wait(0.25);
    F.hero.anim.play('happy');
    if (bk) bk.a.anim.play(bk.a.anim.act ? 'nod' : 'happy');
    if (f) {
      f.a.anim.play('happy');
      cry(f.sp);
      F.fx.emit({ kind: 'heart', n: 6, p: V(f.p.x, f.p.y + f.a.height + 0.2, f.p.z), r: 0.3, v: [0, 1, 0], c: ['#ff8fae', '#ffd15c'], s: [0.2, 0.4], life: 1.3 });
    }
    F.fx.emit({ kind: 'petal', n: 26, p: V(mx, y + 3.4, mz), r: 2.4, v: [0, -0.9, 0], sp: [0.2, 0.7], c: R, s: 0.16, life: 2.4, spin: 3, add: false });
    await wait(1.7);
  }
  cine(false);
  healAll();
  if (seal) {
    const im = icon('fener');
    im.style.cssText = 'width:6rem;height:6rem;color:#f5b83d;filter:drop-shadow(0 .25rem 0 #c9851a)';
    sfx('gorev');
    await modal(seal, h('div', '', im, h('p', '', 'Fener yandı! Bölgenin renkleri geri geldi.'), h('p', '', sayac(flag))), 'Yola devam!');
  }
  F.muzik();
  const k = F.npcs.find(q => q.d.keeper);
  if (k && flag !== 'f_kale') F.two(k);
  else F.camFix = null;
  F.refresh();
  F.save();
}
let TK = null;
export const tasBagla = f => {
  TK = f;
};
const tasKur = F => TK?.(F);
export { Actor };
