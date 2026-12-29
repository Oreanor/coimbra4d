"""July 2024, LO-174361, class 6. Run from repo root. See README.md."""
from pathlib import Path
import sys
import json
import numpy as np

folder = Path(__file__).resolve().parent
sys.path.insert(0,str(folder.parent))
from court import survey

H={r['seed']:r for r in json.loads((folder/'before.json').read_bytes())}
ids=list(H)
x,z,h=np.vstack(survey(Path(sys.argv[1]).read_bytes(),radius=100)).T
area=sys.argv[3] if len(sys.argv)>3 else 'row'
west,east,north,south={
 'row':(-280,-241,-90,-55),
 'west':(-286,-259,-88,-63),
 'fork':(-271,-215,-137,-90),
 'upper':(-280,-231,-150,-89),
}[area]
mask=(x>west)&(x<east)&(z>north)&(z<south)
np.savetxt(sys.argv[2],np.column_stack([x,z,h])[mask],fmt='%.5f')
if area!='row':sys.exit()
x,z,h=np.loadtxt(sys.argv[2]).T

# Local distance along the frontage and depth from it. Fit in world
# coordinates relative to (-260,-75), then reference to the first vertex.
def frame(id):
 r=np.array(H[id]['outline']);a,b=r[:2]
 along=(b-a)/np.linalg.norm(b-a);norm=along[::-1]*[1,-1]
 uv=(np.column_stack([x,z])-a)@np.array([along,norm]).T
 q=(r-a)@np.array([along,norm]).T
 on=np.zeros_like(x,dtype=bool)
 for (a,b),(c,d) in zip(r,np.roll(r,-1,axis=0)):
  if d!=b:on^=((b>z)!=(d>z))&(x<(c-a)*(z-b)/(d-b)+a)
 return uv[:,0],uv[:,1],q,on

def fit(q):
 A=np.column_stack([x+260,z+75,np.ones_like(h)])
 keep=q
 for i in range(10):
  p=np.linalg.lstsq(A[keep],h[keep],rcond=None)[0]
  r=abs(h-A@p)
  keep=q&(r<max(.14,2.7*np.median(r[keep])))
 return p,keep.sum(),q.sum(),np.quantile(r[keep],.9)
conf=[[(1,5.6,48),(6.6,13,48)],[(1,4.6,49),(5.4,9.9,48.65)],[(1,8.5,47)],[(1,4.8,48),(5.2,8,49)],[(.65,4.2,50),(4.9,7.8,50)],[(1.2,3.8,48),(4.4,7,47.7)]]

for id,planes in zip(ids,conf):
 u,v,q,on=frame(id)
 for lo,hi,bottom in planes:
  p,n,m,r=fit(on&(v>lo)&(v<hi)&(h>bottom)&(u>0)&(u<q[1,0]-.2))
  p[2]+=p[:2]@(np.array(H[id]['outline'][0])+[260,75])
  print(id,n,m,p.round(6),round(r,3))
u,v,q,on=frame(1597255273)
for mask in [x>=-251,x<-251]:
 p,n,m,r=fit(on&mask&(h>45.5)&(h<46.7))
 print(1597255273,n,m,p.round(4),round(r,3))
