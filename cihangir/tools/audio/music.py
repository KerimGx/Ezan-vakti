"""Medeniyetlerin müzikleri. Her parça: ana karışım + aynı uzunlukta savaş vurmalıları katmanı."""
import sys, numpy as np, soundfile as sf, os
from synth import *
def wr(f, x, q):
    with sf.SoundFile(f, 'w', SR, x.shape[1] if x.ndim > 1 else 1, format='OGG', subtype='VORBIS', compression_level=q) as h:
        for i in range(0, len(x), 8192): h.write(x[i:i + 8192])
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/snd')
class Song:
    def __init__(s, bpm, bars, bpb=4): s.spb = 60 / bpm; s.bars = bars; s.bpb = bpb; s.dur = bars * bpb * s.spb; s.m = Mix(s.dur); s.b = Mix(s.dur); s.r = np.random.RandomState(4)
    def t(s, bar, beat=0.): return (bar * s.bpb + beat) * s.spb
    def mel(s, bar, txt, ins, g=.5, pan=0., rev=.35, tr=0, **k): s.m.add(voice(txt, s.spb, ins, tr, **k), s.t(bar), g, pan, rev); assert abs(beats(txt) % s.bpb) < 1e-6 or 1, (bar, beats(txt))
    def cho(s, bar, txt, ins, g=.5, rev=.5, tr=0, n=4, pan=0., wide=.7, seed=0):
        for i, v in enumerate(choir(txt, s.spb, ins, tr, n, 1., seed)): s.m.add(v, s.t(bar), g, pan + wide * (i / max(1, n - 1) * 2 - 1), rev)
    def arp(s, bar, txt, g=.35, pan=0., rev=.2, hum=.012, dyn=.18, mix=None, **k):
        t = 0.
        for m, d, o in parse(txt):
            if m is not None:
                v = 1 - s.r.rand() * dyn; tt = s.t(bar, t) + s.r.rand() * hum
                if o: (mix or s.m).add(pluck(m + (1 if k.get('orn1') else 2), **{q: w for q, w in {**k, 'dur': .12}.items() if q != 'orn1'}), tt - .07, g * v * .6, pan, rev)
                (mix or s.m).add(pluck(m, **{q: w for q, w in k.items() if q != 'orn1'}), tt, g * v, pan, rev)
            t += d
    def per(s, bars, pat, kit, g=1., rev=.18, battle=False, hum=.006):
        """pat: ölçü başına onaltılık ızgara; harf -> kit"""
        st = s.bpb / len(pat.replace(' ', '')); mx = s.b if battle else s.m
        for b in bars:
            for i, c in enumerate(pat.replace(' ', '')):
                if c in '.-': continue
                f, a, p = kit[c.lower()]; v = (1. if c.isupper() else .6) * (1 - s.r.rand() * .14); mx.add(f(v), max(0, s.t(b, i * st) + s.r.rand() * hum), a * g, p, rev)
    def save(s, name, target=.12, rt=2.2, damp=4200, bt=.13):
        os.makedirs(OUT, exist_ok=True); x = s.m.out(rt, damp, target); wr(f'{OUT}/{name}.ogg', x, .62)
        if np.abs(s.b.L).max() > 0: y = s.b.out(1.5, 3600, bt, mono=True); wr(f'{OUT}/{name}_b.ogg', y, .72)
        print(name, round(s.dur, 2), 'pk', np.abs(x).max().round(2), [os.path.getsize(f'{OUT}/{name}{q}.ogg') // 1024 for q in ('', '_b') if os.path.exists(f'{OUT}/{name}{q}.ogg')])
UD = dict(dur=1.5, bright=.42, damp=.9945, pos=.13, body=(170, 380)); KAN = dict(dur=2.2, bright=.75, damp=.9972, pos=.08, body=(400, 900)); KOP = dict(dur=1.1, bright=.6, damp=.992, pos=.1, body=(240, 560)); LYR = dict(dur=2.4, bright=.5, damp=.9965, pos=.25, body=(260, 520)); LUT = dict(dur=1.9, bright=.5, damp=.9955, pos=.2, body=(200, 430)); KOTO = dict(dur=3., bright=.7, damp=.9972, pos=.07, body=(300, 700)); SHAM = dict(dur=.8, bright=.85, damp=.988, pos=.05, body=(500, 1200), buzz=.4); HARP = dict(dur=3., bright=.35, damp=.9975, pos=.3, body=(200, 420))
def menu():
    s = Song(76, 24); R = range
    s.cho(0, 'd3 16 d3 16 bb2 8 c3 8 d3 16 bb2 8 a2 8 d3 24', 'ooh', .2, n=4); s.mel(0, 'd2 32 bb1 8 c2 8 d2 16 bb1 8 a1 8 d2 24 ', 'cello', .22, 0, .3)
    s.mel(2, '*a4 3 bb4 .5 a4 .5 | g4 1 f4 1 *e4 2 | f4 1.5 g4 .5 a4 1 f4 1 | *e4 1 d4 3', 'ney', .34, -.15, .55)
    for b, t in ((0, 'd3 1 a3 1 d4 1 a3 1'), (1, 'd3 1 a3 1 eb4 1 d4 1'), (2, 'd3 .5 a3 .5 d4 1 f4 1 d4 1'), (3, 'c3 .5 g3 .5 c4 1 e4 1 c4 1'), (4, 'bb2 .5 f3 .5 bb3 1 d4 1 bb3 1'), (5, 'a2 .5 e3 .5 a3 1 c#4 1 a3 1'), (6, 'd3 .5 a3 .5 d4 .5 f4 .5 a4 1 f4 1'), (7, 'd3 .5 a3 .5 d4 .5 f#4 .5 a4 1 r 1')): s.arp(b, t, .26, .3, .35, **UD)
    TH = 'd4 1.5 e4 .5 f4 1 a4 1 | g4 1.5 f4 .5 e4 2 | f4 1.5 g4 .5 a4 1 d5 1 | c5 1.5 bb4 .5 a4 2'; TH2 = 'bb4 1.5 a4 .5 g4 1 f4 1 | a4 1.5 g4 .5 f4 1 e4 1 | f4 1 g4 1 e4 1 c#4 1 | d4 4'
    s.mel(8, TH, 'horn', .36, .2, .5, -12); s.mel(12, TH2, 'horn', .36, .2, .5, -12); s.mel(12, TH2, 'bow', .16, -.3, .5); s.mel(16, TH, 'boru', .2, .25, .5); s.cho(16, TH, 'aah', .3, n=5); s.mel(16, TH, 'bow', .2, -.4, .45); s.mel(20, TH2, 'boru', .2, .25, .5); s.cho(20, TH2, 'aah', .3, n=5, seed=3); s.mel(20, TH2, 'bow', .2, -.4, .45)
    CH = [('d3', 'a3', 'd4', 'f4'), ('c3', 'g3', 'c4', 'e4'), ('bb2', 'f3', 'bb3', 'd4'), ('f3', 'a3', 'c4', 'f4'), ('g2', 'd3', 'bb3', 'd4'), ('d3', 'a3', 'd4', 'f4'), ('bb2', 'e3', 'a3', 'c#4'), ('d3', 'a3', 'd4', 'a4')]
    for i in R(16): c = CH[i % 8]; s.arp(8 + i, ' '.join(f'{c[j]} .5' for j in (0, 1, 2, 3, 2, 1, 2, 3)), .15, -.35, .3, **KAN); s.mel(8 + i, f'{c[0]} 4', 'cello', .2, .1, .3, -12, seed=i)
    K = dict(d=(kos, .7, 0), t=(tek, .16, .25), m=(dum, .5, -.1), z=(zil, .16, -.3), c=(cevgan, .12, .4))
    s.per([4, 6], 'D....... D.......', K); s.per([7], 'D.....d. D.d.d.d.', K); s.per(R(8, 16), 'D...m.t. D.m.t.t.', K); s.per(R(16, 24), 'D.t.m.tt D.m.tdtt', K); s.per([8, 12, 16, 20], 'Z...............', K); s.per(R(16, 24), 'c...c...c...c...', K); s.save('menu', .125)
def osm():
    s = Song(92, 28); R = range; bq = 'bq4'
    # Hüseyni: d e(q) f g a b(q) c d ; Hicaz bölümü: d eb f# g a bb c d
    A = '*a4 1 a4 .5 bq4 .5 c5 1 bq4 .5 a4 .5 | g4 1 a4 .5 g4 .5 f4 1 *e4 1 | f4 .5 g4 .5 a4 1 g4 .5 f4 .5 eq4 1 | d4 1.5 eq4 .5 d4 2'; B = 'd5 1 *d5 .5 c5 .5 bq4 1 c5 1 | a4 1 bq4 .5 a4 .5 g4 1 a4 1 | f4 .5 g4 .5 a4 .5 bq4 .5 a4 1 g4 .5 f4 .5 | *eq4 1 d4 3'
    H = 'd5 1 *c5 .5 bb4 .5 a4 1 bb4 1 | a4 .5 g4 .5 f#4 1 *g4 1 a4 1 | bb4 .5 a4 .5 g4 .5 f#4 .5 *eb4 1 f#4 1 | g4 .5 f#4 .5 eb4 .5 f#4 .5 d4 2'
    s.mel(0, A, 'ney', .4, -.1, .5); s.mel(4, B, 'ney', .4, -.1, .5); s.arp(0, 'd3 1 a3 .5 d4 .5 a3 1 d3 1 ' * 8, .3, .35, .25, **UD)
    s.arp(4, B.replace('*', ''), .2, -.35, .3, 0.01, **KAN)
    for b, X in ((8, A), (12, B)): s.mel(b, X, 'zurna', .25, .25, .35); s.mel(b, X, 'zurna', .19, -.3, .35, seed=4, det=.06); s.mel(b, X, 'boru', .26, 0, .35, -12); s.arp(b, X.replace('*', ''), .26, .3, .2, **UD)
    s.mel(16, H, 'kaval', .3, .1, .5); s.arp(16, H, .28, .35, .25, orn1=1, **UD); s.arp(16, ' '.join(f'{n} .25' for n in ('d4 a4 d5 a4 ' * 4 + 'g4 bb4 d5 bb4 ' * 2 + 'd4 f#4 a4 f#4 ' * 2 + 'g4 bb4 d5 bb4 ' * 2 + 'eb4 g4 bb4 g4 ' * 2 + 'd4 g4 bb4 g4 ' * 2 + 'd4 f#4 a4 d5 ' * 2).split()), .13, -.4, .35, **KAN)
    for b, X in ((20, H), (24, A)): s.mel(b, X, 'zurna', .25, .25, .35); s.mel(b, X, 'zurna', .19, -.3, .35, seed=5, det=-.05); s.mel(b, X, 'boru', .28, 0, .35, -12); s.arp(b, X, .24, .3, .2, orn1=1, **UD)
    s.mel(0, 'd3 32', 'cello', .14, 0, .3); s.mel(8, 'd3 16 g2 4 a2 4 f2 4 d2 4 d3 16 d3 16 d3 16', 'cello', .15, 0, .3)
    K = dict(k=(kos, .6, 0), d=(dum, .5, .05), t=(tek, .15, .25), n=(slap, .12, -.35), z=(zil, .14, -.25), c=(cevgan, .13, .4), b=(bendir, .4, .1), s=(slap, .16, .2))
    s.per(list(R(0, 8)) + list(R(16, 20)), 'B...s.s. b.b.s...', K); M = [*R(8, 16), *R(20, 28)]; s.per(M, 'K.n.t.t. K.d.t.nn', K); s.per(M, 'z.......c...c...', K); s.per([8, 12, 20, 24], 'Z...............', K); s.per([7, 19], '........d.d.dddd', K)
    s.per(R(28), 'K.ttD.tt K.D.D.tt', K, 1., battle=True); s.per(R(28), 'c...z...c...z...', K, .8, battle=True); s.save('osm')
def gok():
    s = Song(104, 32); R = range
    A = 'd4 2 f4 1 g4 1 | a4 3 g4 1 | f4 1 g4 1 d4 1 c4 1 | d4 4'; B = 'a4 1.5 c5 .5 d5 2 | c5 1 a4 1 g4 2 | a4 1 g4 1 f4 1 d4 1 | c4 1 d4 3'; C = 'd5 2 f5 1 d5 1 | c5 1.5 a4 .5 c5 2 | g4 1 a4 1 c5 1 a4 1 | g4 1 f4 1 d4 2'
    s.cho(0, 'd2 32 d2 32', 'ohm', .24, .4, n=3, wide=.4); s.cho(16, 'd2 32 d2 32', 'ohm', .24, .4, n=3, wide=.4, seed=4); th = 'r 4 d6 2 e6 1 f#6 1 a6 3 f#6 1 e6 2 d6 2 r 4 a5 1 d6 2 e6 1 d6 4 a5 4'; s.mel(0, th, 'recorder', .05, .2, .7); s.mel(16, th, 'recorder', .05, -.2, .7)
    s.mel(4, A, 'morin', .34, -.2, .4); s.mel(8, B, 'morin', .34, -.2, .4); s.mel(12, A, 'morin', .3, -.2, .4); s.mel(12, A, 'kaval', .2, .3, .5, 12); s.mel(16, C, 'morin', .34, -.2, .4); s.mel(20, B, 'morin', .34, -.2, .4); s.mel(24, C, 'kaval', .3, .2, .5); s.mel(24, C, 'morin', .22, -.3, .4, -12); s.mel(28, A, 'morin', .34, -.2, .4)
    G = {'d': 'd3 .5 d4 .25 d4 .25 a3 .5 d4 .25 d4 .25 d3 .5 d4 .25 d4 .25 c4 .5 a3 .5', 'g': 'g3 .5 d4 .25 d4 .25 g3 .5 d4 .25 d4 .25 g3 .5 d4 .25 d4 .25 f4 .5 d4 .5', 'c': 'c3 .5 c4 .25 c4 .25 g3 .5 c4 .25 c4 .25 c3 .5 c4 .25 c4 .25 d4 .5 c4 .5', 'f': 'f3 .5 c4 .25 c4 .25 a3 .5 c4 .25 c4 .25 f3 .5 c4 .25 c4 .25 d4 .5 c4 .5'}
    for i, c in enumerate('dddd ddfd dcgd ddfd ddfd dfgd dcgd ddfd'.replace(' ', '')): s.arp(i, G[c], .27, .35, .16, **KOP)
    for i in R(12, 32): s.arp(i, 'd5 .75 a4 .25 d5 .5 f5 .5 d5 .75 c5 .25 a4 1' if i % 2 == 0 else 'c5 .75 a4 .25 g4 .5 a4 .5 d5 2', .1, -.45, .3, **KOP)
    K = dict(b=(bendir, .5, 0), s=(slap, .13, .25), k=(kos, .55, 0), h=(lambda v: shaker(v), .16, -.3), d=(dum, .5, 0))
    s.per(R(4, 32), 'B.sbb.sb b.sbb.ss', K); s.per(R(8, 32), 'h.hhh.hh h.hhh.hh', K); s.per(R(0, 32, 4), 'K...............', K); s.per(R(12, 32), 'D.......d.......', K, .8)
    s.per(R(32), 'D.ddK.dd D.ddK.dd', K, battle=True); s.per(R(32), 's.sss.ss s.sss.ss', K, battle=True); s.save('gok', rt=1.8)
def vik():
    s = Song(78, 24); R = range
    A = 'd4 1 e4 .5 f4 .5 g4 1 a4 1 | f4 1 e4 1 d4 2 | c4 1 d4 .5 e4 .5 f4 1 d4 1 | e4 1 c4 1 d4 2'; B = 'a4 1.5 b4 .5 c5 1 a4 1 | g4 1 e4 1 g4 2 | f4 1 g4 .5 a4 .5 g4 .5 f4 .5 e4 1 | d4 1 c4 1 d4 2'
    s.mel(0, 'd3 16 d3 8 c3 8 d3 8 g2 8 d3 16 d3 16 f3 8 c3 8', 'talh', .13, -.3, .3); s.mel(0, 'a3 16 a3 8 g3 8 a3 8 g3 8 a3 16 a3 16 a3 8 g3 8', 'talh', .09, .3, .3, seed=3)
    s.mel(0, 'd3 3 a3 1 | d3 4 | c3 3 g3 1 | d3 4', 'horn', .4, .1, .65); s.mel(4, A, 'talh', .27, -.15, .4); s.mel(8, B, 'talh', .27, -.15, .4); s.cho(8, 'd3 4 c3 4 f3 4 d3 4', 'ohm', .26, n=5, seed=2); s.cho(12, A, 'ohm', .4, .5, -12, 6, seed=5); s.mel(12, A, 'horn', .2, .3, .5, -12); s.cho(16, B, 'ohm', .4, .5, -12, 6, seed=6); s.mel(16, B, 'talh', .22, -.25, .4); s.mel(20, A, 'talh', .24, -.15, .4); s.mel(20, 'd3 4 c3 4 f3 4 d3 4', 'horn', .3, .2, .6); s.cho(20, 'd3 4 c3 4 a2 4 d3 4', 'ooh', .26, n=4, seed=9)
    L = {'d': 'd4 .5 a4 .5 d5 .5 a4 .5 e5 .5 a4 .5 d5 .5 a4 .5', 'c': 'c4 .5 g4 .5 c5 .5 g4 .5 e5 .5 g4 .5 c5 .5 g4 .5', 'f': 'f4 .5 a4 .5 c5 .5 a4 .5 f5 .5 a4 .5 c5 .5 a4 .5', 'g': 'g3 .5 d4 .5 g4 .5 d4 .5 b4 .5 d4 .5 g4 .5 d4 .5', 'a': 'a3 .5 e4 .5 a4 .5 e4 .5 c5 .5 e4 .5 a4 .5 e4 .5'}
    for i, c in enumerate('ddcd ddca dgfd dfca dcfd ddcd'.replace(' ', '')): s.arp(i, L[c], .2, .35, .35, **LYR)
    K = dict(k=(kos, .8, 0), b=(bendir, .35, -.2), s=(slap, .1, .3), t=(taiko, .5, .1))
    s.per(R(2, 24), 'K.....k. K.......', K); s.per(R(4, 24), 'b..bb.s. b..bb.s.', K); s.per(R(12, 20), 'T...t.t. T...t...', K)
    s.per(R(24), 'K.ktK.kt K.ktKtkt', K, battle=True); s.per(R(24), 's.s.s.ss s.s.ssss', K, battle=True); s.save('vik', rt=3., damp=3600)
def biz():
    s = Song(70, 22); R = range
    A = 'd4 2 *eb4 1 f#4 1 | g4 2 a4 1 g4 1 | *f#4 1.5 eb4 .5 f#4 1 eb4 1 | d4 4'; B = 'a4 2 *bb4 1 a4 1 | g4 1 a4 1 bb4 1 c5 1 | d5 1.5 c5 .5 bb4 1 a4 1 | *g4 1 f#4 1 g4 2 | a4 1 g4 .5 f#4 .5 eb4 1 f#4 1 | eb4 1 d4 3'
    for b, d in ((0, 'd3 40'), (10, 'd3 16 g2 8 d3 24')): s.cho(b, d, 'ohm', .24, .6, n=4, seed=b); s.cho(b, d, 'ohm', .18, .6, -12, n=2, seed=b + 3, wide=.2)
    s.cho(1, A, 'aah', .34, .65, -5 + 5 - 12, n=3, wide=.35, seed=1); s.cho(5, B, 'aah', .36, .65, -12, n=4, wide=.4, seed=2); s.mel(5, B, 'bow', .14, .35, .5); s.mel(11, A, 'bow', .26, .2, .5); s.cho(15, B, 'aah', .3, .65, 0, n=5, wide=.8, seed=7); s.cho(15, B, 'aah', .3, .65, -12, n=4, wide=.5, seed=8)
    P = {'d': 'd4 .5 a4 .5 d5 .5 a4 .5 f#4 .5 a4 .5 d5 .5 a4 .5', 'g': 'g3 .5 d4 .5 g4 .5 bb4 .5 d5 .5 bb4 .5 g4 .5 d4 .5', 'e': 'eb4 .5 g4 .5 bb4 .5 g4 .5 eb4 .5 g4 .5 bb4 .5 g4 .5', 'a': 'd4 .5 f#4 .5 a4 .5 c5 .5 a4 .5 f#4 .5 d4 .5 a3 .5'}
    for i, c in enumerate('d dgad dgegad dgad dgegad d'.replace(' ', '')): s.arp(i, P[c], .19, -.35, .4, **KAN)
    for i in (0, 5, 11, 15): s.m.add(bell(50, 6.), s.t(i), .2, .35, .5)
    for i in (1, 7, 13, 17, 21): s.m.add(bell(62, 4.), s.t(i, 2), .07, -.4, .5)
    K = dict(k=(kos, .55, 0), b=(bendir, .35, -.1), s=(slap, .1, .25), d=(dum, .5, 0), z=(zil, .12, -.3)); s.per(R(5, 22), 'K......b ..b.s...', K); s.per(R(15, 21), 'd...b.s. d.b.s.s.', K); s.per(R(22), 'D.s.D.ss D.D.s.ss', K, battle=True); s.per(R(22), 'K.......K.......', K, battle=True); s.per(R(0, 22, 2), 'Z...............', K, battle=True); s.save('biz', rt=3.6, damp=3800)
def ing():
    s = Song(112, 48, 3); R = range
    A = 'd4 1 a4 1 a4 1 | b4 .5 a4 .5 g4 1 a4 1 | f4 1 g4 .5 f4 .5 e4 1 | c4 1 e4 1 g4 1 | d4 1 a4 1 a4 1 | b4 .5 c5 .5 d5 1 a4 1 | g4 .5 f4 .5 e4 1 c4 1 | d4 3'; B = 'd5 1.5 c5 .5 b4 1 | a4 1 g4 1 a4 1 | b4 .5 c5 .5 d5 1 g4 1 | a4 2 g4 1 | f4 1 a4 1 g4 .5 f4 .5 | e4 1 g4 1 f4 .5 e4 .5 | d4 1 e4 1 c4 1 | d4 3'
    s.mel(8, A, 'recorder', .3, .1, .4, 12); s.mel(16, B, 'recorder', .3, .1, .4, 12); s.mel(24, A, 'bow', .3, -.2, .4); s.mel(32, B, 'bow', .28, -.2, .4); s.mel(32, B, 'recorder', .2, .25, .4, 12); s.mel(40, A, 'recorder', .28, .1, .4, 12); s.mel(40, A, 'horn', .22, -.3, .5, -12); s.arp(0, A, .3, -.1, .3, **LUT); s.arp(24, A, .2, .35, .3, **LUT)
    for b in (0, 24): s.mel(b, 'd3 24 d3 24 d3 24', 'talh', .06, .3, .3, seed=b); s.mel(b, 'a3 24 a3 24 a3 24', 'talh', .045, -.3, .3, seed=b + 1)
    C = dict(d=('d3', 'a3', 'd4', 'f4'), g=('g2', 'd3', 'g3', 'b3'), c=('c3', 'g3', 'c4', 'e4'), f=('f2', 'c3', 'a3', 'c4'), a=('a2', 'e3', 'a3', 'c4')); H = 'dgfcdgcd dggdfcdd'.replace(' ', '')
    for i in R(48): c = C[('dgfcdgcd' + 'dgfcdgcd' + 'gdgdfccd' + 'dgfcdgcd' + 'gdgdfccd' + 'dgfcdgcd')[i]]; s.arp(i, f'{c[0]} 1 {c[2]} .5 {c[3]} .5 {c[1]} .5 {c[3]} .5', .24 if i >= 8 else .14, .3, .25, **LUT); s.arp(i, f'{c[2]} 3', .12, -.4, .4, tr=0, **HARP) if 0 else None
    for i in R(16, 48): c = C[('gdgdfccd' + 'dgfcdgcd' + 'gdgdfccd' + 'dgfcdgcd')[i - 16]]; s.mel(i, f'{c[0]} 3', 'cello', .15, 0, .3, seed=i)
    K = dict(t=(tabor, .3, .15), b=(bendir, .4, -.1), h=(lambda v: shaker(v), .12, .35), d=(dum, .5, 0), k=(kos, .5, 0)); s.per(R(8, 48), 'B...t.t.t.tt', K); s.per(R(16, 48), 'h.h.h.h.h.h.', K); s.per([15, 31, 39], '....t.tttttt', K)
    s.per(R(48), 'D.ttD.ttD.tt', K, battle=True); s.per(R(0, 48, 2), 'K...........', K, battle=True); s.save('ing')
def jap():
    s = Song(66, 20); R = range
    # miyako-bushi: d eb g a bb
    s.mel(1, 'a4 3 bb4 .5 a4 .5 | g4 1 eb4 1 d4 2 | r 1 d4 1 g4 1 a4 1 | *bb4 1.5 a4 .5 g4 2', 'shaku', .4, -.1, .6); s.mel(7, 'd5 3 eb5 1 | d5 1 bb4 1 a4 2 | g4 1 a4 1 bb4 1 d5 1 | *a4 4', 'shaku', .4, -.1, .6); s.mel(13, 'a4 2 bb4 1 d5 1 | eb5 1.5 d5 .5 bb4 1 a4 1 | g4 1 a4 .5 g4 .5 eb4 1 d4 1 | d4 4', 'shaku', .4, -.1, .6)
    Q = ['d3 .5 a3 .5 d4 .5 eb4 .5 g4 1 a4 1', 'r 1 bb4 .5 a4 .5 g4 .5 eb4 .5 d4 1', 'g3 .5 d4 .5 g4 .5 a4 .5 bb4 1 a4 1', 'd3 .5 a3 .5 d4 1 r 1 d5 .25 bb4 .25 a4 .25 g4 .25', 'eb3 .5 bb3 .5 eb4 .5 g4 .5 bb4 1 g4 1', 'd3 .5 a3 .5 d4 .5 g4 .5 a4 2', 'g3 .5 d4 .5 bb4 .5 a4 .5 g4 1 d4 1', 'a2 .5 eb3 .5 a3 .5 d4 .5 eb4 .5 d4 .5 a3 1', 'd3 1 d4 1 a4 .5 bb4 .5 d5 1', 'd3 .5 a3 .5 d4 .5 a3 .5 d3 2']
    for i in R(20): s.arp(i, Q[i % 10], .34, .25, .35, **KOTO)
    for i in (4, 11, 17): s.m.add(strum([note(n) for n in 'd4 eb4 g4 a4 bb4 d5 eb5 g5'.split()], .045, **KOTO), s.t(i, 2.5), .2, -.3, .5)
    for b in (11, 12, 13, 14, 15, 16): s.arp(b, 'd3 .5 d4 .25 d4 .25 eb4 .5 d4 .5 a3 .5 d4 .5 g3 .5 a3 .5', .15, -.35, .2, **SHAM)
    s.mel(0, 'd2 16 g2 8 eb2 8 d2 16 d2 16 g2 8 d2 8', 'cello', .15, 0, .4); s.cho(10, 'd3 8 g3 8 eb3 8 d3 16', 'ooh', .18, .6, n=3)
    K = dict(t=(taiko, .8, 0), s=(shime, .13, .3), k=(kos, .5, 0), w=(lambda v: pluck(86, .2, v, .9, .95), .12, -.35)); s.per([0, 2, 4, 6, 8, 10], 'T.......t.......', K, rev=.35); s.per([5, 9], '........t...t.tt', K, rev=.3); s.per(R(11, 19), 'T...s.s.t.t.s.ss', K, rev=.3); s.per(R(1, 20, 2), '....w.........w.', K, rev=.4)
    s.per(R(20), 'T.ssT.s.T.TsT.ss', K, battle=True); s.per(R(20), 's.s.ssssS.s.ssss', K, .7, battle=True); s.save('jap', rt=3.2, damp=4600)
def sting():
    s = Song(100, 3); s.mel(0, 'd4 .5 d4 .25 d4 .25 f#4 .5 a4 .5 d5 6', 'boru', .3, .2, .5); s.mel(0, 'd3 1 a3 1 d4 6', 'horn', .3, -.2, .5); s.cho(0, 'r 2 d4 6', 'aah', .4, n=5); s.cho(0, 'r 2 f#4 6', 'aah', .3, n=3, seed=5); s.cho(0, 'r 2 a3 6', 'aah', .3, n=3, seed=6); K = dict(k=(kos, .8, 0), z=(zil, .25, 0), t=(tek, .2, .2)); s.per([0], 'K.ttK.ttK.......', K); s.per([0], '........Z.......', K); s.per([0], '..........k.k.k.', K); s.save('win', .15)
    s = Song(60, 3); s.mel(0, 'd4 1 c4 1 bb3 1 a3 5', 'morin', .4, -.1, .6); s.cho(0, 'd3 2 bb2 1 a2 5', 'ooh', .4, n=4); s.m.add(bell(50, 6.), 0, .3, 0, .5); s.m.add(bell(45, 6.), 3, .3, 0, .5); s.per([0], 'K...........K...', dict(k=(kos, .6, 0))); s.save('lose', .13)
if __name__ == '__main__':
    for n in sys.argv[1:]: globals()[n]()
