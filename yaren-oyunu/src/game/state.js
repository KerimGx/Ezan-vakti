// Kayıt ve oyuncu durumu
import { make, setUid, heal, stats, learnable, gelistir } from './rules.js';
import { SOYU, SPECIES } from '../data/species.js';
import { olay } from './eklenti.js';
export const S = {};
const KEY = 'yaren.kayit',
  SK = 'yaren.ayar';
export const SET = { muz: 0.7, ses: 0.9, zor: 1, oto: 0, hiz: 1, grafik: 'oto', kare: 60, titre: 1, kamera: 1, sol: 0 };
const app = () => window.YarenApp;
const put = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
  try {
    app()?.save(k, v);
  } catch {}
};
const get = k => {
  let a = null;
  try {
    a = app()?.load(k) || null;
  } catch {}
  if (!a)
    try {
      a = localStorage.getItem(k);
    } catch {}
  return a;
};
/** kayıttan ayrı küçük saklama (cihaz kimliği) */
export const kutu = { al: get, koy: put };
export function loadSettings() {
  try {
    Object.assign(SET, JSON.parse(get(SK) || '{}'));
  } catch {}
}
export const saveSettings = () => put(SK, JSON.stringify(SET));
export function newGame(name, hero) {
  for (const k in S) delete S[k];
  Object.assign(S, {
    v: 1,
    name: name || 'Fenerci',
    hero,
    st: null,
    team: [],
    box: [],
    inv: { yag: 5, simit: 3 },
    money: 200,
    fl: {},
    seen: {},
    got: {},
    zone: 'koy',
    pos: { x: -9, z: 13, ry: 2.6 },
    heal: { z: 'koy' },
    beads: {},
    time: 0,
    steps: 0,
    uyum: 0,
    n: { sav: 0, bag: 0, kus: 0, olta: 0 },
    olta: 0,
    balik: {},
    saat: 10,
    gun: 1,
    v11: 1,
    v12: 1,
    v13: 1,
    v14: 1,
    v20: 1,
    v21: 1,
    v22: 1,
    on: {},
  });
}
export function save() {
  if (!S.v || globalThis.F?.ani) return; // anı sahnesi kayda geçmez
  S.when = Date.now();
  put(KEY, JSON.stringify(S));
}
export const hasSave = () => {
  try {
    const j = JSON.parse(get(KEY) || 'null');
    return j && j.v ? j : null;
  } catch {
    return null;
  }
};
export function loadGame() {
  const j = hasSave();
  if (!j) return false;
  for (const k in S) delete S[k];
  Object.assign(S, { olta: 0, balik: {}, on: {} }, j);
  // sonradan eklenen usta hareketleri eski yarenlerin öğrendikleri arasına girer
  for (const c of [...S.team, ...S.box]) if (c.kn && SPECIES[c.sp]) for (const m of learnable(c.sp, c.lv)) if (!c.kn.includes(m)) c.kn.push(m);
  for (const c of [...S.team, ...S.box, S.on?.tk?.ver]) if (c && SPECIES[c.sp]) gelistir(c);
  setUid(Math.max(0, ...[...S.team, ...S.box].map(c => c.id)) + 1);
  return true;
}
export const fl = k => !!S.fl[k],
  set = (k, v = 1) => {
    const yeni = !S.fl[k];
    S.fl[k] = v;
    if (yeni && v) olay('bayrak', { k, v });
  };
export const inv = k => S.inv[k] || 0;
export const give = (k, n = 1) => {
  S.inv[k] = Math.max(0, inv(k) + n);
};
export const TEAM = 5;
export function addYaren(c) {
  delete c.gone;
  delete c.boss;
  delete c.mist;
  delete c.basi;
  // hocada ya da siste yetişmişse emeği seninle baştan başlar; cevheri, huyu ve marifeti kendisinindir
  if (c.yt) c.em = [0, 0, 0, 0, 0, 0];
  delete c.yt;
  gelistir(c);
  c.hp = Math.min(c.hp, stats(c).can);
  S.got[c.sp] = 1;
  S.seen[c.sp] = 1;
  olay('bag', { sp: c.sp, c });
  if (S.team.length < TEAM) {
    S.team.push(c);
    return 'team';
  }
  S.box.push(c);
  heal(c);
  return 'box';
}
export const see = sp => {
  S.seen[sp] = 1;
};
export const healAll = () => S.team.forEach(heal);
export const alive = () => S.team.some(c => c.hp > 0);
export const lead = () => S.team.find(c => c.hp > 0) || S.team[0];
export const avgLv = () => (S.team.length ? S.team.reduce((a, c) => a + c.lv, 0) / S.team.length : 5);
export const beadN = () => Object.keys(S.beads).length;
export const gotN = () => Object.keys(S.got).length;
/** bu türden (ya da soyundan) bir dost var mı */
export const has = sp => S.team.concat(S.box).find(c => SOYU[sp].includes(c.sp));
export const newYaren = (sp, lv, o) => make(sp, lv, o);
export const spn = id => SPECIES[id].n;
/** umre: ihramdayken kahramanın kıyafeti değişir (erkekte iki parça beyaz örtü; hanımda sade, bol giysi) */
export const kadinMi = () => /[24]$/.test(S.hero),
  ihramda = () => (S.umre?.a || 0) > 0,
  kilik = nm => (ihramda() ? S.hero + (kadinMi() ? 'n' : S.umre.iz ? 'z' : 'i') : S.hero + (nm ? 'n' : ''));
export const buzz = ms => {
  if (!SET.titre) return;
  try {
    app() ? app().vibrate(ms) : navigator.vibrate?.(ms);
  } catch {}
};
