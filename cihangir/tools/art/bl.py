"""Blender köprüsü: AO pişirme ve ikon/önizleme renderları."""
import bpy, numpy as np, math, os, mats as K
from mathutils import Vector
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); GFX = HERE + '/../../public/gfx'; TMP = os.environ.get('ARTTMP', '/tmp') + '/tiles'
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    import addon_utils
    addon_utils.enable('cycles'); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True; sc.cycles.samples = 24; sc.cycles.max_bounces = 3; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('THR', '1')); return sc
def to_bl(d, name='o', mats=True, team=(.55, .04, .03)):
    P = d['P'][:, [0, 2, 1]] * (1, -1, 1); N = d['N'][:, [0, 2, 1]] * (1, -1, 1); F = d['F']; me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel()); me.loops.add(len(F) * 3); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, len(F) * 3, 3, dtype=np.int32)); me.update(calc_edges=True)
    ca = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mats:
        uv = me.uv_layers.new(name='uv'); U = d['UV'][F.ravel()] * (1, -1) + (0, 1); uv.data.foreach_set('uv', U.astype(np.float32).ravel()); c = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT'); t = np.c_[np.clip(d['C'], 0, 2) ** 2.2, d['X'][:, 1]]; c.data.foreach_set('color', t.astype(np.float32).ravel()); me.normals_split_custom_set_from_vertices(N.astype(np.float32)); L = d['X'][F[:, 0], 0].astype(int); G = d['X'][F[:, 0], 2] == 1; keys = sorted(set(zip(L.tolist(), G.tolist()))); ix = {k: i for i, k in enumerate(keys)}
        for l, g in keys: me.materials.append(material(l, g, team))
        me.polygons.foreach_set('material_index', np.array([ix[k] for k in zip(L.tolist(), G.tolist())], np.int32))
    return o
_m = {}; METAL = {K.GOLD: .95, K.STEEL: .9, K.CHAIN: .7, K.LAMELLAR: .55}
def tiles():
    if os.path.exists(TMP + '/ok'): return
    os.makedirs(TMP, exist_ok=True)
    for q in 'an':
        im = Image.open(f'{GFX}/mat_{q}.webp')
        for i in range(len(K.NAMES)): r, c = divmod(i, 8); im.crop((c * 512, r * 512, c * 512 + 512, r * 512 + 512)).save(f'{TMP}/{q}{i}.png')
    open(TMP + '/ok', 'w').write('1')
def material(l, glow, team):
    key = (l, glow, tuple(team))
    if key in _m:
        try: _m[key].name; return _m[key]
        except ReferenceError: pass
    tiles(); m = bpy.data.materials.new(f'm{l}{glow}'); m.use_nodes = True; nt = m.node_tree; ns = nt.nodes; lk = nt.links.new; ns.clear(); out = ns.new('ShaderNodeOutputMaterial'); b = ns.new('ShaderNodeBsdfPrincipled'); lk(b.outputs[0], out.inputs[0]); ia = ns.new('ShaderNodeTexImage'); ia.image = bpy.data.images.load(f'{TMP}/a{l}.png', check_existing=True); inn = ns.new('ShaderNodeTexImage'); inn.image = bpy.data.images.load(f'{TMP}/n{l}.png', check_existing=True); inn.image.colorspace_settings.name = 'Non-Color'
    at = ns.new('ShaderNodeAttribute'); at.attribute_name = 'tint'; mul = ns.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'; lk(ia.outputs[0], mul.inputs[0]); lk(at.outputs['Color'], mul.inputs[1]); tm = ns.new('ShaderNodeVectorMath'); tm.operation = 'MULTIPLY'; lk(mul.outputs[0], tm.inputs[0]); tm.inputs[1].default_value = tuple(x * 1.25 for x in team); mx = ns.new('ShaderNodeMix'); mx.data_type = 'VECTOR'; lk(at.outputs['Alpha'], mx.inputs['Factor']); lk(mul.outputs[0], mx.inputs[4]); lk(tm.outputs[0], mx.inputs[5]); lk(mx.outputs[1], b.inputs['Base Color'])
    sp = ns.new('ShaderNodeSeparateColor'); lk(inn.outputs[0], sp.inputs[0]); lk(sp.outputs[2], b.inputs['Roughness']); cb = ns.new('ShaderNodeCombineColor'); lk(sp.outputs[0], cb.inputs[0]); inv = ns.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; lk(sp.outputs[1], inv.inputs[1]); lk(inv.outputs[0], cb.inputs[1]); cb.inputs[2].default_value = 1; nm = ns.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = .8; lk(cb.outputs[0], nm.inputs['Color']); lk(nm.outputs[0], b.inputs['Normal']); b.inputs['Metallic'].default_value = METAL.get(l, 0)
    if glow: lk(mx.outputs[1], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .5
    _m[key] = m; return m
def ao(d, dist=1.3, samples=48, ground=True):
    """köşe AO'su"""
    sc = reset(); w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = dist; sc.cycles.samples = samples; o = to_bl(d, mats=False); o.data.materials.append(bpy.data.materials.new('x'))
    if ground: bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -.01)); g = bpy.context.object; g.data.materials.append(bpy.data.materials.new('g')); g.select_set(False)
    P = d['P'][:, [0, 2, 1]] * (1, -1, 1); N = d['N'][:, [0, 2, 1]] * (1, -1, 1); o.data.normals_split_custom_set_from_vertices(N.astype(np.float32)); bpy.context.view_layer.objects.active = o; o.select_set(True); o.data.color_attributes.active_color = o.data.color_attributes['ao']; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); n = len(P); v = np.zeros(n * 4, np.float32); o.data.color_attributes['ao'].data.foreach_get('color', v); d['AO'] = np.clip(v[::4], 0, 1); return d
def studio(sc, sun=3.4, sky=(.55, .68, .9), skys=.75, transparent=True, dirv=(-.5, .35, 1.0)):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (*sky, 1); bg.inputs[1].default_value = skys; l = bpy.data.lights.new('s', 'SUN'); l.energy = sun; l.angle = .06; l.color = (1, .92, .78); so = bpy.data.objects.new('s', l); so.rotation_euler = Vector(dirv).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(so); sc.render.film_transparent = transparent; sc.view_settings.view_transform = 'AgX' if False else 'Standard'
def camera(sc, target, dist, yaw=.7, pitch=.75, fov=.5, ortho=None):
    c = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', c); d = Vector((math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), math.sin(pitch))); co.location = Vector(target) + d * dist; co.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); c.angle = fov
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    sc.collection.objects.link(co); sc.camera = co; return co
def shot(path, w, h): sc = bpy.context.scene; sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
