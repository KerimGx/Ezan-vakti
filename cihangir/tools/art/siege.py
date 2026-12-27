"""Kuşatma araçları: her medeniyetin kendi koçbaşı, taş/ok atarı, topu ya da kulesi.
Kemikler: HIPS gövde, CHEST kol/koç/namlu, TH_R ön teker, TH_L arka teker, SH_R karşı ağırlık/halat, SH_L sapan, FORE_L taş/ok, HB mürettebat, L0..L3 bacakları"""
from kit import *
import anim as A
from anim import HIPS, CHEST, HEAD, FORE_L, TH_R, SH_R, TH_L, SH_L, HB, L0, L1, L2, L3, MACH, S2
# medeniyet -> birlik -> araç
SG = dict(osm=dict(ram='ram', cat='havan', can='darbzen', u2='sahi'), gok=dict(ram='ram', cat='cekme', can='kule'), vik=dict(ram='ram', cat='katapult', can='kule'),
          biz=dict(ram='ram', cat='balista', can='tre'), ing=dict(ram='ram', cat='tre', can='bombarda'), jap=dict(ram='kikko', cat='cekme', can='frenk'),
          sel=dict(ram='ram', cat='balista', can='tre'), mog=dict(ram='ram', cat='cekme', can='tre'), cin=dict(ram='ram', cat='huoche', can='hongyi'), bab=dict(ram='ram', can='zamzama'))
CLIP = dict(ram='ram', kikko='ram', katapult='cat', havan='can', darbzen='can', sahi='can', bombarda='can', frenk='can', cekme='tra', tre='tre', kule='tow', balista='bal', huoche='can', hongyi='can', zamzama='can')
def kind(c, n): return SG.get(c, {}).get(n)
def whl(m, x, y, z, r, b, w=.07, n=8, tint=.85, solid=False):
    with m.on(b), m.at(x, y, z, pi / 2 if x > 0 else -pi / 2):
        with m.at(0, 0, -w / 2, 0, 0):
            a = np.linspace(0, 2 * pi, 15)
            if solid: m.ribbon([(0, 0)] * 15, [(math.cos(t) * r, math.sin(t) * r) for t in a], w, K.PLANK, tint)
            else: m.ribbon([(math.cos(t) * r * .8, math.sin(t) * r * .8) for t in a], [(math.cos(t) * r, math.sin(t) * r) for t in a], w, K.BEAM, tint); [m.rod((0, 0, w / 2), (math.cos(t) * r * .85, math.sin(t) * r * .85, w / 2), .024, K.BEAM, tint * 1.15, seg=4) for t in np.linspace(0, 2 * pi, n + 1)[:-1]]
            m.rod((0, 0, -.01), (0, 0, w + .03), .05, K.STEEL, .7, seg=8)
def units_lift(s): import units; units.lift(s)
def figure(m, fn, Mx, x, y, z, ry=0, sc=.94, q=.55, base=HIPS, legs=None, drop=0):
    """başka bir insanı poza oturtup bu modele ekler; legs verilirse bacakları kendi kemiğinde sallanır"""
    s = M(min(q, m.q)); s.civ = m.civ; fn(s); units_lift(s); f = lambda i, X, h: np.einsum('nij,nj->ni', Mx[i][:, :, :3], X) + (Mx[i][:, :, 3] if h else 0)
    with m.at(x, y, z, ry, sc=sc): T = m.T[-1]
    for P, N, UV, C, ex, B, F in s.parts:
        a, b, w = B[:, 0].astype(int), B[:, 1].astype(int), B[:, 2][:, None]; P2 = f(a, P, 1) * w + f(b, P, 1) * (1 - w); N2 = f(a, N, 0) * w + f(b, N, 0) * (1 - w); P2 = P2 @ T[:3, :3].T + T[:3, 3]; N2 = nrm(N2 @ np.linalg.inv(T[:3, :3])); B2 = np.zeros_like(B); B2[:, 0] = base; B2[:, 1] = base; B2[:, 2] = 1.
        if legs:
            r = np.isin(a, (TH_R, SH_R)) * B[:, 2] + np.isin(b, (TH_R, SH_R)) * (1 - B[:, 2]); l = np.isin(a, (TH_L, SH_L)) * B[:, 2] + np.isin(b, (TH_L, SH_L)) * (1 - B[:, 2]); B2[:, 1] = np.where(l > r, legs[1], legs[0]); B2[:, 2] = 1 - np.maximum(l, r)
        m.parts.append((P2, N2, UV, C, ex, B2, F))
def push(): return A.solve(A.mrg(dict(fR=(-.1, .07, 0), fL=(.1, .07, 0), hips=(0, -.02, 0), hipr=(.12, 0, 0), chest=(.3, 0, 0), head=(-.3, 0, 0), cape=0), dict(hR=(-.17, .8, .34), hL=(.17, .8, .34), wR=((0, 0, 1), (0, 1, 0)))))
def crew(m, k):
    from units import villager
    for (x, z, s), lg in zip(MACH[k].get('crew', ()), ((L0, L1), (L2, L3))): figure(m, lambda q: villager(q, m.civ, False), push(), x, 0, z, 0, s, base=HB, legs=lg)
def frame4(m, X, Z, y=.26, r=.2, xw=.45, n=3, solid=False):
    for x in (-X, X): m.box(.09, .1, 2 * Z + .2, x, y, 0, K.BEAM)
    [m.box(2 * X + .04, .08, .09, 0, y + .02, z, K.BEAM) for z in np.linspace(-Z, Z, n)]
    for z, b in ((Z - .1, TH_R), (-Z + .1, TH_L)): [whl(m, x, r, z, r, b, solid=solid) for x in (-xw, xw)]
# --- koçbaşları
def ram(m, c):
    wall = dict(osm=(K.LEATHER, 1), gok=(K.FELT, 1), vik=(None, 0), biz=(K.LEATHER, 1), ing=(None, 0), sel=(K.KUMAS, 1), mog=(K.LEATHER, 1), cin=(K.KUMAS, 1), bab=(K.KUMAS, 1))[c]
    with m.on(HIPS):
        frame4(m, .36, .65, xw=.45); [m.box(.08, .82, .08, X, .34, Z, K.BEAM) for X in (-.36, .36) for Z in (-.55, .55)]; m.box(.08, .08, 1.5, 0, 1.5, 0, K.BEAM); [m.rod((X, 1.12, Z), (0, 1.54, Z), .035, K.BEAM) for X in (-.36, .36) for Z in (-.55, 0, .55)]
        rf = dict(osm=(K.LEATHER, 1.25), gok=(K.FELT, 1.05), vik=(K.HAIR, '7a5a40'), biz=(K.ROOFTILE, 1.1), ing=(K.BEAM, .9), sel=(K.FELT, '2a8f94'), mog=(K.HAIR, '6a5442'), cin=(K.KAWARA, (.62, .95, .66)), bab=(K.LEATHER, 'b85a30'))[c]
        if c == 'ing':
            for i in range(7): t = i / 6; [m.rod((X * (.52 - t * .5), 1.06 + t * .5, -.86), (X * (.52 - t * .5), 1.06 + t * .5, .86), .062, K.BARK, .95 + .1 * (i % 2), seg=7) for X in (-1, 1)]
            [m.box(.06, .06, 1.6, X * .43, .95 - j * .13, 0, K.BEAM, .9) for X in (-1, 1) for j in range(3)]; [m.lathe([(.075, 0), (.075, .05)], 7, K.STEEL, .7) if False else m.rod((-.5, 1.12, Z), (0, 1.63, Z), .022, K.STEEL, .7, seg=4) for Z in (-.6, .6)]; [m.rod((.5, 1.12, Z), (0, 1.63, Z), .022, K.STEEL, .7, seg=4) for Z in (-.6, .6)]
        else:
            with m.at(0, 0, 0, pi / 2): m.gable(1.5, .8, .44, 0, 1.12, 0, rf[0], rf[1], .06, .06, eave=K.BEAM, ridge=c != 'gok')
        if wall[0] is not None:
            for X in (-1, 1): m.quad((X * .42, 1.14, -.6), (X * .42, 1.14, .6), (X * .42, .62, .6), (X * .42, .62, -.6), wall[0], team=1, tint=1.3, out=(X, 0, 0)); m.quad((X * .415, 1.14, -.6), (X * .415, 1.14, .6), (X * .415, .62, .6), (X * .415, .62, -.6), wall[0], team=1, tint=.8, out=(-X, 0, 0))
        if c == 'vik': [m.box(.03, .4, 1.2, X * .41, .72, 0, K.PLANK, .95, bev=.005) for X in (-1, 1)]; [_side(m, X, Z) for X in (-1, 1) for Z in (-.4, 0, .4)]
        if c == 'ing': m.flag(0, 1.6, -.5, .5, .34, .2, r=.012)
        if c == 'osm': m.rod((0, 1.56, .7), (0, 1.74, .7), .012, K.GOLD); m.ribbon([(math.cos(a) * .05, 1.8 + math.sin(a) * .05 + .012) for a in np.linspace(2.2, 7.2, 9)], [(math.cos(a) * .07, 1.8 + math.sin(a) * .07) for a in np.linspace(2.2, 7.2, 9)], .02, K.GOLD)
        if c == 'sel': [m.ball(.045, 0, 1.6, Z, 8, 6, K.GOLD, 1.1) for Z in (-.72, .72)]; m.box(.2, .2, .02, 0, 1.2, .8, K.TURKUAZ, 1.1, bev=.004)
        if c == 'cin': [m.rod((0, 1.56, Z), (0, 1.72, Z + .12 * (1 if Z > 0 else -1)), .03, K.GOLD, 1., .01, 6) for Z in (-.78, .78)]; m.box(1.0, .06, .03, 0, 1.06, .8, K.BEAM, 'a8301c') if False else None
        if c == 'bab': [m.ball(.05, 0, 1.6, Z, 8, 6, K.GOLD, 1.1, sy=1.3) for Z in (-.72, 0, .72)]
        with m.on(CHEST):
            m.rod((0, .72, -.85), (0, .72, .8), .1, K.BARK, 1.2, seg=9); [m.rod((X, 1.4, Z), (X * .2, .76, Z), .012, K.LEATHER, seg=4) for X in (-.12, .12) for Z in (-.4, .4)]; [m.rod((0, .72, z), (0, .72, z + .05), .112, K.STEEL, .7, seg=9) for z in (-.3, .3)]
            if c == 'gok': # tunç kurt başı
                g = (K.GOLD, .85); m.rod((0, .72, .74), (0, .72, .9), .125, *g, .12, 10); m.ball(.13, 0, .74, .94, 10, 7, *g, sy=.95); m.rod((0, .72, .98), (0, .69, 1.18), .078, *g, .05, 8); [m.cone(.045, .13, X * .075, .83, .9, 5, *g) for X in (-1, 1)]; [m.ball(.02, X * .06, .79, 1.03, 5, 4, K.FLAT, (1.4, .5, .1)) for X in (-1, 1)]; [m.cone(.012, -.05, X * .03, .66, 1.14, 4, K.FLAT, 1.1) for X in (-1, 1)]
            elif c == 'biz': # tunç koç başı, kıvrık boynuz
                g = (K.GOLD, .9); m.rod((0, .72, .74), (0, .72, .9), .125, *g, .12, 10); m.ball(.13, 0, .73, .95, 10, 7, *g, sy=1.05); m.rod((0, .72, 1.0), (0, .66, 1.14), .08, *g, .06, 8)
                for X in (-1, 1): a = np.linspace(-.6, 4.6, 9); p = [(X * (.13 + .035 * i / 8), .76 + math.sin(t + 1.6) * (.11 - .007 * i), .93 - math.cos(t + 1.6) * (.11 - .007 * i)) for i, t in enumerate(a)]; [m.rod(u, v, .036 - .003 * i, *g, .033 - .003 * i, 6) for i, (u, v) in enumerate(zip(p, p[1:]))]
            elif c == 'sel': # tunç aslan başı
                g = (K.GOLD, .92); m.rod((0, .72, .74), (0, .72, .9), .125, *g, .13, 10); [m.ball(.05, math.sin(a) * .13, .73 + math.cos(a) * .13, .9, 7, 5, K.GOLD, .7, sz=1.2) for a in np.linspace(0, 2 * pi, 11)[:-1]]; m.ball(.12, 0, .73, .97, 10, 7, *g); m.rod((0, .7, 1.04), (0, .68, 1.14), .07, *g, .055, 8); [m.ball(.022, X * .05, .78, 1.07, 6, 5, K.TURKUAZ, 1.3) for X in (-1, 1)]; m.ball(.022, 0, .72, 1.145, 6, 5, K.FLAT, '2a1c14')
            elif c == 'cin': # ejder başı
                g = (K.GOLD, .95); m.rod((0, .72, .74), (0, .73, .92), .125, *g, .115, 10); m.ball(.12, 0, .75, .96, 10, 7, *g); m.rod((0, .74, 1.02), (0, .72, 1.24), .075, *g, .06, 8); m.rod((0, .65, 1.02), (0, .62, 1.18), .045, *g, .03, 7); [(m.rod((X * .06, .84, .95), (X * .13, 1.0, .8), .022, K.GOLD, 1.15, .006, 6), m.ball(.028, X * .065, .81, 1.05, 7, 5, K.FLAT, (1.4, .3, .1)), m.rod((X * .05, .74, 1.24), (X * .16, .8, 1.32), .009, K.GOLD, 1.1, .003, 5)) for X in (-1, 1)]; [m.cone(.013, -.05, X * .035, .69, 1.2, 4, K.FLAT, 1.1) for X in (-1, 1)]
            elif c == 'bab': # tunç fil başı
                g = (K.GOLD, .9); m.rod((0, .72, .74), (0, .74, .92), .13, *g, .13, 10); m.ball(.135, 0, .76, .96, 10, 7, *g, sy=1.1); [m.ball(.06, X * .055, .87, .96, 8, 5, *g) for X in (-1, 1)]; T = [(0, .76, 1.07), (0, .66, 1.16), (0, .56, 1.17), (0, .5, 1.24)]; [m.rod(a, b, r, *g, r2, 8) for a, b, r, r2 in zip(T, T[1:], (.06, .046, .036), (.046, .036, .026))]; [(m.rod((X * .06, .68, 1.06), (X * .1, .64, 1.24), .024, K.FLAT, 'efe6d2', .006, 7), m.ball(.11, X * .17, .77, .92, 9, 6, *g, sy=1.15, sz=.2), m.ball(.016, X * .095, .8, 1.05, 6, 5, K.FLAT, '1c120c')) for X in (-1, 1)]
            else: m.rod((0, .72, .78), (0, .72, .98), .12, K.STEEL, .8, .09, 9); m.cone_ = 0; m.rod((0, .72, .98), (0, .72, 1.12), .09, K.STEEL, .9, .02, 8) if c == 'vik' else m.ball(.09, 0, .72, .98, 8, 6, K.STEEL, .85)
def _side(m, X, Z):
    with m.at(X * .44, .86, Z, X * pi / 2): m.shield(0, 0, 0, .19, team=1, tint=1.1)
def kikko(m):
    with m.on(HIPS):
        frame4(m, .36, .65, xw=.44, solid=True); [m.box(.07, .6, .07, X, .34, Z, K.BEAM, .7) for X in (-.36, .36) for Z in (-.5, .5)]
        with m.at(0, .55, 0, sc=(.9, 1, 1.42)):
            m.lathe([(.66, -.02), (.645, .12), (.58, .34), (.44, .54), (.24, .67), (0, .72)], 18, K.LAMELLAR, .62, sharp=False); m.lathe([(.675, -.04), (.69, .0), (.66, .05)], 18, K.GOLD, .9); m.lathe([(.6, .33), (.615, .355), (.575, .38)], 18, K.GOLD, .8); m.lathe([(.65, -.05), (.655, .1)], 18, K.CLOTH, 1., team=1, u0=.14, u1=.36); m.lathe([(.65, -.05), (.655, .1)], 18, K.CLOTH, 1., team=1, u0=.64, u1=.86)
            for i, (r, y, n) in enumerate(((.62, .2, 9), (.46, .53, 6))): [m.ball(.05, math.sin(a) * r, y, math.cos(a) * r, 6, 4, K.STEEL, .75, sy=.8) for a in np.linspace(0, 2 * pi, n + 1)[:-1] + i * .3]
        sash(m, 0, 1.2, -.35)
        with m.on(CHEST): m.rod((0, .66, -.6), (0, .66, .92), .09, K.BARK, .9, seg=9); m.rod((0, .66, .88), (0, .66, 1.08), .115, K.STEEL, .75, .095, 10); m.ball(.1, 0, .66, 1.08, 9, 6, K.STEEL, .8, sz=.7); [m.rod((0, .66, z), (0, .66, z + .04), .1, K.GOLD, seg=9) for z in (.55, .75)]
def sash(m, x, y, z, h=.75): m.rod((x, y, z), (x, y + h, z), .012, K.BEAM, .7, seg=4); m.rod((x, y + h, z), (x + .22, y + h, z), .009, K.BEAM, .7, seg=4); [m.swaygrid(lambda u, v: np.stack([x + .01 + u * .2, y + h - .01 - v * h * .75, z + .003 * s + 0 * u], 1), 2, 3, K.CLOTH, s, team=1) for s in (-1, 1)]
# --- atarlar
def katapult(m):
    with m.on(HIPS):
        for X in (-.3, .3): m.box(.1, .12, 1.35, X, .26, 0, K.BEAM); m.box(.09, .85, .11, X, .36, .28, K.BEAM); m.rod((X, .38, -.25), (X, 1.0, .24), .035, K.BEAM); m.rod((X, .38, .62), (X, .9, .34), .035, K.BEAM)
        [m.box(.7, .09, .1, 0, .27, Z, K.BEAM) for Z in (-.6, .0, .6)]; m.box(.74, .1, .12, 0, 1.14, .3, K.BEAM); m.rod((-.26, 1.14, .24), (.26, 1.14, .24), .07, K.HAIR, '7a5a40'); m.rod((-.34, .62, .28), (.34, .62, .28), .08, K.LEATHER, .9, seg=8); m.rod((-.3, .42, -.5), (.3, .42, -.5), .05, K.BEAM, seg=8); [m.rod((X, .42, -.62), (X, .42, -.38), .02, K.BEAM, seg=4) for X in (-.36, .36)]
        for Z, b in ((.5, TH_R), (-.5, TH_L)): [whl(m, X, .22, Z, .22, b, solid=True) for X in (-.42, .42)]
        for X in (-1, 1): m.rod((X * .3, 1.2, .3), (X * .34, 1.42, .42), .035, K.BEAM, .9, .02, 6); m.ball(.04, X * .345, 1.45, .45, 6, 5, K.BEAM, .8)
        with m.on(CHEST): m.rod((0, .62, .28), (0, .6, -.62), .05, K.BEAM, 1.1, .04, 7); m.ball(.14, 0, .6, -.72, 10, 6, K.BEAM, .9, sy=.5)
        with m.on(FORE_L): m.ball(.11, 0, .69, -.72, 9, 7, K.ROCK, 1.1, noise=.1)
        m.flag(-.3, 1.2, .3, .5, .3, .18, ry=pi / 2, r=.012)
def treb(m, big, c):
    k = 'tre' if big else 'tra'; D = MACH[k]; pv = D['piv'][CHEST]; H, z0 = pv[1], pv[2]; L, S, a0, sl = D['L'], D['S'], D['a0'], D['sl']; X = .36 if big else .3; Z = .82 if big else .6; tn = dict(biz=(.92, .74, .62), ing=1.0, gok=1.05, jap=(1.05, .55, .42), mog=(.8, .66, .55), sel=(1.05, .8, .6)).get(c, 1.)
    P = lambda t: (0, H + math.sin(a0) * t, z0 + math.cos(a0) * t) # t>0 kısa uç, t<0 uzun uç
    with m.on(HIPS):
        frame4(m, X, Z, y=.24, r=.2, xw=X + .1, solid=c in ('jap', 'gok')); w = .05 if big else .04
        for x in (-X, X): m.rod((x, .3, z0 + .62 * Z / .82), (x * .82, H + .05, z0), w, K.BEAM, tn, seg=6); m.rod((x, .3, z0 - .72 * Z / .82), (x * .82, H + .05, z0), w, K.BEAM, tn, seg=6); m.rod((x * .93, .3 + (H - .3) * .42, z0 + .36 * Z / .82), (x * .93, .3 + (H - .3) * .42, z0 - .42 * Z / .82), w * .7, K.BEAM, tn, seg=5); m.box(.12, .14, .16, x * .82, H - .04, z0, K.STEEL, .7, bev=.01)
        m.rod((-X * .95, H + .02, z0), (X * .95, H + .02, z0), .04, K.STEEL, .75, seg=8); m.box(.26, .03, Z + .3, 0, .33, -Z * .45, K.PLANK, 1.1, bev=0) 
        if big: m.rod((-X, .46, -Z + .1), (X, .46, -Z + .1), .06, K.BEAM, seg=8); [m.rod((x, .3, -Z + .1), (x, .62, -Z + .1), .018, K.BEAM, seg=4) for x in (-X - .06, X + .06)]
        if c == 'jap': sash(m, X + .02, .35, -Z + .05, .8)
        else: m.flag(X, H + .02, z0, .5, .36, .22, r=.012)
        with m.on(CHEST):
            m.rod(P(S), P(-L), .062 if big else .045, K.BEAM, tn, .032, 7); [m.rod(P(t), P(t - .06), .07 - .012 * i if big else .05 - .008 * i, K.LEATHER, .8, seg=7) for i, t in enumerate((S * .5, -.18, -L * .45))]
        s = P(S)
        with m.on(SH_R):
            if big: m.rod((-.2, s[1], s[2]), (.2, s[1], s[2]), .03, K.STEEL, .7, seg=6); [m.rod((x, s[1], s[2]), (x, s[1] - .2, s[2]), .02, K.STEEL, .7, seg=4) for x in (-.17, .17)]; m.box(.44, .46, .42, 0, s[1] - .64, s[2], K.PLANK, .95, bev=.02); [m.box(.46, .05, .44, 0, s[1] - y, s[2], K.STEEL, .65, bev=.01) for y in (.62, .26)]; m.ball(.17, 0, s[1] - .2, s[2], 8, 5, K.ROCK, .9, sy=.5, noise=.2); m.box(.2, .2, .012, 0, s[1] - .5, s[2] + .216, K.CLOTH, 1., team=1, bev=0)
            else: m.rod((-.16, s[1], s[2]), (.16, s[1], s[2]), .025, K.BEAM, tn, seg=6); [m.rod((x, s[1], s[2]), (x * 1.9, s[1] - .82 - .06 * (i % 2), s[2] + .1 + .05 * (i % 3)), .009, K.HAY, .9, seg=3) for i, x in enumerate(np.linspace(-.15, .15, 6))]
        e = P(-L); q = (0, .4 + .02, e[2] + math.sqrt(max(.01, sl ** 2 - (e[1] - .42) ** 2)))
        with m.on(SH_L): [m.rod((x * .2, e[1], e[2]), (x, q[1], q[2] - .06), .008, K.HAY, .9, seg=3) for x in (-.07, .07)]; m.ball(.13 if big else .1, 0, q[1] - .03, q[2], 8, 5, K.LEATHER, .8, sy=.45)
        with m.on(FORE_L):
            if c == 'sel': m.ball(.13, 0, q[1] + .08, q[2], 12, 8, K.TURKUAZ, 1.1); m.rod((0, q[1] + .18, q[2]), (0, q[1] + .26, q[2]), .045, K.GOLD, 1., .055, 9); m.ball(.05, 0, q[1] + .29, q[2], 7, 5, K.FLAT, (2., .9, .2), fl=1)
            else: m.ball(.15 if big else .1, 0, q[1] + .06, q[2], 8, 6, K.ROCK, 1.1, noise=.14)
def balista(m):
    with m.on(HIPS):
        for X in (-.12, .12): m.rod((X, .42, .1), (X * .8, .12, -.8), .05, K.BEAM, 1., .04, 6)
        m.rod((-.36, .34, .08), (.36, .34, .08), .04, K.STEEL, .7); m.box(.3, .2, .34, 0, .36, .0, K.BEAM, .95); m.box(.16, .16, .16, 0, .5, 0, K.BEAM, .9); [whl(m, X, .34, .08, .34, TH_R, .08) for X in (-.38, .38)]; m.box(.24, .2, .22, 0, .2, -.45, K.PLANK, 1., bev=.01); [m.rod((x, .3, -.45), (x, .62, -.52), .012, K.BEAM, 1.3, seg=4) for x in (-.07, -.02, .03, .08)]
        with m.on(CHEST):
            m.box(.12, .1, 1.35, 0, .66, -.05, K.BEAM, '8a5230', bev=.015); m.box(.05, .03, 1.3, 0, .76, -.03, K.GOLD, .9, bev=.005)
            for X in (-1, 1):
                m.cyl(.075, .34, X * .2, .55, .42, 10, K.HAIR, '9a8868'); [m.cyl(.095, .045, X * .2, y, .42, 10, K.GOLD, .9) for y in (.53, .86)]; m.rod((X * .2, .72, .42), (X * .66, .72, .22), .035, K.BEAM, .9, .024, 6); m.rod((X * .66, .72, .22), (0, .79, -.3), .007, K.HAY, 1.1, seg=3)
            m.box(.62, .06, .12, 0, .5, .42, K.BEAM, .9); m.box(.62, .06, .12, 0, .9, .42, K.BEAM, .9); m.box(.5, .1, .02, 0, .94, .48, K.CLOTH, 1., team=1, bev=0); m.rod((-.17, .7, -.62), (.17, .7, -.62), .035, K.BEAM, seg=7); [m.rod((x, .58, -.62), (x, .82, -.62), .014, K.BEAM, seg=4) for x in (-.17, .17)]
        with m.on(FORE_L): m.rod((0, .8, -.3), (0, .8, .62), .02, K.BEAM, 1.3, seg=5); m.rod((0, .8, .6), (0, .8, .8), .045, K.STEEL, 1.1, .003, 4); [m.box(.1 if i else .008, .008 if i else .1, .16, 0, .8 if i else .75, -.22, K.CLOTH, 'b03028', bev=0) for i in (0, 1)]
# --- toplar: namlu CHEST'e bağlı, dingil z=.08 y=.34
def tube(m, prof, r, mat, tn, rings=(), y=.48, z=.1, el=.1):
    with m.on(CHEST), m.at(0, y, z, 0, pi / 2 - el): m.lathe([(p * r, q) for p, q in prof], 14, mat, tn); [m.lathe([(p * r, q), (p * r + .014, q + .02), (p * r, q + .04)], 14, K.GOLD if mat == K.GOLD else K.STEEL, tn if np.isscalar(tn) and mat != K.GOLD else 1.05) for p, q in rings]
def cannon(m, kd):
    red = '8a3a28'; bz = (.95, .82, .62)
    with m.on(HIPS):
        if kd == 'sahi':
            k = 1.35
            for X in (-.13 * k, .13 * k): m.rod((X, .44, .12), (X * .9, .12, -.75 * k), .06, K.BEAM, red, .05, 6); m.box(.07, .16, .36, X, .34, .06, K.BEAM, red)
            m.rod((-.34 * k, .34, .08), (.34 * k, .34, .08), .04, K.STEEL, .7); [m.box(.3 * k, .05, .07, 0, y, z, K.BEAM) for y, z in ((.3, -.25), (.2, -.5))]; [whl(m, X, .34, .08, .34, TH_R, .09) for X in (-.36 * k, .36 * k)]
            r = .1 * k; tube(m, [(0, -.567), (.5, -.54), (.35, -.486), (1.15, -.432), (1.2, -.05), (1., 0), (.95, .54), (.85, .837), (1.2, .918), (1.15, 1.), (.62, 1.), (.6, .81)], r, K.GOLD, bz, ((1.16, -.378), (1.16, -.04), (1.0, .405))); [m.ball(.075, .154 * (i - 1), .06, -.98, 7, 6, K.ROCK, .9) for i in range(3)]; m.flag(.2, .3, -.55, 1.1, .4, .26)
        elif kd == 'darbzen': # uzun, ince, hafif
            for X in (-.1, .1): m.rod((X, .44, .14), (X * .5, .1, -.85), .045, K.BEAM, red, .035, 6); m.box(.05, .15, .34, X, .36, .08, K.BEAM, red)
            m.rod((-.34, .36, .08), (.34, .36, .08), .035, K.STEEL, .7); m.box(.2, .05, .06, 0, .26, -.35, K.BEAM, red); [whl(m, X, .36, .08, .36, TH_R, .07, 10, .95) for X in (-.33, .33)]; tube(m, [(0, -.42), (.5, -.4), (.35, -.36), (1.2, -.32), (1.2, -.04), (1., .02), (.85, .8), (1.15, .86), (1.1, .92), (.6, .92), (.55, .78)], .072, K.GOLD, bz, ((1.2, -.28), (1.05, .06), (.95, .4)), .5); m.box(.2, .16, .16, 0, .2, -.6, K.PLANK, 1., bev=.01); m.flag(.09, .28, -.5, .8, .3, .2, r=.012)
        elif kd == 'havan': # kısa, geniş ağızlı, dik
            m.box(.44, .2, .9, 0, .2, -.02, K.BEAM, red, bev=.03); [m.box(.1, .26, .5, X, .36, .04, K.BEAM, red, bev=.02) for X in (-.2, .2)]; [m.box(.48, .05, .08, 0, .22, z, K.STEEL, .7) for z in (-.38, .36)]; [whl(m, X, .34, .08, .34, TH_R, .09) for X in (-.36, .36)]; m.rod((-.3, .48, .1), (.3, .48, .1), .045, K.STEEL, .7)
            tube(m, [(0, -.26), (.6, -.24), (.8, -.16), (.85, .0), (1.0, .06), (1.05, .42), (1.25, .46), (1.25, .54), (.78, .54), (.7, .3), (0, .28)], .185, K.GOLD, bz, ((.88, -.12), (1.03, .1), (1.05, .3)), .5, .1, .92); [m.ball(.085, x, .5, z, 7, 6, K.STEEL, .5) for x, z in ((-.08, -.36), (.09, -.34))]; m.ball(.085, 0, .62, -.35, 7, 6, K.STEEL, .5); m.flag(-.2, .4, -.4, .8, .32, .2, r=.012)
        elif kd == 'bombarda': # demir çemberli kısa top
            m.box(.36, .16, 1.1, 0, .26, -.1, K.BEAM, .85, bev=.03); [m.box(.1, .16, .8, X, .4, -.02, K.BEAM, .9, bev=.02) for X in (-.16, .16)]; [m.box(.4, .19, .05, 0, .25, z, K.STEEL, .65) for z in (-.5, .3)]; m.rod((-.36, .34, .08), (.36, .34, .08), .045, K.STEEL, .7); [whl(m, X, .34, .08, .34, TH_R, .1, solid=True) for X in (-.36, .36)]
            tube(m, [(0, -.46), (.7, -.45), (.75, -.1), (.8, -.06), (1.1, -.02), (1.1, .5), (1.2, .52), (1.2, .58), (.8, .58), (.75, .4), (0, .38)], .165, K.STEEL, .5, [(.76, -.38), (.76, -.26)] + [(1.1, y) for y in (.02, .12, .22, .32, .42)], .58, .1, .06); [m.ball(.11, .28 * (i - .5), .1, -.86, 7, 6, K.ROCK, 1.) for i in (0, 1)]; m.flag(.16, .5, -.5, .8, .34, .22, r=.012)
        elif kd == 'huoche': # ateş okları arabası: petek gözlü kasa
            lk = 'a8301c'; 
            for X in (-.16, .16): m.rod((X, .42, .2), (X * 1.1, .3, -.95), .035, K.BEAM, lk, .028, 6)
            m.rod((-.36, .36, .08), (.36, .36, .08), .035, K.STEEL, .7); m.box(.4, .06, .5, 0, .4, .06, K.BEAM, lk, bev=.01); [whl(m, X, .36, .08, .36, TH_R, .07, 10, .95) for X in (-.36, .36)]; m.rod((-.17, .3, -.6), (.17, .3, -.6), .02, K.BEAM, lk); [m.rod((X, .33, -.62), (X, .02, -.7), .022, K.BEAM, lk, seg=5) for X in (-.15, .15)]
            with m.on(CHEST), m.at(0, .64, .1, 0, -.3):
                m.box(.62, .44, .46, 0, -.2, 0, K.LAKE, 1., bev=.012); m.box(.66, .035, .5, 0, .23, 0, K.GOLD, 1., bev=.006); m.box(.66, .035, .5, 0, -.225, 0, K.GOLD, 1., bev=.006); m.box(.57, .39, .012, 0, -.175, .232, K.FLAT, '2a1410', bev=0)
                for r in range(5):
                    for q in range(8 - r % 2): X = (q - (7 - r % 2) / 2) * .069; Y = -.13 + r * .075; m.rod((X, Y, .225), (X, Y, .25), .031, K.GOLD, .8, seg=7); m.rod((X, Y, .2), (X, Y, .4), .008, K.BEAM, 1.2, seg=4, cap=False); m.rod((X, Y, .4), (X, Y, .47), .016, K.STEEL, 1.1, .002, 4); m.rod((X, Y, .27), (X, Y, .33), .016, K.CLOTH, 'c8281c', seg=5) if (q + r) % 2 else None
                [m.rod((X * .325, -.2, .24), (X * .325, .23, .24), .018, K.GOLD, 1.05, seg=6) for X in (-1, 1)]
            [m.flag(X * .3, .55, -.2, .95, .34, .4) for X in (-1, 1)] if m.q > .6 else m.flag(.3, .55, -.2, .95, .34, .4)
        elif kd == 'hongyi': # Kızıl Barbar topu: uzun demir namlu, aslan ağızlı
            lk = 'a8301c'; k = 1.12
            for X in (-.12 * k, .12 * k): m.rod((X, .46, .14), (X * .85, .12, -.9), .055, K.BEAM, lk, .045, 6); m.box(.07, .17, .42, X, .37, .08, K.BEAM, lk, bev=.012); m.box(.075, .03, .44, X, .53, .08, K.GOLD, 1., bev=.004)
            m.rod((-.38, .4, .08), (.38, .4, .08), .042, K.STEEL, .7); [m.box(.26, .05, .07, 0, y, z, K.BEAM, lk) for y, z in ((.32, -.28), (.2, -.62))]; [whl(m, X, .4, .08, .4, TH_R, .09, 10, .95) for X in (-.38, .38)]
            tube(m, [(0, -.5), (.45, -.48), (.35, -.43), (1.2, -.38), (1.2, -.02), (1.02, .04), (.88, .8), (.95, .88), (1.3, .96), (1.35, 1.06), (1.1, 1.12), (.62, 1.12), (.58, .95)], .098, K.STEEL, .5, ((1.2, -.32), (1.18, -.08), (1.02, .16), (.95, .46), (.89, .72)), .54, .1, .1)
            with m.on(CHEST), m.at(0, .54, .1, 0, pi / 2 - .1): [m.ball(.034, X * .075, 1.0, -.1, 7, 5, K.GOLD, 1.1) for X in (-1, 1)]; m.lathe([(.128, .95), (.145, .99), (.128, 1.03)], 14, K.GOLD, 1.05); [m.rod((X * .05, .3, -.1), (X * .05, .42, -.1), .014, K.GOLD, 1., seg=6) for X in (-1, 1)]; m.box(.1, .3, .02, 0, .05, -.122, K.GOLD, 1.05, bev=.006)
            [m.ball(.07, .15 * (i - 1), .07, -.98, 7, 6, K.STEEL, .5) for i in range(3)]; m.flag(.18, .32, -.6, 1.15, .32, .5)
        elif kd == 'zamzama': # Babür'ün dev tunç topu
            wd = '9a5a30'; k = 1.3; bz2 = (1.02, .84, .52)
            for X in (-.15 * k, .15 * k): m.box(.09, .3, .7, X, .28, .02, K.BEAM, wd, bev=.02); m.rod((X, .4, -.2), (X * .8, .12, -1.0), .065, K.BEAM, wd, .05, 6); m.box(.095, .035, .72, X, .56, .02, K.GOLD, 1., bev=.004); [m.ball(.024, X * 1.24, .42, z, 7, 5, K.GOLD, 1.1) for z in (-.22, 0, .22)]
            m.rod((-.48, .4, .08), (.48, .4, .08), .05, K.STEEL, .7); [m.box(.36, .06, .08, 0, y, z, K.BEAM, wd) for y, z in ((.3, -.36), (.18, -.72))]; [whl(m, X, .4, .08, .4, TH_R, .12, 12, 1.) for X in (-.47, .47)]
            tube(m, [(0, -.62), (.4, -.6), (.32, -.54), (1.15, -.48), (1.2, -.05), (1.02, .02), (.94, .62), (.86, .98), (1.05, 1.08), (1.28, 1.16), (1.2, 1.24), (.66, 1.24), (.62, 1.0)], .142, K.GOLD, bz2, ((1.17, -.42), (1.19, -.1), (1.02, .14), (.98, .44), (.9, .78)), .62, .1, .09)
            with m.on(CHEST), m.at(0, .62, .1, 0, pi / 2 - .09): m.lathe([(.139, .18), (.137, .42)], 16, K.RUMI, (1.5, 1.2, .62)); [m.rod((X * .06, .1, -.14), (X * .06, .26, -.17), .018, K.GOLD, 1.1, seg=6) for X in (-1, 1)]; [m.rod((X * .06, .26, -.17), (X * .06, .34, -.14), .018, K.GOLD, 1.1, seg=6) for X in (-1, 1)]
            [m.ball(.09, .19 * (i - 1), .09, -1.12, 8, 6, K.ROCK, 1.) for i in range(3)]; m.flag(.24, .36, -.72, 1.3, .5, .3)
        elif kd == 'frenk': # arkadan dolan Frenk topu
            lk = '7a1f1a'
            for X in (-.11, .11): m.rod((X, .44, .12), (X * .7, .12, -.75), .05, K.BEAM, lk, .04, 6); m.box(.06, .16, .4, X, .36, .06, K.BEAM, lk)
            m.rod((-.34, .34, .08), (.34, .34, .08), .04, K.STEEL, .7); m.box(.26, .05, .07, 0, .28, -.3, K.BEAM, lk); [whl(m, X, .34, .08, .34, TH_R, .07, 8, .8) for X in (-.34, .34)]
            tube(m, [(.95, -.12), (1.15, -.1), (1.1, .0), (.95, .06), (.85, .62), (1.1, .68), (1.05, .74), (.6, .74), (.55, .6)], .095, K.GOLD, (.62, .72, .6), ((1.1, -.06), (.95, .2), (.9, .42)))
            with m.on(CHEST): [m.box(.03, .14, .4, X * .1, .42, -.22, K.GOLD, .75, bev=.008) for X in (-1, 1)]; m.box(.2, .03, .4, 0, .4, -.22, K.GOLD, .75, bev=.005); m.rod((0, .51, -.36), (0, .51, -.04), .068, K.STEEL, .6, .06, 9); m.box(.04, .1, .03, 0, .56, -.22, K.STEEL, .7, bev=.005)
            m.box(.3, .12, .18, 0, .14, -.6, K.PLANK, lk, bev=.01); [m.cyl(.05, .2, x, .2, -.6, 8, K.STEEL, .6) for x in (-.09, .02)]; sash(m, .13, .3, -.42, .95)
def tower(m, c):
    from units import infantry
    v = c == 'vik'; W, D, H = .46, .46, 2.15
    with m.on(HIPS):
        frame4(m, .46, .56, y=.24, r=.24, xw=.56, solid=True)
        for X in (-1, 1):
            for Z in (-1, 1): m.rod((X * W, .3, Z * D), (X * W * .82, H + .42, Z * D * .82), .05, K.BEAM, .95, seg=6)
        w = lambda y: 1 - .18 * (y - .3) / (H + .1)
        for a, (nx, nz) in enumerate(((0, 1), (1, 0), (-1, 0), (0, -1))):
            for i, (y0, y1) in enumerate(((.34, .95), (.95, 1.55), (1.55, H))):
                if nz == -1 and i == 0: continue
                k0, k1 = w(y0) + .02, w(y1) + .02; e = lambda s, y, k: (nx * W * k * 1.03 + (s * W * k if nz else 0), y, nz * D * k * 1.03 + (s * D * k if nx else 0)); mt, tn, tm = ((K.PLANK, .95 - .06 * i, 0) if v else (K.FELT if (i + a) % 2 else K.LEATHER, 1.05, 0)); 
                if nz == 1 and i == 1: mt, tn, tm = K.CLOTH, 1., 1
                m.quad(e(-1, y1, k1), e(1, y1, k1), e(1, y0, k0), e(-1, y0, k0), mt, tint=tn, team=tm, out=(nx, .05, nz)); m.rod(e(-1.03, y1, k1), e(1.03, y1, k1), .03, K.BEAM, .85, seg=5)
        for nx, nz in ((0, 1), (1, 0), (-1, 0)): m.box(.07 if nz else .02, .2, .02 if nz else .07, nx * W * .86, 1.72, nz * D * .86, K.FLAT, '120c08', bev=0)
        m.box(.86, .05, .86, 0, H, 0, K.PLANK, 1.05, bev=0); k = .8
        for nx, nz in ((0, 1), (1, 0), (-1, 0), (0, -1)):
            for s in (-.66, 0, .66): m.box(.24 if nz else .04, .34 if s else .22, .04 if nz else .24, nx * W * .9 + (s * W * .86 if nz else 0), H + .04, nz * D * .9 + (s * D * .86 if nx else 0), K.PLANK, 1. if v else .85, bev=.005)
        if v:
            for z in (-.2, .2): [_sh2(m, X * (W * .93), 1.28, z, X * pi / 2) for X in (-1, 1)]
            _sh2(m, -.2, .72, D + .03, 0); _sh2(m, .2, .72, D + .03, 0)
        else: [m.box(.12, .16, .02, x, 1.18, D * .93, K.GOLD, 1., bev=.004) for x in (0,)]
        [m.rod((-.14, y, -D * 1.0 + .06 * (y > 1)), (.14, y, -D * 1.0 + .06 * (y > 1)), .016, K.BEAM, 1.2, seg=4) for y in np.arange(.4, 2.1, .22)]; m.rod((-.15, .3, -D * 1.04), (-.13, H, -D * .86), .02, K.BEAM, 1.1, seg=4); m.rod((.15, .3, -D * 1.04), (.13, H, -D * .86), .02, K.BEAM, 1.1, seg=4); m.flag(-.36, H, -.36, 1.15, .5, .32, r=.016)
    cl = A.allclips()['shoot'][0]
    for x, z, ry, t in ((-.17, .14, -.25, .5), (.18, -.1, .3, .38)): figure(m, lambda s: infantry(s, c, 'arch', 1), cl[int(t * (len(cl) - 1))], x, H + .05, z, ry, .9)
def _sh2(m, x, y, z, ry):
    with m.at(x, y, z, ry): m.shield(0, 0, 0, .17, team=1, tint=1.1)
def build(m, c, n):
    k = kind(c, n)
    if k == 'ram': ram(m, c)
    elif k == 'kikko': kikko(m)
    elif k == 'katapult': katapult(m)
    elif k in ('tre', 'cekme'): treb(m, k == 'tre', c)
    elif k == 'balista': balista(m)
    elif k == 'kule': tower(m, c)
    else: cannon(m, k)
    crew(m, CLIP[k]) if k != 'kikko' else None
