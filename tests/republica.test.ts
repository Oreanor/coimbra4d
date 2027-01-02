import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { present } from '../scripts/town/present.mjs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { FLOOR_SLACK } from '../lib/town/sameFloor.ts';
import type { House, Town } from '../lib/town/city.ts';

const read = (file:string) => readFileSync(new URL('../'+file,import.meta.url));
const town:Town = JSON.parse(gunzipSync(read('public/today/town.json.gz')).toString());
const rows:(Pick<House,'seed'|'outline'|'front'|'floor'|'lidar'|'podium'|'streetWalls'> & {no:number})[] =
  JSON.parse(read('data/republica-2026.json').toString());
const lots = new Map(town.houses.map(h=>[h.seed,h]));
const house = (n:number) => lots.get(rows.find(r=>r.no===n)!.seed)!;

test('República survey matches the published plots and only their original footprints',()=>{
  assert.equal(new Set(rows.map(r=>r.seed)).size,rows.length);
  const houses=rows.map(({no,outline,floor,front,podium,lidar,streetWalls})=>{
    const h=house(no);
    // 11D: once the row has matched, present() moves the street wall a metre out to where the laser has it.
    assert.deepEqual(h.outline,no===2079 ? [[397.6,150],[405.3,158.6],...outline!.slice(2)] : outline);
    assert.ok(Math.abs(h.floor-floor!)<FLOOR_SLACK,`${no}: ${h.floor}`);
    if (front) {
      assert.equal(h.front?.from,2026);
      assert.equal(h.front?.ground,front.ground);
      assert.deepEqual(h.front?.rows,front.rows);
      assert.equal(h.lidar,undefined);
      if (front.profile) assert.equal(h.front?.profile?.ridge,front.profile.ridge);
    } else {
      assert.deepEqual(h.lidar,lidar);
      assert.equal(h.podium,podium);
      assert.deepEqual(h.streetWalls,streetWalls);
    }
    return h;
  });
  const rebake=(houses:House[],year=2026)=>present({year,houses:structuredClone(houses),streets:[]}).houses;
  assert.deepEqual(rebake(houses),houses);
  const original=structuredClone(house(4190));
  delete original.front;
  assert.deepEqual(rebake([original],1934),[original]);
  assert.deepEqual(rebake([original]),[house(4190)]);
  // The ground under a house moves by a centimetre or two from one bake to the next: its record still holds.
  assert.ok(rebake([{...original,floor:original.floor+.02}])[0].front);
  assert.equal(rebake([{...original,floor:original.floor+FLOOR_SLACK+.1}])[0].front,undefined);
  original.outline!.reverse();
  assert.deepEqual(rebake([original]),[original]);
});

test('the 28 outlying roofs are covered at every distance, with street storeys kept distinct from attics',()=>{
  const base='sites/coimbra-timeline/dossiers/today/republica/';
  const lines=(name:string)=>read(base+name+'.tsv').toString().trimEnd().split(/\r?\n/).slice(1).map(s=>s.split('\t'));
  const selected=lines('before').filter(r=>r.at(-1)==='review');
  assert.equal(selected.length,28);
  const current=new Map(lines('survey').map(r=>[+r[0],r]));
  for(const [id,seed] of selected) {
    const h=house(+id), now=current.get(+id)!;
    assert.equal(h.seed,+seed);
    assert.equal(now.at(-1),'other',id);
    assert.ok(+now[12]<1,id);
  }
  assert.equal(house(2167).floors,1);
  assert.equal(house(651).floors,2);
  assert.equal(house(234).podium,75.5);
  for(const {no} of rows) for(const detail of [0,1,2] as const) {
    const kit=new MeshKit();
    buildHouse(kit,house(no),2026,detail);
    const parts=kit.finish();
    assert.ok(parts.size>0,String(no));
    let high=-Infinity;
    for(const [material,g] of parts) {
      assert.ok(PALETTE[material],no+' '+material);
      const p=g.getAttribute('position');
      for(let j=0;j<p.count;j++) {
        assert.ok(Number.isFinite(p.getX(j)+p.getY(j)+p.getZ(j)),String(no));
        high=Math.max(high,p.getY(j));
      }
      g.dispose();
    }
    // Against the record itself: the slice may be older. The dome of 1977 ends at 96.25, off the laser of 2024 (ticket 560).
    const bay=rows.find(r=>r.no===no)!.front?.roundBay;
    if(bay) assert.ok(high>=bay.peak-(detail===2 ? .35 : .01),`${no}: ${high}`); // (from afar the knob on the dome is left out)
    const wing=house(no).front?.atticWing;
    if(wing) assert.ok(high>=wing.eaves,String(no));
  }
});

test('the slope keeps the recorded openings and the side glazing stays empty',()=>{
  const face=(no:number,k=0)=>openings(new MeshKit(),house(no),2026)[k].floors;
  assert.deepEqual(face(651).map(r=>r.length),[8,8]);
  assert.deepEqual(face(651)[0].map(o=>o.pane==='door'),[false,false,false,true,true,false,false,false]);
  assert.deepEqual(face(1112,5)[0].map(o=>o.pane),['door','casement','casement','casement','door','casement']); // (ticket 1310: windows of three lights, not shop glass, as the survey of these walls has them)
  assert.ok(face(1112,5)[0].every(o=>!o.shopfront?.display && !o.awning));
  assert.deepEqual(face(2209,4).map(r=>r.length),[0,4,4]); // (ticket 590: four axes over a basement, off the panorama of June 2026)
  assert.deepEqual(face(1977,4).map(r=>r.length),[4,4]); // (ticket 560: four axes, off the panorama of June 2026)
  assert.deepEqual(face(3905)[1].map(o=>!!o.glazed),[true,false,true]); // (ticket 560: the two balconies are drawn outside the openings)
  assert.equal(face(3166)[0].length,4);
  assert.equal(face(4128)[0].length,3);
});

test('the restored corner has two street levels on Venâncio Rodrigues and three on Oliveira Matos',()=>{
  const h=house(2230);
  const sides=openings(new MeshKit(),h,2026);
  const main=sides[0].floors, lower=sides[5].floors;
  assert.deepEqual(main.map(row=>row.length),[3,3]);
  assert.equal(main[1][1].balcony,'iron');
  assert.equal(h.front?.balustrade,true);
  assert.ok(sides[5].levels[0]<-1.6);
  assert.deepEqual(lower.map(row=>row.length),[3,5,3]);
  assert.equal(lower[0][2].pane,'door');
  assert.ok(lower[0][2].half>1.3);
  const triplet=lower[1].slice(2);
  assert.deepEqual(triplet.map(o=>!!o.rise),[false,true,false]);
  assert.equal(triplet[0].y1,triplet[1].y1);
  assert.equal(triplet[2].y1,triplet[1].y1);
  assert.equal(h.front?.roofLights?.[5].length,2);
  assert.deepEqual(openings(new MeshKit(),house(3298),2026)[0].floors.map(row=>row.length),[3,3]);
});

test('revisited houses preserve the two surveyed wings, the mansard and the raised courtyards',()=>{
  const face=(no:number)=>openings(new MeshKit(),house(no),2026)[0].floors;
  for(const [no,high,low] of [[850,98.43,91],[1898,97.11,88.7]]) {
    const h=house(no);
    assert.deepEqual(h.front?.profile?.parts?.map(p=>p.ridge),[high,low]);
    assert.ok(h.front?.profile?.parts?.[0].planes?.length);
  }
  assert.equal(house(1898).front?.shapedEnd?.row.replaceAll('-',''),'ww');
  assert.deepEqual(face(1898)[0].map(o=>o.pane),['casement','door','casement']);
  assert.deepEqual(face(850).map(r=>r.length),[5,5]);
  assert.ok(house(850).floor+face(850)[0][2].y0>house(850).front!.gardenWall!.landing!);
  assert.equal(house(1667).front?.gardenWall?.mesh,true);
  assert.deepEqual(face(1667).flat(),[]);
  assert.deepEqual(face(2773).map(r=>r.length),[4,5]);
  assert.equal(house(2927).front?.mansard?.faces[0],'DDD');
  assert.equal(house(2927).front?.profile?.measured?.roof.slopes.length,4);
  assert.equal(face(2927)[0].length,3);
  assert.equal(house(1532).front?.tiers?.filter(t=>t.rails).length,2);
  assert.deepEqual(face(1532)[0].map(o=>o.pane==='door' && !o.awning),[true,true]); // (ticket 590: two boarded doors to the pavement)
});

test('a build that no longer knows the recorded houses again stops instead of losing their fronts', () => {
  const records=JSON.parse(read('data/republica-2026.json').toString()) as {seed:number;outline:[number,number][];floor:number}[];
  const bare=(by:number)=>({year:2026,streets:[],houses:records.map(({seed,outline,floor})=>({seed,outline,floor:floor+by,foot:floor+by,floors:2,at:outline[0],turn:0,w:8,d:8,kind:'house'}))});
  assert.throws(()=>present(bare(1) as never),/не применились/);
  assert.doesNotThrow(()=>present(bare(.02) as never));
});
