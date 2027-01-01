"""Bina tarifleri: ortak ekonomik/askerî yapılar + medeniyete özel anıtlar."""
from halls import *
import nature
def S(id): return KITS[id]
def house(m, c, v=0):
    k = S(c)
    if c == 'osm': k.hall(m, 1.9, 1.75, 1.6, .6, 0, -.1, door=-.35, upper=True) if v == 0 else (k.hall(m, 1.5, 1.7, 1.4, .55, -.4, -.35, door=0, upper=True), k.hall(m, .9, .85, 1.1, .32, .85, .05, door=None)); m.barrel(-1.15, .95); m.box(.5, .1, .16, .8, 0, .95, K.PLANK)
    elif c == 'gok':
        if v == 0: k.yurt(m, 1.05, 0, -.05); m.logs(-1.15, 1., 2, .5, .06, .4); m.barrel(1.1, .95, r=.1, h=.24)
        else: k.yurt(m, .85, -.35, -.3); k.yurt(m, .62, .75, .55, blue=True, door=.5); m.logs(-1., 1., 2, .5, .06, -.3)
    elif c == 'vik': k.hall(m, 2.3 if v == 0 else 1.7, .85, 1.6 if v == 0 else 2.1, .95, 0, 0, mat=K.TURF if v == 0 else None, tint=(.74, .74, .62) if v == 0 else 1.05); m.logs(-.9, 1.12, 2, .6, .07); m.barrel(1.1, 1.1)
    elif c == 'biz': k.hall(m, 2.1, 1.15, 1.6, .45, 0, -.1, door=-.4) if v == 0 else (k.hall(m, 1.5, 1.5, 1.5, .4, -.3, -.3, door=0), k.hall(m, .9, .8, 1.2, .3, .85, .2, door=None)); m.lathe_ = 0; amph(m, .95, 1.05); amph(m, 1.15, .95, .85)
    elif c == 'ing': k.hall(m, 1.8, 1.5, 1.5, .95, 0, 0, door=-.35, upper=True) if v == 0 else thatch(k).hall(m, 1.5, 1.5, 1.7, 1.05, 0, -.15, door=0, upper=True); m.hay(-1.1, .95, w=.36, ry=.3); m.barrel(1.1, .9)
    elif c == 'jap': k.hall(m, 1.9, .85, 1.5, .75, 0, 0, door=-.32) if v == 0 else k.hall(m, 1.5, .85, 1.8, .75, 0, 0, door=0); bonsai(m, 1.2, 1.2); k.lantern(m, -1.2, 1.2, k=.8)
def thatch(k): q = type(k)(); q.roofm, q.rooft = K.THATCH, 1.05; return q
def amph(m, x, z, k=1.): 
    with m.at(x, 0, z, sc=k): m.lathe([(.03, 0), (.12, .16), (.13, .28), (.05, .4), (.045, .46), (.07, .48)], 9, K.BRICK, 'f0b088')
def bonsai(m, x, z, k=1., t=(.98, 1., .86), y=0):
    with m.at(x, y, z, sc=k): nature.limb(m, (0, 0, 0), (.06, .32, 0), .05, .035, .9, 2, .1, 1); nature.limb(m, (.05, .3, 0), (-.1, .56, .03), .035, .02, .9, 2, .1, 2); nature.crown(m, [(.09, .46, .04, .19), (-.12, .62, .02, .18), (.02, .74, -.03, .14)], K.PINEC, t, 1.2, 8, 1.5, K.NEEDLE, .5, .5, y0=.2, sway=.25, tilt=.45)
def awning(m, x, z, w=1., d=.7, h=.8, ry=0, team=1, tint=1., goods=0, seed=0):
    with m.at(x, 0, z, ry):
        for X in (-w / 2, w / 2): m.rod((X, 0, d / 2), (X, h, d / 2), .025, K.BEAM, seg=5); m.rod((X, 0, -d / 2), (X, h + .22, -d / 2), .025, K.BEAM, seg=5)
        n = 6
        for i in range(n):
            a, b = -w / 2 - .06 + (w + .12) * i / n, -w / 2 - .06 + (w + .12) * (i + 1) / n; T = team if i % 2 == 0 else 0
            m.quad((a, h + .26, -d / 2 - .05), (b, h + .26, -d / 2 - .05), (b, h - .02, d / 2 + .1), (a, h - .02, d / 2 + .1), K.CLOTH, team=T, tint=tint if T or not team else 1.05, out=(0, 1, .3)); m.quad((a, h - .02, d / 2 + .1), (b, h - .02, d / 2 + .1), (b, h - .13, d / 2 + .11), (a, h - .13, d / 2 + .11), K.CLOTH, team=T, tint=.95, out=(0, 0, 1))
        m.box(w * .94, .34, d * .6, 0, 0, .02, K.PLANK, 1.1); g = np.random.default_rng(seed)
        for i in range(5):
            X = -w * .38 + w * .19 * i; c = [('c8442c', 'd8a030', '6a9a38'), ('e8c860', 'c87838', '8a4a2a'), ('3a78a8', 'b03a50', 'e0d0a0')][goods % 3][i % 3]
            m.box(w * .17, .07, d * .4, X, .34, .04, K.PLANK, .9, bev=0); [m.ball(.04, X + g.uniform(-.04, .04), .42, .04 + g.uniform(-.1, .1), 6, 4, K.FLAT, c) for _ in range(4)]
def mill(m, c):
    k = S(c); m.hay(-1., 1.05, w=.42, ry=.2); m.sack(-.55, 1.15); m.sack(-.35, 1.22, tint='d8c49a')
    if c in ('osm', 'ing', 'biz'):
        if c == 'ing': m.lathe([(.95, 0), (.9, .3), (.68, 1.9)], 12, K.PLANK, 'f0e2cc', sharp=True); m.lathe([(.98, 0), (.94, .28)], 12, K.RUBBLE, k.st); m.cone(.82, .75, 0, 1.88, 0, 12, K.SHINGLE, k.rooft)
        else: m.lathe([(.98, 0), (.92, .2), (.8, 1.75)], 16, K.PLASTER if c == 'osm' else k.stone, 'fff3df' if c == 'osm' else 1.05); m.lathe([(1.02, 0), (.98, .2)], 16, K.RUBBLE if c == 'osm' else K.ASHLAR, 1.05, sharp=True); m.lathe([(.8, 1.7), (.9, 1.78), (.9, 1.84)], 16, K.BEAM, k.tt, sharp=True); m.cone(.96, .78, 0, 1.84, 0, 16, K.LEAD if c == 'osm' else K.ROOFTILE, 1.)
        k.dr(m, 0, .93, y=.05, w=.42, h=.74); k.win(m, .86, .95, .0, pi / 2); m.rod((0, 2.02, .5), (0, 2.02, 1.02), .05, K.BEAM); m.anchor('sail', 0, 2.02, 1.02); m.barrel(1.1, .9)
    elif c == 'gok': k.yurt(m, .82, -.2, -.3, h=.7); m.lathe([(.42, 0), (.44, .3)], 14, K.ROCK, 1.1, sharp=True) if False else None; [m.lathe([(.36, .0 + i * .16), (.36, .15 + i * .16), (0, .152 + i * .16)], 14, K.ROCK, 1.1 - i * .15, sharp=True) for i in range(1)]; 
    if c == 'gok':
        with m.at(.85, 0, .75): m.lathe([(.38, 0), (.38, .22), (0, .222)], 14, K.ROCK, 1.1, sharp=True); m.lathe([(.3, .22), (.3, .4), (0, .402)], 14, K.ROCK, .95, sharp=True); m.rod((0, .46, 0), (-.55, .5, .25), .03, K.BEAM); m.rod((0, .3, 0), (0, .62, 0), .035, K.BEAM)
        for i in range(3): m.sack(.7 + i * .2, -.6 + i * .1, r=.15)
    if c == 'vik': k.hall(m, 1.9, .9, 1.5, .85, -.1, -.25, mat=K.THATCH, tint=1.); [m.hay(.75 + .1 * i, .95, y=.3 * i, w=.5, ry=.1 * i) for i in range(2)]; wheel(m, 1.02, .65, -.2, .62)
    if c == 'jap': k.hall(m, 1.7, .8, 1.4, .7, -.2, -.3, door=0); [m.lathe([(.22, 0), (.25, .15), (.22, .3), (.02, .42)], 10, K.HAY) if False else m.sack(.95, .2 + i * .33, r=.17, tint='e0c488') for i in range(3)]; m.hay(1., -.6, w=.5)
def wheel(m, x, y, z, r=.5, w=.16, ry=pi / 2):
    with m.at(x, y, z, ry):
        for Z in (-w / 2, w / 2): m.ribbon([(math.cos(a) * r * .86, math.sin(a) * r * .86) for a in np.linspace(0, 2 * pi, 17)], [(math.cos(a) * r, math.sin(a) * r) for a in np.linspace(0, 2 * pi, 17)], .03, K.BEAM, .9) if Z > 0 else None
        for i in range(8): a = i / 8 * 2 * pi; m.rod((0, 0, 0), (math.cos(a) * r * .9, math.sin(a) * r * .9, 0), .025, K.BEAM, .95, seg=4)
        m.rod((0, 0, -w), (0, 0, w * .6), .06, K.BEAM, .8, seg=8)
def lumber(m, c):
    k = S(c); k.shed(m, 1.9, 1.5, .95, .45 if c != 'vik' else .8, -.3, -.45); m.logs(-.2, .72, 3, 1.3, .11); m.logs(-.45, -.4, 3, 1.1, .1)
    with m.at(.95, 0, .85): m.cyl(.2, .3, seg=10, mat=K.BARK); m.lathe([(.17, .302), (0, .303)], 10, K.BEAM, 1.2); m.rod((.02, .3, 0), (.2, .72, .06), .02, K.BEAM); m.box(.13, .1, .025, .0, .3, .0, K.STEEL, bev=0, ry=.3)
    with m.at(1., 0, -.3): [m.rod((X, 0, Z), (-X, .55, Z), .025, K.BEAM, seg=4) for X in (-.16, .16) for Z in (-.3, .3)]; m.rod((0, .5, -.55), (0, .5, .55), .08, K.BARK, seg=8); m.box(.02, .14, .5, .03, .52, .05, K.STEEL, bev=0)
    [m.box(1.1, .04, .16, -.3, .02 + i * .045, 1.2, K.PLANK, 1.1, bev=0) for i in range(3)]
def mine(m, c):
    k = S(c); m.pebbles(14, 1.35, 5, (.09, .2), K.ROCK, 1., .7); [m.kaya(.46 + .1 * i, -.75 + i * .5, .2, -.85 + .12 * (i % 2), K.ROCK, 1., 1.05, 1., .95, 16, i + 3, .25, .05, ry=i * .8, rz=.1) for i in range(4)]
    for X in (-.42, .42): m.box(.15, 1.1, .15, X, 0, -.05, K.BEAM, k.tt); m.box(.13, .9, .13, X, 0, -.65, K.BEAM, k.tt)
    m.box(1.15, .16, .17, 0, 1.08, -.05, K.BEAM, k.tt); m.box(.78, 1.05, .05, 0, 0, -.35, K.FLAT, '1a1512', bev=0); k.roof(m, 1.2, .9, .4 if c != 'vik' else .6, 0, 1.22, -.4)
    for X in (-.16, .16): m.box(.045, .04, 1.4, X, .02, .6, K.STEEL, .7, bev=0)
    for i in range(5): m.box(.5, .03, .08, 0, .005, .05 + i * .28, K.BEAM, .7, bev=0)
    with m.at(0, .08, .75): m.box(.44, .28, .5, 0, .06, 0, K.PLANK, .95, taper=-.05); [m.kaya(.115, g[0], .36, g[1], K.ORE if i % 2 else K.GOLD, 1.15 if i % 2 else (1.15, 1., .7), .9, n=11, seed=i, pah=.1, ry=i) for i, g in enumerate(((-.1, -.12), (.1, -.08), (0, .1), (.12, .14), (-.12, .13)))]; [m.rod((X - .02, .05, Z), (X + .02, .05, Z), .07, K.STEEL, .6, seg=8) for X in (-.22, .22) for Z in (-.15, .15)]
    [m.kaya(.14, .95 + .16 * i, .08, .7 + .2 * (i % 2), K.ORE, 1.1, .9, n=12, seed=i + 9, pah=.08, ry=i) for i in range(3)]; m.torch(-.5, .75, .06)
def barracks(m, c):
    k = S(c); 
    if c == 'gok': k.hall(m, 2.4, 1.15, 1.5, .85, -.45, -.85, door=0); k.yurt(m, .62, 1.3, -1.05, blue=True)
    elif c == 'vik': k.hall(m, 3.1, 1.15, 1.7, 1.05, -.15, -.8)
    elif c == 'biz': k.hall(m, 3.2, 1.35, 1.5, .5, -.1, -.95); k.tower(m, .42, 2.1, 1.45, -1.25, .8)
    elif c == 'ing': k.hall(m, 3., 1.7, 1.6, 1., -.2, -.85, upper=True); k.tower(m, .42, 2.2, 1.45, -1.2)
    elif c == 'jap': k.hall(m, 3., 1., 1.5, .85, -.1, -.85)
    else: k.hall(m, 3.1, 1.25, 1.5, .55, -.15, -.95); k.dome(m, .5, -.15, 1.55, -.95)
    k.yard(m, -1.8, 1.8, -.5, 1.8); k.yard(m, .5, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, .2); m.rack(1.2, .35, -.3); m.rack(-1.25, .4, .3, 'spear'); dummy(m, -.6, 1.05); dummy(m, .55, 1.15, .5); m.flag(-1.7, 0, 1.7, 1.9); m.banner(-.15 + (.9 if c != 'osm' else 1.0), 1.2 if c != 'jap' else 1.1, -.05 if c not in ('biz', 'osm') else -.18, .34, .66)
def dummy(m, x, z, ry=.2):
    with m.at(x, 0, z, ry): m.box(.07, .95, .07, mat=K.BEAM); m.box(.6, .06, .06, 0, .62, 0, K.BEAM); m.ball(.15, 0, .5, 0, 8, 6, K.HAY, sy=1.6); m.ball(.1, 0, .95, 0, 8, 6, K.CLOTH, 'd8c09a'); m.shield(-.28, .62, .06, .13)
def archery(m, c):
    k = S(c)
    if c == 'gok': k.yurt(m, .95, -.7, -.9); 
    else: k.hall(m, 2.2, 1.05 if c not in ('ing',) else 1.5, 1.3, .7 if c != 'osm' else .5, -.55, -1.05, upper=c == 'ing')
    k.shed(m, 1.0, 1.0, .9, .4, 1.3, -1.1)
    for i, X in enumerate((-1.2, -.3, .6)): m.target(X, .95 + .1 * (i % 2), pi * .0 + .15 * (i - 1))
    k.yard(m, -1.8, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, -.2); m.hay(1.35, 1.2, w=.5, ry=.3); m.hay(1.4, .7, w=.45, ry=-.2); m.flag(-1.7, 0, .1, 1.8, shape='pennon'); m.rack(1.25, -.95, 0, 'spear'); [m.barrel(1.55, .1 + .3 * i, r=.11) for i in range(2)]
def stable(m, c):
    k = S(c)
    if c == 'gok': k.yurt(m, .8, -1., -1.); k.shed(m, 1.9, 1.3, 1.05, .5, .75, -1.05)
    else:
        k.hall(m, 1.5, 1.2, 1.5, .7 if c != 'osm' else .5, -1.1, -.95, door=0); k.shed(m, 2.1, 1.5, 1.1, .5 if c != 'vik' else .85, .8, -.95)
    for X in (.35, 1.2): m.box(.06, .7, 1.1, X, 0, -1., K.PLANK, .95)
    k.yard(m, -1.8, 1.8, 1.8, 1.8); k.yard(m, 1.8, 1.8, 1.8, -.1); k.yard(m, -1.8, 1.8, -1.8, .1); m.hay(.1, -1.2, w=.42); m.hay(1.55, -1.2, w=.42); m.hay(-1.4, 1.4, w=.5, ry=.3); m.hay(-1.35, 1.35, .3, .45, -.1)
    with m.at(.6, 0, 1.35): m.box(1., .26, .34, mat=K.PLANK, tint=.9); m.box(.86, .02, .22, 0, .255, 0, K.FLAT, '3f7f9a', bev=0)
    with m.at(-.4, .62, .3): m.anchor('horse', 0, -.62, .3)
    m.flag(1.65, 0, -.1, 1.8, shape='swallow')
def siege(m, c):
    k = S(c); k.shed(m, 2.7, 1.8, 1.45, .7 if c != 'vik' else 1.0, -.35, -.75)
    with m.at(-.4, 0, -.55): m.box(1.3, .12, .1, 0, .28, -.28, K.BEAM); m.box(1.3, .12, .1, 0, .28, .28, K.BEAM); [m.box(.1, .7, .1, .1, .3, Z, K.BEAM) for Z in (-.28, .28)]; m.rod((.35, .4, 0), (-.7, 1.0, 0), .05, K.BEAM); [wheel(m, X, .25, .36, .25, .08, 0) for X in (-.45, .45)]
    m.logs(.4, 1.3, 2, 1.4, .1); wheel(m, 1.45, .36, .25, .36, .1, .5); wheel(m, 1.6, .36, .0, .36, .1, .3); [m.ball(.14, -1.35 + .26 * i, .13, 1.2, 8, 6, K.ROCK, noise=.08) for i in range(3)]; [m.ball(.14, -1.22 + .26 * i, .34, 1.2, 8, 6, K.ROCK, noise=.08) for i in range(2)]
    with m.at(1.35, 0, -1.15): m.box(.12, 1.9, .12, mat=K.BEAM); m.rod((0, 1.8, 0), (-.8, 2.2, .3), .05, K.BEAM); m.rod((-.75, 2.17, .28), (-.75, 1.2, .28), .012, K.LEATHER, seg=4); m.rod((0, 1.1, 0), (-.4, 1.98, .15), .035, K.BEAM)
    m.crate(1.2, 1.35, a=.32); m.flag(-1.75, 0, .3, 2.1)
def smith(m, c):
    k = S(c)
    if c == 'gok': k.yurt(m, .8, -.45, -.4)
    else: k.hall(m, 1.45, 1. if c != 'ing' else 1.4, 1.4, .6 if c != 'osm' else .42, -.5, -.4, upper=c == 'ing', **({'chim': False} if c == 'ing' else {}))
    k.shed(m, 1.0, 1.1, .92, .36 if c != 'vik' else .6, .85, -.45)
    m.box(.62, .55, .5, .85, 0, -.6, K.BRICK if c != 'jap' else K.RUBBLE, .8); m.box(.4, .03, .3, .85, .54, -.6, K.FLAT, (1.6, .55, .12), fl=1); m.box(.4, 1.7, .36, .95, .5, -.85, K.BRICK if c != 'jap' else K.RUBBLE, .85, taper=.06); m.anchor('smoke', .95, 2.25, -.85)
    with m.at(.55, 0, .7): m.cyl(.15, .26, seg=9, mat=K.BARK); m.box(.36, .1, .15, 0, .32, 0, K.STEEL, .6, bev=.03); m.box(.16, .08, .12, 0, .25, 0, K.STEEL, .55); m.cone(.06, .2, .0, 0, 0, 6, K.STEEL, .6) if False else m.rod((.16, .39, 0), (.32, .4, 0), .045, K.STEEL, .6, .01)
    m.rack(-.6, .95, .1); m.barrel(1.15, .85, tint='8a6844'); m.shield(-1.1, .35, .95, .18, .3, -.3); m.logs(1.05, 1.2, 2, .5, .06)
def market(m, c):
    k = S(c)
    if c == 'osm': k.hall(m, 2.6, 1.0, 1.4, .3, -.4, -1.05, door=0, dome=0) if False else None; m.box(2.8, 1.05, 1.4, -.35, 0, -1.05, k.stone, k.st); [k.dome(m, .42, -.35 + X, 1.05, -1.05, .12, .7) for X in (-.92, 0, .92)]; [k.dr(m, -.35 + X, -.35, w=.46, h=.72, y=.02) for X in (-.92, 0, .92)]; k.win(m, 1.05, .4, -1.05, pi / 2)
    elif c == 'gok': k.yurt(m, .95, -.7, -.85); k.yurt(m, .6, .85, -1.15, blue=True)
    elif c == 'jap': k.hall(m, 2.6, .9, 1.2, .8, -.4, -1.1)
    else: k.hall(m, 2.6, 1. if c != 'ing' else 1.5, 1.25, .65 if c != 'biz' else .4, -.4, -1.1, upper=c == 'ing')
    awning(m, -1.15, .6, 1.05, .7, goods=0, seed=1); awning(m, .25, .95, 1.05, .7, goods=1, seed=2); awning(m, 1.45, -.05, .95, .65, ry=pi / 2, team=0, tint={'osm': 'd8a040', 'gok': '4a90c0', 'vik': 'c8a070', 'biz': '7a3a78', 'ing': 'd8c080', 'jap': 'b8d0c0'}[c], goods=2, seed=3)
    m.crate(-1.6, 1.4); m.crate(-1.3, 1.5, ry=.6); m.crate(-1.5, 1.43, .28, .24, .9); m.sack(1.15, 1.35); m.sack(1.4, 1.3); m.sack(1.28, 1.52); m.barrel(1.65, .95); m.barrel(1.7, -1.2); [m.rod((-.6 + i * .16, .06, 1.6), (-.6 + i * .16, .06, 1.2), .06, K.KILIM if i % 2 else K.CLOTH, 1. if i % 2 else '3a6a9a', seg=8) for i in range(3)]
def temple(m, c):
    k = S(c)
    if c == 'osm':
        m.box(3.4, .12, 3.4, 0, 0, 0, K.COBBLE, 1.1); m.box(2.2, 1.35, 2.2, -.1, .1, -.5, k.stone, k.st); m.box(2.3, .08, 2.3, -.1, 1.4, -.5, k.stone, CREAM); [k.dome(m, .26, -.1 + X, 1.45, -.5 + Z, .08, .5, win=False) for X in (-.82, .82) for Z in (-.82, .82)]; k.dome(m, .88, -.1, 1.45, -.5, .34)
        for i in range(3): X = -.1 + (i - 1) * .73; k.dome(m, .34, X, .98, .95, .06, .5, win=False); m.box(.74, .16, .74, X, .84, .95, k.stone, CREAM)
        for i in range(4): m.cyl(.055, .74, -.1 - 1.1 + i * .733, .1, 1.28, 8, K.MARBLE); 
        for i in range(3):
            with m.at(-.1 + (i - 1) * .733, .5, 1.24): m.ribbon(m.archpts(.56, .34, 'point', 6), m.archpts(.733, .4, 'flat', 6)[:1] + [(-.366 + .733 * j / 6, .36) for j in range(7)] + [(.366, 0)], .1, k.stone, CREAM, RED)
        k.dr(m, -.1, .6, y=.12, w=.5, h=.86); [k.win(m, 1.0, y, Z, pi / 2) for y in (.35, .92) for Z in (-1.2, -.5, .2)]; k.minaret(m, 1.4, .55, 4.4, .15, 2); m.box(.34, .3, .34, -1.35, .1, 1.35, K.MARBLE); m.ball(.12, -1.35, .42, 1.35, 8, 6, K.IZNIK)
    elif c == 'gok':
        for i in range(9):
            a = i / 9 * 2 * pi + .2; x, z = math.sin(a) * 1.5, math.cos(a) * 1.5
            if x + z > 1.9: continue
            balbal(m, x, z, a + pi, .85 + .2 * (i % 3) * .5)
        k.yurt(m, .82, -.5, -.6, blue=True, door=.5); tree_sacred(m, .75, .2); m.lathe([(.36, 0), (.32, .14), (.2, .16)], 10, K.ROCK, sharp=True) if False else None; [m.ball(.08, .1 + math.sin(a) * .26, .05, .95 + math.cos(a) * .26, 6, 4, K.ROCK, noise=.2, seed=int(a * 9)) for a in np.linspace(0, 5.6, 8)]; fire(m, .1, .95); k.tug(m, -1.35, .8, 2.1); k.tug(m, 1.55, -.9, 2.3)
    elif c == 'vik':
        m.box(2.7, .35, 2.7, 0, 0, -.1, k.stone, k.st, taper=.1); k.hall(m, 2.3, .55, 2.3, .5, 0, -.1, y=.25, dragons=False, wins=False) if False else None; Y = .3
        m.box(2.3, .7, 2.3, 0, Y, -.1, K.PLANK, 'c89a70'); m.hip(2.9, 2.9, .8, 0, 0, Y + .7, -.1, K.SHINGLE, 1.05, .09, eavet=k.tt, cut=.5, curve=.3); m.box(1.4, .75, 1.4, 0, Y + 1.0, -.1, K.PLANK, 'c89a70'); m.hip(2.0, 2.0, .8, 0, 0, Y + 1.7, -.1, K.SHINGLE, 1.05, .08, eavet=k.tt, cut=.55, curve=.3); m.box(.72, .6, .72, 0, Y + 2.0, -.1, K.PLANK, 'c89a70'); m.hip(1.1, 1.1, 1.1, 0, 0, Y + 2.55, -.1, K.SHINGLE, 1.05, .07, eavet=k.tt, curve=.4); m.ball(.08, 0, Y + 3.7, -.1, 8, 6, K.GOLD, sy=1.6)
        for A in range(4):
            with m.at(0, 0, -.1, A * pi / 2): k.dragon(m, .72, Y + 1.55, .72, pi / 4, .75); 
        m.box(1., .9, .5, 0, Y - .02, 1.15, K.PLANK, 'c89a70'); m.gable(1., .6, .75, 0, Y + .85, 1.2, K.SHINGLE, 1.05, .12, .08, curve=.3, wall=K.CARVED, wallt=1.2, eavet=k.tt, axis='z', barge=K.CARVED, barget=1.25); k.dr(m, 0, 1.42, y=Y, w=.5, h=.74); k.dragon(m, 0, Y + 1.75, 1.6, 0, .6); [m.opening(.16, .3, 1.15, Y + .25, Z, pi / 2, 'round', K.CARVED, 1.2, None, .05, .04) for Z in (-.8, -.1, .6)]; runestone(m, 1.4, 1.35); m.torch(-.4, Y + .5, 1.42); m.torch(.4, Y + .5, 1.42)
    elif c == 'biz':
        m.box(3.3, .14, 3.1, 0, 0, 0, K.MARBLE, .92); k.hall(m, 2.9, 1.2, 1.15, .42, 0, -.2, door=None, y=.05); m.box(1.15, 1.2, 2.7, 0, .15, -.2, k.stone, k.st, bev=.02); k.roof(m, 1.15, 2.7, .42, 0, 1.35, -.2); m.box(1.35, 1.75, 1.35, 0, .1, -.2, k.stone, k.st); m.box(1.45, .08, 1.45, 0, 1.82, -.2, K.MARBLE); k.dome(m, .66, 0, 1.88, -.2, .42); [k.dome(m, .3, X, 1.2, Z, .2, 6, .6) for X in (-.98, .98) for Z in (-.95, .55)]; [m.box(.7, 1.05, .7, X, .15, Z, k.stone, k.st) for X in (-.98, .98) for Z in (-.95, .55)]; k.dr(m, 0, 1.17, y=.15, w=.5, h=.8); k.win(m, 0, 1.12, 1.15, 0, w=.3, h=.36); [k.win(m, X, .5, .9, 0) for X in (-.98, .98)]; [k.win(m, 1.33 if abs(Z + .2) > .3 else 1.45, .5, Z, pi / 2) for Z in (-.95, -.2, .55)]
        cyp(m, -1.45, 1.3); cyp(m, 1.45, 1.35, .85)
    elif c == 'ing':
        m.box(1.5, 1.6, 2.6, .15, .05, -.3, k.stone, k.st); k.roof(m, 1.5, 2.6, 1.15, .15, 1.62, -.3, wall=k.stone); m.box(2.5, 1.2, .9, .15, .05, -.7, k.stone, k.st); k.roof(m, 2.5, .9, .75, .15, 1.22, -.7, wall=k.stone)
        with m.at(-1.0, 0, .95): m.box(.95, 2.6, .95, mat=k.stone, tint=k.st); m.box(1.05, .09, 1.05, 0, 1.4, 0, k.stone, 'f0eee6'); m.box(1.08, .1, 1.08, 0, 2.55, 0, k.stone, 'f0eee6'); m.cone(.62, 1.9, 0, 2.62, 0, 8, k.roofm, k.rooft); [m.cone(.1, .5, X, 2.62, Z, 6, k.stone, k.st) for X in (-.45, .45) for Z in (-.45, .45)]; [m.opening(.3, .66, math.sin(A) * .475, 1.65, math.cos(A) * .475, A, 'point', k.stone, 'f0eee6', None, .06, .05) for A in (0, pi / 2)]; m.box(.04, .4, .04, 0, 4.5, 0, K.GOLD, bev=0); m.box(.2, .04, .04, 0, 4.72, 0, K.GOLD, bev=0)
        k.dr(m, .15, 1.0, y=.05, w=.5, h=.9); rose(m, .15, 1.65, 1.02, .32); [m.opening(.24, .8, .9, .45, Z, pi / 2, 'point', k.stone, 'f0eee6', None, .055, .05) for Z in (.1, .6)]; [m.box(.2, 1.3, .2, .98, .05, Z, k.stone, k.st, taper=.04) for Z in (-.12, .36, .86)]; [grave(m, x, z) for x, z in ((1.35, 1.3), (1.0, 1.45), (1.5, .8))]
    elif c == 'jap':
        m.box(2.6, .3, 2.6, -.1, 0, -.3, k.stone, k.st, taper=.06); m.box(2.3, .06, 2.3, -.1, .3, -.3, K.PLANK, k.red); k.tiers(m, 1.5, 1.5, 3, .62, -.1, .35, -.3, .16, .4, .5, wall=K.PLASTER, post=k.red, last=.8); m.cyl(.03, .9, -.1, 3.55, -.3, 6, K.GOLD); [m.lathe([(.12 - i * .012, 3.75 + i * .12), (.12 - i * .012, 3.78 + i * .12)], 8, K.GOLD) for i in range(5)]; k.torii(m, -.1, 1.55, 1.1, 1.25); [k.lantern(m, X, 1.3) for X in (-1.1, .9)]; sakura(m, 1.4, .7, 1.)
def fire(m, x, z, y=0, k=1.):
    with m.at(x, y, z, sc=k): [m.rod((math.sin(a) * .18, .02, math.cos(a) * .18), (0, .26, 0), .03, K.BARK, .7, seg=5) for a in (0, 1.3, 2.5, 3.8, 5.)]; m.cone(.12, .34, 0, .06, 0, 7, K.FLAT, (1.6, .8, .2), fl=1); m.cone(.07, .26, 0, .1, 0, 6, K.FLAT, (1.6, 1.4, .6), fl=1); m.anchor('fire', 0, .2, 0)
def balbal(m, x, z, ry, k=1.):
    with m.at(x, 0, z, ry, sc=k): m.box(.32, .72, .2, mat=K.ROCK, tint=1.05, bev=.06); m.ball(.15, 0, .84, 0, 9, 7, K.ROCK, 1.08, sz=.8); m.box(.04, .09, .05, 0, .8, .12, K.ROCK, 1.0, bev=.01); m.box(.2, .035, .04, 0, .9, .1, K.ROCK, .9, bev=.01); m.box(.17, .04, .04, 0, .74, .1, K.ROCK, .85, bev=.01); m.box(.28, .06, .06, 0, .42, .1, K.ROCK, 1.12, bev=.02); m.cyl(.045, .09, .0, .47, .13, 7, K.ROCK, 1.15)
def tree_sacred(m, x, z):
    with m.at(x, 0, z):
        nature.oak(m, 1, (1.06, 1.02, .82))
        for i in range(9): a = i * .7; c = ('d04030', '3f8fc4', 'f0e0b0', 'e0a030')[i % 4]; X, Z = math.sin(a) * .42, math.cos(a) * .42; m.box(.05, .3, .012, X * 1.3, .95 + .08 * (i % 3), Z * 1.3, K.CLOTH, c, ry=a, bev=0, fl=2, sway=.5)
def runestone(m, x, z, ry=.5):
    with m.at(x, 0, z, ry): m.box(.5, .95, .16, mat=K.ROCK, tint=1.05, bev=.07, taper=.05); m.box(.34, .7, .02, 0, .12, .075, K.CARVED, (1.5, 1.45, 1.5), bev=0); m.pebbles(5, .4, 3, (.06, .1))
def cyp(m, x, z, k=1.):
    with m.at(x, 0, z, sc=k * .72): m.cyl(.06, .35, seg=6, mat=K.BARK); nature.crown(m, [(0, .5 + i * .3, 0, r) for i, r in enumerate((.26, .32, .33, .31, .27, .21, .14))], K.FIRC, 'd4e4c0', 2.6, 8, 1.5, K.NEEDLE, .55, 1.1, c0=(0, 1.4, 0), sway=.4, tilt=.5)
def rose(m, x, y, z, r):
    with m.at(x, y, z): a = np.linspace(0, 2 * pi, 17); m.ribbon([(math.cos(t) * r * .8, math.sin(t) * r * .8) for t in a], [(math.cos(t) * r, math.sin(t) * r) for t in a], .06, K.ASHLAR, 'f0eee6'); m.plate([(math.cos(t) * r * .8, math.sin(t) * r * .8) for t in a[:-1]], .012, K.WINDOW, (1.5, .8, .7), fl=1); [m.rod((0, 0, .03), (math.cos(t) * r * .8, math.sin(t) * r * .8, .03), .014, K.ASHLAR, 'f0eee6', seg=4) for t in a[:-1:2]]
def grave(m, x, z): m.box(.18, .3, .06, x, 0, z, K.ROCK, 1.1, ry=.2, bev=.03)
def sakura(m, x, z, k=1., t=None):
    with m.at(x, 0, z, sc=k * .78): nature.sakura(m, int(abs(x) * 10))
def tower(m, c):
    k = S(c); r = .62 if c in ('osm', 'ing') else .52; k.tower(m, r, 3.0 if c != 'jap' else 2.7, seg=12) if c in ('osm', 'ing') else k.tower(m, r, 3.0 if c != 'jap' else 2.8); m.flag(.0, 3.6 if c in ('gok', 'vik') else 3.1, .0, .1, .1, .1) if False else None
    k.dr(m, 0, r * 1.12 if c in ('osm', 'ing') else {'gok': .5, 'vik': .56, 'biz': .47, 'jap': .62}[c], y=.02, w=.36, h=.66); m.banner({'osm': .45, 'ing': .45}.get(c, .0), 2.6, {'osm': .46, 'ing': .47, 'gok': .74, 'vik': .52, 'biz': .5, 'jap': .5}[c], .3, .8, ry=.78 if c in ('osm', 'ing') else 0); m.anchor('fire', 0, 3.2, 0); m.torch(.4, .9, .6)
def wallpost(m, c): k = S(c); {'osm': lambda: m.box(.62, 1.42, .62, mat=k.stone, tint=k.st), 'biz': lambda: m.box(.62, 1.42, .62, mat=k.stone, tint=k.st), 'ing': lambda: m.box(.62, 1.42, .62, mat=k.stone, tint=k.st), 'jap': lambda: (m.box(.66, .62, .66, mat=k.stone, tint=k.st), m.box(.42, .75, .42, 0, .6, 0, K.PLASTER, 'fffaf0'), m.hip(.8, .8, .3, 0, 0, 1.34, 0, k.roofm, 1.05, .05, curve=.4, up=.06, eavet=k.tt)), 'gok': lambda: (m.cyl(.2, 1.6, seg=8, mat=K.BARK, tint='e0b88a'), m.cone(.2, .28, 0, 1.6, 0, 8, K.BEAM)), 'vik': lambda: (m.box(.56, .6, .56, mat=k.stone, tint=k.st), m.cyl(.2, 1.55, seg=8, mat=K.BARK, tint='c8a078'), m.cone(.2, .28, 0, 1.55, 0, 8, K.BEAM))}[c]()
def wallpost2(m, c):
    wallpost(m, c); k = S(c)
    if c in ('osm', 'biz', 'ing'): m.box(.72, .08, .72, 0, 1.4, 0, k.stone if c != 'biz' else K.MARBLE, CREAM); [m.box(.17, .2, .17, X, 1.47, Z, k.stone, k.st, bev=.02) for X in (-.24, .24) for Z in (-.24, .24)]
def wallarm(m, c):
    with m.at(0, 0, .25, pi / 2): S(c).wallseg(m, .5)
def wallarmd(m, c):
    with m.at(0, 0, .3536, pi / 2): S(c).wallseg(m, .7072)
def gate(m, c):
    """3x1, x boyunca; geçit z yönünde"""
    k = S(c)
    for X in (-1.12, 1.12):
        with m.at(X, 0, 0): k.tower(m, .36 if c in ('osm', 'ing') else .3, 1.9, cone=.75) if c != 'jap' else m.box(.7, 1.0, .7, mat=k.stone, tint=k.st, taper=.06)
    with m.at(0, 0, 0):
        if c == 'jap': m.box(2.2, .16, .2, 0, 1.45, 0, K.BEAM, k.tt); [m.box(.16, 1.5, .16, X, 0, 0, K.BEAM, k.tt) for X in (-.72, .72)]; m.box(2.5, .55, .5, 0, 1.6, 0, K.PLASTER, 'fffaf0'); [k.win(m, X, 1.7, .26, 0, .3, .28) for X in (-.7, 0, .7)]; k.roof(m, 2.5, .5, .6, 0, 2.12, 0)
        elif c in ('gok', 'vik'): [m.box(.16, 1.6, .16, X, 0, 0, K.CARVED, 1.2) for X in (-.7, .7)]; m.box(1.9, .2, .3, 0, 1.5, 0, K.CARVED, 1.25); k.roof(m, 1.5, .7, .4 if c == 'gok' else .55, 0, 1.7, 0) if c == 'vik' else (m.box(1.7, .3, .1, 0, 1.68, 0, K.KILIM), m.ball(.1, 0, 2.1, 0, 8, 6, K.GOLD))
        else:
            a = m.archpts(1.3, 1.35, 'point' if c != 'biz' else 'round', 10); n = len(a); o = [(-.8, 0)] + [(-.8 + 1.6 * i / (n - 3), 1.85) for i in range(n - 2)] + [(.8, 0)]
            for Z, A in ((.12, 0), (-.12, pi)):
                with m.at(0, 0, Z, A): m.ribbon(a, o, .14, k.stone, CREAM if c != 'ing' else k.st, {'osm': RED, 'biz': 'c87858', 'ing': None}[c])
            m.box(1.6, .1, .6, 0, 1.82, 0, k.stone if c != 'biz' else K.MARBLE, CREAM); m.merlons(-.8, .22, .8, .22, 1.9, k.stone, k.st, .24, .22, .12, .18)
        for sx in (-1, 1): m.box(.6, 1.25, .07, sx * .34, 0, 0, K.PLANK, .95) if False else None
    m.banner(-1.12, 1.6, .42 if c != 'jap' else .4, .26, .7) if c != 'jap' else m.banner(-1.12, .95, .37, .3, .6)
def castle(m, c):
    k = S(c)
    if c == 'osm':
        for (x, z), r, h in zip(((-1.75, 1.6), (1.75, 1.6), (1.75, -1.6), (-1.75, -1.6)), (.62, .62, .55, .55), (2.7, 2.7, 3., 3.)): k.tower(m, r, h, x, z)
        for A, L, D in ((0, 3.4, 1.6), (pi / 2, 3.1, 1.75), (pi, 3.4, 1.6)):
            with m.at(0, 0, 0, A):
                with m.at(0, 0, D): k.wallseg(m, L, 1.9, .5)
        k.tower(m, .85, 4.1, -.2, -.35, seg=16); m.box(1.2, 2.3, .8, 0, 0, 1.75, k.stone, k.st); m.merlons(-.6, 2.1, .6, 2.1, 2.3, k.stone, k.st, style='osm'); m.door(.72, 1.25, 0, 0, 2.15, 0, 'point', k.stone, CREAM, RED, .14, .12); m.box(.5, .3, .03, 0, 1.6, 2.15, K.IZNIK); m.banner(-1.75, 2.2, 2.2, .4, 1.1); m.banner(1.75, 2.2, 2.2, .4, 1.1); m.banner(-.2, 3.4, .5, .5, 1.2)
    elif c == 'gok':
        m.box(4.6, .5, 4.6, 0, 0, 0, K.STRAWWALL, 'e4c9a0', taper=.18, bev=.05)
        for x, z in ((-1.9, 1.9), (1.9, 1.9), (1.9, -1.9), (-1.9, -1.9)): k.tower(m, .46, 2.5, x, z)
        for A in (0, pi / 2):
            with m.at(0, .4, 0, A):
                for sg in (-1, 1): m.box(1.1, .95, .4, sg * 1.05, 0, 1.95, K.STRAWWALL, 'e8d0a8'); k.palis(m, sg * .55, 1.95, sg * 1.5, 1.95, 1.4)
        with m.at(0, .4, 0, pi / 2): m.box(1.1, .95, .4, 0, 0, 1.95, K.STRAWWALL, 'e8d0a8'); k.palis(m, -.5, 1.95, .5, 1.95, 1.4)
        m.box(2.4, .5, 2.4, 0, .45, -.2, K.LOGWALL, 'f0d4a8'); m.box(2.55, .1, 2.55, 0, .92, -.2, K.KILIM); k.yurt(m, 1.12, 0, -.2, 1.05, 1.25, y=1., blue=True); m.cone(.16, .6, 0, 2.95, -.2, 8, K.GOLD); [m.box(.16, 1.9, .16, X, .1, 2.05, K.CARVED, 1.3) for X in (-.5, .5)]; m.box(1.5, .22, .26, 0, 1.85, 2.05, K.CARVED, 1.35); wolf(m, 0, 2.05, 2.1); [m.box(1.3 - i * .1, .12, .3, 0, i * .12, 2.5 - i * .2, K.PLANK) for i in range(4)]; k.tug(m, -.85, 2.35, 2.5); k.tug(m, .85, 2.35, 2.5)
    elif c == 'vik':
        m.lathe([(2.45, 0), (2.25, .55), (2.0, .6)], 20, K.TURF, 1., sharp=True); n = 40
        for i in range(n):
            a = i / n * 2 * pi
            if abs((a + pi) % (2 * pi) - pi) < .26: continue
            m.rod((math.sin(a) * 2.12, .4, math.cos(a) * 2.12), (math.sin(a) * 2.12, 1.55, math.cos(a) * 2.12), .15, K.BARK, 'c8a078', seg=6, cap=False); m.cone(.15, .24, math.sin(a) * 2.12, 1.55, math.cos(a) * 2.12, 6, K.BEAM)
        k.hall(m, 2.5, 1.1, 1.7, 1.15, 0, -.35, y=.5); k.tower(m, .58, 3.6, -1.25, -1.1, y=.2); [m.shield(math.sin(a) * 2.3, 1.05, math.cos(a) * 2.3, .2, a, team=j % 2) for j, a in enumerate((.42, .66, .9, 1.14, 1.38, 1.62, -.42, -.66, -.9))]; [m.box(.2, 2.1, .2, X, .1, 2.15, K.CARVED, 1.3) for X in (-.62, .62)]; m.box(1.7, .22, .28, 0, 2.1, 2.15, K.CARVED, 1.3); k.dragon(m, -.8, 2.3, 2.2, -.5, 1.); k.dragon(m, .8, 2.3, 2.2, .5, 1.); m.banner(0, 2.1, 2.27, .5, .6); m.torch(-.62, 1.1, 2.3); m.torch(.62, 1.1, 2.3)
    elif c == 'biz':
        for x, z in ((-1.85, 1.75), (1.85, 1.75), (1.85, -1.75), (-1.85, -1.75)): k.tower(m, .5, 2.9, x, z)
        for A, D in ((0, 1.75), (pi / 2, 1.85)):
            with m.at(0, 0, 0, A):
                with m.at(0, 0, D): k.wallseg(m, 3.2, 1.9, .5)
        with m.at(0, 0, -1.75): k.wallseg(m, 3.2, 1.9, .5)
        k.tower(m, .95, 3.7, -.2, -.5, cone=0); k.dome(m, .68, -.2, 3.8, -.5, .35); [k.tower(m, .32, 2.5, X, 1.95, cone=0) for X in (-.68, .68)]; m.box(.9, 2.2, .5, 0, 0, 1.9, k.stone, k.st); m.door(.66, 1.2, 0, 0, 2.15, 0, 'round', K.MARBLE, 1., None, .14, .12); m.merlons(-.4, 2.1, .4, 2.1, 2.2, k.stone, k.st); [m.banner(X, 2.3, 2.27, .34, 1.) for X in (-.68, .68)]; m.banner(-.2, 3.2, .5, .5, 1.1)
    elif c == 'ing':
        for (x, z), h in zip(((-1.8, 1.7), (1.8, 1.7), (1.8, -1.7), (-1.8, -1.7)), (2.6, 2.6, 3., 3.)): k.tower(m, .56, h, x, z)
        for A, D in ((0, 1.7), (pi / 2, 1.8), (pi, 1.7)):
            with m.at(0, 0, 0, A):
                with m.at(0, 0, D): k.wallseg(m, 3.2, 1.8, .5)
        m.box(2., 3.2, 1.8, -.1, 0, -.4, k.stone, k.st); [m.box(.36, 3.7, .36, -.1 + X, 0, -.4 + Z, k.stone, k.st) for X in (-1, 1) for Z in (-.9, .9)]; [m.merlons(-.1 + a, -.4 + b, -.1 + e, -.4 + f, 3.2, k.stone, k.st) for a, b, e, f in ((-1, .92, 1, .92), (1.02, .9, 1.02, -.9))]; [m.merlons(-.1 + X - .16, -.4 + Z + .1, -.1 + X + .16, -.4 + Z + .1, 3.7, k.stone, k.st, .12, .16, .1, .1) for X in (-1, 1) for Z in (-.9, .9)]; [m.opening(.22, .55, -.1 + X, y, .5, 0, 'point', k.stone, 'f0eee6', None, .05, .05) for X in (-.5, .0, .5) for y in (2.05,)]; [m.opening(.22, .55, .9, 2.05, -.4 + Z, pi / 2, 'point', k.stone, 'f0eee6', None, .05, .05) for Z in (-.4, .3)]
        [k.tower(m, .32, 2.4, X, 1.95, cone=.8) for X in (-.7, .7)]; m.box(.9, 2.1, .5, 0, 0, 1.85, k.stone, k.st); m.door(.66, 1.2, 0, 0, 2.1, 0, 'point', k.stone, 'f0eee6', None, .13, .12); m.banner(0, 1.95, 2.1, .4, .6); [m.flag(X, 3.95 + .3, -1.7, .7) for X in ()]; m.flag(-.1, 3.2, -.4, 1.5, .7, .4)
    elif c == 'jap':
        m.box(4.6, 1.15, 4.6, 0, 0, 0, k.stone, k.st, taper=.45, bev=.06); top = k.tiers(m, 2.9, 2.6, 4, .74, 0, 1.12, -.2, .27, .42, .46, gab=True); [m.lathe([(.09, 0), (.05, .1), (.03, .3), (.12, .42)], 6, K.GOLD) if False else None for _ in ()]; [m.box(.12, .3, .1, X, 1.12 + top - .1, -.2, K.GOLD, bev=.04, taper=.02) for X in (-.42, .42)]
        k.tower(m, .5, 2.4, -1.7, 1.6, y=.3); k.tower(m, .5, 2.4, 1.75, 1.7, y=.3); [m.box(1.1, .15, .34, 0, i * .16, 2.62 - i * .1, K.ASHLAR, .95) for i in range(7)]; m.box(1.3, .9, .3, 0, 1.12, 1.75, K.PLANK, '8a6a50'); k.roof(m, 1.3, .3, .4, 0, 1.95, 1.75, over=.25); k.dr(m, 0, 1.91, y=1.14, w=.6, h=.7); m.banner(-.85, 2.0, 1.8, .28, .85); m.banner(.85, 2.0, 1.8, .28, .85); sakura(m, -.9, 2.3, .7)
def wolf(m, x, y, z, k=1., ry=0):
    with m.at(x, y, z, ry, sc=k): m.ball(.17, 0, .14, 0, 9, 7, K.GOLD, 1.05, sz=1.1); m.rod((0, .1, .1), (0, .05, .32), .09, K.GOLD, 1.05, .05, 7); m.ball(.03, 0, .08, .34, 5, 4, K.FLAT, .2); [m.cone(.06, .18, X, .24, -.02, 5, K.GOLD, 1.05) for X in (-.09, .09)]; [m.ball(.022, X, .18, .16, 5, 4, K.FLAT, (.9, .15, .1)) for X in (-.07, .07)]; m.box(.08, .03, .16, 0, -.02, .2, K.GOLD, .9, bev=.01)
def tc(m, c, t):
    """şehir merkezi, t=1..3 kademe"""
    k = S(c)
    if c == 'osm':
        m.box(4.6, .14, 4.6, 0, 0, 0, K.COBBLE, 1.1); h = 1.5 + .25 * (t > 1); m.box(2.9, h, 2.5, -.2, .1, -.6, k.stone, k.st); m.box(3., .09, 2.6, -.2, h + .06, -.6, k.stone, CREAM); k.dome(m, 1.0 if t > 1 else .85, -.2, h + .12, -.6, .4 if t > 1 else .28)
        if t > 1: [k.dome(m, .3, -.2 + X, h + .12, -.6 + Z, .1, .5, win=False) for X in (-1.12, 1.12) for Z in (-.92, .92)]
        n = 4
        for i in range(n): X = -.2 + (i - 1.5) * .74; k.dome(m, .33, X, 1.12, 1.05, .06, .45 if t > 1 else 0, win=False); m.box(.75, .16, .8, X, .98, 1.05, k.stone, CREAM)
        for i in range(n + 1): m.cyl(.06, .84, -.2 - 1.48 + i * .74, .12, 1.4, 8, K.MARBLE)
        for i in range(n):
            with m.at(-.2 + (i - 1.5) * .74, .58, 1.36): m.ribbon(m.archpts(.56, .36, 'point', 6), [(-.37, 0)] + [(-.37 + .74 * j / 6, .4) for j in range(7)] + [(.37, 0)], .1, k.stone, CREAM, RED)
        k.dr(m, -.2, .66, y=.12, w=.6, h=1.); [k.win(m, 1.25, y, Z, pi / 2) for y in (.4, 1.0) for Z in (-1.4, -.6, .2)]; k.tower(m, .42, 3.0 + .5 * t, 1.6, .8, cone=1.3, seg=8)
        if t > 2: k.minaret(m, -1.95, .9, 4.6, .13, 1); m.box(1.2, .28, .03, -.2, 1.22, 1.46, K.IZNIK); [m.box(.5, .3, .02, 1.26, .75, Z, K.IZNIK, ry=pi / 2) for Z in (-1., -.2)] if False else None
        m.flag(-2.05, .1, 2.0, 2.2, .7, .42); m.flag(1.95, .1, 2.0, 1.8); m.barrel(1.9, -.6); m.crate(2., -1.1); sadirvan(m, -1.55, .1, 1.9) if t > 1 else None
    elif c == 'gok':
        m.box(4.2, .3, 3.6, -.1, 0, -.4, K.LOGWALL, 'f0d4a8', bev=.04); m.box(4.3, .08, 3.7, -.1, .28, -.4, K.PLANK, 1.05); r = 1.3 + .12 * (t - 1); k.yurt(m, r, -.2, -.55, 1.15, 1.1, y=.34, blue=t > 1); m.ball(.14, -.2, .34 + 1.15 + r * .62 * 1.1 + .18, -.55, 10, 8, K.GOLD, sy=1.3); [m.box(1.1, .1, .28, -.2, .0 + i * .1, 1.75 - i * .15, K.PLANK) for i in range(3)]
        for X in (-.62, .62): m.box(.12, 1.4, .12, -.2 + X, .34, 1.2, K.CARVED, 1.3)
        m.quad((-.95, 1.75, .6), (.55, 1.75, .6), (.6, 1.55, 1.3), (-1.0, 1.55, 1.3), K.CLOTH, team=1, out=(0, 1, 0)); m.quad((-1., 1.55, 1.3), (.6, 1.55, 1.3), (.6, 1.4, 1.31), (-1., 1.4, 1.31), K.KILIM, out=(0, 0, 1))
        k.yurt(m, .62, 1.7, 1.25, blue=t < 2, door=.3); k.yurt(m, .55, -1.8, 1.5, door=-.2) if t > 1 else None; k.tug(m, -1.15, 1.95, 2.4 + .2 * t, n=2 + t); k.tug(m, .75, 1.95, 2.4 + .2 * t, n=2 + t); fire(m, -.2, 2.2, 0, 1.); [balbal(m, X, 2.2, 0, .8) for X in ((-1.9, 2.1) if t == 1 else (-1.9, 2.15))] if t > 2 else None; wolf(m, -.2, 1.78, 1.25, .9) if t > 2 else None; m.flag(1.95, 0, -.6, 2.6, .8, .46); m.logs(1.9, 2.15, 2, .5, .06, .4)
    elif c == 'vik':
        k.hall(m, 4.0, 1.15 + .15 * (t > 1), 2.0, 1.35, 0, -.6); m.gable(1.4, 1.3, 1.0, 0, 1.3, .9, K.SHINGLE, 1.05, .16, .1, curve=.4, wall=K.CARVED, wallt=1.2, eavet=k.tt, axis='z', barge=K.CARVED, barget=1.3); [m.box(.16, 1.35, .16, X, 0, 1.45, K.CARVED, 1.3) for X in (-.6, .6)]; m.box(1.5, .14, 1.1, 0, 0, 1.0, K.RUBBLE, k.st); k.dragon(m, 0, 2.3, 1.7, 0, 1.); [m.shield(X, .85, .52, .19, 0, team=i % 2, tint=1. if i % 2 else 'd8b060') for i, X in enumerate((-1.75, -1.3, -.85, .85, 1.3, 1.75))]
        if t > 1: k.hall(m, 1.4, .9, 1.5, .9, 1.5, 1.2, dragons=False)
        if t > 2: k.tower(m, .45, 3.2, -1.75, 1.45)
        else: m.logs(-1.8, 1.3, 3, .9, .1)
        fire(m, -.9, 2.1, 0, 1.); m.flag(-2.15, 0, 2.1, 2.2, .75, .45, pi, shape='pennon'); runestone(m, 2.1, 2.2) if t > 1 else None; m.barrel(.95, 1.5) if t < 2 else None; m.torch(-.6, .8, 1.55); m.torch(.6, .8, 1.55); m.anchor('smoke', 0, 2.9, -.6)
    elif c == 'biz':
        m.box(4.6, .16, 4.4, 0, 0, 0, K.MARBLE, .92); k.hall(m, 3.8, 1.5, 1.9, .5, 0, -.8, door=0, y=.08); m.box(1.5, 2.0, 1.9, 0, .1, -.8, k.stone, k.st); m.box(1.6, .08, 2., 0, 2.08, -.8, K.MARBLE); k.dome(m, .72, 0, 2.15, -.8, .4 if t > 1 else .25, mat=K.ROOFTILE if t < 3 else K.LEAD, tint=None if t < 3 else 1.1); m.box(3.3, .14, .95, 0, 1.12, .75, K.MARBLE); [k.column(m, -1.5 + i * .6, 1.1, 1.02, .07, y=.14) for i in range(6)]; m.hip(3.5, 1.15, .32, 2.2, 0, 1.26, .7, k.roofm, k.rooft, .06, eave=K.MARBLE, eavet=1.); [m.box(3.6 - i * .2, .08, .24, 0, 0 + i * .08, 1.62 - i * .12, K.MARBLE) for i in range(3)] if False else None
        if t > 1: [k.tower(m, .38, 2.7, X, -1.3) for X in (-1.95, 1.95)]
        if t > 2: [k.dome(m, .34, X, 1.75, -.35, .2, 6, .6) for X in (-1.25, 1.25)]; statue(m, 0, 2.0)
        else: m.lathe([(.5, .1), (.5, .34), (.56, .36), (.44, .37), (.42, .26), (0, .26)], 12, K.MARBLE, sharp=True) if False else fountain(m, 0, 1.95)
        cyp(m, -2., 1.7); cyp(m, 2., 1.7); m.flag(-1.5, .1, 2.05, 2.1); m.flag(1.5, .1, 2.05, 2.1)
    elif c == 'ing':
        m.box(4.5, .1, 4.4, 0, 0, 0, K.COBBLE, .95); k.hall(m, 3.0, 1.9, 1.9, 1.15, -.35, -.75, upper=True, stone=t > 2); k.tower(m, .55, 2.6 + .3 * t, 1.6, -.4); 
        with m.at(-.9, 0, .6): m.box(1.2, 1.9, 1.1, mat=K.RUBBLE if t < 3 else k.stone, tint='e6e0d4'); k.roof(m, 1.1, 1.2, 1.1, 0, 1.9, .0, wall=K.PLASTER if t < 3 else k.stone); s_ = k.dr(m, 0, .55, y=.05, h=.9); rose(m, 0, 1.45, .56, .24)
        if t > 1: k.tower(m, .42, 2.2, -2., 1.2); k.hall(m, 1.3, 1.3, 1.2, .8, 1.3, 1.35, upper=True, chim=False)
        else: awning(m, 1.2, 1.4, 1., .7, goods=1)
        [m.lathe([(.36, 0), (.36, .34), (.3, .36), (.28, .2), (0, .2)], 12, K.RUBBLE, 1.05, sharp=True)] if False else well(m, .3, 1.6); m.flag(-.9, 3.0, .6, 1., .6, .36) if t > 1 else m.flag(-2.05, 0, 2., 2.2); m.flag(2.1, 0, 2.05, 2.); m.barrel(-1.9, .2); m.banner(-.35, 1.75, .42, .3, .7) if False else None; m.anchor('smoke', -1.3, 3.7, -1.15)
    elif c == 'jap':
        m.box(4.4, .45, 4.0, 0, 0, -.2, k.stone, k.st, taper=.14); m.box(4.2, .07, 3.8, 0, .44, -.2, K.PLANK, 'd8b088'); h = k.tiers(m, 3.1, 2.3, 1 + t if t < 3 else 3, .85, 0, .5, -.5, .42, .5, .5, gab=t > 1); m.box(1.5, .9, .8, 0, .5, .95, K.PLANK, '8a6a50', faces='xX'); k.roof(m, 1.5, .9, .55, 0, 1.45, 1.0, over=.3); [m.box(.12, .95, .12, X, .5, 1.4, K.BEAM, k.red) for X in (-.7, .7)]; k.dr(m, 0, .68, y=.5, w=.8, h=.8); [m.box(1.2, .12, .26, 0, i * .12, 2.05 - i * .14, K.ASHLAR, .95) for i in range(4)]; [k.lantern(m, X, 2.1) for X in (-1., 1.)]; sakura(m, 1.85, 1.75, 1.05); k.torii(m, 0, 2.35, 1.2, 1.3) if t > 1 else None; bonsai(m, -1.9, 1.9, 1.1); m.flag(-2.1, 0, .9, 2.4, .36, .9, pi) if t < 9 else None; [m.box(.12, .28, .1, X, .5 + h - .1, -.5, K.GOLD, bev=.04) for X in (-.5, .5)] if t > 2 else None
def well(m, x, z):
    with m.at(x, 0, z): m.lathe([(.32, 0), (.32, .32), (.24, .33), (.23, .15), (0, .15)], 10, K.RUBBLE, 1.05, sharp=True); [m.box(.06, .8, .06, X, 0, 0, K.BEAM) for X in (-.28, .28)]; m.gable(.7, .4, .24, 0, .78, 0, K.SHINGLE, 1., .06, .04); m.rod((-.28, .62, 0), (.28, .62, 0), .03, K.BEAM)
def sadirvan(m, x, y, z, k=1.):
    """sekizgen abdest şadırvanı: çinili havuz, mermer direkler, kurşun kubbe"""
    with m.at(x, y, z, sc=k):
        m.lathe([(.46, 0), (.46, .06), (.4, .07)], 8, K.MARBLE, .82, sharp=True, rot=pi / 8); m.lathe([(.27, .04), (.27, .3), (.3, .32), (.3, .35), (.23, .35), (.22, .27)], 8, K.MARBLE, 1., sharp=True, rot=pi / 8); m.lathe([(.275, .12), (.275, .26)], 8, K.IZNIK, 1.05, sharp=True, rot=pi / 8); m.lathe([(.235, .3), (0, .301)], 8, K.FLAT, '4aa0c0'); m.lathe([(.05, .2), (.03, .4), (.1, .44), (0, .45)], 8, K.MARBLE, 1.)
        for a in np.arange(8) * pi / 4 + pi / 8: m.cyl(.022, .74, math.sin(a) * .39, .05, math.cos(a) * .39, 6, K.MARBLE); m.box(.05, .05, .05, math.sin(a) * .39, .78, math.cos(a) * .39, K.GOLD, .95, ry=a, bev=0)
        m.lathe([(.4, .82), (.45, .82), (.45, .9), (.58, .88), (.36, 1.04), (.3, 1.05)], 8, K.LEAD, 1.02, sharp=True, rot=pi / 8); m.dome(.3, .22, 0, 1.04, 0, 12, 5); m.rod((0, 1.26, 0), (0, 1.4, 0), .012, K.GOLD, 1.1, .004, 5); m.ball(.022, 0, 1.31, 0, 6, 5, K.GOLD, 1.1)
def fountain(m, x, z):
    with m.at(x, .1, z): m.lathe([(.48, 0), (.48, .2), (.42, .22), (.4, .12), (0, .12)], 14, K.MARBLE, 1., sharp=True); m.lathe([(.39, .16), (0, .161)], 14, K.FLAT, '4aa0c0'); m.lathe([(.07, .1), (.05, .4), (.2, .46), (.2, .5), (0, .47)], 10, K.MARBLE)
def statue(m, x, z):
    with m.at(x, .1, z): m.box(.5, .5, .5, mat=K.MARBLE); m.box(.6, .07, .6, 0, .48, 0, K.MARBLE); m.loft([(0, .55, 0, .12, .1), (0, .8, 0, .13, .11), (0, 1.05, 0, .15, .1), (0, 1.12, 0, .06, .06)], 8, K.GOLD); m.ball(.08, 0, 1.2, 0, 8, 6, K.GOLD); m.rod((-.13, 1.02, 0), (-.26, 1.25, .1), .035, K.GOLD); m.rod((-.26, 1.0, .1), (-.26, 1.6, .1), .015, K.GOLD); m.rod((.13, 1.02, 0), (.18, .8, .08), .035, K.GOLD)
def wonder(m, c):
    k = S(c)
    if c == 'osm':
        m.box(5.8, .2, 5.8, 0, 0, 0, K.MARBLE, .95); m.box(3.9, 1.7, 3.6, 0, .15, -.7, k.stone, k.st); m.box(4., .1, 3.7, 0, 1.82, -.7, k.stone, CREAM); m.box(3.1, .7, 2.9, 0, 1.9, -.7, k.stone, k.st); [k.dome(m, .78, math.sin(a) * 1.15, 1.95, -.7 + math.cos(a) * 1.1, .22, 0) for a in (0, pi / 2, pi, -pi / 2)]; [k.dome(m, .42, X, 1.9, -.7 + Z, .2, .5) for X in (-1.5, 1.5) for Z in (-1.35, 1.35)]; [k.tower(m, .2, 2.95, X, -.7 + Z, cone=1.1, seg=8) for X in (-1.12, 1.12) for Z in (-1.05, 1.05)]; k.dome(m, 1.35, 0, 2.6, -.7, .5, 1.6, n=16, h=.78)
        for i in range(5): X = (i - 2) * .84; k.dome(m, .37, X, 1.2, 1.5, .06, .5, win=False); m.box(.85, .16, .85, X, 1.05, 1.5, k.stone, CREAM)
        [m.cyl(.065, .85, -2.1 + i * .84, .2, 1.88, 8, K.MARBLE) for i in range(6)]
        for i in range(5):
            with m.at((i - 2) * .84, .66, 1.82): m.ribbon(m.archpts(.64, .36, 'point', 6), [(-.42, 0)] + [(-.42 + .84 * j / 6, .4) for j in range(7)] + [(.42, 0)], .1, k.stone, CREAM, RED)
        k.dr(m, 0, 1.12, y=.2, w=.7, h=1.1); [k.win(m, 1.95, y, -.7 + Z, pi / 2) for y in (.45, 1.1) for Z in (-1.35, -.7, 0, .7, 1.35)]; [k.minaret(m, X, Z, 6.4, .17, 3) for X in (-2.5, 2.5) for Z in (-2.7, 1.9)]; m.lathe([(.4, .2), (.4, .6), (0, .62)], 8, K.MARBLE, sharp=True) if False else None
        with m.at(0, .2, 2.45): [m.cyl(.03, .5, math.sin(a) * .3, 0, math.cos(a) * .3, 6, K.MARBLE) for a in np.linspace(0, 5.5, 8)]; m.box(.72, .06, .72, 0, .5, 0, K.MARBLE); m.dome(.36, .28, 0, .55, 0, 12, 5); m.lathe([(.22, 0), (.22, .26), (0, .28)], 8, K.IZNIK, sharp=True)
    elif c == 'gok':
        m.box(5.6, .24, 5.6, 0, 0, 0, K.STRAWWALL, 'e8d0a8', taper=.08); m.box(5.0, .06, 5.0, 0, .24, 0, K.COBBLE, 1.1); k.hall(m, 2.8, 1.5, 2.0, 1.1, -.6, -1.4, y=.24); m.box(1.7, .8, 1.1, -.6, 2.2, -1.4, K.LOGWALL, 'f0d4a8'); m.box(1.76, .14, 1.16, -.6, 2.86, -1.4, K.KILIM, bev=0); m.hip(2.3, 1.7, .95, .7, -.6, 3.0, -1.4, K.FELT, k.blue, .07, curve=.4, eave=K.KILIM, eavet=1., ridged=K.LEATHER, ridget='f0e2c0', rr=.03); [m.ball(.08, -.6 + X, 4.05, -1.4, 8, 6, K.GOLD, sy=1.5) for X in (-.35, .35)]; 
        with m.at(-.6, .3, 1.1): turtle(m); m.box(.95, 2.7, .34, 0, .5, 0, K.MARBLE, 1., bev=.05); [m.box(.03 + .05 * ((i * 7 + j * 3) % 3 == 0), .1, .012, -.28 + i * .112, .8 + j * .2, .172, K.FLAT, '8a7454', bev=0, ry=0) for i in range(6) for j in range(9)]; m.box(1.1, .55, .42, 0, 3.15, 0, K.MARBLE, 1.05, bev=.12); [m.rod((X, 3.3, .18), (X * .3, 3.6, .22), .06, K.GOLD, 1., .03) for X in (-.35, .35)]; wolf(m, 0, 3.35, .24, .9)
        [balbal(m, 1.4 + (i % 2) * .75, 2.2 - (i // 2) * .85, -.6, 1.05) for i in range(8)]; [k.tug(m, X, 2.35, 3., n=4, y=.24) for X in (-2.2, .8)]; [m.flag(X, .24, -2.3, 3.4, .8, .5) for X in (-2.4, 1.2)]; fire(m, -1.9, 1.3, .28, 1.2)
    elif c == 'vik':
        m.box(5.2, .5, 5.2, 0, 0, 0, k.stone, k.st, taper=.14); Y = .48
        def tier(w, h, y, e, rh, cut): m.box(w, h, w, 0, y, 0, K.PLANK, 'c89a70'); [m.box(.14, h, .14, X * w / 2, y, w / 2, K.CARVED, 1.3) for X in (-1, -.33, .33, 1)]; [m.box(.14, h, .14, w / 2, y, Z * w / 2, K.CARVED, 1.3) for Z in (-1, -.33, .33)]; m.hip(w + e * 2, w + e * 2, rh, 0, 0, y + h, 0, K.SHINGLE, (1.35, 1.1, .6), .1, eavet=k.tt, cut=cut, curve=.35, ridged=K.GOLD, ridget=1.); [k.dragon(m, X * (w / 2 + e * .82), y + h + .1, Z * (w / 2 + e * .82), math.atan2(X, Z), 1.05) for X in (-1, 1) for Z in (-1, 1)]
        tier(4.0, 1.05, Y, .5, 1.2, .5); tier(2.7, .85, Y + 1.5, .42, 1.1, .5); tier(1.7, .75, Y + 2.75, .36, .95, .5); tier(.9, .7, Y + 3.85, .3, 1.5, 1.); m.ball(.13, 0, Y + 6.1, 0, 8, 6, K.GOLD, sy=1.8); m.box(1.5, 1.25, .8, 0, Y, 2.2, K.PLANK, 'c89a70'); m.gable(1.5, .9, 1.1, 0, Y + 1.2, 2.25, K.SHINGLE, (1.35, 1.1, .6), .16, .1, curve=.35, wall=K.CARVED, wallt=1.3, eavet=k.tt, axis='z', barge=K.GOLD, barget=1.); k.dr(m, 0, 2.62, y=Y, w=.7, h=1.); k.dragon(m, 0, Y + 2.35, 2.75, 0, 1.1); [m.shield(X, Y + .6, 2.06, .2, 0, team=1) for X in (-1.55, -1.1, 1.1, 1.55)]; [m.shield(2.06, Y + .6, Z, .2, pi / 2, team=1) for Z in (-1.3, -.4, .5, 1.4)]; runestone(m, -2.4, 2.45); runestone(m, 2.4, 2.45); [m.torch(X, Y + .7, 2.62) for X in (-.55, .55)]
    elif c == 'biz':
        m.box(5.8, .2, 5.6, 0, 0, 0, K.MARBLE, .92); m.box(4.6, 1.7, 4.0, 0, .15, -.3, k.stone, 'f4d8c0'); m.box(4.7, .1, 4.1, 0, 1.82, -.3, K.MARBLE); m.hip(4.9, 4.3, .5, 1., 0, 1.9, -.3, K.LEAD, 1.05, .05, cut=.6, eave=K.MARBLE, eavet=1.); m.box(2.9, 2.9, 2.9, 0, .15, -.3, k.stone, 'f4d8c0'); m.box(3., .09, 3., 0, 3.02, -.3, K.MARBLE); k.dome(m, 1.32, 0, 3.08, -.3, .45, 16, 1.5, K.LEAD, .72, 1.12)
        with m.at(0, 1.9, -.3): m.dome(1.25, 1.05, 0, .1, 1.35, 20, 7, K.LEAD, 1.1); m.lathe([(1.25, -.1), (1.25, .12)], 20, k.stone, 'f4d8c0'); m.lathe([(1.25, -.1), (1.25, .12)], 20, k.stone, 'f4d8c0') if False else None; m.dome(1.25, 1.05, 0, .1, -1.35, 20, 7, K.LEAD, 1.1)
        with m.at(0, 0, 0): [m.dome(.55, .5, X, 1.95, 1.75, 14, 5, K.LEAD, 1.1) for X in (-1.45, 1.45)]; [m.box(.5, 3.2, .9, X, .15, -.3 + Z, k.stone, 'f4d8c0', taper=.05) for X in (-1.7, 1.7) for Z in (-1.05, 1.05)]
        [m.opening(.3, .5, X, 2.2, 1.17, 0, 'round', K.BRICK, 1.15, 'ecdcc0', .05, .05) for X in ()]; [k.win(m, X, y, 1.7, 0, .28, .5) for y in (.4, 1.1) for X in (-1.9, -1.4, 1.4, 1.9)]; [k.win(m, 2.3, y, Z, pi / 2, .28, .5) for y in (.4, 1.1) for Z in (-1.9, -1.2, -.3, .6, 1.3)]; [k.win(m, 1.46, 2.25, -.3 + Z, pi / 2, .26, .55) for Z in (-.35, 0, .35)]; m.box(3.4, 1.1, .9, 0, .15, 2.0, k.stone, 'f4d8c0'); m.hip(3.7, 1.2, .3, 2.6, 0, 1.25, 2.0, K.LEAD, 1.05, .05, eave=K.MARBLE, eavet=1.); [k.dr(m, X, 2.45, y=.18, w=.46, h=.8) for X in (-1.1, 0, 1.1)]; [cyp(m, X, 2.4, 1.2) for X in (-2.4, 2.4)]; fountain(m, -2.35, 1.5) if False else None
    elif c == 'ing':
        m.box(5.6, .16, 5.8, 0, 0, 0, K.COBBLE, .95); m.box(1.9, 2.8, 4.4, 0, .1, -.5, k.stone, k.st); k.roof(m, 1.9, 4.4, 1.3, 0, 2.85, -.5, wall=k.stone); [m.box(.85, 1.5, 4.2, X, .1, -.5, k.stone, k.st) for X in (-1.35, 1.35)]; [m.hip(1.0, 4.4, .4, 3.6, X, 1.55, -.5, k.roofm, k.rooft, .05, axis='z', cut=1., eavet=k.tt) for X in (-1.35, 1.35)]; m.box(4.4, 2.6, 1.3, 0, .1, -1.1, k.stone, k.st); k.roof(m, 4.4, 1.3, 1.1, 0, 2.65, -1.1, wall=k.stone)
        for X in (-1.15, 1.15):
            with m.at(X, 0, 1.95): m.box(1.05, 4.3, 1.05, mat=k.stone, tint=k.st, y=.1); [m.box(1.15, .09, 1.15, 0, y, 0, k.stone, 'f0eee6') for y in (1.5, 2.9, 4.3)]; [m.opening(.32, .95, math.sin(A) * .525, y, math.cos(A) * .525, A, 'point', k.stone, 'f0eee6', None, .06, .05) for A in (0, pi / 2) for y in (1.75, 3.1)]; m.cone(.56, 2.0, 0, 4.38, 0, 8, k.roofm, k.rooft); [m.cone(.1, .75, a, 4.38, b, 6, k.stone, 'f0eee6') for a in (-.45, .45) for b in (-.45, .45)]; m.ball(.06, 0, 6.4, 0, 8, 6, K.GOLD, sy=2)
        rose(m, 0, 2.45, 1.72, .55); m.door(.8, 1.2, 0, .1, 1.72, 0, 'point', k.stone, 'f0eee6', 'c8c4b8', .2, .2); m.box(1.25, 3.0, .1, 0, .1, 1.62, k.stone, k.st); [m.opening(.3, .8, 1.78, .5, Z, pi / 2, 'point', k.stone, 'f0eee6', None, .05, .05) for Z in (.1, .7, 1.3)]; [m.box(.22, 1.9, .2, 1.85, .1, Z, k.stone, k.st, taper=.05) for Z in (-.2, .4, 1.0)]; [m.cone(.09, .5, 1.85, 2., Z, 6, k.stone, 'f0eee6') for Z in (-.2, .4, 1.0)]; [m.rod((1.85, 1.95, Z), (.95, 2.6, Z), .05, k.stone, k.st, seg=5) for Z in (-.2, .4, 1.0)]; m.cone(.4, 2.2, 0, 3.6, -1.1, 8, k.roofm, k.rooft); m.opening(.7, 1.3, 2.2, .7, -1.1, pi / 2, 'point', k.stone, 'f0eee6', None, .08, .06)
    elif c == 'jap':
        m.box(5.6, .4, 5.4, 0, 0, 0, k.stone, k.st, taper=.1); m.box(4.7, .08, 4.5, 0, .4, -.2, K.PLANK, k.red); g = (1.5, 1.25, .7)
        h = k.tiers(m, 3.3, 3.0, 4, 1.12, 0, .46, -.3, .3, .5, .5, wall=K.GOLD, wt=1.05, post=k.red, last=1.); m.cyl(.04, 1.5, 0, .4 + h, -.3, 8, K.GOLD); [m.lathe([(.2 - i * .015, .75 + h + i * .13), (.2 - i * .015, .79 + h + i * .13)], 10, K.GOLD) for i in range(7)]; k.torii(m, 0, 2.45, 1.7, 1.7); [k.lantern(m, X, 2.2, .4, 1.2) for X in (-1.5, 1.5)]; sakura(m, 2.3, 1.7, 1.25); sakura(m, -2.35, 1.9, 1.1); [m.box(1.5, .12, .26, 0, .05 + i * .1, 2.75 - i * .12, K.ASHLAR, .95) for i in range(3)]
def turtle(m): m.ball(.8, 0, .22, 0, 14, 8, K.ROCK, 1.1, sy=.5, sz=1.15); m.ball(.25, 0, .3, 1.0, 9, 7, K.ROCK, 1.15, sz=1.2); [m.ball(.2, X, .1, Z, 7, 5, K.ROCK, 1.05) for X in (-.62, .62) for Z in (-.6, .62)]
def sail(m, c):
    for i in range(4):
        with m.at(0, 0, 0, 0, 0, i * pi / 2):
            m.box(.07, 1.35, .05, 0, 0, 0, K.BEAM, .9); 
            for j in range(5): m.box(.42, .03, .025, .17, .35 + j * .23, .01, K.BEAM, 1., bev=0)
            for sg in (1, -1): m.quad((0, 1.3, .02 + sg * .004), (.38, 1.3, .02 + sg * .004), (.38, .32, .02 + sg * .004), (0, .32, .02 + sg * .004), K.CLOTH, team=0, tint='fff4e0', out=(0, 0, sg))
    m.rod((0, 0, -.05), (0, 0, .12), .1, K.BEAM, .8, seg=8)
BLD = dict(house=(house, 3), house2=(lambda m, c: house(m, c, 1), 3), mill=(mill, 3), lumber=(lumber, 3), mine=(mine, 3), barracks=(barracks, 4), archery=(archery, 4), stable=(stable, 4), siege=(siege, 4), smith=(smith, 3), market=(market, 4), temple=(temple, 4), tower=(tower, 2), wallpost=(wallpost2, 1), wallarm=(wallarm, 1), wallarmd=(wallarmd, 1), gate=(gate, 3), castle=(castle, 5), tc1=(lambda m, c: tc(m, c, 1), 5), tc2=(lambda m, c: tc(m, c, 2), 5), tc3=(lambda m, c: tc(m, c, 3), 5), wonder=(wonder, 6))
CIVS = ['osm', 'gok', 'vik', 'biz', 'ing', 'jap']
