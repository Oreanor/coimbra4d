# Places what Hoefnagel drew BETWEEN fixed points (the owner's rule: fixed points do not move, the rest goes by its share of the way).
#   python -I between.py        how well it works: every point is left out in turn and placed from its neighbours
#   python -I between.py fill   the same, and fills at / off / between of every thing in between.json
# 1. A thing on a line (street front, wall, bank, row of a square) stands at the same share of the way as in the drawing. The way itself,
#    with its bends, is ours from later plans, never the view's. 2. Elsewhere: the triangle of the nearest three points round it.
#    A triangle that turns over between sheet and ground carries nothing. A thing far outside its triangle gets no place at all: at is null.
# Chief buildings count by the middle of their front only (use: false on their edges).
import json,sys,os,itertools,numpy as np
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__))
AN=[p for p in json.load(open(H+'/anchors.json',encoding='utf8'))['points'] if p['use']]; IX={p['id']:i for i,p in enumerate(AN)}
PX=np.array([p['px'] for p in AN],float); AT=np.array([p['at'] for p in AN],float); Q=np.array([p['quarter'] for p in AN])
ST={r['id']:[p[:2] for p in r['line']] for r in json.load(open(H+'/streets-1570.json',encoding='utf8'))}
W={r['id']:r['line'] for r in json.load(open(H+'/../../../../data/walls.json',encoding='utf8'))}
# line: the points on it in order, and the real way (ours). Order matters: a point left out is tried on the first line where it has a neighbour on both sides.
L={
'sofia-hill-side':(['sofia-gate','graca-church','carmo','espirito-santo','inquisition-corner'],ST['rua-da-sofia-1535']),
'sofia-river-side':(['sofia-gate','rua-do-carmo-mouth','rua-direita-mouth'],ST['rua-da-sofia-1535']+[[-310.5,-218]]),
'samson-row':(['rua-direita-mouth','rua-da-moeda-mouth','rua-da-louca-mouth'],None),
'santa-cruz-side':(['santa-cruz','sao-joao-santa-cruz','figueirinhas-mouth'],None),
'square-hill-side':(['sao-tiago','square-row-north','square-row-south','stairs-foot'],None),
'square-river-side':(['rua-adelino-veiga-mouth','rua-das-azeiteiras-mouth'],None),
'calcada':(['corpo-de-deus-street-foot','stairs-top','portagem-gate'],ST['rua-ferreira-borges-1392']),
'corpo-de-deus':(['corpo-de-deus-street-foot','corpo-de-deus','corpo-de-deus-street-top'],ST['rua-do-corpo-de-deus-1400'][::-1]),
'figueirinhas':(['figueirinhas-mouth','figueirinhas-top'],ST['rua-martins-de-carvalho-1400']),
'wall-west':(['porta-nova','anto','contenda','almedina'],W['wall-north-west'][::-1]+W['wall-ripas'][::-1]+[[-256.7,26.9]]),
'fangas':(['almedina','sao-cristovao','couraca-de-lisboa-foot'],[[-256.7,26.9]]+ST['rua-fernandes-tomas-1400']+ST['rua-da-estrela-1400']),
'quebra-costas':(['almedina','se-velha'],ST['arco-de-almedina-1400'][-2:]+ST['rua-de-quebra-costas-1400']),
'wall-south':(['couraca-de-lisboa-foot','wall-south-corner','castle-five'],W['wall-south-west'][::-1]+W['wall-south'][::-1]+[[122,257]]+W['wall-south-east'][::-1]),
'couraca-de-lisboa':(['couraca-de-lisboa-foot','wall-south-corner'],ST['couraca-de-lisboa-1400'][::-1]),
'couraca-wall':(['wall-south-corner','couraca-river-gate'],None),
'ramp-low':(['bridge-tower','ramp-hairpin'],None),
'ramp-high':(['ramp-hairpin','roman-arch'],None),
'wall-far':(['porta-nova','wall-ne-corner','castle-gate'],W['porta-nova']+W['wall-north']+W['wall-north-east']+W['wall-east']),
'rua-direita':(['rua-direita-mouth','old-santa-justa'],ST['rua-direita-1530']),
'rua-da-louca':(['rua-da-louca-mouth','rua-da-louca-river-end'],ST['rua-da-louca-1300']),
'rua-adelino-veiga':(['rua-adelino-veiga-mouth','rua-adelino-veiga-river-end'],ST['rua-adelino-veiga-1210']),
'rua-do-carmo':(['rua-do-carmo-mouth','rua-do-carmo-low-end'],ST['rua-do-carmo-1550'][::-1]),
'river-row':(['rua-do-carmo-low-end','rua-da-louca-river-end','rua-adelino-veiga-river-end','bridge-tower'],None),
'palace-back':(['palace-nw-tower','palace-court-tower','palace-yard-corner'],None),
'palace-gate-range':(['palace-yard-corner','palace-gate','palace-se-tower'],None),
'bridge':(['bridge-tower','bridge-south'],ST['ponte-manuelina']),
}
NAMES={'low':'lower town by the river','sofia':'Rua da Sofia','hill':'wall and hill','castle':'castle and palace','left':'left bank'}
class Way:
    def __init__(s,p): p=np.array(p,float); s.p=p[np.r_[True,np.hypot(*np.diff(p,axis=0).T)>.01]]; s.d=np.hypot(*np.diff(s.p,axis=0).T); s.s=np.r_[0,np.cumsum(s.d)]
    def where(s,q):                               # distance along the way of the foot of q
        a,d=s.p[:-1],np.diff(s.p,axis=0); t=np.clip(((q-a)*d).sum(1)/(s.d**2),0,1); k=np.hypot(*(a+t[:,None]*d-q).T).argmin(); return s.s[k]+t[k]*s.d[k]
    def at(s,v): return np.array([np.interp(v,s.s,s.p[:,0]),np.interp(v,s.s,s.p[:,1])])
def share(q,name,off=(),home=None):               # place of pixel q on a line; None if it has no neighbour on both sides
    ids=[IX[i] for i in L[name][0] if IX[i] not in off]
    if home:                                      # a point left out goes between the two that stood before and after it, or not at all
        k=L[name][0].index(home); a=[IX[i] for i in L[name][0][:k] if IX[i] not in off]; b=[IX[i] for i in L[name][0][k+1:] if IX[i] not in off]
        if not a or not b: return None
        ids=[a[-1],b[0]]
    if len(ids)<2: return None
    best=None
    for a,b in zip(ids,ids[1:]):
        d=PX[b]-PX[a]; t=((q-PX[a])*d).sum()/(d@d); u=min(max(t,0),1); r=np.hypot(*(PX[a]+u*d-q))
        if best is None or r<best[0]: best=(r,t,a,b)
    r,t,a,b=best
    if not -.02<=t<=1.02: return None
    t=min(max(t,0),1); w=Way(L[name][1] or [AT[a],AT[b]]); sa,sb=w.where(AT[a]),w.where(AT[b])
    return w.at(sa+t*(sb-sa))+(1-t)*(AT[a]-w.at(sa))+t*(AT[b]-w.at(sb)),(a,b)
def triangle(q,off=(),every=False):
    ix=np.array([i for i in range(len(AN)) if i not in off]); ix=ix[np.argsort(np.hypot(*(PX[ix]-q).T))][:12]; found=[]
    for c in itertools.combinations(ix,3):
        T=np.c_[PX[list(c)],np.ones(3)]; e=[np.hypot(*(PX[c[i]]-PX[c[j]])) for i,j in((0,1),(1,2),(0,2))]
        if abs(np.linalg.det(T))<.35*max(e)**2: continue          # too thin to carry anything
        if np.linalg.det(T)*np.linalg.det(np.c_[AT[list(c)],np.ones(3)])<=0: continue      # turned over
        w=np.linalg.solve(T.T,np.r_[q,1]); far=np.hypot(*(PX[list(c)]-q).T).sum()*(1 if w.min()>=0 else 2+4*-w.min())
        found.append((far,w@AT[list(c)],c,w.min()))
    found.sort(key=lambda f:f[0]); return found if every else (found[0][1],found[0][2])
def place(q,off=(),line=None,home=None):
    for n in ([line] if line else [n for n,(ids,_) in L.items() if home in ids]):
        r=share(q,n,off,None if line else home)
        if r: return r[0],r[1],n
    if line: raise SystemExit(f'{q} is not between two points of {line}')
    p,c=triangle(q,off); return p,c,None
def near(i,m): return {j for j in range(len(AN)) if j==i or np.hypot(*(AT[j]-AT[i]))<m}     # what leaves together
def trial(m): return [place(PX[i],near(i,m),home=AN[i]['id']) for i in range(len(AN))]
def fits():
    src=open(H+'/fit.py',encoding='utf8').read().split('if __name__')[0].replace('os.path.abspath(__file__)','F'); g={'F':H+'/fit.py'}; exec(src,g)
    return {'plain stretch':g['aff'],'perspective':g['homo'],'bending, loose':lambda a,b:g['tps'](a,b,.3),'bending, tight':lambda a,b:g['tps'](a,b,.01)}
def fair(m):                                      # is the gain on lines the share's, or only that of knowing the way? The bending fits' answers are moved to the nearest spot of the same way
    K=fits(); out=[]
    for i in range(len(AN)):
        off=near(i,m)
        for n in [n for n,(ids,_) in L.items() if AN[i]['id'] in ids]:
            r=share(PX[i],n,off,AN[i]['id'])
            if not r: continue
            a,b=r[1]; j=np.array([k for k in range(len(AN)) if k not in off]); w=Way(L[n][1] or [AT[a],AT[b]]); ends=sorted((w.where(AT[a]),w.where(AT[b])))
            out.append([off_by(i,r[0])]+[off_by(i,w.at(np.clip(w.where(K[k](PX[j],AT[j])(PX[[i]])[0]),*ends))) for k in('bending, loose','bending, tight')]+[off_by(i,w.at(sum(ends)/2))]); break
    return np.array(out)
def off_by(i,p): return float(np.hypot(*(p-AT[i])))
three=lambda e:f'{np.mean(e):5.0f}{np.median(e):7.0f}{np.max(e):7.0f}'
if __name__=='__main__':
    K=fits(); al=np.arange(len(AN)); keep={}
    for m,head in((0,'ONE POINT LEFT OUT'),(20,'ONE POINT LEFT OUT, AND WITH IT ALL WITHIN 20 m OF IT (a twin beside it cannot help)')):
        T=trial(m); E={'between':np.array([off_by(i,t[0]) for i,t in enumerate(T)])}
        for n,k in K.items(): E[n]=np.array([off_by(i,k(PX[r],AT[r])(PX[[i]])[0]) for i in al for r in [np.array([j for j in al if j not in near(i,m)])]])
        keep[m]=(T,E); print(f'\n{head}\nmetres: mean, middle, worst\n{"":27s}{"points":>7s}'+''.join(f'{n:>21s}' for n in E))
        for s,ix in [(NAMES[k],al[Q==k]) for k in NAMES]+[('town (all but left bank)',al[Q!='left']),('whole view',al)]: print(f'{s:27s}{len(ix):7d}'+''.join('  '+three(e[ix]) for e in E.values()))
        on=np.array([t[2] is not None for t in T])
        for s,ix in(('on a line',al[on]),('by the triangle',al[~on])): print(f'{s:27s}{len(ix):7d}'+''.join('  '+three(e[ix]) for e in E.values()))
    G=fair(20); print(f'\non a line, all given the same way (strict trial, {len(G)} points): '+'; '.join(f'{n} {three(G[:,k])}' for k,n in enumerate(('share','loose bend put on the way','tight bend put on the way','plain middle between the two neighbours'))))
    T,E=keep[20]; e=E['between']; d=np.array([min(np.hypot(*(AT[j]-AT[i])) for j in T[i][1]) for i in al]); on=np.array([t[2] is not None for t in T])
    print('\neach point (strict trial): error m, how, from which'); 
    for i in np.argsort(-e): print(f"{e[i]:5.0f}  {AN[i]['id']:28s}{AN[i]['sure']:7s} {T[i][2] or 'triangle':20s} {', '.join(AN[j]['id'] for j in T[i][1])}")
    # honest error of a thing between: the share of the way to its nearest neighbour that the trial missed by, seen on lines and in triangles
    R={n:(float(np.median((e/d)[s])),float(np.quantile((e/d)[s],.8))) for n,s in(('line',on),('triangle',~on))}; print('\nerror / way to the nearest neighbour used (middle, four of five):',{k:tuple(round(v,2) for v in t) for k,t in R.items()})
    if 'fill' in sys.argv:
        F=H+'/between.json'; D=json.load(open(F,encoding='utf8'))
        for r in D:
            if r.get('px') is None: continue
            q=np.array(r['px'],float); p,c,n=place(q,line=r.get('line')); r['at']=[round(float(v),1) for v in p]; r['between']=[AN[j]['id'] for j in c]; spread=0
            if not n:
                f=triangle(q,every=True); spread=max(np.hypot(*(g[1]-p)) for g in f[:4] if g[3]>-.25) if f[0][3]>=-.25 else None      # how far the next triangles disagree
            if 'no_place' in r: spread=None              # judged by hand, the reason stands there
            r['how']='share of the way' if n else 'triangle' if spread is not None else 'outside'
            if spread is None: r['at']=r['off']=None; continue
            least=max(10,min(25,np.hypot(*(AT[c[0]]-AT[c[1]])))) if n else 10      # close to a fixed point the trial on lines missed by 16 to 49 m, so no less than 25, or the whole gap where that is shorter
            way=min(np.hypot(*(AT[j]-p)) for j in c); r['off']=int(round(max(least,spread,R['line' if n else 'triangle'][1]*way,max(AN[j]['place_good_to'] for j in c)),0))
        open(F,'w',encoding='utf8',newline='\n').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False) for r in D)+'\n]\n'); print(len(D),'things placed')
