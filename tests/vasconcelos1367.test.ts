import assert from 'node:assert/strict';
import test from 'node:test';
import type { House } from '../lib/town/city.ts';
import { marcoPreto1367House } from '../lib/town/marcoPreto1367.ts';
import { openings, surveyedPlot } from '../lib/town/houses.ts';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';

const rua:House={at:[278.55,-337.5],turn:213,w:9.18,d:9.19,floor:85.45,foot:84.8,floors:3,seed:805846180,
  kind:'house',outline:[[274.7,-340],[282.4,-335],[287.5,-340.4],[285.6,-343.6],[281.1,-346.8]],
  built:1982,joined:[true,true],open:[2,[3,0,4.5]],land:[-.3,.5,2.9,[3.5,3.8,3.8],3.6],room:2.6};

test('4712 has four street bays downstairs and a full-height lane entrance between storeys',()=>{
  const walls=openings(new MeshKit(),rua,2026);
  assert.deepEqual(walls[0].floors.map(row=>row.length),[4,3,3]);
  const lane=walls[2],door=lane.floors[0][0];
  assert.equal(door.pane,'door');
  assert.ok(door.y1-door.y0>=2 && lane.levels[0]>4 && lane.levels[0]<5);
  assert.equal(lane.floors[1][0].pane,'casement');
  assert.equal(surveyedPlot(rua,2026).lidar?.compound?.caps?.length,1);
  assert.equal(surveyedPlot(rua,1960).lidar,undefined);
  const turned={...rua,outline:[...rua.outline!.slice(1),rua.outline![0]]};
  assert.equal(marcoPreto1367House(turned),turned);
});

test('7647 keeps the entrance above the upper lane and the short upper light',()=>{
  const wedge:House={at:[277.2,-362.55],turn:61.8,w:4.65,d:7.92,floor:92.9,foot:88.34,floors:2,
    seed:1118676493,kind:'house',outline:[[278.3,-360.5],[276.1,-364.6],[272,-355.5],[273.3,-354.6]],
    built:1962,joined:[true,false],land:[[-1,-.5],-.5,-4.6,-4.4],room:1};
  const front=openings(new MeshKit(),wedge,2026)[0],door=front.floors[0][0];
  assert.equal(door.pane,'door');
  assert.ok(door.y1-door.y0>=1.9 && surveyedPlot(wedge,2026).floor+door.y0>93.1);
  assert.equal(front.floors[1][0].pane,'casement');
});

test('4068 keeps the two crossing ridges without overriding a new measurement',()=>{
  const outline:NonNullable<House['outline']>=[[271.5,-374.6],[266.5,-385.6],[259.6,-375.1],[268.3,-368.7]];
  const h:House={at:[269,-380.1],turn:65.6,w:12.08,d:10.63,floor:95.21,foot:89.97,floors:3,seed:2018134850,
    kind:'house',outline,built:1963,front:{from:2026,roof:'eaves',profile:{eaves:104.2,ridge:105.6,fullDepth:true,
      measured:{outline,roof:{slopes:[[-.22,.095,104.22],[.063,-.139,105.84]],groups:[[0,1]]}}}}};
  const roof=surveyedPlot(h,2026).front?.profile?.measured?.roof;
  assert.deepEqual(roof?.groups,[[0,1],[2,3]]);
  assert.equal(roof?.caps?.length,2);
  h.front!.profile!.measured!.roof.slopes[0]=[-.5,.095,104.22];
  assert.equal(marcoPreto1367House(h),h);
});

test('the three lower plots leave headroom on the rising lane and keep the glazed door on the cross street',()=>{
  const corner:House={at:[288.6,-337],turn:72.1,w:7.15,d:6.51,floor:88.49,foot:85.7,floors:2,
    seed:298582792,kind:'house',outline:[[289.7,-333.6],[287.5,-340.4],[282.4,-335],[288.4,-331.8]],
    built:1973,open:[2,3]};
  const lower:House={at:[282.2,-351.4],turn:63.43,w:7.16,d:5.68,floor:91.22,foot:88.17,floors:2,
    seed:161868861,kind:'house',outline:[[283.8,-348.2],[280.6,-354.6],[276.1,-350.9],[280.2,-345.9]],
    built:1972};
  const upper:House={at:[279.45,-357.55],turn:68.7,w:6.33,d:6.8,floor:91.74,foot:88.17,floors:2,
    seed:1780418030,kind:'house',outline:[[280.6,-354.6],[278.3,-360.5],[273.3,-354.6],[276.1,-350.9]],
    built:1972};
  for(const h of [corner,lower,upper]){
    const lane=openings(new MeshKit(),h,2026)[0];
    const door=lane.floors[1].find(o=>o.pane==='door');
    assert.ok(door && door.y1-door.y0>=1.85,String(h.seed));
    assert.ok(door.raisedEntry);
  }
  const walls=openings(new MeshKit(),corner,2026);
  const street=walls[2].floors;
  assert.deepEqual(street.map(row=>row.length),[2,2,2]);
  assert.ok(street[0].some(o=>o.pane==='door' && o.glazed && o.colour==='doorGreen'));
  assert.deepEqual(walls[3].floors.map(row=>row.length),[0,1,1]);
  assert.deepEqual(walls[3].floors[1][0].grid,[2,3]);
});
