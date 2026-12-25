// Eklentiler: çekirdek döngüye (field.js) dokunmadan dünyaya yeni davranış katar.
const L = [],
  uyur = e => globalThis.F?.ani && !e.ani; // geçmişten bir sahne oynanırken yalnız `ani: 1` eklentiler çalışır
/**
 * e: {
 *   kur(F)                bölge kuruldu (kişiler, nesneler, yoldaş hazır; ekran hâlâ kapalı)
 *   sil(F)                bölgeden çıkılıyor: eklediğin her şeyi kaldır
 *   kare(F, dt)           her kare (F.busy iken de çalışır; gerekiyorsa kendin bak)
 *   yakin(F, px, pz)      → { d, t, ic, do } | null   yakındaki eylem: uzaklık, düğme yazısı, simge, async do(A)
 *   hiz(v, F, dt)         → v    yürüme hızını değiştirir (m/sn; koşu 5.6)
 *   yenile(F)             hikâye durumu değişti (F.refresh)
 *   yolda(v, F)           → v    truthy dönerse o karede çıkış/kapı geçişleri çalışmaz
 *   sezgi(k, w, F)        → k    yabaninin seni fark etme uzaklığının çarpanı (1 = olağan)
 *   bopt(o, F)            → o    savaş seçenekleri (xpk deneyim, gucK güç çarpanı, bagK bağ şansı eki, xpNot deneyim artışının adı)
 *   olay(ad, veri, F)     aşağıdaki olaylar
 *   ani: 1                anı sahnelerinde de çalışsın (yoksa F.ani varken uyur)
 * }
 * Olaylar: bolge {z, once} · savas {res, foes, tr, wild, caught} · fener {f} · esya {k, n} · bag {sp} ·
 *          balik {sp} · vakit {gir|az} · gun {gun} · gorev {id} · bayrak {k, v} · hava {t, once, ad, k}
 */
export const eklenti = e => {
  L.push(e);
  return e;
};
export const her = (ad, ...a) => {
  for (const e of L)
    if (!uyur(e))
      try {
        e[ad]?.(...a);
      } catch (x) {
        console.error(x);
      }
};
export const gecir = (ad, v, ...a) => {
  for (const e of L) if (e[ad] && !uyur(e)) v = e[ad](v, ...a);
  return v;
};
export const enYakin = (F, px, pz, d) => {
  let b = null;
  for (const e of L) {
    const q = uyur(e) ? null : e.yakin?.(F, px, pz);
    if (q && q.d < d) {
      d = q.d;
      b = q;
    }
  }
  return b;
};
export const olay = (ad, veri = {}) => her('olay', ad, veri, globalThis.F);
