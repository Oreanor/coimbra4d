import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { buildHouse, openings } from '../lib/town/houses.ts';
import { roofHeight } from '../lib/town/roofPlanes.ts';
import { inside } from '../scripts/town/outlines.mjs';
import { Solids } from '../lib/town/solids.ts';
import type { House, Town } from '../lib/town/city.ts';
import { photographed } from '../lib/town/crowns.ts';
import { canopyHeights, fitRoof, withLidar } from '../scripts/town/lidar.mjs';
import { toLngLat } from '../scripts/town/ground.mjs';
import { evidence } from '../scripts/town/trace/yard-cover.mjs';
import { tracedRoof } from '../scripts/town/volumes.mjs';
import { todayOutlines } from '../scripts/town/seen.mjs';
import { outlineSeed } from '../scripts/town/plots.mjs';

const file = process.env.PUB ?? fileURLToPath(new URL('../public/', import.meta.url));
const town: Town = JSON.parse(gunzipSync(readFileSync(file + '/today/town.json.gz')).toString());
const example: House = {
  at: [0,-5], turn: 0, w: 12, d: 10, floor: 20, foot: 20, floors: 2, seed: 777, kind: 'house',
  outline: [[6,-5],[-6,-5],[-6,5],[6,5]]
};

test('a sparse roof, a hill above the returns, and an incompatible observed count abstain', () => {
  const values: [number, number, number, number, number, number] = [777, 60, 95, 31.7, 32, 32.1];
  assert.equal(fitRoof(example, [777, 4, 95, 31, 32, 33], false), null);
  assert.equal(fitRoof(example, [777, 95, 45, 31, 32, 33], false), null);
  assert.equal(fitRoof({ ...example, land: [13] }, values, false), null);
  assert.equal(fitRoof(example, values, true), null);
  assert.deepEqual(fitRoof(example, values, false), { eaves: 32, ridge: 32, floors: 4 });
  assert.equal(fitRoof({ ...example, built: 1850, floors: 6 }, values, false), null);
  assert.equal(fitRoof({ ...example, built: 1960, w: 5, floors: 1 }, [777, 60, 95, 25, 25.6, 26], false)?.floors, 1);
  assert.equal(withLidar({ year: 1934, houses: [example] }).houses[0].lidar, undefined);
});

test('the measured eaves and ridge are used by every mesh and the collision volume', () => {
  const h: House = { ...example, lidar: { eaves: 26.4, ridge: 28.1 } };
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    buildHouse(kit, h, 2026, detail);
    const roofs = [...kit.finish()].filter(([name]) => name.startsWith('tile'));
    assert.ok(roofs.length);
    const y = roofs.flatMap(([,mesh]) => {
      // The close view also uses roof tiles on horizontal chimney caps.
      const p = mesh.getAttribute('position'), n = mesh.getAttribute('normal');
      return Array.from({ length: p.count }, (_,i) => i)
        .filter(i => n.getY(i) > 0.8 && n.getY(i) < 0.999)
        .map(i => p.getY(i));
    });
    assert.ok(Math.abs(Math.max(...y) - 28.1) < 0.2);
    assert.ok(Math.abs(Math.min(...y) - 26.4) < 0.35);
  }
  const solids = new Solids({ houses: [h], monuments: [], walls: [] });
  assert.equal(solids.met(0,0,26), h);
  assert.equal(solids.met(0,0,29), undefined);
  assert.equal(solids.top(toLngLat([0,0]) as [number, number], () => 20), 29.6);
});

test('the raised courtyard has a floor with clear air above it', () => {
  const h = town.houses.find(h => h.seed === 560957164)!;
  assert.equal(h.courts?.deck, 48.2);
  const solids = new Solids({ houses: [h], monuments: [], walls: [] });
  const point = toLngLat([1815,955]) as [number,number];
  assert.equal(solids.top(point, () => 43), 48.2);
  assert.equal(solids.blocked(point, 47, () => 43), true);
  assert.equal(solids.blocked(point, 49, () => 43), false);
  const kit = new MeshKit();
  buildHouse(kit, h, 2026, 2);
  const stone = kit.finish().get('stone')!.getAttribute('position');
  assert.ok(stone.count >= 9);
  for (let i=0; i<stone.count; i++) assert.ok(Math.abs(stone.getY(i)-48.2) < .001);
});

test('heights of individual trees are tied to the photo and to today only', () => {
  const heights = canopyHeights(2026)!;
  assert.ok(heights.size > 50000);
  assert.equal(canopyHeights(1934), undefined);
  const photo = { reach: 1850, at: [4220,9635,21], heights };
  assert.ok(heights.get(4220*100000+9635) > 3);
  assert.equal(photographed(photo, [], [], 2026, 1850).trees[0].lidar, true);
  assert.equal(photographed(photo, [], [], 1934, 1850).trees[0].lidar, undefined);
  assert.equal(evidence(1,0,0,1), 1);
  assert.equal(evidence(1,1,0,2), 0);
  assert.equal(evidence(1,1,0,-1), 0);
  assert.equal(evidence(1,-1,0,1), 0);
  assert.equal(evidence(1,1,0,0), 1);
});

test('Corpo de Deus and Visconde da Luz keep street openings under the surveyed roofs', () => {
  const [corner, luz, narrow] = [438787965, 1593775664, 613635885].map(seed =>
    town.houses.find(h => h.seed === seed)!);
  for (const [h, counts] of [[corner, [0,4,4,4]], [luz, [2,1,3,3,3]], [narrow, [3,2,2,2]]] as const) {
    assert.equal(h.lidar, undefined);
    assert.equal(h.floors, counts.length);
    const front = openings(new MeshKit(), h, 2026)[0];
    assert.deepEqual(front.floors.map(row => row.length), counts);
  }
  assert.equal(corner.front?.profile?.measured?.roof.slopes.length, 3);
  assert.equal(corner.front?.yardGate?.corner, 1);
  assert.ok(!openings(new MeshKit(), corner, 2026)[1].floors[0].some(o => o.pane === 'shop'));
  const doors = openings(new MeshKit(), narrow, 2026)[0].floors[0];
  assert.deepEqual(doors.map(o => !!o.fanlight), [true, false, false]);
  const glass = openings(new MeshKit(), luz, 2026)[0].floors[1][0];
  assert.equal(glass.curtain?.panes, 3);
  assert.ok(glass.y1 - glass.y0 < 2.65);
  assert.equal(corner.front?.profile?.measured?.roof.panels?.[0].count, 6);
  assert.equal(narrow.front?.profile?.measured?.roof.slopes.length, 2);
  const parts = luz.front!.profile!.parts!;
  assert.equal(parts[1].panels?.[0].kind, 'skylight');
  assert.deepEqual(parts.map(p => [p.eaves, p.ridge]), [
    [38.95,40.09], [41.63,43.4], [35.23,35.76], [32.51,33.36], [40.09,40.85]
  ]);
  // DGT returns on opposite sides of the rear edge are only 6 cm apart in plan.
  // Check both surfaces, including two lower returns from the denser survey level.
  for (const [x,z,y] of [
    [-302.022,-97.875,33.32], [-301.972,-97.915,41.77],
    [-302.151,-97.644,33.26], [-301.970,-97.384,33.23],
    [-301.941,-97.474,41.75], [-302.838,-100.027,40.13]
  ]) {
    const wings = parts.filter(p => inside(p.ring,x,z));
    assert.equal(wings.length,1);
    const { planes, ring } = wings[0];
    assert.ok(Math.abs(roofHeight(planes!,ring[0],[x,z])-y) < .1);
  }
  // Each annex closes the original footprint, with no courtyard overlap.
  const area = (ring: readonly (readonly [number, number])[]) =>
    ring.reduce((sum,[x,z],i) => {
      const [u,v] = ring[(i+1)%ring.length];
      return sum + (u*z-x*v)/2;
    },0);
  assert.ok(parts.every(p => area(p.ring)>0 && p.ring.length === p.edges.length));
  assert.ok(Math.abs(parts.reduce((sum,p) => sum+area(p.ring),0)-area(luz.outline!)) < .001);
});

test('the baked survey preserves documented floor counts and bespoke houses', () => {
  const known = new Map(todayOutlines().filter(o => o.sure).map(o => [outlineSeed(o.m), o.floors]));
  const fitted = town.houses.filter(h => h.lidar);
  // A house whose front has been written down keeps its survey in the profile of that front.
  // `parts` are left out: they do not always come from the laser.
  const measured = town.houses.filter(h => h.lidar || h.front?.profile?.measured || (h.front?.profile?.eaves ?? 0) > 0); // (a front drawn by hand has the two heights of the survey, its planes are in its own module)
  assert.ok(measured.length > 9400, String(measured.length));
  for (const h of fitted) {
    const { eaves, ridge, previous } = h.lidar!;
    assert.ok(ridge >= eaves && eaves >= h.floor + 2.45 * h.floors);
    if (previous != null && known.has(h.seed)) {
      // Only a documented trace may supersede an earlier census count.
      const trace = tracedRoof(h.seed);
      assert.ok(trace && 'floors' in trace && trace.floors, String(h.seed));
      assert.deepEqual(h.outline, trace.outline);
      assert.deepEqual(h.lidar?.compound?.slopes, trace.slopes);
      assert.equal(h.floors, trace.floors);
      assert.equal(previous, known.get(h.seed));
    }
    assert.equal(h.front, undefined);
  }
});
