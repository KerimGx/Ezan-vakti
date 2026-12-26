"""İnsan başı: kaynaşmış yüzey olarak kafatası, çene, burun, dudak, kulak; saç, sakal, bıyık ve başlıklar.
Baş birimi: merkez iki göz arası hizası, yarıçap ~.11; HS ile gerçek boya küçülür (boy ~6,7 baş)."""
from kit import *
import sculpt as C
from sculpt import ell, cone, chain, U, mir, both, cut, grow, st, mixc
from anim import HEAD, CHEST
HY = 1.124; HS = (.70, .80, .79)
def seat(m, z=.006): return m.at(0, HY, z, sc=HS)
def _skull(fem):
    j = .9 if fem else 1.; f = U(.03, ell((0, .036, -.02), (.103, .088, .107)), ell((0, -.03, .022), (.083 * (.96 if fem else 1), .095, .078)), ell((0, -.08, .036), (.062 * j, .04, .058)))
    f = U(.018, f, ell((0, -.101, .068), (.03 * j, .02, .024)), mir(ell((.055, -.02, .062), (.03, .022, .032))))
    if not fem: f = U(.014, f, mir(ell((.034, .026, .088), (.034, .011, .017))))
    f = cut(f, mir(ell((.037, .001, .113), (.024, .0135, .02))), .012)
    f = U(.01, f, cone((0, .014, .096), (0, -.026, .1155), .0095, .0135 if fem else .0155), mir(ell((.013, -.032, .104), (.0115, .0095, .013))))
    f = U(.006, f, ell((0, -.0605, .0985), (.024, .0065, .0095)), ell((0, -.0735, .0965), (.02, .0075, .0105)))
    return U(.008, f, mir(ell((.106, -.008, -.01), (.011, .032, .021), rz=-.18, ry=.35)))
NECKS = cone((0, -.09, -.012), (0, -.2, -.02), .062, .064)
def _front(f, x, y):
    z = np.linspace(.15, .02, 131); d = f(np.stack([np.full(131, x), np.full(131, y), z], 1)); i = np.argmax(d < 0); return float(z[i])
_F = {}
def skull(fem): return _F.setdefault(fem, _skull(fem))
def head(m, skin, fem=False, brow=None, stubble=0., eyes=True, lips=True):
    """yüz: ten renginde yanak, dudak, göz çukuru tonları"""
    f = skull(fem); q = m.q; g = C.mesh(('head', fem, q), f, (-.14, -.15, -.15), (.14, .15, .15), .0088 if q > .6 else .014, int(700 if q > .6 else 170)); s = col(skin); hr = col(brow if brow is not None else '3a2a20')
    def tint(P, N):
        x, y, z = P.T; ax = np.abs(x); c = np.tile(s, (len(P), 1)); c = mixc(c, s * (1.04, .84, .8), .55 * st(.05, .02, np.hypot(ax - .056, y + .03)) * (z > .03)); c = mixc(c, s * (1.03, .82, .78), .5 * st(.03, .012, np.hypot(ax, y + .028)) * (z > .09)); c = mixc(c, s * (.98, .62, .6) if fem else s * (.92, .68, .64), .85 * st(.0135, .008, np.abs(y + .067)) * st(.03, .018, ax) * (z > .085) * lips); c = mixc(c, s * (.82, .72, .7), .6 * st(.019, .008, np.hypot((ax - .037) * .8, (y - .003) * 1.3)) * (z > .06))
        if stubble: c = mixc(c, s * .55 + hr * .3, stubble * st(-.035, -.055, y) * (z > -.02))
        return c * (1 - .1 * st(-.09, -.12, y))[:, None]
    C.put(m, g, K.SKIN, tint, (HEAD, HEAD, 1.), uvk=.6)
    if q > .6 and eyes:
        for X in (-1, 1): z = _front(f, .037, .001); eye(m, X, .037, .0005, z + .0035, skin, fem)
        [m.loft([(X * .015, .0235, _front(f, .015, .0235) + .001, .003, .004), (X * .032, .029, _front(f, .032, .029) + .0015, .0045 if not fem else .003, .005), (X * .056, .0235, _front(f, .056, .0235) + .001, .002, .003)], 6, K.HAIR, hr * .8) for X in (-1, 1)]
def eye(m, X, x, y, z, skin, fem=False):
    """göz: yüze gömülü yassı badem, koyu bebek, üstte kapak çizgisi (dışarı taşmaz)"""
    with m.at(X * x, y, z, X * .3): m.ball(.0165, 0, 0, 0, 9, 5, K.FLAT, 'dcd2c4', sy=.52, sz=.3); m.ball(.0082, -X * .001, .0002, .0034, 7, 5, K.FLAT, '2a1810', sy=.96, sz=.28); m.ball(.0178, 0, .0082, -.0002, 8, 5, K.SKIN if not fem else K.FLAT, col(skin) * .72 if not fem else '2a1a14', sy=.26 if not fem else .16, sz=.36)
def _hairline(P, part=0.): return -((P[:, 1] - .064 - part * np.clip(1 - (P[:, 0] / .05) ** 2, 0, 1)) * .68 - (P[:, 2] - .088) * .735)
def hair(m, tint, style='short', fem=False):
    q = m.q; base = both(grow(U(.02, ell((0, .036, -.02), (.103, .09, .109)), ell((0, -.03, -.03), (.088, .08, .07))), .0115), lambda P: np.maximum(_hairline(P, .022 if fem else .0), -.088 - P[:, 1]), .01); f = [base]; n = 260
    if style == 'long': f += [mir(chain([(.088, .03, -.01, .034), (.1, -.06, -.025, .034), (.096, -.17, -.02, .026), (.088, -.25, -.005, .01)], .02)), chain([(0, .0, -.085, .06), (0, -.12, -.095, .066), (0, -.23, -.09, .05), (0, -.3, -.085, .02)], .03, .62)]; n = 420
    if style == 'bun': f += [ell((0, .075, -.12), (.046, .044, .042)), mir(ell((.085, -.01, -.01), (.03, .05, .04)))]; n = 340
    if style == 'braid': f += [mir(chain([(.092, .0, -.015, .026)] + [(.1 + .002 * i, -.05 - i * .034, -.012 + .004 * i, .021 - .001 * i + .004 * (i % 2)) for i in range(7)], .004))]; n = 460
    if style == 'top': f += [chain([(0, .1, -.05, .02), (0, .155, -.03, .024), (0, .15, .02, .014)], .01)]
    g = C.mesh(('hair', style, fem, q), U(.014, *f), (-.17, -.34, -.18), (.17, .2, .15), .0105 if q > .6 else .016, int(n if q > .6 else n * .32)); t = col(tint); C.put(m, g, K.HAIR, lambda P, N: t * (1.22 + .22 * np.sin(P[:, 0] * 90 + P[:, 2] * 60))[:, None], (HEAD, HEAD, 1.), uvk=.8)
def beard(m, tint, L):
    """L: .6 kısa, 1 orta, 1.4 uzun"""
    q = m.q; e = max(0, L - .75); lo = grow(U(.025, ell((0, -.05, .02), (.086, .075, .076)), ell((0, -.08, .036), (.064, .042, .06))), .009 + .006 * L); reg = lambda P: np.maximum(P[:, 1] + .034 + .5 * np.clip(P[:, 2] - .03, 0, 1) - .55 * np.clip(np.abs(P[:, 0]) - .03, 0, 1), -.03 - P[:, 2])
    b = cut(both(lo, reg, .006), ell((0, -.066, .115), (.021, .0095, .03)), .004); f = U(.02, b, chain([(0, -.1, .066, .034), (0, -.115 - .09 * e, .074, .03), (0, -.125 - .24 * e, .068, .008)], .02)) if e > 0 else b
    g = C.mesh(('beard', round(L, 2), q), f, (-.13, -.34, -.06), (.13, .03, .16), .0095 if q > .6 else .015, int((260 if q > .6 else 80) * (1 + .4 * e))); t = col(tint); C.put(m, g, K.HAIR, lambda P, N: t * (1.2 + .22 * np.sin(P[:, 0] * 110 + P[:, 1] * 20))[:, None], (HEAD, HEAD, 1.), uvk=.8)
def mustache(m, tint, big=False):
    f = mir(chain([(.003, -.047, .112, .0085), (.026, -.05, .105, .0095), (.05, -.062, .088, .0065), (.062, -.074, .074, .002)], .008)) if not big else mir(chain([(.003, -.047, .114, .012), (.034, -.052, .106, .013), (.074, -.05, .086, .01), (.108, -.022, .07, .0035)], .008))
    g = C.mesh(('must', big, m.q), f, (-.14, -.1, .05), (.14, .02, .15), .0055, 150 if m.q > .6 else 40); t = col(tint); C.put(m, g, K.HAIR, t * 1.15, (HEAD, HEAD, 1.), uvk=.8)
def hood(m, key, mat, tint, team=0, off=.016, hole=((0, -.012, .12), (.07, .088, .085)), low=None, extra=None):
    """yüzü açıkta bırakan başlık: başın dışına oturan kabuk; low: omuza inen etek yarıçapı"""
    q = m.q; f = U(.03, grow(U(.03, skull(False), ell((0, .036, -.02), (.106, .09, .109)), ell((0, -.05, .01), (.08, .06, .07))), off), cone((0, -.08, -.015), (0, -.16, -.02), .07, .08))
    if low: f = U(.04, f, cone((0, -.15, -.02), (0, -.21, -.02), .1, low))
    if extra: f = U(.03, f, extra)
    f = cut(f, ell(*hole), .02); g = C.mesh(('hood', key, q), f, (-.32, -.34, -.34), (.32, .22, .19), .0115 if q > .6 else .019, int(760 if q > .6 else 190), keep=lambda c, n: ~((n[:, 1] < -.8) & (c[:, 1] < -.19))); C.put(m, g, mat, tint, (HEAD, CHEST, 1.), team=team); p = m.parts[-1]; y = (p[0][:, 1] - m.T[-1][1, 3]) / HS[1]; p[5][:, 2] = st(-.24, -.12, y)
FIST = {}
def fist(m, X, y, z, b, mat, tint, r=1.):
    """sıkılmış el: avuç, dört parmak boğumu, başparmak"""
    q = m.q; sg = 1 if X > 0 else -1
    if q < .6: m.ball(.04 * r, X, y - .006, z + .004, 6, 4, mat, tint, sy=1.2, bone=(b, b, 1)); return
    f = U(.007, ell((.006, .004, .0), (.022, .036, .038)), ell((.0, .04, -.002), (.022, .02, .024)), *[U(.004, ell((-.004, -.018, .029 - i * .0185), (.027, .02 - .001 * i, .0098)), ell((-.021, -.002, .028 - i * .018), (.01, .02, .0092))) for i in range(4)], chain([(.004, .03, .03, .0115), (-.014, .02, .042, .0105), (-.026, .004, .038, .0085)], .006)); g = C.mesh(('fist',), f, (-.06, -.07, -.07), (.06, .08, .08), .006, 210, sym=False)
    with m.at(X, y, z, sc=(-sg * r, r, r)): C.put(m, g, mat, tint, (b, b, 1.))
# ------------------------------------------------ gövde ve kollar
SX, SY = .17, .93            # omuz eklemi
def _torso(fem, bare):
    if fem: return U(.045, ell((0, .60, -.006), (.128, .1, .094)), ell((0, .705, 0), (.092, .1, .072)), ell((0, .83, -.004), (.118, .125, .086)), mir(ell((.05, .853, .052), (.048, .046, .046))), mir(cone((.02, .985, -.016), (.12, .945, -.008), .028, .03)), mir(cone((.0, .94, -.004), (.13, .935, -.002), .046, .036)))
    return U(.035 if not bare else .02, ell((0, .60, -.004), (.124, .098, .094)), ell((0, .705, .0), (.112, .1, .083)), ell((0, .83, -.006), (.14, .13, .098)), mir(ell((.06, .868, .05), (.066, .046, .046), rz=-.12)), mir(ell((.1, .83, -.035), (.05, .1, .055))), mir(cone((.025, .992, -.02), (.12, .955, -.012), .034, .036)), mir(cone((.0, .945, -.004), (.14, .942, -.002), .054, .046)), *([mir(ell((.026, .72 + i * .045, .078), (.024, .021, .012))) for i in range(3)] if bare else ()))
def _arm(loose, fem):
    k = .86 if fem else 1.; r = lambda v, e=0.: v * k + loose * e; return U(.018, ell((.171, .918, -.001), (r(.05), .062 * (.92 if fem else 1), r(.054))), chain([(.175, .895, 0, r(.0455, .3)), (.183, .79, .0, r(.041, .6)), (.186, .735, -.002, r(.037, .8))], .01), chain([(.187, .715, .0, r(.0385, .8)), (.191, .67, .003, r(.037, 1.)), (.199, .582, .005, r(.027, 1.9))], .01))
def trunk(m, fat, fem, bare, torso, sleeve):
    """gövde ve kollar: omuz başı eklemin çevresinde yuvarlak olduğundan kol nereye dönerse dönsün yırtılmaz"""
    from anim import HIPS, ARM_R, FORE_R, ARM_L, FORE_L; q = m.q; hi = q > .6; loose = .0 if bare or sleeve[0] not in (K.CLOTH, K.RUMI, K.FELT) else .006; T_ = _torso(fem, bare)
    g = C.mesh(('trunk', round(fat, 3), fem, bare, q), mir(lambda P: T_(P / (fat, 1, fat))), (-.26, .46, -.2), (.26, 1.07, .2), .0135 if hi else .02, int((560 if bare else 420) if hi else 130)); C.put(m, g, torso[0], torso[1], lambda P: np.stack([np.full(len(P), CHEST), np.full(len(P), HIPS), st(.62, .745, P[:, 1])], 1), team=torso[2])
    g = C.mesh(('arm', fem, loose, q), _arm(loose, fem), (.1, .53, -.09), (.26, 1., .09), .0105 if hi else .016, 210 if hi else 60, sym=False); P, N, F = g
    for sg, a, b in ((-1, ARM_R, FORE_R), (1, ARM_L, FORE_L)): C.put(m, (P * (sg, 1, 1), N * (sg, 1, 1), F), sleeve[0], sleeve[1], lambda P: np.stack([np.full(len(P), b), np.full(len(P), a), st(.775, .695, P[:, 1])], 1), team=sleeve[2])
def vest(m, fat, fem, mat, tint, team, gap=.05):
    """gövdeyi saran önü açık yelek/kaftan üstü"""
    from anim import HIPS; T_ = _torso(fem, False); g = C.mesh(('vest0', round(fat, 3), fem, m.q), grow(mir(lambda P: T_(P / (fat, 1, fat))), .0125), (-.28, .46, -.2), (.28, 1.08, .2), .0145 if m.q > .6 else .022, int(460 if m.q > .6 else 130)); key = ('vest', round(fat, 3), fem, gap, m.q)
    if key not in C._cache: g = C.clip(g, lambda P: .655 - P[:, 1]); g = C.clip(g, lambda P: np.minimum(gap - .012 + .055 * st(.8, .985, P[:, 1]) - np.abs(P[:, 0]), P[:, 2])); g = C.clip(g, lambda P: 1 - (P[:, 0] / .083) ** 2 - ((P[:, 1] - 1.015) / .06) ** 2); C._cache[key] = C.clip(g, lambda P: np.abs(P[:, 0]) - .152 - .12 * np.clip(.86 - P[:, 1], 0, .1))
    C.put(m, C._cache[key], mat, tint, lambda P: np.stack([np.full(len(P), CHEST), np.full(len(P), HIPS), st(.62, .745, P[:, 1])], 1), team=team)
def pad(m, X, r, mat, tint, team, b, plate=False):
    """omuzluk: omuz başına oturan yassı kabuk"""
    sg = 1 if X > 0 else -1
    with m.on(b), m.at(X + sg * .004, .932, 0, 0, 0, -sg * .32): m.ball(r * .86, 0, 0, 0, 12, 7, mat, tint, sy=.74, sz=1.02, team=team, noise=.12 if mat == K.HAIR else 0, seed=3)
