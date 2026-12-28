// Rua Velha 4716, July 2024 DGT, class 6, LO-174361, levels 1–5.
// CMC 2021/2024 and the fit: sites/coimbra-timeline/dossiers/today/corpo-luz/velha.md.
// Keep the original street edge. Insert the corner shared with Visconde da Luz
// in the old straight party wall, which missed the other plot by up to 12 cm.
const outline = [[-311.3,-92.8],[-307.2,-93.2],[-307.2,-94.6],[-302.7,-95.1],[-303.6,-103.7],[-312.2,-102.4]];
const [a,b,c,d,e,f] = outline;
const joint = [-303.1,-100.1];
const rim = [a,b,c,d,joint,e,f];

// The ridge ends at the joint between the two low surfaces of no. 5704.
// The long north pitch runs over all three shorter south pitches.
const end = [-302.928,-97.95];
const ridge = x => end[1] - .129*(x-end[0]);
const leftX = a[0] + (ridge(a[0])-a[1]) / ((f[1]-a[1])/(f[0]-a[0])+.129);
const left = [leftX,ridge(leftX)];
const step = x => [x,c[1]+(x-c[0])*(d[1]-c[1])/(d[0]-c[0])];
const s = step(-306.06), u = step(-303.854);
const t = [-306.21,ridge(-306.21)], q = [-303.99,ridge(-303.99)];

function slope(ring, edges, dx, dz, level) {
  const values = ring.map(([x,z]) => level+dx*(x+302)+dz*(z+98));
  const eaves = Math.floor(Math.min(...values)*100)/100;
  const ridge = Math.ceil(Math.max(...values)*100)/100;
  return {ring,edges,eaves,ridge,planes:[[dx,dz,values[0]]]};
}

export const ruaVelha = {
  seed:603028815, outline, rim, openingEaves:33.7,
  parts:[
    slope([a,b,c,s,t,left], [0,1,2,-1,-1,6], -.0518,-.2948,34.5645),
    slope([s,u,q,t], [2,-1,-1,-1], -.0676,-.3221,34.0229),
    slope([u,d,end,q], [2,3,-1,-1], .0412,-.2824,33.3669),
    slope([end,joint,e,f,left,t,q], [3,4,5,6,-1,-1,-1], .0479,.3145,35.7389)
  ]
};

// This edge has no openings. Interpolate the ground at its new corner.
export function joinVelha(h) {
  if (h.outline.length === rim.length) return;
  if (h.land) {
    const land = h.land.slice();
    const t = (joint[1]-d[1])/(e[1]-d[1]);
    land.splice(4,0,land[3]+(land[4]-land[3])*t);
    h.land = land;
  }
  h.outline = rim;
}
