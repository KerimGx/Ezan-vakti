"""Ses efektleri: hepsi tek bir ses dosyasında, konumları JSON'da."""
import json, os, numpy as np, soundfile as sf
from synth import *
from music import OUT, wr
R = np.random.RandomState(21)
def T(n): return np.arange(n) / SR
def nz(d, lo, hi, dec, a=.001): n = sec(d); return flt(R.randn(n), lo, hi) * np.exp(-T(n) * dec) * np.minimum(T(n) / a, 1)
def tones(d, fs, dec, amp=None):
    n = sec(d); t = T(n); y = np.zeros(n)
    for i, f in enumerate(fs): y += (amp[i] if amp else 1 / (1 + i * .35)) * np.sin(2 * np.pi * f * t + R.rand() * 6) * np.exp(-t * (dec if np.isscalar(dec) else dec[i]))
    return y
def mixs(*p):
    L = max(sec(o) + len(x) for x, g, o in p); y = np.zeros(L)
    for x, g, o in p: x = x / (np.abs(x).max() + 1e-9); y[sec(o):sec(o) + len(x)] += x * g
    return y
def sweep(d, f0, f1, dec, curve=1.):
    n = sec(d); t = T(n); f = f1 + (f0 - f1) * np.exp(-t * curve); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)
def room(x, rt=.5, wet=.3, d=3500):
    n = sec(rt); ir = flt(R.randn(n), 150, d, 1) * np.exp(-6.9 * T(n) / rt); ir /= np.sqrt((ir ** 2).sum()); y = np.concatenate([x, np.zeros(n)]); w = fftconvolve(x, ir); y[:len(w)] += wet * 1.2 * w[:len(y)]; return y
def metal(f, d=.5, dec=11): r = [1, 1.47, 2.09, 2.56, 3.14, 4.02, 5.33, 6.7]; return tones(d, [f * q * R.uniform(.985, 1.015) for q in r], [dec * (1 + .35 * i) for i in range(8)], [.6, 1, .8, .7, .8, .5, .4, .3])
def clash(f): return room(mixs((metal(f), 1, 0), (nz(.06, 2500, 11000, 70), .8, 0), (metal(f * 1.33, .35, 16), .5, .018), (drum(170, .12, dec=30), .35, 0)), .35, .25)
def chop(f): return room(mixs((drum(f, .14, 1, 1.5, .01, click=1.4, cl=3800, dec=30), 1, 0), (nz(.05, 700, 3800, 80), .7, 0), (tones(.12, [f * 3.1, f * 4.7], 45), .4, 0)), .3, .22)
def pick(f): return room(mixs((metal(f, .3, 22), .8, 0), (nz(.04, 1500, 9000, 100), 1, 0), (nz(.16, 500, 3000, 26), .35, .02)), .3, .2)
def hammer(f): return room(mixs((tones(.1, [f, f * 2.3, f * 3.9], 50), 1, 0), (nz(.03, 900, 6000, 130), .8, 0), (drum(f * .4, .1, dec=40), .7, 0)), .25, .2)
def bow(p): return mixs((sweep(.16, 210 * p, 120 * p, 24, 20), .8, 0), (nz(.05, 600, 3200, 60), .5, 0), (np.sin(np.pi * np.linspace(0, 1, sec(.22))) ** 2 * flt(R.randn(sec(.22)), 1400, 5200), .35, .03))
def arrowhit(p): return mixs((drum(230 * p, .1, click=1.6, cl=3200, dec=42), 1, 0), (tones(.14, [410 * p, 640 * p], 30), .3, 0), (nz(.05, 800, 4200, 80), .5, 0))
def gun(): return room(mixs((nz(.5, 120, 7500, 15), 1, 0), (nz(.03, 2500, 12000, 150), .9, 0), (sweep(.25, 210, 50, 14, 24), .9, 0)), 1.1, .5, 2600)
def cannon(): return room(mixs((sweep(1.3, 135, 34, 3.6, 13), 1.2, 0), (nz(1.1, 60, 2400, 5), 1, 0), (nz(.05, 1500, 9000, 90), .7, 0)), 1.8, .6, 1700)
def boom(): return room(mixs((sweep(1., 110, 32, 4.4, 11), 1.1, 0), (nz(.9, 70, 1900, 5.5), 1, 0), (nz(1.1, 900, 5200, 4.4), .28, .05)), 1.4, .5, 1500)
def cat(): return mixs((tones(.3, [92, 187, 260], 14), 1, .05), (hammer(280), .8, .06), (np.sin(np.pi * np.linspace(0, 1, sec(.5))) ** 2 * flt(R.randn(sec(.5)), 250, 1500), .6, .06))
def rock(): return room(mixs((sweep(.5, 120, 42, 9, 14), 1, 0), *[(nz(.12, 300, 3600, 40), R.uniform(.2, .6), R.uniform(0, .4)) for _ in range(12)]), .7, .3, 2200)
def raze(): return room(mixs((sweep(1.2, 90, 32, 3, 8), .9, 0), (nz(1.9, 80, 1500, 2.2, .05), .9, 0), *[(chop(R.uniform(110, 330)), R.uniform(.15, .6), R.uniform(0, 1.2)) for _ in range(20)], *[(nz(.14, 400, 4200, 35), R.uniform(.15, .5), R.uniform(0, 1.6)) for _ in range(22)]), 1.2, .4, 2200)
def tree(): return room(mixs((flt(R.randn(sec(.9)), 900, 5200) * np.linspace(.1, 1, sec(.9)) ** 2, .45, 0), *[(chop(R.uniform(300, 700)), R.uniform(.1, .35), R.uniform(0, .5)) for _ in range(7)], (drum(70, .5, dec=9), 1, .86), (nz(.4, 300, 2600, 9), .6, .86)), .6, .25, 2400)
def grunt(f, d=.24, v=0):
    n = sec(d); t = T(n); F = f * (1 + .22 * np.exp(-t * 9) - .3 * t / d) * (1 + .02 * lfilter([.1], [1, -.9], R.randn(n))); th = 2 * np.pi * np.cumsum(F) / SR; y = np.zeros(n); vw = [(620, 1050), (520, 900), (700, 1250)][v]
    for k in range(1, 26): fr = f * k; a = (np.exp(-((fr - vw[0]) / 150) ** 2) + .55 * np.exp(-((fr - vw[1]) / 190) ** 2) + .16 * np.exp(-((fr - 2500) / 420) ** 2) + .02) * k ** -.35; y += a * np.sin(th * k + k)
    return (y / np.abs(y).max() + flt(R.randn(n), 600, 3800) * .1) * np.sin(np.pi * np.minimum(t / d, 1) ** .55) ** 1.3
def die(v): return room(mixs((grunt([138, 118, 158][v], .3, v), .55, 0), (drum(95, .25, dec=16, nz=.5), .8, .2), (nz(.2, 1500, 7000, 18), .22, .22)), .4, .2)
def horse():
    n = sec(.85); t = T(n); f = 760 + 260 * np.sin(np.pi * t / .85) ** .6 - 300 * t; f = f * (1 + .055 * np.sin(2 * np.pi * 14 * t)); th = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(th * k) * a for k, a in ((1, 1), (2, .8), (3, .55), (4, .3), (5, .15))); y *= np.sin(np.pi * t / .85) ** .5 * (1 + .4 * np.sin(2 * np.pi * 14 * t + 1)); return room(mixs((y, .7, 0), (flt(R.randn(n), 1200, 6000) * np.sin(np.pi * t / .85), .2, 0)), .5, .25)
def sheep():
    n = sec(.6); t = T(n); f = 340 * (1 + .05 * np.sign(np.sin(2 * np.pi * 9 * t))) * (1 - .1 * t); th = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(th * k) * np.exp(-((k * 340 - 1100) / 700) ** 2) for k in range(1, 12)); return room(y * (1 + .5 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / .6) ** .6, .3, .2)
def ram(): return room(mixs((drum(66, .8, sweep=1.8, dec=6, click=.8, cl=1600), 1, 0), (chop(150), .7, 0), (nz(.4, 150, 1400, 10), .5, .02)), .6, .3, 1800)
def flame(): n = sec(.9); return flt(R.randn(n), 180, 2600) * np.sin(np.pi * np.linspace(0, 1, n)) ** .7 * (1 + .5 * lfilter([.05], [1, -.95], R.randn(n)) * 4)
def chord(ns, d, ins='horn', g=1.): return mixs(*[(voice(f'{n} {d}', 1., ins, seed=i), g, .012 * i) for i, n in enumerate(ns)])
def horn2(): return room(mixs((voice('d3 .3 a3 1.1', 1., 'horn'), 1, 0), (voice('d4 .3 a4 1.1', 1., 'boru', seed=2), .35, .01)), 1.2, .5)
def click(f=900, d=.05): return mixs((tones(d, [f, f * 2.4], 90), 1, 0), (nz(.012, 2000, 9000, 300), .5, 0))
def pl(ns, sp=.07, g=1., **k): return mixs(*[(pluck(note(n), **k), g, i * sp) for i, n in enumerate(ns)])
H = dict(dur=1.2, bright=.6, damp=.996, pos=.12, body=(300, 700))
def coin(): return mixs(*[(tones(.35, [f, f * 1.51, f * 2.27], 14), 1, o) for f, o in ((2650, 0), (3150, .07), (2850, .13))])
def armor(): return room(mixs(*[(metal(R.uniform(900, 1900), .14, 30), R.uniform(.3, .8), o) for o in (0, .05, .11)], (nz(.1, 300, 1800, 28), .8, 0), (drum(120, .16, dec=24), .7, 0)), .25, .2)
def hoof(): return mixs(*[(mixs((drum(170, .1, click=1.5, cl=2400, dec=38), 1, 0), (nz(.05, 500, 2600, 70), .6, 0)), g, o) for g, o in ((1, 0), (.7, .09), (.9, .2), (.7, .29))])
def soft(f): return mixs((drum(f, .16, click=.4, cl=1800, dec=24), 1, 0), (nz(.09, 300, 2400, 30), .3, 0))
def birds():
    n = sec(14); y = np.zeros(n); r = np.random.RandomState(8)
    for _ in range(26):
        o = r.uniform(0, 12.6); b = r.uniform(2300, 5200); g = r.uniform(.12, .8) ** 1.6; k = r.randint(2, 7); sp = r.uniform(.07, .17); up = r.uniform(-900, 1300)
        for i in range(k):
            d = sp * r.uniform(.45, .85); m = sec(d); t = T(m); f = b + up * t / d + 260 * np.sin(2 * np.pi * r.uniform(20, 45) * t); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.2 * g; q = sec(o + i * sp); y[q:q + m] += s
    y = fftconvolve(np.concatenate([y, y]), np.concatenate([[1], np.zeros(900), flt(R.randn(SR), 1000, 6000) * np.exp(-T(SR) * 5) * .02]))[n:2 * n]; return y / np.abs(y).max() * .5 + wind(14, 3, 250, 1100) * .22
def cold(): return wind(14, 5, 160, 620) * .8 + wind(14, 9, 700, 1500) * .22
def surf(x, dbl=1.): return x
def loop(y, f=1.): k = sec(f); w = np.linspace(0, 1, k); z = y[:-k].copy(); z[:k] = z[:k] * np.sqrt(w) + y[-k:] * np.sqrt(1 - w); return z
def rain():
    r = np.random.RandomState(31); n = sec(11); y = flt(r.randn(n), 900, 7500) * .5 + flt(r.randn(n), 250, 900) * .28; y *= 1 + .12 * np.sin(2 * np.pi * np.arange(n) / n * 3); d = np.zeros(n)
    for _ in range(900): o = r.randint(0, n - 900); m = r.randint(120, 700); d[o:o + m] += np.sin(2 * np.pi * r.uniform(900, 4200) * np.arange(m) / SR) * np.exp(-np.arange(m) / (m * .22)) * r.uniform(.1, 1) ** 2.5
    y = loop(y / np.abs(y).max() * .55 + d / np.abs(d).max() * .4); return y / np.abs(y).max() * .6
def night():
    r = np.random.RandomState(17); n = sec(13); t = T(n); y = np.zeros(n)
    for f, p, w, g, o in ((4300, .62, .3, .5, 0), (3750, .85, .42, .32, .27), (4900, 1.27, .25, .22, .6)): k = ((t + o) % p) / p; y += np.sin(2 * np.pi * f * t) * np.clip(np.sin(np.pi * np.clip(k / w, 0, 1)), 0, 1) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 31 * t))) * g
    for o in (3.1, 8.4): # baykuş
        for q, d in ((0, .16), (.34, .5)): m = sec(d); u = T(m); y[sec(o + q):sec(o + q) + m] += np.sin(2 * np.pi * (410 - 25 * u / d) * u) * np.sin(np.pi * u / d) ** .8 * .3
    y = loop(fftconvolve(y, np.concatenate([[1], np.zeros(700), flt(r.randn(SR), 700, 5000) * np.exp(-T(SR) * 4) * .02]))[:n] + wind(13, 6, 160, 700) * .25); return y / np.abs(y).max() * .5
def thunder(): r = np.random.RandomState(5); n = sec(4.2); t = T(n); e = np.exp(-t * 1.1) * np.minimum(t / .02, 1) * (1 + .8 * np.clip(flt(r.randn(n), 1, 7) * 6, -1, 1.5)); y = flt(r.randn(n), 28, 260) * e * 3 + flt(r.randn(n), 200, 1500) * np.exp(-t * 3.2) * .7 + flt(r.randn(n), 900, 6000) * np.exp(-t * 16) * .8; return room(y, 1.6, .4, 900)
D = {}
def A(n, x, g=1.): x = np.asarray(x, float); k = np.abs(x) > np.abs(x).max() * .004; x = x[:len(k) - k[::-1].argmax()]; x = x * env(len(x), .0005, min(.04, len(x) / SR / 3)); D[n] = x / np.abs(x).max() * g
for i, f in enumerate((1250, 1480, 1700, 1050, 1900)): A(f'clash{i}', clash(f), .75)
for i, f in enumerate((210, 240, 185)): A(f'chop{i}', chop(f), .85)
for i, f in enumerate((1650, 1900, 1450)): A(f'pick{i}', pick(f), .6)
for i, f in enumerate((520, 610, 460)): A(f'build{i}', hammer(f), .7)
for i in range(2): A(f'hoe{i}', mixs((nz(.14, 300, 2600, 26, .01), 1, 0), (drum(120, .1, dec=36), .5, 0)), .5)
for i in range(2): A(f'gather{i}', mixs(*[(nz(.06, 1200, 5200, 50, .008), R.uniform(.4, 1), o) for o in (0, .07, .15)]), .35)
for i in range(2): A(f'chopb{i}', room(mixs((hammer(230 + 50 * i), 1, 0), (metal(1100, .15, 35), .4, 0), (nz(.2, 300, 2600, 20), .4, .01)), .3, .25), .7)
for i, p in enumerate((1., 1.14, .9)): A(f'bow{i}', bow(p), .55); A(f'ahit{i}', arrowhit(p), .5)
A('throw0', mixs((np.sin(np.pi * np.linspace(0, 1, sec(.3))) ** 2 * flt(R.randn(sec(.3)), 500, 3000), 1, 0)), .5)
for i in range(3): A(f'gun{i}', gun(), .8); A(f'die{i}', die(i), .7)
A('cannon0', cannon(), 1.); A('cannon1', cannon(), 1.); A('boom0', boom(), .95); A('catapult0', cat(), .8); A('rock0', rock(), .85); A('raze0', raze(), 1.); A('tree0', tree(), .8); A('horse0', horse(), .55); A('animal0', sheep(), .5); A('ram0', ram(), .95); A('flame0', flame(), .7)
A('train0', room(mixs((soft(140), 1, 0), (pl(['a3', 'd4'], .09, **H), .7, 0)), .4, .2), .6); A('power0', room(mixs((horn2(), 1, 0), (kos(), .8, 0), (zil(), .4, 0)), 1.2, .3), .95); A('heal0', pl(['a4', 'd5', 'f#5'], .06, **H), .4)
A('click0', click(), .35); A('err0', mixs((pluck(note('d3'), .3, 1, .3), 1, 0), (pluck(note('c#3'), .35, 1, .3), 1, .1)), .5); A('alarm0', room(mixs((voice('a3 .28 r .04 a3 .28 r .04 d4 .7', 1., 'boru'), 1, 0), (dum(), .8, 0), (dum(), .8, .32)), .8, .3), .8); A('built0', room(mixs((hammer(520), .5, 0), (hammer(560), .5, .13), (pl(['d4', 'a4', 'd5'], .08, **H), 1, .2)), .5, .25), .6)
A('tech0', pl(['d4', 'f#4', 'a4', 'd5'], .075, **H), .6); A('age0', room(mixs((voice('d3 .4 a3 .4 d4 1.8', 1., 'boru'), 1, 0), (voice('d3 .4 a3 .4 f#4 1.8', 1., 'horn', seed=3), .9, 0), (voice('r .8 a4 1.8', 1., 'aah', seed=4), .5, 0), (kos(), .9, 0), (kos(), .9, .8), (zil(), .5, .8)), 1.6, .5), 1.)
A('page0', mixs((nz(.16, 1500, 7000, 16, .04), 1, 0), (nz(.09, 2500, 9000, 30, .01), .6, .1)), .35); A('coin0', coin(), .4); A('queue0', mixs((soft(190), 1, 0), (click(1200), .4, .01)), .5); A('place0', room(mixs((drum(100, .3, dec=13, nz=.4), 1, 0), (hammer(400), .5, .02)), .3, .2), .7); A('attack0', room(mixs((armor(), 1, 0), (voice('d3 .35', 1., 'boru'), .6, .02)), .5, .3), .6); A('work0', mixs((soft(210), 1, 0), (hammer(700), .35, .07)), .42); A('move0', mixs((soft(150), 1, 0), (soft(170), .7, .1)), .5)
A('selvil0', mixs((soft(230), 1, 0), (pluck(note('a3'), .5, 1, .45), .5, 0)), .42); A('selmil0', armor(), .42); A('selcav0', mixs((hoof(), 1, 0), (armor(), .3, .05)), .5); A('selsiege0', mixs((hammer(210), 1, 0), (tones(.4, [140, 211, 283], 9), .5, .03)), .5); A('selbld0', mixs((soft(120), 1, 0), (pluck(note('d3'), .6, 1, .4), .6, 0)), .45)
D['birds'] = birds(); D['cold'] = cold(); D['rain'] = rain(); D['night'] = night(); A('thunder0', thunder(), .9)
def main():
    J = {}; out = []; p = 0
    for n, x in D.items(): J[n] = [round(p / SR, 4), round(len(x) / SR, 4)]; pad = sec(.06); out += [x, np.zeros(pad)]; p += len(x) + pad
    y = np.concatenate(out); wr(f'{OUT}/sfx.ogg', y.clip(-1, 1), .5); json.dump(J, open(f'{OUT}/sfx.json', 'w')); print(len(J), 'efekt', round(p / SR, 1), 'sn', os.path.getsize(f'{OUT}/sfx.ogg') // 1024, 'KB')
main()
