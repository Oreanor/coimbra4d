'use strict';
const $ = id=>document.getElementById(id);
const { years, sources, places, queue, map, generated, wanted, layers, questions } = JSON.parse($('data').textContent);
const offline = location.protocol==='file:';
document.body.classList.add(offline?'offline':'online');
const fmt = n=>new Intl.NumberFormat('ru-RU',{useGrouping:'always'}).format(n);
const noun = (n,one,few,many)=>({one,few,many})[new Intl.PluralRules('ru').select(n)]||many;
const pct = (n,total)=>(total ? 100*n/total : 0).toFixed(1).replace('.',',')+' %';
const norm = v=>v.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').trim();
const esc = v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const levels = {fine:'Подробно',mix:'Часть подробно',rough:'Эскиз',block:'Объём'};
const trust = {known:'Подтверждено',restored:'Реконструкция',guess:'Гипотеза'};
const states = {adjusted:'Исправлен',match:'Совпал',partial:'Частично',stale:'Перепроверить',recorded:'Есть запись',lead:'Есть запись',blocked:'Нет обзора',ask:'Есть вопрос',cleared:'Снесён',todo:'Без осмотра'};
const mark = s=>['adjusted','match'].includes(s)?'checked':['blocked','ask','cleared'].includes(s)?'blocked':s==='todo'?'todo':'seen';
const detailed = p=>p.level==='fine';
const fine = places.filter(s=>s.parts.some(detailed)).length;
const early = places.filter(s=>s.parts.some(p=>detailed(p)&&p.years.some(y=>y<2026))).length;
const todo = map.houses.filter(h=>h[2]==='todo');
const checked = map.houses.filter(h=>mark(h[2])==='checked').length;
const adjusted = map.houses.filter(h=>h[2]==='adjusted').length;
const observed = map.houses.length-todo.length;
const reviewed=map.survey.filter(h=>mark(h.status)==='checked');
const extra=reviewed.filter(h=>h.outside);
const doneCount=layers[2026].facades.checked.length, workingCount=map.inProgress.length;
$('scopeRows').innerHTML=years.slice().reverse().map(y=>{
  const {total}=layers[y].facades;
  const sites=places.map(p=>p.parts.filter(t=>t.years.includes(y))).filter(parts=>parts.length);
  const detailed=sites.filter(parts=>parts.some(t=>t.level==='fine')).length;
  return `<tr><th><button data-epoch="${y}">${y}</button></th><td>${fmt(total)}</td><td>${sites.length}</td><td><strong>${fmt(total+sites.length)}</strong></td><td>${detailed} из ${sites.length}</td></tr>`;
}).join('');
$('facadeRows').innerHTML=years.slice().reverse().map(y=>{
  const {total,checked,probable}=layers[y].facades;
  return `<tr><th><button data-epoch="${y}">${y}</button></th><td>${fmt(total)}</td><td>${fmt(checked.length)}</td><td>${total?pct(checked.length,total):'—'}</td><td>${y===2026?fmt(workingCount):"—"}</td><td>${y===2026?fmt(doneCount+workingCount)+" · "+pct(doneCount+workingCount,total):"—"}</td><td style="background:#fff3ce;color:#624500">${fmt(probable.length)}</td></tr>`;
}).join('');
const surveyCount=status=>map.survey.filter(h=>h.status===status).length;
const routeNames = new Set(map.views.map(v=>v.name));
$('date').textContent='Обходы · '+new Date(generated).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})+' · '+generated.slice(11,16)+' UTC';
$('yearCount').textContent=years.length;
const indicators = [
  ['#overview','M6 17c0-2 2-3 5-3h2c5 0 6-7 0-7h-3M5 10S2 7 2 5a3 3 0 1 1 6 0c0 2-3 5-3 5Zm14 12s-3-3-3-5a3 3 0 1 1 6 0c0 2-3 5-3 5ZM2 19h8m-6 2 6-4',routeNames.size,'Улиц и площадей',fmt(map.views.length)+' '+noun(map.views.length,'отметка','отметки','отметок')+' об осмотре'],
  ['#plan','M3 21h18M5 21V10h14v11M3 10l9-7 9 7H3Zm5 3v2m8-2v2m-6 6v-4h4v4M12 7v.5',doneCount+workingCount,'Участков охвачено',doneCount+' сверено · '+workingCount+' в работе'],
  ['#objects','M2 9l10-6 10 6H2Zm2 3h16M6 12v7m4-7v7m4-7v7m4-7v7M3 20h18M2 22h20',fine,'Мест с деталями',early+' в прошлых эпохах'],
  ['#sources','M12 6C8 3 5 4 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3 0-6-1-10 2v14',pct(sources.used,sources.total),'Охват источников',fmt(sources.used)+' из '+fmt(sources.total)+' в журнале'],
];
$('metrics').innerHTML=indicators.map(([href,icon,value,title,note])=>`<a href="${href}"><svg viewBox="0 0 24 24"><path d="${icon}"/></svg><div><b>${value}</b><strong>${title}</strong><span>${note}</span></div></a>`).join('');
$('mapSummary').textContent=`Центр и Санта-Клара · ${fmt(observed)} из ${fmt(map.houses.length)} участков с записью · ${fmt(todo.length)} без осмотра`;
$('progress').innerHTML=`<p><b>Центр и Санта-Клара в 2026 году.</b> По последним осмотрам фасадов в реестре ${adjusted} ${noun(adjusted,"исправление","исправления","исправлений")} и ${checked-adjusted} ${noun(checked-adjusted,"совпадение","совпадения","совпадений")}. После изменения модели повторный осмотр требуется на ${map.houses.filter(h=>h[2]==='stale').length} участках. <a id="openTodo" href="#overview">Участки без осмотра ↑</a></p>
<p><b>Выборка из ${map.survey.length} участков.</b> Сверено фасадов — ${reviewed.length}, частично — ${surveyCount('partial')}, без обзора — ${surveyCount('blocked')}, без снимка — ${surveyCount('todo')}, снесено — ${surveyCount('cleared')}, требуют новой проверки — ${surveyCount('stale')}. Правки фасадов внесены на ${map.survey.filter(h=>h.edited).length} участках. Общий счётчик включает ${extra.length} подтверждённых фасадов вне обхода центра. <a class="local" href="../coimbra-timeline/dossiers/today/facades.md">Открыть уличные наблюдения ↗</a></p>
<p><b>Praça da República.</b> В работе — ${map.republica} участков в четырёх кварталах к югу от площади. В модель внесены правки фасадов, оград и дворовых построек. Они входят в общий охват.</p>
<p><b>Переход 1185 → 1500.</b> Из 315 домов при повторной сверке 252 без замечаний, у 31 перепад объясняет рельеф. Остаются 32 спорных случая. Связь между домами разных веков условна. <a class="local" href="early-coimbra/medieval.html">Сравнить участки ↗</a></p>
<p><b>Модели.</b> Первые две партии вошли в сборку. В остальных работа идёт параллельно. В описи ${fmt(queue.length)} ${noun(queue.length,"кандидат","кандидата","кандидатов")} без карточки и найденной привязки. <a id="openQueue" href="#objects">Открыть очередь ↓</a></p>`;
const priority=['se-velha','santa-cruz','forum','university','castle','casa-medieval','botanic-garden','praca-velha','sao-bento','colegio-novo','inquisition','jesuits'];
const rank = s=>priority.includes(s.id)?priority.indexOf(s.id):priority.length;
places.sort((a,b)=>rank(a)-rank(b)||a.pt.localeCompare(b.pt,'pt'));
$('year').insertAdjacentHTML('beforeend',years.map(y=>`<option value="${y}">${y} год</option>`).join(''));
let limit=10;
const partsIn = (s,y)=>s.parts.filter(p=>!y||p.years.includes(y));
function cell(parts,y){
  if (!parts.length) return '<td>—</td>';
  const f=parts.filter(detailed).length;
  const level=f===parts.length?'fine':f?'mix':parts.some(p=>p.level==='rough')?'rough':'block';
  const label=y+' · '+(levels[level])+' · '+f+' из '+parts.length;
  return `<td><i class="cell ${level}" title="${label}" role="img" aria-label="${label}"></i></td>`;
}
function partRows(s,y){
  const parts=partsIn(s,y).sort((a,b)=>Number(detailed(b))-Number(detailed(a))||a.years[0]-b.years[0]);
  return parts.map(p=>`<div class="part"><span>${esc(p.name)}<small>${p.years.join(' · ')}</small></span><span><i class="cell ${p.level}"></i>${levels[p.level]}</span><span>${trust[p.trust]||esc(p.trust)}</span></div>`).join('');
}
function renderObjects(reset=true) {
  if(reset)limit=10;
  const level=$('level').value, waiting=level==='queue', query=norm($('object').value);
  if(waiting)$('year').value='';
  $('year').disabled=waiting;
  const year=Number($('year').value);
  const columns=year?[year]:years;
  const found=(waiting?queue:places).filter(s=>{
    const parts=waiting?[]:partsIn(s,year);
    if(query&&!norm([s.ru,s.en,s.pt,s.id,...parts.flatMap(p=>[p.name,p.id,p.pt,p.en])].join(' ')).includes(query))return false;
    if(waiting)return true;
    if(!parts.length)return false;
    if(level==='early')return parts.some(p=>detailed(p)&&(year?year<2026:p.years.some(y=>y<2026)));
    return !level || parts.some(detailed)===(level==='fine');
  });
  const visible=found.slice(0,limit);
  $('found').textContent=waiting?'Кандидатов · '+found.length:'Мест · '+found.length;
  $('more').hidden=found.length<=limit;
  $('key').hidden=waiting;
  $('objectNote').textContent=waiting?'Кандидаты из атласа. Возможны другие названия в модели.':'Откройте название, чтобы увидеть части объекта и их достоверность.';
  $('matrix').innerHTML=!found.length?'<p class="empty">Ничего не найдено. Измените запрос или год.</p>':waiting?
    visible.map(s=>`<div class="candidate"><b>${esc(s.pt)}</b><span>${esc(s.ru||s.id)}</span>${offline?`<a href="index.html?q=${encodeURIComponent(s.id)}">Атлас ↗</a>`:''}</div>`).join(''):
    `<table><thead><tr><th>Место</th>${columns.map(y=>`<th>${y}</th>`).join('')}</tr></thead><tbody>${visible.map((s,i)=>`<tr><th><button data-row="${i}" data-place="${esc(s.id)}" aria-expanded="false">${esc(s.pt)}<small>${esc(s.ru)}</small></button></th>${columns.map(y=>cell(partsIn(s,y),y)).join('')}</tr>
    <tr hidden><td colspan="${columns.length+1}"></td></tr>`).join('')}</tbody></table>`;
  $('matrix').querySelectorAll('button').forEach(button=>button.onclick=()=>{
    const row=button.closest('tr').nextElementSibling;
    if(row.hidden)row.firstElementChild.innerHTML=partRows(visible[button.dataset.row],year);
    row.hidden=!row.hidden;
    button.setAttribute('aria-expanded',!row.hidden);
  });
}
for(const id of ['level','year','object'])$(id).oninput=()=>renderObjects();
$('more').onclick=()=>{limit+=30;renderObjects(false)};
$('openQueue').onclick=()=>{$('object').value='';$('level').value='queue';renderObjects()};
renderObjects();
$('ratio').innerHTML=`<b>${pct(sources.used,sources.total)}</b><strong>${fmt(sources.used)} из ${fmt(sources.total)} записей</strong>
<p>${sources.extracts} с выписками<br>${sources.cards} по фактам в карточках</p>`;
$('groups').innerHTML=sources.groups.map(g=>`<div><span>${esc(g.group)}</span><meter min="0" max="${g.total}" value="${g.used}" aria-label="${esc(g.group)}"></meter><span>${fmt(g.used)} / ${fmt(g.total)}</span><b>${pct(g.used,g.total)}</b></div>`).join('');
$('method').textContent=`В знаменателе весь журнал, включая ${sources.requests} запросов. В числителе только записи с конкретным результатом или ссылкой на источник у факта в карточке. Заметки (${sources.notes}), простые ссылки, загрузки и запросы сами по себе не считаются использованием. Если ограничиться записями с местным файлом, результат — ${fmt(sources.files.used)} из ${fmt(sources.files.total)} (${pct(sources.files.used,sources.files.total)}).`;
document.querySelectorAll('nav a').forEach(link=>link.onclick=()=>link.scrollIntoView({block:'nearest',inline:'nearest'}));
const sections=Array.from(document.querySelectorAll('section'));
function track(){
  const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-2;
  const active=atBottom?sections.at(-1):sections.filter(s=>s.getBoundingClientRect().top<=150).at(-1)||sections[0];
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+active.id));
}
addEventListener('scroll',track,{passive:true});
addEventListener('resize',track);
track();
