"""Yeni dört medeniyetin binaları (sel, mog, cin, bab)"""
from halls2 import *
import bld, dress, nature
from bld import amph, bonsai, awning, wheel, dummy, cyp, fire, wolf, turtle, sakura, fountain, well, statue, balbal
NEW = ('sel', 'mog', 'cin', 'bab'); G = {}
def S(id, tone=None): k = KITS[id]; return k.tone(tone) if tone and id == 'cin' else k
def pot(m, x, z, k=1., c='c8703c', g=True):
    with m.at(x, 0, z, sc=k): m.lathe([(.1, 0), (.17, .1), (.18, .2), (.12, .28), (.14, .31)], 10, K.BRICK if c == 'c8703c' else K.FLAT, 'f0b088' if c == 'c8703c' else c); g and nature.crown(m, [(0, .42, 0, .17)], K.LEAFC, (.9, 1., .8), 1., 7, 1.5, None, sway=.25, y0=.3)
def rug(m, x, y, z, w=.5, d=.8, ry=0, rx=0, c=1., mat=K.KILIM): m.box(w, .02, d, x, y, z, mat, c, ry=ry, bev=0)
def tree(m, x, z, k=.7, v=0, t=(1., .98, .9)):
    with m.at(x, 0, z, sc=k): nature.oak(m, v, t)
def palm(m, x, z, k=.75, v=0):
    with m.at(x, 0, z, sc=k): nature.palm(m, v)
def pool(m, x, z, w, d, y=0, mat=K.MARBLE): m.box(w, .1, d, x, y, z, mat, 1., bev=.02); m.box(w - .16, .02, d - .16, x, y + .095, z, K.FLAT, '3c98b8', bev=0); [m.cone(.02, .16, x + (q * w * .3 if w > d else 0), y + .1, z + (0 if w > d else q * d * .3), 5, K.FLAT, 'd8f0f8') for q in (-1, 0, 1)]
def cart(m, x, z, ry=0, k=1., load=0):
    with m.at(x, 0, z, ry, sc=k): m.box(1.0, .07, .6, 0, .3, 0, K.PLANK, 1.); [m.box(1.0, .16, .04, 0, .36, Z, K.PLANK, .95, bev=0) for Z in (-.29, .29)]; [wheel(m, X, .24, .34, .24, .06, 0) for X in (-.28, .28)]; [m.rod((.5, .32, Z), (1.05, .2, Z), .025, K.BEAM) for Z in (-.2, .2)]; (m.hay(-.1, 0, .36, .55) if load == 1 else [m.sack(-.25 + .25 * i, 0, .36, .15) for i in range(3)] if load == 2 else None)
# ---------------------------------------------------------------- evler ve ekonomi
def house(m, c, v=0):
    k = S(c)
    if c == 'sel':
        if v == 0: k.hall(m, 2.0, 1.05, 1.7, 0, -.1, -.15, door=-.4, mud=True, flat=True); k.hall(m, 1.1, .75, 1.1, 0, -.5, -.4, door=None, y=1.1, mud=True, flat=True); rug(m, .5, 1.26, .1, .45, .7, .2); m.rod((.95, 0, .5), (.7, 1.45, -.1), .02, K.BEAM); m.rod((1.15, 0, .5), (.9, 1.45, -.1), .02, K.BEAM); [m.rod((.95 - .25 * f, 1.45 * f, .5 - .6 * f), (1.15 - .25 * f, 1.45 * f, .5 - .6 * f), .014, K.BEAM) for f in np.linspace(.12, .9, 7)]
        else: k.hall(m, 1.6, 1.3, 1.6, 0, -.3, -.3, door=.1, mud=True); k.hall(m, .9, .8, 1.1, 0, .85, .1, door=None, mud=True, flat=True)
        pot(m, -1.2, 1.05, .9); amph(m, 1.15, 1.1); awn(m, .35, 1.0, .9)
    elif c == 'mog':
        if v == 0: k.yurt(m, 1.05, -.05, -.1); cart(m, -.95, 1.15, .2, .55, 2); m.barrel(1.15, .95, r=.1, h=.24)
        else: k.yurt(m, .86, -.38, -.32); k.yurt(m, .62, .78, .55, door=.5); m.logs(-1., 1.1, 2, .5, .06, -.3)
        k.tug(m, 1.2, -.9, 1.5, n=2)
    elif c == 'cin':
        if v == 0: k.hall(m, 2.0, .95, 1.4, .72, 0, -.15, door=0, over=.32); k.lantern(m, -.9, 1.05, k=.85); k.lantern(m, .8, 1.05, k=.85)
        else: k.hall(m, 1.4, .95, 1.3, .7, -.35, -.35, door=0, over=.3); k.hall(m, 1.0, .75, 1.3, .55, .85, .2, door=None, over=.26); k.lantern(m, -1.2, .8, k=.85)
        bonsai(m, 1.2, 1.2, .9) if v == 0 else pot(m, -.1, 1.15, .9, '3a68a8'); k.yard(m, -1.4, 1.38, -.45, 1.38)
    else:
        if v == 0: k.hall(m, 1.9, 1.5, 1.6, 0, -.1, -.2, door=-.4, plas=True, chh=False); jharokha(m, k, .42, .82, .6); k.chh(m, .55, 1.65, -.6, .24, .34, 4)
        else: k.hall(m, 1.5, .95, 1.8, .55, -.35, -.15, door=0, plas=True, chh=False) if False else None; m.box(1.6, .14, 1.9, -.35, 0, -.15, k.stone, .9); m.box(1.45, .95, 1.75, -.35, .1, -.15, K.PLASTER, 'f6dcb8'); k.roof(m, 1.45, 1.75, .62, -.35, 1.05, -.15); k.dr(m, -.35, .73, y=.1, h=.68); [k.win(m, .375, .42, Z, pi / 2) for Z in (-.6, .2)]; k.hall(m, .85, .7, 1.0, 0, .9, .15, door=None, plas=True, chh=False)
        pot(m, 1.15, 1.1, .95); amph(m, -1.2, 1.05); rug(m, .1, .012, 1.15, .5, .5, .1)
def awn(m, x, z, w=.8, y=.95, team=1, d=.5):
    """duvar önü gölgeliği"""
    m.quad((x - w / 2, y + .16, z - d / 2), (x + w / 2, y + .16, z - d / 2), (x + w / 2, y, z + d / 2), (x - w / 2, y, z + d / 2), K.CLOTH, team=team, out=(0, 1, .2)); [m.rod((x + sx * w / 2, 0, z + d / 2), (x + sx * w / 2, y, z + d / 2), .02, K.BEAM, seg=5) for sx in (-1, 1)]
def jharokha(m, k, x, y, z, ry=0, w=.62):
    """cumba balkon"""
    with m.at(x, y, z, ry): prism(m, w * .3, -.2, 0, 6, k.stone, 1., w * .52); prism(m, w * .52, 0, .16, 6, K.JALI, 1.); [m.cyl(.022, .42, math.sin(a) * w * .47, .14, math.cos(a) * w * .47, 6, K.MARBLE, k.W) for a in (-1.57, -.52, .52, 1.57)]; oroof(m, w * .78, w * .46, .06, .54, 6, 0, k.stone, 1.12, 0, k.stone, .9); k.onion(m, w * .46, w * .5, .58, k.stone, 1.12, 12, .5)
def mill(m, c):
    k = S(c, 'k'); m.hay(-1., 1.05, w=.42, ry=.2); m.sack(-.55, 1.15); m.sack(-.35, 1.22, tint='d8c49a')
    if c == 'sel': k.hall(m, 1.9, .95, 1.5, 0, -.15, -.35, door=-.2, mud=True, flat=True); k.dome(m, .42, -.55, 1.12, -.5, .1, .6, win=False); wheel(m, .98, .68, -.35, .66); m.box(.34, .08, 1.7, 1.02, .02, -.1, K.FLAT, '3c88a8', bev=0)
    elif c == 'mog':
        k.yurt(m, .85, -.3, -.35, h=.66)
        with m.at(.85, 0, .7): m.lathe([(.4, 0), (.4, .22), (0, .222)], 14, K.ROCK, 1.1, sharp=True); m.lathe([(.32, .22), (.32, .4), (0, .402)], 14, K.ROCK, .95, sharp=True); m.rod((0, .46, 0), (-.6, .5, .25), .03, K.BEAM); m.cyl(.04, .3, 0, .38, 0, 6)
        cart(m, .75, -.75, .9, .7, 1); [m.sack(1.2, .1 + i * .16, r=.13) for i in range(2)]
    elif c == 'cin': k.hall(m, 1.8, .9, 1.4, .7, -.2, -.35, door=0, over=.3); wheel(m, 1.0, .66, -.35, .62); [m.sack(.62 + .2 * i, 1.12, .0, .15, 'e0c488') for i in range(2)]; m.sack(.72, 1.12, .24, .15, 'e0c488'); m.lathe([(.3, 0), (.34, .12), (.3, .34), (0, .36)], 12, K.ROCK, 1.1) if False else None
    else: k.hall(m, 1.8, 1., 1.4, 0, -.2, -.35, door=-.2, chh=False); k.dome(m, .4, -.5, 1.18, -.4, .08, .7, win=False, mat=k.stone, tint=1.15); m.lathe([(.44, 0), (.46, .7), (.4, .78), (.24, .98), (0, 1.02)], 14, K.STRAWWALL, 'f0d4a8') if False else [silo(m, .98, Z, r) for Z, r in ((-.65, .36), (.1, .32))]
def silo(m, x, z, r=.35):
    with m.at(x, 0, z): m.lathe([(r * .96, 0), (r * 1.04, r * 1.2), (r, r * 2.1)], 14, K.STRAWWALL, 'f0d4a8'); m.cone(r * 1.25, r * 1.1, 0, r * 2.05, 0, 14, K.THATCH, 1.); m.box(.2, .24, .04, 0, r * .9, r * 1.03, K.PLANK, .9, bev=0)
def lumber(m, c): bld.lumber(m, c)
def mine(m, c): bld.mine(m, c)
def props(m, c, k):
    k.yard(m, -1.8, 1.8, -.5, 1.8); k.yard(m, .5, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, .2); m.rack(1.2, .35, -.3); m.rack(-1.25, .4, .3, 'spear'); dummy(m, -.6, 1.05); dummy(m, .55, 1.15, .5); m.flag(-1.7, 0, 1.7, 1.9)
def barracks(m, c):
    k = S(c, 'g')
    if c == 'sel': k.hall(m, 3.0, 1.25, 1.6, 0, -.15, -.95, door=None, flat=True); k.portal(m, 1.1, 1.75, -.15, 0, -.2, 0, .3); [k.dome(m, .3, -.15 + X, 1.3, -1., .08, .5, win=False) for X in (-1., 1.)]; k.tower(m, .32, 1.6, 1.45, -.25, .8)
    elif c == 'mog': k.yurt(m, 1.05, -.75, -.75, blue=False); k.yurt(m, .72, .85, -1.0, door=.2); k.yurt(m, .55, 1.4, -.1, door=-.6) if False else None; k.tug(m, .25, -.1, 2.3); k.tug(m, -1.7, .2, 2.1)
    elif c == 'cin': k.hall(m, 2.9, 1.05, 1.5, .85, -.1, -.85, door=0); k.lantern(m, -.75, .15); k.lantern(m, .55, .15)
    else: k.hall(m, 3.0, 1.2, 1.5, .5, -.1, -.95, door=None); k.iwan(m, 1.15, 1.7, -.1, 0, -.24, 0, .3); [k.chh(m, X, 1.75, -.15, .16, .28, 4) for X in (-.5, .3)]
    props(m, c, k); m.banner(*{'sel': (.95, 1.05, -.13), 'mog': (.85, .7, -.26), 'cin': (1.05, 1.12, -.02), 'bab': (1.0, 1.1, -.17)}[c], .34, .66)
def archery(m, c):
    k = S(c, 'k')
    if c == 'mog': k.yurt(m, .95, -.7, -.9)
    elif c == 'sel': k.hall(m, 2.1, 1.05, 1.3, 0, -.6, -1.05, door=0, mud=True)
    elif c == 'cin': k.hall(m, 2.1, .95, 1.2, .75, -.55, -1.05, door=0, over=.34)
    else: k.hall(m, 2.1, 1.05, 1.3, .5, -.6, -1.05, door=0)
    k.shed(m, 1.0, 1.0, .9, .4, 1.3, -1.1) if c != 'cin' else shedc(m, k, 1.0, 1.0, .9, 1.3, -1.1)
    for i, X in enumerate((-1.2, -.3, .6)): m.target(X, .95 + .1 * (i % 2), .15 * (i - 1))
    k.yard(m, -1.8, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, -.2); m.hay(1.35, 1.2, w=.5, ry=.3); m.hay(1.4, .7, w=.45, ry=-.2); m.flag(-1.7, 0, .1, 1.8, shape='pennon'); m.rack(1.25, -.95, 0, 'spear'); [m.barrel(1.55, .1 + .3 * i, r=.11) for i in range(2)]
def shedc(m, k, w, d, h, x, z):
    with m.at(x, 0, z): [m.cyl(.05, h, X, 0, Z, 8, K.FLAT, LK) for X in np.linspace(-w / 2 + .1, w / 2 - .1, 3 if w > 1.8 else 2) for Z in (-d / 2 + .1, d / 2 - .1)]; m.box(w - .1, h * .9, .06, 0, 0, -d / 2 + .1, K.PLASTER, 'f0e4d4', bev=0); [m.box(w, .1, .07, 0, h - .1, Z, K.BOYALI, 1.1, bev=0) for Z in (-d / 2 + .1, d / 2 - .1)]; k.roof(m, w, d, .5, 0, h, 0, over=.2, up=.14)
def stable(m, c):
    k = S(c, 'k')
    if c == 'mog': k.yurt(m, .82, -1., -1.); k.shed(m, 1.9, 1.3, 1.05, .5, .75, -1.05)
    elif c == 'sel': k.hall(m, 1.5, 1.2, 1.5, 0, -1.1, -.95, door=0); k.shed(m, 2.1, 1.5, 1.1, .5, .8, -.95)
    elif c == 'cin': k.hall(m, 1.4, 1.0, 1.4, .7, -1.1, -.95, door=0, over=.3); shedc(m, k, 2.0, 1.4, 1.1, .8, -.95)
    else: k.hall(m, 1.4, 1.4, 1.5, .5, -1.15, -.95, door=0); k.shed(m, 2.2, 1.7, 1.45, .5, .8, -.9)
    for X in (.35, 1.2): m.box(.06, .7, 1.1, X, 0, -1., K.PLANK, .95)
    k.yard(m, -1.8, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, -.1); k.yard(m, -1.8, 1.8, -1.8, .1); m.hay(.1, -1.2, w=.42); m.hay(1.55, -1.2, w=.42); m.hay(-1.4, 1.4, w=.5, ry=.3); m.hay(-1.35, 1.35, .3, .45, -.1)
    with m.at(.6, 0, 1.35): m.box(1., .26, .34, mat=K.PLANK if c != 'bab' else k.stone, tint=.9); m.box(.88, .02, .24, 0, .24, 0, K.FLAT, '3f7f9a')
    with m.at(-.4, .62, .3): m.anchor('horse', 0, -.62, .3)
    m.flag(1.65, 0, -.1, 1.8, shape='swallow')
def siege(m, c):
    if c != 'cin': return bld.siege(m, c)
    k = S(c, 'k'); sh = k.shed; k = type(k)(); k.rooft, k.ridge_ = '6f8088', '8fa0a6'; k.shed = lambda m, w, d, h, rh, x=0, z=0, back=True: shedc(m, k, w, d, h, x, z); o = KITS['cin']; KITS['cin'] = k
    try: bld.siege(m, c)
    finally: KITS['cin'] = o
def smith(m, c):
    k = S(c, 'k')
    if c == 'mog': k.yurt(m, .8, -.45, -.4)
    elif c == 'sel': k.hall(m, 1.45, 1.05, 1.4, 0, -.5, -.4, door=0, mud=True)
    elif c == 'cin': k.hall(m, 1.4, .95, 1.3, .7, -.5, -.4, door=0, over=.28)
    else: k.hall(m, 1.45, 1.05, 1.4, .5, -.5, -.4, door=0)
    k.shed(m, 1.0, 1.1, .92, .36, .85, -.45) if c != 'cin' else shedc(m, k, 1.0, 1.1, .95, .9, -.45)
    m.box(.62, .55, .5, .85, 0, -.6, K.BRICK, .8); m.box(.4, .03, .3, .85, .54, -.6, K.FLAT, (1.6, .55, .12), fl=1); m.box(.4, 1.7, .36, .95, .5, -.85, K.BRICK, .85, taper=.06); m.anchor('smoke', .95, 2.25, -.85)
    with m.at(.55, 0, .7): m.cyl(.15, .26, seg=9, mat=K.BARK); m.box(.36, .1, .15, 0, .32, 0, K.STEEL, .6, bev=.03); m.box(.16, .08, .12, 0, .25, 0, K.STEEL, .55); m.rod((.16, .39, 0), (.32, .4, 0), .045, K.STEEL, .6, .01)
    m.rack(-.6, .95, .1); m.barrel(1.15, .85, tint='8a6844'); m.shield(-1.1, .35, .95, .18, .3, -.3); m.logs(1.05, 1.2, 2, .5, .06)
def market(m, c):
    k = S(c, 'g')
    if c == 'sel': k.hall(m, 2.7, 1.1, 1.4, 0, -.35, -1.05, door=None, flat=True, wins=False); k.portal(m, .95, 1.5, -.35, 0, -.4, 0, .24); [k.dome(m, .36, -.35 + X, 1.16, -1.05, .1, .6) for X in (-.9, 0, .9)]; [k.dr(m, -.35 + X, -.35, w=.4, h=.6, y=.02) for X in (-.98, .98)]
    elif c == 'mog': k.yurt(m, .95, -.75, -.9); k.yurt(m, .62, .75, -1.2, door=.2); cart(m, 1.45, 1.2, .8, .7, 2)
    elif c == 'cin': k.hall(m, 2.6, .95, 1.2, .8, -.4, -1.1, door=0); [k.lantern(m, X, -.15, k=.9) for X in (-1.45, .65)]
    else: k.hall(m, 2.6, 1.05, 1.3, .5, -.4, -1.1, door=None, wins=False); [k.dr(m, -.4 + X, -.45, w=.44, h=.66, y=.04) for X in (-.85, 0, .85)]; k.dome(m, .4, -.4, 1.25, -1.1, .12, .8, win=False)
    awning(m, -1.15, .6, 1.05, .7, goods=0, seed=1); awning(m, .25, .95, 1.05, .7, goods=1, seed=2); awning(m, 1.45, -.05, .95, .65, ry=pi / 2, team=0, tint={'sel': '3fa8a8', 'mog': 'e0902c', 'cin': 'e8b83c', 'bab': 'e07838'}[c], goods=2, seed=3)
    m.crate(-1.6, 1.4); m.crate(-1.3, 1.5, ry=.6); m.crate(-1.5, 1.43, .28, .24, .9)
    if c != 'mog': m.sack(1.15, 1.35); m.sack(1.4, 1.3); m.sack(1.28, 1.52); m.barrel(1.65, .95)
    rug(m, -.3, .02, 1.5, .6, .4, .1); [m.rod((-.6 + i * .16, .06, 1.7), (-.6 + i * .16, .06, 1.3), .06, K.KILIM if i % 2 else K.KUMAS, 1. if i % 2 else '3a6a9a', seg=8) for i in range(3)]
    if c == 'bab': [m.cone(.13, .16, .95 + .26 * i, 0, 1.62, 9, K.FLAT, t) for i, t in enumerate(('d8401c', 'e8a818', '6a8a28'))]
# ---------------------------------------------------------------- mabetler
def temple(m, c):
    k = S(c, 'y')
    if c == 'sel': # medrese: taç kapı, çifte minare, kümbet
        m.box(3.5, .12, 3.4, 0, 0, 0, K.COBBLE, 1.1); k.hall(m, 2.6, 1.3, 2.0, 0, -.15, -.45, door=None, flat=True, y=.05); k.dome(m, .68, -.15, 1.42, -.6, .28); k.portal(m, 1.25, 2.1, -.15, .1, .5, 0, .42); [k.minaret(m, -.15 + X, .62, 3.9, .12, 1) for X in (-.84, .84)]; k.kumbet(m, .48, 1.35, 1.28, .85, .08) if False else None; k.kumbet(m, .42, 1.2, 1.35, 1.2, .1); cyp(m, -1.45, 1.35, .8); m.lathe([(.26, .1), (.26, .34), (.2, .35), (.18, .24), (0, .24)], 8, K.MARBLE, sharp=True) if False else None
    elif c == 'mog': # ovoo ve şaman otağı
        k.yurt(m, 1.0, -.55, -.6, blue=True, door=.4); ovoo(m, 1.0, .75, 1.1); [k.tug(m, X, Z, 2.2, n=3) for X, Z in ((-1.5, .75), (1.6, -.9))]; fire(m, -.35, 1.25); [m.ball(.08, -.35 + math.sin(a) * .28, .05, 1.25 + math.cos(a) * .28, 6, 4, K.ROCK, noise=.2, seed=int(a * 9)) for a in np.linspace(0, 5.6, 8)]
    elif c == 'cin': # sekizgen pagoda
        m.box(2.9, .22, 2.9, -.15, 0, -.35, K.MARBLE, 1.); [k.rail(m, *q, .22) for q in ((-1.55, 1.05, -.6, 1.05), (.3, 1.05, 1.25, 1.05), (1.25, 1.05, 1.25, -1.75))]; m.box(2.0, .14, 2.0, -.15, .22, -.35, K.MARBLE, .96); k.pagoda(m, .82, 5, .66, -.15, .36, -.35, .87); [m.box(.8, .1, .24, -.15, i * .1, 1.42 - i * .12, K.MARBLE, .98) for i in range(3)]; [k.lion(m, X, 1.45, 0, 0, .8) for X in (-.75, .45)]; bonsai(m, 1.35, 1.3, 1.1); m.lathe([(.12, 0), (.2, .1), (.19, .28), (.24, .32)], 10, K.GOLD, .75) if False else brazier(m, -.15, 1.68 if False else .85, .22)
    else: # inci camii: mermer, üç soğan kubbe
        m.box(3.5, .24, 3.3, 0, 0, 0, k.stone, .95); m.box(3.3, .04, 3.1, 0, .23, 0, K.MARBLE, .97); m.box(2.8, 1.25, 1.35, 0, .25, -.65, K.MARBLE, k.W); [m.box(2.84, .04, 1.39, 0, y, -.65, k.stone, 1., bev=0) for y in (.5, 1.28)]; k.chajja(m, 2.8, 1.35, 1.46, .16, 0, -.65); k.ring(m, 2.8, 1.35, 1.54, 0, -.65, .16, K.MARBLE, k.W); k.iwan(m, 1.15, 1.75, 0, .25, .0, 0, .28, K.MARBLE, k.W); [k.iwan(m, .74, 1.15, X, .25, .0, 0, .14, K.MARBLE, k.W, door=False) for X in (-.98, .98)]
        k.dome(m, .58, 0, 1.55, -.65, .22, 1.1); [k.dome(m, .4, X, 1.5, -.65, .16, .8) for X in (-.92, .92)]; [k.minaret(m, X, .1, 3.3, .11, 1, y=.2) for X in (-1.5, 1.5)]; k.win(m, 1.4, .6, -.65, pi / 2); pool(m, 0, 1.0, 1.4, .5, .24)
def brazier(m, x, z, y=0):
    with m.at(x, y, z): m.lathe([(.1, .1), (.19, .16), (.2, .34), (.24, .37)], 10, K.GOLD, .8); [m.rod((math.sin(a) * .13, 0, math.cos(a) * .13), (math.sin(a) * .12, .16, math.cos(a) * .12), .025, K.GOLD, .7, seg=5) for a in (0, 2.1, 4.2)]; m.anchor('smoke', 0, .5, 0); [m.rod((X, .34, 0), (X, .58, 0), .008, K.FLAT, 'c84020', seg=4) for X in (-.04, 0, .05)]
def ovoo(m, x, z, k=1.):
    with m.at(x, 0, z, sc=k):
        g = np.random.default_rng(3); [m.kaya(.12 + .06 * g.random(), math.sin(a) * r, h, math.cos(a) * r, K.ROCK, 1. + .15 * g.random(), .75, n=11, seed=i, pah=.08, ry=i) for i, (a, r, h) in enumerate([(j * 2.4, .52 - .5 * (j / 26), .06 + .5 * (j / 26)) for j in range(26)])]; [m.rod((math.sin(a) * .1, .4, math.cos(a) * .1), (math.sin(a) * .3, 1.45, math.cos(a) * .3), .022, K.BARK, 1.1, .01, 5) for a in (0, 1.3, 2.6, 3.9, 5.2)]
        for i in range(12): a = i * .52; c = ('2f7ac8', 'f0f0ea', '2f7ac8', 'e0b030')[i % 4]; r = .24 + .1 * (i % 3); m.box(.07, .34, .012, math.sin(a) * r, .82 + .14 * (i % 4), math.cos(a) * r, K.CLOTH, c, ry=a, bev=0, fl=2, sway=.6)
        [m.rod((math.sin(a) * .28, 1.4, math.cos(a) * .28), (math.sin(a) * .95, .12, math.cos(a) * .95), .008, K.LEATHER, 1.2, seg=4) for a in (.6, 2.2, 3.8, 5.4)]
# ---------------------------------------------------------------- savunma
def tower(m, c):
    k = S(c, 'g'); r = {'sel': .62, 'mog': .54, 'cin': .52, 'bab': .6}[c]; h = {'sel': 2.9, 'mog': 2.6, 'cin': 3.2, 'bab': 2.9}[c]; k.tower(m, r, h); k.dr(m, 0, {'sel': .66, 'mog': .64, 'cin': .665, 'bab': .64}[c], y=.02, w=.34, h=.62); m.banner(*{'sel': (.44, 2.5, .47), 'mog': (0, 2.5, .72), 'cin': (0, 2.42, .56), 'bab': (.43, 2.45, .46)}[c], .3, .8, ry=.78 if c in ('sel', 'bab') else 0); m.anchor('fire', 0, 3.2, 0); m.torch(.45, .9, .68)
def wallpost(m, c):
    k = S(c, 'g')
    if c == 'mog': m.box(.62, 1.3, .62, mat=K.STRAWWALL, tint='ecd4ac', taper=.04); m.box(.7, .08, .7, 0, 1.28, 0, K.BEAM, '8a5a3a'); m.cyl(.09, .5, 0, 1.3, 0, 8, K.FLAT, 'b43a24'); m.cone(.26, .34, 0, 1.7, 0, 10, K.FELT, 'fffaf0'); m.ball(.05, 0, 2.06, 0, 7, 5, K.GOLD)
    else:
        m.box(.64, 1.42, .64, mat=k.stone, tint=k.st); m.box(.74, .08, .74, 0, 1.4, 0, k.stone if c != 'bab' else K.MARBLE, {'sel': 'f6ecd4', 'cin': 'd4d8d4', 'bab': 'f8f4ec'}[c])
        if c == 'sel': m.box(.66, .16, .66, 0, 1.1, 0, K.TASOYMA, 1.15, bev=0); [m.box(.17, .2, .17, X, 1.47, Z, k.stone, k.st, bev=.02) for X in (-.24, .24) for Z in (-.24, .24)]
        elif c == 'cin': [m.box(.2, .22, .2, X, 1.47, Z, k.stone, k.st, bev=.02) for X in (-.24, .24) for Z in (-.24, .24)]
        else: k.chh(m, 0, 1.47, 0, .22, .26, 4)
def wallarm(m, c):
    with m.at(0, 0, .25, pi / 2): S(c).wallseg(m, .5)
def wallarmd(m, c):
    with m.at(0, 0, .3536, pi / 2): S(c).wallseg(m, .7072)
def gate(m, c):
    k = S(c, 'g')
    if c == 'cin':
        for X in (-1.02, 1.02): m.box(.95, 1.5, .8, X, 0, 0, k.stone, k.st, taper=.05); [m.merlons(X - .44, Z, X + .44, Z, 1.58, k.stone, k.st, .2, .2, .09, .13) for Z in (.32, -.32)]
        for Z, A in ((.3, 0), (-.3, pi)):
            with m.at(0, 0, Z, A): a = m.archpts(1.12, 1.3, 'round', 10); m.ribbon(a, [(-.62, 0)] + [(-.62 + 1.24 * i / 10, 1.55) for i in range(11)] + [(.62, 0)], .1, k.stone, k.st); m.ribbon(a, m.archpts(1.12, 1.3, 'round', 10, .08), .13, K.MARBLE, .95)
        m.box(2.96, .1, .84, 0, 1.5, 0, k.stone, 'd4d8d4'); m.box(1.6, .55, .5, 0, 1.6, 0, K.LAKE, 1.1, bev=0); m.box(1.64, .1, .54, 0, 2.05, 0, K.BOYALI, 1.15, bev=0); [m.cyl(.045, .55, X, 1.6, .27, 8, K.FLAT, LK) for X in (-.8, -.27, .27, .8)]; k.roof(m, 1.6, .5, .5, 0, 2.15, 0, over=.28, up=.2); m.banner(-1.02, 1.3, .42, .28, .7); return
    if c == 'mog':
        for X in (-1.12, 1.12):
            with m.at(X, 0, 0): k.tower(m, .34, 1.75, cone=.9)
        [m.cyl(.08, 1.7, X, 0, 0, 8, K.FLAT, 'b43a24') for X in (-.68, .68)]; m.box(1.9, .24, .26, 0, 1.6, 0, K.BOYALI, 1.15); m.box(1.7, .3, .06, 0, 1.28, .06, K.KECENAK, 1.1, bev=0); m.box(2., .08, .34, 0, 1.84, 0, K.FLAT, 'c23c22'); [m.ball(.08, X, 1.98, 0, 8, 6, K.GOLD, sy=1.5) for X in (-.5, 0, .5)]; m.banner(-1.12, 1.55, .47, .26, .6); return
    for X in (-1.12, 1.12):
        with m.at(X, 0, 0): k.tower(m, .36, 1.85, cone=.8)
    for Z, A in ((.14, 0), (-.14, pi)):
        with m.at(0, 0, Z, A):
            K1 = 'point' if c == 'sel' else 'cusp'; n = 12; a = m.archpts(1.22, 1.42, K1, n); o = [(-.8, 0)] + [(-.8 + 1.6 * i / n, 1.9) for i in range(n + 1)] + [(.8, 0)]; m.ribbon(a, o, .16, K.TASOYMA if c == 'sel' else k.stone, 1.15 if c == 'sel' else k.st); m.ribbon(a, m.archpts(1.22, 1.42, K1, n, .08), .19, k.stone if c == 'sel' else K.MARBLE, 'f6ecd4' if c == 'sel' else k.W, TQ if c == 'sel' else None)
    m.box(1.62, .1, .7, 0, 1.88, 0, k.stone if c == 'sel' else K.MARBLE, 'f6ecd4'); m.box(1.3, .16, .02, 0, 1.68, .31, K.TURKUAZ if c == 'sel' else K.PIETRA, 1.1, bev=0)
    if c == 'sel': [m.box(.2, .24, .12, X, 1.96, .26, k.stone, k.st, bev=.02) for X in (-.6, -.2, .2, .6)]
    else: [k.chh(m, X, 1.96, 0, .15, .24, 4) for X in (-.55, 0, .55)]
    m.banner(-1.12, 1.55, .42, .26, .7)
def castle(m, c):
    k = S(c, 'g')
    if c == 'sel':
        for (x, z), r, h in zip(((-1.75, 1.65), (1.75, 1.65), (1.75, -1.65), (-1.75, -1.65)), (.56, .56, .52, .52), (2.5, 2.5, 2.9, 2.9)): k.tower(m, r, h, x, z)
        for A, L, D in ((0, 3.4, 1.65), (pi / 2, 3.1, 1.75), (pi, 3.4, 1.65)):
            with m.at(0, 0, 0, A):
                with m.at(0, 0, D): k.wallseg(m, L, 1.8, .5)
        k.tower(m, .9, 3.9, -.25, -.45); m.box(1.7, 1.9, 1.3, .9, 0, -.9, k.stone, k.st); k.dome(m, .55, .95, 1.95, -.9, .2, .9); k.portal(m, 1.35, 2.55, 0, 0, 1.75, 0, .5); [m.box(.2, .24, .12, X, 2.65, 2.1, k.stone, k.st, bev=.02) for X in (-.5, -.17, .17, .5)]; eagle(m, 0, 1.98, 2.27, .95); [m.banner(X, 1.95, 2.24, .36, 1.) for X in (-1.75, 1.75)]; m.banner(.12, 3.1, .48, .5, 1.1)
    elif c == 'mog':
        m.box(4.7, .7, 4.7, 0, 0, 0, K.STRAWWALL, 'ecd4ac', taper=.2, bev=.05)
        for x, z in ((-1.9, 1.9), (1.9, 1.9), (1.9, -1.9), (-1.9, -1.9)): k.tower(m, .5, 2.35, x, z)
        for A in (0, pi / 2):
            with m.at(0, .55, 0, A):
                for sg in ((-1, 1) if A == 0 else (0,)):
                    with m.at(sg * 1.05 if A == 0 else 0, 0, 1.9): k.wallseg(m, 1.15 if A == 0 else 2.8, 1.1, .4)
        m.box(2.9, .5, 2.7, 0, .6, -.35, k.stone, k.st, taper=.06); m.box(3., .07, 2.8, 0, 1.08, -.35, K.PLANK, 1.05); k.yurt(m, 1.18, -.1, -.4, 1.0, 1.2, y=1.14, blue=True); [k.yurt(m, .42, X, Z, y=1.14, door=None) for X, Z in ((1.1, .6), (-1.2, .55))] if False else None
        for X in (-.55, .55): m.cyl(.1, 2.3, X, 0, 2.05, 8, K.FLAT, 'b43a24')
        m.box(1.7, .26, .3, 0, 2.2, 2.05, K.BOYALI, 1.15); k.roof(m, 1.7, .3, .5, 0, 2.46, 2.05); [m.box(1.1, .13, .3, 0, i * .13, 2.72 - i * .2, K.PLANK, 1.) for i in range(6)]; [k.tug(m, X, 2.45, 2.7, n=4) for X in (-1.0, 1.0)]; m.banner(-1.9, 1.95, 2.5, .34, .9) if False else [m.banner(X, 2.0, 2.4, .32, .8) for X in (-1.9, 1.9)]
    elif c == 'cin':
        y_ = S(c, 'y'); m.box(4.7, 1.7, 4.7, 0, 0, 0, k.stone, k.st, taper=.16, bev=.05); m.box(4.75, .4, 4.75, 0, 0, 0, K.RUBBLE, 'a8aca8', taper=.05); m.box(4.46, .1, 4.46, 0, 1.68, 0, k.stone, 'd4d8d4'); e = 2.14
        for a, b in (((-e, e), (e, e)), ((e, e), (e, -e)), ((e, -e), (-e, -e)), ((-e, -e), (-e, e))): m.merlons(*a, *b, 1.78, k.stone, k.st, .24, .26, .12, .15)
        for x, z in ((-1.75, 1.75), (1.75, 1.75), (1.75, -1.75), (-1.75, -1.75)):
            with m.at(x, 1.72, z): m.box(.7, .6, .7, mat=K.LAKE, tint=1.1, bev=0); m.box(.74, .1, .74, 0, .5, 0, K.BOYALI, 1.15, bev=0); k.roof(m, .7, .7, .5, 0, .6, 0, over=.24, up=.18, ridge=.16)
        y_.dbl(m, 2.7, .95, 1.7, -.0, -.25, 1.72, .85, .2); m.box(1.5, 1.86, .4, 0, 0, 2.25, k.stone, k.st); m.door(.8, 1.15, 0, 0, 2.45, 0, 'round', K.MARBLE, .98, None, .1, .08, wood='a82a1a'); [m.ball(.022, X, Y, 2.485, 5, 4, K.GOLD) for X in (-.26, -.1, .1, .26) for Y in np.linspace(.2, .85, 5)]; m.box(.8, .24, .05, 0, 1.42, 2.45, K.FLAT, '24408a'); m.box(.64, .13, .06, 0, 1.475, 2.45, K.GOLD, bev=0); m.merlons(-.72, 2.36, .72, 2.36, 1.86, k.stone, k.st, .22, .22, .1, .14); [k.lion(m, X, 2.62, 0, 0, .85) for X in (-1.05, 1.05)]; [m.banner(X, 1.55, 2.3, .36, 1.1) for X in (-1.75, 1.75)]; m.flag(-1.15, 1.75, 1.4, 1.5); m.flag(1.15, 1.75, 1.4, 1.5)
    else: # Agra / Kızıl Kale
        for (x, z), r, h in zip(((-1.8, 1.6), (1.8, 1.6), (1.8, -1.7), (-1.8, -1.7)), (.56, .56, .5, .5), (2.35, 2.35, 2.7, 2.7)): k.tower(m, r, h, x, z)
        for A, L, D in ((0, 3.4, 1.6), (pi / 2, 3.2, 1.8), (pi, 3.4, 1.7)):
            with m.at(0, 0, 0, A):
                with m.at(0, 0, D): k.wallseg(m, L, 1.75, .5)
        m.box(2.6, 2.3, 2.0, -.1, 0, -.5, k.stone, k.st, top=k.stone); [m.box(2.64, .05, 2.04, -.1, y, -.5, K.MARBLE, k.W, bev=0) for y in (1.55, 2.2)]; k.chajja(m, 2.6, 2.0, 2.3, .2, -.1, -.5); k.ring(m, 2.6, 2.0, 2.38, -.1, -.5, .18); k.dome(m, .68, -.1, 2.38, -.5, .3, 1.2); [k.chh(m, -.1 + X, 2.4, -.5 + Z, .24, .36, 4) for X in (-1.05, 1.05) for Z in (-.75, .75)]; [k.win(m, -.1 + X, 1.65, .5, 0) for X in (-.9, -.45, .45, .9)]; [k.win(m, 1.2, 1.65, -.5 + Z, pi / 2) for Z in (-.5, 0, .5)]
        [k.tower(m, .34, 2.35, X, 1.95, cone=.9) for X in (-.78, .78)]; k.iwan(m, 1.25, 2.1, 0, 0, 1.75, 0, .42); [k.chh(m, X, 2.16, 1.98, .13, .22, 4) for X in (-.4, 0, .4)]; [m.banner(X, 1.9, 2.2, .34, 1.) for X in (-1.8, 1.8)]; m.flag(-.1, 3.5, -.5, .01, .01, .01) if False else m.flag(1.3, 2.4, -1.3, 1.3, .7, .4)
def eagle(m, x, y, z, k=1.):
    """çift başlı kartal kabartması"""
    with m.at(x, y, z, sc=k):
        m.plate([(-.09, -.16), (-.1, .06), (0, .1), (.1, .06), (.09, -.16), (0, -.24)], .04, K.MARBLE, .95)
        for s_ in (-1, 1): m.plate([(s_ * .08, .06), (s_ * .3, .16), (s_ * .34, -.02), (s_ * .26, -.18), (s_ * .1, -.1)], .03, K.MARBLE, .9); m.rod((s_ * .03, .06, .02), (s_ * .09, .2, .03), .032, K.MARBLE, .95, .026, 6); m.ball(.042, s_ * .1, .22, .035, 7, 5, K.MARBLE, .95); m.cone(.016, .06, s_ * .16, .21, .035, 5, K.GOLD) if False else m.rod((s_ * .12, .22, .035), (s_ * .19, .2, .035), .018, K.GOLD, 1., .004, 5)
        m.plate([(-.08, -.22), (-.13, -.38), (0, -.34), (.13, -.38), (.08, -.22)], .03, K.MARBLE, .9)
# ---------------------------------------------------------------- şehir merkezi
def tc(m, c, t):
    k = S(c, 'y')
    if c == 'sel':
        m.box(4.6, .14, 4.6, 0, 0, 0, K.COBBLE, 1.1); h = 1.45 + .15 * (t > 1); m.box(3.4, h, 2.7, -.25, .1, -.65, k.stone, k.st, top=K.STRAWWALL, toptint='d8c294'); m.box(3.44, .2, 2.74, -.25, h - .22, -.65, K.TASOYMA, 1.15, bev=0); m.box(3.54, .07, 2.84, -.25, h - .02, -.65, k.stone, 'f6ecd4')
        with m.at(-.25, 0, -.65): k.parapet(m, 3.46, 2.76, h + .08, .16)
        k.portal(m, 1.5, 2.2 + .25 * (t > 1), -.25, .1, .7, 0, .46); [k.win(m, -.25 + X, .5, .7, 0, .26, .5) for X in (-1.2, 1.2)]; [k.win(m, 1.45, .5, Z, pi / 2, .26, .5) for Z in (-1.6, -.95, -.3, .35)]; k.dome(m, .95 if t > 1 else .72, -.35, h + .1, -.8, .36 if t > 1 else .24, 1.3); [k.tower(m, .34, 1.9 + .15 * t, -.25 + X, .62, cone=1.) for X in (-1.7, 1.7)]
        if t > 1: [k.dome(m, .34, -.35 + X, h + .1, -.8 + Z, .1, .6, win=False) for X in (-1.25, 1.2) for Z in (-.8, .85)]; eagle(m, -.25, 2.02, 1.2, .8)
        if t > 2: [k.minaret(m, -.25 + X, .92, 4.7, .13, 1) for X in (-.98, .98)]; k.kumbet(m, .52, 1.5, 1.85, -1.75, .1)
        k.kumbet(m, .4, .95, 1.75, 1.6, .1) if t > 1 else awn(m, 1.6, 1.4, .9); m.flag(-2.05, .1, 2.0, 2.2, .7, .42); m.flag(1.1, .1, 2.1, 1.9); m.box(.6, .34, .6, -1.45, .12, 1.95, K.MARBLE); m.box(.5, .02, .5, -1.45, .46, 1.95, K.FLAT, '3c98b8', bev=0); m.barrel(2.0, .5); cyp(m, 2.05, -.4, .85) if t < 3 else None
    elif c == 'mog':
        m.box(4.3, .34, 3.7, -.1, 0, -.45, k.stone, k.st, taper=.05); m.box(4.35, .07, 3.75, -.1, .33, -.45, K.PLANK, 1.05); r = 1.32 + .12 * (t - 1); k.yurt(m, r, -.25, -.6, 1.1, 1.08, y=.4, blue=t > 1); [m.box(1.1, .1, .28, -.25, i * .1, 1.78 - i * .16, K.PLANK) for i in range(4)]
        k.yurt(m, .64, 1.75, 1.2, door=.3); k.yurt(m, .58, -1.75, 1.5, door=-.1) if t > 1 else None; [k.tug(m, X, 2.0, 2.3 + .2 * t, n=2 + t) for X in (-1.15, .65)]; fire(m, -.25, 2.25)
        if t > 2: k.hall(m, 1.5, .9, 1.1, .75, 1.45, -1.7, door=0, y=.3); [m.rod((X, .4, 1.0), (X, 2.0, 1.0), .05, K.FLAT, 'c23c22', seg=8) for X in ()]
        m.flag(2.05, 0, -.3, 2.6, .8, .46); cart(m, 1.35, 2.2, -.15, .65, 2) if t < 3 else k.lion(m, 1.2, 2.2, .3) if False else cart(m, 1.4, 2.2, -.15, .6, 2)
        if t > 1: [m.rod((-.25 + X * r * .4, .4, .85), (-.25 + X * r * .42, 1.5, .95), .035, K.GOLD, 1., seg=6) for X in ()]
    elif c == 'cin':
        w = {1: 3.0, 2: 3.3, 3: 3.5}[t]; m.box(4.6, .22, 4.4, 0, 0, -.05, K.MARBLE, .96); m.box(4.1, .24, 3.2, 0, .2, -.5, K.MARBLE, 1.); [k.rail(m, *q, .22) for q in ((-2.25, 2.1, -.6, 2.1), (.6, 2.1, 2.25, 2.1), (2.25, 2.1, 2.25, -2.2))]; [k.rail(m, *q, .44) for q in ((-2.0, 1.05, -.6, 1.05), (.6, 1.05, 2.0, 1.05), (2.0, 1.05, 2.0, -2.05))]
        [m.box(1.05, .11, .24, 0, i * .11, 2.3 - i * .14, K.MARBLE, .98) for i in range(3)]; [m.box(1.05, .1, .22, 0, .22 + i * .11, 1.3 - i * .13, K.MARBLE, .98) for i in range(3)]
        if t == 1: k.hall(m, w, 1.15, 1.7, 1.05, 0, -.7, door=0, y=.42, base=.08, white=True)
        else: k.dbl(m, w, 1.1 + .08 * t, 1.9, 0, -.7, .42, .95 + .08 * t, .1)
        if t > 2: [pav(m, k, X, 1.5, .24) for X in (-1.75, 1.75)]
        [k.lion(m, X, 1.75, 0, .22, .9) for X in (-.85, .85)]; [k.lantern(m, X, 2.25) for X in (-1.3, 1.15)]; m.flag(-2.1, .2, 1.75 if t < 3 else 2.2, 2.3, .4, .9, pi); brazier(m, 0, 1.62, .22) if t > 1 else bonsai(m, 1.8, 1.6, 1.1, y=.22)
    else:
        m.box(4.6, .18, 4.6, 0, 0, 0, k.stone, .95); m.box(4.4, .03, 4.4, 0, .17, 0, K.MARBLE, .9, bev=0); h = 1.5 + .2 * (t > 1); m.box(3.0, h, 2.5, -.2, .15, -.65, k.stone, k.st, top=k.stone); [m.box(3.04, .05, 2.54, -.2, y, -.65, K.MARBLE, k.W, bev=0) for y in (.45, h - .1)]; k.chajja(m, 3.0, 2.5, h + .14, .3, -.2, -.65); k.ring(m, 3.0, 2.5, h + .24, -.2, -.65, .2); k.iwan(m, 1.4, 2.0 + .25 * (t > 1), -.2, .15, .6, 0, .4)
        [k.win(m, -.2 + X, .65, .6, 0, .3, .56) for X in (-1.1, 1.1)]; [k.win(m, 1.3, .65, Z, pi / 2, .3, .56) for Z in (-1.5, -.85, -.2)]; [k.chh(m, -.2 + X, h + .2, -.65 + Z, .3, .42, 4) for X in (-1.2, 1.2) for Z in (-.95, .95)]
        if t == 1: k.chh(m, -.2, h + .2, -.75, .55, .5, 8)
        else: k.dome(m, .72 if t == 2 else .84, -.2, h + .2, -.75, .34, 1.2)
        if t > 2: [k.tower(m, .32, 2.5, -.2 + X, .75, cone=1.) for X in (-1.85, 1.85)]; pool(m, -.2, 1.85, 1.9, .5, .18)
        else: pool(m, -.2, 1.85, 1.3, .5, .18)
        [pot(m, X, 2.05, 1.1) for X in (-1.75, 1.35)]; m.flag(-2.1, .1, 1.6, 2.3, .7, .42); m.flag(2.05, .1, 2.05, 1.9); jharokha(m, k, 1.3, 1.05, -.2, pi / 2) if t > 1 else None; palm(m, 2.0, -1.7, .62) if t < 3 else palm(m, 2.05, -1.5, .62)
def pav(m, k, x, z, y=0, w=.7):
    with m.at(x, y, z): m.box(w + .2, .12, w + .2, mat=K.MARBLE); [m.cyl(.045, .85, sx * w / 2, .1, sz * w / 2, 8, K.FLAT, LK) for sx in (-1, 1) for sz in (-1, 1)]; m.box(w + .12, .13, w + .12, 0, .82, 0, K.BOYALI, 1.15, bev=0); k.roof(m, w, w, .55, 0, .94, 0, over=.24, up=.18, ridge=.06); m.ball(.07, 0, 1.56, 0, 8, 6, K.GOLD, sy=1.3)
# ---------------------------------------------------------------- harikalar
def wonder(m, c):
    k = S(c, 'y')
    if c == 'sel': # Divriği / Gök Medrese karışımı büyük külliye
        m.box(5.8, .2, 5.8, 0, 0, 0, K.MARBLE, .92); m.box(4.4, 1.8, 3.9, 0, .15, -.55, k.stone, k.st, top=K.STRAWWALL, toptint='d8c294'); m.box(4.44, .24, 3.94, 0, 1.58, -.55, K.TASOYMA, 1.15, bev=0); m.box(4.54, .08, 4.04, 0, 1.82, -.55, k.stone, 'f6ecd4')
        with m.at(0, 0, -.55): k.parapet(m, 4.46, 3.96, 1.94, .2)
        k.portal(m, 2.0, 3.3, 0, .2, 1.4, 0, .6); eagle(m, 0, 3.0, 2.03, 1.1); [k.minaret(m, X, 1.75, 6.6, .19, 1) for X in (-1.32, 1.32)]; [k.tower(m, .42, 2.4, X, Z) for X, Z in ((-2.3, 1.35), (2.3, 1.35), (2.3, -2.4), (-2.3, -2.4))]
        m.box(2.3, .8, 2.3, 0, 1.95, -.85, k.stone, k.st); m.box(2.34, .2, 2.34, 0, 2.45, -.85, K.TURKUAZ, 1.1, bev=0); k.dome(m, 1.12, 0, 2.72, -.85, .42, 1.8); [k.dome(m, .4, X, 1.95, Z, .14, .8, win=False) for X in (-1.65, 1.65) for Z in (-1.9, -.85, .2)]; [k.win(m, X, .55, 1.4, 0, .3, .62) for X in (-1.6, 1.6)]; [k.win(m, 2.2, .55, Z, pi / 2, .3, .62) for Z in (-1.8, -1.15, -.5, .15, .75)]; k.kumbet(m, .55, 1.4, -2.2, 2.25, .15) if False else None
        with m.at(0, .2, 2.55): m.lathe([(.36, 0), (.36, .24), (.3, .26), (.28, .16), (0, .16)], 8, K.MARBLE, sharp=True); m.lathe([(.27, .19), (0, .191)], 12, K.FLAT, '3c98b8')
        [cyp(m, X, 2.45, 1.05) for X in (-2.3, 2.3)]; [m.flag(X, .2, 2.4, 2.4) for X in (-1.75, 1.75)]
    elif c == 'mog': # Karakurum: gümüş ağaç ve Tümen Amgalan sarayı
        m.box(5.7, .4, 5.7, 0, 0, 0, k.stone, k.st, taper=.08); m.box(5.4, .05, 5.4, 0, .39, 0, K.COBBLE, 1.1); k.hall(m, 3.6, 1.25, 2.0, .9, -.2, -1.45, y=.4, door=0); W, D, Y = 2.2, 1.2, 2.45; m.box(W, .75, D, -.2, Y, -1.45, K.PLASTER, 'f6e4c4', bev=0); m.box(W + .04, .16, D + .04, -.2, Y + .59, -1.45, K.BOYALI, 1.1, bev=0); [m.cyl(.06, .75, -.2 + X, Y, -1.45 + D / 2, 8, K.FLAT, LK) for X in (-1.1, -.37, .37, 1.1)]; [k.win(m, -.2 + X, Y + .16, -1.45 + D / 2, 0, .4, .36) for X in (-.73, 0, .73)]; [k.win(m, -.2 + W / 2, Y + .16, -1.45 + Z, pi / 2, .4, .36) for Z in (-.3, .3)]; k.roof(m, W, D, 1.0, -.2, Y + .75, -1.45, tint=YEL)
        k.yurt(m, .85, 1.95, -.2, y=.42, blue=True, door=.4); k.yurt(m, .75, -2.05, .1, y=.42, door=-.1); silver(m, -.05, 1.0, .42); [k.tug(m, X, 2.5, 3.2, n=5, y=.4) for X in (-1.5, 1.4)]; [m.flag(X, .4, 1.7, 2.8, .8, .5) for X in (-2.5, 2.5)]; [m.box(1.6, .12, .28, -.05, i * .12, 3.0 - i * .16, K.ASHLAR, .95) for i in range(4)]; [k.lion(m, X, 2.55, 0, .4, .9) for X in ()]
    elif c == 'cin': # Gök Tapınağı
        for i, (R, h) in enumerate(((2.85, .34), (2.4, .34), (1.95, .34))):
            y = i * .34; m.lathe([(R, y), (R, y + h - .05), (R + .06, y + h - .04), (R + .06, y + h), (0, y + h + .001)], 32, K.MARBLE, 1., sharp=True); n = 26 - i * 4
            for j in range(n):
                a = j / n * 2 * pi; b = (j + 1) / n * 2 * pi
                if min(abs(a % (pi / 2)), pi / 2 - abs(a % (pi / 2))) < .13: continue
                m.box(.055, .24, .055, math.sin(a) * R * .98, y + h, math.cos(a) * R * .98, K.MARBLE, 1.05, ry=a, bev=.01)
                if min(abs(b % (pi / 2)), pi / 2 - abs(b % (pi / 2))) >= .13: q = (a + b) / 2; m.box(R * (b - a) * .98, .12, .03, math.sin(q) * R * .975, y + h + .04, math.cos(q) * R * .975, K.MARBLE, .97, ry=q, bev=0)
        for A in (0, pi / 2):
            with m.at(0, 0, 0, A): [m.box(.75, .1, .16, 0, i * .114, 3.02 - i * .13, K.MARBLE, .98) for i in range(9)]
        Y = 1.02; B = '2456b8'
        for i, (r, h, R, rh) in enumerate(((1.35, 1.0, 1.95, .5), (1.05, .5, 1.6, .5), (.74, .45, 1.28, 1.15))):
            m.lathe([(r, Y), (r, Y + h)], 24, K.LAKE, 1.15); m.lathe([(r * 1.03, Y + h - .2), (r * 1.03, Y + h)], 24, K.BOYALI, 1.2); n = 12
            [m.cyl(.06 - .01 * i, h, math.sin(a) * r * 1.04, Y, math.cos(a) * r * 1.04, 8, K.FLAT, LK) for a in np.arange(n) / n * 2 * pi]; Y += h; last = i == 2; T = np.linspace(0, 1, 6); r1 = .06 if last else (1.05, .74)[i] * .98; m.lathe([(R - (R - r1) * t, Y - .06 + rh * (t ** 1.45)) for t in T], 32, K.SIRLI, B); m.lathe([(R * .99, Y - .13), (R * 1.005, Y - .055)], 32, K.FLAT, YEL); m.lathe([(R * .99, Y - .13), (r, Y - .02)], 32, K.FLAT, '2f7a5c')
            if m.q > .5: [[m.rod((math.sin(a) * p[0], p[1], math.cos(a) * p[0]), (math.sin(a) * q[0], q[1], math.cos(a) * q[0]), .018, K.SIRLI, '6a96e8', seg=4, cap=False) for p, q in zip(P, P[1:])] for P in ([(R - (R - r1) * t, Y - .05 + rh * (t ** 1.45)) for t in T],) for a in np.arange(24) / 24 * 2 * pi]
            Y += rh * .82
        m.lathe([(.2, Y + .12), (.22, Y + .2), (.12, Y + .28), (.2, Y + .42), (.16, Y + .56), (.06, Y + .7), (0, Y + .86)], 14, K.GOLD); m.box(.62, .34, .06, 0, 2.3, 1.62, K.FLAT, '24408a'); m.box(.46, .22, .07, 0, 2.36, 1.62, K.GOLD, bev=0); k.dr(m, 0, 1.4, y=1.02, w=.62, h=.78); [brazier(m, X, 2.05, .68) for X in (-.75, .75)]; [cyp(m, X, Z, 1.) for X, Z in ((-2.5, 2.5), (2.5, 2.5), (2.5, -2.5))]; [k.lantern(m, X, 2.85, k=1.1) for X in (-1.1, .95)]
    else: # Tac Mahal
        m.box(5.8, .16, 5.8, 0, 0, 0, k.stone, 1.); m.box(5.0, .5, 4.6, 0, .1, -.5, K.MARBLE, k.W); [m.box(5.04, .05, 4.64, 0, y, -.5, K.MARBLE, .88, bev=0) for y in (.2, .54)]; Y = .6; w = 1.5
        c_ = .55; P = [(-w + c_, w), (w - c_, w), (w, w - c_), (w, -w + c_), (w - c_, -w), (-w + c_, -w), (-w, -w + c_), (-w, w - c_)]; H = 1.95
        with m.at(0, Y, -.5):
            for (x0, z0), (x1, z1) in zip(P, P[1:] + P[:1]): L = math.hypot(x1 - x0, z1 - z0); X, Z = (x0 + x1) / 2, (z0 + z1) / 2; a = math.atan2(X, Z); m.quad((x0, H, z0), (x1, H, z1), (x1, 0, z1), (x0, 0, z0), K.MARBLE, tint=k.W, out=(X, 0, Z)); m.box(L + .04, .07, .06, X, H - .07, Z, K.MARBLE, .95, ry=a, bev=0); k.kang(m, x0 * .985, z0 * .985, x1 * .985, z1 * .985, H, .16, .05, .16, K.MARBLE, k.W)
            m.lathe([(1.62, H - .01), (0, H)], 8, K.MARBLE, .96, rot=.5 / 8); [k.iwan(m, 1.45, 2.22, math.sin(A) * (w - .06), 0, math.cos(A) * (w - .06), A, .28, K.MARBLE, k.W, door=A == 0) for A in (0, pi / 2, pi, -pi / 2)]
            for A in (pi / 4, 3 * pi / 4, -pi / 4): d = (2 * w - c_) / 2 ** .5; [k.iwan(m, .66, .92, math.sin(A) * (d - .04), y, math.cos(A) * (d - .04), A, .12, K.MARBLE, k.W, door=False) for y in (.03, .98)]
            k.dome(m, 1.02, 0, H, 0, .85, 1.7, h=1.42); [k.chh(m, X, H, Z, .29, .46, 8, pure=True) for X in (-.92, .92) for Z in (-.92, .92)]
        [k.minaret(m, X, -.5 + Z, 4.2, .17, 2, y=Y - .02) for X in (-2.25, 2.25) for Z in (-2.05, 2.05)]; [m.box(1.1, .1, .16, 0, i * .11, 2.35 - i * .11, K.MARBLE, .97) for i in range(6)] if False else [m.box(1.0, .1, .14, 0, .1 + i * .1, 2.36 - i * .13, K.MARBLE, .97) for i in range(5)]; pool(m, 0, 2.6, 3.0, .34, .14) if False else [pool(m, X, 2.45, 1.4, .4, .14) for X in (-1.45, 1.45)]; [cyp(m, X, 2.62, .62) for X in (-2.6, -.65, .65, 2.6)]
def silver(m, x, z, y=0, k=1.):
    """Karakurum'un gümüş ağacı: dallardan sarkan ejderler, tepede borulu melek"""
    SV = (1.5, 1.52, 1.6)
    with m.at(x, y, z, sc=k):
        m.lathe([(.8, 0), (.8, .16), (.74, .18), (.72, .1), (0, .1)], 16, K.MARBLE, sharp=True); m.lathe([(.71, .13), (0, .131)], 16, K.FLAT, 'e8dcc0'); m.loft([(0, .1, 0, .2, .2), (0, .3, 0, .13, .13), (.02, 1.0, 0, .1, .1), (0, 1.7, 0, .06, .06)], 9, K.STEEL, SV)
        for i in range(8):
            a = i / 8 * 2 * pi; b = .95 + .32 * (i % 3); R = .62 - .08 * (i % 3); p = [np.array([0, b, 0]), np.array([math.sin(a) * R * .5, b + .24, math.cos(a) * R * .5]), np.array([math.sin(a) * R, b + .3, math.cos(a) * R])]; [m.rod(u, v, .04, K.STEEL, SV, .025, 6) for u, v in zip(p, p[1:])]; g = np.random.default_rng(i)
            for j in range(9): q = p[2] * (.55 + .06 * j) + g.normal(size=3) * .09 + (0, .1, 0); m.ball(.055, *q, 5, 4, K.STEEL, (1.6, 1.6, 1.5) if j % 4 else (1.6, 1.25, .5), sy=.5, noise=.1, seed=j)
            if i % 2 == 0: d = [np.array([math.sin(a) * r_, h, math.cos(a) * r_]) for r_, h in ((.14, .9), (.42, 1.05), (.66, .85), (.68, .55))]; [m.rod(u, v, .04, K.GOLD, 1., .03, 6) for u, v in zip(d, d[1:])]; m.ball(.06, *d[-1], 7, 5, K.GOLD, 1.05, sy=1.3); m.rod(d[-1], d[-1] - (0, .38, 0), .012, K.FLAT, 'f0e8d0', seg=4)
        m.loft([(0, 1.7, 0, .13, .11), (0, 1.95, 0, .1, .08), (0, 2.15, 0, .12, .08), (0, 2.22, 0, .05, .05)], 8, K.STEEL, SV); m.ball(.075, 0, 2.32, 0, 8, 6, K.STEEL, SV); m.rod((0, 2.3, .06), (.05, 2.42, .46), .014, K.GOLD, 1., .05, 6); [m.plate([(s_ * .04, 2.12), (s_ * .36, 2.38), (s_ * .3, 2.02), (s_ * .06, 1.92)], .02, K.STEEL, SV, back=True) for s_ in (-1, 1)]
def rest(n):
    old, sz = bld.BLD[n]; f = {'house': house, 'house2': lambda m, c: house(m, c, 1), 'mill': mill, 'lumber': lumber, 'mine': mine, 'barracks': barracks, 'archery': archery, 'stable': stable, 'siege': siege, 'smith': smith, 'market': market, 'temple': temple, 'tower': tower, 'wallpost': wallpost, 'wallarm': wallarm, 'wallarmd': wallarmd, 'gate': gate, 'castle': castle, 'tc1': lambda m, c: tc(m, c, 1), 'tc2': lambda m, c: tc(m, c, 2), 'tc3': lambda m, c: tc(m, c, 3), 'wonder': wonder}[n]; return (lambda m, c: f(m, c) if c in NEW else (old(m, c), dress.dress(m, c, n))), sz
BLD = {n: rest(n) for n in bld.BLD}
# büyük eserin önünde devletin iki bayrağı (Göktürk, Selçuklu ve Moğol'unki eserin kendinde var)
ESER = dict(osm=(-1.75, .35, 2.72), bab=(-.95, .95, 2.75), cin=(-1.5, 1.5, 2.6), jap=(-1.75, 1.3, 2.85), biz=(-2.1, 1.6, 2.75), vik=(-1.6, 1.2, 2.75), ing=(-1.9, 1.5, 2.7))
def eser(m, c, f=BLD['wonder'][0]):
    f(m, c)
    if c in ESER: a, b, z = ESER[c]; [m.flag(x, .05, z, 2.5, .72, .44) for x in (a, b)]
BLD['wonder'] = (eser, BLD['wonder'][1])
CIVS = bld.CIVS + list(NEW)
