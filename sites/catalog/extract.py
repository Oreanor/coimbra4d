"""Index PDF text per physical page. Optional rebuild dependency: pypdfium2."""
from pathlib import Path
import gzip
import json
import hashlib
import os
import concurrent.futures
import sys
import re

HERE = Path(__file__).resolve().parent
DOCS = HERE.parent
CACHE = HERE / '.cache'
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()

def extract(job):
    import pypdfium2 as pdf
    path, sha = job
    target = CACHE / (sha + '.json.gz')
    if target.exists():
        try:
            with gzip.open(target, 'rt', encoding='utf8') as f:
                json.load(f)
            return 'cached'
        except (OSError, EOFError, ValueError):
            pass
    try:
        with path.open('rb') as f:
            is_pdf = b'%PDF-' in f.read(1024)
        if not is_pdf:
            with gzip.open(target, 'wt', encoding='utf8') as f:
                json.dump({'info': {}, 'pages': [], 'errors': ['not-a-pdf']}, f)
            return 'invalid'
        doc = pdf.PdfDocument(path)
        record = {'info': doc.get_metadata_dict(), 'pages': [], 'errors': []}
        for i in range(len(doc)):
            t = ''
            try:
                page = doc[i]
                txt = page.get_textpage()
                t = txt.get_text_bounded()
                txt.close()
                page.close()
            except Exception:
                record['errors'].append(i+1)
            t = re.sub(r'(?<=\w)[\u00ad-]\s*\r?\n\s*(?=[a-zà-ÿ])', '', t)
            record['pages'].append(t.replace('\r', '').replace('\x00','').strip())
        doc.close()
        tmp = target.with_suffix(f'.{os.getpid()}.part')
        with gzip.open(tmp, 'wt', encoding='utf8', compresslevel=2) as f:
            json.dump(record, f, ensure_ascii=False)
        tmp.replace(target)
        return len(record['pages'])
    except Exception as e:
        print(path, str(e), flush=True)
        return 'failed'

def inventory():
    CACHE.mkdir(exist_ok=True)
    file = CACHE / 'hashes.json'
    old = json.loads(file.read_text('utf8')) if file.exists() else {}
    def scan(folder):
        for item in os.scandir(folder):
            if item.is_symlink() or item.path == str(HERE) or item.name.endswith(('.part', '.incomplete')):
                continue
            if item.is_dir():
                yield from scan(item.path)
            elif item.is_file() and item.path != str(DOCS / 'CATALOG.md'):
                st = item.stat()
                yield Path(item.path), [st.st_size, st.st_mtime_ns]
    def check(pair):
        p,info = pair
        key = Path(os.path.relpath(p, DOCS)).as_posix()
        return key, (old[key] if old.get(key, [])[:2] == info else info + [digest(p)])
    with concurrent.futures.ThreadPoolExecutor(6) as pool:
        roots = (DOCS, DOCS.parent / 'library')
        paths = (path for root in roots if root.is_dir() for path in scan(root))
        new = dict(sorted(pool.map(check, paths)))
    file.write_text(json.dumps(new, ensure_ascii=False), 'utf8')
    return new

if __name__ == '__main__':
    files = inventory()
    jobs = {a[2]: DOCS / k for k,a in files.items() if k.lower().endswith('.pdf')}
    print(len(files), 'files,', len(jobs), 'distinct PDFs', flush=True)
    if '--hash-only' not in sys.argv:
        with concurrent.futures.ProcessPoolExecutor(max_workers=3) as pool:
            result = []
            for n in pool.map(extract, [(p,sha) for sha,p in jobs.items()]):
                result.append(n)
                if len(result) % 40 == 0:
                    print(len(result), flush=True)
        print('New pages', sum(x for x in result if type(x)==int), 'errors', result.count('failed'), 'invalid', result.count('invalid'))
