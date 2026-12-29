# The Baedeker plan by the corners of buildings that stand in both: (crop, corner on the plan, the same corner of today's outline drawn over it).
import sys,io,contextlib; sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()): exec(open('baed1.py').read().split("draw((520")[0])
O={'u':(520,440),'s':(650,290),'c':(400,200)}
C=[('University','u',(118,325),(132,308)),('University','u',(478,290),(478,285)),('University','u',(535,630),(525,628)),('University','u',(447,350),(447,342)),('University','u',(280,378),(257,354)),
('Se Nova and museum','s',(107,125),(115,155)),('Se Nova and museum','s',(390,72),(403,116)),('Se Nova and museum','s',(455,392),(447,443)),
('S. Jeronimo (hospital)','s',(498,342),(476,372)),('S. Jeronimo (hospital)','s',(730,293),(708,338)),
('Laboratory','s',(473,75),(483,148)),('Laboratory','s',(615,312),(602,298)),
('S. Bento','u',(1275,525),(1310,563)),('S. Bento','u',(1470,690),(1427,725)),('S. Bento','u',(1300,838),(1240,858)),('S. Bento','u',(1118,635),(1115,688)),
('Santa Cruz and town hall','c',(105,288),(207,270)),('Santa Cruz and town hall','c',(115,90),(195,78))]
at=lambda k,p:(O[k][0]+p[0]/4,-(O[k][1]+p[1]/4))
Pc=np.array([at(k,a) for _,k,a,_ in C]); Qc=f(np.array([at(k,b) for *_,k,_,b in [(0,k,a,b) for _,k,a,b in C]])); g=[c[0] for c in C]
f3,s3,r3=sim(Pc,Qc); e=err(f3,Pc,Qc); print('scale',round(s3,3),'m/px; turn',round(r3,2)); print(line('all corners, fitted',e))
for t,k in (('similarity',sim),('affine',aff)):
    e=loo(k,Pc,Qc,groups=g); print(line('without one building, '+t,e))
    if t=='similarity':
        for v in dict.fromkeys(g): print('   ',v,round(float(np.mean([x for x,h in zip(e,g) if h==v])),1))
i=[j for j,v in enumerate(g) if v.startswith('Univ') or v.startswith('Se ') or v.startswith('S. J')]
fu,su,_=sim(Pc[i],Qc[i]); print(line('upper town only, fitted',err(fu,Pc[i],Qc[i])),'scale',round(su,3)); print(line('upper town, without one building',loo(sim,Pc[i],Qc[i],groups=[g[j] for j in i])))
o=[j for j in range(len(g)) if j not in i]; print('from the upper town outward:',{v:round(float(np.mean([err(fu,Pc[[j]],Qc[[j]])[0] for j in o if g[j]==v])),1) for v in dict.fromkeys(g[j] for j in o)})
