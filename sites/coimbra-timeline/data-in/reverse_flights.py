"""Audit reverse views against the existing roof register. No scene writes."""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

import numpy as np

from centre_flights import register_shot, validate
from flight_location import CMC, NORTH, WEST, Segments, decode, grids, project, propagate, visible

HERE = Path(__file__).parent
REVIEW = HERE.parent / 'review'


def windows(path, spec, layers):
    """Track a continuous orbit in short steps. Validate each window independently."""
    first = register_shot(path, spec, layers)
    yield first
    size = first['size']
    anchor = spec['frame']
    for sign in (-1, 1):
        p = np.array(first['cameras'][first['frames'].index(anchor)])
        start = anchor
        targets = sorted((i for i in spec['windows'] if sign*(i-anchor) > 0),
                         reverse=sign < 0)
        for target in targets:
            while start != target:
                end = start + sign * min(30, abs(target-start))
                images, _, _ = decode(path, min(start, end), 2, abs(end-start)//2 + 1)
                if sign < 0:
                    images = images[::-1]
                lines = visible(p, size, layers)
                p = propagate(images, 0, [len(images)-1], p, lines)[0]
                start = end
            shot = dict(spec, frame=target)
            images, _, _ = decode(path, target-shot['ref']*shot['step'], shot['step'], shot['count'])
            lines = visible(p, size, layers)
            # Do not let a local adjustment change the seed of the next window.
            local = Segments(images[shot['ref']]).refine(p.copy(), lines[1::2])
            try:
                yield validate(images, shot['ref'], shot, local, lines)
            except ValueError as exc:
                print(target, 'excluded', exc, flush=True)


def angle(centre, camera, previous):
    """Horizontal separation at the roof. Camera yaw alone is insufficient."""
    old = np.mean(previous, axis=0)[:2] - centre
    new = camera[:2] - centre
    norm = np.linalg.norm(old)*np.linalg.norm(new)
    if norm < 1e-6:
        return 0.
    return float(np.degrees(np.arccos(np.clip(old@new/norm, -1, 1))))


def observe(point, camera, size, layers):
    uv, depth = project(point, camera, size)
    if depth <= 0 or np.any(uv < 0) or np.any(uv >= size):
        return None
    scale = np.linalg.norm(project(point+[0, 0, 1], camera, size)[0]-uv)
    # Match the centre visibility test in oblique.coverage, including vegetation.
    ray = point + np.linspace(.025, .975, 130)[:, None]*(camera[:3]-point)
    x, z = np.floor(ray[:, :2]).astype(int).T
    surface = np.maximum.reduce([layers[k][z-NORTH, x-WEST] for k in ('ground', 'roof', 'canopy')])
    blocked = np.any(surface*.01 > ray[:, 2]+.35)
    return dict(pixel=uv.round(1).tolist(), pxPerM=round(float(scale), 3),
                clear=bool(not blocked), usable=bool(not blocked and scale >= 6))


def previously_published(row):
    # Keep the original survey population stable after a reverse-view review.
    return bool(row.get('published')) and not row.get('reverseReview')


def survey(wins, rows, flights, records, layers):
    result = []
    for row in rows:
        seed = row['seed']
        if previously_published(row):
            continue
        centre = np.mean(records[seed]['ring'], axis=0)
        x, z = np.floor(centre).astype(int)
        h = layers['roof'][z-NORTH, x-WEST]*.01
        if not h:
            continue
        flight = flights[row['flight']]
        lo, hi = flight['candidates'][str(seed)][:2]
        previous = [p for i, p in zip(flight['frames'], flight['cameras']) if lo <= i <= hi]
        views = []
        for win in wins:
            for frame, pose in zip(win['frames'], win['cameras']):
                cam = np.array(pose)
                sight = observe(np.r_[centre, h+1], cam, win['size'], layers)
                if sight is None:
                    continue
                separation = angle(centre, cam, previous)
                details = []
                for i, item in enumerate(row['details']):
                    pos = np.r_[np.mean(item['ring'], axis=0), item['top']]
                    top = observe(pos, cam, win['size'], layers)
                    if top and top['usable']:
                        details.append(dict(index=i, kind=item['kind'], pixel=top['pixel']))
                views.append(dict(frame=frame, degrees=round(separation, 2),
                                  reverse=bool(sight['usable'] and separation >= 120),
                                  targets=details, **sight))
        if views:
            views.sort(key=lambda v: v['frame'])
            result.append(dict(seed=seed, street=row['street'], sameOutline=row['sameOutline'],
                               previous=row['flight'], views=views))
    return result


def audit(wins, layers):
    rows = json.loads((REVIEW/'video-roofs.json').read_bytes())
    flights = json.loads((REVIEW/'centre-flights.json').read_bytes())['flights']
    records = json.loads(gzip.decompress((CMC/'local/alignment.json.gz').read_bytes()))['records']
    hits = survey(wins, rows, flights, {r['seed']: r for r in records}, layers)
    counts = dict(total=len(rows), previouslyPublished=sum(map(previously_published, rows)),
                  inFrame=len(hits))
    for key in ('usable', 'reverse'):
        counts[key] = sum(any(v[key] for v in r['views']) for r in hits)
        counts[key+'Three'] = sum(len({v['frame'] for v in r['views'] if v[key]}) >= 3 for r in hits)
    print(counts)
    return dict(counts=counts, windows=wins, roofs=hits)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--folder', type=Path, default=CMC/'flights'/'reverse')
    parser.add_argument('--output', type=Path, default=REVIEW/'reverse-flights.json')
    args = parser.parse_args()
    specs = json.loads((HERE/'reverse-flights.json').read_bytes())
    layers = grids()
    results = {}
    for name, spec in specs.items():
        path = args.folder/(name+'.mp4')
        with path.open('rb') as stream:
            if hashlib.file_digest(stream, 'sha256').hexdigest() != spec['sha256']:
                parser.error('Different edit or resolution for '+name)
        wins = list(windows(path, spec, layers))
        results[name] = dict(url=spec['url'], sha256=spec['sha256'], **audit(wins, layers))
    args.output.write_text(json.dumps(results, ensure_ascii=False, allow_nan=False, indent=2)+'\n',
                           encoding='utf8')


if __name__ == '__main__':
    main()
