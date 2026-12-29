import sys,os,time
from orto import get
for y in ['2010','2023','1995','2004','2021','2018','2015','2012','2007']:
    for i in range(4):
        for j in range(4):
            o=f't/{y}-{i}{j}.img'; get(y,-1850+925*i,-1850+925*j,-1850+925*(i+1),-1850+925*(j+1),2,o); 
            if os.path.getsize(o)<5000: print(y,i,j,open(o,'rb').read()[:200]); os.remove(o)
            time.sleep(.3)
    print(y,'ok',flush=True)
