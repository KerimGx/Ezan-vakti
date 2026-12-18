"use strict";
// =====================================================================
//  Chiptune müzik motoru + oyuna özel besteler
//  Her parça: bpm, akorlar (her akor 1 ölçü = 8 sekizlik), melodi (8'lik adımlar)
//  Melodi işaretleri: nota (C5, F#4...)  '-' uzat  '.' sus  '|' ölçü ayırıcı
// =====================================================================
const PARCALAR = {
  baslik: { bpm: 112, bas: 'yuruyen', davul: 'yuruyus', akor: 'C G Am F C G F G',
    m: 'E5 - G5 - C6 - B5 A5 | G5 - D5 - G5 - - - | A5 - C6 - E6 - D6 C6 | C6 - A5 - F5 - - - | E5 G5 C6 - E6 - D6 C6 | B5 - G5 - D6 - B5 - | A5 G5 F5 - A5 - C6 - | B5 - D6 - G6 - - -' },
  kasaba: { bpm: 92, bas: 'kok', davul: 'sakin', akor: 'F C Dm A# F Am A# C',
    m: 'A4 - C5 - F5 - E5 - | G4 - - - E4 - G4 - | F4 - A4 - D5 - C5 - | D5 - - - . . . . | C5 - A4 - F4 - A4 - | C5 - E5 - C5 - A4 - | A#4 - D5 - F5 - D5 - | E5 - - - G5 - - -' },
  rota: { bpm: 128, bas: 'yuruyen', davul: 'yuruyus', akor: 'G D Em C G D C D',
    m: 'D5 G5 B5 - A5 G5 D5 - | F#5 - A5 - D6 - A5 - | G5 - E5 - B4 - E5 G5 | E5 - - - C5 E5 G5 - | B5 - A5 - G5 - D5 - | A5 - F#5 - D5 - F#5 - | G5 E5 C5 E5 G5 - C6 - | B5 - A5 - F#5 - D5 -' },
  orman: { bpm: 96, bas: 'kok', davul: 'sakin', akor: 'Am F C G Am F E E',
    m: 'A4 - - C5 E5 - D5 C5 | C5 - A4 - F4 - - - | E5 - G5 - C5 - - E5 | D5 - B4 - G4 - - - | A4 - C5 - E5 - A5 - | G5 F5 E5 - C5 - A4 - | G#4 - B4 - E5 - D5 - | B4 - - - G#4 - - -' },
  sehir: { bpm: 116, bas: 'yuruyen', davul: 'yuruyus', akor: 'D A Bm G D A G A',
    m: 'F#5 - A5 - D6 - C#6 B5 | A5 - E5 - C#5 - E5 - | D5 - F#5 - B5 - A5 - | G5 - - - B4 - D5 - | F#5 E5 D5 E5 F#5 - A5 - | E5 - C#5 - A4 - C#5 - | D5 - B4 - G4 - B4 D5 | C#5 - E5 - A5 - - -' },
  sahil: { bpm: 120, bas: 'yuruyen', davul: 'yuruyus', akor: 'C Am Dm G C Am F G',
    m: 'G5 - E5 - C5 - E5 G5 | A5 - - - E5 - C5 - | D5 - F5 - A5 - G5 F5 | G5 - - - B4 - D5 - | E5 - G5 - C6 - B5 A5 | A5 - E5 - C5 - - - | F5 - A5 - C6 - A5 - | B5 - G5 - D5 - - -' },
  magara: { bpm: 84, bas: 'kok', davul: 'yok', akor: 'Dm A# Gm A Dm A# Gm A',
    m: 'D5 - - - . . F5 - | E5 - D5 - . . . . | A#4 - - - D5 - G5 - | F5 - E5 - C#5 - - - | A5 - - - G5 - F5 - | F5 - - - D5 - . . | G5 - A#5 - G5 - D5 - | E5 - - - C#5 - A4 -' },
  volkan: { bpm: 132, bas: 'pompa', davul: 'savas', akor: 'Em C D B Em C Am B',
    m: 'E5 - E5 G5 B5 - A5 G5 | G5 - E5 - C5 - E5 - | F#5 - A5 - D6 - C6 B5 | B5 - D#5 - F#5 - B5 - | E6 - D6 - B5 - G5 - | C6 - B5 - G5 - E5 - | A5 - C6 - E6 - D6 C6 | B5 - - - D#5 - F#5 -' },
  kar: { bpm: 90, bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'A E F#m D A E D E',
    m: 'C#5 - E5 - A5 - - - | G#5 - E5 - B4 - - - | A5 - F#5 - C#5 - - - | D5 - F#5 - A5 - F#5 - | E5 - C#5 - A4 - C#5 - | B4 - E5 - G#5 - B5 - | A5 - F#5 - D5 - F#5 - | E5 - - - . . . .' },
  tapinak: { bpm: 100, bas: 'kok', davul: 'yuruyus', akor: 'Cm G# D# G Cm G# Fm G',
    m: 'C5 - D#5 - G5 - - - | G#5 - G5 - D#5 - C5 - | D#5 - G5 - A#5 - - - | B4 - D5 - G5 - - - | C6 - - - G5 - D#5 - | G#5 - - - F5 - D#5 - | F5 - G#5 - C6 - A#5 G#5 | G5 - - - B4 - D5 -' },
  yayla: { bpm: 108, bas: 'yuruyen', davul: 'sakin', akor: 'D G A D Bm G A A',
    m: 'A5 - F#5 - D5 - F#5 A5 | B5 - G5 - D5 - B4 - | C#5 - E5 - A5 - G5 F#5 | F#5 - - - D5 - - - | F#5 G5 A5 - B5 - A5 - | G5 - D5 - B4 - D5 - | E5 - A5 - C#6 - B5 A5 | A5 - - - E5 - C#5 -' },
  bataklik: { bpm: 88, bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'Em Am B Em C Am B B',
    m: 'E5 - - G5 F#5 - E5 - | C5 - - - A4 - - - | D#5 - F#5 - B5 - A5 - | G5 - - - E5 - . . | E5 - G5 - C6 - B5 - | A5 - - - E5 - C5 - | B4 - D#5 - F#5 - A5 - | G5 - F#5 - D#5 - B4 -' },
  perili: { bpm: 78, bas: 'kok', davul: 'yok', dalga: 'triangle', akor: 'Cm G Cm G# Fm Cm G G',
    m: 'C5 - D#5 - G5 - . . | B4 - - - D5 - . . | C5 - G5 - D#6 - D6 C6 | G#5 - - - D#5 - . . | F5 - G#5 - C6 - G#5 - | G5 - D#5 - C5 - . . | D5 - F5 - B5 - G5 - | B4 - - - . . . .' },
  zirve: { bpm: 140, bas: 'pompa', davul: 'yuruyus', akor: 'Dm A# F C Dm A# C C',
    m: 'D5 - A5 - D6 - C6 A5 | A#5 - F5 - D5 - F5 - | A5 - C6 - F6 - E6 D6 | E6 - - - C6 - G5 - | F5 - A5 - D6 - A5 - | F6 - E6 - D6 - A#5 - | C6 - E6 - G6 - F6 E6 | E6 - - - G5 - C6 -' },
  savas: { bpm: 160, bas: 'pompa', davul: 'savas', akor: 'Am F G E Am F G E',
    m: 'A5 - A5 C6 B5 A5 E5 - | F5 - A5 - C6 - A5 - | G5 - B5 - D6 - B5 G5 | G#5 - E5 - B4 - E5 G#5 | A5 C6 E6 - D6 C6 B5 A5 | C6 - A5 - F5 - A5 - | B5 - G5 - D5 - G5 B5 | E6 - D6 - B5 - G#5 -' },
  egitmen: { bpm: 168, bas: 'pompa', davul: 'savas', akor: 'Dm A# C A Dm A# C A',
    m: 'D5 F5 A5 D6 - C6 A5 - | A#5 - F5 - D5 - F5 - | E5 G5 C6 - E6 - C6 G5 | C#6 - A5 - E5 - C#5 E5 | F5 - E5 - D5 - A5 - | A#5 - A5 - F5 - D5 - | G5 - E5 - C5 - E5 G5 | A5 - E5 - C#5 - A4 -' },
  boss: { bpm: 176, bas: 'pompa', davul: 'savas', akor: 'Em C D B Em C D B',
    m: 'E5 E5 B5 E5 E6 E5 D6 B5 | C6 - G5 - E5 - G5 - | D6 - A5 - F#5 - A5 D6 | D#6 - B5 - F#5 - D#5 - | E6 - B5 - G5 - E5 G5 | C6 E6 G6 - E6 - C6 - | D6 - F#6 - A6 - F#6 D6 | B5 - D#6 - F#6 - B6 -' },
  zafer: { bpm: 120, bas: 'kok', davul: 'sakin', akor: 'C F G C',
    m: 'C5 E5 G5 C6 - - G5 - | A5 - C6 - F5 - A5 - | B5 - D6 - G5 - B5 - | C6 - - - . . . .' },
  evrim: { bpm: 110, bas: 'kok', davul: 'yok', akor: 'C Am F G',
    m: 'C5 E5 G5 C6 E6 C6 G5 E5 | A4 C5 E5 A5 C6 A5 E5 C5 | F4 A4 C5 F5 A5 F5 C5 A4 | G4 B4 D5 G5 B5 G5 D5 B4' },
  konak: { bpm: 92, bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'A Gm A Dm A Gm A A',
    m: 'A4 - A#4 C#5 D5 - E5 - | F5 E5 D5 C#5 A#4 - A4 - | G4 - A#4 - D5 - C#5 A#4 | A4 - - - . . E4 - | A4 C#5 E5 - F5 - E5 D5 | D5 - A#4 - G4 - A#4 - | C#5 - E5 D5 C#5 - A#4 C#5 | A4 - - - . . . .' },
  mehter: { bpm: 104, bas: 'pompa', davul: 'yuruyus', akor: 'D Gm D A D Gm A D',
    m: 'D5 - D5 - F#5 - G5 - | A5 - - G5 F#5 - D#5 - | D5 - G5 - A#5 - A5 G5 | A5 - - - . . A4 - | D5 D#5 F#5 - G5 - A5 - | A#5 - A5 G5 F#5 - G5 - | A5 - G5 - F#5 - D#5 - | D5 - - - D5 - . .' },
  final: { bpm: 104, bas: 'yuruyen', davul: 'yuruyus', akor: 'F G Em Am Dm G C C',
    m: 'A5 - G5 - F5 - C5 - | D5 - E5 - F5 - G5 - | G5 - - - E5 - B4 - | C5 - E5 - A5 - - - | F5 - A5 - D6 - C6 - | B5 - A5 - G5 - D5 - | E5 - G5 - C6 - - - | C6 - - - . . . .' }
};

const MUZIK = (() => {
  const NOTA = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  let ac = null, ana = null, gurultu = null, acik = true, parca = null, adim = 0, sonraki = 0, zam = null, bekleyen = null;
  const midiFrek = m => 440 * Math.pow(2, (m - 69) / 12);
  function notaMidi(n) { const r = n.match(/^([A-G]#?)(\d)$/); return 12 * (+r[2] + 1) + NOTA[r[1]]; }
  function akorCoz(a) { const r = a.match(/^([A-G]#?)(m?)$/); const k = NOTA[r[1]]; return [k, k + (r[2] ? 3 : 4), k + 7]; }
  function hazirla(p) {
    if (p.hazir) return;
    const tok = p.m.replace(/\|/g, ' ').split(/\s+/).filter(Boolean);
    p.uz = tok.length;
    p.olay = tok.map((t, i) => {
      if (t === '-' || t === '.') return null;
      let s = 1; while (tok[(i + s) % tok.length] === '-' && s < tok.length) s++;
      return { midi: notaMidi(t), sure: s };
    });
    p.akorlar = p.akor.split(/\s+/).map(akorCoz);
    p.hazir = true;
  }
  function ton(tip, frek, t, sure, hacim, hedef) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hacim, t + .012);
    g.gain.setValueAtTime(hacim * .75, t + Math.max(.02, sure * .5));
    g.gain.linearRampToValueAtTime(0, t + sure);
    o.connect(g); g.connect(hedef || ana); o.start(t); o.stop(t + sure + .03);
  }
  function davul(tur, t) {
    if (tur === 'kick') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .14);
      o.connect(g); g.connect(ana); o.start(t); o.stop(t + .16); return;
    }
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = gurultu; f.type = 'highpass'; f.frequency.value = tur === 'hat' ? 7000 : 1500;
    const h = tur === 'hat' ? .06 : .22, d = tur === 'hat' ? .04 : .12;
    g.gain.setValueAtTime(h, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(ana); s.start(t); s.stop(t + d + .02);
  }
  const DAVUL = {
    yok: [], sakin: [['kick', 0], ['hat', 4]],
    yuruyus: [['kick', 0], ['hat', 1], ['snare', 2], ['hat', 3], ['kick', 4], ['hat', 5], ['snare', 6], ['hat', 7]],
    savas: [['kick', 0], ['hat', 1], ['snare', 2], ['kick', 3], ['kick', 4], ['hat', 5], ['snare', 6], ['hat', 7]]
  };
  function adimCal(i, t, s) {
    const p = parca, ev = p.olay[i % p.uz];
    if (ev) ton(p.dalga || 'square', midiFrek(ev.midi), t, ev.sure * s * .95, p.dalga === 'triangle' ? .2 : .085);
    const olcu = Math.floor(i / 8) % p.akorlar.length, ic = i % 8, ak = p.akorlar[olcu];
    const kok = 36 + ak[0] + (ak[0] > 6 ? -12 : 0) + 12;
    if (p.bas === 'kok') { if (ic === 0 || ic === 4) ton('triangle', midiFrek(kok), t, s * 3.6, .22); }
    else if (p.bas === 'yuruyen') { const n = [0, 7, 12, 7][ic % 4]; if (ic % 2 === 0) ton('triangle', midiFrek(kok + n), t, s * 1.8, .22); }
    else if (p.bas === 'pompa') { ton('triangle', midiFrek(kok + (ic % 2 ? 12 : 0)), t, s * .9, .24); }
    // arpej
    const arp = ak[(ic) % 3] + 60 + (ic >= 3 ? 12 : 0);
    ton('square', midiFrek(arp), t, s * .45, .022);
    for (const [d, a] of DAVUL[p.davul || 'yok']) if (a === ic) davul(d, t);
  }
  function planla() {
    if (!parca) return;
    const s = 60 / parca.bpm / 2;
    while (sonraki < ac.currentTime + .15) { adimCal(adim, sonraki, s); sonraki += s; adim = (adim + 1) % parca.uz; }
  }
  function baslat(ctx) {
    if (ac) return; ac = ctx;
    ana = ac.createGain(); ana.gain.value = acik ? .55 : 0; ana.connect(ac.destination);
    gurultu = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate);
    const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (bekleyen) { const b = bekleyen; bekleyen = null; cal(b); }
  }
  function cal(ad) {
    if (!ac) { bekleyen = ad; return; }
    if (parca && parca.ad === ad) return;
    durdur();
    const p = PARCALAR[ad]; if (!p) return;
    hazirla(p); p.ad = ad; parca = p; adim = 0; sonraki = ac.currentTime + .08;
    zam = setInterval(planla, 30);
  }
  function durdur() { if (zam) clearInterval(zam); zam = null; parca = null; }
  function ac_kapa(v) { acik = v; if (ana) ana.gain.setTargetAtTime(v ? .55 : 0, ac.currentTime, .05); }
  return { baslat, cal, durdur, sesAyari: ac_kapa, get acik() { return acik; }, get calan() { return parca && parca.ad; } };
})();
