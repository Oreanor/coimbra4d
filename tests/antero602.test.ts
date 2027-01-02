import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, openingWatch, type Look } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { antero602, antero602House, antero602Seeds } from '../lib/town/antero602.ts';
import type { House } from '../lib/town/city.ts';

const houses: House[] = JSON.parse(gunzipSync(readFileSync(process.env.TOWN ?? 'public/today/town.json.gz')).toString()).houses;
function house(seed:number) {
  const h=houses.find(x=>x.seed===seed);
  assert.ok(h, String(seed));
  return h;
}

const rows: [number,number,number[]][] = [
  [1078364945,0,[7,7,7]], [1078364945,2,[0,2,2]], [1078364945,14,[0,2,2]],
  [89911325,0,[3,9,9,9]], [89911325,1,[0,2,2,2]],
  ...[5,7,9,11].map((k):[number,number,number[]]=>[89911325,k,[1,3,3,3]]),
  [1625011338,0,[2]], [1271214727,3,[5,5,2]],
  [84066449,0,[8,8,8,8]], [84066449,1,[1,1,1,1]],
  [1518337801,0,[0,3,3,3]], [1518337801,1,[0,4,4,4]],
  [1873911173,0,[5]],
  [1742101372,0,[3,3]], [1742101372,1,[3,3]], [165833797,0,[2]], [165833797,2,[2]],
  [1107536640,0,[1,1,0]], [1107536640,2,[1,1,1]], [1107536640,4,[1,1,0]],
  [27985046,0,[0,5,5]], [27985046,4,[1,1,2]], [239285404,0,[2]],
  [2123781205,0,[3,3]], [2123781205,1,[3,3]], [2123781205,3,[0,2]],
  [254272020,0,[1,2,2]], [254272020,1,[0,0,1]],
  [1398014630,2,[3,3]], [1313257436,1,[1,0]],
  [1418167838,0,[2]],
  [1636870988,0,[4,4,4]], [919373613,0,[3,3]], [1893090243,0,[3,3]],
  [800602261,0,[0,0]], [800602261,1,[3,3]], [800602261,2,[2,3]],
  [53442228,1,[0,3,3]], [53442228,2,[0,0,1]], [53442228,3,[0,1,1]], [53442228,4,[0,0,1]],
  [527577681,0,[3,3]], [527577681,2,[1,2]], [832458621,0,[2]],
  [1700486969,0,[4,7,7,3,3,1]], [1700486969,15,[0,3,3,3,0,0]],
  [1406577095,0,[5,5]], [1406577095,9,[3,3]],
  [1832898663,0,[5,5]], [1832898663,3,[3,3]], [1832898663,2,[3,3]],
  [45107673,0,[3,3]], [45107673,2,[1,0]], [222789706,0,[1]],
  [1272833451,0,[3,3]], [1272833451,2,[3,3]],
  [190296615,0,[3,3]], [190296615,2,[2,2]], [190296615,4,[1,0]],
  [152215986,0,[3,3]], [152215986,2,[3,3]],
  [1633899470,0,[5]], [1633899470,2,[4]],
];

test('Antero 602 · openings on the main and returning walls',()=>{
  for(const [seed,k,want] of rows) {
    const actual=openings(new MeshKit(),house(seed),2026)[k].floors.map(row=>row.length);
    assert.deepEqual(actual,want,`${seed} wall ${k}`);
  }
});

test('Antero 602 · the upper right window of 4012 leaves both entrances clear',()=>{
  const h=house(1633899470), kit=new MeshKit(), doors:number[]=[];
  openingWatch.set(kit,(_,y,row)=>{
    for(const o of row) if(o.pane==='door' && o.surveyedEntry) doors.push(Math.round((y+o.y0)*100));
  });
  buildHouse(kit,h,2026,0);
  assert.deepEqual(doors.sort((a,b)=>a-b),[7746,7843]);
});

test('Antero 602 · all levels of detail have finite geometry and known materials',()=>{
  for(const seed of antero602Seeds) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,house(seed),2026,detail);
    const all=[...kit.finish()];
    assert.ok(all.length,String(seed));
    for(const [name,g] of all) {
      assert.ok(name in PALETTE,`${seed} material ${name}`);
      assert.ok(g.getAttribute('position').array.every(Number.isFinite),`${seed} ${name}`);
    }
  }
});

test('Antero 602 · reviewed roofs apply and a later survey takes priority',()=>{
  for(const seed of antero602Seeds) {
    const h=house(seed), fixed=antero602House(h);
    assert.notEqual(fixed,h,String(seed));
    const later={...h,lidar:{...h.lidar!,eaves:182}} as House;
    assert.equal(antero602House(later),later);
    const levels:number[]=[], kit=new MeshKit();
    openingWatch.set(kit,(_,y)=>levels.push(y-fixed.floor));
    buildHouse(kit,h,2026,0);
    if(!levels.length) continue;
    const front=antero602(fixed,{floors:[],roof:{},holes:()=>[]} as unknown as Look);
    front.floors.reduce((y,dy)=>{
      assert.ok(levels.some(v=>Math.abs(v-y)<.15),`${seed} floor ${y}`);
      return y+dy;
    },0);
  }
});

test('Antero 602 · another compound survey does not inherit the 16-sided facade of 422',()=>{
  const h=house(1078364945), fixed=antero602House(h);
  const later={...h,lidar:{...h.lidar!,compound:{slopes:[[0,0,105]],groups:[[0]]}}} as House;
  const look={floors:[],roof:{},holes:()=>[]} as unknown as Look;
  assert.equal(antero602House(later),later);
  assert.equal(antero602(later,look),look);
  assert.notEqual(antero602(fixed,look),look);
  assert.equal(openings(new MeshKit(),h,2026)[13].floors[2].length,0);
  assert.equal(antero602House(house(1271214727)).floor,96.43);
});
