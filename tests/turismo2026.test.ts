import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Detail } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { RIVER_FRONT_KINDS } from '../lib/town/monuments/riverFront.ts';
import { BALCONY, POSTS, STREET, TURISMO, UPPER } from '../lib/town/monuments/turismo2026.ts';

// The tourist office of 2026 (ticket 1372), in its own frame: metres from `at`, heights over the floor of 24.4 m.
const it = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[] | { monuments: Monument[] };
const of = (id: string) => (Array.isArray(it) ? it : it.monuments).find((m) => m.id === id)!, house = of('portagem-tourism'), bed = of('portagem-tourism-bed');
type V = [number, number, number];
type Tri = { matter: string; p: [V, V, V] };
const built = (detail: Detail, year = 2026, what = house): Tri[] => {
  const kit = new MeshKit(), tris: Tri[] = []; RIVER_FRONT_KINDS[what.kind](kit, what, () => -.6, detail, year);
  for (const [matter, g] of kit.finish()) { const a = g.getAttribute('position'), index = g.getIndex(), n = index ? index.count : a.count, v = (i: number): V => { const k = index ? index.getX(i) : i; return [a.getX(k), a.getY(k), a.getZ(k)]; }; for (let i = 0; i < n; i += 3) tris.push({ matter, p: [v(i), v(i + 1), v(i + 2)] }); }
  return tris;
};
const near = built(0), ring = house.outline!.map(([x, z]) => [x - house.at[0], z - house.at[1]] as const);
/** The wall `i` of the outline: a place on it and the way out of it. */
const side = (i: number) => { const [a, b] = [ring[i], ring[(i + 1) % ring.length]], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); return { l, at: (u: number, y: number, d: number): V => [a[0] + dx / l * u - dz / l * d, y, a[1] + dz / l * u + dx / l * d], to: [dz / l, 0, -dx / l] as V }; };
/** What a look straight at wall `i` meets first, and how far out of the wall. */
function seen(tris: Tri[], i: number, u: number, y: number, from = 3) {
  const s = side(i), o = s.at(u, y, from), d = s.to; let best = { matter: '', d: -Infinity };
  for (const { matter, p: [a, b, c] } of tris) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], h = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]], det = e[0] * h[0] + e[1] * h[1] + e[2] * h[2]; if (Math.abs(det) < 1e-9) continue;
    const t = [o[0] - a[0], o[1] - a[1], o[2] - a[2]], v = (t[0] * h[0] + t[1] * h[1] + t[2] * h[2]) / det; if (v < 0 || v > 1) continue;
    const q = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], w = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (w < 0 || v + w > 1) continue;
    const k = (f[0] * q[0] + f[1] * q[1] + f[2] * q[2]) / det; if (k > 0 && from - k > best.d) best = { matter, d: from - k };
  }
  return best;
}

test('the avenue front has the openings of the street views, behind green posts', () => {
  const look = (u: number, y: number) => seen(near, 0, u, y).matter;
  assert.equal(look(1.3, 1), 'glassFrost'); assert.equal(look(3.95, 2.8), 'glass'); assert.equal(look(17, 3), 'glass'); assert.equal(look(17.55, -.2), 'gateGreen');
  for (const u of [6.9, 7.7, 8.6, 9.3, 10.4, 11.1, 12.1, 12.9]) assert.equal(look(u, 1), 'glassFrost', String(u));
  for (const u of POSTS) { const post = seen(near, 0, u, 2.5); assert.equal(post.matter, 'gateGreen'); assert.ok(post.d > .25 && post.d < .4); }
  for (const u of UPPER) { assert.equal(look(u - .2, 6.5), 'glass'); assert.equal(look(u, 8.3), 'limeCream'); }
  // the plain wall on the right, the strip of stone at the end, the rough plinth
  for (const y of [1, 3, 6, 9]) { assert.equal(look(15.7, y), 'limeBlush'); assert.equal(look(18.33, y), 'limeCream'); }
  assert.equal(look(9, -.3), 'stoneOld');
  // the cushioned courses stand out of their joints
  const rows = Array.from({ length: 60 }, (_, i) => seen(near, 0, 5.8, .6 + i * .05).d); assert.ok(Math.max(...rows) - Math.min(...rows) > .03);
});
test('openings keep apart and below the next floor', () => {
  const row = Object.values(STREET); row.slice(1).forEach(([a], i) => assert.ok(a > row[i][1] + .1)); for (const [, , , top] of row) assert.ok(top < TURISMO.stone - .4);
  assert.ok(BALCONY[0] < UPPER[0] - 1 && BALCONY[1] > UPPER[2] + 1 && Math.abs((UPPER[0] + UPPER[2]) / 2 - (BALCONY[0] + BALCONY[1]) / 2) < .4);
  const slab = seen(near, 0, 7, BALCONY[3] - .07); assert.ok(Math.abs(slab.d - BALCONY[2]) < .02); assert.equal(slab.matter, 'limeCream');
});
test('every wall is closed at every distance, up to the height the laser gives', () => {
  for (const detail of [0, 1, 2] as const) {
    const tris = detail ? built(detail) : near;
    for (let i = 0; i < 6; i++) for (let k = 1; k < 9; k++) for (const y of [.3, 1.7, 3.1, 4.4, 5.4, 7, 9]) {
      const u = side(i).l * k / 9, far = i === 5 || (i === 0 && u < TURISMO.end) || (i === 4 && u > side(4).l * .7); if (far && y > 5.5) continue; // (over the low end one looks on to the high wall)
      const hit = seen(tris, i, u, y); assert.ok(hit.d > -.5 && hit.d < .7, `${detail} wall ${i} ${u.toFixed(1)} ${y} ${hit.matter} ${hit.d}`);
    }
    const all = tris.flatMap((t) => t.p); assert.ok(Math.abs(Math.max(...all.map((p) => p[1])) - TURISMO.top) < .1); /* (the glazing in the roof stands 6 cm over the coping) */ for (const t of tris) assert.ok(t.matter in PALETTE, t.matter);
    assert.ok(all.every((p) => p.every(Number.isFinite)));
  }
  const count = ([0, 1, 2] as const).map((d) => built(d).length); assert.ok(count[0] > count[1] && count[1] > count[2] * 1.5 && count[0] < 5500 && count[2] < 400, count.join());
});
test('the arms of the city hang in the middle of the low end, whole and only near by', () => {
  const s = side(5), arms = near.filter((t) => t.matter === 'limeFaint').flatMap((t) => t.p), u = arms.map(([x, , z]) => (x - s.at(0, 0, 0)[0]) * -s.to[2] + (z - s.at(0, 0, 0)[2]) * s.to[0]), d = arms.map(([x, , z]) => -((x - s.at(0, 0, 0)[0]) * s.to[0] + (z - s.at(0, 0, 0)[2]) * s.to[2]));
  assert.ok(Math.min(...u.map(Math.abs)) > 1.6 && Math.max(...u.map(Math.abs)) < 3.25, `${Math.min(...u)} ${Math.max(...u)}`); assert.ok(Math.min(...d) > -.05 && Math.max(...d) < .6);
  const y = arms.map((p) => p[1]); assert.ok(Math.abs(Math.max(...y) - 5.1) < .15 && Math.abs(Math.min(...y) - 2.8) < .15, `${Math.min(...y)} ${Math.max(...y)}`); assert.ok(Math.max(...y) < TURISMO.low - .3);
  assert.equal(built(2).filter((t) => t.matter === 'limeFaint').length, 0);
});
test('the other years keep the plain house', () => {
  const names = new Set(built(0, 1990).map((t) => t.matter)); assert.ok(names.has('pink') && !names.has('limeBlush'));
});
test('the bed before the low end is a closed box with earth in it, from 2026, and meets both corners of the house', () => {
  assert.equal(bed.from, 2026); assert.deepEqual(bed.outline!.slice(3), [house.outline![5], house.outline![0]]); assert.equal(bed.floor, house.floor);
  const shift: V = [bed.at[0] - house.at[0], 0, bed.at[1] - house.at[1]];
  for (const detail of [0, 1, 2] as const) {
    const tris = built(detail, 2026, bed).map((t): Tri => ({ ...t, p: t.p.map((p) => p.map((v, i) => v + shift[i])) as Tri['p'] }));
    for (const u of [.8, 2, 3.5]) { const wall = seen(tris, 5, u, .8, 9); assert.ok(wall.d > .2 && wall.d < 7.5 && /^(lime|stone)/.test(wall.matter), `${detail} ${u} ${wall.matter} ${wall.d}`); }
    assert.ok(tris.filter((t) => t.matter === 'gravel' && t.p.every((p) => Math.abs(p[1] - 1) < .01)).length >= 3); assert.ok(Math.abs(Math.max(...tris.flatMap((t) => t.p.map((p) => p[1]))) - 2.3) < .01);
  }
});
test('the pink panel of the bed carries on the front of the avenue for five metres, the wall round its corner is grey', () => {
  const [q, e] = bed.outline!, [A, B] = house.outline!, l = Math.hypot(B[0] - A[0], B[1] - A[1]), along = (x: number, z: number) => [((A[0] - x) * (B[0] - A[0]) + (A[1] - z) * (B[1] - A[1])) / l, ((x - A[0]) * (B[1] - A[1]) - (z - A[1]) * (B[0] - A[0])) / l];
  const [far, off] = along(q[0], q[1]); assert.ok(far > 5 && far < 5.5 && Math.abs(off) < .05, `${far} ${off}`); assert.ok(Math.hypot(e[0] - q[0], e[1] - q[1]) > 3.5);
  for (const detail of [0, 1, 2] as const) for (const { matter, p } of built(detail, 2026, bed)) {
    const pink = p.every(([x, , z]) => Math.abs(along(x + bed.at[0], z + bed.at[1])[1]) < .4); if (matter === 'limeBlush') assert.ok(pink, 'pink off the front');
    const run = p.map(([x, , z]) => along(x + bed.at[0], z + bed.at[1])[0]); if (matter === 'stoneOld' && detail === 2) assert.ok(!pink || Math.max(...run) - Math.min(...run) < .5, 'rough stone in place of the panel');
  }
});
