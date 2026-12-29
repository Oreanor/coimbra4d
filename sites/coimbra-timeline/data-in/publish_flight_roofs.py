"""Publish the subset checked against the three oblique and vertical views."""
import json
from collections import Counter

import numpy as np
import shapely as geo

from lidar_extract import read
from video_tracks import OUT, REVIEW

ROOT=REVIEW.parents[2]
# Seed, approximate centre from review, interpretation, footprint scale.
# The long flat cover is not a glazed dormer. No individual flues are inferred.
REVIEWED = {
    831192586: (-272.1,-33.1,'dormer',.83),
    1341197614: (-402.35,-264.32,'stack',.77),
    1498537208: (-342.81,-262.97,'addition',.83),
    553184367: (-231.95,-338.06,'stack',.88),
    1682401440: (-373.65,-257.15,'stack',.87),
    1625375914: (-321.86,62.89,'dormer',.76),
}
ROW = 1003104456


def volume(kind,front,n,half,depth,top):
    return dict(kind=kind,front=front.round(3).tolist(),inward=n.round(6).tolist(),
                half=round(float(half),3),depth=round(float(depth),3),top=round(float(top),2))


def reviewed(row,ring):
    if row['seed']==ROW:
        profile, = (p for p in row['profiles'] if p['kind']=='row' and p['edge']==4)
        peaks = profile['peaks']
        if (profile['shift'] is None or Counter(p['kind'] for p in peaks)!={'dormer':4,'stack':1}
                or any(p['laser']<2 or p['video']<3 or abs(p['top']-p['videoTop'])>.35 for p in peaks)):
            raise ValueError('Recheck the gable row')
        t=ring[0]-ring[4]
        t/=np.linalg.norm(t)
        n=np.array([t[1],-t[0]])
        out=[]
        for p in peaks:
            stack=p['kind']=='stack'
            inset=.82 if stack else np.median([q['inset'] for q in peaks if q['kind']=='dormer'])-.20
            front=ring[4]+p['along']*t+n*inset
            out.append(volume(p['kind'],front,n,min(p['half'],.32 if stack else .68),
                              .72 if stack else 1.65,p['top']))
        return dict(volumes=out,eaves=profile['eaves'],pitch=profile['pitch'])
    x,z,kind,scale=REVIEWED[row['seed']]
    item, = (d for d in row['details'] if np.linalg.norm(np.mean(d['ring'],0)-[x,z])<.42)
    if not item['video'] or not item['laser'] or abs(item['top']-item['videoTop'])>.52:
        raise ValueError('Missing video/laser agreement')
    item['review']=kind
    a,b,c,d=np.array(item['ring'])
    length=np.linalg.norm(b-a)
    n=(b-a)/length
    half=np.linalg.norm(a-d)*.5*scale
    front=(a+d)*.5+n*length*(1-scale)*.5
    # The laser median is on the flanks, not the apex of a pitched dormer.
    top=item['top']+(.4*item['spread'] if kind=='dormer' else 0)
    if row['seed']==1625375914:
        # See reverse-flights.md. The second view resolves the gable. The
        # position and section come from the CMC footprint and class 6 returns.
        reverse=json.loads((REVIEW/'reverse-flights.json').read_bytes())['374T7U6']
        hit, = (r for r in reverse['roofs'] if r['seed']==row['seed'])
        frames={v['frame'] for v in hit['views'] if v['reverse'] and v['targets']}
        if (not hit['sameOutline'] or not {135,195,255} <= frames or
                item['laser']<8 or item['video']<3 or abs(top-39)>.2):
            raise ValueError('Recheck the Praça do Comércio dormer')
        row['reverseReview']='374T7U6'
        inward=ring[1]-ring[0]
        inward=np.array([inward[1],-inward[0]])/np.linalg.norm(inward)
        front=(ring[0]+ring[1])*.5+inward*1.65
        # The short edge a-b runs across this gable, unlike the long caps.
        return dict(volumes=[volume(kind,front,inward,length*scale*.5,2.85,top)],
                    eaves=36.79,pitch=.333,parallelEaves=True)
    return dict(volumes=[volume(kind,front,n,half,length*scale,top)])


def ledger(rows):
    title = ['# Проверка крыш по видеопролётам', '',
             'Сначала изменённые дома, затем остальные по улицам. В столбце «Видео» указано число '
             'траекторий у поверхности после отбора. Карниз проверяется отдельно с запасом по краю. '
             'Выступы без достаточного подтверждения в модель не внесены. [Подробности](video-roofs.md)', '',
             '| Улица | Дом | LiDAR | Видео | Итог |', '|---|---:|---:|---:|---|']
    for r in sorted(rows,key=lambda a:('published' not in a,a['street'] or '',a['seed'])):
        if 'published' in r:
            names={'dormer':'слуховое окно','addition':'надстройка','stack':'вероятная труба'}
            counts=Counter(names[v['kind']] for v in r['published'])
            result='Добавлено · '+', '.join(f'{name} × {count}' for name,count in counts.items())
        elif not r['sameOutline']:
            result='Нет точного соответствия в карте'
        elif not r['video']:
            result='Нет устойчивых точек у поверхности'
        elif r['seed'] in (1682433389,464448135):
            result='Уже есть в модели'
        elif r['seed']==1000085795:
            result='Расхождение высоты ската'
        elif any(v['video'] for v in r['details']):
            result='Совпадение не подтверждено при осмотре'
        elif r['details']:
            result='Нет совпадения выступа с видео'
        else:
            result='Новых деталей не выявлено'
        title.append(f"| {r['street'] or '—'} | {r['seed']} | {r['laser']} | {r['video']} | {result} |")
    (REVIEW/'video-roofs-list.md').write_text('\n'.join(title)+'\n',encoding='utf8')


def publish():
    rows=json.loads((OUT/'scan.json').read_bytes())
    records={r['seed']:r for r in read(OUT.parent/'local/alignment.json.gz')['records']}
    houses={h['seed']:h for h in read(ROOT/'public/today/town.json.gz')['houses']}
    data=[]
    for row in rows:
        k=row['seed']
        if k not in REVIEWED and k!=ROW:
            continue
        h=houses[k]
        if h.get('outline')!=records[k]['ring'] or h.get('streetWalls') or h.get('courts'):
            raise ValueError(f'Footprint changed on {k}')
        ring=np.array(h['outline'])
        result=reviewed(row,ring)
        bounds=geo.Polygon(ring)
        prior=[geo.Polygon(c['ring']) for c in h.get('lidar',{}).get('compound',{}).get('caps',[])]
        for v in result['volumes']:
            n=np.array(v['inward'])
            t=np.array([n[1],-n[0]])*v['half']
            a,b=v['front']-t,v['front']+t
            hull=geo.Polygon([a,b,b+n*v['depth'],a+n*v['depth']])
            if not bounds.contains(hull) or any(p.intersects(hull) for p in prior):
                raise ValueError(f'Invalid volume on {k}')
            prior.append(hull)
        row['published']=result['volumes']
        data.append(dict(seed=k,outline=h['outline'],floor=h['floor'],floors=h['floors'],
                         base=json.dumps([h.get('front'),h.get('lidar')],separators=(',',':'),ensure_ascii=False),**result))
    if {r['seed'] for r in data}!=set(REVIEWED)|{ROW}:
        raise ValueError('Missing reviewed roof')
    header="// Generated by publish_flight_roofs.py. See review/video-roofs.md.\nimport type { Survey } from './flightRoofs.ts';\n"
    body=',\n'.join('  '+json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in data)
    (ROOT/'lib/town/flightRoofData.ts').write_text(header+'export const flights: Survey[] = [\n'+body+'\n];\n',encoding='utf8')
    (REVIEW/'video-roofs.json').write_text('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,allow_nan=False)
                                                           for r in rows)+'\n]\n',encoding='utf8')
    ledger(rows)
    print(Counter(v['kind'] for r in data for v in r['volumes']))


if __name__=='__main__':
    publish()
