# Blender (açık kaynak): ince yontuyu sadeleştir, kaplama için aç, yumuşak gölgeyi pişir.   python ag.py KLASÖR çözünürlük
import bpy, json, math, sys, numpy as np, time
K, N = sys.argv[1], int(sys.argv[2]); J = json.load(open(K + '/ag.json')); t0 = time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; obs = []
for i, p in enumerate(J['parca']):
    V = np.fromfile(f'{K}/{i}.v', np.float32).reshape(-1, 3); F = np.fromfile(f'{K}/{i}.f', np.uint32).reshape(-1, 3)
    me = bpy.data.meshes.new(p['ad']); me.from_pydata(V.tolist(), [], F.tolist()); ob = bpy.data.objects.new(f"{i:02d}_{p['ad']}", me); sc.collection.objects.link(ob); obs.append(ob)
    a = me.attributes.new('sira', 'INT', 'POINT'); a.data.foreach_set('value', np.arange(len(V), dtype=np.int32) if p['yaprak'] else np.full(len(V), -1, np.int32)); b = me.attributes.new('parca', 'INT', 'FACE'); b.data.foreach_set('value', np.full(len(F), i, np.int32))
    if not p['yaprak'] and p['hedef'] < len(F):
        m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = p['hedef'] / len(F); m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = ob; bpy.ops.object.modifier_apply(modifier='d')
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); ob = bpy.context.view_layer.objects.active; me = ob.data
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=0.0, area_weight=.2, correct_aspect=False, scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=3.2 / N, rotate=True, margin_method='FRACTION', shape_method='AABB', rotate_method='AXIS_ALIGNED'); bpy.ops.object.mode_set(mode='OBJECT')
# gölge (Cycles)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(sys.argv[3]); sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; t1 = time.time(); w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = J.get('uzak', .35)
im = bpy.data.images.new('ao', N, N, float_buffer=True); mt = bpy.data.materials.new('m'); mt.use_nodes = True; nd = mt.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; mt.node_tree.nodes.active = nd; me.materials.clear(); me.materials.append(mt)
for p in me.polygons: p.use_smooth = True; p.material_index = 0
bpy.ops.object.bake(type='AO', margin=4); px = np.empty(N * N * 4, np.float32); im.pixels.foreach_get(px); (np.clip(px[::4], 0, 1) * 255).astype(np.uint8).tofile(K + '/ao.u8')
nv, nl = len(me.vertices), len(me.loops); co = np.empty(nv * 3, np.float32); me.vertices.foreach_get('co', co); uv = np.empty(nl * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); li = np.empty(nl, np.int32); me.loops.foreach_get('vertex_index', li); sr = np.empty(nv, np.int32); me.attributes['sira'].data.foreach_get('value', sr); pr = np.empty(len(me.polygons), np.int32); me.attributes['parca'].data.foreach_get('value', pr)
assert nl == 3 * len(me.polygons); co.tofile(K + '/o.v'); uv.tofile(K + '/o.uv'); li.tofile(K + '/o.l'); sr.tofile(K + '/o.s'); pr.tofile(K + '/o.p'); print('blender (açılım %.0f sn)' % (t1 - t0), nv, 'köşe', len(me.polygons), 'üçgen', '%.1f sn' % (time.time() - t0))
