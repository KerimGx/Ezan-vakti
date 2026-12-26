"""Organik gövdeler: işaretli uzaklık alanlarıyla (SDF) tek parça, kaynaşmış yüzey üretir.
Bir şekil f(P)->uzaklık fonksiyonudur; mesh() onu yüzey ağına çevirir, sadeleştirir ve pürüzsüz normal hesaplar."""
import numpy as np, math
from kit import nrm, SCALE
import mats as K
A = lambda *v: np.array(v, float)
def ell(c, r, rx=0., ry=0., rz=0.):
    """elipsoit; önce x, sonra y, sonra z ekseninde döner"""
    c, r = A(*c), A(*r); R = _rot(rx, ry, rz)
    def f(P): q = (P - c) @ R; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return np.where(k0 < 1e-6, -r.min(), k0 * (k0 - 1) / (k1 + 1e-9))
    return f
def _rot(x, y, z):
    c, s = math.cos, math.sin; X = np.array([[1, 0, 0], [0, c(x), -s(x)], [0, s(x), c(x)]]); Y = np.array([[c(y), 0, s(y)], [0, 1, 0], [-s(y), 0, c(y)]]); Z = np.array([[c(z), -s(z), 0], [s(z), c(z), 0], [0, 0, 1]]); return Z @ Y @ X
def cone(a, b, ra, rb, sx=1.):
    """iki ucu yuvarlak koni; sx x ekseninde yassıltma (1.5 = 1.5 kat ince)"""
    a, b = A(*a), A(*b); S = A(sx, 1, 1); a, b = a * S, b * S; d = b - a; L = d @ d
    def f(P): q = P * S - a; t = np.clip(q @ d / L, 0, 1); return (np.linalg.norm(q - t[:, None] * d, axis=1) - (ra + (rb - ra) * t)) / (sx if sx > 1 else 1) ** .5
    return f
def chain(pts, k=.02, sx=1.):
    """[(x,y,z,r)...] boyunca kaynaşmış koniler"""
    return U(k, *[cone(p[:3], q[:3], p[3], q[3], sx) for p, q in zip(pts, pts[1:])])
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def U(k, *fs):
    def f(P):
        d = fs[0](P)
        for g in fs[1:]: d = smin(d, g(P), k)
        return d
    return f
def cut(f, g, k=.01): return lambda P: -smin(-f(P), g(P), k)      # f - g
def both(f, g, k=.004): return lambda P: -smin(-f(P), -g(P), k)   # f ∩ g
def grow(f, o): return lambda P: f(P) - (o(P) if callable(o) else o)
def mir(f):
    """x'e göre simetrik çiftler için: |x| ile değerlendirir"""
    return lambda P: f(np.concatenate([np.abs(P[:, :1]), P[:, 1:]], 1))
def lumps(amp, freq, seed=1):
    """yün/tüy kabartısı: hücresel yumuşak tümsekler"""
    rg = np.random.default_rng(seed); W = [(rg.normal(size=(3, 3)), rg.uniform(0, 6, 3)) for _ in range(3)]
    def f(P):
        o = 0
        for i, (w, p) in enumerate(W): q = P @ np.linalg.qr(w)[0] * freq * (1 + .55 * i) + p; o = o + np.abs(np.sin(q[:, 0]) * np.sin(q[:, 1] + .6 * np.sin(q[:, 2]))) ** .7 / (1 + .6 * i)
        return amp * (o - .8)
    return f
def grad(f, P, e=1.5e-3):
    G = np.empty_like(P)
    for i in range(3): d = np.zeros(3); d[i] = e; G[:, i] = f(P + d) - f(P - d)
    return G / (2 * e)
def _nets(f, lo, hi, h):
    lo, hi = A(*lo), A(*hi); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + np.arange(n[i]) * h for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    # önce kaba ızgara: yüzeye uzak hücreleri atla
    V = np.empty(tuple(n)); Q = G.reshape(-1, 3); v = np.empty(len(Q)); B = 200000
    for i in range(0, len(Q), B): v[i:i + B] = f(Q[i:i + B])
    V = v.reshape(tuple(n)); S = V < 0; C = np.zeros(tuple(n - 1), int); acc = np.zeros(tuple(n - 1) + (3,)); cnt = np.zeros(tuple(n - 1)); sl = lambda o, a: tuple(slice(o[i], n[i] - 1 + o[i]) if i != a else slice(0, n[i] - 1) for i in range(3))
    for a in range(3):
        u, w = [i for i in range(3) if i != a]
        for ou in (0, 1):
            for ow in (0, 1):
                o = [0, 0, 0]; o[u] = ou; o[w] = ow; s0 = tuple(slice(o[i], o[i] + n[i] - 1) for i in range(3)); o1 = o.copy(); o1[a] = 1; s1 = tuple(slice(o1[i], o1[i] + n[i] - 1) for i in range(3)); v0, v1 = V[s0], V[s1]; x = (v0 < 0) != (v1 < 0); t = np.where(x, v0 / np.where(x, v0 - v1, 1), 0); p = np.zeros(x.shape + (3,)); p[..., a] = t; p[..., u] = ou; p[..., w] = ow; acc += p * x[..., None]; cnt += x
    m = cnt > 0; idx = np.full(m.shape, -1); idx[m] = np.arange(m.sum()); ii = np.argwhere(m); P = lo + (ii + acc[m] / cnt[m][:, None]) * h; F = []
    for a in range(3):
        u, w = (a + 1) % 3, (a + 2) % 3; s0 = [slice(1, n[i] - 1) for i in range(3)]; s1 = list(s0); s0[a] = slice(0, n[a] - 1); s1[a] = slice(1, n[a]); x = S[tuple(s0)] != S[tuple(s1)]; q = np.argwhere(x); q[:, u] += 1; q[:, w] += 1; inside = S[q[:, 0], q[:, 1], q[:, 2]]
        def at(du, dw): r = q.copy(); r[:, u] -= du; r[:, w] -= dw; return idx[r[:, 0], r[:, 1], r[:, 2]]
        a0, b0, c0, d0 = at(1, 1), at(0, 1), at(0, 0), at(1, 0); t = np.stack([a0, b0, c0, a0, c0, d0], 1); t2 = np.stack([a0, c0, b0, a0, d0, c0], 1); F.append(np.where(inside[:, None], t, t2).reshape(-1, 3))
    F = np.concatenate(F); F = F[(F >= 0).all(1)]; return P, F
def _snap(f, P, n=3):
    for _ in range(n): g = grad(f, P); P = P - g * (f(P) / ((g * g).sum(1) + 1e-6))[:, None].clip(-.03, .03)
    return P
def _decimate(P, F, tris, sym=True):
    import bpy
    me = bpy.data.meshes.new('d'); me.from_pydata(P.tolist(), [], F.tolist()); o = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / len(F)); m.use_symmetry = sym; m.symmetry_axis = 'X'; m.use_collapse_triangulate = True
    dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); q = e.to_mesh(); V = np.empty(len(q.vertices) * 3); q.vertices.foreach_get('co', V); T = np.empty(len(q.loop_triangles) * 3 if len(q.loop_triangles) else 0, int); q.calc_loop_triangles(); T = np.empty(len(q.loop_triangles) * 3, int); q.loop_triangles.foreach_get('vertices', T); e.to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return V.reshape(-1, 3), T.reshape(-1, 3)
_cache = {}
def mesh(key, f, lo, hi, h, tris, sym=True, keep=None):
    """-> P, N, F ; aynı anahtar bir kez üretilir. keep(P,N) yanlış olan üçgenler atılır"""
    if key in _cache: return _cache[key]
    P, F = _nets(f, lo, hi, h); P = _snap(f, P, 2)
    if len(F) > tris: P, F = _decimate(P, F, tris, sym); P = _snap(f, P, 2)
    N = nrm(grad(f, P)); c = P[F].mean(1)
    if keep is not None: fn = nrm(np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])); fn = np.where(((fn * N[F].mean(1)).sum(1) < 0)[:, None], -fn, fn); F = F[keep(c, fn)]
    u, inv = np.unique(F, return_inverse=True); r = (P[u], N[u], inv.reshape(-1, 3)); _cache[key] = r; return r
def put(m, g, mat, tint=1., weights=None, team=0, uvk=1., along=None):
    """ağı modele ekler; doku üç eksenden yansıtılır. tint/weights: fonksiyon ya da sabit; along='z': kıllar gövde boyunca"""
    P, N, F = g
    if mat == K.FLAT:
        m.add(P, N, P[:, 1:] * 1., F, mat, tint=tint(P, N) if callable(tint) else tint, team=team)
        if weights is not None: m.parts[-1][5][:] = weights(P) if callable(weights) else weights
        return
    fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); ax = np.abs(fn).argmax(1); key = F * 3 + ax[:, None]; u, inv = np.unique(key, return_inverse=True); v, a = u // 3, u % 3; P2, N2 = P[v], N[v]
    X = np.stack([P2[:, 2], -P2[:, 1]], 1); Y = np.stack([P2[:, 0], P2[:, 2]], 1); Z = np.stack([P2[:, 0], -P2[:, 1]], 1)
    if along == 'z': X = X[:, ::-1]
    UV = np.where((a == 0)[:, None], X, np.where((a == 1)[:, None], Y, Z)) * uvk; m.add(P2, N2, UV, inv.reshape(-1, 3), mat, tint=tint(P2, N2) if callable(tint) else tint, team=team)
    if weights is not None: m.parts[-1][5][:] = weights(P2) if callable(weights) else weights
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mixc(a, b, t): return a + (b - a) * np.asarray(t)[:, None]
def clip(g, fn):
    """ağı fn(P)=0 çizgisinden düzgün keser, fn<0 tarafı kalır"""
    P, N, F = g; v = fn(P); Ps, Ns = list(P), list(N); E = {}; out = []
    def mid(a, b):
        k = (min(a, b), max(a, b))
        if k not in E: t = v[k[0]] / (v[k[0]] - v[k[1]]); E[k] = len(Ps); Ps.append(P[k[0]] * (1 - t) + P[k[1]] * t); Ns.append(nrm(N[k[0]] * (1 - t) + N[k[1]] * t))
        return E[k]
    for f in F.tolist():
        i = [v[a] < 0 for a in f]
        if all(i): out.append(f); continue
        if not any(i): continue
        q = []
        for a, b, x, y in zip(f, f[1:] + f[:1], i, i[1:] + i[:1]):
            if x: q.append(a)
            if x != y: q.append(mid(a, b))
        out += [[q[0], q[k], q[k + 1]] for k in range(1, len(q) - 1)]
    F = np.array(out, int).reshape(-1, 3); u, inv = np.unique(F, return_inverse=True); return np.array(Ps)[u], np.array(Ns)[u], inv.reshape(-1, 3)
