import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import type { Monument } from '../lib/town/city.ts';
import { BENTO_KINDS } from '../lib/town/monuments/saoBento.ts';
import { PALETTE } from '../lib/town/palette.ts';

// Facts of sites/coimbra-timeline/dossiers/bento-brief.md
const rows = (JSON.parse(readFileSync('data/monuments.json', 'utf8')) as Monument[]).filter((it) => it.id.startsWith('sao-bento'));
const row = (id: string) => rows.find((it) => it.id === id)!, home = frameOf([256.2, 207.5], 320.4, 90.5).invert();
type Detail = 0 | 1 | 2;
/** The triangles of these rows in the college's frame, nine numbers each. */
function drawn(ids: string[], year: number, detail: Detail) {
  const all: number[] = [], names = new Set<string>();
  for (const id of ids) {
    const it = row(id), kit = new MeshKit(), m = home.clone().multiply(frameOf(it.at as [number, number], it.turn!, it.floor!));
    BENTO_KINDS[it.kind](kit, it, () => -0.3, detail, year);
    for (const [name, g] of kit.finish()) { names.add(name); g.applyMatrix4(m); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) all.push(p.getX(i), p.getY(i), p.getZ(i)); }
  }
  return { all, names: [...names], n: all.length / 9 };
}
const COLLEGE = ['sao-bento', 'sao-bento-wing'], WHOLE = [...COLLEGE, 'sao-bento-church'];
/** What a look along an axis meets first: its height (or place) and whether it is the outer side. */
function look(all: number[], w: 0 | 1 | 2, s: 1 | -1, p: number, q: number) {
  const u = w === 0 ? 2 : 0, v = w === 1 ? 2 : 1, sign = ((u + 1) % 3 === v ? 1 : -1) * s; let far = -Infinity, good = false;
  for (let k = 0; k < all.length; k += 9) {
    const [ax, ay, bx, by, cx, cy] = [all[k + u], all[k + v], all[k + 3 + u], all[k + 3 + v], all[k + 6 + u], all[k + 6 + v]], area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(area) < 1e-7) continue;
    const m = ((bx - p) * (cy - q) - (by - q) * (cx - p)) / area, l = ((cx - p) * (ay - q) - (cy - q) * (ax - p)) / area, r = 1 - m - l;
    if (m < 0 || l < 0 || r < 0) continue;
    const d = (m * all[k + w] + l * all[k + 3 + w] + r * all[k + 6 + w]) * s, front = area * sign > 0;
    if (d > far + 1e-4 || (front && d > far - 1e-4)) { far = Math.max(far, d); good = front; }
  }
  return { at: far * s, good };
}

test('the college and its church keep to their share of triangles and known materials', () => {
  for (const year of [1660, 1777, 1873, 1934, 2026]) for (const [detail, most] of [[0, 20000], [1, 3000], [2, 600]] as const) {
    const { all, names, n } = drawn(year < 1932 ? ['sao-bento', 'sao-bento-church'] : year < 1950 ? ['sao-bento'] : COLLEGE, year, detail);
    assert.ok(n <= most, `${year}, detail ${detail}: ${n}`); assert.ok(all.every(Number.isFinite)); assert.deepEqual(names.filter((name) => !PALETTE[name]), []);
  }
});
test('two courts of different size are open to the sky, the range between them is not', () => {
  for (const year of [1660, 1873, 2026]) {
    const { all } = drawn(['sao-bento'], year, 1), high = (x: number, z: number) => look(all, 1, 1, x, z).at;
    assert.ok(high(8, -37) < 0.2 && high(-21, -32) < 0.2, `${year}: the courts`); assert.ok(high(-13, -32) > 17, `${year}: between them`);
    assert.equal(high(-32, -32) > 14, year >= 1880, `${year}: the cloister is ${year >= 1880 ? 'built up' : 'open'} towards the aqueduct`);
    assert.equal(high(10, -5) < 0.2, year < 1932, `${year}: the well between church and college`);
  }
});
test('the church has its heights off the drawings of 2012 and touches the college without running into its courts', () => {
  const { all } = drawn(['sao-bento-church'], 1873, 0); let top = 0, back = 0;
  for (let i = 0; i < all.length; i += 3) { top = Math.max(top, all[i + 1]); back = Math.min(back, all[i + 2]); }
  assert.ok(Math.abs(top - 29.4) < 0.3, `lantern ${top}`); // its cornice, 0.36 m out, lies in the party wall; the two rows are turned 0.4 degrees to each other, 0.27 m over its length
  assert.ok(back > -0.36 - 0.27 - 0.03, `into the college: ${back}`);
});
test('no look from outside or above meets the back of a face', () => {
  const bad: string[] = [];
  for (const year of [1777, 1934, 2026]) for (const detail of [0, 1, 2] as const) {
    const { all } = drawn(year < 1950 ? ['sao-bento'] : COLLEGE, year, detail);
    for (const [w, s] of [[0, 1], [0, -1], [1, 1], [2, 1], [2, -1]] as const) for (let i = 0; i < 23; i++) for (let j = 0; j < 11; j++) {
      const p = w === 0 ? -61 + 60.7 * (i + 0.31) / 23 : -38.6 + 77.2 * (i + 0.31) / 23, q = w === 1 ? -61 + 60.7 * (j + 0.43) / 11 : 0.4 + 17 * (j + 0.43) / 11, r = look(all, w, s, p, q);
      if (Number.isFinite(r.at) && !r.good) bad.push(`${year}/${detail} ${'xyz'[w]}${s} ${p.toFixed(1)} ${q.toFixed(1)} at ${r.at.toFixed(1)}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('the college keeps to its outline on today\'s map: 61.5 m deep, three bays 3.5 m forward of the rest', () => {
  const { all } = drawn(['sao-bento'], 2026, 1), at = (s: 1 | -1, x: number, y: number) => look(all, 2, s, x, y).at;
  assert.ok(Math.abs(at(1, 22, 9.2)) < 0.2 && Math.abs(at(1, 0, 9.2) + 3.5) < 0.2, 'the north-west front');
  for (const x of [-30, 0, 30]) assert.ok(Math.abs(at(-1, x, 9.2) + 61.5) < 0.2, 'the garden front');
  assert.ok(row('sao-bento-wing').from >= 1939, 'the low rooms came after the gallery of 1912'); // it stood where they stand
});
