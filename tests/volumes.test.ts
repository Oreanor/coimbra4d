import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings, surveyedPlot } from '../lib/town/houses.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import type { House, Town, P } from '../lib/town/city.ts';
import { Solids } from '../lib/town/solids.ts';
import { area, inside, middle } from '../scripts/town/outlines.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { matches, withVolumes } from '../scripts/town/volumes.mjs';
import { present } from '../scripts/town/present.mjs';
import { ruaVelha } from '../scripts/town/trace/rua-velha.mjs';
import { eaveFaces } from './roofMesh.ts';

const pub = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const town: Town = JSON.parse(gunzipSync(readFileSync(pub+'/today/town.json.gz')).toString());
const split = town.houses.filter(h => h.lidar?.parts);
// A roof measured again by hand replaces the one of the snapshot, so the test takes the roof the model builds.
const built = town.houses.filter(h => h.lidar?.parts).map(h => surveyedPlot(h, 2026)).filter(h => h.lidar?.parts);

test('Visconde da Luz 4221 retains the four surveyed levels above the street and steps up to the courtyard', () => {
  const h = town.houses.find(o=>o.seed===1664146889)!;
  const [street,back] = h.front!.profile!.parts!;
  const south = town.houses.find(o=>o.seed===1593775664)!.front!.profile!.parts!.at(-1)!;
  const west = town.houses.find(o=>o.seed===603028815)!.lidar!.parts!.at(-1)!;
  const height = (w:typeof back,p:P)=>roofHeight(w.planes!,w.ring[0],p);
  assert.deepEqual(street.ring.slice(0,2),h.outline!.slice(0,2));
  assert.deepEqual(street.ring.slice(-2),back.ring.slice(0,2).reverse());
  for (const p of street.ring.slice(-2)) assert.ok(height(back,p)-height(street,p)>1.5);
  for (const p of south.ring.slice(1,3)) assert.ok(Math.abs(height(back,p)-height(south,p))<.001);
  assert.deepEqual(back.ring.slice(-2),west.ring.slice(1,3).reverse());
  assert.ok(Math.abs(height(south,[-302.858,-100.118])-40.19)<.01);
  assert.equal(street.panels?.length,2);
  const walls = openings(new MeshKit(),h,2026);
  const front = walls[0];
  assert.deepEqual(front.floors.map(f=>f.length),[2,3,3,3]);
  for (const wall of walls.slice(-3,-1)) {
    const windows = wall.floors.at(-1)!;
    assert.equal(windows.length,1);
    assert.ok(h.floor+wall.levels.at(-1)!+windows[0].y0>38.17);
  }
  const kit = new MeshKit();
  buildHouse(kit,h,2026,0);
  const levels = new Set<number>();
  for (const geometry of kit.finish().values()) {
    const position = geometry.getAttribute('position');
    for (let i=0;i<position.count;i++) levels.add(Math.round(position.getY(i)*100));
  }
  for (const y of [38.07,42.54,42.02]) assert.ok(levels.has(Math.round(y*100)));
});

test('The north edge of 4221 meets both pitches of Visconde da Luz 6053 without hiding the step', () => {
  const h = town.houses.find(o=>o.seed===1664146889)!;
  const neighbour = town.houses.find(o=>o.seed===1743892725)!;
  const [street,rear] = h.front!.profile!.parts!;
  const [north] = neighbour.front!.profile!.parts!;
  const west = north.edges.indexOf(2);
  assert.ok(west>0);
  assert.deepEqual([...street.ring.slice(1,-1), rear.ring[2]],
    [north.ring[0], ...north.ring.slice(west+1).reverse()]);
  // The western wall continues past the end of the joint. A cut at the
  // contact would make the second bay disappear on each upper storey.
  const [x,z] = rear.ring[3], [u,v] = north.ring[west], [r,s] = north.ring[west+1];
  assert.ok(z>v && z<s && Math.abs(x-u-(z-v)*(r-u)/(s-v))<1e-6);
  for (const p of [[-300.335,-107.91],[-299.69,-107.51],[-298.70,-107.74]] as P[]) {
    assert.ok(inside(north.ring,...p) && !inside(rear.ring,...p));
    assert.ok(roofHeight(rear.planes!,rear.ring[0],p)-roofHeight(north.planes!,north.ring[0],p)>3);
  }
  for (const block of rear.masonry!.slice(1)) {
    assert.ok(block.ring.every(p=>inside(rear.ring,...p)));
    assert.ok(block.ring.every(p=>roofHeight(rear.planes!,rear.ring[0],p)>block.bottom));
  }
  const walls = openings(new MeshKit(),neighbour,2026);
  const front = walls[0], back = walls[west];
  assert.deepEqual(front.floors.map(f=>f.length),[2,3,3,3]);
  assert.deepEqual(back.floors.map(f=>f.length),[1,2,2,2]);
  assert.ok(back.floors.flat().every(o=>o.u+o.half+back.l/2<Math.hypot(x-u,z-v)));
  const top = front.levels.at(-1)!;
  assert.ok(front.floors.at(-1)!.every(o=>neighbour.floor+top+o.y1<north.eaves));
});

test('Visconde da Luz 6964 steps up along the measured boundary of 6053', () => {
  const lower = town.houses.find(o=>o.seed===1743892725)!;
  const upper = town.houses.find(o=>o.seed===438317278)!;
  const [a] = lower.front!.profile!.parts!, [apron,b] = upper.front!.profile!.parts!;
  assert.deepEqual(a.ring.slice(1,4),[apron.ring[0],b.ring[4],b.ring[3]]);
  assert.deepEqual(apron.ring.slice(-2),b.ring.slice(0,2).reverse());
  for (const p of [apron.ring[3],b.overhang![0]]) {
    const [[x,z],[u,v]]=a.ring.slice(1,3);
    assert.ok(Math.abs((p[0]-x)*(v-z)-(p[1]-z)*(u-x))<1e-6);
  }
  for (const [home,part] of [[lower,a],[upper,apron]] as const) {
    // At 6964 only the far end of this wall moved, on the 5683 side.
    assert.deepEqual(part.ring[0],home.outline![0]);
    if (home===lower) assert.deepEqual(part.ring[1],home.outline![1]);
    assert.deepEqual(openings(new MeshKit(),home,2026)[0].floors.map(row=>row.length),
      home===lower ? [2,3,3,3] : [1,2,2,2]);
  }
  const measured = [-1.98,1.166,1.045]; // lower drip at street wall, ridge, courtyard
  for (const [i,p] of a.ring.slice(1,4).entries()) {
    const part=i===0 ? apron : b;
    const step = roofHeight(part.planes!,part.ring[0],p)-roofHeight(a.planes!,a.ring[0],p);
    assert.ok(Math.abs(step-measured[i])<.01);
  }
  for (const [x,z,height] of [[-298.617,-113.014,39.63],[-296.331,-113.243,39.77]]) {
    assert.ok(inside(b.ring,x,z) && !inside(a.ring,x,z));
    assert.ok(Math.abs(roofHeight(b.planes!,b.ring[0],[x,z])-height)<.2);
  }
  const walls=openings(new MeshKit(),upper,2026);
  assert.deepEqual(walls[apron.ring.length+2].floors.map(row=>row.length),[0,1,1,1]);
  const front=walls[0];
  assert.equal(front.floors[0][0].pane,'door');
  assert.equal(front.floors[0][0].shopfront?.leaf,'glassPair');
  assert.ok(front.floors[0][0].shopfront?.splayed);
  for (const o of front.floors[3]) assert.ok(upper.floor+front.levels[3]+o.y1<apron.eaves-.18);
  for (const [x,z,h] of [
    [-292.4300,-114.3285,35.37],[-292.4513,-114.7294,35.37],[-292.4727,-115.1705,35.38],
    [-292.5043,-115.6516,35.40],[-292.5257,-116.1026,35.41],[-292.5470,-116.5036,35.39],
    [-292.8279,-113.8660,35.47],[-292.8592,-114.2869,35.50]
  ]) {
    assert.ok(inside(apron.ring,x,z));
    assert.ok(Math.abs(roofHeight(apron.planes!,apron.ring[0],[x,z])-h)<.021);
  }
  const lip=[b.ring[0],...b.overhang!,b.ring[1]];
  // The original upper pitch stays fixed. Its sloping tile edge has
  // greater scatter than the eight returns used to fit the lower pitch.
  for (const [x,z,height] of [[-292.5392,-114.1476,38.10],[-292.6334,-115.4306,38.18],[-292.6861,-116.2826,38.15]]) {
    assert.ok(inside(lip,x,z));
    const h=roofHeight(b.planes!,b.ring[0],[x,z]);
    assert.ok(Math.abs(h-(37.654398-.41862*(x+291.7)-.01358*(z+113.8)))<1e-6);
    assert.ok(Math.abs(h-height)<.2);
  }
});

test('5683 carries both rows of returns over the old line with 6964', () => {
  const south=town.houses.find(o=>o.seed===438317278)!;
  const north=town.houses.find(o=>o.seed===246396576)!;
  const [a,b]=south.front!.profile!.parts!, [low,high]=north.front!.profile!.parts!;
  assert.deepEqual([a.ring[1],a.ring[2]],[low.ring[0],high.ring[0]]);
  const [x,z]=high.ring[3], [u,v]=b.ring[1], [r,s]=b.ring[2];
  assert.ok(x>r && x<u && Math.abs((x-u)*(s-v)-(z-v)*(r-u))<1e-5);
  assert.deepEqual(low.ring.slice(-2),high.ring.slice(0,2).reverse());
  for (const [part,house] of [[a,south],[low,north]] as const) {
    assert.equal(part.ring[0][0],house.at[0]);
    assert.equal(part.ring[1][0],house.at[0]);
  }
  assert.deepEqual(low.ring[1],north.outline![1]);
  assert.ok(high.covers?.some(c=>c.finish==='tile' && inside(c.corners.map(([x,z]):P=>[x,z]),-301.29,-121)));
  assert.ok(Math.abs((a.ring[0][1]-a.ring[1][1])+(low.ring[0][1]-low.ring[1][1])-south.w-north.w)<1e-6);
  const lip=[high.ring[0],...high.overhang!,high.ring[1]];
  for (const [x,z,height] of [
    [-291.9795,-117.0068,36.28],[-292.0494,-116.9965,36.27],[-292.5391,-117.1051,36.42],
    [-292.4489,-117.0052,38.12],[-292.3502,-117.3564,38.21],[-292.4702,-117.4262,38.14]
  ]) {
    assert.ok(inside(south.outline!,x,z));
    assert.ok(!inside(a.ring,x,z) && inside(low.ring,x,z));
    const part=height<37 ? low : high;
    if (part===high) assert.ok(inside(lip,x,z));
    assert.ok(Math.abs(roofHeight(part.planes!,part.ring[0],[x,z])-height)<(part===low ? .1 : .2));
  }
  const front=openings(new MeshKit(),north,2026)[0];
  assert.deepEqual(front.floors.map(f=>f.length),[3,4,4,4]);
  assert.deepEqual(front.floors[0].map(o=>o.pane),['door','shop','door']);
  assert.ok(front.floors.slice(1).flat().every(o=>o.rise && o.rise<.2));
  assert.ok(front.floors[3].every(o=>north.floor+front.levels[3]+o.y1+(o.rise??0)<low.eaves-.15));
});

test('5683 has two separate court roof levels and meets the higher street edge of 3438', () => {
  const [a,b]=[246396576,390132710].map(seed=>town.houses.find(o=>o.seed===seed)!);
  const [,rear]=a.front!.profile!.parts!, [street,wing]=b.front!.profile!.parts!;
  const [tiles,lower,upper]=rear.covers!;
  assert.deepEqual(lower.corners.slice(-2).reverse(),upper.corners.slice(0,2));
  assert.deepEqual(street.ring.slice(3,5).reverse(),wing.ring.slice(0,2));
  const covers=(c:typeof tiles,x:number,z:number)=>inside(c.corners.map(([u,v]):P=>[u,v]),x,z);
  for(const [x,z] of [[-300.9,-121.76],[-300.74,-118.31]]) {
    assert.ok(covers(tiles,x,z) && [lower,upper].some(c=>covers(c,x,z)));
    assert.ok(!inside(rear.ring,x,z));
  }
  assert.ok(inside(rear.masonry![0].ring,-298.442,-123.582));
  assert.ok(Math.abs(rear.masonry![0].top-40.72)<.2);
  for(const [x,z] of [[-292.239,-122.971],[-291.871,-123.423],[-292.282,-123.783]]) {
    assert.ok(covers(street.covers![0],x,z));
    assert.ok(Math.abs(roofHeight(street.planes!,street.ring[0],[x,z])-38)<.2);
  }
  assert.deepEqual(openings(new MeshKit(),a,2026)[6].floors.map(row=>row.length),[1,2,1,2]);
});

test('Luz south court keeps the tile overhangs above the sheet and two skylights on the lower roof', () => {
  const [main,shed,hall]=[390132710,1512334548,13522746].map(seed=>town.houses.find(o=>o.seed===seed)!);
  const [street,wing]=main.front!.profile!.parts!;
  const deck=shed.front!.profile!.parts![0];
  for (const [part,x,z] of [[street,-301.45,-126.5],[wing,-305,-129.3],[deck,-305,-123.3]] as const) {
    assert.ok(part.covers!.some(c=>inside(c.corners.map(([x,z]):P=>[x,z]),x,z)));
  }
  assert.ok(Math.abs(roofHeight(deck.planes!,deck.ring[0],[-305,-127])-31)<.05);
  const parts=hall.front!.profile!.parts!;
  assert.deepEqual(parts.map(p=>p.finish),['white','white','white','white','gravel']);
  const westEnd=openings(new MeshKit(),hall,2026)[0].floors;
  assert.equal(hall.floors,3);
  assert.deepEqual(westEnd.map(row=>row.map(o=>o.pane)),[['door','sash'],['plain','plain'],['plain','plain']]);
  assert.ok(westEnd.flat().every(o=>!o.balcony));
  const [north,west]=[249141699,96633514].map(seed=>town.houses.find(o=>o.seed===seed)!.front!.profile!.parts![0]);
  assert.ok(Math.abs(roofHeight(west.planes!,west.ring[0],[-326,-116])-31.45)<.04);
  assert.ok(Math.abs(roofHeight(north.planes!,north.ring[0],[-324,-125.5])-36.11)<.06);
  const lights=parts.flatMap(part=>part.panels??[]).filter(p=>p.kind==='skylight');
  assert.equal(lights.length,2);
  assert.ok(lights[1].corner[0]-lights[0].corner[0]>5);
  for (const h of [hall,shed]) {
    const kit=new MeshKit();
    buildHouse(kit,h,2026,0);
    const surfaces=kit.finish();
    if(h===hall) assert.equal(surfaces.get('glassRoof')?.getAttribute('position').count,12);
    const max=h===hall ? 28.69 : h.front!.profile!.ridge+.16;
    for (const geometry of surfaces.values()) assert.ok(geometry.boundingBox!.max.y<=max);
  }
});

test('Corpo de Deus keeps only the exposed upper window over the adjoining roof', () => {
  const [narrow,fork]=[1059481058,1174243958].map(seed=>town.houses.find(o=>o.seed===seed)!);
  const rear=openings(new MeshKit(),narrow,2026)[2];
  assert.deepEqual(rear.floors.map(f=>f.length),[0,0,0,0,1]);
  assert.ok(narrow.floor+rear.levels[4]+rear.floors[4][0].y0>45.55);
  const walls=openings(new MeshKit(),fork,2026);
  assert.deepEqual(walls[0].floors.map(f=>f.length),[1,1,1]);
  assert.equal(walls[2].floors.flat().length,0);
  const upper=town.houses.find(o=>o.seed===1799514705)!;
  const yard=openings(new MeshKit(),upper,2026)[2];
  assert.deepEqual(yard.floors.map(f=>f.length),[1,4,4]);
  assert.ok(yard.floors[0][0].u+yard.l/2+yard.floors[0][0].half<8.67);
});

test('Corpo de Deus keeps the canopy below three window pairs and the rear windows clear of 7248', () => {
  const [lower,awning,upper,court]=[2033625814,1761720097,482657281,1597255273]
    .map(seed=>town.houses.find(o=>o.seed===seed)!);
  const rear=openings(new MeshKit(),lower,2026)[2];
  assert.deepEqual(rear.floors.map(f=>f.length),[0,0,0,2,1]);
  for (const o of rear.floors.flat()) assert.ok(o.u+rear.l/2+o.half<3.12);
  const front=openings(new MeshKit(),awning,2026)[0];
  assert.deepEqual(front.floors.slice(1).map(f=>f.length),[2,2,2]);
  const kit=new MeshKit();
  buildHouse(kit,awning,2026,0);
  const [a,b]=awning.outline!;
  const facing=kit.finish().get('limeCream')!.getAttribute('position');
  let lip=0;
  for (let i=0;i<facing.count;i++) {
    const depth=((facing.getZ(i)-a[1])*(b[0]-a[0])-(facing.getX(i)-a[0])*(b[1]-a[1]))/front.l;
    if (Math.abs(depth-.93)<.01 && facing.getY(i)>37.5 && facing.getY(i)<38) lip++;
  }
  assert.ok(lip>=4);
  const glass=new MeshKit();
  buildHouse(glass,upper,2026,0);
  assert.equal(glass.finish().get('glassRoof')?.getAttribute('position').count,6);
  const wings=court.front!.profile!.parts!;
  assert.equal(wings.length,2);
  assert.deepEqual(wings[0].ring.slice(0,2),wings[1].ring.slice(0,2).reverse());
  for(const p of wings[0].ring.slice(0,2)){
    const [east,west]=wings.map(w=>roofHeight(w.planes!,w.ring[0],p));
    assert.ok(Math.abs(east-west)<.001 && east<47);
  }
});

test('Luz north court separates the terrace rim from both high roof edges', () => {
  const [deck,high,next,opposite]=[2076597514,739473732,1575870266,242864365]
    .map(seed=>town.houses.find(o=>o.seed===seed)!);
  const [flat]=deck.front!.profile!.parts!;
  const [street,upper,rear]=next.front!.profile!.parts!;
  const rims=flat.masonry!.filter(b=>b.top>30.6);
  assert.equal(rims.length,2);
  for (const rim of rims) {
    const level=roofHeight(flat.planes!,flat.ring[0],rim.ring[0]);
    assert.ok(rim.bottom<=level && Math.abs(rim.top-level-1)<.05);
  }
  assert.equal(flat.ring[0][1],-141.50);
  for (const [x,z,height] of [[-303.76,-141.75,21.73],[-302.2,-141.91,25.86],[-301.64,-141.89,28.06]]) {
    assert.ok(flat.masonry!.some(m=>inside(m.ring,x,z)&&m.top===height));
  }
  assert.ok(high.front!.profile!.parts![0].masonry!.some(m=>inside(m.ring,-300.95,-138.69)&&m.top===35.44));
  for(const [x,z,h] of [[-300.25,-141.73,41.80],[-300.66,-141.84,41.63]]) {
    assert.ok(upper.covers!.some(c=>inside(c.corners.map(([x,z]):P=>[x,z]),x,z)));
    assert.ok(Math.abs(roofHeight(upper.planes!,upper.ring[0],[x,z])-h)<.04);
  }
  assert.deepEqual(high.front!.profile!.parts![0].ring[3],flat.ring[3]);
  assert.deepEqual(street.ring.slice(0,2),next.outline!.slice(0,2));
  assert.ok(roofHeight(upper.planes!,upper.ring[0],[-296.7,-144])>42.6);
  assert.ok(rear.covers!.some(c=>inside(c.corners.map(([x,z]):P=>[x,z]),-300.8,-141.8)));
  assert.ok(opposite.front!.profile!.parts![0].covers![0].corners.every(p=>p[1]<-142));
  assert.deepEqual(openings(new MeshKit(),next,2026)[0].floors.map(row=>row.length),[3,4,4,4,4]);
});

test('3438 keeps the courtyard return, flashing and terrace separate below 5617', () => {
  const [main,north,flat,shed]=[390132710,739473732,2076597514,1512334548].map(seed=>town.houses.find(o=>o.seed===seed)!);
  const [,wing]=main.front!.profile!.parts!, [high]=north.front!.profile!.parts!;
  const [deck]=flat.front!.profile!.parts!;
  assert.equal(deck.finish,'gravel');
  assert.equal(shed.front!.profile!.parts![0].finish,'white');
  assert.deepEqual(wing.ring[1],deck.ring[2]);
  const [pitch,lip]=wing.covers!;
  assert.ok(pitch.corners.every(c=>c[2]>36.75 && c[2]<37.3));
  assert.ok(lip.corners.every(c=>c[2]>31.3 && c[2]<32.2));
  assert.ok(Math.abs(roofHeight(deck.planes!,deck.ring[0],[-305,-134.6])-30.63)<.05);
  assert.ok(high.covers!.some(c=>inside(c.corners.map(([x,z]):P=>[x,z]),-296.9,-133.5)));
  assert.ok(Math.abs(roofHeight(high.planes!,high.ring[0],[-296.9,-133.5])-42.35)<.1);
  assert.deepEqual(openings(new MeshKit(),main,2026)[8].floors.map(row=>row.length),[0,0,0,1]);
  assert.deepEqual(openings(new MeshKit(),north,2026)[0].floors.map(row=>row.length),[2,2,2,2]);
});

test('Rua Velha 4716 keeps the windows on the original walls and meets the two low roofs of 5704', () => {
  const house = town.houses.find(h=>h.seed===603028815)!;
  const luz = town.houses.find(h=>h.seed===1593775664)!;
  const parts = house.lidar!.parts!;
  const adjacent = luz.front!.profile!.parts!;
  assert.equal(parts.length,4);
  const old = {...house, outline:house.outline!.filter((_,i)=>i!==4),
    land:house.land?.filter((_,i)=>i!==4),lidar:{eaves:33.7,ridge:35.8}};
  // Compare world positions, not local offsets on the now much shorter returns.
  const positions = (h:House) => {
    const edges = (h.lidar?.parts ?? [{ring:h.outline!}]).flatMap(({ring}) =>
      ring.map((a,i)=>[a,ring[(i+1)%ring.length]]));
    const mm = (v:number)=>Math.round(v*1000);
    return openings(new MeshKit(),h,2026).flatMap(({floors,levels,l},k)=>{
      const [[x,z],[u,v]]=edges[k];
      return floors.flatMap((row,i)=>row.map(o=>{
        const t=.5+o.u/l;
        return [mm(x+t*(u-x)),mm(z+t*(v-z)),mm(levels[i]+o.y0),mm(levels[i]+o.y1),mm(o.half),o.pane];
      }));
    }).sort();
  };
  assert.equal(positions(old).length,10);
  assert.deepEqual(positions(house),positions(old));
  const height = (p:typeof parts[number], at:P) => roofHeight(p.planes!,p.ring[0],at);
  for (const [x,z,y] of [
    [-311.1956,-99.809,34.67], [-306.8302,-99.3724,35.07], [-304.7515,-98.8982,35.32],
    [-309.0218,-94.7334,33.97], [-305.201,-95.9091,33.55], [-303.512,-95.5138,32.57]
  ]) {
    const hit = parts.filter(p=>inside(p.ring,x,z));
    assert.equal(hit.length,1);
    assert.ok(Math.abs(height(hit[0],[x,z])-y)<.1);
  }
  for (const z of [-99.43,-99,-98,-97.96,-97.94,-97,-96,-95.11]) {
    const x=-302.7+.08*(z+95.1);
    const west=parts.find(p=>inside(p.ring,x-.001,z))!;
    const east=adjacent.find(p=>inside(p.ring,x+.001,z))!;
    assert.ok(west && east);
    assert.ok(Math.abs(height(west,[x,z])-height(east,[x,z]))<.001);
  }
});

test('the subdivision fits the current footprint only and leaves other years alone', async () => {
  assert.ok(split.length >= 50);
  const relief = await groundOf(pub+'/today/dem/14');
  const h = split[0], row = { outline: h.outline };
  assert.ok(matches(h,row));
  assert.ok(!matches(h,{outline: h.outline!.slice(1)}));
  const plain = { ...h, lidar: undefined };
  withVolumes({ year: 1934, houses: [plain] }, relief);
  assert.equal(plain.lidar, undefined);
  const parts = split.map(h => ({ ...h, lidar: undefined }));
  // The present-day pass also supplies surveyed wings on Praça da República.
  // Check every plot against the two passes in the same order as the bake.
  const again = present(withVolumes({ year: 2026, houses: parts, streets: [] }, relief));
  assert.deepEqual(again.houses.map((h:House)=>h.seed),split.map(h=>h.seed));
  for (const [i,house] of again.houses.entries()) assert.deepEqual(house.lidar.parts, split[i].lidar!.parts);
  const west = split.find(h=>h.seed===ruaVelha.seed)!;
  const original = {...west,outline:ruaVelha.outline,land:west.land?.filter((_,i)=>i!==4),lidar:undefined};
  const changed = {...original,outline:original.outline.slice(1)};
  withVolumes({year:2026,houses:[original,changed]},relief);
  assert.deepEqual(original,west);
  assert.equal(changed.lidar,undefined);
});

test('each stepped roof covers the whole plot once, with the original entrance and blind party walls', () => {
  for (const h of built) {
    const parts = h.lidar!.parts!;
    assert.equal(h.front,undefined);
    assert.equal(h.courts,undefined);
    assert.deepEqual(parts[0].ring.slice(0,2),h.outline!.slice(0,2));
    assert.equal(parts[0].edges[0],0);
    const expected = Math.abs(area(h.outline!));
    assert.ok(Math.abs(parts.reduce((a,p)=>a+Math.abs(area(p.ring)),0)-expected)<.01);
    const sides = openings(new MeshKit(), h, 2026), edges = parts.flatMap(p=>p.edges);
    assert.equal(sides.length,edges.length);
    for (const [k,edge] of edges.entries()) if (edge < 0) assert.equal(sides[k].floors.length,0);
    for (const detail of [0,1,2] as const) {
      const kit = new MeshKit();
      buildHouse(kit,h,2026,detail);
      let projected = 0;
      const caps = parts.flatMap(part => part.caps ?? []);
      const capAreas = new Map<typeof caps[number],number>();
      for (const [material,mesh] of kit.finish()) {
        const p = mesh.getAttribute('position');
        assert.ok(p.array.every(Number.isFinite));
        if (material !== 'tile' && material !== 'gravel' && material !== 'slate') continue;
        const atEaves = eaveFaces(h,detail,material);
        for (let k=0;k<p.count;k+=3) {
          if (atEaves([k,k+1,k+2].map(i=>[p.getX(i),p.getY(i),p.getZ(i)]))) continue;
          const triangle: P[] = [k,k+1,k+2].map(i=>[p.getX(i),p.getZ(i)]);
          const a = Math.abs(area(triangle));
          projected += a;
          if (a < .002) continue;
          const [x,z] = middle(triangle);
          const owners = parts.filter(w=>inside(w.ring,x,z));
          assert.equal(owners.length,1, String(h.seed));
          const { eaves, ridge, caps: features } = owners[0];
          const cap = features?.find(c => inside(c.ring,x,z));
          if (cap) {
            // The chimneys and slate hoods replace the tiles under them.
            // Their horizontal tops have individual surveyed heights.
            const [dx,dz,top] = cap.plane;
            assert.equal(dx, 0);
            assert.equal(dz, 0);
            assert.equal(material, cap.finish ?? 'gravel');
            for (let j=k;j<k+3;j++) assert.ok(Math.abs(p.getY(j)-top)<.001);
            capAreas.set(cap,(capAreas.get(cap) ?? 0)+a);
            continue;
          }
          assert.notEqual(material,'slate','unmapped slate surface');
          for (let j=k;j<k+3;j++) assert.ok(p.getY(j)>=eaves-.01 && p.getY(j)<=ridge+.01);
        }
      }
      for (const cap of caps) assert.ok(Math.abs(capAreas.get(cap)!-Math.abs(area(cap.ring)))<.01);
      if (h.seed===1944802978) assert.deepEqual(caps.map(c=>c.plane[2]),[36.76,34.42,37.05,37.05,37.05,38.52,37.24]);
      assert.ok(Math.abs(projected-expected)<.1, h.seed+' roof area '+projected+' versus '+expected);
    }
  }
});

test('a lower wing leaves free air while the tall wing still blocks the camera', () => {
  let checked=0;
  for (const h of split) {
    const solids = new Solids({houses:[h],monuments:[],walls:[]});
    const parts = [...h.lidar!.parts!].sort((a,b)=>a.eaves-b.eaves);
    const lo=parts[0], hi=parts.at(-1)!;
    const [x,z]=middle(lo.ring), [u,v]=middle(hi.ring);
    if (!inside(lo.ring,x,z) || !inside(hi.ring,u,v)) continue;
    const y=(lo.eaves+hi.eaves)/2;
    assert.equal(solids.met(x,z,y),undefined);
    assert.equal(solids.met(u,v,y),h);
    checked++;
  }
  assert.ok(checked>=30);
});

test('new LiDAR-only light wells are real holes in the collision volume', () => {
  const found = town.houses.filter(h=>h.courts?.inferred);
  assert.ok(found.flatMap(h=>h.courts!.rings).length>=4);
  for (const h of found) {
    const solids = new Solids({houses:[h],monuments:[],walls:[]});
    for (const ring of h.courts!.rings) {
      const [x,z]=middle(ring);
      assert.equal(solids.met(x,z,h.floor+1),undefined);
      assert.ok(area(ring)>4);
    }
  }
});
