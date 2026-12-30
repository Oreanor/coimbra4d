# python -X utf8 shares.py [folder]   Shares of houses by storeys, by quarter and year, the main streets of the lower town apart. The folder holds <id>/town.json.gz, public by default.
import json,gzip,collections,os,sys,math
R=sys.argv[1] if len(sys.argv)>1 else 'public';Q=json.load(open('data/quarters.json',encoding='utf8'));Q=Q if isinstance(Q,list) else Q['quarters']
MAIN=('ferreira-borges','visconde','praca-do-comercio','calcada','coruche','sofia','praca-velha')
def ins(r,x,z):
    c=False;j=len(r)-1
    for i in range(len(r)):
        if (r[i][1]>z)!=(r[j][1]>z) and x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0]:c=not c
        j=i
    return c
def near(l,x,z):
    m=99
    for (a,b),(c,d) in zip(l,l[1:]):
        u,v=c-a,d-b;t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v or 1)));m=min(m,math.hypot(x-a-u*t,z-b-v*t))
    return m
for d in sorted(os.listdir(R)):
    f=f'{R}/{d}/town.json.gz'
    if not os.path.exists(f):continue
    T=json.load(gzip.open(f));y=T.get('year') or (int(d[1:]) if d[1:].isdigit() else None)
    if not y or not 1100<y<1870:continue
    C=collections.defaultdict(collections.Counter);L=[q for q in Q if q.get('from',-99)<=y<(q.get('to') or 9999) and q.get('outline')]
    S=[s for s in T['streets'] if any(k in s['id'] for k in MAIN)]
    for h in T['houses']:
        q=next((q['id'] for q in L if ins(q['outline'],*h['at'])),'-')
        s=next((s['id'] for s in S if (ins(s['line'],*h['at']) if s.get('kind')=='square' else False) or near(s['line']+(s['line'][:1] if s.get('kind')=='square' else []),*h['at'])<s.get('width',5)/2+5),None)
        C[q+(' · '+s if s else '')][h['floors']]+=1
    print(y,d,len(T['houses']))
    for k,c in sorted(C.items()):
        n=sum(c.values());print(f"   {k:52}{n:5} ",'  '.join(f"{i}: {100*v/n:.0f}%" for i,v in sorted(c.items())))
