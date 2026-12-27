"""Arayüz sesleri (tık, uyarı, çağ atlama…): sentezle üretilir. gercek.py bunları gerçek kayıtlarla aynı pakete koyar."""
import numpy as np
from synth import *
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
def hammer(f): return room(mixs((tones(.1, [f, f * 2.3, f * 3.9], 50), 1, 0), (nz(.03, 900, 6000, 130), .8, 0), (drum(f * .4, .1, dec=40), .7, 0)), .25, .2)
def click(f=900, d=.05): return mixs((tones(d, [f, f * 2.4], 90), 1, 0), (nz(.012, 2000, 9000, 300), .5, 0))
def pl(ns, sp=.07, g=1., **k): return mixs(*[(pluck(note(n), **k), g, i * sp) for i, n in enumerate(ns)])
H = dict(dur=1.2, bright=.6, damp=.996, pos=.12, body=(300, 700))
def coin(): return mixs(*[(tones(.35, [f, f * 1.51, f * 2.27], 14), 1, o) for f, o in ((2650, 0), (3150, .07), (2850, .13))])
def soft(f): return mixs((drum(f, .16, click=.4, cl=1800, dec=24), 1, 0), (nz(.09, 300, 2400, 30), .3, 0))
D = {}
def A(n, x, g=1.): x = np.asarray(x, float); k = np.abs(x) > np.abs(x).max() * .004; x = x[:len(k) - k[::-1].argmax()]; x = x * env(len(x), .0005, min(.04, len(x) / SR / 3)); D[n] = x / np.abs(x).max() * g
A('train0', room(mixs((soft(140), 1, 0), (pl(['a3', 'd4'], .09, **H), .7, 0)), .4, .2), .6); A('heal0', pl(['a4', 'd5', 'f#5'], .06, **H), .4)
A('click0', click(), .35); A('err0', mixs((pluck(note('d3'), .3, 1, .3), 1, 0), (pluck(note('c#3'), .35, 1, .3), 1, .1)), .5); A('built0', room(mixs((hammer(520), .5, 0), (hammer(560), .5, .13), (pl(['d4', 'a4', 'd5'], .08, **H), 1, .2)), .5, .25), .6)
A('tech0', pl(['d4', 'f#4', 'a4', 'd5'], .075, **H), .6); A('age0', room(mixs((voice('d3 .4 a3 .4 d4 1.8', 1., 'boru'), 1, 0), (voice('d3 .4 a3 .4 f#4 1.8', 1., 'horn', seed=3), .9, 0), (voice('r .8 a4 1.8', 1., 'aah', seed=4), .5, 0), (kos(), .9, 0), (kos(), .9, .8), (zil(), .5, .8)), 1.6, .5), 1.)
A('page0', mixs((nz(.16, 1500, 7000, 16, .04), 1, 0), (nz(.09, 2500, 9000, 30, .01), .6, .1)), .35); A('coin0', coin(), .4); A('queue0', mixs((soft(190), 1, 0), (click(1200), .4, .01)), .5); A('place0', room(mixs((drum(100, .3, dec=13, nz=.4), 1, 0), (hammer(400), .5, .02)), .3, .2), .7); A('work0', mixs((soft(210), 1, 0), (hammer(700), .35, .07)), .42); A('move0', mixs((soft(150), 1, 0), (soft(170), .7, .1)), .5)
A('selbld0', mixs((soft(120), 1, 0), (pluck(note('d3'), .6, 1, .4), .6, 0)), .45)
