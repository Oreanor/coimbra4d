import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { norteCourt } from '../lib/town/norte.ts';
import { todayOutlines } from '../scripts/town/seen.mjs';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync('public/today/town.json.gz')).toString()).houses;
const bySeed = (seed:number) => houses.find(h=>h.seed===seed)!;
const walls = (seed:number) => openings(new MeshKit(),bySeed(seed),2026);
const rows = (seed:number,k:number) => walls(seed).find(w=>w.k===k)!.floors;

test('Borges corner steps down towards Norte and retains the shared balcony',()=>{
  const sides=walls(1507063982);
  assert.deepEqual(sides.filter(s=>s.k===0).map(s=>s.floors.map(a=>a.length)),[[2,2],[1,1,1]]);
  const rail=sides[1].floors[1];
  assert.equal(rail.length,2);
  assert.equal(rail.filter(o=>o.balcony).length,1);
  assert.ok(rail[0].rail![1]>rail[1].u+rail[1].half);
  assert.deepEqual(rows(1158706071,0).map(a=>a.length),[3,3,3,3]);
  assert.deepEqual(rows(1840765736,0).map(a=>a.length),[4,4,4]);
  assert.deepEqual(rows(2089091983,0).map(a=>a.length),[3,2,2]);
});

test('Norte corner preserves both uphill thresholds, three grilles and three street balconies',()=>{
  const [base,...upper]=rows(2019154875,1);
  assert.deepEqual(base.map(o=>o.pane),['door','casement','casement','casement','door']);
  assert.ok(base[4].y0>base[0].y0+2);
  assert.ok(base[0].y1-base[0].y0>1.9 && base[4].y1-base[4].y0>1.9);
  const lights=base.filter(o=>o.grille);
  assert.equal(lights.length,3);
  assert.ok(lights[2].y0>lights[1].y0 && lights[1].y0>lights[0].y0);
  assert.deepEqual(upper.map(a=>a.length),[5,6,6]);
  assert.equal(rows(2019154875,0)[2].filter(o=>o.balcony).length,3);
});

test('Party walls keep openings above the roof and either side of the recess',()=>{
  assert.equal(rows(2019154875,2).flat().length,0);
  assert.deepEqual(rows(302491255,2).map(a=>a.length),[0,0,0,4]);
  // Borges Carneiro 5249 and 7651. The revised neighbour rises above
  // the eaves on the return that previously had two upper windows.
  // A slice baked since ticket 449 has them as 34-36 and 40-44, tested below.
  const rear = bySeed(1548500741), neighbour = norteCourt(bySeed(1235434610));
  if (!rear.front) assert.ok(neighbour.lidar!.eaves > rear.lidar!.eaves);
  assert.equal(rows(rear.seed,2).flat().length,0);
  // The surveyed 2026 scene retains three levels uphill and five on the return.
  if(bySeed(546771624).front?.profile?.eaves===97.18) {
    assert.deepEqual(rows(546771624,2).map(a=>a.length),[0,2,4]);
    for (const k of [0,1]) assert.equal(rows(546771624,k)[2].filter(o=>o.balcony==='iron').length,2);
    assert.deepEqual(rows(546771624,1)[0].map(o=>o.pane),['door','door','door','door']);
    assert.deepEqual(rows(1400877610,0).flat().map(o=>o.pane),['door','casement']);
  } else assert.deepEqual(rows(546771624,2).map(a=>a.length),[0,2,3,2]);
  if(bySeed(2013709813).front?.profile?.parts?.length===2) {
    assert.equal(rows(2013709813,0).flat().filter(o=>o.pane==='door').length,1);
    for (const k of [2,3]) assert.equal(rows(2013709813,k).flat().length,0);
  } else assert.equal(rows(2013709813,0).flat().length,1);
  const original=bySeed(1932698669);
  const sides=walls(original.seed);
  assert.equal(sides.length,10);
  assert.equal(original.outline!.length,6);
  assert.ok(sides[5].l>6 && sides[9].l>5);
  assert.ok(sides.slice(6,9).every(s=>!s.floors.flat().length));
  assert.equal(openings(new MeshKit(),original,1934).length,6);
});

test('Norte measured decks and dormer caps are present at all detail levels',()=>{
  for (const [seed,heights] of [
    [1848802801,[93.33,93.78,94.23,94.67,95.12,95.57,96.02]],
    [2019154875,[92.68,92.57]],
  ] as const) {
    for(const detail of [0,1,2] as const) {
      const kit=new MeshKit();
      buildHouse(kit,bySeed(seed),2026,detail);
      const levels=new Set<number>();
      for (const geo of kit.finish().values()) {
        const values=geo.getAttribute('position').array;
        assert.ok(values.every(Number.isFinite));
        for (let i=1;i<values.length;i+=3) levels.add(+values[i].toFixed(2));
        geo.dispose();
      }
      for (const height of heights) assert.ok(levels.has(height),String(height));
    }
  }
});

/** Ticket 449: the storeys of the cards of 2008 under the eaves of the point cloud, whatever slice is in public. */
test('Borges Carneiro 28-44 and Cabido 37-39 have the storeys of their photographs under the measured eaves',()=>{
  const lots=todayOutlines();
  for (const [no,seed,floor,upper,storeys] of [[5520,378681492,77.77,[3,3,3],[1.83,1.83,1.83,1.83]],[5249,1548500741,78.1,[2,3,2],[1.97,1.73,1.73,1.72]],[7651,1235434610,78.14,[1,1,1],[2.81,2.1,2.1,2.1]],[6915,799354407,81.66,[1,1],[2.7,1.645,1.645]]] as const) {
    const o=lots[no] as (typeof lots)[number] & {edge:number}, first=o.edge, outline=[...o.ring.slice(first),...o.ring.slice(0,first)];
    assert.ok(o.front, `${no}: the survey is no longer on its outline`);
    const old=bySeed(seed), land=old.land?.map(v=>Array.isArray(v) ? v.map(y=>y+old.floor-floor) : v+old.floor-floor);
    const h:House={...old,land:land?.length===outline.length ? land : undefined,outline,floor,floors:o.floors,front:o.front,lidar:undefined,open:no===7651 ? [5,6] : undefined};
    const sides=openings(new MeshKit(),h,2026), street=sides[0];
    assert.deepEqual(street.floors.slice(1).map(r=>r.length),[...upper],String(no));
    // no storey reaches over the eaves, no window over its storey, none lower than a pane
    const heights=street.levels.map((y,i)=>(street.levels[i+1] ?? o.front!.profile!.eaves-floor)-y);
    // the ground storey is the tallest: on the photographs every door stands whole on the sloping pavement
    assert.equal(heights.length,storeys.length,String(no));
    heights.forEach((v,i)=>assert.ok(Math.abs(v-storeys[i])<.02,`${no}: ${heights}`));
    for (const s of sides) for (const d of s.floors[0] ?? []) if (d.pane==='door') assert.ok(d.y1-d.y0>=1.84,`${no} door ${d.y0}-${d.y1}`);
    street.floors.forEach((r,i)=>r.forEach(w=>assert.ok(w.y1<heights[i] && w.y1-w.y0>.85,`${no} ${i}: ${w.y0}-${w.y1} of ${heights[i]}`)));
    if (no===7651) for (const k of [3,5]) assert.deepEqual(sides[k].floors.map(r=>r.length),[2,1,1,1],`return ${k}`);
  }
});

// Ticket 401. CMC 2008, Bairro Sousa Pinto p. 8: the cornice runs right over the balcony storey.
test('Bairro Sousa Pinto 19 has two storeys under its measured cornice', () => {
  const o=todayOutlines()[2631] as unknown as {ring:[number,number][];edge:number;floors:number;front?:House['front']};
  assert.ok(o.front);
  const h:House={...bySeed(1325394582),outline:[...o.ring.slice(o.edge),...o.ring.slice(0,o.edge)],floors:o.floors,front:o.front,lidar:undefined};
  const street=openings(new MeshKit(),h,2026)[0];
  assert.deepEqual(street.floors.map(r=>r.length),[3,3]);
  assert.ok(street.floors[1][1].balcony);
});

// Ticket 401. CMC 2008, Borges Carneiro 17-21: three doors, two rows with panels, a later storey with one long balcony.
test('Borges Carneiro 17-21 has the storeys of its card under the measured eaves', () => {
  const o=todayOutlines()[3336] as unknown as {ring:[number,number][];floors:number;front?:House['front']};
  assert.ok(o.front);
  const h:House={...bySeed(2052359638),outline:o.ring,floors:o.floors,front:o.front,lidar:undefined};
  const street=openings(new MeshKit(),h,2026)[0].floors;
  assert.deepEqual(street.map(r=>r.length),[3,3,3,3]);
  assert.deepEqual(street.map(r=>r.filter(w=>w.apron).length),[0,3,3,0]);
});
