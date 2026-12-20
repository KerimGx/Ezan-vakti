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

# @@GENISLET@@
# =====================================================================
#  GENİŞLETME: her çekirdek harita, etrafına yeni bölgelerle büyütülür.
#  Çekirdek (eski harita) aynen korunur, (L, T) kadar kaydırılır.
#  Her yeni bölgenin çekirdeğe tek bir kapısı vardır: böylece hikâye
#  engelleri (bekçiler, komutanlar) yan yoldan aşılamaz.
# =====================================================================
import random

GECER = GECER | {'?'}
OYULUR = set('TntxUVcRYf')
BAGLANTI = {
    'kasaba': [('kuzey', 'cayir')], 'cayir': [('kuzey', 'orman'), ('guney', 'kasaba')],
    'orman': [('kuzey', 'liman'), ('guney', 'cayir')], 'liman': [('guney', 'orman'), ('dogu', 'sahil')],
    'sahil': [('bati', 'liman')], 'volkan': [('kuzey', 'karli')], 'karli': [('guney', 'volkan'), ('kuzey', 'yayla')],
    'yayla': [('guney', 'karli'), ('dogu', 'simsek')], 'simsek': [('bati', 'yayla'), ('kuzey', 'bataklik')],
    'bataklik': [('guney', 'simsek'), ('bati', 'perili')], 'perili': [('dogu', 'bataklik'), ('kuzey', 'zirve')],
    'zirve': [('guney', 'perili'), ('kuzey', 'tapinak')], 'tapinak': [('guney', 'zirve')],
}
T_ = lambda **k: k
TEMA = {
    'kasaba': T_(z='.', d='T', k='T', ot=None, su='W', cicek='F', kaya='R', deko='', cati='rbhlyo', ev=7, cim='g', sira=(10, 6, 10, 10)),
    'cayir': T_(z='.', d='T', k='T', ot='g', su='W', cicek='F', kaya='R', deko='', cati='rhy', ev=2, sira=(8, 6, 8, 6)),
    'orman': T_(z='.', d='T', k='T', ot='g', su=None, cicek='F', kaya='R', deko='', cati='o', ev=1, sira=(8, 6, 8, 6)),
    'liman': T_(z='.', d='T', k='T', ot=None, su='W', cicek='F', kaya=None, deko='eeYQ', cati='rbyhl', ev=9, meydan=3, sira=(8, 6, 0, 14)),
    'sahil': T_(z='K', d='T', k='T', ot='g', su='W', cicek=None, kaya='R', deko='Y', cati='hy', ev=2, sira=(0, 0, 0, 9)),
    'magara': T_(z='C', d='c', k='c', ot=None, su='W', cicek=None, kaya='R', deko='kkpeQ', cati='ab', ev=3, meydan=3, sira=(6, 6, 12, 12)),
    'volkan': T_(z='v', d='V', k='V', ot='u', su='L', cicek=None, kaya='R', deko='eRkQ', cati='oar', ev=6, meydan=3, sira=(7, 6, 15, 13)),
    'karli': T_(z='N', d='n', k='n', ot='G', su=None, cicek=None, kaya='R', deko='ekqQ', cati='abr', ev=6, meydan=3, sira=(7, 6, 15, 13)),
    'tapinak': T_(z='m', d='U', k='U', ot='g', su=None, cicek=None, kaya=None, deko='pk', cati='', ev=0, sira=(6, 6, 6, 4)),
    'yayla': T_(z='.', d='T', k='T', ot='g', su='W', cicek='F', kaya='R', deko='', cati='rh', ev=2, sira=(7, 6, 7, 6)),
    'simsek': T_(z='.', d='T', k='T', ot='g', su=None, cicek='F', kaya=None, deko='eeqQ', cati='rbaly', ev=9, meydan=3, sira=(8, 6, 16, 13)),
    'bataklik': T_(z='j', d='T', k='T', ot='z', su='s', cicek='F', kaya=None, deko='eYQ', cati='aoh', ev=6, meydan=3, sira=(7, 6, 15, 13)),
    'perili': T_(z='.', d='t', k='t', ot='g', su=None, cicek='F', kaya=None, deko='ZeeqQ', cati='loa', ev=6, meydan=3, sira=(7, 6, 15, 13)),
    'zirve': T_(z='d', d='x', k='x', ot='g', su=None, cicek='F', kaya='R', deko='epqQ', cati='aor', ev=6, meydan=3, sira=(7, 6, 15, 13)),
}
YER_AD = {
    'kasaba': ['Bağlar Mahallesi', 'Değirmen Sokağı', 'Çınaraltı', 'Kuyubaşı', 'Gül Bahçesi'],
    'cayir': ['Gelincik Tarlası', 'Arı Yolu', 'Papatya Çayırı', 'Söğütlü Dere'],
    'orman': ['Yaşlı Meşe Patikası', 'Baykuş Korusu', 'Mantar Vadisi', 'Ladin Yolu'],
    'liman': ['Balıkçılar Çarşısı', 'Kayıkhane Sokağı', 'Martı Mahallesi', 'Fener Yolu'],
    'sahil': ['Kumsal Obası', 'Midye Koyu', 'Martı Kayalığı'],
    'magara': ['Yankı Galerisi', 'Damlataş Salonu', 'Mavi Kristal Dehlizi', 'Derin Kuyu'],
    'volkan': ['Kül Ovası', 'Kükürt Pınarı', 'Bazalt Sütunları', 'Kor Vadisi'],
    'karli': ['Ayaz Geçidi', 'Buz Şelalesi', 'Kızak Yolu', 'Kartal Tepesi'],
    'tapinak': ['Gök Bahçesi', 'Yıldız Revakı', 'Bulut Avlusu', 'Sessiz Sütunlar'],
    'yayla': ['Çoban Çeşmesi', 'Kekik Yamacı', 'Yayla Obası', 'Rüzgâr Tepesi'],
    'simsek': ['Bakır Mahallesi', 'Bobin Sokağı', 'Kıvılcım Meydanı', 'Atölyeler'],
    'bataklik': ['Sazlık', 'Kurbağa Gölü', 'Sisli Kıyı', 'Çürük Kütükler'],
    'perili': ['Eski Mezarlık', 'Fener Sokağı', 'Baykuş Kulesi', 'Sessiz Bağ'],
    'zirve': ['Kartal Yuvası', 'Ejder Basamakları', 'Bulut Geçidi', 'Rüzgâr Kayalığı'],
}
YON_D = {'kuzey': (0, -1), 'guney': (0, 1), 'bati': (-1, 0), 'dogu': (1, 0)}


def acik_kenar(m, yon):
    if yon == 'kuzey': return [(x, 0) for x in range(m.W) if m.g[0][x] in GECER]
    if yon == 'guney': return [(x, m.H - 1) for x in range(m.W) if m.g[m.H - 1][x] in GECER]
    if yon == 'bati': return [(0, y) for y in range(m.H) if m.g[y][0] in GECER]
    if yon == 'dogu': return [(m.W - 1, y) for y in range(m.H) if m.g[y][m.W - 1] in GECER]


def bfs(g, W, H, bas, gec=GECER):
    gor = {bas}; q = deque([bas])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if 0 <= n[0] < W and 0 <= n[1] < H and n not in gor and g[n[1]][n[0]] in gec:
                gor.add(n); q.append(n)
    return gor


ENGEL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'engeller.json'))) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'engeller.json')) else {}


def genislet(ad, cek, tema, seed):
    L, T, R, B = tema['sira']
    tutulu = set((x + L, y + T) for x, y in ENGEL.get(ad, []))
    rnd = random.Random(seed)
    cw, ch = cek.W, cek.H
    W, Hh = cw + L + R, ch + T + B
    m = M(W, Hh, tema['z'], tema['k'])
    g = m.g
    for y in range(ch):
        for x in range(cw):
            g[T + y][L + x] = cek.g[y][x]
    icinde = lambda x, y: L <= x < L + cw and T <= y < T + ch
    kenar = lambda x, y: x == 0 or y == 0 or x == W - 1 or y == Hh - 1
    ayrilmis = set()  # özellik konmayacak hücreler
    # kıyı devamı: çekirdek kenarındaki su dışarı uzar
    for x in range(cw):
        if cek.g[0][x] == 'W':
            for y in range(0, T): g[y][L + x] = 'W'; ayrilmis.add((L + x, y))
        if cek.g[ch - 1][x] == 'W':
            for y in range(T + ch, Hh): g[y][L + x] = 'W'; ayrilmis.add((L + x, y))
    for y in range(ch):
        if cek.g[y][0] == 'W':
            for x in range(0, L): g[T + y][x] = 'W'; ayrilmis.add((x, T + y))
        if cek.g[y][cw - 1] == 'W':
            for x in range(L + cw, W): g[T + y][x] = 'W'; ayrilmis.add((x, T + y))
    # çıkış koridorları (duvarla çevrili)
    for yon, _ in BAGLANTI.get(ad, []):
        dx, dy = YON_D[yon]
        hucreler = acik_kenar(cek, yon)
        kalin = {'kuzey': T, 'guney': B, 'bati': L, 'dogu': R}[yon]
        if not kalin: continue
        for (x, y) in hucreler:
            chh = cek.g[y][x]
            bx, by = L + x, T + y
            for k in range(1, kalin + 1):
                nx, ny = bx + dx * k, by + dy * k
                g[ny][nx] = chh; ayrilmis.add((nx, ny))
                for sx, sy in ((dy, dx), (-dy, -dx)):  # yanlar
                    wx, wy = nx + sx, ny + sy
                    if 0 <= wx < W and 0 <= wy < Hh and (wx - bx * 0, wy) and not icinde(wx, wy) and (wx, wy) not in ayrilmis:
                        if not (yon in ('kuzey', 'guney') and (wx - L, ) and any(wx == L + h[0] for h in hucreler)) and \
                           not (yon in ('bati', 'dogu') and any(wy == T + h[1] for h in hucreler)):
                            g[wy][wx] = tema['d']; ayrilmis.add((wx, wy))
    # köşe ayırıcıları: sol/sağ bölgeler üst/alt bölgelerden ayrılır
    for (x0, x1) in ((1, L - 1), (L + cw, W - 2)):
        if x1 < x0: continue
        for x in range(x0, x1 + 1):
            for y in (T, T + ch - 1):
                if T > 0 and y == T or B > 0 and y == T + ch - 1:
                    if (x, y) not in ayrilmis or g[y][x] != 'W':
                        if g[y][x] != 'W': g[y][x] = tema['d']
                        ayrilmis.add((x, y))
    # bölgeler
    serbest = lambda x, y: not icinde(x, y) and not kenar(x, y) and (x, y) not in ayrilmis and g[y][x] in GECER
    gor, bolgeler = set(), []
    for y in range(Hh):
        for x in range(W):
            if (x, y) in gor or not serbest(x, y): continue
            comp = {(x, y)}; q = deque([(x, y)]); gor.add((x, y))
            while q:
                a, b2 = q.popleft()
                for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = (a + ddx, b2 + ddy)
                    if 0 <= n[0] < W and 0 <= n[1] < Hh and n not in gor and serbest(*n):
                        gor.add(n); comp.add(n); q.append(n)
            bolgeler.append(comp)
    ek = {'gizli': [], 'npcYer': [], 'tabela': {}, 'gizliEsya': [], 'kapilar': [], 'sandik': [], 'meyve': []}
    adlar = YER_AD[ad][:]; rnd.shuffle(adlar)
    gizli_konuldu = False
    meydan_kalan = [tema.get('meydan', 0)]
    bolgeler.sort(key=len, reverse=True)
    zemin_cek = tema['z']
    for bi, comp in enumerate(bolgeler):
        if len(comp) < 14:
            for (x, y) in comp: g[y][x] = tema['d']
            continue
        cx = sum(p[0] for p in comp) / len(comp); cy = sum(p[1] for p in comp) / len(comp)
        # kapı adayları
        adaylar = []
        for (x, y) in comp:
            for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                bx, by = x + ddx, y + ddy
                if not icinde(bx, by): continue
                yol, ok = [], False
                for k in range(0, 7 if tema['z'] == 'C' else 4):
                    px, py = bx + ddx * k, by + ddy * k
                    if not icinde(px, py): break
                    c = g[py][px]
                    if c in GECER:
                        ok = k > 0; break
                    if c not in OYULUR: break
                    yol.append((px, py))
                if ok and yol:
                    hedef = (bx + ddx * len(yol), by + ddy * len(yol))
                    if g[hedef[1]][hedef[0]] in 'SQ': continue
                    if any((hedef[0] + a, hedef[1] + b3) in tutulu for a, b3 in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1))): continue
                    p = abs(x - cx) + abs(y - cy) + len(yol) * 3 + rnd.random()
                    adaylar.append((p, (x, y), yol))
        if not adaylar:
            for (x, y) in comp: g[y][x] = tema['d']
            continue
        adaylar.sort(key=lambda a: a[0])
        _, kapi, yol = adaylar[0]
        for (px, py) in yol: g[py][px] = zemin_cek
        ek['kapilar'].append([kapi[0], kapi[1]])
        # iç şerit: çekirdeğe komşu hücreler boş kalır
        serit = set(p for p in comp if any(icinde(p[0] + a, p[1] + b2) for a, b2 in ((1, 0), (-1, 0), (0, 1), (0, -1))))
        serit.add(kapi)
        bos = set(comp)
        x_min = min(p[0] for p in comp); x_max = max(p[0] for p in comp)
        y_min = min(p[1] for p in comp); y_max = max(p[1] for p in comp)
        hedefler = []  # erişilmesi gereken hücreler (kapı önleri, gizli girişleri)

        def baglimi():
            ulas = bfs(g, W, Hh, kapi)
            for p in bos:
                if g[p[1]][p[0]] in GECER and p not in ulas: return False
            for p in hedefler:
                if p not in ulas: return False
            return True

        def koy(hucreler, hedef_ek=()):
            eski = [(x, y, g[y][x]) for (x, y, _) in hucreler]
            for (x, y, c) in hucreler: g[y][x] = c
            for p in hedef_ek: hedefler.append(p)
            ok = baglimi()
            if not ok:
                for (x, y, c) in eski: g[y][x] = c
                for _ in hedef_ek: hedefler.pop()
                return False
            for (x, y, _) in hucreler: bos.discard((x, y))
            return True

        def alan_uygun(x0, y0, w, h, pay=1):
            for y in range(y0 - pay, y0 + h + pay):
                for x in range(x0 - pay, x0 + w + pay):
                    if (x, y) not in bos: return False
                    if pay and (x, y) in serit and (y0 <= y < y0 + h and x0 <= x < x0 + w): return False
            for y in range(y0, y0 + h):
                for x in range(x0, x0 + w):
                    if (x, y) in serit: return False
            return True

        def dene(w, h, yap, n=160, pay=1):
            for _ in range(n):
                x0 = rnd.randint(x_min, max(x_min, x_max - w + 1)); y0 = rnd.randint(y_min, max(y_min, y_max - h + 1))
                if not alan_uygun(x0, y0, w, h, pay): continue
                r = yap(x0, y0)
                if r: return r
            return None

        # tabela: kapının yanında
        bolge_ad = adlar[bi % len(adlar)]
        for (a, b2) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sx, sy = kapi[0] + a, kapi[1] + b2
            if (sx, sy) in bos and (sx, sy) not in serit and not icinde(sx, sy):
                if koy([(sx, sy, 'S')]):
                    ek['tabela']['%d,%d' % (sx, sy)] = bolge_ad; break
        # gizli bahçe (haritada bir tane, en büyük bölgede)
        if not gizli_konuldu:
            for (gw, gh, gp) in ((8, 6, 1), (7, 6, 1), (7, 5, 1), (6, 5, 1), (7, 5, 0), (6, 5, 0), (5, 5, 0), (6, 4, 0)):
                def gizli(x0, y0, gw=gw, gh=gh):
                    hucre = []
                    for y in range(y0, y0 + gh):
                        for x in range(x0, x0 + gw):
                            duvar = x in (x0, x0 + gw - 1) or y in (y0, y0 + gh - 1)
                            hucre.append((x, y, tema['d'] if duvar else (tema['ot'] or tema['z'])))
                    # giriş: çekirdeğe en yakın kenarın ortası
                    secenek = [((x0 + gw // 2, y0), (0, -1)), ((x0 + gw // 2, y0 + gh - 1), (0, 1)), ((x0, y0 + gh // 2), (-1, 0)), ((x0 + gw - 1, y0 + gh // 2), (1, 0))]
                    secenek.sort(key=lambda s: abs(s[0][0] + s[1][0] - (L + cw / 2)) + abs(s[0][1] + s[1][1] - (T + ch / 2)))
                    for (gx, gy), (ox, oy) in secenek:
                        dis = (gx + ox, gy + oy)
                        if dis not in bos: continue
                        h2 = [(x, y, '?' if (x, y) == (gx, gy) else c) for (x, y, c) in hucre]
                        ic = [(x, y) for (x, y, c) in h2 if c not in (tema['d'], '?')]
                        kose = [(x0 + 1, y0 + 1), (x0 + gw - 2, y0 + 1), (x0 + 1, y0 + gh - 2), (x0 + gw - 2, y0 + gh - 2)]
                        kose.sort(key=lambda p: -(abs(p[0] - gx) + abs(p[1] - gy)))
                        san, mey = kose[0], kose[1]
                        h2 = [(x, y, '[' if (x, y) == san else ']' if (x, y) == mey else c) for (x, y, c) in h2]
                        if koy(h2, [(gx, gy)]):
                            ek['gizli'].append([x0 + 1, y0 + 1, x0 + gw - 2, y0 + gh - 2])
                            ek['sandik'].append([san[0], san[1], 1]); ek['meyve'].append([mey[0], mey[1]])
                            return True
                    return None
                if dene(gw, gh, gizli, 260, pay=gp):
                    gizli_konuldu = True; break
        # evler
        cati = tema['cati']
        for i in range(tema['ev'] if bi < 4 else 0):
            if not cati: break
            def ev(x0, y0):
                w = 5 if rnd.random() < .5 else 4
                c = cati[rnd.randrange(len(cati))]
                kx = x0 + rnd.randrange(1, w - 1)
                hucre = [(x, y, c) for y in range(y0, y0 + 2) for x in range(x0, x0 + w)] + [(x, y0 + 2, 'E' if x == kx else 'w') for x in range(x0, x0 + w)]
                on = (kx, y0 + 3)
                if on not in bos: return None
                if koy(hucre, [on]): return True
                return None
            dene(5, 3, ev, 140)
        # v24: meydan — ortada çeşme, köşelerde fener, çevresi taş döşeli ve çiçekli
        for i in range(1 if meydan_kalan[0] > 0 and False else 0):
            def meydan(x0, y0, n=5):
                hucre = []
                for y in range(y0, y0 + n):
                    for x in range(x0, x0 + n):
                        dx, dy = x - x0, y - y0
                        if (dx, dy) == (n // 2, n // 2): c = 'Q'
                        elif dx in (0, n - 1) and dy in (0, n - 1): c = 'e'
                        elif n == 5 and (dx in (0, 4) or dy in (0, 4)) and (dx + dy) % 2 == 0 and tema['cicek']: c = tema['cicek']
                        else: c = 'P'
                        hucre.append((x, y, c))
                return koy(hucre) or None
            if dene(5, 5, meydan, 300) or dene(3, 3, lambda x0, y0: meydan(x0, y0, 3), 200): meydan_kalan[0] -= 1
        # su birikintisi
        if tema['su']:
            for i in range(1 if rnd.random() < .7 else 2):
                def gol(x0, y0):
                    w, h = rnd.randint(3, 5), rnd.randint(2, 3)
                    return koy([(x, y, tema['su']) for y in range(y0, y0 + h) for x in range(x0, x0 + w)]) or None
                dene(5, 3, gol, 80)
        # çimen tarlaları
        if tema['ot']:
            for i in range(3):
                def cim(x0, y0):
                    w, h = rnd.randint(3, 6), rnd.randint(2, 3)
                    return koy([(x, y, tema['ot']) for y in range(y0, y0 + h) for x in range(x0, x0 + w)]) or None
                dene(6, 3, cim, 80, pay=0)
        # koru / kaya kümeleri
        for i in range(3):
            def koru(x0, y0):
                w, h = rnd.randint(2, 3), 2
                return koy([(x, y, tema['d']) for y in range(y0, y0 + h) for x in range(x0, x0 + w)]) or None
            dene(3, 2, koru, 60)
        # meyve çalısı ve sandık (bölge başına şansla)
        if rnd.random() < .6:
            def meyve(x0, y0):
                if koy([(x0, y0, ']')]): ek['meyve'].append([x0, y0]); return True
            dene(1, 1, meyve, 60)
        if rnd.random() < .45:
            def sandik(x0, y0):
                if koy([(x0, y0, '[')]): ek['sandik'].append([x0, y0, 0]); return True
            dene(1, 1, sandik, 60)
        # tek tek süsler
        deko = (tema['cicek'] or '') * 3 + (tema['kaya'] or '') * 2 + tema['deko'] * 2 + tema['d'] * 2
        if deko:
            for i in range(max(3, len(comp) // 18)):
                c = deko[rnd.randrange(len(deko))]
                def tek(x0, y0, c=c):
                    gec = c in GECER
                    if gec: g[y0][x0] = c; bos.discard((x0, y0)); return True
                    return koy([(x0, y0, c)]) or None
                dene(1, 1, tek, 30, pay=0)
        # gizli eşya: şeride bakan bir kaya ya da ağaç
        ulas = bfs(g, W, Hh, kapi)
        adaygz = [(x, y) for y in range(y_min, y_max + 1) for x in range(x_min, x_max + 1)
                  if g[y][x] in (tema['d'], 'R') and not kenar(x, y) and not icinde(x, y) and any((x + a, y + b2) in ulas for a, b2 in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        rnd.shuffle(adaygz)
        for p in adaygz[:1 + (len(comp) > 120)]: ek['gizliEsya'].append([p[0], p[1]])
        # NPC yerleri: kesme noktası olmayan, düz görüşlü hücreler
        hucreler = [p for p in bos if g[p[1]][p[0]] in GECER and p not in serit and p != kapi]
        rnd.shuffle(hucreler)
        sec = 0; npc_blok = {}
        for p in hucreler[:60]:
            if sec >= 6: break
            eski = g[p[1]][p[0]]
            if any(abs(p[0] - q[0]) + abs(p[1] - q[1]) < 4 for q in ek['npcYer']): continue
            g[p[1]][p[0]] = 'T'
            for q in npc_blok: g[q[1]][q[0]] = 'T'
            ulas = bfs(g, W, Hh, kapi)
            ok = all((q in ulas) for q in bos if q != p and q not in npc_blok and g[q[1]][q[0]] in GECER) and all(q in ulas for q in hedefler)
            for q in npc_blok: g[q[1]][q[0]] = npc_blok[q]
            g[p[1]][p[0]] = eski
            if not ok: continue
            # kapı önlerine komşu olmasın
            if any(abs(p[0] - q[0]) + abs(p[1] - q[1]) <= 1 for q in hedefler): continue
            en, yon = 0, 'asagi'
            for yn, (a, b2) in (('yukari', (0, -1)), ('asagi', (0, 1)), ('sol', (-1, 0)), ('sag', (1, 0))):
                k = 0
                while k < 6 and g[p[1] + b2 * (k + 1)][p[0] + a * (k + 1)] in GECER: k += 1
                if k > en: en, yon = k, yn
            ek['npcYer'].append([p[0], p[1], yon, en]); sec += 1; npc_blok[p] = eski
    ek['gizliKaro'] = tema['d']
    return m, ek


CEK = dict(H)
OFS, EK = {}, {}
for ad in list(H.keys()):
    tema = TEMA[ad]
    seed = sum(ord(c) * (i + 3) for i, c in enumerate(ad)) * 7919
    m, ek = genislet(ad, CEK[ad], tema, seed)
    H[ad] = m; OFS[ad] = [tema['sira'][0], tema['sira'][1]]; EK[ad] = ek


# ---------------- CAMİLER (v10) ----------------
# Genişletmeden SONRA, ayrı bir rastgele üreteçle eklenir: eski yerleşimler
# ve kayıtlar bozulmaz. Şehirlerde büyük cami, meydan bölgelerinde mescit.
CAMI = {'kasaba': 6, 'liman': 6, 'simsek': 6, 'perili': 6, 'volkan': 4, 'karli': 4, 'bataklik': 4, 'zirve': 4}


def camiKoy(ad, m, ek, w, esnek=False, cati='a', kapiL=None, hedef=None, maxd=None):
    g, W, Hh = m.g, m.W, m.H
    L, T = OFS[ad]
    cek = CEK[ad]
    tema = TEMA[ad]
    duz = {'.', 'P', tema['z']}
    yasak = set(EKYASAK.setdefault(ad, set()))
    for x, y in ENGEL.get(ad, []): yasak.add((x + L, y + T))
    # oyunda kullanılan NPC yerleri: dunya.js en uzun görüşlü 3 yeri eğitmene, sonraki 5'i sakine verir
    kullan = sorted(ek['npcYer'], key=lambda q: -q[3])[:8]
    yedek = sorted(ek['npcYer'], key=lambda q: -q[3])[8:]
    for i, (x, y, yon, en) in enumerate(kullan):
        if esnek: continue
        a, b = {'yukari': (0, -1), 'asagi': (0, 1), 'sol': (-1, 0), 'sag': (1, 0)}[yon]
        for k in range(0, (4 if i < 3 else 1) + 1): yasak.add((x + a * k, y + b * k))
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): yasak.add((x + dx, y + dy))
    for k in ek['tabela']: x, y = map(int, k.split(',')); yasak.add((x, y))
    for x, y, *_ in ek['sandik'] + ek['meyve'] + ek['gizliEsya']: yasak.add((x, y))
    for x, y in ek['kapilar']:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): yasak.add((x + dx, y + dy))
    for x0, y0, x1, y1 in ek['gizli']:
        for y in range(y0 - 2, y1 + 3):
            for x in range(x0 - 2, x1 + 3): yasak.add((x, y))
    merkez = (L + cek.W / 2, T + cek.H / 2)
    once = [p for row in [[(x, y) for x in range(W)] for y in range(Hh)] for p in row if m.g[p[1]][p[0]] in GECER]
    ulas0 = bfs(g, W, Hh, once[0])
    aday = []
    icinde = lambda x, y: L <= x < L + cek.W and T <= y < T + cek.H
    sil = set('TFRetxnVYfgUcZk') | duz | {tema['d']}
    for x, y, *_ in ek['gizliEsya']:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): yasak.add((x + dx, y + dy))
    # genişletmede konan evler (yerine cami yapılabilir)
    evler = {}
    for y in range(1, Hh - 3):
        for x in range(1, W - 1):
            if g[y][x] in CATI_PY and not icinde(x, y) and g[y - 1][x] != g[y][x] and g[y][x - 1] != g[y][x]:
                x1 = x
                while g[y][x1 + 1] == g[y][x]: x1 += 1
                hucre = {(xx, yy) for yy in range(y, y + 3) for xx in range(x, x1 + 1)}
                for c in hucre: evler[c] = (x, y)
    for y0 in range(2, Hh - 4):
        for x0 in range(1, W - w):
            ok, kes, dokunan = True, 0, set()
            for y in range(y0 - 1, y0 + 5):
                for x in range(x0 - 1, x0 + w + 1):
                    c = g[y][x]
                    ic = x0 <= x < x0 + w and y0 <= y < y0 + 4
                    if icinde(x, y) or c == 'X' or c == 'S': ok = False; break
                    if ic:
                        if (x, y) in yasak: ok = False; break
                        if (x, y) in evler and y < y0 + 3: dokunan.add(evler[(x, y)]); kes += 3; continue
                        if c not in sil: ok = False; break
                        if c not in duz: kes += 1
                    elif (x, y) in evler and evler[(x, y)] not in dokunan and y != y0 + 4 and y != y0 - 1:
                        pass
                if not ok: break
            if not ok: continue
            # dokunulan evler tamamen ayak izinde olmalı; komşu bina kenarına yapışmasın
            for (hx, hy) in dokunan:
                for c, k in evler.items():
                    if k == (hx, hy) and not (x0 <= c[0] < x0 + w and y0 <= c[1] < y0 + 3): ok = False
            if not ok: continue
            for y in range(y0 - 1, y0 + 5):
                for x in (x0 - 1, x0 + w):
                    if (x, y) in evler and evler[(x, y)] not in dokunan: ok = False
            for x in range(x0, x0 + w):
                for y in (y0 - 1, y0 + 4):
                    if (x, y) in evler and evler[(x, y)] not in dokunan and y == y0 - 1 and g[y][x] in 'wE': ok = False
            if not ok: continue
            if hedef:
                d = abs(x0 + w / 2 - hedef[0]) + abs(y0 + 3 - hedef[1])
                if maxd and d >= maxd: continue
            else: d = abs(x0 + w / 2 - merkez[0]) + abs(y0 + 2 - merkez[1])
            aday.append((d + kes * .6, x0, y0))
    aday.sort()
    kx = w // 2 - 1
    for d, x0, y0 in aday:
        eski = {}
        for y in range(y0, y0 + 4):
            for x in range(x0, x0 + w): eski[(x, y)] = g[y][x]
        for y in range(y0, y0 + 2):
            for x in range(x0, x0 + w): g[y][x] = cati
        for x in range(x0, x0 + w): g[y0 + 2][x] = 'w'
        kl = kapiL if kapiL else ([(kx, ')'), (kx + 1, ')')] if w >= 6 else [(w // 2, ')')])
        kapilar = [x0 + dx for dx, _ in kl]
        for dx, ch in kl: g[y0 + 2][x0 + dx] = ch
        # ön sıra: yalnızca zaten yürünebilen hücreler taş döşenir (bölgeler arası yeni yol açılmasın)
        if any(eski[(x, y0 + 3)] not in GECER for x in kapilar):
            for (x, y), c in eski.items(): g[y][x] = c
            continue
        for x in range(x0, x0 + w):
            if eski[(x, y0 + 3)] in GECER: g[y0 + 3][x] = 'P'
        tasi = []
        if esnek:
            izi = lambda p: x0 - 1 <= p[0] <= x0 + w and y0 - 1 <= p[1] <= y0 + 4
            cak = [q for q in kullan if izi(q)]
            bos_y = [q for q in yedek if not izi(q) and g[q[1]][q[0]] in GECER and all(abs(q[0] - o[0]) + abs(q[1] - o[1]) >= 3 for o in kullan if o not in cak)]
            if len(bos_y) < len(cak):
                for (x, y), c in eski.items(): g[y][x] = c
                continue
            tasi = list(zip(cak, bos_y))
        ulas = bfs(g, W, Hh, (kapilar[0], y0 + 3))
        hepsi = [(x, y) for y in range(Hh) for x in range(W) if g[y][x] in GECER]
        if len(ulas) == len(hepsi) and all(p in ulas for p in ulas0 if g[p[1]][p[0]] in GECER):
            for q, r in tasi:
                print('  npc tasindi', ad, q[:3], '->', r[:3])
                q[0], q[1], q[2], r[0], r[1], r[2] = r[0], r[1], r[2], q[0], q[1], q[2]
            ey = EKYASAK.setdefault(ad, set())
            for yy in range(y0 - 1, y0 + 5):
                for xx in range(x0 - 1, x0 + w + 1): ey.add((xx, yy))
            for xx in kapilar:
                for yy in (y0 + 5, y0 + 6): ey.add((xx, yy))
            return (x0, y0)
        for (x, y), c in eski.items(): g[y][x] = c
    return None


CATI_PY = 'rblhayo'
EKYASAK = {}
# v11: sekiz kent — rozet bölgelerine arena / şifahane / çarşı eklenir (genişletmeden sonra, mevcut düzen korunur)
KENT_BINA = {
    'magara': [('A', 6, 'a', [(2, 'A'), (3, 'A')], (18, 16), 12), ('H', 4, 'r', [(1, 'H')]), ('M', 4, 'b', [(1, 'M')])],
    'volkan': [('H', 4, 'r', [(1, 'H')]), ('M', 4, 'b', [(1, 'M')])],
    'karli': [('H', 4, 'r', [(1, 'H')]), ('M', 4, 'b', [(1, 'M')])],
    'bataklik': [('H', 4, 'r', [(1, 'H')]), ('M', 4, 'b', [(1, 'M')])],
    'perili': [('M', 4, 'b', [(1, 'M')])],
    'zirve': [('H', 4, 'r', [(1, 'H')]), ('M', 4, 'b', [(1, 'M')])],
}
def camiYerles(ad, w):
    r = camiKoy(ad, H[ad], EK[ad], w) or (camiKoy(ad, H[ad], EK[ad], 5) if w > 5 else None) or camiKoy(ad, H[ad], EK[ad], w, True) or camiKoy(ad, H[ad], EK[ad], 5, True) or camiKoy(ad, H[ad], EK[ad], 4, True)
    if not r:
        print('CAMI YER YOK', ad); return
    CAMI_YER[ad] = r; EK[ad]['cami'] = list(r)
    print('cami', ad, r)


def kentYerles(ad):
    for t in KENT_BINA[ad]:
        tip, w, cati, kl = t[:4]
        hedef = maxd = None
        if len(t) > 4: hedef = (t[4][0] + OFS[ad][0], t[4][1] + OFS[ad][1]); maxd = t[5]
        r = camiKoy(ad, H[ad], EK[ad], w, False, cati, kl, hedef, maxd) or camiKoy(ad, H[ad], EK[ad], w, True, cati, kl, hedef, maxd)
        if not r: print('KENT BINA YER YOK', ad, tip); continue
        KENT_YER.setdefault(ad, []).append((tip, r)); print('kent', ad, tip, r)


CAMI_YER, KENT_YER = {}, {}
# v10 camileri aynı yerde kalsın: önce onlar, sonra yeni kent binaları, en son yeni camiler
for ad in ('kasaba', 'liman', 'simsek', 'perili'): camiYerles(ad, CAMI[ad])
for ad in KENT_BINA: kentYerles(ad)
for ad in ('magara', 'volkan', 'karli', 'bataklik', 'zirve'): camiYerles(ad, 6)

# ---------------- v24: MEYDANLAR ----------------
# Tüm binalar yerleştikten sonra, düz ve boş alanlara çeşmeli/fenerli meydan konur.
def meydanYerles(ad, adet):
    m, ek = H[ad], EK[ad]; g, W, Hh = m.g, m.W, m.H
    L, T = OFS[ad]; cek = CEK[ad]; tema = TEMA[ad]
    duz = ({'.', 'P', 'F', 'R', 'e', 'k', 'Y', 'Z', 'q', 'p', tema['z']} | ({tema['ot']} if tema['ot'] else set())) - {tema['d']}
    rnd = random.Random(sum(map(ord, ad)) * 131 + 7)
    yasak = set(EKYASAK.get(ad, set()))
    for x, y, *_ in ek['npcYer']:
        for dx in range(-1, 2):
            for dy in range(-1, 2): yasak.add((x + dx, y + dy))
    for k in ek['tabela']: x, y = map(int, k.split(',')); yasak.add((x, y))
    for x, y, *_ in ek['sandik'] + ek['meyve'] + ek['gizliEsya'] + ek['kapilar']:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1): yasak.add((x + dx, y + dy))
    for x0, y0, x1, y1 in ek['gizli']:
        for y in range(y0 - 2, y1 + 3):
            for x in range(x0 - 2, x1 + 3): yasak.add((x, y))
    icinde = lambda x, y: L <= x < L + cek.W and T <= y < T + cek.H
    konan = 0
    for n in (5, 5, 5, 3, 3, 3, 3):
        if konan >= adet: break
        aday = []
        for y0 in range(2, Hh - n - 2):
            for x0 in range(2, W - n - 2):
                ok = True
                for y in range(y0 - 1, y0 + n + 1):
                    for x in range(x0 - 1, x0 + n + 1):
                        ic = x0 <= x < x0 + n and y0 <= y < y0 + n
                        if icinde(x, y) or (x, y) in yasak or (ic and g[y][x] not in duz): ok = False; break
                        if (y < y0 or y >= y0 + n or x < x0 or x >= x0 + n) and g[y][x] in 'wE)HMAS': ok = False; break
                    if not ok: break
                if ok: aday.append((rnd.random(), x0, y0))
        aday.sort()
        for _, x0, y0 in aday[:40]:
            eski = {}
            for y in range(y0, y0 + n):
                for x in range(x0, x0 + n):
                    dx, dy = x - x0, y - y0; eski[(x, y)] = g[y][x]
                    if (dx, dy) == (n // 2, n // 2): c = 'Q'
                    elif dx in (0, n - 1) and dy in (0, n - 1): c = 'e'
                    elif n == 5 and (dx in (0, 4) or dy in (0, 4)) and (dx + dy) % 2 == 0 and tema['cicek']: c = tema['cicek']
                    else: c = 'P'
                    g[y][x] = c
            hepsi = [(x, y) for y in range(Hh) for x in range(W) if g[y][x] in GECER]
            if len(bfs(g, W, Hh, hepsi[0])) == len(hepsi):
                konan += 1
                for y in range(y0 - 3, y0 + n + 3):
                    for x in range(x0 - 3, x0 + n + 3): yasak.add((x, y))
                print('meydan', ad, (x0, y0, n))
                break
            for (x, y), c in eski.items(): g[y][x] = c
    return konan


for ad in ('liman', 'magara', 'volkan', 'karli', 'simsek', 'bataklik', 'perili', 'zirve'): meydanYerles(ad, TEMA[ad].get('meydan', 0))

# ---------------- DOĞRULAMA ----------------
hata = 0
TERS = {'kuzey': 'guney', 'guney': 'kuzey', 'dogu': 'bati', 'bati': 'dogu'}
for ad, bs in BAGLANTI.items():
    for yon, hedef in bs:
        a = acik_kenar(H[ad], yon); b = acik_kenar(H[hedef], TERS[yon])
        if yon in ('kuzey', 'guney'):
            ka = [p[0] - OFS[ad][0] for p in a]; kb = [p[0] - OFS[hedef][0] for p in b]
        else:
            ka = [p[1] - OFS[ad][1] for p in a]; kb = [p[1] - OFS[hedef][1] for p in b]
        if ka != kb:
            print('KENAR UYUMSUZ', ad, yon, hedef, ka, kb); hata += 1

for ad, m in H.items():
    hucre = [(x, y) for y in range(m.H) for x in range(m.W) if m.g[y][x] in GECER]
    if not hucre: continue
    gor = bfs(m.g, m.W, m.H, hucre[0])
    kopuk = [c for c in hucre if c not in gor]
    if kopuk:
        print('KOPUK ALAN', ad, kopuk[:12], len(kopuk)); hata += 1

out = {k: v.satirlar() for k, v in H.items()}
hedef = os.path.join(os.path.dirname(__file__), '..', 'oyun', 'js', 'harita_veri.js')
with open(hedef, 'w', encoding='utf-8') as f:
    f.write('// Otomatik üretildi: araclar/haritalar.py\nconst HARITA_SATIR = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    f.write('const HARITA_OFS = ' + json.dumps(OFS) + ';\n')
    f.write('const HARITA_EK = ' + json.dumps(EK, ensure_ascii=False) + ';\n')
if '-g' in sys.argv:
    for k, v in out.items():
        print(k, len(v[0]), 'x', len(v)); print('\n'.join(v)); print()
print('hata:', hata)
sys.exit(1 if hata else 0)
