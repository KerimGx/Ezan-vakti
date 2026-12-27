"""Üretimde lekelenen kareleri onarır (bir kez çalışır, sonucu art/ içine yazar)."""
import pathlib, numpy as np
from PIL import Image
K = pathlib.Path(__file__).resolve().parent.parent / 'art/karakter/iskelet/attack/south-east'
f = sorted(K.glob('*.png')); a = np.array(Image.open(f[6]).convert('RGBA')); b = np.array(Image.open(f[7]).convert('RGBA'))
w = (a[..., :3].min(2) > 244) & (a[..., 3] > 0)
if w.sum() > 300:   # dolu beyaz mercek -> alt kenarı izleyen ince hilal, arkası sonraki kareden
    o = a.copy(); o[w] = b[w]
    for x in np.nonzero(w.any(0))[0]:
        ys = np.nonzero(w[:, x])[0]; n = len(ys); k = max(1, round(n * 0.3))
        for i, y in enumerate(ys[::-1][:k]): o[y, x] = (246, 250, 255, 255) if i < k * 0.4 else (176, 190, 208, 255) if i < k * 0.75 else (104, 116, 138, 255)
    Image.fromarray(o, 'RGBA').save(f[6]); print('onarıldı', int(w.sum()))
