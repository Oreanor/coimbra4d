import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import type { House, P } from '../lib/town/city.ts';
import { buildHouse, openingWatch } from '../lib/town/houses.ts';
import { checkOpeningJoins } from '../sites/coimbra-timeline/review/check-opening-joins.mjs';

const { houses }: { houses: House[] } = JSON.parse(gunzipSync(
  readFileSync(new URL('../public/today/town.json.gz', import.meta.url))).toString());
const area = (r: P[]) => r.reduce((s, [x, z], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * z; }, 0);

/** Every opening as the walls of this house draw it: its middle, the way along and the way out. */
function drawn(h: House) {
  const kit = new MeshKit(), all: { foot: P; along: P; out: P; half: number; top: number }[] = [];
  openingWatch.set(kit, (f, y, holes) => {
    for (const o of holes) {
      const p = f.at(o.u, y, 0), q = f.at(o.u + 1, y, 0);
      all.push({ foot: [p.x, p.z], along: [q.x - p.x, q.z - p.z], out: [f.out.x, f.out.z], half: o.half, top: y + o.y1 });
    }
  });
  buildHouse(kit, h, 2026, 0);
  return all;
}
/** A tall plain house on a box before the wall, from one place along it to another. */
function block(o: ReturnType<typeof drawn>[number], from: number, to: number, model: House): House {
  const at = (u: number, d: number): P => [o.foot[0] + o.along[0] * u + o.out[0] * d, o.foot[1] + o.along[1] * u + o.out[1] * d];
  let outline = [at(from, -1.6), at(to, -1.6), at(to, 5), at(from, 5)];
  if (area(outline) * area(model.outline!) < 0) outline = outline.reverse();
  const x = outline.reduce((s, p) => s + p[0], 0) / 4, z = outline.reduce((s, p) => s + p[1], 0) / 4;
  return { seed: 7, at: [x, z], turn: model.turn, w: to - from, d: 6.6, floors: 6, floor: o.top - 9, foot: o.top - 12, kind: model.kind, built: model.built, outline } as House;
}
const compound = houses.filter(h => h.outline && h.lidar?.parts).slice(0, 40);
const plain = houses.find(h => h.outline?.length === 4 && !h.lidar && !h.front && !h.streetWalls)!;

test('the joints of a house made of several parts are checked, not left to the eye', () => {
  assert.ok(compound.length >= 20 && plain);
  const rows = compound.map(h => checkOpeningJoins([h], [h.seed])[0]);
  for (const [i, r] of rows.entries()) {
    assert.equal(r.candidates.length + r.hidden, 0, 'a house alone has nothing before its windows');
    if (!r.manual) assert.equal(r.checked, drawn(compound[i]).length);
  }
  assert.ok(rows.filter(r => !r.manual && r.checked > 3).length >= 15);
});

test('a neighbour over half a window is named with its place, one over the whole window is only counted', () => {
  let half = 0, whole = 0;
  for (const h of compound.slice(0, 12)) {
    const o = drawn(h).find(o => o.half > .4);
    if (!o) continue;
    const cut = block(o, 0, 4, plain), over = block(o, -o.half - 2.2, o.half + 2.2, plain);
    const found = checkOpeningJoins([h, cut], [h.seed])[0].candidates
      .filter(c => c.neighbour === 7 && Math.hypot(c.x - o.foot[0], c.z - o.foot[1]) < .02);
    assert.ok(found.length, 'half covered: ' + h.seed); half++;
    assert.ok(checkOpeningJoins([h, over], [h.seed])[0].hidden, 'wholly covered: ' + h.seed); whole++;
  }
  assert.ok(half >= 8 && whole >= 8);
});
