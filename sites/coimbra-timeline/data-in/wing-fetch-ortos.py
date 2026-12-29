# The State's air photos over the wing, the same squares as library/today26-dgt-ortos goes on with: <year>-<i><j>.img, 925 m from x=-1850+925i, z=-1850+925j, 2 px a metre.
#   python -I wing-fetch-ortos.py [year ...]     takes what is not there yet. Direcao-Geral do Territorio, CC BY 4.0 (2018: open data without conditions).
import math,os,sys,time,urllib.request
sys.stdout.reconfigure(encoding='utf8'); TO=os.path.dirname(os.path.abspath(__file__))+'/../library/step5-dgt-ortos/'
C0=math.cos(math.radians(40.2091)); R=20037508.342789244; X0=-8.4257/180*R; Y0=math.log(math.tan(math.pi/4+math.radians(40.2091)/2))/math.pi*R; W='https://cartografia.dgterritorio.gov.pt/wms/'
L={'1995':(W+'ortos1995','Ortos1995-FalsaCor'),'2004':(W+'ortos2004-2006','Ortos2004-2006-RGB'),'2007':(W+'ortos2007','Ortos2007-RGB'),'2018':('https://cartografia.dgterritorio.gov.pt/ortos2018/service','Ortos2018-RGB'),'2021':(W+'ortos2021','Ortos2021-RGB'),'2023':('https://ortos.dgterritorio.gov.pt/wms/ortosat2023','ortoSat2023-CorVerdadeira'),'2025':None}
SQ=[(2,4),(3,4),(4,0),(4,1),(4,2),(4,3),(4,4),(2,-1),(3,-1),(2,5),(3,5),(4,5)]; ask=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-research/1.0'}),timeout=90).read()
for y in sys.argv[1:] or L:
    for i,j in SQ:
        o=f'{TO}{y}-{i}{j}.img'
        if os.path.exists(o) and os.path.getsize(o)>5000: continue
        x0,z0=-1850+925*i,-1850+925*j; b=[X0+x0/C0,Y0-(z0+925)/C0,X0+(x0+925)/C0,Y0-z0/C0]; bb=','.join(f'{v:.2f}' for v in b)
        if L[y]: u,l=L[y]; q=f'{u}?service=WMS&request=GetMap&version=1.3.0&layers={l}&styles=&crs=EPSG:3857&bbox={bb}&width=1850&height=1850&format={"image/png" if y=="2018" else "image/jpeg"}'
        else: cr='http://www.opengis.net/def/crs/EPSG/0/3857'; q=f'https://ogcapi.dgterritorio.gov.pt/collections/ortos2025-rgb/map?f=png&bbox={bb}&bbox-crs={cr}&crs={cr}&width=1850&height=1850'
        for t in range(3):
            try:
                d=ask(q)
                if len(d)<5000: raise ValueError(d[:150])
                open(o,'wb').write(d); print(y,i,j,len(d)//1024,'KB',flush=True); break
            except Exception as e: print(y,i,j,'try',t,str(e)[:150],flush=True); time.sleep(3)
        time.sleep(.5)
print('done')
