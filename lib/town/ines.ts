import type { House, P, RoofPlane, RoofPanel } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import type { Look, Hole } from './houses.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';

// Avenida Inês de Castro, present outlines only. Planes are relative
// to the first corner of each wing, not the centre of its bounding box.
function axes([[x,z],[a,b]]:P[]) {
  const l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const xy=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  const slope=(du:number,dv:number,y:number):RoofPlane=>[ex*du+ez*dv,ez*du-ex*dv,y];
  const move=([u,v]:P)=>([a,b,h]:RoofPlane):RoofPlane=>[a,b,h+a*(u-x)+b*(v-z)];
  return {xy,slope,move,l,ex,ez};
}

export function inesPlot(h:House):House {
  const r=h.outline;
  if(!r || h.front || h.streetWalls || h.adjoining || h.lidar?.compound || h.lidar?.parts) return h;
  if(!h.lidar && h.seed===16605824 &&
      JSON.stringify(r)==='[[-503.3,801.1],[-492.8,812.9],[-483.3,803.8],[-481,805.6],[-476,801.1],[-481,796],[-482.8,797.9],[-500.1,779.2],[-504.7,783.3],[-502,786.5],[-510.6,794.7]]') {
    const {xy,slope,move}=axes(r);
    const front=xy(4.44,0),joint=xy(4.44,10.81),corner=xy(15.33,17.4);
    const tiles:RoofPlane[]=[
      slope(.21,0,24.5),[-.20842,-.2269,28.69668],slope(0,.35,25.24),
      slope(0,.36,21.64),[-.26117,.23993,30.87338],slope(.34,0,29.88),
    ];
    const grey:RoofPlane[]=[[0,0,25.36]],groups=[[0]];
    for (const centre of [-7.2,-2.7,1.9]) {
      const i=grey.length;
      groups.push([i,i+1,i+2,i+3]);
      grey.push(slope(.38,0,26.2-.38*centre),slope(-.38,0,26.2+.38*centre),
        slope(0,.38,26.2-.38*4.25),slope(0,-.38,26.2+.38*4.25));
    }
    return {...h,kind:'house',floors:1,lidar:{eaves:24,ridge:26.2,parts:[
      {ring:[front,r[1],r[2],corner,r[6],r[7],r[8],r[9],joint],edges:[0,1,-1,-1,6,7,8,-1,-1],
        eaves:24,ridge:26.2,planes:tiles.map(move(front)),groups:[[0,1,2],[3,4,5,1]],
        caps:[{ring:[xy(1.9,11.06),xy(2.83,11.06),xy(2.83,11.75),xy(1.9,11.75)],
          plane:[0,0,26.46],chimney:true,inferred:true}]},
      {ring:[r[0],front,joint,r[9],r[10]],edges:[0,-1,-1,9,10],
        eaves:25.36,ridge:26.2,planes:grey,groups,finish:'gravel',storeys:[25.36-h.floor]},
      {ring:[r[2],r[3],r[4],r[5],r[6],corner],edges:[2,3,4,5,-1,-1],
        eaves:21.52,ridge:22.3,planes:[slope(.31,0,17.09),slope(-.3,0,27.28),
          slope(0,.34,15.78),slope(0,-.35,28.88)].map(move(r[2])),groups:[[0,1],[2,3]]},
    ]}};
  }
  if(!h.lidar && h.seed===799421791 &&
      JSON.stringify(r)==='[[-535.3,772.3],[-543.5,785.1],[-536.2,786.9],[-529.3,776]]') {
    return {...h,floors:1,lidar:{eaves:20.81,ridge:22.4,compound:{
      slopes:[[-.32096,-.1969,23.51207],[.34811,.20779,21.17213]],groups:[[0,1]],
    }}};
  }
  if(h.lidar?.eaves===23.7 && h.seed===2053542052 &&
      JSON.stringify(r)==='[[-555.8,803.3],[-550.8,808.8],[-547.1,805.2],[-550.3,801.5],[-551.2,802.4],[-552.6,801.1]]') {
    const {slope}=axes(r);
    return {...h,lidar:{eaves:22.54,ridge:23.89,compound:{slopes:[
      slope(0,.33,23.34),[-.22578,.23091,24.25787],slope(.34,0,21.84),slope(-.33,0,24.91),
    ],groups:[[0,1],[2,3]]}}};
  }
  if (h.lidar?.eaves===26 && h.seed===969594550 &&
      JSON.stringify(r)==='[[-510.6,566.2],[-495.6,586.3],[-485.1,578.5],[-500.1,558.4]]') {
    const {xy,ex,ez,slope}=axes(r);
    const panels:RoofPanel[]=[4.38,7.02,9.81,12.69,15.29].flatMap(u=>[-.33,.33].map(v=>({
      corner:xy(u-.32,5.7+v-.28),across:[ex*.64,ez*.64] as P,up:[ez*.56,-ex*.56] as P,kind:'skylight' as const,
    })));
    return {...h,lidar:{eaves:25.89,ridge:26.05,compound:{finish:'gravel',panels,
      slopes:[slope(0,.015,25.94),slope(0,-.015,26.13),slope(.015,0,25.94),slope(-.015,0,26.32)],groups:[[0,1,2,3]]}}};
  }
  if ((h.lidar?.eaves===23.1 && h.seed===269261291 &&
      JSON.stringify(r)==='[[-478.3,666.1],[-459.1,655.1],[-464.6,645.6],[-483.7,656]]') ||
      (h.lidar?.eaves===23 && h.seed===637078288 &&
      JSON.stringify(r)==='[[-460,698.9],[-440.9,688.4],[-446.3,678.8],[-465.5,689.3]]')) {
    const {slope}=axes(r);
    const [a,b,c]=h.seed===269261291 ? [-.034145,.374677,22.18526] : [-.035947,.386633,22.1278];
    // Envelope of tangent planes fitted to the transverse DGT sections.
    const planes=Array.from({length:13},(_,i)=>{
      const v=i*.94;
      return slope(0,b+2*a*v,c-a*v*v);
    });
    const eaves=21.93,ridge=c-b*b/(4*a);
    return {...h,lidar:{eaves,ridge,parts:[{ring:r,edges:[0,1,2,3],eaves,ridge,planes,finish:'white'}]}};
  }
  if (h.lidar?.eaves===26.3 && h.seed===1638598236 &&
      JSON.stringify(r)==='[[-397.1,1035.5],[-402.1,1021.8],[-411.2,1025.4],[-405.7,1039.1]]') {
    const {slope}=axes(r);
    const planes:RoofPlane[]=[[.29392,-.11416,28.78599],[-.29908,.11648,26.17104]];
    return {...h,lidar:{eaves:25.88,ridge:27.5,parts:[
      {ring:r,edges:[0,1,2,3],eaves:25.88,ridge:27.5,planes:[...planes,slope(0,-.45,30.23)],finish:'white'},
    ]}};
  }
  return h;
}

export function inesFront(h:House,look:Look):Look {
  if ((h.seed===269261291 || h.seed===637078288) && h.lidar?.eaves===21.93) {
    return {...look,wall:'white',band:'ironWhite',wide:.08,lower:false,holes(s,i):Hole[] {
      if (s.party || i || (s.edge!==1 && s.edge!==3)) return [];
      return [{u:0,y0:0,y1:1.81,half:1.85,pane:'door'}];
    }};
  }
  if (h.seed===799421791 && h.lidar?.eaves===20.81) {
    // At the modelled ground level only a gable has enough clearance.
    return {...look,wall:'white',band:'stone',wide:.08,holes(s,i,l):Hole[] {
      if (i || s.party) return [];
      if (s.edge===1) return [{u:-.31,half:.51,y0:0,y1:1.98,pane:'door'}];
      if (s.edge!==0) return [];
      return [-.32,-.16,.16,.32].map(t=>({u:t*l,half:.42,y0:.45,y1:.92,pane:'plain'}));
    }};
  }
  return look;
}

export function inesCover(kit:MeshKit,h:House,detail:Detail) {
  const r=h.outline;
  if (r && h.lidar?.eaves===25.7 && h.seed===1759820037 &&
      JSON.stringify(r)==='[[-512.9,737.2],[-502.9,763.2],[-498.8,761.4],[-508.4,737.2],[-509.3,737.7],[-510.2,735.9]]') {
    const {xy,ex,ez}=axes(r);
    for (const u of [18.5,21.5,26.35]) {
      const [x,z]=xy(u,1.66);
      kit.material='white';
      turned(kit,x,z,[[.5,25.69],[.5,25.78],[.39,25.85],[0,25.87]],detail===2?8:16);
    }
    const f=facade(kit,r[0][0],r[0][1],-ez,ex);
    kit.material='iron';
    f.block(8.22,12.12,25.69,25.92,-2.62,-.82);
    kit.material='gravel';
    for(const u of [8.36,10.22]) f.block(u,u+1.76,25.92,26.04,-2.5,-.94);
    return;
  }
  if (h.seed!==799421791 || h.lidar?.eaves!==20.81 || !h.outline) return;
  const [,a,b]=h.outline;
  const {ex,ez}=axes([a,b]);
  const gable=facade(kit,(a[0]+b[0])/2,(a[1]+b[1])/2,-ez,ex);
  kit.material='door';
  gable.block(-.82,.2,h.floor,h.floor+1.98,.005,.034);
  kit.material='timber';
  for (const u of [-.8,-.31,.18]) gable.block(u-.025,u+.025,h.floor,h.floor+1.96,.034,.057);
  // The white span between 4083 and 457 is present in both recent
  // orthophotos. The two planes are measured, the post rhythm is inferred.
  const p=(u:number,v:number,y:number)=>v3(-537+.932*u-.362*v,y,764+.362*u+.932*v);
  const up=v3(0,1,0);
  const roof=(u:number,v:number)=>{
    const a=p(u,v,0),x=a.x+537,z=a.z-764;
    return Math.min(-.1045*x+.26394*z+18.75821,.09774*x-.26946*z+26.90551);
  };
  const start=(v:number)=>11.61-.128*(v-9.23);
  const end=(v:number)=>35.29-.55*(v-9.23);
  for(const [a,b] of [[9.23,14.4],[14.4,19.23]]) {
    const skin=(dy:number)=>[[start(a),a],[end(a),a],[end(b),b],[start(b),b]].map(([u,v])=>p(u,v,roof(u,v)+dy));
    kit.material='white';
    kit.loft(skin(-.1),skin(0),[true,true]);
  }
  kit.material='ironWhite';
  for(let i=0;i<6;i++) {
    const at=(v:number)=>start(v)+.23+(end(v)-start(v)-.46)*i/5;
    for (const v of [9.42,19.04]) {
      const u=at(v),ridge=at(14.4);
      const eave=p(u,v,roof(u,v)-.11);
      kit.beam(p(u,v,h.foot-.28),eave,.14,.14,v3(1,0,0));
      if (detail!==2) kit.beam(eave,p(ridge,14.4,roof(ridge,14.4)-.11),.12,.15,up);
    }
  }
}

// Separate the open, drive-through roofs from the closed buildings.
// The support layout remains provisional until a street view is available.
export function inesCanopy(h:House) {
  const r=h.outline;
  if (!r || h.front || h.adjoining || h.streetWalls || h.lidar?.compound || h.lidar?.parts) return false;
  return (!h.lidar && h.seed===985566036 &&
      JSON.stringify(r)==='[[-487.8,754.5],[-501.1,719.4],[-507,721.7],[-494.2,756.8]]') ||
    (h.lidar?.eaves===28.6 && h.seed===739700797 &&
      JSON.stringify(r)==='[[-417.1,917.4],[-419.9,910.5],[-436.8,917.4],[-434,924.2]]') ||
    (h.lidar?.eaves===27.8 && h.seed===1522391827 &&
      JSON.stringify(r)==='[[-397.5,892.3],[-378.4,884.1],[-380.2,880],[-384.3,881.8],[-385.7,878.1],[-400.7,884.1]]');
}

export function drawInesCanopy(kit:MeshKit,h:House,detail:Detail) {
  const r=h.outline!,{xy}=axes(r);
  const road=h.seed===985566036,square=h.seed===739700797;
  const y=road?27.79:square?28.58:27.8;
  const up=v3(0,1,0),east=v3(1,0,0);
  const at=([x,z]:P,y:number)=>v3(x,y,z);
  const p=(u:number,v:number,y:number)=>at(xy(u,v),y);
  const slab=(ring:P[],material:string)=>{
    kit.material='white';
    kit.loft(ring.map(q=>at(q,y-.41)),ring.map(q=>at(q,y-.07)),[true,false]);
    kit.material=material;
    kit.loft(ring.map(q=>at(q,y-.07)),ring.map(q=>at(q,y)),[false,true]);
  };
  if (road || square) slab(r,'white');
  else {
    const t:P=[r[0][0]+.782*(r[1][0]-r[0][0]),r[0][1]+.782*(r[1][1]-r[0][1])];
    slab([r[0],t,r[3],r[4],r[5]],'white');
    slab([t,r[1],r[2],r[3]],'tileOld');
  }
  kit.material=road?'tileOld':'ironWhite';
  for(let i=0;i<r.length;i++) kit.beam(at(r[i],y-.15),at(r[(i+1)%r.length],y-.15),.13,.37,up,[true,true]);
  kit.material='ironWhite';
  for (const t of road ? [3.8,11.3,18.8,26.3,33.8] : square ? [3.35,9.1,14.85] : [2.4,8.2,14.1,19.1]) {
    const u=square?3.72:t,v=square?t:road?3.29:t>16?2.24:4.24;
    const a=road?2.95:square?3.25:t>16?1.84:3.74;
    kit.beam(p(u,v,h.foot-.22),p(u,v,y-.39),.37,.37,east);
    if(detail===2) continue;
    kit.beam(p(u,v,h.foot-.25),p(u,v,h.floor+.22),.61,.61,east,[false,true]);
    kit.beam(p(u-(square?a:0),v-(square?0:a),y-.53),p(u+(square?a:0),v+(square?0:a),y-.53),.36,.26,up,[true,true]);
  }
  if(road && detail===0) {
    for(let i=1;i<28;i++)kit.beam(p(i*1.34,.08,y+.018),p(i*1.34,6.6-i*.015,y+.018),.044,.055,up);
    kit.beam(p(.14,3.37,y+.056),p(37.39,3.19,y+.056),.11,.12,up);
  }
}
