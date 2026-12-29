'use strict';
const {t:tr,locale,mount}=window.archiveUI;
const $=id=>document.getElementById(id);
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^а-яa-z0-9]+/g,' ').trim();
const topics={
 'Все':'',
 'Выбранные листы':'selectedplate',
 'Санта-Клара-а-Велья':'santa clara a velha|санта клара а велья',
 'Мост и берега':'ponte |pontes |bridge|margem |portagem|assoreamento|мост',
 'Aeminium':'aeminium|eminium|аэмини|эминиум|criptoportico|forum roman',
 'Римские зрелища':'aeminium theatres|театр и амфитеатр|anfiteatro|teatro romano|амфитеатр',
 'Conímbriga':'conimbriga|конимбриг|condeixa|cantaber',
 'Серейя':'sereia|parque de santa cruz|quinta de santa cruz|jardim de santa cruz|серей',
 'Ботсад':'botanic|botanico|ботанич|mata de s bento',
 'Усадьбы':'quinta|solar |morgad|усадьб|поместь|casa nobre|paço rural',
 'Монастыри':'mosteiro|convent|monast|монаст|abadia|monaster|claustro',
 'Храмы':'igreja|catedral|chapel|cathedral|capela|se velha|se nova|church|церк|ermida',
 'Дворцы':'palacio|palace|paco |двор|residencia episcopal',
 'Стены и ворота':'fortifica|muralha|castelo|castle|almedina|torre|walled|city gate',
 'Планы и карты':'план | map |mapa|planta |cartograf|topograf| plan |levantamento',
 'Панорамы':'panor|vista geral|vista de coimbra|view of coimbra|veduta',
 'Аларкан':'alarcao|аларкан|аларкау',
 'Поступления':'поступления|research 26|research 27|aeminium theatres',
 'Лоурейру':'loureiro|лоурейр|toponimia',
 'Улицы':'топоним|toponimia|arruamento|rua |toponym',
 'Опись CMC':'опись cmc'
};
const aliases={'мост':'ponte|bridge|мост','мосты':'ponte|bridge|мост','рим':'aeminium|roman|римск','римский':'aeminium|roman|римск','сереиа':'sereia|сереи','серея':'sereia|сереи','ботсад':'botanic|ботанич','усадьба':'quinta|solar |усадьб','кинта':'quinta','конимбрига':'conimbriga|конимбр','коимбра':'coimbra|коимбр','аларкан':'alarcao|аларкан','лоуреиро':'loureiro|лоуреир','лоуреиру':'loureiro|лоуреир','дворец':'дворец|palace|palacio|paco ','церковь':'церко|igreja|church','монастырь':'монаст|convent|mosteiro|monastery','собор':'cathedral|catedral|собор|se velha|se nova','фасад':'facade|alcado|fachada|фасад','фото':'фото|photograph|postcard','карта':'карта|mapa|map |план','гравюра':'гравюра|engraving|gravura'};
Object.assign(aliases,{'сереия':'sereia|сереи','аларкао':'alarcao|аларкан','аларкау':'alarcao|аларкан','театр':'театр|teatro|theatre','амфитеатр':'амфитеатр|anfiteatro|amphitheat','кинты':'quinta','усадьбы':'quinta|solar |усадьб','чертеж':'чертеж|planta|alcado|corte','план':'план|planta|plan ','гравюры':'гравюр|engraving|gravura'});
Object.assign(aliases,{'санта':'санта|santa','круш':'круш|cruz','клара':'клара|clara','велья':'велья|velha','маседу':'маседу|macedo','корте':'корте|corte','реал':'реал|real','разрез':'разрез|corte |seccao|section'});
const [tagNames,tags,meta]=window.atlasTags;
const search=window.discovery;
// Keep the handwritten descriptions when the general inventory is regenerated.
const photos = new Map((window.coimbraPhotos?.records || []).map(p=>[p.path,p]));
if(photos.size){
 const indexed = new Map(window.atlas.map((a,i)=>[a[2],i]));
 for(const [path,p] of photos){
  const idx=indexed.get(path);
  const previous=window.atlas[idx] || [];
  const desc=[p.areaName,p.place,p.note].join(' · ');
  const years=p.ref && p.date?.endsWith('· фототека') ? window.coimbraPhotos.archive[p.ref].slice(1,3)
    : /^([0-9]{2}\.[0-9]{2}\.)?[0-9]{4} · (снос|подпись)$/.test(p.date) ? [p.date.split(' ')[0].slice(-4)] : [];
  const keywords=[p.search,previous[4]].filter(Boolean).join(' ');
  const row=['Фотоархив',p.title,path,desc,keywords,previous[5]||'',path,years[0],years[1],p.code,false,''];
  if(idx===undefined)window.atlas.push(row);
  else window.atlas[idx]=row;
  // Keep the manual scope, topic and object links from the catalogue.
  if(!tags[path]?.[5])tags[path]=[p.kind,p.objects||[],p.date||'','','',0,'',['coimbra'],'Фотоархив',[],[],[]];
 }
}
function tagOf(a){
 if(a[0]==='По ссылке')return meta.external?.[a[9]];
 const t=tags[a[2]?.split('#page=')[0]];
 if(!t||!a[2].includes('#page='))return t;
 // A sheet may be a different site from the book's main subject.
 const ids=a[0]==='Опись CMC'?a[3].split(' • ').at(-1).split(' | ').filter(k=>meta.objects[k]):[];
 return [t[0],ids,t[2],'','',0,'',t[7],t[8],[],[],[]];
}
const units=window.pictureUnits;
const forRow=a=>units.get(a[2])||units.get(a[9]);
// Failed downloads are retained for acquisition history, but have no readable file.
const failedDownload=path=>path?.includes('/download-errors/');
const rows=window.atlas.filter(a=>!failedDownload(a[2])).map(a=>{
 const t=tagOf(a);
 const keys=a[0]==='Объект'?search.objectText(a[9]):search.text(a[2],t);
 return [a,' '+normalize([a[0],a[1],a[2],a[3],a[4],a[7],a[8],a[9],a[11],keys,t?.[6],forRow(a)?.search].join(' '))+' ',t];
});
const incoming=new Map(),outgoing=new Map();
function connect(index,key,file,pages){
 if(!index.has(key))index.set(key,[]);
 index.get(key).push({file,pages});
}
if(window.atlasLinks){
 const [files,edges]=window.atlasLinks;
 for(const [to,from,pages] of edges){
  if(failedDownload(files[to])||failedDownload(files[from]))continue;
  connect(outgoing,files[from],files[to],pages);
  connect(incoming,files[to],files[from],[]);
  for(const n of pages)connect(incoming,files[to]+'#page='+n,files[from],[]);
 }
}
let topic='Все',object='',results=[],shown=0,selected;
function element(tag,txt='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;
}
function makeLink(href,label){
 const a=element('a',label);a.href=/\.html(?:[?#]|$)/.test(href)?locale.localized(href):href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function local(p){
 const [name,pg]=p.split('#page=');
 return (name.startsWith('../') ? '../' : '../../sites/')+name.split('/').map(encodeURIComponent).join('/')+(pg?'#page='+Number(pg):'');
}
function references(article,label,links){
 if(!links?.length)return;
 const box=element('details','','references');
 box.append(element('summary',tr(label)+' · '+links.length));
 const list=element('ul');
 const priority=p=>p.startsWith('catalog/facts/')?0:p.startsWith('../data/cards/')?1:p.endsWith('.md')?2:3;
 for(const {file,pages} of [...links].sort((a,b)=>priority(a.file)-priority(b.file))){
  const li=element('li');
  const name=file.startsWith('../')?file.slice(3):'sites/'+file;
  const link=makeLink(local(file),name);link.title=name;li.append(link);
  if(pages.length){
   const refs=element('div','PDF','pages');
   for(const n of pages)refs.append(makeLink(local(file+'#page='+n),String(n)));
   li.append(refs);
  }
  list.append(li);
 }
 box.append(list);article.append(box);
}
function chip(label,title,action){
 const b=element('button',label,'chip');b.type='button';b.title=title;b.addEventListener('click',action);return b;
}
function tagBlock(t,isPage){
 const box=element('div','','tags'),chips=element('div','','chips');
 const [kind,ids,when,topic,why,hand,look,scopes,basis,themes,related,suggested]=t;
 const geo=element('span',search.label(scopes),'geo');
 const prefix = isPage ? tr('Охват источника')+' · ' : '';
 geo.append(element('small',' · '+prefix+tr(basis)));
 box.append(geo);
 chips.append(chip(tr(kind),tr('Показать все')+': '+tr(kind),()=>{$('what').value=kind;render();}));
 if(when)chips.append(element('span',when,'when'));
 if(topic&&!themes.includes(topic))chips.append(chip(tr(topic),tr('Искать по теме'),()=>{$('q').value=topic;render();}));
 for(const key of themes)chips.append(chip(tr(key),tr('Искать по теме'),()=>{$('subject').value=key;render();}));
 const button=i=>chip(tagNames[i]||i,tr('Все источники об этом')+': '+i,()=>{$('focus').value=i;render();});
 for(const i of ids)chips.append(button(i));
 box.append(chips);
 for(const [keys,caption] of [[suggested,'По названию'],[related,'Для сравнения']]){
  if(!keys.length)continue;
  const links=element('div',tr(caption)+' · ','chips');
  for(const key of keys)links.append(button(key));
  box.append(links);
 }
 if(why)box.append(element('p',(hand?tr('Зачем')+': ':'')+why));
 if(look)box.append(element('p',tr('Что искать')+': '+look,'look'));
 return box;
}
function card([kind,name,path,desc,,url,thumb,y,z,id,,png],t){
 const a=element('article');
 const href=/^https?:\/\//i.test(url)?url:'',dest=path?local(path):href;
 if(thumb){
  const prev=makeLink(dest||local(thumb),'');prev.className='preview';prev.title=name;
  const img=element('img');img.alt=name;img.loading='lazy';img.src=local(thumb);prev.append(img);a.append(prev);
 }
 const body=element('div','','body'),k=element('div',tr(kind),'kind');
 k.append(element('span',y&&z&&y!==z?y+' – '+z:y||''));
 const title=element('h2');title.append(dest?makeLink(dest,name):name);
 body.append(k,title);
 const paper=path?.match(/\/old\/conimbricense\/(18[5-9]\d)\/(p\d{4})\.jpg$/);
 if(paper)body.append(makeLink('news.html?page='+(paper[1]+'-'+paper[2]).replace('1879-p0004','1877-p0170')+'-0',tr('Открыть текст и скан')));
 if(desc)body.append(element('p',desc));
 if(t&&kind!=='Объект')body.append(tagBlock(t,path?.includes('#page=')));
 if(kind==='Объект')body.append(chip(tr('Все источники об этом'),id,()=>{$('focus').value=id;$('type').value='';$('q').value='';render();}));
 if(id)body.append(element('code',id));
 const unit=units.get(path)||units.get(id);
 if(unit)window.showPictures(body,unit,id,local);
 a.append(body);
 if(kind==='PDF')a.append(search.details(path,selected,(p,label)=>makeLink(local(p),label)));
 references(a,'Где упоминается',incoming.get(png||path));
 references(a,'Ссылки на файлы',outgoing.get(path));
 const nav=element('div','','links');
 if(kind==='Топоним'){
  for(const [,v,refs] of desc.matchAll(/(?:Loureiro |; )(II?) (\d+(?:, \d+)*)/g)){
   for(const p of refs.split(', '))nav.append(makeLink('loureiro-'+v.toLowerCase()+'.html?p='+p,tr('Лоурейру')+' · '+v+' · '+p));
  }
 }
 if(kind==='Се-Велья'){
  const stamp=path.match(/_(\d{6})\.jpg$/)?.[1];
  if(stamp)nav.append(makeLink('../architecture/sevelha/tomo-i.html?foto='+stamp,tr('Читать в томе')+' I'));
 }
 if(kind==='Лоурейру'){
  const shot=path.match(/\/toponimia\/t([12])\/.*-(\d{6})\.jpg$/);
  const index=desc.match(/ · (II?), с\. ([\d, ]+) · указатель названий/);
  const illustration=desc.match(/ · (II?) · ([\dXVI]+).* · запись в списке иллюстраций/);
  const article=desc.match(/ · (II?) · (\d+).* · фото текста/);
  const reader=v=>'loureiro-'+v.toLowerCase()+'.html?';
  if(shot){
   const v='I'.repeat(Number(shot[1]));
   nav.append(makeLink(reader(v)+'foto='+shot[2],tr('Читать в томе')+' '+v));
  }
  if(article)nav.append(makeLink(reader(article[1])+'p='+article[2],tr('Читать в томе')+' '+article[1]));
  if(index)for(const p of index[2].split(/, */))nav.append(makeLink(reader(index[1])+'p='+p,tr('Читать с.')+' '+p));
  if(illustration){
   const v=illustration[1],p=desc.match(/вклейка у с\. (\d+)/)?.[1]||illustration[2];
   nav.append(makeLink(reader(v)+'p='+p,tr('Иллюстрация в томе')+' '+v));
  }
 }
 if(path&&/\.(?:pdf|jpe?g|png|tiff?|webp|gif)(?:#page=\d+)?$/i.test(path)||kind==='Текст'&&path.includes('/library/')||kind==='По ссылке')
  nav.append(makeLink('usage.html?source='+encodeURIComponent(path?.split('#')[0]||id),tr('Что взяли')));
 if(photos.has(path))nav.append(makeLink('../architecture/photos/index.html#'+id,tr('Сравнить виды')));
 if(path)nav.append(makeLink(local(path),path.includes('#page=')?'PDF · '+path.split('#page=')[1]:kind==='Объект'?tr('Данные'):tr('Открыть файл')));
 if(png)nav.append(makeLink(local(png),'PNG · 600 dpi'));
 if(href)nav.append(makeLink(href,tr('Источник ↗')));
 if(kind==='Лист'&&thumb&&path.includes('#page='))nav.append(makeLink(local(thumb),tr('Превью')));
 if(nav.children.length)a.append(nav);
 return a;
}
function more(){
 for(const row of results.slice(shown,shown+36))$('grid').append(card(row[0],row[2]));
 shown=Math.min(shown+36,results.length);
 $('status').textContent=results.length?tr('Показано')+' '+shown+' '+tr('из')+' '+results.length.toLocaleString(locale.lang):tr('Совпадений нет. Попробуйте убрать дату или выбрать другую тему.');
 $('more').hidden=shown>=results.length;
}
function render(){
 const tokens=normalize($('q').value).split(' ').filter(Boolean).map(s=>(aliases[s]||s).split('|'));
 const what=$('what').value,cat=$('type').value,before=$('to').value,after=$('from').value;
 const words=topics[topic].split('|').map(w=>w==='selectedplate'?w:normalize(w));
 object=search.objectId($('focus').value.trim());
 selected=search.filter(tokens,object);
 const code=$('q').value.trim().toUpperCase();
 const exactPhoto=/^P\d{3}$/.test(code)&&window.coimbraPhotos?.records.some(p=>p.code===code);
 results=rows.filter(([a,s,t])=>{
  if(exactPhoto&&a[9]!==code&&!forRow(a)?.items.some(v=>v.id===code))return false;
  if(what&&t?.[0]!==what||!selected.test(a[2],t,a[9],a[0]==='Топоним'?['coimbra']:undefined))return false;
  if((cat&&cat!==a[0])||(a[10]&&!$('inside').checked))return false;
  if(before||after){
   if(!a[7]||!Number.isFinite(+a[7]))return false;
   if(before&&+a[7]>+before||after&&a[8]!=='…'&&+(a[8]||a[7])<+after)return false;
  }
  return words.some(w=>s.includes(w))&&tokens.every(group=>group.some(w=>s.includes(w)));
 });
 const seen=new Map();
 for(const row of results){
  const a=row[0];
  const key=window.fileKey(a[2]);
  const u=forRow(a)||units.get(key)||key;
  const group=u||row;
  if(!seen.has(group)||u?.main===a[9])seen.set(group,row);
 }
 results=[...seen.values()];
 for(const b of $('themes').children)b.setAttribute('aria-pressed',String(b.dataset.topic===topic));
 const url=new URL(location.href);
 for(const [key,value] of [...filters.map(id=>[id,$(id).value]),['object',object],['inside',$('inside').checked?'1':''],['theme',topic==='Все'?'':topic]]){
  if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
 }
 try{history.replaceState(history.state,'',url)}catch{}
 $('object').hidden=!object;$('object').textContent=tr('Объект')+': '+(tagNames[object]||object)+' ×';
 shown=0;$('grid').replaceChildren();more();
}
for(const t of Object.keys(topics)){
 const b=element('button',t);b.dataset.topic=t;
 b.addEventListener('click',()=>{topic=t;render();});$('themes').append(b);
}
for(const cat of new Set(rows.map(r=>r[0][0])))$('type').add(new Option(cat,cat));
const kinds=new Map();
for(const [,,t] of rows)if(t)kinds.set(t[0],(kinds.get(t[0])||0)+1);
for(const [k,n] of [...kinds].sort((a,b)=>b[1]-a[1]))$('what').add(new Option(k[0].toUpperCase()+k.slice(1)+' · '+n,k));
$('object').addEventListener('click',()=>{$('focus').value='';render();});
let timer;
$('more').addEventListener('click',more);
$('filters').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(render,125);});
const filters=['q','from','to','type','what','links',...search.controls];
$('clear').addEventListener('click',()=>{for(const x of [...filters,'focus'])$(x).value='';$('inside').checked=false;topic='Все';render();});
const asked=new URLSearchParams(location.search);
for(const id of filters)$(id).value=asked.get(id)||'';
$('focus').value=asked.get('object')||'';
if(Object.hasOwn(topics,asked.get('theme')))topic=asked.get('theme');
$('inside').checked=asked.get('inside')==='1';
mount(render);
