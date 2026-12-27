"""Gerçek kayıtlardan ses paketi: public/snd/sfx.ogg (kısa sesler), public/snd/yatak.ogg (döngüler), public/snd/sfx.json.
Kullanım: python3 tools/audio/gercek.py KAYIT_KLASÖRÜ   (44,1 kHz wav; adları aşağıdaki desenlere uymalı)
Ham kayıtlar depoda durmaz: kaynakların listesi public/LISANSLAR.txt dosyasındadır. Arayüz sesleri sfx.py'den gelir."""
import json, os, re, sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, fftconvolve, resample_poly
SR = 44100; D = sys.argv[1]; F = sorted(f for f in os.listdir(D) if f.endswith('.wav') and '.tmp' not in f); R = np.random.RandomState(1453); USED = set(); C = {}
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/snd')
def rd(p):
    if p not in C:
        m = [f for f in F if re.search(p, f)]
        if len(m) != 1: raise SystemExit(f'{p}: {m}')
        USED.add(m[0]); x, r = sf.read(os.path.join(D, m[0]), dtype='float64'); assert r == SR; C[p] = x if x.ndim == 1 else x.mean(1)
    return C[p]
def flt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(o, lo, 'high', fs=SR, output='sos')
    else: s = butter(o, hi, 'low', fs=SR, output='sos')
    return sosfiltfilt(s, x, padlen=min(len(x) - 1, 300))
def pit(x, r):
    """r kat hızlı (tiz) çal"""
    n = int(len(x) / r); return np.interp(np.arange(n) * r, np.arange(len(x)), x if r <= 1 else flt(x, hi=min(.45 * SR, .45 * SR / r))) if r != 1 else x
def lo_(x):
    """duyulan yükseklik: 40 ms'lik pencerelerin en güçlüsü (peslere az, 1-5 kHz'e çok ağırlık)"""
    y = flt(x, 180) + .5 * flt(x, 1200, 5500); n = max(1, min(len(y) // 2, int(.04 * SR))); return float(np.sqrt(np.convolve(y ** 2, np.ones(n) / n, 'valid').max() + 1e-12))
def lim(x, c=.97):
    """tepeleri yumuşakça sınırla"""
    a = np.abs(x); k = .72 * c; y = np.where(a > k, k + (c - k) * np.tanh((a - k) / (c - k)), a); return np.sign(x) * y
def fade(x, a=.002, b=.05):
    x = x.copy(); n = min(len(x) // 2, max(1, int(a * SR))); m = min(len(x) - n, max(1, int(b * SR))); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x
def s(p, t=0., d=9., hp=45, hi=None, r=1., on=True, g=None, a=.002, b=.06):
    """kayıttan parça: p desen, t başlangıç, d süre; on: vuruşun başına yasla"""
    x = rd(p); i = int(t * SR)
    if on:
        w = np.abs(x[i:i + int(.35 * SR)]); k = np.argmax(w > w.max() * .07); i = max(0, i + k - int(.004 * SR))
    y = x[i:i + int(d * SR)]; e = np.abs(y); q = np.convolve(e, np.ones(441) / 441, 'same') > e.max() * .0035; L = len(q) - q[::-1].argmax(); y = fade(flt(y[:max(L, 400)], hp, hi) if hi or hp else y[:L], a, b); return pit(y, r)
def nrm(x, g=1.): return x / lo_(x) * .2 * g
def mx(*L):
    """[(ses, kazanç, gecikme)] katmanları"""
    n = max(int(o * SR) + len(x) for x, g, o in L); y = np.zeros(n)
    for x, g, o in L: i = int(o * SR); y[i:i + len(x)] += nrm(x) * g
    return y
_ir = {}
def hava(x, w=.16, rt=.7, hi=3800):
    """açık havanın hafif yankısı: kuru stüdyo kayıtlarını sahneye oturtur"""
    if (rt, hi) not in _ir: n = int(rt * SR); t = np.arange(n) / SR; h = R.randn(n) * np.exp(-6.9 * t / rt) * np.minimum(t / .012, 1); h = flt(h, 250, hi); _ir[(rt, hi)] = h / np.sqrt((h ** 2).sum())
    y = np.concatenate([x, np.zeros(int(rt * SR * .7))]); return fade(y + fftconvolve(y, _ir[(rt, hi)])[:len(y)] * w, .001, .12)
S = {}; TEPE = {}
def A(n, L, g=1., w=0., rt=.7, hp=0):
    """n adlı sesin çeşitleri; hepsi aynı yüksekliğe getirilir"""
    for x in L:
        if w: x = hava(x, w, rt)
        if hp: x = flt(x, hp)
        e = np.sqrt(np.convolve(x ** 2, np.ones(882) / 882, 'same')); k = np.flatnonzero(e > e.max() * .009); x = fade(x[:k[-1] + 1], .0008, .04); x = nrm(x, g); p = np.abs(x).max(); TEPE[n] = max(TEPE.get(n, 0), p); x = lim(x) if p > .7 else x; S.setdefault(n, []).append(x)
# ---- metal ----
def metal():
    MR, KS, SH, PA, SL, AD, SC = 'Machete_Hit_Ring', 'Knife_Sword_Hit_Multiple', 'SWORD_Hit_Metal', 'Weapon_Impact_Parry', 'Sword_Slash_Impact', 'One_Handed_Axe_Drops', 'Sword_Slide_Cuts'
    thud = [s('Chainmail_Impact', d=.3), s('Plate_Impact', d=.3), s('punch_general', d=.2), s('Deep_Punch', d=.2)]
    ring = [s(MR, 0, 1.1, 300), s(MR, 1.66, .95, 300), s(MR, 3.44, 1.1, 300), s(KS, 0, .25, 300), s(KS, .28, .38, 300), s(KS, .7, .5, 300), s(SH, .08, .8, 90), s(PA, 0, .7, 90), *[s('Hits_Scrapes_Shings', t, .85, 260) for t in (.1, 2.83, 5.53, 9.2, 10.9, 13.05, 14.78, 16.64)], s(AD, 2.45, .5, 200), s(AD, 9.66, .6, 200), s(AD, 14.46, .6, 200)]
    # kılıç kılıca: çınlama + gövde tokluğu, kimi zaman ağzın kayması
    L = [mx((x, 1, 0), (thud[i % 4], .45, .002), *([(s(SC, (2.26, 4.34, 6.34, 8.48, 10.82)[i % 5], .42, 500), .4, .03)] if i % 3 == 1 else [])) for i, x in enumerate(ring)]
    A('clash', L, 1., .2, .55); A('clash', [mx((s(SL, d=.75), 1, 0)), mx((s('Weapon_03_Slow_Scrapes', 2.47, .8, 200), .7, 0), (s(MR, 1.66, .8, 300, r=.86), .8, .26))], .95, .2, .55)
    SB = 'Metal_Shield_Block'; A('shield', [s(SB, t, .75) for t in (0, 2.42, 4.8, 7.27, 9.65)] + [mx((s('Metal_Plate_Hit', d=.6), 1, 0), (s('HIT_13_WILD', .2, .3), .5, 0))], 1., .12)
    A('plate', [mx((s('Chainmail_Impact', d=.5), 1, 0), (s('Metal_Chain_Hit', d=.45, hp=400), .35, .01)), mx((s('Plate_Impact', d=.5), 1, 0), (s('Various_Metal_Handling', 0, .3, 300), .35, 0)), mx((s('Metal_Plate_Hit', d=.5, r=1.12), 1, 0), (s('Chainmail_Impact', d=.4, r=.9), .6, 0)), mx((s('BASEBALL_BAT', 2.35, .4), .8, 0), (s('Plate_Impact', d=.4, r=1.1), .7, 0))], .95, .12)
    TA, GC = 'Two_Handed_Axe_Flesh', 'GORE_Chop'; A('flesh', [mx((s(TA, t, .55), 1, 0), (s('punch_grit', d=.2), .4, .03)) for t in (0, 2.43, 4.82, 7.23, 9.63)] + [mx((s(GC, t, .3), .9, 0), (s('Deep_Punch', d=.2), .7, 0)) for t in (0, .52, 1.2)] + [s('Beheading', .15, .5)], .85, .06)
    SP = 'Spear_And_Stick'; pok = [s('punch_grit', d=.25), s('Deep_Punch', d=.2), s('GORE_Chop', .52, .28)]
    A('spear', [mx((s(SP, t, .3), 1, 0), (pok[i % 3], .6, .02)) for i, t in enumerate((0, .62, 1.96, 2.55, 4.34, 5.03))] + [mx((s('HIT_07_DEFEND', d=.3), 1, 0), (pok[0], .5, .02)), mx((s('HIT_13_WILD', .2, .3), 1, 0), (pok[1], .5, 0))], .9, .14)
    A('swing', [s('HighSwings', d=.4, on=False), s('NormalSwings', .02, .55, on=False), s('LowSwings', 0, .7, on=False), s('Swing_3_Large', .05, .5, on=False), s('knife_swing', d=.25, on=False), s('ROPE_WHOOSH', .08, .35, on=False), s('ROPE_WHOOSH', 3.05, .35, on=False)], .5)
    U = 'SWORD_Unsheathe'; A('draw', [s(U, .28, 1.6, 150, on=False, b=.4), s(U, 3.95, 1.5, 150, on=False, b=.4), s(U, 8.95, 1.6, 150, on=False, b=.4), s('Sword_Sheath', d=.6, hp=150), s('Knife_Sword_Shing', 1.32, .85, 200)], .8, .1)
# ---- atışlar ----
def atis():
    tw = lambda r: mx((s('Hawk_s_Arrow', .5, .5, 90, r=r), 1, 0), (s('knife_swing', d=.25, on=False, r=r), .5, .03)); hit = lambda r, d: s('BOW_Arrow_Hit', .1, d, 80, r=r)
    A('bow', [tw(1.12), tw(1.3), mx((hit(1.7, .16), .7, 0), (s('ROPE_WHOOSH', .1, .3, 300, on=False, r=1.3), .7, .01)), mx((hit(1.45, .18), .7, 0), (s('HighSwings', d=.35, on=False, r=1.35), .6, .01)), mx((hit(1.9, .14), .6, 0), (s('ROPE_WHOOSH', 6.12, .3, 300, on=False, r=1.25), .7, .01))], .7, .08)
    A('ahit', [mx((s('punch_grit', d=.2, r=1.25), 1, 0), (hit(1.3, .16), .5, 0)), mx((s('GORE_Punch', .6, .15), .8, 0), (hit(1.15, .2), .6, 0)), mx((s('GORE_Punch', 1.7, .15), .8, 0), (s('Deep_Punch', d=.15, r=1.3), .7, 0), (hit(1.5, .15), .4, 0))], .7)
    A('awood', [hit(1., .7), hit(1.15, .6), hit(.9, .7)], .75, .08)
    A('throw', [s('NormalSwings', .02, .5, on=False, r=1.1), s('ROPE_WHOOSH', 4.66, .3, on=False), s('Swing_3_Large', .08, .45, on=False, r=1.2)], .6)
    M4, CL, P2 = 'M1820_FIRING_4m', 'M1820_FIRING_Close', 'M1850_FIRING_20m'
    # tüfek, tabancadan toktur: pesleştir, gövde ekle
    A('gun', [mx((s(M4, a, 1.3, r=.86, b=.5), 1, 0), (s(CL, c, .3, r=.8), .5, 0), (s('DESIGNED_HEADBUTT', .08, .2, hi=400), .25, 0)) for a, c in ((.38, .38), (9.28, 9.28), (18.2, 18.2), (27.17, 27.17))] + [s(P2, a, 1.3, r=.9, b=.5) for a in (.02, 8., 24.)], 1.05, .22, 1.1)
    HM, HP, HX, FH, GB = 'C3_105_mm_Medium', 'C1_105_mm', 'Shot_Explode_Crack', 'FH77', 'GS_broadside'
    A('cannon', [mx((s(HM, 0, 2.9, 32, b=.9), 1, 0), (s('EFX_EXT_Mortar', .25, .5), .6, 0)), mx((s(HP, 0, 3., 32, b=1.), 1, 0), (s(HX, 0, .5), .6, 0)), mx((s(FH, 29.7, 2.2, 32, b=.9), 1, 0), (s('EFX_EXT_Mortar', .25, .4), .4, 0)), mx((s(FH, 81.8, 2.2, 32, b=.9), 1, 0)), mx((s(GB, 0, 2.6, 32, b=.9), 1, 0))], 1.25)
    A('boom', [mx((s('Medium_Realistic_Explosion', d=2., hp=32, b=.7), 1, 0), (s('stone_impact_015', d=.9), .35, .12)), mx((s('cannonball_impact', d=1.6, hp=32, b=.6), 1, 0), (s('ROCKS_Falling_Heavy', .5, 1.4, b=.7), .4, .1)), mx((s('EFX_EXT_Mortar', .25, 1.3, 32, b=.6), 1, 0), (s('rock_rubble_glass', 0, 1.8, b=.7), .5, .06)), mx((s('explosion_whooshe_020', 0, 1.9, 32, b=.9), 1, 0), (s('metal_debris_097', 0, 1.2, b=.5), .25, .2))], 1.15)
    A('catapult', [mx((s('WOODMvmt', 0, .6), .5, 0), (s('LowSwings', 0, .9, on=False), .8, .16), (s('WoodenFence_Thud', .9, .7), 1, .26)), mx((s('wood_handling', .05, .6), .5, 0), (s('Swing_3_Large', .05, .5, on=False, r=.75), .8, .14), (s('log_002', d=.3, r=.8), 1, .26))], .95, .16)
    A('rock', [mx((s('Rock_Roll_Movement', 5.15, 1.7, b=.6), .6, .05), (s('IMPACT_LOW_THUD', d=.2), .9, 0), (s('stone_impact_041', d=.9), .8, 0)), mx((s('Single_Rock_Impact', 2.86, .8), .8, 0), (s('cannonball_impact', d=.8, b=.4), .7, 0)), mx((s('stone_impact_015', d=.95), .9, 0), (s('Single_Rock_Impact', .72, .8), .6, .04), (s('IMPACT_LOW_THUD', d=.2), .8, 0))], 1., .14)
    A('ram', [mx((s('WoodenFence_Thud', 1.76, 1.3, r=.82), 1, 0), (s('IMPACT_LOW_THUD', d=.2), .7, 0)), mx((s('Impact_Wood_23', d=.8, r=.78), 1, 0), (s('log_002', d=.3, r=.7), .7, 0)), mx((s('WoodenFence_Thud', 0, .5, r=.75), 1, 0), (s('Destruction_Wooden', d=.9), .3, .02), (s('IMPACT_LOW_THUD', d=.2), .7, 0))], 1.15, .16)
    A('flame', [s('Swooshes_Burst', 2., 2.3, 70, on=False, a=.05, b=.8), s('Large_ignition', 0, 2.2, 60, on=False, a=.02, b=1.)], .8)
# ---- insan ----
def insan():
    G = 'VOXEfrt_Blue'; g = lambda t, d, r=1.: s(G, t, d, 130, r=r)
    A('grunt', [g(.02, .3), g(1.44, .3), g(3.03, .3), g(5.98, .35), g(9.2, .3), g(10.85, .3), s('2020_Grunts_16', d=.4), s('Grunt_Pain_Male_BB_10', d=.42, r=1.06), s('Adventurer_Active_Yell', d=.4, r=.92), s('Male_in_Shock', d=.5, r=.86), s('voice_male_b_battle_shout', d=.8, r=.96), s('Male_Grunt_Shout', .05, .9)], .72, .08)
    A('pain', [g(7.5, .6), g(12.7, .4), g(14.25, .45), g(15.75, .4), g(17.6, .4), g(19.25, .4), g(21.05, .5), s('Joshua_Man_Pain', d=.4), s('Male_Shout_of_Pain', d=.85), s('Joshua_Man_Pain', d=.4, r=.88), s('Grunt_Pain_Male_BB_10', d=.42, r=.94), s('Scream_Man_03', d=.8, hp=130)], .75, .1)
    A('die', [s('voice_male_b_death', 0, 1.7, 90, b=.5), s('Scream_Man_01', d=1.45, hp=130, b=.25), s('Scream_Man_02', d=1.65, hp=130, b=.4), s('Scream_Man_03', d=.8, hp=130, r=.9), s('CU_Scream_Short', d=1.1, hp=130, b=.2), s('Male_Shout_of_Pain', d=.85, r=.88, b=.2), s('Serial_Killer', d=.7, r=.9), s('Scream_Angry_Man', d=1.7, hp=130, r=.92, b=.5), s('voice_male_b_death', 2.0, 2.4, 90, b=1.), s('Fall_Into_Distance', 0, 1.8, 130, b=1.)], .85, .14)
    A('fdie', [s('Female_Scream_in_Pain', d=1., b=.2), s('voice_female_a_attack', d=.6), s('Ashley_Woman', d=.6, r=1.05)], .75, .12)
    W = 'Terrorized_Scream'; A('screamf', [s('Female_Scream_005', .48, 1.5, 200, b=.6), s(W, .02, .75, 300, b=.2), s(W, 1.05, 1.1, 300, b=.25), s(W, 2.35, 1.7, 300, b=.6), s('Female_Scream_in_Pain', d=1., r=1.1), s('Gasp_Quick', d=.25)], .62, .18)
    A('screamm', [s('Scream_Frightened_Male', d=.5), s('Teenage_Boy', d=.58), s('Male_in_Shock', d=.5), s('Scream_Man_01', d=1.45, hp=130, r=1.08, b=.3)], .62, .18)
    SO, MX, BC, AR = 'Solo_Man_5', 'Mixed_Shout_Charge', 'Battle_Cry_03', 'Battle_Cry_Charge'
    A('shout', [s(SO, 0, 1.9, 110, b=.5), s(SO, 6.2, 2., 110, b=.5), s(SO, 13.4, 1.9, 110, b=.5, r=.95), s('Male_Warrior_2', d=1.15, r=.94), s('David_Man_Anger', d=1.5, hp=110)], .7, .16)
    A('charge', [mx((s(MX, 0, 4.2, 90, b=1.4), 1, 0), (s(BC, 0, 4.4, 90, b=1.8), .9, .1), (s(SO, 0, 2., 110), .35, .25)), mx((s(MX, 8.35, 4.2, 90, b=1.4), 1, 0), (s(BC, 4, 4.4, 90, b=1.8), .9, 0), (s(AR, 0, 4.2, 110, b=1.), .4, .2)), mx((s(MX, 16., 4.2, 90, b=1.4), 1, 0), (s('Battle_Approach', 9, 4.4, 90, b=1.6), .9, 0), (s(SO, 6.2, 2., 110), .35, .3))], .95, .1)
    A('cheer', [s('Battle_Celebration', .2, 6., 90, b=2.6, on=False, a=.08)], .85, .08); A('flee', [s('Group_Scream_3', 0, 3.8, 160, b=1.6), s('Agony_Scream', .95, 3.4, 120, b=1.2)], .7, .1); A('moan', [s('Battle_End_Agony', 6.3, 3.2, 110, b=.8, on=False, a=.1)], .5)
    f = 'bodyfall_'; A('fall', [s(f + 'Dirt', d=.65), s(f + 'Concrete', d=.75), s('Body_Drop_Chain', .55, .6), s(f + 'Wood_Rustic', d=.6), mx((s('Body_Slam_Floor', d=.38), 1, 0), (s('LeatherArmor', .1, .5), .4, .03))], .6)
    A('selmil', [mx((s('LeatherArmor', .1, .55), .8, 0), (s('Metal_Chain_Hit', 0, .35, 500), .35, .06)), mx((s('Various_Metal_Handling', 1.3, .3, 300), .5, .05), (s('LeatherArmor', .1, .5, r=1.15), .8, 0)), mx((s('Chainmail_Impact', d=.35, r=1.2), .6, 0), (s('LeatherArmor', .15, .45, r=.9), .7, .04))], .5)
    A('selvil', [mx((s('Rustles_Pile', d=.4), .5, 0), (g(4.6, .35, 1.05), .7, .02)), mx((s('LeatherArmor', .1, .4, r=1.2), .6, 0), (g(5.98, .35, 1.1), .6, .03))], .42)
# ---- hayvan ----
def hayvan():
    WD, WH, SN, NH, NS = 'Whinny_distant', 'Pony_Whinny_Heavy', 'HORSES_Snort', 'Nicker_Heavy', 'Nicker_Soft'
    A('horse', [s(WD, .3, 2., 220, b=.4), s(WD, 2.8, 1.75, 220, b=.4), s(WD, 6.45, 1.5, 220, b=.4), s(WH, .52, 1.3, 120, r=.84, b=.25), s(NH, .05, 2.8, 70, r=.9, b=.3)], .75, .12)
    A('snort', [s(SN, .02, .65, 60), s(SN, .74, .6, 60), s(SN, 2.1, .52, 60), s(SN, 2.75, 1.05, 60), s('Pony_Blow', d=.62, r=.85), s(NS, .15, 1.3, 70, r=.88)], .5)
    A('horsedie', [s(WH, .52, 1.3, 110, r=.72, b=.4), s(WD, 2.8, 1.75, 200, r=.82, b=.5)], .85, .14); A('selcav', [s(NS, .15, 1.2, 70, r=.88, b=.2), s(SN, .74, .6, 60), s('Pony_Blow', d=.62, r=.85), s(NH, 0, 1.45, 70, r=.88, b=.2)], .55)
    E = 'Elephant_Trumpet'; A('elephant', [s(E, d=2., hp=70, b=.3), s(E, d=2., hp=60, r=.86, b=.4)], .85, .12)
    SL = '2023_Sheeps'; A('sheep', koyun(SL), .5, .06); RD = 'Red_deer'; A('deer', [s(RD, .5, 1.5, 90, on=False, a=.05, b=.3), s(RD, 25.8, 1.7, 90, on=False, a=.05, b=.3), s(RD, 58.1, 1.6, 90, on=False, a=.05, b=.3)], .6, .1)
    CW = 'Cow_moo'; A('cow', [s(CW, 9.72, 1.15, 90, on=False, a=.05, b=.2), s(CW, 14.7, 2.45, 90, on=False, a=.05, b=.2)], .4, .12); A('goat', [s('goat_call', d=.55, b=.1)], .4, .12)
    A('rooster', [s('Rooster_Call', .15, 2.2, 250, on=False, b=.2)], .4, .2); A('goose', [s('Goose_Baby', .8, 2.2, 250, on=False, a=.05, b=.4)], .35, .12); A('crow', [s('crow_call', 0, 2.2, 300, b=.2)], .35, .25)
    A('donkey', [s('Donkey', 0, 3.3, 150, b=.4)], .4, .15); A('wolf', [s('Wolves_fight', 1.1, 2.6, 90, on=False, a=.2, b=.8)], .5, .1)
def koyun(p):
    """uzun koyun-kuzu kaydından en gür ve en temiz melemeler"""
    x = rd(p); y = flt(x, 250, 5000); h = 1024; n = len(y) // h; e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1)); b = np.median(e); on = e > b * 3.2; L = []; i = 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j:j + 4].any(): j += 1
            d = (j - i) * h / SR
            if .3 < d < 1.6: L.append((e[i:j].max() / b, i * h / SR, d))
            i = j
        i += 1
    L.sort(reverse=True); print('koyun', [(round(a, 1), round(t, 1), round(d, 2)) for a, t, d in L[:8]]); return [s(p, max(0, t - .05), d + .2, 200, on=False, a=.04, b=.15) for a, t, d in L[:4]]
# ---- iş, yapı, doğa ----
def isler():
    wd = [s('Impact_Wood_23', d=.4, r=1.25), s('log_002', d=.25, r=1.2), s('WOODImpt_Drops20', d=.3), s('Dropping_WoodPile', d=.45)]
    A('chop', [mx((s('GORE_Chop', t, .16, 500), .35, 0), (wd[i], 1, 0), (s('WOODBrk_Snap09', .55, .2), .3, .01)) for i, t in enumerate((0, .52, 1.2, 0))], .8, .16)
    A('pick', [s('impact_hammer_015', d=.6), mx((s('steel_bar_01', d=.4), 1, 0), (s('Pebbles_Dust', 1.3, .4), .2, .05)), s('impact_hammer_015', d=.6, r=1.12), mx((s('stone_impact_041', d=.5, r=1.2), .7, 0), (s('steel_bar_01', d=.4, r=1.15), .8, 0))], .7, .14)
    N = 'Nail_Hammering'; A('build', [mx((s(N, t, .24), 1, 0), (wd[i % 4], .35, 0)) for i, t in enumerate((0, .52, .77, 1.02, 1.54, 1.79))], .7, .14)
    A('hoe', [mx((s('Rustles_Pile', d=.35), .8, .03), (s('bodyfall_Dirt', d=.18, hi=2500), .7, 0)), mx((s('Pebbles_Dust', 1.4, .35), .5, .02), (s('Deep_Punch', d=.15), .5, 0)), mx((s('Rustles_Pile', d=.4, r=.85), .8, 0))], .45)
    A('gather', [s('Dry_Tree_Branches', .52, .45, 400), s('Rustles_Pile', d=.4, r=1.2, hp=400), s('rummaging_through', .3, .5, 500, on=False, a=.03, b=.15)], .32)
    A('chopb', [mx((s('Destruction_Wooden', d=.6), .6, 0), (wd[1], 1, 0)), mx((s('Small_Wood_Pile_Smash', d=.6), 1, 0), (s('Machete_Hit', 1.66, .3, 500), .25, 0)), mx((s('WoodPanel', d=.6), .6, 0), (s('Impact_Wood_23', d=.5), 1, 0))], .9, .12)
    A('tree', [mx((s('creaking_tree', .05, 2.2, 80, on=False), .7, 0), (s('crushing_branches', d=.8), .7, 1.5), (s('WoodenFence_Thud', 1.76, 1.2, r=.75), 1, 1.9)), mx((s('creaking_tree', .9, 1.7, 80, on=False, r=.88), .7, 0), (s('scrap_wood', .1, 1.4, 90), .5, 1.1), (s('Impact_Wood_23', d=1., r=.7), 1, 1.45))], .8, .14)
    A('raze', [mx((s('falling_rock_008', .7, 4.4, 38, b=1.2), .8, .1), (s('WOODCrsh', d=1.6), 1, 0), (s('falling_rock_rubble_008', 0, 4.2, 38, b=1.2), .8, .25)), mx((s('Massive_Wall', 15.2, 4.4, 38, on=False, a=.05, b=1.4), 1, 0), (s('scrap_wood', .1, 2.2), .5, .15), (s('cannonball_impact', d=1.4, hp=35, b=.5), .5, .1)), mx((s('Massive_Wall', 50., 4.4, 38, on=False, a=.05, b=1.4), 1, 0), (s('WOODCrsh', d=1.6, r=.9), .8, .1), (s('Wooden_Tearing', d=.55), .3, 0))], 1.2)
    A('anvil', [s('Smithy_08', .32, .55, 200), s('Smithy_08', .87, .5, 200), mx((s('Smithy_08', .87, .5, 200), 1, 0), (s('Smithy_08', 1.37, .8, 200), .8, .52))], .5, .16)
    A('selsiege', [s('WOODMvmt', 0, .9, b=.3), s('wood_handling', .05, .9, b=.3)], .5); A('creak', [s('creaking_tree', .05, 1.6, on=False, a=.05, b=.5)], .4)
    TC, TD, TB = 'Thunder_Crack', 'Rumble_Deep', 'Thunder_Boom'; A('thunder', [s(TC, 6.6, 4.6, 28, on=False, a=.03, b=2.6), s(TB, 6., 4.6, 28, on=False, a=.03, b=2.6), s(TD, .3, 5., 28, on=False, a=.2, b=2.8)], .85)
    B = 'BELLMEN_Traditional'; b = lambda t, d, r=.84, q=.5: s(B, t, d, 90, on=False, r=r, a=.03, b=q); dv = mx((s('Impact_Drum_Hit', d=1.6, hp=55, b=1.1), .5, 0), (s('Timpani', d=1.6, hp=55, r=.8, b=1.), 1, 0))
    # geleneksel boru kaydı pesleştirildi; iki boru birden, altında davul
    A('horn', [mx((b(1.75, 2.6, .8), 1, 0), (b(28.3, 2.6, .62), .55, .06), (dv, .3, 0)), mx((b(56.9, 3., .8), 1, 0), (b(10.35, 2.7, .6), .55, .08), (dv, .3, 0)), mx((b(61.6, 3.4, .78), 1, 0), (dv, .3, 0), (dv, .25, .9))], .9, .3, 1.4)
    A('alarm', [mx((b(28.35, .34, .95, .08), 1, 0), (b(28.35, .34, .95, .08), 1, .4), (b(7.4, 1.3, .95, .5), 1.05, .8), (dv, .25, 0), (dv, .25, .8))], .8, .25, 1.1); A('power', [mx((b(1.75, 1.9, .75), 1, .05), (dv, .45, 0), (dv, .35, .32), (dv, .45, .64))], 1., .25, 1.2)
# ---- döngüler ----
Y = {}
def dongu(x, c=1.):
    """sonu başına eriyerek bağlanan kesintisiz döngü"""
    k = int(c * SR); z = x[:-k].copy(); w = np.linspace(0, 1, k); z[:k] = z[:k] * np.sqrt(w) + x[-k:] * np.sqrt(1 - w); return z
def yerles(n, L, seed, lo=.1, hi=1.):
    """kısa sesleri rastgele zamanlara serp (başa sarar)"""
    r = np.random.RandomState(seed); y = np.zeros(n)
    for x in L: o = r.randint(n); g = r.uniform(lo, hi); q = np.arange(o, o + len(x)) % n; np.add.at(y, q, x * g)
    return y
def duz(x, w=.5):
    """yüksekliği zamanla düzle: ani bağırışlar döngüyü ele vermesin"""
    k = int(w * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(k) / k, 'same') + 1e-9); return x / (e + np.median(e) * .35)
def yatak():
    n = int(17 * SR); r = np.random.RandomState(5)
    kalabalik = duz(rd('Battle_Steady')[int(2 * SR):int(2 * SR) + n]); kavga = duz(flt(rd('CROWD_Fight')[int(26 * SR):int(26 * SR) + n], 160, 4200)); kilic = flt(rd('Swords_Fighting'), 420, 9000); y = nrm(kalabalik, 1.) + nrm(kavga, .5) + nrm(kilic[int(3 * SR):int(3 * SR) + n], .5) + nrm(kilic[int(62 * SR):int(62 * SR) + n], .28); m = int(16 * SR)
    celik = [pit(x, r.uniform(.85, 1.15)) for x in S['clash'] * 3 + S['shield'] * 2 + S['spear']]; can = [flt(pit(x, r.uniform(.9, 1.1)), 150, 3500) for x in S['pain'] + S['grunt'] + S['die'][:4]]
    u = yerles(m, celik, 3) * .4 + yerles(m, can, 4) * .4; h = np.concatenate([u, u]); hava(h[:SR]); k = next(iter(_ir.values())); w = fftconvolve(h, k)[m:2 * m]; u = flt(np.concatenate([u * .5 + w * .5] * 2), 100, 5200)[m // 2:m // 2 + m]; Y['savas'] = (dongu(y, 1.) + u, .55)
    Y['nal'] = (dongu(duz(flt(rd('HORSES_Galloping')[int(30 * SR):int(40 * SR)], 55, 7000), .25)), .5); Y['yuru'] = (dongu(duz(flt(rd('Movement_Forrest')[int(6 * SR):int(16 * SR)], 80, 8000), .4)), .4)
    Y['ates'] = (dongu(rd('Campfire')[int(20 * SR):int(31 * SR)]), .4)
    Y['birds'] = (dongu(duz(flt(rd('Edge_of_Mixed')[int(6 * SR):int(24 * SR)], 250), 3.)), .4); Y['forest'] = (dongu(flt(rd('Noon_Deciduous|Spring_Noon')[int(10 * SR):int(27 * SR)], 120)), .4)
    Y['cold'] = (dongu(sosfiltfilt(butter(2, 90, 'high', fs=SR, output='sos'), rd('Nighttime_Woodlands')[int(20 * SR):int(37 * SR)])), .4); Y['rain'] = (dongu(rd('Rain_Medium')[int(12 * SR):int(24 * SR)]), .4)
    Y['night'] = (dongu(flt(rd('Tawny_Owls')[int(18 * SR):int(36 * SR)], 180)), .4)
def arayuz():
    """arayüz sesleri: sfx.py'nin sentezleri"""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sfx
    for n in ('click', 'err', 'built', 'tech', 'age', 'page', 'coin', 'queue', 'place', 'work', 'move', 'selbld', 'heal', 'train'): S[n] = [sfx.D[n + '0'] * .55]
def yaz(f, L, q):
    P = []; out = []; p = 0; pad = np.zeros(int(.05 * SR))
    for x, w in L:
        if w: k = int(w * SR); x = np.concatenate([x[-k:], x, x[:k]]); P.append([round(p / SR + w, 4), round(len(x) / SR - 2 * w, 4)])
        else: P.append([round(p / SR, 4), round(len(x) / SR, 4)])
        out += [x, pad]; p += len(x) + len(pad)
    y = np.concatenate(out).clip(-1, 1).astype('float32'); o = os.path.join(OUT, f)
    with sf.SoundFile(o, 'w', SR, 1, format='OGG', subtype='VORBIS', compression_level=q) as g:
        for i in range(0, len(y), SR): g.write(y[i:i + SR])
    print(f, len(L), 'ses', round(p / SR, 1), 'sn', os.path.getsize(o) // 1024, 'KB'); return P
if __name__ == '__main__':
    metal(); atis(); insan(); hayvan(); isler(); yatak(); arayuz()
    P = yaz('sfx.ogg', [(x, 0) for L in S.values() for x in L], .62); J = {}; i = 0
    for n, L in S.items(): J[n] = P[i:i + len(L)]; i += len(L)
    Q = yaz('yatak.ogg', [(lim(nrm(x, g), .95), .05) for x, g in Y.values()], .62); json.dump({'s': J, 'y': dict(zip(Y, Q))}, open(os.path.join(OUT, 'sfx.json'), 'w'), separators=(',', ':'))
    print({n: (len(L), round(sum(len(x) for x in L) / SR, 1), round(float(TEPE.get(n, 0)), 1)) for n, L in S.items()}); json.dump(sorted(USED), open(os.path.join(D, '../kullanilan.json'), 'w'), indent=0)
