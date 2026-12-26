"""Küçük bir sentez kütüphanesi: telli, üflemeli, yaylı, koro ve vurmalı sazlar (numpy)."""
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR = 44100
rs = np.random.RandomState(7)
NN = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
def hz(m): return 440. * 2 ** ((m - 69) / 12.)
def note(s):
    """'d4', 'eb5', 'f#4', 'bq4' (çeyrek ses pes), 'e+20'"""
    n = NN[s[0].lower()]; i = 1
    while i < len(s) and s[i] in '#bqs':
        n += {'#': 1, 'b': -1, 'q': -.5, 's': .5}[s[i]]; i += 1
    return n + 12 * (int(s[i:]) + 1)
def parse(t):
    """'d4 1 e4 .5 r 1 *f4 2' -> [(midi|None, süre, süslü)]"""
    o = []; p = t.replace('|', ' ').split()
    for a, d in zip(p[::2], p[1::2]):
        orn = a[0] == '*'; a = a.lstrip('*'); o.append((None if a == 'r' else note(a), float(d), orn))
    return o
def beats(t): return sum(x[1] for x in parse(t))
def sec(n): return int(round(n * SR))
def flt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo / (SR / 2), 'highpass', output='sos'), x)
    if hi: x = sosfilt(butter(o, min(.98, hi / (SR / 2)), 'lowpass', output='sos'), x)
    return x
def noise(n): return rs.randn(n)
def env(n, a, r):
    e = np.ones(n); A = min(n, sec(a)); R = min(n, sec(r)); e[:A] = np.linspace(0, 1, A) ** .8; e[n - R:] *= np.linspace(1, 0, R) ** 1.4; return e
class Mix:
    """Döngüye sarılan çok kanallı karıştırıcı"""
    def __init__(s, dur): s.n = sec(dur); s.L = np.zeros(s.n); s.R = np.zeros(s.n); s.SL = np.zeros(s.n); s.SR = np.zeros(s.n)
    def _w(s, buf, x, i):
        i %= s.n; k = 0
        while k < len(x):
            m = min(len(x) - k, s.n - i); buf[i:i + m] += x[k:k + m]; k += m; i = 0
    def add(s, x, t=0., g=1., pan=0., rev=.25):
        i = sec(t); l = g * np.cos((pan + 1) * np.pi / 4) * 1.2; r = g * np.sin((pan + 1) * np.pi / 4) * 1.2; s._w(s.L, x * l, i); s._w(s.R, x * r, i + int(max(0, pan) * -6)); s._w(s.SL, x * l * rev, i); s._w(s.SR, x * r * rev, i)
    def out(s, rt=2.2, damp=4200, target=.13, mono=False, wet=1.):
        n = sec(rt * 1.3); t = np.arange(n) / SR; r2 = np.random.RandomState(3)
        def ir():
            x = r2.randn(n) * np.exp(-6.9 * t / rt); x = flt(x, 160, damp, 1); x[:sec(.012)] *= .15
            for d in (.017, .029, .041, .053): x[sec(d + r2.rand() * .006)] += .8
            return x / np.sqrt((x ** 2).sum())
        o = []
        for d, w in ((s.L, s.SL), (s.R, s.SR)):
            y = fftconvolve(w, ir()); z = np.zeros(s.n); s._w(z, y, 0); o.append(d + z * 1.35 * wet)
        x = np.stack(o, 1); x = np.stack([flt(np.concatenate([x[-SR:, c], x[:, c]]), 32)[SR:] for c in (0, 1)], 1)
        if mono: x = x.mean(1, keepdims=True)
        x *= target / np.sqrt((x ** 2).mean()); return np.tanh(x * 1.05) * .96
# ---- perdeli telli (Karplus-Strong) ----
_kc = {}
def pluck(m, dur=1.6, vel=1., bright=.5, damp=.996, pos=.18, body=(220, 480), buzz=0., cents=0.):
    key = (round(m, 2), round(dur, 2), bright, damp, pos, buzz, cents)
    if key not in _kc:
        f = hz(m + cents / 100); N = SR / f - .5; I = int(N); fr = N - I; n = sec(dur); x = np.zeros(n); b = noise(I + 2); b = lfilter([bright], [1, -(1 - bright)], b); b -= b.mean(); x[:len(b)] = b; pz = max(1, int(I * pos)); x[pz:] -= x[:-pz].copy() * .85
        g = damp ** (440 / f * .5 + .5); a = np.zeros(I + 3); a[0] = 1; a[I] -= g * .5 * (1 - fr); a[I + 1] -= g * .5; a[I + 2] -= g * .5 * fr; y = lfilter([1.], a, x)
        if buzz: y = y + buzz * np.tanh(y * 3) * np.exp(-np.arange(n) / SR * 5)
        w = sum(sosfilt(butter(1, [q * .8 / (SR / 2), q * 1.25 / (SR / 2)], 'bandpass', output='sos'), y) for q in body); y = y + .8 * w; y *= env(n, .001, min(.12, dur * .4)); _kc[key] = y / (np.abs(y).max() + 1e-9)
    return _kc[key] * vel
# ---- sürekli perdeli sesler (yaylı, üflemeli, koro) ----
def formant(f, F):
    a = np.full_like(f, F[0])
    for c, w, g in F[1]: a = a + g * np.exp(-((f - c) / w) ** 2)
    return a
INS = dict(
    ney=dict(h=[1, .42, .2, .09, .05, .03], br=.17, bl=900, bh=5200, vib=(4.8, .22), at=.09, gl=.05, orn=1),
    kaval=dict(h=[1, .25, .28, .08, .06, .03], br=.12, bl=700, bh=4200, vib=(5., .16), at=.06, gl=.035, orn=1),
    recorder=dict(h=[1, .1, .22, .04, .05], br=.05, bl=1200, bh=6000, vib=(5.2, .1), at=.03, gl=.015, orn=2),
    shaku=dict(h=[1, .5, .16, .1, .05], br=.26, bl=700, bh=4800, vib=(4.4, .34), at=.12, gl=.11, orn=1, scoop=.8),
    zurna=dict(n=22, F=(.05, [(1100, 500, 1.), (2300, 700, .8), (3500, 900, .4)]), tilt=.15, br=.012, bl=1500, bh=6000, vib=(5.6, .16), at=.02, gl=.02, orn=2),
    boru=dict(n=16, F=(.1, [(500, 420, 1.), (1200, 700, .6)]), tilt=.75, br=.01, bl=600, bh=3000, vib=(5., .06), at=.05, gl=.02, bright=1.),
    horn=dict(n=14, F=(.06, [(330, 260, 1.), (760, 420, .45)]), tilt=.7, br=.014, bl=300, bh=1800, vib=(4.6, .05), at=.14, gl=.05, bright=1.),
    bow=dict(n=24, F=(.12, [(420, 240, .8), (950, 380, .7), (2300, 800, .35)]), tilt=.62, br=.02, bl=1200, bh=5200, vib=(5.3, .17), at=.07, gl=.055, orn=1),
    morin=dict(n=24, F=(.1, [(280, 160, 1.), (620, 240, .8), (1500, 600, .35)]), tilt=.6, br=.03, bl=800, bh=4200, vib=(5., .22), at=.08, gl=.09, orn=1),
    talh=dict(n=26, F=(.2, [(500, 300, .8), (1300, 500, .9), (2700, 900, .5)]), tilt=.45, br=.04, bl=1000, bh=5200, vib=(4.6, .07), at=.05, gl=.03, orn=1),
    cello=dict(n=22, F=(.12, [(220, 130, 1.), (480, 220, .7), (1100, 500, .3)]), tilt=.75, br=.015, bl=700, bh=3000, vib=(5., .12), at=.12, gl=.05),
    aah=dict(n=26, F=(.015, [(680, 130, 1.), (1120, 160, .62), (2600, 260, .2), (3300, 300, .12)]), tilt=.55, br=.02, bl=900, bh=4200, vib=(5., .2), at=.18, gl=.09, orn=1),
    ooh=dict(n=22, F=(.012, [(340, 110, 1.), (820, 150, .4), (2400, 260, .06)]), tilt=.6, br=.014, bl=500, bh=2400, vib=(4.8, .16), at=.24, gl=.1),
    ohm=dict(n=28, F=(.02, [(430, 120, 1.), (780, 140, .7), (2500, 280, .12)]), tilt=.5, br=.014, bl=500, bh=2600, vib=(4.6, .1), at=.2, gl=.09, orn=1),
)
def voice(mel, spb, ins='ney', tr=0, vel=1., seed=0, det=0., legato=.94, late=0.):
    """bir ezgiyi tek nefeste, kaydırmalı perde ve titreşimle çalar"""
    D = INS[ins]; M = parse(mel) if isinstance(mel, str) else mel; r = np.random.RandomState(seed + 11); n = sec(sum(x[1] for x in M) * spb) + sec(.5); CR = 441; nc = n // CR + 2; P = np.zeros(nc); A = np.zeros(nc); V = np.zeros(nc); t = 0.; last = None; at = D['at']
    first = next((x[0] for x in M if x[0] is not None), 60); P[:] = first
    for i, (m, d, orn) in enumerate(M):
        ds = d * spb; a = int(t * 100); b = int((t + ds) * 100); t += ds
        if m is None: P[a:] = P[a - 1] if a else first; continue
        P[a:] = m
        if last is None and D.get('scoop'): k = min(b - a, 22); P[a:a + k] = m - D['scoop'] * np.linspace(1, 0, k) ** 1.5
        if orn:
            k = 7 if D.get('orn', 1) == 2 else 9; up = 1 if (m % 1 == 0) else 1.5
            if b - a > k * 3: P[a:a + k] = m; P[a + k:a + 2 * k] = m + (2 if D.get('orn') != 1 else up); P[a + 2 * k:] = m
        nx = M[i + 1][0] if i + 1 < len(M) else None; e = b if nx is not None else a + int((b - a) * legato); L = e - a; q = np.linspace(0, 1, max(L, 1)); s = (.86 + .14 * np.sin(np.pi * q)) if last is not None else (.8 + .2 * np.sin(np.pi * q)); A[a:e] = s[:max(0, min(e, nc) - a)] if L > 0 else 0
        if last is not None and a + 3 < nc: A[a:a + 3] *= np.array([.72, .8, .93])
        if ds > .38: k = b - a; w = np.clip((np.arange(k) / 100 - .22) / .45, 0, 1); V[a:b] = w[:nc - a]
        last = m
        if nx is None: last = None
    ga = np.exp(-1 / (100 * max(D['gl'], .004))); P0 = P[0]; Ps, _ = lfilter([1 - ga], [1, -ga], P, zi=[ga * P0]); ta = np.exp(-1 / (100 * at / 2.2)); As = lfilter([1 - ta], [1, -ta], A); As = lfilter([.5, .5], [1], As)
    dr = lfilter([.02], [1, -.98], r.randn(nc)) * .35; vr = D['vib'][0] * (1 + .05 * lfilter([.03], [1, -.97], r.randn(nc)) * 3); ph = 2 * np.pi * np.cumsum(vr) / 100 + r.rand() * 6; Ps = Ps + V * D['vib'][1] * np.sin(ph) + dr * .25 + det; As = As * (1 + .05 * V * np.sin(ph + 1)) * (1 + dr * .15)
    x = np.arange(n) / CR; F = np.interp(x, np.arange(nc), hz(Ps + tr)); E = np.interp(x, np.arange(nc), As); th = 2 * np.pi * np.cumsum(F) / SR + r.rand() * 6; y = np.zeros(n); Fc = hz(Ps + tr); nh = D.get('n') or len(D['h'])
    for k in range(1, nh + 1):
        f = Fc * k
        if f.min() > 9000: break
        if 'h' in D: a = np.full(nc, D['h'][k - 1]) * (.55 + .45 * As if k > 1 else 1)
        else: a = formant(f, D['F']) * k ** -D['tilt'] * (np.clip(As, .02, 1.2) ** (D.get('bright', 0) * k * .14))
        a = np.where(f > 9000, 0, a); y += np.interp(x, np.arange(nc), a) * np.sin(th * k + k * k * .7)
    if D['br']: nz = flt(noise(n), D['bl'], D['bh']); fr = np.interp(x, np.arange(nc), 1 + 1.6 * np.clip(np.diff(As, prepend=0) * 12, 0, 1)); y = y / (np.abs(y).max() + 1e-9) + nz * D['br'] * fr
    y = y * E; pk = np.abs(y).max() + 1e-9; y = y / pk * vel
    if late: y = np.concatenate([np.zeros(sec(late)), y])
    return y
def choir(mel, spb, ins='aah', tr=0, n=4, vel=1., seed=0, spread=.14):
    r = np.random.RandomState(seed); return [voice(mel, spb, ins, tr, vel / n ** .5, seed * 13 + i, det=r.uniform(-spread, spread), late=r.uniform(0, .035)) for i in range(n)]
# ---- vurmalılar ----
def drum(f=70, dur=.9, vel=1., sweep=1.7, st=.035, modes=((1, 1, 1), (1.59, .45, .6), (2.14, .3, .45), (2.65, .2, .35)), click=.35, cl=2200, dec=6., nz=.0, nl=300, nh=2400):
    n = sec(dur); t = np.arange(n) / SR; k = 1 + (sweep - 1) * np.exp(-t / st); y = np.zeros(n)
    for r, a, d in modes: y += a * np.sin(2 * np.pi * np.cumsum(f * r * (1 + (k - 1) / r)) / SR + r) * np.exp(-t * dec / d)
    y += click * flt(noise(n), 400, cl) * np.exp(-t * 140) * 2.; 
    if nz: y += nz * flt(noise(n), nl, nh) * np.exp(-t * 16)
    y *= env(n, .0008, .05); return y / np.abs(y).max() * vel
def dum(v=1.): return drum(62, 1.1, v, 1.9, .04, click=.3, cl=1400, dec=4.6)
def kos(v=1.): return drum(48, 1.8, v, 1.8, .05, click=.25, cl=900, dec=3.)
def tek(v=1.): return drum(330, .16, v, 1.15, .01, click=1.4, cl=5200, dec=26, nz=.8, nl=900, nh=6000)
def bendir(v=1.): return drum(92, .8, v, 1.5, .03, click=.4, cl=2400, dec=6.5, nz=.35, nl=400, nh=3000)
def slap(v=1.): return drum(240, .22, v, 1.2, .012, click=1.1, cl=4800, dec=18, nz=.7, nl=700, nh=5200)
def taiko(v=1.): return drum(56, 2., v, 2.1, .045, click=.5, cl=1800, dec=3.4, nz=.15, nl=200, nh=1400)
def shime(v=1.): return drum(420, .2, v, 1.1, .008, click=1., cl=6000, dec=22, nz=.4, nl=1200, nh=7000)
def tabor(v=1.): return drum(150, .4, v, 1.3, .02, click=.6, cl=3600, dec=11, nz=.9, nl=900, nh=6500)
def shaker(v=1., d=.09): n = sec(d); t = np.arange(n) / SR; return flt(noise(n), 4500, 11000) * np.sin(np.pi * np.minimum(t / d, 1)) ** 2 * v * .5
def zil(v=1., d=2.2):
    n = sec(d); t = np.arange(n) / SR; y = np.zeros(n); r = np.random.RandomState(5)
    for f in np.concatenate([r.uniform(420, 3000, 16), r.uniform(3000, 9500, 26)]): y += np.sin(2 * np.pi * f * t + r.rand() * 6) * r.uniform(.3, 1) * np.exp(-t * r.uniform(1.6, 5.5))
    y = y / np.abs(y).max() + flt(noise(n), 3500, 12000) * .35 * np.exp(-t * 5); return y * env(n, .002, .3) * v * .6
def cevgan(v=1.):
    n = sec(.45); t = np.arange(n) / SR; y = np.zeros(n); r = np.random.RandomState(9)
    for i in range(14): f = r.uniform(3200, 8200); o = sec(r.uniform(0, .07)); q = np.sin(2 * np.pi * f * t[:n - o]) * np.exp(-t[:n - o] * r.uniform(12, 30)); y[o:] += q * r.uniform(.3, 1)
    return y / np.abs(y).max() * v * .5
def bell(m, dur=5., v=1., k=1.):
    n = sec(dur); t = np.arange(n) / SR; f = hz(m); y = np.zeros(n)
    for r, a, d in ((.5, .5, 1.), (1, .8, .8), (1.19, .55, .55), (1.5, .3, .5), (2, .6, .45), (2.51, .22, .3), (2.66, .2, .28), (3.01, .2, .22), (4.1, .12, .15), (5.4, .07, .1)): y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * dur * .3 * k))
    y += flt(noise(n), 1500, 6000) * np.exp(-t * 90) * .3; return y / np.abs(y).max() * v * env(n, .001, .4)
def strum(notes, spd=.018, **k):
    out = None
    for i, m in enumerate(notes):
        p = pluck(m, **k); o = sec(i * spd); y = np.zeros(o + len(p)); y[o:] = p
        if out is None: out = y
        else: L = max(len(out), len(y)); a = np.zeros(L); a[:len(out)] = out; a[:len(y)] += y; out = a
    return out
def wind(dur, seed=1, lo=200, hi=900):
    n = sec(dur); x = np.random.RandomState(seed).randn(n + SR); x = flt(x, lo, hi, 2); t = np.arange(n + SR) / SR; x *= .55 + .3 * np.sin(2 * np.pi * t * 2 / dur + seed) + .15 * np.sin(2 * np.pi * t * 5 / dur); y = x[SR:].copy(); f = np.linspace(0, 1, SR); y[-SR:] = y[-SR:] * (1 - f) + x[:SR] * f * 1.; return y / np.abs(y).max()
