import test from 'node:test';
import assert from 'node:assert/strict';
import { Ray, Vector3 } from 'three';
import { MeshKit } from '../lib/town/build.ts';
import { santaCruzWalls } from '../lib/town/monuments/cruzWalls.ts';
import { SITE, ORIGIN, sides } from '../lib/town/monuments/cruzClosePlan.ts';
import { readFileSync } from 'node:fs';
import type { Monument } from '../lib/town/city.ts';

test('the three closed Santa Cruz gate arches have a continuous inward face from the timber to the front of the stones', () => {
  const kit = new MeshKit();
  const monuments: Monument[] = JSON.parse(readFileSync('data/monuments.json','utf8'));
  const m = monuments.find(m => m.kind === 'santaCruzWalls')!;
  santaCruzWalls(kit, {...m, at:[...SITE.at], turn:SITE.turn, floor:SITE.sill}, ()=>0, 0, 1500);
  const triangles: Vector3[][] = [];
  for (const [material,geo] of kit.finish()) {
    if (!['stone','stoneOld'].includes(material)) continue;
    const pos = geo.getAttribute('position');
    for (let i=0; i<pos.count; i+=3) triangles.push([0,1,2].map(j=>new Vector3().fromBufferAttribute(pos,i+j)));
  }
  let count = 0;
  for (const {nx,nz,at,gates,bodies} of sides) for (const [u,width,h] of gates) {
    // The opening into the west walk is cut through separately by pierce().
    if (!bodies.some(([l,t,r,b]) => nx ? u>=t && u<=b : u>=l && u<=r)) continue;
    count++;
    const radius = width/2;
    const centre = new Vector3((nx ? at : u)+ORIGIN.x, h-radius, (nz ? at : u)+ORIGIN.z);
    const nearby = triangles.filter(vertices => vertices.some(v=>v.distanceTo(centre)<radius+1));
    for (const depth of [-.54,-.003,.015,.08,.096]) {
      const start = centre.clone().add(new Vector3(nx,0,nz).multiplyScalar(depth));
      for (let i=0;i<90;i++) {
        const a = Math.PI*(i+.33)/90;
        const ray = new Ray(start,new Vector3(nz*Math.cos(a),Math.sin(a),-nx*Math.cos(a)));
        const point = new Vector3();
        assert.ok(nearby.some(([a,b,c]) => ray.intersectTriangle(a,b,c,true,point) &&
          Math.abs(point.distanceTo(start)-radius)<.005), 'gate '+u+' depth '+depth+' ray '+i);
      }
    }
  }
  assert.equal(count,3);
});
