"""Kumandan portreleri: Blender/Cycles ile stilize büstler. kullanım: python portre.py [kimlik...] [--on]"""
import bpy, bmesh, sys, math, os, random
from math import pi, sin, cos, radians
from mathutils import Vector, Matrix, noise
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../varlik/portre'); os.makedirs(KOK, exist_ok=True)
def rgb(h): h = h.lstrip('#'); return tuple((int(h[i:i+2], 16)/255)**2.2 for i in (0, 2, 4))
_m = {}
def mat(c, tur='mat', **k):
    an = (c, tur, tuple(k.items()))
    if an in _m: return _m[an]
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb(c), 1)
    nt = m.node_tree
    if tur == 'ten':
        b.inputs['Roughness'].default_value = .48; b.inputs['Subsurface Weight'].default_value = .18; b.inputs['Subsurface Radius'].default_value = (.12, .04, .02); b.inputs['Specular IOR Level'].default_value = .4
    elif tur == 'metal':
        b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = k.get('p', .28)
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 9; r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = k.get('p', .28)-.08; r.inputs[4].default_value = k.get('p', .28)+.16; nt.links.new(n.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
    elif tur == 'kumas':
        b.inputs['Roughness'].default_value = .85; b.inputs['Sheen Weight'].default_value = .5; b.inputs['Sheen Roughness'].default_value = .4
        w = nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value = 120; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; nt.links.new(w.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    elif tur == 'kil':
        b.inputs['Roughness'].default_value = .55; b.inputs['Specular IOR Level'].default_value = .35
        t = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = k.get('s', (26, 26, 3)); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 4
        cr = nt.nodes.new('ShaderNodeValToRGB'); q = rgb(c); cr.color_ramp.elements[0].color = (q[0]*.45, q[1]*.45, q[2]*.45, 1); cr.color_ramp.elements[1].color = (min(1, q[0]*1.7), min(1, q[1]*1.7), min(1, q[2]*1.7), 1); cr.color_ramp.elements[0].position = .32; cr.color_ramp.elements[1].position = .72
        bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .55; bu.inputs['Distance'].default_value = .03
        nt.links.new(t.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], n.inputs['Vector']); nt.links.new(n.outputs[0], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs['Base Color']); nt.links.new(n.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    elif tur == 'kurk':
        b.inputs['Roughness'].default_value = .9; b.inputs['Sheen Weight'].default_value = .8
    elif tur == 'goz': b.inputs['Roughness'].default_value = .06; b.inputs['Coat Weight'].default_value = 1
    elif tur == 'isikli': b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = 2
    elif tur == 'tas': b.inputs['Roughness'].default_value = .08; b.inputs['Transmission Weight'].default_value = .35; b.inputs['Emission Color'].default_value = (*rgb(c), 1); b.inputs['Emission Strength'].default_value = .35
    elif tur == 'zincir':
        b.inputs['Metallic'].default_value = .95; b.inputs['Roughness'].default_value = .38; v = nt.nodes.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 34; v.feature = 'DISTANCE_TO_EDGE'; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .9; bu.inputs['Distance'].default_value = .02; nt.links.new(v.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    elif tur == 'pul':
        b.inputs['Metallic'].default_value = .9; b.inputs['Roughness'].default_value = .34; t = nt.nodes.new('ShaderNodeTexCoord'); br = nt.nodes.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 7; br.inputs['Mortar Size'].default_value = .035; br.inputs['Brick Width'].default_value = .32; br.inputs['Row Height'].default_value = .4; mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (pi/2, 0, 0)
        q = rgb(c); br.inputs['Color1'].default_value = (*q, 1); br.inputs['Color2'].default_value = (q[0]*.8, q[1]*.8, q[2]*.8, 1); br.inputs['Mortar'].default_value = (.02, .015, .01, 1); bu = nt.nodes.new('ShaderNodeBump'); bu.invert = True; bu.inputs['Strength'].default_value = .8; bu.inputs['Distance'].default_value = .03
        nt.links.new(t.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], br.inputs[0]); nt.links.new(br.outputs[0], b.inputs['Base Color']); nt.links.new(br.outputs[1], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    else: b.inputs['Roughness'].default_value = k.get('p', .5)
    _m[an] = m; return m

def nesne(bm, m, sub=0, duz=False, kal=0):
    me = bpy.data.meshes.new('n'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('n', me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth = not duz
    if kal: s = o.modifiers.new('k', 'SOLIDIFY'); s.thickness = kal; s.offset = 0
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return o
def kure(x, y, z, r, m, s=(1, 1, 1), don=(0, 0, 0), sub=0, seg=32):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg//2, radius=r); bmesh.ops.scale(bm, vec=s, verts=bm.verts); o = nesne(bm, m, sub); o.location = (x, y, z); o.rotation_euler = don; return o
def torna(prof, m, n=40, sx=1, sy=1, yer=(0, 0, 0), don=(0, 0, 0), sub=1, a0=0, a1=2*pi, kal=0, f=None):
    """prof [(r,z)]; f(aci,r,z)->(r,z) bozma"""
    bm = bmesh.new(); tam = abs(a1-a0-2*pi) < 1e-3; V = []; nn = n if tam else n+1
    for (r, z) in prof:
        h = []
        for i in range(nn):
            t = a0+(a1-a0)*i/n; rr, zz = f(t, r, z) if f else (r, z); h.append(bm.verts.new((rr*cos(t)*sx, rr*sin(t)*sy, zz)))
        V.append(h)
    for a, b in zip(V, V[1:]):
        for i in range(n): j = (i+1) % nn; bm.faces.new((a[i], a[j], b[j], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); o = nesne(bm, m, sub, kal=kal); o.location = yer; o.rotation_euler = don; return o
def boru(pts, r, m, r2=None, n=10, sub=1, yas=1):
    bm = bmesh.new(); P = [Vector(p) for p in pts]; V = []; k = len(P)
    for i, p in enumerate(P):
        d = (P[min(i+1, k-1)]-P[max(i-1, 0)]).normalized(); u = d.cross(Vector((0, 0, 1)));
        if u.length < .01: u = d.cross(Vector((0, 1, 0)))
        u.normalize(); w = u.cross(d); t = i/(k-1); rr = r if r2 is None else r+(r2-r)*t; rr = rr(t) if callable(rr) else rr
        V.append([bm.verts.new(p+(u*cos(2*pi*j/n)*rr+w*sin(2*pi*j/n)*rr*yas)) for j in range(n)])
    for a, b in zip(V, V[1:]):
        for j in range(n): q = (j+1) % n; bm.faces.new((a[j], a[q], b[q], b[j]))
    bm.faces.new(V[0][::-1]); bm.faces.new(V[-1]); return nesne(bm, m, sub)
def levha(pts, m, kal=.03, sub=2, egim=None):
    """pts: satırlar halinde nokta ızgarası"""
    bm = bmesh.new(); V = [[bm.verts.new(p) for p in s] for s in pts]
    for a, b in zip(V, V[1:]):
        for i in range(len(a)-1): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    o = nesne(bm, m, sub, kal=kal); return o

ALTIN = '#e0a336'; CELIK = '#b4bcc8'; KOYUC = '#59616d'; TUNC = '#a8703a'
# yüz: baş merkezi (0,0,0), -y öne bakar, yarıçap ~1
def birlestir(L, m, vox=.03, yum=10):
    """parçaları voksel ağla tek yumuşak yüzey yapar"""
    dg = bpy.context.evaluated_depsgraph_get(); bm = bmesh.new()
    for o in L:
        e = o.evaluated_get(dg); me = e.to_mesh(); me.transform(o.matrix_world if o.matrix_world != Matrix() else Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)); bm.from_mesh(me); e.to_mesh_clear()
    for o in L: bpy.data.objects.remove(o)
    o = nesne(bm, m); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True; y = o.modifiers.new('y', 'SMOOTH'); y.factor = .5; y.iterations = yum; return o
def kapak(X, Y, Z, r, ust, alt, m, q, eg=0):
    """göz kapağı: x ekseni etrafında dönen kabuk, [alt,ust] derece aralığı açık"""
    bm = bmesh.new(); N, M = 20, 15
    for (a0, a1) in ((radians(ust), radians(150)), (radians(-125), radians(alt))):
        V = []
        for i in range(N+1):
            f = pi*(i/N); s_ = []
            for j in range(M+1):
                a = a0+(a1-a0)*j/M; k = sin(f)
                if a0 > 0 and j < 5: a += radians(eg)*q*cos(f)*(1-j/5)
                s_.append(bm.verts.new((-r*1.10*cos(f), -r*.86*k*cos(a), r*k*sin(a))))
            V.append(s_)
        for A, B in zip(V, V[1:]):
            for j in range(M): bm.faces.new((A[j], A[j+1], B[j+1], B[j]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4); o = nesne(bm, m, 1, kal=.030); o.location = (X, Y, Z); o.rotation_euler = (0, 0, q*.20); return o
def bas(d):
    ten = mat(d['ten'], 'ten'); kadin = d.get('kadin'); G = .97 if not kadin else .90; L = []
    cene = d.get('cene', 1.0)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1)
    def gz_(p, c, r): return math.exp(-((p[0]-c[0])**2+(p[1]-c[1])**2+(p[2]-c[2])**2)/(2*r*r))
    for v in bm.verts:
        x, y, z = v.co; t = max(0, -z); g_ = (.09 if not kadin else .24)*t**1.6
        zz = z*(1.10 if z < 0 else 1.02); yy = y*(1-.06*t)*(.94 if y < 0 else 1); xx = x*G*(1-g_); q_ = 1 if x > 0 else -1; P_ = (abs(xx), yy, zz)
        w = gz_(P_, (0, -.55, -.98), .24); yy -= w*(.13 if not kadin else .15); zz -= w*(.05 if not kadin else .07)           # çene ucu
        w = gz_(P_, (.60, -.30, -.72), .26); xx += q_*w*(.085*cene if not kadin else .0)                                       # çene köşesi
        w = gz_(P_, (.54, -.70, -.16), .20); xx += q_*w*.045; yy -= w*(.045 if not kadin else .055)                            # elmacık
        w = gz_(P_, (.52, -.68, -.52), .20); xx -= q_*w*(.03 if not kadin else .045); yy += w*.02                                 # yanak çukuru
        w = gz_(P_, (.33, -.86, .36), .17); yy -= w*(.055 if not kadin else .02)                                               # kaş kemeri
        w = gz_(P_, (.36, -.86, .06), .17); yy += w*.05                                                                        # göz çukuru
        v.co = (xx, yy, zz)
    L.append(nesne(bm, ten, 1))
    b = d.get('burun', 1.0)*(.76 if kadin else 1.0)
    L.append(boru([(0, -.80, .26), (0, -.96, .06), (0, -1.10-.06*(b-1), -.12), (0, -1.12-.04*b, -.24)], .10*b, ten, .125*b, 12, 1)); L.append(kure(0, -1.08-.03*b, -.25, .135*b, ten, (1, .95, .88)))
    for q in (-1, 1): L.append(kure(q*.115*b, -1.00, -.27, .095*b, ten, (1, 1.15, .85)))
    for q in (-1, 1): L.append(kure(q*.985*G, .06, -.02, .21, ten, (.42, .78, 1.15), (0, 0, q*.35)))
    torna([(.60, -1.95), (.50, -1.6), (.47, -1.3), (.50, -.8), (.55, -.4)] if not kadin else [(.46, -1.95), (.37, -1.6), (.34, -1.3), (.37, -.8), (.42, -.4)], ten, 32, 1, 1, (0, .16, 0))
    birlestir(L, ten)
    for q in (-1, 1): kure(q*1.045*G, .01, -.03, .11, mat('#c07a5c', 'ten'), (.3, .7, 1.1), (0, 0, q*.35))
    gz = d.get('goz', '#4a2f1c'); kis = d.get('kisik', .0); cat = d.get('catik', .5); al = d.get('agiz', 0)
    for q in (-1, 1):
        X, Y, Z, R = q*.36, -.735, .06, .225 if not kadin else .235
        kure(X, Y, Z, R, mat('#fbf8f3', 'goz'), (1.06, .82, 1), (0, 0, q*.20)); ix, iy = X-q*.028, Y-R*.80
        kure(ix, iy+.030, Z, .128, mat(gz, 'goz'), (1, .42, 1)); kure(ix, iy-.006, Z, .068, mat('#0a0605', 'goz'), (1, .40, 1)); kure(ix-.045, iy-.030, Z+.055, .030, mat('#ffffff', 'isikli'))
        kapak(X, Y, Z, R*1.075, 34-24*kis-7*cat*(not kadin), -40+20*kis+8*al, ten, q, 13*cat-(5 if kadin else 0))
        kc = d.get('kas', d.get('sac', '#2a1a10')); kk = d.get('kasK', 1.0)*(.55 if kadin else 1.08); zb = .385-.02*kis
        boru([(q*.12, -.985, zb-.085*cat), (q*.27, -1.0, zb+.02-.02*cat), (q*.45, -.925, zb+.055), (q*.62, -.77, zb-.03)], lambda t: .062*kk*(1-.72*t**2), mat(kc, 'kil', s=(9, 9, 22)), None, 8, 2, .75) if 0 else boru([(q*.12, -.985, zb-.085*cat), (q*.27, -1.0, zb+.02-.02*cat), (q*.45, -.925, zb+.055), (q*.62, -.77, zb-.03)], .064*kk, mat(kc, 'kil', s=(9, 9, 22)), .020*kk, 8, 2, .75)
        if kadin:
            pk = [(-.24, .01, .02), (-.16, -.13, .13), (0, -.185, .175), (.15, -.14, .135), (.27, -.02, .085)]
            boru([(X+q*a_*1.0, Y+b_-.03, Z+c_-.015-.05*kis) for a_, b_, c_ in pk], .014, mat('#140c09'), .026, 8, 2)
    du = d.get('dudak', '#a8564a' if not kadin else '#b8383f')
    boru([(-.23, -.835, -.52+al*.045), (-.11, -.925, -.508), (0, -.945, -.525), (.11, -.925, -.508), (.23, -.835, -.52+al*.045)], .040, mat(du, 'ten'), .040, 10, 2, .8); boru([(-.17, -.86, -.565+al*.03), (0, -.94, -.60), (.17, -.86, -.565+al*.03)], .050, mat(du, 'ten'), .050, 10, 2, .85)
    boru([(-.24, -.86, -.535+al*.05), (0, -.975, -.553), (.24, -.86, -.535+al*.05)], .012, mat('#4a1c18'), .012, 6, 2)
    if d.get('yara'): boru([(.40, -.93, .50), (.44, -.985, .30)], .016, mat('#e0a08e', 'ten'), .012, 6, 1); boru([(.47, -.93, -.14), (.44, -.90, -.42)], .016, mat('#e0a08e', 'ten'), .010, 6, 1)

def sakal(d):
    t = d.get('sakal'); c = d.get('sakalc', d.get('sac', '#2a1a10'))
    if not t: return
    m = mat(c, 'kil'); g = random.Random(d['id'])
    def biyik(k=1, uz=1, kiv=0):
        for q in (-1, 1): boru([(q*.015, -1.015, -.40), (q*.15, -1.03, -.415), (q*.32*uz, -.955, -.48+kiv*.02), (q*.47*uz, -.83, -.55+kiv*.19)], .072*k, m, .014, 10, 2, .85)
    if t == 'biyik': biyik(1.05, 1.05, .8); return
    if t == 'fu': # uzun ince Çin sakalı
        for q in (-1, 1): boru([(q*.03, -1.0, -.37), (q*.17, -.97, -.40), (q*.30, -.86, -.62), (q*.33, -.84, -1.0)], .036, m, .008, 8, 2)
        boru([(0, -.86, -.64), (0, -.93, -.9), (.02, -.92, -1.3), (0, -.86, -1.72)], .10, m, .012, 10, 2); return
    boy = {'kisa': .13, 'orta': .34, 'uzun': .72, 'gur': .55, 'top': .3}[t]; yan = {'top': .0}.get(t, 1)
    # yüze oturan sakal kabuğu
    bm = bmesh.new(); N, M = 40, 12; V = []
    for j in range(M+1):
        s = []
        for i in range(N+1):
            u = -1+2*i/N; a = u*(pi*.53 if yan else .55); f = j/M
            ust = -.30-.12*math.exp(-(u/.30)**2) if yan else -.60
            if yan: ust = -.50+.52*abs(u)**1.5-.16*math.exp(-(u/.20)**2)
            z0 = ust; x0 = sin(a)*.955; y0 = -cos(a)*.935
            gz = max(0, 1-abs(u)**1.8); z1 = -1.02-boy*gz
            z = z0+(z1-z0)*f; k = 1.0
            if z < 0: k = 1.02-.115*max(0, -z)**1.6 if z > -1.05 else .90-.62*min(1, (-z-1.05)/max(.1, boy))
            sis = (.055+.075*sin(pi*min(1, f*1.15)))*(1 if t != 'kisa' else .55)
            r = k+sis+noise.noise(Vector((u*9, f*3, 1.7+g.random()*.0)))*.022
            s.append(bm.verts.new((x0*r, y0*(r*.99)-(.05 if t != 'kisa' else 0)*gz*f, z)))
        V.append(s)
    for a, b in zip(V, V[1:]):
        for i in range(N): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    nesne(bm, m, 2, kal=.05)
    biyik(1.0 if t != 'kisa' else .75, 1.0, d.get('kivrik', 0))
    if d.get('orgu'):
        for q in (-1, 1):
            for i in range(5): kure(q*.2, -.93+.02*i, -1.15-boy*.6-i*.11, .075-.006*i, m, (1, .9, .8))
            kure(q*.2, -.86, -1.15-boy*.6-.56, .06, mat(ALTIN, 'metal'))

def sac(d):
    t = d.get('sacT'); c = d.get('sac', '#2a1a10')
    if not t: return
    m = mat(c, 'kil'); acik = d.get('baslik') in (None, 'bant', 'defne', 'tac', 'nemes')
    def kep(on=.62, ayrik=0):
        if not acik: return
        def f(a, r, z): o_ = max(0, -sin(a)); return r, z+((on+.10)*o_**.8 if z < .1 else 0)
        torna([(.99, -.12), (1.05, .10), (1.045, .45), (.90, .76), (.52, 1.0), (0, 1.085)], m, 48, .985, 1.0, (0, .04, 0), sub=1, f=lambda a, r, z: (r, max(z, -.12+(on+.12)*max(0, -sin(a))**.8)) if z < .7 else (r, z))
        g = random.Random(d['id']); n = 34
        for i in range(n):
            a = 2*pi*i/n+g.uniform(-.05, .05); o_ = max(0, -sin(a)); zz = -.16+(on+.10)*o_**.8+g.uniform(-.05, .05); P = []
            for j in range(6):
                f_ = j/5; z = 1.07+(zz-1.07)*f_**1.35; rr = math.sqrt(max(0, 1.10-(z/1.06)**2*1.02)) if z > 0 else 1.05; dn = a+(.35*ayrik*(1-f_)*(1 if cos(a) > 0 else -1)); P.append((cos(dn)*rr*1.0, sin(dn)*rr*1.02+.04, z))
            boru(P, .10, m, .055, 8, 2, .8)
    if t == 'kisa': kep(.52)
    elif t == 'uzun':
        kep(.60, 1)
        g = random.Random(3)
        for q in (-1, 1):
            for i in range(9):
                a = -.15+i*.2; x, y = cos(a)*1.0*q, sin(a)*1.0+.02; dz = g.uniform(-.1, .1); boru([(x*.93, y*.95, .45), (x*1.03, y*1.03, -.1), (x*1.06, y*1.1, -.75), (x*(.98 if i > 1 else 1.02), y*1.12-.05, -1.45+dz), (x*.9, y*1.02-.12, -1.85+dz)], .17, m, .05, 8, 2)
    elif t == 'orgu':
        kep(.62, 1)
        for q in (-1, 1):
            boru([(q*.86, -.12, .2), (q*1.0, -.1, -.35), (q*.95, -.25, -.8)], .15, m, .12, 8, 2)
            for i in range(7): kure(q*(.93-.03*i), -.32-.05*i, -.92-i*.17, .145-.009*i, m, (1, .85, .8), (0, 0, i*.8))
            kure(q*.74, -.64, -2.08, .1, mat(ALTIN, 'metal'), (1, 1, .7))
    elif t == 'topuz': kep(.66); kure(0, .1, 1.18, .27, m, (1, 1, .85)); torna([(.2, .98), (.25, 1.03), (.2, 1.08)], mat(ALTIN, 'metal'), 24, yer=(0, .1, 0)); boru([(-.42, .1, 1.2), (.42, .1, 1.2)], .025, mat(ALTIN, 'metal'), .02)
    elif t == 'misir':
        def f(a, r, z): on = max(0, -sin(a)); return r, z+(.22*on**4 if z < .3 else 0)
        torna([(1.0, -.95), (1.1, -.9), (1.13, -.4), (1.1, .2), (1.02, .6), (.75, .92), (.4, 1.06), (0, 1.1)], m, 56, 1.02, 1.02, (0, .05, 0), a0=pi*-.20, a1=pi*1.20); torna([(1.09, .28), (1.1, .32), (1.04, .58), (.76, .93), (.4, 1.07), (0, 1.11)], m, 40, 1.01, .98, (0, .02, 0))
        for i in range(15): a = pi+pi*(i+.5)/15; boru([(cos(a)*1.06, sin(a)*1.03, .52), (cos(a)*1.08, sin(a)*1.05, .28)], .085, m, .075, 8, 1)

def tuy(x, y, z, m, boy=.9, eg=.2, m2=None):
    boru([(x, y, z), (x+eg*.2, y+.02, z+boy*.5), (x+eg, y+.1, z+boy)], .02, mat('#f3ead6'), .008, 6, 1); bm = bmesh.new(); V = []
    for i in range(9): t = i/8; w = .15*sin(pi*(.12+.86*t))**.8*boy; cx = x+eg*(t**1.6); V.append([bm.verts.new((cx-w, y+.1*t, z+boy*(.12+.9*t)-.04)), bm.verts.new((cx, y+.1*t-.02, z+boy*(.12+.9*t))), bm.verts.new((cx+w, y+.1*t, z+boy*(.12+.9*t)-.04))])
    for a, b in zip(V, V[1:]):
        for i in range(2): bm.faces.new((a[i], a[i+1], b[i+1], b[i]))
    nesne(bm, m, 2, kal=.015)
def sorguc(z, c, c2='#c23a34', y=-.95): kure(0, y, z, .12, mat(c2, 'tas'), (1, .5, 1.25)); torna([(.13, -.03), (.17, 0), (.13, .03)], mat(ALTIN, 'metal'), 28, 1, 1.25, (0, y+.01, z), (pi/2, 0, 0)); [tuy(q*.03, y+.05, z+.1, mat(c, 'kumas'), .75-.12*abs(q), .17*q) for q in (-1, 0, 1)]

def baslik(d):
    t = d.get('baslik'); c = d.get('bc', '#f4efe4'); c2 = d.get('bc2', '#a3202e'); al = mat(ALTIN, 'metal')
    if not t: return
    if t == 'kavuk':
        k = d.get('bk', 1.0); g = random.Random(1); m = mat(c, 'kumas')
        torna([(.85, .25), (.95, .7), (.85, 1.2*k), (.5, 1.5*k), (0, 1.58*k)], mat(c2, 'kumas'), 40)
        for i in range(9): # sarık dolamaları
            f = i/8; a = f*2.4; z = .34+.80*f*k; r = 1.04+.20*sin(pi*min(1, f*1.05+.1)); e = .10*(1 if i % 2 else -1)
            pts = [(cos(q)*r*.97, sin(q)*r+.02, z+e*sin(q+a)) for q in [2*pi*j/28 for j in range(29)]]; boru(pts, .145, m, .145, 10, 1, .8)
        for i in range(4): e = -.5+i*.33; boru([(-.98+.1*i, -.5, .34+.18*i), (-.4+e*.2, -1.13, .56+.15*i), (.4+e*.2, -1.16, .78+.12*i), (.98, -.52, .98+.05*i)], .115, m, .115, 10, 2, .8)
        if d.get('sorguc', 1): sorguc(.80, d.get('tuyc', '#f7f3ea'), d.get('tas', '#c23a34'), -1.24)
    elif t == 'bork': # keçe börk
        torna([(1.0, .16), (1.06, .3), (1.0, .8), (.72, 1.35), (.25, 1.72), (0, 1.76)], mat(c, 'kumas'), 48); kurk_halka(.30, 1.07, .20, d.get('kc', '#5b3d28')); 
        if d.get('sorguc'): sorguc(.62, d.get('tuyc', '#2a78b5'), d.get('tas', '#2a78b5'), -1.12)
    elif t == 'kurkbork': torna([(1.0, .3), (1.05, .7), (.9, 1.1), (.5, 1.32), (0, 1.4)], mat(c, 'kumas'), 48); kurk_halka(.34, 1.1, .26, d.get('kc', '#6b4a30')); kure(0, 0, 1.44, .12, al)
    elif t == 'cicak': # sivri Türk miğferi
        m = mat(d.get('bc', CELIK), 'metal'); torna([(1.02, .18), (1.05, .36), (1.02, .68), (.80, 1.05), (.42, 1.38), (.12, 1.72), (.05, 1.98), (0, 2.12)], m, 48, f=lambda a, r, z: (r*(1+.018*cos(a*16)) if .5 < z < 1.5 else r, z)); torna([(1.03, .16), (1.11, .24), (1.11, .40), (1.03, .47)], al, 48)
        kutu(0, -1.13, .02, .07, .05, .42, al); 
        if d.get('ense', 1): zirhlik(d)
        if d.get('sorguc', 0): sorguc(.72, d.get('tuyc', '#c23a34'), d.get('tas', '#c23a34'), -1.02)
        kure(0, 0, 2.12, .07, al)
    elif t == 'roma':
        m = mat(d.get('bc', ALTIN), 'metal'); torna([(1.02, .22), (1.07, .4), (1.03, .72), (.82, 1.02), (.42, 1.22), (0, 1.28)], m, 48); torna([(1.05, .2), (1.17, .28), (1.05, .40)], al, 48)
        for q in (-1, 1): levha([[(q*.98, -.30, .22), (q*.93, -.62, .24)], [(q*.98, -.33, -.2), (q*.86, -.70, -.12)], [(q*.86, -.42, -.62), (q*.70, -.74, -.52)]], m, .05)
        if d.get('tepe', 1):
            km = mat(c2, 'kil', s=(30, 5, 5)); [boru([(0, 1.0*cos(a), .12+1.12*sin(a)), (0, 1.52*cos(a), .16+1.68*sin(a))], .115, km, .15, 8, 1) for a in [radians(18+i*8) for i in range(19)]]
    elif t == 'defne':
        m = mat('#d9a638', 'metal')
        for q in (-1, 1):
            for i in range(11):
                a = -pi/2+q*(.10+i*.21); p = Vector((cos(a)*1.10, sin(a)*1.13+.02, .56+.05*sin(i*.35))); n_ = Vector((cos(a), sin(a), .15)).normalized(); tg = Vector((-sin(a), cos(a), 0))*q
                for s_ in (-1, 1):
                    yn = (tg*.75+Vector((0, 0, s_*.62))).normalized(); yanx = yn.cross(n_).normalized(); o = kure(0, 0, 0, 1, m, seg=16); o.matrix_world = Matrix.Translation(p+yn*.12+n_*.03)@Matrix((yanx, n_, yn)).transposed().to_4x4()@Matrix.Diagonal((.075, .03, .19, 1))
    elif t == 'tac':
        torna([(1.02, .42), (1.05, .44), (1.05, .70), (1.02, .72)], al, 48); [(boru([(cos(a)*1.03, sin(a)*1.03, .66), (cos(a)*1.10, sin(a)*1.10, 1.02)], .10, al, .03, 8, 1), kure(cos(a)*1.11, sin(a)*1.11, 1.06, .065, mat(d.get('tas', '#c23a34'), 'tas')), kure(cos(a+.31)*1.06, sin(a+.31)*1.06, .57, .06, mat('#2a78b5', 'tas'))) for a in [2*pi*i/10-pi/2 for i in range(10)]]
        if d.get('ic'): torna([(1.0, .5), (.98, .8), (.6, 1.08), (0, 1.15)], mat(c2, 'kumas'), 40)
    elif t == 'nemes': # kraliçe: akbaba/altın bant + yılan
        torna([(1.10, .38), (1.14, .42), (1.14, .54), (1.10, .58)], al, 56, 1.02, 1.0, (0, .04, 0)); boru([(0, -1.13, .5), (0, -1.2, .72), (0, -1.12, .9), (0, -1.24, 1.02), (0, -1.34, .96)], .05, al, .035, 8, 2); kure(0, -1.24, 1.0, .08, al, (.9, 1.2, .8))
        for q in (-1, 1): [boru([(q*(.95+.04*i), -.42+.12*i, .42), (q*(1.08+.03*i), -.42+.12*i, -.2), (q*(1.06+.02*i), -.42+.1*i, -.85)], .035, al if i % 2 else mat('#1f7f9c', 'metal'), .035, 6, 1) for i in range(3)]
    elif t == 'viking':
        m = mat(KOYUC, 'metal'); torna([(1.02, .26), (1.06, .4), (1.02, .72), (.80, 1.02), (.4, 1.22), (0, 1.28)], m, 48); torna([(1.04, .24), (1.13, .31), (1.04, .42)], al, 48); boru([(0, -1.05, .36), (0, -.9, .85), (0, -.4, 1.2), (0, .3, 1.27), (0, .9, .9)], .055, al, .055, 8, 1)
        [boru([(q*.10, -1.12, .24), (q*.42, -1.06, .30), (q*.80, -.78, .24)], .062, al, .035, 8, 2, .6) for q in (-1, 1)]; [levha([[(q*1.02, -.28, .30), (q*.90, -.62, .28)], [(q*1.03, -.30, -.15), (q*.90, -.66, -.10)], [(q*.95, -.36, -.60), (q*.86, -.58, -.55)]], m, .05) for q in (-1, 1)]
        kutu(0, -1.12, .0, .09, .05, .34, al)
    elif t == 'sovalye':
        m = mat(d.get('bc', CELIK), 'metal'); torna([(1.02, .28), (1.05, .5), (1.0, .82), (.72, 1.12), (.35, 1.28), (0, 1.32)], m, 48); zirhlik(d); torna([(1.05, .40), (1.10, .43), (1.10, .66), (1.05, .69)], al, 48)
        [boru([(cos(a)*1.07, sin(a)*1.07, .64), (cos(a)*1.14, sin(a)*1.14, .96)], .09, al, .04, 8, 1) for a in [2*pi*i/8-pi/2 for i in range(8)]]
    elif t == 'kabuto':
        m = mat(c, 'metal'); torna([(1.04, .26), (1.06, .5), (.96, .9), (.6, 1.2), (0, 1.3)], m, 48)
    elif t == 'cinmigfer':
        m = mat(c, 'metal'); torna([(1.03, .24), (1.06, .5), (.97, .86), (.6, 1.14), (.2, 1.3), (.08, 1.5), (0, 1.52)], m, 48); torna([(1.05, .2), (1.13, .29), (1.05, .40)], al, 48); zirhlik(d); [boru([(q*.1, -1.1, .46), (q*.45, -1.18, .72), (q*.72, -1.05, 1.08)], .06, al, .015, 8, 2, .5) for q in (-1, 1)]; kure(0, -1.12, .5, .12, mat('#c23a34', 'tas'), (1, .5, 1)); boru([(0, 0, 1.5), (0, .15, 1.95), (0, .55, 2.1), (0, .85, 1.85)], .13, mat(c2, 'kil'), .03, 10, 2)
    elif t == 'cinsapka': # alim başlığı
        m = mat(c, 'kumas'); torna([(1.0, .32), (1.04, .5), (1.0, .85), (.9, 1.02), (0, 1.05)], m, 40); torna([(.62, .95), (.58, 1.32), (.40, 1.40), (0, 1.42)], m, 40, 1, .8); kutu(0, -1.05, .6, .16, .04, .2, al); kure(0, -1.09, .6, .06, mat('#2f9c7a', 'tas'))
    elif t == 'turban': # Arap/Memlük: zincir üstü küçük sarık + sivri miğfer
        m = mat(c, 'kumas'); torna([(1.0, .3), (1.0, .7), (.72, 1.12), (.3, 1.45), (.06, 1.72), (0, 1.8)], mat(d.get('mc', ALTIN), 'metal'), 48)
        for i in range(5): f = i/4; pts = [(cos(q)*(1.05+.1*sin(pi*f)), sin(q)*(1.07+.1*sin(pi*f)), .30+.42*f+.07*(1 if i % 2 else -1)*sin(q+f*3)) for q in [2*pi*j/28 for j in range(29)]]; boru(pts, .135, m, .135, 10, 1, .85)
        if d.get('ense', 1): zirhlik(d)
        if d.get('ortu'): levha([[(q*.98, .1+.25*j, .35) for j in range(3)] for q in (1,)]+[[(1.08, .1+.25*j, -.6) for j in range(3)], [(1.12, .15+.3*j, -1.5) for j in range(3)]], m, .05); levha([[(-.98, .1+.25*j, .35) for j in range(3)], [(-1.08, .1+.25*j, -.6) for j in range(3)], [(-1.12, .15+.3*j, -1.5) for j in range(3)]], m, .05)
        if d.get('sorguc'): sorguc(.58, d.get('tuyc', '#1f9d92'), d.get('tas', '#1f9d92'), -1.2)
    elif t == 'fes_sarik':
        m = mat(c, 'kumas'); torna([(.93, .3), (.92, .9), (.80, 1.28), (0, 1.34)], mat(c2, 'kumas'), 40); 
        for i in range(4): f = i/3; pts = [(cos(q)*1.08, sin(q)*1.09, .32+.34*f+.07*(1 if i % 2 else -1)*sin(q+f*3)) for q in [2*pi*j/28 for j in range(29)]]; boru(pts, .13, m, .13, 10, 1, .85)
    elif t == 'bant': torna([(1.03, .40), (1.08, .43), (1.08, .58), (1.03, .61)], mat(c, 'kumas') if not d.get('altinbant') else al, 48, .98, 1.02); 
    if t == 'bant' and d.get('tas'): kure(0, -1.12, .50, .09, mat(d['tas'], 'tas'), (1, .5, 1.2)); 
    if t == 'bant' and d.get('tuyc'): tuy(.75, .35, .5, mat(d['tuyc'], 'kumas'), 1.0, .3)
    if t == 'hotoz': # hatun başlığı
        torna([(1.02, .30), (1.08, .4), (1.02, .75), (.78, 1.3), (.5, 1.65), (.42, 1.72), (0, 1.74)], mat(c, 'kumas'), 48); torna([(1.06, .28), (1.13, .34), (1.13, .50), (1.06, .56)], al, 48); [kure(cos(a)*1.12, sin(a)*1.12, .22, .055, al) for a in [-pi/2+(i-6)*.2 for i in range(13)]]; [kure(cos(a)*1.14, sin(a)*1.14, .42, .06, mat(d.get('tas', '#1f9d92'), 'tas')) for a in [-pi/2+(i-2)*.42 for i in range(5)]]
        torna([(.52, 1.62), (.58, 1.70), (.52, 1.78)], al, 40)
        if d.get('ortu'): m = mat(d['ortu'], 'kumas'); [levha([[(q*.80, .05+.3*j, .9) for j in range(3)], [(q*1.12, .02+.35*j, .1) for j in range(3)], [(q*1.16, .0+.4*j, -.8) for j in range(3)], [(q*1.22, -.05+.5*j, -1.7) for j in range(3)]], m, .04) for q in (-1, 1)]
def kutu(x, y, z, sx, sy, sz, m, don=(0, 0, 0), pah=.02):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts); o = nesne(bm, m, 0, True); o.location = (x, y, z); o.rotation_euler = don; b = o.modifiers.new('b', 'BEVEL'); b.width = min(pah, min(sx, sy, sz)*.3); b.segments = 3; return o
def zirhlik(d): # enseden sarkan zincir
    m = mat(d.get('zc', '#a7afba'), 'zincir'); torna([(1.04, .28), (1.08, -.1), (1.06, -.6), (1.10, -1.1), (1.28, -1.55)], m, 48, 1, 1.02, (0, .04, 0), a0=-pi*.17, a1=pi*1.17, kal=.05)
def kurk_halka(z, r, k, c, y=0, n=130, sx=1, sy=1, tohum=1, sar=0):
    g = random.Random(tohum); bm = bmesh.new()
    pts = [(cos(q)*r*sx, sin(q)*r*sy+y, z) for q in [2*pi*j/32 for j in range(33)]]; boru(pts, k*.8, mat(c, 'kurk'), k*.8, 10, 1)
    for i in range(n*9):
        a = g.uniform(0, 2*pi); b = g.uniform(0, 2*pi); o = Vector((cos(a)*r*sx, sin(a)*r*sy+y, z)); d = Vector((cos(a)*cos(b), sin(a)*cos(b), sin(b))); p = o+d*k*.72; ln = k*g.uniform(.45, .85); ud = p+(d+Vector((g.uniform(-.5, .5), g.uniform(-.5, .5), g.uniform(-.7, .2)-sar))).normalized()*ln
        yn = d.cross(Vector((g.random(), g.random(), g.random()))).normalized()*k*.10; v = [bm.verts.new(q) for q in (p-yn, p+yn, ud)]; bm.faces.new(v)
    o = nesne(bm, mat(c, 'kurk'), 0); return o

def beden(d):
    z = d.get('zirh', 'plaka'); c = d.get('zc1', CELIK); k = d.get('kumas', '#8f2433'); al = mat(ALTIN, 'metal'); kadin = d.get('kadin'); G = .86 if kadin else 1
    mk = mat(k, 'kumas'); gz = d.get('zemin', None)
    def govde(m, s=1.0): torna([(.55, -1.38), (.85, -1.48), (1.32, -1.72), (1.50, -2.10), (1.46, -2.8), (1.36, -3.6), (1.4, -4.4)], m, 56, G*s, .66*s, (0, .15, 0))
    def kol_(m, r=.5): [boru([(q*.62*G, .15, -1.86), (q*1.18*G, .15, -2.02), (q*1.60*G, .12, -2.5), (q*1.82*G, .0, -3.3), (q*1.75*G, -.25, -4.2)], r, m, r*.8, 20, 1) for q in (-1, 1)]
    def omuz(m, kat=3, kn=al):
        for q in (-1, 1):
            for i in range(kat): kure(q*(1.42+.10*i)*G, .13, -1.98-.24*i, .60-.02*i, m, (.92, .95, .62), (0, q*(.42+.12*i), 0)); torna([(.555-.02*i, -.02), (.585-.02*i, .015), (.555-.02*i, .05)], kn, 40, .94, .97, (q*(1.42+.10*i)*G+q*.07, .13, -2.10-.24*i), (0, q*(.42+.12*i), 0))
    if z == 'plaka':
        govde(mat(c, 'metal')); kol_(mat('#8d95a1', 'zincir'), .44); omuz(mat(c, 'metal')); torna([(.56, -1.30), (.66, -1.36), (.70, -1.50), (.6, -1.56)], al, 40, 1, .92, (0, .12, 0)); kure(0, -.86, -2.25, .17, mat(d.get('tas', '#c23a34'), 'tas'), (1, .4, 1.2)); torna([(.18, -.03), (.25, 0), (.18, .03)], al, 28, 1, 1.2, (0, -.86, -2.25), (pi/2, 0, 0)); [boru([(q*.16, -.88, -2.2), (q*.6, -.82, -1.98), (q*1.0, -.55, -1.86)], .04, al, .025, 8, 2) for q in (-1, 1)]
    elif z == 'pul': govde(mat(c, 'pul')); kol_(mk, .46); omuz(mat(c, 'pul'), 2); torna([(.55, -1.28), (.68, -1.35), (.72, -1.52), (.6, -1.58)], mat(d.get('yaka', '#6b4426'), 'kumas'), 40, 1, .92, (0, .12, 0)); torna([(.22, 0), (.30, .04), (.22, .08), (0, .1)], al, 32, 1, 1, (0, -.84, -2.3), (pi/2, 0, 0))
    elif z == 'zincir': govde(mat('#9aa2ae', 'zincir')); kol_(mat('#9aa2ae', 'zincir'), .47); torna([(1.44, -1.80), (1.66, -2.15), (1.60, -2.8), (1.48, -3.6), (1.50, -4.4)], mk, 56, .80*G, .69, (0, .13, 0)); torna([(.58, -1.32), (.70, -1.40), (.76, -1.56)], mk, 40, 1, .95, (0, .12, 0))
    elif z == 'kaftan':
        govde(mk); kol_(mk, .54); yk = d.get('yaka', '#f1e3c2'); y2 = mat(yk, 'kumas')
        for q in (-1, 1): boru([(q*.52, -.18, -1.36), (q*.38, -.70, -1.75), (q*.14, -1.0, -2.4), (q*.10, -1.02, -3.4)], .15, y2, .12, 12, 2, .55)
        for i in range(4): boru([(-.34, -1.03, -2.35-i*.34), (0, -1.13, -2.37-i*.34), (.34, -1.03, -2.35-i*.34)], .045, al, .045, 8, 1); kure(0, -1.15, -2.37-i*.34, .075, al)
        ds = d.get('desen')
        if ds: g = random.Random(5); [(kure(x_*G, y_, z_, .13, mat(ds, 'kumas'), (1, .35, 1)), torna([(.15, -.02), (.18, 0), (.15, .02)], al, 20, 1, 1, (x_*G, y_-.01, z_), (pi/2, 0, x_*.5))) for x_, y_, z_ in ((-.72, -.90, -2.2), (.72, -.90, -2.2), (-.80, -.90, -2.95), (.80, -.90, -2.95))]
    elif z == 'roma': govde(mat(c, 'metal')); kol_(mk, .42); omuz(mat(c, 'metal'), 2); [boru([(q*.12, -.98, -2.62), (q*.5, -.93, -2.45), (q*.95, -.70, -2.32)], .05, al, .02, 8, 2) for q in (-1, 1)]; torna([(.55, -1.30), (.68, -1.38), (.6, -1.50)], al, 40, 1, .92, (0, .12, 0)); torna([(.20, 0), (.26, .05), (.18, .09), (0, .11)], al, 32, 1, 1, (0, -.95, -1.98), (pi/2, 0, 0))
    elif z == 'cin': govde(mat(c, 'pul')); kol_(mk, .5); [kure(q*1.46*G, .1, -2.05, .62, al, (.85, .9, .62), (0, q*.45, 0)) for q in (-1, 1)]; kure(0, -.86, -2.45, .30, al, (1, .35, 1)); torna([(.55, -1.28), (.72, -1.36), (.76, -1.55), (.6, -1.6)], mk, 40, 1, .92, (0, .12, 0))
    elif z == 'cubbe': govde(mk); kol_(mk, .56); [boru([(q*.55, -.12, -1.38), (q*.30, -.78, -1.85), (-.05*q, -1.04, -2.5), (-.28*q, -1.02, -3.4)], .17, mat(d.get('yaka', '#f1e3c2'), 'kumas'), .15, 12, 2, .5) for q in ((-1, 1))]
    elif z == 'elbise':
        torna([(.40, -1.45), (.72, -1.56), (1.22, -1.80), (1.36, -2.1)], mat(d['ten'], 'ten'), 48, G, .64, (0, .15, 0)); torna([(1.41, -2.02), (1.50, -2.2), (1.46, -2.8), (1.28, -3.6), (1.4, -4.4)], mk, 56, G, .70, (0, .13, 0)); [boru([(q*1.26*G, .15, -1.98), (q*1.50*G, .1, -2.5), (q*1.58*G, 0, -3.3), (q*1.5*G, -.25, -4.2)], .30, mat(d['ten'], 'ten'), .24, 18, 1) for q in (-1, 1)]
        for i, (rr, cc) in enumerate(((.60, ALTIN), (.76, '#1f7f9c'), (.92, ALTIN), (1.08, '#c23a34'), (1.22, ALTIN))): torna([(rr-.06, -1.50-i*.085), (rr+.03, -1.52-i*.095), (rr+.08, -1.60-i*.10)], mat(cc, 'metal'), 48, G, .72, (0, .10, 0))
    if d.get('kurk'): kurk_halka(-1.72, 1.12, .34, d['kurk'], .12, 230, G*1.02, .74, 4, .5)
    if d.get('pelerin'): pm = mat(d['pelerin'], 'kumas'); torna([(1.02, -1.52), (1.75, -1.85), (2.0, -2.5), (2.12, -3.6), (2.2, -4.5)], pm, 40, G, .78, (0, .32, 0), a0=-.12*pi, a1=1.12*pi, kal=.07); [torna([(.16, 0), (.2, .05), (.12, .1), (0, .12)], al, 28, 1, 1, (q*.98*G, -.52, -1.86), (pi/2, 0, q*.4)) for q in (-1, 1)]
    e = d.get('esya')
    if e == 'kilic': boru([(1.05, .85, -2.0), (1.42, .95, -.6)], .075, mat('#4a2c1c'), .07, 12, 1); kutu(1.44, .95, -.52, .52, .12, .10, al, (0, .26, 0)); kure(1.62, 1.0, .10, .12, al); boru([(1.45, .95, -.5), (1.60, 1.0, .02)], .06, mat('#7a2a22', 'kumas'), .06, 10, 1)
    elif e == 'yay': m = mat('#6b3f22'); boru([(1.15, .8, -2.6), (1.75, .9, -1.6), (1.72, .95, -.4), (1.35, .9, .5), (1.5, .9, .85)], .07, m, .04, 10, 2); boru([(1.15, .8, -2.6), (1.5, .9, .85)], .012, mat('#f3ead6'), .012, 6, 0); [boru([(-1.15-q*.12, .8, -2.0), (-1.35-q*.12, .85, .0+q*.05)], .02, mat('#8a6238'), .02, 6, 0) or tuy(-1.36-q*.12, .84, -.15+q*.05, mat(('#c23a34', '#f3ead6', '#2a78b5')[q], 'kumas'), .5, -.03) for q in range(3)]
    elif e == 'mizrak': boru([(1.55, .5, -4), (1.72, .5, 1.05)], .055, mat('#7d5330'), .05, 10, 1); torna([(.06, 0), (.17, .22), (.10, .5), (0, .95)], mat(CELIK, 'metal'), 4, 1, .35, (1.72, .5, 1.0)); boru([(1.70, .5, .85), (1.70, .42, .55), (1.72, .4, .2)], .11, mat(d.get('pelerin', '#c23a34'), 'kil'), .05, 8, 2)
    elif e == 'balta': boru([(1.45, .5, -4), (1.6, .5, .7)], .06, mat('#5b3d22'), .055, 10, 1); levha([[(1.6, .5, .55), (1.62, .5, .05)], [(2.0, .5, .68), (2.02, .5, -.10)], [(2.28, .5, .92), (2.32, .5, -.34)]], mat(CELIK, 'metal', p=.2), .06, 2)
    elif e == 'pergel': m = mat(ALTIN, 'metal'); boru([(1.3, -.55, -1.7), (1.02, -.75, -3.0)], .045, m, .015, 8, 1); boru([(1.3, -.55, -1.7), (1.62, -.75, -3.0)], .045, m, .015, 8, 1); kure(1.3, -.55, -1.66, .1, m)
    elif e == 'harita': levha([[(-1.75+.28*i, -.95-.10*sin(i*.9), -2.35+.03*i-1.0*j) for i in range(6)] for j in range(2)], mat('#e8d3a0', 'kumas'), .03, 2); [boru([(-1.80+.0*i, -.98, -2.35-1.0*i), (-.30, -.98, -2.2-1.0*i)], .07, mat('#7d5330'), .07, 10, 1) for i in (0, 1)]
    elif e == 'sancak': boru([(-1.7, .6, -4), (-1.85, .6, 1.4)], .05, mat('#7d5330'), .05, 10, 1); levha([[(-1.80-.0*i, .6, 1.25), (-1.35, .55+.12, 1.28), (-.95, .7, 1.18), (-.6, .6, 1.24)] for i in (0,)]+[[(-1.80, .6, .7), (-1.35, .72, .72), (-.95, .62, .62), (-.6, .7, .7)], [(-1.79, .6, .15), (-1.35, .66, .18), (-.95, .72, .08), (-.6, .62, .15)]], mat(d.get('sancakc', '#f4efe4'), 'kumas'), .02, 2); kure(-1.85, .6, 1.45, .1, al)

E_ = {}
def K(id, **k): k['id'] = id; E_[id] = k
AC, ORT, BUG, ESM = '#eebd96', '#dca277', '#c98a5e', '#a86e46'
K('fatih', ten=AC, burun=1.25, sakal='orta', sac='#4a2a18', baslik='kavuk', bc='#f6f2e8', bc2='#a3202e', bk=1.0, zirh='kaftan', kumas='#9c1f2c', yaka='#e8c77a', desen='#e0a336', kurk='#5b3d28', catik=.6, tas='#1fae6a')
K('mete', ten=ORT, sakal='biyik', sac='#1d1310', sacT='uzun', baslik='bork', bc='#2a6ea8', kc='#d9d2c4', sorguc=1, tuyc='#f3ead6', zirh='pul', zc1='#c9973a', kumas='#2a5f8f', kurk='#cfc6b4', kisik=.35, esya='yay', catik=.9)
K('alparslan', ten=ORT, sakal='biyik', kivrik=1, sac='#2b1a12', sacT='orgu', baslik='cicak', bc='#c7ced8', sorguc=1, tuyc='#f7f3ea', tas='#c23a34', ense=0, zirh='pul', zc1='#aeb6c2', kumas='#7e1f2a', pelerin='#f0ebe0', kisik=.2, esya='kilic', catik=.8)
K('selahaddin', ten=BUG, sakal='orta', sac='#1f1410', baslik='turban', bc='#f4efe4', mc='#d9a638', sorguc=1, tuyc='#e0a336', tas='#1fae6a', zirh='pul', zc1='#d9a638', kumas='#1f6f4a', pelerin='#1f6f4a', esya='kilic', catik=.4)
K('sezar', ten=AC, burun=1.2, sac='#6b5744', sacT='kisa', baslik='defne', zirh='roma', zc1='#d9a24a', kumas='#8f1f2e', pelerin='#b3202e', cene=1.1, catik=.5)
K('cengiz', ten='#d99e6c', sakal='fu', sac='#241712', baslik='kurkbork', bc='#1f4f7f', kc='#4a3022', zirh='pul', zc1='#7f6a4a', kumas='#2f4f6f', kurk='#4a3022', kisik=.5, esya='mizrak', pelerin='#2f4f6f', catik=.8)
K('tomris', ten=ORT, kadin=1, sac='#2a1712', sacT='orgu', baslik='hotoz', bc='#8f2433', tas='#1f9d92', zirh='pul', zc1='#d9a638', kumas='#7e1f2a', kurk='#e9e2d4', goz='#3f6a3a', esya='yay', catik=.7)
K('timur', ten='#d6a074', sakal='kisa', sac='#6b2f18', baslik='cicak', bc='#7d6a3f', sorguc=1, tuyc='#1d1310', tas='#2a78b5', zirh='plaka', zc1='#6f7682', kumas='#1f3f6f', pelerin='#1c3a63', yara=1, catik=1, kisik=.25)
K('barbaros', ten=ORT, sakal='gur', sac='#a8381c', baslik='fes_sarik', bc='#f4efe4', bc2='#a3202e', zirh='kaftan', kumas='#1f5f7f', yaka='#e0a336', kurk='#6b4a30', burun=1.15, catik=.7, esya='kilic')
K('suntzu', ten=AC, sakal='fu', sac='#cfcac0', kas='#cfcac0', baslik='cinsapka', bc='#23333a', zirh='cubbe', kumas='#2f6a63', yaka='#e9e2d0', kisik=.4, catik=.1)
K('jan', ten='#f3c8a4', kadin=1, sac='#8a4f28', sacT='uzun', baslik='bant', bc='#e0a336', altinbant=1, tas='#2c55a8', zirh='plaka', zc1='#d3dae4', kumas='#2c55a8', goz='#3f6f9f', tas2=1, esya='sancak', sancakc='#f4efe4', catik=.4)
K('baybars', ten=BUG, sakal='kisa', sac='#2b1a12', goz='#3f7fae', baslik='turban', bc='#e0b23a', mc='#aeb6c2', zirh='zincir', kumas='#d99a1f', pelerin='#a3601f', esya='kilic', catik=1, kisik=.2)
K('kursad', ten=ORT, sakal='biyik', sac='#1d1310', sacT='orgu', baslik='bant', bc='#2a78b5', tuyc='#f3ead6', zirh='pul', zc1='#8f99a8', kumas='#26303c', kurk='#8f8a80', catik=.9, esya='kilic')
K('ragnar', ten=AC, sakal='uzun', orgu=1, sac='#c08a3c', baslik='viking', zirh='zincir', kumas='#5a4630', kurk='#6b4a30', goz='#3f8fc0', esya='balta', catik=.8)
K('sinan', ten=ORT, sakal='uzun', sac='#e6e1d8', kas='#d9d4ca', baslik='kavuk', bc='#f6f2e8', bc2='#1f6f73', bk=.86, sorguc=0, zirh='cubbe', kumas='#2a6a70', yaka='#efe3c8', esya='pergel', catik=.1)
K('kleopatra', ten=BUG, kadin=1, sac='#120c0a', sacT='misir', baslik='nemes', zirh='elbise', kumas='#f0eadc', goz='#2f7f5f', catik=.2)
K('richard', ten=AC, sakal='orta', sac='#a3602a', baslik='sovalye', zirh='zincir', kumas='#b3202e', pelerin='#8f1f2e', goz='#3f6f9f', esya='kilic', catik=.6)
K('attila', ten='#d39a6a', sakal='kisa', sac='#241712', sacT='uzun', baslik='bork', bc='#5a3a26', kc='#2f211a', zirh='pul', zc1='#8a6a3a', kumas='#4a2c1c', kurk='#2f211a', kisik=.4, burun=1.2, esya='yay', catik=1)
K('pirireis', ten=ORT, sakal='orta', sac='#5a4a3c', baslik='fes_sarik', bc='#f4efe4', bc2='#1f5f7f', zirh='kaftan', kumas='#7a5a2f', yaka='#f1e3c2', esya='harita', catik=.2)
K('hannibal', ten=ESM, sakal='kisa', sac='#1d1310', baslik='roma', bc='#c9973a', bc2='#6f3f9f', zirh='roma', zc1='#c9973a', kumas='#5f3f8f', pelerin='#5a3a8a', catik=.8, yara=1)
K('evliya', ten=AC, sakal='orta', sac='#6b4a30', baslik='kavuk', bc='#f6f2e8', bc2='#3f7f3a', bk=.8, sorguc=0, zirh='cubbe', kumas='#4f7f4a', yaka='#e8c77a', agiz=1.6, catik=0, esya='harita')
K('malkoc', ten=ORT, sakal='biyik', kivrik=1.4, sac='#1d1310', baslik='bork', bc='#a3202e', kc='#d9a45a', sorguc=1, tuyc='#f3ead6', tas='#c23a34', zirh='zincir', kumas='#a3202e', kurk='#d9a45a', esya='mizrak', catik=.7)
K('boudica', ten='#f6cba8', kadin=1, sac='#b8431c', sacT='uzun', baslik='bant', bc='#e0a336', altinbant=1, zirh='pul', zc1='#8a7a4a', kumas='#2f6a4a', pelerin='#2f6a4a', goz='#3f8f5f', esya='mizrak', catik=.8)
K('koroglu', ten=ORT, sakal='gur', sac='#2a1a12', baslik='kurkbork', bc='#7a4a2a', kc='#3f2c1f', zirh='kaftan', kumas='#6b3f22', yaka='#e8c77a', kurk='#5b3d28', esya='yay', catik=.6)
K('zeynep', ten=AC, kadin=1, sac='#4a2a18', sacT='orgu', baslik='bant', bc='#1f9d92', zirh='cubbe', kumas='#1f7f78', yaka='#f1e3c2', esya='yay', agiz=.8, catik=.2)
K('demir', ten=ORT, sac='#3a2418', sakal='kisa', baslik='cicak', bc='#9aa2ae', zirh='zincir', kumas='#7a5a3a', esya='mizrak', catik=.6)
K('batu', ten='#d99e6c', sac='#1d1310', sacT='uzun', sakal='biyik', baslik='kurkbork', bc='#6b4a30', kc='#8f7a5a', zirh='kaftan', kumas='#6f5a3a', yaka='#c9a86a', kisik=.3, catik=.5)
K('lin', ten='#f3cda8', kadin=1, sac='#16100e', sacT='topuz', zirh='cin', zc1='#8f3a34', kumas='#a3322a', kisik=.2, esya='mizrak', pelerin='#a3322a', catik=.3)
K('aylin', ten=AC, kadin=1, sac='#3a2015', sacT='orgu', baslik='hotoz', bc='#1f6f8f', tas='#e0a336', ortu='#f4efe4', zirh='cubbe', kumas='#1f5f7f', yaka='#e8c77a', agiz=1.4, goz='#3f7f5a', catik=0)
K('korgan', ten='#d9966a', sakal='uzun', orgu=1, sac='#5a2814', baslik='viking', zirh='pul', zc1='#5a5048', kumas='#3f2c1f', kurk='#2f211a', esya='balta', yara=1, catik=1)

def sahne(d, W, H, orn):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for me in list(bpy.data.meshes): bpy.data.meshes.remove(me)
    bas(d); sakal(d); sac(d); once = set(bpy.data.objects); baslik(d)
    kal = {'defne': 0, 'nemes': 0, 'bant': .05, 'turban': .13, 'kavuk': .10, 'sovalye': .10, 'cinsapka': .16}.get(d.get('baslik'), .15)
    for o in set(bpy.data.objects)-once: o.location.z += kal
    beden(d)
    s = bpy.context.scene; w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.42, .50, .66, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
    def isik(p, e, b, c, t=(0, 0, -.3)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = b; l.color = c; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(t)-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    isik((-3.6, -5.2, 4.2), 620, 2.6, (1, .90, .76)); isik((4.6, -3.6, .6), 170, 3.5, (.62, .76, 1)); isik((3.6, 4.2, 3.4), 900, 1.8, (1, .78, .48)); isik((-4.0, 3.6, 2.0), 420, 1.8, (.5, .72, 1))
    k = bpy.data.cameras.new('k'); k.lens = 84; o = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(o); o.location = (1.7, -11.2, .15); o.rotation_euler = (Vector((0.02, 0, -.42))-o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = orn; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 5; r.film_transparent = True; r.resolution_x = W; r.resolution_y = H; r.resolution_percentage = 100; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('IP', 4))
    s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = .12
    r.image_settings.media_type = 'IMAGE' if hasattr(r.image_settings, 'media_type') else None; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
if __name__ == '__main__':
    on = '--on' in sys.argv; L = [a for a in sys.argv[1:] if a[0] != '-'] or list(E_)
    for i in L:
        sahne(E_[i], 340 if on else 640, 390 if on else 736, 12 if on else 32); y = (os.environ.get('CIK') or KOK)+f'/{i}.png'; bpy.context.scene.render.filepath = y; bpy.ops.render.render(write_still=True)
