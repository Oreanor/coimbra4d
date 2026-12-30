"""Machine translation of the journal, sentence by sentence, with the building terms set beforehand.
  python -X utf8 scripts/translate-notes-pt.py [--threads=4] [--list]
Only what build-notes-pt.py has no good translation for is taken. Every piece goes to tmp/pt-sentences.jsonl at once, so a stopped run
goes on from there. The local model lies in tmp/ptmodel, its libraries in tmp/ptlibs; nothing is sent anywhere."""
import ctypes,json,re,sys,time
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(root/'tmp/ptlibs'),str(root/'scripts')]
from notes_pt import fixed,lost_terms,pieces,prepare
import importlib.util
spec=importlib.util.spec_from_file_location('build',root/'scripts/build-notes-pt.py');build=importlib.util.module_from_spec(spec);spec.loader.exec_module(build)

store=root/'tmp/pt-sentences.jsonl'
known=dict(json.loads(l) for l in store.open(encoding='utf8') if l.endswith('\n')) if store.exists() else {}
core=lambda p:p.removesuffix(' · ')
todo=list(dict.fromkeys(core(p) for s in build.wanting() for _,parts in pieces(s) for p in parts if fixed(core(p)) is None and core(p) not in known))
todo.sort(key=len)
print('pieces',len(todo),'characters',sum(map(len,todo)),flush=True)
if '--list' in sys.argv or not todo:sys.exit()
import ctranslate2,sentencepiece
threads=int(next((a[10:] for a in sys.argv if a.startswith('--threads=')),4))
model=ctranslate2.Translator(str(root/'tmp/ptmodel'),compute_type='int8',intra_threads=threads)
token=sentencepiece.SentencePieceProcessor(model_file=str(root/'tmp/ptmodel/sentencepiece.bpe.model'))

def run(texts,beam):
 x=[['__ru__']+token.encode(prepare(t),out_type=str)+['</s>'] for t in texts]
 found=model.translate_batch(x,target_prefix=[['__pt__']]*len(x),beam_size=beam,repetition_penalty=1.1,max_decoding_length=420,max_batch_size=1536,batch_type='tokens')
 return [tidy(s,token.decode(r.hypotheses[0][1:])) for s,r in zip(texts,found)]

def tidy(source,target):
 target=re.sub(r'\s+',' ',target).strip()
 if source[-1] in '.!?' and target and target[-1] not in '.!?…"»)':target=target.rstrip(',;:')+source[-1]
 if source[-1] not in '.!?…' and target.endswith('.'):target=target[:-1]
 first=re.search('[^\\W\\d_]',target)
 if first and source[0].isupper() and first.start()<2:target=target[:first.start()]+target[first.start()].upper()+target[first.start()+1:]
 return target

def bad(s,t):
 return (not build.faithful(s,t))*4+(len(t)>3*len(s)+30 or len(t)<.35*len(s) or bool(re.search(r'(.{6,}?)\1{2,}',t)))*2+bool(lost_terms(s,t))

# The other work on this computer goes first
if sys.platform=='win32':ctypes.windll.kernel32.SetPriorityClass(ctypes.c_void_p(-1),0x4000)
start=time.time()
with store.open('a',encoding='utf8') as out:
 for i in range(0,len(todo),64):
  some=todo[i:i+64];best=run(some,2)
  again=[k for k,(s,t) in enumerate(zip(some,best)) if bad(s,t)]
  if again:
   for k,t in zip(again,run([some[k] for k in again],5)):
    if bad(some[k],t)<bad(some[k],best[k]):best[k]=t
  for k in again:
   if bad(some[k],best[k])<4:continue
   # The model loses numbers in long lists: shorter parts keep them
   parts=re.split(r'(?<=[,;:])\s+',some[k])
   if len(parts)>1:
    t=tidy(some[k],' '.join(p if not re.search('[а-яё]',p,re.I) else q for p,q in zip(parts,run(parts,3))))
    if bad(some[k],t)<bad(some[k],best[k]):best[k]=t
  for s,t in zip(some,best):print(json.dumps([s,t],ensure_ascii=False),file=out)
  out.flush()
  if i%640==0:print(i,len(todo),round(time.time()-start),flush=True)
