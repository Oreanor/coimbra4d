import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { frameOf, groundFrom } from '../lib/town/build.ts';
import { cityIn, type House, type Monument, type Town as TownData } from '../lib/town/city.ts';
import type { Crew } from '../lib/town/crew.ts';
import type { Relief } from '../lib/town/relief.ts';
import { Builder, plotsOf } from '../lib/town/squares.ts';
import { FROM, SIDE, Town } from '../lib/town/Town.ts';
import { YEARS, plainIn, waterIn } from '../lib/town/years.ts';
import { standaloneUniforms } from '../src/world3d/map/simpleLit.ts';
import { SHADOW_LAYER } from '../src/world3d/map/sunShadow.ts';

const known = { trust: 'known', source: 'test' } as const;

test('a building sees the land from its own frame as it lies in the city', () => {
  const slope = (x: number, z: number) => 50 + x * 0.1 - z * 0.2;
  for (const turn of [0, 37, 90, 252, 330]) {
    const at = [-20, 35] as const, m = frameOf(at, turn, 48), seen = groundFrom(at, turn, 48, slope);
    assert.ok(Math.abs(m.determinant() - 1) < 1e-9, 'not turned inside out');
    for (const [x, z] of [[0, 0], [12, 0], [-7, -22], [3, 9]]) {
      const p = new THREE.Vector3(x, seen(x, z), z).applyMatrix4(m);
      assert.ok(Math.abs(p.y - slope(p.x, p.z)) < 1e-6, `turn ${turn}`);
    }
    // the front looks where it says: north is −z, east +x
    const out = new THREE.Vector3(0, 0, 1).transformDirection(m), a = turn * Math.PI / 180;
    assert.ok(Math.abs(out.x - Math.sin(a)) < 1e-9 && Math.abs(out.z + Math.cos(a)) < 1e-9);
  }
});

test('a volume is there in its own years and in no others', () => {
  const m = (id: string, from: number, to?: number): Monument => ({ id, kind: 'x', at: [0, 0], turn: 0, size: [10, 10, 10], from, to, ...known });
  const city = { streets: [], quarters: [], monuments: [m('palace', 1150), m('old tower', 1561, 1728), m('tower', 1733)], walls: [{ id: 'w', kind: 'town' as const, line: [[0, 0], [9, 0]] as [number, number][], height: 8, thick: 2, teeth: true, from: 1064, to: 1870, ...known,
    towers: [], gates: [{ id: 'old', at: [1, 0] as [number, number], width: 3, height: 4, arch: 'round' as const }, { id: 'new', from: 1160, at: [5, 0] as [number, number], width: 3, height: 4, arch: 'round' as const }] }] };
  const at = (year: number) => cityIn(city, year).monuments.map((it) => it.id).join();
  assert.equal(at(1000), ''); assert.equal(at(1500), 'palace'); assert.equal(at(1660), 'palace,old tower'); assert.equal(at(1728), 'palace'); assert.equal(at(1777), 'palace,tower');
  assert.deepEqual([1100, 1185].map((year) => cityIn(city, year).walls[0].gates.length), [1, 2]);
  assert.equal(cityIn(city, 1873).walls.length, 0);
});

test('the river only ever rises, and stays under its plain', () => {
  let last = -1;
  for (let year = 100; year <= 2026; year += 7) { const w = waterIn(year); assert.ok(w >= last && plainIn(year) > w + 0.4, `${year}`); last = w; }
  assert.deepEqual(YEARS.map(({ year }) => year), [100, 650, 1000, 1185, 1395, 1500, 1570, 1660, 1777, 1873, 1934, 1960, 2026]);
});

test('wherever the eye is, every house is drawn once: no hole and no two on one place', () => {
  const houses: House[] = [];
  for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) houses.push({ at: [i * 140 + 11, j * 140 + 23], turn: 90, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: (i + 8) * 100 + j + 8 });
  const data: TownData = { year: 1500, streets: [], walls: [], monuments: [], houses }, town = new Town(data, standaloneUniforms(), () => 20);
  for (let k = 0; !town.ready; k++) { assert.ok(k < 5000); town.step(20); }
  assert.deepEqual([...town.troubles], []);
  const eye = new THREE.Vector3();
  for (const [x, y, z] of [[0, 22, 0], [-900, 60, 300], [0, 700, 0], [1300, 22, -1200], [180, 300, 90]]) {
    town.choose(eye.set(x, y, z));
    // everywhere it is whole at once, and when all the near ones are made as well
    for (const all of [false, true]) {
      if (all) { while (town.busy) town.step(20); town.choose(eye); }
      const found = new Set<number>();
      for (const mesh of town.group.children as THREE.Mesh[]) {
        if (!mesh.visible) continue;
        const p = mesh.geometry.getAttribute('position'), here = new Set<number>();
        for (let v = 0; v < p.count; v++) here.add(Math.floor((p.getX(v) - 11 + 70) / 140) * 1000 + Math.floor((p.getZ(v) - 23 + 70) / 140));
        for (const h of here) found.add(h);
      }
      assert.equal(found.size, houses.length, `${x},${y},${z} ${all}`);
      // … and in one square only: none of a square and the larger one round it
      const shown = [...(town as unknown as { nodes: Map<string, { detail: number; i: number; j: number; meshes: THREE.Mesh[] | null }> }).nodes.values()].filter((n) => n.meshes?.some((m) => m.visible));
      for (const n of shown) for (const o of shown) if (o.detail > n.detail) assert.ok(n.i >> (o.detail - n.detail) !== o.i || n.j >> (o.detail - n.detail) !== o.j, 'one inside another');
    }
  }
  assert.ok(SIDE[1] === SIDE[0] * 2 && SIDE[2] === SIDE[1] * 2 && FROM[1] < FROM[2]);
  town.dispose();
});

test('every square the eye wants is made, the last few too, whichever of the workers they fall to', () => {
  const houses: House[] = [];
  for (let i = -16; i < 16; i++) for (let j = -16; j < 16; j++) houses.push({ at: [i * 60 + 5, j * 60 + 3], turn: 0, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: (i + 16) * 100 + j + 20 });
  const data: TownData = { year: 1500, streets: [], walls: [], monuments: [], houses }, ground = () => 20, builder = new Builder(data, ground, plotsOf(data)), asked: { hand: Crew['hands'][number]; key: string }[] = [];
  const crew = { hands: [{ n: 0, busy: false }, { n: 1, busy: false }], failed: null, onBuilt: () => {}, onFail: () => {}, land: () => {}, farDone: () => {}, end: () => {}, build: (hand: Crew['hands'][number], key: string) => { hand.busy = true; asked.push({ hand, key }); } } as unknown as Crew;
  /** the workers do what they are asked, now one of them sooner and now the other, until nobody asks */
  let turn = 0; const work = (town: Town) => { for (let k = 0; k < 4000 && (asked.length || town.due); k++) { const it = asked.splice(turn++ % 3 % Math.max(1, asked.length), 1)[0]; if (it) { const run = builder.build(it.key); let step = run.next(); while (!step.done) step = run.next(); it.hand.busy = false; crew.onBuilt(it.key, step.value, []); } town.step(20); } };
  const town = new Town(data, standaloneUniforms(), ground, { crew, relief: {} as Relief }), eye = new THREE.Vector3(-700, 45, 0);
  town.place(new THREE.Matrix4()); town.choose(eye); work(town); assert.ok(town.ready);
  for (let i = 0; i < 60; i++) { eye.x += 24; eye.z += Math.sin(i / 5) * 30; town.choose(eye); work(town); assert.ok(!town.busy, `left at ${eye.x}`); }
  town.dispose();
});

test('when squares come in a flight the town tells where, in the scene, and of nowhere else but where plainer ones have come back', (t) => {
  // Use the step's upload byte budget for repeatable batches. On a busy CPU
  // the wall clock can otherwise expire before the first detailed square arrives.
  t.mock.method(performance, 'now', () => 0);
  const houses: House[] = [];
  for (let i = -30; i < 30; i++) for (let j = -12; j < 12; j++) houses.push({ at: [i * 25 + 5, j * 25 + 3], turn: 0, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: (i + 30) * 100 + j + 20 });
  const town = new Town({ year: 1500, streets: [], walls: [], monuments: [], houses }, standaloneUniforms(), () => 20), matrix = new THREE.Matrix4().makeScale(1.002, 1, 1.002).setPosition(700, 0, -300), eye = new THREE.Vector3(-60, 45, -290);
  town.place(matrix); town.choose(eye);
  for (let k = 0; !town.ready; k++) { assert.ok(k < 5000); town.step(20); }
  const seen = () => new Set((town.group.children as THREE.Mesh[]).filter((m) => m.visible)); let came = 0, left = 0;
  for (let i = 0; i < 400; i++) {
    // (squares change as the eye goes on, and as what is late comes in)
    const was = seen(), late = i % 2 > 0; if (!late) eye.x += i < 300 ? 6 : -6;
    if (!(late ? town.step(4) : town.choose(eye))) { assert.deepEqual(seen(), was); continue; }
    const is = seen(), changed = [...new Set([...was, ...is])].filter((m) => was.has(m) !== is.has(m)), whose = (m: THREE.Mesh) => [...(town as unknown as { nodes: Map<string, { detail: number; i: number; j: number; meshes: THREE.Mesh[] }> }).nodes.values()].find((n) => n.meshes.includes(m))!,
      // (what is of the same ground: the finer one has come, or it has gone)
      finer = changed.filter((m) => changed.every((o) => { const a = whose(m), b = whose(o), [n, p] = a.detail < b.detail ? [a, b] : [b, a], d = p.detail - n.detail; return was.has(m) === was.has(o) || n.i >> d !== p.i || n.j >> d !== p.j || is.has(a.detail < b.detail ? m : o); })), boxes = finer.map((m) => new THREE.Box3().setFromBufferAttribute(m.geometry.getAttribute('position') as THREE.BufferAttribute).applyMatrix4(matrix)); came++;
    assert.equal(town.fresh.length, finer.length); left += changed.length - finer.length;
    for (const box of boxes) assert.ok(town.fresh.some((it) => it.clone().expandByScalar(0.01).containsBox(box) && box.clone().expandByScalar(0.01).containsBox(it)));
  }
  assert.ok(came > 3 && left > 3, `${came} ${left}`);
  town.dispose();
});

test('of a square only what is out of view is left out, in the picture and in a piece of the shadows', () => {
  const houses: House[] = [];
  for (let i = -20; i < 20; i++) for (let j = -20; j < 20; j++) houses.push({ at: [i * 25 + 5, j * 25 + 3], turn: (i * 37 + j * 91) % 360, w: 6, d: 9, floor: 20, foot: 19, floors: 2, seed: (i + 20) * 100 + j + 20 });
  const town = new Town({ year: 1500, streets: [], walls: [], monuments: [], houses }, standaloneUniforms(), () => 20), scale = 1.002, matrix = new THREE.Matrix4().makeScale(scale, 1, scale).setPosition(700, 0, -300);
  town.place(matrix);
  for (let k = 0; !town.ready; k++) { assert.ok(k < 5000); town.step(20); }
  const eye = new THREE.Vector3(710, 45, -290);
  town.choose(eye); while (town.busy) town.step(20); town.choose(eye);
  const meshes = (town.group.children as THREE.Mesh[]).filter((m) => m.visible), v = new THREE.Vector3();
  let picture = 0;
  /** draws all that is shown as three would, and counts what is left out: in all, and of it what `clip` holds */
  const drawn = (camera: THREE.Camera, clip: THREE.Matrix4) => {
    let all = 0, sent = 0, lost = 0; picture++;
    for (const mesh of meshes) {
      const { geometry } = mesh, index = geometry.index!, at = geometry.getAttribute('position');
      const draw = () => { mesh.onBeforeRender({ info: { render: { frame: picture } } } as THREE.WebGLRenderer, null as never, camera, geometry, null as never, null as never); const { start, count } = geometry.drawRange; mesh.onAfterRender(null as never, null as never, camera, geometry, null as never, null as never); return [start, start + count]; }, [from, to] = draw();
      assert.deepEqual({ ...geometry.drawRange }, { start: 0, count: Infinity }, 'whole again for whoever comes next');
      assert.equal(from % 3, 0); assert.equal(to % 3, 0); all += index.count; sent += to - from;
      for (let i = 0; i < index.count; i++) if (i < from || i >= to) { v.fromBufferAttribute(at, index.getX(i)).applyMatrix4(mesh.matrixWorld).applyMatrix4(clip); if (Math.abs(v.x) <= 1 && Math.abs(v.y) <= 1 && Math.abs(v.z) <= 1) lost++; }
    }
    assert.equal(lost, 0); return sent / all;
  };
  const camera = new THREE.PerspectiveCamera(37, 16 / 9, 0.5, 5000), clip = new THREE.Matrix4();
  for (const [x, z] of [[900, -290], [710, -900], [300, -700], [500, 100]]) { camera.position.copy(eye); camera.lookAt(x, 25, z); camera.updateMatrixWorld(); const share = drawn(camera, clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); assert.ok(share > 0.02 && share < 0.45, `${share}`); }
  // the shadows: their camera sees it all, the piece in work is a ninth of that
  const sun = new THREE.OrthographicCamera(-900, 900, 900, -900, 0, 4000); sun.position.set(1700, 1200, 400); sun.lookAt(710, 20, -290); sun.updateMatrixWorld();
  assert.ok(meshes.every((m) => m.layers.isEnabled(SHADOW_LAYER))); assert.equal(drawn(sun, clip.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)), 1);
  let pieces = 0;
  for (let k = 0; k < 9; k++) { const x = -900 + (k % 3) * 600, y = -900 + Math.floor(k / 3) * 600; clip.makeOrthographic(x, x + 600, y + 600, y, 0, 4000).multiply(sun.matrixWorldInverse); town.light(clip, sun); pieces += drawn(sun, clip); }
  assert.ok(pieces > 1 && pieces < 3, `${pieces} times the town in nine pieces`);
  // … and that holds for no other camera
  assert.ok(drawn(camera, clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)) < 0.45);
  town.dispose();
});
