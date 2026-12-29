"""İnsan yürüyüşü ve koşusu. Ayak topukla basar, tabana yayılır, parmak ucuyla iter; basan taban yerde kaymaz.
Diz ve kalça açıları yürüyüş ölçümü yayınlarındaki normal eğrilere göre ayarlandı (yürüyüşte havada en çok ~60°, koşuda ~95° diz bükümü).
t=0 sağ topuğun yere değdiği an; gövde ölçüleri: kalça .65, bilek .07 (oyun birimi)."""
import numpy as np, math
from math import sin, cos, pi
from dort import cyc, w1, w2
HEEL, BALL, TOE, AY = -.05, .07, .115, .07
ss = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(min(1., max(0., (x - a) / (b - a))))
def plant(th):
    """taban th kadar eğikken (+ parmak ucunda, - topukta) bileğin yere değen ize göre yeri: (z, y)"""
    p = HEEL if th < 0 else BALL + (TOE - BALL) * ss(0, .9, th); s, c = sin(th), cos(th); return p + AY * s - p * c, AY * c + p * s
class Gait:
    """St: döngü yolu, D: basış payı, z0: topuk değerken ayak izinin kalçaya göre yeri"""
    def __init__(g, St, D, z0, th, zs, ys, x=.075):
        g.St, g.D, g.x, g.th = St, D, x, th; Z, Y = [], []
        for i in range(17): p = D * i / 16; a, b = plant(cyc(th, p)); Z.append((p, z0 - St * p + a)); Y.append((p, b))
        g.Z = Z + zs; g.Y = Y + ys
    def foot(g, p, s):
        """-> bilek (x, y, z), taban eğimi"""
        p %= 1; th = cyc(g.th, p); y = cyc(g.Y, p)
        if p > g.D: y = max(y, plant(th)[1] + .012 * sin(pi * (p - g.D) / (1 - g.D)))
        u = max(0., (p - g.D) / (1 - g.D)); return (s * (g.x - .014 * sin(pi * u)), y, cyc(g.Z, p)), th
WALK = Gait(1.05, .62, .25, [(0, -.33), (.06, -.06), (.1, 0), (.36, 0), (.46, .17), (.54, .52), (.62, .98), (.66, 1.06), (.75, .62), (.83, .1), (.89, -.16), (.96, -.33)], [(.7, -.15), (.78, .06), (.86, .2), (.93, .243)], [(.67, .172), (.74, .162), (.83, .1), (.92, .096)])
RUN = Gait(1.24, .36, .168, [(0, -.12), (.04, 0), (.17, 0), (.25, .22), (.36, .82), (.44, 1.25), (.56, 1.5), (.7, 1.05), (.84, .2), (.94, -.12)], [(.46, -.33), (.56, -.255), (.68, -.02), (.8, .19), (.89, .245), (.96, .2)], [(.43, .2), (.54, .305), (.64, .305), (.76, .235), (.88, .135), (.95, .098)], .06)
IT = Gait(.82, .66, .13, [(0, -.2), (.05, 0), (.3, 0), (.42, .22), (.54, .6), (.66, 1.0), (.7, 1.04), (.79, .55), (.88, .05), (.95, -.18)], [(.74, -.17), (.83, .02), (.9, .115), (.96, .125)], [(.71, .17), (.78, .16), (.87, .105), (.95, .085)], .085)   # yük iterken kısa, itişli adım
walk_y = lambda t: -.021 - .017 * w2(t, .025)
run_y = lambda t: -.03 - .024 * w2(t, .15)
