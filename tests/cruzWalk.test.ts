import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { Town } from '../lib/town/city.ts';
import { toLngLat } from '../lib/town/coordinates.ts';
import { cruzGallery, cruzInterior, cruzLevel, cruzLocal, cruzSubsoil } from '../lib/town/monuments/cruzLevels.ts';
import monuments from '../data/monuments.json' with { type: 'json' };
import { COURT, mangaPlace } from '../lib/town/monuments/mangaFrame.ts';
import { gateWalks, mangaWalks, openBay, WALK_DEPTH, type Arcade } from '../lib/town/monuments/cruzArcades.ts';
import { Solids } from '../lib/town/solids.ts';
import { YEARS } from '../lib/town/years.ts';

const a = 261.25 * Math.PI / 180;
const world = (x: number, z: number) => [
  -277.1 - x * Math.cos(a) + z * Math.sin(a),
  -201.8 - x * Math.sin(a) - z * Math.cos(a),
] as const;
const local = (x: number, z: number) => toLngLat(...world(x, z));
/** A place in the garden of the Manga, metres from its temple to the south and west, in the frame of the monastery. */
const garden = (x: number, z: number) => cruzLocal(...mangaPlace(x, z));
const ground = () => 20;

for (const { id, year } of YEARS.filter(y => y.year >= 1185)) {
  test(`Santa Cruz ${year}: pedestrian clearance in the published city`, () => {
    const town: Town = JSON.parse(gunzipSync(readFileSync(`public/${id}/town.json.gz`)).toString());
    // the fountain of the Manga where its record has it now: the published slices get it with their next build
    const at = monuments.find(m => m.id === 'manga')!;
    town.monuments = town.monuments.map(m => m.id === 'manga' ? { ...m, at: [at.at[0], at.at[1]], turn: at.turn } : m);
    const solids = new Solids({ ...town, houses: town.houses.filter(h => Math.hypot(h.at[0] + 230, h.at[1] + 236) < 185) });
    const pass = (at: ReturnType<typeof local>, eye: number) => {
      assert.equal(solids.top(at, ground), null, String(at));
      assert.equal(solids.blocked(at, eye, ground), false, String(at));
    };
    pass(local(-6, 27), 22);
    assert.equal(cruzInterior(...world(-6, 27), year), false);
    assert.equal(cruzInterior(...world(-30, -47), year), true);
    pass(toLngLat(-290, -175), 23);
    pass(toLngLat(-272, -179), 23);
    pass(local(-30, -47), 22);
    pass(local(-30, -39), 22);
    assert.equal(solids.blocked(local(-30, -39),27,ground),year<1517);
    if(year>=1522) {
      pass(local(-30,-39),27.25);
      assert.ok(solids.blocked(local(-30,-39),25.5,ground));
      assert.ok(solids.blocked(local(-30,-39),29,ground));
      pass(local(-14.65,-36.9),22);
      pass(local(-12.75,-36.9),27.25);
    }
    assert.ok(solids.blocked(local(year < 1517 ? -39 : -48, -50), 22, ground));
    // Entering a door must leave the outer jambs and the upper floor solid.
    const follow=(a:number,b:number,x:number,z:number,upper=false) => {
      const n=Math.ceil(Math.hypot(x-a,z-b)/.09);
      let previous: number | null = null;
      for(let i=0;i<=n;i++){
        const X=a+(x-a)*i/n,Z=b+(z-b)*i/n;
        const h=cruzGallery(...world(X,Z),year,upper?27.25:22) ?? cruzLevel(...world(X,Z),year);
        assert.ok(h!=null, `missing floor ${X},${Z}`);
        assert.ok(previous==null || Math.abs(previous-h)<.21, `high step ${X},${Z}`);
        pass(local(X,Z),h+1.7);
        previous=h;
      }
    };
    if(year<1517){
      follow(-13.41,-33.32,-13.41,-39);
      assert.ok(solids.blocked(local(-15.1,-36),22,ground));
    }else{
      follow(-14.65,-39.475,-14.65,-31.58);
      follow(-14.65,-31.58,-12.75,-31.58);
      follow(-12.75,-31.58,-12.75,-39.475,true);
      follow(-39.96,-39.475,-39.96,-68.275,true);
      follow(-39.96,-68.275,-9.46,-68.275,true);
      follow(-9.46,-68.275,-9.46,-39.475,true);
      follow(-9.46,-39.475,-39.96,-39.475,true);
      // A deck extending into the stairwell arrests the eye on descent.
      assert.equal(solids.verticalStop(local(-12.75,-36.3),27.25,27.15,ground),27.15);
      if(year<1876){
        follow(-23.25,-5.1,-23.25,-12);
        follow(-32.01,-25,-32.01,-39);
        follow(-38.4,-68.3,-38.4,-84.33);
        assert.ok(solids.blocked(local(-29,-32),22,ground));
        assert.ok(solids.blocked(local(-35,-76),24,ground));
      }else{
        follow(.49,.39,.49,-38.65);
        follow(.49,-38.65,-9.46,-38.65);
        follow(...garden(year < COURT.from ? -31.7 : COURT.north + .1, 0), ...garden(-11.25, 0));
        assert.ok(solids.blocked(local(-38.4,-76),24,ground));
      }
    }
    if (year < 1517) {
      for (let z = -62.9; z < -38.7; z += .1) pass(local(-8.85, z), 22.02);
      assert.ok(solids.blocked(local(-21.1, -50.85), 22, ground));
      assert.ok(solids.blocked(local(-10.4, -50.85), 22, ground));
      pass(local(-26.45, -40.4), 22.02);
      assert.ok(solids.blocked(local(-23, -40.4), 22, ground));
    } else {
      assert.ok(solids.blocked(local(-24.71, -41.105), 22, ground));
      assert.ok(solids.blocked(local(-14.21, -64.375), 22, ground));
      const levels = Array.from({length: 50}, (_,i) => cruzLevel(...world(-31.04, -39.5 - i / 10), year)!);
      assert.ok(levels.every((h,i) => !i || Math.abs(h - levels[i - 1]) < .2));
    }
    const gallery = (arc: Arcade, floor: number) => {
      const point = (u: number, depth: number) => {
        const v = arc.edge + arc.outward * depth;
        return arc.axis === 'x' ? [v, u] as const : [u, v] as const;
      };
      const bay = (arc.end - arc.start) / arc.bays;
      for (let k = 0; k < arc.bays; k++) {
        const u = arc.start + (k + .5) * bay;
        if (!openBay(arc, k, year)) {
          assert.ok(solids.blocked(local(...point(u, .25)), floor + 1.7, ground));
          continue;
        }
        for (const depth of [.25, 1, 1.7]) {
          const xy = point(u, depth);
          pass(local(...xy), floor + 1.7);
          assert.ok(cruzInterior(...world(...xy), year));
          assert.ok(Math.abs(cruzLevel(...world(...xy), year)! - floor) < .001);
        }
        const doorway = (arc === gateWalks[0] && k === 1) || (arc === gateWalks[2] && k === 3);
        assert.equal(solids.blocked(local(...point(u, WALK_DEPTH + .2)), floor + 1.7, ground), !doorway);
        assert.ok(solids.blocked(local(...point(u, 1.6)), floor + 5, ground));
        assert.ok(solids.blocked(local(...point(u + bay / 2, .25)), floor + 1.7, ground));
      }
    };
    if (year >= 1530 && year < 1876) for (const a of gateWalks) gallery(a, 20.45);
    if (year >= 1535 && year < 1935) for (const a of mangaWalks.slice(year >= 1888 ? 1 : 0)) gallery(a, 24.075);
    if (year >= 1533) {
      // The four stairs and diagonal bridges remain clear of the channels.
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        for (let r = 1.6; r < (k % 2 ? 4.12 : 9); r += .1) {
          const [x, z] = garden(Math.cos(a) * r, Math.sin(a) * r);
          pass(local(x,z), cruzLevel(...world(x,z), year)! + 1.7);
        }
      }
      assert.ok(solids.blocked(local(-21, -93), 25.8, ground));
      assert.equal(cruzInterior(...world(-2.45, -112.34), year), year < 1935 || year >= COURT.from);
      pass(local(0, 1.6), 21);
      if (year >= 1858) {
        assert.equal(solids.blocked(local(0, 2.84), 21, ground), year <= 1990);
        assert.ok(solids.blocked(local(2.47, 2.84), 21, ground));
        pass(local(0, 4), 21.7);
      }
      pass(local(-30, -86), 25.8);
      pass(local(-23.6, -93), 25.8);
      assert.ok(solids.blocked(local(...garden(0, 0)), 26.8, ground));
      assert.ok(solids.blocked(local(-24.71, -53.875), 22, ground));
      assert.equal(cruzSubsoil(...world(6.1, 0), year, 22), 22);
      assert.equal(cruzSubsoil(...world(0, 7.1), year, 22), 22);
      assert.ok(cruzSubsoil(...world(0, 0), year, 22) < 19.2);
    }
  });
}
