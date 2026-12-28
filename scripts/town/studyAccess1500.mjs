// Companion to study1500.mjs. Render the published walking lines and the
// actual street edges at the same scale in each year. North is up.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import sharp from 'sharp';
import { streetBand } from './entrances1500.mjs';
import { readTown } from './studyPlans.mjs';

sharp.concurrency(1);
const base='sites/catalog/early-coimbra/medieval-plans.js';
const source=readFileSync(base,'utf8');
const {marks,plans}=JSON.parse(source.slice(source.indexOf('{'),source.lastIndexOf('}')+1));
const cases=marks.map(p=>p.inspected?.individual).filter(m=>m?.revisit).sort((a,b)=>a.n-b.n);
assert.equal(cases.length,36);
const bands=['kingdom','y1500'].map(id=>readTown(id).streets.filter(s=>s.kind!=='bridge')
  .map(s=>[s.id,s.kind==='square'?s.line:streetBand(s,true)]));
const ink='#243c3b', paper='#f8f6ef', teal='#007673', rust='#a44523', soil='#e8e3d6';
const label=(x,y,n,s,fill=ink,weight=400,anchor='start')=>
  '<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="'+anchor+'" font-weight="'+weight+'" fill="'+fill+'">'+s+'</text>';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const metres=x=>x.toFixed(2).replace('.',',');
const scale=14;
function panel(m,k,x,y) {
  const town=plans[k], w=m.traces[k].walk, centre=m.traces[0].walk.path[0];
  const point=([a,b])=>[(141+scale*(a-centre[0])).toFixed(1),(123+scale*(b-centre[1])).toFixed(1)];
  const points=r=>r.map(point).join(' ');
  const path=(r,fill,stroke,width=1)=>'<polygon points="'+points(r)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const near=r=>r.some(([a,b])=>Math.hypot(a-centre[0],b-centre[1])<42);
  const road=m.streets[k];
  const here=marks.find(p=>p.seed===m.revisit.seed);
  const ring=(k?here.next[0]:here.old).ring;
  const [u,v]=point(w.path[0]);
  let out='<svg x="'+x+'" y="'+y+'" width="282" height="246">'+rect(0,0,282,246,soil);
  for (const [id,r] of bands[k]) if(id!==road && near(r)) out+=path(r,'#fffefa','#cbc5b7');
  out+=path(bands[k].find(([id])=>id===road)[1],'#cee7df','#6fa697',1.8);
  for(const r of town.walls) if(near(r)) out+='<polyline points="'+points(r)+'" fill="none" stroke="#675f54" stroke-width="16"/>';
  for(const r of town.buildings) if(near(r)) out+=path(r,'#a4947a','#716450');
  for(const r of town.houses) if(near(r)) out+=path(r,'#cdc7ba','#978e80');
  out+=path(ring,'#f3bf88','#af693a',1.8)+path(ring.slice(0,2),'none',rust,3);
  out+='<polyline points="'+points(w.path)+'" fill="none" stroke="'+teal+'" stroke-width="'+(.8*scale)+'" stroke-linejoin="round"/>';
  out+='<circle cx="'+u+'" cy="'+v+'" r="5.6" fill="'+ink+'" stroke="white" stroke-width="2"/>';
  out+=rect(0,0,65,28,paper)+label(9,21,19,town.year,ink,700);
  out+=rect(0,218,193,28,paper)+label(9,238,17,metres(w.length)+' м   ·   '+(w.grade==null?'у входа':'уклон '+w.grade+'%'));
  return out+'</svg>';
}
for(const sheet of [0,1]) {
  const width=1920,height=2236, rows=cases.slice(sheet*18,sheet*18+18);
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" font-family="Arial,sans-serif">'+rect(0,0,width,height,paper);
  svg+=label(45,65,42,'Коимбра    /    От двери до улицы',ink,700)+label(1872,62,24,'1185   И   1500     ·     ЛИСТ '+(sheet+1)+' ИЗ 2',teal,700,'end');
  svg+=label(46,111,24,'Север вверху. Точка — дверь. Полоса — условный проход шириной 0,80 м. Светло-зелёным показана выбранная улица.');
  svg+=rect(1754,102,70,4,ink)+rect(1754,95,3,11,ink)+rect(1821,95,3,11,ink)+label(1835,110,20,'5 м');
  for (const [i,m] of rows.entries()){
    const x=46+(i%3)*618,y=169+Math.floor(i/3)*331;
    const mark=marks.find(t=>t.seed===m.revisit.seed);
    const alert=mark.flags.includes('фасад')?'Фасад':mark.flags.length?'Уровень пола':'Снято';
    svg+=label(x,y+13,24,'№ '+m.n+'   '+m.place,ink,700)+label(x+568,y+13,18,alert,mark.flags.length?rust:teal,600,'end');
    svg+=panel(m,0,x,y+30)+panel(m,1,x+288,y+30);
  }
  svg+=label(46,2180,23,'Числа под планом — длина линии и максимальный продольный уклон от площадки перед дверью. Границы показаны по модели.');
  svg+=label(46,2213,21,'Условная реконструкция. Номера соответствуют ведомости 56 домов. Крутой склон может потребовать ступеней.',rust);
  await sharp(Buffer.from(svg+'</svg>')).png().toFile('sites/coimbra-timeline/dossiers/coimbra-1185-1500-36-'+(sheet+1)+'.png');
}
