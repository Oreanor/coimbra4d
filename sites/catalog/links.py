"""Index references to local research material, using paths from the project root."""
from collections import defaultdict
from pathlib import Path
import csv
import json
import os
import re

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DOCS = ROOT / 'sites'
LIBRARY = DOCS / 'coimbra-timeline/library'
NAMES = defaultdict(list)
LINKS = defaultdict(set)


def register(p):
    NAMES[p.name].append(p.relative_to(ROOT).as_posix())


def text_files():
    for folder in ('sites', 'data', 'public/cards', 'app', 'lib', 'scripts', 'src', 'tests'):
        for parent, directories, files in os.walk(ROOT / folder):
            directories[:] = [n for n in directories if n not in ('.cache', '__pycache__')]
            if Path(parent) == HERE / 'news':
                # The annual files repeat the same sheet paths. Preserve the index
                # and the actual reading notes without treating OCR as more citations.
                directories.clear()
                files = [n for n in files if n in ('index.tsv', 'verified.tsv')]
            for name in files:
                p = Path(parent) / name
                if p == HERE / 'forum-650' / 'scene.js':  # Generated from model.mjs and viewer.mjs
                    continue
                if p.parent == HERE and (name in ('data.js', 'usage-data.js', 'file-links.js', 'tags.js', 'rossa-ocr.json',
                                                'loureiro-i-data.js', 'loureiro-i-ocr.js', 'loureiro-ii-data.js', 'loureiro-ii-ocr.js') or p.suffix == '.tsv'):
                    continue
                if p.is_relative_to(LIBRARY / 'found') and name != 'found.json':
                    continue
                if p.is_relative_to(LIBRARY) and p.suffix in ('.html', '.txt') and p != LIBRARY / 'index.html':
                    continue
                if p.suffix in ('.md', '.html', '.json', '.jsonl', '.txt', '.tsv', '.mjs', '.js',
                                '.ts', '.tsx', '.py', '.ps1', '.sh'):
                    yield p


def resolve(paths, prefix, parent):
    if len(paths) == 1:
        return paths[0]
    # Copies in the owner's folder may share a name with the original in architecture/.
    ranked = []
    for path in paths:
        parts = path.split('/')[:-1]
        score = 0
        for i in range(len(parts) - 1, -1, -1):
            if not prefix.endswith('/'.join(parts[i:]) + '/'):
                break
            score += 1
        ranked.append((score, parent == (ROOT / path).parent, path))
    ranked.sort(reverse=True)
    if ranked[0][:2] != ranked[1][:2]:
        return ranked[0][2]


def collect(p):
    origin = p.relative_to(ROOT).as_posix()
    text = p.read_text('utf-8-sig', errors='replace')
    if p == LIBRARY / 'sources.json':
        for item in json.loads(text):
            if not item.get('file'):
                continue
            file = Path(os.path.normpath(LIBRARY / item['folder'] / item['file']))
            if file.is_relative_to(ROOT) and file.relative_to(ROOT).as_posix() in NAMES.get(file.name, ()):
                LINKS[file.relative_to(ROOT).as_posix(), origin].add(item['folder'])
        return
    for n, line in enumerate(text.splitlines(), 1):
        if p == HERE / 'plates.txt' and not line.startswith('#'):
            parts = line.split('|')
            if len(parts) >= 4 and parts[1]:
                line = parts[0] + '.pdf#page=' + parts[1] + ' ' + '|'.join(parts[2:])
        if '.' not in line:
            continue
        line = re.sub(r"""https?://[^\s"'<>|]+""", '', line)
        for match in FILE.finditer(line):
            candidates = NAMES.get(match[1])
            if not candidates:
                continue
            prefix = line[max(0, match.start() - 230):match.start()].replace('\\', '/')
            target = resolve(candidates, prefix, p.parent)
            if target:
                where = str(n) + ('#page=' + match[2] if match[2] else '')
                LINKS[target, origin].add(where)


def collect_loureiro():
    # These three handwritten inventories cite photos by time, page or name.
    import loureiro
    with (HERE / 'renames.tsv').open(encoding='utf-8-sig', newline='') as f:
        renamed = {row['old_path'].removeprefix('sites/'): row['new_path'].removeprefix('sites/')
                   for row in csv.DictReader(f, delimiter='\t')}
    for photo in loureiro.join(renamed):
        for origin, lines in photo['refs'].items():
            LINKS['sites/' + photo['path'], 'sites/' + origin].update(map(str, lines))
        for _, _, line, candidate in photo['entries']:
            if candidate:
                old = loureiro.OWNER + '20261225_' + candidate.rstrip('?') + '.jpg'
                LINKS['sites/' + renamed[old], 'sites/catalog/loureiro.txt'].add(str(line))


def publish_links(destination=None):
    # A local HTML page can load a script without fetching the TSV via a server.
    # Store repeated paths once and keep the same docs-relative URLs as data.js.
    paths = sorted({path for pair in LINKS for path in pair})
    ids = {path: i for i, path in enumerate(paths)}
    files = [Path(os.path.relpath(ROOT / path, DOCS)).as_posix() for path in paths]
    edges = []
    for (target, origin), positions in sorted(LINKS.items()):
        pages = sorted({int(p.split('#page=')[1]) for p in positions if '#page=' in p})
        edges.append([ids[target], ids[origin], pages])
    payload = json.dumps([files, edges], ensure_ascii=False, separators=(',', ':'))
    (destination or HERE / 'file-links.js').write_text('window.atlasLinks=' + payload + ';\n', 'utf8')


FILE = re.compile(r'(?<![\w-])([a-z0-9-]+\.(?:pdf(?:\.txt)?|txt|(?:jpg|png|gif|webp|tif)(?:\.jpg)?))\b(?:#page=(\d+))?')
if __name__ == '__main__':
    with (HERE / 'files.tsv').open(encoding='utf-8-sig') as f:
        for row in csv.DictReader(f, delimiter='\t'):
            # Saved research articles can have only a text copy. Ignore generic text sidecars.
            if row['path'].endswith('.txt') and not row['path'].endswith('.pdf.txt') and not re.search(
                    r'/(?:collections|archives|subjects)/(?:web|pdf)/', row['path']):
                continue
            if not row['warning'] and FILE.fullmatch(Path(row['path']).name):
                register(DOCS / row['path'])
    for folder in (HERE / 'cmc/evidence', ROOT / 'output/pdf/santa-clara-a-velha'):
        for p in folder.iterdir():
            if FILE.fullmatch(p.name):
                register(p)
    for p in text_files():
        collect(p)
    collect_loureiro()
    import sevelha
    for line, row in enumerate(sevelha.inventory(), 2):
        target = 'sites/' + row['path']
        LINKS[target, 'sites/catalog/sevelha-i.tsv'].add(str(line))
        if row['status'] != 'reject':
            LINKS[target, 'sites/' + sevelha.READER].add(row['stamp'])
    with (HERE / 'file-links.tsv').open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.writer(f, delimiter='\t', lineterminator='\n')
        writer.writerow(['target', 'referenced_by', 'lines_or_folder'])
        for (target, origin), positions in sorted(LINKS.items()):
            writer.writerow([target, origin, ' | '.join(sorted(positions, key=lambda x: (len(x), x)))])
    publish_links()
    print(len(LINKS), 'file pairs')
