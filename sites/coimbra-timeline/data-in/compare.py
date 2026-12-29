# Our guessed years of today's houses against the census of 2011, block by block. python -I compare.py
import json,gzip,sys,os,collections
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__)); C=json.load(open(H+'/census-blocks.json',encoding='utf8')); U=C['until2011']
d=json.loads(gzip.open(H+'/../../../data/outlines.json.gz').read()); Z=d['zones']
def inside(r,x,z):
    on=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: on=not on
        j=i
    return on
B=C['blocks2011']; 
for b in B: X=[p[0] for r in b['rings'] for p in r]; Y=[p[1] for r in b['rings'] for p in r]; b['box']=(min(X),min(Y),max(X),max(Y)); b['ours']=[]; b['fl']=[]
out=0; zone=collections.defaultdict(collections.Counter)
for h in d['houses']:
    q=h[3:]; x=sum(q[::2])/len(q[::2])/10; z=sum(q[1::2])/len(q[1::2])/10
    for b in B:
        if b['box'][0]<=x<=b['box'][2] and b['box'][1]<=z<=b['box'][3] and sum(inside(r,x,z) for r in b['rings'])%2: b['ours'].append(h[0]); zone[b['id']][Z[h[2]]]+=1; break
    else: out+=1
def split(L): return [sum((U[i-1] if i else -9999)<y<=U[i] for y in L) for i in range(len(U))]
ours=sum(len(b['ours']) for b in B); print('houses of the map',len(d['houses']),'in blocks',ours,'outside',out,'| census',sum(b['n'] for b in B))
t=[sum(split(b['ours'])[i] for b in B) for i in range(len(U))]; c=[sum(b['ages'][i] for b in B) for i in range(len(U))]
print('until ',U); print('ours %',[round(100*v/max(1,sum(t))) for v in t],'after 2011',sum(y>2011 for b in B for y in b['ours'])); print('census %',[round(100*v/sum(c)) for v in c])
byz=collections.defaultdict(lambda:[[0]*len(U),[0]*len(U),0,0])
for b in B:
    if not zone[b['id']]: continue
    k=zone[b['id']].most_common(1)[0][0]; s=split(b['ours'])
    for i in range(len(U)): byz[k][0][i]+=s[i]; byz[k][1][i]+=b['ages'][i]
    byz[k][2]+=len(b['ours']); byz[k][3]+=b['n']
for k,(o,n,a,m) in byz.items(): print(f'{k:11s} houses {a:5d} census {m:5d} | ours%',[round(100*v/max(1,sum(o))) for v in o],'census%',[round(100*v/max(1,sum(n))) for v in n])
hit=sum(min(x*max(1,b['n'])/max(1,len(b['ours'])),y) for b in B if b['ours'] and b['n'] for x,y in zip(split(b['ours']),b['ages'])); print('share of the census buildings whose epoch our guess has right, block by block: %.0f%%'%(100*hit/sum(b['n'] for b in B if b['ours'])))
