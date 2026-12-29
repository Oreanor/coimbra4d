"""Contextual review of O Conimbricense matches. No changes to OCR."""
import re
from bisect import bisect_right
from collections import Counter

# Each new alias is matched only within a column. The object IDs refer to objects.tsv.
aliases={
 'cadeia-da-portagem':r'cade[iy]a (?:publica )?da portagem',
 'couraca-de-lisboa':r'couraca de lisboa',
 'couraca-dos-apostolos':r'couraca dos apostolos',
 'penedo-da-meditacao':r'penedo da meditacao',
 'penedo-da-saudade':r'penedo da saudade',
 'praca-8-de-maio':r'(?:largo|praca|terreiro) de (?:sansao|samsao)',
 'mosteiro-de-lorvao':r'(?:mosteiro|convento|abbatessa|abadessa) de lorvao',
 'ponte-de-agua-de-maias':r'ponte (?:de |d )?agua de maias',
 'estacao-nova':r'estacao (?:ferrea )?das ameias',
 'ponte-de-ferro':r'ponte de ferro de coimbra|ponte de ferro sobre o mondego (?:em|na cidade de) coimbra',
 'arco-da-barbaca':r'arco da barbaca',
 'escola-agricola':r'escola (?:pratica )?(?:de agricultura|agricola) de coimbra',
 'igreja-de-sao-tiago':r'(?:egreja|igreja|escadas) de s(?:ao)? thiago (?:d esta cidade|de coimbra)',
 'torre-de-anto':r'torre de anto',
 'bairro-de-santa-cruz':r'avenida (?:de )?sa da bandeira (?:em |de )?coimbra',
 'teatro-avenida':r'theat?ro circo (?:de coimbra|principe real de coimbra)',
 'praca-do-comercio':r'praca do comm?ercio (?:em |de )?coimbra',
 'se-velha':r'cathedral velha de coimbra',
 'jardim-botanico':r'horto botanico de coimbra',
 'fabrica-do-gas':r'fabrica (?:do |de )?gas de coimbra',
 'observatorio-meteorologico':r'observatorio meteorologico (?:da universidade )?de coimbra',
}
# Compile a single expression with an initial literal filter for all the extra names.
rx=re.compile(r'\b(?=cad|cou|pen|lar|pra|ter|mos|con|ab|pon|est|arc|esc|egr|igr|tor|ave|the|cat|hor|fab|obs)(?:'+'|'.join('('+p+')' for p in aliases.values())+r')\b')
ids=list(aliases)
def audit(sid,pg,width,height,norm,report):
 if pg.get('blank') or pg.get('manualMap'):return
 lines=pg['lines'];starts=[];text=''
 for i,(x,y,w,h,q,t) in enumerate(lines):
  if i and (abs(lines[i-1][0]-x)>width*.125 or abs(lines[i-1][1]-y)>height*.085):text+=' | '
  elif i and lines[i-1][5].endswith('-') and t[:1].islower() and text.endswith(' '):text=text[:-1]
  starts.append(len(text))
  text+=(norm(t) if q>=0 else '')+' '
 hits=[];seen=set()
 def add(i,t,k,m,e,why=None):
  if (i,t,k,e) in seen:return
  seen.add((i,t,k,e));hits.append([i,t,k,m,e])
  if why:record(i,t,k,m,why,'+')
 def record(i,t,k,m,why,sign='-'):
  report.append((sid,pg['side'],i+1,sign,t,k,m,why,lines[i][5]))
 def place(k):
  add(i,3,k,m,e)
 def has(pattern):return re.search(pattern,b)
 offsets=Counter()
 for i,t,k,m,e in pg['hits']:
  if m=='вручную' or t==2 and k!='река и берега':
   add(i,t,k,m,e);continue
  start=starts[i]
  pos=text.find(' '+m+' ',max(0,start-1),starts[e]+len(lines[e][5])+2) + 1
  if text.startswith(m+' ',start):pos=start
  if not pos or pos>starts[e]+len(lines[e][5]):pos=start
  # Multiple mentions on one line may refer to different people or places.
  n=offsets[i,t,k,m];offsets[i,t,k,m]+=1
  for _ in range(n):
   nxt=text.find(' '+m+' ',pos+len(m))+1
   if nxt and nxt<=(starts[e]+len(lines[e][5])):pos=nxt
  b=text[max(0,pos-80):pos].split('|')[-1]
  a=text[pos+len(m):pos+len(m)+100].split('|')[0]
  ctx=b+m+a
  why=None
  if t==0:
   if k=='coimbra' and has(r'\b(?:distric?to|diocese|bispado|comarca) (?:de |d )$'):
    why='округ или епархия';add(i,0,'centro',m,e)
   elif k=='centro' and m in ('pombal','aveiro','viseu','leiria','soure','lousa','condeixa','gois') and has(r'\b(?:marque[sz]|duque|conde|visconde|bar[aã]o|marqueza|duqueza|condessa|baroneza) d[aoe] $'):why='титул'
   elif k=='other' and m=='lisboa' and has(r'\b(?:couraca|rua|estrada|porta) de $'):why='название улицы'
   elif k=='other' and m=='braga' and has(r'\b(?:costa|rodrigues|theophilo|teofilo|joaquim|antonio|francisco|silva|pereira|fernandes|alves|jose|joao) $'):why='фамилия'
   elif k=='other' and m=='madeira' and (has(r'\b(?:de|em|da|com|por|venda de|carros de|obras de) $') and not has(r'(?:ilha|vinho|porto|funchal|districto|natural|governador|vapor|chegou|vindo) d[ae] $') or re.match(r' (?:de pinho|de castanho|de carvalho|para obras|serrada)',a)):why='материал или неоднозначное название'
   elif k=='other' and m=='franca' and (has(r'(?:entrada|venda|porta|discussao|linguagem|vila|villa|de uma|uma|com toda a) $') or a.startswith((' de porte',' e leal',' e livre'))):why='прилагательное'
   elif k=='other' and m in ('do porto','no porto') and a.startswith((' de ',' da ',' das ',' dos ')) and not a.startswith(' de lisboa'):
    why='порт с уточнением'
    if re.match(r' d[ae] (?:figueira|aveiro|leixoes|nazare)\b',a) and not a.startswith(' de leixoes'):add(i,0,'centro',m,e)
   elif k=='portugal' and m=='de portugal' and has(r'\b(?:banco|banco nacional|rei|rainha|principe|infante|consul|duque|gazeta|jornal|correio|diario|commercio|companhia|monte pio|historia|armas|coroa|escudo|bandeira|ordem|embaixador) $'):why='имя, титул или издание'
  elif t==1:
   if k in ('se-nova','se-velha'):
    place('Sé Nova' if k=='se-nova' else 'Sé Velha') if re.search(r'\bS[éeê][ -]+(?:Nova|Velha)\b',lines[i][5]) else None
    if has(r'(?:largo|rua|praca|beco|travessa|adro|escadas) da $'):
     why='адрес'
     if k=='se-nova' and has('largo da '):add(i,1,'largo-da-feira',m,e,'Largo da Sé Nova')
    elif re.search(r'\b(?:fregue[sz]ias?|parochia|eleitores|juiz de paz|junta de parochia|assembl[eé]a eleitoral)\b',b) or re.match(r' (?:juiz|substituto|eleitores)',a):why='приход'
    elif k=='se-nova' and not re.search(r'\bS[éeê][ .,:—-]+Nova\b',lines[i][5],re.I if 'sé nova' in lines[i][5].lower() else 0) and not has(r'\b(?:da|na|a|esta|pela|de|igreja|egreja|em|nossa) $'):why='se nova без признака собора'
   elif k=='santa-justa' and m.startswith('fregue'):why='приход'
   elif k=='portagem' and m!='largo da portagem':why='тюрьма, мост или район';place('Portagem')
   elif k=='praca-velha':
    why='площадь, не госпиталь';place('Praça Velha')
    if re.search(r'thiago|coimbra|praca do comm?ercio',ctx):add(i,1,'praca-do-comercio',m,e,'Praça Velha')
   elif k=='sao-francisco-da-ponte':
    place('São Francisco da Ponte')
    if not re.search(r'primitivo|convento velho|antigo mosteiro|seculo xiii',ctx):
     why='не определён старый монастырь'
     if has(r'\b(?:edificio|convento|cerca|fabrica|edificio e cerca|igreja|egreja|quartel) (?:do convento )?d[aeo] $') and not re.search(r'\b1[2-5]\d\d\b',ctx):
      add(i,1,'sao-francisco',m,e,'здание нового монастыря')
   elif k=='teatro-avenida':
    why='Theatro da Avenida без подтверждения Коимбры';place('Teatro da Avenida')
   elif k=='hotel-braganca' and not re.search(r'coimbra|d esta cidade|desta cidade|sophia|sopa |visconde da luz|calcada|sansao|saxsao|portagem|ferreira borges|mondego|rua da so',ctx):
    why='одноимённый отель без местного адреса';place('Hotel Bragança')
   elif k=='jardim-botanico' and re.search(r'\b(?:do rio de janeiro|de paris|de londres|da ajuda|de madrid|de berlim|de lisboa)\b',a[:24]):why='другой город'
   elif k=='university' and not m.endswith('coimbra') and re.match(r' (?:de|do|da) (?:paris|lisboa|porto|madrid|salamanca|londres|roma|berlim|oxford|bruxellas|franca|barcelona)\b',a):why='другой университет'
  if k in ('river','река и берега') and m=='mondego' and has(r'\b(?:cabo|hotel|vapor|jornal|collegio|colegio|theatro|brisas|echo|eco|vozes|voz|companhia|barca a vapor|paquete|folha|gazeta|pharmacia|farmacia|barco|fabrica|rua) d[oe] $'):
   why='имя или мыс'
   if has('cabo do $'):place('Cabo Mondego');add(i,0,'centro',m,e)
  if why:record(i,t,k,m,why)
  else:add(i,t,k,m,e)
 for match in rx.finditer(text):
  i=bisect_right(starts,match.start())-1;e=bisect_right(starts,match.end()-1)-1
  if e-i>2 or max(r[4] for r in lines[i:e+1])<24:continue
  k=ids[match.lastindex-1];m=match[0]
  if k=='teatro-avenida' and int(sid[:4])<1891:continue
  if k=='ponte-de-ferro' and int(sid[:4])<1873:continue
  add(i,1,k,m,e,'историческое название')
  if k in ('couraca-de-lisboa','couraca-dos-apostolos','penedo-da-meditacao','penedo-da-saudade','praca-8-de-maio','cadeia-da-portagem','estacao-nova'):
   add(i,0,'coimbra',m,e)
  if k=='mosteiro-de-lorvao':add(i,0,'centro',m,e)
 pg['hits']=sorted(hits)

def reconcile(sid,pg,changes):
 # Respect a capitalised city followed by punctuation, e.g. «natural do Porto, de».
 # Remove the parallel place tag as well as the territorial hit for homonyms.
 lines=pg['lines'];restore=[];denied=set();keep=[]
 for r in changes:
  if r[3]!='-' or int(r[4])!=0:
   keep.append(r);continue
  i=int(r[2])-1
  raw=lines[i][5]
  m=r[6]
  if (m in ('do porto','no porto') and re.search(r'\b[dn]o Porto(?:[,;:!?)]| de [12]\d{3}|$)',raw)
      or m=='madeira' and re.search(r'\b(?:da|na|à) Madeira\b',raw) and not re.search(r'\b(?:cor|preço|corte) da Madeira',raw)):
   restore.append([i,0,'other',m,i])
  else:
   if m in ('lisboa','do porto','no porto','soure'):denied.add((i,m))
   keep.append(r)
 pg['hits']=[h for h in pg['hits'] if not (h[1]==3 and (h[0],h[3]) in denied and h[2] in ('Лиссабон','Порту','Soure'))]
 for h in restore:
  if h not in pg['hits']:pg['hits'].append(h)
 pg['hits'].sort()
 return keep

def refine(sid,pg,norm,report):
 """Check geographic homonyms against the original line and its continuation."""
 lines=pg['lines'];result=[]
 for i,t,k,m,e in pg['hits']:
  why=None
  if m!='вручную':
   if k=='hotel-braganca' and sid not in ('1899-p0017','1899-p0050','1899-p0130'):
    why='нет подтверждения адреса у вокзала'
    result.append([i,3,'Hotel Bragança',m,e])
   elif k=='estacao-nova' and m=='estacao das ameias' and int(sid[:4])<1884:
    why='проект до строительства'
    result.append([i,3,'Ameias · проект станции',m,e])
   elif k in ('river','река и берега') and m=='mondego':
    start=i
    if i and abs(lines[i-1][0]-lines[i][0])<100 and abs(lines[i-1][1]-lines[i][1])<70:start-=1
    context=norm(' '.join(l[5] for l in lines[start:e+1]))
    if re.search(r'\b(?:cabo|gabo) mondego\b',context) and not re.search(r'\b(?:rio|margens? do|ponte do) mondego\b',context):
     why='мыс Cabo Mondego'
     if t==1:result.extend([[i,3,'Cabo Mondego',m,e],[i,0,'centro',m,e]])
    elif re.search(r'\b(?:[cg]oll?egio|coll?egio|jornal|vapor|hotel|theatro|paquete) mondego\b',context):
     why='название учреждения или судна'
  if why:report.append((sid,pg['side'],i+1,'-',t,k,m,why,lines[i][5]))
  else:result.append([i,t,k,m,e])
 pg['hits']=result
