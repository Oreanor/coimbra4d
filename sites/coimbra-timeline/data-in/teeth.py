# "Missing teeth" (the owner's rule, 26.12.2026): an undated house between houses proved for a year, on the same side of the same street and of their kind, very likely stood then too.
#   python -I teeth.py [1934]   -> teeth-<year>.json: {proved: [...], teeth: [[no, street, side, gap to the left, gap to the right, likeness 0..1, grade]], doubtful: [...]}
# It proves nothing: such a house is drawn with the mark "by its neighbours". A plan or photograph that shows empty ground there goes before it.
import json,gzip,sys,math,collections
sys.stdout.reconfigure(encoding='utf8')
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'; R=D+'../../../'; YEAR=int(sys.argv[1]) if len(sys.argv)>1 else 1934
C=json.loads(gzip.open(R+'data/outlines.json.gz').read()); H=C['houses']; G=C['ages']; Z=C['zones']
B=json.loads(gzip.open(D+'outlines-base.json.gz').read())['houses']; P=json.load(open(D+'old-plans.json',encoding='utf8'))['houses']
plan={tuple(h[3:7]):P[i] for i,h in enumerate(B)}
S=[s for s in json.load(open(R+'data/streets.json',encoding='utf8')) if s.get('kind') not in('bridge','path') and (s.get('from') or 0)<=YEAR+20 and (s.get('to') is None or s['to']>=YEAR)]
ring=lambda h:[(h[k]/10,h[k+1]/10) for k in range(3,len(h),2)]
def area(r): return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(r,r[1:]+r[:1])))/2
seg=collections.defaultdict(list); run=[]
for si,s in enumerate(S):
    L=s['line']+([s['line'][0]] if s.get('kind')=='square' else []); at=0
    for a,b in zip(L,L[1:]):
        l=math.hypot(b[0]-a[0],b[1]-a[1])
        if l<.1: continue
        n=len(run); run.append((si,a,b,l,at)); at+=l
        for k in range(int(l/25)+1):
            t=min(1,k*25/l); seg[int((a[0]+(b[0]-a[0])*t)//50),int((a[1]+(b[1]-a[1])*t)//50)].append(n)
def place(r):
    x=sum(p[0] for p in r)/len(r); z=sum(p[1] for p in r)/len(r); best=(1e9,)
    for n in {n for i in(-1,0,1) for j in(-1,0,1) for n in seg.get((int(x//50)+i,int(z//50)+j),())}:
        si,a,b,l,at=run[n]; ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l
        d=min(math.hypot(px-a[0]-ux*t,pz-a[1]-uz*t) for px,pz in r for t in [max(0,min(l,(px-a[0])*ux+(pz-a[1])*uz))])-S[si].get('width',5)/2
        if d<best[0]:
            u=[(p[0]-a[0])*ux+(p[1]-a[1])*uz for p in r]; best=(d,si,1 if (x-a[0])*uz-(z-a[1])*ux>0 else -1,at+min(u),at+max(u))
    return best
kind={}; info={}
sc=json.load(open(D+'plan-santa-clara-1934.json',encoding='utf8')); onPlan=dict(sc['houses'])  # numbers of data/outlines.json.gz; the first 8491 never move
for n,h in enumerate(H):
    r=ring(h); q=plan.get(tuple(h[3:7])); g=G[n] or [None,None,None,0,0]; f,t,gr=g[:3]; since=g[3] or 0
    p34=q[1] if q else None; p80=q[0] if q else None
    if n<8491 and n in onPlan: p34=onPlan[n]
    if YEAR>=1934 and p34 is not None and p34<.1: k='empty'
    elif (YEAR>=1934 and p34 is not None and p34>=.5) or (gr in('A','B') and t is not None and t<=YEAR) or (0<since<=YEAR): k='proved'
    elif f is not None and f>YEAR and gr in('A','B'): k='later'
    else: k='open'
    kind[n]=k; d=place(r)
    if len(d)>1 and d[0]<9: info[n]=d+(area(r),abs(h[1]))
rows=collections.defaultdict(list)
for n,i in info.items(): rows[i[1],i[2]].append((i[3],i[4],n))
teeth=[];maybe=[]; GAP=40
for (si,side),L in rows.items():
    L.sort(); pr=[x for x in L if kind[x[2]]=='proved']
    for a,b,n in L:
        if kind[n]!='open': continue
        left=[(a-q[1],q[2]) for q in pr if (q[0]+q[1])<(a+b)]; right=[(q[0]-b,q[2]) for q in pr if (q[0]+q[1])>=(a+b)]
        if not left or not right: continue
        l,r=min(left),min(right); A,F=info[n][5],info[n][6]
        like=lambda m:.6*math.exp(-abs(math.log(max(A,9)/max(info[m][5],9))))+.4*max(0,1-abs(F-info[m][6])/3)
        near=[like(m) for g,m in left+right if g<=GAP*1.5]; k=round(sum(sorted(near)[-3:])/max(1,min(3,len(near))),2) if near else 0
        row=[n,S[si].get('id'),side,round(max(0,l[0])),round(max(0,r[0])),k,G[n][2] if G[n] else None,Z[H[n][2]],H[n][0]]
        (teeth if l[0]<=GAP and r[0]<=GAP and k>=.6 and A<700 else maybe).append(row)
c=collections.Counter(kind.values()); print(YEAR,dict(c)); print('between proved ones:',len(teeth),'of them not drawn now:',sum(t[8]>YEAR for t in teeth),'; one side far or unlike:',len(maybe))
for z in Z:
    m=[n for n in kind if Z[H[n][2]]==z]; print(z,{k:sum(kind[n]==k for n in m) for k in('proved','open','empty','later')},'teeth',sum(t[7]==z for t in teeth),'new',sum(t[7]==z and t[8]>YEAR for t in teeth))
json.dump({'note':'By teeth.py: undated houses between proved ones. [no. in data/outlines.json.gz, street, side, m to the proved neighbour on either hand, likeness, grade, zone, year now drawn]','year':YEAR,'houses':len(H),'teeth':teeth,'maybe':maybe},open(D+f'teeth-{YEAR}.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
