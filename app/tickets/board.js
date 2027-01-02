'use strict';
const $ = id=>document.getElementById(id);
const norm = v=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim();
const esc = v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const {tickets,libraryVersion}=JSON.parse($('data').textContent);
const editable=document.body.hasAttribute('data-edit-tickets') &&
  ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const tree=$('tree'), lanes=$('lanes'), detail=$('detail'), drawer=$('drawer');
const form=$('ticketForm'), dialog=$('ticketDialog');
const priorities={high:'Высокий',medium:'Средний',low:'Низкий'};
const priority=t=>Object.hasOwn(priorities,t.priority)?t.priority:'medium';
const rank={high:0,medium:1,low:2};
const names=['Не взятые','В работе','Готовые','Отменённые','Ждёт ревью','На доработке'];
const order=[0,1,4,5,2,3];
const phases={materials:'Подготовка материалов',model:'Моделирование',check:'Первая проверка',control:'Вторая проверка',tools:'Инструменты проекта'};
const phase=t=>t.phase||(t.houses?'check':'materials');
const control='Заново проверить каталог, включая поступления после первого прохода. Сверить итоговые виды с источниками. Проверить, всё ли учтено по каждому ID, включая двор, кровлю, пристройки и стыки. Записать пропуски и вывод в досье.';
const standard='Сверить фасады и дворы, крыши и пристройки. Проверить стыки с соседями, записать итог по каждому ID в досье.';
const streets=tickets.filter(t=>t.houses);
const second=streets.every(t=>t.first);
const count=list=>list.reduce((sum,t)=>sum+(t.houses?.length||0),0);
const canEdit=t=>editable&&(!t.first||second);
const byPriority=(a,b)=>rank[priority(a)]-rank[priority(b)]||Number(!!b.first)-Number(!!a.first);
function indexTickets(list) {
  const byId=new Map(), children=new Map();
  for(const t of list){
    byId.set(t.id,t);
    if(!t.parent)continue;
    if(!children.has(t.parent))children.set(t.parent,[]);
    children.get(t.parent).push(t);
  }
  return {byId,children};
}
let fullIndex=indexTickets(tickets), rowIndex=fullIndex;
const parentOf=t=>fullIndex.byId.get(t.parent);
const childrenOf=(t,list=tickets)=>(list===tickets?fullIndex:rowIndex).children.get(t.id)||[];
const family=(t,list=tickets)=>[t,...childrenOf(t,list).flatMap(c=>family(c,list))];
// Progress takes only the tickets where the work is done, not the ones that organise it. A board lane counts all its cards.
const leaves=list=>list.filter(t=>!fullIndex.children.has(t.id));
const progress=list=>{
  const own=leaves(list), dropped=own.filter(t=>t.state===3).length;
  return {done:own.filter(t=>t.state===2).length,total:own.length-dropped,dropped};
};
const ready=p=>'Готово '+p.done+' из '+p.total+(p.dropped?' · отменено '+p.dropped:'');
const fields=['ticketQuery','ticketPriority','ticketType','ticketState'].map($);
let rows=[], selected=null;
let renderedTree, renderedBoard;
const searchText = new WeakMap();
function searchable(t) {
  if (!searchText.has(t)) {
    searchText.set(t, norm(['#'+t.id,t.title,t.owner,t.previousOwner,t.note,t.first?.owner,t.first?.note,t.first&&second?'Контроль':'',
      ...(t.comments||[]).map(c=>c.author+' '+c.text),...(t.houses||[]).map(id=>'№'+id)].join(' ')));
  }
  return searchText.get(t);
}

const paths={
  // OpenAI mark from Simple Icons 13.21.0
  codex:'M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z',
  claude:'M11 2l1 10 2 10M6 4l6 8 7 7M2.5 8l9.5 4 10 2M2 14l10-2 9-4M5 20l7-8 5-9M9 22l3-10 10-1',
  folder:'M2 7V5a1 1 0 0 1 1-1h6l3 3h9a1 1 0 0 1 1 1v11H2Zm0 3h20',
  feature:'M5 3h14v18l-7-5-7 5Z',
  fix:'M8 8h8l2 3v5l-3 4H9l-3-4v-5Zm1 0V5h6v3m-6-3L7 3m8 2 2-2m-5 10v7m-6-7H2m16 0h4M7 9 3 7m14 2 4-2M7 17l-4 3m14-3 4 3',
  high:'m5 12 7-6 7 6M5 18l7-6 7 6',medium:'M5 9h14M5 15h14',low:'m5 6 7 6 7-6M5 12l7 6 7-6',
  comment:'M4 4h16v13H9l-5 4Z', edit:'m4 16 13-13 4 4-13 13H4Zm10-10 4 4',
  close:'m5 5 14 14M5 19 19 5',back:'M21 12H3m7-7-7 7 7 7'
};
const icon=(key,label='')=>'<svg class="'+key+'" viewBox="0 0 24 24" '+(label?'role="img" aria-label="'+label+'"><title>'+label+'</title>':'aria-hidden="true">')+'<path d="'+paths[key]+'"/></svg>';
const typeName=t=>t.type==='fix'?'Багфикс':'Фича';
const typeIcon=t=>icon(t.type,typeName(t));
const priorityIcon=t=>icon(priority(t),priorities[priority(t)]+' приоритет');
const dot=state=>'<span class="dot s'+state+'" title="'+names[state]+'" aria-label="'+names[state]+'"></span>';
const initials=author=>esc(author.trim().slice(0,1).toUpperCase());
const avatar=author=>'<span class="avatar" aria-hidden="true">'+initials(author)+'</span>';
function chatParts(owner){
  const prefix=/^(Codex|Claude)\b[\s·:–—-]*/i.exec(owner);
  const badge=prefix?icon(prefix[1].toLowerCase(),prefix[1]):avatar(owner);
  const name=prefix?owner.slice(prefix[0].length):owner;
  return {badge,name:esc(name)};
}
function chatLabel(owner,style='chat'){
  if(!owner)return '';
  const {badge,name}=chatParts(owner);
  return '<span class="'+style+'" title="'+esc(owner)+'">'+badge+(name?'<span>'+name+'</span>':'')+'</span>';
}
const dateFormat=new Intl.DateTimeFormat('ru',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});

function withDocs(text){
  const file=/(^|[\s(«])((?:(?:methodology|sites|lib|cities|app|scripts|tests|library)\/[\p{L}\d_./-]+|AGENTS|README|CLAUDE|CLAUDE-HANDOFF|CODE_REVIEW|DOCS-CLEANUP)\.md)(#[\p{L}\d_-]+)?(?=$|[\s),.;»])/gu;
  return esc(text).replace(file,(_,prefix,path,anchor='')=>
    prefix+'<a href="/tickets/docs?page='+encodeURIComponent(path)+anchor+'">'+path+anchor+'</a>');
}

function comments(t){
  return (t.comments||[]).slice().reverse().map(c=>{
    const {badge,name}=chatParts(c.author);
    return '<div class="entry"><span title="'+esc(c.author)+'">'+badge+'</span><div><div class="byline">'+
    (name?'<b title="'+esc(c.author)+'">'+name+'</b>':'')+'<time>'+dateFormat.format(new Date(c.date))+'</time>'+
    (/^codex:\/\/threads\/[a-f0-9-]+$/.test(c.source)?'<a href="'+esc(c.source)+'">Исходный чат ↗</a>':'')+
    '</div><p>'+withDocs(c.text)+'</p></div></div>';
  }).join('');
}

const related=(t,board)=>'<a class="related" data-id="'+t.id+'" href="#'+(board?'board':'ticket')+'-'+t.id+'">'+typeIcon(t)+'<span class="number">#'+t.id+'</span><span class="subject">'+esc(t.title)+'</span>'+dot(t.state)+'</a>';
const descend=(t,board)=>childrenOf(t).map(c=>related(c,board)+(childrenOf(c).length?'<div class="nested">'+descend(c,board)+'</div>':'')).join('');
function ancestors(t){
  const chain=[];
  for(let up=parentOf(t);up;up=parentOf(up))chain.unshift(up);
  return chain;
}

function showDetail(t,plan,board){
  detail.scrollTop=0;
  if(!t){
    detail.innerHTML='<p class="empty">Тикетов по этим условиям нет.</p>';
    return;
  }
  const action=canEdit(t)&&!plan;
  const chain=ancestors(t), children=childrenOf(t);
  const owner=t.owner||t.previousOwner;
  const note=t.note||(t.first?control:t.houses?standard:'');
  const status=plan?'В плане':names[t.state];
  detail.innerHTML=
    '<div class="crumbs">'+(board?'':'<button id="back">'+icon('back')+'К дереву</button>')+
    icon('folder')+phases[plan?'control':phase(t)]+(t.houses?' · 2026':'')+' <span>/</span> <b>#'+t.id+'</b>'+
    (board?'<button id="close" aria-label="Закрыть">'+icon('close')+'</button>':'')+'</div>'+
    '<h2>'+esc(t.title)+'</h2>'+
    '<div class="actions"><span class="status s'+(plan?0:t.state)+'">'+status+'</span>'+
    (action?'<button id="edit">'+icon('edit')+([0,5].includes(t.state)?'Взять':'Изменить')+'</button>':'')+
    (action?'<button id="subtask">+ Добавить подзадачу</button>':'')+'</div>'+
    '<dl><div><dt>Тип</dt><dd>'+typeIcon(t)+typeName(t)+'</dd></div>'+
    '<div><dt>Приоритет</dt><dd>'+priorityIcon(t)+priorities[priority(t)]+'</dd></div>'+
    '<div><dt>'+(t.owner||!owner?'Ответственный чат':'Ранее выполнял')+'</dt><dd>'+(owner?chatLabel(owner):'Не назначен')+'</dd></div></dl>'+
    (plan?'<p class="notice">Вторая проверка откроется после полного обхода карты. Ниже показан текущий тикет.</p>':'')+
    (t.first&&t.first.library!==libraryVersion?'<p class="notice">Сверить обновления библиотеки</p>':'')+
    '<h3>'+(plan?'План проверки':'Следующий шаг или итог')+'</h3><p>'+withDocs(plan?control:note||'Пока не указан')+'</p>'+
    (plan&&note?'<h3>Текущий этап · '+names[t.state]+'</h3><p>'+withDocs(note)+'</p>':'')+
    (chain.length?'<h3>Входит в</h3>'+chain.map(p=>related(p,board)).join(''):'')+
    (children.length?'<h3>Подзадачи <small>'+ready(progress(family(t)))+'</small></h3>'+descend(t,board):'')+
    (t.houses?'<h3>Дома <small>'+t.houses.length+'</small></h3><div class="houses">'+t.houses.map(id=>'<span>№'+esc(id)+'</span>').join('')+'</div>':'')+
    (t.first?'<h3>Первый проход</h3><div class="byline">'+chatLabel(t.first.owner)+'<time>'+dateFormat.format(new Date(t.first.date))+'</time></div><p>'+withDocs(t.first.note)+'</p>':'')+
    '<div class="discussion"><h3>Комментарии <small>'+(t.comments?.length||0)+'</small></h3>'+
    (action?'<button id="comment">'+icon('comment')+'Комментировать</button>':'')+'</div>'+
    (comments(t)||'<p class="muted">Комментариев пока нет</p>');
  if(board)$('close').onclick=()=>drawer.close();
  else $('back').onclick=()=>location.hash='tree';
  detail.querySelectorAll('.related').forEach(a=>a.onclick=()=>{
    if(!rows.some(r=>r.id===Number(a.dataset.id)))reset();
  });
  if(action){
    $('subtask').onclick=()=>edit(null,false,t);
    $('edit').onclick=()=>edit(t);
    $('comment').onclick=()=>edit(t,true);
  }
}

let openBranches=new Set();
// The board holds every house of the town: a closed branch waits in a template and joins the page only when it is opened.
const folded=(html,open)=>open?html:'<template>'+html+'</template>';
function unfold(branch){
  const rest=branch.querySelector(':scope > template');
  if(rest)rest.replaceWith(rest.content);
}
function linkTo(href){
  for(;;){
    const link=tree.querySelector('a[href="'+href+'"]');
    const holds=link?null:[...tree.querySelectorAll('template')].find(t=>t.innerHTML.includes('href="'+href+'"'));
    if(!holds)return link;
    unfold(holds.parentElement);
  }
}
tree.addEventListener('toggle',e=>{if(e.target.open)unfold(e.target)},true);
function drawTree(expand){
  if(!tree.hasAttribute('data-filtered')){
    openBranches=new Set([...tree.querySelectorAll('details[open]')].map(d=>d.dataset.key));
  }
  tree.toggleAttribute('data-filtered',expand);
  const branch=(key,title,list,body,plan=false)=>{
    const info=(plan?'В плане · '+leaves(list).length:ready(progress(list)))+(count(list)?' · домов '+count(list):'');
    const open=expand||openBranches.has(key);
    return '<details data-key="'+key+'" '+(open?'open':'')+'><summary title="'+info+'">'+
      icon('folder')+title+'<small>'+leaves(list).length+'</small></summary>'+folded(body,open)+'</details>';
  };
  tree.innerHTML=Object.entries(phases).map(([key,title])=>{
    const plan=key==='control'&&!second;
    // A subtask stands under its parent, whatever its own stage.
    const items=rows.filter(t=>plan?t.houses:phase(t)===key&&!rowIndex.byId.has(t.parent));
    if(!items.length)return '';
    const groups=new Map();
    for(const t of items){
      const group=!t.houses?'Общие задачи':t.houses.length<=5?'До 5 домов':t.houses.length<=15?'6–15 домов':'16 и более домов';
      if(!groups.has(group))groups.set(group,[]);
      groups.get(group).push(t);
    }
    const body=[...groups].map(([group,list])=>{
      const link=t=>'<a href="#'+(plan?'plan':'ticket')+'-'+t.id+'" title="#'+t.id+' · '+esc(t.title)+'">'+
        typeIcon(t)+'<span class="number">#'+t.id+'</span><span class="subject">'+esc(t.title)+'</span>'+
        priorityIcon(t)+(plan?'':dot(t.state))+'</a>';
      const node=t=>{
        const children=plan?[]:childrenOf(t,rows);
        if(!children.length)return link(t);
        const name='ticket-'+t.id, sum=progress(family(t)), open=expand||openBranches.has(name);
        return '<details class="family" data-key="'+name+'" '+(open?'open':'')+'><summary>'+link(t)+
          '<small title="'+ready(sum)+'">'+sum.done+'/'+sum.total+'</small></summary>'+
          folded('<div class="children">'+children.map(node).join('')+'</div>',open)+'</details>';
      };
      const links=list.map(node).join('');
      const all=plan?list:list.flatMap(t=>family(t,rows));
      return groups.size===1&&!count(list)?links:branch(key+'-'+group,group,all,links,plan);
    }).join('');
    return branch(key,title+(plan?' · план':''),plan?items:items.flatMap(t=>family(t,rows)),body,plan);
  }).join('')||'<p class="empty">Ничего не найдено</p>';
}

// A lane lays out a hundred cards, the next hundred comes when it is scrolled down to them.
const portion=100;
let columns=[];
const cards=list=>list.map(t=>'<a href="#board-'+t.id+'" class="card" title="'+esc(t.title)+'">'+
  '<b>'+esc(t.title)+'</b><div>'+typeIcon(t)+'<span>#'+t.id+'</span>'+priorityIcon(t)+
  '<span class="phase">'+phases[phase(t)]+'</span>'+
  (t.comments?.length?'<span class="total">'+icon('comment')+t.comments.length+'</span>':'')+
  chatLabel(t.owner,'assignee')+
  '</div></a>').join('');
function drawBoard(){
  const before=Array.from(lanes.children,lane=>lane.lastElementChild)
    .map(box=>({top:box.scrollTop,shown:box.children.length}));
  // Cancelled tickets stay off the board until the status filter asks for them.
  columns=order.filter(i=>i!==3||$('ticketState').value==='3').map(i=>({state:i,list:rows.filter(t=>t.state===i)}));
  lanes.innerHTML=columns.map(({state,list},i)=>
    '<div class="lane"><h3>'+dot(state)+names[state]+'<small>'+list.length+'</small></h3><div class="ticketList">'+
      (cards(list.slice(0,Math.max(portion,before[i]?.shown||0)))||'<p class="empty">Нет задач</p>')+'</div></div>').join('');
  before.forEach(({top},i)=>{if(lanes.children[i])lanes.children[i].lastElementChild.scrollTop=top});
}
// The scroll of a lane does not bubble, so the board listens on the way down.
lanes.addEventListener('scroll',e=>{
  const box=e.target, list=columns[Array.from(lanes.children).indexOf(box.parentElement)]?.list;
  if(!list||box.scrollHeight-box.scrollTop-box.clientHeight>600)return;
  const shown=box.children.length;
  if(shown<list.length)box.insertAdjacentHTML('beforeend',cards(list.slice(shown,shown+portion)));
},true);

function view(){
  const hash=location.hash;
  const figures=hash==='#stats';
  // The planner opens on the board, the tree only by its own links.
  const board=!figures&&!/^#(tree$|ticket-|plan-)/.test(hash);
  $('stats').hidden=!figures;
  $('statsView').setAttribute('aria-pressed',String(figures));
  if(!figures)stats.hide();
  if(board && renderedBoard!==rows) {
    drawBoard();
    renderedBoard=rows;
  } else if(!board && !figures && renderedTree!==rows) {
    drawTree(!$('reset').hidden);
    renderedTree=rows;
  }
  const requested=Number(hash.split('-')[1]);
  const match=rowIndex.byId.get(requested);
  const plan=hash.startsWith('#plan-')&&match?.houses&&!second;
  selected=match||(rows.includes(selected)?selected:null)||rows.find(t=>t.state===1)||rows[0];
  $('split').hidden=board||figures;
  lanes.hidden=!board;
  $('listView').setAttribute('aria-pressed',String(board));
  $('treeView').setAttribute('aria-pressed',String(!board&&!figures));
  if(board&&match){
    drawer.append(detail);
    showDetail(match,false,true);
    if(!drawer.open)drawer.showModal();
    return;
  }
  drawer.close();
  if(figures)stats.show();
  if(board||figures)return;
  $('split').append(detail);
  $('split').classList.toggle('reading',!!match);
  tree.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const link=linkTo('#'+(plan?'plan':'ticket')+'-'+selected?.id);
  if(link){
    for(let d=link.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
    link.setAttribute('aria-current','true');
    link.scrollIntoView({block:'nearest'});
  }
  showDetail(selected,plan,false);
}
function paint(){
  const [query,level,type,state]=fields.map(field=>norm(field.value));
  $('reset').hidden=!(query||level||type||state);
  const done=count(streets.filter(t=>t.state===2));
  $('roundProgress').textContent=(second?'Контрольный обход':'Первый обход')+' · '+done+' из '+count(streets);
  $('progress').max=count(streets)||1;
  $('progress').value=done;
  $('roundHint').textContent=second?'Проверить библиотеку заново по каждому дому.':'Контроль откроется после полного обхода карты.';
  rows=tickets.filter(t=>(!level||priority(t)===level)&&(!type||t.type===type)&&(!state||String(t.state)===state)&&
    (!query||(/^#\d+$/.test(query)?query==='#'+t.id:searchable(t).includes(query)))).sort(byPriority);
  rowIndex=indexTickets(rows);
  $('resultCount').textContent=leaves(rows).length;
  view();
}
function reset(){
  fields.forEach(field=>field.value='');
  paint();
}
const narrow=matchMedia('(max-width:760px)');
function searchHint(){
  $('ticketQuery').placeholder=narrow.matches?'Поиск':$('ticketQuery').getAttribute('aria-label');
}
searchHint();
narrow.addEventListener('change',searchHint);
fields.forEach(field=>field.oninput=paint);
$('reset').onclick=reset;
$('treeView').onclick=()=>location.hash='tree';
$('listView').onclick=()=>location.hash='board';
$('statsView').onclick=()=>location.hash='stats';
$('collapse').onclick=()=>tree.querySelectorAll('details').forEach(d=>d.open=false);
drawer.onclose=()=>{if(location.hash.startsWith('#board-'))location.hash='board'};
drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
addEventListener('hashchange',view);
/*stats*/
paint();

let current=null;
const stateOption=value=>form.querySelector('[name=state] option[value="'+value+'"]');
function edit(row,comment=false,parent=row&&parentOf(row)){
  current=row;
  $('ticketHeading').textContent=row?'Тикет #'+row.id:parent?'Подзадача для #'+parent.id:'Новый тикет';
  form.reset();
  const stage=form.elements.namedItem('phase');
  stage.disabled=!!row?.first;
  stage.options[4].disabled=!!row?.houses;
  stateOption(3).disabled=!!row?.houses;
  stage.value=row?phase(row):parent&&phase(parent)!=='control'?phase(parent):'materials';
  form.elements.namedItem('parent').value=parent?'#'+parent.id:'';
  stateOption(2).textContent=row?.houses&&!row.first?'Завершить первый проход':'Готовые';
  if(row){
    form.elements.namedItem('priority').value=priority(row);
    for(const key of ['title','owner','type','note'])form.elements.namedItem(key).value=row[key];
    form.elements.namedItem('state').value=comment||![0,5].includes(row.state)?row.state:1;
    // The one who changes a ticket under review or a closed one is usually the reviewer, not its executor.
    if([2,4].includes(row.state))form.elements.namedItem('owner').value='';
  }
  $('ownerLabel').textContent=[2,4].includes(row?.state)?'Ваш чат (исполнитель сохранится)':'Ответственный чат';
  $('ticketError').textContent='';
  dialog.showModal();
  form.elements.namedItem(comment?'comment':row&&!row.state?'owner':'title').focus();
}

if(editable){
  $('ticketMode').hidden=true;
  $('ticketAdd').hidden=false;
  $('ticketAdd').onclick=()=>edit(null);
  $('ticketCancel').onclick=()=>dialog.close();
  form.onsubmit=async e=>{
    e.preventDefault();
    const entry=Object.fromEntries(new FormData(form));
    if(['1','4','5'].includes(entry.state)&&!entry.owner.trim()){
      $('ticketError').textContent=current?.state===4?'Укажите свой чат.':'Укажите ответственный чат.';
      return;
    }
    entry.parent=Number(entry.parent.replace(/[#\s]/g,''))||null;
    $('ticketSave').disabled=true;
    try{
      const res=await fetch('/tickets',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...entry,state:Number(entry.state),before:current})});
      if(res.status===422)throw Error('Укажите чат и обновите итог проверки по ID со ссылкой на досье.');
      const reason=res.status===400&&await res.text();
      if(reason)throw Error(reason);
      if(!res.ok)throw Error(res.status===409?'Тикет уже изменён. Обновите страницу.':'Не удалось сохранить. Повторите попытку.');
      const row=await res.json();
      const last=current?.houses&&!current.first&&row.first;
      if(current){
        if(!row.parent)delete current.parent;
        Object.assign(current,row);
        searchText.delete(current);
      }
      else tickets.unshift(row);
      fullIndex=indexTickets(tickets);
      if(last&&tickets.every(t=>!t.houses||t.first))return location.reload();
      dialog.close();
      if(!current){
        location.hash=(lanes.hidden?'ticket-':'board-')+row.id;
        reset();
      }else paint();
    }catch(error){$('ticketError').textContent=error.message}
    finally{$('ticketSave').disabled=false}
  };
}
