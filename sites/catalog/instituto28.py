from pathlib import Path
import csv,html,re,json,sys,unicodedata
H=Path(__file__).resolve().parent
T=H.parents[1]/'tmp/complete28'
def clean(s):return ' '.join(html.unescape(s).split())
def norm(s):return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
def lines():
 with (H/'series-28.tsv').open(encoding='utf-8-sig') as f:
  for row in csv.DictReader(f,delimiter='\t'):
   if row['series']!='O Instituto':continue
   v=int(row['number'].split()[-1]);code=row['url'].split('/')[-1];p=T/(code+'.json')
   if not p.exists():continue
   a=json.loads(p.read_bytes())
   cs={c['@id']:(i,c['images'][0]['resource']['@id'].replace('/full/!400,/', '/full/full/')) for i,c in enumerate(a['sequences'][0]['canvases'],1)}
   for s in a.get('structures',[]):
    links=[cs[x] for x in s.get('canvases',[]) if x in cs]
    if not links:continue
    t=clean(s['label']);u=norm(t).replace('sancta ','santa ').replace('santa-cruz','santa cruz')
    geo=[]
    for name,pattern in [('Конимбрига',r'\bconimbriga\b'),('Коимбра',r'\bcoimbra\b(?! do| de minas)'),('Centro',r'\b(?:mondego|condeixa|montemor.o.velho|figueira da foz|leiria|lousa|penacova|bucaco|bussaco|pombal|aveiro|viseu)\b'),('Португалия',r'\bportugal\b')]:
     if re.search(pattern,u):geo.append(name)
    tags=[name for name,pattern in [('Мондегу','mondego'),('Санта-Круш','santa cruz'),('Се-Велья','se[ -]velha'),('университет','universidade'),('археология','arch?eolog|excavac|escavac|antiguidades|romano'),('мосты',r'\bpontes?\b'),('улицы',r'\bruas?\b'),('церкви','egreja|igreja|cathedral|catedral'),('монастыри','mosteiro|convento'),('укрепления','castello|castelo|muralha|fortific'),('промышленность','industria|fabrica'),('вода','aguas|cheias|inundac'),('транспорт','caminho de ferro|estradas|viacao'),('указатель',r'\bindice') ] if re.search(pattern,u)]
    yield [v,row['year'],code,t,', '.join(geo),', '.join(tags),links[0][0],links[-1][0],links[0][1],row['url'],a['@id']],links

if __name__=='__main__':
 data=sorted((r for r,_ in lines()),key=lambda r:(r[0],r[2],r[6]))
 if len({r[2] for r in data})<93:
  with (H/'instituto-28.tsv').open(encoding='utf-8-sig') as f:
   data=list(csv.reader(f,delimiter='\t'))[1:]
  for row in data:
   for i in [0,6,7]:row[i]=int(row[i])
 cols='volume year item title place_in_title tags first_canvas last_canvas scan record manifest'.split()
 rules={'barbaca':'арка Барбакана','almedina':'Алмедина','toponimia':'топонимия','santa justa':'Санта-Жушта','santa clara':'Санта-Клара','santa cruz':'Санта-Круш','se velha':'Се-Велья, старый собор','inundac':'наводнения','aguas de coimbra':'водоснабжение','abastecimento d\'aguas':'водоснабжение','pacos das escolas':'университетский дворец','castelo de coimbra':'замок Коимбры','forais':'хартии','mondego':'Мондегу','conimbriga':'Конимбрига','aeminium':'Эминий','coimbra':'Коимбра','navegacao':'судоходство','industria':'промышленность','procissao':'процессии'}
 for r in data:
  label=norm(r[3]).replace('-',' ').replace('sancta ','santa ')
  r[5]=', '.join(dict.fromkeys([x for x in r[5].split(', ') if x]+[value for key,value in rules.items() if key in label]))
 with (H/'instituto-28.tsv').open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(cols);w.writerows(data)
 print(len(data),len(set(r[2] for r in data)),sorted(set(range(1,101))-set(r[0] for r in data)))
 local={p.stem.split('-')[-1]:'../'+p.relative_to(H.parent).as_posix() for p in (H.parent/'coimbra-timeline/library').glob('*/**/instituto-*-item-*.pdf')}
 clips={(p.stem.split('-')[-2],int(p.stem.split('-')[-1][1:])):'../'+p.relative_to(H.parent).as_posix() for p in H.parent.glob('*/library/subjects/instituto/*/oi-*-item-*-f*.pdf')}
 page="""<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>O Instituto · оглавления</title><style>
body{font:17px/1.5 system-ui;color:#183130;background:#f8f6ef;margin:auto;padding:2vw;max-width:980px}a{color:#006860}header{background:#f8f6ef;position:sticky;top:0;padding:12px 0;border-bottom:2px solid #184743}input,select,button{padding:.5em;font:inherit;max-width:94%;margin:.2em 0}article{padding:1em 0;border-bottom:1px solid #ccd4cb}small{display:block;color:#54625e}h1{font:2.1em Georgia;margin:.4em 0}</style>
<a href="usage.html">Журнал</a> · <a href="instituto-28.tsv">Выгрузка TSV</a> · <a href="https://almamater.uc.pt/bib-geral/journal/151327">Alma Mater</a>
<h1>O Instituto · оглавления</h1>
<p>Заголовки и порядок сканов по данным университета. Включены обложки, приложения и указатели внутри томов. Это рабочая выборка, оригиналы сводных указателей 1937 и 1949 годов пока не найдены.</p>
<p id="gaps"></p><p>Места и темы выделены по словам в заголовке. Упоминание места требует проверки. Ссылка ведёт на первый скан раздела. Нумерация листов IIIF может отличаться от PDF и печатных страниц. Если скан недоступен, откройте том.</p>
<header><input type="search" id="q" placeholder="Sé Velha, Mondego, мосты…" aria-label="Поиск по названию и меткам"> <select id="v" aria-label="Том"><option value="">Все тома</option><option value="early">1–90</option><option value="late">91–100</option></select> <select id="g" aria-label="Место"><option value="">Все места</option><option>Коимбра</option><option>Конимбрига</option><option>Centro</option><option>Португалия</option></select> <b id="total"></b></header>
<main></main><button id="more">Ещё 100</button>
<script>
const data=DATA, $=s=>document.querySelector(s), norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[-.,]/g,' ');
const vs=[...new Set(data.map(r=>r[0]))], terms=data.map(r=>norm(r.slice(0,6).join(' ')));
vs.forEach(n=>$('#v').add(new Option('Том '+n,n)));
$('#gaps').textContent='Карточек с разделами — '+new Set(data.map(r=>r[2])).size+'. Среди томов 1–100 нет заголовков для следующих номеров — '+Array.from({length:100},(_,i)=>i+1).filter(n=>!vs.includes(n)).join(', ')+'.';
let hits=[],i=0;
function search(){
 let words=norm($('#q').value).split(/\\s+/),v=$('#v').value,g=$('#g').value;
 hits=data.filter((r,j)=>(!v||(v=='early'?r[0]<=90:v=='late'?r[0]>=91:r[0]==v))&&r[4].includes(g)&&words.every(w=>terms[j].includes(w)));
 $('#total').textContent=hits.length+' из '+data.length;
 $('main').replaceChildren();i=0;show();
}
function show(){
 for(let r of hits.slice(i,i+100)){
  let a=document.createElement('article'), b=document.createElement('a'), c=document.createElement('a'),d=document.createElement('small');
  b.href=r[9];b.textContent='Т. '+r[0]+' · '+r[1];c.href=r[8];c.textContent='Лист '+r[6];d.textContent=r.slice(4,6).filter(Boolean).join(' · ');
  a.append(b,'   /   ',c);
  if(r[10]){let pdf=document.createElement('a');pdf.href=r[10];pdf.textContent='PDF тома';a.append('   /   ',pdf)}
  if(r[11]){let pdf=document.createElement('a');pdf.href=r[11];pdf.textContent='PDF статьи';a.append('   /   ',pdf)}
  a.append(document.createElement('br'),r[3],d);$('main').append(a);
 }
 i+=100;$('#more').hidden=i>=hits.length
}
$('#q').value=new URLSearchParams(location.search).get('q')||'';
document.querySelectorAll('input,select').forEach(e=>e.oninput=search);$('#more').onclick=show;search();
</script></html>"""
 (H/'instituto-28.html').write_text(page.replace('DATA',json.dumps([r[:10]+[local.get(r[2]),clips.get((r[2],r[6]))] for r in data],ensure_ascii=False).replace('<',r'\u003c')),'utf8')

