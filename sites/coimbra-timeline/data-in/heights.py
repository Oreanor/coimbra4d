# Heights of today's houses from the municipality's own map of 2024 (library/cmc-coimbra3d-2024, layer "Edifícios da NdD1 de 2024", field altura_edi: ground to top of roof).
#   python -I heights.py  ->  house-heights.json. Takes about half a minute.
import json,gzip,glob,sys,math,collections,os
sys.stdout.reconfigure(encoding='utf8'); H0=os.path.dirname(os.path.abspath(__file__)); D=H0+'/../'
exec(open(H0+'/census.py',encoding='utf8').read().split('def rings')[0].replace('__file__','"x"'))
T=[]
for p in sorted(glob.glob(D+'library/cmc-coimbra3d-2024/part-*.json.gz')): T+=json.loads(gzip.open(p).read())
for t in T: t['r']=[[m(*p) for p in r] for r in t['rings']]; X=[p[0] for r in t['r'] for p in r]; Z=[p[1] for r in t['r'] for p in r]; t['b']=(min(X),min(Z),max(X),max(Z)); t['hit']=0
def inside(r,x,z):
    on=False; j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]: on=not on
        j=i
    return on
def table(B):
    G=collections.defaultdict(list)
    for i,b in enumerate(B):
        for a_ in range(int(b[0]//20),int(b[2]//20)+1):
            for c in range(int(b[1]//20),int(b[3]//20)+1): G[a_,c].append(i)
    return G
def pts(P,most):
    x0,x1=min(p[0] for p in P),max(p[0] for p in P); z0,z1=min(p[1] for p in P),max(p[1] for p in P); st=max(1.0,math.sqrt((x1-x0)*(z1-z0)/most)); x=x0+st/2
    while x<x1:
        z=z0+st/2
        while z<z1:
            if inside(P,x,z): yield x,z
            z+=st
        x+=st
d=json.loads(gzip.open(D+'../../data/outlines.json.gz').read())['houses']; G=table([t['b'] for t in T]); rows=[]
for q in d:
    hit=collections.Counter(); n=0
    for x,z in pts([(q[i]/10,q[i+1]/10) for i in range(3,len(q),2)],40):
        n+=1
        for i in G.get((int(x//20),int(z//20)),()):
            b=T[i]['b']
            if b[0]<=x<=b[2] and b[1]<=z<=b[3] and sum(inside(r,x,z) for r in T[i]['r'])%2: hit[i]+=1; break
    s=sum(hit.values())
    if not n or s<.5*n: rows.append(None); continue
    v=sorted((T[i]['altura_edi'],k) for i,k in hit.items()); c=0
    for a_,k in v:
        c+=k
        if c>=s/2: break
    rows.append([round(a_,1),round(max(a_ for a_,k in v if k>=.1*s),1),round(s/n,2)])
# floors by height: the middle height of the houses whose floors the map gives
by=collections.defaultdict(list)
for q,h in zip(d,rows):
    if h and q[1]>0: by[q[1]].append(h[0])
MID={f:sorted(v)[len(v)//2] for f,v in by.items() if len(v)>=30}; print('middle height by floors on the map',dict(sorted(MID.items())))
cut=[(MID[f]+MID[f+1])/2 for f in range(1,9)]; fl=lambda h:next((f for f,c in enumerate(cut,1) if h<c),9+int(max(0,h-MID[9]+1.5)//3))
pairs=[(q[1],fl(h[0])) for q,h in zip(d,rows) if h and q[1]>0]; print('floors from height against the map: the same %.0f%%, within one %.0f%% of %d'%(100*sum(a==b for a,b in pairs)/len(pairs),100*sum(abs(a-b)<=1 for a,b in pairs)/len(pairs),len(pairs)))
g=[(q,h) for q,h in zip(d,rows) if q[1]<0]; print('guessed houses',len(g),'measured now',sum(h is not None for _,h in g),'of 5 floors or more',sum(fl(h[0])>=5 for _,h in g if h),'| guess right within one %.0f%%'%(100*sum(abs(-q[1]-fl(h[0]))<=1 for q,h in g if h)/sum(h is not None for _,h in g)))
B=json.load(open(H0+'/census-blocks.json',encoding='utf8'))['blocks2011']; tot=[0,0,0]; cen=[0,0,0]; k=lambda f:0 if f<3 else 1 if f<5 else 2
for b in B:
    P=[p for r in b['rings'] for p in r]; bx=(min(p[0] for p in P),min(p[1] for p in P),max(p[0] for p in P),max(p[1] for p in P)); b['o']=[0,0,0]
    for q,h in zip(d,rows):
        x=sum(q[3::2])/len(q[3::2])/10; z=sum(q[4::2])/len(q[4::2])/10
        if bx[0]<=x<=bx[2] and bx[1]<=z<=bx[3] and sum(inside(r,x,z) for r in b['rings'])%2: b['o'][k(fl(h[0]) if h else abs(q[1]))]+=1
    tot=[a_+c for a_,c in zip(tot,b['o'])]; cen=[a_+c for a_,c in zip(cen,b['floors'])]
print('floors 1-2, 3-4, 5+ | ours by height',tot,'| census 2011',cen,'| tall houses still missing',sum(max(0,b['floors'][2]-b['o'][2]) for b in B))
json.dump({'source':'Câmara Municipal de Coimbra, Divisão de Informação Geográfica e Cadastral, "Edifícios da NdD1 de 2024", https://sig.cm-coimbra.pt/arcgis/rest/services/COIMBRA3D/Coimbra3D/MapServer/0, taken 2026-12-25; no terms stated: ask before shipping',
 'how':'one entry for each house of data/outlines.json.gz in its order: [height in metres that half of the outline does not exceed, height of the tallest part that covers a tenth of it, share of the outline that lies on buildings of 2024], or null when less than half lies on any. Height is from the ground to the top of the roof','floorsByHeight':{'middle':dict(sorted(MID.items())),'cuts':[round(c,1) for c in cut],'above9':'one floor each 3 m'},'houses':rows},open(H0+'/house-heights.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':')); print(os.path.getsize(H0+'/house-heights.json')//1024,'KB'); 
for i in (204,250): print(i,rows[i],fl(rows[i][0]))
