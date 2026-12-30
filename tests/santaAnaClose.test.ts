import { plotsOf } from '../lib/town/plots.ts';
import type { Town } from '../lib/town/city.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { santaAnaClose } from '../lib/town/monuments/santaAnaClose.ts';
import { santaAna } from '../lib/town/monuments/modernConvents.ts';

test('Sant’Ana 1873 church niche is recessed between the two upper columns', () => {
  for (const detail of [0,1] as const) {
    const kit = new MeshKit();
    santaAna(kit, { id: 'santa-ana', kind: 'santaAna', size: [95.5,103,17],
      at: [0,0], turn: 0, from: 1610, trust: 'restored', source: 'DGEMN MMC' }, () => 0, detail, 1873);
    const mesh = kit.finish();
    const depth = (x: number, y: number) => {
      const ray = new Ray(new Vector3(1.25+x,y,2),new Vector3(0,0,-1));
      const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
      let front = -Infinity;
      for (const g of mesh.values()) {
        const p = g.getAttribute('position');
        for (let i=0; i<p.count; i+=3)
          if (ray.intersectTriangle(a.fromBufferAttribute(p,i),b.fromBufferAttribute(p,i+1),
            c.fromBufferAttribute(p,i+2),false,hit)) front = Math.max(front,hit.z);
      }
      return front;
    };
    for (const axis of [0, 46.5 - 75.7]) {
      assert.ok(Math.abs(depth(axis,7.3)-0.04) < 0.001);
      assert.ok(depth(axis,8.31) > 0.4);
      for (const x of [-0.72,0.72]) assert.ok(depth(axis+x,7.3) > 0.54);
    }
    const glass = mesh.get('glass')!.getAttribute('position');
    const bays = new Set<number>();
    for (let i=0; i<glass.count; i++) {
      const u = 47.75 - glass.getX(i);
      if (u < 64 || Math.abs(glass.getZ(i)) > 0.3 || glass.getY(i) < 6) continue;
      const offset = [-8.2,-3.4,3.4,8.2].find(x => Math.abs(u-75.7-x) < 0.65);
      assert.ok(offset !== undefined);
      bays.add(offset);
    }
    assert.equal(bays.size,4);
  }
});

test('Sant’Ana 1873 has a covered passage to the open second court and its tank', () => {
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    santaAna(kit, { id: 'santa-ana', kind: 'santaAna', size: [95.5,103,17],
      at: [0,0], turn: 0, from: 1610, trust: 'restored', source: 'Goullart' }, () => 0, detail, 1873);
    const mesh = kit.finish();
    const blocked = (u: number, height: number, start = 30, end = 44) => {
      const ray = new Ray(new Vector3(47.75-u, height, -start), new Vector3(0,0,-1));
      const a = new Vector3(), b = new Vector3(), c = new Vector3(), hit = new Vector3();
      for (const g of mesh.values()) {
        const p = g.getAttribute('position');
        for (let i=0; i<p.count; i+=3) {
          if (ray.intersectTriangle(a.fromBufferAttribute(p,i), b.fromBufferAttribute(p,i+1),
            c.fromBufferAttribute(p,i+2), false, hit) && hit.z >= -end) return true;
        }
      }
      return false;
    };
    for (const u of [76.1,77.3,78.5]) assert.ok(!blocked(u, 1.65));
    for (const u of [75.8,78.8]) assert.ok(blocked(u, 1.65));
    assert.ok(blocked(77.3, 3.5));
    for (const u of [72.8,75.7,78.6]) assert.ok(!blocked(u,1.65,0.2,7));
    for (const u of [72.6,78.8]) assert.ok(blocked(u,1.65,0.2,7));
    assert.ok(blocked(75.7,4.5,0.2,7));
    assert.ok(blocked(75.7,1.65,-0.5,0.2));
    let rim = false, pool = false, serviceDoor = false;
    const groundWindows = [56.93, 63.36, 67.93, 72.13];
    const seen = new Set<number>();
    const doorways = [68.625, 72.875, 87.5];
    const eastWindows = new Set<number>();
    const seenDoors = new Set<number>();
    const entryDoors = new Set<number>();
    for (const [material, geometry] of mesh) {
      const p = geometry.getAttribute('position');
      for (let i=0; i<p.count; i++) {
        const u = 47.75 - p.getX(i), v = -p.getZ(i), y = p.getY(i);
        if (material === 'door' && Math.abs(v-6.4) < 0.3 && u > 64 && u < 87 && y < 3) {
          const axis = [68.2,84.2].find(x => Math.abs(x-u) < 0.55);
          assert.ok(axis);
          entryDoors.add(axis);
        }
        if (Math.abs(v-43.5) < 0.3 && u > 78.6 && y < 3 && material === 'glass') {
          const axis = [83.1, 90.3].find(x => Math.abs(x-u) < 0.55);
          assert.ok(axis, `unplaced east window at ${u}`);
          eastWindows.add(axis);
        }
        if (Math.abs(v-43.5) < 0.3 && ((u > 66.5 && u < 75) || Math.abs(u-87.5) < 1) && y < 3) {
          assert.notEqual(material, 'glass');
          if (material === 'door') {
            const axis = doorways.find(x => Math.abs(x-u) < 0.6);
            assert.ok(axis);
            seenDoors.add(axis);
          }
        }
        if (material === 'glass' && Math.abs(u-62) < 0.3 && v > 53.5 && v < 78 && y < 3) {
          const center = groundWindows.find(axis => Math.abs(v-axis) < 0.45);
          assert.ok(center, `unplaced west window at ${v}`);
          seen.add(center);
        }
        if (Math.abs(u-62) < 0.3 && v > 59 && v < 62 && y < 3) {
          if (material === 'door') serviceDoor = true;
          assert.notEqual(material, 'glass');
        }
        if (Math.abs(u-62) < 0.3 && v > 78 && v < 88) assert.notEqual(material, 'glass');
        if (u > 87 && v > 44 && v < 77) {
          assert.ok(y < 3.6, 'a wing obstructs the east side');
          if (material === 'water') {
            assert.ok(u > 91 && u < 94.6 && v > 56 && v < 59, 'tank sits north of mid-court');
            pool = true;
          }
          if (material === 'stone' && u > 91 && u < 94.7 && v > 55.7 && v < 59.3 && y > 0.8) rim = true;
        }
      }
    }
    assert.ok(serviceDoor);
    assert.equal(entryDoors.size, 2);
    assert.equal(seenDoors.size, doorways.length);
    if (detail < 2) assert.equal(eastWindows.size, 2);
    if (detail < 2) assert.equal(seen.size, groundWindows.length);
    assert.equal(pool, detail < 2);
    assert.equal(rim, detail < 2);
  }
});

test('Sant’Ana enclosure follows the falling street and the incision stays inside the wall', () => {
  const ground = (x: number, z: number) => 90 + (x-510)*0.02 - (z-550)*0.05;
  const trace = [[501.6,498], [515.7,568], [535,647.4], [556.5,647.4], [609,606.2],
    [619.5,597.4], [636.5,583.3], [639.3,546.3], [643.2,504.7], [648.32,469.34]];
  const court = [[632.88,463.43], [634.96,472.64], [668.33,465.11], [665.60,452.98]];
  const points = [...trace, ...court];
  const distance = (x: number,z: number) => Math.min(...[trace,court].flatMap(line => line.slice(1).map(([u,v],j) => {
    const [a,b] = line[j], dx = u-a, dz = v-b;
    const t = Math.max(0, Math.min(1, ((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a-dx*t, z-b-dz*t);
  })));
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    santaAnaClose(kit, ground, detail);
    const mesh = kit.finish();
    assert.equal(mesh.has('stoneDark'), detail === 0);
    const corners = new Set<number>();
    for (const [material, geometry] of mesh) {
      const p = geometry.getAttribute('position');
      for (let i=0; i<p.count; i++) {
        const x=p.getX(i), z=p.getZ(i), h=p.getY(i)-ground(x,z);
        const d=((x-501.6)*70-(z-498)*14.1)/Math.hypot(70,14.1);
        // Foot and crest are level across a section. At a mitre, compare
        // their heights with the outside corner, not the uphill inside lip.
        // A right-angle miter extends one half-width along each axis.
        const joint = points.find(([u,v]) => Math.hypot(x-u,z-v) < 0.54 * Math.SQRT2 + 0.001);
        const rise = joint ? p.getY(i)-ground(joint[0],joint[1]) : h;
        assert.ok(distance(x,z) <= 0.541 && rise >= -1.23 && rise < 2.64);
        if (material === 'wallCrest') {
          points.forEach(([u,v],j) => {
            if (Math.hypot(x-u,z-v) < 0.001) corners.add(j);
          });
        }
        if (material === 'wallRough' && h > 1) {
          const ends = [trace[0],trace[trace.length-1],court[0],court[court.length-1]];
          assert.ok(ends.some(([u,v]) => Math.hypot(x-u,z-v) < 0.55));
        }
        if (material === 'stoneDark') {
          assert.ok(Math.hypot(x-514.81,z-563.59) < 0.18);
          assert.ok(Math.abs(d-0.022) < 0.001 && h>1.17 && h<1.63);
        }
      }
    }
    assert.equal(corners.size, points.length);
  }
});


test('the 1873 return is loaded from the east even beyond the avenue', () => {
  const town = {
    houses: [], walls: [], monuments: [], year: 1873,
    streets: [{ id: 'alameda-do-jardim-botanico-1790', kind: 'road', width: 7,
      line: [[496,497], [510.3,568], [529.6,647.4]] }],
  } as unknown as Town;
  assert.deepEqual(plotsOf(town).get('0/5/5')?.lines, [0]);
  assert.deepEqual(plotsOf(town).get('0/5/4')?.lines, [0]);
  assert.deepEqual(plotsOf(town).get('0/5/3')?.lines, [0]);
  assert.equal(plotsOf(town).has('0/6/4'), false);
  assert.equal(plotsOf({ ...town, year: 1777 }).has('0/5/5'), false);
});
