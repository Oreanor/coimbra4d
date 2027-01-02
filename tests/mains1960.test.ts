import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { inRing } from '../src/geometry/planar.ts';
import type { P, Street } from '../lib/town/city.ts';
import { holdsOf, LATTICE, LATTICE_ROAD, mains1960, rowOf, ROWS, SEEN } from '../lib/town/monuments/mains1960.ts';
import { ARCH_POST, tramSections1960, tramsIn } from '../lib/town/monuments/tram1960.ts';
import { clearOf, tramWires } from '../lib/town/monuments/tramWires.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { pathOf } from '../lib/town/walls.ts';
import { outlines, streets } from '../scripts/town/mains-rows.mjs';

// Poles and wires of 1960: sites/coimbra-timeline/dossiers/year-1960/poles.md, ticket 1218
const town = streets() as Street[], of = (id: string) => town.find((s) => s.id === id)!;
const rings = (outlines() as P[][]).filter((r) => r.length > 2).map((r) => ({ r, edge: pathOf([...r, r[0]]), x: r[0][0], z: r[0][1] }));
/** How far from the nearest house; less than nothing: inside one. */
const room = ([x, z]: P) => rings.reduce((m, q) => Math.hypot(q.x - x, q.z - z) > 160 ? m : inRing(x, z, q.r) ? -1 : Math.min(m, q.edge.nearest([x, z]).away), 99);
const drawn = (id: string, detail: 0 | 1 | 2) => { const kit = new MeshKit(); mains1960(kit, id, () => 50, () => 50, detail); return new Map([...kit.finish()].map(([k, g]) => { g.computeBoundingBox(); return [k, { box: g.boundingBox!, n: (g.index?.count ?? g.getAttribute('position').count) / 3 }] as const; })); };
const every = [...new Set([...Object.keys(SEEN), ...Object.keys(ROWS), LATTICE_ROAD])];

test('every pole stands on free ground: no house, no other road, no roof under the wires', () => {
  const roads = town.filter((s) => s.width).map((s) => ({ s, path: pathOf(s.line) }));
  for (const [id, runs] of Object.entries(ROWS)) {
    const way = of(id), path = pathOf(way.line); assert.ok(way, id);
    for (const run of runs) for (const [i, p] of run.entries()) {
      assert.ok(room(p) > 0.9, `${id} ${p}: ${room(p)} from a house`);
      for (const o of roads) assert.ok(o.path.nearest(p).away > o.s.width / 2 + 0.2, `${id} ${p} on ${o.s.id}`);
      assert.ok(path.nearest(p).away < way.width / 2 + 1.4, `${id} ${p} away from its road`);
      if (i) { const q = run[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]); assert.ok(l > 15 && l < 56, `${id}: ${l}`); for (let k = 0; k < l; k += 2) assert.ok(room([q[0] + (p[0] - q[0]) * k / l, q[1] + (p[1] - q[1]) * k / l]) > 0, `${id}: a wire over a house by ${p}`); }
    }
    assert.ok(runs.length && runs.every((r) => r.length > 1), id);
  }
  for (const p of LATTICE) { assert.ok(room(p) > 3, `${p}`); for (const o of roads) assert.ok(o.path.nearest(p).away > o.s.width / 2 + 2, `${p} on ${o.s.id}`); }
  const clear = clearOf(town, 1960); for (const { poles } of Object.values(SEEN)) for (const { at } of poles) { assert.ok(room(at) > 0.5, `${at}`); assert.ok(clear(...at), `${at} in the way of a tram`); }
});
test('the three poles of the corner stand where commons-145 shows them', () => {
  // the camera: 2 m from its place in the fit to the two houses behind; the picture is 1440 wide
  const cam = { x: 953.98, z: 271.73, yaw: -0.26, f: 1925.66 }, px = ([x, z]: P) => 720 + cam.f * Math.tan(Math.atan2(x - cam.x, cam.z - z) - cam.yaw);
  const at = SEEN['avenida-dias-da-silva'].poles.map((p) => px(p.at)); [1215, 1347, 650].forEach((u, i) => assert.ok(Math.abs(at[i] - u) < 15, `${at[i]} for ${u}`));
  const mast = tramSections1960(of('rua-de-santa-teresa'))[0].posts![0]; assert.ok(Math.abs(px(mast) - 722) < 15, `${px(mast)}`);
});
test('wood, white insulators and wires near by, bare poles farther off, nothing from afar', () => {
  for (const id of every) {
    const near = drawn(id, 0), far = drawn(id, 1), sum = (m: typeof near) => [...m.values()].reduce((n, q) => n + q.n, 0);
    assert.equal(drawn(id, 2).size, 0); assert.ok(sum(far) > 0 && sum(far) < sum(near) * 0.5, id); for (const k of [...near.keys(), ...far.keys()]) assert.ok(k in PALETTE, k);
    for (const { box } of near.values()) { assert.ok(box.min.y > 49 && box.max.y < 63, `${id}: ${box.min.y} ${box.max.y}`); assert.ok([...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite)); }
  }
  const row = rowOf(Object.values(ROWS)[0][0]); for (const p of row) { assert.equal(holdsOf(p, 50).length, 4); for (const h of holdsOf(p, 50)) assert.ok(h.y > 57 && h.y < 59 && Math.hypot(h.x - p.at[0], h.z - p.at[1]) < 0.3); }
  const lattice = drawn(LATTICE_ROAD, 0).get('ironPale')!; assert.ok(lattice.box.max.y > 61.9 && lattice.box.max.y < 62.2);
});
test('the masts of the tram carry the mains at Celas, on the way to Tovim and in Rua Abílio Roque', () => {
  const insulators = (id: string) => { const way = of(id); let n = 0; for (const s of tramSections1960(way)) { const kit = new MeshKit(); tramWires(kit, s, () => 0, { path: pathOf(way.line), kerb: way.width / 2, half: way.width / 2, clear: clearOf(town, 1960), year: 1960 }, 0); n += (kit.finish().get('ironWhite')?.getAttribute('position').count ?? 0); } return n; };
  const one = (() => { const kit = new MeshKit(); kit.material = 'ironWhite'; kit.box(0, 0, 0, 1, 0.1, 0.1); return kit.finish().get('ironWhite')!.getAttribute('position').count; })();
  assert.equal(insulators('largo-da-cruz-de-celas') / one, 12); assert.ok(insulators('rua-brigadeiro-correia-cardoso-2') / one >= 60); assert.ok(insulators('rua-padre-antonio-vieira-1960') / one >= 120);
  assert.equal(insulators('avenida-dias-da-silva'), 0);
});

test('the tram poles of 1960 are green, those of the quay white, those of 1934 stay black', () => {
  /** What the feet of the posts are painted with, those below the ground. */
  const feet = (year: number, way: Street) => { const out: string[] = []; for (const section of tramsIn(way, year)) { const kit = { material: '', beam() {}, box() {}, loft(ring: { y: number }[]) { if (ring[0].y < -0.3) out.push(this.material); } }; tramWires(kit as unknown as MeshKit, section, () => 0, way.width ? { path: pathOf(way.line), kerb: way.width / 2, half: way.width / 2, clear: clearOf(town, year), year } : null, 0); } return out; };
  const of60 = town.flatMap((w) => feet(1960, w)), count = (k: string) => of60.filter((m) => m === k).length;
  assert.deepEqual([...new Set(of60)].sort(), ['bronzePatina', 'concrete', 'white']); assert.ok(count('bronzePatina') > 300 && count('white') > 10 && count('white') < 40, `${count('bronzePatina')} ${count('white')}`);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(PALETTE.bronzePatina.slice(i, i + 2), 16)); assert.ok(g > r && g > b);
  const of34 = (JSON.parse(readFileSync(new URL('../data/streets.json', import.meta.url), 'utf8')) as Street[]).filter((w) => w.from <= 1934 && (w.to ?? 9999) > 1934).flatMap((w) => feet(1934, w)); assert.ok(of34.length > 100 && of34.every((m) => m === 'iron' || m === 'white'), [...new Set(of34)].join());
});
test('the thick pole before the arch of honour stands on its shoe where the slide shows it (arquin-24625)', () => {
  // the camera of the slide, from the arches and the round corner of no. 2185: its place, its bearing and its lens in pixels
  const [x, z] = ARCH_POST.at, turn = 356.5 * Math.PI / 180, dx = x - 495.4, dz = z - 313.1, ahead = dx * Math.sin(turn) - dz * Math.cos(turn), aside = dx * Math.cos(turn) + dz * Math.sin(turn);
  assert.ok(Math.abs(2209 + 3839 * aside / ahead - 2694) < 25, String(2209 + 3839 * aside / ahead)); assert.ok(Math.abs(ARCH_POST.high * 3839 / ahead - 739) < 30);
  const way = of('rua-alexandre-herculano'), kit = new MeshKit(), section = tramSections1960(way).find((s) => s.stout)!; tramWires(kit, section, () => 0, null, 0);
  const wide = (name: string, low: number, high: number) => { const p = kit.parts.get(name)!; let r = 0; for (let i = 0; i < p.length; i += 3) if (p[i + 1] >= low && p[i + 1] <= high && Math.hypot(p[i] - x, p[i + 2] - z) < 1) r = Math.max(r, Math.hypot(p[i] - x, p[i + 2] - z)); return 2 * r; };
  assert.ok(Math.abs(wide('iron', 0.5, 4.5) - 0.4) < 0.03, String(wide('iron', 0.5, 4.5))); assert.ok(wide('concrete', 0, 0.5) > 0.5);
});
