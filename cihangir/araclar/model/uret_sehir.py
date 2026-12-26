import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from binalar import *
from concurrent.futures import ProcessPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../varlik/model'); os.makedirs(OUT, exist_ok=True)
def yap(ad):
    m = {}
    for k, f in SEHIR.items():
        a = Ag(); f(a, STIL[ad]); assert len(a.yig) == 1, (ad, k, 'yığın', len(a.yig))
        m[k] = bitir(a, 1.6 if k.startswith('ev') or k in ('sur',) else 1.5)
    b = yaz(f'{OUT}/s_{ad}.bin', m); return ad, b, {k: (len(v['p']), len(v['f'])) for k, v in m.items()}
if __name__ == '__main__':
    t = time.time(); L = sys.argv[1:] or list(STIL)
    with ProcessPoolExecutor(4) as ex:
        for ad, b, d in ex.map(yap, L): print(ad, b//1024, 'KB', 'üçgen toplam', sum(x[1] for x in d.values()), 'en büyük', max(d.items(), key=lambda q: q[1][1]))
    print(round(time.time()-t, 1), 'sn')
