"""Selçuklu, Moğol, Çin (Ming) ve Babür birlikleri, komutanları."""
import units as U_
from units import *
from units import _band, _bag, _javs, _pavise, _mustache
import elephant as EL
import sculpt as C
NEW = ('sel', 'mog', 'cin', 'bab')
SK.update({k: SKN(v) for k, v in dict(sel='e4b48e', mog='dcaa7c', cin='ecc6a0', bab='b8835a').items()})
HR.update(sel='241a14', mog='15110f', cin='141010', bab='17110d')
COAT.update(sel=('8e5a36', '1a120e'), mog=('a88458', '2c1e16'), cin=('6e4a34', '17110e'), bab=('e4dccf', 'b0a698'))
CH = (K.CHAIN, 1.1, 0); LM = (K.LAMELLAR, 1., 0); GLD = (1.35, 1.08, .55); S = lambda x: (K.CLOTH, x, 0); DM = lambda x, t=0: (K.KUMAS, x, t); BR = lambda x, t=0: (K.BRIGAN, x, t)
BAMB = '8fa04a'
# --- giysi ayrıntıları
def trim(m, pts, r=.012, mat=K.GOLD, tint=1.05, bone=CHEST, team=0):
    """gövde önünde kıvrılan şerit: (x, y) noktaları göğüs yüzeyine oturur"""
    def z(x, y): w = .13 - .02 * abs(y - .84) / .2; d = .102 + .012 * math.exp(-((y - .84) / .09) ** 2); return .012 + d * math.sqrt(max(.05, 1 - (x / (w + .035)) ** 2))
    P = [(x, y, z(x, y)) for x, y in pts]; [m.rod(a, b, r, mat, tint, seg=5, team=team, bone=(bone, bone, 1)) for a, b in zip(P, P[1:])] if m.q > .6 else None
def lapel(m, t='c9a24a', mat=K.GOLD, sg=-1): trim(m, [(.03 * sg * -1, .965), (-.01 * sg * -1, .92), (.045 * sg, .87), (.1 * sg, .815), (.13 * sg, .76)], .011, mat, col(t) * 1.2 if mat == K.GOLD else t)
def cross(m, t='f0e6d2'): trim(m, [(-.07, .99), (-.035, .94), (.015, .87), (.07, .8), (.1, .72)], .015, K.CLOTH, t); trim(m, [(.07, .99), (.035, .94), (0, .895)], .015, K.CLOTH, t)
def sash(m, t=1., team=0, mat=K.CLOTH, tail=True):
    m.loft([(0, .642, .004, .15, .121, HIPS), (0, .672, .004, .151, .122, HIPS), (0, .702, .004, .143, .115, HIPS)], 14, mat, t, team=team, cap=False)
    if tail and m.q > .6: n0 = len(m.parts); [m.loft([(x, .67, .125, .022, .012), (x * 1.15, .55, .145, .03, .009), (x * 1.3, .43, .155, .036, .007)], 6, mat, t, team=team) for x in (-.03, .035)]; weights(m, n0, skirtw)
def badge(m, y=.8, s=.085, t='d8b050', tint2='2f6fae'): m.box(s, s, .012, 0, y - s / 2, .118, K.GOLD, col(t) * 1.3, bone=(CHEST, CHEST, 1), bev=.004); m.box(s * .74, s * .74, .014, 0, y - s * .37, .119, K.KUMAS, tint2, bone=(CHEST, CHEST, 1), bev=.003); m.ball(.018, 0, y, .13, 7, 5, K.GOLD, 1.25, sz=.5, bone=(CHEST, CHEST, 1))
def disc(m, y=.82, r=.052, x=0, z=.112): m.ball(r, x, y, z - abs(x) * .28, 12, 6, K.STEEL, 1.25, sz=.32, bone=(CHEST, CHEST, 1)); m.ball(r * .34, x, y, z + r * .26 - abs(x) * .28, 7, 5, K.GOLD, 1.1, sz=.5, bone=(CHEST, CHEST, 1))
def scab(m, t='5a2a1c', curve=.05, g=True):
    P = [(.15, .67, .08), (.17, .6, -.06), (.185, .55, -.2), (.19, .53 + curve, -.33)]; [m.rod(a, b, r, K.LEATHER, t, r2, 6, bone=(HIPS, HIPS, 1)) for a, b, r, r2 in zip(P, P[1:], (.019, .018, .016), (.018, .016, .012))]; g and [m.rod(tuple(np.array(P[i]) * .92 + np.array(P[i + 1]) * .08), tuple(np.array(P[i]) * .8 + np.array(P[i + 1]) * .2), .023, K.GOLD, 1., seg=7, bone=(HIPS, HIPS, 1)) for i in (0, 1, 2)]
def eagle(m, k=1.):
    """yumrukta duran altın kartal"""
    b = '5a3a22'; m.loft([(0, -.02, -.02, .03, .03), (0, .05, -.01, .062, .058), (0, .13, .005, .056, .052), (0, .185, .015, .036, .036), (0, .2, .02, .02, .02)], 9, K.HAIR, b); m.ball(.042, 0, .215, .028, 9, 7, K.HAIR, 'b8823c'); m.cone(.014, .04, 0, .205, .066, 5, K.GOLD, 1.) if False else m.rod((0, .212, .06), (0, .198, .1), .013, K.GOLD, 1., .003, 5); [m.ball(.007, X * .03, .225, .05, 5, 4, K.FLAT, '100a08') for X in (-1, 1)]
    for X in (-1, 1): m.loft([(X * .05, .16, -.0, .014, .035), (X * .068, .08, -.03, .014, .05), (X * .056, -.03, -.075, .01, .036), (X * .04, -.12, -.11, .004, .012)], 7, K.HAIR, col(b) * .72)
    m.loft([(0, 0, -.04, .035, .014), (0, -.1, -.085, .045, .01), (0, -.17, -.11, .05, .007)], 7, K.HAIR, 'd8c8a8'); [m.rod((X * .02, -.02, .0), (X * .022, -.05, .015), .009, K.GOLD, 1., seg=5) for X in (-1, 1)]
# --- başlıklar
OLD = ('cicak', 'kasa', 'antler', 'furcap', 'lamhelm', 'cap', 'straw')
def hat(m, kind, tint=1., team=0, team2=1):
    if kind in OLD: return U_.hat(m, kind, tint, team, team2)
    q = m.q > .6; F0 = 'e8dcc4'
    def ring(prof, mat, t, n=16, tm=0): m.lathe(prof, n, mat, t, team=tm)
    def wrap(r, y, h, k, t, tm=0, sl=.012, mat=K.CLOTH): # dolanmış sarık dilimleri
        m.lathe([(r * .92, y), (r * 1.08, y + h * .3), (r * 1.1, y + h * .6), (r * .98, y + h)], 16, mat, t, team=tm); q and [m.lathe([(r * 1.0, y + h * (i + .02) / k), (r * 1.15 - abs(i - (k - 1) / 2) * .006, y + h * (i + .5) / k), (r * 1.0, y + h * (i + .98) / k)], 16, mat, col(t) * (1.05 if i % 2 else .92), team=tm, rot=.4 * i) for i in range(k)]
    def coif(y0=-.12, w=.152, t=1.1): m.loft([(0, .035, -.01, .121, .121), (0, -.05, -.02, .13, .125), (0, y0, -.02, w, w * .88)], 14, K.CHAIN, t, arc=(.14, .86), cap=False)
    with m.on(HEAD), heads.seat(m):
        if kind == 'sarik': wrap(.116, .025, .105, 3, tint, team); m.lathe([(.1, .11), (.088, .17), (.05, .225), (0, .24)], 12, K.FELT, 1., team=team2); m.loft([(-.06, .05, -.105, .03, .015), (-.075, -.06, -.13, .034, .012), (-.08, -.17, -.125, .036, .008)], 6, K.CLOTH, tint, team=team)
        elif kind == 'sarbus': # Selçuklu şarbuşu: kürk kenar, önde üçgen altın alınlık
            m.lathe([(.119, .015), (.148, .03), (.15, .065), (.12, .08)], 16, K.HAIR, tint); m.lathe([(.116, .07), (.112, .15), (.085, .215), (0, .235)], 14, K.KUMAS, 1., team=1)
            with m.at(0, .05, .122, 0, -.14): p = [(-.062, 0), (.062, 0), (.045, .09), (0, .17), (-.045, .09)]; m.plate(p, .014, K.GOLD, 1.08); m.ball(.02, 0, .075, .016, 7, 5, K.FLAT, (.15, 1.0, 1.0), sz=.5)
        elif kind == 'migfer': # sivri Selçuklu miğferi + tülbent
            m.lathe([(.119, .02), (.121, .07), (.105, .14), (.06, .21), (.018, .28), (.008, .34), (0, .345)], 16, K.STEEL, tint); q and [m.lathe([(.123, .06), (.108, .14), (.063, .21), (.022, .275)], 2, K.GOLD, 1., u0=u - .012, u1=u + .012) for u in np.linspace(0, 1, 7)[:-1]]; coif(); wrap(.12, .015, .05, 2, F0 if not team else 1., team); m.box(.018, .1, .014, 0, -.045, .124, K.STEEL, bev=.004)
        elif kind == 'kulah': # Alparslan'ın uzun külahı, altın çember
            wrap(.118, .02, .08, 2, 1.1); m.lathe([(.108, .09), (.094, .22), (.062, .36), (.028, .46), (0, .475)], 14, K.FELT, tint, team=0); m.lathe([(.112, .1), (.12, .118), (.107, .14)], 16, K.GOLD, 1.12); m.lathe([(.066, .345), (.071, .36), (.058, .378)], 12, K.GOLD, 1.12); m.ball(.021, 0, .49, 0, 8, 6, K.GOLD, 1.15); m.ball(.022, 0, .075, .138, 8, 5, K.GOLD, 1.1, sz=.5); m.ball(.012, 0, .075, .15, 6, 5, K.FLAT, (.1, 1.1, 1.05))
        elif kind == 'dilimtac': # Keykubad: dilimli Selçuklu tacı
            m.lathe([(.12, .03), (.128, .045), (.127, .085), (.12, .095)], 18, K.GOLD, 1.15); [m.loft([(math.sin(a) * .124, .085, math.cos(a) * .124, .026, .01), (math.sin(a) * .13, .125, math.cos(a) * .13, .03, .009), (math.sin(a) * .128, .175, math.cos(a) * .128, .003, .003)], 6, K.GOLD, 1.2) for a in np.linspace(0, 2 * pi, 9)[:-1]]; m.lathe([(.115, .09), (.1, .15), (.05, .2), (0, .21)], 14, K.KUMAS, '1c7f86'); [m.ball(.013, math.sin(a) * .128, .066, math.cos(a) * .128, 6, 4, K.FLAT, (.1, 1., 1.) if i % 2 else (1.3, .15, .15)) for i, a in enumerate(np.linspace(0, 2 * pi, 9)[:-1])]
        elif kind == 'melik': wrap(.12, .022, .11, 3, 1.1); m.lathe([(.1, .12), (.095, .19), (.06, .23), (0, .24)], 14, K.KUMAS, '7a1f3a'); m.lathe([(.126, .1), (.138, .115), (.126, .13)], 16, K.GOLD, 1.15); m.ball(.026, 0, .1, .142, 8, 6, K.GOLD, 1.15, sz=.5); m.ball(.014, 0, .1, .156, 6, 5, K.FLAT, (1.4, .12, .12)); m.rod((0, .12, .14), (.01, .32, .11), .008, K.HAIR, 1.4, .03, 6)
        elif kind == 'mbork': # Moğol börkü: kalkık siper, sivri tepe, kırmızı kurdele
            m.lathe([(.119, .02), (.152, .035), (.158, .085), (.122, .09)], 16, K.HAIR, tint); m.lathe([(.117, .08), (.1, .15), (.05, .215), (.012, .25), (0, .252)], 14, K.KUMAS, 1., team=team2); m.ball(.019, 0, .265, 0, 7, 5, K.GOLD, 1.1); q and [m.loft([(X * .02, .24, -.05, .012, .006), (X * .05, .1, -.15, .02, .006), (X * .06, -.1, -.17, .022, .005)], 6, K.CLOTH, 'c0281e') for X in (-1, 1)]
        elif kind == 'mmig': # Moğol miğferi: konik, tuğlu, deri ensekli
            m.lathe([(.121, .01), (.122, .06), (.106, .13), (.064, .2), (.02, .25), (.012, .31), (0, .312)], 14, K.STEEL, tint); m.lathe([(.122, .005), (.133, .025), (.122, .048)], 16, K.HAIR, '4a382c'); [m.box(.024, .13, .012, math.sin(a) * .105, .05, math.cos(a) * .105, K.GOLD, .95, ry=a, rx=0, bev=.003) if False else m.lathe([(.124, .055), (.109, .13), (.067, .2)], 2, K.GOLD, .95, u0=a / 6.2832 - .014, u1=a / 6.2832 + .014) for a in np.linspace(0, 2 * pi, 5)[:-1]] if q else None; m.loft([(0, .02, -.01, .123, .122), (0, -.05, -.02, .14, .132), (0, -.13, -.02, .16, .145)], 14, K.LAMELLAR, '9a6a48', arc=(.13, .87), cap=False); m.loft([(0, .3, 0, .012, .012), (0, .37, -.01, .034, .034), (0, .31, -.08, .032, .032), (0, .2, -.115, .008, .008)], 8, K.HAIR, 'a8241c' if not team2 else 1.25, team=team2)
        elif kind == 'khan': # Cengiz: ak keçe-kürk başlık
            m.ball(.128, 0, .055, -.008, 14, 9, K.HAIR, 'f0e8da', sy=.86); m.lathe([(.122, .02), (.137, .04), (.124, .06)], 16, K.HAIR, 'd8ccb8'); [m.loft([(X * .118, .04, -.02, .02, .05), (X * .13, -.05, -.02, .022, .05), (X * .128, -.13, -.02, .012, .035)], 8, K.HAIR, 'e8dccb') for X in (-1, 1)]; m.lathe([(.05, .155), (.045, .18), (0, .185)], 10, K.GOLD, 1.1); m.ball(.02, 0, .195, 0, 7, 5, K.FLAT, (1.3, .15, .12)); m.ball(.02, 0, .085, .124, 8, 5, K.GOLD, 1.15, sz=.5)
        elif kind == 'kubi': # Kubilay: kürk siperli saray başlığı
            m.lathe([(.12, .02), (.15, .04), (.152, .085), (.12, .1)], 16, K.HAIR, 'efe6d8'); m.lathe([(.117, .09), (.098, .16), (.05, .195), (0, .2)], 14, K.KUMAS, 'a8241c'); m.ball(.026, 0, .215, 0, 8, 6, K.GOLD, 1.15); m.ball(.024, 0, .12, .118, 8, 5, K.GOLD, 1.15, sz=.5); [m.rod((X * .1, .06, -.09), (X * .11, -.12, -.13), .012, K.CLOTH, 'c0281e', seg=5) for X in (-1, 1)]
        elif kind == 'fanyang': # Ming keçe şapkası, kızıl püskül
            m.lathe([(.2, .045), (.205, .055), (.128, .075), (.118, .13), (.075, .175), (0, .19)], 16, K.FELT, tint, team=team); m.lathe([(.12, .05), (.2, .043)], 16, K.FELT, col(tint) * .6 if not team else .6, team=team); m.lathe([(.129, .073), (.133, .088), (.124, .1)], 16, K.CLOTH, 1., team=1 - team); m.loft([(0, .185, 0, .016, .016), (0, .215, 0, .05, .05), (0, .165, 0, .085, .085), (0, .13, 0, .1, .1)], 10, K.HAIR, 'c02a1c', cap=False)
        elif kind == 'mingmig': # Ming miğferi: siperli, uzun sorguçlu
            m.lathe([(.122, .01), (.124, .07), (.11, .13), (.065, .185), (.024, .215), (0, .22)], 16, K.STEEL, tint); m.lathe([(.123, .03), (.152, .012), (.153, .02), (.125, .05)], 16, K.GOLD, 1.); q and [m.lathe([(.127, .06), (.114, .13), (.069, .186)], 2, K.GOLD, 1.05, u0=u - .014, u1=u + .014) for u in np.linspace(0, 1, 7)[:-1]]; m.loft([(0, .02, -.01, .124, .123), (0, -.06, -.02, .142, .132), (0, -.13, -.02, .165, .146)], 14, K.BRIGAN, 1. if team2 else '8a2a20', team=team2, arc=(.13, .87), cap=False); m.rod((0, .215, 0), (0, .36, 0), .009, K.GOLD, 1.1, seg=6); m.ball(.02, 0, .24, 0, 7, 5, K.GOLD, 1.1); m.loft([(0, .35, 0, .008, .008), (0, .4, 0, .034, .034), (0, .33, 0, .06, .06), (0, .27, 0, .07, .07)], 9, K.HAIR, 'c02a1c', cap=False)
        elif kind == 'tophane': # baş bandı ve topuz
            m.lathe([(.119, .045), (.125, .06), (.119, .078)], 14, K.CLOTH, tint, team=team); m.ball(.042, 0, .155, -.02, 9, 7, K.HAIR, '15110f'); m.lathe([(.03, .115), (.034, .127), (.03, .14)], 8, K.CLOTH, tint, team=team)
        elif kind == 'daot': m.ball(.042, 0, .15, -.01, 9, 7, K.HAIR, tint); m.loft([(0, .12, -.01, .034, .034), (0, .15, -.01, .05, .046), (0, .19, -.012, .056, .036), (0, .2, -.012, .04, .02)], 9, K.GOLD, 1.1); m.rod((-.075, .155, -.01), (.075, .155, -.01), .007, K.GOLD, 1.1, seg=5)
        elif kind == 'jin': # Cinyivey: siyah keçe tepe, altın şerit, arkada kurdele
            m.lathe([(.121, .02), (.126, .035), (.124, .09), (.11, .15), (.07, .185), (0, .195)], 16, K.FELT, '1c1a20'); m.lathe([(.125, .03), (.132, .045), (.126, .062)], 16, K.GOLD, 1.05); m.ball(.018, 0, .205, 0, 7, 5, K.GOLD, 1.05); [m.loft([(X * .03, .05, -.115, .02, .006), (X * .05, -.08, -.15, .024, .005), (X * .055, -.2, -.15, .024, .004)], 6, K.CLOTH, 1., team=1) for X in (-1, 1)]
        elif kind == 'yishan': # imparator başlığı: katlı altın kanat
            m.lathe([(.12, .025), (.125, .04), (.122, .1), (.1, .13)], 16, K.FLAT, '17130f'); m.loft([(0, .1, -.03, .1, .085), (0, .17, -.045, .096, .07), (0, .215, -.05, .06, .045), (0, .225, -.05, .02, .015)], 12, K.FLAT, '1b1612'); m.lathe([(.122, .03), (.13, .043), (.123, .056)], 16, K.GOLD, 1.15); [m.loft([(X * .05, .13, -.1, .02, .008), (X * .062, .22, -.115, .036, .007), (X * .05, .3, -.11, .016, .005)], 8, K.GOLD, 1.12) for X in (-1, 1)]; m.ball(.022, 0, .125, .098, 8, 5, K.GOLD, 1.2, sz=.6); m.ball(.012, 0, .125, .112, 6, 5, K.FLAT, (1.3, .15, .12))
        elif kind == 'pagri': # Babür sarığı: geniş, yana yatık
            m.loft([(0, .02, -.005, .117, .118), (0, .05, -.015, .148, .15), (0, .1, -.035, .15, .162), (0, .145, -.055, .11, .125), (0, .165, -.06, .05, .06), (0, .168, -.06, .01, .01)], 16, K.CLOTH, tint, team=team); q and [m.rod((math.sin(a) * .14, .05 + .07 * (i % 2), math.cos(a) * .142 - .02), (math.sin(a + .9) * .143, .12 - .06 * (i % 2), math.cos(a + .9) * .148 - .03), .019, K.CLOTH, col(tint) * (.93 if i % 2 else 1.06) if not team else (.92 if i % 2 else 1.08), seg=6, team=team) for i, a in enumerate(np.linspace(-1.6, 3.8, 8))]; m.lathe([(.118, .015), (.13, .03), (.122, .045)], 16, K.GOLD, 1.05)
        elif kind == 'safran': # Racput sarığı: kabarık, kuyruklu
            m.ball(.15, 0, .1, -.02, 14, 8, K.CLOTH, tint, sy=.66, team=team); q and [m.rod((math.sin(a) * .125, .04 + .012 * i, math.cos(a) * .125 - .01), (math.sin(a + 1.5) * .142, .11 + .008 * i, math.cos(a + 1.5) * .142 - .02), .026, K.CLOTH, col(tint) * (.9 + .06 * (i % 3)) if not team else .9 + .07 * (i % 3), seg=6, team=team) for i, a in enumerate(np.linspace(0, 6.28, 8)[:-1])]; m.ball(.03, 0, .1, .13, 8, 5, K.GOLD, 1.1, sz=.5); m.rod((0, .12, .13), (.02, .24, .09), .008, K.HAIR, 1.3, .026, 6); m.loft([(-.05, .08, -.14, .03, .014), (-.07, -.06, -.16, .036, .01), (-.075, -.2, -.15, .038, .007)], 6, K.CLOTH, tint, team=team)
        elif kind == 'zirh': # kulah-hud: çelik tas, örgü peçe, iki sorguç
            m.lathe([(.122, .02), (.124, .06), (.112, .125), (.07, .175), (.02, .2), (.012, .26), (0, .262)], 16, K.STEEL, tint); m.lathe([(.123, .015), (.131, .032), (.123, .052)], 16, K.GOLD, 1.05); m.loft([(0, .03, -.01, .122, .122), (0, -.06, -.015, .134, .128), (0, -.15, -.015, .165, .148)], 14, K.CHAIN, 1.12, arc=(.13, .87), cap=False); m.box(.016, .13, .014, 0, -.05, .124, K.GOLD, 1., bev=.004); [(m.rod((X * .055, .06, .112), (X * .06, .17, .115), .009, K.GOLD, 1.05, seg=5), m.rod((X * .06, .16, .115), (X * .075, .3, .1), .008, K.HAIR, 1.35 if not team2 else 1.2, .028, 6, team=team2)) for X in (-1, 1)]
        elif kind == 'babtac': # Babür Şah / Ekber / Şah Cihan: mücevherli sarık, tuğ sorguç
            hat_ = dict(a=('f2ead8', 'b02a26'), e=('c8402a', 'e0b040'), c=('f6f0e4', '2f7f5a'))[tint]; m.loft([(0, .02, -.005, .118, .119), (0, .055, -.015, .15, .152), (0, .11, -.035, .15, .162), (0, .16, -.055, .1, .115), (0, .18, -.06, .03, .04)], 16, K.KUMAS, hat_[0]); m.loft([(-.02, .06, .0, .152, .15), (-.02, .085, -.01, .16, .16), (-.02, .11, -.025, .156, .162)], 16, K.GOLD, col(hat_[1]) * 1.2, cap=False); [m.ball(.012, math.sin(a) * .152, .06, math.cos(a) * .15 - .012, 6, 4, K.FLAT, 'f4eee0') for a in np.linspace(-1.5, 1.5, 9)] if q else None
            m.ball(.028, 0, .1, .142, 8, 6, K.GOLD, 1.2, sz=.5); m.ball(.015, 0, .1, .156, 7, 5, K.FLAT, (.12, 1.05, .4)); m.rod((0, .12, .14), (.005, .22, .12), .007, K.GOLD, 1.15, seg=5); m.rod((.005, .21, .12), (.03, .36, .06), .01, K.HAIR, 1.35, .036, 7)
        elif kind == 'dupatta': # Babür kadını: başörtü, omza inen şal
            heads.hood(m, 'dupatta', K.KUMAS, tint, team, .014, hole=((0, -.03, .12), (.082, .115, .095)), low=.13, extra=cone3((0, -.06, -.08), (0, -.24, -.115), .085, .08))
        elif kind == 'yasmak': heads.head(m, SK[m.civ], True, HR[m.civ]); heads.hood(m, 'yasmak', K.CLOTH, tint, team, .015, hole=((0, -.026, .12), (.076, .098, .092)), extra=cone3((0, -.1, -.07), (0, -.26, -.1), .07, .06)); m.lathe([(.128, .075), (.134, .09), (.126, .106)], 14, K.GOLD, 1.); m.lathe([(.12, .09), (.11, .15), (.06, .18), (0, .185)], 12, K.KUMAS, 1., team=1)
        elif kind == 'bogtak': # Moğol kadını: silindir bogtak
            m.lathe([(.12, .03), (.128, .05), (.118, .08)], 14, K.KUMAS, 1., team=1); m.lathe([(.075, .08), (.07, .22), (.09, .27), (.088, .285), (0, .29)], 12, K.KUMAS, 'a8241c'); m.ball(.02, 0, .15, .073, 7, 5, K.GOLD, 1.1); [m.rod((X * .11, .05, .04), (X * .118, -.1, .045), .009, K.FLAT, 'e8e0d0', seg=5) for X in (-1, 1)]
        else: U_.hat(m, kind, tint, team, team2)
# --- silahlar
def weapon(m, kind, hand='R', tint=1.):
    b = (A.HC if kind in U_.ATILAN else WR) if hand == 'R' else WL; x = -.2 if hand == 'R' else .2; q = m.q > .6
    def blade(L, w, y=0, curve=0., z0=.05, t=.02, tip=.12, n=6, belly=0.):
        P = [(y + curve * (i / n) ** 2 * L, z0 + L * i / n) for i in range(n + 1)]; W = [w * (1 + belly * math.sin(pi * min(1, (i / n) * 1.1))) * (1 if i < n else tip) * (.72 if i == n - 1 else 1) for i in range(n + 1)]
        for (a, c), (d, e), wa, wb in zip(P, P[1:], W, W[1:]): 
            for sg in (-1, 1): m.add([[sg * t / 2, a, c], [0, a + wa / 2, c], [0, d + wb / 2, e], [sg * t / 2, d, e], [0, a - wa / 2, c], [0, d - wb / 2, e]], [[sg, .2, 0], [sg * .5, 1, 0], [sg * .5, 1, 0], [sg, .2, 0], [sg * .5, -1, 0], [sg * .5, -1, 0]], [[0, c], [w, c], [w, e], [0, e], [w, c], [w, e]], [[0, 1, 2], [0, 2, 3], [0, 3, 5], [0, 5, 4]], K.STEEL, tint=1.28)
    with m.on(b), m.at(x, .54, 0):
        if kind == 'talwar': m.rod((0, 0, -.05), (0, 0, .05), .018, K.GOLD, 1., seg=7); m.rod((0, 0, -.052), (0, 0, -.06), .034, K.GOLD, 1.05, seg=10); m.box(.03, .13, .022, 0, -.065, .05, K.GOLD, 1.05, bev=.007); m.rod((0, -.06, .05), (0, -.045, -.05), .007, K.GOLD, 1., seg=5); blade(.5, .058, 0, .34, .06)
        elif kind == 'khanda': m.rod((0, 0, -.16), (0, 0, .06), .017, K.GOLD, 1., seg=7); m.rod((0, 0, -.165), (0, 0, -.25), .012, K.GOLD, 1.05, .004, 6); m.rod((0, 0, -.16), (0, 0, -.172), .036, K.GOLD, 1.05, seg=10); m.box(.04, .15, .05, 0, -.075, .07, K.GOLD, 1.05, bev=.012); blade(.7, .078, 0, 0, .09, .024, .5, 6, .14)
        elif kind == 'katar': [m.rod((X * .03, 0, -.08), (X * .03, 0, .04), .009, K.STEEL, .9, seg=5) for X in (-1, 1)]; m.box(.075, .016, .014, 0, -.008, .035, K.GOLD, bev=.003); blade(.26, .075, 0, 0, .045, .024, .06, 4)
        elif kind == 'dao': m.rod((0, 0, -.12), (0, 0, .05), .016, K.LEATHER, '7a1f1a', seg=6); m.ball(.022, 0, 0, -.13, 7, 5, K.GOLD); m.rod((0, 0, .045), (0, 0, .056), .042, K.GOLD, 1., seg=10); blade(.5, .075, .0, .13, .06, .022, .2, 6, .22); q and m.loft([(0, 0, -.14, .006, .006), (0, -.05, -.19, .016, .016), (0, -.1, -.21, .02, .02)], 5, K.HAIR, 'c0281e')
        elif kind == 'xiu': m.rod((0, 0, -.2), (0, 0, .06), .016, K.LEATHER, '15110f', seg=6); m.rod((0, 0, .055), (0, 0, .068), .036, K.GOLD, 1.05, seg=10); m.rod((0, 0, -.2), (0, 0, -.225), .02, K.GOLD, 1.05, seg=7); blade(.62, .052, 0, .1, .07)
        elif kind == 'miao': m.rod((0, 0, -.28), (0, 0, .08), .017, K.LEATHER, '7a1f1a', seg=6); m.rod((0, 0, .075), (0, 0, .09), .044, K.GOLD, 1.05, seg=10); m.rod((0, 0, -.28), (0, 0, -.31), .022, K.GOLD, 1.05, seg=7); blade(.86, .056, 0, .1, .09)
        elif kind == 'guandao': m.rod((0, 0, -.55), (0, 0, .5), .018, K.BEAM, '7a2a1c', seg=6); m.ball(.028, 0, 0, -.56, 7, 5, K.GOLD); m.rod((0, 0, .46), (0, 0, .54), .03, K.GOLD, 1.05, .022, 8); blade(.46, .12, .02, .16, .52, .026, .1, 6, .25); q and m.loft([(0, 0, .46, .008, .008), (0, -.06, .43, .026, .026), (0, -.13, .41, .02, .02)], 6, K.HAIR, 'c0281e')
        elif kind == 'gurz': m.rod((0, 0, -.14), (0, 0, .36), .017, K.GOLD, .95, seg=7); m.ball(.022, 0, 0, -.15, 7, 5, K.GOLD); m.ball(.05, 0, 0, .4, 10, 7, K.STEEL, 1.1); [m.box(.014 if i % 2 else .13, .13 if i % 2 else .014, .1, 0, -.065 if i % 2 else -.007, .4, K.STEEL, 1., bev=.003) for i in range(2)]; m.cone(.02, .04, 0, 0, .46, 6, K.GOLD) if False else m.rod((0, 0, .45), (0, 0, .5), .018, K.GOLD, 1.05, .003, 6)
        elif kind in ('mizrak', 'qiang', 'nayze', 'kargi'):
            a, c, t = dict(mizrak=(-.45, .86, '8a4a2a'), qiang=(-.5, .86, 'b88850'), nayze=(-.48, .95, '6a4426'), kargi=(-.45, 1.1, '7a4a2a'))[kind]; m.rod((0, 0, a), (0, 0, c), .016, K.BEAM, t, seg=6); m.rod((0, 0, c - .04), (0, 0, c + .03), .023, K.GOLD, 1., .016, 7); blade(.2, .058, 0, 0, c + .01, .022, .06, 4, .3)
            if kind == 'qiang': m.loft([(0, 0, c - .02, .01, .01), (0, -.02, c - .06, .034, .034), (0, -.05, c - .13, .045, .045)], 7, K.HAIR, 'c0281e')
            if kind in ('kargi', 'mizrak', 'nayze'): 
                L = .3 if kind == 'kargi' else .2; f = lambda u, v: np.stack([.004 + .02 * np.sin(u * 5) * u, -.02 - u * L + 0 * v, c - .06 - v * .15 * (1 - u * .75)], 1); m.swaygrid(f, 3, 1, K.CLOTH, 1, team=1); m.parts[-1][1][:] = (1, 0, 0); p = m.parts[-1]; m.parts.append((p[0], -p[1], p[2], p[3], p[4], p[5], p[6][:, ::-1]))
        elif kind == 'langxian': # kurt süpürgesi: dallı bambu mızrak
            m.rod((0, 0, -.45), (0, 0, 1.0), .021, K.BEAM, BAMB, .012, 7); blade(.17, .05, 0, 0, 1.0, .02, .05, 3); r = np.random.default_rng(5)
            for i in range(22 if q else 12): z = .3 + i / (22 if q else 12) * .66; a = i * 2.4; L = .3 - .16 * (z - .3); e = (math.cos(a) * L, math.sin(a) * L, z + .13); m.rod((0, 0, z), e, .006, K.BEAM, BAMB, .003, 4); [m.loft([(e[0] * k, e[1] * k, z + .13 * k, .003, .003), (e[0] * k * 1.12 + .012 * j, e[1] * k * 1.12 - .02, z + .13 * k + .035, .016, .004), (e[0] * k * 1.25 + .02 * j, e[1] * k * 1.2 - .055, z + .13 * k + .07, .002, .002)], 4, K.LEAF, ('8fae44', '6f8f38')[j % 2], cap=False) for j, k in enumerate((.45, .75, 1.) if q else (.8,))]
        elif kind == 'chuko': # hazneli arbalet
            m.box(.05, .055, .62, 0, -.03, .16, K.BEAM, '7a4826', bev=.012); m.box(.062, .1, .34, 0, .03, .16, K.BEAM, '8a3a22', bev=.012); m.box(.066, .02, .36, 0, .13, .16, K.GOLD, 1., bev=.004); m.rod((0, .02, -.06), (0, .19, -.16), .014, K.BEAM, '5a3018', seg=6); a = np.linspace(-1, 1, 7); p = [(v * .28, .0, .46 - abs(v) ** 1.7 * .13) for v in a]; [m.rod(u, v, .018, K.BEAM, 'b07038', seg=5) for u, v in zip(p, p[1:])]; [m.rod(p[i], (0, .02, .06), .005, K.HAY, 1.1, seg=3) for i in (0, -1)]
        elif kind == 'huochong': m.rod((0, 0, -.32), (0, 0, .06), .02, K.BEAM, '7a4826', seg=7); m.rod((0, 0, .05), (0, 0, .13), .038, K.GOLD, .8, seg=9); m.rod((0, 0, .12), (0, 0, .5), .026, K.GOLD, .75, .024, 9); [m.rod((0, 0, z), (0, 0, z + .025), .034, K.GOLD, .95, seg=9) for z in (.2, .34, .47)]; m.box(.012, .03, .03, 0, .03, .09, K.STEEL, .8, bev=0)
        elif kind == 'jezail': m.rod((0, .014, .0), (0, .014, .86), .015, K.STEEL, .75, seg=7); m.box(.036, .045, .62, 0, -.03, .24, K.BEAM, '5a3018', bev=.01); m.box(.036, .06, .13, 0, -.045, -.1, K.BEAM, '5a3018', bev=.012); m.box(.038, .1, .1, 0, -.095, -.2, K.BEAM, '5a3018', bev=.014); [m.rod((0, 0, z), (0, 0, z + .022), .026, K.GOLD, 1., seg=7) for z in (.16, .34, .5)]; m.box(.02, .05, .06, .02, 0, .02, K.GOLD, bev=.004)
        elif kind == 'neft': m.ball(.062, 0, 0, .06, 10, 8, K.TURKUAZ, 1.1, sz=1.1); m.rod((0, 0, .115), (0, 0, .16), .026, K.GOLD, 1., .032, 8); m.ball(.026, 0, .004, .185, 7, 5, K.FLAT, (2., .95, .2), fl=1); m.rod((0, 0, .15), (0, .0, .19), .012, K.HAY, .7, seg=5)
        elif kind == 'linst': m.rod((0, 0, -.14), (0, 0, .42), .012, K.BEAM, '7a4a26', seg=6); m.ball(.017, 0, 0, .43, 6, 5, K.FLAT, (2., .8, .2), fl=1)
        elif kind == 'eagle': 
            with m.at(0, .035, 0, 0): eagle(m)
        elif kind == 'kopuz_': pass
        else: b = None
    if b is None: U_.weapon(m, kind, hand, tint)
def shield(m, kind, tint=1.):
    if kind in ('selk', 'dhal', 'rattan', 'moglk'):
        with m.on(FORE_L), m.at(.262, .64, .01, pi / 2), m.at(0, 0, 0, 0, pi / 2):
            if kind == 'selk': m.lathe([(.19, 0), (.165, .028), (.075, .06), (0, .07)], 18, K.KUMAS, 1., team=1); m.lathe([(.196, -.004), (.2, .012), (.18, .02)], 18, K.GOLD, 1.05); [m.box(.06, .008, .06, math.sin(a) * .1, .046, math.cos(a) * .1, K.GOLD, 1.1, ry=a + pi / 4, bev=0) for a in np.linspace(0, 2 * pi, 9)[:-1]] if m.q > .6 else None; m.dome(.05, .035, 0, .06, 0, 10, 3, K.GOLD); m.lathe([(.122, .043), (.108, .053)], 18, K.TURKUAZ, 1.1)
            elif kind == 'dhal': m.lathe([(.18, .004), (.165, .035), (.09, .066), (0, .075)], 18, K.STEEL, tint); m.lathe([(.184, -.002), (.19, .012), (.17, .03)], 18, K.GOLD, 1.1); [m.dome(.024, .022, math.sin(a) * .085, .062, math.cos(a) * .085, 8, 3, K.GOLD, 1.1) for a in np.linspace(0, 2 * pi, 5)[:-1] + pi / 4]; m.lathe([(.05, .072), (.0, .08)], 12, K.CLOTH, 1., team=1); m.lathe([(.14, .049), (.125, .056)], 18, K.CLOTH, 1., team=1)
            elif kind == 'rattan': [m.lathe([(.2 - i * .035, .004 + i * .014), (.19 - i * .035, .02 + i * .014), (.165 - i * .035, .018 + i * .014)], 18, K.HAY, 1.05 - .12 * (i % 2)) for i in range(5)]; m.lathe([(.2, 0), (.205, .012), (.19, .018)], 18, K.CLOTH, 1., team=1); m.dome(.06, .05, 0, .06, 0, 10, 3, K.CLOTH, 'c0281e'); [m.ball(.02, X * .06, .06, .05, 7, 5, K.GOLD, 1.1, sy=.6) for X in (-1, 1)]
            elif kind == 'moglk': m.lathe([(.18, 0), (.155, .028), (.07, .05), (0, .058)], 16, K.HAY, .85); [m.lathe([(r, y), (r - .012, y + .012), (r - .026, y + .008)], 16, K.LEATHER, 1. if i % 2 else 1.4) for i, (r, y) in enumerate(((.182, 0), (.14, .036), (.1, .046)))]; m.dome(.05, .035, 0, .05, 0, 10, 3, K.STEEL, 1.1); m.lathe([(.12, .04), (.105, .048)], 16, K.CLOTH, 1., team=1)
    else: U_.shield(m, kind, tint)
def scarfw(m, tint=1., team=1): m.loft([(0, .985, -.004, .085, .078, CHEST), (0, .955, -.002, .115, .095, CHEST), (0, .925, .0, .142, .108, CHEST)], 14, K.KUMAS, tint, team=team, cap=False)
def collar(m, mat=K.GOLD, tint=1.1): m.loft([(0, .99, -.004, .078, .072, CHEST), (0, .955, .0, .125, .1, CHEST), (0, .915, .004, .158, .115, CHEST)], 16, mat, tint, cap=False)
def flagpole(m, h=.95, w=.26, fh=.36, x=.09, tint=1., team=1, tassel=False):
    with m.on(CHEST): m.rod((x, .7, -.14), (x, .72 + h, -.19), .012, K.BEAM, .7, seg=5); m.ball(.026, x, .74 + h, -.19, 7, 5, K.GOLD, 1.1); W, F = w * 1.25, fh * 1.15; f = lambda u, v: np.stack([x + .01 + u * W, .7 + h - v * F * (1 - u * .3), -.19 - .025 * np.sin(u * 4)], 1); [(m.swaygrid(f, 4, 3, K.KUMAS, sg, team=team, tint=tint), team and m.armali(-1, f, 4, 3, x + .01 + W * .48, .7 + h - F * .43, .47 * min(W * .96, F * .84), sg)) for sg in (-1, 1)]; tassel and m.loft([(x, .7 + h, -.19, .02, .02), (x, .6 + h, -.2, .045, .045), (x, .46 + h, -.205, .035, .035), (x, .38 + h, -.205, .008, .008)], 8, K.HAIR, '1c1512')
def backflags(m):
    """Ming generalinin sırt sancakları"""
    with m.on(CHEST): [(m.rod((x * .3, .8, -.13), (x, 1.42 - abs(x) * .5, -.2), .008, K.BEAM, .9, seg=4), [m.plate([(0, 0), (.0, -.2), (.17, -.04)], .002, K.KUMAS, 1., team=1) if False else m.swaygrid(lambda u, v, x=x: np.stack([x + u * .16 * (1 if x >= 0 else -1), 1.41 - abs(x) * .5 - v * .2 * (1 - u) - .04 * u, -.2 + 0 * u], 1), 2, 2, K.KUMAS, sg, team=1) for sg in (-1, 1)]) for x in (-.22, -.08, .08, .22)]
# --- temel birlikler
def infantry(m, c, role, t):
    sk, hr = SK[c], HR[c]; a2 = t > 1; ar = role == 'arch'; m.civ = c
    if c == 'sel':
        body(m, sk, (DM(1., 1) if ar or not a2 else LM), sleeve=S('efe2c8') if not a2 else (DM(1., 1) if ar else CH), pants=S('8a4a34' if ar else 'cdbb98'), boots='6a3a20' if not a2 else 'a8442c', skirt=(.36, K.KUMAS if not a2 or ar else K.LAMELLAR, 1., 1 if not a2 or ar else 0, .055), pad=(K.STEEL, 1.05, .087) if a2 and not ar else None, brace=(K.STEEL, 1.05) if a2 else (K.LEATHER, .8)); sash(m, 'd9a441' if a2 else 'f0e2c4'); (not a2 or ar) and lapel(m); a2 and not ar and disc(m)
        face(m, sk, hr, must=hr, beard=(hr, .8 if a2 else .55), style='long' if not a2 else 'short'); hat(m, 'migfer' if a2 else 'sarik' if role != 'arch' else 'sarbus', 1.05 if a2 else ('f2e8d2' if role != 'arch' else '6a4a34'))
        if ar: weapon(m, 'bow', 'L'); quiver(m, '1f6f74')
        elif role == 'sword': weapon(m, 'kilic'); shield(m, 'selk')
        else: weapon(m, 'mizrak'); shield(m, 'selk')
    elif c == 'mog':
        body(m, sk, (K.CLOTH, 1., 1) if not a2 else (K.LAMELLAR, '9a6a48' if ar else .95, 0), sleeve=(K.CLOTH, 1., 1), pants=S('7a5f48'), boots='4a2c1c', skirt=(.42 if not a2 else .36, K.CLOTH if not a2 else K.LAMELLAR, 1. if not a2 else ('9a6a48' if ar else .95), 1 if not a2 else 0, .05), belt=('c8903c', K.LEATHER), pad=(K.LAMELLAR, '9a6a48' if ar else .95, .092) if a2 else None, brace=(K.LEATHER, .8)); not a2 and lapel(m, 'e8dcc0', K.HAIR, 1)
        face(m, sk, hr, must=hr if a2 or role == 'spear' else None, style='braid'); hat(m, 'mmig' if a2 else 'mbork', 1. if a2 else '7a5a3e')
        if ar: weapon(m, 'bow', 'L'); quiver(m, '7a3a22')
        elif role == 'sword': weapon(m, 'kilic' if a2 else 'axe'); shield(m, 'moglk')
        else: weapon(m, 'mizrak' if not a2 else 'halberd'); shield(m, 'moglk')
    elif c == 'cin':
        body(m, sk, (K.CLOTH, 1., 1) if not a2 else BR(1., 1), sleeve=(K.CLOTH, 1., 1), pants=S('4a4a58' if not a2 else '8a2a22'), boots='1c1a1c', skirt=(.3 if not a2 else .36, K.CLOTH if not a2 else K.BRIGAN, 1., 1, .05), pad=(K.BRIGAN, 1., .092, 1) if a2 else None, brace=(K.LEATHER, '3a2a22') if not a2 else (K.STEEL, 1.)); sash(m, 'c23a28' if not a2 else 'e0b850', tail=not a2); not a2 and cross(m); a2 and disc(m, .83, .046)
        face(m, sk, hr, must=hr if a2 else None, beard=(hr, .45) if a2 else None); hat(m, 'mingmig' if a2 else 'fanyang', 1.05 if a2 else '4a4650')
        if ar: weapon(m, 'bow', 'L'); quiver(m, '7a1f1a')
        elif role == 'sword': weapon(m, 'dao'); shield(m, 'rattan')
        else: weapon(m, 'qiang' if not a2 else 'guandao')
    else:
        body(m, sk, DM('f0e6d4') if not a2 else CH, sleeve=S('f0e6d4') if not a2 else CH, pants=S('efe4d0'), boots='b8622c', skirt=(.4 if not a2 else .3, K.CLOTH if not a2 else K.KUMAS, 'f0e6d4' if not a2 else 1., 0 if not a2 else 1, .075), pad=None, brace=(K.STEEL, 1.1) if a2 else None); sash(m, 1., 1); a2 and [disc(m, .82, .05), disc(m, .8, .036, -.09), disc(m, .8, .036, .09)]; not a2 and lapel(m, 'c23a28', K.CLOTH, 1); m.box(.02, .1, .02, .07, .67, .13, K.GOLD, 1., bone=(HIPS, HIPS, 1), rz=0, bev=.004) if False else None
        face(m, sk, hr, must=hr, beard=(hr, .7) if a2 or role == 'spear' else None); hat(m, 'zirh' if a2 else 'pagri', 1.1 if a2 else 1., team=0 if a2 else 1)
        if ar: weapon(m, 'bow', 'L'); quiver(m, 'a83a2c')
        elif role == 'sword': weapon(m, 'talwar'); shield(m, 'dhal', '3a3230' if not a2 else 1.05)
        else: weapon(m, 'nayze'); shield(m, 'dhal', '3a3230' if not a2 else 1.05)
def rider(m, c, t, wp, **o):
    sk, hr = SK[c], HR[c]; h2 = t > 1; m.civ = c; co, mn = o.get('coat', COAT[c]); horse(m, co, mn, barding=o.get('bard'), armor=h2, sock=c == 'cin')
    with m.at(0, SEAT, 0):
        if c == 'sel': body(m, sk, DM(1., 1) if not h2 else LM, sleeve=S('efe2c8') if not h2 else CH, pants=S('b89a6c'), boots='a8442c', skirt=(.22, K.KUMAS if not h2 else K.LAMELLAR, 1., 1 if not h2 else 0), pad=(K.STEEL, 1.05, .087) if h2 else None, brace=(K.STEEL, 1.05) if h2 else (K.LEATHER, .8)); sash(m, 'd9a441', tail=False); not h2 and lapel(m); face(m, sk, hr, must=hr, beard=(hr, .7) if h2 else None, style='long'); hat(m, 'migfer' if h2 else 'sarbus', 1.05 if h2 else '6a4a34'); h2 and cape(m, L=.45); wp != 'bow' and shield(m, 'selk')
        elif c == 'mog': body(m, sk, (K.CLOTH, 1., 1) if not h2 else (K.LAMELLAR, .95, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .8, 0), boots='4a2c1c', skirt=(.24, K.CLOTH if not h2 else K.LAMELLAR, 1. if not h2 else .95, 1 if not h2 else 0), belt=('c8903c', K.LEATHER), pad=(K.LAMELLAR, .95, .094) if h2 else (K.HAIR, '7a5a40', .078), brace=(K.LEATHER, .8)); not h2 and lapel(m, 'e8dcc0', K.HAIR, 1); face(m, sk, hr, must=hr, style='braid'); hat(m, 'mmig' if h2 else 'mbork', 1. if h2 else '7a5a3e'); wp not in ('bow',) and shield(m, 'moglk'); wp != 'bow' and quiver(m, '7a3a22')
        elif c == 'cin': body(m, sk, (K.CLOTH, 1., 1) if not h2 else BR(1., 1), sleeve=(K.CLOTH, 1., 1), pants=S('8a2a22' if h2 else '4a4a58'), boots='1c1a1c', skirt=(.22, K.CLOTH if not h2 else K.BRIGAN, 1., 1), pad=(K.BRIGAN, 1., .092, 1) if h2 else None, brace=(K.STEEL, 1.) if h2 else (K.LEATHER, '3a2a22')); sash(m, 'e0b850' if h2 else 'c23a28', tail=False); not h2 and cross(m); h2 and disc(m, .83, .046); face(m, sk, hr, must=hr); hat(m, 'mingmig' if h2 else 'fanyang', 1.05 if h2 else '4a4650'); h2 and flagpole(m, .8, .2, .3); wp == 'dao' and shield(m, 'rattan')
        else: body(m, sk, DM(1., 1) if not h2 else CH, sleeve=S('f0e6d4') if not h2 else CH, pants=S('efe4d0'), boots='b8622c', skirt=(.24, K.KUMAS, 1., 1), brace=(K.STEEL, 1.1) if h2 else None); sash(m, 'f0c050' if not h2 else 'f0e6d4', tail=False); h2 and [disc(m, .82, .05), disc(m, .8, .036, -.09), disc(m, .8, .036, .09)]; face(m, sk, hr, must=hr, beard=(hr, .7) if h2 else None); hat(m, 'zirh' if h2 else 'pagri', 1.1 if h2 else 'f2e8d6'); shield(m, 'dhal', 1.05 if h2 else '3a3230')
        weapon(m, wp, 'L' if wp == 'bow' else 'R'); wp == 'bow' and quiver(m)
def villager(m, c, fem):
    sk, hr = SK[c], HR[c]; m.civ = c
    if not fem:
        if c == 'sel': body(m, sk, S('efe2c8'), over=(.22, K.KUMAS, 1., 1), pants=S('7a6a58'), boots='6a3a20'); sash(m, 'c8562c', tail=False); face(m, sk, hr, must=hr, beard=(hr, .6)); hat(m, 'sarik', 'f2e8d2')
        elif c == 'mog': body(m, sk, (K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), skirt=(.4, K.CLOTH, 1., 1, .05), belt=('c8903c', K.LEATHER), boots='4a2c1c'); lapel(m, 'e8dcc0', K.HAIR, 1); face(m, sk, hr, must=hr, style='braid'); hat(m, 'mbork', '8a6a4a')
        elif c == 'cin': body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.SKIN, sk, 0), pants=S('d8ccb0'), skirt=(.2, K.CLOTH, 1., 1), boots='5a4a38'); sash(m, 'e8dcc0', tail=False); cross(m); face(m, sk, hr); hat(m, 'kasa', 1.05)
        else: body(m, sk, S('f4ead8'), pants=S('f0e4cc'), skirt=(.3, K.CLOTH, 'f4ead8', 0, .05), boots='7a4a2a', over=(.16, K.CLOTH, 1., 1)); sash(m, 1., 1, tail=False); face(m, sk, hr, must=hr); hat(m, 'pagri', 1., team=1)
    else:
        if c == 'sel': body(m, sk, DM(1., 1), sleeve=S('efe2c8'), skirt=(.52, K.KUMAS, 1., 1, .07), fem=True, pants=S('c86a3a')); sash(m, 'd9a441'); hat(m, 'yasmak', 'f4ead6')
        elif c == 'mog': body(m, sk, DM(1., 1), skirt=(.5, K.KUMAS, 1., 1, .07), fem=True, pants=S('7a5f48'), belt=('c8903c', K.LEATHER)); lapel(m, 'c9a24a', K.GOLD, 1); face(m, sk, hr, fem=True, style='braid'); hat(m, 'bogtak')
        elif c == 'cin': body(m, sk, S('f0e6d6'), sleeve=(K.CLOTH, 1., 1), skirt=(.54, K.KUMAS, 1., 1, .06), fem=True, pants=S('e8dcc8')); m.loft([(0, .9, .0, .142, .108, CHEST), (0, .8, .004, .14, .116, CHEST), (0, .69, .004, .13, .11, CHEST)], 14, K.CLOTH, 1., team=1, arc=(.06, .94), cap=False); sash(m, 'e8b050'); cross(m, 'c23a28'); face(m, sk, hr, fem=True, style='bun')
        else: body(m, sk, DM('e8c060'), sleeve=(K.SKIN, sk, 0), skirt=(.54, K.KUMAS, 1., 1, .085), fem=True, pants=S('c23a28')); sash(m, 'f0c050', tail=False); hat(m, 'dupatta', 1., team=1); face(m, sk, hr, fem=True, style='none')
def priest(m, c):
    sk, hr = SK[c], HR[c]; m.civ = c
    if c == 'sel': body(m, sk, S('efe6d2'), skirt=(.54, K.CLOTH, 'efe6d2', 0, .06), over=(.54, K.CLOTH, 1., 1)); sash(m, '1f7f84'); face(m, sk, 'b8b0a4', beard=('c8c0b4', 1.2), must='c8c0b4'); hat(m, 'kulah_') if False else None; hat(m, 'sarik', 1.1, 0, 0); weapon(m, 'staff'); _bag(m)
    elif c == 'mog':
        body(m, sk, (K.HAIR, '8a6a4a', 0), sleeve=(K.CLOTH, 1., 1), skirt=(.5, K.CLOTH, 1., 1, .08), belt=('c8903c', K.LEATHER)); face(m, sk, 'a8a096', beard=('b0a89c', .7), style='long'); hat(m, 'antler'); weapon(m, 'staff'); drum(m); [m.box(.022, .34, .01, x, .28, .14 - abs(x) * .2, K.CLOTH, t, bone=(HIPS, TH_R if x < 0 else TH_L, .4), bev=0) for x, t in zip(np.linspace(-.12, .12, 7), ('2f6fb0', 'e8e0d0', 'd04030', 'e8c050', '2f6fb0', 'e8e0d0', '3f9f5a'))]; [m.ball(.03, x, .8, .115, 9, 5, K.GOLD, 1.1, sz=.3, bone=(CHEST, CHEST, 1)) for x in (-.06, .06)]
    elif c == 'cin': body(m, sk, S('eceadf'), skirt=(.54, K.CLOTH, 'eceadf', 0, .05), over=(.52, K.CLOTH, 1., 1), sleeve=(K.CLOTH, 1., 1)); cross(m, '2a2a34'); sash(m, '2a2a34'); face(m, sk, 'd0c8bc', beard=('dcd4c8', 1.4), must='dcd4c8', style='long'); hat(m, 'daot', 'dcd4c8'); weapon(m, 'staff'); m.lathe_ = 0
    else: body(m, sk, S('f4ecdc'), skirt=(.54, K.CLOTH, 'f4ecdc', 0, .07), over=(.5, K.KUMAS, 1., 1)); sash(m, 'e0a83c'); face(m, sk, 'c8c0b4', beard=('d8d0c4', 1.25), must='d8d0c4'); hat(m, 'pagri', '3f7f56'); weapon(m, 'staff'); _bag(m)
def ele_rider(m, kind='war'):
    """mahfedeki savaşçı: bacakları köşkün içinde kalır, yalnız gövdeye bağlanır"""
    c = 'bab'; sk, hr = SK[c], HR[c]; h = M(m.q); h.civ = c
    if kind == 'war': body(h, sk, CH, sleeve=CH, pants=S('efe4d0'), skirt=(.24, K.KUMAS, 1., 1), brace=(K.STEEL, 1.1)); sash(h, 'f0e6d4', tail=False); disc(h); face(h, sk, hr, must=hr, beard=(hr, .7)); hat(h, 'zirh', 1.1); weapon(h, 'bow', 'L'); quiver(h, 'a83a2c')
    elif kind == 'gun': body(h, sk, DM(1., 1), sleeve=S('f0e6d4'), pants=S('efe4d0'), skirt=(.24, K.KUMAS, 1., 1), brace=(K.LEATHER, .9)); sash(h, 'c23a28', tail=False); face(h, sk, hr, must=hr); hat(h, 'pagri', 'f2e8d6'); weapon(h, 'linst')
    else: body(h, sk, DM('f2c868'), sleeve=DM('f2c868'), pants=S('efe4d0'), skirt=(.24, K.KUMAS, 'f2c868', 0), brace=(K.GOLD, 1.05), pad=(K.GOLD, 1.05, .09)); collar(h, K.RUMI, (1.3, .9, .5)); sash(h, 'b02a26', tail=False); disc(h, .82, .055); face(h, sk, hr, must=hr); hat(h, 'babtac', 'e'); weapon(h, 'talwar'); shield(h, 'dhal', 1.1); cape(h, L=.42)
    lift(h, 0.); Y, Z = A.EUP[1], A.EUP[2]
    for p in h.parts:
        P, B = p[0].copy(), p[5].copy(); P[:, 1] += Y; P[:, 2] += Z
        for i in (0, 1): B[np.isin(B[:, i], (TH_R, SH_R, TH_L, SH_L, A.FT_R, A.FT_L)), i] = HIPS
        m.parts.append((P, p[1], p[2], p[3], p[4], B, p[6]))
def mahoutman(s): c = 'bab'; body(s, SK[c], S('f4ead8'), pants=S('f0e4cc'), skirt=(.2, K.CLOTH, 'f4ead8', 0)); sash(s, 1., 1, tail=False); face(s, SK[c], HR[c], must=HR[c]); hat(s, 'pagri', 1., team=1); U_.weapon(s, 'waxe')
def war_elephant(m, kind):
    m.civ = 'bab'
    if kind == 'war': EL.elephant(m, '7f7974', (K.KUMAS, 1., 1), (K.GOLD, 1.05), (K.BRIGAN, (1.15, 1.05, .9), 0), armor=(K.BRIGAN, 1.05)); EL.howdah(m, 'war')
    elif kind == 'gun': EL.elephant(m, '88827c', (K.KUMAS, 1., 1), (K.LEATHER, 1.2), None, tusk=.8); EL.howdah(m, 'gun'); EL.guns(m)
    else: EL.elephant(m, 'a39c96', (K.KUMAS, 'b8281f', 0), (K.RUMI, (1.45, 1.15, .6)), (K.RUMI, (1.5, 1.2, .6), 0)); EL.howdah(m, 'gold', canopy=(K.KUMAS, 1., 1)); m.flag_ = 0
    EL.mahout(m, mahoutman); ele_rider(m, kind)
    if kind == 'war':
        with m.on(HB): m.rod((.24, EL.FLOOR + .1, -.5), (.24, EL.FLOOR + 1.15, -.56), .014, K.BEAM, .7, seg=5); m.ball(.03, 0.24, EL.FLOOR + 1.17, -.56, 7, 5, K.GOLD, 1.1); f = lambda u, v: np.stack([.25 + u * .46, EL.FLOOR + 1.13 - v * .4 * (1 - u * .5) - .1 * u, -.56 - .03 * np.sin(u * 4)], 1); [(m.swaygrid(f, 4, 2, K.KUMAS, sg, team=1), m.armali(-1, f, 4, 2, .425, EL.FLOOR + .93, .15, sg)) for sg in (-1, 1)]
def uniq(m, c, n):
    sk, hr = SK[c], HR[c]; m.civ = c; up = lambda: m.at(0, SEAT, 0)
    if c == 'sel' and n == 1: body(m, sk, DM('c9a040'), sleeve=CH, pants=S('efe2c8'), boots='b04a2a', skirt=(.4, K.KUMAS, 'c9a040', 0, .06), pad=(K.GOLD, 1., .09), brace=(K.GOLD, .95), fat=1.05); m.loft([(0, .9, .01, .17, .118, CHEST), (0, .82, .012, .172, .122, CHEST), (0, .71, .008, .142, .112, CHEST)], 16, K.LAMELLAR, 1.1, cap=False); disc(m); sash(m, 1., 1); face(m, sk, hr, must=hr, style='long'); hat(m, 'migfer', 1.1, team=1); weapon(m, 'gurz'); shield(m, 'selk'); scab(m, '1f6f74')
    elif c == 'sel' and n == 2:
        horse(m, '3a2a22', '120e0c', barding=(K.LAMELLAR, 1., 0), armor=True)
        with up(): body(m, sk, LM, sleeve=CH, pants=CH, boots='a8442c', skirt=(.22, K.LAMELLAR, 1., 0), pad=(K.GOLD, 1., .09), brace=(K.STEEL, 1.1)); disc(m); sash(m, 'd9a441', tail=False); face(m, sk, hr, must=hr, beard=(hr, .7)); hat(m, 'migfer', 1.1, team=1); cape(m, L=.45); weapon(m, 'kargi'); shield(m, 'selk'); flagpole(m, .85, .28, .32)
    elif c == 'sel' and n == 3: body(m, sk, BR('6a4a34'), sleeve=DM(1., 1), pants=S('9a8260'), boots='6a3a20', skirt=(.3, K.KUMAS, 1., 1), brace=(K.LEATHER, .8)); sash(m, 'd9a441'); face(m, sk, hr, must=hr, beard=(hr, .5)); hat(m, 'sarik', 'e8dcc4'); weapon(m, 'xbow'); m.box(.09, .16, .06, .16, .48, -.02, K.LEATHER, '7a4a2a', bone=(HIPS, HIPS, 1), bev=.012); q_ = [m.rod((.13 + i * .02, .6, -.02), (.13 + i * .02, .7, -.02), .006, K.BEAM, 1.2, seg=4, bone=(HIPS, HIPS, 1)) for i in range(4)]
    elif c == 'sel': body(m, sk, (K.LEATHER, '4a2c20', 0), sleeve=(K.LEATHER, '5a3626', 0), pants=S('6a4a38'), boots='3a2418', skirt=(.4, K.LEATHER, '4a2c20', 0, .05), brace=(K.STEEL, .9), gloves=(K.LEATHER, '3a2418')); sash(m, 1., 1); face(m, sk, hr, must=hr); hat(m, 'cicak', .9); weapon(m, 'neft'); _bag(m); [(m.ball(.052, x, .57, .13, 9, 7, K.TURKUAZ, 1.1, bone=(HIPS, HIPS, 1)), m.rod((x, .61, .13), (x, .645, .13), .02, K.GOLD, 1., .026, 7, bone=(HIPS, HIPS, 1))) for x in (-.1, .09)]
    elif c == 'mog' and n == 1:
        horse(m, 'b89468', '3a281c')
        with up(): body(m, sk, (K.LEATHER, '8a4a2c', 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .8, 0), boots='4a2c1c', skirt=(.24, K.CLOTH, 1., 1), belt=('c8903c', K.LEATHER), pad=(K.LAMELLAR, '9a6a48', .085), brace=(K.LEATHER, .9)); lapel(m, 'c9a24a', K.GOLD, 1); face(m, sk, hr, must=hr, style='braid'); hat(m, 'mbork', '3a2c22'); weapon(m, 'bow', 'L'); quiver(m, 'a83a22'); scab(m, '4a2a1c')
    elif c == 'mog' and n == 2:
        horse(m, '1e1a18', '0c0a08', barding=(K.LAMELLAR, '7a3a26', 0), armor=True)
        with up(): body(m, sk, (K.LAMELLAR, .55, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .7, 0), boots='2a1a12', skirt=(.24, K.LAMELLAR, .55, 0), belt=('d8a030', K.GOLD), pad=(K.LAMELLAR, .55, .098), brace=(K.GOLD, .9)); disc(m, .83, .05); face(m, sk, hr, must=hr, style='braid'); hat(m, 'mmig', .7); cape(m, L=.5, fur='2a211b'); weapon(m, 'kilic'); shield(m, 'moglk'); flagpole(m, .9, .26, .3, tassel=True)
    elif c == 'mog' and n == 3: body(m, sk, (K.LAMELLAR, '8a3a26', 0), sleeve=(K.CLOTH, 1., 1), pants=S('5a4a3c'), boots='3a2218', skirt=(.44, K.LAMELLAR, '8a3a26', 0, .06), belt=('d8a030', K.GOLD), pad=(K.LAMELLAR, '8a3a26', .1), brace=(K.STEEL, 1.), fat=1.1); disc(m, .83, .05); face(m, sk, hr, must=hr, beard=(hr, .45), style='braid'); hat(m, 'mmig', 1.05, team2=0); weapon(m, 'guandao')
    elif c == 'mog':
        horse(m, 'd8c8ac', '8a745c')
        with up(): body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=(K.LEATHER, .9, 0), boots='5a3420', skirt=(.26, K.KUMAS, 1., 1), belt=('c8903c', K.LEATHER), pad=(K.HAIR, '7a5236', .085), brace=(K.LEATHER, 1.2), gloves=(K.LEATHER, '8a5a34')); lapel(m, 'c9a24a', K.GOLD, 1); face(m, sk, hr, must=hr, beard=(hr, .4), style='braid'); hat(m, 'mbork', 'b06a34'); weapon(m, 'knife'); weapon(m, 'eagle', 'L')
    elif c == 'cin' and n == 1: body(m, sk, BR(1., 1), sleeve=(K.CLOTH, 'b8402c', 0), pants=S('d8ccb0'), boots='1c1a1c', skirt=(.34, K.CLOTH, 'b8402c', 0, .05), brace=(K.LEATHER, '3a2a22')); sash(m, 'e0b850', tail=False); disc(m, .83, .046); face(m, sk, hr, must=hr); hat(m, 'fanyang', 'b8402c'); weapon(m, 'huochong'); _bag(m); [m.ball(.02, x, .72 + .03 * i, .122, 6, 5, K.BEAM, 'd0a060', sy=1.5, bone=(CHEST, CHEST, 1)) for i, x in enumerate((-.07, -.02, .03, .08))]
    elif c == 'cin' and n == 2: body(m, sk, DM('e0b040'), sleeve=DM('e0b040'), pants=S('2a2830'), boots='15130f', skirt=(.46, K.KUMAS, 'e0b040', 0, .07), brace=(K.LEATHER, '1c1a1c')); badge(m, .83, .1, tint2='a8241c'); sash(m, 1., 1); face(m, sk, hr, must=hr); hat(m, 'jin'); cape(m, L=.46, w=.14); weapon(m, 'xiu'); scab(m, '15110f', .02)
    elif c == 'cin' and n == 3: body(m, sk, (K.LAMELLAR, .9, 0), sleeve=(K.CLOTH, 1., 1), pants=S('4a4a58'), boots='1c1a1c', skirt=(.3, K.LAMELLAR, .9, 0), pad=(K.LAMELLAR, .9, .09), brace=(K.STEEL, .95), fat=1.06); sash(m, 1., 1); face(m, sk, hr, must=hr, beard=(hr, .5)); hat(m, 'mingmig', .95); weapon(m, 'langxian')
    elif c == 'cin': body(m, sk, (K.CLOTH, 1., 1), sleeve=S('d8ccb0'), pants=S('6a5a4a'), boots='1c1a1c', skirt=(.26, K.CLOTH, 1., 1), over=(.2, K.LEATHER, '6a3a24', 0), brace=(K.LEATHER, '3a2a22')); sash(m, 'c23a28', tail=False); face(m, sk, hr); hat(m, 'tophane', 'c23a28'); weapon(m, 'chuko'); quiver(m, '7a1f1a')
    elif c == 'bab' and n == 1: war_elephant(m, 'war')
    elif c == 'bab' and n == 2:
        horse(m, 'ece6da', 'c0b6a6', barding=(K.KUMAS, 1., 1), armor=True)
        with up(): body(m, sk, CH, sleeve=CH, pants=S('b02a26'), boots='b8622c', skirt=(.24, K.KUMAS, 'f0c050', 0), brace=(K.GOLD, 1.05), pad=(K.STEEL, 1.15, .088)); [disc(m, .82, .056), disc(m, .8, .04, -.095), disc(m, .8, .04, .095)]; sash(m, 'f0e6d4', tail=False); face(m, sk, hr, must=hr, beard=(hr, .75)); hat(m, 'zirh', 1.15); cape(m, L=.45); weapon(m, 'kargi'); shield(m, 'dhal', 1.1)
    elif c == 'bab' and n == 3: body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=S('efe4d0'), boots='b8622c', skirt=(.42, K.KUMAS, 1., 1, .085), brace=(K.LEATHER, 1.)); sash(m, 'f0c050'); lapel(m, 'f0e6d4', K.CLOTH, 1); face(m, sk, hr, must=hr); hat(m, 'pagri', 'f2e8d6'); weapon(m, 'jezail'); _bag(m)
    else: body(m, sk, CH, sleeve=S('f0902c'), pants=S('f4ead8'), boots='8a3a22', skirt=(.42, K.CLOTH, 'f0902c', 0, .09), brace=(K.GOLD, 1.05), pad=(K.STEEL, 1.1, .085), fat=1.06); disc(m, .82, .055); sash(m, 1., 1); face(m, sk, hr, must=hr, beard=(hr, .95)); _mustache(m, hr); hat(m, 'safran', 'f0902c'); weapon(m, 'khanda'); m.box(.026, .1, .05, -.1, .66, .125, K.GOLD, 1.05, bone=(HIPS, HIPS, 1), bev=.006)
def hero(m, c, n):
    sk, hr = SK[c], HR[c]; m.civ = c; up = lambda: m.at(0, SEAT, 0)
    if c == 'sel' and n == 1: # Alparslan: Malazgirt'te aklar giymiş, kır atıyla
        horse(m, 'f2eee6', 'd8d0c4', barding=(K.KUMAS, '1f7f84', 0), armor=True)
        with up(): body(m, sk, LM, sleeve=DM('f4eee2'), pants=S('efe6d4'), boots='b04a2a', skirt=(.26, K.KUMAS, 'f4eee2', 0), pad=(K.GOLD, 1.1, .094), brace=(K.GOLD, 1.05)); disc(m, .82, .06); sash(m, 1., 1, tail=False); face(m, sk, '5a3a24', beard=('5a3a24', 1.1), must='5a3a24', style='long'); _mustache(m, '5a3a24'); hat(m, 'kulah', 'f0e6d2'); cape(m, L=.54, fur='f0e8dc'); weapon(m, 'gurz'); shield(m, 'selk')
    elif c == 'sel' and n == 2: # Melikşah: av tutkunu sultan, yaylı
        horse(m, '6a3a22', '1a100c', barding=(K.KUMAS, 'c9a040', 0), armor=False)
        with up(): body(m, sk, DM('7a1f3a'), sleeve=DM('7a1f3a'), pants=S('efe2c8'), boots='c89030', skirt=(.26, K.KUMAS, '7a1f3a', 0), brace=(K.GOLD, 1.05), pad=(K.HAIR, '5a4030', .092)); collar(m, K.RUMI, (1.3, 1.05, .6)); sash(m, 'e0b040', tail=False); face(m, sk, hr, beard=(hr, .9), must=hr, style='long'); hat(m, 'melik'); cape(m, L=.5, fur='5a4030'); weapon(m, 'bow', 'L'); quiver(m, '1f6f74')
    elif c == 'sel': body(m, sk, DM('1c7f86'), sleeve=DM('1c7f86'), pants=S('efe2c8'), boots='c89030', skirt=(.44, K.KUMAS, '1c7f86', 0, .03), over=(.5, K.RUMI, (1.25, 1.0, .55), 0), brace=(K.GOLD, 1.05), pad=(K.GOLD, 1.1, .09), fat=1.03); collar(m); sash(m, 1., 1); face(m, sk, '3a261a', beard=('3a261a', 1.0), must='3a261a', style='long'); hat(m, 'dilimtac'); cape(m, L=.66, fur='efe6d8'); weapon(m, 'kilic'); shield(m, 'selk'); scab(m, '7a1f1a')
    elif c == 'mog' and n == 1: # Cengiz Han
        horse(m, 'ece4d6', '4a3a2c', barding=(K.LAMELLAR, '8a4a2c', 0), armor=True)
        with up(): body(m, sk, (K.LAMELLAR, GLD, 0), sleeve=DM('2f5f9a'), pants=(K.LEATHER, .8, 0), boots='4a2c1c', skirt=(.26, K.LAMELLAR, GLD, 0), belt=('e0a830', K.GOLD), pad=(K.HAIR, 'e8dccb', .11), brace=(K.GOLD, 1.), fat=1.1); disc(m, .83, .055); face(m, sk, '6a5a4e', beard=('8a7a6c', 1.15), must='6a5a4e', style='braid'); hat(m, 'khan'); cape(m, K.KUMAS, 1., 1, .54, fur='e8dccb'); weapon(m, 'kilic'); shield(m, 'moglk'); flagpole(m, 1.0, .3, .32, tassel=True)
    elif c == 'mog' and n == 2: # Subutay: demir zırhlı, mızraklı
        horse(m, '4a3a30', '14100e', barding=(K.LAMELLAR, .6, 0), armor=True)
        with up(): body(m, sk, (K.LAMELLAR, .5, 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .7, 0), boots='2a1a12', skirt=(.26, K.LAMELLAR, .5, 0), belt=('d8a030', K.GOLD), pad=(K.LAMELLAR, .5, .11), brace=(K.STEEL, 1.1), fat=1.14); disc(m, .83, .06); face(m, sk, hr, beard=(hr, .8), must=hr, style='braid'); hat(m, 'mmig', 1.15); cape(m, L=.5, fur='3a2c22'); weapon(m, 'kargi'); shield(m, 'moglk')
    elif c == 'mog': body(m, sk, DM('efe6d6'), sleeve=DM('efe6d6'), pants=S('a8241c'), boots='3a2218', skirt=(.5, K.KUMAS, 'efe6d6', 0, .025), over=(.5, K.KUMAS, 'a8241c', 0), belt=('e0a830', K.GOLD), pad=(K.HAIR, 'f4ecde', .1), brace=(K.GOLD, 1.), fat=1.26); face(m, sk, hr, beard=(hr, .85), must=hr, style='braid'); hat(m, 'kubi'); cape(m, K.KUMAS, 1., 1, .62, fur='f4ecde'); weapon(m, 'gurz'); collar(m, K.GOLD, 1.1)
    elif c == 'cin' and n == 1: body(m, sk, DM('e8b030'), sleeve=DM('e8b030'), pants=S('a8241c'), boots='15130f', skirt=(.54, K.KUMAS, 'e8b030', 0, .06), fat=1.12, brace=(K.KUMAS, 'a8241c')); badge(m, .84, .11, tint2='a8241c'); [m.ball(.034, X * .17, .9, .05, 9, 6, K.GOLD, 1.2, sz=.6, bone=(CHEST, CHEST, 1)) for X in (-1, 1)]; m.loft([(0, .64, .006, .162, .134, HIPS), (0, .69, .006, .16, .132, HIPS)], 16, K.FLAT, '7a1510', cap=False); [m.box(.03, .034, .012, math.sin(a) * .165, .648, math.cos(a) * .137 + .006, K.FLAT, 'd8e8d0', ry=a, bone=(HIPS, HIPS, 1), bev=.003) for a in np.linspace(-1.4, 1.4, 7)]; face(m, sk, hr, beard=(hr, 1.1), must=hr); hat(m, 'yishan'); cape(m, K.KUMAS, 1., 1, .62); weapon(m, 'xiu')
    elif c == 'cin' and n == 2: # Yongle: altın zırhlı, at sırtında
        horse(m, 'e8e0d0', '3a2e26', barding=(K.BRIGAN, 'a8241c', 0), armor=True)
        with up(): body(m, sk, (K.LAMELLAR, GLD, 0), sleeve=DM('a8241c'), pants=S('a8241c'), boots='1c1612', skirt=(.24, K.LAMELLAR, GLD, 0), pad=(K.LAMELLAR, GLD, .098), brace=(K.GOLD, 1.05), fat=1.08); disc(m, .82, .056); collar(m, K.GOLD, 1.15); sash(m, 1., 1, tail=False); face(m, sk, hr, beard=(hr, 1.25), must=hr); hat(m, 'mingmig', (1.35, 1.08, .55), team2=0); cape(m, K.KUMAS, 1., 1, .52); weapon(m, 'dao'); flagpole(m, .95, .3, .4, tint='e8b030', team=0)
    elif c == 'cin': body(m, sk, BR('2f4f7a'), sleeve=(K.CLOTH, 'a8241c', 0), pants=S('d8ccb0'), boots='1c1a1c', skirt=(.38, K.BRIGAN, '2f4f7a', 0, .055), pad=(K.BRIGAN, '2f4f7a', .096), brace=(K.STEEL, 1.1), fat=1.05); [disc(m, .82, .056), disc(m, .8, .036, -.1), disc(m, .8, .036, .1)]; sash(m, 'e0b850'); face(m, sk, hr, beard=(hr, .8), must=hr); hat(m, 'mingmig', 1.15, team2=0); cape(m, K.KUMAS, 1., 1, .62); backflags(m); weapon(m, 'miao')
    elif n == 1: # Babür Şah
        horse(m, '7a4426', '1a100c', barding=(K.KUMAS, 1., 1), armor=True)
        with up(): body(m, sk, DM('2f7f5a'), sleeve=CH, pants=S('efe4d0'), boots='c89030', skirt=(.26, K.KUMAS, '2f7f5a', 0), pad=(K.STEEL, 1.15, .092), brace=(K.GOLD, 1.05)); [disc(m, .82, .058), disc(m, .8, .04, -.095), disc(m, .8, .04, .095)]; sash(m, 'e0b040', tail=False); face(m, sk, hr, beard=(hr, .95), must=hr); hat(m, 'babtac', 'a'); cape(m, L=.5, fur='6a4a34'); weapon(m, 'talwar'); shield(m, 'dhal', 1.15)
    elif n == 2: war_elephant(m, 'gold')
    else: body(m, sk, DM('f4eee4'), sleeve=DM('f4eee4'), pants=DM('c23a58'), boots='c89030', skirt=(.5, K.KUMAS, 'f4eee4', 0, .11), over=(.3, K.RUMI, (1.3, 1.1, .65), 0), brace=(K.GOLD, 1.1), fat=1.02); collar(m, K.GOLD, 1.1); [m.ball(.012, math.sin(a) * .1, .89 - .06 * math.cos(a), .115 * math.cos(a) + .012, 6, 4, K.FLAT, 'f8f2e6', bone=(CHEST, CHEST, 1)) for a in np.linspace(-1.1, 1.1, 9)]; sash(m, 'e0b040'); face(m, sk, '2a1e18', beard=('2a1e18', 1.1), must='2a1e18'); hat(m, 'babtac', 'c'); cape(m, K.KUMAS, 1., 1, .62); weapon(m, 'talwar'); shield(m, 'dhal', 1.15); scab(m, '2f7f5a')
def model(c, n, m):
    if n[:-1] in ('sword', 'spear', 'arch'): infantry(m, c, n[:-1], int(n[-1]))
    elif n == 'cav1': rider(m, c, 1, dict(sel='kilic', mog='kilic', cin='dao', bab='talwar')[c])
    elif n == 'cav2': rider(m, c, 2, dict(sel='gurz', mog='kargi', cin='kargi', bab='gurz')[c], bard=dict(sel=(K.KUMAS, 1., 1), cin=(K.BRIGAN, 1., 1), bab=(K.LAMELLAR, (1.15, 1.02, .8), 0)).get(c))
    elif n in ('vilm', 'vilf'): villager(m, c, n == 'vilf')
    elif n == 'priest': priest(m, c)
    elif n[:4] == 'hero': hero(m, c, int(n[4:] or 1))
    elif (c, n) == ('bab', 'cat'): war_elephant(m, 'gun')
    else: uniq(m, c, int(n[1]))
def ele(c, n): return c == 'bab' and n in ('u1', 'hero2', 'cat')
def clips(c, n):
    R = lambda w, a: ('ri_' + w, 'rw_' + w, a, 'rdie'); F = lambda w, a: ('i_' + w, 'w_' + w, a, 'die'); FL = lambda w, a: ('fi_' + w, 'fw_' + w, a, 'fdie')
    if n[:4] == 'spea': return F('two', 'heavy') if (c, n) == ('cin', 'spear2') else F('spear', 'thrust')
    if n[:4] == 'arch': return F('bow', 'shoot')
    if n[:4] == 'swor': return F('sword', 'slash')
    if n == 'cav1': return R('sword', 'rslash')
    if n == 'cav2': return R('spear', 'rthrust') if c in ('mog', 'cin') else R('sword', 'rslash')
    if n[:3] == 'vil': return F('tool', 'slash')
    if n == 'priest': return F('staff', 'cast')
    return dict(sel=dict(u1=F('sword', 'slash'), u2=R('spear', 'rthrust'), u3=F('gun', 'gun'), u4=F('tool', 'throw'), hero=R('sword', 'rslash'), hero2=R('bow', 'rshoot'), hero3=F('sword', 'slash')), mog=dict(u1=R('bow', 'rshoot'), u2=R('sword', 'rslash'), u3=F('two', 'heavy'), u4=R('hawk', 'rsal'), hero=R('sword', 'rslash'), hero2=R('spear', 'rthrust'), hero3=F('sword', 'slash')),
        cin=dict(u1=F('gun', 'gun'), u2=F('two', 'heavy'), u3=F('spear', 'thrust'), u4=F('gun', 'gun'), hero=F('sword', 'slash'), hero2=R('sword', 'rslash'), hero3=F('two', 'heavy')), bab=dict(u1=FL('bow', 'fgore_bow'), u2=R('spear', 'rthrust'), u3=F('gun', 'gun'), u4=F('two', 'heavy'), cat=FL('gun', 'fgun'), hero=R('sword', 'rslash'), hero2=FL('sword', 'fgore_sword'), hero3=F('sword', 'slash')))[c][n]
