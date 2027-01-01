"""Open ground that today's map gives and that came with the traffic and the new quarters after 1960: car parks, playgrounds, sports pitches, the gardens of blocks built later.
Until now all of it began in 1955, a default. Only `from` changes, to years between 1961 and 2026: the slices of 1934 and 2026 stay as they are.

  python -X utf8 greens_1960.py [--write]
"""
import collections, gzip, json, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FILE = ROOT/'data/greens.json'
text = FILE.read_text(encoding='utf8')
B = json.loads((Path(__file__).parent/'built-up.json').read_text(encoding='utf8'))['builtUp']
MARK = {'1': 1947, 'a': 1947, '2': 1970, 'b': 1970, '3': 1990, 'c': 1990, '4': 2005, 'd': 2005}


def ground(x, z):
    i, j = int((x-B['from'][0])//B['cell']), int((z-B['from'][1])//B['cell'])
    return MARK.get(B['rows'][j][i]) if 0 <= j < len(B['rows']) and 0 <= i < len(B['rows'][j]) else None


houses = collections.defaultdict(list)
for h in json.loads(gzip.open(ROOT/'data/outlines.json.gz').read())['houses']:
    f = h[3:]
    x, z = sum(f[::2])/len(f[::2])/10, sum(f[1::2])/len(f[1::2])/10
    houses[int(x//60), int(z//60)].append((x, z, h[0]))


def round_(x, z, r=60):
    return sorted(y for i in (-1, 0, 1) for j in (-1, 0, 1) for a, b, y in houses.get((int(x//60)+i, int(z//60)+j), ()) if math.hypot(a-x, b-z) < r)


def year(g):
    s, kind = g.get('source', ''), g['kind']
    ring = g.get('ring') or g.get('line') or g.get('at')
    if not ring:
        return None
    ring = ring if isinstance(ring[0], list) else [ring]
    x, z = sum(p[0] for p in ring)/len(ring), sum(p[1] for p in ring)/len(ring)
    near = round_(x, z)
    late = [y for y in near if y > 1960]
    then = max(1965, late[len(late)//4]) if late else 1975
    if s.endswith('a car park'):
        return max(1980, then)
    if 'a playground' in s:
        return max(1985, then)
    if s.endswith('a sports pitch'):
        return max(1970, then)
    if kind == 'garden' and (ground(x, z) or 0) > 1947 and near and sum(y <= 1960 for y in near) < .2*len(near):
        return then
    return None


told, out = collections.Counter(), []
for line in text.split('\n'):
    bare = line.strip().rstrip(',')
    if bare.startswith('{"id"'):
        g = json.loads(bare)
        y = year(g) if g.get('from') == 1955 and g.get('source', '').startswith("today's map") and not g.get('to') else None
        if y:
            y = min(2024, y)
            line = line.replace('"from": 1955', f'"from": {y}', 1).replace('"from":1955', f'"from":{y}', 1)
            assert json.loads(line.strip().rstrip(','))['from'] == y, g['id']
            told[g['source'].split(': ')[-1][:30] if ': ' in g['source'] else g['kind']] += 1
    out.append(line)
print(sum(told.values()), dict(told))
if '--write' in sys.argv and told:
    new = '\n'.join(out)
    rows = lambda t: (lambda d: d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, list)))(json.loads(t))
    on = lambda g, y: g.get('from', -9e9) <= y < g.get('to', 9e9)
    for y in (1500, 1873, 1934, 2026):
        assert [g['id'] for g in rows(text) if on(g, y)] == [g['id'] for g in rows(new) if on(g, y)]
    assert FILE.read_text(encoding='utf8') == text, 'changed by somebody meanwhile'
    FILE.write_text(new, encoding='utf8', newline='')
    print('written; on 1960', sum(on(g, 1960) for g in rows(text)), '->', sum(on(g, 1960) for g in rows(new)))
