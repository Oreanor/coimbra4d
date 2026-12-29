// Compare like with like: the same plots, same ground, same openings,
// with and without the survey. Only cells left out by lidar_extract.py.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { MeshKit } from '../../../src/world3d/landmarks/meshKit.ts';
import { buildHouse } from '../../../lib/town/houses.ts';
import { elevation } from '../../../lib/town/roofPlanes.ts';
import { drawnGround, groundOf } from '../../../scripts/town/ground.mjs';
import { withLidar } from '../../../scripts/town/lidar.mjs';
import { compareRidge, crestCollector, referenceRidge } from './ridges.mjs';

const read = file => JSON.parse(gunzipSync(readFileSync(file)));
const median = sorted => (sorted[Math.floor((sorted.length-1)/2)]+sorted[Math.floor(sorted.length/2)])/2;
const folder = (process.env.PUB ?? 'public') + '/today';
const relief = await groundOf(folder + '/dem/14'), ground = drawnGround(relief);
// Inspect the exported geometry. Re-fitting here could conceal a stale bake.
const town = read(folder + '/town.json.gz');
if (!town.houses.some(h => h.lidar)) throw new Error('Rebuild today with the LiDAR survey first');
const volumes = process.argv.includes('--volumes');
const planes = process.argv.includes('--planes');
const compound = process.argv.includes('--compound');
const ortho = process.argv.includes('--ortho');
if ([volumes,planes,compound,ortho].filter(Boolean).length>1) throw new Error('Choose a single comparison');
const cache = 'node_modules/.cache/coimbra-lidar/';
const imageChecks=ortho?read(cache+'ortho-checks.json.gz'):[];
const checks = new Map(ortho ? imageChecks : planes ? [] : read(cache+(compound ? 'compound-checks' : volumes ? 'steps-check' : 'checks')+'.json.gz'));
const details=new Map(imageChecks.map(([seed,,info])=>[seed,info]));
const references = new Map();
const slopes = new Map();
// The steepest descent is the negative height gradient. At a ridge or
// hip the direction is ambiguous, so skip near ties on the reference.
function referenceSlope(ring, model, point) {
  if (!model) return;
  const faces = model.map(p => [elevation(p,ring[0],point),p]).sort((a,b)=>a[0]-b[0]);
  if (faces.length>1 && faces[1][0]-faces[0][0]<.15) return;
  const [x,z] = faces[0][1];
  return Math.atan2(-z,-x);
}
if (planes) {
  const plots = new Map(town.houses.map(h=>[h.seed,h]));
  for (const [seed, part, points, model] of read(cache+'plane-checks.json.gz')) {
    const h = plots.get(seed);
    const wing = h?.lidar?.parts?.[part];
    if (!(wing ?? h?.lidar)?.planes) continue;
    if (!checks.has(seed)) checks.set(seed,[]);
    checks.get(seed).push(...points);
    const ring = wing?.ring ?? h.outline;
    if (!slopes.has(seed)) slopes.set(seed,[]);
    slopes.get(seed).push(...points.map(p=>referenceSlope(ring,model,p)));
    const line = referenceRidge(ring,model);
    if (!line) continue;
    if (!references.has(seed)) references.set(seed,[]);
    references.get(seed).push({line,ring});
  }
}
// Compare the previous bake on the same houses. For the plane check,
// retain the earlier volumes while disabling the measured slopes.
const single = new Map();
if (volumes || planes || compound || ortho) {
  const houses = town.houses.filter(h => ortho ? h.lidar?.compound?.photo : compound ? h.lidar?.compound : planes ? checks.has(h.seed) : h.lidar?.parts).map(({ lidar, ...h }) =>
    ({ ...h, floors: lidar.previous ?? h.floors }));
  for (const h of withLidar({ year: 2026, houses }, volumes ? undefined : relief, compound||ortho, ortho, false).houses) single.set(h.seed, h);
}

function measure(h, cells) {
  const kit = new MeshKit();
  const collector = references.has(h.seed) ? crestCollector() : undefined;
  buildHouse(kit, h, 2026, 2, ground);
  const hits = cells.map(() => -Infinity);
  const aspects = planes ? Array(cells.length) : undefined;
  let min = Infinity;
  for (const [material, mesh] of kit.finish()) {
    if (!/^(tile|tileOld|tilePale|gravel|thatch)$/.test(material)) continue;
    const p = mesh.getAttribute('position'), normal = mesh.getAttribute('normal');
    for (let k = 0; k < p.count; k++) min = Math.min(min, p.getY(k) - ground(p.getX(k), p.getZ(k)));
    for (let k = 0; k < p.count; k += 3) {
      collector?.triangle(p,normal,k);
      const x = p.getX(k), z = p.getZ(k), y = p.getY(k);
      const ax = p.getX(k+1)-x, az = p.getZ(k+1)-z, bx = p.getX(k+2)-x, bz = p.getZ(k+2)-z;
      const det = ax*bz - az*bx;
      if (Math.abs(det) < 1e-6) continue;
      const aspect = planes && Math.hypot(normal.getX(k),normal.getZ(k))>.001
        ? Math.atan2(normal.getZ(k),normal.getX(k)) : undefined;
      for (let j = 0; j < cells.length; j++) {
        const dx = cells[j][0]-x, dz = cells[j][1]-z;
        const u = (dx*bz - dz*bx)/det, v = (dz*ax - dx*az)/det;
        if (u >= -1e-6 && v >= -1e-6 && u+v <= 1.000001) {
          const height = y + u*(p.getY(k+1)-y) + v*(p.getY(k+2)-y);
          if (height>hits[j]) {
            hits[j] = height;
            if (aspects) aspects[j] = aspect;
          }
        }
      }
    }
  }
  return { hits, min, crests: collector?.crests, aspects };
}

const errors = [], low = [0,0], deep = [0,0];
const ridges = [], missing=[0,0];
const directions = [];
const affected={points:0,before:0,after:0}, borders={points:0,fixed:0,photo:0};
let sampled = 0, paired = 0;
let lines=0;
let fitted = 0, levels = 0, total = 0, comparable = 0;
for (const h of town.houses) {
  if (volumes && !h.lidar?.parts) continue;
  if (compound && !h.lidar?.compound) continue;
  if (compound && (h.lidar?.compound?.photo || h.lidar?.cmc || h.lidar?.registered || h.lidar?.repeated || h.lidar?.neighbour) && !checks.has(h.seed)) continue;
  if (ortho && !h.lidar?.compound?.photo) continue;
  if (ortho && !checks.has(h.seed)) throw new Error('Missing ortho checks for '+h.seed);
  if (compound && !checks.has(h.seed)) throw new Error('Missing check points for '+h.seed);
  if (planes && !checks.has(h.seed)) continue;
  const { lidar, ...old } = h;
  old.floors = lidar?.previous ?? h.floors;
  const cells = lidar ? checks.get(h.seed) ?? [] : [];
  const before = measure(single.get(h.seed) ?? old, cells), after = lidar ? measure(h, cells) : before;
  if (ortho) {
    // On the same laser-supported additions, isolate the effect of image
    // borders relative to fixed 24 cm margins. Keep the cap heights.
    const fixed=structuredClone(h), caps=fixed.lidar.compound.caps??[];
    const windows=details.get(h.seed).filter(d=>d.simple);
    windows.forEach((detail,i)=>{caps[caps.length-windows.length+i].ring=detail.simple;});
    const control=windows.length?measure(fixed,cells):after;
    let n=0, a=0, b=0;
    for (const [j,[,,y]] of cells.entries()) {
      const u=before.hits[j], v=after.hits[j], w=control.hits[j];
      if (![u,v,w].every(Number.isFinite)) continue;
      if (Math.abs(u-v)>.02) {
        n++; a+=Math.abs(u-y); b+=Math.abs(v-y);
      }
      if (Math.abs(w-v)>.02) {
        borders.points++; borders.fixed+=Math.abs(w-y); borders.photo+=Math.abs(v-y);
      }
    }
    affected.points+=n; affected.before+=a; affected.after+=b;
    if(process.argv.includes('--list')) console.log('detail',h.seed,n,a.toFixed(3),b.toFixed(3));
  }
  if (planes) {
    const sums = [0,0];
    let count = 0;
    for (const [i,azimuth] of slopes.get(h.seed).entries()) {
      if (azimuth==null) continue;
      sampled++;
      const pair = [before.aspects[i],after.aspects[i]];
      if (!pair.every(Number.isFinite)) continue;
      count++;
      // A reversed descent incurs 180 degrees even if the axes agree.
      pair.forEach((v,j)=>sums[j]+=Math.acos(Math.cos(v-azimuth))*180/Math.PI);
    }
    if (count) {
      paired+=count;
      directions.push(sums.map(x=>x/count));
    }
  }
  for (const {line,ring} of references.get(h.seed) ?? []) {
    lines++;
    const pair = [before,after].map((job,i)=>{
      const error = compareRidge(line,ring,job.crests);
      if (!error) missing[i]++;
      return error;
    });
    if (pair.every(Boolean)) ridges.push(pair);
    if (process.argv.includes('--list')) console.log('ridge',h.seed,...pair.flatMap(r=>
      r ? [r.gap.toFixed(3),r.angle.toFixed(2)] : ['-','-']));
  }
  for (const [i, job] of [before, after].entries()) {
    if (job.min < -0.5) low[i]++;
    if (job.min < -2) deep[i]++;
  }
  if (!lidar) continue;
  fitted++;
  if (lidar.previous) levels++;
  const abs = [0,0];
  let n = 0;
  for (const [j, [,, y]] of cells.entries()) {
    total++;
    if (!Number.isFinite(before.hits[j]) || !Number.isFinite(after.hits[j])) continue;
    abs[0] += Math.abs(y - before.hits[j]);
    abs[1] += Math.abs(y - after.hits[j]);
    n++;
  }
  comparable += n;
  if (n) {
    errors.push(abs.map(v => v/n));
    if (process.argv.includes('--list')) console.log(h.seed, n, ...abs.map(v => (v/n).toFixed(3)));
  }
}
console.log({ houses: town.houses.length, fitted, levels, low, deep, total, comparable,
  tested: errors.length, closer: errors.filter(([a,b]) => a > b).length,
  worseByOver2: errors.filter(([a,b]) => b > a+2).length });
if (!errors.length) throw new Error('No matching check cells. Re-run the LiDAR preparation for this check');
if (ortho) console.log({affected,borders});
if (planes) {
  const angles = [0,1].map(i=>directions.map(row=>row[i]).sort((a,b)=>a-b));
  console.log('downhill',{houses:directions.length, sampled, paired,
    median:angles.map(median),p90:angles.map(v=>v[Math.floor(v.length*.9)]),
    closer:directions.filter(([a,b])=>b<a).length});
  console.log({ referenceRidges: lines, missing, paired:ridges.length });
  for (const key of ['gap','angle']) {
    const values=[0,1].map(i=>ridges.map(row=>row[i][key]).sort((a,b)=>a-b));
    console.log(key,{median:values.map(median),
      p90:values.map(v=>v[Math.floor(v.length*.9)]), closer:ridges.filter(r=>r[0][key]>r[1][key]).length});
  }
}
for (const i of [0,1]) {
  const e = errors.map(row => row[i]).sort((a,b) => a-b);
  console.log(i ? 'fitted' : 'previous', { median: median(e),
    mean: e.reduce((a,b) => a+b, 0) / e.length, p90: e[Math.floor(e.length*.9)] });
}
