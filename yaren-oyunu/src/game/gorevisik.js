// Görevi dünyada gösteren her şey: hedefteki ışık sütunu, yüzen işaret ve kenar oku, ateşböceği izi, "Görev Tamamlandı" şeridi, ilk ipuçları
import * as THREE from 'three';
import { G } from '../core.js';
import { S, fl, set } from './state.js';
import { eklenti, olay } from './eklenti.js';
import { YolBul } from './yolbul.js';
import { F } from './field.js';
import { GOREV, eski, gBitti } from '../data/gorev.js';
import '../data/gorevler.js';
import { btn, h, html, icon, root, goster } from '../ui/dom.js';
import { odulRozet } from '../ui/gorev.js';
import { toast } from '../ui/hud.js';
import { sfxYa } from '../audio.js';
const hyp = Math.hypot,
  r = Math.random,
  RENK = { ana: '#ffc53d', yan: '#3fe0d2', yol: '#a8d8ff' },
  V = new THREE.Vector3(),
  P = new THREE.Vector3();
let alan = null, // yol alanı
  isik = null, // ışık sütunu
  el = null, // yüzen işaret
  hedefY = 0,
  hedefN = null,
  kare = 0,
  iz = null,
  ters = null,
  biten = null,
  sira = [],
  serit = null;
// ---------- ışık sütunu ----------
function sutun() {
  if (isik) return isik;
  const m = halka =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      uniforms: { c: { value: new THREE.Color('#ffc53d') }, a: { value: 0 }, t: { value: 0 } },
      vertexShader:
        'varying vec3 n,v; varying vec2 u; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; n=normalMatrix*normal; u=uv; gl_Position=projectionMatrix*p; }',
      fragmentShader: `uniform vec3 c; uniform float a,t; varying vec3 n,v; varying vec2 u;
void main(){ ${
        halka
          ? 'float d=length(u-.5)*2., q=fract(t*.45); float al=smoothstep(.12,0.,abs(d-.3-q*.62))*(1.-q)+smoothstep(.09,0.,abs(d-.62))*.55+smoothstep(.62,0.,d)*.16; vec3 k=c;'
          : 'float f=abs(dot(normalize(n),normalize(v))), al=smoothstep(.05,.95,f)*pow(1.-u.y,1.5)*(.86+.14*sin(u.y*22.-t*5.)); vec3 k=mix(c,vec3(1.,.97,.86),f*f*.45);'
      }
gl_FragColor=vec4(k*al,al*.62)*a;
#include <colorspace_fragment>
}`,
    });
  const g = (isik = new THREE.Group());
  g.boru = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 1, 20, 1, true).translate(0, 0.5, 0), m(0));
  g.halka = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2), m(1));
  for (const x of [g.boru, g.halka]) {
    x.frustumCulled = false;
    x.renderOrder = 7;
    g.add(x);
  }
  return g;
}
// ---------- yüzen işaret ----------
function isaretKur() {
  el = h(
    'div',
    'gis',
    (isaretKur.ok = html(
      'gok',
      '<svg viewBox="0 0 40 40"><path d="M20 4l12 24-12-6-12 6z" fill="currentColor" stroke="#2b2142" stroke-width="3.5" stroke-linejoin="round"/></svg>',
    )),
    (isaretKur.ic = h('div', 'gic')),
    (isaretKur.m = h('small', '')),
  );
  root().append(el);
}
const SIMGE = { kapi: 'kapi', cikis: 'pusula' };
function isaret(y, d) {
  const acik = y && (!F.busy || F.serbest) && F.grace < 2.2;
  F.gisaret = acik;
  if (!acik) {
    if (el) goster(el, false);
    return;
  }
  if (!el?.isConnected) isaretKur();
  const o = F.adim,
    tur = F.serbest ? 'yol' : o.tur,
    ic = SIMGE[y.tip] || (tur === 'yol' ? 'pusula' : 'unlem'),
    key = ic + tur;
  if (el.key !== key) {
    el.key = key;
    el.className = 'gis ' + tur;
    isaretKur.ic.replaceChildren(icon(ic));
  }
  const W = innerWidth,
    H = innerHeight,
    R = Math.min(H * 0.0365, W * 0.0195),
    x = hedefN ? hedefN.x : y.x,
    z = hedefN ? hedefN.z : y.z,
    ust = F.W.Z.indoor && !hedefN ? 0.9 : y.tip === 'cikis' ? (d < 13 ? 4.5 : 3) : y.tip === 'kapi' ? (d < 5.2 ? 3.7 : 2.7) : hedefN ? (d < 4.5 ? 2.6 : 2.2) : 1.9;
  V.set(x, hedefY + ust + Math.sin(G.t * 3) * 0.09, z).applyMatrix4(G.cam.matrixWorldInverse);
  const arka = V.z > -0.3;
  P.copy(V).applyMatrix4(G.cam.projectionMatrix);
  let sx = (P.x * 0.5 + 0.5) * W,
    sy = (0.5 - P.y * 0.5) * H,
    kenar = arka || sx < 1.5 * R || sx > W - 1.5 * R || sy < 1.5 * R || sy > H - 1.5 * R,
    aci = 0;
  if (kenar) {
    // ekran dışı: ortadan hedefe doğru kenara taşı; düğmelerin ve çubuğun üstüne binmez
    let dx = arka ? V.x : sx - W / 2,
      dy = arka ? Math.max(1, Math.abs(V.x) * 0.35 + V.z) : sy - H / 2;
    const l = hyp(dx, dy) || 1;
    dx /= l;
    dy /= l;
    aci = Math.atan2(dx, -dy);
    const L = 2.4 * R,
      Rg = W - 2.4 * R,
      T = 8.2 * R,
      B = H - 3.6 * R,
      k = Math.min(dx > 0 ? (Rg - W / 2) / dx : dx < 0 ? (L - W / 2) / dx : 1e9, dy > 0 ? (B - H / 2) / dy : dy < 0 ? (T - H / 2) / dy : 1e9);
    sx = W / 2 + dx * k;
    sy = H / 2 + dy * k;
    if (sx < 14.5 * R || sx > W - 14.5 * R) sy = Math.min(sy, H - 18.5 * R);
  } else {
    if (sy < 8.4 * R && (sx > W - 19 * R || sx < 34 * R)) sy = 8.4 * R;
    sy = Math.max(sy, 4 * R);
  }
  const c = kenar ? 0.82 : Math.max(0.68, Math.min(1, 15 / d));
  goster(el, true);
  const yeni = `translate(${Math.round(sx * 2) / 2}px,${Math.round(sy * 2) / 2}px) scale(${c.toFixed(2)})`;
  if (el.don !== yeni) el.style.transform = el.don = yeni;
  if (el.kn !== kenar) el.classList.toggle('kenar', (el.kn = kenar));
  if (kenar) {
    const q = Math.round(aci * 50) / 50;
    if (el.aci !== q) isaretKur.ok.style.transform = `rotate(${(el.aci = q)}rad)`;
    const alt = Math.abs(aci) > 2.2; // ok aşağı bakarken yazı üste geçer
    if (el.alt !== alt) el.classList.toggle('alt', (el.alt = alt));
  }
  const m = d > 7 && kare % 8 === 0 ? Math.round(F.kalanYol ?? d) + ' m' : d <= 7 ? '' : null;
  if (m != null && el.m !== m) isaretKur.m.textContent = el.m = m;
}
// ---------- ateşböceği izi ----------
F.izGoster = (sessiz = 0) => {
  if (!F.W || F.busy) return;
  const y = F.yon;
  if (!y) {
    if (!sessiz) toast(F.adim?.t ? 'Bu görevin belli bir yeri yok. Gez, bul, dene!' : 'Şimdilik izlenecek yol yok.', icon('iz'), null);
    return;
  }
  if (hyp(y.x - F.p.x, y.z - F.p.z) < 3) {
    if (!sessiz) toast('Hedefin tam yanındasın.', icon('ok'), null);
    return;
  }
  if (!fl('rh_iz')) set('rh_iz');
  iz = { t: 0, P: null, i: 0 };
  sfxYa('iz', 'isilti');
};
function izAdim(dt) {
  if (!iz) return;
  if (!iz.P) {
    if (!alan?.hazir) {
      if ((iz.t += dt) > 4) iz = null;
      return;
    }
    const Y = alan.yol(F.p.x, F.p.z, 34) || [
        [F.p.x, F.p.z],
        [F.yon.x, F.yon.z],
      ],
      Q = [];
    let kal = 0.6;
    for (let i = 1; i < Y.length && Q.length < 44; i++) {
      const [ax, az] = Y[i - 1],
        bx = Y[i][0] - ax,
        bz = Y[i][1] - az,
        l = hyp(bx, bz);
      let s = kal;
      for (; s < l && Q.length < 44; s += 0.8) Q.push(ax + (bx * s) / l, az + (bz * s) / l);
      kal = s - l;
    }
    iz.P = Q;
    iz.t = 0;
    F.iz = Y;
  }
  iz.t += dt;
  const n = iz.P.length / 2,
    bas = Math.min(n, Math.floor(iz.t * 17));
  for (; iz.i < bas; iz.i++) bocek(iz.i, 2, 3.6);
  // iz boyunca birkaç saniye kırpışma
  if (iz.t < 6.5) {
    if (bas > 1 && r() < dt * 26) bocek((r() * bas) | 0, 1, 1.6);
  } else {
    iz = null;
    F.iz = null;
  }
}
const EM = { kind: 'glow', n: 1, p: V, r: 0.22, sp: [0.02, 0.16], v: [0, 0.07, 0], c: null, s: [0.24, 0.5], s1: 0.05, life: [2, 3], fin: 0.15 },
  BOCEK = { ana: ['#ffe27a', '#fff6c8', '#ffc53d'], yan: ['#8ff5ea', '#e6fffb', '#3fe0d2'], yol: ['#cfe8ff', '#ffffff', '#a8d8ff'] };
function bocek(i, n, om) {
  const x = iz.P[i * 2],
    z = iz.P[i * 2 + 1];
  EM.p = P.set(x, F.W.height(x, z) + 0.3 + r() * 0.35, z);
  EM.n = n;
  EM.c = BOCEK[F.adim?.tur] || BOCEK.ana;
  EM.life[0] = om * 0.8;
  EM.life[1] = om * 1.2;
  F.fx.emit(EM);
}
/** oyuncu bir süre hedeften uzaklaşırsa izi kendiliğinden göster */
function tersYon(dt) {
  const k = F.kalanYol;
  if (k == null || F.busy) return;
  const key = alan.key;
  if (!ters || ters.key !== key) ters = { key, az: k, t: 0, ara: 25, n: 0 };
  ters.ara -= dt;
  if (k < ters.az) {
    ters.az = k;
    ters.t = 0;
  } else if (k > ters.az + 16 && F.spd > 1) ters.t += dt;
  if (ters.t > 5 && ters.ara < 0 && ters.n < 3) {
    ters.n++;
    ters.ara = 70;
    ters.t = 0;
    ters.az = k;
    F.izGoster(1);
  }
}
// ---------- görev tamamlandı ----------
function bitenBak() {
  eski.tamamla();
  const L = GOREV.filter(gBitti);
  if (!biten) {
    biten = new Set(L.map(q => q.id));
    return;
  }
  for (const q of L)
    if (!biten.has(q.id)) {
      biten.add(q.id);
      if (S.izle === q.id) S.izle = null;
      sira.push(q);
      olay('gorev', { id: q.id });
    }
}
function seritBak() {
  // konuşma başlarsa yazının üstünü kapatmaz
  if (serit) serit.style.visibility = F.busy && !F.serbest ? 'hidden' : '';
  if (serit || !sira.length || F.busy) return;
  const q = sira.shift();
  serit = h('div', 'gbt', h('div', 'gbi', icon('ok')), h('div', '', h('small', '', 'Görev Tamamlandı'), h('b', '', q.n), h('div', 'odl', odulRozet(q.odul))));
  root().append(serit);
  sfxYa('gorev_bitti', 'gorev');
  setTimeout(() => {
    serit?.remove();
    serit = null;
  }, 4200);
}
// ---------- ilk ipuçları ----------
const IPUCU = [
  { f: 'rh_kart', y: 'kart', t: 'Görevin burada yazar. Ok yürüyeceğin yönü, sayı kalan yolu gösterir.', if: () => S.time > 5 },
  { f: 'rh_iz', y: 'izk', t: 'Yolu bulamazsan buna dokun: ateşböcekleri sana yol gösterir.', if: () => fl('t_aras0') && F.yon && (F.kalanYol || 0) > 14 },
  {
    f: 'rh_defter',
    y: 'kart',
    t: 'Yeni bir görevin var! Karta dokun, görev defterinden istediğini izle.',
    if: () => GOREV.some(q => q.grup !== 'usta' && q.grup !== 'fener' && fl(q.id + '_a') && !gBitti(q)),
  },
];
const bildirimVar = () => !!document.querySelector('.toasts')?.childElementCount;
let ip = null,
  ipT = 3;
function ipucuKapat(q) {
  if (!ip) return;
  ip.el.remove();
  if (q) set(q.f);
  ip = null;
  ipT = 14;
}
function rehber(dt) {
  if (ip) {
    const gizli = F.busy || G.ark?.et || bildirimVar();
    goster(ip.el, !gizli);
    if (!gizli) ip.t -= dt;
    if (ip.t < 0 || fl(ip.q.f)) ipucuKapat(ip.q);
    return;
  }
  if (F.busy || G.ark?.et || bildirimVar() || (ipT -= dt) > 0) return;
  ipT = 1.5;
  if (S.rehber === 0) return;
  const q = IPUCU.find(q => !fl(q.f) && q.if());
  if (!q) return;
  const e = h(
    'div',
    'ipu ' + q.y,
    h('span', '', q.t),
    h(
      'div',
      'row',
      btn('sm gold', 'Tamam', () => ipucuKapat(q)),
      btn('sm soft', 'İpuçlarını kapat', () => {
        S.rehber = 0;
        ipucuKapat(q);
      }),
    ),
  );
  root().append(e);
  ip = { q, el: e, t: 14 };
}
eklenti({
  kur(F) {
    alan = null;
    iz = null;
    ters = null;
    ipT = Math.max(ipT, 6); // bölge adı görünürken ipucu çıkmasın
    F.kalanYol = F.ilk = F.iz = null;
    const g = sutun();
    g.boru.scale.set(F.W.Z.indoor ? 0.6 : 1, F.W.Z.indoor ? 2.3 : 13, F.W.Z.indoor ? 0.6 : 1);
    g.halka.scale.setScalar(F.W.Z.indoor ? 0.62 : 1);
    g.visible = false;
    F.W.scene.add(g);
    if (S !== bitenBak.s || S.v !== 1 || bitenBak.ad !== S.name) biten = null;
    bitenBak.s = S;
    bitenBak.ad = S.name;
    // eski yolcular için: yalnızca yeni olan iz düğmesi anlatılır
    if (fl('f_ova') && !fl('rh_kart')) {
      S.fl.rh_kart = 1;
      S.fl.rh_defter = 1;
    }
  },
  sil(F) {
    isik?.parent?.remove(isik);
    if (el) goster(el, false);
    ip?.el.remove();
    ip = null;
    alan = null;
    iz = null;
    F.iz = null;
  },
  yenile() {
    bitenBak();
    kare = -1; // hedefi hemen yeniden bak
  },
  kare(F, dt) {
    const y = F.yon,
      p = F.p;
    kare++;
    if (kare % 24 === 0) {
      hedefN = y?.tip === 'yer' ? F.npcs.find(n => hyp(n.x - y.x, n.z - y.z) < 1.2) || null : null;
      if (y) {
        hedefY = hedefN ? hedefN.a.position.y : Math.max(F.W.height(y.x, y.z), F.W.Z.indoor ? -99 : F.W.suKotu(y.x, y.z));
        alan ||= new YolBul(F.W);
        alan.iste(y.x, y.z, y.r, new Set(F.npcs.filter(n => n.d.gez && n.col).map(n => n.col)));
      }
    }
    if (y && alan) {
      alan.adim(F.busy && !F.serbest ? 5 : 2.2, p.x, p.z);
      if (kare % 10 === 0) {
        F.kalanYol = alan.hazir ? alan.kalan(p.x, p.z) : null;
        // okun baktığı yer: görüş hattı açık en uzak yol noktası (köşeyi kestirmez)
        const Y = alan.hazir ? alan.yol(p.x, p.z, 9) : null;
        F.ilk = Y ? (Y[2] && hyp(Y[1][0] - p.x, Y[1][1] - p.z) < 0.9 ? Y[2] : Y[1] || Y[0]) : null;
      }
    } else F.kalanYol = F.ilk = null;
    const d = y ? hyp(y.x - p.x, y.z - p.z) : 0,
      g = isik;
    g.visible = !!y && (!F.busy || !!F.serbest);
    if (g.visible) {
      g.position.set(hedefN ? hedefN.x : y.x, hedefY + 0.06, hedefN ? hedefN.z : y.z);
      const a = Math.max(0, Math.min(1, (d - 2) / 5));
      g.boru.material.uniforms.a.value = a * 0.9;
      g.halka.material.uniforms.a.value = 0.35 + a * 0.6;
      for (const m of [g.boru.material, g.halka.material]) {
        m.uniforms.t.value = G.t;
        m.uniforms.c.value.set(F.serbest ? RENK.yol : RENK[F.adim.tur] || RENK.ana);
      }
    }
    isaret(y, d);
    izAdim(dt);
    if (y && alan) tersYon(dt);
    if (F.izBekle && !F.busy && alan?.hazir) {
      F.izBekle = 0;
      F.izGoster(1);
    }
    seritBak();
    rehber(dt);
  },
});
