import type { Detail, MeshKit } from '../build.ts';
import type { P, RoofPlane, CompoundRoof } from '../city.ts';
import { compoundFaces, elevation, roofHeight, wallProfile } from '../roofPlanes.ts';
import { deck, faceOf } from './estrela.ts';
import { front, v3, window } from './modernParts.ts';

const mix=([x,z]:P,[a,b]:P,t:number):P=>[x+t*(a-x),z+t*(b-z)];
const at=([x,z]:P,y:number)=>v3(x,y,z);
const up=v3(0,1,0);

// 625. Each bay has its own pair of pitches. The almost flat rear plane
// in the middle meets its neighbour high above the rear cornice.
// `right` draws the gable over the right end itself: places along it with the height of the roof's edge.
export function yellowRoof(kit:MeshKit,ring:P[],eave:number,detail:Detail,{wall='yellow',dormers=true,front:street0=true,right}:{wall?:string;dormers?:boolean;front?:boolean;right?:(line:readonly (readonly [u:number,y:number])[])=>void}={}) {
  const [a,b,c,d]=ring, floor=23.4;
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const ex=(b[0]-a[0])/len,ez=(b[1]-a[1])/len;
  const point=(u:number,v:number):P=>[a[0]+u*ex+v*ez,a[1]+u*ez-v*ex];
  const strips=[
    [[.40870,-.49296,33.77289],[-.29217,.49603,37.80369]],
    [[.27331,-.38157,34.65994],[-.07235,.14016,36.63032]],
    [[.29535,-.34052,33.91998],[-.23309,.34869,37.63082]],
  ];
  const street=[a,point(12.02,0),point(19.89,0),b];
  const rear=[d,mix(d,c,.394),mix(d,c,.665),c];
  function dormer(u:number,v=.25,back=false) {
    const w=back?.87:1.04,k=back?-1:1;
    const corners=[point(u+w*k,v),point(u+w*k,v+2.86*k),point(u-w*k,v+2.86*k),point(u-w*k,v)];
    return {ring:corners,plane:[0,0,(back?34.42:35.02)-floor] as RoofPlane,gable:back?.51:.46};
  }
  const rooms=!dormers ? [[],[],[]] : [[dormer(9.74),dormer(9.04,10.73,true)],[dormer(13.45),dormer(18.14)],[dormer(22.47)]];
  for (const [i,pair] of strips.entries()) {
    const r=[street[i],street[i+1],rear[i+1],rear[i]];
    const slopes:RoofPlane[]=pair.map(([x,z,y])=>[x,z,y-floor+x*(r[0][0]-a[0])+z*(r[0][1]-a[1])]);
    const roof:CompoundRoof={slopes,groups:[[0,1]],caps:rooms[i]};
    const height=(p:P)=>roofHeight(slopes,r[0],p,roof.groups);
    // Clip each cheek to the rising roof separately. The street eave
    // is not parallel to the ridge, even on a single section.
    for (const {ring:room,plane} of rooms[i]) {
      for (const [j,k] of [[0,1],[3,2]]) {
        const low=height(room[j]),high=height(room[k]);
        if (high>plane[2]) room[k]=mix(room[j],room[k],(plane[2]-low)/(high-low));
      }
    }
    kit.material='tile';
    for (const {plane,outline} of compoundFaces(r,roof))
      kit.fan(outline.map(p=>at(p,elevation(plane,r[0],p))),up);
    kit.material=wall;
    for (const [j,p] of r.entries()) {
      if (j===0 && !street0) continue; // the wall to the street goes up by itself
      const q=r[(j+1)%4],line=wallProfile(slopes,r[0],p,q,roof.groups);
      if (i===2 && j===1 && right) { right(line.map(([t,y])=>[t*Math.hypot(q[0]-p[0],q[1]-p[1]),y] as const)); kit.material=wall; continue; }
      const normal=v3(p[1]-q[1],0,q[0]-p[0]).normalize();
      for (let k=1;k<line.length;k++) {
        const [s,y]=line[k-1],[t,z]=line[k],l=mix(p,q,s),w=mix(p,q,t);
        kit.quad(at(l,eave),at(w,eave),at(w,z),at(l,y),normal);
      }
    }
    for (const room of rooms[i]) {
      const [x,y,z,w]=room.ring,lip=room.plane[2];
      const {f,half}=faceOf(kit,w,x);
      const sill=Math.min(height(w),height(x));
      front(f,-half,half,sill,lip,[window(sill+.13,Math.min(.85,lip-sill-.24),.48,{frame:.08,bars:[2,2]})],
        {wall,trim:'limeTan',roof:'tile'},detail,{n:1,cellar:false});
      kit.material=wall;
      for (const [p,q] of [[x,y],[y,z],[z,w]])
        kit.quad(at(p,height(p)),at(q,height(q)),at(q,lip),at(p,lip),v3(p[1]-q[1],0,q[0]-p[0]).normalize());
      for (const [p,q] of [[w,x],[y,z]])
        kit.tri(at(p,lip),at(q,lip),at(mix(p,q,.5),lip+room.gable),v3(p[1]-q[1],0,q[0]-p[0]).normalize());
    }
  }
}

// 3737. The lower deck is level with the first-floor sill. On the main
// roof the long strip of glazing is parallel to the street.
export function pinkDeck(kit:MeshKit,ring:P[],level:number,detail:Detail) {
  deck(kit,ring,level,'gravel');
  const {f,half}=faceOf(kit,ring[0],ring[1]);
  const left=1.84-half,right=left+8.02;
  kit.material='stone';
  f.block(left,right,level-.01,level+.13,-3.69,-1.92);
  kit.material='glass';
  f.block(left+.09,right-.09,level+.13,level+.19,-3.6,-2.01);
  if (detail!==2) {
    kit.material='ironWhite';
    for (let i=1;i<12;i++) {
      const u=left+(right-left)*i/12;
      f.block(u-.027,u+.027,level+.16,level+.213,-3.63,-1.98);
    }
  }
}
