import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import { Vector3 } from 'three';
import { fileURLToPath } from 'node:url';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { bridgeKind } from '../lib/town/ways.ts';
import { subRipasLower } from '../lib/town/monuments/subRipas.ts';
import { towerHouse } from '../lib/town/monuments/medievalSmall.ts';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import type { Town, Wall } from '../lib/town/city.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { buildWall, pathOf } from '../lib/town/walls.ts';
import { castleKeep } from '../lib/town/monuments/medievalCastle.ts';
import { VOLUMES } from '../lib/town/monuments/medievalVolumes.ts';
import { alcacova, alcacovaPlan } from '../lib/town/monuments/medievalPalace.ts';

function snapshot(name: string): Town {
  return JSON.parse(gunzipSync(readFileSync(new URL('../public/' + name + '/town.json.gz', import.meta.url))).toString());
}
const town = snapshot('y1500');
const flat = () => 0;
const close = (x: number, y: number) => Math.abs(x - y) < 0.0001;
const wall = (id: string, scene = town) => scene.walls.find(w => w.id === id)!;
function draw(w: Wall, detail: 0 | 1 | 2 = 0, year = 1500) {
  const kit = new MeshKit();
  buildWall(kit, w, flat, detail, year);
  return kit.finish();
}

test('the inner court keeps its high parapet and small merlons, including the gate and turret', () => {
  for (const id of ['castle-yard-south', 'castle-yard-west']) {
    for (const detail of [0, 1, 2] as const) {
      const parts = draw(wall(id), detail);
      const positions = parts.get('stoneOld')!.getAttribute('position');
      const heights = Array.from({length: positions.count}, (_, i) => positions.getY(i));
      assert.ok(close(Math.max(...heights), 116.1 + 1.44 + 0.63 * (detail === 2 ? 0.6 : 1)), id);
      if (detail === 2) continue;
      assert.ok(heights.some(y => close(y, 117.54)));
      if (id === 'castle-yard-south') assert.ok(heights.some(y => close(y, 116.82)));
    }
  }
  // With the ground and the corners out of the way, 11.70 m takes ten teeth.
  const straight = { ...wall('castle-yard-south'), line: [[0, 0], [10.5, 0]] } as Wall;
  const pos = draw(straight).get('stoneOld')!.getAttribute('position');
  const xs = new Set<number>();
  for (let i=0; i<pos.count; i++) if (close(pos.getY(i), 118.17)) xs.add(Math.round(pos.getX(i) * 1000));
  // A level breast and its merlons should meet edge to edge, without coplanar faces.
  for (let i = 0; i < pos.count; i += 3) {
    const ys = [0, 1, 2].map(j => pos.getY(i + j));
    if (ys.some(y => close(y, 118.17))) assert.ok(Math.min(...ys) >= 117.539);
  }
  const edges = [...xs].sort((a,b) => a-b);
  assert.equal(edges.length, 20);
  for (let i=1; i<edges.length; i++) assert.equal(edges[i] - edges[i-1], i%2 ? 630 : 540);
  const early = { ...straight, id: 'castle-yard-south-early' };
  const old = draw(early, 0, 1185).get('stoneOld')!.getAttribute('position');
  assert.ok(close(Math.max(...Array.from({ length: old.count }, (_, i) => old.getY(i))), 117.65));
});

test('the keep still has a high door and a level roof, with its own 1.06 m teeth', () => {
  const keep = town.monuments.find(m => m.id === 'castle-keep')!;
  const kit = new MeshKit();
  castleKeep(kit, keep, flat, 0, 1500);
  const stone = kit.finish().get('stone')!.getAttribute('position');
  const ys = Array.from({ length: stone.count }, (_, i) => stone.getY(i));
  for (const height of [11.9, 19.30, 20.59, 21.65]) assert.ok(ys.some(y => close(y, height)), String(height));
});

test('Belcouce has rubble faces with dressed quoins before and after the truncation', () => {
  for (const scene of [town, snapshot('y1660')]) {
    const gate = wall('porta-de-belcouce', scene);
    const tower = gate.towers.find(t => t.id === 'belcouce')!;
    const bare = { ...gate, gates: [], towers: [] };
    const isolated = (id: string) => draw({ ...bare, towers: [{ ...tower, id }] }, 0, scene.year);
    const base = draw(bare, 0, scene.year), five = isolated('belcouce');
    const count = (mesh: typeof five, name: string) => mesh.get(name)?.getAttribute('position').count ?? 0;
    assert.ok(count(five, 'wallRough') > count(base, 'wallRough'));
    assert.ok(count(five, 'wallQuoin') > count(base, 'wallQuoin') + 100);
    assert.equal(count(five, 'wallDressed'), count(base, 'wallDressed'));
    assert.ok(count(isolated('belcouce-square'), 'wallDressed') > 0);
  }
});

test('the Alcáçova south pair follows the period plans at all three distances', () => {
  for (const scene of [snapshot('qulumriya'), snapshot('kingdom'), town]) {
    const m = scene.monuments.find(m => m.id === 'alcacova')!;
    const early = scene.year === 1000, plan = alcacovaPlan(scene.year);
    assert.equal(plan.rounds.length, early ? 12 : 10);
    assert.equal(plan.squares.length, early ? 0 : 2);
    const [fx, fz] = VOLUMES.alcacova.front;
    // Inspect the geometry in the gate frame. The marker is far away so within() uses the volume definition.
    for (const detail of [0, 1, 2] as const) {
      const kit = new MeshKit();
      alcacova(kit, { ...m, at: [1000, 1000] }, flat, detail, scene.year);
      const parts = kit.finish();
      assert.equal(parts.has('wallRough'), !early);
      for (const z of [-55, -26.4]) {
        const normals = new Set<number>();
        const center = early ? plan.rounds[z === -55 ? 10 : 11].z : z;
        for (const geo of parts.values()) {
          const p = geo.getAttribute('position'), n = geo.getAttribute('normal');
          for (let i=0; i<p.count; i++) {
            // No curtain merlon may project through either platform.
            const x = p.getX(i) + fx, localZ = p.getZ(i) + fz;
            if (detail < 2 && Math.abs(localZ - center) < 1.4) {
              const [west, east] = [plan.perimeter[3], plan.perimeter[0]];
              const axis = west[0] + (east[0] - west[0]) * (localZ - west[1]) / (east[1] - west[1]);
              if (close(x, axis)) assert.ok(p.getY(i) <= 6.501);
            }
            if (x > -43.7 || Math.abs(localZ - z) > 3 || Math.abs(n.getY(i)) > .25) continue;
            normals.add(Math.round(n.getZ(i)*10));
          }
        }
        assert.ok(early ? normals.size >= 3 : normals.size > 0 && normals.size <= 3,
          scene.year + '/' + detail + ' south at ' + z + ' normals ' + [...normals]);
      }
    }
  }
});

test('the gate of the outer court has the two solid, individually surveyed turrets', () => {
  const survey = JSON.parse(readFileSync(new URL('../sites/coimbra-timeline/castle/survey.json', import.meta.url), 'utf8'));
  const rings = survey.filter((p: { part: string; thick: string }) => p.part === 'castle gate' && p.thick === 'solid');
  assert.equal(rings.length, 2);
  for (const scene of [town, snapshot('y1570'), snapshot('y1660')]) {
    const court = wall('castle-court-west', scene);
    assert.equal(court.gates[0].towers, undefined);
    assert.equal(court.gates[0].width, 2.3);
    assert.deepEqual(court.towers.map(t => t.outline), [rings[0].ring, rings[1].ring]);
    assert.ok(court.towers.every(t => t.finish === 'solid'));
    assert.equal(wall('castle-south-court', scene), undefined);
    assert.ok(wall('castle-court-south', scene));
  }
});

test('the barbican joins the existing arch on either side while keeping its passage clear', () => {
  const arch = town.monuments.find(m => m.id === 'arco-pequeno-1227')!;
  const north = wall('barbican-almedina-north'), south = wall('barbican-almedina-south');
  assert.equal(wall('barbican-calcada').trust, 'guess');
  assert.deepEqual(south.line.at(-1), wall('barbican-calcada').line[0]);
  for (const [w, k] of [[north, -1], [south, 1]] as const) {
    assert.equal(w.gates.length, 0);
    assert.ok(w.thick < wall('wall-west').thick);
    const distances = w.line.map(([, z]) => (z - arch.at[1]) * k);
    // Allow for the end of the masonry extending 0.6 m beyond each axis.
    const gap = Math.min(...distances) - 0.6;
    assert.ok(gap > 1.9 && gap <= arch.size[0] / 2);
    const parts = draw(w);
    for (const part of parts.values()) {
      const pos = part.getAttribute('position');
      for (let i=0; i<pos.count; i++) assert.ok((pos.getZ(i) - arch.at[1]) * k > 1.9);
    }
  }
  for (const scene of [snapshot('kingdom'), snapshot('y1570')]) {
    assert.ok(!scene.walls.some(w => w.id.startsWith('barbican-')));
  }
});

test('the two projections follow the laboratory wall without duplicate houses', () => {
  const early = wall('wall-north-east');
  assert.deepEqual(early.towers.map(t => t.id), ['chimico-west', 'chimico-east']);
  for (const scene of [snapshot('y1934'), snapshot('today')]) {
    const late = wall('wall-chimico', scene);
    assert.equal(late.trust, 'restored');
    assert.deepEqual(late.towers.map(t => t.outline), early.towers.map(t => t.outline));
    assert.deepEqual(late.line, early.line.slice(5, 5 + late.line.length));
    assert.ok(!scene.houses.some(h => h.seed === 1925051611 || h.seed === 1769641881));
    assert.equal(scene.houses.length, scene.houseEvidence?.length);
    for (const detail of [0, 1, 2] as const) {
      const parts = draw(late, detail, scene.year);
      const ys = new Set<number>();
      for (const part of parts.values()) {
        const pos = part.getAttribute('position');
        for (let i=0; i<pos.count; i++) ys.add(Math.round(pos.getY(i) * 100));
      }
      assert.ok(ys.has(10505) && ys.has(10290) && ys.has(10040));
    }
  }
});

test('Anto and Contenda stay on the two standing footprints as the wall gives way to houses', () => {
  const medieval = wall('wall-ripas');
  const late = snapshot('today');
  const anto = medieval.towers.find(t => t.id === 'anto')!;
  const contenda = medieval.towers.find(t => t.id === 'contenda')!;
  const house = late.monuments.find(m => m.id === 'anto')!;
  const angle = house.turn * Math.PI / 180;
  const [width, depth] = house.size;
  for (const [x, z] of anto.outline!) {
    const dx = x - house.at[0], dz = z - house.at[1];
    const u = -dx * Math.cos(angle) - dz * Math.sin(angle), v = dx * Math.sin(angle) - dz * Math.cos(angle);
    assert.ok(Math.abs(Math.abs(u) - width / 2) < 0.001);
    assert.ok(Math.min(Math.abs(v), Math.abs(v + depth)) < 0.001);
  }
  assert.ok(Math.abs(Math.hypot(anto.at[0] - contenda.at[0], anto.at[1] - contenda.at[1]) - 46.89) < 0.01);
  const palace = late.monuments.find(m => m.id === 'sub-ripas')!;
  const kit = new MeshKit();
  subRipasLower(kit, palace, flat, 0, late.year);
  const stone = kit.finish().get('wallDressed')!.getAttribute('position');
  const frame = frameOf(palace.at, palace.turn, palace.floor);
  const points = Array.from({ length: stone.count }, (_, i) => new Vector3().fromBufferAttribute(stone, i).applyMatrix4(frame));
  for (const [x,z] of contenda.outline!) {
    assert.ok(points.some(p => Math.hypot(p.x - x, p.z - z) < 0.002));
  }
  assert.deepEqual(wall('wall-anto', late).line, medieval.line.slice(-6, -1));
  assert.equal(wall('wall-ripas', snapshot('y1570')), undefined);
  assert.ok(!wall('wall-ripas', snapshot('kingdom')).towers.some(t => t.id === 'sousa'));
  assert.ok(medieval.towers.some(t => t.id === 'sousa' && t.outline?.length === 4));
});

test('the continuation skirts the Belcouce terrace and leaves the way to the bridge open', () => {
  const first = wall('barbican-calcada'), south = wall('barbican-belcouce');
  assert.deepEqual(first.line.at(-1), south.line[0]);
  assert.equal(south.trust, 'guess');
  assert.equal(south.teeth, false);
  assert.equal(south.thick, 2.5);
  assert.equal(south.towers.length, 0);
  const road = town.streets.find(s => s.id === 'couraca-da-estrela-1400')!;
  const way = pathOf(road.line);
  assert.ok(south.line.at(-1)![1] > 205);
  for (const detail of [0,1,2] as const) {
    for (const mesh of draw(south,detail).values()) {
      const p = mesh.getAttribute('position');
      for (let i=0; i<p.count; i++) {
        assert.ok(way.nearest([p.getX(i), p.getZ(i)]).away > road.width / 2);
      }
    }
  }
});

test('Anto has a distinct late street face and side entrance on the surviving wall', () => {
  for (const scene of [snapshot('y1570'), snapshot('today')]) {
    const house = scene.monuments.find(m => m.id === 'anto-old' || m.id === 'anto')!;
    const mesh = new MeshKit();
    towerHouse(mesh, house, () => 1.65, 0, scene.year);
    const parts = mesh.finish();
    const door = parts.get('door')!.getAttribute('position');
    assert.ok(parts.has('wallFoot') && parts.has('wallQuoin'));
    for (let i=0; i<door.count; i++) assert.ok(door.getZ(i) < -5.9);
    for (const p of parts.values()) assert.ok(p.getAttribute('position').array.every(Number.isFinite));
  }
});

test('the numbered return survives in 1777, with the break in the measured inner elevation', () => {
  const survey = snapshot('y1777');
  const low = wall('wall-south-west-low', survey);
  const a = wall('wall-south-west-broken', survey), b = wall('wall-south-west-broken-high', survey);
  assert.deepEqual(wall('wall-south-west').towers.map(t => t.id), ['couraca-15']);
  assert.deepEqual(low.towers[0].outline, wall('wall-south-west').towers[0].outline);
  assert.equal(low.towers[0].teeth, false);
  assert.ok(pathOf(low.line).length > 82 && pathOf(low.line).length < 92);
  const [x, z] = a.line.at(-1)!;
  assert.ok(Math.abs(Math.hypot(x - b.line[0][0], z - b.line[0][1]) - 14) < 0.6);
  assert.ok(Math.abs(pathOf(a.line).length - 20) < 1);
  assert.ok(Math.abs(pathOf(b.line).length - 33) < 1);
  assert.deepEqual(b.line.at(-1), wall('wall-trindade', survey).line.at(-1));
  assert.ok(!wall('wall-trindade', survey).teeth && !a.teeth && !b.teeth);
});

test('one lookout follows the same footprint and the two anonymous Militares towers are absent', () => {
  const base = wall('wall-south').towers.find(t => t.id === 'mirante')!;
  for (const id of ['qulumriya', 'kingdom', 'y1500', 'y1570', 'y1660', 'y1777', 'y1873', 'y1934', 'today']) {
    const scene = snapshot(id);
    const towers = scene.walls.flatMap(w => w.towers).filter(t => t.id === 'mirante');
    assert.equal(towers.length, 1, id);
    assert.deepEqual(towers[0].outline, base.outline);
    assert.equal(!!towers[0].roof, scene.year >= 1790);
    assert.ok(!scene.houses.some(h => h.seed === 774150791), id);
    for (const w of scene.walls.filter(w => /^(wall-south-east|wall-militares)/.test(w.id))) {
      assert.equal(w.towers.length, 0);
      assert.equal(w.teeth, scene.year < 1625);
    }
  }
  assert.deepEqual(wall('wall-south').line.find(p => p[0] === -41), wall('couraca-river').line[0]);
});

test('the Belcouce passage, the postern and the opening for the stairs are clear across their depth', () => {
  for (const name of ['qulumriya', 'kingdom', 'y1500', 'y1570', 'y1660', 'y1777', 'y1873', 'y1934', 'today']) {
    const scene = snapshot(name);
    const gates = scene.walls.flatMap(w => w.gates).filter(g => ['porta-da-traicao','porta-de-belcouce','quinchorro'].includes(g.id));
    const s = new Solids({ ...scene, houses: [], monuments: [] });
    assert.equal(gates.some(g => g.id === 'quinchorro'), scene.year >= 1884);
    assert.equal(scene.streets.some(r => r.id === 'escadas-do-quinchorro'), scene.year >= 1884);
    assert.equal(gates.some(g => g.id === 'porta-da-traicao'), scene.year < 1837);
    for (const g of gates) {
      const [x, z] = g.at;
      const [dx, dz] = g.id === 'porta-da-traicao' ? [0.462, 0.887] : g.id === 'quinchorro' ? [-0.49, 0.872] : [-0.9364, 0.3509];
      for (let i = -10; i <= 10; i++) {
        assert.ok(!s.blocked(toLngLat(x + i * dx / 4, z + i * dz / 4), 1.65, flat), name + ' ' + g.id + ' ' + i);
      }
      const offset = g.width / 2 + 0.35;
      assert.ok(s.blocked(toLngLat(x + dz * offset, z - dx * offset), 1.65, flat), g.id);
      if (g.id === 'porta-de-belcouce') {
        assert.equal(!!g.gatehouse, scene.year === 1500);
        assert.equal(g.arch === 'open', scene.year === 1570);
      }
    }
  }
});

test('the southern gatehouse rises above the curtain and Magne’s postern carries a single upper light', () => {
  const gate = wall('porta-de-belcouce');
  const only = { ...gate, towers: [] };
  const top = (w: Wall) => Math.max(...[...draw(w).values()].map(g => {
    g.computeBoundingBox();
    return g.boundingBox!.max.y;
  }));
  assert.ok(top(only) > top({ ...only, gates: only.gates.map(g => ({ ...g, gatehouse: undefined })) }) + 1.5);
  const late = wall('porta-da-traicao-late', snapshot('y1777'));
  assert.ok(!late.teeth && late.gates[0].arch === 'horseshoe');
  assert.ok(late.gates[0].width < 2 && late.gates[0].height < 3);
  assert.ok(draw(late, 0, 1777).has('dark'));
});

test('the Couraça connects the city to two flanking towers and leaves the old road open', () => {
  for (const id of ['kingdom', 'y1500', 'y1570', 'y1660']) {
    const scene = snapshot(id), path = scene.streets.find(s => s.id === 'couraca-water-path');
    const active = scene.year === 1500 || scene.year === 1570;
    assert.equal(!!path, active);
    assert.equal(scene.walls.filter(w => w.id.startsWith('couraca-river')).length, active ? 3 : 0);
    if (!active) continue;
    const east = wall('couraca-river', scene), west = wall('couraca-river-west', scene), gate = wall('couraca-river-gate', scene);
    assert.deepEqual(east.line.at(-1), gate.line[0]);
    assert.deepEqual(west.line[0], gate.line.at(-1));
    assert.equal(gate.towers.length, 2);
    assert.equal(gate.gates.length, 1);
    assert.ok([east, gate, west].every(w => w.towers.every(t => t.id && t.outline?.length === 4)));
    const road = scene.streets.find(s => s.id.startsWith('rua-da-alegria'))!;
    const solids = new Solids(scene);
    for (const [w, s] of [[east, road], [gate, path!], [west, road]] as const) {
      const centre = w.gates[0].at;
      if (w === west && scene.year === 1570) continue; // the new road joins the higher switchback
      const trace = pathOf(s.line), { away, s: station } = trace.nearest(centre);
      assert.ok(away < 0.3, w.id);
      for (let i = -12; i <= 12; i++) {
        const { x, z } = trace.spot(station + i / 4);
        assert.ok(!solids.blocked(toLngLat(x, z), 1.65, flat), id + ' ' + w.id + ' ' + i);
      }
    }
  }
});

test('the two later arch surrounds have solid piers but open centres', () => {
  const town = snapshot('y1777');
  for (const id of ['alegria-arch', 'bridge-gate']) {
    const m = town.monuments.find(v => v.id === id)!;
    const frame = frameOf(m.at, m.turn, m.floor), solids = new Solids(town);
    for (const x of [0, -m.size[0] / 2 + 0.5, m.size[0] / 2 - 0.5]) {
      const p = new Vector3(x, 1.65, -m.size[1] / 2).applyMatrix4(frame);
      assert.equal(solids.blocked(toLngLat(p.x, p.z), p.y, () => m.floor), x !== 0, id);
    }
  }
});

test('Portagem narrows to the Calçada without a break or a blocked passage', () => {
  for (const year of [1500, 1570, 1660, 1777, 1873]) {
    const town = snapshot('y' + year), solids = new Solids(town);
    const walls = town.walls.filter(w => w.id.startsWith('portagem-'));
    assert.equal(walls.length, year === 1500 ? 2 : 0);
    if (year === 1500) {
      const east = wall('portagem-east', town), barbican = wall('barbican-belcouce', town);
      assert.ok(pathOf(barbican.line).nearest(east.line[1]).away < barbican.thick / 2);
      assert.ok(walls.every(w => !w.teeth && !w.towers.length && w.trust === 'guess'));
    }
    const gates = town.monuments.filter(m => m.kind === 'archHouse');
    assert.equal(gates.length, year === 1873 ? 0 : 1);
    if (!gates.length) continue;
    const m = gates[0], frame = frameOf(m.at, m.turn, m.floor);
    assert.equal(m.id, year === 1500 ? 'portagem-door' : 'portagem-arch');
    const road = town.streets.find(s => s.id === 'rua-ferreira-borges-1392')!;
    const square = town.streets.find(s => s.id.startsWith('largo-da-portagem-'))!;
    const path = pathOf(road.line), { s: station, away } = path.nearest(m.at);
    assert.ok(away < .7, String(year));
    assert.ok(pathOf(square.line, true).nearest(road.line.at(-1)!).away < .1);
    for (let i = -28; i <= 20; i++) {
      const { x, z } = path.spot(station + i / 4);
      assert.ok(!solids.blocked(toLngLat(x, z), m.floor + 1.65, () => m.floor), year + ' centre ' + i);
    }
    for (const x of [-3.8, -1.6, 0, 1.6, 3.8]) {
      const p = new Vector3(x, 1.65, -m.size[1] / 2).applyMatrix4(frame);
      assert.equal(solids.blocked(toLngLat(p.x, p.z), p.y, () => m.floor), Math.abs(x) > 2.5, year + ' jamb ' + x);
    }
  }
});

test('the 1500 bridge opens into the Portagem past the end of the parapet', async () => {
  const town = snapshot('y1500'), solids = new Solids(town);
  const road = town.streets.find(s => s.id === 'ponte-afonsina')!;
  const ground = drawnGround(await groundOf(fileURLToPath(new URL('../public/y1500/dem/14', import.meta.url)), 600), 192);
  const b = bridgeKind(road).span(road, ground, town.streets);
  const west = wall('portagem-west', town), edge = pathOf(west.line);
  const at = b.path.spot(0);
  assert.ok(Math.abs(edge.nearest([at.x, at.z]).away - b.W / 2) < .6);
  for (let s = 0; s <= b.from; s += .25) {
    const {x,z} = b.path.spot(s);
    assert.ok(edge.nearest([x,z]).away > 2.5 + west.thick / 2, 'deck ' + s);
    assert.ok(!solids.blocked(toLngLat(x,z), b.deck(s) + 1.65, () => b.deck(s)), 'deck ' + s);
  }
  const route = pathOf([[at.x,at.z],[-329,182.9],[-322,184.9],[-320.3,192.4],[-305.2,193],[-304.6,186],[-303.6,175]]);
  for (let s = 0; s <= route.length; s += .2) {
    const {x,z} = route.spot(s);
    assert.ok(!solids.blocked(toLngLat(x,z), ground(x,z) + 1.65, () => ground(x,z)), 'yard ' + s);
  }
});
