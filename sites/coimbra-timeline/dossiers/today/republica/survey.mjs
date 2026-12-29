// Run from the repository root. See README.md for data sources and interpretation.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import sharp from 'sharp';
import { publish } from './elevations.mjs';
import { readOutlines, inside } from '../../../../../scripts/town/outlines.mjs';
import { outlineSeed } from '../../../../../scripts/town/plots.mjs';
import { buildHouse } from '../../../../../lib/town/houses.ts';
import { MeshKit } from '../../../../../src/world3d/landmarks/meshKit.ts';

const here = path => new URL(path, import.meta.url);
const region = [[474.4,-18.9],[546,-13.4],[662.8,107.4],[526,251.1],[463.5,256.5],[356.3,106.5]];
const town = JSON.parse(gunzipSync(readFileSync(process.argv[2] || 'public/today/town.json.gz')));
if (town.year !== 2026) throw Error('Expected the 2026 snapshot');
const houses = new Map(town.houses.map(h => [h.seed, h]));
// lidar_grid.py: highest class 6 point in a metre cell. 0 = no measurement.
const laser = readFileSync('node_modules/.cache/coimbra-lidar/roof.bin');
if (laser.length !== 5200 * 6200 * 2) throw Error('Wrong grid size');
const tiles = {};
for (const year of [2023, 2025]) {
  const tile = sharp('sites/coimbra-timeline/library/today26-dgt-ortos/' + year + '-22.img');
  const {data, info} = await tile.removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  if (info.width !== 1850 || info.height !== 1850 || info.channels !== 3) throw Error('Wrong tile size');
  tiles[year] = data;
}

function core(ring, x, z) {
  if (!inside(ring, x, z)) return false;
  return ring.every(([a,b], i) => {
    const [u,v] = ring[(i+1)%ring.length], dx=u-a, dz=v-b;
    const t = Math.max(0, Math.min(1, ((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(x-a-t*dx, z-b-t*dz) >= .8;
  });
}

// Intersect vertical rays with the full-detail house mesh in world coordinates.
// Only the top surface counts, even when separate wings overlap.
function sample(h, cells) {
  const kit = new MeshKit();
  buildHouse(kit, h, 2026, 0);
  for (const a of kit.parts.values()) for (let i=0; i<a.length; i+=18) {
    const x=a[i], y=a[i+1], z=a[i+2], u=a[i+6], v=a[i+7], w=a[i+8],
      p=a[i+12], q=a[i+13], r=a[i+14];
    const det=(u-x)*(r-z)-(w-z)*(p-x);
    if (Math.abs(det)<1e-8) continue;
    const left=Math.min(x,u,p), right=Math.max(x,u,p), top=Math.min(z,w,r), bottom=Math.max(z,w,r);
    for (const c of cells) {
      if (c.x<left || c.x>right || c.z<top || c.z>bottom) continue;
      const b=((c.x-x)*(r-z)-(c.z-z)*(p-x))/det, d=((u-x)*(c.z-z)-(w-z)*(c.x-x))/det;
      if (b>=-1e-7 && d>=-1e-7 && b+d<=1.0000001)
        c.mesh = Math.max(c.mesh, y+b*(v-y)+d*(q-y));
    }
  }
}

function median(values) {
  if (!values.length) return null;
  const a=values.sort((a,b)=>a-b), i=Math.floor(a.length/2);
  return +((a[i]+a[a.length-1-i])/2).toFixed(2);
}

function warm(cells, tile) {
  if (!cells.length) return null;
  let n=0;
  for (const {x,z} of cells) for (const i of [-1,0]) for (const j of [-1,0]) {
    const k=3*((2*z+j)*1850+2*x+i);
    const r=tile[k], g=tile[k+1], b=tile[k+2];
    if (r>65 && r>1.07*g && r>1.15*b) n++;
  }
  return Math.round(100*n/(4*cells.length));
}

const results=[];
for (const [no,o] of readOutlines().entries()) {
  if (!inside(region,...o.m)) continue;
  const seed=outlineSeed(o.m), h=houses.get(seed), ring=h?.outline ?? o.ring;
  const xs=ring.map(p=>p[0]), zs=ring.map(p=>p[1]), cells=[];
  for (let x=Math.floor(Math.min(...xs))+.5; x<Math.max(...xs); x++)
    for (let z=Math.floor(Math.min(...zs))+.5; z<Math.max(...zs); z++) {
      if (!core(ring,x,z) || h?.courts?.rings.some(r=>inside(r,x,z))) continue;
      if (x<0 || z<0 || x>=925 || z>=925) throw Error('Outside DGT tile 22');
      const height=laser.readUInt16LE(2*((Math.floor(z)+3000)*5200+Math.floor(x)+2200))*.01;
      cells.push({x,z,height,mesh:-Infinity});
    }
  if (h) sample(h, cells);
  const hits=cells.filter(c=>c.height>0), pairs=hits.filter(c=>Number.isFinite(c.mesh));
  const diff=pairs.map(c=>c.height-c.mesh);
  const delta=median(diff), mae=median(diff.map(Math.abs));
  const flag=!h ? 'missing' : pairs.length<12 || pairs.length<cells.length*.6 ? 'weak'
    : Math.abs(delta)>=2 || mae>=2 ? 'review' : 'other';
  const [x,z]=o.m.map(v=>+v.toFixed(1));
  results.push({no,seed,x,z,floors:h?.floors??null,fit:h ? +!!(h.lidar || h.front?.profile || h.podium!=null) : null,
    cells:cells.length,hits:hits.length,pairs:pairs.length,
    dgt:median(hits.map(c=>c.height)),mesh:median(pairs.map(c=>c.mesh)),delta,mae,
    warm23:warm(cells,tiles[2023]),warm25:warm(cells,tiles[2025]),flag,ring});
}
const columns=Object.keys(results[0]).filter(k=>k!=='ring');
writeFileSync(here('survey.tsv'),[columns,...results.map(o=>columns.map(k=>o[k]))].map(r=>r.join('\t')).join('\n')+'\n');
console.log(results.length, 'plots', Object.fromEntries(['missing','weak','review','other'].map(f=>[f,results.filter(o=>o.flag===f).length])));
const [header,...lines]=readFileSync(here('before.tsv'),'utf8').trimEnd().split(/\r?\n/).map(s=>s.split('\t'));
const prior=new Map(lines.map(values=>{
  const row=Object.fromEntries(header.map((k,i)=>[k,values[i]]));
  return [+row.seed,row];
}));
const edits=new Map(JSON.parse(readFileSync(here('../../../../../data/republica-2026.json'))).map(row=>[row.seed,row]));
for (const o of results) {
  const row=prior.get(o.seed), change=edits.get(o.seed), h=houses.get(o.seed);
  if (!row || +row.no!==o.no) throw Error('Check the original plot index for '+o.no);
  o.before={flag:row.flag, delta:row.delta ? +row.delta : null, mae:row.mae ? +row.mae : null};
  if (change && h) {
    o.facade=!!(change.front && h.front?.from===2026 || change.streetWalls && h.streetWalls?.some(v=>v.walls.some(w=>w.rows || w.fence)));
    o.edited=o.facade || (change.podium!=null && change.podium===h.podium) || !!(change.lidar && h.lidar);
  }
}
await publish(results, houses);
