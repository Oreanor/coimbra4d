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
const old = item('cruz-de-celas-old'), tram = item('cruz-de-celas-1956'), copy = item('cruz-de-celas'), statue = item('aguiar');

function draw(m: Monument, year: number, detail: Detail = 0) {
  const kit = new MeshKit();
  MONUMENTS[m.kind](kit,m,()=>0,detail,year);
  return kit.finish();
}

test('the two crosses mark one site in consecutive snapshots, Aguiar arrives after 1873', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [old,tram,copy,statue] };
  for (const {year} of YEARS) {
    const ids = cityIn(city,year).monuments.map(m=>m.id);
    assert.deepEqual(ids,year<1623 ? [] : year<1913 ? [old.id] : [year===1934 ? old.id : year===1960 ? tram.id : copy.id,statue.id]); // (1960: the copy between the tracks of the tram, year-1960/stops.md, ticket 1215)
  }
  assert.equal(old.site,copy.site);
  assert.equal(tram.site,copy.site);
  assert.equal(old.trust,'guess');
  assert.ok(read('cards/cruz-de-celas').of.includes(old.id));
  assert.ok(read('cards/monumento-joaquim-antonio-de-aguiar').of.includes(statue.id));
});

test('the quill rises from the extended right fist and the sheet curves over the left hand', () => {
  const then=draw(statue,1934), now=draw(statue,2026);
  // The iron fence of 1913 still stood in 2020; in 1934 it went round a wider bed, which is an entry of its own.
  assert.ok(draw(item('portagem-bed-1913'),1934).has('iron') && now.has('iron'));
  const pts=now.get('bronzePatina')!.getAttribute('position');
  assert.equal(pts.count,then.get('bronze')!.getAttribute('position').count);
  let quill=0, sheet=0, crown=0;
  for (let i=0;i<pts.count;i++) {
    const x=pts.getX(i), y=pts.getY(i);
    if (x<-.8) quill=Math.max(quill,y);
    if (x>.8) sheet=Math.max(sheet,y);
    crown=Math.max(crown,y);
  }
  assert.ok(quill>8.9 && quill<9.3,`quill ${quill}`);
  assert.ok(sheet>8.9 && sheet<9.3,`sheet ${sheet}`);
  assert.ok(crown-quill>1,`crown ${crown}`);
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
