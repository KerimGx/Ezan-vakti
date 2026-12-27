"""PixelLab API yardımcısı. Anahtar burada tutulmaz: ağ vekili isteğe kendisi ekler
(başka bir makinede PIXELLAB_API_TOKEN ortam değişkeni kullanılır).

  python3 tools/pixellab.py bakiye
  python3 tools/pixellab.py gonder <uç> <istek.json> <etiket>   # iş kimliğini deftere yazar
  python3 tools/pixellab.py bekle <etiket> [saniye]
  python3 tools/pixellab.py zip <karakter_id> <yeni-klasör>
"""
import json, os, sys, time, urllib.error, urllib.request, zipfile, io, pathlib

API = 'https://api.pixellab.ai/v2'
LEDGER = pathlib.Path(os.environ.get('PL_DEFTER', 'pixellab-defter.json'))

def call(path, body=None, raw=False):
    h = {'Content-Type': 'application/json', 'User-Agent': 'kultahti-art/1'}
    if os.environ.get('PIXELLAB_API_TOKEN'):
        h['Authorization'] = 'Bearer ' + os.environ['PIXELLAB_API_TOKEN']
    req = urllib.request.Request(API + path, json.dumps(body).encode() if body is not None else None, h)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f'HTTP {e.code} {path}: {e.read()[:600].decode(errors="replace")}')
    return data if raw else json.loads(data)

def ledger():
    return json.loads(LEDGER.read_text()) if LEDGER.exists() else {}

def balance():
    b = call('/balance')
    return b['subscription']['generations']

def send(path, req_file, tag):
    led = ledger()
    if tag in led:
        sys.exit(f'"{tag}" zaten gönderilmiş, hak iki kez harcanmasın diye durdum')
    res = call(path, json.loads(pathlib.Path(req_file).read_text()))
    led = ledger(); led[tag] = {'uc': path, 'yanit': res}
    LEDGER.write_text(json.dumps(led, ensure_ascii=False, indent=1))
    print(tag, json.dumps(res)[:700])

def jobs(res):
    out = []
    def walk(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'background_job_id' and v: out.append(v)
                elif k == 'background_job_ids' and v: out.extend(v)
                else: walk(v)
        elif isinstance(o, list):
            for v in o: walk(v)
    walk(res)
    return list(dict.fromkeys(out))

def wait(tag, limit):
    ids, t0, st = jobs(ledger()[tag]['yanit']), time.time(), {}
    while time.time() - t0 < limit:
        for i in ids:
            if st.get(i) not in ('completed', 'failed'):
                j = call('/background-jobs/' + i); st[i] = j.get('status')
                if st[i] == 'failed': print('BAŞARISIZ', i, json.dumps(j)[:500])
        if all(s in ('completed', 'failed') for s in st.values()): break
        time.sleep(6)
    print(tag, st, f'{time.time()-t0:.0f} sn')
    return all(s == 'completed' for s in st.values())

def fetch_zip(cid, out):
    out = pathlib.Path(out); out.mkdir(parents=True)
    with zipfile.ZipFile(io.BytesIO(call(f'/characters/{cid}/zip', raw=True))) as z:
        for n in z.namelist():
            p = (out / n).resolve()
            if out.resolve() not in p.parents: sys.exit('zip dışına çıkan yol: ' + n)
        z.extractall(out)
    for f in sorted(out.rglob('*.png')): print(f.relative_to(out))

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'bakiye': print(balance())
    elif a[0] == 'gonder': send(a[1], a[2], a[3])
    elif a[0] == 'bekle': sys.exit(0 if wait(a[1], float(a[2]) if len(a) > 2 else 600) else 1)
    elif a[0] == 'zip': fetch_zip(a[1], a[2])
