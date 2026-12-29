// node --experimental-strip-types sites/coimbra-timeline/data-in/check_busways.mjs
// Check the actual surfaces, including triangles owned by adjoining streets.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../lib/town/build.ts';
import { courseOf } from '../../../lib/town/paving.ts';
import { buildWay } from '../../../lib/town/ways.ts';
import { drawnGround, groundOf } from '../../../scripts/town/ground.mjs';

const dir = 'public/today';
const { streets, year } = JSON.parse(gunzipSync(readFileSync(dir+'/town.json.gz')));
const grid = Number(process.argv[2] ?? 192);
if (![96,128,192].includes(grid)) throw new Error('Expected grid 96, 128 or 192');
const ground = drawnGround(await groundOf(dir+'/dem/14'),grid);
const samples = [], cells = new Map(), cell = x => Math.floor(x/8);
for (const way of streets.filter(s => s.id.startsWith('metrobus-'))) {
  const path = courseOf(way);
  for (let s=0.2; s<path.length; s+=0.75) {
    const {x,z} = path.spot(s), k = cell(x)*65536+cell(z);
    const sample = { id: way.id, x,z, floor: ground(x,z) };
    if (!cells.has(k)) cells.set(k,[]);
    cells.get(k).push(sample);
    samples.push(sample);
  }
}
function visit(x0,z0,x1,z1,fn) {
  for (let i=cell(x0); i<=cell(x1); i++) for (let j=cell(z0); j<=cell(z1); j++) {
    const group = cells.get(i*65536+j);
    if (group && (!fn || fn(group))) return true;
  }
  return false;
}
// Test the road under overhead bridges, ignoring their elevated decks.
const nearby = streets.filter(s => {
  if (s.kind === 'bridge') return false;
  const x = s.line.map(p => p[0]), z = s.line.map(p => p[1]), r = s.width/2+6;
  return visit(Math.min(...x)-r,Math.min(...z)-r,Math.max(...x)+r,Math.max(...z)+r);
});
for (const detail of [0,1,2]) {
  for (const p of samples) { p.top = p.floor; p.surface = 'ground'; }
  for (const way of nearby) {
    const kit = new MeshKit();
    buildWay(kit,way,ground,detail,year,streets);
    for (const [name,mesh] of kit.finish()) {
      const pos = mesh.getAttribute('position');
      for (let i=0; i<pos.count; i+=3) {
        const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
        const u=pos.getX(i+1), v=pos.getY(i+1), w=pos.getZ(i+1);
        const a=pos.getX(i+2), b=pos.getY(i+2), c=pos.getZ(i+2);
        const det = (u-x)*(c-z)-(w-z)*(a-x);
        if (Math.abs(det)<1e-8) continue;
        visit(Math.min(x,u,a),Math.min(z,w,c),Math.max(x,u,a),Math.max(z,w,c), group => {
          for (const p of group) {
            const s = ((p.x-x)*(c-z)-(p.z-z)*(a-x))/det;
            const t = ((p.z-z)*(u-x)-(p.x-x)*(w-z))/det;
            if (Math.min(s,t,1-s-t)<-1e-6) continue;
            const h = y+(v-y)*s+(b-y)*t;
            if (h>p.top) { p.top=h; p.surface=name; }
          }
        });
      }
    }
  }
  const hidden = samples.filter(p=>p.surface!=='busAsphalt' && p.surface!=='white');
  console.log('grid',grid,'detail',detail,'hidden',hidden.length,'of',samples.length);
  if (!samples.length || hidden.length) {
    process.exitCode = 1;
    for (const p of hidden.slice(0,12)) console.log(p.id,p.x.toFixed(2),p.z.toFixed(2),p.surface);
  }
}
