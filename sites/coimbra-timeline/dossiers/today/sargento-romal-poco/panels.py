from pathlib import Path
import json
import numpy as np
def inside(r,x,y):
 o=False
 for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
  if (b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a:o=not o
 return o
def height(R,p):
 s=R['roof']['slopes'];v=np.array(p)-R['outline'][0];Y=[a*v[0]+b*v[1]+c for a,b,c in s]
 return max(min(Y[i] for i in g) for g in R['roof']['groups'])

records=json.loads((Path(__file__).resolve().parents[3]/'data-in/sargento-romal-poco-2026.json').read_bytes())
for rec in records:
 if 'parts' in rec['profile']:continue
 R=rec['profile']['measured']
 r=R['outline']
 for panel in R['roof'].get('panels',[]):
  a,b,c=map(np.array,[panel["corner"],panel["across"],panel["up"]])
  corners=[a,a+b,a+c,a+b+c]
  assert all(inside(r,*k) for k in corners),rec['seed']
  y=[height(R,k) for k in corners]
  assert abs(y[0]+y[3]-y[1]-y[2])<.06,rec['seed']
  assert abs(height(R,a+(b+c)/2)-np.mean(y))<.03,rec['seed']
 for cap in R['roof'].get('caps',[]):
  assert all(inside(r,*k) for k in cap['ring']),rec['seed']
print('checked',len(records))
