import math,subprocess,sys,os
C0=math.cos(math.radians(40.2091)); R=20037508.342789244
X0=-8.4257/180*R; Y0=math.log(math.tan(math.pi/4+math.radians(40.2091)/2))/math.pi*R
L={'2010':('https://cartografia.dgterritorio.gov.pt/wms/ortos2010','Ortos2010-RGB'),'2012':('https://cartografia.dgterritorio.gov.pt/wms/ortos2012','Ortos2012-RGB'),'2015':('https://cartografia.dgterritorio.gov.pt/wms/ortos2015','Ortos2015-RGB'),'2018':('https://cartografia.dgterritorio.gov.pt/ortos2018/service','Ortos2018-RGB'),'2021':('https://cartografia.dgterritorio.gov.pt/wms/ortos2021','Ortos2021-RGB'),'2023':('https://ortos.dgterritorio.gov.pt/wms/ortosat2023','ortoSat2023-CorVerdadeira'),'1995':('https://cartografia.dgterritorio.gov.pt/wms/ortos1995','Ortos1995-FalsaCor'),'2004':('https://cartografia.dgterritorio.gov.pt/wms/ortos2004-2006','Ortos2004-2006-RGB'),'2007':('https://cartografia.dgterritorio.gov.pt/wms/ortos2007','Ortos2007-RGB')}
def get(y,x0,z0,x1,z1,px,out):
    u,l=L[y]; w=round((x1-x0)*px); h=round((z1-z0)*px); b=[X0+x0/C0,Y0-z1/C0,X0+x1/C0,Y0-z0/C0]
    if not os.path.exists(out) or os.path.getsize(out)<5000:
        subprocess.run(['curl','-s','-m','50','-o',out,f'{u}?service=WMS&request=GetMap&version=1.3.0&layers={l}&styles=&crs=EPSG:3857&bbox={",".join(f"{v:.2f}" for v in b)}&width={w}&height={h}&format={"image/png" if y=="2018" else "image/jpeg"}'])
    return out
if __name__=='__main__': print(get(sys.argv[1],*map(float,sys.argv[2:7]),sys.argv[7]),os.path.getsize(sys.argv[7]))
