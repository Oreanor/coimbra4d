"""Infer open courts and roof steps within a single existing footprint.
Run after lidar_grid.py. Preserve the outside walls of the mapped building.
"""
import json
import subprocess
import numpy as np
from scipy import ndimage as ndi
import shapely as geo
from shapely.ops import split
from lidar_extract import APP, CACHE, DATA, SOURCE, grids, WEST, NORTH, cells, read, save

PROVENANCE = SOURCE.replace('lidar_extract.py', 'lidar_volumes.py') + (
    ' Roof subdivisions and inferred openings in local metres. Elevations above sea level.')


def ring(poly):
    return np.asarray(poly.exterior.coords)[:-1].round(5).tolist()


def courts(poly, i, j, roof, ground):
    """The dark centre of a roof is insufficient. Require measured ground
    well below a continuous rim of building returns, away from outside walls."""
    if np.count_nonzero((ground > 0) & (roof == 0)) < 6:
        return []
    # A canopy over a car park or a row of panels can return both classes
    # over much of its surface. Such gaps are not enclosed courtyards.
    if np.mean(ground[roof>0]>0) > .25:
        return []
    # A low object within a deep well can interrupt the ground returns.
    # Only bridge it if the surrounding building is at least 9 m higher.
    base = np.median(ground[ground>0])
    if np.median(roof[roof>0]) > base+1150:
        roof = np.where(roof<=base+250,0,roof)
    a, b = i.min()-2, j.min()-2
    mask = np.zeros((i.max()-a+3, j.max()-b+3), dtype=bool)
    mask[i-a, j-b] = roof > 0
    # Bridge single missing samples in the rim, but never close a wide alley.
    sealed = ndi.binary_closing(mask, np.ones((3, 3)))
    holes = ndi.binary_fill_holes(sealed) & ~sealed
    labels, count = ndi.label(holes)
    results = []
    for k in range(1, count+1):
        chosen = labels[i-a, j-b] == k
        n = int(chosen.sum())
        if n < 10 or n > 1600 or n > .42*len(i):
            continue
        bottoms = ground[chosen & (ground > 0)]
        if len(bottoms) < max(6, n*.45) or np.ptp(np.percentile(bottoms, [10, 90])) > 180:
            continue
        z, x = i[chosen]+NORTH, j[chosen]+WEST
        shape = geo.union_all(geo.box(x, z, x+1, z+1))
        if shape.geom_type != 'Polygon' or len(shape.interiors):
            continue
        box = shape.minimum_rotated_rectangle
        if shape.area / box.area < .5 or box.minimum_clearance < 2.8:
            continue
        # Refine the direction using actual walls: narrow courts can look
        # axis-aligned on the metre grid. Penalise cutting into a roof.
        xy = np.column_stack((x+.5, z+.5))
        best, opening = 0, None
        for normal in axes(poly)+axes(box):
            rotation = np.array([normal, [-normal[1],normal[0]]])
            u,v = (xy@rotation.T).T
            for trim in (0, .35, .7):
                aa,bb = u.min()+trim, u.max()-trim
                cc,dd = v.min()+trim, v.max()-trim
                if min(bb-aa, dd-cc)<1.9 or max(bb-aa,dd-cc)>2.8*min(bb-aa,dd-cc):
                    continue
                candidate = geo.Polygon(np.array([[aa, cc],[aa, dd],[bb, dd],[bb, cc]])@rotation)
                overlap = shape.intersection(candidate).area
                score = overlap-3*(candidate.area-overlap)
                if score > best and overlap >= .48*n:
                    best, opening = score,candidate
        if opening is None:
            continue
        if not poly.contains(opening) or poly.boundary.distance(opening) < 1.8:
            continue
        x, z = j+WEST+.5, i+NORTH+.5
        inside = geo.contains_xy(opening, x, z)
        border = geo.contains_xy(opening.buffer(2.6), x, z) & ~inside
        if np.count_nonzero(roof[inside]) > .1*inside.sum() or border.sum() < 15:
            continue
        bottom = float(np.median(bottoms))
        high = border & (roof > bottom+300)
        if high.sum() < .62*border.sum():
            continue
        # Require a substantial wall on each of the four sides.
        edges = np.asarray(opening.exterior.coords)
        if any(np.count_nonzero(high & geo.contains_xy(geo.LineString([p,q]).buffer(2.8), x, z))
               < np.linalg.norm(q-p)*1.1 for p,q in zip(edges, edges[1:])):
            continue
        if any(opening.distance(o) < 1 for o in results):
            continue
        results.append(opening)
    return [ring(p) for p in results]


def scan(town, excluded, grid):
    for h in town['houses']:
        outline = h.get('outline')
        if not outline or h['seed'] in excluded or h.get('front'):
            continue
        poly = geo.Polygon(outline)
        if not poly.is_valid or poly.area < 68:
            continue
        i,j = cells(outline)
        if len(i) < 34:
            continue
        r = grid['roof'][i,j]
        if np.count_nonzero(r) < .55*len(r):
            continue
        holes = courts(poly, i, j, r, grid['ground'][i,j])
        yield h, poly, i, j, r, holes


def steps(points, y):
    """Midpoints of adjacent measured cells that disagree by at least 2.2 m.
    The withheld fifth of the grid never contributes to a split or a height."""
    lo = points.min(axis=0)
    x, z = (points-lo).astype(int).T
    image = np.full((z.max()+1, x.max()+1), -1, dtype=int)
    image[z,x] = np.arange(len(y))
    pairs = []
    for a,b in [(image[1:], image[:-1]), (image[:,1:], image[:,:-1])]:
        ok = (a>=0) & (b>=0) & (np.abs(y[a]-y[b])>=2.2)
        pairs.append(np.column_stack((a[ok], b[ok])))
    return np.concatenate(pairs)


def axes(poly):
    diff = np.diff(np.asarray(poly.exterior.coords),axis=0)
    length = np.linalg.norm(diff,axis=1)
    directions = []
    for k in np.argsort(-length):
        if length[k] < 3 or len(directions)>=6:
            break
        a,b = diff[k]/length[k]
        for direction in (np.array([a,b]), np.array([-b,a])):
            if all(abs(direction@other)<.995 for other in directions):
                directions.append(direction)
    return directions


def separate(poly, xy, y, front):
    if len(y)<34 or np.ptp(y)<3.2:
        return
    pairs = steps(xy,y)
    if len(pairs)<3:
        return
    middle = np.median(y)
    loss = np.minimum(abs(y-middle),12).sum()
    options = []
    for normal in axes(poly):
        u = xy@normal
        mid = u[pairs].mean(axis=1)
        # Test positions near a cluster of jumps. A diagonal roof slope
        # can have two different medians but no series of abrupt steps.
        for bucket in np.unique(np.rint(mid)):
            group = mid[abs(mid-bucket)<.85]
            if len(group)<3:
                continue
            at = np.median(group)
            left = u < at
            if min(left.sum(), (~left).sum()) < max(15, .065*len(y)):
                continue
            cross = pairs[left[pairs[:,0]]!=left[pairs[:,1]]]
            if len(cross)<3:
                continue
            diff = (y[cross[:,0]]-y[cross[:,1]])*np.where(left[cross[:,0]],1,-1)
            back = normal*at
            along = np.array([-normal[1],normal[0]])
            span = np.ptp((xy[cross].mean(axis=1)-back)@along)
            if span < 2.5:
                continue
            p,q = np.median(y[left]),np.median(y[~left])
            if abs(p-q)<3.1 or np.mean(diff*(p-q)>0)<.8:
                continue
            residual = np.abs(y-np.where(left,p,q))
            gain = loss-np.minimum(residual,12).sum()
            if gain < max(.29*loss, .32*len(y), 32):
                continue
            options.append((gain,back,along,len(cross)))
    for _, centre, direction, support in sorted(options,key=lambda o:-o[0]):
        cut = geo.LineString([centre-direction*10000,centre+direction*10000])
        if cut.distance(front)<.65:
            continue
        length = poly.intersection(cut).length
        if length<3 or support<.26*length:
            continue
        pieces = list(split(poly, cut).geoms)
        if len(pieces)!=2 or any(p.area<24 or p.minimum_clearance<.32 or
                p.buffer(-1.35).is_empty or len(p.exterior.coords)>24 for p in pieces):
            continue
        return pieces


def volumes(outline, poly, xy, y):
    front = geo.LineString(outline[:2])
    pieces = separate(poly,xy,y,front)
    if not pieces:
        return
    result = []
    # Only one more cut per side. Avoid a patchwork of tiny roof planes.
    for p in pieces:
        in_part = geo.contains_xy(p,*xy.T)
        result.extend(separate(p,xy[in_part],y[in_part],front) or [p])
    out = []
    exterior = np.asarray(outline)
    for p in result:
        val = y[geo.contains_xy(p,*xy.T)]
        if len(val)<14 or len(val)<p.area*.32:
            return
        a,m,b = np.percentile(val,[8,50,92])
        if b-a>5 or np.mean(np.abs(val-m)<2.5)<.84:
            return
        # A rooftop plant room can push the upper percentile well above
        # a flat slab. Look for an actual plateau irrespective of that tail.
        ordered = np.sort(val)
        counts = np.searchsorted(ordered, ordered+.55, side='right')-np.arange(len(val))
        flat = b-a<=.75 or counts.max() >= .55*len(val)
        fall = 0 if flat else min(1.7,(m-a)*.85+.22,(b-a)*.55)
        rise = min(2.2,b-m+.12) if fall else 0
        points = np.asarray(ring(geo.orient_polygons(p,exterior_cw=True)))
        # Retain exactly the original front (edge zero) and mark each
        # shared wall with -1. No windows or doors on a party wall.
        edges = []
        for u,v in zip(points,np.roll(points,-1,axis=0)):
            midpoint = geo.Point((u+v)/2)
            edges.append(next((k for k,q in enumerate(exterior) if
                geo.LineString([q,exterior[(k+1)%len(exterior)]]).distance(midpoint)<.0001),-1))
        if 0 in edges:
            k = edges.index(0)
            edges = edges[k:]+edges[:k]
            points = np.roll(points,-k,axis=0)
        out.append(dict(ring=points.tolist(), edges=edges, eaves=round(float(m-fall),1), ridge=round(float(m+rise),1)))
    out.sort(key=lambda o:0 not in o['edges'])
    if out[0]['ring'][:2] != outline[:2] or sum(0 in o['edges'] for o in out)!=1:
        return
    return out

if __name__ == '__main__':
    town = read(APP / 'public/today/town.json.gz')
    candidates = json.loads(subprocess.check_output(
        ['node', '--experimental-strip-types', 'sites/coimbra-timeline/review/check-courts.mjs', '--json'], cwd=APP))
    # Exclude even unresolved OSM rings. They might be skylights or terraces.
    excluded = {c['seed'] for c in candidates}
    excluded.update(h['seed'] for h in json.loads((DATA / 'courts.json').read_text(encoding='utf8'))['houses'])
    openings, parts, checks = [], [], []
    for h, poly, i, j, roof, holes in scan(town, excluded, grids()):
        if holes:
            use = roof[(roof > 0) & ((i+2*j)%5 != 0)]
            spread = np.ptp(np.percentile(use,[10,90]))
            openings.append(dict(seed=h['seed'], outline=h['outline'], rings=holes,
                                 ground='unknown', roof='flat' if spread <= 70 else 'tile'))
            continue
        if len(h['outline'])>24 or np.count_nonzero(roof)<.78*len(roof):
            continue
        hold = (i+2*j)%5==0
        fit = (~hold) & (roof>0)
        xy = np.column_stack((j+WEST+.5,i+NORTH+.5))
        heights = roof.astype(float)*.01
        wings = volumes(h['outline'], poly, xy[fit], heights[fit])
        if wings:
            parts.append(dict(seed=h['seed'], outline=h['outline'], parts=wings))
            verify = hold & (roof>0)
            checks.append([h['seed'],np.column_stack((xy[verify], heights[verify])).round(2).tolist()])
    save(CACHE/'steps-check.json.gz',checks)
    save(DATA/'roof-parts.json.gz',dict(source=PROVENANCE, openings=openings, buildings=parts))
    print(len(parts),'stepped roofs,',sum(len(o['parts']) for o in parts),'volumes',flush=True)
    print(len(openings), 'buildings with',sum(len(row['rings']) for row in openings),'openings',flush=True)
