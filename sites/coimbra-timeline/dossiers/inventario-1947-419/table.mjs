// Builds table.tsv and differences.md: the 1947 inventory by door number against the houses of the map.
// Run from the repo root: node --experimental-strip-types sites/coimbra-timeline/dossiers/inventario-1947-419/table.mjs [numbers.json]
// numbers.json (door numbers of OSM, from today/alta-storeys-341/osm-numbers.py) is only needed to refresh doors.tsv.
import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {readOutlines} from '../../../../scripts/town/outlines.mjs';import {outlineSeed} from '../../../../scripts/town/plots.mjs';
import {openings} from '../../../../lib/town/houses.ts';import {MeshKit} from '../../../../src/world3d/landmarks/meshKit.ts';
const dir='sites/coimbra-timeline/dossiers/inventario-1947-419/',text=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''),rows=f=>text(f).split(/\r?\n/).filter(l=>l&&l[0]!=='#');
const town=y=>new Map(JSON.parse(gunzipSync(fs.readFileSync(y))).houses.map(h=>[h.seed,h]));
// Slices can be named, to compare with a fresh build: TODAY=… Y1934=…
const now=town(process.env.TODAY??'public/today/town.json.gz'),old=town(process.env.Y1934??'public/y1934/town.json.gz');
const entries=rows(dir+'entries.txt').map((l,i)=>{const [page,book,street,num,storeys,bays,codes,what]=l.split('|');return{id:i+1,page,book,street,num,storeys:+storeys||0,bays:+bays||0,codes:codes==='-'?[]:codes.split(' '),what}});
const plain=s=>(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/-/g,' ').replace(/\b(rua|de|do|da|dos|das|dr\.?|doutor)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
const key=s=>/^(Adro|Largo|Beco|Travessa|Couraça|Escadas|Praça|Terreiro)/.test(s)?s.split(' ')[0].toLowerCase()+' '+plain(s):plain(s);
const outlines=readOutlines().map((o,no)=>({no,seed:o&&outlineSeed(o.m),ring:o?.ring})).filter(o=>o.ring),seed=new Map(outlines.map(o=>[o.no,o.seed]));
if(process.argv[2]){
  for(const h of outlines){const x=h.ring.map(p=>p[0]),z=h.ring.map(p=>p[1]);h.box=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}
  const inside=(r,[x,z])=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[u,v]=r[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c};
  const far=(r,p)=>inside(r,p)?0:Math.min(...r.map(([a,b],i)=>{const[u,v]=r[(i+1)%r.length],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((p[0]-a)*dx+(p[1]-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a+t*dx-p[0],b+t*dz-p[1])}));
  const want=new Set(entries.map(e=>key(e.street))),L=[];
  for(const d of Object.values(JSON.parse(text(process.argv[2]))))if(d.street&&want.has(key(d.street))){
    const near=outlines.filter(h=>d.at.every((v,i)=>v>h.box[i]-4&&v<h.box[i+2]+4)).map(h=>[far(h.ring,d.at),h.no]).filter(v=>v[0]<4).sort((a,b)=>a[0]-b[0]);
    for(const n of d.num.split(/[;,]/))if(parseInt(n))L.push([d.street,n.trim(),near[0]?.[1]??'',near[1]&&near[1][0]-near[0][0]<.4?near[1][1]:''])}
  L.sort((a,b)=>a[0].localeCompare(b[0])||parseInt(a[1])-parseInt(b[1]));
  fs.writeFileSync(dir+'doors.tsv','# двери OSM (© OpenStreetMap contributors, ODbL) → № карты\n# улица\tномер\t№\tтак же близко\n'+L.map(l=>l.join('\t')).join('\n')+'\n');
}
const doors=rows(dir+'doors.tsv').map(l=>l.split('\t')).map(([street,label,no])=>({key:key(street),n:parseInt(label),no:+no||0})).filter(d=>d.no);
const [ch,...cl]=text('sites/coimbra-timeline/dossiers/today/alta-storeys-341/cards.tsv').trim().split(/\r?\n/).map(l=>l.split('\t'));
const full=text('sites/catalog/alta-houses.tsv').trim().split(/\r?\n/).map(l=>l.split('\t'));
const cards=cl.map(l=>Object.fromEntries(ch.map((k,i)=>[k,l[i]]))).map(c=>({...c,no:+c.no||0,key:key(c.street==='Rua Arco de Almedina'?'Arco de Almedina':c.street),ns:(c.number.match(/\d+/g)??[]).map(Number),date:full[+c.card-1]?.[4]??'',all:full[+c.card-1]?.slice(4).join(' ')??''}));
const hand=new Map(rows(dir+'decisions.txt').map(l=>l.split('|')).map(([id,nos,cls,why])=>[+id,{nos:nos.split(' ').filter(Boolean).map(Number),cls,why}]));
// What a house really shows: storeys and holes as drawn, not the numbers of the town file.
const seen=new Map(),look=(no,T,year)=>{const k=no+'/'+year;if(!seen.has(k)){const h=T.get(seed.get(no));let v=null;if(h){
  const o=openings(new MeshKit(),h,year),front=o.filter(s=>s.face==='front'),use=front.length?front:o;
  if(use.length){const up=o.flatMap(s=>s.floors.slice(1)),holes=o.flatMap(s=>s.floors.flat());
    v={storeys:Math.max(...use.map(s=>s.levels.length)),bays:Math.max(0,...up.map(f=>f.length)),apron:holes.some(w=>w.apron),balcony:holes.some(w=>w.balcony)}}}
  seen.set(k,v)}return seen.get(k)};
// A century at the head of an entry dates the house itself; the last one named is the latest it can be of.
const latest=what=>{const m=what.match(/^(?:конец |начало )?(X[VI]+)(?:[–-](X[VI]+))? в/);return m?({XVI:1600,XVII:1700,XVIII:1800,XIX:1900}[m[2]??m[1]]??0):0};
const word=v=>v?`${v.storeys} эт., ${v.bays} окон в ряду${v.apron?', avental':''}${v.balcony?', балкон':''}`:'';
const out=[];
for(const e of entries){
  const h=hand.get(e.id),n=/^\d/.test(e.num)?e.num.match(/\d+/g).map(Number):[],lo=Math.min(...n),hi=Math.max(...n);
  const both=/^(Praça|Largo)/.test(e.street)&&!/Sé Velha/.test(e.street)||n.length>1&&lo%2!==hi%2,fits=m=>both||m%2===lo%2;
  const votes=new Map();if(n.length&&e.street!=='-')for(const d of doors)if(d.key===key(e.street)&&d.n>=lo&&d.n<=hi&&fits(d.n))votes.set(d.no,(votes.get(d.no)??0)+1);
  const card=n.length&&e.street!=='-'?cards.filter(c=>c.key===key(e.street)&&c.ns.length&&Math.min(...c.ns)<=hi&&Math.max(...c.ns)>=lo&&fits(c.ns[0])):[];
  let nos=[...votes].sort((a,b)=>b[1]-a[1]).map(v=>v[0]),cls='',why='';
  if(h){nos=h.nos;cls=h.cls;why=h.why}
  else if(nos.length){const agree=nos.every(no=>card.some(c=>c.no===no));cls=agree?'A':'B';why=agree?'номер в OSM и в городской описи 2008 у того же дома':nos.length>1?'номера книги в OSM у нескольких домов':'номер в OSM'}
  else if(e.street==='-'){cls='-';why='улица или дом снесены при постройке университетского города, номеров на известных планах нет'}
  else{cls='-';why='номеров этой улицы в OSM нет. Нужны дела AHMC или дела о сносе CAPOCUC'}
  const sure=/^[ABC]$/.test(cls)&&!(cls==='C'&&/не выделен/.test(why)),views=sure?[[2026,now],[1934,old]].map(([y,T])=>{const v=nos.map(no=>look(no,T,y)).filter(Boolean);
    return v.length?{storeys:Math.max(...v.map(x=>x.storeys)),bays:v.length>1&&e.bays?v.reduce((s,x)=>s+x.bays,0):Math.max(...v.map(x=>x.bays)),apron:v.some(x=>x.apron),balcony:v.some(x=>x.balcony)}:null}):[null,null];
  const mine=card.filter(c=>nos.includes(c.no)||cls==='C'),fresh=mine.length>0&&mine.every(c=>/XX/.test(c.date)&&!/XV|XVI|XIX|\bXX *\/|XVIII/.test(c.date));
  const gap=v=>{if(!v)return[];const g=[];if(e.storeys&&v.storeys<e.storeys)g.push(`этажей ${v.storeys}, в описи не меньше ${e.storeys}`);if(e.bays&&v.bays<e.bays)g.push(`окон в ряду ${v.bays}, в описи ${e.bays}`);
    if(e.codes.some(c=>c==='A'||c==='R')&&!v.apron)g.push('нет avental');if(e.codes.some(c=>c==='S'||c==='V')&&!v.balcony)g.push('нет балкона');return g};
  const built=sure?nos.map(no=>old.get(seed.get(no))?.built).filter(Boolean):[],end=latest(e.what);
  out.push({...e,nos,cls,why,card:mine,fresh,views,built,late:end&&built.length&&Math.min(...built)>end?end:0,gaps:views.map(gap),own:sure&&views.map(v=>!v)});
}
const names={C:'cachorros',J:'угловое окно',G:'водосброс-бомбарда',H:'выступающий дымоход',M:'мануэлинский проём',K:'срезанные рёбра',B:'герб',Z:'изразцы',P:'портик или наружная лестница',D:'портал'};
// every sign of the book in words: the free text of an entry leaves out what its code already says
const signs={A:'avental',R:'фигурный avental',...names,S:'балконные двери',V:'сплошной балкон',F:'старая решётка'};
const clean=s=>String(s).replace(/[\t\r\n]+/g,' ');
fs.writeFileSync(dir+'table.tsv',['запись','страница','улица в книге','улица сейчас','номер','приметы','признаки','№ карты','ID','уверенность','основание или причина','карточка 2008','модель 1934','расхождения 1934','модель 2026','расхождения 2026','приметы для ручной проверки','год постройки в срезе 1934','позже века описи'].join('\t')+'\n'+out.map(o=>[o.id,o.page,o.book,o.street,o.num,o.what,o.codes.map(c=>signs[c]??c).join(', '),o.nos.join(' '),o.nos.map(n=>'house-'+seed.get(n)).join(' '),o.cls,o.why,o.card.map(c=>`${c.number}: ${c.cardFloors} эт., ${c.date}${/avental|aventais/i.test(c.all)?', avental':''}`).join('; '),
  o.own&&o.own[1]?'своя модель или дома нет':word(o.views[1]),o.gaps[1].join('; '),o.own&&o.own[0]?'своя модель или дома нет':word(o.views[0]),o.fresh&&o.gaps[0].length?'дом XX века по карточке, не сравнивать':o.gaps[0].join('; '),o.codes.filter(c=>names[c]).map(c=>names[c]).join(', '),o.built.join(' '),o.late?'да':''].map(clean).join('\t')).join('\n')+'\n');
const count=(L,f)=>L.reduce((m,x)=>{const k=f(x);m[k]=(m[k]??0)+1;return m},{});
const T=[1,0].map(i=>{const v=out.filter(o=>o.views[i]);return{compared:v.length,storeys:v.filter(o=>o.gaps[i].some(g=>/^этаж/.test(g))).length,bays:v.filter(o=>o.gaps[i].some(g=>/^окон/.test(g))).length,apron:v.filter(o=>o.gaps[i].includes('нет avental')).length,wantApron:v.filter(o=>o.codes.some(c=>/[AR]/.test(c))).length,balcony:v.filter(o=>o.gaps[i].includes('нет балкона')).length,wantBalcony:v.filter(o=>o.codes.some(c=>/[SV]/.test(c))).length}});
console.log(out.length,count(out,o=>o.cls),'без ID и причины:',out.filter(o=>!o.nos.length&&!o.why).length,'домов:',new Set(out.filter(o=>/[ABC]/.test(o.cls)).flatMap(o=>o.nos)).size,'\n1934',T[0],'\n2026',T[1],'fresh',out.filter(o=>o.fresh).length);
const by=new Map();for(const o of out)if(o.gaps.some(g=>g.length))(by.get(o.street)??by.set(o.street,[]).get(o.street)).push(o);
const cell=(o,i)=>o.fresh&&i===0&&o.gaps[0].length?'дом XX века, не сравнивать':o.gaps[i].join('; ')||(o.views[i]?'нет':'не сравнить');
fs.writeFileSync(dir+'differences.md','# Расхождения описи 1947 года с моделями · №419\n\nФайл пишет [table.mjs](table.mjs), вручную не править. Способ, пределы сравнения и выводы в [README](README.md).\n'+[...by].sort((a,b)=>a[0].localeCompare(b[0])).map(([s,L])=>`\n## ${s}\n\n| Номер | № карты | Уверенность | 1934 | 2026 | Карточка 2008 | Тикеты улицы |\n|---|---|---|---|---|---|---|\n`+L.map(o=>`| ${o.num} | ${o.nos.map(n=>`[${n}](../../next/codex-centre/audit.html#${n})`).join(' ')} | ${o.cls} | ${cell(o,1)} | ${cell(o,0)} | ${o.card.map(c=>`${c.cardFloors} эт., ${c.date.replace(/\|/g,'/')}${/avental|aventais/i.test(c.all)?', avental':''}`).join('; ')||'—'} | ${[...new Set(o.card.flatMap(c=>c.tickets.match(/\d+/g)??[]))].map(t=>'№'+t).join(', ')||'—'} |`).join('\n')).join('\n')+'\n\n## Год постройки позже века из описи\n\nГод в срезе влияет на то, стоит ли дом в более ранних эпохах.\n\n| Улица и номер | № карты | Уверенность | Опись | Год в срезе |\n|---|---|---|---|---|\n'+out.filter(o=>o.late).map(o=>`| ${o.street} ${o.num} | ${o.nos.join(' ')} | ${o.cls} | ${o.what.split(/[;,]/)[0]} | ${o.built.join(', ')} |`).join('\n')+'\n\n## Приметы, которых у рядовых домов карты нет\n\nПроверять глазами по фото. Скульптурные детали помечены в README.\n\n| Улица и номер | № карты | Уверенность | Что искать |\n|---|---|---|---|\n'+out.filter(o=>/^[ABC]$/.test(o.cls)&&o.codes.some(c=>names[c])).map(o=>`| ${o.street} ${o.num} | ${o.nos.join(' ')} | ${o.cls} | ${o.codes.filter(c=>names[c]).map(c=>names[c]).join(', ')} |`).join('\n')+'\n');
console.log('год позже века:',out.filter(o=>o.late).length,'ручные приметы:',out.filter(o=>/^[ABC]$/.test(o.cls)&&o.codes.some(c=>names[c])).length,'avental в описи и в карточке, а в модели 2026 нет:',out.filter(o=>o.gaps[0].includes('нет avental')&&o.card.some(c=>/avental|aventais/i.test(c.all))).length);
