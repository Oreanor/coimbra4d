"""What the town plan of 1960 (J. M. de Ascensão, 1:1000, coimbra-46) says against the years of today's houses: plan60-… in data/gone-houses.json.
STOOD: the plan has a house here, today's in its place is later. Nothing is said of 1934, so each begins in 1935. BARE: the plan has open ground, today's house is later than its likeliest year.
Both read by eye with the outlines laid on the sheet and, for BARE, beside the air photo of 2025: dossiers/year-1960.md. Can be run again: its own rows are replaced. After it, gone_1960.py.

  python -X utf8 houses_1960.py [--write]
"""
import gzip, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
FILE = ROOT/'data/gone-houses.json'
PLAN = 'town plan of 1960 (J. M. de Ascensão, 1:1000)'
# number in data/outlines.json.gz: (a point inside it, for the order of that file can change; storeys, a guess; the outline of the plan where it is not today's)
STOOD = {280: ([-465, -80], 3, None), 587: ([-470, 92], 3, [[-484.5, 89], [-474.2, 83.8], [-455.8, 94], [-463.8, 102.5]]), 2430: ([-469, -34.5], 3, None), 6463: ([-470, -65.7], 1, None),
         6693: ([-464.6, -66.5], 1, None), 7320: ([-393.5, -58.2], 2, None), 7425: ([-147.2, -122.8], 1, None), 7491: ([-368.1, -276.6], 1, None)}
BARE = {397: ([-76.4, 107.5], 'the garden below the museum, with beds and a round basin, and a terrace'), 908: ([-60, 97.5], 'the same garden'), 4612: ([-84.9, 89.4], 'the same garden'),
        1801: ([-143, 124], 'a slope between walls'), 2143: ([54, -251.5], 'the edge of the street by the fish market'), 1014: ([69.9, -228.8], 'a court marked out on a terrace'),
        2856: ([-89.6, -179.1], 'terraces by the way up'), 3065: ([-67.3, -178], 'terraces by the way up'), 3406: ([-77.8, -179], 'terraces by the way up'),
        # read on the third trial of the town
        2158: ([9, -125.4], 'a garden with beds and round bushes between the houses'), 4110: ([2.2, -119.8], 'the same garden and its steps'), 3498: ([-88, -116.4], 'an open court'),
        2270: ([-124.9, 254], 'a passage between walls'), 6468: ([288.3, -108.3], 'a strip of lawn')}


# houses of the slice of 1934, cut from the blocks of its plan, that the plan of 1960 still has and no house of ours covers: (name, storeys of that slice, last year, outline)
KEPT = [('baixa-365', 3, 1975, [[-361.9, -229.4], [-367.9, -232.9], [-377.8, -215.8], [-371.5, -212.2]]), ('baixa-462', 3, 1993, [[-452.1, -167.3], [-452.9, -170.7], [-472.2, -166.1], [-471.4, -162.8]]),
        ('sobre-ribas-211', 2, 1975, [[-212, -87.7], [-209.3, -91.3], [-216, -100.8], [-218.8, -97.2]]), ('sobre-ribas-215', 2, 1975, [[-218.2, -154.2], [-220.8, -151.1], [-212.6, -144], [-210.2, -146.9]]),
        ('sobre-ribas-213', 2, 1975, [[-214.7, -157.8], [-218.2, -154.2], [-210.2, -146.9], [-206.9, -150.2]]), ('militares-west-1', 2, 1962, [[154.6, 218.9], [148.7, 222.6], [154.4, 232], [161.6, 227.5]]),
        ('militares-west-2', 3, 1962, [[160.6, 212.4], [154.6, 218.9], [159.7, 225.2], [166.6, 217.8]]), ('militares-west-3', 2, 1962, [[150.8, 226.2], [145.3, 229.5], [140.9, 222.4], [146.5, 219]])]
# buildings that only the plan of 1960 shows, traced from it (2 to 6 m off)
DRAWN = [('militares-north', 3, 1962, 'the wing of the Colégio dos Militares to the north-west, cleared with it', [[183, 149], [196, 151], [195, 159], [208.5, 164.5], [214.1, 169.4], [206.7, 177.8], [203, 174.5], [180.5, 166]]),
         ('hospital-shed-1', 1, 1975, 'a hipped outbuilding of the hospital on the edge of the slope', [[223.5, -121], [239, -110], [234.5, -104], [218.5, -116]]),
         ('hospital-shed-2', 1, 1975, 'a hipped outbuilding of the hospital on the edge of the slope', [[242.5, -103.5], [256.5, -92.5], [252, -88], [239.5, -99]]),
         ('hospital-shed-3', 2, 1975, 'a hipped building of the hospital between the two colleges', [[201.5, -101.5], [216, -104.5], [219.5, -86.5], [204.5, -84.5]]),
         ('hospital-shed-4', 1, 1975, 'a hipped outbuilding of the hospital between its two long buildings', [[177.7, -90.3], [198.3, -94.7], [199.3, -87.4], [178.3, -83.0]]),
         ('hospital-end', 2, 1975, 'a small building at the southern end of the long block of the hospital', [[282.1, -40.0], [292.1, -45.7], [298.9, -36.5], [289.8, -29.8]]),
         ('militares-north-east', 2, 1962, 'the wing of the Colégio dos Militares to the north-east, cleared with it', [[207.2, 176.5], [214.3, 183.4], [242.2, 148.8], [233.8, 141.9]])]


def inside(ring, x, z):
    on = False
    for (a, b), (c, d) in zip(ring, ring[1:]+ring[:1]):
        if (b > z) != (d > z) and x < (c-a)*(z-b)/(d-b)+a:
            on = not on
    return on


houses = []
for h in json.loads(gzip.open(ROOT/'data/outlines.json.gz').read())['houses']:
    houses.append((h[0], [[h[i]/10, h[i+1]/10] for i in range(3, len(h), 2)]))


def today(no, at):
    found = [h for h in houses if abs(h[1][0][0]-at[0]) < 90 and inside(h[1], *at)]
    assert len(found) == 1, (no, at, len(found))
    return found[0]


rows = []
for no, (at, floors, ring) in STOOD.items():
    built, own = today(no, at)
    rows.append({'id': f'plan60-{no}', 'from': 1935, 'to': built, 'trust': 'restored', 'source': f'{PLAN}: built over here; today\'s house is of about {built}. The storeys are a guess, and so is every year but 1960', 'floors': floors, 'kind': 'house', 'outline': ring or own})
for name, floors, to, ring in KEPT:
    rows.append({'id': f'plan60-{name}', 'from': 1935, 'to': to, 'trust': 'restored', 'source': f'{PLAN}: still built over here; the outline and the storeys are those of our slice of 1934, cut from its plan. The last year is a guess', 'floors': floors, 'kind': 'house', 'outline': ring})
for name, floors, to, what, ring in DRAWN:
    rows.append({'id': f'plan60-{name}', 'from': 1935, 'to': to, 'trust': 'restored', 'source': f'{PLAN}: {what}. The storeys are a guess, and so is every year but 1960', 'floors': floors, 'kind': 'house', 'outline': ring})
for no, (at, what) in BARE.items():
    rows.append({'id': f'plan60-{no}-open', 'from': 1950, 'to': 1965, 'trust': 'known', 'source': f'no house: {PLAN} has {what} here. The years round 1960 are guesses', 'yard': True, 'bare': True, 'outline': today(no, at)[1]})

text = FILE.read_text(encoding='utf8')
lines = [x for x in text.rstrip().split('\n') if not x.startswith('{"id":"plan60-')]
assert lines[-1].strip() == ']' and lines[0].strip() == '[', (lines[0], lines[-1])
if not lines[-2].rstrip().endswith(','):
    lines[-2] = lines[-2].rstrip()+','
new = '\n'.join(lines[:-1]+[json.dumps(r, ensure_ascii=False, separators=(',', ':'))+',' for r in rows])[:-1]+'\n]'+text[len(text.rstrip()):]
was, now = json.loads(text), json.loads(new)
for y in (1873, 1934, 2026):
    assert [g for g in was if g['from'] <= y < g['to']] == [g for g in now if g['from'] <= y < g['to']]
print(len(was), '->', len(now), [(r['id'], r['from'], r['to']) for r in rows])
if '--write' in sys.argv:
    assert FILE.read_text(encoding='utf8') == text, 'changed by somebody meanwhile'
    FILE.write_text(new, encoding='utf8', newline='')
    print('written')
