import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town, Street } from '../lib/town/city.ts';
import { courseOf, pavingOf, roomOf } from '../lib/town/paving.ts';
import { bridgeKind } from '../lib/town/ways.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { feira1395 } from '../lib/town/monuments/praca1395.ts';
import { doorways, openings } from '../lib/town/houses.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { plotsOf } from '../lib/town/plots.ts';
import { stairProfile, streetFloor } from '../lib/town/streetGrade.ts';
import { approach, streetBand } from '../scripts/town/entrances1500.mjs';
import { jewryWalls1395 } from '../scripts/town/baixa1395.mjs';
import { footprint, sharedArea } from '../scripts/town/plotCheck1500.mjs';

const town: Town = JSON.parse(gunzipSync(readFileSync('public/y1395/town.json.gz')).toString());
function street(id: string) {
  const way = town.streets.find(s => s.id === id);
  assert.ok(way, id);
  return way;
}

test('the Visconde da Luz threshold follows the 1395 entrance across the slope', async () => {
  const h = town.houses.find(o => o.seed === 268374679);
  assert.ok(h);
  const ground = await groundOf('public/y1395/dem/14', 1100), drawn = drawnGround(ground);
  const doors = doorways(new MeshKit(), h, 1395, ground).filter(d => d.front && d.steps);
  assert.equal(doors.length, 1);
  const d = doors[0];
  assert.equal(h.floor, Math.round((drawn(d.x, d.z) + .12) * 100) / 100);
  for (const u of [-.4, 0, .4]) assert.ok(d.y > drawn(d.x - d.out[1] * u, d.z + d.out[0] * u));
  assert.ok(approach(town, ground)(h, h, 'rua-visconde-da-luz-1210', 0).trace?.full);
});

function meanWidth(s: Street) {
  const path = courseOf(s), room = roomOf(s);
  let sum = 0, n = 0;
  for (let d = 0; d < path.length; d++) {
    sum += s.width * (room?.(d).share ?? 1);
    n++;
  }
  return sum / n;
}

test('1395: Rua da Sota meets the landward end of the Afonsina deck', async () => {
  const bridge = street('ponte-afonsina'), ground = await groundOf('public/y1395/dem/14');
  const span = bridgeKind(bridge).span(bridge, ground, town.streets);
  // The deck starts at station zero. span.from is the first point over the river.
  const p = span.path.spot(0);
  const line = street('rua-da-sota-1300').line, [x, z] = line[line.length - 1];
  assert.ok(Math.hypot(x - p.x, z - p.z) < 0.3);
  assert.ok(Math.abs(ground(x, z) - span.deck(0)) < 0.3);
});

test('1395: the paved Calçada narrows into Coruche and changes surface', () => {
  const south = street('rua-ferreira-borges-1392'), north = street('rua-visconde-da-luz-1210');
  assert.equal(pavingOf(south, town.year).way, 'cobbles');
  assert.equal(pavingOf(north, town.year).way, 'earth');
  assert.ok(meanWidth(south) > meanWidth(north) + 2);
});

test('1395: steps opposite the gate stay walkable and separate from the Bartolomeu lane', async () => {
  const steps = street('escada-porta-almedina-1395');
  assert.equal(steps.kind,'steps');
  assert.equal(street('escadas-de-sao-bartolomeu-1300').kind,'lane');
  assert.deepEqual(steps.line.at(-1),street('arco-de-almedina-900').line[0]);
  const strip = footprint({outline:streetBand(steps,true)!});
  for (const h of town.houses) assert.ok(sharedArea(footprint(h),strip)<1e-7,String(h.seed));
  const relief = drawnGround(await groundOf('public/y1395/dem/14'));
  const {runs,path} = stairProfile(steps,relief,0,town.streets);
  const floor = streetFloor(town,relief,plotsOf(town)), solids = new Solids(town);
  assert.ok(runs.length>5 && runs.at(-1)!.y>runs[0].y+1.5);
  for (const step of runs) {
    const p = path.spot((step.a+step.b)/2);
    assert.equal(floor(p.x,p.z),step.y);
    for (const d of [-.7,0,.7]) {
      const at = toLngLat(p.x+p.nx*d,p.z+p.nz*d);
      assert.ok(!solids.blocked(at,step.y+1.65,relief));
    }
  }
});

test('1395: through house beside the stair has doors one storey apart', async () => {
  const h = town.houses.find(p=>p.seed===428547559);
  assert.ok(h);
  const faces = openings(new MeshKit(),h,1395,drawnGround(await groundOf('public/y1395/dem/14')));
  assert.ok(faces[0].floors[0].some(o=>o.pane==='door'));
  assert.ok(faces[2].floors[1].some(o=>o.pane==='door'));
  assert.equal(faces[2].floors[0].length,0);
  for (const other of town.houses) if (other!==h)
    assert.ok(sharedArea(footprint(h),footprint(other))<1e-7,String(other.seed));
});

test('1395: yards at the gate leave both flanks of the barbican clear', () => {
  const walls = town.walls.filter(w=>w.id.startsWith('barbican-almedina-'));
  for (const wall of walls) for (let k=1;k<wall.line.length;k++) {
    const [a,b] = wall.line[k-1], [x,z] = wall.line[k];
    const t = wall.thick*.5/Math.hypot(x-a,z-b), p = t*(z-b), q = t*(x-a);
    const band = footprint({outline:[[a+p,b-q],[a-p,b+q],[x-p,z+q],[x+p,z-q]]});
    for (const h of town.houses) assert.ok(sharedArea(footprint(h),band)<1e-7,String(h.seed));
  }
  const arch = town.monuments.find(m=>m.id==='arco-pequeno-1227');
  assert.ok(arch);
  // (the returns to the town wall end farther off)
  const gaps = walls.map(w=>Math.min(...w.line.map(p=>Math.abs(p[1]-arch.at[1])))-.6);
  assert.ok(gaps.every(gap=>gap > 1.9));
  assert.equal(gaps.filter(gap=>gap <= arch.size[0]/2).length,2);
  assert.ok(!town.houses.some(h=>h.seed===916084493 || h.seed===1996937713));
});

test('1395: São Bartolomeu has an open adro with an explicitly uncertain boundary', () => {
  const adro = street('adro-sao-bartolomeu-1395');
  assert.equal(adro.kind, 'square');
  assert.equal(adro.trust, 'guess');
  for (const seed of [146139462, 2043758337, 1077285212, 13159268])
    assert.ok(!town.houses.some(h => h.seed === seed));
});

test('1395: the fair meets the churchyard at Santiago and stops short of Bartolomeu', () => {
  const fair = street('praca-do-comercio-1377'), yard = street('adro-sao-tiago-1395');
  assert.deepEqual(yard.line.slice(5,8), fair.line.slice(1,4).reverse());
  assert.ok(Math.max(...fair.line.map(p => p[1])) < Math.min(...street('adro-sao-bartolomeu-1395').line.map(p => p[1])));
  assert.ok(!town.houses.some(h => h.seed === 1532000000));
  assert.equal(town.houseEvidence?.length,town.houses.length);
});

test('1395: both Romanesque portals and temporary shelters use defined materials at street level', () => {
  const geometry = (kit: MeshKit) => {
    const meshes = [...kit.finish()];
    assert.ok(meshes.length);
    for (const [material, mesh] of meshes) {
      assert.ok(PALETTE[material], material);
      assert.ok(mesh.getAttribute('position').array.every(Number.isFinite));
    }
    return meshes.reduce((n,[,mesh])=>n+mesh.getAttribute('position').count,0);
  };
  const fair = new MeshKit();
  feira1395(fair, (x,z) => 18 + .04*x - .02*z, 0);
  geometry(fair);
  const sizes = ['sao-tiago','sao-bartolomeu-old'].map(id => {
    const m=town.monuments.find(it=>it.id===id);
    assert.ok(m);
    const kit = new MeshKit();
    MONUMENTS[m.kind](kit,m,()=>-2,0,town.year);
    return geometry(kit);
  });
  assert.ok(sizes[0] > sizes[1]);
});

test('1395: the rear of the Coruche plot clears Santiago’s uncut central apse', () => {
  const m = town.monuments.find(it => it.id === 'sao-tiago');
  const plot = town.houses.find(it => it.seed === 1747960580);
  assert.ok(m && plot?.outline);
  const a = m.turn*Math.PI/180, ox = Math.sin(a), oz = -Math.cos(a);
  const x = m.at[0]+1.98*oz-25.3*ox, z = m.at[1]-1.98*ox-25.3*oz;
  const [, , p, q] = plot.outline;
  const dx = q[0]-p[0], dz = q[1]-p[1];
  const t = Math.max(0, Math.min(1, ((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)));
  assert.ok(Math.hypot(p[0]+dx*t-x, p[1]+dz*t-z) > 3.3+.42);
});

test('1395: the new Jewry is a street shut by a gate at either end', () => {
  const ways = JSON.parse(readFileSync('data/streets.json', 'utf8'));
  const list: Street[] = Array.isArray(ways) ? ways : ways.streets;
  const way = list.find(s => s.id === 'rua-nova-1370');
  assert.ok(way && way.from <= 1395);
  const [[ax, az], [bx, bz]] = way.line, length = Math.hypot(bx-ax, bz-az);
  const gates = jewryWalls1395.flatMap(w => w.gates).map(g => g.at);
  assert.equal(gates.length, 2);
  for (const [x, z] of gates) assert.ok(Math.abs((x-ax)*(bz-az)-(z-az)*(bx-ax))/length < .1);
  const along = gates.map(([x, z]) => ((x-ax)*(bx-ax)+(z-az)*(bz-az))/length).sort((a, b) => a-b);
  assert.ok(along[0] < 2 && along[1] > length-8);
  // By 1500 the gates and the yard walls are gone.
  assert.ok(jewryWalls1395.every(w => w.from === 1395 && w.to === 1396 && w.trust === 'guess'));
});
