"""Tag every source: what it is, which objects it serves, which years, why we keep it.

Hand tags live in tags-hand.tsv and always win. All other tags are derived from the
title, the picture list, the cards and the names found in the text. They are marked "авто".
Run after crosswalk.py and look.py. Writes tags.tsv, tags.js and TAGS.md.
"""
import csv,json,re,unicodedata
from collections import Counter,defaultdict
from pathlib import Path
from urllib.parse import quote
H=Path(__file__).resolve().parent
D=H.parent
COLUMNS=['path','kind','objects','period','topic','why','look']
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
TOPICS={'college':'колледжи','church':'церкви','chapel':'церкви','convent':'монастыри','monastery':'монастыри','palace':'дворцы','manor':'усадьбы',
 'quinta':'усадьбы','villa':'дома','factory':'фабрики','gate':'стены и ворота','tower':'стены и ворота','garden':'сады','hospital':'больницы',
 'fountain':'вода','aqueduct':'вода','bridge':'мосты','theatre':'театры','market':'рынки','station':'транспорт','square':'улицы и площади'}
RULES=[('диссертация',r'dissertac|mestrado|doutoramento|\btese\b|master.s thesis|phd thesis|prova final|licenciatura em'),
 ('каталог',r'\bcatalogo|catalogue|exposicao'),('путеводитель',r'\bguia\b|roteiro|rota turistica|guidebook'),
 ('отчёт',r'relatorio|acompanhamento arqueologico|memoria descritiva|\breport\b'),
 ('документ',r'diario da republica|\bdecreto|portaria|\bata\b|edital|regulamento|classificacao|posturas|anuncio'),
 ('газета',r'gazeta|jornal d|noticias|conimbricense|panorama|diario de coimbra|\bpublico\b'),
 ('архивная опись',r'inventario|indice|arquivo distrital')]
def pdf_kind(row):
    title=plain(row['title']+' '+row['path'])
    opening=plain(row['opening'])[:600]
    pages=int(row['pages'])
    if pages<4 and re.search(r'\b(plan|planta|mapa|map|section|elevation|alcado|corte|levantamento|fig)\b|planta-|-corte-|-plan-',title):return 'план'
    if '/ampdf/' in row['path']:return 'фото' if pages<4 else 'альбом'
    for kind,rule in RULES:
        if re.search(rule,title) or kind=='диссертация' and re.search(rule,opening):return kind
    return 'книга' if pages>110 else 'статья' if row['layer']=='text' or pages>3 else 'скан'
def period(text):
    text=plain(text)
    years=[int(y) for y in re.findall(r'(?<![\d-])(1[0-9]{3}|20[0-2][0-9])(?!\d)',text)]
    if len(years)>1 and max(years)>min(years):return f'{min(years)}-{max(years)}'
    ages=re.findall(r'secul?os?\.? ([ivx]+)(?:\s*(?:a|e|-|ao)\s*([ivx]+))?\b',text)
    if ages:return '-'.join(x.upper() for x in ages[0] if x)+' век'
    if re.search(r'roman[oa]s?\b|aeminium|conimbriga',text) and not re.search('romanic|romano-byz',text):return 'римское время'
    if re.search('medieva|romanic|idade media',text):return 'средние века'
    return ''
def collect():
    objects={r['id']:r for r in rows('objects.tsv')}
    result={}
    look={r['path']:r['look'] for r in rows('look.tsv')}
    def put(path,kind,ids,when,topic,why,by):
        if path and path not in result:
            note=look.get(path,'')
            if kind=='опись домов':note='век и этажи уже собраны в HOUSES.md; в листе смотреть фотографию и описание фасада'
            result[path]=[kind,list(dict.fromkeys(ids)),when,topic,why,by,note]
    for r in rows('tags-hand.tsv'):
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
    hits=defaultdict(list)
    spread=Counter(r['id'] for r in rows('place-hits.tsv'))
    for r in rows('place-hits.tsv'):hits[r['pdf']].append((int(r['page_count']),r['id']))
    city={r['pdf']:int(r['pages']) for r in rows('city-pages.tsv')}
    def name(i):
        return objects[i]['ru'] or objects[i]['pt'] if i in objects else SUBJECTS.get(i,i.replace('-',' '))
    def theme(ids):
        for i in ids:
            if i in objects and objects[i]['kind'] in TOPICS:return TOPICS[objects[i]['kind']]
        return next((SUBJECTS[i] for i in ids if i in SUBJECTS),'')
    for r in rows('pdf.tsv'):
        path=r['path'];n=max(1,int(r['text_pages']))
        title=' '+re.sub('[^a-z0-9]+',' ',plain(r['title']+' '+path.rsplit('/',1)[-1]))+' '
        used=cards.get(path,[])
        # A castle or a church of the same name in another town is not ours: the text must be about Coimbra.
        ours=' coimbra ' in title or ' aeminium ' in title or city.get(path,0)>=.15*n
        # A name in the title counts at once. A name in the text needs a real share of the pages.
        named=[i for c,i in hits[path] if ' '+plain(i).replace('-',' ')+' ' in title]
        dense=[(c/n/(1+spread[i]/60),c,i) for c,i in hits[path] if c>=3 and (c>=.15*n or c>=25) and ours]
        strong=[i for _,_,i in sorted(dense,reverse=True)[:6]]
        ids=[*dict.fromkeys([*named,*used,*strong])]
        count={i:c for c,i in hits[path]}
        if used:why='Источник карточек: '+', '.join(name(i) for i in dict.fromkeys(used[:5]))
        elif ids:why='В тексте есть: '+', '.join(name(i)+(f' ({count[i]} с.)' if count.get(i) else '') for i in ids[:4])
        else:why=''
        put(path,pdf_kind(r),ids[:12],period(r['title']),theme(ids),why,'авто')
    for r in rows('images.tsv'):
        if r['status']!='local' or not r['path']:continue
        ids=r['shows'].split()
        when=r['from'] if r['from']==r['to'] or not r['to'] else r['from']+'-'+r['to']
        put(r['path'],PICTURES.get(r['type'],r['type']),ids,when,theme(ids),'Показывает: '+', '.join(name(i) for i in ids[:5]) if ids else '','авто')
    for path,ids in cards.items():
        kind='веб-страница' if path.endswith(('.html','.txt','.md')) else 'изображение' if path.lower().endswith(('.jpg','.png','.jpeg')) else 'файл'
        put(path,kind,ids,'',theme(ids),'Источник карточек: '+', '.join(name(i) for i in dict.fromkeys(ids[:5])),'авто')
    return objects,result,name
def main():
    objects,result,name=collect()
    with (H/'tags.tsv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n')
        w.writerow([*COLUMNS,'by'])
        for path,(kind,ids,when,topic,why,by,look) in sorted(result.items()):
            w.writerow([path,kind,' '.join(ids),when,topic,why,look,by])
    used={i for v in result.values() for i in v[1]}
    names={i:name(i) for i in sorted(used)}
    compact={p:[k,i,w,t,y,int(b=='вручную'),l] for p,(k,i,w,t,y,b,l) in result.items()}
    (H/'tags.js').write_text('window.atlasTags='+json.dumps([names,compact],ensure_ascii=False,separators=(',',':'))+';\n','utf8')
    def cell(s):return str(s).replace('|','&#124;').replace('[','(').replace(']',')') or '—'
    kinds=Counter(v[0] for v in result.values());hand=sum(v[5]=='вручную' for v in result.values())
    empty=sum(not v[1] and not v[3] for v in result.values())
    by=defaultdict(list)
    for p,v in result.items():
        if v[5]=='вручную':
            for i in v[1]:by[i].append((p,v))
    out=['# Метки источников: что это, о чём, зачем','',
     '[Атлас с фильтром по меткам](index.html) · [Все метки таблицей](tags.tsv) · [Метки, поставленные вручную](tags-hand.tsv)','',
     f'Размечено {len(result)} файлов: {hand} вручную, остальные автоматически. Без объекта и темы осталось {empty}.','',
     'Метки из шести полей: вид источника, объекты, период, тема, зачем нужен, что искать. Поле «зачем» в ручных метках написано после просмотра файла или его описания. '
     'Автоматическая метка опирается на название, опись снимков, ссылки карточек и имена в тексте. Она помогает искать, но не доказывает, что источник говорит именно об этом здании.','',
     'Поле «что искать» указывает страницы PDF, где в тексте есть подписи к планам, размеры, старые названия улиц, владельцы домов. Страницы отобраны программой, поэтому их надо открыть и прочитать. У сканов без текста таких страниц нет.','',
     'Чтобы исправить метку, внесите строку с путём файла в `tags-hand.tsv` и запустите `python -X utf8 docs/catalog/tags.py`. Страницы «что искать» пересчитывает `look.py`.','',
     '## Виды источников','','| Вид | Файлов |','|---|---:|',*[f'| {k} | {n} |' for k,n in kinds.most_common()],'',
     '## Новое по объектам','','Только ручные метки. В скобках указан период.','']
    for i in sorted(by,key=lambda x:plain(name(x))):
        out+=[f'### {cell(name(i))} · {i}','']
        for p,(k,_,w,_,y,_,l) in sorted(by[i],key=lambda x:(x[1][0],x[0])):
            out.append(f'- {k}{" ("+w+")" if w else ""}: [{cell(y)}](../{quote(p,safe="/.-_")})'+('. Искать: '+cell(l) if l else ''))
        out.append('')
    (H/'TAGS.md').write_text('\n'.join(out)+'\n','utf8')
    print('Tags',len(result),'hand',hand,'empty',empty,dict(kinds))
    unknown=sorted({i for v in result.values() if v[5]=='вручную' for i in v[1]}-set(objects)-set(SUBJECTS))
    if unknown:print('Unknown ids in tags-hand.tsv:',*unknown)
if __name__=='__main__':main()
