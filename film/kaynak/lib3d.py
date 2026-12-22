"""Film sahneleri için yordamsal 3B yapı taşları (Blender / Cycles).
Hiçbir insan figürü üretilmez: yalnızca manzara, yapı, bitki, deve."""
import bpy, math, random
import numpy as np
from mathutils import Vector

FOG = {"color": (.05, .07, .12), "dist": 400.0, "on": True}

# ---------------------------------------------------------------- gürültü
def _hash(ix, iy, seed):
    n = (ix * 374761393 + iy * 668265263 + seed * 974711) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFF) / float(0xFFFFFF)

def vnoise(x, y, seed=0):
    x = np.asarray(x, float); y = np.asarray(y, float)
    ix = np.floor(x).astype(np.int64); iy = np.floor(y).astype(np.int64)
    fx = x - ix; fy = y - iy
    u = fx*fx*fx*(fx*(fx*6-15)+10); v = fy*fy*fy*(fy*(fy*6-15)+10)
    a = _hash(ix, iy, seed); b = _hash(ix+1, iy, seed)
    c = _hash(ix, iy+1, seed); d = _hash(ix+1, iy+1, seed)
    return (a + (b-a)*u) * (1-v) + (c + (d-c)*u) * v

def fbm(x, y, oct=6, seed=0, lac=2.03, gain=.5):
    s = 0; a = 1; t = 0
    for i in range(oct):
        s = s + a * vnoise(x, y, seed + i*17); t += a
        x = x*lac + 13.7; y = y*lac - 7.3; a *= gain
    return s / t

def ridged(x, y, oct=7, seed=0, lac=2.07, gain=.52):
    s = 0; a = 1; t = 0; w = 1
    for i in range(oct):
        n = 1 - np.abs(2*vnoise(x, y, seed + i*31) - 1); n = n*n
        s = s + a * n * w; w = np.clip(n*1.6, 0, 1); t += a
        x = x*lac + 3.1; y = y*lac + 9.2; a *= gain
    return s / t

def smooth(a, b, x):
    t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)

# ---------------------------------------------------------------- malzeme
def mat(name, base, base2=None, scale=1.0, rough=.95, bump=.3, bscale=None,
        emit=None, estr=0, spec=.15, detail=4, coords='Object', wave=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    p = N['Principled BSDF']; out = N['Material Output']
    p.inputs['Roughness'].default_value = rough
    if 'Specular IOR Level' in p.inputs: p.inputs['Specular IOR Level'].default_value = spec
    tc = N.new('ShaderNodeTexCoord')
    if base2 is not None:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = .62
        L.new(tc.outputs[coords], n.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .33; r.color_ramp.elements[1].position = .68
        r.color_ramp.elements[0].color = (*base, 1); r.color_ramp.elements[1].color = (*base2, 1)
        L.new(n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0], r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
    else:
        p.inputs['Base Color'].default_value = (*base, 1)
    if bump:
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = bscale or scale*6
        n2.inputs['Detail'].default_value = 5; n2.inputs['Roughness'].default_value = .6
        L.new(tc.outputs[coords], n2.inputs['Vector'])
        h = n2.outputs['Fac'] if 'Fac' in n2.outputs else n2.outputs[0]
        b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .3
        if wave:
            wv = N.new('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = wave[0]
            wv.inputs['Distortion'].default_value = wave[1]; wv.inputs['Detail'].default_value = 3
            wv.bands_direction = wave[2]
            L.new(tc.outputs[coords], wv.inputs['Vector'])
            ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = wave[3]
            L.new(wv.outputs['Fac'] if 'Fac' in wv.outputs else wv.outputs[1], ad.inputs[0]); L.new(h, ad.inputs[2]); h = ad.outputs[0]
        L.new(h, b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    if emit is not None:
        p.inputs['Emission Color'].default_value = (*emit, 1); p.inputs['Emission Strength'].default_value = estr
    if FOG['on']:
        cd = N.new('ShaderNodeCameraData'); e = N.new('ShaderNodeMath'); e.operation = 'DIVIDE'; e.inputs[1].default_value = -FOG['dist']
        L.new(cd.outputs['View Distance'], e.inputs[0])
        ex = N.new('ShaderNodeMath'); ex.operation = 'EXPONENT'; L.new(e.outputs[0], ex.inputs[0])
        iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(ex.outputs[0], iv.inputs[1])
        lp = N.new('ShaderNodeLightPath'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
        L.new(iv.outputs[0], mu.inputs[0]); L.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
        em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (*FOG['color'], 1)
        mx = N.new('ShaderNodeMixShader'); L.new(mu.outputs[0], mx.inputs[0]); L.new(p.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], out.inputs['Surface'])
    return m

# ---------------------------------------------------------------- ağ (mesh)
def mesh(name, verts, faces, material=None, smooth_=False, layer='mid'):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], faces); me.update()
    if smooth_: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    o['layer'] = layer; return o

def inst(o, loc, rot=0, s=1, layer=None, tilt=(0, 0)):
    c = bpy.data.objects.new(o.name, o.data); bpy.context.scene.collection.objects.link(c)
    c.location = loc; c.rotation_euler = (tilt[0], tilt[1], rot); c.scale = (s, s, s) if not hasattr(s, '__len__') else s
    c['layer'] = layer or o['layer']; return c

def terrain(name, fn, x0, x1, y0, y1, nx, ny, material, layer='mid', warp=1.0):
    """fn(X,Y)->Z. warp>1: kameraya yakın bölgede sık örnekleme."""
    xs = np.linspace(x0, x1, nx); ys = y0 + (y1-y0)*np.linspace(0, 1, ny)**warp
    X, Y = np.meshgrid(xs, ys); Z = fn(X, Y)
    co = np.stack([X, Y, Z], -1).reshape(-1, 3).astype(np.float32)
    i = np.arange((ny-1)*(nx-1)).reshape(ny-1, nx-1); a = (i + np.arange(ny-1)[:, None]).ravel()
    q = np.stack([a, a+1, a+nx+1, a+nx], -1).astype(np.int32)
    me = bpy.data.meshes.new(name); me.vertices.add(len(co)); me.vertices.foreach_set('co', co.ravel())
    me.loops.add(q.size); me.loops.foreach_set('vertex_index', q.ravel())
    me.polygons.add(len(q)); me.polygons.foreach_set('loop_start', np.arange(0, q.size, 4, dtype=np.int32))
    me.polygons.foreach_set('use_smooth', np.ones(len(q), bool)); me.update(calc_edges=True)
    me.materials.append(material)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o['layer'] = layer
    return o

def lathe(name, prof, seg=48, material=None, layer='mid', smooth_=True):
    v = []; f = []
    for r, z in prof:
        for k in range(seg):
            a = 2*math.pi*k/seg; v.append((r*math.cos(a), r*math.sin(a), z))
    for i in range(len(prof)-1):
        for k in range(seg):
            f.append((i*seg+k, i*seg+(k+1) % seg, (i+1)*seg+(k+1) % seg, (i+1)*seg+k))
    return mesh(name, v, f, material, smooth_, layer)

def boxes(name, L, material, layer='mid'):
    """L: (cx,cy,z0,sx,sy,sz,rot) kutuları tek ağda birleştir."""
    v = []; f = []
    for cx, cy, z, sx, sy, sz, r in L:
        b = len(v); c, s = math.cos(r), math.sin(r)
        for dz in (0, sz):
            for dx, dy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                x, y = dx*sx/2, dy*sy/2; v.append((cx + x*c - y*s, cy + x*s + y*c, z+dz))
        f += [(b, b+3, b+2, b+1), (b+4, b+5, b+6, b+7)] + [(b+i, b+(i+1) % 4, b+4+(i+1) % 4, b+4+i) for i in range(4)]
    return mesh(name, v, f, material, False, layer)

# ---------------------------------------------------------------- Kâbe
def kaaba(loc=(0, 0, 0), rot=0, cloth=None, stone=None, band=None, door=None, layer='mid', modern=False):
    """Yaklaşık gerçek ölçü: 12.8 x 11 x 13.1 m, siyah örtü, alçak taş kaide."""
    n = 60; objs = []
    v = []; f = []
    sx, sy, h = 6.4, 5.5, 13.1
    pts = [(-sx, -sy, 1, 0, 0, -1), (sx, -sy, 0, 1, 1, 0), (sx, sy, -1, 0, 0, 1), (-sx, sy, 0, -1, -1, 0)]
    m = 40
    for (px, py, dx, dy, nx, ny) in pts:
        L = 2*sx if dx else 2*sy; b = len(v)
        for j in range(m+1):
            for i in range(n+1):
                u = i/n; z = j/m
                e = min(u, 1-u)*n
                fold = (.09*math.sin(u*L*3.1+px) + .05*math.sin(u*L*7.3+1.7)) * (1-z)**.8 * min(1, e/3)
                v.append((px + dx*u*L + nx*fold, py + dy*u*L + ny*fold, .9 + z*(h-.9)))
        for j in range(m):
            for i in range(n):
                a = b + j*(n+1)+i; f.append((a, a+1, a+n+2, a+n+1))
    b = len(v); v += [(-sx, -sy, h), (sx, -sy, h), (sx, sy, h), (-sx, sy, h)]; f.append((b, b+1, b+2, b+3))
    objs.append(mesh('kaaba', v, f, cloth, True, layer))
    objs.append(boxes('kaide', [(0, 0, 0, 2*sx+1.0, 2*sy+1.0, .55, 0), (0, 0, .55, 2*sx+.6, 2*sy+.6, .4, 0)], stone, layer))
    if door: objs.append(boxes('kapi', [(-sx+3.2, -sy-.06, 2.2, 1.9, .25, 3.2, 0)], door, layer))
    if band: objs.append(boxes('kusak', [(0, 0, 9.1, 2*sx+.12, 2*sy+.12, .95, 0)], band, layer))
    e = bpy.data.objects.new('kaaba_root', None); bpy.context.scene.collection.objects.link(e)
    e.location = loc; e.rotation_euler = (0, 0, rot); e['layer'] = layer
    for o in objs: o.parent = e
    return e

# ---------------------------------------------------------------- kerpiç evler
def houses(spots, clay, dark, lit, wood, rnd, layer='mid', lit_p=.4, big=1.0):
    walls, holes, lights, beams = [], [], [], []
    for (x, y, z) in spots:
        r = rnd.uniform(-.25, .25) + rnd.choice([0, math.pi/2]); w = rnd.uniform(5, 9)*big; d = rnd.uniform(5, 8)*big; h = rnd.choice([3.2, 3.6, 5.8, 6.4])*big
        t = .35; walls.append((x, y, z-3, w, d, h+3, r))
        c, s = math.cos(r), math.sin(r)
        P = lambda a, b: (x + a*c - b*s, y + a*s + b*c)
        for a, b, ww, dd in ((0, -d/2+t/2, w, t), (0, d/2-t/2, w, t), (-w/2+t/2, 0, t, d), (w/2-t/2, 0, t, d)):
            px, py = P(a, b); walls.append((px, py, z+h, ww+.02, dd+.02, rnd.uniform(.5, .8), r))
        if rnd.random() < .45:
            px, py = P(rnd.uniform(-w/5, w/5), rnd.uniform(0, d/5)); walls.append((px, py, z+h, w*.5, d*.5, 2.4*big, r))
        for side in range(4):
            L = w if side % 2 == 0 else d; off = (d if side % 2 == 0 else w)/2
            for fl in range(1 if h < 5*big else 2):
                for k in range(rnd.choice([1, 2, 2, 3])):
                    a = rnd.uniform(-L/2+1, L/2-1); zz = z + 1.5*big + fl*2.6*big
                    q = [(a, -off), (off, a), (a, off), (-off, a)][side]; px, py = P(*q)
                    rr = r + (math.pi/2 if side % 2 else 0)
                    (lights if rnd.random() < lit_p else holes).append((px, py, zz, .62*big, .12, .85*big, rr))
            if side == 0:
                px, py = P(rnd.uniform(-w/4, w/4), -off); holes.append((px, py, z, 1.1*big, .14, 2.1*big, r))
            nb = int(L/1.1)
            for k in range(nb):
                a = -L/2 + (k+.5)*L/nb; q = [(a, -off-.25), (off+.25, a), (a, off+.25), (-off-.25, a)][side]
                px, py = P(*q); beams.append((px, py, z+h-.45, .16, .6, .16, r + (math.pi/2 if side % 2 else 0)))
    boxes('ev', walls, clay, layer);
    if holes: boxes('pencere', holes, dark, layer)
    if lights: boxes('isik', lights, lit, layer)
    boxes('hatil', beams, wood, layer)

# ---------------------------------------------------------------- hurma ağacı
def palm(name, bark, leaf, rnd, h=9, layer='mid'):
    v = []; f = []; seg = 10; n = 26; bend = rnd.uniform(-.9, .9); bend2 = rnd.uniform(-.5, .5)
    top = None
    for i in range(n+1):
        t = i/n; cx = bend*t*t; cy = bend2*t*t; z = h*t
        r = (.30 - .1*t + (.12 if i == 0 else 0)) * (1 + (.13 if i % 2 else -.05))
        for k in range(seg):
            a = 2*math.pi*k/seg + i*.3; v.append((cx+r*math.cos(a), cy+r*math.sin(a), z))
        top = Vector((cx, cy, z))
    for i in range(n):
        for k in range(seg): f.append((i*seg+k, i*seg+(k+1) % seg, (i+1)*seg+(k+1) % seg, (i+1)*seg+k))
    nb = len(f)
    fr = 34
    for q in range(fr):
        az = q*2.39996 + rnd.uniform(-.1, .1); el = 1.25 - 1.75*(q/fr) + rnd.uniform(-.1, .1); L = rnd.uniform(3.2, 4.2)
        p = top.copy(); d = Vector((math.cos(az)*math.cos(el), math.sin(az)*math.cos(el), math.sin(el))); m = 26; st = L/m; pts = []
        for i in range(m+1):
            pts.append((p.copy(), d.copy())); p = p + d*st; d = (d + Vector((0, 0, -.052 - .03*i/m))).normalized()
        for i in range(1, m):
            p, d = pts[i]; t = i/m; side = d.cross(Vector((0, 0, 1))).normalized(); upv = side.cross(d).normalized()
            l = .95*math.sin(math.pi*min(1, .18+t*.86))**.7
            for s in (-1, 1):
                e = p + side*s*l*.82 + d*l*.5 + Vector((0, 0, -.22*l)) + upv*.12*l; w = d*.045
                b = len(v); v += [tuple(p-w), tuple(p+w), tuple(e)]; f.append((b, b+1, b+2))
        for i in range(m):
            p, d = pts[i]; p2, _ = pts[i+1]; side = d.cross(Vector((0, 0, 1))).normalized()*.028*(1-i/m*.7)
            b = len(v); v += [tuple(p-side), tuple(p+side), tuple(p2+side), tuple(p2-side)]; f.append((b, b+1, b+2, b+3))
    o = mesh(name, v, f, bark, False, layer); o.data.materials.append(leaf)
    mi = [0]*nb + [1]*(len(f)-nb); o.data.polygons.foreach_set('material_index', mi)
    return o

# ---------------------------------------------------------------- çadır
def tent(name, cloth, wood, rnd, layer='mid', L=8, W=5, H=2.5):
    nx, ny = 40, 24; v = []; f = []
    poles = [(-L*.3, 0), (0, 0), (L*.3, 0)]
    for j in range(ny+1):
        for i in range(nx+1):
            x = (i/nx-.5)*L; y = (j/ny-.5)*W
            z = 0
            for px, py in poles: z = max(z, H*(1 - .42*abs(x-px)/(L*.2) * .5 - (abs(y-py)/(W*.5))**.85*.78))
            z = max(.35 if y > 0 else .9, z) - .1*math.sin(x*2.2)*abs(y)/W; v.append((x, y, z))
    for j in range(ny):
        for i in range(nx): a = j*(nx+1)+i; f.append((a, a+1, a+nx+2, a+nx+1))
    b = len(v)  # arka ve yan perdeler
    for i in range(nx+1):
        a = ny*(nx+1)+i; x, y, z = v[a]; v.append((x, y+.25, 0))
    for i in range(nx): a = ny*(nx+1)+i; f.append((a, a+1, b+i+1, b+i))
    for sx in (0, nx):
        b = len(v)
        for j in range(ny+1): x, y, z = v[j*(nx+1)+sx]; v.append((x*1.02, y, 0))
        for j in range(ny): a = j*(nx+1)+sx; f.append((a, a+nx+1, b+j+1, b+j))
    o = mesh(name, v, f, cloth, True, layer); return o

# ---------------------------------------------------------------- kaya
def rock(name, material, seed, layer='mid', r=1.0, sub=5, amp=.55):
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1)
    co = np.array([w.co[:] for w in bm.verts]);
    n = fbm(co[:, 0]*1.3+co[:, 2]*.9+seed*5, co[:, 1]*1.3-co[:, 2]*1.1+seed*3, 6, seed)
    q = ridged(co[:, 0]*1.1+seed, co[:, 1]*1.1+co[:, 2]*1.4, 5, seed+9)
    k = r*(1 + amp*(n-.5)*2 + .25*(q-.4));
    # düz kırılma yüzleri
    rs = np.random.RandomState(seed)
    for _ in range(9):
        d = rs.normal(size=3); d /= np.linalg.norm(d); lim = r*rs.uniform(.62, .92); proj = (co*d).sum(1)*k
        k = np.where(proj > lim, k*lim/np.maximum(proj, 1e-6)*.97 + k*.03, k)
    for w, kk in zip(bm.verts, k): w.co *= float(kk)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    me.materials.append(material); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o['layer'] = layer
    return o

# ---------------------------------------------------------------- sahne
def reset(fog_color, fog_dist, world, wstr=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    FOG['color'] = fog_color; FOG['dist'] = fog_dist
    s = bpy.context.scene; s.render.engine = 'CYCLES'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree; N = nt.nodes; L = nt.links
    # dikey gökyüzü geçişi: world = [(z, renk), ...]
    g = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], sp.inputs[0])
    r = N.new('ShaderNodeValToRGB'); el = r.color_ramp.elements
    mp = N.new('ShaderNodeMapRange'); mp.inputs[1].default_value = -1; mp.inputs[2].default_value = 1; L.new(sp.outputs[2], mp.inputs[0]); L.new(mp.outputs[0], r.inputs[0])
    while len(el) < len(world): el.new(.5)
    for e, (z, c) in zip(el, world): e.position = (z+1)/2; e.color = (*c, 1)
    L.new(r.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = wstr
    s.view_settings.view_transform = 'AgX'
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2; s.cycles.glossy_bounces = 1; s.cycles.transparent_max_bounces = 4
    s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05; s.cycles.sample_clamp_indirect = 4
    s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.render.use_persistent_data = True
    return s

def sun(direction, color, strength, angle=.01):
    d = bpy.data.lights.new('sun', 'SUN'); d.color = color; d.energy = strength; d.angle = angle
    o = bpy.data.objects.new('sun', d); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler(); return o

def point(loc, color, power, r=.3):
    d = bpy.data.lights.new('pt', 'POINT'); d.color = color; d.energy = power; d.shadow_soft_size = r
    o = bpy.data.objects.new('pt', d); bpy.context.scene.collection.objects.link(o); o.location = loc; return o

def camera(loc, look, lens=35):
    c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_end = 20000; c.clip_start = .05
    o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(look)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o

def project(p):
    from bpy_extras.object_utils import world_to_camera_view
    bpy.context.view_layer.update()
    v = world_to_camera_view(bpy.context.scene, bpy.context.scene.camera, Vector(p)); return [round(v.x, 4), round(1-v.y, 4), round(v.z, 2)]

def render(name, layers, outdir, width=2240, samples=32, exposure=0, look=None):
    s = bpy.context.scene; s.render.resolution_x = width; s.render.resolution_y = int(width*9/16); s.cycles.samples = samples
    s.view_settings.exposure = exposure
    if look: s.view_settings.look = look
    for l in layers:
        for o in s.objects:
            if o.type == 'MESH': o.visible_camera = (o.get('layer', 'mid') == l)
        s.render.filepath = f'{outdir}/{name}_{l}.png'; bpy.ops.render.render(write_still=True)
