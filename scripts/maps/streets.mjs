import { pavingsOf } from '../../lib/town/paving.ts';
import { signature } from './inputs.mjs';

// Keep the order of the source network (ties at a junction depend on it).
// The eased course stays inside the line's box. Width on each side covers
// the ribbon, kerbs, stairs and the two half-widths used in Junctions.parts.
function bounds(way) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x,z] of way.line) {
    x0 = Math.min(x0,x); x1 = Math.max(x1,x);
    z0 = Math.min(z0,z); z1 = Math.max(z1,z);
  }
  let pad = way.width;
  for (let k = 0; k < (way.room?.length ?? 0); k += 3)
    pad = Math.max(pad, Math.abs(way.room[k+1]), Math.abs(way.room[k+2]));
  return [x0-pad, z0-pad, x1+pad, z1+pad];
}
const near = (a,b,r) => a[0] <= b[2]+r && a[2] >= b[0]-r && a[1] <= b[3]+r && a[3] >= b[1]-r;

// Broad phase only. Wide boxes stay in the overflow list, so an unusually
// long diagonal cannot fill a city-sized array. Restore source order before hashing.
export function streetNeighbours(ways) {
  const cells = new Map(), wide = [], visited = new Uint32Array(ways.length);
  let serial = 0;
  const visit = ([x0,z0,x1,z1], r, fn) => {
    const a = Math.floor((x0-r)/128), b = Math.floor((x1+r)/128);
    const c = Math.floor((z0-r)/128), d = Math.floor((z1+r)/128);
    if (!Number.isFinite(a+b+c+d) || (b-a+1)*(d-c+1)>256) return false;
    for (let x=a; x<=b; x++) for (let z=c; z<=d; z++) fn(x + '/' + z);
    return true;
  };
  ways.forEach(({box}, i) => {
    if (!visit(box, 0, key => {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(i);
    })) wide.push(i);
  });
  return (box, radius) => {
    const found = [];
    serial++;
    const add = i => {
      if (visited[i] === serial) return;
      visited[i] = serial;
      if (near(box, ways[i].box, radius)) found.push(i);
    };
    if (!visit(box, radius, key => cells.get(key)?.forEach(add)))
      return ways.filter(w => near(box,w.box,radius));
    wide.forEach(add);
    return found.sort((a,b) => a-b).map(i => ways[i]);
  };
}

export function streetInputs({ streets, year, quarters }, version) {
  // Hash the *result* of continuity and district decisions. A long street
  // can change material because of an edit kilometres away.
  const plan = pavingsOf(streets, year, quarters);
  const ways = streets.map(s => ({ s, box: bounds(s), paved: !!plan.get(s)?.side, input: signature([s,plan.get(s)]) }));
  const bridges = ways.filter(w => w.s.kind === 'bridge');
  // On the small historical networks a linear scan is cheaper than sorting
  // the neighbours of every street in the compact centre.
  const around = ways.length < 512
    ? (box, radius) => ways.filter(w => near(box,w.box,radius))
    : streetNeighbours(ways);
  // A span can follow an approach (4 m) or another viaduct (26 m).
  // For the drawings of the bridges themselves keep the whole network:
  // pier placement checks arbitrary segments of nearby roads.
  const network = signature(ways.map(w => w.input));
  const spans = bridges.map(b => ({ box: b.box, input: signature(around(b.box,32).map(w => w.input)) }));
  const parts = new Map();
  for (const w of ways) if (w.paved)
    parts.set(w, signature(around(w.box,10).map(o => o.input)));
  return ways.map(w => {
    const { s, box } = w;
    if (s.kind === 'bridge' || s.id === 'praca-da-republica-faixa' || s.id === 'escadas-monumentais-hoje')
      return signature([version,w.input,network]);
    // At most an 80 m junction block, its 24 m rim and the outer
    // cells of the ribbon. A lane can call covers() on a paved neighbour,
    // which in turn asks for that neighbour's full set of junctions.
    const local = [];
    for (const o of around(box,128)) {
      local.push(o.input);
      if (!w.paved && o.paved) local.push(parts.get(o));
    }
    return signature([version,w.input,local,spans.filter(b => near(box,b.box,260)).map(b => b.input)]);
  });
}
