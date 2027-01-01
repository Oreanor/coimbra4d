# the plan of 1960 on our metres: statues, fronts of the faculties, old churches and corners of houses that still stand
import numpy as np,json,math
m={x['id']:x for x in json.load(open('C:/work/coimbra/data/monuments.json',encoding='utf8'))}
def mid(k):
    x=m[k]; t=math.radians(x['turn']); return np.array(x['at'])-np.array([math.sin(t),-math.cos(t)])*x['size'][1]/2
pts={'dom-dinis':((915.8,557.5),m['dom-dinis']['at']),'joao-iii':((606.3,672.5),m['joao-iii']['at']),'manga':((398.8,86.3),m['manga']['at']),'medicine front':((803.5,552.5),m['medicine']['at']),'library front':((702,606),m['general-library']['at']),'sao-bartolomeu':((205,521),mid('sao-bartolomeu'))}
P=np.array([v[0] for v in pts.values()],float); Q=np.array([v[1] for v in pts.values()],float)
B=np.zeros((2*len(P),4))
for i,(x,y) in enumerate(P): B[2*i]=[x,-y,1,0]; B[2*i+1]=[y,x,0,1]
s=np.linalg.lstsq(B,Q.ravel(),rcond=None)[0]; print('scale',np.hypot(*s[:2]).round(4),'turn',np.degrees(np.arctan2(s[1],s[0])).round(2)); print(dict(zip(pts,np.linalg.norm((B@s).reshape(-1,2)-Q,axis=1).round(1))))
json.dump([[s[0],s[1]],[-s[1],s[0]],[s[2],s[3]]],open('C:/work/coimbra/sites/coimbra-timeline/data-in/plan-1960-fit.json','w'))
