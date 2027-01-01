"""Connect the transcribed indexes, page sequences and photos by original capture time."""
from collections import defaultdict
from pathlib import Path
import csv
import json
import re

HERE = Path(__file__).resolve().parent
ROOT = 'architecture/toponimia/'
INDEX = ROOT + 'indice.txt'
NOTES = ROOT + 'paginas.txt'
OWNER = 'coimbra-timeline/library/owner-2026-12-25/loureiro-toponimia/'
VOLUMES = ('I', 'II')
SECTIONS = {'titulo': 'Folha de rosto', 'explicacao': 'Explicação necessária',
            'introducao': 'Introdução', 'transicao': 'Introdução · Texto',
            'terceira': 'Terceira parte', 'indices': 'Índice das denominações · Índice de estampas',
            'texto': 'Texto', 'indice': 'Índice das denominações', 'gravuras': 'Índice das gravuras'}

# First transcribed entry on each photographed page, checked against the scans.
# The pages printed next to an entry refer to the article, not the index.
FIRST = {
    417: 'Abílio Roque (Rua)', 418: 'Albuquerque (Rua do)',
    419: 'António José de Almeida (Rua)', 420: 'Azinhaga de Pedro Canha',
    421: 'Camilo Castelo Branco (Rua)', 422: 'Copeira', 423: 'Fanado (Beco do)',
    424: 'Gata (Beco da)', 427: 'Hodart (Rua)', 428: 'José Alberto dos Reis (Rua)',
    429: 'Mendonça (Pátio do)', 430: 'Penedo da Meditação',
    431: 'Santiago (Rua de)', 432: 'Visconde da Luz (Rua)',
}


def lines(file):
    return enumerate(file.read_text('utf-8-sig').splitlines(), 1)


def figure_page(vol, location, title):
    # II, p. 433 actually prints 66–59. The photo of the plate shows p. 68 beside it.
    if vol == 'II' and title == 'Rua Larga' and location.startswith('66–59'):
        return '68'
    return location.split('–')[0]


def volume_photos(photos, renamed, volume):
    """A plate belongs to the photo of the preceding page. Keep both photos of its opening."""
    number = len(volume)
    sequence = f'catalog/loureiro-t{number}.tsv'
    reader = f'catalog/loureiro-{volume.lower()}.html'
    names = defaultdict(list)
    figures = defaultdict(list)
    for photo in photos.values():
        if photo['vol'] != volume:
            continue
        for title, loc, line, _ in photo['entries']:
            if photo['kind'] == 'indice':
                for page in loc.split(','):
                    names[page.strip()].append((title, line))
            if photo['kind'] == 'gravuras':
                figures[figure_page(volume, loc, title)].append((title, line))

    seen = set()
    with (HERE.parent / sequence).open(encoding='utf-8-sig', newline='') as f:
        for line, row in enumerate(csv.DictReader(f, delimiter='\t'), 2):
            stamp = Path(row['source']).stem[-6:]
            section = row['section']
            keys = [x for x in (row['left'], row['right']) if x]
            if not keys:
                keys = ['rosto', 'titulo'] if section == 'titulo' else [section]
            if seen.intersection(keys) or int(row['turn']) not in (-90, 0, 90, 180):
                raise ValueError(f'Check page sequence at {sequence}:{line}')
            seen.update(keys)
            label = SECTIONS[section]
            pages = (' · ' if section == 'transicao' else '–').join(keys) if row['left'] or row['right'] else label
            subjects = [item for k in keys for item in names[k]]
            plates = [item for k in keys for item in figures[k]]
            if stamp in photos:
                photo = photos[stamp]
                if photo['vol'] != volume or photo['pages'] != pages or Path(photo['old']).name != row['source'] or 'spread' in photo:
                    raise ValueError(f'Check previous series at {sequence}:{line}')
            else:
                old = ROOT + f't{number}/' + row['source']
                path = renamed[old]
                if not path.endswith('-' + row['source'].replace('_', '-')):
                    raise ValueError(f'Check photo identity at {sequence}:{line}')
                topics = list(dict.fromkeys(t for t, _ in subjects + plates))
                if section == 'introducao':
                    topics.insert(0, label)
                title = ' · '.join(topics) or (label if section != 'texto' else 'Toponímia de Coimbra · ' + pages)
                photo = photos[stamp] = dict(path=path, old=old, stamp=stamp, vol=volume, pages=pages,
                    kind=f'tomo{number}', entries=[(title, pages, line, '')], notes=row['note'], refs=defaultdict(list))
            photo['spread'] = dict(order=line-2, pages=keys, label=pages, section=section,
                title=label, note=row['note'], turn=int(row['turn']), stamp=stamp, path=photo['path'],
                names=[t for t, _ in subjects], figures=[t for t, _ in plates])
            photo['refs'][sequence].append(line)
            photo['refs'][reader].append(pages)
            if volume == 'II' and pages in ('380','394–395'):
                other = next(p for p in photos.values() if p['vol']==volume and p['pages']==pages and p['kind']=='artigo')
                photo['spread']['extra'] = other['path']
                other['refs'][reader].append(pages)
            for source, entries in [(INDEX, subjects), ('catalog/loureiro.txt', plates)]:
                for _, n in entries:
                    photo['refs'][source].append(n)
            if row.get('previous'):
                other = Path(row['previous']).stem[-6:]
                origin = ROOT + f't{number}/' + row['previous']
                if other in photos or not renamed[origin].endswith('-' + row['previous'].replace('_', '-')):
                    raise ValueError(f'Check alternative capture at {sequence}:{line}')
                photo['spread']['previous'] = dict(path=renamed[origin], stamp=other)
                photos[other] = dict(path=renamed[origin], old=origin, stamp=other, vol=volume, pages=pages,
                    kind='alternate', entries=photo['entries'], notes='Первый снимок со смазом. Есть пересъёмка.',
                    refs={sequence:[line], reader:[pages]})


def reader_data(photos, volume):
    spreads = sorted((p['spread'] for p in photos if 'spread' in p and p['vol']==volume), key=lambda r: r['order'])
    names = [[t, loc.split(', ')] for p in photos if p['vol'] == volume and p['kind'] == 'indice'
             for t, loc, _, _ in p['entries']]
    return dict(volume=volume, spreads=spreads, names=names)


def ocr(volume):
    # One copy of the OCR for file:// browsers and SQLite. Keys are printed pages.
    raw = (HERE / f'loureiro-{volume.lower()}-ocr.js').read_text('utf8').strip()
    return json.loads(raw.removeprefix('window.loureiroOCR=').removesuffix(';'))


def join(renamed):
    photos = {}
    indexes = {}
    for old, path in renamed.items():
        if not old.startswith(ROOT + '20261226_'):
            continue
        stamp = Path(old).stem[-6:]
        match = re.search(r'-vol([12])-p(\d+(?:-\d+)?)-(?:([a-z0-9-]+)-)?20261226-(\d{6})\.jpg$', path)
        if not match or match[4] != stamp or stamp in photos:
            raise ValueError(f'Check Loureiro photo identity: {old} -> {path}')
        vol = 'I' * int(match[1])
        pages = match[2].replace('-', '–')
        kind = match[3] if match[3] in ('indice', 'gravuras') else 'artigo'
        photos[stamp] = dict(path=path, old=old, stamp=stamp, vol=vol, pages=pages,
                             kind=kind, entries=[], notes='', refs=defaultdict(list))
        if kind != 'artigo':
            if int(pages) in indexes:
                raise ValueError(f'Duplicate Loureiro index page {pages}')
            indexes[int(pages)] = photos[stamp]

    volume = ''
    page = None
    starts = {title: n for n, title in FIRST.items()}
    for line, text in lines(HERE.parent / INDEX):
        if text.startswith('@'):
            volume = text[1:].split(',')[0]
        if not volume or text.startswith(('#', '@')) or '|' not in text:
            continue
        title, location = text.split('|', 1)
        if title in starts:
            page = indexes[starts[title]]
        if not page or page['vol'] != volume:
            raise ValueError(f'Check index boundary at {INDEX}:{line}')
        page['entries'].append((title, location, line, ''))
        page['refs'][INDEX].append(line)

    for line, text in lines(HERE.parent / NOTES):
        if not text.strip() or text.startswith('#'):
            continue
        key, location, notes = (part.strip() for part in text.split('|', 2))
        photo = photos[key[-6:]]
        if (key != '20261226_' + photo['stamp'] or photo['notes'] or
                location.replace('-', '–') != photo['vol'] + ' ' + photo['pages']):
            raise ValueError(f'Check page and time at {NOTES}:{line}')
        photo['notes'] = notes
        photo['refs'][NOTES].append(line)

    for line, text in lines(HERE / 'loureiro.txt'):
        if not text.strip() or text.startswith('#'):
            continue
        vol, key, location, title, *candidate = text.split('|')
        photo = photos[key] if len(key) == 6 else indexes[int(key)]
        if photo['vol'] != vol or (len(key) == 6 and photo['pages'] != location):
            raise ValueError(f'Check volume and pages at loureiro.txt:{line}')
        photo['entries'].append((title, location, line, candidate[0] if candidate else ''))
        photo['refs']['catalog/loureiro.txt'].append(line)

    for vol in VOLUMES:
        volume_photos(photos, renamed, vol)
    library = HERE.parent.parent / 'library'
    actual = {'../library/' + p.relative_to(library).as_posix() for p in library.glob('*/*/toponimia/**/*.jpg')}
    mapped = {p['path'] for p in photos.values()}
    if actual != mapped:
        raise ValueError(f'Check photo inventory and renames.tsv: {actual ^ mapped}')
    for photo in photos.values():
        if not photo['entries'] or (photo['kind'] == 'artigo' and
                                    (len(photo['entries']) != 1 or not photo['notes'])):
            raise ValueError(f"Missing or duplicate tags for {photo['old']}")
    return list(photos.values())
