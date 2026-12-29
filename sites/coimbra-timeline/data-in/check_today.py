"""Reconcile mapped upper floors with the current snapshot and the DGT metre grid.

Run from the repository root with Python 3. Uses the local caches of
wing-fetch-osm.py and lidar_grid.py. No network or edits to historical plots.
"""
import gzip
import json
import math
import struct
import xml.etree.ElementTree as ET
from pathlib import Path


def metres(node):
    a = math.radians(40.2091)
    m = 40075016.7 * math.cos(a) / (2 * math.pi)
    north = lambda b: math.asinh(math.tan(b))
    return [round(m * math.radians(float(node.get('lon')) + 8.4257), 1),
            round(m * (north(a) - north(math.radians(float(node.get('lat'))))), 1)]


def parts(folder):
    seen = set()
    for file in sorted(folder.glob('*.xml')):
        root = ET.parse(file).getroot()
        nodes = {p.get('id'): metres(p) for p in root.iter('node')}
        for w in root.iter('way'):
            tags = {t.get('k'): t.get('v') for t in w.iter('tag')}
            number = int(w.get('id'))
            levels = tags.get('building:levels', '')
            if number in seen or tags.get('building:part', 'no') == 'no' or not levels.isdigit() or int(levels) < 4:
                continue
            ring = [nodes.get(p.get('ref')) for p in w.iter('nd')]
            if len(ring) > 3 and None not in ring and ring[0] == ring[-1]:
                seen.add(number)
                yield number, ring[:-1], int(levels)


def inside(x, z, ring):
    odd = False
    a, b = ring[-1]
    for u, v in ring:
        if (b > z) != (v > z) and x < a + (z - b) * (u - a) / (v - b):
            odd = not odd
        a, b = u, v
    return odd


def limits(ring):
    x, z = zip(*ring)
    return math.floor(min(x)), math.floor(min(z)), math.ceil(max(x)), math.ceil(max(z))


def heights(roof, ring, exclude=()):
    a, b, c, d = limits(ring)
    if a < -2200 or c > 3000 or b < -3000 or d > len(roof)//10400 - 3000:
        return []
    values = []
    for z in range(b, d):
        for x in range(a, c):
            if not inside(x+.5, z+.5, ring) or any(inside(x+.5, z+.5, r) for r in exclude):
                continue
            h = struct.unpack_from('<H', roof, 2*((z+3000)*5200 + x+2200))[0]
            if h:
                values.append(h)
    values.sort()
    return [round(values[int(p*len(values))]/100, 1) for p in (.2, .5, .8)] if len(values) >= 30 else []


def review_links(review, houses):
    """Keep links centred on the footprint, with room for the higher roof."""
    origin = math.radians(40.2091)
    m = 40075016.7 * math.cos(origin) / (2 * math.pi)
    by_id = {h['seed']: h for h in houses}
    lines = [
        '# Здания для сверки с улицы',
        '',
        'В таблице участки с наибольшим расхождением по высоте. Указана разница '
        'между 80-м перцентилем DGT и оценкой в модели, в метрах. Высокое значение '
        'может означать соседний корпус или перепад рельефа. Сначала сверить контуры и этажность.',
        '',
        'Ссылки на сцену открывают локальную карту на порту 3100. Камера находится к югу от дома.',
        '',
        '| Разница, м | Дом в модели | Положение на карте |',
        '| ---: | --- | --- |',
    ]
    for gap, seed, _, _, top in sorted(review, reverse=True):
        h = by_id[seed]
        a,b,c,d = limits(h['outline'])
        x,z = (a+c)/2, (b+d)/2
        lat = lambda y: math.degrees(math.atan(math.sinh(math.asinh(math.tan(origin)) - y/m)))
        lon = math.degrees(x/m) - 8.4257
        distance = max(c-a, d-b, top - h['floor'], 35) + 32
        height = round(distance * .75 + (top - h['floor'])/2)
        view = (f'http://localhost:3100/?year=today&at={lon:.7f},{lat(z+distance):.7f}'
                f'&heading=0&tilt=-37&height={height}&hour=15')
        osm = f'https://www.openstreetmap.org/?mlat={lat(z):.7f}&mlon={lon:.7f}#map=19/{lat(z):.7f}/{lon:.7f}'
        lines.append(f'| {gap:.1f} | [{seed}]({view}) | [{lat(z):.5f}, {lon:.5f}]({osm}) |')
    return '\n'.join(lines) + '\n'


def main():
    root = Path('sites/coimbra-timeline')
    roof = Path('node_modules/.cache/coimbra-lidar/roof.bin').read_bytes()
    houses = json.loads(gzip.decompress(Path('public/today/town.json.gz').read_bytes()))['houses']
    lots = [(limits(h['outline']), h) for h in houses if h.get('outline')]
    found = {}
    for number, ring, levels in parts(root/'library/step5-osm-2026-12-26'):
        x, z = [sum(a)/len(a) for a in zip(*ring)]
        for (a,b,c,d), h in lots:
            if not (a <= x <= c and b <= z <= d and inside(x, z, h['outline'])):
                continue
            if 'front' in h or h.get('courts') or h.get('lidar') or h.get('built', 0) < 1945:
                continue
            # A centroid can land on an adjacent annex of a concave building.
            if any(not (a-1 <= px <= c+1 and b-1 <= pz <= d+1) for px,pz in ring):
                continue
            upper = heights(roof, ring)
            if not upper or upper[1] < h['floor'] + 10:
                continue
            item = found.setdefault(h['seed'], dict(seed=h['seed'], outline=h['outline'], parts=[]))
            item['parts'].append(dict(way=number, levels=levels, roof=upper, ring=ring))
    for row in found.values():
        row['base'] = heights(roof, row['outline'], [p['ring'] for p in row['parts']])
    # Keep only independently measured steps. A level count alone may
    # describe an underground floor, or a duplicate of the whole building.
    floor = {h['seed']: h['floor'] for _,h in lots}
    steps = [r for r in found.values() if r['base'] and r['base'][1] > floor[r['seed']] + 2.5 and
             min(p['roof'][0] for p in r['parts']) > r['base'][2] + 4]
    print(len(steps), 'stepped buildings in the OSM survey')
    for r in steps:
        print(r['seed'], r['outline'][0], r['base'], [(p['way'], p['roof']) for p in r['parts']])
    # Include the rest of the city, even where we have no detailed OSM parts.
    review = []
    for (a,b,c,d), h in lots:
        if (c-a)*(d-b)<400 or h.get('built', 0)<1945 or 'front' in h or 'courts' in h:
            continue
        high = heights(roof, h['outline'])
        if not high:
            continue
        estimate = h.get('lidar', {}).get('ridge', h['floor'] + h['floors']*3.1)
        if 'podium' in h:
            estimate = max([h['podium']] + [t['top'] for t in h.get('towers', [])])
        if high[2] - estimate >= 6:
            review.append([round(high[2]-estimate,1),h['seed'],a,b,high[2]])
    out = Path('tmp/today-review')
    out.mkdir(parents=True, exist_ok=True)
    (out/'parts.json').write_text(json.dumps(steps), encoding='utf8')
    # Review the candidate plans before moving this file into data/.
    buildings = [dict(seed=r['seed'], anchor=r['outline'][0], podium=r['base'][1],
                      towers=[dict(way=p['way'], levels=p['levels'], top=p['roof'][1], ring=p['ring'])
                              for p in r['parts']]) for r in steps]
    (out/'upper-floors.json').write_text('[\n' + ',\n'.join(
        json.dumps(r, separators=(',', ':')) for r in buildings) + '\n]\n', encoding='utf8')
    (out/'heights.tsv').write_text('gap_m\tseed\tx\tz\tp80_m\n' +
        ''.join('\t'.join(map(str,row))+'\n' for row in sorted(review, reverse=True)), encoding='utf8')
    (out/'review.md').write_text(review_links(review, houses), encoding='utf8')
    print(len(review), 'large plots to check in', out/'heights.tsv')


if __name__ == '__main__':
    main()
