# (argv: a folder of built years; the app's own without) What stands in more than one year and is not in the same place: buildings by name and by site, houses, streets, walls.
import gzip,json,sys,math,collections
sys.stdout.reconfigure(encoding='utf8')
R='C:/work/coimbra/'
Y=['aeminium','qulumriya','kingdom','y1500','y1660','y1777','y1873','y1934','today']; F=sys.argv[1] if len(sys.argv)>1 else R+'public'; T=[json.loads(gzip.open(F+f'/{y}/town.json.gz').read()) for y in Y]; N=[t['year'] for t in T]
def turn(a,b): d=abs(a-b)%360; return min(d,360-d)
print('== buildings, the same name in two years')
for i in range(len(T)-1):
    a={m['id']:m for m in T[i]['monuments']}
    for m in T[i+1]['monuments']:
        o=a.get(m['id'])
        if o:
            d=math.dist(o['at'],m['at']); f=m['floor']-o['floor']
            if d>.05 or turn(o['turn'],m['turn'])>.1 or o['size']!=m['size'] or abs(f)>.05: print(N[i],N[i+1],m['id'],f'moved {d:.1f} m, turned {turn(o["turn"],m["turn"]):.1f}, floor {f:+.1f}, size {o["size"]} {m["size"]}')
print('== volumes of one site that follow one another')
M=json.load(open(R+'data/monuments.json',encoding='utf8'))
def middle(m): a=math.radians(m['turn']); return (m['at'][0]-math.sin(a)*m['size'][1]/2, m['at'][1]+math.cos(a)*m['size'][1]/2)
def box(m):
    a=math.radians(m['turn']); ox,oz=math.sin(a),-math.cos(a); rx,rz=-oz,ox; w,d=m['size'][0]/2,m['size'][1]; x,z=m['at']
    return [(x+rx*s*w-ox*k*d, z+rz*s*w-oz*k*d) for s,k in ((-1,0),(1,0),(1,1),(-1,1))]
def clip(P,Q):
    def area(p): return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2
    if area(Q)<0: Q=Q[::-1]
    out=P
    for i in range(len(Q)):
        a,b=Q[i],Q[(i+1)%len(Q)]; s=lambda p:(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]); new=[]
        for j in range(len(out)):
            p,q=out[j],out[(j+1)%len(out)]; sp,sq=s(p),s(q)
            if sp>=0: new.append(p)
            if (sp>=0)!=(sq>=0): t=sp/(sp-sq); new.append((p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t))
        out=new
        if not out: return 0
    return abs(area(out))
for p in M:
    for q in M:
        if p is q or not p.get('site') or p.get('site')!=q.get('site') or p.get('to') is None or abs((q.get('from') or -9e9)-p['to'])>12: continue
        sp,sq=p['size'],q['size']; o=clip(box(p),box(q))/min(sp[0]*sp[1],sq[0]*sq[1])
        if o<.35: continue
        d=math.dist(middle(p),middle(q)); f=(q.get('floor') or 0)-(p.get('floor') or 0) if p.get('floor') and q.get('floor') else 0; t=turn(p['turn'],q['turn'])%90; t=min(t,90-t)
        same=p['kind']==q['kind'] or all(abs(a-b)<4 for a,b in zip(sorted(sp[:2]),sorted(sq[:2])))
        if (.3<d<12 or .5<t or .3<abs(f)) and same: print(f"{p['id']} (to {p['to']}) -> {q['id']}: middle {d:.1f} m, turned {t:.1f}, floor {f:+.1f}, size {sp[:2]} {sq[:2]}")
print('== houses')
def grid(H):
    g=collections.defaultdict(list)
    for h in H: g[(int(h['at'][0]//12),int(h['at'][1]//12))].append(h)
    return g
def key(h): return (round(h['at'][0],1),round(h['at'][1],1),round(h['turn'],1),round(h['w'],1),round(h['d'],1))
def centre(h): a=math.radians(h['turn']); return h['at'][0]-math.sin(a)*h['d']/2,h['at'][1]+math.cos(a)*h['d']/2
for i in range(len(T)-1):
    A,B=T[i]['houses'],T[i+1]['houses']; k={key(h):h for h in A}; same=[(k[key(h)],h) for h in B if key(h) in k]; g=grid([h for h in A]); used=set(map(key,(b for a,b in same)))
    slid=[]
    for h in B:
        if key(h) in k: continue
        c=(int(h['at'][0]//12),int(h['at'][1]//12)); best=None
        for x in (-1,0,1):
            for z in (-1,0,1):
                for o in g.get((c[0]+x,c[1]+z),[]):
                    if key(o) in used: continue
                    d=math.dist(centre(h),centre(o))
                    if d<4 and abs(o['w']-h['w'])<1.5 and abs(o['d']-h['d'])<2.5 and turn(o['turn'],h['turn'])<12 and (best is None or d<best[0]): best=(d,o)
        if best: slid.append((best[0],best[1],h))
    low=[b['floor']-a['floor'] for a,b in same]; far=[x for x in low if abs(x)>.5]
    up=sum(b['floors']>a['floors'] for a,b in same); print(N[i],N[i+1],f"houses {len(A)} -> {len(B)}: the same place {len(same)}, nearly {len(slid)}", f"floor off by over 0.5 m: {len(far)}, most {max(far,key=abs):+.1f}" if far else 'floors the same', 'seed or kind changed', sum(a['seed']!=b['seed'] for a,b in same), sum(a['kind']!=b['kind'] for a,b in same), 'storeys: more',up,'fewer',sum(b['floors']<a['floors'] for a,b in same), ' e.g.', [(round(d,1),[round(v) for v in h['at']]) for d,o,h in slid[:4]])
print('== streets and walls: the same name, another line; another name, nearly the same line')
for what in ('streets','walls'):
    L=json.load(open(R+f'data/{what}.json',encoding='utf8')); L=L if isinstance(L,list) else next(v for v in L.values() if isinstance(v,list))
    def way(p,l): 
        best=9e9
        for a,b in zip(l,l[1:]):
            dx,dz=b[0]-a[0],b[1]-a[1]; n=dx*dx+dz*dz or 1; t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/n)); best=min(best,math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t))
        return best
    n=0
    for p in L:
        for q in L:
            if p is q or p.get('to') is None or q.get('from') is None or abs(q['from']-p['to'])>5 or p.get('kind')=='square' or q.get('kind')=='square': continue
            off=[way(v,p['line']) for v in q['line']]
            if len(off)>1 and max(off)<9 and max(off)>.6: n+=1; print(what,p['id'],'->',q['id'],q['from'],f'off by up to {max(off):.1f} m, on average {sum(off)/len(off):.1f}')
    print(what,len(L),'entries,',n,'that slide')
