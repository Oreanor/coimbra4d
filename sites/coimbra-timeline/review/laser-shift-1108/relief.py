import numpy as np
W=5200;G=np.memmap('node_modules/.cache/coimbra-lidar/ground.bin','<u2',mode='r').reshape(-1,W)
for X0,X1,Z0,Z1 in((-400,-200,-200,0),(-400,-200,-400,-200),(-200,0,0,200),(-700,-500,500,700),(-1850,1850,-1850,1850)):
    g=np.array(G[Z0+2999:Z1+3002,X0+2199:X1+2202],float)/100
    a=g[1:-1,1:-1]; u,v=.595,.514
    # the shifted ground at a cell is the old one .595 m west and .514 m south of it
    q=[(a,(1-u)*(1-v)),(g[1:-1,:-2],u*(1-v)),(g[2:,1:-1],(1-u)*v),(g[2:,:-2],u*v)]
    ok=np.all([k>0 for k,_ in q],0); d=np.abs(sum(k*w for k,w in q)-a)[ok]; flat=d[:]
    print(X0,X1,Z0,Z1,'клеток',ok.sum(),'медиана %.2f'%np.median(d),'90 %% %.2f'%np.percentile(d,90),'99 %% %.2f'%np.percentile(d,99),'больше 0,5 м: %.1f %%'%(100*(d>.5).mean()))
