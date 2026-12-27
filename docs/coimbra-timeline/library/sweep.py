# Bring every book and page the helpers fetched into the project (they fetch into the session's temporary folder, which the system may empty).
#   python -I sweep.py <scratchpad> <folder of the helpers' transcripts>        may be run again: takes only what is new
# found/<helper>/<path as it was>, a copy only once (the same file elsewhere is named in "also"); found/found.json: file, sha1, address as far as the transcripts show it, title.
import sys, os, re, json, hashlib, shutil, subprocess, glob
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(encoding='utf8'); S, LOGS = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'found'); LIST = os.path.join(OUT, 'found.json'); os.makedirs(OUT, exist_ok=True)
known = {r['sha1']: r for r in (json.load(open(LIST, encoding='utf8')) if os.path.exists(LIST) else [])}; have = {}
for f in glob.glob(HERE + '/*/*.pdf') + glob.glob(HERE + '/web/*/original.*'): have[hashlib.sha1(open(f, 'rb').read()).hexdigest()] = os.path.relpath(f, HERE).replace('\\', '/')
todo = []
for top in ('agents', 'town-list', 'dl', 'txt'):
    for d, ds, fs in os.walk(os.path.join(S, top)):
        for f in fs:
            p = os.path.join(d, f); e = os.path.splitext(f)[1].lower()
            if e in ('.pdf', '.djvu', '.epub', '.html', '.htm', '.txt', '.xml') and f != 'handover.txt' and os.path.getsize(p) > 3000: todo.append(p)
print(len(todo), 'files'); fresh = []
for p in todo:
    b = open(p, 'rb').read(); h = hashlib.sha1(b).hexdigest(); rel = os.path.relpath(p, S).replace('\\', '/').replace('agents/', '', 1)
    if h in known:
        if rel != known[h]['was'] and rel not in known[h].setdefault('also', []): known[h]['also'].append(rel)
        continue
    e = os.path.splitext(p)[1].lower()
    if e == '.pdf' and b[:4] != b'%PDF': continue
    r = known[h] = {'sha1': h, 'was': rel, 'bytes': len(b), 'file': have.get(h) or 'found/' + rel}
    if h not in have: q = os.path.join(HERE, r['file']); os.makedirs(os.path.dirname(q), exist_ok=True); open(q, 'wb').write(b)
    fresh.append(r)
print(len(fresh), 'new,', sum(r['bytes'] for r in fresh) // 1048576, 'MB')
# addresses: a command that names the file and an address near it
names = {}
for r in known.values():
    if not r.get('url'): names.setdefault(os.path.basename(r['was']), []).append(r)
def near(text):
    for m in re.finditer(r'[\w.%~-]+\.(?:pdf|djvu|epub|html?|txt|xml)\b', text):
        rs = names.get(m.group(0))
        if not rs: continue
        us = [(min(abs(u.start() - m.end()), abs(m.start() - u.end())), u.group(0)) for u in re.finditer(r'https?://[^\s"\'<>|\\)]+', text[max(0, m.start() - 700):m.end() + 700])]
        us = [u for u in us if u]
        if us:
            window = text[max(0, m.start() - 700):m.end() + 700]; at = m.start() - max(0, m.start() - 700)
            best = min(((abs(u.start() - at), u.group(0)) for u in re.finditer(r'https?://[^\s"\'<>|\\)]+', window)))
            for r in rs:
                if best[0] < r.get('_d', 701) and '$' not in best[1]: r['_d'], r['url'] = best[0], best[1].rstrip('.,;')
for log in glob.glob(LOGS + '/**/*.jsonl', recursive=True):
    for l in open(log, encoding='utf8', errors='replace'):
        if '"tool_use"' not in l or 'http' not in l: continue
        try: c = json.loads(l)['message']['content']
        except Exception: continue
        for x in c if isinstance(c, list) else []:
            if isinstance(x, dict) and x.get('type') == 'tool_use': near(str(x['input'].get('command') or x['input'].get('content') or ''))
for r in known.values(): r.pop('_d', None)
def words(r):
    if not r['file'].endswith('.pdf') or r.get('letters') is not None: return
    q = os.path.join(HERE, r['file']); t = q[:-4] + '.pdf.txt'
    try: subprocess.run(['pdftotext', '-enc', 'UTF-8', '-layout', q, t], timeout=120, capture_output=True)
    except Exception: pass
    s = open(t, 'rb').read().decode('utf8', 'replace') if os.path.exists(t) else ''; r['letters'] = len(s.strip())
    try: i = subprocess.run(['pdfinfo', q], timeout=30, capture_output=True).stdout.decode('utf8', 'replace'); r['title'] = (re.search(r'(?m)^Title:\s*(.+)$', i) or [None, ''])[1].strip(); r['pages'] = int((re.search(r'(?m)^Pages:\s*(\d+)', i) or [None, 0])[1])
    except Exception: pass
    if s: r['begins'] = re.sub(r'\s+', ' ', s[:900]).strip()[:300]
with ThreadPoolExecutor(3) as ex: list(ex.map(words, known.values()))
json.dump(sorted(known.values(), key=lambda r: r['file']), open(LIST, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(known), 'in all;', sum(1 for r in known.values() if r.get('url')), 'with an address;', sum(1 for r in known.values() if r['file'].endswith('.pdf')), 'books, of them', sum(1 for r in known.values() if r['file'].endswith('.pdf') and not r.get('letters')), 'scans without text')
