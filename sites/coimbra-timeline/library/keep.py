# Keep a copy of a source in the project, beside its address (the owner's wish of 25.12.2026: every source is kept here).
#   python -I keep.py <address or file> [--as=folder] [--author=] [--title=] [--year=] [--licence=] [--from=address, for a file already fetched] [--pictures]
#   python -I keep.py --index      list everything kept: index.html and sources.json
# Makes <folder>/original.<ext>, <folder>/text.txt (with "#### p N" before each page of a PDF) and <folder>/source.json; says the path to put into a card.
# A page that asks "are you a robot" is not passed: it is written down as closed, for a person to fetch by hand.
import gzip, sys, os, re, json, html, hashlib, subprocess, urllib.request, urllib.parse, datetime, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); sys.stdout.reconfigure(encoding='utf8')
opt = {a[2:].split('=', 1)[0]: (a.split('=', 1) + [''])[1] for a in sys.argv[1:] if a.startswith('--')}; what = [a for a in sys.argv[1:] if not a.startswith('--')]
KINDS = {'pdf': b'%PDF', 'jpg': b'\xff\xd8', 'png': b'\x89PNG', 'zip': b'PK', 'djvu': b'AT&T', 'gif': b'GIF8'}
CLOSED = re.compile(r"making sure you.{1,8}re not a bot|just a moment\.\.\.|attention required! \| cloudflare|captcha", re.I)

def plain(s):
    s = re.sub(r'(?is)<(script|style|noscript|svg)\b.*?</\1>', ' ', s); s = re.sub(r'(?i)<(br|/p|/div|/h\d|/li|/tr|/figcaption)[^>]*>', '\n', s)
    return '\n'.join(l for l in (re.sub(r'\s+', ' ', x).strip() for x in html.unescape(re.sub(r'<[^>]+>', ' ', s)).splitlines()) if l)
def paged(pdf, out):
    raw = out + '.raw'
    try: subprocess.run(['pdftotext', '-enc', 'UTF-8', '-layout', pdf, raw], timeout=170, capture_output=True)
    except Exception as e: print('no text:', e); return 0
    if not os.path.exists(raw): return 0
    b = open(raw, 'rb').read(); os.remove(raw)
    try: s = b.decode('utf8')
    except UnicodeDecodeError: s = b.decode('latin1')
    lines = []
    for i, p in enumerate(s.split('\f'), 1): lines.append(f'#### p {i}'); lines += [re.sub(r' {3,}', '  ', l).rstrip() for l in p.splitlines() if l.strip()]
    open(out, 'w', encoding='utf8').write('\n'.join(lines)); return len(s.strip())
def slug(address):
    u = urllib.parse.urlparse(address); t = re.sub(r'^www\.', '', u.netloc) + '-' + urllib.parse.unquote(u.path + ('-' + u.query if u.query else ''))
    t = re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-'); return 'web/' + (t[:70].strip('-') + '-' + hashlib.sha1(address.encode()).hexdigest()[:6])
def fetch(address):
    parts = urllib.parse.urlsplit(address); address = urllib.parse.urlunsplit((parts.scheme, parts.netloc, urllib.parse.quote(parts.path, safe="/%:@!$&'()*+,;=~-._"), parts.query, ''))
    r = urllib.request.urlopen(urllib.request.Request(address, headers={'User-Agent': 'coimbra-research/1.0', 'Accept-Language': 'pt,en;q=0.8'}), timeout=90)
    d = r.read(200_000_000)
    # some sites answer in gzip though it was not asked for: kept so, a page cannot be read
    return gzip.decompress(d) if d[:2] == b'\x1f\x8b' else d, r.headers.get('Content-Type', ''), r.geturl()
def keep(one):
    local = os.path.exists(one); address = opt.get('from') if local else one; folder = opt.get('as') or slug(address or 'http://file/' + os.path.basename(one)); at = os.path.join(HERE, *folder.split('/')); os.makedirs(at, exist_ok=True)
    note = {'url': address, 'title': opt.get('title', ''), 'author': opt.get('author', ''), 'year': opt.get('year', ''), 'licence': opt.get('licence', ''), 'kept': datetime.date.today().isoformat()}
    old = os.path.join(at, 'source.json'); note = {**(json.load(open(old, encoding='utf8')) if os.path.exists(old) else {}), **{k: v for k, v in note.items() if v}}
    try: data, kind, final = (open(one, 'rb').read(), '', address) if local else fetch(one)
    except Exception as e: note['closed'] = f'not given: {e}'[:200]; json.dump(note, open(old, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('CLOSED', folder, note['closed']); return
    ext = next((k for k, m in KINDS.items() if data[:4].startswith(m[:4])), None) or (os.path.splitext(one)[1][1:].lower() if local else '') or 'html'
    if ext in ('htm', 'html'):
        ext = 'html'; s = data.decode((re.search(r'charset=([\w-]+)', kind + data[:3000].decode('latin1')) or [None, 'utf8'])[1], 'replace')
        if CLOSED.search((re.search(r'(?is)<title>(.*?)</title>', s) or [None, ''])[1]): note['closed'] = 'asks whether one is a robot: to be fetched by hand in a browser'; json.dump(note, open(old, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print('CLOSED', folder, note['closed']); return
        note['title'] = note.get('title') or html.unescape((re.search(r'(?is)<title>(.*?)</title>', s) or [None, ''])[1]).strip(); open(os.path.join(at, 'text.txt'), 'w', encoding='utf8').write(plain(s))
        if 'pictures' in opt:
            for i, src in enumerate(dict.fromkeys(re.findall(r'(?i)<img[^>]+?src=["\']([^"\']+)', s))):
                try:
                    b, k, _ = fetch(urllib.parse.urljoin(final, html.unescape(src)))
                    if len(b) > 15000 and k.startswith('image/'): open(os.path.join(at, f'picture-{i + 1:02d}.' + k.split('/')[1].split(';')[0].replace('jpeg', 'jpg').replace('svg+xml', 'svg')), 'wb').write(b)
                except Exception: pass
    name = os.path.basename(one) if local and os.path.dirname(os.path.abspath(one)) == os.path.abspath(at) else 'original.' + ext; path = os.path.join(at, name)
    if not (local and os.path.abspath(one) == os.path.abspath(path)): open(path, 'wb').write(data)
    if ext == 'pdf': note['letters'] = paged(path, os.path.join(at, 'text.txt'))
    note.pop('closed', None); note.update(file=name, bytes=len(data), sha1=hashlib.sha1(data).hexdigest()); json.dump(note, open(old, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    print(f'library/{folder}/{name}', f"{len(data) // 1024} KB", '' if ext != 'pdf' or note['letters'] > 500 else 'A SCAN: no text in it')

if 'index' in opt:
    rows = []
    for d, _, files in os.walk(HERE):
        rel = os.path.relpath(d, HERE).replace('\\', '/')
        if 'source.json' in files: rows.append({'folder': rel, **json.load(open(os.path.join(d, 'source.json'), encoding='utf8'))})
        elif any(f.lower().endswith(('.pdf', '.djvu')) for f in files): rows += [{'folder': rel, 'file': f, 'bytes': os.path.getsize(os.path.join(d, f)), 'title': '', 'note': 'no source.json yet'} for f in files if f.lower().endswith(('.pdf', '.djvu'))]
    rows.sort(key=lambda r: r['folder']); json.dump(rows, open(os.path.join(HERE, 'sources.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    e = lambda t: html.escape(str(t or '')); line = lambda r: f"<tr><td>{'<a href=' + chr(34) + e(r['folder'] + '/' + r['file']) + chr(34) + '>' if r.get('file') else ''}{e(r.get('title') or r['folder'])}{'</a>' if r.get('file') else ''}<td>{e(r.get('author'))} {e(r.get('year'))}<td>{(r.get('bytes') or 0) // 1024} КБ<td>{'<a href=' + chr(34) + e(r['url']) + chr(34) + '>сайт</a>' if r.get('url') else ''}<td>{'не отдаёт: ' + e(r['closed']) if r.get('closed') else e(r.get('note'))}"
    open(os.path.join(HERE, 'index.html'), 'w', encoding='utf8').write('<!doctype html><meta charset="utf-8"><title>Коимбра: источники</title><style>body{font:15px/1.45 Georgia,serif;margin:30px auto;max-width:1100px;background:#fbf7ec;color:#342f28}td{border-top:1px solid #d9ceb4;padding:5px 10px 5px 0;vertical-align:top}a{color:#426e48}</style><h1>Источники</h1><p>Всего: ' + f"{len(rows)}, не отдали копию: {sum(1 for r in rows if r.get('closed'))}, {sum(r.get('bytes') or 0 for r in rows) // 1048576} МБ." + '</p><table>' + ''.join(line(r) for r in rows) + '</table>')
    print(len(rows), 'kept;', sum(1 for r in rows if r.get('closed')), 'closed;', sum(r.get('bytes') or 0 for r in rows) // 1048576, 'MB')
for one in what: keep(one)
