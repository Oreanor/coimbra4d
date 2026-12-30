import type { House, P, RoofPanel, RoofPlane } from './city.ts';
import type { Detail, MeshKit } from './build.ts';
import { turned, type Facade } from '../../src/world3d/landmarks/parts.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// 2026. CMC 2021/24, DGT 2024 and the September facade survey.
// The heights below use the original street corner as the plane origin.
function axes([[x,z],[a,b]]:P[]) {
  const l=Math.hypot(a-x,b-z),ex=(a-x)/l,ez=(b-z)/l;
  const vector=(u:number,v:number):P=>[u*ex+v*ez,u*ez-v*ex];
  const point=(u:number,v:number):P=>[x+u*ex+v*ez,z+u*ez-v*ex];
  const panel=(u:number,v:number,w:number,d:number,kind:RoofPanel['kind']='skylight',count=1):RoofPanel=>({
    kind,corner:point(u-w/2,v-d/2),across:vector(w,0),up:vector(0,d),count,
  });
  const vent=(u:number,v:number,w:number,y:number)=>({
    ring:[point(u-w/2,v-w/2),point(u+w/2,v-w/2),point(u+w/2,v+w/2),point(u-w/2,v+w/2)],
    chimney:true,inferred:true,plane:[0,0,y] as RoofPlane,
  });
  return {point,panel,vent,ex,ez,l};
}

export function largoPlot(h:House): House {
  if (!h.outline || h.streetWalls || h.floors!==4) return h;
  const outline=h.outline;
  if (h.seed===1421118503 && !h.lidar && h.front?.whole && !h.front.profile &&
      h.front.ground==='ssssdsds' && h.front.balustrade==='long' &&
      JSON.stringify(outline)==='[[-341.9,177.2],[-316.8,161.7],[-320.5,153],[-327.8,148.5],[-333.7,156.2],[-330.9,160.8],[-336,164],[-338.7,158.9],[-347.8,162.6]]') {
    const {panel,vent}=axes(outline);
    // The street plane also cuts the two rear hips. Retain the courtyard
    // and the independent clearance of the adjoining roofs of plot 1303.
    const panels=[...[5.14,8.29,12.58,15.29,19.53,22.64].map(u=>panel(u,2.77,.82,.86)),
      panel(3.64,7.53,.81,.91),panel(4.22,10.74,.56,.52),
      panel(5.58,12.92,.64,.65),panel(7.43,12.68,.64,.65),
      panel(22.84,12.68,.89,.73),panel(25.98,10.42,.51,.55),panel(26.99,7.61,.59,.63)];
    const glass={display:4,transom:true};
    return {...h,front:{...h.front,roof:'eaves',storeyWeights:[1.19,1.04,1,.97],
      bayDetails:{2:{1:{stoneBalusters:'triple'},6:{stoneBalusters:'triple'}},4:{1:{stoneBalusters:'continuous'}}},
      entryWidths:{1:2.72,2:1.88,3:2.72},entryHeights:{1:3.64,2:3.64,3:3.64},
      shopfronts:{1:glass,2:{display:2,transom:true},3:glass},
      profile:{eaves:41.46,ridge:45.58,fullDepth:true,measured:{outline,roof:{
        slopes:[[-0.34644,-0.56692,41.4812],[0.18732,0.28559,46.61877],[0.65761,-0.26273,41.92356],[-0.61874,0.2793,60.68157],[-0.6195,0.30069,48.50915],[0.32552,0.54894,51.03253],[0.59015,-0.34522,29.90569],[0.26355,0.57073,51.10238]],
        groups:[[0,1,2,3],[0,2,4,7],[0,3,5,6]],panels,caps:[vent(24.26,.83,.49,42.85)],
      }}}}};
  }
  if (h.front || !h.lidar) return h;
  if (h.seed===145862614 && h.lidar.eaves===40.9 && !h.lidar.compound && !h.lidar.parts &&
      JSON.stringify(outline)==='[[-299.5,184],[-300,197.3],[-277.6,195.4],[-277.6,192.2],[-284.9,192.2],[-284.9,184.5]]') {
    const {panel,ex,ez}=axes(outline);
    // A cross gable between u=3.8 and 9.8 cuts into the street pitch.
    // The narrow rear return slopes down towards its north wall.
    return {...h,lidar:{eaves:39.01,ridge:43.93,openingEaves:39.91,compound:{
      slopes:[[-.41938,-.02281,46.64546],[.57454,.02115,39.86627],[-.01185,.29783,36.57794],
        [.00684,.26874,41.60202],[.01172,-.31956,45.95627],[3.3*ex,3.3*ez,29.82],[-3.3*ex,-3.3*ez,74.55]],
      groups:[[0,1],[0,3,4,5,6],[2]],
      panels:[panel(8.57,3.46,1.72,1.95,'solar',2),panel(2.07,8.6,1.58,2.05,'solar',2)],
    }}};
  }
  if (h.seed===1660006644 && h.lidar.eaves===40.51 && h.lidar.compound?.groups.length===2 &&
      !h.lidar.compound.caps && !h.lidar.compound.panels &&
      JSON.stringify(outline)==='[[-299.5,197.3],[-300.4,218.2],[-290.4,224.2],[-289.4,216.9],[-289,203.2],[-282.6,203.6],[-282.1,195.4]]') {
    const {panel,vent}=axes(outline);
    return {...h,lidar:{...h.lidar,compound:{...h.lidar.compound,
      panels:[0,1,2].map(i=>panel(1.48,7.7+.61*i,2.24,.39)),
      caps:[vent(8.82,5.6,.37,43.57),vent(10.47,5.6,.27,43.39),vent(21.54,8.72,.35,42.31)],
    }}};
  }
  return h;
}

// Alta 400 shows six corbels on the café side. The opposite triple is
// reconstructed by symmetry. The upper course follows the eight axes.
export function largoBalcony(f:Facade,rail:readonly [number,number],level:number,kind:'triple'|'continuous',detail:Detail) {
  const [a,b]=rail,w=b-a,upper=kind==='continuous',edge=upper?.87:1.04;
  const {kit}=f;
  kit.material='stone';
  const block=(u:number,v:number,lo:number,hi:number,start:number,end:number)=>
    f.block(u,v,level+lo,level+hi,start,end);
  block(a,b,-.24,.04,-.015,edge+.07);
  block(a-.05,b+.05,-.13,-.04,edge+.06,edge+.14);
  block(a,b,.04,.17,edge-.21,edge+.04);
  block(a,b,.9,1.05,edge-.22,edge+.06);
  const post=(u:number,d:number)=>{
    if (detail!==0) {
      block(u-.078,u+.078,.17,.9,d-.08,d+.08);
      return;
    }
    const p=f.at(u,level,d);
    turned(kit,p.x,p.z,[[.092,level+.17],[.092,level+.24],[.064,level+.27],
      [.104,level+.41],[.051,level+.74],[.079,level+.79],[.085,level+.9]],8);
  };
  const count=Math.round((w-.5)/.275);
  for(let i=0;i<count;i++) post(a+.25+(i+.5)*(w-.5)/count,edge-.08);
  for(const u of [a+.115,b-.115]) {
    block(u-.115,u+.115,.04,1.05,edge-.21,edge+.04);
    block(u-.11,u+.11,.04,.17,0,edge-.21);
    block(u-.11,u+.11,.9,1.05,0,edge-.21);
    for(let i=0;i<3;i++) post(u,(edge-.21)*(i+.5)/3);
  }
  const supports=upper ? Array.from({length:9},(_,i)=>.29+(w-.58)*i/8)
    : [.085,.255,.412,.63,.77,.914].map(t=>w*t);
  for(const dx of supports) {
    const u=a+dx;
    block(u-.24,u+.24,-.41,-.24,0,edge-.06);
    block(u-.205,u+.205,-.55,-.41,0,edge-.17);
    block(u-.16,u+.16,-1.06,-.55,0,.24);
    const point=(s:number,top:boolean,back=false)=>f.at(u+s*(top?.195:.16),
      level-(top?.55:1.04),back?.21:top?edge-.21:.28);
    kit.quad(point(-1,false),point(1,false),point(1,true),point(-1,true),
      f.out.clone().add(v3(0,-1,0)));
    for (const s of [-1,1]) kit.quad(point(s,false,true),point(s,false),
      point(s,true),point(s,true,true),v3(f.out.z*s,0,-f.out.x*s));
    kit.quad(point(-1,false,true),point(-1,false),point(1,false),point(1,false,true),v3(0,-1,0));
  }
}

export function largoDetails(kit:MeshKit,h:House,detail:Detail) {
  if (!h.outline) return;
  const {point,l,ex,ez}=axes(h.outline);
  if (h.seed===145862614 && h.lidar?.compound?.slopes.length===7 && h.lidar.eaves===39.01) {
    const [x,z]=point(7.24,9.12);
    const segments=detail===2?10:24;
    kit.material='white';
    turned(kit,x,z,[[1.05,42.15],[1.05,43.67],[1.17,43.72],[1.17,43.83]],segments);
    kit.material='glass';
    turned(kit,x,z,[[1.12,43.83],[.33,44.22]],segments);
    kit.material='ironWhite';
    turned(kit,x,z,[[.37,44.22],[.2,44.32],[0,44.32]],segments);
  }
  if (h.seed!==1421118503 || h.front?.profile?.eaves!==41.46) return;
  // The curved crown is observed above the two central axes. Radius and
  // coping section are estimates, unlike the height of the roof behind it.
  const steps=detail===2?8:20;
  const at=(i:number,d:number,h:number)=>{
    const t=i/steps,u=8.89*(t-.5),[x,z]=point(l/2+u,d);
    return v3(x,h===-1?41.43:41.58+1.23*Math.sin(Math.PI*t)**2+h,z);
  };
  const front=v3(-ez,0,ex),back=v3(ez,0,-ex);
  for (let i=0;i<steps;i++) {
    kit.material='white';
    kit.quad(at(i,-.06,-1),at(i+1,-.06,-1),at(i+1,-.06,0),at(i,-.06,0),front);
    kit.quad(at(i,.28,-1),at(i+1,.28,-1),at(i+1,.28,0),at(i,.28,0),back);
    kit.material='stone';
    kit.quad(at(i,-.16,.11),at(i+1,-.16,.11),at(i+1,.36,.11),at(i,.36,.11),v3(0,1,0));
    kit.quad(at(i,-.16,-.07),at(i+1,-.16,-.07),at(i+1,-.16,.11),at(i,-.16,.11),front);
    kit.quad(at(i,.36,-.07),at(i+1,.36,-.07),at(i+1,.36,.11),at(i,.36,.11),back);
  }
}
