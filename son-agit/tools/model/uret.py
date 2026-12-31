import sys, time, os; sys.path.insert(0, os.path.dirname(__file__)); from heykel import *; import importlib
mod, names = sys.argv[1], sys.argv[2].split(','); q = dict(a.split('=') for a in sys.argv[3:]); T = getattr(importlib.import_module(mod), sys.argv[1][:3].upper())
for n in names:
    if n == 'hepsi': continue
    t = time.time(); M = T[n](); build(M, os.path.join(os.path.dirname(__file__), '../../assets/ara', n), h=float(q.get('h', getattr(M, 'h', .0085))), tris=int(q.get('tris', getattr(M, 'tris', 6500))), tex=int(q.get('tex', getattr(M, 'tex', 512)))); print(n, round(time.time() - t, 1), 'sn', flush=True)
