"""Bütün yüzey dokularını sıfırdan üretir: albedo + (normal.xy, pürüz) ızgaraları."""
import sys, os, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
import mats
N = 512
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / N

def noise(seed, beta=2.0, lo=1, hi=256, ax=1.0, ay=1.0):
    r = np.random.default_rng(seed)
    fx = np.fft.fftfreq(N) * N * ax; fy = np.fft.fftfreq(N)[:, None] * N * ay
    f = np.sqrt(fx**2 + fy**2); f0 = np.where(f == 0, 1, f)
    a = f0 ** (-beta / 2) * (f >= lo) * (f <= hi)
    n = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * a).real
    n = (n - n.mean()) / (n.std() + 1e-9)
    return np.clip(n * .28 + .5, 0, 1).astype(np.float32)

def warp(img, dx, dy):
    return map_coordinates(img, [(yy + dy) * N, (xx + dx) * N], order=1, mode='grid-wrap')

def vor(seed, n, jit=1.0, asp=1.0):
    r = np.random.default_rng(seed)
    g = int(np.sqrt(n)); gy = max(1, round(g * asp))
    p = np.stack(np.meshgrid(np.arange(g), np.arange(gy)), -1).reshape(-1, 2).astype(float)
    p += .5 + (r.random(p.shape) - .5) * jit; p[:, 0] /= g; p[:, 1] /= gy; p %= 1
    q = np.stack([xx, yy], -1).reshape(-1, 2) % 1
    d, i = cKDTree(p, boxsize=1).query(q, k=2)
    # kenara uzaklık
    a, b = p[i[:, 0]], p[i[:, 1]]
    da = (q - a + .5) % 1 - .5; ab = (b - a + .5) % 1 - .5
    e = (np.linalg.norm(ab, axis=1) / 2 - (da * ab).sum(1) / np.linalg.norm(ab, axis=1))
    return d[:, 0].reshape(N, N), e.reshape(N, N), i[:, 0].reshape(N, N)

def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rgb(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32) / 255
def mix(a, b, t):
    t = np.asarray(t, np.float32)
    if t.ndim == 2: t = t[..., None]
    a = np.asarray(a, np.float32); b = np.asarray(b, np.float32)
    if a.ndim == 2: a = a[..., None]
    if b.ndim == 2: b = b[..., None]
    return a * (1 - t) + b * t
def ramp(t, *cols):
    cols = [rgb(c) if isinstance(c, str) else c for c in cols]; n = len(cols) - 1
    o = np.zeros(t.shape + (3,), np.float32); x = np.clip(t, 0, 1) * n
    for k in range(n):
        w = np.clip(x - k, 0, 1)
        o = cols[k] * (1 - w[..., None]) + cols[k+1] * w[..., None] if k == 0 else o * (1 - w[..., None]) + cols[k+1] * w[..., None]
    return o
def rnd(ids, seed, lo=0, hi=1):
    r = np.random.default_rng(seed).random(int(ids.max()) + 1).astype(np.float32); return lo + (hi - lo) * r[ids]
def bricks(rows, cols, gap, seed, offset=.5, jag=0., vary=0.):
    """tuğla ızgarası -> (kenar mesafesi 0..1, kimlik)"""
    j = noise(seed + 5, 1.8) - .5; k = noise(seed + 6, 1.8) - .5
    X = (xx + j * jag) % 1; Y = (yy + k * jag) % 1
    r = np.floor(Y * rows).astype(int) % rows
    rr = np.random.default_rng(seed); off = (np.arange(rows) % 2) * offset + rr.random(rows) * vary
    u = X * cols + off[r]; c = np.floor(u).astype(int) % cols
    fu = u % 1; fv = Y * rows % 1
    ex = np.minimum(fu, 1 - fu) / cols; ey = np.minimum(fv, 1 - fv) / rows
    e = np.minimum(ex, ey) - gap
    return e, r * cols + c, fu, fv
def paint(alb, h, amt=.5, r=2.0):
    """elle boyanmış his: kenarlara ışık, oyuklara gölge"""
    c = h - gaussian_filter(h, r * 3, mode='wrap'); s = c.std() + 1e-6
    c = np.clip(c / (3 * s), -1, 1)[..., None]
    return np.clip(alb * (1 + np.where(c > 0, c * amt * .55, c * amt)), 0, 1)

T = {}
def tex(f): T[f.__name__] = f; return f

@tex
def PLASTER():
    n = noise(1, 1.6); m = noise(2, 2.4, 1, 20); h = n * .5 + m * .5
    cr = np.abs(noise(3, 2.6, 2, 60) - .5); crack = 1 - ss(0, .012, cr)
    crack *= ss(.55, .7, noise(4, 2.4, 1, 8))
    a = mix(rgb('e9e2d2'), rgb('d2c7b0'), ss(.35, .75, m)); a *= (.94 + .12 * n)[..., None]
    a = mix(a, rgb('8d8068'), crack * .6); return a, h * .5 - crack * .3, .9, 1.1
@tex
def ASHLAR():
    e, i, u, v = bricks(6, 3, .004, 10, .5, .006, .25)
    b = ss(0, .016, e); n = noise(11, 1.3); m = noise(12, 2.2, 2, 40)
    h = b * (.72 + .2 * rnd(i, 3)) + n * .16 + (m - .5) * .2 * b
    a = ramp(rnd(i, 4) * .7 + m * .3, 'a99c84', 'c9bda3', 'd9cfb8'); a *= (.86 + .28 * n)[..., None]
    a = mix(rgb('91866f'), a, b); return paint(a, h, .42), h, .86, 2.8
@tex
def RUBBLE():
    d, e, i = vor(20, 64, .9); n = noise(21, 1.4); m = noise(22, 2.2, 2, 30)
    b = ss(.004, .022, e + (n - .5) * .012); h = b * (.55 + .45 * rnd(i, 5)) + n * .22 * b + ss(0, .06, e) * .25
    a = ramp(rnd(i, 7), '8f8a80', 'aba394', '9a9486', 'c0b7a4'); a *= (.82 + .36 * n)[..., None]
    a = mix(rgb('6b6355') * (.8 + .4 * n)[..., None], a, b); return paint(a, h, .6), h, .9, 3.6
@tex
def BRICK():
    e, i, u, v = bricks(16, 6, .0035, 30, .5, .006); n = noise(31, 1.2); m = noise(32, 2.2, 1, 20)
    b = ss(0, .006, e); h = b * (.7 + .25 * rnd(i, 3)) + n * .2
    a = ramp(rnd(i, 4), '9c4f36', 'b5613f', 'a8573d', 'c57a52'); a *= (.82 + .34 * n)[..., None]
    a = mix(rgb('c9bba2') * (.85 + .2 * n)[..., None], a, b); return paint(a, h, .5), h, .9, 2.6
@tex
def ALMASIK():
    # Bizans almaşık duvarı: üç sıra tuğla, bir geniş sıra taş
    n = noise(41, 1.3); m = noise(42, 2.2, 1, 24); band = (yy * 3) % 1; bi = np.floor(yy * 3).astype(int)
    st = band < .58; off = bi * .37
    U = (xx * 4 + off); cu = np.floor(U).astype(int) % 4; fu = U % 1; fv = band / .58
    es = np.minimum(np.minimum(fu, 1 - fu) / 4, np.minimum(fv, 1 - fv) * .58 / 3) - .004
    br = (band - .58) / .42 * 4; ri = np.floor(np.clip(br, 0, 3.99)).astype(int); U2 = xx * 7 + ri * .5 + bi * .3
    f2 = U2 % 1; g2 = br % 1; eb = np.minimum(np.minimum(f2, 1 - f2) / 7, np.minimum(g2, 1 - g2) * .105 / 3 * 1.2) - .0028
    ids = bi * 4 + cu; idb = 12 + (bi * 4 + ri) * 7 + np.floor(U2).astype(int) % 7
    bs = ss(0, .012, es + (n - .5) * .006); bb = ss(0, .004, eb)
    a = np.where(st[..., None], ramp(rnd(ids, 2) * .6 + m * .4, 'b5a88d', 'd3c6aa', 'e0d6bf'), ramp(rnd(idb, 3), 'a4553a', 'bd6a47', 'b0603f'))
    b = np.where(st, bs, bb); a = a * (.84 + .32 * n)[..., None]; a = mix(rgb('c5b698') * (.8 + .2 * n)[..., None], a, b)
    h = b * np.where(st, .8 + .2 * rnd(ids, 5), .62) + n * .18; return paint(a, h, .5), h, .88, 2.8
def wood(seed, cols, c1, c2, c3, gap=.004, streak=1.):
    u = xx * cols; i = np.floor(u).astype(int) % cols; f = u % 1; e = np.minimum(f, 1 - f) / cols - gap
    r = np.random.default_rng(seed); sh = r.random(cols)[i]
    g = noise(seed, 1.6, 1, 256, 1., 9.); gg = warp(g, sh * .37, sh * .71)
    ring = .5 + .5 * np.sin((gg * 9 + sh * 6 + noise(seed + 2, 2.4, 1, 20, 1, 4) * 6) * 6.283 * .5)
    n = noise(seed + 1, 1.0, 1, 256, 1, 6)
    b = ss(0, .006, e) if cols > 1 else np.ones_like(xx); t = np.clip(ring * .45 * streak + sh * .4 + gg * .25, 0, 1)
    a = ramp(t, c1, c2, c3) * (.82 + .36 * n)[..., None]; a = mix(rgb(c1) * .35, a, b)
    h = b * (.7 + .2 * sh) + ring * .1 + n * .15; return a, h, i
@tex
def PLANK():
    a, h, i = wood(50, 5, '6b4a2e', '94693f', 'b58a58'); return paint(a, h, .45), h, .82, 2.4
@tex
def BEAM():
    a, h, i = wood(55, 1, '5d3f27', '84592f', 'a37444'); return paint(a, h, .5), h, .8, 1.8
@tex
def ROOFTILE():
    cols, rows = 8, 8; r = np.floor(yy * rows).astype(int) % rows; fv = yy * rows % 1
    u = xx * cols; c = np.floor(u).astype(int) % cols; fu = u % 1; ids = r * cols + c
    prof = np.sqrt(np.clip(1 - (2 * fu - 1) ** 2, 0, 1)); n = noise(61, 1.3); m = noise(62, 2.2, 1, 16)
    h = prof * .75 + fv * .32 + n * .1 + rnd(ids, 2) * .1; sh = ss(0, .16, fv) * ss(0, .32, prof)
    a = ramp(rnd(ids, 3) * .75 + m * .25, 'a34c2c', 'c0623a', 'cf7a4c', 'b55534'); a = a * (.8 + .4 * n)[..., None]
    a = mix(a * .33, a, sh); return paint(a, h, .3), h, .82, 4.0
@tex
def SHINGLE():
    rows, cols = 9, 8; rr = np.random.default_rng(70); r = np.floor(yy * rows).astype(int) % rows; fv = yy * rows % 1
    u = xx * cols + rr.random(rows)[r]; c = np.floor(u).astype(int) % cols; fu = u % 1; ids = r * cols + c
    e = np.minimum(fu, 1 - fu); lip = rnd(ids, 8) * .16; g = noise(71, 1.2, 1, 256, 1, 7); n = noise(72, 2., 1, 60)
    h = ss(0, .05, e) * .4 + ((fv + lip)) * .5 + g * .2; sh = ss(0, .07, e) * ss(0, .2, fv + lip * .3)
    a = ramp(rnd(ids, 9) * .7 + n * .3, '5f4a37', '7c6148', '93765a', '6c5a4a') * (.75 + .5 * g)[..., None]
    a = mix(a * .3, a, sh); return paint(a, h, .4), h, .88, 3.6
@tex
def THATCH():
    g = noise(80, 1.1, 2, 256, 1, 14); g2 = noise(81, 1.3, 1, 256, 1, 8); f = (yy * 5 + noise(83, 2.2, 1, 40) * .3) % 1
    h = g * .5 + g2 * .3 + f * .45; a = ramp(g * .6 + g2 * .4, '7d6433', 'b2934f', 'd3b76f'); a *= (.62 + .38 * ss(0, .35, f))[..., None]
    return paint(a, h, .5), h, .95, 3.2
@tex
def LEAD():
    cols = 6; rows = 4; u = xx * cols; fu = u % 1; c = np.floor(u).astype(int) % cols; V = yy * rows + (c % 2) * .5; fv = V % 1
    ids = c * rows + np.floor(V).astype(int) % rows; seam = 1 - ss(0, .05, np.minimum(fu, 1 - fu)); cs = 1 - ss(0, .02, np.minimum(fv, 1 - fv))
    n = noise(91, 1.5); m = noise(92, 2.3, 1, 20); h = seam * .7 + cs * .25 + m * .3 + n * .1
    a = ramp(rnd(ids, 3) * .4 + m * .6, '7e8a93', '95a2aa', 'aab5ba') * (.88 + .22 * n)[..., None]; a = mix(a, rgb('67727b'), (cs * .6))
    return paint(a, h, .4), h, .5, 2.2
@tex
def TURF():
    g = noise(100, .9, 4, 256); m = noise(101, 2.2, 1, 24); n = noise(102, 1.6, 2, 90); h = g * .6 + n * .5
    a = ramp(g * .5 + n * .5, '3f5a22', '5f7d30', '86a044', 'a3b257'); a = mix(a, rgb('8a7a45'), ss(.55, .8, m) * .5)
    return paint(a, h, .6), h, .98, 3.
@tex
def FELT():
    m = noise(110, 2.3, 1, 14, 1, .5); n = noise(111, .8, 8, 256); w = noise(112, 2.4, 1, 20, 1, .5); h = m * .5 + n * .1 + w * .25
    a = mix(rgb('efe7d4'), rgb('ddd0b6'), ss(.4, .8, m)) * (.95 + .1 * n)[..., None]; return paint(a, h, .16, 5), h, .97, .9
def sdiamond(u, v, r): return r - (np.abs(u - .5) + np.abs(v - .5))
@tex
def KILIM():
    q = 24; X = (np.floor(xx * 96) + .5) / 96; Y = (np.floor(yy * 96) + .5) / 96
    u, v = (X * 3) % 1, (Y * 3) % 1; d = np.abs(u - .5) + np.abs(v - .5)
    pal = [rgb(c) for c in ('8e1f1c', 'd9a441', '1f3a5f', 'e9dcc0', '8e1f1c', '6d1514')]
    idx = np.select([d < .1, d < .18, d < .26, d < .31, d < .42], [1, 0, 2, 3, 0], 5)
    hk = (np.abs(((u + .5) % 1) - .5) + np.abs(((v + .5) % 1) - .5)); idx = np.where(hk < .16, 1, idx); idx = np.where(hk < .09, 2, idx)
    band = np.minimum(Y, 1 - Y) < .05; zz = (np.abs((X * 12) % 1 - .5) * 2 > (Y * 20 % 1)); idx = np.where(band, np.where(zz, 3, 2), idx)
    a = np.array(pal)[idx]; w = .5 + .25 * np.sin(xx * N * 1.57) + .25 * np.sin(yy * N * .785); n = noise(120, 1.5)
    a = a * (.8 + .2 * w + .15 * (n - .5))[..., None]; return a, w * .4 + n * .3, .96, .9
def metal(seed, c1, c2, c3, scr=.5, ham=.6):
    d, e, i = vor(seed, 220, 1); m = noise(seed + 1, 2., 1, 40); s = noise(seed + 2, 1., 2, 256, 10, 1); h = -d * 14 * ham + m * .3 + s * .1 * scr
    h = (h - h.min()) / (h.max() - h.min()); a = ramp(m * .7 + s * .3, c1, c2, c3); return a, h
@tex
def GOLD():
    a, h = metal(130, 'b57c22', 'e3ae41', 'ffdf85'); return a, h, .3, 1.
@tex
def STEEL():
    a, h = metal(135, '868c92', 'aab0b5', 'd0d4d6'); return a, h, .34, 1.
@tex
def LEATHER():
    d, e, i = vor(140, 900, 1); m = noise(141, 2.2, 1, 24); n = noise(142, 1.3); h = ss(0, .012, e) * .5 + m * .5
    a = ramp(m * .7 + n * .3, '5b371f', '80512d', 'a06c40'); return paint(a, h, .4), h, .7, 1.4
@tex
def CLOTH():
    w = .5 + .25 * np.sin(xx * N * 1.047 + yy * N * 1.047) + .25 * np.sin(yy * N * 1.047); f = noise(150, 2.4, 1, 10, 1, .35); n = noise(151, 1.4)
    a = mix(rgb('f2efe8'), rgb('cbc5ba'), ss(.35, .75, f)) * (.86 + .1 * w + .1 * n)[..., None]; return paint(a, f, .3, 6), f * .9 + w * .1, .94, 1.4
@tex
def SKIN():
    n = noise(160, 1.4); m = noise(161, 2.4, 1, 10); a = mix(rgb('eab58f'), rgb('d99c76'), m) * (.96 + .08 * n)[..., None]; return a, n * .2 + m * .2, .62, .5
@tex
def HAIR():
    g = noise(170, 1.1, 2, 256, 1, 14); g2 = noise(171, 1.5, 1, 90, 1, 7); h = g * .6 + g2 * .5; a = ramp(g * .5 + g2 * .5, '9a9a9a', 'c9c9c9', 'f2f2f2'); return paint(a, h, .6), h, .8, 2.4
@tex
def KAWARA():
    cols, rows = 7, 8; r = np.floor(yy * rows).astype(int) % rows; fv = yy * rows % 1; u = xx * cols; c = np.floor(u).astype(int) % cols; fu = u % 1
    ids = r * cols + c; roll = np.where(fu < .34, np.sqrt(np.clip(1 - ((fu - .17) / .17) ** 2, 0, 1)), 0); pan = np.where(fu >= .34, .22 * ((fu - .67) / .33) ** 2, 0)
    n = noise(181, 1.4); m = noise(182, 2.2, 1, 16); h = roll * .8 + pan + fv * .22 + n * .08; sh = ss(0, .12, fv) * np.where(fu < .34, .75 + .25 * roll, ss(0, .12, fu - .34) * ss(0, .12, 1 - fu + .03))
    a = ramp(rnd(ids, 3) * .6 + m * .4, '4c545c', '626b73', '7b858c') * (.85 + .3 * n)[..., None]; a = mix(a * .35, a, sh); return paint(a, h, .35), h, .55, 4.
@tex
def MARBLE():
    v = np.abs(noise(190, 2.4, 1, 60) - .5); m = noise(191, 2.2, 1, 12); n = noise(192, 1.4); vv = 1 - ss(0, .05, v); e, i, _, _ = bricks(4, 2, .002, 19, .5); b = ss(0, .006, e)
    a = mix(rgb('ece7dc'), rgb('d5cdbd'), m); a = mix(a, rgb('a69d90'), vv * .35); a = a * (.95 + .08 * n)[..., None]; a = mix(a * .6, a, b); return a, b * .6 + n * .1, .45, 1.6
@tex
def SOIL():
    d, e, i = vor(200, 500, 1); n = noise(201, 1.5); m = noise(202, 2.2, 1, 20); h = n * .7 + ss(.0, .02, e) * .25 * rnd(i, 3); a = ramp(n * .6 + m * .4, '4d3722', '6e5033', '8f6d49'); return paint(a, h, .6), h, .98, 3.
@tex
def HAY():
    g = noise(210, .9, 3, 256, 4, 1); g2 = noise(211, .9, 3, 256, 1, 4); h = np.maximum(g, g2); a = ramp(h, '8d6c2c', 'c9a04b', 'edcf7e'); return paint(a, h, .7), h, .95, 3.
def leaves(seed, n, cols, asp, cols2):
    # yapraklar: rastgele elips damgaları
    r = np.random.default_rng(seed); H = np.zeros((N, N), np.float32); A = np.tile(rgb(cols[0]) * .55, (N, N, 1)).astype(np.float32); ys, xs = np.mgrid[-26:27, -26:27]
    for k in range(n):
        cx, cy = r.integers(0, N, 2); t = r.random() * 6.283; L = r.uniform(12, 21); W = L * asp; z = k / n
        u = (xs * np.cos(t) + ys * np.sin(t)) / L; v = (-xs * np.sin(t) + ys * np.cos(t)) / W
        w = np.abs(v) / np.clip(1 - u * u, 1e-3, 1) ; m = (w < 1) & (np.abs(u) < 1)
        Y = (ys + cy) % N; X = (xs + cx) % N; hh = z * .7 + .3 * (1 - w) * 1.
        c = mix(rgb(cols[r.integers(len(cols))]), rgb(cols2), r.random() * .35) * (.55 + .5 * z); c = np.broadcast_to(c, m.shape + (3,)) * (1 - .22 * (np.abs(v) < .12) + .12 * (v > 0))[..., None]
        H[Y[m], X[m]] = hh[m]; A[Y[m], X[m]] = c[m]
    return np.clip(A, 0, 1), H
@tex
def LEAF():
    a, h = leaves(220, 2600, ['5f8a34', '77a13d', '4d7a30', '8bb04a'], .5, 'b5c860'); return paint(a, h, .3), h, .85, 2.6
def yuzey(seed, n, tilt=1., jag=.05, hi=60):
    """kırık taş yüzü: her hücre başka yöne yatan düz bir yüz -> (yükseklik, kenar uzaklığı, kimlik)"""
    r = np.random.default_rng(seed); g = int(np.sqrt(n)); p = np.stack(np.meshgrid(np.arange(g), np.arange(g)), -1).reshape(-1, 2).astype(float); p = ((p + .5 + (r.random(p.shape) - .5) * .95) / g) % 1
    wx, wy = noise(seed + 1, 2.2, 2, hi) - .5, noise(seed + 2, 2.2, 2, hi) - .5; q = np.stack([xx + wx * jag * 6 / g, yy + wy * jag * 6 / g], -1).reshape(-1, 2) % 1; d, i = cKDTree(p, boxsize=1).query(q, k=2); a, b = p[i[:, 0]], p[i[:, 1]]
    D = (q - a + .5) % 1 - .5; ab = (b - a + .5) % 1 - .5; L = np.linalg.norm(ab, axis=1); e = L / 2 - (D * ab).sum(1) / L; t = r.normal(size=(len(p), 2)) * tilt; h = r.random(len(p))[i[:, 0]] * .5 + (D * t[i[:, 0]]).sum(1) * g
    return h.reshape(N, N).astype(np.float32), (e * g).reshape(N, N).astype(np.float32), i[:, 0].reshape(N, N)
def tas(seed, big=12, mid=90, lil=600):
    """yontulmamış kaya: iri yüzler, küçük kırıklar, ince tane, tek tük derin çatlak -> (yükseklik, çatlak payı, iri yüz kimliği)"""
    h1, e1, i1 = yuzey(seed, big, .55); h2, e2, i2 = yuzey(seed + 10, mid, .5); h3, e3, i3 = yuzey(seed + 20, lil, .5); f = noise(seed + 30, 1.1, 6, 256); w = noise(seed + 31, 2.2, 1, 12); cr = np.maximum((1 - ss(0, .022, e1)) * ss(.4, .6, w), (1 - ss(0, .03, e2)) * ss(.6, .72, 1 - w) * .6)
    return h1 * .8 + h2 * (.2 + .3 * ss(.3, .55, w)) + h3 * .12 * ss(.35, .6, noise(seed + 32, 2.2, 1, 9)) + (f - .5) * .07 - cr * .22, cr, i1, f
@tex
def BARK():
    # boyuna derin yarıklar, aralarında pul pul kabuk
    w = (noise(230, 2.2, 1, 9) - .5) * .05; a1 = warp(noise(231, 1.2, 6, 60, 1, 6), w, 0); a2 = warp(noise(232, 1., 14, 120, 1, 5), w, 0); f = ss(.2, .4, a1) * (.55 + .45 * ss(.22, .42, a2)); pl = warp(noise(233, 1.5, 9, 90, 3, 1.2), w, 0); f = f * (.6 + .4 * ss(.2, .33, pl)); g = noise(234, .9, 8, 256, 1, 2.); h = f * .8 + g * .16
    a = ramp(g * .5 + noise(235, 2.2, 1, 9) * .55, '5a4634', '7d6650', '96836a', 'a39680'); a = mix(rgb('2c2119'), a, f ** 1.2); a = mix(a, a * np.array([.86, 1., .74], np.float32), ss(.6, .8, noise(236, 2.4, 1, 10)) * .35); return paint(a, h, .5), h, .93, 4.
@tex
def ROCK():
    h, cr, i, f = tas(240); m = noise(241, 2.3, 1, 14); a = ramp(np.clip(rnd(i, 4) * .4 + m * .5 + (f - .5) * .5 + .05, 0, 1), '6f6b64', '8d8980', 'a5a197', 'bab6aa'); a = mix(a, rgb('8f7f66'), ss(.58, .8, noise(244, 2.2, 1, 20)) * .35); a = mix(a, rgb('6d7358'), ss(.62, .8, noise(245, 1.8, 2, 60)) * .3); tb = noise(247, 1.7, 5, 60, 2.6, .5); a = a * (.9 + .2 * ss(.3, .7, tb))[..., None]; a = mix(a, a * .5, cr); return paint(a, h, .6), h + (tb - .5) * .16, .92, 5.
@tex
def ORE():
    # koyu, kırık kaya; içinden dallanan altın damarlar (gölgelendirici 27. katmanda sarı yeri metal sayar)
    h, cr, i, f = tas(250, 10, 80); m = noise(251, 2.3, 1, 14); a = ramp(np.clip(rnd(i, 5) * .4 + m * .5 + (f - .5) * .5 + .05, 0, 1), '4d453d', '675d51', '7f7466', '968a79'); a = mix(a, rgb('7a5634'), ss(.5, .75, noise(256, 2.2, 1, 20)) * .55); a = mix(a, a * .35, cr); a = paint(a, h, .8)
    _, e1, _ = yuzey(260, 9, 1., .1, 9); _, e2, _ = yuzey(263, 36, 1., .09, 14); q = noise(253, 2.2, 1, 6); q2 = noise(254, 2.2, 1, 8); r = noise(252, 2., 5, 50) - .5; wd = -.02 + .13 * ss(.36, .7, q) + r * .03; k1 = 1 - ss(wd - .012, wd + .004, e1); w2 = -.02 + .07 * ss(.42, .66, q2) + r * .03; k2 = 1 - ss(w2 - .015, w2 + .004, e2)
    d, _, i3 = vor(259, 260); R3 = rnd(i3, 9, .004, .022) * ss(.46, .6, q); sp = (1 - ss(R3 * .8, R3 + 1e-6, d + r * .008)) * (R3 > .003); g = np.clip(np.maximum(np.maximum(k1, k2), sp), 0, 1)
    gold = ramp(noise(257, 1., 5, 200), 'b9780f', 'f0ae22', 'ffd95a'); h2 = h * (1 - g * .4) + g * (.22 + .3 * noise(258, 1.7, 8, 60)); return mix(a, paint(gold, h2, .5), g), h2, np.clip(.94 - .62 * g, 0, 1), 5.
@tex
def CHAIN():
    s = 32; H = np.zeros_like(xx)
    for k, (ox, oy) in enumerate(((0, 0), (.5, .5))):
        u = (xx * s + ox) % 1 - .5; v = (yy * s + oy) % 1 - .5; r = np.sqrt(u * u + v * v); ring = np.clip(1 - np.abs(r - .4) / .15, 0, 1); H = np.maximum(H, ring * (.8 + .4 * (u if k else -u)))
    a = ramp(H, '34383c', '7f868c', 'cfd4d8'); return a, H, .42, 2.4
@tex
def LAMELLAR():
    rows, cols = 12, 16; r = np.floor(yy * rows).astype(int); fv = yy * rows % 1; u = xx * cols + (r % 2) * .5; fu = u % 1; ids = r * cols + np.floor(u).astype(int) % cols
    e = np.minimum(fu, 1 - fu); lace = (np.abs(fu - .5) < .1) & (np.abs(fv - .3) < .14); n = noise(261, 1.4); h = ss(0, .14, e) * .5 + fv * .5 + n * .06
    sh = ss(0, .12, e) * ss(0, .16, fv); a = ramp(rnd(ids, 2) * .5 + n * .5, 'a9a9a9', 'cfcfcf', 'ececec'); a = mix(a * .28, a, sh); a = mix(a, rgb('4a2a20'), lace * .9); return paint(a, h, .4), h, .5, 3.
@tex
def IZNIK():
    q = 4; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); a = np.tile(rgb('eef0ea'), (N, N, 1))
    pet = r - .2 * (1 + .35 * np.cos(8 * t)); a = mix(a, rgb('1d4f9c'), ss(.012, 0, pet)); a = mix(a, rgb('2aa6a6'), ss(.012, 0, r - .15)); a = mix(a, rgb('c23b2a'), ss(.012, 0, r - .08)); a = mix(a, rgb('f2efe2'), ss(.01, 0, r - .035))
    u2 = np.abs(np.abs(u) - .5); v2 = np.abs(np.abs(v) - .5); r2 = np.sqrt(u2**2 + v2**2); t2 = np.arctan2(v2, u2); p2 = r2 - .17 * (1 + .4 * np.cos(4 * t2)); a = mix(a, rgb('1b7f8c'), ss(.012, 0, p2)); a = mix(a, rgb('1a3f86'), ss(.012, 0, r2 - .08))
    ln = np.abs(np.abs(u) + np.abs(v) - .5); a = mix(a, rgb('1d4f9c'), ss(.014, .006, ln)); g = np.minimum(np.minimum(np.abs(u + .5), np.abs(.5 - u)), np.minimum(np.abs(v + .5), np.abs(.5 - v))); a = mix(a * .55, a, ss(0, .012, g))
    n = noise(271, 2, 1, 40); return a * (.92 + .12 * n)[..., None], ss(0, .015, g) * .5 + n * .1, .25, 1.4
@tex
def WINDOW():
    q = 4; u = (xx * q) % 1; v = (yy * q) % 1; e = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); ids = np.floor(xx * q).astype(int) + np.floor(yy * q).astype(int) * 4; fr = 1 - ss(.05, .09, e); n = noise(281, 2, 1, 30)
    a = ramp(rnd(ids, 5) * .6 + n * .4, '2c3a4a', '4b5f70', '8b9aa0'); a = mix(a, rgb('3d2a1c'), fr); return a, fr, .3, 2.
@tex
def RUMI():
    q = 3; u = (xx * q) % 1 - .5; v = (yy * q) % 1 - .5; r = np.sqrt(u * u + v * v); t = np.arctan2(v, u); def_ = np.abs(r - .3 - .07 * np.cos(6 * t)); f1 = ss(.024, .01, def_); f2 = ss(.02, .006, r - .12 * (1 + .5 * np.cos(6 * t)))
    u2 = np.abs(np.abs(u) - .5); v2 = np.abs(np.abs(v) - .5); r2 = np.sqrt(u2**2 + v2**2); f3 = ss(.02, .006, r2 - .1 * (1 + .45 * np.cos(8 * np.arctan2(v2, u2)))); g = np.clip(f1 + f2 + f3, 0, 1); n = noise(290, 1.4)
    a = mix(rgb('a8a49c'), rgb('ffe28a') * 1., g) * (.88 + .2 * n)[..., None]; return a, g * .5 + n * .2, .7, 1.2
@tex
def CARVED():
    a, h0, i = wood(300, 1, '4d321d', '74502f', '94693f'); s = 3; X = xx * s * 6.283; Y = yy * s * 6.283
    k = np.zeros_like(xx)
    for p, sg in ((0, 1), (np.pi, 1), (0, -1), (np.pi, -1)):
        d = np.abs(((xx * s + .23 * np.sin(Y + p) * sg + .25 * (sg > 0) + .5) % 1) - .5); over = .5 + .5 * np.cos(Y + p) * sg; k = np.maximum(k, ss(.085, .055, d) * (.6 + .4 * over)) 
    h = k * .9 + h0 * .12; a = mix(a * .45, a * 1.25, ss(.2, .6, k)); return paint(np.clip(a, 0, 1), h, .5), h, .75, 4.
@tex
def NEEDLE():
    g = np.maximum(warp(noise(310, .8, 6, 256, 1, 10), xx * 0, xx * 0), warp(noise(311, .8, 6, 256, 6, 1.4), 0 * xx, 0 * yy)); m = noise(312, 1.8, 2, 60); h = g * .6 + m * .6; a = ramp(h, '1f3a20', '3a5f30', '5c8443', '86a65c'); return paint(a, h, .7), h, .92, 3.
@tex
def SHOJI():
    u = xx * 4 % 1; v = yy * 3 % 1; e = np.minimum(np.minimum(u, 1 - u) / 4, np.minimum(v, 1 - v) / 3); fr = 1 - ss(.012, .017, e); n = noise(321, 1.6); a = mix(rgb('f3ead2') * (.94 + .08 * n)[..., None], rgb('3a2618'), fr); return a, fr, .9, 2.2
@tex
def COBBLE():
    d, e, i = vor(330, 121, .75); n = noise(331, 1.4); b = ss(.002, .02, e); h = b * (.6 + .3 * rnd(i, 3)) + n * .15; a = ramp(rnd(i, 4), '8c8577', 'a69e8d', 'b8af9c') * (.84 + .3 * n)[..., None]; a = mix(rgb('5e5443'), a, b); return paint(a, h, .5), h, .9, 3.4
@tex
def FLAT():
    n = noise(340, 1.8); return mix(rgb('f0f0f0'), rgb('dcdcdc'), n), n * .1, .85, .4
@tex
def LOGWALL():
    rows = 6; f = yy * rows % 1; r = np.floor(yy * rows).astype(int); g = noise(350, 1.2, 1, 256, 8, 1); m = noise(351, 2.2, 1, 40, 4, 1); rv = np.random.default_rng(35).random(rows)[r]; prof = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1))
    h = prof * .9 + g * .1; a = ramp(rv * .4 + g * .35 + m * .25, '5a3f28', '7e5b39', 'a17a4e') * (.45 + .6 * ss(0, .5, prof))[..., None]; return paint(a, h, .3), h, .85, 4.
@tex
def STRAWWALL():
    g = noise(360, 1., 4, 256, 3, 1); m = noise(361, 2.2, 1, 20); n = noise(362, 1.5); st = ss(.66, .74, g); a = ramp(m * .6 + n * .4, 'a88a5e', 'c4a677', 'd6bd90'); a = mix(a, rgb('e6cf8f'), st * .6); return paint(a, n + st * .3, .4), n * .6 + st * .25, .96, 1.8

@tex
def BLOSSOM():
    a, h = leaves(370, 2800, ['e4dcd8', 'f4eeea', 'cfc4c0', 'ffffff'], .72, 'ffffff'); return paint(a, h, .25), h, .9, 2.4
@tex
def SLATE():
    a, h, r, s = SHINGLE(); g = a.mean(-1, keepdims=True); n = noise(381, 2.2, 1, 30)[..., None]
    return np.clip(g / .42 * mix(rgb('55677f'), rgb('7f93a8'), n[..., 0]), 0, 1), h, .7, 3.4
@tex
def HUS():
    # huş kabuğu: ak, enine siyah gözenekler, dipte ve budaklarda yarık
    n = noise(560, 1.6, 2, 120, 5, 1); m = noise(561, 2.2, 1, 12); a = ramp(np.clip(m * .7 + n * .4 - .05, 0, 1), 'b9ae9e', 'dcd6ca', 'f3efe6', 'fbf9f4'); s1 = ss(.8, .84, noise(563, 1.5, 4, 80, 2.4, .5)); s2 = ss(.83, .87, noise(564, 1.7, 2, 40, 1.8, .6)); k = np.clip(s1 * .85 + s2, 0, 1)
    a = mix(a, rgb('d8b896'), ss(.62, .8, noise(565, 1.9, 3, 60, 3, 1)) * .4); a = mix(a, rgb('2b2622'), k); h = .6 + n * .25 - k * .35; return a, h, .8, 2.4
@tex
def PALMIYE():
    # hurma gövdesi: üst üste binen kesik yaprak dipleri
    X = xx * 6; r = 8; Y = yy * r; R = np.floor(Y).astype(int); X = X + (R % 2) * .5; u = X % 1 - .5; v = Y % 1; id_ = (np.floor(X).astype(int) % 6) + R % r * 6; e = .62 - np.abs(u) * 1.15 - v * .3; k = ss(0, .07, e); f = noise(571, 1.2, 4, 256, 1, 4); h = k * (.35 + .55 * (1 - v)) + f * .2
    a = ramp(np.clip(rnd(id_, 7) * .45 + f * .6, 0, 1), '6e5a44', '8f7a5e', 'ab9878') * (.62 + .5 * (1 - v))[..., None]; a = mix(rgb('33281d'), a, k); return paint(a, h, .5), h, .92, 4.

G = {}
def ter(f): G[f.__name__] = f; return f
def grassy(seed, *cols, dry='9a8c4c', dryamt=.4):
    # kısa ot darbeleri
    r = np.random.default_rng(seed); H = np.zeros((N, N), np.float32); I = np.zeros((N, N), np.float32); 
    for k in range(9000):
        cx, cy = r.integers(0, N, 2); a = -1.57 + r.normal() * .75; L = r.integers(9, 22); z = k / 9000; cv = r.random(); t = np.arange(L); bend = r.normal() * .02
        X = (cx + t * np.cos(a) + bend * t * t).astype(int) % N; Y = (cy + t * np.sin(a)).astype(int) % N; hh = (z * .5 + .5 * t / L); H[Y, X] = hh; I[Y, X] = cv; H[Y, (X + 1) % N] = hh * .92; I[Y, (X + 1) % N] = cv
    m = noise(seed + 1, 2.2, 1, 14); f = ss(.5, .85, m); a = ramp(I * .55 + m * .45, *cols) * (.5 + .62 * H)[..., None]; a = mix(a, rgb(dry) * (.6 + .5 * H)[..., None], f * dryamt); return a, H + m * .3
@ter
def GRASS(): a, h = grassy(500, '4f7a2c', '638c33', '7ba23e'); return a, h, 2.2
@ter
def STEPPE(): a, h = grassy(510, '9c8f4b', 'b3a259', 'c4b26c', dry='c2a56b', dryamt=.5); return a, h, 2.2
@ter
def DIRT():
    d, e, i = vor(520, 900, 1); n = noise(521, 1.5); m = noise(522, 2.3, 1, 14); st = (rnd(i, 3) > .84) * ss(.003, .01, e); h = n * .55 + st * .4 + m * .2; a = ramp(n * .5 + m * .5, '7c5f3f', '9a7a52', 'b39268'); a = mix(a, rgb('94846c') * (.75 + .35 * n)[..., None], st * .75); return paint(a, h, .6), h, 3.
@ter
def SAND():
    w = noise(530, 2.4, 1, 20); n = noise(531, 1.2); rip = .5 + .5 * np.sin((yy * 9 + w * .9) * 6.283); f = noise(532, .6, 20, 256); h = rip * .16 + n * .5 + f * .3; a = ramp(rip * .06 + n * .44 + w * .5, 'b99c6c', 'cdb285', 'dcc59a'); return paint(a, h, .2), h, 1.5
@ter
def CLIFF():
    n = noise(540, 1.8, 1, 256, .6, 2.2); d, e, i = vor(541, 40, 1, 1.6); m = noise(542, 2.3, 1, 20); e = warp(e, (n - .5) * .12, (m - .5) * .1); c = ss(0, .02, e); h = n * .7 + rnd(i, 3) * .5 + c * .25; a = ramp(n * .5 + rnd(i, 5) * .5, '7a7062', '978b79', 'b3a691'); a = mix(a * .5, a, c); return paint(a, h, .7), h, 4.5
@ter
def SNOW():
    m = noise(550, 2.4, 1, 24); n = noise(551, 1., 8, 256); a = ramp(m * .8 + n * .2, 'cddbe8', 'e6eef5', 'fbfdff'); return a, m * .9 + n * .1, 1.6
@ter
def FOREST():
    a, h = leaves(560, 1500, ['6b4f2a', '87663a', '5a4526', '7a6a35'], .42, '9c7c45'); g = noise(561, 1.8, 2, 90); a2, h2 = grassy(562, '3f5a26', '4f6c2c', '5f7a35'); t = ss(.45, .62, g); return mix(a, a2, t), h * (1 - t) + h2 * t, 2.4
@ter
def PEBBLE():
    d, e, i = vor(570, 330, 1); n = noise(571, 1.4); b = ss(.001, .013, e); h = b * (.5 + .5 * rnd(i, 4)); a = ramp(rnd(i, 6), '8c8678', 'a8a191', '777468', 'c3bba8') * (.85 + .25 * n)[..., None]; a = mix(rgb('8a775a') * .8, a, b); return paint(a, h, .5), h, 3.2
@ter
def FURROW():
    f = yy * 6 % 1; n = noise(580, 1.5); rid = .5 + .5 * np.cos(f * 6.283); h = rid * .9 + n * .4; a = ramp(rid * .55 + n * .45, '4a3421', '6d4e31', '8c6a45'); return paint(a, h, .5), h, 3.6
@ter
def MOSS():
    a, h = grassy(590, '55722f', '6a8538', '86994a', dry='7d7a52', dryamt=.6); return a, h, 2.

def norm(h, s):
    h = h.astype(np.float32); dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s * 2; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s * 2; l = np.sqrt(dx * dx + dy * dy + 1); return -dx / l * .5 + .5, -dy / l * .5 + .5
def job(k):
    kind, n = k
    if n not in T and n not in G: import textures2; T.update(textures2.T2())
    if kind == 'M':
        a, h, r, s = T[n](); 
        if np.isscalar(r): r = np.clip(r + (.5 - h.clip(0, 1)) * .12, 0, 1)
        third = r
    else:
        a, h, s = G[n](); third = (h - h.min()) / (h.max() - h.min())
    nx, ny = norm(gaussian_filter(h, .7, mode='wrap'), s * 1.6)
    return (np.clip(a, 0, 1) * 255).astype(np.uint8), (np.clip(np.stack([nx, ny, third], -1), 0, 1) * 255).astype(np.uint8)
if __name__ == '__main__':
    import textures2; T.update(textures2.tex.__globals__['T']); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    jobs = [('M', n) for n in mats.NAMES] + [('T', n) for n in mats.TERRAIN]
    with ProcessPoolExecutor(4) as ex: res = list(ex.map(job, jobs))
    def grid(items, cols, name, q):
        rows = -(-len(items) // cols); im = np.zeros((rows * N, cols * N, 3), np.uint8)
        for i, a in enumerate(items): r, c = divmod(i, cols); im[r*N:(r+1)*N, c*N:(c+1)*N] = a
        Image.fromarray(im).save(f'{out}/{name}.webp', quality=q, method=4); return im
    m = len(mats.NAMES)
    a = grid([r[0] for r in res[:m]], 8, 'mat_a', 86); grid([r[1] for r in res[:m]], 8, 'mat_n', 88)
    b = grid([r[0] for r in res[m:]], 5, 'ter_a', 88); grid([r[1] for r in res[m:]], 5, 'ter_n', 88)
    if len(sys.argv) > 2:
        Image.fromarray(a).resize((1600, 1600)).save(sys.argv[2] + '/sheet_mat.jpg'); Image.fromarray(b).resize((1500, 600)).save(sys.argv[2] + '/sheet_ter.jpg')
