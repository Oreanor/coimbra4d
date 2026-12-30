import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MeshKit } from '../src/world3d/landmarks/meshKit.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { altaCourts } from '../lib/town/monuments/altaCourts.ts';
import { Solids } from '../lib/town/solids.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { Monument } from '../lib/town/city.ts';

const models: Monument[] = JSON.parse(readFileSync(new URL('../data/monuments.json', import.meta.url), 'utf8'));
const model = (id: string) => {
  const m = models.find(m => m.id === id);
  assert.ok(m, id);
  return m;
};
function draw(id: string, year: number, detail: 0 | 1 | 2 = 0) {
  const kit = new MeshKit(), m = model(id);
  MONUMENTS[m.kind](kit, m, (x, z) => x * 0.05 + z * 0.04, detail, year);
  return kit.finish();
}

test('Alta exterior geometry is finite, coloured and within the mesh budget', () => {
  const errors: string[] = [];
  for (const id of ['jesus-college', 'jesuits-east-old', 'natural-history', 'se-nova-cloister', 'se-nova-sacristy', 'caldeiras', 'laboratorio-chimico']) {
    const m = model(id);
    for (const year of [1570, 1660, 1777, 1873, 2026]) {
      if (year < m.from || year >= (m.to ?? Infinity)) continue;
      for (const detail of [0, 1, 2] as const) {
        let n = 0;
        for (const [material, geom] of draw(id, year, detail)) {
          assert.ok(PALETTE[material], material);
          const p = geom.getAttribute('position');
          assert.ok(p.array.every(Number.isFinite));
          n += p.count / 3;
        }
        if (!n || n > [15000, 3000, 300][detail]) errors.push([id, year, detail, n].join(' '));
      }
    }
  }
  assert.deepEqual(errors, []);
});

test('old and raised halves of Jesus follow different roof phases', () => {
  function ridges(year: number) {
    const p = draw('jesus-college', year).get('tile')!.getAttribute('position');
    const high = [0, 0];
    for (let i = 0; i < p.count; i++) {
      const side = p.getX(i) < -5 ? 0 : 1;
      high[side] = Math.max(high[side], Math.round(100 * p.getY(i)));
    }
    return high;
  }
  assert.deepEqual(ridges(1570), [1222, 1222]);
  assert.deepEqual(ridges(1660), [1222, 1222]);
  assert.deepEqual(ridges(1777), [1222, 1630]);
  assert.deepEqual(ridges(1873), [1630, 1630]);
  assert.deepEqual(ridges(2026), [1630, 1630]);
});

test('courts have a floor and no imaginary roof, while the adjacent range stays solid', () => {
  for (const m of models) {
    const courts = altaCourts(m.id);
    if (!courts) continue;
    const floor = m.floor ?? 90;
    const solids = new Solids({ houses: [], walls: [], monuments: [{ ...m, at: [0, 0], turn: 180, floor }] });
    for (const { box: [l, t, r, b], level, centre } of courts) {
      const x = (l + r) / 2, z = centre ?? (t + b) / 2;
      assert.ok(z > t && z < b, m.id);
      assert.equal(solids.top(toLngLat(x, z), () => floor), null, m.id);
      assert.equal(solids.raisedFloor(x, z, null), floor + level, m.id);
    }
    // Low stumps at the abandoned forum have no full-height roof.
    const corner = solids.top(toLngLat(1 - m.size[0] / 2, -1), () => floor);
    // At São João this point is under the lean-to, one metre in from
    // both exterior walls. A pedestrian can stand under the roof.
    if (m.id === 'sao-joao-cloister') {
      assert.equal(corner, null);
      const at = toLngLat(1 - m.size[0] / 2, -1);
      assert.ok(solids.verticalStop(at, floor + 1.8, floor + 8, () => floor) < floor + 4);
      assert.ok(solids.blocked(toLngLat(-m.size[0] / 2, -1), floor + 1.7, () => floor));
    } else assert.equal(corner != null, m.id !== 'forum-ruin', m.id);
  }
});

test('the elevated link to Jesus disappears before the Pombaline view', () => {
  const left = (year: number) => {
    const p = draw('artes', year).get('tile')!.getAttribute('position');
    let x = 0;
    for (let i = 0; i < p.count; i++) x = Math.min(x, p.getX(i));
    return x;
  };
  assert.ok(left(1660) < -52);
  assert.ok(left(1777) > -40);
});

test('1660 lane has headroom, the covered link stops a vertical climb, and it is gone by 1777', () => {
  const at = toLngLat(-45, -66);
  for (const year of [1660, 1777]) {
    const m = model('artes');
    const scene = new Solids({ year, houses: [], walls: [], monuments: [{ ...m, floor: 108.2, at: [0, 0], turn: 180 }] });
    assert.equal(scene.blocked(at, 101.8, () => 100), false);
    assert.equal(scene.blocked(at, 104.5, () => 100), year === 1660);
    assert.equal(scene.top(at, () => 100), null);
  }
});

test('Caldeiras keeps all three arch sills above the uphill end of the landing', () => {
  const kit = new MeshKit(), m = model('caldeiras');
  MONUMENTS[m.kind](kit, m, x => x > 5 ? 1.4 : 0, 0, 2026);
  const glass = kit.finish().get('glass')!.getAttribute('position');
  const bottoms = [Infinity, Infinity, Infinity];
  for (let i = 0; i < glass.count; i++) {
    if (Math.abs(glass.getZ(i)) > 0.6) continue;
    const x = glass.getX(i), bay = x < -3 ? 0 : x > 3 ? 2 : 1;
    bottoms[bay] = Math.min(bottoms[bay], glass.getY(i));
  }
  for (const height of bottoms) assert.ok(height > 1.4 && height < 1.8, String(height));
});

test('each use in the six-book reader has a specific target and a separate journal record', () => {
  const load = (file: string) => readFileSync(new URL('../sites/catalog/' + file, import.meta.url), 'utf8');
  const pages = new Map(load('coimbra-676/pages.tsv').trim().split(/\r?\n/).slice(1).map(l => {
    const fields = l.split('\t');
    return [fields[3], fields[0]] as const;
  }));
  type Use = { model: string; status: string; target: string; goal: string; result: string; question: string; ref: string };
  const entries: Record<string, Use[]> = JSON.parse(load('coimbra-676/uses.js').replace(/^window.modelUses676=/, '').trim().replace(/;$/, ''));
  const for250 = entries['250'].map(r => r.model);
  assert.ok(for250.includes('bishops-palace-old') && for250.includes('sao-joao-cloister'));
  const seen = new Set<string>();
  for (const line of load('usage-log.tsv').split(/\r?\n/)) {
    const [source, , target, purpose, , result, question, ref] = line.split('\t');
    const page = pages.get(source.replace(/^docs\//, ''));
    if (page) seen.add(JSON.stringify([page, target, purpose, result, question, ref]));
  }
  for (const [page, uses] of Object.entries(entries)) for (const r of uses) {
    const purpose = (r.status === 'used' ? 'Использовано для ' : 'Сверка для ') + r.model + ' · ' + r.goal;
    assert.ok(seen.has(JSON.stringify([page, r.target, purpose, r.result, r.question, r.ref])), page + ' ' + purpose);
  }
});
