"""Resolve the paths used before the archive moved into library/.

moved-files.tsv pairs each old path with the current one. The pairs come from the
SHA-256 inventory recorded just before the move and from the image identifiers.
"""
import csv
import json
import posixpath
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).resolve().parent
MANIFEST = '../library/unknown/data/manifest.json'


@lru_cache(maxsize=None)
def moves():
    with (HERE / 'moved-files.tsv').open(encoding='utf-8-sig', newline='') as f:
        return {r['old_path']: r['new_path'] for r in csv.DictReader(f, delimiter='\t')}


def place(path):
    path = posixpath.normpath(path)
    return moves().get(path, path)


def renamed():
    """Pairs from renames.tsv, relative to sites/ like every other path in the catalogue."""
    def local(path):
        return path.removeprefix('sites/') if path.startswith('sites/') else '../' + path
    with (HERE / 'renames.tsv').open(encoding='utf-8-sig', newline='') as f:
        return {local(r['old_path']): local(r['new_path']) for r in csv.DictReader(f, delimiter='\t')}


def acquisitions():
    """The acquisition manifest with current paths. The original path stays in 'was'."""
    items = json.loads((HERE.parent / MANIFEST).read_text('utf-8-sig'))
    return [dict(x, was=x['file'], file=place(x['file'])) for x in items]
