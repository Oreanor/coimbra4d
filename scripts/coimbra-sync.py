from coimbra_remote import ssh_target
import os,sys,hashlib,subprocess,csv,json,time,base64
from pathlib import Path

# Video stays local, including when a previous transfer is resumed.
# Keep sidecar metadata and links in the catalogue.
video_extensions = set("""
 .mp4 .m4v .m4s .mov .qt .mkv .webm .avi .divx .wmv .asf .flv .f4v
 .mpg .mpeg .mpe .mpv .m1v .m2v .m2p .vob .ogv .ogm .3gp .3g2 .3gpp
 .ts .mts .m2ts .m2t .mxf .dv .dif .rm .rmvb .h264 .264 .h265 .265
 .hevc .av1 .y4m .mjpg .mjpeg .mng .mod .tod .amv .vro .m3u8 .mpd
""".split())

receiver=r"""
import os,sys,hashlib,json,shutil
from pathlib import Path
os.umask(0o077)
dest=Path.home()/'coimbra'
dest.mkdir(exist_ok=True)
assert not dest.is_symlink() and dest.stat().st_mode & 0o077==0
os.chdir(dest)
import fcntl
lock=open('sync.lock','a')
fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
Path('upload.part').unlink(missing_ok=True)
def safe(name):
 p=Path(name)
 assert p.parts[0] in ('library','sites') and '..' not in p.parts and dest in p.resolve().parents and not p.is_symlink()
 return p
s=sys.stdin.buffer
done={}
if Path('verified.jsonl').exists():
 for line in open('verified.jsonl'):
  name,n,h=json.loads(line)
  done[name]=(n,h)
for name,(n,h) in list(done.items()):
 if not safe(name).is_file() or safe(name).stat().st_size!=n:del done[name]
 else:done[name]=h
print(json.dumps(done),flush=True)
with open('verified.jsonl','a',buffering=1) as log:
 while True:
  header=s.readline()
  if not header:raise SystemExit('Interrupted')
  if header==b'END\n':break
  name,n,link=json.loads(header)
  p=safe(name)
  p.parent.mkdir(parents=True,exist_ok=True)
  tmp=Path('upload.part')
  if link:
   assert link in done
   h=done[link]
   os.link(safe(link),tmp)
  else:
   if shutil.disk_usage('.').free<n+8*1024**3:raise RuntimeError('Low disk space')
   left=n;sha=hashlib.sha256()
   with tmp.open('wb') as f:
    while left:
     b=s.read(min(left,1024*1024))
     if not b:raise EOFError
     f.write(b);sha.update(b);left-=len(b)
   h=sha.hexdigest()
   assert s.readline().strip().decode()==h,name
  assert tmp.stat().st_size==n
  tmp.replace(p)
  done[name]=h
  print(json.dumps([name,n,h]),file=log)
print('Verified',len(done),shutil.disk_usage('.').free,flush=True)
"""
os.chdir(Path(__file__).resolve().parents[1])
with open('sites/catalog/homeserver-links.tsv',encoding='utf8') as links_file:
 aliases={r['alias']:(r['target'],r['sha256_or_quality']) for r in csv.DictReader(links_file,delimiter='\t')}
files={}
resume = sys.argv[3] if len(sys.argv)==4 and sys.argv[1:3]==['--library-only','--resume-from'] else None
if not resume and sys.argv[1:] not in ([], ['--library-only']):
 raise SystemExit('Usage: coimbra-sync.py [--library-only [--resume-from PATH]]')
roots = ('library',) if '--library-only' in sys.argv else ('sites/catalog','library')
for root in roots:
 for d,dirs,names in os.walk(root,onerror=lambda e:sys.exit(str(e))):
  dirs[:]=sorted(x for x in dirs if not x.startswith('.') and x!='__pycache__')
  assert Path(d).resolve().is_relative_to(Path(root).resolve())
  for name in sorted(names):
   if name.startswith('.') or name.endswith(('.part','.pyc','.tmp')):continue
   p=Path(d)/name
   if p.suffix.lower() in video_extensions:
    if p.as_posix()==resume:
     raise SystemExit('Video stays local. Resume from a non-video file or use --library-only.')
    continue
   assert not p.is_symlink()
   files[p.as_posix()]=p.stat().st_size
print('Files',len(files),'GB',sum(files.values())/1e9,flush=True)
if resume and resume not in files:raise SystemExit('Unknown resume path')
cmd="python3 -u -c \"import base64;exec(base64.b64decode('"+base64.b64encode(receiver.encode()).decode()+"'))\""
proc=subprocess.Popen(['ssh','-T','-o','BatchMode=yes','-o','ServerAliveInterval=20',ssh_target(),cmd],stdin=subprocess.PIPE,stdout=subprocess.PIPE,bufsize=1024*1024)
w=proc.stdin
done=json.loads(proc.stdout.readline())
t=time.monotonic();last=t;total=0;links=0
for name in sorted(files,key=lambda k:k in aliases):
 if name==resume:resume=None
 if resume and name in done:continue
 if name in done:
  with open(name,'rb') as current:
   if hashlib.file_digest(current,'sha256').hexdigest()==done[name]:continue
 n=files[name];link=''
 if name in aliases:
  target,h=aliases[name]
  if h!='quality' and done.get(target)==h and files.get(target)==n:
   with open(name,'rb') as f:
    if hashlib.file_digest(f,'sha256').hexdigest()==h:link=target
 snapshot=Path(name).read_bytes() if not link and n<64000000 else None
 if snapshot is not None:n=len(snapshot)
 w.write((json.dumps([name,n,link])+'\n').encode())
 if link:links+=1
 else:
  sha=hashlib.sha256()
  import io
  with (io.BytesIO(snapshot) if snapshot is not None else open(name,'rb')) as f:
   left=n
   while left:
    b=f.read(min(1024*1024,left))
    if not b:raise EOFError(name)
    sha.update(b);w.write(b);left-=len(b)
   assert not f.read(1),name
  h=sha.hexdigest();w.write((h+'\n').encode());total+=n
 done[name]=h
 now=time.monotonic()
 if now-last>45:
  print(len(done),round(total/1e9,2),'GB',round(total/1e6/(now-t),1),'MB/s',flush=True);last=now
w.write(b'END\n');w.close()
print(proc.stdout.read().decode(),links,total)
sys.exit(proc.wait())

