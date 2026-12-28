import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { MeshKit } from '../lib/town/build.ts';
import { buildHouse, courtPlan, styleOf } from '../lib/town/houses.ts';
import { PALETTE } from '../lib/town/palette.ts';
import type { House, P, Town } from '../lib/town/city.ts';
import { frontageGap, halvesOf, kingdomStreet, overlapsPlot } from '../scripts/town/earlyPlots.mjs';
import { inheritedPlan } from '../scripts/town/details1500.mjs';
import { groundOf } from '../scripts/town/ground.mjs';
import { footOf } from '../scripts/town/widths.mjs';

const file = (name: string) => new URL('../' + name, import.meta.url);
const data = (id: string) => file('public/' + id + '/town.json.gz');
const town = (id: string): Town => JSON.parse(gunzipSync(readFileSync(data(id))).toString());
const built = ['qulumriya', 'kingdom'].every(id => existsSync(data(id)));
const table = (name: string) => readFileSync(file('sites/catalog/facts/coimbra-1000-1185-' + name + '.tsv'), 'utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(s => s.split('\t'));

test('a bend does not open a crack or duplicate land between two new frontages', () => {
  const ring: P[] = [[6, 3], [-6, 3], [-7, 12], [8, 15]];
  const [a, b] = halvesOf(ring);
  assert.deepEqual(a, [[6, 3], [0, 3], [0.5, 13.5], [8, 15]]);
  assert.deepEqual(a[1], b[0]);
  assert.deepEqual(a[2], b[3]);
  assert.ok(!overlapsPlot(a, b));
  assert.equal(kingdomStreet('rua-do-corpo-de-deus-900'), 'rua-do-corpo-de-deus-1100');
  assert.equal(kingdomStreet('rua-do-loureiro-900'), 'rua-do-loureiro-900');
});

test('both towns retain the bridge axis, forum platform, alcazar and arch', { skip: !built }, () => {
  const old = town('qulumriya'), now = town('kingdom');
  const anchors = (t: Town) => ['forum-platform', 'alcacova', 'roman-arch-ruin'].map(id => {
    const m = t.monuments.find(m => m.id === id)!;
    return [m.site, m.at, m.turn, m.floor];
  });
  assert.deepEqual(anchors(old), anchors(now));
  assert.deepEqual(old.streets.find(s => s.id === 'ponte-romana')!.line, now.streets.find(s => s.id === 'ponte-afonsina')!.line);
  assert.ok(!old.walls.some(w => w.gates.some(g => g.id === 'porta-nova')));
  assert.ok(now.walls.some(w => w.gates.some(g => g.id === 'porta-nova')));
});

test('every 1185 link retains exactly the stated ground and a clear street frontage', { skip: !built }, async () => {
  const before = town('qulumriya'), now = town('kingdom');
  const old = new Map(before.houses.map(h => [h.seed, h]));
  const plots = now.houses.filter(h => h.plot1000);
  assert.equal(new Set(now.houses.map(h => h.seed)).size, now.houses.length);
  const land = await groundOf(fileURLToPath(file('public/kingdom/dem/14')));
  const rings: P[][] = now.houses.map(h => footOf(h));
  const groups = new Map<number, House[]>();
  for (const h of plots) {
    const { seed, part, street, from650 } = h.plot1000!, prior = old.get(seed)!;
    const ring = footOf(h);
    assert.ok(prior && prior.kind !== 'farm');
    assert.equal(!!from650, !!prior.plot650);
    assert.equal(styleOf(h, 1185), 'medieval');
    assert.equal(h.turn, prior.turn);
    assert.ok(Math.abs(h.floor - prior.floor) <= 1.5 && h.floor - h.foot <= 4);
    assert.equal(part !== 0, prior.w >= 10.8);
    const lot = part ? halvesOf(footOf(prior))[part - 1] : footOf(prior);
    assert.deepEqual(inheritedPlan(h), lot);
    if (h.seed !== 1013730996) assert.deepEqual(ring, lot);
    else for (const [i,p] of ring.entries()) {
      const shift=Math.hypot(p[0]-lot[i][0],p[1]-lot[i][1]);
      if (i===0 || i===3) assert.ok(shift>.00564 && shift<.00565);
      else assert.equal(shift,0);
    }
    if (!part) assert.equal(h.seed, prior.seed);
    assert.equal(h.kind === 'court', prior.kind === 'court' && !part);
    if (h.kind === 'court') assert.deepEqual(courtPlan(ring).inner, courtPlan(footOf(prior)).inner);
    assert.ok(frontageGap(prior, before.streets.find(s => s.id === street)) <= 3);
    assert.ok(frontageGap(h, now.streets.find(s => s.id === kingdomStreet(street))) <= 3);
    for (const [j, other] of now.houses.entries()) if (other !== h) {
      assert.ok(!overlapsPlot(ring, rings[j]), h.seed + ' / ' + other.seed);
    }
    for (const level of [0, 1, 2] as const) {
      const kit = new MeshKit();
      buildHouse(kit, h, 1185, level, land);
      const parts = kit.finish();
      assert.ok(parts.size);
      for (const [mat, geom] of parts) {
        assert.ok(mat in PALETTE && Number.isFinite(geom.boundingSphere?.radius), String(h.seed));
        geom.dispose();
      }
    }
    const group = groups.get(seed) ?? [];
    group.push(h);
    groups.set(seed, group);
  }
  const sheet = readFileSync(file('sites/catalog/early-coimbra/kingdom-plans.js'), 'utf8');
  const { marks, plans } = JSON.parse(sheet.slice(sheet.indexOf('{'), sheet.lastIndexOf('}') + 1));
  assert.deepEqual(plans.map((p: Town) => p.houses.length), [before.houses.length, now.houses.length]);
  assert.equal(marks.length, groups.size);
  const forward = readFileSync(file('sites/catalog/early-coimbra/to-1185.js'), 'utf8');
  const keys: number[] = JSON.parse(forward.slice(forward.indexOf('['), forward.lastIndexOf(']') + 1));
  assert.deepEqual(keys, marks.filter((m: { from650: boolean }) => m.from650).map((m: House) => m.seed));
  const earlier = readFileSync(file('sites/catalog/facts/coimbra-100-650-1000-plots.tsv'), 'utf8')
    .trimEnd().split(/\r?\n/).slice(1).map(row => Number(row.split('\t')[1]));
  assert.deepEqual(new Set(keys), new Set(earlier.filter(seed => groups.has(seed))));
  assert.deepEqual(new Set(marks.map((p: {how: string}) => p.how)), new Set(['whole', 'yard', 'both', 'half']));
  for (const mark of marks) {
    const children = groups.get(mark.seed)!;
    assert.equal(mark.from650, !!old.get(mark.seed)!.plot650);
    assert.deepEqual(mark.next.map((h: House) => h.seed), children.map(h => h.seed));
    assert.equal(mark.how, children.length === 2 ? 'both' : children[0].plot1000!.part ? 'half' :
      children[0].kind === 'court' ? 'yard' : 'whole');
  }
  const links = table('plots'), review = table('review');
  assert.equal(links.length, plots.length);
  assert.equal(review.length, old.size);
  assert.equal(review.filter(r => Number(r[7])).length, groups.size);
  assert.equal(new Set(links.map(r => r[14])).size, links.length);
  for (const row of links) {
    const h = plots.find(t => t.seed === Number(row[14]))!;
    assert.equal(row[0], 'догадка');
    assert.equal(h.plot1000!.seed, Number(row[5]));
    assert.equal(h.plot1000!.part, Number(row[2]));
    assert.equal(h.floor, Number(row[22]));
  }
});
