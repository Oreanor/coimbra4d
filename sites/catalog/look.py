"""Find what is worth opening in each PDF: pages with plans, sizes, house dates, old street names.

Reads the text cache made by extract.py. Page numbers are physical pages of the file.
Writes look.tsv, read by tags.py. A page listed here still has to be read by eye.
"""
import csv,gzip,json,re,unicodedata
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
H=Path(__file__).resolve().parent
C=H/'.cache'
CAPTION=r'(?:fig(?:ura|\.)?|ilustra\w*|imagem|img\.|est(?:ampa|\.)|desenho|mapa|planta)\s*\.?\s*[\divx]+[^\n]{0,140}'
# Label, what must stand on the page, how many times
SIGNS=[
 ('ограды и ворота',re.compile(r'\b(?:gradeamento[s]?|portoes|portao|balaustradas?|balaustres|parapeitos?|muros? (?:de|da) (?:veda[cç]ao|cerca|quinta|jardim)|grades? de ferro|guardas? da ponte)\b'),1),
 ('киоски и посты',re.compile(r'\b(?:quiosques?|kiosks?|guaritas?|cabines? (?:telefonicas?|de policia)|postos? (?:de policia|de transito)|colunas? (?:publicitarias?|de anuncios)|afixacao de cartazes)\b'),1),
 ('уличное освещение',re.compile(r'\b(?:candeeiros? (?:de rua|a gas|a gaz|de iluminacao)|lampioes|ill?uminacao (?:publica|a ga[sz]))\b'),1),
 ('фасады и витрины',re.compile(r'\b(?:fachadas?|frontarias?|montras?|marquises?|varandas?|sacadas?|beira[li]s?|cornijas?|frontispicios?)\b'),3),
 ('планы и чертежи',re.compile(CAPTION+r'?(?:planta|alcado|corte|mapa|levantamento|carta |cartogra|axonom|reconstitu|perfil)'),1),
 ('старые виды',re.compile(CAPTION+r'?(?:gravura|litografia|baldi|hoefnagel|vista de|panoram|postal|fotografia (?:de|do|dos) (?:18|19[0-4]))'),1),
 ('размеры и высоты',re.compile(r'\b\d{1,3}(?:[.,]\d{1,2})? ?(?:m|metros|palmos|varas|bracas|pes) (?:de|por|x) ?(?:alt|larg|compr|esp|\d|diam|lado|profund|frente|fundo)|\bcota(?:s)? (?:de |dos )?\d|pe[- ]direito'),2),
 ('материалы и цвет',re.compile(r'\b(?:alvenaria|taipa|tabique|cantaria|reboco|caiacao|ocre|almagre|telha|cal aerea|argamassa)\b'),4),
 ('старые названия улиц',re.compile(r'(?:antiga?|outrora|entao|primitiva|chamada|denominada|designada|vulgo|dita) (?:de )?(?:a |por )?(?:rua|largo|travessa|beco|terreiro|calcada|couraca|praca)\b'),1),
 ('дома и их хозяева',re.compile(r'\b(?:umas casas|casas? (?:de|do|da|que foram?) [a-z]+|emprazamento|aforamento|\bprazo\b|foreir[oa]|propriedade de)\b'),3),
 ('хронология',re.compile(r'(?:quadro|tabela|sintese|resumo|lista) cronologic[ao]|(?m:^\s*(?:\d+[.\d]*\s*)?cronologia\s*:?\s*$)'),1),
]
def plain(s):
    return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))
def pages(numbers,limit=12):
    """Rank by weight, print in page order, join runs."""
    best=sorted(n for n,_ in sorted(numbers,key=lambda x:(-x[1],x[0]))[:limit])
    runs=[]
    for n in best:
        if runs and n==runs[-1][1]+1:runs[-1][1]=n
        else:runs.append([n,n])
    text=', '.join(str(a) if a==b else f'{a}-{b}' for a,b in runs)
    more=len(numbers)-len(best)
    return text+(f' и ещё {more}' if more>0 else '')
def scan(row):
    path,sha=row
    try:
        with gzip.open(C/(sha+'.json.gz'),'rt',encoding='utf8') as f:sheet=json.load(f)['pages']
    except FileNotFoundError:
        return path,'',0
    if not sheet:return path,'',0
    found={}
    for n,t in enumerate(sheet,1):
        if not t or len(t)<40:continue
        t=plain(t)
        # A list of figures repeats captions with dot leaders. Skip it.
        contents=t.count('....')>4 or len(re.findall(r'\bfig(?:ura|\.)',t))>14
        for label,rule,least in SIGNS:
            if contents and label in('планы и чертежи','старые виды'):continue
            k=len(rule.findall(t))
            if k>=least:found.setdefault(label,[]).append((n,k))
    blank=[n for n,t in enumerate(sheet,1) if not t or len(t)<40]
    out=[f'{label}: с. {pages(found[label])}' for label,_,_ in SIGNS if label in found]
    if len(sheet)>=4 and len(blank)>.9*len(sheet):out.append('скан без текста, листать глазами')
    elif not out and len(sheet)<=12:out.append(f'короткий, {len(sheet)} с., читать целиком')
    elif len(sheet)>8 and .08<len(blank)/len(sheet)<=.9:out.append(f'листы без текста, часто чертежи и фото: с. {pages([(n,1) for n in blank])}')
    return path,'; '.join(out),len(sheet)
def main():
    with (H/'pdf.tsv').open(encoding='utf-8-sig',newline='') as f:
        todo=[(r['path'],r['sha256']) for r in csv.DictReader(f,delimiter='\t')]
    with ProcessPoolExecutor(6) as pool:result=list(pool.map(scan,todo,chunksize=8))
    with (H/'look.tsv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n')
        w.writerow(['path','look'])
        w.writerows((p,s) for p,s,_ in result if s)
    print('Look',sum(bool(s) for _,s,_ in result),'of',len(result))
if __name__=='__main__':main()
