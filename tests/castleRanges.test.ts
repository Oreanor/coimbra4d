import { readFileSync } from 'node:fs';
import { Ray, Triangle, Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { unpack } from '../lib/town/unpack.ts';
import { buildWall } from '../lib/town/walls.ts';
import { saoPedro } from '../lib/town/monuments/saoPedro.ts';
import { royalStaff } from '../lib/town/monuments/portalFigures.ts';
import { supportPose } from '../lib/town/monuments/portalPose.ts';
import { portalStatues } from '../lib/town/monuments/portalSites.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { Builder, plotsOf, whole } from '../lib/town/squares.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
const flat = () => 0;

function glass(kit: MeshKit) {
  const pos = kit.finish().get('glass')!.getAttribute('position');
  return Array.from({ length: pos.count }, (_, i) => new Vector3().fromBufferAttribute(pos, i));
}

test('São Pedro has eleven upper street axes, twenty-five towards the court and six on the pavilion', () => {
  for (const detail of [0, 1] as const) {
    const kit = new MeshKit();
    saoPedro(kit, flat, flat, detail, 2026);
    const points = glass(kit);
    const edges = (x: number, y: number, z0: number, z1: number) => new Set(points.filter(p =>
      Math.abs(p.x - x) < .3 && Math.abs(p.y - y) < .02 && p.z > z0 && p.z < z1).map(p => p.z)).size;
    assert.equal(edges(45.9, 8.17, -77.4, 2.6), 22);
    assert.equal(edges(32.4, 7.5, -77.4, 2.6), 50);
    assert.equal(edges(32.4, 3.88, -77.4, 2.6), 46);
    assert.equal(edges(47.4, 7.5, -114, -87.6), 12);
  }
});

test('Mathematics keeps the portal free, three narrow lights on the east and a blank west end', async () => {
  const t = await town('today'), it = t.monuments.find(m => m.id === 'mathematics')!;
  for (const detail of [0, 1] as const) {
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, flat, detail, 2026);
    const points = glass(kit);
    const axes = (y: number) => new Set(points.filter(p => p.z > -.4 && Math.abs(p.y - y) < .02).map(p => p.x));
    assert.equal(axes(22.2).size, 64);
    assert.deepEqual(axes(13.13), axes(22.2));
    assert.equal(axes(4).size, 48);
    assert.equal(new Set(points.filter(p => p.x < -31 && Math.abs(p.y - 22.2) < .02).map(p => p.z)).size, 6);
    const west = points.filter(p => p.x > it.size[0] / 2 - .4 && p.z > -it.size[1] + .4 && p.z < -.4);
    assert.equal(west.length, 0);
    assert.ok(points.every(p => p.z > -21 || Math.abs(p.x - 1.5) > 10.25));
  }
});

test('the Paço court and the walk under the iron transom are open, its walls still block the eye', async () => {
  const t = await town('today'), gate = t.monuments.find(m => m.id === 'porta-ferrea')!;
  const solids = new Solids(t);
  const position = (x: number, z: number) => {
    const p = new Vector3(x, 0, z).applyMatrix4(frameOf(gate.at, gate.turn, gate.floor));
    return toLngLat(p.x, p.z);
  };
  for (let z = -31; z <= 0; z++) {
    assert.equal(solids.blocked(position(0, z), gate.floor + 1.7, flat), false, 'at ' + z);
    assert.equal(solids.top(position(0, z), flat), null);
  }
  assert.ok(solids.blocked(position(3, -5), gate.floor + 1.7, flat));
  assert.ok(solids.blocked(position(0, -5), gate.floor + 5, flat));
  assert.ok(solids.verticalStop(position(0, -5), gate.floor + 1, gate.floor + 10, flat) < gate.floor + 4.1);
});

test('the 1570 and 1660 palace keeps a low river parapet even at a distance', async () => {
  for (const id of ['y1570', 'y1660']) {
    const t = await town(id), it = t.monuments.find(m => m.id === 'manuel-palace')!;
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      MONUMENTS[it.kind](kit, it, flat, detail, t.year);
      const heights: number[] = [];
      for (const geom of kit.finish().values()) {
        const p = geom.getAttribute('position');
        for (let i = 0; i < p.count; i++) {
          if (p.getX(i) < -33 && p.getZ(i) < -19 && p.getZ(i) > -64) heights.push(p.getY(i));
        }
      }
      const highest = Math.max(...heights);
      assert.ok(highest > 1 && highest < 1.5, id + ' detail ' + detail + ': ' + highest);
    }
  }
});

test('the garden range has nine upper axes in 1777, thirteen in 1934 and an open view over the wall', async () => {
  for (const id of ['y1777', 'y1934']) {
    const t = await town(id), it = t.monuments.find(m => m.id === 'militares')!;
    const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => -3, 0, t.year);
    const upper = glass(kit).filter(p => p.z < -11.8 && p.y > 5 && p.y < 6);
    assert.equal(new Set(upper.map(p => p.x)).size, (id === 'y1777' ? 9 : 13) * 2);
    const w = t.walls.find(w => w.id === 'wall-militares')!;
    const solids = new Solids({ houses: [], walls: [w], monuments: [] });
    const at = toLngLat(...w.line[2]);
    assert.ok(solids.blocked(at, 97, flat));
    assert.ok(!solids.blocked(at, 100, flat));
  }
});

test('Militares replaces the two generated plots, with an open gallery and a clear street', async () => {
  for (const id of ['y1660', 'y1777', 'y1873', 'y1934']) {
    const t = await town(id), it = t.monuments.find(m => m.id === 'militares-side')!;
    assert.equal(it.site, 'militares');
    assert.equal(it.outline?.length, 4);
    assert.equal(t.houses.length, t.houseEvidence?.length);
    assert.ok(!t.houses.some(h => h.seed === 1576089662 || h.seed === 592126287));
    assert.ok(t.houses.some(h => h.seed === 1284855956));
    const solids = new Solids(t), matrix = frameOf(it.at, it.turn, it.floor);
    const hits = (x: number, z: number, y = 5.2) => {
      const p = new Vector3(x, y, z).applyMatrix4(matrix);
      return solids.blocked(toLngLat(p.x, p.z), p.y, flat);
    };
    for (const z of [-16.5, -13, -9.5]) {
      assert.equal(hits(-3.23, z), false, id + ' gallery ' + z);
      assert.equal(hits(-3.23, z, 7.6), true);
      assert.equal(hits(0, z), true);
    }
    assert.equal(hits(-4.3, -11.25), true);
    for (let z = 159; z <= 172; z++)
      assert.equal(solids.blocked(toLngLat(185 + (173 - z) * 2 / 41, z), 105, flat), false, id + ' Rua dos Militares ' + z);
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      MONUMENTS[it.kind](kit, it, () => 3, detail, t.year);
      const geometries = [...kit.finish().values()];
      assert.ok(geometries.every(g => g.getAttribute('position').array.every(Number.isFinite)));
      assert.ok(geometries.reduce((n, g) => n + g.getAttribute('position').count / 3, 0) <= [15000, 3000, 300][detail]);
    }
  }
  for (const id of ['y1570', 'today']) assert.ok(!(await town(id)).monuments.some(m => m.id === 'militares-side'));
});

test('Porta Férrea has a barrel over the crossing and a sculpture above each pediment', async () => {
  const t = await town('today'), it = t.monuments.find(m => m.id === 'porta-ferrea')!;
  for (const detail of [0, 1] as const) {
    const kit = new MeshKit();
    MONUMENTS[it.kind](kit, it, flat, detail, t.year);
    const mesh = kit.finish();
    const points = (material: string) => {
      const p = mesh.get(material)!.getAttribute('position');
      return Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i));
    };
    assert.ok(points('plaster').some(p => p.y > 8 && Math.abs(p.x) < .02));
    const stone = points('stone');
    const frame = frameOf(it.at, it.turn, it.floor).invert();
    for (const id of ['ferrea-university', 'ferrea-wisdom']) {
      const m = t.monuments.find(part => part.id === id)!;
      const crestKit = new MeshKit();
      MONUMENTS[m.kind](crestKit, m, flat, detail, t.year);
      const to = frameOf(m.at, m.turn, m.floor);
      for (const g of crestKit.finish().values()) {
        const p = g.getAttribute('position');
        for (let i = 0; i < p.count; i++) stone.push(new Vector3().fromBufferAttribute(p, i).applyMatrix4(to).applyMatrix4(frame));
      }
    }
    const crest = stone.filter(p => p.y > 14 && Math.abs(p.x) < .4);
    assert.ok(crest.some(p => p.z > .5) && crest.some(p => p.z < -13.5));
  }
});

test('the two carved fronts and the relocated portal follow the dates of their hosts', async () => {
  for (const [id, n] of [['y1570', 0], ['y1660', 2], ['y1777', 2], ['y1873', 3], ['y1934', 3], ['today', 3]] as const) {
    const t = await town(id);
    const pieces = t.monuments.filter(it => it.kind === 'portalCarving');
    assert.equal(pieces.length, n, id);
    const statues = t.monuments.filter(it => it.kind === 'portalStatue');
    assert.equal(statues.length, 4 * n, id);
    assert.equal(new Set(statues.map(m => m.id)).size, statues.length);
    for (const piece of pieces) {
      const gate = piece.id.startsWith('ferrea');
      const host = t.monuments.find(m => m.id === (gate ? 'porta-ferrea' : 'university-ranges'))!;
      const hostPosition = new Vector3(piece.at[0], piece.floor, piece.at[1])
        .applyMatrix4(frameOf(host.at, host.turn, host.floor).invert());
      const expected = gate ? new Vector3(0, 0, piece.id.includes('court') ? -13 : 0) : new Vector3(44.2, 0, -38.4);
      assert.ok(hostPosition.distanceTo(expected) < .001, piece.id);
      assert.equal(piece.look?.open, true);
      assert.equal(piece.look?.pad, false);
    }
  }
});

test('the two royal sceptres have opposite inclinations, with each hand on its shaft', () => {
  // Approximate run and rise of the visible shafts on the two photographs
  // in portal-closeups. Allow for projection at the two different cameras.
  for (const [joao, run, rise] of [[true, 52, 175], [false, -68, 233]] as const) {
    const { at, grip } = royalStaff(joao);
    const foot = new Vector3(...at(0)), shaft = new Vector3(...at(1)).sub(foot);
    const palm = new Vector3(...grip).sub(foot);
    const fraction = palm.dot(shaft) / shaft.lengthSq();
    assert.ok(Math.abs(shaft.x / shaft.y - run / rise) < .04);
    assert.ok(joao ? fraction > .22 && fraction < .36 : fraction > .61 && fraction < .8);
    assert.ok(palm.distanceTo(shaft.multiplyScalar(fraction)) < 1e-8);
  }
});

test('São Pedro supports reach the side of the capital from a raised shoulder on both sides', () => {
  for (const side of [-1, 1]) {
    const { raised, low, axis } = supportPose(side);
    assert.ok(raised.shoulder[1] > low.shoulder[1]);
    assert.ok(raised.shoulder[0] * side < 0 && low.shoulder[0] * side > 0);
    for (const arm of [raised, low]) {
      const shoulder = new Vector3(...arm.shoulder), elbow = new Vector3(...arm.elbow);
      const wrist = new Vector3(...arm.wrist), hand = new Vector3(...arm.hand);
      const upper = shoulder.distanceTo(elbow), fore = elbow.distanceTo(wrist);
      assert.ok(upper > .13 && upper < .18 && fore > .65 * upper && fore < upper);
      assert.ok(hand.sub(wrist).normalize().dot(wrist.clone().sub(elbow).normalize()) > .8);
    }
    const [x, y, z] = raised.hand;
    assert.ok(y > .94 && y < .978);
    assert.ok(Math.abs(Math.hypot(x - axis, z) - .095) < .01);
    assert.ok(low.hand[1] < .54 && low.hand[2] <= .11);
  }
});

test('the guard below João’s hand projects towards the court, without a bar across the hip', async () => {
  const t = await town('today');
  const king = t.monuments.find(m => m.id === 'ferrea-joao')!;
  const { y, height, depth } = portalStatues[king.id];
  const kit = new MeshKit();
  MONUMENTS[king.kind](kit, king, flat, 0, t.year);
  const p = kit.finish().get('stone')!.getAttribute('position');
  const hip = Array.from({ length: p.count }, (_, i) =>
    new Vector3(p.getX(i), p.getY(i) - y, p.getZ(i) - depth).divideScalar(height))
    .filter(v => v.x > .125 && v.y > .463 && v.y < .552 && v.z > .091);
  assert.ok(hip.some(v => v.y > .5 && v.y < .535 && v.z > .155));
  assert.ok(hip.every(v => v.x < .184));
});

test('portal carving uses stone, outward normals and separate near meshes for the fronts and figures', async () => {
  const t = await town('today');
  for (const it of t.monuments.filter(m => m.kind === 'portalCarving' || m.kind === 'portalStatue')) {
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      MONUMENTS[it.kind](kit, it, flat, detail, t.year);
      const mesh = kit.finish();
      if (detail) { assert.equal(mesh.size, 0); continue; }
      let total = 0;
      for (const [name, g] of mesh) {
        assert.ok(PALETTE[name], it.id + ' ' + name);
        const p = g.getAttribute('position'), n = g.getAttribute('normal');
        total += p.count / 3;
        assert.ok(p.array.every(Number.isFinite) && n.array.every(Number.isFinite));
        for (let i = 0; i < p.count; i++) {
          assert.ok(Math.abs(p.getX(i)) < it.size[0] / 2);
          assert.ok(p.getZ(i) > -.02 && p.getZ(i) < it.size[1]);
          assert.ok(p.getY(i) > -.5 && p.getY(i) < it.size[2]);
          assert.ok(Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1) < .001);
        }
      }
      assert.ok(total > 0 && total <= 15000, it.id + ' ' + total);
    }
  }
});

test('the town worker keeps smooth carving normals facing out after rotating and packing each portal', async () => {
  const t = await town('today');
  for (const it of t.monuments.filter(m => m.kind === 'portalCarving' || m.kind === 'portalStatue')) {
    const isolated = { year: t.year, monuments: [it], houses: [], walls: [], streets: [] };
    const plots = plotsOf(isolated), builder = new Builder(isolated, flat, plots);
    const near = [...plots.values()].find(p => p.detail === 0)!;
    const { at, out, index } = whole(builder.build(near.key));
    const tri = new Triangle(), face = new Vector3(), normal = new Vector3();
    let smooth = 0;
    for (let i = 0; i < index.length; i += 3) {
      tri.a.fromArray(at, 3 * index[i]);
      tri.b.fromArray(at, 3 * index[i + 1]);
      tri.c.fromArray(at, 3 * index[i + 2]);
      if (tri.getArea() < .00001) continue;
      tri.getNormal(face);
      for (let j = 0; j < 3; j++) {
        normal.fromArray(out, 4 * index[i + j]).divideScalar(127);
        assert.ok(face.dot(normal) > 0, it.id + ' ' + i);
        if (normal.distanceTo(face) > .05) smooth++;
      }
    }
    assert.ok(smooth > 1000, it.id);
    assert.equal(builder.troubles.size, 0);
  }
});

test('rays pass through six embrasures, with a wider opening on the courtyard side', async () => {
  const t = await town('y1500');
  let count = 0;
  for (const wall of t.walls.filter(w => w.loops?.length)) {
    const kit = new MeshKit();
    buildWall(kit, wall, () => 104.2, 0, 1500);
    const geometry = [...kit.finish().values()];
    const along = new Vector3(wall.line[1][0] - wall.line[0][0], 0, wall.line[1][1] - wall.line[0][1]).normalize();
    const out = new Vector3(-along.z, 0, along.x).multiplyScalar(wall.side!);
    for (const [x, z] of wall.loops!) {
      const hits = (offset: number, length: number) => {
        const eye = new Vector3(x, 106, z).addScaledVector(out, -2).addScaledVector(along, offset);
        const ray = new Ray(eye, out), a = new Vector3(), b = new Vector3(), c = new Vector3(), target = new Vector3();
        for (const geo of geometry) {
          const pos = geo.getAttribute('position');
          for (let i = 0; i < pos.count; i += 3) {
            if (ray.intersectTriangle(a.fromBufferAttribute(pos, i), b.fromBufferAttribute(pos, i + 1),
              c.fromBufferAttribute(pos, i + 2), false, target) && target.distanceTo(eye) < length) return true;
          }
        }
        return false;
      };
      assert.equal(hits(0, 4), false, wall.id + ' ' + x);
      assert.equal(hits(.42, 1.18), false, 'inner reveal ' + x);
      assert.equal(hits(.42, 4), true, 'outer slit ' + x);
      count++;
    }
  }
  assert.equal(count, 6);
});
