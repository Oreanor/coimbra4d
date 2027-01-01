"""Publish the offline atlas, plate previews, linked documents and object lists."""
from crosswalk import H,D,C,read,rows,tsv,flat
from moved import MANIFEST,acquisitions,place
import json,re,hashlib
from collections import Counter,defaultdict
from urllib.parse import quote
from pathlib import Path
R='coimbra-timeline/library/research-26/'
files=read(C/'hashes.json')
items=read(C/'items.json')
received=acquisitions()
byfile={x[2]:x for x in items if x[2] and x[0]!='Объект'}
byid={x[9]:x for x in items if x[9]}
lookup={x['id']:x for x in received}
delivered={x['file'] for x in received if x['added']}
def safe(t):
    return flat(str(t or '')).replace('|','&#124;').replace('[','(').replace(']',')') or '—'
def href(k):
    return '../'+quote(k,safe='/.-_#=')
def save(name,lines):
    (H/name).write_text('\n'.join(lines)+'\n',encoding='utf8')
out=H/'plates'
out.mkdir(exist_ok=True)
plates=[]
guide=['# Выбранные листы','', '[Атлас с миниатюрами](index.html) · [Путеводитель](../CATALOG.md)','',
       'Номера страниц PDF от начала файла. Дата модели и дата публикации часто различаются. Для изображений в описи можно найти исходный ID.','',
       '| Файл | Как читать | Каталог или публикация |','|---|---|---|']
for row in (H/'plates.txt').read_text('utf8').splitlines():
    if not row.strip() or row.startswith('#'):continue
    code,p,title,note,*assets=row.split('|')
    if len(assets)>1:
        raise ValueError('Expected at most one high-resolution image per sheet')
    if assets and not (D/assets[0]).is_file():
        raise FileNotFoundError(assets[0])
    if p:
        k=place((code[1:] if code.startswith('@') else R+code)+'.pdf')
        target=out/(files[k][2][:14]+'-'+p+'.jpg')
        if not target.exists():
            import pypdfium2 as pdf
            with pdf.PdfDocument(D/k) as doc:
                pg=doc[int(p)-1]
                bitmap=pg.render(scale=1050/max(pg.get_width(),pg.get_height()))
                bitmap.to_pil().convert('RGB').save(target,'JPEG',quality=86,optimize=True)
                pg.close()
        detail=byfile.get(k)
        label=Path(k).name+' · PDF '+p
        path=k+'#page='+p
        src=detail[5] if detail else ''
        thumb=target.relative_to(D).as_posix()
        year=end=''
        extra=detail[1] if detail else ''
    else:
        detail=byid.get(code) or byfile[lookup[code]['file']]
        path=detail[2]
        thumb=detail[6] or path
        src=detail[5];label=code
        year,end=detail[7:9]
        extra=detail[1]+' '+detail[4]
    tags='selectedplate '+extra
    if assets:
        tags+=' png '+assets[0]
    plates.append(['Лист',title,path,note,tags,src,thumb,year,end,label,0,*assets])
    source='[источник]('+src+')' if str(src).startswith('http') else '—'
    if assets:
        source+=' · [PNG]('+href(assets[0])+')'
    guide.append(f'| [{safe(title)}]({href(path)}) | {safe(note)} | {safe(label)} · {source} |')
save('PLATES.md',guide)
cmc=rows('municipal.tsv')
review={r['inventory']:r for r in rows('cmc/audit.tsv')}
reg=[]
for x in cmc:
    match=review[x['inventory']]
    desc=' • '.join([x['freguesia'],'CMC '+x['inventory'],'PDF '+x['pdf_page'],match['label'],match['project_ids'].replace(' ',' | ')])
    reg.append(['Опись CMC',x['place_and_object'],place(R+'town/cmc-2009-patrimonio-edificado-coimbra-town-cmc.pdf')+'#page='+x['pdf_page'],desc,x['original'],lookup['wt67.pdf']['page'],'','','',x['inventory'],0])
for row in rows('cmc/evidence/SOURCES.tsv'):
    path=place('catalog/cmc/evidence/'+row['file'])
    picture=path.endswith('.jpg')
    reg.append(['Фото' if picture else 'PDF',row['title'],path,'CMC '+row['cmc']+' · '+review[row['cmc']]['place_and_object'],
                row['use'],row['url'],path if picture else '','','',row['cmc'],0])
objects={v['id']:v for v in rows('objects.tsv')}
coverage={v['id']:v for v in rows('coverage.tsv')}
content=['# Объекты и прямые ссылки','','[Атлас](index.html) · [Сводка](coverage.tsv) · [Страницы по именам](place-hits.tsv) · [Усадьбы](ESTATES.md) · [Муниципальная опись](municipal.tsv)','',
         'Один идентификатор на строку. Имена в разных подсистемах могут совпадать. В скобках после названия указан ключ для поиска в общем файле. Персоналии из карточек могут обозначать учреждение или пользователя. Автоматические попадания по названиям не проверяют тождество объекта.','']
for kind,count in sorted(Counter(v['kind'] for v in objects.values()).items()):
    content.extend(['## '+kind+' · '+str(count),'','| Название и ID | Статус | Источники | Изображения | PDF по имени | Владельцы по карточке |','|---|---|---:|---:|---:|---|'])
    for slug,v in objects.items():
        if v['kind']!=kind:continue
        pos=coverage[slug]
        label=f"[{safe(v['pt'])}]({href(v['source'])}) ({slug})"
        if (H/'facts'/(slug+'.md')).is_file():
            label+=f' · [Обмеры и источники](facts/{slug}.md)'
        content.append('| '+' | '.join([label,v['status'],v['cites'],v['pictures'],pos['pdf_matches'],safe(v['owners'])])+' |')
    content.append('')
save('OBJECTS.md',content)
rec=['# Проверенные поступления','','[Путеводитель](../CATALOG.md) · [Выбранные листы](PLATES.md) · [JSON с SHA-256 и URL](../'+MANIFEST+')','',
     'Ссылки на уже имеющиеся байтовые копии вынесены в конец. Издание может состоять из нескольких файлов. У блога TXT хранит извлечённый текст, переход к оригиналу ведёт в архив или на сайт. Даты на сайтах могут отражать дату оцифровки. До публикации нужно проверить права по источнику.','']
group=defaultdict(list)
for x in received:
    name=('theatres' if x['was'].startswith('architecture/Aeminium-theatres/') else x['was'][len(R):].split('/')[0]) if x['added'] else 'z'
    group[name].append(x)
sections={'bridge':'Переправа и аналоги','roman':'Aeminium','town':'Город и здания','gardens':'Парки','estates':'Усадьбы, газеты и Celas','conimbriga':'Conímbriga','uc':'Estudo Geral · университет','archive':'Internet Archive','blog':'Блоги, рисунки и фотографии','z':'Совпавшие файлы · новый экземпляр не создавался'}
sections['theatres']='Театр и амфитеатр · архитектурное досье'
for n in sorted(sections,key=lambda k:k=='z'):
    rec.extend(['## '+sections[n]+' · '+str(len(group[n])),'','| Материал | Атрибуция | Объём | Опись и файл | Что это и зачем |','|---|---|---|---|---|'])
    for x in sorted(group[n],key=lambda t:(t['title'].casefold(),t['file'])):
        title='['+safe(x['title'])+']('+href(x['file'])+')'
        volume=str(x['pages'])+' с.' if 'pages' in x else str(x['width'])+'×'+str(x['height']) if 'width' in x else 'текст'
        label='RCAAP' if 'rcaap.pt/' in x['page'] else 'источник'
        refs='['+label+']('+x['page']+')'
        if x.get('download_status')=='local-copy':
            refs+=' · [PDF в проекте]('+href(x['file'])+')'
        elif x['page']!=x['download']:
            refs+=' · [скачать]('+x['download']+')'
        rec.append('| '+' | '.join([title,safe(x['author']+' '+x['year']),volume,refs,safe(x['note'])])+' |')
    rec.append('')
save('ACQUIRED.md',rec)
for x in items:
    if x[0]=='Объект':
        v=coverage[x[9]]
        x[3]+=' • PDF по названию '+v['pdf_matches']
        if x[8]=='2026' and not objects[x[9]]['to']:x[8]='…'
    if x[0]=='PDF' and x[2] in delivered:x[4]+=' поступления'
    if x[0]=='PDF':
        name=Path(x[2]).stem
        if name.startswith('cappelletto-2019-urbanisation'):
            x[1]='Urbanisation in the time of Claudius in the western provinces of the Empire'
        if name.startswith('presentazione-di-powerpoint-web-c0842'):x[1]='Quinta da Conraria · Quinta biológica e pedagógica'
        if '/old/instituto/' in x[2] or '/old/periodicals/' in x[2]:
            x[1]=name.replace('-',' ')
# Include individually tagged images and saved pages from subsequent deliveries.
# Existing atlas rows (including PDF entries) keep their source metadata.
for b in read(D/'coimbra-timeline/literature/books.json'):
    entry=byfile.get(b.get('file'))
    if entry and entry[0]=='PDF' and entry[1].endswith('.pdf'):
        entry[1]=b['t']
        entry[3]=' · '.join([b['a'],b['y'],entry[3]])
represented={files[p][2] for p in byfile if p in files}
for tag in rows('tags.tsv'):
    path=tag['path']
    if path.endswith('/LIST.md') and '/library/' in path and path not in byfile:
        title=(D/path).read_text('utf-8-sig').splitlines()[0].strip('# ')
        items.append(['Заметка',title,path,tag['why'],tag['objects'],'','','','','',0])
        continue
    if path in byfile or path not in files or files[path][2] in represented:continue
    picture=Path(path).suffix.lower() in ('.jpg','.jpeg','.png','.webp','.gif','.tif','.tiff')
    if not picture and not path.endswith(('.txt','.html','.img')):continue
    if path.endswith('.img'):
        items.append(['Ортофото',tag['why'],path,'DGT',tag['topic'],'',path,tag['period'],tag['period'],'',0])
        continue
    if '/toponimia/' in path or '/sevelha/' in path:continue
    if not picture and (path.endswith('.pdf.txt') or path.endswith('/original.html') and path[:-13]+'text.txt' in files):continue
    represented.add(files[path][2])
    info={}
    if path.endswith('.txt') and '/library/' in path:
        with (D/path).open(encoding='utf-8-sig',errors='replace') as f:
            for line in f.read(2048).splitlines():
                key,sep,value=line.partition(': ')
                if not sep or key not in ('TITLE','ADDRESS','NAMES','URL'):break
                info[key]=value.strip()
    title=info.get('TITLE') or (tag['why'] if picture or tag['by']=='авто' else '') or Path(path).stem
    if title in ('original','text'):title=Path(path).parent.name.replace('-',' ')
    desc=' · '.join(info[key] for key in ('ADDRESS','NAMES') if key in info)
    scan=picture and '/old/' in path
    if scan:title=tag['why'].split(' · ')[0]+' · '+' / '.join(path.split('/')[-2:])
    year=tag['period'] if scan and tag['period'].isdigit() else ''
    category='Сканы периодики' if scan else 'Фото' if picture else 'Текст'
    items.append([category,title,path,desc,tag['objects'],info.get('URL',''),
                  path if picture and not scan else '',year,year,'',int('interiors' in tag['objects'].split())])
data=plates+items+reg
(H/'data.js').write_text('window.atlas='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n','utf8')
print(len(plates),'selected,',len(reg),'CMC,',len(data),'total',flush=True)

def integer(n):
    return f'{n:,}'.replace(',',' ')
def size(n):
    return f'{n/1000000000:.2f}'.replace('.',',')+' ГБ'
stats=read(H/'stats.json')
acquired=[x for x in received if x['added']]
found=Counter(Path(x['file']).suffix for x in acquired)
report=['# Вся папка docs · исходное состояние и результат','','[Путеводитель](../CATALOG.md) · [Атлас](index.html) · [Полный файловый реестр](files.tsv) · [Точные счётчики](stats.json) · [Поступления поштучно](ACQUIRED.md)','',
        'В начальном замере было **520 PDF, 457 различных по содержимому**. В старом каталоге изображений было 3 425 записей, включая 3 216 местных файлов и 209 позиций без местной копии. Этот каталог оставлен отдельно. Списки объектов и папки пополнялись и другими участниками во время работы. Поэтому поступления этой подборки подсчитаны непосредственно по реестру скачивания.','',
        f"В реестре **{len(received)} записи**. Сохранено **{len(acquired)} новых файлов** ({size(stats['new_bytes'])}). В остальных {len(received)-len(acquired)} случаях контрольная сумма SHA-256 совпала с имеющейся копией. Добавлено PDF — {found['.pdf']} ({integer(sum(x.get('pages',0) for x in acquired))} страниц), изображений — {found['.png']+found['.jpg']}, текстов — {found['.txt']}. В подсчёт входят отдельно загруженные PDF по театрам. Дополнительно подготовлены 24 JPG со страницами для досье. Число файлов может отличаться от числа самостоятельных публикаций.",'',
        '## Текущая опись','',
        '| Что подсчитано | Количество |','|---|---:|',
        f"| Файлы в docs без самой системы каталога | {integer(stats['files'])} · {size(stats['bytes'])} |",
        f"| Разных файлов по SHA-256 | {integer(stats['unique'])} |",
        f"| PDF с копиями / без байтовых копий | {stats['pdf']} / {stats['unique_pdf']} |",
        f"| Страниц в разных PDF / с извлечением более 40 знаков | {integer(stats['pages'])} / {integer(stats['readable_pages'])} |",
        f"| PDF с хорошим, редким, практически отсутствующим текстовым слоем | {stats['pdf_layers'].get('text',0)} / {stats['pdf_layers'].get('sparse',0)} / {stats['pdf_layers'].get('no-text',0)} |",
        f"| Позиции в атласе / отобранные листы | {integer(len(data))} / {len(plates)} |",
        f"| Идентификаторы объектов / готовые карточки | {stats['objects']} / {stats['cards']} |",
        f"| Записи о владельцах и пользователях / ссылки в карточках | {stats['owners']} / {integer(stats['card_sources'])} |",
        f"| Пары «название объекта и PDF» / усадьбы с совпадениями из {stats['estates']} | {integer(len(rows('place-hits.tsv')))} / {sum(int(x['pdf_matches'])>0 for x in rows('estates.tsv'))} |",
        f"| Строки описи CMC / разные номера | {len(cmc)} / {len(set(x['inventory'] for x in cmc))} |",
        f"| Возможные библиографические записи / контексты Alarcão | {integer(stats['bibliography'])} / {integer(stats['alarcao'])} |",
        f"| Карточки репозитория UC в отдельном списке | {len(rows('uc-links.tsv'))} |",'',
        'Текстовый слой оценён до добавления OCR Россы. Сумма страниц учитывает самостоятельные файлы, в том числе разные издания и фрагменты. Цифры не означают, что все листы прочитаны вручную. Атлас объединяет разные типы записей, включая указатели к тем же файлам.','',
        '## Распределение по папкам','','| Папка | Файлов | PDF с копиями | Объём, МБ |','|---|---:|---:|---:|']
inventory=defaultdict(list)
for k,v in files.items():
    bits=k.split('/')
    directory='/'.join(bits[:2]) if len(bits)>2 and bits[0]=='coimbra-timeline' else bits[0]
    inventory[directory].append((k,v[0]))
for d,ls in sorted(inventory.items()):
    report.append(f"| [{d}]({href(d)}/) | {integer(len(ls))} | {sum(k.lower().endswith('.pdf') for k,n in ls)} | {sum(n for k,n in ls)/1000000:.1f} |")
report+=['','## По типам объектов','',
         'Первые две колонки считают идентификаторы. В следующих колонках учитываются прямые связи с картинкой и поиск вариантов названия в тексте PDF. Отсутствие связи часто означает другое написание, соседний адрес или отсутствие текстового слоя. Наличие упоминания не доказывает правильность адреса или эпохи.','',
         '| Тип | ID | Карточки | Есть изображение | Название найдено в PDF | В том числе в collections |','|---|---:|---:|---:|---:|---:|']
for kind in sorted(set(v['kind'] for v in coverage.values())):
    ls=[v for v in coverage.values() if v['kind']==kind]
    report.append(f"| {kind} | {len(ls)} | {sum(v['status']=='card' for v in ls)} | {sum(int(v['images'])>0 for v in ls)} | {sum(int(v['pdf_matches'])>0 for v in ls)} | {sum(int(v['new_pdf_matches'])>0 for v in ls)} |")
report+=['','## Проверить в первую очередь','']
for issue,n in Counter(x['flag'] for x in rows('gaps.tsv')).items():
    report.append(f'- {issue.capitalize()} — {n} ID.')
report+=['', 'В [таблице файлов](files.tsv) поле warning заполнено у '+str(stats['bad_media'])+' файлов. Старые файлы оставлены на месте. См. также [проверку ссылок из карточек](card-sources.tsv) и [сопоставление дубликатов](duplicates.tsv).','',
         'Усадьбы из исходного списка без прямого совпадения по выбранным словосочетаниям в PDF — '+', '.join(v['object'] for v in rows('estates.tsv') if not int(v['pdf_matches']))+'. Проверить варианты и номер CMC в [таблице](estates.tsv).','']
save('RESULTS.md',report)
