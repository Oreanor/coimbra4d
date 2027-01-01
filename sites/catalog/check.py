"""Check the generated local atlas, its sources and physical page numbers."""
import csv
import hashlib
import json
import os
import posixpath
import re
import sqlite3
import sys
from pathlib import Path
from urllib.parse import parse_qs,unquote,urlsplit
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
import loureiro
import moved
import sevelha
import usage
import subjects

H=Path(__file__).resolve().parent
D=H.parent
T=D/'architecture'/'Aeminium-theatres'
def rows(f):
    with f.open(encoding='utf-8-sig',newline='') as h:
        return list(csv.DictReader(h,delimiter='\t'))
def data(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
bad=[]
def check(ok,*message):
    if not ok:bad.append(message)
hashes={v['path']:v for v in rows(H/'files.tsv')}
pages={v['sha256']:int(v['pages']) for v in rows(H/'pdf.tsv')}
@lru_cache(maxsize=None)
def file_names(parent):
    return {p.name for p in parent.iterdir()} if parent.is_dir() else set()

@lru_cache(maxsize=None)
def local_path(path):
    if '..' not in path.parts and path.is_relative_to(D) and path.relative_to(D).as_posix() in hashes:
        return path,path.name in file_names(path.parent)
    p=path.resolve()
    return p,p.exists()

@lru_cache(maxsize=None)
def anchors(p):
    text=p.read_text('utf-8-sig')
    names=set(re.findall(r'(?:id|name)="([^"]+)"',text))
    if p == H / 'status.html':
        # The map opens named views via location.hash in the embedded controls.
        names.update(re.findall(r"""location\.hash\s*===\s*['"]#([\w-]+)['"]""", text))
    if p == D / 'architecture/photos/index.html':
        # viewer.js accepts #P035 and #P035/gaps1-93, with choices specific to each photo.
        file = 'architecture/photos/photos.js'
        groups = usage.records(file, 'groups')
        photos = usage.records(file, 'records')
        codes = {r['id']: f"P{r['id']:03}" for r in photos}
        names.update(codes.values())
        for r in photos:
            related = {codes[i] for group in groups if r['id'] in group for i in group if i != r['id']}
            choices = [r.get('ref'), r.get('plan'), r.get('compare'), *r.get('views', []), *related]
            names.update(codes[r['id']] + '/' + option for option in choices if option)
    if p == D / 'coimbra-timeline/next/codex-centre/audit.html':
        records = text.split('id="records">', 1)[1].split('</script>', 1)[0]
        names.update(str(h['no']) for h in json.loads(records)['houses'])
    if p.parent == H / 'early-coimbra':
        plans = {'index.html':'plans.js', 'kingdom.html':'kingdom-plans.js',
                 'medieval.html':'medieval-plans.js'}
        if p.name in plans:
            js = (p.parent / plans[p.name]).read_text('utf8')
            obj = json.loads(js.split(' = ', 1)[1].strip().removesuffix(';'))
            names.update(str(mark['seed']) for mark in obj['marks'])
    for title in re.findall(r'^#+ (.+)$',text,re.M):
        title=re.sub(r'\[([^\]]+)\]\([^)]+\)',r'\1',title.lower())
        slug=re.sub(r'[^\w -]','',title).strip()
        names.update((slug.replace(' ','-'),re.sub(' +','-',slug)))
    return names

def loc(path,ref,fragment=''):
    p,exists=local_path(path)
    check(p.is_relative_to(D.parent),ref,p,'path')
    check(exists,ref,p,'absent')
    if not exists:return
    if fragment.startswith('page=') and p.suffix.lower()=='.pdf':
        key=Path(os.path.relpath(p,D)).as_posix()
        # The separate municipal dossier is outside the library's PDF inventory.
        if key in hashes:
            check(0<int(fragment[5:])<=pages.get(hashes[key]['sha256'],0),ref,key,fragment,'pagination')
        else:
            check(p.parent==H/'cmc/evidence' and int(fragment[5:])>0,ref,key,fragment,'unindexed PDF')
    elif fragment and p.suffix.lower() in ('.md','.html'):
        check(unquote(fragment) in anchors(p),ref,p,fragment,'anchor')
for r in rows(H/'moved-files.tsv'):
    # Two map folders are cited as a whole and have no checksum.
    check(hashes.get(r['new_path'],{}).get('sha256')==r['sha256'] if r['sha256'] else (D/r['new_path']).is_dir(),r['old_path'],r['new_path'],'moved file')
catalog=moved.acquisitions()
check(len(catalog)==len({x['id'] for x in catalog}),'repeated source ID')
for x in catalog:
    p=D/x['file']
    check(all(x.get(f) for f in ('page','download','rights','title')),x['id'],'metadata')
    check(p.is_file() and p.stat().st_size==x['bytes'] and hashes.get(x['file'],{}).get('sha256')==x['sha256'],x['file'],'manifest')
    if '--hash' in sys.argv and p.is_file():check(digest(p)==x['sha256'],x['file'],'digest')
sources=rows(T/'SOURCES.tsv')
for x in sources:
    p=D/moved.place('architecture/Aeminium-theatres/'+x['file'])
    check(p.exists() and digest(p)==x['sha256'],p,'theatre digest')
    check(all(x.get(f) for f in ('source','pdf_pages','use')),p,'metadata')
check({x['file'] for x in sources}=={p.name for d in [T,*(D.parent/'library').glob('*/*/Aeminium-theatres')] for p in d.iterdir() if p.suffix.lower() in ('.jpg','.pdf')},'theatre file list')
items=json.loads((H/'data.js').read_text('utf8').removeprefix('window.atlas=').strip().removesuffix(';'))
files,edges=json.loads((H/'file-links.js').read_text('utf8').removeprefix('window.atlasLinks=').strip().removesuffix(';'))
paths=[Path(os.path.normpath(D/f)).relative_to(D.parent).as_posix() for f in files]
folders={}
for path in paths:
    file=D.parent/path
    if file.parent not in folders:
        folders[file.parent]={p.name for p in file.parent.iterdir()} if file.parent.is_dir() else set()
    check(file.name in folders[file.parent],path,'missing cross-reference')
index=rows(H/'file-links.tsv')
check(len(index)==len(edges),'number of cross-references')
for (target,origin,numbers),row in zip(edges,index):
    check((paths[target],paths[origin])==(row['target'],row['referenced_by']),paths[target],'link pair')
    expected=sorted({int(n) for n in re.findall(r'#page=(\d+)',row['lines_or_folder'])})
    check(numbers==expected,paths[target],'page list')
    if numbers:
        file=files[target]
        if file in hashes:
            check(0<numbers[0]<=numbers[-1]<=pages.get(hashes[file]['sha256'],0),file,'linked pages')
print('File links',len(edges),'pairs,',len(files),'paths')
for x in items:
    check(len(x) in (11,12) and x[1] and (x[2] or x[5]),'entry',x[:3])
    for name in (x[2],x[6],*x[11:]):
        if not name:continue
        path,_,page=name.partition('#page=')
        loc(D/path,x[1],'page='+page if page else '')
class DocumentLinks(HTMLParser):
    def handle_starttag(self,tag,attributes):
        for key,value in attributes:
            if key in ('href','src','poster','data-src') and value:
                self.links.append(value)

def links(f):
    text=f.read_text('utf-8-sig')
    if f.suffix=='.md':
        return re.findall(r'\]\(([^)]+)\)',text)+re.findall(r'(?:href|src)="([^"]+)"',text)
    parser=DocumentLinks()
    parser.links=[]
    parser.feed(text)
    return parser.links

library=D/'coimbra-timeline/library'
readers={}
books={}
for volume in loureiro.VOLUMES:
    stem='loureiro-'+volume.lower()
    reader=H/(stem+'.html')
    book=books[volume]=json.loads((H/(stem+'-data.js')).read_text('utf8').removeprefix('window.loureiroBook=').strip().removesuffix(';'))
    book_pages=[p for s in book['spreads'] for p in s['pages']]
    stamps={s['stamp'] for s in book['spreads']}
    check(len(book_pages)==len(set(book_pages)) and len(stamps)==len(book['spreads']),'duplicate Loureiro page or photo',volume)
    stamps.update(s['previous']['stamp'] for s in book['spreads'] if 'previous' in s)
    readers[reader.name]=set(book_pages),stamps
    if volume=='I':
        expected_pages=[p for p in range(1,427) if p!=416]
        end,illustrated=415,{'7','25','33','85','95','109','117','125'}
    else:
        expected_pages=[p for p in range(1,435) if p not in (308,309,310,426)]
        end,illustrated=425,set()
    check([int(p) for p in book_pages if p.isdigit()]==expected_pages,'Loureiro pagination',volume)
    check(all(p in book_pages for t,refs in book['names'] for p in refs),'Loureiro index coverage',volume)
    check(len(book['names'])=={'I':300,'II':221}[volume],'Loureiro names',volume)
    check(sum(len(s['figures']) for s in book['spreads'])=={'I':36,'II':33}[volume],'Loureiro figures',volume)
    ocr=loureiro.ocr(volume)
    check(ocr.keys()<=set(book_pages) and all(t and 0<=c<=100 for t,c in ocr.values()),'Loureiro OCR text',volume)
    check({p for p in book_pages if p.isdigit() and int(p)<=end and p not in ocr}==illustrated,'Loureiro OCR coverage',volume)
guides={*H.glob('*.md'),*(H/'facts').glob('*.md'),*(H/'cmc').glob('*.md'),
        D/'CATALOG.md',H/'index.html',*(H/name for name in readers),H/'cmc/index.html',H/'cmc/template.html',library/'index.html'}
sv=sevelha.reader_data()
check(sv==json.loads((H/'sevelha-i-data.js').read_text('utf8').removeprefix('window.photoBook=').strip().removesuffix(';')), 'Stale Sé-Velha reader')
sv_pages={p for s in sv['spreads'] for p in s['pages']}
sv_photos=list(sevelha.inventory())
check({f.name for f in (D/sevelha.FOLDER).glob('*.jpg')}=={r['source'] for r in sv_photos},'Sé-Velha photo inventory')
readers[Path(sevelha.READER).name]=sv_pages,{r['stamp'] for r in sv_photos if r['status']!='reject'}
check(all(p in sv_pages for _,refs in sv['names'] for p in refs),'Sé-Velha contents')
check(sevelha.ocr().keys()<=sv_pages,'Sé-Velha OCR pagination')
check({x[2] for x in items if x[0]=='Се-Велья'}=={s['path'] for s in sv['spreads']},'Sé-Velha atlas coverage')
for r in sv_photos:
    path=r['path']
    check(path in hashes and not hashes[path]['warning'],path,'Sé-Velha photo missing')
    if '--hash' in sys.argv and path in hashes:
        check(digest(D/path)==hashes[path]['sha256'],path,'Sé-Velha digest')
# Downloaded third-party HTML pages use their publisher's own relative URLs.
guides.update((H/'forum-650/index.html',H/'forum-650/README.md',H/'usage.html'))
guides.update(D/k for k in hashes if k.endswith('.md') or
              (k.endswith('.html') and not k.startswith(('coimbra-timeline/library/','../library/'))))
link_count=0
for f in sorted(guides):
    check(f.exists(),f,'guide')
    if not f.exists():continue
    for v in links(f):
        url=urlsplit(v)
        if url.scheme or url.netloc or not (url.path or url.fragment):continue
        target=f.parent/unquote(url.path) if url.path else f
        if target.name in readers:
            book_pages,stamps=readers[target.name]
            params=parse_qs(url.query or url.fragment)
            for p in params.get('p',[]):check(p in book_pages,f,v,'reader page')
            for t in params.get('foto',[]):check(t in stamps,f,v,'reader photo')
            loc(target,f)
        else:loc(target,f,url.fragment)
        link_count+=1
print('Local guide links',link_count,'in',len(guides),'documents')
for entry in data(library/'sources.json'):
    if entry.get('file'):
        loc(D/moved.place('coimbra-timeline/library/'+entry['folder']+'/'+entry['file']),entry['folder'])
for entry in rows(H/'card-sources.tsv'):
    if entry['file']:
        check(entry['status'] in ('local','folder'),entry['id'],entry['file'],'card source')
        loc(D/entry['file'],entry['id'])

renames={r['old_path'].removeprefix('sites/'):r for r in rows(H/'renames.tsv')}
renamed=moved.renamed()
photos=loureiro.join(renamed)
for volume,book in books.items():
    check(book==loureiro.reader_data(photos,volume),'Loureiro reader out of date',volume)
listing={row['path']:row for row in rows(H/'loureiro.tsv')}
check(len(listing)==len(photos),'Loureiro inventory')
atlas=Counter((x[2],x[1]) for x in items if x[0]=='Лоурейру')
expected=Counter()
backlinks={(r['target'],r['referenced_by']) for r in index}
for photo in photos:
    path=photo['path']
    row=listing[path]
    check(row['keywords']==' | '.join(e[0] for e in photo['entries']) and
          row['page_notes']==photo['notes'],path,'Loureiro tags')
    sha=renames[photo['old']]['sha256']
    check(hashes[path]['sha256']==sha,path,'Loureiro identity')
    if '--hash' in sys.argv:check(digest(D/path)==sha,path,'photo digest')
    for origin in [*photo['refs'],'catalog/LOUREIRO.md']:
        check((posixpath.normpath('sites/'+path),'sites/'+origin) in backlinks,path,origin,'Loureiro backlink')
    for title,_,_,candidate in photo['entries']:
        target=path
        if candidate:
            key=loureiro.OWNER+'20261225_'+candidate.rstrip('?')+'.jpg'
            target=renamed[key]
        expected[target,title]+=1
check(atlas==expected,'Loureiro entries',list((expected-atlas).items())[:3],list((atlas-expected).items())[:3])
print('Loureiro',len(photos),'photos,',sum(expected.values()),'entries')
tags=rows(H/'tags.tsv')
known={r['id'] for r in rows(H/'objects.tsv')}
import tags as tagger
check(len(tags)==len({r['path'] for r in tags}),'repeated tag path')
for r in tags:
    check(local_path(D/r['path'])[1],r['path'],'tagged file')
    check(bool(r['kind']),r['path'],'tag kind')
    if r['by']=='вручную':
        check(bool(r['why']),r['path'],'hand tag without a reason')
        for i in r['objects'].split():check(i in known or i in tagger.SUBJECTS,r['path'],i,'unknown object in tag')
        check(D.joinpath(r['path']).suffix!='.pdf' or r['path'] in hashes,r['path'],'tag outside inventory')
tagged={r['path'] for r in tags}
hand=rows(H/'tags-hand.tsv')
check(len(hand)==len({r['path'] for r in hand}),'duplicate hand annotation')
annotated={r['path']:r for r in tags}
all_pdfs={r['path']:int(r['pages']) for r in rows(H/'pdf.tsv')}
decisions=rows(H/'scope-hand.tsv')
check(len(decisions)==len({r['path'] for r in decisions}),'duplicate scope review')
for r in decisions:
    record=annotated.get(r['path'],{})
    check(r['path'] in all_pdfs and record.get('scope')==r['scope'] and record.get('scope_basis')==r['basis'],
          r['path'],'lost reviewed scope or evidence')
check(set(all_pdfs)<=tagged,'PDF without tags')
pictured={hashes[r['path']]['sha256'] for r in rows(H/'images.tsv') if r['status']=='local' and r['path'] in hashes}
for sheet in hashes:
    if re.fullmatch(r'\.\./library/[^/]+/photos/.+/sources\.tsv',sheet):
        for r in rows(D/sheet):
            check(r['sha256'].lower() in pictured,sheet,r['file'],'photo missing in images.tsv')
listed={r['sha256']:r for r in rows(H/'pdf.tsv')}
for r in rows(H/'pdf-hand.tsv'):
    kept=listed.get(r['sha256'],{})
    check(all(kept.get(f)==' '.join(r[f].split()) for f in ('title','author','year','url') if r[f]) and set(r['objects'].split())<=set((kept.get('objects') or '').split()),r['path'],'lost hand PDF description')
noted={r['path']:r['look'] for r in rows(H/'tags.tsv')}
for r in rows(H/'look-hand.tsv'):
    check(noted.get(r['path'],'').startswith(r['look']),r['path'],'lost hand page note')
for r in rows(H/'images-hand.tsv'):
    check(hashes.get(r['path'],{}).get('sha256') in pictured,r['id'],r['path'],'lost hand image')
check(all(r['path'] in tagged for r in rows(H/'images.tsv') if r['status']=='local'),'local image without tags')
for r in tags:
    check(bool(r['scope_basis']) and bool(r['scope']) and set(r['scope'].split())<=subjects.SCOPES.keys(),r['path'],'scope')
    check(not set(r['objects'].split()).intersection(r['related'].split()),r['path'],'comparison also listed as local')
    check(set(r['suggested'].split())<=known|set(tagger.SUBJECTS),r['path'],'unknown suggested id')
for r in hand:
    t=annotated[r['path']]
    check(set(r['objects'].split())==set((t['objects']+' '+t['related']).split()),r['path'],'lost hand links')
    check(r['why']==t['why'] and r['topic']==t['topic'],r['path'],'lost hand annotations')
toc=rows(H/'contents.tsv')
counts=Counter(r['path'] for r in toc)
for r in toc:
    n=all_pdfs.get(r['path'],0)
    check(bool(r['pdf_page'] or r['index_page']) and all(0<int(r[k])<=n for k in ('pdf_page','index_page') if r[k]),r,'invalid contents page')
    check(r['kind'] in ('bookmark','printed','index') and bool(r['title']) and '\\' not in r['title'],r,'invalid heading')
for p,n in all_pdfs.items():
    check(counts[p]==int(annotated[p]['contents']),p,'contents count')
    if not n:check(annotated[p]['kind']=='ошибка загрузки',p,'not a PDF')
print('Contents',len(toc),'headings and sheets in',len(counts),'PDFs')
for manifest in rows(H/'cmc/evidence/SOURCES.tsv'):
    path=moved.place('catalog/cmc/evidence/'+manifest['file'])
    check(path in tagged and digest(D/path)==manifest['sha256'],path,'CMC evidence')
check(listing.keys()<=tagged,'Loureiro tags missing')
for x in catalog:
    if x['added'] and x['file'].endswith(('.pdf','.jpg','.png')):
        check(x['file'] in tagged or hashes.get(x['file'],{}).get('copies')!='1',x['file'],'acquisition without tags')
journal=json.loads((H/'usage-data.js').read_text('utf8').removeprefix('window.sourceUse=').strip().removesuffix(';'))
check(journal==usage.collect(),'Stale source journal. Run python sites/catalog/usage.py')
for row in usage.BAD_ROWS: check(False,'Bad row in the source journal',row)
available={p for rec in journal for p in rec.get('files',[])}
check({r['path'] for r in sv_photos}<=available & tagged,'Sé-Velha journal and tags')
check({r['path'] for r in rows(H/'pdf.tsv')} <= available,'PDF missing in source journal')
check({r['path'] for r in rows(H/'images.tsv') if r['path']} <= available,'Image missing in source journal')
for b in data(D/'coimbra-timeline/literature/books.json'):
    if b['s']=='queue':
        check(bool(b.get('file') and b.get('w')),b['t'],'missing reading task or file')
    if b.get('file'):
        check(b['file'] in available,b['t'],'edition missing in source journal')
for r in journal:
    if r.get('manifest'):
        check(any(p in tagged for p in r['files']),r['title'],'new material without tags')
print('Source journal',len(journal),dict(Counter(r['state'] for r in journal)))
houses=rows(H/'alta-houses.tsv')
for r in houses:loc(D/r['path'],r['address'],'page='+r['pdf_page'])
print('Tags',len(tags),'by hand',sum(r['by']=='вручную' for r in tags),'houses',len(houses))
inv=rows(H/'municipal.tsv')
check(len({r['inventory'] for r in inv})==406,'municipal capture')
check(len(rows(H/'estates.tsv'))==len(data(D/'coimbra-timeline/cards/list-estates.json')),'estates')
check(len(rows(H/'coverage.tsv'))==len(rows(H/'objects.tsv')),'objects')
print('Manifest',len(catalog),'records,',sum(bool(x['added']) for x in catalog),'added. Theatre dossier',len(sources),'files.')
print('Atlas',len(items),dict(Counter(x[0] for x in items)))
print('PDF hits',len(rows(H/'place-hits.tsv')),'estate names',sum(int(r['pdf_matches'])>0 for r in rows(H/'estates.tsv')))
if (H/'.cache/search.sqlite').is_file():
    db=sqlite3.connect((H/'.cache/search.sqlite').as_uri()+'?mode=ro',uri=True)
    print('Search',dict(db.execute('SELECT kind, count(*) FROM pages GROUP BY kind')))
    db.close()
for issue in bad[:32]:print(*issue)
if bad:raise SystemExit(str(len(bad))+' problems')
print('Local links, document pages and data checks passed.')
