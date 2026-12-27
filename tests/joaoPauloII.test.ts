import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { YEARS } from '../lib/town/years.ts';

const id='papa-joao-paulo-ii';
const data=(name:string)=>JSON.parse(readFileSync(new URL(`../data/${name}.json`,import.meta.url),'utf8'));
const pope: Monument=data('monuments').find((m:Monument)=>m.id===id);

function draw(detail: Detail) {
  const kit=new MeshKit();
  MONUMENTS[pope.kind](kit,pope,()=>0,detail,2026);
  return kit.finish();
}

test('João Paulo II stands at the museum coordinates from the year of the unveiling',()=>{
  const city={streets:[],quarters:[],walls:[],monuments:[pope]};
  for(const year of [1982,1984,1985,...YEARS.map(y=>y.year)]) {
    assert.equal(cityIn(city,year).monuments.length,year>=1985 ? 1 : 0);
  }
  assert.equal(data('cards/'+id).from,pope.from);
  const [x,z]=data('sites').find((site:{id:string})=>site.id===pope.site).at;
  const centre=new Vector3(0,0,-pope.size[1]/2).applyMatrix4(frameOf(pope.at,pope.turn,0));
  assert.ok(Math.hypot(centre.x-x,centre.z-z)<.02);
  assert.ok(Math.hypot(x-482.93,z-245.52)<.02);
});

test('the granite pedestal has a square section with cut corners above the limestone',()=>{
  const stone=draw(0).get('limeGrey')!.getAttribute('position');
  const vertices=new Set<string>();
  for(let i=0;i<stone.count;i++) {
    const x=stone.getX(i), y=stone.getY(i), z=stone.getZ(i)+pope.size[1]/2;
    if(Math.abs(y-.4)<.001) vertices.add([x,z].map(v=>v.toFixed(3)).join(','));
    assert.ok(Math.abs(Math.max(Math.abs(x),Math.abs(z))-.675)<.001);
    assert.ok(Math.min(Math.abs(x),Math.abs(z))<.675);
  }
  assert.equal(vertices.size,8);
});

test('both hands rise above the head in each cast, with the right one higher',()=>{
  let last=Infinity;
  for(const detail of [0,1,2] as const) {
    const parts=draw(detail);
    let count=0, right=0, left=0, head=0;
    for(const [key,geom] of parts) {
      assert.ok(key in PALETTE,key);
      const points=geom.getAttribute('position'), normals=geom.getAttribute('normal');
      const n=new Vector3();
      count+=points.count/3;
      for(let i=0;i<points.count;i++) {
        const x=points.getX(i), y=points.getY(i), z=points.getZ(i);
        assert.ok(Number.isFinite(x+y+z));
        assert.ok(Math.abs(n.fromBufferAttribute(normals,i).length()-1)<.001);
        if(key!=='bronze') continue;
        if(x<-.7) right=Math.max(right,y);
        if(x>.7) left=Math.max(left,y);
        if(Math.abs(x)<.2) head=Math.max(head,y);
      }
    }
    assert.ok(head>5.5 && left>head && right>left);
    assert.ok(Math.abs(right-pope.size[2])<.025);
    assert.ok(count<last);
    last=count;
    assert.equal(parts.has('gold'),detail===0);
  }
});
