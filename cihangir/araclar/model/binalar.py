"""Medeniyet stilleri ve bina tasarımları."""
from kit import *

class Stil:
    def __init__(s, ad, **k): s.ad = ad; s.__dict__.update(k)

STIL = dict(
 osmanli=Stil('osmanli', duvar='#f0e4ca', dk=SIVA, tas='#d3c29f', tk=KESME, ahsap='#6d4529', cati='#bb5638', ck=KIREMIT, vurgu='#1d8f93', kubbe='#7f9bb0', kk=KURSUN, bayrak='#c5232f', cam='#33475a', zemin='#c9b896', sur='#d2c19d'),
 gokturk=Stil('gokturk', duvar='#efe5cf', dk=KUMAS, tas='#a8a395', tk=MOLOZ, ahsap='#7a4f2b', cati='#e9dcc0', ck=KUMAS, vurgu='#2a78b5', kubbe='#2a78b5', kk=KUMAS, bayrak='#2a8fc9', cam='#3b3026', zemin='#b9a57d', sur='#8a6238'),
 roma=Stil('roma', duvar='#f3e9d6', dk=SIVA, tas='#e6dcc8', tk=KESME, ahsap='#7a5233', cati='#c65a39', ck=KIREMIT, vurgu='#8f2433', kubbe='#cfd3cf', kk=KURSUN, bayrak='#a3202e', cam='#3a3f4c', zemin='#d5c8ad', sur='#ddd0b5'),
 cin=Stil('cin', duvar='#f1e9da', dk=SIVA, tas='#b7b4aa', tk=KESME, ahsap='#a8322a', cati='#2f6a63', ck=KIREMIT, vurgu='#c23b2c', kubbe='#e0a637', kk=KIREMIT, bayrak='#d9a02c', cam='#5a2a20', zemin='#bdb6a4', sur='#a9a69c'),
 viking=Stil('viking', duvar='#9a6b40', dk=TAHTA, tas='#9c9a92', tk=MOLOZ, ahsap='#6b4526', cati='#76804c', ck=SAZ, vurgu='#a63a2a', kubbe='#6d5a45', kk=PADAVRA, bayrak='#b03a2e', cam='#e0a84a', zemin='#a08a66', sur='#8c6a45'),
 memluk=Stil('memluk', duvar='#e8cd98', dk=KESME, tas='#d9b87c', tk=KESME, ahsap='#80552f', cati='#dfc28a', ck=SIVA, vurgu='#1f9d92', kubbe='#e0aa3c', kk=KURSUN, bayrak='#e2b13a', cam='#3f3a36', zemin='#d6bb87', sur='#dfc084'),
 frenk=Stil('frenk', duvar='#c9c5ba', dk=KESME, tas='#aeaba2', tk=KESME, ahsap='#6a4a30', cati='#41618f', ck=PADAVRA, vurgu='#c7a13a', kubbe='#41618f', kk=PADAVRA, bayrak='#2c55a8', cam='#39465e', zemin='#b3ad9e', sur='#b7b3a8'),
)

def kapi(a, S, w=1., h=1.7):
    """z=0 duvarında kapı"""
    if S.ad in ('osmanli', 'memluk'):
        a.kemer(w*1.25, h*1.15, S.vurgu if S.ad == 'osmanli' else '#8e5a33', CINI if S.ad == 'osmanli' else DUZ, .8, cer=S.tas, cerk=.16, dis=.05)
        with a.it(T(0, 0, .06)): a.kemer(w*.8, h*.86, S.ahsap, TAHTA, .6)
    elif S.ad == 'frenk':
        a.kemer(w, h, S.ahsap, TAHTA, .9, cer='#8f8c84', cerk=.14, dis=.05)
    elif S.ad == 'cin':
        a.kutu(0, 0, .04, w*1.3, h*1.08, .12, S.ahsap, TAHTA)
        a.kutu(-w*.29, .05, .1, w*.54, h*.95, .06, '#7c211c', TAHTA); a.kutu(w*.29, .05, .1, w*.54, h*.95, .06, '#7c211c', TAHTA)
        for x in (-.12, .12): a.kure(x*w, h*.5, .15, .06, '#e3b341', n=6, m=4)
    else:
        a.kutu(0, 0, .03, w*1.25, h*1.08, .14, koyu(S.ahsap, .8) if S.ad != 'roma' else S.tas, DUZ)
        a.kutu(0, .02, .09, w*.92, h*.95, .06, S.ahsap, TAHTA)

def pencereler(a, S, L, y, n, w=.5, h=.8, z=0):
    for i in range(n):
        x = -L/2+L*(i+.5)/n
        with a.it(T(x, y, z)):
            if S.ad in ('osmanli', 'memluk', 'frenk'): a.kemer(w, h*1.12, S.cam, PENCERE, .7, cer=koyu(S.tas, 1.06), cerk=.09)
            elif S.ad == 'cin': a.pencere(w*1.35, h*.8, S.cam, S.ahsap)
            else: a.pencere(w, h, S.cam, S.ahsap if S.ad != 'roma' else S.tas)

def dort(a, w, d):
    """dört yüz için dönüşüm: (genişlik, dönüşüm)"""
    return [(w, T(0, 0, d/2)), (d, RY(pi/2) @ T(0, 0, w/2)), (w, RY(pi) @ T(0, 0, d/2)), (d, RY(-pi/2) @ T(0, 0, w/2))]

def cati(a, S, w, d, y, h=None, sac=None, on='z'):
    """stile göre çatı; w×d kütlenin üstüne y yüksekliğinde"""
    with a.it(T(0, y, 0)):
        m = min(w, d)
        if S.ad == 'osmanli': a.kirma(w, d, h or m*.3, S.cati, S.ck, sac or .55)
        elif S.ad == 'cin': a.pagoda(w, d, h or m*.42, S.cati, sac or .85, .5)
        elif S.ad == 'memluk':
            a.kutu(0, 0, 0, w+.16, .18, d+.16, koyu(S.tas, .95)); a.mazgal(w+.1, d+.1, .18, S.duvar, KESME, tip='basamak')
        elif S.ad == 'gokturk':
            a.kirma(w, d, h or m*.42, '#c9a467', SAZ, sac or .4)
        else:
            if w > d: a.it(RY(pi/2)); ww, dd = d, w
            else: a.it(np.eye(4)); ww, dd = w, d
            if S.ad == 'roma': a.besik(ww, dd, h or ww*.27, S.cati, S.ck, .3, alin=S.duvar)
            elif S.ad == 'viking':
                hh = h or ww*.62; a.besik(ww, dd, hh, S.cati, S.ck, .45, .2, alin=S.duvar, alink=TAHTA, egri=.25, yan=.4)
                for z in (dd/2+.42, -dd/2-.42):
                    for q in (-1, 1): a.cubuk((q*.0, hh+.0, z), (q*.62, hh+.85, z), .08, S.ahsap, TAHTA, 5, .045)
            else: a.besik(ww, dd, h or ww*.62, S.cati, S.ck, .25, alin=S.duvar, alink=S.dk)
            a.cek()

def yurt(a, S, r, h=None, c=None, b=None, tepe='#d9a441', kapi_=True, n=16):
    h = h or r*.75; c = c or S.duvar; b = b or S.vurgu
    a.torna([(r, 0), (r*1.03, h*.5), (r, h)], n, c, KUMAS)
    a.torna([(r*1.03, h*.08), (r*1.05, h*.12), (r*1.05, h*.24), (r*1.03, h*.28)], n, b, KUMAS)
    a.torna([(r*1.02, h*.80), (r*1.08, h*.84), (r*1.08, h*1.0), (r*1.1, h*1.03)], n, b, KUMAS)
    a.torna([(r*1.1, h*1.0), (r*.86, h+r*.24), (r*.5, h+r*.46), (r*.2, h+r*.58)], n, c, KUMAS, dilim=1)
    a.torna([(r*.56, h+r*.455), (r*.4, h+r*.53), (r*.2, h+r*.62)], n, b, KUMAS)
    a.torna([(r*.2, h+r*.56), (r*.22, h+r*.64), (r*.12, h+r*.74), (0, h+r*.8)], 10, tepe)
    for i in range(n//2):
        t = 2*pi*i/(n//2)+.2; a.cubuk((r*1.1*cos(t), h, r*1.1*sin(t)), (r*1.35*cos(t), 0, r*1.35*sin(t)), .025, '#8a6b45', n=3)
    if kapi_:
        with a.it(T(0, 0, r*1.0)):
            a.kutu(0, 0, 0, r*.52, h*.92, .22, S.ahsap, TAHTA); a.kutu(0, .02, .06, r*.38, h*.8, .16, '#b8352c', KUMAS); a.kutu(0, h*.92, .05, r*.62, .12, .32, tepe)

def kutle(a, S, w, h, d, kat=1, kp=True, cat=True, tab=.35, pen=None, cath=None):
    """stile göre bir yapı kütlesi: taban + duvar + pencere + kapı + çatı. döner: çatı altı yüksekliği"""
    a.kutu(0, 0, 0, w+.3, tab, d+.3, S.tas, S.tk, pah=.06)
    H = h*kat
    if S.ad == 'gokturk':
        a.kutu(0, tab, 0, w, H, d, '#a9794a', TAHTA, pah=.05)
        for sx in (-1, 1):
            for sz in (-1, 1): a.kutu(sx*w/2, tab, sz*d/2, .24, H+.05, .24, S.ahsap, TAHTA)
        a.kutu(0, tab+H*.86, 0, w+.12, H*.1, d+.12, S.vurgu, KUMAS)
    elif S.ad == 'osmanli' and kat > 1:
        a.kutu(0, tab, 0, w, h, d, S.tas, S.tk, pah=.05); q = .5
        a.kutu(0, tab+h, 0, w+q, H-h, d+q, S.duvar, S.dk, pah=.05, alt=True)
        a.kutu(0, tab+h-.02, 0, w+q+.1, .16, d+q+.1, S.ahsap, TAHTA, alt=True); a.kutu(0, tab+H-.14, 0, w+q+.1, .16, d+q+.1, S.ahsap, TAHTA)
        for sx in (-1, 1):
            for sz in (-1, 1): a.kutu(sx*(w+q)/2, tab+h, sz*(d+q)/2, .18, H-h, .18, S.ahsap, TAHTA)
    elif S.ad == 'cin':
        a.kutu(0, tab, 0, w-.25, H, d-.25, S.duvar, S.dk)
        for (L, m) in dort(a, w, d):
            with a.it(m):
                n = max(2, int(round(L/1.6)))
                for i in range(n+1): a.silindir(-L/2+L*i/n, tab, 0, .13, H, S.ahsap, DUZ, 7)
                a.kutu(0, tab+H*.86, 0, L+.1, H*.12, .16, '#1f5f66', CINI); a.kutu(0, tab, -.06, L, H*.18, .1, S.ahsap, TAHTA)
    elif S.ad == 'viking':
        a.kutu(0, tab, 0, w, H, d, S.duvar, S.dk, pah=.04)
        for (L, m) in dort(a, w, d):
            with a.it(m):
                n = max(2, int(round(L/1.8)))
                for i in range(n+1): a.kutu(-L/2+L*i/n, tab, 0, .22, H, .22, S.ahsap, TAHTA)
                a.kutu(0, tab+H-.18, 0, L, .2, .2, S.ahsap, TAHTA)
    elif S.ad == 'memluk':
        a.kutu(0, tab, 0, w, H, d, S.duvar, S.dk, pah=.05)
        for i in range(int(H/.8)): a.kutu(0, tab+.35+i*.8, 0, w+.02, .22, d+.02, '#c98d58', KESME)
    else:
        a.kutu(0, tab, 0, w, H, d, S.duvar, S.dk, pah=.05)
        if S.ad == 'roma':
            a.kutu(0, tab+H-.2, 0, w+.16, .2, d+.16, S.tas)
            for (L, m) in dort(a, w, d):
                with a.it(m):
                    for q in (-1, 1): a.kutu(q*(L/2-.12), tab, .02, .28, H-.2, .1, S.tas)
        else:
            for sx in (-1, 1):
                for sz in (-1, 1): a.kutu(sx*w/2, tab, sz*d/2, .42, H*.72, .42, koyu(S.tas, .96), KESME, daral=.05)
    ofs = .25 if (S.ad == 'osmanli') else 0
    for ix, (L, m) in enumerate(dort(a, w, d)):
        for kk in range(kat):
            n = pen if pen is not None else max(1, int(L/1.55)); o = ofs if kk else 0
            if ix == 0 and kk == 0 and kp:
                with a.it(m, T(0, tab, 0)): kapi(a, S, min(1.2, w*.28), min(h*.82, 1.9))
                if n >= 3:
                    for q in (-1, 1):
                        with a.it(m, T(q*L*.34, tab+h*.35, 0)): pencereler(a, S, .01, 0, 1, min(.55, L*.13), h*.4)
                continue
            with a.it(m, T(0, tab+kk*h+h*.33, o)): pencereler(a, S, L*.94, 0, n, .5, h*.42)
    y = tab+H
    if cat: cati(a, S, w+(ofs*2 if kat > 1 else 0), d+(ofs*2 if kat > 1 else 0), y, cath)
    return y

def kule(a, S, r, h, tepe=True, c=None, n=None):
    """stile göre kule; döner: tepe yüksekliği"""
    c = c or S.sur
    if S.ad in ('osmanli', 'frenk'):
        n = n or 12
        a.torna([(r*1.18, 0), (r*1.05, h*.12), (r, h*.2), (r*.97, h*.82), (r*1.2, h*.9), (r*1.2, h)], n, c, KESME)
        a.silindir(0, h, 0, r*1.2, .05, koyu(c, .85), KALDIRIM, n)
        a.mazgal_daire(r*1.2, h, c, 8)
        for i in range(4):
            with a.yer(0, h*.5, 0, i*pi/2+.4): a.it(T(0, 0, r*.985)); a.pencere(.18, .7, '#23262e', None, DUZ); a.cek()
        if tepe:
            a.silindir(0, h, 0, r*.82, h*.2, c, KESME, n)
            for i in range(4):
                with a.yer(0, h*1.03, 0, i*pi/2): a.it(T(0, 0, r*.83)); a.kemer(r*.42, h*.14, S.cam, PENCERE, .6); a.cek()
            H = r*(2.0 if S.ad == 'frenk' else 1.7)
            a.torna([(r*1.12, h*1.19), (r*.9, h*1.2+H*.22), (0, h*1.2+H)], n, S.cati if S.ad == 'frenk' else S.kubbe, S.ck if S.ad == 'frenk' else KURSUN, yumusak=False)
            a.torna([(0, h*1.19), (r*1.12, h*1.19)][::-1], n, koyu(c, .5))
            a.torna([(.05, h*1.2+H-.1), (.13, h*1.2+H+.12), (.03, h*1.2+H+.35), (0, h*1.2+H+.7)], 6, '#e3b341')
            return h*1.2+H
        return h
    if S.ad == 'cin':
        a.kutu(0, 0, 0, r*2.5, h*.6, r*2.5, c, KESME, daral=r*.16, pah=.05); a.kutu(0, h*.6, 0, r*2.5, .2, r*2.5, koyu(c, .9))
        a.mazgal(r*2.5, r*2.5, h*.6+.2, c)
        if tepe:
            with a.yer(0, h*.62, 0):
                kutle(a, S, r*1.6, h*.36, r*1.6, 1, False, False, .1, 1)
                with a.it(T(0, h*.36+.1, 0)): a.pagoda(r*1.6, r*1.6, r*1.0, S.cati, r*.6, .35)
        return h*1.3
    if S.ad == 'memluk':
        a.kutu(0, 0, 0, r*2.3, h, r*2.3, c, KESME, daral=r*.14, pah=.05)
        for i in range(3): a.kutu(0, h*(.25+.25*i), 0, r*2.3-r*.28*(.25+.25*i)+.03, .22, r*2.3-r*.28*(.25+.25*i)+.03, '#c98d58', KESME)
        a.kutu(0, h, 0, r*2.35, .25, r*2.35, S.tas); a.mazgal(r*2.35, r*2.35, h+.25, c, tip='basamak')
        if tepe:
            with a.yer(0, h+.2, 0): a.kubbe(r*.72, S.vurgu, KURSUN, 'sivri', 12, kasnak=r*.4, kasnakc=c, dilim=1)
        return h*1.4
    if S.ad == 'roma':
        a.kutu(0, 0, 0, r*2.3, h, r*2.3, c, KESME, pah=.05)
        for q in (.45, .98): a.kutu(0, h*q-.1, 0, r*2.3+.18, .2, r*2.3+.18, S.tas)
        for (L, m) in dort(a, r*2.3, r*2.3):
            with a.it(m, T(0, h*.6, 0)): a.kemer(r*.55, h*.24, S.cam, PENCERE, 0, cer=S.tas)
        if tepe:
            with a.it(T(0, h+.05, 0)): a.kirma(r*2.3, r*2.3, r*.95, S.cati, S.ck, .25)
        else: a.mazgal(r*2.3, r*2.3, h, c)
        return h+r
    # viking / göktürk: ahşap gözetleme kulesi
    for sx in (-1, 1):
        for sz in (-1, 1): a.cubuk((sx*r*1.1, 0, sz*r*1.1), (sx*r*.82, h, sz*r*.82), .14, S.ahsap, TAHTA, 6)
    for (L, m) in dort(a, 0, 0):
        with a.it(m):
            for q in (.08, .4):
                w0 = r*(1.1-.28*q); w1 = r*(1.1-.28*(q+.3)); a.cubuk((-w0, h*q, w0), (w1, h*(q+.3), w1), .06, S.ahsap, TAHTA, 4); a.cubuk((w0, h*q, w0), (-w1, h*(q+.3), w1), .06, S.ahsap, TAHTA, 4)
    a.kutu(0, h*.72, 0, r*2.2, .14, r*2.2, S.ahsap, TAHTA, alt=True)
    for (L, m) in dort(a, r*2.1, r*2.1):
        with a.it(m): a.kutu(0, h*.73, 0, L, h*.13, .1, '#9a6b40', TAHTA)
    if tepe:
        with a.it(T(0, h, 0)):
            if S.ad == 'viking': a.besik(r*1.9, r*1.9, r*1.25, S.cati, S.ck, .35, alin=S.duvar, alink=TAHTA)
            else: a.torna([(r*1.5, -.1), (r*.8, r*.55), (0, r*1.35)], 8, S.vurgu, KUMAS, yumusak=False); a.torna([(0, -.1), (r*1.5, -.1)][::-1], 8, '#5a4a38')
    return h*1.35

# ---------------- küçük eşyalar
def silahlik(a, x, z, r=0):
    with a.yer(x, 0, z, r):
        for q in (-.7, .7): a.kutu(q, 0, 0, .1, 1.0, .1, '#6b4526', TAHTA)
        a.kutu(0, .82, 0, 1.6, .09, .09, '#7d5330', TAHTA)
        for i in range(5):
            q = -.5+i*.25; a.cubuk((q, 0, .22), (q, 1.35, -.1), .03, '#8a6238', n=4); a.cubuk((q, 1.33, -.1), (q, 1.62, -.17), .06, '#c9ced6', n=4, r2=0.005)
def manken(a, x, z, r=0):
    with a.yer(x, 0, z, r):
        a.cubuk((0, 0, 0), (0, 1.5, 0), .06, '#7d5330', TAHTA); a.cubuk((-.5, 1.05, 0), (.5, 1.05, 0), .05, '#7d5330', TAHTA)
        a.torna([(.14, .55), (.24, .75), (.24, 1.1), (.1, 1.2)], 8, '#d9b45c', SAZ); a.kure(0, 1.42, 0, .17, '#d9b45c', SAZ, 8, 5)
        a.torna([(.19, 1.46), (.17, 1.56), (0, 1.66)], 8, '#8d939c')
def hedef(a, x, z, r=0):
    with a.yer(x, 0, z, r):
        a.cubuk((-.4, 0, 0), (-.05, 1.5, -.05), .05, '#7d5330', TAHTA, 4); a.cubuk((.4, 0, 0), (.05, 1.5, -.05), .05, '#7d5330', TAHTA, 4); a.cubuk((0, 0, -.6), (0, 1.3, -.05), .05, '#7d5330', TAHTA, 4)
        with a.it(T(0, .95, .06), RX(pi/2)):
            a.silindir(0, -.06, 0, .6, .14, '#e7d9b2', SAZ, 14)
            for q, c, yy in ((.5, '#d8453a', .085), (.34, '#f3ead6', .09), (.2, '#d8453a', .095)): a.cok([(q*cos(-t), yy, q*sin(-t)) for t in np.linspace(0, 2*pi, 14, False)], c)
        for (p, q) in ((.05, 1.0), (-.18, 1.12), (.2, .8)): a.cubuk((p, q, .12), (p*1.2, q+.05, .62), .018, '#5a3c22', n=3); a.kutu(p*1.2, q+.0, .6, .08, .1, .1, '#f0f0f0')
def cadir(a, x, z, w=1.8, d=2.4, h=1.5, c='#efe6d2', r=0, k=KUMAS):
    with a.yer(x, 0, z, r):
        for sx in (-1, 1):
            q = [(sx*w/2, 0, d/2), (sx*w/2, 0, -d/2), (0, h, -d/2), (0, h, d/2)]; a.cok(q if sx > 0 else q[::-1], c, k); a.cok(q[::-1] if sx > 0 else q, koyu(c, .6), k)
        a.cok([(w/2, 0, -d/2), (-w/2, 0, -d/2), (0, h, -d/2)], koyu(c, .9), k)
        a.cok([(-w/2, 0, d/2), (-w*.14, 0, d/2), (0, h, d/2)], koyu(c, .95), k); a.cok([(w*.14, 0, d/2), (w/2, 0, d/2), (0, h, d/2)], koyu(c, .95), k)
        a.cok([(-w*.14, 0, d/2-.02), (w*.14, 0, d/2-.02), (0, h*.98, d/2-.02)], '#2c2119')
        a.cubuk((0, 0, d/2+.02), (0, h+.35, d/2+.02), .05, '#7d5330', n=5)
def tomruk(a, x, z, n=3, L=2.2, r=0, rr=.22):
    with a.yer(x, 0, z, r):
        for k in range(n):
            for i in range(n-k):
                with a.it(T((i-(n-k-1)/2)*rr*2.05, rr+k*rr*1.75, -L/2), RX(pi/2)):
                    a.torna([(rr, 0), (rr, L)], 8, '#7b5231', TAHTA)
                    for yy, s in ((L, 1), (0, -1)): a.cok([(rr*cos(-s*t), yy, rr*sin(-s*t)) for t in np.linspace(0, 2*pi, 8, False)], '#d8ad72')
def tas_yigin(a, x, z, o=1, c='#b5b2a8', n=5, tohum=1):
    g = np.random.RandomState(tohum)
    with a.yer(x, 0, z, 0, o):
        for i in range(n):
            q = g.uniform(.35, .7); t = g.uniform(0, 6.3); rr = g.uniform(0, .6) if i else 0
            with a.yer(rr*cos(t), .25*(i == n-1), rr*sin(t), g.uniform(0, 3)): a.kutu(0, 0, 0, q, q*.8, q*.85, koyu(c, g.uniform(.88, 1.1)), DUZ, pah=q*.16)
def kaya(a, x, z, r=1, h=1, c='#9b978d', tohum=1, y=0, n=8):
    g = np.random.RandomState(tohum); P = []
    pr = [(1.0, 0), (.95, .35), (.72, .72), (.35, .95)]
    for q, yy in pr: P.append([(r*q*(1+g.uniform(-.2, .2))*cos(2*pi*i/n), y+h*yy*(1+g.uniform(-.13, .13)), r*q*(1+g.uniform(-.2, .2))*sin(2*pi*i/n)) for i in range(n)])
    with a.yer(x, 0, z):
        for A, B in zip(P, P[1:]):
            for i in range(n):
                j = (i+1) % n; cc = koyu(c, g.uniform(.92, 1.08)); a.cok([A[j], A[i], B[i]], cc); a.cok([A[j], B[i], B[j]], cc)
        t = (0, y+h*1.02, 0)
        for i in range(n): a.cok([P[-1][(i+1) % n], P[-1][i], t], koyu(c, 1.08))
def ates(a, x, z, o=1):
    with a.yer(x, 0, z, 0, o):
        for i in range(7): t = 2*pi*i/7; a.kutu(.42*cos(t), 0, .42*sin(t), .2, .16, .2, '#8b877d', DUZ, pah=.04)
        for i in range(4): t = pi*i/4; a.cubuk((-.3*cos(t), .05, -.3*sin(t)), (.3*cos(t), .2, .3*sin(t)), .06, '#4a3020', n=5)
        e = a.takim; a.takim = 2; s = a.sal; a.sal = lambda px, py, pz: py*.9
        a.torna([(.2, .1), (.26, .3), (.14, .62), (0, 1.0)], 6, '#ff9a2e'); a.torna([(.1, .15), (.14, .34), (0, .72)], 6, '#ffe27a'); a.takim = e; a.sal = s
def tekerlek(a, r, k=.12, c='#7d5330'):
    with a.it(RZ(pi/2)):
        a.torna([(r, -k/2), (r*1.02, 0), (r, k/2)], 12, c, TAHTA); a.torna([(r*.8, k/2), (r*.8, -k/2)], 12, koyu(c, .8), TAHTA)
        for s in (1, -1):
            for i in range(12):
                t0, t1 = 2*pi*i/12, 2*pi*(i+1)/12; q = [(r*.8*cos(t0), s*k/2, r*.8*sin(t0)), (r*cos(t0), s*k/2, r*sin(t0)), (r*cos(t1), s*k/2, r*sin(t1)), (r*.8*cos(t1), s*k/2, r*.8*sin(t1))]
                a.cok(q[::-1] if s > 0 else q, koyu(c, 1.1), TAHTA)
        for i in range(3): t = pi*i/3; a.cubuk((-r*.85*cos(t), 0, -r*.85*sin(t)), (r*.85*cos(t), 0, r*.85*sin(t)), .05, koyu(c, .95), n=4)
        a.silindir(0, -k*.8, 0, r*.2, k*1.6, '#4b4b50', n=8)
def araba(a, x, z, r=0, yuk='saman'):
    with a.yer(x, 0, z, r):
        a.kutu(0, .5, 0, 1.1, .12, 2.0, '#8a5a30', TAHTA, alt=True)
        for q in (-1, 1): a.kutu(q*.55, .6, 0, .07, .35, 2.0, '#9a6b40', TAHTA); a.it(T(q*.68, .45, 0)); tekerlek(a, .45); a.cek()
        a.cubuk((-.3, .55, 1), (-.25, .35, 2.1), .05, '#7d5330', n=4); a.cubuk((.3, .55, 1), (.25, .35, 2.1), .05, '#7d5330', n=4)
        if yuk == 'saman': a.kutu(0, .62, 0, 1.0, .6, 1.8, '#dcb659', SAZ, pah=.2)
        elif yuk == 'tas': tas_yigin(a.it(T(0, .6, 0)), 0, 0, .8, n=6); a.cek()
        elif yuk == 'altin': kaya(a.it(T(0, .55, 0)), 0, 0, .5, .5, '#e8b93a', 3); a.cek()
def mancinik(a, x=0, z=0, r=0, o=1):
    with a.yer(x, 0, z, r, o):
        w = '#85582f'
        for q in (-1, 1):
            a.kutu(q*.6, .4, 0, .2, .24, 3.0, w, TAHTA, alt=True)
            a.cubuk((q*.6, .5, -.5), (q*.6, 2.2, .1), .1, w, TAHTA, 5); a.cubuk((q*.6, .5, .8), (q*.6, 2.2, .1), .1, w, TAHTA, 5)
            for zz in (-1.05, 1.05): a.it(T(q*.85, .5, zz)); tekerlek(a, .5, .16); a.cek()
        a.cubuk((-.7, 2.15, .1), (.7, 2.15, .1), .09, '#5b3d22', n=6)
        for zz in (-1.3, 0, 1.3): a.kutu(0, .42, zz, 1.2, .18, .18, w, TAHTA)
        e = a.parca; a.parca = 4
        a.cubuk((0, 2.9, .95), (0, .95, -1.75), .09, '#6d4526', TAHTA, 6, .07); a.kutu(0, 2.55, 1.0, .55, .55, .5, '#7d5330', TAHTA, pah=.05, alt=True)
        a.it(T(0, .82, -1.85)); a.torna([(.05, 0), (.3, .1), (.36, .3)], 8, '#5b3d22'); a.torna([(.3, .28), (.02, .12)], 8, '#3c2817'); a.kure(0, .32, 0, .24, '#7d7a72', n=8, m=5); a.cek()
        a.parca = e

def avlu(a, S, w, d, onac=2.2):
    """alçak çevre duvarı, önde açıklık"""
    c = S.tas; h = .55
    for (x, z, L, eks) in ((0, -d/2, w, 0), (-w/2, 0, d, 1), (w/2, 0, d, 1), (-(w+onac)/4, d/2, (w-onac)/2, 0), ((w+onac)/4, d/2, (w-onac)/2, 0)):
        if S.ad in ('viking', 'gokturk'):
            n = int(L/.34)
            for i in range(n):
                q = -L/2+L*(i+.5)/n; a.kutu(x+(q if not eks else 0), 0, z+(q if eks else 0), .28, .85+.1*(i % 2), .16 if not eks else .28, S.ahsap, TAHTA)
        else:
            a.kutu(x, 0, z, L if not eks else .3, h, .3 if not eks else L, c, S.tk); a.kutu(x, h, z, L+.08 if not eks else .4, .1, .4 if not eks else L+.08, koyu(c, 1.07))
    for x in (-w/2, w/2, -onac/2, onac/2):
        for z in ((d/2,) if abs(x) < w/2-.1 else (-d/2, d/2)):
            a.kutu(x, 0, z, .5, .95, .5, koyu(c, .97), S.tk, pah=.04); a.kutu(x, .95, z, .62, .12, .62, koyu(c, 1.07))

# ---------------- binalar (alan yaklaşık 8x8, ön yüz +z)
def b_kisla(a, S):
    a.zemin(8.4, 8.4, S.zemin); avlu(a, S, 8, 8)
    with a.yer(-.2, .1, -1.9):
        if S.ad == 'gokturk': yurt(a, S, 2.3)
        else: kutle(a, S, 6, 2.1, 2.9, 2 if S.ad in ('osmanli', 'frenk') else 1)
    if S.ad == 'gokturk': a.it(T(2.9, .1, -2.4)); yurt(a, S, 1.1); a.cek()
    a.it(T(0, .1, 0)); manken(a, -2.4, 1.7, .3); manken(a, -1.0, 2.2, -.2); silahlik(a, 2.5, 1.0, -.5); a.fici(3.3, 2.6); a.fici(3.2, 3.2, 0, .85); a.cek()
    a.flama(-1.7, 2.5, -.42, .6, 1.4, S.bayrak); a.flama(1.3, 2.5, -.42, .6, 1.4, S.bayrak)
    a.bayrak(-3.6, .1, 3.6, 3.4, 1.2, .8, S.bayrak); a.bayrak(3.6, .1, 3.6, 3.4, 1.2, .8, S.bayrak)
def b_okcu(a, S):
    a.zemin(8.4, 8.4, S.zemin); avlu(a, S, 8, 8)
    with a.yer(-1.9, .1, -1.6):
        if S.ad == 'gokturk': yurt(a, S, 1.9)
        else: kutle(a, S, 3.2, 2.0, 4.0, 1)
    with a.yer(2.6, .1, -2.6): kule(a, S, .8, 3.6)
    a.it(T(0, .1, 0)); hedef(a, 1.0, 1.0, .0); hedef(a, 2.6, 1.0, -.1); hedef(a, -.4, 2.0, .3); a.saman(2.9, 2.7, 1, 0, .4); a.saman(3.1, 2.1, .9, 0, .1); silahlik(a, -2.6, 2.4, .5); a.cek()
    a.bayrak(-3.6, .1, 3.6, 3.2, 1.2, .8, S.bayrak, tip='ucgen')
def at_model(a, c='#8a5a36', eyer=None, y=0, yele='#3b2719'):
    """durağan/animasyonlu at; bacak parçaları 1..4, baş 5; +z ileri"""
    e = a.parca
    with a.it(T(0, y, 0)):
        with a.it(T(0, 1.02, -.02), RX(pi/2)): a.torna([(0, -.78), (.22, -.7), (.31, -.45), (.27, 0), (.31, .42), (.2, .66), (0, .72)], 9, c)
        for i, (x, z) in enumerate(((-.16, .48), (.16, .48), (-.16, -.5), (.16, -.5))):
            a.parca = 1+i; a.cubuk((x, .98, z), (x, .48, z-.03), .115, c, n=6, r2=.07); a.cubuk((x, .5, z-.03), (x, .1, z), .065, koyu(c, .85), n=6, r2=.055); a.silindir(x, 0, z+.01, .08, .11, '#2b211b', n=6)
        a.parca = 5; a.cubuk((0, 1.05, .52), (0, 1.62, .92), .2, c, n=8, r2=.13)
        with a.it(T(0, 1.68, .92), RX(pi*.70)): a.torna([(0, -.12), (.13, -.06), (.14, .1), (.09, .36), (.075, .46), (0, .5)], 8, c)
        for q in (-1, 1): a.cubuk((q*.07, 1.72, .84), (q*.09, 1.9, .82), .045, c, n=4, r2=.01)
        for i in range(5): t = i/4; a.kutu(0, 1.12+.58*t, .36+.42*t, .07, .24, .16, yele)
        a.parca = 6; a.cubuk((0, 1.12, -.72), (0, .95, -.95), .06, yele, n=5, r2=.09); a.cubuk((0, .95, -.95), (0, .45, -1.02), .09, yele, n=5, r2=.03)
        a.parca = 0
        if eyer: tk = a.takim; a.takim = 1; a.torna_eyer = None; a.kutu(0, 1.1, -.05, .66, .22, .72, eyer, KUMAS, pah=.09); a.kutu(0, .72, -.05, .64, .45, .5, koyu(eyer, .92), KUMAS); a.takim = tk; a.kutu(0, 1.31, -.05, .34, .1, .46, '#5a3620')
    a.parca = e
def b_ahir(a, S):
    a.zemin(8.4, 8.4, S.zemin); avlu(a, S, 8, 8)
    with a.yer(-.3, .1, -2.0): kutle(a, S, 6.2, 1.9, 2.8, 1, pen=0)
    with a.yer(-.3, .1, -.55):
        for i in range(4): a.it(T(-2.2+i*1.5+(0 if i < 2 else .1), .35, 0)); a.pencere(.95, 1.3, '#2a1d14', S.ahsap, DUZ); a.cek()
    a.it(T(0, .1, 0)); a.cit([(-3.2, .7), (1.0, .7), (1.0, 3.2), (-3.2, 3.2)], S.ahsap, .8, True)
    a.it(T(-1.9, 0, 1.9), RY(1.2)); at_model(a, '#8a5a36', S.bayrak); a.cek(); a.it(T(-.2, 0, 2.2), RY(-.7)); at_model(a, '#d9cdb8', None, yele='#8d7f6b'); a.cek()
    a.saman(2.2, .9, 1, 0, .2); a.saman(3.0, 1.0, 1, 0, 1.4); a.saman(2.6, .95, .9, .5, .7); a.kutu(2.6, 0, 2.7, 1.5, .45, .6, '#7d5330', TAHTA); a.kutu(2.6, .36, 2.7, 1.3, .1, .42, '#5da7c9'); a.cek()
    a.bayrak(3.6, .1, 3.6, 3.2, 1.2, .8, S.bayrak)
def b_kusatma(a, S):
    a.zemin(8.4, 8.4, S.zemin); avlu(a, S, 8, 8)
    with a.yer(-2.0, .1, -1.8): kutle(a, S, 3.4, 2.1, 3.6, 1)
    with a.yer(1.9, .1, -2.2):
        for x in (-1.5, 1.5):
            for z in (-1.1, 1.1): a.kutu(x, 0, z, .24, 2.6, .24, S.ahsap, TAHTA)
        with a.it(T(0, 2.6, 0)): a.kirma(3.0, 2.3, .9, S.cati if S.ad != 'gokturk' else '#c9a467', S.ck if S.ad != 'gokturk' else SAZ, .4)
        with a.it(T(-.6, .55, -.3)): tekerlek(a, .55)
        with a.it(T(.1, .55, -.3)): tekerlek(a, .55)
        a.kutu(.9, 0, .2, .9, .75, 1.6, '#8a5a30', TAHTA)
    a.it(T(0, .1, 0)); mancinik(a, 1.4, 1.5, .4, .95); tomruk(a, -2.4, 2.4, 3, 2.0, 1.5); tas_yigin(a, 3.2, 3.0, .8, n=5); a.cek()
    a.bayrak(-3.6, .1, 3.6, 3.2, 1.2, .8, S.bayrak)
def b_hastane(a, S):
    a.zemin(6.6, 6.6, S.zemin)
    with a.yer(-.7, .1, -1.0):
        if S.ad == 'gokturk': yurt(a, S, 1.9, c='#f7f2e6', b='#4d9a5b')
        else: kutle(a, S, 4, 2.0, 3.2, 1)
        if S.ad in ('osmanli', 'memluk'): a.it(T(0, 2.75 if S.ad == 'osmanli' else 2.4, 0)); a.kubbe(1.1, S.kubbe if S.ad == 'osmanli' else S.vurgu, KURSUN, n=14, kasnak=.5, kasnakc=S.duvar, pencere=S.cam); a.cek()
    a.it(T(0, .1, 0)); cadir(a, 2.2, 1.6, 1.7, 2.2, 1.5, '#f6f1e4', -.2); cadir(a, 2.3, -1.6, 1.6, 2.0, 1.4, '#f6f1e4', .15)
    for i in range(3):
        a.kutu(-1.9+i*1.0, 0, 2.2, .75, .22, 1.3, '#7d5330', TAHTA)
        for j in range(3): a.kure(-1.9+i*1.0, .32, 1.8+j*.4, .2, ('#5f9a3c', '#8ab84a', '#4f8f56')[i], YAPRAK, 6, 4)
    a.cek(); a.bayrak(-2.9, .1, 2.9, 3.0, 1.0, .75, '#4d9a5b', takim=0)
def b_akademi(a, S):
    a.zemin(7.6, 7.6, S.zemin)
    with a.yer(-.6, .1, -.7):
        if S.ad == 'gokturk': yurt(a, S, 2.3, tepe='#2a78b5'); y = 0
        elif S.ad == 'cin':
            y = kutle(a, S, 3.8, 1.8, 3.8, 1, cat=False)
            with a.it(T(0, y, 0)): a.pagoda(3.8, 3.8, .9, S.cati, .8, .45, 1.3)
            with a.it(T(0, y+.8, 0)): y2 = kutle(a, S, 2.6, 1.3, 2.6, 1, False, False, .1, 2); a.it(T(0, y2, 0)); a.pagoda(2.6, 2.6, 1.3, S.cati, .75, .45); a.cek()
        else:
            y = kutle(a, S, 4.4, 2.1, 3.8, 1 if S.ad in ('viking', 'roma') else 2)
    with a.yer(2.3, .1, 1.0):
        if S.ad in ('osmanli', 'roma', 'memluk', 'frenk'):
            a.silindir(0, 0, 0, 1.15, 3.6, S.duvar, S.dk, 14, 1.05); a.torna([(1.05, 3.5), (1.25, 3.62), (1.25, 3.8), (1.05, 3.85)], 14, S.tas)
            for i in range(5): a.it(RY(i*2*pi/5), T(0, 1.9, 1.09)); a.kemer(.42, .85, S.cam, PENCERE, .5, cer=S.tas); a.cek()
            a.it(T(0, 3.8, 0)); a.kubbe(1.02, S.kubbe if S.ad != 'roma' else '#b98a3a', S.kk, 'yarim', 14); a.cek()
        else:
            a.kutu(0, 0, 0, 2.2, .5, 2.2, S.tas, S.tk, pah=.08)
            # halkalı küre
            for m in (np.eye(4), RX(pi/2), RZ(pi/2.6)): a.it(T(0, 1.75, 0), m); a.torna([(.9, -.05), (.98, 0), (.9, .05), (.84, 0), (.9, -.05)], 18, '#d9a441'); a.cek()
            a.kure(0, 1.75, 0, .32, '#3b8fb8', n=10, m=6); a.cubuk((0, .5, 0), (0, .85, 0), .12, '#8a6238'); 
    a.it(T(0, .1, 0)); a.kutu(-2.3, 0, 2.4, 1.3, .55, .7, '#8a5a30', TAHTA); a.kutu(-2.5, .55, 2.4, .4, .12, .3, '#b03a2e'); a.kutu(-2.5, .67, 2.4, .36, .1, .3, '#2f6fa3'); a.kutu(-2.0, .55, 2.45, .5, .04, .4, '#f2e8cf'); a.agac(-3.0, .9+1.6-1.2, 1.9, 'servi', '#4f7f3a'); a.cek()
def b_depo(a, S):
    a.zemin(6.6, 6.6, S.zemin)
    with a.yer(-.3, .1, -.9):
        if S.ad == 'gokturk': yurt(a, S, 2.2, b='#8a5a30')
        else: kutle(a, S, 5.0, 2.3, 3.6, 1, pen=1)
    a.it(T(0, .1, 0))
    for (x, z) in ((2.6, 1.5), (2.6, 2.2), (2.0, 2.6)): a.fici(x, z)
    a.sandik(-2.4, 2.0, .8, .7, .8); a.sandik(-1.6, 2.3, .6, .55, .6, 0, .4); a.sandik(-2.35, 2.0, .5, .45, .5, .7, .2)
    for i, (x, z) in enumerate(((.7, 2.5), (1.1, 2.1), (.3, 2.0))): a.torna_ = 0; a.it(T(x, 0, z)); a.torna([(.24, 0), (.3, .2), (.24, .42), (.08, .5), (.13, .6)], 8, '#d8c08c', KUMAS); a.cek()
    a.cek()
def b_han(a, S):
    a.zemin(7.4, 7.4, S.zemin)
    with a.yer(-.5, .1, -.9):
        if S.ad == 'gokturk': yurt(a, S, 2.5, b='#b8352c'); y = 2
        else: y = kutle(a, S, 4.8, 1.9, 3.8, 2)
    with a.it(T(0, .1, 0)):
        for (x, z) in ((2.5, 1.2), (.4, 2.6)):
            a.silindir(x, 0, z, .12, .6, '#6b4526', TAHTA, 6); a.silindir(x, .6, z, .55, .09, '#9a6b40', TAHTA, 12)
            for i in range(3): t = 2*pi*i/3+.4; a.silindir(x+.85*cos(t), 0, z+.85*sin(t), .18, .38, '#7d5330', TAHTA, 7)
            a.silindir(x+.15, .69, z, .09, .2, '#c9a24a', n=6); a.silindir(x-.2, .69, z+.12, .08, .16, '#a8532f', n=6)
        a.fici(-2.9, 1.9); a.fici(-2.9, 2.55); a.fici(-2.9, 2.2, .6)
    for x in (-2.0, 1.0):
        a.kutu(x, 2.0, 1.35, .06, .06, .7, S.ahsap); e = a.takim; a.takim = 2; a.it(T(x, 1.5, 1.6)); a.torna([(.08, 0), (.19, .12), (.19, .3), (.08, .42)], 8, '#ffb545'); a.cek(); a.takim = e
    a.kutu(2.95, .1, 2.9, .12, 2.3, .12, S.ahsap, TAHTA); a.kutu(2.6, 2.1, 2.9, .85, .55, .1, '#b8863b', TAHTA, alt=True); a.kutu(2.6, 2.22, 2.97, .3, .3, .04, '#f2dc9a')
def b_ittifak(a, S):
    a.zemin(7.4, 7.4, S.zemin)
    with a.yer(0, .1, -1.0):
        if S.ad == 'gokturk': yurt(a, S, 2.4)
        else:
            y = kutle(a, S, 5.4, 2.5, 3.8, 1)
            if S.ad in ('osmanli', 'memluk'): a.it(T(0, 3.3 if S.ad == 'osmanli' else 2.9, 0)); a.kubbe(1.35, S.kubbe, S.kk, n=16, kasnak=.55, kasnakc=S.duvar, pencere=S.cam); a.cek()
    for i, c in enumerate((S.bayrak, '#e0b33d', '#3b6fb5', '#4d9a5b')): a.bayrak(-2.7+i*1.8, .1, 3.1-.4*(i in (1, 2)), 3.0+.5*(i in (1, 2)), .9, 1.1, c, takim=1 if i == 0 else 0)
    a.it(T(0, .1, 2.0)); a.silindir(0, 0, 0, .85, .3, S.tas, S.tk, 12); a.silindir(0, .3, 0, .6, .12, '#d9a441', n=12); a.cek()
def b_izci(a, S):
    a.zemin(5.6, 5.6, S.zemin)
    with a.yer(-1.2, .1, -1.1): kule(a, S, .95, 3.8)
    a.it(T(0, .1, 0)); cadir(a, 1.5, -1.0, 1.8, 2.3, 1.5, S.bayrak, .1)
    a.kutu(.9, 0, 1.6, 1.5, .6, .95, '#8a5a30', TAHTA); a.kutu(.9, .6, 1.6, 1.25, .04, .75, '#efdcae'); a.kutu(.7, .64, 1.5, .4, .02, .3, '#7aa35a'); a.kutu(1.15, .64, 1.7, .3, .02, .25, '#5a92b8')
    a.sandik(-1.6, 1.7, .6, .5, .6, 0, .3); a.cek(); a.bayrak(2.4, .1, 2.3, 2.8, 1.0, .6, S.bayrak, tip='ucgen')
def tezgah(a, x, z, c1, c2, r=0, mal='meyve'):
    with a.yer(x, 0, z, r):
        for sx in (-1, 1):
            for sz, h in ((-.6, 1.9), (.6, 1.6)): a.kutu(sx*.95, 0, sz, .09, h, .09, '#7d5330', TAHTA)
        for i in range(6):
            x0, x1 = -1.1+i*2.2/6, -1.1+(i+1)*2.2/6; c = c1 if i % 2 else c2; q = [(x0, 1.52, .95), (x1, 1.52, .95), (x1, 1.98, -.75), (x0, 1.98, -.75)]
            a.cok(q, c, KUMAS); a.cok(q[::-1], koyu(c, .6), KUMAS); a.cok([(x0, 1.34, .97), (x1, 1.34, .97), (x1, 1.52, .95), (x0, 1.52, .95)], c, KUMAS)
        a.kutu(0, 0, .1, 1.9, .75, .8, '#9a6b40', TAHTA)
        for i in range(4):
            for j in range(2): a.kure(-.7+i*.46, .8, -.08+j*.36, .14, {'meyve': ('#d8453a', '#e8a13a', '#7ab04a', '#c9516b')[i], 'canak': ('#b8673a', '#c98a4a', '#3b8fb8', '#8f5a3a')[i], 'kumas': ('#8f3b8a', '#2f8f8a', '#d9a441', '#b8352c')[i]}[mal], n=6, m=4)
def b_pazar(a, S):
    a.zemin(7.4, 7.4, S.zemin); a.it(T(0, .12, 0))
    tezgah(a, -2.0, 1.7, S.bayrak, '#f3ead6', .1, 'meyve'); tezgah(a, 1.9, 1.8, '#2f8f8a', '#f3ead6', -.12, 'canak'); tezgah(a, 2.3, -1.4, '#d9a441', '#f3ead6', -1.3, 'kumas'); a.cek()
    with a.yer(-1.2, .1, -1.8):
        if S.ad == 'gokturk': yurt(a, S, 1.5, b='#d9a441')
        else: kutle(a, S, 3.4, 1.9, 2.3, 1)
    a.it(T(0, .1, 0)); araba(a, .3, .0, .9, 'saman'); a.sandik(3.2, 3.1, .5, .45, .5); a.fici(-3.2, 0); a.cek()
def b_demirci(a, S):
    a.zemin(6.6, 6.6, S.zemin)
    with a.yer(-1.0, .1, -.9):
        if S.ad == 'gokturk': yurt(a, S, 1.7, b='#6b4526')
        else: kutle(a, S, 3.2, 2.0, 3.4, 1)
    with a.yer(1.7, .1, -1.0):
        for x in (-1.1, 1.1): a.kutu(x, 0, 1.4, .2, 2.1, .2, S.ahsap, TAHTA)
        a.kutu(0, 0, -.6, 2.2, 1.2, 1.1, '#8b877d', MOLOZ, pah=.08); a.kutu(0, 1.2, -.6, 1.3, 2.9, .9, '#8b877d', MOLOZ, pah=.06, daral=.18)
        e = a.takim; a.takim = 2; a.kutu(0, .35, -.04, 1.0, .6, .06, '#ff8a2a'); a.takim = e
        a.cok([(-1.4, 2.05, 1.7), (1.4, 2.05, 1.7), (1.4, 2.75, -1.1), (-1.4, 2.75, -1.1)], '#8a5a3a' if S.ad != 'cin' else S.cati, PADAVRA); a.cok([(-1.4, 2.05, 1.7), (1.4, 2.05, 1.7), (1.4, 2.75, -1.1), (-1.4, 2.75, -1.1)][::-1], '#4a3020', TAHTA)
    a.it(T(0, .1, 0)); a.silindir(1.6, 0, 1.3, .3, .55, '#6b4526', TAHTA, 8); a.kutu(1.6, .55, 1.3, .3, .16, .7, '#4d525b', pah=.03); a.kutu(1.6, .7, 1.3, .36, .14, .95, '#626873', pah=.03)
    silahlik(a, -1.4, 2.2, .1); a.fici(2.8, 1.7, 0, 1); a.kutu(.5, 0, 2.4, .9, .4, .7, '#3a3a3e', MOLOZ, pah=.1); a.cek()
def b_gozcu(a, S): a.zemin(3.8, 3.8, S.zemin); a.it(T(0, .1, 0)); y = kule(a, S, 1.15, 5.2); a.cek(); a.bayrak(1.5, .1, 1.5, 2.6, .9, .6, S.bayrak, tip='ucgen')
def b_insaat(a, S):
    a.zemin(4.8, 4.8, S.zemin)
    with a.yer(-.6, .1, -.8):
        if S.ad == 'gokturk': yurt(a, S, 1.25, b='#d9a441')
        else: kutle(a, S, 2.6, 1.7, 2.2, 1, pen=1)
    a.it(T(0, .1, 0)); tomruk(a, 1.6, .9, 2, 1.8, 0); a.kutu(-1.3, 0, 1.7, 1.2, .3, .7, '#c47a52', TUGLA); a.kutu(-1.25, .3, 1.7, .8, .28, .6, '#c47a52', TUGLA)
    a.cubuk((1.8, 0, -1.5), (1.8, 3.4, -1.5), .1, S.ahsap, TAHTA); a.cubuk((1.8, 3.3, -1.5), (.5, 3.7, -.2), .08, S.ahsap, TAHTA); a.cubuk((.5, 3.7, -.2), (.5, 2.6, -.2), .025, '#c9b07a', n=4); a.kutu(.5, 2.2, -.2, .5, .4, .5, S.tas, KESME, alt=True); a.cek()
def b_kale(a, S):
    a.zemin(8.8, 8.8, S.zemin)
    w = 6.2; h = 2.6
    if S.ad in ('viking', 'gokturk'):
        for (L, m) in dort(a, w, w):
            with a.it(m):
                n = int(L/.4)
                for i in range(n): q = -L/2+L*(i+.5)/n; (abs(q) > 1 or m[2, 3] < w/2-.01) and (a.silindir(q, 0, 0, .21, h+.15*(i % 2), S.sur, TAHTA, 6), a.torna and a.it(T(q, h+.15*(i % 2), 0)), a.torna([(.21, 0), (0, .4)], 6, koyu(S.sur, 1.1)), a.cek())
        with a.yer(0, .1, -.6): yurt(a, S, 2.0) if S.ad == 'gokturk' else kutle(a, S, 3.0, 2.4, 3.8, 1)
    else:
        for (L, m) in dort(a, w, w):
            with a.it(m): a.kutu(0, 0, 0, L, h, .9, S.sur, KESME); a.kutu(0, h-.06, 0, L, .12, 1.05, koyu(S.sur, .92)); [a.kutu(-L/2+L*(i+.5)/7, h, .38, .5, .45, .25, S.sur, KESME) for i in range(7)]
        with a.yer(0, .1, -.4): kutle(a, S, 3.0, 2.2, 3.0, 2, False)
    for sx in (-1, 1):
        for sz in (-1, 1): a.it(T(sx*w/2, 0, sz*w/2)); kule(a, S, .95, 4.0); a.cek()
    with a.yer(0, 0, w/2+.45): kapi(a, S, 1.5, 2.0)
    a.flama(-1.6, 2.4, w/2+.45, .6, 1.3, S.bayrak); a.flama(1.6, 2.4, w/2+.45, .6, 1.3, S.bayrak)
def b_anit(a, S):
    a.zemin(5.6, 5.6, S.zemin); A = '#e0ae45'
    a.kutu(0, .1, 0, 3.8, .35, 3.8, S.tas, S.tk, pah=.08); a.kutu(0, .45, 0, 2.8, .35, 2.8, koyu(S.tas, 1.05), S.tk, pah=.08); a.kutu(0, .8, 0, 1.7, 1.3, 1.7, S.tas, S.tk, pah=.1); a.kutu(0, 2.1, 0, 2.0, .18, 2.0, koyu(S.tas, 1.08))
    a.it(T(0, 2.28, 0), SC(1.05))
    if S.ad == 'gokturk': # kurt başı tuğ
        a.cubuk((0, 0, 0), (0, 2.6, 0), .09, S.ahsap); a.it(T(0, 2.7, .1)); a.kure(0, 0, 0, .3, A, n=8, m=6); a.cubuk((0, -.05, .1), (0, -.1, .6), .16, A, n=6, r2=.08); a.cubuk((-.14, .2, 0), (-.17, .5, 0), .09, A, n=4, r2=.01); a.cubuk((.14, .2, 0), (.17, .5, 0), .09, A, n=4, r2=.01); a.cek()
        for i in range(5): t = 2*pi*i/5; a.cubuk((.16*cos(t), 2.3, .16*sin(t)), (.24*cos(t), 1.3, .24*sin(t)), .07, '#2c2320', n=5, r2=.02)
    else:
        at_model(a, A, None, yele=koyu(A, .8)); a.torna([(.2, 1.3), (.26, 1.6), (.2, 1.95), (.08, 2.02)], 8, koyu(A, 1.05)); a.kure(0, 2.18, 0, .17, A, n=8, m=6); a.cubuk((.2, 1.85, 0), (.55, 2.5, .5), .06, A); a.cubuk((.55, 2.5, .5), (.62, 3.3, .62), .045, koyu(A, 1.15), n=4, r2=.005); a.cubuk((-.16, 1.45, .1), (-.26, .95, .3), .09, A)
    a.cek()
    for sx in (-1, 1): a.agac(sx*2.2, 2.2, 1.5, 'servi', '#4f7f3a', .1)
def b_ciftlik(a, S):
    a.zemin(8.2, 8.2, '#9c7a4c', DUZ, .1)
    for i in range(6):
        x = -3.3+i*.95; e = a.sal; a.sal = lambda px, py, pz: max(0, py-.1)*.5
        for j in range(9): z = -.6+j*.5; a.kutu(x, .1, z, .5, .62+.08*((i*3+j*5) % 3), .4, koyu('#e4b94c', .93+.05*((i+j) % 3)), EKIN, pah=.1)
        a.sal = e
    a.cit([(-3.9, -1.1), (2.4, -1.1), (2.4, 3.9), (-3.9, 3.9)], S.ahsap, .55, True)
    with a.yer(-1.9, .1, -2.6): yurt(a, S, 1.2, b='#7aa04a') if S.ad == 'gokturk' else kutle(a, S, 3.2, 1.6, 1.8, 1, pen=1)
    with a.yer(3.0, .1, -2.4): # yel değirmeni
        a.torna([(1.05, 0), (.75, 2.9)], 10, S.duvar if S.ad not in ('viking', 'gokturk') else '#d9c9a6', SIVA); a.torna([(.95, 2.85), (.5, 3.4), (0, 3.9)], 10, S.cati if S.ad not in ('memluk', 'gokturk') else '#a8642f', S.ck, yumusak=False)
        a.cubuk((0, 3.0, 0), (0, 3.05, 1.15), .09, '#5b3d22')
        e = a.parca; a.parca = 7
        for i in range(4):
            t = pi/2*i+.35
            with a.it(T(0, 3.05, 1.12), RZ(t)): a.kutu(0, .1, 0, .08, 2.0, .07, '#6b4526'); q = [(.05, .5, .03), (.52, .5, .03), (.52, 2.05, .03), (.05, 2.05, .03)]; a.cok(q, '#f3ead6', KUMAS); a.cok(q[::-1], '#d9cfb8', KUMAS)
        a.parca = e
    with a.it(T(0, .1, 0)): a.saman(3.3, .6, 1, 0, .3); a.saman(3.2, 1.4, 1, 0, 1.2); araba(a, 3.3, 2.9, .2, 'saman')
def b_kereste(a, S):
    a.zemin(8.2, 8.2, '#a58a62', DUZ, .1); a.it(T(0, .1, 0))
    with a.yer(-1.6, 0, -1.6):
        for x in (-2, 2):
            for z in (-1.4, 1.4): a.kutu(x, 0, z, .26, 2.3, .26, S.ahsap, TAHTA)
        with a.it(T(0, 2.3, 0)): cati(a, S, 4.0, 2.8, 0) if S.ad not in ('memluk', 'cin') else a.kirma(4, 2.8, 1.1, S.cati if S.ad == 'cin' else '#b0794a', S.ck if S.ad == 'cin' else PADAVRA)
        a.kutu(0, .55, 0, 3.4, .14, .8, '#8a5a30', TAHTA, alt=True); [a.kutu(x, 0, 0, .16, .6, .7, S.ahsap) for x in (-1.3, 1.3)]
        with a.it(T(0, .75, 0), RY(pi/2)): e = a.parca; a.parca = 8; a.it(RZ(pi/2)); a.silindir(0, -.03, 0, .62, .06, '#c9ced6', n=16); a.cek(); a.parca = e
        with a.it(T(-1.6, .7, 0), RZ(-pi/2)): a.torna([(.24, 0), (.24, 2.6)], 8, '#8a5f38', TAHTA)
    tomruk(a, 2.6, -1.8, 4, 2.6, 0, .26); tomruk(a, 2.5, 1.7, 3, 2.4, .2, .24); [a.kutu(-2.3, i*.14, 2.2, 1.0, .1, 2.4, koyu('#d8ad72', 1-.05*(i % 2)), TAHTA) for i in range(6)]
    for x, z in ((.1, 1.6), (.4, 3.0), (-.4, 3.3)): a.silindir(x, 0, z, .3, .3, '#7b5231', TAHTA, 8, .26, ust='#d8ad72')
    a.agac(-3.5, -3.5, 2.8, 'cam', '#4c7d3c'); a.agac(3.6, -3.7, 2.5, 'cam', '#568a40'); a.cek()
def b_tas(a, S):
    a.zemin(8.2, 8.2, '#b3a88f', DUZ, .1); a.it(T(0, .1, 0)); kaya(a, -1.5, -1.9, 2.3, 2.6, '#aaa79d', 4, n=10); kaya(a, 1.7, -2.4, 1.5, 1.7, '#b5b2a8', 7); kaya(a, -3.2, .3, .8, .9, '#a09c92', 9)
    for i, (x, y, z) in enumerate(((1.4, 0, .4), (2.4, 0, .5), (1.9, .62, .45), (-1.0, 0, 1.6), (-1.2, 0, 2.6), (0, 0, 3.0))): a.it(T(x, y, z), RY(i*.35)); a.kutu(0, 0, 0, .92, .62, .7, '#cfccc2', KESME, pah=.05); a.cek()
    a.cubuk((2.9, 0, 2.6), (2.9, 3.3, 2.6), .12, S.ahsap, TAHTA); a.cubuk((2.9, 3.2, 2.6), (1.0, 3.6, 1.6), .09, S.ahsap, TAHTA); a.cubuk((1.0, 3.6, 1.6), (1.0, 2.0, 1.6), .03, '#c9b07a', n=4); a.kutu(1.0, 1.5, 1.6, .75, .5, .6, '#cfccc2', KESME, alt=True)
    araba(a, -2.8, 2.2, .5, 'tas'); a.cek(); a.bayrak(3.7, .1, -3.6, 2.4, .8, .5, S.bayrak, tip='ucgen')
def b_altin(a, S):
    a.zemin(8.2, 8.2, '#ab9a78', DUZ, .1); a.it(T(0, .1, 0)); kaya(a, -.4, -1.7, 2.9, 3.0, '#8f8675', 12, n=11); kaya(a, 2.6, -2.2, 1.3, 1.5, '#9a907d', 5)
    with a.yer(-.2, 0, 1.0): a.kutu(0, 0, -.5, 1.8, 2.0, 1.0, '#4a3422', TAHTA); a.pencere(1.3, 1.65, '#15100c', None, DUZ); a.kutu(-.75, 0, .08, .22, 1.8, .22, S.ahsap, TAHTA); a.kutu(.75, 0, .08, .22, 1.8, .22, S.ahsap, TAHTA); a.kutu(0, 1.75, .08, 1.9, .24, .26, S.ahsap, TAHTA)
    for i, (x, y, z, r) in enumerate(((-2.0, 1.3, -.2, .34), (1.5, 1.0, -.3, .3), (-1.0, 2.3, -.9, .3), (.7, 2.3, -1.0, .34), (2.6, 1.1, -1.1, .3))): kaya(a, x, z, r, r*1.1, '#f0be3c', 20+i, y, 6)
    for zz in range(6): a.kutu(-.2, 0, 1.3+zz*.45, 1.2, .07, .16, '#6b4526', TAHTA)
    for q in (-.62, .22): a.kutu(q, .07, 2.5, .07, .07, 2.6, '#7d8089')
    a.it(T(-.2, .08, 2.6)); a.kutu(0, .28, 0, .85, .55, 1.0, '#6d5138', TAHTA, pah=.04, alt=True); [a.it(T(sx*.45, .2, sz*.3)) and tekerlek(a, .2, .1, '#5a5e66') or a.cek() for sx in (-1, 1) for sz in (-1, 1)]; kaya(a, 0, 0, .38, .35, '#f0be3c', 31, .75, 7); a.cek()
    with a.yer(2.6, 0, 1.6): kutle(a, S, 1.9, 1.5, 1.7, 1, pen=1) if S.ad != 'gokturk' else yurt(a, S, 1.0, b='#d9a441')
    a.fici(-2.8, 2.2); a.sandik(-2.9, 3.0, .7, .5, .6); a.cek()

# --- evler
def b_ev1(a, S):
    if S.ad == 'gokturk': yurt(a, S, 1.35, b='#b8352c'); return
    kutle(a, S, 2.6, 1.6, 2.2, 1, pen=1, tab=.2)
    if S.ad in ('frenk', 'viking', 'roma', 'osmanli'): a.kutu(.8, 1.8, -.4, .4, 1.4, .4, '#a08a72', TUGLA)
def b_ev2(a, S):
    if S.ad == 'gokturk': yurt(a, S, 1.1, b='#2a78b5'); a.it(T(1.9, 0, .6)); yurt(a, S, .75, b='#2a78b5', n=12); a.cek(); return
    kutle(a, S, 2.3, 1.45, 2.6, 2 if S.ad in ('osmanli', 'roma', 'frenk', 'memluk') else 1, pen=1, tab=.2)
def b_ev3(a, S):
    if S.ad == 'gokturk': cadir(a, 0, 0, 2.0, 2.6, 1.6, '#e9dcc0'); a.saman(1.6, .4, .8); return
    with a.yer(-.6, 0, 0): kutle(a, S, 2.0, 1.5, 2.8, 1, pen=1, tab=.2)
    with a.yer(1.1, 0, -.3): kutle(a, S, 1.7, 1.2, 1.8, 1, kp=False, pen=1, tab=.2)

# --- merkez (3 kademe)
def b_merkez(a, S, t):
    q = {1: .8, 2: .94, 3: 1.08}[t]; Z = 13.6
    a.zemin(Z*q, Z*q, S.zemin, KALDIRIM, .2, .8)
    A = '#e3b341'; a.it(T(0, .2, 0), SC(q))
    if S.ad == 'osmanli':
        if t == 1:
            a.kutu(0, 0, 0, 8.6, .5, 7.6, S.tas, KESME, pah=.1); a.it(T(0, .5, -.4)); kutle(a, S, 6.2, 2.1, 4.6, 2); a.cek(); a.it(T(0, .5, 3.8)); a.merdiven(2.2, 3, S.tas, .17); a.cek()
            for x in (-3.6, 3.6): a.agac(x, 2.6, 2.6, 'servi', '#4f7f3a', .5)
        else:
            a.kutu(0, 0, -.4, 11.6, .6, 10.4, S.tas, KESME, pah=.12); a.it(T(0, .6, 4.8)); a.merdiven(3.2, 4, koyu(S.tas, 1.05), .15, .34); a.cek()
            a.it(T(0, .6, -.8)); w = 6.0; H = 3.4 if t == 2 else 4.0
            a.kutu(0, 0, 0, w, H, w, S.duvar, KESME, pah=.08); a.kutu(0, H-.25, 0, w+.3, .3, w+.3, S.tas)
            for (L, m) in dort(a, w, w):
                with a.it(m): a.it(T(0, .4, 0)); pencereler(a, S, L*.96, 0, 4, .6, 1.0); a.cek(); a.it(T(0, 2.0, 0)); pencereler(a, S, L*.9, 0, 4, .5, .8); a.cek()
            a.it(T(0, H, 0)); a.kubbe(2.65, S.kubbe, KURSUN, 'yarim', 24, kasnak=.95, kasnakc=S.duvar, pencere=S.cam); a.cek()
            for sx in (-1, 1):
                for sz in (-1, 1): a.it(T(sx*w*.42, H, sz*w*.42)); a.kubbe(.72, S.kubbe, KURSUN, 'yarim', 12, kasnak=.35, kasnakc=S.duvar); a.cek()
            # revak
            for i in range(5):
                x = (i-2)*1.75; a.it(T(x, 0, w/2+1.0)); a.it(T(0, 2.5, 0)); a.kutu(0, 0, 0, 1.75, .3, 1.9, S.tas, alt=True); a.it(T(0, .28, 0)); a.kubbe(.72, S.kubbe, KURSUN, 'yarim', 12, alem=None if i != 2 else A); a.cek(); a.cek(); a.cek()
            for i in range(6): a.sutun((i-2.5)*1.75, 0, w/2+1.75, .16, 2.55, '#f4eee0', n=8)
            a.it(T(0, 0, w/2+.02)); kapi(a, S, 1.7, 2.4); a.cek()
            for sx in (-1, 1): a.it(T(sx*4.4, 0, -.6)); a.kutu(0, 0, 0, 2.8, 2.5, 5.2, S.duvar, S.dk, pah=.06); a.it(RY(sx*pi/2), T(0, .8, 1.4)); pencereler(a, S, 4.8, 0, 4, .5, .8); a.cek(); a.it(T(0, .8, 2.6)); pencereler(a, S, 2.6, 0, 2, .5, .8); a.cek(); a.it(T(0, 2.5, 0)); a.kirma(2.8, 5.2, .8, S.kubbe, KURSUN, .35); a.cek(); a.cek()
            if t == 3:
                for sx in (-1, 1): # yarım kubbeler ve kuleler
                    a.it(T(sx*w*.5, H-.9, 0)); a.kubbe(1.5, S.kubbe, KURSUN, 'yarim', 16, alem=None); a.cek()
                    a.it(T(sx*5.0, 0, -4.0)); hh = 7.6 # adalet kulesi (saray)
                    a.kutu(0, 0, 0, 1.9, hh*.62, 1.9, S.duvar, KESME, pah=.06); a.kutu(0, hh*.62, 0, 2.2, .22, 2.2, S.tas); a.kutu(0, hh*.62+.2, 0, 1.6, hh*.26, 1.6, S.duvar, S.dk, pah=.05)
                    for (L, m) in dort(a, 1.6, 1.6): a.it(m, T(0, hh*.62+.5, 0)); pencereler(a, S, 1.5, 0, 2, .42, 1.0); a.cek()
                    a.it(T(0, hh*.88+.2, 0)); a.kutu(0, 0, 0, 1.95, .16, 1.95, S.tas); a.torna([(1.35, .12), (.8, 1.0), (.3, 2.2), (0, 3.0)], 4, S.kubbe, KURSUN, False, faz=pi/4); a.torna([(.04, 2.9), (.13, 3.1), (.03, 3.3), (0, 3.7)], 6, A); a.cek(); a.cek()
                a.it(T(0, H-.9, -w*.5)); a.kubbe(1.7, S.kubbe, KURSUN, 'yarim', 16, alem=None); a.cek()
            a.cek()
            for x in (-4.9, -3.2, 3.2, 4.9): a.agac(x, 4.4 if abs(x) < 4 else 3.9, 2.4, 'servi', '#4f7f3a', .6)
            a.flama(-1.7, 2.4, w/2+1.22, .7, 1.5, S.bayrak); a.flama(1.7, 2.4, w/2+1.22, .7, 1.5, S.bayrak)
    elif S.ad == 'gokturk':
        n = t
        for i in range(n): a.silindir(0, i*.45, 0, 5.9-i*.75, .45, koyu(S.tas, 1-.04*i), S.tk, 20)
        y = n*.45; r = {1: 3.2, 2: 3.6, 3: 3.5}[t]
        a.it(T(0, y, 5.9-(n-1)*.75-.1)); a.merdiven(2.2, max(1, n*2), koyu(S.tas, 1.1), .22, .3); a.cek()
        a.it(T(0, y, -.4)); yurt(a, S, r, r*.72, c='#f4ecd8', b='#b8352c' if t == 1 else S.vurgu, n=24, tepe=A)
        if t >= 2:
            H = r*.72+r*.55; a.it(T(0, H, 0)); a.silindir(0, 0, 0, r*.42, r*.32, '#f4ecd8', KUMAS, 16); a.torna([(r*.44, r*.02), (r*.46, r*.1), (r*.44, r*.16)], 16, A); a.torna([(r*.56, r*.3), (r*.4, r*.52), (r*.18, r*.72), (0, r*.8)], 16, S.vurgu, KUMAS, dilim=1); a.torna([(.1, r*.76), (.22, r*.86), (.06, r*.98), (0, r*1.2)], 8, A); a.cek()
        a.cek()
        for i in range(8 if t == 3 else 6):
            tt = 2*pi*(i+.5)/(8 if t == 3 else 6); x, z = 5.2*cos(tt), 5.2*sin(tt)
            if z > 3.5 and abs(x) < 2: continue
            if i % 2 == 0 and t > 1: a.it(T(x*1.02, 0, z*1.02), RY(-tt+pi/2)); a.torna([(.3, .4), (.32, 1.1), (.26, 1.6), (.12, 1.7)], 8, '#9c988c', MOLOZ); a.kure(0, 1.95, 0, .28, '#a8a498', MOLOZ, 8, 6); a.cek()
            else: a.bayrak(x, .3, z, 3.4, 1.0, .75, S.bayrak, tip='ucgen')
        for sx in (-1, 1): a.it(T(sx*4.9, 0, 3.0 if t > 1 else 3.4)); yurt(a, S, 1.1, b=S.vurgu, n=14); a.cek()
        if t == 3:
            for sx in (-1, 1): a.it(T(sx*2.1, y, 3.6)); a.cubuk((0, 0, 0), (0, 3.6, 0), .08, S.ahsap); a.kure(0, 3.7, 0, .2, A, n=8, m=5); [a.cubuk((.1*cos(k), 3.3, .1*sin(k)), (.2*cos(k), 2.3, .2*sin(k)), .06, '#2c2320', n=4, r2=.02) for k in (0, 1.6, 3.1, 4.7)]; a.cek()
    elif S.ad == 'roma':
        n = t+1
        for i in range(n): a.kutu(0, i*.28, 0, 10.4-i*.5+(t-1)*.6, .28, 9.6-i*.5+(t-1)*.4, koyu(S.tas, 1+.02*i), KESME)
        y = n*.28
        a.it(T(0, y, 0)); w = {1: 5.4, 2: 6.4, 3: 7.0}[t]; h = {1: 2.6, 2: 3.2, 3: 3.7}[t]; nk = {1: 4, 2: 6, 3: 8}[t]
        a.it(T(0, 0, -.9)); a.kutu(0, 0, 0, w-.5, h, 5.0, S.duvar, KESME, pah=.05)
        for (L, m) in dort(a, w-.5, 5.0)[1:]:
            with a.it(m, T(0, .9, 0)): pencereler(a, S, L*.9, 0, 4, .5, 1.1)
        a.it(T(0, 0, 2.5)); kapi(a, S, 1.6, 2.3); a.cek(); a.cek()
        for i in range(nk): a.sutun(-w/2+.3+(w-.6)*i/(nk-1), 0, 3.1, .23, h, '#f8f3e8', n=12)
        for sx in (-1, 1): a.sutun(sx*(w/2-.3), 0, 2.2, .23, h, '#f8f3e8', n=12)
        a.kutu(0, h, 0, w+.3, .5, 7.3, '#f4ecdc', KESME, alt=True); a.kutu(0, h+.5, 0, w+.6, .16, 7.6, S.tas, alt=True)
        a.it(T(0, h+.66, 0)); a.besik(w+.4, 7.3, w*.2, S.cati, S.ck, .2, .18, alin='#f4ecdc', yan=.2); a.it(T(0, w*.06, 3.68)); a.silindir(0, 0, 0, .01, .01, A); a.kure(0, .3, .0, .34, A, n=10, m=6, basik=1); a.cek(); a.cek()
        for x in (-w/2-.2, w/2+.2): a.kure(x, h+.95, 3.7, .2, A, n=8, m=5)
        a.kure(0, h+w*.2+1.15, 3.7, .24, A, n=8, m=5)
        if t >= 2:
            for sx in (-1, 1):
                a.it(T(sx*(w/2+1.35), 0, -1.2)); a.kutu(0, 0, 0, 2.6, 2.4, 5.0, S.duvar, S.dk, pah=.05); a.it(T(0, 2.4, 0)); a.kirma(2.6, 5.0, .8, S.cati, S.ck, .25); a.cek(); a.it(T(0, .3, 2.5)); a.kemer(1.0, 1.7, '#4a3a30', DUZ, 0, cer=S.tas); a.cek(); a.it(RY(sx*pi/2), T(0, .3, 1.3)); [a.it(T(q, 0, 0)) and a.kemer(.9, 1.6, S.cam, PENCERE, 0, cer=S.tas) or a.cek() for q in (-1.6, 0, 1.6)]; a.cek(); a.cek()
        if t == 3:
            a.it(T(0, h+.3, -2.3)); a.silindir(0, 0, 0, 2.7, 1.9, S.duvar, KESME, 20); a.torna([(2.7, 1.8), (2.9, 1.9), (2.8, 2.1), (2.5, 2.3)], 20, S.tas); a.it(T(0, 2.1, 0)); a.kubbe(2.45, '#c9a24a', KURSUN, 'yarim', 24, dilim=1, alem=A); a.cek()
            for i in range(8): a.it(RY(i*pi/4+.39), T(0, .5, 2.71)); a.kemer(.55, 1.1, S.cam, PENCERE, 0, cer=S.tas); a.cek()
            a.cek()
        a.cek()
        for sx in (-1, 1): a.kutu(sx*3.6, 0, 5.1, .9, 1.2, .9, S.tas, KESME, pah=.06); a.kure(sx*3.6, 1.5, 5.1, .36, A, n=8, m=6); a.agac(sx*5.3, 4.6, 2.6, 'servi', '#4a7a3a')
        a.flama(-w/2+.95, y+h-.1, 3.2, .5, 1.6, S.bayrak); a.flama(w/2-.95, y+h-.1, 3.2, .5, 1.6, S.bayrak)
    elif S.ad == 'cin':
        n = t
        for i in range(n): a.kutu(0, i*.5, 0, 11-i*1.0, .5, 10-i*1.0, koyu(S.tas, 1+.05*i), KESME, pah=.06); (i == n-1) and [a.kutu(sx*(5.4-i*.5), n*.5, z, .12, .5, .12, '#e9e4d6') for sx in (-1, 1) for z in np.arange(-4.4+i*.5, 4.5-i*.5, .9)]
        y = n*.5; a.it(T(0, y, 5-(n-1)*.5)); a.merdiven(2.6, n*2, '#d9d4c6', .25, .3); a.cek()
        katlar = {1: [(6.0, 2.4)], 2: [(6.6, 2.5), (4.4, 1.6)], 3: [(7.0, 2.6), (5.2, 1.7), (3.4, 1.5)]}[t]; cc = S.cati if t < 3 else '#dfa233'
        a.it(T(0, y, -.4)); yy = 0
        for i, (w, h) in enumerate(katlar):
            a.it(T(0, yy, 0)); yk = kutle(a, S, w, h, w*.82, 1, i == 0, False, .15, None if i == 0 else 3); son = i == len(katlar)-1
            a.it(T(0, yk, 0)); hh = w*.36 if son else w*.17
            a.pagoda(w, w*.82, hh, cc, 1.05, .6, 0 if son else katlar[i+1][0]/2+.05); a.cek(); a.cek(); yy += yk+(hh*.72 if not son else 0)
        a.cek()
        if t >= 2:
            for sx in (-1, 1): a.it(T(sx*4.6, .5 if t == 3 else 0, 2.9 if t == 2 else 3.4)); yk = kutle(a, S, 1.8, 1.7, 1.8, 1, False, False, .3, 1); a.it(T(0, yk, 0)); a.pagoda(1.8, 1.8, 1.1, cc, .55, .35); a.cek(); a.cek()
        for sx in (-1, 1):
            a.kutu(sx*2.2, 0, 5.7, .8, .6, .8, '#d9d4c6', KESME, pah=.05); a.it(T(sx*2.2, .6, 5.7)); a.torna([(.3, 0), (.36, .3), (.24, .55)], 8, A); a.kure(0, .72, .1, .27, A, n=8, m=6); a.cek()
            e = a.takim; a.takim = 2; a.it(T(sx*1.7, y+1.7, 3.35)); a.torna([(.1, 0), (.26, .14), (.26, .36), (.1, .5)], 8, '#ff7a3a'); a.cek(); a.takim = e
    elif S.ad == 'viking':
        a.kutu(0, 0, 0, 10.6, .5, 10.2, S.tas, MOLOZ, pah=.15); w = {1: 4.8, 2: 5.2, 3: 5.4}[t]
        a.it(T(0, .5, -.3))
        def ejder(z, y, s):
            for q in (-1, 1):
                a.cubuk((0, y-.2, z), (0, y+.75, z+s*.5), .13, S.ahsap, TAHTA, 6, .1); a.cubuk((0, y+.72, z+s*.45), (0, y+.78, z+s*1.05), .13, S.ahsap, TAHTA, 6, .05); a.cubuk((q*.08, y+.8, z+s*.5), (q*.16, y+1.1, z+s*.3), .05, S.ahsap, n=4, r2=.01)
        kutle(a, S, w, 2.4, 7.6, 1, cath=w*.72); ejder(4.2, 2.7+w*.72, 1); ejder(-4.2, 2.7+w*.72, -1)
        if t >= 2:
            for sx in (-1, 1): a.it(T(sx*3.3, 0, -.6), RY(sx*pi/2)); kutle(a, S, 3.4, 2.1, 3.0, 1, cath=2.2); a.cek()
        if t == 3:
            a.it(T(0, 4.6, -.4)); a.kutu(0, 0, 0, 2.9, 2.2, 2.9, S.duvar, TAHTA)
            for (L, m) in dort(a, 2.9, 2.9): a.it(m, T(0, 1.1, 0)); pencereler(a, S, 2.6, 0, 2, .45, .7); a.cek()
            a.it(T(0, 2.2, 0)); a.torna([(2.5, -.2), (1.5, .8), (1.2, 1.3)], 4, S.kubbe, PADAVRA, False, faz=pi/4); a.kutu(0, 1.0, 0, 1.6, 1.0, 1.6, S.duvar, TAHTA); a.torna([(1.75, 1.9), (.8, 3.2), (0, 5.2)], 4, S.kubbe, PADAVRA, False, faz=pi/4); a.kure(0, 5.3, 0, .2, A, n=6, m=4); a.cek(); a.cek()
        a.cek()
        for sx in (-1, 1):
            a.it(T(sx*1.6, .5, 4.6)); a.cubuk((0, 0, 0), (0, 1.5, 0), .1, S.ahsap); e = a.takim; a.takim = 2; a.torna([(.18, 1.5), (.24, 1.7), (0, 2.3)], 6, '#ff9a2e'); a.takim = e; a.cek()
            a.bayrak(sx*4.4, .5, 4.2, 3.6, 1.1, .8, S.bayrak)
        for i in range(6): t_ = (-1, 1)[i % 2]; a.it(T(t_*(w/2+.12), 1.9, -2.6+(i//2)*2.4 if t == 1 else 2.2+(i//2)*.75), RY(t_*pi/2), RX(pi/2)); a.silindir(0, 0, 0, .34, .1, ('#b03a2e', '#e2c15a', '#2f6fa3')[i//2], n=12); a.kure(0, .1, 0, .11, '#c9ced6', n=6, m=4); a.cek()
    elif S.ad == 'memluk':
        a.kutu(0, 0, 0, 11.2, .5, 10.6, S.tas, KESME, pah=.1); a.it(T(0, .5, 5.3)); a.merdiven(2.6, 3, S.tas, .16); a.cek(); a.it(T(0, .5, -.5))
        w = {1: 5.6, 2: 6.4, 3: 6.8}[t]; h = {1: 3.0, 2: 3.4, 3: 3.9}[t]
        kutle(a, S, w, h, w*.9, 1, False, True, .1, 3)
        a.it(T(0, .1, w*.45)); a.kutu(0, 0, .3, 2.6, h+.9, .8, S.duvar, KESME, pah=.05); a.it(T(0, 0, .7)); a.kemer(1.9, h*.92, S.vurgu, CINI, .9, cer='#c98d58', cerk=.18, dis=.05); a.it(T(0, 0, .08)); a.kemer(1.1, h*.6, S.ahsap, TAHTA, .7, cer=A, cerk=.08); a.cek(); a.cek(); a.it(T(0, h+.9, .3)); a.mazgal(2.6, .9, 0, S.duvar, tip='basamak'); a.cek(); a.cek()
        a.it(T(0, h+.2, -.3)); a.kubbe({1: 1.7, 2: 2.1, 3: 2.35}[t], S.vurgu if t < 3 else S.kubbe, KURSUN, 'sivri', 22, 1, A, .9, S.duvar, S.cam); a.cek()
        if t >= 2:
            for sx in (-1, 1): a.it(T(sx*4.4, 0, -.2)); kutle(a, S, 2.6, 2.4, 5.4, 1, False, True, .1); a.it(T(0, 2.5, 0)); a.kubbe(.85, S.vurgu, KURSUN, 'sivri', 12, 1, A, .35, S.duvar); a.cek(); a.cek()
        for sx in ((-1, 1) if t > 1 else (1,)):
            hh = {1: 5.0, 2: 6.2, 3: 8.0}[t]; a.it(T(sx*(4.9 if t > 1 else 3.7), 0, 3.6 if t > 1 else -2)); a.kutu(0, 0, 0, 1.3, hh*.5, 1.3, S.duvar, KESME, pah=.05); a.kutu(0, hh*.5, 0, 1.55, .2, 1.55, S.tas); a.silindir(0, hh*.5+.2, 0, .5, hh*.32, '#d8a56a', KESME, 8); a.torna([(.5, hh*.8), (.78, hh*.86), (.78, hh*.9)], 8, S.tas); a.silindir(0, hh*.86, 0, .36, hh*.14, S.duvar, KESME, 8); a.it(T(0, hh, 0)); a.kubbe(.44, S.kubbe, KURSUN, 'sogan', 10); a.cek(); a.cek()
        a.cek()
        for sx in (-1, 1): a.agac(sx*4.9 if t == 1 else sx*3.0, 4.6, 2.8, 'hurma', '#6a9a3c', .5); a.flama(sx*1.75, h*.95, w*.45+.15, .55, 1.6, S.bayrak)
    else: # frenk
        a.kutu(0, 0, 0, 11, .5, 10.4, S.tas, KESME, pah=.12); a.it(T(0, .5, 5.2)); a.merdiven(2.4, 3, S.tas, .16); a.cek(); a.it(T(0, .5, -.4))
        w = {1: 4.6, 2: 5.2, 3: 5.6}[t]; h = {1: 2.3, 2: 2.5, 3: 2.7}[t]
        kutle(a, S, w, h, w*1.05, 2, cath=w*.75)
        ks = {1: [(-1, 1, 1.0, 5.2)], 2: [(-1, 1, 1.05, 5.8), (1, 1, 1.05, 5.8)], 3: [(-1, 1, 1.15, 6.4), (1, 1, 1.15, 6.4), (-1, -1, 1.15, 7.6), (1, -1, 1.15, 7.6)]}[t]
        for sx, sz, r, hh in ks: a.it(T(sx*(w/2+.35), 0, sz*(w*.52+.1))); kule(a, S, r, hh); a.cek()
        if t >= 2:
            for sx in (-1, 1): a.it(T(sx*(w/2+1.3), 0, -.3), RY(sx*pi/2)); kutle(a, S, 3.2, 2.2, 2.4, 1); a.cek()
        if t == 3: a.it(T(0, 7.6, -1.2)); a.kutu(0, -1.6, 0, 2.0, 3.4, 2.0, S.duvar, KESME, pah=.05); [a.it(m, T(0, .4, 0)) and a.kemer(.6, 1.0, S.cam, PENCERE, .9, cer=S.tas) or a.cek() for (L, m) in dort(a, 2, 2)]; a.it(T(0, 1.8, 0)); a.torna([(1.6, -.1), (.8, 1.4), (0, 4.0)], 4, S.cati, S.ck, False, faz=pi/4); a.kure(0, 4.05, 0, .18, A, n=6, m=4); a.cek(); a.cek()
        a.cek(); a.flama(-1.3, 3.6, w*.525-.35, .6, 1.7, S.bayrak); a.flama(1.3, 3.6, w*.525-.35, .6, 1.7, S.bayrak)
        for sx in (-1, 1): a.agac(sx*4.6, 4.5, 2.6, 'yuvarlak', '#5c8c3a', .5)
    a.cek()

# --- surlar: parça boyu 6, yükseklik ~2.6
def b_sur(a, S):
    L = 6.0; h = 2.5
    if S.ad in ('viking', 'gokturk'):
        a.kutu(0, 0, 0, L, .5, 1.3, '#8d8a80', MOLOZ)
        for i in range(15): x = -L/2+L*(i+.5)/15; hh = h+.12*(i % 3); a.silindir(x, .3, .25, .205, hh, S.sur if i % 2 else koyu(S.sur, .92), TAHTA, 6); a.it(T(x, .3+hh, .25)); a.torna([(.205, 0), (0, .38)], 6, koyu(S.sur, 1.15)); a.cek()
        a.kutu(0, 1.6, -.35, L, .14, .8, S.ahsap, TAHTA, alt=True)
    else:
        a.kutu(0, 0, 0, L, h, 1.5, S.sur, KESME, daral=0); a.kutu(0, 0, 0, L, .45, 1.8, koyu(S.sur, .92), KESME); a.kutu(0, h, .6, L, .1, .5, koyu(S.sur, 1.05)); a.kutu(0, h, 0, L, .06, 1.5, koyu(S.sur, .88), KALDIRIM)
        for i in range(7):
            x = -L/2+L*(i+.5)/7
            if S.ad == 'memluk': a.kutu(x, h+.05, .58, .55, .35, .32, S.sur, KESME); a.kutu(x, h+.4, .58, .28, .25, .32, S.sur, KESME)
            else: a.kutu(x, h+.05, .58, .5, .55, .32, S.sur, KESME)
        if S.ad == 'cin': a.kutu(0, h-.35, .1, L, .16, 1.56, '#8d3a2c')
        if S.ad == 'osmanli': a.kutu(0, h*.55, .02, L, .14, 1.52, '#b8674a', TUGLA)
def b_surkule(a, S): kule(a, S, 1.35, 4.2)
def b_surkapi(a, S):
    for sx in (-1, 1): a.it(T(sx*2.6, 0, 0)); kule(a, S, 1.35, 4.8); a.cek()
    if S.ad in ('viking', 'gokturk'): a.kutu(0, 2.9, 0, 4.4, .4, 1.4, S.ahsap, TAHTA, alt=True); a.it(T(0, 3.3, 0), RY(pi/2)); a.besik(1.8, 4.2, 1.1, S.cati if S.ad == 'viking' else S.vurgu, S.ck, .3, alin=S.duvar); a.cek()
    else: a.kutu(0, 2.7, 0, 3.4, 1.3, 1.9, S.sur, KESME, alt=True); a.it(T(0, 4.0, 0)); (a.mazgal(3.4, 1.9, 0, S.sur, tip='basamak' if S.ad == 'memluk' else 'kutu') if S.ad != 'cin' else a.pagoda(3.4, 2.0, 1.2, S.cati, .8, .5)); a.cek()
    for sz in (1, -1): a.it(RY(0 if sz > 0 else pi), T(0, 0, .72)); a.it(T(0, 0, .02)); a.kemer(2.5, 2.9, S.ahsap, TAHTA, .5, cer=S.tas, cerk=.2, dis=.05); a.cek(); [a.kutu(0, yy, .1, 2.2, .12, .08, '#4b4b50') for yy in (.6, 1.4)]; a.cek()
    a.flama(-2.6, 3.4, 1.42, .7, 1.6, S.bayrak); a.flama(2.6, 3.4, 1.42, .7, 1.6, S.bayrak)

SEHIR = dict(kisla=b_kisla, okcu=b_okcu, ahir=b_ahir, kusatma=b_kusatma, hastane=b_hastane, akademi=b_akademi, depo=b_depo, han=b_han, ittifak=b_ittifak, izci=b_izci, pazar=b_pazar, demirci=b_demirci, gozcu=b_gozcu, insaat=b_insaat, kale=b_kale, anit=b_anit, ciftlik=b_ciftlik, kereste=b_kereste, tas=b_tas, altin=b_altin, ev1=b_ev1, ev2=b_ev2, ev3=b_ev3, sur=b_sur, surkule=b_surkule, surkapi=b_surkapi)
SEHIR.update({f'merkez{t}': (lambda a, S, t=t: b_merkez(a, S, t)) for t in (1, 2, 3)})
