import json,re,os
from pathlib import Path
root=Path(__file__).resolve().parents[1]
folder=root/'sites/catalog'
reviewed=json.loads((folder/'notes-reviewed-pt.json').read_text(encoding='utf8'))
automatic={}
with (root/'tmp/pt-cache.jsonl').open(encoding='utf8') as f:
 for line in f:
  if not line.endswith('\n'):break
  source,target=json.loads(line)
  if source in reviewed or not target or re.search('[а-яё]',target,re.I):continue
  if len(target)>3*len(source)+50 or len(target)<len(source)*0.4:continue
  if re.search(r'(.{8,}?)\1{2,}',target):continue
  if re.findall(r'\d+',source)!=re.findall(r'\d+',target):continue
  automatic[source]=target
result=folder/'notes-pt.js'
text='window.coimbraNotesPT='+json.dumps(dict(reviewed=reviewed,automatic=automatic),ensure_ascii=False,separators=(',',':'))+';\n'
if not result.exists() or result.read_text(encoding='utf8')!=text:
 part=result.with_suffix('.part')
 part.write_text(text,encoding='utf8')
 part.replace(result)
print(len(reviewed),len(automatic))
