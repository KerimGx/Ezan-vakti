"""İskeletler + el/ayak hedefli (IK) animasyonlar. Çıktı: her kare için kemik başına 3x4 deri matrisi."""
import numpy as np, math
from math import sin, cos, pi
V = lambda *a: np.array(a, float)
HIPS, CHEST, HEAD, ARM_R, FORE_R, ARM_L, FORE_L, TH_R, SH_R, TH_L, SH_L, WR, WL, CAPE, HB, HN, HH, L0, L0b, L1, L1b, L2, L2b, L3, L3b, TAIL, FT_R, FT_L, L0a, L0c, L1a, L1c, L2a, L2c, L3a, L3c, HC, TAIL2 = range(38)
NB = 38
SEAT = .45  # binicinin yükselme payı
LIFT = .05  # bacak uzatması: pozlar eski boyla yazılır, hedefler burada yükselir
REST = {HIPS: V(0, .65, 0), CHEST: V(0, .75, 0), HEAD: V(0, 1.05, 0), ARM_R: V(-.17, .98, 0), FORE_R: V(-.185, .785, 0), ARM_L: V(.17, .98, 0), FORE_L: V(.185, .785, 0), TH_R: V(-.075, .65, 0), SH_R: V(-.08, .36, 0), TH_L: V(.075, .65, 0), SH_L: V(.08, .36, 0), WR: V(-.2, .59, 0), WL: V(.2, .59, 0), CAPE: V(0, 1.0, -.09)}
ANK = {0: V(-.085, .07, 0), 1: V(.085, .07, 0)}
HREST = {HB: V(0, .78, 0), HN: V(0, .88, .35), HH: V(0, 1.27, .615), L0: V(-.105, .7, .25), L0b: V(-.11, .315, .258), L1: V(.105, .7, .25), L1b: V(.11, .315, .258), L2: V(-.1, .78, -.35), L2b: V(-.116, .42, -.495), L3: V(.1, .78, -.35), L3b: V(.116, .42, -.495), TAIL: V(0, .94, -.5)}
SREST = {HB: V(0, .66, 0), HN: V(0, .7, .27), HH: V(0, 1.04, .53), L0: V(-.11, .52, .235), L0b: V(-.11, .25, .25), L1: V(.11, .52, .235), L1b: V(.11, .25, .25), L2: V(-.12, .55, -.31), L2b: V(-.12, .285, -.4), L3: V(.12, .55, -.31), L3b: V(.12, .285, -.4), TAIL: V(0, .76, -.49)}
DREST = {HB: V(0, .8, 0), HN: V(0, .86, .27), HH: V(0, 1.27, .56), L0: V(-.085, .7, .2), L0b: V(-.092, .335, .23), L1: V(.085, .7, .2), L1b: V(.092, .335, .23), L2: V(-.09, .78, -.33), L2b: V(-.1, .45, -.48), L3: V(.09, .78, -.33), L3b: V(.1, .45, -.48), TAIL: V(0, .92, -.48)}
import dort, insan
from dort import w1, w2
def _quad(R, k):
    g = dort.RIG[k]; xf, xh = g['x']; f, h = g['f'], g['h']; W_ = lambda s, x, j: V(s * x, j[0], j[1])
    for s, a, u, b, c in ((-1, L0a, L0, L0b, L0c), (1, L1a, L1, L1b, L1c)): R[a] = W_(s, xf, f['SP']); R[u] = W_(s, xf, f['E']); R[b] = W_(s, xf, f['C']); R[c] = W_(s, xf, f['F'])
    for s, a, u, b, c in ((-1, L2a, L2, L2b, L2c), (1, L3a, L3, L3b, L3c)): R[a] = W_(s, xh, h['H']); R[u] = W_(s, xh, h['S']); R[b] = W_(s, xh, h['K']); R[c] = W_(s, xh, h.get('F', h['K']))
    R[HC] = V(0, *g['ls']); R[TAIL2] = V(0, *g['t2']); R['rig'] = g; R['F'] = [V(s * x, 0, j['T'][1]) for j, x in ((f, xf), (h, xh)) for s in (-1, 1)]
_quad(HREST, 'at'); _quad(SREST, 'koyun'); _quad(DREST, 'geyik')
FOOT = lambda H: [V(H[L0b][0], 0, H[L0b][2] + .03), V(H[L1b][0], 0, H[L1b][2] + .03), V(H[L2b][0], 0, H[L2b][2] + .07), V(H[L3b][0], 0, H[L3b][2] + .07)]
def legik(S, K, F, T, sg):
    """yan düzlemde (y,z) iki kemikli bacak: ayağı F'den T'ye götüren omuz/diz açıları; sg=+1 diz öne, -1 topuk geriye"""
    an = lambda v: math.atan2(v[2], -v[1]); a = math.hypot(*(K - S)[1:]); b = math.hypot(*(F - K)[1:]); v = T - S; d = min(max(math.hypot(v[1], v[2]), abs(a - b) + .02), (a + b) * .9995); al = math.acos(max(-1, min(1, (a * a + d * d - b * b) / (2 * a * d)))); fu = an(v) + sg * al
    e = V(0, -cos(fu) * a, sin(fu) * a); h = V(0, -cos(an(v)) * d, sin(an(v)) * d); x = an(K - S) - fu; return x, an(F - K) - an(h - e) - x
def rx(a): c, s = cos(a), sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c.real]])
def ry(a): c, s = cos(a), sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a): c, s = cos(a), sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def eul(e): return ry(e[1]) @ rx(e[0]) @ rz(e[2])
def orth(M):
    """en yakın dönme matrisi"""
    U_, _, Vt = np.linalg.svd(M); return U_ @ np.diag([1, 1, np.linalg.det(U_ @ Vt)]) @ Vt
def arasi(A_, B_, t):
    """iki dönme matrisi arası, en kısa yoldan"""
    D = A_.T @ B_; c = max(-1., min(1., (np.trace(D) - 1) / 2)); th = math.acos(c)
    if th < 1e-5: return B_
    w, v = np.linalg.eigh((D + D.T) / 2); k = v[:, 2]; k = k if k @ V(D[2, 1] - D[1, 2], D[0, 2] - D[2, 0], D[1, 0] - D[0, 1]) >= 0 else -k; K_ = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); a = th * t; return A_ @ (np.eye(3) + sin(a) * K_ + (1 - cos(a)) * K_ @ K_)
def un(v): return v / (np.linalg.norm(v) + 1e-9)
def frame(d, n): d = un(d); n = un(n - d * (n @ d)); return np.stack([d, n, np.cross(d, n)], 1)
def ik(S, H, a, b, pole):
    v = H - S; d = np.linalg.norm(v); d = min(max(d, abs(a - b) + 1e-3), (a + b) * .9995); u = un(v); c = (a * a + d * d - b * b) / (2 * a * d); c = min(1, max(-1, c)); p = pole - u * (pole @ u); p = un(p); E = S + u * a * c + p * a * math.sqrt(1 - c * c); return E, S + u * d
def limb(S, H, S0, E0, H0, pole, n0, W):
    a = np.linalg.norm(E0 - S0); b = np.linalg.norm(H0 - E0); E, H = ik(S, H, a, b, pole); u = un(H - S); n = np.cross(u, pole); s = 1 if n0[0] * 1 > 0 else -1
    n = un(np.cross(E - S, H - E)) if np.linalg.norm(np.cross(un(E - S), un(H - E))) > .05 else un(-np.cross(u, pole)) * 1.
    nr = V(-1, 0, 0) if s < 0 else V(1, 0, 0); R1 = frame(E - S, n) @ frame(E0 - S0, nr).T; R2 = frame(H - E, n) @ frame(H0 - E0, nr).T; return R1, R2, E, H
def solve(p, mounted=False, H=None, seat=None, hind=-1):
    """poz sözlüğünden 26 kemik için 3x4"""
    HREST = H or globals()['HREST']; M = np.zeros((NB, 3, 4)); M[:, :, :3] = np.eye(3); up = seat if seat is not None else V(0, SEAT if mounted else 0, 0); G = lambda k: REST[k] + up
    root_o = V(*p.get('root', (0, 0, 0))); RR = eul(p.get('rootr', (0, 0, 0))); piv = V(*p.get('rootp', (0, 0, 0)))
    def put(b, R, pos, rest): M[b, :, :3] = R; M[b, :, 3] = pos - R @ rest
    bR = np.eye(3); bo = V(0, 0, 0)
    if mounted or 'hb' in p:
        bR = eul(p.get('hb', (0, 0, 0))); bo = V(*p.get('hbo', (0, 0, 0))); hp = HREST[HB] + bo; put(HB, bR, hp, HREST[HB]); at = lambda k, R0, P0, r0: P0 + R0 @ (HREST[k] - r0)
        nR = bR @ eul(p.get('hn', (0, 0, 0))); nP = at(HN, bR, hp, HREST[HB]); put(HN, nR, nP, HREST[HN]); hR = nR @ eul(p.get('hh', (0, 0, 0))); hP = at(HH, nR, nP, HREST[HN]); put(HH, hR, hP, HREST[HH])
        rg = HREST['rig']; ft = p.get('feet', [(0, 0)] * 4); fk = p.get('fk', 0.); cR = bR @ eul(p.get('hc', (0, 0, 0))); cP = at(HC, bR, hp, HREST[HB]); put(HC, cR, cP, HREST[HC])
        for i, (a, u, b, c) in enumerate(((L0a, L0, L0b, L0c), (L1a, L1, L1b, L1c), (L2a, L2, L2b, L2c), (L3a, L3, L3b, L3c))):
            fr = i < 2; J = rg['f'] if fr else rg['h']; bR_, o, r0 = (bR, hp, HREST[HB]) if fr else (cR, cP, HREST[HC]); q = tuple(ft[i]); F0 = HREST['F'][i]
            if len(q) == 2: y = q[1]; q = (q[0], y, min(1.3, max(0, y * (3.4 if fr else 2.2))), max(0., 1 - y / .05), max(-1., min(1., q[0] / .28)), min(.5, y * 1.4) if fr else -min(.4, y))
            w = F0 + V(0, q[1], q[0]); w[0] += q[6] if len(q) > 6 else 0; T = bR_.T @ (w - o) + r0; al = math.atan2(bR_[2, 1], bR_[1, 1]); top = J['SP'] if fr else J['H']; S = dort.leg(J, fr, dort.A2(T[1], T[2]), q[2] - al, q[3], q[4], q[5]); g = math.asin(max(-.3, min(.3, (T[0] - F0[0]) / max(.2, top[0] - T[1]))))
            if fk > 0: x, y = p.get('legs', [(0, 0)] * 4)[i]; S2_ = dort.legfk(J, fr, x, y); S = [(s1[0] * (1 - fk) + s2[0] * fk, s1[1], s1[2] * (1 - fk) + s2[2] * fk) for s1, s2 in zip(S, S2_)]; g *= 1 - fk
            Z = rz(g); tp = V(F0[0], top[0], top[1])
            for bn, (th, j0, j1) in zip((a, u, b, c), S): R = Z @ rx(th); P0 = tp + Z @ (V(F0[0], j1[0], j1[1]) - tp); put(bn, bR_ @ R, o + bR_ @ (P0 - r0), V(F0[0], j0[0], j0[1]))
        tR = cR @ eul(p.get('tail', (0, 0, 0))); tP = at(TAIL, cR, cP, HREST[HC]); put(TAIL, tR, tP, HREST[TAIL]); put(TAIL2, tR @ eul(p.get('tail2', (0, 0, 0))), at(TAIL2, tR, tP, HREST[TAIL]), HREST[TAIL2])
    mv = (lambda x: bR @ (x - HREST[HB]) + HREST[HB] + bo) if mounted else (lambda x: x)
    dh = V(*p.get('hips', (0, 0, 0))); dh[1] *= 1 if mounted or dh[1] > 0 else .65 / .6; h = G(HIPS) + dh; Rh = eul(p.get('hipr', (0, 0, 0))); 
    if mounted: h = mv(h); Rh = bR @ Rh
    put(HIPS, Rh, h, G(HIPS)); Rc = Rh @ eul(p.get('chest', (0, 0, 0))); c = h + Rh @ (REST[CHEST] - REST[HIPS]); put(CHEST, Rc, c, G(CHEST)); he = c + Rc @ (REST[HEAD] - REST[CHEST]); 
    Rhd = Rc @ eul(p.get('head', (0, 0, 0))); put(HEAD, Rhd, he, G(HEAD)); put(CAPE, Rc @ rx(p.get('cape', .08)), c + Rc @ (REST[CAPE] - REST[CHEST]), G(CAPE))
    for s, (A, F, W, k) in enumerate(((ARM_R, FORE_R, WR, 'hR'), (ARM_L, FORE_L, WL, 'hL'))):
        sg = -1 if s == 0 else 1; t = p.get(k, (sg * .22, .56, .04)); sp = p.get(k + 's', 'm'); T = V(*t)
        T = T + V(0, LIFT if mounted or sp == 'c' else LIFT * min(1, max(0, T[1] / .6)), 0)
        if sp == 'c': T = c + Rc @ (T - REST[CHEST])
        else: T = mv(T + up) if mounted else T
        if s == 1 and 'gl' in p: g = p['gl']; T = T * (1 - g[3]) + (M[WR, :, :3] @ (REST[WR] + up + V(0, -.05, 0) + V(*g[:3])) + M[WR, :, 3]) * g[3]
        S0 = REST[A] - REST[CHEST]; e = Rc.T @ (T - c) - S0; r = np.linalg.norm(e) + 1e-6; S = c + Rc @ (S0 + V(-sg * .022 * ss_(-.1, .9, e[1] / r), .034 * ss_(-.25, .95, e[1] / r), .03 * ss_(.1, 1, e[2] / r) - .015 * ss_(.1, 1, -e[2] / r)))   # omuz kolla birlikte yükselir, öne kayar
        pole = V(*p.get('p' + k[1], (sg * .45, -.35, -.8))); pole = Rc @ pole; b_ = np.linalg.norm(REST[W] - REST[F]); R1, R2, E, H = limb(S, T, REST[A], REST[F], REST[W], pole, V(-1, 0, 0), None); put(A, R1, S, G(A)); put(F, R2, E, G(F)); w = p.get('w' + k[1])
        if w is None: Rw = R2
        else:
            d, u = V(*w[0]), V(*w[1]) if len(w) > 1 else V(0, 1, 0); d = un(d); u = u - d * (u @ d); u = un(u) if np.linalg.norm(u) > 1e-3 else un(np.cross(d, V(1, 0, 0))); Rw = np.stack([np.cross(u, d), u, d], 1); Rw = (Rc if p.get('w' + k[1] + 's') == 'c' else bR) @ Rw
        if s == 1 and 'gl' in p and w is None: # ikinci el sapı kavrar: baş parmak ekseni sap boyunca, avuç koldan gelir
            d = M[WR, :, :3] @ V(0, 0, 1); u = -(H - E); u = un(u / b_ - d * (u @ d) / b_ + .45 * M[WR, :, 1]); Rk = np.stack([np.cross(u, d), u, d], 1); Rw = arasi(R2, Rk, g[3]) if g[3] < 1 else Rk; H2 = T + (M[WR, :, :3] @ V(0, .0, 0)); off = V(0, -.05, 0); gp = T; T2 = gp - Rw @ off * g[3]
            R1, R2, E, H = limb(S, T2, REST[A], REST[F], REST[W], pole, V(-1, 0, 0), None); put(A, R1, S, G(A)); put(F, R2, E, G(F))
        put(W, Rw, H, G(W))
    for s, (A, F, k) in enumerate(((TH_R, SH_R, 'fR'), (TH_L, SH_L, 'fL'))):
        sg = -1 if s == 0 else 1; S = h + Rh @ (REST[A] - REST[HIPS]); T = V(*p.get(k, tuple(ANK[s]))); T = mv(T) if mounted else T; pole = V(*p.get('k' + k[1], (sg * .12, .1, 1))); R1, R2, E, H = limb(S, T, REST[A], REST[F], ANK[s], pole, V(1, 0, 0), None); put(A, R1, S, G(A)); put(F, R2, E, G(F)); fa = p.get('a' + k[1])
        if fa is not None: Rf = eul(fa); Rf = bR @ Rf if mounted else Rf
        elif mounted and abs(bR[1, 1]) > .8: Rf = bR @ rx(-.14)                                     # üzengide topuk aşağıda
        else: kf = min(1., max(0., (H[1] - .078) / .13)); Rf = orth(ry(sg * .16 + .5 * math.atan2(Rh[0, 2], Rh[2, 2])) * (1 - kf) + R2 @ rx(.25) * kf) if kf < 1 and Rh[1, 1] > .3 else R2 @ rx(.45)
        put((FT_R, FT_L)[s], Rf, H, G(F) * 0 + ANK[s] + up)
    if not mounted and 'hb' not in p: k = p.get('el', 1.); M[HC, :, :3] = M[WR, :, :3] * k; M[HC, :, 3] = M[WR, :, :3] @ G(WR) * (1 - k) + M[WR, :, 3]      # yayada HC: elden çıkan silah (cirit, balta, kumbara)
    if 'root' in p or 'rootr' in p:
        for b in range(NB): R, t = M[b, :, :3].copy(), M[b, :, 3].copy(); M[b, :, :3] = RR @ R; M[b, :, 3] = RR @ (t - piv) + piv + root_o
    return zemin(M, HREST) if p.get('yer') and hind < 0 else M
def zemin(M, H, fil=False):
    """düşen gövde ve uzuvlar toprağa girmez: gövde yükselir, her eklem kendi kalınlığı kadar yerin üstünde kalır, altındaki uzuv onunla döner"""
    rg = H['rig']; k = rg['f']['SP'][0] / .95; W = lambda b, x: M[b, :, :3] @ x + M[b, :, 3]
    alt = lambda b, c, a: W(b, c)[1] - math.sqrt(sum((M[b, 1, i] * a[i]) ** 2 for i in range(3)))      # elipsoidin en alçak yeri
    G = ((HB, V(0, 1.16, 0), (.42, .5, .75)),) if fil else ((HB, V(0, .8 * k, .12), (.23 * k ** .5, .32 * k, .4)), (HC, V(0, .79 * k, -.32), (.2, .26 * k, .27)))
    M[:, 1, 3] += max(0., -.015 - min(alt(*g) for g in G))
    def zincir(seq):
        """seq: (kemik, baş, uç, uçtaki yarıçap): uç yerin altına düşerse kemik başı çevresinde en kısa yoldan kalkar"""
        P = W(seq[0][0], seq[0][1]); Q = np.eye(3)
        for b, p0, p1, r in seq:
            R = Q @ M[b, :, :3]; d = R @ (p1 - p0); L = np.linalg.norm(d); r = r(R) if callable(r) else r
            if P[1] + d[1] < r:
                y = max(-L * .999, min(L * .985, r - P[1])); h = V(d[0], 0, d[2]); n = np.linalg.norm(h); h = h / n if n > 1e-3 else un(V(M[b, 0, 2], 0, M[b, 2, 2])); e = h * math.sqrt(L * L - y * y) + V(0, y, 0); a = np.cross(d, e) / (L * L); s = np.linalg.norm(a)
                if s > 1e-7: a /= s; c = float(d @ e) / (L * L); K_ = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); q = np.eye(3) + s * K_ + (1 - c) * K_ @ K_; Q = q @ Q; R = q @ R
            M[b, :, :3] = R; M[b, :, 3] = P - R @ p0; P = P + R @ (p1 - p0)
    f = 2.3 if fil else k
    for i, (a, u, b, c) in enumerate(((L0a, L0, L0b, L0c), (L1a, L1, L1b, L1c), (L2a, L2, L2b, L2c), (L3a, L3, L3b, L3c))):
        J = rg['f'] if i < 2 else rg['h']; j = ('SP', 'E', 'C', 'F', 'T') if i < 2 else ('H', 'S', 'K', 'F', 'T'); X = [V(H['F'][i][0], *J[q]) for q in j]
        zincir([(a, X[0], X[1], .085 * f), (u, X[1], X[2], .055 * f), (b, X[2], X[3], .045 * f), (c, X[3], X[4], lambda R: .045 * f * (1 - abs(R[1, 1])))])
    zincir([(HN, H[HN], H[HH], .11 * f), (HH, H[HH], H[HH] + V(0, -.2 * k, .28 * k), .07 * f)] + ([(TH_R, H[TH_R], H[TH_L], .09), (TH_L, H[TH_L], H[TH_L] + V(0, -.36, .04), .06)] if fil else [])); zincir([(TAIL, H[TAIL], H[TAIL2], .035), (TAIL2, H[TAIL2], H[TAIL2] + V(0, -.32 * k, -.03), .035)])
    up = EUP if fil else V(0, SEAT, 0)
    if not fil: [zincir([(A, REST[A] + up, REST[F] + up, .075), (F, REST[F] + up, ANK[s] + up, .055), (T, ANK[s] + up, ANK[s] + up + V(0, -.05, .12), .035)]) for s, (A, F, T) in enumerate(((TH_R, SH_R, FT_R), (TH_L, SH_L, FT_L)))]
    for A, F, w in ((ARM_R, FORE_R, WR), (ARM_L, FORE_L, WL)):
        zincir([(A, REST[A] + up, REST[F] + up, .06), (F, REST[F] + up, REST[w] + up, .06 if w == WR else .1)]); g = REST[w] + up; P = M[F, :, :3] @ g + M[F, :, 3]; M[w, :, 3] = P - M[w, :, :3] @ g
        if w == WR:                                                                                           # elindeki silah yere saplanmaz, üstüne yatar
            d = M[w, :, 2].copy(); y = max((.03 - P[1]) / 1.25, min((P[1] - .03) / .45, d[1])); e = un(un(V(d[0], 0, d[2])) * math.sqrt(max(0., 1 - y * y)) + V(0, y, 0)); n = np.cross(d, e); s = np.linalg.norm(n)
            if s > 1e-6: a = n / s; K_ = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); R = (np.eye(3) + s * K_ + (1 - float(d @ e)) * K_ @ K_) @ M[w, :, :3]; M[w, :, :3] = R; M[w, :, 3] = P - R @ g
    return M
# --- ara değerleme ile anahtar pozlar
def lerp(a, b, t):
    o = {}
    for k in set(a) | set(b):
        x, y = a.get(k, b.get(k)), b.get(k, a.get(k)); 
        if isinstance(x, str) or x is None: o[k] = x; continue
        X, Y = np.array(x, float), np.array(y, float); o[k] = X * (1 - t) + Y * t if X.shape == Y.shape else x
        o[k] = float(o[k]) if o[k].ndim == 0 else o[k]
    return o
def ease(t, k): return {'l': t, 's': t * t * (3 - 2 * t), 'i': t ** 2.2, 'o': 1 - (1 - t) ** 2.2, 'h': t ** 4}[k]
def keys(*ks):
    """(t, poz, geçiş) listesi"""
    def f(t):
        for (t0, a, _), (t1, b, e) in zip(ks, ks[1:]):
            if t <= t1 + 1e-9: return lerp(a, b, ease((t - t0) / (t1 - t0 + 1e-9), e))
        return ks[-1][1]
    return f
def dortlu(d, u):
    """silahın ucu d, sırtı u: birim dördey (w, x, y, z)"""
    d = un(np.array(d, float)); u = np.array(u, float); u = un(u - d * (u @ d)); m = np.stack([np.cross(u, d), u, d], 1); q = np.array([1 + m[0, 0] + m[1, 1] + m[2, 2], 1 + m[0, 0] - m[1, 1] - m[2, 2], 1 - m[0, 0] + m[1, 1] - m[2, 2], 1 - m[0, 0] - m[1, 1] + m[2, 2]]); i = int(q.argmax()); r = math.sqrt(q[i]) * 2
    return np.array(((r / 4, (m[2, 1] - m[1, 2]) / r, (m[0, 2] - m[2, 0]) / r, (m[1, 0] - m[0, 1]) / r), ((m[2, 1] - m[1, 2]) / r, r / 4, (m[0, 1] + m[1, 0]) / r, (m[0, 2] + m[2, 0]) / r), ((m[0, 2] - m[2, 0]) / r, (m[0, 1] + m[1, 0]) / r, r / 4, (m[1, 2] + m[2, 1]) / r), ((m[1, 0] - m[0, 1]) / r, (m[0, 2] + m[2, 0]) / r, (m[1, 2] + m[2, 1]) / r, r / 4))[i])
def qmul(a, b): return np.array([a[0] * b[0] - a[1:] @ b[1:], *(a[0] * b[1:] + b[0] * a[1:] + np.cross(a[1:], b[1:]))])
def qlog(q): n = np.linalg.norm(q[1:]); return q[1:] / n * 2 * math.atan2(n, q[0]) if n > 1e-9 else np.zeros(3)
def qexp(v): n = np.linalg.norm(v); return np.array([cos(n / 2), *(v / n * sin(n / 2))]) if n > 1e-9 else np.array([1., 0, 0, 0])
def qdu(q): w, x, y, z = q; return np.array([(2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)), (2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x))])
def silah(P, k, kilit=()):
    """silahın anahtarlar arasındaki yolu. Ağız sapın dirsekten uzak yanındadır (el böyle kavrar): her anahtarda hangi yüzün öne bakacağı
    ön kola ve komşu anahtarlara göre seçilir; `kilit` anlarında (vuruş anı) yazıldığı gibi kalır. Yarım tura yakın dönüşler başın üstünden geçer."""
    n = len(P); W, F = (WR, FORE_R) if k == 'wR' else (WL, FORE_L); Q = []; C_ = []
    for t, p, _ in P:
        d, u = p[k]; d = un(np.array(d, float)); u = np.array(u, float); u = un(u - d * (u @ d)); M = solve({q: v for q, v in p.items() if q not in ('gl', 'yer')}, 'hb' in p); b = M[HB, :, :3] if 'hb' in p else np.eye(3); f = b.T @ M[F, :, 1]; f = f - d * (f @ d); l = np.linalg.norm(f)
        c = (f @ u); lk = any(abs(t - x) < 1e-6 for x in kilit); Q.append((dortlu(d, u), dortlu(d, -u))); C_.append((max(0., -c) * l, 9. if lk else max(0., c) * l))
    def ara(a, b): # b'nin işareti: kısa yol, yarım tura yakınsa üstten
        r = qmul(a * (1, -1, -1, -1), b); th = 2 * math.acos(min(1., abs(r[0]))); s = 1 if r[0] >= 0 else -1
        if th > 2.7: y = [qdu(qmul(a, qexp(qlog(r * g) / 2)))[0][1] for g in (1, -1)]; s = 1 if y[0] > y[1] else -1
        return s, 1.6 * ((th if (r[0] >= 0) == (s > 0) else 2 * pi - th) / pi) ** 2
    best = {i: (C_[0][i], [i]) for i in (0, 1)}
    for j in range(1, n): best = {i: min(((best[a][0] + C_[j][i] + ara(Q[j - 1][a], Q[j][i])[1], best[a][1] + [i]) for a in (0, 1)), key=lambda x: x[0]) for i in (0, 1)}
    if np.allclose(P[0][1][k], P[-1][1][k]): # başı sonu aynı duruş: aynı yüz
        def yol(i0):
            b = {i0: (C_[0][i0], [i0])}
            for j in range(1, n): b = {i: min(((b[a][0] + C_[j][i] + ara(Q[j - 1][a], Q[j][i])[1], b[a][1] + [i]) for a in b), key=lambda x: x[0]) for i in (0, 1)}
            return b[i0]
        c, yl = min(yol(0), yol(1), key=lambda x: x[0])
    else: c, yl = min(best.values(), key=lambda x: x[0])
    q = [Q[0][yl[0]]]
    for j in range(1, n): b = Q[j][yl[j]]; q.append(b * ara(q[-1], b)[0])
    V_ = [qlog(qmul(q[j] * (1, -1, -1, -1), q[j + 1])) for j in range(n - 1)]; IZ.append((k, [t for t, _, _ in P], yl, q))
    def at(a, u, h, f0, f1):
        Y = V_[a]; T = [t for t, _, _ in P]; m0 = m1 = 0
        if a > 0 and f0: m0 = f0 * (Y + V_[a - 1]) / (T[a + 1] - T[a - 1]) * h
        if a + 2 < n and f1: m1 = f1 * (V_[a + 1] + Y) / (T[a + 2] - T[a]) * h
        return qdu(qmul(q[a], qexp((u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * Y + (u ** 3 - u * u) * m1)))
    return at
IZ = []
def spl(*ks, kilit=()):
    """(t, poz, akış) anahtarlarından yumuşak eğri: akış 0 = o pozda dur, 1 = içinden akıp geç"""
    K = set().union(*(set(q[1]) for q in ks)); P = []
    first = {k: next(q[1][k] for q in ks if k in q[1]) for k in K}; cur = dict(first)
    for t, p, f in ks: cur = {**cur, **p}; P.append((t, cur, f))
    SL = {k: silah(P, k, kilit) for k in ('wR', 'wL') if k in K and first[k] is not None}
    def at(t):
        for a in range(len(P) - 1):
            if t <= P[a + 1][0] + 1e-9: break
        t0, A, f0 = P[a]; t1, B_, f1 = P[a + 1]; h = t1 - t0 + 1e-9; u = min(1., max(0., (t - t0) / h)); o = {}
        for k in K:
            x, y = A[k], B_[k]
            if k in SL: o[k] = SL[k](a, u, h, f0, f1); continue
            if isinstance(x, str) or x is None: o[k] = x; continue
            X, Y = np.array(x, float), np.array(y, float); m0 = m1 = 0
            if a > 0 and f0: m0 = f0 * (Y - np.array(P[a - 1][1][k], float)) / (t1 - P[a - 1][0]) * h
            if a + 2 < len(P) and f1: m1 = f1 * (np.array(P[a + 2][1][k], float) - X) / (P[a + 2][0] - t0) * h
            r = (2 * u ** 3 - 3 * u * u + 1) * X + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * Y + (u ** 3 - u * u) * m1; o[k] = float(r) if r.ndim == 0 else r
        return o
    return at
def loop(pts, t):
    """kapalı Catmull-Rom: pts = [(faz, vektör)...]"""
    t = t % 1; n = len(pts); i = max(q for q in range(n) if pts[q][0] <= t + 1e-9); g = lambda q: (pts[q % n][0] + (q // n), np.array(pts[q % n][1], float)); (t0, a), (t1, b), (tp, p), (tn, q) = g(i), g(i + 1), g(i - 1), g(i + 2); h = t1 - t0; u = (t - t0) / h; m0 = (b - p) / (t1 - tp) * h; m1 = (q - a) / (tn - t0) * h
    return (2 * u ** 3 - 3 * u * u + 1) * a + (u ** 3 - 2 * u * u + u) * m0 + (-2 * u ** 3 + 3 * u * u) * b + (u ** 3 - u * u) * m1
S2 = lambda t, p=0.: sin((t + p) * 2 * pi)
ss_ = insan.ss
FEET = dict(fR=(-.12, .07, -.08), fL=(.1, .07, .1))
SHL = dict(hL=(.13, .74, .26), pL=(.9, -.5, -.1))      # kalkan önde
def mrg(*d): o = {}; [o.update(x) for x in d]; return o
# --- duruşlar (gevşek, savaş, koşu)
A_SWORD = mrg(dict(hR=(-.27, .62, .16), wR=((-.12, .86, .5), (0, .4, -.9))), dict(hL=(.17, .7, .2), pL=(.9, -.5, -.1)))
A_SPEAR = mrg(dict(hR=(-.28, .74, .14), wR=((0, 1, .06), (0, 0, -1))), dict(hL=(.17, .7, .2), pL=(.9, -.5, -.1)))
A_2H = dict(hR=(-.16, .66, .2), hL=(.02, .56, .24), wR=((-.42, .86, .3), (0, .3, -1)), gl=(0, 0, -.17, 1.))
A_BOW = dict(hR=(-.22, .56, .06), hL=(.24, .64, .16), wL=((.1, .95, .35), (0, .3, -1)))
A_GUN = dict(hR=(-.2, .68, .1), hL=(.0, .78, .2), wR=((.35, .92, .1), (0, .1, -1)), gl=(0, -.04, .27, 1.))
A_TOOL = dict(hR=(-.25, .6, .14), hL=(.24, .58, .06), wR=((-.1, .5, .85), (0, 1, -.4)))
A_STAFF = dict(hR=(-.27, .8, .16), hL=(.2, .62, .1), wR=((0, 1, 0), (0, 0, -1)))
A_CARRY = dict(hR=(-.13, .7, .24), hL=(.13, .7, .24), wR=((0, -1, .2), (0, 0, -1)))
A_DUAL = dict(hR=(-.28, .62, .18), wR=((-.1, .8, .6), (0, .5, -.8)), hL=(.28, .62, .18), wL=((.1, .8, .6), (0, .5, -.8)))
G_SWORD = mrg(dict(hR=(-.27, .82, .1), wR=((.1, .9, .42), (0, .4, -.9))), SHL)
G_SPEAR = mrg(dict(hR=(-.25, .8, .02), wR=((.06, .1, 1), (0, 1, -.1))), SHL)
G_2H = dict(hR=(-.14, .74, .22), hL=(.0, .62, .27), wR=((-.1, .82, .56), (0, .5, -.85)), gl=(0, 0, -.17, 1.))
G_BOW = dict(hR=(-.08, .8, .2), hL=(.12, .78, .32), wL=((.12, .95, .25), (0, .25, -1)), pR=(-.7, -.8, -.05))
G_GUN = dict(hR=(-.15, .74, .1), hL=(.0, .84, .32), wR=((.12, .35, .93), (0, .93, -.35)), pR=(-1, -.2, -.3), pL=(.9, -.6, -.1), gl=(0, -.04, .27, 1.))
G_DUAL = dict(hR=(-.24, .78, .22), wR=((.15, .8, .6), (0, .5, -.8)), hL=(.26, .66, .26), wL=((-.2, .6, .78), (0, .5, -.8)))
R_SWORD = mrg(dict(hR=(-.27, .72, .1), wR=((-.12, .72, .68), (0, .6, -.8))), SHL)
R_SPEAR = mrg(dict(hR=(-.26, .66, .06), wR=((.04, .24, .97), (0, 1, -.2))), SHL)
R_2H = dict(hR=(-.17, .78, .14), hL=(-.02, .66, .22), wR=((-.35, .82, -.45), (-.2, -.4, -.9)), gl=(0, 0, -.17, 1.))
R_BOW = dict(hR=(-.2, .74, .1), hL=(.24, .7, .12), wL=((.1, .75, .65), (0, .6, -.8)))
R_GUN = dict(hR=(-.16, .68, .16), hL=(.08, .84, .2), wR=((.5, .85, .1), (0, .1, -1)), gl=(0, -.04, .27, 1.))
R_TOOL = dict(hR=(-.23, .74, .12), hL=(.23, .74, .12), wR=((-.05, .6, .8), (0, .8, -.6)))
R_STAFF = dict(hR=(-.27, .78, .14), hL=(.22, .72, .1), wR=((0, .95, .3), (0, .3, -1)))
R_DUAL = dict(hR=(-.27, .76, .1), wR=((-.15, .5, .85), (0, .8, -.5)), hL=(.27, .76, .1), wL=((.15, .5, .85), (0, .8, -.5)))
def swingarms(arms, f, b, amp, el=.0, wk=.45, wb=.05, yaw=0.):
    """kolları omuzdan salla: f(±1) sağ/sol evresi, b gövde zıplaması; silah kolun gerisinden gelir, elde hafifçe oynar"""
    o = dict(arms); two = 'gl' in arms
    for q, k in (('hR', -1), ('hL', 1)):
        if q not in arms or (two and q == 'hL'): continue
        s = f(0) * k; am = amp * (.35 if two else 1); an = am * s; S = V(k * .17, .93, 0); v = V(*arms[q]) - S; v = rx(-an) @ v * (1 - el * max(0, s) + .03 * max(0, -s)); v[0] -= k * .05 * max(0, s) * am; v[1] += .012 * b; o[q] = tuple(S + v); o[q + 's'] = 'c'
        w = 'w' + q[1]
        if w in arms: g = f(.07) * k; R = rx(-am * g * wk + wb * b); o[w] = tuple(tuple(R @ V(*x)) for x in arms[w])
    return o
def idle(arms):
    """ayakta: ağırlığını bir ayağından ötekine verir, nefes alır, çevresine bakınır"""
    def f(t):
        b = S2(2 * t); w = insan.cyc([(0, -1), (.4, -1), (.52, 1), (.9, 1)], t); br = .5 + .5 * b; lk = insan.cyc([(0, 0), (.1, 0), (.17, .55), (.3, .5), (.37, 0), (.58, 0), (.65, -.6), (.78, -.45), (.86, 0)], t); q = {k: (v[0] + .012 * w, v[1] + .006 * b, v[2] + .006 * S2(2 * t, .1)) if k in ('hR', 'hL') else v for k, v in arms.items()}
        up = max(0., 1 - abs(t - .46) / .05); h = .05 * up; r = max(0, -w); l = max(0, w)
        return mrg(dict(fR=(-.1 - .012 * l, .07, -.03 + .05 * l), fL=(.1 + .012 * r, .07 + .3 * h, .05 + .03 * r), aR=(.0, -.22 - .12 * l, 0), aL=(.3 * h, .2 + .14 * r, 0)), dict(hips=(.03 * w, -.014 + .002 * b, 0), hipr=(-.01, .05 * w, .055 * w), chest=(.015 + .022 * br, -.05 * w + .18 * lk, -.075 * w), head=(-.03 - .012 * br, .75 * lk, .03 * w - .02 * lk), cape=.09 + .04 * S2(2 * t, .2)), q)
    return f
def guard(arms, side=.0):
    """dövüş duruşu: dizler kırık, ağırlık öne arkaya gider, silah ucu dolanır"""
    def f(t):
        b = S2(2 * t); w = S2(t); q = {k: (v[0] + .012 * w, v[1] + .012 * S2(2 * t, -.1), v[2] + .018 * w) if k in ('hR', 'hL') else v for k, v in arms.items()}
        if 'wR' in arms: R = rx(.07 * S2(t, -.1)) @ rz(.06 * S2(t, .15)); q['wR'] = tuple(tuple(R @ V(*x)) for x in arms['wR'])
        return mrg(FT_G, dict(hips=(.014 * w, -.06 + .011 * b, .022 * w), hipr=(.05, -.32 + side, -.02 * w), chest=(.12 + .02 * b, -.02 - side * .5, .03 * w), head=(-.12 - .01 * b, .32 - side * .5, 0), cape=.16 + .05 * b), q)
    return f
def walk(arms, swing=1., drop=0.):
    """yürüyüş: insan.WALK; leğen döner ve yatar, omuzlar ters yöne döner, baş düz kalır"""
    def f(t):
        c = lambda o: -w1(t, .02 + o); b = w2(t, .3); a = swingarms(arms, c, b, .5 * swing + .03, .06); (R, tr), (L, tl) = insan.WALK.foot(t, -1), insan.WALK.foot(t + .5, 1); y = insan.walk_y(t) - drop
        return mrg(dict(fR=R, fL=L, aR=(tr, -.13, 0), aL=(tl, .13, 0), hips=(-.017 * w1(t, .3), y / (1.0833 if y < 0 else 1), .006 * w2(t, .45)), hipr=(.035, .085 * w1(t, .02), -.05 * w1(t, .14)), chest=(.035 + .012 * w2(t, .1), -.19 * w1(t, .03), .05 * w1(t, .16)), head=(-.045 - .015 * w2(t, .12), .1 * w1(t, .03), .0), cape=.2 + .06 * w2(t, .2)), a)
    return f
def run(arms, swing=1., lean=.2):
    """koşu: insan.RUN; iki basış arası havada, dizler çekilir, topuk kalçaya savrulur"""
    def f(t):
        c = lambda o: -w1(t, .04 + o); b = w2(t, .42); a = swingarms(arms, c, b, .85 * swing + .05, .16, .35, .09); (R, tr), (L, tl) = insan.RUN.foot(t, -1), insan.RUN.foot(t + .5, 1); y = insan.run_y(t)
        return mrg(dict(fR=R, fL=L, aR=(tr, -.07, 0), aL=(tl, .07, 0), hips=(-.008 * w1(t, .16), y / (1.0833 if y < 0 else 1), .02), hipr=(.1, .15 * w1(t, .0), -.055 * w1(t, .13)), chest=(lean * .85 + .03 * w2(t, .2), -.36 * w1(t, .02), .05 * w1(t, .15)), head=(-lean * .85 - .03 * w2(t, .22), .2 * w1(t, .02), 0), cape=.62 + .13 * w2(t, .2)), a)
    return f
FT_G = dict(fR=(-.12, .07, -.15), fL=(.09, .07, .15), aR=(0, -.75, 0), aL=(0, .12, 0))
B = lambda **k: mrg(dict(fR=(-.13, .07, -.14), fL=(.1, .07, .15), cape=.18), k)
GP = lambda arms: guard(arms)(0)
FG = dict(R=(-.12, -.15, -.75, 0.), L=(.09, .15, .12, 0.))    # ayak izleri: x, z, dönüş, topuk kalkması
def feet(ks):
    """ayak izi anahtarlarından adım: ayak yerden kalkar, öne basarken topukla iner; duran ayak kımıldamaz"""
    T = {q: [(t, V(*p[q])) for t, p, _ in ks if q in p] for q in 'RL'}
    def f(t):
        o = {}
        for q, s in (('R', -1), ('L', 1)):
            L = T[q] or [(0, V(*FG[q]))]; a = L[0]; b = None
            for x in L:
                if x[0] <= t: a = x
                elif b is None: b = x
            if b is None: P = a[1]; u = d = 0; dz = 0
            else: d = math.hypot(*(b[1] - a[1])[:2]); h = b[0] - a[0]; m = d > .03; ta, tb = (a[0] + .12 * h, b[0] - .06 * h) if m else (a[0], b[0]); u = ss_(ta, tb, t); P = a[1] + (b[1] - a[1]) * u; dz = b[1][1] - a[1][1]; d = d if m else 0
            k = min(1., d / .12); lift = .06 * k * sin(pi * u); th = P[3] + k * (.42 * sin(pi * min(1, u * 1.6)) * (1 - u) - .34 * (1 if dz > 0 else -.2) * sin(pi * max(0, 2 * u - 1)) ** .8); z, y = insan.plant(th); o['f' + q] = (P[0], y + lift, P[1] + z); o['a' + q] = (th, P[2], 0)
        return o
    return f
def vur(*ks, tw=.32, tc=.5, amp=.1, lag=.035, yer=True, kilit=None):
    """vuruş: güç yerden gelir. Kalça önde, gövde ardında, el sonra, silah en son; değdiği an kısa bir sarsıntı"""
    body = spl(*[(t, {k: v for k, v in p.items() if not yer or k not in ('R', 'L', 'fR', 'fL', 'aR', 'aL')}, f) for t, p, f in ks], kilit=(tc, .5) if kilit is None else kilit); ft = feet(ks) if yer else lambda t: {}; sh = ss_
    def f(t):
        e = sh(.04, .2, t) * (1 - sh(tc + .12, .95, t)); g = lambda x: body(min(1., max(0., x))); p = dict(body(t)); a, b, h = g(t + .045 * e), g(t + .022 * e), g(t + .03 * e); u = min(1, max(0, (t - tw) / (tc - tw))); w = g(t - lag * sin(pi * u) ** 1.2 - .02 * sh(0, tw * .5, t) * (1 - sh(tw * .6, tw, t)))
        for k in ('hips', 'hipr'):
            if k in a: p[k] = a[k]
        p['chest'] = b['chest']; p['head'] = h['head']
        for k in ('wR', 'wL'):
            if k in p: p[k] = w[k]
        if t > tc and amp:
            q = (t - tc); s = amp * math.exp(-q / .05) * sin(min(1, q / .05) * pi * 1.6); hd = p['head']; p['head'] = (hd[0] + .5 * s, hd[1], hd[2])
            if 'wR' in p: R = rx(-s); p['wR'] = np.array([R @ V(*x) for x in p['wR']])
            y = p['hR']; p['hR'] = (y[0], y[1] + .1 * s, y[2] - .16 * s)
        return mrg(p, ft(t))
    return f
N0 = dict(cape=.16)
def slash():
    """omuzdan çapraz kesme"""
    a = GP(G_SWORD)
    return vur((0, mrg(a, FG), 0), (.14, dict(hips=(-.02, -.07, -.03), hR=(-.3, .9, .02), wR=((-.05, .95, -.2), (0, .1, .95)), hL=(.13, .8, .34)), .8), (.33, dict(L=(.09, .15, .12, 0), R=(-.13, -.16, -.8, 0), hips=(-.03, -.045, -.06), hipr=(-.03, -.62, .03), hR=(-.33, 1.14, -.13), wR=((-.3, .25, -.92), (.1, .95, .3)), pR=(-1, .1, -.5), chest=(-.12, -.42, .12), head=(.08, .95, -.05), hL=(.1, .84, .36), cape=.06), .1), (.5, dict(L=(.08, .3, .05, 0), R=(-.13, -.15, -.6, .35), hips=(.02, -.12, .1), hipr=(.12, .12, -.02), hR=(-.02, .82, .5), wR=((.12, .12, 1), (-.75, .6, .1)), pR=(-.8, -.4, -.4), chest=(.24, .36, -.06), head=(-.16, -.36, 0), hL=(.24, .76, .1), cape=.35), 1.), (.61, dict(hipr=(.12, .28, -.02), hR=(.22, .55, .32), wR=((.82, -.5, .25), (-.45, -.5, .75)), pR=(-.5, -.4, -.6), chest=(.34, .52, -.08), head=(-.2, -.62, 0), hL=(.27, .72, .0), hips=(.03, -.13, .11)), .25), (.78, dict(L=(.08, .3, .05, 0), R=(-.13, -.15, -.7, 0), hR=(.05, .62, .32), wR=((.55, .2, .8), (-.6, .5, .5)), hipr=(.08, 0, 0), chest=(.2, .18, 0), hips=(.01, -.09, .05), head=(-.14, -.1, 0)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0))
def slash2():
    """ters el: soldan sağa bel hizasında biçme"""
    a = GP(G_SWORD)
    return vur((0, mrg(a, FG), 0), (.33, dict(R=(-.12, -.15, -.7, 0), L=(.09, .15, .12, 0), hips=(.03, -.08, -.03), hipr=(.04, .22, -.02), hR=(.2, .92, .1), wR=((.72, .35, -.6), (.3, .5, .8)), pR=(-.6, .3, .5), chest=(.04, .62, -.05), head=(-.02, -.75, 0), hL=(.27, .76, .14), pL=(.9, -.5, -.3), cape=.1), .1), (.5, dict(L=(.1, .28, .15, 0), R=(-.12, -.14, -.65, .3), hips=(-.01, -.12, .09), hipr=(.08, -.08, .02), hR=(-.1, .84, .53), wR=((-.02, .04, 1), (1, .1, 0)), pR=(-.7, -.2, -.3), chest=(.16, -.1, .03), head=(-.12, .18, 0), hL=(.24, .74, .18)), 1.), (.62, dict(hipr=(.06, -.38, .03), hR=(-.44, .82, .2), wR=((-.95, .05, .1), (.2, .2, .95)), pR=(-.6, -.4, -.6), chest=(.1, -.5, .06), head=(-.08, .8, 0)), .2), (.8, dict(L=(.1, .28, .15, 0), R=(-.12, -.14, -.75, 0), hR=(-.35, .8, .16), wR=((-.35, .72, .6), (.2, -.5, .85)), hipr=(.05, -.34, 0), chest=(.12, -.18, 0), head=(-.1, .5, 0), hips=(.0, -.08, .04)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0), kilit=(.5, .62))
def slash3():
    """kalkanla iter, açılan yere saplar"""
    a = GP(G_SWORD)
    return vur((0, mrg(a, FG), 0), (.2, dict(L=(.08, .27, .1, 0), R=(-.12, -.15, -.7, .2), hips=(.01, -.1, .07), hipr=(.08, .15, 0), hL=(.06, .84, .47), pL=(.9, -.4, -.1), hR=(-.32, .78, -.1), wR=((.1, .25, .96), (0, .96, -.25)), chest=(.16, .32, 0), head=(-.14, -.35, 0), cape=.3), .25), (.35, dict(L=(.08, .27, .1, 0), R=(-.12, -.15, -.7, .1), hips=(.0, -.09, .03), hipr=(.03, -.35, 0), hL=(.2, .8, .26), hR=(-.33, .84, -.2), wR=((.1, .06, 1), (0, 1, -.06)), chest=(0, -.5, 0), head=(-.02, .75, 0)), .1), (.5, dict(L=(.08, .36, .05, 0), R=(-.12, -.13, -.55, .55), hips=(.02, -.16, .17), hipr=(.14, .3, 0), hR=(-.03, .87, .63), wR=((.05, -.05, 1), (-.3, .95, .05)), pR=(-.8, -.4, -.3), chest=(.24, .42, 0), head=(-.2, -.6, 0), hL=(.27, .74, .02), pL=(.9, -.5, -.3)), .3), (.6, dict(hR=(-.04, .85, .58)), .2), (.78, dict(L=(.08, .36, .05, 0), R=(-.12, -.13, -.7, .1), hR=(-.24, .8, .2), wR=((.05, .5, .85), (0, .85, -.5)), hipr=(.08, -.05, 0), chest=(.16, .0, 0), head=(-.12, .05, 0), hips=(.0, -.11, .08), hL=(.18, .76, .2)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1)), FG), 0), tw=.36, amp=.06)
def thrust():
    """mızrağı koltuk altından öne saplar, geri çeker"""
    a = GP(G_SPEAR)
    return vur((0, mrg(a, FG), 0), (.34, dict(R=(-.13, -.16, -.8, 0), L=(.09, .15, .12, 0), hips=(-.02, -.08, -.08), hipr=(.0, -.55, .02), hR=(-.33, .84, -.2), wR=((.09, .03, 1), (0, 1, 0)), chest=(-.02, -.42, 0), head=(-.02, .92, 0), hL=(.12, .82, .34), cape=.08), .1), (.5, dict(L=(.08, .34, .05, 0), R=(-.13, -.14, -.6, .5), hips=(.02, -.15, .15), hipr=(.14, .22, 0), hR=(-.07, .9, .62), wR=((.03, -.07, 1), (0, 1, .07)), pR=(-.8, -.5, -.3), chest=(.24, .42, 0), head=(-.2, -.55, 0), hL=(.27, .74, .04), pL=(.9, -.5, -.3), cape=.36), .3), (.58, dict(hR=(-.08, .885, .59)), .2), (.74, dict(L=(.08, .34, .05, 0), R=(-.13, -.14, -.7, .1), hR=(-.27, .82, .08), wR=((.06, .06, 1), (0, 1, -.06)), chest=(.12, -.05, 0), hipr=(.06, -.15, 0), head=(-.12, .15, 0), hips=(0, -.1, .06), hL=(.17, .76, .22)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1)), FG), 0), amp=.05)
def thrust2():
    """kalkanın üstünden, baş hizasından aşağı saplar"""
    a = GP(G_SPEAR)
    return vur((0, mrg(a, FG), 0), (.34, dict(R=(-.13, -.16, -.8, 0), L=(.09, .15, .12, 0), hips=(-.01, -.05, -.07), hipr=(-.03, -.5, .02), hR=(-.33, 1.2, -.12), wR=((.1, -.1, 1), (0, 1, .1)), pR=(-1, -.1, -.2), chest=(-.1, -.45, .05), head=(.04, .9, 0), hL=(.1, .86, .34), cape=.08), .1), (.5, dict(L=(.08, .31, .05, 0), R=(-.13, -.14, -.6, .45), hips=(.02, -.12, .13), hipr=(.12, .2, 0), hR=(-.08, 1.08, .55), wR=((.03, -.36, .93), (0, .93, .36)), pR=(-1, .05, -.2), chest=(.3, .4, 0), head=(-.2, -.55, 0), hL=(.27, .74, .06), cape=.35), .3), (.59, dict(hR=(-.09, 1.05, .51)), .2), (.76, dict(L=(.08, .31, .05, 0), R=(-.13, -.14, -.7, .1), hR=(-.3, 1.0, .06), wR=((.06, -.05, 1), (0, 1, .05)), pR=(-.8, -.3, -.5), chest=(.12, -.1, 0), hipr=(.05, -.2, 0), head=(-.1, .2, 0), hips=(0, -.09, .05), hL=(.16, .78, .24)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0), amp=.05)
def heavy():
    """iki elle tepeden: ağırlık arkaya, sonra bütün gövdeyle öne iner"""
    a = GP(G_2H)
    return vur((0, mrg(a, FG), 0), (.16, dict(hips=(-.01, -.07, -.03), hR=(-.2, .82, .16), wR=((-.2, .95, .2), (0, -.2, .95))), .8), (.36, dict(R=(-.13, -.17, -.8, 0), L=(.09, .13, .12, 0), hips=(-.02, -.035, -.09), hipr=(-.07, -.4, .02), hR=(-.15, 1.26, -.02), wR=((-.18, .12, -.97), (.05, .97, .12)), pR=(-1, .15, -.1), pL=(1, .1, -.1), chest=(-.2, -.25, .02), head=(.12, .6, 0), cape=.05), .1), (.52, dict(L=(.1, .32, .08, 0), R=(-.13, -.15, -.55, .55), hips=(.01, -.16, .13), hipr=(.18, .05, 0), hR=(-.03, .74, .54), wR=((.05, -.12, .98), (0, .98, .12)), pR=(-.8, -.5, -.3), pL=(.8, -.5, -.3), chest=(.46, .12, 0), head=(-.36, -.15, 0), cape=.5), .8), (.61, dict(hips=(.01, -.18, .13), hR=(-.02, .56, .5), wR=((.08, -.45, .88), (0, .88, .45)), chest=(.58, .14, 0), head=(-.42, -.18, 0)), .1), (.7, dict(hR=(-.03, .58, .47), hips=(0, -.17, .11)), .3), (.84, dict(L=(.1, .32, .08, 0), R=(-.13, -.15, -.7, .1), hR=(-.1, .68, .34), wR=((-.02, .35, .93), (0, .93, -.35)), hipr=(.1, -.15, 0), chest=(.26, .05, 0), head=(-.2, .1, 0), hips=(0, -.11, .05), pR=(-.6, -.4, -.7), pL=(.6, -.4, -.7)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8), pL=(.45, -.35, -.8)), FG), 0), tw=.36, tc=.52, amp=.12)
def heavy2():
    """bel hizasında iki elle geniş savurma"""
    a = GP(G_2H)
    return vur((0, mrg(a, FG), 0), (.36, dict(R=(-.14, -.17, -.85, 0), L=(.09, .15, .1, 0), hips=(-.04, -.09, -.05), hipr=(.02, -.72, .02), hR=(-.35, .84, -.06), wR=((-.62, .2, -.76), (.55, .62, -.5)), pR=(-.8, -.2, -.6), chest=(.0, -.62, .06), head=(-.02, 1.2, 0), cape=.1), .1), (.52, dict(L=(.1, .3, .0, 0), R=(-.13, -.15, -.6, .4), hips=(.01, -.14, .1), hipr=(.1, .06, 0), hR=(-.05, .8, .5), wR=((-.02, .02, 1), (-.85, .5, 0)), pR=(-.8, -.4, -.3), chest=(.2, .16, 0), head=(-.14, -.15, 0)), 1.), (.64, dict(R=(-.13, -.14, -.4, .6), hipr=(.08, .42, -.02), hR=(.2, .82, .3), wR=((.95, .12, .05), (-.05, .45, .9)), chest=(.18, .68, -.06), head=(-.1, -.95, 0), hips=(.03, -.13, .1)), .2), (.82, dict(L=(.1, .3, .05, 0), R=(-.13, -.15, -.65, .1), hR=(.02, .78, .32), wR=((.35, .7, .6), (-.8, .5, -.1)), hipr=(.06, .0, 0), chest=(.14, .2, 0), head=(-.12, -.1, 0), hips=(.01, -.1, .05)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0), tw=.36, tc=.52, kilit=(.36, .52, .64, .82))
def dual():
    """çift silah: sağ çapraz, ardından sol çapraz"""
    a = GP(G_DUAL)
    return vur((0, mrg(a, FG), 0), (.2, dict(hips=(-.02, -.06, -.04), hipr=(-.02, -.55, .02), hR=(-.33, 1.15, -.1), wR=((-.25, .35, -.9), (0, .9, .35)), pR=(-1, .1, -.5), hL=(.24, .78, .32), wL=((0, .7, .7), (0, -.6, .8)), chest=(-.1, -.4, .08), head=(.05, .85, 0), cape=.08), .15), (.37, dict(L=(.09, .25, .1, 0), R=(-.12, -.15, -.65, .25), hips=(.01, -.11, .07), hipr=(.1, .15, 0), hR=(.06, .7, .45), wR=((.35, -.2, .9), (-.7, .5, .4)), pR=(-.8, -.4, -.4), hL=(.34, 1.13, -.08), wL=((.2, .35, -.9), (0, .9, .35)), pL=(1, .1, -.5), chest=(.18, .5, -.04), head=(-.12, -.55, 0), cape=.3), .7), (.55, dict(L=(.09, .25, .1, 0), R=(-.1, .1, -.3, 0), hips=(.0, -.15, .14), hipr=(.14, -.1, 0), hR=(-.2, .6, .12), wR=((-.2, .3, .9), (0, .9, -.3)), hL=(-.02, .74, .52), wL=((-.2, -.12, .95), (.7, .5, .3)), pL=(.8, -.4, -.4), chest=(.28, -.36, .04), head=(-.2, .5, 0)), .8), (.67, dict(hipr=(.12, -.26, 0), hL=(-.2, .54, .32), wL=((-.8, -.45, .3), (.45, -.5, .7)), chest=(.32, -.5, .05)), .2), (.84, dict(R=(-.1, .1, -.3, 0), L=(.09, .25, .1, 0), hips=(0, -.09, .08), hipr=(.06, -.2, 0), hL=(.14, .64, .3), wL=((-.4, .5, .75), (.2, -.5, .8)), hR=(-.24, .74, .2), wR=((.1, .75, .65), (0, -.5, .8)), chest=(.16, -.12, 0), head=(-.12, .25, 0)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8), pL=(.45, -.35, -.8)), FG), 0), tw=.38, tc=.53, amp=.06)
def dual2():
    """iki silahla sıçrayıp yukarıdan"""
    a = GP(G_DUAL)
    return vur((0, mrg(a, FG), 0), (.16, dict(hips=(0, -.13, -.02), chest=(.2, 0, 0), head=(-.2, .2, 0)), .5), (.36, dict(R=(-.13, -.08, -.6, .3), L=(.1, .12, .1, .2), hips=(0, .015, .0), hipr=(-.08, -.15, 0), hR=(-.24, 1.26, -.08), wR=((-.15, .25, -.96), (0, .96, .25)), hL=(.24, 1.26, -.08), wL=((.15, .25, -.96), (0, .96, .25)), pR=(-1, .1, -.3), pL=(1, .1, -.3), chest=(-.22, 0, 0), head=(.14, .2, 0), cape=.4), .1), (.53, dict(L=(.11, .34, .15, 0), R=(-.14, -.08, -.6, .4), hips=(0, -.18, .14), hipr=(.2, 0, 0), hR=(-.1, .7, .52), wR=((.15, -.15, .97), (0, .97, .15)), hL=(.1, .7, .52), wL=((-.15, -.15, .97), (0, .97, .15)), pR=(-.8, -.4, -.4), pL=(.8, -.4, -.4), chest=(.44, 0, 0), head=(-.36, .1, 0), cape=.55), .8), (.63, dict(hR=(-.13, .52, .44), hL=(.13, .52, .44), wR=((.1, -.5, .86), (0, .86, .5)), wL=((-.1, -.5, .86), (0, .86, .5)), chest=(.54, 0, 0)), .15), (.82, dict(L=(.11, .34, .15, 0), R=(-.14, -.08, -.7, .1), hR=(-.2, .68, .3), wR=((.1, .5, .85), (0, -.8, .5)), hL=(.22, .62, .32), wL=((-.15, .4, .9), (0, -.8, .4)), chest=(.24, 0, 0), hipr=(.1, -.2, 0), hips=(0, -.11, .06), head=(-.2, .2, 0)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8), pL=(.45, -.35, -.8)), FG), 0), tw=.36, tc=.53)
FB = dict(R=(-.13, -.14, -1.15, 0), L=(.06, .15, -.35, 0))
def shoot():
    """ok: kirişe takar, yayı kaldırırken gerer, çenesinde bekler, bırakınca el geriye kaçar"""
    a = GP(G_BOW); S = dict(chest=(.0, -.5, 0), hipr=(0, -.62, 0))
    return vur((0, mrg(a, FB), 0), (.18, dict(FB, hips=(0, -.045, 0), **S, head=(.22, 1.0, 0), hL=(.06, .72, .34), wL=((-.35, .9, .1), (0, .1, -1)), hR=(-.03, .72, .22), pR=(-.5, -.9, .1)), .3), (.34, dict(hipr=(0, -.72, 0), chest=(-.03, -.62, .02), head=(.0, 1.3, 0), hL=(.05, .94, .45), wL=((-.06, 1, .02), (0, 0, -1)), hR=(-.03, .93, .26), pR=(-.6, -.8, .1)), .6), (.52, dict(hipr=(0, -.75, 0), chest=(-.06, -.72, .03), head=(.0, 1.4, .05), hL=(.04, .96, .48), wL=((-.02, 1, .0), (0, 0, -1)), hR=(-.13, 1.0, -.03), pR=(-1, .25, -.45), hips=(0, -.05, -.015)), .1), (.645, dict(hR=(-.14, 1.002, -.045), chest=(-.065, -.75, .03)), 0), (.675, dict(hR=(-.3, 1.0, -.16), hL=(.055, .93, .49), wL=((-.02, 1, .16), (0, .16, -1)), chest=(-.05, -.8, .02)), .25), (.8, dict(hR=(-.33, .94, -.14), hL=(.06, .9, .47), wL=((-.02, .97, .24), (0, .24, -1)), head=(-.02, 1.4, .03)), .3), (1, mrg(a, FB), 0), tw=.4, tc=.66, amp=0, lag=0)
def gun():
    """tüfek: nişan, ateş, tepme; sonra namluya barut ve harbi"""
    a = mrg(GP(G_GUN), dict(gl=(0, -.04, .27, 1.))); FS = dict(R=(-.12, -.16, -.9, 0), L=(.07, .18, -.1, 0))
    d = dict(FS, hips=(0, -.05, .015), hipr=(.03, -.42, 0), chest=(.06, -.28, -.03), head=(.1, .68, .16), hR=(-.12, .945, .1), wR=((.02, .01, 1), (0, 1, 0)), pR=(-1, -.1, -.3), gl=(0, -.04, .27, 1.)); l = dict(R=(-.12, -.16, -.9, 0), L=(.07, .18, -.1, 0), hips=(0, -.03, 0), hipr=(.02, -.2, 0), chest=(.14, .06, 0), head=(.3, .12, 0), hR=(-.01, .62, .26), wR=((.03, 1, .1), (0, -.1, 1)), pR=(-.8, -.3, -.4), hL=(.08, .86, .3), gl=(0, -.04, .27, 0.))
    return vur((0, mrg(a, FG), 0), (.12, d, .15), (.3, mrg(d, dict(hR=(-.12, .948, .1))), 0), (.33, dict(hips=(0, -.05, -.05), hipr=(.0, -.46, 0), chest=(-.12, -.36, -.03), hR=(-.125, 1.0, .0), wR=((.02, .24, .97), (0, .97, -.24)), head=(-.02, .74, .12)), .1), (.42, dict(hips=(0, -.05, .0), hipr=(.03, -.42, 0), chest=(.04, -.28, 0), hR=(-.12, .95, .08), wR=((.02, .04, 1), (0, 1, -.04)), head=(.02, .68, .05)), .4), (.55, l, .3), (.61, dict(hL=(.0, 1.14, .3), head=(-.02, .1, 0)), .3), (.67, dict(hL=(.01, .92, .32), chest=(.2, .06, 0), head=(.2, .1, 0)), .3), (.73, dict(hL=(.0, 1.12, .3), chest=(.12, .06, 0)), .3), (.79, dict(hL=(.01, .9, .32), chest=(.2, .06, 0)), .3), (.87, dict(hR=(-.08, .7, .2), wR=((.1, .75, .6), (0, .6, -.75)), hL=(.0, .84, .32), chest=(.12, -.05, 0), head=(-.02, .2, 0), gl=(0, -.04, .27, .7)), .6), (1, mrg(a, FG), 0), tw=.12, tc=.31, amp=0, lag=0)
def throw():
    """cirit: geriye yaslanıp açılır, adım atar, omuzdan fırlatır"""
    a = GP(G_SWORD); el = lambda t: 1. if t <= .5 else ss_(.8, .88, t)      # .5'te elden çıkar, sonra kemerden yenisi alınır
    k = vur((0, mrg(a, FG), 0), (.34, dict(R=(-.15, -.2, -.95, 0), L=(.09, .1, .1, .1), hips=(-.03, -.07, -.12), hipr=(-.1, -.75, .04), hR=(-.33, 1.16, -.26), wR=((.12, .22, .97), (0, .97, -.22)), pR=(-1, -.1, -.1), chest=(-.24, -.5, .1), head=(.16, 1.1, 0), hL=(.14, 1.0, .4), pL=(.9, -.5, -.1), cape=.05), .1), (.5, dict(L=(.08, .34, .05, 0), R=(-.13, -.14, -.5, .65), hips=(.02, -.11, .15), hipr=(.14, .2, 0), hR=(-.1, 1.16, .46), wR=((.04, .08, 1), (0, 1, -.08)), pR=(-1, -.1, -.3), chest=(.24, .4, -.05), head=(-.2, -.5, 0), hL=(.3, .7, -.02), cape=.4), .9), (.62, dict(R=(-.12, -.02, -.4, .8), hipr=(.2, .38, 0), hR=(.12, .66, .42), wR=((.4, -.6, .7), (0, .6, .7)), chest=(.42, .58, -.06), head=(-.32, -.75, 0)), .25), (.8, dict(L=(.08, .34, .05, 0), R=(-.12, .05, -.5, 0), hR=(-.1, .66, .3), wR=((.0, .7, .7), (0, -.5, .8)), hipr=(.1, .05, 0), chest=(.2, .1, 0), head=(-.14, -.05, 0), hips=(.0, -.1, .1), hL=(.2, .74, .14)), .6), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0), amp=0); return lambda t: mrg(k(t), dict(el=el(t)))
def cast():
    """asasını kaldırıp elini açar"""
    a = mrg(idle(A_STAFF)(0)); q = {k: v for k, v in a.items() if k[0] not in 'fa'}
    return vur((0, mrg(q, dict(R=(-.1, -.03, -.3, 0), L=(.1, .05, .25, 0))), 0), (.3, dict(hR=(-.24, 1.1, .2), wR=((0, 1, .1), (0, 0, 1)), hL=(.26, 1.14, .2), chest=(-.12, .05, 0), head=(-.26, 0, 0), hips=(0, .0, 0), hipr=(0, 0, 0)), .3), (.48, dict(hL=(.17, 1.24, .26), hR=(-.24, 1.2, .2), wR=((0, 1, .2), (0, -.1, 1)), chest=(-.16, 0, 0), head=(-.32, 0, 0)), .2), (.66, dict(hL=(.28, 1.12, .24), chest=(-.08, -.08, 0), head=(-.22, .05, 0)), .4), (1, q, 0), amp=0, lag=0)
def flame():
    """ateş borusu: öne basar, alevi soldan sağa gezdirir"""
    a = GP(dict(hR=(-.16, .66, .14), hL=(.02, .7, .32), wR=((.05, .25, 1), (0, 1, 0)), gl=(0, -.05, .2, 1.))); d = dict(FG, hips=(.01, -.09, .06), hipr=(.08, -.25, 0), chest=(.12, -.15, 0), head=(-.1, .3, 0), hR=(-.12, .72, .14), wR=((-.12, .02, 1), (0, 1, 0)), pR=(-1, -.2, -.3), L=(.08, .26, .05, 0))
    return vur((0, mrg(a, FG), 0), (.18, d, .3), (.42, dict(chest=(.12, .2, 0), hipr=(.08, -.1, 0), hR=(-.09, .72, .16), wR=((.16, .02, 1), (0, 1, 0)), hips=(.02, -.09, .06)), .6), (.68, dict(chest=(.12, -.35, 0), hipr=(.08, -.3, 0), hR=(-.15, .72, .1), wR=((-.2, .02, 1), (0, 1, 0)), hips=(-.01, -.09, .05), L=(.08, .26, .05, 0)), .5), (1, mrg(a, dict(pR=(-.45, -.35, -.8)), FG), 0), amp=0, lag=0, kilit=(0, .18, .42, .68, 1))
W0 = lambda **k: mrg(dict(cape=.16), k)
def chop():
    """odun: iki elle yandan yukarı kaldırır, kalçasını çevirerek indirir, baltayı söker"""
    a = W0(R=(-.13, -.13, -.6, 0), L=(.12, .14, .1, 0), hips=(-.03, -.045, -.05), hipr=(-.02, -.5, .02), hR=(-.3, 1.08, -.08), wR=((-.45, .6, -.65), (.4, .75, .5)), pR=(-1, .1, -.4), gl=(0, 0, -.1, 1.), chest=(-.08, -.4, .06), head=(.03, .85, 0))
    return vur((0, a, 0), (.1, dict(hR=(-.3, 1.11, -.11), wR=((-.42, .5, -.75), (.4, .8, .45))), 0), (.43, dict(R=(-.13, -.13, -.5, .35), hips=(.02, -.11, .06), hipr=(.1, .15, -.02), hR=(.05, .7, .45), wR=((.45, -.05, .9), (-.6, .75, .3)), pR=(-.8, -.4, -.4), chest=(.28, .3, -.05), head=(-.18, -.4, 0)), .1), (.55, dict(hR=(.05, .71, .44)), .1), (.63, dict(hR=(.02, .73, .38), wR=((.4, .1, .9), (-.6, .75, .2)), hips=(.01, -.1, .02)), .5), (.8, dict(R=(-.13, -.13, -.6, 0), hipr=(.04, -.15, 0), hR=(-.12, .82, .24), wR=((-.05, .75, .65), (.1, .65, -.7)), chest=(.1, -.05, 0), head=(-.08, .25, 0), hips=(-.01, -.06, -.02)), .8), (1, a, 0), tw=.12, tc=.43, amp=.08)
def pick():
    """kazma: başının üstünden iki elle vurur, kayadan söküp kaldırır"""
    a = W0(R=(-.13, -.12, -.55, 0), L=(.12, .15, .15, 0), hips=(-.01, -.03, -.05), hipr=(-.05, -.25, 0), hR=(-.15, 1.22, -.03), wR=((-.1, .3, -.95), (0, .95, .3)), pR=(-1, .1, -.2), pL=(1, .1, -.2), gl=(0, 0, -.1, 1.), chest=(-.16, -.15, 0), head=(.08, .4, 0))
    return vur((0, a, 0), (.09, dict(hR=(-.15, 1.25, -.06)), 0), (.43, dict(R=(-.13, -.12, -.5, .3), hips=(0, -.17, .04), hipr=(.24, -.05, 0), hR=(-.05, .58, .48), wR=((.02, -.32, .94), (0, .94, .32)), pR=(-.8, -.4, -.4), pL=(.8, -.4, -.4), chest=(.42, .05, 0), head=(-.24, 0, 0)), .1), (.56, dict(hR=(-.05, .59, .47)), .1), (.66, dict(hR=(-.06, .64, .4), wR=((0, -.05, 1), (0, 1, .05)), hips=(0, -.15, 0)), .5), (.82, dict(R=(-.13, -.12, -.55, 0), hR=(-.1, .88, .28), wR=((-.02, .6, .8), (0, .8, -.6)), chest=(.1, -.05, 0), hipr=(.06, -.15, 0), hips=(0, -.07, -.02), head=(-.08, .2, 0)), .9), (1, a, 0), tw=.1, tc=.43, amp=.1)
def hoe():
    """çapa: uzatır, toprağa vurur, kendine çeker"""
    a = W0(R=(-.12, -.14, -.5, 0), L=(.11, .16, .15, 0), hips=(0, -.05, .0), hipr=(.1, -.2, 0), hR=(-.12, .92, .24), wR=((0, .3, .95), (0, .95, -.3)), pR=(-.8, -.3, -.5), pL=(.8, -.3, -.5), gl=(0, 0, .17, 1.), chest=(.14, -.05, 0), head=(.02, .2, 0))
    return vur((0, a, 0), (.3, dict(R=(-.12, -.14, -.45, .25), hips=(0, -.12, .05), hipr=(.22, -.08, 0), hR=(-.1, .62, .36), wR=((0, -.42, .9), (0, .9, .42)), chest=(.42, .05, 0), head=(-.22, .05, 0)), .2), (.36, dict(hR=(-.1, .61, .355)), .2), (.62, dict(R=(-.12, -.14, -.5, 0), hR=(-.12, .62, .14), wR=((0, -.5, .86), (0, .86, .5)), hips=(0, -.12, -.06), chest=(.4, -.05, 0)), .4), (.8, dict(hR=(-.12, .78, .2), wR=((0, 0, 1), (0, 1, 0)), hips=(0, -.08, -.03), hipr=(.14, -.18, 0), chest=(.24, -.05, 0), head=(-.08, .15, 0)), .8), (1, a, 0), tw=.05, tc=.3, amp=.05)
def gather():
    """toplama: tek dizinin üstünde, iki eli sırayla çalışır, arada doğrulup bakar"""
    a = W0(fR=(-.11, .1, -.24), fL=(.11, .07, .16), kR=(-.25, -.6, 1), kL=(.2, .3, 1), hips=(0, -.27, -.03), hipr=(.16, -.1, 0), chest=(.38, .12, 0), head=(-.12, 0, 0), hR=(-.13, .42, .4), hL=(.13, .52, .32), pR=(-.9, .1, -.5), pL=(.9, .1, -.5))
    k = spl((0, a, .6), (.12, dict(hR=(-.05, .34, .44), chest=(.42, .18, 0)), .3), (.25, dict(hR=(-.1, .5, .3), hL=(.12, .42, .4), chest=(.34, 0, .02), head=(-.1, -.12, 0)), .7), (.38, dict(hL=(.05, .34, .45), hR=(.02, .52, .28), chest=(.42, -.16, 0)), .3), (.52, dict(hL=(.1, .5, .3), hR=(-.12, .44, .38), chest=(.33, 0, -.02), head=(-.05, .12, 0)), .7), (.64, dict(hR=(-.16, .34, .42), chest=(.42, .15, 0), head=(-.12, .15, 0)), .3), (.76, dict(hR=(-.02, .52, .28), hL=(.12, .5, .3), chest=(.24, 0, 0), head=(-.02, 0, 0)), .6), (.88, dict(chest=(.26, -.06, 0), head=(.02, -.3, 0)), .5), (1, a, .6)); return k
def build():
    """çekiç: bilekten ve dirsekten vurur, öteki eli kalası tutar"""
    a = W0(R=(-.12, -.12, -.45, 0), L=(.12, .13, .1, 0), hips=(-.01, -.05, 0), hipr=(.03, -.25, 0), hR=(-.27, 1.06, .06), wR=((-.05, .75, -.6), (0, .6, .75)), pR=(-1, -.2, -.5), hL=(.1, .7, .36), chest=(.05, -.18, .04), head=(-.02, .32, 0))
    return vur((0, a, 0), (.08, dict(hR=(-.27, 1.08, .04)), 0), (.43, dict(hips=(0, -.075, .02), hipr=(.06, -.02, 0), hR=(-.05, .75, .43), wR=((.12, -.1, 1), (0, 1, .1)), pR=(-.8, -.4, -.5), chest=(.22, .14, -.02), head=(-.14, -.1, 0)), .1), (.52, dict(hR=(-.06, .78, .42), wR=((.1, .1, 1), (0, 1, -.1))), .4), (.72, dict(hR=(-.2, .9, .26), wR=((0, .75, .65), (0, .65, -.75)), chest=(.12, -.02, .02), hipr=(.04, -.15, 0), head=(-.08, .12, 0)), .8), (1, a, 0), tw=.08, tc=.43, amp=.12)
def _dk(): return {k: v for k, v in GP(G_SWORD).items() if k not in ('aR', 'aL')}
def die():
    """göğsüne yediği darbeyle geriler, bacakları çözülür, oturup sırtüstü düşer"""
    a = _dk(); K_ = dict(kR=(-.12, .1, 1), kL=(.12, .1, 1)); c = dict(fR=(-.17, .08, .34), fL=(.12, .1, .3), hips=(0, -.495, -.24), hipr=(-1.44, .12, .04), chest=(-.04, .08, .04), head=(-.02, .5, .08), hR=(-.46, .1, -.44), hL=(.36, .1, -.68), wR=((-.95, 0, .1), (.1, .12, .95)), wL=((.8, 0, -.4), (.4, .12, .8)), pR=(-.6, .6, .2), pL=(.6, .6, .2), cape=0., kR=(-.5, 1, .3), kL=(.3, 1, .15))
    return spl((0, mrg(a, K_, dict(pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1))), 0), (.09, dict(hips=(.01, -.05, -.05), hipr=(-.05, -.2, 0), chest=(-.32, .32, .05), head=(.3, -.2, 0), hR=(-.36, .8, .14), hL=(.34, .92, .16), wR=((-.5, .5, .7), (0, 1, 0))), .7), (.22, dict(fR=(-.15, .12, -.26), hips=(.01, -.11, -.14), hipr=(-.14, .05, 0), chest=(-.2, .2, .06), head=(-.16, .1, 0), hR=(-.42, .74, .04), hL=(.42, .86, .06)), .8), (.36, dict(fR=(-.16, .07, -.3), fL=(.11, .09, .12), hips=(0, -.24, -.2), hipr=(-.42, .1, .02), chest=(-.12, .12, .04), head=(.12, .1, .05), hR=(-.46, .64, -.12), hL=(.44, .74, -.1), wR=((-.85, .3, .4), (0, 1, 0)), wL=((.85, .3, .4), (0, 1, 0)), cape=.35), 1.), (.5, dict(fR=(-.17, .1, .02), fL=(.13, .15, .26), hips=(0, -.46, -.23), hipr=(-.95, .1, .03), chest=(.1, .1, .04), head=(.4, .2, .05), hR=(-.46, .32, -.3), hL=(.42, .4, -.34), kR=(-.5, 1, .3), kL=(.3, 1, .15)), .9), (.6, c, .1), (.68, mrg(c, dict(hips=(0, -.47, -.24), head=(.14, .5, .08), chest=(.05, .08, .04), fL=(.12, .15, .31), hR=(-.46, .16, -.43), hL=(.36, .15, -.67))), .1), (.77, c, .1), (.9, mrg(c, dict(head=(-.02, .62, .1), fL=(.15, .085, .36), kL=(.5, 1, .15))), 0), (1, mrg(c, dict(head=(-.02, .66, .1), fL=(.16, .08, .37), kL=(.55, 1, .15))), 0))
def die2():
    """karnını tutar, dizlerinin üstüne düşer, yüzüstü kapaklanır"""
    a = _dk(); d = dict(fR=(-.13, .06, -.38), fL=(.14, .06, -.34), hips=(0, -.51, .16), hipr=(1.44, .06, .03), chest=(.06, .1, .04), head=(-.18, .7, 0), hR=(-.36, .07, .66), hL=(.24, .07, .46), wR=((-.6, 0, .8), (-.8, .12, -.6)), wL=((.6, 0, .8), (.8, .12, -.6)), pR=(-1, .3, -.3), pL=(1, .3, -.3), cape=-.05, kR=(-.3, -1, .2), kL=(.35, -1, .2))
    return spl((0, mrg(a, dict(kR=(-.12, .1, 1), kL=(.12, .1, 1), pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1))), 0), (.12, dict(hips=(0, -.1, -.05), hipr=(.12, -.1, 0), chest=(.5, .1, .05), head=(.2, .1, 0), hR=(-.12, .66, .28), hL=(.1, .66, .22), wR=((-.35, .2, .9), (0, 1, 0))), .5), (.24, dict(hips=(.01, -.13, -.02), hipr=(.1, 0, 0), chest=(.42, .05, .03), head=(-.15, .1, .05)), .5), (.38, dict(fR=(-.12, .09, -.27), fL=(.12, .09, -.24), hips=(0, -.33, .02), hipr=(.04, 0, .02), chest=(.3, .06, .05), head=(.35, .1, 0), hR=(-.22, .46, .24), hL=(.14, .46, .2), wR=((-.5, -.2, .85), (0, 1, 0)), wL=((.5, 0, .85), (0, 1, 0)), kR=(-.16, -.4, 1), kL=(.16, -.4, 1)), .3), (.5, dict(hips=(0, -.33, .04), hipr=(.12, 0, .03), chest=(.3, .06, .08), head=(.4, .15, .05), hR=(-.27, .4, .22)), .4), (.66, d, .15), (.72, mrg(d, dict(hips=(0, -.49, .16), hR=(-.36, .11, .65), head=(-.28, .7, 0), fR=(-.13, .11, -.37))), .1), (.82, d, 0), (1, mrg(d, dict(hL=(.26, .07, .43))), 0))
def die3():
    """aldığı darbeyle döner, yana yığılır"""
    a = _dk(); d = dict(fR=(.34, .08, -.1), fL=(.3, .11, .18), hips=(-.12, -.455, 0), hipr=(-.12, .5, 1.46), chest=(.12, .16, .08), head=(.06, .25, .22), hR=(-.62, .08, .22), hL=(-.36, .13, .42), wR=((-.8, 0, .6), (-.6, .12, -.8)), wL=((-.35, .82, .45), (-.6, 0, .8)), pR=(-.6, .4, -.5), pL=(.4, .8, -.2), cape=0., kR=(0, .3, 1), kL=(0, .3, 1))
    return spl((0, mrg(a, dict(kR=(-.12, .1, 1), kL=(.12, .1, 1), pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1))), 0), (.11, dict(hips=(-.02, -.06, -.02), hipr=(-.03, .25, .06), chest=(.02, .75, .2), head=(.05, .5, .2), hR=(-.12, .86, .38), hL=(.36, .9, -.06), wR=((.1, .5, .85), (0, 1, 0))), .7), (.27, dict(fL=(.13, .1, -.02), hips=(-.04, -.13, .0), hipr=(-.02, .6, .16), chest=(.12, .5, .2), head=(.1, .1, .15), hR=(-.24, .72, .36), hL=(.34, .74, .06), wR=((-.3, .3, .9), (0, 1, 0))), .8), (.46, dict(fR=(.02, .07, -.12), fL=(.18, .09, .05), hips=(-.09, -.3, 0), hipr=(-.06, .58, .7), chest=(.12, .32, .16), head=(.1, .1, -.1), hR=(-.48, .42, .3), hL=(-.06, .64, .36), wR=((-.65, .1, .75), (0, 1, 0)), wL=((-.2, .4, .9), (0, 1, 0))), 1.), (.63, d, .1), (.7, mrg(d, dict(hips=(-.12, -.43, 0), fL=(.32, .16, .18), head=(.06, .25, .05))), .1), (.8, d, 0), (1, mrg(d, dict(hL=(-.38, .11, .44), fL=(.34, .09, .2))), 0))
def die4():
    """dizinin üstüne çöker, kalkmaya çalışır, sonra öteki yanına devrilir"""
    a = _dk(); d = dict(fR=(-.26, .1, -.2), fL=(-.3, .08, .02), hips=(.14, -.455, .02), hipr=(-.05, -.35, -1.46), chest=(.2, -.12, -.1), head=(.12, -.2, -.24), hR=(.32, .1, .42), hL=(.62, .12, .12), wR=((.6, .05, .8), (.8, .12, -.6)), wL=((.35, .85, .3), (0, 0, 1)), pR=(-.4, .8, -.2), pL=(.6, .4, -.5), cape=0., kR=(-.1, .3, 1), kL=(-.1, .3, 1))
    return spl((0, mrg(a, dict(kR=(-.12, .1, 1), kL=(.12, .1, 1), pR=(-.45, -.35, -.8), pL=(.9, -.5, -.1))), 0), (.1, dict(hips=(.02, -.08, -.03), hipr=(.06, -.35, -.05), chest=(.24, -.35, -.15), head=(-.1, -.2, -.1), hR=(-.2, .74, .2), hL=(.16, .7, .2)), .6), (.26, dict(fR=(-.13, .1, -.26), hips=(.01, -.26, -.02), hipr=(.08, -.25, -.04), chest=(.32, -.05, -.05), head=(.1, 0, 0), hR=(-.26, .5, .3), hL=(.1, .62, .18), wR=((-.3, -.55, .8), (0, .8, .55)), kR=(-.16, -.5, 1)), .5), (.42, dict(hips=(.02, -.23, .0), chest=(.2, .0, -.06), head=(-.25, .1, 0), hR=(-.27, .52, .3)), .5), (.62, dict(fR=(-.18, .1, -.24), fL=(.0, .08, .1), hips=(.08, -.36, .01), hipr=(.04, -.3, -.75), chest=(.24, -.05, -.12), head=(.2, -.1, -.1), hR=(.05, .46, .38), hL=(.42, .4, .16), wL=((.6, .1, .8), (0, 1, 0))), 1.), (.77, d, .1), (.83, mrg(d, dict(hips=(.14, -.435, .02), fL=(-.3, .13, .02), head=(.12, -.2, -.1))), .1), (.91, d, 0), (1, d, 0))
def flinch(arms, shield):
    """savunurken darbe alma: kalkanla karşılar ya da gövdesi savrulur"""
    a = GP(arms); q = mrg(a, FG)
    if shield: return vur((0, q, 0), (.2, dict(R=(-.12, -.15, -.75, 0), L=(.09, .15, .12, 0), hips=(-.01, -.12, .02), hipr=(.1, -.3, 0), chest=(.2, -.12, 0), head=(-.02, .4, 0), hL=(.07, .88, .38), pL=(.9, -.4, -.1), hR=(-.29, .8, .0)), .3), (.42, dict(hips=(-.02, -.11, -.07), hipr=(-.02, -.4, .02), chest=(-.02, -.2, .04), head=(.1, .5, .04), hL=(.11, .84, .23)), .3), (1, q, 0), amp=0, lag=0)
    return vur((0, q, 0), (.25, dict(R=(-.12, -.15, -.75, 0), L=(.09, .15, .12, 0), hips=(-.02, -.1, -.08), hipr=(-.06, -.5, .04), chest=(-.12, -.3, .14), head=(.22, .3, .12)), .2), (.5, dict(hips=(-.01, -.11, -.04), hipr=(.04, -.4, .02), chest=(.16, -.1, .04), head=(-.05, .4, 0)), .5), (1, q, 0), amp=0, lag=0)
def cheer(arms, left=False):
    """silahını göğe kaldırıp bağırır, dizleriyle yaylanır"""
    s = 'L' if left else 'R'; sg = 1 if left else -1; o = 'R' if left else 'L'
    def f(t):
        u = .5 - .5 * cos(4 * pi * t); y = .5 - .5 * cos(4 * pi * (t - .03)); w = S2(t); up = {'h' + s: (sg * (.24 - .02 * y), 1.06 + .22 * y, .1 + .04 * y), 'w' + s: ((sg * (.22 - .16 * y), 1, .28 - .3 * y), (0, .2, -1)), 'p' + s: (sg, .1, -.4)}; oth = {'h' + o: (-sg * .25, .78 + .12 * y, .22)}; th = .3 * max(0, u - .5) * 2; z, ya = insan.plant(th)
        return mrg({k: v for k, v in arms.items() if k != 'gl'}, dict(fR=(-.13, ya, -.05 + z), fL=(.13, ya, .06 + z), aR=(th, -.3, 0), aL=(th, .25, 0), hips=(.012 * w, -.085 + .085 * u, 0), hipr=(.05 - .08 * u, .06 * w, .02 * w), chest=(.08 - .2 * y, .1 * w, .04 * sg * y), head=(-.06 - .16 * y, -.08 * w, 0), cape=.15 + .16 * y), oth, up)
    return f
# --- atlı
STIR = dict(fR=(-.245, .52, .09), fL=(.245, .52, .09), kR=(-.7, .2, 1), kL=(.7, .2, 1)); REIN = dict(hL=(.06, .74, .24), pL=(.6, -.6, -.3))
def rarm(arms, t, k=.015): return {q: (v[0], v[1] + k * S2(t, .3), v[2]) if q in ('hR', 'hL') else v for q, v in arms.items()}
def stride(p, duty, Z, up, fwd=0., back=.0):
    """tek ayağın yolu (z, y): basış boyunca yerde sabit hızla geri gider, sonra toplanıp öne uzanır"""
    p = p % 1
    if p < duty: return (fwd + Z - 2 * Z * p / duty, 0.)
    u = (p - duty) / (1 - duty); e = u * u * (3 - 2 * u); return (fwd - Z + 2 * Z * e - back * sin(pi * u) * (1 - u) + .05 * sin(pi * u) * u, up * sin(pi * min(1, u * 1.08)) ** .9 * (1.2 - .5 * u))
def rider(arms, t, q, lean, post=0., sit=0., sw=1.):
    """binici: kalçası eyeri izler, gövdesi dik kalır; başını ufka sabitler. post: tırısta iki adımda bir kalkış"""
    pi_ = q['hb'][0]; yw = q['hb'][1]; dy = q['hbo'][1]; w = dort.w1; up = post * max(0., w(t, .25)); a = rarm(arms, t, .008); r = lean + sit * w(t, .1) - pi_ * .8
    for k in ('hR', 'hL'):
        if k in a: s = 1 if k == 'hR' else -1; a[k] = (a[k][0], a[k][1] - .35 * dy * sw + .5 * up, a[k][2] + .02 * sw * dort.w2(t, .2 + .05 * s))
    return mrg(STIR, REIN, q, dict(hips=(0, up - .25 * dy * sw, .3 * up), hipr=(-pi_ * .5 + .25 * up, 0, 0), chest=(r + .5 * up, -yw, -q['hb'][2] * .7), head=(-r * .85, 0, 0), cape=.25 + 1.1 * lean + .12 * w(t, .3)), a, dict(fR=(-.245, .52 + .02 * w(t, .1) * sw * sit * 4, .09 - .03 * lean), fL=(.245, .52 + .02 * w(t, .1) * sw * sit * 4, .09 - .03 * lean)))
def rwalk(arms): return lambda t: rider(arms, t, dort.walk(t), .04, 0., .012, .5)
def gallop(arms): return lambda t: rider(arms, t, dort.canter(t), .3, 0., .05)
def trot(arms): return lambda t: rider(arms, t, dort.trot(t), .12, .045)
R_SW = dict(hR=(-.3, .74, .16), wR=((-.1, .9, .4), (0, .4, -.9))); R_SP = dict(hR=(-.31, .74, .14), wR=((0, .98, .2), (0, .2, -1))); R_BW = dict(hR=(-.24, .66, .1), hL=(.24, .76, .26), wL=((.1, .9, .4), (0, .3, -1))); R_LC = dict(hR=(-.3, .66, .04), wR=((.05, .16, .98), (0, 1, -.16)))
BR = lambda **k: mrg(STIR, REIN, dict(hb=(0, 0, 0), hbo=(0, 0, 0), hc=(0, 0, 0), hn=(.05, 0, 0), hh=(0, 0, 0), legs=[(0, 0)] * 4, feet=[(0, 0)] * 3 + [(.07, .02)], fk=0., tail=(.05, 0, 0), tail2=(0, 0, 0), cape=.15), k)
def rstand(arms):
    """at dururken: ağırlık aktarır, kulak ve başını oynatır, kuyruk savurur, ara sıra yeri eşeler"""
    def f(t):
        b = S2(t); br = S2(2 * t); c = lambda *p: insan.cyc(list(p), t); nod = c((0, 0), (.08, 0), (.14, 1), (.2, .1), (.26, .7), (.34, 0)); paw = max(0., sin(pi * (t - .55) / .16)) if .55 < t < .71 else 0.; lk = c((0, 0), (.4, 0), (.48, 1), (.72, .8), (.82, 0)); sw = c((0, 0), (.3, 0), (.36, 1), (.44, -1), (.52, .6), (.6, 0)); hv = c((0, 1), (.42, 1), (.5, 0), (.92, 0))
        return mrg(STIR, REIN, dict(hb=(.004 * br, .012 * b, .01 * (1 - 2 * hv)), hbo=(.012 * (1 - 2 * hv), -.006 + .003 * br, 0), hc=(0, 0, .03 * (1 - 2 * hv)), hn=(.03 + .1 * nod - .06 * lk, .22 * lk, 0), hh=(.02 + .16 * nod, .14 * lk, .05 * lk), feet=[(.02 + .05 * paw, .13 * paw), (0, 0), (.05 * (1 - hv), .02 * (1 - hv)), (.05 * hv, .02 * hv)], tail=(.05 + .1 * abs(sw), 0, .28 * sw), tail2=(0, 0, .35 * c((0, 0), (.33, 0), (.4, 1), (.48, -1), (.57, .6), (.66, 0))), chest=(.02 + .015 * br, .04 * b, -.01 * (1 - 2 * hv)), head=(-.01, .28 * c((0, 0), (.05, 0), (.12, -1), (.25, -.8), (.32, 0), (.6, 0), (.68, 1), (.84, .8), (.92, 0)), 0), cape=.12 + .03 * b), rarm(arms, 2 * t, .008))
    return f
REAR = dict(hb=(-.09, 0, 0), hbo=(0, .015, -.06), hc=(.1, 0, 0), feet=[(.08, .17), (.02, .03), (.03, 0), (.07, 0)], hn=(-.1, 0, 0), hh=(.05, 0, 0)); LAND = dict(hb=(.05, 0, 0), hbo=(0, -.025, .07), hc=(-.06, 0, 0), hn=(.24, 0, 0), hh=(-.08, 0, 0), feet=[(.14, 0), (.03, 0), (.0, .015), (.05, 0)], tail=(.2, 0, 0)); LAN2 = dict(hb=(.01, 0, 0), hbo=(0, -.01, .03), hc=(0, 0, 0), hn=(.1, 0, 0), hh=(0, 0, 0), feet=[(.1, 0), (.02, 0), (.0, 0), (.06, 0)], tail=(.1, 0, 0))
def rslash():
    """at üstünden sağa çapraz kesme: eyerden doğrulur, eğilerek indirir"""
    a = BR(**R_SW); return vur((0, a, 0), (.34, BR(hR=(-.37, 1.24, -.14), wR=((-.3, .25, -.92), (0, .95, .25)), pR=(-1, .1, -.4), chest=(-.12, -.6, .12), head=(.04, .55, -.05), hips=(-.01, .04, 0), hipr=(-.03, -.1, 0), cape=.05, tail2=(0, 0, .1), **mrg(REAR, dict(tail=(.4, 0, 0)))), .1), (.52, BR(hR=(-.33, .66, .5), wR=((-.06, -.2, .97), (0, .97, .2)), pR=(-.8, -.4, -.4), chest=(.42, .28, -.2), head=(-.26, -.25, .14), hips=(-.02, .0, .03), hipr=(.1, .06, -.03), cape=.5, **LAND), .9), (.62, dict(hR=(-.38, .42, .16), wR=((-.15, -.85, -.4), (0, -.4, .9)), chest=(.4, .42, -.22)), .15), (.8, BR(hR=(-.38, .66, .02), wR=((-.2, .5, .8), (0, -.8, .5)), chest=(.16, .05, -.05), head=(-.1, 0, .03), cape=.25, **LAN2), .7), (1, mrg(a, dict(pR=(-.45, -.35, -.8), hipr=(0, 0, 0), hips=(0, 0, 0))), 0), tc=.52, yer=False)
def rslash2():
    """at üstünden ters el"""
    a = BR(**R_SW); return vur((0, a, 0), (.34, BR(hR=(.12, 1.14, .04), wR=((.55, .4, -.72), (.3, .6, .75)), pR=(-.4, .5, .6), chest=(-.08, .5, -.06), head=(-.02, -.45, 0), hips=(.0, .03, 0), cape=.08, **mrg(REAR, dict(tail=(.4, 0, 0)))), .1), (.52, BR(hR=(-.2, .76, .54), wR=((-.2, -.08, .98), (.7, .7, .15)), pR=(-.5, -.3, -.4), chest=(.32, -.15, -.12), head=(-.18, .16, .05), hipr=(.08, 0, 0), cape=.45, **LAND), 1.), (.63, dict(hR=(-.5, .68, .12), wR=((-.95, -.12, -.25), (.1, .3, .9)), chest=(.22, -.55, -.14), head=(-.12, .5, .05)), .15), (.8, BR(hR=(-.4, .72, .1), wR=((-.5, .6, .6), (.1, -.6, .8)), chest=(.12, -.2, -.05), head=(-.08, .2, 0), cape=.25, **LAN2), .7), (1, mrg(a, dict(pR=(-.45, -.35, -.8), hipr=(0, 0, 0), hips=(0, 0, 0))), 0), tc=.52, yer=False, kilit=(.52, .63))
def rlance():
    """kargıyı koltuk altında gerip saplar"""
    a = BR(**R_LC); return vur((0, a, 0), (.34, BR(hR=(-.34, .84, -.2), wR=((.05, -.02, 1), (0, 1, .02)), chest=(-.04, -.5, 0), head=(0, .48, 0), hipr=(-.03, -.08, 0), **mrg(REAR, dict(tail=(.4, 0, 0)))), .1), (.5, BR(hR=(-.23, .8, .56), wR=((.03, -.18, 1), (0, 1, .18)), pR=(-.8, -.4, -.3), chest=(.38, .36, -.04), head=(-.22, -.32, 0), hipr=(.1, .06, 0), hips=(0, 0, .03), cape=.45, **LAND), .3), (.6, dict(hR=(-.24, .79, .52)), .2), (.78, BR(hR=(-.32, .74, .02), wR=((.05, .06, 1), (0, 1, -.06)), chest=(.12, -.05, 0), head=(-.08, .08, 0), cape=.25, **LAN2), .7), (1, mrg(a, dict(pR=(-.45, -.35, -.8), hipr=(0, 0, 0), hips=(0, 0, 0))), 0), amp=.04, yer=False)
def rlance2():
    """kargıyı başının üstünden aşağı saplar"""
    a = BR(**R_LC); return vur((0, a, 0), (.34, BR(hR=(-.37, 1.22, -.08), wR=((.06, -.18, .98), (0, .98, .18)), pR=(-1, 0, -.2), chest=(-.12, -.5, .06), head=(.04, .48, 0), hips=(0, .04, 0), hipr=(-.03, -.08, 0), **mrg(REAR, dict(tail=(.4, 0, 0)))), .1), (.5, BR(hR=(-.29, 1.0, .5), wR=((.03, -.5, .86), (0, .86, .5)), pR=(-1, .05, -.2), chest=(.4, .34, -.1), head=(-.22, -.32, .05), hipr=(.1, .06, 0), hips=(0, .01, .03), cape=.45, **LAND), .3), (.6, dict(hR=(-.3, .97, .46)), .2), (.78, BR(hR=(-.36, .96, .02), wR=((.05, -.05, 1), (0, 1, .05)), pR=(-.8, -.3, -.5), chest=(.1, -.1, 0), head=(-.08, .1, 0), cape=.25, **LAN2), .7), (1, mrg(a, dict(pR=(-.45, -.35, -.8), hipr=(0, 0, 0), hips=(0, 0, 0))), 0), amp=.04, yer=False)
def rshoot():
    """at üstünden yana dönüp ok atar"""
    a = mrg(BR(**R_BW), dict(pR=(-.7, -.6, -.3))); n = BR(chest=(.02, -.7, 0), head=(.12, .68, 0), hL=(.08, .8, .36), wL=((-.2, 1, .1), (0, .1, -1)), hR=(-.02, .78, .26), pR=(-.5, -.9, .1), hipr=(0, -.12, 0)); m = mrg(n, dict(hL=(.06, .97, .43), wL=((-.04, 1, .02), (0, 0, -1)), hR=(-.02, .95, .26), chest=(-.02, -.95, 0), head=(0, .92, 0))); d = mrg(m, dict(pR=(-1, .15, -.4), hR=(-.14, 1.02, -.04), chest=(-.06, -1.12, .02), head=(0, 1.1, .05), hn=(.02, .04, 0))); r = mrg(d, dict(hR=(-.31, 1.0, -.17), hL=(.065, .95, .44), wL=((0, 1, .16), (0, .16, -1)), chest=(-.05, -1.18, .02), hn=(.12, 0, 0)))
    return vur((0, a, 0), (.18, n, .5), (.33, m, .6), (.52, d, .1), (.645, mrg(d, dict(hR=(-.145, 1.022, -.055))), 0), (.675, r, .25), (.8, mrg(r, dict(hR=(-.34, .94, -.15), hL=(.07, .91, .43), wL=((0, .97, .24), (0, .24, -1)), hn=(.05, 0, 0))), .3), (1, mrg(a, dict(hipr=(0, 0, 0))), 0), tw=.4, tc=.66, amp=0, lag=0, yer=False)
def rsal():
    """kolundaki kartalı salar: sol el savrulurken kuş elden çıkar, sonunda döner"""
    a = BR(**R_HK); k = spl((0, a, 0), (.24, BR(hL=(.3, .7, -.02), wL=((.3, .9, .1), (0, -.1, 1)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(-.05, .35, 0), head=(0, -.3, 0)), .1), (.46, BR(hL=(.14, 1.12, .44), wL=((.1, .7, .7), (0, -.7, .7)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(.14, -.5, 0), head=(-.05, .45, 0), hn=(.12, 0, 0)), .3), (.7, BR(hL=(.2, 1.02, .36), wL=((.1, .8, .5), (0, -.5, .8)), hR=R_HK['hR'], wR=R_HK['wR'], chest=(.05, -.4, 0), head=(-.1, .35, 0)), .1), (1, a, 0)); return k
R_GN = dict(hR=(-.24, .66, .14), wR=((.3, .86, .4), (0, .4, -.9)))
def rgun():
    """at üstünden tüfek: iki elle doğrultur, ateşler, tepmeyi yer, namluyu indirip doldurur"""
    G0, G1 = (0, -.04, .24, 0.), (0, -.04, .24, 1.); a = mrg(BR(**R_GN), dict(pR=(-1, -.1, -.3), pL=(.9, -.6, -.1), gl=G0)); d = BR(pL=(.9, -.6, -.1), hR=(-.13, .93, .13), wR=((.02, .02, 1), (0, 1, 0)), pR=(-1, -.1, -.3), gl=G1, chest=(.05, -.32, -.02), head=(.1, .4, .12), hipr=(0, -.06, 0))
    r = mrg(d, dict(hR=(-.135, 1., .03), wR=((.02, .26, .96), (0, .96, -.26)), chest=(-.12, -.38, -.02), head=(-.02, .45, .08), hn=(.12, 0, 0), hh=(.1, 0, 0), hb=(-.02, 0, 0))); l = BR(pL=(.9, -.6, -.1), hR=(-.14, .7, .24), wR=((.15, .85, .5), (0, -.5, .85)), pR=(-1, -.2, -.3), gl=G0, chest=(.16, .06, 0), head=(.24, -.02, 0), hipr=(0, 0, 0))
    return vur((0, a, 0), (.14, d, .2), (.3, mrg(d, dict(hR=(-.13, .933, .13))), 0), (.33, r, .1), (.44, d, .4), (.58, l, .5), (.7, mrg(l, dict(hL=(-.04, .96, .3), head=(.12, -.05, 0))), .3), (.82, l, .3), (1, mrg(a, dict(hipr=(0, 0, 0))), 0), tw=.12, tc=.31, amp=0, lag=0, yer=False)
R_HK = dict(hR=(-.24, .66, .1), wR=((-.1, .5, .8), (0, .8, -.5)), hL=(.25, .86, .2), wL=((.05, 1, .1), (0, .1, -1)), pL=(.8, -.5, .1))
def rdie():
    """at koşarken ön dizleri çözülür, omzunun üstüne yuvarlanır; binici öne savrulur"""
    a = BR(yer=1., **R_SW); c = BR(hb=(.02, .15, 1.45), hbo=(.1, -.55, .06), fk=1., legs=[(-.4, .6), (-.12, .5), (.12, -.2), (.35, -.35)], hc=(-.06, 0, .04), hn=(.38, 0, .14), hh=(.12, 0, .08), chest=(.1, .1, .25), head=(.1, .2, .2), hR=(-.34, .5, .36), hL=(.3, .62, .4), wR=((-.3, 0, .9), (0, 1, 0)), hips=(.02, 0, .04), tail=(.2, 0, .1))
    return spl((0, a, 0), (.12, BR(hb=(.06, .02, .02), hbo=(0, -.07, .02), fk=.5, legs=[(-.35, .9), (-.2, .6), (-.05, 0), (0, 0)], hn=(-.25, .1, 0), hh=(-.2, 0, 0), chest=(-.22, .1, .05), head=(.15, 0, 0), hR=(-.42, .95, .05), hL=(.25, .88, .2), wR=((-.5, .7, .3), (0, 1, 0))), .7), (.3, BR(hb=(.3, .08, .12), hbo=(.0, -.25, .08), fk=1., legs=[(-.7, 1.75), (-.55, 1.5), (-.15, 0), (-.05, -.1)], hc=(-.12, 0, 0), hn=(.45, .1, 0), hh=(.15, 0, 0), chest=(.25, 0, .15), head=(-.1, 0, .1), hR=(-.4, .8, .3), hL=(.28, .8, .3), wR=((-.4, .3, .8), (0, 1, 0)), cape=.4, tail=(.5, .1, 0)), .7), (.46, BR(hb=(.2, .12, .75), hbo=(.06, -.44, .08), fk=1., legs=[(-.6, 1.4), (-.4, 1.2), (-.05, -.05), (.15, -.25)], hc=(-.1, 0, .06), hn=(.5, .05, .12), hh=(.1, 0, 0), chest=(.25, .05, .3), head=(-.05, .1, .1), hR=(-.38, .66, .4), wR=((-.35, 0, .9), (0, 1, 0)), tail=(.5, .1, 0)), 1.), (.62, c, .15), (.7, mrg(c, dict(hbo=(.1, -.515, .06), hn=(.22, 0, .1), legs=[(-.55, .9), (-.3, .8), (0, -.35), (.2, -.5)])), .3), (.8, mrg(c, dict(hn=(.42, 0, .16), legs=[(-.42, .7), (-.1, .45), (.1, -.25), (.38, -.3)])), .3), (.9, mrg(c, dict(legs=[(-.4, .55), (-.2, .6), (.18, -.25), (.32, -.38)])), .2), (1, mrg(c, dict(legs=[(-.38, .55), (-.12, .5), (.14, -.2), (.35, -.35)])), 0))
def rdie2():
    """at acıyla şahlanır, binicisiyle öteki yana devrilir"""
    a = BR(yer=1., **R_SW); c = BR(hb=(0, -.2, -1.45), hbo=(-.1, -.55, -.05), fk=1., legs=[(-.12, .5), (-.4, .6), (.35, -.35), (.12, -.2)], hc=(-.06, 0, -.04), hn=(.34, 0, -.14), hh=(.12, 0, -.08), chest=(-.05, 0, -.2), head=(.1, -.2, -.2), hR=(-.1, .62, .5), hL=(.2, .6, .3), wR=((.5, .05, .85), (0, 1, 0)), pR=(-.9, -.3, .3), hips=(-.02, 0, 0), tail=(.2, 0, -.1))
    return spl((0, a, 0), (.14, BR(hb=(-.18, -.03, -.03), hbo=(0, .02, -.1), hc=(.12, 0, 0), feet=[(.1, .3), (.05, .2), (.05, 0), (.08, 0)], hn=(-.3, -.1, 0), hh=(-.15, 0, 0), chest=(.15, 0, 0), head=(-.1, 0, 0), tail=(.5, 0, 0)), .8), (.3, BR(hb=(-.62, -.06, -.12), hbo=(0, .17, -.22), fk=1., legs=[(-1.0, 1.7), (-.7, 1.4), (.55, 0), (.48, 0)], hc=(.12, 0, 0), hn=(-.3, -.1, 0), hh=(-.1, 0, 0), chest=(-.1, 0, 0), head=(.1, 0, 0), hR=(-.44, 1.08, .0), hL=(.24, .95, .25), wR=((-.6, .6, .3), (0, 1, 0)), tail=(-.2, 0, 0), cape=.5), .3), (.5, BR(hb=(-.35, -.14, -.75), hbo=(-.05, -.2, -.14), fk=1., legs=[(-.7, 1.2), (-.8, 1.4), (.4, -.1), (.4, -.1)], hn=(-.05, 0, -.1), hh=(0, 0, 0), chest=(-.1, 0, -.15), head=(.1, -.1, -.1), hR=(-.42, .9, .1), wR=((-.6, .4, .6), (0, 1, 0)), cape=.4), 1.), (.67, c, .15), (.74, mrg(c, dict(hbo=(-.1, -.51, -.05), hn=(.18, 0, -.1), legs=[(-.3, .8), (-.55, .9), (.2, -.5), (0, -.35)])), .3), (.84, mrg(c, dict(hn=(.4, 0, -.16), legs=[(-.1, .45), (-.42, .7), (.38, -.3), (.1, -.25)])), .3), (1, c, 0))
def rcheer(arms):
    """at ön ayağını kaldırıp başını savurur, binici silahını sallar"""
    def f(t):
        u = .5 - .5 * cos(4 * pi * t); w = S2(t); q = max(0., sin(2 * pi * t)); r = max(0., -sin(2 * pi * t))
        return mrg(BR(), dict(hb=(-.05 * u, 0, 0), hbo=(0, .012 * u, -.02 * u), hc=(.05 * u, 0, 0), feet=[(.08 * q, .24 * q), (.08 * r, .24 * r), (0, 0), (.02, 0)], hn=(-.12 * u + .02, .08 * w, 0), hh=(.12 * u, 0, 0), tail=(.15 + .2 * u, .1 * w, .1 * w), tail2=(0, 0, .2 * w), hR=(-.29, 1.08 + .2 * u, .08), wR=((-.2 + .12 * u, 1, .25 - .25 * u), (0, .2, -1)), pR=(-1, .1, -.4), chest=(.04 - .14 * u, 0, 0), head=(-.04 - .12 * u, -.1 * w, 0), hips=(0, .03 * u, 0), cape=.18 + .18 * u), {k: v for k, v in arms.items() if k in ('hL', 'wL')})
    return f
# --- makineler: HIPS=gövde, CHEST=kol/koç/namlu, TH_R=ön dingil, TH_L=arka dingil  (pivotlar modele göre)
_c = lambda x, z, k=.92: ((-x, z, k), (x, z, k))
MACH = dict(ram=dict(piv={CHEST: V(0, 1.05, 0), TH_R: V(0, .2, .55), TH_L: V(0, .2, -.55)}, crew=((-.21, .22, .82), (.21, -.3, .82))), cat=dict(piv={CHEST: V(0, .62, .28), TH_R: V(0, .22, .5), TH_L: V(0, .22, -.5)}, crew=_c(.64, -.34)), can=dict(piv={CHEST: V(0, .46, .1), TH_R: V(0, .34, .08), TH_L: V(0, .34, .08)}, crew=_c(.44, -.62)),
    bal=dict(piv={CHEST: V(0, .62, 0), TH_R: V(0, .34, .08), TH_L: V(0, .34, .08)}, crew=_c(.46, -.62)), tow=dict(piv={CHEST: V(0, 1., 0), TH_R: V(0, .24, .46), TH_L: V(0, .24, -.46)}),
    tre=dict(piv={CHEST: V(0, 1.72, .1), TH_R: V(0, .2, .72), TH_L: V(0, .2, -.72)}, L=1.72, S=.5, a0=.8, sl=.75, crew=_c(.7, -.5)), tra=dict(piv={CHEST: V(0, 1.42, .1), TH_R: V(0, .2, .5), TH_L: V(0, .2, -.5)}, L=1.32, S=.42, a0=.72, sl=.5, crew=_c(.6, -.42)))
CREW = ((HB, L0, L0b, L0c, L1, L1b, L1c), (HC, L2, L2b, L2c, L3, L3b, L3c)); PUSH0 = dict(fR=(-.09, .07, 0), fL=(.09, .07, 0), hips=(0, -.03, 0), hipr=(.12, 0, 0), chest=(.3, 0, 0), head=(-.3, 0, 0), cape=0, hR=(-.15, .8, .36), hL=(.15, .8, .36), wR=((0, 0, 1), (0, 1, 0)), pR=(-.15, -1, -.35), pL=(.15, -1, -.35))
def crewwalk(out, f, t, x, z, k, bones):
    """aracı iten kişi: gövdesi araçla gider, bacakları insan.IT adımıyla yürür"""
    (R, tr), (L, tl) = insan.IT.foot(t, -1), insan.IT.foot(t + .5, 1); y = -.035 - .012 * w2(t, .03)
    M = solve(mrg(PUSH0, dict(fR=R, fL=L, aR=(tr, -.1, 0), aL=(tl, .1, 0), hips=(-.01 * w1(t, .3), y / 1.0833, 0), hipr=(.14, .05 * w1(t, .02), -.03 * w1(t, .14)), chest=(.28, -.05 * w1(t, .02), .03 * w1(t, .15))))); M0 = solve(PUSH0); o = V(x, 0, z)
    for b, h in zip(bones, (CHEST, TH_R, SH_R, FT_R, TH_L, SH_L, FT_L)): Q = M[h, :, :3] @ M0[h, :, :3].T; q = M[h, :, 3] - Q @ M0[h, :, 3]; out[f, b, :, :3] = Q; out[f, b, :, 3] = q * k + o - Q @ o
def mach(kind, clip, n):
    out = np.zeros((n, NB, 3, 4)); out[:, :, :, :3] = np.eye(3); K_ = MACH[kind]; pv = K_['piv']; cart = kind in ('can', 'bal')
    def rot(f, b, R, T=V(0, 0, 0), p=None): p = pv[b] if p is None else p; out[f, b, :, :3] = R; out[f, b, :, 3] = p - R @ p + T
    for f in range(n):
        t = f / n if clip == 'roll' else f / (n - 1)
        if clip == 'roll':
            for b in (TH_R, TH_L): rot(f, b, rx(t * 2 * pi / (8 if cart else 4) * (2. if cart else 1.)))
            for b in (HIPS, CHEST, SH_R, SH_L, FORE_L): out[f, b, 1, 3] = .008 * S2(t * 2)
            if kind == 'ram': rot(f, CHEST, rx(.05 * S2(t)))
            if kind == 'tow': rot(f, HIPS, rz(.008 * S2(t)), p=V(0, 0, 0))
            if kind in ('tre', 'tra'): a = K_['a0']; s0 = pv[CHEST] + V(0, sin(a), cos(a)) * K_['S']; rot(f, SH_R, rx(.05 * S2(t)), p=s0)
            for i, ((x, z, k), bn) in enumerate(zip(K_.get('crew', ()), CREW)): crewwalk(out, f, t * 2 + i * .37, x, z, k, bn)
        elif clip == 'fire':
            if kind == 'ram': a = keys((0, dict(z=0.), 'l'), (.4, dict(z=-.42), 's'), (.52, dict(z=.45), 'h'), (.62, dict(z=.3), 'o'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(-a * .9))
            elif kind == 'cat':
                a = keys((0, dict(z=0.), 'l'), (.3, dict(z=-.06), 's'), (.42, dict(z=1.75), 'i'), (.5, dict(z=1.62), 'o'), (.58, dict(z=1.7), 's'), (1, dict(z=0.), 's'))(t)['z']; R = rx(a); rot(f, CHEST, R); rot(f, FORE_L, R if t < .42 or t > .97 else R * 0, p=pv[CHEST]); out[f, HIPS, 1, 3] = .03 * max(0, sin((t - .4) * 18)) * (.4 < t < .57)
                if .42 <= t <= .97: out[f, FORE_L, :, 3] = R @ (V(0, .69, -.72) - pv[CHEST]) + pv[CHEST]
            elif kind in ('tre', 'tra'):
                q = keys((0, dict(a=0., s=0.), 'l'), (.12, dict(a=-.03, s=0.), 's'), (.42, dict(a=2.05, s=4.75), 'i'), (.52, dict(a=2.55, s=6.1), 'o'), (.62, dict(a=2.3, s=5.6), 's'), (.7, dict(a=2.42, s=5.9), 's'), (.96, dict(a=0., s=6.2832), 's'), (1, dict(a=0., s=6.2832), 'l'))(t); a, sw = q['a'], q['s']; R = rx(a); P0 = pv[CHEST]; d = V(0, sin(K_['a0']), cos(K_['a0'])); rot(f, CHEST, R)
                s0 = P0 + d * K_['S']; out[f, SH_R, :, 3] = R @ (s0 - P0) + P0 - s0; e0 = P0 - d * K_['L']; e1 = R @ (e0 - P0) + P0; Q = rx(sw); rot(f, SH_L, Q, e1 - e0, e0); p0 = V(0, .46, e0[2] + (max(.01, K_['sl'] ** 2 - (e0[1] - .42) ** 2)) ** .5)
                if t < .42 or t > .965: rot(f, FORE_L, Q, e1 - e0, e0)
                else: out[f, FORE_L, :, :3] = 0; out[f, FORE_L, :, 3] = Q @ (p0 - e0) + e1
                j = .02 * sin((t - .42) * 40) * (.42 < t < .58); out[f, HIPS, 1, 3] = abs(j)
            elif kind == 'bal':
                z = keys((0, dict(z=0.), 'l'), (.34, dict(z=0.), 's'), (.39, dict(z=-.1), 'o'), (1, dict(z=0.), 's'))(t)['z']; rot(f, CHEST, rx(z * .3), V(0, 0, z))
                if .35 <= t < .86: out[f, FORE_L, :, :3] = 0; out[f, FORE_L, :, 3] = (0, .72, .3)
            elif kind == 'can':
                z = keys((0, dict(z=0.), 'l'), (.3, dict(z=0.), 's'), (.36, dict(z=-.3), 'o'), (.5, dict(z=-.3), 'l'), (1, dict(z=0.), 's'))(t)['z']
                for b in range(NB):
                    if b not in CREW[0] + CREW[1]: out[f, b, 2, 3] = z
                for b in (TH_R, TH_L): rot(f, b, rx(z / .34), V(0, 0, z))
                rot(f, CHEST, rx(-.12 * (z / -.3) * max(0, 1 - (t - .3) * 3)), V(0, 0, z))
    return out
# --- koyun ve geyik: kendi iskeletleri, ayak hedefli yürüyüş
QUAD = dict(
    s=dict(H=SREST, walk=dict(St=.72, D=.64, y=(.055, .045), f=(1.1, .75), nod=.05, sway=.8, crouch=.008), run=lambda t: dort.canter(t, 1.45, .25, (.46, .56, 0., .09), (.13, .11), (1.7, 1.2), .07, .03, .02, .16, .1, (.02, .05)), graze=dict(neck=(1.02, .42), low=.03, bend=.12, side=.2, step=.05), low=-.415),
    d=dict(H=DREST, walk=dict(St=.98, D=.62, y=(.085, .07), f=(1.35, 1.0), nod=.045, sway=.7, crouch=.012), run=dort.bound, graze=dict(neck=(1.42, .3), low=.05, bend=.13, side=.3, step=.12), low=-.625))
def quad(k, clip, n):
    out = []; q = QUAD[k]
    for f in range(n):
        t = f / n if clip != 'die' else f / (n - 1)
        if clip == 'idle': p = dort.graze(t, 1, **q['graze'])
        elif clip == 'walk': p = dort.walk(t, **q['walk'])
        elif clip == 'run': p = q['run'](t)
        else:
            z = dict(hb=(0, 0, 0), hbo=(0, 0, 0), hc=(0, 0, 0), hn=(0, 0, 0), hh=(0, 0, 0), legs=[(0, 0)] * 4, feet=[(0, 0)] * 4, fk=0., tail=(0, 0, 0), tail2=(0, 0, 0), yer=1.); lo = q['low']
            m1 = mrg(z, dict(hb=(.16, .04, .1), hbo=(.03, lo * .3, .03), hn=(-.25, .1, 0), hh=(.3, 0, 0), legs=[(-.55, 1.25), (-.3, .9), (-.2, .1), (-.1, .1)], fk=.9)); m2 = mrg(z, dict(hb=(.12, .08, .75), hbo=(.12, lo * .72, .02), hn=(.3, 0, .25), hh=(.2, 0, .1), hc=(.05, 0, .1), legs=[(-.7, 1.1), (-.4, .7), (.1, -.1), (.25, -.2)], fk=1.))
            e = mrg(z, dict(hb=(0, .1, 1.47), hbo=(.16, lo, 0), hn=(.42, 0, .12), hh=(.1, 0, -.35), hc=(-.05, 0, .05), legs=[(-.35, .35), (-.1, .25), (.15, -.1), (.35, -.25)], fk=1., tail=(.2, 0, .1))); e2 = mrg(e, dict(hbo=(.16, lo + .02, 0), hn=(.3, 0, .1), legs=[(-.5, .5), (-.2, .4), (.1, -.05), (.3, -.2)])); e3 = mrg(e, dict(hn=(.5, 0, .14)))
            p = spl((0, z, 0), (.3, m1, .7), (.52, m2, 1.), (.68, e, .1), (.78, e2, .2), (1, e3, 0))(t)
        out.append(solve(p, True, q['H']))
    return np.array(out)
# --- fil: hortum üç kemik (HH, TH_R, TH_L), kulaklar SH_R / SH_L; mahfedeki savaşçının bacakları görünmez
EREST = {HB: V(0, 1.05, 0), HN: V(0, 1.38, .56), HH: V(0, 1.27, 1.0), TH_R: V(0, .93, 1.1), TH_L: V(0, .6, 1.08), SH_R: V(-.19, 1.42, .72), SH_L: V(.19, 1.42, .72), L0: V(-.205, 1.0, .36), L0b: V(-.21, .5, .39), L1: V(.205, 1.0, .36), L1b: V(.21, .5, .39), L2: V(-.2, 1.0, -.42), L2b: V(-.215, .5, -.37), L3: V(.2, 1.0, -.42), L3b: V(.215, .5, -.37), TAIL: V(0, 1.3, -.72), 'F': [V(-.21, 0, .37), V(.21, 0, .37), V(-.215, 0, -.43), V(.215, 0, -.43)]}
_quad(EREST, 'fil')
EUP = V(0, 1.12, -.13)
def esolve(p):
    M = solve(p, True, EREST, EUP, 1); at = lambda b, par: M[par, :, :3] @ EREST[b] + M[par, :, 3]
    def put(b, par, e): R = M[par, :, :3] @ eul(e); M[b, :, :3] = R; M[b, :, 3] = at(b, par) - R @ EREST[b]
    put(TH_R, HH, p.get('t2', (0, 0, 0))); put(TH_L, TH_R, p.get('t3', (0, 0, 0))); e = p.get('ear', 0.); put(SH_R, HN, (0, e, 0)); put(SH_L, HN, (0, -e, 0)); return zemin(M, EREST, True) if p.get('yer') else M
EST = lambda **k: mrg(dict(hb=(0, 0, 0), hbo=(0, 0, 0), hn=(0, 0, 0), hh=(0, 0, 0), t2=(0, 0, 0), t3=(0, 0, 0), ear=0., legs=[(0, 0)] * 4, feet=[(0, 0)] * 4, fk=0., tail=(.03, 0, 0), cape=.1), k)
def estand(arms):
    def f(t): b = S2(t); g = max(0, S2(t, .05)) ** 2; return mrg(EST(), dict(hb=(.004 * b, 0, .012 * b), hbo=(.012 * b, 0, 0), hn=(.03 * b, .05 * S2(t, .3), 0), hh=(.06 * b, 0, .22 * b), t2=(-.1 + .1 * b, 0, .18 * S2(t, -.08)), t3=(-.35 * g, 0, .2 * S2(t, -.16)), ear=.16 + .2 * S2(2 * t), feet=[(.02 * g, .05 * g), (0, 0), (0, 0), (0, 0)], tail=(.05, .35 * S2(2 * t), 0), chest=(.02, .06 * b, 0), head=(0, .2 * S2(t, .4), 0)), rarm(arms, 2 * t, .008))
    return f
def ewalk(arms, run=False):
    """fil: sütun gibi bacaklar, aynı yanın ayakları ardı ardına; hızlanınca da ayak sırası bozulmaz, gövde yalpalar"""
    G = dict(St=1.2, D=.64, y=(.115, .075), f=(1.05, .55), nod=.0, crouch=.035) if not run else dict(St=1.8, D=.45, y=(.17, .12), f=(1.35, .8), nod=.0, crouch=.07)
    def f(t):
        q = dort.walk(t, **G); b = dort.w1(t, .3); b2 = dort.w2(t, .1); k = 1.7 if run else 1.
        q.update(hb=(.01 * k * b2, .018 * dort.w1(t, .1), .026 * b), hbo=(.03 * b, -.016 * k + .013 * k * dort.w2(t, .06), 0), hc=(0, 0, 0))
        return mrg(EST(), q, dict(hn=(.04 + .045 * k * dort.w2(t, .3) - (.12 if run else 0), .05 * dort.w1(t, .45), 0), hh=(.05 - .05 * k * dort.w2(t, .36) - (.25 if run else 0), 0, .2 * dort.w1(t, .4)), t2=(.02 - (.2 if run else 0), 0, .2 * dort.w1(t, .5)), t3=(-.15 - .1 * k * dort.w2(t, .5), 0, .24 * dort.w1(t, .6)), ear=(.55 if run else .2) + .2 * dort.w2(t, .25), tail=(.06 + (.35 if run else 0), .1 * b, .22 * dort.w1(t, .4)), tail2=(0, 0, .25 * dort.w1(t, .5)), chest=(.04, .04 * dort.w1(t, .6), -.03 * b), hips=(-.012 * b, 0, 0), head=(-.03, 0, -.01 * b), cape=.2 + .05 * b), rarm(arms, 2 * t, .01))
    return f
def egore(arms, sh):
    """başını kaldırır, dişlerini aşağıdan yukarı savurur"""
    a = EST(ear=.2); k = spl((0, a, 0), (.3, EST(hb=(-.07, 0, 0), hbo=(0, .03, -.1), hn=(-.38, 0, 0), hh=(-1.1, 0, 0), t2=(-.75, 0, 0), t3=(-.8, 0, 0), ear=.95, feet=[(.12, .3), (.02, 0), (.02, 0), (0, 0)], tail=(-.6, 0, 0)), .1), (.52, EST(hb=(.08, 0, 0), hbo=(0, -.05, .2), hn=(.42, 0, 0), hh=(-.35, 0, 0), t2=(-.5, 0, 0), t3=(-.6, 0, 0), ear=.5, feet=[(.26, 0), (.0, 0), (-.04, 0), (.0, 0)]), .5), (.66, EST(hb=(-.03, 0, 0), hbo=(0, 0, .14), hn=(-.3, .16, .1), hh=(-.9, 0, 0), t2=(-.8, 0, 0), t3=(-.7, 0, 0), ear=.8, feet=[(.22, 0), (0, 0), (0, 0), (0, 0)]), .2), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def estomp(arms, sh):
    """şaha kalkar, iki ön ayağıyla ezer"""
    a = EST(ear=.2); k = spl((0, a, 0), (.34, EST(hb=(-.3, 0, 0), hbo=(0, .13, -.16), hn=(-.3, 0, 0), hh=(-1.5, 0, .1), t2=(-.9, 0, 0), t3=(-.9, 0, 0), ear=1.05, feet=[(.16, .62), (.06, .5), (.04, 0), (-.02, 0)], tail=(-.7, .2, 0)), .1), (.52, EST(hb=(.07, 0, 0), hbo=(0, -.07, .12), hn=(.3, 0, 0), hh=(-.2, 0, 0), t2=(-.2, 0, 0), t3=(-.5, 0, 0), ear=.4, feet=[(.18, 0), (.1, 0), (0, 0), (0, 0)]), .8), (.68, EST(hbo=(0, -.03, .08), hn=(.12, 0, 0), hh=(0, 0, .1), ear=.6, feet=[(.16, 0), (.08, 0), (0, 0), (0, 0)]), .2), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def egun(arms, sh):
    a = EST(ear=.2); k = spl((0, a, 0), (.29, a, 0), (.36, EST(hb=(-.04, 0, 0), hbo=(0, -.03, -.09), hn=(-.24, 0, 0), hh=(-.7, 0, 0), t2=(-.6, 0, 0), t3=(-.4, 0, 0), ear=1., tail=(-.4, 0, 0)), .1), (.62, EST(hbo=(0, 0, -.03), hn=(-.1, 0, 0), hh=(-.3, 0, 0), t2=(-.3, 0, 0), ear=.5), .1), (1, a, 0)); return lambda t: mrg(k(t), sh(t))
def edie(arms):
    """ön dizleri çöker, sonra yanına devrilir"""
    L = lambda a, b, c, d: [a, b, c, d]; a = EST(ear=.2, yer=1.); c = EST(yer=1., hb=(0, .12, 1.42), hbo=(.3, -.62, 0), fk=1., legs=L((-.5, .5), (-.15, .3), (-.25, .4), (.1, .2)), hn=(.1, 0, .12), hh=(-.35, 0, .3), t2=(-.3, 0, .2), t3=(-.5, 0, 0), ear=.05, tail=(.3, 0, 0), chest=(.1, 0, .3), head=(.3, 0, .2), hips=(0, -.1, 0))
    k = spl((0, a, 0), (.36, EST(yer=1., hb=(.3, .04, .1), hbo=(.03, -.32, .05), fk=1., legs=L((-1.0, 1.9), (-.8, 1.7), (-.35, .1), (-.4, .2)), hn=(.25, 0, 0), hh=(-1.2, 0, .2), t2=(-.7, 0, 0), t3=(-.5, 0, 0), ear=.7, chest=(.3, 0, .1)), .5), (.74, c, .1), (.82, mrg(c, dict(hbo=(.3, -.585, 0), hn=(.2, 0, .1))), .3), (.92, c, 0), (1, c, 0)); return lambda t: mrg(arms, k(t))
def echeer(arms):
    def f(t): u = abs(S2(t)); return mrg(EST(), dict(hb=(-.05 * u, 0, 0), hbo=(0, .02 * u, -.03 * u), hn=(-.3 - .1 * u, .1 * S2(t), 0), hh=(-1.45 - .15 * u, 0, .1 * S2(t)), t2=(-.7, 0, 0), t3=(-.6 - .3 * u, 0, 0), ear=.7 + .35 * S2(2 * t), feet=[(.1 * u, .22 * u), (0, 0), (0, 0), (0, 0)], tail=(-.4, .3 * S2(2 * t), 0), hR=(-.28, 1.14 + .14 * u, .06), wR=((-.12, 1, .1), (0, .1, -1)), pR=(-1, .1, -.4), chest=(-.08, 0, 0), head=(-.12, 0, 0)), {k: v for k, v in arms.items() if k in ('hL', 'wL')})
    return f
E_BOW = dict(hR=(-.24, .66, .1), hL=(.24, .76, .26), wL=((.1, .9, .4), (0, .3, -1))); E_SW = dict(hR=(-.3, .74, .16), wR=((-.1, .9, .4), (0, .4, -.9)), hL=(.17, .72, .2), pL=(.9, -.5, -.1)); E_GUN = dict(hR=(-.24, .8, .2), wR=((0, .5, .86), (0, .86, -.5)), hL=(.24, .74, .2))
def _eb():
    a = mrg(E_BOW, dict(pR=(-.7, -.6, -.3), chest=(0, 0, 0), head=(0, 0, 0))); n = dict(chest=(0, -.9, 0), head=(.1, .85, 0), hL=(.06, .92, .42), wL=((0, 1, .1), (0, .1, -1)), hR=(0, .88, .28), pR=(-.5, -.9, .1)); d = mrg(n, dict(pR=(-1, .15, -.4), hR=(-.14, .99, -.05), chest=(.02, -1.12, 0), head=(.1, 1.07, .05))); r = mrg(d, dict(hR=(-.3, .98, -.2))); return spl((0, a, 0), (.18, n, .3), (.42, d, .1), (.5, mrg(d, dict(hR=(-.15, .99, -.065))), 0), (.55, r, .2), (.72, r, .2), (1, a, 0))
def _es():
    a = mrg(E_SW, dict(chest=(0, 0, 0), head=(0, 0, 0))); return spl((0, a, 0), (.32, mrg(E_SW, dict(hR=(-.36, 1.22, -.1), wR=((-.3, .4, -.9), (0, .9, .4)), chest=(-.1, -.5, .08), head=(.05, .45, 0))), .1), (.52, mrg(E_SW, dict(hR=(-.32, .62, .46), wR=((-.1, -.35, .92), (0, .92, .35)), chest=(.42, .3, -.14), head=(-.25, -.25, .1))), .7), (.66, mrg(E_SW, dict(hR=(-.34, .5, .2), wR=((-.15, -.75, .3), (0, .3, .95)), chest=(.36, .38, -.16))), .1), (1, a, 0))
def _eg():
    a = mrg(E_GUN, dict(chest=(.05, 0, 0), head=(0, 0, 0))); return spl((0, a, 0), (.28, mrg(E_GUN, dict(hR=(-.2, .72, .42), wR=((.3, -.2, 1), (0, 1, .2)), chest=(.34, .2, 0), head=(-.1, -.1, 0))), .1), (.36, mrg(E_GUN, dict(hR=(-.3, .86, .16), chest=(-.16, -.2, 0), head=(.1, .2, 0))), .2), (1, a, 0))
CL = {}
def reg(n, fr, f, loop=False, mounted=False): CL[n] = (np.array([solve(f(i / fr if loop else i / (fr - 1)), mounted) for i in range(fr + (1 if loop else 0))]), loop)
def allclips():
    if CL: return CL
    I = dict(sword=A_SWORD, spear=A_SPEAR, two=A_2H, bow=A_BOW, gun=A_GUN, tool=A_TOOL, staff=A_STAFF, dual=A_DUAL); G = dict(sword=G_SWORD, spear=G_SPEAR, two=G_2H, bow=G_BOW, gun=G_GUN, dual=G_DUAL); RN = dict(sword=(R_SWORD, .45), spear=(R_SPEAR, .3), two=(R_2H, .45), bow=(R_BOW, .8), gun=(R_GUN, .45), tool=(R_TOOL, 1.), staff=(R_STAFF, .35), dual=(R_DUAL, .8))
    for n, a in I.items(): reg('i_' + n, 72, idle(a), True); reg('w_' + n, 28, walk(a, .5 if n in ('two', 'gun') else .4 if n == 'staff' else .7 if n in ('sword', 'spear') else 1.), True); reg('r_' + n, 26, run(*RN[n]), True); reg('c_' + n, 24, cheer(a, n == 'bow'), True)
    for n, a in G.items(): reg('g_' + n, 28, guard(a), True); reg('h_' + n, 14, flinch(a, n in ('sword', 'spear')))
    reg('w_carry', 28, walk(A_CARRY, .1, .01), True); reg('r_carry', 26, run(A_CARRY, .1, .12), True)
    for n, f, k in (('slash', slash(), 36), ('slash2', slash2(), 36), ('slash3', slash3(), 36), ('thrust', thrust(), 34), ('thrust2', thrust2(), 34), ('heavy', heavy(), 38), ('heavy2', heavy2(), 38), ('dual', dual(), 38), ('dual2', dual2(), 38), ('shoot', shoot(), 40), ('gun', gun(), 48), ('throw', throw(), 36), ('cast', cast(), 28), ('flame', flame(), 28), ('chop', chop(), 34), ('pick', pick(), 34), ('hoe', hoe(), 32), ('gather', gather(), 32), ('build', build(), 28), ('die', die(), 38), ('die2', die2(), 38), ('die3', die3(), 38), ('die4', die4(), 38)): reg(n, k, f)
    for n, a in dict(sword=R_SW, spear=R_SP, bow=R_BW, hawk=R_HK, gun=R_GN).items(): reg('ri_' + n, 64, rstand(a), True, True); reg('rs_' + n, 28, rwalk(a), True, True); reg('rt_' + n, 26, trot(a), True, True); reg('rw_' + n, 28, gallop(R_LC if n == 'spear' else a), True, True); reg('rc_' + n, 24, rcheer(a), True, True)
    for n, f, k in (('rslash', rslash(), 36), ('rslash2', rslash2(), 36), ('rthrust', rlance(), 36), ('rthrust2', rlance2(), 36), ('rshoot', rshoot(), 38), ('rgun', rgun(), 44), ('rdie', rdie(), 38), ('rdie2', rdie2(), 38)): reg(n, k, f, False, True)
    dup = lambda a: np.concatenate([a, a[:1]])
    er = lambda n, fr, f, loop=False: CL.__setitem__(n, (np.array([esolve(f(i / fr if loop else i / (fr - 1))) for i in range(fr + (1 if loop else 0))]), loop))
    for n, a, sh in (('bow', E_BOW, _eb()), ('sword', E_SW, _es()), ('gun', E_GUN, _eg())):
        er('fi_' + n, 48, estand(a), True); er('fw_' + n, 32, ewalk(a), True); er('fr_' + n, 28, ewalk(a, True), True); er('fc_' + n, 26, echeer(a), True)
        if n == 'gun': er('fgun', 32, egun(a, sh))
        else: er('fgore_' + n, 32, egore(a, sh)); er('fstomp_' + n, 32, estomp(a, sh))
    er('fdie', 34, edie(E_SW)); reg('rsal', 32, rsal(), False, True)
    for k in MACH: CL[k + '_roll'] = (dup(mach(k, 'roll', 40)), True); CL[k + '_fire'] = (mach(k, 'fire', 32), False)
    for k in 'sd':
        for c, n in (('idle', 96), ('walk', 28), ('run', 26), ('die', 30)): q = quad(k, c, n); CL[k + '_' + c] = (q if c == 'die' else dup(q), c != 'die')
    return CL
def skin(d, Mx):
    """önizleme için modeli poza oturt"""
    P, N, B = d['P'], d['N'], d['B']; a = B[:, 0].astype(int); b = B[:, 1].astype(int); w = B[:, 2][:, None]; f = lambda i, X, h: np.einsum('nij,nj->ni', Mx[i][:, :, :3], X) + (Mx[i][:, :, 3] if h else 0); d = dict(d); d['P'] = f(a, P, 1) * w + f(b, P, 1) * (1 - w); n = f(a, N, 0) * w + f(b, N, 0) * (1 - w); d['N'] = n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-9); return d
if __name__ == '__main__':
    import time; t = time.time(); c = allclips(); print(len(c), sum(len(v[0]) for v in c.values()), time.time() - t)
