#!/usr/bin/env python3
"""Yaratık Diyarı haritalarını üretir ve doğrular -> oyun/js/harita_veri.js"""
import json, sys, os
from collections import deque

GECER = set('.gPFKBCvuNGmIXdjz')


class M:
    def __init__(s, W, H, fill='.', kenar='T'):
        s.W, s.H = W, H
        s.g = [[fill] * W for _ in range(H)]
        if kenar:
            s.r(0, 0, W - 1, 0, kenar); s.r(0, H - 1, W - 1, H - 1, kenar)
            s.r(0, 0, 0, H - 1, kenar); s.r(W - 1, 0, W - 1, H - 1, kenar)

    def r(s, x1, y1, x2, y2, ch):
        for y in range(y1, y2 + 1):
            for x in range(x1, x2 + 1):
                s.g[y][x] = ch
        return s

    def p(s, x, y, ch):
        s.g[y][x] = ch
        return s

    def ps(s, pts, ch):
        for x, y in pts:
            s.g[y][x] = ch
        return s

    def bina(s, x, y, w, cati, kapilar, duvar='w'):
        s.r(x, y, x + w - 1, y + 1, cati)
        s.r(x, y + 2, x + w - 1, y + 2, duvar)
        for dx, ch in kapilar:
            s.p(x + dx, y + 2, ch)
        return s

    def satirlar(s):
        return [''.join(r) for r in s.g]


H = {}

# ---------------- GÜNDOĞDU KASABASI ----------------
m = M(20, 17)
m.r(9, 0, 10, 0, '.')
m.bina(2, 2, 4, 'r', [(1, 'H')])
m.bina(14, 2, 4, 'b', [(1, 'M')])
m.bina(2, 8, 6, 'l', [(3, 'J')])
m.bina(13, 8, 4, 'h', [(2, 'D')])
m.r(9, 1, 10, 11, 'P'); m.r(3, 5, 16, 5, 'P'); m.r(4, 11, 16, 11, 'P')
m.r(5, 13, 11, 14, 'W')
m.ps([(2, 6), (17, 6), (3, 13), (16, 13), (13, 15), (2, 15), (17, 15)], 'F')
m.r(13, 7, 17, 7, 'f'); m.r(2, 7, 7, 7, 'f')
m.p(11, 6, 'S'); m.p(17, 1, 'T'); m.p(1, 1, 'T')
H['kasaba'] = m

# ---------------- ÇAYIR YOLU ----------------
m = M(20, 26)
m.r(9, 0, 10, 0, '.'); m.r(9, 25, 10, 25, '.')
m.r(9, 1, 10, 24, 'P')
for a in [(2, 2, 7, 4), (12, 2, 17, 4), (1, 7, 6, 9), (13, 8, 17, 10), (5, 13, 14, 15), (1, 18, 4, 20), (15, 18, 18, 20)]:
    m.r(*a, 'g')
m.r(1, 11, 4, 12, 'W')
m.ps([(2, 6), (3, 6), (16, 6), (17, 6)], 'R')
m.ps([(3, 16), (4, 16), (3, 17), (4, 17), (15, 16), (16, 16), (15, 17), (16, 17)], 'T')
m.ps([(14, 22), (4, 23), (12, 12), (6, 22)], 'F')
m.p(7, 23, 'S')
H['cayir'] = m

# ---------------- FISILTI ORMANI ----------------
m = M(20, 24)
m.r(9, 0, 10, 0, '.'); m.r(9, 23, 10, 23, '.')
m.r(9, 1, 10, 22, 'P')
for a in [(1, 5, 6, 5), (13, 5, 18, 5), (1, 10, 5, 10), (14, 10, 18, 10), (1, 17, 6, 17), (13, 17, 18, 17), (1, 1, 1, 3), (18, 1, 18, 3)]:
    m.r(*a, 'T')
for a in [(2, 1, 7, 3), (12, 1, 17, 3), (2, 6, 7, 8), (12, 6, 17, 8), (2, 12, 7, 15), (12, 14, 17, 15), (2, 19, 7, 21), (12, 19, 17, 21)]:
    m.r(*a, 'g')
m.r(13, 11, 17, 13, 'm'); m.ps([(13, 11), (17, 11), (13, 13), (17, 13)], 'p'); m.p(15, 11, 'q')
m.r(11, 12, 12, 12, 'P')
m.p(7, 22, 'S'); m.ps([(8, 4), (11, 9), (8, 16)], 'F')
H['orman'] = m

# ---------------- LİMAN KENTİ ----------------
m = M(24, 20)
m.r(19, 0, 23, 19, 'W'); m.r(18, 1, 18, 18, 'K'); m.r(18, 19, 18, 19, 'T')
m.r(18, 8, 23, 9, 'K')
m.r(19, 4, 22, 4, 'B')
m.r(9, 19, 10, 19, '.')
m.bina(2, 1, 5, 'y', [(2, 'E')])
m.bina(10, 1, 6, 'a', [(2, 'A'), (3, 'A')])
m.bina(2, 5, 4, 'r', [(1, 'H')])
m.bina(2, 10, 4, 'b', [(1, 'M')])
m.bina(12, 10, 4, 'h', [(2, 'E')])
m.bina(13, 15, 4, 'y', [(1, 'E')])
m.r(2, 4, 17, 4, 'P'); m.r(9, 4, 10, 18, 'P'); m.r(3, 8, 17, 8, 'P'); m.r(3, 13, 16, 13, 'P'); m.r(10, 18, 15, 18, 'P')
m.p(14, 6, 'Q')
m.ps([(7, 6), (17, 11), (3, 16), (6, 17), (17, 18)], 'F')
m.r(2, 15, 5, 15, 'f')
m.p(11, 17, 'S')
H['liman'] = m

# ---------------- SAHİL YOLU ----------------
m = M(32, 14, 'K', kenar=None)
m.r(0, 0, 31, 1, 'W'); m.r(4, 2, 7, 2, 'W'); m.r(13, 2, 17, 2, 'W'); m.r(25, 2, 26, 2, 'W')
m.r(0, 13, 31, 13, 'T'); m.r(0, 2, 0, 12, 'T'); m.r(0, 8, 0, 9, 'K')
m.r(27, 2, 31, 12, 'c'); m.p(28, 7, 'X'); m.p(27, 7, 'K')
for a in [(3, 4, 6, 6), (12, 9, 16, 11), (20, 3, 24, 5), (21, 9, 25, 11)]:
    m.r(*a, 'g')
m.r(9, 4, 10, 6, 'W')
m.ps([(2, 11), (8, 12), (18, 12), (26, 12), (11, 3), (19, 7)], 'Y')
m.ps([(14, 6), (5, 9), (23, 7)], 'R')
m.p(2, 7, 'S')
H['sahil'] = m

# ---------------- KRİSTAL MAĞARASI ----------------
m = M(24, 22, 'c', kenar=None)
m.r(1, 18, 6, 20, 'C'); m.p(0, 19, 'X')
m.r(3, 11, 4, 17, 'C'); m.r(3, 11, 12, 12, 'C'); m.r(11, 13, 12, 19, 'C'); m.r(11, 18, 20, 19, 'C')
m.r(15, 14, 21, 19, 'C')
m.r(19, 6, 19, 13, 'C'); m.r(8, 5, 20, 6, 'C'); m.r(7, 1, 9, 5, 'C'); m.p(8, 0, 'X')
m.r(1, 2, 5, 8, 'C'); m.r(5, 4, 7, 5, 'C')
m.r(2, 3, 3, 4, 'W')
m.ps([(1, 8), (15, 14), (21, 19), (5, 2), (12, 13), (1, 18)], 'k')
m.p(21, 15, 'Q')
H['magara'] = m

# ---------------- KIZIL VOLKAN ----------------
m = M(22, 26, 'v', kenar='V')
m.r(10, 0, 11, 0, 'v'); m.p(10, 25, 'X')
m.r(1, 14, 7, 15, 'L'); m.r(14, 14, 20, 15, 'L'); m.r(8, 8, 8, 9, 'L'); m.r(13, 2, 13, 3, 'L')
for a in [(2, 3, 7, 7), (14, 4, 19, 7), (2, 9, 6, 12), (15, 9, 19, 12)]:
    m.r(*a, 'u')
m.r(10, 1, 11, 24, 'P')
m.bina(2, 17, 4, 'o', [(1, 'E')])
m.bina(13, 17, 6, 'a', [(2, 'A'), (3, 'A')])
m.r(3, 20, 18, 20, 'P'); m.p(7, 22, 'Q')
m.ps([(2, 23), (19, 23), (16, 22), (5, 13), (18, 3)], 'R')
m.p(8, 23, 'S')
H['volkan'] = m

# ---------------- KARLI ZİRVE ----------------
m = M(22, 26, 'N', kenar='n')
m.r(10, 25, 11, 25, 'N'); m.r(10, 0, 11, 0, 'N')
m.r(2, 9, 7, 12, 'I')
for a in [(13, 3, 18, 7), (2, 14, 7, 17), (13, 13, 18, 17), (2, 2, 6, 6)]:
    m.r(*a, 'G')
m.ps([(8, 4), (14, 10), (15, 10), (7, 19), (19, 2)], 'n')
m.bina(2, 19, 6, 'a', [(2, 'A'), (3, 'A')])
m.bina(13, 19, 4, 'b', [(2, 'E')])
m.p(10, 22, 'Q'); m.p(12, 23, 'S')
H['karli'] = m

# ---------------- GÖK TAPINAĞI ----------------
m = M(20, 24, 'm', kenar='U')
m.r(10, 23, 11, 23, 'm')
for y in range(5, 21, 3):
    m.p(4, y, 'p'); m.p(15, y, 'p')
m.r(7, 1, 12, 2, 'O'); m.p(9, 1, 'k'); m.p(10, 1, 'k')
for a in [(1, 7, 3, 12), (16, 7, 18, 12), (1, 15, 3, 19), (16, 15, 18, 19)]:
    m.r(*a, 'g')
m.ps([(7, 6), (12, 6), (7, 12), (12, 12)], 'k')
H['tapinak'] = m

# ---------------- RÜZGÂR YAYLASI ----------------
m = M(22, 26)
m.r(10, 25, 11, 25, '.'); m.r(21, 4, 21, 5, '.')
for a in [(2, 2, 8, 6), (13, 8, 19, 12), (2, 9, 7, 14), (14, 16, 19, 21), (2, 18, 7, 22), (13, 1, 19, 2)]:
    m.r(*a, 'g')
m.r(10, 6, 11, 24, 'P'); m.r(10, 4, 20, 5, 'P')
m.ps([(9, 8), (12, 14), (4, 16), (16, 14), (20, 8)], 'R')
m.r(14, 23, 17, 24, 'W')
m.ps([(8, 16), (12, 19), (3, 24), (18, 6), (12, 7), (8, 11)], 'F')
m.ps([(13, 4 + 2), (8, 2 + 6)], 'T')
m.p(9, 23, 'S')
H['yayla'] = m

# ---------------- ŞİMŞEKKENT ----------------
m = M(24, 20)
m.r(0, 4, 0, 5, '.'); m.r(11, 0, 12, 0, '.')
m.bina(2, 1, 4, 'r', [(1, 'H')])
m.bina(15, 1, 6, 'a', [(2, 'A'), (3, 'A')])
m.bina(2, 9, 4, 'b', [(1, 'M')])
m.bina(16, 9, 5, 'y', [(2, 'E')])
m.bina(5, 14, 4, 'h', [(1, 'E')])
m.bina(15, 15, 5, 'l', [(2, 'E')])
m.r(14, 6, 20, 8, 'g')
m.r(1, 4, 22, 5, 'P'); m.r(11, 1, 12, 18, 'P'); m.r(3, 12, 20, 12, 'P'); m.r(3, 18, 20, 18, 'P'); m.p(6, 17, 'P')
m.p(6, 7, 'Q')
m.ps([(9, 6), (14, 13), (9, 17), (21, 6), (2, 13), (21, 17)], 'e')
m.ps([(2, 7), (3, 7), (21, 13), (2, 16), (8, 7)], 'F')
m.p(10, 6, 'S')
H['simsek'] = m

# ---------------- SİSLİ BATAKLIK ----------------
m = M(24, 24, 'j')
m.r(11, 23, 12, 23, 'j'); m.r(0, 15, 0, 16, 'j')
for a in [(2, 2, 7, 5), (16, 9, 21, 12), (3, 19, 7, 21), (14, 17, 16, 18)]:
    m.r(*a, 's')
for a in [(9, 8, 14, 12), (17, 2, 21, 6), (2, 8, 7, 12), (17, 15, 21, 20), (8, 17, 12, 20)]:
    m.r(*a, 'z')
m.bina(9, 1, 6, 'a', [(2, 'A'), (3, 'A')])
m.r(11, 4, 12, 22, 'P'); m.r(1, 15, 10, 16, 'P')
m.p(8, 5, 'Q')
m.ps([(15, 14), (5, 14), (20, 14), (14, 6)], 'T')
m.p(13, 21, 'S')
H['bataklik'] = m

# ---------------- AYIŞIĞI KASABASI ----------------
m = M(22, 22, '.', 't')
m.r(21, 15, 21, 16, '.'); m.r(10, 0, 11, 0, '.')
m.bina(2, 2, 5, 'l', [(2, 'E')])
m.bina(13, 2, 6, 'a', [(2, 'A'), (3, 'A')])
m.bina(3, 10, 4, 'r', [(1, 'H')])
m.bina(14, 9, 5, 'o', [(2, 'E')])
m.r(10, 1, 11, 20, 'P'); m.r(2, 5, 19, 5, 'P'); m.r(3, 13, 9, 13, 'P'); m.r(12, 12, 19, 12, 'P'); m.r(12, 15, 20, 16, 'P')
m.r(2, 16, 8, 20, 'g'); m.r(2, 15, 7, 15, 'f')
m.ps([(3, 17), (5, 17), (7, 17), (3, 19), (5, 19), (7, 19)], 'Z')
m.r(13, 18, 19, 20, 'g')
m.p(7, 7, 'Q')
m.ps([(9, 7), (12, 9), (9, 18), (12, 17)], 'e')
m.ps([(8, 9), (19, 7), (2, 8)], 't')
m.p(9, 3, 'S')
H['perili'] = m

# ---------------- EJDER ZİRVESİ ----------------
m = M(22, 26, 'd', 'x')
m.r(10, 25, 11, 25, 'd'); m.r(10, 0, 11, 0, 'd')
for a in [(2, 3, 7, 8), (14, 4, 19, 9), (2, 11, 7, 14), (14, 11, 19, 13)]:
    m.r(*a, 'g')
m.r(15, 1, 19, 2, 'x'); m.r(2, 1, 6, 1, 'x')
m.r(10, 1, 11, 24, 'P')
m.bina(13, 16, 6, 'a', [(2, 'A'), (3, 'A')])
m.bina(2, 16, 4, 'o', [(1, 'E')])
m.r(3, 19, 18, 19, 'P')
m.p(7, 21, 'Q')
m.ps([(8, 10), (13, 6), (4, 22), (17, 22)], 'R')
m.ps([(8, 4), (13, 14), (19, 23)], 'k')
m.p(9, 23, 'S')
H['zirve'] = m

# ---------------- DOĞRULAMA ----------------
BAGLANTI = {
    'kasaba': [('kuzey', 'cayir')], 'cayir': [('kuzey', 'orman'), ('guney', 'kasaba')],
    'orman': [('kuzey', 'liman'), ('guney', 'cayir')], 'liman': [('guney', 'orman'), ('dogu', 'sahil')],
    'sahil': [('bati', 'liman')], 'volkan': [('kuzey', 'karli')], 'karli': [('guney', 'volkan'), ('kuzey', 'yayla')],
    'yayla': [('guney', 'karli'), ('dogu', 'simsek')], 'simsek': [('bati', 'yayla'), ('kuzey', 'bataklik')],
    'bataklik': [('guney', 'simsek'), ('bati', 'perili')], 'perili': [('dogu', 'bataklik'), ('kuzey', 'zirve')],
    'zirve': [('guney', 'perili'), ('kuzey', 'tapinak')], 'tapinak': [('guney', 'zirve')],
}


def acik_kenar(m, yon):
    if yon == 'kuzey': return [(x, 0) for x in range(m.W) if m.g[0][x] in GECER]
    if yon == 'guney': return [(x, m.H - 1) for x in range(m.W) if m.g[m.H - 1][x] in GECER]
    if yon == 'bati': return [(0, y) for y in range(m.H) if m.g[y][0] in GECER]
    if yon == 'dogu': return [(m.W - 1, y) for y in range(m.H) if m.g[y][m.W - 1] in GECER]


hata = 0
TERS = {'kuzey': 'guney', 'guney': 'kuzey', 'dogu': 'bati', 'bati': 'dogu'}
for ad, bs in BAGLANTI.items():
    for yon, hedef in bs:
        a = acik_kenar(H[ad], yon); b = acik_kenar(H[hedef], TERS[yon])
        ka = [p[0] if yon in ('kuzey', 'guney') else p[1] for p in a]
        kb = [p[0] if yon in ('kuzey', 'guney') else p[1] for p in b]
        if ka != kb:
            print('KENAR UYUMSUZ', ad, yon, hedef, ka, kb); hata += 1

for ad, m in H.items():
    # tüm geçilebilir alanlar tek parça mı?
    hucre = [(x, y) for y in range(m.H) for x in range(m.W) if m.g[y][x] in GECER]
    if not hucre: continue
    gor = {hucre[0]}; q = deque([hucre[0]])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if 0 <= n[0] < m.W and 0 <= n[1] < m.H and n not in gor and m.g[n[1]][n[0]] in GECER:
                gor.add(n); q.append(n)
    kopuk = [c for c in hucre if c not in gor]
    if kopuk:
        print('KOPUK ALAN', ad, kopuk[:12], len(kopuk)); hata += 1

out = {k: v.satirlar() for k, v in H.items()}
hedef = os.path.join(os.path.dirname(__file__), '..', 'oyun', 'js', 'harita_veri.js')
os.makedirs(os.path.dirname(hedef), exist_ok=True)
with open(hedef, 'w', encoding='utf-8') as f:
    f.write('// Otomatik üretildi: araclar/haritalar.py\nconst HARITA_SATIR = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
if '-g' in sys.argv:
    for k, v in out.items():
        print(k); print('\n'.join(v)); print()
print('hata:', hata)
sys.exit(1 if hata else 0)
