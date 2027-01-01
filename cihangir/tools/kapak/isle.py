"""kapak sahnesini işler: ışık huzmesi, gök rengi, karartma. kullanım: kapak.py ham.png cikti_onek"""
import sys, numpy as np
from PIL import Image, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; a = np.asarray(im).astype(np.float32) / 255; lin = a ** 2.2
L = lin @ np.array([.25, .62, .13], np.float32); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
# güneş: en parlak bölgenin ortası
b = np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(W / 90))).astype(np.float32); m = b > b.max() * .97; sx, sy = xx[m].mean(), yy[m].mean(); print('güneş', round(sx / W, 3), round(sy / H, 3))
# huzmeler: parlak gökten güneşe doğru yakınlaşan bulanıklık; figürler ve sancaklar gölge keser
q = 4; s = np.asarray(Image.fromarray((np.clip(lin, 0, 1) * 255).astype(np.uint8)).resize((W // q, H // q), Image.BOX)).astype(np.float32) / 255; h, w = s.shape[:2]; cx, cy = sx / q, sy / q; Y, X = np.mgrid[0:h, 0:w].astype(np.float32); r = np.hypot(X - cx, Y - cy) / w
src = s * (np.clip((s @ np.array([.3, .6, .1]) - .18) * 2.2, 0, 1) * np.exp(-(r / .2) ** 2))[..., None]; acc = np.zeros_like(src); N = 64
for i in range(N):
    k = 1 - .62 * i / N; u = np.clip((cx + (X - cx) * k), 0, w - 1).astype(int); v = np.clip((cy + (Y - cy) * k), 0, h - 1).astype(int); acc += src[v, u] * (.975 ** i)
acc /= N * .5; ray = np.asarray(Image.fromarray((np.clip(acc, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)).resize((W, H), Image.BICUBIC)).astype(np.float32) / 255
c = lin + ray * np.array([1.15, .8, .5]) * .9
# göğün tepesi geceye döner, köşeler koyulaşır; altta yükleme çubuğu için koyu zemin
t = np.clip(1 - yy / (H * .52), 0, 1) ** 1.25; gece = np.array([.2, .2, .62], np.float32); c = c * (1 - .78 * t[..., None] + .78 * t[..., None] * gece)
d = np.hypot((xx - sx) / W, (yy - H * .5) / H * .7); c *= (1 - .5 * np.clip(d - .3, 0, 1) ** 1.1 * 1.9)[..., None]
g = np.clip((yy / H - .74) / .26, 0, 1) ** 1.1; c *= (1 - .72 * g)[..., None]; c += np.array([.004, .004, .012]) * g[..., None]
e = np.clip((np.abs(xx - sx) / W - .1) / .4, 0, 1)[..., None] * np.clip((.68 - yy / H) / .12, 0, 1)[..., None]; c = c * (1 - .75 * e) + c * np.array([.42, .34, .72]) * .75 * e
z = np.clip((yy / H - .6) / .14, 0, 1)[..., None]; c *= 1 - z * .34 * (1 - np.exp(-((xx - sx) / W / .3) ** 2)[..., None] * .5)
# yumuşak parlama ve karşıtlık
bl = np.asarray(Image.fromarray((np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(W / 110))).astype(np.float32) / 255; o = np.clip(c, 0, None) ** (1 / 2.2); o = 1 - (1 - np.clip(o, 0, 1)) * (1 - .2 * np.clip(bl - .35, 0, 1)); o = o + (o * o * (3 - 2 * o) - o) * .28; l = (o @ np.array([.3, .59, .11]))[..., None]; o = l + (o - l) * 1.07
o = np.clip(o + (np.random.default_rng(1).random((H, W, 1)) - .5) / 255, 0, 1); out = Image.fromarray((o * 255).round().astype(np.uint8)); out.save(sys.argv[2] + '.png'); out.resize((1200, round(1200 * H / W)), Image.LANCZOS).save(sys.argv[2] + '_k.jpg', quality=90)
