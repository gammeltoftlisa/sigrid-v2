# The canvas drops an artboard over 2 MiB at the next load, and wants pictures as uploaded files, never as data: in the page.
# python3 export.py out/          writes the pictures not uploaded yet to out/, named by their hash
# then upload them, add {hash: "/_blob/<id>"} to assets.json, and run again: out/Skiss.dc.html is the one to send.
import base64, hashlib, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__)); out = sys.argv[1]; os.makedirs(out, exist_ok=True)
A = json.load(open(H + '/assets.json')) if os.path.exists(H + '/assets.json') else {}
s = open(H + '/Skiss.dc.html', encoding='utf-8').read(); missing = []
def one(m):
    raw = base64.b64decode(m[2]); h = hashlib.sha256(raw).hexdigest()[:16]
    if h in A: return A[h]
    missing.append(h); open(f'{out}/{h}.{m[1]}', 'wb').write(raw); return m[0]
s = re.sub(r'data:image/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)', one, s)
if missing: sys.exit(f'{len(missing)} pictures to upload first: ' + ' '.join(missing))
n = len(s.encode()); assert n < 1.9 * 2**20, f'{n/2**20:.2f} MiB: too large, split the artboard'
open(out + '/Skiss.dc.html', 'w', encoding='utf-8').write(s); print(f'{n/2**20:.2f} MiB, {s.count("/_blob/")} pictures linked, {s.count("<figure")} tiles')
