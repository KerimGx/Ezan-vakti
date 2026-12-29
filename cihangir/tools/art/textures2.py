"""İkinci doku kümesi: saydam yaprak kartları (saydamlık normal dokusunun mavi kanalında) ve yeni medeniyetlerin yüzeyleri."""
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt, gaussian_filter
from textures import tex, noise, vor, ss, rgb, mix, ramp, rnd, bricks, paint, xx, yy, N, warp
def T2(): import textures; return textures.T
Q = 3; B = N * Q
class Card:
    """üst üste binen yaprakları çok örnekli çizip saydamlık ve renk üretir"""
    def __init__(s): s.im = Image.new('RGB', (B, B), (0, 0, 0)); s.al = Image.new('L', (B, B), 0); s.d = ImageDraw.Draw(s.im); s.a = ImageDraw.Draw(s.al)
    def poly(s, P, c, alpha=True):
        q = [(float(x) * B, float(y) * B) for x, y in P]; s.d.polygon(q, fill=tuple(int(np.clip(v, 0, 1) * 255) for v in c)); alpha and s.a.polygon(q, fill=255)
    def line(s, a, b, w, c): 
        a = np.array(a, float); b = np.array(b, float); t = b - a; L = np.hypot(*t) + 1e-9; n = np.array([-t[1], t[0]]) / L * w / 2; s.poly([a - n, a + n, b + n * .6, b - n * .6], c)
    def leaf(s, x, y, a, L, W, c, k=1.6, rib=.8):
        """uca doğru sivrilen yaprak: a yönünde uzanır; bir yarısı aydınlık"""
        t = np.linspace(0, 1, 9); w = W * np.sin(np.pi * t ** .75) ** .8 * (1 - t ** 4 * .2); w[0] = w[-1] = 0; ca, sa = math.cos(a), math.sin(a); f = lambda u, v: (x + ca * u * L - sa * v, y + sa * u * L + ca * v); up = [f(u, v) for u, v in zip(t, w)]; dn = [f(u, -v) for u, v in zip(t, w)]; mid = [f(u, 0) for u in t]; c = np.asarray(c)
        s.poly(up + mid[::-1], c * 1.12); s.poly(dn + mid[::-1], c * .86); rib and s.line(mid[0], mid[-2], L * .045, c * rib)
    def done(s, wrapx=False):
        A0 = np.asarray(s.al, np.float32) / 255; g1 = np.linspace(0, 1, B); ed = np.minimum(g1, 1 - g1) > .006; mk = (ed[:, None] if wrapx else ed[:, None] * ed[None, :]); s.al = Image.fromarray((A0 * mk * 255).astype(np.uint8)); a = np.asarray(s.al.resize((N, N), Image.BOX), np.float32) / 255; im = np.asarray(s.im, np.float32) / 255; A = np.asarray(s.al, np.float32) / 255; g = im * A[..., None]; g = g.reshape(N, Q, N, Q, 3).sum((1, 3)); w = A.reshape(N, Q, N, Q).sum((1, 3)); c = g / np.maximum(w, 1e-3)[..., None]; hole = w < Q * Q * .3; i = distance_transform_edt(hole, return_distances=False, return_indices=True); c = c[i[0], i[1]]; m = np.stack([gaussian_filter(c[..., k], 9) for k in range(3)], -1); d = np.clip(distance_transform_edt(hole) / 40, 0, 1)[..., None]; c = c * (1 - d) + m * d
        return np.clip(c, 0, 1), a
def cluster(seed, n, L, asp, cols, R=.44, twig='5a4630', out=.7, dark=.5, k=1., tw=26, lob=.1):
    """yapraklı dal ucu: ortadan dağılan ince dallar üstünde iki yana dizili küçük yapraklar; içi sık, kenarı yaprak yaprak"""
    c = Card(); g = np.random.default_rng(seed); pal = [rgb(q) for q in cols]; P = []; W = np.linspace(0, 6.283, 64, endpoint=False); w = 1 + sum(lob / (i + 1) * np.sin(W * (3 + 2 * i) + g.random() * 6.283) for i in range(3)); edge = lambda a: R * np.interp(a % 6.283, W, w, period=6.283); kf = g.normal(size=tw) * R * .3
    for i in range(tw):                                                     # dallar: dıştakiler önce çizilir, ortadakiler üste gelir
        a = i * 2.39996 + g.random() * .5; r0 = R * (.0 if i < tw * .6 else g.uniform(.2, .5)); a1 = a + g.normal() * .35; E = edge(a1) * (g.uniform(.8, 1.) if i < tw * .6 else g.uniform(.45, .8)); A = np.array((.5 + math.cos(a) * r0, .5 + math.sin(a) * r0)); Z = np.array((.5 + math.cos(a1) * E, .5 + math.sin(a1) * E)); i < tw * .6 and c.line(A, Z, .009, rgb(twig) * .8); m = n // tw
        for j in range(m):
            t = (j + .6) / m; q = A + (Z - A) * t + g.normal(size=2) * .008; d = math.atan2(*(Z - A)[::-1]); sg = 1 if j % 2 else -1; P.append((np.hypot(*(q - .5)) + kf[i], q, d + sg * g.uniform(.45, 1.15) * out * 1.3 if j < m - 1 else d, g.uniform(*L) * (1.1 - .25 * t)))
    for i in range(n // 4): r = R * .75 * g.random() ** .5; a = g.random() * 6.283; P.append((r, np.array((.5 + math.cos(a) * r, .5 + math.sin(a) * r)), a + g.normal() * .9, g.uniform(*L)))
    P.sort(key=lambda p: -p[0] + g.normal() * R * .22)
    for i, (r, p, b, l) in enumerate(P):
        z = i / len(P); q = pal[g.integers(len(pal))] * (dark + (1.14 - dark) * z + g.normal() * .06) * (1 - .16 * (p[1] - .5) * 2); c.leaf(p[0] - math.cos(b) * l * .2, p[1] - math.sin(b) * l * .2, b, l, l * asp, q)
    return c.done()
@tex
def LEAFC(): a, al = cluster(700, 620, (.062, .092), .34, ['5c7836', '6d8a3e', '4c6930', '7f984a', '648038'], R=.43, dark=.3); return a, al * 0, al, .1
@tex
def BIRCHC(): a, al = cluster(705, 800, (.046, .07), .36, ['7c9447', '8fa552', '668039', 'a2b05e'], R=.43, dark=.32, tw=30, lob=.13); return a, al * 0, al, .1
@tex
def PINEC():
    # iğne yapraklı dal uçları: sürgün boyunca öne yatık iğneler, ortası sık
    c = Card(); g = np.random.default_rng(710); C = sorted([(.42 * ((i + .5) / 46) ** .55 * g.uniform(.86, 1.06), i * 2.39996) for i in range(46)], reverse=True); [c.line((.5, .5), (.5 + math.cos(a) * r, .5 + math.sin(a) * r), .011, rgb('5a4432')) for r, a in C[:20]]
    for j, (r, a) in enumerate(C):
        z0 = np.clip(j / len(C) + g.normal() * .3, 0, 1.1); x, y = .5 + math.cos(a) * r, .5 + math.sin(a) * r; d = a + g.normal() * .3; sL = .13
        for i in range(84):
            t = i / 84; s_ = (t - .75) * sL; px, py = x + math.cos(d) * s_, y + math.sin(d) * s_; b = d + g.choice((-1, 1)) * g.uniform(.15, 1.15) * (1.1 - .35 * t); L = g.uniform(.045, .075); q = mix(rgb('2c4026'), rgb('86984f'), np.float32(np.clip(z0 * .6 + t * .34 + g.normal() * .1 - .06, 0, 1)).reshape(1, 1))[0, 0]; ex, ey = px + math.cos(b) * L, py + math.sin(b) * L; m = np.hypot(ex - .5, ey - .5); m < .492 and c.line((px, py), (ex, ey), .0075, q)
    a, al = c.done(); return a, al * 0, al, .1
@tex
def FIRC():
    # ladin dalı: kök üstte (v=0), uç altta; ana dal boyunca karşılıklı yan dallar, onların üstünde sık kısa iğneler
    c = Card(); g = np.random.default_rng(715)
    for lay in (0, 1):
        for i in range(17):
            v = .015 + (i + .5 * lay) / 17 * .9; W = .45 * (1 - v ** 1.35) * (.5 + .5 * min(1, v * 6)) + .03
            for sg in (-1, 1):
                ex, ey = .5 + sg * W * g.uniform(.84, 1.06), min(.985, v + W * .55 + g.normal() * .012); c.line((.5, v), (ex, ey), .008, rgb('4c4034')); m = int(30 * W / .42) + 5
                for k in range(m):
                    t = (k + g.random()) / m; px, py = .5 + (ex - .5) * t, v + (ey - v) * t; base = math.atan2(ey - v, ex - .5)
                    for s2 in (-1, 1): a = base + s2 * g.uniform(.4, .95); L = g.uniform(.026, .042) * (1.15 - .4 * t); q = rgb('2f4630') * (.62 + .38 * lay) + rgb('86996a') * (.06 + .6 * t ** 1.4 * (.35 + .65 * lay)) * g.uniform(.6, 1.2); c.line((px, py), (px + math.cos(a) * L, min(.993, py + math.sin(a) * L)), .0072, q)
    c.line((.5, 0), (.5, .95), .01, rgb('54412e')); a, al = c.done(); return a, al * 0, al, .1
@tex
def PALMC():
    c = Card(); g = np.random.default_rng(720)
    for i in range(34):
        v = .02 + i / 34 * .93
        for sg in (-1, 1):
            W = .46 * math.sin(math.pi * min(.985, v * .88 + .12)) ** .6; a = math.pi / 2 - sg * (1.15 - .75 * v) + g.normal() * .05; L = W * g.uniform(.82, 1.04) / max(.35, abs(math.cos(a))) ; L = min(L, .46, (1 - v) * 1.1 + .03); q = mix(rgb('566a36'), rgb('90a056'), np.float32(g.random()).reshape(1, 1))[0, 0] * (.98 if sg > 0 else .8); c.leaf(.5, v, a, L, .0098, q, rib=1.2)
    c.line((.5, 0), (.5, .97), .02, rgb('a39a62')); a, al = c.done(); return a, al * 0, al, .1
@tex
def BLOSSOMC():
    # çiçekli dal ucu: küçük beş taç yapraklı çiçekler, aralarında birkaç taze yaprak
    c = Card(); g = np.random.default_rng(725); [c.line((.5, .5), (.5 + math.cos(a) * .4, .5 + math.sin(a) * .4), .009, rgb('4a3630')) for a in np.arange(13) * .483]; ed = lambda a: 1 + .1 * math.sin(a * 5) + .06 * math.sin(a * 9 + 2); P = sorted([(.445 * g.random() ** .5, g.random() * 6.283) for _ in range(1250)], key=lambda p: -p[0] + g.normal() * .08); pal = [rgb(q) for q in ('f7d5de', 'f2b9ca', 'fbe9ec', 'eaa0b8', 'fff6f8', 'f6cbd8')]
    for i, (r, a) in enumerate(P):
        z = i / len(P); r *= ed(a) * .93; x, y = .5 + math.cos(a) * r, .5 + math.sin(a) * r; R = g.uniform(.015, .023); t = g.random() * 6.283; q = pal[g.integers(6)] * (.62 + .42 * z ** .8)
        if i % 41 == 0: c.leaf(x, y, a + g.normal(), .05, .014, rgb('8a9a52') * (.7 + .3 * z)); continue
        for k in range(5): c.leaf(x, y, t + k * 1.2566, R, R * .46, q, rib=0)
        c.poly([(x + math.cos(u) * R * .22, y + math.sin(u) * R * .22) for u in np.linspace(0, 5.2, 6)], rgb('d2587a') * (.7 + .3 * z))
    a, al = c.done(); return a, al * 0, al, .1
@tex
def BAMBOOC(): a, al = cluster(730, 460, (.085, .135), .12, ['7ea43a', '94b84a', '688f34', 'a9c65c'], R=.4, out=.8, twig='8a9a48', dark=.45, tw=24, lob=.16); return a, al * 0, al, .1
@tex
def WHEATC():
    # sıra hâlinde başaklar; x yönünde döşenir
    c = Card(); g = np.random.default_rng(735)
    for i in range(96):
        z = i / 96; x = g.random(); H = g.uniform(.66, .95); b = g.normal() * .05; base = mix(rgb('8a7a2e'), rgb('e2bd5c'), np.float32(z).reshape(1, 1))[0, 0] * g.uniform(.85, 1.1)
        for ox in (-1, 0, 1):
            X = x + ox; 
            if X < -.15 or X > 1.15: continue
            p = [(X + b * t * t, 1 - H * .8 * t) for t in np.linspace(0, 1, 5)]; [c.line(u, v, .0085, base * (.42 + .55 * k / 4)) for k, (u, v) in enumerate(zip(p, p[1:]))]; tx, ty = p[-1]; d = math.atan2(-1, b * 2.2)
            i % 2 == 0 and c.leaf(p[1][0], p[1][1], -math.pi / 2 + (1 if i % 4 else -1) * .75, .2, .008, base * .8, rib=0)
            for k in range(9):
                for sg in (-1, 1): u = k / 9 * H * .2; ax, ay = tx + math.cos(d) * u, ty + math.sin(d) * u; c.leaf(ax, ay, d + sg * .5, .034, .009, base * (1.02 + .1 * sg), rib=0); c.line((ax, ay), (ax + math.cos(d + sg * .3) * .075, ay + math.sin(d + sg * .3) * .075), .0025, base * 1.1)
    a, al = c.done(True); return a, al * 0, al, .1

# ---- yeni medeniyet yüzeyleri ----
def star8(u, v, r):
    a = np.maximum(np.abs(u), np.abs(v)) - r; b = (np.abs(u) + np.abs(v)) * .70711 - r; return np.minimum(a, b)
@tex
def TURKUAZ():
    # Selçuklu: firuze ve kobalt yıldız-haç çini, arada beyaz-siyah şerit
    q = 4; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; d = star8(u, v, .3); n = noise(801, 2., 1, 60); ids = (np.floor(xx * q) + np.floor(yy * q) * q).astype(int); a = ramp(rnd(ids, 4) * .5 + n * .5, '118a92', '1ba6a8', '3fc2bd'); cr = ramp(n, '16306e', '23479a', '3560b4'); a = mix(a, cr, ss(0, .006, d))
    a = mix(a, rgb('eef0e6'), ss(.022, .012, np.abs(d))); a = mix(a, rgb('12161e'), ss(.007, .003, np.abs(d))); r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); fl = r - .13 * (1 + .3 * np.cos(8 * t)); a = mix(a, rgb('f0ece0'), ss(.012, 0, np.abs(fl) - .012)); a = mix(a, rgb('0f1c40'), ss(.01, 0, r - .07)); a = mix(a, rgb('e8c25a'), ss(.008, 0, r - .035))
    u2 = np.abs(u) - .5; v2 = np.abs(v) - .5; r2 = np.sqrt(u2 ** 2 + v2 ** 2); a = mix(a, rgb('3fc2bd'), ss(.01, 0, r2 - .09)); a = mix(a, rgb('f0ece0'), ss(.008, 0, r2 - .045)); g = np.minimum(np.minimum((xx * 8) % 1, 1 - (xx * 8) % 1), np.minimum((yy * 8) % 1, 1 - (yy * 8) % 1)); b = ss(0, .02, g); a = mix(a * .6, a, b); return np.clip(a, 0, 1), b * .4 + ss(.022, .0, np.abs(d)) * .25 + n * .08, .18, 1.2
@tex
def TASOYMA():
    # taş oyma: birbirine geçen geometrik geçme, bordür ve rumi dolgu
    q = 3; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; n = noise(811, 1.4); m = noise(812, 2.2, 1, 30); d = star8(u, v, .33); d2 = star8(u, v, .2); bnd = np.maximum(ss(.035, .022, np.abs(d)), ss(.026, .016, np.abs(d2))); dg = np.minimum(np.abs(u - v), np.abs(u + v)) * .70711; bnd = np.maximum(bnd, ss(.03, .018, dg) * (d > .0)); r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); ro = ss(.02, .004, r - .1 * (1 + .35 * np.cos(8 * t))); u2 = np.abs(u) - .5; v2 = np.abs(v) - .5; r2 = np.sqrt(u2 ** 2 + v2 ** 2); ro = np.maximum(ro, ss(.02, .004, np.abs(r2 - .1) - .015)); h = np.clip(bnd + ro * .8, 0, 1) * .8 + n * .12
    a = mix(rgb('86785f'), rgb('d9c8a2'), np.clip(h * 1.1, 0, 1)) * (.86 + .2 * n + .1 * (m - .5))[..., None]; return paint(np.clip(a, 0, 1), h, .5), h, .88, 4.2
@tex
def SIRLI():
    # Çin sırlı oluklu kiremit: açık renk, tepe rengi köşe boyasından gelir
    cols, rows = 8, 7; r = np.floor(yy * rows).astype(int) % rows; fv = yy * rows % 1; u = xx * cols; c = np.floor(u).astype(int) % cols; fu = u % 1; ids = r * cols + c; roll = np.where(fu < .42, np.sqrt(np.clip(1 - ((fu - .21) / .21) ** 2, 0, 1)), 0); pan = np.where(fu >= .42, .2 * ((fu - .71) / .29) ** 2, 0); n = noise(821, 1.6); m = noise(822, 2.2, 1, 16); h = roll * .85 + pan + fv * .2 + n * .04; sh = ss(0, .1, fv) * np.where(fu < .42, .72 + .28 * roll, .75 * ss(0, .1, fu - .42) * ss(0, .1, 1 - fu + .02))
    a = ramp(rnd(ids, 3) * .55 + m * .45, 'c9c2b2', 'e6e0d2', 'fbf6ea') * (.9 + .16 * n)[..., None]; a = mix(a * .3, a, sh); return paint(a, h, .3), h, .22, 4.
@tex
def LAKE():
    # kırmızı lakeli kafes: üstte altın desenli ızgara, altta oymalı pano
    q = 3; f = (yy) % 1; u = (xx * q) % 1; e = np.minimum(u, 1 - u); n = noise(831, 1.6); top = f < .66; lu = (xx * q * 5) % 1; lv = (yy * 15 / 1.) % 1; di = np.minimum(np.abs((xx * q * 5 + yy * 15) % 1 - .5), np.abs((xx * q * 5 - yy * 15) % 1 - .5)); lat = ss(.13, .07, di); fr = np.maximum(ss(.075, .06, e), np.maximum(ss(.028, .02, np.abs(f - .66)), ss(.028, .02, np.minimum(f, 1 - f)))); red = ramp(n, '7e1a14', 'a02a1e', 'b8382a'); a = np.where(top[..., None], mix(rgb('f0dfb4') * (.8 + .2 * n)[..., None], red * 1.02, lat), red * .92); pv = (f - .83) / .13; pu = (u - .5) / .4; pr = np.maximum(np.abs(pu), np.abs(pv)); r = np.sqrt((pu * 1.3) ** 2 + (pv) ** 2); t = np.arctan2(pv, pu); orn = ss(.07, .02, np.abs(r - .55 - .12 * np.cos(6 * t))) + ss(.1, .04, np.abs(pr - .9)); a = np.where(top[..., None], a, mix(a, rgb('dcab48'), np.clip(orn, 0, 1) * .9)); a = mix(a, red * 1.1, fr); gl = ss(.012, .004, np.abs(e - .075)) * .8; a = mix(a, rgb('dcab48'), gl); h = np.where(top, lat * .5, .3 + orn * .25) * (1 - fr) + fr * .9; void = lu + lv; return np.clip(a, 0, 1), h, .42, 2.6
@tex
def BOYALI():
    # boyalı kiriş ve dougong kuşağı: mavi-yeşil zemin, beyaz-altın kontur
    q = 4; X = xx * q; i = np.floor(X).astype(int); u = X % 1 - .5; v = (yy * 2) % 1 - .5; n = noise(841, 1.8); par = ((i + np.floor(yy * 2).astype(int)) % 2)[..., None]; base = np.where(par == 0, rgb('1f5f9a'), rgb('1f7f63')) * (.85 + .25 * n)[..., None]; r = np.sqrt(u * u + (v * 1.15) ** 2); t = np.arctan2(v, u); pet = np.abs(r - .27 - .05 * np.cos(8 * t)); a = mix(base, rgb('f4efe0'), ss(.03, .016, pet)); a = mix(a, rgb('b8352a'), ss(.02, 0, r - .2)); a = mix(a, rgb('e0b24a'), ss(.018, .008, np.abs(r - .2))); a = mix(a, rgb('f2d27a'), ss(.012, 0, r - .08)); e = np.minimum(u + .5, .5 - u); a = mix(a, rgb('e0b24a'), ss(.035, .02, e)); b = np.minimum(v + .5, .5 - v); a = mix(a, rgb('e0b24a'), ss(.05, .03, b)); a = mix(a, rgb('8e2018'), ss(.022, .01, b)); return np.clip(a, 0, 1), ss(.035, .0, pet) * .4 + n * .1, .55, 1.4
@tex
def KUMTASI():
    # Babür kırmızı kumtaşı: geniş bloklar, ince beyaz mermer çizgili pano
    e, i, u, v = bricks(6, 3, .0025, 850, .5, .002); n = noise(851, 1.3); m = noise(852, 2.3, 1, 26); b = ss(0, .008, e); a = ramp(rnd(i, 4) * .55 + m * .45, '8f3f2a', 'ab5236', 'c06a48') * (.86 + .26 * n)[..., None]; a = mix(a * .55, a, b); st = np.abs(noise(853, 2.6, 1, 40, 1, 5) - .5); a = mix(a, rgb('d29a78'), ss(.03, 0, st) * .3); h = b * .6 + n * .15 + m * .1; return paint(a, h, .4), h, .82, 2.
@tex
def PIETRA():
    # beyaz mermere kakma çiçek bordürü
    q = 2; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; m = noise(861, 2.4, 1, 14); vn = np.abs(noise(862, 2.4, 1, 60) - .5); a = mix(rgb('f3efe6'), rgb('ddd6c9'), m); a = mix(a, rgb('b4aca0'), ss(.03, 0, vn) * .22); r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); pet = r - .13 * (1 + .35 * np.cos(6 * t)); a = mix(a, rgb('b03a2c'), ss(.01, 0, pet)); a = mix(a, rgb('e0a63c'), ss(.008, 0, r - .045)); stem = np.abs(r - .3 - .035 * np.sin(6 * t)); a = mix(a, rgb('2f7a52'), ss(.012, .005, stem))
    for k in range(12): an = k * math.pi / 6 + .26; du, dv = u - math.cos(an) * .36, v - math.sin(an) * .36; ca, sa = math.cos(an + (.6 if k % 2 else -.6)), math.sin(an + (.6 if k % 2 else -.6)); lu = (du * ca + dv * sa) / .055; lv = (-du * sa + dv * ca) / .022; a = mix(a, rgb('2f7a52' if k % 2 else '2c5a92'), ss(1.1, .8, lu * lu + lv * lv))
    u2 = np.abs(u) - .5; v2 = np.abs(v) - .5; ed = np.maximum(u2, v2); a = mix(a, rgb('23262c'), ss(.008, .003, np.abs(ed + .025))); a = mix(a, rgb('b07a34'), ss(.007, .003, np.abs(ed + .05))); r2 = np.sqrt(u2 ** 2 + v2 ** 2); a = mix(a, rgb('2c5a92'), ss(.008, 0, r2 - .05)); n = noise(863, 1.6); return np.clip(a * (.95 + .07 * n)[..., None], 0, 1), n * .06, .3, .6
@tex
def JALI():
    # altıgen delikli taş kafes
    row = np.floor(yy * 8); u = (xx * 7 + (row % 2) * .5) % 1 - .5; v = (yy * 8) % 1 - .5; hx = np.maximum(np.abs(u), np.abs(u) * .5 + np.abs(v) * .92); hol = ss(.4, .36, hx); r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); st = np.maximum(ss(.05, .03, np.abs(r - .17)), ss(.035, .02, np.abs(np.sin(3 * t)) * r) * (r > .17)); n = noise(871, 1.5); hol = hol * (1 - st); a = mix(rgb('eee6d6') * (.9 + .14 * n)[..., None], rgb('2a201a'), hol); return np.clip(a, 0, 1), (1 - hol) * .9 + n * .05, .6, 3.4
@tex
def KECENAK():
    # Moğol keçe aplikesi: beyaz keçe üstünde mavi-kızıl boynuz ve düğüm motifi
    q = 2; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; m = noise(881, 2.3, 1, 14); n = noise(882, .8, 8, 256); a = mix(rgb('efe8d6'), rgb('ddd0b4'), ss(.4, .8, m)); au = np.abs(u); f = lambda q: np.minimum(np.where(q > -.02, np.abs(np.sqrt((au - .15) ** 2 + (q - .1) ** 2) - .12), 9), np.where((q > -.22) & (q < .1), np.abs(au - .03 - .0 * q), 9)); sp = np.abs(np.sqrt((au - .19) ** 2 + (np.abs(v) - .13) ** 2) - .055); d = np.minimum(np.minimum(f(v), f(-v)), np.where(au > .13, sp, 9)); a = mix(a, rgb('23518f'), ss(.034, .024, d)); lo = np.maximum(np.abs(u), np.abs(v)); kn = np.minimum(np.abs(lo - .455), np.abs(lo - .49)); a = mix(a, rgb('a8362a'), ss(.012, .007, np.abs(lo - .47))); r = np.maximum(np.abs(u) + np.abs(v), 0); a = mix(a, rgb('d29a32'), ss(.075, .06, r)); dd = np.abs(np.abs(u) + np.abs(v) - .43); a = mix(a, rgb('a8362a'), ss(.02, .012, dd)); w = .5 + .5 * np.sin(xx * N * 1.5); void = kn; h = ss(.04, .02, d) * .5 + m * .3 + n * .1; return np.clip(a * (.94 + .1 * n)[..., None], 0, 1), h, .96, 1.6
@tex
def KUMAS():
    # açık zemin üstünde koyu/altın desenli brokar: takım rengiyle boyanır
    q = 4; r0 = np.floor(yy * q); u = (xx * q + (r0 % 2) * .5) % 1 - .5; v = (yy * q) % 1 - .5; r = np.sqrt(u * u + (v * .8) ** 2); t = np.arctan2(v, u); og = np.abs(np.abs(u) + .5 * np.abs(v) ** 1.4 * 1.6 - .42); f = noise(891, 2.4, 1, 10, 1, .35); w = .5 + .5 * np.sin((xx + yy) * N * 1.047); a = mix(rgb('ece8e0'), rgb('c4bdb0'), ss(.35, .75, f)) * (.88 + .12 * w)[..., None]; or1 = ss(.03, .016, og); fl = r - .17 * (1 + .4 * np.cos(6 * t)); or2 = ss(.02, .004, np.abs(fl) - .008) + ss(.02, .0, r - .055); k = np.clip(or1 + or2, 0, 1); a = mix(a, rgb('6f675c'), k * .85); return np.clip(a, 0, 1), k * .5 + f * .5 + w * .05, .72, 1.4
@tex
def BRIGAN():
    # perçinli kumaş zırh
    q = 8; r0 = np.floor(yy * q); u = (xx * q + (r0 % 2) * .5) % 1 - .5; v = (yy * q) % 1 - .5; r = np.sqrt(u * u + v * v); stud = ss(.15, .1, r); f = noise(901, 2.2, 1, 30); n = noise(902, 1.3); ln = ss(.06, .02, np.abs(v + .5 - 1 * (v > 0))); a = mix(rgb('e4dfd6'), rgb('b7afa2'), f) * (.88 + .18 * n)[..., None]; a = mix(a, a * .55, ln * .7); a = mix(a, a * .5, ss(.24, .14, r) * (1 - stud)); a = mix(a, rgb('fff2c8') * (.8 + .4 * ss(.1, 0, np.sqrt((u + .04) ** 2 + (v + .04) ** 2)))[..., None], stud); return np.clip(a, 0, 1), stud * .8 + (1 - ln) * .3 + n * .08, .55, 2.6
@tex
def FILDERI():
    # fil derisi: enine kırışıklar ve ince çatlak ağı
    n = noise(911, 1.4); m = noise(912, 2.3, 1, 24); w = noise(913, 1.6, 2, 120, 1, .22); w2 = noise(914, 1.6, 3, 160, .5, 1); w3 = warp(noise(915, 1.4, 6, 200, .8, .4), (m - .5) * .06, (n - .5) * .03); g = lambda q, k: ss(0, k, np.abs(q - .5)); wr = g(w, .045) * .5 + g(w2, .035) * .25 + g(w3, .05) * .35; h = wr * .8 + n * .18 + m * .1; a = ramp(m * .45 + n * .25 + wr * .3, '5a5450', '7b746d', '9d958d'); a = mix(a * .7, a, np.clip(wr, 0, 1)); return paint(np.clip(a, 0, 1), h, .45), h, .84, 2.6
