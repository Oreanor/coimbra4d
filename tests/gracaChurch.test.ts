import { Raycaster, Vector3, Mesh, MeshBasicMaterial, DoubleSide } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../lib/town/build.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { AXIS, LEFT, OUT, RIGHT } from '../lib/town/monuments/gracaChurch.ts';

// The church of Graça against the laser survey of 2024: heights over the floor of its entry (23.1 m), u across the front, z into the street.
const church = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')).find((m: { id: string }) => m.id === 'graca-church');
const build = (detail: 0 | 1 | 2, year = 2026) => { const kit = new MeshKit(); MONUMENTS[church.kind](kit, church, () => -1.93, detail, year); return [...kit.finish()]; };
const parts = build(0), meshes = parts.map(([, g]) => new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })));
const top = (u: number, z: number) => 40 - new Raycaster(new Vector3(u, 40, z), new Vector3(0, -1, 0)).intersectObjects(meshes)[0].distance;

test('the roofs and the landing lie where the laser has them', () => {
  for (const [name, u, z, height] of [['ridge', .1, -20, 17.35], ['ridge at the back', .1, -35, 17.35], ['slope to the cloister', -4.5, -20, 15.47], ['eaves on the right', 6.6, -20, 14.2], ['landing', -2, 2.5, -.12]] as const)
    assert.ok(Math.abs(top(u, z) - height) < .15, `${name}: ${top(u, z).toFixed(2)} against ${height}`);
});

test('the front of bare stone is 8.6 m wide, its door in the middle, and the gable as high as measured', () => {
  assert.ok(Math.abs(RIGHT - LEFT - 8.64) < .05 && Math.abs((RIGHT + LEFT) / 2 - AXIS) < .05);
  const peak = Math.max(...[-.2, -.1, 0, .1].map(z => top(AXIS + .6, z - .2)));
  assert.ok(peak > 17.9 && peak < 18.9, peak.toFixed(2));
});

test('the words on the frieze are cut for the near level only, and few triangles far off', () => {
  const count = (d: 0 | 1 | 2, matter?: string) => build(d).reduce((s, [m, g]) => s + (matter && m !== matter ? 0 : (g.index ?? g.getAttribute('position')).count / 3), 0);
  assert.ok(count(0, 'stoneDark') > 800 && count(1, 'stoneDark') < 20 && count(2, 'stoneDark') === 0);
  assert.ok(count(0) < 23000 && count(1) < 2600 && count(2) < 360, [0, 1, 2].map(d => count(d as 0 | 1 | 2)).join(' '));
});

/** What a line of sight from the street meets first at u, y. */
const seen = (u: number, y: number, from = 1) => new Raycaster(new Vector3(u, y, from), new Vector3(0, 0, -1)).intersectObjects(meshes)[0];
const matter = (u: number, y: number, from = 1) => parts[meshes.findIndex(m => m === seen(u, y, from).object)][0];

test('iron bars stand before the glass of every window, the light over the tower door stays clear of them', () => {
  for (const [u, half, y0, y1] of [[AXIS - 2.94, .5, 2.03, 5], [AXIS + 2.94, .5, 2.03, 5], [AXIS, .625, 8.95, 12.35], [-7, .5, 8.65, 10.92], [9.2, .5, 2.17, 5.1]] as const) {
    let bars = 0, was = false; for (let x = u - half + .01; x < u + half; x += .008) { const now = matter(x, y0 + (y1 - y0) * .46) === 'iron'; if (now && !was) bars++; was = now; }
    assert.ok(bars >= 4 && bars <= 5, `${u}: ${bars}`);
  }
  assert.deepEqual([-7.7, -7.3].map(u => [matter(u, 4.5), matter(u, 4.9), matter(u, 3.5)]), [['glass', 'glass', 'timberPale'], ['glass', 'glass', 'timberPale']]);
});

test('a dial of stone stands on the head of the tower window', () => {
  assert.equal(matter(-7.2, 11.8), 'stone'); assert.ok(Math.abs(seen(-7.2, 11.8).point.z - .1) < .01); assert.ok(top(-7, .1) > 12.5 && top(-7, .1) < 12.6);
});

test('the landing ends where the laser has it, with a railing and a gate since the year on its leaves', () => {
  assert.ok(Math.abs(top(-5.03, OUT - .3) + .12) < .02 && Math.abs(OUT - 4.05) < .06);
  const iron = (year: number) => build(0, year).filter(([m]) => m === 'iron').reduce((n, [, g]) => n + (g.index ?? g.getAttribute('position')).count / 3, 0);
  assert.ok(iron(1873) < 700 && iron(1934) > 5000, `${iron(1873)} ${iron(1934)}`);
});
