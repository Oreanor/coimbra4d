"""Remove each entire source house from the library and mask known details.

Keep registration and underlying planes fixed. Count geometrically correct
detections without tuning the acceptance list on the results of this check.
"""
from collections import Counter
import numpy as np
import shapely as geo
from neighbour_roofs import prepare, detect
from roof_library import (LOCAL, CMC, inputs, CentreAtlas, describe_library,
                          choose, families, search, templates, category, WORK, save, ambiguous)


def compare(records,houses,atlas,cloud,library):
    expected=Counter()
    recovered=[]
    other=0
    for r in records:
        seed=r['seed']
        refs=[s for s in library if s['id']==seed]
        if not refs:
            continue
        others=[s for s in library if s['id']!=seed]
        ring=np.array(r['ring'])
        poly,photo,pts,_=prepare(r,cloud,atlas)
        original=houses[seed]['lidar']['compound']
        model={k:original[k] for k in ('slopes','groups')}
        mask=geo.union_all([geo.Polygon(np.asarray(c['ring'])-ring[0]).buffer(.45)
                            for c in original['caps']])
        pts=pts[~geo.contains_xy(mask,*pts[:,:2].T)]
        bank=choose(others,families(others),seed,ring.mean(0),model)
        rejected=ambiguous(others)
        detections=[]
        for wide in (True,False):
            patches=templates(bank,model,wide)
            if patches:
                detections.extend(m for m in search(photo,poly,patches,wide,model)
                                  if m['score']>=.61 and m['ref'] not in rejected)
        expected.update(map(category,refs))
        if not detections:
            continue
        used=set()
        for item in detect(r,model,poly,photo,pts,detections,others):
            cap=item['cap']
            source=next(s for s in others
                if s['id']==item['source'] and s['index']==item['index'])
            assert source['id']!=seed
            centre=np.mean(cap['ring'],0)
            distance,i=min((np.linalg.norm(centre-s['location']),i) for i,s in enumerate(refs))
            s=refs[i]
            if distance>.50 or category(s)!=category(source) or i in used or item['hits']:
                other+=1
                continue
            used.add(i)
            old=original['caps'][s['index']]
            at=np.r_[s['location']-ring[0],1.]
            diff=abs(at@(np.array(cap['plane'])-old['plane']))
            recovered.append(dict(seed=seed,index=s['index'],kind=category(s),source=source['id'],
                                  centre=round(float(distance),3),height=round(float(diff),3)))
    print('known',expected,'recovered',Counter(s['kind'] for s in recovered),'unmatched detections',other)
    for result in recovered:
        print(result)
    save(WORK/'masked.json.gz',dict(expected=expected,recovered=recovered,other=other))


if __name__=='__main__':
    records,houses,_,cloud=inputs(LOCAL/'base/today/town.json.gz')
    atlas=CentreAtlas([list(map(int,p.stem.split('_'))) for p in CMC.glob('*_*.rgb')])
    library,_=describe_library(records,houses,atlas,cloud)
    compare(records,houses,atlas,cloud,library)
