"""Yeni dört medeniyetin mimari takımları: Selçuklu, Moğol, Çin (Ming), Babür"""
from halls import *
from halls import Gok, Jap, Kit
TQ, TQ2 = '3fb8b4', '2a8f98'; LK, YEL, GRN = 'c0301e', 'eeb02c', '3f9468'
def prism(m, r, y0, y1, n=8, mat=K.ASHLAR, tint=1., r2=None, rot=.5, cap=None, capt=None, **k):
    """düz yüzlü çokgen gövde"""
    r2 = r if r2 is None else r2; A = [(i + rot) / n * 2 * pi for i in range(n + 1)]
    for a, b in zip(A, A[1:]): c = (a + b) / 2; m.quad((math.sin(a) * r2, y1, math.cos(a) * r2), (math.sin(b) * r2, y1, math.cos(b) * r2), (math.sin(b) * r, y0, math.cos(b) * r), (math.sin(a) * r, y0, math.cos(a) * r), mat, tint=tint, out=(math.sin(c), (r - r2) / max(.01, y1 - y0), math.cos(c)), **k)
    if cap is not None: m.lathe([(r2, y1), (0, y1 + .002)], n, cap, capt if capt is not None else tint, rot=rot / n)
def oroof(m, R, r, h, y, n=8, up=.0, mat=K.SIRLI, tint=1., curve=.5, eave=K.BEAM, eavet=.8, ridget=None, rot=.5, thick=.05, rr=.028):
    """çokgen, kalkık saçaklı çatı"""
    A = [(i + rot) / n * 2 * pi for i in range(n + 1)]; nv = 4 if curve else 1; nu = 4 if up else 1
    def pt(a, b, u, v): p = np.outer(1 - u, [math.sin(a), 0, math.cos(a)]) + np.outer(u, [math.sin(b), 0, math.cos(b)]); q = p * (r + (R - r) * v)[:, None]; q[:, 1] = y + h * (1 - v) ** (1 + curve) + up * np.abs(2 * u - 1) ** 3 * v ** 3; return q
    for a, b in zip(A, A[1:]):
        c = (a + b) / 2; w = 2 * R * math.sin(pi / n); f = lambda u, v, a=a, b=b: pt(a, b, u, v); m.grid(f, nu, nv, mat, uvs=(w, math.hypot(R - r, h)), tint=tint, out=(math.sin(c) * .3, 1, math.cos(c) * .3))
        un = np.linspace(0, 1, nu + 1); t = f(un, np.ones(nu + 1)); q = t - (0, thick, 0); i2 = f(un, np.full(nu + 1, .7)); i2[:, 1] = q[:, 1] - .01; j = np.arange(nu); mm = nu + 1; F = np.concatenate([np.stack([j, j + 1, j + mm + 1], 1), np.stack([j, j + mm + 1, j + mm], 1)]); cc = np.linspace(0, w, mm)
        m.add(np.concatenate([t, q]), np.tile((math.sin(c), 0, math.cos(c)), (2 * mm, 1)), np.concatenate([np.c_[np.zeros(mm), cc], np.c_[np.full(mm, thick), cc]]), F, eave, tint=eavet); m.add(np.concatenate([q, i2]), np.tile((0, -1., 0), (2 * mm, 1)), np.concatenate([np.c_[np.zeros(mm), cc], np.c_[np.full(mm, .3), cc]]), F, eave, tint=col(eavet) * .65)
        if ridget is not None: v = np.linspace(0, 1, nv + 1); p = f(np.zeros(nv + 1), v) + (0, .012, 0); [m.rod(x, z, rr, mat, ridget, seg=5) for x, z in zip(p, p[1:])]
class Sel(Kit):
    id = 'sel'; stone = K.ASHLAR; st = 'ecd8b0'; roofm = K.SIRLI; rooft = TQ; tt = 'a87848'; kerp = 'ecd2a4'
    def win(s, m, x, y, z, ry, w=.22, h=.42, **k): m.opening(w, h, x, y, z, ry, 'point', s.stone, 'f6ecd4', TQ, .05, .045)
    def dr(s, m, x, z, ry=0, w=.48, h=.82, y=0):
        with m.at(x, y, z, ry): m.box(w * 1.95, h * 1.42, .1, 0, 0, .03, K.TASOYMA, 1.12, bev=.015); m.box(w * 2.05, .06, .15, 0, h * 1.42, .04, s.stone, 'f6ecd4', bev=.01); m.door(w, h, 0, 0, .085, 0, 'point', s.stone, 'f6ecd4', TQ, .07, .05, wood='8a5a34')
    def finial(s, m, x, y, z, k=1.):
        with m.at(x, y, z, sc=k): m.cyl(.018, .3, seg=6, mat=K.GOLD); m.ball(.055, 0, .05, 0, 8, 6, K.GOLD); m.ball(.038, 0, .15, 0, 8, 6, K.GOLD); m.ball(.022, 0, .3, 0, 6, 5, K.GOLD, sy=1.8)
    def dome(s, m, r, x, y, z, drum=.22, alem=1., n=8, h=.85, win=True, tint=TQ):
        with m.at(x, y, z):
            prism(m, r * 1.05, 0, drum, 8, s.stone, s.st); prism(m, r * 1.09, drum - .02, drum + .05, 8, s.stone, 'f6ecd4', cap=s.stone); m.lathe([(r * .985, drum + .05), (r * .985, drum + .16)], 20, K.TURKUAZ, 1.05); m.dome(r * 1.02, r * h, 0, drum + .15, 0, 20, 7, K.SIRLI, tint, point=.25)
            if win and r > .45: [m.opening(.12, drum * .8, math.sin(a) * r * .975, .03, math.cos(a) * r * .975, a, 'point', s.stone, 'f6ecd4', None, .03, .03, sill=False, n=4) for a in (0, pi / 4, pi / 2, -pi / 4, 3 * pi / 4)]
            if alem: s.finial(m, 0, drum + .14 + r * h, 0, alem)
    def cap(s, m, r, h, y, n=16, tint=TQ, alem=.8, flute=True):
        """külah: dilimli çini kaplı sivri külah"""
        m.lathe([(r * 1.1, y - .05), (r * 1.12, y)], n, s.stone, 'f6ecd4', sharp=True); m.lathe([(r * 1.1, y), (r * .02, y + h)], n, K.SIRLI, tint)
        if flute and m.q > .5: [m.rod((math.sin(a) * r * 1.09, y + .01, math.cos(a) * r * 1.09), (0, y + h, 0), .022, K.SIRLI, col(tint) * 1.25, .006, 4, cap=False) for a in np.linspace(0, 2 * pi, n + 1)[:-1]]
        s.finial(m, 0, y + h - .04, 0, alem) if alem else None
    def kumbet(s, m, r, h, x, z, y=0, cone=1.35, tint=TQ):
        with m.at(x, y, z):
            prism(m, r * 1.2, 0, .16, 8, s.stone, 'd8c498', cap=s.stone); prism(m, r, .14, h, 8, s.stone, s.st); prism(m, r * 1.03, h * .74, h * .92, 8, K.TASOYMA, 1.12); prism(m, r * 1.08, h * .92, h, 8, s.stone, 'f6ecd4'); [m.opening(r * .4, h * .42, math.sin(a) * r * .925, h * .22, math.cos(a) * r * .925, a, 'point', s.stone, 'f6ecd4', TQ, .04, .04, n=6) for a in (0, pi / 4, pi / 2, -pi / 4)]; s.cap(m, r, r * 1.3 * cone, h, 16, tint)
    def portal(s, m, w, h, x, y, z, ry=0, dep=.4, door=True):
        """taç kapı: taş oymalı çerçeve, mukarnaslı derin niş"""
        with m.at(x, y, z, ry):
            iw, ih = w * .5, h * .74; m.box(w * .98, h, dep * .5, 0, 0, dep * .25, s.stone, s.st, bev=.01); i = m.archpts(iw, ih, 'point', 10); o = [(-w / 2, 0)] + [(-w / 2 + w * j / 10, h) for j in range(11)] + [(w / 2, 0)]
            with m.at(0, 0, dep * .5): m.ribbon(i, o, dep * .5, K.TASOYMA, 1.18); m.ribbon(m.archpts(iw, ih, 'point', 10, .0), m.archpts(iw, ih, 'point', 10, .06), dep * .5 + .03, s.stone, 'f8f0dc', TQ); m.plate(i, .01, K.TASOYMA, .85)
            for r_ in range(3): [m.ball(.055 - .008 * r_, X * iw * (.36 - .1 * r_), ih * (.66 + .1 * r_), dep * .56, 6, 5, s.stone, 'e8d8b4', sy=1.3) for X in np.linspace(-1, 1, 5 - r_)] if m.q > .5 else None
            m.box(w * 1.06, .1, dep + .12, 0, h, .02, s.stone, 'f6ecd4', bev=.02); m.box(w * .86, h * .11, .03, 0, h * .83, dep, K.TURKUAZ, 1.1, bev=0); [m.lathe_ for _ in ()]; [m.cyl(.04, h * .8, X * w * .47, 0, dep + .02, 8, s.stone, 'f6ecd4') for X in (-1, 1)]
            if door: m.plate(m.archpts(iw * .72, ih * .62, 'point', 8), .03, K.PLANK, '7a4a2c') if False else m.door(iw * .78, ih * .66, 0, 0, dep * .52, 0, 'point', s.stone, 'f6ecd4', None, .06, .05, wood='8a5230')
    def parapet(s, m, w, d, y, h=.16, mat=None, tint=None):
        mat = s.stone if mat is None else mat; tint = s.st if tint is None else tint
        for A, L, D in ((0, w, d), (pi / 2, d, w), (pi, w, d), (-pi / 2, d, w)):
            with m.at(0, y, 0, A): m.box(L, h, .1, 0, 0, D / 2 - .05, mat, tint, bev=.015)
    def roof(s, m, w, d, h, x, y, z, axis='x'):
        big = w >= d; m.hip(w + .32, d + .32, h * .8, abs(w - d) * .9, x, y, z, K.SIRLI, TQ, .06, eave=K.BEAM, eavet=s.tt, axis='x' if big else 'z', ridged=K.SIRLI, ridget=TQ2)
    def hall(s, m, w, h, d, rh=.6, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, mud=False, flat=False):
        ma, ti = (K.STRAWWALL, s.kerp) if mud else (s.stone, s.st)
        with m.at(x, y, z):
            m.box(w + .14, .2, d + .14, mat=s.stone, tint='d6c090'); m.box(w, h, d, y=.1, mat=ma, tint=ti, toptint='d8c294', top=K.STRAWWALL)
            if not mud: m.box(w + .02, .17, d + .02, 0, h * .8, 0, K.TASOYMA, 1.15, bev=0); m.box(w + .1, .06, d + .1, 0, h * .8 + .17, 0, s.stone, 'f6ecd4', bev=.01)
            s.parapet(m, w + (0 if mud else .06), d + (0 if mud else .06), h + .1, .15, ma, ti)
            if mud: # hatıllar ve uçları görünen kirişler
                m.box(w + .03, .06, d + .03, 0, h * .55, 0, K.BEAM, s.tt, bev=0); [m.rod((X, h - .02, d / 2 - .1), (X, h - .02, d / 2 + .16), .035, K.BEAM, s.tt, seg=6) for X in np.linspace(-w / 2 + .15, w / 2 - .15, max(3, round(w / .32)))]; [m.rod((w / 2 - .1, h - .02, Z), (w / 2 + .16, h - .02, Z), .035, K.BEAM, s.tt, seg=6) for Z in np.linspace(-d / 2 + .15, d / 2 - .15, max(3, round(d / .32)))]
            if wins:
                n = max(2, round(w / .8)); [s.win(m, (-.5 + (i + .5) / n) * w, h * .3, d / 2, 0) for i in range(n) if door is None or abs((-.5 + (i + .5) / n) * w - door) > .62]; n = max(1, round(d / .85)); [s.win(m, w / 2, h * .3, (-.5 + (i + .5) / n) * d, pi / 2) for i in range(n)]
            if door is not None: s.dr(m, door, d / 2, y=.1, h=min(.82, h * .56))
            if dome: s.dome(m, dome, 0, h + .08, 0)
            elif not flat and rh: s.dome(m, min(w, d) * .27, -w * .16, h + .06, -d * .05, .1, .6, win=False)
    def shed(s, m, w, d, h, rh, x=0, z=0, back=True):
        """ahşap direkli düz çardak, dokuma örtü"""
        with m.at(x, 0, z):
            for X in np.linspace(-w / 2 + .1, w / 2 - .1, 3 if w > 1.8 else 2):
                for Z in (-d / 2 + .1, d / 2 - .1): m.cyl(.055, h, X, 0, Z, 8, K.CARVED, 1.05); m.box(.2, .1, .2, X, 0, Z, s.stone, s.st); m.box(.26, .07, .12, X, h - .08, Z, K.CARVED, 1.1, bev=.02)
            if back: m.box(w, h * .92, .1, 0, 0, -d / 2 + .06, K.STRAWWALL, s.kerp)
            m.box(w + .16, .1, d + .16, 0, h, 0, K.BEAM, s.tt, top=K.STRAWWALL, toptint='d8c294'); n = max(4, round(w / .3)); [m.rod((X, h + .02, d / 2), (X, h + .02, d / 2 + .2), .032, K.BEAM, s.tt, seg=6) for X in np.linspace(-w / 2 + .1, w / 2 - .1, n)]; m.box(w * .4, .02, d * .5, -w * .12, h + .1, 0, K.KILIM, 1., bev=0)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=8):
        with m.at(x, y, z):
            prism(m, r * 1.22, 0, .3, 8, s.stone, 'd8c498', r * 1.12); prism(m, r * 1.02, .28, h, 8, s.stone, s.st, r * .96); prism(m, r * 1.03, h * .62, h * .74, 8, K.TURKUAZ, 1.05); prism(m, r * .98, h - .14, h + .02, 8, K.TASOYMA, 1.15, r * 1.16); prism(m, r * 1.16, h + .02, h + .1, 8, s.stone, 'f6ecd4', cap=s.stone); [m.opening(.11, .34, math.sin(a) * r * .92, h * .38, math.cos(a) * r * .92, a, 'point', s.stone, 'f6ecd4', TQ, .035, .04, sill=False, n=6) for a in (0, pi / 2)]
            if top:
                [m.box(r * .42, .24, .09, math.sin(a) * r * 1.05, h + .08, math.cos(a) * r * 1.05, s.stone, s.st, ry=a, bev=.02) for a in np.arange(8) * pi / 4]
                if cone:
                    with m.at(0, h, 0): prism(m, r * .84, .06, .44, 8, s.stone, s.st); s.cap(m, r * .84, r * 1.7 * cone, .44, 14)
    def minaret(s, m, x, z, h, r=.15, bal=1, y=0):
        """tuğla gövdeli, firuze kuşaklı"""
        with m.at(x, y, z):
            m.box(r * 3, h * .2, r * 3, mat=s.stone, tint=s.st); m.box(r * 3.1, .05, r * 3.1, 0, h * .2, 0, s.stone, 'f6ecd4', bev=.01); prism(m, r * 1.45, h * .2, h * .27, 8, s.stone, s.st, r * 1.1); m.lathe([(r, h * .27), (r * .9, h * .78)], 14, K.BRICK, 'f0c8a0')
            for a in np.arange(8) / 8 * 2 * pi: m.rod((math.sin(a) * r, h * .27, math.cos(a) * r), (math.sin(a) * r * .9, h * .72, math.cos(a) * r * .9), r * .2, K.BRICK, 'f4d0a8', r * .18, 6, cap=False)
            for f in (.34, .5, .66): m.lathe([(r * 1.16, h * f), (r * 1.15, h * f + .1)], 14, K.TURKUAZ, 1.1)
            yb = h * .76; m.lathe([(r * .95, yb - .16), (r * 1.7, yb), (r * 1.7, yb + .13), (r * 1.55, yb + .13), (r * 1.55, yb + .02), (r * .9, yb + .02)], 12, K.TASOYMA, 1.15, sharp=True); m.lathe([(r * .82, h * .76), (r * .8, h * .88)], 12, K.BRICK, 'f0c8a0'); m.lathe([(r * .86, h * .85), (r * .86, h * .88)], 12, K.TURKUAZ, 1.1)
            with m.at(0, 0, 0): s.cap(m, r * .84, h * .17, h * .885, 10, TQ, .7, False)
    def wallseg(s, m, L=1., h=1.25, t=.42):
        m.box(L, h, t, mat=s.stone, tint=s.st, bev=0); m.box(L, .18, t + .12, mat=s.stone, tint='d6c090', bev=0); m.box(L, .13, t + .03, 0, h - .24, 0, K.TASOYMA, 1.15, bev=0); m.box(L, .06, t + .1, 0, h - .05, 0, s.stone, 'f6ecd4', bev=0); n = max(1, round(L / .33)); st = L / n
        for Z in (t / 2 - .05, -t / 2 + .05):
            for i in range(n):
                X = -L / 2 + st * (i + .5)
                with m.at(X, h, Z - .05): m.plate([(-st * .3, 0), (-st * .3, .17), (0, .3), (st * .3, .17), (st * .3, 0)], .1, s.stone, s.st, back=True)
    def yard(s, m, x0, z0, x1, z1): a = math.atan2(-(z1 - z0), x1 - x0); L = math.hypot(x1 - x0, z1 - z0); m.box(L, .34, .15, (x0 + x1) / 2, 0, (z0 + z1) / 2, K.STRAWWALL, s.kerp, ry=a, bev=.02); m.box(L, .06, .2, (x0 + x1) / 2, .33, (z0 + z1) / 2, s.stone, s.st, ry=a, bev=.02)
class Mog(Gok):
    id = 'mog'; st = 'd8d2c6'; tt = 'a03a24'; blue = 'f0b03c'; red = LK
    def dr(s, m, x, z, ry=0, w=.5, h=.8, y=0): m.door(w, h, x, y, z, ry, 'flat', K.BOYALI, 1.1, None, .08, .09, wood='c23c22', iron=False)
    def win(s, m, x, y, z, ry, w=.26, h=.32, **k): m.opening(w, h, x, y, z, ry, 'flat', K.FLAT, 'a03020', None, .045, .05, fill=K.LAKE, fillt=1.1)
    def tug(s, m, x, z, h=2., y=0, n=3, team=1):
        """ak tuğ: at kuyruklarından üç katlı sancak"""
        with m.at(x, y, z):
            m.cyl(.03, h, seg=6, tint='6b3a22', cap=False); m.cone(.045, .22, 0, h, 0, 6, K.STEEL, 1.1); m.lathe([(.02, h - .02), (.15, h - .05), (.16, h - .09), (.02, h - .1)], 12, K.GOLD)
            for i in range(n): yy = h - .1 - i * .3; R = .15 - .015 * i; T = team and i == n - 1; m.lathe([(R * .55, yy - .34), (R * .95, yy - .26), (R * 1.05, yy - .12), (R * .6, yy)], 10, K.HAIR, 1.1 if T else (3.1, 3., 2.9), team=1 if T else 0, fl=2)
    def yurt(s, m, r, x=0, z=0, h=None, top=1., tint='fffaf0', band=True, y=0, door=0., crown=True, blue=False, stripes=True, cart=False):
        """ak keçe ger: aplike kuşaklar; blue=True altın otağ"""
        h = h or r * .72; H = r * .6 * top; t = np.linspace(0, 1, 7); rt = s.blue if blue else tint; f = lambda q: (r * 1.05 * (1 - q) ** .85 + .17 * r * q, h + H * q ** .9)
        with m.at(x, y, z):
            m.lathe([(r * 1.05, 0), (r * 1.05, .1)], 20, K.FLAT, s.tt); m.lathe([(r, .05), (r * 1.015, h * .5), (r, h)], 24, K.FELT, tint); m.lathe([(r * 1.024, h * .52), (r * 1.024, h * .98)], 24, K.KECENAK, 1.15) if band else None; m.lathe([(r * 1.02, .1), (r * 1.024, .16)], 24, K.FLAT, 'c84428')
            m.lathe([(r * 1.07, h - .06), (r * 1.08, h)] + [f(q) for q in t[1:]], 24, K.KUMAS if blue else K.FELT, rt); a, b = f(.02), f(.16); m.lathe([(a[0] + .012, a[1] + .012), (b[0] + .012, b[1] + .014)], 24, K.KECENAK if not blue else K.FLAT, 1.1 if not blue else 'b83020')
            c = 'c03a22' if not blue else 'b83020'; Q = np.linspace(.16, 1, 5)
            if stripes:
                for i in range(8): A = i / 8 * 2 * pi + .39; p = [(f(q)[0] + .012, f(q)[1] + .012) for q in Q]; [m.rod((math.sin(A) * r0, y0, math.cos(A) * r0), (math.sin(A) * r1, y1, math.cos(A) * r1), .02, K.FLAT, c, seg=4, cap=False) for (r0, y0), (r1, y1) in zip(p, p[1:])]
            a, b = f(.62), f(1.); m.lathe([(a[0] + .014, a[1] + .014), (b[0] + .012, b[1] + .014)], 24, K.KECENAK if not blue else K.KUMAS, 1.1 if not blue else 'c84028')
            if crown: Y = h + H; m.lathe([(r * .2, Y - .02), (r * .21, Y + .06), (r * .15, Y + .1), (0, Y + .1)], 12, K.FLAT, 'b83020', sharp=True); [m.rod((math.sin(A) * r * .17, Y + .1, math.cos(A) * r * .17), (-math.sin(A) * r * .17, Y + .1, -math.cos(A) * r * .17), .016, K.GOLD, 1., seg=4) for A in (0, pi / 2)]; (m.ball(.09, 0, Y + .2, 0, 10, 8, K.GOLD, sy=1.3) if blue else None)
            if door is not None:
                with m.at(0, 0, 0, door): s.dr(m, 0, r * .985, 0, r * .42, h * .82); m.quad((-r * .3, h * 1.04, r * 1.06), (r * .3, h * 1.04, r * 1.06), (r * .36, h * .98, r * 1.42), (-r * .36, h * .98, r * 1.42), K.KECENAK if not blue else K.KUMAS, tint=1.1 if not blue else 'd04a2c', out=(0, 1, .1)); [m.rod((X * r * .34, 0, r * 1.4), (X * r * .35, h * .98, r * 1.41), .022, K.FLAT, 'c23c22', seg=5) for X in (-1, 1)]
    def roof(s, m, w, d, h, x, y, z, axis='x', tint=GRN):
        big = w >= d; m.hip(w + .6, d + .6, h * 1.15, abs(w - d) * .85 + min(w, d) * .3, x, y, z, K.SIRLI, tint, .07, curve=.5, up=.16, eave=K.FLAT, eavet='a83222', axis='x' if big else 'z', ridged=K.SIRLI, ridget=YEL, rr=.045)
    def hall(s, m, w, h, d, rh=.7, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True):
        """Karakurum köşkü: taş taban, kırmızı direkler, sırlı çatı"""
        with m.at(x, y, z):
            m.box(w + .3, .24, d + .3, mat=s.stone, tint=s.st, taper=.04); b = .24; m.box(w, h, d, y=b, mat=K.PLASTER, tint='f6e4c4', bev=0); m.box(w + .03, .16, d + .03, 0, b + h - .16, 0, K.BOYALI, 1.1, bev=0); m.box(w + .03, .2, d + .03, 0, b, 0, K.BRICK, 1.05, bev=0)
            for A, L, D in ((0, w, d), (pi / 2, d, w)):
                with m.at(0, b, 0, A):
                    n = max(2, round(L / .75)); [m.cyl(.06, h, -L / 2 + L * i / n, 0, D / 2 + .03, 8, K.FLAT, LK) for i in range(n + 1)]
                    if wins: [s.win(m, -L / 2 + L * (i + .5) / n, h * .32, D / 2 + .005, 0, L / n * .5, h * .4) for i in range(n) if A or door is None or abs(-L / 2 + L * (i + .5) / n - door) > .4]
            s.roof(m, w, d, rh, 0, b + h, 0); s.dr(m, door, d / 2 + .02, y=b, h=min(.8, h * .8)) if door is not None else None
    def shed(s, m, w, d, h, rh, x=0, z=0, back=True):
        """keçe örtülü çardak"""
        with m.at(x, 0, z):
            for X in np.linspace(-w / 2 + .1, w / 2 - .1, 3 if w > 1.8 else 2):
                for Z in (-d / 2 + .1, d / 2 - .1): m.cyl(.05, h, X, 0, Z, 8, K.FLAT, 'b43a24')
            if back: m.box(w - .1, h * .75, .05, 0, h * .2, -d / 2 + .1, K.KECENAK, 1.1, bev=0)
            m.hip(w + .34, d + .34, rh * 1.05, abs(w - d) + .2, 0, h, 0, K.FELT, 'fffaf0', .05, curve=.5, eave=K.KECENAK, eavet=1.1, axis='x' if w >= d else 'z', ridged=K.FLAT, ridget='c03a22', rr=.022); [m.rod((sx * (w / 2 + .15), h + .02, sz * (d / 2 + .15)), (sx * (w / 2 + .42), 0, sz * (d / 2 + .36)), .01, K.LEATHER, 1., seg=4) for sx in (-1, 1) for sz in (-1, 1)]
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        w = r * 1.7
        with m.at(x, y, z):
            m.box(w * 1.36, h * .36, w * 1.36, mat=K.STRAWWALL, tint='e8d0a8', taper=w * .1); m.box(w * 1.2, .1, w * 1.2, 0, h * .36 - .02, 0, K.BEAM, '8a5a3a'); q = w * .46; b = h * .36
            for X in (-q, q):
                for Z in (-q, q): m.cyl(.06, h - b, X, b, Z, 8, K.FLAT, 'b43a24')
            for a_, c_ in (((-q, q), (q, q)), ((q, q), (q, -q))): m.rod((a_[0], b, a_[1]), (c_[0], h - .1, c_[1]), .028, K.BEAM, s.tt); m.rod((c_[0], b, c_[1]), (a_[0], h - .1, a_[1]), .028, K.BEAM, s.tt)
            m.box(w * 1.5, .1, w * 1.5, 0, h, 0, K.PLANK, 1.05)
            if top:
                e = w * .72; [(m.box(e * 2, .32, .06, 0, h + .08, e, K.KECENAK, 1.15, bev=0) if A is None else None) for A in ()]
                for A in range(4):
                    with m.at(0, h + .08, 0, A * pi / 2): m.box(e * 2, .3, .05, 0, 0, e, K.PLANK, 1., bev=0); m.box(e * 1.96, .24, .02, 0, .03, e + .03, K.KECENAK, 1.15, bev=0)
                if cone: s.yurt(m, w * .56, 0, 0, .55, 1.3 * cone, y=h + .1, door=None, band=False)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h * .82, t + .1, mat=K.STRAWWALL, tint='ecd4ac', bev=0); m.box(L, .2, t + .22, mat=s.stone, tint=s.st, bev=0); m.box(L, .07, t + .2, 0, h * .82, 0, K.BEAM, '8a5a3a', bev=0); s.palis(m, -L / 2 + .083, t / 2 - .04, L / 2 - .083, t / 2 - .04, h * 1.2, .167, 'c89a70'); m.box(L, .06, .1, 0, h * 1.03, t / 2 - .04, K.FLAT, 'b43a24', bev=0)
    def yard(s, m, x0, z0, x1, z1):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / .5)); 
        for i in range(n + 1): f = i / n; m.box(.07, .52, .07, x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f, K.FLAT, 'b43a24')
        for i in range(n): f, g = i / n, (i + 1) / n; p = lambda q, y: (x0 + (x1 - x0) * q, y, z0 + (z1 - z0) * q); m.rod(p(f, .08), p(g, .44), .02, K.BEAM, 1.1, seg=4); m.rod(p(f, .44), p(g, .08), .02, K.BEAM, 1.1, seg=4)
class Cin(Jap):
    id = 'cin'; stone = K.ASHLAR; st = 'b9bdba'; roofm = K.SIRLI; rooft = '6f8088'; tt = '7a2418'; red = LK; gold = YEL; ridge_ = '8fa0a6'
    def tone(s, k): q = type(s)(); q.rooft, q.ridge_ = {'y': (YEL, 'ffd060'), 'g': (GRN, YEL), 'b': ('2f62b8', '6f9ae0'), 'k': ('6f8088', '8fa0a6')}[k]; return q
    def win(s, m, x, y, z, ry, w=.34, h=.34, **k): m.opening(w, h, x, y, z, ry, 'flat', K.FLAT, '8f2418', None, .035, .04, fill=K.LAKE, fillt=1.15, sill=False)
    def dr(s, m, x, z, ry=0, w=.6, h=.8, y=0):
        with m.at(x, y, z, ry): m.plate([(-w / 2, 0), (-w / 2, h), (w / 2, h), (w / 2, 0)], .03, K.FLAT, 'b82a1a'); [m.ball(.018, X, Y, .035, 5, 4, K.GOLD) for X in (-w * .36, -w * .2, w * .2, w * .36) for Y in np.linspace(.16, h - .12, 5)] if m.q > .5 else None; m.box(.015, h, .02, 0, 0, .03, K.FLAT, '4a120c', bev=0); [m.box(.08, h + .07, .1, X, 0, .03, K.FLAT, '7a1c12') for X in (-w / 2 - .02, w / 2 + .02)]; m.box(w + .3, .12, .13, 0, h, .03, K.BOYALI, 1.1); m.box(w + .16, .08, .3, 0, -.04, .16, K.MARBLE, 1.)
    def roof(s, m, w, d, h, x, y, z, axis='x', over=.42, ridge=None, up=.26, orn=True, cut=1., tint=None):
        big = w >= d; r = (abs(w - d) + min(w, d) * .3) if ridge is None else ridge; t = tint if tint is not None else s.rooft; m.hip(w + over * 2, d + over * 2, h, r, x, y, z, K.SIRLI, t, .07, curve=.6, up=up, eave=K.FLAT, eavet='2f7a5c', axis='x' if big else 'z', cut=cut, ridged=K.SIRLI, ridget=s.ridge_, rr=.042)
        if orn and cut == 1.: # kement uçlarında ejder başları
            for sg in (-1, 1):
                X, Z = ((sg * r / 2, 0) if big else (0, sg * r / 2)); m.box(.12 if big else .08, .22, .08 if big else .12, x + X, y + h - .02, z + Z, K.SIRLI, s.ridge_, bev=.03); m.rod((x + X, y + h + .16, z + Z), (x + X * (1 - .1 / max(.1, abs(r / 2))) if big else x, y + h + .3, z if big else z + Z * (1 - .1 / max(.1, abs(r / 2)))), .03, K.SIRLI, s.ridge_, .008, 5)
    def hall(s, m, w, h, d, rh=.7, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, base=.24, over=.4, white=False):
        with m.at(x, y, z):
            m.box(w + .4, base, d + .4, mat=K.MARBLE if white else s.stone, tint=1. if white else s.st, taper=.02); m.box(w + .46, .05, d + .46, 0, base, 0, K.MARBLE, .98); b = base + .05; m.box(w, h, d, y=b, mat=K.PLASTER, tint='d85a40' if white else 'f4ece0', bev=0); m.box(w + .02, h * .24, d + .02, 0, b, 0, s.stone, s.st, bev=0)
            for A, L, D in ((0, w, d), (pi / 2, d, w)):
                with m.at(0, b, 0, A):
                    n = max(2, round(L / .66)); st = L / n
                    for i in range(n + 1): m.cyl(.055, h, -L / 2 + L * i / n, 0, D / 2 + .05, 8, K.FLAT, LK); m.box(.15, .06, .15, -L / 2 + L * i / n, 0, D / 2 + .05, K.MARBLE, 1., bev=.01)
                    m.box(L + .14, .15, .1, 0, h - .15, D / 2 + .04, K.BOYALI, 1.15, bev=0)
                    if wins:
                        for i in range(n):
                            X = -L / 2 + st * (i + .5)
                            if A or door is None or abs(X - door) > .4: m.box(st * .84, h * .82, .03, X, .02, D / 2 + .01, K.LAKE, 1.1, bev=0) if (white or not A) else s.win(m, X, h * .36, D / 2 + .005, 0, st * .6, h * .36)
            s.roof(m, w, d, rh, 0, b + h, 0, over=over); s.dr(m, door, d / 2 + .02, y=b, h=min(.8, h * .84)) if door is not None else None
    def dbl(s, m, w, h, d, x=0, z=0, y=0, rh=.9, base=.3, door=0, over=.45):
        """çift saçaklı saray salonu"""
        with m.at(x, y, z):
            s.hall(m, w, h, d, rh, 0, 0, door, base=base, white=True, over=over) if False else None; b = base; m.box(w + .5, base, d + .5, mat=K.MARBLE, bev=.03); m.box(w - .3, h, d - .3, 0, b, 0, K.PLASTER, 'd85a40', bev=0); n = max(4, round(w / .62)); nz = max(2, round(d / .62))
            for A, L, D, k in ((0, w, d, n), (pi / 2, d, w, nz)):
                with m.at(0, b, 0, A):
                    [m.cyl(.07, h, -L / 2 + L * i / k, 0, D / 2, 8, K.FLAT, LK) for i in range(k + 1)]; m.box(L + .16, .2, .12, 0, h - .2, D / 2, K.BOYALI, 1.15, bev=0); [m.box(L / k * .84, h * .8, .03, -L / 2 + L * (i + .5) / k, 0, D / 2 - .14, K.LAKE, 1.1, bev=0) for i in range(k)]
            s.roof(m, w, d, rh * .55, 0, b + h, 0, over=over, cut=.42, orn=False); Y = b + h + rh * .38; W, D = w * .78, d * .72; m.box(W, h * .5, D, 0, Y, 0, K.LAKE, 1.1, bev=0); m.box(W + .06, .16, D + .06, 0, Y + h * .5 - .16, 0, K.BOYALI, 1.15, bev=0); [m.cyl(.05, h * .5, sx * W / 2, Y, D / 2, 8, K.FLAT, LK) for sx in (-1, 1)]; m.cyl(.05, h * .5, W / 2, Y, -D / 2, 8, K.FLAT, LK); s.roof(m, W, D, rh, 0, Y + h * .5, 0, over=over); m.box(.6, .26, .04, 0, Y + h * .12, D / 2 + .05, K.FLAT, '24408a'); m.box(.5, .16, .05, 0, Y + h * .12 + .05, D / 2 + .05, K.GOLD, bev=0); s.dr(m, door, d / 2 - .1, y=b, w=.7, h=h * .72); return Y + h * .5 + rh
    def rail(s, m, x0, z0, x1, z1, y, h=.2):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / .42)); a = math.atan2(-(z1 - z0), x1 - x0)
        for i in range(n + 1): f = i / n; m.box(.055, h + .06, .055, x0 + (x1 - x0) * f, y, z0 + (z1 - z0) * f, K.MARBLE, 1.05, bev=.01)
        m.box(L, .035, .045, (x0 + x1) / 2, y + h - .04, (z0 + z1) / 2, K.MARBLE, 1.05, ry=a, bev=0); m.box(L, h * .5, .025, (x0 + x1) / 2, y + .02, (z0 + z1) / 2, K.MARBLE, .96, ry=a, bev=0)
    def lantern(s, m, x, z, y=0, k=1.):
        """kırmızı kâğıt fener, direkte"""
        with m.at(x, y, z, sc=k): m.cyl(.025, .95, seg=6, tint='5a2018'); m.rod((0, .92, 0), (.17, .92, 0), .016, K.BEAM, '5a2018', seg=5); m.ball(.1, .15, .74, 0, 10, 7, K.FLAT, (1.55, .22, .1), sy=.9, fl=1); [m.lathe([(.045, .74 + q), (.045, .765 + q)], 8, K.GOLD, 1.) if False else m.cyl(.045, .025, .15, .74 + q, 0, 8, K.GOLD) for q in (-.1, .075)]; m.cone(.018, .1, .15, .54, 0, 5, K.FLAT, 'e8b030')
    def lion(s, m, x, z, ry=0, y=0, k=1.):
        with m.at(x, y, z, ry, sc=k): m.box(.34, .3, .44, mat=K.MARBLE, tint=.95); m.ball(.13, 0, .44, -.08, 9, 7, K.MARBLE, .95, sy=1.2); m.ball(.12, 0, .62, .07, 9, 7, K.MARBLE, .98, noise=.12, seed=3); m.ball(.07, 0, .59, .17, 7, 5, K.MARBLE, .95); [m.rod((X, .3, .13), (X, .5, .05), .04, K.MARBLE, .95, seg=6) for X in (-.08, .08)]
    def pagoda(s, m, r, n, h, x=0, y=0, z=0, sh=.86, tint=None, wall=K.PLASTER, wt='f4ece0'):
        t = tint if tint is not None else s.rooft
        with m.at(x, y, z):
            Y = 0
            for i in range(n):
                R = r * sh ** i; H = h * (.95 ** i); prism(m, R, Y, Y + H, 8, wall, wt); prism(m, R * 1.03, Y + H - .1, Y + H, 8, K.BOYALI, 1.15)
                for q in range(8):
                    a = (q + .5) / 8 * 2 * pi; m.cyl(.035, H, math.sin(a) * R, Y, math.cos(a) * R, 6, K.FLAT, LK); b = q / 8 * 2 * pi
                    if math.sin(b) + math.cos(b) > -.6: m.opening(R * .3, H * .56, math.sin(b) * R * .925, Y + H * .16, math.cos(b) * R * .925, b, 'round' if q % 2 == 0 else 'flat', K.FLAT, 'a02a1c', None, .03, .03, fill=K.LAKE, sill=False, n=5)
                Y += H; last = i == n - 1; oroof(m, R * 1.5, 0 if last else R * .84, R * (.95 if last else .3), Y, 8, .1, K.SIRLI, t, .55, K.FLAT, '2f7a5c', s.ridge_); Y += R * (.95 if last else .26)
            m.cyl(.03, r * 1.1, 0, Y - .06, 0, 6, K.GOLD); [m.lathe([(.11 - j * .014, Y + .04 + j * .1), (.11 - j * .014, Y + .07 + j * .1)], 10, K.GOLD) for j in range(5)]; m.ball(.05, 0, Y + r * 1.1, 0, 8, 6, K.GOLD); return Y
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        """Çin Seddi gözcü kulesi"""
        w = r * 1.9
        with m.at(x, y, z):
            m.box(w * 1.3, h * .8, w * 1.3, mat=s.stone, tint=s.st, taper=w * .1); m.box(w * 1.36, .3, w * 1.36, mat=K.RUBBLE, tint='a8aca8', taper=.03); W = w * 1.2; Y = h * .8; m.box(W, .09, W, 0, Y - .02, 0, s.stone, 'd4d8d4'); e = W * .47
            for A in (0, pi / 2):
                with m.at(0, 0, 0, A): [m.opening(.15, .28, X * w * .3, h * .5, w * .575, 0, 'round', K.BRICK, .8, None, .035, .03, sill=False, n=5) for X in (-1, 1)]
            for a, b in (((-e, e), (e, e)), ((e, e), (e, -e)), ((e, -e), (-e, -e)), ((-e, -e), (-e, e))): m.merlons(*a, *b, Y + .06, s.stone, s.st, .2, .22, .1, .14)
            if top and cone: m.box(w * .66, h * .26, w * .66, 0, Y, 0, K.LAKE, 1.1, bev=0); m.box(w * .7, .1, w * .7, 0, Y + h * .26 - .1, 0, K.BOYALI, 1.15, bev=0); s.roof(m, w * .66, w * .66, .5 * cone, 0, Y + h * .26, 0, over=.26, up=.18, ridge=w * .2)
    def wallseg(s, m, L=1., h=1.25, t=.42):
        m.box(L, h, t + .06, mat=s.stone, tint=s.st, bev=0); m.box(L, .24, t + .2, mat=K.RUBBLE, tint='a8aca8', bev=0); m.box(L, .05, t + .14, 0, h - .06, 0, s.stone, 'd4d8d4', bev=0); [m.box(L, .12, .09, 0, h, Z, s.stone, s.st, bev=0) for Z in (t / 2 - .02, -t / 2 + .02)]; [m.merlons(-L / 2, Z, L / 2, Z, h + .12, s.stone, s.st, .2, .2, .09, .13) for Z in (t / 2 - .02, -t / 2 + .02)]
    def yard(s, m, x0, z0, x1, z1): a = math.atan2(-(z1 - z0), x1 - x0); L = math.hypot(x1 - x0, z1 - z0); X, Z = (x0 + x1) / 2, (z0 + z1) / 2; m.box(L, .36, .12, X, 0, Z, K.PLASTER, 'f0e4d4', ry=a, bev=0); m.box(L, .1, .14, X, 0, Z, s.stone, s.st, ry=a, bev=0); m.box(L, .07, .24, X, .36, Z, K.SIRLI, s.rooft, ry=a, bev=.02)
class Bab(Kit):
    id = 'bab'; stone = K.KUMTASI; st = 1.05; roofm = K.KUMTASI; rooft = 1.1; tt = '8a4a30'; W = 'f8f4ec'
    def win(s, m, x, y, z, ry, w=.24, h=.42, **k): m.opening(w, h, x, y, z, ry, 'point', K.MARBLE, s.W, None, .045, .045, fill=K.JALI, fillt=1., glow=0)
    def dr(s, m, x, z, ry=0, w=.5, h=.84, y=0):
        with m.at(x, y, z, ry): m.box(w * 1.8, h * 1.34, .07, 0, 0, .02, K.PIETRA, 1.05, bev=.01); m.box(w * 1.9, .05, .12, 0, h * 1.34, .03, K.MARBLE, s.W, bev=.01); m.door(w, h, 0, 0, .06, 0, 'cusp', K.MARBLE, s.W, None, .07, .06, wood='7a4428', n=12)
    def finial(s, m, x, y, z, k=1.):
        with m.at(x, y, z, sc=k): m.lathe([(.09, 0), (.05, .03), (.03, .06), (.055, .1), (.03, .14), (.02, .18), (.035, .22), (.012, .26), (0, .38)], 8, K.GOLD)
    def onion(s, m, r, h, y, mat=K.MARBLE, tint=None, seg=20, k=1.):
        """soğan kubbe: dar boyun, şişkin karın, nilüfer tepe"""
        t = np.array([0, .06, .14, .24, .36, .5, .64, .77, .88, .95, 1.]); R = np.array([.9, .97, 1.04, 1.08, 1.06, .97, .8, .57, .32, .15, .0]); m.lathe([(r * a, y + h * b) for a, b in zip(R, t)], seg, mat, tint if tint is not None else s.W); m.lathe([(r * .36, y + h * .865), (r * .2, y + h * .96), (r * .06, y + h * 1.03)], 10, mat, col(tint if tint is not None else s.W) * .92); s.finial(m, 0, y + h * .99, 0, k)
    def dome(s, m, r, x, y, z, drum=.22, alem=1., n=8, h=1.25, win=True, mat=K.MARBLE, tint=None):
        with m.at(x, y, z): m.lathe([(r * 1.0, 0), (r * 1.0, .04), (r * .92, .05), (r * .92, drum), (r * 1.0, drum + .03), (r * .94, drum + .06)], 20, K.MARBLE, s.W, sharp=True); m.lathe([(r * .925, drum * .3), (r * .925, drum * .85)], 20, K.PIETRA, 1.05) if drum > .16 else None; s.onion(m, r, r * h, drum + .05, mat, tint, 20 if r > .3 else 14, alem * min(1.4, .55 + r))
    def chh(s, m, x, y, z, r=.26, h=.42, n=6, white=True, k=1., pure=False):
        """çatri: sütunlu küçük köşk kubbesi"""
        with m.at(x, y, z, sc=k):
            sm, stt = (K.MARBLE, s.W) if pure else (s.stone, s.st); prism(m, r * 1.12, 0, .06, n if n > 4 else 4, sm, stt, cap=sm); [m.cyl(.026, h, math.sin(a) * r * .9, .05, math.cos(a) * r * .9, 6, s.stone if not white else K.MARBLE, s.st if not white else s.W) for a in [(i + .5) / n * 2 * pi for i in range(n)]]; oroof(m, r * 1.5, r * .9, .07, h + .03, n, 0, sm, 1.12 if not pure else s.W, 0, sm, .9); prism(m, r * .95, h + .02, h + .13, n, sm, stt, cap=sm); s.onion(m, r * .9, r * 1.1, h + .12, K.MARBLE if white else s.stone, s.W if white else 1.15, 12, .5)
    def chajja(s, m, w, d, y, o=.2, x=0, z=0, h=.1): m.hip(w + o * 2, d + o * 2, h, max(0, abs(w - d)), x, y, z, s.stone, 1.12, .035, eave=s.stone, eavet=.95, axis='x' if w >= d else 'z', cut=min(.9, o * 2 / min(w, d) + .02), ridged=s.stone, ridget=1.1, rr=.012)
    def kang(s, m, x0, z0, x1, z1, y, h=.2, t=.08, w=.17, mat=None, tint=None):
        """kangura: sivri kemerli mazgal dişleri"""
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / w)); q = L / n; a = math.atan2(-(z1 - z0), x1 - x0); mat = s.stone if mat is None else mat; tint = s.st if tint is None else tint
        for i in range(n):
            f = (i + .5) / n
            with m.at(x0 + (x1 - x0) * f, y, z0 + (z1 - z0) * f, a): m.plate([(-q * .42, 0), (-q * .42, h * .5), (-q * .22, h * .82), (0, h), (q * .22, h * .82), (q * .42, h * .5), (q * .42, 0)], t, mat, tint, back=True)
    def ring(s, m, w, d, y, x=0, z=0, h=.18, mat=None, tint=None):
        with m.at(x, 0, z): e, f = w / 2, d / 2; s.kang(m, -e, f - .08, e, f - .08, y, h, .07, .17, mat, tint); s.kang(m, e - .08, f, e - .08, -f, y, h, .07, .17, mat, tint); m.box(w, h * .6, .07, 0, y, -f + .04, s.stone, s.st, bev=0); m.box(.07, h * .6, d, -e + .04, y, 0, s.stone, s.st, bev=0)
    def iwan(s, m, w, h, x, y, z, ry=0, dep=.3, mat=None, tint=None, inl=True, door=True):
        """piştak: çok dilimli büyük kemer"""
        mat = s.stone if mat is None else mat; tint = s.st if tint is None else tint
        with m.at(x, y, z, ry):
            iw, ih = w * .58, h * .78; m.box(w, h, dep * .4, 0, 0, dep * .2, mat, tint, bev=.01); i = m.archpts(iw, ih, 'cusp', 14); o = [(-w / 2, 0)] + [(-w / 2 + w * j / 14, h) for j in range(15)] + [(w / 2, 0)]
            with m.at(0, 0, dep * .4): m.ribbon(i, o, dep * .6, K.PIETRA if inl else mat, 1.05 if inl else tint); m.ribbon(i, m.archpts(iw, ih, 'cusp', 14, .05), dep * .6 + .025, K.MARBLE, s.W); m.plate(i, .01, mat, col(tint) * .8)
            m.box(w * 1.05, .07, dep + .1, 0, h, .02, K.MARBLE, s.W, bev=.01); [m.box(.07, h + .3, .07, X * w * .5, 0, dep + .01, K.MARBLE, s.W, bev=.01) for X in (-1, 1)]; [m.ball(.05, X * w * .5, h + .34, dep + .01, 7, 5, K.GOLD, sy=1.4) for X in (-1, 1)]
            if door: m.door(iw * .56, ih * .52, 0, 0, dep * .42, 0, 'cusp', K.MARBLE, s.W, None, .05, .05, wood='7a4428', n=10)
    def roof(s, m, w, d, h, x, y, z, axis='x'):
        """bangla çatısı: köşeleri aşağı kıvrık"""
        big = w >= d; m.hip(w + .4, d + .4, h * .95, max(w, d) * .62, x, y + .06, z, s.stone, 1.18, .06, curve=-.45, up=-.14, eave=K.MARBLE, eavet=.95, axis='x' if big else 'z', ridged=K.MARBLE, ridget=s.W, rr=.022); [s.finial(m, x + (q * max(w, d) * .27 if big else 0), y + .06 + h * .95, z + (0 if big else q * max(w, d) * .27), .55) for q in (-1, 0, 1)]
    def hall(s, m, w, h, d, rh=.5, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, chh=True, plas=False):
        ma, ti = (K.PLASTER, 'f6dcb8') if plas else (s.stone, s.st)
        with m.at(x, y, z):
            m.box(w + .16, .18, d + .16, mat=s.stone, tint=.9); m.box(w, h, d, y=.1, mat=ma, tint=ti, top=s.stone, toptint=.95); [m.box(w + .03, .04, d + .03, 0, yy, 0, K.MARBLE, s.W, bev=0) for yy in ((h * .78, .24) if not plas else (h * .78,))]
            n = max(2, round(w / .66)); nz = max(1, round(d / .66))
            if wins: [s.win(m, (-.5 + (i + .5) / n) * w, h * .3, d / 2, 0, h=min(.44, h * .4)) for i in range(n) if door is None or abs((-.5 + (i + .5) / n) * w - door) > .55]; [s.win(m, w / 2, h * .3, (-.5 + (i + .5) / nz) * d, pi / 2, h=min(.44, h * .4)) for i in range(nz)]
            s.chajja(m, w, d, h + .02); s.ring(m, w, d, h + .1); s.dr(m, door, d / 2, y=.1, h=min(.82, h * .6)) if door is not None else None
            if dome: s.dome(m, dome, 0, h + .1, 0)
            elif chh and rh: q = min(.2, min(w, d) * .14); [s.chh(m, sx * (w / 2 - q * 1.3), h + .1, sz * (d / 2 - q * 1.3), q, .32, 4) for sx, sz in ((1, 1), (-1, 1), (1, -1), (-1, -1))]
    def shed(s, m, w, d, h, rh, x=0, z=0, back=True):
        with m.at(x, 0, z):
            xs = np.linspace(-w / 2 + .1, w / 2 - .1, 3 if w > 1.8 else 2)
            for X in xs:
                for Z in (-d / 2 + .1, d / 2 - .1): m.lathe_ if False else None; m.cyl(.05, h, X, 0, Z, 8, s.stone, 1.1, .04); m.box(.17, .12, .17, X, 0, Z, s.stone, .95); m.box(.24, .06, .1, X, h - .07, Z, s.stone, 1.1, bev=.02)
            if back: m.box(w, h * .92, .1, 0, 0, -d / 2 + .06, s.stone, s.st)
            m.box(w + .04, .1, d + .04, 0, h, 0, s.stone, 1.08); s.chajja(m, w, d, h + .06, .2); s.ring(m, w, d, h + .12, h=.13)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=8):
        with m.at(x, y, z):
            prism(m, r * 1.24, 0, .34, 8, s.stone, .9, r * 1.1); prism(m, r * 1.02, .3, h, 8, s.stone, s.st, r * .95); [prism(m, r * (1.045 - .06 * f), h * f, h * f + .05, 8, K.MARBLE, s.W) for f in (.3, .56, .8)]; [m.opening(.16, .34, math.sin(a) * r * .925, h * .6, math.cos(a) * r * .925, a, 'point', K.MARBLE, s.W, None, .04, .04, fill=K.JALI, sill=False, n=6, glow=0) for a in (0, pi / 2, pi / 4)]
            prism(m, r * .96, h - .12, h, 8, s.stone, 1.1, r * 1.2); prism(m, r * 1.2, h, h + .08, 8, K.MARBLE, s.W, cap=s.stone)
            if top: [s.kang(m, math.sin(a) * r * 1.1, math.cos(a) * r * 1.1, math.sin(b) * r * 1.1, math.cos(b) * r * 1.1, h + .08, .18, .06, .16) for a, b in [((i + .5) / 8 * 2 * pi, (i + 1.5) / 8 * 2 * pi) for i in range(8)]]; s.chh(m, 0, h + .08, 0, r * .72, r * 1.25 * max(.8, cone), 8, True) if cone else None
    def minaret(s, m, x, z, h, r=.15, bal=2, y=0):
        with m.at(x, y, z):
            prism(m, r * 1.7, 0, .16, 8, K.MARBLE, s.W, cap=K.MARBLE); m.lathe([(r * 1.1, .14), (r * .84, h * .82)], 14, K.MARBLE, s.W); [m.lathe([(r * 1.06 * (1 - .24 * f), h * f - .1), (r * 1.62, h * f), (r * 1.62, h * f + .1), (r * .8, h * f + .1)], 12, K.MARBLE, .97, sharp=True) for f in (.34, .6, .82)[-bal - 1:]]
            s.chh(m, 0, h * .82 + .08, 0, r * 1.05, h * .1, 8, True, pure=True)
    def wallseg(s, m, L=1., h=1.25, t=.42):
        m.box(L, h, t, mat=s.stone, tint=s.st, bev=0); m.box(L, .2, t + .14, mat=s.stone, tint=.88, bev=0); [m.box(L, .045, t + .04, 0, yy, 0, K.MARBLE, s.W, bev=0) for yy in (h * .62, h - .05)]; [s.kang(m, -L / 2, Z, L / 2, Z, h, .24, .08, .2) for Z in (t / 2 - .08, -t / 2)]
    def yard(s, m, x0, z0, x1, z1): a = math.atan2(-(z1 - z0), x1 - x0); L = math.hypot(x1 - x0, z1 - z0); X, Z = (x0 + x1) / 2, (z0 + z1) / 2; m.box(L, .28, .08, X, .06, Z, K.JALI, 1., ry=a, bev=0); m.box(L, .08, .16, X, 0, Z, s.stone, .95, ry=a, bev=0); m.box(L, .06, .14, X, .33, Z, s.stone, 1.1, ry=a, bev=0); n = max(1, round(L / .8)); [m.box(.12, .46, .12, x0 + (x1 - x0) * i / n, 0, z0 + (z1 - z0) * i / n, s.stone, s.st) for i in range(n + 1)]
KITS.update({k.id: k() for k in (Sel, Mog, Cin, Bab)})
