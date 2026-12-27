"""art/ içindeki PixelLab karelerini ve dokularını tek atlasa paketler: web/atlas.png + web/atlas.json
Kayıt biçimi  ad: [x, y, w, h, ox, oy]  — ox,oy: çapa noktasından (ayak / hücre üst köşesi) kırpılmış karenin sol üstüne."""
import json, pathlib, sys
import numpy as np
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent; ART = R / 'art'; OUT = R / 'web'; OUT.mkdir(exist_ok=True)
YON = {'south': 'S', 'south-east': 'SE', 'east': 'E', 'north-east': 'NE', 'north': 'N'}
HW, HH, WALL = 32, 16, 48
items = {}

def add(name, im, ax, ay):
    im = im.convert('RGBA'); b = im.getbbox()
    if b: items[name] = (im.crop(b), b[0] - ax, b[1] - ay)

def temiz(im, en_az=7):
    a = np.array(im); d = a[..., 3] > 30; seen = np.zeros_like(d)
    for sy, sx in zip(*np.nonzero(d)):
        if seen[sy, sx]: continue
        st = [(sy, sx)]; seen[sy, sx] = True; px = []
        while st:
            y, x = st.pop(); px.append((y, x))
            for u in (y - 1, y, y + 1):
                for v in (x - 1, x, x + 1):
                    if 0 <= u < d.shape[0] and 0 <= v < d.shape[1] and d[u, v] and not seen[u, v]: seen[u, v] = True; st.append((u, v))
        if len(px) < en_az:
            for y, x in px: a[y, x] = 0
    return Image.fromarray(a, 'RGBA')

def karakter(d):
    rots = {k: Image.open(d / 'rot' / f'{k}.png').convert('RGBA') for k in YON if (d / 'rot' / f'{k}.png').exists()}
    w, h = next(iter(rots.values())).size
    taban = max(im.getbbox()[3] for im in rots.values()) - 5   # ayak hizası: gövdenin yere bastığı orta nokta
    meta = json.loads((d / 'ayar.json').read_text()) if (d / 'ayar.json').exists() else {}
    taban += meta.get('taban', 0); n = {}
    for k, im in rots.items(): add(f'{d.name}/dur/{YON[k]}/0', im, w // 2, taban)
    for a in sorted(p for p in d.iterdir() if p.is_dir() and p.name != 'rot'):
        for k in YON:
            fs = sorted((a / k).glob('*.png')) if (a / k).is_dir() else []
            for i, f in enumerate(fs):
                im = temiz(Image.open(f).convert('RGBA')); add(f'{d.name}/{a.name}/{YON[k]}/{i}', im, w // 2 + (im.width - w) // 2, taban + (im.height - h) // 2)
            if fs: n.setdefault(a.name, {})[YON[k]] = len(fs)
    return {'boy': taban - min(im.getbbox()[1] for im in rots.values()), 'anim': n}

def dikissiz(a, m=40):
    """Kenarları karşı kenarla harmanlayıp dokuyu döşenebilir yapar."""
    a = a.astype(float); h, w = a.shape[:2]
    t = np.linspace(0, 1, m)[:, None, None]; a[:m] = a[:m] * t + a[h - m:][::1] * (1 - t); a = a[:h - m]
    t = np.linspace(0, 1, m)[None, :, None]; a[:, :m] = a[:, :m] * t + a[:, w - m:] * (1 - t); return a[:, :w - m]

def duzle(a, guc=0.85, parlak=1.0):
    """Resme gömülü geniş gölgeyi (köşe karartması) böler; döşenince leke leke görünmesin."""
    from PIL import ImageFilter
    g = Image.fromarray(a).convert('L'); b = np.array(g.filter(ImageFilter.GaussianBlur(34))).astype(float) + 1
    return np.clip(a * ((b.mean() / b) ** guc)[..., None] * parlak, 0, 255).astype(np.uint8)

def ornek(tex, u, v):
    h, w = tex.shape[:2]; return tex[(np.floor(v).astype(int)) % h, (np.floor(u).astype(int)) % w]

def palet(im, n=26):
    a = np.array(im); rgb = Image.fromarray(a[..., :3]).quantize(n, Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    o = np.dstack([np.array(rgb), np.where(a[..., 3] > 127, 255, 0).astype(np.uint8)]); o[o[..., 3] == 0] = 0; return Image.fromarray(o, 'RGBA')

def elmas(tex, cx, cy, px, carp=(1, 1, 1), ss=4):
    W, H = HW * 2 * ss, HH * 2 * ss; y, x = np.mgrid[0:H, 0:W] + 0.5
    sx, sy = x / ss - HW, y / ss; u, v = (sx / HW + sy / HH) / 2, (sy / HH - sx / HW) / 2
    ic = (u >= 0) & (u < 1) & (v >= 0) & (v < 1); c = ornek(tex, (u + cx) * px, (v + cy) * px) * np.array(carp)
    a = np.dstack([np.clip(c, 0, 255), ic * 255.0]).reshape(H // ss, ss, W // ss, ss, 4)
    al = a[..., 3:].sum((1, 3)); rgb = (a[..., :3] * a[..., 3:]).sum((1, 3)) / np.maximum(al, 1)
    kap = al / (255 * ss * ss)
    return np.dstack([rgb, np.where(kap >= 0.5, 255, 0)]).astype(np.uint8)

def blok(ztex, dtex, v, carp=(1, 1, 1), ss=4):
    im = np.zeros((HH * 2 + WALL, HW * 2, 4), np.uint8); t = elmas(ztex, v, v * 2, 48, np.array(carp) * 0.42); m = t[..., 3] > 0
    for yan in (0, 1):
        for c in range(HW):
            X = c + yan * HW; ust = HH + c * 0.5 if yan == 0 else HH * 2 - c * 0.5
            ys = np.arange(WALL * ss) / ss; us = (np.arange(ss) + 0.5) / ss
            smp = np.stack([ornek(dtex, np.full_like(ys, ((c + k) / HW + v + yan * 2) * 50), ys * 1.55 + 9) for k in us]).mean(0).reshape(WALL, ss, 3).mean(1)
            yy = np.arange(WALL); g = (1.04 if yan else 0.66) * np.clip(1.08 - yy / WALL * 0.45, 0, 2)
            col = np.clip(smp * g[:, None] * np.array(carp), 0, 255)
            y0 = int(np.floor(ust)); im[y0:y0 + WALL, X, :3] = col; im[y0:y0 + WALL, X, 3] = 255
    im[:HH * 2][m] = t[m]
    # Üst kenara kırık ışık çizgisi: duvarın tepesi zeminden ayrılsın.
    for c in range(HW * 2):
        y0 = int(HH + c * 0.5) if c < HW else int(HH * 2 - (c - HW) * 0.5)
        if 0 <= y0 < im.shape[0]: im[y0, c, :3] = np.clip(im[y0, c, :3] * 1.5 + 22, 0, 255)
    return im

def dokular():
    z, d = ART / 'doku' / 'zemin.png', ART / 'doku' / 'duvar.png'
    if not (z.exists() and d.exists()): return
    Z = dikissiz(duzle(np.array(Image.open(z).convert('RGB')))); D = dikissiz(duzle(np.array(Image.open(d).convert('RGB')), 0.8, 1.35))
    toprak = ART / 'doku' / 'toprak.png'
    # Toprak: çerçevesiz orta kısım döşenir; taşların yer yer göründüğü döngüsel bir lekeyle karıştırılır.
    kir = mag = Z
    if toprak.exists():
        t = dikissiz(np.array(Image.open(toprak).convert('RGB'))[48:208, 48:208], 32); h, w = Z.shape[:2]; y, x = np.mgrid[0:h, 0:w]; t = t[y % t.shape[0], x % t.shape[1]]
        r = np.random.default_rng(8); g = np.zeros((h, w))
        for f in range(1, 13):
            for _ in range(4): p, q = r.integers(-f, f + 1, 2); g += np.sin(2 * np.pi * (p * x / w + q * y / h) + r.uniform(0, 6.3)) / f ** 0.8
        g = (g - g.mean()) / g.std() + r.normal(0, 0.16, (h, w)); gri = Z.mean(2) / Z.mean()
        def kar(esik): m = np.clip((g - esik) * 2.2 + 0.5, 0, 1)[..., None]; return Z * (1 - m) + np.clip(t * 1.25 * (0.72 + 0.28 * gri[..., None]) + r.normal(0, 5, (h, w, 1)), 0, 255) * m
        kir, mag = kar(-0.35), kar(-0.8)
    px = Z.shape[0] / 4
    for ad, tex, c in (('mezar', Z, (1, 1, 1)), ('magara', mag, (1.0, 0.86, 0.76)), ('kir', kir, (0.86, 0.98, 0.78))):
        sheet = np.concatenate([elmas(tex, i % 4, i // 4, px, c) for i in range(16)]); q = np.array(palet(Image.fromarray(sheet, 'RGBA'), 30)).reshape(16, HH * 2, HW * 2, 4)
        for i in range(16): add(f'z/{ad}/{i % 4}{i // 4}', Image.fromarray(q[i], 'RGBA'), HW, 0)
        sheet = np.concatenate([blok(tex, D, i, c) for i in range(4)]); q = np.array(palet(Image.fromarray(sheet, 'RGBA'), 34)).reshape(4, HH * 2 + WALL, HW * 2, 4)
        for i in range(4): add(f'd/{ad}/{i}', Image.fromarray(q[i], 'RGBA'), HW, WALL)

def yardimci():
    items['beyaz'] = (Image.new('RGBA', (4, 4), (255, 255, 255, 255)), 0, 0)
    y, x = np.mgrid[0:64, 0:64] + 0.5; r = np.hypot(x - 32, y - 32) / 32
    for ad, a in (('hale', np.clip(1 - r, 0, 1) ** 2), ('isik', np.clip(1 - r * r, 0, 1) ** 1.7)):   # hale: dar parıltı, isik: geniş aydınlatma
        a = (a * 255).astype(np.uint8); items[ad] = (Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), 'RGBA'), -32, -32)
    y, x = np.mgrid[0:14, 0:36] + 0.5; r = np.hypot((x - 18) / 18, (y - 7) / 7); a = np.where(r < 0.72, 125, np.where(r < 1, 70, 0)).astype(np.uint8)
    items['golge'] = (Image.fromarray(np.dstack([a * 0] * 3 + [a]), 'RGBA'), -18, -7)
    y, x = np.mgrid[0:64, 0:128] + 0.5; r = np.hypot((x - 64) / 64, (y - 32) / 32); a = np.where(r > 1, 0, np.where(r > 0.93, 255, np.where(r > 0.87, 90, 40))).astype(np.uint8)
    items['cember'] = (Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), 'RGBA'), -64, -32)

    for ad, c in (('e/iksirCan', ((90, 8, 12), (190, 28, 26), (255, 120, 90))), ('e/iksirMana', ((14, 24, 92), (38, 84, 206), (130, 186, 255)))):
        o = np.zeros((22, 16, 4), np.uint8); y, x = np.mgrid[0:22, 0:16] + 0.5; r = np.hypot(x - 8, (y - 14.5) * 1.04)
        o[r < 7.6] = (10, 8, 12, 255); o[r < 6.5] = (96, 92, 108, 255); sivi = (r < 5.6) & (y > 11); o[r < 5.6] = (34, 30, 42, 255); o[sivi] = (*c[1], 255); o[sivi & (x + y > 24)] = (*c[0], 255); o[(np.hypot(x - 5.6, y - 13) < 1.5)] = (*c[2], 255)
        o[2:9, 5:11] = (10, 8, 12, 255); o[4:9, 6:10] = (120, 116, 132, 255); o[1:5, 5:11] = (62, 38, 20, 255); o[1:4, 6:10] = (134, 88, 46, 255); items[ad] = (Image.fromarray(o, 'RGBA'), 0, 0)
    o = np.zeros((14, 20, 4), np.uint8); y, x = np.mgrid[0:14, 0:20] + 0.5
    for cx, cy in ((6, 10), (14, 10), (10, 8), (7, 5.5), (12.5, 5)): e = np.hypot((x - cx) / 1.5, y - cy); o[e < 3.5] = (52, 30, 8, 255); o[e < 2.7] = (206, 148, 40, 255); o[(e < 2) & (y < cy)] = (255, 222, 110, 255)
    items['e/altin'] = (Image.fromarray(o, 'RGBA'), 0, 0)
    rng = np.random.default_rng(4)
    for i in range(4):   # yer lekesi: kan ve is için, renk oyunda verilir
        y, x = np.mgrid[0:16, 0:32] + 0.5; m = np.zeros((16, 32))
        for _ in range(7): cx, cy, r = rng.uniform(8, 24), rng.uniform(4, 12), rng.uniform(1.5, 5); m = np.maximum(m, (np.hypot((x - cx) / 1.7, y - cy) < r) * 1.0)
        a = (m * 200).astype(np.uint8); items[f'leke/{i}'] = (Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), 'RGBA'), -16, -8)
    R5 = {'0': '01110 10001 10011 10101 11001 10001 01110', '1': '00100 01100 00100 00100 00100 00100 01110', '2': '01110 10001 00001 00110 01000 10000 11111', '3': '11110 00001 00001 01110 00001 00001 11110', '4': '00010 00110 01010 10010 11111 00010 00010',
          '5': '11111 10000 11110 00001 00001 10001 01110', '6': '00110 01000 10000 11110 10001 10001 01110', '7': '11111 00001 00010 00100 01000 01000 01000', '8': '01110 10001 10001 01110 10001 10001 01110', '9': '01110 10001 10001 01111 00001 00010 01100'}
    for ch, g in R5.items():
        b = np.array([[int(c) for c in r] for r in g.split()]); o = np.zeros((9, 7, 4), np.uint8); pad = np.pad(b, 1); k = np.zeros_like(pad)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): k |= np.roll(np.roll(np.pad(b, 1), dy, 0), dx, 1)
        o[k > 0] = (0, 0, 0, 255); o[pad > 0] = (255, 255, 255, 255); items['r/' + ch] = (Image.fromarray(o, 'RGBA'), 0, 0)

meta = {}
for d in sorted((ART / 'karakter').iterdir()) if (ART / 'karakter').exists() else []: meta[d.name] = karakter(d)
for f in sorted((ART / 'nesne').glob('*.png')) if (ART / 'nesne').exists() else []:
    im = Image.open(f).convert('RGBA'); b = im.getbbox(); add('n/' + f.stem, im, (b[0] + b[2]) // 2, (b[1] + b[3]) // 2 if f.stem in ('merdiven', 'kemik') else b[3] - (12 if f.stem in ('cadir', 'kapi', 'sandik', 'sandikAcik', 'depo', 'sunak', 'sunakBos') else 6))
for f in sorted((ART / 'esya').glob('*.png')) if (ART / 'esya').exists() else []: add('e/' + f.stem, Image.open(f), 0, 0)
dokular(); yardimci()
W = 2048; x = y = sat = 0; yer = {}
for k in sorted(items, key=lambda k: (-items[k][0].height, k)):
    w, h = items[k][0].size
    if x + w + 2 > W: x, y, sat = 0, y + sat + 2, 0
    yer[k] = (x + 1, y + 1); x += w + 2; sat = max(sat, h)
H = 1
while H < y + sat + 2: H *= 2
if H > 4096: sys.exit('atlas 4096 satırı aştı')
A = Image.new('RGBA', (W, H)); kare = {}
for k, (im, ox, oy) in items.items(): A.paste(im, yer[k]); kare[k] = [*yer[k], *im.size, int(ox), int(oy)]
A.save(OUT / 'atlas.png', optimize=True); (OUT / 'atlas.json').write_text(json.dumps({'w': W, 'h': H, 'kare': kare, 'karakter': meta}, separators=(',', ':')))
print(f'{len(kare)} kare, {W}x{H}, {(OUT / "atlas.png").stat().st_size // 1024} KB', {k: v['anim'] for k, v in meta.items()})
