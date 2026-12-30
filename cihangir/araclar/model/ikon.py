"""Eşya/kaynak ikonları. kullanım: python ikon.py CIKTI [ad...]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portre import *
I = {}
def ik(f): I[f.__name__[2:]] = f; return f
M = mat
def al(): return M(ALTIN, 'metal', p=.2)
def don(objs, rx=0, ry=0, rz=0, o=1, p=(0, 0, 0)):
    m = Matrix.Translation(Vector(p)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Scale(o, 4)
    bpy.context.view_layer.update()
    for x in objs: x.matrix_world = m @ x.matrix_world
class Grup:
    def __enter__(s): s.o = set(bpy.data.objects); return s
    def __exit__(s, *a): s.n = [x for x in bpy.data.objects if x not in s.o]
def cokgen(pts, m, kal=.2, pah=.05, y=0):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y-kal/2, z)) for x, z in pts]); r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, kal, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = nesne(bm, m, 0, True); b = o.modifiers.new('b', 'BEVEL'); b.width = pah; b.segments = 3; b.limit_method = 'ANGLE'; return o
@ik
def i_yiyecek():
    g = random.Random(2)
    for i in range(11):
        a = (i-5)*.12+g.uniform(-.03, .03); y = g.uniform(-.15, .15); t = Vector((sin(a)*1.5, y, .35+cos(a)*.45)); boru([(sin(a)*-.5, y*.6, -1), (0, y*.4, -.25), t], .035, M('#d9a53a'), .03, 6, 1)
        d = Vector((sin(a), 0, cos(a)))
        for k in range(5):
            for q in (-1, 1): p = t+d*(k*.13-.2)+Vector((cos(a), 0, -sin(a)))*q*.075; kure(*p, .085, M('#f0bf45', p=.4), (.75, .75, 1.35), (0, a+q*.4, 0), seg=12)
    torna([(.24, -.12), (.30, 0), (.24, .12)], M('#b3402f', 'kumas'), 24, 1.1, 1, (0, 0, -.28))
@ik
def i_kereste():
    with Grup() as g:
        for x, z in ((-.42, -.45), (.42, -.45), (0, .27)):
            torna([(.41, -.95), (.42, .95)], M('#7a4a26', 'kil', s=(2, 14, 14)), 28, 1, 1, (x, 0, z), (pi/2, 0, 0), 0); torna([(0, 0), (.36, 0), (.41, .02)], M('#e6b878'), 28, 1, 1, (x, -.96, z), (pi/2, 0, 0), 0)
            for r in (.12, .24): torna([(r, 0), (r+.02, .012), (r+.04, 0)], M('#b9824a'), 28, 1, 1, (x, -.965, z), (pi/2, 0, 0), 0)
    don(g.n, 0, 0, .55)
@ik
def i_tas():
    with Grup() as g:
        for x, y, z, a, c in ((-.45, 0, -.45, .1, '#c3c1ba'), (.48, .05, -.45, -.12, '#b4b2ab'), (.02, -.05, .32, .2, '#d6d4cd')): o = kutu(x, y, z, .9, .75, .72, M(c, p=.75), (0, 0, a), pah=.12)
    don(g.n, .25, 0, .5)
@ik
def i_altin():
    g = random.Random(4)
    for x, n in ((-.52, 4), (.5, 3), (0, 6)):
        for k in range(n): torna([(0, 0), (.36, 0), (.40, .035), (.40, .125), (.36, .16), (0, .16)], al(), 36, 1, 1, (x+g.uniform(-.03, .03), (.25 if x else -.3), -.85+k*.17), (0, 0, 0), 0)
    torna([(0, 0), (.36, 0), (.41, .04), (.41, .12), (.36, .16), (.28, .16), (.26, .13), (0, .13)], al(), 40, 1.1, 1.1, (.55, -.62, -.42), (1.15, 0, .35), 0)
@ik
def i_elmas():
    m = M('#25b5e8', 'tas'); o = torna([(0, -1.0), (.86, .18), (.52, .62), (0, .62)], m, 8, sub=0); [setattr(p, 'use_smooth', False) for p in o.data.polygons]; o.rotation_euler = (.28, .12, .3); o = torna([(0, -.35), (.3, .06), (.18, .22), (0, .22)], M('#7fe4ff', 'tas'), 6, sub=0); [setattr(p, 'use_smooth', False) for p in o.data.polygons]; o.location = (.72, -.4, -.5); o.rotation_euler = (.3, .3, 0)
@ik
def i_ap(): cokgen([(.12, 1.0), (-.62, -.12), (-.08, -.12), (-.22, -1.0), (.62, .2), (.10, .2), (.42, 1.0)], M('#ffb52e', 'metal', p=.25), .34, .07).rotation_euler = (0, 0, .35)
def saat(c, ek=None):
    m = M('#7a4a26')
    for z in (-.86, .86): torna([(0, -.09), (.62, -.09), (.68, 0), (.62, .09), (0, .09)], al(), 36, 1, 1, (0, 0, z), sub=0)
    [boru([(.55*cos(a), .55*sin(a), -.8), (.55*cos(a), .55*sin(a), .8)], .06, al(), .06, 10, 0) for a in (.5, 2.1, 3.7, 5.3)]
    torna([(.42, -.76), (.47, -.5), (.32, -.18), (.07, 0), (.32, .18), (.47, .5), (.42, .76)], M(c, 'tas'), 36, sub=1); torna([(0, .74), (.3, .76)], M(c), 20)
    if ek: ek()
ik(lambda: None).__name__ if 0 else None
def cekic(x=0, z=0, o=1):
    with Grup() as g: boru([(0, 0, -.9), (0, 0, .5)], .10, M('#8a5a30'), .085, 12, 0); kutu(0, 0, .55, .95, .42, .42, M(CELIK, 'metal', p=.3), pah=.1); torna([(.13, .28), (.15, .33), (.13, .38)], al(), 20)
    don(g.n, 0, .6, .35, o, (x, -.75 if o < .9 else 0, z))
I['hiz'] = lambda: saat('#4fd07a')
I['hiz_insa'] = lambda: saat('#f0a53a', lambda: cekic(.45, -.45, .62))
def kitap(c, x=0, z=0, o=1, y=0):
    with Grup() as g:
        kutu(0, 0, 0, 1.25, .5, 1.6, M('#f4ead2'), pah=.03); [kutu(0, q*.29, 0, 1.38, .09, 1.74, M(c, 'kumas'), pah=.05) for q in (-1, 1)]; torna([(.33, -.87), (.33, .87)], M(c, 'kumas'), 20, .5, 1, (-.66, 0, 0), a0=pi/2, a1=3*pi/2, kal=.08, sub=0)
        [kutu(q*.60, -.34, w*.78, .22, .06, .22, al()) for q in (-1, 1) for w in (-1, 1)]; torna([(.26, -.02), (.32, .02), (.26, .06)], al(), 30, 1, 1, (0, -.33, 0), (pi/2, 0, 0)); kure(0, -.36, 0, .16, M('#ffe08a', 'tas'), (1, .5, 1))
    don(g.n, -.12, -.12, .5, o, (x, y, z))
I['hiz_bilim'] = lambda: saat('#4aa8f0', lambda: kitap('#2a5fae', .5, -.5, .5, -.7))
def kilicx(o=1, x=0, z=0, y=0, m2=None):
    with Grup() as g:
        for q in (-1, 1):
            with Grup() as h: cokgen([(-.10, -.35), (.10, -.35), (.10, .85), (0, 1.12), (-.10, .85)], M('#dfe5ee', 'metal', p=.16), .06, .025, 0); kutu(0, 0, -.38, .52, .14, .11, al(), pah=.04); boru([(0, 0, -.42), (0, 0, -.82)], .07, M('#7a2a22', 'kumas'), .07, 12, 0); kure(0, 0, -.90, .11, al())
            don(h.n, 0, q*.72, 0, 1, (0, q*.09, .05))
    don(g.n, 0, 0, .25, o, (x, y, z))
I['hiz_egitim'] = lambda: saat('#e85a4a', lambda: kilicx(.6, .42, -.42, -.72))
def arti(c, x=0, z=0, o=1, y=0): r = .34; o_ = cokgen([(r*a, r*b) for a, b in ((-1, 3), (1, 3), (1, 1), (3, 1), (3, -1), (1, -1), (1, -3), (-1, -3), (-1, -1), (-3, -1), (-3, 1), (-1, 1))], M(c, p=.35), .4/o*.6, .06); o_.scale = (o, o, o); o_.location = (x, y, z); o_.rotation_euler = (0, 0, .3); return o_
I['hiz_sifa'] = lambda: saat('#f3f0e6', lambda: arti('#3fb56a', .5, -.45, .55, -.72))
for a_, c_ in (('kitap1', '#3f9a4a'), ('kitap2', '#2f6fc0'), ('kitap3', '#7a3fb0'), ('kitap4', '#d07a1f')): I[a_] = lambda c_=c_: kitap(c_, o=1.05)
def bust(c, c2):
    m = M(c, 'metal', p=.24); kutu(0, 0, -.86, 1.0, .7, .22, M(c2, p=.3), pah=.05); torna([(.30, -.76), (.22, -.62), (.2, -.5)], m, 28); torna([(.2, -.52), (.55, -.42), (.62, -.2), (.46, .02), (.2, .08), (.17, .25)], m, 36, 1, .62); kure(0, -.02, .48, .33, m, (.92, 1, 1.15)); torna([(.35, .50), (.36, .62), (.28, .85), (.1, 1.0), (0, 1.02)], m, 30); torna([(.36, .46), (.42, .52), (.36, .58)], m, 30); [boru([(0, .30*cos(a)+.0, .55+.44*sin(a)), (0, .50*cos(a), .58+.62*sin(a))], .07, m, .05, 8, 1) for a in [radians(20+i*14) for i in range(10)]]; boru([(0, -.32, .5), (0, -.42, .38)], .045, m, .07, 8, 1)
for a_, c_, d_ in (('heykel1', '#4aa85a', '#2b6a3a'), ('heykel2', '#3f86d8', '#1f4a86'), ('heykel3', '#9a55d8', '#55288a'), ('heykel4', '#f0a52a', '#a8561a')): I[a_] = lambda c_=c_, d_=d_: bust(c_, d_)
def anahtar(c):
    with Grup() as g: m = M(c, 'metal', p=.2); torna([(.30, -.08), (.42, 0), (.30, .08), (.22, 0), (.30, -.08)], m, 40, 1, 1, (0, 0, .62), (pi/2, 0, 0)); boru([(0, 0, .28), (0, 0, -.95)], .09, m, .09, 14, 0); [kutu(.20, 0, z, .32, .13, .13, m, pah=.03) for z in (-.62, -.86)]; torna([(.11, .18), (.17, .23), (.11, .28)], m, 24); kure(0, 0, .62, .15, M('#c23a34' if c == ALTIN else '#2a78b5', 'tas'), (1, .5, 1))
    don(g.n, 0, .7, .3, 1.05)
I['anahtar1'] = lambda: anahtar('#cdd6e0'); I['anahtar2'] = lambda: anahtar(ALTIN)
def sandik(c, c2, acik=0):
    with Grup() as g:
        w = M(c); k = M(c2, 'metal', p=.22); kutu(0, 0, -.42, 1.7, 1.1, .8, w, pah=.06); [kutu(x, 0, -.42, .16, 1.16, .86, k, pah=.03) for x in (-.72, 0, .72)]; kutu(0, 0, -.80, 1.78, 1.18, .12, k, pah=.03); kutu(0, 0, -.05, 1.78, 1.18, .10, k, pah=.03)
        with Grup() as h:
            torna([(.56, -.85), (.56, .85)], w, 24, 1, 1, (0, 0, 0), (0, pi/2, 0), 0, a0=pi/2-.0, a1=3*pi/2, kal=.06); [torna([(.56, -.08), (.61, -.08), (.61, .08), (.56, .08)], k, 24, 1, 1, (x, 0, 0), (0, pi/2, 0), 0, a0=pi/2, a1=3*pi/2) for x in (-.74, 0, .74)]; [torna([(0, 0), (.58, 0)], w, 24, 1, 1, (x, 0, 0), (0, pi/2, 0), 0, a0=pi/2, a1=3*pi/2) for x in (-.84, .84)]
        don(h.n, 0, 0, 0, 1, (0, 0, .02)) if not acik else don(h.n, -1.25, 0, 0, 1, (0, .42, .36))
        if not acik: kutu(0, -.60, .02, .30, .10, .36, k, pah=.05); kure(0, -.66, .02, .07, M('#1a1210'))
        else: r = random.Random(3); kure(0, 0, -.12, .52, M('#ffd45a', 'tas'), (1.45, .85, .5)); [torna([(0, 0), (.14, 0), (.16, .02), (.14, .05), (0, .05)], al(), 20, 1, 1, (r.uniform(-.6, .6), r.uniform(-.4, .3), .08+r.uniform(0, .14)), (r.uniform(-.8, .8), r.uniform(-.8, .8), 0), 0) for _ in range(16)]; [kure(r.uniform(-.5, .5), r.uniform(-.45, 0), .16, .10, M(c__, 'tas')) for c__ in ('#c23a34', '#2a78b5', '#1fae6a')]
    don(g.n, .12, 0, .5, .98, (0, 0, .1 if not acik else -.05))
I['sandik1'] = lambda: sandik('#5f6f86', '#d5dde6'); I['sandik2'] = lambda: sandik('#8a2f2a', ALTIN); I['sandik1a'] = lambda: sandik('#5f6f86', '#d5dde6', 1); I['sandik2a'] = lambda: sandik('#8a2f2a', ALTIN, 1)
def kalkan(c, c2, o=1, x=0, z=0, y=0, kenar=None):
    P = [(0, 1.0), (.42, .84), (.80, .78), (.80, .1), (.62, -.45), (.3, -.8), (0, -1.02), (-.3, -.8), (-.62, -.45), (-.80, .1), (-.80, .78), (-.42, .84)]
    with Grup() as g: cokgen(P, M(kenar or ALTIN, 'metal', p=.22), .24, .07); cokgen([(a*.82, b*.82) for a, b in P], M(c, p=.3), .30, .05, -.03); cokgen([(0, .62), (.14, .2), (.55, .18), (.22, -.08), (.35, -.52), (0, -.25), (-.35, -.52), (-.22, -.08), (-.55, .18), (-.14, .2)], M(c2, 'metal', p=.2), .1, .02, -.20)
    don(g.n, 0, 0, .3, o, (x, y, z))
@ik
def i_kalkan(): kalkan('#2f7fc0', ALTIN)
@ik
def i_savunma(): kalkan('#3f8a4a', '#e8edf2')
def tomar(c='#e8d3a0', muhur='#b3202e', o=1):
    with Grup() as g:
        levha([[(-.62, -.10*sin(j*.8), .75-.25*j), (0, -.12*sin(j*.8)-.03, .75-.25*j), (.62, -.10*sin(j*.8), .75-.25*j)] for j in range(7)], M(c, 'kumas'), .04, 2); [torna([(.15, -.72), (.15, .72)], M(koyu_(c)), 24, 1, 1, (0, -.02, z), (0, pi/2, 0), 0) or [torna([(0, -.1), (.12, -.1), (.17, 0), (.10, .12), (0, .14)], al(), 20, 1, 1, (q*.78, -.02, z), (0, q*pi/2, 0)) for q in (-1, 1)] for z in (.82, -.82)]
        torna([(0, 0), (.24, 0), (.26, .05), (.18, .09), (0, .09)], M(muhur, p=.3), 26, 1, 1, (.25, -.16, -.42), (pi/2, 0, 0)) if muhur else None
    don(g.n, 0, .14, .3, o); return g
def koyu_(h): return '#'+''.join(f'{int(int(h[i:i+2], 16)*.8):02x}' for i in (1, 3, 5))
@ik
def i_isinlanma(): tomar('#cfe0ea', None); torna([(.26, -.03), (.34, 0), (.26, .03)], M('#7a3fd8', 'tas'), 30, 1, 1, (.0, -.26, .05), (pi/2, 0, .3)); kure(0, -.30, .05, .17, M('#b07aff', 'tas'))
@ik
def i_posta(): tomar()
@ik
def i_gorev(): tomar('#efe0b8', None); [boru([(-.36, -.24, z), (.34, -.40, z-.02)], .045, M('#6b4a30'), .045, 8, 0) for z in (.38, .12, -.14)]; 
@ik
def i_saldiri(): kilicx(1.0)
@ik
def i_piyade(): kalkan('#b3302e', ALTIN, .82, .14, -.12, -.2, '#c9d1dc'); kilicx(.01, 5, 5); [don(h, 0, -.6, .2, .98, (-.18, .22, .12)) for h in [kilic1()]]
def kilic1():
    with Grup() as h: cokgen([(-.12, -.35), (.12, -.35), (.12, .9), (0, 1.15), (-.12, .9)], M('#dfe5ee', 'metal', p=.16), .07, .03, 0); kutu(0, 0, -.38, .60, .16, .13, al(), pah=.04); boru([(0, 0, -.42), (0, 0, -.86)], .08, M('#7a2a22', 'kumas'), .08, 12, 0); kure(0, 0, -.95, .13, al())
    return h.n
@ik
def i_okcu():
    with Grup() as g: boru([(.30, 0, -1.0), (-.12, 0, -.86), (-.50, 0, -.45), (-.56, 0, 0), (-.50, 0, .45), (-.12, 0, .86), (.30, 0, 1.0)], .09, M('#8a4f26'), .09, 12, 2); boru([(.30, 0, -1.0), (.30, 0, 1.0)], .015, M('#f3ead6'), .015, 6, 0); torna([(.12, -.18), (.13, 0), (.12, .18)], M('#b3302e', 'kumas'), 20, 1, 1, (-.55, 0, 0)); boru([(-.95, 0, 0), (.62, 0, 0)], .04, M('#d9b070'), .04, 8, 0); torna([(0, 0), (.15, 0), (0, .38)], M('#dfe5ee', 'metal', p=.2), 4, 1, .4, (-.92, 0, 0), (0, -pi/2, 0), 0); [cokgen([(.45+.12*k, 0), (.62+.12*k, .17), (.78+.12*k, .17), (.6+.12*k, 0), (.78+.12*k, -.17), (.62+.12*k, -.17)], M('#e8574a'), .03, .005) for k in (0,)]
    don(g.n, 0, -.5, .3, .98)
@ik
def i_suvari():
    m = M('#8a5230', p=.45); y = M('#2b1a12', 'kil')
    L = [kure(.16, 0, .42, .36, m, (1.05, .72, .95)), boru([(.05, 0, .42), (-.35, 0, .12), (-.72, 0, -.12)], .30, m, .19, 18, 1), kure(-.74, 0, -.13, .20, m, (1, .9, .95)), boru([(.22, 0, .45), (.42, 0, -.15), (.36, 0, -.95)], .33, m, .48, 18, 1)]; birlestir(L, m, .03, 8)
    [boru([(.10, q*.16, .66), (.10, q*.22, 1.04)], .11, m, .02, 10, 1) for q in (-1, 1)]; [boru([(.10+.09*i, 0, .84-.02*i*i), (.42+.07*i, 0, .72-.20*i), (.60+.05*i, 0, .42-.24*i)], .11, y, .03, 8, 2) for i in range(6)]; kure(-.10, -.25, .44, .075, M('#120b08', 'goz')); kure(-.12, -.31, .47, .02, M('#ffffff', 'isikli')); kure(-.84, -.12, -.08, .045, M('#3a2015'))
    [torna([(.30, -.03), (.335, 0), (.30, .03)], M('#b3302e', 'kumas'), 24, 1, .85, (-.28, 0, .16), (0, .9, 0))]; boru([(-.25, -.27, .12), (.18, -.33, .28), (.5, -.35, .1)], .035, M('#b3302e', 'kumas'), .035, 8, 1); kure(-.27, -.30, .12, .08, al())
@ik
def i_kusatma():
    with Grup() as g:
        w = M('#8a5a30'); [kutu(0, q*.42, -.55, 1.8, .16, .2, w, pah=.03) for q in (-1, 1)]; [torna([(.24, -.07), (.33, -.05), (.33, .05), (.24, .07), (.24, -.07)], M('#5b3a20'), 30, 1, 1, (x, q*.58, -.65), (pi/2, 0, 0)) or [boru([(x-.28*cos(a), q*.58, -.65-.28*sin(a)), (x+.28*cos(a), q*.58, -.65+.28*sin(a))], .035, w, .035, 6, 0) for a in (0, pi/3, 2*pi/3)] or kure(x, q*.62, -.65, .09, al()) for x in (-.62, .62) for q in (-1, 1)]
        [boru([(.35, q*.40, -.5), (.05, q*.40, .35)], .08, w, .08, 10, 0) or boru([(-.35, q*.40, -.5), (.05, q*.40, .35)], .08, w, .08, 10, 0) for q in (-1, 1)]; boru([(.05, -.48, .35), (.05, .48, .35)], .07, M(CELIK, 'metal'), .07, 10, 0); boru([(.75, 0, -.30), (-.70, 0, .82)], .085, M('#a8703a'), .07, 10, 0); torna([(0, 0), (.26, .06), (.32, .2)], M('#5b3a20'), 24, 1, 1, (-.74, 0, .80), (0, -.3, 0), kal=.05); kure(-.80, 0, 1.0, .25, M('#8d8a82', p=.8)); kutu(.72, 0, -.30, .4, .42, .4, M('#8d8a82', p=.8), (0, .6, 0), pah=.07)
    don(g.n, .15, 0, .5, .92)
@ik
def i_canta(): torna([(.55, -.95), (.80, -.7), (.84, -.2), (.62, .25), (.36, .42), (.50, .62), (.40, .70)], M('#a8703a', 'kumas'), 40, 1, .8, f=lambda a, r, z: (r*(1+.03*sin(a*9)*(z > .1)), z)); torna([(.37, .36), (.45, .42), (.37, .48)], M('#c23a34', 'kumas'), 30, 1, .8); torna([(0, 0), (.26, 0), (.30, .04), (.26, .08), (0, .08)], al(), 30, 1, 1, (0, -.66, -.3), (pi/2+.1, 0, 0)); [torna([(0, 0), (.16, 0), (.18, .02), (.16, .05), (0, .05)], al(), 24, 1, 1, (x, y, .72), (a, .4, 0), 0) for x, y, a in ((-.15, 0, .5), (.18, -.05, 1.0), (0, .1, .2))]
@ik
def i_ittifak():
    for q, c in ((-1, '#2f6fc0'), (1, '#c23a34')):
        with Grup() as g: boru([(0, 0, -1.05), (0, 0, 1.0)], .055, M('#d9b070'), .055, 10, 0); kure(0, 0, 1.03, .11, al()); levha([[(.05+.24*i, -.10*sin(i*1.3), .88-.42*j-.04*i) for i in range(5)] for j in range(3)], M(c, 'kumas'), .03, 2)
        don(g.n, 0, q*.32, 0 if q > 0 else pi, 1, (q*-.28, q*-.05, 0))
    kalkan('#f0e6cf', ALTIN, .55, 0, -.38, -.35)
@ik
def i_kumandan():
    m = M(ALTIN, 'metal', p=.2); torna([(.66, -.55), (.74, -.1), (.72, .28), (.52, .62), (.2, .78), (0, .8)], m, 44, .92, 1, a0=-.12*pi, a1=1.12*pi, kal=.06); torna([(.74, .02), (.72, .28), (.52, .62), (.2, .78), (0, .8)], m, 44, .92, 1); torna([(.74, .0), (.82, .06), (.74, .12)], M('#c9d1dc', 'metal'), 44, .92, 1); [boru([(0, .72*cos(a), .08+.72*sin(a)), (0, 1.0*cos(a)-.02, .16+1.02*sin(a))], .10, M('#b3202e', 'kil', s=(30, 5, 5)), .13, 8, 1) for a in [radians(12+i*8) for i in range(22)]]; [levha([[(q*.66, -.34, -.02), (q*.40, -.66, -.02)], [(q*.66, -.36, -.4), (q*.44, -.66, -.35)], [(q*.55, -.40, -.8), (q*.36, -.58, -.72)]], m, .06) for q in (-1, 1)]; kutu(0, -.80, -.12, .10, .06, .4, m); kure(0, .1, -.2, .5, M('#1a1210'))
    don([o for o in bpy.data.objects if o.type == 'MESH'], 0, 0, .5, 1, (0, 0, -.12))
@ik
def i_ayar():
    P = []; n = 8
    for i in range(n):
        for a, r in ((-.30, .72), (-.20, .98), (.20, .98), (.30, .72)): t = 2*pi*(i+a)/n; P.append((r*cos(t), r*sin(t)))
    cokgen(P, M('#b9c2cd', 'metal', p=.25), .34, .06); torna([(.32, -.2), (.46, -.22), (.46, .22), (.32, .2)], al(), 36, 1, 1, (0, 0, 0), (pi/2, 0, 0)); torna([(0, 0), (.33, 0)], M('#2a2f3a'), 30, 1, 1, (0, -.12, 0), (pi/2, 0, 0)); don([o for o in bpy.data.objects if o.type == 'MESH'], 0, 0, .35)
@ik
def i_kupa(): torna([(.42, -.95), (.44, -.80), (.16, -.68), (.11, -.35), (.22, -.22), (.50, -.05), (.62, .35), (.66, .85), (.60, .85), (.50, .3), (0, .1)], al(), 44, sub=1); [boru([(q*.60, 0, .70), (q*.98, 0, .72), (q*1.0, 0, .30), (q*.52, 0, .02)], .06, al(), .06, 10, 2) for q in (-1, 1)]; cokgen([(.26*cos(pi/2+i*pi/5)*(1 if i % 2 == 0 else .45), .42+.26*sin(pi/2+i*pi/5)*(1 if i % 2 == 0 else .45)) for i in range(10)], M('#c23a34', 'tas'), .1, .02, -.63)
@ik
def i_durbun():
    with Grup() as g: [torna([(r0, z0), (r1, z1)], M(c, 'metal' if c != '#7a2f26' else 'mat', p=.25), 32, sub=0) for r0, z0, r1, z1, c in ((.22, -1.0, .22, -.35, ALTIN), (.29, -.35, .29, .3, '#7a2f26'), (.37, .3, .40, 1.0, ALTIN))]; [torna([(r, z-.05), (r+.06, z), (r, z+.05)], al(), 32) for r, z in ((.22, -.96), (.29, -.32), (.37, .32), (.40, .96))]; torna([(0, 1.0), (.38, .98)], M('#6fd0f0', 'goz'), 30)
    don(g.n, .55, .75, .2, 1.0)
@ik
def i_harita(): levha([[(-.95+.38*i, -.16*(1 if i % 2 else -1), .72-.72*j) for i in range(6)] for j in range(3)], M('#ecd9a8', 'kumas'), .03, 0); [kure(x, -.2, z, r, M(c), (1, .15, .8)) for x, z, r, c in ((-.5, .28, .22, '#7fb35a'), (.15, -.25, .27, '#7fb35a'), (.62, .3, .16, '#5aa6c9'))]; kure(.28, -.42, .62, .22, M('#d8362e', p=.25)); boru([(.28, -.42, .48), (.28, -.34, .02)], .17, M('#d8362e', p=.25), .01, 16, 1); kure(.28, -.62, .64, .08, M('#ffffff'))
@ik
def i_sehir():
    with Grup() as g:
        t = M('#d9cdb4', p=.7); [torna([(.30, -.8), (.26, .25), (.33, .32), (.33, .5)], t, 24, 1, 1, (x, y, 0)) or torna([(.40, .45), (0, 1.05)], M('#c2472f', p=.5), 24, 1, 1, (x, y, 0), sub=0) for x, y in ((-.68, 0), (.68, 0))]; kutu(0, .1, -.32, 1.2, .5, .95, t, pah=.03); [kutu(x, -.05, .24, .2, .2, .2, t, pah=.02) for x in (-.36, 0, .36)]; torna([(0, 0), (.27, 0)], M('#4a2c1a'), 24, 1, 1, (0, -.18, -.38), (pi/2, 0, 0)); kutu(0, -.17, -.6, .54, .04, .44, M('#4a2c1a')); torna([(.36, .2), (.33, .62)], t, 20, 1, 1, (0, .3, 0)); torna([(.46, .6), (0, 1.25)], M('#c2472f', p=.5), 24, 1, 1, (0, .3, 0), sub=0)
    don(g.n, .15, 0, .4, .98, (0, 0, -.1))
@ik
def i_yardim():
    for q, c in ((-1, '#e8b48c'), (1, '#b97a4e')):
        with Grup() as g: boru([(-1.05, 0, 0), (-.55, 0, 0)], .27, M('#2f6fc0' if q < 0 else '#b3302e', 'kumas'), .24, 16, 1); L = [boru([(-.6, 0, 0), (-.15, 0, 0)], .20, M(c, 'ten'), .23, 16, 1), kure(0, 0, 0, .27, M(c, 'ten'), (1.1, .7, 1))]+[boru([(.05, -.1*q, .20-.13*k), (.34, -.16*q, .18-.13*k), (.40, .08*q, .16-.13*k)], .085, M(c, 'ten'), .075, 10, 1) for k in range(4)]; birlestir(L, M(c, 'ten'), .025, 6)
        don(g.n, 0, -.45 if q < 0 else -.45+0, 0 if q < 0 else pi, 1.0, (q*.12, q*-.12, 0)) if q < 0 else don(g.n, 0, .45, pi, 1.0, (.12, -.12, 0))
@ik
def i_bilim(): torna([(.12, .95), (.17, .9), (.14, .45), (.62, -.45), (.66, -.75), (.5, -.9), (0, -.92)], M('#bfe6f2', 'goz'), 40) if 0 else None; kitap('#2a5fae', 0, -.35, .82, .2); torna([(0, -.55), (.42, -.5), (.52, -.2), (.36, .12), (.13, .28), (.13, .62), (.19, .66)], M('#3fd0b0', 'tas'), 36, 1, 1, (.05, -.55, .28)); torna([(.10, 0), (.13, .2), (0, .2)], M('#a8703a'), 20, 1, 1, (.05, -.55, .90)); [kure(.05+x, -.6, .28+z, .05, M('#eafff8', 'isikli')) for x, z in ((-.15, -.2), (.12, -.05), (.0, .1))]
I['insa'] = lambda: cekic()
@ik
def i_sifa(): arti('#3fb56a', 0, 0, .98)
@ik
def i_hediye():
    with Grup() as g: kutu(0, 0, -.25, 1.4, 1.2, 1.05, M('#b3302e', p=.4), pah=.05); kutu(0, 0, .36, 1.55, 1.35, .28, M('#c9423a', p=.4), pah=.05); kutu(0, 0, -.1, .28, 1.4, 1.22, al(), pah=.02); kutu(0, 0, -.1, 1.6, .28, 1.22, al(), pah=.02); [boru([(0, 0, .5), (q*.5, 0, .98), (q*.62, 0, .66), (0, 0, .5)], .09, al(), .09, 10, 2) for q in (-1, 1)]
    don(g.n, .15, 0, .5, .95, (0, 0, -.05))
@ik
def i_guc(): cokgen([(0, 1.0), (.85, .1), (.42, .1), (.42, -.35), (-.42, -.35), (-.42, .1), (-.85, .1)], M('#4fc06a', 'metal', p=.25), .34, .07).rotation_euler = (0, 0, .3); o = cokgen([(-.42, -.5), (.42, -.5), (.42, -.85), (-.42, -.85)], M('#4fc06a', 'metal', p=.25), .34, .07); o.rotation_euler = (0, 0, .3)
@ik
def i_tac(): torna([(.72, -.55), (.76, -.55), (.80, -.12), (.76, -.10)], al(), 48, 1, .9); [torna([(.74, z-.05), (.82, z), (.74, z+.05)], al(), 48, 1, .9) for z in (-.52, -.12)]; [boru([(cos(a)*.76, sin(a)*.70, -.15), (cos(a)*.88, sin(a)*.80, .55)], .19, al(), .03, 12, 1) or kure(cos(a)*.89, sin(a)*.81, .60, .10, M(('#c23a34', '#2a78b5')[i % 2], 'tas')) for i, a in enumerate([2*pi*i/8-pi/2 for i in range(8)])]; [kure(cos(a)*.82, sin(a)*.74, -.32, .10, M('#1fae6a', 'tas')) for a in [2*pi*(i+.5)/8-pi/2 for i in range(8)]]; torna([(.7, -.2), (.6, .2), (.3, .42), (0, .48)], M('#8f1f2e', 'kumas'), 40, 1, .9)
@ik
def i_demir(): [don([kutu(0, 0, 0, 1.35, .55, .38, M('#8f9aa8', 'metal', p=.32), pah=.1)], 0, 0, a, 1, p) for a, p in ((.45, (-.12, .2, -.55)), (.6, (.2, -.25, -.45)), (.2, (0, 0, -.02)))]
@ik
def i_deri(): levha([[(-.8+.1*sin(j*2)+.4*i, -.12*sin(i*1.3+j), .85-.42*j+.08*sin(i*3)) for i in range(5)] for j in range(5)], M('#a5622c', 'kurk'), .10, 2); [boru([(-.62+.3*i, -.24, .55), (-.55+.3*i, -.24, .3)], .025, M('#f3ead6'), .025, 6, 0) for i in range(5)]
@ik
def i_kemik():
    for q in (-1, 1):
        with Grup() as g: boru([(0, 0, -.7), (0, 0, .7)], .14, M('#f0e6cc', p=.4), .14, 14, 0); [kure(x*.13, 0, z*.78, .19, M('#f0e6cc', p=.4)) for x in (-1, 1) for z in (-1, 1)]
        don(g.n, 0, q*.75, 0, 1.05, (0, q*.16, 0))
@ik
def i_abanoz(): [don([kutu(0, 0, 0, 1.7, .42, .22, M(c, 'kil', s=(2, 16, 16)), pah=.05)], 0, 0, a, 1, p) for a, p, c in ((.3, (0, .2, -.6), '#4a2a1a'), (.5, (.05, -.2, -.34), '#5b3420'), (.25, (-.05, .05, -.08), '#6b3f26'))]
@ik
def i_silah(): don(kilic1(), 0, .6, .25, 1.0)
@ik
def i_migfer(): m = M('#c9d1dc', 'metal', p=.2); torna([(.74, -.35), (.77, 0), (.70, .3), (.42, .62), (.12, .92), (.05, 1.1), (0, 1.15)], m, 44); torna([(.74, -.38), (.85, -.3), (.85, -.16), (.75, -.08)], al(), 44); kutu(0, -.84, -.42, .12, .06, .42, al()); torna([(.76, -.34), (.80, -.6), (.92, -.95)], M('#a7afba', 'zincir'), 44, a0=-.15*pi, a1=1.15*pi, kal=.05); kure(0, -.80, .12, .10, M('#c23a34', 'tas'), (1, .5, 1.2))
@ik
def i_zirh(): m = M('#c9d1dc', 'metal', p=.22); torna([(.48, -.95), (.52, -.6), (.68, -.1), (.72, .3), (.55, .62), (.34, .74)], m, 44, 1, .66); [kure(q*.72, 0, .42, .36, m, (.95, .9, .7), (0, q*.5, 0)) for q in (-1, 1)]; torna([(.34, .70), (.42, .76), (.34, .82)], al(), 40, 1, .8); [boru([(q*.02, -.50, .25), (q*.32, -.47, .42), (q*.6, -.32, .5)], .04, al(), .02, 8, 2) for q in (-1, 1)]; kure(0, -.50, .2, .13, M('#c23a34', 'tas'), (1, .5, 1.2)); torna([(.55, -.66), (.60, -.6), (.57, -.5)], al(), 44, 1, .66)
@ik
def i_bot():
    m = M('#7a4526', p=.55)
    for x, y in ((-.35, .25), (.32, -.2)): torna([(.30, -.55), (.27, -.1), (.36, .6), (.40, .82)], m, 30, 1, 1, (x+.12, y, 0)); kure(x-.10, y, -.68, .30, m, (1.75, .95, .72)); torna([(.36, .72), (.46, .80), (.46, .9), (.36, .95)], M('#e6d9bf', 'kurk'), 30, 1, 1, (x+.12, y, 0)); kutu(x-.08, y, -.90, 1.0, .5, .12, M('#3a2015'), pah=.05); torna([(.29, -.3), (.34, -.25), (.29, -.2)], al(), 28, 1, 1, (x+.12, y, 0))
@ik
def i_yildiz(): cokgen([(1.0*cos(pi/2+i*pi/5)*(1 if i % 2 == 0 else .46), 1.0*sin(pi/2+i*pi/5)*(1 if i % 2 == 0 else .46)) for i in range(10)], M('#ffc637', 'metal', p=.2), .34, .10).rotation_euler = (0, 0, .25)
@ik
def i_kilit(): kutu(0, 0, -.35, 1.2, .5, 1.0, al(), pah=.1); torna([(.40, -.08), (.48, 0), (.40, .08), (.33, 0), (.40, -.08)], M('#c9d1dc', 'metal'), 40, 1, 1, (0, 0, .25), (pi/2, 0, 0)); kure(0, -.27, -.25, .13, M('#1a1210')); boru([(0, -.27, -.25), (0, -.27, -.58)], .06, M('#1a1210'), .10, 10, 0)
@ik
def i_hile():
    with Grup() as g:
        boru([(0, 0, -1.15), (0, 0, .30)], .095, M('#3b2350', p=.35), .075, 20, 1); torna([(.10, -1.18), (.15, -1.10), (.13, -.98), (.10, -.94)], al(), 28); torna([(.09, .12), (.14, .20), (.12, .30), (.07, .36)], al(), 28)
        cokgen([(.62*cos(pi/2+i*pi/5)*(1 if i % 2 == 0 else .47), .72+.62*sin(pi/2+i*pi/5)*(1 if i % 2 == 0 else .47)) for i in range(10)], M('#ffc637', 'metal', p=.2), .30, .08); kure(0, -.17, .72, .15, M('#b04be0', 'tas'), (1, .55, 1))
    don(g.n, 0, .62, 0, .98, (-.18, 0, -.12))
    for x, z, r, c in ((-.62, .62, .26, '#7fe3ff'), (.72, -.42, .22, '#ff9be0'), (-.78, -.18, .15, '#ffe08a')):
        cokgen([(x+r*cos(pi/2+i*pi/4)*(1 if i % 2 == 0 else .34), z+r*sin(pi/2+i*pi/4)*(1 if i % 2 == 0 else .34)) for i in range(8)], M(c, 'tas'), .14, .02)
def sahne_i(f, W, orn):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for me in list(bpy.data.meshes): bpy.data.meshes.remove(me)
    f(); s = bpy.context.scene; w = s.world or bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .68, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .75
    def isik(p, e, b, c): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = b; l.color = c; o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
    isik((-3, -4, 4.4), 520, 2.4, (1, .94, .84)); isik((4, -3, .5), 160, 3, (.7, .82, 1)); isik((1.5, 3.4, 3.5), 420, 2, (1, .85, .6))
    k = bpy.data.cameras.new('k'); k.lens = 80; o = bpy.data.objects.new('k', k); bpy.context.collection.objects.link(o); o.location = (0, -5.45, 1.35); o.rotation_euler = (Vector((0, 0, .02))-o.location).to_track_quat('-Z', 'Y').to_euler(); s.camera = o
    r = s.render; r.engine = 'CYCLES'; s.cycles.samples = orn; s.cycles.use_denoising = True; s.cycles.max_bounces = 5; r.film_transparent = True; r.resolution_x = r.resolution_y = W; r.resolution_percentage = 100; r.threads_mode = 'FIXED'; r.threads = int(os.environ.get('IP', 1)); s.view_settings.view_transform = 'Khronos PBR Neutral'; s.view_settings.exposure = .15; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'
if __name__ == '__main__':
    C = sys.argv[1]; L = sys.argv[2:] or list(I); hata = []
    for a in L:
        try: sahne_i(I[a], 192, 24); bpy.context.scene.render.filepath = f'{C}/{a}.png'; bpy.ops.render.render(write_still=True)
        except Exception as e: hata.append((a, repr(e)))
    print('HATA', hata)
