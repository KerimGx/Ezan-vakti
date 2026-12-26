"""Medeniyet mimari takımları: her biri aynı arayüzle (hall/roof/win/door/tower/wall) kendi üslubunu çizer."""
from kit import *
RED, CREAM = 'c4674f', 'f4ead6'
class Kit:
    id = ''; stone = K.ASHLAR; st = 1.; roofm = K.ROOFTILE; rooft = 1.; trim = K.BEAM; tt = .8; tip = K.GOLD
    def windows(s, m, w, h, d, y, n=None, nx=None, **k):
        n = max(1, round(w / .95)) if n is None else n; nx = max(1, round(d / .95)) if nx is None else nx
        for i in range(n): s.win(m, (-.5 + (i + .5) / n) * w, y, d / 2, 0, **k)
        for i in range(nx): s.win(m, w / 2, y, (-.5 + (i + .5) / nx) * d, pi / 2, **k)
    def shed(s, m, w, d, h, rh, x=0, z=0, back=True):
        """önü açık çardak: direkler + çatı"""
        with m.at(x, 0, z):
            for X in np.linspace(-w / 2 + .1, w / 2 - .1, 3 if w > 1.8 else 2):
                for Z in (-d / 2 + .1, d / 2 - .1): m.box(.12, h, .12, X, 0, Z, K.BEAM, s.tt); m.box(.2, .1, .2, X, 0, Z, s.stone, s.st)
            for Z in (-d / 2 + .1, d / 2 - .1): m.box(w, .1, .1, 0, h - .1, Z, K.BEAM, s.tt)
            if back: m.box(w - .15, h * .8, .06, 0, 0, -d / 2 + .1, K.PLANK, .85)
            s.roof(m, w + .1, d + .1, rh, 0, h, 0)
class Osm(Kit):
    id = 'osm'; st = 'f6ecd8'; rooft = 1.; tt = 'a5744a'
    def win(s, m, x, y, z, ry, w=.26, h=.46, **k): m.opening(w, h, x, y, z, ry, 'point', s.stone, CREAM, RED, .06, .05)
    def dr(s, m, x, z, ry=0, w=.5, h=.86, y=0): m.door(w, h, x, y, z, ry, 'point', s.stone, CREAM, RED, .11, .1)
    def alem(s, m, x, y, z, k=1.):
        with m.at(x, y, z, sc=k):
            m.cyl(.018, .3, seg=6, mat=K.GOLD); m.ball(.05, 0, .06, 0, 8, 6, K.GOLD); m.ball(.035, 0, .15, 0, 8, 6, K.GOLD)
            a = np.linspace(.18, .82, 8) * 2 * pi; o = [(.075 * math.sin(t), .36 - .075 * math.cos(t + pi) * 1.) for t in a]; i = [(.055 * math.sin(t), .375 - .058 * math.cos(t + pi)) for t in a]
            with m.at(0, 0, -.012, 0): m.ribbon(i, o, .024, K.GOLD, 1.1)
    def dome(s, m, r, x, y, z, drum=.22, alem=1., n=8, h=.82, win=True):
        with m.at(x, y, z):
            m.lathe([(r * 1.06, 0), (r * 1.06, .05), (r, .07), (r, drum), (r * 1.05, drum + .02), (r * 1.05, drum + .07), (r * .98, drum + .09)], 8 if r < .5 else 16, s.stone, s.st, sharp=True); m.dome(r * .99, r * h, 0, drum + .06, 0, 20, 7, K.LEAD, 1.15, point=.12)
            if win and r > .45:
                for i in range(n):
                    a = (i + .5) / n * 2 * pi
                    if math.sin(a) + math.cos(a) > -.6: m.opening(.13, drum * .72, math.sin(a) * r * .985, .08, math.cos(a) * r * .985, a, 'round', s.stone, CREAM, None, .03, .03, sill=False, n=4)
            if alem: s.alem(m, 0, drum + r * h + .03, 0, alem)
    def roof(s, m, w, d, h, x, y, z, axis='x'): m.hip(w + .4, d + .4, h, max(0, abs(w - d)) if w > d else 0, x, y, z, s.roofm, s.rooft, .07, eavet=s.tt, axis='x' if w >= d else 'z') if w >= d else m.hip(w + .4, d + .4, h, max(0, d - w), x, y, z, s.roofm, s.rooft, .07, eavet=s.tt, axis='z')
    def hall(s, m, w, h, d, rh=.6, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True):
        with m.at(x, y, z):
            m.box(w + .14, .16, d + .14, mat=s.stone, tint='d8c9ab')
            if upper:
                g = h * .52; m.box(w, g, d, y=.1, mat=s.stone, tint=s.st); m.box(w + .3, h - g, d + .3, 0, g + .1, 0, K.PLASTER, 'fff3df', bev=.02); m.box(w + .36, .08, d + .36, 0, g + .06, 0, K.BEAM, s.tt)
                for X in np.linspace(-w / 2, w / 2, max(2, round(w / .6))): m.rod((X, g - .16, d / 2), (X, g + .08, d / 2 + .16), .03, K.BEAM, s.tt, seg=4)
                for X in (-w / 2 - .15, w / 2 + .15): m.box(.08, h - g, .08, X, g + .1, d / 2 + .15, K.BEAM, s.tt, bev=.01)
                m.box(.08, h - g, .08, w / 2 + .15, g + .1, -d / 2 - .15, K.BEAM, s.tt, bev=.01)
                if wins:
                    n = max(2, round(w / .55))
                    for i in range(n): m.opening(.24, .4, (-.5 + (i + .5) / n) * w, g + .26, d / 2 + .15, 0, 'flat', K.BEAM, s.tt, None, .045, .04)
                    n = max(2, round(d / .55))
                    for i in range(n): m.opening(.24, .4, w / 2 + .15, g + .26, (-.5 + (i + .5) / n) * d, pi / 2, 'flat', K.BEAM, s.tt, None, .045, .04)
                s.win(m, w / 2, .34, 0, pi / 2)
                if w > 1.8: s.win(m, -w * .32, .34, d / 2, 0); s.win(m, w * .32, .34, d / 2, 0)
                e = .3
            else:
                m.box(w, h, d, y=.1, mat=s.stone, tint=s.st); m.box(w + .1, .07, d + .1, 0, h + .06, 0, s.stone, CREAM); e = 0
                if wins:
                    n = max(2, round(w / .8)); 
                    for i in range(n):
                        X = (-.5 + (i + .5) / n) * w
                        if door is None or abs(X - door) > .45: s.win(m, X, .42, d / 2, 0)
                    s.windows(m, w, h, d, .42, n=0)
            if door is not None: s.dr(m, door, d / 2, y=.12)
            if dome: s.dome(m, dome, 0, h + .1, 0)
            else: s.roof(m, w + e, d + e, rh, 0, h + .1, 0)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=12):
        with m.at(x, y, z):
            m.lathe([(r * 1.18, 0), (r * 1.1, .3), (r, .5), (r * .97, h)], seg, s.stone, s.st, sharp=True); m.lathe([(r * .97, h - .16), (r * 1.16, h), (r * 1.16, h + .1)], seg, s.stone, CREAM, sharp=True)
            for a in (.35, 1.2): m.opening(.12, .34, math.sin(a) * r * .97, h * .55, math.cos(a) * r * .97, a, 'point', s.stone, CREAM, RED, .04, .04, sill=False, n=6)
            if top:
                for i in range(seg): a = (i + .5) / seg * 2 * pi; m.box(r * .3, .22, .09, math.sin(a) * r * 1.1, h + .1, math.cos(a) * r * 1.1, s.stone, s.st, ry=a, bev=.02)
                if cone: m.lathe([(r * .86, h + .05), (r * .86, h + .34)], seg, s.stone, s.st); m.cone(r * 1.06, r * 1.9 * cone, 0, h + .34, 0, seg, K.LEAD, 1.1); s.alem(m, 0, h + .32 + r * 1.9 * cone, 0, .9)
    def minaret(s, m, x, z, h, r=.15, bal=2, y=0):
        with m.at(x, y, z):
            m.box(r * 3, h * .16, r * 3, mat=s.stone, tint=s.st); m.lathe([(r * 1.5, h * .16), (r, h * .24), (r * .92, h * .82)], 12, s.stone, 'fff6e4', sharp=True)
            for b in range(bal): yb = h * (.78 - b * .24); m.lathe([(r * .95, yb - .14), (r * 1.7, yb), (r * 1.7, yb + .13), (r * 1.55, yb + .13), (r * 1.55, yb + .02), (r * .9, yb + .02)], 12, s.stone, CREAM, sharp=True)
            m.lathe([(r * .8, h * .8), (r * .78, h * .88), (r * 1.02, h * .885)], 12, s.stone, 'fff6e4', sharp=True); m.cone(r * 1.05, h * .24, 0, h * .885, 0, 12, K.LEAD, 1.05); s.alem(m, 0, h * 1.115, 0, .7)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h, t, mat=s.stone, tint=s.st, bev=0); m.box(L, .12, t + .1, mat=s.stone, tint='d8c9ab', bev=0); m.box(L, .07, t + .1, 0, h - .04, 0, s.stone, CREAM, bev=0); m.merlons(-L / 2, t / 2 - .04, L / 2, t / 2 - .04, h, s.stone, s.st, .2, .2, .12, .14, style='osm'); m.merlons(-L / 2, -t / 2 + .04, L / 2, -t / 2 + .04, h, s.stone, s.st, .2, .2, .12, .14, style='osm')
    def yard(s, m, x0, z0, x1, z1): m.box(math.hypot(x1 - x0, z1 - z0), .34, .12, (x0 + x1) / 2, 0, (z0 + z1) / 2, s.stone, s.st, ry=math.atan2(-(z1 - z0), x1 - x0), bev=.03)
class Gok(Kit):
    id = 'gok'; stone = K.RUBBLE; st = 'e0d6c4'; roofm = K.FELT; rooft = 'fff6e6'; tt = 'b0703c'; blue = '3f8fc4'
    def win(s, m, x, y, z, ry, w=.24, h=.3, **k): m.opening(w, h, x, y, z, ry, 'flat', K.BEAM, s.tt, None, .05, .05)
    def dr(s, m, x, z, ry=0, w=.5, h=.8, y=0): m.door(w, h, x, y, z, ry, 'flat', K.CARVED, 'e08a4a', None, .09, .09, wood='c85a34', iron=False)
    def tug(s, m, x, z, h=2., y=0, n=3, team=1):
        with m.at(x, y, z):
            m.cyl(.028, h, seg=6, tint='8b4a2a', cap=False); m.ball(.06, 0, h + .04, 0, 8, 6, K.GOLD, sy=1.4); 
            for i in range(n):
                yy = h - .12 - i * .34; m.lathe([(.03, yy), (.1, yy - .03), (.085, yy - .06)], 8, K.GOLD); m.lathe([(.02, yy - .3), (.075, yy - .24), (.085, yy - .12), (.06, yy - .04)], 8, K.HAIR, 1.2 if not (team and i == 1) else 1.1, team=1 if team and i == 1 else 0)
    def yurt(s, m, r, x=0, z=0, h=None, top=1., tint='fff8ea', band=True, y=0, door=0., crown=True, blue=False, stripes=True):
        h = h or r * .78; rt = s.blue if blue else tint
        with m.at(x, y, z):
            m.lathe([(r * 1.04, 0), (r * 1.04, .09)], 20, K.BEAM, s.tt); m.lathe([(r, .05), (r * 1.015, h * .5), (r, h)], 20, K.FELT, tint)
            if band: m.lathe([(r * 1.022, h * .74), (r * 1.022, h * .97)], 20, K.KILIM, 1.); m.lathe([(r * 1.025, h * .2), (r * 1.032, h * .24), (r * 1.025, h * .28)], 20, K.BEAM, 'c8a070')
            H = r * .62 * top; t = np.linspace(0, 1, 6); m.lathe([(r * 1.06, h - .05), (r * 1.07, h)] + [(r * 1.05 * (1 - q) ** .9 + .17 * r * q, h + H * (q ** .85)) for q in t[1:]], 20, K.FELT, rt)
            if stripes:
                for i in range(8):
                    a = i / 8 * 2 * pi + .39; pts = [(r * 1.05 * (1 - q) ** .9 + .17 * r * q + .012, h + H * (q ** .85) + .012) for q in t]
                    for (r0, y0), (r1, y1) in zip(pts, pts[1:]): m.rod((math.sin(a) * r0, y0, math.cos(a) * r0), (math.sin(a) * r1, y1, math.cos(a) * r1), .016, K.LEATHER, '8a2f22' if not blue else 'f0e2c0', seg=4, cap=False)
            if crown: m.lathe([(r * .2, h + H * .96), (r * .2, h + H + .06), (r * .14, h + H + .1), (0, h + H + .1)], 12, K.BEAM, 'b04a2c', sharp=True)
            if door is not None:
                with m.at(0, 0, 0, door): s.dr(m, 0, r * .985, 0, r * .42, h * .8); m.box(r * .7, .06, .16, 0, h * .86, r * 1.02, K.BEAM, 'c85a34')
    def roof(s, m, w, d, h, x, y, z, axis='x'): m.hip(w + .35, d + .35, h * 1.15, abs(w - d) * .8, x, y, z, K.FELT, s.rooft, .06, curve=.35, eave=K.KILIM, eavet=1., axis='x' if w >= d else 'z', ridged=K.LEATHER, ridget='8a2f22', rr=.022)
    def hall(s, m, w, h, d, rh=.6, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True):
        with m.at(x, y, z):
            m.box(w + .12, .14, d + .12, mat=s.stone, tint=s.st); m.box(w, h, d, y=.1, mat=K.LOGWALL, tint='f0d4a8'); n = max(2, round(w / .9) + 1)
            for i in range(n): X = -w / 2 + w * i / (n - 1); m.box(.12, h + .05, .12, X, .08, d / 2, K.CARVED, 'e09a5a', bev=.02)
            for i in range(3): Z = -d / 2 + d * i / 2; m.box(.12, h + .05, .12, w / 2, .08, Z, K.CARVED, 'e09a5a', bev=.02)
            m.box(w + .06, .14, d + .06, 0, h * .88, 0, K.KILIM, bev=0); s.roof(m, w, d, rh, 0, h + .1, 0)
            if door is not None: s.dr(m, door, d / 2 + .02, y=.1, h=min(.8, h * .8))
            if wins: s.win(m, w / 2 + .01, h * .42, d / 4, pi / 2); s.win(m, w / 2 + .01, h * .42, -d / 4, pi / 2)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        w = r * 1.7
        with m.at(x, y, z):
            m.box(w * 1.25, .3, w * 1.25, mat=s.stone, tint=s.st, taper=.05); m.box(w * 1.1, h * .5, w * 1.1, y=.25, mat=K.STRAWWALL, tint='e8cfa8', taper=w * .06); q = w * .5
            for X in (-q, q):
                for Z in (-q, q): m.box(.1, h - .1, .1, X, .1, Z, K.BEAM, s.tt)
            yy = h * .5 + .25
            for a, b in (((-q, q), (q, q)), ((q, q), (q, -q))): m.rod((a[0], yy, a[1]), (b[0], h - .15, b[1]), .03, K.BEAM, s.tt); m.rod((b[0], yy, b[1]), (a[0], h - .15, a[1]), .03, K.BEAM, s.tt)
            m.box(w * 1.45, .1, w * 1.45, 0, h, 0, K.PLANK, 1.05)
            if top:
                e = w * .7
                for A in range(4):
                    with m.at(0, h + .08, 0, A * pi / 2): m.box(e * 2, .3, .06, 0, 0, e, K.LOGWALL, 'f0d4a8'); m.box(e * 2, .07, .08, 0, .28, e, K.KILIM, bev=0)
                for X in (-e, e):
                    for Z in (-e, e): m.box(.08, .85, .08, X, h + .05, Z, K.CARVED, 'e09a5a')
                if cone: m.hip(w * 1.75, w * 1.75, r * 1.5 * cone, 0, 0, h + .88, 0, K.FELT, s.blue, .06, curve=.4, eave=K.KILIM, eavet=1., ridged=K.LEATHER, ridget='f0e2c0', rr=.02); m.ball(.07, 0, h + .95 + r * 1.5 * cone, 0, 8, 6, K.GOLD, sy=1.4)
    def palis(s, m, x0, z0, x1, z1, h=.7, sp=.14, tint='e0b88a'):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / sp)); g = np.random.default_rng(int(L * 100))
        for i in range(n + 1): f = i / n; H = h * (.92 + g.random() * .16); X = x0 + (x1 - x0) * f; Z = z0 + (z1 - z0) * f; m.lathe_at = None; m.rod((X, 0, Z), (X, H, Z), sp * .5, K.BARK, tint, seg=6, cap=False); m.cone(sp * .5, sp * .9, X, H, Z, 6, K.BEAM, 1.1)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h * .55, t, mat=K.STRAWWALL, tint='e4c9a0', bev=0); m.box(L, .14, t + .08, mat=s.stone, tint=s.st, bev=0); s.palis(m, -L / 2 + .07, 0, L / 2 - .07, 0, h * 1.12, .143); m.box(L, .07, .3, 0, h * .8, 0, K.BEAM, s.tt, bev=0)
    def yard(s, m, x0, z0, x1, z1): s.palis(m, x0, z0, x1, z1, .45, .15)
class Vik(Kit):
    id = 'vik'; stone = K.RUBBLE; st = 'd8d6d0'; roofm = K.SHINGLE; rooft = 1.05; tt = 'a8794c'
    def win(s, m, x, y, z, ry, w=.22, h=.26, **k): m.opening(w, h, x, y, z, ry, 'flat', K.BEAM, s.tt, None, .05, .05)
    def dr(s, m, x, z, ry=0, w=.5, h=.82, y=0): m.door(w, h, x, y, z, ry, 'round', K.CARVED, 1.25, None, .13, .09, wood='a06a3c')
    def dragon(s, m, x, y, z, ry, k=1.):
        """kıvrımlı ejder başı, +z yönüne uzanır"""
        with m.at(x, y, z, ry, sc=k):
            p = [(0, -.1, -.12), (0, .08, 0), (0, .26, .08), (0, .42, .2), (0, .5, .36)]
            for a, b, r0, r1 in zip(p, p[1:], (.07, .065, .06, .055), (.065, .06, .055, .05)): m.rod(a, b, r0, K.CARVED, 1.3, r1, seg=7)
            m.ball(.085, 0, .5, .38, 8, 6, K.CARVED, 1.3, sz=1.25); m.box(.08, .05, .2, 0, .47, .5, K.CARVED, 1.35, bev=.015); m.box(.07, .03, .17, 0, .4, .47, K.CARVED, 1.1, bev=.01); m.rod((0, .56, .3), (0, .72, .16), .03, K.CARVED, 1.3, .006, seg=5)
            for X in (-.06, .06): m.ball(.02, X, .54, .44, 5, 4, K.GOLD, 1.2)
    def roof(s, m, w, d, h, x, y, z, axis='x', wall=K.PLANK, dragons=True, mat=None, tint=None, thick=.12):
        ax = 'x' if w >= d else 'z'; m.gable(w, d, h, x, y, z, mat if mat is not None else s.roofm, s.rooft if tint is None else tint, .24, thick, curve=.5, wall=wall, wallt=1.1, eave=K.BEAM, eavet=s.tt, axis=ax, barge=K.CARVED, barget=1.25, sag=.12)
        if dragons:
            L = max(w, d) / 2 + .2
            for sg in (-1, 1): s.dragon(m, x + (sg * L if ax == 'x' else 0), y + h + thick + .1, z + (sg * L if ax == 'z' else 0), sg * pi / 2 if ax == 'x' else (0 if sg > 0 else pi), .8)
    def hall(s, m, w, h, d, rh=1., x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, mat=None, tint=None, dragons=True):
        with m.at(x, y, z):
            m.box(w + .16, .3, d + .16, mat=s.stone, tint=s.st, taper=.03); m.box(w, h, d, y=.1, mat=K.PLANK, tint='d8b088'); n = max(2, round(w / .8) + 1)
            for i in range(n): X = -w / 2 + w * i / (n - 1); m.box(.13, h + .05, .13, X, .08, d / 2, K.BEAM, s.tt)
            for i in range(max(2, round(d / .8) + 1)): Z = -d / 2 + d * i / max(1, round(d / .8)); m.box(.13, h + .05, .13, w / 2, .08, Z, K.BEAM, s.tt)
            m.box(w + .1, .12, d + .1, 0, h, 0, K.BEAM, s.tt); s.roof(m, w, d, rh * 1.25, 0, h + .08, 0, mat=mat, tint=tint, dragons=dragons)
            if door is not None: s.dr(m, door if w >= d else 0, d / 2 + .03, y=.1, h=min(.74, h * .72), w=.46)
            if wins: s.win(m, w / 2 + .01, h * .5, d / 4, pi / 2)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        w = r * 1.75
        with m.at(x, y, z):
            m.box(w * 1.3, h * .3, w * 1.3, mat=s.stone, tint=s.st, taper=.08); m.box(w * 1.05, h * .72, w * 1.05, y=h * .28, mat=K.LOGWALL, tint='d8b088', taper=.03); m.box(w * 1.4, .1, w * 1.4, 0, h, 0, K.PLANK)
            for A in (0, pi / 2): m.shield(math.sin(A) * w * .55, h * .62, math.cos(A) * w * .55, .2, A)
            if top:
                e = w * .66
                for A in range(4):
                    with m.at(0, h + .08, 0, A * pi / 2): m.box(e * 2, .3, .07, 0, 0, e, K.PLANK, 'd8b088'); 
                for X in (-e, e):
                    for Z in (-e, e): m.box(.1, .85, .1, X, h + .05, Z, K.BEAM, s.tt)
                if cone: s.roof(m, w * 1.35, w * 1.35 - .01, r * 1.7 * cone, 0, h + .88, 0)
    palis = Gok.palis
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h * .42, t + .08, mat=s.stone, tint=s.st, bev=0, taper=0); s.palis(m, -L / 2 + .083, 0, L / 2 - .083, 0, h * 1.1, .167, 'c8a078'); m.box(L, .08, .32, 0, h * .72, 0, K.BEAM, s.tt, bev=0)
    def yard(s, m, x0, z0, x1, z1):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / .55))
        for i in range(n + 1): f = i / n; m.box(.08, .5, .08, x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f, K.BEAM, s.tt)
        for y in (.2, .38): m.rod((x0, y, z0), (x1, y, z1), .028, K.BEAM, s.tt, seg=5)
class Biz(Kit):
    id = 'biz'; stone = K.ALMASIK; st = 1.05; roofm = K.ROOFTILE; rooft = 'f0c8b0'; tt = 'b08a68'; marble = K.MARBLE
    def win(s, m, x, y, z, ry, w=.25, h=.46, **k): m.opening(w, h, x, y, z, ry, 'round', K.BRICK, 1.15, 'ecdcc0', .07, .05)
    def dr(s, m, x, z, ry=0, w=.52, h=.86, y=0): m.door(w, h, x, y, z, ry, 'round', K.MARBLE, 1., None, .12, .1, wood='a8743e')
    def cross(s, m, x, y, z, k=1.):
        with m.at(x, y, z, sc=k): m.ball(.04, 0, .03, 0, 8, 6, K.GOLD); m.box(.035, .3, .035, 0, .04, 0, K.GOLD, bev=.008); m.box(.17, .035, .035, 0, .2, 0, K.GOLD, bev=.008)
    def column(s, m, x, z, h, r=.08, y=0):
        with m.at(x, y, z): m.box(r * 3, r, r * 3, mat=K.MARBLE, bev=.01); m.lathe([(r * 1.3, r), (r, r * 2), (r * .86, h - r * 2.6), (r * 1.1, h - r * 2.2), (r * 1.5, h - r)], 10, K.MARBLE); m.box(r * 3.2, r, r * 3.2, 0, h - r, 0, K.MARBLE, bev=.01)
    def arcade(s, m, x0, z0, x1, z1, h, n, y=0, w=.12):
        L = math.hypot(x1 - x0, z1 - z0); st = L / n
        with m.at(x0, y, z0, math.atan2(-(z1 - z0), x1 - x0)):
            for i in range(n + 1): s.column(m, i * st, 0, h * .62, .065)
            for i in range(n):
                with m.at((i + .5) * st, h * .62, -w / 2): a = m.archpts(st * .72, st * .36, 'round', 8); o = [(-st / 2, 0), (-st / 2, h * .38)] + [(-st / 2 + st * j / 6, h * .38) for j in range(1, 6)] + [(st / 2, h * .38), (st / 2, 0)]; q = min(len(a), len(o)); m.ribbon(a[:q] if len(a) == q else a, (o + o[-1:] * 9)[:len(a)] if len(o) != len(a) else o, w, K.BRICK, 1.15, 'ecdcc0')
    def dome(s, m, r, x, y, z, drum=.3, n=8, cross=1., mat=K.ROOFTILE, h=.8, tint=None):
        with m.at(x, y, z):
            m.lathe([(r, 0), (r, drum)], 16, K.ALMASIK, s.st); m.lathe([(r, drum - .04), (r * 1.1, drum), (r * 1.1, drum + .05), (r * 1.02, drum + .07)], 16, K.MARBLE, sharp=True); m.dome(r * 1.03, r * h, 0, drum + .05, 0, 20, 7, mat, tint if tint is not None else s.rooft)
            for i in range(n):
                a = (i + .5) / n * 2 * pi
                if math.sin(a) + math.cos(a) > -.6: m.opening(r * .3, drum * .8, math.sin(a) * r * .985, .03, math.cos(a) * r * .985, a, 'round', K.BRICK, 1.15, 'ecdcc0', .035, .03, sill=False, n=5)
            if cross: s.cross(m, 0, drum + r * h + .04, 0, cross)
    def roof(s, m, w, d, h, x, y, z, axis='x'): m.gable(w, d, h, x, y, z, s.roofm, s.rooft, .16, .07, wall=K.BRICK, wallt=1.1, eave=K.MARBLE, eavet=.95, axis='x' if w >= d else 'z')
    def hall(s, m, w, h, d, rh=.5, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True):
        with m.at(x, y, z):
            m.box(w + .16, .16, d + .16, mat=K.MARBLE, tint=.92); m.box(w, h, d, y=.1, mat=s.stone, tint=s.st, bev=.02); m.box(w + .12, .08, d + .12, 0, h + .04, 0, K.MARBLE)
            n = max(2, round(w / .75))
            if wins:
                for yy in ([.36] if h < 1.5 else [.36, h * .58]):
                    for i in range(n):
                        X = (-.5 + (i + .5) / n) * w
                        if door is None or abs(X - door) > .42 or yy > .5: s.win(m, X, yy, d / 2, 0)
                    for i in range(max(1, round(d / .75))): s.win(m, w / 2, yy, (-.5 + (i + .5) / max(1, round(d / .75))) * d, pi / 2)
            if door is not None: s.dr(m, door, d / 2, y=.12)
            if dome: s.roof(m, w, d, rh, 0, h + .1, 0) if rh else None; s.dome(m, dome, 0, h + .1 + rh * .55, 0)
            else: s.roof(m, w, d, rh, 0, h + .1, 0)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        w = r * 1.8
        with m.at(x, y, z):
            m.box(w * 1.12, .26, w * 1.12, mat=K.ASHLAR, tint='e8dcc4', taper=.04); m.box(w, h, w, mat=s.stone, tint=s.st); m.box(w * 1.16, .09, w * 1.16, 0, h * .56, 0, K.MARBLE); m.box(w * 1.2, .12, w * 1.2, 0, h, 0, K.MARBLE)
            for A in (0, pi / 2): m.opening(.17, .4, math.sin(A) * w / 2, h * .66, math.cos(A) * w / 2, A, 'round', K.BRICK, 1.15, 'ecdcc0', .05, .04)
            if top:
                e = w * .55
                for a, b in (((-e, e), (e, e)), ((e, e), (e, -e)), ((e, -e), (-e, -e)), ((-e, -e), (-e, e))): m.merlons(*a, *b, h + .1, s.stone, s.st, .22, .24, .12, .16)
                if cone: m.box(w * .72, .3, w * .72, 0, h + .1, 0, s.stone, s.st); m.hip(w * .95, w * .95, r * .9 * cone, 0, 0, h + .4, 0, s.roofm, s.rooft, .06, eave=K.MARBLE, eavet=1.); s.cross(m, 0, h + .42 + r * .9 * cone, 0, .8)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h, t, mat=s.stone, tint=s.st, bev=0); m.box(L, .16, t + .1, mat=K.ASHLAR, tint='e8dcc4', bev=0); m.box(L, .06, t + .1, 0, h - .03, 0, K.MARBLE, bev=0); m.merlons(-L / 2, t / 2 - .04, L / 2, t / 2 - .04, h, s.stone, s.st, .24, .24, .12, .2); m.merlons(-L / 2, -t / 2 + .04, L / 2, -t / 2 + .04, h, s.stone, s.st, .24, .24, .12, .2)
    def yard(s, m, x0, z0, x1, z1): a = math.atan2(-(z1 - z0), x1 - x0); L = math.hypot(x1 - x0, z1 - z0); m.box(L, .32, .14, (x0 + x1) / 2, 0, (z0 + z1) / 2, s.stone, s.st, ry=a, bev=0); m.box(L, .05, .2, (x0 + x1) / 2, .32, (z0 + z1) / 2, K.MARBLE, ry=a, bev=.01)
class Ing(Kit):
    id = 'ing'; stone = K.ASHLAR; st = 'dcdad2'; roofm = K.SLATE; rooft = 1.1; tt = '6e4c33'; tip = K.GOLD
    def win(s, m, x, y, z, ry, w=.22, h=.44, **k): m.opening(w, h, x, y, z, ry, 'point', s.stone, 'f0eee6', None, .055, .05)
    def dr(s, m, x, z, ry=0, w=.5, h=.84, y=0): m.door(w, h, x, y, z, ry, 'point', s.stone, 'f0eee6', None, .11, .1, wood='8c5c36')
    def frame(s, m, w, h, d, y, x=0, z=0):
        """ahşap karkas yüzey (+z, +x)"""
        for A, L, D in ((0, w, d), (pi / 2, d, w)):
            with m.at(x, y, z, A):
                Z = D / 2 + .012; n = max(2, round(L / .55)); m.box(L + .06, .08, .05, 0, 0, Z, K.BEAM, s.tt, bev=.01); m.box(L + .06, .08, .05, 0, h - .08, Z, K.BEAM, s.tt, bev=.01); m.box(L, .05, .04, 0, h * .5, Z, K.BEAM, s.tt, bev=.01)
                for i in range(n + 1): m.box(.07, h, .05, -L / 2 + L * i / n, 0, Z, K.BEAM, s.tt, bev=.01)
                for i, sg in ((0, 1), (n - 1, -1)): X0 = -L / 2 + L * i / n; X1 = X0 + L / n; a, b = ((X0, X1) if sg > 0 else (X1, X0)); m.rod((a, .05, Z), (b, h - .05, Z), .028, K.BEAM, s.tt, seg=4)
                for i in range(1 if n > 2 else 0, n - 1 if n > 2 else n): m.opening(.2, h * .34, -L / 2 + L * (i + .5) / n, h * .55, D / 2, 0, 'flat', K.BEAM, s.tt, None, .03, .035, sill=False)
    def roof(s, m, w, d, h, x, y, z, axis='x', wall=K.PLASTER, thick=.1): m.gable(w, d, h, x, y, z, s.roofm, s.rooft, .2, thick, wall=wall, wallt='fbf1dc' if wall == K.PLASTER else s.st, eave=K.BEAM, eavet=s.tt, axis='x' if w >= d else 'z', curve=.18)
    def chimney(s, m, x, y, z, h=.8): m.box(.26, h, .26, x, y, z, K.BRICK, 1.05); m.box(.32, .07, .32, x, y + h - .08, z, s.stone, s.st); m.cyl(.06, .14, x, y + h, z, 8, K.BRICK, .8)
    def hall(s, m, w, h, d, rh=1., x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, chim=True, stone=False):
        with m.at(x, y, z):
            m.box(w + .12, .16, d + .12, mat=K.RUBBLE, tint=s.st)
            if upper and not stone:
                g = h * .5; m.box(w, g, d, y=.1, mat=K.RUBBLE, tint='e6e0d4'); W, D = w + .22, d + .22; m.box(W, h - g, D, 0, g + .1, 0, K.PLASTER, 'fbf1dc', bev=0); s.frame(m, W, h - g, D, g + .1); s.win(m, w / 2, .3, 0, pi / 2)
            else:
                W, D = w, d; m.box(w, h, d, y=.1, mat=s.stone if stone else K.RUBBLE, tint=s.st if stone else 'e6e0d4')
                if wins: s.windows(m, w, h, d, .38 * h, n=0); [s.win(m, X * w, .38 * h, d / 2, 0) for X in (-.34, .34) if w > 1.5]
            s.roof(m, W, D, rh * 1.2, 0, h + .1, 0, wall=K.PLASTER if not stone else s.stone)
            if door is not None: s.dr(m, door, d / 2, y=.12, h=min(.84, h * (.5 if upper and not stone else .8) + .12))
            if chim: s.chimney(m, -W * .3, h + rh * .3, -D * .2, rh * 1.15)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=14, rnd=True):
        with m.at(x, y, z):
            m.lathe([(r * 1.2, 0), (r * 1.06, .35), (r, .45), (r, h)], seg, s.stone, s.st, sharp=True); m.lathe([(r, h - .18), (r * 1.18, h - .02), (r * 1.18, h + .08)], seg, s.stone, 'f0eee6', sharp=True)
            for a, yy in ((.3, .35), (1.25, .62), (.8, .78)): m.opening(.09, .36, math.sin(a) * r, h * yy - .15, math.cos(a) * r, a, 'point', s.stone, 'f0eee6', None, .035, .03, sill=False, n=4)
            if top:
                n = 8
                for i in range(n): a = (i + .5) / n * 2 * pi; m.box(r * .5, .24, .1, math.sin(a) * r * 1.1, h + .08, math.cos(a) * r * 1.1, s.stone, s.st, ry=a, bev=.02)
                if cone: m.lathe([(r * .82, h), (r * .82, h + .36)], seg, s.stone, s.st); m.cone(r * 1.08, r * 2.3 * cone, 0, h + .36, 0, seg, s.roofm, s.rooft, flare=.12); m.ball(.05, 0, h + .36 + r * 2.3 * cone, 0, 8, 6, K.GOLD, sy=1.5)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h, t, mat=s.stone, tint=s.st, bev=0); m.box(L, .18, t + .12, mat=K.RUBBLE, tint=s.st, bev=0); m.box(L, .06, t + .08, 0, h - .03, 0, s.stone, 'f0eee6', bev=0); m.merlons(-L / 2, t / 2 - .04, L / 2, t / 2 - .04, h, s.stone, s.st, .26, .24, .12, .22); m.merlons(-L / 2, -t / 2 + .04, L / 2, -t / 2 + .04, h, s.stone, s.st, .26, .24, .12, .22)
    yard = Vik.yard
class Jap(Kit):
    id = 'jap'; stone = K.RUBBLE; st = 'd4d2cc'; roofm = K.KAWARA; rooft = 1.; tt = '5a3c2a'; red = 'c23a24'
    def win(s, m, x, y, z, ry, w=.34, h=.34, **k): m.opening(w, h, x, y, z, ry, 'flat', K.BEAM, s.tt, None, .04, .04, fill=K.SHOJI, sill=False)
    def dr(s, m, x, z, ry=0, w=.62, h=.8, y=0):
        with m.at(x, y, z, ry): m.plate([(-w / 2, 0), (-w / 2, h), (w / 2, h), (w / 2, 0)], .02, K.SHOJI, 1.05, fl=1); m.box(.07, h + .06, .08, -w / 2, 0, .03, K.BEAM, s.tt); m.box(.07, h + .06, .08, w / 2, 0, .03, K.BEAM, s.tt); m.box(w + .24, .08, .1, 0, h, .04, K.BEAM, s.tt); m.box(w + .1, .1, .3, 0, -.04, .16, K.ASHLAR, .95)
    def roof(s, m, w, d, h, x, y, z, axis='x', over=.42, ridge=None, up=.16, orn=True, cut=1., tint=None):
        big = w >= d; r = (abs(w - d) + min(w, d) * .35) if ridge is None else ridge; m.hip(w + over * 2, d + over * 2, h, r, x, y, z, s.roofm, tint if tint is not None else 1.05, .07, curve=.55, up=up, eave=K.BEAM, eavet='e8d8c0' if False else s.tt, axis='x' if big else 'z', cut=cut, ridged=K.KAWARA, ridget=.75, rr=.045)
        if orn and cut == 1.:
            for sg in (-1, 1):
                X, Z = ((sg * r / 2, 0) if big else (0, sg * r / 2)); m.box(.1 if big else .16, .2, .16 if big else .1, x + X, y + h - .02, z + Z, K.KAWARA, .7, bev=.03)
    def hall(s, m, w, h, d, rh=.7, x=0, z=0, door=0, upper=False, dome=0, y=0, wins=True, base=.26, over=.42):
        with m.at(x, y, z):
            m.box(w + .3, base, d + .3, mat=s.stone, tint=s.st, taper=.05); m.box(w + .34, .06, d + .34, 0, base, 0, K.PLANK, 'c8a078'); b = base + .05; m.box(w, h, d, y=b, mat=K.PLASTER, tint='fffaf0', bev=0); m.box(w + .02, h * .36, d + .02, 0, b, 0, K.PLANK, '8a6a50', bev=0)
            for A, L, D in ((0, w, d), (pi / 2, d, w)):
                with m.at(0, b, 0, A):
                    n = max(2, round(L / .62))
                    for i in range(n + 1): m.box(.075, h, .06, -L / 2 + L * i / n, 0, D / 2 + .015, K.BEAM, s.tt, bev=.01)
                    for yy in (h * .36, h - .07): m.box(L + .06, .06, .05, 0, yy, D / 2 + .018, K.BEAM, s.tt, bev=.01)
                    if wins:
                        for i in range(n):
                            X = -L / 2 + L * (i + .5) / n
                            if A or door is None or abs(X - door) > .4: s.win(m, X, h * .46, D / 2 + .005, 0, L / n * .66, h * .4)
            s.roof(m, w, d, rh, 0, b + h, 0, over=over)
            if door is not None: s.dr(m, door, d / 2 + .02, y=b, h=min(.8, h * .86))
    def tiers(s, m, w, d, n, h=.75, x=0, y=0, z=0, sh=.3, rh=.42, over=.4, wall=K.PLASTER, wt='fffaf0', roof=None, post=None, last=.95, gab=False):
        """üst üste daralan katlar (kale kulesi, pagoda)"""
        with m.at(x, y, z):
            Y = 0
            for i in range(n):
                W, D = w - sh * 2 * i, d - sh * 2 * i; H = h * (1 - .06 * i); m.box(W, H, D, 0, Y, 0, wall, wt, bev=0); p = s.tt if post is None else post
                for A, L, E in ((0, W, D), (pi / 2, D, W)):
                    with m.at(0, Y, 0, A):
                        k = max(2, round(L / .6))
                        for j in range(k + 1): m.box(.07, H, .05, -L / 2 + L * j / k, 0, E / 2 + .012, K.BEAM, p, bev=.01)
                        m.box(L + .05, .07, .06, 0, H * .22, E / 2 + .02, K.BEAM, p, bev=.01)
                        for j in range(k): s.win(m, -L / 2 + L * (j + .5) / k, H * .36, E / 2 + .004, 0, L / k * .55, H * .36)
                Y += H
                if i < n - 1:
                    s.roof(m, W, D, rh, 0, Y, 0, over=over, ridge=abs(W - D), cut=.62, orn=False, tint=roof)
                    if gab and i % 2 == 0: 
                        with m.at(0, Y + .02, D / 2 + over * .1, 0): m.gable(W * .42, .5, .4, 0, .02, 0, s.roofm, 1.05, .06, .05, wall=K.PLASTER, wallt='fffaf0', eave=K.BEAM, eavet=s.tt, axis='z')
                        with m.at(W / 2 + over * .1, Y + .02, 0, pi / 2): m.gable(D * .42, .5, .4, 0, .02, 0, s.roofm, 1.05, .06, .05, wall=K.PLASTER, wallt='fffaf0', eave=K.BEAM, eavet=s.tt, axis='z')
                    Y += rh * .45
                else: s.roof(m, W, D, rh * 1.7 * last, 0, Y, 0, over=over, tint=roof); Y += rh * 1.7 * last
            return Y
    def torii(s, m, x, z, w=1.1, h=1.3, ry=0, y=0):
        with m.at(x, y, z, ry):
            for X in (-w / 2, w / 2): m.rod((X * 1.08, 0, 0), (X, h, 0), .065, K.FLAT, s.red, seg=8); m.cyl(.09, .1, X * 1.08, 0, 0, 8, K.FLAT, '2c2422')
            m.box(w * 1.15, .07, .07, 0, h * .76, 0, K.FLAT, s.red); m.grid(lambda u, v: np.stack([(u - .5) * w * 1.7, h + .12 + .1 * np.abs(2 * u - 1) ** 2.4 - v * .12, .07 + 0 * u], 1), 8, 1, K.FLAT, tint=s.red, out=(0, 0, 1)); m.grid(lambda u, v: np.stack([(u - .5) * w * 1.76, h + .13 + .1 * np.abs(2 * u - 1) ** 2.4, .1 - v * .2], 1), 8, 1, K.FLAT, tint='2c2422', out=(0, 1, 0)); m.box(.07, .2, .05, 0, h * .82, 0, K.FLAT, s.red)
    def lantern(s, m, x, z, y=0, k=1.):
        with m.at(x, y, z, sc=k): m.box(.2, .08, .2, mat=K.ROCK, tint=1.05); m.cyl(.05, .34, 0, .06, 0, 8, K.ROCK, 1.05); m.box(.2, .06, .2, 0, .4, 0, K.ROCK, 1.05); m.box(.13, .14, .13, 0, .45, 0, K.FLAT, (1.6, 1.2, .6), fl=1); m.hip(.34, .34, .15, 0, 0, .59, 0, K.ROCK, 1., .03, curve=.4, eave=K.ROCK, eavet=1.)
    def tower(s, m, r, h, x=0, z=0, cone=1., y=0, top=True, seg=4):
        w = r * 1.75
        with m.at(x, y, z):
            m.box(w * 1.5, h * .42, w * 1.5, mat=s.stone, tint=s.st, taper=w * .2); b = h * .42; m.box(w, h * .42, w, 0, b, 0, K.PLASTER, 'fffaf0', bev=0)
            for A in (0, pi / 2):
                with m.at(0, b, 0, A):
                    for X in (-w / 2, 0, w / 2): m.box(.075, h * .42, .06, X, 0, w / 2 + .01, K.BEAM, s.tt, bev=.01)
                    m.box(w, .07, .06, 0, h * .12, w / 2 + .015, K.BEAM, s.tt, bev=.01); [s.win(m, X, h * .17, w / 2 + .005, 0, w * .3, .3) for X in (-w / 4, w / 4)]
            if top: s.roof(m, w, w, .3, 0, h * .84, 0, over=.26, ridge=0, cut=.5, orn=False); m.box(w * .8, h * .22, w * .8, 0, h * .9, 0, K.PLASTER, 'fffaf0', bev=0); [s.win(m, math.sin(A) * w * .405, h * .94, math.cos(A) * w * .405, A, w * .5, .24) for A in (0, pi / 2)]; s.roof(m, w * .8, w * .8, .55 * cone, 0, h * 1.11, 0, over=.3)
    def wallseg(s, m, L=1., h=1.25, t=.42): m.box(L, h * .45, t + .16, mat=s.stone, tint=s.st, bev=0); m.box(L, h * .55, t * .7, 0, h * .45, 0, K.PLASTER, 'fffaf0', bev=0); m.box(L, .06, t * .8, 0, h * .55, 0, K.BEAM, s.tt, bev=0); m.gable(L - .02, t, .2, 0, h, 0, s.roofm, 1.05, .01, .05, eave=K.BEAM, eavet=s.tt, ridge=True)
    def yard(s, m, x0, z0, x1, z1):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round(L / .16))
        for i in range(n + 1): f = i / n; m.rod((x0 + (x1 - x0) * f, 0, z0 + (z1 - z0) * f), (x0 + (x1 - x0) * f, .46, z0 + (z1 - z0) * f), .028, K.BEAM, 'c8b070', seg=5)
        for y in (.14, .36): m.rod((x0, y, z0), (x1, y, z1), .022, K.BEAM, '8a6a40', seg=5)
KITS = {k.id: k() for k in (Osm, Gok, Vik, Biz, Ing, Jap)}
