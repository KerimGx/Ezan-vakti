"""İlk altı medeniyetin binalarına yaşayan ayrıntılar: baca, sarmaşık, saksı, çamaşır, fener, kilim, tekne, balıklık…"""
from bld import *
_Y = [0.] # eşyaların bastığı zemin (taş döşeli yapılarda yükseltilir)
FL = ('e04838', 'f0c040', 'f4f0ea', 'd860a0', '8a60d0')
def chim(m, x, y, z, h=.7, w=.24, mat=K.PLASTER, tint='f4e8d2', cap=K.ROOFTILE):
    m.box(w, h, w, x, y, z, mat, tint, bev=.02); m.box(w + .07, .05, w + .07, x, y + h - .12, z, mat, tint, bev=.01); m.hip(w + .12, w + .12, w * .55, 0, x, y + h + .06, z, cap, 1., .03) if cap is not None else m.cyl(w * .25, .13, x, y + h, z, 8, K.BRICK, .8)
    if cap is not None: [m.box(.04, .08, .04, x + a * w * .38, y + h, z + b * w * .38, mat, tint, bev=0) for a in (-1, 1) for b in (-1, 1)]
def fbox(m, x, y, z, w=.4, ry=0, c=0, seed=1):
    with m.at(x, y, z, ry):
        m.box(w, .09, .11, 0, 0, .06, K.PLANK, .9, bev=0); g = np.random.default_rng(seed); n = max(3, round(w / .12)); nature.crown(m, [((-.5 + (i + .5) / n) * w, .13, .07, .085) for i in range(n)], K.LEAFC, (.9, 1.05, .8), 1., 4, 1.5, None, sway=.1, y0=0)
        for i in range(n * 3): m.ball(.022, (g.random() - .5) * w * 1.05, .14 + .09 * g.random(), .1 + .07 * g.random(), 5, 3, K.FLAT, FL[(c + i % 2) % 5])
def ivy(m, x, y, z, w=.6, h=1., ry=0, seed=1, n=9, tint=(.86, 1., .74), fl=None):
    """duvara tutunan sarmaşık: altta geniş, yukarı seyrelen yaprak öbekleri"""
    g = np.random.default_rng(seed)
    with m.at(x, y, z, ry):
        p = [((g.random() - .5) * w * (1.05 - .55 * t), .08 + h * t, .03 + .03 * g.random(), .15 - .05 * t) for t in np.linspace(0, 1, n)]; nature.crown(m, p, K.LEAFC, tint, 1.6, 5, 1.55, None, flat=1.1, c0=(0, h * .5, -.5), sway=.06, y0=0)
        for a, b in zip(p, p[2:]): m.rod((a[0], a[1], .015), (b[0], b[1], .015), .012, K.BARK, .9, seg=4, cap=False)
        if fl: [m.ball(.028, q[0] + (g.random() - .5) * .16, q[1] + (g.random() - .5) * .14, .13, 5, 3, K.FLAT, fl) for q in p for _ in range(2)]
def bed(m, x, z, w=.7, d=.24, ry=0, c=0, seed=2):
    """toprak çiçek tarhı"""
    with m.at(x, _Y[0], z, ry): m.box(w, .06, d, 0, 0, 0, K.SOIL, 1., bev=.02); g = np.random.default_rng(seed); n = round(w / .13); nature.crown(m, [((-.5 + (i + .5) / n) * w, .11, (g.random() - .5) * d * .4, .09) for i in range(n)], K.LEAFC, (.92, 1.05, .78), 1., 4, 1.5, None, sway=.15, y0=0); [m.ball(.026, (g.random() - .5) * w, .16 + .08 * g.random(), (g.random() - .5) * d, 5, 3, K.FLAT, FL[(c + i % 3) % 5]) for i in range(n * 4)]
def hedge(m, x, z, w=.8, ry=0, h=.24):
    with m.at(x, _Y[0], z, ry): n = round(w / .16); nature.crown(m, [((-.5 + (i + .5) / n) * w, h * .55, 0, h * .62) for i in range(n)], K.LEAFC, (.78, .92, .7), 1., 6, 1.5, K.LEAF, .5, sway=.12, y0=0)
def laundry(m, x0, z0, x1, z1, h=.95, seed=1):
    [m.rod((x, 0, z), (x, h + .06, z), .022, K.BEAM, seg=5) for x, z in ((x0, z0), (x1, z1))]; m.rod((x0, h, z0), (x1, h, z1), .006, K.LEATHER, 1.3, seg=3, cap=False); L = math.hypot(x1 - x0, z1 - z0); n = max(2, round(L / .26)); a = math.atan2(-(z1 - z0), x1 - x0)
    for i in range(n):
        f = (i + .5) / n; m.box(.17, .26 + .08 * ((i + seed) % 2), .012, x0 + (x1 - x0) * f, h - .27 - .08 * ((i + seed) % 2), z0 + (z1 - z0) * f, K.CLOTH, ('f4efe2', 'b84a3a', '4a7aa8', 'e0c070')[(i + seed) % 4], ry=a, bev=0, fl=2, sway=.35)
def bench(m, x, z, ry=0):
    with m.at(x, _Y[0], z, ry): m.box(.56, .04, .17, 0, .2, 0, K.PLANK, 1.05, bev=0); [m.box(.05, .2, .14, X, 0, 0, K.BEAM, bev=0) for X in (-.2, .2)]
def lamp(m, x, y, z, k=1., c=(1.7, 1.15, .5), cap=K.STEEL):
    with m.at(x, y, z, sc=k): m.cyl(.045, .1, seg=6, mat=K.FLAT, tint=c, fl=1); m.cone(.065, .06, 0, .1, 0, 6, cap, .8); m.cyl(.055, .02, 0, -.02, 0, 6, cap, .8)
def post(m, x, z, h=1.05, k=1.2, arm=.16, y=0):
    y = max(y, _Y[0])
    m.cyl(.026, h, x, y, z, 6, K.BEAM, .8); m.rod((x, y + h - .05, z), (x + arm * .7, y + h - .02, z + arm * .7), .016, K.STEEL, .7, seg=4); lamp(m, x + arm * .7, y + h - .2, z + arm * .7, k)
def cartw(m, x, z, ry=0, k=.8, load=1):
    with m.at(x, _Y[0], z, ry, sc=k): m.box(1., .07, .6, 0, .3, 0, K.PLANK, 1.); [m.box(1., .16, .04, 0, .36, Z, K.PLANK, .95, bev=0) for Z in (-.29, .29)]; [wheel(m, X, .24, .34, .24, .06, 0) for X in (-.28, .28)]; [m.rod((.5, .32, Z), (1.05, .2, Z), .025, K.BEAM) for Z in (-.2, .2)]; m.hay(-.1, 0, .36, .55) if load == 1 else [m.sack(-.25 + .25 * i, 0, .36, .15) for i in range(3)] if load == 2 else [m.barrel(-.24 + .3 * i, 0, .36, .12, .28) for i in range(2)]
def rugv(m, x, y, z, w=.34, h=.5, ry=0, c=1.):  # asılı kilim
    with m.at(x, y, z, ry): m.box(w, h, .02, 0, -h, .03, K.KILIM, c, bev=0); m.rod((-w * .6, 0, .03), (w * .6, 0, .03), .014, K.BEAM, seg=4)
def rugf(m, x, z, w=.5, d=.75, ry=0, y=.012): m.box(w, .02, d, x, y, z, K.KILIM, 1., ry=ry, bev=0)
def steps(m, x, z0, z1, n=4, mat=K.RUBBLE, t=1.05, w=.3): [m.cyl(w * .5 * (.9 + .2 * (i % 2)), .035, x + .07 * (-1) ** i, 0, z0 + (z1 - z0) * i / max(1, n - 1), 7, mat, t) for i in range(n)]
def fishr(m, x, z, ry=0, w=.8, h=.85):
    with m.at(x, 0, z, ry):
        for X in (-w / 2, w / 2): m.rod((X, 0, -.16), (X, h, 0), .022, K.BEAM, seg=5); m.rod((X, 0, .16), (X, h, 0), .022, K.BEAM, seg=5)
        for Y in (h, h * .6): m.rod((-w / 2 - .05, Y, 0), (w / 2 + .05, Y, 0), .016, K.BEAM, seg=4)
        for i in range(6): X = -w * .4 + w * .8 * i / 5; [(m.ball(.035, X, Y - .12, 0, 6, 4, K.STEEL, 'c8b8a0', sy=2.6, sz=.5), m.cone(.03, .06, X, Y - .25, 0, 4, K.STEEL, 'b0a088')) for Y in (h, h * .6)]
def hide(m, x, z, ry=0, k=1.):
    with m.at(x, 0, z, ry, sc=k): [m.rod((X, 0, 0), (X * .9, .95, -.12), .024, K.BEAM, seg=5) for X in (-.36, .36)]; [m.rod((-.42, Y, -.02 - Y * .1), (.42, Y, -.02 - Y * .1), .02, K.BEAM, seg=5) for Y in (.1, .88)]; m.quad((-.27, .18, .0), (.27, .18, .0), (.22, .8, -.07), (-.22, .8, -.07), K.LEATHER, tint='d8a878', out=(0, .1, 1)); [m.rod((sx * .27, Y, 0), (sx * .36, Y + .05, -.02), .006, K.LEATHER, 1.4, seg=3, cap=False) for sx in (-1, 1) for Y in (.25, .5, .72)]
def cauldron(m, x, z, k=1.):
    with m.at(x, 0, z, sc=k): fire(m, 0, 0, 0, .7); [m.rod((math.sin(a) * .3, 0, math.cos(a) * .3), (0, .72, 0), .018, K.BEAM, seg=4) for a in (.4, 2.5, 4.6)]; m.lathe([(.02, .24), (.12, .27), (.15, .36), (.13, .44), (.15, .46)], 9, K.STEEL, .45); m.lathe([(.13, .43), (0, .435)], 9, K.FLAT, 'a87038'); m.rod((0, .46, 0), (0, .7, 0), .008, K.STEEL, .6, seg=3)
def cloths(m, x, z, w=1.2, ry=0, h=1.4, c=('c84030', 'e8c050', '3a70b0', 'f0e8d8')):
    """pazar üstünde renkli flama ipi"""
    with m.at(x, 0, z, ry): [m.rod((X, 0, 0), (X, h, 0), .024, K.BEAM, seg=5) for X in (-w / 2, w / 2)]; n = round(w / .16); y = lambda t: h - .05 - .55 * (t - t * t) * w * .4; [m.rod((-w / 2 + w * i / n, y(i / n), 0), (-w / 2 + w * (i + 1) / n, y((i + 1) / n), 0), .005, K.LEATHER, 1.2, seg=3, cap=False) for i in range(n)]; [m.quad((-w / 2 + w * (i + .1) / n, y((i + .1) / n), 0), (-w / 2 + w * (i + .9) / n, y((i + .9) / n), 0), (-w / 2 + w * (i + .52) / n, y(i / n) - .17, 0), (-w / 2 + w * (i + .48) / n, y(i / n) - .17, 0), K.CLOTH, tint=c[i % len(c)], out=(0, 0, 1), sway=.3) for i in range(n)]
def koi(m, x, z, h=2.1, ry=-.78):
    """koinobori: sazan flamaları"""
    m.cyl(.025, h, x, 0, z, 6, K.BEAM, 1.1); m.ball(.05, x, h + .03, z, 7, 5, K.GOLD)
    with m.at(x, 0, z, ry):
        for i, (c, s) in enumerate((('2f3a50', 1.), ('c83a30', .85), ('3a78b8', .7))):
            y = h - .14 - i * .27; m.loft([(0, y, .03, .055 * s, .06 * s), (0, y - .01, .2 * s, .075 * s, .08 * s), (0, y - .03, .45 * s, .05 * s, .055 * s), (0, y - .05, .62 * s, .02 * s, .02 * s), (0, y - .05, .74 * s, .015 * s, .08 * s)], 7, K.CLOTH, c) if False else None
            L = .72 * s; r = .075 * s
            for sg in (1, -1): m.quad((0, y + r, .03), (0, y + r * .5, L * .7), (0, y - r * .5, L * .7), (0, y - r, .03), K.CLOTH, tint=c, out=(sg, 0, 0), sway=.5); m.quad((0, y + r * .25, L * .68), (0, y + r * .95, L), (0, y - r * .95, L), (0, y - r * .25, L * .68), K.CLOTH, tint=c, out=(sg, 0, 0), sway=.8); m.ball(.018 * s, sg * .004, y + r * .3, .1, 5, 3, K.FLAT, 'f8f4e8')
def choc(m, x, y, z, k=1., c=(1.3, .32, .14)):  # kâğıt fener
    with m.at(x, y, z, sc=k): m.lathe([(.03, -.24), (.075, -.2), (.085, -.12), (.075, -.04), (.03, 0)], 8, K.FLAT, c, fl=1); m.cyl(.034, .025, 0, -.26, 0, 7, K.FLAT, '201612'); m.cyl(.034, .025, 0, -.01, 0, 7, K.FLAT, '201612')
def noren(m, x, y, z, w=.5, ry=0, team=1):
    with m.at(x, y, z, ry): m.rod((-w * .58, 0, .02), (w * .58, 0, .02), .014, K.BEAM, seg=4); [m.box(w / 3 - .012, .26, .012, (i - 1) * w / 3, -.27, .02, K.CLOTH, 1., team=team, bev=0, fl=2, sway=.25) for i in range(3)]
def grove(m, x, z, k=.5, v=0):
    with m.at(x, 0, z, sc=k): nature.bamboo(m, v)
def tree(m, x, z, k=.6, v=0, t=(1., .98, .9)):
    with m.at(x, 0, z, sc=k): nature.oak(m, v, t)
def birch(m, x, z, k=.6, v=0):
    with m.at(x, 0, z, sc=k): nature.birch(m, v)
def spruce(m, x, z, k=.5, v=0):
    with m.at(x, 0, z, sc=k): nature.spruce(m, v)
def pot(m, x, z, k=1., y=0, fl=1):
    with m.at(x, y, z, sc=k): m.lathe([(.09, 0), (.16, .1), (.17, .2), (.12, .27), (.14, .3)], 9, K.BRICK, 'f0b088'); nature.crown(m, [(0, .4, 0, .16)], K.LEAFC, (.9, 1., .8), 1., 6, 1.5, None, sway=.2, y0=.3); fl and [m.ball(.03, math.sin(a) * .13, .44 + .05 * (i % 2), math.cos(a) * .13, 5, 3, K.FLAT, FL[(i + int(abs(x) * 9)) % 5]) for i, a in enumerate(np.linspace(0, 5.4, 6))]
def boat(m, x, z, ry=0, k=1.):
    """çekek yerindeki küçük kayık"""
    with m.at(x, 0, z, ry, sc=k):
        t = np.linspace(-1, 1, 9)
        for sg in (-1, 1):
            for a, b in zip(t, t[1:]):
                w = lambda q: .26 * (1 - abs(q) ** 2.4); h = lambda q: .22 + .26 * abs(q) ** 2.6; A, B = (sg * w(a), h(a), a * .8), (sg * w(b), h(b), b * .8); C, D = (sg * w(b) * .35, .05 + .25 * abs(b) ** 3, b * .72), (sg * w(a) * .35, .05 + .25 * abs(a) ** 3, a * .72)
                m.quad(A, B, C, D, K.PLANK, tint=1.05, out=(sg, 0, 0)); m.quad(A, B, C, D, K.PLANK, tint=.7, out=(-sg, .3, 0)); m.rod(A, B, .018, K.CARVED, 1.3, seg=4, cap=False)
        [m.box(.36, .03, .1, 0, .2, Z, K.PLANK, 1.1, bev=0) for Z in (-.3, .05, .38)]; m.rod((-.3, .3, -.4), (.34, .34, .5), .014, K.BEAM, seg=4); m.box(.07, .05, .9, 0, 0, 0, K.BEAM, .8, bev=0)
def pergola(m, x, z, w=1., d=.6, h=.92, seed=1, grapes=True):
    [m.box(.07, h, .07, x + a * w / 2, 0, z + b * d / 2, K.BEAM, 1.05, bev=.01) for a in (-1, 1) for b in (-1, 1)]; [m.box(w + .16, .05, .05, x, h, z + b * d / 2, K.BEAM, 1.05, bev=0) for b in (-1, 1)]; n = round(w / .2); [m.box(.04, .04, d + .2, x - w / 2 + w * i / n, h + .05, z, K.BEAM, 1.05, bev=0) for i in range(n + 1)]
    g = np.random.default_rng(seed); nature.crown(m, [(x + (g.random() - .5) * w, h + .1, z + (g.random() - .5) * d, .17) for _ in range(9)], K.LEAFC, (.95, 1.05, .72), 1.4, 5, 1.5, None, flat=.5, c0=(x, h - .4, z), sway=.1, y0=.3)
    if grapes: [m.ball(.045, x + (g.random() - .5) * w * .8, h - .06, z + d / 2 * (g.random() * .8 + .2), 5, 4, K.FLAT, '5a2a68', sy=1.6) for _ in range(7)]
def cumba(m, k, x, y, z, w=.7, h=.62, d=.26, ry=0):
    """Osmanlı evinin sokağa taşan cumbası"""
    with m.at(x, y, z, ry):
        m.box(w, h, d, 0, 0, d / 2, K.PLASTER, 'fff3df', bev=.02); [m.rod((X, -.2, 0), (X, .0, d - .04), .03, K.BEAM, k.tt, seg=4) for X in (-w * .38, 0, w * .38)]; [m.box(w + .05, .06, d + .04, 0, Y, d / 2, K.BEAM, k.tt, bev=0) for Y in (-.02, h - .04)]
        [m.opening(.17, .34, X, .15, d, 0, 'flat', K.BEAM, k.tt, None, .03, .03) for X in (-w * .3, 0, w * .3)]; m.opening(.12, .34, w / 2, .15, d / 2, pi / 2, 'flat', K.BEAM, k.tt, None, .03, .03); m.hip(w + .26, d + .3, .16, w * .5, 0, h, d / 2, K.ROOFTILE, 1., .04, eavet=k.tt)
# ---------------------------------------------------------------- medeniyet × bina
def d_house(m, c, v):
    k = S(c)
    if c == 'osm':
        if v == 0: cumba(m, k, .4, 1.08, .82, .72); chim(m, -.35, 2.0, -.25, .62); ivy(m, .96, .1, .15, .6, 1., pi / 2, 3, 8); pot(m, -.75, 1.05, .8); rugv(m, -.62, 1.42, .86, .3, .42); bench(m, .5, 1.05); pot(m, .98, 1.05, .85)
        else: chim(m, -.75, 1.9, -.55, .6); laundry(m, .35, 1.28, 1.25, 1.1, .8); pot(m, -1.15, .8, .9); fbox(m, -.35, 1.02, .55, .5, 0, 0, 2); ivy(m, 1.3, .1, .1, .5, .7, pi / 2, 5, 6)
    elif c == 'gok':
        rugf(m, -.35 if v == 0 else .85, 1.18, .42, .55, .1); cauldron(m, .75 if v == 0 else -.75, 1.18, .85); hide(m, 1.2 if v == 0 else -1.2, .55 if v == 0 else .6, .5 if v == 0 else -.2, .85); S(c).tug(m, -1.2, .2, 1.5, n=2) if v == 0 else m.sack(1.25, -.35, r=.14); m.sack(-.55, -1.2 + 2.4 * (v == 0), r=.12)
    elif c == 'vik':
        fishr(m, .55, 1.15, .1, .7) if v == 0 else hide(m, -.95, 1.0, -.2, .9); [m.shield(X, .72, .5 if v == 0 else 1.16, .13, 0, team=i % 2, tint=1. if i % 2 else 'd8b060') for i, X in enumerate((-.85, .85) if v == 0 else (-.55, .55))]; m.pebbles(6, 1.3, 4 + v, (.05, .11), K.ROCK, 1.05, 1.0); m.anchor('smoke', 0, 1.95, 0); steps(m, 0, .75, 1.25, 3) if v == 0 else None; m.ball(.16, 1.2, .05, .4, 7, 5, K.LEAF, .9, sy=.7, noise=.2, seed=3) if False else spruce(m, 1.22, -.75, .33, v)
    elif c == 'biz':
        if v == 0: pergola(m, .5, 1.12, .9, .5, .85, 3); chim(m, .55, 1.35, -.35, .42, .2, K.BRICK, 1.05); fbox(m, 1.05, .52, -.35, .4, pi / 2, 3, 4); pot(m, -.95, .95, .9)
        else: ivy(m, .45, .1, .08, .4, 1.0, pi / 2, 4, 7, fl='c04890'); pot(m, .3, 1.1, .85); laundry(m, -1.2, .95, -.6, 1.25, .75); chim(m, -.6, 1.75, -.5, .42, .2, K.BRICK, 1.05); awn(m, .85, .82, .7, .72, .42, '7a3a78')
    elif c == 'ing':
        ivy(m, .55, .12, .77 if v == 0 else .67, .55, .8, 0, 6 + v, 8, (.78, .98, .66)); bed(m, 1.1 if v == 0 else .95, .35, .8, .22, pi / 2, 3 * v, 3); steps(m, -.35 if v == 0 else 0, .95, 1.35, 3, K.COBBLE, 1.1); fbox(m, .2 if v == 0 else -.4, 1.0, .88 if v == 0 else .8, .42, 0, v * 2, 5); laundry(m, .45, 1.3, 1.3, 1.15, .75, v) if v == 0 else bench(m, .6, 1.0); hedge(m, -1.0, .55, .7, pi / 2) if v else None
    elif c == 'jap':
        [choc(m, X, .86 if v == 0 else .98, .72, .95) for X in ((-.8, .8) if v == 0 else (-.6, .6))]; steps(m, -.32 if v == 0 else 0, 1.0, 1.42, 3, K.ROCK, 1.1); noren(m, -.32 if v == 0 else 0, .8 if v == 0 else .82, .5, .46); (grove(m, -1.2, -.1, .5, 1) if v == 0 else koi(m, -.95, 1.0, 1.9)); m.kaya((.2) * 1.1, .55, .05, 1.2, K.ROCK, 1.1, .7, n=13, seed=4, pah=.08, ry=4); m.kaya((.13) * 1.1, .82, .03, 1.28, K.ROCK, 1., .8, n=13, seed=6, pah=.08, ry=6)
def awn(m, x, z, w=.8, y=.95, d=.5, tint=1., team=0): m.quad((x - w / 2, y + .16, z - d / 2), (x + w / 2, y + .16, z - d / 2), (x + w / 2, y, z + d / 2), (x - w / 2, y, z + d / 2), K.CLOTH, team=team, tint=tint, out=(0, 1, .2)); [m.rod((x + sx * w / 2, 0, z + d / 2), (x + sx * w / 2, y, z + d / 2), .02, K.BEAM, seg=5) for sx in (-1, 1)]
def d_mill(m, c):
    cartw(m, .15, 1.28, .1, .62, 1 if c != 'jap' else 2); (ivy(m, .62, .1, .62, .5, .9, pi / 4, 5, 8) if c in ('osm', 'ing', 'biz') else None); (pot(m, -1.25, .5, .85) if c in ('osm', 'biz') else spruce(m, -1.2, -.9, .4) if c == 'vik' else None); (choc(m, .55, .82, .55), choc(m, -.9, .82, .55)) if c == 'jap' else None; bed(m, 1.05, -.35, .8, .24, pi / 2, 1) if c in ('ing', 'osm') else None
def d_lumber(m, c):
    post(m, -1.25, .35, 1.0); m.logs(-1.2, -.95, 2, .7, .09, pi / 2); [m.box(.2 + .05 * (i % 3), .012, .08, .6 + .13 * i, .003, 1.25 - .09 * (i % 4), K.BEAM, 1.3, ry=i * 1.3, bev=0) for i in range(6)]; m.crate(.55, -.35, a=.26); {'osm': tree, 'biz': cyp}.get(c, lambda *a: None)(m, 1.25, -1.15, .5) if c in ('osm', 'biz') else spruce(m, 1.28, -1.1, .42) if c in ('vik', 'jap') else birch(m, 1.28, -1.1, .42)
def d_mine(m, c):
    post(m, .62, .2, .95); post(m, -.68, .35, .9, arm=-.12); m.barrel(-.95, .95); m.crate(-1.2, .85, a=.24); [m.box(.03, .5, .03, .72 + .1 * i, 0, -.02, K.BEAM, bev=0, rz=0) if False else m.rod((.75 + .1 * i, 0, .08), (.66 + .1 * i, .55, -.1), .016, K.BEAM, seg=4) for i in range(2)]; [m.rod((.56 + .1 * i, .5, -.12), (.78 + .1 * i, .58, -.08), .018, K.STEEL, .8, seg=4) for i in range(2)]
def d_barracks(m, c):
    z = {'gok': -.08, 'jap': -.02, 'vik': .08}.get(c, -.18); X0 = -.45 if c == 'gok' else -.15
    [m.torch(X0 + sx * .42, .62, z + .02) for sx in (-1, 1)]; [m.shield(X0 + X, .78 if c != 'jap' else .7, z + .04, .13, 0, team=i % 2, tint=1. if i % 2 else {'osm': 'd8a040', 'biz': 'c8b070', 'ing': 'e8e4d8', 'jap': '30343c'}.get(c, 'd8b060')) for i, X in enumerate((-1.05, -.78) if c != 'gok' else (-.85, .85))]; cauldron(m, 1.35, 1.35, .75); bench(m, .0, 1.5, .1); post(m, -1.72, 1.0, 1.25)
    if c in ('osm', 'biz'): cyp(m, 1.62, -.1, .6) if c == 'biz' else pot(m, 1.45, -.1, 1.)
    elif c == 'ing': ivy(m, .75, .1, -.03, .7, .9, 0, 9, 9, (.78, .98, .66))
    elif c == 'jap': [choc(m, -.1 + X, .92, .0, 1.1) for X in (-.7, .7)]; grove(m, 1.62, -.2, .46, 2)
    elif c == 'vik': [m.shield(X, .75, .1, .13, 0, team=i % 2, tint=1. if i % 2 else 'd8b060') for i, X in enumerate((.5, .8, 1.1))]; spruce(m, -1.62, -1.65, .5)
    elif c == 'gok': rugf(m, -.45, .25, .5, .6); hide(m, 1.45, -.1, .5, .8)
def d_archery(m, c):
    [m.cyl(.09, .3, -1.6 + .22 * i, 0, .45 + .05 * i, 8, K.LEATHER, 1.1) for i in range(3)]; [m.rod((-1.6 + .22 * i + .03 * (j - 1), .1, .45 + .05 * i), (-1.6 + .22 * i + .06 * (j - 1), .55, .45 + .05 * i), .008, K.PLANK, 1.2, seg=3) for i in range(3) for j in range(3)]; bench(m, -.2, .2); post(m, .95, -.2, 1.2); [m.rod((X - .1 + .05 * j, .55 + .06 * (j % 2), .98 + .1 * (i % 2)), (X - .13 + .05 * j, .58 + .06 * (j % 2), 1.25), .008, K.PLANK, 1.2, seg=3) for i, X in enumerate((-1.2, -.3, .6)) for j in range(4)]
    {'osm': lambda: (tree(m, -1.55, -1.5, .5), pot(m, -1.5, -.1)), 'gok': lambda: (rugf(m, -.55, .15, .5, .6), hide(m, .45, -.45, .4, .85)), 'vik': lambda: (spruce(m, -1.6, -1.55, .5), fishr(m, .5, -.3, .3, .6)), 'biz': lambda: (cyp(m, -1.65, -.1, .7), pot(m, .45, -.15)), 'ing': lambda: (ivy(m, -1.25, .1, -.38, .5, .8, 0, 4, 8, (.78, .98, .66)), bed(m, -.2, -.22, .6, .2)), 'jap': lambda: ([choc(m, -.55 + X, .92, -.3) for X in (-.7, .7)], grove(m, -1.6, -1.6, .42, 1))}[c]()
def d_stable(m, c):
    [rugv(m, X, .47, 1.84, .3, .36) for X in (-.9, 1.1)] if c in ('osm', 'gok') else [m.box(.26, .14, .16, X, .4, 1.8, K.LEATHER, .9, bev=.05) for X in (-.9, 1.1)]; cartw(m, -.55, -.05 + .02, .15, .6, 1) if False else None; post(m, -.2, -.1, 1.2); m.sack(.35, -.1); m.sack(.58, -.02); wheel(m, -1.72, .3, -.12, .28, .07, .3)
    {'osm': lambda: (tree(m, -1.6, 1.0, .5), pot(m, -.55, -.05)), 'gok': lambda: (cauldron(m, -1.4, .5, .8), rugf(m, -1., .1, .45, .55)), 'vik': lambda: (hide(m, -1.4, .55, -.2, .9), spruce(m, -1.66, -1.66, .45)), 'biz': lambda: (cyp(m, -1.6, .3, .7), amph(m, -.5, -.05), amph(m, -.35, .08, .8)), 'ing': lambda: (ivy(m, -1.6, .1, -.18, .4, .9, 0, 8, 7, (.78, .98, .66)), hedge(m, -1.4, .75, .7)), 'jap': lambda: ([choc(m, -1.1 + X, .95, -.12) for X in (-.45, .45)], bonsai(m, -1.5, .5))}[c]()
def d_siege(m, c):
    post(m, -1.6, 1.1, 1.3); cauldron(m, .75, .75, .8); m.barrel(-1.62, .55); m.barrel(-1.4, .45, r=.11); [m.rod((-1.7 + .08 * i, 0, -.2), (-1.62 + .08 * i, 1.0 + .06 * (i % 2), -.55), .024, K.BEAM, seg=4) for i in range(4)]; m.box(.9, .05, .4, .55, .38, 1.55, K.PLANK, 1.05, bev=0); [m.box(.05, .38, .3, .55 + X, 0, 1.55, K.BEAM, bev=0) for X in (-.36, .36)]; m.box(.3, .015, .24, .45, .43, 1.55, K.CLOTH, 'f0e4c4', ry=.2, bev=0); m.rod((.72, .44, 1.45), (.85, .5, 1.62), .02, K.STEEL, .8, seg=4)
    {'jap': lambda: grove(m, 1.62, -1.62, .38), 'vik': lambda: spruce(m, 1.66, .8, .4), 'biz': lambda: cyp(m, 1.7, .85, .7), 'ing': lambda: birch(m, 1.66, .8, .42), 'osm': lambda: tree(m, 1.62, .75, .42), 'gok': lambda: hide(m, 1.55, .9, .5)}[c]()
def d_smith(m, c):
    post(m, -1.25, .55, 1.1); [m.torch(-.5 + X, .6, .32) for X in (-.42,)]; m.box(.5, .24, .26, .1, 0, 1.15, K.PLANK, .85, bev=.02); m.box(.42, .02, .18, .1, .235, 1.15, K.FLAT, '3f7f9a', bev=0); [m.rod((-.15 + .12 * i, .05, .42), (-.2 + .12 * i, .72, .34), .014, K.STEEL, 1.1, seg=4) for i in range(3)]; m.crate(1.25, .1, a=.26); [m.ball(.05, .45 + .09 * (i % 3), .04 + .06 * (i // 3), 1.35, 5, 4, K.ORE, .5, noise=.2, seed=i) for i in range(5)]
    {'osm': lambda: (ivy(m, -1.0, .1, .31, .35, .8, 0, 6, 6), pot(m, .15, .5, .8)), 'gok': lambda: rugf(m, -.45, .7, .4, .4), 'vik': lambda: m.shield(-.95, .72, .34, .13, 0), 'biz': lambda: (amph(m, .1, .55), pot(m, -1.3, 1.1, .9)), 'ing': lambda: ivy(m, -1.0, .1, .34, .4, .8, 0, 6, 7, (.78, .98, .66)), 'jap': lambda: [choc(m, -.5 + X, .86, .35) for X in (-.55, .55)]}[c]()
def d_market(m, c):
    cloths(m, -.45, 1.32, 1.5, .12, 1.45); [lamp(m, X, .82, Z, 1.3) for X, Z in ((-1.15, .98), (.25, 1.33), (1.12, -.05))]; [m.lathe([(.12, 0), (.13, .09), (.02, .2)], 8, K.FLAT, t) if False else (m.cyl(.11, .07, -.1 + .26 * i, 0, 1.62, 8, K.HAY, .9), m.cone(.09, .1, -.1 + .26 * i, .06, 1.62, 8, K.FLAT, t)) for i, t in enumerate(('d86820', 'c8a020', '9a2a20', '6a8a30'))]; cartw(m, 1.2, .72, -.5, .5, 2 if c != 'vik' else 3)
    {'osm': lambda: ([rugv(m, -.35 + X, .88, -.33, .3, .5) for X in (-.46, .46)], pot(m, -1.6, -.1), pot(m, .95, -.2)), 'gok': lambda: ([rugf(m, X, Z, .4, .6, .2) for X, Z in ((-.6, .15), (.05, .25))], cauldron(m, .5, .3, .7)), 'vik': lambda: (fishr(m, .35, .05, .1, .7), hide(m, -1.5, .0, -.1, .8)), 'biz': lambda: ([amph(m, .5 + .2 * i, .05 + .05 * (i % 2), 1. - .1 * i) for i in range(4)], pot(m, -1.6, -.1)), 'ing': lambda: (fbox(m, -.4, .8, -.3, .6, 0, 1), pot(m, -1.6, -.1), ivy(m, .65, .1, -.45, .4, 1., 0, 5, 7, (.78, .98, .66))), 'jap': lambda: ([choc(m, -.4 + X, .84, -.34, 1.15) for X in (-1., -.35, .35, 1.)], noren(m, -.4, .82, -.44, .6), koi(m, 1.7, -.75, 2.2))}[c]()
def d_temple(m, c):
    if c == 'osm': cyp(m, -1.5, -.6, 1.1); cyp(m, -1.55, .35, .95); bed(m, 1.45, 1.42, .4, .22, 0, 3); bench(m, .75, 1.55); [lamp(m, -.1 + (i - 1) * .73, .72, .95, 1.2) for i in range(3)]; fountain(m, .55, 1.5) if False else None
    elif c == 'gok': rugf(m, -.1, .35, .5, .7, .5); m.pebbles(10, 1.5, 7, (.05, .1), K.ROCK, 1.05, 1.2); birch(m, -1.55, -1.5, .5)
    elif c == 'vik': runestone(m, -1.45, 1.4, -.2); steps(m, 0, 1.6, 1.85, 2); spruce(m, 1.65, -1.6, .5); spruce(m, -1.7, -1.4, .42); [m.shield(X, .72, 1.08, .14, 0, team=i % 2) for i, X in enumerate((-.85, .85))]; post(m, .85, 1.7, 1.1)
    elif c == 'biz': bed(m, 0, 1.45, .9, .24, 0, 3); [pot(m, X, 1.05, .9, .14) for X in (-.6, .6)]; [m.rod((X, .14, 1.2), (X, .95, 1.2), .03, K.MARBLE, 1.) for X in ()]; bench(m, -.75, 1.42); [lamp(m, X, .8, .98, 1.1) for X in (-.42, .42)]
    elif c == 'ing': ivy(m, .92, .1, -.05, .5, 1.2, pi / 2, 3, 9, (.78, .98, .66)); hedge(m, .15, 1.62, .9); hedge(m, 1.65, .2, .9, pi / 2); tree(m, 1.4, -1.45, .55, 0, (.8, .95, .75)); steps(m, .15, 1.15, 1.45, 3, K.COBBLE, 1.1); bed(m, .75, 1.15, .4, .2, 0, 2); grave(m, 1.55, 1.55); post(m, -.35, 1.62, 1.1)
    elif c == 'jap': [choc(m, -.1 + X, .82, 1.0, 1.1) for X in (-.55, .55)]; steps(m, -.1, 1.15, 1.75, 4, K.ROCK, 1.1); grove(m, -1.6, -1.55, .45, 1); m.rod((-.62, 1.0, 1.55), (.42, 1.0, 1.55), .03, K.HAY, 1.1); [m.box(.05, .14, .01, -.45 + .22 * i, .84, 1.56, K.FLAT, 'f8f6f0', bev=0, fl=2, sway=.4) for i in range(5)]; m.kaya((.16) * 1.1, 1.5, .05, 1.5, K.ROCK, 1.1, .9, n=13, seed=2, pah=.08, ry=2)
def d_castle(m, c):
    q = {'osm': 1.6, 'gok': 1.95, 'vik': 1.6, 'biz': 1.75, 'ing': 1.7, 'jap': 1.6}[c]; f = 2.28 if c != 'gok' else 2.6
    [m.torch(X, .95, f - .06) for X in (-.55, .55)]
    if c == 'osm': cyp(m, -1.05, 2.42, .7); cyp(m, 1.05, 2.42, .7); [m.flag(X, 2.55, 1.75, .8, .4, .24, pi if X < 0 else 0, shape='pennon') for X in (-.5, .5)]; steps(m, 0, 2.55, 2.75, 2, K.COBBLE); m.rack(.0, .95, 0); [m.crate(-1., .8 + .3 * i, a=.26) for i in range(2)]; ivy(m, 2.02, .1, .4, .7, 1.2, pi / 2, 5, 9)
    elif c == 'gok': cauldron(m, 1.0, 1.1, .8) if False else rugf(m, 0, 1.35, .6, .9, 0, .52); hide(m, 1.35, 2.62, .1, .8); [m.flag(X, .45, 1.2, 2., .6, .36) for X in (-1.45, 1.45)]
    elif c == 'vik': spruce(m, 2.2, 2.2, .45); boat(m, -1.75, 2.4, 1.3, .95) if False else fishr(m, 1.75, 2.45, .5, .8); m.flag(1.15, .5, .85, 2.4, .7, .42, shape='pennon'); [m.barrel(-1.1 + .26 * i, 1.1, .5) for i in range(2)]; steps(m, 0, 2.5, 2.75, 2)
    elif c == 'biz': [cyp(m, X, 2.45, .75) for X in (-1.15, 1.15)]; [m.flag(X, 2.6, 1.95, .9, .42, .26, pi if X < 0 else 0) for X in (-.68, .68)]; ivy(m, 2.12, .1, .5, .7, 1.2, pi / 2, 5, 9); pot(m, -.5, 2.6, 1.); pot(m, .5, 2.6, 1.)
    elif c == 'ing': ivy(m, 2.06, .1, -.3, .9, 1.4, pi / 2, 5, 11, (.78, .98, .66)); ivy(m, -1.2, .1, 1.96, .5, 1.1, 0, 6, 8, (.78, .98, .66)); m.box(1.0, .08, .7, 0, .01, 2.55, K.PLANK, .9, bev=0); [m.rod((X, 1.5, 2.12), (X * .95, .1, 2.85), .012, K.CHAIN, 1., seg=4) for X in (-.46, .46)]; [m.flag(X, 3.35, 1.95, .55, .36, .22, shape='pennon') for X in ()]; hedge(m, -1.15, 2.5, .5); hedge(m, 1.15, 2.5, .5)
    elif c == 'jap': [choc(m, X, 1.95, 2.02, 1.2) for X in (-.55, .55)]; [m.flag(X, 1.1, 2.0, 1.7, .26, .8, shape='nobori') if False else None for X in ()]; grove(m, 2.1, 2.25, .36, 2); nature_pine(m, -2.0, 2.3, .4); [m.kaya((.14 - .03 * i) * 1.1, 1.2 + .24 * i, .03, 2.55, K.ROCK, 1.1, .9, n=13, seed=i, pah=.08, ry=i) for i in range(2)]
def nature_pine(m, x, z, k=.5, v=0):
    with m.at(x, 0, z, sc=k): nature.pine(m, v)
def d_tc(m, c, t):
    if c == 'osm': [lamp(m, -.2 + (i - 1.5) * .74, .86, 1.05, 1.2) for i in range(4)]; cyp(m, -2.05, -.4, .9); pot(m, -1.85, .5, 1., .14); pot(m, .2, 1.75, .9, .14); bench(m, -.7, 1.85); cartw(m, 1.6, 2.0, .3, .6, 2); (bed(m, -.6, 2.15, .8, .22, 0, 3), cyp(m, -2.1, .3, .75), ivy(m, 1.27, .15, -1.0, .6, 1.1, pi / 2, 4, 8)) if t > 1 else None; [rugv(m, 1.27, 1.2, Z, .36, .6, pi / 2) for Z in (.35,)] if t > 1 else None
    elif c == 'gok': rugf(m, -.2, 2.2 - .75, .5, .5, 0, .012) if False else None; hide(m, 2.0, .3, .6, .9); cartw(m, 1.55, 2.05, .4, .6, 2); m.sack(-1.75, .9); m.sack(-1.95, 1.05); [rugv(m, X, 1.1, 1.34, .3, .55) for X in (-.95, .55)]; post(m, -1.5, 2.1, 1.3); rugf(m, .55, 2.25, .45, .6, .3)
    elif c == 'vik': fishr(m, 1.6 if t < 2 else .2, 2.15, .1, .9); boat(m, -1.55, 2.2, 1.45, .8) if t > 1 else hide(m, -1.0, 1.55, -.1, .9); post(m, .75, 2.2, 1.3); spruce(m, -2.15, -1.6, .55); spruce(m, 2.25, -1.4, .48); steps(m, 0, 1.75, 2.3, 4)
    elif c == 'biz': [pot(m, X, 1.45, 1., .16) for X in (-1.2, 1.2)]; [amph(m, 1.75 + .2 * i, .4, 1. - .1 * i) for i in range(2)]; bench(m, -1.0, 1.95); [lamp(m, -1.2 + i * .6, .85, 1.1, 1.1) for i in range(5)]; [bed(m, X, 2.12, .6, .2, 0, 2) for X in (-.85, .85)] if t > 1 else None; awn(m, 1.9, .85, .7, .85, .5, '7a3a78')
    elif c == 'ing': ivy(m, 1.0, .1, .22, .6, 1.1, 0, 4, 9, (.78, .98, .66)); bed(m, -1.75, .85, .5, .22, 0, 1) if t < 2 else hedge(m, -1.2, 1.55, .6); post(m, -.2, 2.1, 1.3); post(m, -1.6, 2.05, 1.3) ; cartw(m, .9, 2.1, .1, .55, 3) if t < 2 else pot(m, .75, 2.1, 1.); fbox(m, -1.45, 1.05, .32, .5, 0, 2); bench(m, .45, 1.2); tree(m, 2.05, -1.8, .5, 0, (.9, 1., .8))
    elif c == 'jap': [choc(m, X, 1.38, 1.5, 1.3) for X in (-.5, .5)]; steps(m, 0, 2.1, 2.35, 2, K.ROCK, 1.1); koi(m, -2.0, 1.7, 2.8); grove(m, 2.05, -1.9, .5, 1); bonsai(m, 1.6, 1.65, 1.1); noren(m, 0, 1.36, 1.44, .9); [choc(m, X, 1.3, .55, 1.) for X in (-1.3, 1.3)]
def d_wonder(m, c):
    if c == 'osm': [cyp(m, X, Z, 1.05) for X, Z in ((-1.7, 2.55), (1.7, 2.55), (2.6, .7), (2.6, -.9))]; [bed(m, X, 2.62, .6, .22, 0, 3) for X in (-1., 1.)]; [lamp(m, (i - 2) * .84, .92, 1.5, 1.3) for i in range(5)]; rugf(m, 0, 2.05, .5, .4, 0, .21)
    elif c == 'gok': [brazier(m, X, 1.75, .3) for X in (-1.7, .5)]; rugf(m, -.6, .0, .7, .9, 0, .31); birch(m, 2.4, -2.2, .7); [m.shield(-.6 + X, 1.2, -.36, .16, 0, team=i % 2) for i, X in enumerate((-1.1, 1.1))]
    elif c == 'vik': [runestone(m, X, 2.75, .1 * X) for X in (-1.6, 1.6)]; [m.torch(X, 1.3, 2.72) for X in (-.55, .55)]; [m.shield(X, 1.05, 2.06, .18, 0, team=i % 2, tint=1. if i % 2 else 'd8b060') for i, X in enumerate((-1.7, -1.25, 1.25, 1.7))]; [m.shield(2.06, 1.05, Z, .18, pi / 2, team=i % 2, tint=1. if i % 2 else 'd8b060') for i, Z in enumerate((-1.5, -.9, -.3, .3, .9, 1.5))]; [spruce(m, X, Z, .6, i % 2) for i, (X, Z) in enumerate(((2.75, -2.6), (-2.75, 2.5)))]
    elif c == 'biz': [cyp(m, X, 2.55, .95) for X in (-2.2, 2.2)] if False else None; [bed(m, X, 2.62, .8, .24, 0, 3) for X in (-1.1, 1.1)]; [pot(m, X, 2.62, 1., .2) for X in (-.45, .45)]; fountain(m, 2.35, 2.3) if False else None; [cyp(m, 2.65, Z, .85) for Z in (-1.6, -.2, 1.1)]
    elif c == 'ing': [hedge(m, X, 2.72, .9) for X in (-1.9, 1.9)]; [bed(m, X, 2.72, .5, .22, 0, 1) for X in (-1., 1.)]; [post(m, X, 2.65, 1.4, y=.16) for X in (-.62, .5)]; ivy(m, 1.79, .15, -.9, .7, 1.5, pi / 2, 7, 10, (.78, .98, .66)); tree(m, 2.45, -2.4, .7, 0, (.85, .98, .75))
    elif c == 'jap': [choc(m, X, 1.42, 1.62, 1.3) for X in (-1.2, -.4, .4, 1.2)]; [choc(m, 1.66, 1.42, -.3 + Z, 1.3) for Z in (-1., 0, 1.)]; grove(m, 2.45, -2.3, .55, 2); [m.kaya((.2 - .04 * i) * 1.1, 2.35 - .25 * i, .42, 2.3, K.ROCK, 1.1, .9, n=13, seed=i, pah=.08, ry=i) for i in range(2)]; bonsai(m, 1.3, 1.9, 1.2, y=.4)
def brazier(m, x, z, y=0):
    with m.at(x, y, z): m.lathe([(.1, .1), (.19, .16), (.2, .34), (.24, .37)], 10, K.GOLD, .8); [m.rod((math.sin(a) * .13, 0, math.cos(a) * .13), (math.sin(a) * .12, .16, math.cos(a) * .12), .025, K.GOLD, .7, seg=5) for a in (0, 2.1, 4.2)]; m.cone(.15, .3, 0, .33, 0, 7, K.FLAT, (1.6, .8, .2), fl=1); m.cone(.08, .24, 0, .36, 0, 6, K.FLAT, (1.6, 1.4, .6), fl=1)
D = {'house': lambda m, c: d_house(m, c, 0), 'house2': lambda m, c: d_house(m, c, 1), 'mill': d_mill, 'lumber': d_lumber, 'mine': d_mine, 'barracks': d_barracks, 'archery': d_archery, 'stable': d_stable, 'siege': d_siege, 'smith': d_smith, 'market': d_market, 'temple': d_temple, 'castle': d_castle, 'tc1': lambda m, c: d_tc(m, c, 1), 'tc2': lambda m, c: d_tc(m, c, 2), 'tc3': lambda m, c: d_tc(m, c, 3), 'wonder': d_wonder}
ZEM = {('osm', 'tc'): .14, ('osm', 'temple'): .12, ('osm', 'wonder'): .2, ('biz', 'tc'): .16, ('biz', 'temple'): .14, ('biz', 'wonder'): .2, ('ing', 'tc'): .1, ('ing', 'wonder'): .16}
def dress(m, c, n): f = D.get(n); _Y[0] = ZEM.get((c, n[:2] if n[:2] == 'tc' else n), 0.); f and f(m, c); _Y[0] = 0.
