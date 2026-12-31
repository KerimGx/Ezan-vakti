"""Heykel: uzaklık alanı (SDF) ile karakter modelleme.
Şekiller -> ızgara -> yüksek ayrıntılı yüzey -> sadeleştirilmiş ağ + UV + dokular (renk/ışıma, normal/parlaklık) + kemik ağırlıkları."""
import numpy as np, json, struct, os, sys
from scipy.ndimage import map_coordinates
V = lambda *a: np.array(a, float)

# ---------- iskelet
BONES = ['hips','spine','chest','neck','head','clavL','armL','foreL','handL','clavR','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR','cU','cL1','cR1','cL2','cR2','propA','propB']
PARENT = [-1,0,1,2,3,2,5,6,7,2,9,10,11,0,13,14,0,16,17,2,19,19,20,21,0,4]
BI = {b: i for i, b in enumerate(BONES)}
ARM_A = np.radians(42)
def skeleton(H=1.8, leg=1, torso=1, arm=1, sh=1, hip=1, neck=1, head=1):
    s = H / 1.8; J = {}
    hy = .93 * s * leg; J['hips'] = V(0, hy + .02 * s, 0); J['spine'] = J['hips'] + V(0, .13, -.01) * s * torso; J['chest'] = J['spine'] + V(0, .19, -.01) * s * torso
    J['neck'] = J['chest'] + V(0, .235, -.005) * s * torso; J['head'] = J['neck'] + V(0, .085, .015) * s * neck
    for S, g in (('L', 1), ('R', -1)):
        J['clav' + S] = J['chest'] + V(g * .05, .185 * torso, 0) * s; J['arm' + S] = J['chest'] + V(g * .185 * sh, .175 * torso, -.005) * s
        d = V(g * np.sin(ARM_A), -np.cos(ARM_A), 0); J['fore' + S] = J['arm' + S] + d * .285 * s * arm; J['hand' + S] = J['fore' + S] + d * .255 * s * arm
        J['thigh' + S] = V(g * .095 * hip * s, hy, 0); J['shin' + S] = V(g * .1 * hip * s, hy * .535, .012 * s); J['foot' + S] = V(g * .105 * hip * s, .085 * s, -.015 * s)
    J['cU'] = J['chest'] + V(0, .16, -.1) * s; y1 = J['cU'][1] - .45 * s; y2 = y1 - .42 * s
    for S, g in (('L', 1), ('R', -1)): J['c' + S + '1'] = V(g * .16 * s, y1, -.17 * s); J['c' + S + '2'] = V(g * .19 * s, y2, -.2 * s)
    J['propA'] = J['hips'] + V(.17, -.02, .06) * s; J['propB'] = J['head'] + V(0, .1, -.1) * s
    return J

# ---------- gürültü
def _h(x, y, z, s=0):
    n = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 1274126177).astype(np.int64) & 0xffffffff; n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff; return ((n ^ (n >> 16)) & 0xffff) / 65535.0
def noise(p, f=1, s=0):
    q = p * f; i = np.floor(q).astype(np.int64); r = q - i; u = r * r * (3 - 2 * r); x, y, z = i[..., 0], i[..., 1], i[..., 2]; a, b, c = u[..., 0], u[..., 1], u[..., 2]
    L = lambda A, B, t: A + (B - A) * t
    return L(L(L(_h(x, y, z, s), _h(x + 1, y, z, s), a), L(_h(x, y + 1, z, s), _h(x + 1, y + 1, z, s), a), b), L(L(_h(x, y, z + 1, s), _h(x + 1, y, z + 1, s), a), L(_h(x, y + 1, z + 1, s), _h(x + 1, y + 1, z + 1, s), a), b), c)
def fbm(p, f=1, o=3, s=0):
    v = 0; a = .5; t = 0
    for i in range(o): v = v + a * noise(p, f, s + i * 7); t += a; a *= .5; f *= 2.07
    return v / t
def rotm(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)

# ---------- şekiller: her biri f(p)->uzaklık, bb=(lo,hi)
class P:  # prim
    def __init__(s, f, lo, hi, mat, bone, op='u', k=.02, wk=.03, disp=None, wf=None): s.f, s.lo, s.hi, s.mat, s.bone, s.op, s.k, s.wk, s.disp, s.wf = f, np.array(lo, float), np.array(hi, float), mat, bone, op, k, wk, disp, wf
    def d(s, p):
        v = s.f(p)
        return v + s.disp(p) if s.disp is not None else v
class Model:
    def __init__(s, J, mats, H=1.8): s.J, s.m, s.pr, s.H = J, mats, [], H; s.sc = H / 1.8
    def add(s, f, lo, hi, mat, bone, **o): p = P(f, lo, hi, mat, bone, **o); s.pr.append(p); return p
    def cap(s, a, b, ra, rb, mat, bone, **o):  # konik kapsül
        a, b = np.array(a, float), np.array(b, float); ba = b - a; L2 = max(1e-9, ba @ ba); r = max(ra, rb)
        def f(p): t = np.clip(((p - a) @ ba) / L2, 0, 1); return np.linalg.norm(p - a - t[..., None] * ba, axis=-1) - (ra + (rb - ra) * t)
        return s.add(f, np.minimum(a, b) - r, np.maximum(a, b) + r, mat, bone, **o)
    def ell(s, c, r, mat, bone, rot=None, **o):
        c, r = np.array(c, float), np.array(r, float) * np.ones(3); R = rotm(*rot) if rot is not None else None; m = r.max()
        def f(p):
            q = p - c
            if R is not None: q = q @ R
            k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
        return s.add(f, c - m, c + m, mat, bone, **o)
    def box(s, c, h, rd, mat, bone, rot=None, taper=0, **o):
        c, h = np.array(c, float), np.array(h, float); R = rotm(*rot) if rot is not None else None; m = np.linalg.norm(h) + rd
        def f(p):
            q = p - c
            if R is not None: q = q @ R
            if taper: q = q.copy(); g = 1 + taper * q[..., 1] / h[1]; q[..., 0] /= g; q[..., 2] /= g
            q = np.abs(q) - h + rd; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - rd
        return s.add(f, c - m * 1.3, c + m * 1.3, mat, bone, **o)
    def tor(s, c, R0, r, mat, bone, rot=None, sq=(1, 1), **o):  # halka (y ekseni)
        c = np.array(c, float); R = rotm(*rot) if rot is not None else None; m = R0 * max(sq) + r
        def f(p):
            q = p - c
            if R is not None: q = q @ R
            g = np.sqrt((q[..., 0] / sq[0]) ** 2 + (q[..., 2] / sq[1]) ** 2) - R0; return np.sqrt((g * min(sq)) ** 2 + q[..., 1] ** 2) - r
        return s.add(f, c - m, c + m, mat, bone, **o)
    def horn(s, pts, r0, r1, mat, bone, n=10, **o):  # Bezier eğrisi boyunca incelen
        pts = [np.array(q, float) for q in pts]
        def bz(t):
            q = pts
            while len(q) > 1: q = [q[i] * (1 - t) + q[i + 1] * t for i in range(len(q) - 1)]
            return q[0]
        c = np.array([bz(i / n) for i in range(n + 1)]); rr = r0 + (r1 - r0) * np.linspace(0, 1, n + 1)
        def f(p):
            d = None
            for i in range(n):
                a, ba = c[i], c[i + 1] - c[i]; t = np.clip(((p - a) @ ba) / max(1e-9, ba @ ba), 0, 1); e = np.linalg.norm(p - a - t[..., None] * ba, axis=-1) - (rr[i] + (rr[i + 1] - rr[i]) * t); d = e if d is None else np.minimum(d, e)
            return d
        m = max(r0, r1); return s.add(f, c.min(0) - m, c.max(0) + m, mat, bone, **o)
    def shell(s, c, r, th, mat, bone, cut, rot=None, **o):  # elipsoid kabuk, cut(p,q)->uzaklık (kesişim)
        c, r = np.array(c, float), np.array(r, float) * np.ones(3); R = rotm(*rot) if rot is not None else None; m = r.max() + th
        def f(p):
            q = p - c
            if R is not None: q = q @ R
            k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); d = np.abs(k0 * (k0 - 1) / np.maximum(k1, 1e-6)) - th; return np.maximum(d, cut(q))
        return s.add(f, c - m, c + m, mat, bone, **o)
    def skirt(s, y0, y1, r0, r1, mat, bone='etek', folds=9, fd=.02, sq=(1, .85), c=(0, 0), hem=.04, th=None, seed=1, pw=1.0, open_=None, **o):  # etek/cübbe: y0 üst, y1 alt
        c = np.array(c, float); R = max(r0, r1) * max(sq) + fd * 2 + .02
        def f(p):
            x, z = (p[..., 0] - c[0]) / sq[0], (p[..., 2] - c[1]) / sq[1]; y = p[..., 1]; t = np.clip((y0 - y) / (y0 - y1), 0, 1); a = np.arctan2(x, z); rr = r0 + (r1 - r0) * t ** pw; w = fd * t ** .7
            rr = rr + w * (np.sin(a * folds + np.sin(a * 2 + seed) * 1.3 + t * 1.2) * .75 + np.sin(a * folds * 2.1 + seed * 3) * .3); g = np.sqrt(x * x + z * z); d = (g - rr) * .8
            hm = y1 + hem * (noise(np.stack([np.cos(a) * 3, np.sin(a) * 3, a * 0], -1), 2.2, seed) * 2 - 1) + hem * .5 * np.sin(a * folds * 1.7 + seed)
            if th: d = np.abs(d) - th
            d = np.maximum(d, np.maximum(y - y0, hm - y))
            if open_: d = np.maximum(d, open_[0] - np.abs(np.arctan2(np.sin(a - open_[1]), np.cos(a - open_[1]))) * g * 1)
            return d
        return s.add(f, V(c[0] - R, y1 - hem * 2, c[1] - R), V(c[0] + R, y0 + .01, c[1] + R), mat, bone, wf='etek' if bone == 'etek' else None, **o)
    def cape(s, y0, y1, w0, w1, z0, z1, mat, th=.012, folds=5, fd=.03, hem=.07, seed=2, curve=.35, bone='pelerin', **o):  # pelerin (arka)
        W = max(w0, w1) + .05
        def f(p):
            x, y, z = p[..., 0], p[..., 1], p[..., 2]; t = np.clip((y0 - y) / (y0 - y1), 0, 1); w = w0 + (w1 - w0) * t; u = np.clip(x / w, -1.2, 1.2); zz = z0 + (z1 - z0) * t ** .8 + curve * w0 * u * u * (1 - t * .55); zz = zz + fd * (.25 + t) * np.sin(u * np.pi * folds + np.sin(t * 3 + seed) * .8) * .8 + fd * .4 * np.sin(u * folds * 7 + seed)
            hm = y1 + hem * (noise(np.stack([x * 0, x * 1, x * 0], -1), 9 / s.sc, seed) * 2 - 1) + hem * .6 * np.abs(np.sin(u * 5 + seed)); d = np.abs(z - zz) * .72 - th * (1.15 - t * .4); return np.maximum(d, np.maximum(np.maximum(y - y0, hm - y), np.abs(x) - w))
        return s.add(f, V(-W, y1 - hem * 2.5, min(z0, z1) - fd * 2 - .06), V(W, y0 + .02, max(z0, z1) + curve * w0 * 1.6 + fd * 2 + .04), mat, bone, wf='pelerin', **o)

    # ---------- ızgara
    def grid(s, h):
        lo = np.min([p.lo for p in s.pr if p.op == 'u'], 0) - 4 * h; hi = np.max([p.hi for p in s.pr if p.op == 'u'], 0) + 4 * h; lo[1] = max(lo[1], getattr(s, 'taban', -.03) * s.sc); n = np.ceil((hi - lo) / h).astype(int) + 1; s.glo, s.gh, s.gn = lo, h, n; D = np.full(n, 1.0, np.float32)
        ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]
        for q in s.pr:
            if q.op == 'paint': continue
            m = max(q.k * 1.5, 3 * h) + (.03 * s.sc if q.disp is not None else 0); a = np.clip(np.floor((q.lo - m - lo) / h).astype(int), 0, n - 1); b = np.clip(np.ceil((q.hi + m - lo) / h).astype(int) + 1, 1, n)
            if np.any(b <= a): continue
            sl = tuple(slice(a[i], b[i]) for i in range(3)); X = np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)], indexing='ij'), -1); d = q.d(X).astype(np.float32)
            if q.op == 'u': D[sl] = smin(D[sl], d, q.k) if q.k > 0 else np.minimum(D[sl], d)
            else: D[sl] = -smin(-D[sl], d, max(q.k, 1e-4))
        s.D = D
    def sd(s, p, o=1): return map_coordinates(s.D, ((p - s.glo) / s.gh).T, order=o, mode='nearest')
    def grad(s, p, e=None):
        e = e or s.gh; g = np.stack([s.sd(p + np.eye(3)[i] * e) - s.sd(p - np.eye(3)[i] * e) for i in range(3)], -1); return g / np.maximum(np.linalg.norm(g, axis=-1, keepdims=True), 1e-6)

    # ---------- malzeme ve ağırlık
    def which(s, p):
        best = np.full(len(p), 1e9); idx = np.zeros(len(p), int); mg = .035 * s.sc
        for i, q in enumerate(s.pr):
            if q.op == 'sub' and q.mat is None: continue
            m = np.all((p > q.lo - mg) & (p < q.hi + mg), -1)
            if not m.any(): continue
            d = q.d(p[m])
            if q.op == 'u': dd = d
            elif q.op == 'sub': dd = np.where(np.abs(d) < s.gh * 1.6, -.02 * s.sc, 1e9)
            else: dd = np.where(d < 0, -1 - i * 1e-3, 1e9)
            w = np.where(m)[0]; c = dd < best[w]; best[w[c]] = dd[c]; idx[w[c]] = i
        return idx
    def legw(s, p, W):
        J = s.J; g = np.clip(p[:, 0] / (.11 * s.sc) * .5 + .5, 0, 1); g = g * g * (3 - 2 * g); y = p[:, 1]; hy, ky = J['thighL'][1], J['shinL'][1]; u = np.clip((hy + .06 * s.sc - y) / (.22 * s.sc), 0, 1); k = np.clip((ky + .12 * s.sc - y) / (.3 * s.sc), 0, 1) * .75
        W[:, BI['hips']] += 1 - u * .82; 
        for S, gg in (('L', g), ('R', 1 - g)): W[:, BI['thigh' + S]] += u * .82 * gg * (1 - k); W[:, BI['shin' + S]] += u * .82 * gg * k
    def capew(s, p, W):
        J = s.J; g = np.clip(p[:, 0] / (.34 * s.sc) * .5 + .5, 0, 1); g = g * g * (3 - 2 * g); y = p[:, 1]; a = np.clip((J['cU'][1] + .02 - y) / (.2 * s.sc), 0, 1); b = np.clip((J['cL1'][1] + .1 * s.sc - y) / (.24 * s.sc), 0, 1); c = np.clip((J['cL2'][1] + .1 * s.sc - y) / (.24 * s.sc), 0, 1)
        W[:, BI['chest']] += (1 - a); W[:, BI['cU']] += a * (1 - b)
        for S, gg in (('L', g), ('R', 1 - g)): W[:, BI['c' + S + '1']] += a * b * (1 - c) * gg; W[:, BI['c' + S + '2']] += a * b * c * gg
    def weights(s, p):
        W = np.zeros((len(p), len(s.J_names()))); own = s.which(p); U = [i for i, q in enumerate(s.pr) if q.op == 'u']; ds = {}
        for i in U:
            q = s.pr[i]; m = np.all((p > q.lo - .12 * s.sc) & (p < q.hi + .12 * s.sc), -1); d = np.full(len(p), 1.0); d[m] = q.d(p[m]) if m.any() else 1; ds[i] = d
        near = np.array([ds[i] for i in U]); oi = np.argmin(near, 0)
        for kk, i in enumerate(U):
            m = oi == kk
            if not m.any(): continue
            q = s.pr[i]; pp = p[m]; w = np.zeros((m.sum(), W.shape[1]))
            if q.wf == 'etek': s.legw(pp, w)
            elif q.wf == 'pelerin': s.capew(pp, w)
            elif callable(q.wf): q.wf(pp, w)
            elif q.wk <= 0: w[:, BI2(s, q.bone)] = 1
            else:  # yumuşak: yakın komşu şekillerin kemikleri
                for j in U:
                    r = s.pr[j]
                    if r.wk <= 0 or r.wf is not None: continue
                    dj = ds[j][m]; g = np.exp(-np.maximum(dj - ds[i][m], 0) / (min(q.wk, r.wk) * s.sc)); g[dj > .09 * s.sc] = 0; w[:, BI2(s, r.bone)] = np.maximum(w[:, BI2(s, r.bone)], g)
            W[m] = w
        W /= np.maximum(W.sum(1, keepdims=True), 1e-6); return W
    def J_names(s): return BONES if not hasattr(s, 'bones') else s.bones
def BI2(s, b): return (s.J_names()).index(b)

# ---------- malzeme ayrıntısı: (renk çarpanı, mikro yükseklik, parlaklık değişimi)
def detail(kind, p, sc):
    q = p / sc
    if kind == 'kumas': n = fbm(q, 9, 3, 1); w = np.sin(q[:, 1] * 520 + n * 8) * np.sin((q[:, 0] + q[:, 2]) * 520) * .5 + .5; return .72 + n * .55, w * .0011 + n * .006, (n - .5) * .1
    if kind == 'metal': n = fbm(q, 14, 4, 2); sc_ = noise(q * np.array([1, 9, 1]), 38, 3); r = np.clip((fbm(q, 7, 3, 9) - .56) * 6, 0, 1); return (.75 + n * .45) * (1 - r * .45), n * .005 - (sc_ > .78) * .0014 - r * .002, sc_ * .15 - r * .4
    if kind == 'deri': n = fbm(q, 22, 4, 4); c = np.abs(noise(q, 60, 5) - .5) * 2; return .7 + n * .55, n * .006 + c * .0022, c * .12
    if kind == 'et': n = fbm(q, 10, 4, 6); v = np.clip(1 - np.abs(fbm(q, 7, 2, 12) - .5) * 16, 0, 1); return .72 + n * .5 - v * .22, n * .005 + v * .0025, n * .12
    if kind == 'kemik': n = fbm(q, 16, 4, 7); c = np.clip(1 - np.abs(fbm(q, 9, 3, 13) - .5) * 26, 0, 1); return .74 + n * .45 - c * .4, n * .004 - c * .003, n * .1
    if kind == 'tas': n = fbm(q, 8, 5, 8); c = np.clip(1 - np.abs(fbm(q, 5, 3, 14) - .5) * 20, 0, 1); return .6 + n * .75 - c * .4, n * .014 - c * .006, n * .06
    if kind == 'kabuk': n = fbm(q * np.array([1, .22, 1]), 30, 4, 9); return .45 + n * 1.0, n * .017, 0 * n
    if kind == 'tuz': n = fbm(q, 24, 3, 10); g = (noise(q, 70, 5) > .62) * 1.; return .75 + n * .45 + g * .2, n * .009 + g * .003, g * .35
    if kind == 'buz': n = fbm(q, 8, 4, 11); c = np.clip(1 - np.abs(fbm(q, 6, 3, 15) - .5) * 14, 0, 1); return .75 + n * .4 + c * .35, n * .007 - c * .003, .15 + c * .2
    if kind == 'tuy': n = fbm(q * np.array([1, .25, 1]), 60, 3, 9); return .55 + n * .9, n * .012, 0 * n
    n = fbm(q, 12, 3, 1); return .85 + n * .3, n * .002, 0 * n

def shade(M, p, n):
    """yüzey noktaları için renk, ışıma, parlaklık ve ayrıntılı normal"""
    sc = M.sc; idx = M.which(p); col = np.zeros((len(p), 3)); em = np.zeros(len(p)); gl = np.zeros(len(p)); N = n.copy(); hgt = lambda k, q: detail(k, q, sc)[1] * sc
    ao = np.zeros(len(p)); W = 0
    for h, w in ((.012, 1.), (.03, .9), (.07, .7), (.14, .45)): d = M.sd(p + n * h * sc); ao += w * np.clip(d / (h * sc), 0, 1); W += w
    ao = np.clip(ao / W, 0, 1) ** 1.25; e = .013 * sc; cv = (M.sd(p + n * e) + 0 - e); lap = sum(M.sd(p + np.eye(3)[i] * e) + M.sd(p - np.eye(3)[i] * e) for i in range(3)) - 6 * M.sd(p); cu = np.clip(lap / e * 1.1, -1, 1)
    grime = np.clip((.45 - fbm(p / sc, 3.1, 3, 21)) * 2, 0, 1); low = np.clip(.35 - p[:, 1] / M.H, 0, .35)
    for i in np.unique(idx):
        m = idx == i; q = M.pr[i]; mt = M.m[q.mat]; k = mt.get('d', 'duz'); c, h, g = detail(k, p[m], sc); base = np.array(mt['c'], float) / 255; base = base ** 2.2; ed = np.clip(cu[m], 0, 1); cvv = np.clip(-cu[m], 0, 1)
        cc = base[None] * c[:, None]
        if 'c2' in mt: b2 = (np.array(mt['c2'], float) / 255) ** 2.2; t = np.clip((fbm(p[m] / sc, mt.get('f2', 4), 3, 33) - .45) * 4, 0, 1)[:, None]; cc = cc * (1 - t) + b2[None] * c[:, None] * t
        if 'gy' in mt: b2 = (np.array(mt['gy'][2], float) / 255) ** 2.2; t = np.clip((p[m][:, 1] - mt['gy'][0] * sc) / ((mt['gy'][1] - mt['gy'][0]) * sc), 0, 1)[:, None]; cc = cc * (1 - t) + b2[None] * c[:, None] * t
        wear = mt.get('w', .35 if k == 'metal' else .18); cc = cc * (1 + ed[:, None] * wear * 2.6) + ed[:, None] * wear * .10; cc = cc * (1 - cvv[:, None] * .55); cc = cc * (1 - grime[m][:, None] * mt.get('g', .4)) * (1 - low[m][:, None] * 1.1); a = ao[m][:, None]; em_ = mt.get('e', 0)
        cc = cc * (1 if em_ > .5 else (.16 + .84 * a)); col[m] = cc; ex = em_ * np.ones(m.sum())
        if mt.get('ek'): ex = ex * np.clip((fbm(p[m] / sc, mt['ek'], 3, 41) - .5) * 7, 0, 1) if mt['ek'] > 0 else ex * np.clip(1 - np.abs(fbm(p[m] / sc, -mt['ek'], 3, 41) - .5) * 15, 0, 1)
        if mt.get('ec') is not None: t = np.clip(ex, 0, 1)[:, None]; col[m] = col[m] * (1 - t) + ((np.array(mt['ec'], float) / 255) ** 2.2)[None] * t
        em[m] = ex; gl[m] = np.clip(mt.get('r', .25) + g + ed * .15, .02, 1) * (.4 + .6 * a[:, 0])
        E = .0016 * sc; gr = np.stack([hgt(k, p[m] + np.eye(3)[j] * E) - hgt(k, p[m] - np.eye(3)[j] * E) for j in range(3)], -1) / (2 * E); gr = gr * mt.get('b', 1.); nn = n[m]; gr = gr - (gr * nn).sum(-1, keepdims=True) * nn; q2 = nn - gr * .9; N[m] = q2 / np.linalg.norm(q2, axis=-1, keepdims=True)
    return np.clip(col, 0, 1) ** (1 / 2.2), np.clip(em, 0, 1), gl, N

# ---------- ağ üretimi ve doku pişirme
def build(M, out, h=.0085, tris=6000, tex=512, flat=False):
    from skimage.measure import marching_cubes; import fast_simplification, xatlas; from PIL import Image
    M.grid(h * M.sc); v, f, _, _ = marching_cubes(M.D, 0); v = v * M.gh + M.glo; f = f[:, ::-1]
    # küçük kopuk parçaları at
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); nc, lb = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(v), len(v))), directed=False); cnt = np.bincount(lb); keep = cnt[lb] > 60; f = f[keep[f].all(1)]; mp = np.cumsum(keep) - 1; v = v[keep]; f = mp[f]
    v2, f2 = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tris, agg=4); v2 = v2.astype(float); g = np.cross(v2[f2[:, 1]] - v2[f2[:, 0]], v2[f2[:, 2]] - v2[f2[:, 0]]); f2 = f2[np.linalg.norm(g, axis=1) > 1e-10]
    # yön kontrolü
    c = v2[f2].mean(1); nr = np.cross(v2[f2[:, 1]] - v2[f2[:, 0]], v2[f2[:, 2]] - v2[f2[:, 0]])
    if (nr * M.grad(c)).sum(-1).mean() < 0: f2 = f2[:, ::-1]
    at = xatlas.Atlas(); at.add_mesh(v2.astype(np.float32), f2.astype(np.uint32)); co = xatlas.ChartOptions(); co.max_iterations = 1; po = xatlas.PackOptions(); po.resolution = tex; po.padding = 3; po.bilinear = True; at.generate(co, po); vm, idx, uv = at[0]; pos = v2[vm]; nrm = M.grad(pos, M.gh * 1.3)
    # texel -> yüzey noktası
    T = tex; P3 = np.zeros((T, T, 3)); N3 = np.zeros((T, T, 3)); TA = np.zeros((T, T, 3)); BA = np.zeros((T, T, 3)); mask = np.zeros((T, T), bool); uvp = uv * T
    for t in idx:
        a, b, c = uvp[t]; x0, x1 = int(max(0, np.floor(min(a[0], b[0], c[0]) - 1))), int(min(T - 1, np.ceil(max(a[0], b[0], c[0]) + 1))); y0, y1 = int(max(0, np.floor(min(a[1], b[1], c[1]) - 1))), int(min(T - 1, np.ceil(max(a[1], b[1], c[1]) + 1))); det = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(det) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5); w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / det; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / det; w0 = 1 - w1 - w2; tol = .7 / max(1, np.sqrt(abs(det))); inn = (w0 > -tol) & (w1 > -tol) & (w2 > -tol)
        if not inn.any(): continue
        A = np.stack([w0, w1, w2], -1)[inn]; yy, xx = np.where(inn); yy += y0; xx += x0; st = mask[yy, xx] & ((A < 0).any(1)); A, yy, xx = A[~st], yy[~st], xx[~st]
        P3[yy, xx] = A @ pos[t]; nn = A @ nrm[t]; nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9); N3[yy, xx] = nn; e1, e2 = pos[t[1]] - pos[t[0]], pos[t[2]] - pos[t[0]]; s0, s1 = uv[t[1]] - uv[t[0]], uv[t[2]] - uv[t[0]]; q1, q0 = np.cross(e2, nn), np.cross(nn, e1); TT = q1 * s0[0] + q0 * s1[0]; BB = q1 * s0[1] + q0 * s1[1]; dm = np.sqrt(np.maximum((TT ** 2).sum(-1), (BB ** 2).sum(-1)))[:, None] + 1e-12; TA[yy, xx] = TT / dm; BA[yy, xx] = BB / dm; mask[yy, xx] = True
    p = P3[mask]; n0 = N3[mask]
    for _ in range(3): p = p - M.grad(p) * np.clip(M.sd(p), -.03 * M.sc, .03 * M.sc)[:, None]
    n = M.grad(p, M.gh * .8); bad = (n * n0).sum(-1) < .1; n[bad] = n0[bad]; col, em, gl, nd = shade(M, p, n)
    tn = np.stack([(nd * TA[mask]).sum(-1), (nd * BA[mask]).sum(-1), (nd * n0).sum(-1)], -1); tn /= np.maximum(np.linalg.norm(tn, axis=1, keepdims=True), 1e-6)
    C = np.zeros((T, T, 4)); C[mask] = np.concatenate([col, em[:, None]], 1); Nn = np.zeros((T, T, 3)); Nn[..., :2] = .5; Nn[mask] = np.stack([tn[:, 0] * .5 + .5, tn[:, 1] * .5 + .5, gl], -1)
    from scipy.ndimage import distance_transform_edt; ix = distance_transform_edt(~mask, return_distances=False, return_indices=True); C = C[ix[0], ix[1]]; Nn = Nn[ix[0], ix[1]]
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if getattr(M, 'static', False):
        np.savez(out + '.npz', pos=pos.astype(np.float32), nrm=nrm.astype(np.float32), uv=uv.astype(np.float32), idx=idx.astype(np.uint32), H=M.H); Image.fromarray((C * 255 + .5).astype(np.uint8), 'RGBA').save(out + '_a.png'); Image.fromarray((np.clip(Nn, 0, 1) * 255 + .5).astype(np.uint8), 'RGB').save(out + '_n.png'); print(os.path.basename(out), len(idx), flush=True); return
    W = M.weights(pos); o4 = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, o4, 1); w4 /= w4.sum(1, keepdims=True); names = M.J_names(); J = np.array([M.J[b] for b in names])
    os.makedirs(os.path.dirname(out), exist_ok=True); np.savez(out + '.npz', pos=pos.astype(np.float32), nrm=nrm.astype(np.float32), uv=uv.astype(np.float32), idx=idx.astype(np.uint32), sk=o4.astype(np.uint8), sw=w4.astype(np.float32), J=J.astype(np.float32), H=M.H, rig=('dort' if hasattr(M, 'bones') and len(M.bones) == 20 else 'insan'))
    Image.fromarray((C * 255 + .5).astype(np.uint8), 'RGBA').save(out + '_a.png'); Image.fromarray((np.clip(Nn, 0, 1) * 255 + .5).astype(np.uint8), 'RGB').save(out + '_n.png'); print(os.path.basename(out), 'köşe', len(pos), 'üçgen', len(idx), 'ızgara', list(M.gn), flush=True)
