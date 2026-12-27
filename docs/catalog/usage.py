"""Build the offline source journal from project records, without opening research PDFs."""
import csv
import hashlib
import json
import posixpath
import re
import subprocess
import sys
from collections import Counter
from datetime import date
from pathlib import Path

HERE = Path(__file__).resolve().parent
DOCS = HERE.parent
ROOT = DOCS.parent
T = 'coimbra-timeline/'
LITERATURE = 'docs/' + T + 'literature/books.json'
PHOTO = 'Фото и открытки'
BOOK = 'Книги, статьи и документы'
PLATE = 'Планы и графика'
SCAN = 'Страницы Лоурейру'
OTHER = 'Прочие изображения'
PICTURES = {'.png', '.jpg', '.jpeg', '.tif', '.tiff', '.webp', '.gif'}


def rows(name):
    with (HERE / name).open(encoding='utf-8-sig', newline='') as f:
        yield from csv.DictReader(f, delimiter='\t')


def read(path):
    return json.loads(path.read_text('utf-8-sig'))


def records(path, name):
    # The two local galleries keep one JSON object per line in a JS array.
    text = (DOCS / path).read_text('utf-8-sig')
    block = text.split('const ' + name + ' = [', 1)[1]
    block = re.split(r'(?m)^\s*]', block, maxsplit=1)[0].strip().rstrip(',')
    return json.loads('[' + block + ']')


def add(record, field, value):
    if value and value not in record.setdefault(field, []):
        record[field].append(value)


def inventory():
    sources, lookup, digests = {}, {}, {}

    def identify(record, key):
        if lookup.setdefault(key, record) is not record:
            raise ValueError(f'Неоднозначный код источника {key}')

    def create(key, group, title):
        record = dict(key=key, group=group, title=title)
        identify(record, key)
        sources[key] = record
        return record

    books = read(ROOT / LITERATURE)
    book_files = {b['file'] for b in books if b.get('file')}
    # A new delivery can be listed before the full (multi-GB) library has been indexed.
    deliveries = {}
    hand = {r['path']: r for r in rows('tags-hand.tsv')}
    for manifest in sorted((DOCS / T / 'library').glob('research-*/LIST.md')):
        for line in manifest.read_text('utf-8-sig').splitlines():
            if not line.startswith('| `'):
                continue
            path, title, purpose = [field.strip() for field in line.strip('|').split('|')]
            file = (manifest.parent / path.strip('`')).resolve()
            if not file.is_relative_to(manifest.parent):
                raise ValueError(f'Некорректный путь в {manifest}: {path}')
            is_folder = file.is_dir()
            for item in sorted(file.rglob('*')) if is_folder else [file]:
                if item.suffix.lower() not in PICTURES | {'.pdf', '.txt'} or item.is_dir():
                    continue
                key = item.relative_to(DOCS).as_posix()
                label = title.replace('*', '')
                if is_folder:
                    label = hand.get(key, {}).get('why') or item.name
                    if item.suffix.lower() in PICTURES and len(label) > 110:
                        label = label.split('. ', 1)[0]
                    if item.suffix.lower() == '.txt':
                        with item.open(encoding='utf-8-sig', errors='replace') as f:
                            header = f.readline(400).strip()
                        if header.startswith('TITLE:'):
                            label = header[6:].strip()
                deliveries[key] = label, '' if is_folder else purpose, manifest.relative_to(ROOT).as_posix()

    files = {r['path']: r for r in rows('files.tsv')}
    for path in deliveries:
        if path not in files:
            with (DOCS / path).open('rb') as f:
                files[path] = dict(sha256=hashlib.file_digest(f, 'sha256').hexdigest(), warning='')

    # One record per video, with individual stills indexed by path and digest.
    batch = list(rows('review-11.tsv'))
    videos = {}
    for item in batch:
        if not item['seconds']:
            continue
        url = item['source']
        rec = videos[url] = create(url, PHOTO, item['title'])
        rec['url'] = url
        add(rec, 'info', item['scope'])
        if (ROOT / item['file']).is_file():
            rec['video'] = item['file']
    frames = {r['ref'].removeprefix('docs/'): videos[r['source']] for r in rows('usage-log.tsv')
              if r['source'] in videos and r['ref'].endswith('.jpg')}
    for path, row in files.items():
        ext = Path(path).suffix.lower()
        if '/small/' in path:
            continue
        if row['warning'] and not (ext == '.pdf' and row['warning'] == 'check-pdf'):
            continue
        if ext == '.txt' and path in deliveries and path not in book_files:
            group = 'Веб-страницы и справки'
        elif ext == '.pdf' or path in book_files:
            group = BOOK
        elif ext in PICTURES and path.startswith(('architecture/', T+'library/', T+'images/', T+'refs/')):
            group = PHOTO if hand.get(path, {}).get('kind') == 'фото' else OTHER
        else:
            continue
        sha = row['sha256']
        key = sha[:16]
        if digests.setdefault(key, sha) != sha:
            raise ValueError(f'Совпадение начала SHA-256 у {path}')
        if path in frames:
            rec = frames[path]
            identify(rec, key)
        else:
            rec = sources.get(key) or create(key, group, Path(path).name)
        add(rec, 'files', path)
        identify(rec, path)
        if path in deliveries:
            rec['title'], rec['goal'], rec['manifest'] = deliveries[path]
            if group == PHOTO:
                rec['thumb'] = path
            if path in hand:
                rec['tag'] = hand[path]['why']

    for row in rows('pdf.tsv'):
        rec = lookup[row['path']]
        if not rec.get('manifest'):
            rec['title'] = row['title']
        rec.update(pages=int(row['pages']), main=row['path'])
        add(rec, 'info', ' · '.join(x for x in (row['author'], row['year']) if x))

    receipts = {r['source']: r for r in rows('photo-links.tsv') if r['sha256']}
    for key, receipt in receipts.items():
        path = receipt['path']
        if files[path]['sha256'] != receipt['sha256']:
            raise ValueError(f'Проверьте копию {path} в photo-links.tsv')
        rec = lookup[path]
        if key.startswith('https://') or key == path:
            identify(rec, key)
            rec.update(group=PHOTO, title=receipt['title'])
        rec.setdefault('url', receipt['page'])
        add(rec, 'info', receipt['credit'])
        add(rec, 'refs', 'docs/catalog/photo-links.tsv')

    def image(code, path, title, kind, url='', about=''):
        group = PHOTO if kind in ('photograph', 'postcard', 'film still') else PLATE
        if not path and code in receipts:
            path = receipts[code]['path']
        if path:
            rec = lookup[path]
        else:
            rec = create(code, group, title)
            rec['url'] = url
        if not rec.get('codes'):
            rec.update(group=group, title=title)
        identify(rec, code)
        add(rec, 'codes', code)
        add(rec, 'info', about)
        return rec

    for r in rows('images.tsv'):
        when = '–'.join(dict.fromkeys(x for x in (r['from'], r['to']) if x))
        kind = hand.get(r['path'], {}).get('kind')
        media = {'фото': 'photograph', 'открытка': 'postcard'}.get(kind, r['type'])
        image(r['id'], r['path'], r['title'], media, r['page'] or r['file_url'],
              ' · '.join(x for x in (when, r['author'], r['shows']) if x))
    for main in read(DOCS / T / 'images/catalogue.json'):
        if main.get('small') and T+'images/'+main['small'] in files:
            lookup[main['id']]['thumb'] = T+'images/'+main['small']
        for alt in main.get('also', []):
            path = T+'images/'+alt['file'] if alt.get('file') else ''
            image(alt['id'], path, alt.get('title') or main['title'], alt.get('kind', main['kind']),
                  alt.get('page'), 'Вариант вида ' + main['id'])
        # A caption is a search lead, never an observation about another copy or crop.
        for shot in [main, *main.get('also', [])]:
            for field in ('title_en', 'view_from', 'view_to'):
                add(lookup[shot['id']], 'captions', shot.get(field))

    for p in records('architecture/photos/photos.js', 'records'):
        code = f"P{p['id']:03}"
        rec = image(code, 'architecture/photos/'+p['file'], p['title'], 'photograph')
        if int(files['architecture/photos/'+p['file']]['bytes']) < 500000:
            rec['thumb'] = 'architecture/photos/'+p['file']
        if rec['key'] != p['sha'][:16]:
            raise ValueError(f'Сверьте контрольную сумму {code} в фототеке')
        add(rec, 'info', ' · '.join(filter(None, [p.get('kind'), p.get('date'), p.get('place'),
                                                  *p.get('objects', []), p.get('ref')])))
        add(rec, 'notes', [p['note'], 'docs/architecture/photos/index.html#'+code])
    for p in records('architecture/cards/tags.js', 'postcards'):
        rec = lookup['architecture/cards/'+p['file']]
        rec.update(group=PHOTO, title=p['title'])
        add(rec, 'info', ' · '.join(['Chiado '+str(p.get('catalog', '')), *p.get('shows', [])]))
        if p.get('note'):
            add(rec, 'notes', [p['note'], 'docs/architecture/cards/index.html'])
    for row in rows('loureiro.tsv'):
        rec = lookup[row['path']]
        rec.update(group=SCAN, title=f"Лоурейру · Toponímia de Coimbra · {row['volume']}, с. {row['pages']}")
        add(rec, 'info', row['keywords'][:320])
    import sevelha
    for row in sevelha.inventory():
        rec = lookup[row['path']]
        rec.update(group='Страницы Се-Вельи', title=f"Васконселуш · {sevelha.TITLE} · I · {row['label']}")
        if row['status'] != 'reject':
            rec['reader'] = sevelha.READER + '#foto=' + row['stamp']
        for caption in row['figures'].values():
            add(rec, 'info', caption)
        if row['note']:
            add(rec, 'info', row['note'])

    for b in books:
        if b.get('file'):
            rec = lookup[b['file']]
            rec['main'] = b['file']
            rec['title'] = b['t']
            if b.get('l'):
                rec['url'] = b['l']
            identify(rec, b['t'])
        else:
            rec = create(b['t'], BOOK, b['t'])
            rec['url'] = b.get('l', '')
        rec['book'] = b['s']
        add(rec, 'info', ' · '.join(filter(None, [b['a'], b['y'], *b['g']])))
        if b.get('u'):
            add(rec, 'notes', [b['u'], LITERATURE])
        if b.get('w'):
            rec['question'] = b['w']
    for item in batch:
        url = item['source']
        if item['seconds']:
            rec = videos[url]
            if not rec.get('files'):
                raise ValueError(f'Нет кадров для {url}')
        elif item['file']:
            path = item['file'].removeprefix('docs/')
            rec = lookup[path]
            if rec.get('url') != url or files[path]['sha256'] != item['sha256']:
                raise ValueError(f'Сверьте публикацию {path}')
            identify(rec, url)
        else:
            rec = create(url, PHOTO, item['title'])
            rec['url'] = url
        add(rec, 'refs', 'docs/catalog/review-11.tsv')
    for rec in sources.values():
        if 'goal' in rec:
            goal = rec.pop('goal')
            if goal and 'book' not in rec:
                rec['question'] = goal
    return sources, lookup


def log_entries(sources, lookup):
    for line, row in enumerate(rows('usage-log.tsv'), 2):
        key = row.pop('source').removeprefix('docs/')
        if key.startswith('https://') and key not in lookup:
            sources[key] = lookup[key] = dict(key=key, group=PHOTO, title=row['where'], url=key)
        # A delivery note belongs to its inventory, not to each book in the folder.
        if (key not in lookup and re.fullmatch(T + r'library/research-\d+/(?:[\w-]+/)*LIST\.md', key)
                and (DOCS / key).is_file()):
            sources[key] = lookup[key] = dict(key=key, group=BOOK, title=row['object'], files=[key])
        if key not in lookup:
            raise ValueError(f'usage-log.tsv:{line} — неизвестный источник {key}')
        rec = lookup[key]
        if None in row or None in row.values() or not row['purpose'] or not row['object'] or not (
                row['result'] or row['next']) or not row['where'] or not row['ref'] or not (ROOT / row['ref']).is_file():
            raise ValueError(f'usage-log.tsv:{line} — проверьте поля и ссылку на основание')
        if row['date']:
            date.fromisoformat(row['date'])
        check_page(rec, row['where'])
        add(rec, 'entries', {k: v for k, v in row.items() if v})


def check_page(rec, where):
    match = re.match(r'PDF (\d+)(?:[–-](\d+))?', where)
    if match and not 1 <= int(match[1]) <= int(match[2] or match[1]) <= rec.get('pages', 0):
        raise ValueError(f"Страница вне PDF — {rec['title']}, {where}")


def local(value):
    return (value.get('ru') or value.get('pt') or value.get('en')) if isinstance(value, dict) else value


def card_entries(lookup):
    sections = {'life': 'История', 'owners': 'Владельцы', 'looks': 'Облик', 'tales': 'Предания'}
    for path in sorted((ROOT / 'data/cards').glob('*.json')):
        card = read(path)
        ref = 'data/cards/'+path.name
        name = local(card['name'])
        for source in card['sources']:
            rec = lookup.get(posixpath.normpath(T + (source.get('file') or '')))
            if not rec:
                continue
            add(rec, 'refs', ref)
            for section, label in sections.items():
                for fact in card.get(section, []):
                    if source['id'] not in fact.get('src', []):
                        continue
                    text = local(fact.get('text')) or ' '.join(filter(None, [
                        local(fact.get('who')), local(fact.get('how'))]))
                    if not text:
                        continue
                    when = '–'.join(str(fact[k]) for k in ('year', 'from', 'to') if fact.get(k))
                    details = [source.get('page'), fact.get('sure'), ' + '.join(fact['src'])]
                    if source.get('read') == 'quoted':
                        details.append('вторичная ссылка')
                    add(rec, 'citations', dict(object=name, purpose=' '.join(filter(None, [label, when])),
                        where=' · '.join(str(x) for x in details if x), result=text, ref=ref))


def collect():
    sources, lookup = inventory()
    log_entries(sources, lookup)
    card_entries(lookup)
    for r in rows('alta-houses.tsv'):
        rec = lookup[r['path']]
        where = 'PDF ' + r['pdf_page']
        check_page(rec, where)
        result = ' · '.join(x for x in (r['date_text'], 'Этажи по описи — '+r['floors'] if r['floors'] else '',
                                         r['use'], r['state']) if x)
        if result:
            add(rec, 'entries', dict(object=r['address'], purpose='Дом по описи Альты', where=where,
                                      result=result, ref='docs/catalog/alta-houses.tsv'))
    # Only point to research material. Generated lists, filenames in an index, tags,
    # thumbnail sizes and full-text hits do not tell us what was learned.
    skip = {'ACQUIRED.md', 'TAGS.md', 'LOUREIRO.md', 'RESULTS.md', 'OBJECTS.md', 'HOUSES.md',
            'CATALOG.md', 'LIST.md', 'literature.md', 'objects.md', 'pedido.md', 'USAGE.md'}
    for r in rows('file-links.tsv'):
        rec = lookup.get(r['target'].removeprefix('docs/'))
        origin = r['referenced_by']
        if rec and (origin.startswith(('data/cards/', 'lib/town/', 'scripts/town/')) or
                    (origin.endswith('.md') and Path(origin).name not in skip)):
            add(rec, 'refs', origin)
    for rec in sources.values():
        results = sum(bool(x.get('result')) for x in rec.get('entries', []))
        rec['state'] = ('Есть выписки' if results else 'По карточкам' if rec.get('citations') else
                        'Есть заметки' if rec.get('notes') else 'Только ссылки' if rec.get('refs') else
                        'Запрос' if rec.get('book') == 'no' else
                        'К разбору' if rec.get('question') else 'Нет записи')
        rec['again'] = bool(rec.get('question') or any(x.get('next') for x in rec.get('entries', [])))
    return list(sources.values())


if __name__ == '__main__':
    items = collect()
    if '--status' in sys.argv:
        # A preview for /status must not rewrite the journal or trigger another build.
        print(json.dumps([dict(group=r['group'], state=r['state'], files=r.get('files', [])[:1],
                               title=r['title'] if r['state'] == 'Запрос' else '') for r in items]))
        sys.exit(0)
    payload = ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in items)
    (HERE / 'usage-data.js').write_text('window.sourceUse=[\n'+payload+'\n];\n', 'utf8')
    print(len(items), Counter(r['state'] for r in items), 'вернуться', sum(r['again'] for r in items))
    try:
        subprocess.run(['node', '--experimental-strip-types', HERE / 'status/build.mjs'],
                       cwd=ROOT, check=True)
    except (OSError, subprocess.CalledProcessError) as error:
        print('Журнал обновлён. Сохранена предыдущая версия сводки Коимбры.', error)
