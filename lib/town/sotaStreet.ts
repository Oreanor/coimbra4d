import type { House, P, CompoundRoof, RoofPlane, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';

const row=1687211369, courtyard=551954765, grey=1275806376, shop=1257684611,
  hall=1071607843, long=637922174, turn=2130706306, small=1763342440, tall=455690181;
const levels=new Map([[row,31.62],[courtyard,25.81],[grey,31.12],[shop,25.73],[hall,28.08],
  [long,27.83],[turn,26.05],[small,22.99],[tall,33.31]]);

// Keep the repairs tied to the 2026 survey. Plane offsets use vertex 0.
export function sotaPlot(h:House):House {
  const profile=h.front?.profile,m=profile?.measured;
  if(!m || !profile || levels.get(h.seed)!==profile.eaves || m.roof.caps || !h.outline)return h;
  const [[x,z],[a,b]]=h.outline,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const vec=(s:number,t:number):P=>[dx*s+dz*t,dz*s-dx*t];
  const p=(s:number,t:number):P=>[x+dx*s+dz*t,z+dz*s-dx*t];
  const plane=(s:number,t:number,y:number):RoofPlane=>[...vec(s,t),y];
  const stack=(s:number,t:number,w:number,d:number,top:number,inferred=false):NonNullable<CompoundRoof['caps']>[number]=>({
    ring:[p(s,t),p(s+w,t),p(s+w,t+d),p(s,t+d)],plane:[0,0,top],chimney:true,inferred
  });
  const light=(s:number,t:number,w:number,d:number):RoofPanel=>({
    kind:'skylight',corner:p(s,t),across:vec(w,0),up:vec(0,d)
  });
  const roof={...m.roof};
  let adjoining=m.adjoining;
  switch(h.seed){
    case row:
      adjoining=[{edge:2,start:0,end:3.24,top:32.1}];
      roof.caps=[stack(2.28,1.76,1.14,1.04,35.31),stack(6.56,2.1,1,.75,33.83,true)];
      roof.panels=[...roof.panels??[],...[1.37,4.14,6.86,9.54,12.13].map(s=>light(s-.35,4.71,.7,1.78))];
      break;
    case grey:
      roof.panels=[light(2.55,2.98,1,.56)];
      roof.caps=[stack(8.27,6.16,.41,.38,32.15,true)];
      break;
    case shop:
      // Short return across only the left part of the rear pitch.
      roof.slopes=[...roof.slopes,plane(-.035,.04,27.03),plane(0,6,-23.9),plane(-7,0,69)];
      roof.groups=[[0,1],[2,3,4]];
      break;
    case hall:
      roof.caps=[stack(3.87,3.06,.71,.83,30.65,true)];
      break;
    case long:
      roof.caps=[stack(16.55,6.26,.77,.89,33.03,true)];
      break;
    case small:
      adjoining=[{edge:2,start:0,end:9.95,top:32.1}];
      break;
    case tall:
      // The short street ridge meets the longer back ridge above the
      // existing two windows. A flatter strip abuts the roof of 495.
      roof.slopes=[...roof.slopes,plane(.5371,-.0606,30.6726),plane(-.5161,.0744,40.5555),
        plane(.0741,-.0313,34.5505),plane(0,.84,32),plane(-4,0,57.8),plane(0,-.7,41.43)];
      roof.groups=[[0,1],[2,3,0],[4,5,6,7]];
      roof.caps=[stack(5.2,.53,.63,.66,34.48,true),stack(12.71,.88,.57,.6,34.6,true),
        stack(13.71,8.35,1.1,1.13,36.89)];
      roof.panels=[...roof.panels??[],light(14.86,8.42,.84,.83)];
      break;
    default:return h;
  }
  return {...h,front:{...h.front,profile:{...profile,measured:{...m,roof,adjoining}}}};
}

export function sotaOpenings(h:House,look:Look):Look {
  if(!h.front?.profile?.measured || levels.get(h.seed)!==h.front.profile.eaves)return look;
  const id=h.seed;
  const floors=id===long?[2.86,2.46,2.41]:id===shop?[2.86,2.38]:id===hall?[2.84,2.55,2.53]:
    id===small?[3.09]:id===courtyard?[2.78,2.65]:undefined;
  return {...look,floors:floors??look.floors,holes(side,i,l){
    const edge=side.edge;
    return look.holes(side,i,l).flatMap(o=>{
      const s=o.u+l/2;
      if(id===courtyard && edge===0 && s<7){
        if(!i)return [];
        return [{...o,y0:s<3?1.95:1.55,y1:2.35}];
      }
      if(id===turn && edge===6 && s>11.1){
        if(!i)return [];
        return [{...o,y0:o.y0+.24}];
      }
      if(id===tall && edge===2 && s<9){
        if(i<3)return [];
        if(s<6)return [{...o,y0:o.y0+.28}];
      }
      if(!i){
        const sill=id===turn && edge===0 ? (s<3?.15:s<6?.13:s<9?.1:.06)
          :id===small && edge===0?.09:id===tall && edge===0?.07
          :id===long && (edge===4 || edge===6)?.19:0;
        if(sill && o.y0<.2)o={...o,y0:sill,y1:o.y1+sill,raisedEntry:true,surveyedEntry:true};
      }
      if(floors)o={...o,y1:Math.min(o.y1,floors[i]-.3-(o.rise??0))};
      return [o];
    });
  }};
}
