import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { House, CompoundRoof, P } from '../lib/town/city.ts';

type Evidence={target:number,hits:number,height:number,prior?:number,bias?:number,
  line:[P,P],length:number,rate:number,sun:P,strips:number,inside:number,margin:number,laser:number|null};
type Entry=[number,P[],NonNullable<House['lidar']>,CompoundRoof,P,Evidence[]];
export const shadows:Entry[]=JSON.parse(gunzipSync(readFileSync(
  new URL('../data/roof-shadows.json.gz',import.meta.url))).toString()).roofs;
type Shape={target:number,mode:string,before:number,after:number,minGain:number,hits:number};
export const silhouettes:[number,P[],NonNullable<House['lidar']>,CompoundRoof,P,Shape[]][]=
  JSON.parse(gunzipSync(readFileSync(new URL('../data/roof-silhouettes.json.gz',import.meta.url))).toString()).roofs;

type MultiEvidence={target:number,added:number,hits:number,views:Record<string,{sun:P,before:number,after:number}>};
export const multi:[number,P[],NonNullable<House['lidar']>,CompoundRoof,P,MultiEvidence[]][]=
  JSON.parse(gunzipSync(readFileSync(new URL('../data/roof-multi.json.gz',import.meta.url))).toString()).roofs;

export function beforeMulti(h:House):House {
  if(!h.lidar?.multiShadow)return h;
  const [,ring,lidar,model]=multi.find(r=>r[0]===h.seed)!;
  assert.deepEqual(ring,h.outline);
  assert.deepEqual(h.lidar.compound,model);
  return {...h,lidar};
}

export function beforeSilhouettes(h:House):House {
  h=beforeMulti(h);
  if(!h.lidar?.silhouette)return h;
  const [,ring,lidar,model]=silhouettes.find(r=>r[0]===h.seed)!;
  assert.deepEqual(ring,h.outline);
  assert.deepEqual(h.lidar.compound,model);
  return {...h,lidar};
}

// Earlier survey assertions need the geometry as it stood immediately
// before the final height refinement. Verify the transition as well.
export function beforeShadows(h:House):House {
  h=beforeSilhouettes(h);
  if(!h.lidar?.shadow)return h;
  const [,ring,lidar,model]=shadows.find(r=>r[0]===h.seed)!;
  assert.deepEqual(ring,h.outline);
  assert.deepEqual(h.lidar.compound,model);
  return {...h,lidar};
}
