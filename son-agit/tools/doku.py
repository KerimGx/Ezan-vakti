"""Kenarsız zemin/duvar dokuları -> public/t/<ad>.webp + _n.webp (normal xy + parlaklık)"""
import numpy as np, os, sys
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import gaussian_filter as gf, map_coordinates
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../public/t/'); N = 512; X, Y = np.meshgrid(np.arange(N) / N, np.arange(N) / N)
def ln(f, s, fy=None, x=X, y=Y):
    fy = fy or f; g = np.random.default_rng(s).random((fy, f)); a, b = x * f, y * fy; i, j = np.floor(a).astype(int), np.floor(b).astype(int); u, v = a - i, b - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); q = lambda m, n: g[m % fy, n % f]; return (q(j, i) * (1 - u) + q(j, i + 1) * u) * (1 - v) + (q(j + 1, i) * (1 - u) + q(j + 1, i + 1) * u) * v
def fb(f, o=4, s=0, fy=None, x=X, y=Y): r = 0; a = .5; t = 0; 
def fb(f, o=4, s=0, fy=None, x=X, y=Y):
    r = np.zeros_like(x); a = 1.; t = 0
    for k in range(o): r += a * ln(f << k, s + k * 7, (fy or f) << k, x, y); t += a; a *= .5
    return r / t
def vor(n, s, jit=.9, x=X, y=Y, ny=None):  # f1, f2, kimlik
    ny = ny or n; R = np.random.default_rng(s); P = R.random((ny, n, 2)) * jit + (1 - jit) / 2; I = R.random((ny, n)); a, b = x * n, y * ny; i, j = np.floor(a).astype(int), np.floor(b).astype(int); f1 = np.full(x.shape, 9.); f2 = f1.copy(); id_ = np.zeros_like(x)
    for dj in range(-2, 3):
        for di in range(-2, 3): c = P[(j + dj) % ny, (i + di) % n]; d = np.hypot(i + di + c[..., 0] - a, j + dj + c[..., 1] - b); m = d < f1; f2 = np.where(m, f1, np.minimum(f2, d)); id_ = np.where(m, I[(j + dj) % ny, (i + di) % n], id_); f1 = np.where(m, d, f1)
    return f1, f2, id_
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mx = lambda a, b, t: a + (b - a) * t[..., None]
C = lambda *c: np.array(c, float) / 255
wr = lambda f, *a: (X + (fb(4, 3, 90) - .5) * f, Y + (fb(4, 3, 95) - .5) * f)
def bl(h, r): return gf(h, r, mode='wrap')
def kaydet(ad, col, h, bump=6, gl=.2, ao=.6):
    h = np.asarray(h, float); hb = bl(h, .7); gx = (np.roll(hb, -1, 1) - np.roll(hb, 1, 1)) * bump; gy = (np.roll(hb, -1, 0) - np.roll(hb, 1, 0)) * bump; l = np.sqrt(gx * gx + gy * gy + 1); n = np.stack([-gx / l * .5 + .5, gy / l * .5 + .5, np.clip(np.broadcast_to(gl, h.shape), 0, 1)], -1)
    a = np.clip(1 + (h - bl(h, 7)) * ao * 4, .5, 1.35); c = np.clip(col * a[..., None], 0, 1); Image.fromarray((c * 255).astype(np.uint8)).save(O + ad + '.webp', quality=86, method=5); Image.fromarray((np.clip(n, 0, 1) * 255).astype(np.uint8)).save(O + ad + '_n.webp', quality=88, method=5); return c
def cak(n, s, e=.45): f1, f2, i = vor(n, s); m = (i > e); return np.where(m, np.clip(1 - f1 * (2.2 + i), 0, 1) ** .6, 0) * .5
def toz(s): return fb(64, 2, s) - .5
def cizgi(n, L, w, col, s, up=None):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); R = np.random.default_rng(s); hh = Image.new('L', (N, N)); dh = ImageDraw.Draw(hh)
    for _ in range(n):
        x, y = R.random(2) * N; a = R.uniform(0, 6.28) if up is None else R.normal(up, .5); l = R.uniform(.4, 1) * L; k = R.uniform(-.6, .6); c = tuple(int(q) for q in np.array(col[R.integers(len(col))]) * R.uniform(.7, 1.15)); p = [(x + np.cos(a + k * t) * l * t, y + np.sin(a + k * t) * l * t) for t in np.linspace(0, 1, 5)]; q = int(R.uniform(90, 255))
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                if -L < x + ox < N + L and -L < y + oy < N + L: P = [(u + ox, v + oy) for u, v in p]; d.line(P, fill=c + (235,), width=w); dh.line(P, fill=q, width=w)
    a = np.asarray(im, float) / 255; return a[..., :3], a[..., 3], np.asarray(hh, float) / 255
def tugla(nx, ny, s, gap=.05, jit=.12, off=True):
    R = np.random.default_rng(s); y = Y * ny + (fb(6, 2, s) - .5) * jit; j = np.floor(y).astype(int); sh = R.random(ny) if off is True else np.zeros(ny); x = X * nx + sh[j % ny] + (fb(6, 2, s + 9) - .5) * jit; i = np.floor(x).astype(int); u, v = x - i, y - j; e = np.minimum(np.minimum(u, 1 - u) * (ny / nx if ny > nx else 1) * (nx and N / nx) / (N / ny) if False else np.minimum(u, 1 - u) * (ny / nx), np.minimum(v, 1 - v)); I = R.random((ny, nx + 1)); return e, I[j % ny, i % nx], u, v
def f_toprak():
    kk = cak(24, 3, .8) * ss(.42, .62, fb(3, 3, 12)); kb = cak(10, 4, .8); h = fb(5, 6, 1) * .75 + kk * .45 + kb * .3 + fb(22, 3, 6) * .18; c = mx(C(44, 36, 31), C(92, 75, 60), ss(.3, .75, fb(6, 6, 1) + toz(8) * .3)); c = mx(c, C(30, 25, 22), ss(.56, .7, fb(9, 4, 14)) * .7)
    return mx(c, C(94, 87, 78), np.clip(kk * 1.4 + kb, 0, .62)), h, 7, .12 + .1 * kk
def f_olucim(): b, h, *_ = f_toprak(); col, a, hh = cizgi(5200, 34, 2, [(112, 106, 70), (92, 94, 62), (134, 120, 82), (74, 76, 52), (100, 84, 62)], 5); m = a * ss(.25, .55, fb(4, 3, 31) + .12); c = mx(b * .8, C(66, 66, 46), ss(.35, .7, fb(4, 3, 31))) ; c = c * (1 - m[..., None]) + col * m[..., None] * .85; return c, h * .4 + hh * m * .5, 6, .06
def f_kaldirim(n=9, a=(62, 62, 64), b=(112, 108, 102), moss=(58, 64, 38), s=11, gl=.3): x, y = wr(.05); f1, f2, i = vor(n, s, .62, x, y); e = f2 - f1; m = ss(.015, .13, e); h = m * (.55 + .3 * i) + np.sqrt(np.clip(e, 0, 1)) * .3 + fb(16, 3, s) * .12; c = mx(C(*a), C(*b), i) * (.75 + .5 * fb(14, 4, s + 2))[..., None]; c = mx(C(38, 34, 31), c, m); q = ss(.5, .72, fb(5, 4, s + 6)) * (1 - ss(.3, .55, e) * .7); return mx(c, C(*moss) * 1.0, q * .7), h, 8, gl * m * (.6 + .4 * i)
def f_tasdoseme(a=(70, 72, 78), b=(108, 106, 104), s=21, n=4): e, i, u, v = tugla(n, n, s, off=True); f1, f2, k = vor(7, s + 1); cr = ss(.05, 0, f2 - f1) * ss(.55, .65, fb(3, 3, s + 4)); m = ss(.012, .05, e); h = m * (.6 + .15 * i) - cr * .4 + fb(10, 4, s) * .22; c = mx(C(*a), C(*b), i) * (.72 + .55 * fb(8, 5, s + 2))[..., None]; c = mx(C(36, 33, 32), c, m * (1 - cr * .8)); return c, h, 8, .3 * m
def f_kul(): h = fb(5, 5, 41) * .8 + cak(30, 42) * .25; c = mx(C(58, 54, 54), C(112, 106, 104), ss(.3, .72, fb(5, 5, 41))); c = mx(c, C(34, 30, 30), ss(.6, .74, fb(10, 4, 47))); f1, f2, i = vor(34, 45); c = mx(c, C(255, 120, 40), ss(.16, .02, f1) * (i > .965)); return c, h, 5, .05
def f_komur(): x, y = wr(.06); f1, f2, i = vor(12, 51, .9, x, y); e = f2 - f1; m = ss(.0, .16, e); h = m * (.5 + .4 * i) + fb(20, 3, 52) * .15; c = mx(C(30, 27, 27), C(66, 60, 58), i) * (.7 + .6 * fb(18, 3, 53))[..., None]; g = ss(.54, .74, fb(3, 4, 55)) * (1 - m); c = mx(mx(C(14, 11, 11), c, m), C(255, 98, 24), g); return c, h, 9, .32 * m
def f_kokzemin(): b, h, *_ = f_toprak(); r = 0; 
def f_kokzemin():
    b, h, *_ = f_toprak(); H = h * .4; c = b * np.array([.78, .86, .7])
    for k in range(4): x, y = X + (fb(3, 3, 60 + k) - .5) * .35, Y + (fb(3, 3, 65 + k) - .5) * .35; q = np.abs(ln(5 + k, 70 + k, None, x, y) - .5); t = np.clip(1 - q / (.05 + .012 * k), 0, 1) ** .6; H = np.maximum(H, t * (.95 - k * .12)); c = mx(c, mx(C(52, 40, 30), C(104, 82, 58), fb(40, 2, 80 + k, 6)), t)
    q = ss(.55, .75, fb(6, 4, 85)); return mx(c, C(64, 74, 38), q * .5), H, 8, .1
def f_tuz(): f1, f2, i = vor(6, 91); e = f2 - f1; r = np.exp(-(e / .06) ** 2); h = r * .55 + fb(8, 5, 92) * .4 + toz(94) * .1; c = mx(C(142, 146, 144), C(196, 200, 194), ss(.3, .7, fb(6, 5, 92))); c = mx(c, C(118, 122, 118), ss(.58, .75, fb(9, 4, 96)) * .7); return mx(c, C(214, 218, 212), r * .7), h, 5, .3 + .3 * ss(.5, .7, fb(20, 3, 98))
def f_kum(): x, y = X, Y + (fb(3, 3, 101) - .5) * .12; w = np.sin(y * 2 * np.pi * 14 + (fb(4, 3, 103) - .5) * 5) * .5 + .5; h = w * .35 + fb(6, 4, 104) * .4 + toz(105) * .12; c = mx(C(98, 94, 84), C(150, 144, 128), ss(.2, .9, w * .5 + fb(5, 4, 106) * .6)); return c, h, 5, .1
def f_catlaktuz(): x, y = wr(.04); f1, f2, i = vor(8, 111, .8, x, y); e = f2 - f1; m = ss(.01, .1, e); h = m * .7 + np.clip(f1, 0, 1) * .25 + fb(10, 4, 112) * .15; c = mx(C(118, 118, 112), C(168, 168, 158), i * .6 + fb(8, 4, 113) * .5); return mx(C(48, 46, 42), c, m), h, 7, .22 * m
def f_guverte(s=121, a=(58, 46, 38), b=(104, 84, 64)): R = np.random.default_rng(s); n = 8; j = np.floor(X * n).astype(int); u = X * n - j; off = R.random(n)[j]; v = (Y * 2 + off) % 1; k = np.floor(Y * 2 + off).astype(int) % 2; I = R.random((n, 2))[j, k]; e = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v) * 4); m = ss(.015, .07, e); gr = fb(64, 3, s, 4, X + I * 3.7, Y + (fb(3, 2, s + 2) - .5) * .05); h = m * (.6 + .12 * I) + gr * .22; c = mx(C(*a), C(*b), I * .5 + gr * .6); nl = sum(ss(.09, .05, np.hypot((u - q) * 1., (v - .05) * 4)) for q in (.25, .75)); return mx(mx(C(18, 15, 13), c, m), C(40, 36, 36), np.clip(nl, 0, 1)), h + nl * .1, 7, .16 + nl * .4
def f_kar(): h = fb(4, 5, 131) * .8 + toz(133) * .06; c = mx(C(142, 156, 182), C(204, 214, 228), ss(.25, .7, fb(4, 5, 131))); sp = (np.random.default_rng(5).random((N, N)) > .9965); return mx(c, C(120, 132, 158), ss(.62, .8, fb(8, 4, 135)) * .4), h, 6, .25 + sp * .75
def f_buz(): f1, f2, i = vor(5, 141); e = f2 - f1; cr = np.exp(-(e / .018) ** 2) + .5 * np.exp(-((lambda q: q[1] - q[0])(vor(11, 143)) / .02) ** 2) * ss(.5, .6, fb(3, 3, 144)); c = mx(C(62, 92, 124), C(128, 164, 190), ss(.25, .75, fb(4, 5, 142))); c = mx(c, C(206, 226, 236), np.clip(cr, 0, 1) * .75); return mx(c, C(190, 204, 220), ss(.6, .78, fb(5, 4, 147)) * .8), fb(5, 3, 145) * .25 + cr * .1, 4, .85 - .5 * ss(.6, .78, fb(5, 4, 147))
def f_kaya0(): x, y = wr(.1); f1, f2, i = vor(5, 151, .95, x, y); h = (i * .5 + np.clip(f1, 0, 1) * .4) + fb(8, 5, 152) * .5; c = mx(C(64, 68, 78), C(116, 120, 130), ss(.3, 1, h)); q = ss(.52, .7, fb(4, 4, 155)); return mx(c, C(186, 198, 216), q * .85), h, 7, .2
def dam(s, f=3): x, y = X + (fb(4, 4, s) - .5) * .5, Y + (fb(4, 4, s + 3) - .5) * .5; return np.clip(1 - np.abs(ln(f, s + 5, None, x, y) - .5) / .035, 0, 1) ** 1.5 + .5 * np.clip(1 - np.abs(ln(f * 2, s + 8, None, x, y) - .5) / .03, 0, 1) ** 2
def f_mermer(a=(116, 122, 138), b=(160, 164, 176), d=(78, 84, 104), s=161, gap=(38, 38, 46), n=3): u, v = (X * n) % 1, (Y * n) % 1; e = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); I = np.random.default_rng(s).random((n, n))[np.floor(Y * n).astype(int), np.floor(X * n).astype(int)]; m = ss(.012, .035, e); w = np.clip(dam(s), 0, 1); c = mx(C(*a), C(*b), I * .4 + fb(5, 4, s + 2) * .7); c = mx(c, C(*d), w * .7); f1, f2, i = vor(6, s + 11); cr = ss(.03, 0, f2 - f1) * ss(.58, .66, fb(3, 3, s + 14)); return mx(C(*gap), c, m * (1 - cr * .7)), m * .3 - cr * .2 + I * .04 + fb(6, 3, s) * .1, 5, .62 * m
def f_karakaldirim(): return f_kaldirim(10, (44, 42, 54), (88, 82, 100), (48, 40, 56), 171, .5)
def f_karamermer(): return f_mermer((34, 30, 44), (64, 56, 78), (150, 116, 72), 181, (120, 90, 48), 3)
def f_hali():
    M = 128; g = np.zeros((M, M, 3)); y, x = np.mgrid[0:M, 0:M]; k, o, a, l, m = C(96, 26, 32), C(150, 98, 46), C(34, 32, 58), C(166, 146, 112), C(58, 18, 28); g[:] = k; d = np.abs((x % 64) - 32) + np.abs((y % 64) - 32); d = (d // 2) * 2; g[d < 30] = m; g[(d < 26)] = o; g[d < 22] = a; g[d < 16] = l; g[d < 12] = k; g[d < 6] = o
    d2 = np.abs(((x + 32) % 64) - 32) + np.abs(((y + 32) % 64) - 32); g[d2 < 14] = a; g[d2 < 10] = o; g[d2 < 6] = m; hk = ((np.abs((x % 64) - 32) > 26) & (np.abs((y % 16) - 8) < 3)); g[hk & (d >= 30) & (d2 >= 14)] = l * .8; g = np.kron(g, np.ones((4, 4, 1))); wv = (np.sin(X * 2 * np.pi * 128) * np.sin(Y * 2 * np.pi * 128)) * .5 + .5; ws = ss(.45, .75, fb(5, 5, 191)); c = g * (.62 + .3 * fb(8, 4, 192) + .12 * wv)[..., None]; return mx(c, C(46, 34, 34), ws * .55), wv * .16 + fb(5, 3, 193) * .2, 4, .04
# duvarlar
def f_tasduvar(a=(66, 66, 70), b=(112, 106, 98), moss=(54, 60, 36), s=201, nx=3, ny=5): e, i, u, v = tugla(nx, ny, s, jit=.2); m = ss(.018, .09, e); h = m * (.55 + .35 * i) + fb(12, 4, s) * .25; c = mx(C(*a), C(*b), i) * (.65 + .65 * fb(9, 5, s + 2))[..., None]; c = mx(C(34, 31, 30), c, m); return mx(c, C(*moss), ss(.55, .75, fb(4, 4, s + 6)) * .6), h, 9, .22 * m
def f_kokduvar(): c, h, *_ = f_kokzemin(); return c * .95, h, 9, .1
def f_gemiduvar(): c, h, b, g = f_guverte(211, (44, 40, 36), (88, 76, 62)); c, h, g = np.rot90(c).copy(), np.rot90(h).copy(), np.rot90(g).copy(); q = ss(.52, .7, fb(4, 4, 214)); return mx(c, C(58, 80, 74), q * .55), h, 8, g + .2 * q
def f_manastirduvar(): return f_tasduvar((78, 84, 98), (130, 134, 146), (148, 164, 188), 221, 3, 4)
def f_sehirduvar(): c, h, b, g = f_tasduvar((46, 42, 54), (84, 76, 92), (40, 34, 48), 231, 5, 9); return c, h, 7, g
def f_sarayduvar(): c, h, b, g = f_mermer((40, 34, 52), (72, 62, 88), (128, 98, 66), 241, (24, 20, 30), 2); y = Y; t = ss(.03, .02, np.abs(y - .1)) + ss(.03, .02, np.abs(y - .9)); q = np.abs(((X * 4) % 1) - .5) + np.abs((y - .5) * 4 - 0) ; z = ss(.03, .0, np.abs(q - .42)); return mx(c, C(168, 126, 66), np.clip(t + z * .8, 0, 1)), h + t * .3 + z * .15, 7, np.clip(g + t * .3 + z * .3, 0, 1)
def f_kayaduvar(): x, y = wr(.12); f1, f2, i = vor(4, 251, .95, x, y, 6); h = i * .6 + np.clip(f1, 0, 1) * .5 + fb(9, 5, 252) * .6; c = mx(C(52, 50, 52), C(104, 98, 94), ss(.3, 1.3, h)); return c, h, 8, .15
def f_catiust(): x = np.abs(((X * 6) % 1) - .5) * 2; r = (Y * 8) % 1; h = r * .5 + (1 - x) * .4 + fb(10, 3, 262) * .2; i = np.random.default_rng(3).random((8, 6))[np.floor(Y * 8).astype(int), np.floor(X * 6).astype(int)]; return mx(C(40, 36, 46), C(80, 72, 84), i * .7 + fb(8, 4, 263) * .4), h, 7, .2
F = {k[2:]: v for k, v in list(globals().items()) if k.startswith('f_')}
if __name__ == '__main__':
    L = sys.argv[1:] or list(F)
    for k in L: c, h, b, g = F[k](); kaydet(k, c, h, b, g)
