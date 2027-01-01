import { onFloor } from './sameFloor.ts';
import type {CompoundRoof, House, P, RoofPanel, RoofPart, RoofPlane} from './city.ts';
import type {Hole, Look} from './houses.ts';
import {facade} from '../../src/world3d/landmarks/parts.ts';
import type {MeshKit} from './build.ts';

// CMC inventory (both street sides), summer 2024 DGT LO-174361.
// Keep the measured alignment separate from the undercroft at Coutinhos 16–24.
const plots=new Map<number,[number,number,number,P[]]>([
  [1584936231,[265,64.4,4,[[-176.5,-49.9],[-173.8,-21.2],[-169,-14.4],[-158.6,-20.3],[-148.1,-27.6],[-154.5,-38.1],[-158.6,-35.8],[-159.5,-39.9],[-154.5,-41.3],[-157.2,-50.8],[-153.1,-52.2],[-153.5,-54.9],[-158.1,-53.6],[-158.6,-54.9],[-162.7,-53.6],[-163.1,-55.9],[-171.3,-54.9],[-170.4,-50.8]]]],
  [1534861119,[473,66.27,3,[[-180.9,-57.7],[-182.7,-85],[-201.4,-87.8],[-202.8,-75.9],[-195.5,-75.5],[-195.5,-72.7],[-196.4,-72.7],[-195.5,-61.8],[-198.2,-61.3],[-197.8,-55.9]]]],
  [478527883,[734,66.11,3,[[-180.4,-69.5],[-176.3,-49.9],[-170.4,-50.8],[-171.3,-54.9],[-163.1,-55.9],[-162.7,-53.6],[-158.6,-54.9],[-158.1,-53.6],[-153.5,-54.9],[-153.1,-52.2],[-142.6,-55.4],[-144.9,-61.8],[-153.5,-61.3],[-154,-59.5],[-160.8,-57.7],[-163.6,-69.1]]]],
  [1066698942,[1386,64.56,3,[[-178.2,-33.5],[-179.1,-39.9],[-182.3,-39.4],[-181.8,-38.1],[-203.7,-33.5],[-198.7,-21.2],[-182.3,-25.8],[-184.1,-32.6]]]],
  [2065856830,[2556,58.62,4,[[-155.8,13.9],[-160.4,3.9],[-173.2,5.3],[-172.7,9.8],[-169.5,18]]]],
  [2098528241,[2811,59.7,3,[[-155.4,8.9],[-142.6,-0.2],[-149,-8],[-160.8,0.2]]]],
  [1679373251,[3781,60.39,3,[[-169,-14.4],[-164.5,-6.1],[-154.5,-12.1],[-158.6,-20.3]]]],
  [1528653774,[4097,59.18,4,[[-164.5,-6.1],[-160.8,0.2],[-149,-8],[-152.6,-13.4]]]],
  [1088020762,[4985,59.32,3,[[-160.4,3.9],[-165.4,-2.5],[-176.3,1.6],[-175.4,4.8],[-165.4,4.8]]]],
  [556488487,[5225,60.22,2,[[-179.1,-9.3],[-193.2,-7.5],[-191.9,-3.4],[-184.1,-4.3],[-184.1,-3],[-178.2,-3.4]]]],
  [1132582135,[5404,61.07,4,[[-167.7,-6.1],[-172.2,-11.6],[-174.1,-10.7],[-179.1,-9.8],[-178.2,-3.4],[-171.8,-3.4]]]],
  [1393097964,[7027,59.63,3,[[-165.4,-2.5],[-167.7,-6.1],[-171.8,-3.4],[-175.9,-3.4],[-175.4,1.2]]]],
  [1624915039,[7478,61.85,3,[[-172.2,-11.6],[-175,-16.2],[-178.6,-14.8],[-179.1,-9.8],[-174.1,-10.7]]]],
  [447245342,[8226,58.25,1,[[-179.5,-3],[-179.1,1.2],[-175.4,1.2],[-175.9,-3.4]]]],
]);
function survey(h:House){
  const lot=plots.get(h.seed);
  if(!lot || !h.outline || h.streetWalls || h.lidar?.parts || h.front?.profile) return;
  const [id,floor,n,r]=lot;
  // 265 has three storeys before 1880. Snapshots baked before ticket 377 still say two.
  // (2811 stands on the square at 59.0 since ticket 1181, seVelha1960.ts)
  if(!onFloor(h,floor) && !(id===2811 && onFloor(h,59)) || (h.floors!==n && !(id===265 && (h.floors===2 || h.floors===3))) || h.outline.length!==r.length ||
    r.some(([x,z],i)=>h.outline![i][0]!==x || h.outline![i][1]!==z))return;
  if(id===265 && (h.courts?.rings.length!==1 ||
      JSON.stringify(h.courts.rings[0])!=='[[-164.7,-45],[-165.9,-51.4],[-163,-51.9],[-161.8,-45.6]]'))return;
  if(id===2811 && h.front?.up!=='mw')return;
  const [[x,z],[a,b]]=r,l=Math.hypot(a-x,b-z),dx=(a-x)/l,dz=(b-z)/l;
  const p=(u:number,v:number):P=>[x+dx*u+dz*v,z+dz*u-dx*v];
  const slope=(u:number,v:number,y:number):RoofPlane=>[dx*u+dz*v,dz*u-dx*v,y];
  const panel=(u:number,v:number,w=.84,d=.76,count?:number):RoofPanel=>({
    kind:count?'solar':'skylight',corner:p(u-w/2,v-d/2),across:[dx*w,dz*w],up:[dz*d,-dx*d],count,
  });
  const rect=(u:number,v:number,w:number,d:number)=>[p(u,v),p(u+w,v),p(u+w,v+d),p(u,v+d)];
  const stack=(u:number,v:number,y:number,w=.48,d=w)=>({
    ring:rect(u-w/2,v-d/2,w,d),plane:[0,0,y] as RoofPlane,chimney:true,
  });
  return {id,r,p,l,slope,panel,rect,stack};
}
const mix=([x,z]:P,[a,b]:P,t:number):P=>[x+(a-x)*t,z+(b-z)*t];
/** Coutinhos 16-24, the palace of the Coutinhos, later Costa Lobo. The state's register: the front is of the 17th and 18th centuries,
 * its top floor with the long balcony was added in the 19th (about 1880 in the card, a guess). Dossier: today/palacio-costa-lobo-377. */
export const COSTA_LOBO=1584936231, COSTA_LOBO_TOP=1880;
const TOP_FLOOR=3.3;
export function coutinhosParts(h:House,year=2026):RoofPart[]|undefined {
  if(h.seed!==1584936231 && h.seed!==556488487)return;
  const s=survey(h);if(!s)return;
  const {id,r,slope,panel}=s, less=id===265 && year<COSTA_LOBO_TOP ? TOP_FLOOR : 0;
  function wing(ring:P[],edges:number[],eaves:number,ridge:number,planes:RoofPlane[]):RoofPart{
    return {ring,edges,eaves:eaves-less,ridge:ridge-less,planes:planes.map(([m,n,y])=>
      [m,n,y-less+m*(ring[0][0]-r[0][0])+n*(ring[0][1]-r[0][1])])};
  }
  if(id===5225){
    const a=mix(r[0],r[1],.5),b=mix(r[2],r[3],.814);
    return [
      {...wing([r[0],a,b,...r.slice(3)],[0,-1,2,3,4,5],65.54,68.53,[[.2447,-.0309,67.2968],[.168,-.0244,68.681],slope(0,1.9,60.09)]),
        groups:[[0],[1,2]],
        panels:[panel(1.48,2.1,.48,.65)]},
      wing([a,r[1],r[2],b],[0,1,2,-1],62.47,63.85,[[-.0215,-.2768,63.825]]),
    ];
  }
  const [a,b,c,d]=h.courts!.rings[0];
  const front=wing([...r.slice(0,7),r[7],a,b,r[15],r[16],r[17]],
    [0,1,2,3,4,5,6,-1,-1,-1,15,16,17],78.78,81.62,
    [[.3266,-.0312,79.0384],[-.2864,.085,82.0787],[-.429,-.6901,106.1372],
      [.2907,.5287,63.5277],slope(0,-.37,83.17),slope(0,.39,77.57)]);
  front.groups=[[0,1,2],[0,2,3,5],[0,2,4,5]];
  // Two stacks over the garden wall, off the laser of 2024. That they stood earlier is a guess.
  front.caps=([[-158.4,-35.7,-157.3,-34.6,82.5],[-154.5,-36.1,-153.4,-34.9,82.7]] as const).map(([w,n,e,s,y])=>
    ({ring:[[w,n],[w,s],[e,s],[e,n]] as P[],plane:[0,0,y-less] as RoofPlane,chimney:true}));
  if(year>=2026)front.panels=[panel(18.98,3.48,.83,.95),panel(23.05,3.49,1.48,1.52),panel(20.92,10.22,1.06,1.37)];
  const east=wing([r[7],r[8],r[9],d,a], [7,8,-1,-1,-1],76.55,78.65,
    [slope(0,.39,70.8),slope(0,-.36,84.8),slope(-.42,0,81.83)]);
  const north=wing([...r.slice(9,16),b,c,d],[9,10,11,12,13,14,-1,-1,-1,-1],76.52,78.36,
    [slope(.43,0,78.11),slope(-.38,0,77.95),slope(0,-.2,81.95)]);
  return [front,east,north];
}

const windowAt=(u:number,half=.54,y0=.86,y1=2.23):Hole=>({u,half,y0,y1,pane:'casement'}); // two glazed leaves under a glazed light: inventory of 2006, photographs of 2025
const door=(u:number,half=.62):Hole=>({...windowAt(u,half,0,2.56),pane:'door',transom:true,surveyedEntry:true});
/** The great doors have solid leaves and boards in their arched heads. */
const gate=(u:number,half:number):Hole=>({u,half,y0:0,y1:2.56,rise:.38,pane:'door',colour:'doorRed',blind:true,surveyedEntry:true});
const row=(l:number,count:number,make:(u:number,j:number)=>Hole)=>
  Array.from({length:count},(_,j)=>make(l*((j+.5)/count-.5),j));

export function coutinhosWing(h:House,look:Look,w:RoofPart,year=2026):Look {
  const height=w.eaves-h.floor;
  const attic=h.seed===556488487;
  if(attic) {
    const n=w.eaves<64?1:2;
    return {...look,floors:Array(n).fill(height/n),jetty:0,generatedWindows:false,holes:(s,i,l)=>{
      if(s.edge!==0)return [];
      if(!i && n===2)return [door(.2*l,.46)];
      return row(l,2,u=>windowAt(u,.37,.87,1.83));
    }};
  }
  const n=year<COSTA_LOBO_TOP?3:4;
  if(w.edges[0]!==0)return {...look,floors:Array(n).fill(height/n),jetty:0,holes:()=>[]};
  const floors=n===3?[4.12,3.53,height-7.65]:[4.12,3.53,3.43,height-11.08];
  // The rose is that of the photographs of 2006-2025. No colour is recorded for the years before.
  const wall=year>=2026?'rose':look.wall;
  return {...look,floors,jetty:0,wall,band:'stone',low:undefined,base:undefined,flush:false,generatedWindows:false,
    balconyBase:'stone',railFinish:'iron',holes:(s,i,l)=>{
      if(s.edge!==0){
        if(s.edge===1 || s.edge===3 || s.edge===4 || s.edge===5)
          // At its north end the garden wall dips under the valley of the roof and has no room for the last top window.
          return i?row(l,Math.max(1,Math.floor(l/3.5)),u=>windowAt(u)).filter(o=>!(s.edge===4 && i===n-1 && o.u>l/4)): [];
        if(s.edge===2 && i===3)return row(l,3,u=>windowAt(u,.5,1.12,2.21));
        return [];
      }
      // The central door remains on the existing private passage axis.
      if(!i)return [{...door(-12.28),colour:'timberDark',blind:true,transom:false},gate(-9.02,1.13),door(0,.83),
        ...[2.62,5.06,7.49].map(u=>windowAt(u,.61,1.04,2.83)),gate(10.08,1.08),windowAt(12.92)];
      if(i===1)return row(l,8,(u,k)=>k===0?windowAt(u,.45,1.06,2.07):
        {...windowAt(u,.65,.59,2.51),guard:year>=2026 || (k!==2&&k!==6)});
      return row(l,9,(u,k)=>{
        const o=windowAt(u,.58,.055,2.21);
        if(i===2)return {...o,balcony:'iron',rail:[u-.93,u+.93],ironwork:{corbels:2}};
        return k?o:{...o,balcony:'iron',rail:[.34-l/2,l/2-.34],ironwork:{pattern:'uprights'}};
      });
    }};
}

// The three wings already carry the full court walls. Draw only the
// inset lights here, without duplicating a second coplanar wall.
/** The two great doors of the street front: pilasters, a cornice and a broken pediment that ends in two scrolls. */
export function coutinhosPortals(kit:MeshKit,h:House,ground0:readonly Hole[],detail:number,land?:(x:number,z:number)=>number){
  const gates=ground0.filter(o=>o.pane==='door' && o.rise);
  const [[x,z],[a,b]]=h.outline!,l=Math.hypot(a-x,b-z),f=facade(kit,(x+a)/2,(z+b)/2,(z-b)/l,(a-x)/l);
  const n=detail?4:9,round=detail?6:14;
  if(land){
    // A low pale plinth climbs with the pavement, between the doors.
    kit.material='plaster';
    const doors=ground0.filter(o=>o.pane==='door').map(o=>[o.u-o.half-(o.rise?.5:.2),o.u+o.half+(o.rise?.5:.2)]);
    const stops=[-l/2,...doors.flat(),l/2];
    for(let i=0;i<stops.length;i+=2){
      const a=stops[i],b=stops[i+1],n=Math.max(1,Math.ceil((b-a)/2));
      const top=(u:number)=>{const p=f.at(u,0,.3);return h.floor+land(p.x,p.z)+.5;};
      for(let j=0;j<n && b>a;j++){
        const u=a+(b-a)*j/n,v=a+(b-a)*(j+1)/n,p=top(u),q=top(v);
        kit.quad(f.at(u,p-1,.03),f.at(v,q-1,.03),f.at(v,q,.03),f.at(u,p,.03),f.out);
        kit.quad(f.at(u,p,0),f.at(v,q,0),f.at(v,q,.03),f.at(u,p,.03),f.at(0,1,0).sub(f.at(0,0,0)));
      }
    }
  }
  kit.material='stone';
  for(const {u,half,y0,y1,rise=0} of gates){
    if(!detail){
      // Raised panels, five to a leaf, on the photographs of 2025.
      kit.material='doorRed';
      const low=h.floor+y0+.18,step=(h.floor+y1-low)/5,w=half-.3;
      for(const s of [-1,1])for(let i=0;i<5;i++)
        f.block(u+s*(half/2)-w/2,u+s*(half/2)+w/2,low+step*i,low+step*(i+1)-.13,-.16,-.12);
      kit.material='stone';
    }
    // The threshold follows the sloping street, and the crown of the arch with it.
    const out=half+.52,y=h.floor+y1+rise+.1;
    for(const s of [-1,1]){
      const p=u+s*(half+.3);
      f.block(p-.2,p+.2,h.foot-.2,y,0,.13);
      f.block(p-.25,p+.25,y-.14,y,0,.18);
    }
    f.block(u-out,u+out,y,y+.13,0,.2);
    f.block(u-out-.1,u+out+.1,y+.13,y+.23,0,.32);
    for(const s of [-1,1]){
      // Each half climbs in a hollow curve and curls up at its inner end.
      const at=(t:number,v:number,d:number)=>f.at(u+s*(out+(.6-out)*t),y+.25+.5*t*t+v,d);
      for(let i=0;i<n;i++){
        const t=i/n,q=(i+1)/n;
        kit.quad(at(t,-.03,.24),at(q,-.03,.24),at(q,.15,.24),at(t,.15,.24),f.out);
        kit.quad(at(t,.15,0),at(q,.15,0),at(q,.15,.24),at(t,.15,.24),f.at(0,1,0).sub(f.at(0,0,0)));
        kit.quad(f.at(u+s*(out+(.6-out)*t),y+.2,.12),f.at(u+s*(out+(.6-out)*q),y+.2,.12),at(q,0,.12),at(t,0,.12),f.out);
      }
      const eye=(r:number,k:number,d:number)=>f.at(u+s*.6+r*Math.cos(2*Math.PI*k/round),y+.86+r*Math.sin(2*Math.PI*k/round),d);
      for(let k=0;k<round;k++){
        kit.tri(f.at(u+s*.6,y+.86,.3),eye(.19,k,.3),eye(.19,k+1,.3),f.out);
        kit.quad(eye(.19,k,0),eye(.19,k+1,0),eye(.19,k+1,.3),eye(.19,k,.3),eye(1,k+.5,0).sub(eye(0,0,0)));
        if(!detail)kit.tri(f.at(u+s*.6,y+.86,.36),eye(.05,k,.32),eye(.05,k+1,.32),f.out);
      }
      // The curl is a rib that winds from the slope into the eye, on the photographs of 2025.
      if(!detail){
        const turns=26,rib=(i:number,r:number,d:number)=>{const c=Math.PI/2-s*(-.6+i*.42),q=.19-.135*i/turns-r;return f.at(u+s*.6+q*Math.cos(c),y+.86+q*Math.sin(c),d);};
        for(let i=0;i<turns;i++){
          kit.quad(rib(i,0,.35),rib(i+1,0,.35),rib(i+1,.03,.35),rib(i,.03,.35),f.out);
          const from=f.at(u+s*.6,y+.86,.3);
          kit.quad(rib(i,0,.3),rib(i+1,0,.3),rib(i+1,0,.35),rib(i,0,.35),rib(i,0,.3).sub(from));
          kit.quad(rib(i,.03,.3),rib(i+1,.03,.3),rib(i+1,.03,.35),rib(i,.03,.35),from.sub(rib(i,.03,.3)));
        }
      }
    }
  }
}

export function coutinhosCourt(kit:MeshKit,ring:P[],year=2026){
  ring.forEach(([x,z],i)=>{
    const [a,b]=ring[(i+1)%4],l=Math.hypot(a-x,b-z);
    const f=facade(kit,(x+a)/2,(z+b)/2,(z-b)/l,(a-x)/l);
    const rows=i?[68.52,72.05]:[68.52,72.05,75.48];
    for(const y of year<COSTA_LOBO_TOP?rows.slice(0,-1):rows){
      for(const u of l>5?[-l/4,l/4]:[0]){
        kit.material='stone';
        f.panel(u-.58,u+.58,y+.87,y+2.24,.03);
        kit.material='glass';
        f.panel(u-.48,u+.48,y+.97,y+2.14,.05);
      }
    }
  });
}

export function coutinhos(h:House,look:Look):Look{
  const s=survey(h);if(!s)return look;
  const {id,r,p,l,slope,rect,panel,stack}=s;
  const face:Look={...look};
  const fit=(slopes:RoofPlane[],extra:Partial<CompoundRoof>={})=>{
    face.roof={...look.roof,planes:undefined,compound:{slopes,groups:[slopes.map((_,j)=>j)],...extra}};
    face.jetty=0;face.chimneys=0;face.dormer=false;face.boxDormers=undefined;
    face.parapet=false;face.terrace=false;
  };
  if(id===473){
    fit([[-.4444,.0357,77.8417],[.5002,-.0395,84.9102],[-.0552,.4492,90.0845],
      [.4473,.041,88.9521],slope(0,-.39,86.08),slope(-.48,0,81.89),slope(.44,0,70.26)],
    {groups:[[0,1,2],[0,2,3,6],[0,4,5]],panels:[panel(4.62,8.35,8.37,1.81,7),panel(16.93,8.62,8.44,1.8,7)],
      caps:[stack(29.43,17.26,79.48,.63,.94)]});
    face.holes=(side,i,len)=>{
      if(side.edge!==1)return look.holes(side,i,len);
      if(!i)return row(len,5,u=>({...windowAt(u,.69,1.19,3.04),pane:'sash'}));
      if(i===1)return row(len,7,u=>({...windowAt(u,.55,.09,2.9),guard:true}));
      return row(len,7,u=>windowAt(u,.63,.79,1.52));
    };
    face.front=(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      const [[x,z],[a,b]]=r.slice(1),span=Math.hypot(x-a,z-b);
      const wall=facade(f.kit,(x+a)/2,(z+b)/2,(z-b)/span,(a-x)/span);
      const y=h.floor-.4;
      for(let j=1;j<=5;j++){
        const u=(j-2.5)*span/6,bottom=y-.17-.34*j;
        f.kit.material='stone';
        wall.panel(u-.63,u+.63,bottom-.1,y+.1,.036);
        f.kit.material='glass';
        wall.panel(u-.52,u+.52,bottom,y,.05);
        f.kit.material='iron';
        for(let k=-2;k<=2;k++)wall.block(u+k*.19-.022,u+k*.19+.022,bottom,y,.053,.083);
      }
      const u=-2.5*span/6;
      for(const [color,radius,d] of [['stone',.38,.043],['glass',.28,.058]] as const){
        f.kit.material=color;
        const pt=(a:number)=>wall.at(u+radius*Math.cos(a),y-.32+radius*Math.sin(a),d);
        for(let k=0;k<24;k++)f.kit.tri(wall.at(u,y-.32,d),pt(k*Math.PI/12),pt((k+1)*Math.PI/12),wall.out);
      }
    };
  }
  if(id===734 && h.lidar?.compound){
    fit(h.lidar.compound.slopes,{...h.lidar.compound,
      panels:[panel(4.36,6.65,1.36,1.82),panel(4.45,4.87,1.18,.54)],
      caps:[stack(15.91,13.43,79.66,.47,.77)]});
    face.holes=(side,i,len)=>{
      const holes=look.holes(side,i,len);
      if([2,4,6,8].includes(side.edge!))return [];
      return side.edge===0 && i===2?holes.map(o=>o.balcony?{...o,rail:[o.u-.84,o.u+.84],ironwork:{corbels:2}}:o):holes;
    };
    face.front=(f,levels)=>{
      f.kit.material='stone';
      const u=l*.4;
      for(const x of [u-1.11,u+1.11])for(let i=0;i<8;i++)
        f.block(x-.18,x+.18,levels[0]+i*.32,levels[0]+i*.32+.303,0,.19);
      f.block(u-1.38,u+1.38,levels[0]+2.56,levels[0]+2.77,0,.23);
    };
  }
  if(id===1386){
    fit([[.1004,.4275,76.3863],[-.1036,-.4082,76.8657],slope(0,.52,70.78),
      slope(.34,0,74.14),slope(-.36,0,76.15),slope(0,.39,73.85),slope(0,-.39,84.13),[0,0,74.11]],
    {groups:[[0,1,2,6],[3,4,5,6],[5,6,7]],
      panels:[...look.slopePanels??[],panel(-6.48,13.37,.96,.53)],
      caps:[stack(-8.17,18.01,75.2,.49),stack(-.68,7.53,75.37,.42),
        {ring:rect(-4.6,6.19,1.95,3.44),plane:[0,0,75.21],tiled:true,dormer:true,gable:.34}]});
    face.roofStack=undefined;face.slopePanels=undefined;
    // At the garden only 13 cm separate the two walls. Keep the recessed
    // windows but omit their projecting stone hoods against 1119.
    face.holes=(side,i,len)=>look.holes(side,i,len).map(o=>
      side.edge===3 && o.u>4?{...o,own:true}:o);
  }
  if(id===2811){
    const dormer=(u:number)=>({ring:[p(u+.93,.9),p(u+.93,3.76),p(u-.93,3.76),p(u-.93,.9)],
      plane:[0,0,74.08] as RoofPlane,dormer:true,tiled:true,gable:.43});
    fit([[.403,.5701,79.4194],[-.3939,-.5625,71.8157],[.6595,-.4369,72.2051]],
      {caps:[dormer(6.88),dormer(11.93)],panels:[panel(6.36,8.02,1.78,1.24,3),panel(13.91,7.88,1.46,1.25,2),
        panel(13.3,1.89,.59,.56),panel(10.24,8.71,.56,.47),panel(1.71,3.65,.58,.54)]});
    face.floors=[4.31,3.86,3.94];
    face.holes=(side,i,len)=>{
      if(side.edge===2)return [];
      if(side.edge===3)return row(len,3,u=>i?
        {...windowAt(u,.61,.8,2.69),rise:.44}:{...door(u,.82),rise:.76,guard:true});
      return look.holes(side,i,len).map(o=>({...o,y1:o.y1+(i?.63:.77)}));
    };
  }
  if(id===4097 || id===3781){
    if(h.lidar?.planes)fit(h.lidar.planes,id===4097?
      {panels:[panel(3.12,2.8,.72,.84),panel(1.98,7.11,.75,.66)]}:
      {panels:[panel(1.79,5.31,.91,.76),panel(7.84,7.44,1.09,.61)],caps:[stack(5.7,4.42,74.47,.36)]});
    face.front=(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      f.kit.material='stone';
      for(const y of levels.slice(1))f.block(-l/2,l/2,y-.114,y-.048,0,.076);
    };
    if(id===4097)face.holes=(side,i,len)=>look.holes(side,i,len).map(o=>
      side.edge===0 && o.balcony?{...o,ironwork:{corbels:5}}:
        side.edge===2 && i===3?{...o,y0:1.43,y1:2.33}:o);
  }
  if(id===2556)fit([[-.4694,.1884,69.7127],[-.1649,-.5215,70.3786],[.1777,.4699,75.0609],
    [.5393,-.2085,76.2857],slope(0,-.49,77.68),[0,0,70.11]],
    {groups:[[0,1,2,4],[0,1,3,4],[5]],panels:[panel(2.63,8.41,1.08,.72)],
      caps:[{ring:rect(10.42,9.87,2.71,2.69),plane:[0,0,70.37],finish:'white'}]});
  if(id===4985 && h.lidar?.planes){
    fit(h.lidar.planes,{panels:[panel(7.61,6.11,.38,.54)]});
    face.front=(f,levels,top)=>{
      const span=.42*l,y=levels.at(-1)!;
      f.kit.material='dark';
      for(const u of [-span+.1,span-.1])f.block(u-.071,u+.071,y,top-.12,.49,.63);
      f.kit.material='stone';
      f.block(-span,span,top-.19,top-.1,.48,.64);
      f.block(-span,span,top-.1,top,0,.69);
    };
  }
  if(id===5404){
    face.holes=(side,i,len)=>look.holes(side,i,len).map(o=>
      side.edge===3 && i===2 && o.u>0?{...o,y0:1.88,y1:2.61}:o);
    const bump=(u:number,v:number,t:number)=>({
      ring:[p(u+t*.55,v),p(u+t*.55,v+t*2.9),p(u-t*.55,v+t*2.9),p(u-t*.55,v)],
      plane:[0,0,74.4] as RoofPlane,tiled:true,dormer:true,gable:.12,
    });
    fit([[-.3156,.1919,72.6472],[.3628,-.0849,77.4625]],
      {panels:[panel(5.61,6.78,.57,.6)],caps:[bump(1.74,.94,1),bump(4.98,.94,1),bump(4.32,7.43,-1),bump(6.89,6.24,-1)]});
  }
  if(id===7027)fit([[-.3046,.1971,68.2071],[.3952,-.0865,73.0035]],{panels:[panel(2.95,7.22,.57,1.04)]});
  if(id===7478)fit([[-.1404,.1043,69.9263],[.3131,.0128,72.1318]]);
  if(id===8226){
    fit([[.0229,-.0009,67.8314],[.3721,-.0348,67.4837]],{groups:[[0],[1]]});
    face.floors=[3.17,3.18,3.23];
    face.roof.tile='gravel';
    face.holes=(side,i,len)=>side.edge===0?i?[windowAt(0,.48)]:look.holes(side,0,len):[];
  }
  return face;
}

