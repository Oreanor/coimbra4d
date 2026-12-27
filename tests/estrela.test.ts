import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { Ray, Vector3 } from 'three';
import { MeshKit, type Builder, type Detail } from '../lib/town/build.ts';
import { ESTRELA_KINDS } from '../lib/town/monuments/estrela.ts';
import { estrelaCollege } from '../lib/town/monuments/estrelaCollege.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const buildings = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8')) as Monument[];
const builders: Record<string, Builder> = { ...ESTRELA_KINDS, estrelaCollege };
test('the published bridge views use the same site, anchors and footprints as the builders', () => {
  for (const [snapshot, year] of [['y1777',1777], ['y1873',1873], ['y1934',1934], ['today',2026]] as const) {
    const file = new URL(`../public/${snapshot}/town.json.gz`, import.meta.url);
    const town = JSON.parse(gunzipSync(readFileSync(file)).toString()) as { monuments: Monument[] };
    const active = buildings.filter(m => m.site === 'estrela' && m.from <= year && (m.to ?? Infinity) > year);
    for (const m of active.filter(m => m.kind in builders || m.id === 'estrela-bay')) {
      const shown = town.monuments.find(other => other.id === m.id);
      const frame = ({ kind, at, size, floor, turn, outline }: Monument) => ({ kind, at, size, floor, turn, outline });
      assert.ok(shown, `${snapshot} missing ${m.id}`);
      assert.deepEqual(frame(shown), frame(m), `${snapshot} has an outdated model for ${m.id}`);
    }
  }
});

const build = (id: string, year: number, detail: Detail = 0) => {
  const m = buildings.find(b => b.id === id)!;
  const kit = new MeshKit();
  builders[m.kind](kit, m, (x,z) => 0.21 * x - 0.15 * z - 7, detail, year);
  return [...kit.finish()];
};

function hit(mesh: ReturnType<typeof build>, at: Vector3, dir: Vector3, limit: number) {
  const ray = new Ray(at, dir), a = new Vector3(), b = new Vector3(), c = new Vector3(), q = new Vector3();
  let first = limit;
  let material = '';
  for (const [name, g] of mesh) {
    const p = g.getAttribute('position');
    for (let i = 0; i < p.count; i += 3) {
      if (ray.intersectTriangle(a.fromBufferAttribute(p,i), b.fromBufferAttribute(p,i+1), c.fromBufferAttribute(p,i+2), false, q) && q.distanceTo(at) < first) {
        first = q.distanceTo(at);
        material = name;
      }
    }
  }
  return material;
}

test('the seven axes along the 22 m elevation on Rua da Estrela match the second plan', () => {
  const mesh = build('estrela-palace', 2026);
  const a = 14.5 * Math.PI / 180, nx = Math.sin(a), nz = Math.cos(a);
  const sample = (u: number) => hit(mesh, new Vector3(18.5 - u * nx + nz, 5.79, -2.7 - u * nz - nx), new Vector3(-nz,0,nx), 1.4);
  for (const axis of [2,6,8.9,11.2,14.05,16.9,20.65]) assert.equal(sample(axis + 0.09), 'glass', String(axis));
  for (const pier of [4,7.45,10,12.6,15.5,18.7]) assert.equal(sample(pier), 'white', String(pier));
});

test('the four loggia arches have open throats, solid piers and a wall behind the walk', () => {
  const mesh = build('estrela-palace', 2026), dir = new Vector3(0,0,-1);
  for (let i = 0; i < 4; i++) {
    const x = -10.1 + (i + 0.5) * 2.575;
    assert.equal(hit(mesh, new Vector3(x,1.73,-10), dir, 2.4), '');
    assert.ok(hit(mesh, new Vector3(x,1.73,-10), dir, 3.4));
    assert.ok(hit(mesh, new Vector3(x,3.41,-10), dir, 0.9));
    if (i) assert.equal(hit(mesh, new Vector3(x - 1.2875,1.73,-10), dir, 1.2), 'stone');
  }
});

test('the lower consulting rooms are absent in 1929, and the 1942 extra storey is omitted', () => {
  const old = build('estrela-terraces',1929), later = build('estrela-terraces',1934);
  assert.ok(!old.some(([name]) => name === 'doorGreen'));
  assert.ok(later.some(([name]) => name === 'doorGreen'));
  const count = (year: number) => build('estrela-terraces', year).reduce((n,[,g]) => n + g.getAttribute('position').count, 0);
  assert.equal(count(1934), count(2026));
});

test('the court is open before the guest house and cloister, and geometry simplifies with distance', () => {
  const earlier = build('estrela',1777), later = build('estrela',1873);
  const at = new Vector3(15,18,-7), down = new Vector3(0,-1,0);
  assert.notEqual(hit(earlier,at,down,17), 'tile');
  assert.equal(hit(later,at,down,17), 'tile');
  for (const year of [1777,1873]) {
    const counts = ([0,1,2] as const).map(d => build('estrela',year,d).reduce((n,[name,g]) => {
      assert.ok(PALETTE[name], name);
      const p = g.getAttribute('position');
      for (let i = 0; i < p.count; i++) assert.ok(Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i)));
      return n + p.count / 3;
    },0));
    assert.ok(counts[0] > counts[1] && counts[1] > counts[2] && counts[0] < 5500 && counts[2] < 500);
  }
});
