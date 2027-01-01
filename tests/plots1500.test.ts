import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import type { House, Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { MeshKit } from '../lib/town/build.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { priorCalcadaPlots, priorCalcadaTown } from '../scripts/town/calcada.mjs';
import { overlapsPlot } from '../scripts/town/earlyPlots.mjs';
import { footOf, monumentFeet } from '../scripts/town/widths.mjs';
import { originalHouse, wallChanges } from '../scripts/town/medievalWalls.mjs';
import { manual, withdrawn as underCanons } from '../scripts/town/manual1500.mjs';
import { revisit, pavingChecks } from '../scripts/town/revisit1500.mjs';
import { details, beforeDetail } from '../scripts/town/details1500.mjs';
import { approach, crossCheck, streetBand } from '../scripts/town/entrances1500.mjs';
import { area } from '../scripts/town/outlines.mjs';
import { footprint, largestOverlap, matchesHalf, pairedStreet, samePlan, sharedArea } from '../scripts/town/plotCheck1500.mjs';

const file = (s: string) => new URL('../' + s, import.meta.url);
const read = (s: string) => readFileSync(file(s), 'utf8');
const data = (id: string) => file('public/' + id + '/town.json.gz');
const town = (id: string): Town => JSON.parse(gunzipSync(readFileSync(data(id))).toString());
const built = ['kingdom', 'y1500'].every(id => existsSync(data(id)));
const table = (id: string) => read('sites/catalog/facts/coimbra-1185-1500-' + id + '.tsv')
  .trimEnd().split(/\r?\n/).slice(1).map(s => s.split('\t'));

// The canons' houses over against the west front of the cathedral, given or confirmed in 1172, stand in 1185 where these two made-up plots had been (ticket 498).
// (`underCanons`: scripts/town/manual1500.mjs)

test('a contact on the edge of a concave lot is different from an overlap', () => {
  const shape = (outline: number[][]) => footprint({ outline });
  const a = shape([[0,0],[4,0],[4,1],[1,1],[1,4],[0,4]]);
  const b = shape([[1,1],[4,1],[4,4],[1,4]]);
  const c = shape([[0,0],[2,0],[2,2],[0,2]]);
  assert.equal(sharedArea(a, b), 0);
  assert.equal(sharedArea(a, c), 3);
});

test('reviewing the original 315 retains every link, frontage, doorway and residual warning', {skip:!built}, async () => {
  const first=table('315-before'), decisions=table('315');
  const before=town('kingdom'), now=town('y1500');
  const mapOf=(t:Town)=>new Map(t.houses.map(h=>[h.seed,h]));
  const a=mapOf(before), b=mapOf(now);
  const approaches=await Promise.all([before,now].map(async (t,i)=>approach(t,await groundOf(
    fileURLToPath(file('public/'+(i?'y1500':'kingdom')+'/dem/14')),1100))));
  const doc=read('sites/catalog/early-coimbra/medieval-plans.js');
  const map=JSON.parse(doc.slice(doc.indexOf('{'),doc.lastIndexOf('}')+1));
  const ids=new Set(first.map(r=>+r[2]));
  assert.equal(ids.size,315);
  // two of them lie under the canons' houses in 1185: there is nothing to compare
  for (const seed of underCanons) assert.ok(ids.delete(seed) && !a.has(seed),String(seed));
  assert.equal(decisions.length,ids.size);
  assert.deepEqual(new Set(decisions.map(r=>+r[1])),ids);
  for (const row of decisions) {
    const h=a.get(+row[1])!,g=b.get(+row[2])!;
    const source=first.find(r=>+r[2]===h.seed)!;
    assert.equal(+source[11],g.seed);
    assert.equal(row[4],source.at(-1));
    const mark=map.marks.find((m:{seed:number})=>m.seed===h.seed);
    assert.equal(mark.inspected.outcome,row[3]);
    assert.equal(mark.flags.join(' · '),row[5]);
    const item=manual.get(h.seed);
    const u=approaches[0](h,h,item?.streets[0]),v=approaches[1](g,h,item?.streets[1]);
    assert.ok(u.door && v.door, String(h.seed));
    const check=crossCheck(u,v);
    assert.equal(check.method,row[10]);
    assert.equal(row[5].includes('фасад'),!check.valid);
    assert.equal(row[5].includes('высота пола'),Math.abs(+(h.floor-g.floor).toFixed(2))>1.5);
    assert.equal(row[5].includes('контакт соседей'),Math.max(+row[30],+row[31])>.01);
    assert.equal(row[3]==='снято',!row[5]);
    assert.ok(row[7].length>0);
    if(row[3]==='согласуется с рельефом') {
      assert.equal(row[5],'высота пола');
      assert.ok(+row[27]<=.35);
    }
  }
});

test('adjusting shared walls does not grow the plots or push them into a third house', {skip:!built}, async () => {
  for (const id of ['kingdom','y1500']) {
    const scene=town(id);
    // Compare the shared-wall intervention in isolation. Calçada rear cuts
    // are a later operation and have their own live geometry tests.
    scene.houses=priorCalcadaPlots(scene.houses,scene.year);
    const ground=await groundOf(fileURLToPath(file('public/'+id+'/dem/14')));
    const originals=scene.houses.map(h=>originalHouse(h,scene.year));
    const old=originals.map(footprint), updated=scene.houses.map(footprint);
    const changed=new Set<number>();
    for (const [i,h] of scene.houses.entries()) {
      if (originals[i]===h) continue;
      if (h.plot1000) assert.deepEqual([scene.year,h.seed,h.plot1000.seed],[1185,1013730996,1013730996]);
      if (wallChanges.has(h.seed)) {
        const from=footOf(originals[i]), to=footOf(h);
        assert.deepEqual(to,wallChanges.get(h.seed).after);
        assert.ok(area(to)<0 && area(to)/area(from)>=.95);
        assert.ok(Math.abs(area(to))-sharedArea(old[i],updated[i])<.001);
        for (const [k,p] of from.entries()) {
          assert.ok(Math.hypot(p[0]-to[k][0],p[1]-to[k][1]) <= (k < 2 ? .12001 : .60001));
        }
        for (const [j,other] of scene.houses.entries()) if (i!==j) {
          assert.ok(sharedArea(updated[i],updated[j])<=sharedArea(old[i],old[j])+.00025,h.seed+' / '+other.seed);
        }
        changed.add(h.seed);
      }
      for (const level of [0,1,2] as const) {
        const kit=new MeshKit();
        buildHouse(kit,h,scene.year,level,ground);
        const geometries=kit.finish();
        assert.ok(geometries.size);
        for (const g of geometries.values()) {
          assert.ok(Number.isFinite(g.boundingSphere?.radius));
          g.dispose();
        }
      }
    }
    const canons=scene.monuments.find(m=>m.id==='casas-dos-conegos');
    assert.equal(!!canons,scene.year===1185);
    for (const seed of canons ? underCanons : []) {
      assert.ok(!scene.houses.some(h=>h.seed===seed),String(seed));
      const plot=footprint({outline:wallChanges.get(seed)!.after}), row=monumentFeet(canons!).map(outline=>footprint({outline}));
      assert.ok(row.reduce((n,r)=>n+sharedArea(plot,r),0)>area(wallChanges.get(seed)!.after)*-.25,String(seed));
    }
    assert.deepEqual(changed,new Set([...wallChanges.keys()].filter(seed=>!canons || !underCanons.has(seed))));
  }
});

test('manual cases keep their original keys, sources, measurements and unresolved warnings', {skip:!built}, async () => {
  const all=table('56-before'), prior=all.filter(r=>!underCanons.has(+r[1])), reviews=table('56');
  assert.equal(all.length,56);
  assert.equal(reviews.length,prior.length);
  const a=town('kingdom'),b=town('y1500');
  const dossier=read('sites/catalog/facts/coimbra-1185-1500-56.md');
  const approaches=await Promise.all([a,b].map(async (scene,k)=>approach(scene,await groundOf(
    fileURLToPath(file('public/'+(k?'y1500':'kingdom')+'/dem/14')),1100))));
  const groups=[a,b].map(t=>t.houses.map(footprint));
  const passed=[];
  for (const [j,r] of reviews.entries()) {
    const seed=+r[1], item=manual.get(seed);
    assert.ok(item);
    assert.deepEqual(r.slice(0,2),prior[j].slice(0,2));
    assert.equal(+r[0],item.n);
    assert.equal(r[4],item.flags);
    assert.equal(r[7],item.note);
    assert.equal(r[8],item.pages);
    assert.ok(dossier.includes('id="'+item.ref+'"') && dossier.includes(item.note));
    assert.equal(r.at(-1),'../early-coimbra/medieval.html#'+seed);
    const tests=[a,b].map((scene,k)=>{
      const h=scene.houses.find(o=>o.seed===seed)!;
      const fields=r.slice(10+9*k,19+9*k);
      assert.equal(+fields[2],h.floor);
      assert.equal(+fields[1],item.floors[k]);
      assert.equal(+fields[4],largestOverlap(h,groups[k]).area);
      const result=approaches[k](h,h,item.streets[k]);
      assert.ok(result.door && result.trace);
      assert.equal(result.trace.rays.length,3);
      assert.equal(result.trace.passage.length,3);
      if (r[9]==='изгиб' || r[9]==='стык улиц') {
        assert.ok(result.trace.angle<=20);
        for (const v of [...result.trace.rays,...result.trace.passage]) assert.ok(v!=null && v>=-.12 && v<=3);
      }
      return result;
    });
    if (r[9]==='изгиб') passed.push(item.n);
    assert.equal(crossCheck(tests[0],tests[1]).method,r[9]);
  }
  assert.deepEqual(passed,[1,7,14,15,22,24,25,33,34,43,44,48,50,54,55]);
  assert.deepEqual(reviews.filter(r=>r[9]==='стык улиц').map(r=>+r[0]),[5]);
  assert.deepEqual(reviews.filter(r=>r[6].includes('контакт соседей')),[]);
});

test('36 source reviews retain the old numbers and independently trace the whole approach in both dates', {skip:!built}, async()=>{
  const prior=table('36-before'), review=table('36');
  assert.equal(prior.length,36);
  assert.deepEqual(review.map(r=>r.slice(0,2)),prior.map(r=>r.slice(0,2)));
  // Four at first, seven in each of the next two surveys, then three and two.
  assert.deepEqual(review.filter(r=>!r[5]).map(r=>+r[0]),[5,7,10,14,22,27,28,33,34,35,36,37,39,40,41,43,45,48,50,51,52,54,55]);
  const dossier=read('sites/catalog/facts/coimbra-1185-1500-36.md');
  const late=town('y1500'), early=town('kingdom');
  const changes=new Set<number>();
  for (const [phase,scene] of [early,late].entries()) {
    const ground=await groundOf(fileURLToPath(file('public/'+(phase?'y1500':'kingdom')+'/dem/14')),1100);
    const check=approach(scene,ground), paving=pavingChecks(scene);
    assert.equal(paving.size,phase?11:9);
    for(const [j,row] of review.entries()) {
      const n=+row[0],seed=+row[1], item=manual.get(seed), data=revisit.get(seed);
      assert.ok(item && data);
      assert.equal(n,item.n);
      assert.equal(data.n,n);
      assert.equal(prior[j][5],'нужна проверка');
      assert.equal(row[3],prior[j][6]);
      assert.equal(row[7],item.note);
      assert.ok(dossier.includes('id="n'+n+'"') && dossier.includes(item.note));
      assert.equal(row.at(-1),'../early-coimbra/medieval.html#'+seed);
      const h=scene.houses.find(h=>h.seed===seed)!;
      const way=item.streets[phase];
      const u=check(h,h,way,data.angles[phase]);
      const t=u.trace!, walk=t.walk!;
      assert.ok(walk.path && walk.length>=.5 && walk.length<=8 && Number.isFinite(walk.delta));
      assert.deepEqual(walk.path[0],u.door);
      const part=row.slice(8+13*phase,21+13*phase);
      assert.equal(part[0],way);
      assert.equal(part[1],t.junction?.name??'');
      assert.equal(+part[5],walk.angle);
      assert.equal(+part[6],walk.length);
      assert.equal(+part[7],walk.delta);
      assert.equal(part[8],String(walk.grade??''));
      assert.deepEqual(part[9].split(' / ').map(p=>p.split(' ').map(Number)),walk.path);
      if (n===5) assert.ok(t.full && t.junction?.code==='rua-das-esteirinhas');
      if (n===33) assert.ok(t.full && way.startsWith('rua-visconde-da-luz-'));
      if (n===16 && !phase) assert.match(check(h,h,way,0).trace!.walk!.reason!,/134301285/);
      if ([8,9,12].includes(n)) {
        assert.ok(+row[34]<=.1 && +row[35]>.35);
        assert.equal(row[5],'высота пола');
      }
      for(const patch of paving.get(seed)??[]) {
        assert.ok(patch.before>0 && patch.after===0);
        assert.ok(part[10].split(' | ').includes(patch.street));
        changes.add(n);
      }
    }
  }
  assert.deepEqual([...changes].sort((a,b)=>a-b),[8,9,10,14,17,22,23,30,33,38,54,55]);
});

test('the 32 map comparisons retain their initial measurements and evidence in both years', {skip:!built}, async () => {
  const prior=table('32-before'), rows=table('32'), doc=read('sites/catalog/facts/coimbra-1185-1500-32.md');
  assert.equal(prior.length,32);
  assert.ok(prior.every(r=>r[4]==='нужна проверка'));
  assert.deepEqual(rows.map(r=>r.slice(0,2)),prior.map(r=>r.slice(0,2)));
  assert.deepEqual(rows.filter(r=>!r[5]).map(r=>+r[0]),[7,10,14,27,28,34,35,36,37,39,40,41,43,48,50,51,52,54,55]);
  assert.deepEqual(rows.filter(r=>r[4]==='согласуется с рельефом').map(r=>+r[0]),[1]);
  const trio=(values:(number|null)[])=>values.map(v=>v==null?'—':v.toFixed(2).replace('.',',')).join(' / ');
  for (const [phase,folder] of ['kingdom','y1500'].entries()) {
    // The archived rays refer to the former edge of the Calçada.
    const city: Town=priorCalcadaTown(town(folder)),ground=await groundOf(fileURLToPath(file('public/'+folder+'/dem/14')),1100);
    const check=approach(city,ground);
    for(const [j,row] of rows.entries()) {
      const n=+row[0], k=+row[1], h=city.houses.find(o=>o.seed===k)!;
      const item=manual.get(k), survey=revisit.get(k);
      assert.ok(item && survey?.survey);
      assert.equal(row[2],'догадка');
      assert.equal(row[3],prior[j][5]);
      assert.equal(row[6],survey.survey.source);
      assert.ok(doc.includes('id="n'+n+'"') && doc.includes(row[8]) && doc.includes('medieval.html#'+k+')'));
      assert.equal(row.at(-2),'coimbra-1185-1500-32.md#n'+n);
      const old=8+phase*13, current=9+phase*8;
      const street=item.streets[phase];
      const result=check(h,h,street,survey.angles[phase]).trace!;
      assert.ok(result.walk?.path);
      assert.deepEqual(row.slice(current,current+8),[prior[j][old],street,prior[j][old+2],
        trio(result.rays),trio(result.passage),String(result.walk.length),String(result.walk.grade??''),trio(result.walk.rise)]);
      if(!row[5].includes('фасад')) assert.ok(result.full);
    }
  }
});

test('no. 17: copying the first span of the later Rua da Louça would cut through the 1185 neighbour', {skip:!built}, () => {
  const early=town('kingdom'), late=town('y1500');
  const later=late.streets.find(s=>s.id==='rua-da-louca-1300')!;
  const neighbour=early.houses.find(h=>h.seed===2043559206)!;
  // Only test the rejected three-metre alignment, not other possible paths.
  const trial={...later,room:undefined,width:3,line:later.line.slice(0,2)};
  const band=footprint({outline:streetBand(trial,true)!});
  assert.equal(sharedArea(band,footprint(neighbour)).toFixed(2),'32.66');
  assert.equal(early.streets.some(s=>s.id===later.id),false);
});

test('archive comparisons preserve the 24 prior cases and both sets of measured distances', {skip:!built}, () => {
  const prior=table('24-before'), current=table('24'), survey=table('32');
  const doc=read('sites/catalog/facts/coimbra-1185-1500-24.md');
  assert.equal(prior.length,24);
  assert.deepEqual(current.map(r=>r.slice(0,2)),prior.map(r=>r.slice(0,2)));
  assert.deepEqual(current.filter(r=>!r[5]).map(r=>+r[0]),[10,14,27,28,34,35,36,37,39,40,41,48]);
  for(const [i,row] of current.entries()){
    const n=row[0], seed=row[1], rec=revisit.get(+seed)?.archive;
    const surveyed=survey.find(r=>r[1]===seed)!;
    assert.equal(prior[i][4],'нужна проверка');
    assert.equal(row[3],prior[i][5]);
    assert.deepEqual(row.slice(4,6),surveyed.slice(4,6));
    assert.deepEqual(row.slice(6,9),[rec.source,rec.change??'сохранено',rec.note]);
    assert.equal(row.at(-2),'coimbra-1185-1500-24.md#n'+n);
    assert.ok(doc.includes('id="n'+n+'"') && doc.includes(row[8]) && doc.includes('medieval.html#'+seed+')'));
    for(const k of [9,17]){
      assert.equal(row[k],prior[i][k+1]);
      assert.equal(row[k+2],prior[i][k+3]);
      assert.deepEqual(row.slice(k+3,k+8),surveyed.slice(k+3,k+8));
    }
  }
});

/** The relief was rebuilt under three doors (tickets 1070, 1081): their grade, per cent, and their three rises, m, in the column of 1185 (9) and of 1500 (17). Their distances and widths are the archive's.
 * Should a later building of the relief move them again, the place has to be looked at before new numbers are written here. */
const RELAID: Readonly<Record<string, Readonly<Record<number, readonly [grade: string, rises: string]>>>> = {
  23: { 9: ['16', '0,09 / 0,10 / 0,11'], 17: ['23', '0,09 / 0,08 / 0,07'] },
  46: { 9: ['40', '0,11 / 0,15 / 0,17'], 17: ['19', '0,33 / 0,35 / 0,37'] },
  47: { 9: ['36', '-0,01 / 0,04 / 0,09'], 17: ['21', '-0,18 / -0,13 / -0,07'] },
};
const sameWalk = (now: string[], then: string[], n: string, k: number) => assert.deepEqual(now, RELAID[n] ? [...then.slice(0,3), ...RELAID[n][k]] : then, n + ' / ' + k);

test('the 17 manuscript reviews retain their original distances across later corrections', {skip:!built}, () => {
  const prior=table('17-before'), current=table('17'), archived=table('24');
  const doc=read('sites/catalog/facts/coimbra-1185-1500-17.md');
  assert.equal(prior.length,17);
  assert.deepEqual(current.map(r=>+r[0]),[2,8,9,10,12,14,16,17,23,30,38,40,41,46,47,48,49]);
  assert.deepEqual(current.filter(r=>!r[5]).map(r=>+r[0]),[10,14,40,41,48]);
  for(const [i,row] of current.entries()){
    const n=row[0], seed=row[1], rec=revisit.get(+seed)?.deeds;
    const previous=prior[i], updated=archived.find(r=>r[1]===seed)!;
    assert.equal(previous[4],'нужна проверка');
    assert.deepEqual(row.slice(0,3),previous.slice(0,3));
    assert.deepEqual(row.slice(4,6),updated.slice(4,6));
    assert.deepEqual(row.slice(6,9),[rec.source,rec.change??'сохранено',rec.note]);
    assert.equal(row.at(-2),'coimbra-1185-1500-17.md#n'+n);
    assert.ok(doc.includes('id="n'+n+'"') && doc.includes(row[8]) && doc.includes('medieval.html#'+seed+')'));
    for(const k of [9,17]){
      assert.equal(row[k],previous[k+1]);
      assert.equal(row[k+2],previous[k+3]);
      assert.deepEqual(row.slice(k+3,k+8),updated.slice(k+3,k+8));
      // (38, 40, 41: the paving of 1500 is fitted to their rebuilt neighbours and lies up to five centimetres nearer or farther)
      const changed=['10','14','48'].includes(n) || (k===17 && ['16','38','40','41'].includes(n)) || (k===9 && ['40','41','46','47'].includes(n));
      assert.equal(row[k+2]!==row[k+3],changed);
      if(!changed && n!=='16') sameWalk(row.slice(k+3,k+8),previous.slice(k+3,k+8),n,k);
    }
  }
});

test('1857 review keeps the 14 prior records, two new matches and the adjacent detour', {skip:!built}, () => {
  const prior=table('14-before'), current=table('14'), earlier=table('17');
  const doc=read('sites/catalog/facts/coimbra-1185-1500-14.md');
  assert.equal(prior.length,14);
  assert.deepEqual(current.map(r=>+r[0]),[2,8,9,10,12,14,16,17,23,30,38,46,47,49]);
  assert.deepEqual(current.filter(r=>!r[5]).map(r=>+r[0]),[10,14]);
  for(const [i,row] of current.entries()){
    const n=row[0], seed=row[1], rec=revisit.get(+seed)?.plan1857;
    const prev=prior[i], updated=earlier.find(r=>r[1]===seed)!;
    assert.equal(prev[4],'нужна проверка');
    assert.deepEqual(row.slice(0,3),prev.slice(0,3));
    assert.deepEqual(row.slice(4,6),updated.slice(4,6));
    assert.deepEqual(row.slice(6,9),[rec.source,rec.change??'сохранено',rec.note]);
    assert.equal(row.at(-2),'coimbra-1185-1500-14.md#n'+n);
    assert.ok(doc.includes('id="n'+n+'"') && doc.includes(row[8]) && doc.includes('medieval.html#'+seed+')'));
    for(const k of [9,17]){
      assert.equal(row[k],prev[k+1]);
      assert.equal(row[k+2],prev[k+3]);
      assert.deepEqual(row.slice(k+3,k+8),updated.slice(k+3,k+8));
      assert.equal(row[k]!==row[k+1],n==='14' && k===17);
      if(!['10','14','16'].includes(n) && !(k===17 && n==='38')) sameWalk(row.slice(k+3,k+8),prev.slice(k+3,k+8),n,k);
    }
    if(n==='16') assert.deepEqual([row[14],row[22]],['3.4','4.5']);
    if(n==='14') assert.deepEqual([row[10],row[18]],['couraca-de-lisboa-1100','couraca-de-lisboa-1400']);
  }
});

test('both reconstructions keep the surveyed street polygons clear of houses and monument envelopes', {skip:!built}, () => {
  for(const folder of ['kingdom','y1500']) {
    const city=town(folder);
    const survey=city.streets.filter(s=>s.source.includes('coimbra-1185-1500-32.md'));
    const archive=city.streets.filter(s=>s.source.includes('coimbra-1185-1500-24.md'));
    assert.equal(survey.length,6);
    assert.equal(archive.length,city.year===1185?4:3);
    const deeds=city.streets.filter(s=>s.source.includes('coimbra-1185-1500-17.md'));
    assert.equal(deeds.length,city.year===1185?2:1);
    const changes=new Set([...survey,...archive,...deeds]);
    assert.equal(changes.size,10);
    const blocks=[...city.houses.map(footprint),...city.monuments.flatMap(m=>monumentFeet(m).map(outline=>footprint({outline,seed:m.id})))];
    for(const s of changes) {
      const poly=streetBand(s,true)!;
      const street=footprint({outline:poly});
      for (const b of blocks) assert.ok(sharedArea(street,b)<1e-7,s.id+' / '+b.seed);
      const room=s.room!;
      for(let i=0;i<room.length;i+=3) {
        assert.ok(i===0 || room[i]>room[i-3]);
        assert.ok(room[i+2]-room[i+1]>=.8);
      }
      const cross=(a:number[],b:number[],c:number[])=>(c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]);
      for(let i=0;i<poly.length;i++)for(let j=i+2;j<poly.length;j++) {
        const a=poly[i],b=poly[(i+1)%poly.length],c=poly[j],d=poly[(j+1)%poly.length];
        assert.ok(cross(a,b,c)*cross(a,b,d)>=0 || cross(c,d,a)*cross(c,d,b)>=0,s.id);
      }
    }
  }
});

test('manual corners only trim existing land and the four transferred entrances have a clear landing', {skip:!built}, () => {
  const found=new Set<string>(), cases=table('56-before');
  for (const id of ['kingdom','y1500']) {
    const city=town(id), year=city.year;
    const old=city.houses.map(h=>beforeDetail(h,year)), from=old.map(footprint), to=city.houses.map(footprint);
    for (const [i,h] of city.houses.entries()) {
      const key=year+'/'+h.seed, d=details.get(key);
      if (!d) continue;
      found.add(key);
      assert.notEqual(old[i],h);
      if (h.plot1000) {
        assert.deepEqual([d.key,year,h.seed],[45,1185,1013730996]);
        const other=to.find(t=>t.seed===1457093996)!;
        const overlap=sharedArea(from[i],other);
        assert.ok(overlap>.04991 && overlap<.04992);
        assert.ok(sharedArea(to[i],other)<1e-8);
      }
      assert.ok(!!manual.get(+cases[d.key-1][1]));
      const size=Math.abs(area(footOf(h))), ratio=size/Math.abs(area(footOf(old[i])));
      assert.ok(size-sharedArea(from[i],to[i])<.001);
      assert.ok(ratio>=(d.key===3 ? .92 : .95));
      for (let k=0;k<to.length;k++) if (i!==k) assert.ok(sharedArea(to[i],to[k])<=sharedArea(from[i],from[k])+.00025);
      if (h.medievalEntry==null) continue;
      const [p,q]=footOf(h), x=q[0]-p[0],z=q[1]-p[1],length=Math.hypot(x,z);
      const point=(u:number,v:number)=>[p[0]+((h.medievalEntry!+u)*x-v*z)/length,p[1]+((h.medievalEntry!+u)*z+v*x)/length];
      const landing=footprint({outline:[point(-.4,.01),point(.4,.01),point(.4,.9),point(-.4,.9)]});
      for (const other of to) if (other.seed!==h.seed) assert.ok(sharedArea(landing,other)<.001,key);
    }
  }
  assert.deepEqual(found,new Set(details.keys()));
});

test('each of the initial 627 keys has an outcome, and both halves are accounted for', { skip: !built }, () => {
  const a = town('kingdom'), b = town('y1500');
  // The archived comparison sheet predates the 1532 Tombo interpretation.
  b.houses = priorCalcadaPlots(b.houses,b.year);
  const first = new Map(a.houses.map(h => [h.seed, h]));
  const last = new Map(b.houses.map(h => [h.seed, h]));
  const source: House[] = JSON.parse(read('data/kingdom-reference.json')).houses;
  const baseline = source.filter(h => first.has(h.seed));
  // Of the 627 three lay under the canons' houses, which stand there now: both of `underCanons` and the one between them and the cathedral.
  const lost = [...underCanons, 1056952377];
  assert.ok(lost.every(seed => source.some(h => h.seed === seed) && !first.has(seed)));
  assert.equal(baseline.length, 627 - lost.length);
  const review = table('review'), audit = table('audit'), links = table('plots');
  assert.equal(review.length, first.size);
  assert.deepEqual(new Set(review.map(r => +r[1])), new Set(first.keys()));
  assert.equal(audit.length, baseline.length);
  assert.deepEqual(new Set(audit.map(r => +r[1])), new Set(baseline.map(h => h.seed)));
  const doc = read('sites/catalog/early-coimbra/medieval-plans.js');
  const sheet = JSON.parse(doc.slice(doc.indexOf('{'), doc.lastIndexOf('}') + 1));
  assert.deepEqual(sheet.plans.map((t: Town) => t.houses.length), [a.houses.length, b.houses.length]);
  const missing = audit.filter(row => !row[5]);
  assert.ok(missing.every(row => row[4] && row[4] !== 'ограничение участка или рельефа'));
  const quarry = b.quarters?.find(q => q.id === 'pedreira-1300' && q.built === 0);
  assert.ok(quarry);
  assert.deepEqual(sheet.quarry, quarry.outline);
  assert.deepEqual(new Set(sheet.marks.filter((m: {quarry?: boolean}) => m.quarry).map((m: {seed: number}) => m.seed)),
    new Set(missing.filter(row => row[4].includes('Педрейра')).map(row => +row[1])));
  assert.equal(last.size, b.houses.length);
  for (const wide of baseline) {
    const row = audit.find(r => +r[1] === wide.seed)!;
    const h = first.get(wide.seed)!;
    if (row[2]) {
      const mate = first.get(+row[2])!;
      const part = matchesHalf(h, wide, 1) ? 1 : 2;
      assert.ok(matchesHalf(h, wide, part) && matchesHalf(mate, wide, 3 - part));
    } else assert.ok(samePlan(originalHouse(h,1185), wide));
    if (row[5]) {
      const current = last.get(+row[5])!;
      assert.ok(samePlan(wide, originalHouse(current,1500)));
      if (!row[2]) assert.ok(samePlan(h, current));
    }
    else assert.ok(!last.has(wide.seed));
  }
  assert.equal(links.length, sheet.marks.reduce((n: number, m: {next: House[]}) => n + m.next.length, 0));
  for (const row of links) {
    const h = first.get(+row[2])!, g = last.get(+row[11])!;
    assert.equal(row[0], 'догадка');
    assert.ok(samePlan(h, g) || [1,2].some(part => matchesHalf(h, g, part) || matchesHalf(g, h, part)));
    assert.equal(+row[20], +(g.floor - h.floor).toFixed(2));
    assert.equal(row[23] === 'да', !!pairedStreet(h, [g], a.streets, b.streets));
  }
});

test('additional 1500 houses fit the earlier lot and the new street and render at every level', { skip: !built }, async () => {
  const a = town('kingdom'), b = town('y1500'), group = b.houses.map(footprint);
  const first = new Map(a.houses.map(h => [h.seed, h]));
  const parts = new Map<number, number[]>();
  const ground = await groundOf(fileURLToPath(file('public/y1500/dem/14')));
  for (const h of b.houses) if (h.plot1185) {
    const { seed, part, street } = h.plot1185, parent = first.get(seed)!;
    const pair = pairedStreet(parent, [h], a.streets, b.streets);
    assert.ok(pair && pair[0] === street);
    assert.ok(part ? matchesHalf(h, parent, part) : samePlan(h, parent));
    assert.ok(Math.abs(h.floor - parent.floor) <= 1.5 && h.floor - h.foot <= 4);
    const overlap = largestOverlap(h, group);
    if (overlap.area > .01) {
      // A sub-centimetre shared edge can amount to several hundredths of a
      // square metre. It must already be present on the same pair in 1185.
      const other = b.houses.find(g => g.seed === overlap.seed)!;
      assert.ok(samePlan(parent, h) && samePlan(first.get(other.seed), other));
      assert.ok(!overlapsPlot(footOf(h), footOf(other)), String(h.seed));
      assert.equal(overlap.area, largestOverlap(parent, [footprint(first.get(other.seed))]).area);
    }
    parts.set(seed, [...(parts.get(seed) ?? []), part]);
    for (const level of [0,1,2] as const) {
      const kit = new MeshKit();
      buildHouse(kit, h, 1500, level, ground);
      const meshes = kit.finish();
      assert.ok(meshes.size);
      if (h.kind === 'court' && level === 0) {
        assert.ok(meshes.has('earth'));
        assert.ok(!meshes.has('water'));
      }
      for (const g of meshes.values()) {
        assert.ok(Number.isFinite(g.boundingSphere?.radius));
        g.dispose();
      }
    }
  }
  assert.ok(parts.size > 0);
  for (const q of parts.values()) assert.deepEqual(q, q[0] === 0 ? [0] : [1, 2]);
});

test('the Calçada paving runs between the Portagem piers and the attached houses remain', {skip:!built}, () => {
  for (const id of ['y1500', 'y1570', 'y1660', 'y1777']) {
    const city = town(id), gate = city.monuments.find(m => m.kind === 'archHouse')!;
    const street = city.streets.find(s => s.id === 'rua-ferreira-borges-1392')!;
    const band = footprint({outline:streetBand(street,true)!});
    const jambs = monumentFeet(gate);
    assert.equal(jambs.length, 2);
    for (const outline of jambs) assert.ok(sharedArea(band, footprint({outline})) < 1e-7, id);
    if (city.year === 1500) {
      const row = city.houses.filter(h => h.at[0] > -310 && h.at[0] < -297 && h.at[1] > 172 && h.at[1] < 190);
      assert.equal(row.length, 6);
    }
  }
});
