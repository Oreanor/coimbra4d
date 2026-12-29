"""Verify stored JPEGs or export byte-exact originals from periodicals.tsv."""
import argparse
import csv
import hashlib
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent / 'coimbra-timeline/library/archives/old'
PAGE = re.compile(r'(?:conimbricense/18\d\d|instituto/vol9-1860-iiif)/p\d{4}\.jpg')


def verify(data, row, version, path):
    if (len(data) != int(row[version + '_bytes']) or
            hashlib.sha256(data).hexdigest() != row[version + '_sha256']):
        raise ValueError(f'{path} — {version} JPEG does not match the inventory')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--page', help='One path relative to archives/old, using forward slashes')
    parser.add_argument('--output', type=Path, help='Export originals to a new directory')
    args = parser.parse_args()
    with (HERE / 'periodicals.tsv').open(encoding='utf-8-sig', newline='') as stream:
        pages = {}
        for row in csv.DictReader(stream, delimiter='\t'):
            for name in row['path'].split(' | '):
                if not PAGE.fullmatch(name) or name in pages:
                    raise ValueError(f'Invalid or repeated page path {name!r}')
                pages[name] = row
    if args.page:
        if args.page not in pages:
            parser.error('Page missing from periodicals.tsv')
        pages = {args.page: pages[args.page]}
    if args.output:
        import turbojpeg  # turbojpeg 0.0.2, only needed to restore the original encoding

        args.output.mkdir(parents=True, exist_ok=False)
    for name, row in pages.items():
        data = (ROOT / name).read_bytes()
        verify(data, row, 'stored', name)
        if args.output:
            original = turbojpeg.transform(data)
            verify(original, row, 'original', name)
            target = args.output / name
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open('xb') as stream:
                stream.write(original)
    print('Verified', len(pages), 'pages')
    if args.output:
        print('Original JPEGs in', args.output.resolve())


if __name__ == '__main__':
    main()
