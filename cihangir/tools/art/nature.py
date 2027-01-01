"""Ağaçlar, kaynaklar, süsler, efekt modelleri."""
from kit import *
import units
def crown(m, pts, mat, tint, H, k=11, size=1.5, core=K.LEAF, coret=.72, flat=1., c0=None, sway=.75, y0=.8, tilt=.75, kubbe=.22, ic=.72):
    """yaprak kartlarından taç: her öbeğin dışını kubbe gibi kabaran kartlar örter; başka öbeğin içinde kalan kart çizilmez, öbek araları koyulaşır"""
    B = np.array(pts, float); F_ = np.array((1, flat, 1)); C0 = np.array(c0 if c0 is not None else [B[:, 0].mean(), B[:, 1].mean() - .25, B[:, 2].mean()]); R0 = max(np.linalg.norm(B[:, :3] - C0, axis=1) + B[:, 3]); lod = m.q < .9; tc = col(tint); y1, y2 = (B[:, 1] - B[:, 3] * flat).min(), (B[:, 1] + B[:, 3] * flat).max()
    if lod: k = max(5, round(k * .5)); size *= 1.28; ic = min(.8, ic * 1.12); coret = np.asarray(coret) * (1.12, 1.08, 1.12)
    dep = lambda P: np.array([1 - np.linalg.norm((P - b[:3]) / F_, axis=1) / b[3] for b in B])       # her öbekte ne kadar içeride (1 orta, 0 yüz)
    for i, (x, y, z, r) in enumerate(pts):                                  # koyu içlikler önce: arkalarında kalan yapraklar hiç boyanmaz
        if core is not None: n0 = len(m.parts); m.ball(r * ic, x, y, z, *((5, 3) if lod else (7, 4)), core, tc * coret, sy=flat, noise=.2, seed=i, fl=2, kaba=True); m.parts[n0][4][:, 3] = np.clip((y - y0) / H, 0, 1) * sway; m.aos[n0] = np.clip(.26 + .34 * (m.parts[n0][0][:, 1] - y1) / (y2 - y1), .2, .6)
    for i, (x, y, z, r) in enumerate(pts):
        g = np.random.default_rng(i * 13 + int(abs(z) * 90) + int(abs(x) * 70)); c = np.array([x, y, z]); ph = g.random() * 6.283; k2 = k + (0 if lod else 2) if len(pts) > 2 else k
        for j in range(k2):
            u = 1 - 1.62 * (j + .5) / k2; a = ph + j * 2.39996; q = math.sqrt(max(0, 1 - u * u)); D = np.array([q * math.sin(a), u, q * math.cos(a)]); p = c + D * r * F_ * (.7 if j % 3 else .92); others = np.delete(dep(p[None]), i, 0)
            if len(others) and others.max() > (.3 if lod else .38): continue
            nn = nrm(D + g.normal(size=3) * tilt); nn = nn if nn @ D > .1 else nrm(nn + D); t = nrm(np.cross(nn, g.normal(size=3))); b = np.cross(nn, t); s_ = r * size * g.uniform(.44, .58); P = np.array([p - t * s_ - b * s_, p + t * s_ - b * s_, p + t * s_ + b * s_, p - t * s_ + b * s_, p + nn * s_ * kubbe * 1.4]); P[:4] -= nn * s_ * kubbe * .6
            f = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]; uv = [[0, 0], [1, 0], [1, 1], [0, 1], [.5, .5]]
            if lod: P = P[:4] + nn * s_ * kubbe * .5; f = [[0, 1, 2], [0, 2, 3]]; uv = uv[:4]
            N = nrm(nrm((P - C0) / F_) * .55 + nrm((P - c) / F_) * .7 + (0, .16, 0)); hh = np.clip((P[:, 1] - y1) / (y2 - y1), 0, 1); dd = np.clip(dep(P) - .12, 0, 1); ao = np.clip(1.04 - .5 * dd.sum(0) - .5 * dd.max(0), .22, 1) * (.5 + .5 * hh ** .7)
            m.add(P, N, uv, f, mat, tint=np.outer((.84 + .24 * hh) * g.uniform(.88, 1.12), tc * (1 + g.normal(size=3) * .04)), fl=2); m.parts[-1][4][:, 3] = np.clip((P[:, 1] - y0) / H, 0, 1) * sway; m.aos[len(m.parts) - 1] = np.clip(ao, .14, 1.)
def limb(m, a, b, r, r2, tint=1., n=3, bend=.12, seed=0, mat=K.BARK, kalk=.0):
    """a'dan b'ye uzanan, eğrile eğrile incelen dal; kalk: ucu yukarı kıvrılır"""
    g = np.random.default_rng(seed); a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); T = np.linspace(0, 1, n + 1); m.boru([a + (b - a) * t + g.normal(size=3) * bend * .7 * math.sin(t * pi) * L - np.array((0, kalk * L * math.sin(t * pi), 0)) for t in T], [r + (r2 - r) * t ** .8 for t in T], 6 if m.q > .9 else 4, mat, tint, seed=seed)
def govde(m, P, R, tint=1., kok=.55, kk=5, seg=11, seed=0, mat=K.BARK, yumru=.07, ara=2):
    """gövde: verilen noktalardan geçen yumuşak eğri, dipte yayılan kökler"""
    P = np.array(P, float); R = np.array(R, float); T = np.arange(len(P)); ara = ara if m.q > .9 else 1; t = np.linspace(0, len(P) - 1, (len(P) - 1) * ara + 1); cr = lambda A: np.array([(lambda i, u: .5 * ((2 * A[i]) + (A[min(i + 1, len(A) - 1)] - A[max(i - 1, 0)]) * u + (2 * A[max(i - 1, 0)] - 5 * A[i] + 4 * A[min(i + 1, len(A) - 1)] - A[min(i + 2, len(A) - 1)]) * u * u + (3 * A[i] - A[max(i - 1, 0)] - 3 * A[min(i + 1, len(A) - 1)] + A[min(i + 2, len(A) - 1)]) * u ** 3))(min(int(v), len(A) - 2), v - min(int(v), len(A) - 2)) for v in t]); m.boru(cr(P), np.maximum(.006, cr(R)), seg, mat, tint, kok, kk, seed, yumru)
def dallar(m, G, pts, r=.05, tint=1., seed=0, mat=K.BARK, y0=.8, y1=1.5, kalk=.1, uc=.012):
    """gövdeden her yaprak öbeğine giden dallar; G: y -> gövdenin o yükseklikteki orta noktası"""
    n = len(pts)
    for i, (x, y, z, q) in enumerate(pts): h = min(y - .12, y0 + (y1 - y0) * i / max(1, n - 1)); a = np.array(G(h), float); e = np.array((x, y - q * .15, z)); limb(m, a, a + (e - a) * .92, r * (1 - .35 * i / n), uc, tint, 3, .12, seed + i, mat, kalk)
def oak(m, v=0, tint=(1., .98, .9), mat=K.LEAFC):
    """geniş taçlı meşe: çatallanan kalın gövde, ayrı ayrı seçilen yaprak öbekleri"""
    g = np.random.default_rng(v + 5); e = g.uniform(-.06, .06); T = [(0, -.12, 0), (0, .02, 0), (e, .4, .02), (e * .4, .85, 0), (e * 1.4, 1.35, .03)]; govde(m, T, [.17, .13, .098, .085, .05], (1.12, 1.1, 1.06), .6, 5, 12, v); n = (6, 5, 6, 5)[v % 4]; pts = []
    for i in range(n): a = i / n * 6.283 + g.random() * .6; R = g.uniform(.48, .62); pts.append((math.sin(a) * R, 1.42 + g.uniform(-.12, .22), math.cos(a) * R, g.uniform(.36, .46)))
    dallar(m, lambda y: (e * .6, y, .01), pts, .058, (1.08, 1.06, 1.02), v * 9, y0=.72, y1=1.15, kalk=.16)
    for i in range(3): a = i / 3 * 6.283 + g.random() + .5; R = g.uniform(.2, .32); pts.append((math.sin(a) * R, 1.86 + g.uniform(-.08, .12), math.cos(a) * R, g.uniform(.36, .44)))
    pts.append((g.uniform(-.1, .1), 2.2, g.uniform(-.1, .1), .38)); limb(m, (e, 1.1, 0), (pts[-1][0], 2.0, pts[-1][2]), .05, .014, 1.05, 3, .08, v + 30); crown(m, pts, mat, tint, 1.6, 12)
def pine(m, v=0):
    """sarıçam: üstte kızaran eğri gövde, dal uçlarında yastık yastık iğne öbekleri"""
    g = np.random.default_rng(v + 20); lean = g.uniform(.1, .2) * (1 if v else -1); G = lambda y: (lean * (y / 2.5) ** 1.4, y, .04 * math.sin(y * 2)); Y = (-.12, .02, .5, 1.1, 1.7, 2.3, 2.62); govde(m, [G(max(0, y)) if y > 0 else (0, y, 0) for y in Y], [.15, .115, .088, .072, .056, .036, .016], 'e8b494', .5, 5, 10, v); pts = []
    for i in range(7 if m.q > .9 else 6): a = i * 2.4 + g.random() * .7; y = 1.42 + i * .19; R = (.62 - .05 * i) * g.uniform(.8, 1.1); c = G(y); pts.append((c[0] + math.sin(a) * R, y + g.uniform(-.03, .06), c[2] + math.cos(a) * R, g.uniform(.38, .47) - .016 * i))
    dallar(m, G, pts, .036, 'dca482', v * 7, y0=1.22, y1=2.3, kalk=.12); top = G(2.62); pts += [(top[0], 2.7, top[2], .37), (top[0] * .8 + .16, 2.42, top[2] - .16, .36), (top[0] * .7 - .14, 2.2, top[2] + .16, .36)]; crown(m, pts, K.PINEC, 'eef2d6', 2., 8, 1.52, K.NEEDLE, .7, .5, sway=.5, tilt=.5, kubbe=.2)
def frond(m, base, d, L, W, droop, mat, tint, seg=2, curl=0., sway=.5, H=2.4, ao=1., lift=0.):
    """kökten uca uzanan dal kartı; v=0 kök, v=1 uç"""
    base = np.array(base, float); d = nrm(np.array(d, float)); s_ = nrm(np.cross((0, 1, 0), d)); vv = np.linspace(0, 1, seg + 1); P = []; N = []; U = []
    for v in vv:
        c = base + d * L * v + np.array([0, lift * v - droop * v * v, 0]); up = nrm(np.array([0, 1., 0]) + d * (2 * droop * v - lift) / L); up = up if abs(d[1]) < .6 else nrm(np.cross(d, s_))
        for u in (0, .5, 1): P.append(c + s_ * (u - .5) * W - up * abs(u - .5) * 2 * curl); N.append(nrm(up + s_ * (u - .5) * 1.1 + d * .35)); U.append((u, v))
    F = []; [F.extend([(i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3)]) for i in range(seg) for j in (0, 1)]; P = np.array(P); t = tint if isinstance(tint, np.ndarray) and tint.ndim == 2 else np.outer(.72 + .36 * np.repeat(vv, 3), col(tint)); m.add(P, N, U, F, mat, tint=t, fl=2); m.parts[-1][4][:, 3] = np.clip(P[:, 1] / H, 0, 1) * sway * (.4 + .6 * np.repeat(vv, 3)); m.aos[len(m.parts) - 1] = np.clip((.34 + .66 * np.repeat(vv, 3)) * ao, 0, 1)
def spruce(m, v=0, snow=False):
    """ladin: aşağı sarkan, uçları kalkan kat kat dallar; tepede sivri sürgün. Karlıda kar dalın ortasında birikir (gölgelendirici, mavi kanal 1.6)"""
    g = np.random.default_rng(v); H = 3.1 + .25 * v; govde(m, [(0, -.12, 0), (0, .02, 0), (0, H * .3, 0), (0, H * .62, 0), (0, H * .9, 0)], [.14, .105, .075, .045, .012], (.95, .9, .86), .5, 5, 8, v, ara=1); lod = m.q < .9; T = 8 if lod else 14; tn = 'e8f0dc'
    for i in range(T):
        t = i / (T - 1); y = .4 + (H - .62) * t ** .9; R = (.16 + .84 * (1 - t) ** .88) * (1 + .05 * g.normal()); n = max(5, round((6 if lod else 8.2) - 3. * t)); a0 = g.random() * 6.283
        for j in range(n):
            a = a0 + j / n * 6.283 + g.normal() * .1; d = (math.sin(a), 0, math.cos(a)); W = R * ((1.25 if lod else 1.02) + .3 * t); ao = .56 + .44 * t; c = col(tn) * g.uniform(.86, 1.12); L = R * g.uniform(.9, 1.06); sg = 2 if t < .7 else 1; c = np.outer(.72 + .36 * np.repeat(np.linspace(0, 1, sg + 1), 3), c)
            if snow: c[:, 2] = 1.6
            frond(m, (0, y + g.normal() * .03, 0), d, L, W, R * (.46 + .1 * t), K.FIRC, c, sg, .07, .45, H, ao, .1)
    for j in range(4 if lod else 5):                                        # tepe sürgünü
        a = j * 1.257 + .3; c = np.outer(.9 + .2 * np.repeat(np.linspace(0, 1, 3), 3), col(tn)); c[:, 2] = 1.6 if snow else c[:, 2]; frond(m, (0, H - .34, 0), (math.sin(a) * .16, 1, math.cos(a) * .16), .42, .17, 0, K.FIRC, c, 2, .0, .45, H, 1.15, 0)
def birch(m, v=0, tint=(.92, .97, .9)):
    """huş: ince ak gövde, yukarı uzanan ince dallar, seyrek ve hafif sarkan taç"""
    g = np.random.default_rng(v + 40); lean = g.uniform(-.14, .14); G = lambda y: (lean * (y / 2.4) ** 1.6, y, .05 * math.sin(y * 1.7 + v)); Y = (-.12, .02, .55, 1.2, 1.9, 2.5); govde(m, [G(max(0, y)) if y > 0 else (0, y, .05 * math.sin(v)) for y in Y], [.115, .088, .068, .054, .034, .012], (1.02, 1.02, 1.02), .35, 4, 9, v, K.HUS, .04); pts = []; w = (.95, .94, .92)
    for i in range(8 if m.q > .9 else 6): a = i * 2.4 + g.random() * .6; y = 1.22 + i * (.165 if m.q > .9 else .21); R = (.42 - .026 * i) * g.uniform(.82, 1.12); c = G(y); pts.append((c[0] + math.sin(a) * R, y, c[2] + math.cos(a) * R, g.uniform(.31, .38) - .011 * i))
    dallar(m, G, pts, .026, w, v * 5, K.HUS, .95, 2.05, .02, .007); c = G(2.6); pts += [(c[0], 2.6, c[2], .3), (c[0] * .5, 1.75, c[2], .36), (c[0] * .7, 2.15, c[2], .34)]; crown(m, pts, K.BIRCHC, tint, 2., 10, 1.6, sway=.95, flat=1.2, ic=.5, tilt=.85)
def cypress(m, v=0):
    """servi: sık, ince yapraklı, mızrak gibi yukarı daralan koyu yeşil sütun"""
    govde(m, [(0, -.12, 0), (0, .02, 0), (0, .4, 0), (0, 1.4, 0)], [.13, .095, .075, .04], 1., .4, 5, 8, 3, ara=1); g = np.random.default_rng(v + 3); n = 11 if m.q > .9 else 8; H = 2.95
    pts = [(g.normal() * .025, .5 + (H - .72) * t, g.normal() * .025, .36 * math.sin(pi * min(1, .2 + .8 * t) ** .8) ** .8 + .045) for t in np.linspace(0, 1, n)]; crown(m, pts, K.BIRCHC, (.5, .68, .56), 2.6, 10, 1.3, K.LEAF, (.34, .46, .38), 1.25, c0=(0, 1.2, 0), sway=.5, y0=.3, tilt=.5, kubbe=.15, ic=.78)
def olive(m, v=0):
    """zeytin: burgu burgu kısa gövde, gümüşi ince yapraklı alçak taç"""
    g = np.random.default_rng(v + 9); govde(m, [(0, -.12, 0), (0, .02, 0), (.07, .24, .02), (-.03, .5, .03), (.02, .72, 0)], [.21, .165, .135, .125, .07], (1.2, 1.18, 1.14), .7, 5, 12, 2, yumru=.17); pts = []
    for i in range(6): a = i / 6 * 6.283 + g.random() * .5; R = g.uniform(.42, .54); pts.append((math.sin(a) * R, 1.08 + g.uniform(-.1, .16), math.cos(a) * R, g.uniform(.31, .38)))
    dallar(m, lambda y: (0, y, .02), pts, .062, (1.15, 1.13, 1.1), 3, y0=.46, y1=.66, kalk=.14); pts += [(.08, 1.42, .06, .36), (-.2, 1.34, -.12, .3)]; crown(m, pts, K.BIRCHC, (.82, .92, .98), 1.4, 13, 1.5, y0=.6, coret=(.6, .68, .72))
def palm(m, v=0):
    """hurma: yaprak dipleriyle kaplı eğri gövde, kuruyup sarkan alt yapraklar, salkım salkım hurma"""
    p = [(0, -.12, 0), (0, .02, 0), (.05, .55, 0), (.13, 1.1, .02), (.26, 1.7, .03), (.42, 2.3, .05)]; govde(m, p, [.17, .135, .1, .088, .08, .092], (1.12, 1.08, 1.02), .18, 7, 10, 1, K.PALMIYE, .03); top = np.array(p[-1]); g = np.random.default_rng(v)
    if m.q > .9:
        m.ball(.1, *(top + (0, .02, 0)), 8, 6, K.PALMIYE, 1.)
        for a in (0.4, 2.5, 4.6): q = top + np.array([math.sin(a) * .13, -.12, math.cos(a) * .13]); [m.ball(.034, *(q + g.normal(size=3) * (.028, .05, .028)), 5, 4, K.FLAT, ('a8682c', '8a4a20', 'c08038')[i % 3]) for i in range(8)]
        for i in range(6): a = i * 1.05 + .5; frond(m, top + (0, -.03, 0), (math.sin(a), 0, math.cos(a)), .62 * g.uniform(.85, 1.1), .4, .86, K.PALMC, (1.5, 1.02, .62), 2, .1, .4, 2.6, .62, -.12)
    for lay, (n, L, dr, li) in enumerate(((9, 1.2, 1.0, .14), (9, 1.28, .66, .44), (6, 1., .2, .66))):
        for i in range(n): a = i / n * 6.283 + lay * .4 + g.normal() * .1; frond(m, top, (math.sin(a), 0, math.cos(a)), L * g.uniform(.9, 1.08), .52, dr * g.uniform(.9, 1.12), K.PALMC, col('f4f0d8') * (.74 + .1 * lay), 4 if m.q > .9 else 2, .12, .8, 2.6, .7 + .15 * lay, li)
def sakura(m, v=0):
    """kiraz: alçaktan çatallanan koyu gövde, yana yayılan çiçek bulutları"""
    g = np.random.default_rng(v + 60); govde(m, [(0, -.12, 0), (0, .02, 0), (.06, .35, .02), (.1, .72, 0), (.04, 1.1, .04)], [.17, .13, .098, .088, .05], (.82, .74, .72), .55, 5, 11, v, yumru=.12); pts = []; n = 6
    for i in range(n): a = i / n * 6.283 + g.random() * .5; R = g.uniform(.56, .7); pts.append((math.sin(a) * R, 1.4 + g.uniform(-.12, .2), math.cos(a) * R, g.uniform(.34, .42)))
    dallar(m, lambda y: (.09, y, .01), pts, .058, (.8, .72, .7), v * 3, y0=.58, y1=.86, kalk=.2)
    for i in range(3): a = i * 2.1 + g.random(); pts.append((.03 + math.sin(a) * .26, 1.82 + g.uniform(-.08, .1), math.cos(a) * .26, .38))
    crown(m, pts, K.BLOSSOMC, (1.12, 1.02, 1.06), 1.6, 12, 1.5, K.BLOSSOM, (.86, .6, .68), .84, tilt=.85)
def bamboo(m, v=0):
    g = np.random.default_rng(v + 70); pts = []
    for i in range(9):
        a = i * .9; R = .34 * (i > 0) * g.uniform(.6, 1.1); x, z = math.sin(a) * R, math.cos(a) * R; h = 2.3 + g.random() * 1.; tx = x * 1.5 + g.normal() * .16; tz = z * 1.5 + g.normal() * .16; C = [np.array((x + (tx - x) * t ** 1.8, h * t, z + (tz - z) * t ** 1.8)) for t in np.linspace(0, 1, 5)]; m.boru(C, [.036, .034, .031, .025, .012], 7, K.FLAT, ('9ab850', '88a845', 'b8bc5a')[i % 3], yumru=0)
        if m.q > .9: [m.rod(c, c + (0, .022, 0), .041 - .013 * t, K.FLAT, 'aab478' if i % 2 else '6f8a3a', seg=6) for t in (.12, .25, .38, .5, .62) for c in [np.array((x + (tx - x) * t ** 1.8, h * t, z + (tz - z) * t ** 1.8))]]
        pts += [(tx, h * .97, tz, .3), (tx * .8 + x * .2, h * .76, tz * .8 + z * .2, .27)]
    crown(m, pts, K.BAMBOOC, (.84, .88, .8), 2.4, 6, 1.7, None, sway=1., tilt=.7)
def bush(m, berry=True):
    crown(m, [(0, .3, 0, .3), (.24, .22, .12, .26), (-.22, .22, .1, .27), (.02, .22, -.24, .27)], K.BIRCHC if berry else K.LEAFC, 'd8f0b8' if berry else 'c8d8a8', 1.2, 9, 1.35, K.LEAF, .45, .85, y0=.05, sway=.5); g = np.random.default_rng(3); berry and [m.ball(.036, math.sin(a) * r, y, math.cos(a) * r, 5, 4, K.FLAT, (1.4, .14, .17)) for a, r, y in ((g.random() * 6.28, .33 + g.random() * .16, .2 + g.random() * .3) for _ in range(24))]
def dokuntu(m, n, R, mats, seed=0, r=(.05, .12), inner=.55):
    """kayanın dibine dökülmüş kırıklar"""
    g = np.random.default_rng(seed + 100); n = n if m.q > .9 else n // 2
    for i in range(n): a = i / n * 6.283 + g.normal() * .3; d = inner + (R - inner) * g.random() ** .8; q = g.uniform(*r); k, t = mats[i % len(mats)]; m.kaya(q, math.sin(a) * d, q * .3, math.cos(a) * d, k, t, .75, 1., g.uniform(.7, 1.15), 11, i + seed * 50, pah=0 if q < .085 else .06, ry=g.random() * 6.28)
def kulce(m, P, seed=0):
    """altın külçeleri: kayadan fışkıran, yüzeyi parlak topaklar"""
    g = np.random.default_rng(seed + 300)
    for i, (x, y, z, r) in enumerate(P): m.kaya(r, x, y, z, K.GOLD, (1.18, 1.02, .72), g.uniform(.75, 1.05), 1., g.uniform(.8, 1.2), 9 if r > .05 else 8, i + seed * 40, pah=.16 if r > .05 else 0, ry=g.random() * 6.28, rx=g.normal() * .3, kenar=1.12)
GK = [[(.5, -.02, .34, -.04, 1.3, 0, .1), (.4, .43, .2, .12, 1.12, .3, -.18), (.4, -.42, .22, .16, 1.2, -.2, .2), (.33, .12, .15, .47, .95, .4, 0), (.36, -.2, .2, -.46, 1.15, -.35, .1), (.29, .46, .12, -.36, 1., -.2, -.2)],
      [(.44, -.26, .32, .06, 1.42, .05, .12), (.46, .28, .28, -.14, 1.2, -.1, -.16), (.36, .5, .14, .3, 1., .25, -.2), (.34, -.06, .15, .46, .95, .4, .05), (.32, -.56, .14, -.24, 1.05, -.2, .25), (.3, .04, .16, -.52, 1.1, -.4, 0)]]
def gold(m, v=0, s=0):
    """altın madeni: koyu, sivri kayalar, içlerinde kalın damarlar ve külçeler; s: 0 dolu, 1 yarılanmış, 2 bitmek üzere"""
    g = np.random.default_rng(v + 21); T = ((1.12, 1.06, 1.), (1.02, .97, .92), (1.2, 1.12, 1.04)); L = GK[v]; k = (1., .74, .5)[s]; Y = {}
    for i, (r, x, y, z, sy, rx, rz) in enumerate(L):
        if s == 2 and i in (0, 3, 5): continue
        q = k if i < 3 else (1., .88, .75)[s]; Y[i] = m.kaya(r * (.55 + .45 * q), x, y * q - .02, z, K.ORE, T[i % 3], sy * (.6 + .4 * q), 1., .92, 15, i + v * 20 + s * 3, .15, .055, i * 1.1, rx * .5, rz, uvk=.92)
    if s: m.kaya(.3, .0, .06, .02, K.ORE, 1.05, .6, 1.2, 1., 13, 60 + v + s, 0, .06)
    for i, f in Y.items():                                                  # külçeler kayaların yüzüne gömülü, çoğu öne ve yukarı bakar
        for j in range((3, 3, 2, 2, 1, 1)[i] - (s > 0 and i < 2)): a = i * 1.3 + j * 2.1 + g.normal() * .3; r = g.uniform(.055, .088); p = f((math.sin(a) * .8, g.uniform(.15, 1.1), math.cos(a) * .8 + .35)); kulce(m, [(*p, r)], v * 50 + i * 5 + j)
    dokuntu(m, (13, 17, 20)[s], .93, [(K.ORE, 1.1), (K.ORE, .95), (K.ROCK, (.8, .74, .68))], v + s * 2, inner=(.62, .45, .2)[s]); kulce(m, [(math.sin(a) * d, .03, math.cos(a) * d, r) for a, d, r in zip(g.random(7) * 6.28, g.uniform(.6, .92, 7), g.uniform(.028, .045, 7))], v + 9)
SK = [[(.5, -.1, .16, -.08, .5, 1.2, 1.05, .1), (.44, .36, .13, .24, .46, 1.05, .95, .5), (.4, -.42, .12, .34, .42, 1.1, .85, -.4), (.42, -.12, .44, -.16, .5, 1.05, .9, .35), (.3, .4, .34, .14, .5, 1., .95, .15), (.27, -.2, .69, -.2, .55, 1.05, .9, -.2), (.32, .44, .1, -.42, .5, 1.1, .9, .9)],
      [(.5, .12, .16, -.04, .5, 1.15, 1.1, -.2), (.42, -.42, .13, .1, .5, .95, 1.15, .2), (.38, .2, .12, .46, .44, 1.25, .8, .1), (.4, .18, .45, -.14, .52, 1., .95, -.5), (.33, -.38, .36, .02, .5, .95, 1.05, .1), (.26, .26, .7, -.16, .6, .95, 1., .3), (.33, -.3, .1, -.48, .48, 1.15, .85, .4)]]
def stone(m, v=0, s=0):
    """taş ocağı: üst üste yatan açık renkli kireçtaşı kütleleri; azaldıkça basamak basamak alçalır, yanında kesilmiş bloklar kalır"""
    g = np.random.default_rng(v + 31); T = ((1.03, 1., .94), (.94, .92, .87), (1.1, 1.07, 1.), (.98, .95, .88)); yat = ((.13, -.07), (-.1, .09))[v]
    for i, (r, x, y, z, sy, sx, sz, ry) in enumerate(SK[v]):
        if (s >= 1 and i in (5, 3)) or (s == 2 and i in (0, 4, 1)): continue
        m.kaya(r, x, y, z, K.ROCK, T[(i + v) % 4], sy, sx, sz, 17, i + v * 30, (.8, .8, .75, .7, .6, .35, .7)[i], .05, ry, yat[0] + g.normal() * .03, yat[1] + g.normal() * .03, uvk=.95, kenar=1.1)
    if s == 2: m.kaya(.44, .02, .02, 0, K.ROCK, T[0], .3, 1.2, 1.1, 14, 71 + v, .8, .05, .2, *yat)
    B = [(.62, 0, -.62, .3), (.34, 0, -.74, -.2), (.5, .17, -.66, .15), (-.66, 0, -.52, .7), (-.7, 0, .1, .1)][:(1, 3, 5)[s]]; [m.box(.24, .16, .17, x * (1 if v == 0 else -1), y, z, K.ROCK, (1.16, 1.12, 1.03), bev=.018, ry=q) for x, y, z, q in B]
    dokuntu(m, (13, 17, 20)[s], .93, [(K.ROCK, T[0]), (K.ROCK, T[1]), (K.ROCK, (.86, .83, .77))], v + 7 + s * 2, inner=(.62, .45, .2)[s])
def rock(m, v):
    m.kaya(.42, 0, .14, 0, K.ROCK, 1.06, .8 + .3 * v, 1.1, .95, 16, v * 7 + 2, .2, .05, rz=.12); m.kaya(.27, .4, .07, .16, K.ROCK, .98, .75, 1., 1.1, 14, v + 30, .2, .05); v and m.kaya(.23, -.36, .08, .22, K.ROCK, 1.1, .85, 1., 1., 13, v + 31, 0, .05); dokuntu(m, 5, .62, [(K.ROCK, 1.)], v + 3, (.04, .08), .4)
def tuft(m, seed=0, n=11, h=.3, tint=('5f8a2e', '9cc04c'), w=.03, R=.2, mat=K.FLAT):
    g = np.random.default_rng(seed)
    for i in range(n):
        a = g.random() * 6.28; r = g.random() ** .5 * R; x, z = math.sin(a) * r, math.cos(a) * r; H = h * (.6 + .6 * g.random()); b = g.random() * 6.28; dx, dz = math.sin(b) * w, math.cos(b) * w; lx, lz = math.sin(a) * H * .45 * g.random(), math.cos(a) * H * .45 * g.random(); c = np.array([col(tint[0]) * .6, col(tint[0]) * .6, col(tint[0]) * .5 + col(tint[1]) * .5, col(tint[0]) * .5 + col(tint[1]) * .5, col(tint[1])])
        m.add([[x - dx, 0, z - dz], [x + dx, 0, z + dz], [x - dx * .7 + lx * .4, H * .55, z - dz * .7 + lz * .4], [x + dx * .7 + lx * .4, H * .55, z + dz * .7 + lz * .4], [x + lx, H, z + lz]], [[0, 1, 0]] * 5, [[0, 0]] * 5, [[0, 1, 3], [0, 3, 2], [2, 3, 4]], mat, tint=c, fl=2); m.parts[-1][4][:, 3] = (0, 0, .35, .35, 1)
def flower(m, seed, c): tuft(m, seed, 6, .2); g = np.random.default_rng(seed + 1); [(m.rod((x, 0, z), (x, h, z), .006, K.FLAT, '5f8a2e', seg=3, cap=False), [m.add([[x, h, z], [x + math.sin(a) * .05, h + .012, z + math.cos(a) * .05], [x + math.sin(a + .9) * .05, h + .012, z + math.cos(a + .9) * .05]], [[0, 1, 0]] * 3, [[0, 0]] * 3, [[0, 1, 2]], K.FLAT, tint=c) for a in np.linspace(0, 5.03, 5)], m.ball(.014, x, h + .012, z, 5, 3, K.FLAT, 'f0c840')) for x, z, h in ((g.uniform(-.2, .2), g.uniform(-.2, .2), g.uniform(.14, .26)) for _ in range(5))]
def reeds(m): tuft(m, 9, 12, .75, ('5a7a34', 'a8b860'), .022, .22); g = np.random.default_rng(1); [(m.rod((x, 0, z), (x * 1.2, .8, z * 1.2), .008, K.FLAT, '7a8a44', seg=3), m.rod((x * 1.2, .72, z * 1.2), (x * 1.22, .88, z * 1.22), .022, K.FLAT, '6a4424', seg=5)) for x, z in g.uniform(-.17, .17, (4, 2))]
def stump(m): govde(m, [(0, -.1, 0), (0, .02, 0), (0, .1, 0), (.01, .22, 0)], [.17, .135, .112, .102], 1.1, .6, 5, 11, 3, ara=1); m.lathe([(.108, .212), (.1, .226), (.05, .222), (0, .224)], 11, K.BEAM, (.92, 1.12, 1.4)); [m.kaya(.035, x, .02, z, K.BEAM, (.86, 1.02, 1.24), .4, n=8, seed=i, pah=0) for i, (x, z) in enumerate(((.24, .1), (-.2, .17), (.12, -.25), (.27, -.06)))]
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
    if n == 'boulder': m.kaya(.14, 0, 0, 0, K.ROCK, 1.1, n=16, seed=4, pah=.09)
    if n == 'ball': m.ball(.07, 0, 0, 0, 7, 5, K.STEEL, .45)
    if n == 'bigball': m.ball(.12, 0, 0, 0, 8, 6, K.ROCK, .7)
    if n == 'axep': m.rod((0, 0, -.2), (0, 0, .2), .018, K.BEAM, 1., seg=4); units.axehead(m, .16, .15)
    if n == 'jav': m.rod((0, 0, -.42), (0, 0, .36), .014, K.BEAM, 'b08850', seg=5); m.rod((0, 0, .36), (0, 0, .54), .026, K.STEEL, 1.2, .002, 4)
    if n == 'bolt': m.rod((0, 0, -.55), (0, 0, .45), .026, K.BEAM, 1.3, seg=5); m.rod((0, 0, .45), (0, 0, .72), .055, K.STEEL, 1.2, .003, 4); [m.box(.14 if i else .01, .01 if i else .14, .22, 0, 0 if i else -.07, -.44, K.CLOTH, 'b03028', bev=0) for i in (0, 1)]
    if n == 'tas': m.kaya(.05, 0, 0, 0, K.ROCK, 1.15, n=9, seed=6, pah=.1)
    if n == 'zipkin': m.rod((0, 0, -.6), (0, 0, .42), .015, K.BEAM, '9a7046', seg=5); m.rod((0, 0, .4), (0, 0, .7), .012, K.STEEL, 1.1, .008, 5); m.rod((0, 0, .74), (0, 0, .62), .004, K.STEEL, 1.25, .034, 4); [m.rod((0, s_ * .034, .61), (0, s_ * .052, .55), .009, K.STEEL, 1.1, .003, 4) for s_ in (-1, 1)]; m.rod((0, 0, -.6), (0, .02, -1.05), .008, K.HAY, 1., seg=3)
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
    if n == 'rally': m.rod((0, 0, 0), (0, 1.3, 0), .025, K.BEAM, '8a5a34'); m.ball(.05, 0, 1.33, 0, 7, 5, K.GOLD); ral = lambda u, v: np.stack([.02 + u * .78, 1.26 - v * .56 * (1 - u * .6) - u * .168, .05 * np.sin(u * 5)], 1); [(m.swaygrid(ral, 7, 3, K.CLOTH, sg, team=1), m.armali(-1, ral, 7, 3, .29, .98, .215, sg)) for sg in (-1, 1)]; m.lathe([(.12, 0), (.1, .05), (0, .06)], 8, K.ROCK)
    if n == 'c_wood':
        with m.on(units.CHEST): [m.rod((-.3, .74 + (i % 2) * .08, .24 + (i // 2) * .07), (.3, .74 + (i % 2) * .08, .24 + (i // 2) * .07), .042, K.BARK, 1.2, seg=6) for i in range(4)]
    if n in ('c_food', 'c_gold', 'c_stone'):
        with m.on(units.CHEST), m.at(0, .68, .26):
            if n == 'c_food': m.lathe([(.1, 0), (.15, .12), (.14, .13), (0, .1)], 10, K.HAY, .9); [m.ball(.045, math.sin(a) * .07, .14, math.cos(a) * .07, 6, 5, K.FLAT, t) for a, t in ((0, 'd8402c'), (1.6, 'e8b040'), (3.1, 'd8402c'), (4.6, '8ab040'))]
            else: m.box(.28, .06, .2, 0, 0, 0, K.PLANK, 1.); [m.kaya(.072, x, y, z, k, t, .85, n=11, seed=int(9 + x * 90), pah=.1, ry=x * 30) for x, y, z, k, t in (((-.08, .09, .01, K.ORE, 1.2), (.07, .09, .03, K.GOLD, (1.15, 1., .7)), (0, .1, -.05, K.GOLD, (1.1, .96, .7)), (.0, .13, .05, K.ORE, 1.25)) if n == 'c_gold' else ((-.08, .09, 0, K.ROCK, 1.3), (.07, .09, .03, K.ROCK, 1.15), (0, .1, -.05, K.ROCK, 1.4), (.0, .14, .05, K.ROCK, 1.25)))]
def hut(m, x, z, w, d, h, ry=0, tint='f2e6cc', roof=K.THATCH, rt=1.):
    with m.at(x, 0, z, ry):
        m.box(w + .08, .1, d + .08, mat=K.RUBBLE); m.box(w, h, d, y=.06, mat=K.PLASTER, tint=tint, bev=.02); m.gable(w, d, w * .52, 0, h + .04, 0, roof, rt, .13, .08, sag=.02)
        for X in (-w / 2, w / 2):
            for Z in (-d / 2, d / 2): m.box(.07, h, .07, X, .06, Z, K.BEAM, .8, bev=.01)
        m.box(w + .04, .06, .05, 0, h * .55, d / 2, K.BEAM, .8, bev=0); m.box(.24, .42, .04, -w * .15, .08, d / 2 + .02, K.PLANK, '8a5a34', bev=.01); m.box(.17, .15, .04, w * .26, h * .52, d / 2 + .02, K.WINDOW, 1., bev=0, fl=1)
def village(m, r):
    """tarafsız köy: üç kulübe, ortada bayrak direği, işine göre avlu"""
    hut(m, -.82, -.78, 1.15, .95, .62); hut(m, .85, -.85, 1., .9, .56, -.25, 'e9d8b6'); hut(m, -.95, .78, .9, .8, .52, .35, 'efe0c4', K.SHINGLE)
    m.lathe([(.26, 0), (.22, .08), (.12, .12), (.1, .2), (0, .2)], 10, K.RUBBLE, 1.1, sharp=True); m.lathe([(.05, .18), (.05, .34), (.03, .36)], 8, K.BEAM, .9)
    if r == 'f': m.hay(.95, .55, 0, .5, .3); m.hay(.62, 1.05, 0, .42, -.4); m.hay(.9, .6, .3, .4, .9); m.sack(1.25, 1.0); m.sack(1.05, 1.2, 0, .11); m.barrel(.35, 1.35)
    if r == 'w': m.logs(.9, .75, 4, .95, .09, .3); m.logs(.55, 1.3, 2, .7, .08, -.5); m.cyl(.13, .22, 1.35, 0, 1.2, 9, K.BARK); m.rod((1.35, .2, 1.2), (1.5, .55, 1.12), .018, K.BEAM); m.box(.12, .08, .03, 1.5, .52, 1.12, K.STEEL)
    if r == 'g': [m.kaya(q * 1.1, x, q * .55, z, K.ORE, 1.15, n=14, seed=i + 5, ry=i) for i, (x, z, q) in enumerate(((.95, .7, .24), (.68, 1.05, .17), (1.25, 1.0, .19), (1.0, 1.32, .13)))]; kulce(m, [(.92, .3, .84, .06), (1.2, .2, 1.12, .05), (.7, .2, 1.14, .05), (1.02, .05, 1.0, .045), (.8, .05, 1.35, .04)], 3); m.crate(.4, 1.35, 0, .26)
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
    for i in range(8): a = i / 8 * 2 * pi; m.kaya(.08, math.sin(a) * .3, .03, math.cos(a) * .3, K.ROCK, .8, .8, n=11, seed=i, pah=.08)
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
# ---- haritalara özgü simge süsler ----
def _tuf(m, x, z, r, h, seed, tint='e2cba6', sap=True):
    """tek peribacası: yağmurun yontup incelttiği tüf gövde, tepesinde sert bazalt başlık"""
    g = np.random.default_rng(seed + 40); a0 = g.random(3) * 6.28; k = 11; n = 13; lx, lz = g.normal(size=2) * .06 * h
    def f(u, v):
        t = v; R = r * (1.12 * (1 - t) ** 1.35 + .43 + .1 * np.sin(t * 9 + a0[0]) * (1 - t)); an = u * 2 * pi; R = R * (1 + .07 * np.sin(an * 3 + a0[1] + t * 2) + .05 * np.sin(an * 7 + a0[2]) * (1 - t * .6)); return np.stack([x + np.sin(an) * R + lx * t * t, t * h, z + np.cos(an) * R + lz * t * t], 1)
    m.grid(f, k, n, K.ROCK, uvs=(2 * pi * r * .7, h * .6), tint=tint)
    m.kaya(r * .52, x + lx, h * .985, z + lz, K.ROCK, tint, .34, n=16, seed=seed + 9, pah=.04)
    if sap: m.kaya(r * .66, x + lx, h + r * .22, z + lz, K.ROCK, (.5, .43, .39), .62, 1.08, 1., n=14, seed=seed * 3 + 1, kutu=.2, pah=.05, ry=seed); m.kaya(r * .4, x + lx * 1.05, h + r * .66, z + lz, K.ROCK, (.44, .38, .35), .55, n=12, seed=seed * 3 + 2, pah=.06)
def peri(m, v):
    T = ((1.58, 1.36, 1.07), (1.55, 1.24, .92), (1.6, 1.44, 1.2))[v]
    if v == 0: _tuf(m, 0, 0, .62, 2.9, 3, T); _tuf(m, .78, .42, .4, 1.7, 5, T); m.kaya(.3, -.72, .1, .4, K.ROCK, T, .7, n=13, seed=9)
    if v == 1: _tuf(m, -.45, -.12, .5, 2.2, 7, T); _tuf(m, .42, -.3, .54, 2.65, 8, T); _tuf(m, .1, .58, .42, 1.55, 9, T); m.kaya(.22, .95, .06, .5, K.ROCK, (.56, .48, .43), .7, n=12, seed=4)
    if v == 2: _tuf(m, 0, 0, .78, 2.1, 12, T, False); _tuf(m, .06, -.04, .44, 3.1, 13, T); _tuf(m, -.86, .3, .34, 1.25, 14, T); m.box(.2, .34, .05, .1, .3, .86, K.FLAT, '2a1c14', bev=0); m.box(.14, .16, .05, -.24, 1.02, .66, K.FLAT, '2a1c14', bev=0)
    dokuntu(m, 9, 1.15, [(K.ROCK, T), (K.ROCK, (.6, .52, .46))], v + 21, (.05, .13), .55)
def dev_kaya(m, v):
    """yolu kesen iri kaya öbeği"""
    if v: m.kaya(.78, -.1, .3, 0, K.ROCK, 1.04, .95, 1.1, .9, 18, 31, .25, .06, rz=.1); m.kaya(.5, .72, .14, .3, K.ROCK, .98, .8, 1., 1.1, 16, 33, .2, .06); m.kaya(.36, -.68, .08, .56, K.ROCK, 1.1, .75, n=14, seed=35)
    else: m.kaya(.66, .1, .5, -.1, K.ROCK, 1., 1.5, .9, .95, 19, 41, .3, .06, rx=.12); m.kaya(.52, -.62, .16, .25, K.ROCK, 1.08, .85, 1.1, .9, 16, 43, .15, .06); m.kaya(.4, .55, .08, .62, K.ROCK, .95, .7, n=15, seed=45)
    dokuntu(m, 9, 1.15, [(K.ROCK, 1.), (K.ROCK, .9)], v + 51, (.05, .14), .5)
def sutun(m, v):
    """eski çağdan kalma mermer sütun: 0 kırık ama ayakta, 1 devrilmiş tamburlar"""
    M_ = 'efe6d4'; yiv = lambda y0, y1, r0, r1, **k: m.grid(lambda u, w: np.stack([np.sin(u * 2 * pi) * (r0 + (r1 - r0) * w) * (1 - .06 * np.abs(np.sin(u * 10 * pi))), y0 + (y1 - y0) * w, np.cos(u * 2 * pi) * (r0 + (r1 - r0) * w) * (1 - .06 * np.abs(np.sin(u * 10 * pi)))], 1), 40, 3, K.PLASTER, tint=M_, **k)
    if v == 0:
        m.box(.72, .12, .72, 0, 0, 0, K.ASHLAR, M_, bev=.02); m.lathe([(.32, .12), (.35, .17), (.3, .22), (.29, .26)], 18, K.PLASTER, M_); yiv(.26, 1.95, .26, .235); m.kaya(.235, 0, 1.96, 0, K.PLASTER, M_, .5, n=13, seed=3, pah=.03); m.kaya(.14, .5, .04, .38, K.PLASTER, M_, .7, n=12, seed=6)
    else:
        with m.at(-.5, .26, 0, .3, pi / 2): yiv(-.5, .42, .26, .25); m.grid(lambda u, w: np.stack([np.sin(u * 2 * pi) * .25 * w, np.full(len(u), .42), np.cos(u * 2 * pi) * .25 * w], 1), 20, 1, K.PLASTER, tint=M_, out=(0, 1, 0)); m.grid(lambda u, w: np.stack([np.sin(u * 2 * pi) * .26 * w, np.full(len(u), -.5), np.cos(u * 2 * pi) * .26 * w], 1), 20, 1, K.PLASTER, tint=M_, out=(0, -1, 0))
        with m.at(.55, .2, .42, -.6, .12): m.box(.62, .13, .62, 0, .12, 0, K.PLASTER, M_, bev=.02); m.lathe([(.24, -.12), (.26, -.04), (.33, .1), (.3, .12)], 18, K.PLASTER, M_); [m.ball(.08, X, .06, Z, 8, 6, K.PLASTER, M_, sy=1.1) for X in (-.27, .27) for Z in (-.27, .27)]
        m.kaya(.2, .6, .05, -.5, K.PLASTER, M_, .7, n=13, seed=16); m.kaya(.13, -.2, .03, .62, K.PLASTER, M_, .7, n=12, seed=18)
    dokuntu(m, 5, .8, [(K.PLASTER, M_)], v + 61, (.03, .07), .5)
def balbal(m, v):
    """bozkırın taş ninesi: kabaca yontulmuş yüz, göğüste birleşen eller"""
    T = (1.4, 1.34, 1.22) if v == 0 else (1.24, 1.16, 1.02); H = 1.2 - v * .22; e = 0 if v == 0 else .1
    with m.at(0, 0, 0, 0, 0, e):
        m.loft([(0, -.1, 0, .2, .15), (0, H * .3, 0, .22, .16), (0, H * .62, 0, .23, .155), (0, H * .72, 0, .17, .13), (0, H * .76, 0, .105, .105), (0, H * .84, .01, .135, .13), (0, H * .96, 0, .125, .125), (0, H * 1.03, 0, .06, .06)], 12, K.ROCK, T, sq=2.6)
        for X in (-1, 1): m.rod((X * .2, H * .6, .06), (X * .05, H * .42, .165), .042, K.ROCK, T, .036, 6); m.box(.05, .018, .02, X * .05, H * .915, .12, K.ROCK, (.7, .66, .6), bev=0)
        m.box(.03, .07, .04, 0, H * .86, .125, K.ROCK, T, bev=.008); m.box(.07, .014, .02, 0, H * .835, .125, K.ROCK, (.7, .66, .6), bev=0); m.box(.34, .035, .06, 0, H * .3, .13, K.ROCK, (1.02, .97, .88), bev=.008); m.rod((-.02, H * .4, .19), (.02, H * .48, .19), .035, K.ROCK, T, .045, 7)
    m.pebbles(6, .34, 3 + v, (.05, .1))
def batik(m):
    """kıyıya vurmuş ahşap gemi: yan yatmış kaburgalar, kopmuş kaplamalar, kırık direk"""
    with m.at(0, .1, 0, 0, .05, .3):
        L = 1.75; w = lambda t: .62 * (1 - abs(t) ** 2.4) + .03; b = lambda t: .16 * abs(t) ** 3; T = (.62, .57, .52)
        m.rod((0, 0, -L), (0, 0, L), .055, K.BEAM, T, seg=6); m.rod((0, 0, L), (0, .95, L + .38), .055, K.BEAM, T, .035, 6); m.rod((0, 0, -L), (0, .7, -L - .22), .05, K.BEAM, T, .035, 6)
        for i in range(11):
            t = -.88 + i * .176; W = w(t); g = np.random.default_rng(i + 3)
            for sg in (-1, 1): k = g.uniform(.55, 1.) if sg > 0 else g.uniform(.75, 1.); P_ = [(sg * W * math.sin(q * k * 1.45), b(t) + .72 * (1 - math.cos(q * k * 1.45)) + .02, t * L) for q in np.linspace(0, 1, 5)]; [m.rod(p, q, .032, K.BEAM, T, seg=5) for p, q in zip(P_, P_[1:])]
        for sg, n0 in ((-1, 5), (1, 3)):
            for j in range(n0):
                g = np.random.default_rng(j * 7 + sg + 9); t0, t1 = (-.9 + g.random() * .3, .9 - g.random() * .3) if j != 2 else (-.9, .1); a = (.22 + j * .2) * 1.25
                pt = lambda t, a: (sg * w(t) * math.sin(a) * 1.04, b(t) + .72 * (1 - math.cos(a)), t * L); ts = np.linspace(t0, t1, 7)
                for p, q in zip(ts, ts[1:]): m.quad(pt(p, a + .1), pt(q, a + .1), pt(q, a - .1), pt(p, a - .1), K.PLANK, tint=(1.2, 1.16, 1.1), out=(sg, -.3, 0)); m.quad(pt(p, a + .1), pt(q, a + .1), pt(q, a - .1), pt(p, a - .1), K.PLANK, tint=(.7, .66, .62), out=(-sg, .5, 0))
        m.rod((0, .05, .15), (.16, 1.35, .05), .06, K.BEAM, T, .05, 7); m.rod((.1, .5, .4), (-.75, .08, .9), .04, K.BEAM, T, seg=6)
    m.barrel(1.1, .5); m.rod((-1.2, .04, -.9), (-.5, .08, -1.4), .04, K.BEAM, '8a6a4a', seg=5)
def nilufer(m):
    """göl üstünde yüzen yapraklar ve çiçekler"""
    g = np.random.default_rng(5)
    for i in range(9):
        a = i * 2.4; r = .1 + i * .075; x, z = math.sin(a) * r, math.cos(a) * r; q = g.uniform(.09, .16); a0 = g.random() * 6.28; t = np.linspace(.35, 5.93, 9) + a0; c = col('4c8a3a') * g.uniform(.85, 1.2); y = .012 + i * .002; m.add([[x, y, z]] + [[x + math.sin(b) * q, y + .008, z + math.cos(b) * q] for b in t], [[0, 1, 0]] * 10, [[0, 0]] * 10, [[0, k + 1, k + 2] for k in range(8)], K.FLAT, tint=c, fl=2); m.parts[-1][4][:, 3] = 0
    for x, z, c in ((.12, .3, 'fbe4ee'), (-.3, -.12, 'fff6fa')):
        for k in range(8): b = k * .785; h = .07; m.add([[x, .02, z], [x + math.sin(b - .28) * .05, .05, z + math.cos(b - .28) * .05], [x + math.sin(b) * .085, h, z + math.cos(b) * .085], [x + math.sin(b + .28) * .05, .05, z + math.cos(b + .28) * .05]], [[0, 1, 0]] * 4, [[0, 0]] * 4, [[0, 1, 2], [0, 2, 3]], K.FLAT, tint=c, fl=2); m.parts[-1][4][:, 3] = 0
        m.ball(.022, x, .045, z, 6, 4, K.FLAT, 'f2c838')
def iskelet(m):
    """çölde ağarmış deve iskeleti"""
    B = 'efe4cc'; s = [(0, .1 + .16 * math.sin(i / 11 * pi), -.75 + i * .125) for i in range(12)]; [m.rod(p, q, .034, K.PLASTER, B, seg=6) for p, q in zip(s, s[1:])]; [m.ball(.044, x, y + .02, z, 6, 4, K.PLASTER, B) for x, y, z in s]
    for i in range(3, 10):
        x, y, z = s[i]; R = .3 * math.sin((i - 1.5) / 9 * pi) + .06
        for sg in (-1, 1): k = .55 if (i * 7 + sg) % 5 == 0 else 1.; P_ = [(sg * R * math.sin(a), y + .02 + R * .55 * (math.cos(a) - 1) + .1 * math.sin(a), z + .05 * math.sin(a)) for a in np.linspace(0, 2.5 * k, 6)]; [m.rod(p, q, .017, K.PLASTER, B, seg=5) for p, q in zip(P_, P_[1:])]
    with m.at(.06, .07, .82, .35, .1): m.ball(.105, 0, .02, 0, 10, 7, K.PLASTER, B, sz=1.25, sy=.85); m.loft([(0, .01, .08, .07, .06), (0, -.005, .2, .05, .042), (0, -.02, .31, .042, .03)], 8, K.PLASTER, B); [m.ball(.026, X, .035, .09, 6, 5, K.FLAT, '2a2018') for X in (-.062, .062)]
    [m.rod(p, q, .022, K.PLASTER, B, seg=5) for p, q in (((.42, .03, -.5), (.2, .04, -.75)), ((-.35, .03, .55), (-.55, .03, .25)), ((-.5, .03, -.45), (-.28, .03, -.62)))]; m.pebbles(4, .7, 3, (.03, .06))
def buhar(m):
    """yanardağ bacası: kükürtle sararmış küçük koni"""
    g = np.random.default_rng(8); m.lathe([(.62, -.02), (.42, .1), (.27, .25), (.19, .3), (.13, .26), (.1, .12), (0, .1)], 14, K.ROCK, (.52, .47, .44)); m.lathe([(.3, .23), (.2, .315), (.125, .27)], 14, K.ROCK, (1.35, 1.2, .42))
    for i in range(9): a = i * .7 + g.random() * .4; r = g.uniform(.3, .62); m.kaya(g.uniform(.07, .15), math.sin(a) * r, .03, math.cos(a) * r, K.ROCK, (.5, .45, .42) if i % 3 else (1.25, 1.1, .45), .7, n=12, seed=i + 70, pah=.08)
def mesale(m):
    """tören meydanının ateş kâsesi: üç ayaklı demir sehpa, tunç kâse, kor"""
    m.lathe([(.3, 0), (.3, .05), (.24, .09), (.1, .12)], 12, K.ROCK, .8); [m.rod((math.sin(a) * .25, .05, math.cos(a) * .25), (math.sin(a) * .07, .46, math.cos(a) * .07), .024, K.STEEL, .34, .02, 6) for a in (.5, 2.594, 4.689)]; [m.rod((math.sin(a) * .07, .46, math.cos(a) * .07), (math.sin(a) * .25, .84, math.cos(a) * .25), .02, K.STEEL, .34, .024, 6) for a in (.5, 2.594, 4.689)]
    m.lathe([(.06, .42), (.085, .46), (.06, .5)], 10, K.GOLD, .95); m.lathe([(.02, .66), (.15, .68), (.25, .76), (.295, .87), (.33, .885), (.325, .91), (.28, .9), (.22, .86), (0, .85)], 16, K.GOLD, .9)
    g = np.random.default_rng(4)
    for i in range(9): a = i * 2.4; r = .2 * math.sqrt(i / 9); m.rod((math.sin(a) * r, .86, math.cos(a) * r), (math.sin(a + 1.2) * r * .6, .97 + .05 * g.random(), math.cos(a + 1.2) * r * .6), .022, K.BARK, .35, .014, 5)
def sancak(m, t=0):
    """tören sancağı: 0 yatay kola asılı uzun sancak, 1 rüzgârda dalgalanan iki uçlu bayrak"""
    H = 3.5 if t == 0 else 3.2; m.lathe([(.14, 0), (.12, .06), (.05, .12), (0, .13)], 10, K.STEEL, .5); m.rod((0, 0, 0), (0, H, 0), .032, K.BEAM, '6b4427', .026, 7); [m.lathe([(.03, h), (.05, h + .03), (.03, h + .06)], 8, K.GOLD) for h in (.9, 1.7, H - .1)]
    m.ball(.07, 0, H + .03, 0, 9, 7, K.GOLD); m.lathe([(.02, H + .08), (.065, H + .2), (.045, H + .28), (0, H + .46)], 8, K.GOLD, 1.05)
    if t == 0:
        m.rod((-.5, H - .22, .05), (.5, H - .22, .05), .026, K.GOLD, .95, seg=6); [m.ball(.05, X, H - .22, .05, 7, 5, K.GOLD) for X in (-.52, .52)]; W, L = .88, 1.75
        def f(u, v): a = np.abs(2 * u - 1); return np.stack([(u - .5) * W * (1 - .04 * v), H - .25 - v * L * (1 - .2 * a * np.clip(v * 4 - 3, 0, 1)), .07 + .045 * np.sin(v * 7 + u * 2) * v], 1)
        def kur(u0, u1, v0, v1, nu, nv, z, mat, **k):
            for sg in (1, -1): n0 = len(m.parts); m.grid(lambda u, v: f(u0 + u * (u1 - u0), v0 + v * (v1 - v0)) + np.array([0, 0, sg * z]), nu, nv, mat, fl=2, out=(0, 0, sg), **k); m.parts[n0][4][:, 3] = np.repeat((v0 + np.linspace(0, 1, nv + 1) * (v1 - v0)) ** 1.2 * .55, nu + 1)
        n1 = len(m.parts); kur(0, 1, 0, 1, 6, 10, .002, K.CLOTH, team=1); [m.armali(i, f, 6, 10, 0, H - .25 - L * .43, .41, sg, True) for i, sg in ((n1, 1), (n1 + 1, -1))]; [kur(a, b, 0, .97, 1, 10, .008, K.GOLD) for a, b in ((.035, .085), (.915, .965))]; kur(.035, .965, .035, .065, 4, 1, .008, K.GOLD)
    else:
        def g(u, v): uc = np.clip(u * 4 - 3, 0, 1) * (1 - np.abs(2 * v - 1)); return np.stack([.03 + u * 1.55 - uc * .42, H - .12 - v * .82 - .12 * u, .09 * np.sin(u * 6) * u], 1)
        [(m.swaygrid(g, 9, 4, K.CLOTH, sg, team=1), m.armali(-1, g, 9, 4, .56, H - .12 - .41 - .043, .37, sg, True)) for sg in (1, -1)]; [m.swaygrid(lambda u, v, a=a, b=b: g(u * .98, a + v * (b - a)) + np.array([0, 0, sg * .007]), 9, 1, K.GOLD, sg) for sg in (1, -1) for a, b in ((.05, .1), (.9, .95))]
def bayrak(m): """köyün ortasındaki bayrak: köy kiminse onun armasını taşır"""; m.flag(0, .1, 0, 2.5, .8, .46, tint=.9) if m.civ else m.flag(0, .1, 0, 2.5, .95, .55, tint=.78)
# her devletin paketine girenler: üstlerinde o devletin arması vardır
DEVLETLI = dict(sancak0=sancak, sancak1=lambda m: sancak(m, 1), bayrak=bayrak, rally=lambda m: small(m, 'rally'))
SIMGE = dict(peri0=lambda m: peri(m, 0), peri1=lambda m: peri(m, 1), peri2=lambda m: peri(m, 2), kaya0=lambda m: dev_kaya(m, 0), kaya1=lambda m: dev_kaya(m, 1), sutun0=lambda m: sutun(m, 0), sutun1=lambda m: sutun(m, 1), balbal0=lambda m: balbal(m, 0), balbal1=lambda m: balbal(m, 1), batik=batik, nilufer=nilufer, iskelet=iskelet, buhar=buhar)
TREES = 'oak0 oak1 autumn pine0 pine1 spruce0 spruce1 snow0 snow1 birch0 birch1 cypress0 olive0 palm0 sakura0 sakura1 bamboo0'.split()
ITEMS = dict(crops=crops, oak0=lambda m: oak(m, 0), oak1=lambda m: oak(m, 3, (1.08, 1.02, .86)), autumn=lambda m: oak(m, 2, (1.55, .84, .44)), pine0=pine, pine1=lambda m: pine(m, 4), spruce0=spruce, spruce1=lambda m: spruce(m, 1), snow0=lambda m: spruce(m, 0, True), snow1=lambda m: spruce(m, 1, True), birch0=birch, birch1=lambda m: birch(m, 2, (1.3, 1.04, .6)), cypress0=cypress, olive0=olive, palm0=palm, sakura0=sakura, sakura1=lambda m: sakura(m, 3), bamboo0=bamboo, bush=bush, shrub=lambda m: bush(m, False), gold=gold, stone=stone, **{f'{t}{v}{q}': (lambda m, f=f, v=v, q=q: f(m, v, q)) for t, f in (('gold', gold), ('stone', stone)) for v in (0, 1) for q in (0, 1, 2) if v or q}, rock0=lambda m: rock(m, 0), rock1=lambda m: rock(m, 1), stump=stump, fence=fence, mesale=mesale, bayrak=bayrak, **{f'koy_{r}': (lambda m, r=r: village(m, r)) for r in 'fwgs'}, kamp1=camp, kamp2=lambda m: camp(m, 1), sandik=chest, **{f'scaf{n}': (lambda m, n=n: scaffold(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{f'rub{n}': (lambda m, n=n: rubble(m, n)) for n in (1, 2, 3, 4, 5, 6)}, **{n: (lambda m, n=n: small(m, n)) for n in ('arrow', 'boulder', 'ball', 'bigball', 'axep', 'jav', 'bolt', 'gren', 'tas', 'zipkin', 'lasso', 'kartal0', 'kartal1', 'kartal2', 'neft', 'roket', 'c_wood', 'c_food', 'c_gold', 'c_stone')})
MINES = [f'{t}{x}' for t in ('gold', 'stone') for x in ('', '01', '02', '10', '11', '12')] + ['rock0', 'rock1']
THIN = dict(tuft0=lambda m: tuft(m, 0), tuft1=lambda m: tuft(m, 1, 9, .36), tuftdry=lambda m: tuft(m, 2, 10, .34, ('a08c40', 'e0cc80')), flowerr=lambda m: flower(m, 3, 'e04838'), flowerw=lambda m: flower(m, 4, 'fffaf0'), flowerb=lambda m: flower(m, 5, '7a6ae0'), reeds=reeds)
def make(n, bake=True, q=1., civ=None): m = M(q, tess=1.); m.civ = civ; m.yon = math.pi / 4 if n == 'bayrak' else 0; ({**ITEMS, **THIN, **SIMGE, **DEVLETLI})[n](m); n.startswith('c_') and __import__('units').lift(m); return m.bake() if bake else m
