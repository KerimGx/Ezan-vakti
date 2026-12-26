"""Asker, at, kuşatma aracı modelleri."""
from kit import *
import anim as A
from anim import HIPS, CHEST, HEAD, ARM_R, FORE_R, ARM_L, FORE_L, TH_R, SH_R, TH_L, SH_L, WR, WL, CAPE, HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL, SEAT
SK = dict(osm='e8b48c', gok='e2ac7e', vik='f6cdb0', biz='e6b48c', ing='f6cdb2', jap='f0c49a')
HR = dict(osm='3a2a20', gok='1c1816', vik='c88a3c', biz='4a3020', ing='8a5a30', jap='1a1614')
def weights(m, n0, fn):
    for p in m.parts[n0:]: p[5][:] = fn(p[0] - m.T[-1][:3, 3])
def skirtw(P):
    d = np.clip((.635 - P[:, 1]) / .17, 0, 1); s = np.clip(np.abs(P[:, 0]) / .055, 0, 1); f = np.clip(P[:, 2] / .06, 0, 1); w = 1 - d * (.82 + .14 * f) * (.42 + .58 * s); return np.stack([np.full(len(P), HIPS), np.where(P[:, 0] < 0, TH_R, TH_L), w], 1)
def body(m, skin, torso=(K.CLOTH, 1., 1), sleeve=None, pants=(K.CLOTH, 'b09a7a', 0), boots='5a3a24', skirt=None, belt=('6a4022', K.LEATHER), pad=None, brace=None, fat=1., fem=False, gloves=None, over=None, neck=True, bare=False, ride=False):
    fat *= 1.1; s = 12; t = torso if not bare else (K.SKIN, skin, 0); sl = sleeve or t; kw = lambda x: dict(mat=x[0], tint=x[1], team=x[2]); C, H = CHEST, HIPS; f = fat; w = .92 if fem else 1.
    m.loft([(0, .53, 0, .115 * f, .088 * f, H), (0, .6, 0, .13 * f, .1 * f, H), (0, .68, .004, (.108 if fem else .122) * f, .09 * f, H, C, .5), (0, .78, .008, .142 * f * w, .102 * f, C), (0, .88, .008, .162 * f * w, .106 * f, C), (0, .945, .0, .145 * w, .088, C), (0, .985, 0, .075, .065, C)], s, sq=2.3, **kw(t))
    if fem: m.ball(.058, -.055, .85, .075, 8, 6, bone=(C, C, 1), **kw(t)); m.ball(.058, .055, .85, .075, 8, 6, bone=(C, C, 1), **kw(t))
    if neck: m.loft([(0, .96, 0, .05, .05, C), (0, 1.04, .005, .046, .048, HEAD)], 8, K.SKIN, skin, cap=False)
    for sg, a, b in ((-1, ARM_R, FORE_R), (1, ARM_L, FORE_L)):
        X = lambda y: sg * (.17 + (.93 - y) * .075); 
        m.loft([(X(.965) - sg * .01, .965, 0, .035, .04, a), (X(.935), .935, 0, .062 * f, .064 * f, a), (X(.85), .85, 0, .055 * f, .056 * f, a), (X(.76), .76, 0, .047 * f, .05 * f, a, b, .8), (X(.71), .71, 0, .045 * f, .048 * f, a, b, .2), (X(.6), .6, .004, .042 * f + (.012 if sl[0] == K.CLOTH and not bare else 0), .044 * f, b)], 9, **kw(sl)); 
        g = gloves or (K.SKIN, skin); m.ball(.046, X(.545), .545, .006, 8, 6, g[0], g[1], sy=1.15, bone=(b, b, 1))
        if brace: m.loft([(X(.7), .7, 0, .054 * f, .056 * f, b), (X(.59), .59, .003, .049 * f, .051 * f, b)], 9, brace[0], brace[1])
        if pad:
            with m.on(a): m.ball(pad[2] if len(pad) > 2 else .085, X(.94), .94, 0, 9, 6, pad[0], pad[1], sy=.85, team=pad[3] if len(pad) > 3 else 0)
        # bacaklar
        th, sh = (TH_R, SH_R) if sg < 0 else (TH_L, SH_L); q = lambda y: sg * (.075 + (.6 - y) * .018)
        m.loft([(q(.59), .59, 0, .076 * f, .082 * f, HIPS, th, .3), (q(.48), .48, 0, .07 * f, .076 * f, th), (q(.37), .37, .004, .057 * f, .06 * f, th, sh, .8), (q(.31), .31, .004, .054 * f, .057 * f, th, sh, .2), (q(.22), .22, 0, .053 * f, .056 * f, sh), (q(.13), .13, 0, .045, .047, sh)], 9, **kw(pants))
        m.loft([(q(.24), .25, -.002, .06, .062, sh), (q(.2), .2, 0, .056, .059, sh), (q(.1), .1, 0, .049, .053, sh), (q(.06), .055, .008, .05, .062, sh)], 9, K.LEATHER, boots)
        with m.on(sh): m.ball(.052, q(.05), .036, .052, 8, 5, K.LEATHER, boots, sy=.72, sz=1.75)
    if skirt:
        L, sm, st, tm = skirt[:4]; fl = skirt[4] if len(skirt) > 4 else .05; n0 = len(m.parts); Y = .66; m.loft([(0, .69, .004, .122 * f, .095 * f), (0, .63, 0, .136 * f, .108 * f), (0, Y - L * .5, 0, (.142 + fl * .5) * f, (.12 + fl * .5) * f), (0, Y - L, 0, (.15 + fl) * f, (.13 + fl) * f)], 14, sm, st, team=tm, cap=False); m.loft([(0, Y - L * .3, 0, .135 * f, .11 * f), (0, Y - L - .002, 0, (.146 + fl) * f, (.126 + fl) * f)], 14, sm, col(st) * .45, team=tm, cap=False); weights(m, n0, skirtw)
    if over: # önü açık kaftan / tabard
        n0 = len(m.parts); L, sm, st, tm = over; m.loft([(0, .9, .01, .166 * f, .115 * f), (0, .7, .008, .13 * f, .106 * f), (0, .6, .0, .15 * f, .122 * f), (0, .66 - L, 0, .2 * f, .17 * f)], 14, sm, st, team=tm, cap=False, arc=(.1, .9)); weights(m, n0, lambda P: np.where((P[:, 1] > .68)[:, None], np.array([[CHEST, CHEST, 1.]]), skirtw(P)))
    if belt: m.loft([(0, .655, .004, .134 * f, .107 * f, HIPS), (0, .695, .004, .13 * f, .104 * f, HIPS)], 12, belt[1], belt[0], team=belt[2] if len(belt) > 2 else 0); m.box(.05, .045, .02, 0, .652, .105 * f, K.GOLD, bone=(HIPS, HIPS, 1), bev=.008) if m.q > .6 else None
def eye(m, X, x, y, z, skin, fem=False):
    """göz: yüze gömülü yassı badem, küçük koyu bebek, üstte kapak (dışarı taşmaz)"""
    with m.at(X * x, y, z, X * .36):
        m.ball(.0172, 0, 0, 0, 8, 5, K.FLAT, 'e2d8c6', sy=.56, sz=.3); m.ball(.0092, -X * .001, .0002, .0033, 7, 5, K.FLAT, '2a1a10', sy=.95, sz=.3); m.ball(.0198, 0, .0102, -.0008, 8, 5, K.SKIN, col(skin) * (.62 if fem else .84), sy=.32 if fem else .36, sz=.38)
def face(m, skin, hair=None, beard=None, must=None, fem=False, brow=True, style='short'):
    with m.on(HEAD), m.at(0, 1.145, .012, sc=1.12):
        m.ball(.108, 0, 0, 0, 14, 10, K.SKIN, skin, sy=1.12, sz=1.02); m.ball(.07, 0, -.062, .032, 10, 7, K.SKIN, skin, sy=.8)
        if m.q > .6:
            m.ball(.02, 0, -.008, .114, 6, 5, K.SKIN, col(skin) * .97, sy=1.35)
            for X in (-1, 1): eye(m, X, .04, .016, .1, skin, fem); m.ball(.022, X * .106, -.005, .0, 6, 5, K.SKIN, col(skin) * .95, sy=1.3)
            if brow: [m.box(.042, .012, .014, X * .042, .036, .096, K.HAIR, col(hair or '3a2a20') * .7, bev=.003, ry=X * .36) for X in (-1, 1)]
            m.box(.034, .008, .008, 0, -.06, .098, K.FLAT, 'a85848', bev=0) if not (beard or must) or fem else None
        h = hair
        if h and style != 'none':
            m.ball(.114, 0, .018, -.016, 12, 8, K.HAIR, h, sy=1.08, sz=1.)
            if style == 'long': m.loft([(0, .04, -.05, .11, .07), (0, -.08, -.06, .115, .062), (0, -.19, -.075, .085, .04)], 10, K.HAIR, h)
            if style == 'bun': m.ball(.045, 0, .06, -.115, 7, 6, K.HAIR, h)
            if style == 'braid': [m.ball(.03 - i * .003, X * .085, -.06 - i * .045, -.03, 6, 5, K.HAIR, h) for X in (-1, 1) for i in range(5)]
            if style == 'top': m.rod((0, .1, -.03), (0, .155, -.01), .022, K.HAIR, h)
        if must: [m.ball(.024, X * .024, -.042, .104, 6, 5, K.HAIR, must, sy=.55, sz=.6) for X in (-1, 1)]; [m.rod((X * .035, -.044, .1), (X * .068, -.06, .08), .01, K.HAIR, must, .004, 5) for X in (-1, 1)] if m.q > .6 else None
        if beard: m.ball(.076, 0, -.072, .046, 10, 7, K.HAIR, beard[0], sy=beard[1], sz=.92); m.ball(.05, 0, -.085 - .05 * beard[1], .06, 8, 6, K.HAIR, beard[0], sy=beard[1] * 1.1) if beard[1] > .9 else None
HX = lambda m: (m.on(HEAD), m.at(0, 1.135, .008))
def hat(m, kind, tint=1., team=0, team2=1):
    if kind == 'plumed': hat(m, 'spangen', tint); kind = 'gilt'
    with m.on(HEAD), m.at(0, 1.145, .006, sc=1.12):
        q = m.q > .6
        if kind == 'turban': m.ball(.128, 0, .072, -.004, 14, 8, K.CLOTH, tint, sy=.68, team=team); [m.loft([(X, Y, Z, .02, .02) for X, Y, Z in ()], 5) for _ in ()]; m.ball(.075, 0, .145, 0, 10, 6, K.CLOTH, 'b83a2a', sy=.9); q and [m.lathe([(.118, .02 + i * .034), (.136 - abs(i - 1) * .006, .037 + i * .034), (.118, .054 + i * .034)], 14, K.CLOTH, col(tint) * (1.04 if i % 2 else .93), team=team, rot=.1 * i) for i in range(3)]
        elif kind == 'kavuk': # büyük sultan kavuğu
            m.lathe([(.116, .03), (.17, .09), (.178, .16), (.145, .23), (.08, .26), (0, .265)], 16, K.CLOTH, 1.06); m.lathe([(.06, .24), (.066, .33), (0, .35)], 10, K.CLOTH, 'c03028'); m.ball(.026, 0, .16, .172, 8, 6, K.GOLD); m.rod((0, .17, .175), (.0, .32, .165), .014, K.HAIR, 1.3, .03, 6); m.ball(.016, 0, .16, .19, 6, 5, K.FLAT, (1.4, .2, .2))
        elif kind == 'bork': # yeniçeri böreği
            m.lathe([(.116, .02), (.119, .08)], 14, K.GOLD, 1.); m.loft([(0, .07, 0, .115, .115), (0, .2, -.005, .112, .108), (0, .28, -.03, .1, .085), (0, .3, -.1, .095, .06), (0, .22, -.155, .092, .035), (0, .06, -.165, .09, .022), (0, -.06, -.16, .085, .016)], 12, K.FELT, 1.1); m.box(.034, .16, .02, 0, .07, .108, K.GOLD, bev=.006); m.rod((0, .2, .12), (0, .34, .1), .01, K.HAIR, (1.5, .3, .25), .022, 5)
        elif kind == 'cicak': # sivri miğfer + zırh ense
            m.lathe([(.118, .01), (.122, .06), (.112, .12), (.075, .19), (.022, .25), (.012, .31), (0, .32)], 14, K.STEEL, tint); m.lathe([(.122, .015), (.13, .035), (.122, .055)], 14, K.GOLD); m.loft([(0, .03, -.01, .121, .121), (0, -.06, -.02, .13, .125), (0, -.12, -.02, .145, .13)], 12, K.CHAIN, 1.1, arc=(.14, .86), cap=False); q and m.box(.018, .1, .016, 0, -.035, .122, K.STEEL, bev=.004); team2 and m.rod((0, .3, 0), (0, .36, -.05), .012, K.CLOTH, 1., .03, 6, team=1)
        elif kind == 'yusufi': # Kanuni: yüksek, dilimli ak kavuk ve çift sorguç
            m.lathe([(.118, .02), (.165, .07), (.185, .15), (.178, .24), (.14, .31), (.08, .335), (0, .34)], 18, K.CLOTH, 1.08); [m.ball(.03, math.sin(a) * .162, .17, math.cos(a) * .162, 6, 7, K.CLOTH, 1.12, sy=4.2) for a in np.linspace(0, 2 * pi, 13)[:-1]] if q else None; m.lathe([(.075, .32), (.07, .39), (.04, .42), (0, .425)], 10, K.CLOTH, 'b02a26'); m.ball(.024, 0, .2, .198, 7, 5, K.GOLD); m.ball(.013, 0, .2, .216, 6, 4, K.FLAT, (.15, 1.1, .5)); [m.rod((X * .01, .21, .195), (X * .055, .42, .17), .009, K.HAIR, (.25, .22, .22), .026, 6) for X in (-1, 1)]
        elif kind == 'selimi': # Yavuz: ince uzun sarık, altın taçlı
            m.lathe([(.118, .02), (.15, .05), (.158, .1), (.138, .145), (.112, .16)], 16, K.CLOTH, 1.08); m.lathe([(.112, .14), (.104, .3), (.085, .345), (0, .355)], 12, K.CLOTH, 'c02c28'); m.lathe([(.118, .155), (.13, .175), (.112, .195)], 14, K.GOLD, 1.1); [m.cone(.018, .05, math.sin(a) * .118, .18, math.cos(a) * .118, 4, K.GOLD, 1.15) for a in np.linspace(0, 2 * pi, 9)[:-1]]; m.ball(.022, 0, .1, .162, 7, 5, K.GOLD); m.rod((0, .12, .16), (0, .37, .13), .01, K.HAIR, 1.3, .034, 6)
        elif kind == 'deli': # pars postu ve kartal kanadı
            m.ball(.128, 0, .055, -.012, 12, 8, K.HAIR, 'c89048', sy=.92, sz=1.04); [m.ball(.016, math.sin(a) * .122 * math.cos(b), .055 + .117 * math.sin(b), math.cos(a) * .127 * math.cos(b) - .012, 5, 4, K.HAIR, '2a1a10', sz=.6) for a, b in ((0, .5), (.7, .3), (-.7, .35), (1.5, .55), (-1.5, .5), (.35, .95), (-.4, .9), (2.4, .4), (-2.4, .5))] if q else None; [m.ball(.03, X * .085, .15, .0, 6, 5, K.HAIR, 'b07a38') for X in (-1, 1)]
            for X in (-1, 1): [feather(m, (X * .1, .1 + i * .01, .01 - i * .025), (X * (.17 + i * .012), .33 - i * .045, -.05 - i * .055), .026, i) for i in range(4)]
        elif kind == 'humbara': m.lathe([(.12, .0), (.128, .03), (.12, .06)], 14, K.CLOTH, 1.08); m.lathe([(.116, .05), (.112, .2), (.1, .27), (0, .28)], 12, K.FELT, 'c03028'); m.box(.05, .1, .014, 0, .09, .114, K.GOLD, 1.05, bev=.005); m.rod((.05, .2, .09), (.07, .33, .07), .008, K.HAIR, 1.2, .02, 5)
        elif kind == 'kagan': # kağan börkü: samur, altın alınlık, keçe tepe
            m.lathe([(.12, .045), (.15, .06), (.15, .095), (.12, .105)], 14, K.HAIR, '3a2a22'); m.lathe([(.118, .09), (.108, .2), (.06, .3), (.015, .36), (0, .365)], 12, K.FELT, 1., team=1); m.lathe([(.12, .1), (.128, .115), (.118, .14)], 14, K.GOLD, 1.1); m.plate([(-.05, .0), (-.035, .09), (0, .15), (.035, .09), (.05, .0)], .012, K.GOLD, 1.1) if False else m.box(.07, .13, .014, 0, .1, .118, K.GOLD, 1.1, bev=.01); m.ball(.016, 0, .17, .13, 6, 5, K.FLAT, (.2, .7, 1.3)); m.ball(.022, 0, .37, 0, 7, 5, K.GOLD, 1.1); [m.loft([(X * .118, .02, -.02, .022, .05), (X * .125, -.08, -.03, .02, .045), (X * .12, -.15, -.03, .01, .03)], 7, K.HAIR, '3a2a22') for X in (-1, 1)]
        elif kind == 'stemma': # Bizans tacı, sarkan inciler
            m.lathe([(.12, .03), (.128, .04), (.13, .12), (.122, .13)], 16, K.GOLD, 1.12); m.lathe([(.118, .12), (.09, .175), (0, .19)], 14, K.CLOTH, (.5, .14, .3)); [m.rod((X * .11, .12, Z * .05), (0, .2, 0), .01, K.GOLD, 1.1, seg=5) for X in (-1, 1) for Z in (0,)]; m.box(.014, .07, .014, 0, .19, 0, K.GOLD, 1.1, bev=0); m.box(.05, .014, .014, 0, .225, 0, K.GOLD, 1.1, bev=0); [m.ball(.015, math.sin(a) * .13, .08, math.cos(a) * .13, 6, 4, K.FLAT, t) for a, t in ((0, (1.3, .15, .2)), (.8, (.15, .4, 1.2)), (-.8, (.15, .4, 1.2)), (1.6, (1.3, .15, .2)), (-1.6, (1.3, .15, .2)))]; [m.ball(.011, X * .122, .02 - i * .024, .03, 5, 4, K.FLAT, 'f4ecdc') for X in (-1, 1) for i in range(5)]
        elif kind == 'bascinet': # taçlı, yüzü açık miğfer
            m.lathe([(.124, .02), (.126, .07), (.112, .14), (.06, .2), (0, .225)], 14, K.STEEL, tint); m.loft([(0, .05, -.012, .124, .124), (0, -.04, -.016, .13, .128), (0, -.1, -.02, .15, .14)], 14, K.STEEL, tint, arc=(.15, .85), cap=False); m.loft([(0, -.08, -.004, .125, .122), (0, -.16, 0, .165, .13)], 12, K.CHAIN, 1.1, cap=False); m.lathe([(.127, .06), (.133, .075), (.132, .11), (.126, .115)], 16, K.GOLD, 1.12); [m.box(.03, .055, .012, math.sin(a) * .13, .1, math.cos(a) * .13, K.GOLD, 1.15, ry=a, bev=.006) for a in np.linspace(0, 2 * pi, 9)[:-1]]
        elif kind == 'princehelm': # Kara Prens: kara tolga, üç ak tüy
            m.lathe([(.125, -.11), (.13, .0), (.128, .1), (.1, .15), (0, .16)], 14, K.STEEL, .3); m.box(.19, .02, .03, 0, .015, .112, K.FLAT, '080605', bev=0); m.box(.024, .2, .03, 0, -.08, .118, K.GOLD, bev=.004); m.lathe([(.129, .08), (.136, .095), (.127, .115)], 14, K.GOLD, 1.1); [m.loft([(X * .02, .14, -.01, .02, .012), (X * .055, .27, -.02, .034, .014), (X * .075, .37, .015, .03, .014), (X * .08, .385, .06, .014, .01)], 7, K.CLOTH, 1.15) for X in (-1, 0, 1)]
        elif kind == 'shaguma': # Takeda: ak yele, altın boynuz
            hat(m, 'kabuto', (1.1, .3, .22)) if False else None; m.lathe([(.122, .02), (.124, .07), (.108, .135), (.06, .18), (0, .19)], 14, K.STEEL, (1.05, .32, .24)); [m.loft([(0, .03 - i * .045, -.012, .126 + i * .018, .124 + i * .014), (0, -.02 - i * .045, -.014, .15 + i * .018, .146 + i * .014)], 14, K.LAMELLAR, (1.15, .34, .26), arc=(.16, .84), cap=False) for i in range(3 if q else 2)]
            m.loft([(0, .175, .03, .07, .05), (0, .17, -.06, .13, .06), (0, .06, -.14, .165, .05), (0, -.1, -.165, .17, .04), (0, -.24, -.17, .13, .02)], 12, K.HAIR, (1.75, 1.7, 1.6)); [m.ball(.045, X * .11, .1, -.03, 7, 6, K.HAIR, (1.75, 1.7, 1.6), sy=1.8) for X in (-1, 1)]
            for X in (-1, 1): m.rod((X * .025, .08, .118), (X * .09, .17, .125), .015, K.GOLD, 1.15, .013, 6); m.rod((X * .09, .17, .125), (X * .085, .27, .11), .013, K.GOLD, 1.15, .003, 6)
            m.ball(.034, 0, .09, .125, 8, 6, K.GOLD, 1.15, sz=.5)
        elif kind == 'shida': # Tokugawa: altın miğfer, eğrelti yaprağı
            m.lathe([(.122, .02), (.128, .08), (.115, .15), (.07, .195), (0, .205)], 14, K.GOLD, 1.05); m.lathe([(.122, .02), (.152, .035), (.128, .06)], 12, K.GOLD, .8, u0=-.2, u1=.2); [m.loft([(0, .03 - i * .045, -.012, .126 + i * .018, .124 + i * .014), (0, -.02 - i * .045, -.014, .15 + i * .018, .146 + i * .014)], 14, K.LAMELLAR, (1.3, 1.02, .5), arc=(.15, .85), cap=False) for i in range(3 if q else 2)]
            for X in (-1, 1): p = [(X * (.02 + .16 * t), .08 + .2 * t - .09 * t * t, .128 - .03 * t) for t in np.linspace(0, 1, 6)]; [m.rod(a, b, .008, K.GOLD, 1.2, seg=5) for a, b in zip(p, p[1:])]; q and [m.rod(a, (a[0] + X * .012 * sg, a[1] + .036 * sg, a[2]), .008, K.GOLD, 1.2, .002, 4) for a in p[1:] for sg in (-1, 1)]
            m.ball(.03, 0, .09, .13, 8, 6, K.GOLD, 1.25, sz=.4)
        elif kind == 'kato': # savaşçı keşişin sarılı başlığı
            m.ball(.13, 0, .02, -.012, 12, 9, K.CLOTH, 1.08, sy=1.08, sz=1.02); m.loft([(0, -.07, -.0, .108, .1), (0, -.15, 0, .16, .125)], 12, K.CLOTH, 1.05, cap=False); m.ball(.092, 0, .012, .046, 10, 7, K.SKIN, SK['jap'], sy=.62); m.lathe([(.125, .066), (.134, .082), (.125, .098)], 12, K.CLOTH, 1., team=1); q and ([eye(m, X, .036, .014, .131, SK['jap']) for X in (-1, 1)], [m.box(.04, .011, .012, X * .038, .034, .126, K.HAIR, '1a1614', bev=.003, ry=X * .3) for X in (-1, 1)])
        elif kind == 'gilt': m.lathe([(.12, .09), (.128, .1), (.116, .125)], 14, K.GOLD, 1.15)
        elif kind == 'furcap': m.lathe([(.12, .02), (.142, .045), (.142, .085), (.118, .1)], 14, K.HAIR, tint); m.lathe([(.118, .09), (.1, .17), (.045, .27), (0, .3)], 12, K.FELT, 1., team=team2); m.ball(.02, 0, .305, 0, 6, 5, K.GOLD)
        elif kind == 'lamhelm': m.lathe([(.121, .0), (.121, .07), (.105, .14), (.06, .2), (.016, .24), (0, .245)], 12, K.LAMELLAR, tint); m.lathe([(.124, .0), (.133, .02), (.124, .04)], 12, K.GOLD); m.loft([(0, .01, -.01, .123, .123), (0, -.06, -.015, .135, .13), (0, -.12, -.015, .15, .14)], 12, K.LAMELLAR, tint, arc=(.15, .85), cap=False); m.rod((0, .23, 0), (0, .3, 0), .008, K.GOLD, 1., seg=5); m.loft([(0, .3, 0, .012, .012), (0, .34, -.02, .035, .035), (0, .28, -.09, .03, .03), (0, .19, -.12, .01, .01)], 7, K.HAIR, 1.2, team=team2)
        elif kind == 'wolf': # kurt başlı post
            m.ball(.128, 0, .055, -.012, 12, 8, K.HAIR, tint, sy=.95, sz=1.05); m.rod((0, .085, .08), (0, .065, .215), .06, K.HAIR, tint, .034, 8); m.ball(.018, 0, .075, .222, 6, 5, K.FLAT, '1a1412'); [m.cone(.04, .1, X, .13, -.01, 5, K.HAIR, col(tint) * .85) for X in (-.075, .075)]; [m.ball(.013, X, .118, .125, 5, 4, K.FLAT, (1.4, 1., .2)) for X in (-.045, .045)]; q and [m.cone(.008, -.03, X, .035, .2, 4, K.FLAT, 1.1) for X in (-.022, .022)]
        elif kind == 'spangen': m.lathe([(.12, .01), (.122, .06), (.108, .13), (.06, .18), (0, .2)], 14, K.STEEL, tint); m.lathe([(.122, .01), (.13, .03), (.122, .05)], 14, K.GOLD, .9); q and [m.lathe([(.125, .05), (.112, .13), (.063, .183), (0, .204)], 3, K.GOLD, .9, u0=u - .02, u1=u + .02) for u in (0, .25, .5, .75)]; [m.lathe_ for _ in ()]; q and ([m.ribbon([(X + .021 * math.cos(a), .022 + .02 * math.sin(a)) for a in np.linspace(0, 6.283, 9)], [(X + .034 * math.cos(a), .022 + .032 * math.sin(a)) for a in np.linspace(0, 6.283, 9)], .12, K.STEEL, .9) for X in (-.041, .041)]); m.box(.02, .085, .02, 0, -.045, .115, K.STEEL, .95, bev=.004); m.loft([(0, .02, -.01, .121, .121), (0, -.08, -.01, .14, .13)], 12, K.CHAIN, 1.1, arc=(.16, .84), cap=False)
        elif kind == 'bear': m.ball(.14, 0, .05, -.02, 12, 8, K.HAIR, tint, sy=.95, sz=1.05); m.rod((0, .07, .08), (0, .05, .2), .07, K.HAIR, col(tint) * 1.15, .045, 8); m.ball(.022, 0, .065, .205, 6, 5, K.FLAT, '141010'); [m.ball(.036, X, .165, -.0, 7, 5, K.HAIR, col(tint) * .9) for X in (-.09, .09)]; q and [m.cone(.009, -.035, X, .02, .185, 4, K.FLAT, 1.1) for X in (-.03, .03)]
        elif kind == 'crest': m.lathe([(.12, .0), (.123, .05), (.112, .12), (.07, .175), (0, .195)], 14, K.STEEL, tint); m.lathe([(.123, .0), (.132, .02), (.123, .04)], 14, K.GOLD); m.loft([(0, .0, -.01, .121, .121), (0, -.09, -.01, .142, .13)], 12, K.CHAIN, 1.05, arc=(.15, .85), cap=False); m.box(.02, .03, .16, 0, .18, -.01, K.GOLD, bev=.005); n = 7 if q else 4; [m.box(.028, .1, .24 / n + .01, 0, .19 - .035 * abs(i / (n - 1) - .45) * 2, .1 - .24 * i / (n - 1), K.HAIR, (1.3, .4, .35) if not team2 else 1.2, bev=.006, team=team2) for i in range(n)]
        elif kind == 'kettle': m.lathe([(.18, .035), (.175, .045), (.122, .075), (.115, .13), (.07, .175), (0, .19)], 14, K.STEEL, tint); m.lathe([(.12, .06), (.18, .033)], 14, K.STEEL, .7); m.lathe([(.126, -.09), (.122, .05)], 12, K.CHAIN, 1.05, u0=.14, u1=.86)
        elif kind == 'hood': m.ball(.13, 0, .012, -.012, 12, 8, K.CLOTH, tint, sy=1.08, sz=1.0, team=team); m.rod((0, .1, -.06), (0, .02, -.19), .05, K.CLOTH, tint, .012, 7, team=team); m.loft([(0, -.09, .0, .1, .09), (0, -.16, 0, .165, .125)], 12, K.CLOTH, tint, team=team, cap=False); m.ball(.092, 0, -.004, .046, 10, 8, K.SKIN, SK['ing'], sy=1.05); face_bits(m, 'ing') if q else None
        elif kind == 'great': m.lathe([(.125, -.11), (.13, .0), (.128, .1), (.1, .15), (0, .16)], 14, K.STEEL, tint, sharp=False); m.box(.19, .02, .03, 0, .015, .112, K.FLAT, '100c0a', bev=0); m.box(.024, .2, .03, 0, -.08, .118, K.GOLD, bev=.004); m.box(.17, .02, .03, 0, .04, .114, K.GOLD, bev=.004); q and [m.ball(.007, X, -.05 - j * .024, .122, 4, 3, K.FLAT, '100c0a') for X in (-.05, -.075, .05, .075) for j in range(2)]
        elif kind == 'coif': m.ball(.126, 0, .01, -.01, 12, 8, K.CHAIN, 1.1, sy=1.1); m.loft([(0, -.09, 0, .1, .095), (0, -.15, 0, .16, .12)], 12, K.CHAIN, 1.1, cap=False); m.ball(.092, 0, -.004, .042, 10, 8, K.SKIN, SK['ing'], sy=1.02); face_bits(m, 'ing') if q else None
        elif kind == 'crown': m.lathe([(.119, .05), (.123, .1)], 14, K.GOLD, 1.1); [m.cone(.022, .055, math.sin(a) * .12, .095, math.cos(a) * .12, 4, K.GOLD, 1.15) for a in np.linspace(0, 5.5, 8)]
        elif kind == 'jingasa': m.cone(.2, .13, 0, .05, 0, 16, K.FLAT, tint); m.lathe([(.12, .04), (.2, .042)], 14, K.FLAT, .25); m.plate([(-.03, 0), (0, .035), (.03, 0), (0, -.035)], .01, K.GOLD) if False else None; m.ball(.024, 0, .09, .14, 7, 5, K.GOLD, sz=.4)
        elif kind == 'kasa': m.cone(.21, .13, 0, .05, 0, 14, K.HAY, tint); m.lathe([(.1, .05), (.21, .045)], 14, K.HAY, .5)
        elif kind == 'kabuto':
            m.lathe([(.122, .02), (.124, .07), (.108, .135), (.06, .18), (0, .19)], 14, K.STEEL, tint, team=0); m.lathe([(.122, .02), (.15, .035), (.128, .06)], 12, K.STEEL, .5, u0=-.2, u1=.2); [m.loft([(0, .03 - i * .045, -.012, .126 + i * .018, .124 + i * .014), (0, -.02 - i * .045, -.014, .15 + i * .018, .146 + i * .014)], 14, K.LAMELLAR, 1., team=1, arc=(.14, .86), cap=False) for i in range(3 if q else 2)]
            for X in (-1, 1): m.rod((X * .03, .07, .115), (X * .085, .15, .125), .014, K.GOLD, 1.1, .012, 6); m.rod((X * .085, .15, .125), (X * .1, .25, .11), .012, K.GOLD, 1.1, .003, 6)
            m.ball(.024, 0, .07, .125, 7, 5, K.GOLD, 1.1, sz=.5)
        elif kind == 'straw': m.lathe([(.23, .05), (.22, .06), (.125, .08), (.115, .15), (.08, .175), (0, .18)], 14, K.HAY, 1.05); m.lathe([(.12, .055), (.23, .049)], 14, K.HAY, .5); m.lathe([(.126, .08), (.122, .105)], 14, K.CLOTH, 1., team=1)
        elif kind == 'scarf': m.ball(.122, 0, .015, -.014, 12, 8, K.CLOTH, tint, sy=1.1, team=team); m.ball(.09, 0, -.012, .046, 10, 8, K.SKIN, SK.get(m.civ, 'e8b48c'), sy=1.05); face_bits(m, m.civ, True) if q else None; m.loft([(0, -.06, -.07, .07, .05), (0, -.17, -.09, .1, .035)], 8, K.CLOTH, tint, team=team)
        elif kind == 'cap': m.ball(.119, 0, .03, -.01, 12, 7, tint if False else K.FELT, tint, sy=.95, team=team); m.lathe([(.12, .02), (.13, .035), (.12, .055)], 12, K.FELT, col(tint) * .8, team=team)
        elif kind == 'ninja': m.ball(.123, 0, .005, -.004, 12, 9, K.CLOTH, tint, sy=1.12, sz=1.04); m.ball(.09, 0, .02, .048, 10, 6, K.SKIN, SK['jap'], sy=.42); q and [eye(m, X, .034, .016, .134, SK['jap']) for X in (-1, 1)]; m.lathe([(.123, .052), (.131, .068), (.123, .084)], 12, K.CLOTH, 1., team=1); m.box(.075, .03, .012, 0, .053, .122, K.STEEL, bev=.003); [m.rod((X * .02, .06, -.12), (X * .06, -.04, -.22), .016, K.CLOTH, 1., .01, 5, team=1) for X in (-1, 1)]
        elif kind == 'antler': m.lathe([(.12, .02), (.127, .05), (.12, .08)], 12, K.LEATHER, .9); [(m.rod((X * .09, .08, 0), (X * .17, .2, -.02), .013, K.BEAM, 1.3, .01, 5), m.rod((X * .17, .2, -.02), (X * .15, .32, .02), .01, K.BEAM, 1.3, .004, 5), m.rod((X * .17, .2, -.02), (X * .25, .28, 0), .009, K.BEAM, 1.3, .003, 5)) for X in (-1, 1)]
        elif kind == 'mitre': m.loft([(0, .04, 0, .118, .118), (0, .12, 0, .125, .105), (0, .26, 0, .06, .05), (0, .33, 0, .012, .012)], 12, K.CLOTH, 1.08); m.box(.024, .24, .02, 0, .05, .11, K.GOLD, bev=.004); m.lathe([(.12, .04), (.127, .065), (.121, .09)], 14, K.GOLD)
        elif kind == 'veil': m.lathe([(.1, .03), (.105, .17), (0, .18)], 12, K.CLOTH, tint); m.loft([(0, .16, -.02, .106, .1), (0, .0, -.05, .125, .1), (0, -.2, -.075, .15, .08)], 12, K.CLOTH, tint, arc=(.2, .8), cap=False)
        elif kind == 'brimhat': m.lathe([(.119, .05), (.127, .1), (.12, .16), (.05, .2), (0, .2)], 12, K.FELT, tint, team=team); m.lathe([(.2, .06), (.12, .055)], 14, K.FELT, col(tint) * .9, team=team)
def face_bits(m, c, fem=False):
    for X in (-1, 1): eye(m, X, .036, .016, .1265, SK.get(c, 'e8b48c'), fem); m.box(.04, .009 if fem else .011, .012, X * .038, .036, .1215, K.HAIR, col(HR.get(c, '3a2a20')) * .7, bev=.003, ry=X * .3)
    m.ball(.019, 0, -.006, .142, 6, 5, K.SKIN, col(SK.get(c, 'e8b48c')) * .97, sy=1.3); m.box(.034, .009, .008, 0, -.052, .13, K.FLAT, 'b05a4c', bev=0)
# --- silahlar: elde +z ileri
def weapon(m, kind, hand='R', tint=1.):
    b = WR if hand == 'R' else WL; x = -.2 if hand == 'R' else .2; Q = m.q > .6
    with m.on(b), m.at(x, .54, 0):
        def blade(L, w, y=0, curve=0., z0=.05, tip=.12, t=.018, mt=1.):
            n = 5 if curve else 2; P = [(y + curve * (i / n) ** 2 * L, z0 + (L) * i / n) for i in range(n + 1)]
            for (a, c), (d, e), i in zip(P, P[1:], range(n)):
                wa = w * (1 if i < n - 0 else .5); wb = w * (1 if i < n - 1 else .12); 
                for sg in (-1, 1): m.add([[0 + sg * t / 2, a, c], [0, a + wa / 2, c], [0, d + wb / 2, e], [sg * t / 2, d, e], [0, a - wa / 2, c], [0, d - wb / 2, e]], [[sg, .2, 0], [sg * .5, 1, 0], [sg * .5, 1, 0], [sg, .2, 0], [sg * .5, -1, 0], [sg * .5, -1, 0]], [[0, c], [w, c], [w, e], [0, e], [w, c], [w, e]], [[0, 1, 2], [0, 2, 3], [0, 3, 5], [0, 5, 4]], K.STEEL, tint=1.25 * mt)
        if kind == 'sword': m.rod((0, 0, -.06), (0, 0, .05), .016, K.LEATHER, .6, seg=6); m.box(.026, .15, .028, 0, -.075, .055, K.GOLD, bev=.006); m.ball(.024, 0, 0, -.075, 7, 5, K.GOLD); blade(.46, .07, z0=.065, t=.024)
        elif kind == 'kilic': m.rod((0, .0, -.06), (0, 0, .05), .016, K.LEATHER, .6, seg=6); m.box(.024, .13, .024, 0, -.065, .05, K.GOLD, bev=.006); m.ball(.022, 0, -.015, -.07, 7, 5, K.GOLD); blade(.48, .072, 0, .28, .06, t=.024)
        elif kind == 'katana': m.rod((0, 0, -.14), (0, 0, .05), .016, K.KILIM if False else K.LEATHER, '3a3a4a', seg=6); m.lathe_ = 0; m.box(.05, .06, .014, 0, -.03, .055, K.GOLD, bev=.006); blade(.6, .056, 0, .12, .06, t=.022)
        elif kind == 'mace': m.rod((0, 0, -.1), (0, 0, .34), .016, K.BEAM, '6a4426', seg=6); m.ball(.055, 0, 0, .38, 9, 7, K.GOLD if tint == 'g' else K.STEEL); Q and [m.box(.012, .13, .06, 0, -.065, .38, K.STEEL, .9, ry=0, bev=0) if i == 0 else m.box(.13, .012, .06, 0, -.006, .38, K.STEEL, .9, bev=0) for i in range(2)]
        elif kind in ('axe', 'taxe'): L = .42 if kind == 'axe' else .3; m.rod((0, 0, -.12), (0, 0, L), .016, K.BEAM, '8a6038', seg=6); m.plate_(m, L) if False else axehead(m, L - .05, .15 if kind == 'axe' else .12)
        elif kind == 'daneaxe': m.rod((0, 0, -.3), (0, 0, .62), .019, K.BEAM, '8a6038', seg=6); axehead(m, .55, .22)
        elif kind in ('spear', 'pike', 'lance', 'naginata', 'halberd'):
            a, c = dict(spear=(-.42, .78), pike=(-.5, .95), lance=(-.45, 1.1), naginata=(-.5, .75), halberd=(-.45, .85))[kind]; m.rod((0, 0, a), (0, 0, c), .016, K.BEAM, '9a7046', seg=6); 
            if kind == 'naginata': blade(.34, .055, 0, .3, c)
            else: blade(.17, .062, 0, 0, c); m.cyl_ = 0; m.rod((0, 0, c - .03), (0, 0, c + .02), .022, K.STEEL, .8, seg=6)
            if kind == 'halberd': axehead(m, c - .08, .15)
            if kind == 'lance': n0 = len(m.parts); [m.swaygrid(lambda u, v: np.stack([.0 * u + .02 * np.sin(u * 5) * u, -.02 - u * .26 * 1. + 0 * v, c - .06 - v * .14 * (1 - u * .7)], 1), 3, 1, K.CLOTH, sg, team=1) for sg in (1,)]; m.parts[-1][1][:] = (1, 0, 0); q = m.parts[-1]; m.parts.append((q[0], -q[1], q[2], q[3], q[4], q[5], q[6][:, ::-1]))
        elif kind == 'staff': m.rod((0, 0, -.55), (0, 0, .62), .017, K.BEAM, '7a5230', seg=6); m.ball(.045, 0, 0, .66, 8, 6, K.GOLD)
        elif kind == 'crozier': m.rod((0, 0, -.55), (0, 0, .5), .016, K.GOLD, .9, seg=6); a = np.linspace(-1.57, 3.4, 9); [m.rod((0, math.cos(p) * .07 - .0, .56 + math.sin(p) * .07), (0, math.cos(q) * .07, .56 + math.sin(q) * .07), .013, K.GOLD, 1., seg=5) for p, q in zip(a, a[1:])]
        elif kind == 'drum': m.rod((0, 0, -.06), (0, 0, .2), .014, K.BEAM, '8a5a34', seg=5); m.ball(.03, 0, 0, .21, 6, 5, K.FELT)
        elif kind in ('bow', 'longbow', 'yumi'):
            h, r, tn = dict(bow=(.4, .19, 'a05a30'), longbow=(.58, .13, 'c89a5c'), yumi=(.6, .13, '4a3026'))[kind]; f = lambda u: (r * abs(u) ** 1.6 - (.12 * max(0, abs(u) - .72) / .28 if kind == 'bow' else 0)); u = np.linspace(-1, 1, 11); pts = [(0, f(v) + 0., h * v + (.1 if kind == 'yumi' else 0)) for v in u]; [m.rod(p, q, (.024 - .011 * abs(v)), K.BEAM, tn, .024 - .011 * abs(w), 5) for p, q, v, w in zip(pts, pts[1:], u, u[1:])]; m.rod((0, 0, -.05), (0, 0, .05), .022, K.LEATHER, .8, seg=6); m.rod(pts[0], pts[-1], .004, K.CLOTH, 1.1, seg=3, cap=False)
        elif kind == 'musket': m.rod((0, .012, .05), (0, .012, .72), .015, K.STEEL, .75, seg=6); m.box(.036, .05, .5, 0, -.03, .22, K.BEAM, '6a3c20', bev=.01); m.box(.04, .085, .24, 0, -.075, -.12, K.BEAM, '6a3c20', bev=.015); m.box(.02, .05, .05, .02, 0, .05, K.GOLD, bev=.004); [m.rod((0, -.0, z), (0, -.0, z + .02), .024, K.GOLD, seg=6) for z in (.3, .48)]
        elif kind == 'siphon': m.rod((0, 0, -.1), (0, 0, .4), .04, K.GOLD, .9, seg=8); m.rod((0, 0, .4), (0, 0, .5), .04, K.GOLD, 1., .06, 8); m.ball(.02, 0, .03, .52, 6, 5, K.FLAT, (1.6, .8, .2), fl=1); m.rod((0, -.0, -.1), (-.02, .1, -.2), .02, K.LEATHER, seg=5)
        elif kind == 'gren': m.ball(.06, 0, 0, .06, 9, 7, K.STEEL, .5); m.rod((0, 0, .11), (0, .0, .14), .016, K.GOLD, .9, seg=6); m.rod((0, 0, .14), (.015, .03, .19), .006, K.HAY, .9, seg=4); m.ball(.016, .016, .034, .195, 5, 4, K.FLAT, (1.8, .8, .2), fl=1)
        elif kind == 'ukruk': # kement sırığı ve ilmek
            m.rod((0, 0, -.5), (0, 0, .95), .014, K.BEAM, 'b08850', .01, 6); a = np.linspace(-pi / 2, 1.5 * pi, 11); [m.rod((0, math.cos(u) * .15, 1.13 + math.sin(u) * .18), (0, math.cos(v) * .15, 1.13 + math.sin(v) * .18), .011, K.HAY, 1.1, seg=4) for u, v in zip(a, a[1:])]; [m.rod((0, .02 * (i % 2), z), (0, .02 * ((i + 1) % 2), z + .16), .008, K.HAY, 1., seg=3) for i, z in enumerate((-.1, .06, .22, .38, .54, .7))]
        elif kind == 'maul': m.rod((0, 0, -.32), (0, 0, .56), .02, K.BEAM, '7a5230', seg=6); m.box(.15, .28, .15, 0, -.14, .56, K.STEEL, .72, bev=.02); [m.box(.16, .03, .16, 0, y, .555, K.GOLD, .9, bev=.004) for y in (-.12, .09)]
        elif kind == 'jav': m.rod((0, 0, -.42), (0, 0, .5), .012, K.BEAM, 'b08850', seg=5); m.rod((0, 0, .5), (0, 0, .68), .022, K.STEEL, 1.15, .002, 4)
        elif kind == 'bill': m.rod((0, 0, -.55), (0, 0, .82), .018, K.BEAM, '9a7046', seg=6); blade(.26, .05, 0, 0, .84); axehead(m, .76, .2); m.rod((0, .02, .8), (0, .16, .86), .016, K.STEEL, 1.1, .004, 5); m.rod((0, 0, .66), (0, 0, .72), .026, K.STEEL, .8, seg=6)
        elif kind == 'xbow': m.box(.045, .06, .74, 0, -.03, .2, K.BEAM, '7a4826', bev=.012); m.box(.04, .1, .16, 0, -.08, -.16, K.BEAM, '7a4826', bev=.012); a = np.linspace(-1, 1, 7); p = [(x * .33, .02, .54 - abs(x) ** 1.7 * .15) for x in a]; [m.rod(u, v, .02, K.STEEL, .85, seg=5) for u, v in zip(p, p[1:])]; m.rod(p[0], (0, .035, .12), .005, K.HAY, 1.1, seg=3); m.rod(p[-1], (0, .035, .12), .005, K.HAY, 1.1, seg=3); m.rod((0, .042, .12), (0, .042, .58), .009, K.BEAM, 1.4, seg=4); m.rod((-.05, .02, .57), (-.05, .02, .66), .008, K.STEEL, .8, seg=4); m.rod((.05, .02, .57), (.05, .02, .66), .008, K.STEEL, .8, seg=4); m.rod((-.05, .02, .66), (.05, .02, .66), .008, K.STEEL, .8, seg=4); m.box(.012, .03, .12, 0, -.09, .04, K.STEEL, .8, bev=0)
        elif kind == 'lsword': m.rod((0, 0, -.16), (0, 0, .06), .017, K.LEATHER, .5, seg=6); m.box(.026, .24, .028, 0, -.12, .07, K.GOLD, bev=.006); m.ball(.028, 0, 0, -.18, 7, 5, K.GOLD); blade(.7, .072, z0=.08, t=.024)
        elif kind == 'fan': m.rod((0, 0, -.06), (0, 0, .3), .012, K.BEAM, '2a1a16', seg=5); m.ball(.1, 0, 0, .27, 10, 7, K.FLAT, '2a1a16', sy=1.05) if False else m.ball(.11, 0, 0, .26, 12, 8, K.CLOTH, 1., sy=.95, sz=.9, team=1) if False else [m.box(.012, .17 - abs(i - 2) * .025, .045, 0, -(.17 - abs(i - 2) * .025) / 2, .16 + i * .045, K.GOLD if i in (0, 4) else K.CLOTH, 1.05 if i in (0, 4) else 'c02820', bev=0) for i in range(5)]
        elif kind == 'waxe': m.rod((0, 0, -.12), (0, 0, .32), .015, K.BEAM, '8a6038', seg=6); axehead(m, .26, .12)
        elif kind == 'hammer': m.rod((0, 0, -.1), (0, 0, .28), .014, K.BEAM, '8a6038', seg=5); m.box(.06, .14, .06, 0, -.07, .28, K.STEEL, .8, bev=.01)
        elif kind == 'pick': m.rod((0, 0, -.12), (0, 0, .36), .015, K.BEAM, '8a6038', seg=6); m.rod((0, 0, .34), (0, -.17, .28), .02, K.STEEL, .85, .005, 5); m.rod((0, 0, .34), (0, .17, .28), .02, K.STEEL, .85, .005, 5)
        elif kind == 'hoe': m.rod((0, 0, -.2), (0, 0, .5), .014, K.BEAM, '9a7046', seg=6); m.box(.13, .11, .015, 0, -.12, .48, K.STEEL, .85, bev=0)
        elif kind == 'knife': m.rod((0, 0, -.05), (0, 0, .05), .014, K.LEATHER, .6, seg=5); blade(.22, .04, z0=.05)
def axehead(m, z, w):
    p = [(-.02, -.03), (-.02, .035), (-w * .75, w * .55), (-w, w * .1), (-w * .85, -w * .5)]
    for sg in (-1, 1): m.add([[sg * (.016 if i < 2 else .003), a, z + b] for i, (a, b) in enumerate(p)], [[sg, -.1, 0]] * 5, [[a, b] for a, b in p], [[0, 1, 2], [0, 2, 3], [0, 3, 4]], K.STEEL, tint=1.2)
    m.box(.034, .05, .07, 0, -.02, z, K.STEEL, .7, bev=.005)
def shield(m, kind, tint=1.):
    if kind == 'winged': shield(m, 'kalkan')
    with m.on(FORE_L), m.at(.262, .64, .01, pi / 2):
        if kind == 'viking': m.shield(0, 0, 0, .23, team=1, tint=1.1); m.q > .6 and [m.box(.03, .4, .01, 0, -.2, .025, K.PLANK, 1.15, bev=0, ry=0) if i == 0 else m.box(.4, .03, .01, 0, -.015, .025, K.PLANK, 1.15, bev=0) for i in range(2)]
        elif kind == 'kalkan': 
            with m.at(0, 0, 0, 0, pi / 2): m.lathe([(.19, 0), (.16, .03), (.07, .06), (0, .07)], 14, K.CLOTH, 1., team=1); m.lathe([(.196, -.004), (.2, .012), (.18, .02)], 14, K.GOLD); m.lathe([(.12, .046), (.105, .056)], 14, K.GOLD); m.dome(.05, .035, 0, .06, 0, 8, 3, K.GOLD)
        elif kind == 'round': 
            with m.at(0, 0, 0, 0, pi / 2): m.lathe([(.16, 0), (.12, .025), (0, .045)], 12, K.LEATHER, 1.2); m.lathe([(.165, -.004), (.168, .012), (.15, .02)], 12, K.BEAM, .7); m.lathe([(.1, .031), (.07, .04)], 12, K.CLOTH, 1., team=1); m.dome(.035, .03, 0, .04, 0, 7, 3, K.GOLD)
        elif kind == 'winged': [feather(m, (-.03 + i * .02, .0, .07), (-.13 + i * .087, .24 - abs(i - 1.5) * .05, .05), .03, i) for i in range(4)]
        elif kind in ('kite', 'heater', 'tower'):
            pts = dict(kite=[(-.13, .1), (-.09, .19), (0, .22), (.09, .19), (.13, .1), (.09, -.12), (0, -.32), (-.09, -.12)], heater=[(-.15, .18), (0, .2), (.15, .18), (.14, -.02), (.08, -.16), (0, -.24), (-.08, -.16), (-.14, -.02)], tower=[(-.14, .24), (0, .26), (.14, .24), (.14, -.24), (0, -.27), (-.14, -.24)])[kind]; m.plate(pts, .025, K.PLANK, 1.1, side=K.STEEL, team=1, back=True); m.ribbon(pts + pts[:1], [(x * 1.09, y * 1.07) for x, y in pts + pts[:1]], .035, K.GOLD if kind == 'kite' else K.STEEL, 1.)
            if m.q > .6: m.box(.04, .3 if kind != 'tower' else .4, .012, 0, -.18 if kind != 'tower' else -.2, .026, K.GOLD, 1., bev=0); m.box(.22, .04, .012, 0, .03, .026, K.GOLD, 1., bev=0)
def cape(m, mat=K.CLOTH, tint=1., team=1, L=.62, w=.17, fur=None):
    n0 = len(m.parts); f = lambda u, v: np.stack([(u - .5) * 2 * (w + .05 * v), .955 - v * L, -.1 - .045 * v - .035 * np.cos((u - .5) * 9) * v + .05 * np.abs(2 * u - 1) ** 2], 1)
    for sg in (-1, 1): m.grid(f, 6 if m.q > .6 else 3, 5 if m.q > .6 else 3, mat, tint=tint if sg < 0 else col(tint) * .7, team=team, out=(0, 0, sg))
    def wf(P): d = np.clip((.95 - P[:, 1]) / .25, 0, 1); return np.stack([np.full(len(P), CHEST), np.full(len(P), CAPE), 1 - d], 1)
    weights(m, n0, wf)
    if fur is not None:
        with m.on(CHEST): [m.ball(.062, math.sin(a) * .13, .955, math.cos(a) * .075 - .015, 7, 5, K.HAIR, fur, noise=.15, seed=i) for i, a in enumerate(np.linspace(1.0, 5.28, 8))]
def quiver(m, tint='8a5a34'):
    with m.on(CHEST), m.at(.06, .72, -.135, 0, 0, .35): m.cyl(.042, .3, seg=8, mat=K.LEATHER, tint=tint, cap=False); m.lathe([(.044, .25), (.048, .28)], 8, K.GOLD); [m.rod((x, .2, z), (x, .38, z), .006, K.BEAM, 1.1, seg=4) for x, z in ((-.015, 0), (.015, .012), (.0, -.015))]; [m.box(.028, .06, .004, x, .33, z, K.CLOTH, 1.1, bev=0) for x, z in ((-.015, 0), (.015, .012), (0, -.015))]
def horse(m, coat='8a5a38', mane='2a1c14', barding=None, saddle='7a2c22', blanket=True, armor=None, sock=False, k=1.):
    c = dict(mat=K.HAIR, tint=coat)
    m.loft([(0, .86, -.55, .06, .1, HB), (0, .84, -.47, .135, .16, HB), (0, .83, -.3, .158, .172, HB), (0, .81, -.05, .16, .172, HB), (0, .82, .2, .158, .176, HB), (0, .86, .38, .13, .16, HB, HN, .7), (0, .92, .49, .085, .12, HB, HN, .4)], 12, uoff=0, **c)
    m.loft([(0, .84, .34, .12, .17, HB, HN, .7), (0, .98, .46, .09, .135, HN), (0, 1.12, .55, .07, .1, HN), (0, 1.25, .6, .062, .08, HN, HH, .5), (0, 1.31, .62, .045, .06, HH)], 10, **c)
    with m.on(HH):
        m.loft([(0, 1.29, .56, .05, .055), (0, 1.27, .64, .062, .075), (0, 1.21, .74, .05, .058), (0, 1.14, .84, .04, .046), (0, 1.11, .885, .036, .038)], 9, **c); m.ball(.04, 0, 1.115, .88, 8, 6, K.HAIR, col(coat) * .72, sy=.9)
        for X in (-1, 1): m.cone(.024, .1, X * .038, 1.32, .58, 5, K.HAIR, coat); m.ball(.013, X * .054, 1.25, .68, 6, 5, K.FLAT, '120c0a'); m.ball(.008, X * .022, 1.12, .915, 5, 4, K.FLAT, '140e0c')
        if m.q > .6: [m.rod((X * .05, 1.13, .84), (X * .06, 1.27, .62), .008, K.LEATHER, '5a2a1c', seg=4) for X in (-1, 1)]; m.lathe_ = 0; [m.rod((-.045, 1.155, .8), (.045, 1.155, .8), .008, K.LEATHER, '5a2a1c', seg=4)]
        m.loft([(0, 1.35, .6, .02, .03), (0, 1.3, .7, .018, .03), (0, 1.24, .74, .008, .012)], 6, K.HAIR, mane)
    n = 6 if m.q > .6 else 4
    for i in range(n): t = i / (n - 1); y, z = 1.34 - t * .36, .56 - t * .22; b = (HH, HH, 1) if i == 0 else (HN, HN, 1); m.ball(.05, .012 * (-1) ** i, y - .02, z - .06, 7, 5, K.HAIR, mane, sy=1.5, sz=.9, bone=b)
    m.loft([(0, .95, -.52, .03, .03, HB, TAIL, .5), (0, .9, -.6, .045, .045, TAIL), (0, .72, -.66, .055, .05, TAIL), (0, .52, -.66, .035, .035, TAIL), (0, .42, -.65, .01, .01, TAIL)], 7, K.HAIR, mane)
    for x, zt, zk, zf, a, b, fr in ((-.1, .33, .35, .34, L0, L0b, 1), (.1, .33, .35, .34, L1, L1b, 1), (-.1, -.38, -.44, -.42, L2, L2b, 0), (.1, -.38, -.44, -.42, L3, L3b, 0)):
        m.loft([(x * .85, .84, zt, .07, .1 if fr else .13, HB, a, .5), (x, .66, zt, .062, .078 if fr else .105, a), (x * 1.2, .48, (zt + zk) / 2, .045, .055, a), (x * 1.28, .4, zk, .042, .047, a, b, .5), (x * 1.28, .3, zk, .031, .034, b), (x * 1.28, .14, zf, .029, .032, b), (x * 1.28, .09, zf + .01, .036, .042, b)], 8, K.HAIR, coat); 
        if sock: m.loft([(x * 1.28, .24, zk, .034, .037, b), (x * 1.28, .1, zf, .037, .043, b)], 8, K.HAIR, 1.2)
        with m.on(b): m.lathe_ = 0; m.loft([(x * 1.28, .09, zf + .012, .037, .043), (x * 1.28, .0, zf + .025, .047, .055)], 8, K.LEATHER, '2a201a')
    with m.on(HB):
        if blanket and not barding: m.loft([(0, .83, -.27, .168, .184), (0, .815, -.05, .17, .184), (0, .825, .17, .168, .188)], 14, K.CLOTH, 1., team=1, arc=(.2, .8) if False else (-.33, .33), cap=False) ; m.loft([(0, .83, -.3, .165, .181), (0, .83, -.255, .172, .188)], 14, K.GOLD, arc=(-.33, .33), cap=False); m.loft([(0, .825, .155, .172, .19), (0, .825, .2, .164, .182)], 14, K.GOLD, arc=(-.33, .33), cap=False)
        m.loft([(0, 1.03, -.19, .08, .05), (0, .985, -.12, .1, .045), (0, .98, 0, .1, .04), (0, 1.0, .1, .07, .045), (0, 1.045, .14, .04, .04)], 9, K.LEATHER, saddle); [m.rod((X * .15, .92, .02), (X * .235, .62, .08), .009, K.LEATHER, .7, seg=4) for X in (-1, 1)]; [m.box(.06, .02, .08, X * .245, .585, .09, K.STEEL, .8, bev=0) for X in (-1, 1)]
    if barding:
        bm, bt, tm = barding; n0 = len(m.parts); f = 1.
        m.loft([(0, .87, -.6, .08, .12), (0, .81, -.5, .175, .245), (0, .78, -.3, .2, .275), (0, .77, -.02, .2, .275), (0, .78, .22, .2, .275), (0, .82, .42, .16, .23), (0, .92, .52, .1, .15)], 16, bm, bt, team=tm, arc=(-.36, .36), cap=False); weights(m, n0, lambda P: np.tile((HB, HB, 1.), (len(P), 1))); m.loft([(0, .92, .4, .125, .175, HB, HN, .5), (0, 1.03, .5, .1, .14, HN), (0, 1.15, .565, .082, .11, HN), (0, 1.26, .6, .072, .09, HN)], 12, bm, bt, team=tm, arc=(-.42, .42), cap=False)
        with m.on(HH): m.loft([(0, 1.285, .63, .066, .08), (0, 1.22, .74, .054, .062), (0, 1.15, .84, .044, .05)], 10, K.STEEL if armor else bm, 1. if armor else bt, arc=(-.3, .3), cap=False, team=0 if armor else tm)
COAT = dict(osm=('d8d0c4', '8a8078'), gok=('b07a48', '2a1c14'), vik=('9a6a40', 'e0c890'), biz=('5a3a28', '1c1410'), ing=('ece6dc', 'c8c0b4'), jap=('4a3024', '16100e'))
# --- tarifler
def infantry(m, c, role, t):
    """role: sword/spear/arch ; t: 1 hafif, 2 zırhlı"""
    sk, hr = SK[c], HR[c]; CH = (K.CHAIN, 1.1, 0); a2 = t > 1; LM = (K.LAMELLAR, 1., 0); arch = role == 'arch'
    if c == 'osm':
        body(m, sk, (K.CLOTH, 1., 1) if not a2 or arch else CH, sleeve=(K.CLOTH, 'f0e4cc', 0) if not a2 else CH if not arch else (K.CLOTH, 1., 1), pants=(K.CLOTH, 'a83a2c' if arch else 'd8c8a8', 0), boots='c8963c' if a2 else '7a4a28', skirt=(.32, K.CLOTH, 1., 1), belt=('f0e0b0' if not a2 else '8a2a20', K.CLOTH), pad=(K.STEEL, 1., .085) if a2 and not arch else None, brace=(K.STEEL, 1.) if a2 else None); face(m, sk, hr, must=hr, beard=(hr, .8) if a2 else None); hat(m, 'turban' if not a2 else 'cicak', 1.05)
        if a2 and not arch: 
            with m.on(CHEST): m.ball(.09, 0, .82, .055, 10, 7, K.STEEL, 1.1, sz=.72); m.ball(.03, 0, .82, .115, 7, 5, K.GOLD, sz=.5)
        if arch: weapon(m, 'bow', 'L'); quiver(m, 'a83a2c')
        elif role == 'sword': weapon(m, 'kilic'); shield(m, 'kalkan')
        else: weapon(m, 'spear' if not a2 else 'halberd'); shield(m, 'kalkan')
    elif c == 'gok':
        body(m, sk, (K.CLOTH, 1., 1) if not a2 else LM, sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, '8a6a4a', 0), boots='6a3a22', skirt=(.26, K.LEATHER if not a2 else K.LAMELLAR, 1.1 if not a2 else 1., 0), belt=('b8862c', K.LEATHER), pad=(K.LAMELLAR, 1., .088) if a2 else (K.HAIR, 'a08060', .075), brace=(K.LEATHER, .9)); face(m, sk, hr, must=hr, style='braid'); hat(m, 'furcap' if not a2 else 'lamhelm', '9a7850' if not a2 else 1.05)
        if arch: weapon(m, 'bow', 'L'); quiver(m)
        elif role == 'sword': weapon(m, 'kilic'); shield(m, 'round')
        else: weapon(m, 'spear' if not a2 else 'pike'); shield(m, 'round')
    elif c == 'vik':
        body(m, sk, (K.CLOTH, 1., 1) if not a2 else CH, sleeve=(K.CLOTH, 1., 1) if not a2 else CH, pants=(K.CLOTH, '7a6a58', 0), boots='5a3a22', skirt=(.2 if not a2 else .28, K.CLOTH if not a2 else K.CHAIN, 1., 0 if a2 else 1), fat=1.06, brace=(K.LEATHER, .9), pad=(K.HAIR, '7a5a40', .095) if a2 else None); face(m, sk, hr, beard=(hr, 1.15), must=hr, style='long'); hat(m, 'spangen' if a2 else ('cap' if not arch else 'hood_'), '8a5a38') if a2 or not arch else None
        if arch: weapon(m, 'bow', 'L'); quiver(m)
        elif role == 'sword': weapon(m, 'axe' if not a2 else 'sword'); shield(m, 'viking')
        else: weapon(m, 'spear'); shield(m, 'viking')
    elif c == 'biz':
        body(m, sk, (K.CLOTH, 1., 1) if arch and not a2 else ((K.LEATHER, 1.1, 0) if not a2 else LM), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'c8b494', 0), boots='7a3a24', skirt=(.27, K.CLOTH if not a2 else K.LAMELLAR, 1., 1 if not a2 else 0), pad=(K.GOLD, .95, .086) if a2 else (K.LEATHER, 1., .08) if not arch else None, brace=(K.STEEL if a2 else K.LEATHER, 1.)); face(m, sk, hr, beard=(hr, .75)); hat(m, 'crest' if a2 or not arch else 'cap', 1.05 if a2 or not arch else 'b89a70')
        if a2: cape(m, L=.5)
        if arch: weapon(m, 'bow', 'L'); quiver(m)
        elif role == 'sword': weapon(m, 'sword'); shield(m, 'kite')
        else: weapon(m, 'spear' if not a2 else 'pike'); shield(m, 'kite')
    elif c == 'ing':
        body(m, sk, (K.CLOTH, 1., 1), sleeve=(CH if not arch else (K.CLOTH, 'b89a70', 0)), pants=CH if a2 and not arch else (K.CLOTH, '8a7a60', 0), boots='4a3020', skirt=(.3 if not arch else .2, K.CLOTH, 1., 1), pad=(K.STEEL, 1.05, .088) if a2 and not arch else None, brace=(K.STEEL, 1.) if a2 else (K.LEATHER, 1.)); face(m, sk, hr, beard=(hr, .7) if t == 1 else None) if not arch else None
        hat(m, 'hood' if arch else ('kettle' if not a2 else 'coif'), '5a7a3a' if arch and not a2 else 1., team=1 if arch and a2 else 0); a2 and not arch and hat(m, 'kettle')
        if arch: weapon(m, 'bow', 'L'); quiver(m)
        elif role == 'sword': weapon(m, 'sword'); shield(m, 'heater')
        else: weapon(m, 'spear' if not a2 else 'halberd'); shield(m, 'heater')
    elif c == 'jap':
        body(m, sk, (K.LAMELLAR, .8 if not a2 else 1., 1), sleeve=(K.CLOTH, 'e8dcc0' if not a2 else '3a3a44', 0), pants=(K.CLOTH, '4a4a56', 0), boots='c8a860', skirt=(.22, K.LAMELLAR, .8 if not a2 else 1., 1, .06), pad=(K.LAMELLAR, 1., .095, 1) if a2 else None, brace=(K.LAMELLAR, .7) if a2 else None, belt=('e0c060', K.CLOTH)); face(m, sk, hr, style='top' if False else 'short', must=hr if a2 else None); hat(m, 'jingasa' if not a2 else 'kabuto', '2c2a2e' if not a2 else .6)
        if arch: weapon(m, 'yumi', 'L'); quiver(m, '3a2a24')
        elif role == 'sword': weapon(m, 'katana' if a2 else 'sword'); 
        else: weapon(m, 'pike')
        if role == 'sword' and not a2: shield(m, 'round') if False else None
def rider(m, c, t, wp, **o):
    """t=1 hafif süvari, 2 ağır süvari"""
    sk, hr = SK[c], HR[c]; h2 = t > 1; co, mn = o.get('coat', COAT[c]); CH = (K.CHAIN, 1.1, 0); LM = (K.LAMELLAR, 1., 0); bd = o.get('bard'); horse(m, co, mn, barding=bd, armor=h2, sock=c in ('ing', 'vik'))
    with m.at(0, SEAT, 0):
        if c == 'osm': body(m, sk, (K.CLOTH, 1., 1) if not h2 else CH, sleeve=(K.CLOTH, 'f0e4cc', 0) if not h2 else CH, pants=(K.CLOTH, 'd8c8a8', 0), boots='c8963c', skirt=(.2, K.CLOTH, 1., 1), belt=('f0e0b0', K.CLOTH), pad=(K.STEEL, 1., .085) if h2 else None, brace=(K.STEEL, 1.) if h2 else None); face(m, sk, hr, must=hr, beard=(hr, .8) if h2 else None); hat(m, 'cicak' if h2 else 'furcap', 1.05 if h2 else '5a4030'); h2 and cape(m, L=.45); shield(m, 'kalkan')
        elif c == 'gok': body(m, sk, (K.CLOTH, 1., 1) if not h2 else LM, sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, 1., 0), boots='6a3a22', skirt=(.2, K.LEATHER if not h2 else K.LAMELLAR, 1.1, 0), belt=('b8862c', K.LEATHER), pad=(K.LAMELLAR, 1., .088) if h2 else (K.HAIR, 'a08060', .08), brace=(K.LEATHER, .9)); face(m, sk, hr, must=hr, style='braid'); hat(m, 'lamhelm' if h2 else 'furcap', 1.05 if h2 else '9a7850'); wp != 'bow' and shield(m, 'round')
        elif c == 'vik': body(m, sk, (K.CLOTH, 1., 1) if not h2 else CH, sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, '7a6a58', 0), skirt=(.2, K.CLOTH, 1., 1), fat=1.05, brace=(K.LEATHER, .9)); face(m, sk, hr, beard=(hr, 1.1), must=hr, style='long'); h2 and hat(m, 'spangen', 1.); cape(m, K.HAIR, '6a4c36', 0, .4, fur='7a5a40'); shield(m, 'viking')
        elif c == 'biz': body(m, sk, LM if h2 else (K.LEATHER, 1.1, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'c8b494', 0), skirt=(.2, K.CLOTH, 1., 1), pad=(K.GOLD, .95, .086), brace=(K.STEEL, 1.)); face(m, sk, hr, beard=(hr, .75)); hat(m, 'crest', 1.05); cape(m, L=.45); shield(m, 'kite')
        elif c == 'ing': body(m, sk, (K.CLOTH, 1., 1), sleeve=CH, pants=CH, boots='6a6a70' if h2 else '4a3020', skirt=(.22, K.CLOTH, 1., 1), pad=(K.STEEL, 1.05, .088) if h2 else None, brace=(K.STEEL, 1.)); face(m, sk, hr); hat(m, 'great' if o.get('great') else 'coif'); (not o.get('great')) and hat(m, 'kettle'); shield(m, 'heater')
        elif c == 'jap': body(m, sk, (K.LAMELLAR, 1., 1), sleeve=(K.CLOTH, 'e8dcc0' if not h2 else '3a3a44', 0), pants=(K.CLOTH, '4a4a56', 0), boots='3a2a24', skirt=(.2, K.LAMELLAR, 1., 1, .05), pad=(K.LAMELLAR, 1., .1, 1), brace=(K.LAMELLAR, .7)); face(m, sk, hr, must=hr if h2 else None); hat(m, 'kabuto' if h2 else 'jingasa', .6 if h2 else '2c2a2e'); sashimono(m)
        weapon(m, wp, 'L' if wp in ('bow', 'yumi') else 'R'); wp in ('bow', 'yumi') and quiver(m)
def sashimono(m):
    with m.on(CHEST): m.rod((0, .75, -.13), (0, 1.62, -.16), .01, K.BEAM, .8, seg=4); m.rod((0, 1.6, -.16), (.2, 1.6, -.16), .008, K.BEAM, .8, seg=4); [m.swaygrid(lambda u, v: np.stack([.01 + u * .19, 1.59 - v * .5, -.16 + 0 * u], 1), 2, 3, K.CLOTH, sg, team=1) for sg in (-1, 1)]
def villager(m, c, fem):
    sk, hr = SK[c], HR[c]; m.civ = c
    if not fem:
        o = dict(osm=dict(torso=(K.CLOTH, 'f0e4cc', 0), over=(.2, K.CLOTH, 1., 1), pants=(K.CLOTH, '7a8a9a', 0), belt=('b83a2a', K.CLOTH)), gok=dict(torso=(K.CLOTH, 1., 1), pants=(K.LEATHER, 1., 0), skirt=(.2, K.CLOTH, 1., 1), pad=(K.HAIR, 'a08060', .07)), vik=dict(torso=(K.CLOTH, 1., 1), pants=(K.CLOTH, '7a6a58', 0), skirt=(.2, K.CLOTH, 1., 1)), biz=dict(torso=(K.CLOTH, 'efe4d0', 0), skirt=(.28, K.CLOTH, 'efe4d0', 0), pants=(K.SKIN, sk, 0), belt=(1., K.CLOTH, 1), pad=(K.CLOTH, 1., .075, 1)), ing=dict(torso=(K.CLOTH, 1., 1), sleeve=(K.CLOTH, 'e8dcc0', 0), pants=(K.CLOTH, '8a7a58', 0), skirt=(.16, K.CLOTH, 1., 1)), jap=dict(torso=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'e0d4b8', 0), skirt=(.14, K.CLOTH, 1., 1), boots='c8a860', belt=('e8dcc0', K.CLOTH)))[c]; body(m, sk, **o); face(m, sk, hr, must=hr if c in ('osm', 'gok', 'vik') else None, beard=(hr, 1.) if c == 'vik' else ((hr, .7) if c == 'biz' else None), style='braid' if c == 'gok' else 'short'); k = dict(osm=('turban', 1.05), gok=('furcap', 'a08058'), vik=('cap', 'a07048'), ing=('straw', 1.), jap=('kasa', 1.05)).get(c); k and hat(m, *k)
    else:
        o = dict(osm=dict(torso=(K.CLOTH, 1., 1), sleeve=(K.CLOTH, 'f0e4cc', 0), skirt=(.5, K.CLOTH, 1., 1, .06), belt=('d8a040', K.CLOTH)), gok=dict(torso=(K.CLOTH, 1., 1), skirt=(.46, K.CLOTH, 1., 1, .06), belt=('b8862c', K.LEATHER)), vik=dict(torso=(K.CLOTH, 'e8dcc4', 0), skirt=(.52, K.CLOTH, 1., 1, .07), over=(.46, K.CLOTH, 1., 1)), biz=dict(torso=(K.CLOTH, 'efe4d0', 0), skirt=(.54, K.CLOTH, 'efe4d0', 0, .05), over=(.4, K.CLOTH, 1., 1), belt=('d8a040', K.GOLD)), ing=dict(torso=(K.CLOTH, 1., 1), sleeve=(K.CLOTH, 'efe4d0', 0), skirt=(.52, K.CLOTH, 1., 1, .08)), jap=dict(torso=(K.CLOTH, 1., 1), skirt=(.54, K.CLOTH, 1., 1, .01), belt=('f0d8a0', K.CLOTH)))[c]; body(m, sk, fem=True, pants=(K.CLOTH, 'd8c8a8', 0), **o)
        if c in ('osm', 'biz', 'ing'): hat(m, 'scarf', 1.08 if c != 'osm' else 'f4e8d0')
        else: face(m, sk, hr, fem=True, style=dict(gok='braid', vik='long', jap='bun')[c]); c == 'gok' and hat(m, 'furcap', 'd8c8a8')
def priest(m, c):
    sk, hr = SK[c], HR[c]; m.civ = c
    if c == 'osm': body(m, sk, (K.CLOTH, 'f4ecd8', 0), skirt=(.54, K.CLOTH, 'f4ecd8', 0, .06), over=(.54, K.CLOTH, 1., 1), belt=('6a4022', K.CLOTH)); face(m, sk, 'c8c0b4', beard=('d8d0c4', 1.2), must='d8d0c4'); hat(m, 'turban', 1.1); weapon(m, 'staff')
    elif c == 'gok': body(m, sk, (K.HAIR, 'a88860', 0), sleeve=(K.CLOTH, 1., 1), skirt=(.5, K.CLOTH, 1., 1, .08), belt=('b8862c', K.LEATHER)); face(m, sk, 'b0a89c', beard=('b8b0a4', .9), style='long'); hat(m, 'antler'); weapon(m, 'staff'); drum(m); [m.box(.03, .3, .01, x, .3, .14, K.CLOTH, t, bone=(HIPS, TH_R if x < 0 else TH_L, .4), bev=0) for x, t in ((-.09, 'd04030'), (-.03, 'e8c050'), (.03, '3f8fc4'), (.09, 'e8e0d0'))]
    elif c == 'vik': body(m, sk, (K.CLOTH, 'd8d0c0', 0), skirt=(.54, K.CLOTH, 'd8d0c0', 0, .06), over=(.5, K.CLOTH, 1., 1)); face(m, sk, 'd0c8bc', beard=('dcd4c8', 1.35), must='dcd4c8', style='long'); cape(m, K.HAIR, '7a6a5a', 0, .55, fur='8a7a68'); weapon(m, 'staff')
    elif c == 'biz': body(m, sk, (K.CLOTH, '2c2a30', 0), skirt=(.54, K.CLOTH, '2c2a30', 0, .05), over=(.5, K.CLOTH, 1., 1), belt=('d8a040', K.GOLD)); face(m, sk, 'a09890', beard=('b0a8a0', 1.3), must='b0a8a0'); hat(m, 'veil', '222026'); weapon(m, 'crozier'); m.box(.02, .1, .012, 0, .74, .118, K.GOLD, bone=(CHEST, CHEST, 1), bev=0); m.box(.06, .02, .012, 0, .8, .118, K.GOLD, bone=(CHEST, CHEST, 1), bev=0)
    elif c == 'ing': body(m, sk, (K.CLOTH, 1.05, 0), skirt=(.54, K.CLOTH, 1.05, 0, .06), over=(.46, K.CLOTH, 1., 1), belt=('d8a040', K.GOLD)); face(m, sk, 'c8beb0'); hat(m, 'mitre'); weapon(m, 'crozier')
    elif c == 'jap': body(m, sk, (K.CLOTH, 'f0c060', 0), skirt=(.52, K.CLOTH, 'f0c060', 0, .03), over=(.4, K.CLOTH, 1., 1), belt=('6a4022', K.CLOTH)); face(m, sk, None, brow=True); m.loft([(0, .93, .02, .15, .12), (0, .91, .025, .155, .125)], 12, K.LEATHER, '4a2a1a', cap=False); weapon(m, 'staff')
def drum(m):
    with m.on(FORE_L), m.at(.25, .6, .05, pi / 2, pi / 2): m.lathe([(.17, 0), (.17, .05)], 14, K.BEAM, 'b04a2c'); m.lathe([(.165, .045), (0, .05)], 14, K.FELT, 1.05); m.lathe([(.09, .051), (.07, .052)], 14, K.CLOTH, 'c03020')
def uniq(m, c, n):
    sk, hr = SK[c], HR[c]; CH = (K.CHAIN, 1.1, 0); LM = (K.LAMELLAR, 1., 0); m.civ = c
    if c == 'osm': body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'e8dcc0', 0), boots='d8a83c', skirt=(.44, K.CLOTH, 1., 1, .05), belt=('f4e8d0', K.CLOTH), brace=(K.LEATHER, .8)); m.loft([(0, .9, .01, .168, .114, CHEST), (0, .7, .008, .13, .107, CHEST)], 14, K.RUMI, 1.2, team=1, arc=(.04, .1) if False else (-.05, .05), cap=False); face(m, sk, hr, must=hr); hat(m, 'bork'); weapon(m, 'musket'); m.rod((.13, .68, .02), (.15, .5, -.2), .016, K.GOLD, .9, .01, 6, bone=(HIPS, HIPS, 1))
    elif c == 'gok' and n == 1: rider(m, c, 1, 'bow', coat=('c89058', '3a2418'))
    elif c == 'gok':
        rider_wolf(m)
    elif c == 'vik' and n == 1: body(m, sk, bare=True, sleeve=(K.SKIN, sk, 0), pants=(K.CLOTH, 1., 1), fat=1.14, skirt=(.18, K.HAIR, '6a4a34', 0), brace=(K.LEATHER, .8), belt=('5a3420', K.LEATHER)); face(m, sk, 'c86a2c', beard=('c86a2c', 1.35), must='c86a2c', style='long'); hat(m, 'bear', '6a4a34'); cape(m, K.HAIR, '6a4a34', 0, .5, fur='7a5840'); weapon(m, 'axe'); weapon(m, 'axe', 'L'); [m.box(.02, .09, .01, x, .84, .105, K.CLOTH, 1., team=1, bone=(CHEST, CHEST, 1), bev=0) for x in (-.06, .06)]
    elif c == 'vik': body(m, sk, (K.LEATHER, 1.1, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, '7a6a58', 0), skirt=(.2, K.CLOTH, 1., 1), fat=1.05, brace=(K.LEATHER, .8), pad=(K.HAIR, '7a5a40', .09)); face(m, sk, 'd8a850', beard=('d8a850', 1.1), must='d8a850', style='braid'); weapon(m, 'taxe'); shield(m, 'viking'); [axeback(m, x) for x in (-.05, .05)]
    elif c == 'biz' and n == 1: rider(m, c, 2, 'lance', bard=(K.LAMELLAR, 1.05, 0), coat=('5a3a28', '1c1410'))
    elif c == 'biz': body(m, sk, LM, sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'c8b494', 0), skirt=(.3, K.LEATHER, .9, 0), pad=(K.GOLD, .95, .086), brace=(K.LEATHER, .8), gloves=(K.LEATHER, .7)); face(m, sk, hr, beard=(hr, .75)); hat(m, 'crest', 1.05); weapon(m, 'siphon'); tank(m)
    elif c == 'ing' and n == 1: body(m, sk, (K.LEATHER, 1., 0), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, '6a6a48', 0), boots='4a3020', skirt=(.2, K.CLOTH, 1., 1), brace=(K.LEATHER, .7)); hat(m, 'hood', 1., team=1); weapon(m, 'longbow', 'L'); quiver(m)
    elif c == 'ing': rider(m, c, 2, 'lance', bard=(K.CLOTH, 1., 1), great=True)
    elif c == 'jap' and n == 1: body(m, sk, (K.LAMELLAR, 1., 1), sleeve=(K.CLOTH, '2c2c36', 0), pants=(K.CLOTH, 'e8dcc0', 0), boots='2c2420', skirt=(.26, K.LAMELLAR, 1., 1, .08), pad=(K.LAMELLAR, 1., .11, 1), brace=(K.LAMELLAR, .6), belt=('e0b040', K.CLOTH)); face(m, sk, hr, must=hr); hat(m, 'kabuto', .55); weapon(m, 'katana'); m.rod((.13, .66, .1), (.17, .56, -.38), .018, K.LEATHER, '2a1a1a', .014, 6, bone=(HIPS, HIPS, 1))
    elif c == 'jap': body(m, sk, (K.CLOTH, '2c2c38', 0), pants=(K.CLOTH, '2c2c38', 0), boots='1c1a20', skirt=(.12, K.CLOTH, '2c2c38', 0), brace=(K.CLOTH, .5), belt=(1., K.CLOTH, 1), gloves=(K.CLOTH, '2c2c38')); hat(m, 'ninja', '2c2c38'); weapon(m, 'knife'); weapon(m, 'knife', 'L'); m.rod((-.14, .98, -.13), (.13, .62, -.13), .018, K.LEATHER, '1a1418', seg=6, bone=(CHEST, CHEST, 1)); m.rod((-.2, 1.06, -.13), (-.14, .98, -.13), .016, K.CLOTH, 1., seg=6, team=1, bone=(CHEST, CHEST, 1))
PLATE = (K.STEEL, 1.05, 0)
def feather(m, a, b, w, i=0):
    a, b = np.array(a), np.array(b); t = ('4a3226', 'e8dcc8')[i % 2]; m.loft([(*a, w * .35, .006), (*(a * .55 + b * .45), w, .008), (*(a * .15 + b * .85), w * .8, .007), (*b, w * .12, .004)], 6, K.CLOTH, t)
def wings(m):
    """Delilerin sırtındaki kartal kanatları"""
    with m.on(CHEST):
        for X in (-1, 1): m.rod((X * .05, .78, -.13), (X * .15, 1.2, -.22), .014, K.BEAM, '8a5a34', seg=5); [feather(m, (X * (.06 + i * .018), .82 + i * .075, -.14 - i * .016), (X * (.25 + i * .012), 1.06 + i * .1, -.26 - i * .012), .036, i) for i in range(6 if m.q > .6 else 4)]
def tug(m, x=0, h=1.05, wolf=True):
    """sırtta taşınan at kuyruklu tuğ"""
    with m.on(CHEST): m.rod((x, .7, -.14), (x, .7 + h, -.2), .013, K.BEAM, .7, seg=5); m.ball(.035, x, .72 + h, -.2, 7, 5, K.GOLD, 1.1); m.loft([(x, .68 + h, -.2, .03, .03), (x, .58 + h, -.215, .055, .055), (x, .4 + h, -.22, .05, .05), (x, .28 + h, -.22, .012, .012)], 8, K.HAIR, '2a201c'); [m.swaygrid(lambda u, v: np.stack([x + .01 + u * .34, .64 + h - v * .26 * (1 - u * .35), -.2 - .03 * np.sin(u * 4)], 1), 4, 2, K.CLOTH, sg, team=1) for sg in (-1, 1)]
def elite(m, c, n):
    """u3 ve u4: ikinci seçkin çift"""
    sk, hr = SK[c], HR[c]; CH = (K.CHAIN, 1.1, 0); LM = (K.LAMELLAR, 1., 0); m.civ = c; S = lambda x: (K.CLOTH, x, 0)
    if c == 'osm' and n == 3:
        horse(m, '7a4c30', '1c1410', blanket=True)
        with m.at(0, SEAT, 0): body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.CLOTH, 1., 1), pants=S('c8b088'), boots='c8963c', skirt=(.2, K.HAIR, 'c89048', 0), belt=('f0e0b0', K.CLOTH), brace=(K.LEATHER, .9), pad=(K.HAIR, 'c89048', .09)); face(m, sk, hr, must=hr); hat(m, 'deli'); cape(m, K.HAIR, 'c89048', 0, .42, fur='b07a38'); wings(m); weapon(m, 'lance'); shield(m, 'winged')
    elif c == 'osm': body(m, sk, (K.CLOTH, 'b83028', 0), sleeve=(K.CLOTH, 'b83028', 0), pants=S('3a5a8a'), boots='5a3a24', skirt=(.3, K.CLOTH, 'b83028', 0, .05), over=(.24, K.CLOTH, 1., 1), belt=('f0e0b0', K.CLOTH), brace=(K.LEATHER, .8)); face(m, sk, hr, must=hr); hat(m, 'humbara'); weapon(m, 'gren'); _bag(m); [m.ball(.05, x, .6, .135, 7, 5, K.STEEL, .5, bone=(HIPS, HIPS, 1)) for x in (.09, -.1)]
    elif c == 'gok' and n == 3:
        horse(m, 'caa06a', '2a1c14')
        with m.at(0, SEAT, 0): body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, 1., 0), boots='6a3a22', skirt=(.2, K.LEATHER, 1.1, 0), belt=('b8862c', K.LEATHER), pad=(K.HAIR, 'a08060', .08), brace=(K.LEATHER, .9)); face(m, sk, hr, must=hr, style='braid'); hat(m, 'furcap', '7a5a40'); weapon(m, 'ukruk'); [m.lathe_ for _ in ()]; _coil(m)
    elif c == 'gok': body(m, sk, (K.LAMELLAR, .85, 0), sleeve=(K.CLOTH, 1., 1), pants=S('6a5a48'), boots='4a2c1c', skirt=(.4, K.LEATHER, '7a4a2a', 0, .03), belt=('b8862c', K.LEATHER), brace=(K.STEEL, .8), gloves=(K.LEATHER, .8), fat=1.1); m.loft([(0, .9, .012, .172, .118), (0, .7, .01, .136, .11), (0, .62, .004, .15, .124)], 14, K.LEATHER, '7a4a2a', arc=(-.14, .14), cap=False, bone=(CHEST, HIPS, .8)) if False else None; face(m, sk, hr, must=hr, beard=(hr, 1.05), style='braid'); m.on; _band(m, 'b8862c'); weapon(m, 'maul'); _hammer(m)
    elif c == 'vik' and n == 3: body(m, sk, CH, sleeve=CH, pants=S('5a5048'), boots='4a3020', skirt=(.34, K.CHAIN, 1.05, 0), fat=1.1, pad=(K.HAIR, '3a2e28', .1), brace=(K.GOLD, .8), belt=('6a4022', K.LEATHER)); face(m, sk, 'a86a34', beard=('a86a34', 1.3), must='a86a34', style='long'); hat(m, 'plumed', .9); cape(m, L=.52, fur='3a2e28'); weapon(m, 'daneaxe')
    elif c == 'vik': body(m, sk, (K.LEATHER, 1., 0), sleeve=(K.CLOTH, 1., 1), pants=S('6a5a50'), boots='5a3a22', skirt=(.26, K.CLOTH, 1., 1, .06), fem=True, pad=(K.HAIR, '8a6a50', .078), brace=(K.LEATHER, .8), belt=('8a5a2a', K.LEATHER)); face(m, sk, 'd8a04c', fem=True, style='braid'); _band(m, 'd8b060'); weapon(m, 'spear'); shield(m, 'viking'); cape(m, K.HAIR, '7a5a44', 0, .34, fur='8a6a50')
    elif c == 'biz' and n == 3: body(m, sk, (K.LAMELLAR, (1.25, 1.0, .55), 0), sleeve=CH, pants=S('7a2a2a'), boots='4a2a1c', skirt=(.34, K.CLOTH, 1., 1), fat=1.12, pad=(K.GOLD, 1., .095), brace=(K.GOLD, .9), belt=('d8a030', K.GOLD)); face(m, 'f0c0a0', 'c07a34', beard=('c07a34', 1.3), must='c07a34', style='long'); hat(m, 'plumed', 1.05); cape(m, L=.56, fur='6a4a34'); weapon(m, 'daneaxe')
    elif c == 'biz': body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.CLOTH, 'efe4d0', 0), pants=S('8a7a5a'), boots='7a3a24', skirt=(.24, K.CLOTH, 1., 1), pad=(K.LEATHER, 1., .078), brace=(K.LEATHER, .9), belt=('8a5a2a', K.LEATHER)); face(m, sk, hr, beard=(hr, .7), must=hr); hat(m, 'cap', 'c8a878'); weapon(m, 'jav'); shield(m, 'round'); _javs(m)
    elif c == 'ing' and n == 3: body(m, sk, (K.CLOTH, 1., 1), sleeve=CH, pants=S('7a6a54'), boots='4a3020', skirt=(.24, K.CLOTH, 1., 1), pad=(K.STEEL, 1.05, .09), brace=(K.STEEL, 1.), belt=('6a4022', K.LEATHER)); hat(m, 'coif'); hat(m, 'kettle'); m.box(.2, .3, .02, 0, .66, .112, K.LEATHER, 1.05, bone=(CHEST, CHEST, 1), bev=.01) if False else None; weapon(m, 'bill')
    elif c == 'ing': body(m, sk, (K.CHAIN, 1.05, 0), sleeve=S('b89a70'), pants=S('6a5a44'), boots='4a3020', skirt=(.26, K.CLOTH, 1., 1), over=(.22, K.CLOTH, 1., 1), brace=(K.LEATHER, .9), belt=('6a4022', K.LEATHER)); hat(m, 'coif'); hat(m, 'kettle', .95); weapon(m, 'xbow'); _pavise(m)
    elif c == 'jap' and n == 3: body(m, sk, (K.LAMELLAR, .55, 0), sleeve=(K.CLOTH, 1., 1), pants=S('3a3a48'), boots='c8a860', skirt=(.2, K.LAMELLAR, .55, 0, .06), brace=(K.CLOTH, '3a3a48'), belt=('e8dcc0', K.CLOTH)); m.box(.09, .1, .012, 0, .78, .112, K.GOLD, 1., bone=(CHEST, CHEST, 1), bev=.01); face(m, sk, hr); hat(m, 'jingasa', '2c2a2e'); weapon(m, 'musket'); [m.ball(.022, x, .68, .125, 6, 5, K.BEAM, 'c8904c', sy=1.5, bone=(HIPS, HIPS, 1)) for x in (-.09, -.04, .05, .1)]; m.ball(.05, .15, .62, .03, 7, 5, K.LEATHER, '3a2018', bone=(HIPS, HIPS, 1))
    else: body(m, sk, (K.LAMELLAR, .5, 0), sleeve=S(1.06), pants=S(1.02), boots='c8a860', skirt=(.4, K.CLOTH, 1.06, 0, .05), over=(.36, K.CLOTH, 1., 1), belt=('e0c060', K.CLOTH), brace=(K.LAMELLAR, .5), fat=1.06); hat(m, 'kato'); weapon(m, 'naginata'); [m.ball(.021, math.sin(a) * .135, .9 - .1 * math.cos(a) ** 2 * (math.cos(a) > 0), math.cos(a) * .1 + .03, 6, 4, K.BEAM, '5a2a18', bone=(CHEST, CHEST, 1)) for a in np.linspace(0, 2 * pi, 15)[:-1]]
def _bag(m): m.rod((-.15, .95, .06), (.14, .68, .1), .014, K.LEATHER, .8, seg=5, bone=(CHEST, CHEST, 1)); m.box(.13, .13, .06, .17, .54, .02, K.LEATHER, '7a4a2a', bone=(HIPS, HIPS, 1), bev=.02)
def _coil(m):
    with m.on(HIPS), m.at(.17, .6, .04, pi / 2): a = np.linspace(0, 2 * pi, 11); [m.rod((math.cos(u) * r, math.sin(u) * r, k * .015), (math.cos(v) * r, math.sin(v) * r, k * .015), .011, K.HAY, 1.1, seg=4) for k, r in enumerate((.09, .1)) for u, v in zip(a, a[1:])]
def _band(m, t):
    with m.on(HEAD), m.at(0, 1.145, .006, sc=1.12): m.lathe([(.119, .045), (.124, .058), (.118, .072)], 14, K.GOLD, col(t) * 1.5)
def _hammer(m):
    with m.on(HIPS), m.at(.15, .42, .03): m.rod((0, 0, 0), (0, .24, 0), .012, K.BEAM, '8a6038', seg=5); m.box(.05, .05, .11, 0, .2, 0, K.STEEL, .8, bev=.008)
def _javs(m):
    with m.on(CHEST), m.at(.04, .62, -.135, 0, 0, .3): m.cyl(.045, .24, seg=7, mat=K.LEATHER, tint='8a5a34', cap=False); [m.rod((x, .1, z), (x, .56, z), .009, K.BEAM, 1.3, seg=4) for x, z in ((-.02, 0), (.02, .012), (0, -.018))]; [m.rod((x, .56, z), (x, .66, z), .017, K.STEEL, 1.1, .002, 4) for x, z in ((-.02, 0), (.02, .012), (0, -.018))]
def _pavise(m):
    with m.on(CHEST), m.at(0, .68, -.155, pi): p = [(-.17, .27), (0, .3), (.17, .27), (.17, -.3), (0, -.33), (-.17, -.3)]; m.plate(p, .025, K.PLANK, 1.1, side=K.STEEL, team=1, back=True); m.ribbon(p + p[:1], [(x * 1.07, y * 1.05) for x, y in p + p[:1]], .034, K.STEEL, .9); m.box(.05, .52, .014, 0, -.27, .024, K.GOLD, 1., bev=0); m.box(.28, .05, .014, 0, .06, .024, K.GOLD, 1., bev=0)
def rider_wolf(m):
    c = 'gok'; sk, hr = SK[c], HR[c]; horse(m, '5a5452', '22201f', barding=(K.LAMELLAR, .95, 0), armor=True)
    with m.at(0, SEAT, 0): body(m, sk, (K.LAMELLAR, 1.05, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), boots='5a3020', skirt=(.2, K.LAMELLAR, 1., 0), pad=(K.HAIR, 'b0a898', .1), brace=(K.STEEL, 1.), belt=('d8a030', K.GOLD)); face(m, sk, hr, must=hr, style='braid'); hat(m, 'wolf', 'b8b0a4'); cape(m, K.HAIR, 'b0a898', 0, .45, fur='c8c0b4'); weapon(m, 'lance'); shield(m, 'round')
def axeback(m, x):
    with m.on(CHEST), m.at(x, .62, -.13, 0, 0, x * 5): m.rod((0, 0, 0), (0, .36, 0), .013, K.BEAM, '8a6038', seg=5); m.box(.1, .09, .014, .03, .28, 0, K.STEEL, 1.1, bev=0)
def tank(m):
    with m.on(CHEST), m.at(0, .66, -.17): m.cyl(.095, .3, seg=12, mat=K.GOLD, tint=.85); [m.lathe([(.097, y), (.104, y + .015), (.097, y + .03)], 12, K.STEEL, .7) for y in (.03, .2)]; m.dome(.09, .05, 0, .3, 0, 10, 3, K.GOLD, .85); m.rod((-.05, .3, 0), (-.16, .2, .1), .018, K.LEATHER, .8, seg=5)
def hero2(m, c, n):
    """her medeniyetin ikinci ve üçüncü komutanı"""
    sk, hr = SK[c], HR[c]; CH = (K.CHAIN, 1.15, 0); m.civ = c; S = lambda x: (K.CLOTH, x, 0); GL = (K.LAMELLAR, (1.35, 1.08, .55), 0); mounted = lambda: m.at(0, SEAT, 0)
    if c == 'osm' and n == 2:
        horse(m, '6a3a24', '1a100c', barding=(K.RUMI, (1.25, 1.05, .6), 0), armor=False)
        with mounted(): body(m, sk, (K.RUMI, (.5, .85, .62), 0), sleeve=(K.RUMI, (.5, .85, .62), 0), pants=S('e8dcc0'), boots='d8a83c', skirt=(.24, K.RUMI, (.5, .85, .62), 0), belt=('e8b040', K.GOLD), pad=(K.HAIR, 'ece4d8', .095)); face(m, sk, '4a3024', beard=('4a3024', 1.3), must='4a3024'); hat(m, 'yusufi'); cape(m, L=.52, fur='f4eee4'); weapon(m, 'kilic'); shield(m, 'kalkan')
    elif c == 'osm':
        horse(m, '2a2220', '0e0a08', barding=(K.CLOTH, 1., 1), armor=True)
        with mounted(): body(m, sk, (K.CHAIN, 1.1, 0), sleeve=(K.CLOTH, 'a8241e', 0), pants=S('e8dcc0'), boots='c89030', skirt=(.24, K.RUMI, (1.1, .35, .3), 0), belt=('e8b040', K.GOLD), pad=(K.STEEL, 1.1, .09), brace=(K.GOLD, 1.)); m.ball(.09, 0, .82, .055, 10, 7, K.GOLD, 1.05, sz=.72, bone=(CHEST, CHEST, 1)); face(m, sk, '2a1a14', must='2a1a14'); _mustache(m, '2a1a14'); hat(m, 'selimi'); cape(m, K.HAIR, 'c89048', 0, .46, fur='b07a38'); weapon(m, 'mace', tint='g'); shield(m, 'kalkan')
    elif c == 'gok' and n == 1:
        horse(m, 'b88a58', '2a1c14', barding=(K.FELT, 1., 1), armor=False)
        with mounted(): body(m, sk, (K.LAMELLAR, .9, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), boots='6a3018', skirt=(.24, K.LAMELLAR, .9, 0), pad=(K.HAIR, '4a382e', .105), brace=(K.GOLD, .9), belt=('d8a030', K.GOLD)); face(m, sk, '6a5e54', must='6a5e54', beard=('6a5e54', 1.05), style='braid'); hat(m, 'kagan'); cape(m, L=.5, fur='4a382e'); tug(m, .1); weapon(m, 'kilic'); shield(m, 'round')
    elif c == 'gok':
        horse(m, '9a948c', '4a4642', blanket=True)
        with mounted(): body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), boots='5a3020', skirt=(.24, K.CLOTH, 1., 1), over=(.24, K.RUMI, (1.2, 1.0, .6), 0), belt=('d8a030', K.GOLD), pad=(K.HAIR, 'e0d8cc', .09), brace=(K.LEATHER, .9)); face(m, sk, 'dcd6cc', must='e4ded4', beard=('e4ded4', 1.35), style='braid'); hat(m, 'furcap', 'e0d8cc'); weapon(m, 'bow', 'L'); quiver(m); cape(m, L=.42, fur='e0d8cc')
    elif c == 'vik' and n == 2: body(m, sk, CH, sleeve=CH, pants=(K.LEATHER, .8, 0), boots='4a3020', skirt=(.28, K.CLOTH, 1., 1), fat=1.12, pad=(K.STEEL, 1.1, .1), brace=(K.STEEL, 1.1), belt=('d8a030', K.GOLD)); m.loft([(0, .92, .006, .172, .12), (0, .82, .012, .182, .13), (0, .72, .008, .15, .118)], 14, K.STEEL, 1.15, bone=(CHEST, CHEST, 1), cap=False); [m.box(.2, .02, .014, 0, y, .128, K.GOLD, 1., bone=(CHEST, CHEST, 1), bev=0) for y in (.77, .87)]; face(m, sk, 'e0b860', beard=('e0b860', 1.05), must='e0b860', style='braid'); _band(m, 'e8b040'); cape(m, K.HAIR, '5a4636', 0, .58, fur='6a5442'); weapon(m, 'sword'); shield(m, 'viking')
    elif c == 'vik': body(m, sk, (K.LAMELLAR, 1.05, 0), sleeve=CH, pants=S('3a4a6a'), boots='4a3020', skirt=(.34, K.CLOTH, '2a4a8a', 0, .06), fat=1.15, pad=(K.GOLD, 1., .1), brace=(K.GOLD, .9), belt=('d8a030', K.GOLD)); face(m, sk, 'c88a3c', beard=('c88a3c', 1.2), must='c88a3c', style='long'); hat(m, 'plumed', 1.1); cape(m, L=.62, tint=1., fur='d8d0c4'); weapon(m, 'daneaxe'); _raven(m)
    elif c == 'biz' and n == 2:
        horse(m, 'e8e0d4', 'b8b0a4', barding=(K.LAMELLAR, (1.25, 1.0, .5), 0), armor=True)
        with mounted(): body(m, sk, GL, sleeve=(K.CLOTH, 1., 1), pants=S((.5, .16, .4)), boots='b02a22', skirt=(.24, K.LAMELLAR, (1.35, 1.08, .55), 0), pad=(K.GOLD, 1.08, .092), brace=(K.GOLD, 1.), belt=('e8b040', K.GOLD)); face(m, sk, '8a7868', beard=('8a7868', .8), must='8a7868'); hat(m, 'stemma'); cape(m, L=.54, tint=(.52, .14, .42), team=0, fur=None); weapon(m, 'lance'); shield(m, 'round')
    elif c == 'biz': body(m, sk, PLATE, sleeve=PLATE, pants=PLATE, boots='b02a22', skirt=(.34, K.CLOTH, (.56, .14, .4), 0), pad=(K.GOLD, 1.05, .094), brace=(K.GOLD, 1.), belt=('e8b040', K.GOLD), fat=1.02); m.box(.05, .2, .014, 0, .74, .112, K.GOLD, 1.1, bone=(CHEST, CHEST, 1), bev=0); m.box(.15, .04, .014, 0, .85, .11, K.GOLD, 1.1, bone=(CHEST, CHEST, 1), bev=0); face(m, sk, '2a1e18', beard=('2a1e18', 1.25), must='2a1e18', style='long'); hat(m, 'stemma'); cape(m, L=.66, tint=(.56, .14, .4), team=0, fur='e8dcc8'); weapon(m, 'sword'); shield(m, 'heater')
    elif c == 'ing' and n == 2: body(m, sk, (K.CLOTH, 1., 1), sleeve=PLATE, pants=PLATE, boots='8a8a92', skirt=(.26, K.CLOTH, 1., 1), pad=(K.STEEL, 1.15, .095), brace=(K.STEEL, 1.15), belt=('e8b040', K.GOLD)); [m.box(.09, .09, .012, x, y, .114 - abs(x) * .1, K.CLOTH, '2a4a9a', bone=(CHEST, CHEST, 1), bev=0) for x, y in ((-.05, .82), (.05, .72))]; [m.ball(.013, x + d, y + .045 + e, .124 - abs(x) * .1, 5, 4, K.GOLD, 1.2, sz=.5, bone=(CHEST, CHEST, 1)) for x, y in ((-.05, .82), (.05, .72)) for d, e in ((-.022, .015), (.022, .015), (0, -.02))]; face(m, sk, '6a4426'); hat(m, 'bascinet', 1.1); cape(m, L=.6, fur='f0e8dc'); weapon(m, 'lsword')
    elif c == 'ing':
        horse(m, '1e1a1a', '0c0a0a', barding=(K.CLOTH, '1c1a20', 0), armor=True)
        with mounted(): body(m, sk, (K.STEEL, .32, 0), sleeve=(K.STEEL, .32, 0), pants=(K.STEEL, .32, 0), boots='2a282c', skirt=(.24, K.CLOTH, 1., 1), pad=(K.STEEL, .36, .095), brace=(K.GOLD, .95), belt=('e8b040', K.GOLD)); [m.loft([(x, .72, .115, .012, .006), (x * 1.5, .8, .118, .022, .007), (x * 1.6, .86, .118, .012, .006)], 6, K.CLOTH, 1.15, bone=(CHEST, CHEST, 1)) for x in (-.045, 0, .045)]; face(m, sk, hr); hat(m, 'princehelm'); cape(m, L=.52, tint=1.); weapon(m, 'lance'); shield(m, 'heater')
    elif c == 'jap' and n == 2:
        RD = (1.2, .32, .24); horse(m, '1e1814', '0c0a08', barding=(K.LAMELLAR, RD, 0), armor=True)
        with mounted(): body(m, sk, (K.LAMELLAR, RD, 0), sleeve=S('e8dcc0'), pants=S('2c2a34'), boots='2a1c18', skirt=(.22, K.LAMELLAR, RD, 0, .06), pad=(K.LAMELLAR, RD, .12), brace=(K.GOLD, .9), belt=('e0b040', K.GOLD), fat=1.08); face(m, sk, '2a201c', must='2a201c', beard=('2a201c', .8)); hat(m, 'shaguma'); weapon(m, 'katana'); weapon(m, 'fan', 'L'); cape(m, L=.46); sashimono(m)
    else: GD = (1.38, 1.08, .52); body(m, sk, (K.LAMELLAR, GD, 0), sleeve=(K.CLOTH, 1., 1), pants=S('4a3a2a'), boots='2a1c18', skirt=(.3, K.LAMELLAR, GD, 0, .09), pad=(K.LAMELLAR, GD, .12), brace=(K.GOLD, .95), belt=('7a1c1c', K.CLOTH), fat=1.2); face(m, sk, '3a302a', must='3a302a', beard=('3a302a', .75)); hat(m, 'shida'); cape(m, L=.6, tint=1.); weapon(m, 'katana'); m.rod((.14, .66, .1), (.18, .56, -.38), .018, K.LEATHER, '1a1614', .014, 6, bone=(HIPS, HIPS, 1))
def _mustache(m, t):
    with m.on(HEAD), m.at(0, 1.145, .012, sc=1.12): [(m.rod((X * .02, -.042, .112), (X * .07, -.05, .1), .014, K.HAIR, t, .01, 6), m.rod((X * .07, -.05, .1), (X * .115, -.018, .075), .01, K.HAIR, t, .002, 6)) for X in (-1, 1)]
def _raven(m):
    with m.on(CHEST): m.rod((.1, .7, -.14), (.1, 1.72, -.18), .013, K.BEAM, .8, seg=5); m.ball(.03, .1, 1.74, -.18, 6, 5, K.GOLD, 1.1); [m.swaygrid(lambda u, v: np.stack([.11 + u * .4, 1.68 - v * .36 * np.cos(u * 1.35), -.18 - .03 * np.sin(u * 4)], 1), 5, 3, K.CLOTH, sg, tint=1.08) for sg in (-1, 1)]; [m.box(.13 - i * .03, .035, .012, .2 + i * .015, 1.5 + i * .035, -.19, K.FLAT, '1a1618', bev=0) for i in range(3)]
def hero(m, c):
    sk, hr = SK[c], HR[c]; CH = (K.CHAIN, 1.15, 0); LM = (K.LAMELLAR, 1.1, 0); m.civ = c
    if c in ('osm', 'gok', 'ing'):
        horse(m, *dict(osm=('f0ece4', 'd0c8bc'), gok=('f0e8dc', '3a2a20'), ing=('2c2422', '14100e'))[c], barding=dict(osm=(K.RUMI, 1.1, 1), gok=(K.LAMELLAR, (1.3, 1.05, .55), 0), ing=(K.CLOTH, 1., 1))[c], armor=True)
        with m.at(0, SEAT, 0):
            if c == 'osm': body(m, sk, (K.RUMI, 1.1, 1), sleeve=(K.RUMI, 1.1, 1), pants=(K.CLOTH, 'e8dcc0', 0), boots='d8a83c', skirt=(.22, K.RUMI, 1.1, 1), belt=('e8b040', K.GOLD), pad=(K.HAIR, 'd8ccb8', .09)); face(m, sk, '5a3424', beard=('5a3424', 1.05), must='5a3424'); hat(m, 'kavuk'); cape(m, L=.5, fur='e8e0d0', tint=1.); weapon(m, 'kilic'); shield(m, 'kalkan')
            elif c == 'gok': body(m, sk, (K.LAMELLAR, (1.35, 1.08, .55), 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), boots='8a3a22', skirt=(.22, K.LAMELLAR, (1.35, 1.08, .55), 0), pad=(K.GOLD, 1., .095), brace=(K.GOLD, 1.), belt=('d8a030', K.GOLD)); face(m, sk, hr, must=hr, beard=(hr, .8), style='braid'); hat(m, 'lamhelm', (1.35, 1.08, .55)); cape(m, L=.5, fur='c8c0b4', tint=(.3, .6, .95), team=0); weapon(m, 'kilic'); shield(m, 'round')
            else: body(m, sk, (K.CLOTH, 1., 1), sleeve=CH, pants=CH, boots='7a7a80', skirt=(.24, K.CLOTH, 1., 1), pad=(K.STEEL, 1.1, .092), brace=(K.STEEL, 1.1), belt=('e8b040', K.GOLD)); m.box(.05, .22, .012, 0, .72, .112, K.GOLD, bone=(CHEST, CHEST, 1), bev=0); face(m, sk, 'c0803c', beard=('c0803c', .95), must='c0803c'); hat(m, 'coif_'); hat(m, 'crown'); cape(m, L=.52, fur='f0e8dc'); weapon(m, 'sword'); shield(m, 'heater')
    elif c == 'vik': body(m, sk, CH, sleeve=CH, pants=(K.LEATHER, .8, 0), boots='4a3020', skirt=(.3, K.CHAIN, 1.1, 0), fat=1.12, pad=(K.HAIR, '4a3a30', .11), brace=(K.GOLD, .9), belt=('d8a030', K.GOLD)); face(m, sk, 'b87434', beard=('b87434', 1.4), must='b87434', style='braid'); cape(m, L=.6, fur='5a4636'); weapon(m, 'daneaxe')
    elif c == 'biz': body(m, sk, (K.GOLD, 1., 0), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, 'efe4d0', 0), boots='8a2a24', skirt=(.32, K.LAMELLAR, (1.35, 1.08, .55), 0), pad=(K.GOLD, 1.05, .092), brace=(K.GOLD, 1.), fat=1.04); face(m, sk, hr, beard=(hr, .85), must=hr); hat(m, 'crest', 1.1); cape(m, L=.64); weapon(m, 'sword'); shield(m, 'kite')
    elif c == 'jap': body(m, sk, (K.LAMELLAR, .55, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.CLOTH, '2a2a34', 0), boots='1c1618', skirt=(.3, K.LAMELLAR, .55, 0, .09), pad=(K.LAMELLAR, .55, .12), brace=(K.GOLD, .9), belt=('e0b040', K.GOLD), fat=1.04); face(m, sk, hr, must=hr, beard=(hr, .6)); hat(m, 'kabuto', .4); cape(m, L=.64); weapon(m, 'katana'); m.rod((.13, .66, .1), (.17, .56, -.38), .018, K.LEATHER, '7a1c1c', .014, 6, bone=(HIPS, HIPS, 1))
import siege
ANIMAL = dict(sheep=.62, deer=.86)
def animal(m, kind):
    if kind == 'sheep':
        w = 'f2ead8'; k = '3a2e28'
        m.ball(.24, 0, .78, -.02, 12, 9, K.FELT, w, sy=.92, sz=1.55, noise=.16, seed=4, bone=(HB, HB, 1)); [m.ball(.12, math.sin(a) * .16, .82 + .1 * math.cos(a), z, 8, 6, K.FELT, w, noise=.2, seed=int(a * 7), bone=(HB, HB, 1)) for a in (0, 1.4, -1.4) for z in (-.22, .02, .24)]; m.loft([(0, .9, .36, .09, .1, HB, HN, .4), (0, 1.02, .46, .08, .09, HN), (0, 1.12, .54, .06, .07, HN, HH, .5)], 8, K.FELT, w); m.on
        with m.on(HH): m.loft([(0, 1.17, .52, .06, .07), (0, 1.14, .62, .06, .065), (0, 1.07, .74, .042, .045)], 8, K.HAIR, k); m.ball(.075, 0, 1.2, .52, 8, 6, K.FELT, w); [m.rod((X * .05, 1.18, .54), (X * .15, 1.13, .52), .025, K.HAIR, k, .012, 5) for X in (-1, 1)]; [m.ball(.012, X * .05, 1.15, .65, 5, 4, K.FLAT, 'f0e8d0') for X in (-1, 1)]
        leg = k; r = .75
        m.ball(.06, 0, .84, -.42, 7, 5, K.FELT, w, bone=(HB, TAIL, .5))
    else:
        w = 'b8784a'; leg = 'a06a40'; r = .72; m.loft([(0, .86, -.5, .05, .08, HB), (0, .84, -.42, .11, .14, HB), (0, .82, -.2, .125, .15, HB), (0, .81, .05, .125, .15, HB), (0, .84, .28, .115, .15, HB), (0, .9, .42, .07, .1, HB, HN, .5)], 10, K.HAIR, w); m.loft([(0, .84, .32, .09, .13, HB, HN, .6), (0, 1.0, .46, .06, .08, HN), (0, 1.16, .55, .05, .06, HN), (0, 1.27, .6, .045, .05, HN, HH, .4)], 9, K.HAIR, w); m.loft([(0, .9, -.5, .03, .03, HB, TAIL, .5), (0, .85, -.58, .035, .03, TAIL), (0, .78, -.6, .01, .01, TAIL)], 6, K.HAIR, 1.2)
        with m.on(HH):
            m.loft([(0, 1.28, .56, .045, .05), (0, 1.26, .64, .05, .055), (0, 1.2, .76, .034, .036), (0, 1.17, .82, .026, .028)], 8, K.HAIR, w); m.ball(.024, 0, 1.175, .83, 6, 5, K.FLAT, '1a1210'); [m.cone(.025, .12, X * .055, 1.28, .57, 5, K.HAIR, w) for X in (-1, 1)]; [m.ball(.012, X * .046, 1.255, .68, 5, 4, K.FLAT, '120c0a') for X in (-1, 1)]
            for X in (-1, 1): p = [(X * .03, 1.31, .58), (X * .13, 1.42, .52), (X * .2, 1.56, .5), (X * .17, 1.7, .56)]; [m.rod(a, b, .014, K.BEAM, 1.35, .01, 5) for a, b in zip(p, p[1:])]; m.rod(p[1], (X * .12, 1.54, .62), .01, K.BEAM, 1.35, .003, 5); m.rod(p[2], (X * .29, 1.68, .48), .01, K.BEAM, 1.35, .003, 5)
    for x, zt, zk, a, b, fr in ((-.1, .33, .35, L0, L0b, 1), (.1, .33, .35, L1, L1b, 1), (-.1, -.36, -.42, L2, L2b, 0), (.1, -.36, -.42, L3, L3b, 0)): m.loft([(x * .85, .8, zt, .055, .075, HB, a, .5), (x, .6, zt, .045 * r / .7, .06, a), (x * 1.05, .4, zk, .032, .036, a, b, .5), (x * 1.05, .2, zk, .025, .028, b), (x * 1.05, .06, zk + .01, .028, .032, b), (x * 1.05, 0, zk + .02, .034, .04, b)], 7, K.HAIR, leg)
def model(c, n, q=1.):
    m = M(q); m.civ = c; r = 'human'
    if c == 'com':
        if n in ANIMAL:
            with m.at(sc=1): animal(m, n)
            r = 'quad'
        elif n.startswith('tool_'): weapon(m, n[5:]); 
    elif siege.kind(c, n): siege.build(m, c, n)
    elif n in ('sword1', 'sword2', 'spear1', 'spear2', 'arch1', 'arch2'): infantry(m, c, n[:-1], int(n[-1]))
    elif n == 'cav1': rider(m, c, 1, 'spear' if c in ('biz', 'ing') else {'jap': 'pike'}.get(c, 'kilic' if c in ('osm', 'gok') else 'axe'))
    elif n == 'cav2': rider(m, c, 2, dict(osm='mace', gok='lance', vik='sword', biz='mace', ing='sword', jap='naginata')[c], bard=dict(osm=(K.CLOTH, 1., 1), jap=(K.LAMELLAR, .8, 1)).get(c))
    elif n in ('vilm', 'vilf'): villager(m, c, n == 'vilf')
    elif n == 'priest': priest(m, c)
    elif n in ('u1', 'u2'): uniq(m, c, int(n[1]))
    elif n in ('u3', 'u4'): elite(m, c, int(n[1]))
    elif n in ('hero', 'hero2', 'hero3'):
        k = int(n[4:] or 1)
        if c == 'gok' and k == 2: hero(m, c)
        elif k == 1 and c != 'gok': hero(m, c)
        else: hero2(m, c, k)
    return m
# birlik -> (bekleme, yürüme, saldırı) klipleri
def clips(c, n):
    R = lambda w, a: ('ri_' + w, 'rw_' + w, a, 'rdie'); F = lambda w, a: ('i_' + w, 'w_' + w, a, 'die')
    if siege.kind(c, n): k = siege.CLIP[siege.kind(c, n)]; return (k + '_roll', k + '_roll', k + '_fire', k + '_roll')
    if n in ANIMAL: return ('q_idle', 'q_walk', 'q_idle', 'q_die')
    if n[:4] == 'spea': return F('spear', 'thrust')
    if n[:4] == 'arch': return F('bow', 'shoot')
    if n[:4] == 'swor': return F('two', 'heavy') if c == 'jap' and n == 'sword2' else F('sword', 'slash')
    if n[:3] == 'cav': return R('spear', 'rthrust') if (c, n) in (('biz', 'cav1'), ('ing', 'cav1'), ('jap', 'cav1'), ('gok', 'cav2'), ('jap', 'cav2')) else R('sword', 'rslash')
    if n[:3] == 'vil': return F('tool', 'slash')
    if n == 'priest': return F('staff', 'cast')
    if n[:4] == 'hero':
        k = int(n[4:] or 1); return dict(osm=(R('sword', 'rslash'),) * 3, gok=(R('sword', 'rslash'), R('sword', 'rslash'), R('bow', 'rshoot')), vik=(F('two', 'heavy'), F('sword', 'slash'), F('two', 'heavy')), biz=(F('sword', 'slash'), R('spear', 'rthrust'), F('sword', 'slash')), ing=(R('sword', 'rslash'), F('two', 'heavy'), R('spear', 'rthrust')), jap=(F('two', 'heavy'), R('sword', 'rslash'), F('two', 'heavy')))[c][k - 1]
    if n in ('u3', 'u4'): return dict(osm=(R('spear', 'rthrust'), F('tool', 'throw')), gok=(R('spear', 'rthrust'), F('two', 'heavy')), vik=(F('two', 'heavy'), F('spear', 'thrust')), biz=(F('two', 'heavy'), F('spear', 'throw')), ing=(F('two', 'heavy'), F('gun', 'gun')), jap=(F('gun', 'gun'), F('two', 'heavy')))[c][int(n[1]) - 3]
    return {('osm', 'u1'): F('gun', 'gun'), ('gok', 'u1'): R('bow', 'rshoot'), ('gok', 'u2'): R('spear', 'rthrust'), ('vik', 'u1'): F('dual', 'dual'), ('vik', 'u2'): F('sword', 'throw'), ('biz', 'u1'): R('spear', 'rthrust'), ('biz', 'u2'): F('gun', 'flame'), ('ing', 'u1'): F('bow', 'shoot'), ('ing', 'u2'): R('spear', 'rthrust'), ('jap', 'u1'): F('two', 'heavy'), ('jap', 'u2'): F('dual', 'dual')}.get((c, n)) or F('sword', 'slash')
def make(c, n, clip=0, t=.3, q=1.):
    a, _, b = n.partition('@'); m = model(c, a, q); d = m.bake(); cl = A.allclips(); 
    if b: k, _, f = b.partition('#'); k = clips(c, a)[int(k)] if k.isdigit() else k; F = cl[k][0]; return A.skin(d, F[int(float(f or .4) * (len(F) - 1))])
    F = cl[clips(c, a)[0]][0]; return A.skin(d, F[int(t * len(F))])
UN = ['vilm', 'vilf', 'sword1', 'sword2', 'spear1', 'spear2', 'arch1', 'arch2', 'cav1', 'cav2', 'u1', 'u2', 'u3', 'u4', 'hero', 'hero2', 'hero3', 'priest']
MACHINES = ['ram', 'cat', 'can', 'u2']
