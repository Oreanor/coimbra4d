const canvas=$('canvas'), ctx=canvas.getContext('2d');
const modeColors={checked:'#006447',seen:'#249f98',blocked:'#dc8128',todo:'#9c9b90'};
const colors={known:'#237861',restored:'#dc9b3c',guess:'#c45949'};
const grades={known:'Надёжно',restored:'Косвенные данные',guess:'Предположение'};
const codes={
  known:['known','Место подтверждено в описи объекта.'],
  restored:['restored','Положение восстановлено по материалам описи.'],
  guess:['guess','В описи место или тип объекта отмечены как гипотеза.'],
  map:['known','Дом есть на современной карте.'],
  plan:['known','Застройка участка отмечена на плане или снимке этого времени либо ранее.'],
  A:['known','Оценка A. У дома есть собственная датировка.'],
  B:['known','Оценка B. Граница датировки установлена по источнику.'],
  C:['restored','Оценка C. Возраст следует из переписи по кварталу.'],
  D:['restored','Оценка D. Датировка по соседям или росту города.'],
  E:['guess','Оценка E. Возраст предположен по облику.'],
  later:['restored','Использован участок более позднего дома.'],
  block:['restored','На плане около 1880 года здесь застроенный квартал. Отдельный дом предположителен.'],
  rule:['guess','Дом размещён по правилам застройки. Отдельного подтверждения в этой сцене нет.'],
};
const placeName=new Map(places.flatMap(s=>s.parts.map(p=>[p.id,p.name===p.id?s.pt:p.name])));
const area=(line,close=false)=>{
  const p=new Path2D();
  p.moveTo(line[0],line[1]);
  for(let i=2;i<line.length;i+=2)p.lineTo(line[i],line[i+1]);
  if(close)p.closePath();
  return p;
};
function polygons(rings){
  const shape=new Path2D();
  rings.forEach(r=>shape.addPath(area(r,true)));
  return shape;
}
const roads=map.roads.map(([name,line,width])=>({name,line,width,shape:area(line)}));
const byNumber=new Map(map.houses.map(h=>[h[0],h]));
const viewsByName=Object.groupBy(map.views,v=>v.name);
const pendingByName=Object.groupBy(todo.map(([no,name,status,x,y])=>({no,name,status,at:[x,y]})),v=>v.name);
const allStreets=new Set([...Object.keys(pendingByName),...routeNames]);
let historical=false, year=2026, pending=false, selected='', hover='', pick=null;
let width=0,height=0,scale=1,cx=-292,cy=-45,ratio=1,scene;

// Project a view onto its own named road. Clip the coloured interval at each end
// so one picture cannot paint an entire street or a parallel carriageway.
function nearest(line,[x,y]){
  let best={dist:Infinity},length=0;
  for(let i=2;i<line.length;i+=2){
    const a=line[i-2],b=line[i-1],dx=line[i]-a,dy=line[i+1]-b,len=Math.hypot(dx,dy);
    if(!len)continue;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(len*len)));
    const dist=Math.hypot(x-a-dx*t,y-b-dy*t);
    if(dist<best.dist)best={dist,along:length+len*t};
    length+=len;
  }
  return best;
}
function interval(line,d){
  const shape=new Path2D();
  let length=0;
  for(let i=2;i<line.length;i+=2){
    const x=line[i-2],y=line[i-1],dx=line[i]-x,dy=line[i+1]-y,len=Math.hypot(dx,dy);
    const start=Math.max(0,d-16-length),end=Math.min(len,d+16-length);
    if(start<end){
      shape.moveTo(x+dx*start/len,y+dy*start/len);
      shape.lineTo(x+dx*end/len,y+dy*end/len);
    }
    length+=len;
  }
  return shape;
}
const sectionsByMark={blocked:[],seen:[],checked:[]};
for(const view of map.views){
  const segment=roads.filter(r=>r.name===view.name)
    .map(r=>({...nearest(r.line,view.at),line:r.line})).sort((a,b)=>a.dist-b.dist)[0];
  if(segment && segment.dist<=(view.camera?35:65)) view.shape=interval(segment.line,segment.along);
  sectionsByMark[mark(view.status)].push(view);
}
const workPlots=new Set(map.inProgress);
const workColor='#2866d1';
for(const legend of [$('streetKey'),$('trustKey')]){
  const button=document.createElement('button');
  button.className='workKey';
  button.innerHTML=`<i class="cell" style="background:${workColor}"></i>В работе <b>${fmt(workPlots.size)}</b>`;
  button.disabled=!workPlots.size;
  button.onclick=()=>fit(scene.working.map(b=>[b.x,b.y]));
  legend.prepend(button);
}
function setScene(){
  const data=layers[year];
  const probable=new Set(data.facades.probable);
  const buildings=data.houses.concat(data.named).map(([code,id,ring,...holes])=>{
    const [grade,reason]=codes[code];
    const title=typeof id==='string'?placeName.get(id)||id:id!=null?'Участок № '+id:'Рядовой дом';
    const possible=probable.has(id);
    const working=year===2026&&workPlots.has(id);
    return {grade,title,possible,working,reason,shape:polygons([ring,...holes]),x:ring[0],y:ring[1]};
  });
  scene={buildings, working:buildings.filter(b=>b.working), water:data.water.map(polygons), green:data.green.map(polygons),
    roads:year===2026?roads.map(r=>r.shape):data.roads.map(r=>area(r))};
  pick=null;
  const n=data.houses.length;
  const totals=Object.groupBy(buildings.slice(0,n),h=>h.grade);
  $('distribution').innerHTML=`<small>Достоверность · ${year} год</small><h3>${fmt(n)} ${noun(n,'дом','дома','домов')}</h3>`+
    Object.keys(grades).map(k=>{
      const count=totals[k]?.length||0;
      return `<div class="dist"><span><i class="cell ${k}"></i>${grades[k]}</span><b>${fmt(count)}</b><small>${pct(count,n)}</small></div>`;
    }).join('')+`<p>По всей сцене. Отдельно показаны именные объекты и их части (${data.named.length}).</p>`;
  describe();
}
function describe(){
  $('picked').innerHTML=pick?`<h3>${esc(pick.title)}</h3>${pick.working?'<p class="workStatus">В работе</p>':''}<b><i class="cell ${pick.grade}"></i>${grades[pick.grade]}</b><p>${esc(pick.reason)}</p>${pick.possible?'<p>Возможно, тот же дом, что в 2026 году. Фасад этой эпохи ещё не сверён.</p>':''}`:
    '<b>Выберите дом на карте</b><p>Цвет показывает, насколько надёжно известно, что в этом году здесь стоял дом. Окна и этажность проверяются отдельно.</p>';
}
function world(x,y){return [cx+(x-width/2)/scale,cy+(y-height/2)/scale]}
function screen(x,y){return [(x-cx)*scale+width/2,(y-cy)*scale+height/2]}
function draw(){
  if(!width)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#efece2';ctx.fillRect(0,0,width,height);
  ctx.save();ctx.translate(width/2,height/2);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
  ctx.lineJoin=ctx.lineCap='round';
  const stroke=(shape,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w/scale;ctx.stroke(shape)};
  const dot=([x,y],size,color)=>{
    ctx.beginPath();ctx.arc(x,y,size/scale,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
  };
  ctx.fillStyle='#d3dfc5';for(const shape of scene.green)ctx.fill(shape,'evenodd');
  ctx.fillStyle='#b4d6da';for(const shape of scene.water)ctx.fill(shape,'evenodd');
  for(const shape of scene.roads)stroke(shape,'#fffcf3',Math.max(1.7,scale*5));
  for(const b of scene.buildings){
    if(Math.abs(b.x-cx)>width/(2*scale)+240||Math.abs(b.y-cy)>height/(2*scale)+240)continue;
    ctx.fillStyle=b.working?workColor:historical?(b.possible?'#ffda36':colors[b.grade]):'#d6cdbb';
    ctx.fill(b.shape,'evenodd');stroke(b.shape,historical?'#fff9ee':'#eee9df',Math.min(1.1,scale*.86));
  }
  if(historical){
    if(pick)stroke(pick.shape,'#102d2b',3);
  }else{
    const active=hover||selected;
    for(const r of roads){
      if(!allStreets.has(r.name))continue;
      stroke(r.shape,'#b3b0a7',Math.max(1.25,Math.min(4,scale*1.7)));
      if(active===r.name)stroke(r.shape,'#353837',9);
    }
    for(const [kind,views] of Object.entries(sectionsByMark)){
      for(const v of views){
        const w=Math.min(9,Math.max(4,scale*6));
        if(v.shape)stroke(v.shape,modeColors[kind],w);
        else dot(v.at,w*.7,modeColors[kind]);
      }
    }
    if(selected){
      const group=(pending?pendingByName:viewsByName)[selected]||[];
      for(const v of group){
        dot(v.at,5,'#fff');dot(v.at,3.8,v.status==='todo'?'#49336d':modeColors[mark(v.status)]);
      }
    }
  }
  ctx.restore();
  function label(name,x,y,angle,size,color,font='Georgia',space=0){
    const [px,py]=screen(x,y);
    ctx.save();ctx.translate(px,py);ctx.rotate(angle*Math.PI/180);
    ctx.font=`${size}px ${font}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing=space+'px';
    ctx.lineWidth=3.5;ctx.lineJoin='round';ctx.strokeStyle='rgba(252,250,242,.85)';
    ctx.strokeText(name,0,0);ctx.fillStyle=color;ctx.fillText(name,0,0);ctx.restore();
  }
  if(!historical){
    for(const [name,x,y] of [['BAIXA',-402,-97],['ALTA',-58,-13],['SANTA CLARA',-862,653],['SOFIA',-373,-410],['JARDIM BOTÂNICO',434,388]]){
      if(width>480||scale>.52)label(name,x,y,0,13,'#635949','Georgia',2.7);
    }
    if(scale>.48){
      for(const [name,x,y,a] of [['Rua da Sofia',-300,-328,54],['Sé Velha',-107,58,0],['Universidade',-15,200,0],['Santa Cruz',-193,-221,0],['Av. Fernão de Magalhães',-555,-220,74],['Largo da Portagem',-335,192,0],['Praça do Comércio',-334,30,0]]){
        label(name,x,y,a,11,'#60594d','Arial');
      }
    }
    if(scale<1.6)label('Rio Mondego',-610,143,41,15,'#41747d','Georgia',1.4);
  }
  const step=[5,10,20,50,100,200,500,1000].find(v=>v*scale>44)||1000;
  ctx.fillStyle='#343d36';ctx.font='bold 11px Arial';ctx.textAlign='center';
  ctx.fillText(step+' м',20+step*scale/2,height-22);
  ctx.fillRect(20,height-17,step*scale,2);ctx.fillRect(20,height-21,2,6);ctx.fillRect(18+step*scale,height-21,2,6);
}
function fit(points,max=4){
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  cx=(a+b)/2;cy=(c+d)/2;
  scale=Math.min(max,(width-85)/(b-a||1),(height-90)/(d-c||1));draw();
}
function resetMap(){
  cx=-278;cy=-48;scale=Math.min(width/Math.min(1130,Math.max(685,width*1.45)),height/710);
  draw();
}
function zoomBy(f,x=width/2,y=height/2){
  const [a,b]=world(x,y);
  scale=Math.min(10,Math.max(.045,scale*f));
  cx=a-(x-width/2)/scale;cy=b-(y-height/2)/scale;draw();
}
$('plus').onclick=()=>zoomBy(1.5);
$('minus').onclick=()=>zoomBy(1/1.5);
$('reset').onclick=resetMap;
$('extent').onclick=()=>fit(historical?scene.buildings.map(b=>[b.x,b.y]):map.houses.map(h=>h.slice(3)).concat(map.views.map(v=>v.at)));
function resizeMap(){
  const initial=!width;
  width=canvas.clientWidth;height=canvas.clientHeight;ratio=Math.min(2,devicePixelRatio);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  if(initial)resetMap();else draw();
}
function showMode(isHistory){
  historical=isHistory;hover='';$('tip').hidden=true;
  $('surveyMode').setAttribute('aria-pressed',!historical);$('historyMode').setAttribute('aria-pressed',historical);
  for(const id of ['streetKey','surveyAside','surveyHelp','surveySummary'])$(id).hidden=historical;
  for(const id of ['trustKey','timeline','historyAside','historyHelp'])$(id).hidden=!historical;
  if(!historical){year=2026;setScene()}
  else selectYear(Number($('timeline').dataset.year||2026));
  draw();
}
function selectYear(y){
  $('trustKey').querySelector('.workKey').hidden=y!==2026;
  $('possibleKey').hidden=!layers[y].facades.probable.length;
  year=y;$('timeline').dataset.year=y;
  for(const b of $('timeline').children)b.setAttribute('aria-current',Number(b.value)===year?'date':'false');
  setScene();draw();
}
$('timeline').innerHTML=years.map(y=>`<button value="${y}">${y}</button>`).join('');
for(const b of $('timeline').children)b.onclick=()=>selectYear(Number(b.value));
for(const b of document.querySelectorAll('[data-epoch]')) b.onclick=()=>{
  $('timeline').dataset.year=b.dataset.epoch;
  showMode(true);
  canvas.scrollIntoView({block:'center'});
};
$('historyMode').onclick=()=>showMode(true);
$('surveyMode').onclick=()=>showMode(false);
