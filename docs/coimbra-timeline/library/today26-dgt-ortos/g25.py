import urllib.request,math,sys,os,time
LAT0=40.2091;LNG0=-8.4257;K=math.cos(math.radians(LAT0)); X0=LNG0*20037508.342789244/180; Y0=math.log(math.tan(math.pi/4+math.radians(LAT0)/2))*6378137
CR='http://www.opengis.net/def/crs/EPSG/0/3857'
def get(x0,z0,x1,z1,px,o,col='ortos2025-rgb'):
    b=(X0+x0/K,Y0-z1/K,X0+x1/K,Y0-z0/K); w,h=int((x1-x0)*px),int((z1-z0)*px)
    u=f'https://ogcapi.dgterritorio.gov.pt/collections/{col}/map?f=png&bbox={b[0]:.2f},{b[1]:.2f},{b[2]:.2f},{b[3]:.2f}&bbox-crs={CR}&crs={CR}&width={w}&height={h}'
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'coimbra-research/1.0'}),timeout=50).read(); open(o,'wb').write(r); return len(r)
if __name__=='__main__':
    if sys.argv[1]=='t': print(get(1100,430,1300,630,2,'o/t25.png')); sys.exit()
    for i in range(4):
        for j in range(4):
            o=f't/2025-{i}{j}.img'
            if os.path.exists(o): continue
            try: print(i,j,get(-1850+925*i,-1850+925*j,-1850+925*(i+1),-1850+925*(j+1),2,o),flush=True)
            except Exception as e: print(i,j,e,flush=True)
            time.sleep(1)
    print('2025 done')
