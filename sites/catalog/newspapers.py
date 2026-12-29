"""O Conimbricense. Run from repo root. OCR word cache in tmp/news-ocr or news/words.jsonl.gz."""
import re,csv,json,itertools,unicodedata,gzip,statistics,sys,hashlib
from pathlib import Path
from collections import Counter,defaultdict
from PIL import Image
H=Path(__file__).resolve().parent
D=H.parent
N=H/'news';N.mkdir(exist_ok=True)
T=D.parent/'tmp/news-ocr'
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f,delimiter='\t'))
def tsv(p,fields,rows):
 with p.open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(fields.split());w.writerows(rows)
def norm(t):
 return ' '.join(re.findall('[a-z0-9]+',t.lower().translate(trans)))
trans={ord(c):unicodedata.normalize('NFKD',c)[0] for c in 'ãáàâäçéèêëíìîïóòôõöúùûüñ'}
scope={
 'coimbra':r'coimbra|coimbrenses?|coimbraense|coimbras|coimbraes|conimbricenses',
 'conimbriga':r'conimbriga|conimbrica|conimbricenses? romanos|ruinas (?:romanas )?d[eao] condeixa a velha|(?:escavacoes|excavacoes) (?:em|de) condeixa a velha',
 'centro':r'condeixa(?: a nova| a velha)?|figueira da foz|montemor o velho|penacova|lousa|lousan|soure|mealhada|cantanhede|pampilhosa|aveiro|leiria|viseu|lorvao|mira de aire|pombal|ansiao|gois|bussaco|bucaco|torres novas|miranda do corvo|vila nova de poiares|beira alta|beira baixa|beira litoral|baixo mondego|valle do mondego|districto de coimbra|district[o] de coimbra|distrito de coimbra',
 'portugal':r'em portugal|de portugal|todo o paiz|todo o pais|territorio portuguez|no reino|constituicao portugueza|cortes geraes|diario do governo|camara dos (?:dignos )?(?:deputados|pares)|ministerio (?:do reino|da fazenda|das obras publicas|da guerra|da justica)|governo portuguez|governo portugues|reino de portugal',
 'other':r'lisboa|cidade do porto|do porto|no porto|braga|faro|evora|setubal|madeira|acores|brasil|brazil|madrid|paris|londres|rio de janeiro|espanha|hespanha|franca|italia|inglaterra|angola|mocambique'
}
objects={
 'conimbriga':scope['conimbriga'],
 'university':r'universidade de coimbra|nossa universidade|reitor da universidade|lente da universidade|conselho da universidade|estudantes da universidade|universidade d esta cidade',
 'university-hospital':r'hospita(?:es|is|l) da universidade|hospita(?:es|is|l) de coimbra',
 'imprensa-da-universidade':r'imprensa da universidade',
 'arquivo-da-universidade':r'archivo da universidade|arquivo da universidade',
 'jardim-botanico':r'jardim botanico(?: de coimbra)?',
 'observatorio-meteorologico':r'observatorio meteorologico de coimbra',
 'seminario-maior':r'seminario (?:episcopal |maior )?de coimbra',
 'escola-brotero':r'escola (?:industrial |commercial |industrial e commercial )?(?:de |de avel[al]r )?broth?ero',
 'teatro-academico':r'theat?ro academico|theatro academico|teatro academico',
 'teatro-avenida':r'theat?ro (?:da )?avenida|teatro (?:da )?avenida',
 'penitenciaria':r'penitenciaria (?:de coimbra|d esta cidade)',
 'camara-municipal':r'camara municipal (?:de coimbra|d esta cidade|d este concelho)',
 'mosteiro-de-santa-cruz':r'(?:mosteiro|convento|egreja|igreja|claustro|claustros) (?:de |da )?santa cruz',
 'torre-dos-sinos-de-santa-cruz':r'torre de santa cruz',
 'bairro-de-santa-cruz':r'bairro de santa cruz',
 'quinta-de-santa-cruz':r'quinta de santa cruz',
 'parque-de-santa-cruz':r'parque de santa cruz|jardim da sereia',
 'santa-clara-a-velha':r'santa clara (?:a )?velha|convento velho de santa clara',
 'santa-clara-a-nova':r'santa clara (?:a )?nova|convento novo de santa clara',
 'rossio-de-santa-clara':r'ro[sc]s?io de santa clara',
 'se-velha':r'se velha|antiga se de coimbra',
 'se-nova':r'se nova|nova se de coimbra',
 'mosteiro-de-celas':r'(?:convento|mosteiro) de cell?as',
 'santa-justa':r'(?:egreja|igreja|freguezia|freguesia) de santa justa',
 'cemiterio-da-conchada':r'[gc]?c?[eou]m[iil]t[ec][rni][il]o (?:municipal )?d[ae] conchada|cemiterio de coimbra|cemiterio (?:municipal )?d[ae] conchada',
 'castelo-de-coimbra':r'castello de coimbra|castelo de coimbra',
 'aqueduto-de-sao-sebastiao':r'arcos do jardim|aqueducto de s(?:ao)? sebastiao',
 'rua-da-sofia':r'rua d[ae] so(?:ph|f)ia',
 'rua-ferreira-borges':r'rua (?:de )?ferreira borges|rua (?:do )?visconde da luz|rua da calcada',
 'cais-de-coimbra':r'ca[ei]s (?:de coimbra|das ameias|do cerieiro)',
 'avenida-navarro':r'(?:avenida|acenda) (?:de )?(?:em(?:i|y)g?dio )?navarro',
 'arco-do-ivo':r'arco do ivo',
 'praca-8-de-maio':r'praca (?:de |do )?(?:8|oito) de maio',
 'praca-do-comercio':r'praca do commercio (?:em |de )?coimbra',
 'praca-velha':r'praca velha',
 'largo-da-portagem':r'largo da portagem',
 'portagem':r'(?:largo|ponte|caes|cais|cadeia) da portagem|na portagem',
 'porta-e-torre-de-almedina':r'(?:arco|porta|torre) de almedina',
 'mercado-d-pedro-v':r'mercado (?:de )?d(?:om)? pedro (?:v|5)',
 'estacao-velha':r'estacao velha de coimbra|estacao de coimbra b',
 'estacao-nova':r'estacao nova de coimbra|estacao central de coimbra',
 'hotel-braganca':r'hotel (?:de )?braganca',
 'hotel-mondego':r'hotel (?:do )?mondego',
 'fabrica-do-gas':r'fabrica (?:do|de) gaz de coimbra',
 'river':r'mondego',
 'choupal':r'choupal',
 'ponte-de-ferro':r'ponte de ferro (?:da|na) portagem|ponte da portagem (?:em|de) ferro',
 'torre-da-universidade':r'torre da universidade',
 'paco-das-escolas':r'paco das esch?olas|pacos da universidade',
 'biblioteca-geral':r'biblioth?eca da universidade de coimbra',
 'lyceum':r'lyceu (?:nacional |central |nacional central )?de coimbra',
 'misericordia':r'misericordia de coimbra',
 'cadeia-da-universidade':r'cadeia da universidade',
 'associacao-academica':r'associacao academica de coimbra',
 'jardim-da-manga':r'(?:claustro|jardim|fonte) da manga',
 'fonte-dos-amores':r'fonte dos amores',
 'fonte-de-celas':r'fonte de cell?as',
 'quinta-das-lagrimas':r'quinta das lagrimas',
 'arco-da-barbaca':r'arco da barbaca',
 'sao-joao-de-almedina':r's(?:ao)? joao de almedina',
 'colegio-das-artes':r'coll?egio das artes',
 'colegio-de-jesus':r'coll?egio de jesus de coimbra',
 'colegio-da-trindade':r'coll?egio da trindade',
 'colegio-dos-orfaos':r'coll?egio dos orphaos de coimbra',
 'colegio-novo':r'coll?egio novo de coimbra',
 'matadouro':r'matadouro (?:municipal )?(?:de coimbra|d esta cidade)',
 'sao-francisco-da-ponte':r's(?:ao)? francisco da ponte',
 'ponte-velha':r'ponte velha (?:de coimbra|sobre o mondego)',
}

topics={
 'университет':r'universidade|universitario|academia de coimbra|lente cathedratico|faculdade de (?:direito|medicina|theologia|mathematica|philosophia)',
 'образование и наука':r'escolas?|lyceu|liceu|collegio|colegio|instruccao (?:primaria|publica)|ensino|professora?|exames? de|estudantes?|observatorio',
 'медицина и больницы':r'hospita(?:es|is|l)|clinica|cirurgiao|enfermaria|faculdade de medicina|pharmacia|medicamentos?|farmacia|vaccinacao|epidemia|variola|febre amarella',
 'водоснабжение и канализация':r'abastecimento de aguas?|canalisacao|canalizacao|aguas potaveis|agua potavel|esgotos?|chafariz|fontanario|aqueducto',
 'река и берега':r'mondego|margens? do rio|rio de coimbra|caes de embarque',
 'паводки':r'inundac(?:ao|oes)|enchente[s]?|cheias? do|transbordou|cheias do mondego',
 'мосты':r'ponte (?:de|sobre|do|da|nova|velha|metallica)|construccao da ponte|pontes e estradas',
 'дороги и транспорт':r'caminhos? de ferro|estacao do caminho|comboios?|linha (?:do norte|da beira|do oeste)|diligencias|carruagens?|via ferrea|estradas?|ferro viaria|tramway|americanos de coimbra|carros americanos',
 'улицы и площади':r'rua (?:da|das|do|dos|de|nova|larga|direita|ferreira)|travessa (?:da|do|de)|largo (?:da|do|de)|praca (?:da|do|de)|avenida (?:da|do|de|navarro)|calcada (?:de|da|do)',
 'мощение':r'calcetamento|empedramento|pavimentacao|macadamisacao|calceteiros?',
 'архитектура и строительство':r'obras publicas|obras municipaes|construcc?ao|construir|edificacao|demolicao|reconstruccao|projecto de obras|empreitada|pedreiros?',
 'дома и жильё':r'aluga se|arrenda se|vende se uma casa|casas de habitacao|casas de morada|casa de habitacao|casa de morada|predio urbano|andares? (?:de|com)|quartos? para alugar',
 'владельцы и владения':r'predios? (?:rustico|urbano)|propriedades? (?:rustica|urbana)|arrendamento|arrematacao|hypotheca|renda annual|leilao|hasta publica',
 'фасады и витрины':r'fachada|frontaria|varandas?|mostruario|montra|vitrines?',
 'театры':r'theatros?|teatros?|companhia dramatica|espectaculos?|opereta',
 'музыка':r'concertos?|philharmonica|philarmonica|banda de musica|orchestra',
 'церкви и соборы':r'egreja|igreja|cathedral|capella|ermida|se velha|se nova|basilica',
 'монастыри':r'mosteiro|convento|claustro|mosteiros|conventos|religiosas de',
 'церковная жизнь':r'bispado|bispo de|diocese|parochia|parocho|missas? (?:de|cantada|por)|sacerdote|cabido',
 'праздники и обряды':r'procissao|procissoes|romaria|arraial|festividade|festejos|festas? (?:de|da|do|em)|carnaval|solemnidade',
 'погребения':r'cemiterio|sepultados?|enterraram se|funeral|enterramento|fallecimentos?|jazigos?|necrologia|[gc]?c?[eou]m[iil]t[ec][rni][il]o da conchada',
 'торговля и ремёсла':r'armazem|armazens|officina|alfaiate|sapataria|ourives|negociante|mercearia|estabelecimento commercial|vende se|loja de|lojas de|commercio de',
 'промышленность':r'fabrica de|fabrica da|fabricas de|fiacao|tecelagem|industria (?:nacional|portugueza)|companhia industrial|industriaes|fundicao de ferro|ferro e bronze',
 'памятники и скульптура':r'monumento (?:a|ao|em|de)|estatua (?:de|do)|escultura',
 'быт и питание':r'generos alimenticios|carne de vacca|farinha de trigo|azeite|preco do pao|mercado de cereaes|vinho tinto|padaria|pastelaria',
 'одежда':r'alfaiate|modista|vestuario|camisas|vestidos|fazendas de la|chap[eé]us|cal[cç]ado|sapataria|casacos',
 'книги и библиотеки':r'livraria|bibliotheca|biblioteca|livreiro|typographia|livros (?:de|para|e)|imprensa da universidade',
 'управление городом':r'camara municipal|camaras municipaes|junta de parochia|vereadores?|municipio de|posturas municipaes|edital|governador civil|administrador do concelho',
 'благотворительность и уход':r'misericordia|asylos?|orph[aã]os|beneficencia|caridade|soccorros mutuos|assistencia publica',
 'сады и парки':r'jardim botanico|jardim publico|parque de|arborisacao|choupal|quinta de santa cruz',
 'пожары':r'incendios?|bombeiros?|corpo de salvacao',
 'банки и финансы':r'caixa economica|caixa geral|banco de|banco commercial|companhia de seguros|depositos a prazo|juros de|letras de cambio',
 'почта и телеграф':r'correios?|telegraphos?|servico postal|estacao telegraphica|telephonica|telephones?',
 'археология':r'archeologia|arqueologia|antiguidades romanas|(?:excavacoes|escavacoes) (?:archeologicas|arqueologicas)|ruinas romanas|inscripcoes romanas',
 'освещение':r'illuminacao|iluminacao|candeeiros|luz electrica|fabrica do gaz',
 'гостиницы':r'hotel (?:do|da|de|central|braganca|mondego)|hospedaria|hospedagens?',
 'политика и выборы':r'eleicoes|eleicao|eleitora(?:l|es)|camara dos deputados|partido (?:regenerador|progressista|republicano)|deputados|ministerio do reino',
 'суды и полиция':r'policia|tribunal|juiz de direito|comarca de|audiencia de|penitenciaria|cadeia de|ministerio publico',
}

topics['вода и водоотвод']=topics.pop('водоснабжение и канализация')
topics.update({
 'археология':topics['археология']+r'|conimbriga|conimbrica|mosaicos? romanos?|antiguidades de condeixa',
 'история города':r'historia de coimbra|coimbra antiga|antiga cidade de coimbra|antiguidades de coimbra',
 'железные дороги':r'caminho[s]? de ferro|via ferrea|estacao do caminho|comboios?|linha (?:do norte|da beira|do oeste)|ramal de coimbra',
 'снос и перестройка':r'demolir|demolicao|demolicoes|expropriacao|expropriacoes|reconstrucc?ao|alargamento da rua',
 'эпидемии и санитария':r'cholera|epidemia|variola|febre amarella|saude publica|hygiene|salubridade|desinfeccao',
 'фотография':r'photograph(?:ia|ias|o|os|ico|ica)|daguerreotypo|photographicos',
 'карты и планы':r'planta (?:da cidade|de coimbra|topographica|do edificio)|carta topographica|levantamento topographico',
 'рынки и ярмарки':r'mercado (?:municipal|publico|de|da|do|novo)|novo mercado|feira (?:de|dos|da|franca|annual)',
})
# Longer spatial phrases can identify a place even with historic spelling.
places={
 'Санта-Круш':r'santa cruz', 'Санта-Клара':r'santa clara','Селаш':r'cell?as de coimbra|(?:de|em) cell?as',
 'Санта-Жушта':r'santa justa','Алту-ди-Санта-Клара':r'alt[oa] de santa clara',
 'улица Мартинша де Карвалью':r'rua (?:de )?martins de carvalho',
 'улица Калдада':r'rua da calcada','улица Корву':r'rua do corvo','улица Моэда':r'rua da moeda',
 'улица Висконде да Луш':r'rua (?:do )?visconde da luz','улица Софии':r'rua da so(?:ph|f)ia',
 'улица Дирейта':r'rua direita','улица Ларга':r'rua larga','Кончада':r'conchada',
 'Largo da Sé Velha':r'la[rgs]?go da se velha|largo da se velha',
 'Rua do Infante D. Augusto':r'rua do infante d(?:om)? augusto',
 'Montarroio':r'montarroio|mont arroio',
 'Rua dos Coutinhos':r'rua dos coutinhos',
 'Rua das Solas':r'rua das solas',
 'Pharmacia Simões':r'pharmacia simoes',
 'Collegio Mondego':r'coll?egio mondego',
 'Praça do Comércio':r'praca do comm?ercio',
 'Avenida Navarro':r'avenida (?:emidio )?navarro',
 'улица Олинпиу Николау':r'rua olympio nicolau','улица Байша':r'rua da baixa',
 'Театр Дона Луиша':r'theat?ro (?:de )?d(?:om)? luiz',
 'типография O Conimbricense':r'typographia do conimbricense',
 'Кондейша':r'condeixa','Фигейра-да-Фош':r'figueira da foz','Монтемор-у-Велью':r'montemor o velho',
 'Лиссабон':r'lisboa','Порту':r'cidade do porto|no porto|do porto',
 'Ponte de Coimbra':r'ponte de coimbra|ponte sobre o mondego em coimbra',
 'Ponte de ferro sobre o Mondego':r'ponte de ferro (?:sobre o mondego|de coimbra)',
 'Estrada da Beira':r'estrada da beira','Rua da Trindade':r'rua da trindade',
 'Rua dos Militares':r'rua dos militares','Rua de Sub-Ripas':r'rua de sub ?ripas',
 'Praça de São Bartolomeu':r'praca de s(?:ao)? bartholomeu',
 'Largo de Sansão':r'largo de sam?sao|largo de sansao',
 'Couraça de Lisboa':r'couraca de lisboa','Couraça dos Apóstolos':r'couraca dos apostolos',
 'Condeixa-a-Velha':r'condeixa a velha','Penacova':r'penacova','Soure':r'soure',
 'Coimbra · estação ferroviária':r'estacao (?:do caminho de ferro )?de coimbra',
 'São Bartolomeu':r's(?:ao)? bartholomeu','São Tiago':r's(?:ao)? thiago',
 'Arnado':r'arnado','Cumeada':r'cumeada','Coselhas':r'coselhas','Tovim':r'tovim',
}
from bisect import bisect_right
def compile_rules(rules):
 return [(k,re.compile(r'\b(?:'+rx+r')\b')) for k,rx in rules.items()]
rules=[compile_rules(q) for q in (scope,objects,topics,places)]
def lines_of(words):
 for k,g in itertools.groupby(words,key=lambda r:(r[0],r[1])):
  g=list(g); x=min(r[2] for r in g);y=min(r[3] for r in g)
  w=max(r[2]+r[4] for r in g)-x;h=max(r[3]+r[5] for r in g)-y
  t=' '.join(r[7] for r in g).strip()
  if not t:continue
  yield [x,y,w,h,round(statistics.mean(r[6] for r in g)),t,k[1].rsplit('.',1)[0]]
def page_of(words,side,width,height):
 lines=list(lines_of(words))
 if not lines:return None
 big=statistics.median(max(1,l[3]) for l in lines)
 starts=[];text='';heads=[];blocks=[];previous=None
 for i,(x,y,w,h,q,t,group) in enumerate(lines):
  para=group!=previous
  if para:blocks.append(i)
  prev=lines[i-1] if i else None
  if i and (abs(prev[0]-x)>width*.125 or abs(prev[1]-y)>height*.085):
   text+=' | '
  elif i and prev[5].endswith('-') and t[0].islower() and text.endswith(' '):
   text=text[:-1]
  starts.append(len(text))
  s=norm(t)
  mast=(y<height*.27 and ('numero avulso' in s or 'assignaturas' in s or 'martins de carvalho' in s or re.search(r'con[i1].bricense',s)))
  text+=('' if mast else s)+' '
  previous=group
  letters=''.join(c for c in t if c.isalpha())
  if not mast and 5<=len(letters)<=68 and q>=48 and (letters.isupper() or (para and h>=big*1.35 and len(t)<80 and q>=65 and letters[0].isupper() and not t.endswith(('-','.',',')))) and len(letters)>.65*len(t):
   if not re.search('assignatur|conimbric|typographia|numero|administracao|annuncio|redactor|anno |coimbra (?:terca|sabbado)|martins de carvalho',s):
    heads.append(i)
 hits=[]
 for j,group in enumerate(rules):
  for key,rx in group:
   for m in rx.finditer(text):
    i=bisect_right(starts,m.start())-1;end=bisect_right(starts,m.end()-1)-1
    if end-i>2:continue
    q=max(l[4] for l in lines[i:end+1])
    # A cropped running title O CONIMBRICENSE can be read as CONIMBRICA.
    if m[0] in ('conimbrica','conimbriga') and lines[i][1]<height*.145 and len(norm(lines[i][5]))<28:continue
    if q<24 and len(m[0])<10:continue
    before=text[max(0,m.start()-38):m.start()]
    if m[0] in ('conimbriga','conimbrica') and re.search(r'(?:imprensa|typographia|jornal|periodico) (?:do |de )?$',before):continue
    if key in ('river','река и берега') and re.search(r'(?:brisas|hotel|jornal|vapor|companhia|collegio|colegio) (?:d[oe] )?$',before):continue
    if key=='se-velha' and re.search(r'(?:largo|lago|rua|praca|travessa) da $',before):continue
    if key=='portugal' and text[max(0,m.start()-14):m.start()].endswith(('banco ','rei ','rainha ','consul ')):continue
    if key in ['jardim-botanico','hotel-braganca','praca-velha','santa-justa','teatro-avenida','teatro-academico','camara-municipal','penitenciaria','hotel-mondego','rua-ferreira-borges','rua-da-sofia'] and re.search(r'\b(?:lisboa|porto|aveiro|figueira da foz|braga)\b',text[max(0,m.start()-45):m.end()+45]):continue
    hits.append([i,j,key,m[0],end])
 hits.sort()
 conf=round(sum(r[6] for r in words)/len(words))
 return dict(side=side,words=len(words),confidence=conf,heads=heads,blocks=blocks,hits=hits,lines=[l[:6] for l in lines])
def strings(page):
 a=[]
 for i,(_,_,_,_,_,t) in enumerate(page['lines']):
  if i in page['blocks']:a.append('')
  a.append(t)
 return '\n'.join(a).strip()
def ordered(a):return list(dict.fromkeys(a))
def keys(pages,j):
 return ordered(h[2] for page in pages for h in page['hits'] if h[1]==j)
def render(entries,dest):
 maps=defaultdict(list)
 for r in read(N/'map-labels.tsv'):
  maps[r['scan'],int(r['side'])].append(r)
 verified=defaultdict(list)
 for r in read(N/'verified.tsv'):verified[r['path']].append(r)
 details={}
 if (N/'annotations.tsv').exists():
  for r in read(N/'annotations.tsv'):
   details[(r['scan'],r['side'],r['x'],r['y'])]=r
 blank={('1898-p0014',0),('1898-p0017',0),('1898-p0100',0),('1898-p0130',1),('1898-p0132',0)}
 if (N/'blank.tsv').exists():blank.update((r['scan'],int(r['side'])) for r in read(N/'blank.tsv'))
 catalog=read(H/'objects.tsv')
 names={r['id']:r['pt']+(' · '+r['ru'] if r['ru'] else '') for r in catalog}
 names.update(river='Mondego · Мондегу',choupal='Mata do Choupal · Шопал',conimbriga='Conímbriga · Конимбрига',feasts='Праздники и обряды',streets='Улицы',people='Люди')
 scans=[];evidence=[];table=[];contents=[];counts=Counter();dups=set()
 dest.mkdir(parents=True,exist_ok=True)
 txt=dest.parent.parent/'text';txt.mkdir(exist_ok=True)
 cache=dest/'words.jsonl.gz'
 if not cache.exists():cache=N/'words.jsonl.gz'
 from paper_audit import audit,refine,reconcile
 report=[]
 prior={}
 if any(not (T/(r['id']+'.json')).exists() for r in entries):
  with gzip.open(cache,'rt',encoding='utf8') as f:
   for row in f:
    key,sha,words=json.loads(row);prior[key]=(sha,words)
 with gzip.open(dest/'words.tmp','wt',encoding='utf8',compresslevel=2) as raw:
  for a in entries:
   sid=a['id'];p=D/a['path'];f=T/(sid+'.json')
   assert hashlib.sha256(p.read_bytes()).hexdigest()==a['sha256']
   assert a['sha256'] not in dups;dups.add(a['sha256'])
   if f.exists():words=json.loads(f.read_bytes())
   else:
    sha,words=prior[sid];assert sha==a['sha256']
   raw.write(json.dumps([sid,a['sha256'],words],ensure_ascii=False,separators=(',',':'))+'\n')
   with Image.open(p) as im:width,height=im.size
   sides=2 if width>height and sid not in ('1888-p0208','1890-p0001','1890-p0002') else 1
   pages=[page_of([w for w in words if w[0]==i],i,width,height) for i in range(sides)]
   for i in range(sides):
    if (sid,i) in maps:
     labels=maps[sid,i]
     lines=[[int(r[k]) for k in ('x','y','w','h')]+[-1,r['label']] for r in labels]
     hits=[[j,t,key,'вручную',j] for j,r in enumerate(labels)
           for t,field in enumerate(('scope','object','topic','place')) for key in r[field].split(' | ') if key]
     pages[i]=dict(side=i,words=sum(len(l[5].split()) for l in lines),confidence=-1,heads=[0,1],
                   blocks=[0,2],hits=hits,lines=lines,manualMap=True)
    if (sid,i) in blank:
     words=[w for w in words if w[0]!=i]
     pages[i]=dict(side=i,words=0,confidence=0,heads=[],blocks=[],hits=[],blank=True,lines=[[width*i//sides,0,width//sides,height,0,'[Оборот вклейки без самостоятельного текста]']])
   for i,pg in enumerate(pages):
    if not pg:
     pages[i]=dict(side=i,words=0,confidence=0,heads=[],blocks=[],hits=[],unread=True,lines=[[width*i//sides,0,width//sides,height,0,'[Нет читаемого текста OCR. Проверьте изображение.]']])
   # Latin imprints and the title Conimbricae encomium refer to Coimbra.
   if sid in ('1867-p0149','1867-p0153','1868-p0005','1868-p0050','1894-p0113'):
    pg=pages[0 if sid=='1894-p0113' else 1]
    original=list(pg['hits'])
    pg['hits']=[h for h in original if not (h[3] in ('conimbriga','conimbrica') and h[2] in ('археология','conimbriga'))]
    for i,t,k,m,end in original:
     if t==0 and k=='conimbriga':
      pg['hits']+=[[i,0,'coimbra','вручную',end],[i,2,'книги и библиотеки','вручную',end]]
   if sid in ('1898-p0131','1899-p0131'):
    pages[0]['hits']=[h for h in pages[0]['hits'] if h[2] not in ('river','река и берега')]
    pages[0]['hits']+=[[0,3,'Collegio Mondego','вручную',0],[0,2,'образование и наука','вручную',0]]
   if sid=='1898-p0099':
    pages[1]['hits']+=[[0,3,'Festas da Rainha Santa Isabel','вручную',0],[0,2,'праздники и обряды','вручную',0]]
   if sid=='1899-p0103':
    for key,tag in [('mercado-d-pedro-v','архитектура и строительство'),('avenida-navarro','река и берега'),('arco-do-ivo','история города')]:
     note=next(r for r in verified[a['path']] if key in r['objects'].split())
     n=min(range(len(pages[1]['lines'])),key=lambda i:abs(pages[1]['lines'][i][1]-int(note['y']))+abs(pages[1]['lines'][i][0]-int(note['x'])))
     pages[1]['hits'].append([n,2,tag,'вручную',n])
   if sid=='1896-p0102':
    pg=pages[1]
    pg['blocks'].append(len(pg['lines']))
    pg['heads'].insert(0,len(pg['lines']))
    for r in read(N/'program.tsv'):
     no=len(pg['lines'])
     pg['lines'].append([int(r[k]) for k in ('x','y','w','h')]+[-1,r['label']])
     for t,col in enumerate(('scope','object','topic','place')):
      pg['hits'].extend([no,t,k,'вручную',no] for k in r[col].split(' | ') if k)
   for pg in pages:
    changes=[]
    audit(sid,pg,width,height,norm,changes)
    refine(sid,pg,norm,changes)
    report.extend(reconcile(sid,pg,changes))
   for note in verified[a['path']]:
    pg=pages[int(note['side'])]
    x,y=int(note['x']),int(note['y'])
    def dist(i):
     left,top,w,h=pg['lines'][i][:4]
     return max(left-x,x-left-w,0)**2+max(top-y,y-top-h,0)**2
    no=min(range(len(pg['lines'])),key=dist)
    pg.setdefault('notes',[]).append([no,note['object'],note['finding']])
    detail=details.get((sid,note['side'],note['x'],note['y']))
    if detail:
     for t,col in enumerate(('scope','objects','themes','places')):
      vals=note[col].split() if t==1 else detail[col].split(' | ')
      for key in vals:
       if key and not any(i==no and kind==t and k==key for i,kind,k,_,_ in pg['hits']):
        pg['hits'].append([no,t,key,'вручную',no])
     continue
    if sid=='1854-p0001':
     pg['hits']+=[[no,3,'Rua do Cego','вручную',no],[no,2,'торговля и ремёсла','вручную',no],[no,2,'улицы и площади','вручную',no]]
    if sid=='1854-p0018':
     pg['hits'].append([no,2,'газетные приложения','вручную',no])
    if sid=='1861-p0139':
     pg['hits']+=[[no,2,'гостиницы','вручную',no],[no,3,'Hotel do Mondego','вручную',no]]
    if sid=='1862-p0123':
     pg['hits']+=[[no,0,'centro','вручную',no],[no,2,'мосты','вручную',no]]
    if sid in ('1869-p0157','1869-p0160'):
     pg['hits']+=[[no,2,'история города','вручную',no],[no,3,'Aeminium · спор о локализации','вручную',no],[no,0,'centro','вручную',no]]
    if sid=='1871-p0018':
     pg['hits']+=[[no,2,'театры','вручную',no],[no,2,'благотворительность и уход','вручную',no]]
    if sid=='1898-p0144':
     pg['hits']+=[[no,3,'Rua das Solas','вручную',no],[no,2,'промышленность','вручную',no]]
    if sid=='1898-p0168':
     pg['hits'].append([no,2,'памятники и скульптура','вручную',no])
    if sid=='1898-p0192':
     pg['hits'].append([no,3,'Pharmacia Simões','вручную',no])
    for key in note['objects'].split():
     if not any(t==1 and tag==key for _,t,tag,_,_ in pg['hits']):
      pg['hits'].append([no,1,key,'вручную',no])
    if 'conimbriga' in note['objects'].split():
     pg['hits'].extend([[no,0,'conimbriga','вручную',no],[no,0,'centro','вручную',no],
                        [no,3,'Condeixa-a-Velha','вручную',no]])
     if sid not in ('1898-p0171','1869-p0157'):
      pg['hits'].append([no,2,'археология','вручную',no])
    elif sid not in ('1854-p0018','1862-p0123','1869-p0160') and not any(t==0 and tag=='coimbra' for _,t,tag,_,_ in pg['hits']):
     pg['hits'].append([no,0,'coimbra','вручную',no])
   head=[];body=[]
   for pg in pages:
    label=('левая','правая')[pg['side']] if sides==2 else 'одиночная'
    mode='схема · ручное чтение подписей' if pg.get('manualMap') else 'OCR и выписка из программы' if sid=='1896-p0102' and pg['side']==1 else 'OCR'
    body.append(f'===== {sid} · {label} · {mode} =====\n\n'+strings(pg))
    titles=ordered(pg['lines'][i][5] for i in pg['heads'])
    head+=titles
    info=[a['path'],label,len(pg['lines']),pg['words'],pg['confidence'],' '.join(keys([pg],0)) or 'unknown',' '.join(keys([pg],1)),' | '.join(keys([pg],2)),' | '.join(keys([pg],3)),' | '.join(titles)]
    contents.append(info)
    for i,j,key,match,end in pg['hits']:
     l=pg['lines'][i];context=' '.join(t[5] for t in pg['lines'][max(i-1,0):end+2])
     local=ordered(h[2] for h in pg['hits'] if h[1]==0 and max(i-2,0)<=h[0]<=end+2 and abs(pg['lines'][h[0]][0]-l[0])<width*.08 and abs(pg['lines'][h[0]][1]-l[1])<height*.08)
     if j==1 and key not in ('river','conimbriga','mosteiro-de-lorvao','people','feasts','streets') and 'coimbra' not in local:local.append('coimbra')
     if l[4]==-1:
      local=ordered(h[2] for h in pg['hits'] if h[1]==0 and h[0]==i)
     evidence.append([sid,label,i+1,('scope','object','topic','place')[j],key,match,l[4],l[0],l[1],context,' '.join(local) or 'unknown'])
   (txt/(sid+'.txt')).write_text('\n\n'.join(body)+'\n','utf8')
   scans.append(dict(id=sid,path=a['path'],url=a['url'],width=width,height=height,pages=pages))
   geo=keys(pages,0);ids=keys(pages,1);themes=keys(pages,2);topo=keys(pages,3)
   if 'conimbriga' in ids and 'conimbriga' not in geo:geo.append('conimbriga')
   if (set(ids)-{'river','conimbriga','mosteiro-de-lorvao','people','feasts','streets'} or {'Кончада','улица Корву','улица Софии','улица Висконде да Луш'} & set(topo)) and 'coimbra' not in geo:geo.insert(0,'coimbra')
   # Publication in Coimbra alone does not establish that the text concerns Coimbra.
   if not geo:geo=['unknown']
   counts.update(geo)
   snippet=' · '.join(ordered(head)[:4]) or ' · '.join(topo[:5])
   reason='O Conimbricense · '+sid.replace('-p',' · лист ')+' · OCR'
   if snippet:reason+=' · '+snippet[:260]
   table.append([a['path'],' '.join(geo),' '.join(ids),' | '.join(themes),' | '.join(topo),reason,len(words),round(sum(w[6] for w in words)/max(len(words),1))])
   if len(scans)%50==0:print('parsed',len(scans),flush=True)
 assert not set(k for r in table for k in r[2].split())-set(names),set(k for r in table for k in r[2].split())-set(names)
 (dest/'words.tmp').replace(dest/'words.jsonl.gz')
 tsv(dest/'audit.tsv','scan side line action kind tag matched reason text',report)
 tsv(dest/'index.tsv','path scope objects themes places overview words confidence',table)
 tsv(dest/'contents.tsv','path side lines words confidence scope objects themes places possible_headings',contents)
 tsv(dest/'evidence.tsv','scan side line kind tag matched confidence x y context nearby_scope',evidence)
 summary=[];lookup=[];used=set()
 for scan in scans:
  for pg in scan['pages']:
   if pg.get('blank'):continue
   tags=ordered((t,k) for _,t,k,_,_ in pg['hits'])
   used.update(k for t,k in tags if t==1)
   lines=pg['lines']
   line=(pg['heads'] or [0])[0]
   summary.append([scan['id'],pg['side'],len(scan['pages']),tags,lines[line][5][:100],pg.get('notes',[])])
   rawtext='\n'.join(l[5] for l in lines)
   joins=re.findall(r'(\w+)-\s*\n([a-zà-ÿ]\w*)',rawtext)
   lookup.append(norm(rawtext+' '+' '.join(a+b for a,b in joins)))
 for name,payload in [('data',scans),('lookup',lookup),('summary',dict(names={k:names[k] for k in sorted(used)},pages=summary))]:
  file=dest/(name+'.js')
  with file.with_suffix('.tmp').open('w',encoding='utf8') as f:
   f.write('window.paperYear=')
   json.dump(payload,f,ensure_ascii=False,separators=(',',':'))
   f.write(';\n')
  file.with_suffix('.tmp').replace(file)
 print('scans',len(scans),'pages',len(contents),'hits',len(evidence),'tokens',sum(r[-2] for r in table),'scopes',counts)
 print('min',sorted((r[-1],r[0][-14:],r[-2]) for r in table)[:6])
 print('subjects',Counter(k for r in table for k in r[2].split()))
 print('topics',Counter(k for r in table for k in r[3].split(' | ')))
if __name__=='__main__':
 from paper_years import main
 main()

