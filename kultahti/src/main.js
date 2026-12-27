import { Rng } from './core/rng.js';
import { Ses } from './core/ses.js';
import { Girdi } from './core/girdi.js';
import { GL } from './gfx/gl.js';
import { Sahne } from './gfx/sahne.js';
import { Arayuz } from './ui/arayuz.js';
import { World } from './game/sim.js';
import { newHero, save, load } from './game/hero.js';
import { seedIds } from './game/loot.js';
import { FLOORS, DIFFICULTY } from './data/monsters.js';
const KAYIT = 'kultahti-1', $ = s => document.querySelector(s), bekle = ms => new Promise(r => setTimeout(r, ms));

const HASIM = ['“Altının ağır geldi. Gel, canını da taşıyayım.”', '“Yine mi sen? Adımı sen koydun, unutma.”', '“Seni gömmekten yoruldum.”', '“Artık benden bile çok korkuyorlar. Sayende.”'];
const KATSOZ = ['Toprak kabarmış. Çıkmak isteyen çok.', 'Adları kazınmış, sonra yine kazınmış.', 'Buraya gömmediler. Buraya döktüler.', 'Duvarlar ağlamıyor. İçindekiler ağlıyor.', 'Taht hâlâ sıcak.'];
// Android'de kayıt anında dosyaya yazılır (Ana.java, Depo); WebView localStorage'ı diske dakikalarca geç aktarabilir.
const depo = { yaz: s => { if (window.Depo) { if (!window.Depo.yaz(s)) throw new Error('dosya yazılamadı'); } else localStorage.setItem(KAYIT, s); }, oku: () => (window.Depo && window.Depo.oku()) || localStorage.getItem(KAYIT) || '' };
class Oyun {
  async baslat() {
    this.ses = new Ses(); this.gl = new GL($('#cv')); const [meta, img] = await Promise.all([fetch('atlas.json').then(r => r.json()), resim('atlas.png')]); this.atlasImg = img; this.gl.atlas(img, meta); this.sahne = new Sahne(this.gl);
    this.h = newHero(new Rng(7)); this.ui = new Arayuz(this); this.girdi = new Girdi(this); this.olcek(); addEventListener('resize', () => this.olcek());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.kaydet(); this.girdi.sifirla(); this.ses.sus(true); if (this.oynuyor && !this.panelAcik && !this.w.p.olu) this.ui.ac('menu'); } else this.ses.sus(false); });
    $('#cv').addEventListener('webglcontextlost', e => { e.preventDefault(); this.kaydet(); location.reload(); });
    this.anaMenu(); this.t0 = performance.now(); this.bir = 0; this.an = 0; requestAnimationFrame(t => this.kare(t));
  }
  olcek() { const d = Math.min(devicePixelRatio || 1, 3), cv = $('#cv'); cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); this.gl.boyut(); document.documentElement.style.fontSize = Math.max(9, Math.min(innerHeight / 24.5, innerWidth / 50)) + 'px'; }
  dunya(w) { this.w = w; this.sahne.dunya(w); this.girdi.sifirla(); this.ui.son = {}; $('#dusman').hidden = true; }
  anaMenu() {
    this.oynuyor = false; this.sahne.gizli = true; this.askida = null; $('#hud').hidden = true; const v = depo.oku(); let k = null; try { k = v && load(v); } catch (e) { console.error('kayıt okunamadı', e); }
    this.dunya(new World({ hero: newHero(new Rng(7)), floor: -1, seed: 3 })); const A = $('#ana'); A.hidden = false; A.innerHTML = '<h1>KÜL TAHTI</h1><p>Taht yandı. Oturan kalkmadı.</p>'; const d = (ad, f, s = '') => { const b = document.createElement('button'); b.className = 'dg ' + s; b.textContent = ad; b.onclick = () => { this.ses.basla(); this.ses.cal('tik'); f(); }; A.append(b); };
    if (k) d(`Devam et · Seviye ${k.level} · ${DIFFICULTY[k.zorluk].ad}`, () => this.gir(k)); d('Yeni oyun', () => { if (k && !this._emin) { this._emin = true; A.lastElementChild.textContent = 'Eski kayıt silinecek. Emin misin?'; A.lastElementChild.classList.add('kir'); return; } this._emin = false; this.gir(newHero(new Rng(Date.now()))); });
  }
  gir(h) { this.h = h; h.katlar ||= [0, 0, 0]; seedIds(1 + Math.max(0, ...[...h.bag.items, ...h.stash.items].map(e => e.it.id), ...Object.values(h.equip).filter(Boolean).map(i => i.id))); $('#ana').hidden = true; $('#hud').hidden = false; this.oynuyor = true; this.sahne.gizli = false; this.ui.bar(); this.kampa(); }
  kaydet() { if (this.oynuyor && this.h) try { depo.yaz(save(this.h)); } catch (e) { console.error('kaydedilemedi', e); } }
  uyar(s) { this.ui.duyur('', s, 1400); }
  async gecis(f) { if (this._gec) return; this._gec = true; $('#perde').classList.add('a'); await bekle(260); f(); $('#perde').classList.remove('a'); this._gec = false; }
  kampa(portalli = false) { return this.gecis(() => { if (!portalli) this.askida = null; const w = new World({ hero: this.h, floor: -1, seed: 3 }); if (this.askida) { w.map.npc.push({ x: 12, y: 18, k: 'portal', ad: `Portal: ${this.askida.f.ad}` }); w.g.block[w.g.i(12, 18)] = 1; w.hucre = -1; w._sight(); } this.h.can = w.d.can; this.h.mana = w.d.mana; this.dunya(w); this.ui.duyur('Son Ocak Kampı'); this.kaydet(); }); }
  kataGit(i) { return this.gecis(() => { this.askida = null; const w = new World({ hero: this.h, floor: i, seed: (Math.random() * 1e9) | 0 }); this.dunya(w); this.ui.duyur(w.f.ad, w.hasim ? `Can düşmanın burada: ${w.hasim.ad}` : KATSOZ[i], 3600); this.kaydet(); }); }
  portal() { this.askida = this.w; this.ses.cal('sunak'); this.kampa(true); }
  portaldan() { const w = this.askida; this.askida = null; return this.gecis(() => { w.h = this.h; w.tazele(); this.dunya(w); this.ui.duyur(w.f.ad); }); }
  ac(i) { const h = this.h; h.katlar[h.zorluk] = Math.max(h.katlar[h.zorluk] || 0, i); }
  etkiles() {
    const w = this.w, b = w.etkiles(); if (!b) return; if (b.tip === 'npc') { this.ses.cal('tik'); if (b.o.k === 'portal') this.portaldan(); else if (b.o.k === 'sandik') this.ui.ac('canta', 'sandik'); else this.ui.ac(b.o.k); } else if (b.tip === 'gecit') { this.ac(w.kat); this.uyar('Geçit açıldı: kamptan bu kata dönebilirsin'); this.kaydet(); }
    else if (b.tip === 'cikis') { if (w.kat < 0) this.ui.ac('gecit'); else if (w.kat < FLOORS.length - 1) { this.ac(w.kat + 1); this.kataGit(w.kat + 1); } else this.kampa(); }
  }
  geri() { if (this.panelAcik) { if (this.ui.panel !== 'olum') this.ui.kapat(); } else if (this.oynuyor) this.ui.ac('menu'); else return false; return true; }
  olaylar() {
    const w = this.w, S = this.ses, v = ms => navigator.vibrate?.(ms);
    for (const e of w.olay) { this.sahne.olay(e); if (!this.oynuyor) continue; const t = e.t;
      if (t === 'vurus') { S.cal(e.krit ? 'krit' : e.m.def.gorsel === 'iskelet' ? 'kemik' : 'vurus'); if (e.krit) v(18); } else if (t === 'savur' || t === 'bosa') S.cal('savur'); else if (t === 'yara') { S.cal('yara'); v(30); } else if (t === 'oldu') S.cal('oldu'); else if (t === 'altin') S.cal('altin'); else if (t === 'iksir' || t === 'iksirAl') S.cal(t === 'iksir' ? 'iksir' : 'kusan');
      else if (t === 'seviye') { S.cal('seviye'); this.ui.duyur(`Seviye ${e.n}`, 'Yeni özellik ve yetenek puanı'); this.kaydet(); } else if (t === 'patla' || t === 'evre' || t === 'bossSavur') S.cal('patla'); else if (t === 'halka' || t === 'buyu' || t === 'isinla') S.cal('buyu'); else if (t === 'cagir') S.cal('nara'); else if (['nara', 'atilim', 'sandik', 'sunak'].includes(t)) S.cal(t); else if (t === 'kasirga') S.cal('savur'); else if (t === 'uyandi' || t === 'sicra') S.cal('homur');
      else if (t === 'dustu') { if (e.it.nadir === 'nadir' || e.it.nadir === 'essiz') S.cal('nadir'); } else if (t === 'aldi') S.cal('kusan'); else if (t === 'cantaDolu') this.uyar('Çantan dolu'); else if (t === 'manaYok') this.uyar('Mana yetersiz'); else if (t === 'bossBasladi') { S.cal('boss'); this.ui.duyur(e.m.ad, e.m.def.unvan, 3000); }
      else if (t === 'zafer') { const h = this.h; S.cal('seviye'); if (h.zorluk < DIFFICULTY.length - 1 && h.acikZorluk <= h.zorluk) { h.acikZorluk = h.zorluk + 1; this.ui.duyur('Kül Beyi düştü', `${DIFFICULTY[h.acikZorluk].ad} zorluğu açıldı`, 5000); } else this.ui.duyur('Kül Beyi düştü', '', 4000); this.kaydet(); } else if (t === 'olum') { S.cal('olum'); v(200); this.kaydet(); setTimeout(() => { if (this.w === w && w.p.olu) this.ui.ac('olum'); }, 1700); }
      if (t === 'sunak') this.uyar(e.ad); else if (t === 'hasim') this.hasimSoz = e.yine ? `${e.ad} seni yine öldürdü ve güçlendi.` : `Seni öldüren artık bir ad taşıyor: ${e.ad}. Altınını aldı, aynı katta bekliyor.`; else if (t === 'hasimGordu') { S.cal('nara'); this.ui.duyur(e.ad, HASIM[(e.kez - 1) % HASIM.length], 3200); } else if (t === 'oc') { S.cal('seviye'); this.ui.duyur('Öcünü aldın', `${e.ad} düştü`, 3200); } }
    w.olay.length = 0;
  }
  kare(t) {
    requestAnimationFrame(q => this.kare(q)); const dt = Math.min(0.1, (t - this.t0) / 1000); this.t0 = t; if (document.hidden) return; const dur = this.panelAcik || this._gec;
    if (!dur) { this.an += dt; this.bir += dt; let n = 0; while (this.bir >= 1 / 60 && n++ < 6) { this.bir -= 1 / 60; this.w.step(1 / 60, this.oynuyor ? this.girdi.oku() : {}); } if (n >= 6) this.bir = 0; this.olaylar(); if (this.oynuyor && (this._k = (this._k || 0) + dt) > 20) { this._k = 0; this.kaydet(); } }
    this.sahne.ciz(dur ? 0 : dt, this.an); if (this.oynuyor) this.ui.guncelle(this.w); if (this.oynuyor) { const n = this.w.mon.reduce((s, m) => s + (!m.olu && m.suru.uyan ? (m.boss ? 6 : 1) : 0), 0); this.ses.guncelle(dur ? 0 : Math.min(1, n / 4), this.w.kat < 0 ? 'kamp' : 'zindan'); }
  }
}
const resim = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('yüklenemedi: ' + s)); i.src = s; });
const oyun = window.oyun = new Oyun(); window.geri = () => oyun.geri(); oyun.baslat().catch(e => { console.error(e); document.getElementById('ana').innerHTML = `<h1>KÜL TAHTI</h1><p>Oyun açılamadı: ${e.message}</p>`; });
