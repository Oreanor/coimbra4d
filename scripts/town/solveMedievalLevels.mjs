// Independent slope check at actual doors. Run after solveMedieval, with the
// unedited dates from the TSV to prevent the next check accumulating offsets.
import { readFileSync,writeFileSync } from 'node:fs';
import { readTown } from './studyPlans.mjs';
import { drawnGround,groundOf } from './ground.mjs';
import { originalHouse, fitMedievalWalls, levelChanges, sampleWalls } from './medievalWalls.mjs';
import { footOf } from './widths.mjs';
import { doorOf,doorways } from '../../lib/town/houses.ts';
import { MeshKit } from '../../lib/town/build.ts';

const cases=readFileSync('sites/catalog/facts/coimbra-1185-1500-315-before.tsv','utf8').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const result=[];
const cm=v=>Math.round(v*100)/100;
for (const [j,id] of ['kingdom','y1500'].entries()) {
  const town=readTown(id), year=town.year, ground=await groundOf('public/'+id+'/dem/14'), drawn=drawnGround(ground);
  const original=town.houses.map(h=>originalHouse(h,year)), byId=new Map(original.map(h=>[h.seed,h]));
  const houses=new Map(fitMedievalWalls(original,year,ground,new Map()).map(h=>[h.seed,h]));
  const seen=new Set();
  for (const row of cases) {
    const seed=+row[j?11:2], base=byId.get(seed), h=houses.get(seed);
    if (!base || base.floor!==+row[j?19:10] || base.plot1000 || seen.has(seed)) continue;
    seen.add(seed);
    const [p,q]=footOf(h), x=q[0]-p[0], z=q[1]-p[1], l=Math.hypot(x,z);
    const t=.5+doorOf(h,year,l)/l;
    const floorAt=drawn(p[0]+x*t-z/l*.5,p[1]+z*t+x/l*.5);
    const entries=g=>doorways(new MeshKit(),g,year,ground).filter(d=>d.front&&d.steps);
    const usable=d=>d.y-drawn(d.x,d.z)>=-.20 && d.y-drawn(d.x,d.z)<=.95 && d.steps.rest<=.45;
    const old=entries(sampleWalls(h,drawn));
    if (old.some(usable) && h.floor-floorAt>=-.2 && h.floor-floorAt<=.95) {
      const previous=levelChanges.get(year+'/'+seed);
      if (!entries(h).some(usable) || (previous && previous.floor===previous.before && previous.floor===h.floor))
        result.push({year,seed,at:base.at,before:h.floor,floor:h.floor});
      continue;
    }
    const trials=[...old.map(d=>drawn(d.x,d.z)),floorAt];
    const options=[];
    for(const level of trials) {
      const floor=cm(level+.12), change=floor-h.floor;
      if (Math.abs(change)>1.45 || Math.abs(change)<.01 || floor<h.foot-.15) continue;
      const updated=sampleWalls({...h,floor},drawn);
      if (!entries(updated).some(usable)) continue;
      if (change<0 && Math.max(...updated.land.flat()) > 2.7*h.floors-.6) continue;
      if (h.plot1185 && (Math.abs(floor-row[10])>1.5 || floor-h.foot>4)) continue;
      options.push(floor);
    }
    options.sort((a,b)=>Math.abs(a-h.floor)-Math.abs(b-h.floor));
    if (options.length) result.push({year,seed,at:base.at,before:h.floor,floor:options[0]});
    else console.log('retained',year,seed,h.floor,cm(floorAt));
  }
}
console.log('changes',result.length);
if (process.argv.includes('--write')) writeFileSync('data/medieval-levels.json','[\n'+result.map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');
