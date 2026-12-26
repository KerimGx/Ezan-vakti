"""Gerçek müzik kayıtlarını oyuna hazırlar: kes, hafifçe temizle, sesi eşitle, yumuşak giriş/çıkış ver, MP3 yap.
Kullanım: python3 tools/audio/kayit.py <kaynak klasörü> [parça …]   (parça tanımları kayitlar.json içinde)
"""
import json, os, re, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
KOK = os.path.dirname(os.path.abspath(__file__)); CIK = os.path.join(KOK, '..', '..', 'public', 'muzik')

def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *a], capture_output=True, text=True)

def olc(*a):
    return json.loads(re.findall(r'\{[^{}]+\}', ff(*a, '-f', 'null', '-').stderr)[-1])

def birlestir(ad, k, src):
    """Birden çok kaydı aynı ses düzeyinde, kısa geçişlerle art arda dizer. tekrar: dikişsiz dönen bölümün kaç kez çalacağı"""
    gir, zin, sure, d = [], [], 0, k.get('gecis', 1.5)
    for i, b in enumerate(k['bol']):
        t = b['son'] - b['bas']; kes = ['-ss', str(b['bas']), '-t', str(t), '-i', os.path.join(src, b['src'])]; n = b.get('tekrar', 1); gir += kes; sure += t * n - (d if i else 0)
        v = -20 - float(olc(*kes, '-af', 'loudnorm=print_format=json')['input_i']); zin.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,highpass=f={b.get('alt', 45)},aloop=loop={n - 1}:size={round(t * 44100)},volume={v:.2f}dB[b{i}]")
    son = 'b0'
    for i in range(1, len(k['bol'])): zin.append(f'[{son}][b{i}]acrossfade=d={d}:c1=qsin:c2=qsin[g{i}]'); son = f'g{i}'
    c = os.path.join(tempfile.gettempdir(), f'cihangir_{ad}_{os.getpid()}.wav'); r = ff(*gir, '-filter_complex', ';'.join(zin), '-map', f'[{son}]', c)
    if r.returncode: raise RuntimeError(r.stderr[-400:])
    return c, sure

def yap(ad, k, src):
    if k.get('bol'): g, son = birlestir(ad, k, src); k = {**k, 'src': g, 'son': son}
    g = os.path.join(src, k['src']); bas, son = k.get('bas', 0), k['son']; sure = son - bas; fi, fo = k.get('gir', .6), k.get('cik', 3)
    f = ['aresample=44100', f"highpass=f={k.get('alt', 45)}"]; at = k.get('at')  # at: aradan çıkarılan bölüm (bas'a göre, sn)
    if at: f.insert(1, f"aselect='not(between(t,{at[0]},{at[1]}))',asetpts=N/SR/TB")
    cs = sure - (at[1] - at[0] if at else 0)
    if k.get('ust'): f.append(f"lowpass=f={k['ust']}")
    if k.get('temiz'): f.append(f"afftdn=nr={k['temiz']}:nf={k.get('taban', -45)}:tn=1")
    if k.get('sik'): f.append('acompressor=threshold=-22dB:ratio=2.5:attack=25:release=350:makeup=2')
    kes = ['-ss', str(bas), '-t', str(sure), '-i', g, '-vn', '-ac', '1' if k.get('mono') else '2']; L = k.get('lufs', -18)
    m = olc(*kes, '-af', ','.join(f + [f'loudnorm=I={L}:TP=-1.5:LRA=14:print_format=json']))
    f += [f"loudnorm=I={L}:TP=-1.5:LRA=14:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}", 'aresample=44100', f'afade=t=in:d={fi}', f'afade=t=out:st={cs - fo:.2f}:d={fo}']
    c = os.path.join(CIK, ad + '.mp3'); r = ff(*kes, '-af', ','.join(f), '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', k.get('b', '56k' if k.get('mono') else '96k'), '-id3v2_version', '0', '-write_xing', '1', c)
    if k.get('bol'): os.remove(g)
    if r.returncode: return f'{ad}: HATA {r.stderr[-300:]}'
    return f"{ad:14s} {cs:6.1f} sn  {os.path.getsize(c) / 1e6:5.2f} MB  kaynak {m['input_i']} LUFS, tepe {m['input_tp']}"

if __name__ == '__main__':
    K = json.load(open(os.path.join(KOK, 'kayitlar.json'))); src = sys.argv[1]; sec = sys.argv[2:] or list(K); os.makedirs(CIK, exist_ok=True)
    with ThreadPoolExecutor(3) as ex:
        for s in ex.map(lambda a: yap(a, K[a], src), sec): print(s, flush=True)
