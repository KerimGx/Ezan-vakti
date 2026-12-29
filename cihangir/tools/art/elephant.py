"""Savaş fili: tek parça gövde (SDF), ayrı kulaklar, dişler, örtü, alın zırhı ve mahfe. Kemikler anim.EREST'te."""
from kit import *
import sculpt as C
from sculpt import ell, cone, chain, U, mir, both, cut, grow, st, mixc
import anim as A
from anim import HIPS, CHEST, HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL, L0a, L0c, L1a, L1c, L2a, L2c, L3a, L3c, TAIL2, TH_R, SH_R, TH_L, SH_L, V, mrg
E = A.EREST; FLOOR = 1.4
def _ele():
    torso = U(.09, ell((0, 1.05, -.02), (.36, .385, .52)), ell((0, 1.17, -.2), (.29, .335, .4)), ell((0, 1.07, -.45), (.32, .37, .29)), ell((0, 1.12, .33), (.315, .36, .26)), ell((0, 1.32, -.2), (.13, .2, .36)))
    fore = mir(U(.03, chain([(.19, 1.02, .35, .165), (.205, .72, .37, .122), (.21, .5, .39, .108), (.21, .2, .37, .1)], .04), cone((.21, .12, .372), (.212, .05, .385), .108, .118)))
    back = mir(U(.035, chain([(.18, 1.02, -.42, .21), (.2, .72, -.37, .15), (.213, .5, -.36, .115), (.215, .3, -.42, .098), (.215, .18, -.43, .1)], .05), cone((.215, .12, -.428), (.217, .05, -.415), .106, .115)))
    neck = chain([(0, 1.18, .42, .27), (0, 1.32, .64, .225), (0, 1.38, .78, .2)], .06)
    head = U(.05, ell((0, 1.44, .82), (.205, .235, .2)), mir(ell((.085, 1.6, .79), (.105, .1, .125))), mir(ell((.115, 1.28, .87), (.095, .14, .13))), ell((0, 1.36, .97), (.145, .17, .11)), ell((0, 1.17, .88), (.085, .09, .13)), mir(cone((.095, 1.24, .97), (.115, 1.14, 1.05), .062, .05)))
    trunk = chain([(0, 1.36, 1.0, .125), (0, 1.2, 1.08, .108), (0, 1.0, 1.105, .09), (0, .8, 1.1, .074), (0, .6, 1.08, .06), (0, .42, 1.07, .05), (0, .29, 1.1, .043), (0, .235, 1.17, .036)], .05, 1.)
    ring = lambda P: trunk(P) - .0045 * np.sin(P[:, 1] * 95) * st(1.25, 1.1, P[:, 1])
    tail = chain([(0, 1.3, -.7, .045), (0, 1.12, -.79, .03), (0, .85, -.8, .02), (0, .66, -.78, .017)], .03)
    hip = mir(chain([(.18, 1.02, -.42, .225), (.2, .72, -.4, .175)], .05)); drape = U(.07, torso, hip); return drape, U(.06, torso, neck), head, U(.045, U(.08, torso, neck), head, ring, fore, back, tail)
TORSO, NECK, HEADF, BODY = _ele()
def EW(P):
    n = len(P); x, y, z = P.T; ax = np.abs(x); o = np.zeros((n, 3)); o[:, 0] = o[:, 1] = HB; o[:, 2] = 1.
    def put(w, a, b): i = w > 0; o[i, 0] = np.broadcast_to(a, n)[i]; o[i, 1] = np.broadcast_to(b, n)[i]; o[i, 2] = w[i]
    wn = st(-.14, .16, (P - (0, 1.36, .6)) @ nrm(np.array([0, .3, .95]))) * st(.86, 1.02, y + (z > .7)); put(wn, HN, HB)
    tr = (z > .9) & (ax < .15) & (y < 1.4); put(st(1.37, 1.17, y) * st(.92, 1.03, z) * st(.14, .1, ax) * tr, HH, HN); put(st(1.03, .83, y) * tr * (z > .95), TH_R, HH); put(st(.7, .5, y) * tr, TH_L, TH_R)
    g = E['rig']; pk = lambda a, b: np.where(x < 0, a, b)
    def side(a, j, b, k): d = nrm(nrm(j - a) + nrm(b - j)); return st(-k, k, (y - j[0]) * d[0] + (z - j[1]) * d[1])
    for J, zl, top, bot, (Aa, Uu, Bb, Cc) in ((g['f'], .37, 1.02, .7, ((L0a, L1a), (L0, L1), (L0b, L1b), (L0c, L1c))), (g['h'], -.4, 1.08, .72, ((L2a, L3a), (L2, L3), (L2b, L3b), (L2c, L3c)))):
        fr = zl > 0; near = ((z > 0) & (z < .7) if fr else (z < 0) & (z > -.7)) & (wn < .02) & ((y > .66) | (ax > .06)); wl = np.where(y < bot, 1., (1 - st(bot, top, y)) * (1 - st(.12, .3, np.abs(z - zl))) * st(0, .12, ax)) * near
        t0, j1, j2 = (J['SP'], J['E'], J['C']) if fr else (J['H'], J['S'], J['K']); u1, u2, u3 = side(t0, j1, j2, .11), side(j1, j2, J['F'], .07), side(j2, J['F'], J['T'], .035); full = wl > .97
        put(np.where(full, 0, wl), np.where(u1 > .5, pk(*Uu), pk(*Aa)), HB)
        for lo, hi, uu, m_ in ((Uu, Aa, u1, u2 <= 0), (Bb, Uu, u2, (u2 > 0) & (u3 <= 0)), (Cc, Bb, u3, u3 > 0)): put(np.where(full & m_, np.maximum(uu, 1e-3), 0), pk(*lo), pk(*hi))
    tl = (z < -.7) & (ax < .06); put(st(1.32, 1.18, y) * tl, TAIL, HB); put(st(1., .76, y) * tl, TAIL2, TAIL); return o
def skin(base, pink=.7, seed=2):
    b = col(base) * 1.22; L = C.lumps(1., 9., seed); L2_ = C.lumps(1., 40., seed + 3); pk = col('b98a7c')
    def f(P, N):
        x, y, z = P.T; c = np.tile(b, (len(P), 1)) * (1 + .1 * L(P) - .2 * st(.8, .3, y) * (np.abs(z) < .7) + .1 * st(1.0, 1.4, y) - .22 * st(-.3, -.9, N[:, 1]))[:, None]; k = pink * np.clip(L2_(P) + .45, 0, 1) * np.maximum(st(.95, 1.1, z) * st(1.55, 1.2, y), 0); c = mixc(c, pk, np.clip(k, 0, .75)); c = mixc(c, col('4a4440'), .5 * st(.12, .03, y) * (z < .8)); return c
    return f
def elephant(m, coat='8a8480', cloth=None, hem=(K.GOLD, 1.), face=None, tusk=1., bells=True, armor=None):
    """cloth: (malzeme, renk, takım) örtü; face: alın zırhı; armor: yan zırh levhaları"""
    q = m.q; H1 = (HB, HB, 1.); g = C.mesh(('ele', q), BODY, (-.45, .0, -.9), (.45, 1.78, 1.28), .0235, int(3300 * q ** 1.35)); C.put(m, g, K.FILDERI, skin(coat), EW, uvk=.8)
    # kulaklar: arkaya ve yana açılan ince yapraklar
    ear = lambda P: grow(U(.05, ell((.335, 1.42, .6), (.165, .19, .02), ry=.62), ell((.33, 1.24, .6), (.105, .15, .017), ry=.62), ell((.21, 1.45, .7), (.07, .13, .03), ry=.62)), lambda P: .006 * np.sin(P[:, 1] * 38))(P); g = C.mesh(('elear', q), mir(ear), (-.55, 1.0, .4), (.55, 1.68, .82), .0165, int(620 * q ** 1.2)); sk = skin(coat)
    C.put(m, g, K.FILDERI, lambda P, N: mixc(sk(P, N) * .96, col('c09484'), .55 * st(.33, .47, np.abs(P[:, 0])) * np.clip(C.lumps(1., 45., 9)(P) + .6, 0, 1)), lambda P: np.stack([np.where(P[:, 0] < 0, SH_R, SH_L), np.full(len(P), HN), st(.17, .25, np.abs(P[:, 0]))], 1))
    with m.on(HN):
        for X in (-1, 1): # dişler, göz
            T = [(X * .115, 1.17, 1.02), (X * .15, 1.05, 1.16), (X * .175, .98, 1.32), (X * .175, .985, 1.47), (X * .155, 1.05, 1.59)]; T = T if tusk >= 1 else T[:4]; r = (.05, .046, .04, .031, .008); [m.rod(a, b, r0, K.FLAT, 'efe6d2', r1, 9) for a, b, r0, r1 in zip(T, T[1:], r, r[1:])]
            for i, c0 in ((1, 1.1), (2, 1.05)): a = np.array(T[i]); d = nrm(np.array(T[i + 1]) - T[i]); m.rod(tuple(a - d * .018), tuple(a + d * .018), r[i] * 1.22, K.GOLD, c0, seg=10)
            with m.at(X * .172, 1.415, .925, X * 1.05): m.ball(.021, 0, 0, 0, 8, 6, K.FLAT, '1c120c', sz=.6); m.ball(.03, 0, .012, -.012, 8, 5, K.FILDERI, col(coat) * .8, sy=.6)
    with m.on(TAIL2): m.loft([(0, .7, -.78, .02, .02), (0, .58, -.78, .036, .03), (0, .46, -.775, .008, .008)], 7, K.HAIR, '1a1614')
    for x, z, b in ((-.212, .4, L0c), (.212, .4, L1c), (-.217, -.4, L2c), (.217, -.4, L3c)): # tırnaklar
        with m.on(b): [m.ball(.027, x + math.sin(a) * .104, .035, z + math.cos(a) * .104 - .015, 6, 4, K.FLAT, 'c8b8a0', sy=1.05, sz=.8) for a in (-.75, 0, .75)] if q > .6 else None; m.lathe_ = 0
        if q > .6 and bells:
            with m.on({L0c: L0b, L1c: L1b, L2c: L2b, L3c: L3b}[b]), m.at(x, .2, z - .03): m.lathe([(.108, -.018), (.122, 0), (.108, .018)], 14, K.GOLD, 1.05)
    if cloth:
        mt, tn, tm = cloth; y0 = .68; k = .16; wd = lambda P: TORSO(np.stack([P[:, 0] / (1 + k * np.clip(1.05 - P[:, 1], 0, 1)), np.maximum(P[:, 1], 1.05), P[:, 2]], 1)); lo = lambda P: y0 + .1 * np.clip(np.abs(P[:, 2] + .05) / .55, 0, 1) ** 3 * 0 + .012 * np.sin(P[:, 2] * 30)
        reg = lambda P: np.maximum(np.maximum(P[:, 2] - .3 - .1 * st(1.0, 1.3, P[:, 1]), -.66 - P[:, 2]), lo(P) - P[:, 1]); bx = ((-.52, .6, -.8), (.52, 1.65, .48)); kp = lambda c, n: ~((n[:, 1] < -.55) & (c[:, 1] < y0 + .05))
        g = C.mesh(('jhul', q), both(grow(wd, .024), reg), *bx, .027, int(1250 * q ** 1.2), keep=kp); C.put(m, g, mt, tn, H1, team=tm, uvk=1.)
        band = lambda w0, w1: (lambda P: np.maximum(reg(P), -(reg(P) + w1)) if False else np.maximum(np.maximum(reg(P), -(np.maximum(np.maximum(P[:, 2] - .3 - .1 * st(1.0, 1.3, P[:, 1]), -.66 - P[:, 2]), lo(P) - P[:, 1]) + w1)), -9))
        g = C.mesh(('jhem', q), both(grow(wd, .033), band(0, .062)), *bx, .019, int(1000 * q ** 1.1), keep=kp); C.put(m, g, hem[0], hem[1], H1, uvk=1.5)
        if q > .6: # püsküller
            for z in np.linspace(-.6, .24, 9):
                for X in (-1, 1): m.rod((X * (.415), y0 + .005, z), (X * (.42), y0 - .055, z), .012, K.GOLD, 1.05, .017, 5, bone=H1)
    if armor:
        mt, tn = armor
        for X in (-1, 1): # yanlarda dört levha
            for i, z in enumerate((-.43, -.1, .2)): 
                with m.at(X * (.372 + (.062, .038, .0)[i]), .8, z, X * pi / 2, -.0), m.on(HB): p = [(-.12, 0), (.12, 0), (.12, .3), (0, .345), (-.12, .3)]; m.plate(p, .02, mt, tn, side=K.GOLD); m.ribbon(p + p[:1], [(a * 1.12, .16 + (b - .16) * 1.08) for a, b in p + p[:1]], .028, K.GOLD, 1.); m.ball(.03, 0, .17, .02, 8, 5, K.GOLD, 1.1, sz=.5)
    if face: # alın zırhı: iki tepeyi izleyen levha, hortuma inen dil
        mt, tn, tm = face; hf = both(grow(U(.05, HEADF, C.chain([(0, 1.36, 1.0, .125), (0, 1.2, 1.08, .108), (0, 1.0, 1.105, .09)], .05)), .013), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - (.045 + .115 * st(1.12, 1.45, P[:, 1])), 1.06 - P[:, 1]), np.maximum(P[:, 1] - 1.69, .8 - P[:, 2])), .006); g = C.mesh(('elfa', q), hf, (-.22, 1.0, .74), (.22, 1.78, 1.3), .0165, int(520 * q ** 1.2)); wf = lambda P: np.stack([np.full(len(P), HH), np.full(len(P), HN), st(1.37, 1.17, P[:, 1])], 1); C.put(m, g, mt, tn, wf, team=tm, uvk=1.6)
        with m.on(HN): m.ball(.05, 0, 1.5, 1.0, 10, 6, K.GOLD, 1.1, sz=.45); m.ball(.022, 0, 1.5, 1.025, 7, 5, K.FLAT, (1.3, .15, .15), sz=.6); [m.ball(.024, X * .1, 1.6, .925, 7, 5, K.GOLD, 1.1, sz=.5) for X in (-1, 1)]
    if bells: # boyun çanı ve zincir
        a = np.linspace(-2.2, 2.2, 13); f = lambda t: (math.sin(t) * .27, 1.18 - math.cos(t) * .29 + .02, .52 + .1 * math.cos(t)); [m.rod(f(u), f(v), .013, K.GOLD, .95, seg=5, bone=(HB, HN, .5)) for u, v in zip(a, a[1:])] if q > .6 else None; m.rod((0, .92, .64), (0, .82, .645), .03, K.GOLD, 1.05, .055, 9, bone=(HB, HN, .5))
def pose_sit(): return A.solve(mrg(dict(fR=(-.3, .2, .12), fL=(.3, .2, .12), kR=(-.8, .35, 1), kL=(.8, .35, 1), chest=(.1, 0, 0), head=(-.02, 0, 0), cape=0), dict(hR=(-.2, .74, .3), hL=(.18, .66, .26), wR=((.1, -.1, 1), (0, 1, 0)))))
def mahout(m, fn):
    from siege import figure
    figure(m, fn, pose_sit(), 0, .98, .5, 0, .92, .6, base=HN)
def howdah(m, kind='war', wood='8a4a2a', canopy=None):
    """fil sırtındaki köşk; içindeki savaşçının yalnızca üst gövdesi görünür"""
    q = m.q > .6; W, D, y, h = .3, .36, FLOOR + .02, .26; z0 = -.14
    with m.on(HB), m.at(0, 0, z0):
        m.box(.52, .1, .66, 0, y - .13, 0, K.KUMAS, 'a02a24', bev=.04); m.box(2 * W + .06, .045, 2 * D + .06, 0, y - .04, 0, K.BEAM, wood)
        for X in (-1, 1): m.rod((X * .3, y - .04, -.18), (X * .37, 1.0, -.16), .014, K.HAY, .9, seg=4); m.rod((X * .3, y - .04, .2), (X * .37, 1.0, .2), .014, K.HAY, .9, seg=4)
        pm, pt, tm = dict(war=(K.PLANK, wood, 0), gold=(K.RUMI, (1.3, 1.1, .6), 0), gun=(K.PLANK, wood, 0))[kind]
        for nx, nz, L, o in ((0, 1, W, D), (0, -1, W, D), (1, 0, D, W), (-1, 0, D, W)):
            hh = h if kind != 'gun' else h * (.55 if nz >= 0 else .9)
            with m.at(nx * o, y, nz * o, math.atan2(nx, nz)):
                m.box(2 * L, hh, .03, 0, 0, 0, pm, pt, bev=.008); m.box(2 * L + .05, .032, .05, 0, hh, 0, K.GOLD if kind == 'gold' else K.BEAM, 1.05 if kind == 'gold' else col(wood) * 1.25, bev=.01)
                if kind == 'war': [m.shield(x, hh * .52, .02, .1, team=1) for x in ((-.15, .15) if nx else (0,))]
                elif kind == 'gold': [m.box(.02, hh, .045, x, 0, 0, K.GOLD, 1.1, bev=.004) for x in np.linspace(-L, L, 4)]; m.box(2 * L - .06, hh * .5, .036, 0, hh * .24, .002, K.KUMAS, 1., team=1, bev=.004)
        [m.rod((X * W, y - .04, Z * D), (X * W, y + (h + .06 if not canopy else .98), Z * D), .02 if canopy else .024, K.GOLD if kind == 'gold' else K.BEAM, 1.05 if kind == 'gold' else col(wood) * 1.15, seg=7) for X in (-1, 1) for Z in (-1, 1)]
        if not canopy: [m.ball(.035, X * W, y + h + .08, Z * D, 7, 5, K.GOLD, 1.05) for X in (-1, 1) for Z in (-1, 1)]
        else:
            cm, ct, tm = canopy; Y = y + .96; w = np.linspace(0, 1, 7); m.box(2 * W + .2, .035, 2 * D + .2, 0, Y, 0, K.GOLD, 1.05, bev=.01)
            prof = [(.5, Y + .03), (.47, Y + .1), (.4, Y + .2), (.27, Y + .3), (.11, Y + .365), (.03, Y + .4), (0, Y + .41)]; m.lathe([(r * .92, yy) for r, yy in prof], 16, cm, ct, team=tm, sqz=1.12); q and [m.lathe([(r * .92 + .008, yy + .002) for r, yy in prof], 2, K.GOLD, 1.05, u0=u - .012, u1=u + .012, sqz=1.12) for u in np.linspace(0, 1, 9)[:-1]]
            m.ball(.045, 0, Y + .43, 0, 8, 6, K.GOLD, 1.1); m.rod((0, Y + .46, 0), (0, Y + .58, 0), .014, K.GOLD, 1.1, .003, 6)
            for nx, nz, L, o in ((0, 1, W + .1, D + .1), (0, -1, W + .1, D + .1), (1, 0, D + .1, W + .1), (-1, 0, D + .1, W + .1)):
                with m.at(nx * o, Y, nz * o, math.atan2(nx, nz)): n = 7; x = np.linspace(-L, L, n * 2 + 1); top = [(a, 0) for a in x]; bot = [(a, -.07 - .045 * (i % 2)) for i, a in enumerate(x)]; [m.ribbon(top, bot, .01, K.KUMAS, 1.05, team=1)]
def guns(m):
    """mahfenin iki yanında döner toplar (gajnal)"""
    with m.on(HB):
        for X in (-1, 1):
            m.rod((X * .29, FLOOR + .1, .08), (X * .29, FLOOR + .3, .08), .024, K.STEEL, .7, seg=6)
            with m.at(X * .29, FLOOR + .33, .0, 0, pi / 2 + .05): m.lathe([(0, -.24), (.03, -.235), (.024, -.2), (.06, -.17), (.06, .06), (.05, .1), (.045, .5), (.062, .54), (.058, .58), (.034, .58), (.03, .48)], 12, K.GOLD, (.95, .8, .58)); [m.lathe([(r, y), (r + .012, y + .015), (r, y + .03)], 12, K.GOLD, 1.05) for r, y in ((.06, -.1), (.05, .14), (.047, .34))]
