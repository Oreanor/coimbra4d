// Independent slope check at actual doors. Run after solveMedieval, with the
// unedited dates from the TSV to prevent the next check accumulating offsets.
import { readFileSync,writeFileSync } from 'node:fs';
import { readTown } from './studyPlans.mjs';
import { drawnGround,groundOf } from './ground.mjs';
import { originalHouse, fitMedievalWalls, levelChanges, sampleWalls } from './medievalWalls.mjs';
import { footOf } from './widths.mjs';
import { doorOf,doorways } from '../../lib/town/houses.ts';
import { onFloor } from '../../lib/town/sameFloor.ts';
import { MeshKit } from '../../lib/town/build.ts';
import { lotsOf, readCity } from './bake.mjs';

const cases=readFileSync('sites/catalog/facts/coimbra-1185-1500-315-before.tsv','utf8').trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const result=[];
const cm=v=>Math.round(v*100)/100;
// The 315-case TSV predates the new relief. Keep the nine reviewed inputs
// separate from automatic selection. originalHouse alone would read "before"
// from the very record being checked, so reproduce the unadjusted lots too.
const file=new URL('../../data/medieval-levels.json',import.meta.url);
const levels=JSON.parse(readFileSync(file,'utf8'));
const reviewed=levels.filter(r=>r.source===1081);
const key=r=>r.year+'/'+r.seed;
const issues=[], verified=[];
const city=readCity();
if (reviewed.length!==9) issues.push('1081: expected 9 reviewed rows, got '+reviewed.length);
for (const r of reviewed) {
  if (levels.filter(s=>key(s)===key(r)).length!==1) issues.push(key(r)+': duplicate level');
  if (![1185,1500].includes(r.year)) issues.push(key(r)+': unknown year');
}
for (const [j,id] of ['kingdom','y1500'].entries()) {
  // The 1500 layout restores the previous date through originalHouse.
  if (j && issues.length) break;
  const town=readTown(id), year=j ? 1500 : 1185;
  if (town.year!==year) {
    issues.push(id+': expected '+year+', got '+town.year);
    break;
  }
  const ground=await groundOf('public/'+id+'/dem/14'), drawn=drawnGround(ground);
  const {lots}=lotsOf(city,year,ground), raw=new Map(lots.map(h=>[h.seed,h]));
  // Keep the later Calçada plans and their fitted entrances. Only restore
  // the input floor independently of any previous --write on this town.
  const original=town.houses.map(h=>{
    const prior=originalHouse(h,year), lot=raw.get(h.seed);
    return lot ? {...prior,floor:lot.floor} : prior;
  }), byId=new Map(original.map(h=>[h.seed,h]));
  const houses=new Map(fitMedievalWalls(original,year,ground,new Map()).map(h=>[h.seed,h]));
  for (const r of reviewed.filter(r=>r.year===year)) {
    const fail=reason=>issues.push(key(r)+': '+reason);
    const match=lots.filter(h=>h.seed===r.seed);
    const current=town.houses.filter(h=>h.seed===r.seed);
    if (match.length!==1 || current.length!==1 || !cases.some(row=>+row[j?11:2]===r.seed)) {
      fail('missing or duplicate house, or missing archival case'); continue;
    }
    const [base]=match;
    if (base.plot1000 || base.plot1185 || base.floor!==r.before || JSON.stringify(base.at)!==JSON.stringify(r.at)) {
      fail('lot changed: '+JSON.stringify([base.at,base.floor])); continue;
    }
    const [h]=fitMedievalWalls(match,year,ground);
    const delta=r.floor-base.floor;
    if (!onFloor(current[0],h.floor) || Math.abs(delta)>1.45 || Math.abs(delta)<.01 || r.floor<base.foot-.15 ||
        (delta<0 && Math.max(...h.land.flat())>2.7*h.floors-.6) ||
        JSON.stringify(footOf(current[0]))!==JSON.stringify(footOf(h))) {
      fail('unexpected level or plan, rebuild and review'); continue;
    }
    const doors=g=>doorways(new MeshKit(),g,year,ground).filter(d=>d.front && d.steps);
    const [door,...others]=doors(h), visible=doors(current[0]);
    // House matching allows a small shift. The reviewed threshold itself
    // must still sit exactly on both floors and at the recorded elevation.
    if (!door || others.length || visible.length!==1 || door.x!==visible[0].x || door.z!==visible[0].z ||
        door.y!==h.floor || visible[0].y!==current[0].floor ||
        door.y!==visible[0].y || door.steps.rest>.45 || visible[0].steps.rest>.45 ||
        cm(drawn(door.x,door.z)+.12)!==r.floor || door.y!==r.floor) {
      fail('door or ground changed'); continue;
    }
    verified.push(r);
  }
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
for (const r of verified) if (result.some(s=>key(s)===key(r))) issues.push(key(r)+': automatic level conflicts with review');
if (!issues.length) console.log('automatic',result.length,'verified 1081',verified.length);
if (issues.length) {
  for (const issue of issues) console.error(issue);
  process.exitCode=1;
} else if (process.argv.includes('--write')) {
  writeFileSync(file,'[\n'+[...result,...verified].map(c=>JSON.stringify(c)).join(',\n')+'\n]\n');
}
