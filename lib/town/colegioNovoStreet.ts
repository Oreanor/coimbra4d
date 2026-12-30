import { Vector3 } from 'three';
import type { House, P, RoofPlane } from './city.ts';
import type { Hole, Look } from './houses.ts';

const shutter=(o:Hole):Hole=>({...o,bayDetail:{...o.bayDetail,shutterBox:'stone'}});
const iron=(o:Hole):Hole=>o.balcony ? {...o,ironwork:{pattern:'scroll'}} : o;

// Rua do Colégio Novo 9. CMC, December 2006 and April 2007.
// The gate stands on the pavement at 66.02 m, whatever the floor behind it.
function loureiroCorner(look:Look,floor:number):Look {
  return {...look,holes(s,i,l) {
    const row=look.holes(s,i,l);
    if(!s.first) return row;
    if(i) return row.map((o,k)=>iron(i===2 && k>=2 ? shutter(o) : o));
    return row.map((o,k):Hole=>{
      if(k===1) return {...o,fullGuard:true,guard:true};
      if(k===2) return {...o,entryLeaf:'tilting',colour:'iron',y0:66.02-floor,raisedEntry:true};
      if(k===4) return {...o,balconyLight:true};
      return {...o,hood:false,fanlight:false,entryLeaf:k===3 ? 'wicket' : undefined};
    });
  },front(f,levels,top,detail) {
    look.front?.(f,levels,top,detail);
    const saved=f.kit.material,w=Math.hypot(5,13.2)/2;
    f.kit.material='stone';
    f.block(-w,w,levels[1]-.12,levels[1]-.035,0,.07);
    f.kit.material=saved;
  }};
}

// Small, high square volume immediately against the back slope.
// The mouth in its cap is visible in both CMC orthophotos. DGT gives
// 78.1 m above the surrounding tiled roofs at about 71 m.
function highReturn(f:Parameters<NonNullable<Look['front']>>[0],detail:number) {
  const {kit}=f;
  const edge=(x:number)=>6.42-(x-6.68)*.254;
  const at=(s:number,t:number,y:number)=>f.at(s-Math.hypot(13.2,30.1)/2,y,-t);
  const ring:P[]=[[8.47,edge(8.47)],[10.88,edge(10.88)],[10.88,7.77],[8.47,8.05]];
  const mid=at(9.68,6.78,78.19),up=new Vector3(0,1,0);
  for(const [i,[s,t]] of ring.entries()) {
    const [u,v]=ring[(i+1)%ring.length],a=at(s,t,77.94),b=at(u,v,77.94);
    const normal=b.clone().sub(a).cross(up).normalize();
    const base=i===0 ? 70.53 : 61;
    kit.material='white';
    kit.quad(at(s,t,base),at(u,v,base),b,a,normal);
    kit.material='tile';
    kit.tri(a,b,mid,up);
  }
  if(!detail) {
    const x=9.68-Math.hypot(13.2,30.1)/2;
    kit.material='dark';
    f.block(x-.14,x+.14,78.13,78.2,-6.94,-6.62);
  }
}

// The inventory places two separate, paired lights above the first
// entrances, with a timber guard over the lower half of each opening.
export function colegioStreet(h:House,look:Look,land:(x:number,z:number)=>number):Look {
  const r=h.outline;
  if(h.seed===1980124489 && h.front?.ground==='digdw' && r?.[0][0]===-170.9)
    return loureiroCorner(look,h.floor);
  if(h.seed!==342476400 || h.front?.ground!=='ddwwwwwwwdwwwwwd' ||
      h.front.rows?.[0]!=='llwlwlwlwlwlwlll' || r?.[0][0]!==-150.4 || r[0][1]!==-155.3) return look;
  const width=Math.hypot(13.2,30.1);
  return {...look,roundLights:undefined,holes(s,i,l){
    const row=look.holes(s,i,l);
    if (!s.first || row.length!==16) {
      if(s.edge===5 && i===1) return row.map(o=>o.u>1 ? {...o,u:o.u+.42} : o);
      if(s.edge===6 && !i) return row.map(o=>({...o,y0:.19,y1:2.19,raisedEntry:true}));
      return row;
    }
    if(i===1) return row.map((o,k):Hole=>k===0
      ? iron({...o,balcony:'iron',rail:[-l/2+.24,l/2-.24]})
      : {...(k===10 || k===12 ? shutter(o) : o),balcony:undefined,rail:undefined});
    if(i) return row;
    return row.map((o,k):Hole=>{
      const p=s.f.at(o.u,0,.5), pavement=land(p.x,p.z);
      const door=o.pane==='door',y0=door ? pavement+(k<2 ? .09 : .21) : Math.max(.54,pavement+.93);
      const y1=k<2 ? y0+2.86 : Math.min(look.floors[0]-.29,Math.max(2.42,pavement+2.73));
      return {...o,y0,y1,hood:false,raisedEntry:door,balconyLight:!door,
        entryLeaf:k===15 ? 'lowFanlight' : undefined};
    });
  },front(f,levels,top,detail) {
    look.front?.(f,levels,top,detail);
    const saved=f.kit.material;
    highReturn(f,detail);
    for (const fraction of [.037,.099]) {
      const x=(fraction-.5)*width,p=f.at(x,0,.5),base=levels[0]+land(p.x,p.z)+3.13;
      const head=base+1.53;
      f.kit.material='stone';
      f.block(x-.87,x+.87,base-.12,head+.11,0,.081);
      f.kit.material='glass';
      f.panel(x-.76,x+.76,base,head,.089);
      f.kit.material='white';
      for (const u of [x-.74,x,x+.74]) f.block(u-.027,u+.027,base,head,.09,.13);
      f.kit.material='timberDark';
      f.block(x-.75,x+.75,base+.69,base+.75,.12,.17);
      for(let j=-4;j<=4;j++) f.block(x+j*.16-.023,x+j*.16+.023,base,base+.71,.125,.16);
    }
    f.kit.material=saved;
  }};
}

// The short return of 3999 has a lower pitch behind the hip.
export function colegioBend(h:House,look:Look):Look {
  const r=h.outline,roof=look.roof.compound;
  if(h.seed!==121649750 || h.front || !r || r.length!==7 || r[0][0]!==-142.1 ||
      !roof || roof.slopes.length!==5 || h.lidar?.eaves!==68.74) return look;
  const width=Math.hypot(8.3,4.5);
  const p=(s:number,t:number,y:number):RoofPlane=>[(-8.3*s+4.5*t)/width,(4.5*s+8.3*t)/width,y];
  const slopes=[...roof.slopes,p(.055,-.186,69.57),p(6,0,47.55),p(0,-7,113.3)];
  const groups=roof.groups.flatMap(g=>[5,6,7].map(i=>[...g,i]));
  return {...look,roof:{...look.roof,compound:{...roof,slopes,groups}},
    floors:[look.floors[0],look.floors[1]-.76],
    land:look.land ? (x,z)=>look.land!(x,z)+(Math.hypot(x+140.3,z+146.6)<1 ? .13 : 0) : undefined,
    holes(s,i,l) {
      return look.holes(s,i,l).map(o=>{
        if(s.first && !i && o.pane==='door') return {...o,y0:.13,raisedEntry:true};
        return o;
      });
    }};
}
