"""Prosedürel model kiti: y yukarı, birim ~ 1 insan boyu. Çokgenleri toplar, AO pişirir, ikili dosyaya yazar."""
import numpy as np, json, struct, math
from math import pi, sin, cos

# doku katmanları (src/dokular.js ile aynı sıra)
DUZ, KESME, MOLOZ, KIREMIT, TAHTA, SAZ, SIVA, KALDIRIM, KURSUN, PADAVRA, KUMAS, TUGLA, EKIN, PENCERE, YAPRAK, CINI = range(16)
UVO = {DUZ:.25, KESME:.42, MOLOZ:.4, KIREMIT:.62, TAHTA:.5, SAZ:.5, SIVA:.3, KALDIRIM:.4, KURSUN:.5, PADAVRA:.55, KUMAS:.5, TUGLA:.5, EKIN:.4, PENCERE:1., YAPRAK:.4, CINI:.6}

def renk(h):
    if isinstance(h, str):
        h = h.lstrip('#'); c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)])
        return c
    return np.array(h, float)
def koyu(c, k): return np.clip(renk(c)*k, 0, 1)
def karis(a, b, t): return renk(a)*(1-t)+renk(b)*t

def T(x=0, y=0, z=0):
    m = np.eye(4); m[:3, 3] = (x, y, z); return m
def RY(a):
    m = np.eye(4); c, s = cos(a), sin(a); m[0, 0] = c; m[0, 2] = s; m[2, 0] = -s; m[2, 2] = c; return m
def RX(a):
    m = np.eye(4); c, s = cos(a), sin(a); m[1, 1] = c; m[1, 2] = -s; m[2, 1] = s; m[2, 2] = c; return m
def RZ(a):
    m = np.eye(4); c, s = cos(a), sin(a); m[0, 0] = c; m[0, 1] = -s; m[1, 0] = s; m[1, 1] = c; return m
def SC(x, y=None, z=None):
    y = x if y is None else y; z = x if z is None else z
    return np.diag([x, y, z, 1.])

class Ag:
    def __init__(s):
        s.p = []      # (noktalar nx3, renk, katman, normal|None, uv|None, parca, takim, salla(n))
        s.yig = [np.eye(4)]
        s.parca = 0; s.takim = 0; s.sal = None
    # --- dönüşüm yığını
    def it(s, *ms):
        m = s.yig[-1]
        for k in ms: m = m @ k
        s.yig.append(m); return s
    def cek(s): s.yig.pop()
    def __enter__(s): return s
    def __exit__(s, *a): s.cek()
    def yer(s, x=0, y=0, z=0, a=0, o=1): return s.it(T(x, y, z), RY(a), SC(o) if np.isscalar(o) else SC(*o))
    # --- ham çokgen
    def cok(s, pts, c, k=DUZ, n=None, uv=None):
        P = np.asarray(pts, float); m = s.yig[-1]
        W = P @ m[:3, :3].T + m[:3, 3]
        N = None
        if n is not None:
            im = np.linalg.inv(m[:3, :3]).T; N = np.asarray(n, float) @ im.T
            N /= np.linalg.norm(N, axis=1, keepdims=True)+1e-9
        if np.linalg.det(m[:3, :3]) < 0:
            W = W[::-1]; N = None if N is None else N[::-1]; uv = None if uv is None else np.asarray(uv)[::-1]
        sal = np.zeros(len(P)) if s.sal is None else np.array([s.sal(*q) for q in P], float)
        if np.linalg.det(m[:3, :3]) < 0: sal = sal[::-1]
        s.p.append((W, renk(c), k, N, None if uv is None else np.asarray(uv, float), s.parca, s.takim, sal))
    # --- temel şekiller
    def kutu(s, x, y, z, w, h, d, c, k=DUZ, pah=0, ust=None, alt=False, ustk=None, daral=0):
        """taban merkezi (x,y,z); w=x, h=y, d=z; daral: üstte daralma"""
        a, b = w/2, d/2; a2, b2 = a-daral, b-daral; cu = c if ust is None else ust; ku = k if ustk is None else ustk
        with s.it(T(x, y, z)):
            if pah <= 0:
                B = [(-a, 0, -b), (a, 0, -b), (a, 0, b), (-a, 0, b)]; U = [(-a2, h, -b2), (a2, h, -b2), (a2, h, b2), (-a2, h, b2)]
                for i in range(4):
                    j = (i+1) % 4; s.cok([B[j], B[i], U[i], U[j]], c, k)
                s.cok([U[3], U[2], U[1], U[0]], cu, ku)
                if alt: s.cok(B, c, k)
            else:
                p = min(pah, a2*.9, b2*.9, h*.45)
                def hal(A, Bz, q, y): return [(-A+q, y, -Bz), (A-q, y, -Bz), (A, y, -Bz+q), (A, y, Bz-q), (A-q, y, Bz), (-A+q, y, Bz), (-A, y, Bz-q), (-A, y, -Bz+q)]
                r0 = hal(a, b, p, 0); r1 = hal(a2, b2, p, h-p); r2 = hal(a2-p, b2-p, p*.42, h)
                for R0, R1 in ((r0, r1), (r1, r2)):
                    for i in range(8):
                        j = (i+1) % 8; s.cok([R0[j], R0[i], R1[i], R1[j]], c, k)
                s.cok(r2[::-1], cu, ku)
                if alt: s.cok(r0, c, k)
    def prizma(s, pts, h, c, k=DUZ, ust=None, alt=False):
        """xz düzleminde çokgen (saat yönü tersine, üstten) yukarı itilir"""
        n = len(pts); B = [(x, 0, z) for x, z in pts]; U = [(x, h, z) for x, z in pts]
        ar = sum(pts[i][0]*pts[(i+1) % n][1]-pts[(i+1) % n][0]*pts[i][1] for i in range(n))
        if ar < 0: B = B[::-1]; U = U[::-1]
        for i in range(n):
            j = (i+1) % n; s.cok([B[j], B[i], U[i], U[j]], c, k)
        s.cok(U[::-1], c if ust is None else ust, k)
        if alt: s.cok(B, c, k)
    def torna(s, prof, n, c, k=DUZ, yumusak=True, a0=0, a1=2*pi, faz=0, renkler=None, dilim=0):
        """prof: [(r,y)...] aşağıdan yukarı. dilim>0: kavun dilimli kubbe"""
        P = np.array(prof, float); m = len(P)
        tg = np.zeros((m, 2))
        for i in range(m):
            d = P[min(i+1, m-1)]-P[max(i-1, 0)]; tg[i] = d/(np.linalg.norm(d)+1e-9)
        for i in range(n):
            t0 = a0+(a1-a0)*i/n+faz; t1 = a0+(a1-a0)*(i+1)/n+faz
            for j in range(m-1):
                r0, y0 = P[j]; r1, y1 = P[j+1]
                if r0 < 1e-6 and r1 < 1e-6: continue
                q = lambda r, y, t: (r*cos(t), y, r*sin(t))
                pts = [q(r0, y0, t1), q(r0, y0, t0), q(r1, y1, t0), q(r1, y1, t1)]
                u = lambda t, y: (t/(2*pi)*max(3, round(2*pi*max(P[:, 0])*UVO[k])), y)
                L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])*UVO[k]
                uv = [u(t1, L[j]), u(t0, L[j]), u(t0, L[j+1]), u(t1, L[j+1])]
                if yumusak:
                    dn = P[j+1]-P[j]; dn = dn/(np.linalg.norm(dn)+1e-9)
                    def nn(tv, t, yn=True):
                        v = tv if yn else dn
                        return (v[1]*cos(t), -v[0], v[1]*sin(t))
                    # keskin kırılmaları koru
                    def tan(ix):
                        return tg[ix] if abs(np.dot(tg[ix], dn)) > .8 else dn
                    n0, n1 = tan(j), tan(j+1)
                    ns = [nn(n0, t1), nn(n0, t0), nn(n1, t0), nn(n1, t1)]
                else:
                    ns = None
                cc = c if renkler is None else renkler[j]
                if dilim: cc = koyu(cc, 1.0 if i % 2 else .9)
                if r0 < 1e-6: pts, uv, ns = pts[1:], uv[1:], (None if ns is None else ns[1:])
                elif r1 < 1e-6: pts, uv, ns = pts[:3], uv[:3], (None if ns is None else ns[:3])
                s.cok(pts, cc, k, ns, uv)
    def silindir(s, x, y, z, r, h, c, k=DUZ, n=10, r2=None, yumusak=True, ust=None, faz=0):
        r2 = r if r2 is None else r2
        with s.it(T(x, y, z)):
            s.torna([(r, 0), (r2, h)], n, c, k, yumusak, faz=faz)
            if r2 > 1e-6: s.cok([(r2*cos(-2*pi*i/n+faz), h, r2*sin(-2*pi*i/n+faz)) for i in range(n)], c if ust is None else ust, k)
    def cubuk(s, a, b, r, c, k=DUZ, n=6, r2=None):
        """iki nokta arası silindir"""
        a, b = np.array(a, float), np.array(b, float); d = b-a; L = np.linalg.norm(d)
        if L < 1e-6: return
        d /= L; up = np.array([0, 1, 0.]) if abs(d[1]) < .95 else np.array([1., 0, 0])
        x = np.cross(up, d); x /= np.linalg.norm(x); z = np.cross(x, d)
        m = np.eye(4); m[:3, 0] = x; m[:3, 1] = d; m[:3, 2] = z; m[:3, 3] = a
        if np.linalg.det(m[:3, :3]) < 0: m[:3, 2] *= -1
        with s.it(m): s.silindir(0, 0, 0, r, L, c, k, n, r2)
    def kure(s, x, y, z, r, c, k=DUZ, n=10, m=6, basik=1, a0=-pi/2, a1=pi/2):
        with s.it(T(x, y, z)):
            s.torna([(max(0, r*cos(a0+(a1-a0)*i/m)) if 0 < i < m or (a0 > -pi/2+.01 and i == 0) or (a1 < pi/2-.01 and i == m) else 0, r*basik*sin(a0+(a1-a0)*i/m)) for i in range(m+1)], n, c, k)
    # --- çatı ve mimari
    def besik(s, w, d, h, c, k=KIREMIT, sac=.35, kal=.16, alin=None, alink=SIVA, egri=0, yan=.25):
        """beşik çatı; mahya z boyunca; w genişlik (x). alin: üçgen alın duvarı rengi"""
        W = w/2+sac; D = d/2+yan; eg = h/(w/2); y0 = -sac*eg; adim = 5 if egri else 1
        def yuk(t): return y0+(h-y0)*(t if not egri else (t+egri*(t*t-t)))
        for sx in (-1, 1):
            for i in range(adim):
                t0, t1 = i/adim, (i+1)/adim
                x0, x1 = W*(1-t0)*sx, W*(1-t1)*sx; ya, yb = yuk(t0), yuk(t1)
                q = [(x0, ya+kal, D), (x0, ya+kal, -D), (x1, yb+kal, -D), (x1, yb+kal, D)]
                L0 = t0*math.hypot(W, h)*UVO[k]; L1 = t1*math.hypot(W, h)*UVO[k]
                uv = [(D*UVO[k], L0), (-D*UVO[k], L0), (-D*UVO[k], L1), (D*UVO[k], L1)]
                if sx > 0: s.cok(q, c, k, uv=uv)
                else: s.cok(q[::-1], c, k, uv=uv[::-1])
                kc = koyu(c, .72)
                for zz in (D, -D):
                    r = [(x0, ya, zz), (x0, ya+kal, zz), (x1, yb+kal, zz), (x1, yb, zz)]
                    s.cok(r if (sx*zz < 0) else r[::-1], kc, DUZ)
                if i == 0:
                    r = [(x0, ya, D), (x0, ya, -D), (x0, ya+kal, -D), (x0, ya+kal, D)]
                    s.cok(r if sx > 0 else r[::-1], kc, DUZ)
                r = [(x0, ya, D), (x1, yb, D), (x1, yb, -D), (x0, ya, -D)]
                s.cok(r if sx > 0 else r[::-1], koyu(c, .45), DUZ)
        s.kutu(0, h+kal*.4, 0, .26, .2, 2*D+.06, koyu(c, .82), DUZ)
        if alin is not None:
            for zz in (d/2, -d/2):
                t = [(-w/2, 0, zz), (w/2, 0, zz), (0, h*(1 if not egri else .92), zz)]
                s.cok(t if zz > 0 else t[::-1], alin, alink)
    def kirma(s, w, d, h, c, k=KIREMIT, sac=.4, kal=.14, mahya=None):
        """kırma (dört yana eğimli) çatı"""
        W, D = w/2+sac, d/2+sac; m = max(0, (max(w, d)-min(w, d))/2) if mahya is None else mahya
        E = [(-W, 0, -D), (W, 0, -D), (W, 0, D), (-W, 0, D)]
        if w >= d: R = [(-m, h, 0), (m, h, 0)]; yz = [[E[1], E[0], R[0], R[1]], [E[2], E[1], R[1]], [E[3], E[2], R[1], R[0]], [E[0], E[3], R[0]]]
        else: R = [(0, h, -m), (0, h, m)]; yz = [[E[1], E[0], R[0]], [E[2], E[1], R[0], R[1]], [E[3], E[2], R[1]], [E[0], E[3], R[1], R[0]]]
        if m < 1e-6: yz = [[E[1], E[0], R[0]], [E[2], E[1], R[0]], [E[3], E[2], R[0]], [E[0], E[3], R[0]]]
        for i, q in enumerate(yz):
            q = [(x, y+kal, z) for x, y, z in q]
            ax = 0 if i in (0, 2) else 2; ek = math.hypot(h, D if ax == 0 else W)
            uv = [(p[ax]*UVO[k], (p[1]-kal)/h*ek*UVO[k]) for p in q]
            s.cok(q, c, k, uv=uv)
        kc = koyu(c, .7)
        for i in range(4):
            a, b = E[i], E[(i+1) % 4]; s.cok([b, a, (a[0], kal, a[2]), (b[0], kal, b[2])], kc, DUZ)
        s.cok(E, koyu(c, .42), DUZ)
        for i in range(4):
            r = R[0] if (E[i][0] < 0 if w >= d else E[i][2] < 0) else R[-1]
            s.cubuk((E[i][0], kal, E[i][2]), (r[0], h+kal, r[2]), .09, koyu(c, .8), DUZ, 5)
        if m > 1e-6: s.cubuk(tuple(np.add(R[0], (0, kal, 0))), tuple(np.add(R[1], (0, kal, 0))), .12, koyu(c, .8), DUZ, 5)
    def pagoda(s, w, d, h, c, sac=1.0, kalk=.55, ic=.0, k=KIREMIT, mahya=None, uc='#d9a441'):
        """Çin çatısı: kavisli, köşeleri kalkık. ic: üstte bırakılan kare yarıçap (kat için)"""
        W, D = w/2+sac, d/2+sac
        m = (max(0, (max(w, d)-min(w, d))/2) if mahya is None else mahya)
        top = (ic if ic else (m if w >= d else 0.02), ic*d/w if ic else (m if w < d else .02))
        N, K = 5, 6
        def pt(yan, u, t):
            hx = W+(top[0]-W)*t; hz = D+(top[1]-D)*t
            y = h*(t**1.55)+kalk*(abs(u)**3.2)*(1-t)**2.2
            cik = 1+.05*(abs(u)**3)*(1-t)**2
            return {0: (u*hx*cik, y, -hz*cik), 1: (hx*cik, y, u*hz*cik), 2: (-u*hx*cik, y, hz*cik), 3: (-hx*cik, y, -u*hz*cik)}[yan]
        for yan in range(4):
            en = W if yan in (0, 2) else D
            for i in range(N):
                for j in range(K):
                    t0, t1 = i/N, (i+1)/N; u0, u1 = -1+2*j/K, -1+2*(j+1)/K
                    q = [pt(yan, u1, t0), pt(yan, u0, t0), pt(yan, u0, t1), pt(yan, u1, t1)]
                    uv = [(u1*en*UVO[k], t0*3*UVO[k]), (u0*en*UVO[k], t0*3*UVO[k]), (u0*en*UVO[k], t1*3*UVO[k]), (u1*en*UVO[k], t1*3*UVO[k])]
                    s.cok(q, c, k, uv=uv)
                    if i == 0:
                        a, b = q[1], q[0]; kk = .16
                        s.cok([(b[0], b[1]-kk, b[2]), (a[0], a[1]-kk, a[2]), a, b], koyu(c, .6), DUZ)
            q = [pt(yan, -1, 0), pt(yan, 1, 0)]
        s.cok([(-W, -.14, -D), (W, -.14, -D), (W, -.14, D), (-W, -.14, D)], '#5a2018', TAHTA)
        for yan in range(4):
            on = None
            for i in range(N+1):
                p = np.array(pt(yan, 1, i/N))+(0, .06, 0)
                if on is not None: s.cubuk(on, p, .085, koyu(c, .75), DUZ, 5)
                on = p
            p = np.array(pt(yan, 1, 0)); s.kure(p[0], p[1]+.16, p[2], .12, uc, n=6, m=4)
        if not ic:
            if w >= d: a, b = (-top[0], h+.08, 0), (top[0], h+.08, 0)
            else: a, b = (0, h+.08, -top[1]), (0, h+.08, top[1])
            if m > 1e-6:
                s.cubuk(a, b, .15, koyu(c, .7), DUZ, 6); s.kure(*a, .2, uc, n=6, m=4); s.kure(*b, .2, uc, n=6, m=4)
            else: s.torna([(.16, h), (.22, h+.12), (.08, h+.28), (.14, h+.42), (0, h+.75)], 8, uc)
    def kubbe(s, r, c, k=KURSUN, tur='yarim', n=16, dilim=0, alem='#e3b341', kasnak=0, kasnakc=None, pencere=None):
        if kasnak:
            s.silindir(0, 0, 0, r*1.02, kasnak, c if kasnakc is None else kasnakc, KESME, n)
            s.torna([(r*1.02, kasnak-.08), (r*1.1, kasnak), (r*1.02, kasnak+.05)], n, koyu(c if kasnakc is None else kasnakc, .92))
            if pencere:
                for i in range(8):
                    with s.yer(0, 0, 0, i*pi/4): s.it(T(0, kasnak*.2, r*1.03)); s.kemer(r*.22, kasnak*.62, pencere, PENCERE); s.cek()
        y0 = kasnak
        if tur == 'yarim': pr = [(r*cos(t*pi/2), y0+r*.92*sin(t*pi/2)) for t in np.linspace(0, 1, 7)]
        elif tur == 'sogan': pr = [(r*a, y0+r*b) for a, b in ((.92, 0), (1.06, .22), (1.1, .5), (1.0, .85), (.74, 1.18), (.42, 1.45), (.16, 1.72), (0, 2.0))]
        else: pr = [(r*a, y0+r*b) for a, b in ((1, 0), (1.0, .3), (.93, .62), (.76, .92), (.5, 1.18), (.22, 1.38), (0, 1.5))]
        pr[-1] = (0, pr[-1][1]); s.torna(pr, n, c, k, dilim=dilim)
        if alem:
            y = pr[-1][1]-.03; q = max(.5, r*.32)
            s.torna([(.05*q/.5, y), (.13*q/.5, y+.16*q), (.05*q/.5, y+.34*q), (.1*q/.5, y+.5*q), (.03, y+.68*q), (0, y+1.15*q)], 6, alem)
        return pr[-1][1]
    def kemer(s, w, h, c, k=DUZ, sivri=.55, cer=None, cerk=.1, dis=.03, derin=0):
        """z=0 duvarında, +z'ye bakan kemerli açıklık; taban ortası orijin"""
        g = w/2; yb = h-g*(1+sivri*.6) if sivri else h-g; yb = max(yb, h*.35); ust = h-yb
        ys = [(g*cos(t), yb+ust*(sin(t)**(1 if not sivri else .85))) for t in np.linspace(0, pi, 9)]
        if sivri: ys = [(x, y) for x, y in ys]; ys[4] = (0, h+g*sivri*.18)
        pts = [(-g, 0), (g, 0)]+ys[:]; pts = [(-g, 0), (g, 0)]+[p for p in ys]
        s.cok([(x, y, dis) for x, y in pts], c, k, uv=[(x/w+.5, y/h) for x, y in pts] if k == PENCERE else None)
        if cer is not None:
            dd = dis+.07; ic = [(g, 0)]+ys+[(-g, 0)]; q = (g+cerk)/g
            di = [(g+cerk, 0)]+[(x*q, yb+(y-yb)*(1+cerk/ust)) for x, y in ys]+[(-g-cerk, 0)]
            for i in range(len(ic)-1):
                a, b, e, f = ic[i], ic[i+1], di[i+1], di[i]
                s.cok([(f[0], f[1], dd), (e[0], e[1], dd), (b[0], b[1], dd), (a[0], a[1], dd)], cer)
                s.cok([(e[0], e[1], dd), (f[0], f[1], dd), (f[0], f[1], 0), (e[0], e[1], 0)], cer)
                s.cok([(a[0], a[1], dd), (b[0], b[1], dd), (b[0], b[1], 0), (a[0], a[1], 0)], koyu(cer, .7))
    def pencere(s, w, h, c='#2b2f3a', cer=None, k=PENCERE, dis=.03, cerk=.09):
        s.cok([(-w/2, 0, dis), (w/2, 0, dis), (w/2, h, dis), (-w/2, h, dis)], c, k, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
        if cer is not None:
            for x, y, ww, hh in ((-w/2-cerk/2, -cerk, cerk, h+2*cerk), (w/2+cerk/2, -cerk, cerk, h+2*cerk), (0, h, w, cerk), (0, -cerk, w, cerk)):
                s.kutu(x, y, dis+.03, ww, hh, .1, cer)
    def sutun(s, x, y, z, r, h, c, k=DUZ, bas=None, n=10, taban=True):
        bas = c if bas is None else bas
        if taban: s.kutu(x, y, z, r*2.7, h*.05, r*2.7, bas)
        s.silindir(x, y+h*.05, z, r, h*.85, c, k, n, r*.86)
        with s.it(T(x, y+h*.88, z)): s.torna([(r*.88, 0), (r*1.3, h*.06), (r*1.3, h*.07)], n, bas)
        s.kutu(x, y+h*.945, z, r*2.9, h*.055, r*2.9, bas)
    def mazgal(s, w, d, y, c, k=KESME, dis=.35, boy=.42, kal=.28, on=True, tip='kutu'):
        """dikdörtgen çevresine mazgal dişleri"""
        for (L, sabit, eks) in ((w, d/2-kal/2, 0), (w, -d/2+kal/2, 0), (d, w/2-kal/2, 1), (d, -w/2+kal/2, 1)):
            n = max(2, int(round(L/(dis*2)))); a = L/n
            for i in range(n):
                q = -L/2+a*(i+.5); x, z = (q, sabit) if eks == 0 else (sabit, q)
                if tip == 'kutu': s.kutu(x, y, z, dis if eks == 0 else kal, boy, kal if eks == 0 else dis, c, k)
                else:
                    ww, dd = (dis*1.2, kal) if eks == 0 else (kal, dis*1.2)
                    s.kutu(x, y, z, ww, boy*.55, dd, c, k); s.kutu(x, y+boy*.55, z, ww*.55 if eks == 0 else ww, boy*.45, dd if eks == 0 else dd*.55, c, k)
    def mazgal_daire(s, r, y, c, n=10, k=KESME, boy=.42, kal=.25):
        for i in range(n):
            with s.yer(0, y, 0, 2*pi*i/n): s.kutu(0, 0, r-kal/2, 2*pi*r/n*.55, boy, kal, c, k)
    def merdiven(s, w, n, c, bas=.22, der=.32, k=KESME):
        """+z'ye inen merdiven, z=0 üst kenar"""
        for i in range(n): s.kutu(0, 0, der*(i+.5), w, bas*(n-i), der, c, k)
    def bayrak(s, x, y, z, h, w=1.1, bh=.7, c='#c9312b', a=0, direk='#6b4a2b', tip='dik', takim=1, cift=False):
        s.cubuk((x, y, z), (x, y+h, z), .05, direk, n=5); s.kure(x, y+h+.05, z, .1, '#e3b341', n=6, m=4)
        eski = s.takim, s.sal; s.takim = takim
        with s.yer(x, y+h-bh-.05, z, a):
            N = 5; s.sal = lambda px, py, pz: min(1, abs(px)/w)
            ys = lambda t: .06*sin(t*5)
            for i in range(N):
                a0, a1 = w*i/N, w*(i+1)/N
                if tip == 'ucgen': h0, h1 = bh/2*(1-i/N), bh/2*(1-(i+1)/N); q = [(a0+.04, bh/2-h0, ys(a0)), (a1+.04, bh/2-h1, ys(a1)), (a1+.04, bh/2+h1, ys(a1)), (a0+.04, bh/2+h0, ys(a0))]
                else: q = [(a0+.04, 0, ys(a0)), (a1+.04, 0, ys(a1)), (a1+.04, bh, ys(a1)), (a0+.04, bh, ys(a0))]
                s.cok(q, c, KUMAS); s.cok(q[::-1], koyu(c, .9), KUMAS)
        s.takim, s.sal = eski
    def flama(s, x, y, z, w, h, c='#c9312b', a=0, takim=1, dis=.06):
        """duvardan sarkan dikey bayrak"""
        e = s.takim; s.takim = takim
        with s.yer(x, y, z, a):
            s.cok([(-w/2, -h*.82, dis), (0, -h, dis), (w/2, -h*.82, dis), (w/2, 0, dis), (-w/2, 0, dis)], c, KUMAS)
            s.takim = 0; s.kutu(0, -.02, dis, w+.16, .1, .1, '#c99a3a')
        s.takim = e
    def agac(s, x, z, h=2.2, tur='yuvarlak', c='#5d8a35', y=0, a=0):
        with s.yer(x, y, z, a):
            e = s.sal; H = h; s.sal = lambda px, py, pz: max(0, py/H)*.35
            if tur == 'servi':
                s.silindir(0, 0, 0, .09, h*.18, '#5b4128', n=5); s.torna([(.05, h*.1), (.3, h*.24), (.36, h*.42), (.27, h*.7), (0, h)], 7, c, YAPRAK)
            elif tur == 'cam':
                s.silindir(0, 0, 0, .12, h*.3, '#5b4128', n=5)
                for i in range(3):
                    q = 1-i*.26; s.torna([(0, h*(.2+i*.24)), (h*.3*q, h*(.18+i*.24)), (h*.14*q, h*(.36+i*.24)), (0, h*(.52+i*.245))], 8, koyu(c, .9+i*.1), YAPRAK, yumusak=False)
            elif tur == 'hurma':
                on = (0, 0, 0)
                for i in range(4):
                    p = (.06*(i+1)**1.4, h*(i+1)/4, 0); s.cubuk(on, p, .13-.015*i, '#8a6a42', TAHTA, 6, .115-.015*i); on = p
                for i in range(8):
                    aa = 2*pi*i/8+.2; u = np.array([cos(aa), 0, sin(aa)]); v = np.array([-sin(aa), 0, cos(aa)])
                    o = np.array(on); q = [o, o+u*.55+(0, .28, 0), o+u*1.1+(0, .1, 0), o+u*1.45+(0, -.42, 0)]; g = [.05, .2, .17, .02]
                    for j in range(3):
                        r = [q[j]-v*g[j], q[j]+v*g[j], q[j+1]+v*g[j+1], q[j+1]-v*g[j+1]]
                        s.cok(r, koyu(c, 1.05 if i % 2 else .9), YAPRAK); s.cok(r[::-1], koyu(c, .7), YAPRAK)
            else:
                s.silindir(0, 0, 0, .13, h*.45, '#5e4329', n=6, r2=.09); q = h*.34
                for (dx, dy, dz, r) in ((0, .66, 0, 1.0), (.5, .52, .22, .7), (-.42, .54, .3, .72), (-.05, .55, -.5, .7), (.06, .9, .05, .68)):
                    s.kure(dx*q, h*dy, dz*q, r*q, koyu(c, .9+dy*.16), YAPRAK, n=8, m=5, basik=.88)
            s.sal = e
    def fici(s, x, z, y=0, o=1):
        with s.yer(x, y, z, 0, o):
            s.torna([(.2, 0), (.27, .2), (.27, .4), (.2, .6)], 8, '#8a5a30', TAHTA); s.cok([(.2*cos(-t), .6, .2*sin(-t)) for t in np.linspace(0, 2*pi, 8, False)], '#a87a48', TAHTA)
            for yy in (.13, .43): s.torna([(.262, yy), (.285, yy+.03), (.262, yy+.06)], 8, '#4b4b50')
    def sandik(s, x, z, w=.5, h=.45, d=.5, y=0, a=0, c='#a2743f'):
        with s.yer(x, y, z, a): s.kutu(0, 0, 0, w, h, d, c, TAHTA, pah=.04); s.kutu(0, h*.42, 0, w+.03, h*.12, d+.03, koyu(c, .65))
    def saman(s, x, z, o=1, y=0, a=0):
        with s.yer(x, y, z, a, o): s.kutu(0, 0, 0, .9, .5, .55, '#dcb659', SAZ, pah=.08); s.kutu(-.25, 0, 0, .05, .53, .58, '#8a6a30'); s.kutu(.25, 0, 0, .05, .53, .58, '#8a6a30')
    def cit(s, pts, c='#8a6238', h=.6, kapali=False):
        P = list(pts)+([pts[0]] if kapali else [])
        for (x0, z0), (x1, z1) in zip(P, P[1:]):
            L = math.hypot(x1-x0, z1-z0); n = max(1, int(round(L/1.0)))
            for i in range(n+1):
                t = i/n; s.kutu(x0+(x1-x0)*t, 0, z0+(z1-z0)*t, .12, h+.08, .12, c, TAHTA)
            for yy in (.45, .85): s.cubuk((x0, h*yy, z0), (x1, h*yy, z1), .04, koyu(c, 1.1), n=4)
    def zemin(s, w, d, c='#b9a98a', k=KALDIRIM, h=.12, pah=.25):
        s.kutu(0, 0, 0, w, h, d, c, k, pah=0) if pah <= 0 else s.prizma([(-w/2+pah, -d/2), (w/2-pah, -d/2), (w/2, -d/2+pah), (w/2, d/2-pah), (w/2-pah, d/2), (-w/2+pah, d/2), (-w/2, d/2-pah), (-w/2, -d/2+pah)], h, c, k)

# ---------- bitirme: üçgenle, böl, AO, yaz
def ucgenle(ag, L):
    tri = []
    for (P, c, k, N, uv, pr, tk, sal) in ag.p:
        n = len(P)
        if N is None:
            v = np.zeros(3)
            for i in range(n): a, b = P[i], P[(i+1) % n]; v += np.cross(a, b)
            ln = np.linalg.norm(v)
            if ln < 1e-10: continue
            N = np.tile(v/ln, (n, 1))
        if uv is None:
            an = np.abs(N.mean(0)); ax = int(np.argmax(an)); o = UVO[k]
            uv = np.stack([P[:, 2] if ax == 0 else P[:, 0], P[:, 1] if ax != 1 else P[:, 2]], 1)*o
        A = np.concatenate([P, N, uv, sal[:, None]], 1)
        if n == 4: ix = [(0, 1, 2), (0, 2, 3)]
        else: ix = [(0, i, i+1) for i in range(1, n-1)]
        for t in ix:
            q = A[list(t)]
            if np.linalg.norm(np.cross(q[1, :3]-q[0, :3], q[2, :3]-q[0, :3])) < 1e-9: continue
            tri.append((q, c, k, pr, tk))
    out = []
    st = tri
    for _ in range(7):
        nx = []
        for (q, c, k, pr, tk) in st:
            e = [np.linalg.norm(q[(i+1) % 3, :3]-q[i, :3]) > L for i in range(3)]; s = sum(e)
            if s == 0: out.append((q, c, k, pr, tk)); continue
            m = [(q[i]+q[(i+1) % 3])/2 for i in range(3)]
            for r in m: r[3:6] /= np.linalg.norm(r[3:6])+1e-9
            if s == 3: ys = [(q[0], m[0], m[2]), (m[0], q[1], m[1]), (m[2], m[1], q[2]), (m[0], m[1], m[2])]
            elif s == 1:
                i = e.index(True); a, b, d = q[i], q[(i+1) % 3], q[(i+2) % 3]; ys = [(a, m[i], d), (m[i], b, d)]
            else:
                i = e.index(False); a, b, d = q[i], q[(i+1) % 3], q[(i+2) % 3]; mb, md = m[(i+1) % 3], m[(i+2) % 3]
                ys = [(a, b, mb), (a, mb, md), (md, mb, d)]
            nx += [(np.array(y), c, k, pr, tk) for y in ys]
        st = nx
        if not st: break
    out += st
    return out

_yon = None
def ao_hesap(P, N, tris, uz=3.2, zemin=True, ornek=56):
    from embreex import rtcore_scene as rs
    from embreex.mesh_construction import TriangleMesh
    global _yon
    if _yon is None:
        i = np.arange(ornek)+.5; ph = i*pi*(1+5**.5); r = np.sqrt(i/ornek); _yon = np.stack([r*np.cos(ph), r*np.sin(ph), np.sqrt(1-r*r)], 1)
    T3 = np.asarray(tris, np.float32)
    if zemin:
        g = np.array([[[-60, -.01, -60], [60, -.01, 60], [60, -.01, -60]], [[-60, -.01, -60], [-60, -.01, 60], [60, -.01, 60]]], np.float32); T3 = np.concatenate([T3, g])
    sc = rs.EmbreeScene(); TriangleMesh(sc, T3)
    up = np.where(np.abs(N[:, 1:2]) < .9, [[0, 1, 0.]], [[1, 0, 0.]]); t = np.cross(up, N); t /= np.linalg.norm(t, axis=1, keepdims=True); b = np.cross(N, t)
    n = len(P); D = (_yon[None, :, 0:1]*t[:, None]+_yon[None, :, 1:2]*b[:, None]+_yon[None, :, 2:3]*N[:, None]).reshape(-1, 3).astype(np.float32)
    O = np.repeat(P+N*.02, ornek, 0).astype(np.float32)
    hit = sc.run(O, D, query='DISTANCE')
    d = np.minimum(hit, uz).reshape(n, ornek)/uz
    return (d**.7).mean(1)

def bitir(ag, L=1.3, ao=True, uz=3.2, zemin=True):
    tr = ucgenle(ag, L); n = len(tr)
    Q = np.concatenate([t[0] for t in tr]); C = np.repeat(np.array([t[1] for t in tr]), 3, 0)
    M = np.repeat(np.array([[t[2], t[3], t[4]] for t in tr]), 3, 0)
    key = np.concatenate([np.round(Q[:, :3], 3), np.round(Q[:, 3:6], 2), np.round(Q[:, 6:8], 3), np.round(C, 3), M], 1)
    _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    q, c, m = Q[ix], C[ix], M[ix]
    a = ao_hesap(q[:, :3], q[:, 3:6], Q[:, :3].reshape(-1, 3, 3), uz, zemin) if ao else np.ones(len(q))
    F = inv.reshape(-1, 3); F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    return dict(p=q[:, :3], n=q[:, 3:6], uv=q[:, 6:8], c=c, ao=a, k=m[:, 0], pr=m[:, 1], tk=m[:, 2], s=q[:, 8], f=F)

def yaz(yol, modeller, ek=None):
    """tek dosya: [u32 json boyu][json][ikili]"""
    bas = {}; buf = bytearray()
    for ad, m in modeller.items():
        n = len(m['p']); mn, mx = m['p'].min(0), m['p'].max(0); ol = np.maximum(mx-mn, 1e-4)
        assert n < 65536, (ad, n)
        rec = np.zeros(n, dtype=[('p', '<u2', 3), ('n', 'i1', 3), ('s', 'u1'), ('c', 'u1', 4), ('uv', '<i2', 2), ('m', 'u1', 4)])
        rec['p'] = np.round((m['p']-mn)/ol*65535); rec['n'] = np.clip(np.round(m['n']*127), -127, 127); rec['s'] = np.clip(m['s']*255, 0, 255)
        rec['c'][:, :3] = np.round(np.clip(m['c'], 0, 1)*255); rec['c'][:, 3] = np.round(np.clip(m['ao'], 0, 1)*255)
        rec['uv'] = np.clip(np.round(m['uv']*512), -32767, 32767); rec['m'][:, 0] = m['k']; rec['m'][:, 1] = m['pr']; rec['m'][:, 2] = m['tk']
        o = len(buf); buf += rec.tobytes(); fo = len(buf); buf += m['f'].astype('<u2').tobytes()
        while len(buf) % 4: buf += b'\0'
        bas[ad] = dict(o=o, n=n, fo=fo, fn=int(m['f'].size), mn=[round(float(x), 4) for x in mn], ol=[round(float(x), 4) for x in ol], **((ek or {}).get(ad, {})))
    j = json.dumps(bas, separators=(',', ':')).encode()
    while len(j) % 4: j += b' '
    with open(yol, 'wb') as f: f.write(struct.pack('<I', len(j))); f.write(j); f.write(buf)
    return len(j)+len(buf)
