"""16 katmanlı gri detay dokusu (256x256, döşenebilir) -> varlik/doku.webp (dikey şerit)."""
import numpy as np, os
from PIL import Image
from scipy.ndimage import gaussian_filter
N = 256; g = np.random.RandomState(7); yy, xx = np.mgrid[0:N, 0:N]/N
def gur(s, a=1): z = gaussian_filter(g.randn(N, N), s, mode='wrap'); return z/z.std()*a
def isik(h, k=1.): # yükseklikten sol-üst ışık
    dx = np.roll(h, 1, 1)-np.roll(h, -1, 1); dy = np.roll(h, 1, 0)-np.roll(h, -1, 0); return (-dx*.6+ -dy*1.0)*k
def bloklar(sat, sut, der=.05, kay=.5, dgs=.1, puruz=0, jit=0):
    r = np.floor(yy*sat).astype(int); fy = yy*sat-r; u = xx*sut+(r % 2)*kay
    if jit: u = u+jit*np.sin(r*12.9)
    c = np.floor(u).astype(int) % sut; fx = u-np.floor(u); ton = g.rand(sat+1, sut+1)[r, c]
    ex = np.minimum(fx, 1-fx)/sut*max(sat, sut); ey = np.minimum(fy, 1-fy)/sat*max(sat, sut); e = np.minimum(ex, ey)
    if puruz: e = e+gur(3, puruz)
    h = np.clip(e/der, 0, 1); h = h*h*(3-2*h); return h, ton
K = []
def ekle(v): K.append(np.clip(v, 0, 1.35))
ekle(1+gur(1.2, .012)+gur(12, .02))                                                       # düz
h, t = bloklar(6, 4, .07, .5, puruz=.008); ekle(.70+.24*h+(t-.5)*.14+isik(h*.5, .5)+gur(1, .025)+gur(9, .03))  # kesme taş
# moloz: voronoi
P = g.rand(46, 2); d = np.stack([np.hypot((xx-p[0]+.5) % 1-.5, ((yy-p[1]+.5) % 1-.5)*1.25) for p in P]); s = np.sort(d, 0); e = np.clip((s[1]-s[0])/.035, 0, 1); id_ = d.argmin(0); tt = g.rand(46)[id_]
ekle(.62+.34*e+(tt-.5)*.2+isik(gaussian_filter(e, 1.5, mode='wrap'), 1.1)+gur(1, .025))
# kiremit: dalgalı kolonlar + sıra gölgesi
c = 10; r = 8; ry = yy*r; row = np.floor(ry); fy = ry-row; w = .5+.5*np.cos((xx*c)*2*np.pi); tn = g.rand(r, c)[row.astype(int), np.floor(xx*c+.5).astype(int) % c]
ekle(.66+.32*w**.8+(tn-.5)*.16-.30*np.exp(-(fy)/.10)*(.5+.5*w)+.08*np.exp(-((fy-.9)/.12)**2)+gur(1, .02))
# tahta: dikey kalaslar
c = 6; u = xx*c; k = np.floor(u).astype(int); fx = u-k; ton = g.rand(c)[k]; dam = gaussian_filter(g.randn(N, N), (22, .9), mode='wrap'); dam /= dam.std(); e = np.clip(np.minimum(fx, 1-fx)/.06, 0, 1)
ekle(.62+.34*e+(ton-.5)*.18+dam*.05)
z = gaussian_filter(g.randn(N, N), (9, .8), mode='wrap'); z /= z.std(); ry = yy*4; fy = ry-np.floor(ry); ekle(.93+z*.09-.2*np.exp(-fy/.09))        # saz
ekle(.98+gur(1, .018)+gur(18, .035)-.10*np.clip(gur(6)-1.6, 0, 1))                          # sıva
h, t = bloklar(7, 7, .16, .5, puruz=.05, jit=.3); ekle(.72+.24*h+(t-.5)*.16+isik(gaussian_filter(h, 2, mode='wrap'), .8)+gur(1, .02))    # kaldırım
u = xx*6; fx = u-np.floor(u); ekle(.96-.16*np.exp(-(np.minimum(fx, 1-fx)/.05)**2)+.05*np.exp(-((fx-.12)/.05)**2)+gur(10, .03)+gur(1, .012)) # kurşun levha
c = 8; r = 8; ry = yy*r; row = np.floor(ry).astype(int); fy = ry-row; u = xx*c+(row % 2)*.5; k = np.floor(u).astype(int) % c; fx = u-np.floor(u); tn = g.rand(r, c)[row, k]
ekle(.92+(tn-.5)*.22-.3*np.exp(-fy/.09)-.22*np.exp(-np.minimum(fx, 1-fx)/.05)+dam*.03)       # padavra
ekle(.97+.03*np.sin(xx*64*2*np.pi)*np.sin(yy*64*2*np.pi)+gur(14, .035))                     # kumaş
h, t = bloklar(12, 6, .07); ekle(.72+.24*h+(t-.5)*.2+gur(1, .03))                            # tuğla
z = gaussian_filter(g.randn(N, N), (10, 1.2), mode='wrap'); z /= z.std(); ekle(.92+z*.13+.1*(yy-.5)) # ekin
# pencere: kafes (parlaklık maskesi olarak da kullanılır)
fx = (xx*3) % 1; fy = (yy*4) % 1; b = np.minimum(np.minimum(fx, 1-fx)*4/3, np.minimum(fy, 1-fy)); ekle(np.where(b < .09, .55, 1.12-.25*yy+.1*(xx-.5)))
z = gur(5)+gur(2.2)*.7; ekle(.93+z*.085+isik(gaussian_filter(z, 1.5), .10))                   # yaprak
# çini: sekiz kollu yıldız
def yildiz(x, y, R): a = np.maximum(abs(x), abs(y)); b = (abs(x)+abs(y))/2**.5; return np.minimum(a, b)-R
q = 2; X = ((xx*q) % 1)-.5; Y = ((yy*q) % 1)-.5; s0 = yildiz(X, Y, .30); s1 = yildiz(X, Y, .17); X2 = ((xx*q+.5) % 1)-.5; Y2 = ((yy*q+.5) % 1)-.5; s2 = yildiz(X2, Y2, .13)
v = np.full((N, N), .86); v[s0 < 0] = 1.0; v[abs(s0) < .022] = 1.33; v[s1 < 0] = .72; v[abs(s1) < .016] = 1.33; v[s2 < 0] = .7; v[abs(s2) < .016] = 1.33; ekle(gaussian_filter(v, .8, mode='wrap')+gur(1, .012))
S = np.concatenate(K, 0)/1.35*255
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../varlik'); Image.fromarray(S[::1].round().astype(np.uint8)).convert('RGB').save(o+'/doku.webp', quality=82, method=6); print(S.shape, os.path.getsize(o+'/doku.webp'))
