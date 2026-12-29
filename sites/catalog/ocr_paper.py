"""Recreate O Conimbricense OCR. Requires Pillow, tesserocr and por.traineddata."""
from pathlib import Path
import re,sys,json,csv,hashlib
H=Path(__file__).resolve().parent;D=H.parent;T=D.parent/'tmp'
R=D.parent/'library'
from PIL import Image,ImageOps
import os,time,threading,concurrent.futures as cf
os.environ['OMP_THREAD_LIMIT']='1'
model=Path(os.environ.get('PAPER_TESSDATA',str(T/'news-deps')))
sys.path.insert(0,str(T/'news-deps'))
from tesserocr import PyTessBaseAPI,PSM
from PIL import ImageFilter
out=T/'news-ocr';out.mkdir(parents=True,exist_ok=True)
tls=threading.local()
def task(p):
 target=out/(p.parent.name+'-'+p.stem+'.json')
 if target.exists():return
 if not hasattr(tls,'api'):tls.api=PyTessBaseAPI(path=str(model.resolve()),lang='por',psm=PSM.AUTO)
 api=tls.api
 im=Image.open(p).convert('L')
 whole=target.stem in ('1888-p0208','1890-p0001','1890-p0002')
 parts=2 if im.width>im.height and not whole else 1
 scale=2 if parts==2 else 1.35
 data=[]
 for i in range(parts):
  split={'1884-p0020':880,'1885-p0180':823,'1888-p0145':869}.get(target.stem,im.width//2)
  x=split if i else 0
  right=im.width if parts==1 or i else split
  crop=im.crop((x,0,right,im.height))
  crop=crop.resize((int(crop.width*scale),int(im.height*scale)),Image.Resampling.BICUBIC)
  crop=crop.filter(ImageFilter.UnsharpMask(2,155,3))
  api.SetImage(crop);api.SetSourceResolution(300)
  for line in api.GetTSVText(0).splitlines():
   a=line.split('\t',11)
   if len(a)!=12 or not a[11].strip():continue
   b,c,d,e=map(int,a[6:10])
   data.append([i,a[2]+'.'+a[3]+'.'+a[4],x+round(b/scale),round(c/scale),round(d/scale),round(e/scale),int(float(a[10])),a[11].strip()])
  api.Clear()
 tmp=target.with_suffix('.partial')
 tmp.write_text(json.dumps(data,ensure_ascii=False),'utf8');tmp.replace(target)
 return (target.name,len(data),round(sum(r[6] for r in data)/max(len(data),1)))
if __name__=='__main__':
 start=time.time()
 paths=sorted(R.glob('*/newspapers/old/conimbricense/????/p*.jpg'),key=lambda p:(p.parent.name,p.name))
 assert paths
 paths=[p for p in paths if p.parts[-2:]!=('1879','p0004.jpg') and not (out/(p.parent.name+'-'+p.stem+'.json')).exists()]
 assert len(set(p.parts[-2:] for p in paths))==len(paths)
 print('pending',len(paths),flush=True)

 failed=[]
 with cf.ThreadPoolExecutor(int(os.environ.get('PAPER_JOBS',3))) as pool:
  jobs={pool.submit(task,p):p for p in paths}
  for i,future in enumerate(cf.as_completed(jobs),1):
   try:q=future.result()
   except Exception as exc:
    failed.append(jobs[future])
    print('ERROR',jobs[future],repr(exc),flush=True)
    continue
   if i<=8 or i%20==0:print(i,q,round(time.time()-start),flush=True)
 if failed:raise SystemExit(f'Failed to read {len(failed)} scans')

