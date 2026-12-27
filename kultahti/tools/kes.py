"""PixelLab sayfalarını (art/sayfa) tek tek nesnelere böler ve eksik eşyaları onlardan türetir: art/nesne, art/esya"""
import pathlib
import numpy as np
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent / 'art'; N, E = R / 'nesne', R / 'esya'
for d in (N, E): d.mkdir(exist_ok=True)
KUTU = {
 'sayfa-mezar': (N, {'lahit': (23, 9, 67, 81), 'kup': (103, 16, 153, 74), 'mesale': (198, 10, 226, 81), 'sandik': (13, 97, 79, 159), 'sandikAcik': (94, 95, 161, 162), 'sunak': (186, 94, 238, 163), '_merdiven': (9, 177, 79, 247), 'kemik': (92, 190, 163, 241), 'kaya': (178, 184, 246, 241)}),
 'sayfa-kamp': (N, {'mezartasi': (18, 9, 70, 78), 'agac': (96, 6, 162, 77), 'ates': (187, 12, 237, 75), 'cadir': (3, 93, 86, 164), 'tuccar': (103, 93, 159, 165), 'demirci': (183, 92, 245, 166), 'gecit': (20, 178, 67, 247), 'kapi': (89, 180, 167, 244), 'depo': (180, 183, 245, 243)}),
 'sayfa-esya': (E, {'baltacik': (13, 16, 64, 62), 'savasBaltasi': (72, 16, 124, 63), 'ciftAgizli': (132, 11, 183, 63), 'cellat': (192, 11, 244, 63), 'gurz': (14, 72, 61, 123), 'deriZirh': (18, 133, 58, 183), 'orguZirh': (70, 135, 126, 181), 'deriBaslik': (75, 76, 118, 122), 'levhaZirh': (130, 133, 186, 183), 'kemikTac': (194, 73, 241, 123), 'deriEldiven': (195, 137, 240, 175), 'demirEldiven': (13, 195, 63, 242), 'kusak': (72, 201, 124, 233), 'cizme': (135, 194, 181, 243), 'yuzuk': (197, 196, 238, 240)}),
}
im = {}
for sayfa, (hedef, kutular) in KUTU.items():
    s = Image.open(R / 'sayfa' / f'{sayfa}.png').convert('RGBA')
    for ad, k in kutular.items():
        im[ad] = s.crop(k)
        if ad[0] != '_': im[ad].save(hedef / f'{ad}.png')
celik = lambda a, k=(0.95, 1.0, 1.14): np.dstack([np.clip(a[..., :3].astype(float).max(2, keepdims=True) * 1.12 * np.array(k), 0, 255), a[..., 3:]]).astype(np.uint8)
kay = lambda ad, a, d=E: Image.fromarray(a, 'RGBA').save(d / f'{ad}.png')
kay('demirCizme', celik(np.array(im['cizme']))); kay('agirKemer', celik(np.array(im['kusak'])))
a = np.array(im['cellat']).astype(float); a[..., :3] = np.clip(a[..., :3] * (0.92, 0.66, 0.66) + (14, 0, 0), 0, 255); kay('cellat', a.astype(np.uint8))
m = np.array(im['kemikTac']); h = m[..., :3].astype(int); boynuz = (h[..., 0] > h[..., 2] + 14) & (h[..., 0] > 90); m[boynuz] = 0; m[:, :6] = 0; m[:, -6:] = 0; kay('migfer', m)
# Kolye: zincir + yüzükteki kırmızı taş
o = np.zeros((40, 34, 4), np.uint8); y, x = np.mgrid[0:40, 0:34] + 0.5; r = np.hypot((x - 17) / 1.0, (y - 14) / 0.92)
o[(r > 10.2) & (r < 14.2)] = (24, 14, 6, 255); o[(r > 11.2) & (r < 13.2)] = (214, 160, 54, 255); o[(r > 11.2) & (r < 13.2) & ((x.astype(int) + y.astype(int)) % 4 == 0)] = (120, 78, 20, 255)
q = np.abs(x - 17) / 6.5 + np.abs(y - 30) / 8.5; o[q < 1.15] = (24, 14, 6, 255); o[q < 0.95] = (214, 160, 54, 255); o[q < 0.66] = (176, 22, 34, 255); o[(q < 0.6) & (x < 17) & (y < 30)] = (255, 104, 96, 255); kay('kolye', o)
# Sönmüş sunak: mavi alevi siler
s = np.array(im['sunak']); c = s[..., :3].astype(int); mavi = (c[..., 2] > c[..., 0] + 45); s[mavi & (np.arange(s.shape[0])[:, None] < 33)] = 0; s[mavi] = np.where(s[mavi][..., 3:] > 0, np.uint8([58, 64, 72, 255]), 0); s[:21] = 0; kay('sunakBos', s, N)
# Geçit taşı: parlayan işaret yerine kendi tamgamız
g = np.array(im['gecit']); c = g[..., :3].astype(int); isik = (c[..., 1] > 150) & (c[..., 2] > 150) & (c[..., 0] < 130); g[isik] = (92, 104, 110, 255); cx = int(np.nonzero(isik)[1].mean()); t0 = int(np.nonzero(isik)[0].min()) - 2
for i in range(26):
    for dx in ({0} | ({i // 2 - 2, 2 - i // 2} if 4 <= i <= 16 else set()) | ({(26 - i) // 2, -(26 - i) // 2} if i >= 18 else set())):
        for w in (0, 1): g[t0 + i, cx + dx + w] = (70, 235, 250, 255)
kay('gecit', g, N)
# Merdiven: önden çizilmiş kuyu, zemine yatırılır (2x2 hücrelik izometrik elmas)
t = np.array(im['_merdiven'].convert('RGB')).astype(float); H, W = t.shape[:2]; ss = 4; hw, hh = 60, 30; y, x = np.mgrid[0:hh * 2 * ss, 0:hw * 2 * ss] + 0.5; sx, sy = x / ss - hw, y / ss
u, v = (sx / hw + sy / hh) / 2, (sy / hh - sx / hw) / 2; ic = (u >= 0) & (u < 1) & (v >= 0) & (v < 1); p = t[np.clip(v * H, 0, H - 1).astype(int), np.clip(u * W, 0, W - 1).astype(int)]
b = np.dstack([p, ic * 255.0]).reshape(hh * 2, ss, hw * 2, ss, 4); al = b[..., 3:].sum((1, 3)); rgb = (b[..., :3] * b[..., 3:]).sum((1, 3)) / np.maximum(al, 1); kay('merdiven', np.dstack([rgb, np.where(al > 255 * ss * ss / 2, 255, 0)]).astype(np.uint8), N)
# Portal: iç içe mor-mavi girdap
y, x = np.mgrid[0:72, 0:44] + 0.5; r = np.hypot((x - 22) / 21, (y - 36) / 35); a = np.arctan2(y - 36, (x - 22) * 1.6); d = np.sin(a * 3 + r * 13); o = np.zeros((72, 44, 4), np.uint8)
o[r < 1] = (28, 40, 130, 255); o[(r < 0.94) & (d > 0)] = (56, 96, 220, 255); o[(r < 0.9) & (d > 0.7)] = (150, 200, 255, 255); o[r < 0.3] = (8, 8, 30, 255); o[(r > 0.86) & (r < 1)] = (120, 180, 255, 255); kay('portal', o, N)
print(len(list(N.glob('*.png'))), 'nesne,', len(list(E.glob('*.png'))), 'eşya')
