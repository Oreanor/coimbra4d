import { readFileSync } from 'node:fs';
import { Ray, Triangle, Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import { inRing } from '../src/geometry/planar.ts';
import { footOf } from '../scripts/town/widths.mjs';
import { toLngLat } from '../lib/town/coordinates.ts';
import { Solids } from '../lib/town/solids.ts';
import { unpack } from '../lib/town/unpack.ts';
import { buildWall } from '../lib/town/walls.ts';
import { saoPedro } from '../lib/town/monuments/saoPedro.ts';
import { GATE_AXIS, layWing } from '../lib/town/monuments/palaceLines.ts';
import { pedroBase, pedroStep, pedroUp, portalStatues } from '../lib/town/monuments/portalSites.ts';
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
    assert.ok(points.every(p => p.z > -21 || Math.abs(p.x - .05) > 10.4));
  }
});

test('the Paço court and the walk under the iron transom are open, its walls still block the eye', async () => {
  const t = await town('today'), gate = t.monuments.find(m => m.id === 'porta-ferrea')!;
  const solids = new Solids(t);
  const position = (x: number, z: number) => {
    const p = new Vector3(x, 0, z).applyMatrix4(frameOf(gate.at, gate.turn, gate.floor));
    return toLngLat(p.x, p.z);
  };
  // The passage runs square to the two fronts, a little aslant to this frame (dossiers/porta-ferrea-size.md).
  const along = (z: number) => z > -13 ? (GATE_AXIS.court - GATE_AXIS.street) * z / 13 : GATE_AXIS.street - GATE_AXIS.court;
  for (let z = -31; z <= 0; z++) {
    assert.equal(solids.blocked(position(along(z), z), gate.floor + 1.7, flat), false, 'at ' + z);
    assert.equal(solids.top(position(along(z), z), flat), null);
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
    // no plot is left under the wing, by place: their seeds changed when the plots after 1500 were laid out anew (ticket 1383)
    for (const [x, z] of [[190, 171], [190, 164], [198, 170]]) {
      assert.ok(inRing(x, z, it.outline!), `${x}, ${z} is of the wing`);
      assert.ok(!t.houses.some(h => inRing(x, z, footOf(h))), `${id}: a house at ${x}, ${z}`);
    }
    // the narrow plot beside it stands till the town plan of 1934, which draws one house over it (place 519, ticket 1073)
    if (id !== 'y1934') assert.ok(t.houses.some(h => inRing(190, 176, footOf(h))), 'the plot beside the wing');
    else assert.ok(t.houses.some(h => h.outline && inRing(190.5, 176.6, h.outline)), 'the house of place 519');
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
    // along the street of that year: the town plan of 1934 has it some 6 m further west, with the house of place 519 on the line of before (ticket 1383)
    const way = t.streets.filter(w => w.id?.startsWith('rua-dos-militares'));
    assert.equal(way.length, 1, id + ': one Rua dos Militares');
    for (let z = 159; z <= 172; z++) {
      const k = way[0].line.findIndex((p, i, l) => i > 0 && l[i - 1][1] <= z && p[1] >= z), [[ax, az], [bx, bz]] = way[0].line.slice(k - 1, k + 1);
      assert.equal(solids.blocked(toLngLat(ax + (bx - ax) * (z - az) / (bz - az), z), 105, flat), false, id + ' Rua dos Militares ' + z);
    }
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
    const crest = stone.filter(p => p.y > 12.6 && (Math.abs(p.x) < .4 || Math.abs(p.x - GATE_AXIS.street + GATE_AXIS.court) < .4));
    assert.ok(crest.some(p => p.z > layWing(45.4, -82.5)[0] - 44.9) && crest.some(p => p.z < layWing(32.4, GATE_AXIS.court)[0] - 45.9));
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
      // on the fronts as they stand, a little askew (dossier palace-lines.md)
      const expected = gate ? piece.id.includes('court') ? new Vector3(GATE_AXIS.street - GATE_AXIS.court, 0, layWing(32.4, GATE_AXIS.court)[0] - 45.4) : new Vector3(0, 0, layWing(45.4, -82.5)[0] - 45.4)
        : new Vector3(layWing(32.4, -35.8)[0] + 11.8, 0, -38.4);
      assert.ok(hostPosition.distanceTo(expected) < .001, piece.id);
      assert.equal(piece.look?.open, true);
      assert.equal(piece.look?.pad, false);
    }
  }
});

test('the twelve portal statues stand on their feet, close all round and keep to their places', async () => {
  const t = await town('today');
  // the crown of each recess, and the capital above the supporting pair
  const under: Record<string, number> = { law: 5.2, medicine: 5.2, theology: 5.2, canons: 5.2, dinis: 9.97, joao: 9.97 };
  for (const [id, { y, height }] of Object.entries(portalStatues)) {
    const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
    MONUMENTS[m.kind](kit, m, flat, 0, t.year);
    const p = kit.finish().get('stone')!.getAttribute('position');
    const at = Array.from({ length: p.count }, (_, i) => new Vector3().fromBufferAttribute(p, i));
    const low = Math.min(...at.map(v => v.y)), top = Math.max(...at.map(v => v.y));
    assert.ok(Math.abs(low - y) < .025, id + ' foot ' + (low - y));
    assert.ok(top > y + height - .05 && top <= y + height + .005, id + ' top ' + (top - y));
    const crown = under[id.replace('ferrea-', '')];
    if (crown) assert.ok(top < crown - .1, id);
    if (id.includes('support')) {
      const cushion = Math.max(...at.filter(v => v.z < .46).map(v => v.y)), capital = pedroUp(pedroBase + 3.84 * pedroStep);
      assert.ok(cushion > capital - .03 && cushion < capital + .03, id + ' ' + (cushion - capital));
    }
    // Each edge belongs to two faces: no torn hem and no open back. Only the soles may be open.
    const key = (v: Vector3) => [v.x, v.y, v.z].map(c => Math.round(c * 2000)).join();
    const edges = new Map<string, { n: number; y: number }>();
    for (let i = 0; i < at.length; i += 3) {
      const k = [0, 1, 2].map(j => key(at[i + j]));
      if (new Set(k).size < 3) continue;
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        const e = k[a] < k[b] ? k[a] + '/' + k[b] : k[b] + '/' + k[a], old = edges.get(e);
        if (old) old.n++; else edges.set(e, { n: 1, y: Math.max(at[i + a].y, at[i + b].y) });
      }
    }
    const torn = [...edges.values()].filter(e => e.n === 1 && e.y > y + .02);
    assert.ok(torn.length < 6, id + ' open edges ' + torn.length);
  }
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
