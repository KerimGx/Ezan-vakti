import sys, numpy as np
from PIL import Image
K, N = sys.argv[1], int(sys.argv[2])
for ad, q in (('renk', 77), ('kab', 71)): Image.fromarray(np.fromfile(f'{K}/{ad}.rgb', np.uint8).reshape(N, N, 3)).save(f'{K}/{ad}.webp', quality=q, method=6)
