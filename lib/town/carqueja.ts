import { onFloor } from './sameFloor.ts';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';

// Highest neighbouring surface along the actual frame, in world metres.
// Several back walls only meet their neighbour over part of their length.
const abutting = new Map<number,Record<number,number>>([
  [1333336168,{2:31.36,3:30.46,4:33.16}], [1305844187,{8:80.66}],
  [897522796,{4:74.76,5:74.26}], [1960297846,{6:30.66,7:32.96}],
  [2034347782,{2:85.96}], [1802949507,{4:29.76}],
  // The surveyed rear pitch of 5926 reaches 34.42 m above the last bay of 6069.
  [1309669539,{2:68.36}], [144924822,{2:34.42}], [2145442259,{2:75.76}],
  [1114621251,{2:75.86}], [1967015089,{2:70.56}], [358488148,{2:72.06}]
]);

// The east frontage meets Ilha 20 at its north end and turns downhill
// at the south end (CMC Rua da Ilha 22, Dec 2006, p.7). Bay spacing
// is approximate. Keep the separately surveyed roof and lower west wing.
function palacios(h:House,look:Look):Look {
  const offset=72.1-h.floor, head=79.37;
  const eaves=h.lidar?.eaves;
  if (eaves==null || Math.abs(eaves-75.92)>.05 || look.floors.length!==2) return look;
  const front:Look={...look,wall:'white',low:'white',floors:[3.98,head-76.08],
    land:(x,z)=>(look.land?.(x,z) ?? offset)-offset,
    holes:(s,i)=>(i ? [-4.25,0,4.25] : [-4.25,0,2.38,4.65]).map((u,j):Hole=>{
      const p=s.f.at(u,0,.5), ground=front.land!(p.x,p.z);
      if (!i && j===2) return {u,half:.62,y0:ground+.13,y1:ground+2.55,
        pane:'door',frame:'stone',fanlight:true,raisedEntry:true,surveyedEntry:true,bayDetail:{stoneCap:true}};
      return {u,half:.56,y0:i ? .74 : Math.max(1.42,ground+.72),y1:i ? 2.6 : 2.94,
        pane:'casement',frame:'stone',grid:[2,2],grille:i ? undefined : 'grid',sill:true,
        rollerDrop:i ? [.85,.98,.46][j] : undefined,bayDetail:i?{stoneCap:true,shutterBox:'plaster'}:undefined};
    })};
  // Plate 7 also shows a stacked pair around the corner on the descent.
  // Keep the downhill bays on their original datum. The last band only
  // carries the uphill window, above the low west wing's eaves.
  const south:Look={...look,wall:'white',low:'white',fixedReturnEntries:true,
    floors:[...look.floors,head-eaves],
    holes:(s,i,l)=>{
      const u=l/2-1.56;
      if (!i) return look.holes(s,i,l).filter(w=>Math.abs(w.u)<1).map(w=>w.pane==='shop' ? {...w,y0:.39,raisedEntry:true,surveyedEntry:true} : w);
      if (i===1) {
        const base=h.floor+look.floors[0];
        return [...look.holes(s,i,l).filter(o=>o.u<1),
          {u,half:.5,y0:.32,y1:75.04-base,pane:'casement',frame:'stone',grid:[2,4],sill:true}];
      }
      return [{u,half:.56,y0:76.82-eaves,y1:78.68-eaves,rollerDrop:.96,bayDetail:{stoneCap:true,shutterBox:'plaster'},
        pane:'casement',frame:'stone',grid:[2,2],sill:true}];
    }};
  const dormer=h.lidar?.compound?.caps?.find(c=>c.dormer && c.gable);
  return {...look,wall:'white',low:'white',belts:undefined,cornice:undefined,
    front:(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      if (!dormer || detail!==0) return;
      const [a,,,b]=dormer.ring, p=f.at(0,0,0);
      const x=(a[0]+b[0])/2-p.x, z=(a[1]+b[1])/2-p.z;
      const u=x*f.out.z-z*f.out.x, d=x*f.out.x+z*f.out.z;
      const foot=dormer.plane[2]-1.41, saved=f.kit.material;
      f.kit.material='iron';
      for (const y of [foot-.04,foot+.43]) f.block(u-.62,u+.62,y,y+.035,d,d+.13);
      for (let j=-4;j<=4;j++) f.block(u+j*.15-.012,u+j*.15+.012,foot-.01,foot+.44,d+.10,d+.13);
      f.kit.material=saved;
    },
    raisedEaves:{0:head,9:head},second:s=>s.edge===0 || s.edge===9,
    opposite:s=>s.edge===9 ? {look:south,offset:0} : {look:front,offset}};
}

// CMC's 2019 programme distinguishes a low independent dwelling, the
// Palácios entrance and the stairs to Ilha. Bay spacing remains estimated.
function cruzes(h:House,look:Look):Look {
  const top=h.lidar!.eaves;
  const paint:Look={...look,wall:'white',low:'white',frame:'doorGreen',band:'stone',
    lower:false,lowerStoreys:0,belts:undefined,base:undefined,corners:undefined,
    fixedReturnEntries:true,wide:.115,floors:[2.64,2.48,top-h.floor-5.12]};
  const offset=63.18-h.floor;
  const downhill:Look={...paint,floors:[2.54,-offset-2.54,...paint.floors],
    land:(x,z)=>(look.land?.(x,z)??0)-offset};
  const bays=(face:Look,low:boolean):Look['holes']=>(s,i,l)=>{
    const edge=s.edge!, level=i+(low?0:2), count=[4,0,6,2,3,4,5,2][edge];
    const row:Hole[]=[];
    for(let j=0;j<count;j++){
      const u=l*((j+.5)/count-.5);
      if ((edge===2 && u<2.1) || ((edge===3 || edge===4) && level<4)) continue;
      const base=face.floors.slice(0,i).reduce((a,b)=>a+b,0);
      const land=Math.max(...[-.64,0,.64].map(k=>{
        const p=s.f.at(u+k,0,.04);
        return (face.land?.(p.x,p.z)??0)-base;
      }));
      if ((edge===0 && !i && j===0) || (edge===5 && !i && j===0) || (edge===6 && i===1 && j===3)) {
        const y0=Math.max(.095,land+.08);
        row.push({u,half:.51,y0,y1:y0+2.02,raisedEntry:true,surveyedEntry:true,pane:'door',colour:'doorGreen'});
      } else {
        const y0=Math.max(.72,land+.29);
        if (y0<1.46) row.push({u,half:.46,y0,y1:2.06,pane:'casement',grid:[2,3],sill:true});
      }
    }
    return row;
  };
  downhill.holes=bays(downhill,true);
  return {...paint,holes:bays(paint,false),second:s=>s.edge!>=2 && s.edge!<=6,
    opposite:()=>({look:downhill,offset})};
}

export function carquejaLook(h:House,look:Look):Look {
  if (!h.lidar?.compound || h.front || h.streetWalls) return look;
  // CMC inventory, Rua de São Cristóvão 4, p. 2. The second side window
  // belongs on the projecting return, not against the shared wall of 4237.
  const cap=h.lidar.compound.caps?.[0];
  if (h.seed===1852833577 && cap?.plane[2]===75.56 && cap.ring.length===4) {
    const origin=h.outline![0], slope=h.lidar.compound.slopes[0];
    return {...look,front:(f,levels,top,detail)=>{
      look.front?.(f,levels,top,detail);
      const {kit}=f, saved=kit.material;
      for (const i of [2,3]) {
        const [x,z]=cap.ring[i], [u,v]=cap.ring[(i+1)%4];
        const len=Math.hypot(u-x,v-z), half=len/2;
        const face=facade(kit,(x+u)/2,(z+v)/2,(z-v)/len,(u-x)/len);
        const at=(a:number,b:number,p:readonly number[])=>p[0]*(a-origin[0])+p[1]*(b-origin[1])+p[2];
        const lip=(a:number,b:number)=>at(a,b,cap.plane);
        const y=lip(x,z), end=lip(u,v);
        kit.material='red';
        const start=i===3 ? -half-.013 : -half, stop=i===2 ? half+.013 : half;
        kit.quad(face.at(start,at(x,z,slope),.009),face.at(stop,at(u,v,slope),.009),
          face.at(stop,end,.009),face.at(start,y,.009),face.out);
        kit.material='yellow';
        kit.quad(face.at(start,y-.31,.018),face.at(stop,end-.31,.018),
          face.at(stop,end,.018),face.at(start,y,.018),face.out);
        if (i!==3) continue;
        const low=72.39, high=74.23;
        for (const side of [-1,1]) {
          const a=side*.525;
          face.block(a-.075,a+.075,low-.15,high+.15,.01,.095);
        }
        face.block(-.45,.45,low-.15,low,.01,.095);
        face.block(-.45,.45,high,high+.15,.01,.095);
        kit.material='glass';
        face.panel(-.45,.45,low,high,.021);
        if (!detail) {
          kit.material='white';
          face.block(-.027,.027,low,high,.021,.057);
          for (const y of [low+.71,high-.38]) face.block(-.45,.45,y-.026,y+.026,.021,.057);
        }
      }
      kit.material=saved;
    }};
  }
  if(h.seed===1753483228 && onFloor(h,68.12)) return cruzes(h,look);
  const limits=abutting.get(h.seed);
  if (h.seed===1682984493 || h.seed===1309669539)
    look={...look,fixedReturnEntries:true,roof:{...look.roof,compound:{...h.lidar.compound,finish:'gravel'}}};
  if (!limits) return look;
  const result:Look={...look,holes:(s,i,l)=>{
    const row=look.holes(s,i,l), k=s.edge;
    if (h.seed===2034347782 && k===0 && !i) return row.filter(o=>o.u> -1).map(o=>{
      if(o.u>3.5 || o.y0>.1) return o;
      const y0=o.u>1 ? .27 : .57;
      return {...o,y0,y1:Math.max(o.y1,y0+1.97),surveyedEntry:true,raisedEntry:true};
    });
    // Keep the doorway clear of the oblique corner of 1868.
    if (h.seed===1802949507 && k===2 && !i) return row.map(w=>({...w,u:.10,half:.41}));
    if (k==null || !limits[k]) return row;
    const base=h.floor+look.floors.slice(0,i).reduce((a,b)=>a+b,0);
    return row.flatMap((w):Hole[]=>{
      // Both west jambs on edge 2 of 6772 face the blank wall of 2155
      // across just 16–20 cm. The open end is edge 3.
      if (h.seed===1309669539 && w.u>2) return [w];
      const top=limits[k];
      if (base+w.y0>=top+.12) return [w];
      const y0=top+.12-base;
      // Preserve the clear upper light above the lower house on the slope.
      const y1=i===h.floors-1 ? Math.max(w.y1,look.floors[i]-.34) : w.y1;
      return y1-y0>=.55 ? [{...w,y0,y1,balcony:undefined,rail:undefined}] : [];
    });
  }};
  return h.seed===1305844187 ? palacios(h,result) : result;
}
