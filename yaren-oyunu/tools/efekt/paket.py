#!/usr/bin/env python3
"""Efekt görüntülerini oyunun okuyacağı iki dosyada toplar (2048×2048, her renk kanalı ayrı bir gri görüntü):
assets/doku/efekt.webp  R örtü, G ısı: alev, patlama, duman, su (16'şar kare) · B: çizilmiş şekiller ve sis
assets/doku/muhur.webp  R mühürler · G yer izleri · B mühürlerin ışıması"""
import json, os
import numpy as np
from PIL import Image, ImageFilter

K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
E = os.path.join(K, '.cache/efekt')
ad = json.load(open(os.path.join(E, 'ad.json')))


def kenar(n, p=5):
    """karenin kenarı komşusuna taşmasın"""
    x = np.minimum(np.arange(n), np.arange(n)[::-1]) / p
    m = np.clip(x, 0, 1)
    return np.minimum(m[:, None], m[None, :])


T = np.zeros((2048, 2048, 3), np.float32)
m = kenar(256)
for i, a in enumerate(['alev', 'patlama', 'duman', 'su']):
    F = np.load(os.path.join(E, a + '.npy'))
    for j in range(16):
        n = i * 16 + j
        y, x = (n // 8) * 256, (n % 8) * 256
        T[y : y + 256, x : x + 256, :2] = F[j] * m[..., None]
S = np.asarray(Image.open(os.path.join(E, 'sekil.png')).convert('L'), np.float32) / 255
T[..., 2] = S
F = np.load(os.path.join(E, 'sis.npy'))
for j in range(16):
    n = 48 + j
    y, x = (n // 8) * 256, (n % 8) * 256
    T[y : y + 256, x : x + 256, 2] = F[j, ..., 0] * m
A = Image.fromarray((np.clip(T, 0, 1) * 255 + 0.5).astype(np.uint8))
A.save(os.path.join(K, 'assets/doku/efekt.webp'), lossless=True, quality=80, method=5)
M = Image.open(os.path.join(E, 'muhur.png')).convert('L')
Z = Image.open(os.path.join(E, 'iz.png')).convert('L')
P = np.asarray(M, np.float32)
B = np.zeros_like(P)
m = kenar(512, 14)
for i in range(16):
    y, x = (i // 4) * 512, (i % 4) * 512
    q = Image.fromarray(P[y : y + 512, x : x + 512].astype(np.uint8))
    b = np.asarray(q.filter(ImageFilter.GaussianBlur(16)), np.float32) * 1.5 + np.asarray(q.filter(ImageFilter.GaussianBlur(6)), np.float32) * 0.6
    B[y : y + 512, x : x + 512] = np.clip(b, 0, 255) * m
Image.merge('RGB', [M, Z, Image.fromarray(B.astype(np.uint8))]).save(os.path.join(K, 'assets/doku/muhur.webp'), lossless=True, quality=80, method=5)
# hangi şekil hangi karede
L = {a: i for i, a in enumerate(ad['sekil'])}
d = '// tools/efekt/paket.py üretir: şekillerin efekt.webp ve muhur.webp içindeki kareleri\n'
d += 'export const SEKIL = ' + json.dumps(ad['sekil']) + ',\n  MUHUR = ' + json.dumps(ad['muhur']) + ',\n  IZ = ' + json.dumps(ad['iz']) + ';\n'
open(os.path.join(K, 'src/gfx/efektad.js'), 'w').write(d)
for f in ['efekt', 'muhur']:
    print(f, os.path.getsize(os.path.join(K, f'assets/doku/{f}.webp')) // 1024, 'KB')
