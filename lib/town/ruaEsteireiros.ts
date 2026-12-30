import type { House, P, CompoundRoof, RoofPlane, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';
import type { MeshKit, Detail } from './build.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Rua dos Esteireiros, 2026. A separate set of houses from the Beco.
const long=1326903136, solar=1155420423, narrow=814980013, left=928752847,
  low=451502134, pink=209230913, corner=663562237, hip=750003326, wedge=480676887;
const levels=new Map([[long,29.72],[solar,24.32],[narrow,21.86],[left,30.09],[low,25.92],
  [pink,30.51],[corner,29.51],[hip,27.79],[wedge,31.01]]);

function frame(r:P[]){
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const vec=(s:number,t:number):P=>[dx*s+dz*t,dz*s-dx*t];
  const p=(s:number,t:number):P=>[x+dx*s+dz*t,z+dz*s-dx*t];
  return {vec,p};
}

// Front left corners of the two collectors, measured in the wall frame.
const collectors=[[6.62,3.98],[10.61,3.98]];
const along=2.06,across=-.91,up=.65,depth=1.48;

export function ruaEsteireirosPlot(h:House):House {
  const profile=h.front?.profile, m=profile?.measured;
  if(!profile || !m || !h.outline || levels.get(h.seed)!==profile.eaves || m.roof.caps)return h;
  const {vec,p}=frame(h.outline);
  const plane=(s:number,t:number,y:number):RoofPlane=>[...vec(s,t),y];
  type Cap=NonNullable<CompoundRoof['caps']>[number];
  const stack=(s:number,t:number,w:number,d:number,top:number,inferred=false):Cap=>({
    ring:[p(s,t),p(s+w,t),p(s+w,t+d),p(s,t+d)],plane:[0,0,top],chimney:true,inferred
  });
  const light=(s:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:p(s,t),across:vec(w,0),up:vec(0,d)
  });
  const roof={...m.roof};
  let adjoining=m.adjoining;
  switch(h.seed){
    case long:
      // 2291 covers the whole distance from the chamfer to its far corner.
      adjoining=[{edge:5,start:0,end:14.96,top:36.16}];
      break;
    case low:
      adjoining=[{edge:2,start:0,end:4.48,top:27.1}];
      break;
    case left:
      roof.caps=[stack(1.23,5.87,.85,.96,34.13)];
      roof.panels=[light(.59,4.23,.6,.67),light(1.76,1.9,.46,.49)];
      break;
    case narrow:
      roof.finish='gravel';
      roof.panels=[light(-.63,2.48,.5,.32),light(-.63,2.85,.5,.32)];
      break;
    case solar: {
      if(roof.slopes.length!==5)return h;
      // The taller half starts behind the collectors. Extending it to
      // the street had also put the lower slope through the window heads.
      roof.slopes=[...roof.slopes,plane(0,9,-28.3)];
      roof.groups=[[0,1],[2,3,4,5]];
      const stands:Cap[]=collectors.map(([s,t])=>({
        ring:[p(s,t),p(s+along,t+across),p(s+along+up,t+across+depth),p(s+up,t+depth)],
        plane:plane(.307,.695,25.57-.307*s-.695*t),finish:'slate',
        panels:[{kind:'solar',corner:p(s,t),across:vec(along,across),up:vec(up,depth),count:2}]
      }));
      roof.caps=[...stands,stack(9.07,2.42,.78,.85,27.82),stack(12.54,.9,.82,.8,26.59),
        stack(8.43,9.52,.62,1.12,30.08),stack(11.25,10.72,.38,.43,28.22,true),
        stack(12.58,10.49,.38,.43,28.22,true),stack(12.08,7.88,.39,.39,28,true)];
      break;
    }
    case pink:
      roof.panels=[light(1.82,5.33,.68,.78)];
      roof.caps=[stack(1.02,5.34,.66,.72,34.3,true)];
      break;
    case corner:
      roof.caps=[stack(.04,3.76,.83,.94,34.35,true)];
      break;
    case hip:
      if(roof.slopes.length!==2)return h;
      // Keep the edge at the party wall clear of the upper light of 4976.
      // The pale cover in 2025 follows the old hip and the narrow return.
      roof.finish='white';
      roof.slopes=[...roof.slopes,plane(.14,0,28.84),plane(-.44,0,30.82),
        plane(8,0,11.06),plane(-9,0,64.7),plane(0,9,26.4),plane(0,-8,52.65)];
      roof.groups=[[0,1],[2,3,4,5,6,7]];
      break;
    default:return h;
  }
  return {...h,front:{...h.front,profile:{...profile,measured:{...m,roof,adjoining}}}};
}

export function ruaEsteireirosOpenings(h:House,look:Look):Look {
  if(!h.front?.profile?.measured || levels.get(h.seed)!==h.front.profile.eaves)return look;
  const id=h.seed;
  const floors=id===solar?[2.27,2.08]:id===narrow?[2.16]:id===hip?[2.78,2.67,2.5]:
    id===wedge?[3.21,3.06,2.94,2.26]:undefined;
  if(!floors && id!==left)return look;
  return {...look,floors:floors??look.floors,holes(s,i,l){
    return look.holes(s,i,l).map(o=>{
      if(id===left && i===0 && s.edge===0)return {...o,y0:.05,raisedEntry:true,surveyedEntry:true};
      if(id===solar)return {...o,y1:Math.min(o.y1,i?1.84:2.02)};
      if(id===narrow || (id===wedge && i===0 && s.edge===2)){
        const y0=s.edge===0?0:id===narrow?-.21:-.25;
        return {...o,y0,y1:s.edge===0?1.93:1.82,raisedEntry:true,surveyedEntry:true};
      }
      return o;
    });
  }};
}

export function collectorCylinders(kit:MeshKit,h:House,detail:Detail){
  if(h.seed!==solar || detail===2 || !h.outline || h.front?.profile?.measured?.roof.caps?.length!==8)return;
  const {p}=frame(h.outline);
  const n=detail?8:16;
  kit.material='ironWhite';
  for(const [s,t] of collectors){
    const ring=(f:number)=>Array.from({length:n},(_,i)=>{
      const angle=2*Math.PI*i/n, d=.215*Math.cos(angle);
      const [x,z]=p(s+along*f+up+.404*d,t+across*f+depth+.915*d);
      return v3(x,26.96+.215*Math.sin(angle),z);
    });
    kit.loft(ring(0),ring(1),[true,true]);
  }
}
