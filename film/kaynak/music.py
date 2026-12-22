"""Özgün film müziği ve ortam sesleri: hepsi burada sentezlenir (hazır kayıt yok).
Ney benzeri nefesli + dem (drone) + derin vuruş; makam: Hicaz / Segâh rengi, koma aralıklarıyla."""
import json, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, sosfiltfilt
SR = 48000; rng = np.random.default_rng(7)
T = json.load(open('timeline.json')); DUR = T['total']; N = int((DUR+1)*SR)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
C = lambda k: 2**(k*9/477.0)          # Holder koması (1/53 oktav)
BASE = 220.0                           # karar: La (dügâh)
# koma cinsinden perdeler
HICAZ = {'1': 0, '2': 5, '3': 17, '4': 22, '5': 31, '6': 39, '7': 44, '8': 53, '9': 58, '10': 70}
USSAK = {'1': 0, '2': 8, '3': 13, '4': 22, '5': 31, '6': 39, '7': 44, '8': 53, '9': 61, '10': 66}
RAST = {'1': 0, '2': 9, '3': 17, '4': 22, '5': 31, '6': 40, '7': 48, '8': 53, '9': 62, '10': 70}
K = lambda s, n: 2**(s[n]/53.0)
out = np.zeros((N, 2), np.float32); wet = np.zeros((N, 2), np.float32)
def add(buf, x, t, pan=0.0, g=1.0):
    i = int(t*SR); n = min(len(x), N-i)
    if n <= 0 or i < 0: return
    a = (pan+1)*np.pi/4; buf[i:i+n, 0] += x[:n]*g*np.cos(a)*1.2; buf[i:i+n, 1] += x[:n]*g*np.sin(a)*1.2

def ney(phrase, scale, base=BASE*2, vib=1.0):
    """phrase: [(perde, süre, şiddet)], '-' sus. Bağlı (legato) kayışlarla tek nefes."""
    tot = sum(d for _, d, _ in phrase); n = int((tot+.5)*SR); f = np.zeros(n); a = np.zeros(n); p = 0; last = None
    for nm, d, v in phrase:
        m = int(d*SR);
        if nm == '-': f[p:p+m] = last or base; p += m; last = None; continue
        fr = base*K(scale, nm); g = int(.09*SR); seg = np.full(m, fr)
        if last: k = min(g, m); seg[:k] = last*(fr/last)**(.5-.5*np.cos(np.pi*np.arange(k)/k))
        else: k = min(int(.16*SR), m); seg[:k] = fr*(1-.035*(1-np.arange(k)/k)**2)
        t = np.arange(m)/SR; vd = np.clip((t-.45)/.9, 0, 1)*vib
        seg *= 1+.0062*vd*np.sin(2*np.pi*(4.7+.35*np.sin(t*.8))*t); f[p:p+m] = seg
        e = v*(1-.10*np.clip(1-t/.12, 0, 1))*(1+.09*vd*np.sin(2*np.pi*4.7*t+.6)); e *= 1-.22*np.clip((t-d*.55)/(d*.45+1e-6), 0, 1); a[p:p+m] = e; last = fr; p += m
    f[p:] = last or base
    a = np.convolve(a, np.hanning(int(.11*SR))/np.hanning(int(.11*SR)).sum(), 'same')
    ph = 2*np.pi*np.cumsum(f)/SR; drift = 1+.02*lp(rng.normal(size=n), 6)*20
    x = np.zeros(n);
    for h, g in ((1, 1), (2, .46), (3, .30), (4, .10), (5, .075), (6, .03), (7, .02)): x += g*a**(1+.22*(h-1))*np.sin(h*ph+h*.7)
    br = rng.normal(size=n); air = bp(br, 900, 5200)*.16 + bp(br, 380, 1100)*.22
    breath = air*(a**.8)*(1+.5*np.sin(ph)); on = np.clip(np.gradient(a)*SR*.25, 0, 1.2); x = np.tanh(1.05*x*drift)*.7 + breath*.62 + bp(br, 700, 3000)*on*.5
    return hp(lp(x, 6500), 160)*.5

def drone(t0, t1, fs, g=1.0, bright=700):
    n = int((t1-t0)*SR); t = np.arange(n)/SR; L = np.zeros(n); R = np.zeros(n)
    for f, a in fs:
        for h in range(1, 9):
            for ch, X in ((0, L), (1, R)):
                det = 1+rng.uniform(-.0022, .0022); X += a/h**1.25*np.sin(2*np.pi*f*h*det*t+rng.uniform(0, 6.28))*(1+.35*np.sin(2*np.pi*rng.uniform(.04, .13)*t+rng.uniform(0, 6)))
    e = np.clip(t/5, 0, 1)*np.clip((t[-1]-t)/5, 0, 1); e = e*e*(3-2*e)
    for ch, X in ((0, L), (1, R)):
        i = int(t0*SR); y = lp(X, bright)*e*g*.05; m = min(n, N-i); out[i:i+m, ch] += y[:m]; wet[i:i+m, ch] += y[:m]*.5

def choirpad(t0, d, notes, g=1.0):
    """Sözsüz, hava gibi yaylı/pad dokusu."""
    n = int(d*SR); t = np.arange(n)/SR; e = np.sin(np.pi*np.clip(t/d, 0, 1))**.9
    for f in notes:
        for pan in (-.7, -.2, .3, .75):
            ph = np.cumsum(f*(1+rng.uniform(-.0035, .0035)+.0022*np.sin(2*np.pi*rng.uniform(3.8, 5.4)*t+rng.uniform(0, 6))))/SR*2*np.pi
            x = sum(np.sin(h*ph)/h**1.5 for h in range(1, 10)); x = lp(x, 1500)*e*.02*g; add(out, x, t0, pan, .6); add(wet, x, t0, pan, 1.0)

def drum(t, g=1.0, f=58):
    """bendir: derin, yumuşak."""
    n = int(1.6*SR); u = np.arange(n)/SR; x = np.sin(2*np.pi*(f*u+16*(1-np.exp(-u*22))/22*1.6))*np.exp(-u*4.2) + .25*bp(rng.normal(size=n), 120, 900)*np.exp(-u*34)
    add(out, x, t, rng.uniform(-.1, .1), .34*g); add(wet, x, t, 0, .35*g)

def pluck(t, f, g=1.0, pan=0):
    """kanun/ud benzeri telli (Karplus-Strong)."""
    n = int(3.2*SR); p = SR/f; m = int(p); b = lp(rng.uniform(-1, 1, m), 4200); y = np.zeros(n); y[:m] = b-b.mean(); fr = p-m
    k = .4975
    for s in range(m, n, m-1):
        e = min(n, s+m-1); idx = np.arange(s, e); y[idx] += k*((1-fr)*(y[idx-m]+y[np.maximum(idx-m-1, 0)]) + fr*(y[np.maximum(idx-m-1, 0)]+y[np.maximum(idx-m-2, 0)]))
    y *= np.exp(-np.arange(n)/SR*.9); add(out, y, t, pan, .17*g); add(wet, y, t, pan, .16*g)

# ---------------------------------------------------------------- ortam
def wind(t0, t1, g=1.0, lo=140, hi=720):
    n = int((t1-t0)*SR); t = np.arange(n)/SR; e = np.clip(t/2.2, 0, 1)*np.clip((t[-1]-t)/2.2, 0, 1)
    for ch in (0, 1):
        w = rng.normal(size=n); m = .5+.5*np.interp(t, np.arange(0, t[-1]+2, .9), rng.random(len(np.arange(0, t[-1]+2, .9)))); m2 = np.interp(t, np.arange(0, t[-1]+3, 1.7), rng.random(len(np.arange(0, t[-1]+3, 1.7))))
        x = (bp(w, lo, hi)*m + bp(w, 900, 1700)*.35*m2**2)*e*.17*g; i = int(t0*SR); k = min(n, N-i); out[i:i+k, ch] += x[:k]
def crickets(t0, t1, g=1.0):
    t = t0+.5
    while t < t1-.6:
        f = rng.uniform(4100, 4700); n = int(.42*SR); u = np.arange(n)/SR; x = np.sin(2*np.pi*f*u)*np.clip(np.sin(2*np.pi*27*u), 0, 1)**2*np.sin(np.pi*u/.42)
        e = min(1, (t-t0)/2, (t1-t)/2); add(out, x, t, rng.uniform(-.9, .9), .010*g*e*rng.uniform(.4, 1)); add(wet, x, t, 0, .006*g*e); t += rng.uniform(.25, .75)
def birds(t0, t1, g=1.0, rate=1.0):
    t = t0+.6
    while t < t1-1:
        pan = rng.uniform(-.8, .8); f0 = rng.uniform(2500, 4200)
        for j in range(rng.integers(2, 6)):
            d = rng.uniform(.06, .14); n = int(d*SR); u = np.arange(n)/n; f = f0*(1+.18*np.sin(np.pi*u*rng.uniform(.6, 2)))*rng.uniform(.93, 1.08); x = np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*u)**1.4
            add(out, x, t, pan, .018*g); add(wet, x, t, pan, .03*g); t += d+rng.uniform(.03, .09)
        t += rng.uniform(.7, 2.4)/rate
def fire(t0, t1, g=1.0):
    n = int((t1-t0)*SR); t = np.arange(n)/SR; e = np.clip(t/1.5, 0, 1)*np.clip((t[-1]-t)/1.5, 0, 1); x = lp(rng.normal(size=n), 260)*.12
    c = (rng.random(n) < 9/SR)*rng.uniform(.3, 1, n); x += fftconvolve(c, bp(rng.normal(size=700), 900, 6000)*np.exp(-np.arange(700)/110))[:n]*.5; add(out, x*e, t0, 0, .10*g)
def bells(t0, t1, g=1.0):
    t = t0
    while t < t1:
        f = rng.choice([1180, 1420, 1710]); n = int(.9*SR); u = np.arange(n)/SR; x = sum(a*np.sin(2*np.pi*f*r*u)*np.exp(-u*k) for r, a, k in ((1, 1, 7), (2.41, .5, 11), (3.9, .25, 17)))
        e = min(1, (t-t0)/2+.1, (t1-t)/2+.05); add(out, x, t, rng.uniform(-.5, .5), .013*g*e); add(wet, x, t, 0, .016*g*e); t += rng.choice([.42, .46, .84])*rng.uniform(.93, 1.07)
def swell(t, d=3.5, g=1.0):
    n = int(d*SR); u = np.arange(n)/n; x = bp(rng.normal(size=n), 300, 5000)*u**3*np.clip((1-u)*14, 0, 1); add(out, x, t-d, 0, .10*g); add(wet, x, t-d, 0, .22*g)
def shimmer(t, g=1.0, fs=(880, 1320, 1760, 2640)):
    for i in range(26):
        f = rng.choice(fs)*rng.choice([1, 2]); n = int(3*SR); u = np.arange(n)/SR; x = np.sin(2*np.pi*f*u)*np.exp(-u*2)*np.clip(u*30, 0, 1); add(wet, x, t+rng.uniform(0, 4), rng.uniform(-1, 1), .010*g)

S = {s['id']: (s['t0'], s['t1']) for s in T['shots']}; A = BASE/2
def at(k, f=0.0): a, b = S[k]; return a+(b-a)*f
Fs = lambda *m: [A*r for r in m]
# --- dem ve pad ---
drone(0, at('dogum')+4, [(A/2, 1), (A, .8), (A*1.5, .3)], 1.0, 420)
drone(at('dogum')-2, at('emin')+3, [(A/2, .8), (A, 1), (A*1.5, .55)], .9, 760)
drone(at('emin')-2, at('hira')+3, [(A/2, .8), (A, .9), (A*4/3, .4), (A*1.5, .35)], .9, 820)
drone(at('hira')-2, at('davet')+3, [(A/2, 1.1), (A, .9), (A*2, .25)], 1.0, 600)
drone(at('davet')-2, at('mirac')+4, [(A/2, 1.1), (A, .8), (A*2**(5/53), .10)], 1.05, 520)
drone(at('mirac')-1, at('yol')+3, [(A/2, .8), (A, .9), (A*1.5, .6), (A*2, .3)], .95, 1000)
drone(at('yol')-2, at('medine')+3, [(A/2, 1.1), (A, .8)], 1.0, 520)
drone(at('medine')-2, at('ates')+3, [(A/2, .7), (A, 1), (A*1.25, .28), (A*1.5, .6)], .95, 1100)
drone(at('ates')-2, at('fetih')+3, [(A/2, 1.2), (A, .9)], 1.05, 520)
drone(at('fetih')-2, at('vefat')+3, [(A/2, .7), (A, 1), (A*1.25, .3), (A*1.5, .65), (A*2, .25)], 1.0, 1200)
drone(at('vefat')-2, at('ravza')+3, [(A/2, 1), (A, .8), (A*1.5, .25)], .9, 480)
drone(at('ravza')-2, DUR, [(A/2, .8), (A, 1), (A*1.25, .35), (A*1.5, .6), (A*2, .35)], 1.05, 1300)
m3 = 2**(13/53); M3 = 2**(17/53); P4 = 2**(22/53); P5 = 2**(31/53); m7 = 2**(44/53); H2 = 2**(5/53)
for k, f, d, notes in (('dogum', .35, 11, Fs(2, 2*M3, 2*P5)), ('dogum', .78, 10, Fs(2, 2*P4, 4)), ('yetim', .35, 10, Fs(2, 2*m3, 2*P5)), ('emin', .1, 11, Fs(2, 2*P4, 2*2**(39/53))), ('emin', .55, 10, Fs(2, 2*m3, 2*P5)),
    ('hira', .25, 12, Fs(1, 2, 2*P5)), ('oku', .05, 9, Fs(2, 2*P5, 4)), ('oku', .4, 11, Fs(2, 2*M3, 2*P5, 4)), ('davet', .45, 10, Fs(2, 2*H2, 2*P5)), ('mirac', .1, 10, Fs(2, 2*m3, 2*P5)), ('mirac', .42, 12, Fs(2, 2*M3, 2*P5, 4*M3)), ('mirac', .72, 10, Fs(2*P4, 4, 4*M3/1)), ('sevr', .3, 9, Fs(2, 2*m3, 2*P5)),
    ('medine', .05, 11, Fs(2, 2*M3, 2*P5)), ('medine', .45, 11, Fs(2, 2*P4, 2*2**(40/53))), ('medine', .75, 9, Fs(2, 2*M3, 2*P5, 4)), ('fetih', .0, 11, Fs(2, 2*M3, 2*P5, 4)), ('fetih', .5, 11, Fs(2, 2*P4, 4, 4*M3)), ('veda', .08, 11, Fs(2, 2*M3, 2*P5)), ('veda', .42, 11, Fs(2, 2*P4, 2*2**(40/53))), ('veda', .72, 10, Fs(2, 2*M3, 2*P5, 4)),
    ('vefat', .3, 12, Fs(2, 2*m3, 2*P5)), ('ravza', .1, 10, Fs(2, 2*M3, 2*P5)), ('alem', .0, 12, Fs(2, 2*P4, 4)), ('alem', .3, 13, Fs(2, 2*M3, 2*P5, 4)), ('alem', .62, 13, Fs(2, 2*M3, 2*P5, 4, 4*M3))):
    choirpad(at(k, f), d, notes, 1.0)
# --- ney cümleleri ---
def N_(t, ph, sc, g=1.0, base=BASE*2, pan=.12): x = ney(ph, sc, base); add(out, x, t, pan, .30*g); add(wet, x, t, -pan, .52*g)
N_(1.6, [('5', 2.0, .8), ('4', .5, .8), ('3', .5, .8), ('2', .8, .8), ('1', 2.6, .75)], HICAZ, .95)
N_(at('baslik')+.4, [('1', .6, .7), ('4', .5, .85), ('5', 2.4, .95), ('6', .35, .85), ('5', .35, .8), ('4', .5, .8), ('3', .7, .8), ('2', .5, .75), ('1', 2.6, .7)], HICAZ, 1.0)
N_(at('dogum', .0)+.2, [('5', 1.2, .7), ('6', .4, .7), ('5', .5, .7), ('4', .6, .7), ('3', 1.8, .65)], RAST, .7)
N_(at('dogum', .80), [('3', .5, .7), ('4', .5, .8), ('5', 1.6, .9), ('8', 2.6, .85)], RAST, .75)
N_(at('yetim', .02), [('8', 1.1, .75), ('7', .5, .75), ('6', .4, .7), ('5', 1.7, .75), ('4', .5, .7), ('3', .5, .7), ('2', .5, .65), ('1', 2.0, .6)], USSAK, .62)
N_(at('emin', .0)+.3, [('1', .4, .7), ('3', .4, .8), ('4', .4, .8), ('5', 1.5, .85), ('7', .5, .8), ('6', .4, .8), ('5', 1.6, .75)], USSAK, .66)
N_(at('emin', .86), [('5', .5, .7), ('4', .4, .7), ('3', .5, .7), ('2', .5, .65), ('1', 1.6, .6)], USSAK, .6)
N_(at('hira', .0)+.2, [('1', 1.4, .6), ('2', .5, .65), ('3', 1.4, .7), ('2', .5, .6), ('1', 1.8, .55)], HICAZ, .6)
N_(at('oku', .55), [('5', .7, .8), ('8', 2.8, 1.0), ('9', .4, .9), ('8', .5, .85), ('7', .5, .8), ('6', .5, .8), ('5', 2.4, .75)], HICAZ, .85)
N_(at('davet', .92), [('5', .6, .7), ('4', .5, .7), ('3', .7, .7), ('2', .7, .65), ('1', 2.4, .6)], HICAZ, .62)
N_(at('mirac', .36), [('1', .5, .6), ('3', .5, .7), ('5', 1.0, .75), ('8', 2.4, .8)], RAST, .5)
N_(at('mirac', .84), [('8', .8, .8), ('9', .5, .85), ('10', 2.0, .9), ('9', .5, .8), ('8', 2.2, .75)], RAST, .6)
N_(at('yol', .0)+.2, [('5', 1.0, .7), ('4', .5, .7), ('3', .6, .7), ('2', .5, .65), ('1', 1.8, .6)], HICAZ, .6)
N_(at('sevr', .84), [('1', .5, .6), ('4', .6, .75), ('5', 2.4, .8)], USSAK, .6)
N_(at('medine', .0)+.2, [('5', .5, .8), ('6', .4, .85), ('8', 1.8, .95), ('7', .4, .85), ('6', .4, .85), ('5', 1.6, .8)], RAST, .7)
N_(at('medine', .86), [('5', .7, .8), ('8', 2.6, .95)], RAST, .7)
N_(at('fetih', .0)+.1, [('8', 1.2, .85), ('9', .4, .85), ('10', 1.6, .9), ('9', .4, .8), ('8', 1.8, .8)], RAST, .62)
N_(at('fetih', .86), [('5', .6, .8), ('6', .4, .8), ('8', 2.0, .85)], RAST, .62)
N_(at('veda', .0)+.2, [('3', .5, .7), ('4', .4, .75), ('5', 1.8, .8), ('4', .5, .7), ('3', 1.2, .7)], RAST, .55)
N_(at('vefat', .0)+.3, [('8', 1.6, .8), ('7', .6, .75), ('6', .5, .7), ('5', 1.8, .75)], USSAK, .72)
N_(at('vefat', .80), [('5', .8, .7), ('4', .6, .7), ('3', .6, .65), ('2', .8, .6), ('1', 3.2, .55)], USSAK, .75)
N_(at('ravza', .02), [('1', .5, .7), ('3', .5, .75), ('5', 2.2, .85)], RAST, .55)
N_(at('alem', .50), [('5', .7, .8), ('6', .4, .85), ('8', 2.6, 1.0), ('9', .5, .9), ('10', 1.6, .95), ('9', .5, .85), ('8', 1.2, .85), ('6', .5, .8), ('5', .6, .8), ('4', .5, .75), ('3', 1.0, .75), ('2', .8, .7), ('1', 4.0, .65)], RAST, .95)
# --- telli ve vuruş ---
def arp(t0, t1, seq, step, g):
    t = t0; i = 0
    while t < t1: pluck(t+rng.uniform(-.012, .012), A*2*seq[i % len(seq)], g*(1 if i % 4 == 0 else .7), .45*np.sin(i)); i += 1; t += step
arp(at('emin', .06), at('emin', .92), [1, P5, 2, P5, m3*2, 2, P5, P4], .62, .8)
arp(at('medine', .06), at('medine', .80), [1, P5, 2, 2*M3, 2*P5, 2*M3, 2, P5], .66, .72)
arp(at('veda', .05), at('veda', .9), [1, P5, 2, 2*M3, 2, P5, P4*2, 2*M3], .74, .62)
for t in np.arange(at('emin', .05), at('emin', .95), 2.48): drum(t, .55); drum(t+1.86, .3, 74)
for t in np.arange(at('davet', .30), at('davet', .97), 1.9): drum(t, .75); drum(t+.48, .3, 80)
for t in np.arange(at('yol', .10), at('sevr', .55), 1.5): drum(t, .6)
for t in np.arange(at('ates', .05), at('ates', .98), 1.35): drum(t, .9); drum(t+.9, .45, 72)
for k in ('baslik', 'oku', 'fetih', 'alem'): drum(at(k)+.25, 1.2, 48)
for k in ('baslik', 'oku', 'fetih'): swell(at(k)+.3)
shimmer(at('oku')+.6, 1.3); shimmer(at('mirac', .45), 1.4); shimmer(at('mirac', .7), 1.2); shimmer(at('dogum', .55), .9); shimmer(at('alem', .1), 1.0); shimmer(at('vefat', .72), .9)
# --- ortam ---
wind(0, at('dogum')+2, 1.15); crickets(at('dogum'), at('yetim'), 1); wind(at('yetim')-1.5, at('hira')+1.5, .6); birds(at('yetim')+1, at('emin'), .7, .6); bells(at('emin')-.5, at('hira')+.5, 1)
wind(at('hira')-1, at('oku')+2, .8); crickets(at('hira'), at('oku', .1), .8); wind(at('davet')-1, at('mirac')+1, 1.0, 180, 900); fire(at('davet')-.5, at('mirac')+.5, .7); crickets(at('mirac'), at('mirac', .5), .7)
wind(at('yol')-1, at('medine')+1, 1.0); bells(at('yol'), at('sevr'), .5); birds(at('medine')-.5, at('ates')+.5, 1, 1.2); fire(at('ates')-.5, at('fetih')+.5, 1.2); crickets(at('ates'), at('fetih'), .6)
birds(at('fetih'), at('veda'), .9, 1); wind(at('veda')-1, at('vefat')+1, .7); crickets(at('vefat'), at('ravza'), .9); fire(at('vefat'), at('vefat', .8), .3); birds(at('ravza')-.5, at('alem')+1, 1, 1.4)
# --- yankı (sentez dürtü yanıtı) ---
n = int(4.2*SR); u = np.arange(n)/SR
for ch in (0, 1):
    ir = rng.normal(size=n)*np.exp(-u*1.55)*np.clip(u/.03, 0, 1); ir = lp(ir, 4200, 1)*.6 + lp(rng.normal(size=n)*np.exp(-u*1.05), 900)*.6; ir /= np.sqrt((ir**2).sum())
    out[:, ch] += (fftconvolve(wet[:, ch], ir)[:N]*.85).astype(np.float32)
out = np.stack([hp(out[:, c], 32) for c in (0, 1)], 1); e = np.ones(N); k = int(1.0*SR); e[:k] = np.linspace(0, 1, k); i = int((DUR-4)*SR); e[i:i+4*SR] = np.linspace(1, 0, 4*SR)**1.4; e[i+4*SR:] = 0
out *= e[:, None]; print('müzik tepe', np.abs(out).max(), 'rms', np.sqrt((out**2).mean())); out *= .5/np.abs(out).max(); sf.write('audio/music.wav', out.astype(np.float32), SR, subtype='FLOAT')
