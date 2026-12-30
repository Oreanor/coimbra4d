// №278: real IDs from public/<era>/town.json.gz, real relief, 3 levels, the 9 directions of the tests. Usage: node … measure278.mjs out.tsv [id,id] [flat]
import {readFileSync,writeFileSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
import {MONUMENTS} from '../../../../lib/town/monuments/index.ts';import {MeshKit,groundFrom} from '../../../../lib/town/build.ts';
import {YEARS} from '../../../../lib/town/years.ts';
import {drawnGround,groundOf} from '../../../../scripts/town/ground.mjs';import {holes} from '../../../../tests/solid.ts';
const [out,pick,flat]=process.argv.slice(2);
const ids=pick&&pick!=='-'?pick.split(','):['se-velha','se-velha-cloister','se-velha-bell-tower','se-velha-wax-house','letters','navarro-corner-house'];
const LIMIT={'se-velha':[50000,8000,1500],'se-velha-cloister':[19000,3000,300]},MOST=[15000,3000,300],BACK=[.01,.01,.03];
const dirs=[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,.001],[1,.7,1],[-1,.7,1],[1,.7,-1],[-1,.7,-1]];
const rows=['year\tid\tdetail\ttriangles\tlimit\tworst_back_%\tdir\tamiss'];
for(const {year,id:era} of YEARS){let town;try{town=JSON.parse(gunzipSync(readFileSync(`public/${era}/town.json.gz`)))}catch{continue}
  const ours=town.monuments.filter(m=>ids.includes(m.id));if(!ours.length)continue;
  let ground;for(const p of [`public/${era}/dem/14`,'public/today/dem/14'])try{ground=drawnGround(await groundOf(p));break}catch{}
  for(const m of ours)for(const d of [0,1,2]){
    const kit=new MeshKit();MONUMENTS[m.kind](kit,m,flat?()=>0:groundFrom(m.at,m.turn,m.floor,ground),d,town.year??year);
    const all=[];for(const g of kit.finish().values()){const p=g.getAttribute('position');for(let i=0;i<p.count;i++)all.push(p.getX(i),p.getY(i),p.getZ(i))}
    const n=all.length/9,lim=(LIMIT[m.id]??MOST)[d];let worst=0,at='';for(const dir of dirs){const s=holes(all,dir);if(s>worst){worst=s;at=dir.join(',')}}
    const amiss=[n>lim?'triangles':'',worst>BACK[d]?'back':''].filter(Boolean).join('+');
    rows.push([year,m.id,d,n,lim,(worst*100).toFixed(2),at,amiss].join('\t'));}}
writeFileSync(out,rows.join('\n')+'\n');console.log(rows.length-1,'measured, amiss:');console.log(rows.filter((r,i)=>!i||!r.endsWith('\t')).join('\n'));
