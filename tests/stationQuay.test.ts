import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { QUAY, STATION, crownAt, faceAt, onMap, quayCuts, rampLevel, setBack } from '../lib/town/monuments/stationQuay.ts';
import { frameOf, groundFrom } from '../lib/town/build.ts';
import { drawnGround, groundOf } from '../scripts/town/ground.mjs';
import { inCut } from '../lib/town/groundCut.ts';
import type { Monument } from '../lib/town/city.ts';

// The river wall from the station to the Arnado (dossiers/today/largo-das-ameias/README.md, 1934).
const records = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const it = records.find((m) => m.id === 'station-quay')!, station = records.find((m) => m.id === 'station')!;
const build = (detail: 0 | 1 | 2) => { const kit = new MeshKit(); MONUMENTS[it.kind](kit, it, () => 0.9, detail, 1934); return kit.finish(); };
/** the height over the sea of what is seen from straight above */
function top(kit: ReturnType<typeof build>, x: number, z: number) {
  const ray = new Ray(new Vector3(x, 40, z), new Vector3(0, -1, 0)), [a, b, c, hit] = Array.from({ length: 4 }, () => new Vector3());
  let y = -Infinity, matter = '';
  for (const [name, g] of kit) { const p = g.getAttribute('position'); for (let i = 0; i < p.count; i += 3) if (name !== 'iron' && ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), false, hit) && hit.y > y) { y = hit.y; matter = name; } }
  return { y: y + it.floor!, matter };
}

test('the quay stands in the frame of the station and goes when the avenue is raised', () => {
  assert.deepEqual([it.at, it.turn], [station.at, station.turn]); assert.deepEqual([STATION.at, STATION.turn], [station.at, station.turn]);
  const v = new Vector3(-38, 0, -70).applyMatrix4(frameOf(it.at, it.turn, 0)), m = onMap([-38, -70]);
  assert.ok(Math.hypot(v.x - m[0], v.z - m[1]) < 1e-6);
  assert.deepEqual([it.from, it.to], [1931, 1955]);
  assert.equal(station.floor, 21);
});

test('its crown rises from the avenue to the line, as the bulletin of 1933 has it', () => {
  assert.equal(crownAt(0), QUAY.crown.street); assert.equal(crownAt(-200), QUAY.crown.line);
  const kit = build(0);
  for (const z of [-20, -75, -130, -240, -400, -460]) assert.ok(Math.abs(top(kit, faceAt(z) + setBack(z) + 0.2, z).y - crownAt(z)) < 0.02, `${z}: ${top(kit, faceAt(z) + setBack(z) + 0.2, z).y}`);
});

test('two paved ways go down along it into the water, and two flights of steps', () => {
  const kit = build(0);
  for (const r of QUAY.ramps) {
    assert.ok(crownAt(r.head) - r.low > 3.5);
    for (const z of [r.head - 3, (r.head + r.foot) / 2, r.end + 3]) {
      const seen = top(kit, faceAt(z) + 4, z);
      assert.equal(seen.matter, 'cobbles', String(z)); assert.ok(Math.abs(seen.y - rampLevel(r, z)) < 0.05, `${z}: ${seen.y}`);
    }
    // steep, but a cart goes down it
    const slope = (crownAt(r.head) - r.low) / (r.head - r.foot); assert.ok(slope < 0.1, String(slope));
  }
  for (const k of [0, 1] as const) {
    const [a, b] = [QUAY.steps.top[k], QUAY.steps.foot[k]], seen = [0.02, 0.5, 0.98].map((t) => top(kit, faceAt(a + (b - a) * t) + 1, a + (b - a) * t).y);
    assert.ok(seen[0] > seen[1] && seen[1] > seen[2] && Math.abs(seen[2] - QUAY.landing) < 0.25, String(seen));
  }
});

test('front faces close the quay across both ramps and stairs on the 1934 slope', async () => {
  const land = drawnGround(await groundOf('public/y1934/dem/14', 1500));
  const ground = groundFrom(it.at, it.turn, it.floor!, land);
  const [a, b, c, hit] = Array.from({ length: 4 }, () => new Vector3());
  for (const detail of [0, 1, 2] as const) {
    const kit = new MeshKit();
    MONUMENTS[it.kind](kit, it, ground, detail, 1934);
    const mesh = kit.finish();
    function distance(material: string, origin: Vector3, direction: Vector3) {
      const p = mesh.get(material)!.getAttribute('position'), ray = new Ray(origin, direction);
      let nearest = Infinity;
      for (let i = 0; i < p.count; i += 3) {
        if (ray.intersectTriangle(a.fromBufferAttribute(p, i), b.fromBufferAttribute(p, i + 1), c.fromBufferAttribute(p, i + 2), true, hit))
          nearest = Math.min(nearest, origin.distanceTo(hit));
      }
      return nearest;
    }
    const joins = QUAY.ramps.flatMap(r => [[r.end, r.wide, 1], [r.head, r.wide, 0]]);
    joins.push([QUAY.steps.end[0], QUAY.steps.wide, -1], [QUAY.steps.end[1], QUAY.steps.wide, 1]);
    for (const [z, width, facing] of joins) {
      const y = crownAt(z) - it.floor!;
      if (facing) {
        const cap = distance('stone', new Vector3(faceAt(z) - 0.05, y - 0.15, z + facing * 0.1), new Vector3(0, 0, -facing));
        assert.ok(Math.abs(cap - 0.1) < 0.001, `coping at ${z}, detail ${detail}`);
      }
      for (let i = 0; i < 32; i++) {
        const x = faceAt(z) + 0.5 + width * (i + 0.5) / 32;
        const where = `detail ${detail}, x=${x}, z=${z}`;
        // Look down just behind the return. A low sloping strip exposes the back of the wall.
        const deck = distance('earth', new Vector3(x, y + 1, z - (facing || -1) * 0.001), new Vector3(0, -1, 0));
        assert.ok(Math.abs(deck - 1) < 0.01, where);
        if (facing) {
          const wall = distance('rubbleGrey', new Vector3(x, y - 0.05, z + facing * 0.1), new Vector3(0, 0, -facing));
          assert.ok(Math.abs(wall - 0.1) < 0.001, where);
        }
      }
    }
  }
});

test('the land is left out under its strip, not over the river nor behind it', () => {
  const cut = (x: number, z: number, year = 1934) => { const [e, s] = onMap([x, z]); return quayCuts.some((c) => inCut(c, e, s, 20, year)); };
  for (const z of [-20, -100, -200, -350, -460]) { assert.ok(cut(faceAt(z) + 5, z), String(z)); assert.ok(!cut(faceAt(z) - 1.5, z)); assert.ok(!cut(faceAt(z) + 12, z)); assert.ok(!cut(faceAt(z) + 5, z, 2026)); }
});

test('it stands on the bed of the river and is lighter from afar', () => {
  const [near, mid, far] = ([0, 1, 2] as const).map((d) => { let n = 0, low = Infinity; for (const [, g] of build(d)) { const p = g.getAttribute('position'); n += p.count / 3; for (let i = 0; i < p.count; i++) { assert.ok(Number.isFinite(p.getX(i))); low = Math.min(low, p.getY(i)); } } return { n, low: low + it.floor! }; });
  assert.ok(near.low < 14.5); assert.ok(near.n < 6000 && mid.n < near.n / 2 && far.n < mid.n, `${near.n} ${mid.n} ${far.n}`);
});
