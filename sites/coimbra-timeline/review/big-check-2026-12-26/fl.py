import json,gzip,sys,collections
S=sys.argv[1];D=json.load(open(S+'/dump.json'));A=json.load(open('sites/coimbra-timeline/data-in/house-ages.json',encoding='utf-8'))['houses'];HH=json.load(open('sites/coimbra-timeline/data-in/house-heights.json',encoding='utf-8'));HT=next(v for v in HH.values() if isinstance(v,list))
B=json.loads(gzip.open('sites/coimbra-timeline/data-in/outlines-base.json.gz').read())['houses'];N=json.loads(gzip.open('data/outlines.json.gz').read())['houses'];print(len(B),len(A),len(HT))
G={}
def c(q):return sum(a for a,_ in q)/len(q),sum(b for _,b in q)/len(q)
for i,h in enumerate(B):
    x,z=c([(h[j]/10,h[j+1]/10) for j in range(3,len(h)-1,2)]);G.setdefault((int(x//10),int(z//10)),[]).append((x,z,i))
def near(x,z,R=2.5):
    b=None;bd=R
    for a in(-1,0,1):
        for e in(-1,0,1):
            for u,v,i in G.get((int(x//10)+a,int(z//10)+e),[]):
                d=((u-x)**2+(v-z)**2)**.5
                if d<bd:bd=d;b=i
    return b
for y,yr in(('today',2026),('y1934',1934),('y1873',1873)):
    k=collections.Counter();bad=[];young=[];src=collections.Counter()
    for h in D[y]['h']:
        x,z=c(h['r']);i=near(x,z)
        if i is None:k['new']+=1;continue
        a=A[i];d=h['f']-(a[5] or h['f']);k[d]+=1
        if a[0]>yr:young.append((round(x),round(z),a[0],a[3]))
        if (abs(d)>=1 if yr>2000 else d>=1):bad.append((round(x),round(z),h['f'],a[5],a[6],HT[i][0] if HT[i] else None));src[a[6]]+=1
    print(y,sorted((str(q),n) for q,n in k.items()));print('  off',len(bad),dict(src),bad[:14]);print('  too young',len(young),collections.Counter(q[3] for q in young),young[:12])
