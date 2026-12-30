from coimbra_remote import ssh_target
import subprocess,pathlib,hashlib,base64,urllib.request as u,json
root=pathlib.Path(__file__).resolve().parents[1]
url,user,pw=(pathlib.Path.home()/'Documents/Coimbra-access.txt').read_text().splitlines()
url=url.split('?')[0]
def read(path):
 req=u.Request(u.urljoin(url,path),headers={'Authorization':'Basic '+base64.b64encode((user+':'+pw).encode()).decode()})
 return u.urlopen(req,timeout=60).read()
def send(name):
 data=(root/name).read_bytes()
 digest=hashlib.sha256(data).hexdigest()
 cmd="""set -eu
cd ~/coimbra
exec 8>>sync.lock
flock -w 30 8
mkdir -p PARENT
cat > NAME.ptupload
test "$(sha256sum NAME.ptupload | cut -d' ' -f1)" = DIGEST
chmod 600 NAME.ptupload
mv NAME.ptupload NAME
echo 'RECORD' >> verified.jsonl
""".replace('RECORD',json.dumps([name,len(data),digest])).replace('PARENT',str(pathlib.PurePosixPath(name).parent)).replace('NAME',name).replace('DIGEST',digest)
 subprocess.run(['ssh','-o','BatchMode=yes','-o','ConnectTimeout=10',ssh_target(),cmd],input=data,check=True,creationflags=subprocess.CREATE_NO_WINDOW)
 assert read('../../'+name)==data
 print(name,len(data))
if __name__=='__main__':
 import sys
 if '--initial' in sys.argv:
  for f in ['sites/architecture/photos/photos.js','sites/catalog/notes-pt.js','sites/catalog/usage.js','sites/catalog/usage.html']:send(f)
 else:
  subprocess.run([sys.executable,str(root/'scripts/build-notes-pt.py')],check=True,creationflags=subprocess.CREATE_NO_WINDOW)
  if read('notes-pt.js')!=(root/'sites/catalog/notes-pt.js').read_bytes():send('sites/catalog/notes-pt.js')
