// Görev defteri: sekmeler, görev kartları, seçilenin ayrıntısı ve "Takip et"
import { h, html, icon, itIcon, tap, btn } from './dom.js';
import { S, fl, beadN } from '../game/state.js';
import { SPECIES, suda } from '../data/species.js';
import { ZONES, outer } from '../world/zones.js';
import { objective } from '../data/story.js';
import { GOREV, gAcik, gAlindi, gBitti, gCanli, gMetin } from '../data/gorev.js';
import { gorevTamamla, OZET } from '../data/gorevler.js';
import { ITEMS } from '../data/items.js';
import { BONCUK } from '../data/places.js';
import { balikN } from '../game/olta.js';
import { KITAP } from '../data/story2.js';
import { kulN } from '../game/kultur.js';
import { mapSvg, pin } from './map.js';
const SEK = [
  ['ana', 'kitap', 'Ana Hikâye'],
  ['fener', 'fener', 'Fenerler'],
  ['gonul', 'can', 'Gönül'],
  ['diyar', 'gorev', 'Yan'],
  ['efsane', 'yildiz', 'Efsaneler'],
  ['usta', 'zanaat', 'Uğraşlar'],
  ['ilan', 'defter', 'İlanlar'],
  ['biten', 'ok', 'Biten'],
];
const YEDI = [
  ['f_ova', 'Gelincik Feneri', 'Lale', 'ova'],
  ['f_teras', 'Dalga Feneri', 'Poyraz', 'teras'],
  ['f_vadi', 'Kaya Feneri', 'Usta Kaya', 'vadi'],
  ['f_magara', 'Yıldız Feneri', 'Yıldız', 'magara'],
  ['f_doruk', 'Kar Feneri', 'Ayaz', 'doruk'],
  ['f_kale', 'Gece Feneri', 'Gece Hanım', 'kale'],
  ['son', 'Çınaraltı Feneri', 'Nuri Dede', 'koy'],
];
const BOS = {
  gonul: 'Diyarları gez, kişilerle konuş. Başında turkuaz ünlem olanların bir derdi var.',
  diyar: 'Henüz yan görevin yok. Başında turkuaz ünlem olan kişilerle konuş.',
  efsane: 'Efsaneler, yedi fener yanınca uyanır.',
  ilan: 'Şu an asılı bir ilan yok.',
  biten: 'Tamamladığın görevler burada birikir.',
};
let sek = 'ana',
  secili = null;
/** ödül rozetleri. o: metin ya da [[eşya, adet], ['akce', n]] */
export const odulRozet = o =>
  !o
    ? null
    : typeof o === 'string'
      ? h('span', '', o)
      : o.map(([k, n]) => h('span', '', k === 'akce' ? icon('akce') : itIcon(ITEMS[k]), k === 'akce' ? `${n} akçe` : `${n > 1 ? n + ' ' : ''}${ITEMS[k].n}`));
const sayiDolu = (a, b) => {
  const i = h('i');
  i.style.width = Math.min(100, (a / b) * 100) + '%';
  return h('div', 'gbar', h('div', 'bar', i), h('b', '', `${a} / ${b}`));
};
const yerAdi = z => ZONES[z].name + (ZONES[z].indoor ? ', ' + ZONES[ZONES[z].par].name : '');
const satir = (ic, a, b) => b && h('div', 'gsat', icon(ic), h('small', '', a), h('div', '', b));
/** hedefin çevresini gösteren küçük harita */
function minik(F, y) {
  const Z = outer(y.z),
    [cx, cy] = pin(Z, { x: ZONES[y.z].indoor ? 0 : y.x || 0, z: ZONES[y.z].indoor ? 0 : y.y || 0 }),
    w = 430,
    b = 215,
    x = Math.max(0, Math.min(1000 - w, cx - w / 2)),
    k = Math.max(0, Math.min(545 - b, cy - b / 2)),
    bu = outer(F.zone);
  return html('gmin', mapSvg(bu, null, Z, pin(bu, F.p)).replace('viewBox="0 0 1000 545"', `viewBox="${x} ${k} ${w} ${b}"`));
}
function sayaclar() {
  const ln = (ic, t) => h('div', 'ln', icon(ic), ' ' + t);
  return [
    h('h2', '', 'Sayaçlar'),
    ln('goz', `Nazar boncuğu: ${beadN()} / ${BONCUK}`),
    ln('fener', `Kayıp fener: ${['f_liman', 'f_orman', 'f_bozkir'].filter(fl).length} / 3`),
    S.olta ? ln('balik', `Tutulan balık türü: ${balikN()} / ${Object.keys(SPECIES).filter(suda).length}`) : null,
    KITAP.some(k => fl('ktp_' + k)) ? ln('kitap', `Fener defteri: ${KITAP.filter(k => fl('ktp_' + k)).length} / ${KITAP.length}`) : null,
    S.nam?.top
      ? ln('cami', `Bugün ${Object.keys(S.nam.k).length} / 5 vakit · Kılınan namaz: ${S.nam.top}${S.nam.enseri ? ` · En uzun seri: ${S.nam.enseri} gün` : ''}`)
      : null,
    S.kul && kulN() ? ln('halay', `Yöre kültürü: ${kulN()} / 20`) : null,
    S.tower ? ln('yildiz', `Bin Bir Gece rekoru: ${S.tower} gece`) : null,
  ];
}
export function gorevSayfa(pg, F, go, close) {
  gorevTamamla();
  const sol = h('div', 'gsek'),
    orta = h('div', 'sheet col gkar'),
    sag = h('div', 'sheet col gayr');
  pg.append(sol, orta, sag);
  const izle = id => {
    F.izle(id);
    F.izBekle = 1;
    close();
  };
  /** sekmedeki kartlar: { id, n, t, ic, c, goster() } */
  const kartlar = () => {
    const G = q => ({
      id: q.id,
      n: q.n,
      t: gBitti(q) ? 'Tamamlandı' : gMetin(q),
      ic: gBitti(q) ? 'ok' : gAlindi(q) ? 'gorev' : 'unlem',
      c: gBitti(q) ? 'ok' : gAlindi(q) ? '' : 'duy',
      goster: () => ayrinti(q),
    });
    if (sek === 'ana') {
      const o = objective();
      return [
        { id: 'adim', n: o.s, t: o.t, ic: 'gorev', c: 'ana', goster: anaAyrinti },
        { id: 'ozet', n: 'Şimdiye dek', t: 'Hikâyenin özeti', ic: 'kitap', c: '', goster: ozet },
      ];
    }
    if (sek === 'biten') return GOREV.filter(gBitti).map(G);
    const L = GOREV.filter(q => q.grup === sek && (gCanli(q) || (sek === 'fener' && gBitti(q)))).sort((a, b) => gAcik(a) - gAcik(b));
    if (sek === 'fener')
      return [
        ...YEDI.map(([f, n, b, z]) => ({
          id: f,
          n,
          t: fl(f) ? 'Yanıyor' : 'Sönük',
          ic: 'fener',
          c: fl(f) ? 'yan' : 'son',
          goster: () => [
            h('h2', '', n),
            h('p', 'mq', fl(f) ? 'Işığı yanıyor, bölgenin renkleri yerine geldi.' : 'Sisin içinde sönük bekliyor.'),
            satir('dost', 'Bekçisi', b),
            satir('harita', 'Nerede', fl('v_' + z) ? ZONES[z].name : 'Henüz görmedin'),
            fl('v_' + z) && minik(F, { z, x: 0, y: 0 }),
          ],
        })),
        ...L.map(G),
      ];
    const K = L.map(G);
    if (sek === 'usta') K.unshift({ id: 'sayac', n: 'Sayaçlar', t: 'Boncuk, balık, namaz, kültür', ic: 'yildiz', c: '', goster: sayaclar });
    return K;
  };
  const nerede = y => {
    if (!y?.z || !ZONES[y.z]) return null;
    const n = F.durak(y.z);
    return yerAdi(y.z) + (y.z === F.zone ? ' (buradasın)' : n > 90 ? ' (yolu henüz kapalı)' : outer(y.z) === outer(F.zone) ? '' : `, ${n} durak ötede`);
  };
  const anaAyrinti = () => {
    const o = objective(),
      iz = !S.izle && !F.hedef;
    return [
      h('h2', '', o.s),
      h('p', 'mq', o.t.replace(/\s*\(\d+\s*\/\s*\d+[^)]*\)/, '')),
      h('div', 'gbut', iz ? h('div', 'gizl', icon('ok'), 'Ekranda bu görev izleniyor') : btn('gold', 'Ana hikâyeye dön', () => izle(null))),
      satir('harita', 'Nerede', nerede(o)),
      o.k && satir('yildiz', 'İlerleme', sayiDolu(...o.k)),
      o.z && ZONES[o.z] && minik(F, o),
    ];
  };
  const ozet = () => [
    h('h2', '', 'Şimdiye dek'),
    ...OZET.filter(q => q.if()).map(q => h('p', 'goz', q.t)),
    !fl('starter') && h('p', 'goz', 'Yolculuğun daha yeni başlıyor.'),
  ];
  const ayrinti = q => {
    const b = gBitti(q),
      y = b ? null : q.hedef?.(),
      k = b ? null : q.ileri?.();
    return [
      h('h2', '', q.n),
      h('p', 'mq', b ? 'Bu görevi tamamladın.' : gMetin(q)),
      b
        ? null
        : h(
            'div',
            'gbut',
            S.izle === q.id
              ? [h('div', 'gizl', icon('ok'), 'İzleniyor'), btn('sm soft', 'Ana hikâyeye dön', () => izle(null))]
              : btn('gold', 'Takip et', () => izle(q.id)),
          ),
      satir('dost', 'Kim', q.kim),
      satir('harita', 'Nerede', nerede(y)),
      k && k[1] > 1 && satir('yildiz', 'İlerleme', sayiDolu(...k)),
      q.odul && satir('sandik', 'Kazandırır', h('div', 'odl', odulRozet(q.odul))),
      y?.z && ZONES[y.z] && minik(F, y),
    ];
  };
  const sec = k => {
    secili = k.id;
    for (const e of orta.children) e.classList.toggle('sel', e.kid === k.id);
    sag.replaceChildren(...k.goster().flat().filter(Boolean));
    sag.scrollTop = 0;
  };
  const ciz = () => {
    const K = kartlar();
    sol.replaceChildren(
      ...SEK.map(([k, ic, n]) => {
        const s = k === 'ana' || k === 'fener' || k === 'biten' ? 0 : GOREV.filter(q => q.grup === k && gCanli(q) && gAlindi(q)).length;
        return tap(h('button', 'gse' + (k === sek ? ' on' : ''), icon(ic), h('span', '', n), s ? h('i', '', s) : null), () => {
          sek = k;
          secili = null;
          ciz();
        });
      }),
    );
    orta.replaceChildren(
      ...(K.length
        ? K.map(k => {
            const e = tap(
              h('div', 'gk touch ' + k.c, h('div', 'gki', icon(k.ic)), h('div', '', h('b', '', k.n), h('small', '', k.t)), S.izle === k.id ? icon('iz', 'gkz') : null),
              () => sec(k),
            );
            e.kid = k.id;
            return e;
          })
        : [h('p', 'gbos', BOS[sek] || 'Burada henüz bir şey yok.')]),
    );
    orta.scrollTop = 0;
    const k = K.find(k => k.id === (secili ?? S.izle)) || K[0];
    if (k) sec(k);
    else sag.replaceChildren(h('div', 'gbo2', icon('gorev')));
  };
  ciz();
}
