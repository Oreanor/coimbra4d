"""Rebuild read-only catalogues from local evidence. Run extract.py first."""
import csv
import gzip
import json
import os
import posixpath
import re
import sqlite3
import sys
import time
import unicodedata as ud
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote,unquote
from extract import HERE as H, DOCS as D, CACHE as C
from moved import acquisitions,place,renamed as renames
from usage import publications,rows as table

T = D/'coimbra-timeline'
A = D.parent/'data'
def read(p):
    return json.loads(p.read_text('utf-8-sig'))
def flat(s):
    return ' '.join(str(s or '').replace('\x02','').split())
def norm(s):
    return re.sub('[^0-9a-zа-я]+',' ',''.join(i for i in ud.normalize('NFKD',flat(s).casefold()) if not ud.combining(i))).strip()
def write_tsv(name,cols,rows):
    target=H/name
    stage=C/f'{name}.{os.getpid()}.part'
    with stage.open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.writer(f,delimiter='\t',lineterminator='\n')
        writer.writerow(cols.split())
        for row in rows:
            writer.writerow([flat(v) if v is not None and not isinstance(v,(bool,int,float)) else v for v in row])
    for attempt in range(10):
        try:
            stage.replace(target)
            break
        except OSError:
            if attempt==9:raise
            time.sleep(2)
def link(path):
    return '../'+quote(path,safe="/.-_")
def md(s):
    return flat(s).replace('|','&#124;').replace('[','(').replace(']',')') or '—'
def compact_json(name,obj):
    (H/name).write_text(json.dumps(obj,ensure_ascii=False,indent=1)+'\n','utf8')
def key(p):
    return p.relative_to(D).as_posix()
files=read(C/'hashes.json')
renamed=renames()
previous={new:old for old,new in renamed.items()}
def current(k):
    return renamed.get(k,k)
directories={str(Path(k).parent).replace('\\','/') for k in files}
groups=defaultdict(list)
for k,z in files.items():
    groups[z[2]].append(k)
pics=read(T/'images/catalogue.json')
extra=acquisitions()
new={x['file']:x for x in extra if x['added']}
by_sha=defaultdict(list)
for x in extra:
    by_sha[x['sha256']].append(x)
cards={p.stem:read(p) for p in (A/'cards').glob('*.json')}
listed=defaultdict(list)
for name in ['list-town','list-estates']:
    for row in read(T/'cards'/(name+'.json')):
        listed[row['id']].append((name,row))
sites={r['id']:r for r in read(A/'sites.json')}
book=read(T/'literature/books.json')
editions={b['file']:b for b in book if b.get('file')}
deliveries={r['path']:(r['title'],r['goal'],r['manifest']) for r in table('moved-publications.tsv')}
deliveries.update(publications())
objects=sorted(set(listed)|set(cards)|set(sites))
base=key(T)+'/'
images=base+'images/'
subjects=defaultdict(set)
# Descriptions typed in for PDFs that have no other record. A new delivery can use sources.tsv instead.
described={r['sha256']:r for r in table('pdf-hand.tsv')}
for sha,r in described.items():
    subjects[sha].update(r['objects'].split())
main={r['sha256']:r['path'] for r in table('pdf.tsv')}
main.update((sha,r['path']) for sha,r in described.items())
# How a file arrived. The path stopped showing it after the move into library/.
roles={r['path']:r['role'] for r in table('files.tsv') if r['path'].startswith('../library/') and '/' not in r['role']}
cited=defaultdict(list)
src_rows=[]
for slug,b in cards.items():
    for s in b.get('sources',[]):
        f=s.get('file') or ''
        path=place(base+f) if f else ''
        if path in files:
            cited[files[path][2]].append(s)
            subjects[files[path][2]].add(slug)
        src_rows.append([slug,s.get('id'),s.get('author'),s.get('year'),s.get('title'),s.get('page'),s.get('url'),s.get('read'),path,('local' if path in files else 'folder' if path in directories else 'path-unresolved' if f else 'no-path')])
    for f in b.get('pictures',[]):
        if isinstance(f,str) and place(images+f) in files:
            subjects[files[place(images+f)][2]].add(slug)
write_tsv('card-sources.tsv','id ref author year title pages url read file status',src_rows)
for x in pics:
    path=place(images+(x.get('file') or ''))
    if path in files:
        subjects[files[path][2]].update(x['shows'])
sortkey=lambda k:(not k.startswith('../library/'),'/web/' in k,'/found/' in k,len(k),k)
def pdf_path(sha):
    if main.get(sha) in groups[sha]:return main[sha]
    return min((p for p in groups[sha] if p.lower().endswith('.pdf')),key=sortkey)
def pdf_data(sha):
    with gzip.open(C/(sha+'.json.gz'),'rt',encoding='utf8') as f:
        return json.load(f)
def role(k):
    if k in roles:return roles[k]
    if '/images/small/' in k:return 'thumbnail'
    if '/shots/' in k:return 'project-render'
    if re.search(r'/(?:collections|archives|subjects)/',k) or k.startswith('architecture/Aeminium-theatres/'):return 'acquisition'
    if k.startswith(images):return 'image-catalogue'
    if '/web/' in k:return 'web'
    if '/library/' in k:return 'library'
    if '/refs/' in k:return 'reference'
    if '/fit/' in k:return 'registration'
    if '/review/' in k:return 'audit'
    if '/data-in/' in k:return 'model-input'
    return k.split('/')[0] if not k.startswith(base) else k.split('/')[1]
def inspect_file(k):
    suffix=k.rsplit('.',1)[-1].lower()
    if suffix not in {'png','jpg','jpeg','gif','webp','img','pdf','tif'}:
        return ''
    with (D/k).open('rb') as f:
        b=f.read(1024)
    if suffix=='pdf':return '' if b'%PDF-' in b else 'check-pdf'
    if any(b.startswith(h) for h in [b'\xff\xd8\xff',b'\x89PNG',b'RIFF',b'GIF8',b'II*',b'MM\0*']):return ''
    return 'html-instead-of-image' if b'html' in b.lower() else 'check-image'
def cached(path,items,fn):
    old=read(C/path) if (C/path).exists() else {}
    new={}
    def work(k):
        sha=files[k][2]
        return [sha,old[k][1] if k in old and old[k][0]==sha else fn(k)]
    with ThreadPoolExecutor(6) as pool:
        for k,r in zip(items,pool.map(work,items)):
            new[k]=r
    (C/path).write_text(json.dumps(new,ensure_ascii=False),'utf8')
    return {k:x[1] for k,x in new.items()}
print('File checks',len(files),flush=True)
signature=cached('signatures.json',[k for k in files if k.lower().endswith(('.jpg','.jpeg','.png','.img','.tif','.gif','.webp','.pdf'))],inspect_file)
bad={k:v for k,v in signature.items() if v}
write_tsv('files.tsv','path bytes sha256 copies role warning',
          ([k,v[0],v[2],len(groups[v[2]]),role(k),bad.get(k)] for k,v in files.items()))
write_tsv('duplicates.tsv','sha256 bytes copies paths',
          ([sha,files[g[0]][0],len(g),' | '.join(g)] for sha,g in groups.items() if len(g)>1))
def load_info(k):
    try:return read(D/k)
    except (ValueError,OSError):return {}
metadata=cached('metadata.json',[k for k in files if k.endswith('/source.json')],load_info)
sources={k.rsplit('/',1)[0]:v for k,v in metadata.items() if isinstance(v,dict)}
print('Sidecars',len(sources),flush=True)
items=[]
bib=[]
matches=[]
pdfs=[]
staging_db=C/f'build-{os.getpid()}.sqlite'
db=sqlite3.connect(staging_db)
db.executescript("""
PRAGMA journal_mode=OFF;
PRAGMA synchronous=OFF;
PRAGMA temp_store=MEMORY;
PRAGMA cache_size=-90000;
DROP TABLE IF EXISTS pages;
CREATE VIRTUAL TABLE pages USING fts5(title, body, path UNINDEXED, p UNINDEXED, kind UNINDEXED, tokenize='unicode61 remove_diacritics 2');
""")
def add_search(title,txt,k,page,kind):
    db.execute('INSERT INTO pages VALUES(?,?,?,?,?)',(flat(title),flat(txt),k,page,kind))
def meta(k,sha):
    source=sources.get(k.rsplit('/',1)[0],{})
    linked=cited[sha][0] if cited[sha] else {}
    ext=by_sha[sha][0] if by_sha[sha] else {}
    own=described.get(sha,{})
    title=own.get('title') or ext.get('title') or linked.get('title') or source.get('title')
    author=own.get('author') or ext.get('author') or linked.get('author') or source.get('author')
    year=own.get('year') or ext.get('year') or linked.get('year') or source.get('year')
    url=own.get('url') or ext.get('page') or linked.get('url') or source.get('url')
    b=editions.get(k,{})
    return flat(title or b.get('t') or deliveries.get(k, ('',))[0]),flat(author or b.get('a')),flat(year or b.get('y')),flat(url or b.get('l'))
def line_info(text):
    return flat(text).replace('  ',' ')
al=re.compile(r'(?i)\bAlarc[ãa]o\b')
fig=re.compile(r'(?i)\b(?:fig(?:ura)?\.?\s*\d+|est(?:ampa)?\.\s*[IVXLCDM]+|reconstituiç|adaptad[oa]|segundo|redesenh|retirad[oa]|fonte\s*:)')
anchor=re.compile(r'(?i)ponte|Portagem|Mondego|Aeminium|[Cc]on[ií]mbriga|[Cc]oimbra|Sereia|Santa Cruz|pa[çc]o|muralha|castelo|s[eé] velha|[qQ]uinta')
bheading=re.compile(r'(?im)^\s*(?:\d+[ .]*|[IVX]+[ .]*)?(?:bibliograf[ií]a|refer[eê]ncias(?: bibliogr[aá]ficas)?|bibliography|fontes (?:e |& )bibliografia|references|bibliographie)\s*[.:]?\s*$')
bentry=re.compile(r'^(?:[\wÀ-ÿ\-]{2,}(?:,| [A-ZÀ-Ü]\.)|[A-ZÀ-Ü][A-ZÀ-Ü\- ]{3,},|[―—–-])')
yearpattern=re.compile(r'(?<!\d)(?:1[56789]\d\d|20[012]\d)[a-z]?(?!\d)')
def references(t):
    buff=''
    for l in t.splitlines()+['END']:
        s=flat(l)
        if not s:continue
        if s=='END' or (bentry.match(s) and (',' in s[:40] or yearpattern.search(s[:70]))) or len(buff)>430:
            if len(buff)>25 and yearpattern.search(buff) and re.search(r'(?i)Co[ií]mbra|Mondego|Aeminium|Con[ií]mbriga|Alarc[ãa]o|Loureiro|Santa Cruz|Sereia',buff):yield buff
            buff=''
        buff=(buff+' '+s).strip()
def add_item(cat,title,k,desc='',tags='',url='',img='',year='',end='',id='',private=False):
    if k in previous:
        tags=flat(tags)+' '+previous[k]
    items.append([cat,flat(title),k,flat(desc),flat(tags),url,img,str(year or ''),str(end or year or ''),id,int(private)])
def choose_title(row,raw,k):
    if row:return row[:250]
    if raw and not re.search(r'(?i)untitled|\.doc|\.indd|\.qxd|\.cdr|^Microsoft|^capa|^layout|\.pdf$|^book|^sem título',raw) and len(raw)>12:return raw[:175]
    return k.split('/')[-2]+' / '+k.split('/')[-1]
all_pdf=sorted({v[2] for k,v in files.items() if k.lower().endswith('.pdf')},key=pdf_path)
for i,sha in enumerate(all_pdf):
    k=pdf_path(sha)
    d=pdf_data(sha)
    if d['errors']:print('Page errors',k,d['errors'])
    pages=d['pages']
    t,a,y,u=meta(k,sha)
    intro=flat(' '.join(pages[:6]))[:380]
    title=choose_title(t,flat(d['info'].get('Title')),k)
    txt=sum(len(flat(s)) for s in pages)
    tags=' '.join(sorted(subjects[sha]))
    pp=0
    bib_until=-1
    for j,page in enumerate(pages,1):
        s=flat(page)
        if len(s)>40:pp+=1
        if len(s)>5:add_search(title,s,k,j,'pdf')
        if bheading.search(page):
            bib_until=j+6
        if j<=bib_until:
            for entry in references(page):
                bib.append([k,j,entry])
        if al.search(s):
            for m in list(al.finditer(s))[:20]:
                ctx=s[max(0,m.start()-108):m.end()+143]
                if not anchor.search(ctx) and not re.search(r'2008|2012|2013|2017|2021|2022|2024',ctx):continue
                flag='plate?' if fig.search(ctx) else 'bib?' if j<=bib_until else 'mention'
                matches.append([flag,k,j,ctx])
    if not txt:add_search(title,intro+' '+tags,k,0,'pdf')
    if k.endswith('/uc/rossa-silva-2001-divercidade-urbanografia-de-coimbra-uc-2110-1.pdf') and (H/'rossa-ocr.json').exists():
        ocr=read(H/'rossa-ocr.json')
        if ocr['sha256']!=sha:
            raise ValueError('Check the page numbering before reusing the OCR for Rossa')
        for n,s in ocr['pages'].items():
            j=int(n)
            if len(flat(s))>8 and len(flat(pages[j-1]))<=5:
                add_search('[Черновое OCR en-GB] '+title,s,k,j,'pdf')
    status='invalid' if not pages else 'no-text' if pp==0 else 'sparse' if pp*2<len(pages) else 'text'
    pdfs.append([k,len(pages),pp,status,len(groups[sha]),a,y,title,u,tags,intro,sha])
    note=new.get(k,{}).get('note','') or deliveries.get(k, ('',''))[1]
    layer={'no-text':'Нет текстового слоя','sparse':'Мало текста','text':'','invalid':'Файл без страниц PDF. Проверить загрузку.'}
    add_item('PDF',title,k,' • '.join(x for x in (a,y,str(len(pages))+' с.',note,layer[status]) if x),' '.join([tags,intro,*editions.get(k,{}).get('g',[])]),u,id=new.get(k,{}).get('id',''))
    if i%100==99:print('PDF',i+1,flush=True)
previous_pdfs={r['sha256']:r for r in table('pdf.tsv')}
emptied=[(r[0],field) for r in pdfs for field,n in (('author',5),('year',6),('url',8)) if previous_pdfs.get(r[11],{}).get(field) and not r[n]]
if emptied:print('Перенесите в pdf-hand.tsv, прежняя таблица в .cache/pdf-before.tsv:',emptied)
(C/'pdf-before.tsv').write_bytes((H/'pdf.tsv').read_bytes())
write_tsv('pdf.tsv','path pages text_pages layer copies author year title url objects opening sha256',pdfs)
write_tsv('references.tsv','from_pdf page possible_reference',bib)
write_tsv('alarcao.tsv','context path page passage',sorted(matches,key=lambda r:(r[0]!='plate?',r[1],r[2])))
print('PDF complete',len(pdfs),len(bib),len(matches),flush=True)
print('Image and object crosswalk',flush=True)
kinds={'photograph':'Фото','plan':'План','drawing':'Рисунок','postcard':'Открытка','engraving':'Гравюра','painting':'Живопись','lithograph':'Литография','film still':'Кадр','other':'Другое'}
image_rows=[]
seen_pics=set()
pic_by_tag=defaultdict(set)
with (H/'photo-links.tsv').open(encoding='utf-8-sig',newline='') as f:
    # A related view alone never makes the original file local.
    received={r['source']:r for r in csv.DictReader(f,delimiter='\t') if r['sha256']}
by_received_path={r['path']:r for r in received.values()}
for p in pics:
    raw=p.get('file') or ''
    k=place(images+raw) if raw else ''
    receipt=received.get(p['id'])
    if not raw and receipt:
        k=receipt['path']
        p=dict(p,width=int(receipt['width']),height=int(receipt['height']),
               file_url=receipt['download'],notes=receipt['note']+' · Прежняя опись · '+(p.get('notes') or ''))
    exists=k in files and k not in bad
    small=place(images+(p.get('small') or ''))
    thumb=small if small in files and small not in bad else k
    flag='local' if exists else 'link' if not k else 'check'
    shows=p.get('shows') or []
    tags=' '.join(shows)
    title=p.get('title') or p.get('title_en') or p['id']
    url=p.get('page') or p.get('file_url') or ''
    y=p.get('year_from')
    z=p.get('year_to')
    note=' • '.join(flat(s) for s in [p.get('author'),p.get('holder'),p.get('notes')] if s)
    image_rows.append([p['id'],flag,k,p.get('kind'),y,z,p.get('year_sure'),title,tags,p.get('author'),p.get('holder'),p.get('width'),p.get('height'),url,p.get('file_url'),p.get('licence'),p.get('paid_app'),p.get('notes')])
    if exists:
        seen_pics.add(files[k][2])
        for sh in shows:pic_by_tag[sh].add(k)
    itemtag=tags+' '+flat(p.get('title_en'))
    cat=kinds.get(p['kind'],'Другое') if exists else 'По ссылке'
    add_item(cat,title,k if exists else '',note[:430],itemtag,url,thumb if exists else '',y,z,p['id'],'interiors' in shows)
    add_search(title,itemtag+' '+note,k if exists else url,0,'image')
# Pictures from downloads are tied to objects by the hand tags.
with (H/'tags-hand.tsv').open(encoding='utf-8-sig',newline='') as f:
    handtags={r['path']:r['objects'].split() for r in csv.DictReader(f,delimiter='\t')}
for x in extra:
    k=x['file']
    if not x['added']:continue
    if k.endswith(('.jpg','.png','.gif','.webp')):
        typ='Графика' if '/bridge/alarcao' in x['was'] or '/roman/' in x['was'] or '/conimbriga/' in x['was'] else 'Иллюстрация'
        image_rows.append([x['id'],'local',k,typ,x['year'],'','',x['title'],' '.join(handtags.get(k,[])),x['author'],'',x['width'],x['height'],x['page'],x['download'],x['rights'],'',x['note']])
        seen_pics.add(files[k][2])
        for slug in handtags.get(k,[]):pic_by_tag[slug].add(k)
        st=' • '.join(v for v in [x['author'],x['note'],x['rights']] if v)
        add_item(typ,x['title'],k,st,'',x['page'],k,x['year'],id=x['id'],private='reconcruz' in x['was'])
        add_search(x['title'],st,k,0,'image')
    if k.endswith('.txt'):
        add_item('Блог',x['title'],k,x['note'],'',x['page'],id=x['id'])
def photo_sheets():
    """Photographs described by the sources.tsv next to them."""
    from PIL import Image
    for sheet in files:
        if not re.fullmatch(r'\.\./library/[^/]+/photos/.+/sources\.tsv',sheet):continue
        folder=sheet.rsplit('/',1)[0]
        with (D/sheet).open(encoding='utf-8-sig',newline='') as f:
            described=list(csv.DictReader(f,delimiter='\t'))
        for r in described:
            k=folder+'/'+r['file'].rsplit('/',1)[-1]
            if k not in files or files[k][2]!=r['sha256'].lower() or k in bad:
                raise ValueError(f'Проверьте файл и контрольную сумму: {k} в {sheet}')
            if files[k][2] in seen_pics:continue
            with Image.open(D/k) as picture:
                width,height=picture.size
            page=r.get('page') or r.get('url') or ''
            name=unquote(page.rsplit('/',1)[-1]) if '/wiki/File:' in page else ''
            title=Path(name.removeprefix('File:').replace('_',' ')).stem if name else Path(k).stem
            area=folder.rsplit('/',1)[-1]
            shows=handtags.get(k) or ([area] if area in objects else [])
            download=r.get('source') or ''
            year=(r.get('date') or '')[:4]
            yield [area+'/'+Path(k).stem,'local',k,'photograph',year,year,'',title,' '.join(shows),
                   r.get('author') or r.get('credit'),'',width,height,page,
                   download if download.startswith('http') else '',r.get('license') or r.get('rights'),'',r.get('date')]
# Rows added by hand have the same columns as images.tsv.
for row in [*photo_sheets(),*([*r.values()] for r in table('images-hand.tsv'))]:
    code,status,k,kind,y,z,_,title,shows,author,holder,*_,page,_,rights,_,note=row
    if k not in files or k in bad:raise ValueError(f'Нет изображения {k} из записи {code}')
    if files[k][2] in seen_pics:continue
    seen_pics.add(files[k][2])
    image_rows.append(row)
    for slug in shows.split():pic_by_tag[slug].add(k)
    about=' • '.join(flat(v) for v in (author,holder,note,rights) if v)
    add_item(kinds.get(kind,'Другое'),title,k,about[:430],shows,page,k,y,z,code)
    add_search(title,shows+' '+about,k,0,'image')
written={r[0] for r in image_rows}
stray=[r['id'] for r in table('images.tsv') if r['id'] not in written and r['path'] in files and files[r['path']][2] not in seen_pics]
if stray:raise ValueError('Перенесите строки в images-hand.tsv, иначе сборка их сотрёт: '+', '.join(stray))
for k,v in files.items():
    if v[2] in seen_pics or k in bad or not k.endswith(('.jpg','.png','.webp','.gif')):continue
    if not (k.startswith(('conimbriga/','architecture/maps/','architecture/photos/',base+'refs/')) or '/owner-2026' in k or '/ces-santa-cruz/' in k or '/commons-jardim/' in k or '/commons-se-velha/' in k or '/commons-santa-cruz/' in k):continue
    seen_pics.add(v[2])
    if k in by_received_path:
        receipt=by_received_path[k]
        add_item('Фото',receipt['title'],k,receipt['note'],receipt['topics'],receipt['page'],k)
        add_search(receipt['title'],receipt['topics']+' '+receipt['note'],k,0,'image')
        continue
    t,a,y,u=meta(k,v[2])
    title=t or k.split('/')[-1]
    add_item('Иллюстрация',title,k,' • '.join(x for x in (a,k.split('/')[-2]) if x),'',u,k,y,private=bool(re.search('interior|refeito|chapel-interior|inside',k,re.I)))
    add_search(title,k,k,0,'image')
write_tsv('images.tsv','id status path type from to date_sure title shows author holder width height page file_url rights paid_use notes',image_rows)
owners=[]
places=[]
gaps=[]
def getname(x):
    if isinstance(x,dict):return x.get('pt') or x.get('ru') or x.get('en') or ''
    return flat(x)
for slug in objects:
    b=cards.get(slug,{})
    ls=listed[slug]
    names=[l for l,_ in ls]
    seed=ls[0][1] if ls else {}
    site=sites.get(slug,{})
    label=getname(b.get('name')) or seed.get('name_pt') or getname(site.get('name')) or slug
    ru=(b.get('name') or site.get('name') or {}).get('ru','')
    title=label+(' · '+ru if ru else '')
    also=sorted({getname(t) for d in [b]+[row for _,row in ls] for t in (d.get('also') or [])})
    kind=b.get('kind') or seed.get('kind') or 'site'
    own=[]
    for o in b.get('owners',[]):
        who=getname(o.get('who'))
        own.append(who)
        owners.append([slug,label,o.get('from'),o.get('to'),o.get('about'),who,o.get('sure'),','.join(o.get('src') or [])])
    hints=sorted({i for _,row in ls for i in row.get('read',[])})
    extlinks=sorted({s.get('url') for s in b.get('sources',[]) if s.get('url')}|{m.rstrip('.,)') for i in hints for m in re.findall(r'https?://[^\s]+',i)})
    path='../data/cards/'+slug+'.json' if b else base+'cards/'+names[0]+'.json' if names else '../data/sites.json'
    flag='card' if b else 'candidate' if seed else 'site'
    nsrc=len(b.get('sources',[]))
    pics_exp={place(images+v) for v in b.get('pictures',[]) if isinstance(v,str)}
    pics_exp={v for v in pics_exp if v in files and v not in bad}
    pictured=sorted(pics_exp | pic_by_tag[slug])
    note=getname(b.get('short')) or seed.get('why') or site.get('story','')
    start=b.get('from',seed.get('from'))
    end=b.get('to',seed.get('to'))
    coord=b.get('at') or [seed.get('lng'),seed.get('lat')]
    count_local=sum(1 for s in b.get('sources',[]) if isinstance(s.get('file'),str) and place(base+s['file']) in files)
    need='нет карточки' if not b else 'нет прямого снимка' if not pictured else 'мало ссылок' if nsrc<3 else ''
    if need:gaps.append([slug,label,kind,need,nsrc,len(pictured),len(own),seed.get('why'), ' | '.join(hints)])
    places.append([slug,label,ru,' | '.join(also),kind,flag,start,end,seed.get('weight'),coord[0],coord[1],b.get('atSure',seed.get('place_sure')),nsrc,count_local,len(hints),len(pictured),' | '.join(own),path,note,' | '.join(hints),' | '.join(pictured)])
    desc=' • '.join([kind,('карточка' if b else 'упоминание'),f'{nsrc} ист.',f'{len(pictured)} изобр.',note])
    keywords=' '.join([slug,kind,' '.join(also),' '.join(own)])
    thumb=pictured[0] if pictured else ''
    add_item('Объект',title,path,desc[:405],keywords,extlinks[0] if extlinks else '',thumb,start,end or ('2026' if start else ''),slug)
    add_search(title,keywords+' '+note+' '+' '.join(hints),path,0,'object')
    for s in b.get('sources',[]):
        add_search(title+' • '+str(s.get('title') or ''),' '.join(flat(s.get(i)) for i in ('author','page','year','url','file')),path,0,'citation')
write_tsv('objects.tsv','id pt ru alias kind status from to weight lon lat position cites sources_local leads pictures owners source synopsis references image_files',places)
write_tsv('owners.tsv','id object from to approximate name certainty sources',owners)
write_tsv('gaps.tsv','id object kind flag references images owners synopsis leads',gaps)
for k in sorted(files):
    if k.endswith('.md'):
        s=(D/k).read_text('utf8',errors='replace')
        title=s.strip().split('\n')[0].strip('#\\ ')[:142] or k.split('/')[-1]
        add_item('Заметка',title,k,k,'')
        lines=s.splitlines()
        for n in range(0,len(lines),45):
            add_search(title,' '.join(lines[n:n+45]),k,n+1,'notes')
for b in book:
    add_search(b['t'],' '.join(flat(b.get(v)) for v in ['a','y','g','u','w','s']),base+'literature/books.json',0,'book')
    path=b.get('file','')
    if path.endswith('.txt') and path in files:
        add_item('Текст',b['t'],path,flat(b['a']+' · '+b['y']),' '.join(b['g']),b.get('l',''))
def toponymy():
    import loureiro
    photos=loureiro.join(renamed)
    by_page={}
    spreads={}
    for v in loureiro.VOLUMES:
        reader=loureiro.reader_data(photos,v)
        text=loureiro.ocr(v)
        stem='loureiro-'+v.lower()
        (H/(stem+'-data.js')).write_text('window.loureiroBook='+json.dumps(reader,ensure_ascii=False,indent=1)+';\n','utf8')
        spreads[v]=[]
        for spread in reader['spreads']:
            label=spread['label']
            path=spread['path']
            for page in spread['pages']:
                by_page[v,page]=path
                if page in text:
                    body,_=text[page]
                    body=re.sub(r'(?<=\w)-\s*\n\s*(?=[a-z])','',body)
                    source=spread['extra'] if (v,page)==('II','380') else path
                    add_search(f'Loureiro · Toponímia de Coimbra · {v} · '+page+' · OCR',body,source,int(page) if page.isdigit() else 0,'image')
            topics=list(dict.fromkeys(spread['names']))
            topics+=['Илл. '+t for t in spread['figures']]
            if not topics and spread['section']!='texto':
                topics=[spread['title']]
            if spread['note']:
                topics.append(spread['note'])
            jpg=f'[JPEG]({link(path)})'
            if 'previous' in spread:
                jpg+=f" · [первый кадр]({link(spread['previous']['path'])})"
            if 'extra' in spread:
                jpg+=f" · [текст крупнее]({link(spread['extra'])})"
            spreads[v].append(f"| [{label}]({stem}.html?foto={spread['stamp']}) | {jpg} | {md(' · '.join(topics))} |")
    info=['# Toponímia de Coimbra · оба тома','',
          '[Каталог](../CATALOG.md) · [Атлас](index.html?q=toponimia) · [Опись фотографий](loureiro.tsv) · [Выписки о зданиях](../coimbra-timeline/newdocs/loureiro.md) · [Исторические названия](../../data/street-names.json)','',
          'По названию улицы ищите [статью](#сфотографированные-страницы-статей) или [запись именного указателя](#указатель-названий). Для рисунков и видов откройте [список иллюстраций](#указатель-иллюстраций). Номера относятся к печатному изданию. Снимки владельца предназначены для внутренней проверки. Перед публикацией уточните права.','',
          '**[Том I · 1960](loureiro-i.html)** · **[Том II · 1964](loureiro-ii.html)**. В обоих томах работает поиск по названиям улиц, подписям к иллюстрациям и распознанному тексту. Введите номер печатной страницы или название улицы. Диакритику можно опускать. Распознанный текст черновой, даты и цитаты сверяйте по фотографии.','',
          'По порядку съёмки см. [страницы тома I](#том-i-по-страницам) и [страницы тома II](#том-ii-по-страницам). Для исламской и более ранней Коимбры полезны [Aljazaria и Aljube](loureiro-i.html?p=73), [Almocóvar](loureiro-i.html?p=78), [Pedreira](loureiro-ii.html?p=187) и [Portagem](loureiro-ii.html?p=380). Поздние топонимы сопоставляйте с раскопками.','',
          'Для театра см. Rua das Flores [I 369](loureiro-i.html?p=369) и [370](loureiro-i.html?p=370), [Beco da Anarda I 92](loureiro-i.html?p=92), [Rua Dr. João Jacinto II 35](loureiro-ii.html?p=35), Rua do Cabido [I 196](loureiro-i.html?p=196), [198](loureiro-i.html?p=198) и [фото у с. 240](loureiro-i.html?p=240). Для соседнего овала проверить [Rua da Matemática II 139](loureiro-ii.html?p=139). [Фрагмент плана 1873–1874](loureiro-i.html?p=352) помещён между с. 352 и 353. По мостам в первую очередь [II 16–17](loureiro-ii.html?p=16), [224–225](loureiro-ii.html?p=224) и [380–385](loureiro-ii.html?p=380). Слова о мануэлинской перестройке не описывают римское сооружение. Для Серейи см. также статьи [II 373](loureiro-ii.html?p=373) и [394](loureiro-ii.html?p=394).','',
          '## Указатель названий','',
          '[Расшифровка](../'+loureiro.INDEX+') · [Найти название в атласе](index.html?q=loureiro%20denominacoes). В атласе название открывает фотографию указателя. Рядом приведены страницы статьи и номер строки расшифровки.','',
          '| Том и страница указателя | От первого названия до последнего | Строки расшифровки |','|---|---|---|']
    plates=[]
    pages=[]
    inventory=[]
    scans=[]
    for photo in photos:
        v,n,k=photo['vol'],photo['pages'],photo['path']
        entries=photo['entries']
        stamp=photo['stamp']
        kind=photo['kind']
        notes=photo['notes']
        inventory.append([k,photo['old'],kind,v,n,stamp,' | '.join(e[0] for e in entries),notes])
        if kind=='indice':
            first,last=entries[0],entries[-1]
            info.append(f'| [{v} · {n}]({link(k)}) | {md(first[0])} — {md(last[0])} | {first[2]}–{last[2]} |')
        if kind=='gravuras':
            scans.append(f'[{v} · {n}]({link(k)})')
        for title,p,line,ph in entries:
            label=f'{v} · {p}'
            dest=k
            desc=f'José Pinto Loureiro · Toponímia de Coimbra · {label}'
            if kind=='indice':
                desc=f'José Pinto Loureiro · Toponímia de Coimbra · {v}, с. {p} · указатель названий, строка {line} · снимок с. {n}'
                tags='indice das denominacoes '+loureiro.INDEX
                add_search(title,desc,loureiro.INDEX,line,'notes')
            elif kind=='gravuras':
                desc+=' · запись в списке иллюстраций на с. '+n
                tags='estampas gravuras '+k+' '+photo['old']
                pic='—'
                if ph:
                    dest=current(loureiro.OWNER+'20261225_'+ph.rstrip('?')+'.jpg')
                    pic='['+ph+']('+link(dest)+')'
                    desc+=' · возможный снимок '+ph
                else:
                    desc+=' · открывается указатель'
                page=loureiro.figure_page(v,p,title)
                pic=f'[В томе]({link(by_page[v,page])})'+(' · '+pic if ph else '')
                if (v,title)==('II','Rua Larga'):
                    desc+=' · вклейка у с. 68'
                plates.append(f'| {label} | {md(title)} | [с. {n}]({link(k)}) | {pic} |')
            elif kind=='alternate':
                desc+=' · '+notes
                tags='artigo '+k
            elif kind in ('tomo1','tomo2'):
                desc+=' · '+photo['spread']['title']+(' · '+notes if notes else '')
                tags=kind+' '+('artigo ' if photo['spread']['section'] in ('texto','transicao') else '')+' '+k
            else:
                desc+=' · фото текста · '+stamp
                tags='artigo '+notes
                pages.append(f'| [{label}]({link(k)}) | {stamp} | {md(title)} |')
            add_item('Лоурейру',title,dest,desc,tags,id=label if kind!='indice' else '',year='1960' if v=='I' else '1964')
            add_search(title,desc+' '+tags+' '+photo['old'],dest,0,'image')
    write_tsv('loureiro.tsv','path original kind volume pages time keywords page_notes',inventory)
    info.extend(['','## Указатель иллюстраций','',' · '.join(scans),'',
                 'В столбце «Указатель» открывается список иллюстраций. Ссылки на сами виды есть в последнем столбце. Знак вопроса указывает на неоднозначное сопоставление по [описанию съёмки](../'+loureiro.OWNER+'README.md). Для Rua Larga сохранена печатная запись 66–59. Вклейка находится [между с. 68 и 69](loureiro-ii.html?p=68). Повторные строки по Rua Borges Carneiro оставлены отдельно.','',
                 '| Том и страницы | Ключевые слова | Указатель | Снимки |','|---|---|---|---|',*plates,'',
                 '## Том I по страницам','',
                 '[Открыть книгу](loureiro-i.html) · [Первая статья](loureiro-i.html?p=1) · [Указатель названий](loureiro-i.html?p=417) · [Указатель иллюстраций](loureiro-i.html?p=425)','',
                 'Все с. 1–415 доступны. Разворот [72–73](loureiro-i.html?p=73) добавлен при досъёмке. Для с. 78–79 и 398–399 сначала открываются новые кадры. С. 112–113 и 420–426 взяты из первой серии. Между концом текста на с. 415 и указателем на с. 417 виден пустой оборот. [Порядок съёмки](loureiro-t1.tsv).','',
                 'Номер открывает разворот в книге, JPEG ведёт к оригиналу. Названия даны по печатному указателю. Прочерк означает, что указатель не отсылает к этим страницам. Вклейки без номера открываются вместе с предыдущей страницей.','',
                 '| Страницы | Снимок | Названия, иллюстрации и примечания |','|---|---|---|',*spreads['I'],'',
                 '## Том II по страницам','',
                 '[Открыть книгу](loureiro-ii.html) · [Начало](loureiro-ii.html?p=1) · [Третья часть](loureiro-ii.html?p=311) · [Указатель названий](loureiro-ii.html?p=427) · [Указатель иллюстраций](loureiro-ii.html?p=433) · [Порядок съёмки](loureiro-t2.tsv)','',
                 'С. 1–307 и 311–425 идут без пропусков. Между ними титульный лист Terceira parte с пустыми оборотами. За с. 425 следует пустая страница перед указателем на с. 427. Для с. 380 и 394–395 доступны также кадры первой серии.','',
                 '| Страницы | Снимок | Названия, иллюстрации и примечания |','|---|---|---|',*spreads['II'],'',
                 '## Сфотографированные страницы статей','',
                 '[Поиск по фотографиям статей](index.html?q=loureiro%20artigo) · [Подписи к снимкам](../'+loureiro.NOTES+') · [Поисковые слова](loureiro.txt) · [Статус сканов](REQUESTS.md)','',
                 'Ниже приведена первая выборочная серия по двум томам. Время съёмки дано в формате ЧЧММСС. На с. 404–405 тома II есть два снимка одного разворота, 123813 и 131043. В поиске доступны оба написания, Rosa Falcão и Rua Rosa Falcão.','',
                 '| Том и страницы | Снимок | Поисковые слова |','|---|---|---|',*pages,''])
    (H/'LOUREIRO.md').write_text('\n'.join(info),'utf8')
    names=read(A/'street-names.json')
    for t in ['streets','unplaced']:
        for r in names[t]:
            title=r.get('now') or r.get('name') or r.get('id')
            old=', '.join(x.get('name') or '' for x in r.get('was',[]))
            detail=' • '.join(flat(v) for v in (old,'Loureiro '+str(r['book']) if r.get('book') else '',r.get('under'), 'Искать привязку' if t=='unplaced' else '') if v)
            path='../data/street-names.json'
            add_item('Топоним',title,path,detail,' '.join(r.get('lines') or []),id=r.get('id',''))
            add_search(title,detail+' '+json.dumps(r,ensure_ascii=False),path,0,'object')
toponymy()
def cathedral_book():
    import sevelha
    reader=sevelha.publish()
    text=sevelha.ocr()
    for spread in reader['spreads']:
        path=spread['path']
        title=f"Vasconcelos · {sevelha.TITLE} · I · {spread['label']}"
        desc=' · '.join(filter(None,[spread['title'],*spread['figures'],spread['note']]))
        add_item('Се-Велья',title,path,desc,'sevelha se-velha Васконселуш '+spread['stamp'],year=1930,private=True)
        add_search(title,desc,path,0,'image')
        for page in spread['pages']:
            if page in text:
                body=re.sub(r'(?<=\w)-\s*\n\s*(?=\w)','',text[page][0])
                add_search(f"Vasconcelos · {sevelha.TITLE} · I · {page}",body,path,int(page),'image')
cathedral_book()
def text_file(k):
    return (D/k).read_text(encoding='utf-8-sig',errors='replace')
readable={v[-1] for v in pdfs if v[3]=='text'}
def include_text(k):
    if not k.endswith('.txt') or files[k][0]<160:return False
    twin=k[:-4] if k.endswith('.pdf.txt') else current(k[:-8]+'original.pdf') if k.endswith('/text.txt') else ''
    if twin in files and files[twin][2] in readable:return False
    return True
seen_text=set()
todo=[]
for k,v in files.items():
    if include_text(k) and v[2] not in seen_text:
        seen_text.add(v[2]);todo.append(k)
print('TXT',len(todo),flush=True)
with ThreadPoolExecutor(5) as pool:
    for k,s in zip(todo,pool.map(text_file,todo)):
        s=flat(s)
        title=meta(k,files[k][2])[0] or ' / '.join(k.split('/')[-2:])
        for j in range(0,len(s),8000):
            add_search(title,s[j:j+8040],k,j//8000+1,'text')
for note in sorted((H/'facts').glob('*.md')):
    lines=note.read_text('utf8').splitlines()
    title=lines[0].lstrip('# ')
    path=key(note)
    sections=[s.lstrip('# ') for s in lines if s.startswith('##')]
    add_item('Заметка',title,path,'Обмеры, источники и чертежи',' '.join(sections))
    for i,line in enumerate(lines,1):
        if line.strip():
            add_search(title,line,path,i,'research')
for note in H.glob('*.md'):
    if note.name not in ['INDEX.md','OBJECTS.md','ACQUIRED.md','PLATES.md','RESULTS.md','TAGS.md']:
        add_item('Заметка',note.read_text('utf8').splitlines()[0].lstrip('# '),'catalog/'+note.name,'Заметки исследования')
        add_search(note.stem,note.read_text('utf8'),'catalog/'+note.name,0,'research')
db.commit()
db.close()
# Windows can briefly lock the published database while it is being searched.
for attempt in range(31):
    try:
        staging_db.replace(C/'search.sqlite')
        break
    except PermissionError:
        if attempt == 30:
            raise
        time.sleep(2)
print('Search database ready',flush=True)
report={'files':len(files),'bytes':sum(z[0] for z in files.values()),'unique':len(groups),'bad_media':len(bad),'pdf':sum(1 for k in files if k.endswith('.pdf')),'unique_pdf':len(pdfs),'pages':sum(x[1] for x in pdfs),'readable_pages':sum(x[2] for x in pdfs),'pdf_layers':dict(Counter(x[3] for x in pdfs)),'photos_catalogued':len(pics),'pictures_local':sum(x[1]=='local' for x in image_rows[:len(pics)]),'pictures_old':dict(Counter(x[3] for x in image_rows[:len(pics)] if x[1]=='local')),'images_missing':sum(x[1]!='local' for x in image_rows[:len(pics)]),'objects':len(objects),'cards':len(cards),'town':sum(1 for ls in listed.values() for src,x in ls if src=='list-town'),'estates':sum(1 for ls in listed.values() for src,x in ls if src=='list-estates'),'owners':len(owners),'places_by_kind':dict(Counter(x[4] for x in places)),'card_sources':len(src_rows),'source_status':dict(Counter(x[-1] for x in src_rows)),'bibliography':len(bib),'alarcao':len(matches),'new':dict(Counter(Path(k).suffix for k in new)),'new_bytes':sum(x['bytes'] for x in new.values()),'repeat':len(extra)-len(new)}
compact_json('stats.json',report)
(C/'items.json').write_text(json.dumps(items,ensure_ascii=False),'utf8')
print(report,flush=True)
