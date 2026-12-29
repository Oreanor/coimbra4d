/* Shared, offline subject filters for the atlas and source log. */
window.discovery=(()=>{
 const [names,tags,meta]=window.atlasTags;
 const {t}=window.archiveUI;
 const $=id=>document.getElementById(id);
 const norm=value=>String(value).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^а-яa-z0-9]+/g,' ').trim();
 const groups=new Map();
 for(const group of meta.groups){
  const ids=group.split(' ');
  for(const id of ids)groups.set(id,ids);
 }
 const family=id=>groups.get(id)||[id];
 const objectText=id=>family(id).flatMap(k=>[k,names[k],...(meta.objects[k]||[])]).filter(Boolean).join(' ');
 const original=p=>meta.copies[p]||p;
 const chapters=new Map();
 for(const [path,list] of Object.entries(meta.contents)){
  chapters.set(path,list.map(([title,page,index,folio,scopes,themes])=>({
   title,page,index,folio,scopes,themes,text:norm([title,...themes,...scopes.map(s=>meta.scopes[s])].join(' '))
  })));
 }
 const headings=p=>chapters.get(original(p))||[];
 const label=codes=>codes.map(k=>t(meta.scopes[k])).join(' · ');
 const controls=['scope','subject','toc','chapter'];
 const themes=new Set(Object.values(tags).flatMap(tag=>tag[9]));
 for(const list of chapters.values())for(const h of list)for(const topic of h.themes)themes.add(topic);
 for(const key of ['scope','chapter']){
  for(const [id,name] of Object.entries(meta.scopes)){
   if(key==='chapter'&&['mixed','unknown','other'].includes(id))continue;
   $(key).add(new Option(name,id));
  }
 }
 for(const topic of [...themes].sort((a,b)=>a.localeCompare(b,'ru'))) $('subject').add(new Option(topic,topic));
 const options=new Map(),index=[];
 if($('objects')){
  for(const id of Object.keys(names).sort()){
   const value=(meta.objects[id]?.[0]||names[id])+' · '+id;
   const opt=document.createElement('option');
   opt.value=value;opt.label=names[id]||id;
   $('objects').append(opt);
   options.set(value,id);
   index.push([id,norm(objectText(id))]);
  }
 }
 function filter(words, object=''){
  const scope=$('scope').value,subject=$('subject').value,chapter=$('chapter').value,toc=$('toc').value;
  let ids=object?family(options.get(object)||object):[];
  if(object&&!names[object]&&!options.has(object)){
   const parts=norm(object).split(' ').filter(Boolean);
   ids=[...new Set(index.filter(([,text])=>parts.every(word=>text.includes(word))).flatMap(([id])=>family(id)))];
   if(!ids.length)ids=[object];
  }
  const byPage=$('links')?.value==='mentions', withRelated=$('links')?.value!=='direct';
  function matchesHeading(h){
   return (!chapter||h.scopes.includes(chapter))&&(!subject||h.themes.includes(subject))&&
          (toc!=='title'||words.every(group=>group.some(w=>h.text.includes(w))));
  }
  function test(p,tag,self,extraScopes){
   if(scope&&!(tag?.[7]||extraScopes||['unknown']).includes(scope))return false;
   if(ids.length){
    const hits=meta.pages[original(p)];
    if(!ids.some(id=>self===id||tag?.[1].includes(id)||tag?.[11].includes(id)||
         (withRelated&&tag?.[10].includes(id))||(byPage&&hits?.[id])))return false;
   }
   if(chapter||toc==='title'||toc==='yes'){
    if(!headings(p).some(matchesHeading))return false;
   }else if(subject&&!tag?.[9].includes(subject)&&!headings(p).some(matchesHeading))return false;
   return true;
  }
  return {test,ids,subject,chapter,toc,matchesHeading,words};
 }
 function text(p,tag){
  const parts=[];
  if(tag){
   parts.push(tag[0],tag[2],tag[3],tag[4],...tag[9]);
   for(const id of [...tag[1],...tag[10],...tag[11]])parts.push(objectText(id));
  }
  for(const h of headings(p))parts.push(h.text);
  return parts.join(' ');
 }
 function details(p,selected,makeLink){
  const container=document.createDocumentFragment(),all=headings(p);
  const el=(name,value)=>{const e=document.createElement(name);e.textContent=value;return e};
  function block(title){
   const box=el('details','');box.className='references';
   box.append(el('summary',title));container.append(box);
   const ul=el('ul','');box.append(ul);return ul;
  }
  if(all.length){
   const filterByTitle=selected.chapter||selected.toc==='title';
   let list=filterByTitle?all.filter(selected.matchesHeading):all;
   if(!filterByTitle&&(selected.words.length||selected.subject)){
    const score=h=>selected.words.filter(group=>group.some(w=>h.text.includes(w))).length+
      (h.themes.includes(selected.subject)?2:0);
    list=[...all].sort((a,b)=>score(b)-score(a));
   }
   const ul=block(t('Оглавление')+' · '+list.length+(list.length<all.length?' / '+all.length:''));
   for(const h of list){
    const li=el('li','');
    if(h.scopes.length)li.append(el('strong',label(h.scopes)+' · '));
    li.append(h.title+' ');
    if(h.folio)li.append('('+t('печ. с.')+' '+h.folio+') ');
    if(h.page)li.append(makeLink(p+'#page='+h.page,(h.index?'≈ ':'')+'PDF '+h.page));
    if(h.index)li.append(' ',makeLink(p+'#page='+h.index,t('Указатель')+' · PDF '+h.index));
    ul.append(li);
   }
  }
  const found=meta.pages[original(p)];
  if(found){
   const pages=[...new Set(selected.ids.flatMap(id=>found[id]?.split(',')||[]))].sort((a,b)=>a-b);
   if(pages.length&&$('links')?.value==='mentions'){
    const ul=block(t('Совпадение имени в тексте')+' · '+pages.length);
    const li=el('li',t('Проверьте тождество объекта.')+' ');
    for(const n of pages)li.append(makeLink(p+'#page='+n,'PDF '+n),' ');
    ul.append(li);
   }
  }
  return container;
 }
 return {controls,filter,details,text,label,headings,objectText,objectId:value=>options.get(value)||value};
})();
