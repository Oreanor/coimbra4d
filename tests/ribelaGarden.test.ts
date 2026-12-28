import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { stands, type Monument, type Street, type Wall } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { MeshKit } from '../lib/town/build.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { streetGrade } from '../lib/town/streetGrade.ts';
import { courseOf } from '../lib/town/paving.ts';
import { pathOf } from '../lib/town/walls.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL('../' + file + '.json', import.meta.url), 'utf8'));
const fountains = (read('data/monuments') as Monument[]).filter(m => m.site === 'fonte-nova');
const banks = (read('data/walls') as Wall[]).filter(w => w.id.startsWith('horta-da-ribela-'));

test('the early spring has one low basin, no 1725 front and no second site upstream', () => {
  for (const year of [1139,1185,1395,1500,1570,1660,1724,1725,1777,1873]) {
    const current = fountains.filter(m => stands(m, year));
    assert.deepEqual(current.map(m => m.kind), [year < 1725 ? 'ribelaSpring' : 'maskFountain']);
  }
  const m = fountains.find(m => m.kind === 'ribelaSpring')!;
  assert.equal(m.trust, 'guess');
  for (const detail of [0,1,2] as const) {
    const kit = new MeshKit();
    const slope = (x:number,z:number) => .58 - z * .19 + x * .02;
    MONUMENTS[m.kind](kit, m, slope, detail, 1500);
    const parts = kit.finish();
    assert.ok(parts.has('water'));
    for (const [name,geo] of parts) {
      const p = geo.getAttribute('position');
      assert.ok(PALETTE[name] && p.array.every(Number.isFinite));
      for (let i=0;i<p.count;i++) {
        const height = p.getY(i) - slope(p.getX(i),p.getZ(i));
        assert.ok(height < 1.8);
        if (name === 'water') assert.ok(height > .2);
      }
    }
  }
});

test('both garden phases leave a public way from a service opening to the road by the spring', () => {
  const brook = pathOf(read('scripts/old/old').runa);
  for (const year of [1500,1570,1660,1777,1873]) {
    const file = new URL('../public/y' + year + '/town.json.gz', import.meta.url);
    const town: {streets:Street[],walls:Wall[]} = JSON.parse(gunzipSync(readFileSync(file)).toString());
    const lane = town.streets.find(s => s.id === 'estrada-baixa-da-ribela');
    const walls = town.walls.filter(w => w.id.startsWith('horta-da-ribela-'));
    assert.deepEqual(walls, banks.filter(w => stands(w, year)));
    if (year === 1873) { assert.equal(lane, undefined); continue; }
    assert.ok(lane);
    assert.equal(walls.length, 1);
    const [w] = walls;
    assert.equal(w.trust, 'guess');
    assert.ok(!w.teeth && !w.towers.length && w.kind === 'garden');
    assert.deepEqual(lane.line[0], w.gates[0].at);
    const end = town.streets.find(s => s.id === (year < 1600 ? 'rua-da-fonte-nova-1213' : 'estrada-de-entre-muros-1600-alem'))!;
    assert.ok(end.line.some(([x,z]) => x === lane.line.at(-1)![0] && z === lane.line.at(-1)![1]));
    const ground = (x:number,z:number) => 26 + .05*x + .18*z;
    const curve = courseOf(lane), grade = streetGrade(lane,ground,lane.width/2);
    for (let d=0;d<curve.length;d+=.5) {
      const p = curve.spot(d);
      for (const u of [-lane.width/2,0,lane.width/2]) {
        const rise = grade(d,u) - ground(p.x+p.nx*u,p.z+p.nz*u);
        assert.ok(rise >= 0 && rise < .036);
      }
    }
    const road = pathOf(lane.line), side = pathOf(w.line);
    for (let d=3;d<road.length;d+=.5) {
      const {x,z} = road.spot(d);
      for (const edge of [brook,side]) {
        const p = edge.spot(edge.nearest([x,z]).s);
        assert.ok(Math.hypot(p.x-x,p.z-z) > lane.width / 2 + w.thick, year+' at '+d);
      }
    }
  }
});
