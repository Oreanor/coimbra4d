# Heights of today's houses against the census of 2011 (1-2, 3-4, 5+ floors by block). python -I floors.py [x z]
import json,gzip,sys,os
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__)); B=json.load(open(H+'/census-blocks.json',encoding='utf8'))['blocks2011']; d=json.loads(gzip.open(H+'/../../../data/outlines.json.gz').read())
def ins(r,x,z):
    on=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: on=not on
        j=i
    return on
for b in B: X=[p[0] for r in b['rings'] for p in r]; Y=[p[1] for r in b['rings'] for p in r]; b['box']=(min(X),min(Y),max(X),max(Y)); b['h']=[]
for i,h in enumerate(d['houses']):
    q=h[3:]; X=[v/10 for v in q[::2]]; Z=[v/10 for v in q[1::2]]; n=len(X); x=sum(X)/n; z=sum(Z)/n; a=abs(sum(X[k]*Z[(k+1)%n]-X[(k+1)%n]*Z[k] for k in range(n))/2)
    for b in B:
        if b['box'][0]<=x<=b['box'][2] and b['box'][1]<=z<=b['box'][3] and sum(ins(r,x,z) for r in b['rings'])%2: b['h'].append((i,h[1],round(a),round(x),round(z),h[0])); break
c=lambda f:0 if abs(f)<3 else 1 if abs(f)<5 else 2
o=[0,0,0]; g=[0,0,0]; s=[0,0,0]
for b in B:
    for h in b['h']: o[c(h[1])]+=1; g[c(h[1])]+=h[1]<0
    s=[s[k]+b['floors'][k] for k in range(3)]
print('floors 1-2, 3-4, 5+ | ours',o,'of them guessed',g,'| census',s)
miss=[(b['floors'][2]-sum(c(h[1])==2 for h in b['h']),b) for b in B]; print('blocks short of tall houses',sum(m>0 for m,_ in miss),'tall houses missing',sum(m for m,_ in miss if m>0))
low=[h for b in B if b['floors'][2] for h in b['h'] if h[1]<0 and abs(h[1])<=2 and h[2]>=300]; print('large houses guessed at 1-2 floors in blocks that have tall ones:',len(low)); print(sorted(low,key=lambda h:-h[2])[:14])
if len(sys.argv)>2:
    x,z=map(float,sys.argv[1:3])
    for b in B:
        if any(ins(r,x,z) for r in b['rings']): print('block',b['id'],'n',b['n'],'ages to',dict(zip([1919,1945,1960,1970,1980,1990,1995,2000,2005,2011],b['ages'])),'floors',b['floors'],'ours',b['h'])
