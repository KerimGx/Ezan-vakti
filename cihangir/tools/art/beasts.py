"""At, koyun ve geyik: tek parça gövdeler (sculpt.py) + yele, kuyruk, toynak, boynuz."""
from kit import *
import sculpt as C
from sculpt import ell, cone, chain, U, mir, both, cut, grow, st, mixc
import anim as A
from anim import HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL, L0a, L0c, L1a, L1c, L2a, L2c, L3a, L3c, HC, TAIL2
def qweights(R, top, bot, neck=(.07, .2), head=.05, kn=.04):
    """dört ayaklı ağırlıkları: R dinlenme eklemleri; top/bot: bacağın gövdeye karıştığı yükseklikler (ön, arka).
    Her bacak dört kemik: omuz/but, üst, incik, toynak; gövde iki kemik (göğüs, sağrı)"""
    nd = nrm(R[HH] - R[HN]); g = R['rig']; ls = g['ls'][1]
    def side(P, a, j, b, k): # eklemin açıortay düzlemine göre alt taraf 0..1
        d = nrm(nrm(j - a) + nrm(b - j)); return st(-k, k, (P[:, 1] - j[0]) * d[0] + (P[:, 2] - j[1]) * d[1])
    def w(P):
        n = len(P); o = np.zeros((n, 3)); o[:, 0] = HC; o[:, 1] = HB; x, y, z = P.T; o[:, 2] = 1 - st(ls - .17, ls + .1, z); s = (P - R[HN]) @ nd; wn = st(-neck[0], neck[1], s) * st(.1, .22, z); i = wn > 0; o[i] = np.stack([np.full(i.sum(), HN), np.full(i.sum(), HB), wn[i]], 1)
        hd = nrm(np.array([0, -.42, .9])); s2 = (P - R[HH]) @ hd; wh = st(-head, head, s2) * (s > .1); i = wh > 0; o[i] = np.stack([np.full(i.sum(), HH), np.full(i.sum(), HN), wh[i]], 1); ax = np.abs(x)
        for fr, J, (Ba, Bu, Bb, Bc) in ((1, g['f'], ((L0a, L1a), (L0, L1), (L0b, L1b), (L0c, L1c))), (0, g['h'], ((L2a, L3a), (L2, L3), (L2b, L3b), (L2c, L3c)))):
            q = 0 if fr else 1; t0, j1, j2, F, T = (J['SP'], J['E'], J['C'], J['F'], J['T']) if fr else (J['H'], J['S'], J['K'], J['F'], J['T']); near = (z > 0) if fr else (z < 0); zl = np.interp(y, [j1[0], t0[0]], [j1[1] + (.02 if fr else -.06), t0[1] + (.05 if fr else 0)])
            up = t0[0] + (.0 if fr else .05); wl = (1 - st(bot[q], up, y)); reach = 1 - st(.12, .25 if fr else .27, np.abs(z - zl)); wl = np.where(y < bot[q] - .04, 1., wl * reach * st(0, .08, ax)); act = near & (wl > .004) & (wh <= 0) & ((wn <= .02) | (y < bot[q] + .1))
            pk = lambda pr: np.where(x < 0, *pr); u1, u2, u3 = side(P, t0, j1, j2, .075), side(P, j1, j2, F, kn), side(P, j2, F, T, kn * .62); full = act & (wl > .97)
            dom = np.where(u1 > .5, pk(Bu), pk(Ba)); a = act & ~full; o[a] = np.stack([dom[a], np.full(a.sum(), HB if fr else HC), wl[a]], 1)
            for lo, hi, uu, m_ in ((Bu, Ba, u1, u2 <= 0), (Bb, Bu, u2, (u2 > 0) & (u3 <= 0)), (Bc, Bb, u3, u3 > 0)): e = full & m_; o[e] = np.stack([pk(lo)[e], pk(hi)[e], uu[e]], 1)
        return o
    return w
def hooves(m, R, pts, t, w=.04, l=.05, h=.06, cloven=False):
    """pts: ön ve arka ayak ucu (x, z)"""
    for (x, z), (r, s) in zip(pts, ((L0c, L1c), (L2c, L3c))):
        for X, b in ((-x, r), (x, s)):
            with m.on(b):
                if cloven: [m.loft([(X + d * w * .5, h, z - .004, w * .42, l * .62), (X + d * w * .55, h * .45, z + .006, w * .5, l * .85), (X + d * w * .55, 0, z + .012, w * .5, l)], 7, K.LEATHER, t) for d in (-1, 1)]
                else: m.loft([(X, h, z - .004, w * .74, l * .76), (X, h * .5, z + .006, w * .92, l * .96), (X, 0, z + .014, w * 1.06, l * 1.14)], 10, K.LEATHER, t)
def eyes(m, x, y, z, r=.016, ry=1.0):
    for X in (-1, 1): m.ball(r, X * x, y, z, 8, 6, K.FLAT, '140c08', sy=.9); m.ball(r * .28, X * (x + r * .75), y + r * .5, z + r * .35, 5, 4, K.FLAT, 'f0ece4')
def ears(m, base, tip, w, mat, tint, inner='6a4c40', t=.012):
    """yaprak biçimli kulak"""
    b, c = np.array(base, float), np.array(tip, float); f = lambda u: b * (1 - u) + c * u
    for X in (-1, 1): g = lambda u: tuple(f(u) * (X, 1, 1)); m.loft([(*g(0), w * .55, t * 1.4), (*g(.35), w, t), (*g(.7), w * .75, t * .8), (*g(1), w * .08, t * .3)], 8, mat, tint)
# ------------------------------------------------ AT
def _horse():
    body = U(.05, ell((0, .76, .03), (.19, .245, .345)), ell((0, .785, -.2), (.182, .205, .28)), ell((0, .93, -.36), (.12, .105, .19)), ell((0, .955, .13), (.055, .095, .19), rx=.12), ell((0, .745, .33), (.115, .16, .12)))
    hind = mir(U(.05, ell((.075, .84, -.38), (.105, .175, .185), rx=.15), ell((.1, .69, -.35), (.08, .17, .13), rx=.35)))
    shl = mir(ell((.095, .80, .245), (.075, .215, .115), rx=-.42))
    torso = U(.045, body, hind, shl)
    fore = mir(U(.022, chain([(.1, .62, .235, .078), (.107, .5, .245, .056), (.11, .36, .255, .037)], .02), ell((.11, .315, .26), (.037, .05, .041)), chain([(.11, .27, .252, .028), (.11, .15, .245, .025)], .01), ell((.11, .13, .243), (.03, .034, .037)), cone((.11, .115, .247), (.11, .06, .276), .025, .029)))
    back = mir(U(.026, chain([(.108, .66, -.33, .1), (.115, .53, -.41, .062), (.116, .44, -.476, .037)], .02), ell((.116, .405, -.495), (.034, .056, .043)), cone((.116, .455, -.515), (.116, .41, -.53), .018, .02), chain([(.116, .36, -.49, .032), (.115, .16, -.478, .027)], .01), ell((.115, .135, -.477), (.031, .036, .039)), cone((.115, .12, -.472), (.115, .06, -.438), .026, .03)))
    neck = chain([(0, .84, .27, .2), (0, 1.02, .42, .152), (0, 1.17, .54, .118), (0, 1.285, .625, .092)], .03, 1.55)
    head = U(.03, cone((0, 1.275, .655), (0, 1.115, .865), .085, .05, 1.28), mir(ell((.028, 1.2, .665), (.036, .088, .08), rx=-.5)), ell((0, 1.095, .885), (.041, .047, .05)), mir(ell((.02, 1.08, .915), (.022, .024, .022))), mir(ell((.05, 1.275, .715), (.02, .02, .035), rx=.8)))
    return torso, neck, head, U(.03, U(.06, torso, neck), head, fore, back)
HTORSO, HNECK, HHEAD, HORSE = _horse()
HW = qweights(A.HREST, (.74, .84), (.52, .56))
def coat(base, points=.0, dark='1a1210', muzzle='4a3a34', dapple=0., seed=3, sock=False):
    """base renk; points: bacak ve burun koyuluğu; dapple: benek"""
    b, d, mz = col(base), col(dark), col(muzzle); L = C.lumps(1., 26., seed)
    def f(P, N):
        x, y, z = P.T; n = len(P); c = np.tile(b, (n, 1)); c = c * (1 + .1 * st(.6, 1.0, y) - .12 * st(.62, .5, y) * (y > .45) + .05 * np.sin(z * 9 + y * 5))[:, None]
        if dapple: k = np.clip(L(P) + .35, 0, 1) * st(.45, .7, y) * (1 - st(1.0, 1.15, y)); c = c * (1 + dapple * (k - .45))[:, None]
        leg = st(.44, .24, y) * (points if points else .12); c = mixc(c, d, leg); hd = st(1.17, 1.09, y) * st(.8, .88, z); c = mixc(c, mz, hd * .8); 
        if sock: c = mixc(c, col('efe8dc'), st(.24, .2, y) * (np.where(z > 0, x > 0, 1)))
        return c * .95
    return f
def hair(m, kind, tint, q):
    """yele, perçem ve kuyruk: kaynaşmış saç tutamları"""
    if kind == 'mane':
        crest = [(0, 1.365, .64), (0, 1.345, .575), (0, 1.29, .505), (0, 1.225, .435), (0, 1.16, .365), (0, 1.1, .29), (0, 1.055, .215)]; f = [chain([(*(np.array(p) - (0, .02, 0)), r) for p, r in zip(crest, (.026, .034, .038, .038, .036, .03, .018))], .02, 1.25)]
        cr = np.array(crest); Lk = (.1, .17, .22, .23, .21, .16, .09); rg = np.random.default_rng(4)
        for i, u in enumerate(np.linspace(0, 6, 12)):
            p = np.array([np.interp(u, range(7), cr[:, a]) for a in range(3)]); L0_ = np.interp(u, range(7), Lk)
            for X, k in ((1, 1.), (-1, .55)): L = L0_ * k * (.85 + .3 * (i % 2)); w0 = np.interp(u, range(7), (.0, .012, .024, .036, .046, .046, .046)); o = np.array([X * (.056 + w0), -L * .5, .016]); e = np.array([X * (.08 + w0 * 1.25), -L, .02 + .02 * rg.random()]); f.append(chain([(*(p + (X * .012, -.012, 0)), .03), (*(p + o), .027), (*(p + e), .01)], .012, 1.))
        f += [chain([(0, 1.37, .635, .032), (.0, 1.355, .705, .026), (.008, 1.28, .765, .008)], .012)]; g = C.mesh(('mane', q), U(.026, *f), (-.24, .8, .1), (.26, 1.44, .84), .0135, int(640 * q ** 1.3), sym=False); hd = nrm(np.array([0, -.42, .9]))
        def w(P): wn = st(-.06, .1, (P - A.HREST[HN]) @ nrm(A.HREST[HH] - A.HREST[HN])); wh = st(-.06, .06, (P - A.HREST[HH]) @ hd); return np.where((wh > .02)[:, None], np.stack([np.full(len(P), HH), np.full(len(P), HN), wh], 1), np.stack([np.full(len(P), HN), np.full(len(P), HB), wn], 1))
    else:
        T = [(0, .955, -.5), (0, .945, -.585), (0, .83, -.655), (0, .66, -.675), (0, .5, -.665), (0, .36, -.65)]; f = [chain([(*T[0], .026), (*T[1], .034), (*T[2], .045), (*T[3], .055), (*T[4], .046), (*T[5], .008)], .02)]; f += [chain([(x * .3, .86, -.64 + z * .3, .02), (x, .64, -.67 + z, .03), (x * 1.1, .44 + .05 * abs(x) * 10, -.655 + z, .008)], .012) for x, z in ((.045, .01), (-.045, .015), (.02, -.03), (-.025, -.035))]; g = C.mesh(('tail', q), U(.016, *f), (-.14, .28, -.8), (.14, 1.02, -.44), .0135, int(330 * q ** 1.3), sym=False)
        w = lambda P: np.where((P[:, 1] < .8)[:, None], np.stack([np.full(len(P), TAIL2), np.full(len(P), TAIL), st(.8, .62, P[:, 1])], 1), np.stack([np.full(len(P), TAIL), np.full(len(P), HC), st(-.5, -.56, P[:, 2])], 1))
    b = col(tint); C.put(m, g, K.HAIR, lambda P, N: b * (1.15 + .25 * np.sin(P[:, 2] * 60 + P[:, 1] * 25))[:, None], w)
def drapew(P):
    """at örtüsü: önde göğüs, arkada sağrı kemiği; etek uçları bacağın üst bölümüyle salınır"""
    x, y, z = P.T; o = np.zeros((len(P), 3)); o[:, 0] = HC; o[:, 1] = HB; o[:, 2] = 1 - st(-.37, -.1, z); lo = st(.8, .5, y) * st(.05, .14, np.abs(x)) * .55
    for m_, q, b in ((z > .1, (L0a, L1a), HB), (z < -.24, (L2a, L3a), HC)): i = m_ & (lo > .02); o[i] = np.stack([np.where(x < 0, *q)[i], np.full(i.sum(), b), lo[i] * (st(.1, .22, z) if b == HB else st(-.24, -.34, z))[i]], 1)
    return o
def tack(m, blanket, saddle, barding, armor):
    """eyer takımı: belleme, eyer, kolan, göğüs kayışı, üzengi, dizgin; istenirse zırh/örtü"""
    q = m.q; H = lambda P: np.tile((HB, HB, 1.), (len(P), 1)); LT = K.LEATHER
    if barding:
        bm, bt, tm = barding; cloth = bm not in (K.LAMELLAR, K.CHAIN); yl = .46 if cloth else .555; yw = .78; drop = lambda P: HTORSO(np.stack([P[:, 0] / (1 + (.35 if cloth else .12) * np.clip(yw - P[:, 1], 0, 1)), np.maximum(P[:, 1], yw), P[:, 2] / (1 + .06 * np.clip(yw - P[:, 1], 0, 1))], 1)); hem = lambda P: np.maximum(np.maximum(yl + (.012 * np.sin(P[:, 2] * 38) if cloth else .012 * np.abs(np.sin(P[:, 2] * 30))) - P[:, 1], P[:, 2] - .47), 0 * P[:, 0] - 9); g = C.mesh(('bard', cloth, q), both(grow(drop, .02), hem), (-.36, .38, -.68), (.36, 1.12, .52), .021, int(900 * q ** 1.2), keep=lambda c, n: ~((n[:, 1] < -.6) & (c[:, 1] < yl + .05))); C.put(m, g, bm, bt, drapew, team=tm)
        nb = both(grow(C.chain([(0, .84, .27, .205), (0, 1.02, .42, .152), (0, 1.17, .54, .118), (0, 1.27, .615, .095)], .03, 1.5), .02), lambda P: np.maximum(-(P - (0, .8, .3)) @ nrm(np.array([0, .8, .6])), (P - (0, 1.285, .625)) @ nrm(np.array([0, .8, .6])))); g = C.mesh(('neckb', q), nb, (-.22, .66, .1), (.22, 1.42, .74), .019, int(420 * q ** 1.2)); C.put(m, g, bm, bt, HW, team=tm)
        hf = both(grow(HHEAD, .011), lambda P: np.maximum((P - (0, 1.245, .73)) @ nrm(np.array([0, -.62, -.45])) - .035, .0 * P[:, 0] + (P - (0, 1.13, .87)) @ nrm(np.array([0, -.62, .78])))); g = C.mesh(('chan', q), hf, (-.12, 1.02, .55), (.12, 1.4, .98), .0125, int(260 * q)); C.put(m, g, K.STEEL if armor else bm, 1. if armor else bt, (HH, HH, 1.), team=0 if armor else tm)
        if armor: m.box(.016, .03, .12, 0, 1.235, .8, K.GOLD, 1.05, bone=(HH, HH, 1), bev=.004) if False else None
    elif blanket:
        reg = lambda a, b, y: (lambda P: np.maximum(np.maximum(P[:, 2] - b, a - P[:, 2]), y - P[:, 1])); g = C.mesh(('blan', q), both(grow(HTORSO, .013), reg(-.26, .2, .63)), (-.3, .58, -.32), (.3, 1.1, .26), .02, int(300 * q ** 1.2)); C.put(m, g, K.CLOTH, 1., H, team=1)
        rim = lambda P: np.minimum(np.minimum(np.abs(P[:, 2] + .245), np.abs(P[:, 2] - .185)) - .014, np.maximum(np.abs(P[:, 1] - .645) - .014, 0)); g = C.mesh(('rim', q), both(both(grow(HTORSO, .019), reg(-.262, .202, .628)), rim), (-.3, .58, -.32), (.3, 1.1, .26), .014, int(220 * q)); C.put(m, g, K.GOLD, 1., H) if q > .6 else None
    with m.on(HB):
        pad = both(grow(HTORSO, lambda P: .03 + .014 * st(.9, 1.0, P[:, 1])), lambda P: np.linalg.norm((P - (0, .97, -.035)) / (1, .26 / (1 - .0), .165 - .07 * st(.95, .8, P[:, 1]))[0:1] + (0, 0, 0), axis=1) if False else np.hypot((P[:, 1] - .99) / .24, (P[:, 2] + .03) / (.175 - .085 * st(.97, .82, P[:, 1]))) * .17 - .17, .012)
        sd = C.mesh(('sad', q), U(.028, pad, ell((0, 1.06, -.185), (.1, .058, .024), rx=-.3), ell((0, 1.06, .115), (.05, .062, .024), rx=.25), ell((0, 1.115, .125), (.024, .022, .022))), (-.28, .7, -.26), (.28, 1.2, .2), .0165, int(520 * q)); C.put(m, sd, LT, saddle, (HB, HB, 1.), uvk=1.8)
        for X in (-1, 1): m.rod((X * .195, .85, .02), (X * .228, .52, .08), .008, LT, .7, seg=4); m.box(.06, .012, .09, X * .24, .455, .1, K.STEEL, .85, bev=0); q > .6 and [m.rod((X * .24 + d, .46, .1), (X * .232, .525, .085), .006, K.STEEL, .85, seg=4) for d in (-.028, .028)]
        if q > .6 and not barding:
            for z0, off in ((.12, .017),): g = C.mesh(('girth', q), both(grow(HTORSO, off), lambda P: np.maximum(np.abs(P[:, 2] - z0) - .017, P[:, 1] - .85)), (-.26, .45, .06), (.26, .9, .18), .012, 170); C.put(m, g, LT, '6a3a24', (HB, HB, 1.))
            g = C.mesh(('breast', q), both(grow(U(.06, HTORSO, HNECK), .012), lambda P: np.maximum(np.abs(P[:, 1] - .80 - .22 * (.3 - P[:, 2])) - .016, .16 - P[:, 2])), (-.24, .7, .12), (.24, .95, .56), .012, 220); C.put(m, g, LT, '6a3a24', (HB, HB, 1.)); m.ball(.022, 0, .765, .485, 7, 5, K.GOLD, sz=.5)
    if q > .6 and not (barding and armor):
        def band(c, n, w): n = nrm(np.array(n, float)); return lambda P: np.abs((P - c) @ n) - w
        hd = C.mesh(('bridle', q), both(grow(HHEAD, .006), lambda P: np.minimum(np.minimum(band((0, 1.14, .83), (0, -.61, .79), .0085)(P), np.maximum(band((0, 1.29, .70), (0, .62, .78) if False else (0, -.2, .98), .0085)(P), 1.16 - P[:, 1])), np.maximum(np.abs((P - (0, 1.2, .77)) @ nrm(np.array([0, .78, .62])) + .012) - .008, .03 - np.abs(P[:, 0])))), (-.12, 1.0, .55), (.12, 1.4, .98), .0085, 300); C.put(m, hd, LT, '5a2a1c', (HH, HH, 1.))
    if q > .6: [m.rod((X * .05, 1.115, .845), (X * .075, 1.09, .5), .0065, LT, '5a2a1c', seg=4, bone=(HH, HN, .5)) for X in (-1, 1)]; [m.rod((X * .075, 1.09, .5), (X * .03, 1.1, .2), .0065, LT, '5a2a1c', seg=4, bone=(HN, HB, .4)) for X in (-1, 1)]
STYLE = {} # renk -> (bacak koyuluğu, benek)
def horse(m, coat_='8a5a38', mane='2a1c14', barding=None, saddle='7a2c22', blanket=True, armor=None, sock=False, k=1.):
    q = m.q; g = C.mesh(('horse', q), HORSE, (-.25, .03, -.62), (.25, 1.42, .98), .0165, int(2100 * q ** 1.4)); b = col(coat_); L = b @ (.3, .6, .1); gray = np.ptp(b) < .12 and L > .45; bay = L < .5 and np.ptp(b) > .12
    C.put(m, g, K.FLAT, coat(b, .75 if bay else (.45 if gray else .3), '15100e' if bay else tuple(b * .35), tuple(b * .4 + .06), .28 if gray else .06, sock=sock), HW)
    hooves(m, A.HREST, ((.11, .285), (.115, -.43)), '2e241e', .042, .047, .066)
    with m.on(HH): eyes(m, .0555, 1.262, .725, .0155); ears(m, (.035, 1.34, .625), (.05, 1.47, .64), .026, K.HAIR, b * 1.1); [m.ball(.0085, X * .03, 1.09, .928, 6, 5, K.FLAT, '100a08', sy=1.3, sz=.6) for X in (-1, 1)]
    hair(m, 'mane', mane, q); hair(m, 'tail', mane, q); tack(m, blanket, saddle, barding, armor)
# ------------------------------------------------ KOYUN
def sheep(m, q=None):
    q = m.q; wool, face = 'f4ecda', '3a2e2a'; L = C.lumps(.017, 30., 5)
    fl = U(.06, ell((0, .645, .06), (.24, .28, .34)), ell((0, .65, -.24), (.25, .285, .28)), ell((0, .69, -.02), (.225, .24, .43)), cone((0, .80, .3), (0, .98, .47), .175, .115), mir(ell((.12, .46, -.33), (.088, .16, .11))), mir(ell((.115, .46, .23), (.078, .15, .09))), ell((0, 1.075, .5), (.075, .06, .085)), chain([(0, .76, -.49, .06), (0, .6, -.53, .055), (0, .46, -.53, .03)], .02))
    g = C.mesh(('fleece', q), grow(fl, L), (-.33, .28, -.63), (.33, 1.2, .7), .021, int(2600 * q)); c = col(wool)
    C.put(m, g, K.FELT, lambda P, N: c * (1.0 + 1.6 * L(P) - .14 * st(.6, .4, P[:, 1]))[:, None], SW, uvk=1.4)
    sk = U(.024, mir(U(.018, chain([(.11, .42, .235, .045), (.11, .25, .25, .029), (.11, .11, .245, .024), (.11, .045, .262, .026)], .012), ell((.11, .245, .253), (.029, .036, .031)))), mir(U(.02, chain([(.12, .42, -.34, .05), (.12, .285, -.4, .03), (.12, .12, -.385, .024), (.12, .045, -.362, .026)], .012), ell((.12, .275, -.405), (.026, .04, .032)))), U(.03, cone((0, 1.05, .545), (0, .945, .725), .078, .047, 1.2), ell((0, .925, .745), (.037, .038, .036)), ell((0, 1.03, .65), (.034, .05, .07), rx=.6)))
    g = C.mesh(('shsk', q), sk, (-.2, .03, -.5), (.2, 1.2, .84), .014, int(1000 * q)); k = col(face); C.put(m, g, K.FLAT, lambda P, N: np.tile(k, (len(P), 1)) * (1. + .25 * st(.98, .9, P[:, 1]) * (P[:, 2] > .6))[:, None], SW); hooves(m, A.SREST, ((.11, .265), (.12, -.358)), '1c1614', .032, .034, .045, True)
    with m.on(HH):
        ears(m, (.06, 1.055, .545), (.185, 1.0, .53), .03, K.HAIR, k * 1.25, t=.011); [m.ball(.0125, X * .058, 1.025, .632, 7, 5, K.FLAT, 'c8a040') for X in (-1, 1)]; [m.box(.006, .006, .016, X * .0695, 1.022, .632, K.FLAT, '0c0806', bev=0) for X in (-1, 1)]
        [m.ball(.006, X * .016, .932, .782, 5, 4, K.FLAT, '0c0808') for X in (-1, 1)]
# ------------------------------------------------ GEYİK
def deer(m):
    q = m.q; b = col('a8683c')
    torso = U(.05, ell((0, .775, .1), (.162, .235, .285)), ell((0, .80, -.18), (.155, .185, .29)), ell((0, .92, .12), (.045, .085, .16)), mir(ell((.065, .83, -.36), (.092, .17, .16), rx=.2)), mir(ell((.07, .82, .22), (.065, .19, .1), rx=-.35)), ell((0, .77, .3), (.09, .13, .09)))
    neck = chain([(0, .86, .27, .17), (0, 1.0, .38, .135), (0, 1.14, .47, .11), (0, 1.27, .55, .08)], .03, 1.35)
    head = U(.026, cone((0, 1.275, .59), (0, 1.17, .775), .072, .038, 1.2), ell((0, 1.225, .61), (.045, .065, .07), rx=-.4), ell((0, 1.155, .8), (.03, .032, .036)), ell((0, 1.3, .555), (.05, .045, .06)))
    legs = U(.02, mir(U(.02, chain([(.085, .62, .2, .074), (.09, .48, .215, .05), (.092, .345, .228, .031)], .015), ell((.092, .335, .232), (.026, .04, .03)), chain([(.092, .3, .226, .024), (.092, .13, .222, .0215)], .01), ell((.092, .115, .222), (.023, .028, .027)), cone((.092, .1, .226), (.092, .045, .246), .019, .023))), mir(U(.024, chain([(.09, .7, -.32, .096), (.1, .56, -.4, .058), (.1, .46, -.47, .032)], .02), ell((.1, .44, -.485), (.025, .045, .033)), chain([(.1, .4, -.48, .027), (.1, .14, -.455, .0235)], .01), ell((.1, .12, -.453), (.024, .029, .028)), cone((.1, .1, -.448), (.1, .045, -.424), .02, .024))))
    f = U(.028, U(.05, torso, neck), head, legs); g = C.mesh(('deer', q), f, (-.2, .03, -.6), (.2, 1.42, .88), .0155, int(2100 * q))
    def tint(P, N):
        x, y, z = P.T; c = np.tile(b, (len(P), 1)); c = mixc(c, col('5a3a26'), st(1.02, 1.1, y) * st(.2, .3, z) * .25 + .6 * st(.72, 1.0, y) * st(.3, .42, z) * (1 - st(1.16, 1.24, y))); c = mixc(c, col('6a4630'), st(.55, .3, y) * .8); c = mixc(c, col('e8d4b0'), st(-.2, -.7, N[:, 1]) * st(.5, .6, y) * (y < .85) * (np.abs(z) < .4) * .8); c = mixc(c, col('ead9b8'), st(-.4, -.47, z) * st(.68, .78, y) * st(-.1, -.5, N[:, 2])); c = mixc(c, col('4a2e1e'), st(.03, .0, np.abs(x)) * st(.85, .95, y) * (z < .2) * .5); hd = st(1.19, 1.14, y) * st(.72, .8, z); return mixc(c, col('cdb594'), hd * .6 * (N[:, 1] < 0)) * .95
    C.put(m, g, K.FLAT, tint, DW); hooves(m, A.DREST, ((.092, .25), (.1, -.42)), '1c1512', .027, .036, .045, True)
    m.loft([(0, .955, -.45, .02, .02, HC, TAIL, .4), (0, .93, -.515, .034, .026, TAIL), (0, .85, -.545, .036, .02, TAIL, TAIL2, .5), (0, .775, -.535, .008, .006, TAIL2)], 8, K.FLAT, 'a8683c')
    with m.on(HH):
        eyes(m, .0535, 1.268, .635, .0145); ears(m, (.05, 1.31, .55), (.17, 1.375, .5), .036, K.HAIR, b * 1.15); m.ball(.021, 0, 1.165, .832, 8, 6, K.FLAT, '140e0c', sy=.75, sz=.6)
        for X in (-1, 1): # çatallı boynuz
            B = lambda *p, r=.017: [m.rod(a, c, r * (1 - .75 * i / (len(p) - 1)), K.BEAM, '9a7650', r * (1 - .75 * (i + 1) / (len(p) - 1)), 7 if q > .6 else 5) for i, (a, c) in enumerate(zip(p, p[1:]))]
            v = lambda x, y, z: (X * x, y, z); B(v(.032, 1.33, .555), v(.06, 1.4, .52), v(.13, 1.5, .455), v(.185, 1.61, .43), v(.19, 1.72, .46), v(.165, 1.8, .5), r=.021); B(v(.045, 1.365, .54), v(.065, 1.4, .62), v(.07, 1.47, .68), r=.013); B(v(.1, 1.455, .485), v(.14, 1.49, .56), v(.15, 1.56, .61), r=.012); B(v(.18, 1.6, .435), v(.235, 1.66, .47), v(.25, 1.74, .5), r=.012); B(v(.19, 1.69, .45), v(.2, 1.76, .4), v(.19, 1.83, .38), r=.011)
SW = qweights(A.SREST, (.56, .6), (.38, .4), neck=(.08, .26), head=.05, kn=.04); DW = qweights(A.DREST, (.74, .82), (.55, .58), neck=(.07, .3), kn=.045)
