"""Ağaçlar, kaynaklar, süsler, efekt modelleri."""
from kit import *
import units
def crown(m, pts, mat, tint, H, noise=.2, sh=1.):
    for i, (x, y, z, r) in enumerate(pts):
        n0 = len(m.parts); c = col(tint) * (1 + .1 * math.sin(i * 2.4)); m.ball(r, x, y, z, 9, 7, mat, c, sy=.86 * sh, noise=noise, seed=i + int(abs(x) * 100), fl=2)
        p = m.parts[n0]; p[4][:, 3] = np.clip((p[0][:, 1] - .5) / H, 0, 1) * .6; g = np.clip((p[0][:, 1] - (y - r)) / (2 * r), 0, 1)[:, None]; p[3][:] = p[3] * (.62 + .5 * g)
        # silueti kıran yaprak pulları
        gr = np.random.default_rng(i * 13 + int(abs(z) * 90)); k = int(70 * r); u = gr.uniform(-.55, 1, k); a = gr.uniform(0, 6.283, k); D = np.stack([np.sqrt(1 - u * u) * np.sin(a), u, np.sqrt(1 - u * u) * np.cos(a)], 1); C = D * r * (1, .86 * sh, 1) * gr.uniform(.93, 1.06, (k, 1)) + (x, y, z); T1 = nrm(np.cross(D, gr.normal(size=(k, 3)))); T2 = nrm(np.cross(D, T1) + D * gr.uniform(-.2, .9, (k, 1))); L = gr.uniform(.085, .15, (k, 1)); W = L * .55
        P = np.stack([C - T1 * W, C + T2 * L, C + T1 * W, C - T2 * L * .5], 1).reshape(-1, 3); N = np.repeat(nrm(D * .8 + (0, .5, 0)), 4, 0); q = np.arange(k)[:, None] * 4; F = np.concatenate([q + (0, 1, 2), q + (0, 2, 3)]); hh = np.repeat((.75 + .45 * np.clip((D[:, 1] + 1) / 2, 0, 1)) * gr.uniform(.85, 1.2, k), 4)[:, None]
        uv = np.tile([[0, 0], [.12, .12], [.24, 0], [.12, -.1]], (k, 1)) + np.repeat(gr.uniform(0, 1.3, (k, 2)), 4, 0); m.add(P, N, uv, F, mat, tint=np.asarray(c) * hh, fl=2); m.parts[-1][4][:, 3] = np.clip((P[:, 1] - .5) / H, 0, 1) * .75
def oak(m, v=0, tint='ffffff', mat=K.LEAF):
    g = np.random.default_rng(v + 5); m.loft([(0, 0, 0, .15, .15), (.02, .12, 0, .1, .1), (.04, .6, .02, .08, .08), (0, 1.0, 0, .05, .05)], 7, K.BARK, 1.1); [m.rod((.03, .6 + .1 * i, 0), (math.sin(a) * .42, 1.1 + .06 * i, math.cos(a) * .42), .045, K.BARK, 1., .02, 5) for i, a in enumerate((.4, 2.5, 4.6))]
    pts = [(math.sin(a) * .42, 1.2 + g.random() * .2, math.cos(a) * .42, .42 + g.random() * .1) for a in np.linspace(0, 5.03, 5) + g.random()] + [(.05, 1.62, .0, .5), (g.random() * .2 - .1, 1.25, .05, .5)]; crown(m, pts, mat, tint, 1.6)
def pine(m, v=0): 
    m.loft([(0, 0, 0, .12, .12), (0, .1, 0, .08, .08), (.03, 1.2, 0, .055, .055), (.03, 1.9, 0, .03, .03)], 7, K.BARK, 'e8b898'); g = np.random.default_rng(v + 20); pts = [(math.sin(a) * .34, 1.35 + .3 * (i % 2), math.cos(a) * .34, .34) for i, a in enumerate(np.linspace(0, 5.03, 5) + g.random())] + [(.03, 1.95, 0, .36), (.1, 1.6, .1, .36)]; crown(m, pts, K.NEEDLE, 'd8e0a8', 1.9, .25, .7)
def spruce(m, v=0, snow=False):
    m.cyl(.075, .5, seg=7, mat=K.BARK, tint=.9); n = 5; H = 2.5 + .2 * v; g = np.random.default_rng(v)
    for i in range(n):
        t = i / n; r = (.66 - .5 * t) * (1 + .05 * g.random()); y = .32 + t * H * .8; h = H * .34 * (1 - t * .35); n0 = len(m.parts); sg = 13
        for layer in range(2 if snow else 1):
            u, vv = [q.ravel() for q in np.meshgrid(np.linspace(0, 1, sg + 1), np.linspace(0, 1, 4))]; a = u * 2 * pi + i; jag = 1 + .13 * np.where((np.round(u * sg).astype(int) % 2) == 0, 1, -1) * vv; ww = vv * (.72 if layer else 1); rr = r * ww ** .9 * jag + layer * .012; yy_ = y + h * (1 - ww) - .1 * ww * (jag - .87) + layer * .035
            P = np.stack([np.sin(a) * rr, yy_, np.cos(a) * rr], 1); N = nrm(np.stack([np.sin(a), np.full(len(a), .75), np.cos(a)], 1)); k = np.arange(sg * 3); q = (k // sg) * (sg + 1) + k % sg; F = np.concatenate([np.stack([q, q + 1, q + sg + 2], 1), np.stack([q, q + sg + 2, q + sg + 1], 1)]); c = np.outer(.62 + .5 * vv, col('c8d8b0' if not layer else 'ffffff')); m.add(P, N, np.stack([u * 2 * pi * r, vv * h], 1), F, K.NEEDLE if not layer else K.FLAT, tint=c if not layer else np.outer(.9 + .15 * vv, col('f4f8ff')), fl=2, sway=.1 + .5 * t)
def birch(m, v=0, tint='e8f0a0'):
    m.loft([(0, 0, 0, .1, .1), (0, .1, 0, .065, .065), (.04, .9, 0, .05, .05), (0, 1.7, 0, .025, .025)], 7, K.BARK, (1.6, 1.62, 1.65)); [m.lathe([(.068 - y * .012, y), (.069 - y * .012, y + .03)], 7, K.FLAT, '2a2522') for y in (.25, .42, .7, .85)]; g = np.random.default_rng(v + 40); pts = [(math.sin(a) * .24, 1.1 + .22 * i * .9, math.cos(a) * .24, .32) for i, a in enumerate((0, 2.1, 4.2, 1))] + [(0, 2.0, 0, .3), (0, 1.45, 0, .36)]; crown(m, pts, K.LEAF, tint, 2.)
def cypress(m, v=0): m.cyl(.06, .3, seg=7, mat=K.BARK); n0 = len(m.parts); m.lathe([(.06, .18), (.25, .5), (.29, 1.0), (.2, 1.8), (.07, 2.5), (0, 2.75)], 11, K.NEEDLE, 'b0c890', fl=2); m.parts[n0][4][:, 3] = np.clip(m.parts[n0][0][:, 1] / 2.7, 0, 1) ** 2 * .8
def olive(m, v=0): m.loft([(0, 0, 0, .16, .15), (.05, .2, 0, .11, .1), (-.03, .5, .02, .08, .08)], 7, K.BARK, 1.15); [m.rod((-.02, .45, 0), (math.sin(a) * .35, .85, math.cos(a) * .35), .05, K.BARK, 1.1, .02, 5) for a in (0, 2.1, 4.2)]; crown(m, [(math.sin(a) * .34, .98, math.cos(a) * .34, .34) for a in (0, 1.6, 3.1, 4.7)] + [(0, 1.2, 0, .38)], K.LEAF, (.95, 1.0, 1.05), 1.4)
def palm(m, v=0):
    p = [(0, 0, 0), (.06, .6, 0), (.16, 1.2, .02), (.3, 1.8, .04)]; [m.rod(a, b, .085 - .012 * i, K.BARK, 1.35, .075 - .012 * i, 7) for i, (a, b) in enumerate(zip(p, p[1:]))]; top = np.array(p[-1])
    for i in range(9):
        a = i / 9 * 2 * pi; L = .85 + .1 * (i % 2); d = np.array([math.sin(a), 0, math.cos(a)]); s_ = np.array([d[2], 0, -d[0]])
        for sg in (-1, 1): n0 = len(m.parts); m.grid(lambda u, v: top + np.outer(v * L, d) + np.outer(.28 * v * 1.2 - 1.1 * v * v * (.8 + .2 * (i % 2)), (0, 1, 0)) + np.outer((u - .5) * .26 * np.sin(np.clip(v * 1.05 + .08, 0, 1) * pi) ** .6, s_) - np.outer(np.abs(u - .5) * .12, (0, 1, 0)), 2, 5, K.FLAT, tint='86b040' if sg > 0 else '5c7c2c', fl=2, out=(0, sg, 0)); m.parts[n0][4][:, 3] = np.repeat(np.linspace(0, 1, 6), 3) * .8
    [m.ball(.06, *(top + np.array([math.sin(a) * .09, -.06, math.cos(a) * .09])), 6, 5, K.FLAT, 'a86a2c') for a in (0, 2.1, 4.2)]
def sakura(m, v=0): m.loft([(0, 0, 0, .13, .13), (.04, .15, 0, .09, .09), (.08, .6, 0, .07, .07)], 7, K.BARK, .8); [m.rod((.07, .55, 0), (math.sin(a) * .45, 1.1 + .05 * i, math.cos(a) * .45), .045, K.BARK, .8, .018, 5) for i, a in enumerate((.6, 2.4, 4.4))]; g = np.random.default_rng(v + 60); crown(m, [(math.sin(a) * .42, 1.2 + g.random() * .2, math.cos(a) * .42, .38) for a in np.linspace(0, 5.03, 5) + g.random()] + [(.05, 1.55, 0, .44)], K.BLOSSOM, 'ffb8d0', 1.6)
def bamboo(m, v=0):
    g = np.random.default_rng(v + 70)
    for i in range(6): a = i * 1.05; x, z = math.sin(a) * .28 * (i > 0), math.cos(a) * .28 * (i > 0); h = 1.9 + g.random() * .8; tx = x + g.normal() * .12; tz = z + g.normal() * .12; m.rod((x, 0, z), (tx, h, tz), .035, K.FLAT, '8fae4a', .02, 6); [m.lathe_ for _ in ()]; crown(m, [(tx, h * .95, tz, .24), (tx * .9 + x * .1, h * .72, tz, .2)], K.LEAF, 'd0ec90', 2.2, .3)
def bush(m, berry=True): crown(m, [(0, .25, 0, .32), (.24, .2, .12, .25), (-.22, .2, .1, .26), (.02, .2, -.24, .26)], K.LEAF, 'c8e0b0', 1.2, .18); g = np.random.default_rng(3); berry and [m.ball(.038, math.sin(a) * r, y, math.cos(a) * r, 5, 4, K.FLAT, 'd8283c') for a, r, y in ((g.random() * 6.28, .3 + g.random() * .14, .2 + g.random() * .24) for _ in range(26))]
def gold(m): [m.ball(r, x, y, z, 9, 7, K.ORE, 1.15, sy=.95, noise=.34, seed=i) for i, (r, x, y, z) in enumerate(((.42, 0, .22, 0), (.32, .42, .15, .18), (.3, -.36, .15, .24), (.28, .1, .14, .44), (.3, -.15, .16, -.4), (.24, .42, .12, -.3)))]; [m.ball(.09, x, y, z, 6, 5, K.GOLD, 1.15, noise=.3, seed=i + 40) for i, (x, y, z) in enumerate(((.12, .6, .12), (-.2, .42, .3), (.42, .42, .2), (.2, .34, .5), (-.5, .16, .42), (.55, .1, .42)))]
def stone(m): [m.ball(r, x, y, z, 8, 6, K.ROCK, t, sy=1., noise=.4, seed=i + 11) for i, (r, x, y, z, t) in enumerate(((.42, 0, .24, 0, 1.15), (.32, .42, .15, .16, 1.05), (.3, -.38, .16, .2, 1.2), (.26, .08, .12, .44, 1.1), (.3, -.15, .15, -.4, 1.05), (.24, .42, .12, -.3, 1.2)))]
def rock(m, v): m.ball(.45, 0, .16, 0, 10, 7, K.ROCK, 1., sy=.8 + .25 * v, noise=.38, seed=v * 7 + 2); m.ball(.26, .42, .08, .15, 8, 6, K.ROCK, .95, noise=.35, seed=v + 30); v and m.ball(.2, -.38, .07, .22, 7, 5, K.ROCK, 1.05, noise=.35, seed=v + 31)
def tuft(m, seed=0, n=11, h=.3, tint=('5f8a2e', '9cc04c'), w=.03, R=.2, mat=K.FLAT):
    g = np.random.default_rng(seed)
    for i in range(n):
        a = g.random() * 6.28; r = g.random() ** .5 * R; x, z = math.sin(a) * r, math.cos(a) * r; H = h * (.6 + .6 * g.random()); b = g.random() * 6.28; dx, dz = math.sin(b) * w, math.cos(b) * w; lx, lz = math.sin(a) * H * .45 * g.random(), math.cos(a) * H * .45 * g.random(); c = np.array([col(tint[0]) * .6, col(tint[0]) * .6, col(tint[0]) * .5 + col(tint[1]) * .5, col(tint[0]) * .5 + col(tint[1]) * .5, col(tint[1])])
        m.add([[x - dx, 0, z - dz], [x + dx, 0, z + dz], [x - dx * .7 + lx * .4, H * .55, z - dz * .7 + lz * .4], [x + dx * .7 + lx * .4, H * .55, z + dz * .7 + lz * .4], [x + lx, H, z + lz]], [[0, 1, 0]] * 5, [[0, 0]] * 5, [[0, 1, 3], [0, 3, 2], [2, 3, 4]], mat, tint=c, fl=2); m.parts[-1][4][:, 3] = (0, 0, .35, .35, 1)
def flower(m, seed, c): tuft(m, seed, 6, .2); g = np.random.default_rng(seed + 1); [(m.rod((x, 0, z), (x, h, z), .006, K.FLAT, '5f8a2e', seg=3, cap=False), [m.add([[x, h, z], [x + math.sin(a) * .05, h + .012, z + math.cos(a) * .05], [x + math.sin(a + .9) * .05, h + .012, z + math.cos(a + .9) * .05]], [[0, 1, 0]] * 3, [[0, 0]] * 3, [[0, 1, 2]], K.FLAT, tint=c) for a in np.linspace(0, 5.03, 5)], m.ball(.014, x, h + .012, z, 5, 3, K.FLAT, 'f0c840')) for x, z, h in ((g.uniform(-.2, .2), g.uniform(-.2, .2), g.uniform(.14, .26)) for _ in range(5))]
def reeds(m): tuft(m, 9, 12, .75, ('5a7a34', 'a8b860'), .022, .22); g = np.random.default_rng(1); [(m.rod((x, 0, z), (x * 1.2, .8, z * 1.2), .008, K.FLAT, '7a8a44', seg=3), m.rod((x * 1.2, .72, z * 1.2), (x * 1.22, .88, z * 1.22), .022, K.FLAT, '6a4424', seg=5)) for x, z in g.uniform(-.17, .17, (4, 2))]
def stump(m): m.loft([(0, 0, 0, .15, .15), (0, .08, 0, .11, .11), (0, .2, 0, .1, .1)], 8, K.BARK, 1.1, cap=False); m.lathe([(.1, .2), (0, .202)], 8, K.BEAM, 1.3)
def crops(m, k=1.):
    """3x3 tarla buğdayı"""
    g = np.random.default_rng(4)
    for i in range(6):
        for j in range(11):
            x, z = -1.25 + j * .25 + g.normal() * .03, -1.25 + i * .5
            for b in range(4): a = g.random() * 6.28; H = (.42 + .12 * g.random()); dx, dz = math.sin(a) * .022, math.cos(a) * .022; lx, lz = g.normal() * .07, g.normal() * .07; ox, oz = g.normal() * .05, g.normal() * .05; c = np.array([col('6a6a24'), col('6a6a24'), col('c8a040'), col('c8a040'), col('f0d070'), col('f0d070')]); m.add([[x + ox - dx, 0, z + oz - dz], [x + ox + dx, 0, z + oz + dz], [x + ox + lx * .6 - dx, H * .7, z + oz + lz * .6 - dz], [x + ox + lx * .6 + dx, H * .7, z + oz + lz * .6 + dz], [x + ox + lx - dx * 1.8, H, z + oz + lz - dz * 1.8], [x + ox + lx + dx * 1.8, H, z + oz + lz + dz * 1.8]], [[0, 1, 0]] * 6, [[0, 0]] * 6, [[0, 1, 3], [0, 3, 2], [2, 3, 5], [2, 5, 4]], K.FLAT, tint=c, fl=2); m.parts[-1][4][:, 3] = (0, 0, .4, .4, .8, .8)
def fence(m):
    for A in range(4):
        with m.at(0, 0, 0, A * pi / 2):
            for i in range(4): m.box(.06, .34, .06, -1.42 + i * .95, 0, 1.42, K.BEAM, 1.)
            [m.rod((-1.42, y, 1.42), (1.42, y, 1.42), .02, K.BEAM, 1.05, seg=4) for y in (.14, .27)]
def scaffold(m, n):
    s = n * .5 - .12; H = .7 + n * .42
    for x in np.linspace(-s, s, max(2, n - 1)):
        for z in (-s, s): m.rod((x, 0, z), (x, H, z), .035, K.BEAM, 1.2, seg=5); m.rod((z, 0, x), (z, H, x), .035, K.BEAM, 1.2, seg=5) if abs(x) < s - .01 else None
    for y in np.arange(.55, H, .75):
        for z in (-s, s): m.rod((-s - .1, y, z), (s + .1, y, z), .03, K.BEAM, 1.1, seg=5); m.rod((z, y, -s - .1), (z, y, s + .1), .03, K.BEAM, 1.1, seg=5)
        m.box(2 * s, .03, .3, 0, y + .03, s + .02, K.PLANK, 1.15, bev=0); m.box(.3, .03, 2 * s, s + .02, y + .03, 0, K.PLANK, 1.15, bev=0)
    m.rod((-s, 0, s), (s, H * .8, s), .025, K.BEAM, 1.1, seg=4); m.rod((s, 0, s), (s, H * .8, -s), .025, K.BEAM, 1.1, seg=4); m.logs(s * .3, -s * .2, 2, .8, .07); m.pebbles(8, s * .7, 3, (.08, .16))
def rubble(m, n): m.pebbles(6 * n, n * .45, 3, (.08, .24), K.RUBBLE, .9); g = np.random.default_rng(2); [m.rod((x, .05, z), (x + math.sin(a) * .7, .05 + g.random() * .4, z + math.cos(a) * .7), .045, K.BEAM, .45, seg=5) for x, z, a in g.uniform(-n * .3, n * .3, (4 * n, 3)) * (1, 1, 6)]; [m.box(.34, .05, .26, x, .06, z, K.PLANK, .5, ry=a, bev=0) for x, z, a in g.uniform(-n * .35, n * .35, (3 * n, 3))]
def small(m, n):
    if n == 'arrow': m.rod((0, 0, -.28), (0, 0, .24), .014, K.BEAM, 1.4, seg=4); m.cone_ = 0; m.rod((0, 0, .24), (0, 0, .34), .028, K.STEEL, 1.2, .002, 4); m.box(.07, .006, .1, 0, 0, -.24, K.CLOTH, 1.2, bev=0); m.box(.006, .07, .1, 0, -.035, -.24, K.CLOTH, 1.2, bev=0)
    if n == 'boulder': m.ball(.13, 0, 0, 0, 8, 6, K.ROCK, 1.1, noise=.15)
    if n == 'ball': m.ball(.07, 0, 0, 0, 7, 5, K.STEEL, .45)
    if n == 'bigball': m.ball(.12, 0, 0, 0, 8, 6, K.ROCK, .7)
    if n == 'axep': m.rod((0, 0, -.2), (0, 0, .2), .018, K.BEAM, 1., seg=4); units.axehead(m, .16, .15)
    if n == 'jav': m.rod((0, 0, -.42), (0, 0, .36), .014, K.BEAM, 'b08850', seg=5); m.rod((0, 0, .36), (0, 0, .54), .026, K.STEEL, 1.2, .002, 4)
    if n == 'bolt': m.rod((0, 0, -.55), (0, 0, .45), .026, K.BEAM, 1.3, seg=5); m.rod((0, 0, .45), (0, 0, .72), .055, K.STEEL, 1.2, .003, 4); [m.box(.14 if i else .01, .01 if i else .14, .22, 0, 0 if i else -.07, -.44, K.CLOTH, 'b03028', bev=0) for i in (0, 1)]
    if n == 'gren': m.ball(.075, 0, 0, 0, 8, 6, K.STEEL, .45); m.rod((0, .06, 0), (0, .1, 0), .018, K.GOLD, seg=5); m.ball(.022, 0, .12, 0, 5, 4, K.FLAT, (1.8, .8, .2), fl=1)
    if n == 'lasso': a = np.linspace(0, 2 * pi, 11); [m.rod((math.cos(u) * .2, 0, math.sin(u) * .24), (math.cos(v) * .2, 0, math.sin(v) * .24), .016, K.HAY, 1.1, seg=4) for u, v in zip(a, a[1:])]; m.rod((0, 0, -.24), (0, .03, -.75), .012, K.HAY, 1., seg=4)
    if n == 'rally': m.rod((0, 0, 0), (0, 1.3, 0), .025, K.BEAM, '8a5a34'); m.ball(.05, 0, 1.33, 0, 7, 5, K.GOLD); [m.swaygrid(lambda u, v: np.stack([.02 + u * .55, 1.24 - v * .34 * (1 - u * .6) - u * .1, .04 * np.sin(u * 5)], 1), 5, 2, K.CLOTH, sg, team=1) for sg in (-1, 1)]; m.lathe([(.12, 0), (.1, .05), (0, .06)], 8, K.ROCK)
    if n == 'c_wood':
        with m.on(units.CHEST): [m.rod((-.3, .74 + (i % 2) * .08, .24 + (i // 2) * .07), (.3, .74 + (i % 2) * .08, .24 + (i // 2) * .07), .042, K.BARK, 1.2, seg=6) for i in range(4)]
    if n in ('c_food', 'c_gold', 'c_stone'):
        with m.on(units.CHEST), m.at(0, .68, .26):
            if n == 'c_food': m.lathe([(.1, 0), (.15, .12), (.14, .13), (0, .1)], 10, K.HAY, .9); [m.ball(.045, math.sin(a) * .07, .14, math.cos(a) * .07, 6, 5, K.FLAT, t) for a, t in ((0, 'd8402c'), (1.6, 'e8b040'), (3.1, 'd8402c'), (4.6, '8ab040'))]
            else: m.box(.28, .06, .2, 0, 0, 0, K.PLANK, 1.); [m.ball(.065, x, .1, z, 6, 5, K.ORE if n == 'c_gold' else K.ROCK, 1.2, noise=.25, seed=int(9 + x * 90)) for x, z in ((-.07, 0), (.06, .03), (0, -.05), (.0, .06))]
def hut(m, x, z, w, d, h, ry=0, tint='f2e6cc', roof=K.THATCH, rt=1.):
    with m.at(x, 0, z, ry):
        m.box(w + .08, .1, d + .08, mat=K.RUBBLE); m.box(w, h, d, y=.06, mat=K.PLASTER, tint=tint, bev=.02); m.gable(w, d, w * .52, 0, h + .04, 0, roof, rt, .13, .08, sag=.02)
        for X in (-w / 2, w / 2):
            for Z in (-d / 2, d / 2): m.box(.07, h, .07, X, .06, Z, K.BEAM, .8, bev=.01)
        m.box(w + .04, .06, .05, 0, h * .55, d / 2, K.BEAM, .8, bev=0); m.box(.24, .42, .04, -w * .15, .08, d / 2 + .02, K.PLANK, '8a5a34', bev=.01); m.box(.17, .15, .04, w * .26, h * .52, d / 2 + .02, K.WINDOW, 1., bev=0, fl=1)
def village(m, r):
    """tarafsız köy: üç kulübe, ortada bayrak direği, işine göre avlu"""
    hut(m, -.82, -.78, 1.15, .95, .62); hut(m, .85, -.85, 1., .9, .56, -.25, 'e9d8b6'); hut(m, -.95, .78, .9, .8, .52, .35, 'efe0c4', K.SHINGLE)
    m.lathe([(.26, 0), (.22, .08), (.12, .12), (.1, .2), (0, .2)], 10, K.RUBBLE, 1.1, sharp=True); m.flag(0, .1, 0, 2.5, .95, .55, .78)
    if r == 'f': m.hay(.95, .55, 0, .5, .3); m.hay(.62, 1.05, 0, .42, -.4); m.hay(.9, .6, .3, .4, .9); m.sack(1.25, 1.0); m.sack(1.05, 1.2, 0, .11); m.barrel(.35, 1.35)
    if r == 'w': m.logs(.9, .75, 4, .95, .09, .3); m.logs(.55, 1.3, 2, .7, .08, -.5); m.cyl(.13, .22, 1.35, 0, 1.2, 9, K.BARK); m.rod((1.35, .2, 1.2), (1.5, .55, 1.12), .018, K.BEAM); m.box(.12, .08, .03, 1.5, .52, 1.12, K.STEEL)
    if r == 'g': [m.ball(q, x, q * .55, z, 8, 6, K.ORE, (1.3, 1.05, .45), noise=.28, seed=i) for i, (x, z, q) in enumerate(((.95, .7, .24), (.68, 1.05, .17), (1.25, 1.0, .19), (1.0, 1.32, .13)))]; m.crate(.4, 1.35, 0, .26)
    if r == 's': [m.box(a, a * .7, a * .8, x, y, z, K.ASHLAR, 1.1, ry=q, bev=.03) for x, y, z, a, q in ((.9, 0, .7, .42, .3), (.6, 0, 1.1, .34, -.3), (1.25, 0, 1.05, .36, .8), (.88, .29, .74, .32, .9))]
    m.box(.05, .3, .05, 1.42, 0, .2, K.BEAM); m.box(.05, .3, .05, 1.42, 0, -.3, K.BEAM); m.rod((1.42, .22, .2), (1.42, .22, -.3), .02, K.BEAM)
def tent(m, x, z, ry, t, w=1.15, h=.95, d=1.35):
    with m.at(x, 0, z, ry):
        for sg in (-1, 1): m.quad((0, h, -d / 2), (0, h, d / 2), (sg * w / 2, 0, d / 2 + .04), (sg * w / 2, 0, -d / 2 - .04), K.CLOTH, tint=t, out=(sg, .6, 0)); m.quad((0, h - .02, -d / 2 + .02), (0, h - .02, d / 2 - .02), (sg * w / 2 - sg * .02, 0, d / 2), (sg * w / 2 - sg * .02, 0, -d / 2), K.CLOTH, tint=col(t) * .4, out=(-sg, -.6, 0))
        m.quad((0, h, -d / 2), (0, h, -d / 2), (w / 2, 0, -d / 2), (-w / 2, 0, -d / 2), K.CLOTH, tint=col(t) * .8, out=(0, 0, -1)); m.quad((0, h, d / 2 - .04), (0, h, d / 2 - .04), (-w * .14, 0, d / 2 + .02), (-w / 2, 0, d / 2), K.CLOTH, tint=col(t) * .85, out=(0, 0, 1)); m.quad((0, h * .92, d / 2 - .05), (0, h * .92, d / 2 - .05), (w / 2, 0, d / 2 - .03), (-w * .14, 0, d / 2 - .03), K.CLOTH, tint='1a1410', out=(0, 0, 1)); m.rod((0, h + .06, -d / 2 - .1), (0, h + .06, d / 2 + .12), .022, K.BEAM)
def camp(m, big=0):
    """haydut konağı: çadırlar, ateş, sivri kazıklar, kurukafalı sancak"""
    tent(m, -1.3, -1.25, .55, '8a6a48'); tent(m, 1.45, -1.3, -.6, '6e5a44', 1.05, .85, 1.2)
    if big: tent(m, -1.6, 1.0, 1.7, '7a4a3a', 1.1, .9, 1.2)
    for i in range(8): a = i / 8 * 2 * pi; m.ball(.07, math.sin(a) * .3, .03, math.cos(a) * .3, 6, 5, K.ROCK, .8, noise=.2, seed=i)
    for i in range(4): a = i / 4 * pi + .3; m.rod((-math.sin(a) * .22, .03, -math.cos(a) * .22), (math.sin(a) * .22, .1, math.cos(a) * .22), .035, K.BARK, .5, seg=5)
    m.rod((-.42, 0, 0), (-.4, .55, 0), .02, K.BEAM); m.rod((.42, 0, 0), (.4, .55, 0), .02, K.BEAM); m.rod((-.44, .53, 0), (.44, .53, 0), .018, K.BEAM); m.lathe([(.1, .26), (.13, .33), (.11, .42), (0, .4)], 9, K.STEEL, .35)
    for i in range(13 if big else 9):
        a = 2.2 + i * .3; r = 2.55; x, z = math.sin(a) * r, math.cos(a) * r; m.rod((x, 0, z), (x * 1.12, .75 + (i % 3) * .08, z * 1.12), .055, K.BARK, 1., r2=.008, seg=5)
    m.rod((.1, 0, -1.75), (.1, 1.9, -1.75), .035, K.BEAM, .7); m.rod((-.28, 1.72, -1.75), (.48, 1.72, -1.75), .022, K.BEAM, .7); [m.swaygrid(lambda u, v: np.stack([-.24 + u * .68, 1.7 - v * (.75 + .1 * np.sin(u * 19)), -1.75 + .03 * np.sin(u * 5 + v * 3)], 1), 5, 4, K.CLOTH, sg, tint='3a1614') for sg in (-1, 1)]; m.ball(.1, .1, 1.98, -1.75, 9, 7, K.FLAT, 'e8dcc4', sy=1.1); [m.ball(.024, .1 + x, 1.98, -1.66, 5, 4, K.FLAT, '120c08') for x in (-.04, .04)]
    m.barrel(-.5, -1.75); m.crate(.75, -1.75, 0, .28); m.sack(-.85, .55); m.rack(2.05, .1, -1.2, 'sword') if big else m.logs(1.5, .35, 3, .6, .07, 1.1)
def chest(m):
    m.box(.52, .24, .34, 0, 0, 0, K.PLANK, 'a8703c', bev=.02)
    with m.at(0, .24, -.17, 0, -.75): m.loft([(0, 0, .0, .26, .01), (0, .0, .17, .26, .12)], 4, K.PLANK, 'a8703c') if False else m.box(.52, .09, .34, 0, 0, .17, K.PLANK, 'b87c44', bev=.035); [m.box(.05, .1, .36, X, 0, .17, K.GOLD, 1., bev=.01) for X in (-.2, .2)]
    for X in (-.2, .2): m.box(.05, .25, .36, X, 0, 0, K.GOLD, 1., bev=.01)
    m.box(.09, .1, .03, 0, .13, .18, K.GOLD, 1.2, bev=.01); rs = np.random.default_rng(3); [m.lathe([(.035, 0), (.035, .012), (0, .012)], 7, K.GOLD, 1.35) if False else m.ball(.035, rs.uniform(-.2, .2), .25 + rs.uniform(0, .045), rs.uniform(-.12, .12), 6, 4, K.GOLD, 1.5, sy=.45) for _ in range(22)]; [m.ball(.03, X, .02, Z, 6, 4, K.GOLD, 1.5, sy=.4) for X, Z in ((.3, .22), (.2, .3), (-.28, .26), (.36, .05))]; m.ball(.035, .08, .29, .06, 6, 5, K.FLAT, 'd02a3a'); m.ball(.03, -.1, .29, .03, 6, 5, K.FLAT, '2a70d0')
ITEMS = dict(oak0=lambda m: oak(m, 0), oak1=lambda m: oak(m, 3, 'e8f0c0'), autumn=lambda m: oak(m, 2, 'ffb060', K.BLOSSOM), pine0=pine, pine1=lambda m: pine(m, 4), spruce0=spruce, spruce1=lambda m: spruce(m, 1), snow0=lambda m: spruce(m, 0, True), snow1=lambda m: spruce(m, 1, True), birch0=birch, birch1=lambda m: birch(m, 2, 'fff090'), cypress0=cypress, olive0=olive, palm0=palm, sakura0=sakura, sakura1=lambda m: sakura(m, 3), bamboo0=bamboo, bush=bush, shrub=lambda m: bush(m, False), gold=gold, stone=stone, rock0=lambda m: rock(m, 0), rock1=lambda m: rock(m, 1), stump=stump, fence=fence, **{f'koy_{r}': (lambda m, r=r: village(m, r)) for r in 'fwgs'}, kamp1=camp, kamp2=lambda m: camp(m, 1), sandik=chest, **{f'scaf{n}': (lambda m, n=n: scaffold(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{f'rub{n}': (lambda m, n=n: rubble(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{n: (lambda m, n=n: small(m, n)) for n in ('arrow', 'boulder', 'ball', 'bigball', 'axep', 'jav', 'bolt', 'gren', 'lasso', 'rally', 'c_wood', 'c_food', 'c_gold', 'c_stone')})
THIN = dict(tuft0=lambda m: tuft(m, 0), tuft1=lambda m: tuft(m, 1, 9, .36), tuftdry=lambda m: tuft(m, 2, 10, .34, ('a08c40', 'e0cc80')), flowerr=lambda m: flower(m, 3, 'e04838'), flowerw=lambda m: flower(m, 4, 'fffaf0'), flowerb=lambda m: flower(m, 5, '7a6ae0'), reeds=reeds, crops=crops)
def make(n, bake=True): m = M(tess=1.); ({**ITEMS, **THIN})[n](m); n.startswith('c_') and __import__('units').lift(m); return m.bake() if bake else m
