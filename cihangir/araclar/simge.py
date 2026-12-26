"""Uygulama simgesi: Fatih portresi + sekiz köşeli yıldız zemin. Kullanım: python araclar/simge.py"""
import math, os
from PIL import Image, ImageDraw, ImageFilter
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); R = os.path.join(K, 'android/res'); N = 1296
def zemin(n):
    im = Image.new('RGB', (n, n)); px = im.load()
    for y in range(n):
        for x in range(n):
            d = min(1, math.hypot(x - n / 2, y - n * .44) / (n * .62)); a = math.atan2(y - n * .46, x - n / 2); isin = .5 + .5 * math.cos(a * 16); k = (1 - d) ** 1.2
            r, g, b = 14 + 70 * k, 52 + 120 * k, 72 + 116 * k; v = 1 + .16 * isin * (1 - d); px[x, y] = (int(min(255, r * v)), int(min(255, g * v)), int(min(255, b * v)))
    return im
def yildiz(n, r, k): return [(n / 2 + math.cos(math.pi / 8 * i) * (r if i % 2 == 0 else r * k), n * .47 + math.sin(math.pi / 8 * i) * (r if i % 2 == 0 else r * k)) for i in range(16)]
Z = zemin(432).resize((N, N), Image.BICUBIC).convert('RGBA'); D = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(D); d.polygon(yildiz(N, N * .335, .82), outline=(232, 190, 96, 255), width=20); d.polygon(yildiz(N, N * .285, .82), outline=(232, 190, 96, 150), width=8); Z.alpha_composite(D)
P = Image.open(os.path.join(K, 'varlik/portre/fatih.webp')).convert('RGBA'); P = P.crop(P.getbbox())
def on(olcek, dy):
    F = Image.new('RGBA', (N, N)); w = int(N * olcek); h = int(P.height * w / P.width); q = P.resize((w, h), Image.LANCZOS); g = Image.new('RGBA', (N, N)); yer = ((N - w) // 2, int(N * dy)); g.paste((0, 0, 0, 150), (yer[0], yer[1] + 14), q.getchannel('A').crop((0, 0, w, h))); F.alpha_composite(g.filter(ImageFilter.GaussianBlur(22))); F.alpha_composite(q, yer); return F
O = on(.70, .185)
for ad, n in (('xxxhdpi', 432), ('xxhdpi', 324), ('xhdpi', 216), ('hdpi', 162)):
    y = os.path.join(R, 'mipmap-' + ad); os.makedirs(y, exist_ok=True); Z.convert('RGB').resize((n, n), Image.LANCZOS).save(os.path.join(y, 'simge_arka.webp'), quality=92); O.resize((n, n), Image.LANCZOS).save(os.path.join(y, 'simge_on.webp'), quality=92)
    # eski sürümler: hazır yuvarlatılmış kare (görünen 72/108'lik alan)
    t = Image.alpha_composite(Z, O); m = N // 6; t = t.crop((m, m, N - m, N - m)); a = Image.new('L', t.size); ImageDraw.Draw(a).rounded_rectangle((0, 0, t.width - 1, t.height - 1), t.width * .2, fill=255); t.putalpha(a); t.resize((n * 4 // 9, n * 4 // 9), Image.LANCZOS).save(os.path.join(y, 'simge.png'))
t.resize((512, 512), Image.LANCZOS).save(os.path.join(K, 'android/simge-512.png'))
