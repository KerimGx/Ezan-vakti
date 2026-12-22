import sys
from PIL import Image
out, cols, *fs = sys.argv[1:]; cols = int(cols)
ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size
g = Image.new('RGB', (w * cols, h * -(-len(ims) // cols)))
for i, im in enumerate(ims): g.paste(im, (i % cols * w, i // cols * h))
g.save(out)
