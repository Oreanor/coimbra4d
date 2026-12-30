import json,re,sys
from collections import Counter
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'scripts'))
from notes_pt import fixed,lost_terms,pieces,sentences
folder=root/'sites/catalog'
reviewed=json.loads((folder/'notes-reviewed-pt.json').read_text(encoding='utf8'))
topics=json.loads((folder/'notes-topics-pt.json').read_text(encoding='utf8'))
result=folder/'notes-pt.js'
prefix='window.coimbraNotesPT='

def numbers(text):
 return re.findall(r'\d+',text)

def measurements(text,signs):
 # Count signs and units separately: in 42–44% the hyphen may change but the % must stay.
 value=re.sub(r'\s','',text).replace(',','.')
 signed=re.findall(r'['+signs+r']\d+(?:\.\d+)?',value)
 units=re.findall(r'\d+(?:\.\d+)?[%°]',value)
 return Counter(x.replace('−','-') for x in signed+units)

def faithful(source,target):
 # Numbers and signs, the same for a whole note and for one sentence of it.
 if not target or re.search('[а-яё]',target,re.I) or numbers(source)!=numbers(target):
  return False
 if re.search('[−+%°]',source):
  return not (measurements(source,'+−')-measurements(target,'+−-'))
 return True

def validate(source,target,by_hand=False):
 # A person may join two sentences into one. The machine only loses them.
 return faithful(source,target) and (by_hand or len(sentences(target))>=len(sentences(source)))

def journal():
 # Same fields as the Portuguese search index in usage.js. No local model required.
 text=(folder/'usage-data.js').read_text(encoding='utf8').strip()
 rows=json.loads(text.removeprefix('window.sourceUse=').removesuffix(';'))
 fields=set()
 for row in rows:
  fields.add(row.get('question'))
  fields.update(note[0] for note in row.get('notes',[]))
  for group in ('entries','citations'):
   for entry in row.get(group,[]):
    fields.update(entry.get(k) for k in ('result','next','purpose','object','where'))
 return {s for s in fields if s and re.search('[а-яё]',s,re.I)}

def read_result():
 js=result.read_text(encoding='utf8').strip()
 return json.loads(js.removeprefix(prefix).removesuffix(';'))

def wanting():
 # What the journal shows without a translation, with a lost sentence or with a wrong building term.
 have=read_result()['automatic']
 return sorted(s for s in journal()-reviewed.keys() if s not in have or not validate(s,have[s]) or lost_terms(s,have[s]))

def check_journal():
 data=read_result()
 if data['reviewed']!=reviewed:
  sys.exit('Пересоберите словарь после изменения ручных переводов.')
 supplied={**data['automatic'],**reviewed}
 invalid=[s for s,t in supplied.items() if not validate(s,t,s in reviewed)]
 russian=journal()
 missing=sorted(russian-supplied.keys())
 print(f'Журнал: {len(russian)} строк, без перевода {len(missing)}, ошибок в словаре {len(invalid)}')
 for s in (invalid+missing)[:10]: print(s[:150])
 terms=sum(1 for s in russian-reviewed.keys() if s in supplied and lost_terms(s,supplied[s]))
 print(f'Строительный термин передан иначе, чем в словаре: {terms}')
 return bool(invalid or missing)

def terminology(source,target):
 # These headings are assembled from a controlled vocabulary in the catalogue.
 if source.startswith('Вид · '):
  parts=source.removeprefix('Вид · ').split(', ')
  if all(p in topics for p in parts):
   return 'Vista · '+', '.join(topics[p] for p in parts)
 if re.search('слухов',source,re.I):
  target=re.sub(r'\bjanelas? auditivas\b','trapeiras',target)
  target=re.sub(r'\bjanela auditiva\b','trapeira',target)
 if re.search('про[её]м',source,re.I) and not re.search('цепь|схем|электр|маршрут',source,re.I):
  target=re.sub(r'\bcircuitos\b','vãos',target)
  target=re.sub(r'\bcircuito\b','vão',target)
 if re.search(r'\bдвор(а|у|е|ом|ы|ов|ах|ам|ами|овый|овая|овые|овой)?\b',source,re.I) and not re.search('сад|парк|огород|сквер|цветник|зелень',source,re.I):
  target=re.sub(r'\bjardins\b','pátios',target)
  target=re.sub(r'\bjardim\b','pátio',target)
 return target

def main():
 if '--check' in sys.argv:
  sys.exit(check_journal())
 for source,target in reviewed.items():
  if not validate(source,target,True):
   sys.exit('Проверьте ручной перевод: '+source)
 automatic={}
 def fits(source,target):
  return validate(source,target) and len(source)*0.4<=len(target)<=3*len(source)+50 and not re.search(r'(.{8,}?)\1{2,}',target)

 # Sentences translated one by one, see translate-notes-pt.py. They replace an older translation of the whole note that lost something.
 store=root/'tmp/pt-sentences.jsonl'
 known=dict(json.loads(l) for l in store.open(encoding='utf8') if l.endswith('\n')) if store.exists() else {}
 def assembled(source):
  out=[]
  for _,parts in pieces(source):
   done=[]
   for part in parts:
    dot=' · ' if part.endswith(' · ') else '';text=part.removesuffix(' · ')
    target=fixed(text) or known.get(text)
    if target is None:return None
    done.append(target+dot)
   out.append(''.join(done))
  return ' '.join(out)

 earlier={}
 if result.exists():earlier.update(read_result()['automatic'])
 with (root/'tmp/pt-cache.jsonl').open(encoding='utf8') as f:
  for line in f:
   if not line.endswith('\n'):break
   source,target=json.loads(line)
   earlier.setdefault(source,target or '')
 for source in {**earlier,**dict.fromkeys(journal())}:
  if source in reviewed:continue
  old=terminology(source,earlier.get(source,''));good=fits(source,old)
  if not good or lost_terms(source,old):
   new=assembled(source)
   if new and fits(source,new) and (not good or len(lost_terms(source,new))<=len(lost_terms(source,old))):automatic[source]=new;continue
  # A translation with a lost sentence stays on the page until there is a better one. The check names it as an error.
  if good or old and faithful(source,old):automatic[source]=old
 text=prefix+json.dumps(dict(reviewed=reviewed,automatic=automatic),ensure_ascii=False,separators=(',',':'))+';\n'
 if not result.exists() or result.read_text(encoding='utf8')!=text:
  part=result.with_suffix('.part')
  part.write_text(text,encoding='utf8',newline='\n')
  part.replace(result)
 print(len(reviewed),len(automatic))

if __name__=='__main__':main()
