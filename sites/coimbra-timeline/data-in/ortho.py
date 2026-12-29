# One place in DGT's open aerial photographs, year by year: a house that is missing in one and stands in the next is dated by the pair.
#   python -I ortho.py <x> <z> <half width, m> ortos1995-irg,ortos2004-2006-rgb,ortos2007-rgb,ortos2010-rgb,ortos2012-rgb,ortos2015-rgb,ortos2018-rgb,ortos-rgb,ortos2025-rgb out.png
# Metres from the forum, z south. ortos-rgb is OrtoSat 2023. Direção-Geral do Território; terms differ by year, see STUDY.md. The service wants EPSG:3763 boxes; with degrees it answers 500.
import urllib.request,math,sys,io,time
from PIL import Image,ImageDraw
sys.stdout.reconfigure(encoding='utf8'); D='C:/work/coimbra/sites/coimbra-timeline/'
exec(open(D+'data-in/census.py',encoding='utf8').read().split('def rings')[0].replace('__file__','"x"'))
_s=open(D+'data-in/built_up.py',encoding='utf8').read(); _i=_s.index('def fwd'); exec(_s[_i:_s.index('im=np.asarray')])
CR='http://www.opengis.net/def/crs/EPSG/0/3763'
def take(col,x,z,R,px):
    E,N=fwd(*unm(x,z)); u=f'https://ogcapi.dgterritorio.gov.pt/collections/{col}/map?f=png&bbox={E-R:.1f},{N-R:.1f},{E+R:.1f},{N+R:.1f}&bbox-crs={CR}&crs={CR}&width={px}&height={px}'
    r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'coimbra-research/1.0'}),timeout=25); return Image.open(io.BytesIO(r.read())).convert('RGB')
if __name__=='__main__':
    x,z,R=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]); cols=sys.argv[4].split(','); W=Image.new('RGB',(500*min(3,len(cols)),500*((len(cols)+2)//3))); t0=time.time()
    for i,c in enumerate(cols):
        try: im=take(c,x,z,R,500)
        except Exception as ex: print(c,ex); continue
        ImageDraw.Draw(im).text((6,6),c,fill='red'); W.paste(im,(i%3*500,i//3*500)); print(c,round(time.time()-t0,1))
    W.save(sys.argv[5])
