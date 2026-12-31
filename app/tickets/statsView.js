'use strict';
// The statistics tab. `rows` are the tickets left by the filters of the toolbar.
const stats=(()=>{
  // Hues of the reference palette in their fixed order: a stage or a type keeps its colour under any filter.
  const splits={
    stage:{names:phases,colors:{materials:'#257de0',model:'#f47230',check:'#00b894',control:'#f2a600',tools:'#ee7fac'},of:c=>c.stage},
    type:{names:{feature:'Фичи',fix:'Багфиксы'},colors:{feature:'#257de0',fix:'#f47230'},of:c=>c.t.type},
  };
  const tones={none:'#e3e7ee',before:'#9dc8f7',day:'#1757ac',second:'#008a17'};
  const num=n=>n.toLocaleString('ru');
  const date=(day,opts)=>new Date(day+'T12:00').toLocaleDateString('ru',opts);
  const long=day=>date(day,{day:'numeric',month:'long',year:'numeric'});
  const swatch=color=>'<i class="swatch" style="background:'+color+'"></i>';
  let data,source,selected,split='stage',plan,failed=false,timer=0;
  let zoom=1,cx=0,cy=0,pointed=null;
  const canvas=$('planCanvas'),pen=canvas.getContext('2d');
  const shapes=new Map(),ticketOf=new Map();
  for(const t of tickets)for(const id of t.houses||[])ticketOf.set(id,t);

  function current(){return data.days.find(d=>d.day===selected)}
  function choose(day){
    selected=day;
    drawDay();
  }
  function stop(){
    clearInterval(timer);timer=0;
    $('dayPlay').textContent='▶ Показать по дням';
  }

  function drawColumns(){
    const {names,colors,of}=splits[split];
    const top=Math.max(1,...data.days.map(d=>d.closed.length));
    $('columns').innerHTML=data.days.map(d=>{
      const parts=Object.keys(names).map(k=>[k,d.closed.filter(c=>of(c)===k).length]).filter(p=>p[1]);
      const title=long(d.day)+': закрыто '+d.closed.length+(parts.length?' ('+parts.map(([k,n])=>names[k]+' '+n).join(', ')+')':'');
      return '<button data-day="'+d.day+'" title="'+title+'" aria-label="'+title+'"><b>'+(d.closed.length||'')+'</b><span class="column" style="height:'+d.closed.length/top*150+'px">'+
        parts.reverse().map(([k,n])=>'<i style="flex:'+n+';background:'+colors[k]+'"></i>').join('')+'</span><span>'+date(d.day,{day:'numeric',month:'short'})+'</span></button>';
    }).join('');
    $('columns').querySelectorAll('button').forEach(b=>b.onclick=()=>{stop();choose(b.dataset.day)});
    for(const b of $('splits').children)b.setAttribute('aria-pressed',String(b.dataset.split===split));
  }

  function drawDay(){
    const d=current(),{names,colors,of}=splits[split],at=data.days.indexOf(d);
    const total=data.total;
    $('dayName').textContent=long(d.day);
    $('dayRange').max=data.days.length-1;
    $('dayRange').value=at;
    $('dayRange').setAttribute('aria-valuetext',long(d.day));
    $('dayBack').disabled=!at;
    $('dayNext').disabled=at===data.days.length-1;
    $('columns').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===d.day)));
    const tile=(name,value,more)=>'<div><span>'+name+'</span><b>'+value+'</b><small>'+more+'</small></div>';
    $('tiles').innerHTML=
      tile('Закрыто задач',num(d.closed.length),'за день')+
      tile('Домов прошли первую проверку',(d.first?'+':'')+num(d.first),'всего '+num(d.firstSum)+' из '+num(total))+
      (d.secondSum?tile('Домов прошли вторую проверку',(d.second?'+':'')+num(d.second),'всего '+num(d.secondSum)+' из '+num(total)):'')+
      tile('Решения ревью',num(d.accepted+d.returned),'принято '+num(d.accepted)+' · на доработку '+num(d.returned))+
      tile('Ждут ревью сейчас',num(rows.filter(t=>t.state===4).length),'на доработке '+num(rows.filter(t=>t.state===5).length));
    $('groups').innerHTML=Object.keys(names).map(k=>{
      const list=d.closed.filter(c=>of(c)===k);
      return '<details'+(list.length?'':' class="none"')+'><summary>'+swatch(colors[k])+names[k]+'<b>'+list.length+'</b></summary>'+
        list.map(c=>related(c.t)).join('')+'</details>';
    }).join('');
    const about=d.closed.filter(c=>c.about).length;
    $('dayAbout').textContent=about?'У '+about+' из '+d.closed.length+' день закрытия взят по последнему комментарию: раньше доска не записывала время смены статуса.':'';
    const before=d.firstSum-d.first-d.secondSum;
    $('planKey').innerHTML=[['day','За этот день',d.first+d.second],['before','Первая проверка раньше',null],
      ...(d.secondSum?[['second','Вторая проверка раньше',null]]:[]),['none','Ещё не пройдены',total-d.firstSum]]
      .map(([k,name,n])=>'<span>'+swatch(tones[k])+name+(n===null?'':' <b>'+num(n)+'</b>')+'</span>').join('');
    canvas.setAttribute('aria-label','План домов на '+long(d.day)+'. За день прошли проверку '+(d.first+d.second)+', всего первая проверка у '+d.firstSum+' из '+total);
    drawPlan();
  }

  // The street stands in the title of a house ticket before the first dot: «Rua do Loureiro · дворы».
  function drawStreets(){
    const groups=new Map();
    for(const t of rows)if(t.houses){
      const name=t.title.split(' · ')[0];
      const g=groups.get(name)||{name,done:0,all:0};
      g.all+=t.houses.length;
      if(t.first)g.done+=t.houses.length;
      groups.set(name,g);
    }
    const list=[...groups.values()].sort((a,b)=>(b.all-b.done)-(a.all-a.done)||b.all-a.all);
    $('streetRows').innerHTML=list.map(g=>'<tr><th>'+esc(g.name)+'</th><td><progress max="'+g.all+'" value="'+g.done+'"></progress></td><td>'+g.done+' из '+g.all+'</td></tr>').join('');
    $('streetCount').textContent=list.filter(g=>g.done===g.all).length+' из '+list.length+' пройдены целиком';
    $('dayRows').innerHTML=data.days.toReversed().map(d=>'<tr><th>'+long(d.day)+'</th>'+
      [d.closed.length,d.first,d.firstSum,d.accepted,d.returned].map(n=>'<td>'+num(n)+'</td>').join('')+'</tr>').join('');
  }

  function tone(id){
    const h=data.houses.get(id);
    if(!h||h.first>selected)return 'none';
    if(h.first===selected||h.second===selected)return 'day';
    return h.second&&h.second<selected?'second':'before';
  }
  function base(){return Math.min(canvas.clientWidth/(plan.box[2]-plan.box[0]),canvas.clientHeight/(plan.box[3]-plan.box[1]))*.97}
  function place(){
    const s=base()*zoom;
    return [s,canvas.clientWidth/2-cx*s,canvas.clientHeight/2-cy*s];
  }
  function drawPlan(){
    if(!plan||!canvas.clientWidth)return;
    const ratio=devicePixelRatio||1,[s,x,y]=place();
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    pen.setTransform(1,0,0,1,0,0);
    pen.clearRect(0,0,w,h);
    pen.setTransform(s*ratio,0,0,s*ratio,x*ratio,y*ratio);
    pen.lineJoin=pen.lineCap='round';
    pen.strokeStyle='#eef0f4';pen.lineWidth=Math.max(35,1/s);
    pen.stroke(plan.streets);
    const shown=new Set(rows.flatMap(t=>t.houses||[]));
    const layers={none:[],before:[],second:[],day:[]};
    for(const id of shapes.keys())layers[shown.has(id)?tone(id):'none'].push(id);
    pen.lineWidth=.7/s;pen.strokeStyle='#ffffff';
    for(const [key,ids] of Object.entries(layers)){
      pen.fillStyle=tones[key];
      for(const id of ids){pen.fill(shapes.get(id));pen.stroke(shapes.get(id))}
    }
    if(pointed){pen.lineWidth=2/s;pen.strokeStyle='#172b4d';pen.stroke(shapes.get(pointed))}
  }
  async function load(){
    if(plan||failed)return;
    failed=true;
    try{
      const res=await fetch('/tickets/houses');
      if(!res.ok)throw Error(String(res.status));
      const found=await res.json();
      const path=(flat,close)=>{
        const p=new Path2D();
        for(let i=0;i<flat.length;i+=2)p[i?'lineTo':'moveTo'](flat[i],flat[i+1]);
        if(close)p.closePath();
        return p;
      };
      found.streets=new Path2D();
      for(const line of found.roads)found.streets.addPath(path(line));
      for(const [id,ring] of Object.entries(found.houses))shapes.set(Number(id),path(ring,true));
      plan=found;
      center();
      $('planNote').textContent='Наведите на дом, чтобы увидеть номер и улицу. Щелчок открывает тикет.';
    }catch{
      failed=false;
      $('planNote').textContent='План не загрузился. Откройте вкладку ещё раз.';
    }
  }
  function center(){
    zoom=1;cx=(plan.box[0]+plan.box[2])/2;cy=(plan.box[1]+plan.box[3])/2;
    drawPlan();
  }
  function scale(by,px=canvas.clientWidth/2,py=canvas.clientHeight/2){
    if(!plan)return;
    const [s,x,y]=place(),wx=(px-x)/s,wy=(py-y)/s;
    zoom=Math.min(20,Math.max(1,zoom*by));
    const now=base()*zoom;
    cx=wx-(px-canvas.clientWidth/2)/now;cy=wy-(py-canvas.clientHeight/2)/now;
    drawPlan();
  }
  function houseAt(e){
    if(!plan)return null;
    const [s,x,y]=place(),wx=(e.offsetX-x)/s,wy=(e.offsetY-y)/s;
    pen.save();pen.setTransform(1,0,0,1,0,0);
    let hit=null;
    for(const [id,shape] of shapes)if(pen.isPointInPath(shape,wx,wy)){hit=id;break}
    pen.restore();
    return hit;
  }
  let drag=null;
  canvas.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,cx,cy,moved:false};canvas.setPointerCapture(e.pointerId)};
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointermove=e=>{
    if(drag){
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y,[s]=plan?place():[1];
      if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      drag.moved=true;cx=drag.cx-dx/s;cy=drag.cy-dy/s;
      return drawPlan();
    }
    const id=houseAt(e);
    if(id===pointed)return;
    pointed=id;
    canvas.style.cursor=id?'pointer':'grab';
    const h=id&&data.houses.get(id);
    $('planNote').textContent=id?'№'+id+' · '+ticketOf.get(id).title+' · '+(h?.second?'вторая проверка '+long(h.second):h?.first?'первая проверка '+long(h.first):names[ticketOf.get(id).state].toLowerCase()+', первая проверка не завершена'):
      'Наведите на дом, чтобы увидеть номер и улицу. Щелчок открывает тикет.';
    drawPlan();
  };
  canvas.onpointerleave=()=>{if(!drag&&pointed){pointed=null;drawPlan()}};
  canvas.onpointerup=e=>{
    const click=drag&&!drag.moved;
    drag=null;
    const id=click&&houseAt(e);
    if(id)location.hash='ticket-'+ticketOf.get(id).id;
  };
  canvas.addEventListener('wheel',e=>{
    if(!e.ctrlKey&&!e.metaKey&&zoom===1&&e.deltaY>0)return;
    e.preventDefault();scale(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY);
  },{passive:false});
  $('planIn').onclick=()=>scale(1.6);
  $('planOut').onclick=()=>scale(1/1.6);
  $('planAll').onclick=()=>plan&&center();
  new ResizeObserver(()=>drawPlan()).observe(canvas);

  const step=by=>{stop();const d=data.days[data.days.indexOf(current())+by];if(d)choose(d.day)};
  $('dayBack').onclick=()=>step(-1);
  $('dayNext').onclick=()=>step(1);
  $('dayRange').oninput=e=>{stop();choose(data.days[Number(e.target.value)].day)};
  $('dayPlay').onclick=()=>{
    if(timer)return stop();
    let at=data.days.indexOf(current());
    if(at===data.days.length-1)choose(data.days[at=0].day);
    $('dayPlay').textContent='❚❚ Пауза';
    timer=setInterval(()=>{
      if(++at<data.days.length)choose(data.days[at].day);
      if(at>=data.days.length-1)stop();
    },900);
  };
  $('splits').onclick=e=>{
    if(!e.target.dataset.split)return;
    split=e.target.dataset.split;
    drawColumns();drawDay();
  };
  return {
    show(){
      const today=dayOf(new Date());
      if(source!==rows||data.today!==today){
        const parents=new Set(tickets.map(t=>t.parent));
        data=byDay(rows,t=>!parents.has(t.id),today);
        data.today=today;
        data.total=count(rows);
        source=rows;
        if(!current())selected=today;
        drawColumns();drawStreets();
        $('columns').scrollLeft=$('columns').scrollWidth;
      }
      drawDay();
      load();
    },
    hide:stop,
  };
})();
