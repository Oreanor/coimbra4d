# OpenStreetMap as it is today over the wing to the east and south (lib/reach.ts, WING): sixteen pieces from the API 0.6, kept in library/step5-osm-2026-12-26.
#   python -I wing-fetch-osm.py      takes only the pieces that are not there yet. OpenStreetMap contributors, ODbL 1.0.
import math,os,sys,time,urllib.request
sys.stdout.reconfigure(encoding='utf8'); TO=os.path.dirname(os.path.abspath(__file__))+'/../library/step5-osm-2026-12-26/'
LNG0,LAT0=-8.4257,40.2091; C=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
deg=lambda x,z:(LNG0+x/C*360,math.degrees(2*math.atan(math.exp((0.5-(my(LAT0)+z/C))*2*math.pi))-math.pi/2))
X=[820,1820,2820]; Z=[-1500,-700,100,900,1700,2480]
BOX={f'{i}{j}':(X[i],Z[j],X[i+1],Z[j+1]) for i in range(2) for j in range(5)}
# the strips taken in at 10:30 of the same day, out to the ring road
BOX.update({'n0':(560,-2030,1820,-1500),'n1':(1820,-1760,2820,-1500),'s0':(820,2480,1820,3020),'s1':(1820,2480,2820,3020),'w0':(320,1480,820,2250),'w1':(320,2250,820,3020)})
for k,(x0,z0,x1,z1) in BOX.items():
        o=f'{TO}{k}.xml'
        if os.path.exists(o) and os.path.getsize(o)>5000: continue
        w,n=deg(x0,z0); e,s=deg(x1,z1); u=f'https://api.openstreetmap.org/api/0.6/map?bbox={w:.6f},{s:.6f},{e:.6f},{n:.6f}'
        try: b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'map-research/1.0'}),timeout=100).read(); open(o,'wb').write(b); print(k,len(b)//1024,'KB',u,flush=True)
        except Exception as x: print(k,x,getattr(x,'read',lambda:b'')()[:200],flush=True)
        time.sleep(1)
