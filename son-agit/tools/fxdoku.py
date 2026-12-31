"""Efekt atlası 4x4 (256) -> public/t/fx.webp (rgb gölge, alfa)"""
import numpy as np, sys, os; sys.path.insert(0, os.path.dirname(__file__)); from doku import ln, vor, ss, O; from PIL import Image, ImageDraw, ImageFilter
S = 256; Y, X = np.mgrid[0:S, 0:S] / (S - 1) * 2 - 1; R = np.hypot(X, Y); A = np.arctan2(Y, X); U, V = (X + 1) / 2, (Y + 1) / 2; rg = np.random.default_rng(4)
def fb(f, o=4, s=0, x=U, y=V): r = 0 * x; a = 1; t = 0; 
def fb(f, o=4, s=0, x=U, y=V):
    r = np.zeros_like(x); a = 1.; t = 0
    for k in range(o): r += a * ln(f << k, s + k * 7, None, x % 1, y % 1); t += a; a *= .5
    return r / t
ed = ss(1, .86, R); T = [None] * 16; one = np.ones((S, S))
T[0] = (one, np.clip(1 - R, 0, 1) ** 2.2); n = fb(3, 5, 1); T[1] = (.55 + .6 * n, ss(.0, .75, (1 - R) * 1.1 + (n - .5) * 1.1) * ed * .9)
T[2] = (one, np.clip(1 - np.abs(Y) / (.16 * np.clip(1 - np.abs(X) ** 1.6, 0.01, 1)), 0, 1) ** 1.3 * (1 - np.abs(X) ** 3)); T[3] = (one, ss(.6, .2, R) + np.clip(1 - R, 0, 1) ** 2 * .35)
def splat(seed, n=26):
    im = Image.new('L', (S * 2, S * 2)); d = ImageDraw.Draw(im); q = np.random.default_rng(seed); c = S
    for i in range(n): a = q.uniform(0, 6.28); r = q.uniform(0, 1) ** .7 * 130; w = q.uniform(26, 70) * (1 - r / 170); x, y = c + np.cos(a) * r, c + np.sin(a) * r; d.ellipse([x - w, y - w * .85, x + w, y + w * .85], fill=255)
    for i in range(34): a = q.uniform(0, 6.28); r = q.uniform(130, 240); w = q.uniform(2, 12) * (1.3 - r / 260); x, y = c + np.cos(a) * r, c + np.sin(a) * r; d.ellipse([x - w, y - w, x + w, y + w], fill=255); (i % 3 == 0) and d.line([c + np.cos(a) * 90, c + np.sin(a) * 90, x, y], fill=255, width=int(3 + w))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(3)).resize((S, S), Image.LANCZOS), float) / 255
b = splat(3); T[4] = (.7 + .3 * n, ss(.25, .6, b)); T[5] = (one, np.exp(-((R - .84) / .045) ** 2) + np.exp(-((R - .78) / .12) ** 2) * .3 * (R < .95)); T[5] = (one, T[5][1] * ss(1, .93, R))
ray = np.zeros((S, S))
for i in range(9): a0 = i / 9 * 3.1416 + rg.uniform(-.15, .15); l = rg.uniform(.55, 1) if i % 3 else 1; pr = X * np.cos(a0) + Y * np.sin(a0); pp = -X * np.sin(a0) + Y * np.cos(a0); ray = np.maximum(ray, np.clip(1 - np.abs(pp) / (.055 * np.clip(1 - np.abs(pr) / l, 0.001, 1)), 0, 1) * (np.abs(pr) < l))
T[6] = (one, np.clip(ray + np.clip(1 - R * 2.4, 0, 1) ** 1.4, 0, 1))
im = Image.new('L', (S * 2, S * 2)); d = ImageDraw.Draw(im); q = np.random.default_rng(12)
def crk(x, y, a, l, w):
    if l < 12 or w < 1: return
    for _ in range(int(l // 14)): x2, y2 = x + np.cos(a) * 15, y + np.sin(a) * 15; d.line([x, y, x2, y2], fill=255, width=max(1, int(w))); x, y = x2, y2; a += q.normal(0, .32); w *= .93; (q.random() < .2) and crk(x, y, a + q.choice([-1, 1]) * q.uniform(.5, 1.1), l * .45, w * .7)
[crk(S, S, i / 9 * 6.283 + q.uniform(-.2, .2), q.uniform(150, 235), 11) for i in range(9)]; T[7] = (one, np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)).resize((S, S), Image.LANCZOS), float) / 255)
cr = np.clip((.95 - R) / .28, 0, 1) * ss(.42, .7, np.hypot(X + .18, Y)) * ss(-1.6, -.2, A * -np.sign(A) + .0 * A + 0) ; T[8] = (one, ss(0, .25, .95 - R) * ss(0, .35, np.hypot(X + .3, Y) - .62) * (X > -.6))
im = Image.new('L', (512, 512)); d = ImageDraw.Draw(im); d.polygon([(256, 20), (310, 120), (322, 250), (290, 400), (262, 490), (250, 490), (222, 400), (192, 260), (205, 130)], fill=255); [d.line([256, 80 + i * 46, 340, 40 + i * 46], fill=0, width=5) for i in range(8)]; [d.line([256, 90 + i * 46, 172, 50 + i * 46], fill=0, width=5) for i in range(8)]; T[9] = (.6 + .4 * n, np.asarray(im.filter(ImageFilter.GaussianBlur(2)).resize((S, S), Image.LANCZOS), float) / 255)
sh = np.maximum(np.abs(X) * 1.9 + np.abs(Y + .1) * .9, 0); T[10] = (np.where(X + Y * .3 > 0, 1, .55), ss(.86, .8, sh))
im = Image.new('L', (1024, 1024)); d = ImageDraw.Draw(im); c = 512
for r, w in ((490, 8), (455, 4), (300, 6), (170, 4)): d.ellipse([c - r, c - r, c + r, c + r], outline=255, width=w)
for k in range(2): P = [(c + 455 * np.cos(i / 4 * 6.283 + k * .785), c + 455 * np.sin(i / 4 * 6.283 + k * .785)) for i in range(4)]; d.line(P + [P[0]], fill=255, width=5)
for i in range(24): a = i / 24 * 6.283; r0 = 380; x, y = c + r0 * np.cos(a), c + r0 * np.sin(a); d.arc([x - 22, y - 22, x + 22, y + 22], i * 40, i * 40 + 200, fill=230, width=6); d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=230)
for i in range(8): a = i / 8 * 6.283; x, y = c + 235 * np.cos(a), c + 235 * np.sin(a); d.polygon([(x + 34 * np.cos(a), y + 34 * np.sin(a)), (x - 12 * np.sin(a), y + 12 * np.cos(a)), (x - 34 * np.cos(a), y - 34 * np.sin(a)), (x + 12 * np.sin(a), y - 12 * np.cos(a))], fill=220)
q = np.asarray(im.resize((S, S), Image.LANCZOS), float) / 255; g = np.asarray(im.filter(ImageFilter.GaussianBlur(14)).resize((S, S), Image.LANCZOS), float) / 255; T[11] = (one, np.clip(q + g * .5, 0, 1) * ss(1, .97, R))
yy = (Y + 1) / 2; w = .62 * np.clip(np.sin(np.clip(yy, 0, 1) ** 1.5 * 3.1416), 0, 1) ** .8 + .001; nx = X + (fb(3, 3, 9) - .5) * .5 * (1 - yy); T[12] = (one, np.clip(1 - np.abs(nx) / w, 0, 1) ** .8 * ss(0, .12, yy) * ss(1, .9, yy)); T[13] = (.3 + .3 * n, ss(.15, .8, (1 - R) + (fb(5, 4, 21) - .5) * .8) * ed)
tl = np.clip(1 - (Y + 1) / 2, 0, 1); hd = np.hypot(X, Y - .45); T[14] = (one, np.clip(np.clip(1 - hd / .5, 0, 1) ** 1.2 + np.clip(1 - np.abs(X + .16 * np.sin(Y * 5)) / (.34 * (1 - tl) + .001), 0, 1) ** 1.5 * ss(.62, .2, Y) * (1 - tl), 0, 1))
fl = np.zeros((S, S))
for i in range(3): a0 = i / 3 * 3.1416; pr = X * np.cos(a0) + Y * np.sin(a0); pp = -X * np.sin(a0) + Y * np.cos(a0); fl = np.maximum(fl, np.clip(1 - np.abs(pp) / .05, 0, 1) * (np.abs(pr) < .8)); fl = np.maximum(fl, np.clip(1 - np.abs(np.abs(pp) - np.clip(np.abs(pr) - .4, 0, 1)) / .05, 0, 1) * (np.abs(pr) < .68) * (np.abs(pr) > .4))
T[15] = (one, fl)
out = np.zeros((S * 4, S * 4, 4))
for i, (c, a) in enumerate(T): y, x = i // 4 * S, i % 4 * S; m = np.ones((S, S)); m[:3] = m[-3:] = 0; m[:, :3] = m[:, -3:] = 0; out[y:y + S, x:x + S, :3] = np.clip(c, 0, 1)[..., None]; out[y:y + S, x:x + S, 3] = np.clip(a, 0, 1) * m
Image.fromarray((out * 255).astype(np.uint8), 'RGBA').save(O + 'fx.webp', quality=90, method=5, exact=True); b = Image.new('RGBA', (S * 4, S * 4), (30, 30, 50, 255)); b.alpha_composite(Image.fromarray((out * 255).astype(np.uint8), 'RGBA')); b.convert('RGB').save('/tmp/claude-0/s/963269571415/scratchpad/fx.png')
