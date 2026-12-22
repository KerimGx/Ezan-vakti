import sys, json, random, math, time
sys.path.insert(0, '.')
from lib3d import *
import lib3d
OUT, W, SPP = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
META = {}

def dunes(X, Y, seed, scale, amp, ang=.5, warp=.9):
    p = (X*math.cos(ang) + Y*math.sin(ang))/scale + warp*fbm(X/scale*.55, Y/scale*.55, 3, seed)*2.4
    k = np.floor(p); s = p-k
    pr = np.where(s < .72, (s/.72)**1.35, np.clip((1-s)/.28, 0, 1)**1.25)
    a = .35 + .9*fbm(X/scale*.4+5, Y/scale*.4, 3, seed+4)
    return amp*pr*a + amp*1.1*fbm(X/scale*.3, Y/scale*.3, 3, seed+8) + .05*fbm(X*.6, Y*.6, 3, seed+2)

def mountains(X, Y, seed, scale, amp):
    return amp*(.75*ridged(X/scale, Y/scale, 8, seed) + .35*fbm(X/scale*.6, Y/scale*.6, 5, seed+3))

SAND = ((.42, .25, .13), (.55, .35, .19)); ROCK = ((.13, .09, .065), (.27, .19, .13)); CLAY = ((.33, .215, .13), (.47, .32, .2))
def std():
    M = {}
    M['sand'] = mat('sand', *SAND, scale=.05, bump=.25, bscale=1.2, wave=(1.1, 5, 'X', .35))
    M['rock'] = mat('rock', *ROCK, scale=.05, bump=.9, bscale=.35)
    M['clay'] = mat('clay', *CLAY, scale=.35, bump=.35, bscale=2.5)
    M['dark'] = mat('dark', (.02, .015, .012), bump=0)
    M['wood'] = mat('wood', (.09, .055, .03), (.16, .1, .06), scale=3, bump=.3)
    M['lit'] = mat('lit', (.9, .5, .2), emit=(1, .52, .18), estr=5, bump=0)
    M['cloth'] = mat('cloth', (.012, .011, .012), (.022, .02, .02), scale=.6, rough=.75, bump=.2, bscale=9, spec=.35)
    M['stone'] = mat('stone', (.33, .3, .27), (.45, .41, .37), scale=.5, bump=.3, bscale=4)
    M['bark'] = mat('bark', (.12, .08, .05), (.2, .14, .09), scale=3, bump=.6, bscale=9)
    M['leaf'] = mat('leaf', (.035, .07, .02), (.08, .12, .035), scale=1, bump=0, rough=.6, spec=.3)
    M['goat'] = mat('goat', (.035, .025, .02), (.09, .065, .045), scale=1.5, bump=.4, bscale=14)
    return M

def valley(X, Y, seed=3, w=95, amp=72):
    """Mekke vadisi: ortası düz, etrafı kayalık dağ."""
    d = np.sqrt((X*.95)**2 + ((Y-40)*.62)**2)
    m = smooth(w*.75, w*2.6, d + 40*(fbm(X/90, Y/90, 4, seed)-.5))
    return m*mountains(X, Y, seed, 150, amp)*1.25 + .5*fbm(X/8, Y/8, 4, seed)

def mecca(M, fn, rnd, lit_p, n=230, keep=34, ymin=-60, ymax=190, layer='mid', xr=140):
    sp = []; tries = 0
    while len(sp) < n and tries < 9000:
        tries += 1; x = rnd.uniform(-xr, xr); y = rnd.uniform(ymin, ymax)
        if (x*x + (y*.85)**2) < keep**2 or (abs(x) < 10+abs(y)*.12 and y < 0): continue
        if any((x-a)**2 + (y-b)**2 < 8.6**2 for a, b, _ in sp): continue
        z = float(fn(np.array([x]), np.array([y]))[0])
        if z > 42: continue
        sp.append((x, y, z))
    houses(sp, M['clay'], M['dark'], M['lit'], M['wood'], rnd, layer, lit_p); return sp

NIGHT = [(-1, (.004, .006, .012)), (0, (.03, .045, .09)), (.25, (.012, .02, .05)), (1, (.004, .008, .025))]

def s_karanlik():
    reset((.022, .028, .05), 520, NIGHT, 1.0); M = std()
    terrain('far', lambda X, Y: mountains(X, Y, 11, 420, 230)*smooth(700, 1100, Y)-10, -1500, 1500, 600, 2000, 420, 200, M['rock'], 'far')
    terrain('mid', lambda X, Y: dunes(X, Y, 5, 90, 17, .9)*(.12+.88*smooth(35, 130, Y))-9, -420, 420, 14, 640, 620, 620, M['sand'], 'mid', 1.4)
    terrain('near', lambda X, Y: dunes(X, Y, 21, 34, 6, 2.2)*smooth(48, 20, Y) - 7+3.0*smooth(5, 30, Y), -60, 60, 2, 46, 420, 330, M['sand'], 'near')
    sun((-.75, .55, .24), (.55, .68, 1), 1.5, .02); camera((0, -6, 4.2), (0, 200, 15), 32); return ['far', 'mid', 'near'], .9

def s_dogum():
    reset((.075, .07, .115), 1500, [(-1, (.01, .01, .02)), (0, (.42, .24, .2)), (.12, (.16, .14, .22)), (.5, (.04, .06, .14)), (1, (.015, .025, .07))], .9); M = std(); rnd = random.Random(4)
    fn = lambda X, Y: valley(X, Y); terrain('mt', fn, -420, 420, 150, 760, 620, 420, M['rock'], 'far'); terrain('fl', fn, -260, 260, -110, 152, 420, 300, M['rock'], 'mid')
    kaaba((0, 18, .4), .5, M['cloth'], M['stone'], None, M['wood']); sp = mecca(M, fn, rnd, .16)
    mecca(M, fn, random.Random(9), .2, 14, 0, -92, -70, 'near', 62)
    point((0, 6, 5), (1, .62, .3), 500, .6); point((-16, 14, 3), (1, .6, .3), 260, .4); point((17, 20, 3), (1, .6, .3), 260, .4)
    sun((.5, .8, .16), (1, .6, .42), 1.5, .05); camera((0, -112, 27), (0, 40, 25), 33)
    META['kaaba'] = project((0, 18, 7)); META['house'] = project((42, 30, 8)); return ['far', 'mid', 'near'], .75

def acacia(M, loc, h, rnd, layer):
    v, f = [], []
    def limb(p, d, L, r, dep):
        a = p; seg = 6
        for i in range(5):
            b = a + d*L/5; b0 = len(v); s = d.orthogonal().normalized(); t = d.cross(s)
            for q, rr in ((a, r), (b, r*.86)):
                for k in range(seg): an = 2*math.pi*k/seg; v.append(tuple(q + s*rr*math.cos(an) + t*rr*math.sin(an)))
            for k in range(seg): f.append((b0+k, b0+(k+1) % seg, b0+seg+(k+1) % seg, b0+seg+k))
            a = b; r *= .87; d = (d + Vector((rnd.uniform(-.16, .16), rnd.uniform(-.16, .16), .02))).normalized()
        if dep: 
            for _ in range(3): limb(a, (d*.7 + Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.05, .35)))).normalized(), L*.66, r, dep-1)
        else: tips.append(a)
    tips = []; limb(Vector((0, 0, 0)), Vector((.12, 0, 1)).normalized(), h*.42, h*.035, 3)
    t = mesh('dal', v, f, M['bark'], True, layer); t.location = loc
    lv, lf = [], []
    for p in tips:
        for _ in range(90):
            q = p + Vector((rnd.gauss(0, h*.085), rnd.gauss(0, h*.085), rnd.gauss(0, h*.022)+h*.02)); s = h*.012; b = len(lv)
            u = Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-.4, .4))).normalized(); w = u.orthogonal().normalized()
            lv += [tuple(q-u*s), tuple(q+w*s*.6), tuple(q+u*s), tuple(q-w*s*.6)]; lf.append((b, b+1, b+2, b+3))
    t2 = mesh('yaprak', lv, lf, M['leaf'], False, layer); t2.location = loc

def s_yetim():
    reset((.60, .37, .25), 1700, [(-1, (.2, .14, .1)), (0, (.95, .6, .36)), (.12, (.6, .46, .42)), (.5, (.2, .27, .42)), (1, (.08, .14, .3))], .8); M = std(); rnd = random.Random(2)
    terrain('far', lambda X, Y: mountains(X, Y, 31, 380, 170)*smooth(500, 900, Y)-8, -1300, 1300, 420, 1700, 420, 200, M['rock'], 'far')
    mf = lambda X, Y: dunes(X, Y, 15, 120, 9, 1.2)*smooth(20, 130, np.hypot(X-6, (Y-52)*1.1)) - 1.5
    terrain('mid', mf, -330, 330, 25.6, 460, 560, 520, M['sand'], 'mid', 1.4)
    z = lambda x, y: float(mf(np.array([x*1.]), np.array([y*1.]))[0])
    t = tent('cadir', M['goat'], M['wood'], rnd, 'mid'); t.location = (7, 52, z(7, 52)); t.rotation_euler = (0, 0, .22)
    inst(t, (22, 70, z(22, 70)), -.5, .85); inst(t, (-9, 82, z(-9, 82)), .6, .8)
    acacia(M, (-15, 50, z(-15, 50)-.2), 9.5, rnd, 'mid')
    terrain('near', lambda X, Y: np.maximum(dunes(X, Y, 27, 30, 3.6, .3) - 3.6, mf(X, Y) + .03), -60, 60, 2, 26, 460, 280, M['sand'], 'near')
    sun((-.62, .62, .16), (1, .62, .34), 4.2, .012); camera((0, -2, 3.2), (0, 60, 6.3), 32); META['tent'] = project((7, 50, 1.2)); return ['far', 'mid', 'near'], .2

def s_emin():
    reset((.75, .28, .10), 1500, [(-1, (.15, .07, .04)), (0, (1.1, .45, .15)), (.15, (.7, .28, .17)), (.5, (.2, .13, .2)), (1, (.06, .06, .15))], .8); M = std()
    terrain('far', lambda X, Y: mountains(X, Y, 41, 420, 190)*smooth(700, 1200, Y)-12, -1600, 1600, 600, 2100, 420, 180, M['rock'], 'far')
    terrain('mid', lambda X, Y: 13*np.exp(-((Y-150-18*np.sin(X/70))/42)**2)*(1+.12*np.sin(X/38+1)) + dunes(X, Y, 8, 70, 4, 1.4)*.8*smooth(30, 110, Y)-7, -330, 330, 12, 330, 640, 460, M['sand'], 'mid')
    terrain('near', lambda X, Y: dunes(X, Y, 33, 32, 5, 2.6) - 5.2, -55, 55, 3, 38, 460, 320, M['sand'], 'near')
    sun((.18, .95, .13), (1, .5, .2), 4.5, .012); camera((0, -4, 4), (0, 150, 15), 36); return ['far', 'mid', 'near'], .1

def nurfn(X, Y, seed=6):
    d = np.hypot(X-10, (Y-520)*.9); c = 235*np.exp(-(d/150)**1.45)
    return c*(1+.35*(ridged(X/75, Y/75, 7, seed)-.45)) + 48*ridged(X/120, Y/120, 8, seed+3)*smooth(120, 330, Y+0*X) + 9*ridged(X/26, Y/26, 6, seed+1)+3*fbm(X/7,Y/7,4,seed+2)

def s_hira():
    reset((.028, .04, .085), 1500, NIGHT, 1.1); M = std()
    terrain('far', lambda X, Y: mountains(X, Y, 61, 520, 210)*smooth(900, 1300, Y)-15, -1900, 1900, 850, 2500, 420, 180, M['rock'], 'far')
    terrain('mid', nurfn, -520, 520, 40, 860, 800, 620, M['rock'], 'mid')
    r = rock('r', M['rock'], 3, 'near', 1, 5); r.location = (-9.5, 9, 11.6); r.scale = (5, 3, 3.4); r2 = rock('r2', M['rock'], 8, 'near', 1, 5); r2.location = (10.5, 10, 11.4); r2.scale = (5, 3, 3.0)
    r3 = rock('r3', M['rock'], 12, 'near', 1, 4); r3.location = (1, 9, 9.4); r3.scale = (8, 2.4, 1.9)
    z = 0; top = (14, 470, 212); point((10, 452, 226), (1, .78, .45), 70000, 2)
    sun((-.8, -.12, .42), (.6, .74, 1), 1.7, .02); camera((0, -6, 14), (0, 420, 121), 34); META['peak'] = project((10, 520, 232)); return ['far', 'mid', 'near'], .9

def cave(M, seed, sx=3.6, sz=2.35, layer='near'):
    """Mağara içinden dışarı bakış: pürüzlü tünel."""
    n, m = 260, 150; v = []; f = []
    A = np.linspace(0, 2*np.pi, n, endpoint=False); T = np.linspace(0, 1, m)
    AA, TT = np.meshgrid(A, T); y = -3 + TT*9.5
    cx, cz = np.cos(AA), np.sin(AA)
    k = 1 + .55*(ridged(cx*1.5+4+TT*1.2, cz*1.5+TT*2.4+seed, 6, seed)-.42) + .22*(fbm(cx*4+9, cz*4+TT*6, 5, seed+4)-.5)
    pinch = 1.25 - .42*smooth(.35, .85, TT) + .5*smooth(.86, 1, TT)
    X = cx*sx*k*pinch + .7*np.sin(TT*2.5) ; Z = np.where(cz > 0, cz*sz*1.25, cz*sz*.62)*k*pinch + .35*cx*TT
    P = np.stack([X, y, Z], -1).reshape(-1, 3)
    for j in range(m-1):
        for i in range(n): f.append((j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n))
    o = mesh('magara', P, f, M['rock2'], True, layer); return o

def s_oku():
    reset((.03, .042, .09), 1500, NIGHT, 1.2); M = std(); M['rock2'] = mat('rock2', (.12, .085, .06), (.26, .185, .125), scale=.9, bump=.9, bscale=2.6)
    cave(M, 7); vf = lambda X, Y: mountains(X, Y, 71, 420, 190)*smooth(760, 1200, Y)-190+16*fbm(X/90, Y/90, 5, 3)+.06*Y*0; terrain('far', vf, -1500, 1500, 150, 2200, 480, 320, M['rock'], 'far')
    rnd = random.Random(5); L = []
    for _ in range(170):
        x = rnd.gauss(0, 95); yy = rnd.gauss(640, 75); L.append((x*1.5, yy, float(vf(np.array([x*1.5]), np.array([yy]))[0])+2, 2.3, 2.3, 2.0, 0))
    boxes('isiklar', L, M['lit'], 'far')
    a = point((.3, 5.4, .55), (1, .8, .5), 210, .8); point((.2, 8.5, 1.5), (1, .85, .6), 260, 1.2); sun((-.3, .7, .5), (.6, .74, 1), 1.0, .03)
    camera((0, -1.7, .05), (.1, 8, .32), 23); return ['far', 'near'], .35

def s_davet():
    reset((.15, .10, .085), 330, [(-1, (.02, .015, .02)), (0, (.5, .24, .14)), (.15, (.24, .15, .17)), (.5, (.07, .08, .17)), (1, (.02, .035, .09))], .8); M = std(); rnd = random.Random(12)
    terrain('zemin', lambda X, Y: .22*fbm(X/3, Y/3, 5, 3)+.35*smooth(3, 6, np.abs(X)), -60, 60, -8, 200, 420, 420, M['sand'], 'mid', 1.5)
    fn = lambda x, y: 0
    for lay, ys in (('near', (3.5,)), ('mid', (14, 24, 35, 46, 57))):
        sp = [(sgn*(8.4+rnd.uniform(-.7, .9)), y+rnd.uniform(-1, 1)*1.2, 0) for y in ys for sgn in (-1, 1)]
        houses(sp, M['clay'], M['dark'], M['lit'], M['wood'], rnd, lay, .38, 1.12)
    houses([(rnd.uniform(-60, 60), rnd.uniform(24, 70), 0) for _ in range(26) if True and (lambda q: True)(0)] and [(s*rnd.uniform(18, 55), rnd.uniform(14, 75), 0) for s in (-1, 1) for _ in range(12)], M['clay'], M['dark'], M['lit'], M['wood'], rnd, 'mid', .3, 1.12)
    kaaba((0, 98, 0), .32, M['cloth'], M['stone'], None, M['wood'], 'mid')
    terrain('dag', lambda X, Y: valley(X, Y-60, 13, 75, 85), -420, 420, 175, 640, 420, 260, M['rock'], 'far')
    for x, y in ((-4.2, 9), (4.3, 19), (-4.3, 31), (4.2, 43)): point((x, y, 3), (1, .55, .22), 130, .15)
    point((0, 80, 4), (1, .62, .32), 2600, 1); sun((.55, .6, .2), (1, .55, .36), .8, .05); camera((0, -6.5, 2.1), (0, 60, 6.4), 27); return ['far', 'mid', 'near'], .5

def s_mirac():
    reset((.03, .042, .09), 900, NIGHT, 1.25); M = std(); M['lime'] = mat('lime', (.36, .3, .22), (.52, .45, .34), scale=.3, bump=.35, bscale=1.6); rnd = random.Random(8)
    hf = lambda X, Y: 20*np.exp(-((X/190)**2+((Y-185)/95)**2)**1.6) + 22*smooth(120, 232, Y)*np.exp(-(X/170)**4)*smooth(420, 300, Y) + 3*fbm(X/30, Y/30, 5, 6)*smooth(120, 90, Y) + mountains(X, Y, 5, 260, 40)*smooth(330, 560, Y)
    H = lambda x, y: float(hf(np.array([x*1.]), np.array([y*1.]))[0])
    terrain('tepe', hf, -420, 420, 12, 620, 560, 480, M['rock'], 'mid')
    terrain('far', lambda X, Y: mountains(X, Y, 81, 420, 130)*smooth(600, 900, Y)-10, -1400, 1400, 600, 1700, 320, 140, M['rock'], 'far')
    B = []; wx = np.linspace(-135, 135, 68)
    for a, b in zip(wx[:-1], wx[1:]):
        x = (a+b)/2; y = 118+.0014*x*x; z = H(x, y); B.append((x, y, z-6, 4.2, 2.2, 12.5, math.atan(.0028*x)))
        for q in (-1, 1): B.append((x+q*1.05, y, z+6.5, 1.15, 2.3, 1.1, 0))
    for x in (-135, -88, -40, -9, 9, 48, 94, 135):
        y = 117+.0014*x*x; z = H(x, y); B.append((x, y, z-6, 7, 7, 16.5, 0)); B += [(x+q*2.6, y-3.1, z+10.5, 1.3, .9, 1.2, 0) for q in (-1, 0, 1)]
    boxes('sur', B, M['lime'], 'mid')
    sp = []; tr = 0
    while len(sp) < 170 and tr < 6000:
        tr += 1; x = rnd.uniform(-128, 128); y = rnd.uniform(130, 238)
        if (abs(x) < 52 and y > 196) or any((x-a)**2+(y-b)**2 < 8.4**2 for a, b in sp): continue
        sp.append((x, y))
    houses([(x, y, H(x, y)) for x, y in sp], M['lime'], M['dark'], M['lit'], M['wood'], rnd, 'mid', .2, 1.05)
    for i in range(16):
        r = rnd.uniform(1.9, 2.9); x, y = sp[i*9]; d = lathe('kubbe', [(r*math.cos(t), r*math.sin(t)) for t in np.linspace(0, math.pi/2-.02, 14)], 28, M['lime'], 'mid'); d.location = (x, y, H(x, y)+6.2)
    # harem-i şerif düzlüğü: sade taş platform ve revak
    z = H(0, 214); B = [(0, 216, z-8, 98, 36, 12.5, 0)]; B += [(-46+i*4.0, 199.5, z+4.5, .7, .7, 4.2, 0) for i in range(24)]; B += [(0, 199.5, z+8.7, 95, 1.2, .8, 0)]; B += [(0, 226, z+4.5, 40, 12, 6.5, 0)]
    boxes('avlu', B, M['lime'], 'mid')
    for i in range(5): acacia(M, ((-23, -15, 19, 28, -33)[i], (26, 34, 28, 36, 40)[i], .6), rnd.uniform(5.5, 7.5), rnd, 'near')
    terrain('on', lambda X, Y: 3.2*fbm(X/14, Y/14, 5, 9)-.6+.05*np.abs(X), -90, 90, 6, 60, 320, 160, M['rock'], 'near')
    point((0, 190, 78), (1, .86, .6), 60000, 4); sun((-.6, -.3, .55), (.62, .75, 1), 1.5, .02); camera((0, -10, 9), (0, 150, 46), 30); META['top'] = project((0, 212, 56)); return ['far', 'mid', 'near'], .8

def s_yol():
    reset((.03, .045, .09), 700, NIGHT, 1.2); M = std()
    terrain('far', lambda X, Y: mountains(X, Y, 91, 430, 220)*smooth(600, 1100, Y)-10, -1500, 1500, 520, 2000, 420, 190, M['rock'], 'far')
    terrain('mid', lambda X, Y: 10*np.exp(-((Y-140+14*np.sin(X/60))/36)**2) + dunes(X, Y, 45, 85, 8, .4)*.7*smooth(25, 100, Y)-6, -360, 360, 12, 480, 620, 480, M['sand'], 'mid', 1.2)
    terrain('near', lambda X, Y: dunes(X, Y, 52, 30, 5, .9) - 5, -55, 55, 3, 38, 460, 320, M['sand'], 'near')
    sun((.45, .8, .36), (.62, .75, 1), 2.2, .012); camera((0, -5, 4.2), (0, 150, 17), 34); return ['far', 'mid', 'near'], 1.1

def s_sevr():
    reset((.05, .065, .12), 1200, [(-1, (.01, .012, .02)), (0, (.2, .2, .3)), (.3, (.07, .1, .2)), (1, (.02, .035, .09))], 1.2); M = std(); M['rock2'] = mat('rock2', (.10, .08, .07), (.22, .175, .14), scale=.9, bump=.9, bscale=2.6)
    o = cave(M, 23, 3.2, 2.7); terrain('far', lambda X, Y: mountains(X, Y, 171, 380, 200)*smooth(350, 900, Y)-150+20*fbm(X/90, Y/90, 5, 3), -1300, 1300, 150, 1900, 480, 300, M['rock'], 'far')
    point((0, 7.6, 1.2), (.66, .78, 1), 260, 1.4); point((-.6, -.8, -.6), (1, .7, .42), 10, .5); sun((-.3, .7, .5), (.66, .78, 1), 1.6, .03); camera((0, -1.9, .1), (.05, 8, .4), 24); return ['far', 'near'], .45

def s_medine():
    reset((.50, .40, .34), 1500, [(-1, (.12, .1, .08)), (0, (1, .68, .42)), (.12, (.55, .55, .55)), (.5, (.16, .3, .45)), (1, (.06, .14, .3))], .85); M = std(); rnd = random.Random(21)
    gf = lambda X, Y: 1.2*fbm(X/18, Y/18, 5, 4)-.6 + 0*Y; terrain('yer', gf, -260, 260, 1, 420, 420, 460, M['sand'], 'mid', 1.4)
    terrain('far', lambda X, Y: mountains(X, Y, 101, 340, 150)*smooth(420, 760, Y)-8, -1200, 1200, 400, 1500, 420, 190, M['rock'], 'far')
    # ilk mescit: kerpiç duvar, hurma kütüğü direk, dal örtü
    B = []; cx, cy, w, d = 0, 74, 52, 40; B += [(cx-w/2, cy, -1, .8, d, 4.6, 0), (cx+w/2, cy, -1, .8, d, 4.6, 0), (cx, cy+d/2, -1, w, .8, 4.6, 0), (cx-17, cy-d/2, -1, 18.5, .8, 4.6, 0), (cx+17, cy-d/2, -1, 18.5, .8, 4.6, 0), (cx-8, cy-d/2, -1, 1.6, 1.4, 5.8, 0), (cx+8, cy-d/2, -1, 1.6, 1.4, 5.8, 0)]
    boxes('duvar', B, M['clay'], 'mid'); C = []
    for i in range(12):
        for j in range(3): o = lathe('direk', [(.36, -.5), (.34, 2), (.3, 4.4)], 12, M['bark'], 'mid'); o.location = (cx-23+i*4.2, cy+7+j*4.8, 0)
    boxes('kiris', [(cx, cy+7+j*4.8, 4.35, w-2, .3, .3, 0) for j in range(3)], M['wood'], 'mid')
    fr = []; 
    for i in range(300): fr.append((cx+rnd.uniform(-25, 25), cy+12+rnd.uniform(-6.5, 7), 4.62+rnd.uniform(0, .35), .28, rnd.uniform(3, 6), .06, rnd.uniform(-.35, .35)))
    boxes('dal_ortu', fr, M['leaf2'] if 'leaf2' in M else mat('kurudal', (.2, .15, .06), (.3, .23, .1), scale=1, bump=.2), 'mid')
    H = [(s*rnd.uniform(38, 120), rnd.uniform(60, 180), 0) for s in (-1, 1) for _ in range(28)]; houses([h for h in H], M['clay'], M['dark'], M['lit'], M['wood'], rnd, 'mid', .1)
    P = [palm(f'hurma{i}', M['bark'], M['leaf'], rnd, rnd.uniform(8, 12), 'mid') for i in range(5)]
    for p in P: p.location = (0, -500, 0)
    for i in range(130):
        x = rnd.uniform(-150, 150); y = rnd.uniform(48, 240)
        if abs(x) < 31 and y < 100: continue
        inst(P[i % 5], (x, y, -.4), rnd.uniform(0, 6.3), rnd.uniform(.8, 1.25), 'mid')
    for x, y, i, s in ((-12.5, 14, 0, 1.0), (-17, 20, 2, 1.1), (14.5, 15, 3, 1.05), (19, 23, 1, 1.15)): inst(P[i], (x, y, -.8), rnd.uniform(0, 6), s, 'near')
    sun((-.85, -.12, .24), (1, .7, .42), 4.6, .012); camera((0, -6, 5.2), (0, 74, 8.2), 30); META['mescit'] = project((0, 74, 6)); return ['far', 'mid', 'near'], .1

def s_ates():
    reset((.03, .035, .06), 900, NIGHT, .9); M = std(); rnd = random.Random(31)
    M['fire'] = mat('fire', (1, .5, .1), emit=(1, .36, .07), estr=9, bump=0)
    hf = lambda X, Y: 62*fbm(X/170, Y/170, 5, 12)*smooth(70, 260, Y) + mountains(X, Y, 17, 300, 110)*smooth(330, 640, Y) + 3*fbm(X/18, Y/18, 4, 2) - 14
    terrain('far', hf, -600, 600, 330, 1000, 520, 320, M['rock'], 'far'); terrain('mid', hf, -420, 420, 40, 332, 520, 320, M['rock'], 'mid')
    for lay, y0, y1, n, xr in (('mid', 62, 330, 620, 330), ('far', 332, 640, 900, 520)):
        X = np.array([rnd.uniform(-xr, xr) for _ in range(n)]); Y = np.array([y0+(y1-y0)*rnd.random()**.75 for _ in range(n)]); Z = hf(X, Y)
        boxes('ates_'+lay, [(x, y, z+.1, .34+y*.0011, .34+y*.0011, .5+y*.0014, rnd.random()) for x, y, z in zip(X, Y, Z)], M['fire'], lay)
    terrain('near', lambda X, Y: 2.2*fbm(X/7, Y/7, 6, 14)-2.6, -45, 45, 3, 38, 320, 200, M['rock'], 'near')
    sun((-.6, .4, .4), (.6, .74, 1), .8, .02); camera((0, -6, 9), (0, 200, 20), 32); return ['far', 'mid', 'near'], .8

def s_fetih():
    reset((.70, .46, .30), 2600, [(-1, (.2, .15, .1)), (0, (1.1, .72, .42)), (.12, (.7, .56, .48)), (.5, (.2, .33, .5)), (1, (.07, .16, .34))], .85); M = std(); rnd = random.Random(4)
    fn = lambda X, Y: valley(X, Y); terrain('mt', fn, -420, 420, 150, 760, 620, 420, M['rock'], 'far'); terrain('fl', fn, -260, 260, -60, 152, 420, 300, M['rock'], 'mid')
    lib3d.FOG['on'] = False; M['cloth'] = mat('ortu', (.0022, .0022, .0026), (.0045, .0045, .005), scale=.6, rough=.8, bump=.15, bscale=9, spec=.12); lib3d.FOG['on'] = True
    kaaba((0, 22, -.15), .62, M['cloth'], M['stone'], None, M['wood']); mecca(M, fn, rnd, .02, 230, 38)
    r = rock('r', M['rock'], 5, 'near', 1, 5); r.location = (-24, -30, 1); r.scale = (11, 6, 6); r = rock('r2', M['rock'], 15, 'near', 1, 5); r.location = (25, -31, 0); r.scale = (11, 6, 5.2)
    sun((-.6, .5, .3), (1, .74, .46), 4.4, .01); camera((0, -58, 9.5), (0, 40, 14.5), 30); META['kaaba'] = project((0, 22, 7)); return ['far', 'mid', 'near'], .1

def s_veda():
    reset((.80, .46, .25), 2000, [(-1, (.2, .13, .08)), (0, (1.15, .66, .32)), (.12, (.8, .5, .34)), (.5, (.26, .3, .42)), (1, (.09, .15, .3))], .85); M = std(); rnd = random.Random(41)
    M['white'] = mat('cadirbezi', (.5, .42, .32), (.66, .58, .46), scale=1, bump=.2)
    hill = lambda X, Y: 46*np.exp(-(np.hypot((X-0)*.9, Y-250)/62)**2.2)*(1+.4*(ridged(X/26, Y/26, 7, 4)-.4)) + 1.6*fbm(X/20, Y/20, 5, 7)
    terrain('ova', hill, -420, 420, 30, 520, 720, 560, M['rock3'] if 'rock3' in M else mat('arafat', (.26, .18, .12), (.42, .3, .2), scale=.06, bump=.8, bscale=.5), 'mid', 1.1)
    terrain('far', lambda X, Y: mountains(X, Y, 111, 400, 210)*smooth(520, 950, Y)-6, -1500, 1500, 500, 1900, 420, 190, M['rock'], 'far')
    ts = [tent('c1', M['goat'], M['wood'], rnd, 'mid', 7, 5, 2.4), tent('c2', M['white'], M['wood'], rnd, 'mid', 6, 5, 2.7), tent('c3', M['white'], M['wood'], rnd, 'mid', 9, 6, 3)]
    for t in ts: t.location = (0, -900, 0)
    n = 0
    while n < 1500:
        x = rnd.uniform(-300, 300); y = 52+rnd.random()**.8*330
        if math.hypot(x*.9, y-250) < 66 or (abs(x) < 7 and y < 200): continue
        z = float(hill(np.array([x]), np.array([y]))[0]); inst(ts[rnd.choice([0, 1, 1, 2, 2])], (x, y, z-.1), rnd.uniform(-.6, .6), rnd.uniform(.8, 1.15), 'mid'); n += 1
    boxes('dikilitas', [(0, 250, 43, 1.8, 1.8, 7, .3)], M['white'], 'mid') if False else None
    r = rock('r', M['rock'], 25, 'near', 1, 5); r.location = (-13, 9, -.6); r.scale = (7, 4, 3.6); r = rock('r2', M['rock'], 35, 'near', 1, 5); r.location = (14, 10, -1); r.scale = (7, 4, 3)
    sun((.42, .8, .17), (1, .62, .3), 4.4, .012); camera((0, -6, 13), (0, 220, 24), 30); META['hill'] = project((0, 250, 44)); return ['far', 'mid', 'near'], .1

def s_vefat():
    reset((.03, .042, .085), 420, NIGHT, 1.3); M = std(); rnd = random.Random(51)
    terrain('yer', lambda X, Y: .9*fbm(X/14, Y/14, 5, 4)-.5, -200, 200, 1, 360, 420, 420, M['sand'], 'mid', 1.4); terrain('far', lambda X, Y: mountains(X, Y, 121, 340, 140)*smooth(420, 760, Y)-8, -1200, 1200, 380, 1500, 420, 190, M['rock'], 'far')
    houses([(x, y, 0) for x, y in ((-22, 62), (-13, 64), (18, 60), (28, 66), (-34, 72), (38, 76), (8, 78), (-6, 82), (-50, 66), (52, 70))], M['clay'], M['dark'], M['dark'], M['wood'], rnd, 'mid', 0)
    # tek kandilli sade oda
    boxes('oda', [(2, 52, -1, 9, 7, 4.4, 0)], M['clay'], 'mid'); boxes('kapi', [(3.4, 48.45, 0, 1.3, .2, 2.3, 0)], M['lit'], 'mid'); boxes('pen', [(-.4, 48.45, 1.5, .7, .2, .8, 0)], M['lit'], 'mid'); boxes('htl', [(2-4+i*.9, 48.3, 2.9, .16, .6, .16, 0) for i in range(10)], M['wood'], 'mid')
    point((3.4, 47, 1.3), (1, .58, .26), 420, .4)
    P = [palm(f'h{i}', M['bark'], M['leaf'], rnd, rnd.uniform(8, 12), 'mid') for i in range(4)]
    for p in P: p.location = (0, -500, 0)
    for i in range(46): x = rnd.uniform(-80, 80); inst(P[i % 4], (x, rnd.uniform(70, 150), -.4), rnd.uniform(0, 6.3), rnd.uniform(.8, 1.2), 'mid')
    for x, y, i, s in ((-9.5, 54, 0, 1.0), (13, 56, 2, 1.05), (-12.5, 58, 1, .85)): inst(P[i], (x, y, -.4), rnd.uniform(0, 6), s, 'mid')
    for x, y, i, s in ((-14, 16, 1, 1.1), (15.5, 17, 3, 1.05)): inst(P[i], (x, y, -.8), rnd.uniform(0, 6), s, 'near')
    sun((.5, .55, .5), (.62, .75, 1), 1.7, .012); camera((0, -6, 4.2), (0, 60, 8.6), 32); META['oda'] = project((2.6, 48, 1.5)); return ['far', 'mid', 'near'], .95

def s_ravza():
    reset((.66, .45, .38), 2600, [(-1, (.2, .15, .12)), (0, (1.05, .66, .44)), (.12, (.66, .52, .52)), (.5, (.2, .3, .48)), (1, (.07, .14, .32))], .85); M = std(); rnd = random.Random(61)
    M['green'] = mat('yesil', (.012, .13, .055), (.02, .17, .075), scale=.4, rough=.45, bump=.1, spec=.5); M['ivory'] = mat('fildisi', (.55, .48, .38), (.68, .61, .5), scale=.4, bump=.15, bscale=2); M['gold'] = mat('altin', (.75, .48, .13), rough=.3, bump=0, spec=.8); M['grey'] = mat('kursun', (.2, .21, .22), (.3, .31, .32), scale=.5, bump=.15)
    M['floor'] = mat('mermer', (.5, .47, .43), (.62, .59, .55), scale=.2, rough=.35, bump=.03, spec=.5)
    terrain('yer', lambda X, Y: 0*X, -500, 500, 4, 700, 8, 8, M['floor'], 'mid')
    def dome(x, y, z, r, m, layer='mid'):
        dr = lathe('kasnak', [(r*1.03, 0), (r*1.03, r*.55), (r*1.1, r*.58), (r*1.1, r*.66), (r*.99, r*.68)], 64, M['ivory'], layer); dr.location = (x, y, z)
        prof = [(r*math.cos(t)*(1+.05*math.sin(2*t)), r*.68+r*1.08*math.sin(t)) for t in np.linspace(0, math.pi/2-.03, 30)]
        o = lathe('kubbe', prof, 72, m, layer); o.location = (x, y, z)
        a = lathe('alem', [(r*.05, 0), (r*.09, r*.06), (r*.03, r*.12), (r*.07, r*.18), (r*.02, r*.24), (r*.045, r*.3), (.02, r*.5)], 16, M['gold'], layer); a.location = (x, y, z+r*1.74)
        n = 16; boxes('kp', [(x+math.cos(a)*r*1.035, y+math.sin(a)*r*1.035, z+r*.14, r*.1, r*.13, r*.3, a) for a in [2*math.pi*k/n for k in range(n)]], M['dark'], layer)
    def minaret(x, y, h, layer='mid', s=1.0):
        p = [(3.6, 0), (3.6, h*.28), (4.6, h*.285), (4.8, h*.31), (4.8, h*.33), (2.7, h*.33), (2.7, h*.55), (3.9, h*.565), (4, h*.59), (4, h*.605), (2.1, h*.605), (2.1, h*.76), (3, h*.775), (3.1, h*.795), (3.1, h*.805), (1.6, h*.805), (1.6, h*.87), (2, h*.88), (1.9, h*.91), (.25, h*.985), (.12, h*1.0)]
        o = lathe('minare', [(r*s, z) for r, z in p], 8 if False else 24, M['ivory'], layer, False); o.location = (x, y, 0)
        a = lathe('ma', [(.1, 0), (.42, .7), (.1, 1.3), (.3, 2), (.05, 3.4)], 12, M['gold'], layer); a.location = (x, y, h)
        n = 12; boxes('mp', [(x+math.cos(q)*2.68*s, y+math.sin(q)*2.68*s, h*.4, .3, .9, h*.09, q) for q in [2*math.pi*k/n for k in range(n)]], M['dark'], layer)
    B = [(0, 150, 0, 190, 80, 15, 0), (0, 150, 15, 191.5, 81.5, 1.2, 0)]; B += [(x, 109.4, 16.2, 1.0, 1.0, 1.9, 0) for x in np.arange(-94, 95, 2.35)]; boxes('cami', B, M['ivory'], 'mid')
    A = []; 
    for i in range(26):
        x = -91+i*7.28; A.append((x, 109.6, 1, 4.2, 1.6, 7.4, 0))
        o = lathe('kemer', [(2.1*math.cos(t), 2.5*math.sin(t)) for t in np.linspace(0, math.pi/2-.02, 10)], 24, M['dark'], 'mid'); o.location = (x, 109.9, 8.4); o.scale = (1, .55, 1)
    boxes('kemeralti', A, M['dark'], 'mid')
    dome(22, 136, 16, 9.2, M['green']); dome(-4, 146, 15, 5.6, M['grey']); 
    for i in range(9): dome(-84+i*9.4, 128, 15, 2.6, M['grey'])
    for i in range(6): dome(44+i*9.4, 128, 15, 2.6, M['grey'])
    minaret(47, 124, 66); minaret(-58, 176, 84); minaret(92, 176, 84); minaret(-97, 118, 84); minaret(100, 116, 84)
    terrain('far', lambda X, Y: mountains(X, Y, 131, 420, 150)*smooth(700, 1100, Y)-8, -1700, 1700, 650, 2100, 420, 180, M['rock'], 'far')
    P = [palm(f'h{i}', M['bark'], M['leaf'], rnd, rnd.uniform(9, 11), 'near') for i in range(3)]
    for p in P: p.location = (0, -500, 0)
    for x, y, i, s in ((-21, 26, 0, 1.15), (-27, 33, 1, 1.2), (24, 27, 2, 1.1), (31, 36, 0, 1.2)): inst(P[i], (x, y, 0), rnd.uniform(0, 6), s, 'near')
    sun((-.7, -.25, .2), (1, .66, .4), 3.6, .012); camera((4, -20, 6), (6, 130, 30), 30); META['kubbe'] = project((22, 136, 28)); return ['far', 'mid', 'near'], .1

for n in sys.argv[1].split(','):
    META.clear(); t = time.time(); layers, ex = globals()['s_'+n]()
    render(n, layers, OUT, W, SPP, ex, 'AgX - Medium High Contrast'); json.dump({'layers': layers, **META}, open(f'{OUT}/{n}.json', 'w')); print('DONE', n, round(time.time()-t, 1), META, flush=True)
