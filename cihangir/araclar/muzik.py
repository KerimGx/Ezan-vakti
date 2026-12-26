"""Özgün müzik (MIDI -> FluidR3 -> ogg) ve sentez efektler. kullanım: python muzik.py muzik|efekt"""
import struct, subprocess, sys, os, random, math, tempfile
from concurrent.futures import ThreadPoolExecutor
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../varlik/ses'); SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
def vlq(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(b[::-1])
class Parca:
    def __init__(s, bpm, tohum=1): s.bpm = bpm; s.e = []; s.g = random.Random(tohum); s.k = {}
    def calgi(s, k, prg, ses=100, pan=64, yanki=60): s.e += [(0, 0, bytes([0xC0 | k, prg])), (0, 0, bytes([0xB0 | k, 7, ses])), (0, 0, bytes([0xB0 | k, 10, pan])), (0, 0, bytes([0xB0 | k, 91, yanki]))]
    def n(s, k, t, p, u, v=80, ins=1):
        t2 = max(0, t+s.g.uniform(-.012, .012)*ins); v = max(1, min(127, int(v+s.g.uniform(-5, 5)*ins))); s.e += [(t2, 1, bytes([0x90 | k, p, v])), (t2+u*.97, 0, bytes([0x80 | k, p, 0]))]
    def bukum(s, k, t, x): v = int(8192+max(-1, min(1, x/2))*8191); s.e.append((t, 0, bytes([0xE0 | k, v & 127, v >> 7])))
    def yaz(s, ad, sure, kazanc=.7):
        T = 480; ev = sorted(s.e, key=lambda q: (q[0], q[1])); out = bytearray(b'\x00\xff\x51\x03'+struct.pack('>I', int(6e7/s.bpm))[1:]); on = 0
        for t, _, b in ev: tt = int(t*T); out += vlq(tt-on)+b; on = tt
        out += b'\x00\xff\x2f\x00'; mid = b'MThd'+struct.pack('>IHHH', 6, 0, 1, T)+b'MTrk'+struct.pack('>I', len(out))+out
        d = tempfile.mkdtemp(); open(d+'/a.mid', 'wb').write(mid)
        subprocess.run(['fluidsynth', '-ni', '-g', str(kazanc), '-r', '44100', '-F', d+'/a.wav', SF, d+'/a.mid'], check=True, capture_output=True); L = sure*60/s.bpm
        # kuyruğu başa ekleyerek dikişsiz döngü
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', d+'/a.wav', '-filter_complex', f'[0]atrim=0:{L},asetpts=PTS-STARTPTS[a];[0]atrim={L}:{L+4},asetpts=PTS-STARTPTS,apad=whole_dur={L}[b];[a][b]amix=2:normalize=0,loudnorm=I=-17:TP=-1.5:LRA=11[c]', '-map', '[c]', '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '2.2', f'{KOK}/{ad}.ogg'], check=True)
        print(ad, round(L, 1), 'sn', os.path.getsize(f'{KOK}/{ad}.ogg')//1024, 'KB')
# makamlar: yarım ton dizileri (MIDI notalarına göre)
HIC = [0, 1, 4, 5, 7, 8, 10]; NIH = [0, 2, 3, 6, 7, 8, 11]; KUR = [0, 1, 3, 5, 7, 8, 10]; MIN = [0, 2, 3, 5, 7, 8, 10]; HUS = [0, 2, 3, 5, 7, 9, 10]
def ns(kok, dz, d): o, i = divmod(d, len(dz)); return kok+12*o+dz[i]
def ezgi(p, k, t0, kok, dz, m, v=85, ok=1, sus=False):
    """m: [(derece|None, süre)...]"""
    t = t0
    for d, u in m:
        if d is not None:
            q = ns(kok, dz, d)
            if sus and u >= 1: p.n(k, t, q, .12, v-12); p.n(k, t+.12, q+(1 if dz[1] == 1 else 2), .10, v-20); p.n(k, t+.22, q, u-.22, v)
            else: p.n(k, t, q, u, v)
            if ok > 1: p.n(k, t, q-12, u, v-14)
        t += u
    return t
def ritim(p, t0, olcu, kal, v=80, k=9):
    """kal: {davul notası: [vuruş...]}"""
    for q in range(olcu[1]):
        for nota, L in kal.items():
            for x in L: b, vv = x if isinstance(x, tuple) else (x, 1.0); p.n(k, t0+q*olcu[0]+b, nota, .2, v*vv)
def pad(p, k, t0, u, notalar, v=55): [p.n(k, t0, x, u, v, .5) for x in notalar]

def m_giris(): # görkemli tema (re hicaz)
    p = Parca(84, 3); p.calgi(0, 48, 96); p.calgi(1, 60, 100, 50); p.calgi(2, 104, 78, 80); p.calgi(3, 43, 100); p.calgi(4, 68, 92, 74, 80); p.calgi(5, 52, 70); p.calgi(6, 47, 110, 64); D = 50
    tema = [(0, 1.5), (1, .5), (2, 1), (3, 1), (4, 2), (3, .5), (2, .5), (1, 1), (2, 1.5), (3, .5), (2, 1), (1, 1), (0, 3), (None, 1)]; tema2 = [(4, 1.5), (5, .5), (6, 1), (7, 1), (6, 1), (5, .5), (4, .5), (5, 2), (4, 1), (3, .5), (2, .5), (3, 1), (1, 1), (0, 3), (None, 1)]
    ak = [(0, [0, 4, 7]), (1, [1, 5, 8]), (6, [-2, 1, 5]), (0, [0, 4, 7])]
    for b in range(4):
        t = b*16
        for i, (_, a) in enumerate(ak): pad(p, 0, t+i*4, 4, [D+x+12 for x in a]+[D+a[0]], 50+b*8); p.n(3, t+i*4, D-12+ak[i][1][0], 3.8, 84); (b > 1) and pad(p, 5, t+i*4, 4, [D+12+x for x in a], 52)
        ezgi(p, 4 if b in (0,) else 1, t, D+12, HIC, tema if b % 2 == 0 else tema2, 78+b*6, 1, True); b > 0 and ezgi(p, 2, t, D+12, HIC, tema if b % 2 == 0 else tema2, 64); b == 3 and ezgi(p, 0, t, D+24, HIC, tema2, 82)
        if b > 0: ritim(p, t, (4, 4), {36: [0, (2.5, .7)], 47: [(1, .6), (1.5, .5), (3, .8), (3.5, .6)], 41: [0, (2, .8)]}, 78+b*6); [p.n(6, t+i*4, 38, 1.5, 88) for i in range(4)]
        if b == 3: p.n(9, t, 49, 2, 90)
    p.yaz('giris', 64, .6)
def m_sehir(): # huzurlu şehir: ud, ney, kanun (la hüseyni)
    p = Parca(92, 5); p.calgi(0, 24, 92, 48); p.calgi(1, 73, 88, 78, 90); p.calgi(2, 15, 64, 90); p.calgi(3, 32, 88); p.calgi(4, 48, 56, 64, 90); A = 57
    a = [(4, 1), (3, .5), (4, .5), (5, 1), (4, 1), (3, 1), (2, .5), (3, .5), (2, 2)]; b = [(2, 1), (3, .5), (4, .5), (3, 1), (2, 1), (1, .5), (2, .5), (1, 1), (0, 2)]; c = [(7, 1.5), (6, .5), (5, 1), (4, 1), (5, .5), (6, .5), (5, .5), (4, .5), (4, 2)]; d = [(4, .5), (5, .5), (4, .5), (3, .5), (2, 1), (3, 1), (2, .5), (1, .5), (0, 1), (0, 2)]
    kr = [0, 5, 3, 0, 0, -2, 5, 0]
    for bl in range(5):
        t = bl*16
        for i in range(4):
            r = A-12+kr[(bl % 2)*4+i]; p.n(3, t+i*4, r-12, 1.8, 82); p.n(3, t+i*4+2.5, r-5, 1.2, 70); ar = [0, 7, 12, 15 if kr[(bl % 2)*4+i] in (0, 5) else 16, 12, 7, 12, 7]; [p.n(0, t+i*4+j*.5, r+x, .6, 62+(j % 4 == 0)*14) for j, x in enumerate(ar)]; pad(p, 4, t+i*4, 4, [r+12, r+19], 44)
        if bl in (1, 2, 4): ezgi(p, 1, t, A+12, HUS, a+b, 80, 1, True)
        if bl in (3,): ezgi(p, 1, t, A+12, HUS, c+d, 84, 1, True)
        if bl in (2, 3, 4): ezgi(p, 2, t, A+12, HUS, (a+b) if bl != 3 else (c+d), 54)
        if bl: ritim(p, t, (4, 4), {60: [(0, .8), (2, .6), (2.5, .5)], 61: [(1, .5), (3, .55), (3.5, .4)], 54: [(1, .28), (3, .28)]}, 70)
    p.yaz('sehir', 80, .62)
def m_harita(): # yolculuk: 5/8 bozkır (mi)
    p = Parca(126, 8); p.calgi(0, 106, 92, 50); p.calgi(1, 110, 82, 80, 80); p.calgi(2, 48, 72); p.calgi(3, 32, 92); p.calgi(4, 60, 82, 70, 80); p.calgi(5, 77, 84, 90, 90); E = 52; O = 5
    a = [(0, 1), (0, .5), (1, .5), (2, 1), (4, 2), (3, 1), (2, .5), (3, .5), (2, 1), (0, 2)]; b = [(4, 1), (4, .5), (5, .5), (6, 1), (7, 2), (6, 1), (5, .5), (6, .5), (4, 3)]; c = [(3, 1), (2, .5), (1, .5), (2, 1), (0, 2), (-1, 1), (0, 1), (1, 1), (0, 2)]
    kr = [0, 0, -4, -2, 0, 3, -2, 0]
    for bl in range(8):
        t = bl*20
        for i in range(4):
            r = E-12+kr[(bl*4+i) % 8]; [p.n(3, t+i*O+x, r-12 if y == 0 else r-5, .8, 86-y*12) for x, y in ((0, 0), (1.5, 1), (3, 0), (4, 1))]; [p.n(0, t+i*O+j*.5, r+x, .45, 64+14*(j in (0, 3, 6))) for j, x in enumerate((0, 12, 7, 12, 7, 12, 0, 12, 7, 12))]; bl > 1 and pad(p, 2, t+i*O, O, [r+12, r+19, r+24], 48)
        m = [a+b, a+c, b+c, a+c][bl % 4]
        if bl > 0: ezgi(p, {1: 5, 2: 5, 3: 1, 4: 1, 5: 4, 6: 4, 7: 5}[bl], t, E+12 if bl != 5 else E, MIN, m, 80, 1, bl in (1, 2, 7)); bl in (6,) and ezgi(p, 1, t, E+12, MIN, m, 66)
        ritim(p, t, (O, 4), {41: [0, (3, .8)], 45: [(1.5, .55), (2, .5), (4, .6), (4.5, .5)], 54: [(1, .25), (2, .25), (3, .3), (4, .25)]}, 78 if bl else 60)
    p.yaz('harita', 160, .6)
def m_savas(): # mehter esintili savaş (re, 9/8 değil sağlam 4/4)
    p = Parca(138, 11); p.calgi(0, 48, 100); p.calgi(1, 61, 104, 50); p.calgi(2, 68, 88, 82); p.calgi(3, 43, 104); p.calgi(4, 47, 115); p.calgi(5, 52, 74); D = 50
    a = [(0, 1), (0, .5), (1, .5), (2, 1), (1, 1), (3, 1), (2, .5), (1, .5), (2, 1), (0, 1)]; b = [(4, 1), (4, .5), (5, .5), (4, 1), (3, 1), (2, .5), (3, .5), (2, .5), (1, .5), (0, 2)]; c = [(7, 1), (6, .5), (5, .5), (6, 1), (4, 1), (5, .5), (4, .5), (3, .5), (2, .5), (4, 2)]
    kr = [0, 0, 1, 0, 0, -2, 1, 0]
    for bl in range(8):
        t = bl*16
        for i in range(4):
            r = D-12+kr[(bl*4+i) % 8]; [p.n(3, t+i*4+j*.5, r+(12 if j in (3, 6) else 0), .4, 88 if j % 2 == 0 else 70) for j in range(8)]; [p.n(0, t+i*4+j*.5, r+12+x, .35, 72+(j in (0, 3, 6))*18) for j in range(8) for x in (0, 7)]; bl in (3, 6, 7) and pad(p, 5, t+i*4, 4, [r+12, r+19, r+24], 60)
        m = [a+b, a+b, b+c, c+b][bl % 4]
        if bl > 0: ezgi(p, 1 if bl in (1, 2, 5, 6, 7) else 2, t, D+12, HIC, m, 92, 2 if bl > 4 else 1); bl in (2, 6, 7) and ezgi(p, 2, t, D+12, HIC, m, 76); bl in (3, 7) and ezgi(p, 0, t, D+24, HIC, m, 84)
        ritim(p, t, (4, 4), {36: [0, (1.5, .8), (2, .9)], 41: [0, (2, .9), (3.5, .7)], 47: [(1, .8), (3, .85)], 38: [(1, .4), (1.25, .3), (1.5, .4), (3, .5), (3.25, .3), (3.5, .45), (3.75, .4)]}, 90); [p.n(4, t+i*4, 38, .8, 96) for i in range(4)]; bl % 2 == 0 and p.n(9, t, 49, 2, 84)
    p.yaz('savas', 128, .55)
def m_sefer(): # gerilimli hazırlık (sol nihavent/nikriz)
    p = Parca(100, 13); p.calgi(0, 48, 84); p.calgi(1, 104, 88, 46); p.calgi(2, 71, 84, 80, 80); p.calgi(3, 43, 96); p.calgi(4, 47, 105); G = 55
    a = [(0, .5), (2, .5), (3, 1), (4, 1.5), (3, .5), (2, 1), (1, .5), (2, .5), (0, 2)]; b = [(4, .5), (5, .5), (4, 1), (6, 1), (7, 1), (6, .5), (5, .5), (4, 1), (4, 2)]; kr = [0, 0, 5, 7]
    for bl in range(6):
        t = bl*16
        for i in range(4): r = G-12+kr[i]; [p.n(3, t+i*4+x, r-12, .7, 82) for x in (0, 1.5, 3)]; pad(p, 0, t+i*4, 4, [r, r+7, r+12+(3 if i != 3 else 4)], 50+bl*3); bl > 0 and [p.n(1, t+i*4+j*.5, ns(r, NIH, (0, 2, 4, 2, 4, 7, 4, 2)[j]) if i < 2 else r+(0, 7, 12, 7, 12, 7, 12, 7)[j], .45, 66) for j in range(8)]
        if bl in (1, 2, 4, 5): ezgi(p, 2, t, G+12, NIH, a+b if bl % 2 else b+a, 82, 1, True)
        ritim(p, t, (4, 4), {41: [0, (1.5, .6)], 47: [(2.5, .5), (3, .6)], 54: [(j*.5, .22) for j in range(8)]}, 74); p.n(4, t, 43, 2, 84)
    p.yaz('sefer', 96, .62)
def efektler():
    import numpy as np; from scipy.signal import butter, lfilter; from scipy.io import wavfile
    R = 44100; g = np.random.RandomState(3)
    def t(s): return np.arange(int(R*s))/R
    def zarf(n, a=.005, d=.2): q = np.arange(n)/R; return np.minimum(1, q/a)*np.exp(-np.maximum(0, q-a)/d)
    def gur(s): return g.randn(int(R*s))
    def sz(x, lo, hi): b, a = butter(2, [lo/(R/2), min(.98, hi/(R/2))], 'band'); return lfilter(b, a, x)
    def ton(f, s, d=.2, h=(1, .4, .2), a=.004, kay=0): q = t(s); ff = f*(1+kay*q/s); ph = 2*np.pi*np.cumsum(ff)/R*np.ones_like(q); return sum(k*np.sin(ph*(i+1)) for i, k in enumerate(h))*zarf(len(q), a, d)
    def can(f, s, d=.5): q = t(s); return sum(k*np.sin(2*np.pi*f*m*q)*np.exp(-q/(d/m**.6)) for m, k in ((1, 1), (2.01, .5), (3.02, .28), (4.7, .16), (6.8, .08)))*np.minimum(1, q/.002)
    def koy(L, s): o = np.zeros(int(R*s)); [o.__setitem__(slice(int(R*a), min(len(o), int(R*a)+len(x))), o[int(R*a):int(R*a)+len(x)]+x[:len(o)-int(R*a)]*v) for a, x, v in L]; return o
    def yank(x, s=.35, k=.25): n = int(R*s); ir = g.randn(n)*np.exp(-np.arange(n)/R/(s/4)); y = np.fft.irfft(np.fft.rfft(x, len(x)+n)*np.fft.rfft(ir, len(x)+n), len(x)+n); y /= abs(y).max()+1e-9; o = np.zeros(len(x)+n); o[:len(x)] = x; return o+y*k*abs(x).max()
    E = {}
    E['tik'] = koy([(0, ton(520, .09, .02, (1, .3)), 1), (0, sz(gur(.03), 1500, 6000)*zarf(int(R*.03), .001, .008), .5)], .1)
    E['ac'] = yank(koy([(0, sz(gur(.22), 500, 3000)*np.sin(np.pi*t(.22)/.22)**2, .35), (.03, ton(392, .2, .07), .5), (.09, ton(587, .25, .09), .5)], .35), .25, .2)
    E['kapa'] = koy([(0, ton(494, .15, .05), .5), (.05, ton(330, .2, .07), .5)], .25)
    E['topla'] = yank(koy([(i*.045, can(1180*2**(x/12), .3, .10), .5) for i, x in enumerate((0, 4, 7))], .5), .3, .2)
    E['altin'] = yank(koy([(i*.05+g.uniform(0, .02), can(g.uniform(2300, 3600), .25, .06), .4) for i in range(7)], .7), .2, .15)
    E['insa'] = yank(koy([(i*.21, sz(gur(.12), 300, 2600)*zarf(int(R*.12), .001, .022)+ton(190, .12, .035, (1, .5)), 1-.1*i) for i in range(3)], .75), .25, .25)
    E['bitti'] = yank(koy([(i*.10, ton(f, .7, .28, (1, .5, .25, .12)), .5) for i, f in enumerate((587, 740, 880, 1175))], 1.2), .6, .35)
    E['seviye'] = yank(koy([(i*.09, ton(f, .9, .35, (1, .6, .35, .2, .1)), .45) for i, f in enumerate((294, 370, 440, 587, 740, 880))]+[(.55, can(1760, .9, .4), .25)], 1.6), .8, .4)
    kl = lambda f: koy([(0, sum(k*np.sin(2*np.pi*f*m*t(.35))*np.exp(-t(.35)/.07) for m, k in ((1, 1), (1.47, .8), (2.09, .6), (2.56, .5), (3.9, .3))), .4), (0, sz(gur(.05), 2500, 9000)*zarf(int(R*.05), .001, .012), .7)], .35)
    E['kilic1'] = yank(kl(1450), .2, .15); E['kilic2'] = yank(kl(1820), .2, .15); E['kilic3'] = yank(kl(1180), .2, .15)
    E['ok'] = koy([(0, sz(gur(.28), 900, 5000)*np.exp(-((t(.28)-.05)/.06)**2), .8), (0, ton(150, .1, .03, (1, .5, .3)), .5)], .3)
    E['carpma'] = yank(koy([(0, ton(75, .5, .13, (1, .5, .2), kay=-.5), 1), (0, sz(gur(.4), 60, 900)*zarf(int(R*.4), .002, .09), 1.1)], .6), .4, .3)
    E['yetenek'] = yank(koy([(0, sz(gur(.5), 300, 5000)*np.minimum(1, t(.5)/.35)**2*(t(.5) < .42), .5), (.38, ton(110, .8, .25, (1, .6, .3), kay=-.4), 1), (.38, can(660, .9, .3), .3), (.38, sz(gur(.5), 200, 4000)*zarf(int(R*.5), .002, .12), .8)], 1.3), .7, .4)
    dav = lambda v=1: ton(92, .5, .14, (1, .5, .2), kay=-.3)*v+sz(gur(.5), 80, 700)*zarf(int(R*.5), .002, .04)*.5*v
    E['yuru'] = yank(koy([(0, dav(), 1), (.22, dav(), .6), (.44, dav(), .9)], .95), .5, .3)
    q = t(1.5); bz = lambda f, s, v: (lambda q: sum(np.sin(2*np.pi*f*(i+1)*q+.02*np.sin(2*np.pi*5.5*q)*(i+1))*k for i, k in enumerate((1, .8, .6, .4, .25, .15)))*np.minimum(1, q/.05)*np.minimum(1, (s-q)/.12)*v)(t(s))
    E['boru'] = yank(koy([(0, bz(220, .35, .4), 1), (.36, bz(220, .16, .4), 1), (.54, bz(330, .85, .5), 1), (.54, bz(220, .85, .25), 1)], 1.5), .9, .45)
    E['zafer'] = yank(koy([(0, bz(294, .22, .4), 1), (.24, bz(294, .22, .4), 1), (.48, bz(294, .22, .4), 1), (.72, bz(440, .5, .45), 1), (.72, bz(294, .5, .3), 1), (1.24, bz(392, .25, .4), 1), (1.5, bz(440, 1.0, .45), 1), (1.5, bz(587, 1.0, .4), 1), (1.5, bz(294, 1.0, .3), 1), (0, dav(), .8), (.72, dav(), .9), (1.5, dav(), 1.1)], 2.7), 1.0, .45)
    E['yenilgi'] = yank(koy([(0, bz(220, .6, .4), 1), (.62, bz(208, .6, .38), 1), (1.24, bz(165, 1.2, .4), 1), (0, dav(), .8), (1.24, dav(), .9)], 2.6), 1.0, .45)
    E['sandik'] = yank(koy([(0, sz(gur(.5), 200, 1400)*np.sin(np.pi*t(.5)/.5)*(.5+.5*np.sin(2*np.pi*17*t(.5))), .6), (.45, can(880, 1, .35), .4), (.52, can(1109, 1, .35), .4), (.59, can(1319, 1, .35), .4), (.68, can(1760, 1.1, .4), .4)], 1.8), .8, .45)
    E['efsane'] = yank(koy([(0, dav(), 1.2), (.0, bz(147, 1.8, .3), 1)]+[(.1+i*.08, can(440*2**(x/12), 1.4, .5), .35) for i, x in enumerate((0, 4, 7, 11, 12, 16, 19, 24))]+[(.75, bz(294, 1.2, .35), 1), (.75, bz(440, 1.2, .35), 1), (.75, bz(587, 1.2, .3), 1)], 2.4), 1.2, .5)
    E['uyari'] = yank(koy([(i*.42, ton(f, .4, .16, (1, .7, .5, .3)), .7) for i, f in enumerate((440, 349, 440, 349))], 1.8), .4, .3)
    E['hata'] = koy([(0, ton(196, .16, .05, (1, .6, .4)), .8), (.11, ton(165, .2, .06, (1, .6, .4)), .8)], .3)
    E['at'] = koy([(a, sz(gur(.07), 250, 1600)*zarf(int(R*.07), .001, .014)+ton(170, .07, .018), v) for a, v in ((0, 1), (.09, .6), (.18, .9), (.40, .8), (.49, .6), (.58, .9))], .7)
    E['arastir'] = yank(koy([(i*.07, can(f, .6, .22), .4) for i, f in enumerate((784, 988, 1175, 1568))], 1.0), .6, .4)
    def yaz(kv):
        k, x = kv; x = x/(abs(x).max()+1e-9)*.82; d = tempfile.mkdtemp(); wavfile.write(d+'/a.wav', R, (x*32767).astype('int16')); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', d+'/a.wav', '-ac', '1', '-c:a', 'libvorbis', '-q:a', '3', f'{KOK}/e_{k}.ogg'], check=True)
    list(ThreadPoolExecutor(2).map(yaz, E.items())); print(len(E), 'efekt')
if __name__ == '__main__':
    if sys.argv[1] == 'efekt': efektler()
    else: list(ThreadPoolExecutor(2).map(lambda f: f(), [m_giris, m_sehir, m_harita, m_savas, m_sefer]))
