import assert from 'node:assert/strict';
import test from 'node:test';
import { MeshKit } from '../lib/town/build.ts';
import type { House } from '../lib/town/city.ts';
import { earlyForm } from '../lib/town/earlyForms.ts';
import { buildHouse, doorways, openings } from '../lib/town/houses.ts';

const shop: House = {at:[0,0],turn:180,w:7,d:12,seed:619170342,floor:10,foot:9,floors:2,kind:'taberna'};
const house: House = {...shop,w:12,d:14,kind:'court',floors:1};
const roll = () => .35;

test('only ordinary, unmeasured early plots can change silhouette', () => {
  for (const patch of [
    {front:{ground:'d'}}, {lidar:{eaves:16,ridge:17}}, {podium:11},
    {courts:{rings:[],roof:'tile',ground:'paved',high:17}},
    {kind:'tower'}, {outline:[[0,0],[4,0],[0,-3]]},
  ] satisfies Partial<House>[]) assert.equal(earlyForm({...shop,...patch},100,roll),undefined);
  assert.equal(earlyForm(house,1185,roll),undefined);
  assert.equal(earlyForm(shop,1000,roll),undefined);
  assert.equal(earlyForm({...shop,open:[1]},100,roll)?.rear,undefined);
});

test('construction means, function and the slope select different sections', () => {
  const uphill = earlyForm({...shop,land:[[0,0],0,[2,3],2]},100,roll)!;
  assert.equal(uphill.grade,2.5);
  assert.equal(uphill.use,'workshop');
  assert.equal(uphill.rear?.storeys,2);
  assert.ok(uphill.rear!.drop<0);
  const level = earlyForm(shop,100,roll)!;
  assert.equal(level.rear?.storeys,1);
  assert.equal(earlyForm({...shop,w:4,d:5,floors:1},100,roll)?.roof,'shed');
  assert.equal(earlyForm({...shop,w:4,d:5,floors:1},100,roll)?.means,'modest');
  assert.equal(earlyForm({...shop,kind:'popina'},100,roll)?.rear?.roof,'shed');
  assert.equal(earlyForm({...house,kind:'domus'},100,roll)?.means,'substantial');
  const wider = {...shop,w:8};
  assert.equal(earlyForm(wider,100,roll)?.means,'substantial');
  assert.equal(earlyForm({...wider,land:[0,0,2,2]},100,roll)?.means,'ordinary');
});

test('the same plot can retain a cross wall while changing use and roof', () => {
  const converted = earlyForm(shop,650,roll)!;
  assert.equal(converted.use,'converted');
  assert.equal(converted.rear?.roof,'shed');
  const room = earlyForm({...shop,kind:'room',plot650:['row','street']},1000,roll)!;
  assert.equal(room.rear?.at,converted.rear?.at);
  assert.notEqual(room.rear?.roof,converted.rear?.roof);
  const old = earlyForm({...house,plot650:['row','street']},1000,roll)!;
  assert.equal(old.range?.inward,false);
  assert.equal(old.porch,false);
  const fresh = earlyForm(house,1000,roll)!;
  assert.equal(fresh.range?.inward,true);
  assert.equal(fresh.porch,true);
  for (const sign of [-1,1]) {
    const hill = earlyForm({...house,land:[0,0,sign*2,sign*2]},1000,roll)!;
    assert.equal(hill.range?.end,sign>0 ? 2 : 0);
  }
});

test('shop lights follow the wide bays and the cross wall gets no external doors', () => {
  // (a shop opens on a main street only: here the decumanus, too far from the forum for a portico)
  const h: House = {...shop,at:[-165,19],land:[0,0,2,2]};
  const walls = openings(new MeshKit(),h,100);
  assert.equal(walls.length,8);
  const [ground,loft] = walls[0].floors;
  const stalls = ground.filter(o=>o.pane==='taberna');
  assert.ok(stalls.length>0);
  for (const o of stalls) assert.ok(loft.some(w=>w.u===o.u && w.y1===1.28));
  for (const edge of [2,4]) assert.ok(walls[edge].floors.every(row=>!row.length));
  const doors = doorways(new MeshKit(),h,100);
  assert.ok(doors.some(d=>d.front));
  assert.ok(doors.every(d=>d.front ? Math.abs(Math.abs(d.z-h.at[1])-.5)<.001 : Math.abs(d.z-h.at[1])>=h.d));
});

test('the same main roofs and open patios survive all viewing distances', () => {
  for (const [h,year] of [
    [{...shop,land:[0,0,2,2]},100], [{...shop,seed:1058801287},650],
    [{...house,kind:'domus',land:[0,0,2,2]},100],
    [{...house,land:[0,0,-2,-2]},1000], [{...house,plot650:['row','street']},1000],
  ] as [House,number][]) {
    const heights = ([0,1,2] as const).map(detail=>{
      const kit = new MeshKit();
      buildHouse(kit,h,year,detail);
      let high = -Infinity;
      for (const [mat,g] of kit.finish()) {
        if (!mat.startsWith('tile')) continue;
        const p = g.getAttribute('position');
        for (let i=0;i<p.count;i++) high = Math.max(high,p.getY(i));
        if (h.kind!=='taberna') for (let i=0;i<p.count;i+=3) {
          // A vertical ray through the centre must miss every roof triangle.
          const side = [0,1,2].map(k=>{
            const a = i+k, b = i+(k+1)%3;
            return p.getX(a)*(p.getZ(b)+h.d/2)-p.getX(b)*(p.getZ(a)+h.d/2);
          });
          assert.ok(!side.every(v=>v>0) && !side.every(v=>v<0));
        }
      }
      return high;
    });
    assert.ok(heights.every(v=>Number.isFinite(v) && Math.abs(v-heights[0])<.01),String(heights));
  }
});
