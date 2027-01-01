"""Which of today's streets were there in 1960. Every street that the map of today gives and no plan up to 1934 was entered with the guess 1955.
Here each of them gets the year of the houses that front it, or, where it has none, of the built-up ground round it and of the streets it leaves from.
Only the year changes, always to one between 1935 and 2026, so the slices of 1934 and 2026 stay as they are.

  python -X utf8 streets_1960.py            report only, and streets-1960.json
  python -X utf8 streets_1960.py --write    data/streets.json too

Years of houses: data/outlines.json.gz (`built`, from the plans, the census of 2011 and air photos). Built-up ground of 1947 and 1982: built-up.json.
"""
import collections, gzip, json, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
STREETS = ROOT/'data/streets.json'
TEXT = STREETS.read_text(encoding='utf8')
S = json.loads(TEXT)
O = json.loads(gzip.open(ROOT/'data/outlines.json.gz').read())
B = json.loads((Path(__file__).parent/'built-up.json').read_text(encoding='utf8'))['builtUp']
GUESS = ('the year is a guess', 'not on the plans up to 1934 that we have, the year is a guess')
on = lambda s, y: (s.get('from') or -9e9) <= y < (s.get('to') or 9e9)
asked = [s for s in S if s.get('from') in (1955, 1960) and s.get('source', '').endswith(GUESS)]
ways = [s for s in S if on(s, 2026) and s['kind'] != 'square']

CELL = 40
grid = collections.defaultdict(list)
for n, s in enumerate(ways):
    for a, b in zip(s['line'], s['line'][1:]):
        k = max(1, math.ceil(math.dist(a, b)/15))
        for i in range(k+1):
            x, z = a[0]+(b[0]-a[0])*i/k, a[1]+(b[1]-a[1])*i/k
            grid[int(x//CELL), int(z//CELL)].append((n, a, b))


def gap(p, a, b):
    d = (b[0]-a[0], b[1]-a[1])
    t = max(0, min(1, ((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]**2+d[1]**2 or 1)))
    return math.hypot(p[0]-a[0]-d[0]*t, p[1]-a[1]-d[1]*t)


def nearest(p, reach):
    best = {}
    u, v = int(p[0]//CELL), int(p[1]//CELL)
    for i in range(u-1, u+2):
        for j in range(v-1, v+2):
            for n, a, b in grid.get((i, j), ()):
                d = gap(p, a, b)-ways[n].get('width', 5)/2
                if d < best.get(n, reach):
                    best[n] = d
    return best


# each house belongs to the street its wall is nearest to, and to any other within two metres more of that
along = collections.defaultdict(list)
for h in O['houses']:
    flat = h[3:]
    ring = [(flat[i]/10, flat[i+1]/10) for i in range(0, len(flat), 2)]
    near = {}
    for p, q in zip(ring, ring[1:]+ring[:1]):
        for n, d in nearest(((p[0]+q[0])/2, (p[1]+q[1])/2), 22).items():
            near[n] = min(d, near.get(n, 99))
    if near:
        least = min(near.values())
        for n, d in near.items():
            if d <= least+2:
                along[ways[n]['id']].append(h[0])

marks = B.get('rows') or B.get('grid')
step, corner = B['cell'], B['from']


def ground(x, z):
    """The letter of the built-up map at a place, or a blank."""
    i, j = int((x-corner[0])//step), int((z-corner[1])//step)
    return marks[j][i] if marks and 0 <= j < len(marks) and 0 <= i < len(marks[j]) else ' '


def length(s):
    return sum(math.dist(a, b) for a, b in zip(s['line'], s['line'][1:]))




def sides(s, step_=12):
    for a, b in zip(s['line'], s['line'][1:]):
        k = max(1, math.ceil(math.dist(a, b)/step_))
        for i in range(k):
            yield a[0]+(b[0]-a[0])*(i+.5)/k, a[1]+(b[1]-a[1])*(i+.5)/k


AGE = {'1': 1955, 'a': 1955, '2': 1970, 'b': 1970, '3': 1990, 'c': 1990, '4': 2005, 'd': 2005}


# wide through roads of the years after 1960, cut behind older houses that front other streets: their own houses do not date them
RING = ('avenida-conego-urbano-duarte', 'avenida-antonio-portugal', 'avenida-fernando-namora', 'avenida-elisio-de-moura', 'avenida-mendes-silva', 'avenida-calouste-gulbenkian', 'avenida-afonso-romao',
        'avenida-professor-gouveia-monteiro', 'avenida-bissaya-barretto', 'avenida-jose-bonifacio', 'avenida-da-quinta-da-nora', 'avenida-cidade-de-aeminium', 'circular-', 'via-antonio-moreira', 'acesso-', 'ligacao-', 'rotunda-', 'praca-joao-paulo-ii')


def first_guess(s):
    if s['id'].startswith(RING):
        return 1975, 'a wide road, a slip road or a roundabout of the years after 1960'
    years = sorted(along.get(s['id'], []))
    if years:
        early = sum(y <= 1960 for y in years)
        if early >= max(1, .12*len(years)):
            return 1955, f'{early} of its {len(years)} houses were there by 1960'
        late = [y for y in years if y > 1960]
        y = late[int(len(late)*.2)]//5*5 if len(late) > 2 else late[0]//5*5
        return max(1965, y), f'by its {len(years)} houses, the oldest of {years[0]}'
    seen = collections.Counter(AGE.get(ground(x, z), 0) for x, z in sides(s))
    known = {k: v for k, v in seen.items() if k}
    if known and sum(known.values()) >= .5*sum(seen.values()):
        y = max(known, key=lambda k: (known[k], -k))
        return y, 'no houses; the ground round it was built up by '+{1955: '1947', 1970: '1982', 1990: '1999', 2005: '2011'}[y]
    return None, 'no houses, open ground'


def ends_on(s):
    """The ways a street meets at its ends or that end on it."""
    out = [set(), set()]
    for k, p in enumerate((s['line'][0], s['line'][-1])):
        for n, d in nearest(p, 6).items():
            if ways[n]['id'] != s['id']:
                out[k].add(ways[n]['id'])
    return out


def dated():
    year, why = {}, {}
    for s in asked:
        year[s['id']], why[s['id']] = first_guess(s)
    meet = {s['id']: ends_on(s) for s in ways}
    back = collections.defaultdict(set)
    for k, (a, b) in meet.items():
        for o in a | b:
            back[o].add(k)
    by = {s['id']: s for s in ways}
    at = lambda k: year.get(k, by[k]['from']) if k in year else by[k]['from']
    for s in asked:  # open ground: a country way is old, a broad street is as old as the newer of the two it joins
        if year[s['id']] is None and (s['kind'] in ('lane', 'path', 'steps') or s.get('width', 9) < 6):
            year[s['id']], why[s['id']] = 1955, 'no houses, open ground: a country way'
    for _ in range(12):
        moved = 0
        for s in asked:
            k = s['id']
            a, b = ([at(o) for o in side if at(o) is not None] for side in meet[k])
            own = year[k]
            if own is None:
                least = [min(q) for q in (a, b) if q]
                if least:
                    year[k], why[k] = max(1955, *least), 'no houses, open ground; as the ways it joins'
                    moved += 1
            elif 'its' not in why[k] and not by[k]['id'].startswith(RING):  # nothing of its own to go by: not before every way it can be reached by
                round_ = [at(o) for o in (meet[k][0] | meet[k][1] | back[k]) if at(o) is not None]
                if round_ and min(round_) > own:
                    year[k], why[k] = min(round_), why[k]+'; not before the ways that lead to it'
                    moved += 1
        if not moved:
            break
    for s in asked:
        if year[s['id']] is None:
            year[s['id']], why[s['id']] = 1970, 'no houses, open ground, joins nothing dated'
    return year, why, meet, back


if __name__ == '__main__':
    year, why, meet, back = dated()
    by = {s['id']: s for s in ways}
    c, km = collections.Counter(), collections.Counter()
    for s in asked:
        w = why[s['id']]
        k = ('there in 1960 | ' if year[s['id']] <= 1960 else 'later | ')+('by its houses' if 'its' in w else w.split(';')[0][:34])
        c[k] += 1
        km[k] += length(s)/1000
    for k in sorted(c):
        print(f'{c[k]:4} {km[k]:6.1f} km  {k}')
    now = {s['id'] for s in ways if on(s, 1960) and year.get(s['id'], 0) <= 1960}
    group, left = [], set(now)
    while left:
        q, part = [left.pop()], set()
        while q:
            k = q.pop()
            part.add(k)
            for o in (meet[k][0] | meet[k][1] | back[k]) & left:
                left.discard(o)
                q.append(o)
        group.append(part)
    group.sort(key=len, reverse=True)
    print('1960:', len(now), 'ways in', len(group), 'groups', [len(g) for g in group[:12]])
    Path('tmp/y1960').mkdir(exist_ok=True)
    (Path(__file__).parent/'streets-1960.json').write_text(json.dumps({'note': 'Which of the streets of today stood in 1960: data-in/streets_1960.py', 'streets': {s['id']: [year[s['id']], why[s['id']]] for s in asked}}, ensure_ascii=False, indent=1), encoding='utf8')
    # ends that met a road of later years and now meet nothing: how far the next way of 1960 is
    cut = []
    for k in sorted(now & set(year)):
        for end, side in enumerate(meet[k]):
            if side and not side & now:
                p = by[k]['line'][-end]
                best = min(((gap(p, a, b)-by[o].get('width', 5)/2, o) for o in now if o != k for a, b in zip(by[o]['line'], by[o]['line'][1:])), default=None)
                cut.append([k, end, round(best[0]), best[1], [round(v) for v in p]])
    print('cut ends', len(cut), '| next way within 15 m', sum(c[2] <= 15 for c in cut), '| 60 m', sum(15 < c[2] <= 60 for c in cut), '| farther', sum(c[2] > 60 for c in cut))
    Path('tmp/y1960/cut.json').write_text(json.dumps(cut), encoding='utf8')
    Path('tmp/y1960/islands.json').write_text(json.dumps([sorted(g) for g in group[1:]], ensure_ascii=False), encoding='utf8')

    # a crossing where the map of today has a roundabout: the cut end goes on to the next way of 1960
    new, done = [], set()
    for k, end, d, o, p in cut:
        if not 0 < d <= 47 or (o, k) in done:
            continue
        s, line = by[k], by[k]['line'] if end else by[k]['line'][::-1]
        a, b = line[-2], line[-1]
        spots = []
        for u, v in zip(by[o]['line'], by[o]['line'][1:]):
            t = max(0, min(1, ((b[0]-u[0])*(v[0]-u[0])+(b[1]-u[1])*(v[1]-u[1]))/(math.dist(u, v)**2 or 1)))
            spots.append([u[0]+(v[0]-u[0])*t, u[1]+(v[1]-u[1])*t])
        q = min(spots, key=lambda q: math.dist(q, b))
        ahead = ((b[0]-a[0])*(q[0]-b[0])+(b[1]-a[1])*(q[1]-b[1]))/(math.dist(a, b)*math.dist(b, q) or 1)
        if ahead < .1:
            continue
        done.add((k, o))
        new.append({'id': f'{k}-1960'+('' if end else '-start'), 'from': 1955, 'to': 1975, 'trust': 'guess', 'source': "guess: the way went straight on before today's roundabout or junction was made; the year is a guess (data-in/streets_1960.py)",
                    'kind': s['kind'], 'width': s.get('width', 7), 'line': [[round(v, 1) for v in b], [round(v, 1) for v in q]]})
    print('crossings to add', len(new))
    if '--write' in sys.argv:
        lines, moved, seen = STREETS.read_text(encoding='utf8').split('\n'), 0, {n['id'] for n in new}
        out = []
        for l in lines:
            bare = l.strip().rstrip(',')
            if not bare.startswith('{'):
                out.append(l)
                continue
            s = json.loads(bare)
            if s['id'] in seen:
                continue
            y = year.get(s['id'])
            if y and y > 1960 and s.get('from') in (1955, 1960) and s.get('source', '').endswith(GUESS):
                was, text = s['source'], f'; the year {y} is a guess: {why[s["id"]]} (data-in/streets_1960.py)'
                for g in sorted(GUESS, key=len, reverse=True):
                    was = was.removesuffix(g).rstrip('; ')
                l = l.replace(f'"from":{s["from"]}', f'"from":{y}', 1).replace(f'"from": {s["from"]}', f'"from": {y}', 1).replace(json.dumps(s['source'], ensure_ascii=False), json.dumps(was+text, ensure_ascii=False), 1)
                assert json.loads(l.strip().rstrip(','))['from'] == y, s['id']
                moved += 1
            out.append(l)
        last = max(i for i, l in enumerate(out) if l.strip().startswith('{'))
        out[last] = out[last].rstrip().rstrip(',')+(',' if new else '')
        out[last+1:last+1] = [json.dumps(n, ensure_ascii=False, separators=(',', ':'))+(',' if i+1 < len(new) else '') for i, n in enumerate(new)]
        text = '\n'.join(out)
        check = json.loads(text)
        assert len(check) == len(S)+len(new)-sum(s['id'] in seen for s in S)
        for y in (1934, 2026):  # the slices that there are stay as they are
            assert [s['id'] for s in check if on(s, y)] == [s['id'] for s in S if on(s, y)], y
        tmp = STREETS.with_suffix('.tmp1960')
        tmp.write_text(text, encoding='utf8', newline='')
        tmp.replace(STREETS)
        print('written: years', moved, 'crossings', len(new), 'on 1960 now', sum(on(s, 1960) for s in check))
