// City cards (sites/catalog/alta-houses.tsv) against the houses of 2026, by street and door number from OpenStreetMap (25.12.2026, ODbL).
//   python -X utf8 -I osm-numbers.py library/coimbra/data/today26-osm-2026-12-25 numbers.json
//   TOWN=path/town.json.gz node --experimental-strip-types match.mjs numbers.json out.tsv   (from the project root)
import fs from 'node:fs';import {gunzipSync} from 'node:zlib';
import {readOutlines} from '../../../../../scripts/town/outlines.mjs';import {openings} from '../../../../../lib/town/houses.ts';import {MeshKit} from '../../../../../src/world3d/landmarks/meshKit.ts';
import {outlineSeed} from '../../../../../scripts/town/plots.mjs';
const [,,numbers,out]=process.argv;
const plain=s=>(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/-/g,' ').replace(/\b(rua|de|do|da|dos|das|dr\.?|doutor)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim();
const text=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const [head,...lines]=text('sites/catalog/alta-houses.tsv').trimEnd().split(/\r?\n/).map(l=>l.split('\t'));
const cards=lines.map((l,i)=>({line:i+2,...Object.fromEntries(head.map((k,j)=>[k,l[j]??'']))}));
const town=new Map(JSON.parse(gunzipSync(fs.readFileSync(process.env.TOWN))).houses.map(h=>[h.seed,h]));
const ol=readOutlines();const houses=ol.map((o,no)=>({no,seed:o&&outlineSeed(o.m),ring:o?.ring})).filter(o=>o.ring&&o.ring.some(p=>Math.abs(p[0])<450&&Math.abs(p[1])<450));
for(const h of houses){const x=h.ring.map(p=>p[0]),z=h.ring.map(p=>p[1]);h.box=[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]}
const inside=(r,[x,z])=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const[a,b]=r[i],[u,v]=r[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c};
const far=(r,p)=>inside(r,p)?0:Math.min(...r.map(([a,b],i)=>{const[u,v]=r[(i+1)%r.length],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((p[0]-a)*dx+(p[1]-b)*dz)/(dx*dx+dz*dz||1)));return Math.hypot(a+t*dx-p[0],b+t*dz-p[1])}));
const doors=Object.values(JSON.parse(text(numbers))).filter(d=>Math.abs(d.at[0])<450&&Math.abs(d.at[1])<450).flatMap(d=>d.num.split(/[;,]/).map(n=>({...d,key:plain(d.street),n:parseInt(n),letter:n.trim().replace(/^\d+/,'').toUpperCase()}))).filter(d=>d.n);
for(const d of doors){const near=houses.filter(h=>d.at.every((v,i)=>v>h.box[i]-4&&v<h.box[i+2]+4)).map(h=>[far(h.ring,d.at),h]).filter(v=>v[0]<4).sort((a,b)=>a[0]-b[0]);d.house=near[0]?.[1];d.off=near[0]?.[0];d.tie=near[1]&&near[1][0]-near[0][0]<.4?near[1][1].no:null}
const tickets=new Map();for(const d of fs.readdirSync('data/tickets').filter(d=>/^\d+$/.test(d)))for(const f of fs.readdirSync('data/tickets/'+d).filter(f=>/^\d+\.json$/.test(f))){const t=JSON.parse(text(`data/tickets/${d}/${f}`));if(t.phase==='check')for(const no of t.houses??[])tickets.set(no,[...(tickets.get(no)??[]),t.id])}
const rows=[];
for(const c of cards){
  const key=plain(c.street),n=(c.number.match(/\d+/g)??[]).map(Number),letters=c.number.match(/\d+\s?ª?\s?([A-Z])\b/g)??[];if(!n.length){rows.push({c,why:'нет номера'});continue}
  const lo=Math.min(...n),hi=Math.max(...n),step=n.every(v=>v%2===n[0]%2);
  let hit=doors.filter(d=>d.key===key&&d.n>=lo&&d.n<=hi&&(!step||d.n%2===lo%2));
  if(lo===hi&&hit.length>1){const L=(c.number.replace(/ª/g,'').match(/\d+\s?([A-Z])/)??[])[1]??'';const same=hit.filter(d=>d.letter===L);if(same.length)hit=same}
  if(!hit.length){rows.push({c,why:'номера нет в OSM'});continue}
  const votes=new Map();for(const d of hit)if(d.house)votes.set(d.house,(votes.get(d.house)??0)+1);
  const rank=[...votes].sort((a,b)=>b[1]-a[1]);if(!rank.length){rows.push({c,why:'рядом нет дома'});continue}
  const ends=new Set(hit.map(d=>d.n));
  const sure=rank.length===1&&hit.every(d=>d.house&&d.tie==null)?(ends.has(lo)&&ends.has(hi)?'A':'B'):'C';
  rows.push({c,rank,sure,hit});
}
const used=new Map();for(const r of rows)if(r.rank&&r.sure!=='C')used.set(r.rank[0][0].no,[...(used.get(r.rank[0][0].no)??[]),r.c.line]);
const list=[],laser=new Map(),bin=fs.readFileSync('node_modules/.cache/coimbra-lidar/roof.bin');
const edge=(r,p)=>Math.min(...r.map((a,i)=>{const q=r[(i+1)%r.length],dx=q[0]-a[0],dz=q[1]-a[1],k=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-k*dx,p[1]-a[1]-k*dz)}));
// Laser height of the eaves above the threshold: tenth percentile of the roof cells, as in review/check-roof-lidar.mjs.
const high=h=>{if(!laser.has(h.no)){
  const t=town.get(h.seed),r=t.outline??h.ring,y=[],b=[0,1].map(i=>r.map(p=>p[i]));
  for(let x=Math.floor(Math.min(...b[0]))+.5;x<Math.max(...b[0]);x++)for(let z=Math.floor(Math.min(...b[1]))+.5;z<Math.max(...b[1]);z++){
    if(!inside(r,[x,z])||edge(r,[x,z])<.8||t.courts?.rings.some(c=>inside(c,[x,z])))continue;
    const v=bin.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01;if(v>0)y.push(v)}
  y.sort((a,b)=>a-b);laser.set(h.no,y.length>4?y[Math.floor(.1*(y.length-1))]-t.floor:null)}return laser.get(h.no)};
// Storeys as drawn: the town file is not the last word, several streets set floors and fronts while a house is built.
const drawn=new Map();const storeys=h=>{if(!drawn.has(h.no)){const o=openings(new MeshKit(),town.get(h.seed),2026),f=o.filter(s=>s.face==='front'),n=Math.max(0,...(f.length?f:o).map(s=>s.levels.length));drawn.set(h.no,n||null)}return drawn.get(h.no)};
const attic=/mansarda|[áa]guas[- ]furtadas|recuad|s[óo]t[ãa]o|trapeira|\bcave\b|semi-?enterrad/i;
const verdict=(c,h,t,sure,share,tall)=>{
  if(!c.floors||!t)return '';const n=+c.floors;if(!storeys(h))return 'не построен как дом';if(n===storeys(h))return 'совпадает';
  if(!/^[AB]$/.test(sure)||share)return 'сначала границы';if(tall==null)return 'нет LiDAR';
  const per=tall/n;if(per<2.2)return 'мало высоты для карточки';if(per>4.2)return 'много высоты для карточки';
  return attic.test(c.description+c.facade)?'проверить верх или низ':'карточка подходит'};
for(const r of rows){const c=r.c,h=r.rank?.[0][0],t=h&&town.get(h.seed),share=h&&used.get(h.no)?.length>1,fl=t?storeys(h):undefined,tall=t?high(h):null,n=+c.floors;
  list.push({card:c.line,street:c.street,number:c.number,cardFloors:c.floors,no:h?.no??'',seed:h?.seed??'',match:r.sure?(share?r.sure+'*':r.sure):r.why,others:r.rank?.slice(1).map(v=>v[0].no).join(' ')??'',baked:t?.floors??'',model:fl??'',diff:n&&fl?fl-n:'',laser:tall==null?'':tall.toFixed(1),perCard:tall!=null&&n?(tall/n).toFixed(2):'',perModel:tall!=null&&fl?(tall/fl).toFixed(2):'',verdict:verdict(c,h,t,r.sure,share,tall),text:(c.description+' '+c.facade).match(/(\d)\s+pisos?/i)?.[1]??'',facade:t?.front&&Object.keys(t.front).some(k=>k!=='profile')?'да':'',tickets:h?(tickets.get(h.no)??[]).join(' '):'',pdf:c.path.split('/').pop()+' p.'+c.pdf_page})}
fs.writeFileSync(out,[Object.keys(list[0]).join('\t'),...list.map(o=>Object.values(o).join('\t'))].join('\n')+'\n');
const tally=(L,k)=>L.reduce((o,l)=>{const v=k(l);if(v)o[v]=(o[v]??0)+1;return o},{});
console.log(cards.length,tally(list,l=>l.match));console.log(tally(list,l=>l.verdict&&l.verdict+(l.diff<0?' · модель ниже':l.diff>0?' · модель выше':'')));
