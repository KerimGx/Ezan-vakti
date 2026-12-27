"""Önizleme: python sheet.py out.png cols size name1 name2 ...  (name = civ:bina veya unit:..)"""
import sys, bl, bpy, numpy as np, bld2 as bld, traceback
from kit import *
def get(n):
    a, b = n.split(':')[:2]; m = M(tess=.8)
    if a in bld.CIVS: f, sz = bld.BLD[b]; f(m, a); return m.bake(), sz
    if a == 'nat': import nature; return nature.make(b), 2.2
    import units; return units.make(a[2:], b), 1.5
if __name__ == '__main__':
    out, cols, size = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); names = sys.argv[4:]; sc = bl.reset(); sc.cycles.samples = 10; sc.cycles.max_bounces = 2; X = 0; teams = [(.55, .04, .03), (.04, .16, .6), (.05, .4, .1), (.45, .08, .5), (.75, .5, .05), (.7, .2, .03)]; tris = {}; cell = None
    for i, n in enumerate(names):
        try: d, sz = get(n)
        except Exception: print('HATA', n); traceback.print_exc(); continue
        cell = cell or sz * 1.5; r, c = divmod(i, cols); d['P'] = d['P'] + (((c - (cols - 1) / 2) * .7071 + (r) * 1.05 * .7071) * cell * 1.0, 0, (-(c - (cols - 1) / 2) * .7071 + r * 1.05 * .7071) * cell); tris[n] = len(d['F']); bl.to_bl(d, n, team=teams[0])
    rows = -(-len(names) // cols); bpy.ops.mesh.primitive_plane_add(size=400); g = bpy.context.object; mt = bpy.data.materials.new('g'); mt.use_nodes = True; mt.node_tree.nodes['Principled BSDF'].inputs[0].default_value = (.17, .2, .08, 1); g.data.materials.append(mt); bl.studio(sc, transparent=False)
    cy = (rows - 1) / 2 * 1.05 * cell; bl.camera(sc, (cy * .7071, -cy * .7071, cell * .22), 60, yaw=.7854, pitch=.72, ortho=max(cols * cell * 1.02, (rows * cell * .74 + cell * .3) * cols * size / (rows * size))); bl.shot(out, cols * size, int(rows * size * .86)); print(tris)
