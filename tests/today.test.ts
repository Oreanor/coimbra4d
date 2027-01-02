import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../lib/town/build.ts';
import type { Town } from '../lib/town/city.ts';
import { buildHouse } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { courseOf } from '../lib/town/paving.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { Solids } from '../lib/town/solids.ts';
import { present } from '../scripts/town/present.mjs';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';

const town: Town = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());

test('today includes the two separated Sá da Bandeira lanes, the Praça loop, pitch and Solum', () => {
  const ids = new Set(town.streets.map(s => s.id));
  assert.equal(ids.size,town.streets.length);
  for (const id of ['metrobus-1356334934','metrobus-1436354433','metrobus-1560648623','metrobus-solum','praca-da-republica-hoje','praca-da-republica-faixa']) assert.ok(ids.has(id),id);
  assert.ok(!ids.has('praca-da-republica') && !ids.has('metrobus-14034373'));
  const pitch = town.monuments.find(m => m.kind === 'sereiaPitch')!;
  assert.deepEqual(pitch.size.slice(0,2),[105,56.5]);
  const repeat = structuredClone(town);
  present(repeat);
  assert.equal(repeat.streets.length,town.streets.length);
  const old = {year:1934,streets:[],houses:[]};
  assert.deepEqual(present(old),{year:1934,streets:[],houses:[]});
});

test('the Calçada has one cross section, descending smoothly to the roundabout', () => {
  const way = town.streets.find(s => s.id === 'calcada-martim-de-freitas')!;
  const grade = streetGrade(way,() => 100,3.4);
  for (let s=1; s<courseOf(way).length-1; s++) {
    assert.equal(grade(s,3.4),grade(s,-3.4));
    const a=grade(s-1,0),b=grade(s,0),c=grade(s+1,0);
    assert.ok(Math.abs(a-b)<0.11 && Math.abs(a-2*b+c)<0.005);
  }
});

test('Celas has the hotel curtain wall and the stepped Plaza slab even at a distance', () => {
  for (const way of [58361075,778190285]) {
    const h = town.houses.find(h => h.towers?.some(t => t.way === way))!;
    assert.ok(h.podium! > h.floor && h.towers![0].top - h.podium! > 18);
    for (const detail of [0,1,2] as const) {
      const kit = new MeshKit();
      buildHouse(kit,h,2026,detail);
      let top = -Infinity;
      const parts = kit.finish();
      if (way === 58361075) assert.ok(parts.has('hotelGlass'));
      for (const [name,g] of parts) {
        assert.ok(PALETTE[name],name);
        const p = g.getAttribute('position');
        for (let i=0; i<p.count; i++) top = Math.max(top,p.getY(i));
      }
      assert.ok(Math.abs(top-h.towers![0].top)<2);
    }
  }
});

test('reviewed roofs match their plots, survive a second bake and render at all distances', () => {
  const rows = JSON.parse(readFileSync(new URL('../data/reviewed-roofs.json',import.meta.url),'utf8'));
  const survey = readFileSync(new URL('../sites/coimbra-timeline/dossiers/today/heights.tsv',import.meta.url),'utf8');
  const ids = new Set(survey.trim().split('\n').slice(1).map(l => +l.split('\t')[1]));
  assert.equal(ids.size,76);
  const houses = town.houses.filter(h=>ids.has(h.seed));
  // The workshop at Combatentes da Grande Guerra was a cleared site by June.
  assert.ok(ids.has(546392410));
  assert.ok(!town.houses.some(h=>h.seed===546392410));
  // The garages under Rua de Dom João 120 are a parking deck on a wall, no house (ticket 692).
  assert.ok(!town.houses.some(h=>h.seed===461770152));
  assert.equal(houses.length,74);
  assert.deepEqual(present({year:2026,houses:structuredClone(houses),streets:[]}).houses,houses);
  for (const row of rows) {
    assert.ok(ids.delete(row.seed),'unknown or duplicate plot '+row.seed);
    const h = houses.find(h=>h.seed===row.seed)!;
    if (h.front?.from===2026 && h.front.profile) continue; // its street was surveyed since, and a module draws it with a roof of its own
    assert.deepEqual(h.outline,row.outline);
    if (row.podium != null) {
      assert.equal(h.podium,row.podium);
      assert.deepEqual(h.towers,row.towers);
    } else {
      assert.equal(h.lidar?.eaves,row.eaves);
      assert.equal(h.lidar?.ridge,row.ridge);
    }
    for (const detail of [0,1,2] as const) {
      const kit = new MeshKit();
      buildHouse(kit,h,2026,detail);
      let high = -Infinity;
      for (const [material,mesh] of kit.finish()) {
        assert.ok(PALETTE[material],material);
        const p = mesh.getAttribute('position');
        assert.ok(p.array.every(Number.isFinite));
        for (let i=0;i<p.count;i++) high=Math.max(high,p.getY(i));
      }
      const top = h.kind === 'church' ? 150.55 : h.towers ? Math.max(...h.towers.map(t=>t.top)) : h.podium ?? h.lidar!.ridge;
      if (h.seed===1200627185 && detail!==2) {
        // Mercadona's open canopy is above the surveyed parking deck.
        // The posts must not turn into another solid storey.
        assert.equal(h.lidar?.eaves,65.8);
        assert.equal(h.lidar?.ridge,65.8);
        assert.ok(!h.towers?.length);
        assert.ok(Math.abs(high-68.54)<.01);
        continue;
      }
      if (h.seed===1004580407) {
        // Torre Arnado: its plant rooms stand 4.2 m over the roof of the tower in the laser of 2024 (ticket 514).
        assert.ok(Math.abs(high-73.3)<.05,String(high));
        continue;
      }
      if (h.seed===338786722) continue; // the plant rooms over its roof are measured in tests/infante550.test.ts
      assert.ok(Math.abs(high-top)<2.5,h.seed+' at detail '+detail+' reached '+high+' vs '+top);
    }
  }
});

test('the space above the common deck stays clear between the two towers on Rua do Teodoro', () => {
  const h = town.houses.find(h=>h.seed===773035587)!;
  const solids = new Solids({ houses:[h], walls:[], monuments:[] });
  assert.equal(solids.met(1058,754,68),h);
  assert.equal(solids.met(1090,740,68),h);
  assert.equal(solids.met(1071,746,41),h);
  assert.equal(solids.met(1071,746,46),undefined);
  assert.equal(solids.met(1058,754,75),undefined);
});

test('the connecting terrace of Engenharia Informática stays above the slope at every grid size', async () => {
  const h = town.houses.find(h=>h.seed===1021894904)!;
  assert.equal(h.towers?.length,4);
  const ground = await groundOf('public/today/dem/14');
  for (const cells of [96,128,192]) {
    const relief = drawnGround(ground,cells);
    for (let x=803.1;x<=913.5;x+=.5) for (let z=2511.2;z<=2525.7;z+=.5)
      assert.ok(relief(x,z)<h.podium!,cells+' cells at '+x+', '+z);
  }
});
