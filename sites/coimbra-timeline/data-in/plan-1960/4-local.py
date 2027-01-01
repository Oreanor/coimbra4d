# the buildings of the plan: outlines on which the lines of the hatching end. Local shifts first.
import json,math,numpy as np,collections
q=json.load(open('tmp/y1960/p32/parts.json')); sh=np.array(json.load(open('tmp/y1960/p32/shift.json')))
def glob(x,z): X,Z=x/1000,z/1000; return .2+.35*X-.3*Z, -.43+.11*X-3.6*Z
# what is left over the general shift, in the windows that fit well, spread with a bell of 160 m and held back where no window is near
G=np.array([glob(a,b) for a,b in sh[:,:2]]); rest=sh[:,2:4]-G; ok=(sh[:,4]>.62)&(np.hypot(rest[:,0],rest[:,1])<5); P,Rr,Wt=sh[ok,:2],rest[ok],np.sqrt(sh[ok,6]); print('windows for the local shift',ok.sum(),'rest',np.percentile(np.hypot(*Rr.T),[50,90,99]).round(1))
def right(p):
    gx,gz=glob(*p); w=Wt*np.exp(-((P[:,0]-p[0])**2+(P[:,1]-p[1])**2)/(2*160**2)); s=w.sum(); k=s/(s+15); dx,dz=(w[:,None]*Rr).sum(0)/max(s,1e-9)*k; return [round(p[0]-gx-dx,2),round(p[1]-gz-dz,2)]
ring=[[right(v) for v in r] for r in q['ring']]; op=[[right(v) for v in r] for r in q['open']]; H=[(right((a,b)),right((c,e)),g) for a,b,c,e,g in q['hatch']]
hat=[(a,b) for a,b,g in H if 126<g<138]; other=[(a,b) for a,b,g in H if not 126<g<138]
json.dump(dict(ring=ring,open=op,hatch=hat,other=other),open('tmp/y1960/p32/parts2.json','w'))
ring+=[r for r in op if len(r)>3 and math.dist(r[0],r[-1])<14]
def area(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
E0=np.array([h[0] for h in hat]); E1=np.array([h[1] for h in hat]); M=(E0+E1)/2
def near(r,Q,t=.45):
    o=np.zeros(len(Q),bool)
    for a,b in zip(r,r[1:]+r[:1]):
        a,b=np.array(a),np.array(b); d=b-a; L=d@d; u=np.clip(((Q-a)@d)/max(L,1e-9),0,1); o|=np.hypot(*(Q-a-u[:,None]*d).T)<t
    return o
def inside(r,Q):
    on=np.zeros(len(Q),bool)
    for (a,b),(c,d) in zip(r,r[1:]+r[:1]):
        if b!=d: on^=((b>Q[:,1])!=(d>Q[:,1]))&(Q[:,0]<(c-a)*(Q[:,1]-b)/(d-b)+a)
    return on
used=np.zeros(len(hat),bool); B=[]; blocks=0
for r in sorted(ring,key=area):
    A=area(r)
    if A<6 or A>12000: continue
    x0,z0=np.min(r,0)-.5; x1,z1=np.max(r,0)+.5; i=np.where((M[:,0]>x0)&(M[:,0]<x1)&(M[:,1]>z0)&(M[:,1]<z1))[0]
    if not len(i): 
        if A<60: B.append(dict(ring=r,area=round(A,1),n=0))
        continue
    i=i[inside(r,M[i])]; e=near(r,E0[i])&near(r,E1[i]); free=i[e&~used[i]]; allof=int(e.sum())
    if allof==0: blocks+=A>60; continue
    if not len(free): continue     # (an outline round one already taken)
    used[free]=True; B.append(dict(ring=r,area=round(A,1),n=int(len(free))))
n=[b for b in B if b['n']]; print('buildings',len(n),'small without hatching',len(B)-len(n),'area',round(sum(b['area'] for b in n)),'outlines left out',blocks,'hatching lines in no building',int((~used).sum()),'of',len(hat))
left=M[~used]; k=collections.Counter((int(x//200)*200,int(z//200)*200) for x,z in left); print(k.most_common(14))
json.dump(B,open('tmp/y1960/p32/buildings2.json','w')); json.dump([[*map(list,hat[i])] for i in np.where(~used)[0]],open('tmp/y1960/p32/left.json','w'))
