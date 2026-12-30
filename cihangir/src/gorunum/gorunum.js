// Çizici, sahne geçişi, gün döngüsü, kalite ayarı
import * as T from 'three'; import { dokuYukle } from './malzeme.js'; import { ortak, isikAn, gunYon } from './isik.js'; import { Son, hdrVarMi } from './son.js'; import { detay } from './zemin.js'; import { paketYukle } from './model.js'; import { SehirGor } from './sehir.js'; import { DunyaGor } from './dunya.js'; import { dokunma } from './kamera.js';
// hız basamakları: [çözünürlük çarpanı, efekt düzeyi]
const BASAMAK = [[1, 0], [.87, 0], [.87, 1], [.75, 1], [.75, 2], [.62, 2], [.5, 2]], BAS_AN = 'cihangir_grafik';
export class Gorunum {
  constructor(kok) {
    this.kok = kok; const r = this.r = new T.WebGLRenderer({ antialias: !(this.hdr = hdrVarMi()), powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1; r.info.autoReset = false; ortak.uBulutD.value = detay(); this.son = this.hdr ? new Son(r) : null; this.gy = new T.Vector3(); r.domElement.className = 'tuval'; kok.appendChild(r.domElement); this.gunT = .12; this.t = 0; this.etkin = null; this.ks = 1; this.fps = 60; this.kare = [];
    this.bulut = document.createElement('div'); this.bulut.className = 'gecis'; kok.appendChild(this.bulut); this.sehir = new SehirGor(this); this.dunya = new DunyaGor(this); dokunma(r.domElement, () => this.gecis ? null : this.sahne?.kam, { dokun: (x, y) => this.dokun?.(x, y), basla: () => this.basla?.() }); addEventListener('resize', () => this.boyut()); r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); }); this.boyut();
  }
  etiketKok(ad) { const d = document.createElement('div'); d.className = 'etiketler ' + ad; this.kok.appendChild(d); (this.ek ??= {})[ad] = d; return d; }
  get sahne() { return this.etkin === 'sehir' ? this.sehir : this.etkin === 'dunya' ? this.dunya : null; }
  async yukle(ilerle) { const n = 4; let i = 0; const b = p => p.then(() => ilerle(++i / n)); await Promise.all([b(dokuYukle('varlik/doku.webp')), b(paketYukle('varlik/model/dunya.bin', 'd/')), b(paketYukle('varlik/model/birlik.bin', 'b/')), b(paketYukle('varlik/model/s_harita.bin', 'h/'))]); }
  async oyunKur(o) { this.oyun = o; await this.sehir.kur(o.S.med); this.sehir.esle(o); this.dunya.kur(o); const s = o.S.sehir; this.dunya.kam.x = s.x; this.dunya.kam.z = s.z; }
  boyut() { const w = this.kok.clientWidth || innerWidth, h = this.kok.clientHeight || innerHeight; this.w = w; this.h = h; const p = Math.min(devicePixelRatio || 1, this.kalite === 'dusuk' ? 1 : this.kalite === 'yuksek' ? 2.5 : 1.75) * this.ks; this.r.setPixelRatio(p); this.r.setSize(w, h); this.sonKur(); this.sehir.kam.boyut(w, h); this.dunya.kam.boyut(w, h); this.px = h * p; }
  /** etkin efekt düzeyi: 0 tam, 1 köşe gölgesiz, 2 yalın */
  sonKur() { const s = this.son, c = this.r.domElement; if (!s) return; const h = this.hafif | 0, d = this.kalite === 'dusuk'; s.ao = h < 1 && !d; s.par = h < 2 && !d; s.ms = d || h > 1 ? 2 : 4; ortak.uKabart.value = h < 2 && !d ? 1 : 0; s.kur(c.width, c.height); }
  hizBak(dt) {
    this.kare.push(dt); this.kareT = (this.kareT || 0) + dt; if (this.kare.length < 90 && (this.kareT < 2.5 || this.kare.length < 20)) return;
    const o = this.kare.sort((a, b) => a - b)[this.kare.length * 2 / 3 | 0], son = BASAMAK.length - 1; this.kare = []; this.kareT = 0;
    if (o > 1 / 34 && this.bas < son) { this.iyi = 0; this.tav = Math.max(this.tav, this.cikti ? this.bas + 1 : 0); this.cikti = false; this.basamak(Math.min(son, this.bas + (o > 1 / 18 ? 2 : 1))); }
    else if (o < 1 / 55 && this.bas > this.tav && ++this.iyi > 6) { this.iyi = 0; this.cikti = true; this.basamak(this.bas - 1); } else if (o < 1 / 45 && this.iyi > 3) this.cikti = false;
  }
  basamak(b) { this.bas = b; const [ks, h] = BASAMAK[b]; this.ks = ks; this.hafif = this.kalite === 'dusuk' ? 2 : h; if (this.kalite === 'oto') try { localStorage.setItem(BAS_AN, b); } catch { } this.boyut(); }
  kaliteAyar(k) { this.kalite = k; this.kare = []; this.kareT = 0; this.iyi = this.tav = 0; this.cikti = false; let b = 0; if (k === 'oto') try { b = Math.max(0, Math.min(6, (+localStorage.getItem(BAS_AN) || 0) - 1)); } catch { } this.bas = b; this.ks = BASAMAK[b][0]; this.hafif = k === 'dusuk' ? 2 : BASAMAK[b][1]; for (const s of [this.sehir, this.dunya]) { const L = s.gun.shadow, g = k === 'dusuk' ? 1024 : k === 'yuksek' && s === this.sehir ? 4096 : 2048; if (L.mapSize.x !== g) { L.mapSize.set(g, g); L.map?.dispose(); L.map = null; } L.needsUpdate = true; } this.boyut(); }
  /** 'sehir' | 'dunya' ; bulut geçişi */
  gec(ad, son) { if (this.etkin === ad) { son?.(); return; } if (this.gecis) return; if (!this.etkin) { this.ayarla(ad); son?.(); return; } this.gecis = true; this.bulut.classList.add('kapa'); this.gecOlay?.(ad); setTimeout(() => { this.ayarla(ad); son?.(); setTimeout(() => { this.bulut.classList.remove('kapa'); this.gecis = false; }, 90); }, 380); }
  ayarla(ad) { this.etkin = ad; for (const k in this.ek) this.ek[k].style.display = k === ad ? '' : 'none'; if (ad === 'sehir') { const k = this.sehir.kam; k.d = k.hd = 74; k.hd = 60; this.sehir.gun.shadow.needsUpdate = true; } else { const k = this.dunya.kam; k.hd = Math.max(k.min, Math.min(75, k.hd)); k.d = k.hd * .75; } this.degisti?.(ad); }
  isikAyar() {
    const I = isikAn(this.gunT), s = this.sahne, G = gunYon(this.gunT, this.gy), O = ortak; s.gun.color.setRGB(...I.gun); s.gun.intensity = I.guc; s.gok.color.setRGB(...I.gok); s.gok.groundColor.setRGB(...I.yer); s.gok.intensity = I.gokGuc; s.s.fog.color.setRGB(...I.sis, T.SRGBColorSpace); this.r.toneMappingExposure = I.poz; O.uGece.value = I.gece; O.uGokR.value.setRGB(...I.gok).multiplyScalar(I.gokGuc); O.uGunR.value.setRGB(...I.gun).multiplyScalar(I.guc); O.uGunY.value.copy(G); O.uLambaR.value.setRGB(1, .52, .17).multiplyScalar(2.6 * Math.pow(Math.max(0, I.gece - .25) / .75, 1.4)); s.isikYon(G, I);
  }
  ciz(dt) {
    const s = this.sahne; if (!s) return; this.t += dt; ortak.uZaman.value = this.t; this.gunT = this.saatKilit ?? (this.gunT + dt / 660) % 1; this.isikAyar(); s.adim(dt, this.t); s.P.adim(this.px); this.r.info.reset(); if (this.son) this.son.ciz(s.s, s.kam.c, s.sonAyar()); else this.r.render(s.s, s.kam.c);
    // zumla sahne geçişi
    if (!this.gecis && !this.kilit) { const k = s.kam; if (this.etkin === 'sehir' && k.hd > k.max * 1.075) { this.dunya.odak(this.oyun.S.sehir, 60, .01); this.gec('dunya'); } else if (this.etkin === 'dunya' && k.hd < k.min * .87) { const b = this.oyun.S.sehir; if (Math.hypot(k.x - b.x, k.z - b.z) < 12) this.gec('sehir'); } }
    // cihaz yavaşsa önce çözünürlük, sonra efektler basamak basamak azalır; toparlarsa geri açılır
    if (this.kalite !== 'yuksek') this.hizBak(dt);
  }
}
