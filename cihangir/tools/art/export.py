"""Bütün modelleri AO ile pişirip ikili paketlere yazar: public/gfx/{common,osm,...}.bin + pack.json, anim.bin
kullanım: python export.py [grup ...]  (grup = common osm gok ...)"""
import sys, os, json, numpy as np, time
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../../public/gfx'
def quant(d):
    P = d['P']; s = max(1e-3, np.abs(P).max()) / 32700; n = len(P); v = np.zeros((n, 24), np.uint8)
    B = d['B']; swap = B[:, 2] < .5; b0 = np.where(swap, B[:, 1], B[:, 0]); b1 = np.where(swap, B[:, 0], B[:, 1]); w = np.where(swap, 1 - B[:, 2], B[:, 2])
    p = np.zeros((n, 4), np.int16); p[:, :3] = np.round(P / s); p[:, 3] = np.round(w * 255); v[:, :8] = p.view(np.uint8).reshape(n, 8)
    q = np.zeros((n, 4), np.int8); q[:, :3] = np.round(d['N'] * 127); q[:, 3] = np.round(np.clip(d['X'][:, 1], 0, 1) * 127); v[:, 8:12] = q.view(np.uint8)
    u = np.clip(np.round(d['UV'] * 1024), -32767, 32767).astype(np.int16); v[:, 12:16] = u.view(np.uint8).reshape(n, 4)
    v[:, 16:19] = np.round(np.clip(d['C'] / 1.6, 0, 1) * 255); v[:, 19] = np.round(d['AO'] * 255)
    v[:, 20] = d['X'][:, 0]; v[:, 21] = np.where(d['X'][:, 2] == 2, 100 + np.round(np.clip(d['X'][:, 3], 0, 1) * 100), np.where(d['X'][:, 2] == 1, 1, 0)); v[:, 22] = b0; v[:, 23] = b1
    return v, s
def weld(d):
    """aynı köşeleri birleştir"""
    k = np.round(np.concatenate([d['P'] * 2000, d['N'] * 60, d['UV'] * 500, d['C'] * 200, d['X'] * 100, d['B'] * 100], 1)).astype(np.int64); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); o = np.argsort(i, kind='stable'); r = np.empty_like(o); r[o] = np.arange(len(o)); i = i[o]
    for q in ('P', 'N', 'UV', 'C', 'X', 'B', 'AO'): d[q] = d[q][i]
    F = r[inv[d['F']]]; d['F'] = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; return d # birleşince çizgiye dönen üçgenler Blender'ı çökertir
def jobs(g):
    import bld2 as bld, units, nature
    from kit import M
    if g == 'common':
        for n in nature.ITEMS: yield n, nature.make(n), dict(ao=(.9, True) if not n.startswith(('c_', 'arrow')) else (.2, False))
        for n in nature.TREES + nature.MINES: yield n + '~', nature.make(n, q=.5), dict(ao=(.9, True))
        for n in nature.SIMGE: yield n, nature.make(n), dict(ao=(.9, n != 'nilufer')) if n != 'nilufer' else dict()
        for n in nature.SIMGE:
            if n[:4] in ('peri', 'kaya', 'bati'): yield n + '~', nature.make(n, q=.5), dict(ao=(.9, True))
        for n in nature.THIN: yield n, nature.make(n), dict(thin=1)
        for n in ('sheep', 'deer'):
            for l, q in (('', 1.), ('~', .42)): yield n + l, units.model('com', n, q).bake(), dict(ao=(.35, False), rig=1)
        for n in ('waxe', 'hammer', 'pick', 'hoe', 'knife', 'jav'): yield 'tool_' + n, units.model('com', 'tool_' + n).bake(), dict(rig=1)
        for c in ('osm', 'biz', 'ing'): m = M(); bld.bld.sail(m, c); yield 'sail_' + c, m.bake(), dict(ao=(.4, False)) if c == 'osm' else None
    else:
        for n, (f, s) in bld.BLD.items(): m = M(tess=.85); m.civ = g; m.yon = np.pi / 4; f(m, g); yield n, m.bake(), dict(ao=(1.3, True), size=s)
        for n in nature.DEVLETLI: yield n, nature.make(n, civ=g), dict(ao=(.9, n != 'bayrak'))
        for n in units.UN + ([] if g != 'bab' else ['cat']): # Babür'ün gajnalı araç değil, fildir
            if units.siege.kind(g, n): continue
            for l, q in (('', 1.), ('~', .55)): yield n + l, units.model(g, n, q).bake(), dict(ao=(.22, False), rig=1, clips=units.clips(g, n))
        for n in units.MACHINES:
            if units.siege.kind(g, n): yield n, units.model(g, n).bake(), dict(ao=(.35, False), rig=1, clips=units.clips(g, n))
def run(g):
    import bl; meta = {}; blob = []; off = 0; t = time.time()
    for n, d, o in list(jobs(g)): # önce bütün modeller kurulur, sonra AO pişirilir (Blender sahnesi AO'da sıfırlanır)
        if o is None: continue
        weld(d)
        cd = (d['X'][:, 0] >= 44) & (d['X'][:, 0] < 52) | (d['AO'] < .999)
        if (d['X'][:, 0] >= 44).any() and ((d['X'][:, 0] >= 44) & (d['X'][:, 0] < 52)).any(): o['card'] = 1
        if cd.any(): # yaprak kartlarının gölgelemesi elle verilir; gövde kartlardan bağımsız pişirilir
            A0 = d['AO'].copy(); F0 = d['F']; d['F'] = F0[~cd[F0].any(1)]
            if len(d['F']): bl.ao(d, o['ao'][0], 24, o['ao'][1])
            d['F'] = F0; d['AO'] = np.where(cd, A0, np.clip(d['AO'], 0, 1))
        elif 'ao' in o: bl.ao(d, o['ao'][0], 32 if o.get('rig') else 40, o['ao'][1]); d['AO'] = np.clip(d['AO'], 0, 1) ** (.8 if o.get('rig') else 1.)
        v, s = quant(d); F = d['F'].astype(np.uint16 if len(v) < 65536 else np.uint32); a = v[:, :8].tobytes() + v[:, 8:12].tobytes() + v[:, 12:16].tobytes() + v[:, 16:20].tobytes() + v[:, 20:].tobytes(); b = F.tobytes(); b += b'\0' * (-len(b) % 4); P = d['P']
        meta[n] = dict(o=off, n=len(v), i=len(F) * 3, s=float(s), w=F.itemsize, b=[[round(float(x), 3) for x in P.min(0)], [round(float(x), 3) for x in P.max(0)]], **({'a': d['anchors']} if d.get('anchors') else {}), **{k: v2 for k, v2 in o.items() if k in ('rig', 'thin', 'size', 'clips', 'card')}); blob += [a, b]; off += len(a) + len(b)
    open(f'{OUT}/{g}.bin', 'wb').write(b''.join(blob)); json.dump(meta, open(f'{OUT}/{g}.json', 'w'), separators=(',', ':')); print(g, len(meta), 'model', round(off / 1e6, 2), 'MB', sum(m['i'] // 3 for m in meta.values()), 'üçgen', round(time.time() - t, 1), 's', flush=True)
def anims():
    """klipler: her klipte yalnız kımıldayan kemikler yazılır, oyun yüklerken 38 kemiğe açar"""
    import anim; cl = anim.allclips(); out = []; meta = {}; r = 0; I = np.eye(4)[:3]
    for n, (f, loop) in cl.items(): u = np.where(np.abs(f - I).max((0, 2, 3)) > 2e-4)[0]; meta[n] = [r, len(f) - int(loop), int(loop), [int(b) for b in u]]; out.append(f[:, u].astype(np.float16).ravel()); r += len(f)
    A = np.concatenate(out); open(f'{OUT}/anim.bin', 'wb').write(A.tobytes()); json.dump(dict(nb=anim.NB, rows=r, clips=meta), open(f'{OUT}/anim.json', 'w'), separators=(',', ':')); print('anim', r, 'kare', A.nbytes)
if __name__ == '__main__':
    for g in sys.argv[1:]: anims() if g == 'anim' else run(g)
