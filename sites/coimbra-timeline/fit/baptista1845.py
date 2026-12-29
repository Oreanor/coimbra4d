# The plan of 1845 (Isidoro Emilio Baptista) laid on our metres, by thirteen places that still stand or are surveyed, and what is read off it:
# both banks, the old bridge with its round place, the sites of the three drowned convents and the quays. The copy bears a watermark: it is measured, not shown.
# A place the fit has not seen comes out 6-13 m off by the river and on the hill, 20-27 m off along Sofia, 60 m at the north-west corner.
import json
import numpy as np
PAIRS={'manga':((1126.7,478),(-174.7,-241.8)),'artes':((1281.7,705),(209,-44)),'santa-ana':((1375,1060),(608,416)),'seminary':((1186.7,1201.7),(420,762)),
 'botanic-fountain':((1250.7,967.3),(363,369)),'carmo':((1045,311.7),(-392,-461)),'espirito-santo':((1056.7,346.7),(-352,-388)),'sao-tomas':((986.7,198),(-555,-572)),
 'sao-francisco':((508,792),(-893,639)),'santa-cruz-cloister':((1094,468),(-220,-233)),'se-nova-cloister':((1241.7,673),(121,-67)),'quay-by-the-bridge':((907,688),(-359,213)),
 'santa-clara-velha':((617.5,884),(-656,705.2))}
def tps(P,Q,lam):
    n=len(P); s=100.; X=P/s; d=np.hypot(*(X[:,None]-X[None]).transpose(2,0,1)); K=np.where(d>0,d*d*np.log(np.maximum(d,1e-9)),0)+lam*np.eye(n); A=np.c_[np.ones(n),X]; L=np.block([[K,A],[A.T,np.zeros((3,3))]]); W=np.linalg.solve(L,np.r_[Q,np.zeros((3,2))])
    def g(p):
        p=np.atleast_2d(np.asarray(p,float))/s; d=np.hypot(*(p[:,None]-X[None]).transpose(2,0,1)); return np.where(d>0,d*d*np.log(np.maximum(d,1e-9)),0)@W[:n]+np.c_[np.ones(len(p)),p]@W[n:]
    return g

P=np.array([p for p,_ in PAIRS.values()],float); Q=np.array([q for _,q in PAIRS.values()],float); f=tps(P,Q,0.02)
LINES={
 'left bank':[(611,300),(625,350),(637,400),(650,450),(664,500),(674,550),(683,600),(692,650),(699,700),(711,750),(727,800),(745,850),(757,900),(774,950),(788,1000),(797,1050),(804,1100),(806,1150),(802,1200),(797,1230)],
 'right bank':[(705,30),(722,80),(733,130),(745,170),(757,210),(768,250),(780,300),(795,350),(799,385),(803,440),(815,480),(825,515),(850,570),(880,620),(900,660),(907,688),(920,705),(928,740),(921,765),(922,800),(928,850),(932,900),(936,960),(940,990),(938,1040),(942,1110),(940,1130),(936,1180),(932,1230)],
 'bridge':[(907,688),(823,742),(739,797)],'causeway':[(739,797),(675,818),(622,838)]}
PLACES={'round place O':(739,797),'old Sao Francisco (words)':(735,765),'old Santa Ana (words)':(765,820),'Sao Domingos, ruins of the tower':(872,334),'Sao Domingos (words)':(895,352),
 'Cais das Olarias':(798,362),'Porto dos Cordoeiros':(777,275),'Porto de Santa Justa':(764,210),'Cais das Ameias':(840,535),'Cais do Cerieiro':(890,727),'Porto dos Bentos':(938,975),'Porto do Seminario':(941,1125),'Rua das Parreiras at the water':(790,1000)}
R=lambda L:[[round(float(v),1) for v in q] for q in f(np.array(L,float))]
if __name__=='__main__':
    out={'plan':'library/owner-2026-12-25/plans/plans-1845-baptista-whole-plan.jpg','lines':{k:R(v) for k,v in LINES.items()},'places':{k:R([v])[0] for k,v in PLACES.items()}}
    json.dump(out,open(__file__.replace('.py','.json'),'w',encoding='utf8'),ensure_ascii=False,indent=1)
    for k,v in out['places'].items(): print(k,v)
