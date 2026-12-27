import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url),'utf8'));
const items: Monument[] = read('monuments');
const item = (id: string) => items.find(m => m.id === id)!;
const old = item('cruz-de-celas-old'), copy = item('cruz-de-celas'), statue = item('aguiar');

function draw(m: Monument, year: number, detail: Detail = 0) {
  const kit = new MeshKit();
  MONUMENTS[m.kind](kit,m,()=>0,detail,year);
  return kit.finish();
}

test('the two crosses mark one site in consecutive snapshots, Aguiar arrives after 1873', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [old,copy,statue] };
  for (const {year} of YEARS) {
    const ids = cityIn(city,year).monuments.map(m=>m.id);
    assert.deepEqual(ids,year<1623 ? [] : year<1913 ? [old.id] : [year===1934 ? old.id : copy.id,statue.id]);
  }
  assert.equal(old.site,copy.site);
  assert.equal(old.trust,'guess');
  assert.ok(read('cards/cruz-de-celas').of.includes(old.id));
  assert.ok(read('cards/monumento-joaquim-antonio-de-aguiar').of.includes(statue.id));
});

test('the quill rises from the extended right fist and the paper curves over the left', () => {
  const then=draw(statue,1934), now=draw(statue,2026);
  assert.ok(then.has('iron') && !now.has('iron'));
  const pts=now.get('bronzePatina')!.getAttribute('position');
  assert.equal(pts.count,then.get('bronze')!.getAttribute('position').count);
  const has=(x:number,y:number,z:number) => {
    for(let i=0;i<pts.count;i++) if (Math.hypot(pts.getX(i)-x,pts.getY(i)-y,pts.getZ(i)-z)<.035) return true;
    return false;
  };
  assert.ok(has(-.704,6.783,-1.828),'quill tip');
  assert.ok(has(.664,7.01,-1.54),'paper above the hand');
  assert.ok(has(.33,6.66,-1.5),'hanging edge of paper');
});

test('only the copy has the third inscription on the step below the base', () => {
  for (const cross of [old,copy]) {
    const parts=draw(cross,cross===old ? 1934 : 2026);
    const text=parts.get('stoneSeFoot')!.getAttribute('position');
    let step=false;
    for(let i=0;i<text.count;i++) if(text.getY(i)<.88) step=true;
    assert.equal(step,cross===copy);
    assert.equal(parts.has('settsDark'),cross===copy);
  }
});

test('the reduced casts retain height, valid normals and decreasing triangle counts', () => {
  for (const m of [old,copy,statue]) {
    let previous=Infinity;
    for(const detail of [0,1,2] as const) {
      let count=0, top=-Infinity;
      const normal=new Vector3();
      for(const [key,geom] of draw(m,m===old ? 1934 : 2026,detail)) {
        assert.ok(key in PALETTE,key);
        const pos=geom.getAttribute('position'), n=geom.getAttribute('normal');
        count+=pos.count/3;
        for(let i=0;i<pos.count;i++) {
          top=Math.max(top,pos.getY(i));
          assert.ok(Number.isFinite(pos.getX(i)+pos.getZ(i)));
          assert.ok(Math.abs(normal.fromBufferAttribute(n,i).length()-1)<.001);
        }
      }
      assert.ok(Math.abs(top-m.size[2])<.045,`${m.id} detail ${detail} height ${top}`);
      assert.ok(count<previous);
      previous=count;
    }
  }
});
