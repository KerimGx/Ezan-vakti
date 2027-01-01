"""Çağlara yayılan dört yeni birlik (u5 Oba, u6 Beylik, u7 Kale, u8 Cihan): on devletin hepsi burada."""
import units as U_, units2 as U2
from units import *
from units import _band, _bag, _javs, _mustache, _coil
from units2 import trim, lapel, cross, sash, badge, disc, scab, scarfw, collar, flagpole, CH, LM, GLD, S, DM, BR
import sculpt as C
from sculpt import ell, chain, U, mir, both, grow, st
import beasts as B_, anim as A
KEYS = ('u5', 'u6', 'u7', 'u8')
F_ = lambda w, a: ('i_' + w, 'w_' + w, a, 'die'); R_ = lambda w, a: ('ri_' + w, 'rw_' + w, a, 'rdie')
CLIPS = dict(
    osm=(F_('sword', 'slash'), R_('spear', 'rthrust'), F_('bow', 'shoot'), F_('sword', 'slash')), gok=(F_('spear', 'throw'), F_('two', 'heavy'), F_('sword', 'slash'), R_('spear', 'rthrust')),
    vik=(F_('sword', 'slash'), F_('spear', 'throw'), F_('spear', 'thrust'), F_('sword', 'slash')), biz=(F_('tool', 'throw'), F_('spear', 'thrust'), R_('bow', 'rshoot'), F_('sword', 'slash')),
    ing=(F_('sword', 'slash'), F_('sword', 'slash'), F_('two', 'heavy'), R_('sword', 'rslash')), jap=(F_('two', 'heavy'), F_('two', 'heavy'), R_('bow', 'rshoot'), F_('two', 'heavy')),
    sel=(F_('sword', 'slash'), F_('sword', 'slash'), R_('bow', 'rshoot'), F_('two', 'heavy')), mog=(F_('spear', 'thrust'), R_('spear', 'rthrust'), F_('tool', 'throw'), F_('sword', 'slash')),
    cin=(F_('sword', 'slash'), F_('two', 'heavy'), R_('gun', 'rgun'), F_('two', 'heavy')), bab=(F_('bow', 'shoot'), F_('dual', 'dual'), F_('spear', 'thrust'), R_('gun', 'rgun')))
def clips(c, n): return CLIPS[c][int(n[1]) - 5]
# --- başlıklar
def plume(m, a, b, w, t, team=0, k=5, spread=.0, mat=K.CLOTH):
    """yelpaze gibi açılan tüy demeti: a kökü, b ucu"""
    a, b = np.array(a, float), np.array(b, float)
    for i in range(k): u = (i - (k - 1) / 2) / max(1, (k - 1) / 2); e = b + (u * spread, -abs(u) * spread * .35, 0); mid = a * .45 + e * .55 + (u * spread * .12, .01, 0); m.loft([(*a, w * .3, .006), (*mid, w, .009), (*(a * .12 + e * .88), w * .85, .008), (*e, w * .15, .004)], 6, mat, t if i % 2 == 0 else tuple(col(t) * .86), team=team)
OWN = 'dervis solak serden boz otag spektakel saray armet dizbagi topuz hatamoto candar maske kaplan gonca bhil bez'.split()
BASE = dict(otag='lamhelm', spektakel='spangen', dizbagi='great', hatamoto='kabuto', maske='mmig')
U2HAT = 'sarik sarbus migfer kulah dilimtac melik mbork mmig khan kubi fanyang mingmig tophane daot jin yishan pagri safran zirh babtac dupatta yasmak bogtak'.split()
def hat(m, kind, tint=1., team=0, team2=1):
    q = m.q > .6
    if kind not in OWN: return (U2 if kind in U2HAT else U_).hat(m, kind, tint, team, team2)
    if kind in BASE: (U2 if BASE[kind] in U2HAT else U_).hat(m, BASE[kind], 1.1 if kind == 'dizbagi' else tint, team2=0 if kind in ('otag', 'maske') else 1)
    with m.on(HEAD), heads.seat(m):
        if kind == 'dervis': m.lathe([(.119, .03), (.13, .055), (.128, .1), (.116, .115)], 14, K.CLOTH, tint, team=team); m.lathe([(.112, .09), (.1, .19), (.078, .27), (.03, .3), (0, .302)], 14, K.FELT, 'e8dcc2')
        elif kind == 'solak': # solak üsküfü: altın çember, sırma alınlık, kocaman ak tüy yelpazesi
            m.lathe([(.117, .025), (.121, .085)], 16, K.GOLD, 1.1); m.lathe([(.116, .08), (.115, .2), (.1, .28), (.05, .315), (0, .32)], 16, K.FELT, 'f4ecda'); m.loft([(0, .25, -.05, .09, .05), (0, .22, -.13, .085, .03), (0, .08, -.15, .08, .018), (0, -.03, -.145, .075, .012)], 12, K.FELT, 'f0e6d2'); m.box(.04, .13, .018, 0, .07, .112, K.GOLD, 1.15, bev=.006); plume(m, (0, .18, .118), (0, .5, .05), .036, (1.5, 1.46, 1.38), k=7 if q else 3, spread=.17); m.ball(.018, 0, .19, .124, 7, 5, K.FLAT, (.2, 1.0, .5))
        elif kind == 'serden': # serdengeçti: kızıl kavuk, ak tülbent, turna çelengi
            [m.lathe([(.112, y), (.142 - .006 * i, y + .02), (.112, y + .042)], 14, K.CLOTH, 1.08 - .06 * (i % 2), rot=.3 * i) for i, y in enumerate((.02, .05, .08))]; m.lathe([(.108, .09), (.11, .17), (.092, .25), (.05, .285), (0, .29)], 14, K.CLOTH, 'c02822'); m.ball(.022, 0, .09, .14, 7, 5, K.GOLD, 1.1); [feather(m, (X * .03, .1, .13), (X * (.09 + .03 * i), .42 - .05 * i, .07 - .03 * i), .03, i) for X in (-1, 1) for i in range(2)]
        elif kind == 'boz': # bozkır külahı: kulaklıklı keçe
            m.lathe([(.12, .0), (.13, .035), (.126, .07)], 14, K.HAIR, tint); m.lathe([(.121, .06), (.106, .16), (.055, .245), (0, .26)], 12, K.FELT, 'b89a70'); [m.loft([(X * .115, .03, -.01, .02, .045), (X * .122, -.07, -.015, .016, .038), (X * .116, -.13, -.01, .006, .02)], 7, K.HAIR, tint) for X in (-1, 1)]; m.ball(.018, 0, .265, 0, 6, 5, K.CLOTH, 1., team=1)
        elif kind == 'otag': # otağ muhafızı: altın çemberli dilimli tolga, at kuyruğu sorguç
            m.lathe([(.126, .045), (.134, .06), (.126, .08)], 16, K.GOLD, 1.12); m.box(.03, .1, .016, 0, .05, .122, K.GOLD, 1.1, bev=.005); m.loft([(0, .3, 0, .02, .02), (0, .4, -.02, .055, .055), (0, .33, -.13, .055, .05), (0, .15, -.18, .045, .035), (0, .02, -.18, .012, .01)], 8, K.HAIR, 1.15, team=1)
        elif kind == 'spektakel': # Jomsburg tolgası: altın gözlük, zincir ense, alın kuşağı
            m.lathe([(.125, .055), (.132, .07), (.123, .09)], 16, K.GOLD, 1.1); m.box(.018, .02, .24, 0, .185, -.005, K.GOLD, 1.1, bev=.004); m.loft([(0, -.03, .004, .124, .12), (0, -.11, .0, .14, .132), (0, -.16, 0, .165, .14)], 14, K.CHAIN, 1.05, cap=False)
        elif kind == 'saray': # ekskubitor: altın miğfer, tavus tüyü ibik, yanaklıklar
            m.lathe([(.121, .0), (.124, .05), (.113, .12), (.07, .175), (0, .195)], 16, K.GOLD, tint); m.lathe([(.124, .0), (.146, .012), (.124, .035)], 14, K.GOLD, .85); m.loft([(0, .0, -.01, .122, .122), (0, -.09, -.01, .142, .13)], 12, K.LAMELLAR, (1.3, 1.05, .5), arc=(.15, .85), cap=False); [m.box(.02, .1, .07, X * .112, -.09, .045, K.GOLD, .95, bev=.006) for X in (-1, 1)]
            n = 9 if q else 5; [m.box(.03, .15 - abs(i / (n - 1) - .4) * .06, .27 / n + .008, 0, .17 - .055 * abs(i / (n - 1) - .42) * 2, .13 - .3 * i / (n - 1), K.HAIR, (.75, .28, .8), bev=.007) for i in range(n)]; m.box(.034, .03, .27, 0, .165, -.02, K.GOLD, 1.1, bev=.004)
        elif kind == 'armet': # kapalı şövalye tolgası: sivri vizör
            m.lathe([(.122, -.12), (.13, -.02), (.128, .06), (.105, .135), (.05, .18), (0, .19)], 16, K.STEEL, tint); m.loft([(0, -.09, .06, .1, .06), (0, -.03, .075, .108, .085), (0, .03, .06, .114, .078), (0, .075, .045, .106, .07)], 12, K.STEEL, tint * 1.06 if isinstance(tint, float) else tint, arc=(-.27, .27), cap=False); m.rod((0, -.03, .13), (0, -.035, .185), .045, K.STEEL, tint, .012, 8); m.box(.15, .012, .02, 0, .035, .128, K.FLAT, '080606', bev=0); m.box(.016, .06, .24, 0, .14, -.01, K.STEEL, .95, bev=.005); [m.ball(.016, X * .125, .03, .02, 7, 5, K.GOLD, 1.1) for X in (-1, 1)]; m.loft([(0, -.1, -.004, .125, .12), (0, -.165, 0, .16, .13)], 14, K.STEEL, tint, cap=False)
        elif kind == 'dizbagi': # turnuva tolgası: taç, altın aslan, dalgalanan örtü
            m.lathe([(.128, .1), (.14, .12), (.13, .15)], 16, K.CLOTH, 1., team=1); m.lathe([(.128, .105), (.136, .118), (.127, .13)], 16, K.GOLD, 1.15); [m.cone(.02, .05, math.sin(a) * .13, .12, math.cos(a) * .13, 4, K.GOLD, 1.2) for a in np.linspace(0, 2 * pi, 9)[:-1]]
            m.loft([(0, .16, -.06, .05, .04), (0, .22, -.02, .05, .055), (0, .28, .02, .042, .045), (0, .3, .05, .03, .03)], 9, K.GOLD, 1.15); m.ball(.048, 0, .33, .05, 9, 7, K.GOLD, 1.2); m.ball(.022, 0, .315, .1, 7, 5, K.GOLD, 1.25); [m.ball(.015, X * .035, .375, .035, 5, 4, K.GOLD, 1.2) for X in (-1, 1)]; m.rod((0, .2, -.07), (0, .36, -.13), .012, K.GOLD, 1.1, .016, 6)
            [m.loft([(X * .04, .1, -.12, .05, .02), (X * .08, -.03, -.17, .06, .016), (X * .1, -.18, -.2, .045, .012), (X * .13, -.27, -.2, .012, .006)], 7, K.CLOTH, 1. if X < 0 else 1.05, team=1 if X < 0 else 0) for X in (-1, 1)]
        elif kind == 'topuz': m.ball(.03, 0, .165, -.05, 7, 6, K.HAIR, '1a1614'); m.rod((0, .125, -.06), (0, .16, -.05), .02, K.HAIR, '1a1614', .026, 6); m.rod((0, .15, -.055), (0, .158, -.052), .031, K.CLOTH, 1., seg=8, team=1)
        elif kind == 'hatamoto': # tören tolgası: yüksek altın hilal, demir yüz maskesi
            [(m.rod((X * .03, .11, .12), (X * .16, .25, .115), .017, K.GOLD, 1.2, .017, 6), m.rod((X * .16, .25, .115), (X * .17, .42, .09), .017, K.GOLD, 1.2, .003, 6)) for X in (-1, 1)]; m.ball(.036, 0, .1, .128, 10, 6, K.GOLD, 1.25, sz=.4); m.loft([(0, -.11, .05, .06, .06), (0, -.075, .06, .082, .066), (0, -.035, .055, .092, .07)], 10, K.STEEL, .35, arc=(-.3, .3), cap=False); m.rod((0, -.04, .124), (0, -.055, .142), .016, K.STEEL, .35, .01, 6); m.box(.05, .012, .012, 0, -.085, .118, K.FLAT, 'e8dcc8', bev=0)
        elif kind == 'candar': # altın kakmalı saray miğferi, tuğ sorguç
            m.lathe([(.12, .0), (.123, .06), (.112, .12), (.07, .2), (.022, .27), (.012, .33), (0, .34)], 16, K.GOLD, tint); [m.lathe([(.125, y), (.131, y + .012), (.124, y + .024)], 16, K.TURKUAZ if y > .05 else K.GOLD, 1.1) for y in (.01, .07)]; m.loft([(0, .02, -.01, .122, .122), (0, -.08, -.015, .134, .128), (0, -.14, -.015, .155, .138)], 14, K.CHAIN, (1.25, 1.05, .6), arc=(.14, .86), cap=False); plume(m, (0, .1, .12), (0, .38, .1), .03, '2a2220', k=3, spread=.05); m.ball(.02, 0, .1, .128, 7, 5, K.FLAT, (.2, .9, 1.))
        elif kind == 'maske': # kebteül: konik demir tolga, demir yüz, kara at kuyruğu
            m.loft([(0, -.1, .055, .058, .058), (0, -.05, .066, .08, .066), (0, .0, .066, .09, .066), (0, .035, .06, .095, .066)], 12, K.STEEL, .55, arc=(-.3, .3), cap=False); [m.box(.034, .012, .012, X * .034, .003, .127, K.FLAT, '080606', bev=0) for X in (-1, 1)]; m.box(.04, .008, .012, 0, -.055, .127, K.FLAT, '080606', bev=0); m.rod((0, -.005, .13), (0, -.032, .146), .012, K.STEEL, .6, .012, 6)
        elif kind == 'kaplan': # kaplan başlığı: kulaklar, çizgiler, dişler
            t = 'd8902c'; heads.hood(m, 'kaplan', K.FELT, t, 0, .024, low=.15, hole=((0, -.02, .125), (.076, .088, .095))); [m.ball(.034, X * .085, .165, -.005, 7, 6, K.FELT, t) for X in (-1, 1)]; [m.ball(.018, X * .085, .168, .02, 6, 5, K.FELT, 'f0d8b0') for X in (-1, 1)]
            for a in (-.9, -.45, 0, .45, .9): p = [(math.sin(a) * .1, .1 + .055 * math.cos(a), .085 * math.cos(a) + .02), (math.sin(a) * .115, .135 + .03 * math.cos(a), -.01), (math.sin(a) * .1, .1, -.1)]; [m.rod(u, v, .012, K.FLAT, '1c120c', .009, 4) for u, v in zip(p, p[1:])]
            [m.ball(.014, X * .04, .125, .108, 6, 5, K.FLAT, 'f4e8a0') for X in (-1, 1)]; [m.ball(.007, X * .04, .126, .121, 5, 4, K.FLAT, '0c0808') for X in (-1, 1)]; [m.cone(.008, -.03, X * .035, .085, .118, 4, K.FLAT, 'f8f0e0') for X in (-1, 1)]
        elif kind == 'gonca': # Urdubeygi: tüylü saray başlığı ve örtü
            m.lathe([(.119, .03), (.128, .05), (.122, .1), (.09, .17), (.03, .2), (0, .202)], 14, K.KUMAS, tint, team=team); m.lathe([(.122, .035), (.132, .05), (.122, .07)], 16, K.GOLD, 1.12); plume(m, (0, .14, .1), (.02, .4, .04), .032, 'f4ecdc', k=3, spread=.06); m.ball(.018, 0, .12, .12, 7, 5, K.FLAT, (.9, .15, .25)); m.loft([(0, .1, -.05, .105, .08), (0, .0, -.07, .12, .08), (0, -.16, -.1, .14, .06), (0, -.32, -.115, .15, .045)], 12, K.CLOTH, 'f0dcc4', arc=(.24, .76), cap=False)
        elif kind == 'bhil': [m.lathe([(.112, y), (.14 - .01 * i, y + .022), (.112, y + .044)], 12, K.CLOTH, tint if i % 2 else tuple(col(tint) * .85), rot=.2 * i) for i, y in enumerate((.03, .065, .1))]; m.ball(.1, 0, .11, -.01, 10, 6, K.CLOTH, tint, sy=.55); m.loft([(-.09, .08, -.07, .03, .02), (-.12, -.04, -.1, .032, .014), (-.13, -.15, -.09, .012, .006)], 6, K.CLOTH, tint); feather(m, (.08, .1, .06), (.12, .31, .0), .024, 1)
        elif kind == 'bez': m.lathe([(.12, .045), (.127, .062), (.12, .082)], 12, K.CLOTH, tint, team=team); m.loft([(0, .06, -.118, .02, .012), (.02, -.02, -.15, .022, .008), (.03, -.09, -.16, .01, .004)], 5, K.CLOTH, tint, team=team)
# --- silahlar
def weapon(m, kind, hand='R', tint=1.):
    b = (A.HC if kind in U_.ATILAN else WR) if hand == 'R' else WL; x = -.2 if hand == 'R' else .2; q = m.q > .6; own = True
    def blade(L, w, y=0, curve=0., z0=.05, t=.02, tip=.12, n=6, belly=0.):
        P = [(y + curve * (i / n) ** 2 * L, z0 + L * i / n) for i in range(n + 1)]; W = [w * (1 + belly * math.sin(pi * min(1, (i / n) * 1.1))) * (1 if i < n else tip) * (.72 if i == n - 1 else 1) for i in range(n + 1)]
        for (a, c), (d, e), wa, wb in zip(P, P[1:], W, W[1:]):
            for sg in (-1, 1): m.add([[sg * t / 2, a, c], [0, a + wa / 2, c], [0, d + wb / 2, e], [sg * t / 2, d, e], [0, a - wa / 2, c], [0, d - wb / 2, e]], [[sg, .2, 0], [sg * .5, 1, 0], [sg * .5, 1, 0], [sg, .2, 0], [sg * .5, -1, 0], [sg * .5, -1, 0]], [[0, c], [w, c], [w, e], [0, e], [w, c], [w, e]], [[0, 1, 2], [0, 2, 3], [0, 3, 5], [0, 5, 4]], K.STEEL, tint=1.28)
    def ay(z, w, h, g=1.2): # hilal ağızlı balta demiri
        p = [(-.02, -.045), (-.02, .045)] + [(-w * (.62 + .38 * math.cos(a)), h * math.sin(a)) for a in np.linspace(1.15, -1.15, 7)]
        for sg in (-1, 1): m.add([[sg * (.016 if i < 2 else .003), a, z + b_] for i, (a, b_) in enumerate(p)], [[sg, -.1, 0]] * len(p), [[a, b_] for a, b_ in p], [[0, i, i + 1] for i in range(1, len(p) - 1)], K.STEEL, tint=g)
        m.box(.036, .06, .1, 0, -.03, z, K.STEEL, .7, bev=.005)
    with m.on(b), m.at(x, .54, 0):
        if kind == 'pala': m.rod((0, 0, -.06), (0, 0, .05), .017, K.LEATHER, .5, seg=6); m.box(.026, .14, .026, 0, -.07, .05, K.GOLD, bev=.006); m.ball(.024, 0, -.02, -.07, 7, 5, K.GOLD); blade(.54, .078, 0, .22, .06, .026, .25, 6, .45)
        elif kind == 'aybalta': m.rod((0, 0, -.36), (0, 0, .62), .019, K.BEAM, '7a4a2a', seg=6); ay(.5, .24, .19); m.rod((0, .02, .5), (0, .1, .5), .02, K.STEEL, .9, .006, 5); m.rod((0, 0, .6), (0, 0, .7), .018, K.STEEL, 1.1, .003, 5); q and m.loft([(0, 0, .4, .01, .01), (0, -.05, .36, .025, .025), (0, -.12, .33, .012, .012)], 6, K.HAIR, '2a201c')
        elif kind == 'teber': m.rod((0, 0, -.45), (0, 0, .68), .02, K.BEAM, '5a2a1c', seg=7); ay(.52, .27, .23, (1.35, 1.2, .8)); m.rod((0, .02, .52), (0, .17, .56), .024, K.GOLD, 1.1, .004, 5); m.rod((0, 0, .66), (0, 0, .86), .024, K.STEEL, 1.15, .003, 5); [m.rod((0, 0, z), (0, 0, z + .03), .028, K.GOLD, 1.05, seg=8) for z in (.4, .62, -.42)]
        elif kind == 'zipkin': m.rod((0, 0, -.5), (0, 0, .6), .015, K.BEAM, '9a7046', seg=6); m.rod((0, 0, .58), (0, 0, .86), .012, K.STEEL, 1., .008, 5); m.rod((0, 0, .9), (0, 0, .8), .004, K.STEEL, 1.2, .034, 4); [m.rod((0, s * .034, .79), (0, s * .05, .74), .009, K.STEEL, 1.1, .003, 4) for s in (-1, 1)]; [m.rod((0, .02 * math.cos(z * 40), z), (0, .02 * math.cos((z + .05) * 40), z + .05), .007, K.HAY, 1., seg=3) for z in np.arange(.2, .6, .05)]
        elif kind == 'sapan': # taş dolu sapan
            [m.rod((X * .008, 0, .0), (X * .02, -.06, .2), .006, K.HAY, .9, seg=3) for X in (-1, 1)]; [m.rod((X * .02, -.06, .2), (X * .035, -.16, .34), .006, K.HAY, .9, seg=3) for X in (-1, 1)]; m.ball(.05, 0, -.19, .37, 8, 6, K.LEATHER, '7a4a2a', sy=.7); m.ball(.038, 0, -.165, .37, 7, 6, K.ROCK, 1.1)
        elif kind == 'menavl': m.rod((0, 0, -.5), (0, 0, .86), .024, K.BEAM, '8a5a34', seg=7); blade(.34, .085, 0, 0, .86, .026, .06, 5, .35); m.rod((0, 0, .8), (0, 0, .88), .034, K.STEEL, .85, seg=8); m.rod((0, 0, -.5), (0, 0, -.6), .022, K.STEEL, .9, .004, 5)
        elif kind == 'uzunbicak': m.rod((0, 0, -.06), (0, 0, .05), .016, K.LEATHER, '4a2a1a', seg=6); m.box(.024, .06, .02, 0, -.03, .05, K.STEEL, .9, bev=.004); blade(.38, .058, 0, 0, .055, .022, .1, 5, .1)
        elif kind == 'nodachi': m.rod((0, 0, -.3), (0, 0, .08), .018, K.LEATHER, '7a1c1c', seg=6); m.rod((0, 0, .075), (0, 0, .09), .046, K.GOLD, 1.1, seg=10); m.rod((0, 0, -.3), (0, 0, -.33), .024, K.GOLD, 1.1, seg=7); blade(.98, .066, 0, .13, .09, .024)
        elif kind == 'bo': m.rod((0, 0, -.72), (0, 0, .78), .019, K.BEAM, 'a87a44', seg=7); [m.rod((0, 0, z), (0, 0, z + .05), .024, K.STEEL, .9, seg=7) for z in (-.72, .73)]
        elif kind == 'ucgoz': # üç namlulu tunç el topu
            m.rod((0, 0, -.42), (0, 0, .1), .02, K.BEAM, '7a4826', seg=7); [m.rod((math.sin(a) * .026, math.cos(a) * .026, .08), (math.sin(a) * .026, math.cos(a) * .026, .46), .022, K.STEEL, .6, .02, 8) for a in (0, 2.09, 4.19)]; [m.rod((0, 0, z), (0, 0, z + .03), .054, K.GOLD, 1., seg=10) for z in (.09, .25, .42)]
        elif kind == 'modao': m.rod((0, 0, -.5), (0, 0, .42), .02, K.BEAM, '6a2418', seg=7); m.rod((0, 0, .38), (0, 0, .47), .032, K.GOLD, 1.1, .026, 8); blade(.74, .098, 0, 0, .46, .028, .06, 7, .12); m.ball(.026, 0, 0, -.52, 7, 5, K.GOLD); q and m.loft([(0, 0, .4, .01, .01), (0, -.06, .36, .03, .03), (0, -.13, .33, .012, .012)], 6, K.HAIR, 'c0281e')
        elif kind == 'topuz': m.rod((0, 0, -.14), (0, 0, .32), .019, K.STEEL, .6, seg=7); m.ball(.075, 0, 0, .39, 10, 8, K.STEEL, .8); [m.rod((math.cos(a) * .06 * s_, math.sin(a) * .06 * s_, .39 + z), (math.cos(a) * .1 * s_, math.sin(a) * .1 * s_, .39 + z * 1.6), .016, K.STEEL, 1.1, .002, 4) for z, s_ in ((0, 1.), (.05, .75), (-.05, .75)) for a in np.linspace(0, 2 * pi, 7)[:-1] + z * 9]
        else: own = False
    if not own: U2.weapon(m, kind, hand, tint)
def shield(m, kind, tint=1.):
    if kind == 'saray': # büyük altın kalkan, haç işlemeli
        with m.on(FORE_L), m.at(.262, .62, .01, pi / 2), m.at(0, 0, 0, 0, pi / 2): m.lathe([(.25, 0), (.21, .032), (.09, .062), (0, .07)], 20, K.CLOTH, 1., team=1); m.lathe([(.256, -.004), (.262, .014), (.235, .024)], 20, K.GOLD, 1.12); m.lathe([(.15, .046), (.132, .056)], 20, K.GOLD, 1.1); m.dome(.06, .045, 0, .06, 0, 10, 3, K.GOLD, 1.1); [m.box(.03, .012, .4, 0, .034, 0, K.GOLD, 1.1, bev=0) if i else m.box(.4, .012, .03, 0, .034, 0, K.GOLD, 1.1, bev=0) for i in range(2)]
    elif kind == 'otag': # iri keçe kaplı kalkan, altın göbek
        with m.on(FORE_L), m.at(.262, .62, .01, pi / 2), m.at(0, 0, 0, 0, pi / 2): m.lathe([(.235, 0), (.2, .03), (.09, .055), (0, .062)], 18, K.LEATHER, 1.1); m.lathe([(.24, -.004), (.245, .014), (.22, .024)], 18, K.STEEL, 1.05); m.lathe([(.17, .036), (.12, .05)], 18, K.CLOTH, 1., team=1); m.dome(.06, .05, 0, .055, 0, 10, 3, K.GOLD, 1.1); [m.dome(.022, .02, math.sin(a) * .195, .028, math.cos(a) * .195, 7, 3, K.GOLD, 1.1) for a in np.linspace(0, 2 * pi, 9)[:-1]]
    elif kind == 'kucuk':
        with m.on(FORE_L), m.at(.262, .62, .01, pi / 2), m.at(0, 0, 0, 0, pi / 2): m.lathe([(.12, 0), (.1, .022), (.05, .036), (0, .04)], 14, K.STEEL, tint); m.lathe([(.123, -.003), (.127, .01), (.11, .016)], 14, K.STEEL, .75); m.dome(.036, .034, 0, .034, 0, 8, 3, K.GOLD, 1.); m.lathe([(.082, .027), (.066, .034)], 14, K.CLOTH, 1., team=1)
    else: U2.shield(m, kind, tint)
# --- deve (Şutürnal)
def _camel():
    """at iskeletine oturan tek hörgüçlü deve: derin göğüs, U boyun, uzun ince bacak"""
    body = U(.06, ell((0, .82, .05), (.2, .24, .36)), ell((0, .83, -.22), (.18, .2, .29)), ell((0, .74, .24), (.15, .2, .17)), ell((0, 1.05, -.32), (.115, .2, .2), rx=-.12), ell((0, 1.2, -.33), (.06, .1, .105)))
    hind = mir(U(.05, ell((.085, .82, -.38), (.09, .19, .16), rx=.15), ell((.1, .67, -.35), (.066, .17, .1), rx=.35))); shl = mir(ell((.1, .78, .25), (.07, .2, .105), rx=-.42)); torso = U(.05, body, hind, shl)
    fore = mir(U(.022, chain([(.1, .62, .235, .07), (.107, .5, .245, .05), (.11, .36, .255, .036)], .02), ell((.11, .315, .262), (.044, .056, .046)), chain([(.11, .27, .252, .03), (.11, .15, .245, .026), (.11, .055, .255, .03)], .02), ell((.11, .038, .272), (.044, .032, .06))))
    back = mir(U(.026, chain([(.108, .66, -.33, .085), (.115, .53, -.41, .055), (.116, .44, -.476, .037)], .02), ell((.116, .405, -.495), (.036, .056, .044)), chain([(.116, .36, -.49, .032), (.115, .15, -.476, .027), (.115, .055, -.465, .03)], .02), ell((.115, .038, -.445), (.044, .032, .058))))
    neck = chain([(0, .8, .3, .15), (0, .86, .47, .125), (0, 1.0, .59, .1), (0, 1.2, .63, .084), (0, 1.36, .645, .074)], .03, 1.35)
    head = U(.028, cone_((0, 1.405, .655), (0, 1.35, .86), .074, .048, 1.2), ell((0, 1.335, .885), (.044, .046, .05)), ell((0, 1.295, .865), (.032, .03, .05)), mir(ell((.043, 1.43, .7), (.02, .02, .034))), ell((0, 1.44, .63), (.045, .04, .05)))
    return U(.05, body, shl, mir(ell((.085, .84, -.38), (.09, .17, .15), rx=.15))), neck, head, U(.03, U(.07, torso, neck), head, fore, back)
from sculpt import cone as cone_
CAM = []
def camel(m, t='c89a62'):
    if not CAM: CAM.extend(_camel())
    T, N, H, ALL = CAM; q = m.q; g = C.mesh(('camel', q), ALL, (-.27, .0, -.66), (.27, 1.52, 1.0), .0165, int(2300 * q ** 1.4)); b = col(t); L = C.lumps(1., 22., 9)
    def tint(P, n):
        x, y, z = P.T; c = np.tile(b, (len(P), 1)) * (1 + .1 * st(.7, 1.15, y) - .14 * st(.7, .5, y) * (y > .4) + .06 * L(P))[:, None]; dk = col('7a5230')
        c = B_.mixc(c, dk, .7 * st(1.02, 1.24, y) * (z < 0) + .55 * st(1.2, .9, y) * st(.5, .62, z) * (n[:, 2] > .1) + .5 * st(1.4, 1.46, y) * st(.72, .62, z)); return B_.mixc(c, col('e6cda4'), st(1.36, 1.3, y) * st(.8, .88, z) * .6) * .95
    C.put(m, g, K.FLAT, tint, B_.HW)
    for X in (-1, 1):
        with m.on(HH): m.ball(.0145, X * .058, 1.405, .74, 8, 6, K.FLAT, '140c08'); m.rod((X * .05, 1.427, .725), (X * .066, 1.42, .765), .008, K.HAIR, '5a3a22', seg=4); m.loft([(X * .05, 1.44, .625, .014, .01), (X * .075, 1.475, .605, .02, .01), (X * .085, 1.5, .59, .005, .004)], 6, K.HAIR, b * .9); m.ball(.007, X * .02, 1.345, .93, 5, 4, K.FLAT, '241612', sy=.6)
        [m.ball(.034, X * .11, y, z, 7, 5, K.LEATHER, '8a6a48', sy=1.2, sz=.6, bone=(b_, b_, 1)) for y, z, b_ in ((.315, .298, L0b if X < 0 else L1b), (.42, -.45, L2b if X < 0 else L3b))]
    m.loft([(0, .92, -.52, .03, .03, HC_, TAIL, .4), (0, .78, -.6, .022, .022, TAIL), (0, .6, -.615, .018, .018, TAIL, TL2, .4), (0, .5, -.61, .034, .034, TL2), (0, .4, -.6, .006, .006, TL2)], 8, K.HAIR, b * .85)
    # koşum: örtü, püsküller, yular
    reg = lambda P: np.maximum(np.maximum(P[:, 2] - .22, -.5 - P[:, 2]), .68 - P[:, 1]); g = C.mesh(('camb', q), both(grow(T, .016), reg), (-.32, .54, -.6), (.32, 1.36, .3), .02, int(620 * q ** 1.2)); C.put(m, g, K.KUMAS, 1., B_.drapew, team=1)
    rim = C.mesh(('camr', q), both(both(grow(T, .023), lambda P: np.maximum(np.maximum(P[:, 2] - .232, -.512 - P[:, 2]), .665 - P[:, 1])), lambda P: np.minimum(np.minimum(np.abs(P[:, 2] - .21), np.abs(P[:, 2] + .49)), np.abs(P[:, 1] - .685)) - .016), (-.32, .54, -.6), (.32, 1.36, .3), .015, int(420 * q)); C.put(m, rim, K.GOLD, 1.05, B_.drapew)
    if q > .6:
        [m.loft([(X * r_, .69, z, .016, .016), (X * (r_ + .006), .64, z, .026, .026), (X * (r_ + .004), .58, z, .008, .008)], 6, K.CLOTH, 'c02a24' if i % 2 else 'e8b840', bone=(HB if z > -.2 else HC_,) * 2 + (1,)) for X in (-1, 1) for i, (z, r_) in enumerate(((-.4, .172), (-.28, .182), (-.02, .205), (.1, .2)))]
        [m.rod((X * .062, 1.37, .8), (X * .07, 1.42, .66), .008, K.LEATHER, '7a1f1a', seg=4, bone=(HH, HH, 1)) for X in (-1, 1)]; [m.rod((X * .062, 1.37, .8), (X * .05, 1.12, .3), .006, K.LEATHER, '7a1f1a', seg=4, bone=(HH, HB, .5)) for X in (-1, 1)]; m.loft([(0, 1.24, .73, .012, .012), (0, 1.17, .725, .03, .03), (0, 1.1, .715, .008, .008)], 6, K.CLOTH, 'c02a24', bone=(HN, HN, 1))
    # eyer ve zamburek: eyer kaşında dönen küçük tunç top
    with m.on(HB):
        sd = C.mesh(('cams', q), U(.03, ell((0, 1.03, -.03), (.15, .045, .16)), ell((0, 1.09, .13), (.07, .07, .03)), ell((0, 1.1, -.19), (.1, .08, .03))), (-.2, .96, -.26), (.2, 1.22, .2), .017, int(360 * q)); C.put(m, sd, K.LEATHER, '7a2c22', (HB, HB, 1.), uvk=1.8)
        m.rod((0, 1.06, .2), (0, 1.27, .24), .022, K.STEEL, .7, .018, 7); m.rod((-.05, 1.28, .24), (.05, 1.28, .24), .017, K.STEEL, .8, seg=6)
        m.rod((0, 1.3, .06), (0, 1.33, .86), .04, K.GOLD, .92, .03, 12); [m.rod((0, 1.3 + .0375 * (z - .06), z), (0, 1.3 + .0375 * (z - .04), z + .03), .046 - .012 * z, K.GOLD, 1.1, seg=12) for z in (.07, .22, .5, .82)]; m.rod((0, 1.33, .84), (0, 1.3305, .87), .021, K.FLAT, '0c0806', seg=8); m.ball(.028, 0, 1.298, .04, 8, 6, K.GOLD, 1.1)
from anim import HC as HC_, TAIL2 as TL2
# --- tarifler
def build(m, c, n):
    k = int(n[1]) - 4; sk, hr = SK[c], HR[c]; m.civ = c; up = lambda: m.at(0, SEAT, 0); globals()['_' + c](m, k, sk, hr, up)
def _osm(m, k, sk, hr, up):
    if k == 1: # Alperen: derviş gazi
        body(m, sk, S('ece0c6'), pants=S('8a7a5a'), boots='6a4028', skirt=(.36, K.CLOTH, 'ece0c6', 0, .04), over=(.3, K.CLOTH, 1., 1), belt=('6a4022', K.CLOTH), pad=(K.HAIR, 'd8ccb8', .086), brace=(K.LEATHER, .8)); face(m, sk, hr, beard=(hr, 1.1), must=hr, style='long'); hat(m, 'dervis', '3f7a4a'); weapon(m, 'axe'); shield(m, 'round'); sash(m, '6a4022')
    elif k == 2: # Cebelü
        horse(m, '9a6238', '1c120c', armor=False)
        with up(): body(m, sk, CH, sleeve=CH, pants=S('c8b490'), boots='9a5a30', skirt=(.24, K.CLOTH, 1., 1), over=(.16, K.CLOTH, 1., 1), belt=('8a2a20', K.CLOTH), brace=(K.STEEL, 1.)); disc(m, .82, .05); face(m, sk, hr, must=hr); hat(m, 'cicak', .92); weapon(m, 'kargi'); shield(m, 'kalkan')
    elif k == 3: # Solak
        body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=S('f0e4cc'), boots='e0b03c', skirt=(.34, K.KUMAS, 1., 1, .05), belt=('e8b040', K.GOLD), brace=(K.LEATHER, '8a4a24')); lapel(m, 'e0b850'); sash(m, 'f4ead4', tail=False); face(m, sk, hr, must=hr); hat(m, 'solak'); weapon(m, 'bow', 'L'); quiver(m, 'a82c22'); scab(m, '7a1f1a')
    else: # Serdengeçti
        body(m, sk, (K.CHAIN, 1.15, 0), sleeve=(K.CLOTH, 'b02a24', 0), pants=S('3a4a6a'), boots='c8963c', skirt=(.26, K.CHAIN, 1.1, 0), over=(.26, K.KUMAS, 1., 1), belt=('e8b040', K.GOLD), brace=(K.STEEL, 1.15), pad=(K.STEEL, 1.1, .09), fat=1.06); disc(m, .82, .06); face(m, sk, hr, must=hr); _mustache(m, hr); hat(m, 'serden'); weapon(m, 'pala'); shield(m, 'kalkan'); flagpole(m, .82, .3, .3, x=.0); sash(m, 'c02822')
def _gok(m, k, sk, hr, up):
    if k == 1: # Kargıcı
        body(m, sk, (K.CLOTH, 1., 1), pants=(K.LEATHER, 1., 0), boots='6a3a22', skirt=(.26, K.CLOTH, 1., 1), belt=('b8862c', K.LEATHER), brace=(K.LEATHER, .9)); lapel(m, 'c9a24a'); face(m, sk, hr, must=hr, style='braid'); hat(m, 'boz', '7a5a40'); weapon(m, 'jav'); shield(m, 'round'); _javs(m)
    elif k == 2: # Aybaltalı Alp
        body(m, sk, (K.LEATHER, '8a5230', 0), sleeve=(K.CLOTH, 1., 1), pants=S('6a5a48'), boots='4a2c1c', skirt=(.3, K.LEATHER, '8a5230', 0, .03), belt=('b8862c', K.LEATHER), pad=(K.HAIR, '5a4636', .098), brace=(K.LEATHER, .8), fat=1.07); disc(m, .82, .05); face(m, sk, hr, must=hr, beard=(hr, .8), style='braid'); hat(m, 'furcap', '5a4636'); weapon(m, 'aybalta')
    elif k == 3: # Otağ Muhafızı
        body(m, sk, (K.LAMELLAR, (1.25, 1.0, .55), 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .9, 0), boots='7a3a20', skirt=(.36, K.LAMELLAR, (1.25, 1.0, .55), 0, .05), belt=('d8a030', K.GOLD), pad=(K.LAMELLAR, (1.25, 1.0, .55), .1), brace=(K.STEEL, 1.), fat=1.1); disc(m, .82, .058); face(m, sk, hr, must=hr, beard=(hr, .5), style='braid'); hat(m, 'otag', (1.2, 1.0, .6)); cape(m, L=.56); weapon(m, 'gurz'); shield(m, 'otag')
    else: # Bağatur
        horse(m, 'e6dccc', '3a2c22', barding=(K.LAMELLAR, (1.3, 1.02, .5), 0), armor=True)
        with up(): body(m, sk, (K.LAMELLAR, .8, 0), sleeve=(K.LAMELLAR, .8, 0), pants=(K.LEATHER, .8, 0), boots='5a3020', skirt=(.24, K.LAMELLAR, .8, 0), belt=('d8a030', K.GOLD), pad=(K.GOLD, 1.05, .1), brace=(K.GOLD, 1.), fat=1.12); disc(m, .83, .062); face(m, sk, hr, must=hr, beard=(hr, .9), style='braid'); hat(m, 'otag', .85); cape(m, K.HAIR, '3a302a', 0, .5, fur='4a3c32'); weapon(m, 'kargi'); shield(m, 'otag'); tug(m, .1, .95)
def _vik(m, k, sk, hr, up):
    if k == 1: # Dreng
        body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.SKIN, sk, 0), pants=S('8a7a60'), boots='6a4a30', skirt=(.2, K.CLOTH, 1., 1), belt=('5a3420', K.LEATHER), brace=(K.LEATHER, 1.)); trim(m, [(-.08, .97), (-.03, .9), (.03, .9), (.08, .97)], .013, K.RUMI, (1.3, 1.05, .6)); face(m, sk, 'd8b060', style='long'); _band(m, '8a5a2a'); weapon(m, 'axe'); shield(m, 'kucuk'); m.rod((.12, .67, .05), (.16, .56, -.14), .016, K.LEATHER, '4a2a1a', .012, 6, bone=(HIPS, HIPS, 1))
    elif k == 2: # Zıpkıncı
        body(m, sk, (K.HAIR, '6a6a70', 0), sleeve=(K.CLOTH, 1., 1), pants=(K.LEATHER, .8, 0), boots='3a2a20', skirt=(.26, K.HAIR, '5a5a62', 0, .03), belt=('b08850', K.HAY), brace=(K.LEATHER, .7), fat=1.05); face(m, sk, 'b8783a', beard=('b8783a', 1.1), must='b8783a', style='long'); hat(m, 'boz', '6a6a70'); weapon(m, 'zipkin'); shield(m, 'round'); _coil(m)
    elif k == 3: # Ulfhednar
        body(m, sk, bare=True, sleeve=(K.SKIN, sk, 0), pants=(K.LEATHER, .8, 0), boots='4a3a30', skirt=(.24, K.HAIR, '8a8a8c', 0, .03), belt=('5a3420', K.LEATHER), brace=(K.HAIR, '8a8a8c'), pad=(K.HAIR, '8a8a8c', .1), fat=1.1); face(m, sk, '5a4030', beard=('5a4030', 1.2), must='5a4030', style='long'); hat(m, 'wolf', '9a9a9c'); cape(m, K.HAIR, '8a8a8c', 0, .56, fur='9a9a9e'); weapon(m, 'spear'); shield(m, 'viking'); [m.box(.018, .1, .01, x, .82, .106, K.FLAT, '2a4a8a', bone=(CHEST, CHEST, 1), bev=0) for x in (-.07, 0, .07)]
    else: # Jomsviking
        body(m, sk, (K.CHAIN, .8, 0), sleeve=(K.CHAIN, .8, 0), pants=S('2c2a34'), boots='2a1c18', skirt=(.38, K.CHAIN, .8, 0, .05), over=(.24, K.CLOTH, 1., 1), belt=('d8a030', K.GOLD), pad=(K.HAIR, '1c1a1e', .108), brace=(K.GOLD, .95), fat=1.12); face(m, sk, 'c88a3c', beard=('c88a3c', 1.25), must='c88a3c', style='long'); hat(m, 'spektakel', .8); cape(m, L=.62, tint='2a2830', team=0, fur='1c1a1e'); weapon(m, 'sword'); shield(m, 'viking')
def _biz(m, k, sk, hr, up):
    if k == 1: # Psilos
        body(m, sk, S('efe4d0'), sleeve=(K.SKIN, sk, 0), pants=(K.SKIN, sk, 0), boots='9a6a40', skirt=(.24, K.CLOTH, 'efe4d0', 0), over=(.12, K.CLOTH, 1., 1), belt=('8a5a2a', K.LEATHER)); face(m, sk, hr, beard=(hr, .5)); hat(m, 'bez', 1., 1); weapon(m, 'sapan'); _bag(m); [m.ball(.03, .17 + x, .68, .02 + z, 6, 5, K.ROCK, 1.1, bone=(HIPS, HIPS, 1)) for x, z in ((0, 0), (.03, .02), (-.03, .015))]
    elif k == 2: # Menavlatos
        body(m, sk, BR(1., 1), sleeve=S('7a3478'), pants=S('c8b494'), boots='7a3a24', skirt=(.34, K.BRIGAN, 1., 1, .04), belt=('8a5a2a', K.LEATHER), pad=(K.LEATHER, 1., .088), brace=(K.STEEL, 1.), fat=1.06); face(m, sk, hr, beard=(hr, .9), must=hr); hat(m, 'spangen', 1.); weapon(m, 'menavl'); shield(m, 'kite')
    elif k == 3: # Türkopol
        horse(m, 'b08050', '2a1a12')
        with up(): body(m, sk, (K.LEATHER, '9a6a40', 0), sleeve=(K.CLOTH, 1., 1), pants=S('7a3478'), boots='6a3a20', skirt=(.24, K.CLOTH, 1., 1), belt=('b8862c', K.LEATHER), brace=(K.LEATHER, .9)); lapel(m, 'c9a24a'); face(m, sk, hr, must=hr, beard=(hr, .4)); hat(m, 'sarbus', '7a5230'); weapon(m, 'bow', 'L'); quiver(m, '7a3478')
    else: # Ekskubitor
        body(m, sk, (K.LAMELLAR, (1.35, 1.08, .52), 0), sleeve=(K.CLOTH, 1., 1), pants=S('efe4d0'), boots='8a2a24', skirt=(.36, K.LEATHER, '7a2a5a', 0, .05), belt=('e8b040', K.GOLD), pad=(K.GOLD, 1.1, .1), brace=(K.GOLD, 1.05), fat=1.12); [m.box(.03, .17, .012, x, .47, .128 - abs(x) * .12, K.LEATHER, '9a3a6a', bone=(HIPS, TH_R if x < 0 else TH_L, .4), bev=0) for x in (-.1, -.05, 0, .05, .1)]; cross(m, 'f0dca0'); face(m, sk, hr, beard=(hr, .6)); hat(m, 'saray', 1.1); cape(m, L=.64, tint=(.55, .16, .5), team=0); weapon(m, 'lsword'); shield(m, 'saray')
def _ing(m, k, sk, hr, up):
    if k == 1: # Fyrd Milisi
        body(m, sk, S('a88458'), sleeve=S('d8c8a4'), pants=S('6a5a44'), boots='5a3a24', skirt=(.24, K.CLOTH, 'a88458', 0), over=(.14, K.CLOTH, 1., 1), belt=('5a3a20', K.LEATHER)); face(m, sk, 'a06a34', beard=('a06a34', .9), must='a06a34'); hat(m, 'cap', '7a5a38'); weapon(m, 'waxe'); shield(m, 'round')
    elif k == 2: # Galli Bıçakçı
        body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.SKIN, sk, 0), pants=(K.SKIN, sk, 0), boots='7a5a3a', skirt=(.22, K.CLOTH, 1., 1), belt=('5a3a20', K.LEATHER), brace=(K.LEATHER, .9)); trim(m, [(-.12, .93), (-.03, .85), (.06, .76), (.12, .7)], .02, K.CLOTH, 'f0ead8'); face(m, sk, '4a2a1a', must='4a2a1a', style='long'); _band(m, '3a7a3a'); weapon(m, 'uzunbicak'); shield(m, 'kucuk'); cape(m, tint='4a7a48', team=0, L=.36)
    elif k == 3: # Zırhlı Er
        PL = (K.STEEL, 1.1, 0); body(m, sk, PL, sleeve=PL, pants=PL, boots='8a8a92', skirt=(.2, K.STEEL, 1., 0, .03), over=(.2, K.CLOTH, 1., 1), pad=(K.STEEL, 1.2, .104), brace=(K.STEEL, 1.2), belt=('6a4022', K.LEATHER), fat=1.08, gloves=(K.STEEL, 1.)); [m.box(.04, .16, .012, 0, .74, .118, K.CLOTH, 'f0e8d8', bone=(CHEST, CHEST, 1), bev=0), m.box(.14, .04, .012, 0, .82, .116, K.CLOTH, 'f0e8d8', bone=(CHEST, CHEST, 1), bev=0)]; face(m, sk, hr); hat(m, 'armet', 1.12); weapon(m, 'lsword')
    else: # Dizbağı Şövalyesi
        horse(m, 'e8e2d8', 'c0b8aa', barding=(K.KUMAS, 1., 1), armor=True)
        with up(): PL = (K.STEEL, 1.15, 0); body(m, sk, (K.KUMAS, 1., 1), sleeve=PL, pants=PL, boots='8a8a92', skirt=(.26, K.KUMAS, 1., 1), pad=(K.GOLD, 1.05, .1), brace=(K.STEEL, 1.2), belt=('e8b040', K.GOLD), gloves=(K.STEEL, 1.)); badge(m, .82, .1, tint2='1a2f7a'); face(m, sk, hr); hat(m, 'dizbagi'); cape(m, L=.56, tint='1a2f7a', team=0, fur='f4eee2'); weapon(m, 'sword'); shield(m, 'heater')
def _jap(m, k, sk, hr, up):
    if k == 1: # Ronin
        body(m, sk, S('5a5f70'), sleeve=S('5a5f70'), pants=S('3a3a44'), boots='c8a860', skirt=(.4, K.CLOTH, '3a3a44', 0, .06), over=(.14, K.CLOTH, 1., 1), belt=(1., K.CLOTH, 1)); trim(m, [(-.08, .98), (-.02, .88), (.04, .78)], .012, K.CLOTH, 'e8dcc8'); trim(m, [(.08, .98), (.02, .88)], .012, K.CLOTH, 'e8dcc8'); face(m, sk, hr, beard=(hr, .35), must=hr); hat(m, 'topuz'); weapon(m, 'katana'); m.rod((.13, .66, .1), (.17, .56, -.38), .017, K.LEATHER, '1a1a22', .014, 6, bone=(HIPS, HIPS, 1))
    elif k == 2: # Onna-buşi
        body(m, sk, (K.LAMELLAR, 1., 1), sleeve=S('f0e4d4'), pants=S('8a2a34'), boots='2c2420', skirt=(.36, K.CLOTH, '8a2a34', 0, .06), fem=True, pad=(K.LAMELLAR, 1., .088, 1), brace=(K.LAMELLAR, .7), belt=('e8dcc0', K.CLOTH)); face(m, sk, hr, fem=True, style='long'); hat(m, 'bez', 'f4eee2'); weapon(m, 'naginata')
    elif k == 3: # Yabusame Atlısı
        horse(m, '6a4028', '14100c')
        with up(): body(m, sk, (K.KUMAS, 1., 1), sleeve=(K.KUMAS, 1., 1), pants=(K.HAIR, 'c8a070', 0), boots='3a2a24', skirt=(.26, K.HAIR, 'c8a070', 0), belt=('e8dcc0', K.CLOTH), brace=(K.LEATHER, .8)); face(m, sk, hr); hat(m, 'kasa', '9a6a3a'); weapon(m, 'yumi', 'L'); quiver(m, '6a2a1a')
    else: # Hatamoto
        BK = (.42, .4, .46); body(m, sk, (K.LAMELLAR, BK, 0), sleeve=(K.CLOTH, 1., 1), pants=S('2a2a34'), boots='1c1618', skirt=(.34, K.LAMELLAR, 1., 1, .1), pad=(K.LAMELLAR, 1., .128, 1), brace=(K.GOLD, .95), belt=('e0b040', K.GOLD), fat=1.12); disc(m, .82, .05); face(m, sk, hr); hat(m, 'hatamoto', .42); weapon(m, 'nodachi'); sashimono(m); m.rod((.13, .66, .1), (.18, .54, -.42), .018, K.LEATHER, '7a1c1c', .014, 6, bone=(HIPS, HIPS, 1))
def _sel(m, k, sk, hr, up):
    if k == 1: # Ahi Yiğidi
        body(m, sk, S('efe6d2'), sleeve=S('efe6d2'), pants=S('5a6a7a'), boots='8a4a2a', skirt=(.36, K.KUMAS, 1., 1, .03), over=(.12, K.CLOTH, 1., 1), belt=('c23a28', K.CLOTH)); sash(m, 'c23a28'); face(m, sk, hr, must=hr); hat(m, 'sarik', 'f4ecda'); weapon(m, 'kilic'); shield(m, 'kucuk')
    elif k == 2: # Uç Gazisi
        body(m, sk, BR('7a4a34'), sleeve=(K.CLOTH, 1., 1), pants=S('9a8260'), boots='6a3a20', skirt=(.3, K.CLOTH, 1., 1), pad=(K.HAIR, 'a88a64', .09), brace=(K.STEEL, .95), belt=('8a5a2a', K.LEATHER), fat=1.05); disc(m, .82, .05); face(m, sk, hr, must=hr, beard=(hr, .95), style='long'); hat(m, 'migfer', 1.); weapon(m, 'axe'); shield(m, 'selk')
    elif k == 3: # Oğuz Atlı Okçusu
        horse(m, 'c89a64', '3a2418')
        with up(): body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=S('7a5a3a'), boots='7a3a20', skirt=(.26, K.KUMAS, 1., 1), belt=('b8862c', K.LEATHER), brace=(K.LEATHER, .9)); lapel(m, 'e0c070', K.GOLD); face(m, sk, hr, must=hr, style='braid'); hat(m, 'sarbus', '8a5a34'); weapon(m, 'bow', 'L'); quiver(m, '1f6f74')
    else: # Candar
        body(m, sk, DM('1c7f86'), sleeve=(K.CHAIN, (1.25, 1.05, .6), 0), pants=S('efe2c8'), boots='c89030', skirt=(.42, K.KUMAS, 1., 1, .05), over=(.28, K.RUMI, (1.25, 1.0, .55), 0), belt=('e8b040', K.GOLD), pad=(K.GOLD, 1.1, .1), brace=(K.GOLD, 1.1), fat=1.1); collar(m); disc(m, .8, .055); face(m, sk, hr, must=hr, beard=(hr, .8), style='long'); hat(m, 'candar', 1.08); cape(m, L=.6); weapon(m, 'teber')
def _mog(m, k, sk, hr, up):
    if k == 1: # Haşar Eri
        body(m, sk, S('9a8464'), sleeve=S('b8a484'), pants=S('6a5a48'), boots='5a4230', skirt=(.26, K.CLOTH, '9a8464', 0), belt=(1., K.CLOTH, 1)); scarfw(m, 1., 1); face(m, sk, hr, beard=(hr, .5), must=hr); hat(m, 'bez', 1., 1); weapon(m, 'spear'); shield(m, 'moglk')
    elif k == 2: # Nerge Avcısı
        horse(m, 'b8946a', '2c1e16')
        with up(): body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=(K.LEATHER, .9, 0), boots='5a3420', skirt=(.24, K.KUMAS, 1., 1), belt=('c8903c', K.LEATHER), pad=(K.HAIR, 'b07a48', .09), brace=(K.LEATHER, 1.)); lapel(m, 'c9a24a', K.GOLD, 1); face(m, sk, hr, must=hr, style='braid'); hat(m, 'boz', 'b07a48'); weapon(m, 'mizrak'); quiver(m, '6a3a20'); cape(m, K.HAIR, 'b07a48', 0, .36, fur='c89a68')
    elif k == 3: # Yıldırım Bombacısı
        body(m, sk, (K.LEATHER, '5a3a2a', 0), sleeve=(K.CLOTH, 1., 1), pants=S('5a4a3c'), boots='3a2218', skirt=(.36, K.LEATHER, '5a3a2a', 0, .04), belt=('c8903c', K.LEATHER), pad=(K.LEATHER, '7a4a34', .08), brace=(K.LEATHER, .8), gloves=(K.LEATHER, '6a4230'), fat=1.05); face(m, sk, hr, must=hr, beard=(hr, .4)); hat(m, 'mmig', .95); weapon(m, 'gren'); _bag(m); [m.ball(.052, x, .6, .13, 8, 6, K.STEEL, .45, bone=(HIPS, HIPS, 1)) for x in (.1, -.1)]; [m.ball(.013, x, .655, .135, 5, 4, K.HAY, .9, bone=(HIPS, HIPS, 1)) for x in (.1, -.1)]
    else: # Kebteül
        BL = (.46, .46, .54); body(m, sk, (K.LAMELLAR, BL, 0), sleeve=(K.LAMELLAR, BL, 0), pants=(K.LEATHER, .6, 0), boots='1c1412', skirt=(.44, K.LAMELLAR, BL, 0, .07), belt=('d8a030', K.GOLD), pad=(K.LAMELLAR, BL, .112), brace=(K.STEEL, .8), fat=1.16); disc(m, .83, .06); face(m, sk, hr, beard=(hr, .5), style='braid'); hat(m, 'maske', .7); cape(m, K.KUMAS, 1., 1, .6, fur='1c1a1e'); weapon(m, 'topuz'); shield(m, 'otag'); sash(m, 1., 1)
def _cin(m, k, sk, hr, up):
    if k == 1: # Tengpay: kaplan giysili kalkancı
        t = 'e0982c'; body(m, sk, (K.FELT, t, 0), sleeve=(K.FELT, t, 0), pants=(K.FELT, t, 0), boots='2a1c14', skirt=(.16, K.CLOTH, 1., 1), belt=(1., K.CLOTH, 1), brace=(K.LEATHER, '3a2a22')); face(m, sk, hr); hat(m, 'kaplan'); weapon(m, 'dao'); shield(m, 'rattan')
        if m.q > .6: [m.rod((X * .03, y, .118), (X * .12, y + .025, .075), .011, K.FLAT, '1c120c', .006, 4, bone=(CHEST, CHEST, 1)) for X in (-1, 1) for y in (.76, .82, .88)]; [m.rod((X * (.075 + .055), y, .02), (X * (.075 - .02), y + .015, .066), .01, K.FLAT, '1c120c', .005, 4, bone=(TH_R if X < 0 else TH_L,) * 2 + (1,)) for X in (-1, 1) for y in (.4, .47)]
    elif k == 2: # Şaolin Keşişi
        O = 'e8902c'; body(m, sk, S(O), sleeve=(K.SKIN, sk, 0), pants=S('8a7a68'), boots='8a7a68', skirt=(.34, K.CLOTH, O, 0, .04), belt=(1., K.CLOTH, 1), brace=(K.CLOTH, '6a5a4a')); trim(m, [(-.1, .96), (-.03, .87), (.05, .78), (.11, .71)], .026, K.CLOTH, '7a2418'); sash(m, 1., 1); face(m, sk, None, style='none'); [m.ball(.018, math.sin(a) * .13, .9 - .12 * math.cos(a) ** 2 * (math.cos(a) > 0), math.cos(a) * .1 + .032, 6, 4, K.BEAM, '4a2414', bone=(CHEST, CHEST, 1)) for a in np.linspace(0, 2 * pi, 17)[:-1]]; weapon(m, 'bo')
        with m.on(HEAD), heads.seat(m): [m.ball(.006, X * .022, .148 + .004 * (j == 1), .05 - .03 * j, 5, 4, K.FLAT, '7a3a2a') for X in (-1, 1) for j in range(3)] if m.q > .6 else None
    elif k == 3: # Üç Gözlü Tüfekçi
        horse(m, '4a3228', '120e0c', barding=(K.KUMAS, 1., 1), armor=False)
        with up(): body(m, sk, BR(1., 1), sleeve=(K.CLOTH, 'b8402c', 0), pants=S('d8ccb0'), boots='1c1a1c', skirt=(.26, K.BRIGAN, 1., 1), pad=(K.BRIGAN, 1., .092, 1), brace=(K.LEATHER, '3a2a22'), belt=('e0b850', K.GOLD)); disc(m, .82, .05); face(m, sk, hr, must=hr); hat(m, 'mingmig', 1.); weapon(m, 'ucgoz'); _bag(m); [m.ball(.018, x, .72 + .03 * i, .122, 6, 5, K.BEAM, 'd0a060', sy=1.5, bone=(CHEST, CHEST, 1)) for i, x in enumerate((-.07, -.02, .03, .08))]
    else: # Modao Muhafızı
        G = (1.3, 1.02, .5); body(m, sk, (K.LAMELLAR, G, 0), sleeve=(K.LAMELLAR, G, 0), pants=S('a8241c'), boots='1c1612', skirt=(.42, K.LAMELLAR, G, 0, .06), over=(.2, K.CLOTH, 1., 1), pad=(K.GOLD, 1.05, .108), brace=(K.GOLD, 1.), belt=('e0a830', K.GOLD), fat=1.15); [disc(m, .8, .04, X * .09) for X in (-1, 1)]; scarfw(m, 'a8241c', 0); face(m, sk, hr, must=hr, beard=(hr, .8)); hat(m, 'mingmig', (1.35, 1.08, .55)); cape(m, L=.56); weapon(m, 'modao')
def _bab(m, k, sk, hr, up):
    if k == 1: # Bhil Okçusu
        body(m, sk, bare=True, sleeve=(K.SKIN, sk, 0), pants=(K.SKIN, sk, 0), boots='7a5234', skirt=(.2, K.CLOTH, 1., 1, .03), belt=(1., K.CLOTH, 1)); trim(m, [(-.12, .95), (-.03, .86), (.06, .76), (.12, .68)], .012, K.LEATHER, '6a3a20'); [m.ball(.012, math.sin(a) * .1, .93 - .05 * math.cos(a), .1 * math.cos(a) + .015, 5, 4, K.FLAT, ('f0e8d8', 'c02a24')[i % 2], bone=(CHEST, CHEST, 1)) for i, a in enumerate(np.linspace(-1.2, 1.2, 9))]; face(m, sk, hr, must=hr); hat(m, 'bhil', 'c8402c'); weapon(m, 'bow', 'L'); quiver(m, 'a86a34')
    elif k == 2: # Şemşirbaz
        body(m, sk, (K.CLOTH, 1., 1), sleeve=(K.SKIN, sk, 0), pants=S('f0e4cc'), boots='b8622c', skirt=(.3, K.CLOTH, 'f0e4cc', 0, .08), belt=('e0b040', K.GOLD), brace=(K.GOLD, 1.05)); sash(m, 'c23a58'); disc(m, .82, .046); face(m, sk, hr, must=hr); _mustache(m, hr); hat(m, 'pagri', 1., 1); weapon(m, 'talwar'); weapon(m, 'talwar', 'L')
    elif k == 3: # Urdubeygi
        body(m, sk, (K.LAMELLAR, (1.2, 1.05, .8), 0), sleeve=DM(1., 1), pants=S('c23a58'), boots='c89030', skirt=(.48, K.KUMAS, 1., 1, .09), belt=('e0b040', K.GOLD), brace=(K.GOLD, 1.05), pad=(K.GOLD, 1.05, .078), fem=True); collar(m, K.GOLD, 1.1); sash(m, 'f0dcc4'); face(m, sk, hr, fem=True, style='long'); hat(m, 'gonca', 1., 1); weapon(m, 'nayze'); shield(m, 'dhal', 1.1)
    else: # Şutürnal
        camel(m)
        with up(): body(m, sk, DM(1., 1), sleeve=DM(1., 1), pants=S('efe4d0'), boots='b8622c', skirt=(.24, K.KUMAS, 1., 1), belt=('e0b040', K.GOLD), brace=(K.LEATHER, 1.), pad=(K.STEEL, 1.1, .082)); sash(m, 'f0c050', tail=False); disc(m, .82, .05); face(m, sk, hr, must=hr, beard=(hr, .5)); hat(m, 'pagri', 'f2e8d6'); weapon(m, 'linst'); _bag(m); flagpole(m, .85, .26, .34, x=-.06)
