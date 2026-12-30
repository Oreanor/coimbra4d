import type { House, P, CompoundRoof, RoofPlane, AdjoiningRoof } from './city.ts';
import type { MeshKit, Detail } from './build.ts';
import { facade, turned } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Rua Simão de Évora. Keep the 2022 and 2026 street observations and
// apply the measured 2024 roof sections in the rendered facade frame.
function frame([[x,z],[a,b]]:P[]) {
  const l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const point=(u:number,v:number):P=>[x+ex*u+ez*v,z+ez*u-ex*v];
  const slope=(du:number,dv:number,y:number):RoofPlane=>[ex*du+ez*dv,ez*du-ex*dv,y];
  const panel=(u:number,v:number,w:number,d:number)=>({kind:'skylight' as const,
    corner:point(u-w/2,v-d/2),across:[ex*w,ez*w] as P,up:[ez*d,-ex*d] as P});
  const chimney=(u:number,v:number,w:number,d:number,y:number)=>({
    ring:[point(u-w,v-d),point(u+w,v-d),point(u+w,v+d),point(u-w,v+d)],
    plane:[0,0,y] as RoofPlane,chimney:true,inferred:true,
  });
  return {point,slope,panel,chimney,l,ex,ez};
}

export function simaoPlot(h:House):House {
  const r=h.outline,f=h.front;
  if (!r || h.streetWalls || h.lidar || h.adjoining) return h;
  if (!f && h.seed===1740244239 &&
      JSON.stringify(r)==='[[-473.7,-97.8],[-466.4,-101.5],[-468.2,-106.9],[-476,-104.7]]') {
    const {point,panel,slope}=frame(r);
    const a=point(.36,2.52),b=point(8.65,2.52);
    return {...h,floors:1,adjoining:[{edge:2,start:0,end:8.12,top:32.75}],lidar:{
      eaves:24.14,ridge:25.33,parts:[
        {ring:[r[0],r[1],b,a],edges:[0,1,-1,3],eaves:24.14,ridge:25.33,
          planes:[slope(0,-.43,25.26)],finish:'white'},
        {ring:[a,b,r[2],r[3]],edges:[-1,1,2,3],eaves:23.3,ridge:23.3,
          windowSpan:{edge:2,start:0,end:0},
          planes:[[0,0,23.3]],finish:'gravel',panels:[panel(2.78,4.92,1.3,1.28),panel(6.39,4.44,1.37,1.36)]},
      ]}};
  }
  if (!f || f.from!==2026 || !f.profile || f.profile.parts) return h;
  const old=f.profile;
  const measured=(eaves:number,ridge:number,roof:CompoundRoof,adjoining?:AdjoiningRoof):House=>
    ({...h,front:{...f,profile:{...old,eaves,ridge,fullDepth:true,measured:{outline:r,roof,adjoining}}}});
  if (h.seed===1375896069 &&
      JSON.stringify(r)==='[[-448.2,-100.1],[-439.5,-103.3],[-442.2,-111.5],[-450.9,-109.2]]' && old.measured && !old.measured.adjoining && !old.measured.roof.caps) {
    const {chimney}=frame(r);
    return measured(old.eaves,old.ridge,{...old.measured.roof,caps:[chimney(1.47,2.59,.27,.39,34.03)]},
      {edge:2,start:0,end:9.1,top:32.8});
  }
  if (h.seed===724197953 &&
      JSON.stringify(r)==='[[-481.9,-87.8],[-474.6,-91],[-478.7,-104.2],[-486.9,-101.5]]' && old.measured && !old.measured.roof.caps) {
    const {point}=frame(r);
    return measured(old.eaves,old.ridge,{...old.measured.roof,caps:[
      {ring:[point(1.05,12.08),point(3.12,12.08),point(3.12,14.04),point(1.05,14.04)],
        plane:[0,0,28.46],sunken:true,finish:'slate'},
      {ring:[point(3.15,12.06),point(6.13,12.06),point(6.13,13.85),point(3.15,13.85)],
        plane:[0,0,31.65],finish:'slate'},
    ]});
  }
  if (old.measured) return h;
  if (h.seed===897452404 &&
      JSON.stringify(r)==='[[-471.9,-91.9],[-464.1,-94.6],[-466.4,-101.5],[-473.7,-97.8]]' && f.ground==='wdw') {
    return {...h,front:{...f,retained:'level',profile:{eaves:25.6,ridge:25.6}}};
  }
  if (h.seed===2046294721 &&
      JSON.stringify(r)==='[[-474.6,-91],[-471.9,-91.9],[-476,-104.7],[-478.7,-104.2]]' && f.ground==='g') {
    const {slope}=frame(r);
    return measured(25.46,25.68,{slopes:[slope(0,.012,25.52)],groups:[[0]],finish:'tile'});
  }
  if (h.seed===1844513405 &&
      JSON.stringify(r)==='[[-464.1,-94.6],[-448.2,-100.1],[-450.9,-109.7],[-467.3,-104.2]]' && f.ground==='gggs') {
    const {point,panel}=frame(r);
    const dormer=(u:number,rear=false)=>{
      const v=rear?5.74:.24,d=rear?3.12:3.37;
      const ring=[point(u+.72,v),point(u+.72,v+d),point(u-.72,v+d),point(u-.72,v)];
      return {ring:rear?[...ring.slice(2),...ring.slice(0,2)]:ring,plane:[0,0,rear?30.42:30.39] as RoofPlane,
        gable:rear?.26:.46,dormer:true,tiled:true};
    };
    return measured(28.74,31.2,{slopes:[[.14685,.40075,33.0696],[-.13357,-.38072,29.28686]],
      groups:[[0,1]],panels:[panel(1.61,7.23,.71,.76)],
      caps:[...[1.79,5.77,9.82,13.87].map(u=>dormer(u)),...[5.25,9.69,13.74].map(u=>dormer(u,true))]},
      {edge:2,start:0,end:17.3,top:27.66});
  }
  if (h.seed===810165020 &&
      JSON.stringify(r)==='[[-435.8,-101.9],[-446.8,-97.8],[-444.5,-87.3],[-429.9,-95.5]]' && f.ground==='dppd') {
    const {slope,chimney}=frame(r);
    return measured(24.4,27.92,{slopes:[[-.30572,.25267,24.59949],[.12364,.28598,24.95424],
      [-.13179,-.31205,28.29883],[.20779,-.10761,29.46731],
      slope(0,.87,24.24),slope(0,0,27.87)],groups:[[1,2,0],[0,3,4,5]],
      caps:[chimney(5.34,.57,.34,.29,26.36),chimney(11.04,.92,.35,.3,26.12)]},
      {edge:2,start:0,end:16.76,top:26.5});
  }
  if (h.seed===286838130 &&
      JSON.stringify(r)==='[[-446.8,-97.8],[-454.1,-95.1],[-450.4,-84.6],[-444.5,-87.3]]' && f.ground==='ddd') {
    return measured(25.56,27.56,{slopes:[[.11646,.30712,25.70393],[-.13136,-.36479,29.91606]],groups:[[0,1]]});
  }
  return h;
}

export function simaoCourt(kit:MeshKit,h:House,detail:Detail) {
  const r=h.outline;
  if (!r || h.front?.retained!=='level' || h.seed!==897452404) return;
  const {point,l,ex,ez}=frame(r);
  const f=facade(kit,r[0][0],r[0][1],-ez,ex);
  kit.material='tileOld';
  f.block(0,l,25.6,25.71,-.53,.05);
  kit.material='stoneOld';
  const ground=[r[0],r[1],point(8.33,7.17),point(.23,6.06)];
  kit.loft(ground.map(([x,z])=>v3(x,h.foot-.1,z)),ground.map(([x,z])=>v3(x,h.floor,z)),[false,true]);
  const [x,z]=point(3.84,3.54);
  kit.material='timber';
  turned(kit,x,z,[[.16,h.floor],[.12,21.94]],6);
  kit.material='leaf';
  turned(kit,x,z,[[.51,20.72],[2.12,21.56],[2.56,22.94],[1.92,24.3],[0,24.85]],detail===2?6:11);
}

export function simaoStacks(kit:MeshKit,h:House,detail:Detail) {
  const r=h.outline;
  if (!r || !h.front?.tiers || h.front.profile?.eaves!==30.45 ||
      !(h.seed===1116504398 &&
      JSON.stringify(r)==='[[-454.1,-95.1],[-469.1,-89.6],[-468.7,-88.7],[-471,-87.8],[-471.4,-88.7],[-486.9,-82.8],[-481.4,-67.3],[-478.3,-68.6],[-446.3,-72.3],[-446.8,-74.1],[-446.3,-74.6]]')) return;
  const {ex,ez}=frame(r),f=facade(kit,r[0][0],r[0][1],-ez,ex);
  const box=(u:number,v:number,w:number,d:number,a:number,b:number)=>{
    f.block(u-w/2,u+w/2,a,b,-v-d/2,-v+d/2);
    facade(kit,r[0][0],r[0][1],ez,-ex).panel(-u-w/2,-u+w/2,a,b,v+d/2);
  };
  kit.material='iron';
  box(19.88,1.79,2.52,3.18,30.44,31.29);
  kit.material='glass';
  box(19.88,1.79,2.54,3.2,31.29,31.41);
  if (!detail) {
    kit.material='ironWhite';
    box(19.88,1.79,.075,3.21,31.41,31.46);
    box(19.88,1.79,2.54,.075,31.41,31.46);
  }
  for(const [u,v,y] of [[3,12.85,31.49],[5.16,13.07,31.49],[12.35,13.06,31.34],
    [12.4,14.07,31.41],[12.41,15.03,31.53],[20.86,12.02,31.31],[22.56,12.11,31.39],
    [22.56,12.89,31.4],[24.08,15.36,31.36]]) {
    kit.material='limeGrey';
    box(u,v,.63,.54,30.38,y-.11);
    kit.material='stone';
    box(u,v,.77,.66,y-.11,y);
  }
}

