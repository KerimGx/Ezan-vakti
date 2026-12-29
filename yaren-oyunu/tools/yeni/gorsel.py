import sys, numpy as np
from PIL import Image
K, N = sys.argv[1], int(sys.argv[2])
for ad, q in (('renk', 77), ('kab', 78), ('mas', 84)):
    im = Image.fromarray(np.fromfile(f'{K}/{ad}.rgb', np.uint8).reshape(N, N, 3))
    if ad == 'mas': im = im.resize((N // 2, N // 2), Image.BOX)
    im.save(f'{K}/{ad}.webp', quality=q, method=6)
