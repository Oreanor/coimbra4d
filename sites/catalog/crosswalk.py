"""Conservative name matches. No edits to the project model, no automatic identity claims."""
from pathlib import Path
import csv,gzip,json,sqlite3,unicodedata,re,collections
from extract import HERE as H, DOCS as D, CACHE as C
from moved import acquisitions
def read(p):return json.loads(p.read_text('utf-8-sig'))
def rows(name):
    with (H/name).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter='\t'))
def tsv(name,cols,data):
    with (H/name).open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n')
        w.writerow(cols.split())
        w.writerows(data)
def flat(t):return ' '.join(t.replace('\x02','').split())
def norm(t):
    s=''.join(c for c in unicodedata.normalize('NFKD',t.lower()) if not unicodedata.combining(c))
    return ' '.join(re.findall('[0-9a-z]+',s))
def variants(t):
    s=norm(t)
    v={s}
    if 'sao ' in s:v.add(re.sub(r'\bsao ','s ',s))
    elif 's ' in s:v.add(re.sub(r'\bs ','sao ',s))
    return {x for x in v if len(x)>=7 and len(x.split())>1 and x not in ('santa cruz','santa clara','santo antonio','sao jose','sao joao','sao pedro','sao paulo','santa maria')}
aliases={
 'quinta-de-santa-cruz':['Jardim da Sereia','Jardim de Santa Cruz','Parque de Santa Cruz','Quinta de Santa Cruz'],
 'quinta-da-portela':['Palácio dos Marqueses de Pomares','Quinta da Portella'],
 'quinta-dos-sardoes':['Quinta dos Sardoens'],
 'quinta-das-canas':['Lapa dos Esteios'],
 'quinta-do-regalo':['Casa do Regalo','Quinta do Meio'],
 'quinta-do-castanheiro':['Quinta do Lobo'],
 'mosteiro-de-celas':['Mosteiro de Celas','Mosteiro de Santa Maria de Celas'],
 'quinta-de-sao-jeronimo':['Fonte de São Jerónimo'],
 'igreja-de-sao-tiago':['Igreja de Santiago'],
 'forum-de-aeminium':['Fórum de Aeminium','Forum of Aeminium','Fórum romano de Coimbra'],
 'ponte-velha':['Ponte de Santa Clara','Ponte do Mondego','Ponte de Coimbra','Ponte de D. Manuel'],
 'quinta-da-copeira':['Quinta da Copeira'],
 'quinta-das-sete-fontes':['Quinta das Sete Fontes'],
 'quinta-de-vila-franca':['Quinta de Vila Franca'],
 'palacio-de-sao-silvestre':['Quinta do Paço de São Silvestre'],
 'quinta-de-voimaraes':['Quinta de Voimarães','Quinta de Voimaraes'],
}
def terms(x):
    labels=[x['pt'],x['pt'].split(' (')[0],x['pt'].split(',')[0],x['id'].replace('-',' ')]+x['alias'].split(' | ')+aliases.get(x['id'],[])
    return sorted(set(s for label in labels for s in variants(label)))
def mun(o,files):
    path='../library/coimbra/books/town/cmc-2009-patrimonio-edificado-coimbra-town-cmc.pdf'
    with gzip.open(C/(files[path][2]+'.json.gz'),'rt',encoding='utf8') as f:a=json.load(f)['pages']
    names=collections.defaultdict(list)
    for x in o:
        for t in terms(x):names[t].append(x['id'])
    freg=''
    result=[]
    for n,s in enumerate(a,1):
        m=re.search(r'(?m)^Freguesia d[aoe][s]? (.+)',s)
        if m:freg=flat(m[1])
        if n==72:freg='São Bartolomeu'
        if n==69:freg='Santo António dos Olivais'
        if n==64:freg='Santa Cruz'
        if 'CMC' not in s or '180' not in s:continue
        lines=s.splitlines()
        head=next(i for i,line in enumerate(lines) if 'CMC' in line)
        buffer=''
        for line in lines[head+1:]:
            buffer=flat(buffer+' '+line)
            m=re.search(r' (18\d{4})(?: (\d+))?$',buffer)
            if not m:continue
            inv,legend=m.groups()
            raw=buffer[:m.start()]
            kind=re.search(r' ([A-Z])(?: [A-Z./ ]+)?(?: \d)?$',raw)
            label=raw[:kind.start()] if kind else raw.rstrip(' 0123')
            name=' '+norm(label)+' '
            possible=sorted(set(slug for t,slugs in names.items() if ' '+t+' ' in name for slug in slugs))
            overrides={'180250':['quinta-do-colaco'],'180395':[],'180407':['quinta-do-paco-de-eiras'],
                '180056':['palacio-de-sao-silvestre'],'180355':['quinta-do-nogueira'],
                '180102':['paco-de-botao'],'180131':['mosteiro-de-sandelgas'],'180333':['casa-do-vale-do-forno'],
                '180039':['colegio-da-graca'],'180435':[]}
            possible=overrides.get(inv,possible)
            result.append([inv,legend or '',n,freg,label,kind[1] if kind else '',raw[len(label):].strip(),' | '.join(possible),buffer])
            buffer=''
    tsv('municipal.tsv','inventory map_no pdf_page freguesia place_and_object type codes possible_ids original',result)
    print('CMC',len(result),len({x[0] for x in result}),len({x[0] for x in result if x[-2]}),flush=True)
    return result
def search(o,municipal):
    db=sqlite3.connect((C/'search.sqlite').as_uri()+'?mode=ro',uri=True)
    # Read the page list once. Fetching path and kind for every hit reads whole page texts from disk.
    where={i:(path,p) for i,path,p in db.execute("SELECT rowid,path,p FROM pages WHERE kind='pdf'")}
    # How many pages name the city at all. tags.py uses it to ignore namesakes in other towns.
    # Conímbriga is a different settlement. Conimbriga is also a journal title.
    city=collections.Counter(where[i][0] for i, in db.execute("SELECT rowid FROM pages WHERE pages MATCH 'body : (coimbra OR aeminium OR eminium OR qulumriya)'") if i in where)
    tsv('city-pages.tsv','pdf pages',sorted(city.items()))
    evidence=[];coverage=[]
    delivered={x['file'] for x in acquisitions() if x['added']}
    estate={x['id'] for x in read(D/'coimbra-timeline/cards/list-estates.json')}
    for x in o:
        slug=x['id']
        phrases=terms(x)
        inventory=[m[0] for m in municipal if slug in m[-2].split(' | ')]
        docs=collections.defaultdict(list)
        if phrases:
            expr='body : ('+' OR '.join('"'+s+'"'for s in phrases)+')'
            for i, in db.execute('SELECT rowid FROM pages WHERE pages MATCH ?',(expr,)):
                if i in where:
                    path,p=where[i]
                    docs[path].append(p)
        for k,p in sorted(docs.items()):
            evidence.append([slug,k,len(p),','.join(str(v) for v in sorted(p))])
        new=sum(k in delivered for k in docs)
        coverage.append([slug,x['pt'],x['kind'],x['status'],x['weight'],x['pictures'],x['cites'],len(docs),new,','.join(inventory),' | '.join(phrases)])
    db.close()
    cols='id object kind status priority images cites pdf_matches new_pdf_matches cmc_candidates queries'
    tsv('place-hits.tsv','id pdf page_count pdf_pages',evidence)
    tsv('coverage.tsv',cols,coverage)
    tsv('estates.tsv',cols,[r for r in coverage if r[0] in estate])
    print('PDF hits',len(evidence),'estate hits',sum(r[0] in estate and r[7]>0 for r in coverage),flush=True)
if __name__=='__main__':
    obj=rows('objects.tsv')
    search(obj,mun(obj,read(C/'hashes.json')))
