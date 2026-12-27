"""Ağaçlar, kaynaklar, süsler, efekt modelleri."""
from kit import *
import units
def crown(m, pts, mat, tint, H, k=11, size=1.5, core=K.LEAF, coret=.55, flat=1., c0=None, sway=.75, y0=.8, tilt=.75):
    """yaprak kartlarından taç: her öbekte dışa dönük kartlar, küresel normaller, içeride koyu dolgu"""
    B = np.array(pts, float); C0 = np.array(c0 if c0 is not None else [B[:, 0].mean(), B[:, 1].mean() - .25, B[:, 2].mean()]); R0 = max(np.linalg.norm(B[:, :3] - C0, axis=1) + B[:, 3]); lod = m.q < .9; tc = col(tint)
    if lod: k = max(4, round(k * .42)); size *= 1.32
    for i, (x, y, z, r) in enumerate(pts):
        g = np.random.default_rng(i * 13 + int(abs(z) * 90) + int(abs(x) * 70)); c = np.array([x, y, z]); ph = g.random() * 6.283
        for j in range(k):
            u = 1 - 1.75 * (j + .5) / k; a = ph + j * 2.39996; q = math.sqrt(max(0, 1 - u * u)); D = np.array([q * math.sin(a), u, q * math.cos(a)]); n = nrm(D + g.normal(size=3) * tilt); t = nrm(np.cross(n, g.normal(size=3))); b = np.cross(n, t); s_ = r * size * g.uniform(.42, .56); p = c + D * r * (1, flat, 1) * .66; P = np.array([p - t * s_ - b * s_, p + t * s_ - b * s_, p + t * s_ + b * s_, p - t * s_ + b * s_]); d = P - C0; N = nrm(nrm(d) * .75 + nrm(P - c) * .45 + (0, .12, 0)); l = np.linalg.norm(P - C0, axis=1) / R0; hh = np.clip((P[:, 1] - (C0[1] - R0 * .8)) / (1.8 * R0), 0, 1)
            m.add(P, N, [[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 1, 2], [0, 2, 3]], mat, tint=np.outer((.8 + .28 * hh) * g.uniform(.86, 1.14), tc * (1 + g.normal(size=3) * .035)), fl=2); m.parts[-1][4][:, 3] = np.clip((P[:, 1] - y0) / H, 0, 1) * sway; m.aos[len(m.parts) - 1] = np.clip(.2 + .5 * l ** 1.6 + .32 * hh, .12, 1.)
        if core is not None and not lod: n0 = len(m.parts); m.ball(r * .7, x, y, z, 7, 5, core, tc * coret, sy=flat, noise=.2, seed=i, fl=2); m.parts[n0][4][:, 3] = np.clip((y - y0) / H, 0, 1) * sway; m.aos[n0] = np.full(len(m.parts[n0][0]), .32)
def limb(m, a, b, r, r2, tint=1., n=3, bend=.12, seed=0):
    g = np.random.default_rng(seed); a, b = np.array(a, float), np.array(b, float); P = [a + (b - a) * t + g.normal(size=3) * bend * math.sin(t * pi) * np.linalg.norm(b - a) for t in np.linspace(0, 1, n + 1)]; [m.rod(p, q, r + (r2 - r) * i / n, K.BARK, tint, r + (r2 - r) * (i + 1) / n, 6 if m.q > .9 else 5) for i, (p, q) in enumerate(zip(P, P[1:]))]
def roots(m, r, n=5, tint=1., seed=0): g = np.random.default_rng(seed); m.q > .9 and [m.rod((math.sin(a) * r * .5, .09, math.cos(a) * r * .5), (math.sin(a) * r * 1.9, -.03, math.cos(a) * r * 1.9), r * .42, K.BARK, tint, r * .12, 5) for a in np.linspace(0, 6.283 * (n - 1) / n, n) + g.random()]
def oak(m, v=0, tint=(1., .98, .9), mat=K.LEAFC):
    g = np.random.default_rng(v + 5); m.loft([(0, 0, 0, .125, .125), (.01, .14, 0, .09, .09), (.05, .7, .02, .07, .07), (.02, 1.35, 0, .05, .05)], 8, K.BARK, 1.15); roots(m, .11, 5, 1.1, v)
    pts = []; n = 6
    for i in range(n): a = i / n * 6.283 + g.random() * .5; R = g.uniform(.44, .56); y = 1.5 + g.uniform(-.12, .22); pts.append((math.sin(a) * R, y, math.cos(a) * R, g.uniform(.4, .5))); limb(m, (.03, .85 + .06 * i, .01), (math.sin(a) * R * .8, y - .1, math.cos(a) * R * .8), .055, .018, 1.05, 3, .1, i + v)
    pts += [(g.uniform(-.15, .15), 2.12, g.uniform(-.15, .15), .5), (.22, 1.92, -.2, .42), (-.2, 1.82, .22, .42)]; crown(m, pts, mat, tint, 1.6, 12)
def pine(m, v=0):
    g = np.random.default_rng(v + 20); lean = g.uniform(-.12, .12); m.loft([(0, 0, 0, .11, .11), (0, .12, 0, .08, .08), (lean * .5, 1.2, 0, .058, .058), (lean, 2.3, 0, .028, .028)], 8, K.BARK, 'f0b898'); roots(m, .1, 4, 'f0b898', v); pts = []
    for i in range(6): a = i * 2.2 + g.random(); y = 1.55 + i * .2; R = .5 - i * .045; x, z = lean * .7 + math.sin(a) * R, math.cos(a) * R; pts.append((x, y, z, .4 - .015 * i)); limb(m, (lean * y / 2.3, y - .12, 0), (x * .9, y - .04, z * .9), .035, .014, 'e0a888', 2, .06, i)
    pts += [(lean, 2.72, 0, .36), (lean * .8, 2.2, .05, .38)]; crown(m, pts, K.PINEC, 'f0f4d8', 2., 11, 1.6, K.NEEDLE, .5, .55, sway=.55, tilt=.5)
def frond(m, base, d, L, W, droop, mat, tint, seg=2, curl=0., sway=.5, H=2.4, ao=1., lift=0.):
    """kökten uca uzanan dal kartı; v=0 kök, v=1 uç"""
    base = np.array(base, float); d = nrm(np.array(d, float)); s_ = nrm(np.cross((0, 1, 0), d)); vv = np.linspace(0, 1, seg + 1); P = []; N = []; U = []
    for v in vv:
        c = base + d * L * v + np.array([0, lift * v - droop * v * v, 0]); up = nrm(np.array([0, 1., 0]) + d * (2 * droop * v - lift) / L)
        for u in (0, .5, 1): P.append(c + s_ * (u - .5) * W - up * abs(u - .5) * 2 * curl); N.append(nrm(up + s_ * (u - .5) * 1.1 + d * .35)); U.append((u, v))
    F = []; [F.extend([(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3)]) for i in range(seg) for j in (0, 1)]; P = np.array(P); t = tint if isinstance(tint, np.ndarray) and tint.ndim == 2 else np.outer(.72 + .36 * np.repeat(vv, 3), col(tint)); m.add(P, N, U, F, mat, tint=t, fl=2); m.parts[-1][4][:, 3] = np.clip(P[:, 1] / H, 0, 1) * sway * (.4 + .6 * np.repeat(vv, 3)); m.aos[len(m.parts) - 1] = np.clip((.34 + .66 * np.repeat(vv, 3)) * ao, 0, 1)
def spruce(m, v=0, snow=False):
    g = np.random.default_rng(v); H = 3.1 + .25 * v; m.lathe([(.11, 0), (.075, .2), (.05, H * .55), (.012, H)], 7, K.BARK, .9); roots(m, .1, 4, .9, v); lod = m.q < .9; T = 7 if lod else 11; tn = 'e8f0dc'
    for i in range(T):
        t = i / (T - 1); y = .42 + (H - .62) * t ** .92; R = (.98 - .78 * t) * (1 + .06 * g.normal()); n = max(3, round((6 if lod else 8) - 3.4 * t)); a0 = g.random() * 6.283
        for j in range(n):
            a = a0 + j / n * 6.283 + g.normal() * .1; d = (math.sin(a), 0, math.cos(a)); W = R * (1.25 if lod else 1.); ao = .62 + .38 * t; frond(m, (0, y + g.normal() * .03, 0), d, R, W, R * .42, K.FIRC, col(tn) * g.uniform(.88, 1.12), 2, .05, .45, H, ao, .06)
            if snow: frond(m, (0, y + .045 + g.normal() * .02, 0), d, R * .9, W * .8, R * .38, K.FIRC, np.full((9, 3), 1.6), 2, .04, .45, H, ao, .08)
def birch(m, v=0, tint='ffffff'):
    g = np.random.default_rng(v + 40); lean = g.uniform(-.1, .1); T = [(0, 0), (0, .12), (lean * .4, 1.), (lean, 2.3)]; m.loft([(0, 0, 0, .1, .1), (0, .12, 0, .07, .07), (lean * .4, 1., 0, .055, .055), (lean, 2.3, 0, .02, .02)], 7, K.BARK, (1.95, 2.05, 2.3)); [m.lathe([(.074 - y * .016, y), (.075 - y * .016, y + .03)], 7, K.FLAT, '2a2522', u0=q, u1=q + .55) for y, q in ((.22, 0), (.36, .4), (.55, .1), (.7, .6), (.9, .3))] if m.q > .9 else None; pts = []
    for i in range(7): a = i * 2.4 + g.random(); y = 1.15 + i * .21; R = .34 - .028 * i; x, z = lean * y / 2.3 + math.sin(a) * R, math.cos(a) * R; pts.append((x, y, z, .35 - .012 * i)); limb(m, (lean * y / 2.3, y - .2, 0), (x, y, z), .022, .008, (1.7, 1.7, 1.8), 2, .05, i)
    pts += [(lean, 2.68, 0, .28)]; crown(m, pts, K.BIRCHC, tint, 2., 10, 1.55, sway=.95)
def cypress(m, v=0): m.cyl(.07, .35, seg=7, mat=K.BARK); n0 = len(m.parts); g = np.random.default_rng(v + 3); pts = [(g.normal() * .02, .5 + i * .3, g.normal() * .02, r) for i, r in enumerate((.3, .36, .37, .36, .33, .28, .22, .15))]; crown(m, pts, K.FIRC, 'd4e4c0', 2.6, 9, 1.5, K.NEEDLE, .55, 1.1, c0=(0, 1.5, 0), sway=.6, tilt=.5)
def olive(m, v=0):
    g = np.random.default_rng(v + 9); m.loft([(0, 0, 0, .16, .14), (.06, .22, 0, .11, .1), (-.04, .55, .03, .08, .08)], 8, K.BARK, 1.2); roots(m, .13, 5, 1.2, 2); pts = []
    for i in range(6): a = i / 6 * 6.283 + g.random() * .4; R = .45; y = 1.12 + g.uniform(-.08, .16); pts.append((math.sin(a) * R, y, math.cos(a) * R, .38)); limb(m, (-.03, .5, .02), (math.sin(a) * R * .8, y - .06, math.cos(a) * R * .8), .055, .016, 1.15, 3, .13, i)
    pts += [(0, 1.42, 0, .42)]; crown(m, pts, K.BIRCHC, (.96, 1., 1.16), 1.4, 11, 1.5, y0=.6)
def palm(m, v=0):
    p = [(0, 0, 0), (.05, .55, 0), (.13, 1.1, .02), (.26, 1.7, .03), (.42, 2.3, .05)]; [m.rod(a, b, .1 - .012 * i, K.BARK, 1.4, .088 - .012 * i, 8) for i, (a, b) in enumerate(zip(p, p[1:]))]; top = np.array(p[-1]); g = np.random.default_rng(v); 
    if m.q > .9: [m.lathe_ for _ in ()] if False else [m.ball(.075, *(top + np.array([math.sin(a) * .1, -.1, math.cos(a) * .1])), 6, 5, K.FLAT, 'a8682c') for a in (0, 1.6, 3.1, 4.7)]
    for lay, (n, L, dr, li) in enumerate(((8, 1.25, 1.05, .16), (8, 1.25, .62, .46), (6, .95, .15, .66))):
        for i in range(n): a = i / n * 6.283 + lay * .4 + g.normal() * .1; frond(m, top, (math.sin(a), 0, math.cos(a)), L * g.uniform(.92, 1.06), .58, dr, K.PALMC, col('fffdf0') * (.82 + .1 * lay), 3 if m.q > .9 else 2, .09, .8, 2.6, .72 + .14 * lay, li)
def sakura(m, v=0):
    g = np.random.default_rng(v + 60); m.loft([(0, 0, 0, .12, .12), (.04, .17, 0, .085, .085), (.09, .8, 0, .065, .065)], 8, K.BARK, .85); roots(m, .13, 5, .85, v); pts = []
    for i in range(6): a = i / 6 * 6.283 + g.random() * .4; R = g.uniform(.5, .62); y = 1.45 + g.uniform(-.1, .2); pts.append((math.sin(a) * R, y, math.cos(a) * R, .42)); limb(m, (.08, .68, 0), (math.sin(a) * R * .85, y - .05, math.cos(a) * R * .85), .055, .014, .85, 3, .1, i)
    pts += [(.03, 1.98, 0, .5), (-.2, 1.75, .2, .4)]; crown(m, pts, K.BLOSSOMC, (1.12, 1.02, 1.06), 1.6, 13, 1.5, K.BLOSSOM, (.98, .72, .8))
def bamboo(m, v=0):
    g = np.random.default_rng(v + 70); pts = []
    for i in range(8):
        a = i * .9; R = .32 * (i > 0) * g.uniform(.6, 1.1); x, z = math.sin(a) * R, math.cos(a) * R; h = 2.4 + g.random() * .9; tx = x * 1.35 + g.normal() * .14; tz = z * 1.35 + g.normal() * .14; m.rod((x, 0, z), (tx, h, tz), .034, K.FLAT, '9ab850' if i % 3 else 'b8bc5a', .018, 6)
        if m.q > .9: [m.rod((x + (tx - x) * t, h * t, z + (tz - z) * t), (x + (tx - x) * t, h * t + .02, z + (tz - z) * t), .041 - .012 * t, K.FLAT, '6f8a3a', seg=6) for t in (.14, .29, .44, .59)]
        pts += [(tx, h * .97, tz, .3), (tx * .85 + x * .15, h * .76, tz * .85 + z * .15, .27)]
    crown(m, pts, K.BAMBOOC, 'ffffff', 2.4, 6, 1.7, None, sway=1.)
def bush(m, berry=True):
    crown(m, [(0, .3, 0, .3), (.24, .22, .12, .26), (-.22, .22, .1, .27), (.02, .22, -.24, .27)], K.BIRCHC if berry else K.LEAFC, 'd8f0b8' if berry else 'c8d8a8', 1.2, 9, 1.35, K.LEAF, .45, .85, y0=.05, sway=.5); g = np.random.default_rng(3); berry and [m.ball(.034, math.sin(a) * r, y, math.cos(a) * r, 6, 4, K.FLAT, (1.5, .16, .2)) for a, r, y in ((g.random() * 6.28, .33 + g.random() * .16, .2 + g.random() * .3) for _ in range(30))]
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
    """3x3 tarla buğdayı: gelişigüzel dönük başak kartları, sıra izi belli belirsiz"""
    g = np.random.default_rng(4); n = 9
    for i in range(n):
        for j in range(n):
            for q in range(2):
                x, z = [np.clip(-1.36 + (v + .5) * 2.72 / n + g.normal() * .05, -1.2, 1.2) for v in (j, i)]; a = g.normal() * .4 + (pi / 2 * q); W = .26; H = .6 * g.uniform(.86, 1.12); d = np.array([math.cos(a), 0, math.sin(a)]) * W; ln = np.array([g.normal() * .07, 0, g.normal() * .07]); c = np.array([x, 0, z]); u0 = g.random(); P = np.array([c - d + ln + (0, H, 0), c + d + ln + (0, H, 0), c + d, c - d]); P[:, [0, 2]] = np.clip(P[:, [0, 2]], -1.4, 1.4); tn = np.array([1.06, 1.02, .98]) * g.uniform(.86, 1.12)
                m.add(P, [[d[2] * g.uniform(-1, 1), .9, d[0]]] * 4, [[u0, 0], [u0 + .55, 0], [u0 + .55, 1], [u0, 1]], [[0, 1, 2], [0, 2, 3]], K.WHEATC, tint=np.array([tn, tn, tn * .55, tn * .55]), fl=2); m.parts[-1][4][:, 3] = (.8, .8, 0, 0); m.aos[len(m.parts) - 1] = np.array([1, 1, .25, .25])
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
    if n.startswith('kartal'): # süzülen altın kartal: kanat açısı 0 yukarı, 1 düz, 2 aşağı
        A = (.55, .08, -.42)[int(n[-1])]; b = '5a3a22'; m.ball(.062, 0, 0, 0, 10, 7, K.HAIR, b, sz=2.6, sy=.85); m.ball(.036, 0, .02, .175, 9, 7, K.HAIR, 'b8823c'); m.rod((0, .016, .2), (0, 0, .24), .012, K.GOLD, 1., .003, 5); g = np.random.default_rng(4)
        fan = lambda P, c: [m.quad(*(np.array(p, float) for p in o), K.HAIR, tint=c) for q in P for o in (q, q[::-1])]
        fan([[(-.03 + i * .012, 0, -.13), (-.018 + i * .012, 0, -.13), (-.085 + (i + 1) * .034, -.012, -.36), (-.085 + i * .034, -.012, -.36)] for i in range(5)], 'c8b090')
        for X in (-1, 1):
            W = lambda u, z: (X * (.04 + u * .56), .02 + math.sin(A) * u * .5 - (A > 0) * u * u * .06, z)
            fan([[W(i / 5, .09 - abs(i / 5 - .35) * .06), W((i + 1) / 5, .09 - abs((i + 1) / 5 - .35) * .06), W((i + 1) / 5, -.05), W(i / 5, -.05)] for i in range(5)], col(b) * .95)
            fan([[W(i / 7, -.045), W((i + .96) / 7, -.045), W((i + .8) / 7 + .03, -.16 - .03 * math.sin(i)), W(i / 7 + .02, -.17)] for i in range(7)], col('7a5230') * 1.)
            fan([[W(.9 + i * .02, .06 - i * .035), W(.92 + i * .02, .03 - i * .035), W(1.24 - i * .035, .05 - i * .065), W(1.23 - i * .035, .068 - i * .065)] for i in range(6)], '3a2616')
    if n == 'neft': m.lathe([(0, -.075), (.045, -.07), (.075, -.02), (.07, .03), (.035, .065), (.03, .09), (.045, .1)], 12, K.SIRLI, '28b0a8'); m.lathe([(.076, -.012), (.079, 0), (.076, .012)], 12, K.GOLD, 1.); m.ball(.03, 0, .115, 0, 6, 5, K.FLAT, (2., .9, .2), fl=1)
    if n == 'roket':
        m.rod((0, 0, -.42), (0, 0, .3), .011, K.BEAM, 'c8a050', seg=5); m.rod((0, .022, -.1), (0, .022, .16), .03, K.CLOTH, 'c03020', seg=8); m.rod((0, .022, .16), (0, .022, .19), .031, K.GOLD, 1., .02, 8); m.rod((0, 0, .3), (0, 0, .4), .024, K.STEEL, 1.2, .002, 4); m.ball(.03, 0, .022, -.12, 6, 5, K.FLAT, (2.2, 1.1, .3), fl=1); [m.box(.09 if i else .006, .006 if i else .09, .1, 0, 0 if i else -.045, -.38, K.CLOTH, 'e8d8a8', bev=0) for i in (0, 1)]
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
TREES = 'oak0 oak1 autumn pine0 pine1 spruce0 spruce1 snow0 snow1 birch0 birch1 cypress0 olive0 palm0 sakura0 sakura1 bamboo0'.split()
ITEMS = dict(crops=crops, oak0=lambda m: oak(m, 0), oak1=lambda m: oak(m, 3, (1.08, 1.02, .86)), autumn=lambda m: oak(m, 2, (1.42, .9, .55)), pine0=pine, pine1=lambda m: pine(m, 4), spruce0=spruce, spruce1=lambda m: spruce(m, 1), snow0=lambda m: spruce(m, 0, True), snow1=lambda m: spruce(m, 1, True), birch0=birch, birch1=lambda m: birch(m, 2, (1.3, 1.04, .6)), cypress0=cypress, olive0=olive, palm0=palm, sakura0=sakura, sakura1=lambda m: sakura(m, 3), bamboo0=bamboo, bush=bush, shrub=lambda m: bush(m, False), gold=gold, stone=stone, rock0=lambda m: rock(m, 0), rock1=lambda m: rock(m, 1), stump=stump, fence=fence, **{f'koy_{r}': (lambda m, r=r: village(m, r)) for r in 'fwgs'}, kamp1=camp, kamp2=lambda m: camp(m, 1), sandik=chest, **{f'scaf{n}': (lambda m, n=n: scaffold(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{f'rub{n}': (lambda m, n=n: rubble(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{n: (lambda m, n=n: small(m, n)) for n in ('arrow', 'boulder', 'ball', 'bigball', 'axep', 'jav', 'bolt', 'gren', 'lasso', 'kartal0', 'kartal1', 'kartal2', 'neft', 'roket', 'rally', 'c_wood', 'c_food', 'c_gold', 'c_stone')})
THIN = dict(tuft0=lambda m: tuft(m, 0), tuft1=lambda m: tuft(m, 1, 9, .36), tuftdry=lambda m: tuft(m, 2, 10, .34, ('a08c40', 'e0cc80')), flowerr=lambda m: flower(m, 3, 'e04838'), flowerw=lambda m: flower(m, 4, 'fffaf0'), flowerb=lambda m: flower(m, 5, '7a6ae0'), reeds=reeds)
def make(n, bake=True, q=1.): m = M(q, tess=1.); ({**ITEMS, **THIN})[n](m); n.startswith('c_') and __import__('units').lift(m); return m.bake() if bake else m
