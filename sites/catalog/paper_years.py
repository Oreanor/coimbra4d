"""Shard the newspaper by binding year. Keep one search result per distinct image."""
import sys,json,time,gzip,shutil,csv,hashlib
from collections import defaultdict,Counter
from pathlib import Path
from newspapers import H,N,T,D,read,render,tsv
P='/newspapers/old/conimbricense/'
dupe='1879/p0004.jpg'
original='1877/p0170.jpg'
def inventory():
 years={r['year']:r['url'] for r in read(H/'series-28.tsv') if r['series']=='O Conimbricense'}
 urls={r['path']:r['url'] for r in read(H/'downloads-28.tsv')}
 files={r['path']:r['sha256'] for r in read(H/'files.tsv') if P in r['path'] and r['path'].endswith('.jpg')}
 root=D.parent/'library'
 disk={'../library/'+p.relative_to(root).as_posix() for p in root.glob('*/newspapers/old/conimbricense/????/p*.jpg')}
 assert set(files)==disk,sorted(set(files)^disk)[:6]
 paths={p.split(P)[1]:p for p in files}
 assert len(paths)==len(files)
 assert files[paths[dupe]]==files[paths[original]]==hashlib.sha256((D/paths[dupe]).read_bytes()).hexdigest()
 del files[paths[dupe]]
 assert len(files)==len(set(files.values()))
 groups=defaultdict(list)
 for path,sha in sorted(files.items(),key=lambda item:item[0][-14:]):
  year=path[-14:-10]
  groups[year].append(dict(path=path,id=year+'-'+Path(path).stem,sha256=sha,url=urls.get(path) or years[year]))
 return groups
def summary(d):
 return json.loads((d/'summary.js').read_text('utf8').removeprefix('window.paperYear=').strip().rstrip(';'))
def combine(groups,root=N):
 years=sorted(groups)
 meta={'names':{},'years':{},'count':0}
 dirs=[root/'years'/y for y in years]
 low=[];stats=[];scopes=Counter()
 for y,d in zip(years,dirs):
  year=summary(d)
  meta['names'].update(year['names']);meta['years'][y]=year['pages']
  rows=read(d/'index.tsv');pg=read(d/'contents.tsv')
  assert [r['path'] for r in rows]==[x['path'] for x in groups[y]],y
  assert [p[0] for p in year['pages']]==sorted(p[0] for p in year['pages'])
  assert all((root/'text'/(x['id']+'.txt')).is_file() for x in groups[y])
  meta['count']+=len(rows)
  for p in pg:
   if int(p['words'])<80 or int(p['confidence'])<30:low.append(list(p.values())[:5])
  counts=Counter(k for r in rows for k in r['scope'].split());scopes.update(counts)
  stats.append([y,len(rows),len(pg),sum(int(p['words'])>0 for p in pg),sum(int(r['words']) for r in rows),sum(bool(r['themes']) for r in rows),sum(bool(r['objects']) for r in rows),sum(bool(r['places']) for r in rows),*[counts[k] for k in 'coimbra conimbriga centro portugal other unknown'.split()]])
 for name in ('contents.tsv','index.tsv','evidence.tsv'):
  out=root/name
  if name=='evidence.tsv':out=out.with_suffix('.tsv.gz')
  tmp=out.with_suffix('.building')
  with (gzip.open(tmp,'wb',compresslevel=2) if out.suffix=='.gz' else tmp.open('wb')) as target:
   for j,d in enumerate(dirs):
    with (d/name).open('rb') as f:
     if j:f.readline()
     shutil.copyfileobj(f,target)
  tmp.replace(out)
 tsv(root/'years.tsv','year scans sides text_sides tokens with_topics with_objects with_places coimbra conimbriga centro portugal other unknown',stats)
 tsv(root/'review.tsv','path side lines words confidence',low)
 tmp=root/'summary.tmp'
 tmp.write_text('window.paperArchive='+json.dumps(meta,ensure_ascii=False,separators=(',',':'))+';\n','utf8')
 tmp.replace(root/'catalog.js')
 tmp=root/'bindings.tmp'
 tmp.write_text('window.paperBindings='+json.dumps(years)+';\n','utf8')
 tmp.replace(root/'bindings.js')
 print('indexed',meta['count'],'years',len(years),'review',len(low),scopes,flush=True)
def main():
 groups=inventory()
 if '--combine' in sys.argv:
  combine(groups);return
 if '--test' in sys.argv:
  root=H.parent.parent/'tmp/year-test'
  sub={y:[r for r in groups[y] if (T/(r['id']+'.json')).exists()][:5] for y in ('1854','1899')}
  for y,rows in sub.items():render(rows,root/'years'/y)
  combine(sub,root);return
 waiting='--watch' in sys.argv
 pending=[y for y in groups if y in sys.argv] or list(groups)
 while pending:
  for y in list(pending):
   dest=N/'years'/y
   if waiting and (dest/'summary.js').exists():
    pending.remove(y);continue
   if waiting and not all((T/(r['id']+'.json')).exists() for r in groups[y]):continue
   print('building',y,flush=True)
   render(groups[y],dest)
   pending.remove(y)
  if pending:time.sleep(40)
 if not any(y in sys.argv for y in groups):combine(groups)
if __name__=='__main__':main()
