function streetList(){
  const q=norm($('street').value);
  const items=Object.entries(pending?pendingByName:viewsByName)
    .filter(([name,v])=>norm(name).includes(q)||v.some(h=>String(h.no)===q))
    .sort(([a,x],[b,y])=>y.length-x.length||a.localeCompare(b,'pt'));
  const box=$('streetList');
  if(selected){
    const group=(pending?pendingByName:viewsByName)[selected]||[];
    box.innerHTML=`<button class="back">← К списку</button><h3>${esc(selected)}</h3><div class="count">${pending?'Без осмотра':'С этого ракурса'} · ${group.length}</div>`+
      group.slice().sort((a,b)=>Number(String(b.no)===q)-Number(String(a.no)===q)||a.no-b.no).map(v=>{
        const street=byNumber.get(v.no)?.[1];
        return `<div class="lot"><button data-no="${v.no}"><i class="cell ${mark(v.status)}"></i>№ ${v.no} · ${states[v.status]}<small>${street?esc(street):'За пределами реестра'}</small></button>${street&&offline?`<a href="../coimbra-timeline/next/codex-centre/audit.html#${v.no}" aria-label="Реестр участка ${v.no}">↗</a>`:''}</div>`;
      }).join('');
    box.querySelector('.back').onclick=()=>{selected='';streetList();draw()};
    for(const b of box.querySelectorAll('[data-no]'))b.onclick=()=>{
      const v=group.find(v=>v.no===Number(b.dataset.no)), h=byNumber.get(v.no);
      fit(h?[v.at,h.slice(3)]:[v.at],6);
      box.querySelectorAll('[data-no]').forEach(x=>x.setAttribute('aria-pressed',x===b));
    };
  }else{
    box.innerHTML=`<div class="count">${pending?'Адресные улицы':'Места обзора'} · ${items.length}<span>Участки</span></div>`+
      (items.map(([name,group])=>{
        const bars=['checked','seen','blocked','todo'].map(k=>`<i class="${k}" style="flex:${group.filter(v=>mark(v.status)===k).length}"></i>`).join('');
        return `<button class="streetRow" data-name="${esc(name)}"><span>${esc(name)}<span class="mini">${bars}</span></span><b>${group.length}</b><span>›</span></button>`;
      }).join('')||'<p class="empty">В этой группе нет совпадений.</p>');
    for(const b of box.querySelectorAll('.streetRow')) {
      b.onclick=()=>openStreet(b.dataset.name);
      b.onmouseenter=()=>{hover=b.dataset.name;draw()};
      b.onmouseleave=()=>{hover='';draw()};
    }
  }
  box.scrollTop=0;
}
function openStreet(name){
  hover='';selected=name;
  if(!(pending?pendingByName:viewsByName)[name])pending=!pending;
  const group=(pending?pendingByName:viewsByName)[name];
  $('views').setAttribute('aria-pressed',!pending);$('pending').setAttribute('aria-pressed',pending);
  streetList();fit(group.map(v=>v.at),2.6);
}
function setPending(value){
  pending=value;selected=hover='';$('street').value='';
  $('views').setAttribute('aria-pressed',!pending);$('pending').setAttribute('aria-pressed',pending);
  streetList();draw();
}
$('views').onclick=()=>setPending(false);
$('pending').onclick=()=>setPending(true);
$('openTodo').onclick=()=>{showMode(false);setPending(true)};
$('street').oninput=()=>{selected=hover='';streetList();draw()};
$('street').onkeydown=e=>{if(e.key==='Enter')$('streetList').querySelector('.streetRow')?.click()};
function hit(x,y){
  const at=world(x,y);
  if(historical||scene.working.length){
    ctx.save();ctx.resetTransform();
    const house=(historical?scene.buildings:scene.working).findLast(b=>Math.abs(b.x-at[0])<240&&Math.abs(b.y-at[1])<240&&ctx.isPointInPath(b.shape,...at,'evenodd'));
    ctx.restore();
    if(historical||house)return house;
  }
  let best=10/scale,name='';
  for(const r of roads){
    if(!allStreets.has(r.name))continue;
    const d=nearest(r.line,at).dist;
    if(d<best){best=d;name=r.name}
  }
  for(const v of map.views){
    if(v.shape)continue;
    const d=Math.hypot(v.at[0]-at[0],v.at[1]-at[1]);
    if(d<best){best=d;name=v.name}
  }
  return name;
}
const tip=$('tip');
let drag;
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.offsetX,y:e.offsetY,cx,cy};tip.hidden=true;
};
canvas.onpointermove=e=>{
  const x=e.offsetX,y=e.offsetY;
  if(drag){
    cx=drag.cx+(drag.x-x)/scale;cy=drag.cy+(drag.y-y)/scale;draw();return;
  }
  const item=hit(x,y),name=typeof item==='string'?item:'';
  if(hover!==name){hover=name;draw()}
  tip.hidden=!item;
  if(item){
    tip.textContent=item.working?item.title+' · В работе':historical?item.title+' · '+grades[item.grade]:item;
    tip.style.left=Math.max(6,Math.min(x+15,width-tip.offsetWidth-6))+'px';
    tip.style.top=Math.max(5,y-tip.offsetHeight-9)+'px';
  }
};
canvas.onpointerleave=()=>{tip.hidden=true;hover='';draw()};
canvas.onpointercancel=()=>{drag=null};
canvas.onpointerup=e=>{
  if(!drag)return;
  const click=Math.hypot(e.offsetX-drag.x,e.offsetY-drag.y)<5;
  drag=null;tip.hidden=true;
  if(!click)return;
  const item=hit(e.offsetX,e.offsetY);
  if(!historical&&item?.working){
    $('timeline').dataset.year='2026';
    showMode(true);
    pick=scene.working.find(b=>b.title===item.title);
    describe();draw();
  }
  else if(historical){pick=item;describe();draw()}
  else if(item)openStreet(item);
};
canvas.addEventListener('wheel',e=>{
  e.preventDefault();zoomBy(Math.exp(-Math.sign(e.deltaY)*.18),e.offsetX,e.offsetY);
},{passive:false});
canvas.onkeydown=e=>{
  const steps={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(e.key==='+'||e.key==='=')zoomBy(1.5);
  else if(e.key==='-')zoomBy(1/1.5);
  else if(e.key in steps){cx+=steps[e.key][0]*64/scale;cy+=steps[e.key][1]*64/scale;draw()}
  else return;
  e.preventDefault();
};
setScene();streetList();resizeMap();
new ResizeObserver(resizeMap).observe(canvas);
function openMapLink(){
  if(location.hash==='#library')$('gaps').scrollIntoView();
  if(location.hash==='#trust'){
    showMode(true);
    $('overview').scrollIntoView();
  }
}
addEventListener('hashchange',openMapLink);
openMapLink();
