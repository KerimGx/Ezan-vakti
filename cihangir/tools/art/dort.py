"""Dört ayaklıların iskeleti ve yürüyüşleri.
Ön bacak: kürek tepesi SP -> omuz ucu PS -> dirsek E -> ön diz C -> topuk F -> toynak ucu T
Arka bacak: kalça H -> diz S -> iç diz (hock) K -> topuk F -> toynak ucu T
Toynak yerdeyken yerde sabittir; öbür eklemler ona göre çözülür. Ayak sırası, basış süresi ve eklem açıları
at hareket ölçümü yayınlarındaki aralıklara göre seçildi (yürüyüş .62, tırıs .42, eşkin .33 basış payı)."""
import numpy as np, math
from math import sin, cos, pi
A2 = lambda y, z: np.array((y, z), float)
def R2(a): c, s = cos(a), sin(a); return np.array([[c, -s], [s, c]])          # (y,z) düzleminde rx(a)
ang = lambda v: math.atan2(v[1], v[0])
def dang(a, b): return (a - b + pi) % (2 * pi) - pi
nm = lambda v: v / (math.hypot(*v) + 1e-9)
# eklemler (y, z); x: bacağın yana uzaklığı
RIG = dict(
    at=dict(x=(.108, .115), f=dict(SP=A2(.95, .19), PS=A2(.765, .365), E=A2(.64, .235), C=A2(.315, .26), F=A2(.13, .243), T=A2(0, .29)), h=dict(H=A2(.82, -.385), S=A2(.63, -.265), K=A2(.42, -.497), F=A2(.135, -.476), T=A2(0, -.425)), ls=(.93, -.2), t2=(.72, -.668)),
    koyun=dict(x=(.11, .12), f=dict(SP=A2(.8, .17), PS=A2(.6, .33), E=A2(.45, .23), C=A2(.25, .252), F=A2(.1, .246), T=A2(0, .272)), h=dict(H=A2(.68, -.33), S=A2(.45, -.245), K=A2(.285, -.402), F=A2(.1, -.384), T=A2(0, -.352)), ls=(.8, -.16), t2=(.6, -.53)),
    geyik=dict(x=(.09, .098), f=dict(SP=A2(.95, .16), PS=A2(.77, .315), E=A2(.63, .195), C=A2(.335, .23), F=A2(.115, .222), T=A2(0, .258)), h=dict(H=A2(.83, -.34), S=A2(.62, -.235), K=A2(.45, -.478), F=A2(.115, -.45), T=A2(0, -.41)), ls=(.92, -.16), t2=(.85, -.545)),
    fil=dict(x=(.205, .212), f=dict(SP=A2(1.3, .27), PS=A2(1.02, .47), E=A2(.76, .335), C=A2(.36, .395), F=A2(.11, .372), T=A2(0, .392)), h=dict(H=A2(1.1, -.47), S=A2(.66, -.34), K=A2(.22, -.44), F=A2(.09, -.425), T=A2(0, -.4)), ls=(1.2, -.3), t2=(.86, -.8)))
def cc(P, r, Q, d, side):
    """P merkezli r ve Q merkezli d çemberlerinin kesişimi; side=+1 P->Q doğrusunun önü (z+), -1 arkası"""
    v = Q - P; L = math.hypot(*v); L = max(1e-4, L); d2 = min(max(d, abs(L - r) + 1e-5), L + r - 1e-5); r2 = r; a = (r2 * r2 - d2 * d2 + L * L) / (2 * L); a = min(r2, max(-r2, a)); h = math.sqrt(max(0, r2 * r2 - a * a)); u = v / L; n = A2(-u[1], u[0]) 
    n = n if n[1] * side > 0 else -n; return P + u * a + n * h
def fore(J, T, phi, st, ax, eta):
    """-> eklem yerleri; T toynak ucu, phi toynağın dönüşü, st basış payı 0..1, ax bacak ekseni -1 geri .. 1 ileri, eta dirsek"""
    al = -.2 * ax; PS = J['SP'] + R2(al) @ (J['PS'] - J['SP']); r = math.hypot(*(J['E'] - J['PS'])); a = math.hypot(*(J['C'] - J['E'])); b = math.hypot(*(J['F'] - J['C'])); F = T + R2(phi) @ (J['F'] - J['T'])
    e0 = PS + R2(al + eta) @ (J['E'] - J['PS']); full = (a + b) * .9985; e1 = cc(PS, r, F, full, -1); lerpa = ang(e0 - PS) + dang(ang(e1 - PS), ang(e0 - PS)) * st; E = PS + r * A2(cos(lerpa), sin(lerpa))
    if math.hypot(*(E - F)) > full: E = e1
    miss = math.hypot(*(E - F)) - (a + b)
    if miss > 0: E = F + nm(E - F) * (a + b) * .9995                          # omuz kasları gövdeyi biraz indirir
    d = math.hypot(*(E - F)); C = cc(E, a, F, b, 1); return E, C, F, max(0, miss)
def hind(J, T, phi, st, ax, zeta):
    r = math.hypot(*(J['S'] - J['H'])); a = math.hypot(*(J['K'] - J['S'])); b = math.hypot(*(J['F'] - J['K'])); F = T + R2(phi) @ (J['F'] - J['T']); H = J['H']; d0 = math.hypot(*(J['S'] - J['F']))
    e0 = H + R2(-.42 * ax + zeta) @ (J['S'] - H); e1 = cc(H, r, F, d0 * 1.012, 1); l = ang(e0 - H) + dang(ang(e1 - H), ang(e0 - H)) * st; S = H + r * A2(cos(l), sin(l)); full = (a + b) * .985
    if math.hypot(*(S - F)) > full: S = cc(H, r, F, full, 1)
    miss = math.hypot(*(S - F)) - (a + b) * .995
    if miss > 0: S = F + nm(S - F) * (a + b) * .995
    K = cc(S, a, F, b, -1); return S, K, F, max(0, miss)
ERR = [0.]
def leg(J, front, T, phi, st, ax, k):
    """-> [(açı, dinlenme eklemi, yeni yer)] x4: omuz/but, üst, incik, toynak"""
    if front: E, C, F, m = fore(J, T, phi, st, ax, k); top, j1, j2 = J['SP'], 'E', 'C'
    else: E, C, F, m = hind(J, T, phi, st, ax, k); top, j1, j2 = J['H'], 'S', 'K'
    ERR[0] = max(ERR[0], m); a = lambda p, q, P, Q: dang(ang(Q - P), ang(q - p))
    return [(a(top, J[j1], top, E), J[j1], E), (a(J[j1], J[j2], E, C), J[j1], E), (a(J[j2], J['F'], C, F), J[j2], C), (phi, J['F'], F)]
def legfk(J, front, x, y):
    """elle verilen açılar (ölüm pozları): x üst bacak, y incik"""
    top, j1, j2 = (J['SP'], 'E', 'C') if front else (J['H'], 'S', 'K'); th = (x * .55, x, x + y, x + y * 1.35); E = top + R2(th[0]) @ (J[j1] - top); C = E + R2(th[1]) @ (J[j2] - J[j1]); F = C + R2(th[2]) @ (J['F'] - J[j2]); return [(th[0], J[j1], E), (th[1], J[j1], E), (th[2], J[j2], C), (th[3], J['F'], F)]
# ------------------------------------------------ yürüyüşler
def cyc(pts, p):
    """kapalı, taşmayan (monoton) kübik eğri: [(faz, değer)]"""
    n = len(pts); i = -1
    for q in range(n):
        if pts[q][0] <= p + 1e-12: i = q
    g = lambda q: (pts[q % n][0] + q // n, pts[q % n][1]); (t0, a), (t1, b), (tp, z), (tn, c) = g(i), g(i + 1), g(i - 1), g(i + 2); P = p if p >= t0 else p + 1
    h = t1 - t0; s = (b - a) / h; s0 = (a - z) / (t0 - tp); s1 = (c - b) / (tn - t1); m = lambda x, y: 0. if x * y <= 0 else 2 * x * y / (x + y); m0, m1 = m(s0, s) * h, m(s, s1) * h; u = (P - t0) / h
    return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * b + (u ** 3 - u * u) * m1
def foot(p, D, Lc, c, yp, ph, et, pull=.6):
    """tek ayak: p basıştan beri geçen faz, D basış payı, Lc basışta alınan yol, c ortalama yer; eğriler (s|w, değer): s<1 basışta, w=1+.. havada"""
    p %= 1; mp = lambda L: [(D * k if k <= 1 else D + (1 - D) * (k - 1), v) for k, v in L]; vs = -Lc / D
    if p < D: s = p / D; z = Lc / 2 - Lc * s; ax = 1 - 2 * s; y = 0.
    else:
        w = (p - D) / (1 - D); m = vs * (1 - D) * pull; h = lambda u: (2 * u ** 3 - 3 * u * u + 1) * -Lc / 2 + (u ** 3 - 2 * u * u + u) * m + (-2 * u ** 3 + 3 * u * u) * Lc / 2 + (u ** 3 - u * u) * m; z = h(w); e = min(1, max(0, w * 1.12)); ax = -cos(pi * e) if e < 1 else 1.; y = max(0., cyc(mp(yp), p))
    rise = .07; g = min(1, p / rise) if p < D else 0.; g = min(g, max(0, (D - p) / rise)) if p < D else 0.; g = g * g * (3 - 2 * g)
    return (c + z, y, cyc(mp(ph), p), g, ax * min(1., Lc / .52), cyc(mp(et), p))
# eğri takımları: yükseklik, toynak açısı, dirsek/diz
FO = lambda y, f, e=1.: ([(0, 0), (1, 0), (1.16, y * .62), (1.4, y), (1.66, y * .62), (1.88, y * .16)], [(0, -.05), (.12, 0), (.7, 0), (.88, .2), (1., .5 * min(1, f)), (1.2, f * .95), (1.38, f), (1.62, f * .42), (1.84, -.12), (1.95, -.12)], [(0, -.12 * e), (.5, 0), (1, .05), (1.25, .34 * e), (1.5, .16 * e), (1.8, -.26 * e)])
HI = lambda y, f, e=1.: ([(0, 0), (1, 0), (1.16, y * .7), (1.38, y), (1.66, y * .66), (1.88, y * .2)], [(0, -.04), (.12, 0), (.62, 0), (.84, .26), (1., .62 * min(1, f)), (1.2, f), (1.42, f * .72), (1.68, f * .18), (1.86, -.1), (1.95, -.08)], [(0, 0), (.5, 0), (1, .08), (1.3, -.1 * e), (1.6, -.12 * e), (1.85, .02)])
w1 = lambda t, o: cos(2 * pi * (t - o))
w2 = lambda t, o: cos(4 * pi * (t - o))
def walk(t, St=1.05, D=.63, y=(.1, .068), f=(1.4, .9), nod=.06, sway=1., crouch=.012):
    """dört zamanlı yürüyüş: sol arka, sol ön, sağ arka, sağ ön"""
    L = St * D; F = lambda o: foot(t - o, D, L, -.02, *FO(y[0], f[0])); H = lambda o: foot(t - o, D - .01, St * (D - .01), .0, *HI(y[1], f[1])); feet = [F(.73), F(.23), H(.5), H(0.)]
    return dict(feet=feet, hbo=(.008 * sway * w1(t, .3), -crouch + .008 * w2(t, .06), 0), hb=(.011 * w2(t, .2), .012 * w1(t, .1) * sway, .014 * w1(t, .3) * sway), hc=(-.02 * w2(t, .02), .03 * w1(t, .02) * sway, .035 * w1(t, .28) * sway), hn=(.16 + nod * w2(t, .33), .02 * w1(t, .5), 0), hh=(-.06 - nod * .8 * w2(t, .36), 0, 0), tail=(.12 + .05 * w2(t, .1), 0, .16 * w1(t, .2)), tail2=(-.04 + .05 * w2(t, .2), 0, .2 * w1(t, .3)))
def trot(t, St=1.42, D=.38, y=(.2, .135), f=(1.85, 1.25), b=.034, crouch=.026):
    """tırıs: çapraz çiftler, arada kısa havalanma"""
    L = St * D; F = lambda o: foot(t - o, D, L, .0, *FO(y[0], f[0])); H = lambda o: foot(t - o, D, L, .01, *HI(y[1], f[1])); feet = [F(0.), F(.5), H(.5 - .01), H(-.01)]
    return dict(feet=feet, hbo=(0, -crouch - b * w2(t, D / 2) + .3 * b, 0), hb=(.012 * w2(t, .3), 0, .01 * w1(t, .2)), hc=(-.03 * w2(t, .24), .02 * w1(t, .0), .02 * w1(t, .2)), hn=(.06 + .025 * w2(t, .3), 0, 0), hh=(.02 - .03 * w2(t, .33), 0, 0), tail=(.36 + .06 * w2(t, .3), 0, .08 * w1(t, .1)), tail2=(-.12 + .1 * w2(t, .38), 0, .1 * w1(t, .2)))
def canter(t, St=1.85, D=.31, o=(.30, .52, 0., .15), y=(.24, .17), f=(2.05, 1.35), pitch=.075, heave=.032, crouch=.03, spine=.14, neck=.13, c=(.03, .05)):
    """eşkin/dörtnal: sağ arka, sol arka, sağ ön, sol ön, sonra toplanarak havada. o: sağ ön, sol ön, sağ arka, sol arka"""
    L = St * D; F = lambda q: foot(t - q, D, L, c[0], *FO(y[0], f[0], 1.2), pull=.5); H = lambda q: foot(t - q, D, L, c[1], *HI(y[1], f[1], 1.3), pull=.5); feet = [F(o[0]), F(o[1]), H(o[2]), H(o[3])]; mid = (o[2] + o[3]) / 2 + D / 2; fm = (o[0] + o[1]) / 2 + D / 2; air = (o[1] + D + 1) / 2
    return dict(feet=feet, hbo=(0, -crouch + heave * w1(t, air), .012 * w1(t, mid)), hb=(-pitch * w1(t, mid - .03) + .01, 0, .012 * w1(t, .3)), hc=(spine * w1(t, air + .03) * -1 + .02, 0, 0), hn=(.24 + neck * w1(t, fm - .02), 0, 0), hh=(-.1 - neck * .75 * w1(t, fm), 0, 0), tail=(.72 + .2 * w1(t, mid + .1), .06 * w1(t, .2), 0), tail2=(-.22 + .3 * w1(t, mid + .24), .08 * w1(t, .3), 0))
def bound(t, St=2.35, D=.19, o=(.5, .60, .0, .09), y=(.27, .27), f=(2.0, 1.7), air=.085, crouch=.05, pitch=.13, spine=.34, neck=.12, back=(.0, .10)):
    """geyik sıçrayışı: arka ayaklar birlikte iter, uzun süzülme, ön ayaklar karşılar, gövde toplanır"""
    L = St * D; F = lambda q: foot(t - q, D, L, back[0], *FO(y[0], f[0], 1.3), pull=.45); H = lambda q: foot(t - q, D, L, back[1], *HI(y[1], f[1], 1.4), pull=.45); feet = [F(o[0]), F(o[1]), H(o[2]), H(o[3])]
    e = (o[3] + D + o[0]) / 2; g = (o[1] + D + 1 + o[2]) / 2; fl = .5 + .5 * w1(t, e); fg = .5 + .5 * w1(t, g)
    return dict(feet=feet, hbo=(0, -crouch + air * fl ** 1.6 + air * .45 * fg ** 1.6, 0), hb=(-pitch * w1(t, e - .13) + .0, 0, .01 * w1(t, .3)), hc=(-spine * .6 * w1(t, g + .06) + .06, 0, 0), hn=(.1 + neck * w1(t, (o[0] + o[1]) / 2 + .08), 0, 0), hh=(-.02 - neck * .8 * w1(t, (o[0] + o[1]) / 2 + .1), 0, 0), tail=(1.1 + .25 * w1(t, .3), 0, 0), tail2=(.1 + .2 * w1(t, .45), 0, 0))
def graze(t, down, side=.18, step=.06, neck=(1.02, .42), low=.03, bend=.1, chew=.05):
    """otlama ve çevreye bakma: başını indirir, koparır, arada kaldırıp dinler; ayak değiştirir"""
    k = lambda a, b: cyc([(0, 1), (a - .06, 1), (a + .05, 0), (b - .06, 0), (b + .06, 1), (.999, 1)], t); g = k(.52, .82); u = 1 - g; tug = chew * sin(t * 2 * pi * 9) * g + .02 * sin(t * 2 * pi * 13) * u * k(.4, .95)
    st = max(0, sin((t - .3) / .1 * pi)) if .3 < t < .4 else 0; look = u * (side * 1.6 * sin((t - .52) / .3 * 2 * pi) if .52 < t < .82 else 0); sh = .010 * sin(2 * pi * t)
    return dict(hb=(bend * g, 0, .008 * sin(2 * pi * t)), hbo=(sh, -low * g, .02 * g), hc=(-bend * .55 * g, 0, 0), hn=(neck[0] * g + .03 * u, side * .5 * sin(2 * pi * t) * g + look, 0), hh=(neck[1] * g + tug, look * .7, 0), feet=[(.02 + step * .9 * g, .06 * st, .5 * st, 1 - st, .1, 0.), (-.05 - step * .5 * g, 0., 0., 1., -.15, 0.), (.03, 0., 0., 1., .05, 0.), (-.05, 0., 0., 1., -.1, 0.)], tail=(.05 + .1 * max(0, sin(t * 2 * pi * 11)) * u, 0, .35 * sin(t * 2 * pi * 8) * k(.05, .3) * (1 - k(.3, .9))), tail2=(0, 0, .3 * sin(t * 2 * pi * 8 - .8) * (1 - g)))
