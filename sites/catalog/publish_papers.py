"""Refresh only O Conimbricense in the existing offline atlas after tags.py."""
from pathlib import Path
import csv,json
H=Path(__file__).resolve().parent

def read(path):
 with (H/path).open(encoding='utf-8-sig',newline='') as f:
  return {r['path']:r for r in csv.DictReader(f,delimiter='\t') if '/old/conimbricense/' in r['path']}

def main():
 papers=read('news/index.tsv')
 tags=read('tags.tsv')
 atlas=H/'data.js'
 original=atlas.read_bytes()
 lines=original.decode('utf-8').splitlines(keepends=True)
 seen=set()
 changed=0
 for i,line in enumerate(lines):
  if '/old/conimbricense/' not in line:continue
  content=line.rstrip('\r\n,')
  item=json.loads(content)
  path=item[2]
  if path not in papers:continue
  assert item[0]=='Сканы периодики' and path not in seen and (H.parent/path).is_file(),path
  seen.add(path)
  tag=tags[path]
  assert tag['kind']=='газета' and tag['scope'] and tag['themes'],path
  if item[4]!=tag['objects'] or item[7:9]!=[tag['period']]*2:
   item[4]=tag['objects']
   item[7:9]=[tag['period']]*2
   lines[i]=json.dumps(item,ensure_ascii=False,separators=(',',':'))+line[len(content):]
   changed+=1
 assert seen==set(papers),list(set(papers)-seen)[:3]
 if changed:
  out=atlas.with_suffix('.papers.tmp')
  out.write_bytes(''.join(lines).encode('utf-8'))
  assert atlas.read_bytes()==original,'Atlas changed during update. Rerun against the new version.'
  out.replace(atlas)
 print('Newspaper records checked',len(seen),'updated',changed)
if __name__=='__main__':main()
