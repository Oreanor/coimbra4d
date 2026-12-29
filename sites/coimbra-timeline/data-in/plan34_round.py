# The map of the town about 1934 (Calmeiro 2021, fig. 13) under the houses of the ROUND town, by the fit and the measure of wing-plan34.py
#   python -I plan34_round.py [work picture]  ->   round-plan34.json { houses: { no. in data/outlines.json.gz (below 8491): share of the outline on a drawn house, the best within 6 m } }; none: the map does not reach it
# The drawing was put together of sheets: on the left bank it lies some 50 m to the west of today's houses, at Coselhas a little less. So how far it lies off is taken place by place, as
# wing-plan34.py does east of x 600, here for x below 620 too, by the houses that are old or have no date.
import os; HERE=os.path.dirname(os.path.abspath(__file__))+'/'
src=open(HERE+'wing-plan34.py',encoding='utf8').read(); src=src[:src.index('\nout={}\n')+1]; __file__=HERE+'wing-plan34.py'
def put(a,b):
    global src; assert src.count(a)==1,a; src=src.replace(a,b)
put("X0,Z0,WX,WZ=600,-1600,1760,2800","X0,Z0,WX,WZ=-1600,-1600,2400,2800")
put("for r in [np.array(w['ring'],float) for w in W if w['size']<300]+[r for r,m in zip(R,mid) if m[0]>600]:","for r in [r for r,m,h,a in zip(R,mid,F,AGES) if m[0]<820 and h[0]<=1960 and (a[0] or 0)<=1934]:")
put("SQ,ST,FAR=200,50,26","SQ,ST,FAR=200,50,42"); put("N_-=.0006*","N_-=.00012*")
put("for p_ in range(-2,3):","for p_ in range(-5,6):"); put("for q_ in range(-2,3): N_+=math.exp(-(p_*p_+q_*q_)/2.)","for q_ in range(-5,6): N_+=math.exp(-(p_*p_+q_*q_)/10.)")
AGES=__import__('json').loads(__import__('gzip').open(HERE+'../../../data/outlines.json.gz').read())['ages']
WEST=src; g=globals(); exec(compile(WEST,'west','exec')); shiftW=shift; DXW,DZW=DX.copy(),DZ.copy(); X0W=X0
src=open(HERE+'wing-plan34.py',encoding='utf8').read(); src=src[:src.index('\nout={}\n')+1]
own=dict(X0=X0,Z0=Z0,K=K,SQ=SQ,ST=ST,gx=gx,gz=gz)
def shiftWest(x,z):
    u=min(max(((x-own['X0'])/own['K']-own['SQ']/2)/own['ST'],0),own['gx']-1.001); w=min(max(((z-own['Z0'])/own['K']-own['SQ']/2)/own['ST'],0),own['gz']-1.001); i,j=int(w),int(u); w-=i; u-=j
    f=lambda V:(V[i,j]*(1-u)+V[i,j+1]*u)*(1-w)+(V[i+1,j]*(1-u)+V[i+1,j+1]*u)*w; return float(f(DXW)),float(f(DZW))
exec(compile(src.replace("if q.mean(0)[0]>620: e,g=shift(*q.mean(0)); u=u+e; v=v+g","e,g=(shift if q.mean(0)[0]>620 else shiftWest)(*q.mean(0)); u=u+e; v=v+g"),'wing-plan34','exec'))
out={}
for i in range(len(R)):
    v=share(R[i])
    if v is not None: out[i]=round(v,2)
west=[i for i in range(len(R)) if mid[i][0]<-300 and i in out]; hill=[i for i in range(len(R)) if i in out and math.hypot(*mid[i])<620]; left=[i for i in west if mid[i][1]>-300 and mid[i][0]<-600]
for name,l in(('west and north-west',west),('left bank',left),('middle',hill)): print(name,'| by 1930',told([i for i in l if Y[i]<=1930]),'| 1945-60',told([i for i in l if 1945<=Y[i]<=1960]),'| after 1965',told([i for i in l if Y[i]>1965]))
print('west x'); print(DXW[::3,::3]); print('west z'); print(DZW[::3,::3])
sc=json.load(open(HERE+'plan-santa-clara-1934.json'))['houses']; print('Santa Clara on the plan of 1932-34: built there, here over .55 / under .2:',[round(float(np.mean([f(out[i]) for i,v in sc if v>=.5 and i in out])),2) for f in(lambda v:v>.55,lambda v:v<.2)],'| empty there:',[round(float(np.mean([f(out[i]) for i,v in sc if v<.15 and i in out])),2) for f in(lambda v:v>.55,lambda v:v<.2)])
json.dump({'note':'share of each outline of the round town that lies on a house of the map of the town about 1934, J. Calmeiro 2021, fig. 13; plan34_round.py','houses':out},open(HERE+'round-plan34.json','w',encoding='utf8'),separators=(',',':')); print(len(out),'2609:',out.get(2609),shiftWest(-1267,-195))
