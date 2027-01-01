"""Houses of the plan of 1934 that are gone today and that the town plan of 1960 (J. M. de Ascensão, 1:1000, coimbra-46) still draws. Until now all of them ended in 1950, a default.
Read by eye with their outlines laid on the sheet (2 to 6 m off): dossiers/year-1960.md. The last year is that of the house that stands there now, where it is later than 1960, else a guess.

  python -X utf8 gone_1960.py [--write]
"""
import gzip, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FILE = ROOT/'data/gone-houses.json'
# (a point inside each: the numbers plan34-… change when gap-houses-1934.mjs is run again, and it puts 1950 back: run this after it)
UPPER = [[161.9, 232.9], [171.2, 225.1], [180.5, 216.1], [178.2, 199.3], [184.6, 189.4], [193.8, 180.3]]  # beside the Colégio dos Militares, cleared with it for the Mathematics block
REST = [[-23.9, 263.3], [-233.1, 287.9], [-258.8, 27.1], [-440.4, 24.1], [-347.3, 55.4], [-100.9, -123.5], [253.6, -277.2], [-154.6, -182.6], [-470.6, -293.3], [-479.4, -276.0], [-472.3, -233.0], [-475.8, -251.1], [-468.5, -262.7], [-451.1, -263.2], [-449.2, -279.2], [-431.6, -288.5], [-434.2, -267.4], [-434.0, -206.6], [-441.8, -193.2], [-456.2, -199.6], [-463.5, -180.5], [-409.6, -221.3], [-412.9, -204.0], [-322.5, -241.7], [-330.7, -252.1], [-347.8, -237.6], [-360.6, -237.1], [-491.6, -214.2], [-280.6, 117.2], [-476.9, -190.2], [-485.4, -158.6], [-503.1, -259.8]]
SAID = '; still there on the town plan of 1960 (J. M. de Ascensão, 1:1000)'

houses = []
for h in json.loads(gzip.open(ROOT/'data/outlines.json.gz').read())['houses']:
    f = h[3:]
    houses.append((h[0], [(f[i]/10, f[i+1]/10) for i in range(0, len(f), 2)]))


def inside(ring, x, z):
    on = False
    for (a, b), (c, d) in zip(ring, ring[1:]+ring[:1]):
        if (b > z) != (d > z) and x < (c-a)*(z-b)/(d-b)+a:
            on = not on
    return on


def until(ring):
    """The year of what stands on most of the place now."""
    xs, zs, found = [p[0] for p in ring], [p[1] for p in ring], {}
    for i in range(12):
        for j in range(12):
            x, z = min(xs)+(max(xs)-min(xs))*(i+.5)/12, min(zs)+(max(zs)-min(zs))*(j+.5)/12
            if inside(ring, x, z):
                for y, r in houses:
                    if abs(r[0][0]-x) < 90 and inside(r, x, z):
                        found[y] = found.get(y, 0)+1
    late = {y: n for y, n in found.items() if y > 1960}
    return max(late, key=late.get) if late else 1975


text = FILE.read_text(encoding='utf8')
out, told, met = [], [], []
for line in text.split('\n'):
    bare = line.strip().rstrip(',')
    if bare.startswith('{"id"'):
        g = json.loads(bare)
        no = g['id'].removeprefix('plan34-')
        at = next((q for q in UPPER+REST if g['id'].startswith('plan34-') and inside(g['outline'], *q)), None)
        if at: met.append(at)
        if at and g['to'] == 1950:
            y = 1962 if at in UPPER else until(g['outline'])
            line = line.replace('"to":1950', f'"to":{y}', 1).replace(json.dumps(g['source'], ensure_ascii=False), json.dumps(g['source']+SAID, ensure_ascii=False), 1)
            assert json.loads(line.strip().rstrip(','))['to'] == y
            told.append((no, y))
    out.append(line)
print(len(told), told, 'places with no house now:', [q for q in UPPER+REST if q not in met])
if '--write' in sys.argv and told:
    new = '\n'.join(out)
    rows = lambda t: (lambda d: d if isinstance(d, list) else next(v for v in d.values() if isinstance(v, list)))(json.loads(t))
    for y in (1873, 1934, 2026):
        assert [g['id'] for g in rows(text) if g['from'] <= y < g['to']] == [g['id'] for g in rows(new) if g['from'] <= y < g['to']]
    assert FILE.read_text(encoding='utf8') == text, 'changed by somebody meanwhile'
    FILE.write_text(new, encoding='utf8', newline='')
    print('written')
