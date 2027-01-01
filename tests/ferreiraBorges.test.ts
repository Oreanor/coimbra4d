import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import type { House, P } from '../lib/town/city.ts';
import { groundOf } from '../scripts/town/ground.mjs';
import { withVolumes } from '../scripts/town/volumes.mjs';
import { ferreiraBorges } from '../scripts/town/trace/ferreira-borges.mjs';
import { inside } from '../scripts/town/outlines.mjs';
import { frontOf } from '../lib/town/fronts.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';

const seeds = [881608021,790201706,1558586758,1588995515];
const all: House[] = JSON.parse(gunzipSync(readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString()).houses;
const houses = seeds.map(seed => all.find(h => h.seed === seed)!);
const faces = (h: House) => openings(new MeshKit(),h,2026);

async function surveyedHouses() {
  const ground = await groundOf('public/today/dem/14',450);
  const copy = structuredClone(all.filter(h => ferreiraBorges.has(h.seed)));
  assert.equal(copy.length,ferreiraBorges.size);
  withVolumes({year:2026,houses:copy},ground,true,new Map());
  return copy;
}

test('Ferreira Borges adjoining walls keep the exposed windows above the lower roofs', async () => {
  const copy = await surveyedHouses();
  const yard = (seed:number) => copy.find(h => h.seed === seed)!;
  assert.equal(yard(477761809).floors,1);
  assert.equal(yard(331821270).floors,2);
  assert.deepEqual(faces(yard(477761809))[4].floors.map(row => row.length),[0]);
  assert.deepEqual(faces(yard(331821270))[2].floors.map(row => row.length),[0,1]);
  const gable = faces(yard(1194707837))[0];
  assert.deepEqual(gable.floors.map(row => row.length),[0,0,1]);
  const window = gable.floors[2][0];
  assert.ok(window.u-window.half+gable.l/2 > 4.63+.15 && !window.balcony);
  const reverse = faces(yard(868588419));
  assert.ok(reverse[2].floors.every(row => !row.length));
  assert.ok(reverse[0].floors.flat().every(o => Math.abs(o.u) > 2));
  // 3313 has four floors since its top one was found to stand back from the street (ticket 1056)
  for (const [seed,top,rows] of [[630795133,38.37,[0,0,0,1]],[1010786191,38.96,[0,0,0,1,1]]] as const) {
    const h = yard(seed), rear = faces(h)[2];
    assert.deepEqual(rear.floors.map(row => row.length),rows);
    const light = rear.floors[3][0];
    assert.ok(h.floor+rear.levels[3]+light.y0 > top+.09);
    assert.ok(light.y1 > light.y0+.3);
  }
});

test('Ferreira Borges glazing follows the fitted pitches and stays inside the plots', async () => {
  const copy = await surveyedHouses();
  for (const h of copy) {
    const ring = h.outline!, roof = h.lidar?.compound;
    assert.ok(roof, String(h.seed));
    assert.deepEqual(roof.slopes,ferreiraBorges.get(h.seed)!.slopes);
    const kit = new MeshKit();
    buildHouse(kit,h,2026,0);
    const geometry = kit.finish();
    assert.ok(geometry.size > 0, String(h.seed));
    for (const part of geometry.values()) {
      assert.ok(part.getAttribute('position').array.every(Number.isFinite), String(h.seed));
      part.dispose();
    }
    for (const cap of roof.caps ?? []) {
      for (const p of cap.ring) assert.ok(inside(ring,...p), String(h.seed));
    }
    for (const {corner,across,up} of roof.panels ?? []) {
      const height = (u:number,v:number) => {
        const p:P = [corner[0]+u*across[0]+v*up[0],corner[1]+u*across[1]+v*up[1]];
        assert.ok(inside(ring,...p), String(h.seed));
        return roofHeight(roof.slopes,ring[0],p,roof.groups);
      };
      for (const end of [0,1]) {
        const midpoint = (height(0,end)+height(1,1-end))/2;
        assert.ok(Math.abs(height(.5,.5)-midpoint) < .025, String(h.seed));
      }
    }
  }
});

test('Ferreira Borges 5658 keeps the street face and omits the buried rear windows only', () => {
  const h = houses[2], neighbour = all.find(o => o.seed === 868588419)!;
  const [a,b] = neighbour.outline!;
  const [p,q] = h.outline!.slice(2);
  const x = (p[0]+q[0])/2+.035, z = (p[1]+q[1])/2;
  assert.ok(x > a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]));
  assert.deepEqual(faces(h)[2].floors.map(row => row.length),[0,0,0,0,0]);
  assert.deepEqual(faces(h)[0].floors.map(row => row.length),[2,2,2,2,2]);
  const raised = {...h, floor:46, lidar:undefined};
  assert.ok(faces(raised)[2].floors.some(row => row.length));
});

test('Ferreira Borges measured roofs retain the street bays and require the surveyed footprint', async () => {
  const ground = await groundOf('public/today/dem/14',450);
  const rows = houses.map(h => faces(h)[0].floors.map(r => r.length));
  const copy = structuredClone(houses);
  const changed = structuredClone(copy[0]);
  delete changed.lidar;
  changed.outline = changed.outline!.slice(1);
  withVolumes({year:2026,houses:[...copy,changed]},ground,true,new Map());
  assert.equal(changed.lidar,undefined);
  // The third record includes the top of its stack, 0.87 m above the tiles.
  assert.deepEqual(copy.map(h => h.lidar?.ridge),[43.48,44.31,45.85,43.34]);
  assert.deepEqual(copy.map(h => h.lidar?.compound?.panels?.length ?? 0),[0,1,3,1]);
  assert.ok(copy[2].lidar?.compound?.caps?.[0].chimney);
  assert.equal(copy[2].lidar?.compound?.caps?.[0].plane[2],45.85);
  assert.deepEqual(copy.map(h => faces(h)[0].floors.map(r => r.length)),rows);
  assert.ok(faces(copy[2])[2].floors.every(row => !row.length));
});

test('photographed fronts of 2025 keep their openings on Rua Ferreira Borges', async () => {
  const copy = await surveyedHouses(), house = (seed: number) => copy.find(h => h.seed === seed)!;
  const street = (seed: number, edge?: number) => {
    const all = faces(house(seed));
    return edge == null ? all.find(f => f.floors.flat().length > 6)! : all[edge];
  };
  // 5939: the gable is drawn on its own, the street side has balconies on one floor only
  assert.equal(street(1649159905, 3).floors.flat().length, 0);
  const corner = street(1649159905, 2);
  assert.deepEqual(corner.floors.slice(-5).map(row => row.length), [4, 4, 4, 4, 4]);
  assert.deepEqual(corner.floors.slice(-4).map(row => row.filter(o => o.balcony).length), [1, 0, 0, 0]);
  // 7090 with its blue tiles stands next to it, 7160 is the rose one (street view, April 2014)
  assert.deepEqual([1750825231, 1762890226].map(seed => frontOf(house(seed), 2026)!.wall), ['azulejo', 'rose']);
  assert.deepEqual(corner.floors.slice(-4).map(row => row.every(o => !!o.rise)), [true, true, true, false]);
  // 6841 beside A Brasileira, 1373 with its seven bays
  assert.deepEqual(street(1407843994).floors.slice(1).map(row => row.length), [2, 2, 2, 2]);
  assert.deepEqual(street(1692016111).floors.slice(1).map(row => row.length), [7, 7, 7, 7, 7]);
  // 2442, 5939 and 6841 carry more than the general wall in 2026 only
  for (const seed of [1320891522, 1649159905, 1407843994]) {
    const count = (year: number, detail: 0 | 1 | 2) => {
      const kit = new MeshKit(); buildHouse(kit, house(seed), year, detail);
      let n = 0; for (const part of kit.finish().values()) { n += part.getAttribute('position').count / 3; part.dispose(); }
      return n;
    };
    const near = count(2026, 0), middle = count(2026, 1), far = count(2026, 2);
    assert.ok(near > middle && middle > far, `${seed}: ${near} ${middle} ${far}`);
  }
});
