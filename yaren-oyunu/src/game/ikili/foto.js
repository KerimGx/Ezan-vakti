// Birlikte fotoğraf: oyun görüntüsü kilim çerçevede; adlar, yer, tarih, yarenler. Kaydedilir ya da paylaşılır
import { G } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { btn, h, icon, portre, root } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { sfx } from '../../audio.js';
import { ZONES, outer } from '../../world/zones.js';
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
  W0 = 1200,
  H0 = 760;
const yukle = u =>
  new Promise(r => {
    const i = new Image();
    i.onload = () => r(i);
    i.onerror = () => r(null);
    i.src = u;
  });
/** kilim kenarı: elibelinde baklavalar */
function kilim(c, x, y, w, k, dik) {
  const R = ['#c8392f', '#f0b03f', '#2f7f7f', '#fff4dc'],
    n = Math.round(w / 38),
    s = w / n;
  for (let i = 0; i < n; i++) {
    const a = x + (dik ? k / 2 : s * (i + 0.5)),
      b = y + (dik ? s * (i + 0.5) : k / 2);
    for (const [j, r] of [
      [0, 0.5],
      [1, 0.32],
      [3, 0.14],
    ]) {
      c.fillStyle = j ? R[j] : R[i % 2 ? 0 : 2];
      c.beginPath();
      c.moveTo(a, b - k * r);
      c.lineTo(a + s * r, b);
      c.lineTo(a, b + k * r);
      c.lineTo(a - s * r, b);
      c.fill();
    }
  }
}
/** o an ekranda olanı çerçeveler; tuval döner */
export async function kare(A, o = {}) {
  const T = h('canvas');
  T.width = W0;
  T.height = H0;
  const c = T.getContext('2d'),
    ku = 34,
    iw = W0 - ku * 2,
    ih = H0 - ku * 2 - 104;
  G.r.render(G.scene, G.cam); // çizim tamponu ancak aynı işte okunur
  const K = G.r.domElement,
    q = Math.max(iw / K.width, ih / K.height),
    sw = iw / q,
    sh = ih / q;
  c.fillStyle = '#fff6e2';
  c.fillRect(0, 0, W0, H0);
  c.drawImage(K, (K.width - sw) / 2, (K.height - sh) / 2, sw, sh, ku, ku, iw, ih);
  c.fillStyle = '#6b3a2a';
  c.fillRect(0, 0, W0, ku);
  c.fillRect(0, H0 - ku, W0, ku);
  c.fillRect(0, 0, ku, H0);
  c.fillRect(W0 - ku, 0, ku, H0);
  kilim(c, 0, 0, W0, ku);
  kilim(c, 0, H0 - ku, W0, ku);
  kilim(c, 0, ku, H0 - ku * 2, ku, 1);
  kilim(c, W0 - ku, ku, H0 - ku * 2, ku, 1);
  const y = H0 - ku - 104,
    d = new Date();
  c.textAlign = 'center';
  c.fillStyle = '#7a2e22';
  c.font = "700 40px Lemonada, 'Baloo 2', sans-serif";
  c.fillText(o.ad || `${S.name || 'Sen'} ile ${A.ad}`, W0 / 2, y + 52, 700);
  c.fillStyle = '#5d4a3a';
  c.font = "600 23px 'Baloo 2', Nunito, sans-serif";
  c.fillText(`${o.yer || ZONES[outer(F.zone)]?.name || F.W?.Z.name || ''} · ${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`, W0 / 2, y + 86, 700);
  /* yarenler iki köşede */ const L = [S.team?.[0]?.sp, A.E?.fo?.[0]];
  for (let i = 0; i < 2; i++) {
    const p = L[i] && portre(L[i]);
    if (!p) continue;
    const im = await yukle(p.url);
    if (!im) continue;
    const w = im.width / p.cols,
      v = im.height / p.rows,
      px = i ? W0 - ku - 116 : ku + 20;
    c.save();
    c.beginPath();
    c.arc(px + 48, y + 52, 44, 0, 7);
    c.fillStyle = '#ffe2a8';
    c.fill();
    c.clip();
    c.drawImage(im, p.x * w, p.y * v, w, v, px, y + 4, 96, 96);
    c.restore();
  }
  return T;
}
async function kaydet(T) {
  const ad = `ottomon-${Date.now() % 1e8}.jpg`,
    A = window.YarenApp;
  try {
    if (A?.resim) {
      const ok = A.resim(T.toDataURL('image/jpeg', 0.9).split(',')[1], ad);
      return toast(ok ? 'Fotoğraf galerine kaydedildi.' : 'Kaydedilemedi. Ekran görüntüsü alabilirsin.', icon('goz'), ok ? null : 'hayir');
    }
    if (A) return toast('Bu sürümde ekran görüntüsü alarak saklayabilirsin.', icon('goz'), null);
    const b = await new Promise(r => T.toBlob(r, 'image/jpeg', 0.9));
    if (!b) return;
    const f = typeof File === 'function' ? new File([b], ad, { type: 'image/jpeg' }) : null;
    if (f && navigator.canShare?.({ files: [f] })) {
      await navigator.share({ files: [f], title: 'Ottomon' });
      return;
    }
    const a = h('a');
    a.href = URL.createObjectURL(b);
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Fotoğraf indirildi.', icon('goz'), null);
  } catch (e) {
    if (e?.name !== 'AbortError') toast('Kaydedilemedi. Ekran görüntüsü alabilirsin.', icon('goz'), 'hayir');
  }
}
/** çek, göster; kapanınca biter */
export async function fotoCek(A, o = {}) {
  const T = await kare(A, o),
    pr = h('div', 'ftp2');
  root().append(pr);
  setTimeout(() => pr.remove(), 420); // deklanşör ışığı
  S.on = S.on || {};
  S.on.ft = (S.on.ft || 0) + 1;
  await new Promise(r => {
    let bitti = 0;
    const bit = () => {
        if (bitti) return;
        bitti = 1;
        clearTimeout(t);
        e.remove();
        r();
      },
      e = h(
        'div',
        'shade ftk',
        h(
          'div',
          'ftc',
          T,
          h(
            'div',
            'row',
            btn('soft sm', 'Kapat', bit),
            btn('gold sm', [icon('yildiz'), 'Sakla'], () => kaydet(T)),
          ),
        ),
      ),
      t = setTimeout(bit, o.sn ? o.sn * 1000 : 60000);
    root().append(e);
    sfx('gorev');
  });
  return T;
}
