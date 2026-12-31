"""assets/ara/*.npz + png -> public/m/<ad>.bin + webp (küçük, nicemlenmiş)"""
import numpy as np, json, struct, os, sys, glob
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); A = R + '/assets/ara/'; O = (os.environ.get('CIKTI') or R + '/public/m') + '/'; os.makedirs(O, exist_ok=True)
names = sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] != 'hepsi' else [os.path.basename(f)[:-4] for f in glob.glob(A + '*.npz')]
for n in names:
    d = np.load(A + n + '.npz', allow_pickle=True); pos = d['pos']; lo, hi = pos.min(0), pos.max(0); ext = np.maximum(hi - lo, 1e-6); q = np.round((pos - lo) / ext * 65535).astype(np.uint16); nr = np.round(np.clip(d['nrm'], -1, 1) * 127).astype(np.int8); uv = np.round(np.clip(d['uv'], 0, 1) * 65535).astype(np.uint16); idx = d['idx'].astype(np.uint16).reshape(-1)
    h = dict(nv=len(pos), ni=len(idx), lo=lo.tolist(), ext=ext.tolist(), H=float(d['H'])); rig = 'sw' in d
    if rig: h['J'] = np.round(d['J'], 5).tolist(); h['rig'] = str(d['rig']) if 'rig' in d else 'insan'
    j = json.dumps(h).encode(); j += b' ' * ((4 - len(j) % 4) % 4); parts = [struct.pack('<I', len(j)), j, np.concatenate([q, np.zeros((len(q), 1), np.uint16)], 1).tobytes(), np.concatenate([nr, np.zeros((len(nr), 1), np.int8)], 1).tobytes(), uv.tobytes()]
    if rig: w = np.floor(d['sw'] * 255).astype(int); w[:, 0] += 255 - w.sum(1); parts += [d['sk'].astype(np.uint8).tobytes(), w.astype(np.uint8).tobytes()]
    parts.append(idx.tobytes()); open(O + n + '.bin', 'wb').write(b''.join(parts)); Image.open(A + n + '_a.png').save(O + n + '_a.webp', quality=84, method=5, alpha_quality=80, exact=True); Image.open(A + n + '_n.png').save(O + n + '_n.webp', quality=86, method=5)
