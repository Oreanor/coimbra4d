'use strict';
const {t:tr,locale,mount}=window.archiveUI;
const byId=id=>document.getElementById(id);
const [names,tags,meta]=window.atlasTags;
const search=window.discovery;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^а-яa-z0-9]+/g,' ').trim();
const states=['Есть выписки','По карточкам','Есть заметки','Только ссылки','К разбору','Запрос','Нет записи'];
const modes={
 'Все':()=>true,
 'Вернуться':r=>r.again,
 'Несколько задач':r=>new Set([...r.entries,...r.citations].filter(x=>x.result).map(x=>x.object+' '+x.purpose)).size>1,
 'Без выписок':r=>!r.entries.some(e=>e.result)&&!r.citations.length,
 'Нет записи':r=>r.state==='Нет записи'
};
const el=(tag,text='',cls='')=>{
 const n=document.createElement(tag); n.textContent=text; n.className=cls; return n;
};
function link(path,text){
 const a=el('a',tr(text));
 if(/^https?:\/\//i.test(path))a.href=path;
 else {
  const [file,fragment]=path.split('#');
  a.href='../../'+file.split('/').map(encodeURIComponent).join('/')+(fragment?'#'+fragment:'');
 }
 if(a.pathname.endsWith('.html'))a.href=locale.localized(a.href);
 a.target='_blank'; a.rel='noopener noreferrer';
 return a;
}
function details(label){
 const box=el('details');box.append(el('summary',label));return box;
}
// Only an explicit journal entry counts as a review. Caption keywords and PDF
// search results are kept separate, even when they match a reviewed detail.
const reviewKinds=['Вид','Описание','Привязка','Справка','Другой скан','Реконструкция или проект'];
const clues={
 'ограды':/оград|ограж|перил|балюстрад|парапет|решетк|\b(railings?|fences?|balaustr\w+|gradeamentos?|parapets?|bollards?)\b/,
 'решётки':/решетк|кован|\b(railings?|gradeamentos?|ironwork)\b/,
 'ворота':/(?:^| )ворот|\b(gates?|portao|portoes)\b/,
 'столбики':/столбик|боллард|\bbollards?\b/,
 'стены':/глухая стена|подпорн|стены|\b(walls?|muros?|muralhas?)\b/,
 'киоски':/киоск|\b(kiosks?|quiosques?|ciosque)\b/,
 'будки и посты':/будк|постовои|постового|киоски и посты|\b(sentry box|guarita|police box|booth)\b/,
 'объявления':/афиш|объявлен|\b(hoarding|placards?|billboards?|posters?)\b/,
 'реклама':/реклам|афиш|\b(advert\w*|billboards?|publicidade)\b/,
 'вывески':/вывес|\b(signboards?|shop signs?|letreiros?)\b/,
 'лавки':/витрин|магазин|лавки|\b(lojas?|shops?|shopfronts?)\b/,
 'фонари':/уличное освещ|фонар|светильник|\b(lamps?|lamp posts?|lampposts?|candeeiros?|lampioes)\b/,
 'скамьи':/скамь|скаме|\b(bench|benches)\b/,
 'ступени':/ступен|лестниц|\b(stairs?|staircase|steps|escadaria|escadas)\b/,
 'мощение':/мощен|брусчат|мостово|\b(cobbles?|cobblestones?|pavement|paving|paved)\b/,
 'зелень':/деревья|аллея|посадки|\b(trees?|jardim|garden|avenue of trees)\b/,
 'провода':/провод[ао]|контактн|\b(wires?|catenary)\b/,
 'рельсы':/рельс|трамваин|\b(rails?|tracks?)\b/,
 'маркизы':/маркиз[ыау]|\b(awnings?|toldos?)\b/,
 'балконы':/балкон|\b(balcon\w+|varandas?|sacadas?)\b/,
 'окна':/окн[аоу]|оконн|\b(windows?|janelas?)\b/,
 'кровли':/крыши|кровл|черепиц|\b(roofs?|rooftops?|telhados?)\b/,
 'фасады':/фасад|\b(facades?|frontages?|fachadas?|frontarias?|elevation|alcado)\b/,
 'порталы':/портал|\b(portals?|doorways?)\b/,
 'улицы':/улиц|переул|\b(streets?|ruas?|travessa|beco|lanes?)\b/,
 'площади':/площад[ьи]|\b(praca|largo|squares?)\b/,
 'силуэт':/панорам|силуэт|\b(panorama|skyline|general view)\b/,
 'мосты':/(?:^| )мост[ауы]?(?: |$)|\b(bridges?|ponte)\b/,
 'берег':/набереж|берег|\b(riverside|quay|riverfront|river bank|margem)\b/,
 'чертежи':/планы и чертежи|разрез|\b(plans?|plantas?|drawings?|alcados?)\b/,
 'размеры':/высот|размер|обмер/,
 'материалы':/материал|отделк|кирпич|штукатур|кладк/,
 'интерьеры':/интерьер|внутри|\b(interiors?|inside|pulpit|retabulo)\b/
};
function appearance(r){
 r.reviews=[];
 r.leads=[];
 for(const e of r.entries){
  const [kind,topics]=e.purpose.split(' · ');
  if(kind==='Поиск источника'&&topics&&e.ref==='sites/catalog/photo-links.tsv')r.leads.push(...topics.split(', '));
  if(!e.result||!reviewKinds.includes(kind)||!topics)continue;
  const parts=new Set(topics.split(', '));
  if(parts.has('афиши'))parts.add('объявления');
  r.reviews.push({kind,topics:[...parts],entry:e});
 }
 r.hints=[];
 if(r.reviews.length||r.book==='no')return;
 const tag=r.files.map(p=>tags[p]).find(Boolean);
 r.look=tag?.[6]||'';
 const text=norm([r.title,...r.info,...r.captions,...r.notes.map(n=>n[0]),r.why,tag?.[3],r.look.split('; ').filter(s=>!s.includes('листы без текста')).join(' ')].join(' '));
 r.hints=[...new Set([...r.leads,...Object.keys(clues).filter(k=>clues[k].test(text))])];
}
function matchesReview(review,kind,part){
 return (!kind||kind==='checked'||kind==='extras11'||kind===review.kind||kind==='direct'&&['Вид','Описание'].includes(review.kind)||
        kind==='closer'&&review.entry.where.startsWith('Крупнее · ')||
        kind==='received'&&review.entry.where.startsWith('Получено · ')||
        kind==='flickr'&&review.entry.where.startsWith('Альбом Flickr · ')||
        kind==='previous'&&review.entry.where.startsWith('По выписке · ')||
        kind==='related'&&review.entry.where.startsWith('Местный вариант · ')||
        kind==='overview'&&review.entry.where.startsWith('Обзорный лист · '))&&
        (!part||review.topics.includes(part));
}
function matchesAppearance(r,kind,part){
 if(!kind&&!part)return true;
 if(kind==='extras11'&&!r.refs.includes('sites/catalog/review-11.tsv'))return false;
 if(kind==='leads')return r.leads.length>0&&(!part||r.hints.includes(part));
 if(r.reviews.length)return r.reviews.some(x=>matchesReview(x,kind,part));
 if(kind==='pending')return !part||r.hints.includes(part);
 return (!kind||kind==='hint')&&(part?r.hints.includes(part):r.hints.length>0);
}
const {reviewed,automatic}=window.coimbraNotesPT;
const ptText=text=>reviewed[text]||automatic[text]||text;
const displayText=text=>locale.lang==='pt'?ptText(text):text;
function researchNote(text,cls=''){
 const pt=displayText(text);
 if(!text||pt===text){
  const original=el('p',text,cls);
  if(/[а-яё]/i.test(text))original.lang='ru';
  return original;
 }
 const section=el('div','','research-note');
 section.lang='pt-PT';
 section.append(el('p',pt,cls));
 const original=details((reviewed[text]?'':'Tradução automática · ')+'Ver original em russo');
 original.className='meta';
 const paragraph=el('p',text);
 paragraph.lang='ru';
 original.append(paragraph);
 section.append(original);
 return section;
}
const rows=window.sourceUse.map(r=>{
 for(const field of ['files','entries','citations','codes','notes','refs','info','captions'])r[field]??=[];
 const canonical=r.files.find(p=>window.pictureUnits.get(p)?.items[0].path===p);
 const path=canonical||r.main||r.files.find(p=>tags[p])||r.files[0];
 const tag=tags[path]||meta.external?.[r.codes[0]];
 if(tag){
  r.tags=[tag[0],tag[2],tag[3],...tag[1].map(k=>names[k]||k)].filter(Boolean).join(' · ');
  r.why=tag[4];
  r.scope=tag[7];r.basis=tag[8];
  r.related=tag[10].map(i=>names[i]||i).join(', ');
 }
 r.why??=r.tag;
 r.source=path;
 r.id=r.codes[0]||r.key;
 appearance(r);
 r.search=norm(JSON.stringify(Object.values(r))+' '+search.text(path,tag));
 const texts=[r.question,...r.notes.map(n=>n[0])];
 for(const e of [...r.entries,...r.citations])texts.push(e.result,e.next,e.purpose,e.object,e.where);
 r.portuguese=norm(texts.filter(text=>text&&ptText(text)!==text).map(ptText).join(' '));
 return r;
});
// Examples with explicit evidence and a next step first, then the rest of the collection.
function rank(r){
 if(r.entries.some(x=>x.ref!=='sites/catalog/alta-houses.tsv'))return r.again?0:1;
 return r.again?2:3+states.indexOf(r.state);
}
rows.sort((a,b)=>rank(a)-rank(b)||a.title.localeCompare(b.title,'ru'));
function entry(rec,e,citation=false){
 const block=el('div','','entry');
 block.append(el('strong',[displayText(e.object),displayText(e.purpose)].filter(Boolean).join(' · ')));
 if(e.result)block.append(researchNote(e.result));
 const info=el('div','','meta');
 if(e.date)info.append(e.date+' · ');
 const page=!citation&&e.where?.match(/^PDF (\d+)/);
 if(page&&rec.source)info.append(link('sites/'+rec.source+'#page='+page[1],displayText(e.where)));
 else if(e.where)info.append(displayText(e.where));
 const frame=e.where?.match(/^Кадр · (\d+):(\d+,\d+)/);
 if(e.ref)info.append(' · ',link(e.ref,citation?'Карточка':frame?'Открыть кадр':e.ref.split('/').pop()));
 if(frame&&rec.video){
  const seconds=Number(frame[1])*60+Number(frame[2].replace(',','.'));
  info.append(' · ',link(rec.video+'#t='+seconds,'К этому месту в видео'));
 }
 block.append(info);
 return block;
}
function card(r,nested=false){
 const item=el('article'), left=el('div'), right=el('div');
 left.append(el('span',tr(r.state),'badge'+(states.indexOf(r.state)<2?' done':'')));
 if(r.again)left.append(el('span',tr('Вернуться'),'badge next'));
 left.append(el('div',[...r.codes,tr(r.group),r.pages?r.pages+' '+tr('с.'):''].filter(Boolean).join(' · '),'meta'));
 const unit=window.pictureUnits.get(r.source);
 const current=unit?.items.find(v=>v.path===r.source);
 const thumbnail=nested||current?.copy?'':current?.thumb||r.thumb||(r.reviews.length&&/\.(jpe?g|png|webp)$/i.test(r.source)?r.source:'');
 if(thumbnail&&r.source){
  const preview=link('sites/'+r.source,'');preview.className='thumb';preview.title=tr('Открыть местный файл');
  const img=el('img');img.alt=r.title;img.loading='lazy';img.decoding='async';
  img.onerror=()=>preview.remove();
  img.src='../../sites/'+thumbnail.split('/').map(encodeURIComponent).join('/');
  preview.append(img);left.append(preview);
 }
 left.append(el('h2',r.title));
 if(unit&&!nested)window.showPictures(left,unit,current?.id,p=>'../../sites/'+p.split('/').map(encodeURIComponent).join('/'));
 left.append(el('strong',search.label(r.scope||['unknown'])));
 if(r.basis)left.append(el('div',r.basis,'meta'));
 if(r.related)left.append(el('p',tr('Для сравнения')+' · '+r.related,'meta'));
 left.append(search.details(r.source,criteria,(p,label)=>link('sites/'+p,label)));
 if(r.info.length)left.append(el('p',r.info.join(' · '),'meta'));
 if(r.tags)left.append(el('p',r.tags,'meta'));
 const links=el('div','','links');
 if(r.reader)links.append(link('sites/'+r.reader,'Читать в томе'));
 if(r.source)links.append(link('sites/'+r.source,r.video?'Первый кадр подборки':'Открыть файл'));
 if(r.video)links.append(link(r.video,'Местное видео'));
 if(/^https?:\/\//i.test(r.url))links.append(link(r.url,'Источник ↗'));
 if(r.book)links.append(link('sites/coimbra-timeline/literature/literature.md','Библиография'));
 if(r.manifest)links.append(link(r.manifest,'Опись'));
 left.append(links);
 const refs=details(tr('Код, файлы и упоминания'));
 refs.append(el('code',r.id));
 for(const f of r.files){
  refs.append(link('sites/'+f,f));
  const paper=f.match(/\/old\/conimbricense\/(18[5-9]\d)\/(p\d{4})\.jpg$/);
  if(paper&&window.paperBindings?.includes(paper[1])){
   const a=el('a',tr('Открыть текст и скан'));
   a.href='news.html?page='+(paper[1]+'-'+paper[2]).replace('1879-p0004','1877-p0170')+'-0';
   refs.append(a);
  }
 }
 for(const f of r.refs)refs.append(link(f,f));
 if(r.captions.length)refs.append(el('p',r.captions.join(' · '),'meta'));
 left.append(refs);

 const visible=new Set();
 for(const review of r.reviews){
  if(!matchesReview(review,view.value,detail.value))continue;
  const block=entry(r,review.entry);
  block.className='finding'+(reviewKinds.indexOf(review.kind)>1?' context':'');
  if(review.entry.next)block.append(researchNote(review.entry.next,'meta'));
  right.append(block);
  visible.add(review.entry);
 }
 if(r.hints.length){
  const hint=el('div','','hint');
  hint.append(el('strong',tr('Подсказка')+' · '+r.hints.map(tr).join(', ')),el('p',tr('По описи или поиску в тексте. Требуется просмотр.'),'meta'));
  if(r.captions.length)hint.append(el('p',r.captions.join(' · '),'meta'));
  if(r.look&&r.source?.endsWith('.pdf')){
   for(const phrase of r.look.split('; ')){
    const page=phrase.match(/: с\. (\d+)/);
    if(page)hint.append(link('sites/'+r.source+'#page='+page[1],phrase),el('br'));
   }
  }
  right.append(hint);
 }
 // Pending work stays visible even when the publication has many unrelated uses.
 for(const e of r.entries.filter(x=>x.next&&!visible.has(x))){
  const q=el('div','','question');
  q.append(el('strong',displayText(e.purpose)+' · '+displayText(e.object)),researchNote(e.next));
  if(!e.result)q.append(link(e.ref,'Основание'));
  right.append(q);
 }
 if(r.question&&!r.entries.some(e=>e.next===r.question)){
  const q=el('div','','question');
  q.append(el('strong',r.book==='no'?tr('Найти публикацию'):tr('Вопрос из библиографии')),researchNote(r.question));right.append(q);
 }
 const blocks=[];
 for(const e of r.entries)if(e.result&&!visible.has(e))blocks.push(entry(r,e));
 for(const [text,ref] of r.notes){
  const note=el('div','','entry');
  note.append(researchNote(text),link(ref,ref.endsWith('books.json')?'Заметка в списке литературы':'Заметка в фотоархиве'));
  blocks.push(note);
 }
 if(r.citations.length){
  const cites=details(tr('Что указано в карточках')+' · '+r.citations.length);
  cites.append(el('p',tr('Приведён весь вывод со списком источников в карточке. Даты и степень уверенности относятся к этому выводу.'),'meta'));
  for(const e of r.citations)cites.append(entry(r,e,true));
  blocks.push(cites);
 }
 if(blocks.length&&!visible.size)right.append(blocks.shift());
 if(blocks.length){
  const extra=details(tr('Остальные записи')+' · '+blocks.length);
  extra.append(...blocks); right.append(extra);
 }
 if(!visible.size&&r.why&&!r.question&&r.why!==r.title)right.append(el('p',tr('Метка атласа')+' · '+r.why,'meta'));
 if(!right.childNodes.length)right.append(el('p',r.refs.length?tr('Есть упоминания. Проверить, какие данные отсюда взяли.'):tr('Выводы пока не записаны.'),'meta'));
 item.append(left,right);return item;
}
const q=byId('q'), group=byId('group'), state=byId('state');
const view=byId('view'),detail=byId('detail');
const focusObject=byId('object');
const selectors=[group,state,view,detail,focusObject,byId('links'),...search.controls.map(byId)];
let criteria;
const topics=new Set(rows.flatMap(r=>[...r.hints,...r.reviews.flatMap(x=>x.topics)]));
for(const name of [...topics].sort((a,b)=>a.localeCompare(b,'ru')))detail.add(new Option(name[0].toUpperCase()+name.slice(1),name));
for(const k of [...new Set(rows.map(r=>r.group))].sort())group.add(new Option(k,k));
for(const k of states)state.add(new Option(k,k));
const params=new URLSearchParams(location.search);
for(const control of [q,...selectors])control.value=params.get(control.id)||'';
const initial=params.get('source');
if(initial)q.value=rows.find(r=>r.files.includes(initial)||r.codes.includes(initial))?.key||initial;
let mode=Object.hasOwn(modes,params.get('mode'))?params.get('mode'):'Все', selected=[], shown=0;
for(const name of Object.keys(modes)){
 const button=el('button',name);
 button.onclick=()=>{mode=name;render()};
 byId('modes').append(button);
}
function grouped(records){
 const groups=new Map();
 for(const r of records){
  const key=window.pictureUnits.get(r.source)||r;
  if(!groups.has(key))groups.set(key,[]);
  const list=groups.get(key);
  if(key.main&&r.codes.includes(key.main))list.unshift(r);
  else list.push(r);
 }
 return [...groups.values()];
}
const totalCards=grouped(rows).length;
let cards=[];
function more(){
 for(const [r,...others] of cards.slice(shown,shown+24)){
  const item=card(r);
  for(const other of others){
   const box=details(other.id+' · '+other.title);
   box.append(card(other,true));item.lastElementChild.append(box);
  }
  byId('items').append(item);
 }
 shown=Math.min(shown+24,cards.length);
 byId('more').hidden=shown>=cards.length;
 byId('save').disabled=!selected.length;
 byId('status').textContent=selected.length?tr('Показано')+' '+shown+' '+tr('из')+' '+cards.length+' · '+tr('во всём журнале')+' '+totalCards:tr('Совпадений нет. Попробуйте снять фильтры.');
}
function render(){
 byId('translation-info').hidden=locale.lang!=='pt';
 const words=norm(q.value).split(' ').filter(Boolean);
 const value=q.value.trim().toLowerCase();
 const exact=value&&rows.find(r=>r.key.toLowerCase()===value||r.codes.some(code=>code.toLowerCase()===value));
 const batch=q.value.match(/\b(?:collections|archives|subjects)\b/i)?.[0].toLowerCase();
 const folder=q.value.trim().match(/^(?:collections|archives|subjects)\/[\w-]+\/?$/i)?.[0].toLowerCase().replace(/\/$/,'');
 criteria=search.filter(words.map(w=>[w]),focusObject.value.trim());
 const base=rows.filter(r=>criteria.test(r.source,tags[r.source]||meta.external?.[r.codes[0]])&&(!group.value||group.value===r.group)&&(!state.value||state.value===r.state)&&
  matchesAppearance(r,view.value,detail.value)&&(!batch||r.files.some(p=>p.includes('/'+(folder||batch)+'/')))&&
  (exact?r===exact:words.every(w=>(r.search.includes(w)||r.portuguese.includes(w)))));
 Object.entries(modes).forEach(([name,predicate],i)=>{
  const b=byId('modes').children[i];
  b.textContent=tr(name)+' · '+grouped(base.filter(predicate)).length;
  b.setAttribute('aria-pressed',String(name===mode));
 });
 selected=base.filter(modes[mode]);cards=grouped(selected);shown=0;byId('items').replaceChildren();more();
}
let timer;
q.oninput=()=>{clearTimeout(timer);timer=setTimeout(render,120)};
focusObject.oninput=q.oninput;
for(const control of selectors)control.onchange=render;
byId('clear').onclick=()=>{for(const control of [q,...selectors])control.value='';mode='Все';render()};
byId('more').onclick=more;
function exportRows(items){
 const lines=[['Код','Название','Вид','Состояние','Сведения','Объект','Задача','Где','Что взяли','К чему вернуться','Дата','Основание','Файл или адрес','Теги и назначение','Облик города','Детали облика','Подсказки без проверки','Охват источника','Основание','Для сравнения','Оглавление'].map(tr)];
 for(const r of items){
  const emit=(kind,e)=>{
   const review=r.reviews.find(x=>x.entry===e);
   lines.push([r.id,r.title,tr(r.group),tr(r.state),tr(kind),...[e.object,e.purpose,e.where,e.result,e.next].map(displayText),e.date,e.ref,r.source||r.url,[...r.info,r.tags,r.why].filter(Boolean).join(' · '),tr(review?.kind),review?.topics.map(tr).join(', '),[...r.hints,r.look].filter(Boolean).join(' · '),search.label(r.scope||['unknown']),r.basis,r.related,search.headings(r.source).length]);
  };
  for(const e of r.entries)emit(e.result?'Выписка':'Вопрос',e);
  for(const e of r.citations)emit('По карточке',e);
  for(const [text,ref] of r.notes)emit('Заметка',{result:text,ref});
  if(r.question)emit('Вопрос из библиографии',{next:r.question,ref:'sites/coimbra-timeline/literature/books.json'});
  if(!r.entries.length&&!r.citations.length&&!r.notes.length&&!r.question)emit('Опись',{ref:r.refs.join(' | ')});
 }
 const cell=s=>String(s??'').replace(/[\t\r\n]+/g,' ').replace(/^[=+@-]/,"'$&");
 return lines.map(row=>row.map(cell).join('\t')).join('\r\n');
}
byId('save').onclick=()=>{
 const blob=new Blob(['\uFEFF',exportRows(selected)],{type:'text/tab-separated-values;charset=utf-8'});
 const a=el('a');a.download='coimbra-usage.tsv';a.href=URL.createObjectURL(blob);a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
mount(render);
