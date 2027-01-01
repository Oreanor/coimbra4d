import { onFloor } from './sameFloor.ts';
import type {CompoundRoof, House, P, RoofPanel, RoofPart, RoofPlane} from './city.ts';
import type {Look} from './houses.ts';

// CMC 2021/24/25 and DGT LO-174360/61. See dossiers/today/rua-da-ilha.
// All planes refer to the first point of the uncut ring until split into wings.
const outlines:Record<number,P[]>={
  1833170678: [[-172.7,159.9],[-161.8,133.4],[-155.4,123.8],[-154.9,112.4],[-158.1,111.5],[-160.8,121.6],[-172.2,118.4],[-180.4,125.2],[-185.5,140.2],[-176.3,143.4],[-179.5,155.3],[-177.3,156.2],[-177.7,156.7],[-174.5,158],[-175,159.4]], // 304
  1656294171: [[-143.1,76.9],[-123.4,60.4],[-123.4,59.1],[-131.2,49],[-135.8,53.1],[-131.2,58.6],[-138,64.5],[-142.1,59.1],[-143.5,60],[-147.2,55.9],[-153.1,61.4],[-149.9,65.9],[-150.4,66.4],[-147.6,70],[-142.6,65.9],[-141.7,67.3],[-146.7,72.3]], // 1022
  2052931109: [[-156.7,89.6],[-143.1,76.9],[-146.7,72.3],[-146.2,71.8],[-150.4,66.4],[-159,72.3],[-167.2,84.2]], // 1226
  25493349: [[-150.6,114.7],[-151,123.8],[-152.6,128.4],[-138.5,133.9],[-133.5,121.1]], // 1801
  61780326: [[-174.1,180.4],[-173.2,166.2],[-181.4,165.8],[-181.8,176.7],[-183.6,176.7],[-183.6,179.5],[-182.3,179.5],[-182.3,181.7]], // 3384
  237898124: [[-106.6,87.8],[-108.8,82.8],[-115,84.2],[-111.7,89.1]], // 7195
  54699545: [[-189.1,178.1],[-188.2,183.6],[-184.6,182.7],[-185.5,177.2]], // 7895
};
const same=(a:P[],b:P[])=>a.length===b.length && a.every(([x,z],i)=>x===b[i][0] && z===b[i][1]);
function survey(h:House) {
  const ring=outlines[h.seed];
  if (!ring || h.front || h.streetWalls || h.towers || h.lidar?.parts || !h.outline || !same(ring,h.outline)) return;
  return ring;
}
const mix=([x,z]:P,[a,b]:P,t:number):P=>[x+(a-x)*t,z+(b-z)*t];
const courtyard:P[]=[[-170.7,135.2],[-168.8,129.1],[-165.6,130.1],[-167.5,136.2]];
const [, , , , , , , , , j,k,l]=outlines[1833170678];
// Keep the terrain cut on the same four corners as the low annex.
export const ilhaAnnex:P[]=[j,k,mix(k,l,.92),mix(j,courtyard[0],.04)];
function frame([[x,z],[a,b]]:P[]) {
  const d=Math.hypot(a-x,b-z), dx=(a-x)/d,dz=(b-z)/d;
  const point=(u:number,v:number):P=>[x+dx*u+dz*v,z+dz*u-dx*v];
  const slope=(u:number,v:number,y:number):RoofPlane=>[dx*u+dz*v,dz*u-dx*v,y];
  const light=(u:number,v:number,w=.81,l=.62):RoofPanel=>({
    kind:'skylight',corner:point(u-w/2,v-l/2),across:[dx*w,dz*w],up:[dz*l,-dx*l],
  });
  function dormer(u:number,v:number,depth:number,half:number,y:number,gable:number) {
    const s=Math.sign(depth)*half;
    return {ring:[point(u+s,v),point(u+s,v+depth),point(u-s,v+depth),point(u-s,v)],
      plane:[0,0,y] as RoofPlane,dormer:true,tiled:true,gable};
  }
  return {point,slope,light,dormer};
}
function stack(x:number,z:number,y:number,w=.51) {
  return {ring:[[x,z],[x,z+w],[x+w,z+w],[x+w,z]] as P[],plane:[0,0,y] as RoofPlane,chimney:true};
}

export function ilhaRoof(h:House,look:Look):Look {
  const ring=survey(h);
  if (!ring || h.courts) return look;
  const {slope,light,dormer}=frame(ring);
  const fit=(compound:CompoundRoof)=>({...look,roof:{...look.roof,compound},dormer:false,
    chimneys:0,jetty:0,boxDormers:undefined,parapet:false,terrace:false});
  if (h.seed===1656294171 && onFloor(h,67.54) && h.floors===2 && !h.lidar?.compound) {
    // At the bend the two street roofs are lower than the west return.
    return fit({slopes:[[-.3211,-.3811,74.03],[.2879,.3165,76.696],[-.4314,.3421,87.985],
      slope(.49,0,63.14),slope(0,-.55,81.79),[-.2927,.2223,80.299],[.2319,-.1976,76.627],
      slope(0,.61,72.34),slope(0,-.42,84.22),[0,0,74.13],slope(0,.5,73.64)],
      groups:[[0,1,2],[2,3,4,10],[5,6,7,8],[9]]});
  }
  if (h.seed===2052931109 && onFloor(h,68.51) && h.floors===2) {
    const chimney=h.lidar?.compound?.caps?.find(c=>c.chimney);
    return fit({slopes:[[-.3119,-.3235,77.757],[.3331,.2664,83.172],
      [.2097,.2572,81.222],slope(-1.35,0,97.23),slope(0,-.45,82.18)],
      groups:[[0,1,3],[0,2],[0,4]],caps:[chimney??stack(-162.22,81.88,80.99,.6),
        dormer(11.18,2.52,3.54,1.66,80.01,.71)],
      panels:[light(.48,3.2),light(4.05,3.53),light(7.31,3.5),light(-.85,9.14),
        light(2.94,9.68),light(6.47,10.24),light(11.96,10.17,1.96,1.31)]});
  }
  if (h.seed===61780326 && onFloor(h,73.75) && h.floors===1) {
    const previous=h.lidar?.compound, caps=previous?.caps;
    if (!previous || !caps || caps.filter(c=>c.dormer).length!==3) return look;
    return fit({...previous,caps:[...caps,
      dormer(11.56,7.86,-2.62,1.06,82.04,.29),dormer(8.59,7.85,-2.64,1.22,82.03,.29),
      dormer(5.05,7.81,-2.62,1.26,81.99,.3),dormer(1.82,7.88,-1.92,.74,81.96,.28),
      stack(-179.45,179.37,84.72,.52)],panels:[light(11.22,3.27,.55,.49)]});
  }
  if (h.seed===237898124 && onFloor(h,71.85) && !h.lidar?.compound)
    return fit({slopes:[[-.3162,.1168,76.435]],groups:[[0]]});
  if (h.seed===54699545 && onFloor(h,69.3) && !h.lidar?.compound)
    return {...fit({slopes:[[-.182,.0295,74.821]],groups:[[0]]}),floors:[4.71]};
  return look;
}

/** The street wall of 1801 (view of March 2022, dossiers/today/rua-da-ilha): plaster over a plinth of slabs that keeps one level while the street climbs,
 * three narrow barred lights without frames, nothing else as far as the gate of Santa Rita. Heights over the sea; they were set out from two places in the street. */
export function ilhaStreet(h:House,look:Look,eaves:number):Look {
  const lights:Record<number,readonly number[]>={0:[-.93,2.78],1:[-.95]};
  return {...look,floors:[eaves-h.floor],jetty:0,wall:'white',low:undefined,corners:undefined,cornice:undefined,belts:undefined,wide:0,deep:.2,base:['slabHoney',76.2-h.floor],baseRound:true,sideBase:undefined,
    holes:(s)=>(lights[s.edge ?? -1] ?? []).map(u=>({u,half:.23,y0:76.35-h.floor,y1:78.55-h.floor,pane:'plain' as const,grille:'bars' as const,sill:false}))};
}

export function ilhaParts(h:House):RoofPart[]|undefined {
  const ring=survey(h);
  if (!ring) return;
  if (h.seed===25493349 && onFloor(h,75.8) && h.floors===2) {
    const [a,b,c,d,e]=ring;
    const north=mix(a,e,.58),south=mix(c,d,.505);
    const terrace=(ring:P[],edges:number[],eaves:number,rims:number[]):RoofPart=>({
      ring,edges,eaves,ridge:eaves,planes:[[0,0,eaves]],finish:'gravel',
      masonry:rims.map(i=>{
        const p=ring[i],q=ring[(i+1)%ring.length],k=.16/Math.hypot(p[0]-q[0],p[1]-q[1]);
        const inner=([x,z]:P):P=>[x+(q[1]-p[1])*k,z-(q[0]-p[0])*k];
        return {ring:[p,q,inner(q),inner(p)],bottom:eaves-.01,top:eaves+.34};
      }),
    });
    // The local street storey is below a second, higher flat deck.
    return [terrace([a,b,c,south,north],[0,1,2,-1,4],79.51,[0,1,2,4]),
      terrace([south,d,e,north],[2,3,4,-1],81.43,[0,1,2,3])];
  }
  if (h.seed===1833170678 && onFloor(h,75.92) && h.floors===2 && h.courts?.rings.length===1 &&
    same(h.courts.rings[0],courtyard)) {
    const [a,b,c,d,e,f,g,hill,i,j,,l,m,n,o]=ring;
    const [p,q,r,s]=h.courts.rings[0],north=mix(b,c,.138),south=ilhaAnnex[2],step=ilhaAnnex[3];
    const {slope}=frame(ring);
    const wing=(ring:P[],edges:number[],eaves:number,ridge:number,slopes:RoofPlane[]):RoofPart=>({
      ring,edges,eaves,ridge,planes:slopes.map(([u,v,y])=>[u,v,y+u*(ring[0][0]-a[0])+v*(ring[0][1]-a[1])]),
    });
    // The full entrance wall remains one piece. The four edges of the
    // opening are wound opposite to the outside, keeping the stair exit.
    const front=wing([a,b,north,r,s,p,step,south,l,m,n,o],[0,1,-1,-1,-1,-1,-1,10,11,12,13,14],
      80.04,82.34,[[-.3206,-.1079,81.211],[.3658,.1159,83.251],slope(.43,0,80.25)]);
    front.storeys=[2.26,1.86];
    front.caps=[stack(-175.58,155.21,82.13,.53)];
    const crossing=wing([north,c,f,g,hill,q,r],[1,-1,5,6,-1,-1,-1],80.01,82.53,
      [[.1003,-.3239,70.897],[-.1191,.3966,96.96]]);
    crossing.windowSpan={edge:6,start:0,end:0};
    const tail:RoofPart={ring:[c,d,e,f],edges:[2,3,4,-1],eaves:80.47,ridge:81.45,
      planes:[[-.2854,-.0084,80.5667],[.2679,.0528,82.3366]]};
    const garden:RoofPart={ring:[p,q,hill,i,j,step],edges:[-1,-1,7,8,-1,-1],eaves:76.52,ridge:79.94,
      planes:[[-.3015,-.0938,76.794],[.4688,.1469,84.411]]};
    const low:RoofPart={ring:ilhaAnnex,edges:[9,10,-1,-1],eaves:72.71,ridge:73.78,planes:[[.2894,.0776,72.78]]};
    return [front,crossing,tail,garden,low];
  }
  return;
}
