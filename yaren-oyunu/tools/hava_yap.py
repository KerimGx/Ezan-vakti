#!/usr/bin/env python3
"""Gerçek halk oyunu kayıtlarından oyun için kesintisiz, vuruşa oturan döngüler hazırlar.
   python3 tools/hava_yap.py KAYIT_KLASÖRÜ [ad ...]     (gerekli: ffmpeg, rubberband, numpy)
Seçilen bölümler tools/havalar.json, kayıtların adresleri ve izinleri src/data/havalar.js içindedir; çıktı assets/ses/y_*.ogg ve ses.json olur.
Adımlar: vuruşları izle → ölçü başını bul → ezginin kendini yinelediği iki yeri döngü ucu yap → tempoyu sabitle → uçları birbirine erit."""
import fcntl, json, os, subprocess, sys, tempfile
import numpy as np
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SES = os.path.join(KOK, 'assets', 'ses'); SR = 44100; AR = 22050; HOP = 110; FPS = AR / HOP

def yukle(p, sr, ch, bas, sure):
    # baştan çöz, sonra kes: mp3 içinde -ss ile atlamak 0,1 sn'ye varan kaymalar yapıyor
    c = ['ffmpeg', '-v', 'error', '-i', p, '-t', str(bas + sure), '-vn', '-ac', str(ch), '-ar', str(sr), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(c, capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).T[:, int(round(bas * sr)):]
def stft(y, n, h):
    w = np.hanning(n).astype(np.float32); k = 1 + (len(y) - n) // h; i = np.arange(n)[None] + h * np.arange(k)[:, None]
    return np.concatenate([np.abs(np.fft.rfft(y[i[a:a + 3000]] * w, axis=1)).astype(np.float32) for a in range(0, k, 3000)])
def vurgu(y, lo, hi):
    """seslerin başladığı anları gösteren eğri (saniyede ~200 kare)"""
    S = np.log1p(40 * stft(y, 1024, HOP) / (np.abs(y).max() + 1e-9)); f = np.fft.rfftfreq(1024, 1 / AR); S = S[:, (f >= lo) & (f <= hi)]
    d = np.zeros_like(S); d[2:] = np.maximum(0, S[2:] - S[:-2]); o = d.mean(1); o = np.maximum(0, o - np.convolve(o, np.ones(201) / 201, 'same') * .9); return o / (o.std() + 1e-9)
def izle(o, p0, sik, es=.12):
    """eşit aralığa yakın en güçlü vuruş dizisi (dinamik programlama)"""
    P = p0 * FPS; n = len(o); D = o.copy(); B = -np.ones(n, int); a = int(P * (1 - es)); b = int(np.ceil(P * (1 + es))) + 1; g = np.arange(a, b); c = -sik * np.log(g / P) ** 2
    for i in range(b, n): s = D[i - g] + c; j = int(np.argmax(s)); D[i] = o[i] + s[j]; B[i] = i - g[j]
    i = int(np.argmax(D[-b:]) + n - b); R = [i]
    while B[i] >= 0: i = B[i]; R.append(i)
    return np.array(R[::-1])
def duzle(T, w):
    """ölçüm titremesini at, çalanın gerçek hız değişimini bırak: kayan pencerede doğru uydurma"""
    n = len(T); i = np.arange(n); R = np.empty(n)
    for k in range(n):
        a = max(0, k - w); b = min(n, k + w + 1); x = i[a:b] - k; y = T[a:b]; q = np.polyfit(x, y, 1); r = np.abs(y - np.polyval(q, x)); s = r <= np.median(r) * 2.5 + 1e-4; R[k] = np.polyfit(x[s], y[s], 1)[1]
    return R
def olcu_izle(o, p0, M):
    """sık notalı kemençe için: vuruş vuruş değil ölçü ölçü izle; her ölçüyü ortalama ölçü kalıbına oturt, sonra M eşit parçaya böl"""
    B = izle(o, p0, 900, .05).astype(float); Q = np.arange(M * 12) / (M * 12); x = np.arange(len(o)); al = lambda b, q, s=0.: np.interp(b + s + Q * q, x, o)
    for tur in range(8):
        d = np.append(np.diff(B), np.median(np.diff(B))); S = np.array([al(b, q) for b, q in zip(B, d)]); K = S[(B > 0) & (B + d < len(o))].mean(0); K = K - K.mean(); w = np.arange(-14, 14.5, .5)
        kay = np.array([w[int(np.argmax([(al(b, q, a) * K).sum() / 40 - .004 * a * a for a in w]))] for b, q in zip(B, d)]); B = duzle(B + kay, 4)
    d = np.append(np.diff(B), np.median(np.diff(B[-6:])))
    return (B[:, None] + d[:, None] * np.arange(M) / M).ravel()
def renk(y):
    """her an duyulan perdeler (12 yarım ses)"""
    S = stft(y, 4096, 1102) ** .5; f = np.fft.rfftfreq(4096, 1 / AR); k = (f > 150) & (f < 4000); c = np.round(12 * np.log2(f[k] / 440)).astype(int) % 12
    C = np.stack([S[:, k][:, c == i].sum(1) for i in range(12)], 1); return C / (np.linalg.norm(C, axis=1, keepdims=True) + 1e-9)
def hazirla(ad, k, kl, tmp):
    p = os.path.join(kl, k['dosya']); b, e = k['aralik']; y = yukle(p, AR, 1, b, e - b)[0]; M = k['ol']; o = vurgu(y, *k.get('bant', (30, 10000))); lo = vurgu(y, 40, 230)
    R = olcu_izle(o, k['p'] * k['kalip'], k['kalip']) if 'kalip' in k else izle(o, k['p'], k.get('sik', 60)); T = R / FPS + 512 / AR; T = T if 'kalip' in k else duzle(T, k.get('pencere', 10)); d = np.diff(T)
    pen = lambda q, z: np.array([q[max(0, i - z):i + z + 1].max() for i in np.clip(((T - 512 / AR) * FPS).round().astype(int), 0, len(q) - 1)]); E = pen(o, 3); L = pen(lo, 3)
    C = renk(y); X = C[np.clip(((np.append(T[:-1] + d / 2, T[-1]) - 2048 / AR) * AR / 1102).round().astype(int), 0, len(C) - 1)]; X = X - X.mean(0); dX = np.append(0, np.linalg.norm(np.diff(X, axis=0), axis=1))
    # ölçü başı: davulun ağır vurduğu ve ezginin perde değiştirdiği yer
    v = k.get('vurus', 1); z = lambda q: (q - q.mean()) / (q.std() + 1e-9); G = z(L) * k.get('wbas', 1) + z(dX) * k.get('wezgi', .8) + z(E) * .5; puan = np.array([G[i::M].mean() for i in range(M)]); faz = k.get('faz', int(np.argmax(puan)))
    # döngü: ölçü başından ölçü başına, ezginin aynı yere döndüğü en benzer çift
    a, c = k['boy']; w = k.get('bak', max(2 * M, 28)); U0 = k.get('kat', M); en = (-9,); N = len(T)
    for s in range(faz, N, M):
        for t in range(s + U0, N - w, U0):
            if not a <= T[t] - T[s] <= c: continue
            U, W = X[s:s + w], X[t:t + w]; q = (U * W).sum() / np.sqrt((U ** 2).sum() * (W ** 2).sum()); u, x = E[s:s + w], E[t:t + w]; q += .4 * np.corrcoef(u, x)[0, 1] + .004 * (T[t] - T[s]) - .05 * abs(np.log((E[s:s + M].mean() + .1) / (E[t:t + M].mean() + .1)))
            if q > en[0]: en = (q, s, t)
    q, s, t = en; adet = t - s; P = k.get('hedef') or float((T[t] - T[s]) / adet)
    # tempoyu sabitle: her vuruş eşit aralığa gelir (fark %1-3, kulak ayırt etmez)
    once, son = .35, min(1.2, T[-1] - T[t]); a0 = max(0, T[s] - once); Y = yukle(p, SR, 2, b + a0, T[t] + son - a0 + .3); g = os.path.join(tmp, ad); sf = lambda n, x: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', n], input=x.T.astype(np.float32).tobytes(), check=True)
    sf(g + '_a.wav', Y); J = np.arange(s, min(N, t + 1 + int(son / P))); src = (T[J] - a0) * SR; dst = src[0] + (J - s) * P * SR; n0 = Y.shape[1]; n1 = int(dst[-1] + (n0 - src[-1]))
    with open(g + '.map', 'w') as f: f.write('0 0\n' + ''.join(f'{int(u)} {int(x)}\n' for u, x in zip(src, dst)) + f'{n0} {n1}\n')
    subprocess.run(['rubberband', '-q', '-3', '-M', g + '.map', '-D', f'{n1 / SR:.6f}', g + '_a.wav', g + '_b.wav'], check=True, capture_output=True); Z = yukle(g + '_b.wav', SR, 2, 0, 999)
    b0 = int(dst[0]); n = int(round(adet * P * SR)); kay = int(.012 * SR); b0 -= kay; D = Z[:, b0:b0 + n].copy(); xf = min(int(k.get('erit', .25) * SR), Z.shape[1] - b0 - n); u = np.linspace(0, 1, xf); D[:, :xf] = D[:, :xf] * np.sin(u * np.pi / 2) + Z[:, b0 + n:b0 + n + xf] * np.cos(u * np.pi / 2)
    D = np.roll(D, -kay, axis=1)  # ilk vuruş tam 0. saniyede
    return D, dict(ad=ad, tatum=P, adet=adet, faz=faz, benzer=round(float(q), 3), kaynak=[round(b + T[s], 2), round(b + T[t], 2)], sure=n / SR, puan=[round(float(x), 2) for x in puan], hiz=[round(float(np.median(d[s:s + adet // 4])), 4), round(float(np.median(d[t - adet // 4:t])), 4)])
def sirala(ad, k, kl):
    """kısa ama temposu sabit kayıt (mehter): esnetme yok. Ölçü başları izgara = [ilk ölçü başı, vuruş] ile belli; sira = çalınacak ölçüler.
    Ezgi her 4 ölçüde yinelendiği için 5. ölçünün yerine 1., 7.nin yerine 3. konabiliyor; ek yerleri ölçü başında birbirine erir"""
    f, P = k['izgara']; o = k['ol'] * P; q = k['sira']; Y = yukle(os.path.join(kl, k['dosya']), SR, 2, 0, 999); n = int(round(len(q) * o * SR)); D = np.zeros((2, n)); kay = int(.015 * SR); xf = int(k.get('erit', .12) * SR)
    # uzaklaşıp yaklaşan kameranın düzey farkını yavaşça eşitle
    h = np.hanning(161); e = np.array([(Y[:, i:i + 441] ** 2).mean() for i in range(0, Y.shape[1], 441)]); m = np.interp(np.arange(Y.shape[1]) / 441, np.arange(len(e)), np.sqrt(np.convolve(np.pad(e, 80, 'edge'), h / h.sum(), 'valid')))
    Y = Y * np.clip(np.median(m) / m, .5, 2); i = 0
    while i < len(q):
        j = i + 1
        while j < len(q) and q[j] == q[j - 1] + 1: j += 1
        a = int(round((f + q[i] * o) * SR)) - kay - xf; u = int(round((j - i) * o * SR)) + xf; x = Y[:, a:a + u].copy(); w = np.linspace(0, np.pi / 2, xf); x[:, :xf] *= np.sin(w); x[:, -xf:] *= np.cos(w)
        np.add.at(D, (slice(None), (np.arange(u) + int(round(i * o * SR)) - kay - xf) % n), x); i = j
    return D, dict(ad=ad, tatum=P, adet=len(q) * k['ol'], sira=q, sure=n / SR)
def katman(D, r, k, kl, tmp):
    """kudümün üstüne ney cümleleri: her cümle bir ölçü başında başlar, uzun sesi sonraki ölçü başına düşer; ikisine de tekke avlusu yankısı"""
    q = k['katman']; o = k['ol'] * r['tatum']; D = np.tile(D, q['tekrar']) * q['alt'] / np.sqrt((D ** 2).mean()); n = D.shape[1]; N = np.zeros_like(D); g = os.path.join(tmp, 'k')
    for j, (a, uzun, b, olc) in enumerate(q['cumle']):
        x = yukle(os.path.join(kl, q['dosya']), SR, 1, a - .08, b - a + .08)[0].copy(); f = int(.03 * SR); x[:f] *= np.linspace(0, 1, f); x[-f * 4:] *= np.linspace(1, 0, f * 4); or_ = o / (uzun - a)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'highpass=f=260,lowpass=f=7000,afftdn=nr=10:nf=-45', '-c:a', 'pcm_f32le', g + '1.wav'], input=x.astype(np.float32).tobytes(), check=True)
        subprocess.run(['rubberband', '-q', '-3', '-t', str(or_), g + '1.wav', g + '2.wav'], check=True, capture_output=True); z = yukle(g + '2.wav', SR, 1, 0, 99)[0]; i = int((olc * o - .08 * or_) * SR); np.add.at(N, (slice(None), (np.arange(len(z)) + i) % n), np.stack([z * .92, z]))
    N *= q['ust'] / np.sqrt((N[np.abs(N) > .01] ** 2).mean()); R = np.random.default_rng(7); t = np.arange(int(2.2 * SR)) / SR; M = D * .8 + N
    for c in (0, 1):
        h = np.zeros(n); y = R.standard_normal(len(t)) * np.exp(-3.4 * t) * np.minimum(1, t / .02); h[:len(t)] = np.convolve(y, np.ones(9) / 9, 'same'); h /= np.sqrt((h ** 2).sum()); M[c] += np.fft.irfft(np.fft.rfft((N[c] + D[c] * .4)) * np.fft.rfft(h), n) * q['yanki']
    r['sure'] = n / SR; return M
def suz(D, k, tmp):
    """temizlik: dip gürültüsü, ince hışırtı, düzey. Döngü bozulmasın diye üç tur işlenip ortadaki alınır"""
    if k.get('orta'): m = D.mean(0); D = np.stack([m, m])  # eski plak: iki kanaldaki çizik farkını at
    n = D.shape[1]; f = k.get('suz', []) + ['alimiter=limit=0.89:level=false']; c = ['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', ','.join(f), '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-']
    r = np.frombuffer(subprocess.run(c, input=np.tile(D, 3).T.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).T
    # süzgecin gecikmesini ölç ve geri al: vuruş yerinden oynamasın
    a = D[0]; b = r[0, n:2 * n]; x = np.fft.irfft(np.fft.rfft(b) * np.conj(np.fft.rfft(a)), n); g = int(np.argmax(x[:8000])); g = 0 if g < 3 or x[g] < x[0] * 1.02 else g
    if g: print('   süzgeç gecikmesi', round(g / SR * 1000, 1), 'ms', file=sys.stderr)
    return r[:, n + g:2 * n + g].copy() if r.shape[1] >= 2 * n + g else np.roll(r[:, n:2 * n], -g, axis=1)
def duzey(D, hedef):
    g = hedef / np.sqrt((D ** 2).mean()); D = D * g; return np.where(np.abs(D) > .6, np.sign(D) * (.6 + .36 * np.tanh((np.abs(D) - .6) / .36)), D)
def kaydet(ad, D, q):
    os.makedirs(SES, exist_ok=True); p = os.path.join(SES, ad + '.ogg'); d = (np.clip(D, -1, 1) * 32767).astype(np.int16).T; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-map_metadata', '-1', '-c:a', 'libvorbis', '-q:a', str(q), p], input=d.tobytes(), check=True); return D.shape[1] / SR
def listele(J, ad, s):
    with open(J, 'r+') as f: fcntl.flock(f, fcntl.LOCK_EX); man = json.load(f); man['mus'][ad] = {'d': round(s, 3)}; f.seek(0); f.truncate(); json.dump(man, f, separators=(',', ':'))
if __name__ == '__main__':
    kl = sys.argv[1]; K = json.load(open(os.path.join(KOK, 'tools', 'havalar.json'))); J = os.path.join(SES, 'ses.json')
    with tempfile.TemporaryDirectory() as tmp:
        for ad in sys.argv[2:] or list(K):
            k = K[ad]; D, r = sirala(ad, k, kl) if 'sira' in k else hazirla(ad, k, kl, tmp); D = katman(D, r, k, kl, tmp) if 'katman' in k else D; D = duzey(suz(D, k, tmp), k.get('duzey', .12)); s = kaydet(ad, D, k.get('kalite', 1.5)); print(json.dumps(r, ensure_ascii=False), '%.3f sn %d KB' % (s, os.path.getsize(os.path.join(SES, ad + '.ogg')) // 1024), flush=True); listele(J, ad, s)
