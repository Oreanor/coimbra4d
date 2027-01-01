import type { House } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Hole, Look } from './houses.ts';
import { sideOf, UP } from './monuments/eastParts.ts';

// Carvalho (2020), figs. 157 and 166. The two gables face west. They
// survive in the 2024 survey and both the 2024 and 2025 orthophotos.
const stores=544482315;
const bays=[[3.96,5.89],[11.03,12.99]];
const grade=(s:number)=>63.61-.023*s;

export function storeFront(h:House,look:Look):Look {
  if(h.seed!==stores || h.front?.profile?.eaves!==67.06)return look;
  const [a,b]=h.outline!,l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  return {...look,wall:'white',low:'white',base:undefined,band:'stone',wide:.085,cornice:undefined,
    land(x,z){
      const u=((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l;
      const v=((z-a[1])*(b[0]-a[0])-(x-a[0])*(b[1]-a[1]))/l;
      return v>=0 && v<=1.65 && u>=0 && u<=l ? grade(u)-h.floor : look.land?.(x,z)??0;
    },
    frame:'iron',floors:[67.06-h.floor],fixedReturnEntries:true,generatedWindows:false,
    holes(side,i,l):Hole[]{
      if(i)return [];
      if(side.edge===0)return bays.flatMap(([win,door]):Hole[]=>[
        {u:win-l/2,half:.52,y0:2.17,y1:3.74,pane:'dark',own:true},
        {u:door-l/2,half:.77,y0:1.04,y1:3.74,pane:'door',colour:'red',
          blind:true,raisedEntry:true,surveyedEntry:true}
      ]);
      // The room behind the stores has one row of deep white windows
      // under exposed trusses (fig. 197). The exact spacing is uncertain.
      if(side.edge===2)return [3.95,6.85,9.75,12.65].map(x=>({
        u:x-l/2,half:1.16,y0:1.64,y1:3.32,pane:'sash',frame:'ironWhite',recess:.31
      }));
      if(side.edge===1)return [5.4,10.36,22.86].map(x=>({
        u:x-l/2,half:.48,y0:1.79,y1:3.12,pane:'sash',frame:'ironWhite'
      }));
      if(side.edge===5)return [7.23,11.87].map(x=>({
        u:x-l/2,half:.48,y0:1.84,y1:3.18,pane:'sash',frame:'ironWhite'
      }));
      return [];
    }};
}

export function storeTrim(k:MeshKit,h:House,d:Detail) {
  if(h.seed!==stores || h.front?.profile?.eaves!==67.06 || !h.outline)return;
  const r=h.outline,{f,half}=sideOf(k,r[0],r[1]);
  // The detailed DGT cloud preserves the approach to both doors. The
  // display DEM averages this ledge with the lower ground to the north.
  k.material='earth';
  const slope=(s:number,depth:number,y:number)=>f.at(s-half,y,depth);
  const near=(s:number)=>slope(s,0,grade(s)),edge=(s:number)=>slope(s,1.65,grade(s));
  const low=(s:number)=>slope(s,4.24,61.76+.045*s);
  const l=2*half;
  k.quad(near(0),near(l),edge(l),edge(0),UP);
  k.quad(edge(0),edge(l),low(l),low(0),UP);
  for(const s of [0,l]){
    const n=f.at(s,0,0).sub(f.at(half,0,0));
    const a=slope(s,0,60.9),b=slope(s,1.65,60.9);
    k.quad(a,b,edge(s),near(s),n);
    k.quad(b,slope(s,4.24,60.9),low(s),edge(s),n);
  }
  // The flue sits at the north end of the hipped wing, just inside
  // the joint with 174. Coordinates on the party wall run east to west.
  const side=sideOf(k,r[3],r[4]);
  const c=side.f.at(5.42-side.half,0,-.38);
  k.material='white';
  k.box(c.x,c.z,67.1,68.79,.245,.31);
  k.material='stone';
  k.box(c.x,c.z,68.79,68.88,.295,.355);
  // Narrow low return outside the long wall toward the convent.
  const south=sideOf(k,r[1],r[2]);
  const a=16.78-south.half,b=21.03-south.half;
  k.material='white';
  south.f.block(a,b,58.4,65.9,0,1.52);
  k.material='tile';
  const roof=(x:number,t:number)=>south.f.at(x,66.61-.43*t,t);
  k.quad(roof(a,0),roof(b,0),roof(b,1.7),roof(a,1.7),UP);
  k.material='white';
  for(const [x,sign] of [[a,-1],[b,1]]){
    const n=south.f.at(sign,0,0).sub(south.f.at(0,0,0));
    k.tri(roof(x,0),roof(x,1.52),south.f.at(x,65.9,0),n);
  }
  if(d===2)return;
  for(const [win,door] of bays){
    const u=win-half,v=door-half;
    k.material='timber';
    for(const x of [u-.52,u+.52])f.block(x-.037,x+.037,64.98,66.62,-.13,.05);
    for(const y of [65,66.09,66.57])f.block(u-.53,u+.53,y-.034,y+.034,-.13,.05);
    k.material='red';
    for(const x of [v-.38,v+.38])f.panel(x-.37,x+.37,63.89,66.09,-.014);
    k.material='dark';
    f.panel(v-.74,v+.74,66.1,66.55,.006);
    k.material='stone';
    f.block(v-.91,v+.91,66.58,66.74,-.02,.08);
    if(d===0){
      k.material='iron';
      for(let j=1;j<8;j++){
        const x=u-.52+j*.13;
        f.block(x-.014,x+.014,65,66.57,.013,.053);
      }
      for(let j=1;j<12;j++){
        const x=v-.75+j*.125;
        f.block(x-.014,x+.014,66.09,66.56,.012,.048);
      }
      k.material='timber';
      for(let j=1;j<10;j++)f.panel(u-.49,u+.49,65+j*.105,65+j*.105+.013,.009);
      f.block(v-.013,v+.013,63.89,66.09,-.018,.007);
    }
  }
}

// 5812 in the frame of CLARA. The now roofless store is the longer of the
// two f buildings on the plan. Datum here is 65.30 m above sea level.
export function openStore(k:MeshKit,detail:Detail=0) {
  const west=-31.51,east=-26.27,south=112.12,north=122.97;
  const base=-5.66,floor=-4.08,top=-.74;
  const block=(x1:number,x2:number,z1:number,z2:number,y1:number,y2:number)=>
    k.box((x1+x2)/2,(z1+z2)/2,y1,y2,(x2-x1)/2,(z2-z1)/2);
  k.material='paving';
  block(south,north,west,east,base,floor);
  k.material='white';
  for(const x of [south,north-.42])block(x,x+.42,west,east,floor,top);
  const opening=(z:number,spans:number[][],sill:number,head:number)=>{
    let left=south+.42;
    for(const [x1,x2] of spans){
      block(left,x1,z,z+.43,floor,top);
      if(sill>floor)block(x1,x2,z,z+.43,floor,sill);
      block(x1,x2,z,z+.43,head,top);
      left=x2;
    }
    block(left,north-.42,z,z+.43,floor,top);
  };
  if(detail===2){opening(east-.43,[],floor,top);opening(west,[],floor,top);return;} // from afar four walls without their openings
  opening(east-.43,[[117.04,117.98]],floor,-1.89);
  opening(west,[[113.35,114.56],[114.78,115.91],[119.02,120.13],[120.38,121.55]],-3.13,-1.92);
  k.material='stone';
  block(116.93,118.09,east,east+.36,base,floor);
}
