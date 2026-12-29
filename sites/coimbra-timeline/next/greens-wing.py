# The greens of the wing to Portela (lib/reach.ts) and of the near land round it: rows `wing-…` at the end of data/greens.json. All other rows stay as they are, letter by letter.
#   python -I greens-wing.py take <green.json>     keeps what is wanted of today's map in greens-wing-map.json: the shapes of the map's tiles (OpenFreeMap) and of the
#                                                  extracts of OpenStreetMap in library/step5-osm-2026-12-26 (© OpenStreetMap contributors, ODbL)
#   python -I greens-wing.py write                 makes the rows of it, and those of the years before by hand below
import glob, json, math, os, sys, xml.etree.ElementTree as ET
from collections import Counter
sys.stdout.reconfigure(encoding='utf8'); HERE = os.path.dirname(os.path.abspath(__file__)); APP = HERE + '/../../..'; KEPT = HERE + '/greens-wing-map.json'
src = open(APP + '/lib/reach.ts', encoding='utf8').read(); ROUND = float(src.split('export const ROUND = ')[1].split(';')[0]); a = src.index('[[', src.index('export const WING')); WING = json.loads(src[a:src.index(';', a)])
# (as in greens-make.py)
make = open(HERE + '/greens-make.py', encoding='utf8').read(); exec(make[make.index('def area(r)'):make.index('whole=lambda')])
def off(x, z):  # m past the edge of the town, 0 in it
    if math.hypot(x, z) <= ROUND or inside((x, z), WING): return 0
    d = math.hypot(x, z) - ROUND
    for (p, q), (r, s) in zip(WING, WING[1:] + WING[:1]): l = (r - p) ** 2 + (s - q) ** 2; t = max(0, min(1, ((x - p) * (r - p) + (z - q) * (s - q)) / l)); d = min(d, math.hypot(x - p - t * (r - p), z - q - t * (s - q)))
    return d
LNG0, LAT0 = -8.4257, 40.2091; C = 40075016.7 * math.cos(math.radians(LAT0)); my = lambda a: .5 - math.log(math.tan(math.pi / 4 + math.radians(a) / 2)) / (2 * math.pi)
xy = lambda lo, la: (round((lo - LNG0) / 360 * C, 1), round((my(la) - my(LAT0)) * C, 1))
# the near tiles (nearTiles in lib/coimbra.ts), a box each
TILE = C / 2 ** 14; FX, FY = (LNG0 + 180) / 360 * 2 ** 14, my(LAT0) * 2 ** 14; NEAR = []
for i in range(7800, 7816):
    for j in range(6180, 6200):
        x, z = (i - FX) * TILE, (j - FY) * TILE
        if math.hypot(max(x - 600, 0, 600 - x - TILE), max(z - 500, 0, 500 - z - TILE)) <= 3590: NEAR.append((x, z, x + TILE, z + TILE))
near = lambda x, z: any(a <= x <= c and b <= z <= d for a, b, c, d in NEAR)
WANT = {'wood', 'scrub', 'heath', 'orchard', 'park', 'garden', 'village_green', 'shrubbery', 'allotments', 'recreation_ground', 'wetland', 'cemetery', 'pitch', 'track', 'school', 'kindergarten', 'university', 'college', 'hospital', 'lake', 'pond', 'parking', 'square', 'playground'}
if sys.argv[1] == 'take':
    out = []; n = Counter(); drawn = []
    def keep(what, r, by):
        if len(r) < 4: return
        a = area(r); x, z = mid(r)
        if a < 120 or not near(x, z): return
        r = thin([tuple(p) for p in r], .8 if a < 3000 else 2.5 if a < 20000 else 4)
        if len(r) >= 3: n[by + ' ' + what] += 1; out.append([what, by, [[round(p[0], 1), round(p[1], 1)] for p in r]])
    for f in sorted(glob.glob(HERE + '/../library/step5-osm-2026-12-26/*.xml')):
        root = ET.parse(f).getroot(); N = {e.get('id'): xy(float(e.get('lon')), float(e.get('lat'))) for e in root.iter('node')}
        for w in root.iter('way'):
            if w.get('id') in drawn: continue
            t = {k.get('k'): k.get('v') for k in w.findall('tag')}; ns = [q.get('ref') for q in w.findall('nd')]
            if ns[0] != ns[-1]: continue
            what = 'parking' if t.get('amenity') == 'parking' and t.get('parking', 'surface') in ('surface', 'street_side', 'lane') else 'pitch' if t.get('leisure') == 'pitch' else 'square' if t.get('place') == 'square' else 'pond' if t.get('natural') == 'water' else None
            if what and 'building' not in t: drawn.append(w.get('id')); keep(what, [N[k] for k in ns], 'osm')
    fine = [r for w, _, r in out if w in ('pitch', 'pond')]
    for f in json.load(open(sys.argv[2], encoding='utf8')):
        if f['type'] != 3 or not f['rings']: continue
        c, s = f['props'].get('class'), f['props'].get('subclass') or ''; what = 'wood' if c == 'wood' else c if c in WANT else s if s in WANT else None
        if what and not (what in ('pitch', 'pond', 'lake') and any(inside(mid(f['rings'][0]), r) or inside(mid(r), f['rings'][0]) for r in fine)): keep(what, f['rings'][0], 'map')
    open(KEPT, 'w', encoding='utf8', newline='\n').write('[\n' + ',\n'.join(json.dumps(e, separators=(',', ':')) for e in out) + '\n]\n'); print(len(out), 'shapes', os.path.getsize(KEPT) // 1024, 'KB', dict(n)); sys.exit()

path = APP + '/data/greens.json'; text = open(path, encoding='utf8', newline='').read(); rows = json.loads(text); others = [e for e in rows if not e['id'].startswith('wing-')]
exec(make[make.index('out=[]'):make.index('def area(r)')])   # `put`, and `out`
exec(make[make.index('whole=lambda'):make.index("# ── today's woods")])   # the kinds that stand together
MAP = "today's map (OpenStreetMap, by the tiles of OpenFreeMap, 26.12.2026); the kinds are a guess"; OSM = "today's map (© OpenStreetMap contributors, 26.12.2026)"; T = 1955
n = Counter(); old = {}
for e in others:
    if e.get('ring') and e.get('to') is None: old.setdefault({'wood': 'wood', 'scrub': 'scrub', 'orchard': 'orchard', 'marsh': 'wetland'}.get(e['kind'], 'garden'), []).append((min(p[0] for p in e['ring']), min(p[1] for p in e['ring']), max(p[0] for p in e['ring']), max(p[1] for p in e['ring']), e['ring']))
def had(kind, r):  # it is there already (greens-make.py took what lies within 3450 m)
    x, z = mid(r); return any(a <= x <= c and b <= z <= d and inside((x, z), q) for a, b, c, d, q in old.get(kind, []))
def number(k): n[k] += 1; return f'wing-{k}-{n[k]}'
shapes = json.load(open(KEPT, encoding='utf8')); order = ['school', 'kindergarten', 'university', 'college', 'hospital', 'wood', 'scrub', 'heath', 'orchard', 'park', 'garden', 'village_green', 'shrubbery', 'allotments', 'recreation_ground', 'wetland', 'cemetery', 'square', 'parking', 'track', 'pitch', 'playground', 'pond', 'lake']
for what, by, r in sorted(shapes, key=lambda e: order.index(e[0])):
    a = area(r); x, z = mid(r); far = math.hypot(x, z) > 3450; there = off(x, z) < 250 and math.hypot(x, z) > 1500; ring = whole(r)
    if not far and not there: continue
    if what == 'wood':
        if a >= (900 if far else 250) and not had('wood', r): put(number('wood'), 'wood', WOOD26, T, None, 'known', MAP, ring=ring, spacing=8.6, share=.8)
    elif what in ('scrub', 'heath'):
        if a >= (1500 if far else 500) and not had('scrub', r): put(number(what), 'scrub', {'strawberryTree': 4, 'evergreenOak': 3, 'oak': 3, 'olive': 2, 'pine': 1}, T, None, 'known', MAP, ring=ring, spacing=11, share=.42 if what == 'scrub' else .18, size=.72)
    elif what == 'orchard':
        if a >= 900 and not had('orchard', r): put(number('orchard'), 'orchard', ORCHARD, T, None, 'known', MAP, ring=ring, spacing=7, turn=round((x * 7 + z * 3) % 90), share=.85)
    elif what in ('park', 'garden', 'village_green', 'shrubbery', 'allotments', 'recreation_ground'):
        if a >= (1500 if far else 250) and not had('garden', r): big = what == 'park'; put(number(what.replace('_', '-')), 'garden', PARK if big else {'cherry': 3, 'lime': 2, 'olive': 2, 'cedar': 1, 'cypress': 1, 'orange': 1, 'phillyrea': 3}, T, None, 'known', MAP, ring=ring, spacing=11 if big else 7, share=.62 if big else .3 if what == 'allotments' else .5, size=.8 if big else .7)
    elif what == 'wetland':
        if a >= 800 and not had('wetland', r): put(number('wetland'), 'marsh', {'reed': 12, 'willow': 1}, T, None, 'known', MAP, ring=ring, spacing=2.6, share=.5)
    elif what == 'cemetery':
        if a >= 900 and not had('garden', r): put(number('cemetery'), 'garden', {'cypress': 6, 'cedar': 1}, T, None, 'guess', MAP, ring=ring, spacing=9, share=.3, size=.9)
    elif what in ('school', 'kindergarten', 'university', 'college', 'hospital'):
        if there and a >= 600: put(number('school-yard' if what != 'hospital' else 'hospital-ground'), 'garden', {'lime': 3, 'plane': 3, 'olive': 2, 'cherry': 2, 'cedar': 1, 'oak': 1, 'pine': 1}, T, None, 'known', MAP, ring=ring, spacing=11, share=.22, size=.75)
    elif there and what in ('parking', 'square', 'track', 'pitch', 'playground') and a >= 250: put(number('car-park' if what == 'parking' else what), 'open', {}, T, None, 'known', (OSM if by == 'osm' else MAP.split(';')[0]) + {'parking': ': a car park', 'square': ': a square', 'track': ': a running track', 'pitch': ': a sports pitch', 'playground': ': a playground'}[what], ring=ring)
    elif there and what in ('pond', 'lake') and a >= 150: put(number('pond'), 'open', {}, T, None, 'known', (OSM if by == 'osm' else MAP.split(';')[0]) + ': a pond', ring=ring)

put('wing-left-out-1955', 'grove', {'oak': 3, 'pine': 2, 'olive': 2, 'cedar': 1}, T, None, 'guess', "guess: the State's air photographs and laser survey leave this place out, so nothing of it is shown: open ground with trees", ring=[[1872, -1096], [1946, -1168], [2036, -1222], [2074, -1230], [2132, -1171], [2100, -1105], [2096, -1024], [2058, -953], [1985, -970], [1922, -978], [1906, -1042]], spacing=13, share=.5, size=.8)

# ── before the town came: 13th century to 1934 ──
GUESS = 'guess: '
def round_(x, z, w, d, turn):  # an uneven field about a place
    t = math.radians(turn); q = [(-1, -.8), (-.2, -1), (.9, -.95), (1, .1), (.85, 1), (-.1, .92), (-.95, .8), (-1.05, 0)]
    return [[round(x + (a * w * math.cos(t) - b * d * math.sin(t)) / 2), round(z + (a * w * math.sin(t) + b * d * math.cos(t)) / 2)] for a, b in q]
put('wing-olivais-hill-1217', 'orchard', OLIVES, 1217, 1945, 'guess', GUESS + 'the olive groves that Santo António dos Olivais has its name of, on the hill about the church (1217); how far they went, and that they stood till the quarter grew, is not told', ring=[[1690, -960], [1720, -1120], [1900, -1160], [2050, -1085], [2085, -930], [1965, -850], [1780, -865]], spacing=9, turn=17, share=.72)
put('wing-olivais-close-1540', 'orchard', CLOSE, 1540, 1851, 'guess', GUESS + "the friars' close behind the church, from the building of the Capuchin convent of Santo António (1540) till it was burnt down (1851): oranges, olives and a few cypresses", ring=[[1868, -1012], [1862, -1072], [1935, -1080], [1990, -1040], [1985, -955], [1905, -940], [1868, -958]], spacing=7, turn=17, share=.85)
put('wing-olivais-square-1217', 'open', {}, 1217, None, 'guess', GUESS + 'the ground before the church of Santo António dos Olivais is kept open for the feasts; today it is a square', ring=[[1752, -1004], [1809, -1001], [1807, -961], [1756, -952]])
for name, x, z, w, d, turn, since in (('sao-jeronimo', 1560, -330, 190, 120, 20, 1550), ('sete-fontes', 1310, -1430, 150, 100, 60, 1700), ('voimaraes', 1086, -960, 130, 95, 10, 1700), ('dos-olivais', 2110, -1000, 140, 90, 70, 1600), ('da-maia', 2090, -430, 170, 95, 80, 1600), ('do-cedro', 2340, -230, 120, 90, 30, 1700), ('nova', 1250, 300, 120, 95, 55, 1700), ('da-lomba', 2330, 760, 150, 90, 15, 1700), ('das-flores', 1180, 1560, 210, 120, 25, 1600), ('dom-joao', 720, 1120, 150, 110, 65, 1600), ('da-fonte', 2400, 1600, 160, 100, 50, 1700), ('da-romeira', 2690, 1500, 140, 90, 35, 1700), ('da-malavada', 1020, 2090, 150, 100, 0, 1650), ('de-marrocos', 1700, 2060, 150, 100, 75, 1700), ('da-portela', 1930, 2480, 260, 130, 160, 1600)):
    q = 'Quinta ' + {'sao-jeronimo': 'de São Jerónimo', 'sete-fontes': 'das Sete Fontes', 'voimaraes': 'de Voimarães', 'dos-olivais': 'dos Olivais', 'dom-joao': 'de Dom João'}.get(name, ' '.join(k if k in ('da', 'das', 'de', 'do', 'dos') else k.capitalize() for k in name.split('-')))
    why = f'{GUESS}{q}, whose name the place still has (© OpenStreetMap contributors); what grew there, how much of it and since when is not told'
    t = math.radians(turn); put(f'wing-quinta-{name}-orchard', 'orchard', {'orange': 5, 'olive': 2, 'cherry': 3}, since, 1945, 'guess', why + ': fruit trees by the house', ring=round_(x, z, w, d, turn), spacing=6.6, turn=turn % 90, share=.86)
    put(f'wing-quinta-{name}-olives', 'orchard', OLIVES, since, 1945, 'guess', why + ': its olives on the slope beside them', ring=round_(x - math.sin(t) * (d * 1.12), z + math.cos(t) * (d * 1.12), w * 1.15, d * 1.1, turn + 4), spacing=8.5, turn=(turn + 4) % 90, share=.8)
ids = [e['id'] for e in out]; assert len(ids) == len(set(ids)) and not set(ids) & {e['id'] for e in others}
if sys.argv[1] == 'write':
    lines = text.rstrip().split('\n'); kept = [l.rstrip().rstrip(',') for l in lines[1:-1]]; assert lines[0].strip() == '[' and lines[-1].strip() == ']' and len(kept) == len(rows)
    kept = [l for l, e in zip(kept, rows) if not e['id'].startswith('wing-')]; new = [json.dumps(e, ensure_ascii=False, separators=(', ', ': ')) for e in out]; whole_ = '[\n' + ',\n'.join(kept + new) + '\n]\n'; json.loads(whole_); open(path, 'w', encoding='utf8', newline='').write(whole_)
print(len(others), 'rows stay,', len(out), 'of the wing:', dict(n), 'by hand', len(out) - sum(n.values()), '; the file', os.path.getsize(path) // 1024, 'KB')
