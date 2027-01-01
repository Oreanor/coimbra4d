// Coordinates are in metres east and south of the town origin. QA only.
import { readFileSync } from 'node:fs';
import { altaWalk } from '../../lib/town/monuments/altaWalk.ts';
import { altaCourts } from '../../lib/town/monuments/altaCourts.ts';
const hill = JSON.parse(readFileSync(new URL('../../data/quarters.json', import.meta.url))).find(q=>q.id==='alta').outline;
export function inside([x,z], ring = hill) {
  let yes=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++) {
    const [a,b]=ring[i], [c,d]=ring[j];
    if((b>z)!==(d>z) && x<a+(c-a)*(z-b)/(d-b)) yes=!yes;
  }
  return yes;
}
export function altaStations({year,streets,monuments,houses}) {
  const out=[];
  const station=(kind,id,x,z,r)=>out.push({kind,id,x:+x.toFixed(3),z:+z.toFixed(3),r});
  const loop=(kind,id,pts,r=1.2,step=1.6,closed=true)=>{
    for(let i=0;i<pts.length-(closed?0:1);i++){
      const [x,z]=pts[i],[a,b]=pts[(i+1)%pts.length], n=Math.ceil(Math.hypot(a-x,b-z)/step);
      for(let j=0;j<n;j++)station(kind,id,x+(a-x)*j/n,z+(b-z)*j/n,r);
    }
    if(!closed)station(kind,id,...pts.at(-1),r);
  };
  for(const {id,line,width,kind} of streets) {
    if(kind==='square') {
      if(!line.some(p=>inside(p)))continue;
      const center=line.reduce(([x,z],[a,b])=>[x+a/line.length,z+b/line.length],[0,0]);
      const pts=line.map(([x,z])=>[.8*x+.2*center[0],.8*z+.2*center[1]]);
      loop('square',id,pts,3,3);
      if(inside(center,line))station('square',id,...center,2);
      continue;
    }
    for(let i=1;i<line.length;i++) {
      const [x,z]=line[i-1],[a,b]=line[i];
      if(Math.min(x,a)>275||Math.max(x,a)<-279||Math.min(z,b)>313||Math.max(z,b)<-182)continue;
      const n=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)));
      for(let j=0;j<=n;j++){
        if(j===0&&i!==1)continue;
        const p=[x+(a-x)*j/n,z+(b-z)*j/n];
        if(inside(p))station('street',id,...p,Math.max(1.25,width/2));
      }
    }
  }
  for(const m of monuments) {
    if(!inside(m.at))continue;
    const {id,turn,at}=m, a=turn*Math.PI/180,c=-Math.cos(a),s=Math.sin(a);
    const world=([x,z])=>[at[0]+c*x+s*z,at[1]-s*x+c*z];
    const rect=(name,[x,z,X,Z],margin,kind='court')=>{
      x+=margin; z+=margin; X-=margin; Z-=margin;
      loop(kind,id+name,[[x,z],[X,z],[X,Z],[x,Z]].map(world),1.2);
      if(kind==='court')station(kind,id+name,...world([(x+X)/2,(z+Z)/2]),1.5);
    };
    if(id==='se-velha-press'||id==='se-velha-cloister-upper')continue;
    const plan=altaWalk(m,year);
    const courts=plan?.courts??altaCourts(id)??[];
    for(const [j,{box}] of courts.entries()){
      if(!Number.isFinite(courts[j].level)||box[2]-box[0]<3||box[3]-box[1]<3)continue;
      rect('/'+j,box,Math.min(2,(box[3]-box[1])/3));
    }
    if(plan) for(const [j,{box:[l,t,r,b]}] of plan.galleries.entries()){
      if(Math.max(r-l,b-t)<3.2)continue;
      const pts=r-l>b-t?[[l+1,(b+t)/2],[r-1,(b+t)/2]]:[[(r+l)/2,t+1],[(r+l)/2,b-1]];
      const [p,q]=pts.map(world),n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/1.25);
      for(let k=0;k<=n;k++)station('gallery',id+'/gallery'+j,p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,1.05);
    }
    if(id==='castle-yard' && m.outline){
      // Check the surveyed, irregular platform, including its north landing.
      const ring=m.outline.map(([x,z])=>[.69*x+.31*244,.69*z+.31*127]);
      loop('court',id+'/yard',ring,1.2);
      station('court',id+'/yard',244,127,1.2);
      station('court',id+'/steps',243.1,117.9,.68);
    }
    if(id==='court-late')rect('/yard',[-31,-27,31,0],5);
    if(id==='porta-ferrea')loop('gallery',id,[[0,2],[0,0],[-1.4,-13],[-1.4,-15]].map(world),1,2,false);
    if(id==='via-latina'){
      for(const x of [-26.6,26.4])loop('gallery',id+'/end'+x,[[x,-4.7],[x,4]].map(world),.7,1,false);
      loop('gallery',id+'/fan',[[1.75,5.8],[1.75,-1.25]].map(world),.7,1,false);
      for(const x of [-6.3,9.8])loop('gallery',id+'/flight'+x,[[1.75,-1.25],[x,-1.25],[x,-4.65]].map(world),.75,1,false);
    }
  }
  for(const h of houses??[]) for(const [i,ring] of h.courts.rings.entries()) {
    if(!inside(ring[0]))continue;
    const x=ring.reduce((s,p)=>s+p[0],0)/ring.length,z=ring.reduce((s,p)=>s+p[1],0)/ring.length;
    loop('private','house-'+h.seed+'/'+i,ring.map(([a,b])=>[(a+x)/2,(b+z)/2]),1.4);
  }
  return out;
}

// Runs against the actual loaded map in the app. No writes to the pose,
// no collision overrides. FreeEye uses the same forward control on foot.
export function beginWalk({origin,scale,stations,access=false,full=false,res=2}) {
  const {eye,map}=window.__coimbra;
  // Same CSS height as Timeline. An assumed 400 px displaced the rendered
  // eye when inspecting a larger viewport even though the track was correct.
  const rows=window.innerHeight;
  const rad=Math.PI/180, base=Math.asinh(Math.tan(origin[1]*rad));
  const geo=(x,z)=>[origin[0]+x/scale,Math.atan(Math.sinh(base-z*rad/scale))/rad];
  const pos=()=>[(eye.at[0]-origin[0])*scale,(base-Math.asinh(Math.tan(eye.at[1]*rad)))*scale/rad];
  // Subdivide only near the castle postern, the bishop's stair and
  // narrow lanes. The renderer and the walking controls are unchanged.
  const axis=(low,high,ranges)=>{
    const points=[],offset=[];
    for(let i=0;i<res*(high-low);i++){
      const a=low+i/res;
      offset.push(points.length);
      const n=ranges.some(([l,h])=>a>=l && a<h)?3:1;
      for(let j=0;j<n;j++)points.push(a+j/(res*n));
    }
    offset.push(points.length);points.push(high);
    const at=v=>{
      const t=Math.max(0,Math.min((v-low)*res,offset.length-1)),i=Math.min(offset.length-2,Math.floor(t));
      return offset[i]+Math.round((t-i)*(offset[i+1]-offset[i]));
    };
    return {points,at};
  };
  const castle=stations.some(s=>s.id==='castle-yard/yard');
  const palace=stations.some(s=>s.id.startsWith('bishops-palace-old'));
  const late=stations.some(s=>s.id==='escadas-do-quinchorro');
  const privateYards=stations.some(s=>s.id==='ilha/bank');
  const check=stations.some(s=>s.id.startsWith('se-velha/front'));
  const courtsOnly=privateYards && stations.every(s=>s.id.startsWith('house-')||s.id==='ilha/bank');
  const ends=stations[0]?.id.startsWith('se-velha/ends');
  const bank=stations[0]?.id.startsWith('couraca-water-path/');
  const bounds = bank ? [-245,309,-110,439] :
    ends ? [-164,6,-89,66] :
    courtsOnly ? [-215,-98,-73,192] :
    check ? [-201,privateYards?-163:-120,182,privateYards?195:130] :
    access && !full ? [-201,-163,182,312] : [-318,-211,316,343];
  const X=axis(bounds[0],bounds[2],[...(privateYards?[[-177,-161],[-144,-133]]:[]),...(access?[[15,26],[34,44],[-61,-58],[-147,-132],[-104,-100]]:[]),...(late?[[-141,-132],[-129,-124],[-145,-139],[-62,-58]]:[]),[-236,-232],[-219,-214],[-259,-256],...(castle?[[209,215],[236,249]]:[]),...(palace?[[34,44]]:[])]);
  const Z=axis(bounds[1],bounds[3],[...(privateYards?[[-53,-35],[-9,7],[129,147]]:[]),...(access?[[-19,-9],[26,42],[234,246],[274,280]]:[]),...(late?[[29,41],[282,292],[241,245],[267,272]]:[]),[45,55],[180,186],[24,28],...(castle?[[90,96],[105,120]]:[]),...(palace?[[26,36]]:[])]);
  const W=X.points.length,H=Z.points.length,N=W*H;
  const ix=(x,z)=>X.at(x)+W*Z.at(z),xy=i=>[X.points[i%W],Z.points[Math.floor(i/W)]];
  const ok=new Int8Array(N),height=new Float32Array(N);
  const open=i=>{
    if(ok[i])return ok[i]>0;
    ok[i]=-1;
    if(i<W||i>=N-W||i%W===0||i%W===W-1)return false;
    const at=geo(...xy(i));
    if(map.topAt(at)!=null)return false;
    const f=map.floorAt(at,null);
    if(f==null||map.blocked(at,f+1.7))return false;
    height[i]=f;ok[i]=1;return true;
  };
  const dirs=[1,-1,W,-W,W-1,W+1,1-W,-1-W];
  const prev=new Int32Array(N),q=new Int32Array(N),seen=new Int32Array(N);
  let gen=0;
  const start=pos();
  if(eye.height>1.82||map.topAt(eye.at)!=null||map.blocked(eye.at,eye.altitude))throw Error('start '+JSON.stringify([start,eye.height]));
  const forbidden=new Map();
  const search=(a,goals,limit=N)=>{
    ++gen;prev[a]=a;seen[a]=gen;q[0]=a;let tail=1;
    for(let r=0;r<tail&&r<limit;r++){
      const u=q[r];if(goals?.has(u))return u;
      for(const d of dirs){
        const v=u+d;
        if(seen[v]===gen||!open(v)||forbidden.get(u)?.has(v))continue;
        const delta=Math.abs(height[v]-height[u]);
        if(delta>.39) {
          if(delta>.63)continue;
          const [x,z]=xy(u),[a,b]=xy(v),m=geo((x+a)/2,(z+b)/2);
          const f=map.floorAt(m,null);
          if(f==null||map.topAt(m)!=null||map.blocked(m,f+1.7)||
             Math.max(Math.abs(f-height[v]),Math.abs(f-height[u]))>.32)continue;
        }
        if(Math.abs(d)>1&&Math.abs(d)!==W&&(!open(u+Math.sign(d)*W)||!open(v-Math.sign(d)*W))){
          // A narrow diagonal lane need not have an empty square on
          // either side. Check its actual middle, then walk it in app.
          const [x,z]=xy(u),[a,b]=xy(v),m=geo((a+x)/2,(b+z)/2),f=map.floorAt(m,null);
          if(f==null||map.topAt(m)!=null||map.blocked(m,f+1.7)||Math.max(Math.abs(f-height[v]),Math.abs(f-height[u]))>.32)continue;
        }
        seen[v]=gen;q[tail++]=v;prev[v]=u;
      }
    }
    return -1;
  };
  let u=ix(...start);
  if(!open(u))throw Error('grid start '+start);
  search(u);
  const targets=new Map(),unseen=[];
  for(const [k,{x,z,r}] of stations.entries()){
    let best=-1,dist=r+.001,any=false;
    const x0=X.at(x-r),x1=X.at(x+r),z0=Z.at(z-r),z1=Z.at(z+r);
    for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
      const v=i+j*W,[a,b]=xy(v),d=Math.hypot(a-x,b-z);
      if(d>dist)continue;
      if(seen[v]===gen){best=v;dist=d}
      else if(open(v))any=true;
    }
    if(best<0)unseen.push([k,any?'separate':'solid']);
    else targets.set(best,k);
  }
  let path=[],idx=0,total=0,stuck=0,reroutes=0;
  const build=()=>{
    while(targets.size){
      const v=search(u,targets);if(v<0)break;
      const list=[],k=targets.get(v);
      for(let j=v;j!==u;j=prev[j])list.push([...xy(j),k,j]);
      path.push(...list.reverse());targets.delete(v);u=v;
    }
  };
  const all=new Map(targets);
  build();
  if(courtsOnly){
    // Visit the court, then climb back to the same street without resetting the eye.
    for(const j of [2,1,0]){
      const key='house-1833170678/turn'+j;
      const goal=[...all].find(([,k])=>stations[k].id===key);
      if(!goal)continue;
      const [v,k]=goal;
      const id=stations.push({...stations[k],id:key.replace('turn','out')})-1;
      targets.set(v,id);build();
    }
  }
  const track=[],issues=[],contacts=[],stops=[],avoid=[],photos=new Set();
  const point=()=>{const [a,b]=pos(),f=map.floorAt(eye.at,eye.altitude);return [a,b,f,eye.height,map.groundAt(eye.at,null)]};
  const fixed=p=>p.map(x=>Math.round(x*1000)/1000);
  track.push([...fixed(point()),-1]);
  window.altaNext=(metres=720)=>{
    const stop=total+metres;
    let tries=0,fail=null;
    while(idx<path.length&&total<stop&&tries++<18000){
      const [x,z,id,v]=path[idx],[a,b]=pos(),d=Math.hypot(x-a,z-b);
      if(d<.028){idx++;continue}
      const was=eye.at,alt=eye.altitude;
      // On a very steep descent turn the gaze down before advancing.
      // The forward control then keeps ground contact instead of floating.
      const downhill=height[v]<track.at(-1)[2]-.6*d || eye.height>1.8;
      eye.look(Math.atan2(x-a,b-z)/rad-eye.heading,(downhill?-60:-43)-eye.tilt);
      // Refuse to step off a ledge even if it is narrower than one cell.
      const q=Math.min(1,(downhill ? .091:.133)/d),ahead=geo(a+(x-a)*q,b+(z-b)*q);
      const nextFloor=map.floorAt(ahead,null);
      if(nextFloor==null || map.topAt(ahead)!=null || Math.abs(nextFloor-track.at(-1)[2])>.37){
        if(!stuck)avoid.push([track.length,a,b,nextFloor,id]);
        eye.fly(0,0,false,.01);
      }else eye.fly(.065,0,false,Math.min(.10,d/(downhill ? .92:1.34)));
      eye.hold(map,was,alt);eye.show(map,rows);
      const p=point(),[c,e,f,h,g]=p,move=Math.hypot(c-a,e-b),rise=f-track.at(-1)[2];
      const contact=map.blocked(eye.at,eye.altitude);
      if(contact)contacts.push(track.length);
      if(move>.145||h>1.95||contact||Math.abs(rise)>.225||Math.abs(eye.altitude-alt)>.23)
        issues.push([track.length,...fixed([move,rise,h,eye.altitude-alt,f-g])]);
      track.push([...fixed(p),id]);total+=move;
      if(h>2.2||move>.15){fail='height or horizontal discontinuity';break}
      if(move<.001||Math.hypot(x-c,z-e)>d-.001){
        if(++stuck>3){
          stops.push([track.length-1,x,z,id]);
          if(++reroutes>100){fail='stalled';break}
          // Block the failed direction, not the landing we need to use
          // to return. Walk back along the last edge before the detour.
          u=path[idx-1]?.[3]??ix(...start);stuck=0;
          if(!forbidden.has(u))forbidden.set(u,new Set());
          // An old, precomputed part of the itinerary may use the
          // same directed edge again. Reuse its detour on every visit.
          if(u===v){fail='unable to return along the last edge';break}
          forbidden.get(u).add(v);
          // When possible, reconnect to the very next waypoint via a
          // small local detour, keeping the complete route after it.
          const local=search(u,new Set([v]),1200);
          if(local>=0){
            const detour=[];
            for(let j=v;j!==u;j=prev[j])detour.push([...xy(j),id,j]);
            path.splice(idx,1,[...xy(u),id,u],...detour.reverse());
          }else{
            for(let j=idx;j<path.length;j++)if(all.has(path[j][3]))targets.set(path[j][3],path[j][2]);
            path.length=idx;path.push([...xy(u),id,u]);build();
          }
        }
      }else stuck=0;
      const target=stations[id];
      // Look along the flight in both directions. The normal route back
      // from the last courtyard to the street already climbs this stair.
      if(privateYards && Math.hypot(c+166.6,e-139.65)<1.05){
        const shot=photos.has('house-1833170678/turn3')?'up':'down';
        if(!photos.has(shot)){photos.add(shot);break}
      }
      // Photograph the first large rise at each location without interrupting
      // movement by changing position or height.
      if(full && map.town.data.year>=1777){
        const dx=c+135.7,dz=e-75.5,u=-.7716*dx+.6361*dz,v=-.6361*dx-.7716*dz;
        if(v>1.3 && v<5 && Math.abs(u)<4.2){
          const key='press/'+(u>2?'east':u< -2?'west':'centre');
          if(!photos.has(key)){photos.add(key);break}
        }
        if(Math.hypot(c+170,e-162)<.5 && !photos.has('rita-foot')){
          photos.add('rita-foot');break
        }
      }
      if(full && Math.hypot(c+217.58,e-100.75)<.45 && !photos.has('stall')){
        photos.add('stall');break
      }
      if(full && Math.abs(rise)>.245){
        const key='rise/'+Math.round(c/3)+'/'+Math.round(e/3);
        if(!photos.has(key)){photos.add(key);break}
      }
      if(access && target.kind==='passage' && !photos.has(target.id) && Math.hypot(c-target.x,e-target.z)<.55){
        photos.add(target.id);break;
      }
      if((target.kind==='gallery'||target.id==='castle-yard/yard'||target.id==='bishops-palace-old/0'||target.id==='forum-ruin/0') && !photos.has(full?target.id:target.id.split('/')[0]) && Math.hypot(c-target.x,e-target.z)<.7){
        photos.add(full?target.id:target.id.split('/')[0]);break;
      }
    }
    eye.fly(0,0,false,.01);
    const next=path[Math.min(idx+9,path.length-1)];
    if(next){
      const [a,b]=pos(),id=stations[path[idx]?.[2]]?.id;
      const pitch=privateYards&&Math.hypot(a+166.6,b-139.65)<1.06?(photos.has('up')?22:-29):id==='house-1833170678/turn1'?-28:id==='house-1833170678/out2'?12:id?.endsWith('/turn3')?22:-12;
      const press=full && map.town.data.year>=1777 && Math.hypot(a+135.7,b-75.5)<5.4;
      const aim=press?[-135.7,75.5]:next;
      eye.look(Math.atan2(aim[0]-a,b-aim[1])/rad-eye.heading,pitch-eye.tilt)
    }
    eye.show(map,rows);
    return {idx,steps:track.length,total:+total.toFixed(2),at:fixed(pos()),id:stations[path[idx]?.[2]]?.id,issues:issues.length,reroutes,done:idx===path.length,remaining:targets.size,fail};
  };
  window.altaResult=()=>({track,issues,contacts,stops,avoid,troubles:Array.from(map.town.troubles??[]).slice(0,10)});
  return {start,count:path.length,left:targets.size,targets:all.size,unseen};
}

// Audit the measured track, not the planner's list of intended destinations.
export function coverage(stations,track) {
  const tiles=new Map(),key=(x,z)=>Math.floor(x/4)*1000+Math.floor(z/4);
  let length=0,maxStep=0,maxRise=0,maxHeight=0,steps=0;
  let previous;
  for(const p of track) {
    const [x,z,f,h]=p,k=key(x,z);
    if(!tiles.has(k))tiles.set(k,[]);
    tiles.get(k).push(p);
    if(previous){
      const d=Math.hypot(previous[0]-x,previous[1]-z);
      maxStep=Math.max(maxStep,d);length+=d;maxRise=Math.max(maxRise,Math.abs(f-previous[2]));
      if(d>.0005)steps++;
    }
    maxHeight=Math.max(maxHeight,h);
    previous=p;
  }
  const lines={},miss=[];
  for(const [i,{kind,id,x,z,r}] of stations.entries()){
    let hit=false;
    for(let a=Math.floor((x-r)/4);a<=Math.floor((x+r)/4)&&!hit;a++)
      for(let b=Math.floor((z-r)/4);b<=Math.floor((z+r)/4)&&!hit;b++)
        hit=tiles.get(a*1000+b)?.some(p=>(p[0]-x)**2+(p[1]-z)**2<=r*r)??false;
    const line=lines[id]??={kind,total:0,reached:0};
    line.total++;
    if(hit)line.reached++;
    else miss.push(i);
  }
  return {length,maxStep,maxRise,maxHeight,steps,lines,miss};
}
