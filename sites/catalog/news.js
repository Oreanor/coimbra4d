'use strict';
{
 const {years,names,count}=window.paperArchive;
 const bindings=Object.keys(years).sort();
 const cache=new Map();
 function load(year,kind){
  const key=year+'/'+kind;
  if(cache.has(key)){
   const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;
  }
  const promise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   script.onload=()=>{
    const value=window.paperYear;delete window.paperYear;script.remove();
    if(kind==='data')resolve(new Map(value.map(s=>[s.id,s])));else resolve(value);
   };
   script.onerror=()=>{cache.delete(key);script.remove();reject(Error('Не удалось прочитать '+key))};
   script.src='news/years/'+key+'.js';document.head.append(script);
  });
  cache.set(key,promise);
  if(kind==='data'){
   const old=[...cache.keys()].filter(k=>k.endsWith('/data'));
   if(old.length>2)cache.delete(old[0]);
  }
  return promise;
 }
 const $=s=>document.querySelector(s), el=(tag,txt)=>{const a=document.createElement(tag);a.textContent=txt;return a};
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9а-я]+/g,' ').trim();
 const labels={coimbra:'Коимбра',conimbriga:'Конимбрига',centro:'Центральная Португалия',portugal:'Португалия',other:'Другие территории',unknown:'Не определено'};
 const caption=(k,t)=>t===0?labels[k]:t===1?names[k]||k:k;
 const pages=[], options=[new Map(),new Map(),new Map()];
 const inputs=['q','year','scope','topic','object','near'];
 $('#total').textContent=count.toLocaleString('ru');
 for(const year of bindings){
  $('#year').add(new Option(year,year));
  for(const [idx,[id,side,sides,flags,snippet,notes]] of years[year].entries()){
   const sets=[new Set(),new Set(),new Set()];
   if(!flags.some(([t])=>t===0))flags.push([0,'unknown']);
   for(const [t,k] of flags){
    const j=t===0?0:t===2?1:2,val=j===2?t+'|'+k:k;
    sets[j].add(val);options[j].set(val,caption(k,t));
   }
   const tags=norm([...flags.map(([t,k])=>k+' '+caption(k,t)),...notes.map(([,a,b])=>a+' '+b)].join(' '));
   pages.push({year,id,idx,side,sides,snippet,tags,sets,key:id+'-'+side});
  }
 }
 function detail(row,data){
  const scan=data.get(row.id),p=scan.pages[row.side],lines=p.lines.map(l=>norm(l[5]));
  const extra=[...p.hits.map(([i,t,k])=>[i,norm(k+' '+caption(k,t))]),...(p.notes||[]).map(([i,k,v])=>[i,norm(k+' '+v)])];
  return {...row,scan,p,lines,extra};
 }
 for(const [j,id] of ['scope','topic','object'].entries()){
  for(const [value,name] of [...options[j]].sort((a,b)=>a[1].localeCompare(b[1],'ru'))){
   $('#'+id).add(new Option(name+' ('+pages.filter(r=>r.sets[j].has(value)).length+')',value));
  }
 }
 const init=new URLSearchParams(location.search);
 for(const id of inputs)$('#'+id).value=init.get(id)||'';
 let results=[],selected=0,batch=0,words=[],checks=[],active=-1,zoomed=false;
 let revision=0,opening=0,current=null;
 const title=r=>r.year+' · лист '+Number(r.id.slice(6))+(r.sides===2?(r.side?' · справа':' · слева'):'');
 function nearby(r){
  const groups=[];
  for(const w of words){
   const ns=new Set();
   r.lines.forEach((s,i)=>{
    if(s.includes(w)||(r.p.lines[i][5].endsWith('-')&&(s+(r.lines[i+1]||'')).includes(w)))ns.add(i);
   });
   for(const [i,s] of r.extra)if(s.includes(w))ns.add(i);
   groups.push(ns);
  }
  checks.forEach((value,j)=>{
   if(!value||value==='unknown')return;
   const ns=new Set();
   for(const [i,t,k] of r.p.hits){
    if(j===0?t===0&&k===value:j===1?t===2&&k===value:t+'|'+k===value)ns.add(i);
   }
   groups.push(ns);
  });
  if(!groups.length)return null;
  const result=new Set();
  for(const start of new Set(groups.flatMap(g=>[...g]))){
   const [x,y]=r.p.lines[start],window=[];
   for(let i=start;i<Math.min(start+5,r.lines.length);i++){
    const [a,b]=r.p.lines[i];
    if(Math.abs(x-a)>r.scan.width*.08||Math.abs(y-b)>r.scan.height*.08)break;
    window.push(i);
   }
   if(groups.every(g=>window.some(i=>g.has(i))))for(const i of window)if(groups.some(g=>g.has(i)))result.add(i);
  }
  return result;
 }
 function matches(r){
  if(r.closeHits)return r.closeHits;
  const h=new Set();
  for(const [n,t,k,,end] of r.p.hits){
   if((t===0&&checks[0]===k)||(t===2&&checks[1]===k)||((t===1||t===3)&&checks[2]===t+'|'+k)){
    for(let i=n;i<=end;i++)h.add(i);
   }
  }
  for(const [i,s] of r.extra)if(words.some(w=>s.includes(w)))h.add(i);
  const found=[];
  r.lines.forEach((s,i)=>{
   if(words.some(w=>s.includes(w)))found.push(i);
   else if(words.length&&r.p.lines[i][5].endsWith('-')&&words.some(w=>(s+(r.lines[i+1]||'')).includes(w)))found.push(i,i+1);
  });
  return new Set([...found,...h].filter(i=>i<r.lines.length));
 }
 function more(){
  const target=$('#results');target.querySelector('.more')?.remove();
  for(let n=batch;n<Math.min(batch+45,results.length);n++){
   const r=results[n],b=el('button',title(r));
   b.dataset.n=n;b.setAttribute('aria-pressed',String(n===selected));
   b.append(el('small',r.snippet));
   b.append(el('small',[...r.sets[0]].map(x=>labels[x]).join(' · ')));
   b.onclick=()=>openPage(n);target.append(b);
  }
  batch+=45;
  if(batch<results.length){const b=el('button','Ещё страницы');b.className='more';b.onclick=more;target.append(b)}
 }
 function failure(e){$('#count').textContent=e.message}
 async function search(key,line){
  const rev=++revision;
  ++opening;current=null;
  words=norm($('#q').value).split(' ').filter(Boolean);
  checks=['scope','topic','object'].map(id=>$('#'+id).value);
  const close=!!$('#near').value,year=$('#year').value;
  const found=[];
  results=[];$('#results').replaceChildren();$('article').hidden=true;
  const filtered=pages.filter(r=>(!year||r.year===year)&&checks.every((x,j)=>!x||r.sets[j].has(x)));
  const byYear=new Map();
  for(const row of filtered){
   if(!byYear.has(row.year))byYear.set(row.year,[]);
   byYear.get(row.year).push(row);
  }
  try{
   for(const [y,rows] of byYear){
    $('#count').textContent='Проверяю подшивку за '+y+' год…';
    const texts=words.length?await load(y,'lookup'):null;
    if(rev!==revision)return;
    const candidates=rows.filter(r=>words.every(w=>r.tags.includes(w)||texts[r.idx].includes(w)));
    if(close&&candidates.length&&(words.length+checks.filter(Boolean).length>1)){
     const data=await load(y,'data');
     if(rev!==revision)return;
     for(const row of candidates){
      const closeHits=nearby(detail(row,data));
      if(!closeHits||closeHits.size)found.push({...row,closeHits});
     }
    }else found.push(...candidates);
   }
  }catch(e){if(rev===revision)failure(e);return}
  if(rev!==revision)return;
  results=found;
  $('#count').textContent='Страниц найдено '+results.length+' из '+pages.length+' · архивных листов '+new Set(results.map(r=>r.id)).size;
  selected=Math.max(0,results.findIndex(r=>r.key===key));
  batch=Math.floor(selected/45)*45;
  if(batch){
   const b=el('button','Показать с начала');
   b.onclick=()=>{$('#results').replaceChildren();batch=0;more();openPage(0)};
   $('#results').append(b);
  }
  if(results.length){more();await openPage(selected,line)}
 }
 function linkState(){
  if(!results.length)return;
  const u=new URLSearchParams();
  for(const id of inputs)if($('#'+id).value)u.set(id,$('#'+id).value);
  u.set('page',results[selected].key);if(active>=0)u.set('line',active+1);
  return location.href.split(/[?#]/)[0]+'?'+u;
 }
 function position(){
  if(!current)return;
  const {p,scan}=current,v=$('#view'),paper=$('#paper'),f=$('#focus');
  paper.style.width=(zoomed?Math.max(scan.width,2*v.clientWidth):v.clientWidth*scan.pages.length)+'px';
  const scale=paper.clientWidth/scan.width;
  if(active<0){f.hidden=true;v.scrollTo({left:paper.clientWidth*p.side/scan.pages.length,top:0});return}
  const [x,y,w,h]=p.lines[active];f.hidden=false;
  Object.assign(f.style,{left:x*scale+'px',top:y*scale+'px',width:w*scale+'px',height:h*scale+'px'});
  const top=(y+h/2)*scale-v.clientHeight*.38;
  v.scrollTo({left:zoomed?(x+w/2)*scale-v.clientWidth/2:paper.clientWidth*p.side/scan.pages.length,top});
 }
 function focusLine(i,scroll=true){
  const reader=$('#reader');reader.querySelector('.active')?.classList.remove('active');
  active=i;const b=reader.children[i];if(b){b.classList.add('active');if(scroll)reader.scrollTop+=b.getBoundingClientRect().top-reader.getBoundingClientRect().top-reader.clientHeight*.32}
  const bar=$('#local');bar.hidden=i<0;
  if(i>=0){
   const {p,scan}=current,[x,y]=p.lines[i],local=new Set(),near=new Set(),objects=new Set();
   for(const [n,t,k,,end] of p.hits){
    if(t===1&&n<=i&&i<=end&&!['river','people','feasts','streets'].includes(k))
     objects.add(labels[k==='conimbriga'?'conimbriga':k==='mosteiro-de-lorvao'?'centro':'coimbra']);
    if(t!==0)continue;
    if(n<=i&&i<=end)local.add(labels[k]);
    else if(p.lines[i][4]>=0&&Math.abs(n-i)<=2&&Math.abs(x-p.lines[n][0])<scan.width*.08&&Math.abs(y-p.lines[n][1])<scan.height*.08)near.add(labels[k]);
   }
   const place=local.size?'Территория в строке · '+[...local].join(', '):objects.size?'По предполагаемому объекту · '+[...objects].join(', '):near.size?'Территория в соседних строках · '+[...near].join(', '):'Территория фрагмента не определена';
   bar.textContent='Строка '+(i+1)+' · '+place+(p.lines[i][4]<0?' · ручная выписка':'');
  }
  position();
 }
 async function openPage(index,line){
  const row=results[index],ticket=++opening;
  if(!row)return;
  let data;
  try{data=await load(row.year,'data')}catch(e){if(ticket===opening)failure(e);return}
  if(ticket!==opening)return;
  current=detail(row,data);
  $('article').hidden=false;
  if(index<batch-45&&!$('#results').querySelector('[data-n="'+index+'"]')){
   $('#results').replaceChildren();batch=Math.floor(index/45)*45;
  }
  selected=index;active=-1;
  while(batch<=index)more();
  for(const b of $('#results').querySelectorAll('[data-n]'))b.setAttribute('aria-pressed',String(+b.dataset.n===index));
  const card=$('#results').querySelector('[aria-pressed=true]'),list=$('#results');
  if(card&&(card.offsetTop-list.offsetTop<list.scrollTop||card.offsetTop-list.offsetTop+card.offsetHeight>list.scrollTop+list.clientHeight))list.scrollTop=card.offsetTop-list.offsetTop;
  const r=current,{p,scan}=r,reader=$('#reader');
  $('#title').textContent=title(r);$('#number').textContent=(index+1)+' / '+results.length;
  $('#prev').disabled=!index;$('#next').disabled=index===results.length-1;
  $('#open').href='../'+scan.path;$('#orig').href=scan.url;$('#orig').textContent=scan.url.includes('Imagem.aspx')?'Архив · скан':'Архив · подшивка';$('#evidence').href='news/years/'+row.year+'/evidence.tsv';$('#txt').href='news/text/'+scan.id+'.txt';
  $('#info').textContent=p.manualMap?'Карта · подписи сверены вручную':'Строк '+p.lines.length+' · оценка OCR '+p.confidence+'/100';
  const img=$('#img');img.onload=position;img.width=scan.width;img.height=scan.height;img.style.height='auto';img.src=$('#open').href;
  const highlights=matches(r), buttons=$('#tags');buttons.replaceChildren();reader.replaceChildren();
  const notes=$('#notes');notes.replaceChildren();
  for(const [i,name,body] of p.notes||[]){
   const b=el('button','Проверено · '+name);b.onclick=()=>focusLine(i);
   notes.append(b,el('p',body));
  }
  const map=new Map();
  for(const [i,t,k] of p.hits){const key=t+'|'+k;if(!map.has(key))map.set(key,[]);map.get(key).push(i)}
  for(const [key,ns] of [...map].sort(([a],[b])=>a.localeCompare(b))){
   const [t,k]=key.split('|');const b=el('button',caption(k,+t)+(ns.length>1?' · '+ns.length:''));
   b.dataset.type=t;b.title='Показать строку с совпадением';let j=0;
   b.onclick=()=>focusLine(ns[j++%ns.length]);buttons.append(b);
  }
  const heads=new Set(p.heads),blocks=new Set(p.blocks);
  p.lines.forEach((l,i)=>{
   const b=el('button',l[5]);b.title='Строка '+(i+1)+(l[4]<0?' · ручная выписка':' · OCR '+l[4]);
   if(heads.has(i))b.classList.add('heading');if(blocks.has(i))b.classList.add('para');
   if(highlights.has(i))b.classList.add('hit');if(l[4]>=0&&l[4]<35)b.classList.add('dim');
   b.onclick=()=>focusLine(i,false);reader.append(b);
  });
  reader.scrollTop=0;focusLine(line>=0&&line<p.lines.length?line:highlights.values().next().value??-1);
 }
 $('#prev').onclick=()=>openPage(selected-1);$('#next').onclick=()=>openPage(selected+1);
 $('#zoom').onclick=$('#img').onclick=()=>{zoomed=!zoomed;$('#zoom').textContent=zoomed?'По ширине':'Увеличить';position()};
 $('#copy').onclick=async()=>{const u=linkState();try{await navigator.clipboard.writeText(u);$('#copy').textContent='Скопировано';setTimeout(()=>$('#copy').textContent='Ссылка на страницу',1800)}catch{prompt('Адрес страницы',u)}};
 $('#clear').onclick=()=>{for(const id of inputs)$('#'+id).value='';search()};
 let timer;
 for(const id of inputs)$('#'+id).oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>search(),id==='q'?220:0)};
 window.addEventListener('resize',()=>{if(results.length)position()});
 const requested=init.get('page')?.replace('1879-p0004','1877-p0170');
 const target=pages.some(r=>r.key===requested)?requested:requested?.replace(/-0$/,'-1');
 const initial=search(target,Number(init.get('line'))-1);
}
