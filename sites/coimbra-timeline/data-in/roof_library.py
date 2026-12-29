"""City-wide library of measured roof features and a cross-district pass.

The library contains metric descriptions and keys, never image pixels.
Recover image patches from the original, pre-transfer town and local cache.
"""
from collections import Counter
import argparse
import json
import numpy as np
from scipy.cluster.hierarchy import fcluster, linkage
import shapely as geo
from neighbour_roofs import (CMC, OUT, WORK as LOCAL, RADIUS, CentreAtlas, inputs,
    read, save, sources, templates, search, propose, axes_of, offsets, descriptor)
from cmc_roofs import DATA

WORK=CMC/'library'


def category(s):
    return 'stack' if not s['wide'] else ('gable' if s['rise'] else 'shed')


def describe(s):
    return np.array([*np.multiply(s['half'],2),s['clearance'],s['rise'],s['pitch']])


def distinct_stack(s):
    # A bright, straight parapet beside a measured stack may dominate
    # its image. Test the same patch one metre away in both directions.
    angles=np.arange(24)*np.pi/12
    shifts=np.stack([np.cos(angles),np.sin(angles)],axis=1)
    grid=s['mid']+offsets(False)
    bank=descriptor(np.stack([s['photo'].sample(grid+delta) for delta in [[0,0],*shifts]]))
    corr=bank[1:]@bank[0]
    return bool(np.max(np.minimum(corr[:12],corr[12:]))<.40)


def ambiguous(library):
    return {i for i,s in enumerate(library) if not s['wide'] and not distinct_stack(s)}


def families(library):
    # Complete linkage bounds the largest disagreement within each type.
    # Keep the direction of illumination out of the physical dimensions.
    out=[]
    for kind in ('gable','shed','stack'):
        indices=[i for i,s in enumerate(library) if category(s)==kind]
        if not indices:
            continue
        vectors=np.array([describe(library[i]) for i in indices])
        units=[.52,.88,.45,.28,.23] if kind!='stack' else [.51,.49,.59,1,.32]
        groups=(fcluster(linkage(vectors/units,method='complete',metric='chebyshev'),
                         t=1.,criterion='distance') if len(indices)>1 else np.ones(1))
        for group in np.unique(groups):
            members=[indices[j] for j in np.flatnonzero(groups==group)]
            centre=np.median(vectors[groups==group],axis=0)
            out.append(dict(kind=kind,median=centre.round(3).tolist(),members=members))
    return out


def describe_library(records,houses,atlas,cloud):
    original={r['seed']:r for r in records}
    base=read(OUT/'alignment.json.gz')['base']
    extra=[]
    for seed,h in houses.items():
        lidar=h.get('lidar',{})
        if lidar.get('neighbour'):
            raise ValueError('Use the pre-transfer town')
        if not lidar.get('compound',{}).get('caps') or seed in original:
            continue
        if not any(c.get('dormer') or c.get('chimney') for c in lidar['compound']['caps']):
            continue
        if atlas.crop(h['outline']) is not None:
            extra.append(dict(seed=seed,ring=h['outline'],shift=base))
    records_by_id={**original,**{r['seed']:r for r in extra}}
    library=sources(records+extra,houses,atlas,cloud,include_sheds=True)
    groups=families(library)
    features=[]
    for s in library:
        features.append(dict(seed=s['id'],index=s['index'],kind=category(s),
            hits=s['support'],geometry=describe(s).round(4).tolist(),
            shift=records_by_id[s['id']]['shift'],centre=s['location'].round(3).tolist()))
    print('city',len(houses),'sources',len(set(s['id'] for s in library)),
          Counter(category(s) for s in library),'types',Counter(g['kind'] for g in groups),flush=True)
    return library,dict(features=features,groups=groups,
        fields=['width','depth','clearance','rise','slope'],
        source=read(DATA/'roof-repeats.json.gz')['source']+' Measured families: roof_library.py.')


def choose(library,groups,seed,centre,model):
    # One independent example per physical family, per target pitch.
    # Limit duplicate views on large classes to keep the image bank small.
    selected=set()
    for slope in (model['slopes'] if model else [None]):
        pitch=np.linalg.norm(slope[:2]) if slope is not None else None
        axis=axes_of(slope)[1] if pitch else None
        choices=[]
        for group in groups:
            best=[]
            for i in group['members']:
                s=library[i]
                if s['id']==seed:
                    continue
                distance=np.linalg.norm(s['location']-centre)
                if distance<=RADIUS:
                    continue
                diff=abs(s['pitch']-pitch) if pitch else 0
                align=1-axis@s['axes'][1] if axis is not None else 0
                if s['wide'] and (diff>.22 or align>.18):
                    continue
                loss=diff+(align if s['wide'] else align*.05)
                loss+=.03*np.linalg.norm(describe(s)-group['median'])
                loss+=.20/s['support']
                best.append((loss,i))
            if best:
                choices.append(min(best))
        for wide in (False,True):
            subset=[(v,i) for v,i in choices if library[i]['wide']==wide]
            selected.update(i for _,i in sorted(subset)[:5])
    return [(i,library[i]) for i in sorted(selected)]


def scan(records,atlas,library,catalogue):
    old=set(map(tuple,read(LOCAL/'matches.json.gz')['library']))
    matches={}
    missing=[]
    for j,r in enumerate(records):
        if j%400==0:
            print('scanned',j,flush=True)
        ring=np.array(r['ring'])
        poly=geo.Polygon(ring-ring[0])
        centre=ring.mean(0)
        if not any((s['id'],s['index']) in old and s['id']!=r['seed'] and
                   np.linalg.norm(s['location']-centre)<=RADIUS and
                   poly.distance(geo.Point(s['location']-ring[0]))>1. for s in library):
            missing.append(r['seed'])
        model=r.get('model')
        bank=choose(library,catalogue['groups'],r['seed'],centre,model)
        photo=atlas.crop(ring)
        photo.origin+=10*np.array(r['shift'])
        found=[]
        for wide in (True,False):
            refs=templates(bank,model,wide)
            if refs:
                found.extend(search(photo,poly,refs,wide,model))
        matches[str(r['seed'])]=[m for m in found if m['score']>=.61]
    print('covered',len(matches),'without local sources',len(missing),
          'image matches',sum(bool(m) for m in matches.values()),'including',sum(bool(matches[str(i)]) for i in missing),flush=True)
    save(WORK/'matches.json.gz',dict(catalogue=catalogue,matches=matches,missing=missing))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--reuse',action='store_true')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True)
    records,houses,_,cloud=inputs(LOCAL/'base/today/town.json.gz')
    atlas=CentreAtlas([list(map(int,p.stem.split('_'))) for p in CMC.glob('*_*.rgb')])
    library,catalogue=describe_library(records,houses,atlas,cloud)
    if not args.reuse:
        scan(records,atlas,library,catalogue)
    if read(WORK/'matches.json.gz')['catalogue']!=catalogue:
        raise ValueError('Library has changed. Recompute the image matches.')
    save(DATA/'roof-library.json.gz',catalogue)
    used={row[0] for row in read(DATA/'roof-neighbours.json.gz')['roofs']}
    rejected=ambiguous(library)
    print('ambiguous image templates',len(rejected))
    propose(records,houses,atlas,cloud,work=WORK,library=library,skip=used,exclude_refs=rejected)
