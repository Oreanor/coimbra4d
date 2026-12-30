import type { Builder } from '../build.ts';
import { facade, v3 } from './modernParts.ts';
import { flight, glazed, mass, railing, sheet, sideOf, under, wound, type P2 } from './eastParts.ts';

// Guarda Inglesa 24, 2026. CMC 2021/24, DGT 2024/25. The lawn above
// the avenue is on the convent datum. Only its uphill end rises to 45 m.
const podium: P2[] = [
  [3.78,-4.18],[3.89,-.02],[41.41,-.34],[45.42,-17.05],[45.42,-41.33],
  [41.3,-41.31],[41.09,-67.25],[10.72,-67.05],[10.53,-41.42],
  [3.55,-41.66],[3.73,-54.76],[-7.91,-54.51],[-13.86,-37.88],
  [-1.97,-32.22],[-4.95,-28.1],[-17.88,-33.74],[-45.46,-9.03],[-45.06,-1.3],
];

export const congressHall:Builder=(kit,_it,ground,detail)=>{
  const ring=wound(podium),foot=Math.min(-10,under(ground,ring));
  mass(kit,{ring,foot,top:0,wall:'white',roof:'paving',parapet:0},detail);
  kit.material='lawn';
  sheet(kit,[[3.48,-9.9],[25,-9.8],[36.2,-14.5],[44.91,-23.54],[44.91,-41.1],
    [6.24,-41.14],[13.88,-17.56]],.046);
  // The paths divide three planted areas and leave the old courtyard open.
  kit.material='hedge';
  sheet(kit,[[-44.8,-9.54],[3.12,-9.54],[12.72,-17.61],[4.3,-37.16],
    [-1.68,-31.97],[-4.9,-27.92],[-17.8,-33.53]],.055);
  sheet(kit,[[3.34,-41.63],[3.34,-54.14],[-7.62,-54.06],[-13.5,-38.16],
    [-1.86,-32.69],[4.15,-38.16]],.055);
  // Retain a recessed glazing band facing the avenue. Its subdivisions
  // are approximate. There are no upper office rows across the terrace.
  for (const [i,j] of [[17,0],[1,2]]) {
    const {f,half}=sideOf(kit,podium[i],podium[j]);
    kit.material='concrete';
    f.block(-half,half,-.52,.12,0,.24);
    glazed(f,-half+.45,half-.45,-3.96,-.55,{pane:[2.45,3.5],back:-.03,frame:'iron'},detail);
    railing(kit,[f.at(-half,.12,.08),f.at(half,.12,.08)],detail,{rails:2});
  }
  railing(kit,[v3(3.78,.11,-4.18),v3(3.89,.11,-.02)],detail,{rails:2});
  // The narrower strip on the east side is lower, with a metal grid
  // above the recess. The clear middle bay is visible in the point cloud.
  const left=10.72,right=41.09;
  mass(kit,{ring:[[left,-48.98],[right,-48.98],[right,-67.2],[left,-67.06]],
    wall:'white',foot:-.2,top:14.19,roof:'bedEarth',parapet:.19},detail);
  for (const [a,b,y] of [[left,22.26,10.7],[22.26,29.88,8.24],[29.88,right,10.03]]) {
    mass(kit,{ring:[[a,-42.14],[b,-42.14],[b,-48.98],[a,-48.98]],
      foot:-.2,top:y,wall:'white',roof:'lead',parapet:.06},detail);
  }
  const face=facade(kit,0,-42.14,0,1);
  glazed(face,left+.16,right-.16,6.42,8.01,{pane:[1.28,1.8],frame:'lead',back:-.04},detail);
  kit.material='white';
  face.block(left,right,8.02,8.28,0,.1);
  if(detail<2){
    for(let i=0;i<=24;i++) {
      const x=left+(right-left)*i/24;
      kit.material='ironWhite';
      kit.box(x,-45.59,12.12,12.23,.046,3.45);
      if(i%4===0)kit.box(x,-42.19,8.12,12.12,.072,.088);
    }
    for(const z of [-42.18,-43.87,-45.58,-47.28,-48.91])
      kit.box((left+right)/2,z,12.03,12.13,(right-left)/2,.05);
    kit.material='glassRoof';
    for(const [a,b] of [[15.93,21.64],[30.6,36.98]])kit.box((a+b)/2,-44.12,11.93,12.01,(b-a)/2,1.51);
  }
  // Six raised roof lights in two rows of three.
  for (const x of [17.66,25.79,33.74]) for(const z of [-53.86,-63.03]){
    kit.material='ironWhite';
    kit.box(x,z,13.97,14.22,1.47,1.21);
    kit.material='glassRoof';
    kit.box(x,z,14.22,14.26,1.33,1.08);
    if(!detail) {
      kit.material='white';
      kit.box(x,z,14.26,14.29,1.33,.047);
    }
  }
  // Stair runs and landings seen either side. Door widths are inferred.
  for(const [x,z,side] of [[9.86,-54.4,-1],[41.94,-49.4,1]]){
    const top=4.4, end=z-10.74;
    const start=side>0 ? .52 : 0;
    if(side>0) {
      kit.material='concrete';
      for(let j=0;j<3;j++)kit.box(x,z+.25+j*.5,-.4,start-.17*j,.83,.25);
    }
    flight(kit,v3(x,start,z),v3(x,top,end),1.65,detail,'concrete');
    kit.material='concrete';
    kit.box(x,end-.88,top-.24,top,.87,.88);
    if(detail<2){
      railing(kit,[v3(x+side*.82,top,end),v3(x+side*.82,top,end-1.74),v3(x-side*.82,top,end-1.74)],detail);
      const door=facade(kit,side<0?left:right,end-.88,side,0);
      kit.material='iron';
      door.block(-.66,.66,top,top+2.32,0,.08);
      kit.material='glass';
      door.panel(-.57,.57,top+.15,top+2.21,.09);
    }
  }
};
