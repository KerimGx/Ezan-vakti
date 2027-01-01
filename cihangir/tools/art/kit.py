"""Prosedürel modelleme kiti (Y yukarı). Her parça: konum, normal, uv, renk, malzeme, takım maskesi, kemik."""
import numpy as np, math
from contextlib import contextmanager
import mats as K
pi = math.pi
# bir doku tekrarının dünya birimi karşılığı
SC = dict(PLASTER=2.4, ASHLAR=1.4, RUBBLE=1.7, BRICK=1.5, ALMASIK=1.5, PLANK=1.1, BEAM=.7, ROOFTILE=1.5, SHINGLE=1.7, THATCH=1.6,
          LEAD=1.8, TURF=1.6, FELT=2.2, KILIM=1.1, GOLD=.8, STEEL=.6, LEATHER=.6, CLOTH=1., SKIN=.5, HAIR=.3, KAWARA=1.7, MARBLE=1.6,
          SOIL=1.6, HAY=.9, LEAF=1.3, BARK=1., ROCK=1.6, ORE=1.2, CHAIN=.42, LAMELLAR=.42, IZNIK=1.0, WINDOW=.8, RUMI=.6, CARVED=.7,
          NEEDLE=1., SHOJI=1.3, COBBLE=1.7, FLAT=1., LOGWALL=1.25, STRAWWALL=1.6, BLOSSOM=1.1, SLATE=1.5, HUS=.8, PALMIYE=.9, LEAFC=1., BIRCHC=1., PINEC=1., FIRC=1., PALMC=1., BLOSSOMC=1., BAMBOOC=1., WHEATC=1.,
          TURKUAZ=1.1, TASOYMA=.95, SIRLI=1.5, LAKE=1.05, BOYALI=.8, KUMTASI=1.6, PIETRA=1.2, JALI=.7, KECENAK=1.1, KUMAS=.5, BRIGAN=.42, FILDERI=.9)
SCALE = [SC[n] for n in K.NAMES]
def col(c):
    if isinstance(c, str):
        c = c.lstrip('#'); return np.array([int(c[i:i+2], 16) / 255 for i in (0, 2, 4)])
    if np.isscalar(c): return np.array([c] * 3, float)
    return np.array(c, float)
def nrm(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def rotm(ax, a):
    c, s = math.cos(a), math.sin(a); m = np.eye(4); i, j = {'x': (1, 2), 'y': (2, 0), 'z': (0, 1)}[ax]
    m[i, i] = c; m[j, j] = c; m[i, j] = -s; m[j, i] = s; return m

def nrm3(v): return v / np.maximum(1e-9, np.linalg.norm(v, axis=1))[:, None]
class M:
    def __init__(s, q=1.0, tess=.8):
        s.parts = []; s.T = [np.eye(4)]; s.q = q; s.tess = tess; s.bone = (0, 0, 1.); s.rs = np.random.default_rng(7); s.anchors = {}; s.aos = {}; s.civ = None; s.yon = 0 # yon: bayrakların baktığı yön (binalarda kamera)
    # --- dönüşüm yığını
    @contextmanager
    def at(s, x=0, y=0, z=0, ry=0, rx=0, rz=0, sc=1):
        t = np.eye(4); t[:3, 3] = (x, y, z); S = np.eye(4); S[0, 0], S[1, 1], S[2, 2] = (sc,) * 3 if np.isscalar(sc) else sc
        s.T.append(s.T[-1] @ t @ rotm('y', ry) @ rotm('x', rx) @ rotm('z', rz) @ S)
        try: yield s
        finally: s.T.pop()
    @contextmanager
    def on(s, a, b=None, w=1.):
        o = s.bone; s.bone = (a, a if b is None else b, w)
        try: yield s
        finally: s.bone = o
    def anchor(s, name, x, y, z): s.anchors[name] = (s.T[-1] @ np.array([x, y, z, 1.]))[:3].round(3).tolist()
    def add(s, P, N, UV, F, mat, tint=1., team=0, fl=0, sway=0, bone=None):
        P = np.asarray(P, float); N = np.asarray(N, float); F = np.asarray(F, int).reshape(-1, 3); n = len(P)
        if not len(F): return
        T = s.T[-1]; A = T[:3, :3]; P2 = P @ A.T + T[:3, 3]; N2 = nrm(N @ np.linalg.inv(A))
        a, b, c = P2[F[:, 0]], P2[F[:, 1]], P2[F[:, 2]]; g = np.cross(b - a, c - a); ar = np.linalg.norm(g, axis=1); F = F[ar > 1e-9]; g = g[ar > 1e-9]
        fl_ = (g * (N2[F[:, 0]] + N2[F[:, 1]] + N2[F[:, 2]])).sum(1) < 0; F = F.copy(); F[fl_] = F[fl_][:, ::-1]
        t = col(tint) if not isinstance(tint, np.ndarray) or tint.ndim == 1 else tint; C = np.broadcast_to(t, (n, 3)).copy()
        bw = bone if bone is not None else s.bone; B = np.zeros((n, 3)); B[:, 0] = bw[0]; B[:, 1] = bw[1]; B[:, 2] = bw[2]
        ex = np.zeros((n, 4)); ex[:, 0] = mat; ex[:, 1] = team; ex[:, 2] = fl; ex[:, 3] = sway
        s.parts.append((P2, N2, np.asarray(UV, float) / SCALE[mat], C, ex, B, F))
    def grid(s, fn, nu, nv, mat, uvs=None, smooth=True, **k):
        """fn(u,v)->(n,3) ; ızgara yüzeyi"""
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = fn(u.ravel(), v.ravel())
        e = 1e-3; du = fn(np.minimum(u.ravel() + e, 1), v.ravel()) - fn(np.maximum(u.ravel() - e, 0), v.ravel()); dv = fn(u.ravel(), np.minimum(v.ravel() + e, 1)) - fn(u.ravel(), np.maximum(v.ravel() - e, 0))
        N = np.cross(du, dv); bad = np.linalg.norm(N, axis=1) < 1e-10; N[bad] = N[~bad].mean(0) if (~bad).any() else (0, 1, 0); N = nrm(N)
        i = np.arange(nu * nv); r, c = i // nu, i % nu; a = r * (nu + 1) + c; F = np.concatenate([np.stack([a, a + 1, a + nu + 2], 1), np.stack([a, a + nu + 2, a + nu + 1], 1)])
        if uvs is None: L = np.linalg.norm(fn(np.array([1.]), np.array([1.])) - fn(np.array([0.]), np.array([1.]))); H = np.linalg.norm(fn(np.array([.5]), np.array([1.])) - fn(np.array([.5]), np.array([0.]))); uvs = (L, H)
        UV = np.stack([(u.ravel() - .5) * uvs[0], v.ravel() * uvs[1]], 1); out = k.pop('out', None)
        if out is not None: N = np.where(((N * np.asarray(out)).sum(1) < 0)[:, None], -N, N)
        s.add(P, N, UV, F, mat, **k)
    def quad(s, a, b, c, d, mat, seg=None, uv0=(0, 0), **k):
        """a-b üst kenar, d-c alt kenar; normal = (b-a)x(d-a) yönünün tersi otomatik değil: out verilebilir"""
        a, b, c, d = [np.asarray(p, float) for p in (a, b, c, d)]; L = max(np.linalg.norm(b - a), np.linalg.norm(c - d)); H = max(np.linalg.norm(d - a), np.linalg.norm(c - b)); t = seg or s.tess
        nu = max(1, round(L / t)); nv = max(1, round(H / t)); s.grid(lambda u, v: (a + (b - a) * u[:, None]) * (1 - v[:, None]) + (d + (c - d) * u[:, None]) * v[:, None], nu, nv, mat, uvs=(L, H), **k)
    # --- temel şekiller
    def box(s, w, h, d, x=0, y=0, z=0, mat=K.ASHLAR, tint=1., bev=.03, ry=0, top=None, toptint=None, bottom=False, taper=0., faces='xXzZY', **k):
        bev = min(bev, w * .3, h * .3, d * .3) if s.q > .5 else 0
        with s.at(x, y, z, ry):
            hx, hz = w / 2, d / 2; tx, tz = hx - taper, hz - taper
            def pt(sx, sy, sz, i):  # i: hangi eksen içeride değil
                X = (hx if sy < 0 else tx); Z = (hz if sy < 0 else tz); Y = 0 if sy < 0 else h
                p = [sx * (X - (bev if i != 0 else 0)), Y - sy * (bev if i != 1 else 0), sz * (Z - (bev if i != 2 else 0))]; return p
            FC = [('x', 0, -1), ('X', 0, 1), ('z', 2, -1), ('Z', 2, 1), ('Y', 1, 1)] + ([('y', 1, -1)] if bottom else [])
            for nme, ax, sg in FC:
                if nme not in faces and nme != 'y': continue
                n = np.zeros(3); n[ax] = sg; m2 = mat if nme != 'Y' or top is None else top; t2 = tint if nme != 'Y' or toptint is None else toptint
                if ax == 0: q = [pt(sg, 1, -1, 0), pt(sg, 1, 1, 0), pt(sg, -1, 1, 0), pt(sg, -1, -1, 0)]; uv = lambda P: np.stack([P[:, 2], -P[:, 1]], 1)
                elif ax == 2: q = [pt(-1, 1, sg, 2), pt(1, 1, sg, 2), pt(1, -1, sg, 2), pt(-1, -1, sg, 2)]; uv = lambda P: np.stack([P[:, 0], -P[:, 1]], 1)
                else: q = [pt(-1, sg, -1, 1), pt(1, sg, -1, 1), pt(1, sg, 1, 1), pt(-1, sg, 1, 1)]; uv = lambda P: np.stack([P[:, 0], P[:, 2]], 1)
                q = np.array(q, float); L = np.linalg.norm(q[1] - q[0]); H = np.linalg.norm(q[3] - q[0]); nu = max(1, round(L / s.tess)); nv = max(1, round(H / s.tess))
                u, v = [g.ravel() for g in np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1))]; u = u[:, None]; v = v[:, None]
                P = (q[0] * (1 - u) + q[1] * u) * (1 - v) + (q[3] * (1 - u) + q[2] * u) * v; i = np.arange(nu * nv); a = (i // nu) * (nu + 1) + i % nu
                UV = uv(P)
                if mat == K.BEAM and ax != 1 and w > h * 1.5 and ax == 2 or mat == K.BEAM and ax == 0 and d > h * 1.5: UV = UV[:, ::-1]
                if mat == K.BEAM and ax == 1 and w > d: UV = UV[:, ::-1]
                s.add(P, np.tile(n, (len(P), 1)), UV, np.concatenate([np.stack([a, a + 1, a + nu + 2], 1), np.stack([a, a + nu + 2, a + nu + 1], 1)]), m2, tint=t2, **k)
            if bev > 0:  # pah şeritleri: komşu yüz normalleri yumuşak geçer
                for ax in range(3):
                    o = [i for i in range(3) if i != ax]
                    for s1 in (-1, 1):
                        for s2 in (-1, 1):
                            if (o[0] == 1 and s1 < 0) or (o[1] == 1 and s2 < 0): continue
                            sg = [0, 0, 0]; sg[o[0]] = s1; sg[o[1]] = s2; P = []; Nn = []
                            for e in (-1, 1):
                                for f in o: g = list(sg); g[ax] = e; P.append(pt(*g, f)); n = [0, 0, 0]; n[f] = sg[f]; Nn.append(n)
                            P = np.array(P, float); Nn = np.array(Nn, float); UV = np.stack([P[:, ax], P[:, o[0]] + P[:, o[1]]], 1) if ax != 1 else np.stack([P[:, 0] + P[:, 2], -P[:, 1]], 1)
                            s.add(P, Nn, UV, [[0, 1, 3], [0, 3, 2]], mat, tint=tint, **k)
                if bev > .035: # iri pahlarda üç kenarın buluştuğu köşe üçgenleri
                    for sx in (-1, 1):
                        for sz in (-1, 1): P = np.array([pt(sx, 1, sz, i) for i in range(3)], float); s.add(P, [[sx, 0, 0], [0, 1, 0], [0, 0, sz]], np.stack([P[:, 0], P[:, 2] - P[:, 1]], 1), [[0, 1, 2]] if sx * sz < 0 else [[0, 2, 1]], mat, tint=tint, **k)
    def lathe(s, prof, seg=16, mat=K.PLASTER, tint=1., sharp=False, u0=0, u1=1, sqz=1., rot=0, **k):
        """profil: [(r,y),...] aşağıdan yukarı; sharp=True her halkayı ayrı gölgeler"""
        seg = max(5, int(round(seg * (s.q if s.q < 1 else 1)))); prof = [np.array(p, float) for p in prof]
        rm = max(p[0] for p in prof); rep = max(1, round(2 * pi * rm * (u1 - u0) / SCALE[mat])) * SCALE[mat]
        th = (np.linspace(u0, u1, seg + 1) + rot) * 2 * pi; ca, sa = np.sin(th), np.cos(th)
        segs = [prof] if not sharp else [prof[i:i+2] for i in range(len(prof) - 1)]; dist = 0
        for pr in segs:
            pr = np.array(pr); d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]) + dist; dist = d[-1]
            t = np.gradient(pr, axis=0) if len(pr) > 2 else np.tile(pr[1] - pr[0], (2, 1)); n2 = np.stack([t[:, 1], -t[:, 0]], 1); n2 = nrm(n2)
            P = np.stack([np.outer(pr[:, 0], ca), np.repeat(pr[:, 1][:, None], seg + 1, 1), np.outer(pr[:, 0], sa) * sqz], -1).reshape(-1, 3)
            Nn = np.stack([np.outer(n2[:, 0], ca), np.repeat(n2[:, 1][:, None], seg + 1, 1), np.outer(n2[:, 0], sa) / sqz], -1).reshape(-1, 3)
            UV = np.stack([np.tile(np.linspace(0, rep, seg + 1), len(pr)), np.repeat(-d, seg + 1)], 1); r, c = [g.ravel() for g in np.meshgrid(np.arange(len(pr) - 1), np.arange(seg), indexing='ij')]; a = r * (seg + 1) + c
            s.add(P, Nn, UV, np.concatenate([np.stack([a, a + 1, a + seg + 2], 1), np.stack([a, a + seg + 2, a + seg + 1], 1)]), mat, tint=tint, **k)
    def cyl(s, r, h, x=0, y=0, z=0, seg=12, mat=K.BEAM, tint=1., r2=None, cap=True, **k):
        r2 = r if r2 is None else r2; b = min(.03, r2 * .3) if s.q > .5 else 0
        with s.at(x, y, z): s.lathe([(r, 0), (r2, h - b)] + ([(r2 - b, h)] if b else []) + ([(0, h + 1e-4)] if cap and r2 > 0 else []), seg, mat, tint, sharp=not b or r2 > .25, **k)
    def dome(s, r, h, x=0, y=0, z=0, seg=20, rings=7, mat=K.LEAD, tint=1., point=0., onion=0., **k):
        t = np.linspace(0, 1, rings + 1); rr = r * np.cos(t * pi / 2) ** (1 - .0 * point) * (1 + onion * np.sin(t * pi) * (1 - t)); yy_ = h * (np.sin(t * pi / 2) * (1 - point) + point * t ** 1.15); rr[-1] = 0
        with s.at(x, y, z): s.lathe(list(zip(rr, yy_)), seg, mat, tint, **k)
    def cone(s, r, h, x=0, y=0, z=0, seg=16, mat=K.ROOFTILE, tint=1., flare=.0, **k):
        t = np.linspace(0, 1, 5); rr = r * ((1 - t) + flare * np.sin(t * pi) * -.5); 
        with s.at(x, y, z): s.lathe([(r * .9, -.03 * h)] + list(zip(rr, t * h)), seg, mat, tint, **k)
    def ball(s, r, x=0, y=0, z=0, seg=12, rings=8, mat=K.FLAT, tint=1., sy=1., sz=1., noise=0, seed=0, uvk=1., kaba=False, **k):
        if not kaba: seg = max(6, int(seg * s.q)); rings = max(4, int(rings * s.q))
        u, v = [g.ravel() for g in np.meshgrid(np.linspace(0, 1, seg + 1), np.linspace(0, 1, rings + 1))]
        a = u * 2 * pi; b = v * pi; D = np.stack([np.sin(b) * np.sin(a), np.cos(b), np.sin(b) * np.cos(a)], 1); rr = np.ones(len(D)) * r
        if noise:
            rg = np.random.default_rng(abs(seed)); 
            for f in (2., 3.7, 6.): w = rg.normal(size=(3, 3)); rr += r * noise / f * 2 * np.sin(D @ w[0] * f + 1).ravel() * np.cos(D @ w[1] * f + w[2, 0]).ravel()
        P = D * rr[:, None] * (1, sy, sz); Nn = nrm(D / (1, sy, sz))
        if noise: # sayısal normal
            G = P.reshape(rings + 1, seg + 1, 3); du = np.roll(G[:, :-1], -1, 1) - np.roll(G[:, :-1], 1, 1); du = np.concatenate([du, du[:, :1]], 1); dv = np.gradient(G, axis=0); Q = np.cross(dv, du).reshape(-1, 3); l = np.linalg.norm(Q, axis=1); Nn = np.where((l > 1e-8)[:, None], nrm(Q), Nn); Nn = np.where(((Nn * D).sum(1) < 0)[:, None], -Nn, Nn); Nn = nrm(Nn * .6 + nrm(D) * .4)
        rep = max(1, round(2 * pi * r * uvk / SCALE[mat])) * SCALE[mat]; UV = np.stack([u * rep, v * pi * r * uvk], 1); i = np.arange(seg * rings); q = (i // seg) * (seg + 1) + i % seg
        with s.at(x, y, z): s.add(P, Nn, UV, np.concatenate([np.stack([q, q + 1, q + seg + 2], 1), np.stack([q, q + seg + 2, q + seg + 1], 1)]), mat, tint=tint, **k)
    def kaya(s, r, x=0, y=0, z=0, mat=K.ROCK, tint=1., sy=1., sx=1., sz=1., n=15, seed=0, kutu=0., pah=.07, ry=0, rx=0, rz=0, uvk=1., kenar=1.16, **k):
        """yontulmamış kaya: rastgele düzlemlerle kesilmiş dışbükey çokyüzlü, kenarları pahlı. kutu 0 yuvarlak iri taş .. 1 katman katman blok"""
        g = np.random.default_rng(abs(int(seed)) + 77); i = np.arange(n) + .5; a = i * 2.39996 + g.random() * 6.283; c = 1 - 2 * i / n; q = np.sqrt(1 - c * c); D = np.stack([q * np.sin(a), c, q * np.cos(a)], 1) + g.normal(size=(n, 3)) * .22; d = g.uniform(.74, 1., n)
        if kutu > 0: B = np.array([(1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)], float) + g.normal(size=(6, 3)) * .16 * (1.15 - kutu); D = np.concatenate([B, D]); d = np.concatenate([g.uniform(.66, .8, 6), d + kutu * .18])
        D = nrm(D); S = np.array([sx, sy, sz]) * r; from scipy.spatial import HalfspaceIntersection; V = HalfspaceIntersection(np.c_[D, -d], np.zeros(3)).intersections; V = V[np.lexsort(np.round(V, 5).T)]; V = V[np.r_[True, np.linalg.norm(np.diff(V, axis=0), axis=1) > 1e-5]]
        if s.q < .9: pah = 0
        P = []; N = []; U = []; T = []; F = []; at = {}; t0 = col(tint); sc = SCALE[mat]; yan = {}
        def uv(p, nn): e = nrm(np.cross((0, 1., 0) if abs(nn[1]) < .9 else (0, 0, 1.), nn)); b = np.cross(nn, e); o = (r * 3.1 + seed * .37) % 2; return np.c_[p @ e * uvk + o, -(p @ b) * uvk + o * .7]
        for f in range(len(D)):
            ix = np.where(np.abs(V @ D[f] - d[f]) < 1e-4)[0]
            if len(ix) < 3: continue
            nn = nrm(D[f] / S); e = nrm(np.cross(D[f], (0, 1., .13))); b = np.cross(D[f], e); m0 = V[ix].mean(0); w = np.arctan2((V[ix] - m0) @ b, (V[ix] - m0) @ e); ix = ix[np.argsort(w)]; p = V[ix]; m0 = p.mean(0); L = np.linalg.norm(p - m0, axis=1, keepdims=True); p = p + (m0 - p) * np.minimum(.45, pah / np.maximum(L, 1e-3)); p = p * S; o = len(P); P += list(p); N += [nn] * len(p); U += list(uv(p, nn)); T += [t0 * g.uniform(.92, 1.08)] * len(p); F += [(o, o + j, o + j + 1) for j in range(1, len(p) - 1)]
            for j in range(len(ix)): at.setdefault(int(ix[j]), []).append((f, o + j)); e_ = (int(ix[j]), int(ix[(j + 1) % len(ix)])); yan[e_] = (o + j, o + (j + 1) % len(ix), nn)
        if pah:
            for (a_, b_), (i0, i1, nn) in list(yan.items()):
                if a_ < b_ and (b_, a_) in yan: j1, j0, _ = yan[(b_, a_)]; h = [i0, i1, j0, j1]; o = len(P); pp = np.array([P[q_] for q_ in h]); [N.append(N[q_]) for q_ in h]; P += list(pp); U += list(uv(pp, nn)); T += [t0 * kenar] * 4; F += [(o, o + 1, o + 3), (o, o + 3, o + 2)] if True else []
            for v, L_ in at.items():
                if len(L_) < 3: continue
                pp = np.array([P[q_] for _, q_ in L_]); m0 = pp.mean(0); nn = nrm(np.mean([N[q_] for _, q_ in L_], 0)); e = nrm(np.cross(nn, (.3, 1., .2))); b = np.cross(nn, e); od = np.argsort(np.arctan2((pp - m0) @ b, (pp - m0) @ e)); o = len(P); [N.append(N[L_[q_][1]]) for q_ in od]; P += list(pp[od]); U += list(uv(pp[od], nn)); T += [t0 * kenar] * len(od); F += [(o, o + j, o + j + 1) for j in range(1, len(od) - 1)]
        with s.at(x, y, z, ry, rx, rz): s.add(np.array(P), np.array(N), np.array(U), F, mat, tint=np.array(T), **k); A = (s.T[-1] @ np.eye(4)).copy()
        def yuz(v):
            """kayanın yüzünde, v yönündeki nokta"""
            v = np.asarray(v, float) @ A[:3, :3] / S; c = D @ v; q = np.min(np.where(c > 1e-6, d / np.maximum(c, 1e-6), 9e9)); return (A @ np.r_[v * q * S, 1.])[:3]
        return yuz
    def boru(s, P, R, seg=8, mat=K.BARK, tint=1., kok=0., kk=5, seed=0, yumru=.05, uc=True, uvk=1., **k):
        """eğri boyunca incelen gövde ya da dal; kok: dipte toprağa yayılan kökler (yarıçap payı)"""
        P = np.array(P, float); R = np.array(R, float); g = np.random.default_rng(seed + 5); n = len(P); T = nrm(np.gradient(P, axis=0)); e = nrm(np.cross(T[0], (0, 0, 1.) if abs(T[0][2]) < .8 else (1., 0, 0))); seg = seg if s.q > .9 else max(4, round(seg * .7)); a = np.linspace(0, 2 * pi, seg + 1); Q = []; L = 0; f0 = g.random() * 6.283; w = g.normal(size=(3, 2)); U = []; rep = max(1, round(2 * pi * R[min(1, n - 1)] * uvk / SCALE[mat] * 1.3)) * SCALE[mat]
        for i in range(n):
            e = nrm(e - T[i] * (e @ T[i])); b = np.cross(T[i], e); L += np.linalg.norm(P[i] - P[i - 1]) if i else 0; y = P[i][1] - P[0][1]; rr = R[i] * (1 + yumru * (np.sin(a * 2 + L * 5 + w[0, 0]) + np.sin(a * 3 - L * 7 + w[0, 1])))
            if kok: c = np.cos((a - f0) * kk / 2) ** 2; rr = rr + kok * R[i] * math.exp(-y / (R[0] * 1.1)) * (c ** 1.6 * 1.5 + .12)
            rr[-1] = rr[0]; Q.append(P[i] + np.outer(np.cos(a) * rr, e) + np.outer(np.sin(a) * rr, b)); U.append(np.c_[a / (2 * pi) * rep, np.full(seg + 1, L * uvk)])
        G = np.array(Q); du = np.roll(G[:, :-1], -1, 1) - np.roll(G[:, :-1], 1, 1); du = np.concatenate([du, du[:, :1]], 1); dv = np.gradient(G, axis=0); Nn = np.cross(du, dv); C = G - P[:, None]; Nn = np.where((Nn * C).sum(-1, keepdims=True) < 0, -Nn, Nn); Nn = nrm(Nn.reshape(-1, 3)); m = seg + 1; i = np.arange(seg * (n - 1)); q = (i // seg) * m + i % seg; F = np.concatenate([np.stack([q, q + 1, q + m + 1], 1), np.stack([q, q + m + 1, q + m], 1)]); s.add(G.reshape(-1, 3), Nn, np.concatenate(U), F, mat, tint=tint, **k)
    def loft(s, rings, seg=10, mat=K.CLOTH, tint=1., sq=2., cap=True, u0=0., uoff=0, arc=None, **k):
        """rings: [(x,y,z, rx, rz, boneA, boneB, w)] ; halka düzlemi yola dik (x ekseni sabit)"""
        R = [tuple(r) + (None,) * (8 - len(r)) for r in rings]; C = np.array([r[:3] for r in R], float); t = nrm(np.gradient(C, axis=0)); X = np.array([1., 0, 0]); seg = max(5, int(round(seg * s.q))); a0, a1 = arc or (0, 1)
        th = (np.linspace(a0, a1, seg + 1)) * 2 * pi; cs = np.sin(th); sn = np.cos(th); e = 2 / sq; px = np.sign(cs) * np.abs(cs) ** e; pz = np.sign(sn) * np.abs(sn) ** e
        P = []; Bn = []; UV = []; rm = max(max(r[3], r[4]) for r in R); rep = max(1, round(2 * pi * rm * (a1 - a0) / SCALE[mat])) * SCALE[mat]; d = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))])
        for i, r in enumerate(R):
            u = nrm(X - t[i] * t[i][0]); v = np.cross(t[i], u) * (-1 if False else 1); 
            if abs(t[i][1]) > .5: v = np.cross(u, t[i]) * np.sign(t[i][1])
            else: v = np.array([0, 1., 0]) - t[i] * t[i][1]; v = nrm(v)
            P.append(C[i] + np.outer(px * r[3], u) + np.outer(pz * r[4], v)); b = (r[5], r[6] if r[6] is not None else r[5], r[7] if r[7] is not None else 1.) if r[5] is not None else s.bone; Bn.append(np.tile(b, (seg + 1, 1))); UV.append(np.stack([np.linspace(0, rep, seg + 1) + uoff, np.full(seg + 1, -d[i])], 1))
        G = np.array(P); du = np.roll(G[:, :-1], -1, 1) - np.roll(G[:, :-1], 1, 1) if arc is None else np.gradient(G, axis=1)[:, :-1]; du = np.concatenate([du, du[:, :1] if arc is None else np.gradient(G, axis=1)[:, -1:]], 1); dv = np.gradient(G, axis=0); N = np.cross(du, dv).reshape(-1, 3); ctr = np.repeat(C, seg + 1, 0); P = G.reshape(-1, 3); N = np.where(((N * (P - ctr)).sum(1) < 0)[:, None], -N, N); bad = np.linalg.norm(N, axis=1) < 1e-10; N[bad] = (P - ctr)[bad] + 1e-6
        n = len(R); i = np.arange(seg * (n - 1)); q = (i // seg) * (seg + 1) + i % seg; F = np.concatenate([np.stack([q, q + 1, q + seg + 2], 1), np.stack([q, q + seg + 2, q + seg + 1], 1)])
        s.addb(P, nrm(N), np.concatenate(UV), F, mat, np.concatenate(Bn), tint=tint, **k)
        if cap and arc is None:
            for i, sg in ((0, -1), (n - 1, 1)):
                if min(R[i][3], R[i][4]) < .012: continue
                p = G[i]; pp = np.concatenate([p, C[i][None] + sg * t[i] * min(R[i][3], R[i][4]) * .35]); m = seg + 1; 
                nn = np.concatenate([nrm((p - C[i]) + sg * t[i] * .1), (sg * t[i])[None]]); s.addb(pp, nn, pp[:, [0, 2]], [[j, j + 1, m] for j in range(seg)], mat, np.tile(Bn[i][0], (m + 1, 1)), tint=tint, **k)
    def addb(s, P, N, UV, F, mat, B, **k): s.add(P, N, UV, F, mat, **k); s.parts[-1][5][:] = B
    def plate(s, poly, dep, mat, tint=1., side=None, sidetint=None, back=False, **k):
        """z=0 düzlemindeki dışbükey/merkezden yelpaze çokgeni +z yönünde dep kadar çıkarır"""
        p = np.array(poly, float); c = p.mean(0); n = len(p); P = np.concatenate([np.c_[p, np.full(n, dep)], [[c[0], c[1], dep]]]); s.add(P, np.tile([0, 0, 1.], (n + 1, 1)), np.stack([P[:, 0], -P[:, 1]], 1), [[i, (i + 1) % n, n] for i in range(n)], mat, tint=tint, **k)
        if back: Q = P.copy(); Q[:, 2] = 0; s.add(Q, np.tile([0, 0, -1.], (n + 1, 1)), np.stack([P[:, 0], -P[:, 1]], 1), [[i, (i + 1) % n, n] for i in range(n)], mat, tint=tint, **k)
        if dep > .004:
            for i in range(n):
                a, b = p[i], p[(i + 1) % n]; e = b - a; nn = np.array([e[1], -e[0], 0]); nn = nn if (nn[:2] * ((a + b) / 2 - c)).sum() > 0 else -nn; L = np.linalg.norm(e)
                s.add([[*a, 0], [*b, 0], [*b, dep], [*a, dep]], np.tile(nn, (4, 1)), [[0, 0], [L, 0], [L, dep], [0, dep]], [[0, 1, 2], [0, 2, 3]], side if side is not None else mat, tint=sidetint if sidetint is not None else tint, **{q: v for q, v in k.items()})
    def ribbon(s, inner, outer, dep, mat, tint=1., alt=None, **k):
        """kemer çerçevesi: iki çizgi arası kalın şerit; alt verilirse taşlar dönüşümlü renklenir"""
        n = len(inner)
        for i in range(n - 1):
            a, b, c, d = [np.array(q, float) for q in (inner[i], inner[i+1], outer[i+1], outer[i])]; t = tint if alt is None or i % 2 == 0 else alt
            s.add([[*a, dep], [*b, dep], [*c, dep], [*d, dep]], np.tile([0, 0, 1.], (4, 1)), [[*a], [*b], [*c], [*d]], [[0, 1, 2], [0, 2, 3]], mat, tint=t, **k)
            for p, q, sg in ((a, b, -1), (c, d, 1)):
                e = q - p; nn = np.array([e[1], -e[0], 0.]); m = ((a + b) / 2 - (c + d) / 2) * (1 if sg < 0 else -1); nn = nn if (nn[:2] * m).sum() > 0 else -nn
                s.add([[*p, 0], [*q, 0], [*q, dep], [*p, dep]], np.tile(nn, (4, 1)), [[0, 0], [np.linalg.norm(e), 0], [np.linalg.norm(e), dep], [0, dep]], [[0, 1, 2], [0, 2, 3]], mat, tint=t, **k)
    # --- mimari
    @staticmethod
    def archpts(w, h, kind='round', n=8, g=0.):
        """taban ortası (0,0) olan açıklık çizgisi, sol alttan sağ alta; g: dışa genişletme"""
        W = w / 2 + g; H = h + g; r = w / 2
        if kind == 'flat': return [(-W, 0), (-W, H), (W, H), (W, 0)]
        out = [(-W, 0)]; rise = {'round': r, 'point': r * 1.45, 'low': r * .5, 'horse': r * 1.1, 'cusp': r * 1.35}[kind] + g; sp = H - rise
        for i in range(n + 1):
            t = -1 + 2 * i / n
            if kind == 'point': x = t * W; y = sp + rise * (1 - abs(t) ** 1.6) ** .72
            elif kind == 'cusp': x = t * W; y = sp + rise * (1 - abs(t) ** 1.7) ** .7; q = 1 - (.13 if i % 2 == 0 and 0 < i < n and abs(t) > .05 else 0) * (1 if g < .02 else .0); x *= q; y = sp + (y - sp) * q
            else: a = pi * (1 - i / n); x = W * math.cos(a); y = sp + rise * math.sin(a)
            out.append((x, y))
        return out + [(W, 0)]
    def opening(s, w, h, x, y, z, ry=0, kind='round', frame=K.ASHLAR, ft=1., alt=None, fw=.07, dep=.07, fill=K.WINDOW, fillt=1., glow=1, sill=True, n=8):
        with s.at(x, y, z, ry):
            i = s.archpts(w, h, kind, n); o = s.archpts(w, h, kind, n, fw); s.ribbon(i, o, dep, frame, ft, alt); s.plate(i, .012, fill, fillt, fl=glow)
            if sill: s.box(w + fw * 3, fw * .9, dep * 1.7, 0, -fw * .9, dep * .85, frame, ft, bev=.01)
    def door(s, w, h, x, y, z, ry=0, kind='round', frame=K.ASHLAR, ft=1., alt=None, fw=.1, dep=.1, wood='c08a58', n=8, iron=True):
        with s.at(x, y, z, ry):
            i = s.archpts(w, h, kind, n); o = s.archpts(w, h, kind, n, fw); s.ribbon(i, o, dep, frame, ft, alt); s.plate(i, .02, K.PLANK, wood)
            if iron:
                for yy in (.25, .62): s.box(w * .94, h * .05, .02, 0, h * yy, .025, K.STEEL, .55, bev=0)
                s.ball(.035, w * .18, h * .45, .05, 6, 4, K.GOLD)
            s.box(w + fw * 2.6, .07, .3, 0, 0, .16, frame, ft, bev=.02)
    def hip(s, W, D, h, ridge=0., x=0, y=0, z=0, mat=K.ROOFTILE, tint=1., thick=.08, curve=0., up=0., eave=K.BEAM, eavet=.8, ridged=None, ridget=None, cut=1., axis='x', rr=.05):
        """kırma çatı; curve: içbükeylik, up: köşe kalkıklığı, cut<1: tepeden kesik"""
        with s.at(x, y, z, 0 if axis == 'x' else pi / 2):
            if axis != 'x': W, D = D, W
            def rect(t):
                k = 1 - t * cut; ww = ridge + (W - ridge) * k if W > ridge else W; dd = D * k; yy_ = h * ((t ** (1 + curve)) if curve else t); return ww / 2, dd / 2, yy_
            nt = 1 if not curve else 5
            for side in range(4):
                def f(u, v, side=side):
                    hw, hd, yy_ = rect(1 - v); c = 2 * u - 1; lift = up * np.abs(c) ** 4 * v ** 4
                    if side == 0: p = np.stack([c * hw, yy_ + lift, hd], 1)
                    elif side == 1: p = np.stack([-c * hw, yy_ + lift, -hd], 1)
                    elif side == 2: p = np.stack([hw, yy_ + lift, -c * hd], 1)
                    else: p = np.stack([-hw, yy_ + lift, c * hd], 1)
                    return p
                L = W if side < 2 else D; sl = math.hypot((D if side < 2 else W - ridge) / 2 * cut, h); nu = max(1, round(L / s.tess)) if not up else 8; nv = max(nt, round(sl / s.tess))
                # uv: dünya ölçekli, tepeye doğru daralan yüzde kayma olmasın
                u, v = [g.ravel() for g in np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1))]; P = f(u, v); e = 1e-3; du = f(np.minimum(u + e, 1), np.maximum(v, .02)) - f(np.maximum(u - e, 0), np.maximum(v, .02)); dv = f(u, np.minimum(v + e, 1)) - f(u, np.maximum(v - e, 0)); N = nrm(np.cross(dv, du)); N[N[:, 1] < 0] *= -1
                UV = np.stack([P[:, 0] if side < 2 else P[:, 2], v * sl], 1); i = np.arange(nu * nv); a = (i // nu) * (nu + 1) + i % nu; F = np.concatenate([np.stack([a, a + 1, a + nu + 2], 1), np.stack([a, a + nu + 2, a + nu + 1], 1)]); s.add(P, N, UV, F, mat, tint=tint)
                # saçak alnı + altı
                un = np.linspace(0, 1, nu + 1); top = f(un, np.ones(nu + 1)); bot = top - (0, thick, 0); inn = f(un, np.full(nu + 1, .75)) ; inn[:, 1] = bot[:, 1] + .01 - (up * np.abs(2 * un - 1) ** 4) * .8; nn = {0: (0, 0, 1), 1: (0, 0, -1), 2: (1, 0, 0), 3: (-1, 0, 0)}[side]; j = np.arange(nu); m = nu + 1
                q = np.concatenate([np.stack([j, j + 1, j + m + 1], 1), np.stack([j, j + m + 1, j + m], 1)]); cc = np.linspace(0, L, m); s.add(np.concatenate([top, bot]), np.tile(nn, (2 * m, 1)), np.concatenate([np.c_[np.zeros(m), cc], np.c_[np.full(m, thick), cc]]), q, eave, tint=eavet); s.add(np.concatenate([bot, inn]), np.tile((0, -1., 0), (2 * m, 1)), np.concatenate([np.c_[np.zeros(m), cc], np.c_[np.full(m, .4), cc]]), q, eave, tint=col(eavet) * .7)
            # mahya ve köşe sırtları
            rm = ridged if ridged is not None else mat; rt = ridget if ridget is not None else col(tint) * .85; hw, hd, yt = rect(1.)
            if s.q > .5:
                if ridge > 0 and cut == 1.: s.rod((-hw - .02, yt, 0), (hw + .02, yt, 0), rr * 1.25, rm, rt, seg=6)
                for sx in (-1, 1):
                    for sz in (-1, 1):
                        pts = []; 
                        for t in np.linspace(0, 1, nt + 1): a, b, c = rect(t); pts.append((sx * a, c + (up * (1 - t) ** 4 if up else 0) + .01, sz * b))
                        for p, q in zip(pts, pts[1:]): s.rod(p, q, rr, rm, rt, seg=6)
    def gable(s, W, D, h, x=0, y=0, z=0, mat=K.THATCH, tint=1., over=.18, thick=.12, curve=0., wall=None, wallt=1., eave=K.BEAM, eavet=.8, axis='x', ridge=True, barge=None, barget=1., sag=0.):
        """beşik çatı, mahya x boyunca; W,D duvar ölçüsü"""
        with s.at(x, y, z, 0 if axis == 'x' else pi / 2):
            if axis != 'x': W, D = D, W
            L = W / 2 + over; hd = D / 2; ov = over * .9; tt = np.linspace(0, 1, 6 if curve else 2)
            def prof(t): z_ = t * (hd + ov); y_ = h * (1 - z_ / hd) if not curve else h * ((1 - np.clip(z_ / hd, 0, 1.4)) + curve * .5 * (np.sin(np.clip(z_ / hd, 0, 1.4) * pi) * -.5)); return z_, y_
            for sg in (-1, 1):
                def f(u, v, sg=sg, dy=0.):
                    z_, y_ = prof(v); c = (2 * u - 1); return np.stack([c * L * (1 + sag * .0), y_ + thick + sag * c * c * (1 - v * .6) + dy, sg * z_], 1)
                sl = math.hypot(hd + ov, h * (1 + ov / hd)); nu = max(1, round(2 * L / s.tess)); nu = max(nu, 6) if sag else nu; nv = max(len(tt) - 1, round(sl / s.tess)); s.grid(f, nu, nv, mat, uvs=(2 * L, sl), tint=tint, out=(0, 1, .001 * sg))
                s.grid(lambda u, v: f(u, v, dy=-thick), nu, nv, eave, uvs=(sl, 2 * L), tint=col(eavet) * .6, out=(0, -1, 0))
                a = f(np.linspace(0, 1, nu + 1), np.ones(nu + 1)); b = a - (0, thick, 0); m = nu + 1; j = np.arange(nu); q = np.concatenate([np.stack([j, j + 1, j + m + 1], 1), np.stack([j, j + m + 1, j + m], 1)]); s.add(np.concatenate([a, b]), np.tile((0, 0, sg), (2 * m, 1)), np.concatenate([np.c_[a[:, 0], np.zeros(m)], np.c_[a[:, 0], np.full(m, thick)]]), q, mat, tint=col(tint) * .8)
                for e in (0., 1.):  # alın tahtaları
                    vv = np.linspace(0, 1, nv + 1); p = f(np.full(nv + 1, e), vv); r = p - (0, thick * 1.6, 0); p = p + (0, .02, 0); m = nv + 1; j = np.arange(nv); q = np.concatenate([np.stack([j, j + 1, j + m + 1], 1), np.stack([j, j + m + 1, j + m], 1)]); X = 1 if e else -1; off = np.array([X * .025, 0, 0]); cc = np.linspace(0, sl, m); s.add(np.concatenate([p + off, r + off]), np.tile((X, 0, 0), (2 * m, 1)), np.concatenate([np.c_[np.zeros(m), cc], np.c_[np.full(m, thick * 1.6), cc]]), q, barge if barge is not None else eave, tint=barget if barge is not None else eavet)
                    s.add(np.concatenate([p + off, p - off]), np.tile((0, 1, .5 * sg), (2 * m, 1)), np.concatenate([np.c_[np.zeros(m), cc], np.c_[np.full(m, .05), cc]]), q, barge if barge is not None else eave, tint=barget if barge is not None else eavet)
            if wall is not None:
                for X in (-1, 1): s.add([[X * W / 2, 0, -hd], [X * W / 2, 0, 0], [X * W / 2, 0, hd], [X * W / 2, h, 0], [X * W / 2, h * .5, hd / 2], [X * W / 2, h * .5, -hd / 2]], np.tile((X, 0, 0), (6, 1)), [[-hd, 0], [0, 0], [hd, 0], [0, -h], [hd / 2, -h / 2], [-hd / 2, -h / 2]], [[0, 1, 5], [1, 2, 4], [1, 4, 5], [5, 4, 3]], wall, tint=wallt)
            if ridge: s.rod((-L, h + thick + sag * .95, 0), (0, h + thick + .01, 0), .06, mat, col(tint) * .8, seg=6); s.rod((0, h + thick + .01, 0), (L, h + thick + sag * .95, 0), .06, mat, col(tint) * .8, seg=6)
    def rod(s, p, q, r, mat=K.BEAM, tint=1., r2=None, seg=6, cap=True, **k):
        p, q = np.array(p, float), np.array(q, float); d = q - p; L = np.linalg.norm(d)
        if L < 1e-6: return
        d /= L; r2 = r if r2 is None else r2; u = nrm(np.cross(d, (0, 1., 0) if abs(d[1]) < .9 else (1., 0, 0))); v = np.cross(d, u); seg = max(4, int(round(seg * max(s.q, .6)))); th = np.linspace(0, 2 * pi, seg + 1); ring = np.outer(np.cos(th), u) + np.outer(np.sin(th), v)
        P = np.concatenate([p + ring * r, q + ring * r2]); N = np.concatenate([ring, ring]); c = np.linspace(0, SCALE[mat] * max(1, round(2 * pi * r / SCALE[mat])), seg + 1); UV = np.concatenate([np.c_[c, np.zeros(seg + 1)], np.c_[c, np.full(seg + 1, L)]]); j = np.arange(seg); m = seg + 1; s.add(P, N, UV, np.concatenate([np.stack([j, j + 1, j + m + 1], 1), np.stack([j, j + m + 1, j + m], 1)]), mat, tint=tint, **k)
        if cap:
            for c0, rr, sg in ((p, r, -1), (q, r2, 1)):
                if rr > .012: s.add(np.concatenate([c0 + ring * rr, [c0]]), np.tile(d * sg, (m + 1, 1)), np.concatenate([ring[:, :2] * rr, [[0, 0]]]), [[i, i + 1, m] for i in range(seg)], mat, tint=tint, **k)
    def merlons(s, x0, z0, x1, z1, y, mat=K.ASHLAR, tint=1., w=.22, h=.26, t=.14, gap=.2, capm=None, style=''):
        L = math.hypot(x1 - x0, z1 - z0); n = max(1, round((L + gap) / (w + gap))); st = L / n; a = math.atan2(-(z1 - z0), x1 - x0)
        for i in range(n):
            f = (i + .5) / n
            with s.at(x0 + (x1 - x0) * f, y, z0 + (z1 - z0) * f, a):
                s.box(st * .56, h, t, mat=mat, tint=tint, bev=.02)
                if style == 'osm': s.plate([(-st * .28, 0), (st * .28, 0), (0, st * .34)], t, mat, tint, back=True) if False else s.box(st * .3, h * .35, t * .9, 0, h, 0, mat, tint, bev=.02)
    def armali(s, n0, f, nu, nv, cx, cy, R, sg=1, buyuk=False):
        """n0'dan sonra eklenen f(u,v) kumaşına devletin armasını basar: (cx, cy) ortası, R yarıçapı (oyunda yukarıdan bakıldığı için binalarda boyu biraz uzun); sg = -1 arka yüz (orada da düz okunur)"""
        if s.civ not in K.DEVLET: return
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); P = f(u.ravel(), v.ravel()); k = K.ARMA + K.DEVLET.index(s.civ) * 2 + (0 if buyuk else 1)
        for p in s.parts[n0:]: p[2][:, 0] = .5 + sg * (P[:, 0] - cx) / (2 * R); p[2][:, 1] = .5 - (P[:, 1] - cy) / (2 * R * (1.2 if s.yon else 1)); p[4][:, 0] = k
    def flag(s, x, y, z, h=1.4, w=.55, fh=.34, ry=0, team=1, tip=K.GOLD, shape='flag', tint=1., pole='6b4a30', r=.025):
        if s.civ in K.DEVLET: f0 = fh; w, fh = (w * 1.3, fh * 1.05) if fh > w else (w * 1.4, fh * (1.75 if s.yon else 1.55)) if r > .02 else (w * 1.25, fh * 1.35); h += fh - f0 + (.22 if s.yon else 0)
        with s.at(x, y, z, ry + s.yon):
            s.cyl(r, h, seg=6, mat=K.BEAM, tint=pole, cap=False); s.ball(r * 2, 0, h, 0, 6, 5, tip); nu = 5 if s.q > .5 else 2; kv = .5 if s.civ in K.DEVLET else .75
            def f(u, v):
                hh = fh * (1 - (kv * u if shape == 'pennon' else 0)); X = r + u * w; Y = h - .06 - v * hh - (kv / 2 * u * fh if shape == 'pennon' else 0)
                if shape == 'swallow': X = X - w * .28 * np.clip(u * 5 - 4, 0, 1) * (1 - np.abs(2 * v - 1))
                return np.stack([X, Y, .05 * np.sin(u * 5) * u], 1)
            uc = dict(pennon=.36, swallow=.4).get(shape, .48); R = .47 * min(w * .96, fh / (1.2 if s.yon else 1) * (1 - kv * uc if shape == 'pennon' else 1))
            for sg in (1, -1): n0 = len(s.parts); s.swaygrid(f, nu, 2, K.CLOTH, sg, team=team, tint=tint); team and s.armali(n0, f, nu, 2, r + w * uc, h - .06 - fh * (.5 if fh <= w else .42), R, sg)
    def swaygrid(s, f, nu, nv, mat, sg, **k):
        n0 = len(s.parts); s.grid(f, nu, nv, mat, fl=2, out=(0, 0, sg), **k); p = s.parts[n0]; u = np.tile(np.linspace(0, 1, nu + 1), nv + 1); p[4][:, 3] = u ** 1.3
    def banner(s, x, y, z, w=.4, h=.9, ry=0, team=1, trim=K.GOLD, tint=1., tail='v'):
        if s.civ in K.DEVLET: w *= 1.35; h *= 1.12
        with s.at(x, y, z, ry):
            s.rod((-w * .6, 0, .05), (w * .6, 0, .05), .022, K.BEAM, '6b4a30'); f = lambda u, v: np.stack([(u - .5) * w, -.01 - v * h * (1 - (.18 * (1 - np.abs(2 * u - 1)) * (v > .99) if tail == 'v' else 0)), .06 + .015 * np.sin(v * 6)], 1)
            n0 = len(s.parts); s.grid(f, 4, 4, K.CLOTH, team=team, tint=tint, fl=2, out=(0, 0, 1)); p = s.parts[n0]; p[4][:, 3] = np.repeat(np.linspace(0, 1, 5), 5) * .35; team and s.armali(n0, f, 4, 4, 0, -.51 * h, min(.47 * w, .31 * h / (1.2 if s.yon else 1)))
            if trim is not None: s.box(w * .9, .035, .012, 0, -h * .16, .075, trim, bev=0); s.plate([(-w * .16, -h * .5), (0, -h * .62), (w * .16, -h * .5), (0, -h * .38)], .012, trim) if s.q > .5 and False else None
    # --- eşyalar
    def barrel(s, x, z, y=0, r=.13, h=.32, tint='a77a4b'):
        with s.at(x, y, z): s.lathe([(r * .82, 0), (r, h * .3), (r * 1.03, h * .5), (r, h * .7), (r * .82, h), (0, h - .01)], 10, K.PLANK, tint); [s.lathe([(r * .98 + .006, h * f - .015), (r * .98 + .012, h * f), (r * .98 + .006, h * f + .015)], 10, K.STEEL, .5) for f in (.24, .76)]
    def crate(s, x, z, y=0, a=.28, ry=.2, tint='b98d5a'): s.box(a, a, a, x, y, z, K.PLANK, tint, ry=ry, bev=.02)
    def sack(s, x, z, y=0, r=.13, tint='cdb78c'): s.ball(r, x, y + r * .72, z, 8, 6, K.CLOTH, tint, sy=.95, noise=.12, seed=abs(int(x * 50)))
    def logs(s, x, z, n=3, L=1., r=.09, ry=0, y=0, tint=1.):
        with s.at(x, y, z, ry):
            for row in range(n):
                for i in range(n - row): s.rod((-L / 2, r + row * r * 1.72, (i - (n - row - 1) / 2) * r * 2), (L / 2, r + row * r * 1.72, (i - (n - row - 1) / 2) * r * 2), r, K.BARK, tint, seg=8)
    def hay(s, x, z, y=0, w=.5, ry=0): s.box(w, w * .6, w * .7, x, y, z, K.HAY, ry=ry, bev=.07)
    def rack(s, x, z, ry=0, kind='sword', y=0):
        with s.at(x, y, z, ry):
            for X in (-.35, .35): s.box(.05, .62, .05, X, 0, 0, K.BEAM); s.box(.05, .05, .3, X, 0, 0, K.BEAM)
            s.box(.78, .04, .05, 0, .5, .02, K.BEAM); s.box(.78, .04, .05, 0, .2, .04, K.BEAM)
            for i in range(4):
                X = -.25 + i * .165
                if kind == 'spear': s.rod((X, 0, .12), (X, 1.0, .02), .014, K.BEAM, '9b7448', seg=4); s.cone(.035, .16, X, .98, .02, 5, K.STEEL)
                else: s.box(.045, .5, .012, X, .16, .07, K.STEEL, bev=0); s.box(.13, .03, .035, X, .62, .07, K.GOLD, bev=0); s.box(.028, .12, .028, X, .64, .07, K.LEATHER, .6, bev=0)
    def target(s, x, z, ry=0, y=0, r=.34):
        with s.at(x, y, z, ry):
            for X in (-.2, .2): s.rod((X, 0, .1), (X * .5, .95, -.06), .028, K.BEAM)
            s.rod((0, 0, -.35), (0, .8, -.05), .028, K.BEAM)
            with s.at(0, .6, .03, 0, pi / 2 - .12):
                s.lathe([(r, -.05), (r, .05)], 14, K.HAY)
                for i, (q, c, t) in enumerate(((1, 'f0e8d8', 0), (.72, 'b8261e', 0), (.44, 'f0e8d8', 0), (.2, 'b8261e', 0))): s.lathe([(r * q, .05 + i * .003), (0, .051 + i * .003)], 14, K.CLOTH, c)
    def shield(s, x, y, z, r=.16, ry=0, rx=0, team=1, boss=K.STEEL, tint=1., pat=None):
        with s.at(x, y, z, ry, rx):
            with s.at(0, 0, 0, 0, pi / 2): s.lathe([(r, 0), (r * .96, .02), (r * .3, .045), (0, .05)], 14, K.PLANK, tint, team=team); s.lathe([(r * 1.04, -.005), (r * 1.06, .015), (r * .97, .025)], 14, K.STEEL, .75); s.dome(r * .28, .05, 0, .04, 0, 8, 3, boss)
    def pebbles(s, n, R, seed=1, r=(.05, .13), mat=K.ROCK, tint=1., inner=0):
        g = np.random.default_rng(seed)
        for i in range(n): a = g.random() * 6.28; d = inner + g.random() * (R - inner); q = g.uniform(*r); s.kaya(q * 1.12, math.sin(a) * d, q * .25, math.cos(a) * d, mat, tint, .72, 1., g.uniform(.75, 1.1), 11, i + seed * 31, pah=0, ry=g.random() * 6.28)
    def torch(s, x, y, z, ry=0): s.rod((x, y, z), (x + math.sin(ry) * .1, y + .22, z + math.cos(ry) * .1), .018, K.BEAM, .7, seg=5); s.ball(.05, x + math.sin(ry) * .1, y + .27, z + math.cos(ry) * .1, 6, 5, K.FLAT, (1.6, .9, .3), sy=1.5, fl=1)
    # --- çıktı
    def tekle(s):
        """tıpatıp üst üste binen üçgenleri ayıkla (köşe direkleri gibi): yoksa gölge pişirmede simsiyah çıkarlar"""
        K_ = []; W = []
        for i, p in enumerate(s.parts):
            if len(p[6]): T = np.round(p[0][p[6]] * 800).astype(np.int64); o = np.lexsort((T[:, :, 2], T[:, :, 1], T[:, :, 0]), axis=1); T = np.take_along_axis(T, o[:, :, None], 1).reshape(-1, 9); K_.append(np.concatenate([T, np.round(nrm3(p[1][p[6]].sum(1)) * 2).astype(np.int64)], 1)); W.append(np.stack([np.full(len(T), i), np.arange(len(T))], 1))
        if not K_: return
        K_ = np.concatenate(K_)[::-1]; W = np.concatenate(W)[::-1]; _, f = np.unique(K_, axis=0, return_index=True); at = np.ones(len(W), bool); at[f] = False
        for i in np.unique(W[at][:, 0]): p = list(s.parts[i]); k = np.ones(len(p[6]), bool); k[W[at & (W[:, 0] == i)][:, 1]] = False; p[6] = p[6][k]; s.parts[i] = tuple(p)
    def bake(s):
        s.tekle()
        P, N, U, C, X, B, F = [], [], [], [], [], [], []; o = 0
        for p in s.parts: P.append(p[0]); N.append(p[1]); U.append(p[2]); C.append(p[3]); X.append(p[4]); B.append(p[5]); F.append(p[6] + o); o += len(p[0])
        return dict(P=np.concatenate(P), N=np.concatenate(N), UV=np.concatenate(U), C=np.concatenate(C), X=np.concatenate(X), B=np.concatenate(B), F=np.concatenate(F), AO=np.concatenate([s.aos.get(i, np.ones(len(p[0]))) for i, p in enumerate(s.parts)]), anchors=s.anchors)
