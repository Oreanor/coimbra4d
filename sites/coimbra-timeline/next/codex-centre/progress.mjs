// Run from the project root after list.mjs and a staged bake of today (see README).
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import { makeAudit } from './audit.mjs';
import { present } from '../../../../scripts/town/present.mjs';
import { clearedSite, readCentre } from '../../../../scripts/town/seen.mjs';
import { readOutlines, middle, inside } from '../../../../scripts/town/outlines.mjs';
import { outlineSeed } from '../../../../scripts/town/plots.mjs';
import { openings, buildHouse, doorways, doorOf, facadeMaterials } from '../../../../lib/town/houses.ts';
import { MeshKit } from '../../../../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../../../../lib/town/palette.ts';

const here = name => new URL(name, import.meta.url);
const json = file => JSON.parse(readFileSync(file, 'utf8'));
const read = file => JSON.parse(gunzipSync(readFileSync(file)));
// A trial bake is looked at while it is newer than the published town. After each build of public/today run this without one.
const trial = 'tmp/centre-preview/today/town.json.gz', published = 'public/today/town.json.gz';
const saved = file => existsSync(file) ? statSync(file).mtimeMs : 0;
const stage = process.argv.find(a => a.startsWith('--town='))?.slice(7) ?? (saved(trial) > saved(published) ? trial : published);
console.log('Сверяю со сборкой ' + stage);
const start = 'tmp/centre-start/town.json.gz';
const town = present(read(stage)), outlines = readOutlines(), rows = readCentre();
const index = t => new Map(t.houses.map(h => [h.seed, h]));
const baseline = here('before.json');
const prior = index(existsSync(start) ? read(start) : json(baseline));
// A plot absent from the first bake can still have an unmodified, dated baseline.
const later = json(here('later-baseline.json')).houses;
for (const h of later) if (!prior.has(h.seed)) prior.set(h.seed,h);
const preview = index(town);
const streets = json(here('houses.json')), all = streets.flatMap(s=>s.houses);
const original = existsSync('tmp/centre-start/houses.json') ? json('tmp/centre-start/houses.json').flatMap(s=>s.houses) : all;
// The street index is regenerated from the shared outlines. Keep the original survey keys
// distinct from the current map centre of an unvisited plot. Never migrate an observation.
const revisions = json(here('outline-changes.json'));
const originalByNo = new Map(original.map(h=>[h.no,h]));
const changes = [];
for (const h of all) {
  const centre = outlines[h.no]?.m.map(x=>Math.round(x*10)/10);
  assert.deepEqual(h.at,centre,'Street index is out of date for '+h.no);
  const at = originalByNo.get(h.no)?.at;
  assert.ok(at,'Unknown plot '+h.no);
  if (at.every((v,i)=>h.at[i]===v)) continue;
  const change = revisions.find(r=>r.no===h.no);
  assert.ok(change,'Check revised outline '+h.no);
  assert.deepEqual([at,h.at],[change.from,change.to],'Unexpected change of location '+h.no);
  if (h.state!=='todo') {
    // A survey of an individually modelled wall on the NEW plot is valid
    // on its own. Never carry the old outline, note or counts across.
    const seed=outlineSeed(outlines[h.no].m);
    assert.ok(h.state==='codex' && preview.get(seed)?.streetWalls && !prior.has(seed)
      && !rows.some(r=>r.no===h.no),'Reconcile revised outline before attaching observations to '+h.no);
  }
  changes.push(change);
}
const referenceAt = new Map(changes.map(r=>[r.no,r.from]));
assert.deepEqual(all.map(h=>[h.no,referenceAt.get(h.no)??h.at]).sort(),original.map(h=>[h.no,h.at]).sort(),'The house numbers or locations changed');
const matches = (h, at) => h?.outline && Math.hypot(...middle(h.outline).map((v,i) => v - at[i])) < 4;
// Start corners change when another side is chosen as the street front.
// Compare both sets of vertices, independent of the order of the ring.
const errorFrom = (a,b) => Math.max(...a.map(([x,z])=>Math.min(...b.map(([u,v])=>Math.hypot(x-u,z-v)))));
const footprintError = (a,b) => Math.max(errorFrom(a,b),errorFrom(b,a));
const picked = new Map(), pending = [], kit = new MeshKit();
const checkedOpenings={rows:0,entries:0,shops:0,side:0,partial:0,partialDoors:0,partialShops:0};
const replaced = new Map();
// Later work may take a model further than the note of the survey: a roof by the laser, another shop. One such house must not
// stop the count of all the others. It is told below and in the report, and its visit is judged by its own stamp (audit.mjs).
const departed = new Map();
for (const r of rows) try {
  const o = outlines[r.no], seed = outlineSeed(o.m), h = preview.get(seed);
  assert.ok(Math.hypot(o.m[0]-r.at[0], o.m[1]-r.at[1]) < 0.3, 'check outline ' + r.no);
  assert.deepEqual(r.at,original.find(o=>o.no===r.no)?.at,'number or location ' + r.no);
  if (!h) {
    const named = town.monuments.find(m=>m.outline?.length && inside(m.outline,...r.at));
    if (named) { replaced.set(r.no,{r,id:named.id}); continue; }
  }
  if (r.restoredBuilding) assert.ok(!prior.has(seed) && h && r.view && r.sideView && r.view!==r.sideView, 'check new volume '+r.no);
  if (!matches(h,r.at) || (!r.restoredBuilding && !matches(prior.get(seed),r.at))) { pending.push(r.no); continue; }
  if (r.front && h.front?.from !== 2026) { pending.push(r.no); continue; }
  if (r.front) assert.deepEqual(h.front, {...r.front,from:2026}, 'stale preview ' + r.no);
  assert.ok(Object.values(r.floors).includes(h.floors), 'floor ' + r.no);
  const sides = openings(kit,h,2026);
  // A corner clipped by an adjoining monument can renumber the edges of
  // the retained outline. A wall present in both plans must stay the front.
  if(r.edge!=null && r.front && o.ring.length!==h.outline.length && !r.laneInset){
    const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.08;
    const i=h.outline.findIndex((a,k)=>same(a,o.ring[r.edge]) &&
      same(h.outline[(k+1)%h.outline.length],o.ring[(r.edge+1)%o.ring.length]));
    if(i>=0)assert.equal(i,0,'surveyed edge after clipping '+r.no);
  }
  for(const [level,bays] of Object.entries(r.front?.bayDetails??{})){
    const row=sides[0].floors[+level-1];
    for(const [k,spec] of Object.entries(bays)){
      const cells=r.front.rows?.[+level-2];
      const index=cells ? cells.slice(0,+k-1).replace(/q+/g,'q').replaceAll('-','').length : +k-1;
      const pane=row[index];
      assert.deepEqual(pane?.bayDetail,spec,'bay detail '+r.no+' / '+level+' / '+k);
      if(spec.grid)assert.deepEqual(pane.grid,spec.grid,'local grid '+r.no);
      if(spec.curvedRail)assert.ok(pane.balcony && !pane.flush,'bowed rail '+r.no);
      if(spec.width)assert.ok(Math.abs(2*pane.half-spec.width)<.005,'bay width '+r.no+' / '+k);
    }
  }
  if (r.front?.cornerPassage) {
    for(const rise of [0,.72,-.72]) {
      const facade=rise ? openings(kit,{...h,land:h.outline.map((_,i)=>i%2 ? rise : -rise)},2026) : sides;
      for(const side of [facade[0],facade.at(r.front.cornerPassage.end==='left' ? -1 : 1)])
        assert.deepEqual(side.floors[0].filter(o=>o.through).map(o=>o.pane),['dark'],'open corner '+r.no+' / '+rise);
    }
  }
  // A return may disappear behind a projecting neighbour. Only the visible
  // span has a measured sequence. Never count the generated remainder.
  const visible=(side,face,level)=>{
    if (!face.span) return side.floors[level];
    const [a,b]=face.span, [p,q]=side.free ?? [-side.l/2,side.l/2];
    assert.ok(0<=a && a<b && b<=1,'side span '+r.no);
    return side.floors[level].filter(o=>o.u>=p+(q-p)*a && o.u<p+(q-p)*b);
  };
  // A house of several volumes lists the walls of each volume in turn. Find the one on this edge of the plot.
  const parts=h.front?.profile?.parts, wallAt=edge=>{
    if (!parts || sides.length!==parts.reduce((n,p)=>n+p.edges.length,0)) return sides[edge];
    const own=parts.flatMap(p=>p.edges).map((e,k)=>e===edge ? sides[k] : null).filter(Boolean);
    return own.find(s=>s.floors.length) ?? own[0];
  };
  // Counts alone miss a threshold converted to a small window on a slope.
  for (const [edge,face] of Object.entries({0:r.front,...r.front?.sides,...(r.front?.reverse?.alignUpper ? {[r.front.reverse.edge]:r.front.reverse} : {})})) {
    if (!face) continue;
    const side=wallAt(Number(edge));
    if(face.mergeBase || face.alignUpper) {
      // Floors over the stairs line up with the square regardless of shop height.
      const higher=side.levels.slice(1), fromSquare=sides[0].levels.slice(-higher.length);
      assert.ok(higher.every((y,i)=>Math.abs(y-fromSquare[i])<.001),'common courses '+r.no+' / '+edge);
      const base=side.floors[0], row=base.filter(o=>o.shopfront?.landing);
      if(row.length===base.length && row.length>1)
        assert.ok(row.every(o=>Math.abs(o.y0-row[0].y0)<.001),'continuous stone step '+r.no);
      if(face.mergeBase) {
        const doors=base.filter(o=>o.shopfront?.openBay);
        for(const o of doors) assert.ok(o.raisedEntry && o.y1>o.y0+1.85,'stair door '+r.no);
        for(const o of base.filter(o=>o.shopfront?.topWindow))
          assert.ok(o.y1>o.y0+2.35 && o.rise>0,'window above stair door '+r.no);
      }
    }
    for (const [k,spec] of Object.entries(face.shopfronts ?? {})) {
      const row=face.ground ?? face.partialGround?.ground, n=Number(k)-1;
      const bays=face.partialGround ? side.floors[0].filter(o=>o.u>side.l*(face.partialGround.span[0]-.5) && o.u<side.l*(face.partialGround.span[1]-.5)) : visible(side,face,0);
      const opening=bays[row.slice(0,n).replaceAll('-','').length];
      assert.deepEqual(opening?.shopfront,spec,'shopfront '+r.no+' / '+edge+' / '+k);
      if (spec.sidelight || spec.step || spec.leaf || spec.openBay) assert.equal(opening.pane,'door','shop door '+r.no);
      if (spec.doorSpan) {
        const [start,end]=spec.doorSpan;
        assert.ok(start>=0 && start<end && end<=1 && (spec.leaf==='glass' || spec.leaf==='glassPair' || spec.openBay),'shop leaf '+r.no);
        if (spec.splayed) assert.ok(start>0 && end<1,'splayed shop sides '+r.no);
        if (+edge===0 && opening===bays.find(o=>o.pedestrian)) {
          const leaf=opening.u+(start+end-1)*opening.half;
          assert.ok(Math.abs(doorOf(h,2026,side.l)-leaf)<.001,'threshold centre '+r.no);
        }
      }
      if (spec.apron) assert.notEqual(opening.pane,'door','display apron '+r.no);
      if (spec.glassGrid) {
        assert.ok(spec.glassGrid.every(v=>Number.isInteger(v) && v>0),'ground grid '+r.no);
        if(row[n]==='p') assert.ok(opening.pane==='plain' && opening.y0>0,'raised pane '+r.no);
      }
      if(spec.twistedArch) assert.ok(opening.rise>0 && opening.pane==='door','carved portal '+r.no);
      if(spec.doorSpan && spec.leaf==='glassPair') {
        assert.ok((spec.doorSpan[1]-spec.doorSpan[0])*2*opening.half>1,'double glass leaf '+r.no);
        if(face.entryWidths?.[k]) assert.ok(Math.abs(2*opening.half-face.entryWidths[k])<.001,'full glass frontage '+r.no);
      }
      if (spec.step) assert.ok(opening.raisedEntry,'step '+r.no);
      if (spec.portico) assert.ok(opening.pane==='door' && opening.y1>opening.y0+1.85 && !opening.rise,'portico '+r.no);
      if (spec.angledDisplay) assert.ok(opening.pane==='shop' && opening.recess>0 && spec.display,'bevel '+r.no);
      if (spec.awningSpan) assert.ok(spec.awningSpan[0]>=0 && spec.awningSpan[1]<=1 && spec.awningSpan[1]>spec.awningSpan[0] && opening.awning,'awning '+r.no);
      if (spec.foldedSides) assert.ok(spec.openBay && opening.pane==='door' && opening.shopfront?.foldedSides,'folded door '+r.no);
      if (spec.rampSide) assert.ok(opening.pane==='door' && opening.raisedEntry && opening.half>1,
        'split ramp and steps '+r.no);
      if (spec.forkedLintel) assert.ok(!opening.rise && side.levels[1]-opening.y1>.54,'lintel '+r.no);
      if (face.entryHeads?.[n]==='a') assert.ok(opening.rise>0,'segmental head '+r.no);
      if (spec.transom && face.entryHeights?.[+k])
        assert.ok(opening.y1+(opening.rise??0)>=face.entryHeights[+k]-.01,'transom clipped '+r.no+' / '+edge);
    }
    for (const [level,grid] of Object.entries(face.paneGrid ?? {})) {
      const panes=visible(side,face,+level-1).filter(o=>o.pane==='casement'||o.pane==='sash');
      assert.ok(panes.length,'glazed openings '+r.no);
      for(const o of panes) assert.deepEqual(o.grid,grid,'window divisions '+r.no);
    }
    for (const [level,row] of [face.ground,...face.rows??[]].entries()) {
      if (!row) continue;
      const actual=visible(side,face,level);
      const expected=[...row.replace(/q+/g,'q').replaceAll('-','')];
      const tag='observed '+r.no+' / edge '+edge+' / level '+level;
      assert.equal(actual?.length,expected.length,tag);
      checkedOpenings.rows++;
      for (const [i,code] of expected.entries()) {
        const opening=actual[i], label=tag+' / bay '+(i+1)+' ('+code+')';
        if ('wi'.includes(code)) assert.ok(['sash','plain','casement'].includes(opening.pane),label);
        if (level>0) {
          if ('sbjc'.includes(code)) assert.ok(opening.balcony,label);
          continue;
        }
        if ('dgGA'.includes(code)) {
          assert.equal(opening.pane,'door',label);
          if ('gG'.includes(code)) assert.ok(opening.blind,label);
          if (code==='A') assert.ok(opening.transom,label);
          checkedOpenings.entries++;
        }
        if (code==='s') {
          assert.equal(opening.pane,'shop',label);
          checkedOpenings.shops++;
        }
        if (code==='P') assert.equal(opening.pane,'dark',label);
        if (edge!=='0' && 'dgGAs'.includes(code)) checkedOpenings.side++;
      }
    }
  }
  if (r.front?.setbackPath) {
    // The lower street must stop at the terrace even when an upper wall
    // elsewhere on the same plot has three more floors of windows.
    const path = r.front.setbackPath, first = h.floors - (r.front.setbackLevels ?? 1);
    assert.ok(first>0 && first<h.floors && path.length>=3 && new Set(path).size===path.length, 'upper floors '+r.no);
    assert.ok(path.every(k=>h.outline[k]),'upper corners '+r.no);
    for (const [k,s] of sides.entries()) if (!path.includes(k))
      assert.equal(s.floors.slice(first).flat().length,0,'openings above terrace '+r.no+' / '+k);
    if (r.front.bayParapets) assert.equal(sides[0].floors[first-1].filter(o=>o.recess).length,
      r.front.rows[first-2].split('r').length-1,'recessed windows '+r.no);
  }
  if (r.front?.retained === 'level') {
    // Keep side indices even when only the front and a return survive.
    const walls = new Set([0,...Object.keys(r.front.sides ?? {}).map(Number)]);
    for (const [k,s] of sides.entries()) if (!walls.has(k)) assert.equal(s.floors.length,0,'demolished wall '+r.no);
    if ([r.front,...Object.values(r.front.sides ?? {})].every(f=>/^[Xy-]+$/.test(f.ground)))
      assert.equal(doorways(kit,h,2026).length,0,'bricked doorway '+r.no);
  }
  if (/[fF]/.test(r.front?.entryHeads ?? '')) {
    const entry = sides[0].floors[0];
    assert.ok(entry.some(o=>o.fanlight && !o.rise),'rectangular fanlight '+r.no);
    if (r.front.entryHeads.includes('F')) assert.ok(entry.some(o=>o.fanlight && !o.hood),'uncovered fanlight '+r.no);
  }
  // Keep the counted gallery bays when shop walls step back at a corner.
  const survey = r.front;
  if (survey?.partialWindows) {
    for (const {edge,level,span:[a,b],count,frame} of survey.partialWindows) {
      const wall=sides[edge], row=wall.floors[level-1];
      assert.ok(level>=2 && a>=0 && a<b && b<=1 && count>0 && row,'visible interval '+r.no);
      const found=row.filter(o=>o.u>(a-.5)*wall.l && o.u<(b-.5)*wall.l);
      assert.equal(found.length,count,'partly hidden windows '+r.no);
      assert.ok(found.every(o=>o.pane==='casement' && o.frame===frame),'window finish '+r.no);
      const raw=structuredClone(h);
      delete raw.front.partialWindows;
      assert.deepEqual(wall.floors[0],openings(kit,raw,2026)[edge].floors[0],'unseen ground row '+r.no);
    }
  }
  if (survey?.shapedEnd?.trim) {
    const glass = (row,detail) => {
      const mesh=new MeshKit(), copy=structuredClone(h);
      copy.front.shapedEnd.row=row;
      buildHouse(mesh,copy,2026,detail);
      return mesh.parts.get('glass')?.length??0;
    };
    const {row}=survey.shapedEnd;
    for (const detail of [0,1]) {
      const all=glass(row,detail);
      for (let k=0;k<row.length;k++) if (row[k]!=='-')
        assert.ok(all>glass(row.slice(0,k)+'-'+row.slice(k+1),detail),'light below slope '+r.no+' / '+k);
    }
  }
  if (survey?.yardGate) {
    const {corner,end}=survey.yardGate, p=h.outline[corner];
    assert.ok(p && Math.hypot(end[0]-p[0],end[1]-p[1])>.9,'gate span '+r.no);
    assert.ok(outlines.some(o=>o.ring.some(q=>q[0]===end[0]&&q[1]===end[1])),'opposite gate post '+r.no);
  }
  if (survey?.ground?.includes('i')) {
    const guards=sides[0].floors[0].filter(o=>o.guard && o.sill && !o.balcony && o.y0>0);
    assert.equal(guards.length,survey.ground.split('i').length-1,'ground guard '+r.no);
  }
  if (survey?.ground?.includes('X') && survey.entryHeads?.includes('o')) {
    const count=[...survey.ground].filter((v,k)=>v==='X' && survey.entryHeads[k]==='o').length;
    assert.equal(sides[0].floors[0].filter(o=>o.blind && o.rise>.45 && o.pane==='shutter').length,count,'filled round arch '+r.no);
  }
  if (survey?.roundLights?.some(light=>light.length>3)) {
    const glass = front => {
      const m = new MeshKit();
      buildHouse(m,{...h,front},2026,0);
      return m.parts.get('glass')?.length??0;
    };
    const seen = glass(h.front);
    for (const [j,light] of survey.roundLights.entries()) if (light.length>3) {
      const rest=h.front.roundLights.filter((_,k)=>k!==j);
      assert.ok(seen>glass({...h.front,roundLights:rest}),'invisible round light '+r.no+' / '+j);
    }
  }
  for(const [k,wall] of Object.entries(survey?.sides ?? {})) if(wall.tallWing) {
    const {side,split,floors}=wall.tallWing;
    const elevation=sides[Number(k)], axis=(split-.5)*elevation.l;
    const inWing=o=>(o.u<axis)===(side==='left');
    assert.ok(split>0 && split<1 && floors>1 && floors<wall.floors,'wing dimensions '+r.no);
    assert.ok(elevation.floors.slice(floors).flat().every(o=>!inWing(o)),'extra row on tall wing '+r.no);
    const plain=structuredClone(h);
    delete plain.front.sides[k].tallWing;
    const ordinary=openings(new MeshKit(),plain,2026)[Number(k)];
    for(const [i,row] of elevation.floors.entries()) if(i>0) {
      assert.equal(row.length,ordinary.floors[i].length,'split cuts a window '+r.no);
      for(const [j,o] of row.entries()) {
        const shift=o.y0-ordinary.floors[i][j].y0;
        assert.ok(inWing(o) ? shift>.01 : Math.abs(shift)<.001,'wing storey offset '+r.no);
      }
    }
  }
  if (survey?.pairedDoors || survey?.balconyPlants?.some(a=>a[2]==='sill')) {
    for (const [k,front] of Object.entries({0:survey,...survey.sides})) {
      if (!front.pairedDoors?.length) continue;
      assert.equal(sides[Number(k)].floors[0].filter(o=>o.glazed && o.half>.75).length,front.pairedDoors.length,'double door '+r.no);
    }
    const boxes=survey.balconyPlants?.filter(a=>a[2]==='sill')??[];
    if (boxes.length) {
      const plants=new MeshKit();
      buildHouse(plants,h,2026,0);
      assert.ok((plants.parts.get('bedEarth')?.length??0)>=36*boxes.length,'window boxes '+r.no);
    }
  }
  if (survey?.raisedBase) {
    const bays=sides[0].floors[0];
    assert.equal(bays.length,survey.ground.replaceAll('-','').length,'raised floor '+r.no);
    if (survey.vents) assert.equal(survey.vents.length,bays.length,'basement pattern '+r.no);
    for(const [k,o] of bays.entries()) {
      if (survey.ground[k]==='d') assert.ok(o.raisedEntry && o.y0===survey.raisedBase,'landing '+r.no+' / '+k);
      if (survey.vents?.[k]) assert.ok(!o.raisedEntry && o.y0>survey.raisedBase,'basement light '+r.no+' / '+k);
    }
    const entrances=doorways(new MeshKit(),h,2026).filter(d=>d.front);
    assert.equal(entrances.length,survey.ground.split('d').length-1,'stairs '+r.no);
    for (const d of entrances) assert.ok(d.steps && d.steps.out>.34,'missing flight '+r.no);
  }
  // Each optional feature has to affect the detailed mesh, even when it only changes a material.
  // A second test changes only the synthetic pavement. It is not a site
  // measurement. The visible door must stay on the same side of its glass.
  for (const [k,face] of Object.entries({0:survey,...survey?.sides})) {
    if (!face?.shopfronts) continue;
    const sequence=wall=>wall.floors[0].filter(o=>o.shopfront).map(o=>[o.pane,o.shopfront.sidelight,o.u]);
    for (const grade of [-.95,.72]) {
      const probe={...h,land:h.outline.map((_,j)=>j===1?-grade/2:grade)};
      const wall=openings(kit,probe,2026)[+k];
      assert.deepEqual(sequence(wall),sequence(sides[+k]),'glazed opening on slope '+r.no+' / '+k);
    }
  }
  // A swapped radius and elevation in a turned profile puts the pot or
  // columns near altitude zero, far below their supporting pavement or slab.
  if (survey?.balconyPlants?.some(a=>a[2]==='pot') || sides.some(s=>s.floors.some(row=>row.some(o=>o.canopy)))) {
    for (const detail of [0,1,2]) {
      const probe=new MeshKit();
      buildHouse(probe,h,2026,detail);
      for (const data of probe.parts.values()) for (let k=1;k<data.length;k+=6)
        assert.ok(data[k]>=h.foot-4 && Number.isFinite(data[k]),'structure below the pavement '+r.no+' / '+detail);
    }
  }
  for (const [level,before,after] of survey?.wrapRails ?? []) {
    assert.equal((before+1)%sides.length,after,'adjoining balcony walls '+r.no);
    assert.ok(sides[before].floors[level-1].some(o=>o.turnRail==='end'),'start of return '+r.no);
    assert.ok(sides[after].floors[level-1].some(o=>o.turnRail==='start'),'end of return '+r.no);
  }
  if (survey?.partialGround) {
    const {span:[a,b],ground}=survey.partialGround;
    assert.ok(!survey.ground && a>=0 && a<b && b<=1,'partial ground '+r.no);
    const [[x,z],[u,v]]=h.outline, width=Math.hypot(u-x,v-z);
    const selected=sides[0].floors[0].filter(o=>o.u>(a-.5)*width && o.u<(b-.5)*width);
    if (survey.partialGround.leftCount != null) assert.equal(sides[0].floors[0].filter(o=>o.u<(a-.5)*width).length,survey.partialGround.leftCount,'openings left of the surveyed shop '+r.no);
    assert.deepEqual(selected.map(o=>o.pane),[...ground.replaceAll('-','')].map(c=>({d:'door',s:'shop',p:'plain',w:survey.pane??'sash'})[c]),'visible shop sequence '+r.no);
    assert.ok(selected.every(o=>o.u-o.half>=(a-.5)*width && o.u+o.half<=(b-.5)*width),'visible span '+r.no);
    checkedOpenings.partial++;
    checkedOpenings.partialDoors+=selected.filter(o=>o.pane==='door').length;
    checkedOpenings.partialShops+=selected.filter(o=>o.pane==='shop').length;
  }
  for(const [i,row] of (survey?.rows??[]).entries()) {
    if (!survey.crossedRails?.includes(i+1) || !/^[wsjl]+$/.test(row)) continue;
    const run=sides[0].floors[i+1];
    const expected=[...row.matchAll(/l+|s|j/g)].map(q=>[q.index,q[0].length,q[0]==='j']);
    const actual=run.flatMap((o,j)=>!o.balcony?[]:[[j,o.rail?run.filter(w=>w.u>o.rail[0]&&w.u<o.rail[1]).length:1,!!o.flush]]);
    assert.deepEqual(actual,expected,'rail spans '+r.no+' level '+(i+2));
  }
  if (survey?.bayDetails || survey?.tileRows || survey?.roofLights || survey?.roofStack || survey?.roundTrim || survey?.friezePanels || survey?.fittings || survey?.transomRows || survey?.cornerPassage || survey?.gableLights || survey?.balconyLights || survey?.bracketRails || survey?.shopfronts || survey?.wrapRails || survey?.paneGrid || survey?.crossedRails || survey?.shopGrilles || survey?.bracketCourses || survey?.gableTrim || survey?.yardGate || survey?.lantern != null || survey?.tileLip != null || survey?.lampNiche || survey?.shopCanopies || survey?.scrolls || survey?.wallRemains || survey?.dormerSpan || survey?.raisedCoping || survey?.balconyApron || survey?.mansard?.crown || survey?.tiers?.some(t=>t.raisedCoping || t.eavesEdges || t.planters) || survey?.pitchedDormers || survey?.balconyPlants?.some(a=>a[2]==='trailing')) {
    const meshFor = front => {
      const mesh=new MeshKit();
      buildHouse(mesh,{...h,front},2026,0);
      for (const part of mesh.parts.values()) assert.ok(part.length%18===0 && part.every(Number.isFinite),'triangles '+r.no);
      return mesh.parts;
    };
    const full=meshFor(h.front);
    const check = (path,key) => {
      // A house of several volumes still loses its flower pots, see ticket 232.
      if (key==='balconyPlants' && h.front.profile?.parts) return;
      const copy=structuredClone(h.front);
      const part=path.reduce((p,k)=>p?.[k],copy);
      if (!part?.[key]) return;
      if (key==='dormerSpan' || key==='raisedCoping') {
        const [a,b,height]=part[key];
        assert.ok(0<=a && a<b && b<=1 && (key!=='raisedCoping' || height>0),key+' '+r.no);
      }
      delete part[key];
      assert.notDeepEqual(meshFor(copy),full,'invisible '+key+' '+r.no);
    };
    for (const key of ['bayDetails','archedAttic','ceramicCrest','galleryWindows','parapetTeeth','tileRows','roofLights','roofStack','roundTrim','friezePanels','fittings','transomRows','cornerPassage','gableLights','balconyLights','bracedEaves','wallUnit','balconyDetail','bracketRails','shopfronts','paneGrid','wrapRails','yardGate','crossedRails','shopGrilles','gableTrim','bracketCourses','lanternLevel','lantern','tileLip','lampNiche','shopCanopies','scrolls','wallRemains','dormerSpan','raisedCoping','balconyApron']) check([],key);
    for (const edge of Object.keys(survey.sides ?? {}))
      for (const key of ['shopfronts','paneGrid','transomRows']) check(['sides',edge],key);
    if(survey.reverse?.alignUpper)
      for (const key of ['shopfronts','paneGrid','transomRows','headRise','friezePanels','awnings','balconyDetail','bracketRails'])
        check(['reverse'],key);
    if (survey.yardGate?.arched) check(['yardGate'],'arched');
    if (survey.ledgeHeight && survey.ledgeRails) check([],'ledgeHeight');
    if (survey.yardGate?.greenery) check(['yardGate'],'greenery');
    check(['mansard'],'crown');
    for (const [j] of (survey.tiers ?? []).entries())
      for (const key of ['raisedCoping','eavesEdges','planters']) check(['tiers',j],key);
    if (survey.pitchedDormers) check([],'pitchedDormers');
    if (survey.balconyPlants?.some(a=>a[2]==='trailing'||a[2]==='pot')) check([],'balconyPlants');
  }
  for(const tier of survey?.tiers ?? []) if (tier.caps?.length) {
    const build=front=>{
      const mesh=new MeshKit();
      buildHouse(mesh,{...h,front},2026,0);
      return [...mesh.parts.values()].reduce((n,a)=>n+a.length,0);
    };
    const total=build(h.front);
    for(const [index,cap] of tier.caps.entries()) {
      const copy=structuredClone(h.front);
      copy.tiers.find(t=>t.first===tier.first).caps.splice(index,1);
      assert.ok(cap.rise>0 && build(copy)<total,'missing part of roof '+r.no+' / '+index);
    }
  }
  if (survey?.entryHeads?.includes('c')) {
    assert.equal(sides[0].floors[0].filter(o=>o.clipped && o.glazed).length,
      survey.entryHeads.split('c').length-1,'clipped fanlights '+r.no);
  }
  for (const i of survey?.blindEdges ?? []) assert.equal(sides[i].floors.flat().length,0,'party wall '+r.no+' / '+i);
  const masonry = sides.flatMap(s=>s.floors.flat()).filter(o=>o.curtain?.blockRows);
  if (masonry.length) {
    const glass=new MeshKit();
    buildHouse(glass,h,2026,0);
    for (const {curtain:c} of masonry) assert.ok(Number.isInteger(c.blockRows) && c.blockRows>0 && c.blockRows<=32 && c.panes>=1 && c.panes<=64,'glass grid '+r.no);
    // Some panes are lit from inside at night and carry their own finish.
    const panes=[...glass.parts].filter(([name])=>/^glass(Clear|Candles?)$/.test(name)).reduce((n,[,part])=>n+part.length,0);
    assert.ok(panes>=36*masonry.length,'glass masonry '+r.no);
  }
  if (survey?.tiers) {
    const tiers=survey.tiers;
    // When a wing ends, its windows must also end, even on a long irregular plot.
    for(const tier of tiers) if(tier.plan) {
      assert.ok(tier.first>0 && !tier.jog && tier.plan.length>=3 && tier.plan[0][2]===0,'terrace plan '+r.no);
      const edges=new Set(tier.plan.map(p=>p[2]));
      for(const [x,z,k] of tier.plan)
        assert.ok(Number.isFinite(x+z) && Number.isInteger(k) && k>=-1 && k<h.outline.length,'terrace corner '+r.no);
      for(const [k,s] of sides.entries()) if (!edges.has(k))
        assert.ok(!s.floors[tier.first]?.length,'exposed terrace '+r.no+' / '+k);
    }
    assert.equal(tiers[0].first,0,'terrace base '+r.no);
    for (const [j,tier] of tiers.entries()) {
      assert.ok(tier.first < (tiers[j+1]?.first ?? h.floors),'terrace order '+r.no);
      assert.equal(tier.inset.length,h.outline.length,'terrace edges '+r.no);
      assert.ok(tier.inset.every((v,k)=>Number.isFinite(v) && (j ? v>=tiers[j-1].inset[k] : v===0)),'terrace offset '+r.no);
      for (const [edge,a,b] of tier.rails ?? [])
        assert.ok(edge>=0 && edge<h.outline.length+(tier.jog?2:0) && a>=0 && a<b && b<=1,'terrace rail '+r.no);
    }
  }
  if (survey?.tiers?.some(t=>t.plan) || survey?.turret || survey?.colonnade || survey?.pediment || survey?.ribbonRows || survey?.foldedGates || survey?.upperRoomPlan || survey?.ground?.includes('A')) {
    for (const [k,pane] of (survey.foldedGates ?? []).entries()) {
      assert.equal(survey.ground[pane-1],'G','folded gate '+r.no+' / '+k);
      assert.equal(sides[0].floors[0].filter(o=>o.folded && o.blind).length,survey.foldedGates.length,'folded gate count '+r.no);
    }
    if (survey.upperRoomPlan) {
      const [a,b,c,d]=survey.upperRoomPlan, [x,z,u,v]=survey.roomPlan;
      assert.ok(survey.roofRooms===2 && x<=a && a<c && c<=u && z<=b && b<d && d<=v,'nested service rooms '+r.no);
    }
    const facades = { 0:survey, ...survey.sides };
    for (const [index,front] of Object.entries(facades)) {
      const wall=sides[Number(index)], name=r.no+' / '+index;
      const counted = [front.ground,...front.rows].map(row=>row.replaceAll('-','').replace(/q+/g,'q').length);
      assert.deepEqual(wall.floors.map(f=>f.length),counted,'bay count '+name);
      for (const [k,row] of front.rows.entries()) {
        const openings=wall.floors[k+1];
        assert.equal(openings.filter(o=>o.curtain).length,row.split('T').length-1,'glass fields '+name);
        assert.equal(openings.filter(o=>o.pane==='loggia').length,row.match(/Q|q+/g)?.length ?? 0,'loggias '+name);
      }
      assert.equal(wall.floors[0].filter(o=>o.transom).length,front.ground.split('A').length-1,'gridded gates '+name);
      assert.equal(wall.floors[0].filter(o=>o.pane==='dark' && o.recess>0).length,front.ground.split('P').length-1,'vehicle entrances '+name);
    }
  }
  if (r.front?.roofFinish) assert.equal(h.front.roofFinish,r.front.roofFinish,'pitched roof material '+r.no);
  for (const [i,row] of (r.front?.rows ?? []).entries()) if (row.includes('i'))
    assert.equal(sides[0].floors[i+1].filter(o=>o.guard && o.sill && !o.balcony).length,row.split('i').length-1,'sill guard '+r.no);
  for (const [k,face] of Object.entries(r.front?.sides ?? {})) {
    const side = wallAt(Number(k)), tag = 'corner ' + r.no + ' / ' + k;
    assert.ok(side?.open, tag);
    if (face.span) continue; // visible rows were compared individually above
    const counts = [face.ground, ...face.rows].map(row=>row.replaceAll('-', '').replace(/q+/g,'q').length);
    assert.deepEqual(side.floors.map(f=>f.length), counts, tag);
    if (face.floors && face.plinthHeight!=null) {
      // A low pavement must not silently turn a return's shopfronts into windows.
      assert.equal(side.floors[0].filter(o=>o.pane==='shop').length,face.ground.split('s').length-1,'shops on slope '+r.no);
      assert.equal(side.floors[0].filter(o=>o.pane==='door').length,face.ground.split('d').length-1,'doors on slope '+r.no);
    }
    const grilles = face.ground.split('V').length-1;
    if (grilles) assert.equal(side.floors[0].filter(o=>o.pane==='lattice' && o.y0>2.3).length,grilles,'upper grilles '+r.no);
  }
  if (r.front?.reverse) {
    const reverse = r.front.reverse;
    const back = reverse.edge == null ? sides.find(s=>s.face==='back') : sides[reverse.edge];
    if (reverse.vents) {
      assert.equal(back.floors[0].length,reverse.vents.length,'basement bays '+r.no);
      reverse.vents.forEach((count,k)=>assert.ok(Number.isInteger(count) && count>=0 && (!count || back.floors[0][k].y0>=.65),'basement clearance '+r.no));
    }
    for (const k of reverse.paired ?? []) assert.ok(back.floors.every(row=>row[k-1]?.half>.6),'paired lights '+r.no);
    if (reverse.edge != null && reverse.rows) {
      if (reverse.ground && /^[ds-]+$/.test(reverse.ground)) {
        const expected = [...reverse.ground.replaceAll('-','')].map(c=>c==='d'?'door':'shop');
        assert.deepEqual(back.floors[0].map(o=>o.pane),expected,'upper street entry order '+r.no);
      }
      assert.deepEqual(back.floors.map(f=>f.length),[reverse.ground,...reverse.rows].map(row=>row.replaceAll('-','').length),'corner on slope '+r.no);
    }
    assert.equal(back?.floors.length,r.floors.up,'upper street '+r.no);
    assert.equal(sides[0].floors.length,r.floors.down,'lower street '+r.no);
    assert.ok(back.levels.every((level,i)=>!i || level > back.levels[i-1]),'level order '+r.no);
  }
  if (r.front?.end) assert.equal(sides.find(s=>s.face===r.front.end)?.floors.flat().length,1,'gable '+r.no);
  if (r.front?.blindSides) assert.ok(sides.slice(1).every(s=>!s.floors.flat().length),'blind side '+r.no);
  const mesh = new MeshKit();
  for (const detail of [0,1,2]) buildHouse(mesh,h,2026,detail);
  for (const [material,vertices] of mesh.parts) {
    if (r.front?.retained === 'level') assert.ok(!/^(tile|slate|thatch|gravel)/.test(material),'unexpected roof '+r.no);
    assert.ok(PALETTE[material] && vertices.every(Number.isFinite), 'mesh ' + r.no + ' ' + material);
  }
  if (r.keptFloors) {
    // A wall hidden by a courtyard screen is not a new floor observation.
    // Keep the earlier roof elevations even when the automatic form survives.
    assert.ok(survey?.profile && !survey.roof,'missing prior roof profile '+r.no);
    let peak=-Infinity;
    for (const [material,verts] of mesh.parts) if (/^(tile|slate|lead)/.test(material))
      for (let j=1;j<verts.length;j+=6) peak=Math.max(peak,verts[j]);
    assert.ok(Math.abs(peak-survey.profile.ridge)<.15,'automatic pitch overrides measured ridge '+r.no);
  }
  if (survey?.roofSteps || survey?.turret) {
    const cap=survey.turret, deck=survey.profile.eaves;
    const target=deck+(cap ? cap.height+cap.rise : survey.roofSteps.reduce((y,step)=>y+step.height,0));
    let highest=-Infinity;
    for(const points of mesh.parts.values()) for(let j=1;j<points.length;j+=3) highest=Math.max(highest,points[j]);
    assert.ok(Math.abs(highest-target)<.15,'roof volume '+r.no);
    if (cap && survey.entryHeads?.includes('o')) for(const [k,head] of [...survey.entryHeads].entries()) if(head==='o')
      assert.ok(sides[0].floors[0][k].rise>1,'rounded gate '+r.no);
  }
  picked.set(seed,h);
} catch (error) {
  const seed = outlineSeed(outlines[r.no].m), h = preview.get(seed);
  departed.set(r.no,String(error.message).split('\n')[0]);
  if (matches(h,r.at) && (prior.has(seed) || r.restoredBuilding)) picked.set(seed,h); else pending.push(r.no);
}
const records = new Map();
for (const r of rows) {
  const seed = outlineSeed(outlines[r.no].m);
  if (!picked.has(seed)) continue;
  const before = prior.get(seed), h = picked.get(seed);
  if (!before && r.restoredBuilding) {
    // A formerly empty plot has no pair of facades. Count the new volume once.
    records.set(r.no,{r,h,newHouse:true,k:0,axes:false,ground:false,restored:false,decoration:false,
      priorError:null,nowError:footprintError(outlines[r.no].ring,h.outline),old:'нет',floor:false,
      before:[],after:openings(kit,h,2026)[0].floors.map(f=>f.length)});
    continue;
  }
  const nearest = before.outline.map(([x,z],i,a) => Math.hypot((x+a[(i+1)%a.length][0])/2-h.at[0],(z+a[(i+1)%a.length][1])/2-h.at[1]));
  const k = nearest.indexOf(Math.min(...nearest));
  const old = openings(kit,before,2026)[k].floors, now = openings(kit,h,2026)[0].floors;
  const differs = (a,b) => a.length !== b.length || a.some((o,j) => Math.abs(o.u-b[j].u)>0.3 || !!o.balcony !== !!b[j].balcony || !!o.rail !== !!b[j].rail || (o.pane==='door') !== (b[j].pane==='door'));
  const axes = !!r.axes && now.some((f,i)=>i>0 && old[i] && differs(f,old[i]));
  const ground = !!(r.front?.ground || r.front?.partialGround) && !!old[0] && differs(now[0],old[0]);
  const plan = outlines[r.no].ring;
  const priorError = footprintError(plan,before.outline), nowError = footprintError(plan,h.outline);
  const restored = priorError > 0.15 && nowError < 0.1;
  const finish = facadeMaterials(h,2026), priorFinish = facadeMaterials(before,2026);
  const decoration = Object.keys(finish).some(key=>finish[key]!==priorFinish[key]);
  records.set(r.no,{r, h, k, axes, ground, restored, decoration, priorError, nowError, old:before.floors, floor:h.floors!==before.floors, before:old.map(f=>f.length), after:now.map(f=>f.length)});
}
const list = [...records.values()], count = f => list.filter(f).length;
// Include unresolved street rows when rendering an earlier street view for a future check.
const ivoRows = json(here('seen/rua-do-arco-do-ivo.json'));
const morenoRows = ['rua-moreno','terreiro-do-marmeleiro','travessa-do-marmeleiro'].flatMap(f=>json(here('seen/'+f+'.json')));
const castilhoRows = ['beco-do-castilho','terreiro-da-erva'].flatMap(f=>json(here('seen/'+f+'.json')));
const fanadoRows = ['beco-do-fanado','beco-de-sao-boaventura'].flatMap(f=>json(here('seen/'+f+'.json')));
const adroRows = ['adro-de-santa-justa','rua-da-nogueira'].flatMap(f=>json(here('seen/'+f+'.json')));
const bacalhauRows = ['beco-do-bacalhau','rua-pedro-olaio'].flatMap(f=>json(here('seen/'+f+'.json')));
const referenceRows = [...rows,...[...json(here('seen/rua-visconde-da-luz.json')), ...json(here('seen/travessa-da-rua-velha.json')), ...json(here('seen/rua-velha.json')), ...json(here('seen/rua-eduardo-coelho.json')), ...json(here('seen/rua-do-almoxarife.json')), ...json(here('seen/travessa-adelino-veiga.json')), ...json(here('seen/travessa-do-paco-do-conde.json')), ...json(here('seen/rua-do-paco-do-conde.json')), ...json(here('seen/rua-simao-de-evora.json')), ...json(here('seen/rua-da-louca.json')), ...json(here('seen/rua-da-gala.json')), ...json(here('seen/rua-nova.json')), ...json(here('seen/rua-das-azeiteiras.json')), ...ivoRows, ...morenoRows, ...castilhoRows, ...fanadoRows, ...adroRows, ...bacalhauRows, ...json(here('seen/avenida-fernao-de-magalhaes.json')), ...json(here('seen/rua-de-simoes-de-castro.json')), ...json(here('seen/rua-do-carmo.json')), ...json(here('seen/rua-da-sofia.json'))].filter(r=>r.skip)];
if (existsSync(start)) writeFileSync(baseline, JSON.stringify({ houses:referenceRows.map(r=>prior.get(outlineSeed(outlines[r.no].m))).filter(Boolean) }));
const remaining = all.filter(h=>h.state==='todo').length;
const notes = readdirSync(here('seen/')).filter(f=>f.endsWith('.json')).flatMap(f=>json(here('seen/'+f)));
const ask = notes.filter(r=>r.monument), skipped = notes.filter(r=>r.skip&&!clearedSite(r)), cleared = notes.filter(clearedSite);
for (const r of cleared) {
  const shape=outlines[r.no], seed=outlineSeed(shape.m);
  assert.deepEqual(r.at,shape.m.map(v=>Math.round(v*10)/10),'cleared plot '+r.no);
  assert.ok(prior.has(seed) && !preview.has(seed),'verify removed volume '+r.no);
  assert.ok(!town.monuments.some(m=>m.outline?.length && inside(m.outline,...r.at)),'named site '+r.no);
}
for (const {no} of changes) assert.ok(!notes.some(r=>r.no===no),'Reconcile observation '+no);
const referred = new Set(ask.map(r=>r.no));
const done = all.filter(o=>o.state==='seen'||o.state==='codex').length;
// Independent visits to the lead's houses are included in the audit below.
const coelho = json(here('seen/rua-eduardo-coelho.json'));
const coelhoSurvey = coelho.map(r=>records.get(r.no)).filter(Boolean);
const coelhoCount = f => coelhoSurvey.filter(f).length;
const padeiras = json(here('seen/rua-das-padeiras.json'));
const pSurvey = padeiras.map(r=>records.get(r.no)).filter(Boolean);
const pCount = f => pSurvey.filter(f).length;
const pTrees = [[-478,-54.4],[-472,-56.4]];
const maio = json(here('seen/praca-8-de-maio.json'));
const maySurvey = maio.map(r=>records.get(r.no)).filter(Boolean);
const mayCount = f => maySurvey.filter(f).length;
const mayPots = [[-281.8,-237.9],[-281.1,-234.5],[-280.5,-231.1],[-279.9,-227.7]];
const moeda = json(here('seen/rua-da-moeda.json'));
const moedaLots = streets.find(s=>s.street==='Rua da Moeda').houses;
const moedaSurvey = moeda.map(r=>records.get(r.no)).filter(Boolean);
const moedaCount = f=>moedaSurvey.filter(f).length;
const moedaLeft = moedaLots.filter(h=>h.state==='todo').length;
const moedaWest = moedaSurvey.filter(t=>[952,1121,2103,3253,3349,3393,3930,3951,4086,4246,4405,4555,5392,5958,6199].includes(t.r.no));
const westCount = f=>moedaWest.filter(f).length;
const audit=makeAudit({streets,notes,records,prior,preview,replaced,outlines,town,departed});
(await import('../../../catalog/status/refresh.mjs')).refreshStatus();
const other=audit.status.lead??0;
const direita = json(here('seen/rua-direita.json'));
const direitaLots = streets.find(s=>s.street==='Rua Direita').houses;
const direitaSurvey = direita.map(r=>records.get(r.no)).filter(Boolean);
const direitaCount = f=>direitaSurvey.filter(f).length;
const direitaLeft = direitaLots.filter(h=>h.state==='todo').length;
const direitaIds = new Set([...direitaLots,...direita].map(o=>o.no));
const direitaLog = json(here('audit.json')).houses.filter(o=>direitaIds.has(o.no));
const cabreiraNew = json(here('seen/rua-joao-cabreira.json'));
const cabreiraLots = streets.find(s=>s.street==='Rua João Cabreira').houses;
const cabreiraIds = new Set([...cabreiraLots.map(h=>h.no),5633,6185,2122]);
const cabreiraLog = json(here('audit.json')).houses.filter(o=>cabreiraIds.has(o.no));
const cabreiraSurvey = cabreiraNew.map(r=>records.get(r.no)).filter(Boolean);
const cabreiraCount = f=>cabreiraSurvey.filter(f).length;
const cabreiraDone = cabreiraLots.filter(h=>h.state!=='todo' && h.state!=='skip').length;
const novaLots = streets.filter(s=>['Rua Nova','Travessa da Rua Nova'].includes(s.street)).flatMap(s=>s.houses);
const novaIds = new Set([...novaLots.map(h=>h.no),5123]);
const novaLog = json(here('audit.json')).houses.filter(o=>novaIds.has(o.no));
const novaSurvey = [...json(here('seen/rua-nova.json')),...json(here('seen/travessa-da-rua-nova.json'))].map(r=>records.get(r.no)).filter(Boolean);
const novaCount = f=>novaSurvey.filter(f).length;
const novaDone = novaLots.filter(h=>['seen','codex'].includes(h.state)).length;
const novaSkipped = novaLots.filter(h=>h.state==='skip').length;
const ivoLots = streets.filter(s=>s.street==='Rua do Arco do Ivo').flatMap(s=>s.houses);
const ivoIds = new Set([...ivoLots.map(h=>h.no),6185,6811]);
const ivoLog = json(here('audit.json')).houses.filter(o=>ivoIds.has(o.no));
const ivoSurvey = ivoRows.map(r=>records.get(r.no)).filter(Boolean);
const ivoCount = f=>ivoSurvey.filter(f).length;
const ivoSkipped = ivoLots.filter(h=>h.state==='skip').length;
const morenoLots = streets.filter(s=>['Terreiro do Marmeleiro','Travessa do Marmeleiro','Rua Moreno'].includes(s.street)).flatMap(s=>s.houses);
const morenoRevisited = [3337,4734,3807,2828,3711,2754];
const morenoIds = new Set([...morenoLots.map(h=>h.no), ...morenoRevisited, 6639,7491]);
const morenoLog = json(here('audit.json')).houses.filter(o=>morenoIds.has(o.no));
const morenoBlocked = morenoLots.filter(o=>o.state==='skip').length;
const morenoNew = morenoRows.map(o=>records.get(o.no)).filter(Boolean);
const morenoResurvey = morenoRevisited.flatMap(no=>records.has(no)?[records.get(no)]:[]);
const castilhoLots = streets.filter(s=>['Beco do Castilho','Terreiro da Erva'].includes(s.street)).flatMap(s=>s.houses);
const castilhoIDs = new Set([...castilhoLots.map(h=>h.no),3165,5966,6904,7827,5324,3394,5910]);
const castilhoLog = json(here('audit.json')).houses.filter(o=>castilhoIDs.has(o.no));
const castilhoNew = castilhoRows.map(o=>records.get(o.no)).filter(Boolean);
const castilhoBlocked = castilhoLots.filter(o=>o.state==='skip').length;
const castilhoRechecked = [3165,5966,3822,4923].filter(no=>records.has(no));
const fanadoLots = streets.filter(s=>['Beco do Fanado','Beco de São Boaventura'].includes(s.street)).flatMap(s=>s.houses);
const fanadoRechecked = [5323,3671,4420].filter(no=>records.has(no));
const fanadoIDs = new Set([...fanadoLots.map(h=>h.no), ...fanadoRechecked, 6202]);
const fanadoLog = json(here('audit.json')).houses.filter(o=>fanadoIDs.has(o.no));
const fanadoNew = fanadoRows.map(o=>records.get(o.no)).filter(Boolean);
const fanadoBlocked = fanadoLog.filter(o=>o.status==='blocked').length;
const adroLots = streets.filter(s=>['Adro de Santa Justa','Rua da Nogueira'].includes(s.street)).flatMap(s=>s.houses);
const adroRechecked = [5946,6752,5966].filter(n=>records.has(n));
const adroNew = [4061,6272,6116,6828,933,7724,7092,107,4588,4160,5455].map(no=>records.get(no)).filter(Boolean);
const adroIDs = new Set([...adroLots.map(h=>h.no), ...adroNew.map(t=>t.r.no), ...adroRechecked]);
const adroLog = json(here('audit.json')).houses.filter(o=>adroIDs.has(o.no));
const bacalhauLots = streets.find(s=>s.street==='Beco do Bacalhau').houses;
const bacalhauRepeat = [3851,5263,5889,4588,7092,5946,1074];
const bacalhauNew = [1826,5402,7009].map(n=>records.get(n)).filter(Boolean);
const bacalhauIds = new Set([...bacalhauLots.map(h=>h.no), ...bacalhauRepeat, 4335,8241]);
const bacalhauLog = json(here('audit.json')).houses.filter(h=>bacalhauIds.has(h.no));
const olaioLots = streets.find(s=>s.street==='Rua Pedro Olaio').houses;
const olaioRepeat = [4335,8241];
const olaioNew = [370,459,668,5355,183].map(n=>records.get(n)).filter(Boolean);
const olaioIds = new Set([...olaioLots.map(h=>h.no),183]);
const olaioLog = json(here('audit.json')).houses.filter(h=>olaioIds.has(h.no));
const carmoLots = streets.find(s=>s.street==='Rua do Carmo').houses;
const carmoRepeat = [183,2614,5215,667,6202,3275];
const carmoNew = [400,6143].map(n=>records.get(n)).filter(Boolean);
const carmoIds = new Set([...carmoLots.map(h=>h.no),...carmoRepeat]);
const carmoLog = json(here('audit.json')).houses.filter(h=>carmoIds.has(h.no));
const mondegoIds = [2430,6786,5041,1120,2260,6923,7381,3007,2449,1244,4633,3537];
const mondegoLots = streets.find(s=>s.street==='Avenida Fernão de Magalhães').houses.filter(h=>mondegoIds.includes(h.no));
const mondegoRepeat = [5468,1255,6569,6233];
const mondegoLog = json(here('audit.json')).houses.filter(h=>mondegoIds.includes(h.no)||mondegoRepeat.includes(h.no));
const veigaArea=json(here('audit.json')).houses;
for (const change of changes) {
  const r=veigaArea.find(o=>o.no===change.no);
  if (!r.history.length) {
    assert.equal(r.status,'todo','No observation of the revised plot '+change.no);
    continue;
  }
  assert.equal(r.street,change.currentStreet);
  assert.equal(r.floors.original,null);
  assert.ok(r.model && !records.has(r.no),'Unexpected link to former outline '+r.no);
  for (const visit of r.history) {
    assert.deepEqual(visit.at,change.to,'Visit belongs to another outline '+r.no);
    assert.ok(visit.checked>=change.observed && visit.panoramas?.length && visit.evidence);
  }
}
const luzLog=veigaArea.filter(o=>o.street==='Rua Visconde da Luz' && [2015,5170,2516,5062,3644,3343,5694,3277,2502,4562,5704,3623,4221].includes(o.no));
const stairLog=veigaArea.filter(o=>o.street==='Escadas de São Tiago');
const walkLog=veigaArea.filter(o=>o.street==='Travessa da Rua Velha');
const walkSides=veigaArea.filter(o=>[2791,3343,2516].includes(o.no));
const velhaLog=veigaArea.filter(o=>o.street==='Rua Velha');
const velhaSides=veigaArea.filter(o=>[3894,7174,7075,3277,4562].includes(o.no));
const almoLog=veigaArea.filter(o=>o.street==='Rua do Almoxarife');
const almoSides=veigaArea.filter(o=>[3574,2913,3511,4164,7540].includes(o.no));
const almoCount=test=>almoLog.filter(test).length;
const veigaLog=veigaArea.filter(o=>o.street==='Travessa Adelino Veiga');
const veigaSides=veigaArea.filter(o=>[3182,7540].includes(o.no));
const veigaCount=test=>veigaLog.filter(test).length;
const travessaLog=json(here('audit.json')).houses.filter(o=>o.street==='Travessa do Paço do Conde');
const travessaCount=test=>travessaLog.filter(test).length;
const condeReturn = new Set([3174,5630,3295]);
const condeHeight = new Set([3740,6209]);
const condeLog = json(here('audit.json')).houses.filter(o=>o.street==='Rua do Paço do Conde');
const condeCount = test=>condeLog.filter(test).length;
const evoraReturn = new Set([6025,3163,3743,5859]);
const evoraMapLots = json(here('audit.json')).houses.filter(o=>o.street==='Rua Simão de Évora'||evoraReturn.has(o.no));
const evoraLog = evoraMapLots.filter(o=>!evoraReturn.has(o.no));
const evoraCount = test=>evoraLog.filter(test).length;
const galaLog = json(here('audit.json')).houses.filter(h=>h.street==='Rua da Gala');
const galaCorners = new Set([3693,4910,6318,7271]);
const galaModels = galaLog.filter(h=>h.model);
const galaCount = f=>galaLog.filter(f).length;
const azeiteirasLog = json(here('audit.json')).houses.filter(h=>h.street==='Rua das Azeiteiras');
const azeiteirasModels = azeiteirasLog.filter(h=>h.model);
const azeiteirasCount = f=>azeiteirasLog.filter(f).length;
const mondegoNew = mondegoLots.map(o=>records.get(o.no)).filter(Boolean);
const middleIds = [906,1429,1491,1231,2904,1436,3375,3495,2696,1999,2627,6073,7060,2050,6881,3150,827,1812,1467,229,208,2361];
const middleLots = streets.find(s=>s.street==='Avenida Fernão de Magalhães').houses.filter(h=>middleIds.includes(h.no));
const middleRepeat = [668];
const middleLog = json(here('audit.json')).houses.filter(h=>middleIds.includes(h.no)||middleRepeat.includes(h.no));
const middleNew = middleLots.map(o=>records.get(o.no)).filter(Boolean);
const avenueIds = [532,1362,2293,576,2443,1206,303,15,1562,2869,317,406,4714,1110,2062,1439];
const avenueLots = streets.find(s=>s.street==='Avenida Fernão de Magalhães').houses.filter(h=>avenueIds.includes(h.no));
const avenueRepeat = [492];
const avenueLog = json(here('audit.json')).houses.filter(h=>avenueIds.includes(h.no)||avenueRepeat.includes(h.no));
const avenueNew = avenueLots.map(o=>records.get(o.no)).filter(Boolean);
const simoesLots = streets.filter(s=>/Simões de Castro/.test(s.street)).flatMap(s=>s.houses);
const simoesRepeat = [4160,5455,400,667];
const simoesIds = new Set([...simoesLots.map(h=>h.no),...simoesRepeat]);
const simoesLog = json(here('audit.json')).houses.filter(h=>simoesIds.has(h.no));
const simoesNew = simoesLots.filter(o=>!simoesRepeat.includes(o.no)).map(o=>records.get(o.no)).filter(Boolean);
const carmoOutside = [1315,1842,1958,2578,2983,4162,4170,4345,4999,5335,6403].filter(no=>!all.some(h=>h.no===no));
const lines = [
  '# Коимбра · сверка современной модели',
  '',
  '[Журнал по всем домам с поиском и картой](audit.html) · [Машиночитаемые данные](audit.json) · [Правила повторной проверки](AUDIT.md) · [Подъём к развилке](corpo-hill.png) · [Rua do Corpo de Deus · нижний поворот](corpo.png) · [Rua Visconde da Luz · вся улица](luz-all.png) · [Середина](luz-mid.png) · [Юг](luz.png) · [Escadas de São Tiago](stair.png) · [Travessa da Rua Velha](walk.png) · [Rua Velha](velha.png) · [Rua do Almoxarife](almo.png) · [Travessa Adelino Veiga](veiga-lane-map.png) · [Travessa do Paço do Conde](travessa.png) · [Rua do Paço do Conde](conde.png) · [Rua Simão de Évora](evora.png) · [Rua da Gala](gala.png) · [Rua das Azeiteiras](azeiteiras.png) · [От Padeiras до реки](mondego.png) · [Avenida Fernão de Magalhães от Carmo до Padeiras](magalhaes.png) · [От кольца до Carmo](avenue.png) · [Rua de Simões de Castro](simoes.png) · [Rua do Carmo](carmo.png) · [Rua Pedro Olaio](olaio.png) · [Beco do Bacalhau](bacalhau.png) · [Adro и Nogueira](adro.png) · [Два переулка у Эрвы](fanado.png) · [Каштилью и площадь Эрва](castilho.png) · [Moreno и Marmeleiro](marmeleiro.png) · [Rua do Arco do Ivo](ivo.png) · [Rua Nova](nova.png) · [Rua João Cabreira](cabreira.png) · [Rua Direita](direita.png) · [Rua da Moeda](moeda.png)',
  '',
  'С панорамами сопоставлены виды пробной модели. У **'+audit.confirmed+'** подтверждены основные черты видимых фасадов. Частично проверено — '+(audit.status.partial||0)+'. Ранние записи без отдельного подтверждения — '+(audit.status.recorded||0)+'. Только у ведущей — '+(audit.status.lead||0)+'. После смены версии требуют повторной сверки — '+(audit.status.stale||0)+'. По фасаду, этажности и контуру с файлом приложения совпадают **'+audit.inApp+' из '+audit.added+'** исправленных рядовых домов.',
  '',
  'Крыши учитываются отдельно. Число домов с описанной правкой видимых деталей — **'+audit.roofEdits+'**. Все скаты и форма в плане проверены у '+audit.roofWhole+'. В пробной модели профиль из прежних замеров проекта сохранён у '+audit.profile+'. При сравнении с исходной версией геометрия покрытия изменилась у '+audit.cover+', только высота верха у '+audit.heightOnly+'. Смена уклона, контура или автоматического построения тоже меняет геометрию. Счётчики пересекаются.',
  '',
  '**Где правили крышу по результатам сверки** — '+(audit.roofNumbers.map(no=>'['+no+'](audit.html#'+no+')').join(', ')||'в журнале пока нет записей')+'.',
  '',
  'В пробной модели у '+audit.roofDesign+' домов с начала обхода добавлены детали крыши или верхней части стены. Сюда входят отступы, балюстрады, террасы, мансарды и слуховые окна. В это число входят и более ранние правки, которые ещё предстоит сверить. Номера участков — '+audit.designNumbers.join(', ')+'.',
  '',
  'Участки с наблюдениями — **'+done+' из '+all.length+'**. В это число входят и ранние записи, и частичные проверки. В пробной модели 2026 года изменено рядовых домов — **'+audit.added+'**. Из них '+list.length+' в уличных файлах и '+(audit.added-list.length)+' с отдельно описанными стенами. При сравнении с исходной картой учитываются дома с исходной моделью. Отдельно снято прежних объёмов — '+cleared.length+'. В общие наблюдения входят '+other+' участков, осмотренных только ведущей. Передано для отдельной работы — '+ask.length+'. Вошли в именные модели — '+replaced.size+'. Без прямого обзора — '+skipped.length+' по уличным записям. В карточках '+audit.status.blocked+' со статусом «закрыт», при изменении версии в первую очередь показывается необходимость повторной сверки. В очереди — '+remaining+'. Восстановлено отсутствовавших корпусов — '+count(t=>t.newHouse)+'. Ждут проверки исходной версии — '+pending.length+'.',
  '',
  'Из подсчёта рядовых домов исключены участки, для которых в сборке появилась именная модель. '+[...replaced.values()].map(({r,id})=>r.no+' ('+id+')').join(', ')+'. Для участка 153 в исходной копии не было дома. Для сравнения взята версия до работы на Louça из public/today от 26.12.2026.',
  ...changes.flatMap(r=>['**Изменился исходный план.** Участок '+r.no+' в исходном списке '+r.formerStreet+' ['+r.from.join(', ')+'], сейчас '+r.currentStreet+' ['+r.to.join(', ')+']. '+(veigaArea.find(o=>o.no===r.no).history.length?'Новый контур осмотрен отдельно. Ракурсы записаны только по текущим координатам, со старым домом не сопоставлялись.':r.reason)+' Изменение не засчитано как перенос или исправление этажности. [История координат](outline-changes.json).','']),
  '',
  '[Карта центра и Praça do Comércio](progress.png) · [Rua da Louça](louca.png) · [Rua Adelino Veiga](veiga.png) · [Rua da Sofia](sofia.png) · [Карта Avenida Emídio Navarro](navarro-map.png) · [Сравнение у моста](navarro.png) · [Сравнение у парка](navarro-park.png) · [Записи для сборки](seen/STATE.md)',
  '',
  'На Rua da Louça проверены выходы к [Praça 8 de Maio](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=235&pitch=14) и к [проспекту](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2101237,-8.431771&heading=125&pitch=18), по видам августа 2022 и сентября 2026 соответственно. На [Largo da Maracha](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103449,-8.430871&heading=102&pitch=18) есть июнь 2026, под сеткой у 3331 окна видны в марте 2022. У [арки](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2104549,-8.430436&heading=67&pitch=15) последняя прямая съёмка в июне 2020, у [развилки с Corvo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107495,-8.429294&heading=254&pitch=12) в мае 2014. Для закрытых участков указана дата попытки обзора с улицы. Дома, которые не удалось уверенно различить, не изменены.',
  '',
  'Сравнения до и после на Rua da Louça сняты с геометрии модели. На [северной стороне](louca-north.png) у двух лавок разные крыши. На [южной](louca-south.png) выросли недостающие этажи. У [галереи](louca-gallery.png) верхнее крыло занимает часть здания, у [угла с проспектом](louca-corner.png) показаны крытые балконы на консолях. Пропорции выступов и деление крыльев приблизительны.',
  '',
  'На [карте Rua do Corvo](corvo.png) отмечены также входы с двух площадей. [Сравнение северной стороны](corvo-north.png) и [дома у Largo da Maracha](corvo-west.png) построены с геометрии города. На [западном конце](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103449,-8.430871&heading=142&pitch=14) видно четыре слуховых окна в июне 2026. С [площади у переулка](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103148,-8.4303596&heading=76&pitch=14) дома видны в марте 2022, [за углом](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103444,-8.4302211&heading=75&pitch=16) в июне 2020. В [восточном проходе](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107495,-8.429294&heading=193&pitch=18) последний прямой вид за май 2014. У 1765 со [стороны площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=201&pitch=14) четыре этажа, с [верхней улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105785,-8.4290889&heading=314&pitch=26) три. Прямой съёмки сквозь весь квартал нет.',
  '',
  'На Corvo и примыкающих площадях изменены девять новых домов, у уже учтённого 3331 уточнены две стороны. Из шести расхождений этажности с исходной версией четыре исправлены при осмотре этой улицы. На участках 1208 и 4007 ко времени проверки число этажей уже совпало в промежуточной сборке с LiDAR. У 6642 верх за оградой виден не полностью. Участки без обзора не вошли в число проверенных.',
  '',
  '## Проверка входов и витрин',
  '',
  'По [правилу владельца](../../plan.md#узнаваемость-и-достоверность-вблизи) сверяю число и типы проёмов в построенной геометрии с записями. Проверено рядов с заданным рисунком — '+checkedOpenings.rows+'. В них '+checkedOpenings.entries+' дверей и ворот и '+checkedOpenings.shops+' витрин. Из них на боковых стенах '+checkedOpenings.side+'. Отдельно проверены видимые части нижних рядов у '+checkedOpenings.partial+' домов. Подтверждено дверей — '+checkedOpenings.partialDoors+', витрин — '+checkedOpenings.partialShops+'. Проверка отрисовки не добавляет осмотров улиц.',
  '',
  '27.12.2026. На пяти боковых стенах из-за уклона в модели появились окна вместо двух дверей, двух ворот и пяти витрин. После исправления правила у [1467](conde-1467.png) восстановлены дверь и двое ворот, у [3939](conde-3939.png) дверь, у [2945](conde-2945.png) три витрины, у [2464](conde-2464.png) и [2591](conde-2591.png) по одной. На рисунках сверху показано начало всего обхода. Участки 3939, 2464 и 2591 остаются в очереди на повторный осмотр, у 1467 и 2945 проверка частичная.',
  '',
  '## Rua do Corpo de Deus · от развилки к площади',
  '',
  '[План участка](corpo-upper.png) · [Ограда у 2798](corpo-upper-gate.png) · [4037 и 3244](corpo-upper-pair.png) · [Два входа](corpo-upper-doors.png) · [Часть 1558](corpo-upper-west.png)',
  '',
  'Сверка по июню 2018. У 3244 три этажа вместо четырёх. У 4037 две пары отдельных балконов и отступ наверху. У 2798 вход в ограде у торца. Стена 1558 видна частично. [Восточная сторона](corpo-upper-blind.png) и [западная сторона ниже поворота](corpo-upper-hidden.png) требуют прямой съёмки. Точки домов сохранены.',
  '',
  '## Rua do Corpo de Deus · подъём к развилке',
  '',
  '[Карта подъёма](corpo-hill.png) · [Над уступом](corpo-hill-west.png) · [За фургоном](corpo-hill-north.png) · [Ряд напротив](corpo-hill-east.png) · [Двор](corpo-hill-court.png)',
  '',
  'По списку улицы 19 из 56 с учётом закрытых участков. Здесь 13 новых номеров, у трёх изменены проёмы и отделка, десять ждут прямого вида. [На развилке](corpo-hill-tip.png) подтверждены три уровня вместо двух у 6706. Проёмы обращены к короткому торцу. [У двери](corpo-hill-entry.png) шахматная керамика, выше узкая белая ограда с растением, наверху четыре стекла. Под свесом 7043 три пары окон выше [трёх входов](corpo-hill-doors.png), всего четыре уровня вместо трёх. Проверить стык с 7483. У 6679 три вместо четырёх предварительно, нужна проверка без фургона. Участки не сдвигались. Все скаты с улицы не видны.',
  '',
  '[С нижней улицы](corpo-hill-lower.png) повторно сверены 3623, 2502 и 5694. Два ряда у верхнего входа в галерею 2502 с решётками ниже окон согласуются с пятью этажами от Visconde da Luz. Записи ведущей остались без изменений. [Что нужно исправить](seen/ASK.md).',
  '',
  '## Rua do Corpo de Deus · нижний поворот',
  '',
  '[План шести домов](corpo.png) · [Три лавки](corpo-west.png) · [С тротуара](corpo-low.png) · [Пандус](corpo-walk.png) · [Два дома на подъёме](corpo-east.png)',
  '',
  'По проекту все шесть отнесены к одной улице. Главные входы 7054, 7071 и 7037 открываются на Visconde da Luz. У трёх по шесть уровней с нижней стороны. [Переплёты](corpo-frames.png), [два круглых отверстия](corpo-round.png) и [витрины](corpo-shops.png). У 7037 два окна вокруг [панно](corpo-crest.png), три [арочных чердачных окна и одно на торце](corpo-attic.png). Орнамент передан приближённо.',
  '',
  '[2394](audit.html#2394) имеет четыре этажа вместо пяти. [Два входа](corpo-arches.png), [парные арки](corpo-stone.png) и [верхняя пара](corpo-top.png). У 6016 [плитка](corpo-tiles.png), две светлые ограды и [вынос над верхом](corpo-canopy.png). У [2865](corpo-grey.png) вместо пятого сплошного ряда показана [галерея](corpo-gallery.png). За ней справа видно окно. Это изменение модели не включено в число уверенных исправлений этажности. [В мастерской](corpo-threshold.png) справа от деревянной двери приподнятое окно. Два крайних левых проёма требуют повторного осмотра. Целые крыши с этих точек не подтверждены.',
  '',
  '## Rua Visconde da Luz до Praça 8 de Maio · все 40 номеров',
  '[Карта всей улицы](luz-all.png) · [Юг](luz.png) · [Средняя часть](luz-mid.png) · [Восточная сторона у площади](luz-end-east.png) · [Западная сторона](luz-end-west.png)',
  '27.12.2026 пройден последний отрезок от 6812 и 7372 до 1765. На улице есть уличные наблюдения по 29 фасадам. Ещё 11 участков за ними остаются без прямого вида. В трёх ранних записях изменилась версия модели, требуется повторная сверка. Номера на карте относятся к проекту.',
  '- [1765 со стороны площади](luz-end-square.png) и [с подъёма](luz-end-upper.png) даёт четыре и три уровня. В [нижнем ряду](luz-end-low.png) слева стена, затем закрытый проём, витрина и дверь. На [верхней улице](luz-end-porch.png) первый и третий проёмы заняты дверями. У третьего [портик с двумя колоннами](luz-end-steps.png). На склоне крайняя правая витрина превращалась в окно. Для записанных проёмов обратного фасада поправлена посадка на тротуар. [Вид угла](luz-end-join.png) проверен с обеих сторон.',
  '- После ремонта стена со стороны площади уже голубая в июне 2020. В [августе 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=178&pitch=9) видны восемь раздельных оград, над двумя средними осями [одна надстройка с двумя окнами](luz-end-dormer.png). [Кромка и профиль](luz-end-roof.png) исправлены по уличным видам и замерам проекта. Дальний скат не проверен. Для [входов с подъёма](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105785,-8.4290889&heading=308&pitch=15) использован март 2015.',
  '- [7372 между 3188 и 6356](luz-end-seam.png) теперь присутствует в пробе. Подтверждена самостоятельная узкая стена с витриной и тремя парами арочных окон над низкой парой. Где проходит перекрытие над лавкой, неясно. [Прямой вид 6356](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105021,-8.4290939&heading=106&pitch=49) изменил прежний вывод. Над балконом три ряда, всего шесть уровней с улицы. В модели пять. Обе записи сохранены.',
  '- [У входов с запада](luz-end-entry.png) 6812 имеет витрину слева и вход справа, у 6817 два входа. На 7787 за двумя маленькими окнами в каменной части ещё три пары на плитке, всего пять видимых ярусов с лавкой. В модели четыре. До выяснения высоты низкого ряда не считать его полным этажом. Несовпадения по этим домам и витринам 3188 переданы в [замечаниях для ведущей](seen/ASK.md).',
  '',
  '## Rua Visconde da Luz от 6053 и 4109 до 5502 и 6356',
  '[Карта участка](luz-mid.png) · [Модель перед обходом](luz-before.json) · [Восточная сторона](luz-mid-east.png) · [Западная сторона](luz-mid-west.png) · [Замечания для ведущей](seen/ASK.md)',
  '27.12.2026 пройден ещё 21 номер, всего на улице 34 из 40. Исправлено два дома. По десяти фасадам ведущей есть замечания к проёмам, девять дворов остались без надёжного вида. Прямые ракурсы на улице сняты в апреле 2014, общий вид и состояние тентов уточнены по сфере января 2019. Даты и направления для каждого дома есть в [журнале](audit.html).',
  '- [5513](luz-mid-narrow.png) сохранил пять уровней. Внизу теперь [дверь, витрина и дверь](luz-mid-shop.png) вместо одного входа. У витрины [скошенные боковые стёкла](luz-mid-bevel.png), над ней тёмный тент и голубая полоса. У правого окна второго этажа [жалюзийная решётка снизу](luz-mid-vent.png). Выше [пологие арки и короткие окна под свесом](luz-mid-arch.png).',
  '- [4886](luz-mid-gold.png) исправлен с четырёх этажей на пять. Передняя стена возвращена на 1,5 м к линии контура проекта, номер и положение участка прежние. Внизу [две витрины и две двери](luz-mid-pair.png), [оба входа углублены](luz-mid-side.png). На третьем этаже [общая ограда с одним рядом колец](luz-mid-rings.png) на пяти опорах, [четыре сандрика](luz-mid-caps.png) и [арочные фрамуги](luz-mid-up.png). У обоих домов воспроизведён [свес черепицы](luz-mid-tiles.png). [С тротуара](luz-mid-street.png) обратные скаты не видны.',
  '- У ведущей перепроверены [6053, 6964, 5683 и 3438](luz-mid-bank.png), [5617 и 5502](luz-mid-blue.png), [4109](luz-mid-white.png), [3742, 6535 и 6356](luz-mid-north.png). На 5617 ограда и навес выше окон, пятый этаж не подтверждён. Предложения к витринам, дверям, осям и отделке в ASK.md. Записи ведущей сохранены. У четырёх из десяти домов изменилась линия стены при сборке.',
  '- **Положение домов.** У 4109, 3742, 6535 и 6356 автоматическое заполнение тротуара сдвигало передние углы на 0,7–1,7 м. В пробе они снова стоят на контуре проекта. У 3742 исчезли окна на общей стене. Вместе с 4886 это пять возвратов к контурам на среднем участке. Переносов участков нет.',
  '- [История изменения геометрии](seen/geometry.jsonl) содержит ещё и техническую проверку по всему центру. В 2026 году правило сохранения контура распространено на ранние записи фасадов. На 29 таких домах отклонение углов от плана на 20–200 см устранено, состав проёмов уличной стены сохранился. В ряду снова поместился 7372. Эти 30 записей сами по себе не подтверждают внешний вид. Для 2502, 3623 и 5694 сохранена предыдущая сверка с отметкой о смене версии.',
  '- За магазинным рядом закрыты [шесть западных дворов](luz-mid-court.png), за восточной стороной [три участка на подъёме](luz-mid-hill.png). [Из переулка](luz-mid-corvo.png) просвета нет. Дождаться дворового вида либо новой съёмки с верхней улицы, до этого не засчитывать.',
  '',
  '## Rua Visconde da Luz от São Tiago до 4221 и 3623',
  '[Карта южного участка](luz.png) · [Западный ряд](luz-west.png) · [Восточный ряд](luz-east.png) · [От площади за 2591](luz-gap.png) · [От апсиды](luz-court.png)',
  '',
  '27.12.2026. С юга пройдены 13 из 40 номеров улицы. Четыре рядовых дома исправлены, семь фасадов ведущей сверены без правок её файлов, включая четыре повторных осмотра. Дворы 5170 и 5062 остаются закрытыми. С площади в декабре 2017 и январе 2018 через просвет за 2591 видна ступенчатая розовая стена в четыре ряда. Граница двух домов не читается. За железной оградой с другой стороны обзору мешают апсида и стена 2516. Вернуться из Travessa da Rua Velha.',
  'На Google Street View у церкви и напротив 3644 доступны проезды апреля 2014, у 4221 есть более свежая отдельная сфера января 2019. Её метка смещена, положение определено по соседним витринам. Вид июня 2018 со стороны Corpo de Deus из помещения для подсчёта этажей не подходит. В карточках указаны ракурсы и даты по каждому номеру.',
  '',
  '[2015 с Ferreira Borges](luz-south.png) · [Дверь и витрина](luz-window.png) · [Арки и балконы](luz-arc.png) · [От церкви](luz-high.png)',
  '**2015**. Четыре этажа вместо пяти. Рядом с узкой дверью одна широкая витрина. Выше два проёма разной ширины, у правого боковые стёкла. Над нижней парой решёток выступают балконы, справа ограждение скруглено. При подрезке контура у памятника проверяется сама стена, так как номер ребра мог сдвинуться. Положение дома сохранено.',
  '',
  '[3644 в ряду](luz-clock.png) · [Два входа](luz-shops.png) · [Расстекловка](luz-sashes.png) · [Галерея](luz-gallery.png)',
  '**3644**. В пробе входы были наверху со стороны двора. На нижней улице появились два входа между витринными стёклами, тент справа, выше четыре ряда по пять окон. Галерея под свесом не засчитана отдельным этажом. Высокую сторону ещё нужно увидеть снаружи.',
  '',
  '[Два узких дома](luz-tile.png) · [5704 у входа](luz-glass.png) · [Витрина над магазином](luz-strip.png) · [4221 с пандусом](luz-ramp.png) · [Ступени и шахматный пол](luz-rail.png) · [Балконы](luz-long.png)',
  '**5704**. Карта указывала четыре этажа, в предыдущей пробе уже было пять. Над левой дверью и входом с витринами сплошное остекление. Выше два ряда по три окна на мелкой плитке и длинный верхний балкон. **4221**. Четыре уровня. В большом входе слева пандус, поручень и ступени, сложенные белые створки по сторонам. У малого отдельные ступени и козырёк. На третьем этаже общий балкон, на четвёртом узкий в центре.',
  '',
  '[У ведущей со стороны ограды](luz-lead.png) · [Три соседа 3644](luz-mint.png) · [Предложения по семи домам и оградам](seen/ASK.md) · [Модели до осмотра](luz-before.json)',
  'От предыдущей пробы изменена этажность одного дома и сторона входов одного другого. Переносов нет. Проёмы и отделка исправлены у четырёх. По четырём домам применены профили из замеров проекта. Проверенные детали у свесов 3644 и 4221 учитываются отдельно от карнизов. Ни одна крыша целиком не подтверждена.',
  '',
  '## Escadas de São Tiago между Praça do Comércio и Rua Ferreira Borges',
  '',
  '[Карта участка](stair.png) · [От Visconde da Luz](stair-lane.png) · [Сверху](stair-hill.png) · [С площади](stair-square.png) · [С нижней площадки](stair-return.png)',
  '',
  '27.12.2026 проверены оба номера из списка. Одна повторная сверка обычного дома и одна сверка церкви с отдельной моделью. В пробной сборке изменён один дом. Расположение, контур, поворот и общее число этажей сохранены. Выявлен и исправлен один неверный счёт ярусов со стороны верхней улицы. Проёмы, отделка и видимая часть крыши уточнены у того же дома. Вопросы об ограде и скамьях [переданы ведущей](seen/ASK.md).',
  '',
  '**3024.** От площади пять этажей, от Ferreira Borges три. Исходные три в списке уже были исправлены до пяти при первом обходе. Повторно эту правку не считаю. До нового прохода у верхней улицы получалось пять ярусов с пустым нижним, над ним четыре ряда проёмов. Теперь у улицы два входа и две витрины, выше два ряда по четыре оси. Общий балкон на втором уровне охватывает три правые оси. На третьем одиночный балкон с растениями перед третьей осью. Привязка дверей и витрин к одной ступени отделена от порогов лестницы.',
  '',
  '[Фасад с площади](stair-front.png) · [Вход под зонтиками](stair-low.png) · [Парные балконы](stair-pair.png) · [Верх и фриз](stair-fronttop.png) · [Ferreira Borges](stair-upper.png) · [Два входа и две витрины](stair-doors.png) · [Кованые ограждения](stair-scrolls.png)',
  '',
  'С площади сохранены зелёная стена и две оси верхних этажей. Исправлены широкий проход между боковыми стёклами, одно окно с пологой перемычкой, два общих балкона с перекрёстной решёткой и две узкие решётки наверху. На длинной стене над маршем по шесть проёмов в трёх рядах вместо семи. Ниже пять проёмов с арочными перемычками и две низкие решётки. Под двумя окнами различимы тёмные входы. Перила и зонты закрывают часть нижнего яруса. Полотна дверей и ручки в тёмных проходах не заданы. Пороги по рельефу проекта, оттенки и размеры деталей приближённые. Точное положение порогов нужно сверить с площадки между маршами.',
  '',
  'Кромка и часть скатов видны с обеих улиц. Четыре двускатных слуховых окна и труба со стороны лестницы, по одному окну на торцах. В модели использованы существующие отметки карниза 40,5 м и конька 42,3 м. Весь план крыши, глухой скат и примыкание к соседу сверху ещё не проверены.',
  '',
  '[Вдоль лестницы](stair-side.png) · [Проёмы под арками](stair-arches.png) · [Решётки у крайних дверей](stair-rails.png) · [Слуховые окна](stair-roof.png)',
  '',
  '**591.** У церкви уже есть широкая западная лестница, портал, два боковых окна, круглое окно, крест в кольце, южный вход и две заложенные арки разной высоты на востоке. Виден черепичный скат. Счёт этажей для обычного дома здесь не применялся. Два ракурса каждой стороны показывают одну и ту же именную модель с условным уклоном между известными уровнями улиц. Окружение в эти виды не включено. Памятник не менялся.',
  '',
  '[Запад церкви](stair-church.png) · [Южный портал](stair-churchside.png) · [Восточные арки](stair-churchrear.png)',
  '',
  'Сверка по уличным панорамам апреля 2014 наверху и мая 2014 внизу, более свежим отдельным панорамам декабря 2017, января и декабря 2018 на площади. Дальний декабрьский вид 2018 не открывает низ и боковую стену. Месяцы и точки каждого вида сохранены в [журнале](seen/visits.jsonl).',
  '',
  '## Travessa da Rua Velha между Eduardo Coelho и São Tiago',
  '',
  '[Карта участка](walk.png) · [Ряд с площади](walk-row.png) · [На уровне улицы](walk-square.png) · [Угол 2791](walk-porch.png) · [Со стороны Coelho](walk-turn.png) · [Ступени](walk-stairs.png) · [Две витрины](walk-shop.png) · [Зелёный балкон](walk-green.png) · [Шесть этажей 4949](walk-six.png) · [Фонарь](walk-lantern.png) · [Щипец](walk-attic.png) · [Дом 2591](walk-pink.png) · [Кованое ограждение](walk-light.png) · [Торец](walk-step.png) · [Входы](walk-doors.png) · [Дворы с юга](walk-west.png) · [С запада](walk-east.png) · [Дома ведущей](walk-lead.png)',
  '',
  '27.12.2026. По списку шесть участков, рядом ещё три. На пяти фасадах видны расхождения в проёмах и отделке. В трёх домах внесены исправления. По двум записям ведущей оставлены [предложения](seen/ASK.md). У одного из них возможная ошибка этажности со стороны высокой улицы. За этот проход этажи, положение домов и контуры не менялись. У четырёх дворов нет достаточного обзора. Ни одна кровля целиком не подтверждена.',
  '',
  'Повторная сверка площади по декабрю 2018, декабрю 2017 и маю 2014. Ночной дальний вид помогает сосчитать ярусы. Вблизи видны входы, переплёты и детали карниза. В точке у выхода на Eduardo Coelho есть также октябрь 2009, взят май 2014. Верхний кадр каждой пары с площади показывает состояние модели до этого прохода, сохранённое в [местном снимке данных](beco-velha-before.json). Размеры взяты из проекта. Глубина отступов и прохода приблизительна.',
  '',
  '- [2791](audit.html#2791) сохранил шесть уровней. За прямоугольной опорой открыт проход на две стороны, две ступени ведут к внутреннему стеклу. Возле него две витрины с низкими зелёными перекладинами. Выше короткие окна, четыре двери, общий зелёный балкон с четырьмя парами опор. Уточнены переплёты, отступ верхнего этажа и видимый свес. В глубине боковой улицы окна не сверены.',
  '- [4949](audit.html#4949) тоже шестиэтажный. Над витриной и правой стеклянной дверью с бордовым откосом стоят три пары окон. Выше три окна с частым переплётом. На отступе четыре соседние рамы вместо трёх. В щипце остекление с тремя стойками. В пробе верх черепицы около 39,33 м при оценке конька по обмерам 40,4 м. Уклон ограничен генератором, положение конька со двора нужно сверить отдельно.',
  '- [2591](audit.html#2591) выступает перед соседом. Четыре этажа и три оси уже совпадали. Уточнены габариты, переплёты, решётка правого входа, ступень у зелёного остекления, четыре опоры и завитки общего балкона. На коротком торце над витриной по одному окну. Подвижность левой рамы не установлена. Пропорции рядов уточнены без изменения общего числа этажей.',
  '- Со стороны Visconde da Luz кадр января 2019 слишком косой. На ближайших точках последняя доступная съёмка апреля 2014. У [3343](audit.html#3343) сверху видно пять уровней, в модели шесть. С обратной стороны подсчёт пока невозможен. У [2516](audit.html#2516) четыре этажа совпали, на фото семь осей и два балкона на пары дверей, в пробе шесть осей и раздельные ограждения. Две ограды у São Tiago переданы ведущей для проверки. Деревья у площади повторно не добавлялись.',
  '- На повороте Eduardo Coelho в ноябре 2024 вход закрывает дом 6198. Нельзя подтвердить по виду снаружи этажи и кровли [3714](audit.html#3714), [4551](audit.html#4551), [7455](audit.html#7455) и [7355](audit.html#7355). Два ракурса дворов показывают только проект. Следующий источник для них — съёмка непосредственно в переулке.',
  '',
  '## Rua Velha от Eduardo Coelho до Visconde da Luz',
  '',
  '[Карта участка](velha.png) · [На уровне улицы](velha-entry.png) · [Угол 6198](velha-corner.png) · [Свес](velha-verge.png) · [Вход](velha-panel.png) · [Взгляд снизу](velha-up.png) · [Пять осей 3894](velha-five.png) · [Три двери](velha-doors.png) · [Балкон](velha-rail.png) · [Утопленный вход](velha-inset.png) · [Соседи напротив](velha-west.png) · [Витрина 7484](velha-glass.png) · [Северный ряд](velha-north.png) · [Южный ряд](velha-south.png) · [Два дома ведущей](velha-luz.png)',
  '',
  '27.12.2026. По списку девять участков, рядом ещё пять. Достаточно хорошо видны пять домов. У трёх исправлены проёмы и отделка, у двух с Visconde da Luz расхождения записаны для [ведущей](seen/ASK.md). Новых ошибок этажности и расположения корпусов не установлено. Форма застройки, номера и привязки сохранены. Сравнение сделано с [пробой до повторной проверки](velha-before.json).',
  '',
  '- В ноябре 2024 года на повороте Eduardo Coelho хорошо видны три входа у [3894](audit.html#3894). Вернул два из них, прежнюю деревянную дверь сделал двустворчатой. Витрина между ней и правой дверью получила глухой низ. На пяти осях над лавками уточнены переплёты, кольца ограды и шесть опор под общим балконом. Пятый этаж отмечен ранее.',
  '- У [7484](audit.html#7484) вернул вход внутри широкой витрины. Он занимает часть стекла справа от середины. Вверху уточнены решётки, свёрнутый тент, переплёты и блок кондиционера. Совпали четыре этажа и две оси.',
  '- На [6198](audit.html#6198) пять ярусов. Уточнены две створки жёлтой двери под арочной фрамугой, витрины, окна, общий балкон с поворотом и плоская решётка на верхнем этаже. Под свесом добавлены резная кромка и подкосы. Дальняя часть верха за углом требует осмотра. Профили всех трёх крыш взяты из проекта. Карнизы наблюдались снизу, скаты целиком не проверены.',
  '- С востока в январе 2019 и апреле 2014 видны четыре арки у [3277](audit.html#3277) и одна общая у [4562](audit.html#4562). В пробе пять и два отдельных проёма соответственно. Обе записи ведущей оставлены без изменений. Подстриженный куст у 4562 может стоять в переносной кадке. Новых постоянных оград и посадок установить не удалось.',
  '- У семи участков в глубине и двух соседей 7075, 7174 нет достаточного обзора. Изгиб скрывает улицу со стороны Padeiras в октябре 2009 и от площади в декабре 2017. Встречного прохода через ряд Visconde da Luz не видно. Для 1248 и 6260 автоматическая разница в этажах остаётся вопросом. Следующий источник — съёмка внутри самой Rua Velha.',
  '',
  'Модель привязывает высоту к центру дверной створки с учётом ширины рамы. В группе с разной шириной проёмов у 34 домов отметка изменилась на 1–3 см, у 2546 поменялось только место для ступеней. В эти 35 входят 3894 и 6198. Поправки [записаны отдельно](seen/geometry.jsonl) и сами по себе не подтверждают осмотр. Отдельно у 7484 после восстановления входа вместо витрины отметка изменилась на 1 см. Итого 36 домов с учётом трёх новых правок фасадов.',
  '',
  '## Rua do Almoxarife от Padeiras до развилки у Eduardo Coelho',
  '',
  '[Карта участка](almo.png) · [Оба угла](almo-corners.png) · [С уровня улицы](almo-entry.png) · [Каменные рамы 4496](almo-stone.png) · [Окна 4496](almo-lights.png)',
  '',
  '[3574 с Padeiras](almo-main.png) · [Под балконом](almo-arches.png) · [Боковой вход](almo-door.png) · [Верхний балкон](almo-turn.png) · [Западная сторона](almo-west.png) · [Восточная сторона](almo-east.png) · [Участки без обзора](seen/rua-do-almoxarife.json)',
  '',
  'По списку '+almoLog.length+' участков, из них '+almoCount(o=>o.status==="blocked")+' закрыты от прямого обзора. В переулке нет панорам. Перепроверены 4496 на входе и соседний 3574 из ранних записей на Padeiras. В обеих пробных моделях уже было по три этажа. На исходной карте у 4496 четыре. В этом проходе новых исправлений этажности, контуров, положения и ориентации нет. На видах сверху показано начало всего обхода. У двух домов уточнены форма проёмов и отделка, у одного изменены также типы и расстановка входов.',
  '',
  'Четыре точки на Padeiras, только октябрь 2009. У 4496 глухое заполнение и раздвоенные камни над двумя низкими витринами, мелкие переплёты и ящик с зеленью. У 3574 вход и витрина в высоких арках с Padeiras, за углом вместо окна дверь слева и витрина справа под общей фрамугой. Добавлены кронштейны среднего балкона, козырёк у дальней лавки и две кадки с зеленью у дальней витрины. Возвращены низкий рыжий цоколь и поворот верхней решётки. Полоса за углом, дальние окна и порог за рекламой под навесом остались автоматическими. У обоих виден только край кровли. Из замеров возвращены высоты у 4496 и три плоскости у 3574. Эти правки не подтверждают всю крышу.',
  '',
  'Обзор с Rua Velha снят в ноябре 2024 и опубликован в марте 2025. Со стороны площади просмотрена отдельная сфера декабря 2017 и две точки линии мая 2014, где есть ещё октябрь 2009. У развилки дальние стены перекрывают друг друга. Дополнительно к списку ещё раз проверен обзор на 2913, 3511, 4164 и 7540. Все четыре по-прежнему закрыты. Показанные за углами высоты и входы нужно проверить при появлении уличной съёмки.',
  '',
  'При проверке высоты горшка у 3574 обнаружена та же ошибка в профиле колонн [двух крытых балконов 802 на Louça](almo-columns.png). Восемь колонн теперь стоят на своих плитах. В [истории геометрии](seen/geometry.jsonl) отмечены оба случая. У 802 остаётся ранняя запись, нужна независимая проверка на месте.',
  '',
  '## Travessa Adelino Veiga от калитки до тупика',
  '',
  '[Карта девяти участков](veiga-lane-map.png) · [Калитка у 7252](veiga-gate.png) · [Два окна и балкон](veiga-door.png) · [Вид со стороны площади](veiga-square.png) · [Два фасада](veiga-row.png)',
  '',
  '[Семь ограждений](veiga-rails.png) · [Витрины](veiga-shops.png) · [Соседний дом](veiga-gable.png) · [Под фронтоном](veiga-ledge.png) · [За воротами](veiga-lane.png) · [Записи о закрытых участках](seen/travessa-adelino-veiga.json)',
  '',
  'Сверка 27.12.2026. По списку пройдено '+veigaLog.length+' участков. Вид с улицы есть у трёх, закрыто '+veigaCount(o=>o.status==="blocked")+'. Все три видимые стены были в ранних записях. Уточнено расположение проёмов у двух домов, отделка у трёх, добавлена одна калитка. Без сдвигов участков и стен, смены ориентации или этажности. На исходной карте у 7252 было два этажа, у 2124 пять. В пробной версии до этой сверки уже стояли три и четыре соответственно. В 1297 четыре и раньше, и сейчас. На рисунках сверху показано начало всего обхода. Уровни, карниз и скаты проверяются независимо.',
  '',
  'У [входа с Rua Adelino Veiga](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2092717,-8.4298079&heading=268&pitch=-6) только октябрь 2009. У калитки плотная нижняя часть и дуга под пиками. Привязка к углам [7252](audit.html#7252) и 3155 в плане проекта. За ней нет съёмки. Ещё два подхода вне списка улицы не дали нового вида на 3182 и 7540. Вернуться к 2913 с Almoxarife и к 4164 с Padeiras. Пять этажей у 5415, 6695, 2753, 2913 и 4164 и шесть у 3511 не подтверждены.',
  '',
  'С [площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209506,-8.4295164&heading=260&pitch=25) видны лавки в декабре 2017, на соседних точках машины последняя дата май 2014. У [1297](audit.html#1297) уточнены семь отдельных верхних решёток, филёнки, фонарь, карнизы, маркизы и правая лавка. Снята ручная разбивка там, где её нельзя проверить. Два ската из замеров проекта, с площади виден свес. У [2124](audit.html#2124) слева высокая ступень с балюстрадой. Под фронтоном справа три оси. Подтверждена деталь крыши, весь план не виден. [Северный подход](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2099206,-8.4296134&heading=181&pitch=4) в ноябре 2024 не открывает дальний торец. Три дерева у скамеек уже в данных проекта.',
  '',
  '**Правка отрисовки верхних проёмов.** При разбиении дома на ярусы у балконов и остекления появлялись пороги, как на тротуаре. Снято 37 лишних каменных блоков в 13 домах, включая 2124. [Журнал изменений геометрии](seen/geometry.jsonl) отделён от посещений. По остальным двенадцати домам этот технический тест не добавляет уличных подтверждений. Из них семь имели подписанные версии и снова требуют сверки.',
  '',
  '## Travessa do Paço do Conde от угла до закрытого двора',
  '',
  '[Вдоль переулка с перекрёстка](travessa-street.png) · [Изнутри к воротам](travessa-court.png). Перспективные виды из модели. На них показаны дома и прикреплённые к ним детали. Вместо мощения показана наклонная плоскость. Дерево и соседние ряды за пределами переулка не показаны.',
  '',
  '[Карта переулка](travessa.png) · [Северный ряд](travessa-north.png) · [Две двери](travessa-pair.png) · [Фонарь](travessa-lamp.png) · [Южная стена](travessa-south.png) · [Угол](travessa-corner.png) · [Под скатом](travessa-attic.png)',
  '',
  '[Ворота](travessa-gate.png) · [Корпус за деревом](travessa-end.png) · [Закрытый двор](travessa-yard.png) · [Записи](seen/travessa-do-paco-do-conde.json) · [Вопросы ведущей](seen/ASK.md)',
  '',
  'Сверка 27.12.2026. По списку пройдены все '+travessaLog.length+' участков. В модели изменения у '+travessaCount(o=>o.model)+'. Подтверждён видимый фасад у '+travessaCount(o=>["adjusted","match"].includes(o.status))+', частично у '+travessaCount(o=>o.status==="partial")+', закрыты от обзора '+travessaCount(o=>o.status==="blocked")+'. На [перекрёстке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2095471,-8.4303781&heading=62&pitch=11) доступен только октябрь 2009. С Padeiras и Adelino Veiga в тот же месяц внутренние стены закрыты. В самом переулке и за воротами на карте покрытия нет съёмок.',
  '',
  'За этот проход изменены два числа этажей. У [7608](audit.html#7608) два этажа вместо одного и отдельно два разных окна под наклонной кромкой. Скаты подогнаны по высотам проекта. На Paço над парой окон выступает черепица. У [3182](audit.html#3182) вместо пяти этажей предварительно два. Видны скат и часть верхнего ряда, остальное закрывает крона. На стене со двора вручную заданы только два видимых окна в створе ворот. Высота опирается на карниз 26,7 м при уровне земли 20 м. В начальной пробе этого дома не было. Сравнение сделано с прежней версией из приложения в [later-baseline.json](later-baseline.json).',
  '',
  'У [1661](audit.html#1661) до подхода в пробе уже два уровня при исходных пяти. Сохранены обе отметки крыши и число уровней. С переулка видна глухая стена. У [7519](audit.html#7519) в ней один вход. Место раздела этих частей требует вида от ворот. У [7320](audit.html#7320) вместо одного проёма в каждом ряду по два. Две отдельные двери, пара окон, сверху общий балкон. На [5312](audit.html#5312) у земли чередуются два входа и два окна, выше четыре окна. На конце стены фонарь. Между углами 5312 и 1661 добавлены две створки решётки с зеленью наверху. Уточнить положение дерева и конец дороги нужно в других слоях.',
  '',
  'В этом проходе переносов, поворотов фасада и сдвигов стен нет. Изменены проёмы пяти главных и двух боковых или дворовых стен, вместе шесть домов. Отделка изменилась у шести. Вся крыша нигде не подтверждена. В блоке за решёткой [6346](audit.html#6346), [5675](audit.html#5675) и [5442](audit.html#5442) без ручных изменений. Пять этажей у 6346 и 5442 сомнительны, у 5675 автоматические два требуют проверки. Верхняя часть парных видов относится к началу обхода, изменения у 1661 и 5675 по высотам проекта были до этого прохода.',
  '',
  '## Rua do Paço do Conde между Padeiras и Adelino Veiga',
  '',
  '[Карта улицы](conde.png) · [Западный ряд](conde-west.png) · [Восточный ряд](conde-east.png) · [Портал и ниша](conde-arch.png) · [Три окна у Travessa](conde-turn.png)',
  '',
  '[Вход с Padeiras](conde-north.png) · [Балкон на скруглении](conde-corner.png) · [С площади](conde-square.png) · [Две стены у площади](conde-south.png) · [Закрытый двор](conde-yard.png) · [Записи](seen/rua-do-paco-do-conde.json)',
  '',
  'Сверка 27.12.2026. По списку улицы разобраны все '+condeLog.length+' участков, правки в пробной сборке у '+condeCount(o=>o.model)+'. Подтверждены основные черты видимых стен у '+condeCount(o=>["adjusted","match"].includes(o.status))+', частично у '+condeCount(o=>o.status==="partial")+'. Впервые изменено семь домов, повторно три угла. Для прямого вида на улицу доступен октябрь 2009. С западного подхода к Adelino Veiga в сентябре 2018 двора не видно.',
  '',
  'За этот проход исправлены два случая этажности. У [3740](audit.html#3740) и [6209](audit.html#6209) снято по два лишних этажа. Положение стен, места домов и ориентация главных фасадов сохранились. У [5630](audit.html#5630) две оси с цветочницами перенесены на правильную боковую стену. У [3295](audit.html#3295) на торце оставлена одна ось вместо двух. По сравнению с предыдущей пробной сборкой у восьми домов изменились расположение, типы или число главных проёмов. Отдельно у 5630 исправлены боковые окна и вход под навесом, у 3174 уточнены арка и вход на скруглении. На трёх участках 3425, 6209 и 7363 низ остаётся автоматическим до прямого вида. Вопросительный знак в таблице обозначает, что входы не подтверждены. Основные материалы изменены у семи домов. У трёх появились общие навесы, у двух добавлены растения, у 6979 теперь один арочный портал и ниша с фонарём.',
  '',
  'На рисунках верхняя половина показывает начало всего обхода. У [7363](audit.html#7363) изначально один этаж, до этого осмотра в модели уже было три. Отдельно у 3174 и 3295 этажи исправлены при осмотре соседних улиц. У [7154](audit.html#7154) различие между верхней и нижней картинками тоже появилось до этого прохода. Дом и [6698](audit.html#6698) за первым рядом пока без надёжного обзора, оставлены как были. Из видимых частей крыш у [7235](audit.html#7235) оформлен поворот свеса к Travessa. Ни одна крыша улицы целиком не подтверждена.',
  '',
  '## Rua Simão de Évora от Rua da Gala до Avenida Fernão de Magalhães',
  '',
  '[Карта улицы](evora.png) · [Лососевый дом и угол](evora-east.png) · [Низкие фасады](evora-west.png) · [Ресторан и сосед](evora-south.png) · [Оба угла на Gala](evora-gala.png)',
  '',
  '[Входы и стеклоблоки](evora-glass.png) · [Уступы и шахта](evora-steps.png) · [Закрытый двор](evora-yard.png) · [Вид с Louça](evora-louca.png) · [Записи улицы](seen/rua-simao-de-evora.json)',
  '',
  'Сверка 27.12.2026. По списку улицы разобрано '+evoraLog.length+' участков, правки в пробной сборке у '+evoraCount(o=>o.model)+'. Подтверждены основные черты видимых стен у '+evoraCount(o=>["adjusted","match"].includes(o.status))+', частично у '+evoraCount(o=>o.status==="partial")+'. Участок [6042](audit.html#6042) за первым рядом не виден даже с Louça. Оставлен без правок. При четырёх повторных осмотрах соседних домов впервые удалось различить часть стены 3163. Итого за проход изменены 12 домов, из них впервые 9.',
  '',
  'Этажность исправлена у '+evoraCount(o=>o.changes?.floors)+' домов. У [4849](audit.html#4849) было четыре этажа, видны два. У [5916](audit.html#5916) и [6892](audit.html#6892) было по три, виден один высокий ярус. За карнизом 5916 высоты резко падают. Общая линия карниза принята по соседнему участку, само покрытие только предположение. У [3592](audit.html#3592) отклонение угла от линии проекта уменьшено с 22 см до нуля, у [3163](audit.html#3163) пара окон теперь обращена к Louça. Дома на другой участок не переносились.',
  '',
  'На самой улице на сопоставимых этажах изменены проёмы у '+evoraCount(o=>o.changes?.upper||o.changes?.ground)+' домов и основные материалы у '+evoraCount(o=>o.changes?.finish)+'. На Louça также исправлен нижний ряд 3743. Отдельно у 3163 над воротами появились два окна на прежде глухой грани, у 5859 изменилась ширина ворот. Подсчёт проёмов в общей таблице сравнивает только существовавшие в обеих версиях ряды. У 6892 исчезнувшие ряды учтены в этажности. Изменения бортиков балконов, растений и мелких решёток указаны в журнале.',
  '',
  'У [280](audit.html#280) смоделированы две террасы, металлические ограды, зелень и шахта у входа. За низкой стеной остаются четыре проектных уровня, число перекрытий из переулка не установить. У [4625](audit.html#4625) верх отодвинут от Gala за черепичный карниз. У [6025](audit.html#6025) повторно проверены две люкарны и сделаны двускатные завершения. Целиком ни одна крыша за этот проход не подтверждена.',
  '',
  'Из [переулка](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2099109,-8.4312581&heading=166&pitch=21) и с [перекрёстка](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.210023,-8.4308185&heading=286&pitch=33) наиболее подробные свежие виды за март 2022. С [проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2097924,-8.4316112&heading=64&pitch=7) западный край виден в сентябре 2026. С [Louça](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2102166,-8.4312059&heading=166&pitch=19) доступен июнь 2026. С [Padeiras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2096271,-8.4313043&heading=350&pitch=22) только октябрь 2009, заднюю часть 280 скрывают лавки. Съёмка июня 2020 использована дополнительно для карнизов на Gala.',
  '',
  '## Rua da Gala от Louça до Padeiras',
  '',
  '[Карта улицы](gala.png) · [Углы на Louça](gala-louca.png) · [Зелёный и чёрный балконы](gala-north.png) · [Арки и старый дом под сеткой](gala-arches.png) · [Другая стена на площади](gala-square.png)',
  '',
  '[Перекрёсток Simão de Évora](gala-cross.png) · [Западный ряд](gala-west.png) · [Восточный ряд](gala-east.png) · [Углы Padeiras](gala-corner.png) · [Закрытый двор](gala-yard.png)',
  '',
  'Сверка 27.12.2026. По списку пройдено '+galaLog.length+' участков. В пробной версии изменено '+galaModels.length+' рядовых домов, включая четыре повторно осмотренных угла. Впервые исправлено домов '+galaCount(o=>o.model&&!galaCorners.has(o.no))+'. По видимым признакам подтверждено '+galaCount(o=>["match","adjusted"].includes(o.status))+', частично сверено '+galaCount(o=>o.status==="partial")+', без обзора '+galaCount(o=>o.status==="blocked")+'. За проход изменено расположение или тип проёмов у 16 домов, в том числе у пяти на боковых стенах. Основные материалы фасада изменились у 13. От исходной модели до начала обхода отделкой отличаются все 16. Число этажей на этом проходе не менялось.',
  '',
  'У 4427, 5036 и 5538 исправлены положения стен по точным контурам проекта. Отклонения углов до правки составляли 50, 28 и 22 см. Возврат угла 4910 на 20 см и четыре разворота лицевой стороны были сделаны раньше. Все номера и точки сохранены. У [4796](audit.html#4796) в списке четыре уровня, в модели два. Проверить этажность из двора пока не получилось. У [4486](audit.html#4486) видимое на ортофото светлое пятно нельзя уверенно отнести к конкретному скату. Оба остались без изменения.',
  '',
  'У [3693](audit.html#3693) на Gala три высоких яруса рядом с четырьмя у угла. У [6025](audit.html#6025) при повторном осмотре с Simão de Évora различимы две люкарны с фронтонами. Их глубину нужно проверить с высоты. Всего у '+galaCount(o=>o.roof.editCurrent)+' домов описаны правки отдельных видимых частей крыш. Изменения контура, привязки высот и перестроение сетки крыши сами по себе не подтверждают её форму. Целиком ни одна крыша улицы не подтверждена.',
  '',
  'У [6025](audit.html#6025), [5744](audit.html#5744) и [6909](audit.html#6909) добавлена зелень у ограждений или на подоконнике. На видимой части мостовой нет подтверждённых отдельно стоящих заборов, деревьев или кустов. Внутренние дворы закрыты. Сверка озеленения относится к уличной стороне.',
  '',
  'Лучшая доступная съёмка [у Louça](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2103449,-8.430871&heading=173&pitch=12) за июнь 2026, [внутри улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.210023,-8.4308185&heading=136&pitch=18) за март 2022. У 6636 после появления лесов открытого вида нет. Арки перенесены по июню 2020. На [южной части](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2098585,-8.4306734&heading=143&pitch=23) помогла съёмка апреля 2016, опубликованная в сентябре 2017. С [Padeiras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2097332,-8.430665&heading=0&pitch=15) был доступен только октябрь 2009. Сами снимки не сохранены.',
  '',
  '## Rua das Azeiteiras от Sota до Praça do Comércio',
  '',
  '[Карта улицы](azeiteiras.png) · [Общий ряд у площади](azeiteiras-row.png) · [Стены участка 5817](azeiteiras-wall.png) · [Угол с площадью](azeiteiras-corner.png) · [Низкие дома](azeiteiras-bend.png)',
  '',
  '[Парапет на Sota](azeiteiras-sota.png) · [Ящики и навесы](azeiteiras-cafes.png) · [Витрины](azeiteiras-glass.png) · [Противоположный торец](azeiteiras-west.png) · [Пять арок](azeiteiras-arches.png) · [Дома у Romal](azeiteiras-romal.png) · [Проход](azeiteiras-lane.png) · [Охристый дом](azeiteiras-ochre.png)',
  '',
  'Сверка 27.12.2026. По списку пройдено '+azeiteirasLog.length+' участков, включая повторную сверку угла 5895. На '+azeiteirasCount(o=>o.status==="blocked")+' участках дом не различим. Для '+azeiteirasCount(o=>o.status==="ask")+' участков госпиталя есть [замечания ведущей](seen/ASK.md). В пробной версии затронуто '+azeiteirasModels.length+' рядовых домов. На '+azeiteirasCount(o=>o.changes?.ground||o.changes?.upper)+' изменилось устройство проёмов, на '+azeiteirasCount(o=>o.changes?.finish)+' отделка. Ещё один дом появился впервые. Описаны видимые правки верха у '+azeiteirasCount(o=>o.roof.editCurrent)+' домов. Ни одна крыша целиком не подтверждена.',
  '',
  'Число уровней изменено на '+azeiteirasCount(o=>o.changes?.floors)+' участках. У 5060 и 5511 по два, у 4922 четыре. По открытым рядам и карнизу предварительно приняты три у 6302 и два у 6217. На 5817 два уровня обозначают высоту оставшейся кладки. Дополнительно у 3106 и 2041 число видимых уровней расходится с исходным списком именных зданий. Их геометрия не менялась.',
  '',
  'У 258, 3573, 5817 и 4922 стены снова идут по контуру проекта. Сдвиги углов прежней модели составляли соответственно 50, 28, 22 и 73 см. У 2546 и 5060 сменили сторону входа. Пропущенный 5583 восстановлен с отступом от двойной линии переулка по геометрии проекта. Максимальное расхождение с исходным контуром '+(azeiteirasModels.find(o=>o.changes.newHouse)?.changes.cornerErrorAfter??"—")+' см. Уточнить эту стену после проверки линии Travessa do Romal. В разницу по проёмам, отделке и этажности этот новый корпус не включён.',
  '',
  'Внутри улицы непрерывной серии Street View нет. У [Sota](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2083878,-8.4308183&heading=64&pitch=8) наружный вид на жёлтый дом датирован декабрём 2017, у [витрин](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2085754,-8.430699&heading=150&pitch=2) в ноябре 2026 виден низ через стекло. На [площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2090481,-8.4295154&heading=259&pitch=12) и со стороны Sota есть май 2014 и октябрь 2009, на площади также декабрь 2018. Проверены подходы от Esteireiros, Poço и через Canivetas. Даты относятся к доступным направлениям обзора.',
  '',
  'Для середины улицы использованы [четыре фотографии Threeohsix, 25.08.2025](https://commons.wikimedia.org/wiki/Category:Rua_das_Azeiteiras,_Coimbra), в том числе [проход в Beco do Romal](https://commons.wikimedia.org/wiki/File:Rua_das_Azeiteiras_com_vista_para_Beco_do_Romal,_em_Coimbra_em_Agosto_2025_-_Foto_02.jpg). Участок 5817 опознан по соседям на [фотографиях Diário de Coimbra, 25.10.2025](https://www.diariocoimbra.pt/2025/10/25/derrocada-na-rua-das-azeiteiras/). Профиль обломков приблизителен. Состояние после этой даты неизвестно. В карточках ссылки на обычные фотографии вынесены отдельно от панорам.',
  '',
  '## Avenida Fernão de Magalhães от Rua das Padeiras до реки',
  '',
  '[Карта](mondego.png) · [Ряд к реке](mondego-row.png) · [Каменный угол](mondego-corner.png) · [Мансарда](mondego-roof.png) · [Верхний этаж](mondego-upper.png) · [Вид с Sota](mondego-sota.png)',
  '',
  '[Балконы и лоджии](mondego-balcony.png) · [Аптека](mondego-shop.png) · [Голубой угол](mondego-blue.png) · [К переулку](mondego-small.png) · [Кафе](mondego-cafe.png) · [Фрамуга](mondego-door.png)',
  '',
  '[Гостиница](mondego-hotel.png) · [Торец на Granjo](mondego-return.png) · [Закрытый зал](mondego-hall.png) · [Поворот](mondego-curve.png)',
  '',
  'По проспекту состоялся первый проход всех 54 участков. В модели 44 рядовых дома. У 6881 вместо корпуса остановка. Девять остались за передним рядом. В южной части '+mondegoLots.length+' новых осмотров, правки '+mondegoNew.length+' новых домов и четырёх осмотренных прежде углов. Участки 6786 и 5041 закрыты с проспекта, Padeiras и Adelino Veiga. У 6786 четыре этажа в исходном списке и два в пробном городе. В зачёт это расхождение не вошло.',
  '',
  'Из новых домов этажность изменена у '+mondegoNew.filter(t=>t.floor).length+'. У 1244 за карнизом виден пятый ряд с отступом. У 3537 три полных этажа и тёмная мансарда, у 7381 три и широкая надстройка под отдельным листом. У 2449 два наружных ряда проёмов вместо трёх, внутреннее деление требует проверки. На повторных визитах число этажей сохранено.',
  '',
  'Переносов домов нет. Возвратов стен к контуру проекта — '+mondegoNew.filter(t=>t.restored).length+'. Изменена главная сторона у дома 3537. Среди новых домов изменены нижние проёмы у '+mondegoNew.filter(t=>t.ground).length+', верхние у '+mondegoNew.filter(t=>t.axes).length+', без повторов у '+mondegoNew.filter(t=>t.axes||t.ground).length+', отделка у '+mondegoNew.filter(t=>t.decoration).length+'. В первой копии города отсутствовал дом 3007. Сравнение сделано с сохранённой в later-baseline.json версией из приложения до этой правки. Номер и контур совпадают.',
  '',
  'Повторно уточнены нижние проёмы у всех четырёх углов. У 5468 добавлены оконная лента и скат над высокой частью при низком скосе. У 1255 уточнены вход и поднятая витрина. У 6569 на боковой стене два маленьких верхних окна. У 6233 оставлена одна арка над средним входом и добавлены низкие решётки. Прежние наблюдения сохранены. Повторные правки не удваивают счётчик центра.',
  '',
  'С учётом четырёх повторных осмотров проёмы и отделка изменены у 14 домов. На семи подтвердились основные черты видимых стен после правки, ещё на семи обзор частичный. У 11 изменены видимые детали крыши, у 2260, 2430 и 4633 проверена только кромка. Целиком подтвердить крышу пока нигде не удалось. У 3007 сохранены три плоскости крыши, уточнён оттенок черепицы. У 2430 синий цвет из палитры проекта приблизительно передаёт фиолетовые панели.',
  '',
  'Основной источник — [проспект в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2089422,-8.4317417&heading=140&pitch=15). Проёмы за фургонами сверены в мае 2025, торец у Sota в марте 2023 и мае 2014, из глубины Padeiras и Adelino Veiga есть только октябрь 2009. В карте и журнале отдельно отмечены сомнения по форме крыш и видимости фасадов. Срочных решений по ним для сборки не требуется.',
  '',
  '## Avenida Fernão de Magalhães между Carmo и Padeiras',
  '',
  '[Карта участка](magalhaes.png) · [Высотный ряд](magalhaes-row.png) · [Верхние уступы](magalhaes-steps.png) · [Угловая башня](magalhaes-tower.png) · [Арки](magalhaes-arches.png) · [Повторная сверка 668](magalhaes-olaio.png)',
  '',
  'С проспекта и соседних улиц осмотрено '+middleLots.length+' новых участков. В пробной версии изменено '+middleNew.length+' рядовых домов. На месте 6881 теперь остановка, закрытый объём исключён только из 2026 года. У 1491 и 7060 до сих пор нет обзора из двора. Повторно проверен 668 без изменения модели. Два ряда по девять осей, арки по сторонам и балкон посередине совпали с видом июня 2026.',
  '',
  'С исходной версией этажность различается у '+middleNew.filter(t=>t.floor).length+' домов. За этот проход изменены 1429 (4 → 3 и мансарда), 1436 (10 → 9 с отступом, верх требует проверки), 208 (1 → 2 только посередине) и 2050 (2 → 1). У 2050 вернули исходную высотность. У 2361 сохранили три яруса предыдущей пробной сборки, в начале обхода было пять. У 906 и 1231 на первой линии шесть и семь уровней, выше оставлены отступы. У 3375 и 3495 с Oleiros по пять балконов над двумя нижними ярусами. В глубине у всех четырёх верх требует проверки.',
  '',
  '[Oleiros с севера](magalhaes-oleiros.png) · [Южная сторона](magalhaes-south.png) · [Голубой угол](magalhaes-corner.png) · [У Metrobus](magalhaes-stop.png) · [Склады](magalhaes-lane.png) · [Двор](magalhaes-yard.png)',
  '',
  'Переносов домов целиком нет. Восстановленных по контуру домов — '+middleNew.filter(t=>t.restored).length+'. Выбор фасада изменён у '+middleNew.filter(t=>t.k!==0).length+' домов (3375, 1999, 2627, 1467). Изменились нижние проёмы у '+middleNew.filter(t=>t.ground).length+', верхние ряды на сопоставимых этажах у '+middleNew.filter(t=>t.axes).length+', без повторов у '+middleNew.filter(t=>t.axes||t.ground).length+'. У 208 дополнительно появились четыре окна на повышенной части. У 6073 ось ворот осталась на месте. Отделка изменилась у '+middleNew.filter(t=>t.decoration).length+'.',
  '',
  '[Входы над цоколем](magalhaes-school.png) · [Крылья 208](magalhaes-schoolside.png) · [Витрины и балконы](magalhaes-bazar.png) · [Переулок](magalhaes-alley.png) · [Ограды и посадки для ведущей](seen/ASK.md)',
  '',
  'У 208 добавлены четыре лестницы, малые цокольные окна с решётками и две звонницы. Высота центральной части, очертания уступов и скаты следуют данным проекта. В плане вся крыша не проверена. На проспекте и Oleiros новейшая доступная съёмка сентября 2026. С тыла у 1467 и 2361 есть март 2022. Внутри Pitorra доступен только март 2015, внешний вид перепроверен через площадку с проспекта и Oleiros в сентябре 2026. Ограды и озеленение в пробную геометрию домов не входят.',
  '',
  '## Avenida Fernão de Magalhães от кольца до Rua do Carmo',
  '',
  '[Карта участка](avenue.png) · [Поворот](avenue-corner.png) · [С кольца](avenue-blue.png) · [Ряд из трёх домов](avenue-row.png) · [Скаты](avenue-roofs.png) · [Гараж](avenue-garage.png) · [Галерея](avenue-arcade.png) · [Carmo](avenue-carmo.png) · [Угол](avenue-turn.png)',
  '',
  'Северный отрезок проспекта, '+avenueLots.length+' новых участков из 54 на улице. В пробной сборке изменено '+avenueNew.length+' домов, на '+avenueLog.filter(o=>o.status==="blocked").length+' нет обзора. По ту сторону границы участка ещё раз сверена пара проёмов у 492. Все номера и исходные точки сохранены.',
  '',
  'Ошибок этажности исправлено — '+avenueNew.filter(t=>t.floor).length+'. У 1362, 2293 и 2443 с улицы видно по четыре этажа вместо пяти. Над высоким первым этажом три ряда и скат. Углы стен выступали за контур проекта у 1362 на 54 см, у 2443 на 22 см, у 303 на 76 см. Стены возвращены к контуру у '+avenueNew.filter(t=>t.restored).length+' домов, выбор главной стены изменён у '+avenueNew.filter(t=>t.k!==0).length+' домов. Переносов домов нет. Верхние ряды изменены у '+avenueNew.filter(t=>t.axes).length+', нижние входы и окна у '+avenueNew.filter(t=>t.ground).length+', без повторов у '+avenueNew.filter(t=>t.axes||t.ground).length+'. Отделка обновлена у '+avenueNew.filter(t=>t.decoration).length+'.',
  '',
  'На [кольце в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2130674,-8.4331911&heading=157&pitch=7&fov=76) проверены 492 и 532. Короткая стена 532 с двумя витринами примыкает к 492, на проспекте три окна и ворота. Дальше [светлая решётка 1362](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2125808,-8.4331356&heading=59&pitch=23&fov=104), синие стойки 2293, [два балкона на розовой стене](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2122429,-8.4329437&heading=47&pitch=23&fov=92) и два крыла 303 по пять осей. На [углу 406](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113874,-8.4324497&heading=14&pitch=21&fov=78) высота меняется от пяти этажей [со стороны Carmo в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115891,-8.4322355&heading=334&pitch=34&fov=105) до трёх рядов с открытой стенкой над поворотом галереи. Колонны, лоджии, верхние уступы и проёмы вдоль дуги внесены по двум сторонам. Глубина дуги приблизительна.',
  '',
  '[Салон 576](avenue-salon.png) · [Ступенчатый дом 15](avenue-steps.png) · [Уступы сверху](avenue-decks.png) · [Со станции](avenue-back.png) · [Гостиница](avenue-hotel.png) · [Ряд с юга](avenue-line.png) · [Пожарная часть](avenue-fire.png)',
  '',
  'У [15 со стороны остановки](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2122429,-8.4329437&heading=249&pitch=22&fov=104) три основных ленты стекла и приподнятый угол. На [Cais da Estação](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2114859,-8.433651&heading=32&pitch=20&fov=103) низкий корпус с вертикальными рёбрами. На двух уровнях верхние крылья заканчиваются в разных местах. Стеклянный фасад [гостиницы 317](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2117308,-8.4326385&heading=253&pitch=22&fov=101) имеет пять уровней. Сзади пятый ряд над проездом виден только на панораме октября 2009, позже обзор закрыт домом на Cais da Estação. По высотам DGT июля 2024 и ортофото 2025 за кромкой передней стены продолжается скат. Шесть этажей в целом сохранены, верх отодвинут. Внутренние перепады требуют проверки.',
  '',
  'У 2062 верхняя терраса и два разных балконных ряда. [Три арки пожарной части 1439](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113874,-8.4324497&heading=257&pitch=24&fov=90) в сентябре 2026 открыты все, в июне одна закрыта. В пробе оставлены открытые проёмы, общая плита балкона и узкая башня со щелями и конической кровлей. На проспекте использован сентябрь 2026, на примыкающих улицах июнь и сентябрь 2026. Снимок марта 2023 помог рассмотреть вход за автобусом у 15. Для 576 за стоянкой доступен дополнительный вид марта 2017, для двора за 317 проверены февраль 2022 и октябрь 2009.',
  '',
  'На 1206 и 1562 нет прямого вида ни за воротами 303, ни из рампы на Simões de Castro, ни через галерею на Carmo. С двух сторон квартала за гостиницей закрыты 2869, 4714 и 1110. До осмотра со двора расхождения исходного плана с пробой у 1206, 1562 и 1110 не включены в счётчик ошибок. Ограды, уличные посадки и подходы к зданиям перечислены в [записке ведущей](seen/ASK.md).',
  '',
  '## Rua de Simões de Castro от Carmo до Avenida Fernão de Magalhães',
  '',
  '[Карта с номерами](simoes.png) · [Над магазинами](simoes-block.png) · [Надстройки 881](simoes-heights.png) · [Уступы](simoes-roof.png) · [Торец 1241](simoes-end.png) · [Балконы 918](simoes-balcony.png) · [Угол 1475](simoes-cross.png) · [Арки](simoes-arches.png) · [Жёлтый ряд](simoes-low.png)',
  '',
  'По списку на улице '+simoesLots.length+' участков с двумя вариантами написания названия. С соседними 400 и 667 проверены подходы к '+simoesLog.length+' участкам. Впервые '+(simoesLog.length-simoesRepeat.length)+', повторно '+simoesRepeat.length+'. Нет обзора у '+simoesLog.filter(o=>o.status==="blocked").length+'. В пробную модель вошли '+simoesNew.length+' новых домов. У 4160 расширены ворота, отмечены глухой торец и щипец. У 5455 и 400 основные черты видимых стен совпали. При повторном подходе к 667 двор закрыт.',
  '',
  'Исправлено расхождений этажности — '+simoesNew.filter(t=>t.floor).length+'. У 863 и 1241 теперь семь этажей вместо шести. На [виде с перекрёстка в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2125991,-8.4322862&heading=158&pitch=26&fov=91) у 1241 различимы четыре ряда по пять лоджий над двумя нижними ярусами. В двух верхних рядах остеклена центральная лоджия. [Из-за поворота](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2127535,-8.43256&heading=139&pitch=23&fov=74) видны верхний щипец и семь маленьких решёток. У [863 в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2123706,-8.432079&heading=223&pitch=35&fov=86) над зелёными полосами бежевый этаж и остекление с отступом, слева оно уходит глубже. У 1475 вместо двух этажей один высокий зал, с [боковой улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2125014,-8.4322554&heading=94&pitch=10&fov=89) два окна и вход под пологими арками. Наличие внутренней антресоли не установлено.',
  '',
  'Стены возвращены к контуру проекта у '+simoesNew.filter(t=>t.restored).length+' новых домов. Изменений направления главного фасада — '+simoesNew.filter(t=>t.k!==0).length+'. Углы 714, 2332 и 5605 выходили за контур на 106, 71 и 120 см соответственно. У 1475 главная стена теперь выходит на João de Ruão. Дома целиком не переносились. Изменены верхние ряды у '+simoesNew.filter(t=>t.axes).length+', нижние входы и окна у '+simoesNew.filter(t=>t.ground).length+', всего без повторов у '+simoesNew.filter(t=>t.axes||t.ground).length+'. Отделка обновлена у '+simoesNew.filter(t=>t.decoration).length+'. Повторная правка 4160 учтена под прежним номером один раз.',
  '',
  'У 263 [на Carmo в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2118914,-8.4316041&heading=313&pitch=6&fov=104) две группы зелёных складчатых [ворот](simoes-gates.png). С другой стороны почти глухая стена и [вход в кафе](simoes-cafe.png). За прямой стенкой [три конька](simoes-ridges.png). У 881 над шестью ярусами с улицы два плоских уступа. Назначение верхнего объёма требует проверки. На повороте [четыре низких дома](simoes-shops.png), затем [двенадцать окон у 492](simoes-turn.png) и [две пары на торце](simoes-return.png). За парапетом 714 два конька, за 464 несколько поперечных скатов. Размеры и планы по данным проекта, ортофото DGT 2025 и высотам июля 2024. Внутренние стыки кровель остаются приблизительными.',
  '',
  'В [глубине квартала](simoes-court.png) нет обзора у 573, 792, 3143 и 667 со стороны проспекта в сентябре 2026, с Carmo и Simões в июне 2026. У 573 один этаж по исходному плану и два в пробе. До появления вида со двора это не засчитано как ошибка. Замечания по ступеням, перилам, посадкам и столбикам в [ASK.md](seen/ASK.md).',
  '',
  '## Rua do Carmo от проспекта до Rua da Sofia',
  '',
  '[Карта с номерами](carmo.png) · [Угол 400](carmo-corner.png) · [Фасад с площади](carmo-steps.png) · [Верхние террасы](carmo-roof.png) · [Решётки 183](carmo-grilles.png) · [Оба угла у Sofia](carmo-sofia.png) · [Переулок](carmo-lane.png) · [Балкон 2614](carmo-balcony.png) · [Дворы](carmo-court.png)',
  '',
  'Взяты все '+(carmoLots.length)+' участков улицы, дополнительно проверены 667, 6202 и 3275. Всего '+(carmoLog.length)+' сверок, впервые '+(carmoLog.length-carmoRepeat.length)+', повторно '+(carmoRepeat.length)+'. В пробной сборке изменены пять домов. Впервые внесены 400 и 6143, уточнены 183, 2614 и 5215. У '+(carmoLog.filter(o=>o.status==='blocked').length)+' нет надёжного обзора. Номера и координаты сохранены.',
  '',
  'Исправлений этажности за этот проход — '+carmoNew.filter(t=>t.floor).length+'. За углом Sofia у 6143 на [виде июня 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2128326,-8.4305139&heading=221&pitch=0&fov=15) один ряд окон над входами. Три этажа заменены двумя. Часть стены у красной арки может относиться к 4196. Там также вероятно завышение. Для привязки нужен вид поперёк улицы. На [встречной панораме мая 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2123182,-8.4311437&heading=44&pitch=5&fov=20) середину прохода закрывают витрины и навесы.',
  '',
  'Относительно начала обхода у двух новых домов изменены проёмы на главной стене и отделка. Возвратов стен к контуру проекта — '+carmoNew.filter(t=>t.restored).length+', поворотов главного фасада — '+carmoNew.filter(t=>t.k!==0).length+'. Дома целиком не переносились. У 400 два угла выступали за контур примерно на 28 см. Теперь край галереи идёт по линии участка. При повторном осмотре трёх домов уточнены обе стены у каждого угла Sofia и одна стена 183. Эти изменения учитываются по прежним номерам один раз.',
  '',
  'У 400 совпали семь этажей только над углом. Со стороны [Terreiro da Erva в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121365,-8.4311033&heading=306&pitch=18&fov=80) к соседу видны две низкие террасы и два отступающих яруса. Проверены [галерея с улицы в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121292,-8.4317238&heading=44&pitch=5&fov=85) и [окна на Simões de Castro](carmo-simoes.png). В модели теперь четыре ряда с высокими проёмами и ограждениями, выше ряд из семи небольших окон. В обе стороны от угла идут лавки за квадратными опорами. На общем торце с 918 убраны балконы. Границы перепадов высот по проектным контурам, ортофото DGT 2025 и высотам июля 2024. Форма внутренних скатов приближённая.',
  '',
  'У 183 на [сентябрьском виде с проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115651,-8.4325452&heading=119&pitch=11&fov=74) и [на Carmo в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115891,-8.4322355&heading=151&pitch=12&fov=74) два ряда по восемь арок. В каждом ряду светлые перемычки в осях 1, 2, 6 и 7. За автомобилями на [январском виде 2023](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211493,-8.4324082&heading=117&pitch=6&fov=74) читаются последние решётки цоколя. Смоделированы все десять. Этажность, парапет и фронтон сохранены.',
  '',
  'Оба угла на [Sofia в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2127579,-8.4304461&heading=267&pitch=32&fov=90) уже имели четыре этажа. На 5215 добавлены окна со стороны Carmo, три круглых проёма, две двери со срезанными углами и две витрины. У 2614 уточнены ограждения, витрины и [боковой балкон по виду марта 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2127895,-8.4305166&heading=224&pitch=10&fov=75). На обоих углах и у 6143 уточнён профиль над карнизом. Стыки с соседними скатами остаются открытым вопросом. Полностью крыши не подтверждены.',
  '',
  'Повторный подход нужен к 4196, 5146, 5552, 5692 и 5892. Участки за 459 и у Fanado снова закрыты. Все восемь оставлены без правок. На отдельной части карты показано ещё '+(carmoOutside.length)+' соседних контуров вне списка. Замечания по ним, зелени и уличным оградам в [записке для ведущей](seen/ASK.md).',
  '',
  '## Rua Pedro Olaio и угол Rua do Carmo',
  '',
  '[Карта участка](olaio.png) · [Угловая галерея 370](olaio-arcade.png) · [Вид с площади](olaio-south.png) · [Узкий торец](olaio-west.png) · [Ворота 668 и 5355](olaio-workshop.png) · [Дом 459](olaio-balconies.png) · [Лоджии с угла](olaio-loggias.png)',
  '',
  'По списку осмотрены все '+olaioLots.length+' участков улицы. С домом 183 на углу Carmo сделано '+olaioLog.length+' сверок, из них впервые '+(olaioLog.length-olaioRepeat.length)+'. В сегодняшнюю пробу перенесены '+olaioNew.length+' новых домов. Нет надёжного обзора у 667 и 8241. Для 4335 повторно проверена разборка. Все номера и координаты сохранены.',
  '',
  'Исправлена этажность у '+olaioNew.filter(t=>t.floor).length+' домов. У [183 со стороны Pedro Olaio](olaio-car.png) теперь [три ряда с въездами внизу](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115003,-8.4318658&heading=242&pitch=14&fov=74). На [Carmo](olaio-carmo.png) и [проспекте](olaio-avenue.png) остались два. [Фронтон в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115651,-8.4325452&heading=122&pitch=19&fov=74) с тремя окнами и круглым отверстием не образует этаж. У [5355 в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211327,-8.4317536&heading=287&pitch=17&fov=51) вместо трёх оставлены два. Над узкими воротами две вентиляционные полосы и одно окно. У [668](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112343,-8.4316818&heading=270&pitch=18&fov=90) уже было два этажа, на каждом теперь девять осей вместо семи. Под центральным балконом дверь, по краям две арки с решётчатыми фрамугами.',
  '',
  'Переносов домов нет. Возвратов стен к контурам проекта — '+olaioNew.filter(t=>t.restored).length+', изменений стороны главного фасада — '+olaioNew.filter(t=>t.k!==0).length+' (183 и 370). По основным стенам изменены проёмы у '+olaioNew.filter(t=>t.axes||t.ground).length+' домов, в том числе наверху у '+olaioNew.filter(t=>t.axes).length+' и внизу у '+olaioNew.filter(t=>t.ground).length+'. Уточнена отделка у '+olaioNew.filter(t=>t.decoration).length+'. Категории пересекаются.',
  '',
  'На углу 370 магазины отступают за круглые опоры с [Pedro Olaio в июне](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110484,-8.4316161&heading=245&pitch=30&fov=82) и [со стороны площади в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107975,-8.4321339&heading=53&pitch=24&fov=66). У [459 с юга](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115003,-8.4318658&heading=330&pitch=16&fov=80) в июне 2026 совпали шесть этажей. Над витринами четыре ряда по семь лоджий с горизонтальными перилами. Выше восемнадцать окон между лестничными полосами. [В глубине за 459](olaio-court.png) вид на 667 закрыт также с проспекта и с Simões de Castro. Участок оставлен без правок.',
  '',
  '[Кровли 183, 5355 и 668](olaio-roofs.png) уточнены по ортофото DGT 2025 и высотам DGT 2024 в проекте. Для 183 сделана плоская середина между скатами и низкая площадка у проспекта. Ступени в глубине и покрытие требуют сверки. Для 370 уточнены смещение технического помещения и видимый с площади металлический каркас. Ни одна кровля на этом участке не зачтена полностью.',
  '',
  'Повторный осмотр [у стройки](bacalhau-site.png) с трёх точек [в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109583,-8.4315543&heading=37&pitch=0&fov=66) и сравнение с [мартом 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110609,-8.431621&heading=74&pitch=-9&fov=74), [июнем 2020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110121,-8.4315935&heading=74&pitch=-9&fov=74) и [октябрём 2009](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110365,-8.4316018&heading=74&pitch=-9&fov=74). Корпус 4335 исчез. Спуск с перилами виден перед ограждением, за щитами судьба жёлтого навеса 8241 остаётся неясной. Временная ограда и озеленение описаны в [записке ведущей](seen/ASK.md).',
  '',
  '## Beco do Bacalhau и стройка у Rua Pedro Olaio',
  '',
  '[Карта переулка и стройки](bacalhau.png) · [От Direita](bacalhau-direita.png) · [Угол 3851](bacalhau-corner.png) · [Склады на Nogueira](bacalhau-gates.png) · [Ворота на повороте](bacalhau-bend.png) · [Двор](bacalhau-court.png)',
  '',
  'С двух концов переулка и со стороны стройки осмотрены все '+bacalhauLots.length+' участков списка. С соседними домами всего '+bacalhauLog.length+' осмотров, из них впервые '+(bacalhauLog.length-bacalhauRepeat.length)+'. Впервые изменены '+bacalhauNew.length+' дома. Уточнены шесть из семи повторно осмотренных, 5946 оставлен без правок. Пять дворовых участков в переулке и 8241 за оградой остаются без надёжного вида. Повторный обход нужен также по вопросам в [журнале](audit.html#1074).',
  '',
  'У [1074 в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109583,-8.4315543&heading=73&pitch=9&fov=75) видны небо в проёмах и две стяжки. [В пробной модели](bacalhau-gable.png) оставлены стены, на торце четыре проёма под рядом из шести, ещё два у балкона в щипце. Сведения о семи осях основной стены пока по [виду марта 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109668,-8.4312626&heading=308&pitch=24). Верхний балкон сохранился, ограждения под ним уже нет. Сравнение [площадки в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110484,-8.4316161&heading=73&pitch=6&fov=40) с [мартом 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110609,-8.431621&heading=73&pitch=6&fov=40) и ортофото проекта показало разборку двух корпусов. [2967 и 4335](bacalhau-site.png) убраны только в версии на сегодня. Номера и координаты сохранены. После стройки проверить заново.',
  '',
  'Из новых домов с исходной версией расходятся по высоте два. У [5402 со стороны Nogueira в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115011,-8.4312891&heading=132&pitch=5&fov=27) один этаж вместо двух. У [белого 7009](bacalhau-white.png) за складами [в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2111359,-8.4316651&heading=63&pitch=4&fov=19) три ряда вместо двух. Перед осмотром в пробе уже были один и три. Новых исправлений числа этажей в этом проходе нет. Два разобранных корпуса учтены отдельно. Переносов нет. У 5402 стены возвращены к контуру проекта, максимальное отклонение углов сократилось с 1,5 м до нуля. У 1826 изменена сторона главного фасада. По сопоставимым главным стенам изменены проёмы у '+bacalhauNew.filter(t=>t.axes||t.ground).length+' новых домов, верхние у '+bacalhauNew.filter(t=>t.axes).length+', нижние у '+bacalhauNew.filter(t=>t.ground).length+'. У [1826](bacalhau-hall.png) прежде не было сопоставимого ряда проёмов. Теперь на белом торце три группы по три узких окна. Внутренние перекрытия за стеной не видны. Отделка уточнена у '+bacalhauNew.filter(t=>t.decoration).length+' новых домов.',
  '',
  'Если считать все видимые стены, за проход изменены проёмы у восьми домов. Это три новых дома и пять повторных осмотров (3851, 5263, 5889, 4588, 1074). У семи изменилась отделка стен, заполнений или краёв крыши. Восемь записей описывают работу с видимой частью крыши или щипцом, включая три уточнения прежних правок. Поросль на карнизе 5889 и скрытые за щитами детали оставлены на повторную сверку.',
  '',
  'При повторной сверке у [угла с Direita](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115495,-8.4307558&heading=217&pitch=12) уточнены арки, окна и две заложенные ниши за углом 3851. Для [бока 3851](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115882,-8.4308202&heading=196&pitch=25) пригодился март 2015. У [5263 и 5889](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2116101,-8.4308548&heading=185&pitch=-12) по видам января 2022 и июня 2020 различаются высота кирпичной закладки и две остеклённые двери. Уточнены ворота 4588 и общий край над 7092. Глубина скатов требует повторной проверки. На [строительной площадке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112343,-8.4316818&heading=68&pitch=7&fov=50) отдельная стена и ограда переданы [ведущей](seen/ASK.md).',
  '',
  'Для контуров использован план проекта. Покрытия сверены с Ortofotomapas 2025, DGT, CC BY 4.0, и точками съёмки июля 2024 в проекте. По более новым панорамам проверена сохранность. Снимки Google не сохранялись, размеры по ним не снимались.',
  '',
  '## Adro de Santa Justa и Rua da Nogueira',
  '',
  '[Карта с границей верхнего крыла](adro.png) · [Объёмы у Nogueira](adro-steps.png) · [Стены с Carmo](adro-yard.png) · [Белые фасады у площади](adro-square.png) · [У пустыря](adro-east.png) · [Входы по Adro](adro-west.png)',
  '',
  'В двух списках '+adroLots.length+' участков, включая повторную проверку 5946. Взяты смежные углы 4160, 5455, 4588. В пробной модели '+adroNew.length+' новых домов. Повторно проверены '+adroRechecked.join(', ')+'. По сравнению с исходной версией этажность изменена у '+adroNew.filter(t=>t.floor).length+' новых домов, возвращены углы проектного контура у '+adroNew.filter(t=>t.restored).length+', изменена главная сторона у '+adroNew.filter(t=>t.k!==0).length+'. Переносов участков нет. Изменены проёмы главного фасада у '+adroNew.filter(t=>t.axes||t.ground).length+', из них верхние у '+adroNew.filter(t=>t.axes).length+', первые этажи у '+adroNew.filter(t=>t.ground).length+'. Отделка изменилась у '+adroNew.filter(t=>t.decoration).length+'.',
  '',
  'У [6828 в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2119855,-8.4311353&heading=186&pitch=22) два ряда парных окон над зелёными дверями, всего три уровня. Напротив у 6116 сохранились [стены открытого двора](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2119221,-8.4312178&heading=270&pitch=4). На [панораме июня 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211829,-8.4317079&heading=54&pitch=5&fov=60) видно, где заканчивается крыша соседей. У 6116 остался один ярус стены без кровли. У [складов 7092 и 4588](adro-gates.png) по одному уровню. Границу между ними и дальнюю часть ската нужно проверить из переулка.',
  '',
  'У 107 [пять этажей с Pedro Olaio в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115003,-8.4318658&heading=66&pitch=25), вдоль [Nogueira в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115011,-8.4312891&heading=292&pitch=17) только два. [Уличное крыло](adro-wing.png) стало ниже, [жилые этажи](adro-carmo.png) остались на западной стороне. Это отдельное исправление формы при неизменном максимуме этажей. Дворовая граница террасы принята по углам проектного плана. Проверить сверху.',
  '',
  'У [мастерских 933](adro-arches.png) четыре арки на Direita и ещё одна за углом. [Шов с красной частью 6752](adro-join.png) сверял по [сфере ноября 2017](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121944,-8.4307602&heading=210&pitch=4&fov=25) и [марту 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121365,-8.4311033&heading=143&pitch=2&fov=35). Май 2014 показывает состояние до отделки. У 6752 поднят цоколь и уточнены два окна, у 5946 добавлены [дворовые балконы](adro-back.png). У 5966 две площадки и вертикаль жалюзи подтвердились, модель оставлена без изменений. Целиком крыши не подтверждены.',
  '',
  '## Beco do Fanado и Beco de São Boaventura',
  '',
  '[Карта двух переулков](fanado.png) · [Ряд со стороны площади](fanado-square.png) · [Пара балконов](fanado-pair.png) · [Поворот за белой стеной](fanado-pink.png) · [Мансарда и соседние дома](fanado-attic.png) · [Стена переулка](fanado-lane.png)',
  '',
  'В двух переулках '+fanadoLots.length+' участков. Впервые изменено в пробной модели '+fanadoNew.length+'. Повторно уточнены '+fanadoRechecked.join(', ')+'. [Двор у 3275 и 6202](fanado-yard.png) не просматривается ни от площади, ни с Sofia. Оба остаются в очереди. Сравнения показывают исходную копию до обхода и свежую пробную модель.',
  '',
  'В сравнении с исходной версией этажность различается у '+fanadoNew.filter(t=>t.floor).length+' домов. У 5758 четыре этажа вместо двух, к этой проверке в модели уже было четыре. У розового 4654 оставил четыре до карниза вместо пяти. Стена видна частично, возможный пятый уровень за карнизом требует повторного осмотра. Адреса и координаты не менялись. Восстановлены углы проектного контура у '+fanadoNew.filter(t=>t.restored).length+', изменена главная сторона у '+fanadoNew.filter(t=>t.k!==0).length+'. У новых домов изменена расстановка окон и входов на главной стене у '+fanadoNew.filter(t=>t.axes||t.ground).length+', отделка у '+fanadoNew.filter(t=>t.decoration).length+'. При повторном осмотре 3671 уточнено деление витрин и цвет двери, у 4420 остекление, ширина входов и два синих медальона, у 5323 дуги верхних дверей и правого входа.',
  '',
  'На [виде от Adro в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.212064,-8.4310514&heading=40&pitch=10&fov=28) у 6230 три прямоугольных окна в тёмной мансарде. 6932 закрыт лесами. Использованы [ноябрь 2017](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121944,-8.4307602&heading=29&pitch=19&fov=35) и [май 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2122361,-8.4306564&heading=37&pitch=12). На [фасаде 1405](fanado-dormers.png) два круглых проёма и два слуховых окна. [Боковая стена на подъёме](fanado-boaventura.png) частично видна от [Moreno в мае 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2120679,-8.4305291&heading=33&pitch=18).',
  '',
  '[Ступень над террасой 2945](fanado-bend.png) · [Ряд крыш на площади](fanado-tops.png). Это виды трёхмерной модели. Для 2945 из проекта сохранены обе отметки плоских частей и линия между ними. У 4654 сохранены два ската и труба, у 5323 обе плоскости крыши. На входе в São Boaventura со стороны переулка порог 1405 поднят отдельно по модели рельефа. На противоположной стороне у 548 разница между двумя этажами в [именной модели](fanado-college.png) и четырьмя видимыми с площади передана в [ASK.md](seen/ASK.md). В счёт исправлений этот дом не включён.',
  '',
  '[Вход с Sofia](fanado-sofia.png) · [Угловые лоджии 2945](fanado-corner.png) · [Угол 7106](fanado-pharmacy.png). На [съёмке июня 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2125313,-8.4302432&heading=238&pitch=20) различимы четыре закруглённых балкона над витринами, выше ограда террасы. В глубине оставлен верхний объём по проекту. Назначение шестого уровня пока не установлено. У соседнего узкого дома один общий балкон и две низкие решётки. [Севернее в том же месяце](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2126833,-8.4303791&heading=228&pitch=18) подтверждены три балкона над магазинами 3671. Общий план крыш с улиц не проверен.',
  '',
  '## Beco do Castilho и Terreiro da Erva',
  '',
  '[Карта квартала](castilho.png) · [Вход с Direita](castilho-entry.png) · [Боковые окна 4923](castilho-right.png) · [За поворотом](castilho-left.png) · [Во дворе](castilho-inside.png)',
  '',
  'В двух списках '+castilhoLots.length+' участков. Впервые перенесены в модель '+castilhoNew.length+' дома. У '+castilhoBlocked+' нет достаточного вида. Повторно уточнены '+castilhoRechecked.join(', ')+'. Два угла 3822 и 4923 входят и в список Каштилью. Ещё два двора 6904 и 7827 остаются без обзора. Повторно сверены 3394, 5910 и 5324 у Rua Moreno. В марте 2022 у 5324 уже видна низкая белая стена с фрагментом арки, рядом скульптура. [Уточнение для ведущей](seen/ASK.md). На иллюстрациях исходная модель до начала обхода и свежая проба.',
  '',
  'С исходной этажностью у новых домов расходятся '+castilhoNew.filter(t=>t.floor).length+'. У [5323](castilho-north.png) четыре этажа вместо двух, у [6752](castilho-red.png) один вместо двух. В обоих случаях проба до прохода уже показывала верное число. Вручную этажность не менял. У 560 остаётся неподтверждённое расхождение в один этаж. Переносов домов нет. Возвращено к проектному контуру '+castilhoNew.filter(t=>t.restored).length+', изменена сторона фасада у '+castilhoNew.filter(t=>t.k!==0).length+'. На новых основных стенах изменены проёмы у '+castilhoNew.filter(t=>t.axes||t.ground).length+' домов, отделка у '+castilhoNew.filter(t=>t.decoration).length+'. Второй раз изменены проёмы у четырёх, отделка и переплёты у 4923. Если учитывать и боковые стены, проёмы уточнены у всех восьми.',
  '',
  '[Ряд у площади](castilho-portal.png) · [Арка 6283 и заделанные входы 3165](castilho-arch.png) · [Угловой дом 5966](castilho-corner.png) · [Фасад 3205](castilho-east.png) · [Щипец к Rua Moreno](castilho-side.png)',
  '',
  'У 3822 появилась фрамуга над дверью. В 4923 окна и дверь в глубине переулка видны лишь в октябре 2009, на [январском виде 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115495,-8.4307558&heading=60&pitch=15) их закрывает соседняя стена. У 3165 на длинной стене пять следов проёмов внизу, один с лучковой перемычкой. В 5966 добавлены две оси на узком торце и светлая вальмовая крыша. Тёмное завершение над стеной легко принять за плоскую кровлю.',
  '',
  'Для 6752, 5323 и 3205 пригодился [вид у Adro de Santa Justa в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.212064,-8.4310514&heading=55&pitch=10). Со стороны [портала в январе 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211673,-8.4309507&heading=57&pitch=5&fov=26) и [площади в мае 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2119451,-8.4308034&heading=153&pitch=12) видны разные стадии работ по соседству. На круговом снимке с площади указана съёмка в ноябре 2017, в карточке декабрь. Слой вида сверху не датирован. Даты публикаций мэрии не равны датам съёмки. В [мае 2025](https://www.coimbra.pt/2025/05/cm-de-coimbra-vai-concluir-arranjo-urbanistico-do-terreiro-da-erva-com-nova-empreitada/) различим пятый ярус с отступом у 3205, в [августе 2026](https://www.coimbra.pt/2026/08/arrancam-os-trabalhos-para-concluir-intervencao-no-terreiro-da-erva/) видны балконы 5966 и закрытые проёмы 3165.',
  '',
  '## Rua Moreno, Terreiro и Travessa do Marmeleiro',
  '',
  '[Карта квартала](marmeleiro.png) · [Вход с площади](marmeleiro-entrance.png) · [Фасад](marmeleiro-front.png) · [Боковая стена](marmeleiro-side.png) · [Чердаки на Sofia](marmeleiro-attic.png) · [Портал и балконы](marmeleiro-arch.png)',
  '',
  'В списке трёх улиц '+morenoLots.length+' участка. В модель впервые перенесено '+morenoNew.length+', повторно проверен 5123, на особую модель передан 5324. У '+morenoBlocked+' фасадов нет надёжного обзора. Пересмотрены также шесть домов на Rua da Sofia и два закрытых участка у Arco do Ivo. Сравнения показывают исходное состояние до начала всего обхода и свежую пробу. В журнале отдельно описаны правки этого прохода.',
  '',
  'На [входе в Rua Moreno](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2120679,-8.4305291&heading=102&pitch=13) и [с площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2122361,-8.4306564&heading=146&pitch=4) последний вид за май 2014. Два этажа 3394 совпали. Развернул витрину к площади, исправил два ряда проёмов, сделал светлую боковую стену с серым низом и прямой парапет над оливковой стеной. Дом остался на месте. У 5910 видны следы прежней лестницы и три полосы штукатурки на открытом торце. Это не доказательство высоты уцелевшего дома.',
  '',
  'На участке 5324 отдельно стоящее здание есть на [съёмке с запада](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2120697,-8.4307938&heading=100&pitch=7), но в пробе оно отсутствует. По положению это, вероятно, объект с остатками старой Santa Justa. [Муниципалитет указывает оба адреса](https://www.coimbra.pt/2017/06/cmc-compra-edificio-no-terreiro-da-erva-onde-se-encontram-vestigios-de-igreja-romanica-de-santa-justa/). В инвентаре три уровня, в контуре проекта один. [Запись 9779 на странице 47](https://www.cm-coimbra.pt/wp-content/uploads/2022/02/Imoveis-Dominio-Privado.pdf#page=47). После съёмки проводились работы. [Описание города за май 2025](https://www.coimbra.pt/2025/05/cm-de-coimbra-vai-concluir-arranjo-urbanistico-do-terreiro-da-erva-com-nova-empreitada/). Нужна проверка современной высоты. До решения ведущей не добавлял сюда рядовой дом и не переносил старую сетку, парковку и зелень.',
  '',
  'На [Rua da Sofia в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2118429,-8.429626&heading=228&pitch=30) у 3337 и 4734 по три полных этажа. Добавлены низкие окна над черепичным свесом. Внизу видны пологие дуги и стеклянные двери. У 5123 сохранил слуховое окно над левой осью. Для 5123, 3337, 4734, 3807, 2828, 3711 и 3394 пересчитал высоту карниза и конька по LiDAR проекта, сохранив число этажей. У 2754 высокий портал. Для него ориентиром служат нижняя и верхняя оценки высот кровли из того же источника. Пропорции проёма и треугольного завершения приблизительны. У [3807 и 2828](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2119946,-8.4297697&heading=243&pitch=22) уточнены витрины, дуги и решётки. У [3711 и 2754](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2121481,-8.4299091&heading=209&pitch=25) видны полукруглые арки и шестиугольный проём под фронтоном. Ранее он был восьмиугольным.',
  '',
  'Новых ручных исправлений этажности и сдвигов дома нет. Поворотов фасада у новых домов '+morenoNew.filter(t=>t.k!==0).length+', возвратов к контуру '+morenoNew.filter(t=>t.restored).length+'. Уточнены проёмы и отделка у '+(morenoNew.length+morenoResurvey.length)+' домов, повторные правки в общий итог второй раз не входят. Первоначальные расхождения по высоте у 3337 и 3807 уже были исправлены ранее.',
  '',
  'Требуют проверки с места [Terreiro](marmeleiro-square.png), [Travessa](marmeleiro-travessa.png), [южная](marmeleiro-south.png) и [северная](marmeleiro-north.png) стороны Moreno. [Март 2022 со стороны Arco do Ivo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113834,-8.4303848&heading=46&pitch=7) и [июнь 2026 со стороны Rua Nova](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115124,-8.4293497&heading=241&pitch=7) не дают сквозного обзора. Восьми изменениям числа этажей в промежуточной сборке пока нет подтверждения. На 4924, 6851, 7134 и 7196 разница в два этажа, на 6421, 6653, 6771 и 6920 в один.',
  '',
  '## Rua do Arco do Ivo от Rua Direita к Terreiro do Marmeleiro',
  '',
  '[Карта улицы](ivo.png) · [У входа](ivo-corner.png) · [Левый ряд](ivo-west.png) · [Правый ряд](ivo-east.png) · [Дворы](ivo-yard.png) · [История сверок](seen/visits.jsonl)',
  '',
  'Из '+ivoLots.length+' участков различимы '+ivoSurvey.length+'. Без надёжного обзора остались '+ivoSkipped+'. Ещё раз осмотрены два угла на Direita. В исходной и пробной версиях у новых домов различаются число этажей у '+ivoCount(t=>t.floor)+', контуры у '+ivoCount(t=>t.restored)+', сторона фасада у '+ivoCount(t=>t.k!==0)+'. Изменены верхние проёмы у '+ivoCount(t=>t.axes)+', нижние у '+ivoCount(t=>t.ground)+', всего у '+ivoCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+ivoCount(t=>t.decoration)+'. Переносов домов нет. Повторные правки 6185 и 6811 не прибавлены второй раз.',
  '',
  'Вручную изменено общее число уровней у двух домов. У 5710 исходно два, до ручной правки три. Сохранил три у прохода и добавил четвёртый в глубине. У 6601 убрал одно деление из четырёх, сохранив высоту карниза по проекту. Третий случай касается формы. В начале у 4980 два этажа, перед осмотром уже три. Оставил два на улице и отодвинул верхний объём к излому плана. Высота над двором не подтверждена.',
  '',
  'На [последней панораме у входа](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113834,-8.4303848&heading=44&pitch=15) за март 2022 у белого угла 6185 после глухого участка идут окно и две двери. Дверь на смежном торце принадлежит 5710. [Отступ над двумя домами](ivo-step.png) виден и [с Rua João Cabreira](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112779,-8.4304089&heading=25&pitch=20). У 6811 подтверждены два общих балкона и глухая розовая стена, уточнён серый низ. На 6352 тёмный верх и бордовая стена, проёмы лучше всего различимы в июне 2020.',
  '',
  '[Низкий торец 4980 и высокий дом 6601](ivo-return.png) различимы в марте 2022. Окна вдоль правой стены удалось разделить по смещённому кадру марта 2015 в списке дат у входа. На нём у 6601 три верхних окна с дугами, ниже ещё ряд и высокий входной этаж. Проверить с близкого расстояния оба нижних ряда, дом 4358 и примыкание 6639. Полные крыши с улицы не видны.',
  '',
  '[Со стороны Sofia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2119189,-8.4296981&heading=196&pitch=15) в июне 2026 обзор закрыт. [Из устья Beco do Castilho](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115495,-8.4307558&heading=55&pitch=15) в январе 2022 внутренние дворы не видны. В глубине прохода различимы две трубы, светлая стена и навес. Привязка к номеру не подтверждена. Изменения 5721 с двух на три этажа и 7491 с одного на три остались без зачёта. Молодое деревце, скамьи и фонари переданы [ведущей](seen/ASK.md).',
  '',
  '## Rua Nova и Travessa da Rua Nova',
  '',
  '[Карта участка](nova.png) · [Угол на Direita](nova-corner.png) · [Стена без крыши](nova-wall.png) · [Фасады на Софии](nova-sofia.png) · [Журнал](seen/visits.jsonl)',
  '',
  'По спискам двух улиц удалось осмотреть '+novaDone+' из '+novaLots.length+' участков. Впервые в сборке '+novaSurvey.length+'. Ещё '+novaSkipped+' закрыты от обзора. Дом 8014 уже учтён с Rua Direita. Повторно проверен 5123 из соседнего ряда. [Запад](nova-hidden-west.png) и [восток](nova-hidden-east.png) скрытого ряда показаны для следующего обхода. Верхняя панель показывает модель в начале всего обхода. Сведения о числе этажей в нижней панели могут отличаться из-за промежуточных изменений проекта.',
  '',
  'У трёх новых участков по сравнению с началом обхода изменилось число ярусов у '+novaCount(t=>t.floor)+', восстановлено контуров '+novaCount(t=>t.restored)+', изменена сторона фасада у '+novaCount(t=>t.k!==0)+'. Изменены верхние проёмы у '+novaCount(t=>t.axes)+', нижние у '+novaCount(t=>t.ground)+', всего у '+novaCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+novaCount(t=>t.decoration)+'. В этот проход дома не переносились. Ручных замен числа этажей не было. Отличие у 3427 с четырёх на три яруса появилось до осмотра. Изменения 8014 и 5123 в общий итог повторно не добавлены.',
  '',
  'У 3427 на [съёмке с Софии в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115124,-8.4293497&heading=241&pitch=-1&fov=15) за проездом видна открытая изнанка стены. С [Direita](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112227,-8.4300722&heading=31&pitch=36) последняя прямая съёмка марта 2022 закрыта щитом. Раскладка трёх и двух осей видна до щита, в том числе в мае 2014. Вместо лавки и жилого объёма с крышей в модели две смежные стены с заложенными проёмами. Вторая стена показана приближённо. У [8014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112722,-8.4301774&heading=71&pitch=35) уточнена прямоугольная кованая фрамуга под каменным завершением.',
  '',
  'На [Софии у входа в Rua Nova](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2116854,-8.429486&heading=228&pitch=16) в июне 2026 видны четыре уровня у [3645](nova-south.png) и [4414](nova-blue.png). Над общим балконом у белого дома два ряда по три окна. На голубой стене над арками по рядам три, два и два окна. У [5123](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2117649,-8.4295559&heading=228&pitch=25) слуховое окно над левой осью. За углами дальняя часть боковых стен скрыта.',
  '',
  'Сквозных панорам Rua Nova нет. С [площадки у Direita](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2111459,-8.429894&heading=349&pitch=12) над кладкой видны белая балюстрада и два круглых продуха на охристой стене. Проверить по входам, к каким участкам они относятся. Изменение 7188 с одного этажа до трёх в промежуточной сборке пока не подтверждено. Участки без обзора и условия возвращения записаны в [ведомости Rua Nova](seen/rua-nova.json). Для [второй улицы](seen/travessa-da-rua-nova.json) указаны оба номера. Рабочие ограждения и зелень отмечены в [записке ведущей](seen/ASK.md).',
  '',
  '## Rua João Cabreira от Rua Direita до Rua Pedro Olaio',
  '',
  '[Карта улицы](cabreira.png) · [Наблюдения](seen/rua-joao-cabreira.json) · [Повторные сверки](seen/visits.jsonl) · [Ограды и зелень](seen/ASK.md)',
  '',
  'По списку улицы осмотрено '+cabreiraDone+' из '+cabreiraLots.length+'. Новых домов в пробной сборке '+cabreiraSurvey.length+'. На [розовом углу 6811](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2112779,-8.4304089&heading=20&pitch=25) уже совпадали четыре уровня, две оси и две общие решётки. Уточнены обрамления, свес, ширина нижних проёмов и прямой верх дверей за второй решёткой. Угол уже посчитан с Rua Direita. У 2122 добавлены четыре окна со стороны проспекта. Стены 5633 и 6185 осмотрены повторно без правок. Март 2022 был последней доступной датой в этих точках.',
  '',
  'Из пяти новых домов этажность изменена у '+cabreiraCount(t=>t.floor)+', стены восстановлены по контуру проекта у '+cabreiraCount(t=>t.restored)+', сторона фасада изменена у '+cabreiraCount(t=>t.k!==0)+'. Переносов домов нет. Верхние ряды изменены у '+cabreiraCount(t=>t.axes)+', нижние проёмы у '+cabreiraCount(t=>t.ground)+', всего у '+cabreiraCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+cabreiraCount(t=>t.decoration)+'.',
  '',
  'У 1074 с [нижней улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109668,-8.4312626&heading=336&pitch=16) три этажа вместо двух. Со стороны [Rua Pedro Olaio](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108606,-8.4315157&heading=52&pitch=10) над двором два ряда, выше пара дверей на общий балкон в щипце. Нижняя часть со двора скрыта. Так выглядело в марте 2022. [Повторная сверка по июню 2026](bacalhau-gable.png) показала разобранную кровлю и стены без остекления.',
  '',
  'У [1650](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110776,-8.4309352&heading=292&pitch=11) заполнены раствором все верхние проёмы. Слева внизу красный вход. Рядом пять арок 2677. С [проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109464,-8.4306295&heading=301&pitch=6) виден короткий балкон 2099 под глухой серединой верхнего ряда. [Галерея 4840](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109464,-8.4306295&heading=5&pitch=12) отступает за парапет. Стык с белой частью 2122 и назначение двух тёмных панелей на черепице требуют уточнения.',
  '',
  '[Западный ряд](cabreira-west.png) · [Щипец над двором](cabreira-gable.png) · [Арки и балкон](cabreira-arches.png) · [Излом у галереи](cabreira-east.png) · [Розовый угол](cabreira-corner.png) · [Торец 5633](cabreira-end.png) · [В глубине переулка](cabreira-lane.png)',
  '',
  '## Rua Direita от Praça 8 de Maio до Rua da Nogueira',
  '',
  '[Карта улицы](direita.png) · [Наблюдения](seen/rua-direita.json) · [Журнал осмотров](seen/visits.jsonl)',
  '',
  'По списку улицы осмотрено '+(direitaLots.length-direitaLeft)+' из '+direitaLots.length+'. Два угла площади 1847 и 2662 сверены повторно без замены прежних записей. Ещё '+(direitaIds.size-direitaLots.length)+' фасадов выходят на эту улицу с соседних участков. Из '+direitaIds.size+' осмотров с моделью совпали видимые признаки у '+direitaLog.filter(h=>h.status==='match'||h.status==='adjusted').length+', частичная сверка у '+direitaLog.filter(h=>h.status==='partial').length+'.',
  '',
  'В пробной модели изменены '+direitaSurvey.length+' дома. С начала обхода этажность отличается у '+direitaCount(t=>t.floor)+', стены возвращены к контуру у '+direitaCount(t=>t.restored)+', сторона фасада изменена у '+direitaCount(t=>t.k!==0)+'. Переносов домов нет. Верхние ряды изменены у '+direitaCount(t=>t.axes)+', нижние проёмы у '+direitaCount(t=>t.ground)+', всего у '+direitaCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+direitaCount(t=>t.decoration)+'.',
  '',
  'В промежуточной версии до ручной сверки уже изменилось число этажей у 7131 и 5966. В этом проходе исправлено ещё десять. У 4741 и 8014 снято по этажу. У 3917 и 5633 к трём добавлен четвёртый, у 7052 к двум третий. У 7411 над дверями видны четыре яруса. На месте одноэтажных 8064, 7747, 7426 и 8152 показаны четыре яруса. Их верхние окна и состояние после работ требуют повторного осмотра.',
  '',
  'У [распорок](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110779,-8.429672&heading=202&pitch=59) в июне 2020 видны ярусы над входом 7411. Часть северной стены разобрать удаётся только [в мае 2014](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110589,-8.4295399&heading=30&pitch=10). На [повороте в марте 2022](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2111101,-8.4297918&heading=125&pitch=30) видны поросль и заложенная витрина у 6755. Временные подпорки не переносились.',
  '',
  'У [Arco do Ivo](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2113834,-8.4303848&heading=345&pitch=42) в марте 2022 у 6185 три этажа с главной улицы и ещё один в глубине. У голубого 2122 белая часть отодвинута за двухэтажную стену. В январе 2022 у [входа 4957](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211673,-8.4309507&heading=183&pitch=-3) и на углу 3165 штукатурка скрывает заложенные проёмы. Со стороны [Rua da Nogueira](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.21173,-8.4310968&heading=128&pitch=24) в марте 2022 видна пара маленьких окон на боковой стене 5946.',
  '',
  'Для '+direitaCount(t=>t.r.front?.profile)+' домов взяты отметки высот из проекта. У 5966 виден прямой край, за ним принята плоская крыша. Верхняя отметка замеров выше этой плоскости, надстройки по ней не дорисованы. С улицы видны карнизы, отдельные уступы и свесы. Полностью проверить скаты не удалось.',
  '',
  'Виды модели до и после сверки',
  '',
  '[Север у площади](direita-east-north.png) · [Южный угол у площади](direita-square.png) · [Юг у стройки](direita-east-south.png) · [У Rua João Cabreira](direita-cabreira.png)',
  '',
  '[Секции одного фасада](direita-south.png) · [Север у Arco do Ivo](direita-north.png) · [Из бокового переулка](direita-ivo.png) · [Два яруса и отступ](direita-corner.png)',
  '',
  '[У Beco do Castilho](direita-castilho.png) · [К Rua da Nogueira](direita-west.png) · [Белый угол у площади](direita-plaza.png) · [Бок со стороны Rua da Nogueira](direita-nog.png) · [Заложенные проёмы](direita-sealed.png) · [Торец у проспекта](direita-avenue.png)',
  '',
  '## Rua da Moeda от Praça 8 de Maio к западу',
  '',
  '[Карта улицы](moeda.png) · [Северная сторона у площади](moeda-north.png) · [Южная сторона у площади](moeda-south.png)',
  '',
  'По списку улицы разобрано '+(moedaLots.length-moedaLeft)+' из '+moedaLots.length+'. Дом 2262 учтён с площадью. В проверочной модели по записям этой улицы изменено домов — '+moedaSurvey.length+'. Осталось в очереди — '+moedaLeft+'.',
  '',
  'С началом обхода отличается этажность у '+moedaCount(t=>t.floor)+'. Восстановлены стены по контурам у '+moedaCount(t=>t.restored)+', направление фасада изменено у '+moedaCount(t=>t.k!==0)+'. Переносов домов нет. Верхние ряды изменены у '+moedaCount(t=>t.axes)+', нижние проёмы у '+moedaCount(t=>t.ground)+', всего у '+moedaCount(t=>t.axes||t.ground)+' без повторов. Отделка изменена у '+moedaCount(t=>t.decoration)+'.',
  '',
  'У [входа с площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.210925,-8.4295462&heading=233&pitch=12) и [перед каркасом 6326](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108997,-8.4296671&heading=188&pitch=57) самая свежая доступная съёмка за июнь 2020. Над глухим низом 6326 видны два открытых пролёта и плита с выпусками арматуры. В модели два яруса вместо четырёх. Был ли дом достроен после съёмки, неизвестно. У 4424 три ряда над лавкой, включая длинный балкон и две решётки, всего четыре этажа вместо пяти. Ни на одной стороне восточного участка не видно перепада на этаж. Верх 8135 и отступ у 5280 видны плохо, исходная этажность сохранена.',
  '',
  'На [изгибе улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108175,-8.4300402&heading=245&pitch=12) доступна съёмка ноября 2026 года. По ней уточнены окна и входы, в том числе у 3316 и 5979. Цвета при возможности сверены с дневной съёмкой июня 2020. Временный барьер и вазоны на балконах не перенесены в уличное озеленение и ограды.',
  '',
  '### От изгиба до Largo das Olarias',
  '',
  'Западная часть улицы добавила '+moedaWest.length+' домов. Этажность отличается от начала обхода у '+westCount(t=>t.floor)+', стены возвращены к контуру у '+westCount(t=>t.restored)+', сторона фасада изменена у '+westCount(t=>t.k!==0)+'. Изменены верхние ряды у '+westCount(t=>t.axes)+', нижние проёмы у '+westCount(t=>t.ground)+', проёмы без повторов у '+westCount(t=>t.axes||t.ground)+', отделка у '+westCount(t=>t.decoration)+'. Переносов домов нет.',
  '',
  '[Два угла площади](moeda-olarias.png) · [Север у площади](moeda-west-north.png) · [Юг у площади](moeda-west-south.png) · [Север у изгиба](moeda-bend-north.png) · [Юг у изгиба](moeda-bend-south.png) · [Со стороны проспекта](moeda-rear.png) · [Оборотная сторона пекарни](moeda-rear-west.png)',
  '',
  'На [площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2105182,-8.4309255&heading=76&pitch=39) и [с проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2108455,-8.4309447&heading=160&pitch=12) последняя доступная съёмка марта 2022. У 3951 три этажа и тёмная мансарда с одним слуховым окном со стороны улицы и четырьмя со стороны площади. На 952 два полных этажа и отдельная пара проёмов в фигурном щипце. В промежуточной сборке до осмотра было три этажа, в исходной два. У 4405 на [дневном виде июня 2020](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2106912,-8.4304643&heading=329&pitch=46) видна красная решётка под крытой галереей. Что находится за ней, неизвестно.',
  '',
  'У 3930 и 1121 на Rua da Moeda три этажа вместо исходных двух. У 3951, 4246, 4086 и 5958 три вместо четырёх. На [виде от ноября 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2107969,-8.4301082&heading=275&pitch=20) различимы растения на решётке 1121 и временные барьеры внизу. У [задних стен 1121 и 3316](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110615,-8.4302695&heading=160&pitch=16) в марте 2022 видны четыре и пять ярусов соответственно. На улице у обоих по три. В модели сохранена высота по данным проекта. Внутренние переходы неизвестны.',
  '',
  'У 6326 теперь показаны два открытых пролёта без рам и перил. Горшки и поросль у 5392, 3930, 1121 привязаны к решёткам домов. Пандус и ограда на площади переданы в [записку ведущей](seen/ASK.md).',
  '',
  '## Praça 8 de Maio от Rua da Sofia до Rua Visconde da Luz',
  '',
  '[Карта площади](maio.png) · [Напротив ратуши](maio-east.png) · [Над Rua Direita](maio-north.png) · [У Rua da Moeda](maio-west.png)',
  '',
  'Из пяти участков на площади три рядовых дома. Участки 103 и 398 входят в отдельные модели ратуши и Santa Cruz, наблюдения по ним переданы в [ASK.md](seen/ASK.md). Включены четыре соседних угла. В модель за проход внесено домов — '+maySurvey.length+'. Углы 3281, 2464, 1765 и 2673 учтены ранее.',
  '',
  'С началом обхода расходится этажность у '+mayCount(t=>t.floor)+' домов. Перед этим проходом у 7230 уже было четыре этажа по данным высот. В этом проходе у 7432 один заменён на четыре, у 2662 четыре на три. У 3936 было три, теперь пять с учётом низкого ряда над лавкой и верхнего объёма за карнизом. Низкий ярус может быть антресолью. Пять этажей 4054 подтвердились с обеих сторон. Целого дополнительного этажа из-за уклона у проверенных углов нет.',
  '',
  'Контур стен восстановлен у '+mayCount(t=>t.restored)+', изменена сторона фасада у '+mayCount(t=>t.k!==0)+'. Переносов домов нет. Верхние проёмы изменены у '+mayCount(t=>t.axes)+', нижние у '+mayCount(t=>t.ground)+', всего у '+mayCount(t=>t.axes||t.ground)+' без повторов. Отделка изменилась у '+mayCount(t=>t.decoration)+'. У двух узких домов 7432 и 7230 относительная высота парапетов приблизительна. У 7230 верхняя галерея показана упрощённо двумя парами створок. В переулках не все дальние проёмы и границы балконов видны целиком.',
  '',
  'На [северном углу](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2114631,-8.4291907&heading=208&pitch=19) и [со стороны Sofia](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2115124,-8.4293497&heading=155&pitch=15) последняя съёмка в июне 2026. С [нижнего уровня площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109314,-8.4292063&heading=337&pitch=14) видны углы в августе 2022. Дневные цвета и боковые стены сверены по июню 2020 [на площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2110371,-8.4291262&heading=253&pitch=18), на [Rua da Moeda](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2109487,-8.4294287&heading=65&pitch=21) и [Rua Direita](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211057,-8.4294053&heading=287&pitch=20).',
  '',
  '## Rua das Padeiras от Eduardo Coelho до Avenida Fernão de Magalhães',
  '',
  '[Карта улицы](padeiras.png) · [Северная сторона](padeiras-north.png) · [Южная сторона](padeiras-south.png) · [Дома за Gala](padeiras-gala.png) · [У проспекта](padeiras-west.png)',
  '',
  'В списке 32 участка. Два угла уже учтены с Eduardo Coelho, ещё на 25 проверены фасады, у пяти нет надёжного вида. С учётом семи соседних углов в модель внесены правки для '+pSurvey.length+' домов. По сравнению с исходной версией этажность изменилась у '+pCount(t=>t.floor)+', восстановлены стены по контурам проекта у '+pCount(t=>t.restored)+', сторона главного фасада исправлена у '+pCount(t=>t.k!==0)+'. Изменены верхние проёмы у '+pCount(t=>t.axes)+', нижние у '+pCount(t=>t.ground)+'. Домов с изменёнными проёмами без повторов — '+pCount(t=>t.axes||t.ground)+'. Отделка изменилась у '+pCount(t=>t.decoration)+'. Два дерева у скамеек перед 1255 отмечены зелёными точками и переданы ведущей.',
  '',
  'На [восточном участке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.21006,-8.4299558&heading=241&pitch=13), [у Gala](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2097697,-8.4305511&heading=185&pitch=41) и [на широком отрезке](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.20966,-8.4310609&heading=97&pitch=17) последний прямой проезд в октябре 2009. Сбоку у [Gala](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2098647,-8.4306557&heading=192&pitch=25) есть частичный вид апреля 2016, опубликованный в 2017. Съёмка марта 2022 заканчивается за поворотом. Оба угла у [проспекта](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2096145,-8.4315319&heading=74&pitch=9) и [соседний фасад](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2094409,-8.4314792&heading=43&pitch=9) видны в сентябре 2026.',
  '',
  'У 6342 и 5213 верхние надстройки отнесены к мансардам. У 1316 видны два ряда окон над высоким остеклённым низом, внутреннюю антресоль по улице не проверить. Входы под маркизами местами приблизительны. Перепада между улицами в полный этаж на осмотренных углах не обнаружено. На участках без обзора ни высота, ни проёмы не менялись.',
  '',
  '## Rua Eduardo Coelho от Praça do Comércio до Rua do Corvo',
  '',
  '[Карта обхода](coelho.png) · [На площади](coelho-square.png) · [У западных лавок](coelho-shops.png) · [Восточная сторона](coelho-east.png) · [Угол Rua Velha](coelho-corner.png)',
  '',
  'В списке разобраны все 19 номеров улицы. Вместе с соседними углами изменено домов — '+coelhoSurvey.length+', закрыты от обзора — '+coelho.filter(r=>r.skip).length+'. Расхождений этажности с исходной версией — '+coelhoCount(t=>t.floor)+', восстановлено контуров стен — '+coelhoCount(t=>t.restored)+', изменена сторона фасада у '+coelhoCount(t=>t.k!==0)+'. Исправлены верхние проёмы у '+coelhoCount(t=>t.axes)+', нижние у '+coelhoCount(t=>t.ground)+', всего у '+coelhoCount(t=>t.axes||t.ground)+' домов без повторов. Изменилась отделка у '+coelhoCount(t=>t.decoration)+'. Этажность изменена в этот проход у 2124, 2791, 4949, 6626 и 3894. На участках 7122 и 7713 промежуточная сборка с данными высот уже показывала четыре этажа. Переданы на проверку три дополнительных дерева у 1297, на плане они отмечены зелёными точками.',
  '',
  'На [выходе к площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2094842,-8.4295687&heading=345&pitch=21) последняя прямая съёмка в мае 2014. С [площадки перед церковью](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209506,-8.4295164&heading=303&pitch=20) в декабре 2017 видны три дерева на линии скамеек. С [дальнего края площади](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2089167,-8.4295082&heading=178&pitch=12) в декабре 2018 различимы два верхних объёма за карнизами 2791 и 4949. Оба дома в начале обхода имели четыре этажа, перед осмотром пять, сейчас шесть.',
  '',
  'На [развилке с Rua Velha](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2099206,-8.4296134&heading=356&pitch=21) съёмка ноября 2024. Положение определял по порядку дверей и повороту улицы. На [выходе с Rua das Padeiras](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2101098,-8.4298437&heading=60&pitch=18) есть только октябрь 2009. Со стороны Rua do Corvo и Visconde da Luz прямого обзора внутренних домов нет. Участки без надёжной видимости оставлены как были. Даты в этих строках относятся к проверке подходов.',
  '',
  '| Улица осмотра | Изменено домов | Этажность | Стены по контуру | Сторона фасада | Окна или балконы | Первый этаж | Отделка |',
  '|---|---:|---:|---:|---:|---:|---:|---:|',
  ...[...new Set(list.map(t=>t.r.street))].map(street=>{
    const here = list.filter(t=>t.r.street===street);
    return '| '+street+' | '+[here.length, ...[t=>t.floor,t=>t.restored,t=>t.k!==0,t=>t.axes,t=>t.ground,t=>t.decoration].map(f=>here.filter(f).length)].join(' | ')+' |';
  }),
  '',
  'На Rua Adelino Veiga проверены все 21 дом из очереди этой улицы и семь соседних углов. Внутри переулка доступна [съёмка октября 2009](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2093283,-8.4304278&heading=275&pitch=21). От площади видна часть восточного фасада в мае 2014. У гостиницы использован [вид сентября 2018](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2092976,-8.4305812&heading=323&pitch=32), на западном конце — [сентябрь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209104,-8.4312906&heading=92&pitch=19). В последнем ракурсе видны третьи этажи 6569 и 6233. Восемь расхождений этажности с началом обхода, семь новых исправлений. У 3155 четыре этажа уже были в сборке перед этим проходом.',
  '',
  'Число домов с изменениями отделки — '+count(t=>t.decoration)+'. Учитываются материалы стен, рам, наличников, углов, поясов и карниза. Изменения проёмов считаются по основной стене. Число домов с проверенными проёмами на боковых стенах — '+count(t=>t.r.front?.sides)+'.',
  '',
  'На Avenida Emídio Navarro видны [два дома у моста в июне 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.206171,-8.428264&heading=40&pitch=23) и [двор у клиники в сентябре 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.208315,-8.431534&heading=60&pitch=8). У 1576 показана уцелевшая лицевая стена. У 193 верхние этажи отступают от улицы, у 161 два небольших объёма на крыше. Глубина отступов и очертания надстроек приблизительны.',
  '',
  'На Rua da Sofia проверены виды за [июнь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.211919,-8.429698&heading=236&pitch=29) и [сентябрь 2026](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.213714,-8.431321&heading=238&pitch=29). Участок 3281 дополнительно проверен по июньской съёмке 2020 года с площади. Этажность 1446 дана по двум наружным ярусам магазина, внутренние перекрытия не видны.',
  '',
  'По площади использованы [дневная панорама Google](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.209048,-8.429515&heading=132&pitch=20) в мае 2014 года, [вид с верхней улицы](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.208902,-8.429044&heading=270&pitch=30) в апреле 2014 года и [фотосфера](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=40.2089167,-8.4295082&heading=315&pitch=21) в декабре 2018 года. Цвет проверялся днём. В таблице стоит дата съёмки основного вида, а у частично закрытых фасадов отмечены ограничения.',
  '',
  'Домов с изменённым числом этажей в модели с начала обхода — **'+count(t=>t.floor)+'**. Из них с отдельным подсчётом с другой стороны — '+count(t=>t.floor&&t.r.floors.up&&t.r.floors.down)+'. Число домов с изменённой стороной главного фасада — '+count(t=>t.k!==0)+'. Переносов домов на другой участок нет.',
  '',
  'Число домов, у которых стены возвращены к контуру проекта, — **'+count(t=>t.restored)+'**. Раньше сборщик продлевал стены до дороги. Сравнение учитывает расхождения углов более 15 см в модели. Панорамы использованы для проверки вида улицы, расстояния взяты из координат проекта. С контуром в пределах 10 см совпадают '+count(t=>t.nowError<0.1)+' из '+list.length+'.',
  '',
  'Окна или балконы изменены у '+count(t=>t.axes)+' домов, входы и другие проёмы первого этажа — у '+count(t=>t.ground)+'. Число домов с изменениями проёмов без повторов — '+count(t=>t.axes||t.ground)+'. Боковые стены в этот подсчёт не включены. Виды с [Largo da Fornalhinha](corvo-square.png) и [угла Praça 8 de Maio](corvo-east.png) показывают разные стены угловых домов. Сравнение фасадов использует общую отметку основания и не показывает рельеф улицы.',
  '',
  'Максимальное отклонение угла до правки, м — '+list.filter(t=>t.restored).map(t=>t.r.no+' ('+t.priorError.toFixed(2).replace('.',',')+')').join(', ')+'.',
  '',
  'У 2754 сохранён стык с соседним колледжем. При сборке граница срезается у стены соседнего здания примерно на 70 см. Это не учтено в числе исправлений. Высоты и точные размеры внутренних перекрытий с улицы не видны.',
  '',
  'Для проёмов сравниваются совпадающие по номеру этажи одной стены, число и тип проёмов, положение с допуском 30 см в модели. Категории пересекаются. Отличия цвета в эти итоги не входят.',
  '',
  'Дома с отступом от карниза — '+count(t=>t.r.front?.setback)+', с открытой террасой — '+count(t=>t.r.front?.terrace)+', с отдельной калиткой или оградой — '+count(t=>t.r.front?.sideGate)+', с лоджиями — '+count(t=>t.r.front?.rows?.some(row=>/[qQ]/.test(row)))+'. Ведущая подтвердила приём трёх деревьев и двух кустов на площади, ещё трёх деревьев на проспекте. [Точки для зелени и заметки](seen/ASK.md).',
  '',
  'Цифры в столбце проёмов идут снизу вверх. Первый этаж включён, мансарда отдельно. Если высота разная в глубине и у прохода, рядом с числом этажей модели указан уличный ярус до уступа. Знак «?» относится к закрытому первому этажу. Сравнение сделано с моделью на начало обхода. Угловой дом относится к улице, с которой его видно. Размеры и границы домов взяты из проекта.',
  '',
  '| Участок | Откуда виден | Съёмка | Этажей в модели до → после | Проёмы до → после | Наблюдение |',
  '|---:|---|---|---|---|---|',
  ...list.map(({r,h,old,before,after})=>'| '+r.no+' | '+r.street+' | '+[r.seen,...(r.alsoSeen??[])].join(', ')+' | '+old+' → '+h.floors+(r.keptFloors?' (уровни из прежней пробы, за стеной не видны)':'')+(r.streetLevels!=null?' (у прохода '+r.streetLevels+')':'')+(r.floors.up&&r.floors.down?' (с другой улицы '+r.floors.up+')':'')+' | '+(before.join('·')||'—')+' → '+after.map((n,i)=>i===0&&!r.front?.ground?'?':n).join('·')+' | '+r.note+' |'),
  '', '## На проверку ведущей', '',
  ...ask.map(r=>'- '+r.no+' · '+r.seen+' · '+r.monument+' — '+r.note),
  '', '## Нет прямого вида', '',
  ...skipped.map(r=>'- '+r.no+' · '+(r.viewOnly ? 'вид с улицы ' : '')+r.seen+' — '+r.note),
  '', pending.length?'Дополнительно сверить номера '+pending.join(', '):'',
  departed.size?'После осмотра модель меняли дальше, записи стен у этих номеров устарели: '+[...departed.keys()].map(no=>'['+no+'](audit.html#'+no+')').join(', ')+'.':'', ''
];
writeFileSync(here('report.md'),lines.join('\n'));
console.log(lines.slice(0,7).join('\n'),pending);
if (departed.size) console.log('Модель отошла от записи осмотра, '+departed.size+': '+[...departed].map(([no,why])=>no+' ('+why+')').join('; '));
const colors = ['#d7dcde','#7898b7','#00866e','#d95f2b','#ca9625','#765694'];
const separatelyDrawn = new Set(veigaArea.filter(o=>o.model && !records.has(o.no) && o.status==='adjusted').map(o=>o.no));
const category = o => records.has(o.no) ? records.get(o.no).floor ? 3 : 2 : separatelyDrawn.has(o.no) ? 2 : o.state==='seen'||cleared.some(r=>r.no===o.no)||replaced.has(o.no)?1:o.state==='skip'||pending.includes(o.no)||referred.has(o.no)?4:0;
const path = p => 'M'+p.map(point=>point.join(',')).join('L')+'Z';
const label = (x,y,size,s,weight=400,color='#183743') => '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+color+'" font-weight="'+weight+'">'+s+'</text>';
const plan = (x,y,w,h,box,zoom=false,classify=category) => {
  let s='<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+box.join(' ')+'" overflow="hidden">';
  for (const road of town.streets) if (road.line.some(([a,b])=>a>=box[0]-100&&a<=box[0]+box[2]+100&&b>=box[1]-100&&b<=box[1]+box[3]+100)) {
    s+='<path d="'+path(road.line).slice(0,-1)+'" stroke="#e9eded" stroke-width="'+Math.max(1.6,road.width)+'" fill="'+(road.kind==='square'?'#f0f3f1':'none')+'"/>';
  }
  for(const o of all) {
    const [a,b]=o.at;
    if (a<box[0]-40||a>box[0]+box[2]+40||b<box[1]-40||b>box[1]+box[3]+40) continue;
    const c=classify(o);
    s+='<path d="'+path(outlines[o.no].ring)+'" fill="'+colors[c]+'" stroke="#fff" stroke-width="'+(zoom?0.25:0.65)+'"/>';
  }
  if (zoom==='street') return s+'</svg>';
  if (zoom) {
    for (const [a,b,size] of [[-314.5,61.6,1.3],[-313.7,66.8,1.15],[-324.4,-24.1,1.15],[-323.3,32.6,0.65],[-322.3,37.6,0.65]]) {
      s+='<circle cx="'+a+'" cy="'+b+'" r="'+size+'" fill="#578a38" stroke="#fff" stroke-width=".2"/>';
    }
    for(const {r} of [...list,...replaced.values()]) {
      if (r.street!=='Praça do Comércio') continue; // neighbouring lane numbers are on its own map
      const [a,b]=r.at;
      if (a<box[0]||a>box[0]+box[2]||b<box[1]||b>box[1]+box[3]) continue;
      const small = r.no===5940;
      s+=label(a-(small?1.9:r.no===4046?1.2:2.6),b+(small?-0.6:r.no===4046?1.53:0.78),small?1.88:2.32,String(r.no),700,'#fff');
    }
  } else {
    s+=label(-860,-280,34,'Baixa',600)+label(88,-184,34,'Alta',600)+label(-770,920,34,'Santa Clara',600)+label(-620,305,24,'Ponte de Santa Clara');
  }
  return s+'</svg>';
};
const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,70,43,'Коимбра   /   Обход центра',700)+label(48,116,24,'Осмотрено  '+done+' из '+all.length+'     ·     Изменено домов  '+audit.added+'     ·     Этажность  '+count(t=>t.floor)+'     ·     Сторона фасада  '+count(t=>t.k!==0))+
  ['В очереди','Осмотрены ранее','Фасады','Этажность','На уточнении'].map((s,i)=>'<rect x="'+(48+290*i)+'" y="156" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,176,21,s)).join('')+
  label(48,246,27,'Исторический центр',600)+label(919,246,27,'Praça do Comércio',600)+label(1270,246,18,'●  Деревья и кусты',500,'#578a38')+
  plan(32,265,835,936,[-1178,-730,1610,1830])+plan(912,265,642,936,[-356,-42,85,124],true)+
  label(48,1254,18,'Север вверху  ·  Номера на фрагменте соответствуют участкам отчёта  ·  Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(svg)).png().toFile(new URL('progress.png',import.meta.url).pathname.replace(/^\/(.:\/)/,'$1'));

// Two consecutive, rotated strips of a street. The same transform is
// applied to every plot and street. Side labels avoid hiding narrow plots.
const sofia = json(here('seen/rua-da-sofia.json'));
const navarro = json(here('seen/avenida-emidio-navarro.json'));
const veiga = json(here('seen/rua-adelino-veiga.json'));
const louca = json(here('seen/rua-da-louca.json'));
const corvo = [...json(here('seen/rua-do-corvo.json')), ...louca.filter(r=>r.no===3331).map(r=>({...r,edge:2}))];
function strip(start, y, title, riverside=false, lane=false) {
  const narrow = lane==='louca', cross = lane==='corvo', bend = lane==='coelho', bakers = lane==='padeiras';
  const scale = bakers ? 7.68 : bend ? 10.65 : cross ? 10.1 : narrow ? 12 : lane ? 9.9 : riverside ? 3.92 : 5.9;
  const project = ([x,z]) => bakers ? [70+scale*(0.92*(x+496)-0.392*(z+51)),y+scale*(0.392*(x+496)+0.92*(z+51)-4)]
    : bend ? [65+scale*(-0.22*(x+326)-0.976*(z+18)),y+scale*(0.976*(x+326)-0.22*(z+18)-2)]
    : cross ? [72+scale*(0.95*(x+434)-0.313*(z+123)),y+scale*(0.313*(x+434)+0.95*(z+123))]
    : narrow ? [70+scale*(0.938*(x+517)-0.346*(z+106)-start), y+scale*(0.346*(x+517)+0.938*(z+106)+1.8)]
    : lane ? [72+scale*(x+477),y+scale*(z+15)] : riverside
    ? [70+scale*(0.75*(x+512)+0.661*(z-75)-start), y+36+scale*(-0.661*(x+512)+0.75*(z-75))]
    : [70+scale*(-0.566*(x+315)-0.824*(z+275.7)-start), y-scale*(0.824*(x+315)-0.566*(z+275.7))];
  const inRange = ([a,b]) => a>-100 && a<1700 && Math.abs(y-b)<345;
  const extent = lane ? 258 : 211;
  let s = label(52,y-extent-(narrow?59:34),25,title,700)+'<svg x="45" y="'+(y-extent)+'" width="1510" height="'+2*extent+'" viewBox="45 '+(y-extent)+' 1510 '+2*extent+'" overflow="hidden">';
  for (const street of town.streets) {
    const ring=street.line.map(project);
    if (!ring.some(inRange) && !street.line.some(([x,z])=>Math.abs(x+315)<1&&Math.abs(z+275.7)<1)) continue;
    s+='<path d="'+path(ring).slice(0,-1)+'" stroke="#edf0f0" stroke-width="'+(street.width*scale)+'" fill="none"/>';
  }
  for (const o of all) if (inRange(project(o.at))) {
    s+='<path d="'+path(outlines[o.no].ring.map(project))+'" fill="'+colors[category(o)]+'" stroke="#fff" stroke-width="1.7"/>';
  }
  if (riverside || bakers) for(const tree of bakers ? pTrees : [[-233,303],[-222,314],[-190,343]]) {
    const [x,z]=project(tree);
    s+='<circle cx="'+x+'" cy="'+z+'" r="7" stroke="#fff" stroke-width="2" fill="#578a38"/>';
  }
  s+='</svg>';
  for(const sign of [-1,1]) {
    // The survey point of a concave plan can be in a courtyard. Point at the
    // surveyed street wall instead, just inside the building.
    const marker = r => {
      if (cross && r.no===4007) return outlines[r.no].ring[3].map((v,j)=>v*0.52+r.at[j]*0.48);
      if (!lane || r.edge == null) return r.at;
      const ring=outlines[r.no].ring, [x,z]=ring[r.edge], [u,v]=ring[(r.edge+1)%ring.length];
      const length=Math.hypot(u-x,v-z);
      return [(x+u)/2+(v-z)/length,(z+v)/2-(u-x)/length];
    };
    const plots=(bakers?padeiras:bend?coelho:cross?corvo:narrow?louca:lane?veiga:riverside?navarro:sofia).map(r=>[r,...project(marker(r))]).filter(([r,a,b])=>{
      if (a<(start>0?70:60) || a>1530) return false;
      if (bakers) return sign===([1255,2183,2680,1427,5190,3174,5630,2219,6593,3485,4344,3574,4496].includes(r.no)?1:-1);
      if (bend) return sign===([1297,2124,7540,6338,7174,7484,7122,5952,3886,7713,7985,6604,7852].includes(r.no)?-1:1);
      if (cross) return sign*(r.at[1]+163+0.33*(r.at[0]+312))>0;
      if (narrow) return sign*(r.at[1]+140.7+0.368*(r.at[0]+425))>0;
      if (lane) return sign*(r.at[1] - (r.at[0]<-450 ? 0 : -15)) > 0;
      return riverside ? (r.skip ? -1 : 1) === sign : sign*(b-y)>0;
    }).sort((a,b)=>a[1]-b[1]);
    let right=33;
    const xx=plots.map(([,a])=>right=Math.max(right+56,a));
    for(let i=xx.length-1;i>=0;i--) xx[i]=Math.min(xx[i],i===xx.length-1?1528:xx[i+1]-56);
    plots.forEach(([r,a,b],i)=>{
      const end=y+sign*(lane ? 283 : riverside ? 135 : 185), x=xx[i], color=r.skip?'#6a531b':r.monument?'#74560f':'#163b43';
      s+='<path d="M'+a+','+b+' L'+x+','+end+'" stroke="#264253" stroke-width="1.3"/><circle cx="'+a+'" cy="'+b+'" r="3.1" fill="#163b43"/>';
      s+='<rect x="'+(x-26)+'" y="'+(end-13)+'" width="52" height="26" fill="#fff" rx="4"/><g text-anchor="middle">'+label(x,end+6,19,r.no,700,color)+'</g>';
    });
  }
  return s;
}
const streetMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,68,42,'Rua da Sofia   /   От площади к суду',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-52,440,'01    Praça 8 de Maio   →   São Domingos')+strip(183,968,'02    São Domingos   →   Palácio da Justiça')+
  label(48,1245,19,'Северо-запад справа   ·   Номера соответствуют участкам отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(streetMap)).png().toFile(here('sofia.png').pathname.replace(/^\/(.:\/)/,'$1'));
const riverMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1300" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,68,42,'Avenida Emídio Navarro   /   Вдоль Мондегу',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-21,440,'01    От вокзала к мосту Санта-Клара',true)+strip(345,968,'02    От моста к городскому парку',true)+
  label(1220,723,19,'●  Молодые деревья',600,'#578a38')+
  label(48,1245,19,'Юго-восток справа   ·   Номера соответствуют участкам отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(riverMap)).png().toFile(here('navarro-map.png').pathname.replace(/^\/(.:\/)/,'$1'));
const laneMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua Adelino Veiga   /   '+veiga.length+' домов',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,true)+
  label(50,811,21,'Avenida Fernão de Magalhães',600)+label(1308,811,21,'Praça do Comércio',600)+
  label(48,853,18,'Север вверху   ·   Этажность сравнивается с началом обхода   ·   Номера участков из отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(laneMap)).png().toFile(here('veiga.png').pathname.replace(/^\/(.:\/)/,'$1'));
const loucaMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1540" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua da Louça   /   '+louca.filter(r=>records.has(r.no)).length+' в модели, '+louca.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(-6,485,'01    Avenida Fernão de Magalhães   →   Largo da Maracha   →   лавки',false,'louca')+
  strip(115,1142,'02    Арка   →   середина улицы   →   Praça 8 de Maio',false,'louca')+
  label(48,1480,20,'Северо-восток справа   ·   Съёмка 2014–2026   ·   Номера участков из отчёта   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(loucaMap)).png().toFile(here('louca.png').pathname.replace(/^\/(.:\/)/,'$1'));
const corvoMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,42,'Rua do Corvo   /   '+corvo.filter(r=>records.has(r.no)).length+' в модели, '+corvo.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'corvo')+
  label(50,811,21,'Largo da Maracha',600)+label(456,811,21,'Largo da Fornalhinha',600)+label(1358,811,21,'Praça 8 de Maio',600)+
  label(48,853,18,'Северо-восток справа   ·   Этажность по сравнению с началом обхода   ·   3331 учтён на Louça   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(corvoMap)).png().toFile(here('corvo.png').pathname.replace(/^\/(.:\/)/,'$1'));
const coelhoMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,40,'Rua Eduardo Coelho   /   '+coelhoSurvey.length+' в модели, '+coelho.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'coelho')+
  label(50,811,21,'Praça do Comércio',600)+label(790,811,21,'Rua Velha',600)+label(1050,811,21,'Rua das Padeiras',600)+label(1368,811,21,'Rua do Corvo',600)+
  label(48,853,18,'Север справа   ·   2009–2024   ·   Зелёные точки — предложения по деревьям   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(coelhoMap)).png().toFile(here('coelho.png').pathname.replace(/^\/(.:\/)/,'$1'));
const padeirasMap='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="880" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
  label(48,64,40,'Rua das Padeiras   /   '+pSurvey.length+' в модели, '+padeiras.filter(r=>r.skip).length+' без надёжного вида',700)+
  ['Очередь','Ранее осмотрены','Фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+290*i)+'" y="106" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+290*i,126,21,t)).join('')+
  strip(0,480,'',false,'padeiras')+
  label(50,811,21,'Av. Fernão de Magalhães',600)+label(620,811,21,'Rua da Gala',600)+label(995,811,21,'Almoxarife',600)+label(1240,811,21,'Rua Eduardo Coelho',600)+
  label(48,853,18,'Северо-восток справа   ·   2009–2026   ·   Зелёные точки — предложения по деревьям   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
await sharp(Buffer.from(padeirasMap)).png().toFile(here('padeiras.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Keep the narrow plots legible by turning the numbers to follow the party walls.
const maioMap = () => {
  const place=(x,z)=>[48+(x+340)*9,154+(z+269)*9];
  const caption=(x,z,txt,rot=0,size=19,ink='#2e5966')=>{
    const [a,b]=place(x,z);
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+rot+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+ink+'" font-size="'+size+'" font-weight="bold">'+txt+'</text>';
  };
  const selected=new Set(maio.map(r=>r.no));
  const localCategory=o=>selected.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200" font-family="Arial, sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Praça 8 de Maio   /   От Rua da Sofia до Rua Visconde da Luz',700)+
    ['Без проверки','Осмотрены ранее','Фасады','Этажность','Именные здания'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    plan(48,154,936,972,[-340,-269,104,108],true,localCategory);
  const seenEarlier = [3281,2464,1765,2673];
  for (const no of [...maio.map(r=>r.no),...seenEarlier]) {
    const o = all.find(o=>o.no===no), narrow=no===7230||no===7432;
    svg+=caption(...o.at,no,no===7230?69:no===7432?76:0,narrow?16:20,'#fff');
  }
  for(const p of mayPots){
    const [x,y]=place(...p);
    svg+='<circle cx="'+x+'" cy="'+y+'" r="7" stroke="white" stroke-width="2" fill="#568640"/>';
  }
  svg+=caption(-325,-218.2,'Rua Direita',0,16)+caption(-323,-203.7,'Rua da Moeda',-14,15)+
    caption(-299,-198,'8 de Maio',-90,23)+caption(-325,-179,'Rua da Louça',-17,16)+
    caption(-263,-230.5,'Câmara Municipal',-9,19,'#fff')+caption(-258,-201.5,'Santa Cruz',-9,19,'#fff');
  const note=(y,t,bold=false)=>label(1032,y,bold?27:21,t,bold?700:400);
  svg+=note(212,'За этот проход',true)+note(260,'Осмотрено новых участков — '+maio.length)+
    note(300,'Внесено в модель — '+maySurvey.length)+note(340,'Передано ведущей — '+maio.filter(r=>r.monument).length)+
    note(420,'Сравнение с началом обхода',true)+note(468,'Этажность — '+mayCount(t=>t.floor))+
    note(508,'Контуры стен — '+mayCount(t=>t.restored))+note(548,'Сторона главного фасада — '+mayCount(t=>t.k!==0))+
    note(588,'Окна и входы — '+mayCount(t=>t.axes||t.ground))+note(628,'Отделка — '+mayCount(t=>t.decoration))+
    note(706,'Что видно с площади',true)+note(754,'3936   Голубая плитка, два общих балкона')+
    note(795,'4054   Три оси и две на боковой стене')+note(836,'7432   Широкая арка на втором этаже')+
    note(877,'2262   Пять арок и слуховое окно')+note(957,'Озеленение у ратуши',true)+
    note(1005,'Зелёные точки — четыре кадки у входа.')+note(1045,'Положение примерное. В слой зелени')+
    note(1081,'за этот проход они не добавлены.')+
    label(48,1170,18,'Север вверху   ·   Номера участков из проекта   ·   Панорамы 2014–2026   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(maioMap())).png().toFile(here('maio.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua da Moeda, from Olarias to the square.
const moedaMap = () => {
  const box=[-459,-227,160,91], k=9.4;
  const caption=(x,z,title,angle,size=18,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const local=new Set(moeda.map(r=>r.no));
  const classify=o=>local.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1260" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Rua da Moeda   /   '+(moedaLots.length-moedaLeft)+' из '+moedaLots.length+' участков',700)+
    ['В очереди','Осмотрены ранее','Фасады','Этажность','На уточнении'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of [...moedaLots,all.find(h=>h.no===1847)]) {
    const narrow=[8135,6511,6326,6009,5979,5958,6199,3951].includes(o.no);
    if(o.no===1847) picture+=caption(-320,-213.5,o.no,0);
    else picture+=caption(...o.at,o.no,narrow?76:0,o.no===8135?14:narrow?16:18,o.state==='todo'?'#55707a':'#fff');
  }
  picture+=caption(-348,-196.4,'Rua da Moeda',-15,16,'#284653')+caption(-406,-177,'Rua da Moeda',-22,16,'#284653')+
    caption(-382,-159,'Rua da Louça',-21,16,'#284653')+caption(-304.5,-198,'8 de Maio',-90,19,'#284653');
  picture+=label(48,1064,28,'Изменения в модели с начала обхода',700)+
    label(48,1110,23,'Домов  '+moedaSurvey.length+'  ·  Этажность  '+moedaCount(t=>t.floor)+'  ·  Контуры стен  '+moedaCount(t=>t.restored)+'  ·  Сторона фасада  '+moedaCount(t=>t.k!==0)+'  ·  Проёмы  '+moedaCount(t=>t.axes||t.ground)+'  ·  Отделка  '+moedaCount(t=>t.decoration))+
    label(48,1161,21,'У 6326 видны два уровня каркаса в июне 2020 года. У 4424 над магазином три ряда проёмов. Углы со стороны площади учтены ранее.')+
    label(48,1226,18,'Север вверху   ·   Номера участков из проекта   ·   Панорамы 2020, 2022 и 2026 годов   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(moedaMap())).png().toFile(here('moeda.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua Direita. Colour denotes the kind of change. A separate mark flags uncertain views.
const direitaMap = () => {
  const box=[-467,-306,167,108], k=9;
  const caption=(x,z,title,angle,size=18,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const local=new Set(direita.map(r=>r.no));
  const classify=o=>local.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1360" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Rua Direita   /   '+(direitaLots.length-direitaLeft)+' из '+direitaLots.length+' участков',700)+
    ['В очереди','Осмотрены ранее','Фасады','Этажность'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    '<circle cx="1234" cy="112" r="10" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1255,121,21,'Нужна перепроверка')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of direitaLog) {
    const [x,z]=o.no===4923 ? [-418.2,-275.7] : o.at;
    const angle=x>-360 ? (o.no===1847||o.no===2662 ? 0 : x>-332 ? 85 : -75) : -53;
    const size=[8014,8152,8064,7747,7426,7052,6811].includes(o.no)?14:16;
    picture+=caption(x,z,o.no,angle,size);
    if(['partial','stale','blocked'].includes(o.status)){
      const u=48+(x-box[0])*k+10*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-10*Math.cos(angle*Math.PI/180);
      picture+='<circle cx="'+u+'" cy="'+v+'" r="4.3" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  picture+=caption(-422,-268.9,'Rua Direita',34,16,'#284653')+caption(-382,-243.5,'Rua Direita',32,15,'#284653')+
    caption(-345,-223.5,'Rua Direita',18,15,'#284653')+caption(-304.5,-213,'8 de Maio',-90,18,'#284653');
  picture+=label(48,1172,28,'Изменения с начала обхода   ·   С учётом соседних фасадов',700)+
    label(48,1218,23,'Домов  '+direitaSurvey.length+'  ·  Этажность  '+direitaCount(t=>t.floor)+'  ·  Контуры стен  '+direitaCount(t=>t.restored)+'  ·  Сторона фасада  '+direitaCount(t=>t.k!==0)+'  ·  Проёмы  '+direitaCount(t=>t.axes||t.ground)+'  ·  Отделка  '+direitaCount(t=>t.decoration))+
    label(48,1267,21,'Углы 1847 и 2662 учтены с площадью. Пометка на доме относится к видимому фасаду. По крышам ведётся отдельный учёт.')+
    label(48,1325,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы 2014, 2020 и 2022 годов   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(direitaMap())).png().toFile(here('direita.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua João Cabreira. Separate first observations from the return to the corner.
const cabreiraMap = () => {
  const box=[-501,-271,120,82], k=12.5;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const local=new Set([...cabreiraLots.map(r=>r.no),2122]);
  const classify=o=>local.has(o.no) ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1400" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,42,'Rua João Cabreira   /   '+cabreiraDone+' из '+cabreiraLots.length+' участков',700)+
    ['В очереди','Осмотрены ранее','Фасады','Этажность'].map((t,i)=>'<rect x="'+(48+294*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+294*i,121,21,t)).join('')+
    '<circle cx="1234" cy="112" r="10" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1255,121,21,'Нужна перепроверка')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of cabreiraLog) {
    const [x,z]=o.no===4840 ? [-410.4,-240.1] : o.at;
    const angle=o.no===6811 ? -46 : o.no===6185 ? -49 : o.no===5633 ? 41 : o.no===4840 ? -34 : o.no===2122 ? 0 : -21;
    picture+=caption(x,z,o.no,angle,local.has(o.no)&&o.no!==6811?21:17);
    if(['partial','stale','blocked'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      picture+='<circle cx="'+u+'" cy="'+v+'" r="5.2" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  picture+=caption(-452,-214.2,'Rua João Cabreira',-21,21,'#234859')+caption(-424,-225,'Rua João Cabreira',-24,18,'#234859')+
    caption(-494,-213,'Rua Pedro Olaio',67,18,'#234859')+caption(-395,-249,'Rua Direita',32,15,'#234859');
  picture+=label(48,1226,28,'Новые дома   ·   Сравнение с началом обхода',700)+
    label(48,1274,23,'Домов  '+cabreiraSurvey.length+'  ·  Этажность  '+cabreiraCount(t=>t.floor)+'  ·  Контуры стен  '+cabreiraCount(t=>t.restored)+'  ·  Сторона фасада  '+cabreiraCount(t=>t.k!==0)+'  ·  Проёмы  '+cabreiraCount(t=>t.axes||t.ground)+'  ·  Отделка  '+cabreiraCount(t=>t.decoration))+
    label(48,1321,21,'Уточнения у 6811 и 2122 учтены с Rua Direita. У 5633 и 6185 повторная сверка без правок. Крыши отмечены в отдельном слое журнала.')+
    label(48,1372,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы марта 2022 года   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(cabreiraMap())).png().toFile(here('cabreira.png').pathname.replace(/^\/(.:\/)/,'$1'));

// Rua Nova: separate the two revisits from the first observations and hidden frontages.
const novaMap = () => {
  const box=[-398,-301,100,72], k=15;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const classify=o=>novaIds.has(o.no) && o.no!==8014 && o.no!==5123 ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,40,'Rua Nova  /  Travessa da Rua Nova     ·     видны '+novaDone+' из '+novaLots.length+' участков',700)+
    ['В очереди','Учтены ранее','Фасады','Ярусы с начала обхода','Нет обзора'].map((t,i)=>'<rect x="'+(48+244*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+244*i,120,18,t)).join('')+
    '<circle cx="1268" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1287,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of novaLog) {
    const [x,z]=o.at, angle=[3427,3645,4414,5123].includes(o.no)?-42:50;
    picture+=caption(x,z,o.no,angle,19,o.status==='blocked'?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      picture+='<circle cx="'+u+'" cy="'+v+'" r="5.2" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  picture+=caption(-367,-249.2,'Rua Nova',-38,15,'#234859')+caption(-351,-262,'Rua Nova',-39,15,'#234859')+
    caption(-382,-242.55,'Rua Direita',32,17,'#234859')+caption(-324,-290,'Rua da Sofia',55,19,'#234859')+
    caption(-340,-274.6,'Travessa',49,13,'#234859')+caption(-338,-248.4,'Av. Dom Sesnando Davides',-40,17,'#234859');
  picture+=label(48,1282,26,'Новые участки   '+novaSurvey.length+'    ·    Повторно   8014 и 5123    ·    Закрыты для обзора   '+novaSkipped,700)+
    label(48,1325,21,'3427   ·   Сохранились две стены. Три яруса вместо четырёх уже были в пробной сборке. Убраны крыша и объём за стенами.')+
    label(48,1364,21,'3645 и 4414   ·   Фасады развёрнуты к Софии. За стеной напротив узких домов внутреннего ряда видны только фрагменты верха.')+
    label(48,1410,18,'Север вверху   ·   Номера участков проекта   ·   Март 2022 и июнь 2026   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(novaMap())).png().toFile(here('nova.png').pathname.replace(/^\/(.:\/)/,'$1'));

const ivoMap = () => {
  const box=[-415,-299,75,54], k=20;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const classify=o=>ivoIds.has(o.no) && o.no!==6185 && o.no!==6811 ? category(o) : ['seen','codex'].includes(o.state) ? 1 : 0;
  let picture='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,40,'Rua do Arco do Ivo     ·     видны '+ivoSurvey.length+' из '+ivoLots.length+' участков',700)+
    ['В очереди','Учтены ранее','Фасады','Ярусы с начала обхода','Нет обзора'].map((t,i)=>'<rect x="'+(48+244*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+244*i,120,18,t)).join('')+
    '<circle cx="1268" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1287,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of ivoLog) {
    const [x,z]=o.at, angle=[6185,6811,7827,6904,8325].includes(o.no)?-43:47;
    picture+=caption(x,z,o.no,angle,19,o.status==='blocked'?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      picture+='<circle cx="'+u+'" cy="'+v+'" r="5.2" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  picture+=caption(-384.3,-267.5,'Rua do Arco do Ivo',-46,15,'#173846')+
    caption(-406,-257.3,'Rua Direita',34,16,'#234859')+caption(-390.5,-247.7,'Rua Direita',30,16,'#234859')+
    caption(-399.5,-258.8,'Вход',-46,15,'#234859')+caption(-372,-283.4,'Marmeleiro',-42,16,'#234859');
  picture+=label(48,1282,26,'Новые участки   '+ivoSurvey.length+'    ·    Повторно   6185 и 6811    ·    Закрыты для обзора   '+ivoSkipped,700)+
    label(48,1325,21,'5710   ·   Три этажа у прохода, четвёртый с отступом.     4980   ·   Низкая часть в два этажа. Тыл требует проверки.')+
    label(48,1364,21,'6601   ·   Три яруса вместо четырёх.     7491   ·   Один этаж в начале обхода, три в пробной сборке. Подтверждения нет.')+
    label(48,1410,18,'Север вверху   ·   Номера участков проекта   ·   Март 2022, июнь 2020 и март 2015   ·   Контуры проекта © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return picture;
};
await sharp(Buffer.from(ivoMap())).png().toFile(here('ivo.png').pathname.replace(/^\/(.:\/)/,'$1'));

const morenoMap = () => {
  const box=[-445,-350,125,90],k=12;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const classMap=new Map(morenoLog.map(h=>[h.no, h.status==='ask'||referred.has(h.no)?3:h.status==='blocked'||h.state==='skip'?4:h.no===5123?1:2]));
  const classify=o=>classMap.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1440" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Rua Moreno и Marmeleiro   /   Где удалось проверить дома',700)+
    ['Вне участка','Только высота','Уточнён фасад','Передано ведущей','Нет обзора'].map((t,i)=>'<rect x="'+(48+240*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+240*i,120,19,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of morenoLog) {
    const [x,z]=o.at,angle=[5324,3394,5976,4851,4346,2961,4924,4060,6546,5993,6653,6639,7491].includes(o.no)?48:-39;
    svg+=caption(x,z,o.no,angle,17,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-419,-342,'Terreiro da Erva',6,22,'#234859')+caption(-397.9,-315.3,'Rua Moreno',49,16,'#173846')+
    caption(-382,-303.15,'Rua Moreno',14,16,'#173846')+caption(-366,-289.1,'Marmeleiro',-40,15,'#173846')+
    caption(-338.4,-311.9,'Rua da Sofia',55,23,'#234859')+caption(-374.8,-275,'Arco do Ivo',-45,14,'#234859');
  svg+=label(48,1282,26,'В списке трёх улиц   '+morenoLots.length+'     ·     Различимы   3394, 5123, 5324     ·     Нужен другой вид   '+morenoBlocked,700)+
    label(48,1325,21,'3394    ·    Витрина обращена к площади.       5324    ·    Здание отсутствует в пробе. Нужна сверка после реставрации.')+
    label(48,1364,21,'На Sofia у 3337 и 4734 низкие окна за свесом. У 2754 шестиугольное окно. На Arco do Ivo у 6639 и 7491 нет сквозного обзора.')+
    label(48,1410,18,'Север вверху   ·   Номера участков проекта   ·   Июнь 2026, январь 2023, март 2022 и май 2014   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(morenoMap())).png().toFile(here('marmeleiro.png').pathname.replace(/^\/(.:\/)/,'$1'));

const castilhoMap = () => {
  const box=[-481,-382,125,124],k=12;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(castilhoLog.map(o=>[o.no,o.status==='blocked'?4:castilhoRechecked.includes(o.no)||[5324,3394].includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Beco do Castilho и Terreiro da Erva',700)+
    ['Вне участка','Повторный осмотр','Новый фасад','Этажи¹','Нет обзора'].map((t,i)=>'<rect x="'+(48+240*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+240*i,120,19,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of castilhoLog) {
    const [x,z]=o.at,angle=[4923,5966,3205,560,7827,6904].includes(o.no)?-43:o.no===6765?-69:o.no===6752?-16:43;
    svg+=caption(x,z,o.no,angle,17,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-426,-343,'Terreiro da Erva',3,25,'#173846')+caption(-436,-279.2,'Rua Direita',39,17,'#173846')+
    caption(-420.8,-277.2,'Beco do Castilho',-44,11,'#173846')+caption(-395,-311.9,'Rua Moreno',48,14,'#173846')+
    caption(-456.8,-317.4,'Adro de Santa Justa',-45,15,'#234859')+caption(-422.7,-361,'Fanado',-44,13,'#234859');
  svg+=label(48,1694,26,'В двух списках   '+castilhoLots.length+'     ·     Нет обзора   '+castilhoBlocked+'     ·     Первые правки   '+castilhoNew.length+'     ·     Повторные правки   '+castilhoRechecked.length,700)+
    label(48,1736,21,'¹  Этажность отличается от исходной. У 5323 четыре этажа, у 6752 один. До ручной сверки проба уже показывала верные числа.')+
    label(48,1777,21,'У 5324 видна старая арка, он передан ведущей. У 6904 и 7827 закрыт двор. У 2515 нужен новый вид после стройки.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с октября 2009 по март 2022   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(castilhoMap())).png().toFile(here('castilho.png').pathname.replace(/^\/(.:\/)/,'$1'));

const fanadoMap = () => {
  const box=[-447,-407,83.33,82.66],k=18;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(fanadoLog.map(o=>[o.no,o.status==='blocked'?4:fanadoRechecked.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Beco do Fanado и Beco de São Boaventura',700)+
    ['Вне участка','Повторный осмотр','Новый фасад','Этажи¹','Нет обзора'].map((t,i)=>'<rect x="'+(48+240*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+240*i,120,19,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of fanadoLog) {
    const [x,z]=o.at,angle=[7106,6202,3275,2945,6230,5758,7279,6932].includes(o.no)?-43:42;
    svg+=caption(x,z,o.no,angle,22,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  const college=outlines[548].ring.map(([x,z])=>[48+(x-box[0])*k,154+(z-box[1])*k]);
  svg+='<path d="'+path(college)+'" fill="#765880" stroke="white" stroke-width="4"/>';
  svg+=caption(-378.5,-341.3,'548',56,22)+caption(-379.8,-340.4,'Ведущей',56,17);
  svg+=caption(-416,-340,'Terreiro da Erva',4,28,'#173846')+caption(-391,-388.6,'Rua da Sofia',56,24,'#173846')+
    caption(-417.5,-365.8,'Beco do Fanado',-42,18,'#173846')+caption(-385.8,-353.2,'Beco de São Boaventura',-36,17,'#173846')+
    caption(-429,-390.8,'Rua do Carmo',-46,16,'#234859')+caption(-407.4,-328,'Rua Moreno',43,21,'#234859');
  svg+=label(48,1694,26,'В списках   '+fanadoLots.length+'     ·     Без обзора на карте   '+fanadoBlocked+'     ·     Первые правки   '+fanadoNew.length+'     ·     Повторные правки   '+fanadoRechecked.length,700)+
    label(48,1736,21,'¹  У 5758 четыре этажа вместо исходных двух. В пробе они уже были. У 4654 видны четыре до карниза, пятый в глубине под вопросом.')+
    label(48,1777,21,'Нет обзора у 3275 и повторно у 6202. Для 6932 показан вид до ремонта, в марте 2022 фасад скрыт лесами.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с октября 2009 по июнь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(fanadoMap())).png().toFile(here('fanado.png').pathname.replace(/^\/(.:\/)/,'$1'));

const adroMap = () => {
  const box=[-531,-348,107.14,106.27],k=14;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(adroLog.map(o=>[o.no,o.status==='blocked'?4:adroRechecked.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Adro de Santa Justa и Rua da Nogueira',700)+
    ['Вне участка','Повторный осмотр','Новый фасад','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+240*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+240*i,120,19,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  const high = records.get(107)?.h;
  if (high?.front?.setbackPath) {
    const upper=high.front.setbackPath.map(i=>high.outline[i]);
    svg+='<svg x="48" y="154" width="'+(k*box[2])+'" height="'+(k*box[3])+'" viewBox="'+box.join(' ')+'"><path d="'+path(upper)+'" fill="#005e57" stroke="white" stroke-width=".27" stroke-dasharray=".8 .38"/></svg>';
    svg+=caption(-511,-282.9,'5 этажей',-33,17)+caption(-480.6,-273,'2 этажа',-56,17);
  }
  for (const o of adroLog) {
    const [x,z]=o.no===107?[-509,-287]:o.at,angle=[4061,6272,6828,6116,4160,5455,5946,5966].includes(o.no)?-46:o.no===6752?0:34;
    svg+=caption(x,z,o.no,angle,[7724,7092,6752].includes(o.no)?17:21,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-444.5,-337,'Terreiro da Erva',0,22,'#173846')+caption(-499,-314.5,'Rua do Carmo',-39,21,'#173846')+
    caption(-479.4,-310.2,'Rua Direita',35,16,'#173846')+caption(-461.3,-322.5,'Adro de Santa Justa',-46,14,'#173846')+
    caption(-474.8,-267.5,'Rua da Nogueira',-56,17,'#173846')+caption(-453.7,-260.6,'Beco do Bacalhau',39,16,'#173846')+
    caption(-521,-269.5,'Rua Pedro Olaio',65,19,'#173846');
  svg+=label(48,1694,26,'В двух списках   '+adroLots.length+'     ·     Первые правки с углами   '+adroNew.length+'     ·     Повторные осмотры   '+adroRechecked.length,700)+
    label(48,1736,21,'Пунктир у 107 показывает границу верхних этажей в пробной модели. Дворовая часть этой линии требует проверки с высоты.')+
    label(48,1777,21,'У 6116 сохранены две стены без крыши. У 6828 три этажа. Примыкание одноэтажных складов 7092 и 4588 пока приблизительное.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с мая 2014 по июнь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(adroMap())).png().toFile(here('adro.png').pathname.replace(/^\/(.:\/)/,'$1'));

const luzAllLog=veigaArea.filter(o=>o.street==='Rua Visconde da Luz');
const corpoUpper = [2798,7138,4245,2911,5032,4425,4363,2319,6669,7615,1558,3244,4037];
const corpoUpperMap = () => {
  const box=[-276,-155,70,69], k=19;
  const x=v=>48+(v-box[0])*k, y=v=>172+(v-box[1])*k;
  const tag=(u,v,t,angle=0,size=27,ink='#143543')=>'<text x="'+x(u)+'" y="'+y(v)+'" text-anchor="middle" dominant-baseline="central" transform="rotate('+angle+' '+x(u)+' '+y(v)+')" font-size="'+size+'" fill="'+ink+'" font-weight="bold">'+t+'</text>';
  const type=o=>!corpoUpper.includes(o.no)?0:[2798,3244,4037,1558].includes(o.no)?4:1;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1446" height="1640" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,66,42,'Коимбра    /    Rua do Corpo de Deus    ·    От развилки к площади',700)+
    [ [48,4,'Частично сверено'],[410,1,'Нет прямого вида'],[780,0,'Вне участка'] ].map(([u,i,t])=>'<rect x="'+u+'" y="106" width="28" height="28" rx="4" fill="'+colors[i]+'"/>'+label(u+42,129,23,t)).join('')+
    '<path d="M 1016 121 h 46" stroke="#173846" stroke-width="8"/>'+label(1080,129,23,'Стена с правкой')+
    plan(48,172,k*box[2],k*box[3],box,'street',type);
  for (const no of corpoUpper) {
    const o=veigaArea.find(v=>v.no===no),ring=preview.get(outlineSeed(outlines[no].m)).outline;
    for(const i of no===2798?[0]:type(o)===4?[0]:[]) {
      const [u,v]=ring[i],[a,b]=ring[i+1];
      svg+='<line x1="'+x(u)+'" y1="'+y(v)+'" x2="'+x(a)+'" y2="'+y(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
    }
    const [u,v]=o.at;
    svg+=tag(u,v,no,no===3579?90:0,26,[4,1].includes(type(o))?'#183743':'white');
  }
  svg+=tag(-244.7,-115.3,'Rua do Corpo de Deus',-63,20)+
    '<line x1="'+x(-255.7)+'" y1="'+y(-92.3)+'" x2="'+x(-259.3)+'" y2="'+y(-85)+'" stroke="#674130" stroke-width="6" stroke-dasharray="11 6"/>'+
    label(48,1540,25,'13 новых участков    ·    4 частичные правки    ·    9 без прямого обзора',700)+
    label(48,1590,22,'Пунктир у 2798 — двухцветная стена двора с белыми воротами.');
  return svg+'</svg>';
};
await sharp(Buffer.from(corpoUpperMap())).png().toFile(here('corpo-upper.png').pathname.replace(/^\/(.:\/)/,'$1'));

const corpoHill = [4024,6090,6687,7496,7521,7421,7248,3579,7483,7043,6706,6679,5839,2502,5694,3623];
const corpoHillMap = () => {
  const box=[-290,-111,54,57], k=25;
  const x=v=>48+(v-box[0])*k, y=v=>172+(v-box[1])*k;
  const tag=(u,v,t,angle=0,size=27,ink='#143543')=>'<text x="'+x(u)+'" y="'+y(v)+'" text-anchor="middle" dominant-baseline="central" transform="rotate('+angle+' '+x(u)+' '+y(v)+')" font-size="'+size+'" fill="'+ink+'" font-weight="bold">'+t+'</text>';
  const type=o=>!corpoHill.includes(o.no)?0:o.no===6706?2:[7043,6679].includes(o.no)?4:[2502,5694,3623].includes(o.no)?5:1;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1446" height="1754" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,66,42,'Коимбра    /    Rua do Corpo de Deus    ·    Подъём к развилке',700)+
    [ [48,2,'Торец сверен'],[287,4,'Частично'],[493,1,'Закрыто'],[685,5,'Для ведущей'] ].map(([u,i,t])=>'<rect x="'+u+'" y="106" width="28" height="28" rx="4" fill="'+colors[i]+'"/>'+label(u+42,129,23,t)).join('')+
    '<path d="M 1016 121 h 46" stroke="#173846" stroke-width="8"/>'+label(1080,129,23,'Стена с правкой')+
    plan(48,172,k*box[2],k*box[3],box,'street',type);
  for (const no of corpoHill) {
    const o=veigaArea.find(v=>v.no===no),ring=preview.get(outlineSeed(outlines[no].m)).outline;
    for(const i of [6706,7043,6679].includes(no)?[0]:[]) {
      const [u,v]=ring[i],[a,b]=ring[i+1];
      svg+='<line x1="'+x(u)+'" y1="'+y(v)+'" x2="'+x(a)+'" y2="'+y(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
    }
    const [u,v]=({3579:[-248,-73.3],7248:[-250,-63.7],7483:[-269,-79.75],7043:[-267.6,-83.12],3623:[-277,-100.5],5694:[-277.4,-82],6706:[-257.6,-100.3]})[no]??o.at;
    svg+=tag(u,v,no,no===3579?90:0,26,[4,1].includes(type(o))?'#183743':'white');
  }
  svg+=tag(-285,-82,'Rua Visconde da Luz',87,28)+tag(-267.4,-72,'Rua do Corpo de Deus',-68,20)+
    tag(-252.8,-102.3,'↑',27,39)+tag(-261,-105.9,'↑',0,39)+
    label(48,1655,25,'13 новых участков    ·    3 правки в пробной модели    ·    10 без надёжного обзора',700)+
    label(48,1700,22,'На нижней улице повторно сверены 3623, 2502 и 5694. Предложения переданы ведущей.');
  return svg+'</svg>';
};
await sharp(Buffer.from(corpoHillMap())).png().toFile(here('corpo-hill.png').pathname.replace(/^\/(.:\/)/,'$1'));

// The lowest bend belongs to the Corpo de Deus checklist. The three
// western shopfronts actually open onto Visconde da Luz.
const corpoFoot = [7054,7071,7037,2865,6016,2394];
const corpoFootMap = () => {
  const box=[-294,-72,54,43], k=25;
  const x=v=>48+(v-box[0])*k, y=v=>172+(v-box[1])*k;
  const tag=(u,v,t,angle=0,size=27,ink='#143543')=>'<text x="'+x(u)+'" y="'+y(v)+'" text-anchor="middle" dominant-baseline="central" transform="rotate('+angle+' '+x(u)+' '+y(v)+')" font-size="'+size+'" fill="'+ink+'" font-weight="bold">'+t+'</text>';
  const type=o=>!corpoFoot.includes(o.no)?0:o.no===2865?4:2;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1446" height="1404" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,66,42,'Коимбра    /    Rua do Corpo de Deus    ·    Нижний поворот',700)+
    [ [48,2,'Основные черты сверены'],[432,4,'Частично'],[646,0,'Вне участка'] ].map(([u,i,t])=>'<rect x="'+u+'" y="106" width="28" height="28" rx="4" fill="'+colors[i]+'"/>'+label(u+42,129,23,t)).join('')+
    '<path d="M 1016 121 h 46" stroke="#173846" stroke-width="8"/>'+label(1080,129,23,'Проверенная стена')+
    plan(48,172,k*box[2],k*box[3],box,'street',type);
  for (const no of corpoFoot) {
    const o=veigaArea.find(v=>v.no===no),ring=preview.get(outlineSeed(outlines[no].m)).outline;
    for(const i of no===7037?[0,1]:[0]) {
      const [u,v]=ring[i],[a,b]=ring[i+1];
      svg+='<line x1="'+x(u)+'" y1="'+y(v)+'" x2="'+x(a)+'" y2="'+y(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
    }
    const [u,v]=no===2394?[-266,-40.7]:o.at;
    svg+=tag(u,v,no,0,29,type(o)===4?'#183743':'white');
  }
  svg+=tag(-285,-58.1,'Rua Visconde da Luz',87,28)+tag(-271.7,-60,'Rua do Corpo de Deus',-70,20)+
    tag(-283.6,-37,'Rua Ferreira Borges',87,25)+tag(-258,-33.5,'2015',0,20,'#566975')+
    label(48,1305,26,'6 домов     ·     3 лавки на нижней улице     ·     3 дома вдоль пандуса',700)+
    label(48,1350,22,'2865    За верхними перилами видно окно справа. Два проёма у поворота ещё нужно уточнить.');
  return svg+'</svg>';
};
await sharp(Buffer.from(corpoFootMap())).png().toFile(here('corpo.png').pathname.replace(/^\/(.:\/)/,'$1'));

const luzAllMap = () => {
  const box=[-328,-186,92,166],k=15;
  const caption=(x,z,title,angle=0,size=21,color='#173846')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(luzAllLog.map(o=>[o.no,[5170,5062,4523,4971,2039,7554,6564,8380,5720,7523,5626].includes(o.no)?4:[2015,3644,5704,4221,5513,4886,1765].includes(o.no)?2:1]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1476" height="2834" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,40,'Коимбра    /    Rua Visconde da Luz    ·    Все 40 участков',700)+
    ['Вне улицы','У ведущей   22','Фасады исправлены   7',null,'Закрытые дворы   11'].map((t,i)=>!t?'':'<rect x="'+[48,248,512,0,842][i]+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label([84,284,548,0,878][i],121,20,t)).join('')+
    '<path d="M 1180 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1230,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of luzAllLog) {
    const pos=({2015:[-266,-33.5],2516:[-294,-69],4562:[-297,-93.8],3438:[-296.9,-128.6],8380:[-268.7,-129.3],2039:[-314.1,-118],6356:[-277.5,-152.1],6535:[-277.5,-147.55],6812:[-297.2,-152.72],7787:[-295.7,-155.68],7372:[-277,-154.51]})[o.no] ?? o.at;
    svg+=caption(...pos,o.no,({5170:76,5062:-16,4562:-6,8380:22,4971:-6,6535:12,6356:12,4886:12,5513:13,6812:22,7787:16,7372:16})[o.no]??0,[4562,7787,6812,7372,8380].includes(o.no)?17:22,classify(o)===2?'#fff':'#102732');
  }
  svg+=caption(-287.32,-116,'Rua Visconde da Luz',88,25)+caption(-299,-33.95,'Escadas de São Tiago',-21,18)+
    caption(-283,-31,'Rua Ferreira Borges',88,18)+caption(-301,-46,'Igreja de São Tiago',-17,19)+
    caption(-265,-60,'Rua do Corpo de Deus',-17,19)+caption(-318.4,-160.9,'Rua do Corvo',-19,18)+
    caption(-298,-181.87,'Praça 8 de Maio',0,23);
  for(const {no} of luzAllLog.filter(o=>classify(o)!==4)) {
    const ring=preview.get(outlineSeed(outlines[no].m))?.outline ?? outlines[no].ring;
    for(const edge of no===1765?[0,5]:[0]) {
      const px=i=>48+(ring[i][0]-box[0])*k, py=i=>154+(ring[i][1]-box[1])*k, end=(edge+1)%ring.length;
      svg+='<line x1="'+px(edge)+'" y1="'+py(edge)+'" x2="'+px(end)+'" y2="'+py(end)+'" stroke="#173846" stroke-width="6" stroke-linecap="round"/>';
    }
  }
  svg+=label(48,2690,25,'40 из 40 пройдены    ·    29 фасадов видны    ·    11 участков требуют вида из двора',700)+
    label(48,2732,21,'Восстановлен корпус 7372. У 1765 с площади четыре уровня, с подъёма три. На улице две двери, одна под портиком.')+
    label(48,2770,21,'У 6356 видно шесть уровней. У 7787 пять оконных рядов вместе с лавкой, высоту второго нужно уточнить.')+
    label(48,2805,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(luzAllMap())).png().toFile(here('luz-all.png').pathname.replace(/^\/(.:\/)/,'$1'));

const luzMidLog=veigaArea.filter(o=>o.street==='Rua Visconde da Luz' && [4523,6053,6964,4971,4109,2039,5683,7554,5513,6564,8380,3438,4886,5617,5720,7523,3742,5502,6535,5626,6356].includes(o.no));
const luzMidMap = () => {
  const box=[-326,-163,68,64],k=22;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(luzMidLog.map(o=>[o.no,[4523,4971,2039,7554,6564,8380,5720,7523,5626].includes(o.no)?4:[5513,4886].includes(o.no)?2:1]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1750" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua Visconde da Luz   ·   От 6053 и 4109 до 5502 и 6356',700)+
    ['Вне участка','У ведущей','Исправлено',null,'Без вида'].map((t,i)=>!t?'':'<rect x="'+(48+207*(i===4?3:i))+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+207*(i===4?3:i),121,20,t)).join('')+
    '<path d="M 1320 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1370,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of luzMidLog) {
    const pos=({3438:[-296.9,-128.6],8380:[-268.7,-129.3],2039:[-314.1,-118],6356:[-277.5,-152.1],6535:[-277.5,-147.55]})[o.no] ?? o.at;
    svg+=caption(...pos,o.no,({4523:0,8380:22,4971:-6,6535:12,6356:12,4886:12,5513:13})[o.no]??0,o.no===8380?21:28,classify(o)===2?'#fff':'#102732');
  }
  svg+=caption(-287.65,-132,'Rua Visconde da Luz',88,24,'#173846')+
    caption(-318.4,-160.9,'Rua do Corvo',-19,19,'#173846');
  for(const {no} of luzMidLog.filter(o=>classify(o)!==4)) {
    const edge=0,a=0,b=1;
    const ring=preview.get(outlineSeed(outlines[no].m))?.outline ?? outlines[no].ring;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1606,25,'Участков   '+luzMidLog.length+'      ·      Исправлено   2      ·      У ведущей   10      ·      Дворов за первым рядом   9',700)+
    label(48,1646,21,'4886    Пять этажей вместо четырёх. По четыре арки в каждом ряду. На третьем этаже общий балкон и четыре сандрика.')+
    label(48,1686,21,'5513    Два входа по бокам гранёной витрины. У правого окна решётка снизу. Тёмной линией выделены видимые фасады.')+
    label(48,1720,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(luzMidMap())).png().toFile(here('luz-mid.png').pathname.replace(/^\/(.:\/)/,'$1'));

const luzMap = () => {
  const box=[-322,-112,82,92],k=18;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(luzLog.map(o=>[o.no,[5170,5062].includes(o.no)?4:[2015,3644,5704,4221].includes(o.no)?2:1]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="2000" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua Visconde da Luz   ·   От São Tiago до 4221 и 3623',700)+
    ['Вне участка','У ведущей','Исправлено',null,'Без вида'].map((t,i)=>!t?'':'<rect x="'+(48+207*(i===4?3:i))+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+207*(i===4?3:i),121,20,t)).join('')+
    '<path d="M 1320 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1370,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of luzLog) {
    const pos=({2015:[-266,-33.5],2516:[-294,-69],4562:[-297,-93.8]})[o.no] ?? o.at;
    svg+=caption(...pos,o.no,({5170:76,5062:-16,4562:-6})[o.no]??0,o.no===4562?22:26,classify(o)===2?'#fff':'#102732');
  }
  svg+=caption(-286.1,-82,'Rua Visconde da Luz',88,23,'#173846')+
    caption(-299,-33.95,'Escadas de São Tiago',-21,22,'#173846')+
    caption(-283,-31,'Rua Ferreira Borges',88,21,'#173846')+
    caption(-301,-46,'Igreja de São Tiago',-17,20,'#173846')+
    caption(-272.7,-59,'Rua do Corpo de Deus',-67,18,'#173846');
  for(const {no} of luzLog.filter(o=>classify(o)!==4)) {
    const edge=0,a=0,b=1;
    const ring=preview.get(outlineSeed(outlines[no].m))?.outline ?? outlines[no].ring;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1855,25,'Участков   '+luzLog.length+' из 40      ·      Исправлено   4      ·      У ведущей   7      ·      Не видно   2      ·      Переносов   0',700)+
    label(48,1895,21,'2015   С улицы четыре уровня вместо пяти.     3644   Два входа перенесены на нижний фасад.     4221   У пандуса есть отдельная дверь.')+
    label(48,1936,21,'5170 и 5062   Из просвета за церковью граница дворовых стен не видна. Тёмной линией выделены видимые с улицы фасады.')+
    label(48,1970,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(luzMap())).png().toFile(here('luz.png').pathname.replace(/^\/(.:\/)/,'$1'));

const stairMap = () => {
  const box=[-326,-63,48,49],k=30;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map([[591,1],[3024,3]]);
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1810" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Escadas de São Tiago   ·   Между двумя улицами',700)+
    ['Вне участка','Памятник','Исправлено','Уточнено частично'].map((t,i)=>'<rect x="'+(48+207*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+207*i,121,20,t)).join('')+
    '<path d="M 1320 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1370,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of stairLog) svg+=caption(...o.at,o.no,o.no===3024?-17:0,32,o.no===591?'#102732':'#fff');
  svg+=caption(-299,-33.95,'Escadas de São Tiago',-21,23,'#173846')+
    caption(-320,-32,'Praça do Comércio',80,24,'#173846')+
    caption(-284,-24,'Rua Ferreira Borges',89,23,'#173846')+
    caption(-284,-49,'Rua Visconde da Luz',87,23,'#173846');
  for(const [no,edge,a,b] of [[3024,0,0,1],[3024,2,0,1],[3024,4,0,1],[591,0,0,1],[591,1,0,1],[591,9,0,1]]) {
    const ring=preview.get(outlineSeed(outlines[no].m))?.outline ?? outlines[no].ring;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1665,25,'По списку   '+stairLog.length+'      ·      Уточнено домов   1      ·      Сверено памятников   1      ·      Переносов   0',700)+
    label(48,1705,21,'3024   С площади пять уровней, сверху три. Вдоль спуска шесть осей окон. Места порогов за перилами требуют повторной сверки.')+
    label(48,1746,21,'591   У церкви сверены три стороны. Отмеченные стены видны частично. Невидимые скаты и ограда требуют отдельной проверки.')+
    label(48,1780,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(stairMap())).png().toFile(here('stair.png').pathname.replace(/^\/(.:\/)/,'$1'));

const walkMap = () => {
  const box=[-344,-93,65,52],k=23;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(walkLog.map(o=>[o.no,[4949,2591].includes(o.no)?2:4]));
  for(const o of walkSides) groups.set(o.no,o.no===2791?3:1);
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1544" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Travessa da Rua Velha   ·   Выходы на площадь и верхнюю улицу',700)+
    ['Вне участка','Ведущей','Исправлено','Часть угла','Закрыто'].map((t,i)=>'<rect x="'+(48+207*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+207*i,121,20,t)).join('')+
    '<path d="M 1320 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1370,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  const angles={2791:77,4949:75,2591:74,3714:83,4551:74,7455:-15,7355:-17};
  for(const o of [...walkLog,...walkSides]) {
    const [x,z]=o.no===7355?[-313.9,-68.3]:o.at;
    svg+=caption(x,z,o.no,angles[o.no]??0,[7455,7355].includes(o.no)?21:27,[1,4].includes(classify(o))?'#102732':'#fff');
  }
  svg+=caption(-318,-91,'Rua Velha',5,18,'#173846')+
    caption(-286,-72,'Rua Visconde da Luz',87,19,'#173846')+
    caption(-340.22,-57.7,'Rua Eduardo Coelho',82,16,'#173846')+
    caption(-327.1,-78,'Travessa da Rua Velha',84,14,'#173846')+
    caption(-327,-44,'Praça do Comércio',-10,23,'#173846');
  for(const [no,edge,a,b] of [[2791,0,0,1],[2791,5,.80,1],[4949,0,0,1],[2591,0,0,1],[2591,9,.85,1],[2516,0,0,1],[3343,0,0,1]]) {
    const ring=preview.get(outlineSeed(outlines[no].m)).outline;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1398,25,'По списку   '+walkLog.length+'      ·      Рядом   '+walkSides.length+'      ·      Исправлено домов   3      ·      Вопросы ведущей   2      ·      Без обзора   4',700)+
    label(48,1438,21,'У 2791 открыт проход с двух сторон. У 4949 уточнён щипец, у 2591 торец. У 3343 сверху видно пять уровней, в модели шесть.')+
    label(48,1476,21,'Жёлтые дворы с улицы не видны. Чёрными линиями отмечены только видимые участки внешних стен.')+
    label(48,1516,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(walkMap())).png().toFile(here('walk.png').pathname.replace(/^\/(.:\/)/,'$1'));

const velhaMap = () => {
  const box=[-353,-119,75,51],k=20;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(velhaLog.map(o=>[o.no,o.no===6198?3:o.no===7484?2:4]));
  for(const o of velhaSides) groups.set(o.no,o.no===3894?2:[4562,3277].includes(o.no)?1:5);
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1370" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua Velha   ·   От Eduardo Coelho до Visconde da Luz',700)+
    ['Вне участка','Для ведущей','Исправлено','Частично','Закрыто','Повторно закрыто'].map((t,i)=>'<rect x="'+(48+207*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+207*i,121,20,t)).join('')+
    '<path d="M 1320 112 h 35" stroke="#173846" stroke-width="7"/>'+label(1370,119,19,'Видимая стена')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  const angles={7484:62,7174:61,3894:38,6198:8,7075:13,6913:15,6071:9,1248:10,6260:11,4717:11,7965:79,4716:11,4562:0,3277:0};
  for(const o of [...velhaLog,...velhaSides]) {
    const [x,z]=o.no===7965?[-307.9,-84.6]:o.no===6071?[-322.2,-88]:o.at;
    svg+=caption(x,z,o.no,angles[o.no]??0,[7965,6913,7484,7174,7075].includes(o.no)?21:27,[1,4].includes(classify(o))?'#102732':'#fff');
  }
  svg+=caption(-316.3,-91.15,'Rua Velha',5,19,'#173846')+
    caption(-286,-95,'Rua Visconde da Luz',87,19,'#173846')+
    caption(-342,-103,'Rua Eduardo Coelho',61,16,'#173846')+
    caption(-327.8,-82.7,'Travessa da Rua Velha',86,14,'#173846');
  for(const [no,edge,a,b] of [[7484,0,0,1],[3894,0,0,1],[6198,0,0,1],[6198,1,0,1],[3277,0,0,1],[4562,0,0,1]]) {
    const ring=preview.get(outlineSeed(outlines[no].m)).outline;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1221,25,'По списку   '+velhaLog.length+'      ·      Рядом   '+velhaSides.length+'      ·      Исправлено домов   3      ·      Вопросы ведущей   2      ·      Без обзора   9',700)+
    label(48,1262,21,'На западе восстановлены три входа у двух домов. У 6198 исправлены дверь, балконы и резная кромка под свесом.')+
    label(48,1300,21,'На востоке видны только дома внешнего ряда. Жёлтые участки требуют съёмки внутри переулка.')+
    label(48,1341,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(velhaMap())).png().toFile(here('velha.png').pathname.replace(/^\/(.:\/)/,'$1'));

const almoMap = () => {
  const box=[-390,-119,90,72],k=50/3;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(almoLog.map(o=>[o.no,o.status==='blocked'?4:o.no===4496?2:1]));
  for(const o of almoSides) groups.set(o.no,o.no===3574?3:5);
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua do Almoxarife   ·   От Padeiras до развилки',700)+
    ['Вне участка','Видимый низ','Витрины','Арки и вход','Нет обзора','Повторно'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="'+(i===1?108:100)+'" width="24" height="'+(i===1?7:24)+'" rx="4" fill="'+(i===1?'#173846':colors[i])+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of [...almoLog,...almoSides]) {
    const [x,z]=o.no===3762?[-351.7,-63.7]:o.no===6241?[-352.9,-69.15]:o.no===3511?[-351.4,-56.6]:o.at;
    const angle=[7540,3511,3762].includes(o.no)?-14:[4496,3574,4210,4164].includes(o.no)?54:o.no===6088?-39:o.no===6241?-22:-29;
    const small=[7540,6241,7121,7232,6088,6226].includes(o.no);
    svg+=caption(x,z,o.no,angle,small?21:26,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+(small?17:23)*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-(small?17:23)*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-377.1,-96.2,'Rua das Padeiras',-36,19,'#173846')+
    caption(-356.8,-87.77,'Rua do Almoxarife',60,16,'#173846')+
    caption(-339.49,-56.9,'Rua Eduardo Coelho',82,15,'#173846')+
    caption(-331.5,-92.65,'Rua Velha',7,15,'#173846')+
    caption(-372.9,-62.87,'Travessa do Paço do Conde',-18,15,'#173846');
  for(const [no,edge,a,b] of [[4496,0,0,1],[3574,0,0,.66],[3574,7,.6,1]]) {
    const ring=records.get(no)?.h.outline;
    if (!ring) continue;
    const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length];
    const px=t=>48+(x+(u-x)*t-box[0])*k, py=t=>154+(z+(v-z)*t-box[1])*k;
    svg+='<line x1="'+px(a)+'" y1="'+py(a)+'" x2="'+px(b)+'" y2="'+py(b)+'" stroke="#173846" stroke-width="7" stroke-linecap="round"/>';
  }
  svg+=label(48,1398,25,'По списку   '+almoLog.length+'      ·      Нет обзора   '+almoCount(o=>o.status==='blocked')+'      ·      Исправлено угловых домов   2      ·      Дополнительно к списку   '+almoSides.length,700)+
    label(48,1440,21,'Тёмные отрезки у входа показывают видимые части нижнего ряда. Жёлтым отмечены участки без прямого обзора.')+
    label(48,1480,21,'Оба угловых дома трёхэтажные. Фиолетовым показаны четыре дома соседних улиц, которые по-прежнему закрыты.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(almoMap())).png().toFile(here('almo.png').pathname.replace(/^\/(.:\/)/,'$1'));

const veigaMap = () => {
  const box=[-397,-94,105,84],k=100/7;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(veigaLog.map(o=>[o.no,o.status==='blocked'?4:o.no===7252?1:o.no===2124?3:2]));
  for(const no of [3182,7540]) groups.set(no,5);
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Travessa Adelino Veiga   ·   От калитки до тупика',700)+
    ['Вне участка','Калитка','Балконы','Фронтон','Нет обзора','Повторно'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of [...veigaLog,...veigaSides]) {
    const [x,z]=o.no===2753?[-370.8,-50.7]:o.at;
    const angle=[5415,6695,3182].includes(o.no)?82:o.no===2913?-22:o.no===4164?53:o.no===7252||o.no===2753?0:-11;
    const small=[5415,6695,7252,7540,2753].includes(o.no);
    svg+=caption(x,z,o.no,angle,small?21:25,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+(small?17:23)*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-(small?17:23)*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-357,-15.86,'Rua Adelino Veiga',-4,20,'#173846')+
    caption(-388.9,-86.05,'Rua das Padeiras',-27,16,'#173846')+
    caption(-356.4,-40.3,'Travessa Adelino Veiga',79,15,'#173846')+
    caption(-346.1,-70.3,'Rua do Almoxarife',53,15,'#173846')+
    caption(-321.4,-37.4,'Praça do Comércio',78,21,'#173846')+
    caption(-338.45,-56.5,'Rua Eduardo Coelho',82,15,'#173846');
  for(const [x,z] of [[-333,-43],[-331.5,-36.2],[-330,-30]])
    svg+='<circle cx="'+(48+(x-box[0])*k)+'" cy="'+(154+(z-box[1])*k)+'" r="13" fill="#659641" stroke="#fff" stroke-width="3"/>';
  const gate=records.get(7252)?.h, post=gate?.front?.yardGate;
  if (post) {
    const [x,z]=gate.outline[post.corner],[a,b]=post.end;
    svg+='<line x1="'+(48+(x-box[0])*k)+'" y1="'+(154+(z-box[1])*k)+'" x2="'+(48+(a-box[0])*k)+'" y2="'+(154+(b-box[1])*k)+'" stroke="#1b3641" stroke-width="8" stroke-linecap="round"/>';

  }
  svg+=label(48,1398,25,'По списку   '+veigaLog.length+'      ·      Правки фасадов   '+veigaCount(o=>o.model)+'      ·      Нет обзора   '+veigaCount(o=>o.status==='blocked')+'      ·      Повторный подход к соседям   '+veigaSides.length,700)+
    label(48,1440,21,'Чёрной чертой показана калитка у 7252. Зелёные точки обозначают деревья, уже учтённые в проекте.')+
    label(48,1480,21,'У 7252 три этажа, у 1297 и 2124 четыре. Внутренние стены закрыты. Проверить 3182 со двора, 7540 с развилки.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(veigaMap())).png().toFile(here('veiga-lane-map.png').pathname.replace(/^\/(.:\/)/,'$1'));

const travessaMap = () => {
  const box=[-410,-83,60,48],k=25;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(travessaLog.map(o=>[o.no,o.status==='blocked'?4:o.no===1661?1:o.no===7608?3:o.no===3182?5:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Travessa do Paço do Conde и двор за воротами',700)+
    ['Вне участка','Видна стена','Фасады','Этаж и щипец','Нет обзора','Высота спорная'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of travessaLog) {
    const [x,z]=o.at;
    const angle=o.no===6346?60:o.no===3182?74:o.no===1661?0:-26;
    const small=[5442,6346].includes(o.no);
    svg+=caption(x,z,o.no,angle,small?22:27,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+(small?17:23)*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-(small?17:23)*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-402.85,-59,'Rua do Paço do Conde',70,21,'#173846')+
    caption(-396,-81.15,'Rua das Padeiras',-27,17,'#173846')+
    caption(-390.3,-53.27,'Travessa do Paço do Conde',-27,22,'#173846');
  const gate=records.get(5312)?.h, post=gate?.front?.yardGate;
  if (post) {
    const [x,z]=gate.outline[post.corner],[a,b]=post.end;
    svg+='<line x1="'+(48+(x-box[0])*k)+'" y1="'+(154+(z-box[1])*k)+'" x2="'+(48+(a-box[0])*k)+'" y2="'+(154+(b-box[1])*k)+'" stroke="#1b3641" stroke-width="8" stroke-linecap="round"/>';
    svg+=caption(-377.7,-59.6,'ворота',-29,20,'#173846');
  }
  svg+=label(48,1398,25,'Переулок   '+travessaLog.length+' участков      ·      В модели   '+travessaCount(o=>o.model)+'      ·      Этажность   1 + 1 предварительно      ·      Нет обзора   '+travessaCount(o=>o.status==='blocked'),700)+
    label(48,1440,21,'У 7608 два этажа и свет под скатом. У 3182 за воротами низ скрыт. Два этажа вместо пяти требуют вида из двора.')+
    label(48,1480,21,'У 1661 сохранены прежние уровни. У 6346 и 5442 по пять этажей в пробе, у 5675 два. Эти три фасада закрыты.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(travessaMap())).png().toFile(here('travessa.png').pathname.replace(/^\/(.:\/)/,'$1'));

const condeMap = () => {
  const box=[-445,-92,100,80],k=15;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(condeLog.map(o=>[o.no,o.status==='blocked'?4:condeReturn.has(o.no)?1:condeHeight.has(o.no)?3:o.roof.editCurrent?5:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua do Paço do Conde от Padeiras до Adelino Veiga',700)+
    ['Вне участка','Повторный вид','Фасады','Этажность','Нет обзора','Свес за углом'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of condeLog) {
    const [x,z]=o.at;
    const angle=o.no===6698?69:o.no===3295?-3:-21;
    const small=[6698,7363,7154].includes(o.no);
    svg+=caption(x,z,o.no,angle,small?18:22,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+(small?13:16)*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-(small?13:16)*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-402.85,-59,'Rua do Paço do Conde',70,16,'#173846')+
    caption(-411.75,-74.7,'Rua das Padeiras',-24,18,'#173846')+
    caption(-390.75,-30.46,'Rua Adelino Veiga',-4,19,'#173846')+
    caption(-386.3,-55.15,'Travessa do Paço do Conde',-27,15,'#173846');
  svg+=label(48,1398,25,'Улица   '+condeLog.length+' участков      ·      В модели   '+condeCount(o=>o.model)+'      ·      Этажность   '+condeCount(o=>condeHeight.has(o.no))+'      ·      Нет обзора   '+condeCount(o=>o.status==='blocked'),700)+
    label(48,1440,21,'У 3740 и 6209 вместо пяти этажей три. У 7363 в исходном плане один этаж, в модели уже было три до этого прохода.')+
    label(48,1480,21,'У 5630 исправлена сторона с окнами. У 6698 и 7154 недостаточно обзора. По одной высотной сетке их не засчитываю.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(condeMap())).png().toFile(here('conde.png').pathname.replace(/^\/(.:\/)/,'$1'));

const evoraMap = () => {
  const box=[-515,-128,100,80],k=15;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(evoraMapLots.map(o=>[o.no,o.status==='blocked'?4:evoraReturn.has(o.no)?1:o.changes?.floors?3:o.roof.editCurrent?5:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua Simão de Évora от Gala до проспекта',700)+
    ['Вне участка','Повторный вид','Фасады','Этажность','Нет обзора','Уступы крыши'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of evoraMapLots) {
    const [x,z]=o.at;
    const angle=o.no===6892?72:o.no===3163?-18:-20;
    const small=o.no===6892;
    svg+=caption(x,z,o.no,angle,small?18:22,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+(small?13:16)*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-(small?13:16)*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-461,-94.1,'Rua Simão de Évora',-20.4,18,'#173846')+
    caption(-475,-121.35,'Rua da Louça',-21,20,'#173846')+
    caption(-464,-60,'Rua das Padeiras',-8,20,'#173846')+
    caption(-430.25,-99.16,'Rua da Gala',51,17,'#173846')+
    caption(-507,-82,'Av. Fernão de Magalhães',68,20,'#173846');
  svg+=label(48,1398,25,'Улица   '+evoraLog.length+' участков      ·      В модели   '+evoraCount(o=>o.model)+'      ·      Этажность   '+evoraCount(o=>o.changes?.floors)+'      ·      Нет обзора   '+evoraCount(o=>o.status==='blocked'),700)+
    label(48,1440,21,'У 4849 два этажа, у 5916 и 6892 один видимый ярус. За стеной 5916 крыша под вопросом. Дом 6042 оставлен без правок.')+
    label(48,1480,21,'Вне девяти участков улицы повторно проверены виды с Gala и Louça. У 6025 уточнена форма двух слуховых окон.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(evoraMap())).png().toFile(here('evora.png').pathname.replace(/^\/(.:\/)/,'$1'));

const galaMap = () => {
  const box=[-481,-142,100,80],k=15;
  const caption=(x,z,title,angle,size=19,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(galaLog.map(o=>[o.no,o.status==='blocked'?4:galaCorners.has(o.no)?1:o.changes?.outline?3:o.roof.editCurrent&&o.roof.special.includes('слуховые окна')?5:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua da Gala от Louça до Padeiras',700)+
    ['Вне участка','Углы повторно','Фасады','Линия стены','Нет обзора','Люкарны¹'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  for(const o of galaLog) {
    const [x,z]=({5744:[-436,-90.35],5307:[-432.6,-87.5],4796:[-414.4,-105.9],4486:[-411.5,-95.6]})[o.no]??o.at;
    const angle=({5744:-28,5307:-21,7271:-17,4910:-18,3693:-18,6636:-19,4681:-24,6025:-14,5036:-31,6840:-35,4796:-20,4486:68,6318:-20,7163:-23,6909:-23,5374:-29,5538:-22})[o.no]??-28;
    const small=[5744,5307,6840,7271].includes(o.no);
    svg+=caption(x,z,o.no,angle,small?18:22,classify(o)===4?'#251d06':classify(o)===1?'#092331':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-430.25,-99.16,'Rua da Gala',51,17,'#173846')+
    caption(-451.2,-98.5,'Rua Simão de Évora',-20,17,'#173846')+
    caption(-447,-134.1,'Rua da Louça',-21,22,'#173846')+
    caption(-422.4,-69.84,'Rua das Padeiras',-19,21,'#173846')+
    caption(-428.7,-131.6,'Largo da Maracha',69,17,'#173846');
  svg+=label(48,1398,25,'Участков   '+galaLog.length+'      ·      В модели   '+galaModels.length+'      ·      Из них углов повторно   '+galaCorners.size+'      ·      Нет обзора   '+galaCount(o=>o.status==='blocked'),700)+
    label(48,1440,21,'¹ На 6025 подтверждены два фронтона люкарн. Дом 6636 за сеткой показан по июню 2020 года. Этажность не менялась.')+
    label(48,1480,21,'На всех цветных участках, кроме двух дворовых, исправлены проёмы. Оранжевым отмечены новые исправления контура.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(galaMap())).png().toFile(here('gala.png').pathname.replace(/^\/(.:\/)/,'$1'));

const azeiteirasMap = () => {
  const box=[-452,-18,150,120],k=10;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };

  const groups=new Map(azeiteirasLog.map(o=>[o.no,o.status==='ask'?1:o.status==='blocked'?4:o.changes?.newHouse?5:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1550" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра    /    Rua das Azeiteiras от Sota до Praça do Comércio',700)+
    ['Вне участка','Госпиталь','Фасады','Этажи¹','Нет обзора','Возвращён'].map((t,i)=>'<rect x="'+(48+204*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+204*i,121,20,t)).join('')+
    '<circle cx="1310" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1330,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,'street',classify);
  const added=azeiteirasModels.filter(o=>o.changes.newHouse);
  for(const o of added) {
    const ring=records.get(o.no).h.outline.map(([x,z])=>[48+(x-box[0])*k,154+(z-box[1])*k]);
    svg+='<path d="'+path(ring)+'" fill="none" stroke="#fdf1ae" stroke-width="2.7" stroke-dasharray="6 3"/>';
  }
  for(const o of azeiteirasLog) {
    const [x,z]=({5060:[-372.1,37.6],5583:[-380.6,37],2546:[-428.8,76.1],3098:[-415.8,69.0],1881:[-347.6,29.3],5895:[-333.3,4.7],6520:[-353.2,21.2]})[o.no]??o.at;
    const angle=({1881:-10,2041:-10,5895:-9,4922:81,5817:79,5511:76,3106:-34,6520:69,5060:69,5926:68,5430:72,6302:66,7264:-26,6451:56,5907:61,6941:52,6934:60})[o.no]??-34;
    svg+=caption(x,z,o.no,angle,[7264,6451,6934,5060,6941,6520,5511,5817].includes(o.no)?16:o.no===258?27:19,classify(o)===4?'#251d06':classify(o)===1?'#092c3d':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-387.8,37.5,'Rua das Azeiteiras',-39,18,'#173846')+
    caption(-440.5,73.3,'Rua da Sota',57,20,'#173846')+
    caption(-319,18,'Praça do Comércio',81,17,'#173846')+
    caption(-357.7,55.8,'Largo do Romal',-5,20,'#173846')+
    caption(-386.3,76.6,'Rua dos Esteireiros',-14,18,'#173846');
  svg+=label(48,1398,25,'Участков   '+azeiteirasLog.length+'      ·      В модели   '+azeiteirasModels.length+'      ·      Именные   '+azeiteirasCount(o=>o.status==='ask')+'      ·      Нет обзора   '+azeiteirasCount(o=>o.status==='blocked'),700)+
    label(48,1440,21,'¹ В том числе остатки стен 5817 по состоянию на 25.10.2025. У 6217 и 6302 число этажей предварительное.')+
    label(48,1480,21,'У 5583 пунктир показывает восстановленный корпус с отступом от переулка. Номера относятся к участкам проекта.')+
    label(48,1520,18,'Север вверху   ·   Сверка 27.12.2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(azeiteirasMap())).png().toFile(here('azeiteiras.png').pathname.replace(/^\/(.:\/)/,'$1'));

const mondegoMap = () => {
  const box=[-558,-80,150,150],k=10;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(mondegoLog.map(o=>[o.no,o.cleared?5:o.status==='blocked'?4:mondegoRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра   /   Avenida Fernão de Magalhães от Padeiras до реки',700)+
    ['Вне участка','Повторно','Фасады','Этажи¹','Нет обзора'].map((t,i)=>'<rect x="'+(48+219*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+219*i,121,20,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of mondegoLog) {
    const [x,z]=({2260:[-467.95,-20.4],5468:[-485.8,-62.6],5041:[-459.6,-24.6],6786:[-457.31,-37.4],3537:[-505.1,54.2],6923:[-466.7,-10.65],7381:[-464.8,-7.43],6569:[-462.7,-3.45],2430:[-471.6,-33.95],1255:[-474.8,-44.9],2449:[-497.8,9.43],1244:[-485.67,42.1]})[o.no]??o.at;
    const angle=[3007,1120,6233].includes(o.no)?67:[3537,1244].includes(o.no)?-33:o.no===4633?59:[5468,6786].includes(o.no)?-9:-21;
    svg+=caption(x,z,o.no,angle,[7381,6923,6233,6569,6786].includes(o.no)?17:22,classify(o)===4?'#251d06':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+14*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-14*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-483,-23,'Avenida Fernão de Magalhães',68,25,'#173846')+
    caption(-521.6,-38.1,'Rua António Granjo',-22,20,'#173846')+
    caption(-462.1,-58.1,'Rua das Padeiras',-16,18,'#173846')+
    caption(-447.7,-4.8,'Rua Adelino Veiga',-23,17,'#173846')+
    caption(-497.5,31.8,'К реке',-36,22,'#173846')+
    caption(-465.2,36.3,'Sota',58,17,'#173846');
  svg+=label(48,1694,26,'Впервые   '+mondegoLots.length+'     ·     Повторно   '+mondegoRepeat.length+'     ·     Обновлено домов   '+(mondegoNew.length+mondegoRepeat.length)+'     ·     Нет обзора   '+mondegoLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'¹ В этом проходе. У 1244 за карнизом пятый ряд. У 3537 и 7381 по три полных этажа с мансардой. У 2449 два ряда проёмов.')+
    label(48,1777,21,'Синим показаны углы с соседних улиц. Участки 5041 и 6786 закрыты и с проспекта, и с переулков. Все 54 участка проспекта посещены.')+
    label(48,1821,18,'Север вверху   ·   Сентябрь 2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(mondegoMap())).png().toFile(here('mondego.png').pathname.replace(/^\/(.:\/)/,'$1'));
const middleMap = () => {
  const box=[-639,-252,205,205],k=7.3;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(middleLog.map(o=>[o.no,o.cleared?5:o.status==='blocked'?4:middleRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра   /   Avenida Fernão de Magalhães от Carmo до Padeiras',700)+
    ['Вне участка','Повторно','Фасады','Этажи¹','Нет обзора','Снят корпус'].map((t,i)=>'<rect x="'+(48+189*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+189*i,120,17,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of middleLog) {
    const [x,z]=({208:[-519,-77],1999:[-576,-173],7060:[-578.6,-163.5],6073:[-555.1,-164.1]})[o.no]??o.at,angle=[2050,229,827,1812,6881].includes(o.no)?-22:[3375,3495,7060,6073].includes(o.no)?76:[2627,1999].includes(o.no)?-11:67;
    svg+=caption(x,z,o.no,angle,[6073,7060,6881].includes(o.no)?14:21,classify(o)===4?'#251d06':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+21*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-21*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-543.7,-169.4,'Avenida Fernão de Magalhães',67,22,'#173846')+
    caption(-586,-184.8,'Rua dos Oleiros',-11,19,'#173846')+
    caption(-509.3,-241.5,'Pedro Olaio',67,15,'#173846')+
    caption(-600,-121.4,'Metrobus',-22,18,'#173846')+
    caption(-474.5,-89.2,'Simão de Évora',-20,14,'#173846');
  svg+=label(48,1694,26,'Впервые   '+middleLots.length+'     ·     Повторно   1     ·     Изменено домов   '+middleNew.length+'     ·     Снят корпус   1     ·     Нет обзора   '+middleLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'¹ По сравнению с исходной версией. У 2361 три уровня уже были в пробной сборке. У 2050 один уровень восстановлен.')+
    label(48,1777,21,'У 208 второй этаж только над серединой. Участки 1491 и 7060 остаются за соседними зданиями. Панорама 668 проверена повторно.')+
    label(48,1821,18,'Север вверху   ·   Сентябрь и июнь 2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(middleMap())).png().toFile(here('magalhaes.png').pathname.replace(/^\/(.:\/)/,'$1'));

const avenueMap = () => {
  const box=[-720,-444,211,211],k=7.1;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(avenueLog.map(o=>[o.no,o.status==='blocked'?4:avenueRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,38,'Коимбра   /   Avenida Fernão de Magalhães от кольца до Carmo',700)+
    ['Другие улицы','Повторно','Новые фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+227*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+227*i,120,17,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of avenueLog) {
    const [x,z]=o.no===4714?[-614.4,-276]:o.at,angle=[532,492].includes(o.no)?41:o.no===576?-33:o.no===15?0:[2869,4714].includes(o.no)?61:67;
    svg+=caption(x,z,o.no,angle,[4714,2869].includes(o.no)?14:22,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-609,-327,'Avenida Fernão de Magalhães',67,22,'#173846')+
    caption(-602,-415,'Rua Simões de Castro',41,16,'#173846')+
    caption(-546,-285,'Rua do Carmo',-35,19,'#173846')+
    caption(-663,-245,'Rua Cais da Estação',56,17,'#173846');
  svg+=label(48,1694,26,'Впервые   '+avenueLots.length+'     ·     Повторно   1     ·     Исправлено домов   '+avenueNew.length+'     ·     Нет обзора   '+avenueLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'У 1362, 2293 и 2443 четыре этажа. У 317 за стеклянной стеной сохранён шестой этаж. У 406 высота уменьшается к углу.')+
    label(48,1777,21,'В глубине квартала нет вида на 1206, 1562, 2869, 4714 и 1110. На повороте заново проверена граница 492 и 532.')+
    label(48,1821,18,'Север вверху   ·   Сентябрь и июнь 2026   ·   Номера участков проекта   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(avenueMap())).png().toFile(here('avenue.png').pathname.replace(/^\/(.:\/)/,'$1'));
const simoesMap = () => {
  const box=[-647,-449,193,192],k=7.78;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(simoesLog.map(o=>[o.no,o.status==='blocked'?4:simoesRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Rua de Simões de Castro от Carmo до проспекта',700)+
    ['Другие улицы','Повторно','Новые фасады','Этажность','Нет обзора'].map((t,i)=>'<rect x="'+(48+227*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+227*i,120,17,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of simoesLog) {
    const [x,z]=o.no===400?[-492,-342]:o.no===3143?[-546.4,-329]:o.at,angle=[263,667].includes(o.no)?-43:[5455,4160,5605,2332,714].includes(o.no)?-49:41;
    svg+=caption(x,z,o.no,angle,[5455,4160,5605,3143].includes(o.no)?16:22,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-536.6,-359.7,'Rua de Simões de Castro',42,20,'#173846')+
    caption(-605,-423.5,'Rua Simões de Castro',41,16,'#173846')+
    caption(-514,-303,'Rua do Carmo',-37,20,'#173846')+
    caption(-600,-314,'Avenida Fernão de Magalhães',68,20,'#173846')+
    caption(-551.5,-391.4,'Rua João de Ruão',-34,16,'#173846')+
    caption(-482,-375,'Terreiro da Erva',-38,19,'#173846');
  svg+=label(48,1694,26,'На улице   '+simoesLots.length+'     ·     С участками 400 и 667   '+simoesLog.length+'     ·     Повторные осмотры   '+simoesRepeat.length+'     ·     Нет обзора   '+simoesLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'У 863 и 1241 видны седьмые этажи за уступом. У 1475 оставлен один высокий зал, обе стены проверены с перекрёстка.')+
    label(48,1777,21,'В глубине квартала не видны 573, 792, 3143 и 667. У 4160 уточнены торец и ворота. На 400 и 5455 повторная сверка без изменений.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с марта 2022 по сентябрь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(simoesMap())).png().toFile(here('simoes.png').pathname.replace(/^\/(.:\/)/,'$1'));
const carmoMap = () => {
  const groups=new Map(carmoLog.map(o=>[o.no,o.status==='blocked'?4:carmoRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1840" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(46,66,44,'Коимбра   /   Rua do Carmo от проспекта до Sofia',700)+
    ['Соседи','Уточнён фасад','Изменён объём','Число этажей','Нет обзора','Вне списка'].map((t,i)=>'<rect x="'+(48+249*i)+'" y="106" width="27" height="27" rx="4" fill="'+colors[i]+'"/>'+label(86+249*i,128,22,t)).join('');
  const panel=(x,y,k,box,title,extra=false)=>{
    const X=u=>x+(u-box[0])*k, Y=v=>y+(v-box[1])*k;
    svg+=label(x,y-23,26,title,700)+plan(x,y,k*box[2],k*box[3],box,true,extra?()=>0:classify);
    const caption=(u,v,name,angle,size=19,color='#253f4c',halo='')=>{
      const a=X(u), b=Y(v);
      svg+='<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold" '+(halo?'paint-order="stroke" stroke="'+halo+'" stroke-width="5"':'')+'>'+name+'</text>';
    };
    if (extra) {
      for (const no of carmoOutside) {
        const {ring,m}=outlines[no];
        svg+='<path d="'+path(ring.map(([u,v])=>[X(u),Y(v)]))+'" fill="'+colors[5]+'" stroke="#fff" stroke-width="2"/>';
        caption(m[0],m[1],no,[1842,1315,1958,5335].includes(no)?-44:47,[6403,4162,4345].includes(no)?16:18,'#fff');
      }
    } else for (const o of carmoLog) {
      const [u,v]=o.no===400 ? [-489.3,-343.1] : o.no===4196 ? [-428.6,-387.9] : o.at;
      if(u<box[0]||v<box[1]||u>=box[0]+box[2]||v>=box[1]+box[3]) continue;
      const angle=[183,667].includes(o.no)?-34:[400,2614,5215,6143,4196].includes(o.no)?-44:46;
      caption(u,v,o.no,angle,o.no===667?19:k<8?29:22,classify(o)===4?'#362707':'white');
      if(['partial','stale'].includes(o.status)){
        const a=X(u)+18*Math.sin(angle*Math.PI/180), b=Y(v)-18*Math.cos(angle*Math.PI/180);
        svg+='<circle cx="'+a+'" cy="'+b+'" r="5.5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
      }
    }
    return (u,v,text,angle,size=19)=>caption(u,v,text,angle,size,'#193d4a','#fff');
  };
  const west=panel(48,212,5.6,[-582,-380,131,160],'01    Проспект и угол с Simões de Castro');
  west(-558,-272,'Rua do Carmo',-34);west(-508,-337,'R. de Simões de Castro',42,17);
  west(-574,-252,'Av. Fernão de Magalhães',68,16);west(-514,-247,'R. Pedro Olaio',66,17);
  const east=panel(816,212,13.55,[-450,-426,54,66],'02    Узкий проход от Sofia');
  east(-410.5,-413,'Rua da Sofia',54,20);east(-436.9,-387.2,'Rua do Carmo',-45,17);
  east(-407.5,-368.5,'Beco do Fanado',-39,16);
  const mid=panel(48,1190,7.6,[-496,-427,96,76],'03    Дополнительные контуры за границей списка',true);
  mid(-450.5,-370.8,'Rua do Carmo',-45,14);
  svg+=label(816,1190,29,'Ход проверки',700)+
    label(816,1245,24,'Участков на улице   '+carmoLots.length+'      ·      С соседями   '+carmoLog.length,700)+
    label(816,1285,22,'Первый подход   '+(carmoLog.length-carmoRepeat.length)+'      ·      Повторно   '+carmoRepeat.length+'      ·      Закрыто   '+carmoLog.filter(o=>o.status==='blocked').length)+
    '<circle cx="827" cy="1333" r="7" fill="#ffce55" stroke="#483914" stroke-width="1"/>'+label(848,1341,21,'Часть фасада ещё нужно уточнить')+
    label(816,1412,24,'400   Ступени к площади',700)+label(816,1450,21,'Семь этажей у угла. У правого края остаются два.')+
    label(816,1512,24,'6143   Под черепичным свесом',700)+label(816,1550,21,'Вместо трёх ярусов два. Граница с 4196 пока спорная.')+
    label(816,1612,24,'183   Стена со стороны Carmo',700)+label(816,1650,21,'Четыре пары окон в каждом ряду. Внизу десять решёток.')+
    label(816,1715,21,'Слева '+carmoOutside.length+' контуров вне списка. В общий счёт не входят.',700,'#654582')+
    label(48,1804,19,'Север вверху   ·   Разные масштабы   ·   Панорамы с октября 2009 по сентябрь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(carmoMap())).png().toFile(here('carmo.png').pathname.replace(/^\/(.:\/)/,'$1'));
const olaioMap = () => {
  const box=[-602,-338,146,145],k=10.27;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(olaioLog.map(o=>[o.no,o.cleared?5:o.status==='blocked'?4:o.changes?.floors?3:o.no===370?1:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Rua Pedro Olaio от Carmo до João Cabreira',700)+
    ['Вне участка','Галерея у угла','Фасад','Этажность','Нет обзора','Разобрано'].map((t,i)=>'<rect x="'+(48+194*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+194*i,120,17,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of olaioLog) {
    const [x,z]=o.at,angle=[667,459,5355,183].includes(o.no)?-34:o.no===668?65:[4335,8241].includes(o.no)?-18:-8;
    svg+=caption(x,z,o.no,angle,[8241,5355].includes(o.no)?14:22,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-510.6,-240,'Rua Pedro Olaio',66,20,'#173846')+caption(-554,-275,'Rua do Carmo',-33,19,'#173846')+
    caption(-575,-246,'Avenida Fernão de Magalhães',68,19,'#173846')+caption(-471,-208,'Rua João Cabreira',-20,19,'#173846')+
    caption(-486,-245,'Стройплощадка',0,18,'#173846');
  svg+=label(48,1694,26,'На улице   '+olaioLots.length+'     ·     С домом 183   '+olaioLog.length+'     ·     Повторные осмотры   '+olaioRepeat.length+'     ·     Нет обзора   '+olaioLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'У 183 три яруса с Pedro Olaio и два с Carmo. У 5355 над воротами всего одно окно. Вентиляционные полосы ошибочно выглядели этажом.')+
    label(48,1777,21,'Двор за 459 и навес за оградой требуют осмотра. Участок 4335 показан по прежнему контуру. Дом разобран до июня 2026.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с октября 2009 по сентябрь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(olaioMap())).png().toFile(here('olaio.png').pathname.replace(/^\/(.:\/)/,'$1'));

const bacalhauMap = () => {
  const box=[-496,-294,88.4,87.5],k=17;
  const caption=(x,z,title,angle,size=17,color='#fff')=>{
    const a=48+(x-box[0])*k, b=154+(z-box[1])*k;
    return '<text x="'+a+'" y="'+b+'" transform="rotate('+angle+' '+a+' '+b+')" text-anchor="middle" dominant-baseline="central" fill="'+color+'" font-size="'+size+'" font-weight="bold">'+title+'</text>';
  };
  const groups=new Map(bacalhauLog.map(o=>[o.no,o.cleared?5:o.status==='blocked'?4:bacalhauRepeat.includes(o.no)?1:o.changes?.floors?3:2]));
  const classify=o=>groups.get(o.no)??0;
  let svg='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1850" font-family="Arial,sans-serif"><rect width="100%" height="100%" fill="white"/>'+
    label(48,64,39,'Коимбра   /   Beco do Bacalhau и стройка у Pedro Olaio',700)+
    ['Вне участка','Повтор','Новый фасад','Этажность','Нет обзора','Разобрано'].map((t,i)=>'<rect x="'+(48+194*i)+'" y="100" width="24" height="24" rx="4" fill="'+colors[i]+'"/>'+label(84+194*i,120,17,t)).join('')+
    '<circle cx="1250" cy="112" r="9" fill="#ffce55" stroke="#483914" stroke-width="2"/>'+label(1270,119,19,'Остались вопросы')+
    plan(48,154,k*box[2],k*box[3],box,true,classify);
  for (const o of bacalhauLog) {
    const [x,z]=o.at,angle=[5263,5889,3851,5946,5402].includes(o.no)?-53:[1074,2967,4335].includes(o.no)?-18:o.no===8241?0:38;
    svg+=caption(x,z,o.no,angle,[8241,7092,7009,6785,6196,7006,6566,5889].includes(o.no)?17:21,classify(o)===4?'#392901':'#fff');
    if(['partial','stale'].includes(o.status)){
      const u=48+(x-box[0])*k+15*Math.sin(angle*Math.PI/180), v=154+(z-box[1])*k-15*Math.cos(angle*Math.PI/180);
      svg+='<circle cx="'+u+'" cy="'+v+'" r="5" fill="#ffce55" stroke="#483914" stroke-width="1"/>';
    }
  }
  svg+=caption(-435,-279.2,'Rua Direita',35,18,'#173846')+caption(-473,-270,'Rua da Nogueira',-54,17,'#173846')+
    caption(-464,-257,'Beco do Bacalhau',39,16,'#173846')+caption(-445,-263,'Bacalhau',-52,14,'#173846')+
    caption(-452,-216,'Rua João Cabreira',-20,20,'#173846')+caption(-482,-245,'Стройплощадка',0,21,'#173846');
  svg+=label(48,1694,26,'В переулке   '+bacalhauLots.length+'     ·     С соседними участками   '+bacalhauLog.length+'     ·     Повторные осмотры   '+bacalhauRepeat.length+'     ·     Нет обзора   '+bacalhauLog.filter(o=>o.status==='blocked').length,700)+
    label(48,1736,21,'У 1074 оставлены две стены с проёмами и балконом. Участки 2967 и 4335 показаны по прежним контурам для повторной сверки.')+
    label(48,1777,21,'Оранжевый цвет показывает разницу с началом обхода. У 5402 один этаж, у 7009 три. В промежуточной сборке этажи уже совпали.')+
    label(48,1821,18,'Север вверху   ·   Номера участков проекта   ·   Панорамы с октября 2009 по июнь 2026   ·   Контуры © OpenStreetMap contributors, ODbL',400,'#4e656c')+'</svg>';
  return svg;
};
await sharp(Buffer.from(bacalhauMap())).png().toFile(here('bacalhau.png').pathname.replace(/^\/(.:\/)/,'$1'));

