import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Vector3 } from 'three';
import { frameOf, MeshKit, type Detail } from '../lib/town/build.ts';
import { cityIn, type Monument, type P, type Street } from '../lib/town/city.ts';
import { MONUMENTS } from '../lib/town/monuments/index.ts';
import { PALETTE } from '../lib/town/palette.ts';
import { sown } from '../lib/town/greens.ts';

const read = (file: string) => JSON.parse(readFileSync(new URL(`../data/${file}.json`, import.meta.url), 'utf8'));
const items: Monument[] = read('monuments');
const old = items.find(m => m.id === 'camoes')!;
const now = items.find(m => m.id === 'camoes-avenue')!;
const axis = (m: Monument) => new Vector3(0,0,-1.78).applyMatrix4(frameOf(m.at, m.turn, m.floor!));

function draw(m: Monument, detail: Detail) {
  const kit = new MeshKit();
  MONUMENTS[m.kind](kit, m, (x,z) => .024*x + .051*z, detail, m === old ? 1934 : 2026);
  const pts: Vector3[] = [], parts = kit.finish();
  for (const [material, geometry] of parts) {
    assert.ok(material in PALETTE, material);
    const v = geometry.getAttribute('position');
    for (let i=0; i<v.count; i++) pts.push(new Vector3().fromBufferAttribute(v,i));
  }
  return { pts, parts };
}

test('the two homes of the Camões column lead to a single card', () => {
  const city = { streets: [], quarters: [], walls: [], monuments: [old,now] };
  const names = (year: number) => cityIn(city,year).monuments.map(m=>m.id);
  assert.deepEqual(names(1873), []);
  assert.deepEqual(names(1934), ['camoes']);
  assert.deepEqual(names(2026), ['camoes-avenue']);
  assert.deepEqual(read('cards/monumento-a-camoes').of, [old.id, now.id]);
  assert.ok(Math.hypot(axis(old).x-35.9, axis(old).z-123.8) < .02);
  assert.ok(Math.hypot(axis(now).x-137.35, axis(now).z+263.48) < .02);
});

test('the stonework changes, the bronze lion keeps its profile', () => {
  const a = draw(old,0), b = draw(now,0);
  assert.ok(a.parts.has('lawn') && a.parts.has('pathSand'));
  assert.ok(!b.parts.has('lawn') && !b.parts.has('pathSand'));
  const original = a.parts.get('bronze')!.getAttribute('position');
  const moved = b.parts.get('bronze')!.getAttribute('position');
  assert.equal(original.count, moved.count);
  assert.ok(original.count > 600);
  for (let i=0; i<original.count; i++) {
    assert.equal(original.getX(i), moved.getX(i));
    assert.equal(original.getZ(i), moved.getZ(i));
    assert.ok(Math.abs(original.getY(i)-moved.getY(i)-.281)<.001);
  }
});

test('the bronze has an upturned tail, a raised muzzle and four staggered legs', () => {
  const { parts } = draw(old,0);
  const bronze = parts.get('bronze')!;
  const foot = new Vector3(0,1.294,-.657);
  const pos = bronze.getAttribute('position'), normal = bronze.getAttribute('normal');
  const pts = Array.from({length:pos.count}, (_,i) => {
    const n = new Vector3().fromBufferAttribute(normal,i);
    assert.ok(Math.abs(n.length()-1) < .001);
    return new Vector3().fromBufferAttribute(pos,i).sub(foot);
  });
  const legs = pts.filter(p => p.y > .31 && p.y < .44);
  for (const [x,z] of [[-.62,-.14],[-.41,.14],[.21,-.14],[.43,.14]])
    assert.ok(legs.some(p => Math.hypot(p.x-x,p.z-z) < .092));
  assert.ok(pts.some(p => p.x<-.825 && p.y>.315));
  // Measure the opening of the mouth in the frame of the raised head.
  const inHead = (p: Vector3) => p.sub(new Vector3(.535,1.382,.046))
    .applyAxisAngle(new Vector3(0,1,0),-.932).applyAxisAngle(new Vector3(1,0,0),.218);
  const snout = pts.map(inHead);
  assert.ok(snout.some(p => p.z>.24 && p.y>0));
  assert.ok(snout.some(p => p.z>.15 && p.y<-.205));
  assert.ok(!snout.some(p => p.z>.162 && p.y<-.115 && p.y>-.165 && Math.abs(p.x)<.039));
  const enamel = parts.get('bronzeWorn')!.getAttribute('position');
  const teeth = Array.from({length:enamel.count}, (_,i) =>
    inHead(new Vector3().fromBufferAttribute(enamel,i).sub(foot)));
  for (const sign of [-1,1]) {
    assert.ok(teeth.some(p => sign*p.x>.045 && p.y<-.118 && p.z>.18));
    assert.ok(teeth.some(p => sign*p.x>.038 && p.y>-.16 && p.z<.18));
  }
});

test('an upright open wreath crowns both shafts at every distance', () => {
  for (const m of [old, now]) for (const [detail, max] of [[0,29000],[1,3900],[2,650]] as const) {
    const { pts, parts } = draw(m,detail);
    assert.equal(parts.has('bronzeShadow'), detail === 0);
    assert.equal(parts.has('bronzeWorn'), detail === 0);
    const shaft = parts.get(m === old ? 'marble' : 'limeGrey')!;
    shaft.computeBoundingBox();
    assert.ok(shaft.boundingBox!.max.y > 7);
    assert.ok(pts.every(p => Number.isFinite(p.x+p.y+p.z)));
    assert.ok(pts.length/3 < max, `${m.id} detail ${detail}, ${pts.length/3} triangles`);
    const top = pts.reduce((height,p) => Math.max(height,p.y),-Infinity);
    assert.ok(Math.abs(top-m.size[2]) < .14);
    const sides = pts.filter(p => Math.abs(p.y-(top-.4)) < .16);
    assert.ok(sides.some(p => p.x<-.27) && sides.some(p => p.x>.27));
    // At full detail the inner leaves extend past the stems into the opening.
    assert.ok(sides.every(p=> Math.abs(p.x)>.13 && Math.abs(p.z+1.78)<.12));
  }
});

test('nine trees frame the 1934 garden and clear Rua Larga', () => {
  const g = read('greens').filter((g: {id:string}) => g.id === 'camoes-alameda');
  const streets: Street[] = read('streets');
  const row = sown(g,streets,1934,1000);
  assert.equal(row.length,9);
  assert.equal(sown(g,streets,2026,1000).length,0);
  const way = streets.find(s=>s.id==='rua-larga-velha')!;
  const distance = (x: number,z: number,[a,b]: P,[c,d]: P) => {
    const t = Math.max(0,Math.min(1, ((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));
    return Math.hypot(x-a-t*(c-a),z-b-t*(d-b));
  };
  for (const tree of row) for (let i=1;i<way.line.length;i++)
    assert.ok(distance(tree.x,tree.y,way.line[i-1],way.line[i]) > way.width/2);
});
