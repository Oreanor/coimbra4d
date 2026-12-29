"""Build the offline newspaper review from checked notes and annual rule changes."""
from collections import Counter
from html import escape as esc
from newspapers import H,N,read,tsv
from paper_years import summary

def build():
    changes=[]
    lines={}
    for d in sorted((N/'years').glob('????')):
        changes.extend(read(d/'audit.tsv'))
        for sid,side,_,tags,preview,notes in summary(d)['pages']:
            for n,obj,finding in notes:
                lines[sid,side,obj,finding]=n+1
    tsv(N/'audit.tsv','scan side line action kind tag matched reason text',[list(r.values()) for r in changes])
    log={r['result']:r for r in read(H/'usage-log.tsv') if '/old/conimbricense/' in r['source']}
    details={(r['scan'],r['side'],r['x'],r['y']):r for r in read(N/'annotations.tsv')}
    labels={'coimbra':'Коимбра','conimbriga':'Конимбрига','centro':'Центральная Португалия','portugal':'Португалия','other':'Другие территории'}
    rows=read(N/'verified.tsv')
    names={r['id']:r['pt'] for r in read(H/'objects.tsv')}
    cards=[]
    for r in reversed(rows):
        sid=r['path'][-14:-4].replace('/','-')
        side=r['side']
        n=lines[sid,int(side),r['object'],r['finding']]
        loc=details.get((sid,side,r['x'],r['y']),{})
        scopes=loc.get('scope','').split(' | ')
        geo=' · '.join(labels[k] for k in scopes if k in labels)
        title=esc(r['object'])
        ids=r['objects'].split()
        objects=' · '.join(esc(names.get(k,k)) for k in ids)
        ref=f'../news.html?page={sid}-{side}&amp;line={n}'
        question=log[r['finding']]['next']
        cards.append(f"""<article data-search="{esc(r['objects']+' '+loc.get('themes','')+' '+loc.get('places',''))}" data-scope="{' '.join(scopes)}">
        <a href="{ref}">{sid[:4]} · лист {int(sid[-4:])} · строка {n} ↗</a> <small>{esc(geo)}</small>
        <h2>{title}</h2><p>{esc(r['finding'])}</p>
        <details><summary>Место на скане и открытый вопрос</summary><p>{esc(r['where'])}</p>
        <p>{objects}</p><p>{esc(question)}</p></details></article>""")
    counts=Counter((r['action'],r['kind']) for r in changes)
    reasons=Counter(r['reason'] for r in changes if r['action']=='-' and r['kind']=='1')
    report=''.join(f'<li>{esc(k)} — {v}</li>' for k,v in reasons.most_common())
    options=''.join(f'<option value="{k}">{v}</option>' for k,v in labels.items())
    body="""<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>O Conimbricense · сверено по сканам</title><style>
body{max-width:970px;margin:auto;padding:2rem 5%;font:17px/1.53 Georgia,serif;color:#263a37;background:#faf9f4}
a,summary{color:#056454}summary{cursor:pointer}h1{font-size:clamp(28px,5vw,46px);line-height:1.08}h2{font-size:1.26rem;margin:.5rem 0}article{padding:1.4rem 0;border-bottom:1px solid #becac3}
form,nav,summary,small{font:15px/1.5 system-ui}form{background:#e2eee8;display:flex;align-items:center;gap:.6rem;flex-wrap:wrap;padding:1rem;margin-top:1rem}input,select{max-width:100%;padding:.55rem;font:inherit;border:1px solid #91ada6;background:white}input{flex:1;min-width:12em}small{color:#635f55;margin-left:.5em}p{margin:.5rem 0}
</style><nav><a href="../news.html">Поиск по газете</a> · <a href="../usage.html">Журнал</a> · <a href="verified.tsv">Выписки TSV</a> · <a href="audit.tsv">Изменения разметки TSV</a></nav>
<h1>O Conimbricense<br>Сверено по сканам</h1>
<p>Ссылка над выпиской откроет исходную строку. Территория относится к фрагменту. У части ранних выписок нет отдельной метки территории. Они доступны при выборе всех территорий.</p>"""
    body+=f"""<details><summary>Проверка автоматических привязок за 1854–1899 годы</summary>
<p>Правила сняли {counts['-','1']} автоматических привязок к объектам и добавили {counts['+','1']}. Снято {counts['-','0']} территориальных совпадений. Единица подсчёта — совпадение в тексте. Несколько совпадений могут относиться к одному листу. Среди снятых есть неоднозначные упоминания, для которых не хватает оснований выбрать здание. Текст доступен в общем поиске.</p>
<ul>{report}</ul></details>
<form onsubmit="return false"><input type="search" aria-label="Найти выписку" placeholder="Объект, улица, тема, год…" id="query"><select id="scope" aria-label="Территория"><option value="">Все территории</option>{options}</select><output id="total">{len(rows)}</output></form>"""
    body+=''.join(cards)+r"""<script>
const query=document.querySelector('#query'),scope=document.querySelector('#scope');
const norm=s=>s.toLowerCase().replace(/ё/g,'е').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9а-я]+/g,' ').trim();
const rows=[...document.querySelectorAll('article')].map(el=>[el,norm(el.textContent+' '+el.dataset.search)]);
function filter(){let count=0;const words=norm(query.value).split(' ');
for(const [el,s] of rows){el.hidden=!words.every(w=>s.includes(w))||!!scope.value&&!el.dataset.scope.split(' ').includes(scope.value);if(!el.hidden)count++}
document.querySelector('#total').value=count}
query.value=new URLSearchParams(location.search).get('q')||'';query.oninput=scope.onchange=filter;filter()
</script></html>"""
    (N/'findings.html').write_text(body,'utf8')
    print(len(rows),counts,reasons)
if __name__=='__main__':build()
