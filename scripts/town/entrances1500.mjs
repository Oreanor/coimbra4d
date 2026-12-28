// Review the actual plan of the street, including width changes and enclosed
// squares. An entrance on its own does not prove that the entire frontage faces it.
import { courseOf, eased, roomOf } from '../../lib/town/paving.ts';
import { pathOf } from '../../lib/town/walls.ts';
import { MeshKit } from '../../lib/town/build.ts';
import { doorways } from '../../lib/town/houses.ts';
import { footOf, monumentFeet } from './widths.mjs';
import { inside } from './outlines.mjs';
import { medievalRoute } from './earlyPlots.mjs';
import { drawnGround } from './ground.mjs';
import { walk } from './walk1500.mjs';

const cos20 = Math.cos(20*Math.PI/180);
const step = ([x,z], [dx,dz], d) => [x+dx*d,z+dz*d];
const metres = v => Math.round(v*100)/100;
const dot = (a,b) => a[0]*b[0]+a[1]*b[1];
const minus = (a,b) => [a[0]-b[0],a[1]-b[1]];
const edges = r => r.map((p,i) => [p,r[(i+1)%r.length]]);
const cmPoint = p => p.map(metres);
const bbox = (r, extra=0) => {
  const x = r.map(p=>p[0]), z = r.map(p=>p[1]);
  return [Math.min(...x)-extra,Math.min(...z)-extra,Math.max(...x)+extra,Math.max(...z)+extra];
};
const near = ([x,z], [x0,z0,x1,z1], d=0) => x>=x0-d && z>=z0-d && x<=x1+d && z<=z1+d;
export function streetBand(way, all=false) {
  const room=roomOf(way);
  if ((!all && !room) || way.kind==='square') return undefined;
  const path=way.kind==='steps'?pathOf(eased(way.line,way.width*.6)):courseOf(way);
  const cuts=[...new Set([...path.at,...(way.room??[]).filter((_,i)=>!(i%3))])].sort((a,b)=>a-b);
  const side=sign=>cuts.map(s=>{
    const p=path.spot(s), w=room?.(s)??{mid:0,share:1};
    return cmPoint(step([p.x,p.z],[p.nx,p.nz],w.mid+sign*w.share*way.width/2));
  });
  return [...side(-1),...side(1).reverse()];
}

function route(way) {
  const square=way.kind==='square', stairs=way.kind==='steps', room=roomOf(way);
  const path=square?null:stairs?pathOf(eased(way.line,way.width*.6)):courseOf(way);
  const segments=square?edges(way.line):path.points.slice(1).map((b,i)=>[path.points[i],b]);
  const spans=segments.map(([a,b],i)=>{
    const l=Math.hypot(...minus(b,a));
    const t=minus(b,a).map(v=>v/l),n=[-t[1],t[0]];
    return {a,l,t,n,at:path?.at[i]??0};
  }).filter(s=>s.l>.01);
  return {id:way.id, code:medievalRoute(way.id), square, stairs, box:bbox(way.line,way.width/2+5),
    gap(p,out,trace) {
      let best=Infinity, fails='за концом участка улицы или угол больше 20°';
      for (const {a,l,t,n,at} of spans) {
        const d=minus(p,a), along=dot(d,t), angle=dot(n,out);
        if (along<-.12 || along>l+.12 || Math.abs(angle)<cos20) continue;
        const bounds=room?.(at+Math.min(l,Math.max(0,along))) ?? {share:1,mid:0};
        const width=way.width*bounds.share/2;
        const gap=(bounds.mid-Math.sign(angle)*width-dot(d,n))/angle;
        if (gap<-.12 || gap>3) {
          if (Math.abs(gap)<Math.abs(trace.offset??Infinity)) {
            trace.offset=gap;
            fails=gap>3?'край дальше 3 м':'край за линией фасада';
          }
          continue;
        }
        if (square && !inside(way.line,...step(p,out,gap+.15))) { fails='направление от площади'; continue; }
        best=Math.min(best,Math.max(0,gap));
      }
      if (!Number.isFinite(best)) trace.why=fails;
      return best;
    }
  };
}

// Intersect the actual outline on a bend. A normal projected onto one
// centre-line segment can run past its end before it reaches the paving.
// Distances beyond 3 m and the side rays are diagnostic only.
const cross2 = (u,v) => u[0]*v[1]-u[1]*v[0];
function intersections(r,p,out) {
  const hits=[];
  for (let i=0;i<r.length;i++) {
    const a=r[i], edge=minus(r[(i+1)%r.length],a), d=minus(a,p);
    const det=cross2(out,edge);
    if (Math.abs(det)<1e-9) continue;
    const t=cross2(d,out)/det;
    if (t>=0 && t<=1) hits.push(cross2(d,edge)/det);
  }
  return hits.sort((a,b)=>a-b);
}

function traceBand(way,local,door,probes,out,length,branch) {
  const main=way.kind==='square'?way.line:streetBand(way,true);
  const side=branch && streetBand(branch,true);
  function ray(p,r=main) {
    const dist=intersections(r,p,out).find(d=>d>=-3 && d<=8 &&
      !inside(r,...step(p,out,d-.02)) && inside(r,...step(p,out,d+.25)));
    if (dist==null) return null;
    const end=Math.max(0,dist)+.25;
    for (const o of local) {
      if (inside(o.ring,...step(p,out,.01)) ||
        intersections(o.ring,p,out).some(d=>d>.001 && d<=end)) return null;
    }
    return dist;
  }
  const along=[out[1],-out[0]], rays=probes.map(p=>ray(p));
  const passage=[-.35,0,.35].map(v=>ray(step(door,along,v)));
  // At the mouth of Amoreira the final ray crosses the other arm of
  // the same junction. Never combine disconnected or parallel streets.
  let junction;
  if (side && rays[0]!=null && rays[1]!=null && rays[2]==null &&
      branch.line.some(p=>Math.hypot(...minus(p,way.line[0]))<.01)) {
    const last=ray(probes[2],side);
    const reach=last==null?Infinity:Math.hypot(...minus(step(probes[2],out,last),way.line[0]));
    if (reach<=(way.width+branch.width)/2) {
      rays[2]=last;
      junction={name:branch.id,code:medievalRoute(branch.id),reach:metres(reach)};
    }
  }
  const slope=rays.every(v=>v!=null)?Math.atan2(Math.abs(rays[2]-rays[0]),length*.8)*180/Math.PI:null;
  const full=slope!=null && slope<=20 && rays.concat(passage).every(v=>v!=null && v>=-.12 && v<=3);
  const round=v=>v==null?null:metres(v);
  return {rays:rays.map(round),passage:passage.map(round),angle:round(slope),full,junction};
}

export function approach(town, ground) {
  const routes=town.streets.filter(s=>s.kind!=='bridge').map(route);
  const drawn=drawnGround(ground);
  const block=(ring,seed)=>({ring,seed,box:bbox(ring)});
  const obstacles=[...town.houses.map(h=>block(footOf(h),h.seed)),
    ...town.monuments.flatMap(m=>monumentFeet(m).map(ring=>block(ring,m.id)))];
  for(const w of town.walls) if (['town','castle'].includes(w.kind)) {
    for(const [a,b] of edges(w.line).slice(0,w.closed?undefined:-1)) {
      const [x,z]=minus(b,a), n=[-z,x], half=w.thick/(2*Math.hypot(x,z));
      if (Number.isFinite(half)) obstacles.push(block([step(a,n,half),step(b,n,half),step(b,n,-half),step(a,n,-half)],w.id));
    }
  }
  return (h,levelPlot=h,detailWay,angle)=>{
    const [p,q]=footOf(h), [dx,dz]=minus(q,p), l=Math.hypot(dx,dz), out=[-dz/l,dx/l];
    const probes=[.1,.5,.9].map(t=>step(p,[dx,dz],t));
    // Entrances that follow the surface must be sampled on the same
    // terrain triangles used by the rise and walking checks below.
    const doors=doorways(new MeshKit(),h,town.year,h.fitEntry ? drawn : ground).filter(d=>d.front && d.steps).map(d=>({
      point:step([d.x,d.z],d.out,-.5), rise:d.y-drawn(d.x,d.z), rest:d.steps.rest}));
    const usable=doors.filter(d=>d.rise>=-.20 && d.rise<=.95 && d.rest<=.45);
    const local=obstacles.filter(o=>o.seed!==h.seed && near(h.at,o.box,l*.5+(detailWay?9:5)));
    const entries=[], failed={};
    for(const way of routes) {
      if(!near(h.at,way.box,l*.5)) continue;
      function gap(at) {
        const trace={};
        const dist=way.gap(at,out,trace);
        if(!Number.isFinite(dist)) {
          failed[way.id]=trace.why;
          return null;
        }
        const end=dist+.25;
        for(let i=1,n=Math.ceil(end/.10);i<=n;i++) {
          const pt=step(at,out,end*i/n);
          const hit=local.find(o=>near(pt,o.box)&&inside(o.ring,...pt));
          if(hit) { failed[way.id]='на пути объект '+hit.seed; return null; }
        }
        return dist;
      }
      const access=usable.map(d=>({door:d,dist:gap(d.point)})).filter(d=>d.dist!=null).sort((a,b)=>a.dist-b.dist)[0];
      if (!access) continue;
      const rays=probes.map(gap);
      const full=rays.every(v=>v!=null);
      entries.push({name:way.id,code:way.code,square:way.square,stairs:way.stairs,full,count:rays.filter(v=>v!=null).length,
        gap:metres(access.dist), rays:rays.map(v=>v==null?null:metres(v)), door:cmPoint(access.door.point),
        to:cmPoint(step(access.door.point,out,access.dist+.25))});
    }
    // At a merger compare the same three points on this half of the old
    // frontage. The door check above still covers the full house of 1500.
    const [s,t]=footOf(levelPlot), [x,z]=minus(t,s), distance=Math.hypot(x,z);
    const levels=[.1,.5,.9].map(k=>metres(drawn(s[0]+k*x-.5*z/distance,s[1]+k*z+.5*x/distance)));
    const way=detailWay && town.streets.find(s=>s.id===detailWay);
    const branch=h.seed===1664420371 && way?.id.startsWith('beco-da-amoreira-') &&
      town.streets.find(s=>s.id.startsWith('rua-das-esteirinhas-'));
    const trace=way && usable[0] && traceBand(way,local,usable[0].point,probes,out,l,branch);
    if (trace && angle!=null)
      trace.walk=walk(usable[0].point,out,angle,way.kind==='square'?way.line:streetBand(way,true),local,drawn,h.floor);
    if (trace?.full) {
      const door=usable[0].point, gap=Math.max(0,trace.passage[1]);
      trace.entry={name:way.id,code:medievalRoute(way.id),square:way.kind==='square',stairs:way.kind==='steps',
        door:cmPoint(door),to:cmPoint(step(door,out,gap+.25)),full:true,gap,rays:trace.rays.map(x=>Math.max(0,x))};
    }
    return {entries,failed,levels,trace,door:usable[0]&&cmPoint(usable[0].point)};
  };
}

export function crossCheck(a,b) {
  // The last three segments are identical. In 1500 these were separated
  // from the street into their own stair flight, not an adjoining branch.
  const sameLine=(u,v)=>u.code===v.code ||
    (u.name==='rua-de-sao-cristovao-900' && v.name==='rua-de-sao-cristovao-steps-1400');
  const pairs=a.entries.flatMap(u=>b.entries.filter(v=>sameLine(u,v) && u.square===v.square).map(v=>[u,v]));
  const score=([u,v])=>(u.count+v.count)*10-u.gap-v.gap;
  const pair=pairs.sort((m,n)=>score(n)-score(m))[0];
  // Only for the independently recorded review line in BOTH years. All
  // six probes must pass in each year, including both sides of the door.
  const x=a.trace?.entry,y=b.trace?.entry;
  const junction=a.trace?.junction?.code;
  if (!pair?.every(t=>t.full) && x && y && sameLine(x,y) && x.square===y.square &&
      junction===b.trace?.junction?.code)
    return {method:junction?'стык улиц':'изгиб',pair:[x,y],valid:true};
  const method=!pair ? 'не подтверждён' : !pair.every(x=>x.full) ? 'только вход' :
    pair[0].square ? 'площадь' : pair.some(x=>x.stairs) ? 'лестница' : 'край улицы';
  return {method, pair, valid:!!pair?.every(x=>x.full)};
}
