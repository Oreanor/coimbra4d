"""Tag every source: what it is, which objects it serves, which years, why we keep it.

Hand tags live in tags-hand.tsv and always win. All other tags are derived from the
title, the picture list, the cards and the names found in the text. They are marked "авто".
Run after crosswalk.py and look.py. Writes tags.tsv, tags.js and TAGS.md.
"""
import csv,json,re,unicodedata
from collections import Counter,defaultdict
from pathlib import Path
from urllib.parse import quote
import subjects as sub
from subjects import norm
import usage
from moved import place
from look import SIGNS
from html import unescape
from concurrent.futures import ThreadPoolExecutor
H=Path(__file__).resolve().parent
D=H.parent
COLUMNS=['path','kind','objects','period','topic','why','look','by','scope','scope_basis','themes','related','suggested','contents']
def rows(name):
    with (H/name).open(encoding='utf-8-sig',newline='') as f:
        return list(csv.DictReader(f,delimiter='\t'))
def plain(s):
    return ''.join(c for c in unicodedata.normalize('NFD',str(s).lower()) if not unicodedata.combining(c))
PICTURES={'photograph':'фото','plan':'план','drawing':'рисунок','postcard':'открытка','engraving':'гравюра',
          'painting':'живопись','lithograph':'литография','film still':'кадр фильма','other':'предмет','Иллюстрация':'иллюстрация','Графика':'рисунок'}
# Subjects of the picture list that are not single objects of the project.
SUBJECTS={'houses':'дома','streets':'улицы','people':'люди','plan':'планы города','river':'река','general-view':'виды города',
 'upper-town-demolished':'снесённая Альта','upper-town':'Верхний город','trams':'трамвай','interiors':'интерьеры','tower':'башня университета',
 'royal-palace':'королевский дворец','machado-de-castro':'музей Машаду де Каштру','bank':'берег','botanical-garden':'Ботанический сад',
 'building-works':'стройка','walls':'стены','via-latina':'Виа Латина','reconstruction':'реконструкция','bridge-iron':'железный мост',
 'bridge-old':'старый мост','bridge-santa-clara':'мост Санта-Клара','joanina-library':'библиотека Жуанина','fields':'поля','hospital':'больница',
 'boats':'лодки','observatory':'обсерватория','project':'проекты','cryptoporticus':'криптопортик','rua-larga':'Rua Larga','cloister':'клуатр',
 'sofia-street':'Rua da Sofia','archaeology':'раскопки','railway':'железная дорога','baixa':'Байша','floods':'паводки','aerial-view':'виды сверху',
 'feasts':'праздники','conimbriga':'Конимбрига','fountains':'фонтаны','tiles':'азулежу','costume':'одежда','trees':'деревья'}
SUBJECTS.update({k:v[0] for k,v in sub.SITES.items()})
SUBJECTS['porta-especiosa']='Porta Especiosa · Се-Велья'
TOPICS={'college':'колледжи','church':'церкви','chapel':'церкви','convent':'монастыри','monastery':'монастыри','palace':'дворцы','manor':'усадьбы',
 'quinta':'усадьбы','villa':'дома','factory':'фабрики','gate':'стены и ворота','tower':'стены и ворота','garden':'сады','hospital':'больницы',
 'fountain':'вода','aqueduct':'вода','bridge':'мосты','theatre':'театры','market':'рынки','station':'транспорт','square':'улицы и площади'}
RULES=[('диссертация',r'dissertac|mestrado|doutoramento|\btese\b|master.s thesis|phd thesis|prova final|licenciatura em'),
 ('каталог',r'\bcatalogo|catalogue|exposicao'),('путеводитель',r'\bguia\b|roteiro|rota turistica|guidebook'),
 ('отчёт',r'relatorio|acompanhamento arqueologico|memoria descritiva|\breport\b'),
 ('документ',r'diario da republica|\bdecreto|portaria|\bata\b|edital|regulamento|classificacao|posturas|anuncio'),
 ('журнал',r'gazeta de fisica|o panorama\b|o occidente\b|revista cientifica'),
 ('газета',r'gazeta de coimbra|jornal d|noticias|conimbricense|diario de coimbra'),
 ('архивная опись',r'inventario|indice|arquivo distrital')]
def pdf_kind(row):
    if not int(row['pages']):return 'ошибка загрузки'
    if '/old/periodicals/' in row['path'] or '/old/instituto/' in row['path'] or 'conimbriga-journal-' in row['path']:return 'журнал'
    title=plain(row['title']+' '+row['path'])
    opening=plain(row['opening'])[:600]
    pages=int(row['pages'])
    if pages<4 and re.search(r'\b(plan|planta|mapa|map|section|elevation|alcado|corte|levantamento|fig)\b|planta-|-corte-|-plan-',title):return 'план'
    if '/ampdf/' in row['path']:return 'иллюстрация' if pages<4 else 'альбом'
    for kind,rule in RULES:
        if re.search(rule,title) or kind=='диссертация' and re.search(rule,opening):return kind
    return 'книга' if pages>110 else 'статья' if row['layer']=='text' or pages>3 else 'скан'
def period(text):
    text=plain(text)
    years=[int(y) for y in re.findall(r'(?<![\d-])(1[0-9]{3}|20[0-2][0-9])(?!\d)',text)]
    if len(years)>1 and max(years)>min(years):return f'{min(years)}-{max(years)}'
    ages=re.findall(r'\bsec(?:ulo)?s?\.? ([ivx]+)(?:\s*(?:a|e|-|ao)\s*([ivx]+))?\b',text)
    if ages:return '-'.join(x.upper() for x in ages[0] if x)+' век'
    if re.search(r'\broman[oa]s?\b|aeminium',text) and not re.search('romanic|romano-byz',text):return 'римское время'
    if re.search('medieva|romanic|idade media',text):return 'средние века'
    return ''
def collect():
    objects={r['id']:r for r in rows('objects.tsv')}
    result={}
    look={r['path']:r['look'] for r in rows('look.tsv')}
    # Pages a reader wrote down by hand stand before those the search finds.
    for r in rows('look-hand.tsv'):look[r['path']]='; '.join(x for x in (r['look'],look.get(r['path'],'')) if x)
    def put(path,kind,ids,when,topic,why,by):
        if path and path not in result:
            note=look.get(path,'')
            if kind=='опись домов':note='век и этажи уже собраны в HOUSES.md; в листе смотреть фотографию и описание фасада'
            result[path]=[kind,list(dict.fromkeys(ids)),when,topic,why,by,note]
    for r in rows('tags-hand.tsv'):
        if r['path'] in result:raise ValueError('Повтор ручной метки: '+r['path'])
        put(r['path'],r['kind'],r['objects'].split(),r['period'],r['topic'],r['why'],'вручную')
    import sevelha
    for r in sevelha.inventory():
        why=' · '.join([sevelha.TITLE, 'I', r['label'], *r['figures'].values()])
        put(r['path'],'фото книги',['se-velha'],'1930','Васконселуш, том I',why,'авто')
    for r in rows('loureiro.tsv'):
        volume=r['volume']
        kind={'indice':'указатель названий','gravuras':'указатель иллюстраций'}.get(r['kind'],'фото книги')
        why=f"Лоурейру · {volume} · {r['pages']} · "+r['keywords'].replace(' | ',' · ')[:180]
        put(r['path'],kind,[],'1960' if volume=='I' else '1964','топонимия Коимбры',why,'авто')
    cards=defaultdict(list)
    for r in rows('card-sources.tsv'):
        if r['status']=='local':cards[r['file']].append(r['id'])
    city={r['pdf']:int(r['pages']) for r in rows('city-pages.tsv')}
    for group in sub.FAMILIES:
        primary,*aliases=group.split()
        if primary in objects:
            for alias in aliases:
                if alias not in objects:SUBJECTS.setdefault(alias,objects[primary]['ru'] or objects[primary]['pt'])
    def name(i):
        return objects[i]['ru'] or objects[i]['pt'] if i in objects else SUBJECTS.get(i,i.replace('-',' '))
    def theme(ids):
        for i in ids:
            if i in objects and objects[i]['kind'] in TOPICS:return TOPICS[objects[i]['kind']]
        return next((SUBJECTS[i] for i in ids if i in SUBJECTS),'')
    for r in rows('pdf.tsv'):
        path=r['path']
        used=cards.get(path,[])
        # Text matches (including namesakes) have their own searchable page index.
        ids=list(dict.fromkeys(used))
        if used:why='Источник карточек: '+', '.join(name(i) for i in dict.fromkeys(used[:5]))
        else:why=''
        put(path,pdf_kind(r),ids,period(r['title']),theme(ids),why,'авто')
    for r in rows('images.tsv'):
        if r['status']!='local' or not r['path']:continue
        ids=r['shows'].split()
        when=r['from'] if r['from']==r['to'] or not r['to'] else r['from']+'-'+r['to']
        put(r['path'],PICTURES.get(r['type'],r['type']),ids,when,theme(ids),'Показывает: '+', '.join(name(i) for i in ids[:5]) if ids else '','авто')
    for path,ids in cards.items():
        kind='веб-страница' if path.endswith(('.html','.txt','.md')) else 'изображение' if path.lower().endswith(('.jpg','.png','.jpeg')) else 'файл'
        put(path,kind,ids,'',theme(ids),'Источник карточек: '+', '.join(name(i) for i in dict.fromkeys(ids[:5])),'авто')
    return objects,result,name,city
def sidecar_titles(files, pdfs, titles):
    """Title fields only. An OCR derivative is never another independent witness."""
    pdf_dirs=defaultdict(list)
    for path in pdfs:pdf_dirs[path.rsplit('/',1)[0]].append(path)
    info_path=H/'.cache/metadata.json'
    metadata=json.loads(info_path.read_text('utf8')) if info_path.exists() else {}
    cache=H/'.cache/page-titles.json'
    old=json.loads(cache.read_text('utf8')) if cache.exists() else {}
    def header(p):
        with (D/p).open(encoding='utf-8-sig',errors='replace') as f:
            start=f.read(8192)
        match=re.search(r'<title[^>]*>(.*?)</title>|^TITLE:\s*(.+?)$',start,re.I|re.S|re.M)
        return ' '.join(unescape(match[1] or match[2] or '').split())[:190] if match else ''
    pending={}
    extracts={}
    for p,r in files.items():
        if not p.endswith(('.txt','.html')) or r['role'] not in ('library','web','acquisition'):continue
        folder,leaf=p.rsplit('/',1)
        if p.endswith('.pdf.txt') and p[:-4] in titles:
            titles[p]=titles[p[:-4]]
            if p[:-4] in pdfs:extracts[p]=p[:-4]
        elif leaf in ('text.txt','original.html','original.txt') and len(pdf_dirs[folder])==1:
            titles[p]=titles[pdf_dirs[folder][0]]
            if leaf=='text.txt':extracts[p]=pdf_dirs[folder][0]
        elif folder+'/source.json' in metadata:
            info=metadata[folder+'/source.json'][1]
            if isinstance(info,dict) and info.get('title'):titles[p]=str(info['title'])[:200]
        if p in titles or '/pics-books/' in p:continue
        sha=r['sha256']
        pending[p]=sha
    missing={sha:p for p,sha in pending.items() if sha not in old}
    with ThreadPoolExecutor(6) as pool:
        old.update(zip(missing,pool.map(header,missing.values())))
    titles.update({p:old[sha] for p,sha in pending.items() if old[sha]})
    cache.write_text(json.dumps(old,ensure_ascii=False),'utf8')
    return extracts

def expand(result, city, objects):
    """Keep handwritten descriptions separate from automatic retrieval hints."""
    catalog={r['path']:r for r in rows('files.tsv')}
    pdfs={r['path']:r for r in rows('pdf.tsv')}
    titles={p:r['title'] for p,r in pdfs.items()}
    titles.update({r['path']:r['title'] for r in rows('images.tsv') if r['path']})
    books={b['file']:b for b in usage.read(D/'coimbra-timeline/literature/books.json') if b.get('file')}
    guides=dict(usage.publications())
    titles.update({p:info[0] for p,info in guides.items()})
    titles.update({p:b['t'] for p,b in books.items()})
    extracts=sidecar_titles(catalog,pdfs,titles)
    reviewed={r['path']:r for r in rows('scope-hand.tsv')}
    newspapers={r['path']:r for r in rows('news/index.tsv')} if (H/'news/index.tsv').exists() else {}
    print('Titles',len(titles),flush=True)
    review={r['inventory']:r for r in rows('cmc/audit.tsv')}
    for r in rows('cmc/evidence/SOURCES.tsv'):
        p=place('catalog/cmc/evidence/'+r['file'])
        obj=review[r['cmc']]
        titles[p]=obj['place_and_object']
        kind='изображение' if p.endswith('.jpg') else 'газета' if r['file'].startswith('gazeta') else 'документ'
        result[p]=[kind,obj['project_ids'].split(),'','муниципальная опись','CMC '+r['cmc']+' · '+r['title'],'авто','']
    for row in usage.records('architecture/cards/tags.js','postcards'):
        p=place('architecture/cards/'+row['file'])
        titles[p]=row['title']
        result.setdefault(p,['открытка',row.get('shows',[]),'','',row['title'],'авто',''])
    for row in usage.records('architecture/photos/photos.js','records'):
        p=place('architecture/photos/'+row['file'])
        titles[p]=row['title']
        result.setdefault(p,['фото',[], '', '',row['title'],'авто',''])
    for row in usage.read(D/'coimbra-timeline/images/catalogue.json'):
        for alt in row.get('also',[]):
            if alt.get('file'):
                p='coimbra-timeline/images/'+alt['file']
                if p in catalog and not catalog[p]['warning']:
                    titles[p]=alt.get('title') or row.get('title','')
                    result.setdefault(p,[PICTURES.get(alt.get('kind',row['kind']),'изображение'),
                                      alt.get('shows',[]),'','','Вариант вида '+row['id'],'авто',''])
    # One physical PDF may have several names and separate hand notes.
    by_sha={r['sha256']:p for p,r in pdfs.items()}
    copies={}
    for p,r in catalog.items():
        if r['warning']:continue
        suffix=Path(p).suffix.lower()
        if suffix=='.pdf' and p not in pdfs:
            if r['sha256'] not in by_sha:raise ValueError('Пересоберите pdf.tsv после изменения files.tsv: '+p)
            copies[p]=by_sha[r['sha256']]
        elif ('/old/conimbricense/' in p or '/old/instituto/' in p) and suffix in usage.PICTURES:
            title='O Conimbricense' if 'conimbricense/' in p else 'O Instituto'
            year=re.search(r'/(18\d\d)(?:-|/)',p)
            result.setdefault(p,['газета' if title=='O Conimbricense' else 'журнал',[],
                                 year[1] if year else '','периодика',title+' · скан страницы','авто',''])
        elif suffix=='.img' and 'dgt-ortos/' in p:
            result.setdefault(p,['ортофото',[],Path(p).stem.split('-')[0],'география и картография','DGT · '+Path(p).stem,'авто',''])
        elif suffix in usage.PICTURES and '/small/' not in p and p.startswith(
                ('../library/','coimbra-timeline/library/','coimbra-timeline/images/','coimbra-timeline/refs/',
                 'architecture/','portugal/','conimbriga/','coimbra-timeline/newdocs/','coimbra-timeline/dossiers/','coimbra-timeline/castle/')):
            result.setdefault(p,['изображение',[],'','','','авто',''])
        elif suffix in ('.html','.txt') and r['role'] in ('library','web','acquisition'):
            result.setdefault(p,['веб-страница' if suffix=='.html' else 'текст',[],'','','','авто',''])
        elif suffix=='.md':
            titles[p]=(D/p).read_text('utf-8-sig',errors='replace')[:400].strip().split('\n')[0].strip('# ')
            result.setdefault(p,['опись' if p.endswith('LIST.md') else 'заметка',[],'','','','авто',''])
    for p in (H/'facts').glob('*.md'):
        path=p.relative_to(D).as_posix()
        titles[path]=p.read_text('utf-8-sig').splitlines()[0].strip('# ')
        result.setdefault(path,['заметка',[],'','','','авто',''])
    # A reading log can arrive before the next binary inventory.
    for guide in D.glob('*/library/*/**/LIST.md'):
        p=guide.relative_to(D).as_posix()
        if p in result:continue
        titles[p]=guide.read_text('utf-8-sig').splitlines()[0].strip('# ')
        result[p]=['опись',[],'','',titles[p],'авто','']
    medieval='coimbra-timeline/library/indexes/medieval/LIST.md'
    if medieval in result:
        result[medieval]=['опись',['ponte-velha','portagem','porta-do-sol'],'около 1400',
                         'мосты, улицы и площади, стены и ворота, вода и водоотвод',
                         'Coimbra Medieval · Ponte Afonsina, Portagem, Porta do Sol, Fonte dos Judeus, Porta do Castelo','авто','']
    scan_paths={p[-14:]:p for p in catalog if '/old/conimbricense/' in p}
    first,second=scan_paths.get('1877/p0170.jpg'),scan_paths.get('1879/p0004.jpg')
    if first in result and second in result and catalog[first]['sha256']==catalog[second]['sha256']:
        for path in (first,second):
            result[path][2]='1877'
            result[path][4]='O Conimbricense · Архив повторяет № 3155 от 23.10.1877 вместо с. 2–3 № 3280 от 07.01.1879. Проверены изображения 91608 и 91619. См. NEWS.md.'
    for p,original in copies.items():
        titles.setdefault(p,titles[original])
        pdfs[p]=pdfs[original]
        if p not in result:result[p]=[*result[original][:5],'авто',result[original][6]]
    print('Files',len(result),flush=True)
    for p,v in result.items():
        kind,ids,when,topic,why,by,look=v
        stem=Path(p).stem
        if stem in ('original','text','index','README','LIST'):stem=Path(p).parent.name
        title=titles.get(p,'')
        share=city.get(copies.get(p,p),0)/max(1,int(pdfs.get(p,{}).get('text_pages',0)))
        scope,reason=sub.geography(p,title,ids,kind,share)
        decision=reviewed.get(copies.get(p,p))
        if decision:
            scope,reason=decision['scope'].split(),decision['basis']
        if p in pdfs and not int(pdfs[p]['pages']):
            v[0]='ошибка загрузки'
            v[6]='Нет страниц PDF. Проверить загрузку.'
        if by=='авто' and p.endswith(('.txt','.html')) and re.search(r'\b(?:404 not found|page not found|pagina nao encontrada|doi not found|nicht gefunden|access denied)\b',plain(title)):
            v[0]='ошибка веб-страницы'
            v[6]='Нет материала по сохранённому адресу.'
        if stem.startswith('presentazione-di-powerpoint-web-c0842'):
            title='Quinta da Conraria'
            ids=['quinta-da-conraria']
            v[1]=ids
        if stem.startswith('cappelletto-2019-urbanisation'):
            title='Urbanisation in the time of Claudius in the western provinces of the Empire'
        if stem.startswith(('instituto-1883-','conimbriga-1923','conimbriga-journal-')):
            v[0]='журнал'
        if by=='авто' and not why and p in guides:v[4]=guides[p][1]
        if '/old/periodicals/' in p or '/old/instituto/' in p:
            series=next((label for key,label in [('archivo','Archivo Pittoresco'),('occidente','O Occidente'),
                ('panorama','O Panorama'),('instituto','O Instituto'),('revista-scientifica','Revista Scientifica'),
                ('annuario','Annuario'),('jornal-coimbra','Jornal de Coimbra')] if stem.startswith(key)), '')
            year=re.search(r'\b(18\d\d)\b',stem)
            if by=='авто':
                v[4]=series
                v[2]=year[1] if year else ''
        # A local research target on a comparative source is not its subject.
        related=[]
        if (p.startswith('portugal/library/archives/centro/') or scope==['conimbriga'] or '/Aeminium-theatres/' in p
            or '/conimbriga-content-' in p) and 'coimbra' not in scope:
            # Some surveys contain local sections, even if the whole volume has a broader scope.
            specific=stem.startswith(('reis-2004-termas','reis-2015-lusitaniae','tente-deman-ceramica',
                                      'real-2022-lorvao','trindade-2015-banhos','trindade-2009-urbanismo'))
            related=[k for k in ids if k in objects and not specific and k!='mosteiro-de-lorvao']
            v[1]=[k for k in ids if k not in related]
            if related and by=='авто':
                v[3]=''
                v[4]=''
        if by=='авто' and not v[4] and p.endswith(('.txt','.html')) and title:v[4]=title
        paper=first if first and p==second and catalog[first]['sha256']==catalog[second]['sha256'] else p
        if paper in newspapers:
            row=newspapers[paper]
            if not decision:
                scope=row['scope'].split()
                reason='OCR · упоминания на листе. Темы могут относиться к разным статьям'
            themes=['периодика']+[x for x in row['themes'].split(' | ') if x]
            if by=='авто' and p not in (first,second):
                v[3]=', '.join(themes)
                v[4]=row['overview']
                if row['places']:v[4]+=' · '+row['places']
                v[6]='OCR · '+row['words']+' слов и знаков. Проверить строки на скане'
            v.extend([scope,reason,themes,[],[o for o in row['objects'].split() if o not in v[1]]])
            continue
        if '/old/conimbricense/' in p or ('/old/instituto/' in p and p.endswith('.jpg')):
            v.extend([scope,reason,['периодика'],[],[]])
            continue
        here=norm(stem+' '+title)
        candidates=[]
        if 'conimbriga' in scope:
            candidates=['conimbriga',*sub.matches(sub.SITE_NAMES,here+' '+norm(topic))]
        if 'coimbra' in scope and not stem.startswith('carvalho-silva-2021-south-gaulish'):
            candidates+=sub.matches(sub.LANDMARKS,here)
            if '/castle/' in p:candidates.append('castle')
            if ('/ces-santa-cruz/' in p or '/commons-santa-cruz/' in p or '/couceiro-ega-santa-cruz/' in p
                    or stem.startswith('couceiro-graphical-heritage')):candidates.append('mosteiro-de-santa-cruz')
            if '/Santo-Agostinho/' in p:candidates.append('capela-de-santo-agostinho-cerca')
            if '/commons-se-velha/' in p or '/heritage-2024-se-velha' in p:candidates.append('se-velha')
            if '/commons-jardim/' in p:candidates.append('jardim-botanico')
            if '/tower-santa-cruz/' in p:candidates.append('torre-dos-sinos-de-santa-cruz')
        suggested=list(dict.fromkeys(k for k in candidates if k not in v[1]))
        if by=='авто' and v[0]!='ошибка загрузки':
            v[1]=list(dict.fromkeys(v[1]+suggested))
            suggested=[]
        words=norm(' '.join([stem,title,v[3],*books.get(p,{}).get('g',[])]))
        themes=sub.matches(sub.THEMES,words)
        if '/numismatics/' in p:themes.append('монеты')
        if '/Santo-Agostinho/' in p:themes.append('церкви и соборы')
        if 'mosteiro-de-santa-cruz' in candidates:themes.append('монастыри')
        if stem.startswith('sousa-fabrica-de-santo-antonio'):themes.append('керамика и стекло')
        if stem.startswith('macias-castelos-'):themes.append('археология')
        if '/newdocs/houses/' in p:themes.append('дома и жильё')
        if '/newdocs/plans/' in p:themes.append('планы и карты')
        if '/today26-commons-solum/' in p:themes.append('фотографии и виды')
        if 'dgt-ortos/' in p or '/dossiers/today/' in p and p.endswith('.webp'):themes.append('география и картография')
        if '/cmc/evidence/' in p or '/documents/cmc/' in p:themes.append('муниципальная опись')
        if '/old/periodicals/' in p or '/pics-books/occn/' in p or 'arquivo-pitoresco' in p:themes.append('периодика')
        if '/castle-' in p:themes.append('стены и ворота')
        if '/old-houses/' in p or kind=='опись домов':themes.append('дома и жильё')
        if '/toponimia/' in p:themes.append('топонимия')
        if '/sevelha/' in p:themes.append('церкви и соборы')
        if '/pics-alta/' in p and 'coimbra' in scope:themes.append('исторический центр Коимбры')
        if '/refs/flights-' in p:themes.append('виды сверху')
        if '/images/' in p and kind in ('гравюра','фото','открытка','литография'):themes.append('фотографии и виды')
        if 'interiors' in v[1]:themes.append('интерьеры')
        if 'coimbra' not in scope and 'исторический центр Коимбры' in themes:themes.remove('исторический центр Коимбры')
        if 'coimbra' in scope and {'upper-town','upper-town-demolished','baixa'} & set(v[1]):
            themes.append('исторический центр Коимбры')
        if kind in ('газета','журнал'):themes.append('периодика')
        if kind=='план':themes.append('планы и карты')
        themes+= [key for key,_,_ in SIGNS if key+': с.' in look]
        if not v[3] and by=='авто':
            v[3]=', '.join(dict.fromkeys(themes[:3])) or next((SUBJECTS[k] for k in v[1] if k in SUBJECTS),'')
        v.extend([scope,reason,list(dict.fromkeys(themes)),related,suggested])
    # Identical editions sometimes have separate notes and differently spelled
    # titles. Keep the notes, but make the common subject discoverable on all paths.
    equivalents=defaultdict(list)
    for path,original in copies.items():equivalents[original].append(path)
    for original,others in equivalents.items():
        group=[original,*others]
        known=[p for p in group if result[p][7]!=['unknown']]
        if not known:continue
        src=result[known[0]]
        if any(result[p][7]!=src[7] for p in known):continue
        topics=list(dict.fromkeys(t for p in group for t in result[p][9]))
        ids=list(dict.fromkeys(k for p in group for k in result[p][1]+result[p][11]))
        for path in group:
            dest=result[path]
            if dest[7]==['unknown']:
                dest[7:9]=[src[7],'Идентичный PDF · '+Path(known[0]).name+' · '+src[8]]
            dest[9]=topics
            dest[11]=[k for k in ids if k not in dest[1]+dest[10]]
    # Do this after classifying the PDF. An OCR file in the same folder can
    # have a generic name, a misleading publisher title or no header at all.
    for path,original in extracts.items():
        if path not in result or original not in result:continue
        dest,src=result[path],result[original]
        if dest[5]!='авто' or dest[0]!='текст' or src[0]=='ошибка загрузки':continue
        dest[7:9]=[src[7],'Текстовая копия · '+Path(original).name+' · '+src[8]]
        dest[9:11]=[src[9],src[10]]
        dest[11]=list(dict.fromkeys(k for k in src[1]+src[11] if k not in dest[1]))
        if not dest[3]:dest[3]=src[3]
    return copies

def main():
    objects,result,name,city=collect()
    print('Inventory',len(result),flush=True)
    copies=expand(result,city,objects)
    print('Scope and subject index',len(result),flush=True)
    contents=defaultdict(list)
    for r in rows('contents.tsv'):
        key=norm(r['title'])
        contents[r['path']].append([r['title'],int(r['pdf_page'] or 0),int(r['index_page'] or 0),
                                   r['printed_page'],sub.explicit(key),sub.matches(sub.THEMES,key)])
    pages=defaultdict(dict)
    for r in rows('place-hits.tsv'):
        pages[r['pdf']][r['id']]=r['pdf_pages']
    with (H/'tags.tsv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n')
        w.writerow(COLUMNS)
        for path,(kind,ids,when,topic,why,by,look,scope,basis,themes,related,suggested) in sorted(result.items()):
            w.writerow([path,kind,' '.join(ids),when,topic,why,look,by,' '.join(scope),basis,' | '.join(themes),
                        ' '.join(related),' '.join(suggested),len(contents.get(copies.get(path,path),[]))])
    external={}
    for r in rows('images.tsv'):
        if r['path']:continue
        ids=r['shows'].split()
        scope=['conimbriga'] if 'conimbriga' in ids else ['coimbra']
        external[r['id']]=[PICTURES.get(r['type'],r['type']),ids,r['from'],'','',0,'',scope,
                           'Фототека · по подписи',sub.matches(sub.THEMES,norm(r['title'])),[],[]]
    used={i for v in result.values() for i in v[1]+v[10]+v[11]}|set(objects)|set(SUBJECTS)|{k for v in external.values() for k in v[1]}
    names={i:name(i) for i in sorted(used)}
    compact={p:[*v[:5],int(v[5]=='вручную'),*v[6:]] for p,v in result.items()}
    meta=dict(scopes=sub.SCOPES,groups=sub.FAMILIES,contents=contents,pages=pages,copies=copies,external=external,
              objects={k:[r['pt'],r['ru'],r['alias']] for k,r in objects.items()})
    (H/'tags.js').write_text('window.atlasTags='+json.dumps([names,compact,meta],ensure_ascii=False,separators=(',',':'))+';\n','utf8')
    def cell(s):return str(s).replace('|','&#124;').replace('[','(').replace(']',')') or '—'
    kinds=Counter(v[0] for v in result.values());hand=sum(v[5]=='вручную' for v in result.values())
    empty=sum(not v[1] and not v[3] and not v[9] and not v[11] for v in result.values())
    scopes=Counter(s for v in result.values() for s in v[7])
    pdfs=rows('pdf.tsv')
    review=[]
    for p,v in sorted(result.items()):
        problems=[]
        if v[0]=='ошибка загрузки':problems.append('нет страниц PDF')
        if v[0]=='ошибка веб-страницы':problems.append('ошибка веб-страницы')
        if 'unknown' in v[7]:problems.append('уточнить охват')
        if not (v[1] or v[3] or v[9] or v[11]):problems.append('уточнить тему')
        if problems:review.append((p,v[0],' · '.join(problems),v[3],v[4]))
    from crosswalk import tsv
    tsv('tag-review.tsv','path kind check topic why',review)
    by=defaultdict(list)
    for p,v in result.items():
        if v[5]=='вручную':
            for i in v[1]:by[i].append((p,v))
    out=['# Метки источников: что это, о чём, зачем','',
     '[Атлас с фильтром по меткам](index.html) · [Все метки таблицей](tags.tsv) · [Метки, поставленные вручную](tags-hand.tsv)','',
     f'Размечено {len(result)} файлов: {hand} вручную, остальные автоматически. Без объекта и темы осталось {empty}.','',
     '[Поиск и оговорки](../CATALOG.md#охват-объекты-и-оглавления) · [Оглавления](contents.tsv) · [Что надо проверить](tag-review.tsv)','',
     f'В основной описи {len(pdfs)} разных файлов с расширением PDF. Из них {sum(not int(r["pages"]) for r in pdfs)} без доступных страниц. В {len(contents)} файлах найдены закладки или печатные оглавления. Файлы с совпадающими байтами и служебные текстовые копии могут давать несколько путей к одному источнику.','',
     'Охват указывает на территорию источника. Несколько меток возможны одновременно. Строки периодики считаются по файлам, включая отдельные сканы. В колонке «Основание» атлас поясняет привязку. Автоматический поиск по меткам и именам требует проверки по самому листу.','',
     '| Охват | Путей |','|---|---:|',*[f'| [{label}](index.html?scope={key}) | {scopes[key]} |' for key,label in sub.SCOPES.items()],'',
     'В таблице сохранены ручные описания. Дополнительные темы, подсказки по названию и привязки для сравнения отделены от предмета источника. Для уточнения охвата используйте правила в «subjects.py».','',
     'Поле «что искать» указывает страницы PDF, где в тексте есть подписи к планам, размеры, старые названия улиц, владельцы домов. Страницы отобраны программой, поэтому их надо открыть и прочитать. У сканов без текста таких страниц нет.','',
     'Чтобы исправить метку, внесите строку с путём файла в `tags-hand.tsv` и запустите `python -X utf8 sites/catalog/tags.py`. Страницы «что искать» пересчитывает `look.py`.','',
     '## Виды источников','','| Вид | Файлов |','|---|---:|',*[f'| {k} | {n} |' for k,n in kinds.most_common()],'',
     '## Новое по объектам','','Только ручные метки. В скобках указан период.','']
    for i in sorted(by,key=lambda x:plain(name(x))):
        out+=[f'### {cell(name(i))} · {i}','']
        for p,(k,_,w,_,y,_,l,*_) in sorted(by[i],key=lambda x:(x[1][0],x[0])):
            out.append(f'- {k}{" ("+w+")" if w else ""}: [{cell(y)}](../{quote(p,safe="/.-_")})'+('. Искать: '+cell(l) if l else ''))
        out.append('')
    (H/'TAGS.md').write_text('\n'.join(out)+'\n','utf8')
    print('Tags',len(result),'hand',hand,'empty',empty,dict(kinds))
    unknown=sorted({i for v in result.values() if v[5]=='вручную' for i in v[1]}-set(objects)-set(SUBJECTS))
    if unknown:print('Unknown ids in tags-hand.tsv:',*unknown)
if __name__=='__main__':main()
