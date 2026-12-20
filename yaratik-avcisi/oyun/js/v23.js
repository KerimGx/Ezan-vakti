// =====================================================================
//  v23: GENİŞ GÖRÜŞ + KONUŞAN NPC YANINA GELİR + DOLAŞAN KASABALILAR
//  • Dünyada yakınlaştırma azaltıldı (daha geniş görüş alanı).
//  • Bir hikâye konuşmasında ("Ad: ...") konuşan kişi aynı haritada ve
//    uzaktaysa önce yürüyüp oyuncunun yanına gelir, ona döner, sonra konuşur.
//  • Sıradan kasabalılar (dükkân, eğitmen, görev kişisi olmayanlar)
//    evlerinin/yerlerinin etrafında 1-2 karelik alanda kendi kendilerine
//    dolaşır; oyuncunun yolunu kesmez, kapı ve geçitlere basmaz.
// =====================================================================
(function () {
  // ---------------- görüş alanı ----------------
  const DUNYA_Z = () => (RLW > RLH ? 1.0 : 1.08);   // eski: 1.28
  const g0 = gorunum;
  const g1 = function (mod) {
    g0(mod);
    if (mod !== 'dunya' || !O) return;
    let h; try { h = harita(); } catch (e) { return; }
    if (!h || h.ic) return;                       // iç mekânları v22 sığdırıyor
    ZOOM = DUNYA_Z();
    LW = RLW / ZOOM; LH = RLH / ZOOM; OX = (LW - 192) / 2; OY = (LH - 192) / 2; HUD_OY = OY;
  };
  try { gorunum = g1; } catch (e) { }
  window.gorunum = g1;

  // ---------------- ortak: yer ayırma (yürürken hedef kare dolu sayılır) ----------------
  const npcBul0 = npcBul;
  const npcBul1 = function (h, x, y) { return h.npc.find(n => gorunur(n) && ((n.x === x && n.y === y) || (n._hx === x && n._hy === y))); };
  try { npcBul = npcBul1; } catch (e) { }
  window.npcBul = npcBul1;
  const bos = (h, x, y, ben) => {
    const t = karoAl(h, x, y); if (!t || !GECER.has(t)) return false;
    if (x === O.x && y === O.y) return false;
    if (hareket && x === O.x + hareket.dx && y === O.y + hareket.dy) return false;
    if (h.isinlar && h.isinlar[x + ',' + y]) return false;
    const n = npcBul1(h, x, y); if (n && n !== ben) return false;
    if (typeof esyaBul === 'function' && esyaBul(h, x, y)) return false;
    return true;
  };
  const YONLER = [[0, -1, 'yukari'], [0, 1, 'asagi'], [-1, 0, 'sol'], [1, 0, 'sag']];
  const yonAd = (dx, dy) => dx > 0 ? 'sag' : dx < 0 ? 'sol' : dy > 0 ? 'asagi' : 'yukari';
  async function adim(n, dx, dy, sure = 180) {
    n._hx = n.x + dx; n._hy = n.y + dy; n.yon = yonAd(dx, dy);
    n.anim = { dx, dy, t0: performance.now() }; await bekle(sure);
    n.x += dx; n.y += dy; n.anim = null; n._hx = n._hy = undefined;
  }

  // ---------------- konuşan kişi yanına gelir ----------------
  function yol(h, n, enFazla = 22) {
    // oyuncuya bitişik boş bir kareye en kısa yol (BFS)
    const hedef = new Set(YONLER.map(([dx, dy]) => (O.x + dx) + ',' + (O.y + dy)));
    const geldi = new Map([[n.x + ',' + n.y, null]]), q = [[n.x, n.y, 0]];
    while (q.length) {
      const [x, y, d] = q.shift();
      if (hedef.has(x + ',' + y)) { const p = []; let k = x + ',' + y; while (geldi.get(k)) { const [px, py] = geldi.get(k); const [cx, cy] = k.split(',').map(Number); p.unshift([cx - px, cy - py]); k = px + ',' + py; } return p; }
      if (d >= enFazla) continue;
      for (const [dx, dy] of YONLER) {
        const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (geldi.has(k)) continue;
        if (!bos(h, nx, ny, n)) continue;
        geldi.set(k, [x, y]); q.push([nx, ny, d + 1]);
      }
    }
    return null;
  }
  async function yanimaGel(n) {
    const h = harita(), p = yol(h, n); if (!p) return;
    n._konusuyor = true;
    for (const [dx, dy] of p) await adim(n, dx, dy, 170);
    const dx = O.x - n.x, dy = O.y - n.y; n.yon = yonAd(dx, dy); O.yon = TERS[n.yon];
    n._konusuyor = false; n._sonra = performance.now() + 9000;
    await bekle(120);
  }
  window.yanimaGel = yanimaGel;
  const say0 = say;
  const say1 = async function (metin, oto) {
    try {
      const m = typeof metin === 'string' && metin.match(/^([^:\n]{2,32}):/);
      if (m && durum === 'dunya' && O && !NAMAZ_DURUS) {
        const h = harita();
        if (h && !h.ic) {
          const ad = m[1].trim(), n = h.npc.find(k => k.ad === ad && gorunur(k));
          if (n && !n.anim) { const d = Math.abs(n.x - O.x) + Math.abs(n.y - O.y); if (d > 2 && d <= 16) { dialogKapat(); await yanimaGel(n); } }
        }
      }
    } catch (e) { console.error(e); }
    return say0(metin, oto);
  };
  try { say = say1; } catch (e) { }
  window.say = say1;

  // ---------------- dolaşan kasabalılar ----------------
  const ICDOLAS = new Set(['ev', 'konak', 'yuva']);
  function dolasir(n, h) {
    if (n._gez !== undefined) return n._gez;
    const hikaye = /^(bilge|deniz|sis|baron|ozel|kral)/.test(n.id || '');
    n._gez = !n.egitmen && !n.ozel && !n.dukkan && !n.magaza && !n.gorunur && !hikaye && (!h.ic || ICDOLAS.has(h.tip));
    n._yar = h.ic ? 1 : 2;
    return n._gez;
  }
  const dialogAcik = () => { const d = document.getElementById('dialog'); return d && d.style.display && d.style.display !== 'none'; };
  function dolas(now) {
    if (durum !== 'dunya' || !O || kilit || aktifMenu || NAMAZ_DURUS || dialogAcik()) return;
    let h; try { h = harita(); } catch (e) { return; } if (!h || !h.npc) return;
    for (const n of h.npc) {
      if (n.anim || n._konusuyor || !dolasir(n, h) || !gorunur(n)) continue;
      if (n._sonra === undefined) { n._sonra = now + 800 + Math.random() * 4000; continue; }
      if (now < n._sonra) continue;
      n._sonra = now + 1600 + Math.random() * 4200;
      const uzak = Math.abs(n.x - O.x) + Math.abs(n.y - O.y);
      if (uzak > 16) continue;                                   // görüş dışındakiler dinlenir
      if (Math.random() < .3) { n.yon = YONLER[Math.floor(Math.random() * 4)][2]; continue; } // sadece etrafa bakar
      // evine doğru dönme eğilimi: yarıçap sınırındaysa geri adım seçilir
      const sec = YONLER.slice().sort(() => Math.random() - .5);
      for (const [dx, dy] of sec) {
        const nx = n.x + dx, ny = n.y + dy;
        if (Math.abs(nx - n.x0) > n._yar || Math.abs(ny - n.y0) > n._yar) continue;
        if (Math.abs(nx - O.x) + Math.abs(ny - O.y) < 2) continue;
        if (!bos(h, nx, ny, n)) continue;
        adim(n, dx, dy, 260);
        break;
      }
    }
  }
  const gun0 = guncelle;
  const gun1 = function (dt) { gun0(dt); try { dolas(performance.now()); } catch (e) { } };
  try { guncelle = gun1; } catch (e) { }
  window.guncelle = gun1;
})();
