import { readFileSync } from 'node:fs';
import { Triangle, Vector3 } from 'three';
import test from 'node:test';
import assert from 'node:assert/strict';
import { frameOf, MeshKit } from '../lib/town/build.ts';
import { flameUrn } from '../lib/town/monuments/flameUrn.ts';
import { unpack } from '../lib/town/unpack.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { GATE_TOP, gateSill } from '../lib/town/monuments/viaLatinaMarble.ts';
import { PORTICO, viaLatinaMarbles } from '../lib/town/monuments/viaLatinaSites.ts';
import { Builder, plotsOf, whole } from '../lib/town/squares.ts';

const town = (year: string) => unpack(readFileSync(new URL('../public/' + year + '/town.json.gz', import.meta.url)));
const flat = () => -5;
type Town = Awaited<ReturnType<typeof town>>;
const pieces = (t: Town) => t.monuments.filter(m => m.kind === 'viaLatinaMarble');
const points = (t: Town, id: string, detail: 0 | 1 | 2 = 0) => {
  const m = t.monuments.find(it => it.id === id)!, kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, flat, detail, t.year);
  return [...kit.finish()].flatMap(([matter, g]) => { const p = g.getAttribute('position'); return Array.from({ length: p.count }, (_, i) => ({ matter, v: new Vector3().fromBufferAttribute(p, i) })); });
};

test('the marbles come with the portico of 1701 and the gate of 1725', async () => {
  for (const [id, n] of [['y1660', 0], ['y1777', 12], ['y1873', 12], ['today', 12]] as const) assert.equal(pieces(await town(id)).length, n, id);
});

test('every marble is a near mesh that keeps to its place', async () => {
  const t = await town('today');
  for (const m of pieces(t)) {
    assert.equal(points(t, m.id, 1).length + points(t, m.id, 2).length, 0, m.id);
    const all = points(t, m.id), [w, d, h] = m.size;
    assert.ok(all.length / 3 > 5000 && all.length / 3 < 50000, m.id + ' ' + all.length / 3);
    for (const { matter, v } of all) {
      assert.equal(matter, m.id === 'via-latina-urns' ? 'carvedKerb' : 'marble');
      assert.ok(Math.abs(v.x) <= w / 2 && v.z > -d / 2 - .06 && v.z < d && v.y < h, m.id + ' ' + v.toArray());
    }
    assert.ok(viaLatinaMarbles[m.id]);
  }
});

test('the group stands on the deck under the vault, the arms lie on the gable, both statues on their pedestals', async () => {
  const t = await town('today'), low = (id: string) => points(t, id).reduce((y, p) => Math.min(y, p.v.y), 1e9), top = (id: string) => points(t, id).reduce((y, p) => Math.max(y, p.v.y), -1e9);
  assert.ok(Math.abs(low('via-latina-frame') - PORTICO.deck) < .01);
  assert.ok(top('via-latina-frame') < 10.9, 'below the crown of the arch');
  assert.ok(low('via-latina-arms') > 12.15 && top('via-latina-arms') < 15, 'between the two cornices');
  assert.ok(low('via-latina-scrolls') > 12.15);
  assert.ok(low('via-latina-wisdom') < PORTICO.ridge + .2 && low('via-latina-wisdom') > PORTICO.ridge);
  assert.ok(Math.abs(low('minerva-wisdom') - gateSill(flat()) - GATE_TOP) < .01);
  // the portico and the gate reach up to the feet of the statues
  const at = (host: string, statue: string) => {
    const m = t.monuments.find(it => it.id === host)!, s = t.monuments.find(it => it.id === statue)!;
    const foot = new Vector3(0, 0, 0).applyMatrix4(frameOf(s.at, s.turn, s.floor)).applyMatrix4(frameOf(m.at, m.turn, m.floor).invert());
    return points(t, host).filter(p => p.matter !== 'glass' && Math.hypot(p.v.x - foot.x, p.v.z - foot.z) < .6).reduce((y, p) => Math.max(y, p.v.y), -1e9);
  };
  assert.ok(Math.abs(at('via-latina', 'via-latina-wisdom') - low('via-latina-wisdom')) < .02, 'ridge ' + at('via-latina', 'via-latina-wisdom') + ' ' + low('via-latina-wisdom'));
  assert.ok(Math.abs(at('minerva-stair', 'minerva-wisdom') - low('minerva-wisdom')) < .02, 'gate ' + at('minerva-stair', 'minerva-wisdom') + ' ' + low('minerva-wisdom'));
});

test('normals face out after the town worker has turned and packed them, also on the halves turned over', async () => {
  const t = await town('today');
  for (const it of pieces(t)) {
    const isolated = { year: t.year, monuments: [it], houses: [], walls: [], streets: [] };
    const plots = plotsOf(isolated), builder = new Builder(isolated, flat, plots);
    const { at, out, index } = whole(builder.build([...plots.values()].find(p => p.detail === 0)!.key));
    const tri = new Triangle(), face = new Vector3(), normal = new Vector3();
    let wrong = 0, n = 0;
    for (let i = 0; i < index.length; i += 3) {
      tri.a.fromArray(at, 3 * index[i]); tri.b.fromArray(at, 3 * index[i + 1]); tri.c.fromArray(at, 3 * index[i + 2]);
      if (tri.getArea() < .00001) continue;
      tri.getNormal(face); n++;
      for (let j = 0; j < 3; j++) if (face.dot(normal.fromArray(out, 4 * index[i + j]).divideScalar(127)) <= 0) wrong++;
    }
    assert.ok(n > 2000 && wrong / n < .01, it.id + ' ' + wrong + ' of ' + n);
    assert.equal(builder.troubles.size, 0);
  }
});

test('the burning urns of the gable are whole: no slit between their turned lengths', () => {
  for (const detail of [0, 1] as const) {
    const kit = new MeshKit(); kit.material = 'stone'; flameUrn(kit, 0, 0, 0, detail);
    const p = kit.finish().get('stone')!.getAttribute('position'), key = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2000)).join(), edges = new Map<string, number>();
    for (let i = 0; i < p.count; i += 3) for (let j = 0; j < 3; j++) { const a = key(i + j), b = key(i + (j + 1) % 3); if (a !== b) edges.set(a < b ? a + ' ' + b : b + ' ' + a, (edges.get(a < b ? a + ' ' + b : b + ' ' + a) ?? 0) + 1); }
    // open are only the ring it stands on and the roots of the flames, sunk in the lip
    const open = [...edges].filter(([, n]) => n % 2).map(([e]) => e.split(' ').map(q => +q.split(',')[1] / 2000));
    for (const [a, b] of open) assert.ok(Math.max(a, b) < .02 || Math.min(a, b) > (detail ? 2 : 1.5), 'open at ' + a + ' ' + b);
  }
});
