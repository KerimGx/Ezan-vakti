"""ikon atlası + portreleri webp yapar. kullanım: paketle.py IKON_DIR PORTRE_DIR"""
import sys, os, json, glob
from PIL import Image, ImageEnhance
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); ik, po = sys.argv[1:3]
A = sorted(os.path.basename(f)[:-4] for f in glob.glob(ik+'/*.png') if os.path.basename(f)[:-4] not in ('m',)); N = 128; W = 10; H = -(-len(A)//W)
im = Image.new('RGBA', (N*W, N*H))
for i, a in enumerate(A): im.paste(Image.open(f'{ik}/{a}.png').convert('RGBA').resize((N-4, N-4), Image.LANCZOS), (i % W*N+2, i//W*N+2))
im.save(K+'/varlik/ikon.webp', quality=88, method=6, alpha_quality=90); json.dump({'w': W, 'h': H, 'a': A}, open(K+'/src/arayuz/ikon.json', 'w'), separators=(',', ':'))
os.makedirs(K+'/varlik/portre', exist_ok=True); t = 0
for f in sorted(glob.glob(po+'/*.png')):
    a = os.path.basename(f)[:-4]; p = Image.open(f).convert('RGBA').resize((512, 589), Image.LANCZOS); al = p.getchannel('A'); p = ImageEnhance.Color(p.convert('RGB')).enhance(1.08); p.putalpha(al); p.save(f'{K}/varlik/portre/{a}.webp', quality=84, method=6, alpha_quality=88); t += os.path.getsize(f'{K}/varlik/portre/{a}.webp')
print(len(A), 'ikon', os.path.getsize(K+'/varlik/ikon.webp')//1024, 'KB; portre', t//1024, 'KB')
