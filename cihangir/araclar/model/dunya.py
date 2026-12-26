"""Birlikler (parça animasyonlu) ve dünya haritası nesneleri."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from binalar import *
TEN = '#e8b48c'; DERI = '#6b4426'; CELIK = '#b9c0ca'; ALTIN = '#e3b341'; TK = '#c23a34'  # TK: takım rengi yer tutucu
def pv(**k): return k
# parçalar: 0 gövde,1 sol bacak,2 sağ bacak,3 silah kolu,4 kalkan kolu,5 baş
YAYA = [[0, 0, 0], [-.11, .46, 0], [.11, .46, 0], [.25, .84, 0], [-.25, .84, 0], [0, .95, 0]]
def govde(a, zirh, k, pelerin=False, etek=True, ten=TEN):
    """k: 1 bez, 2 zincir, 3 levha"""
    for i, x in ((1, -.11), (2, .11)):
        a.parca = i; a.cubuk((x, .48, 0), (x, .1, 0), .1, '#5a4634' if k < 3 else '#8d949e', n=6, r2=.075); a.kutu(x, 0, .04, .15, .13, .26, DERI, pah=.03)
    a.parca = 0; a.takim = 1; a.torna([(.24, .34), (.22, .5), (.2, .58), (.25, .82), (.16, .93), (.0, .95)], 9, TK, KUMAS); a.takim = 0
    a.torna([(.225, .53), (.24, .57), (.225, .61)], 9, DERI)
    if k >= 2: a.torna([(.235, .62), (.275, .82), (.18, .945), (.1, .96)], 9, zirh, KURSUN)
    if k >= 3:
        for q in (-1, 1): a.kure(q*.26, .86, 0, .115, zirh if k < 4 else ALTIN, n=7, m=4)
        a.torna([(.24, .78), (.283, .815), (.24, .85)], 9, ALTIN)
    if pelerin:
        a.takim = 1; a.sal = lambda x, y, z: max(0, .9-y)*.8; q = [(-.22, .9, -.17), (.22, .9, -.17), (.32, .28, -.34), (-.32, .28, -.34)]; a.cok(q, TK, KUMAS); a.cok(q[::-1], koyu(TK, .7), KUMAS); a.takim = 0; a.sal = None
def bas(a, tur, zirh, ten=TEN, sakal=None, y=0):
    a.parca = 5 if y == 0 else 7
    with a.it(T(0, y, 0)):
        a.kure(0, 1.14, 0, .2, ten, n=10, m=7)
        for q in (-1, 1): a.kure(q*.075, 1.15, .172, .028, '#2a1d16', n=5, m=4)
        if sakal: a.torna([(0, .93), (.13, .99), (.185, 1.08), (.17, 1.12)], 9, sakal, a0=0, a1=pi)
        if tur == 'migfer': a.torna([(.215, 1.17), (.22, 1.24), (.17, 1.36), (.05, 1.45), (0, 1.56)], 10, zirh); a.torna([(.215, 1.15), (.24, 1.18), (.215, 1.21)], 10, ALTIN if zirh == CELIK else DERI); a.kutu(0, 1.08, .2, .035, .16, .04, zirh)
        elif tur == 'tolga': a.torna([(.22, 1.05), (.225, 1.22), (.16, 1.36), (0, 1.41)], 10, zirh, a0=pi, a1=2*pi); a.torna([(.22, 1.18), (.2, 1.28), (.14, 1.37), (0, 1.41)], 10, zirh, a0=0, a1=pi); a.takim = 1; a.sal = None; [a.kutu(0, 1.36+.07*sin(i*.6+.5), -.16+i*.075, .07, .16, .08, TK) for i in range(5)]; a.takim = 0
        elif tur == 'kukuleta': a.takim = 1; a.torna([(.23, .98), (.235, 1.16), (.17, 1.34), (.0, 1.42)], 10, TK, KUMAS, a0=pi*.93, a1=2.07*pi); a.torna([(.225, 1.23), (.17, 1.34), (0, 1.42)], 10, TK, KUMAS, a0=0, a1=pi); a.takim = 0
        elif tur == 'sac': a.torna([(.212, 1.08), (.225, 1.2), (.16, 1.34), (0, 1.38)], 10, zirh, a0=pi*.95, a1=2.05*pi); a.torna([(.218, 1.24), (.16, 1.34), (0, 1.38)], 10, zirh, a0=0, a1=pi)
        elif tur == 'boynuz':
            a.torna([(.215, 1.17), (.21, 1.26), (.14, 1.36), (0, 1.4)], 10, zirh)
            for q in (-1, 1): a.cubuk((q*.19, 1.24, 0), (q*.33, 1.32, 0), .055, '#e9dfc6', n=5, r2=.04); a.cubuk((q*.33, 1.32, 0), (q*.36, 1.5, .02), .04, '#e9dfc6', n=5, r2=.008)
        elif tur == 'tac': a.torna([(.205, 1.2), (.215, 1.24), (.205, 1.29)], 10, ALTIN); [a.cubuk((.2*cos(t), 1.27, .2*sin(t)), (.225*cos(t), 1.4, .225*sin(t)), .035, ALTIN, n=4, r2=.008) for t in np.linspace(0, 2*pi, 8, False)]; a.torna([(.195, 1.2), (.16, 1.34), (0, 1.38)], 9, '#8f2433', KUMAS)
        elif tur == 'hasir': a.torna([(.4, 1.24), (.2, 1.3), (.16, 1.4), (0, 1.44)], 10, '#dcb659', SAZ, yumusak=False); a.torna([(.2, 1.23), (.4, 1.235)][::1], 10, '#9a7a35')
        elif tur == 'yemeni': a.takim = 1; a.torna([(.22, 1.0), (.23, 1.18), (.165, 1.34), (0, 1.39)], 10, TK, KUMAS, a0=pi*.93, a1=2.07*pi); a.torna([(.222, 1.25), (.165, 1.34), (0, 1.39)], 10, TK, KUMAS, a0=0, a1=pi); a.takim = 0
def kol(a, x, parca, zirh, k, y=0, uz=None):
    a.parca = parca; a.takim = 1; a.cubuk((x, .86+y, 0), (x*1.18, .66+y, .06), .085, TK, KUMAS, 6, .075); a.takim = 0
    a.cubuk((x*1.18, .67+y, .06), (x*1.08, .56+y, .24), .062, TEN if k < 2 else zirh, n=6, r2=.055); a.kure(x*1.08, .55+y, .27, .065, TEN, n=6, m=4)
def kilic(a, x, y, z, c=CELIK, boy=.62):
    a.cubuk((x, y-.1, z), (x, y+.06, z+.02), .025, DERI, n=4); a.kutu(x, y+.05, z+.02, .16, .035, .05, ALTIN); a.cubuk((x, y+.07, z+.02), (x, y+boy, z+.12), .045, c, n=4, r2=.012)
def piyade(a, k):
    z = {1: '#8a6a48', 2: CELIK, 3: '#cfd6e0'}[k]; govde(a, z, k, k == 3); bas(a, {1: 'sac', 2: 'migfer', 3: 'tolga'}[k], '#4a3020' if k == 1 else (z if k < 3 else ALTIN))
    kol(a, .25, 3, z, k); kilic(a, .27, .55, .28, CELIK, .7 if k > 1 else .58)
    kol(a, -.25, 4, z, k)
    with a.it(T(-.3, .62, .3), RX(pi/2)):
        a.takim = 1; a.torna([(.27, 0), (.24, .045), (.08, .09), (0, .1)], 12, TK, TAHTA); a.takim = 0; a.torna([(.24, .02), (.285, .03), (.29, -.01), (.26, -.03)], 12, ALTIN if k == 3 else ('#8d939c' if k == 2 else DERI)); a.kure(0, .1, 0, .07, ALTIN if k > 1 else CELIK, n=6, m=4); a.cok([(.27*cos(t), 0, .27*sin(t)) for t in np.linspace(0, 2*pi, 12, False)], '#5a3c22')
def yay(a, x, y, z, c='#7d5330'):
    p = [(x, y+.5*sin(t), z+.16*cos(t)-.02) for t in np.linspace(-pi/2, pi/2, 7)]; [a.cubuk(p[i], p[i+1], .025, c, n=4) for i in range(6)]; a.cubuk(p[0], p[-1], .008, '#efe6d0', n=3)
def okcu(a, k):
    z = {1: '#8a6a48', 2: '#7d5a3a', 3: CELIK}[k]; govde(a, z, k, k > 1); bas(a, {1: 'kukuleta', 2: 'kukuleta', 3: 'migfer'}[k], z)
    kol(a, -.25, 4, z, 1); yay(a, -.27, .58, .3, '#7d5330' if k < 3 else ALTIN); kol(a, .25, 3, z, 1); a.parca = 0
    a.cubuk((.1, .55, -.24), (.2, 1.02, -.22), .07, DERI, n=6, r2=.08); [a.cubuk((.2+q, 1.0, -.22), (.23+q, 1.17, -.22), .02, '#f3ead6', n=3) for q in (-.03, .0, .03)]
def binici(a, k, y=.72, tur='migfer', zirh=CELIK, pelerin=True, silah='mizrak', altin=False):
    a.parca = 7
    for q in (-1, 1): a.cubuk((q*.14, .55+y, 0), (q*.36, .32+y, .12), .1, '#5a4634', n=6, r2=.08); a.cubuk((q*.36, .33+y, .12), (q*.36, .05+y, .02), .075, DERI, n=6)
    a.takim = 1; a.torna([(.24, .44+y), (.22, .55+y), (.26, .82+y), (.16, .93+y), (0, .95+y)], 9, TK, KUMAS); a.takim = 0
    if k > 1: a.torna([(.24, .6+y), (.28, .82+y), (.18, .945+y), (.1, .96+y)], 9, zirh, KURSUN)
    if k > 2: [a.kure(q*.27, .87+y, 0, .12, ALTIN if altin else zirh, n=7, m=4) for q in (-1, 1)]
    if pelerin: a.takim = 1; a.sal = lambda x, yy, z: max(0, .9+y-yy)*.9; q = [(-.22, .9+y, -.17), (.22, .9+y, -.17), (.36, .3+y, -.5), (-.36, .3+y, -.5)]; a.cok(q, TK, KUMAS); a.cok(q[::-1], koyu(TK, .7), KUMAS); a.takim = 0; a.sal = None
    bas(a, tur, zirh if not altin else ALTIN, y=y)
    kol(a, .25, 8, zirh, k, y)
    if silah == 'mizrak': a.cubuk((.28, .3+y, -.35), (.28, 1.05+y, 1.25), .028, '#8a6238', n=5); a.cubuk((.28, 1.05+y, 1.25), (.28, 1.18+y, 1.52), .06, CELIK, n=4, r2=.008); a.takim = 1; a.cok([(.28, .98+y, 1.1), (.28, .74+y, .95), (.28, .92+y, .7)], TK, KUMAS); a.cok([(.28, .98+y, 1.1), (.28, .74+y, .95), (.28, .92+y, .7)][::-1], TK, KUMAS); a.takim = 0
    elif silah == 'kilic': kilic(a, .27, .56+y, .28, '#e6ebf2', .85)
    kol(a, -.25, 9, zirh, k, y)
    if silah != 'yok':
        with a.it(T(-.33, .62+y, .22), RY(-.6), RX(pi/2)): a.takim = 1; a.torna([(.22, 0), (.2, .04), (0, .08)], 10, TK, TAHTA); a.takim = 0; a.torna([(.2, .02), (.235, .02), (.21, -.02)], 10, ALTIN); a.cok([(.22*cos(t), 0, .22*sin(t)) for t in np.linspace(0, 2*pi, 10, False)], '#5a3c22')
ATP = [[0, 0, 0], [-.16, .98, .48], [.16, .98, .48], [-.16, .98, -.5], [.16, .98, -.5], [0, 1.1, .5], [0, 1.1, -.72], [0, 1.2, 0], [.25, 1.58, 0], [-.25, 1.58, 0]]
def suvari(a, k):
    a.takim = 0; at_model(a, {1: '#8a5a36', 2: '#5b3a26', 3: '#e4ddd0'}[k], TK, yele={1: '#3b2719', 2: '#1f1511', 3: '#a89c88'}[k])
    if k == 3: a.parca = 5; a.cubuk((0, 1.45, .84), (0, 1.62, 1.12), .15, '#cfd6e0', n=6, r2=.11); a.parca = 0; a.takim = 1; a.torna([(.0, 0)]*2, 3, TK) if 0 else None; a.takim = 0
    binici(a, k, tur={1: 'sac', 2: 'migfer', 3: 'tolga'}[k], zirh={1: '#4a3020', 2: CELIK, 3: '#cfd6e0'}[k], pelerin=k > 1)
def kumandan(a):
    at_model(a, '#efe9dd', TK, yele='#d6ccb8'); a.parca = 5; a.takim = 0; a.cubuk((0, 1.46, .85), (0, 1.63, 1.13), .15, ALTIN, n=6, r2=.11)
    a.parca = 0; a.it(T(0, 0, 0)); a.takim = 1; [a.cok(q, TK, KUMAS) for q in ([(-.33, 1.2, .35), (-.33, 1.2, -.6), (-.42, .55, -.55), (-.42, .55, .3)], [(.33, 1.2, -.6), (.33, 1.2, .35), (.42, .55, .3), (.42, .55, -.55)])]; a.takim = 0; a.cek()
    binici(a, 3, tur='tolga', zirh='#dfe5ee', silah='kilic', altin=True)
    a.parca = 7; a.bayrak(-.12, 1.4, -.24, 1.9, .85, .6, TK, a=pi, direk='#6b4526'); a.parca = 0
def izci(a): at_model(a, '#a9713f', TK); binici(a, 1, tur='kukuleta', zirh=DERI, silah='yok')
def barbar(a, k):
    z = '#6e5236'; ten = '#d9a07a'
    for i, x in ((1, -.12), (2, .12)): a.parca = i; a.cubuk((x, .48, 0), (x, .1, 0), .115, '#5d4630', n=6, r2=.09); a.kutu(x, 0, .04, .17, .16, .27, '#3f2c1c', pah=.03); a.torna_ = 0
    a.parca = 0; a.torna([(.28, .32), (.26, .5), (.23, .58)], 9, '#7a5a38', SAZ); a.torna([(.23, .57), (.29, .8), (.18, .94), (0, .96)], 9, ten); a.torna([(.25, .74), (.34, .84), (.2, .97), (.12, .99)], 9, '#8c7354', SAZ); a.torna([(.24, .54), (.26, .58), (.24, .62)], 9, '#2f2219')
    bas(a, 'boynuz' if k != 2 else 'sac', '#77706a' if k != 2 else '#7a3b1c', ten, sakal='#8a4a22')
    a.parca = 3; a.cubuk((.27, .86, 0), (.32, .66, .06), .085, ten, n=6); a.cubuk((.32, .67, .06), (.29, .56, .24), .07, ten, n=6); a.kure(.29, .55, .27, .07, ten, n=6, m=4)
    if k != 2: a.cubuk((.29, .35, .24), (.29, 1.1, .36), .03, '#6b4526', n=5); a.it(T(.29, 1.0, .36), RX(.15)); [a.cok(q, CELIK) for q in ([(.02, -.1, .02), (.02, -.17, .24), (.02, .17, .24), (.02, .1, .02)][::-1], [(-.02, -.1, .02), (-.02, -.17, .24), (-.02, .17, .24), (-.02, .1, .02)])]; a.cok([(-.02, -.17, .24), (.02, -.17, .24), (.02, .17, .24), (-.02, .17, .24)], '#e9edf2'); a.cek()
    a.parca = 4; a.cubuk((-.27, .86, 0), (-.32, .66, .06), .085, ten, n=6); a.cubuk((-.32, .67, .06), (-.29, .56, .24), .07, ten, n=6)
    if k != 2: a.it(T(-.32, .62, .3), RX(pi/2)); a.torna([(.27, 0), (.24, .04), (0, .07)], 10, '#7a5331', TAHTA); a.torna([(.24, .02), (.285, .02), (.26, -.03)], 10, '#4b4b50'); a.cok([(.27*cos(t), 0, .27*sin(t)) for t in np.linspace(0, 2*pi, 10, False)], '#3f2c1c'); a.kure(0, .07, 0, .07, '#77706a', n=6, m=4); a.cek()
    else: yay(a, -.29, .58, .3, '#5d4630')
def barbar_at(a): at_model(a, '#4b382c', None, yele='#1d1612'); a.parca = 0; a.kutu(0, 1.1, -.05, .64, .2, .7, '#8c7354', SAZ, pah=.08); binici(a, 1, tur='boynuz', zirh='#77706a', pelerin=False, silah='kilic')
def koylu(a, k):
    for i, x in ((1, -.1), (2, .1)): a.parca = i; a.cubuk((x, .48, 0), (x, .08, 0), .09, '#6d5a44', n=6, r2=.07); a.kutu(x, 0, .03, .14, .1, .24, DERI)
    a.parca = 0; a.takim = 1
    if k == 2: a.torna([(.33, .12), (.27, .4), (.18, .6), (.22, .82), (.14, .93), (0, .95)], 9, TK, KUMAS); a.takim = 0; a.torna([(.2, .57), (.215, .6), (.2, .63)], 9, '#f3ead6')
    else: a.torna([(.24, .36), (.21, .56), (.24, .82), (.15, .93), (0, .95)], 9, TK, KUMAS); a.takim = 0; a.torna([(.22, .54), (.235, .58), (.22, .62)], 9, DERI)
    bas(a, {1: 'hasir', 2: 'yemeni', 3: 'sac'}[k], '#4a3020', sakal='#5a4030' if k == 3 else None)
    for q, p in ((1, 3), (-1, 4)): a.parca = p; a.takim = 1; a.cubuk((q*.23, .86, 0), (q*.28, .66, .04), .075, TK, KUMAS, 6); a.takim = 0; a.cubuk((q*.28, .67, .04), (q*.25, .52, .16), .055, TEN, n=6); a.kure(q*.25, .51, .18, .06, TEN, n=6, m=4)
    if k == 3: a.parca = 3; a.cubuk((.25, .3, .16), (.25, .95, .26), .025, '#8a6238', n=4); a.kutu(.25, .92, .25, .1, .12, .3, '#77706a')
    if k == 2: a.parca = 4; a.it(T(-.27, .42, .2)); a.torna([(.1, 0), (.15, .12), (.14, .14)], 8, '#b98a4a', SAZ); a.cok([(.14*cos(-t), .13, .14*sin(-t)) for t in np.linspace(0, 2*pi, 8, False)], '#d8453a'); a.cek()
def kagni(a):
    at_model(a, '#7a5231', None); a.parca = 0; a.it(T(0, 0, -2.6)); araba(a, 0, 0, 0, 'saman'); a.cek()

# ---- dünya
KD = '#8d7757'
def zem(a, r, c, k=DUZ, h=.1, n=14, tohum=1):
    g = np.random.RandomState(tohum); a.prizma([(r*(1+g.uniform(-.08, .08))*cos(2*pi*i/n), r*(1+g.uniform(-.08, .08))*sin(2*pi*i/n)) for i in range(n)], h, c, k)
def k_yiyecek(a):
    zem(a, 4.6, '#a07d4e'); 
    for i in range(6):
        for j in range(8 if 0 < i < 5 else 5): a.kutu(-2.6+i*.85, .1, -1.0+j*.5-(0 if 0 < i < 5 else -.7), .48, .6+.09*((i*3+j*5) % 3), .4, koyu('#e8bd4e', .92+.05*((i+j) % 3)), EKIN, pah=.1)
    with a.yer(.8, .1, -2.5): kutle(a, STIL['frenk'], 2.6, 1.6, 1.9, 1, pen=1) if 0 else (a.kutu(0, 0, 0, 2.6, 1.6, 1.9, '#a3402f', TAHTA), a.it(T(0, 1.6, 0), RY(pi/2)), a.besik(1.9, 2.6, 1.0, '#8a6a44', PADAVRA, .3, alin='#a3402f', alink=TAHTA), a.cek(), a.it(T(0, 0, .95)), a.pencere(1.0, 1.2, '#f3ead6', '#f3ead6', TAHTA), a.cek())
    a.it(T(0, .1, 0)); a.saman(3.0, .6, 1, 0, .3); a.saman(3.3, 1.4, 1, 0, 1.2); a.saman(3.1, .9, .9, .5, .6); a.saman(-2.4, -2.2, 1, 0, .6); a.cek()
def k_kereste(a):
    zem(a, 4.4, '#97805a', tohum=2); a.it(T(0, .1, 0)); tomruk(a, .6, 1.2, 4, 2.8, .3, .27); tomruk(a, -2.2, .4, 3, 2.4, 1.4, .24); tomruk(a, 2.8, -.6, 2, 2.0, 2.0, .24)
    for i, (x, z) in enumerate(((-2.9, -2.2), (-1.4, -3.1), (.3, -2.7), (1.9, -2.9), (3.1, -2.0), (-3.6, -.7))): a.agac(x, z, 3.0+.4*(i % 3), 'cam', koyu('#4c7d3c', .92+.06*(i % 3)))
    for x, z in ((-.9, 2.8), (2.4, 2.4), (-2.8, 2.3)): a.silindir(x, 0, z, .3, .32, '#7b5231', TAHTA, 8, .26, ust='#d8ad72')
    a.cek()
def k_tas(a):
    zem(a, 4.4, '#a89d86', tohum=3); a.it(T(0, .1, 0)); kaya(a, -.8, -1.4, 2.4, 2.8, '#b3b0a6', 4, n=10); kaya(a, 1.8, -1.6, 1.6, 1.9, '#bfbcb2', 7); kaya(a, -2.9, .5, .9, 1.0, '#a9a59b', 9)
    for i, (x, y, z) in enumerate(((.6, 0, 1.2), (1.7, 0, 1.3), (1.1, .62, 1.25), (-1.3, 0, 1.7), (2.7, 0, .6), (0, 0, 2.6))): a.it(T(x, y, z), RY(i*.35)); a.kutu(0, 0, 0, .95, .62, .72, '#d9d6cc', KESME, pah=.05); a.cek()
    a.cek()
def k_altin(a):
    zem(a, 4.4, '#a3926f', tohum=4); a.it(T(0, .1, 0)); kaya(a, -.3, -1.3, 2.6, 2.8, '#8f8675', 12, n=11); kaya(a, 2.4, -1.3, 1.3, 1.5, '#9a907d', 5)
    for i, (x, y, z, r) in enumerate(((-1.6, 1.0, .5, .42), (.7, 1.3, .6, .36), (-.8, 2.2, -.4, .4), (.9, 2.2, -.7, .36), (2.4, 1.0, -.4, .36), (-2.4, .5, -.4, .4), (1.2, 0, 2.0, .5), (.5, 0, 2.5, .34), (-1.4, 0, 2.2, .42))): kaya(a, x, z, r, r*1.1, '#f5c23c', 20+i, y, 6)
    a.cek()
def k_elmas(a):
    zem(a, 4.0, '#8f8a96', tohum=5); a.it(T(0, .1, 0)); kaya(a, 0, -.8, 2.2, 1.5, '#7c7686', 14, n=10)
    g = np.random.RandomState(5)
    for i in range(11):
        t = g.uniform(0, 6.28); r = g.uniform(0, 1.9); h = g.uniform(1.0, 2.6)*(1.2-r*.25); x, z = r*cos(t), -.5+r*sin(t)*.9; eg = .35*r; e = a.takim; a.takim = 2 if i % 3 == 0 else 0
        with a.it(T(x, .4, z), RZ(-cos(t)*eg*.6), RX(sin(t)*eg*.6)): a.torna([(.22, 0), (.3, h*.6), (0, h)], 6, ('#3fc8e8', '#58e0d8', '#3a9fe6')[i % 3], yumusak=False)
        a.takim = e
    a.cek()
def deri_cadir(a, x, z, r=1.3, h=1.9, c='#a07c52', ry=0):
    with a.yer(x, 0, z, ry):
        a.torna([(r, 0), (r*.62, h*.45), (r*.16, h)], 9, c, KUMAS, yumusak=False); [a.cubuk((r*.12*cos(t), h*.95, r*.12*sin(t)), (-r*.3*cos(t), h*1.28, -r*.3*sin(t)), .04, '#5d4630', n=4) for t in (0, 1.3, 2.6, 4.1)]
        a.torna([(r*.9, h*.12), (r*.79, h*.24)], 9, '#7e2f24', KUMAS, yumusak=False) if 0 else None; q = [(-.28, 0, r*.99), (.28, 0, r*.99), (0, h*.52, r*.62)]; a.it(T(0, 0, .03)); a.cok(q, '#2a1c13'); a.cek()
def totem(a, x, z, h=2.2):
    with a.yer(x, 0, z): a.cubuk((0, 0, 0), (0, h, 0), .1, '#5d4630', TAHTA, 6, .07); a.it(T(0, h, 0)); a.kure(0, .1, 0, .2, '#e9dfc6', n=8, m=5); [a.cubuk((q*.15, .15, 0), (q*.45, .5, 0), .06, '#e9dfc6', n=5, r2=.01) for q in (-1, 1)]; a.cek(); a.takim = 0; a.cok([(-.06, h-.2, .1), (-.3, h-1.0, .1), (.3, h-.9, .1), (.06, h-.2, .1)], '#8f2a20', KUMAS); a.cok([(-.06, h-.2, .1), (-.3, h-1.0, .1), (.3, h-.9, .1), (.06, h-.2, .1)][::-1], '#8f2a20', KUMAS)
def kamp(a):
    zem(a, 3.9, '#8c7550', tohum=6); a.it(T(0, .1, 0)); deri_cadir(a, -1.6, -1.3, 1.3, 2.0, ry=.5); deri_cadir(a, 1.5, -1.6, 1.15, 1.8, '#8c6b45', -.4); ates(a, 0, .7, 1.2); totem(a, -2.9, 1.0); totem(a, 2.9, .7, 1.9); a.fici(2.4, 1.8); a.sandik(-2.1, 1.9, .6, .5, .6, 0, .5)
    for i in range(11): t = pi*(1.05+.9*i/10); a.it(T(3.5*cos(t), 0, 3.5*sin(t)), RX(-.18*sin(t)), RZ(.18*cos(t))); a.cubuk((0, 0, 0), (0, 1.1, 0), .13, '#6b4e30', TAHTA, 5, .02); a.cek()
    a.cek()
def kale_b(a):
    zem(a, 7.4, '#8c7550', tohum=8, n=18); a.it(T(0, .1, 0)); n = 40
    for i in range(n):
        t = 2*pi*i/n+pi/2
        if min(i, n-i) < 3: continue
        h = 2.5+.35*(i % 3); a.it(T(6.3*cos(t), 0, 6.3*sin(t))); a.silindir(0, 0, 0, .42, h, '#6f5031' if i % 2 else '#7c5a38', TAHTA, 6); a.it(T(0, h, 0)); a.torna([(.42, 0), (0, .7)], 6, '#93704a'); a.cek(); a.cek()
    for q in (-1, 1): a.it(T(q*2.3, 0, 6.0)); kule(a, STIL['viking'], 1.0, 4.6); a.cek(); totem(a, q*3.9, 6.9, 2.8)
    a.kutu(0, 3.0, 6.0, 3.6, .4, .8, '#5d4630', TAHTA, alt=True)
    with a.yer(0, 0, -1.4): kutle(a, STIL['viking'], 4.0, 2.3, 5.0, 1, cath=3.0)
    deri_cadir(a, -3.8, .8, 1.3, 2.0, ry=.6); deri_cadir(a, 3.8, .6, 1.3, 2.0, '#8c6b45', -.6); ates(a, 0, 3.0, 1.6); a.cek()
def koy(a):
    zem(a, 4.6, '#a79468', tohum=9); a.it(T(0, .1, 0))
    for x, z, r, c in ((-1.9, -1.2, .4, '#c9a04e'), (1.7, -1.6, -.3, '#b98e44'), (.2, 1.6 if 0 else -2.9, .1, '#c9a04e')):
        with a.yer(x, 0, z, r): a.silindir(0, 0, 0, 1.05, 1.2, '#e3cfa2', SIVA, 10); a.torna([(1.55, 1.0), (.8, 1.9), (0, 2.6)], 10, c, SAZ, yumusak=False); a.it(T(0, 0, 1.02)); a.pencere(.6, .95, '#4a3322', '#7d5330', TAHTA); a.cek()
    a.it(T(.3, 0, .8)); a.silindir(0, 0, 0, .55, .5, '#b5b2a8', MOLOZ, 10); a.cok([(.45*cos(-t), .51, .45*sin(-t)) for t in np.linspace(0, 2*pi, 10, False)], '#3a7ea0'); [a.kutu(q*.5, .4, 0, .09, 1.1, .09, '#7d5330') for q in (-1, 1)]; a.it(T(0, 1.45, 0), RY(pi/2)); a.besik(.8, 1.2, .4, '#a5793e', SAZ, .1, .08); a.cek(); a.cek()
    a.cit([(2.2, 1.0), (3.4, 1.2), (3.2, 2.6), (1.9, 2.5)], '#8a6238', .5); a.saman(-2.6, 1.5, .9, 0, .5); a.agac(-3.6, .4, 2.6, 'yuvarlak'); a.agac(3.5, -.4, 2.3, 'yuvarlak', '#6b9a3c'); a.cek()
def magara(a):
    zem(a, 3.8, '#93896f', tohum=10); kaya(a, 0, -.9, 3.0, 3.1, '#8b877c', 17, n=11); kaya(a, 2.2, .6, 1.0, 1.1, '#98948a', 5); kaya(a, -2.3, .7, .9, 1.0, '#98948a', 6)
    a.it(T(0, .1, 1.55)); a.kutu(0, 0, -.6, 2.2, 2.0, 1.2, '#7f7b71', MOLOZ, pah=.25); a.kemer(1.5, 1.7, '#120d0c', DUZ, .2, cer='#6d695f', cerk=.2, dis=.04); a.cek(); e = a.takim; [a.it(T(q*1.3, .1, 1.9)) and None or (a.cubuk((0, 0, 0), (0, 1.0, 0), .06, '#5d4630'), setattr(a, 'takim', 2), a.torna([(.13, 1.0), (.16, 1.15), (0, 1.5)], 6, '#ff9a2e'), setattr(a, 'takim', 0), a.cek()) for q in (-1, 1)]; a.takim = e
def sunak(a):
    a.silindir(0, 0, 0, 4.6, .3, '#bdb8aa', KESME, 18); a.silindir(0, .3, 0, 3.8, .3, '#cbc6b8', KESME, 18); a.silindir(0, .6, 0, 1.5, .5, '#d6d1c3', KESME, 12)
    for i in range(6): t = 2*pi*i/6+pi/6; a.sutun(3.2*cos(t), .6, 3.2*sin(t), .26, 3.0, '#ddd8ca', n=10)
    a.torna([(3.5, 3.6), (3.7, 3.6), (3.7, 4.0), (2.9, 4.0), (2.9, 3.6), (3.5, 3.6)], 24, '#cbc6b8', KESME, yumusak=False)
    a.takim = 2; a.it(T(0, 1.4, 0)); a.torna([(0, 0), (.55, .8), (0, 2.0)], 6, '#4fd8ff', yumusak=False); a.cek(); a.takim = 0
def tapinak(a):
    a.takim = 0; S = STIL['roma']
    for i in range(4): a.kutu(0, i*.4, 0, 11-i*1.1, .4, 11-i*1.1, koyu('#c9c3b2', .94+i*.03), KESME, pah=.06)
    a.it(T(0, 1.6, 0)); a.silindir(0, 0, 0, 2.6, 3.6, '#e6dfcd', KESME, 16)
    for i in range(12): t = 2*pi*i/12; a.sutun(3.4*cos(t), 0, 3.4*sin(t), .24, 3.6, '#f4eee0', n=9)
    a.torna([(3.9, 3.6), (3.95, 4.1), (3.5, 4.25)], 24, '#d8d1be', KESME); a.it(T(0, 4.2, 0)); a.kubbe(3.2, '#3f8f9c', KURSUN, 'yarim', 24, dilim=1); a.cek(); a.it(T(0, 0, 2.62)); a.kemer(1.4, 2.4, '#5a3c22', TAHTA, 0, cer=ALTIN); a.cek(); a.cek()
    for sx in (-1, 1):
        for sz in (-1, 1): a.kutu(sx*4.8, .4, sz*4.8, .9, 1.5, .9, '#c9c3b2', KESME, pah=.06); a.takim = 2; a.it(T(sx*4.8, 1.9, sz*4.8)); a.torna([(.3, 0), (.36, .3), (0, 1.2)], 7, '#ffb03a'); a.cek(); a.takim = 0
def taht(a):
    M = '#efe8d8'
    for i in range(6): a.silindir(0, i*.55, 0, 13-i*1.25, .55, koyu('#cfc8b6', .92+i*.025), KESME, 32, 12.9-i*1.25)
    a.it(T(0, 3.3, 0)); a.silindir(0, 0, 0, 5.4, .12, '#1f7f8c', CINI, 32); a.torna([(5.4, 0), (5.6, .1), (5.4, .2)], 32, ALTIN)
    for i in range(8): t = 2*pi*i/8+pi/8; a.sutun(4.7*cos(t), 0, 4.7*sin(t), .42, 7.0, M, n=12, bas=ALTIN)
    a.torna([(4.2, 7.0), (5.3, 7.0), (5.4, 7.5), (5.1, 7.9), (4.2, 7.9), (4.2, 7.0)], 32, M, KESME, yumusak=False); a.torna([(5.3, 7.45), (5.6, 7.6), (5.3, 7.75)], 32, ALTIN); a.it(T(0, 7.9, 0)) # dev taç
    for i in range(8):
        t = 2*pi*i/8+pi/8; yol = [(5.0, 0), (5.7, 1.6), (5.3, 3.2), (3.6, 4.5), (1.3, 5.0), (0, 4.8)]; [a.cubuk((r0*cos(t), y0, r0*sin(t)), (r1*cos(t), y1, r1*sin(t)), .26, ALTIN, n=6) for (r0, y0), (r1, y1) in zip(yol, yol[1:])]; a.kure(5.72*cos(t), 1.7, 5.72*sin(t), .42, '#c23a34' if i % 2 else '#1f9d92', n=8, m=6)
        t += pi/8; a.cubuk((4.9*cos(t), 0, 4.9*sin(t)), (5.3*cos(t), 1.9, 5.3*sin(t)), .5, ALTIN, n=5, r2=.05); a.kure(5.3*cos(t), 2.0, 5.3*sin(t), .22, '#fff0b0', n=6, m=4)
    a.torna([(4.9, 0), (5.15, .35), (4.9, .7), (4.6, .35), (4.9, 0)], 32, ALTIN); a.takim = 2; a.it(T(0, 5.0, 0)); a.torna([(0, 0), (1.0, 1.2), (0, 3.0)], 8, '#7fe8ff', yumusak=False); a.cek(); a.takim = 0; a.cek()
    a.it(T(0, .12, -.4)); a.kutu(0, 0, 0, 3.0, .5, 2.6, M, KESME, pah=.06); a.kutu(0, .5, 0, 2.2, .4, 1.9, '#8f2433', KUMAS, pah=.05); a.kutu(0, .9, -.1, 1.6, .7, 1.4, ALTIN, pah=.1); a.kutu(0, .9, -.85, 1.7, 3.2, .3, ALTIN, pah=.1); a.kutu(0, 1.6, -.66, 1.3, 2.0, .1, '#8f2433', KUMAS); a.takim = 2; a.kure(0, 4.25, -.8, .3, '#7fe8ff', n=8, m=6); a.takim = 0; [a.kutu(q*.85, 1.2, -.1, .24, .55, 1.3, ALTIN, pah=.05) for q in (-1, 1)]; a.cek(); a.cek()
    for i in range(4):
        t = pi/2*i+pi/4; a.it(T(11.2*cos(t), 0, 11.2*sin(t)), RY(-t+pi/2)); a.kutu(0, 0, 0, 2.6, 1.4, 2.6, '#cfc8b6', KESME, pah=.1); a.kutu(0, 1.4, 0, 1.5, 7.5, 1.5, M, KESME, pah=.08, daral=.25); a.it(T(0, 8.9, 0)); a.torna([(.75, 0), (0, 1.1)], 4, ALTIN, faz=pi/4, yumusak=False); a.cek(); a.flama(0, 7.0, .62, .9, 3.4, TK, dis=.1); a.cek()
    for q in range(4): a.it(RY(pi/2*q), T(0, 0, 6.6)); a.it(T(0, 3.3, 0)); a.merdiven(3.0, 15, '#ded7c5', .22, .43); a.cek(); a.cek()
def gecit(a):
    """dağ geçidi kapısı: x boyunca duvar, z yönünde geçilir"""
    c = '#b5ad9b'
    for q in (-1, 1):
        a.it(T(q*4.4, 0, 0)); a.kutu(0, 0, 0, 3.6, 7.2, 3.8, c, KESME, pah=.1, daral=.3); a.kutu(0, 7.2, 0, 3.6, .3, 3.8, koyu(c, 1.08)); a.mazgal(3.6, 3.8, 7.5, c, boy=.6, kal=.4, dis=.4); a.kutu(0, 7.5, 0, 2.2, 1.8, 2.2, c, KESME); a.it(T(0, 9.3, 0)); a.kirma(2.2, 2.2, 1.6, '#4a6272', KIREMIT, .5); a.cek(); [a.flama(0, 6.4, zz*1.72, 1.0, 2.8, TK, a=0 if zz > 0 else pi) for zz in (-1, 1)]; a.cek()
        a.kutu(q*9.6, 0, 0, 7.2, 5.2, 2.6, c, KESME, pah=.08, daral=.0); a.it(T(q*9.6, 0, 0)); a.mazgal(7.2, 2.6, 5.2, c, boy=.55, kal=.35, dis=.45); a.cek()
    a.kutu(0, 5.0, 0, 5.4, 1.8, 2.8, c, KESME, alt=True); a.it(T(0, 6.8, 0)); a.mazgal(5.4, 2.8, 0, c, boy=.55, kal=.35, dis=.4); a.cek()
    for zz in (0, pi): a.it(RY(zz), T(0, 0, .6)); a.kutu(0, 0, 0, 5.0, 5.0, .3, '#5d4630', TAHTA, alt=True); [a.kutu(0, y, .2, 5.0, .22, .1, '#3f4147') for y in (1.0, 2.6, 4.2)]; a.cek()
def bayrak_k(a):
    a.silindir(0, 0, 0, 1.5, .4, '#b5b2a8', KESME, 12); a.torna([(1.0, .4), (.75, 1.0), (.7, 3.2), (.95, 3.5), (.95, 3.8)], 10, '#cbc6b8', KESME); a.mazgal_daire(.95, 3.8, '#cbc6b8', 8, boy=.35); a.bayrak(0, 3.7, 0, 3.6, 2.2, 1.4, TK)
def ordugah(a): # konaklama
    a.it(T(0, 0, 0)); a.takim = 1; cadir(a, -1.0, -.3, 1.5, 2.0, 1.3, TK, .3); cadir(a, 1.0, -.4, 1.4, 1.8, 1.2, TK, -.3); a.takim = 0; ates(a, 0, 1.0, .9); a.cek()
def tur(t, **k): return lambda a: a.agac(0, 0, tur=t, **k)
def ot(a):
    g = np.random.RandomState(3); a.sal = lambda x, y, z: y*1.2
    for i in range(9): t = g.uniform(0, 6.3); r = g.uniform(0, .3); x, z = r*cos(t), r*sin(t); b = g.uniform(0, 3); h = g.uniform(.25, .45); q = [(x-.05*cos(b), 0, z-.05*sin(b)), (x+.05*cos(b), 0, z+.05*sin(b)), (x+.1*sin(b), h, z)]; a.cok(q, '#86ab45', n=[(0, 1, 0)]*3); a.cok(q[::-1], '#86ab45', n=[(0, 1, 0)]*3)
    a.sal = None
def cicek(a):
    ot(a); g = np.random.RandomState(4)
    for i in range(5): t = g.uniform(0, 6.3); a.kure(.28*cos(t), .3+.1*(i % 3), .28*sin(t), .06, ('#e8576b', '#f3d25a', '#f3f0ea', '#a56bd0', '#f08a3c')[i], n=5, m=3)
def cali(a): a.sal = lambda x, y, z: y*.3; [a.kure(x, .3*r, z, r, koyu('#5f8a38', q), YAPRAK, n=7, m=4, basik=.8) for x, z, r, q in ((0, 0, .5, 1), (.45, .1, .36, .92), (-.36, .2, .38, 1.06))]; a.sal = None
def kaktus(a): a.torna([(.18, 0), (.22, .5), (.2, 1.3), (0, 1.5)], 7, '#5c8c46', YAPRAK); a.cubuk((.18, .6, 0), (.5, .7, 0), .11, '#5c8c46', YAPRAK, 6); a.cubuk((.5, .66, 0), (.5, 1.15, 0), .11, '#5c8c46', YAPRAK, 6, .06); a.cubuk((-.18, .8, 0), (-.42, .9, 0), .1, '#5c8c46', YAPRAK, 6); a.cubuk((-.42, .86, 0), (-.42, 1.3, 0), .1, '#5c8c46', YAPRAK, 6, .05)
def kurua(a): a.cubuk((0, 0, 0), (0, 1.2, 0), .12, '#6b5a48', TAHTA, 5, .08); a.cubuk((0, 1.1, 0), (.4, 2.0, .1), .07, '#6b5a48', n=4, r2=.02); a.cubuk((0, 1.0, 0), (-.45, 1.7, -.1), .06, '#6b5a48', n=4, r2=.02); a.cubuk((0, 1.2, 0), (-.05, 2.2, .1), .07, '#6b5a48', n=4, r2=.02)
def karcam(a):
    a.agac(0, 0, 2.6, 'cam', '#4f7a58')
    for i in range(3): q = 1-i*.26; h = 2.6; a.torna([(h*.25*q, h*(.225+i*.24)), (h*.13*q, h*(.38+i*.24)), (0, h*(.545+i*.245))], 8, '#f2f6fb', YAPRAK, yumusak=False)
def yanginci(a): ates(a, 0, 0, 1)
def ok(a): a.cubuk((0, 0, -.4), (0, 0, .35), .022, '#7d5330', n=3); a.cubuk((0, 0, .35), (0, 0, .5), .05, CELIK, n=4, r2=.004); a.kutu(0, -.05, -.38, .02, .1, .16, '#f3f0ea')
def gulle(a): a.kure(0, 0, 0, .28, '#6d6a62', MOLOZ, 8, 5)

BIRIM = {f'piyade{k}': (lambda a, k=k: piyade(a, k), YAYA) for k in (1, 2, 3)}
BIRIM.update({f'okcu{k}': (lambda a, k=k: okcu(a, k), YAYA) for k in (1, 2, 3)}); BIRIM.update({f'suvari{k}': (lambda a, k=k: suvari(a, k), ATP) for k in (1, 2, 3)})
MP = [[0, 0, 0]]*4+[[0, 1.72, .08]]
BIRIM.update(kusatma=(lambda a: mancinik(a, 0, 0, 0, .8), MP), kumandan=(kumandan, ATP), izci=(izci, ATP), barbar1=(lambda a: barbar(a, 1), YAYA), barbar2=(lambda a: barbar(a, 2), YAYA), barbar3=(barbar_at, ATP), koylu1=(lambda a: koylu(a, 1), YAYA), koylu2=(lambda a: koylu(a, 2), YAYA), koylu3=(lambda a: koylu(a, 3), YAYA), kagni=(kagni, ATP))
DUNYA = dict(k_yiyecek=k_yiyecek, k_kereste=k_kereste, k_tas=k_tas, k_altin=k_altin, k_elmas=k_elmas, kamp=kamp, kale_b=kale_b, koy=koy, magara=magara, sunak=sunak, tapinak=tapinak, taht=taht, gecit=gecit, bayrak_k=bayrak_k, ordugah=ordugah,
  a_cam=tur('cam', h=2.6, c='#4c7d3c'), a_yuvarlak=tur('yuvarlak', h=2.4, c='#639239'), a_sonbahar=tur('yuvarlak', h=2.4, c='#d07f2e'), a_hurma=tur('hurma', h=2.6, c='#6a9a3c'), a_servi=tur('servi', h=2.8, c='#4f7f3a'), a_karcam=karcam, a_kuru=kurua, kaktus=kaktus, ot=ot, cicek=cicek, cali=cali, kaya1=lambda a: kaya(a, 0, 0, .8, .9, '#a5a196', 3, n=7), kaya2=lambda a: (kaya(a, 0, 0, 1.0, 1.4, '#9a968b', 8, n=7), kaya(a, .9, .4, .5, .5, '#a5a196', 2, n=6)), ates=yanginci, ok=ok, gulle=gulle)
if __name__ == '__main__':
    O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../varlik/model'); os.makedirs(O, exist_ok=True)
    m, ek = {}, {}
    for k, (f, p) in BIRIM.items(): a = Ag(); f(a); assert len(a.yig) == 1, k; m[k] = bitir(a, 5, uz=.7); ek[k] = dict(pv=p)
    print('birlik', yaz(O+'/birlik.bin', m, ek)//1024, 'KB', {k: len(v['f']) for k, v in m.items()})
    m = {}
    for k, f in DUNYA.items(): a = Ag(); f(a); assert len(a.yig) == 1, (k, len(a.yig)); m[k] = bitir(a, 9 if k[:2] in ('a_', 'ot', 'ci') else 1.7, zemin=k not in ('ok', 'gulle'))
    print('dunya', yaz(O+'/dunya.bin', m)//1024, 'KB', {k: len(v['f']) for k, v in m.items()})
