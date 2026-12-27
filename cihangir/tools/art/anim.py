"""İskeletler + el/ayak hedefli (IK) animasyonlar. Çıktı: her kare için kemik başına 3x4 deri matrisi."""
import numpy as np, math
from math import sin, cos, pi
V = lambda *a: np.array(a, float)
HIPS, CHEST, HEAD, ARM_R, FORE_R, ARM_L, FORE_L, TH_R, SH_R, TH_L, SH_L, WR, WL, CAPE, HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL = range(26)
NB = 26
SEAT = .45  # binicinin yükselme payı
LIFT = .05  # bacak uzatması: pozlar eski boyla yazılır, hedefler burada yükselir
REST = {HIPS: V(0, .65, 0), CHEST: V(0, .75, 0), HEAD: V(0, 1.05, 0), ARM_R: V(-.17, .98, 0), FORE_R: V(-.185, .785, 0), ARM_L: V(.17, .98, 0), FORE_L: V(.185, .785, 0), TH_R: V(-.075, .65, 0), SH_R: V(-.08, .36, 0), TH_L: V(.075, .65, 0), SH_L: V(.08, .36, 0), WR: V(-.2, .59, 0), WL: V(.2, .59, 0), CAPE: V(0, 1.0, -.09)}
ANK = {0: V(-.085, .07, 0), 1: V(.085, .07, 0)}
HREST = {HB: V(0, .78, 0), HN: V(0, .88, .35), HH: V(0, 1.27, .615), L0: V(-.105, .7, .25), L0b: V(-.11, .315, .258), L1: V(.105, .7, .25), L1b: V(.11, .315, .258), L2: V(-.1, .78, -.35), L2b: V(-.116, .42, -.495), L3: V(.1, .78, -.35), L3b: V(.116, .42, -.495), TAIL: V(0, .94, -.5)}
SREST = {HB: V(0, .66, 0), HN: V(0, .7, .27), HH: V(0, 1.04, .53), L0: V(-.11, .52, .235), L0b: V(-.11, .25, .25), L1: V(.11, .52, .235), L1b: V(.11, .25, .25), L2: V(-.12, .55, -.31), L2b: V(-.12, .285, -.4), L3: V(.12, .55, -.31), L3b: V(.12, .285, -.4), TAIL: V(0, .76, -.49)}
DREST = {HB: V(0, .8, 0), HN: V(0, .86, .27), HH: V(0, 1.27, .56), L0: V(-.085, .7, .2), L0b: V(-.092, .335, .23), L1: V(.085, .7, .2), L1b: V(.092, .335, .23), L2: V(-.09, .78, -.33), L2b: V(-.1, .45, -.48), L3: V(.09, .78, -.33), L3b: V(.1, .45, -.48), TAIL: V(0, .92, -.48)}
FOOT = lambda H: [V(H[L0b][0], 0, H[L0b][2] + .03), V(H[L1b][0], 0, H[L1b][2] + .03), V(H[L2b][0], 0, H[L2b][2] + .07), V(H[L3b][0], 0, H[L3b][2] + .07)]
def legik(S, K, F, T, sg):
    """yan düzlemde (y,z) iki kemikli bacak: ayağı F'den T'ye götüren omuz/diz açıları; sg=+1 diz öne, -1 topuk geriye"""
    an = lambda v: math.atan2(v[2], -v[1]); a = math.hypot(*(K - S)[1:]); b = math.hypot(*(F - K)[1:]); v = T - S; d = min(max(math.hypot(v[1], v[2]), abs(a - b) + .02), (a + b) * .9995); al = math.acos(max(-1, min(1, (a * a + d * d - b * b) / (2 * a * d)))); fu = an(v) + sg * al
    e = V(0, -cos(fu) * a, sin(fu) * a); h = V(0, -cos(an(v)) * d, sin(an(v)) * d); x = an(K - S) - fu; return x, an(F - K) - an(h - e) - x
def rx(a): c, s = cos(a), sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c.real]])
def ry(a): c, s = cos(a), sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = cos(a), sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def eul(e): return ry(e[1]) @ rx(e[0]) @ rz(e[2])
def un(v): return v / (np.linalg.norm(v) + 1e-9)
def frame(d, n): d = un(d); n = un(n - d * (n @ d)); return np.stack([d, n, np.cross(d, n)], 1)
def ik(S, H, a, b, pole):
    v = H - S; d = np.linalg.norm(v); d = min(max(d, abs(a - b) + 1e-3), (a + b) * .9995); u = un(v); c = (a * a + d * d - b * b) / (2 * a * d); c = min(1, max(-1, c)); p = pole - u * (pole @ u); p = un(p); E = S + u * a * c + p * a * math.sqrt(1 - c * c); return E, S + u * d
def limb(S, H, S0, E0, H0, pole, n0, W):
    a = np.linalg.norm(E0 - S0); b = np.linalg.norm(H0 - E0); E, H = ik(S, H, a, b, pole); u = un(H - S); n = np.cross(u, pole); s = 1 if n0[0] * 1 > 0 else -1
    n = un(np.cross(E - S, H - E)) if np.linalg.norm(np.cross(un(E - S), un(H - E))) > .05 else un(-np.cross(u, pole)) * 1.
    nr = V(-1, 0, 0) if s < 0 else V(1, 0, 0); R1 = frame(E - S, n) @ frame(E0 - S0, nr).T; R2 = frame(H - E, n) @ frame(H0 - E0, nr).T; return R1, R2, E, H
def solve(p, mounted=False, H=None, seat=None, hind=-1):
    """poz sözlüğünden 26 kemik için 3x4"""
    HREST = H or globals()['HREST']; M = np.zeros((NB, 3, 4)); M[:, :, :3] = np.eye(3); up = seat if seat is not None else V(0, SEAT if mounted else 0, 0); G = lambda k: REST[k] + up
    root_o = V(*p.get('root', (0, 0, 0))); RR = eul(p.get('rootr', (0, 0, 0))); piv = V(*p.get('rootp', (0, 0, 0)))
    def put(b, R, pos, rest): M[b, :, :3] = R; M[b, :, 3] = pos - R @ rest
    bR = np.eye(3); bo = V(0, 0, 0)
    if mounted or 'hb' in p:
        bR = eul(p.get('hb', (0, 0, 0))); bo = V(*p.get('hbo', (0, 0, 0))); hp = HREST[HB] + bo; put(HB, bR, hp, HREST[HB]); at = lambda k, R0, P0, r0: P0 + R0 @ (HREST[k] - r0)
        nR = bR @ eul(p.get('hn', (0, 0, 0))); nP = at(HN, bR, hp, HREST[HB]); put(HN, nR, nP, HREST[HN]); hR = nR @ eul(p.get('hh', (0, 0, 0))); hP = at(HH, nR, nP, HREST[HN]); put(HH, hR, hP, HREST[HH])
        ft = p.get('feet', [(0, 0)] * 4); fk = p.get('fk', 0.); F0 = HREST.get('F') or FOOT(HREST)
        for i, (a, b) in enumerate(((L0, L0b), (L1, L1b), (L2, L2b), (L3, L3b))):
            x, y = p.get('legs', [(0, 0)] * 4)[i]
            if fk < 1: T = bR.T @ (F0[i] + V(0, ft[i][1], ft[i][0]) - hp) + HREST[HB]; q = legik(HREST[a], HREST[b], F0[i], T, 1 if i < 2 else hind); x, y = q[0] * (1 - fk) + x * fk, q[1] * (1 - fk) + y * fk
            R1 = bR @ rx(x); P1 = at(a, bR, hp, HREST[HB]); put(a, R1, P1, HREST[a]); R2 = R1 @ rx(y); put(b, R2, at(b, R1, P1, HREST[a]), HREST[b])
        put(TAIL, bR @ eul(p.get('tail', (0, 0, 0))), at(TAIL, bR, hp, HREST[HB]), HREST[TAIL])
    mv = (lambda x: bR @ (x - HREST[HB]) + HREST[HB] + bo) if mounted else (lambda x: x)
    dh = V(*p.get('hips', (0, 0, 0))); dh[1] *= 1 if mounted or dh[1] > 0 else .65 / .6; h = G(HIPS) + dh; Rh = eul(p.get('hipr', (0, 0, 0))); 
    if mounted: h = mv(h); Rh = bR @ Rh
    put(HIPS, Rh, h, G(HIPS)); Rc = Rh @ eul(p.get('chest', (0, 0, 0))); c = h + Rh @ (REST[CHEST] - REST[HIPS]); put(CHEST, Rc, c, G(CHEST)); he = c + Rc @ (REST[HEAD] - REST[CHEST]); 
    Rhd = Rc @ eul(p.get('head', (0, 0, 0))); put(HEAD, Rhd, he, G(HEAD)); put(CAPE, Rc @ rx(p.get('cape', .08)), c + Rc @ (REST[CAPE] - REST[CHEST]), G(CAPE))
    for s, (A, F, W, k) in enumerate(((ARM_R, FORE_R, WR, 'hR'), (ARM_L, FORE_L, WL, 'hL'))):
        sg = -1 if s == 0 else 1; S = c + Rc @ (REST[A] - REST[CHEST]); t = p.get(k, (sg * .22, .56, .04)); sp = p.get(k + 's', 'm'); T = V(*t)
        T = T + V(0, LIFT if mounted or sp == 'c' else LIFT * min(1, max(0, T[1] / .6)), 0)
        if sp == 'c': T = c + Rc @ (T - REST[CHEST])
        else: T = mv(T + up) if mounted else T
        pole = V(*p.get('p' + k[1], (sg * .45, -.35, -.8))); pole = Rc @ pole; R1, R2, E, H = limb(S, T, REST[A], REST[F], REST[W], pole, V(-1, 0, 0), None); put(A, R1, S, G(A)); put(F, R2, E, G(F)); w = p.get('w' + k[1])
        if w is None: Rw = R2
        else:
            d, u = V(*w[0]), V(*w[1]) if len(w) > 1 else V(0, 1, 0); d = un(d); u = u - d * (u @ d); u = un(u) if np.linalg.norm(u) > 1e-3 else un(np.cross(d, V(1, 0, 0))); Rw = np.stack([np.cross(u, d), u, d], 1); Rw = (Rc if p.get('w' + k[1] + 's') == 'c' else bR) @ Rw
        put(W, Rw, H, G(W))
    for s, (A, F, k) in enumerate(((TH_R, SH_R, 'fR'), (TH_L, SH_L, 'fL'))):
        sg = -1 if s == 0 else 1; S = h + Rh @ (REST[A] - REST[HIPS]); T = V(*p.get(k, tuple(ANK[s]))); T = mv(T) if mounted else T; pole = V(*p.get('k' + k[1], (sg * .12, .1, 1))); R1, R2, E, H = limb(S, T, REST[A], REST[F], ANK[s], pole, V(1, 0, 0), None); put(A, R1, S, G(A)); put(F, R2, E, G(F))
    if 'root' in p or 'rootr' in p:
        for b in range(NB): R, t = M[b, :, :3].copy(), M[b, :, 3].copy(); M[b, :, :3] = RR @ R; M[b, :, 3] = RR @ (t - piv) + piv + root_o
    return M
# --- ara değerleme ile anahtar pozlar
def lerp(a, b, t):
    o = {}
    for k in set(a) | set(b):
        x, y = a.get(k, b.get(k)), b.get(k, a.get(k)); 
        if isinstance(x, str) or x is None: o[k] = x; continue
        X, Y = np.array(x, float), np.array(y, float); o[k] = X * (1 - t) + Y * t if X.shape == Y.shape else x
        o[k] = float(o[k]) if o[k].ndim == 0 else o[k]
    return o
def ease(t, k): return {'l': t, 's': t * t * (3 - 2 * t), 'i': t ** 2.2, 'o': 1 - (1 - t) ** 2.2, 'h': t ** 4}[k]
def keys(*ks):
    """(t, poz, geçiş) listesi"""
    def f(t):
        for (t0, a, _), (t1, b, e) in zip(ks, ks[1:]):
            if t <= t1 + 1e-9: return lerp(a, b, ease((t - t0) / (t1 - t0 + 1e-9), e))
        return ks[-1][1]
    return f
def spl(*ks):
    """(t, poz, akış) anahtarlarından yumuşak eğri: akış 0 = o pozda dur, 1 = içinden akıp geç"""
    K = set().union(*(set(q[1]) for q in ks)); P = []
    first = {k: next(q[1][k] for q in ks if k in q[1]) for k in K}; cur = dict(first)
    for t, p, f in ks: cur = {**cur, **p}; P.append((t, cur, f))
    def at(t):
        for a in range(len(P) - 1):
            if t <= P[a + 1][0] + 1e-9: break
        t0, A, f0 = P[a]; t1, B_, f1 = P[a + 1]; h = t1 - t0 + 1e-9; u = min(1., max(0., (t - t0) / h)); o = {}
        for k in K:
            x, y = A[k], B_[k]
            if isinstance(x, str) or x is None: o[k] = x; continue
            X, Y = np.array(x, float), np.array(y, float); m0 = m1 = 0
            if a > 0 and f0: m0 = f0 * (Y - np.array(P[a - 1][1][k], float)) / (t1 - P[a - 1][0]) * h
            if a + 2 < len(P) and f1: m1 = f1 * (np.array(P[a + 2][1][k], float) - X) / (P[a + 2][0] - t0) * h
            r = (2 * u ** 3 - 3 * u * u + 1) * X + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * Y + (u ** 3 - u * u) * m1; o[k] = float(r) if r.ndim == 0 else r
        return o
    return at
def loop(pts, t):
    """kapalı Catmull-Rom: pts = [(faz, vektör)...]"""
    t = t % 1; n = len(pts); i = max(q for q in range(n) if pts[q][0] <= t + 1e-9); g = lambda q: (pts[q % n][0] + (q // n), np.array(pts[q % n][1], float)); (t0, a), (t1, b), (tp, p), (tn, q) = g(i), g(i + 1), g(i - 1), g(i + 2); h = t1 - t0; u = (t - t0) / h; m0 = (b - p) / (t1 - tp) * h; m1 = (q - a) / (tn - t0) * h
    return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * b + (u ** 3 - u * u) * m1
S2 = lambda t, p=0.: sin((t + p) * 2 * pi)
FEET = dict(fR=(-.12, .07, -.08), fL=(.1, .07, .1))
SHL = dict(hL=(.13, .74, .26), pL=(.9, -.5, -.1))      # kalkan önde
def mrg(*d): o = {}; [o.update(x) for x in d]; return o
# --- duruşlar (gevşek, savaş, koşu)
A_SWORD = mrg(dict(hR=(-.27, .62, .16), wR=((-.12, .86, .5), (0, -.4, .9))), dict(hL=(.17, .7, .2), pL=(.9, -.5, -.1)))
A_SPEAR = mrg(dict(hR=(-.28, .74, .14), wR=((0, 1, .06), (0, 0, 1))), dict(hL=(.17, .7, .2), pL=(.9, -.5, -.1)))
A_2H = dict(hR=(-.16, .66, .2), hL=(.02, .56, .24), wR=((-.42, .86, .3), (0, -.3, 1)))
A_BOW = dict(hR=(-.22, .56, .06), hL=(.24, .64, .16), wL=((.1, .95, .35), (0, .3, -1)))
A_GUN = dict(hR=(-.2, .68, .1), hL=(.0, .78, .2), wR=((.35, .92, .1), (0, -.1, 1)))
A_TOOL = dict(hR=(-.25, .6, .14), hL=(.24, .58, .06), wR=((-.1, .5, .85), (0, 1, -.4)))
A_STAFF = dict(hR=(-.27, .8, .16), hL=(.2, .62, .1), wR=((0, 1, 0), (0, 0, 1)))
A_CARRY = dict(hR=(-.13, .7, .24), hL=(.13, .7, .24), wR=((0, -1, .2), (0, 0, 1)))
A_DUAL = dict(hR=(-.28, .62, .18), wR=((-.1, .8, .6), (0, -.5, .8)), hL=(.28, .62, .18), wL=((.1, .8, .6), (0, -.5, .8)))
G_SWORD = mrg(dict(hR=(-.27, .82, .1), wR=((.1, .9, .42), (0, -.4, .9))), SHL)
G_SPEAR = mrg(dict(hR=(-.25, .8, .02), wR=((.06, .1, 1), (0, 1, -.1))), SHL)
G_2H = dict(hR=(-.14, .74, .22), hL=(.0, .62, .27), wR=((-.1, .82, .56), (0, -.5, .85)))
G_BOW = dict(hR=(-.08, .8, .2), hL=(.12, .78, .32), wL=((.12, .95, .25), (0, .25, -1)), pR=(-1, 0, -.3))
G_GUN = dict(hR=(-.15, .74, .1), hL=(.0, .84, .32), wR=((.12, .35, .93), (0, .93, -.35)), pR=(-1, -.2, -.3))
G_DUAL = dict(hR=(-.24, .78, .22), wR=((.15, .8, .6), (0, -.5, .8)), hL=(.26, .66, .26), wL=((-.2, .6, .78), (0, -.5, .8)))
R_SWORD = mrg(dict(hR=(-.27, .72, .1), wR=((-.12, .72, .68), (0, -.6, .8))), SHL)
R_SPEAR = mrg(dict(hR=(-.26, .66, .06), wR=((.04, .24, .97), (0, 1, -.2))), SHL)
R_2H = dict(hR=(-.17, .78, .14), hL=(-.02, .66, .22), wR=((-.35, .82, -.45), (.2, .4, .9)))
R_BOW = dict(hR=(-.2, .74, .1), hL=(.24, .7, .12), wL=((.1, .75, .65), (0, .6, -.8)))
R_GUN = dict(hR=(-.16, .68, .16), hL=(.08, .84, .2), wR=((.5, .85, .1), (0, -.1, 1)))
R_TOOL = dict(hR=(-.23, .74, .12), hL=(.23, .74, .12), wR=((-.05, .6, .8), (0, .8, -.6)))
R_STAFF = dict(hR=(-.27, .78, .14), hL=(.22, .72, .1), wR=((0, .95, .3), (0, -.3, 1)))
R_DUAL = dict(hR=(-.27, .76, .1), wR=((-.15, .5, .85), (0, -.8, .5)), hL=(.27, .76, .1), wL=((.15, .5, .85), (0, -.8, .5)))
def idle(arms):
    """nefes, ağırlık aktarma, çevreye bakma"""
    def f(t):
        b = S2(2 * t); w = S2(t); q = {k: (v[0] + .012 * w, v[1] + .008 * b, v[2]) if k in ('hR', 'hL') else v for k, v in arms.items()}
        return mrg(dict(fR=(-.11, .07, -.06), fL=(.1, .07, .08)), dict(hips=(.018 * w, -.018 + .003 * b, 0), hipr=(0, .03 * w, -.035 * w), chest=(.02 + .018 * b, -.05 * w, .045 * w), head=(-.02 + .05 * S2(t, .6), .3 * S2(t, .15) ** 3 + .06 * w, -.02 * w), cape=.1 + .05 * S2(2 * t, .2)), q)
    return f
def guard(arms, side=.0):
    """dövüş duruşu: dizler kırık, silah hazır, hafif yaylanma"""
    def f(t):
        b = S2(2 * t); w = S2(t); q = {k: (v[0] + .008 * w, v[1] + .012 * S2(2 * t, -.1), v[2] + .012 * w) if k in ('hR', 'hL') else v for k, v in arms.items()}
        return mrg(dict(fR=(-.13, .07, -.15), fL=(.1, .07, .16)), dict(hips=(.012 * w, -.07 + .012 * b, .01 * w), hipr=(.04, -.12 + side, 0), chest=(.14 + .02 * b, -.1 - side * .5, .02 * w), head=(-.12, .22 - side * .5, 0), cape=.18 + .05 * b), q)
    return f
def walk(arms, swing=1., drop=0.):
    """yürüyüş: topuk basar, basan ayak yere sabit kalır (döngü yolu WALK_D)"""
    def f(t):
        def ft(p, s):
            p = p % 1
            if p < .6: return (s * .075, .07, .2 - .4 * p / .6)
            u = (p - .6) / .4; e = u * u * (3 - 2 * u); return (s * (.075 - .012 * sin(u * pi)), .07 + .105 * sin(u * pi) ** 1.2 * (1.15 - .4 * u), -.2 + .4 * e + .03 * sin(u * 2 * pi) * -1)
        s = S2(t, .2); c2 = cos(4 * pi * (t - .05)); a = {}
        for q, v in arms.items():
            if q in ('hR', 'hL'): k = -1 if q == 'hR' else 1; a[q] = (v[0] - .01 * k * s, v[1] + .01 * c2 + .02 * max(0, k * s) * swing, v[2] + .1 * k * s * swing)
            else: a[q] = v
        return mrg(dict(fR=ft(t, -1), fL=ft(t + .5, 1), hips=(-.016 * S2(t, -.05), -.02 - drop + .013 * -c2, 0), hipr=(.03, .15 * s, .04 * S2(t, -.05)), chest=(.05, -.26 * s, -.05 * S2(t, -.05)), head=(-.03, .11 * s, .01), cape=.28 + .08 * S2(2 * t, .1)), a)
    return f
def run(arms, swing=1., lean=.2):
    """koşu: uçuş evresi, diz çekme, topuk savurma (döngü yolu RUN_D)"""
    F = [(0., (0, .07, .21)), (.17, (0, .068, 0)), (.34, (0, .085, -.21)), (.48, (0, .27, -.33)), (.64, (0, .36, -.12)), (.8, (0, .25, .2)), (.92, (0, .12, .29))]
    def f(t):
        def ft(p, s): v = loop(F, p); return (s * .06, max(.066, v[1]), v[2])
        s = S2(t, .28); y = cos(4 * pi * (t - .15)); a = {}
        for q, v in arms.items():
            if q in ('hR', 'hL'): k = -1 if q == 'hR' else 1; a[q] = (v[0] - .035 * max(0, k * s) * k * swing, v[1] + .02 * -y + .06 * max(0, k * s) * swing - .03 * max(0, -k * s) * swing, v[2] + .17 * k * s * swing)
            else: a[q] = v
        return mrg(dict(fR=ft(t, -1), fL=ft(t + .5, 1), hips=(-.01 * S2(t), -.035 - .034 * y, .02), hipr=(.1, .24 * s, .03 * S2(t)), chest=(lean, -.42 * s, -.04 * S2(t)), head=(-lean * .8, .2 * s, 0), cape=.72 + .12 * S2(2 * t, .15)), a)
    return f
B = lambda **k: mrg(dict(fR=(-.13, .07, -.14), fL=(.1, .07, .15), cape=.18), k)
GP = lambda arms: guard(arms)(0)
def slash():
    a = GP(G_SWORD)
    return spl((0, a, 0), (.3, B(hips=(-.02, -.05, -.07), hipr=(-.04, -.4, 0), fR=(-.14, .07, -.18), hR=(-.33, 1.16, -.12), wR=((-.25, .35, -.9), (0, .9, .35)), chest=(-.16, -.55, .08), head=(.1, .75, 0), hL=(.17, .82, .27), pL=(.9, -.5, -.1), cape=.05), .15), (.5, B(hips=(.02, -.12, .1), hipr=(.12, .3, 0), fL=(.09, .07, .27), fR=(-.13, .08, -.2), hR=(.06, .74, .46), wR=((.4, .1, .9), (-.8, .5, .3)), chest=(.3, .5, 0), head=(-.18, -.55, 0), hL=(.27, .74, .06), cape=.35), .9), (.6, dict(hR=(.17, .52, .3), wR=((.75, -.55, .4), (-.6, -.2, .8)), chest=(.36, .7, 0), head=(-.2, -.75, 0)), .2), (.76, dict(hR=(.08, .56, .3), wR=((.55, -.1, .8), (-.7, .4, .5)), hips=(.01, -.1, .06)), .5), (1, a, 0))
def slash2():
    """ters el: soldan sağa yatay biçme"""
    a = GP(G_SWORD)
    return spl((0, a, 0), (.3, B(hips=(.02, -.08, -.03), hipr=(.05, .35, 0), hR=(.2, .9, .12), wR=((.8, .45, -.4), (.2, .3, .9)), pR=(-.6, .3, .5), chest=(.05, .65, 0), head=(0, -.7, 0), hL=(.27, .72, .08)), .15), (.5, B(hips=(-.01, -.12, .09), hipr=(.08, -.25, 0), fL=(.1, .07, .26), fR=(-.13, .08, -.2), hR=(-.12, .82, .5), wR=((-.1, .02, 1), (1, 0, .1)), pR=(-.6, -.2, -.3), chest=(.18, -.35, 0), head=(-.1, .35, 0), hL=(.18, .78, .24)), 1), (.62, dict(hR=(-.42, .8, .22), wR=((-.95, .1, .3), (.3, .1, .95)), chest=(.12, -.62, 0), head=(-.08, .6, 0)), .2), (.78, dict(hR=(-.34, .8, .2), wR=((-.5, .5, .7), (.3, -.4, .85))), .5), (1, a, 0))
def slash3():
    """kalkanla dürt, sonra batır"""
    a = GP(G_SWORD)
    return spl((0, a, 0), (.2, B(hips=(0, -.09, -.02), hipr=(.05, .25, 0), hL=(.06, .8, .42), pL=(.9, -.5, -.1), hR=(-.3, .74, -.12), wR=((.08, .1, 1), (0, 1, 0)), chest=(.12, .35, 0), head=(-.1, -.4, 0)), .3), (.34, B(hips=(0, -.08, -.06), hipr=(0, -.3, 0), hL=(.18, .78, .24), hR=(-.31, .8, -.2), wR=((.08, .06, 1), (0, 1, 0)), chest=(-.02, -.55, 0), head=(0, .6, 0)), .1), (.5, B(hips=(.02, -.15, .14), hipr=(.14, .3, 0), fL=(.09, .07, .32), fR=(-.13, .09, -.22), hR=(-.03, .82, .56), wR=((.03, -.06, 1), (0, 1, 0)), chest=(.26, .4, 0), head=(-.2, -.45, 0), hL=(.27, .72, .04)), .2), (.62, dict(hR=(-.05, .8, .5)), .4), (1, a, 0))
def thrust():
    a = GP(G_SPEAR)
    return spl((0, a, 0), (.32, B(hips=(-.01, -.07, -.1), hipr=(0, -.35, 0), hR=(-.3, .84, -.22), wR=((.07, .0, 1), (0, 1, 0)), chest=(-.05, -.5, 0), head=(0, .65, 0), **SHL), .1), (.5, B(fL=(.09, .07, .33), fR=(-.13, .1, -.22), hips=(.02, -.15, .15), hipr=(.14, .32, 0), hR=(-.05, .86, .58), wR=((.02, -.1, 1), (0, 1, 0)), chest=(.24, .42, 0), head=(-.2, -.45, 0), hL=(.27, .72, .04), pL=(.9, -.5, -.1), cape=.35), .25), (.6, dict(hR=(-.06, .84, .54)), .3), (.76, dict(hR=(-.2, .82, .16), chest=(.12, 0, 0), hips=(0, -.1, .05)), .7), (1, a, 0))
def thrust2():
    """kalkan üstünden yukarıdan dürtme"""
    a = GP(G_SPEAR)
    return spl((0, a, 0), (.32, B(hips=(0, -.03, -.08), hipr=(-.04, -.35, 0), hR=(-.3, 1.2, -.1), wR=((.08, -.12, 1), (0, 1, .1)), pR=(-1, -.1, -.2), chest=(-.12, -.5, 0), head=(.05, .65, 0), hL=(.14, .82, .28), pL=(.9, -.5, -.1)), .1), (.5, B(fL=(.09, .07, .3), fR=(-.13, .09, -.2), hips=(.02, -.1, .13), hipr=(.12, .3, 0), hR=(-.06, 1.04, .52), wR=((.02, -.42, .9), (0, .9, .42)), pR=(-1, .1, -.2), chest=(.3, .4, 0), head=(-.2, -.45, 0), hL=(.27, .72, .06)), .25), (.6, dict(hR=(-.07, 1.0, .48)), .3), (1, mrg(a, dict(pR=(-.45, -.35, -.8))), 0))
def heavy():
    a = GP(G_2H)
    return spl((0, a, 0), (.36, B(hips=(-.01, -.03, -.09), hipr=(-.06, -.25, 0), hR=(-.14, 1.24, -.06), hL=(.0, 1.16, .02), wR=((-.12, .3, -.95), (0, .95, .3)), chest=(-.24, -.25, 0), head=(.16, .4, 0), cape=.05), .1), (.52, B(fL=(.1, .07, .3), fR=(-.13, .09, -.22), hips=(.01, -.16, .13), hipr=(.16, .15, 0), hR=(-.03, .66, .5), hL=(.06, .58, .42), wR=((.08, -.3, .95), (0, .95, .3)), chest=(.46, .15, 0), head=(-.3, -.2, 0), cape=.45), .7), (.62, dict(hR=(-.03, .5, .44), hL=(.06, .46, .34), wR=((.1, -.62, .78), (0, .78, .62)), chest=(.56, .15, 0)), .1), (.78, dict(hR=(-.06, .56, .36), hL=(.05, .5, .3), wR=((.05, -.1, 1), (0, 1, .1)), hips=(0, -.12, .06)), .5), (1, a, 0))
def heavy2():
    """bel hizasında geniş savurma"""
    a = GP(G_2H)
    return spl((0, a, 0), (.36, B(hips=(-.03, -.08, -.05), hipr=(0, -.5, 0), hR=(-.36, .84, -.02), hL=(-.18, .82, .12), wR=((-.75, .3, -.6), (.2, .9, .3)), chest=(.0, -.8, 0), head=(0, 1.0, 0)), .1), (.52, B(fL=(.08, .07, .26), fR=(-.13, .09, -.22), hips=(.01, -.14, .1), hipr=(.1, .15, 0), hR=(-.02, .76, .5), hL=(.1, .72, .4), wR=((.05, .02, 1), (-.9, .4, 0)), chest=(.22, .2, 0), head=(-.12, -.2, 0)), 1), (.64, dict(hR=(.24, .8, .3), hL=(.32, .76, .16), wR=((.95, .15, -.1), (0, .4, .9)), chest=(.2, .8, 0), hipr=(.06, .45, 0), head=(-.1, -.9, 0)), .15), (.8, dict(hR=(.12, .78, .3), hL=(.2, .7, .24), wR=((.6, .6, .5), (-.4, 0, .9))), .5), (1, a, 0))
def dual():
    a = GP(G_DUAL)
    return spl((0, a, 0), (.2, B(hips=(-.01, -.06, -.05), hipr=(0, -.3, 0), hR=(-.33, 1.14, -.08), wR=((-.2, .4, -.9), (0, .9, .4)), hL=(.28, .74, .26), wL=((0, .7, .7), (0, -.6, .8)), chest=(-.1, -.5, 0), head=(0, .6, 0)), .2), (.4, B(fL=(.09, .07, .25), hips=(.01, -.11, .08), hipr=(.1, .25, 0), hR=(.08, .62, .42), wR=((.5, -.4, .75), (-.7, .4, .5)), hL=(.33, 1.14, -.06), wL=((.2, .4, -.9), (0, .9, .4)), chest=(.2, .5, 0), head=(-.12, -.55, 0)), .6), (.58, B(fL=(.09, .07, .27), fR=(-.13, .09, -.2), hips=(0, -.15, .13), hipr=(.12, -.2, 0), hR=(-.24, .6, .18), wR=((-.3, .3, .9), (0, .9, -.3)), hL=(-.08, .62, .44), wL=((-.5, -.4, .75), (.7, .4, .5)), chest=(.3, -.45, 0), head=(-.18, .5, 0)), .4), (.72, dict(hL=(-.12, .54, .36)), .3), (1, a, 0))
def dual2():
    """iki silahla birden yukarıdan"""
    a = GP(G_DUAL)
    return spl((0, a, 0), (.34, B(hips=(0, -.02, -.08), hipr=(-.06, 0, 0), hR=(-.25, 1.24, -.08), wR=((-.15, .3, -.95), (0, .95, .3)), hL=(.25, 1.24, -.08), wL=((.15, .3, -.95), (0, .95, .3)), chest=(-.26, 0, 0), head=(.2, .1, 0)), .1), (.54, B(fL=(.1, .07, .3), fR=(-.13, .09, -.22), hips=(0, -.17, .14), hipr=(.18, 0, 0), hR=(-.09, .58, .48), wR=((.2, -.35, .9), (0, .9, .35)), hL=(.09, .58, .48), wL=((-.2, -.35, .9), (0, .9, .35)), chest=(.46, 0, 0), head=(-.35, .1, 0)), .5), (.66, dict(hR=(-.14, .5, .4), hL=(.14, .5, .4)), .2), (1, a, 0))
def shoot():
    a = GP(G_BOW); n = B(fL=(.07, .07, .17), fR=(-.13, .07, -.15), hips=(0, -.04, 0), hipr=(0, -.5, 0), chest=(.02, -.45, 0), head=(0, .9, 0), hL=(.05, .9, .42), wL=((.05, 1, .0), (0, 0, -1)), hR=(-.02, .86, .3), pR=(-1, .1, -.3)); d = mrg(n, dict(hR=(-.14, .99, -.05), hL=(.04, .96, .45), pR=(-1, .2, -.4), chest=(-.05, -.7, 0), head=(.02, 1.1, .06), hips=(0, -.05, -.02))); r = mrg(d, dict(hR=(-.3, .98, -.2), hL=(.05, .93, .46), chest=(-.07, -.78, 0)))
    return spl((0, a, 0), (.2, mrg(n, dict(hR=(-.02, .82, .32))), .3), (.52, d, .1), (.64, mrg(d, dict(hR=(-.15, .99, -.065))), 0), (.68, r, .2), (.82, mrg(r, dict(hR=(-.3, .9, -.14))), .3), (1, mrg(a, dict(pR=(-1, 0, -.3))), 0))
def gun():
    a = GP(G_GUN); d = B(fL=(.08, .07, .18), fR=(-.12, .07, -.15), hips=(0, -.05, .01), hipr=(.03, -.25, 0), chest=(.06, -.32, 0), head=(.1, .55, .14), hR=(-.12, .91, .1), hL=(.0, .93, .4), wR=((0, .02, 1), (0, 1, 0)), pR=(-1, -.2, -.3)); r = mrg(d, dict(hips=(0, -.05, -.07), chest=(-.16, -.4, 0), hR=(-.12, .97, .0), hL=(0, 1.02, .29), wR=((0, .3, .95), (0, .95, -.3)), head=(-.05, .55, .1))); l = B(hR=(-.02, .92, .22), hL=(.02, .62, .24), wR=((.05, 1, .05), (0, 0, 1)), chest=(.12, 0, 0), head=(.3, 0, 0), hips=(0, -.03, 0), pR=(-1, -.2, -.3)); l2 = mrg(l, dict(hR=(-.02, .72, .25), chest=(.18, 0, 0)))
    return spl((0, a, 0), (.13, d, .1), (.3, mrg(d, dict(hR=(-.12, .912, .1))), 0), (.335, r, .1), (.47, d, .3), (.58, l, .2), (.66, l2, .1), (.74, l, .1), (.82, l2, .1), (.88, l, .4), (1, a, 0))
def throw():
    a = GP(G_SWORD)
    return spl((0, a, 0), (.34, B(hips=(-.02, -.05, -.11), hipr=(-.06, -.45, 0), fR=(-.14, .07, -.2), hR=(-.33, 1.2, -.22), wR=((0, .2, -1), (0, 1, .2)), chest=(-.25, -.6, .08), head=(.12, .95, 0), hL=(.18, .92, .38), pL=(.9, -.5, -.1)), .1), (.5, B(fL=(.08, .07, .3), fR=(-.13, .12, -.2), hips=(.02, -.1, .14), hipr=(.14, .35, 0), hR=(-.02, 1.0, .52), wR=((.05, .1, 1), (0, 1, -.1)), chest=(.3, .45, 0), head=(-.2, -.5, 0), hL=(.3, .66, -.08)), .8), (.62, dict(hR=(.1, .62, .4), wR=((.2, -.8, .5), (0, .5, .8)), chest=(.42, .6, 0)), .2), (1, a, 0))
def cast():
    a = mrg(idle(A_STAFF)(0)); b = B(fR=(-.11, .07, -.06), fL=(.1, .07, .08), hR=(-.24, 1.16, .2), wR=((0, 1, .12), (0, 0, 1)), hL=(.27, 1.18, .18), chest=(-.14, 0, 0), head=(-.28, 0, 0), hips=(0, .0, 0)); return spl((0, a, 0), (.32, b, .2), (.46, mrg(b, dict(hL=(.2, 1.26, .22), hR=(-.24, 1.2, .2))), .2), (.62, mrg(b, dict(hL=(.28, 1.16, .2))), .3), (1, a, 0))
def flame():
    d = B(fL=(.1, .07, .22), fR=(-.12, .07, -.14), hips=(0, -.06, .02), chest=(.1, -.32, 0), head=(-.04, .34, 0), hR=(-.12, .72, .12), hL=(.02, .78, .38), wR=((-.12, .02, 1), (0, 1, 0))); a = GP(dict(hR=(-.16, .66, .14), hL=(.02, .7, .32), wR=((.05, .25, 1), (0, 1, 0)))); return spl((0, a, 0), (.18, d, .2), (.42, mrg(d, dict(chest=(.1, .05, 0), wR=((.18, .02, 1), (0, 1, 0)), hips=(.02, -.06, .02))), .6), (.68, mrg(d, dict(chest=(.1, -.5, 0), hips=(-.02, -.06, .02))), .5), (1, a, 0))
def chop():
    a = B(fL=(.12, .07, .13), fR=(-.13, .07, -.1), hips=(-.02, -.03, -.03), hipr=(0, -.3, 0), hR=(-.28, 1.02, -.06), hL=(-.14, .92, .08), wR=((-.55, .65, -.5), (.5, .6, .5)), chest=(-.08, -.4, 0), head=(.05, .6, 0)); return spl((0, a, 0), (.12, mrg(a, dict(hR=(-.28, 1.05, -.09))), 0), (.42, mrg(a, dict(hips=(.02, -.09, .06), hipr=(.06, .3, 0), hR=(.1, .66, .38), hL=(.18, .6, .28), wR=((.5, -.02, .86), (-.5, .8, .3)), chest=(.28, .4, 0), head=(-.1, -.5, 0))), .15), (.54, dict(hR=(.1, .67, .37)), .1), (.78, dict(hR=(-.1, .8, .24), hL=(.02, .72, .26), wR=((-.1, .6, .75), (0, .7, -.6)), chest=(.1, 0, 0)), .9), (1, a, 0))
def pick():
    a = B(fL=(.12, .07, .15), hR=(-.14, 1.18, -.02), hL=(.02, 1.1, .06), wR=((-.05, .45, -.9), (0, .9, .45)), chest=(-.2, -.1, 0), head=(.14, .05, 0), hips=(0, -.02, -.05)); return spl((0, a, 0), (.1, mrg(a, dict(hR=(-.14, 1.21, -.05))), 0), (.42, mrg(a, dict(hips=(0, -.16, .04), hipr=(.12, 0, 0), hR=(-.05, .52, .42), hL=(.08, .48, .32), wR=((0, -.4, .92), (0, .92, .4)), chest=(.5, .1, 0), head=(-.25, 0, 0))), .15), (.54, dict(hR=(-.05, .53, .41)), .1), (.78, dict(hR=(-.1, .82, .3), hL=(.05, .72, .28), wR=((0, .55, .83), (0, .83, -.55)), chest=(.12, 0, 0), hips=(0, -.07, 0)), .9), (1, a, 0))
def hoe():
    a = B(hips=(0, -.05, 0), hipr=(.08, 0, 0), hR=(-.12, .9, .22), hL=(.06, .76, .32), wR=((0, .38, .93), (0, .93, -.38)), chest=(.18, -.1, 0), head=(.1, 0, 0)); b = mrg(a, dict(hips=(0, -.12, .0), hipr=(.16, 0, 0), hR=(-.1, .5, .3), hL=(.06, .42, .38), wR=((0, -.5, .86), (0, .86, .5)), chest=(.52, .05, 0), head=(-.1, 0, 0))); return spl((0, a, 0), (.32, b, .2), (.58, mrg(b, dict(hR=(-.1, .52, .1), hL=(.06, .44, .18), hips=(0, -.12, -.06))), .3), (1, a, 0))
def gather():
    a = B(fL=(.12, .07, .17), fR=(-.12, .09, -.18), hips=(0, -.22, 0), hipr=(.2, 0, 0), chest=(.34, .2, 0), head=(-.1, 0, 0), hR=(-.12, .5, .42), hL=(.14, .56, .36)); return spl((0, a, .5), (.25, mrg(a, dict(hR=(-.05, .62, .46), hL=(.14, .5, .34), head=(-.1, -.15, 0))), .6), (.5, mrg(a, dict(hR=(-.12, .38, .22), hL=(.12, .62, .46), chest=(.38, 0, 0))), .6), (.75, mrg(a, dict(hR=(-.16, .55, .42), hL=(.08, .38, .24), chest=(.36, -.15, 0), head=(-.1, .15, 0))), .6), (1, a, .5))
def build():
    a = B(fL=(.12, .07, .12), fR=(-.12, .07, -.12), hR=(-.27, 1.02, .04), wR=((0, .7, -.65), (0, .65, .7)), hL=(.1, .66, .32), chest=(.08, -.25, 0), head=(.1, .2, 0), hips=(0, -.05, 0)); return spl((0, a, 0), (.42, mrg(a, dict(hR=(-.06, .72, .42), wR=((.1, -.15, 1), (0, 1, .1)), chest=(.28, .15, 0), hips=(0, -.08, .02), head=(.0, -.1, 0))), .1), (.52, dict(hR=(-.07, .76, .4), wR=((.1, .05, 1), (0, 1, 0))), .6), (1, a, 0))
def die():
    """geriye savrulup sırtüstü düşer"""
    a = GP(G_SWORD); c = dict(fR=(-.16, .09, .3), fL=(.14, .1, .36), hips=(0, -.5, -.2), hipr=(-1.42, .1, 0), chest=(-.08, .1, .05), head=(.1, .4, 0), hR=(-.42, .1, -.55), hL=(.4, .09, -.6), wR=((-.9, 0, .2), (0, 1, 0)), wL=((.9, 0, .2), (0, 1, 0)), cape=0., kR=(-.4, 1, .3), kL=(.4, 1, .2))
    return spl((0, a, 0), (.16, B(hips=(0, -.03, -.08), chest=(-.35, .3, 0), head=(-.4, .1, 0), hR=(-.36, .86, .05), hL=(.36, .9, .1), wR=((-.6, .5, .5), (0, 1, 0)), kR=(-.12, .1, 1), kL=(.12, .1, 1)), .6), (.38, dict(fR=(-.13, .1, .06), fL=(.12, .16, .22), hips=(0, -.2, -.16), hipr=(-.6, .1, 0), chest=(-.25, .2, 0), head=(.1, .1, 0), hR=(-.44, .7, -.15), hL=(.44, .74, -.1), wR=((-.8, .3, .4), (0, 1, 0)), wL=((.8, .3, .4), (0, 1, 0)), cape=.3), .9), (.62, c, .1), (.72, mrg(c, dict(hips=(0, -.455, -.2), fL=(.14, .16, .34), hR=(-.42, .17, -.53), hL=(.4, .15, -.58))), .2), (.84, c, 0), (1, c, 0))
def die2():
    """dizlerinin üstüne çöker, yüzüstü kapaklanır"""
    a = GP(G_SWORD); d = dict(fR=(-.12, .08, -.3), fL=(.13, .08, -.34), hips=(0, -.5, .2), hipr=(1.42, .06, 0), chest=(.08, .1, .05), head=(-.25, .5, 0), hR=(-.33, .07, .72), hL=(.26, .07, .52), wR=((-.6, 0, .8), (0, 1, 0)), wL=((.6, 0, .8), (0, 1, 0)), cape=-.05, kR=(-.3, -1, .2), kL=(.3, -1, .2))
    return spl((0, a, 0), (.15, B(hips=(0, -.1, -.04), chest=(.45, .15, 0), head=(.3, 0, 0), hR=(-.12, .62, .24), hL=(.12, .62, .22), wR=((-.3, .1, .95), (0, 1, 0)), kR=(-.12, .1, 1), kL=(.12, .1, 1)), .5), (.36, dict(fR=(-.11, .1, -.26), fL=(.12, .1, -.3), hips=(0, -.3, .02), hipr=(.05, 0, 0), chest=(.3, .1, .05), head=(.45, .1, 0), hR=(-.24, .4, .2), hL=(.2, .42, .2), wR=((-.5, -.2, .85), (0, 1, 0)), wL=((.5, 0, .85), (0, 1, 0)), kR=(-.15, -.4, 1), kL=(.15, -.4, 1)), .3), (.5, dict(chest=(.42, .1, .05), hips=(0, -.3, .04)), .5), (.72, d, .1), (.8, mrg(d, dict(hips=(0, -.475, .2), hR=(-.33, .11, .7))), .2), (.9, d, 0), (1, d, 0))
def die3():
    """dönerek yana yığılır"""
    a = GP(G_SWORD); d = dict(fR=(.34, .08, -.04), fL=(.3, .12, .16), hips=(-.12, -.49, 0), hipr=(-.15, .5, 1.45), chest=(.1, .2, .1), head=(.1, .3, .15), hR=(-.62, .08, .2), hL=(-.4, .1, .42), wR=((-.8, 0, .6), (0, 1, 0)), wL=((-.6, .1, .8), (0, 1, 0)), cape=0., kR=(0, .3, 1), kL=(0, .3, 1))
    return spl((0, a, 0), (.17, B(hips=(-.03, -.06, 0), hipr=(0, .4, .1), chest=(.05, .7, .25), head=(.1, .3, .2), hR=(-.2, .8, .34), hL=(.3, .9, -.1), wR=((-.2, .4, .9), (0, 1, 0)), kR=(-.12, .1, 1), kL=(.12, .1, 1)), .6), (.42, dict(fR=(-.02, .07, -.1), fL=(.16, .1, .12), hips=(-.08, -.26, 0), hipr=(-.05, .55, .65), chest=(.15, .4, .25), hR=(-.45, .5, .3), hL=(-.05, .66, .36), wR=((-.6, .1, .8), (0, 1, 0)), wL=((-.2, .4, .9), (0, 1, 0))), .9), (.66, d, .1), (.75, mrg(d, dict(hips=(-.12, -.46, 0), fL=(.32, .17, .16))), .2), (.86, d, 0), (1, d, 0))
def cheer(arms, left=False):
    """silahını göğe kaldırıp zıplar"""
    s = 'L' if left else 'R'; sg = 1 if left else -1
    def f(t): u = abs(sin(2 * pi * t)); j = max(0, sin(2 * pi * t)) ** 1.0 * .07; up = {'h' + s: (sg * .22, 1.12 + .16 * u, .06), 'w' + s: ((sg * .12, 1, .08), (0, -.1, 1)), 'p' + s: (sg, .1, -.4)}; o = 'R' if left else 'L'; oth = {} if (left or arms is A_2H or arms is A_GUN) and False else {'h' + o: (-sg * .24, .78 + .1 * u, .2)}; return mrg(arms, dict(fR=(-.12, .07 + j, -.04), fL=(.12, .07 + j, .06), hips=(0, -.05 + .04 * u + j, 0), chest=(-.1 - .06 * u, .12 * S2(t), 0), head=(-.18, -.1 * S2(t), 0), cape=.2 + .2 * u), oth, up)
    return f
# --- atlı
STIR = dict(fR=(-.245, .52, .09), fL=(.245, .52, .09), kR=(-.7, .2, 1), kL=(.7, .2, 1)); REIN = dict(hL=(.06, .74, .24), pL=(.6, -.6, -.3))
def rarm(arms, t, k=.015): return {q: (v[0], v[1] + k * S2(t, .3), v[2]) if q in ('hR', 'hL') else v for q, v in arms.items()}
def stride(p, duty, Z, up, fwd=0., back=.0):
    """tek ayağın yolu (z, y): basış boyunca yerde sabit hızla geri gider, sonra toplanıp öne uzanır"""
    p = p % 1
    if p < duty: return (fwd + Z - 2 * Z * p / duty, 0.)
    u = (p - duty) / (1 - duty); e = u * u * (3 - 2 * u); return (fwd - Z + 2 * Z * e - back * sin(pi * u) * (1 - u) + .05 * sin(pi * u) * u, up * sin(pi * min(1, u * 1.08)) ** .9 * (1.2 - .5 * u))
def gallop(arms):
    """dörtnal: sol arka, sağ arka, sol ön, sağ ön, sonra havada toplanma"""
    def f(t):
        Q = lambda o, *a: stride(t - o, *a); l = [Q(.40, .24, .235, .3, .03, .05), Q(.53, .24, .235, .3, .05, .05), Q(.0, .24, .235, .2, .06, .1), Q(.12, .24, .235, .2, .06, .1)]; w = lambda o: cos(2 * pi * (t - o)); c = S2(t, .02)
        return mrg(STIR, REIN, dict(hbo=(0, .012 + .042 * w(.88), .015 * w(.3)), hb=(.012 + .095 * w(.58), 0, 0), hn=(.24 + .15 * w(.62), 0, 0), hh=(-.1 - .12 * w(.62), 0, 0), feet=l, tail=(.75 + .22 * w(.95), .1 * c, 0), chest=(.28 - .08 * w(.58), 0, 0), hips=(0, .022 * w(.95), .01 * c), head=(-.18 + .05 * w(.58), 0, 0), cape=.85 + .18 * S2(t, .2)), rarm(arms, t))
    return f
def trot(arms):
    """tırıs: çapraz ayak çiftleri"""
    def f(t):
        F = lambda o: stride(t - o, .46, .25, .15, .02, .03); B_ = lambda o: stride(t - o, .46, .25, .11, .03, .05); l = [F(0), F(.5), B_(.5), B_(0)]; b = .5 - .5 * cos(4 * pi * (t - .23)); return mrg(STIR, REIN, dict(hbo=(0, -.012 + .034 * b, 0), hb=(.01 * S2(2 * t), .012 * S2(t), .012 * S2(t)), hn=(.08 + .04 * S2(2 * t, .2), 0, 0), hh=(-.03 * S2(2 * t, .2), 0, 0), feet=l, tail=(.3 + .1 * b, .1 * S2(t), 0), chest=(.08 + .04 * b, .04 * S2(t), 0), hips=(0, .03 * b, 0), head=(-.05, 0, 0), cape=.4 + .12 * b), rarm(arms, 2 * t, .012))
    return f
def rstand(arms):
    def f(t): b = S2(t); g = max(0, S2(t, .1)) ** 2; return mrg(STIR, REIN, dict(hb=(0, .01 * b, .008 * b), hn=(.05 + .06 * b - .12 * g, .12 * S2(t, .3), 0), hh=(.05 * b + .1 * g, .06 * S2(t, .2), 0), feet=[(.03 * g, .1 * g), (0, 0), (0, 0), (.07, .02)], tail=(.05 + .1 * g, .35 * S2(2 * t), 0), chest=(.02 + .015 * S2(2 * t), .05 * b, 0), head=(0, .22 * S2(t, .4), 0), cape=.12 + .03 * b), rarm(arms, 2 * t, .008))
    return f
BR = lambda **k: mrg(STIR, REIN, dict(hb=(0, 0, 0), hbo=(0, 0, 0), hn=(.05, 0, 0), hh=(0, 0, 0), legs=[(0, 0)] * 4, feet=[(0, 0)] * 3 + [(.07, .02)], fk=0., tail=(.05, 0, 0), cape=.15), k)
R_SW = dict(hR=(-.3, .74, .16), wR=((-.1, .9, .4), (0, -.4, .9))); R_SP = dict(hR=(-.31, .74, .14), wR=((0, .98, .2), (0, -.2, 1))); R_BW = dict(hR=(-.24, .66, .1), hL=(.24, .76, .26), wL=((.1, .9, .4), (0, .3, -1))); R_LC = dict(hR=(-.3, .66, .04), wR=((.05, .16, .98), (0, 1, -.16)))
REAR = dict(hb=(-.16, 0, 0), hbo=(0, .05, -.05), feet=[(.12, .36), (.04, .2), (.03, 0), (.08, 0)], hn=(-.12, 0, 0)); LAND = dict(hb=(.07, 0, 0), hbo=(0, -.02, .06), hn=(.26, 0, 0), feet=[(.13, 0), (.05, 0), (-.02, .01), (.04, 0)])
def rslash():
    a = BR(**R_SW); return spl((0, a, 0), (.34, BR(hR=(-.38, 1.24, -.12), wR=((-.3, .3, -.9), (0, .9, .3)), chest=(-.12, -.55, .1), head=(.05, .5, 0), hips=(-.01, .03, 0), tail=(.4, 0, 0), cape=.05, **REAR), .1), (.53, BR(hR=(-.34, .62, .46), wR=((-.1, -.35, .92), (0, .92, .35)), chest=(.4, .3, -.16), head=(-.25, -.25, .1), cape=.45, **LAND), .7), (.63, dict(hR=(-.36, .44, .18), wR=((-.15, -.85, -.3), (0, -.3, .95)), chest=(.36, .4, -.18)), .1), (1, a, 0))
def rslash2():
    a = BR(**R_SW); return spl((0, a, 0), (.34, BR(hR=(.1, 1.16, .02), wR=((.5, .5, -.7), (.3, .5, .8)), pR=(-.4, .5, .6), chest=(-.08, .45, -.05), head=(0, -.4, 0), tail=(.4, 0, 0), **REAR), .1), (.53, BR(hR=(-.2, .74, .52), wR=((-.3, -.1, .95), (.6, .7, .2)), pR=(-.5, -.3, -.4), chest=(.3, -.2, -.1), head=(-.15, .2, 0), **LAND), .8), (.63, dict(hR=(-.48, .7, .12), wR=((-.95, -.1, -.2), (.1, .3, .9)), chest=(.2, -.55, -.1)), .1), (1, a, 0))
def rlance():
    a = BR(**R_LC); return spl((0, a, 0), (.34, BR(hR=(-.33, .84, -.2), wR=((.04, -.04, 1), (0, 1, 0)), chest=(-.04, -.45, 0), head=(0, .42, 0), tail=(.4, 0, 0), **REAR), .1), (.51, BR(hR=(-.24, .78, .54), wR=((.03, -.2, 1), (0, 1, .1)), chest=(.36, .32, 0), head=(-.2, -.28, 0), cape=.45, **LAND), .2), (.63, dict(hR=(-.25, .76, .48)), .3), (1, a, 0))
def rlance2():
    a = BR(**R_LC); return spl((0, a, 0), (.34, BR(hR=(-.36, 1.22, -.06), wR=((.06, -.2, .98), (0, 1, .2)), pR=(-1, 0, -.2), chest=(-.12, -.45, .05), head=(.05, .42, 0), tail=(.4, 0, 0), **REAR), .1), (.51, BR(hR=(-.3, .98, .46), wR=((.03, -.55, .84), (0, .84, .55)), pR=(-1, .1, -.2), chest=(.38, .3, -.06), head=(-.2, -.28, 0), cape=.45, **LAND), .2), (.63, dict(hR=(-.31, .94, .4)), .3), (1, mrg(a, dict(pR=(-.45, -.35, -.8))), 0))
def rshoot():
    a = BR(**R_BW); n = BR(chest=(0, -.9, 0), head=(0, .85, 0), hL=(.06, .96, .42), wL=((0, 1, .0), (0, 0, -1)), hR=(0, .9, .28), pR=(-1, .1, -.3)); d = mrg(n, dict(hR=(-.14, 1.02, -.05), chest=(-.06, -1.12, 0), head=(0, 1.07, .05))); r = mrg(d, dict(hR=(-.3, 1.0, -.2)))
    return spl((0, a, 0), (.2, n, .3), (.52, d, .1), (.64, mrg(d, dict(hR=(-.15, 1.02, -.065))), 0), (.68, r, .2), (.82, r, .2), (1, mrg(a, dict(pR=(-1, .1, -.3))), 0))
def rsal():
    """kolundaki kartalı salar: sol el savrulurken kuş elden çıkar, sonunda döner"""
    a = BR(**R_HK); k = spl((0, a, 0), (.24, BR(hL=(.3, .7, -.02), wL=((.3, .9, .1), (0, -.1, 1)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(-.05, .35, 0), head=(0, -.3, 0)), .1), (.46, BR(hL=(.14, 1.12, .44), wL=((.1, .7, .7), (0, -.7, .7)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(.14, -.5, 0), head=(-.05, .45, 0), hn=(.12, 0, 0)), .3), (.7, BR(hL=(.2, 1.02, .36), wL=((.1, .8, .5), (0, -.5, .8)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(.05, -.4, 0), head=(-.1, .35, 0)), .1), (1, a, 0)); return k
R_HK = dict(hR=(-.24, .66, .1), wR=((-.1, .5, .8), (0, -.8, .5)), hL=(.25, .86, .2), wL=((.05, 1, .1), (0, -.1, 1)), pL=(.8, -.5, .1))
def rdie():
    """at diz çöküp yana devrilir"""
    a = BR(**R_SW); c = BR(hb=(0, .15, 1.45), hbo=(.1, -.55, 0), fk=1., legs=[(-.35, .5), (-.1, .6), (.15, -.25), (.35, -.35)], hn=(.35, 0, .1), hh=(.2, 0, 0), chest=(-.2, 0, .1), head=(0, .2, .2), hR=(-.3, .5, .3), hL=(.3, .7, .3), wR=((-.3, 0, .9), (0, 1, 0)), hips=(.02, 0, 0)); return spl((0, a, 0), (.3, BR(hb=(.28, .1, .12), hbo=(0, -.2, .05), fk=1., legs=[(-.6, 1.5), (-.5, 1.4), (-.1, -.1), (0, -.15)], hn=(.55, 0, 0), chest=(-.1, 0, .2), hR=(-.4, .9, -.1), hL=(.3, .9, .1), wR=((-.6, .4, .5), (0, 1, 0))), .6), (.66, c, .1), (.76, mrg(c, dict(hbo=(.1, -.51, 0), legs=[(-.5, .8), (-.3, .9), (0, -.4), (.2, -.5)])), .3), (.88, c, 0), (1, c, 0))
def rdie2():
    """at şahlanır, binicisiyle öteki yana devrilir"""
    a = BR(**R_SW); c = BR(hb=(0, -.2, -1.45), hbo=(-.1, -.55, 0), fk=1., legs=[(-.1, .6), (-.35, .5), (.35, -.35), (.15, -.25)], hn=(.3, 0, -.1), hh=(.2, 0, 0), chest=(-.1, 0, -.1), head=(0, -.2, -.2), hR=(-.35, .66, .2), hL=(.2, .6, .3), wR=((-.5, .3, .8), (0, 1, 0)), hips=(-.02, 0, 0)); return spl((0, a, 0), (.3, BR(hb=(-.6, 0, -.12), hbo=(0, .2, -.2), fk=1., legs=[(-1.1, 1.5), (-.8, 1.2), (.55, 0), (.5, 0)], hn=(-.25, 0, 0), hh=(-.2, 0, 0), chest=(-.05, 0, 0), hR=(-.42, 1.1, .0), hL=(.2, .95, .25), wR=((-.6, .6, .3), (0, 1, 0)), tail=(-.3, 0, 0)), .4), (.7, c, .1), (.79, mrg(c, dict(hbo=(-.1, -.51, 0), legs=[(-.3, .9), (-.5, .8), (.2, -.5), (0, -.4)])), .3), (.9, c, 0), (1, c, 0))
def rcheer(arms):
    def f(t): u = abs(S2(t)); return mrg(BR(), dict(hb=(-.1 * u, 0, 0), hbo=(0, .03 * u, 0), feet=[(.1 * u, .3 * u), (.03 * u, .1 * u), (0, 0), (.02, 0)], hn=(-.1 * u, .1 * S2(t), 0), tail=(.3 * u, .2 * S2(t), 0), hR=(-.28, 1.14 + .14 * u, .06), wR=((-.12, 1, .1), (0, -.1, 1)), pR=(-1, .1, -.4), chest=(-.08, 0, 0), head=(-.15, 0, 0), cape=.2 + .15 * u), {k: v for k, v in arms.items() if k in ('hL', 'wL')})
    return f
# --- makineler: HIPS=gövde, CHEST=kol/koç/namlu, TH_R=ön dingil, TH_L=arka dingil  (pivotlar modele göre)
_c = lambda x, z, k=.92: ((-x, z, k), (x, z, k))
MACH = dict(ram=dict(piv={CHEST: V(0, 1.05, 0), TH_R: V(0, .2, .55), TH_L: V(0, .2, -.55)}, crew=((-.25, .22, .84), (.25, -.3, .84))), cat=dict(piv={CHEST: V(0, .62, .28), TH_R: V(0, .22, .5), TH_L: V(0, .22, -.5)}, crew=_c(.64, -.34)), can=dict(piv={CHEST: V(0, .46, .1), TH_R: V(0, .34, .08), TH_L: V(0, .34, .08)}, crew=_c(.44, -.62)),
    bal=dict(piv={CHEST: V(0, .62, 0), TH_R: V(0, .34, .08), TH_L: V(0, .34, .08)}, crew=_c(.46, -.62)), tow=dict(piv={CHEST: V(0, 1., 0), TH_R: V(0, .24, .46), TH_L: V(0, .24, -.46)}),
    tre=dict(piv={CHEST: V(0, 1.72, .1), TH_R: V(0, .2, .72), TH_L: V(0, .2, -.72)}, L=1.72, S=.5, a0=.8, sl=.75, crew=_c(.7, -.5)), tra=dict(piv={CHEST: V(0, 1.42, .1), TH_R: V(0, .2, .5), TH_L: V(0, .2, -.5)}, L=1.32, S=.42, a0=.72, sl=.5, crew=_c(.6, -.42)))
LEGS = ((L0, L1), (L2, L3))
def mach(kind, clip, n):
    out = np.zeros((n, NB, 3, 4)); out[:, :, :, :3] = np.eye(3); K_ = MACH[kind]; pv = K_['piv']; cart = kind in ('can', 'bal')
    def rot(f, b, R, T=V(0, 0, 0), p=None): p = pv[b] if p is None else p; out[f, b, :, :3] = R; out[f, b, :, 3] = p - R @ p + T
    for f in range(n):
        t = f / n if clip == 'roll' else f / (n - 1)
        if clip == 'roll':
            for b in (TH_R, TH_L): rot(f, b, rx(t * 2 * pi / (8 if cart else 4) * (2. if cart else 1.)))
            for b in (HIPS, CHEST, SH_R, SH_L, FORE_L): out[f, b, 1, 3] = .008 * S2(t * 2)
            if kind == 'ram': rot(f, CHEST, rx(.05 * S2(t)))
            if kind == 'tow': rot(f, HIPS, rz(.008 * S2(t)), p=V(0, 0, 0))
            if kind in ('tre', 'tra'): a = K_['a0']; s0 = pv[CHEST] + V(0, sin(a), cos(a)) * K_['S']; rot(f, SH_R, rx(.05 * S2(t)), p=s0)
            out[f, HB, 1, 3] = .012 * abs(S2(t * 2, .1))
            for i, ((x, z, k), lg) in enumerate(zip(K_.get('crew', ()), LEGS)):
                for q, b in enumerate(lg): rot(f, b, rx(.55 * S2(t * 2, i * .25 + q * .5)), p=V(x, .58 * k, z))
        elif clip == 'fire':
            if kind == 'ram': a = keys((0, dict(z=0.), 'l'), (.4, dict(z=-.42), 's'), (.52, dict(z=.45), 'h'), (.62, dict(z=.3), 'o'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(-a * .9))
            elif kind == 'cat':
                a = keys((0, dict(z=0.), 'l'), (.3, dict(z=-.06), 's'), (.42, dict(z=1.75), 'i'), (.5, dict(z=1.62), 'o'), (.58, dict(z=1.7), 's'), (1, dict(z=0.), 's'))(t)['z']; R = rx(a); rot(f, CHEST, R); rot(f, FORE_L, R if t < .42 or t > .97 else R * 0, p=pv[CHEST]); out[f, HIPS, 1, 3] = .03 * max(0, sin((t - .4) * 18)) * (.4 < t < .57)
                if .42 <= t <= .97: out[f, FORE_L, :, 3] = R @ (V(0, .69, -.72) - pv[CHEST]) + pv[CHEST]
            elif kind in ('tre', 'tra'):
                q = keys((0, dict(a=0., s=0.), 'l'), (.12, dict(a=-.03, s=0.), 's'), (.42, dict(a=2.05, s=4.75), 'i'), (.52, dict(a=2.55, s=6.1), 'o'), (.62, dict(a=2.3, s=5.6), 's'), (.7, dict(a=2.42, s=5.9), 's'), (.96, dict(a=0., s=6.2832), 's'), (1, dict(a=0., s=6.2832), 'l'))(t); a, sw = q['a'], q['s']; R = rx(a); P0 = pv[CHEST]; d = V(0, sin(K_['a0']), cos(K_['a0'])); rot(f, CHEST, R)
                s0 = P0 + d * K_['S']; out[f, SH_R, :, 3] = R @ (s0 - P0) + P0 - s0; e0 = P0 - d * K_['L']; e1 = R @ (e0 - P0) + P0; Q = rx(sw); rot(f, SH_L, Q, e1 - e0, e0); p0 = V(0, .46, e0[2] + (max(.01, K_['sl'] ** 2 - (e0[1] - .42) ** 2)) ** .5)
                if t < .42 or t > .965: rot(f, FORE_L, Q, e1 - e0, e0)
                else: out[f, FORE_L, :, :3] = 0; out[f, FORE_L, :, 3] = Q @ (p0 - e0) + e1
                j = .02 * sin((t - .42) * 40) * (.42 < t < .58); out[f, HIPS, 1, 3] = abs(j)
            elif kind == 'bal':
                z = keys((0, dict(z=0.), 'l'), (.34, dict(z=0.), 's'), (.39, dict(z=-.1), 'o'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(z * .3), V(0, 0, z))
                if .35 <= t < .86: out[f, FORE_L, :, :3] = 0; out[f, FORE_L, :, 3] = (0, .72, .3)
            elif kind == 'can':
                z = keys((0, dict(z=0.), 'l'), (.3, dict(z=0.), 's'), (.36, dict(z=-.3), 'o'), (.5, dict(z=-.3), 'l'), (1, dict(z=0.), 's'))(t)['z']
                for b in range(NB):
                    if b not in (HB, L0, L1, L2, L3): out[f, b, 2, 3] = z
                for b in (TH_R, TH_L): rot(f, b, rx(z / .34), V(0, 0, z))
                rot(f, CHEST, rx(-.12 * (z / -.3) * max(0, 1 - (t - .3) * 3)), V(0, 0, z))
    return out
# --- koyun ve geyik: kendi iskeletleri, ayak hedefli yürüyüş
QUAD = dict(s=dict(H=SREST, wz=.155, wu=.07, rz=.2, ru=.13, rh=.05, graze=(1.02, .42), low=-.415, bend=.12), d=dict(H=DREST, wz=.23, wu=.11, rz=.27, ru=.26, rh=.11, graze=(1.42, .3), low=-.625, bend=.13))
def quad(k, clip, n):
    out = []; q = QUAD[k]
    for f in range(n):
        t = f / n if clip != 'die' else f / (n - 1); b = S2(t); w = lambda o: cos(2 * pi * (t - o))
        if clip == 'idle': g = min(1., max(0., 1.7 * sin(t * pi) - .2)); g = g * g * (3 - 2 * g); p = dict(hb=(q['bend'] * g, 0, 0), hbo=(0, -.03 * g, .02 * g), hn=(q['graze'][0] * g, .22 * S2(t, .2) * (1 - g), 0), hh=(q['graze'][1] * g + .07 * S2(5 * t) * g, .1 * S2(3 * t) * g, 0), feet=[(.07 * g, 0), (-.05 * g, 0), (0, 0), (.04, 0)], tail=(.05, .3 * S2(4 * t), 0))
        elif clip == 'walk': F = lambda o: stride(t - o, .62, q['wz'], q['wu'], .02, .03); p = dict(hb=(0, .015 * b, .015 * b), hbo=(0, -.012 + .008 * S2(2 * t), 0), hn=(.1 + .05 * S2(2 * t), 0, 0), hh=(-.04 * S2(2 * t), 0, 0), feet=[F(.25), F(.75), F(0), F(.5)], tail=(.08, .15 * b, 0))
        elif clip == 'run': F = lambda o, z: stride(t - o, .28, q['rz'], q['ru'], z, .08); p = dict(hbo=(0, q['rh'] * (.3 + .7 * w(.86)), 0), hb=(.12 * w(.56), 0, 0), hn=(.12 + .16 * w(.6), 0, 0), hh=(-.05 - .13 * w(.6), 0, 0), feet=[F(.42, .02), F(.5, .04), F(0, .06), F(.07, .06)], tail=(-.7 + .2 * w(0), 0, 0) if k == 'd' else (.5 + .3 * w(0), 0, 0))
        else: z = dict(hb=(0, 0, 0), hbo=(0, 0, 0), hn=(0, 0, 0), hh=(0, 0, 0), legs=[(0, 0)] * 4, fk=0.); m = dict(hb=(.18, 0, .25), hbo=(0, q['low'] * .4, 0), hn=(.5, 0, 0), legs=[(-.4, 1.1), (-.3, 1.0), (-.2, -.2), (-.1, -.2)], fk=1.); e = dict(hb=(0, .1, 1.5), hbo=(0, q['low'], 0), hn=(.3, 0, .12), hh=(.1, 0, 0), legs=[(-.3, .5), (.05, .4), (.1, -.25), (.3, -.35)], fk=1.); p = keys((0, z, 'l'), (.35, m, 's'), (.72, e, 'i'), (.8, mrg(e, dict(hbo=(0, q['low'] + .03, 0))), 'o'), (.88, e, 's'), (1, e, 's'))(t)
        out.append(solve(p, True, q['H']))
    return np.array(out)
# --- fil: hortum üç kemik (HH, TH_R, TH_L), kulaklar SH_R / SH_L; mahfedeki savaşçının bacakları görünmez
EREST = {HB: V(0, 1.05, 0), HN: V(0, 1.38, .56), HH: V(0, 1.27, 1.0), TH_R: V(0, .93, 1.1), TH_L: V(0, .6, 1.08), SH_R: V(-.19, 1.42, .72), SH_L: V(.19, 1.42, .72), L0: V(-.205, 1.0, .36), L0b: V(-.21, .5, .39), L1: V(.205, 1.0, .36), L1b: V(.21, .5, .39), L2: V(-.2, 1.0, -.42), L2b: V(-.215, .5, -.37), L3: V(.2, 1.0, -.42), L3b: V(.215, .5, -.37), TAIL: V(0, 1.3, -.72), 'F': [V(-.21, 0, .37), V(.21, 0, .37), V(-.215, 0, -.43), V(.215, 0, -.43)]}
EUP = V(0, 1.12, -.13)
def esolve(p):
    M = solve(p, True, EREST, EUP, 1); at = lambda b, par: M[par, :, :3] @ EREST[b] + M[par, :, 3]
    def put(b, par, e): R = M[par, :, :3] @ eul(e); M[b, :, :3] = R; M[b, :, 3] = at(b, par) - R @ EREST[b]
    put(TH_R, HH, p.get('t2', (0, 0, 0))); put(TH_L, TH_R, p.get('t3', (0, 0, 0))); e = p.get('ear', 0.); put(SH_R, HN, (0, e, 0)); put(SH_L, HN, (0, -e, 0)); return M
EST = lambda **k: mrg(dict(hb=(0, 0, 0), hbo=(0, 0, 0), hn=(0, 0, 0), hh=(0, 0, 0), t2=(0, 0, 0), t3=(0, 0, 0), ear=0., legs=[(0, 0)] * 4, feet=[(0, 0)] * 4, fk=0., tail=(.03, 0, 0), cape=.1), k)
def estand(arms):
    def f(t): b = S2(t); g = max(0, S2(t, .05)) ** 2; return mrg(EST(), dict(hb=(.004 * b, 0, .012 * b), hbo=(.012 * b, 0, 0), hn=(.03 * b, .05 * S2(t, .3), 0), hh=(.06 * b, 0, .22 * b), t2=(-.1 + .1 * b, 0, .18 * S2(t, -.08)), t3=(-.35 * g, 0, .2 * S2(t, -.16)), ear=.16 + .2 * S2(2 * t), feet=[(.02 * g, .05 * g), (0, 0), (0, 0), (0, 0)], tail=(.05, .35 * S2(2 * t), 0), chest=(.02, .06 * b, 0), head=(0, .2 * S2(t, .4), 0)), rarm(arms, 2 * t, .008))
    return f
def ewalk(arms, Z=.4, duty=.64, up=.13, k=1.):
    def f(t):
        F = lambda o: stride(t - o, duty, Z, up, .02, .02); b = S2(t); l = [F(.25), F(.75), F(0), F(.5)]
        return mrg(EST(), dict(hb=(.012 * k * S2(2 * t), .02 * b, .035 * b), hbo=(.03 * b, -.02 + .018 * k * S2(2 * t, .1), 0), hn=(.05 + .06 * k * S2(2 * t, .2), .05 * S2(t, .2), 0), hh=(.05 - .06 * S2(2 * t, .3), 0, .24 * S2(t, .1)), t2=(.02, 0, .2 * S2(t, .02)), t3=(-.15, 0, .22 * S2(t, -.08)), ear=.2 + .22 * S2(2 * t, .15), feet=l, tail=(.06, .3 * b, 0), chest=(.04, .05 * S2(t, .5), -.02 * b), hips=(-.01 * b, 0, 0), head=(-.02, 0, 0), cape=.2 + .05 * b), rarm(arms, 2 * t, .01))
    return f
def egore(arms, sh):
    """başını kaldırır, dişlerini aşağıdan yukarı savurur"""
    a = EST(ear=.2); k = spl((0, a, 0), (.3, EST(hb=(-.07, 0, 0), hbo=(0, .03, -.1), hn=(-.38, 0, 0), hh=(-1.1, 0, 0), t2=(-.75, 0, 0), t3=(-.8, 0, 0), ear=.95, feet=[(.12, .3), (.02, 0), (.02, 0), (0, 0)], tail=(-.6, 0, 0)), .1), (.52, EST(hb=(.08, 0, 0), hbo=(0, -.05, .2), hn=(.42, 0, 0), hh=(-.35, 0, 0), t2=(-.5, 0, 0), t3=(-.6, 0, 0), ear=.5, feet=[(.26, 0), (.0, 0), (-.04, 0), (.0, 0)]), .5), (.66, EST(hb=(-.03, 0, 0), hbo=(0, 0, .14), hn=(-.3, .16, .1), hh=(-.9, 0, 0), t2=(-.8, 0, 0), t3=(-.7, 0, 0), ear=.8, feet=[(.22, 0), (0, 0), (0, 0), (0, 0)]), .2), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def estomp(arms, sh):
    """şaha kalkar, iki ön ayağıyla ezer"""
    a = EST(ear=.2); k = spl((0, a, 0), (.34, EST(hb=(-.3, 0, 0), hbo=(0, .13, -.16), hn=(-.3, 0, 0), hh=(-1.5, 0, .1), t2=(-.9, 0, 0), t3=(-.9, 0, 0), ear=1.05, feet=[(.16, .62), (.06, .5), (.04, 0), (-.02, 0)], tail=(-.7, .2, 0)), .1), (.52, EST(hb=(.07, 0, 0), hbo=(0, -.07, .12), hn=(.3, 0, 0), hh=(-.2, 0, 0), t2=(-.2, 0, 0), t3=(-.5, 0, 0), ear=.4, feet=[(.18, 0), (.1, 0), (0, 0), (0, 0)]), .8), (.68, EST(hbo=(0, -.03, .08), hn=(.12, 0, 0), hh=(0, 0, .1), ear=.6, feet=[(.16, 0), (.08, 0), (0, 0), (0, 0)]), .2), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def egun(arms, sh):
    a = EST(ear=.2); k = spl((0, a, 0), (.29, a, 0), (.36, EST(hb=(-.04, 0, 0), hbo=(0, -.03, -.09), hn=(-.24, 0, 0), hh=(-.7, 0, 0), t2=(-.6, 0, 0), t3=(-.4, 0, 0), ear=1., tail=(-.4, 0, 0)), .1), (.62, EST(hbo=(0, 0, -.03), hn=(-.1, 0, 0), hh=(-.3, 0, 0), t2=(-.3, 0, 0), ear=.5), .1), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def edie(arms):
    """ön dizleri çöker, sonra yanına devrilir"""
    L = lambda a, b, c, d: [a, b, c, d]; a = EST(ear=.2); c = EST(hb=(0, .12, 1.42), hbo=(.3, -.62, 0), fk=1., legs=L((-.5, .5), (-.15, .3), (-.25, .4), (.1, .2)), hn=(.1, 0, .12), hh=(-.35, 0, .3), t2=(-.3, 0, .2), t3=(-.5, 0, 0), ear=.05, tail=(.3, 0, 0), chest=(.1, 0, .3), head=(.3, 0, .2), hips=(0, -.1, 0))
    k = spl((0, a, 0), (.36, EST(hb=(.3, .04, .1), hbo=(.03, -.32, .05), fk=1., legs=L((-1.0, 1.9), (-.8, 1.7), (-.35, .1), (-.4, .2)), hn=(.25, 0, 0), hh=(-1.2, 0, .2), t2=(-.7, 0, 0), t3=(-.5, 0, 0), ear=.7, chest=(.3, 0, .1)), .5), (.74, c, .1), (.82, mrg(c, dict(hbo=(.3, -.585, 0), hn=(.2, 0, .1))), .3), (.92, c, 0), (1, c, 0)); return lambda t: mrg(arms, k(t))
def echeer(arms):
    def f(t): u = abs(S2(t)); return mrg(EST(), dict(hb=(-.05 * u, 0, 0), hbo=(0, .02 * u, -.03 * u), hn=(-.3 - .1 * u, .1 * S2(t), 0), hh=(-1.45 - .15 * u, 0, .1 * S2(t)), t2=(-.7, 0, 0), t3=(-.6 - .3 * u, 0, 0), ear=.7 + .35 * S2(2 * t), feet=[(.1 * u, .22 * u), (0, 0), (0, 0), (0, 0)], tail=(-.4, .3 * S2(2 * t), 0), hR=(-.28, 1.14 + .14 * u, .06), wR=((-.12, 1, .1), (0, -.1, 1)), pR=(-1, .1, -.4), chest=(-.08, 0, 0), head=(-.12, 0, 0)), {k: v for k, v in arms.items() if k in ('hL', 'wL')})
    return f
E_BOW = dict(hR=(-.24, .66, .1), hL=(.24, .76, .26), wL=((.1, .9, .4), (0, .3, -1))); E_SW = dict(hR=(-.3, .74, .16), wR=((-.1, .9, .4), (0, -.4, .9)), hL=(.17, .72, .2), pL=(.9, -.5, -.1)); E_GUN = dict(hR=(-.24, .8, .2), wR=((0, .5, .86), (0, .86, -.5)), hL=(.24, .74, .2))
def _eb():
    a = mrg(E_BOW, dict(chest=(0, 0, 0), head=(0, 0, 0))); n = dict(chest=(0, -.9, 0), head=(.1, .85, 0), hL=(.06, .92, .42), wL=((0, 1, .1), (0, .1, -1)), hR=(0, .88, .28), pR=(-1, .1, -.3)); d = mrg(n, dict(hR=(-.14, .99, -.05), chest=(.02, -1.12, 0), head=(.1, 1.07, .05))); r = mrg(d, dict(hR=(-.3, .98, -.2))); return spl((0, a, 0), (.18, n, .3), (.42, d, .1), (.5, mrg(d, dict(hR=(-.15, .99, -.065))), 0), (.55, r, .2), (.72, r, .2), (1, mrg(a, dict(pR=(-1, .1, -.3))), 0))
def _es():
    a = mrg(E_SW, dict(chest=(0, 0, 0), head=(0, 0, 0))); return spl((0, a, 0), (.32, mrg(E_SW, dict(hR=(-.36, 1.22, -.1), wR=((-.3, .4, -.9), (0, .9, .4)), chest=(-.1, -.5, .08), head=(.05, .45, 0))), .1), (.52, mrg(E_SW, dict(hR=(-.32, .62, .46), wR=((-.1, -.35, .92), (0, .92, .35)), chest=(.42, .3, -.14), head=(-.25, -.25, .1))), .7), (.66, mrg(E_SW, dict(hR=(-.34, .5, .2), wR=((-.15, -.75, .3), (0, .3, .95)), chest=(.36, .38, -.16))), .1), (1, a, 0))
def _eg():
    a = mrg(E_GUN, dict(chest=(.05, 0, 0), head=(0, 0, 0))); return spl((0, a, 0), (.28, mrg(E_GUN, dict(hR=(-.2, .72, .42), wR=((.3, -.2, 1), (0, 1, .2)), chest=(.34, .2, 0), head=(-.1, -.1, 0))), .1), (.36, mrg(E_GUN, dict(hR=(-.3, .86, .16), chest=(-.16, -.2, 0), head=(.1, .2, 0))), .2), (1, a, 0))
CL = {}
def reg(n, fr, f, loop=False, mounted=False): CL[n] = (np.array([solve(f(i / fr if loop else i / (fr - 1)), mounted) for i in range(fr + (1 if loop else 0))]), loop)
def allclips():
    if CL: return CL
    I = dict(sword=A_SWORD, spear=A_SPEAR, two=A_2H, bow=A_BOW, gun=A_GUN, tool=A_TOOL, staff=A_STAFF, dual=A_DUAL); G = dict(sword=G_SWORD, spear=G_SPEAR, two=G_2H, bow=G_BOW, gun=G_GUN, dual=G_DUAL); RN = dict(sword=(R_SWORD, .45), spear=(R_SPEAR, .3), two=(R_2H, .25), bow=(R_BOW, .8), gun=(R_GUN, .3), tool=(R_TOOL, 1.), staff=(R_STAFF, .35), dual=(R_DUAL, .8))
    for n, a in I.items(): reg('i_' + n, 26, idle(a), True); reg('w_' + n, 20, walk(a, .45 if n in ('two', 'gun', 'staff') else .7 if n in ('sword', 'spear') else 1.), True); reg('r_' + n, 18, run(*RN[n]), True); reg('c_' + n, 16, cheer(a, n == 'bow'), True)
    for n, a in G.items(): reg('g_' + n, 20, guard(a), True)
    reg('w_carry', 20, walk(A_CARRY, .1, .02), True); reg('r_carry', 18, run(A_CARRY, .1, .12), True)
    for n, f, k in (('slash', slash(), 22), ('slash2', slash2(), 22), ('slash3', slash3(), 22), ('thrust', thrust(), 22), ('thrust2', thrust2(), 22), ('heavy', heavy(), 24), ('heavy2', heavy2(), 24), ('dual', dual(), 24), ('dual2', dual2(), 24), ('shoot', shoot(), 28), ('gun', gun(), 34), ('throw', throw(), 20), ('cast', cast(), 22), ('flame', flame(), 22), ('chop', chop(), 22), ('pick', pick(), 22), ('hoe', hoe(), 24), ('gather', gather(), 24), ('build', build(), 18), ('die', die(), 24), ('die2', die2(), 24), ('die3', die3(), 24)): reg(n, k, f)
    for n, a in dict(sword=R_SW, spear=R_SP, bow=R_BW, hawk=R_HK).items(): reg('ri_' + n, 24, rstand(a), True, True); reg('rw_' + n, 18, gallop(R_LC if n == 'spear' else a), True, True); reg('rt_' + n, 18, trot(a), True, True); reg('rc_' + n, 16, rcheer(a), True, True)
    for n, f, k in (('rslash', rslash(), 22), ('rslash2', rslash2(), 22), ('rthrust', rlance(), 22), ('rthrust2', rlance2(), 22), ('rshoot', rshoot(), 26), ('rdie', rdie(), 24), ('rdie2', rdie2(), 24)): reg(n, k, f, False, True)
    dup = lambda a: np.concatenate([a, a[:1]])
    er = lambda n, fr, f, loop=False: CL.__setitem__(n, (np.array([esolve(f(i / fr if loop else i / (fr - 1))) for i in range(fr + (1 if loop else 0))]), loop))
    for n, a, sh in (('bow', E_BOW, _eb()), ('sword', E_SW, _es()), ('gun', E_GUN, _eg())):
        er('fi_' + n, 36, estand(a), True); er('fw_' + n, 28, ewalk(a), True); er('fr_' + n, 22, ewalk(a, .5, .5, .2, 1.8), True); er('fc_' + n, 22, echeer(a), True)
        if n == 'gun': er('fgun', 26, egun(a, sh))
        else: er('fgore_' + n, 26, egore(a, sh)); er('fstomp_' + n, 26, estomp(a, sh))
    er('fdie', 26, edie(E_SW)); reg('rsal', 24, rsal(), False, True)
    for k in MACH: CL[k + '_roll'] = (dup(mach(k, 'roll', 12)), True); CL[k + '_fire'] = (mach(k, 'fire', 24), False)
    for k in 'sd':
        for c, n in (('idle', 44), ('walk', 18), ('run', 16), ('die', 18)): q = quad(k, c, n); CL[k + '_' + c] = (q if c == 'die' else dup(q), c != 'die')
    return CL
def skin(d, Mx):
    """önizleme için modeli poza oturt"""
    P, N, B = d['P'], d['N'], d['B']; a = B[:, 0].astype(int); b = B[:, 1].astype(int); w = B[:, 2][:, None]; f = lambda i, X, h: np.einsum('nij,nj->ni', Mx[i][:, :, :3], X) + (Mx[i][:, :, 3] if h else 0); d = dict(d); d['P'] = f(a, P, 1) * w + f(b, P, 1) * (1 - w); n = f(a, N, 0) * w + f(b, N, 0) * (1 - w); d['N'] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9); return d
if __name__ == '__main__':
    import time; t = time.time(); c = allclips(); print(len(c), sum(len(v[0]) for v in c.values()), time.time() - t)
