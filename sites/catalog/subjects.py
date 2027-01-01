"""Subject and place vocabulary shared by the atlas, journal and local search."""
import re
import unicodedata
from pathlib import Path

def norm(value):
    """Keep Russian topic labels as well as Portuguese names, as in discovery.js."""
    plain=''.join(c for c in unicodedata.normalize('NFKD',value.lower()) if not unicodedata.combining(c))
    return ' '.join(re.findall('[0-9a-zа-я]+',plain))

SCOPES = {
    'coimbra':'Коимбра · Aeminium', 'conimbriga':'Конимбрига',
    'centro':'Центральная Португалия', 'portugal':'Португалия в целом',
    'other':'Другие территории', 'mixed':'Разные территории', 'unknown':'Охват не установлен',
}

# Historical photographic codes, card IDs and model IDs. Avoid merging successive buildings
# (the bridges, Santa Justa, Santa Ana) and complexes with a single component.
FAMILIES = [
    'jardim-botanico botanic-garden botanical-garden', 'aqueduct aqueduto-de-sao-sebastiao',
    'ponte-de-ferro bridge-iron', 'ponte-velha bridge-old', 'ponte-de-santa-clara bridge-santa-clara',
    'santa-clara-a-velha santa-clara-velha', 'santa-clara-a-nova santa-clara-nova',
    'parque-de-santa-cruz sereia sereia-park', 'jardim-da-manga manga-cloister',
    'biblioteca-joanina joanina-library', 'biblioteca-geral general-library',
    'capela-de-sao-miguel sao-miguel-chapel sao-miguel', 'rua-da-sofia sofia-street',
    'torre-da-universidade tower', 'torre-dos-sinos-de-santa-cruz santa-cruz-tower',
    'colegio-da-trindade trindade trindade-college', 'porta-da-traicao traicao-gate',
    'igreja-de-sao-tiago sao-tiago', 'igreja-de-sao-bartolomeu sao-bartolomeu',
    'igreja-de-sao-cristovao sao-cristovao', 'igreja-de-sao-pedro sao-pedro',
    'colegio-das-artes artes', 'colegio-de-sao-paulo-apostolo sao-paulo-apostolo',
    'colegio-de-sao-paulo-eremita sao-paulo-eremita', 'colegio-de-sao-pedro sao-pedro-college',
    'colegio-de-sao-jeronimo sao-jeronimo', 'colegio-dos-militares militares',
    'laboratorio-quimico laboratorio-chimico', 'mosteiro-de-celas celas',
    'estacao-nova station-a station', 'estacao-velha station-b',
    'porta-e-torre-de-almedina almedina almedina-gate', 'largo-da-portagem portagem',
    'escadas-monumentais monumental-stairs', 'minerva-stair minerva-stairs',
    'parque-manuel-braga manuel-braga-park', 'parque-verde-do-mondego river-park',
    'arquivo-da-universidade university-archive', 'imprensa-da-universidade university-press',
    'banco-de-portugal bank-of-portugal', 'edificio-dos-correios post-office',
    'monumento-a-camoes camoes-monument', 'penitenciaria penitentiary',
    'hospital-real royal-hospital', 'observatorio-do-castelo castle-observatory',
    'fonte-de-santa-ana fonte-de-santana', 'observatorio-meteorologico meteorological-observatory',
    'paco-de-sub-ripas sub-ripas', 'arco-do-ivo ivo-arch', 'faculdade-de-letras letters',
    'arco-da-alegria alegria-arch', 'camara-municipal town-hall', 'seminario-maior seminary',
    'estadio-universitario university-stadium', 'casa-das-caldeiras boiler-house',
    'mercado-d-pedro-v market', 'estatua-de-d-joao-iii joao-iii',
    'colegio-de-sao-bento sao-bento', 'igreja-de-sao-bento sao-bento-church',
    'convento-de-sao-francisco sao-francisco','torre-de-anto anto',
    'fabrica-do-gas gasworks', 'matadouro slaughterhouse',
]
# These narrower IDs are subjects of the separate archaeological collection, not Coimbra sites.
SITES = {
    'conimbriga-forum':('Форум Конимбриги',r'forum|foro|форум\w*'),
    'conimbriga-amphitheatre':('Амфитеатр Конимбриги',r'anfiteatro|amphitheat\w*|амфитеатр\w*'),
    'conimbriga-theatre':('Театр Конимбриги',r'teatro|theatre|театр\w*'),
    'conimbriga-baths':('Термы Конимбриги',r'termas|baths|терм[ыа]\w*'),
    'conimbriga-walls':('Стены Конимбриги',r'muralha\w*|walls?|стен[аыу]\w*'),
    'conimbriga-repuxos':('Дом фонтанов · Casa dos Repuxos',r'repuxos|house of (?:the )?fountains|дом\w* фонтанов'),
    'conimbriga-cantaber':('Дом Кантабра · Casa de Cantaber',r'cantaber|кантабр\w*'),
    'conimbriga-andercus':('Дом Андерка · Casa de Andercus',r'andercus|андерк\w*'),
    'conimbriga-esqueletos':('Дом скелетов · Casa dos Esqueletos',r'esqueletos|дом\w* скелетов'),
}
# Distinctive labels only. "Santa Cruz", "Universidade", "S. Pedro" etc. alone are ambiguous.
LANDMARKS = {
    'se-velha':r'se velha|old cathedral|се вель\w*', 'se-nova':r'se nova|new cathedral|се нов\w*',
    'mosteiro-de-santa-cruz':r'(?:mosteiro|igreja|convento|monastery|cloister) (?:de |of )?santa cruz|santa cruz (?:ces|of coimbra)|монастыр\w* санта круш',
    'santa-clara-a-velha':r'santa clara (?:a )?velha|санта клара (?:а )?вель\w*',
    'santa-clara-a-nova':r'santa clara (?:a )?nova|санта клара (?:а )?нов\w*',
    'jardim-botanico':r'jardim botanico|botanical garden|ботаническ\w* сад\w*',
    'parque-de-santa-cruz':r'jardim da sereia|parque de santa cruz',
    'biblioteca-joanina':r'biblioteca joanina|joanina library', 'paco-das-escolas':r'paco das escolas',
    'jardim-da-manga':r'(?:jardim|fonte|claustro) da manga', 'porta-ferrea':r'porta ferrea',
    'torre-da-universidade':r'torre da universidade|university tower',
    'sao-miguel':r'chapel of sao miguel|capela de sao miguel',
    'laboratorio-quimico':r'laboratorio (?:quimico|chimico)|chemistry laboratory',
    'porta-especiosa':r'porta especiosa',
    'machado-de-castro':r'machado (?:de )?castro',
    'sereia':r'jardim da sereia|sereia memoria',
    'via-latina':r'via latina',
    'observatory':r'observatory|observatorio',
    'rua-da-sofia':r'rua (?:da )?sofia', 'praca-do-comercio':r'praca do comercio',
    'forum-de-aeminium':r'forum (?:romano )?(?:(?:de|of) )?(?:aeminium|eminium)|форум\w* аэ?мини\w*',
    'cryptoporticus':r'criptoportico|cryptoportic\w*|криптопортик\w*',
    'colegio-de-jesus':r'colegio de jesus', 'largo-da-portagem':r'largo da portagem',
    'igreja-de-sao-bartolomeu':r'igreja de s(?:ao)? bartolomeu',
}

# The same bilingual vocabulary is used both for topic filters and for section headings.
TOPIC = {
    'исторический центр Коимбры':r'alta (?:de coimbra|e sofia)|baixa de coimbra|centro historico de coimbra|альта|альты|алта|байш\w*|baixinha',
    'археология':r'arqueolog\w*|archaeolog\w*|escavac\w*|fouilles|раскоп\w*|археолог\w*',
    'городская застройка':r'urban\w*|urbaniz\w*|городск\w* застройк\w*|градостро\w*|урбанизм\w*',
    'дома и жильё':r'casas?|habitac\w*|housing|houses?|domus|residencia\w*|дома?|домов|жилищ\w*|жиль\w*|жилые',
    'улицы и площади':r'ruas?|largos?|pracas?|arruamentos?|streets?|улиц\w*|площад[ияье]\w*',
    'топонимия':r'toponim\w*|toponym\w*|топоним\w*|названия улиц',
    'фасады и витрины':r'alcados?|fachadas?|facades?|elevations?|montras?|фасад\w*|витрин\w*',
    'кровля':r'telhados?|telhas?|coberturas?|roofs?|крыш\w*|кровл\w*|черепиц\w*',
    'проёмы и порталы':r'portais|portal|janelas?|portas?|windows?|портал\w*|окна|двер\w*',
    'мощение':r'calcadas?|pavimentos?|paving|мощен\w*|брусчат\w*',
    'мозаики и полы':r'mosa\w*ic\w*|opus tessellatum|мозаик\w*|мозаич\w*|полы',
    'азулежу':r'azulej\w*|азулеж\w*', 'сады и парки':r'jardins?|jardim|parques?|gardens?|hortas?|сад[ауы]?|парк\w*|ботсад\w*',
    'усадьбы и виллы':r'quintas?|solares|villas?|usadba|усад\w*|кинт[аы]|вилл\w*',
    'форум и криптопортик':r'forum|fora romanos|foro romano|criptoportic\w*|cryptoportic\w*|форум\w*|криптопортик\w*',
    'театры':r'teatros?|theatres?|теат\w*', 'амфитеатры':r'anfiteatros?|amphitheat\w*|амфитеат\w*',
    'стены и ворота':r'muralhas?|fortific\w*|castelos?|walls?|gates?|стен[ауые]|ворота|укреплен\w*|замок',
    'бани и термы':r'termas|balne\w*|banhos|baths?|термы|терм|бани|бань',
    'вода и водоотвод':r'aquedut\w*|aqueduct\w*|abastecimento|saneamento|chafariz\w*|fontanari\w*|вод[аыу]|водо\w*|акведук\w*|фонтан\w*',
    'мосты':r'pontes?|bridges?|мост[ауы]?|мостов', 'река и берега':r'mondego|margens?|cheias|rio|river|мондег\w*|рек[аиу]|берег\w*|павод\w*',
    'дороги и транспорт':r'via[s]? romana[s]?|estradas?|ferrovia\w*|transport\w*|electricos|trams?|трамва\w*|дорог\w*|транспорт\w*',
    'церкви и соборы':r'igrejas?|catedra\w*|capelas?|cathedral|church\w*|se velha|se nova|се вель\w*|церк\w*|храм\w*|собор\w*|часовн\w*',
    'монастыри':r'mosteiros?|convent\w*|monaster\w*|claustro\w*|монаст\w*|клуатр\w*',
    'дворцы':r'palacios?|paco|palaces?|двор[це]\w*', 'колледжи':r'colleg\w*|colegio\w*|колледж\w*|коллеги\w*',
    'университет':r'universidad\w*|university|academica|estudantes?|университет\w*|студент\w*',
    'медицина и больницы':r'hospita\w*|medic\w*|saude|больниц\w*|медицин\w*',
    'торговля и ремёсла':r'comercio|mercados?|artesan\w*|oficios|industria\w*|fabricas?|lojas?|торгов\w*|рем[её]с\w*|лавк\w*|рынк\w*|фабрик\w*',
    'быт и питание':r'quotidiano|cotidiano|daily life|aliment\w*|cozinha|dieta?|vinho|быт\w*|питан\w*|еда|кухн\w*|посуда',
    'керамика и стекло':r'ceramic\w*|sigillata|vidro\w*|pottery|керами\w*|стекл\w*',
    'погребения':r'necropol\w*|funerar\w*|sepultura\w*|cemiteri\w*|некропол\w*|погребен\w*|кладбищ\w*',
    'монеты':r'moedas?|numism\w*|coins?|монет\w*|нумизмат\w*',
    'планы и карты':r'plantas?|mapas?|maps?|plans?|cartograf\w*|план[аыу]?|карт[аыу]|чертеж\w*',
    'панорамы':r'panoram\w*|vista geral|vista de coimbra|view of coimbra|панорам\w*|виды города|силуэт\w*',
    'население':r'populac\w*|population|habitantes|demograf\w*|населени\w*',
    'праздники и обряды':r'festas?|procissoes|auto da fe|праздник\w*|аутодафе|процесси\w*',
    'одежда':r'costumes?|vestuario|trajes?|одежд\w*|костюм\w*',
    'владельцы и владения':r'propriedade\w*|senhorio\w*|patrimonio imobiliario|владель\w*|владени\w*|аренд\w*',
    'периодика':r'журнал\w*|газет\w*|периодик\w*|periodicos?|jornal|revista|annuario',
    'архитектура и строительство':r'arquitect\w*|arquitet\w*|architect\w*|construc\w*|строит\w*|архитект\w*|building|obras',
    'материалы и цвет':r'taipa|alvenaria|cantaria|masonry|adobe|pedras?|камен\w*|кладк\w*|материал\w*',
    'раннее средневековье':r'asturias|reconquista|visig\w*|suev\w*|altomedieval|раннесредневек\w*',
    'фотографии и виды':r'fotos?|fotograf\w*|photograph\w*|vistas?|views?|виды|фотограф\w*|гравюр\w*|gravura\w*|engraving|landscape|lithograph\w*|paisagem|aerial|illustris civitatis',
    'реставрация и реконструкция':r'restau\w*|recuperacao|reabilitacao|reconstr\w*|virtual|mixed reality|реставр\w*|воссозда\w*|реконстр\w*',
    'образование и наука':r'faculdade\w*|facult\w*|colegio\w*|escola\w*|students?|school\w*|classes|classroom|professor|observat\w*|laborat\w*|университет\w*|школ\w*',
    'собрания и музеи':r'muse\w*|collections?|colecoes|colecao|exposicao|catalogo|музе\w*|коллекц\w*',
    'рукописи и документы':r'cartulario|manuscript\w*|estatutos|documentos?|constituicoes|arquivo\w*|архив\w*|документ\w*|устав\w*',
    'церковная жизнь':r'sermao|bispado|auto fe|cabido|conegos|clerigos|paroquia\w*|проповед\w*|приход\w*|каноник\w*',
    'управление городом':r'governo|eleicoes|juiz do povo|pdm|municipal|камара|управлен\w*',
    'памятники и скульптура':r'monument\w*|escult\w*|statues?|скульптур\w*|памятник\w*',
    'искусство и декор':r'pintur\w*|paintings?|arte|desenhos|рисунк\w*|декор\w*|живопис\w*',
    'интерьеры':r'interior\w*|cloister|chapel|rooms?|интерьер\w*|залы',
    'книги и библиотеки':r'biblioteca\w*|library|livraria|livros?|bibliograf\w*|библиотек\w*',
    'путешествия':r'travels?|tourist\w*|turismo|guide\w*|viaje\w*|путеводител\w*',
    'гербы и надписи':r'emblem|brasao|armas da cidade|epigraf\w*|inscri\w*|герб\w*|надпис\w*',
    'история города':r'historia e patrimonio|coimbra glorioza|coimbra nobre cidade|typos de coimbra|rectificacoes historicas|elogio de coimbra|montarroio 1902|dia 3 maio coimbra|история коимбр\w*|andalusian city',
    'география и картография':r'correicao|corogr\w*|geografic\w*|geodesic\w*|freguesias|ortomosaicos|air photographs|ортофото|аэрофото',
    'благотворительность и уход':r'assistencia|leprosos|beneficencia|gafaria|misericordia|благотвор\w*|лепрозор\w*',
    'люди и биографии':r'biograf\w*|jose luis madeira|personalidades|pessoas|people|персонал\w*|биограф\w*',
    'учреждения и общества':r'ateneu|regimento|eclesiastico|boletim auc|coloquio|sociedade|irma[nd]\w*|общество|братство',
    'поздняя Античность':r'sueborum|suevos|tardo antig\w*|поздн\w* антич\w*',
    'рецензии':r'recensao|recensoes|review|рецензи\w*',
}
TOPIC['вода и водоотвод']+=r'|agua|water|hidraulica|latrinas'
TOPIC['праздники и обряды']+=r'|procession|litanies'
TOPIC['фотографии и виды']+=r'|scenery|illustrated|postal|postcard|vedute'
TOPIC['периодика']+=r'|instituto 1883|conimbriga 1923|occidente|archivo pittoresco|conimbricense'
TOPIC['фасады и витрины']+=r'|fronts? of|main front'
TOPIC['образование и наука']+=r'|herbarium|physics cabinet|humanistica|aprendizagem|primeiras modestas letras'
TOPIC['быт и питание']+=r'|feeding|food|mesa gharb|arqueobotanica|recursos vegetais'
TOPIC['реставрация и реконструкция']+=r'|realidade mista|fusion de estrategias rv|fusion of vr|graphical heritage'
TOPIC['гербы и надписи']+=r'|heraldica'
TOPIC['керамика и стекло']+=r'|faianca'
TOPIC['улицы и площади']+=r'|square|squares'
TOPIC['памятники и скульптура']+=r'|entombment of christ'
TOPIC['городская застройка']+=r'|new centrality'
TOPIC['история города']+=r'|coimbra pays des larmes'
TOPIC['дома и жильё']+=r'|housing|moradias?|torres residenciais'
TOPIC['церкви и соборы']+=r'|chapels?|capella|ermidas?'
TOPIC['бани и термы']+=r'|thermae|termais|thermal baths'
TOPIC['сады и парки']+=r'|floristico|botanic\w*'

def compile_rules(rules):
    return {k:re.compile(r'\b(?:'+v+r')\b') for k,v in rules.items()}

LANDMARKS = compile_rules(LANDMARKS)
SITE_NAMES = compile_rules({k:v[1] for k,v in SITES.items()})
THEMES = compile_rules(TOPIC)


def matches(rules, text):
    return [k for k, rule in rules.items() if rule.search(text)]


def explicit(text):
    """Places explicitly named in a metadata field or a chapter heading, never its path."""
    found = []
    if re.search(r'\b(?:coimbra|aeminium|eminium|qulumriya|comimbriae|коимбр[аеуы]|аэ?мини[йеяю]\w*)\b', text):
        found.append('coimbra')
    if re.search(r'\b(?:conimbriga|condeixa a velha|cantaber|andercus|repuxos|конимбриг\w*|кантабр\w*|андерк\w*)\b', text):
        found.append('conimbriga')
    if re.search(r'\b(?:centro de portugal|central portugal|portugal central|regiao centro|центральн\w+ португали\w*|'
                 r'rede de castelos e muralhas do mondego|vale mondego|beira interior|seica|vila de condeixa|'
                 r'bobadela|lorvao|rabacal|penela|montemor o velho|figueira da foz|viseu|condeixa a nova|'
                 r'baixo mondego|vale do mondego|beira litoral|бобадел\w*|лорван\w*|монтемор\w*)\b', text):
        found.append('centro')
    if not found and re.search(r'\b(?:portugal|португалия|португалии)\b',text) and 'portugal dos pequenitos' not in text:
        found.append('portugal')
    return found


def geography(path, title, ids, kind, city_share=0):
    """Primary coverage, not the location of publication or a comparison target."""
    if '/subjects/instituto/' in path:
        return Path(path).parent.name.split('+'), 'O Instituto · охват выделенной статьи по оглавлению UC'
    if '/subjects/santa-cruz/instituto-' in path:
        return ['mixed'], 'O Instituto · статья о Санта-Круш в многотемном томе'
    if '/subjects/reading/vale-norte/' in path:
        return ['conimbriga'], 'Vale Norte · отчёт о раскопках Конимбриги'
    if '/subjects/centro/montemor/' in path:
        return ['centro'], 'Montemor-o-Velho · выбранный материал номера'
    if '/subjects/press/' in path or re.search(r'/subjects/reading/(brotero|cheias|choupal)/',path):
        return ['coimbra'], 'Коимбра · выбранные страницы номера'
    stem = Path(path).stem.lower()
    text = norm(stem+' '+title)
    if path.startswith('architecture/Santo-Agostinho/'):
        return ['coimbra'], 'Досье часовни Santo Agostinho · CMC 180400'
    if stem.startswith('loureiro-toponimia-') or '/cards/old-houses/' in path:
        return ['coimbra'], 'Городская картотека'
    if '/couceiro-ega-santa-cruz/' in path:
        return ['coimbra'], 'Подборка о Санта-Круш · Couceiro'
    if '/web/' in path and stem in ('original','text','index'):
        # A saved URL can corroborate an otherwise anonymous snapshot. A country
        # name in the host or a .pt domain says nothing about national coverage.
        if not explicit(text):
            route = norm(Path(path).parent.name)
            if explicit(route) in (['coimbra'],['conimbriga']):
                return explicit(route), 'Место в названии сохранённой страницы · проверить'
    if '/cmc/evidence/' in path or '/documents/cmc/' in path:return ['coimbra'], 'Муниципальная опись CMC'
    if stem.startswith('barata-1861-breve-memoria'):return ['coimbra','conimbriga'], 'Опись BNP и выписка'
    if stem.startswith('de-man-tente-2014-estudos-ceramica'):return ['mixed'], 'Сборник · север и центр Португалии'
    if path.startswith('coimbra-timeline/castle/'):return ['coimbra'], 'Досье замка Коимбры'
    if stem.startswith(('craveiro-2001-labirinto','couceiro-2021-cuaderno','presentazione-di-powerpoint-web-c0842')):
        return ['coimbra'], 'Санта-Круш или Конрария по заглавию и описи'
    if stem.startswith(('cruxen-','cappelletto-2019-urbanisation','rpc-supplement','geografia-e-iconografia','granato-2010-colecoes','vivian-1839-scenery','lobo-2010-universidade','monteiro-brasil-ceramica','castelos-ordens-militares','queirosiana-estudos')):
        return ['mixed'], 'Несколько территорий или обзор по заглавию'
    if stem.startswith(('azevedo-2011-castelo-e-muralhas-de-guimaraes','oliveira-duas-muralhas-duas-cidades-porto')):
        return ['other'], 'Гимарайнш или Порту по заглавию'
    if stem.startswith(('cabeleira-baldi-vedute','barbos-1860-cidades-villas')):
        return ['portugal'], 'Национальный обзор'
    if stem.startswith(('revitalizacao-castelo-de-almourol','negrao-2017-plano-diretor-para-a-quinta-de-almiara')):
        return ['centro'], 'Регион по объекту'
    if '/today26-commons-solum/' in path or '/dossiers/today/' in path or 'dgt-ortos/' in path:
        return ['coimbra'], 'Городская съёмка по описи'
    if path.startswith('conimbriga/refs/') or path=='conimbriga/brief.md':
        return ['conimbriga'], 'conimbriga/brief.md'
    if stem.startswith('carvalho-silva-2021-south-gaulish'):
        return ['other'], 'Брага · поправка в LIST.md'
    if '/old/conimbricense/' in path:
        return ['coimbra'], 'O Conimbricense · серия'
    if '/old/instituto/' in path or '/old/periodicals/' in path or '/pics-books/occn/' in path or stem.startswith(('instituto-1883','conimbriga-journal-','conimbriga-1923','revista-archaeologica','archeologo-portugues','boletim-architectura','arquivo-pitoresco','o-occidente','1887-occidente','1840-o-panorama')):
        return ['mixed'], 'Периодика · охват отдельных статей разный'
    if stem.startswith(('dias-correia-2025','alarcao-2011-entre-a-razao','peca-2023-porta-aeminium')):
        return ['conimbriga'], 'Объект статьи по описи'
    if '/images/' in path and 'conimbriga' not in ids and 'conimbriga' not in stem:
        return ['coimbra'], 'Фототека города'
    if stem.startswith(('cmc-','sipa-2009-se-velha','filipe-2006-arqueologia-urbana','alarcao-2009-igreja-romanica','joana-garcia-camara-2020','apontamentospara00mart','sereia-memoria','carvalho-1872-memoria-faculdade','misericordia-1855','grandi-1732-imago','haig-1905-cloister','pedroso-1876-claustro','postal-c1902-','leal-1807-am-uc','macomboa-1795-am-uc')):
        return ['coimbra'], 'Городская опись или карточка'
    if stem.startswith('borges-1984-lucencio'):
        return ['conimbriga','centro'], 'Конимбрига и Лорван'
    if re.search(r'\b(?:tomar|pombal|sortelha|marialva|egitania|montemor|dueca|igaedis|igaeditan\w*|idanha|centum celas|sao pedro do sul)\b',norm(stem)):
        return ['centro'], 'Регион по названию'
    if re.search(r'\b(?:aljaferia|zaragoza|alcoutim|mertola|ansiaes|mogadouro|montalegre|ciudad rodrigo|reino de leon|south of portugal|hispaniae|arabigo|duero)\b',norm(stem)):
        return ['other'], 'Другая территория по названию'
    if stem.startswith(('mna-1996-de-ulisses','herculano-1867-portugaliae','carvalho-costa-lista-freguesias')):
        return ['portugal'], 'Национальная сводка'
    if re.search(r'\b(?:vila formosa|santarem|algarve|ammaia|bracara augusta|torre velha 3|no peninsular|asturias|hispania|arabigoespanolas)\b',text):
        return ['other'], 'Другая территория по названию'
    if re.search(r'\b(?:lusitania|lusitaniae|por dois povos|garb|sueborum)\b',norm(stem)) and not re.search(r'\b(?:aeminium|conimbriga|coimbra|egitania)\b',norm(stem)):
        return ['mixed'], 'Исторический регион · границы не совпадают с современными'
    if 'pessoa-2005-mosaicos-aeminium-conimbriga' in stem:
        return ['coimbra','conimbriga','centro'], 'Округа обоих городов · LIST.md'
    if re.search(r'\b(?:conimbriga|andercus|repuxos|cantaber)\b',norm(stem)) or 'conimbriga' in ids:
        return (['coimbra','conimbriga'] if 'aeminium' in stem else ['conimbriga']), 'Название или метка памятника'
    if re.search(r'\b(?:comarca coimbra|districtaes coimbra|districto coimbra|distrito de coimbra|correicao coimbra|coimbra figueira|tejo mondego)\b',norm(stem)):
        return ['centro'], 'Округ или долина по заглавию'
    if path.startswith('portugal/') or path.startswith('conimbriga/'):
        if 'portugal' in norm(stem).split():
            return ['portugal'], 'Национальный обзор по заглавию'
        if '/centro/' in path:
            return ['centro'], 'Региональная подборка · LIST.md'
        return ['mixed'], 'Сравнительная подборка'
    if path.startswith(('architecture/photos/', 'architecture/cards/', 'architecture/sevelha/')) or '/toponimia/' in path:
        return ['coimbra'], 'Городская опись'
    if 'portugal dos pequenitos' in text or 'portugal dos pequenos' in text:
        return ['coimbra'], 'Portugal dos Pequenitos'
    found = explicit(text)
    if 'coimbra' in found and 'centro' in found and 'coimbra' not in norm(stem).split():
        found.remove('coimbra')
    if found:
        return found, 'Заглавие или имя файла'
    if re.search(r'\b(?:corografia portugueza|diccionario geografico|dicionario corografico|costumes portugueses|pintura portuguesa)\b',text):
        return ['portugal'], 'Национальная сводка'
    if '/old/' in path and re.search(r'\b(?:ucbg|faculdade|instituto|universidade)\b',text):
        return ['coimbra'], 'Университетская серия'
    if city_share >= .25 and kind != 'журнал':
        return ['coimbra'], 'Упоминания города на ≥ 25% листов с текстом'
    if ids or matches(LANDMARKS,text) or any(x in path for x in ('/refs/','/ces-santa-cruz/', '/commons-', '/craveiro-2011/', '/heritage-2024-se-velha', '/sipa-coimbra/', '/alta-', '/images/', '/flights-', '/pics-coimbra/', '/dossiers/')):
        return ['coimbra'], 'Привязка в городском каталоге'
    return ['unknown'], 'Недостаточно данных'
