#!/usr/bin/env python3
"""Yaren'in bütün müzik ve seslerini üretir (özgün besteler, örnek kaydı yok).  python3 tools/build_audio.py [parça ...]"""
import numpy as np, sys, os, json, subprocess, wave, tempfile, functools
from multiprocessing import Pool
SR = 44100; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'assets', 'ses'); PI2 = 2 * np.pi
def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=.005, r=.05):
    e = np.ones(n); A = min(n, max(1, int(a * SR))); R = min(n, max(1, int(r * SR))); e[:A] = np.linspace(0, 1, A); e[-R:] *= np.linspace(1, 0, R) ** 1.5; return e
def band(x, lo, hi, soft=.25):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR) + 1e-6; g = 1 / (1 + (lo / f) ** (2 / soft)) / (1 + (f / hi) ** (2 / soft)); return np.fft.irfft(X * g, len(x))
def noise(n, seed=0): return np.random.default_rng(seed).standard_normal(n)
# ---------- çalgılar ----------
@functools.lru_cache(4096)
def pluck(f, d, br=1.0, dec=1.0, pos=.16, dbl=1):
    """telli çalgı: harmoniklerin ayrı ayrı sönümü"""
    t = T(d); y = np.zeros(len(t)); K = min(34, int(15000 / f)); R = np.random.default_rng(int(f * 10)); B = .00012
    for s in range(1 + dbl):
        det = 1 + (.0022 if s else 0)
        for k in range(1, K + 1):
            a = np.sin(np.pi * k * pos) / k ** (1.35 - .35 * br); tau = dec * 1.9 / (1 + (k * f / 520) ** .85); y += a * np.exp(-t / tau) * np.sin(PI2 * f * det * k * np.sqrt(1 + B * k * k) * t + R.random() * .6)
    n = min(len(t), int(.012 * SR)); y[:n] += band(noise(n, int(f)), 900, 6000) * np.linspace(1, 0, n) * .35 * br; return y / (1 + dbl) * env(len(t), .0015, .05)
def saz(f, d, v=1): return pluck(round(f, 2), round(d + .35, 3), 1.05, .85, .11, 1) * v * .9
def kanun(f, d, v=1): return pluck(round(f, 2), round(d + 1.1, 3), 1.25, 1.5, .09, 1) * v * .8
def bas(f, d, v=1):
    t = T(d + .12); y = np.sin(PI2 * f * t) + .42 * np.sin(PI2 * 2 * f * t) * np.exp(-t * 3) + .16 * np.sin(PI2 * 3 * f * t) * np.exp(-t * 6); return y * (np.exp(-t * 1.5) * .8 + .2) * env(len(t), .006, .1) * v * .75
def pitch(f, t, v0=None, vib=5.2, dep=.006, dl=.22):
    p = np.full(len(t), f, float)
    if v0: p = f + (v0 - f) * np.exp(-t * 26)
    return p * (1 + dep * np.sin(PI2 * vib * t) * np.clip((t - dl) / .35, 0, 1))
def ney(f, d, v=1, v0=None):
    t = T(d + .1); p = pitch(f, t, v0, 5, .0075); ph = PI2 * np.cumsum(p) / SR; y = np.sin(ph) + .34 * np.sin(2 * ph + .3) + .2 * np.sin(3 * ph) + .06 * np.sin(4 * ph) + .03 * np.sin(5 * ph)
    b = band(noise(len(t), int(f * 7) % 9999), f * .9, f * 3.4) * .26; return (y * .8 + b * (1 + 1.4 * np.exp(-t * 14))) * env(len(t), .055, .11) * v * .55
def kemence(f, d, v=1, v0=None):
    t = T(d + .06); p = pitch(f, t, v0, 5.8, .009, .12); ph = np.cumsum(p) / SR; y = 0
    for k in range(1, 22):
        if k * f > 13000: break
        w = k * f; g = 1 / k * (1 + 1.7 * np.exp(-((w - 1150) / 420) ** 2) + 1.3 * np.exp(-((w - 2700) / 700) ** 2)); y = y + g * np.sin(PI2 * k * ph + k * .4)
    return y * env(len(t), .03, .06) * (1 + .05 * np.sin(PI2 * 11 * t)) * v * .42
def zurna(f, d, v=1, v0=None):
    t = T(d + .04); p = pitch(f, t, v0, 6, .007, .1); ph = np.cumsum(p) / SR; y = 0
    for k in range(1, 20):
        w = k * f
        if w > 12000: break
        y = y + (.35 + np.exp(-((w - 1500) / 800) ** 2) + .5 * np.exp(-((w - 3000) / 600) ** 2)) / k ** .55 * np.sin(PI2 * k * ph)
    return np.tanh(y * .8) * env(len(t), .015, .04) * v * .4
def yayli(f, d, v=1):
    t = T(d + .35); y = 0
    for q, det in enumerate((.996, 1, 1.0045)):
        ph = PI2 * f * det * t + q * 2 + .004 * f * np.sin(PI2 * (4.6 + q * .3) * t) / 5
        for k in range(1, 11):
            if k * f > 7000: break
            y = y + np.sin(k * ph) / k ** 1.45
    return y * env(len(t), min(.28, d * .4), .35) * v * .2
def koro(f, d, v=1):
    t = T(d + .5); y = 0; R = np.random.default_rng(int(f))
    for q in range(5):
        ph = np.cumsum(f * (1 + R.normal() * .004) * (1 + .006 * np.sin(PI2 * (4.4 + R.random()) * t + R.random() * 6))) / SR
        for k in range(1, 16):
            w = k * f
            if w > 5200: break
            y = y + (np.exp(-((w - 700) / 190) ** 2) + .75 * np.exp(-((w - 1150) / 230) ** 2) + .22 * np.exp(-((w - 2700) / 420) ** 2) + .1) * np.sin(PI2 * k * ph + q) / k ** .4
    return y * env(len(t), min(.35, d * .4), .5) * v * .15
@functools.lru_cache(512)
def can(f, d, v=1):
    t = T(max(1.6, d + 1.2)); y = sum(a * np.sin(PI2 * f * r * t) * np.exp(-t / q) for r, a, q in ((1, 1, 1.0), (2.0, .3, .7), (2.76, .42, .42), (5.4, .2, .16), (8.93, .08, .07))); return y * env(len(t), .001, .3) * v * .55
def marimba(f, d, v=1): t = T(.7); return (np.sin(PI2 * f * t) * np.exp(-t * 6) + .35 * np.sin(PI2 * 4 * f * t) * np.exp(-t * 22)) * env(len(t), .002, .1) * v * .8
def tel(f, d, v=1): return pluck(round(f, 2), round(d + 1.0, 3), .35, 1.5, .27, 1) * v * 1.05
def arp(f, d, v=1): return pluck(round(f, 2), round(d + 1.6, 3), .5, 2.1, .36, 1) * v * .9
@functools.lru_cache(2048)
def _piy(f, d):
    t = T(d + .9); y = np.zeros(len(t)); R = np.random.default_rng(int(f * 3)); B = .0004
    for k in range(1, 13):
        w = k * f * np.sqrt(1 + B * k * k)
        if w > 6500: break
        for det in (.9994, 1.0007): y += .5 / k ** 1.75 * np.exp(-t * (.55 + .34 * k) * (f / 262) ** .45) * np.sin(PI2 * w * det * t + R.random() * .5)
    n = min(len(t), int(.03 * SR)); y[:n] += band(noise(n, int(f)), 120, 1100) * np.linspace(1, 0, n) ** 2 * .1; return y * env(len(t), .005, .5)
def piyano(f, d, v=1): return _piy(round(f, 2), round(d, 3)) * v * .95
def nefes(f, d, v=1, v0=None): return ney(f, d + .15, v, v0) * env(int((d + .25) * SR), .12, .22)[:len(T(d + .25))]
INS = dict(tel=tel, arp=arp, piyano=piyano, nefes=nefes, saz=saz, kanun=kanun, bas=bas, ney=ney, kemence=kemence, zurna=zurna, yayli=yayli, koro=koro, can=can, marimba=marimba); SLIDE = {'nefes', 'ney', 'kemence', 'zurna'}
# ---------- vurmalılar ----------
def dum(v=1, f=78, d=.42): t = T(d); return (np.sin(PI2 * (f * t + 34 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 9) + band(noise(len(t), 3), 200, 1600) * np.exp(-t * 70) * .35) * env(len(t), .001, .05) * v
def tek(v=1): t = T(.16); return (band(noise(len(t), 5), 1900, 7500) * np.exp(-t * 46) * .8 + np.sin(PI2 * 690 * t) * np.exp(-t * 40) * .45) * v * .75
def ka(v=1): t = T(.1); return (band(noise(len(t), 7), 1400, 5200) * np.exp(-t * 70) * .8 + np.sin(PI2 * 520 * t) * np.exp(-t * 60) * .3) * v * .6
def bendir(v=1): t = T(.9); return (np.sin(PI2 * (62 * t + 14 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t * 5) + band(noise(len(t), 11), 150, 900) * np.exp(-t * 16) * .32) * env(len(t), .002, .1) * v * 1.05
def zil(v=1): t = T(.22); return sum(np.sin(PI2 * f * t + f) for f in (6100, 7350, 8420, 9700, 11200)) * np.exp(-t * 24) * v * .1
def davul(v=1): t = T(1.1); return (np.sin(PI2 * (52 * t + 30 * (1 - np.exp(-t * 20)) / 20)) * np.exp(-t * 4.2) * 1.2 + band(noise(len(t), 13), 90, 1200) * np.exp(-t * 20) * .5) * env(len(t), .001, .2) * v
def simbal(v=1, d=2.6): t = T(d); return band(noise(len(t), 17), 3500, 14000) * np.exp(-t * 1.7) * v * .5
def sal(v=1): t = T(.07); return band(noise(len(t), 19), 5000, 13000) * np.sin(np.pi * t / .07) ** 2 * v * .32
DR = dict(D=dum, T=tek, k=ka, B=bendir, z=zil, V=davul, S=simbal, s=sal)
# ---------- dizi ve besteleme ----------
SC = dict(hicaz=[0, 100, 400, 500, 700, 800, 1000], huseyni=[0, 185, 300, 500, 700, 890, 1000], dorian=[0, 200, 300, 500, 700, 900, 1000], major=[0, 200, 400, 500, 700, 900, 1100], miks=[0, 200, 400, 500, 700, 900, 1000], minor=[0, 200, 300, 500, 700, 800, 1000], kurdi=[0, 100, 300, 500, 700, 800, 1000])
class Mix:
    def __init__(s, bars, beats, step, sc, root, wet=.22, room=1.9, seed=1):
        s.st = step; s.bs = beats; s.n = int(round(bars * beats * step * SR)); s.L = np.zeros(s.n); s.R = np.zeros(s.n); s.wL = np.zeros(s.n); s.wR = np.zeros(s.n); s.sc = SC[sc]; s.root = root; s.wet = wet; s.room = room; s.rng = np.random.default_rng(seed)
    def f(s, d, o=0): i = int(d) - 1; return s.root * 2 ** (((s.sc[i % 7] + 1200 * (i // 7)) + (100 if d - int(d) > .3 else 0)) / 1200 + o)
    def put(s, y, t, g=1, pan=0, w=1):
        i = int(t * SR) % s.n; k = np.arange(i, i + len(y)) % s.n if i + len(y) > s.n else slice(i, i + len(y)); a = np.cos((pan + 1) * np.pi / 4) * 1.414; b = np.sin((pan + 1) * np.pi / 4) * 1.414
        if isinstance(k, slice): s.L[k] += y * g * a; s.R[k] += y * g * b; s.wL[k] += y * g * a * w; s.wR[k] += y * g * b * w
        else:
            for A, q in ((s.L, a), (s.R, b), (s.wL, a * w), (s.wR, b * w)): np.add.at(A, k, y * g * q)
    def mel(s, txt, ins, bar=0, g=1, pan=0, o=0, w=1, trem=0, orn=0, leg=.96, har=0):
        """'derece:adım' dizisi; / okunurluk için"""
        p = bar * s.bs; prev = None
        for tok in txt.replace('/', ' ').split():
            d, n = tok.split(':'); n = float(n)
            if d != 'r':
                d = float(d); f = s.f(d, o); hum = s.rng.normal() * .004 * (ins not in ('bas',)); t = p * s.st + hum; dur = n * s.st * leg; v = .86 + .14 * (p % s.bs == 0) + s.rng.random() * .08
                if trem and n * s.st > .19:
                    m = max(2, int(round(n * trem)))
                    for q in range(m): s.put(INS[ins](f, dur / m, v * (.95 if q % 2 == 0 else .72)), t + q * n * s.st / m, g, pan, w)
                else:
                    if orn and n >= 2 and s.rng.random() < orn: s.put(INS[ins](s.f(d + 1, o), .07, v * .6), t - .0, g, pan, w); t += .06; dur -= .05
                    kw = dict(v0=prev) if ins in SLIDE and prev and abs(np.log2(prev / f)) < .5 else {}; s.put(INS[ins](f, dur, v, **kw), t, g, pan, w)
                if har: s.put(INS[ins](s.f(d + har, o), dur, v * .55), t, g, -pan, w)
                prev = f
            else: prev = None
            p += n
        return p / s.bs
    def cho(s, prog, ins, bar=0, g=1, o=0, w=1, pat=None, spread=.35, third=1):
        """prog: ölçü başına kök derece listesi. pat: (adım, nota sırası) listesi ya da None (uzun akor)"""
        for i, c in enumerate(prog):
            if c is None: continue
            cs = c if isinstance(c, (list, tuple)) else [c]; L = s.bs / len(cs)
            for j, r in enumerate(cs):
                nt = [r, r + 2, r + 4] if third else [r, r + 4, r + 7]; t0 = ((bar + i) * s.bs + j * L) * s.st
                if pat is None: [s.put(INS[ins](s.f(x, o), L * s.st, .9), t0, g, (q - 1) * spread, w) for q, x in enumerate(nt)]
                else:
                    e = nt + [r + 7, r + 9, r + 11]
                    for a, q, *v in pat:
                        if a < L: s.put(INS[ins](s.f(e[q], o), (v[1] if len(v) > 1 else 1.6) * s.st, v[0] if v else .8), t0 + a * s.st, g, (q - 1.5) * spread * .6, w)
    def dr(s, pat, bar=0, n=1, g=1, pan=0, w=.35, div=1):
        c = pat.replace('|', '').replace(' ', '')
        for r in range(n):
            for i, ch in enumerate(c):
                if ch in '.-': continue
                s.put(DR[ch]((.9 + s.rng.random() * .16) * (1 if i % (2 * div) == 0 else .8)), ((bar * s.bs) + (i + r * len(c)) / div) * s.st + s.rng.normal() * .0025, g, pan + (.18 if ch in 'Tz' else -.12 if ch == 'k' else 0), w)
    def out(s, rms=.115, loop=True, tiz=1.5):
        N = s.n; m = int(s.room * SR); R = np.random.default_rng(42); t = np.arange(m) / SR
        def rev(x, sd): ir = np.random.default_rng(sd).standard_normal(m) * np.exp(-t * 6.9 / s.room) * (1 - np.exp(-t * 90)); ir = band(ir, 180, 5200); ir /= np.sqrt((ir ** 2).sum()); k = np.zeros(N); np.add.at(k, np.arange(m) % N, ir); return np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(k), N)
        y = np.stack([s.L + rev(s.wL + .3 * s.wR, 1) * s.wet, s.R + rev(s.wR + .3 * s.wL, 2) * s.wet]); X = np.fft.rfft(y, axis=1); f = np.fft.rfftfreq(N, 1 / SR) + .01; y = np.fft.irfft(X / (1 + (48 / f) ** 4) * (1 + tiz * (f / 2200) ** 2 / (1 + (f / 2200) ** 2)) * (1 - .22 / (1 + (f / 160) ** 2)), N, axis=1); r = np.sqrt((y ** 2).mean()); y *= rms / r; return np.tanh(y * 1.12) / 1.05
P = {}
def parca(fn): P[fn.__name__] = fn; return fn
A1 = '5:3 4:1 3:2 4:2 / 5:4 1:2 2:2 / 3:3 4:1 3:2 2:2 / 2:6 r:2'; A2 = '5:3 4:1 3:2 4:2 / 5:4 8:2 7:2 / 6:3 5:1 4:2 3:2 / 5:6 r:2'; B1 = '8:3 7:1 6:2 7:2 / 5:4 3:2 4:2 / 6:3 5:1 4:2 2:2 / 3:6 r:2'; B2 = '4:3 5:1 6:2 5:2 / 4:2 3:2 2:2 1:2 / 2:3 3:1 2:2 0:2 / 1:6 r:2'
CA = [1, 1, 6 - 7, [7 - 7, 5 - 7]]; CA2 = [1, 1, 6 - 7, 3]; CB = [6 - 7, 3, 4, 7 - 7]; CB2 = [4 - 0, 1, [7 - 7, 5 - 7], 1]
ARP = [(0, 0), (1, 2, .6), (2, 3, .7), (3, 1, .55), (4, 2, .7), (5, 3, .6), (6, 4, .7), (7, 2, .55)]; BSP = lambda pr: ' / '.join(f'{c}:3 {c}:1 {c + 4}:2 {c}:2' if not isinstance(c, list) else ' '.join(f'{x}:3 {x}:1' for x in c) for c in pr)
# Gezinti müzikleri bilerek sakindir: ağır tempo, davulsuz, yumuşak telli çalgı, piyano ve ney.
YUM = [(0, 0, .7, 2.4), (2, 2, .45, 2.4), (4, 1, .5, 2.4), (6, 2, .42, 2.4)]; SU = [(k, [0, 1, 2, 3, 4, 3, 2, 1][k], [.7, .4, .45, .5, .5, .42, .42, .36][k], 2.2) for k in range(8)]; VALS = [(0, 0, .7, 2), (2, 1, .42, 2), (4, 2, .42, 2)]; KAYIK = [(0, 0, .65, 1.8), (1, 1, .36, 1.6), (2, 2, .42, 1.6), (3, 3, .5, 1.6), (4, 2, .4, 1.6), (5, 1, .34, 1.6)]
KOK = lambda pr, n: ' / '.join(' '.join(f'{x}:{n / len(c)}' for x in c) if isinstance(c, list) else f'{c}:{n}' for c in pr); BR = ' / '.join
def yatak(m, pr, bar=0, g=.42, tur=1): m.cho(pr, 'yayli', bar, g, -1, 1, None, .4, tur); m.mel(KOK(pr, m.bs), 'bas', bar, g * .8, 0, -2 if m.root > 180 else -1, .15)
@parca
def title():
    m = Mix(22, 8, 60 / 66 / 2, 'minor', 220., .4, 3.); g = [1, 6 - 7]; pr = CA + CA2 + CB + CB2 + [1, 6 - 7, 4, 1]; m.cho(g + pr, 'piyano', 0, .36, 0, 1, SU); yatak(m, g + pr, 0, .5); m.mel(BR([A1, A2]), 'nefes', 2, .62, .1, 0); m.mel(BR([B1, B2]), 'tel', 10, .55, -.15, 0); m.mel(BR([B1, B2]), 'nefes', 10, .34, .2, 0); m.mel('5:4 4:2 3:2 / 1:6 r:2 / 4:4 3:2 2:2 / 1:8', 'piyano', 18, .5, 0, 1); m.mel('5:8 / 8:8', 'can', 0, .1, .4, 1); return m.out(.085, tiz=.5)
@parca
def jenerik():
    m = Mix(26, 8, 60 / 72 / 2, 'minor', 220., .38, 2.8); a = [1, 6 - 7, 3, 7 - 7] * 2; pr = a + CA + CA2 + CB + CB2 + [6 - 7, 1]; m.cho(pr, 'piyano', 0, .36, 0, 1, SU); yatak(m, pr, 0, .5); m.mel('1:4 5:4 / 6:6 5:2 / 3:4 5:4 / 4:6 2:2 / 1:4 5:4 / 8:6 7:2 / 5:4 3:4 / 2:8', 'kemence', 0, .24, .25, 0); m.mel(BR([A1, A2, B1, B2]), 'nefes', 8, .6, .1, 0); m.mel(BR([B1, B2]), 'tel', 16, .5, -.3, 0); m.cho(CB + CB2, 'koro', 16, .26, 0); m.dr('B.......', 8, 16, .22, 0, .9); m.mel('3:4 5:4 / 8:8', 'can', 24, .16, 0, 1); return m.out(.092, tiz=.6)
@parca
def huzur():
    m = Mix(16, 8, 60 / 58 / 2, 'minor', 220., .45, 3.2); pr = CA2 + CB2 + CB + CB2; m.cho(pr, 'piyano', 0, .34, 0, 1, YUM); yatak(m, pr, 0, .45); m.mel(BR([A2, B2]), 'can', 0, .24, 0, 1); m.mel(BR([B1, B2]), 'nefes', 8, .42, .2, 0); return m.out(.068, tiz=.4)
@parca
def koy():
    m = Mix(32, 8, 60 / 70 / 2, 'major', 293.66, .34, 2.4); A = '3:4 5:2 3:2 / 2:6 r:2 / 1:3 2:1 3:2 5:2 / 3:6 r:2 / 6:4 5:2 3:2 / 5:3 3:1 1:4 / '; a1 = A + '2:3 3:1 4:2 3:2 / 2:6 r:2'; a2 = A + '2:3 3:1 2:2 0:2 / 1:6 r:2'; B = '5:4 6:2 8:2 / 7:4 5:4 / 6:3 5:1 3:4 / 5:6 r:2 / 6:4 8:2 6:2 / 5:3 3:1 2:4 / 4:3 3:1 2:2 1:2 / 2:6 r:2'; ca = [1, 5 - 7, 6 - 7, 3 - 7, 4 - 7, 1]; pr = ca + [2, 5 - 7] + ca + [[2, 5 - 7], 1] + [1, 5 - 7, 6 - 7, 3 - 7, 4 - 7, [1, 5 - 7], 2, 5 - 7] + ca + [[2, 5 - 7], 1]
    m.mel(BR([a1, a2]), 'tel', 0, .72, -.1, 0); m.mel(a2, 'nefes', 8, .28, .25, 0); m.mel(B, 'nefes', 16, .5, .12, 0); m.mel(B, 'tel', 16, .26, -.3, 0); m.mel(a2, 'piyano', 24, .5, -.05, 0); m.mel(a2, 'can', 24, .08, .4, 1); m.cho(pr, 'tel', 0, .28, -1, .8, YUM); yatak(m, pr, 0, .34); return m.out(.082, tiz=.5)
@parca
def ova():
    m = Mix(32, 6, .42, 'miks', 196., .34, 2.4); A = '5:4 4:2 / 3:4 2:2 / 1:3 2:1 3:2 / 5:6 / 6:4 5:2 / 4:4 3:2 / 2:3 3:1 4:2 / 3:6'; A_ = '5:4 4:2 / 3:4 2:2 / 1:3 2:1 3:2 / 5:6 / 6:4 5:2 / 4:4 3:2 / 2:3 1:1 0:2 / 1:6'; B = '8:4 7:2 / 6:4 5:2 / 6:3 5:1 4:2 / 5:6 / 8:4 9:2 / 7:4 5:2 / 4:3 3:1 2:2 / 1:6'; a = [1, 6 - 7, 1, 5 - 7, 4 - 7, 2, 7 - 7, 1]; b = [1, 4, 2, 5 - 7, 1, 5 - 7, 7 - 7, 1]; pr = a + a + b + a
    m.mel(BR([A, A_]), 'nefes', 0, .58, .1, 0); m.mel(B, 'tel', 16, .62, -.15, 0); m.mel(B, 'nefes', 16, .25, .25, 0); m.mel(A_, 'tel', 24, .5, -.1, 1); m.mel(A_, 'nefes', 24, .3, .2, 0); m.cho(pr, 'tel', 0, .3, 0, .9, VALS); yatak(m, pr, 0, .38); return m.out(.08, tiz=.5)
@parca
def teras():
    m = Mix(24, 8, 60 / 64 / 2, 'major', 261.63, .4, 3.); A = '5:6 3:2 / 6:6 r:2 / 5:3 4:1 3:2 2:2 / 3:6 r:2 / 8:6 7:2 / 6:4 4:4 / 5:3 3:1 2:4 / 1:6 r:2'; B = '3:4 5:4 / 7:6 6:2 / 5:4 3:4 / 4:6 r:2 / 6:4 8:4 / 7:4 5:4 / 4:3 3:1 2:4 / 1:6 r:2'; a = [1, 4 - 7, [1, 5 - 7], 6 - 7, 6 - 7, 4 - 7, [1, 5 - 7], 1]; b = [1, 3 - 7, 1, 4 - 7, 4 - 7, 5 - 7, [2, 5 - 7], 1]; pr = a + b + a; rp = [(k * .5, [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1][k], .34 + .2 * (k == 0), 2.4) for k in range(16)]
    m.mel(A, 'piyano', 0, .62, 0, 0); m.mel(B, 'nefes', 8, .5, .15, 0); m.mel(A, 'nefes', 16, .34, .2, 0); m.mel(A, 'piyano', 16, .44, -.1, 0); m.cho(pr, 'arp', 0, .22, 0, 1, rp); yatak(m, pr, 0, .4); return m.out(.078, tiz=.6)
@parca
def vadi():
    m = Mix(16, 8, 60 / 60 / 2, 'hicaz', 146.83, .42, 3.); A = '1:3 2:1 3:2 4:2 / 5:3 4:1 3:4 / 4:2 3:1 2:1 3:2 2:2 / 1:6 r:2 / 5:3 6:1 5:2 4:2 / 3:2 4:2 5:4 / 4:1 5:1 4:1 3:1 2:2 3:2 / 2:2 1:4 r:2'; B = '8:4 7:2 6:2 / 5:3 6:1 5:4 / 6:2 5:1 4:1 5:2 3:2 / 4:6 r:2 / 5:2 4:1 3:1 4:2 2:2 / 3:3 4:1 3:2 2:2 / 1:2 2:1 3:1 2:2 0:2 / 1:6 r:2'; pr = [1, 1, 4, 1, 1, 1, 2, 1, 4, 1, 4, 4, 2, 1, 2, 1]
    m.mel(A, 'nefes', 0, .55, .1, 1); m.mel(B, 'tel', 8, .7, -.1, 1); m.mel(B, 'nefes', 8, .22, .25, 1); m.cho(pr, 'tel', 0, .34, 0, .9, [(0, 0, .7, 2.4), (3, 2, .45, 2.4), (4, 3, .5, 2.4), (6, 2, .4, 2.4)], .5, 0); m.cho([1] * 16, 'yayli', 0, .34, -1, 1, None, .3, 0); m.mel(KOK(pr, 8), 'bas', 0, .34, 0, -1, .15); return m.out(.08, tiz=.5)
@parca
def magara():
    m = Mix(16, 8, 60 / 60 / 2, 'minor', 196., .52, 3.8); M = '1:2 3:2 5:2 8:2 / 7:4 5:4 / 6:2 5:2 3:2 4:2 / 5:8 / 4:2 6:2 8:2 10:2 / 9:4 7:4 / 8:3 7:1 5:2 4:2 / 3:4 2:4 / 1:2 3:2 5:2 8:2 / 9:4 10:4 / 8:2 7:2 6:2 5:2 / 6:8 / 4:2 6:2 8:2 7:2 / 5:4 3:4 / 2:3 3:1 2:2 0:2 / 1:8'; pr = [1, 3, 6 - 7, 5 - 7, 4, 7 - 7, 1, 5 - 7, 1, 3, 6 - 7, 4, 4, 1, 5 - 7, 1]
    m.mel(M, 'can', 0, .32, -.1, 1); m.mel(M, 'piyano', 0, .26, .3, 1); yatak(m, pr, 0, .48); m.cho(pr, 'arp', 0, .24, 0, 1, YUM); m.cho(pr[8:], 'koro', 8, .16); return m.out(.07, tiz=.5)
@parca
def doruk():
    m = Mix(32, 6, .4, 'minor', 220., .44, 3.2); A = '5:3 8:2 7:1 / 5:3 4:3 / 3:2 4:1 5:2 3:1 / 4:6 / 5:3 8:2 7:1 / 9:3 8:3 / 7:2 5:1 6:2 4:1 / 5:6'; B = '8:3 10:2 9:1 / 8:3 5:3 / 6:2 7:1 8:2 6:1 / 7:6 / 6:3 8:2 7:1 / 5:3 3:3 / 4:2 3:1 2:2 3:1 / 1:6'; a = [1, 3, 6 - 7, 4, 1, 7 - 7, 5 - 7, 1]; b = [6 - 7, 3, 4, 7 - 7, 6 - 7, 1, 5 - 7, 1]; pr = a + a + b + b
    m.mel(A, 'can', 0, .24, -.1, 1); m.mel(A, 'piyano', 0, .4, .1, 0); m.mel(BR([A, B]), 'nefes', 8, .48, .1, 0); m.mel(B, 'piyano', 24, .5, 0, 0); m.mel(B, 'can', 24, .12, -.3, 1); yatak(m, pr, 0, .46); m.cho(pr, 'arp', 0, .22, 0, 1, KAYIK); return m.out(.078, tiz=.5)
@parca
def kale():
    m = Mix(12, 8, 60 / 54 / 2, 'kurdi', 146.83, .52, 4.); M = '5:4 6:2 5:2 / 4:8 / 3:4 4:2 2:2 / 1:8 / 5:4 8:4 / 7:2 6:2 5:4 / 4:4 3:2 2:2 / 1:8 / 6:4 5:4 / 4:3 3:1 2:4 / 3:2 2:2 0:4 / 1:8'; pr = [1, 4, 6 - 7, 1, 1, 3, 2, 1, 2, 4, 7 - 7, 1]; m.mel(M, 'koro', 0, .42, 0, 1); m.mel(M, 'piyano', 0, .4, 0, 1); yatak(m, pr, 0, .52); m.cho(pr, 'piyano', 0, .26, 0, 1, [(0, 0, .6, 3), (3, 2, .4, 3), (4, 1, .4, 3), (7, 2, .3, 2)]); return m.out(.074, tiz=.4)
@parca
def liman():
    m = Mix(32, 6, .36, 'major', 220., .36, 2.6); A = '5:3 3:3 / 4:2 5:1 6:3 / 5:3 8:3 / 7:2 6:1 5:3 / 6:3 4:3 / 5:2 4:1 3:3 / 2:2 3:1 4:3 / 3:6'; A_ = '5:3 3:3 / 4:2 5:1 6:3 / 5:3 8:3 / 7:2 6:1 5:3 / 6:3 4:3 / 5:2 4:1 3:3 / 2:2 3:1 2:3 / 1:6'; B = '8:3 9:3 / 10:2 9:1 8:3 / 7:3 5:3 / 6:6 / 4:3 6:3 / 5:2 3:1 1:3 / 2:2 3:1 2:3 / 1:6'; a = [1, 4 - 7, 1, 5 - 7, 4 - 7, 1, 2, 6 - 7]; a2 = a[:6] + [5 - 7, 1]; b = [6 - 7, 1, 5 - 7, 4 - 7, 4 - 7, 1, 5 - 7, 1]; pr = a + a2 + b + a2
    m.mel(BR([A, A_]), 'nefes', 0, .52, .1, 0); m.mel(B, 'tel', 16, .66, -.12, 0); m.mel(B, 'kemence', 16, .12, .3, 0); m.mel(A_, 'piyano', 24, .42, -.1, 0); m.mel(A_, 'nefes', 24, .3, .2, 0); m.cho(pr, 'tel', 0, .3, 0, .9, KAYIK); yatak(m, pr, 0, .38); return m.out(.08, tiz=.5)
@parca
def orman():
    m = Mix(24, 8, 60 / 62 / 2, 'dorian', 164.81, .42, 3.); A = '1:2 3:2 5:4 / 6:3 5:1 4:4 / 3:2 4:2 5:2 3:2 / 2:6 r:2 / 4:2 6:2 8:4 / 7:3 5:1 6:4 / 5:2 4:2 3:2 2:2 / 1:6 r:2'; B = '8:4 7:2 5:2 / 6:6 r:2 / 5:4 3:2 4:2 / 5:6 r:2 / 6:4 5:2 4:2 / 3:4 1:4 / 4:3 3:1 2:4 / 1:6 r:2'; a = [1, 4, 3, 7 - 7, 4, [5, 4], [3, 7 - 7], 1]; b = [1, 4, 3, 5, 4, 1, [4, 7 - 7], 1]; pr = a + b + a
    m.mel(A, 'tel', 0, .72, -.1, 1); m.mel(B, 'nefes', 8, .5, .15, 1); m.mel(A, 'nefes', 16, .28, .25, 1); m.mel(A, 'marimba', 16, .3, -.15, 1); m.cho(pr, 'marimba', 0, .14, 0, 1, YUM); m.cho(pr, 'tel', 0, .28, 0, .9, [(1, 1, .4, 2.2), (3, 2, .4, 2.2), (5, 3, .42, 2.2), (7, 2, .35, 2.2)]); yatak(m, pr, 0, .44); return m.out(.078, tiz=.5)
@parca
def bozkir():
    m = Mix(24, 8, 60 / 58 / 2, 'huseyni', 146.83, .44, 3.4); A = '5:6 4:2 / 5:8 / 8:4 7:2 6:2 / 5:8 / 4:3 5:1 6:2 5:2 / 4:4 3:4 / 2:3 3:1 4:2 2:2 / 1:8'; B = '8:6 9:2 / 8:4 7:4 / 5:3 6:1 7:4 / 5:8 / 5:2 4:2 3:4 / 4:3 3:1 2:4 / 3:2 2:2 0:4 / 1:8'; a = [1, 1, 1, 1, 4, 4, 7 - 7, 1]; b = [1, 7 - 7, 5 - 7, 1, 1, 4, 7 - 7, 1]; pr = a + b + a
    m.mel(A, 'nefes', 0, .58, .1, 1); m.mel(B, 'tel', 8, .74, -.12, 1); m.mel(B, 'nefes', 8, .18, .3, 0); m.mel(A, 'nefes', 16, .4, .15, 1); m.mel('r:8 / r:4 5:1 4:1 3:1 2:1 / r:8 / r:4 8:1 7:1 6:1 5:1 / r:16 / r:8 / r:4 5:2 1:2', 'tel', 16, .5, -.25, 0); m.cho(pr, 'tel', 0, .3, 0, .9, [(0, 0, .7, 3), (3, 1, .4, 3), (5, 2, .42, 2.6)], .5, 0); yatak(m, pr, 0, .4, 0); return m.out(.076, tiz=.5)
@parca
def yol():
    m = Mix(24, 8, 60 / 68 / 2, 'major', 261.63, .36, 2.6); A = '1:2 2:1 3:1 5:4 / 6:3 5:1 3:4 / 4:2 3:1 2:1 3:2 1:2 / 2:6 r:2 / 1:2 2:1 3:1 5:4 / 8:3 7:1 6:4 / 5:2 4:2 3:2 2:2 / 1:6 r:2'; B = '6:4 8:4 / 7:3 6:1 5:4 / 4:3 5:1 6:4 / 5:6 3:2 / 4:4 6:4 / 5:3 3:1 1:4 / 2:3 3:1 4:2 2:2 / 1:6 r:2'; a = [1, 6 - 7, 4 - 7, 5 - 7, 1, 4, [1, 5 - 7], 1]; b = [4 - 7, 5 - 7, 2, 1, 4 - 7, 6 - 7, [2, 5 - 7], 1]; pr = a + b + a
    m.mel(A, 'tel', 0, .66, -.1, 0); m.mel(B, 'nefes', 8, .5, .15, 0); m.mel(B, 'tel', 8, .22, -.3, 0); m.mel(A, 'nefes', 16, .32, .2, 0); m.mel(A, 'tel', 16, .5, -.1, 0); m.cho(pr, 'tel', 0, .28, -1, .8, YUM); yatak(m, pr, 0, .36); return m.out(.078, tiz=.5)
@parca
def yol2():
    m = Mix(16, 8, 60 / 58 / 2, 'dorian', 196., .46, 3.4); A = '5:6 4:2 / 3:4 1:4 / 4:3 3:1 2:2 4:2 / 5:8 / 6:4 8:4 / 7:3 5:1 4:4 / 3:3 4:1 2:2 0:2 / 1:8'; B = '8:4 7:2 5:2 / 6:6 5:2 / 4:4 3:2 4:2 / 5:8 / 4:4 6:2 5:2 / 3:4 1:4 / 2:3 3:1 2:2 0:2 / 1:8'; pr = [1, 6 - 7, 4 - 7, 5 - 7, 4 - 7, 7 - 7, [2, 5 - 7], 1, 1, 4 - 7, 2, 5 - 7, 4 - 7, 1, 7 - 7, 1]
    m.mel(A, 'nefes', 0, .5, .1, 0); m.mel(B, 'piyano', 8, .5, -.1, 0); m.mel(B, 'nefes', 8, .2, .25, 0); m.cho(pr, 'arp', 0, .24, 0, 1, YUM); yatak(m, pr, 0, .44); return m.out(.07, tiz=.45)
@parca
def gece():
    m = Mix(16, 8, 60 / 54 / 2, 'major', 220., .48, 3.6); A = '3:4 5:4 / 6:6 5:2 / 3:4 2:4 / 1:8 / 4:4 3:4 / 5:6 3:2 / 2:4 3:2 2:2 / 1:8'; B = '5:8 / 8:4 7:4 / 6:6 5:2 / 3:8 / 4:4 6:4 / 5:4 3:4 / 2:6 0:2 / 1:8'; pr = [1, 6 - 7, 4 - 7, 1, 4 - 7, 1, 5 - 7, 1, 6 - 7, 3 - 7, 4 - 7, 1, 2, 6 - 7, 5 - 7, 1]
    m.mel(A, 'piyano', 0, .5, 0, 0); m.mel(B, 'nefes', 8, .34, .2, 0); m.mel(B, 'can', 8, .1, -.3, 1); m.cho(pr, 'arp', 0, .2, 0, 1, YUM); yatak(m, pr, 0, .42); return m.out(.056, tiz=.35)
@parca
def mekke():
    m = Mix(24, 8, 60 / 60 / 2, 'major', 233.08, .44, 3.2); A = '5:4 6:2 5:2 / 3:6 r:2 / 4:3 3:1 2:2 3:2 / 1:6 r:2 / 6:4 8:4 / 7:2 6:2 5:4 / 4:2 3:2 2:4 / 1:6 r:2'; B = '8:4 9:2 8:2 / 6:6 r:2 / 5:3 6:1 8:4 / 5:6 r:2 / 4:4 6:4 / 5:4 3:4 / 4:3 3:1 2:4 / 1:6 r:2'; a = [1, 6 - 7, 4 - 7, 1, 4 - 7, 6 - 7, [2, 5 - 7], 1]; b = [4 - 7, 6 - 7, 1, 5 - 7, 4 - 7, 6 - 7, [2, 5 - 7], 1]; pr = a + b + a
    m.mel(A, 'nefes', 0, .42, .15, 0); m.mel(B, 'piyano', 8, .5, -.1, 0); m.mel(B, 'nefes', 8, .2, .25, 0); m.mel(A, 'piyano', 16, .42, -.1, 0); m.mel(A, 'can', 16, .08, -.3, 1); m.cho(pr, 'arp', 0, .24, 0, 1, YUM); yatak(m, pr, 0, .44); return m.out(.064, tiz=.42)
@parca
def kabe():
    m = Mix(16, 8, 60 / 48 / 2, 'major', 196., .55, 4.4); pr = [1, 6 - 7, 4 - 7, 1, 2, 5 - 7, 4 - 7, 1, 6 - 7, 4 - 7, 1, 5 - 7, 4 - 7, 2, 5 - 7, 1]; A = '3:8 / 5:6 3:2 / 4:8 / 3:8 / 4:4 6:4 / 5:8 / 4:4 2:4 / 1:8'; B = '8:8 / 6:6 5:2 / 5:8 / 2:8 / 4:4 6:4 / 5:4 4:4 / 2:8 / 1:8'
    m.mel(A, 'nefes', 0, .3, .1, 0); m.mel(B, 'nefes', 8, .26, -.1, 0); m.mel(B, 'can', 8, .07, .3, 1); m.cho(pr, 'arp', 0, .16, 0, 1, YUM); m.cho(pr, 'koro', 0, .16, -1); yatak(m, pr, 0, .46); return m.out(.056, tiz=.32)
@parca
def ev():
    m = Mix(24, 6, .38, 'major', 196., .28, 1.6); A = '3:2 5:2 8:2 / 7:4 5:2 / 6:2 5:2 4:2 / 3:6 / 4:2 6:2 5:2 / 3:4 1:2 / 2:2 3:2 2:2 / 1:6'; B = '6:4 5:2 / 4:4 3:2 / 2:2 4:2 6:2 / 5:6 / 8:4 7:2 / 6:4 4:2 / 5:2 3:2 2:2 / 1:6'; a = [1, 5 - 7, 4 - 7, 1, 4 - 7, 1, 5 - 7, 1]; b = [4 - 7, 2, 2, 5 - 7, 6 - 7, 4 - 7, 5 - 7, 1]; pr = a + b + a; m.mel(A, 'piyano', 0, .6, 0, 1); m.mel(B, 'tel', 8, .66, -.1, 1); m.mel(A, 'piyano', 16, .46, .1, 1); m.mel(A, 'can', 16, .1, -.3, 1); m.cho(pr, 'tel', 0, .34, 0, .8, VALS); yatak(m, pr, 0, .26); return m.out(.068, tiz=.4)
@parca
def fener_ev():
    m = Mix(16, 8, 60 / 60 / 2, 'major', 329.63 / 2, .46, 3.4); A = '5:4 3:4 / 6:4 5:4 / 8:6 7:2 / 5:8 / 6:4 4:4 / 5:4 1:4 / 2:6 3:2 / 1:8'; B = '3:2 5:2 8:4 / 7:6 5:2 / 6:2 8:2 10:4 / 9:8 / 8:4 6:4 / 5:4 3:4 / 4:4 2:4 / 1:8'; pr = [1, 4 - 7, 6 - 7, 3 - 7, 4 - 7, 1, 5 - 7, 1, 1, 5 - 7, 6 - 7, 5 - 7, 4 - 7, 1, [2, 5 - 7], 1]; m.mel(BR([A, B]), 'can', 0, .3, 0, 1); m.cho(pr, 'piyano', 0, .3, 0, 1, YUM); yatak(m, pr, 0, .42); return m.out(.062, tiz=.4)
@parca
def gece_ev():
    m = Mix(16, 8, 60 / 54 / 2, 'kurdi', 146.83, .48, 3.6); A = '5:6 4:2 / 3:8 / 4:4 2:4 / 1:8 / 6:4 5:4 / 4:6 3:2 / 2:4 3:2 2:2 / 1:8'; pr = [1, 3, 7 - 7, 1, 6 - 7, 4, 7 - 7, 1]; m.mel(BR([A, A]), 'piyano', 0, .56, 0, 1); m.mel(A, 'nefes', 8, .26, .2, 1); m.cho(pr * 2, 'piyano', 0, .26, 0, 1, [(0, 0, .6, 3), (4, 2, .4, 3)]); yatak(m, pr * 2, 0, .46); return m.out(.062, tiz=.35)
@parca
def savas():
    m = Mix(24, 8, 60 / 102 / 2, 'minor', 293.66, .26, 1.8); A = '1:2 3:1 4:1 5:4 / 6:2 5:1 4:1 5:4 / 4:2 3:1 2:1 3:2 4:2 / 2:6 r:2 / 1:2 3:1 4:1 5:4 / 8:2 7:1 6:1 5:4 / 4:2 5:1 4:1 3:2 2:2 / 1:6 r:2'; B = '8:4 7:2 5:2 / 6:6 5:2 / 4:4 6:2 4:2 / 5:6 r:2 / 6:4 5:2 4:2 / 5:4 3:4 / 4:3 3:1 2:2 0:2 / 1:6 r:2'; a = [1, 6 - 7, 4 - 7, 7 - 7, 1, 3 - 7, [4 - 7, 5 - 7], 1]; b = [1, 4 - 7, 4 - 7, 3 - 7, 4 - 7, 1, [4 - 7, 7 - 7], 1]; pr = a + b + a
    m.mel(A, 'kanun', 0, .42, -.12, 0); m.mel(B, 'nefes', 8, .58, .12, 0); m.mel(A, 'kanun', 16, .34, -.15, 0); m.mel(A, 'nefes', 16, .36, .2, 0); m.cho(pr, 'tel', 0, .36, 0, .7, SU); m.cho(pr, 'yayli', 0, .38, -1); m.mel(' / '.join(' '.join(f'{x}:{3 if len(c) < 2 else 2} {x}:{1 if len(c) < 2 else 2}' + (f' {x + 4}:2 {x}:2' if len(c) < 2 else '') for x in c) for c in [c if isinstance(c, list) else [c] for c in pr]), 'bas', 0, .44, 0, -2, .08); m.dr('D..kT.k.|D.k.T..k', 0, 12, .24, 0, .5); m.dr('s.s.s.s.', 8, 16, .22, .4); return m.out(.095, tiz=.8)
@parca
def boss():
    m = Mix(24, 8, 60 / 104 / 2, 'kurdi', 293.66, .3, 2.2); A = '5:4 6:2 5:2 / 4:3 3:1 4:4 / 3:2 4:2 5:2 3:2 / 2:6 r:2 / 5:4 8:2 7:2 / 6:3 5:1 4:4 / 3:2 2:2 1:2 2:2 / 1:6 r:2'; B = '8:4 9:2 8:2 / 7:4 5:4 / 6:4 8:2 6:2 / 5:8 / 6:2 5:2 4:2 6:2 / 5:4 3:4 / 4:2 3:2 2:2 0:2 / 1:8'; a = [1, 4 - 7, 6 - 7, 7 - 7, 3 - 7, 4 - 7, 2, 1]; b = [1, 3 - 7, 6 - 7, 1, 4 - 7, 1, 7 - 7, 1]; pr = a + b + a
    m.mel(A, 'kemence', 0, .3, .12, 0); m.mel(B, 'koro', 8, .5, 0, 0); m.mel(B, 'kanun', 8, .26, -.2, 0); m.mel(A, 'kemence', 16, .24, .15, 0); m.mel(A, 'kanun', 16, .3, -.15, 0); m.cho(pr, 'tel', 0, .38, 0, .7, SU); m.cho(pr, 'yayli', 0, .46, -1); m.mel(' / '.join(f'{c}:2 {c}:1 {c}:1 {c}:2 {c + 4}:2' for c in pr), 'bas', 0, .5, 0, -2, .08); m.dr('D..kT.k.|D.k.T.kk', 0, 12, .3, 0, .5); m.dr('V.......', 0, 24, .32, 0, .7); m.dr('s.s.s.ss', 8, 16, .22, .4); return m.out(.102, tiz=.8)
@parca
def final():
    m = Mix(28, 8, 60 / 106 / 2, 'minor', 293.66, .32, 2.4); g = [1, 6 - 7, 4 - 7, 5 - 7]; pr = g + CA + CA2 + CB + CB2 + g * 2; m.cho(pr, 'piyano', 0, .36, 0, .8, SU); m.cho(pr, 'yayli', 0, .48, -1); m.mel(BR([A1, A2]), 'nefes', 4, .5, .1, 0); m.mel(BR([B1, B2]), 'kemence', 12, .26, .12, 0); m.mel(BR([B1, B2]), 'nefes', 12, .34, .2, 0); m.cho(CB + CB2, 'koro', 12, .34, 0); m.mel('5:4 4:2 3:2 / 6:4 5:4 / 4:3 3:1 2:4 / 2:8 / 5:4 8:2 7:2 / 6:4 8:4 / 4:2 6:2 8:4 / 7:8', 'koro', 20, .42, 0, 0)
    m.mel(' / '.join(f'{c}:2 {c}:1 {c}:1 {c}:2 {c + 4}:2' for c in [c if not isinstance(c, list) else c[0] for c in pr]), 'bas', 0, .5, 0, -2, .08); m.dr('D..kT.k.|D.k.T.kk', 4, 12, .3, 0, .5); m.dr('V.......', 0, 28, .34, 0, .7); m.dr('s.s.s.ss', 12, 16, .22, .4); return m.out(.106, tiz=.8)
@parca
def gerilim():
    m = Mix(8, 8, 60 / 56 / 2, 'kurdi', 110., .55, 3.8); m.cho([1, 1, 2, 2, 1, 1, 4, 2], 'yayli', 0, .6, 0, 1, None, .4, 0); m.mel('8:8 / 9:8 / 8:8 / 7:4 6:4 / 5:8 / 6:8 / 5:4 4:4 / 2:8', 'koro', 0, .4, 0, 1); m.dr('B.......', 0, 8, .4, 0, .9); m.mel('1:8 / 1:8 / 2:8 / 2:8 / 1:8 / 1:8 / 4:8 / 2:8', 'bas', 0, .6, 0, -1, .3); return m.out(.075, tiz=.6)
# ---------- tek seferlik ezgiler ----------
# ---- yöre ezgileri: her şehrin oyununa eşlik eden kısa döngüler (tümü özgün beste). Vuruşlar poz.js'teki adımlara uyar ----
def klar(f, d, v=1, v0=None): y = zurna(f, d, v, v0); n = len(y); X = np.fft.rfft(y); q = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(X / (1 + (q / 1900) ** 4), n) * 1.25
def kasik(v=1): t = T(.07); return (np.sin(PI2 * 1650 * t) * np.exp(-t * 85) + np.sin(PI2 * 2480 * t) * np.exp(-t * 110) * .6 + band(noise(len(t), 23), 1500, 6000) * np.exp(-t * 120) * .4) * v * .6
def nakkare(v=1): t = T(.2); return (np.sin(PI2 * 210 * t) * np.exp(-t * 26) + band(noise(len(t), 29), 500, 3000) * np.exp(-t * 60) * .4) * v * .6
INS['klar'] = klar; SLIDE.add('klar'); DR['c'] = kasik; DR['n'] = nakkare
@parca
def y_koy():  # halay
    m = Mix(8, 8, .3021, 'huseyni', 220., .2, 1.4); A = '5:1 5:1 6:1 5:1 4:2 3:1 4:1 / 5:2 4:1 3:1 2:2 1:2 / 3:1 3:1 4:1 3:1 2:2 1:1 2:1 / 3:1 2:1 1:2 1:4'; B = '8:2 7:1 6:1 7:2 6:1 5:1 / 6:1 5:1 4:1 5:1 6:2 5:2 / 4:1 5:1 4:1 3:1 2:2 3:1 4:1 / 3:1 2:1 1:2 1:4'
    m.mel(A, 'zurna', 0, .42, .1, 1, orn=.5); m.mel(B, 'zurna', 4, .42, .1, 1, orn=.5); m.mel(KOK([1] * 8, 8), 'zurna', 0, .1, -.3, 0); m.mel(A, 'saz', 0, .3, -.2, 0); m.mel(B, 'saz', 4, .3, -.2, 0); m.dr('V..kV.k.' * 7 + 'V.kkV.V.', 0, 1, .62); m.dr('..k...k.', 0, 8, .3, .3); return m.out(.085, tiz=.35)
@parca
def y_ova():  # karşılama 9/8 (2+2+2+3)
    m = Mix(8, 9, .2618, 'major', 220., .24, 1.6); A = '5:2 6:1 5:1 3:2 4:1 3:1 2:1 / 3:2 4:1 3:1 1:2 2:1 1:1 0:1 / 2:2 3:1 4:1 5:2 4:1 3:1 2:1 / 3:2 2:2 1:2 1:3'; B = '8:2 8:1 7:1 6:2 7:1 6:1 5:1 / 6:2 6:1 5:1 4:2 5:1 4:1 3:1 / 4:2 3:1 4:1 5:2 4:1 3:1 2:1 / 3:2 2:2 1:2 1:3'; pr = [1, 1, 5 - 7, 1, 4 - 7, 4 - 7, 5 - 7, 1]
    m.mel(A, 'klar', 0, .4, .1, 1, orn=.35); m.mel(B, 'klar', 4, .4, .1, 1, orn=.35); m.cho(pr, 'kanun', 0, .2, 0, 1, [(1, 1, .5), (3, 2, .5), (5, 1, .5), (7, 2, .5), (8, 3, .45)]); m.mel(BR([f'{c}:2 {c}:2 {c + 4}:2 {c}:3' for c in pr]), 'bas', 0, .5, 0, -2); m.dr('V.k.V.k.kD.T.D.T.k' [:9] + 'V.k.V.kkk', 0, 4, .5); m.dr('..T...T.T', 0, 8, .3, .25); return m.out(.082, tiz=.35)
@parca
def y_teras():  # ağır zeybek 9/4
    m = Mix(4, 18, .25865, 'huseyni', 196., .34, 2.2); A = '5:4 6:2 5:2 4:2 3:2 4:2 5:4 / 8:4 7:2 6:2 5:4 4:2 5:4 / 6:3 5:1 4:2 3:2 4:4 3:2 2:4 / 3:2 2:2 1:4 0:2 1:8'
    m.mel(A, 'zurna', 0, .34, .1, 1, orn=.6); m.mel(A, 'saz', 0, .42, -.2, 0, trem=2); m.mel(KOK([1, 1, 4 - 7, 1], 18), 'bas', 0, .4, 0, -1); m.dr('V...V...k.V...V.kk' + 'V...V...k.V.V.V.k.', 0, 2, .62); m.dr('....k.....k.....k.', 0, 4, .3, .3); return m.out(.082, tiz=.35)
@parca
def y_vadi():  # kaşık havası
    m = Mix(6, 8, .357, 'miks', 220., .22, 1.5); A = '1:1 3:1 5:1 5:1 6:1 5:1 4:1 3:1 / 4:1 4:1 5:1 4:1 3:2 2:1 1:1 / 2:1 3:1 4:1 5:1 4:1 3:1 2:2 / 1:1 3:1 5:1 7:1 6:1 5:1 4:1 3:1 / 4:1 5:1 6:1 5:1 4:1 3:1 2:1 3:1 / 4:1 2:1 1:2 1:4'
    m.mel(A, 'saz', 0, .62, -.1, 0, trem=0, orn=.3); m.mel(A, 'saz', 0, .26, .25, 1); m.mel(A, 'nefes', 0, .16, .3, 1); m.mel(KOK([1, 4 - 7, 5 - 7, 1, 4 - 7, 1], 8), 'bas', 0, .42, 0, -1, trem=1); m.dr('c.cccc.cc.cccccc', 0, 6, .36, .2, .25, 2); m.dr('D..TD.T.', 0, 6, .42); return m.out(.082, tiz=.35)
@parca
def y_magara():  # reyhani
    m = Mix(6, 8, .33, 'hicaz', 196., .4, 2.8); A = '5:3 4:1 3:2 4:1 5:1 / 6:2 5:1 4:1 3:3 2:1 / 3:2 4:1 3:1 2:2 1:2 / 1:1 2:1 3:1 4:1 5:4 / 8:2 7:1 6:1 5:2 4:1 3:1 / 4:1 3:1 2:2 1:4'
    m.mel(A, 'kanun', 0, .52, -.15, 0, trem=2, orn=.4); m.mel(A, 'ney', 0, .3, .2, 1); m.mel(KOK([1, 1, 7 - 7, 1, 4 - 7, 1], 8), 'yayli', 0, .16, 0, 0); m.mel(KOK([1, 1, 7 - 7, 1, 4 - 7, 1], 8), 'bas', 0, .36, 0, -1, trem=.5); m.dr('D.TkD.T.', 0, 6, .46); m.dr('z...z...', 0, 6, .4, .3); return m.out(.078, tiz=.4)
@parca
def y_doruk():  # bar
    m = Mix(8, 8, .3021, 'dorian', 196., .28, 2.); A = '1:4 3:2 4:2 / 5:6 4:2 / 3:2 4:2 5:2 3:2 / 2:6 r:2 / 5:4 6:2 5:2 / 4:3 3:1 2:4 / 3:2 2:2 1:2 0:2 / 1:8'
    m.mel(A, 'zurna', 0, .4, .1, 1, orn=.5); m.mel(KOK([1] * 8, 8), 'zurna', 0, .12, -.3, 0); m.dr('V...V.k.' * 3 + 'V.k.V.VV', 0, 2, .7); m.dr('..k...kk', 0, 8, .28, .3); return m.out(.085, tiz=.3)
@parca
def y_kale():  # mehter yürüyüşü
    m = Mix(8, 8, .25335, 'huseyni', 196., .3, 2.2); A = '1:2 1:1 2:1 3:2 3:2 / 5:2 4:1 3:1 4:2 3:2 / 2:2 2:1 3:1 4:2 3:1 2:1 / 1:4 5:2 5:2 / 8:2 7:1 6:1 5:2 5:2 / 6:2 5:1 4:1 5:4 / 4:2 3:1 2:1 3:2 2:2 / 1:4 1:4'
    m.mel(A, 'zurna', 0, .32, .15, 1); m.mel(A, 'zurna', 0, .2, -.2, 0); m.mel(A, 'nefes', 0, .1, .3, 1); m.dr('V...V...' + 'V...V.V.', 0, 4, .72); m.dr('n.nnn.n.', 0, 8, .4, .25); m.dr('....z...', 0, 8, .9, -.3); m.dr('S.......' + '........' * 3, 0, 2, .16, -.3); return m.out(.086, tiz=.35)
@parca
def y_liman():  # horon 7/16 (2+2+3)
    m = Mix(24, 7, .0976, 'dorian', 293.66, .2, 1.3); A = '5:1 6:1 5:1 4:1 5:1 4:1 3:1 / 4:1 5:1 4:1 3:1 4:1 3:1 2:1 / 3:1 4:1 3:1 2:1 3:1 2:1 1:1 / 2:2 1:2 1:3'; B = '8:2 7:1 6:1 7:1 6:1 5:1 / 6:2 5:1 4:1 5:1 4:1 3:1 / 4:1 5:1 6:1 5:1 4:1 3:1 2:1 / 3:2 1:2 1:3'; C_ = '1:1 1:1 3:1 3:1 5:1 5:1 5:1 / 6:2 5:2 4:3 / 5:1 4:1 3:1 4:1 3:1 2:1 1:1 / 2:2 1:2 1:3'
    for k, x in enumerate([A, A, B, B, C_, A]): m.mel(x, 'kemence', k * 4, .5, .05, 0, leg=1.02, har=3 if k in (2, 3) else 0)
    m.mel(KOK([1] * 24, 7), 'kemence', 0, .1, -.2, -1); m.dr('V.k.V.k', 0, 24, .34); m.dr('....k.k', 0, 24, .26, .25); return m.out(.08, tiz=.3)
@parca
def y_orman():  # Karagöz perdesi: def, zil, neşeli nefesli
    m = Mix(8, 8, .25, 'major', 261.63, .2, 1.3); A = '5:1 r:1 5:1 6:1 5:1 3:1 1:2 / 2:1 r:1 2:1 3:1 4:2 r:2 / 6:1 r:1 6:1 5:1 4:1 2:1 7:2 / 8:1 5:1 3:1 5:1 1:2 r:2'; B = '3:1 4:1 5:2 8:1 7:1 6:2 / 4:1 5:1 6:2 5:1 4:1 3:2 / 2:1 3:1 4:1 5:1 6:1 7:1 8:1 9:1 / 8:2 5:2 1:2 r:2'
    m.mel(A, 'klar', 0, .3, .1, 0); m.mel(B, 'klar', 4, .3, .1, 0); m.mel(A, 'marimba', 0, .3, -.2, 1); m.mel(B, 'marimba', 4, .3, -.2, 1); m.mel(BR([f'{c}:2 {c + 4}:2 {c}:2 {c + 4}:2' for c in [1, 5 - 7, 4 - 7, 1, 1, 4 - 7, 5 - 7, 1]]), 'bas', 0, .46, 0, -1); m.dr('D.T.D.TT', 0, 8, .4); m.dr('..z...z.', 0, 8, .6, .3); return m.out(.08, tiz=.35)
@parca
def y_bozkir():  # semâ: ney ve kudüm
    m = Mix(6, 8, .58, 'huseyni', 146.83, .55, 4.2); A = '5:4 6:2 5:2 / 8:6 7:2 / 6:2 5:2 4:4 / 5:8 / 4:2 3:2 2:2 3:2 / 1:8'
    m.mel(A, 'ney', 0, .52, .1, 1, orn=.3); m.mel(KOK([1, 1, 4 - 7, 1, 7 - 7, 1], 8), 'ney', 0, .14, -.25, 0); m.mel(KOK([1, 1, 4 - 7, 1, 7 - 7, 1], 8), 'yayli', 0, .2, 0, 0); m.mel('r:6 5:1 4:1 / r:8 / r:6 3:1 2:1 / r:8 / r:16', 'tel', 0, .3, -.3, 1); m.dr('B...B.k.', 0, 6, .4, 0, .5); return m.out(.074, tiz=.42)
# ---- İkinci Kitap: uzak diyarların ezgileri (tümü özgün beste) ----
SC['lidya'] = [0, 200, 400, 600, 700, 900, 1100]
@functools.lru_cache(512)
def _tulum(f, d, dem):
    """tulum: sürekli hava, iki kamış bir arada (azıcık akortsuz), titretmesiz; dem = uzun tutulan ses"""
    t = T(d + (.5 if dem else .05)); y = np.zeros(len(t))
    for q, det in enumerate((1, 1.0035)):
        ph = PI2 * f * det * t + q * 1.7
        for k in range(1, 18):
            w = k * f
            if w > 6500: break
            y += (.3 + np.exp(-((w - 980) / 520) ** 2) + .35 * np.exp(-((w - 2300) / 650) ** 2)) / k ** .8 * np.sin(k * ph + k * .6)
    return np.tanh(y * .5) * (1 + .04 * np.sin(PI2 * 3.1 * t)) * (env(len(t), .35, .5) if dem else env(len(t), .014, .05)) * .4
def tulum(f, d, v=1): return _tulum(round(f, 2), round(d, 3), 0) * v
def dem(f, d, v=1): return _tulum(round(f, 2), round(d, 3), 1) * v
INS['tulum'] = tulum; INS['dem'] = dem
@parca
def ada():  # İmbat Adası: ağır, güneşli zeybek 9/8
    m = Mix(24, 9, .36, 'dorian', 196., .36, 2.6); KA = '5:3 4:1 3:2 2:1 1:2 / 4:4 3:2 4:1 2:2 / 3:3 2:1 1:2 0:1 2:2 / 1:6 r:3'; A = '5:3 4:1 3:2 4:1 5:2 / 8:4 7:2 6:1 5:2 / 4:3 5:1 6:2 5:1 4:2 / 5:6 r:3 / ' + KA
    B = '8:4 9:2 8:1 7:2 / 8:6 r:3 / 7:3 6:1 5:2 6:1 7:2 / 6:6 5:3 / 6:3 5:1 4:2 5:1 6:2 / 5:4 4:2 3:3 / 4:3 3:1 2:2 3:1 2:2 / 1:6 r:3'; a = [1, -3, 0, 1, 1, 0, -4, 1]; b = [1, -3, 0, -3, -3, 1, 0, 1]; pr = a + b + a
    m.mel(A, 'tel', 0, .72, -.1, 0, orn=.25); m.mel(B, 'nefes', 8, .52, .12, 0); m.mel(B, 'tel', 8, .2, -.3, -1); m.mel(A, 'klar', 16, .2, .15, 0, orn=.3); m.mel(A, 'tel', 16, .42, -.12, 0)
    m.cho(pr, 'arp', 0, .26, 0, .9, [(0, 0, .7, 2.4), (2, 1, .4, 2), (4, 2, .5, 2.2), (6, 3, .42, 1.4), (7, 1, .4, 2.2)]); yatak(m, pr, 0, .36); m.dr('B..k..k..', 8, 16, .16, 0, .6); return m.out(.08, tiz=.5)
@parca
def acikdeniz():  # yelken açık, ufuk geniş
    m = Mix(40, 6, .3, 'major', 261.63, .42, 3.); A = '5:3 3:3 / 5:4 6:2 / 8:6 / 7:3 6:3 / 5:3 3:3 / 4:4 3:2 / 2:6 / r:6'; A_ = '5:3 3:3 / 5:4 6:2 / 8:6 / 9:3 10:3 / 8:4 6:2 / 5:3 2:3 / 1:6 / r:6'; B = '10:4 9:2 / 8:6 / 9:4 8:2 / 6:6 / 8:4 6:2 / 5:6 / 6:3 5:3 / 2:6'; B_ = '10:4 9:2 / 8:6 / 9:4 11:2 / 10:6 / 8:3 6:3 / 5:3 3:3 / 2:4 0:2 / 1:6'
    a = [1, 1, -1, [-2, -3], 1, -3, -2, -2]; a_ = [1, 1, -1, [-2, 1], -3, -2, 1, 1]; pr = a + a_ + [-1, -1, -2, -3, -3, 1, -5, -2] + [-1, -1, -2, 1, -3, 1, -2, 1] + a_
    m.mel(BR([A, A_]), 'tel', 0, .66, -.1, 0); m.mel(A_, 'nefes', 8, .26, .2, 0); m.mel(BR([B, B_]), 'nefes', 16, .54, .1, 0); m.mel(B_, 'koro', 24, .16, 0, 0); m.mel(A_, 'piyano', 32, .56, -.05, 0); m.mel(A_, 'can', 32, .08, .35, 1)
    m.cho(pr, 'piyano', 0, .3, -1, 1, KAYIK); yatak(m, pr, 0, .42); return m.out(.078, tiz=.6)
@parca
def derin():  # Derin Şehir: damla, taş ve uzun yankı
    m = Mix(20, 8, .5, 'kurdi', 146.83, .62, 4.4); A = '1:6 2:2 / 3:4 2:4 / 1:3 2:1 4:2 3:2 / 2:6 r:2 / 5:6 4:2 / 3:4 4:4 / 2:3 3:1 2:2 0:2 / 1:6 r:2'; a = [1, -4, -1, 0, -4, [-1, -3], 0, 1]; b = [-1, 0, -4, 1]; pr = a + b + a
    m.mel(A, 'nefes', 0, .56, .12, 1); m.mel('8:4 6:4 / 7:4 9:4 / 7:3 6:1 5:4 / 5:8', 'koro', 8, .34, 0, 0); m.mel('r:4 6:4 / r:4 4:4 / r:4 7:4 / r:4 8:4', 'can', 8, .16, .3, 1); m.mel(A, 'piyano', 12, .58, -.08, 1); m.mel(A, 'nefes', 12, .2, .25, 1)
    for i, (d, b_) in enumerate([(5, 1.5), (8, 3.75), (4, 5.5), (7, 9.25), (5, 11.5), (8, 13.75), (3, 16.5), (5, 18.25)]): [m.put(marimba(m.f(d, 1), .3), (b_ * 8 + q * 1.5) * m.st, .3 * .5 ** q, (-.5, .5)[(i + q) % 2], 1.2) for q in range(3)]
    m.cho(pr, 'arp', 0, .24, 0, 1, [(0, 0, .6, 3), (3, 2, .4, 3), (5, 4, .34, 3)]); yatak(m, pr, 0, .48); return m.out(.072, tiz=.45)
@parca
def yayla():  # Bulut Yaylası: demli tulum ve kemençe, ağır 7/8
    m = Mix(32, 7, .31, 'dorian', 220., .4, 2.8); A = '5:2 6:2 5:3 / 5:2 4:2 3:3 / 4:2 5:2 4:3 / 4:2 3:2 2:3 / 3:2 4:2 3:3 / 3:2 2:2 1:3 / 2:2 3:1 2:1 0:3 / 1:7'; B = '8:4 7:3 / 8:2 7:2 5:3 / 6:2 5:2 6:3 / 6:2 5:2 4:3 / 5:2 4:2 5:3 / 5:2 4:2 3:3 / 4:2 3:1 2:1 0:3 / 1:7'
    a = [1, 1, -3, 0, -4, 1, 0, 1]; b = [1, -4, -3, -3, 1, -4, 0, 1]; pr = a + a + b + a
    m.mel(A, 'kemence', 0, .3, .12, 0, har=-3); m.mel(A, 'tulum', 8, .3, -.12, 0); m.mel(A, 'tel', 8, .3, .25, 0); m.mel(B, 'nefes', 16, .52, .1, 0); m.mel(B, 'kemence', 16, .16, -.2, 0); m.mel(A, 'tel', 24, .6, -.1, 0); m.mel(A, 'tulum', 24, .13, .25, 0)
    m.mel(BR(['1:7'] * 32), 'dem', 0, .2, -.2, -1); m.mel(BR(['5:7'] * 32), 'dem', 0, .1, .25, -1); m.cho(pr, 'tel', 0, .28, 0, .9, [(0, 0, .7, 2), (2, 2, .42, 2), (4, 1, .5, 2), (5, 3, .36, 1.8)], .5, 0); m.cho(pr, 'yayli', 0, .3, -1, 1, None, .4, 0); m.mel(KOK(pr, 7), 'bas', 0, .28, 0, -2, .15); m.dr('B...k..', 8, 8, .12, 0, .6); return m.out(.078, tiz=.5)
@parca
def kaf():  # Kaf Dağı: çıngıraklı masal valsi
    m = Mix(36, 6, .33, 'lidya', 261.63, .5, 3.6); A = '5:4 4:2 / 5:4 8:2 / 7:4 5:2 / 6:6 / 5:4 3:2 / 4:4 2:2 / 3:4 5:2 / 2:6'; A_ = '5:4 4:2 / 5:4 8:2 / 7:4 9:2 / 10:6 / 9:4 8:2 / 7:4 5:2 / 4:3 3:1 2:2 / 1:6'; B = '8:6 / 10:4 9:2 / 7:6 / 9:4 8:2 / 6:6 / 8:4 7:2 / 5:4 6:2 / 4:6'
    a_ = [1, 1, -2, -1, -5, -4, -2, 1]; pr = [1, -5, 1, -5] + [1, 1, -4, -5, 1, -5, -1, -2] + a_ + [-1, -1, -2, -2, -5, -1, 1, -5] + a_
    m.mel(BR([A, A_]), 'can', 4, .26, -.12, 0); m.mel(BR([A, A_]), 'arp', 4, .3, .15, 0); m.mel(B, 'nefes', 20, .5, .12, 0); m.mel(A_, 'nefes', 28, .34, .2, 0); m.mel(A_, 'can', 28, .2, -.15, 0); m.mel('5:6 / 4:6 / 5:6 / 6:6', 'can', 0, .14, .3, 1)
    m.cho(pr, 'arp', 0, .32, 0, 1, [(0, 0, .6, 3), (1, 2, .3, 2.6), (2, 3, .4, 2.6), (3, 4, .34, 2.4), (4, 3, .34, 2.2), (5, 2, .28, 2)]); m.cho(a_ + [-1, -1, -2, -2, -5, -1, 1, -5] + a_, 'koro', 12, .13, 0); yatak(m, pr, 0, .4); return m.out(.074, tiz=.7)
@parca
def ani():  # anılar: baş ezginin müzik kutusunda, majör gülümseyen hâli
    m = Mix(16, 8, 60 / 58 / 2, 'major', 233.08, .46, 3.2); pr = [1, 1, -1, -2, 1, -4, -3, 1, -1, 1, -5, 1, -3, -3, -2, 1]
    m.mel(BR([A1, A2]), 'can', 0, .32, -.1, 1); m.mel(BR([A1, A2]), 'piyano', 0, .22, .1, 1); m.mel(BR([B1, B2]), 'nefes', 8, .46, .12, 0); m.mel(BR([B1, B2]), 'can', 8, .1, -.25, 1); m.cho(pr, 'piyano', 0, .32, 0, 1, YUM); yatak(m, pr, 0, .42); return m.out(.066, tiz=.4)
@parca
def sinav():  # fener sınavı: gergin ama güzel
    m = Mix(16, 8, 60 / 80 / 2, 'minor', 246.94, .34, 2.4); A = '1:3 2:1 3:2 5:2 / 4:3 3:1 2:4 / 3:3 4:1 5:2 6:2 / 5:6 r:2 / 8:3 7:1 6:2 5:2 / 6:2 5:2 4:2 3:2 / 2:3 3:1 4:2 2:2 / 1:6 r:2'; B = '5:4 6:2 5:2 / 4:6 r:2 / 4:4 5:2 4:2 / 3:6 r:2 / 3:4 4:2 3:2 / 2:4 4:4 / 3:2 2:2 0:4 / 1:6 r:2'
    pr = [1, 0, -4, 1, -1, -3, 0, 1] + [-4, -3, 0, -4, -1, 0, -2, 1]; m.mel(A, 'nefes', 0, .5, .1, 0); m.mel(B, 'kemence', 8, .22, .12, 0); m.mel(B, 'piyano', 8, .4, -.1, 0); m.cho(pr, 'tel', 0, .38, 0, .8, SU); yatak(m, pr, 0, .5); m.dr('B...k.k.', 0, 16, .26, 0, .6); m.dr('..s...s.', 8, 8, .2, .4); return m.out(.085, tiz=.6)
@parca
def yaris():  # yarış ve oyunlar: kıvrak ama yormayan
    m = Mix(24, 8, 60 / 122 / 2, 'major', 293.66, .26, 1.8); A = '1:2 3:2 5:2 3:2 / 6:3 5:1 5:4 / 4:2 6:2 8:2 6:2 / 5:6 r:2 / 8:2 7:2 6:2 5:2 / 6:2 4:2 2:4 / 3:2 5:2 4:2 2:2 / 1:4 5:2 8:2'; B = '10:3 9:1 8:4 / 9:3 8:1 7:4 / 8:3 7:1 6:4 / 5:6 r:2 / 6:2 6:2 8:2 6:2 / 5:2 5:2 3:4 / 4:2 3:2 2:2 5:2 / 1:6 r:2'
    a = [1, 1, -3, 1, -1, -5, -2, 1]; pr = a + [-1, -2, -3, 1, -3, 1, -2, 1] + a; m.mel(A, 'kanun', 0, .5, -.12, 0); m.mel(B, 'klar', 8, .3, .12, 0); m.mel(B, 'kanun', 8, .2, -.25, 0); m.mel(A, 'kanun', 16, .42, -.12, 0); m.mel(A, 'nefes', 16, .34, .2, 0); m.cho(pr, 'tel', 0, .36, 0, .6, SU); m.cho(pr, 'yayli', 0, .28, -1)
    m.mel(' / '.join(f'{c}:3 {c}:1 {c + 4}:2 {c}:2' for c in pr), 'bas', 0, .42, 0, -2, .08); m.dr('D.c.T.c.', 0, 24, .3, 0, .4); m.dr('s.s.s.s.', 8, 16, .2, .4); return m.out(.088, tiz=.7)
@parca
def kitap2():  # Ak Sis: beyaz bir sessizliğin içinde baş ezginin yankısı
    m = Mix(20, 8, 60 / 60 / 2, 'minor', 220., .6, 4.4); g = [1, -1, -4, 0]; pr = g + CA + CA2 + CB + CB2
    m.mel(BR([A1, A2]), 'koro', 4, .4, 0, 0); m.mel(BR([A1, A2]), 'can', 4, .12, .3, 1); m.mel(BR([B1, B2]), 'nefes', 12, .5, .12, 0); m.mel(BR([B1, B2]), 'koro', 12, .16, -.1, 0); m.mel('8:3 7:5 / r:2 5:6 / 7:3 5:5 / r:2 4:2 2:4', 'can', 0, .2, -.2, 1)
    m.cho(pr, 'piyano', 0, .3, 0, 1, SU); yatak(m, pr, 0, .5); m.cho(pr, 'yayli', 0, .1, 1, 1.4); return m.out(.074, tiz=.6)
@parca
def unutus():  # son reis: kırgın bir yürek; gergin, ama en çok hüzünlü
    m = Mix(24, 8, 60 / 94 / 2, 'minor', 261.63, .36, 2.8); A = '5:6 3:2 / 4:6 2:2 / 3:4 4:2 3:2 / 2:6 r:2 / 8:6 7:2 / 7:4 6:2 5:2 / 4:3 3:1 2:2 0:2 / 1:6 r:2'; B = '10:4 9:2 8:2 / 9:6 r:2 / 8:4 7:2 6:2 / 7:6 r:2 / 6:4 5:2 4:2 / 5:4 3:4 / 4:2 3:2 2:4 / 1:8'
    a = [1, 0, -1, -2, -1, -4, 0, 1]; pr = a + [1, 0, -1, -4, -3, 1, 0, 1] + a; m.mel(A, 'kemence', 0, .32, .1, 0); m.mel(B, 'koro', 8, .5, 0, 0); m.mel(B, 'nefes', 8, .28, .2, 0); m.mel(A, 'nefes', 16, .5, .12, 0); m.mel(A, 'kemence', 16, .2, -.15, 0); m.mel(A, 'can', 16, .1, .3, 1); m.cho(pr, 'piyano', 0, .42, 0, .8, SU); m.cho(pr, 'yayli', 0, .52, -1)
    m.mel(' / '.join(f'{c}:3 {c}:1 {c}:2 {c + 4}:2' for c in pr), 'bas', 0, .5, 0, -2, .1); m.dr('V.....k.', 0, 24, .28, 0, .7); m.dr('D..k..T.', 8, 16, .24, 0, .5); m.dr('s.s.s.s.', 16, 8, .18, .4); return m.out(.1, tiz=.8)
def once(bars, st, sc, root, f, wet=.35, room=2.2, rms=.12): m = Mix(bars, 8, st, sc, root, wet, room); f(m); return m.out(rms)
@parca
def toren(): return once(6, .28, 'major', 220., lambda m: (m.cho([1, 4, 6, 5, 1], 'yayli', 0, .5, -1), m.cho([1, 4, 6, 5, 1], 'kanun', 0, .4, 0, 1, [(k * .5, [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1][k], .7) for k in range(16)]), m.mel('1:2 3:2 5:4 / 6:2 5:2 8:4 / 10:3 9:1 8:4 / 7:4 9:4 / 8:8', 'ney', 0, .8, .1, 0), m.mel('r:16 / 10:3 9:1 8:4 / 7:4 9:4 / 8:8', 'koro', 0, .5, 0, 0), m.dr('....V...', 1, 1, .5), m.dr('S.......', 2, 1, .6), m.dr('V.......', 2, 1, .8), m.dr('S...V...', 4, 1, .7)))
@parca
def zafer(): return once(5, .21, 'major', 293.66, lambda m: (m.mel('5:1 6:1 5:1 8:3 7:1 8:1 / 9:2 7:2 10:4 / 8:8', 'tel', 0, .8, -.1, 0), m.mel('5:1 6:1 5:1 8:3 7:1 8:1 / 9:2 7:2 10:4 / 8:8', 'nefes', 0, .5, .15, 0), m.cho([1, 5, 1], 'yayli', 0, .5, -1), m.cho([1, [5, 1], 1], 'kanun', 0, .4, 0, 1, [(0, 0), (1, 1), (2, 2), (3, 3)]), m.dr('B.......|B...B...|V.......', 0, 1, .4)), rms=.1)
@parca
def evrim(): return once(6, .2, 'major', 261.63, lambda m: (m.cho([1, 6 - 7, 4 - 7 + 0, 5 - 7], 'can', 0, .3, 1, 1, [(k * .5, [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1][k], .8) for k in range(16)]), m.cho([1, 6 - 7, 4, 5], 'yayli', 0, .5, -1), m.mel('r:16 / 4:2 6:2 8:4 / 9:4 11:4 / 12:8', 'ney', 0, .7, 0, 0), m.cho([None, None, None, None, 1], 'koro', 0, .6, 0), m.dr('S.......', 4, 1, .8), m.dr('V.......', 4, 1, .8)))
@parca
def bag_jingle(): return once(4, .19, 'major', 293.66, lambda m: (m.mel('1:1 3:1 5:1 8:1 7:1 5:1 6:2 / 5:1 6:1 8:1 9:1 10:4', 'can', 0, .6, 0, 1), m.mel('1:1 3:1 5:1 8:1 7:1 5:1 6:2 / 5:1 6:1 8:1 9:1 10:4', 'kanun', 0, .6, -.2, 0), m.cho([1, [4, 1]], 'yayli', 0, .5, -1), m.mel('r:12 5:4', 'ney', 0, .4, .2, 1)))
@parca
def vakit(): return once(3, .3, 'major', 293.66, lambda m: (m.cho([1, 4 - 7, 1], 'yayli', 0, .42, -1), m.cho([1, 4 - 7, 1], 'arp', 0, .34, 0, 1, [(k, [0, 1, 2, 3, 4, 3, 2, 1][k], .7) for k in range(8)]), m.mel('1:2 5:2 8:4 / 6:4 8:4 / 5:8', 'can', 0, .3, 0, 0)), rms=.07)
@parca
def bereket(): return once(5, .3, 'major', 261.63, lambda m: (m.cho([1, 6 - 7, 4 - 7, 5 - 7, 1], 'yayli', 0, .5, -1), m.cho([1, 6 - 7, 4 - 7, 5 - 7, 1], 'kanun', 0, .36, 0, 1, [(k * .5, [0, 1, 2, 3, 4, 5, 4, 3, 2, 3, 4, 5, 4, 3, 2, 1][k], .7) for k in range(16)]), m.mel('3:2 5:2 8:4 / 10:3 9:1 8:4 / 6:2 8:2 10:4 / 9:4 7:4 / 8:8', 'can', 0, .34, 0, 0), m.mel('r:16 / 6:2 8:2 10:4 / 9:4 7:4 / 8:8', 'koro', 0, .4, 0, 0)), rms=.1)
YENI = {'ada', 'acikdeniz', 'derin', 'yayla', 'kaf', 'ani', 'sinav', 'yaris', 'kitap2', 'unutus'}  # biraz daha sıkı paketlenir
ONCE = {'vakit', 'bereket', 'toren', 'zafer', 'evrim', 'bag_jingle'}
# ---------- efektler ----------
def ch(f0, f1, d, w='sin', c=1):
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** c; ph = PI2 * np.cumsum(f) / SR; return np.sin(ph) if w == 'sin' else np.tanh(3 * np.sin(ph)) if w == 'sq' else sum(np.sin(k * ph) / k for k in range(1, 8))
def E(y, a=.003, k=8): t = np.arange(len(y)) / SR; return y * np.exp(-t * k) * env(len(y), a, .03)
def nz(d, lo, hi, a=.003, k=8, s=1): return E(band(noise(int(d * SR), s), lo, hi), a, k)
def swp(d, f0, f1, q=.35, s=1):  # süzgeci kayan gürültü
    n = int(d * SR); x = noise(n, s); o = np.zeros(n); H = 1024; w = np.hanning(H * 2)
    for i in range(0, n - H * 2, H): f = f0 * (f1 / f0) ** (i / n); X = np.fft.rfft(x[i:i + H * 2]); fr = np.fft.rfftfreq(H * 2, 1 / SR) + 1; o[i:i + H * 2] += np.fft.irfft(X * np.exp(-(np.log(fr / f) / q) ** 2)) * w
    return o * 2.2
def mixs(*a):  # (ses, zaman, kazanç)
    n = max(int(t * SR) + len(y) for y, t, g in a); o = np.zeros(n)
    for y, t, g in a: i = int(t * SR); o[i:i + len(y)] += y * g
    return o
def nts(ins, fs, st, d=.2, g=1): return mixs(*[(INS[ins](f, d), i * st, g) for i, f in enumerate(fs)])
N = lambda k: 440 * 2 ** (k / 12)
def efektler():
    X = {}; X['tik'] = mixs((marimba(N(12), .1), 0, .55), (nz(.03, 2000, 8000, k=90), 0, .25)); X['hayir'] = nts('marimba', [N(-5), N(-9)], .09, .1, .7); X['geri'] = nts('marimba', [N(7), N(0)], .06, .1, .5); X['sira'] = nts('can', [N(7), N(12)], .07, .1, .3); X['menu'] = X['tik']
    X['at'] = swp(.32, 700, 3200) * env(int(.32 * SR), .05, .15) * .8; X['atil'] = swp(.38, 400, 2400) * env(int(.38 * SR), .06, .2); X['kes'] = mixs((swp(.22, 5200, 1500) * env(int(.22 * SR), .008, .16), 0, 1.2), (E(ch(2600, 900, .18), k=22), 0, .25)); X['dol'] = mixs((swp(.75, 300, 2600) * env(int(.75 * SR), .3, .12), 0, .7), (ch(180, 520, .75) * env(int(.75 * SR), .4, .1), 0, .25)); X['gurle'] = mixs((nz(1.6, 40, 260, .02, 2.2, 2), 0, 2.4), (E(ch(70, 34, 1.6), .01, 2.4), 0, .9)); X['nefes'] = mixs((swp(1.3, 250, 5200, .5) * env(int(1.3 * SR), .8, .25), 0, .9), (nts('koro', [N(-12), N(-5), N(0)], 0, 1.0), 0, .8), (ch(110, 660, 1.3, 'saw') * env(int(1.3 * SR), 1.0, .1), 0, .09))
    X['gel'] = mixs((nts('can', [N(0), N(4), N(7), N(12)], .055, .2), 0, .35), (swp(.4, 600, 4200) * env(int(.4 * SR), .1, .2), 0, .5)); X['vs'] = mixs((davul(1), 0, .9), (davul(1), .16, .9), (simbal(1, 1.4), .16, .6), (nts('zurna', [N(-5), N(2)], .16, .3), 0, .4)); X['cut'] = mixs((swp(.5, 300, 6000) * env(int(.5 * SR), .2, .2), 0, 1), (simbal(1, 1), .2, .5), (davul(1), .2, .6)); X['karsilas'] = mixs((nts('saz', [N(-5), N(-4), N(0), N(3), N(7)], .06, .3), 0, .7), (davul(1), 0, .7), (davul(1), .3, .8), (simbal(1, 1.2), .3, .5)); X['unlem'] = nts('can', [N(12), N(19)], .06, .15, .5); X['selam'] = nts('marimba', [N(7), N(11), N(14)], .055, .15, .5)
    X['vurus'] = mixs((dum(1, 120, .25), 0, 1), (nz(.16, 500, 4500, k=26), 0, 1.0)); X['guclu'] = mixs((davul(1), 0, 1), (nz(.35, 300, 6000, k=12), 0, 1.3), (E(ch(900, 140, .3, 'sq'), k=12), 0, .22)); X['zayif'] = mixs((dum(1, 150, .16), 0, .6), (nz(.08, 300, 1600, k=40), 0, .5)); X['kritik'] = mixs((nts('can', [N(19), N(24)], .04, .1), 0, .5), (nz(.25, 2500, 12000, k=14), 0, .8)); X['kusursuz'] = mixs((nts('can', [N(12), N(16), N(19), N(24)], .035, .2), 0, .42)); X['iyi'] = nts('can', [N(12), N(16)], .045, .15, .38); X['kacti'] = E(ch(300, 170, .16), k=14) * .4
    X['sifa'] = mixs((nts('can', [N(3), N(7), N(10), N(15), N(19)], .08, .3), 0, .36), (nts('ney', [N(3)], 0, .5), 0, .25)); X['can'] = nts('can', [N(7), N(12), N(16)], .06, .2, .34); X['kalkan'] = mixs((can(N(-5), .4), 0, .5), (E(ch(300, 620, .4), .05, 5), 0, .3)); X['guc'] = mixs((ch(160, 640, .5, 'saw') * env(int(.5 * SR), .2, .15), 0, .16), (nts('marimba', [N(0), N(5), N(9), N(12)], .07, .1), 0, .5)); X['lanet'] = mixs((ch(420, 120, .6, 'saw') * env(int(.6 * SR), .02, .3), 0, .16), (nts('koro', [N(-12), N(-11)], 0, .4), 0, .6)); X['art'] = nts('marimba', [N(4), N(7), N(12)], .06, .1, .55); X['dus'] = nts('marimba', [N(7), N(3), N(-2)], .07, .1, .5); X['durum'] = mixs((E(ch(500, 250, .35) * (1 + .5 * np.sin(PI2 * 22 * T(.35))), .01, 6), 0, .4)); X['isik'] = nts('can', [N(14), N(19)], .05, .1, .3)
    X['bayil'] = mixs((E(ch(420, 90, .6, 'saw'), .01, 4), 0, .16), (dum(1, 70, .5), .4, .8)); X['seviye'] = mixs((nts('kanun', [N(0), N(4), N(7), N(12), N(16)], .07, .3), 0, .5), (nts('can', [N(12), N(16), N(19)], .07, .3), .28, .35)); X['xp'] = E(ch(500, 1500, .4), .05, 3) * .18; X['ye'] = mixs(*[(nz(.09, 900, 5000, .004, 45, q), q * .13, .8) for q in range(3)]); X['kac'] = mixs(*[(nz(.07, 300, 2200, .004, 40, q), q * .085, .7) for q in range(5)]); X['fener'] = mixs((nz(.7, 300, 3500, .05, 5), 0, .7), (nts('can', [N(0), N(7), N(12), N(16)], .09, .4), .12, .4)); X['fener_son'] = mixs((swp(.9, 3200, 160) * env(int(.9 * SR), .02, .5), 0, 1), (E(ch(330, 70, 1), .01, 3), 0, .4)); X['isilti'] = nts('can', [N(19), N(24), N(28), N(31), N(36)], .06, .2, .24); X['kalp'] = mixs((dum(1, 62, .3), 0, 1), (dum(1, 56, .3), .17, .75)); X['kop'] = mixs((E(ch(1400, 200, .22), k=14), 0, .4), (nz(.25, 1500, 9000, k=16), 0, .7))
    X['s_koz'] = mixs((nz(.7, 150, 2600, .02, 5), 0, 1.5), (swp(.5, 2600, 500) * env(int(.5 * SR), .01, .3), 0, .5)); X['s_su'] = mixs((swp(.6, 500, 2300, .5, 3) * env(int(.6 * SR), .05, .3), 0, .9), *[(E(ch(500 + q * 130, 1200 + q * 150, .1), k=24), .05 + q * .07, .3) for q in range(5)]); X['s_yaprak'] = mixs(*[(nz(.13, 2500, 10000, .02, 24, q), q * .055, .7) for q in range(7)]); X['s_tas'] = mixs((davul(1), 0, .8), *[(nz(.12, 200, 1800, .002, 26, q), q * .07, 1.0) for q in range(5)]); X['s_yel'] = swp(.8, 500, 2200, .4, 5) * env(int(.8 * SR), .25, .4) * 1.1; t = T(.55); X['s_simsek'] = mixs((band(noise(len(t), 9) * (np.sin(PI2 * 47 * t) > .2), 900, 12000) * np.exp(-t * 7), 0, 1.0), (E(ch(1800, 90, .3, 'sq'), k=12), 0, .2), (nz(.7, 40, 300, .02, 5), .05, 1.4)); X['s_buz'] = mixs((nts('can', [N(24), N(31), N(27), N(36), N(34)], .045, .1), 0, .32), (nz(.3, 4000, 14000, k=14), 0, .5)); X['s_golge'] = mixs((ch(150, 70, .7, 'saw') * env(int(.7 * SR), .12, .3), 0, .22), (swp(.7, 1800, 200, .5) * env(int(.7 * SR), .2, .3), 0, .7)); hu = lambda f, d, k: np.sin(PI2 * np.cumsum(f * (1 + .035 * np.sin(PI2 * 6.2 * T(d)) + k * np.sin(np.pi * T(d) / d))) / SR) * env(int(d * SR), .16, .34); X['s_hayalet'] = mixs((hu(520, .85, .28), 0, .3), (hu(784, .7, .22), .1, .14), (swp(.8, 700, 1900, .6, 33) * env(int(.8 * SR), .2, .35), 0, .5), (nts('can', [N(15), N(14), N(10)], .09, .3), .3, .2)); X['s_isik'] = mixs((nts('can', [N(12), N(19), N(24), N(28)], .05, .3), 0, .3), (nts('koro', [N(0), N(7)], 0, .4), 0, .6))
    X['kapi'] = mixs((E(ch(210, 330, .34, 'saw') * (1 + .8 * np.sin(PI2 * 31 * T(.34))), .05, 3), 0, .07), (nz(.05, 700, 3200, k=70), 0, .5), (dum(1, 150, .14), .3, .55), (nz(.06, 300, 2200, k=60), .3, .7), (nts('can', [N(12), N(16)], .09, .3), .16, .22)); X['sicra'] = mixs((swp(.42, 900, 3000, .6, 6) * env(int(.42 * SR), .01, .3), 0, 1.), *[(E(ch(380 + q * 90, 900 + q * 140, .09), k=26), .04 + q * .055, .34) for q in range(6)]); X['mantar'] = mixs((E(ch(260, 620, .11), k=20), 0, .7), (E(ch(520, 980, .07), k=30), .07, .35)); X['dalis'] = mixs((E(ch(640, 170, .26), k=11), 0, .8), (swp(.3, 1500, 500, .6, 4) * env(int(.3 * SR), .01, .2), .02, .8)); X['makara'] = mixs(*[(nz(.02, 1800, 7000, .001, 160, q), q * .034, .6) for q in range(5)])
    X['adim'] = nz(.09, 250, 1500, .006, 42) * .55; X['adim_kar'] = nz(.13, 700, 4200, .02, 26) * .5; X['adim_tahta'] = mixs((dum(1, 170, .1), 0, .4), (nz(.05, 600, 2500, k=60), 0, .4)); X['konus'] = mixs((E(ch(430, 520, .055, 'saw'), .008, 16), 0, .13)); X['sandik'] = mixs((nz(.3, 200, 900, .05, 8), 0, .8), (nts('kanun', [N(0), N(4), N(7), N(11), N(12)], .07, .4), .25, .6)); X['hazine'] = nts('kanun', [N(5), N(9), N(12), N(17)], .08, .4, .6); X['esya'] = nts('can', [N(12), N(17)], .07, .2, .35); X['para'] = mixs((can(N(27), .1), 0, .25), (can(N(31), .1), .06, .25)); X['boncuk'] = nts('can', [N(16), N(23), N(28)], .06, .2, .35); X['gorev'] = mixs((nts('kanun', [N(0), N(7), N(12), N(16)], .09, .5), 0, .6), (nts('ney', [N(12)], 0, .5), .27, .3)); X['yel'] = swp(1.6, 300, 1400, .5, 8) * env(int(1.6 * SR), .5, .7); X['dinlen'] = nts('can', [N(12), N(7), N(4), N(0)], .22, .5, .35)
    X['su'] = mixs((swp(.8, 1500, 2600, .6, 11) * env(int(.8 * SR), .06, .35), 0, .6), *[(E(ch(520 + (q * 173) % 700, 900 + (q * 211) % 900, .08), k=28), .03 + q * .07, .3) for q in range(10)]); X['hali'] = mixs((nz(.42, 220, 1500, .14, 7, 21), 0, .8), (dum(.5, 90, .2), .16, .3)); X['kumas'] = nz(.34, 900, 4200, .12, 9, 22) * .6; X['makas'] = mixs((nz(.05, 3800, 11000, .01, 60, 31), 0, .7), (nz(.07, 2600, 9000, .006, 50, 32), .09, 1.), (nts('can', [N(31)], 0, .04), .1, .1)); X['dem'] = mixs((nts('can', [N(3), N(10)], .12, .9), 0, .26), (nts('koro', [N(-9)], 0, .9), 0, .22))
    # İkinci Kitap: binek, toplama, yemek, yetenekler, yarış, görev, anı
    tok = lambda f, d=.12: mixs((E(np.sin(PI2 * f * T(d)), .001, 42), 0, 1), (E(np.sin(PI2 * f * 2.4 * T(d)), .001, 70), 0, .4), (nz(.04, 600, 3000, .001, 90), 0, .5)); tas_ = lambda q, d=.12: nz(d, 250, 2200, .002, 28, q)
    X['nal'] = mixs((tok(430), 0, .8), (tok(360), .085, .55)); X['kurek'] = mixs((swp(.5, 500, 1700, .5, 41) * env(int(.5 * SR), .1, .28), .06, .9), (E(ch(190, 260, .2, 'saw'), .03, 9), 0, .08), *[(E(ch(560 + q * 120, 980 + q * 140, .08), k=30), .22 + q * .06, .24) for q in range(4)])
    X['binis'] = mixs((nz(.24, 500, 3200, .05, 13, 42), 0, .7), (dum(.6, 120, .2), .14, .6), (nts('kanun', [N(0), N(4), N(7), N(12)], .06, .3), .16, .5)); X['topla'] = mixs((nz(.12, 2200, 9000, .01, 30, 43), 0, .7), (nts('marimba', [N(7), N(12), N(16)], .055, .1), .05, .6))
    X['pisir'] = mixs(*[(E(ch(240 + (q * 97) % 200, 420 + (q * 131) % 260, .1), .01, 26), .04 + q * .085 + (q % 3) * .02, .5) for q in range(9)], (nz(.9, 1800, 7000, .2, 3, 44), 0, .25), (nts('can', [N(12), N(19)], .08, .3), .82, .3)); X['kir'] = mixs((davul(1), 0, .9), (nz(.3, 300, 5000, .001, 14, 45), 0, 1.3), *[(tas_(50 + q), .1 + q * .075, .9 - q * .1) for q in range(7)])
    X['alev'] = mixs((swp(.75, 350, 2300, .6, 46) * env(int(.75 * SR), .07, .45), 0, 1.), *[(nz(.03, 1500, 7000, .001, 110, 60 + q), .12 + q * .073, .5) for q in range(7)]); X['ruzgar_es'] = swp(1.2, 420, 1900, .4, 47) * env(int(1.2 * SR), .4, .6); X['cark'] = mixs((nz(1.5, 60, 420, .15, 1.2, 48) * (1 + .7 * np.sin(PI2 * 9 * T(1.5))), 0, 1.6), *[(tas_(70 + q, .1), q * .22, .8) for q in range(6)], (davul(1), 1.4, .9), (nz(.3, 200, 1500, .002, 12, 49), 1.4, 1.))
    X['geri3'] = mixs((marimba(N(0), .1), 0, .8), (tek(1), 0, .4)); X['basla'] = mixs((nts('kanun', [N(12)], 0, .7), 0, .6), (marimba(N(12), .1), 0, .7), (nts('can', [N(12), N(19)], .05, .5), 0, .3), (davul(.8), 0, .6)); X['bitis'] = mixs((nts('kanun', [N(0), N(4), N(7)], .1, .3), 0, .55), (nts('kanun', [N(12)], 0, .9), .3, .6), (nts('can', [N(16), N(19), N(24)], .06, .5), .34, .3), (davul(.8), .3, .6))
    X['gorev_adim'] = nts('can', [N(7), N(9), N(12)], .075, .2, .36); X['gorev_bitti'] = mixs((nts('kanun', [N(3), N(7), N(10), N(15)], .09, .5), 0, .5), (nts('can', [N(15), N(19), N(22), N(27)], .07, .6), .34, .3), (nts('koro', [N(3), N(10)], 0, .8), .3, .16)); X['iz'] = mixs((nz(.16, 900, 5000, .03, 22, 51), 0, .5), (nz(.16, 900, 5000, .03, 22, 52), .19, .4), (nts('can', [N(19), N(14)], .16, .3), .08, .2))
    X['ani_ac'] = mixs((swp(1.3, 900, 3600, .5, 53) * env(int(1.3 * SR), .6, .5), 0, .35), (nts('can', [N(k) for k in (12, 16, 19, 23, 24, 28)], .13, .7), .1, .26), (nts('koro', [N(0), N(7)], 0, 1), .2, .2))
    for i, k in enumerate((0, 4, 7, 12)): X[f'nota{i}'] = mixs((can(N(k), 1.6), 0, .7), (nts('koro', [N(k)], 0, 1), 0, .3))
    # yaren sesleri: biçimleyicili kısa mırıltılar
    for q, (pts, fm) in enumerate([([(0, 330), (.08, 560), (.3, 420)], (700, 1500)), ([(0, 520), (.1, 380), (.2, 620), (.34, 500)], (900, 2100)), ([(0, 260), (.15, 300), (.42, 180)], (550, 1100)), ([(0, 700), (.07, 980), (.14, 760), (.26, 1100)], (1400, 2800)), ([(0, 240), (.1, 420), (.24, 300), (.36, 460), (.5, 260)], (650, 1700)), ([(0, 420), (.22, 640), (.4, 340)], (800, 1300))]):
        d = pts[-1][0] + .08; t = T(d); f = np.interp(t, [p[0] for p in pts], [p[1] for p in pts]) * (1 + .02 * np.sin(PI2 * 27 * t)); ph = np.cumsum(f) / SR; y = 0
        for k in range(1, 14): w = k * f; y = y + (np.exp(-((w - fm[0]) / 330) ** 2) + .7 * np.exp(-((w - fm[1]) / 480) ** 2) + .16) * np.sin(PI2 * k * ph) / k ** .35
        X[f'ses{q + 1}'] = (y * .5 + band(noise(len(t), q), 800, 5000) * .06) * env(len(t), .02, .09) * .8
    pos, o = {}, []; at = 0
    for k, y in X.items():
        pk = np.abs(y).max(); du = np.nonzero(np.abs(y) > pk * .004)[0][-1] + 1; y = y[:du] * env(du, .0001, .06); y = np.concatenate([y, np.zeros(int(.02 * SR))]); lim = {'adim': .22, 'adim_kar': .25, 'adim_tahta': .28, 'konus': .16, 'tik': .4, 'xp': .2, 'sira': .3, 'hali': .26, 'kumas': .2, 'makas': .3, 'dem': .3, 'su': .5, 'nal': .2, 'kurek': .4, 'topla': .42, 'geri3': .5, 'iz': .35, 'ruzgar_es': .5, 'pisir': .45, 'gorev_adim': .5, 'ani_ac': .5, 'binis': .55}.get(k, .75); y = np.tanh(y / pk * 1.1) / .8 * lim; e = int(.09 * SR); wt = np.zeros(e); pos[k] = [round(at / SR, 4), round(len(y) / SR, 4)]; o += [y, wt]; at += len(y) + e
    y = np.concatenate(o); return np.stack([y, y]), pos
def ortam(k):
    n = 14 * SR; R = np.random.default_rng(5); t = np.arange(n) / SR; f = np.fft.rfftfreq(n, 1 / SR) + 1
    def bed(lo, hi, sd): X = np.fft.rfft(noise(n, sd)); return np.fft.irfft(X / (1 + (lo / f) ** 4) / (1 + (f / hi) ** 4), n)
    lf = lambda c, p=0: .5 + .5 * np.sin(PI2 * c * t / 14 + p)
    if k in ('ruzgar', 'tipi'): c = 700 if k == 'ruzgar' else 1300; s = [bed(120, c, q) * (.35 + .65 * lf(2, q) * lf(3, q * 2)) + bed(c * .8, c * 2, q + 5) * lf(3, 1 + q) * lf(5) * .5 for q in (1, 2)]
    elif k == 'dalga_ses': s = [bed(200, 1500, q) * (.18 + lf(3, .4 * q) ** 3) + bed(2500, 8000, q + 4) * lf(3, .4 * q - .5) ** 6 * .5 for q in (1, 2)]
    elif k == 'damla':
        s = [bed(60, 260, q) * .35 for q in (1, 2)]
        for q in range(16): i = int(R.random() * (n - SR)); fr = 700 + R.random() * 1500; y = E(ch(fr, fr * 1.5, .22), .002, 22); g = .5 + R.random(); p = R.random(); [np.add.at(s[c], (np.arange(len(y)) + i + int(e * .23 * SR)) % n, y * g * .5 ** e * (p if c else 1 - p) * 2.0) for c in (0, 1) for e in range(4)]
    elif k in ('cami', 'gece_ses'):
        if k == 'cami':  # geniş ve sessiz mekân: uzak kuşlar, avludan su
            s = [bed(90, 420, q) * .1 + bed(900, 2600, q + 3) * .05 * (.6 + .4 * lf(5, q)) for q in (1, 2)]; ev = [(2200 + R.random() * 1800, .3, .09, .16) for _ in range(9)] + [(600 + R.random() * 900, 1.4, .2, .1) for _ in range(34)]
        else:  # cırcır böcekleri ve hafif yel
            s = [bed(120, 600, q) * (.16 + .1 * lf(2, q)) for q in (1, 2)]; ev = [(4300 + 260 * (q % 3), 1.01, .05, .16 + .05 * (q % 2)) for q in range(56)]
        for q, (b, up, d, g) in enumerate(ev):
            i = int(R.random() * (n - SR)) if k == 'cami' else int((q * .25 + .02 * R.random()) * SR); p = [.3, .7, .5][q % 3] if k != 'cami' else R.random()
            for z in range(3 if up < 1.2 else 1): y = E(ch(b, b * (1 + up if up < 1 else up), d), .01, 18); [np.add.at(s[c], (np.arange(len(y)) + i + int((z * .062 + (c * .03 if k == 'cami' else 0)) * SR)) % n, y * (p if c else 1 - p) * g) for c in (0, 1)]
        y = np.stack(s); return np.tanh(y / np.sqrt((y ** 2).mean()) * (.03 if k == 'cami' else .045))
    elif k == 'ocak':
        s = [bed(70, 420, q) * (.3 + .12 * lf(5, q) * lf(7)) for q in (1, 2)]
        for q in range(150): i = int(R.random() * n); y = nz(.012 + R.random() * .03, 700 + R.random() * 1200, 3000 + R.random() * 5000, .001, 120, q) * R.random() ** 2.4; p = .3 + R.random() * .4; [np.add.at(s[c], (np.arange(len(y)) + i) % n, y * (p if c else 1 - p) * 1.1) for c in (0, 1)]
    else:
        s = [bed(200, 1100, q) * .12 * (.4 + lf(2, q)) for q in (1, 2)]
        for q in range(26):
            i = int(R.random() * (n - SR)); b = 2300 + R.random() * 2600; p = R.random(); m = 1 + int(R.random() * 5); st = .09 + R.random() * .07; up = 1 + (R.random() - .3) * .5
            for z in range(m): y = E(ch(b, b * up, .07), .008, 20); [np.add.at(s[c], (np.arange(len(y)) + i + int(z * st * SR)) % n, y * (p if c else 1 - p) * .55) for c in (0, 1)]
    y = np.stack(s); return np.tanh(y / np.sqrt((y ** 2).mean()) * .07)
def yaz(k, y, q='2'):
    y = np.clip(y, -1, 1); p = os.path.join(OUT, k + '.ogg'); mono = k == 'efekt'; d = (y[:1] if mono else y).T; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1' if mono else '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', q, p], input=(d * 32000).astype('<i2').tobytes(), check=True); return y.shape[1] / SR
def is_(k):
    if k == 'efekt': y, pos = efektler(); yaz(k, y, '4'); return k, pos
    if k in ('kus', 'ruzgar', 'dalga_ses', 'damla', 'tipi', 'ocak', 'cami', 'gece_ses'): return k, yaz(k, ortam(k), '1')
    y = P[k](); return k, yaz(k, y, '1.4' if k in YENI else '2')
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); J = os.path.join(OUT, 'ses.json'); man = json.load(open(J)) if os.path.exists(J) else {}; man.setdefault('mus', {}); man.setdefault('fx', {}); man.setdefault('amb', {}); man['cry'] = 6; HV = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'havalar.json')))  # bunlar gerçek kayıt: hava_yap.py yapar, üstüne yazma
    todo = sys.argv[1:] or [k for k in P if k not in HV] + ['efekt', 'kus', 'ruzgar', 'dalga_ses', 'damla', 'tipi', 'ocak', 'cami', 'gece_ses']
    with Pool(4) as pool:
        for k, r in pool.imap_unordered(is_, todo):
            if k == 'efekt': man['fx'] = r
            elif k in P: man['mus'][k] = {'d': round(r, 3), **({'once': 1} if k in ONCE else {})}
            else: man['amb'][k] = round(r, 3)
            print(k, 'tamam' if k == 'efekt' else f'{r:.1f}s', flush=True)
    json.dump(man, open(J, 'w'), separators=(',', ':'))
