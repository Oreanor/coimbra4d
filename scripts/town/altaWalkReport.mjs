import fs from 'node:fs';
import { coverage, altaStations } from './altaWalk.mjs';
const access=process.argv[2]==='access';
const full=process.argv[2]==='allHigh';
const high=full||process.argv[2]==='high';
const root = high?'output/alta-high/':access?'output/alta-access/':'output/alta-walk/';
const runs = fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory());
const read = file=>JSON.parse(fs.readFileSync(root+file,'utf8'));
const records=[];
for(const dir of runs) {
  const name=dir.name;
  if(high&&name.startsWith('allHigh')!==full)continue;
  for(const file of fs.readdirSync(root+name).filter(file=>/^\d+(_[-.\d]+)*\.json$/.test(file))){
    const base=name+'/'+file.slice(0,-5);
    const {quality,track,shots,issues,troubles,contacts,avoid=[],stops=[]}=read(base+'.json'), {stations:original,report}=read(base+'-plan.json');
    // Keep the original route packet. Re-audit later runs after changes in
    // sampling, and never transfer a planned status to a different target.
    const stations=(name==='repeat'||name==='final')?altaStations(read(base+'-scene.json')):original;
    const key=p=>[p.id,p.kind,p.x,p.z,p.r].join('|');
    const result=coverage(stations,track);
    const state=new Map(report.unseen.map(([k,w])=>[key(original[k]),w]));
    const miss=result.miss.map(k=>[...Object.values(stations[k]),state.get(key(stations[k]))??'track']);
    const trace=track.filter((_,i)=>!(i%4)||i===track.length-1).map(([x,z])=>[+x.toFixed(2),+z.toFixed(2)]);
    const frames=shots.map(({at,total,id},i)=>[at,total,id,base+'-'+i+'.jpg']).filter(f=>fs.existsSync(root+f[3]));
    const outliers=issues.map(([i,step,rise,h,dy,bias])=>[track[i][0],track[i][1],step,rise,h,dy,bias]);
    if(high&&quality!=='high')continue;
    const record={base,quality,year:Number.parseInt(file),done:!!shots.at(-1)?.done,fail:shots.at(-1)?.fail,troubles,
      ...result,miss,frames,outliers,trace,contacts:contacts?.length,reroutes:stops.length,avoided:avoid.length};
    records.push(record);
  }
}
records.sort((a,b)=>({check:-1,final:0,repeat:1,walk:2}[a.base.split('/')[0]]??3)-({check:-1,final:0,repeat:1,walk:2}[b.base.split('/')[0]]??3) || a.year-b.year || a.base.localeCompare(b.base));
if(access||high)records.sort((a,b)=>b.base.localeCompare(a.base,undefined,{numeric:true}));
const selected=new Map();
for(const record of records)if((!full||(!record.contacts&&!record.troubles?.length))&&!selected.has(record.year)&&record.done&&!record.fail&&Object.values(record.lines).every(l=>l.kind!=="street"||l.reached===l.total)&&!record.base.startsWith('walk/'))selected.set(record.year,record);
for(const record of records)record.selected=selected.get(record.year)===record;
records.sort((a,b)=>Number(b.selected)-Number(a.selected)||a.year-b.year);
if(high&&!full){
  const shown=new Set();
  for(const record of records){
    const group=record.base.replace(/\d+\//,'/');
    const preliminary=record.base.startsWith('accessHighCourts')||
      (/^bankHigh\d/.test(record.base)&&records.some(r=>r.base.startsWith('bankHighFull')&&r.done&&!r.miss.length));
    record.selected=!preliminary&&record.done&&!record.fail&&!record.contacts&&!record.troubles?.length&&
      !shown.has(group)&&!record.miss.length;
    record.label=record.base.startsWith('bankHigh')?'Кураса':record.base.startsWith('accessHighEnds')?'края лестниц':
      record.base.startsWith('accessHighCourts')?'дворы':'проходы';
    if(record.selected)shown.add(group);
  }
  records.sort((a,b)=>Number(b.selected)-Number(a.selected)||a.year-b.year);
}
let shell=`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Алта · Пешие маршруты</title><style>
body{font:16px/1.5 system-ui;color:#172f35;background:#faf8f3;margin:2% 5%}
h1,h2{font-family:Georgia,serif;font-weight:400}button{background:white;border:1px solid #ccc;padding:9px;cursor:pointer}
button[aria-current=true]{background:#194e56;color:white}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:20px}
svg{background:#e8e5de;width:100%;margin-top:12px}figure{margin:0}img{width:100%;display:block}
td{padding:4px 8px}td:last-child{white-space:nowrap}table{width:100%;font-size:14px}td:first-child{overflow-wrap:anywhere}
.fail{color:#912f16}a{color:#194e56}nav{display:flex;flex-wrap:wrap;gap:6px}p{max-width:90ch}
</style><h1>Алта · Пешие маршруты</h1>
<p>Бирюзовая линия показывает след камеры в приложении. Красные точки — цели, до которых не дошли. Оранжевые — перепады пола и другие сигналы для проверки, включая ступени. «Проверка» и «повтор» показывают обходы после исправлений. В зачёт идёт один непрерывный маршрут на год с полным охватом уличных точек. Предыдущие попытки доступны в истории. Нажмите на номер кадра, чтобы увидеть место съёмки.</p>
<nav id="years"></nav><details><summary>Предыдущие проходы и остановки</summary><nav id="history"></nav></details><div id="stat"></div><main><section><svg viewBox="-320 -215 640 560" id="map"></svg><p id="legend"></p><p id="info"></p><a id="raw">Все шаги этого маршрута в JSON</a>
<details><summary>Пропущенные места</summary><table id="gaps"></table></details>
<details><summary>Высота и стыки</summary><table id="jumps"></table></details>
<details><summary>Контрольные точки</summary><table id="places"></table></details></section>
<section><figure><img id="shot"><figcaption id="caption"></figcaption></figure><nav id="photos"></nav></section></main>
<script>const rows=DATA;const el=id=>document.getElementById(id);
const button=(text,action,host)=>{let b=document.createElement('button');b.textContent=text;b.onclick=action;host.append(b);return b};
const modes={passage:'Входы и лестницы',street:'Улицы',square:'Площади',court:'Дворы',gallery:'Галереи и проходы',private:'Внутренние дворы домов'};
const dot=(x,z,r,c)=>'<circle cx="'+x+'" cy="'+z+'" r="'+r+'" fill="'+c+'"/>';
function show(row,btn){
 for(const b of el('years').children)b.setAttribute('aria-current',b===btn);
 const {base,trace,miss,frames,lines,outliers}=row;el('shot').removeAttribute('src');el('caption').textContent='';
 el('stat').textContent=base+' · '+(row.length/1000).toFixed(2)+' км · '+row.steps+' шагов · наибольший горизонтальный шаг '+row.maxStep.toFixed(3)+' м · '+(row.done&&!row.fail?'конец маршрута':'остановка')+' · вне следа '+miss.length;
 if(row.quality==='high'&&trace.length){
   const pts=trace.concat(miss.map(p=>p.slice(2,4)));
   const x=pts.map(p=>p[0]),z=pts.map(p=>p[1]),a=Math.min(...x),b=Math.min(...z);
   el('map').setAttribute('viewBox',[a-9,b-9,Math.max(...x)-a+18,Math.max(...z)-b+18].join(' '));
 }
 const svg='<polyline fill="none" stroke="#007775" stroke-width="1.1" points="'+trace.join(' ')+'"/>'+miss.map(([,id,x,z])=>dot(x,z,1.3,'#bc3922')).join('')+outliers.map(([x,z])=>dot(x,z,1.9,'#eb9021')).join('');
 el('map').innerHTML=svg;el('photos').replaceChildren();el('places').replaceChildren();
 el('raw').href=base+'.json';el('info').textContent='Самый большой перепад за шаг '+row.maxRise.toFixed(3)+' м · перестроений маршрута '+row.reroutes+' · кадров '+frames.length;
 el('gaps').replaceChildren();el('jumps').replaceChildren();
 const marker=(host,caption,x,z,value)=>{
   const tr=el(host).insertRow();button(caption,()=>{el('map').innerHTML=svg+dot(x,z,6,'#23304b')+dot(x,z,3,'white')},tr.insertCell());
   tr.insertCell().textContent=x.toFixed(1)+', '+z.toFixed(1);tr.insertCell().textContent=value;
 };
 const reason={separate:'нет пути',solid:'занято',track:'вне следа'};
 for(const [,id,x,z,,why] of miss)marker('gaps',id,x,z,reason[why]);
 for(const [x,z,d,rise,h] of outliers)marker('jumps',(rise>0?'+':'')+rise.toFixed(3)+' м',x,z,'глаза '+h.toFixed(2)+' м');
 const legend=[];
 for(const [kind,label] of Object.entries(modes)){
 const list=Object.entries(lines).filter(([,v])=>v.kind===kind);if(!list.length)continue;
 const sum=k=>list.reduce((s,[,v])=>s+v[k],0);
 legend.push(label+' '+sum('reached')+' из '+sum('total'));
 for(const [id,v] of list){let tr=el('places').insertRow();tr.insertCell().textContent=id;tr.insertCell().textContent=v.reached+' / '+v.total;if(v.reached<v.total)tr.className='fail'}
 }
 el('legend').textContent=legend.join(' · ');
 frames.forEach(([[x,z],metres,id,path],i)=>{const b=button(i+1,()=>{el('shot').src=path;el('caption').textContent=metres+' м · '+(id||'конец')+' · '+x+', '+z;el('map').innerHTML=svg+dot(x,z,6,'#23304b')+dot(x,z,3,'white');for(const a of el('photos').children)a.setAttribute('aria-current',a===b)},el('photos'));if(!i)b.click()});
}
rows.forEach((r,i)=>{const b=button(r.year+(r.label?" · "+r.label+(r.selected?"":" · "+r.base.split("/")[0]):r.base.startsWith("check/")?" · контроль":r.base.startsWith("final/")?" · проверка":r.base.startsWith("repeat/")?" · повтор":r.base.startsWith("walk/")?" · первый":" · "+r.base.split("/")[0]),()=>show(r,b),el(r.selected?'years':'history'));if(!i)b.click()});
<\/script></html>`;
if(access)shell=shell.replaceAll('Алта · Пешие маршруты','Алта · Путь с улицы во двор').replace(/«Проверка».*?истории\./,'Для каждого года выбран последний завершённый обход. В истории сохранены старые попытки с другой геометрией. Точки в чаше фонтана и в закрытых частных дворах остаются красными.');
if(high)shell=shell.replaceAll('Алта · Пешие маршруты','Алта · Проверка на High')
  .replace('viewBox="-320 -215 640 560"','viewBox="-320 -215 640 660"')
  .replace(/«Проверка».*?истории\./,'Каждая кнопка открывает один непрерывный пеший маршрут. Перехода между отдельными запусками нет. Направление движения указано по следующей цели. Доступ через три дома условный.');
if(full)shell=shell.replaceAll('Алта · Проверка на High','Алта · Полный обход на High').replace('Доступ через три дома условный.', 'Для каждого года выбран последний завершённый обход со всеми уличными точками. Красные точки включают центры сооружений внутри дворов и площадей. Доступ через три дома условный.');
fs.writeFileSync(root+(full?'all.html':'index.html'),shell.replace('DATA',()=>JSON.stringify(records).replaceAll('<','\\u003c')));
fs.writeFileSync(root+(full?'all.json':'summary.json'),JSON.stringify(records.map(({trace,...other})=>other)));
console.log(records.map(r=>[r.base,r.steps,Math.round(r.length),r.miss.length,r.outliers.length,r.done]));
