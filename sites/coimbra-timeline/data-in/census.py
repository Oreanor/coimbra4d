# Census blocks of Coimbra (INE, BGRI 2011 and 2021) in metres from the forum, those within 1.8 km: how many buildings of each age and height.
# python -I census.py  ->  census-blocks.json
import sqlite3,struct,math,json,os,sys
sys.stdout.reconfigure(encoding='utf8'); H=os.path.dirname(os.path.abspath(__file__)); L=H+'/../library/'
LNG0,LAT0=-8.4257,40.2091; C=40075016.7*math.cos(math.radians(LAT0)); my=lambda a:0.5-math.log(math.tan(math.pi/4+math.radians(a)/2))/(2*math.pi)
a=6378137.0; f=1/298.257222101; e2=f*(2-f); ep=e2/(1-e2); lat0=math.radians(39+40/60+5.73/3600); lon0=math.radians(-(8+7/60+59.19/3600))
arc=lambda p:a*((1-e2/4-3*e2**2/64-5*e2**3/256)*p-(3*e2/8+3*e2**2/32+45*e2**3/1024)*math.sin(2*p)+(15*e2**2/256+45*e2**3/1024)*math.sin(4*p)-(35*e2**3/3072)*math.sin(6*p))
def back(E,N): # PT-TM06/ETRS89 (EPSG 3763) to degrees
    M=arc(lat0)+N; mu=M/(a*(1-e2/4-3*e2**2/64-5*e2**3/256)); e1=(1-math.sqrt(1-e2))/(1+math.sqrt(1-e2))
    p=mu+(3*e1/2-27*e1**3/32)*math.sin(2*mu)+(21*e1**2/16-55*e1**4/32)*math.sin(4*mu)+(151*e1**3/96)*math.sin(6*mu)
    c=ep*math.cos(p)**2; t=math.tan(p)**2; n=a/math.sqrt(1-e2*math.sin(p)**2); r=a*(1-e2)/(1-e2*math.sin(p)**2)**1.5; d=E/n
    lat=p-(n*math.tan(p)/r)*(d*d/2-(5+3*t+10*c-4*c*c-9*ep)*d**4/24); lon=lon0+(d-(1+2*t+c)*d**3/6+(5-2*c+28*t-3*c*c+8*ep+24*t*t)*d**5/120)/math.cos(p)
    return math.degrees(lon),math.degrees(lat)
def m(E,N): x,y=back(E,N); return round((x-LNG0)/360*C,1),round((my(y)-my(LAT0))*C,1)
def rings(b):
    env=[0,32,48,48,64][(b[3]>>1)&7]; o=[8+env]; out=[]
    def geom():
        en='<' if b[o[0]] else '>'; t=struct.unpack_from(en+'I',b,o[0]+1)[0]; o[0]+=5; dim=2+(t//1000 in(1,2))+2*(t//1000==3)+(1 if t&0x80000000 else 0); t=(t&0xffff)%1000; n=struct.unpack_from(en+'I',b,o[0])[0]; o[0]+=4
        if t==6: [geom() for _ in range(n)]; return
        for k in range(n):
            q=struct.unpack_from(en+'I',b,o[0])[0]; o[0]+=4; v=struct.unpack_from(f'{en}{q*dim}d',b,o[0]); o[0]+=8*dim*q
            out.append((k==0,[m(v[i*dim],v[i*dim+1]) for i in range(q)]))
    geom(); return out
E11=[('ANTES_1919',1919),('1919A1945',1945),('1946A1960',1960),('1961A1970',1970),('1971A1980',1980),('1981A1990',1990),('1991A1995',1995),('1996A2000',2000),('2001A2005',2005),('2006A2011',2011)]
E21=[('ANTES_1945',1945),('1946_1980',1980),('1981_2000',2000),('2001_2010',2010),('2011_2021',2021)]
res={'note':'INE, BGRI 2011 and 2021, municipality 0603; rings in metres from the forum (x east, z south); ages: number of buildings built up to the year named and after the one before; floors 2011: 1-2, 3-4, 5+; 2021: 1-2, 3+','until2011':[y for _,y in E11],'until2021':[y for _,y in E21]}
for y,E,geo,idc,fl in ((2011,E11,'Shape','BGRI11',['N_EDIFICIOS_1OU2_PISOS','N_EDIFICIOS_3OU4_PISOS','F_N_EDIFICIOS_5OU_MAIS_PISOS']),(2021,E21,'geom','BGRI2021',['N_EDIFICIOS_1_OU_2_PISOS','N_EDIFICIOS_3_OU_MAIS_PISOS'])):
    c=sqlite3.connect(f'{L}ine-bgri-{y}/BGRI{y}_0603.gpkg'); q=[idc,geo,'N_EDIFICIOS_CLASSICOS']+['N_EDIFICIOS_CONSTR_'+k for k,_ in E]+fl; B=[]
    for r in c.execute('select '+','.join(q)+f' from BGRI{y}_0603'):
        if r[1] is None: continue
        g=rings(r[1]); p=g[0][1]
        if min(math.hypot(*v) for v in p)>1800: continue
        B.append({'id':str(r[0]),'n':int(r[2] or 0),'ages':[int(v or 0) for v in r[3:3+len(E)]],'floors':[int(v or 0) for v in r[3+len(E):]],'rings':[v for _,v in g]})
    res[f'blocks{y}']=B; print(y,len(B),'blocks,',sum(b['n'] for b in B),'buildings;',dict(zip([k for _,k in E],[sum(b['ages'][i] for b in B) for i in range(len(E))])),'floors',[sum(b['floors'][i] for b in B) for i in range(len(fl))])
json.dump(res,open(H+'/census-blocks.json','w',encoding='utf8'),separators=(',',':'),ensure_ascii=False)
