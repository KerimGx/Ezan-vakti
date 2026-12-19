"use strict";
// =====================================================================
//  Chiptune + Osmanlı sazları (ney, zurna, kanun, mehter davulu) müzik motoru + oyuna özel besteler
//  Her parça: bpm, akorlar (her akor 1 ölçü = 8 sekizlik), melodi (8'lik adımlar)
//  Melodi işaretleri: nota (C5, F#4...)  '-' uzat  '.' sus  '|' ölçü ayırıcı
// =====================================================================
const PARCALAR = {
  baslik: { bpm: 100, bas: 'dem', davul: 'usul', enstr: 'ney', akor: 'D D D Gm Gm D Cm D',
    m: 'D5 - - D#5 F#5 - G5 - | A5 - - - G5 F#5 D#5 - | D5 - F#5 - G5 - A5 A#5 | A5 - - - . . . . | A#5 - A5 G5 A5 - G5 F#5 | G5 - F#5 D#5 F#5 - - - | D#5 - F#5 - G5 - F#5 D#5 | D5 - - - . . A4 -' },
  kasaba: { bpm: 88, bas: 'kok', davul: 'usul', enstr: 'ney', akor: 'Am Am F G Am C Dm Am',
    m: 'E5 - D5 C5 B~4 - A4 - | C5 - D5 - E5 - - - | F5 - E5 D5 E5 - C5 - | D5 - - - . . . . | A4 - C5 - D5 - E5 F5 | G5 - F5 E5 D5 - E5 - | C5 - B~4 A4 B~4 - C5 - | A4 - - - . . . .' },
  rota: { bpm: 120, bas: 'yuruyen', davul: 'usul', enstr: 'kanun', akor: 'A Dm A Gm A A# Dm A',
    m: 'A4 A#4 C#5 D5 E5 - F5 E5 | D5 - C#5 - A#4 - A4 - | E5 - F5 - G5 - A5 - | G5 F5 E5 - D5 - C#5 - | A4 - C#5 - E5 - A5 - | A#5 - A5 G5 F5 - E5 - | D5 E5 F5 - E5 D5 C#5 A#4 | A4 - - - E4 - A4 -' },
  orman: { bpm: 96, enstr: 'ney', bas: 'kok', davul: 'sakin', akor: 'Am F C G Am F E E',
    m: 'A4 - - C5 E5 - D5 C5 | C5 - A4 - F4 - - - | E5 - G5 - C5 - - E5 | D5 - B4 - G4 - - - | A4 - C5 - E5 - A5 - | G5 F5 E5 - C5 - A4 - | G#4 - B4 - E5 - D5 - | B4 - - - G#4 - - -' },
  sehir: { bpm: 116, enstr: 'kanun', bas: 'yuruyen', davul: 'yuruyus', akor: 'D A Bm G D A G A',
    m: 'F#5 - A5 - D6 - C#6 B5 | A5 - E5 - C#5 - E5 - | D5 - F#5 - B5 - A5 - | G5 - - - B4 - D5 - | F#5 E5 D5 E5 F#5 - A5 - | E5 - C#5 - A4 - C#5 - | D5 - B4 - G4 - B4 D5 | C#5 - E5 - A5 - - -' },
  sahil: { bpm: 120, enstr: 'kanun', bas: 'yuruyen', davul: 'yuruyus', akor: 'C Am Dm G C Am F G',
    m: 'G5 - E5 - C5 - E5 G5 | A5 - - - E5 - C5 - | D5 - F5 - A5 - G5 F5 | G5 - - - B4 - D5 - | E5 - G5 - C6 - B5 A5 | A5 - E5 - C5 - - - | F5 - A5 - C6 - A5 - | B5 - G5 - D5 - - -' },
  magara: { bpm: 84, enstr: 'ney', bas: 'kok', davul: 'yok', akor: 'Dm A# Gm A Dm A# Gm A',
    m: 'D5 - - - . . F5 - | E5 - D5 - . . . . | A#4 - - - D5 - G5 - | F5 - E5 - C#5 - - - | A5 - - - G5 - F5 - | F5 - - - D5 - . . | G5 - A#5 - G5 - D5 - | E5 - - - C#5 - A4 -' },
  volkan: { bpm: 132, enstr: 'zurna', bas: 'pompa', davul: 'savas', akor: 'Em C D B Em C Am B',
    m: 'E5 - E5 G5 B5 - A5 G5 | G5 - E5 - C5 - E5 - | F#5 - A5 - D6 - C6 B5 | B5 - D#5 - F#5 - B5 - | E6 - D6 - B5 - G5 - | C6 - B5 - G5 - E5 - | A5 - C6 - E6 - D6 C6 | B5 - - - D#5 - F#5 -' },
  kar: { bpm: 90, enstr: 'ney', bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'A E F#m D A E D E',
    m: 'C#5 - E5 - A5 - - - | G#5 - E5 - B4 - - - | A5 - F#5 - C#5 - - - | D5 - F#5 - A5 - F#5 - | E5 - C#5 - A4 - C#5 - | B4 - E5 - G#5 - B5 - | A5 - F#5 - D5 - F#5 - | E5 - - - . . . .' },
  tapinak: { bpm: 100, enstr: 'ney', bas: 'kok', davul: 'yuruyus', akor: 'Cm G# D# G Cm G# Fm G',
    m: 'C5 - D#5 - G5 - - - | G#5 - G5 - D#5 - C5 - | D#5 - G5 - A#5 - - - | B4 - D5 - G5 - - - | C6 - - - G5 - D#5 - | G#5 - - - F5 - D#5 - | F5 - G#5 - C6 - A#5 G#5 | G5 - - - B4 - D5 -' },
  yayla: { bpm: 108, enstr: 'kanun', bas: 'yuruyen', davul: 'sakin', akor: 'D G A D Bm G A A',
    m: 'A5 - F#5 - D5 - F#5 A5 | B5 - G5 - D5 - B4 - | C#5 - E5 - A5 - G5 F#5 | F#5 - - - D5 - - - | F#5 G5 A5 - B5 - A5 - | G5 - D5 - B4 - D5 - | E5 - A5 - C#6 - B5 A5 | A5 - - - E5 - C#5 -' },
  bataklik: { bpm: 88, enstr: 'ney', bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'Em Am B Em C Am B B',
    m: 'E5 - - G5 F#5 - E5 - | C5 - - - A4 - - - | D#5 - F#5 - B5 - A5 - | G5 - - - E5 - . . | E5 - G5 - C6 - B5 - | A5 - - - E5 - C5 - | B4 - D#5 - F#5 - A5 - | G5 - F#5 - D#5 - B4 -' },
  perili: { bpm: 78, enstr: 'ney', bas: 'kok', davul: 'yok', dalga: 'triangle', akor: 'Cm G Cm G# Fm Cm G G',
    m: 'C5 - D#5 - G5 - . . | B4 - - - D5 - . . | C5 - G5 - D#6 - D6 C6 | G#5 - - - D#5 - . . | F5 - G#5 - C6 - G#5 - | G5 - D#5 - C5 - . . | D5 - F5 - B5 - G5 - | B4 - - - . . . .' },
  zirve: { bpm: 140, enstr: 'zurna', bas: 'pompa', davul: 'yuruyus', akor: 'Dm A# F C Dm A# C C',
    m: 'D5 - A5 - D6 - C6 A5 | A#5 - F5 - D5 - F5 - | A5 - C6 - F6 - E6 D6 | E6 - - - C6 - G5 - | F5 - A5 - D6 - A5 - | F6 - E6 - D6 - A#5 - | C6 - E6 - G6 - F6 E6 | E6 - - - G5 - C6 -' },
  savas: { bpm: 150, bas: 'pompa', davul: 'mehter', enstr: 'zurna', akor: 'D D Gm Cm Gm Gm D D',
    m: 'D5 D5 D5 - D#5 F#5 G5 A5 | A#5 - A5 - G5 F#5 D#5 - | D5 - F#5 G5 A5 - D6 - | C6 A#5 A5 - G5 - A5 - | D6 - C6 A#5 A5 - G5 F#5 | G5 - A5 - A#5 - G5 - | F#5 G5 A5 G5 F#5 D#5 F#5 D#5 | D5 - A4 - D5 - - -' },
  egitmen: { bpm: 158, bas: 'pompa', davul: 'mehter', enstr: 'zurna', akor: 'E Dm E Am Am F Dm E',
    m: 'E5 F5 G#5 A5 B5 - A5 G#5 | F5 - G#5 - E5 - - - | A5 - B5 C6 D6 - C6 B5 | C6 - B5 A5 G#5 - F5 - | E6 - D6 C6 B5 - A5 - | C6 B5 A5 G#5 A5 - B5 - | G#5 A5 B5 - A5 G#5 F5 G#5 | E5 - - - E4 - E5 -' },
  boss: { bpm: 172, bas: 'pompa', davul: 'mehter', enstr: 'zurna', akor: 'G G# G Cm Cm G G# G',
    m: 'G5 G5 G#5 B5 C6 - D6 - | D#6 - D6 C6 B5 - G#5 - | G5 - B5 C6 D6 G6 F6 D#6 | D6 - - - C6 B5 G#5 B5 | C6 - D#6 - D6 C6 B5 G#5 | B5 - C6 - D6 - G5 - | G#5 B5 C6 D6 D#6 D6 C6 B5 | G5 - D5 - G5 - - -' },
  zafer: { bpm: 120, bas: 'kok', davul: 'mehter', enstr: 'zurna', akor: 'D Gm D D',
    m: 'D5 F#5 A5 D6 - - A5 - | A#5 - A5 G5 A5 - F#5 - | G5 - F#5 D#5 F#5 - A5 - | D6 - - - . . . .' },
  evrim: { bpm: 110, bas: 'dem', davul: 'yok', enstr: 'kanun', akor: 'D D# Cm D',
    m: 'D5 F#5 A5 D6 F#6 D6 A5 F#5 | D#5 G5 A#5 D#6 G6 D#6 A#5 G5 | C5 D#5 G5 C6 D#6 C6 G5 D#5 | D5 F#5 A5 C6 D6 - - -' },
  konak: { bpm: 92, enstr: 'kanun', bas: 'kok', davul: 'sakin', dalga: 'triangle', akor: 'A Gm A Dm A Gm A A',
    m: 'A4 - A#4 C#5 D5 - E5 - | F5 E5 D5 C#5 A#4 - A4 - | G4 - A#4 - D5 - C#5 A#4 | A4 - - - . . E4 - | A4 C#5 E5 - F5 - E5 D5 | D5 - A#4 - G4 - A#4 - | C#5 - E5 D5 C#5 - A#4 C#5 | A4 - - - . . . .' },
  mehter: { bpm: 104, enstr: 'zurna', bas: 'pompa', davul: 'mehter', akor: 'D Gm D A D Gm A D',
    m: 'D5 - D5 - F#5 - G5 - | A5 - - G5 F#5 - D#5 - | D5 - G5 - A#5 - A5 G5 | A5 - - - . . A4 - | D5 D#5 F#5 - G5 - A5 - | A#5 - A5 G5 F#5 - G5 - | A5 - G5 - F#5 - D#5 - | D5 - - - D5 - . .' },
  final: { bpm: 104, enstr: 'ney', bas: 'yuruyen', davul: 'yuruyus', akor: 'F G Em Am Dm G C C',
    m: 'A5 - G5 - F5 - C5 - | D5 - E5 - F5 - G5 - | G5 - - - E5 - B4 - | C5 - E5 - A5 - - - | F5 - A5 - D6 - C6 - | B5 - A5 - G5 - D5 - | E5 - G5 - C6 - - - | C6 - - - . . . .' }
};

const MUZIK = (() => {
  const NOTA = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  let ac = null, ana = null, gurultu = null, acik = true, parca = null, adim = 0, sonraki = 0, zam = null, bekleyen = null;
  const midiFrek = m => 440 * Math.pow(2, (m - 69) / 12);
  // '~' = Türk makamlarındaki koma (ör. Uşşak'ın segâhı): yarım perdeden biraz az pes
  function notaMidi(n) { const r = n.match(/^([A-G]#?)(~?)(\d)$/); return 12 * (+r[3] + 1) + NOTA[r[1]] - (r[2] ? .35 : 0); }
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
  // ---------------- Osmanlı sazları ----------------
  function vibrato(o, t, hiz, derin, gec) {
    const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = hiz;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(derin, t + gec + .15);
    l.connect(lg); lg.connect(o.detune); l.start(t); return l;
  }
  function nefes(t, frek, hacim) { // neyin üfleme sesi
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = gurultu; f.type = 'bandpass'; f.frequency.value = frek * 2; f.Q.value = 2.5;
    g.gain.setValueAtTime(hacim, t); g.gain.exponentialRampToValueAtTime(.001, t + .12);
    s.connect(f); f.connect(g); g.connect(ana); s.start(t); s.stop(t + .14);
  }
  function ney(frek, t, sure, hacim) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = frek; o2.frequency.value = frek * 2; g2.gain.value = .12;
    // hafif bir kaydırma ile girer (neyin "çekişi")
    o.frequency.setValueAtTime(frek * .985, t); o.frequency.linearRampToValueAtTime(frek, t + .06);
    const l = vibrato(o, t, 5.2, 14, Math.min(.25, sure * .4)); vibrato(o2, t, 5.2, 14, Math.min(.25, sure * .4)).stop(t + sure + .1);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hacim, t + .06);
    g.gain.setValueAtTime(hacim * .85, t + Math.max(.07, sure * .7)); g.gain.linearRampToValueAtTime(0, t + sure + .05);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(ana);
    o.start(t); o2.start(t); o.stop(t + sure + .1); o2.stop(t + sure + .1); l.stop(t + sure + .1);
    nefes(t, frek, hacim * .35);
  }
  function zurna(frek, t, sure, hacim) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = frek; o2.frequency.value = frek; o2.detune.value = 8;
    f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .9; f2.type = 'lowpass'; f2.frequency.value = 4200;
    const l = vibrato(o, t, 6.8, 22, Math.min(.12, sure * .3)), l2 = vibrato(o2, t, 6.8, 22, Math.min(.12, sure * .3));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hacim, t + .018);
    g.gain.setValueAtTime(hacim * .8, t + Math.max(.03, sure * .6)); g.gain.linearRampToValueAtTime(0, t + sure);
    o.connect(f); o2.connect(f); f.connect(f2); f2.connect(g); g.connect(ana);
    o.start(t); o2.start(t); for (const n of [o, o2, l, l2]) n.stop(t + sure + .05);
  }
  function kanun(frek, t, sure, hacim) { // mızrapla çekilen tel
    const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), d = Math.min(1.2, sure + .4);
    o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = frek; o2.frequency.value = frek * 1.002;
    f.type = 'lowpass'; f.frequency.setValueAtTime(5200, t); f.frequency.exponentialRampToValueAtTime(900, t + .25);
    const g2 = ac.createGain(); g2.gain.value = .35;
    g.gain.setValueAtTime(hacim, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(ana);
    o.start(t); o2.start(t); o.stop(t + d + .02); o2.stop(t + d + .02);
  }
  function melodiCal(p, frek, t, sure) {
    if (p.enstr === 'ney') return ney(frek, t, sure, .15);
    if (p.enstr === 'zurna') return zurna(frek, t, sure, .075);
    if (p.enstr === 'kanun') return kanun(frek, t, sure, .2);
    ton(p.dalga || 'square', frek, t, sure, p.dalga === 'triangle' ? .2 : .085);
  }
  function gurul(t, tip, frek, q, hacim, d) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = gurultu; f.type = tip; f.frequency.value = frek; f.Q.value = q;
    g.gain.setValueAtTime(hacim, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(ana); s.start(t); s.stop(t + d + .02);
  }
  function davul(tur, t) {
    if (tur === 'kick') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .12);
      g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.001, t + .14);
      o.connect(g); g.connect(ana); o.start(t); o.stop(t + .16); return;
    }
    if (tur === 'kos') { // mehter davulu / kös: derin "düm"
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(42, t + .3);
      g.gain.setValueAtTime(.62, t); g.gain.exponentialRampToValueAtTime(.001, t + .38);
      o.connect(g); g.connect(ana); o.start(t); o.stop(t + .4); gurul(t, 'lowpass', 300, .7, .25, .14); return;
    }
    if (tur === 'nakkare') { // küçük çift davul: "tek"
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(330, t); o.frequency.exponentialRampToValueAtTime(190, t + .06);
      g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .08);
      o.connect(g); g.connect(ana); o.start(t); o.stop(t + .1); gurul(t, 'bandpass', 2200, 1.2, .2, .07); return;
    }
    if (tur === 'zil') return gurul(t, 'highpass', 5500, .5, .14, .45);
    if (tur === 'def') return gurul(t, 'bandpass', 3500, .8, .1, .1);
    gurul(t, 'highpass', tur === 'hat' ? 7000 : 1500, .7, tur === 'hat' ? .06 : .22, tur === 'hat' ? .04 : .12);
  }
  const DAVUL = {
    yok: [], sakin: [['kick', 0], ['hat', 4]],
    yuruyus: [['kick', 0], ['hat', 1], ['snare', 2], ['hat', 3], ['kick', 4], ['hat', 5], ['snare', 6], ['hat', 7]],
    savas: [['kick', 0], ['hat', 1], ['snare', 2], ['kick', 3], ['kick', 4], ['hat', 5], ['snare', 6], ['hat', 7]],
    // mehter usulü: DÜM - tek - DÜM DÜM tek tek + zil
    mehter: [['kos', 0], ['zil', 0], ['nakkare', 2], ['kos', 4], ['kos', 5], ['nakkare', 6], ['nakkare', 7]],
    // sakin aksak usul (def ile)
    usul: [['kos', 0], ['def', 3], ['def', 5], ['def', 6]]
  };
  function adimCal(i, t, s) {
    const p = parca, ev = p.olay[i % p.uz];
    if (ev) melodiCal(p, midiFrek(ev.midi), t, ev.sure * s * .95);
    const olcu = Math.floor(i / 8) % p.akorlar.length, ic = i % 8, ak = p.akorlar[olcu];
    const kok = 36 + ak[0] + (ak[0] > 6 ? -12 : 0) + 12;
    if (p.bas === 'kok') { if (ic === 0 || ic === 4) ton('triangle', midiFrek(kok), t, s * 3.6, .22); }
    else if (p.bas === 'dem') { if (ic === 0) ton('triangle', midiFrek(kok), t, s * 7.8, .17); } // sürekli dem sesi
    else if (p.bas === 'yuruyen') { const n = [0, 7, 12, 7][ic % 4]; if (ic % 2 === 0) ton('triangle', midiFrek(kok + n), t, s * 1.8, .22); }
    else if (p.bas === 'pompa') { ton('triangle', midiFrek(kok + (ic % 2 ? 12 : 0)), t, s * .9, .24); }
    // eşlik: Osmanlı parçalarında kanun tıngırtısı, diğerlerinde kare arpej
    const arp = ak[(ic) % 3] + 60 + (ic >= 3 ? 12 : 0);
    if (p.enstr) { if (ic % 2 === 0) kanun(midiFrek(arp - 12), t, s * 1.5, p.enstr === 'zurna' ? .05 : .045); }
    else ton('square', midiFrek(arp), t, s * .45, .022);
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
