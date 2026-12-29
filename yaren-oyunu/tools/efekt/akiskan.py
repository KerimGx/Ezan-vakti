#!/usr/bin/env python3
"""Savaş efektlerinin kare kare görüntüleri: iki boyutlu akışkan hesabıyla alev, patlama, duman, sis; damla atışıyla su.
Kullanım: akiskan.py <alev|patlama|duman|sis|su|hepsi>   → .cache/efekt/<ad>.npy (16 kare, 256×256, 2 kanal: örtü, ısı)"""
import sys, os
import numpy as np

N = 256
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../.cache/efekt')
Y, X = np.meshgrid(np.arange(N), np.arange(N), indexing='ij')
KX = np.fft.rfftfreq(N)[None, :] * 2 * np.pi
KY = np.fft.fftfreq(N)[:, None] * 2 * np.pi
K2 = KX**2 + KY**2
K2[0, 0] = 1


def oku(f, y, x):
    """çift doğrusal okuma; kenarın dışı boştur"""
    y = np.clip(y, 0, N - 1.001)
    x = np.clip(x, 0, N - 1.001)
    i, j = y.astype(np.int32), x.astype(np.int32)
    a, b = (y - i).astype(np.float32), (x - j).astype(np.float32)
    k = i * N + j
    f = f.ravel()
    return (f[k] * (1 - a) + f[k + N] * a) * (1 - b) + (f[k + 1] * (1 - a) + f[k + N + 1] * a) * b


def tasi(f, u, v, dt):
    """ileri geri düzeltmeli taşıma: ince ayrıntı erimez"""
    a = oku(f, Y - v * dt, X - u * dt)
    b = oku(a, Y + v * dt, X + u * dt)
    c = a + (f - b) * 0.5
    y0, x0 = np.clip((Y - v * dt).astype(int), 0, N - 2), np.clip((X - u * dt).astype(int), 0, N - 2)
    k = [f[y0, x0], f[y0 + 1, x0], f[y0, x0 + 1], f[y0 + 1, x0 + 1]]
    return np.clip(c, np.minimum.reduce(k), np.maximum.reduce(k))


def bastir(u, v, kay=0):
    """sıkışmaz hâle getirir; kay: genleşme"""
    U, V = np.fft.rfft2(u), np.fft.rfft2(v)
    d = 1j * KX * U + 1j * KY * V
    if not np.isscalar(kay):
        d = d - np.fft.rfft2(kay)
    p = -d / K2
    p[0, 0] = 0
    return np.fft.irfft2(U - 1j * KX * p, s=(N, N)), np.fft.irfft2(V - 1j * KY * p, s=(N, N))


def girdap(u, v, g, dt):
    """küçük girdapları canlı tutar"""
    w = np.gradient(v, axis=1) - np.gradient(u, axis=0)
    a = np.abs(w)
    ny, nx = np.gradient(a)
    m = np.sqrt(nx * nx + ny * ny) + 1e-5
    return u + g * dt * (ny / m) * w, v - g * dt * (nx / m) * w


def bulanik(f, s):
    return np.fft.irfft2(np.fft.rfft2(f) * np.exp(-K2 * s * s / 2), s=f.shape)


def gurultu(rs, s, t=1):
    f = bulanik(rs.standard_normal((N, N)), s)
    return f / f.std() * t


def yum(a, b, x):
    k = np.clip((x - a) / (b - a), 0, 1)
    return k * k * (3 - 2 * k)


def fbm(rs, s0, n=4, dik=1.0):
    """üst üste gürültü; yukarı aşağı sarar"""
    F = np.zeros((N, N))
    for i in range(n):
        s = s0 / 2**i
        q = np.fft.irfft2(np.fft.rfft2(rs.standard_normal((N, N))) * np.exp(-(KX**2 + (KY * dik) ** 2) * s * s / 2), s=(N, N))
        F += q / q.std() * 0.55**i
    return F / F.std()


def kay(F, dy, dx=0):
    """sarmalı gürültüyü kaydırır (y yukarı)"""
    y, x = (Y - dy) % N, (X - dx) % N
    i, j = y.astype(int), x.astype(int)
    a, b = y - i, x - j
    i2, j2 = (i + 1) % N, (j + 1) % N
    return (F[i, j] * (1 - a) + F[i2, j] * a) * (1 - b) + (F[i, j2] * (1 - a) + F[i2, j2] * a) * b


def alev():
    """dil dil yanan alev: damla biçimi, yukarı akan gürültüyle bükülür ve uçları kopar"""
    rs = np.random.default_rng(8)
    n1, n2, bx = fbm(rs, 20, 3, 1.7), fbm(rs, 9, 3, 1.9), fbm(rs, 30, 2)
    L = []
    for i in range(16):
        k = i / 15
        boy = 0.5 + 0.5 * yum(0, 0.3, k)  # büyür
        sal = kay(bx, i * 11) * (Y / N) * 26
        x = (X - 128 + sal) / 128
        y = (Y - 18) / (222 * boy)
        en = 0.52 * boy * np.clip(1 - y, 0, 1) ** 0.72 * np.clip(y * 7 + 0.35, 0, 1) ** 0.5
        ic = 1 - np.abs(x) / np.maximum(en, 1e-3)
        g = kay(n1, i * 17) * 0.55 + kay(n2, i * 27, i * 2) * 0.32
        kop = 0.10 + 0.55 * np.clip(y, 0, 1) + 1.25 * yum(0.45, 1, k)
        f = ic * 1.15 + g * (0.35 + 0.75 * np.clip(y, 0, 1)) - kop + 0.42
        f = np.where((y < -0.06) | (y > 1.02) | (en < 0.012), -1, f)
        L.append((yum(0.02, 0.22, f), yum(0.12, 1.02, f * 1.25 - 0.35 * np.clip(y, 0, 1) - 0.25 * k)))
    return L


def topaklar(rs, n, r0):
    """üst üste binen topların yeri ve boyu"""
    a = rs.uniform(0, 2 * np.pi, n)
    d = np.sqrt(rs.uniform(0, 1, n))
    return np.cos(a) * d, np.sin(a) * d, rs.uniform(0.6, 1.25, n) * r0 * (1.15 - 0.5 * d), rs.uniform(-0.35, 0.65, n) * (1 - d * 0.5)


def bulut(px, py, pz, r, kab, g, yum_=1.1):
    """topların yükseklik alanı: örtü payı, yükseklik ve ışık"""
    H = np.full((N, N), -9.0)
    for x, y, z, q in zip(px, py, pz, r):
        d2 = (X - x) ** 2 + (Y - y) ** 2
        H = np.maximum(H, np.where(d2 < q * q, z + np.sqrt(np.maximum(q * q - d2, 0)), -9))
    var = H > -8
    H2 = bulanik(np.where(var, H, 0) + g * kab, yum_)
    gy, gx = np.gradient(H2)
    nz = 1 / np.sqrt(1 + gx * gx + gy * gy)
    isk = np.clip(0.38 * nz + (-gx * -0.42 + -gy * 0.78) * nz * 0.75 + 0.12, 0, 1)
    ort = bulanik(var.astype(float), 1.6)
    return ort, H2, isk


def patlama():
    """pofuduk ateş topu: hızla açılır, dışı soğuyup isle kaplanır, delik delik erir"""
    rs = np.random.default_rng(12)
    X0, Y0, R0, Z0 = topaklar(rs, 46, 27)
    g, e = fbm(rs, 9, 4), np.clip(fbm(rs, 11, 5), -1.7, 1.7)
    L = []
    for i in range(16):
        k = i / 15
        a = 1 - (1 - k) ** 3.2
        ac = 16 + 62 * a
        r = R0 * (0.62 + 0.62 * a) * (1 - 0.18 * k)
        o, H, isk = bulut(128 + X0 * ac, 116 + Y0 * ac + 14 * k, Z0 * ac, r, 3.4, g)
        eri = yum(-0.15, 0.25, e * 0.42 + 1.0 - 1.95 * yum(0.4, 1.05, k) + (H - 20) * 0.004)
        isi = np.clip(1.5 - 2.3 * k + g * 0.3 * (0.4 + k) + (isk - 0.45) * 0.75 - 0.35 * yum(0.2, 0.6, k), 0, 1)
        L.append((yum(0.35, 0.75, o) * eri, isi))
    return L


def duman():
    """topak topak ışık alan duman"""
    rs = np.random.default_rng(31)
    X0, Y0, R0, Z0 = topaklar(rs, 30, 26)
    g, e = fbm(rs, 10, 4), fbm(rs, 15, 4)
    L = []
    for i in range(16):
        k = i / 15
        a = 1 - (1 - k) ** 2
        ac = 26 + 42 * a
        r = R0 * (0.85 + 0.55 * a)
        o, H, isk = bulut(128 + X0 * ac, 118 + Y0 * ac * 0.86 + 12 * k, Z0 * ac * 0.7, r, 1.5, kay(g, i * 1.5), 3.6)
        eri = yum(-0.7, 0.7, kay(e, i * 2) * 0.55 + 0.95 - 1.9 * yum(0.1, 1.05, k) + (H - 18) * 0.014)
        L.append((yum(0.2, 1, bulanik(o, 5)) * eri, np.clip(0.2 + isk * 0.95, 0, 1)))
    return L


def sis():
    rs = np.random.default_rng(41)
    u = np.zeros((N, N))
    v = u.copy()
    D = u.copy()
    L, dt = [], 0.5
    adim = 16 * 10
    for i in range(adim):
        k = i / adim
        if k < 0.45:
            for q, f in ((-1, 0.0), (1, 1.9)):
                cx = 128 + q * (26 + 14 * np.sin(i * 0.08 + f)) * (1 - k)
                b = np.exp(-(((X - cx) / 11) ** 2 + ((Y - 40) / 13) ** 2))
                D = np.maximum(D, b)
                v += b * 1.35 * dt
                u += b * -q * 0.5 * np.sin(i * 0.11 + f) * dt
        v += D * 0.24 * dt
        u, v = girdap(u, v, 0.55, dt)
        u, v = bastir(u * 0.994, v * 0.994)
        D = tasi(D, u, v, dt)
        u, v = tasi(u, u, v, dt), tasi(v, u, v, dt)
        D = np.maximum(D - (0.0016 + 0.0075 * k * k) * dt, 0)
        if i % 10 == 9:
            q = yum(0.02, 0.8, D)
            L.append((q, q))
    return L


def su():
    """taç gibi açılan sıçrama: damlalar atılır, üst üste binen damlalar tek örtüye kaynar"""
    rs = np.random.default_rng(3)
    n = 900
    a = rs.uniform(0, 2 * np.pi, n)
    diz = np.sin(a * 7 + 0.6) * 0.5 + 0.5
    h = rs.uniform(0.25, 1, n) ** 0.7 * (0.55 + 0.6 * diz)
    x = 128 + np.cos(a) * 15
    dy = np.sin(a)
    y = np.full(n, 52.0) + dy * 5
    vx = np.cos(a) * (0.7 + 4.6 * h**1.6) + rs.normal(0, 0.25, n)
    vy = 11.6 * h + rs.normal(0, 0.35, n)
    r = rs.uniform(2.2, 5.6, n) * (1.25 - 0.5 * h)
    L = []
    for i in range(16):
        for _ in range(4):
            x += vx * 0.5
            y += vy * 0.5
            vy -= 0.36
            vx *= 0.992
        F = np.zeros((N, N))
        for q in range(n):
            R = r[q] * (1.25 - i * 0.045) * (1 if y[q] > 34 else 0)
            if R <= 0.4:
                continue
            uz = 1 + min(1.6, abs(vy[q]) * 0.12)
            W = int(R * 3 * uz) + 2
            cx, cy = int(x[q]), int(y[q])
            x0, x1, y0, y1 = max(0, cx - W), min(N, cx + W), max(0, cy - W), min(N, cy + W)
            if x1 <= x0 or y1 <= y0:
                continue
            xs, ys = X[y0:y1, x0:x1] - x[q], Y[y0:y1, x0:x1] - y[q]
            F[y0:y1, x0:x1] += np.exp(-((xs / R) ** 2 + (ys / (R * uz)) ** 2))
        # dipteki çanak
        c = 1 - i / 15
        if c > 0:
            F += 1.1 * c * np.exp(-(((X - 128) / (20 + i * 3.4)) ** 2 + ((Y - 46) / (7 + i * 0.6)) ** 2) ** 2)
        ort = yum(0.3, 0.62, F)
        g = np.minimum(F, 1.6)
        gy, gx = np.gradient(bulanik(g, 1.2))
        ic = np.clip(0.42 + 2.6 * (-gx * 0.5 + -gy * 0.75), 0, 1)
        kenar = yum(0.95, 0.4, F)
        L.append((ort * (1 - 0.6 * yum(11, 16, i)), np.clip(ic + kenar * 0.45, 0, 1) * ort))
    return L


if __name__ == '__main__':
    os.makedirs(KOK, exist_ok=True)
    ad = sys.argv[1]
    for a in ['alev', 'patlama', 'duman', 'sis', 'su'] if ad == 'hepsi' else [ad]:
        F = np.stack([np.stack(q, -1) for q in globals()[a]()]).astype(np.float32)[:, ::-1]
        np.save(os.path.join(KOK, a + '.npy'), F)
        print(a, F.shape, round(float(F[..., 0].mean()), 3))
