import math
def cam(lat,lon,h,p,fov):return((lon+8.427591)*85020-160.8,485.95-(lat-40.204734)*111050,math.radians(h),math.radians(p),426.5/math.tan(math.radians(fov)/2))
def ray(c,px,py):
    x,z,h,p,f=c;r=(px-640)/f;u=(426.5-py)/f
    fwd=math.cos(p)-u*math.sin(p);up=math.sin(p)+u*math.cos(p)
    dx=math.sin(h)*fwd+math.cos(h)*r;dz=-math.cos(h)*fwd+math.sin(h)*r
    return dx,up,dz
def hit(c,px,py,a,b,out=0):
    # vertical plane through a-b shifted towards the camera by out; gives metres along, height over camera
    dx,up,dz=ray(c,px,py);L=math.hypot(b[0]-a[0],b[1]-a[1]);ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;n=(uz,-ux)
    s=(c[0]-a[0])*n[0]+(c[1]-a[1])*n[1]
    if s<0:n=(-n[0],-n[1]);s=-s
    t=(s-out)/-(dx*n[0]+dz*n[1]);X,Z=c[0]+dx*t,c[1]+dz*t
    return round((X-a[0])*ux+(Z-a[1])*uz,2),round(up*t,2)
if __name__=='__main__':
    T=((654,127.6),(572.3,214.2))
    for nm,c,P in[('A',cam(40.2078479,-8.4182704,92,16,50),{'foot':(560,800),'walltop L':(640,432),'ped L':(419,470),'ped R':(533,445),'booth BL':(387,420),'booth BR':(500,385),'sill L':(387,315),'sill R':(500,278),'win top L':(390,262),'win top R':(495,212),'roof L':(330,235),'roof R':(447,150)}),
      ('B',cam(40.2073624,-8.4189139,110,12,60),{'foot':(500,690),'walltop':(480,372),'walltop R':(760,335),'ped L':(558,348),'ped R':(700,330),'booth BL':(540,298),'booth BR':(686,272),'sill L':(540,200),'sill R':(686,177),'win top L':(540,145),'win top R':(683,113),'roof L':(492,97),'roof R':(675,45)})]:
        print(nm,[round(v,1) for v in c[:2]]);
        for k,(x,y) in P.items():print('  ',k,hit(c,x,y,*T,0.35+(.35 if('booth'in k or'sill'in k or'win'in k)else .9 if'roof'in k else 0)))
    S=((661.7,333.9),(702.3,296.4))
    c=cam(40.2061189,-8.4177389,270,12,80);print('C')
    for k,(x,y) in {'foot':(660,625),'foot2':(800,665),'walltop L':(640,415),'walltop R':(830,362),'base L':(662,450),'base R':(797,428),'sill L':(672,370),'sill R':(760,342),'top L':(657,300),'top R':(742,258),'roof L':(629,303),'roof R':(776,222)}.items():print('  ',k,hit(c,x,y,*S,0.35+(.2 if'top'in k and'wall'not in k else .6 if'roof'in k else 0)))
    F=((577.9,344.6),(650,338.44))
    c=cam(40.2059754,-8.4182918,0,10,70);print('D')
    for k,(x,y) in {'foot':(800,675),'cope R':(1000,470),'cope L':(550,508),'body L':(722,300),'body R':(893,300),'body foot L':(737,550),'body foot R':(887,552),'sill L':(722,268),'sill R':(880,275),'top L':(728,152),'top R':(884,158),'roof L':(676,135),'roof R':(934,148),'rooftop L':(676,120)}.items():print('  ',k,hit(c,x,y,*F,0.28+(.2 if k in('top L','top R')else .6 if'roof'in k else 0)))
    U=((750.3,196.8),(758.5,186.8))
    c=cam(40.2069801,-8.4170053,18,10,50);print("K",[round(v,1)for v in c[:2]])
    for k,p in{'L':(676,480),'R':(760,483),'base':(715,523)}.items():
        d=ray(c,*p);h=math.hypot(d[0],d[2]);print('  ',k,round(math.degrees(math.atan2(d[0],-d[2]))%360,1),'up per m',round(d[1]/h,3))
    c=cam(40.2075199,-8.4165489,225,10,50);print("K2",[round(v,1)for v in c[:2]])
    for k,p in{'L':(765,345),'corner':(785,302),'R':(930,302),'sillcorner':(795,420)}.items():
        d=ray(c,*p);h=math.hypot(d[0],d[2]);print('  ',k,round(math.degrees(math.atan2(d[0],-d[2]))%360,1),'up per m',round(d[1]/h,3))
    c=cam(40.2081147,-8.4175249,162,33,45);print("G",[round(v,1)for v in c[:2]])
    for k,p in{'roof L':(425,213),'roof near':(547,88),'roof R':(714,190),'body near bottom':(550,270),'body L':(470,345),'body R':(665,345),'wall top':(590,350),'low roof R':(763,283),'low roof L':(425,315),'win top near':(560,155)}.items():
        d=ray(c,*p);h=math.hypot(d[0],d[2]);print('  ',k,round(math.degrees(math.atan2(d[0],-d[2]))%360,1),'up per m',round(d[1]/h,3))
    c=cam(40.2081246,-8.417554,162,33,75);print("G 2020",[round(v,1)for v in c[:2]])
    for k,p in{'L':(519,385),'R':(583,385),'top':(551,364),'bottom':(530,420),'apron L':(490,415),'apron bottom':(530,408)}.items():
        d=ray(c,*p);h=math.hypot(d[0],d[2]);print('  ',k,round(math.degrees(math.atan2(d[0],-d[2]))%360,1),'up per m',round(d[1]/h,3))
