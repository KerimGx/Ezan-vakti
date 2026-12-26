"""İskeletler + el/ayak hedefli (IK) animasyonlar. Çıktı: her kare için kemik başına 3x4 deri matrisi."""
import numpy as np, math
from math import sin, cos, pi
V = lambda *a: np.array(a, float)
HIPS, CHEST, HEAD, ARM_R, FORE_R, ARM_L, FORE_L, TH_R, SH_R, TH_L, SH_L, WR, WL, CAPE, HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL = range(26)
NB = 26
SEAT = .47  # binicinin yükselme payı
REST = {HIPS: V(0, .6, 0), CHEST: V(0, .7, 0), HEAD: V(0, 1.0, 0), ARM_R: V(-.17, .93, 0), FORE_R: V(-.185, .735, 0), ARM_L: V(.17, .93, 0), FORE_L: V(.185, .735, 0), TH_R: V(-.075, .6, 0), SH_R: V(-.08, .335, 0), TH_L: V(.075, .6, 0), SH_L: V(.08, .335, 0), WR: V(-.2, .54, 0), WL: V(.2, .54, 0), CAPE: V(0, .95, -.09)}
ANK = {0: V(-.085, .07, 0), 1: V(.085, .07, 0)}
HREST = {HB: V(0, .8, 0), HN: V(0, .95, .38), HH: V(0, 1.27, .62), L0: V(-.13, .72, .34), L0b: V(-.13, .38, .36), L1: V(.13, .72, .34), L1b: V(.13, .38, .36), L2: V(-.13, .74, -.36), L2b: V(-.13, .4, -.42), L3: V(.13, .74, -.36), L3b: V(.13, .4, -.42), TAIL: V(0, .95, -.5)}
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
def solve(p, mounted=False):
    """poz sözlüğünden 26 kemik için 3x4"""
    M = np.zeros((NB, 3, 4)); M[:, :, :3] = np.eye(3); up = V(0, SEAT if mounted else 0, 0); G = lambda k: REST[k] + up
    root_o = V(*p.get('root', (0, 0, 0))); RR = eul(p.get('rootr', (0, 0, 0))); piv = V(*p.get('rootp', (0, 0, 0)))
    def put(b, R, pos, rest): M[b, :, :3] = R; M[b, :, 3] = pos - R @ rest
    bR = np.eye(3); bo = V(0, 0, 0)
    if mounted or 'hb' in p:
        bR = eul(p.get('hb', (0, 0, 0))); bo = V(*p.get('hbo', (0, 0, 0))); hp = HREST[HB] + bo; put(HB, bR, hp, HREST[HB]); at = lambda k, R0, P0, r0: P0 + R0 @ (HREST[k] - r0)
        nR = bR @ eul(p.get('hn', (0, 0, 0))); nP = at(HN, bR, hp, HREST[HB]); put(HN, nR, nP, HREST[HN]); hR = nR @ eul(p.get('hh', (0, 0, 0))); hP = at(HH, nR, nP, HREST[HN]); put(HH, hR, hP, HREST[HH])
        for i, (a, b) in enumerate(((L0, L0b), (L1, L1b), (L2, L2b), (L3, L3b))): x, y = p.get('legs', [(0, 0)] * 4)[i]; R1 = bR @ rx(x); P1 = at(a, bR, hp, HREST[HB]); put(a, R1, P1, HREST[a]); R2 = R1 @ rx(y); put(b, R2, at(b, R1, P1, HREST[a]), HREST[b])
        put(TAIL, bR @ eul(p.get('tail', (0, 0, 0))), at(TAIL, bR, hp, HREST[HB]), HREST[TAIL])
    mv = (lambda x: bR @ (x - HREST[HB]) + HREST[HB] + bo) if mounted else (lambda x: x)
    h = G(HIPS) + V(*p.get('hips', (0, 0, 0))); Rh = eul(p.get('hipr', (0, 0, 0))); 
    if mounted: h = mv(h); Rh = bR @ Rh
    put(HIPS, Rh, h, G(HIPS)); Rc = Rh @ eul(p.get('chest', (0, 0, 0))); c = h + Rh @ (REST[CHEST] - REST[HIPS]); put(CHEST, Rc, c, G(CHEST)); he = c + Rc @ (REST[HEAD] - REST[CHEST]); 
    Rhd = Rc @ eul(p.get('head', (0, 0, 0))); put(HEAD, Rhd, he, G(HEAD)); put(CAPE, Rc @ rx(p.get('cape', .08)), c + Rc @ (REST[CAPE] - REST[CHEST]), G(CAPE))
    for s, (A, F, W, k) in enumerate(((ARM_R, FORE_R, WR, 'hR'), (ARM_L, FORE_L, WL, 'hL'))):
        sg = -1 if s == 0 else 1; S = c + Rc @ (REST[A] - REST[CHEST]); t = p.get(k, (sg * .22, .56, .04)); sp = p.get(k + 's', 'm'); T = V(*t)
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
S2 = lambda t, p=0.: sin((t + p) * 2 * pi)
FEET = dict(fR=(-.12, .07, -.08), fL=(.1, .07, .1))
SHL = dict(hL=(.13, .74, .26), pL=(.9, -.5, -.1))      # kalkan önde
def mrg(*d): o = {}; [o.update(x) for x in d]; return o
def step(t, amp=.17, lift=.1, w=.08):
    def ft(p, s): p = p % 1; z = amp * (1 - 4 * p) if p < .5 else amp * (-1 + 4 * (p - .5)); y = .07 + (lift * sin((p - .5) * 2 * pi) if p >= .5 else 0); return (s * w, y, z)
    return dict(fR=ft(t, -1), fL=ft(t + .5, 1), hips=(0, -.012 + .018 * cos(4 * pi * t), 0), hipr=(.05, .14 * S2(t), 0), chest=(.05, -.24 * S2(t), 0), head=(0, .1 * S2(t), 0), cape=.35 + .1 * S2(2 * t))
def idle(arms):
    def f(t): b = S2(t); return mrg(FEET, dict(hips=(0, -.015 + .005 * b, 0), chest=(.02 + .02 * b, 0, 0), head=(-.02, .12 * S2(t, .2), 0), cape=.1 + .04 * b), {k: (v[0], v[1] + .008 * b, v[2]) if k in ('hR', 'hL') else v for k, v in arms.items()})
    return f
UP = ((0, .95, .3), (0, -.3, 1)); 
A_SWORD = mrg(dict(hR=(-.27, .66, .2), wR=((-.05, .9, .42), (0, -.4, .9))), SHL)
A_SPEAR = mrg(dict(hR=(-.28, .74, .14), wR=((0, 1, .06), (0, 0, 1))), SHL)
A_2H = dict(hR=(-.16, .66, .2), hL=(.02, .56, .24), wR=((-.42, .86, .3), (0, -.3, 1)))
A_BOW = dict(hR=(-.22, .6, .1), hL=(.24, .68, .2), wL=((.1, .95, .35), (0, .3, -1)))
A_GUN = dict(hR=(-.2, .68, .1), hL=(.0, .78, .2), wR=((.35, .92, .1), (0, -.1, 1)))
A_TOOL = dict(hR=(-.25, .6, .14), hL=(.24, .58, .06), wR=((-.1, .5, .85), (0, 1, -.4)))
A_STAFF = dict(hR=(-.27, .8, .16), hL=(.2, .62, .1), wR=((0, 1, 0), (0, 0, 1)))
A_CARRY = dict(hR=(-.13, .7, .24), hL=(.13, .7, .24), wR=((0, -1, .2), (0, 0, 1)))
A_DUAL = dict(hR=(-.28, .64, .2), wR=((-.1, .8, .6), (0, -.5, .8)), hL=(.28, .64, .2), wL=((.1, .8, .6), (0, -.5, .8)))
def walk(arms, swing=1., **k):
    def f(t):
        s = S2(t); a = {q: ((v[0], v[1] + .012 * cos(4 * pi * t), v[2] - (.09 if q == 'hL' else -.09) * s * swing) if q in ('hR', 'hL') else v) for q, v in arms.items()}; return mrg(step(t, **k), a)
    return f
def die(t0arms):
    a = mrg(FEET, t0arms); b = dict(fR=(-.12, .07, -.05), fL=(.1, .07, .16), hips=(0, -.2, -.06), chest=(-.35, .2, 0), head=(-.3, 0, 0), hR=(-.35, .75, -.05), hL=(.35, .8, .0), wR=((-.7, .2, .6), (0, 1, 0)), cape=.3)
    c = dict(fR=(-.16, .09, .3), fL=(.14, .1, .36), hips=(0, -.5, -.2), hipr=(-1.35, .1, 0), chest=(-.1, .1, .05), head=(.1, .3, 0), hR=(-.42, .1, -.55), hL=(.4, .09, -.6), wR=((-.9, 0, .2), (0, 1, 0)), wL=((.9, 0, .2), (0, 1, 0)), cape=0., kR=(-.4, 1, .3), kL=(.4, 1, .2))
    return keys((0, a, 'l'), (.3, b, 'o'), (.72, c, 'i'), (.8, mrg(c, dict(hips=(0, -.485, -.2))), 'o'), (1, c, 's'))
B = lambda **k: mrg(FEET, dict(cape=.12), k)
def slash(shield=True):
    L = SHL if shield else dict(hL=(.2, .64, .16)); a = B(hR=(-.27, .66, .2), wR=((-.05, .9, .42), (0, -.4, .9)), chest=(.02, 0, 0), **L)
    b = B(hips=(0, -.03, -.05), hR=(-.3, 1.12, -.08), wR=((-.2, .5, -.85), (0, .9, .4)), chest=(-.12, -.6, 0), head=(.05, .5, 0), **mrg(L, dict(hL=(.2, .78, .24))))
    c = B(fR=(-.1, .07, -.16), fL=(.08, .07, .2), hips=(0, -.07, .08), hR=(.12, .62, .4), wR=((.55, -.35, .75), (-.7, .4, .5)), chest=(.25, .55, 0), head=(-.1, -.4, 0), **mrg(L, dict(hL=(.28, .7, .02))))
    return keys((0, a, 'l'), (.34, b, 's'), (.52, c, 'i'), (.66, mrg(c, dict(hR=(.14, .58, .36))), 'o'), (1, a, 's'))
def thrust():
    a = B(**A_SPEAR); b = B(hips=(0, -.05, -.08), hR=(-.3, .78, -.14), wR=((.05, .02, 1), (0, 1, 0)), chest=(.0, -.5, 0), head=(0, .45, 0), **SHL); c = B(fL=(.1, .07, .26), fR=(-.12, .07, -.2), hips=(0, -.08, .1), hR=(-.08, .84, .5), wR=((.02, -.04, 1), (0, 1, 0)), chest=(.16, .45, 0), head=(-.1, -.35, 0), **mrg(SHL, dict(hL=(.26, .72, .12)))); return keys((0, a, 'l'), (.36, b, 's'), (.5, c, 'i'), (.62, c, 'l'), (1, a, 's'))
def heavy():
    a = B(**A_2H); b = B(hips=(0, -.02, -.06), hR=(-.12, 1.2, -.02), hL=(.02, 1.12, .06), wR=((-.15, .55, -.8), (0, .8, .5)), chest=(-.2, -.35, 0), head=(.1, .3, 0)); c = B(fL=(.1, .07, .24), fR=(-.12, .07, -.18), hips=(0, -.12, .1), hR=(-.02, .56, .42), hL=(.08, .5, .36), wR=((.12, -.55, .82), (0, .8, .55)), chest=(.42, .25, 0), head=(-.25, -.2, 0)); return keys((0, a, 'l'), (.38, b, 's'), (.54, c, 'i'), (.68, c, 'l'), (1, a, 's'))
def dual():
    a = B(**A_DUAL); b = B(hips=(0, -.03, -.03), hR=(-.3, 1.14, -.06), wR=((-.2, .5, -.85), (0, .9, .4)), hL=(.3, .7, .24), wL=((.2, .8, .5), (0, -.5, .8)), chest=(-.1, -.5, 0), head=(0, .4, 0)); c = B(fL=(.08, .07, .2), hips=(0, -.08, .08), hR=(.08, .6, .4), wR=((.5, -.4, .75), (-.7, .4, .5)), hL=(.3, 1.14, -.04), wL=((.2, .5, -.85), (0, .9, .4)), chest=(.2, .5, 0), head=(-.1, -.35, 0)); d = B(fL=(.08, .07, .2), hips=(0, -.1, .1), hR=(-.2, .58, .2), wR=((-.2, .4, .8), (0, 1, -.4)), hL=(-.06, .58, .4), wL=((-.5, -.4, .75), (.7, .4, .5)), chest=(.25, -.5, 0), head=(-.1, .35, 0)); return keys((0, a, 'l'), (.24, b, 's'), (.44, c, 'i'), (.64, d, 'i'), (1, a, 's'))
def shoot():
    y = -1.25; a = B(**A_BOW); n = B(fL=(.06, .07, .16), fR=(-.12, .07, -.14), chest=(0, -.9, 0), head=(0, .85, 0), hL=(.06, .92, .42), wL=((0, 1, .0), (0, 0, -1)), hR=(-.0, .86, .28), pR=(-1, .1, -.3)); d = mrg(n, dict(hR=(-.14, .97, -.03), pR=(-1, .15, -.4), chest=(-.03, -1.1, 0), head=(0, 1.05, 0))); r = mrg(d, dict(hR=(-.26, .95, -.16))); return keys((0, a, 'l'), (.22, n, 's'), (.55, d, 's'), (.62, d, 'l'), (.68, r, 'o'), (.8, r, 'l'), (1, a, 's'))
def gun():
    a = B(**A_GUN); d = B(fL=(.08, .07, .18), fR=(-.12, .07, -.14), hips=(0, -.03, 0), chest=(.04, -.55, 0), head=(.08, .5, .12), hR=(-.12, .9, .1), hL=(.0, .92, .38), wR=((0, .03, 1), (0, 1, 0)), pR=(-1, -.2, -.3)); r = mrg(d, dict(hips=(0, -.03, -.05), chest=(-.14, -.6, 0), hR=(-.12, .94, .02), hL=(0, .98, .3), wR=((0, .22, 1), (0, 1, 0)))); l = B(hR=(-.02, .92, .22), hL=(.02, .62, .22), wR=((.05, 1, .05), (0, 0, 1)), chest=(.12, 0, 0), head=(.25, 0, 0)); l2 = mrg(l, dict(hR=(-.02, .74, .24))); return keys((0, a, 'l'), (.14, d, 's'), (.3, d, 'l'), (.34, r, 'o'), (.46, d, 's'), (.6, l, 's'), (.7, l2, 's'), (.8, l, 's'), (1, a, 's'))
def throw():
    a = B(**mrg(A_SWORD)); b = B(hips=(0, -.03, -.08), hR=(-.28, 1.18, -.16), wR=((0, .3, -1), (0, 1, .3)), chest=(-.22, -.7, 0), head=(.1, .6, 0), hL=(.2, .9, .34)); c = B(fL=(.08, .07, .24), hips=(0, -.06, .1), hR=(-.02, .86, .46), wR=((0, -.2, 1), (0, 1, .2)), chest=(.3, .5, 0), head=(-.15, -.4, 0), hL=(.3, .66, -.06)); return keys((0, a, 'l'), (.36, b, 's'), (.5, c, 'i'), (.7, c, 'l'), (1, a, 's'))
def cast():
    a = B(**A_STAFF); b = B(hR=(-.24, 1.12, .2), wR=((0, 1, .1), (0, 0, 1)), hL=(.26, 1.16, .18), chest=(-.12, 0, 0), head=(-.25, 0, 0)); return keys((0, a, 'l'), (.35, b, 's'), (.5, mrg(b, dict(hL=(.2, 1.22, .2))), 's'), (.65, b, 's'), (1, a, 's'))
def flame():
    d = B(fL=(.1, .07, .2), fR=(-.12, .07, -.12), hips=(0, -.04, 0), chest=(.06, -.3, 0), head=(0, .28, 0), hR=(-.12, .72, .12), hL=(.02, .76, .36), wR=((0, .02, 1), (0, 1, 0))); a = B(hR=(-.16, .66, .14), hL=(.02, .68, .32), wR=((.05, .25, 1), (0, 1, 0))); return keys((0, a, 'l'), (.2, d, 's'), (.45, mrg(d, dict(chest=(.06, -.1, 0))), 's'), (.7, mrg(d, dict(chest=(.06, -.45, 0))), 's'), (1, a, 's'))
def chop():
    a = B(fL=(.12, .07, .12), hR=(-.26, .98, .0), hL=(-.12, .86, .12), wR=((-.55, .75, -.35), (.5, .6, .5)), chest=(-.05, -.55, 0), head=(.05, .45, 0)); b = B(fL=(.12, .07, .14), hips=(0, -.06, .05), hR=(.12, .62, .34), hL=(.2, .58, .24), wR=((.55, -.05, .83), (-.5, .8, .3)), chest=(.25, .5, 0), head=(-.05, -.35, 0)); return keys((0, a, 'l'), (.12, a, 'l'), (.4, b, 'i'), (.52, b, 'l'), (1, a, 's'))
def pick():
    a = B(hR=(-.14, 1.16, .02), hL=(.04, 1.06, .1), wR=((-.05, .6, -.8), (0, .8, .6)), chest=(-.18, -.1, 0), head=(.12, 0, 0)); b = B(hips=(0, -.12, .02), hR=(-.05, .5, .38), hL=(.08, .46, .28), wR=((0, -.4, .92), (0, .92, .4)), chest=(.55, .1, 0), head=(-.25, 0, 0)); return keys((0, a, 'l'), (.1, a, 'l'), (.4, b, 'i'), (.52, b, 'l'), (1, a, 's'))
def hoe():
    a = B(hips=(0, -.04, 0), hR=(-.12, .86, .2), hL=(.06, .72, .3), wR=((0, .35, .94), (0, .94, -.35)), chest=(.22, 0, 0), head=(.1, 0, 0)); b = B(hips=(0, -.1, .0), hR=(-.1, .5, .28), hL=(.06, .42, .36), wR=((0, -.5, .86), (0, .86, .5)), chest=(.6, 0, 0), head=(-.1, 0, 0)); c = mrg(b, dict(hR=(-.1, .5, .12), hL=(.06, .42, .2), hips=(0, -.1, -.05))); return keys((0, a, 'l'), (.32, b, 'i'), (.6, c, 's'), (1, a, 's'))
def gather():
    a = B(fL=(.12, .07, .16), fR=(-.1, .07, -.16), hips=(0, -.2, 0), chest=(.45, .2, 0), head=(-.1, 0, 0), hR=(-.12, .5, .4), hL=(.14, .56, .36)); return keys((0, a, 'l'), (.25, mrg(a, dict(hR=(-.05, .62, .44), hL=(.14, .5, .34))), 's'), (.5, mrg(a, dict(hR=(-.12, .4, .22), hL=(.12, .62, .44))), 's'), (.75, mrg(a, dict(hR=(-.16, .55, .42), hL=(.08, .38, .24))), 's'), (1, a, 's'))
def build():
    a = B(fL=(.12, .07, .12), hR=(-.26, .98, .1), wR=((0, .8, -.5), (0, .5, .8)), hL=(.1, .66, .3), chest=(.1, -.2, 0), head=(.1, .1, 0)); b = mrg(a, dict(hR=(-.08, .72, .4), wR=((.1, -.15, 1), (0, 1, .1)), chest=(.28, .15, 0), hips=(0, -.04, .02))); return keys((0, a, 'l'), (.4, b, 'i'), (.5, b, 'l'), (1, a, 's'))
# --- atlı
STIR = dict(fR=(-.25, .56, .1), fL=(.25, .56, .1), kR=(-.7, .2, 1), kL=(.7, .2, 1)); REIN = dict(hL=(.06, .74, .24), pL=(.6, -.6, -.3))
def gallop(arms):
    def f(t):
        def leg(p, front): p = p % 1; s = S2(p); c = cos(p * 2 * pi); return (-.75 * s, (.15 + .95 * max(0, c)) if front else -(.1 + .75 * max(0, c)) * -1.) if front else (-.7 * s, .1 + .9 * max(0, c))
        b = S2(t); l = [leg(t, 1), leg(t + .14, 1), leg(t + .5, 0), leg(t + .62, 0)]; return mrg(STIR, REIN, dict(hbo=(0, .05 + .05 * S2(t, .1), 0), hb=(.09 * S2(t, .3), 0, 0), hn=(.16 * S2(t, .7) + .28, 0, 0), hh=(-.1 * S2(t, .7) - .1, 0, 0), legs=l, tail=(.75 + .2 * b, .1 * b, 0), chest=(.2 - .06 * S2(t, .3), 0, 0), hips=(0, .02 * S2(t, .4), 0), head=(-.12, 0, 0), cape=.75 + .15 * S2(t, .25)), {k: (v[0], v[1] + .015 * S2(t, .3), v[2]) if k in ('hR', 'hL') else v for k, v in arms.items()})
    return f
def rstand(arms):
    def f(t): b = S2(t); return mrg(STIR, REIN, dict(hb=(0, 0, 0), hn=(.05 + .06 * b, .08 * S2(t, .3), 0), hh=(.05 * b, 0, 0), legs=[(0, 0), (0, 0), (0, 0), (-.12, .25)], tail=(.05, .25 * S2(2 * t), 0), chest=(.02 + .015 * b, 0, 0), head=(0, .1 * S2(t, .4), 0), cape=.12), arms)
    return f
BR = lambda **k: mrg(STIR, REIN, dict(hb=(0, 0, 0), hn=(.05, 0, 0), hh=(0, 0, 0), legs=[(0, 0)] * 3 + [(-.12, .25)], tail=(.05, 0, 0), cape=.15), k)
R_SW = dict(hR=(-.3, .7, .18), wR=((-.1, .9, .4), (0, -.4, .9))); R_SP = dict(hR=(-.31, .74, .14), wR=((0, .98, .2), (0, -.2, 1))); R_BW = dict(hR=(-.24, .66, .1), hL=(.24, .76, .26), wL=((.1, .9, .4), (0, .3, -1)))
def rslash():
    a = BR(**R_SW); b = BR(hR=(-.34, 1.2, -.06), wR=((-.3, .6, -.75), (0, .8, .5)), chest=(-.1, -.55, 0), head=(0, .45, 0), hb=(-.1, 0, 0), hbo=(0, .03, -.03), legs=[(-.5, .9), (-.15, .3), (.1, 0), (.1, 0)], hn=(-.05, 0, 0)); c = BR(hR=(-.3, .5, .4), wR=((-.1, -.55, .82), (0, .8, .5)), chest=(.35, .35, -.1), head=(-.15, -.25, 0), hb=(.06, 0, 0), hn=(.2, 0, 0), legs=[(-.1, 0), (0, 0), (0, 0), (0, 0)]); return keys((0, a, 'l'), (.36, b, 's'), (.54, c, 'i'), (.68, c, 'l'), (1, a, 's'))
def rlance():
    a = BR(**R_SP); b = BR(hR=(-.32, .82, -.14), wR=((.03, -.06, 1), (0, 1, 0)), chest=(0, -.4, 0), head=(0, .35, 0), hb=(-.1, 0, 0), legs=[(-.5, .9), (-.15, .3), (.1, 0), (.1, 0)]); c = BR(hR=(-.24, .78, .5), wR=((.03, -.16, 1), (0, 1, 0)), chest=(.32, .3, 0), head=(-.15, -.25, 0), hb=(.06, 0, 0), hbo=(0, 0, .08), hn=(.25, 0, 0)); return keys((0, a, 'l'), (.36, b, 's'), (.52, c, 'i'), (.66, c, 'l'), (1, a, 's'))
def rshoot():
    a = BR(**R_BW); n = BR(chest=(0, -.9, 0), head=(0, .85, 0), hL=(.06, .96, .42), wL=((0, 1, .0), (0, 0, -1)), hR=(0, .9, .26), pR=(-1, .1, -.3)); d = mrg(n, dict(hR=(-.14, 1.0, -.03), chest=(-.05, -1.1, 0), head=(0, 1.05, 0))); r = mrg(d, dict(hR=(-.26, .98, -.16))); return keys((0, a, 'l'), (.22, n, 's'), (.55, d, 's'), (.62, d, 'l'), (.68, r, 'o'), (.8, r, 'l'), (1, a, 's'))
def rdie():
    a = BR(**R_SW); b = BR(hb=(.25, .1, .1), hbo=(0, -.18, 0), legs=[(-.7, 1.5), (-.6, 1.4), (.2, .3), (.3, .3)], hn=(.5, 0, 0), chest=(-.3, 0, .2), hR=(-.4, .9, -.1), hL=(.3, .9, .1), wR=((-.6, .4, .5), (0, 1, 0))); c = BR(hb=(0, .15, 1.45), hbo=(.1, -.55, 0), legs=[(-.5, .5), (-.3, .6), (.3, .3), (.5, .4)], hn=(.35, 0, .1), hh=(.2, 0, 0), chest=(-.2, 0, .1), head=(0, .2, .2), hR=(-.3, .5, .3), hL=(.3, .7, .3), wR=((-.3, 0, .9), (0, 1, 0)), hips=(.02, 0, 0)); return keys((0, a, 'l'), (.32, b, 's'), (.76, c, 'i'), (.86, mrg(c, dict(hbo=(.1, -.52, 0))), 'o'), (1, c, 's'))
# --- makineler: HIPS=gövde, CHEST=kol/koç/namlu, TH_R=ön dingil, TH_L=arka dingil  (pivotlar modele göre)
MACH = dict(ram=dict(piv={CHEST: V(0, 1.05, 0), TH_R: V(0, .2, .55), TH_L: V(0, .2, -.55)}), cat=dict(piv={CHEST: V(0, .62, .28), TH_R: V(0, .22, .5), TH_L: V(0, .22, -.5)}), can=dict(piv={CHEST: V(0, .46, .1), TH_R: V(0, .34, .08), TH_L: V(0, .34, .08)}))
def mach(kind, clip, n):
    out = np.zeros((n, NB, 3, 4)); out[:, :, :, :3] = np.eye(3); pv = MACH[kind]['piv']
    def rot(f, b, R, T=V(0, 0, 0)): out[f, b, :, :3] = R; out[f, b, :, 3] = pv[b] - R @ pv[b] + T
    for f in range(n):
        t = f / n if clip == 'roll' else f / (n - 1)
        if clip == 'roll':
            for b in (TH_R, TH_L): rot(f, b, rx(t * 2 * pi / (8 if kind == 'can' else 4) * 1.))
            out[f, HIPS, 1, 3] = .008 * S2(t * 2); out[f, CHEST, 1, 3] = .008 * S2(t * 2)
            if kind == 'ram': rot(f, CHEST, rx(.05 * S2(t)))
        elif clip == 'fire':
            if kind == 'ram': a = keys((0, dict(z=0.), 'l'), (.4, dict(z=-.42), 's'), (.52, dict(z=.45), 'h'), (.62, dict(z=.3), 'o'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(-a * .9))
            elif kind == 'cat': a = keys((0, dict(z=0.), 'l'), (.3, dict(z=-.06), 's'), (.42, dict(z=1.75), 'i'), (.5, dict(z=1.62), 'o'), (.58, dict(z=1.7), 's'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(a)); out[f, HIPS, 1, 3] = .03 * max(0, sin((t - .4) * 18)) * (.4 < t < .57)
            else:
                z = keys((0, dict(z=0.), 'l'), (.3, dict(z=0.), 's'), (.36, dict(z=-.3), 'o'), (.5, dict(z=-.3), 'l'), (1, dict(z=0.), 's'))(t)['z']
                for b in range(NB): out[f, b, 2, 3] = z
                for b in (TH_R, TH_L): rot(f, b, rx(z / .34), V(0, 0, z))
                rot(f, CHEST, rx(-.12 * (z / -.3) * max(0, 1 - (t - .3) * 3)), V(0, 0, z))
    return out
# --- dört ayaklı hayvan (koyun, geyik): HREST ölçekli
def quad(clip, n):
    out = []
    for f in range(n):
        t = f / n if clip != 'die' else f / (n - 1); b = S2(t)
        if clip == 'idle': g = min(1., max(0., 1.6 * sin(t * pi) - .2)); p = dict(hb=(0, 0, 0), hn=(1.05 * g, .12 * S2(t, .2) * (1 - g), 0), hh=(.25 * g + .06 * S2(3 * t) * g, 0, 0), tail=(.1, .3 * S2(3 * t), 0))
        elif clip == 'walk': p = dict(hb=(0, .02 * b, 0), hbo=(0, .012 * S2(2 * t), 0), hn=(.1 + .06 * S2(2 * t), 0, 0), legs=[(-.45 * S2(t), .35 * max(0, cos(2 * pi * t))), (-.45 * S2(t, .5), .35 * max(0, -cos(2 * pi * t))), (-.42 * S2(t, .5), .35 * max(0, -cos(2 * pi * t))), (-.42 * S2(t), .35 * max(0, cos(2 * pi * t)))], tail=(.15, .2 * b, 0))
        else: p = keys((0, dict(hb=(0, 0, 0), hbo=(0, 0, 0), hn=(0, 0, 0), legs=[(0, 0)] * 4), 'l'), (.7, dict(hb=(0, 0, 1.45), hbo=(0, -.55, 0), hn=(.3, 0, .1), legs=[(-.3, .3), (-.1, .4), (.3, .3), (.1, .2)]), 'i'), (1, dict(hb=(0, 0, 1.45), hbo=(0, -.55, 0), hn=(.35, 0, .1), legs=[(-.3, .3), (-.1, .4), (.3, .3), (.1, .2)]), 's'))(t)
        out.append(solve(p, True))
    return np.array(out)
CL = {}
def reg(n, fr, f, loop=False, mounted=False): CL[n] = (np.array([solve(f(i / fr if loop else i / (fr - 1)), mounted) for i in range(fr)]), loop)
def allclips():
    if CL: return CL
    for n, a in dict(sword=A_SWORD, spear=A_SPEAR, two=A_2H, bow=A_BOW, gun=A_GUN, tool=A_TOOL, staff=A_STAFF, dual=A_DUAL).items(): reg('i_' + n, 20, idle(a), True); reg('w_' + n, 16, walk(a, .5 if n in ('two', 'gun', 'staff') else 1.), True)
    reg('w_carry', 16, walk(A_CARRY, .1), True)
    for n, f, k in (('slash', slash(), 18), ('thrust', thrust(), 18), ('heavy', heavy(), 20), ('dual', dual(), 20), ('shoot', shoot(), 24), ('gun', gun(), 30), ('throw', throw(), 18), ('cast', cast(), 20), ('flame', flame(), 20), ('chop', chop(), 20), ('pick', pick(), 20), ('hoe', hoe(), 22), ('gather', gather(), 20), ('build', build(), 16), ('die', die(A_SWORD), 18)): reg(n, k, f)
    for n, a in dict(sword=R_SW, spear=R_SP, bow=R_BW).items(): reg('ri_' + n, 20, rstand(a), True, True); reg('rw_' + n, 14, gallop(a), True, True)
    for n, f, k in (('rslash', rslash(), 18), ('rthrust', rlance(), 18), ('rshoot', rshoot(), 24), ('rdie', rdie(), 20)): reg(n, k, f, False, True)
    for k in ('ram', 'cat', 'can'): CL[k + '_roll'] = (mach(k, 'roll', 12), True); CL[k + '_fire'] = (mach(k, 'fire', 24), False)
    for c, n in (('idle', 40), ('walk', 16), ('die', 14)): CL['q_' + c] = (quad(c, n), c != 'die')
    return CL
def skin(d, Mx):
    """önizleme için modeli poza oturt"""
    P, N, B = d['P'], d['N'], d['B']; a = B[:, 0].astype(int); b = B[:, 1].astype(int); w = B[:, 2][:, None]; f = lambda i, X, h: np.einsum('nij,nj->ni', Mx[i][:, :, :3], X) + (Mx[i][:, :, 3] if h else 0); d = dict(d); d['P'] = f(a, P, 1) * w + f(b, P, 1) * (1 - w); n = f(a, N, 0) * w + f(b, N, 0) * (1 - w); d['N'] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9); return d
if __name__ == '__main__':
    import time; t = time.time(); c = allclips(); print(len(c), sum(len(v[0]) for v in c.values()), time.time() - t)
