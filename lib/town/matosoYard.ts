import { v3, type V3 } from '../../src/world3d/landmarks/meshKit.ts';
import { facade } from '../../src/world3d/landmarks/parts.ts';
import type { Detail, MeshKit } from './build.ts';
import type { House, Ground } from './city.ts';

// Balcony photographs 1560–62, dossiers/today/castro-matoso-11d.
// Survey heights are absolute. The stair run and garden subdivisions are estimates.
export const matosoWing = 1228423488;
export const matosoShed = 783432093;
const up = v3(0,1,0);
type Face = ReturnType<typeof facade>;

function glazing(k: MeshKit, f: Face, a:number, b:number, y:number, h:number, panes:number, detail:Detail) {
  k.material='ironWhite';
  f.block(a,b,y,y+h,0,.07);
  k.material='glass';
  f.panel(a+.07,b-.07,y+.07,y+h-.07,.075);
  if (detail!==0) return;
  for(let i=0;i<panes;i++) {
    const x=a+(b-a)*i/panes;
    if (i) {
      k.material='ironWhite';
      f.block(x-.024,x+.024,y,y+h,.075,.105);
    }
    if (panes>2 && (i+Math.round(y))%4===1) {
      k.material='glassClear';
      f.panel(x+.04,x+(b-a)/panes-.04,y+.1,y+h-.1,.079);
    }
  }
  if(h>1.3) {
    k.material='ironWhite';
    f.block(a,b,y+h-.49,y+h-.44,.075,.11);
  }
}

function escapeStair(k:MeshKit,detail:Detail,doorZ:number) {
  // The door landing is against the west face. Return flights share the
  // intermediate platform. Keep the outside flight clear of the low shed.
  const rail=(a:V3,b:V3,s:number)=>{
    k.material='iron';
    for (const h of [0,.49,1]) {
      const rise=v3(0,h,0);
      k.beam(a.clone().add(rise),b.clone().add(rise),.047,.047,up);
    }
    for(let i=0;i<=s;i++){
      const p=a.clone().lerp(b,i/s);
      k.box(p.x,p.z,p.y,p.y+1,.028,.028);
    }
  };
  const landing=(x:number,z:number,y:number,dx:number,dz:number)=>{
    k.material='slate';
    k.box(x,z,y-.17,y,dx,dz);
  };
  // x decreases into the yard. From the upper door descend on the left,
  // turn on the outer platform, then descend towards the wall on the right.
  const wall=432.7, start=431.15, turn=428.45, far=427.1;
  const left=doorZ-.64, right=left+2.62, mid=(left+right)/2;
  for(const x of [far+.09,start+.09])for(const z of [left+.09,right-.09]){
    k.material='doorRed';
    k.box(x,z,74,x<turn?79.97:81.62,.085,.085);
  }
  for(const base of [75.3,78.5]){
    const top=base+3.2, half=base+1.6;
    landing((wall+start)/2,mid,top,(wall-start)/2,1.35);
    landing((far+turn)/2,mid,half,(turn-far)/2,1.35);
    for(const outward of [true,false]){
      const x=outward?start:turn, end=outward?turn:start;
      const z=outward?left+.64:right-.64, y=outward?top:half;
      const run=(end-x)/10;
      if(detail===0)for(let i=0;i<10;i++){
        const step=y-.16*(i+1);
        landing(x+run*(i+.5),z,step,.138,.642);
        k.material='lead';
        k.box(x+run*(i+.92),z,step,step+.012,.018,.64);
      }
      k.material='slate';
      k.beam(v3(x,y-.23,z),v3(end,y-1.83,z),1.29,.17,up,trueCaps);
      for(const edge of [z-.62,z+.62])rail(v3(x,y,edge),v3(end,y-1.6,edge),3);
    }
    for(const z of [left,right]){
      rail(v3(start,top,z),v3(wall-.12,top,z),2);
      rail(v3(far,half,z),v3(turn,half,z),2);
    }
    rail(v3(far,half,left),v3(far,half,right),3);
    if(base===78.5)rail(v3(start,top,mid),v3(start,top,right),2);
  }
}
const trueCaps:[boolean,boolean]=[true,true];

function wing(k:MeshKit,detail:Detail){
  // A single sheet falls from the high hall to the clipped courtyard edge.
  const ring=[[432.9,129.8],[432.5,148.5],[438,153.5],[438.4,127.9],[431.6,127.5],[431.6,129.8]];
  const level=(x:number)=>84.89+(x-432.5)*.207;
  const roof=ring.map(([x,z])=>v3(x,level(x),z));
  for (let i=0;i<roof.length;i++){
    const a=roof[i], b=roof[(i+1)%roof.length];
    const out=v3(a.z-b.z,0,b.x-a.x);
    k.material='white';
    k.quad(v3(a.x,72,a.z),v3(b.x,72,b.z),b,a,out);
    k.material='wine';
    k.beam(a,b,.16,.21,up,trueCaps);
    // Inside the kernel of the L-shaped footprint, including its short return.
    k.tri(v3(433.4,level(433.4),129.2),a,b,up);
  }
  if (detail===2) return;
  const n=Math.hypot(.4,18.7), f=facade(k,432.9,129.8,-18.7/n,-.4/n);
  const end=facade(k,432.9,129.8,0,1);
  const leftJamb=8.94, rightJamb=11.28;
  const axis=(leftJamb+rightJamb)/2, halfDoor=.585;
  for(const y of [78.5,81.7]){
    for(const [a,b,count] of [[.06,3.54,5],[3.75,7.19,5],[7.49,leftJamb,2],[rightJamb,14.54,5],[14.78,18.43,5]])
      glazing(k,f,a,b,y+.76,1.76,count,detail);
    glazing(k,end,-1.23,.02,y+.76,1.76,2,detail);
    glazing(k,f,axis-halfDoor,axis+halfDoor,y,2.4,3,detail);
    k.material='ironWhite';
    f.block(axis-halfDoor,axis+halfDoor,y,y+.56,.08,.115);
  }
  k.material='door';
  f.block(.27,1.5,75.3,77.69,0,.09);
  for (const a of [11.42,14.78]) glazing(k,f,a,a+3.12,76.04,1.55,4,detail);
  if(detail===0){
    for(let i=1;i<72;i++){
      const z=129.8+i*.258, x=432.9-.4*(z-129.8)/18.7;
      k.material='wine';
      k.beam(v3(x,level(x)+.025,z),v3(438.2,level(438.2)+.025,z),.032,.04,up);
    }
  }
  escapeStair(k,detail,f.at(axis,0,0).z);
}

function planting(k:MeshKit,x:number,z:number,y:number,r:number,detail:Detail,citrus=false){
  k.material='timber';
  k.box(x,z,y-1,y+r*1.6,.1,.1);
  // Overlapping, irregular crowns. Fruit is only visible at close range.
  for(let i=0;i<7;i++){
    const a=2*Math.PI*i/6, b=i===0?0:.53*r;
    const c=v3(x+b*Math.cos(a),y+(i===0?2.02:1.6+.12*Math.sin(i*2))*r,z+b*Math.sin(a));
    k.material=i%2?'pitch':'hedge';
    const ring=(dy:number,width:number)=>Array.from({length:8},(_,j)=>{
      const t=a+j*Math.PI/4;
      return v3(c.x+width*r*Math.cos(t),c.y+dy*r,c.z+width*r*Math.sin(t));
    });
    k.loft(ring(-.62,.28),ring(-.22,.68),[true,false]);
    k.loft(ring(-.22,.68),ring(.19,.7));
    k.loft(ring(.19,.7),ring(.57,.34),[false,true]);
    if(detail===0 && citrus && i>0) for(let j=0;j<3;j++){
      const t=a+j*.68-.68;
      const p=v3(c.x+r*.687*Math.cos(t),c.y+r*(.17*Math.sin(7*i+j*4)-.05),c.z+r*.687*Math.sin(t));
      k.material='orange';
      const rim=Array.from({length:5},(_,m)=>v3(p.x+.058*Math.cos(m*2*Math.PI/5),p.y,p.z+.058*Math.sin(m*2*Math.PI/5)));
      for(let m=0;m<5;m++)for(const sign of [-1,1]){
        const q=rim[m], v=rim[(m+1)%5];
        k.tri(q,v,v3(p.x,p.y+sign*.068,p.z),q.clone().sub(p));
      }
    }
  }
}

function gardens(k:MeshKit,detail:Detail,ground?:Ground){
  // u follows the rear of 11D towards the orange building, v runs into the lot.
  const g=facade(k,418.8,146.6,-.741,.6715);
  const slab=(m:string,a:number,b:number,c:number,d:number,y:number,h:number)=>{
    k.material=m;
    g.block(a,b,y-h,y,-d,-c);
    // facade.block has an open back. Close the far side facing the next garden.
    k.quad(g.at(a,y-h,-d),g.at(b,y-h,-d),g.at(b,y,-d),g.at(a,y,-d),v3(.741,0,-.6715));
  };
  const at=g.at(6,0,-4), y=Math.max(77.29,(ground?.(at.x,at.z)??77.15)+.12);
  slab('timberWorn',0,8.35,-6.61,7.86,y,3);
  slab('white',0,8.35,-6.61,-6.41,y+1.84,2.4);
  slab('white',0,.17,-6.6,0,y+1.85,3);
  slab('lawn',0,8.35,5.08,7.83,y+.06,.11);
  slab('paving',8.35,15.75,-6.28,7.88,y+.48,3.8);
  slab('white',0,16.8,7.78,8.03,y+1.79,4.8);
  slab('white',8.25,8.46,-6.28,6.52,y+1.74,2.4);
  slab('white',15.62,15.85,2.1,8,y+2,3.6);
  slab('pitch',.06,9.25,7.51,7.89,y+1.87,.57);
  if(detail===2)return;
  for(let i=0;i<12;i++)
    slab('concrete',i*.66,i*.66+.65,4.13,5.18,y+.09,.15);
  for(let i=0;i<4;i++) slab('stone',7.1,8.23,5.16+i*.346,5.51+i*.346,y+.12+i*.114,.56);
  slab('stone',7.09,8.59,6.54,7.54,y+.48,.53);
  if(detail===0){
    for(let i=0;i<10;i++)for(let j=0;j<5;j++)
      slab('stoneOld',8.49+i*.705,9.17+i*.705,4+j*.72,4.69+j*.72,y+.5,.04);
    for(let i=0;i<18;i++) slab(i%3?'hedge':'pitch',i*.51,i*.51+.48,7.43,7.94,y+1.89+.08*Math.sin(i*3),.4+.22*Math.cos(i));
  }
  for(const [u,v,r,h] of [[1.9,1.55,1.28,0],[5.87,1.08,1.65,0],[6.4,-2,1.27,0],[11.3,5.6,1.77,.5],[17.74,5.94,2.36,0],[19,3.8,1.9,0],[20.1,7.45,2.08,0],[-3,11.1,1.98,-1.25],[-4.8,11.7,1.73,-1.35]]){
    const p=g.at(u,0,-v);
    planting(k,p.x,p.z,y+h,r,detail,u>0&&u<8);
  }
}

function shed(k:MeshKit,detail:Detail){
  // The lean-to under the stair is open on the yard side.
  const a=v3(427.9,78.13,143.4), b=v3(432.5,78.13,148.5);
  const c=v3(432.62,78.5,142.2), d=v3(428.1,78.5,142.2);
  k.material='wine';
  k.quad(a,b,c,d,up);
  k.quad(d,c,b,a,v3(0,-1,0));
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]]){
    k.beam(p,q,.12,.15,up,trueCaps);
    k.material='doorRed';
    k.box(p.x,p.z,74.9,p.y,.057,.057);
    k.material='wine';
  }
  if(detail===0)for(let i=1;i<17;i++){
    const t=i/17;
    k.beam(a.clone().lerp(b,t),d.clone().lerp(c,t),.035,.04,up);
  }
}

export function matosoYard(k:MeshKit,h:House,detail:Detail,ground?:Ground) {
  switch(h.seed){
    case matosoWing:
      wing(k,detail);
      gardens(k,detail,ground);
      return true;
    case matosoShed:
      shed(k,detail);
      return true;
    case 1469908500: { // Corrugated cover on the near side
      const p=v3(411,82.66,138), q=v3(416.5,82.81,132.5);
      const u=v3(418.8,82.66,146.6), v=v3(424.7,82.81,141.2);
      k.material='wine';
      k.quad(p,q,v,u,up);
      for(const [a,b] of [[u,v],[p,u],[q,v],[p,q]]) k.beam(a,b,.12,.18,up,trueCaps);
      if(detail===0){
        for(let i=1;i<41;i++){
          const t=i/41;
          k.beam(p.clone().lerp(u,t),q.clone().lerp(v,t),.04,.04,up);
        }
        k.beam(p.clone().lerp(q,.5),u.clone().lerp(v,.5),.084,.07,up);
      }
      break;
    }
    case 642294113: {
      if(detail===2)break;
      const f=facade(k,438.4,117,-.99994,-.01096);
      for(let j=0;j<6;j++){
        const a=9.95+4.41*j;
        glazing(k,f,a,a+3.99,88.62,1.18,6,detail);
        k.material='concrete';
        f.block(a-.23,a-.03,85.6,91.21,0,.12);
      }
      break;
    }
    case 985208035: {
      if(detail===2)break;
      // The left photograph ends at the neighbouring rear pitch.
      for (const x of [409.6,413.95]) {
        const f=facade(k,x,128.33+(x-414)*.029,-.029,.99958);
        k.material='white';
        f.block(-.87,.87,86.61,87.96,-3.18,-.56);
        k.tri(f.at(-.87,87.96,-.56),f.at(.87,87.96,-.56),f.at(0,88.51,-.56),f.out);
        k.material='tileOld';
        for(const a of [-1,1])k.quad(f.at(a,87.94,-.38),f.at(0,88.56,-.38),f.at(0,88.56,-4.25),f.at(a,87.94,-4.25),up);
        glazing(k,facade(k,x+.017,127.79+(x-414)*.029,-.029,.99958),-.62,.62,86.79,1.13,2,detail);
      }
      for(const x of [407.1,410.1,411.7,415.32]){
        const f=facade(k,x,128.36+(x-414)*.029,-.029,.99958);
        glazing(k,f,-.61,.61,82.48,2.44,2,detail);
      }
      break;
    }
    case 834954609: {
      const f=facade(k,417.9,127.5,0,1);
      k.material='limeCream';
      f.block(0,13.7,74,85.97,0,.2);
      // Extend the measured rear pitch (z slope -.5277) over the wall.
      const eave=(u:number,d:number)=>f.at(u,86.06+.0135*(u-.4)-.5277*d,d);
      k.material='tile';
      k.quad(eave(0,0),eave(13.7,0),eave(13.7,.64),eave(0,.64),up);
      k.beam(eave(0,.64),eave(13.7,.64),.1,.11,up,trueCaps);
      if(detail<2)for(const x of [3.25,6.27,9.12,12.12]) {
        for(const y of [76.05,79.97,84.12]){
          const upper=y>82;
          if(!upper&&x<5)continue;
          const frame=facade(k,417.9+x,127.71,0,1);
          k.material=upper?'white':'stoneOld';
          const half=upper ? .391 : .519, height=upper ? 1.17 : 1.93;
          frame.block(-half-.082,half+.082,y-.09,y+height+.09,0,.1);
          glazing(k,facade(k,417.9+x,127.81,0,1),-half,half,y,height,2,detail);
        }
      }
      break;
    }
    case 394775551: {
      // Projecting dormer on the garden pitch, separate from the hall.
      const f=facade(k,435.07,127.76,-.059,.99826);
      k.material='white';
      f.block(-3.43,3.41,84.7,87.37,0,.04);
      // Restore clay tiles on both the main roof and dormer under the modern metal.
      k.material='tile';
      const pitch=(u:number,d:number)=>{
        const p=f.at(u,0,d);
        p.y=93.152+.031*(p.x-438.4)-.524*(p.z-117);
        return p;
      };
      const lip=(u:number,d:number)=>pitch(u,d).addScaledVector(up,.01);
      k.quad(lip(-3.43,.16),lip(3.41,.16),lip(3.41,-.11),lip(-3.43,-.11),up);
      k.beam(pitch(-3.43,.16),pitch(3.41,.16),.09,.09,up,trueCaps);
      if(detail===2)break;
      k.material='white';
      const ridge=89.4, slope=.55, eave=ridge-.67*slope;
      f.block(-.67,.67,87.61,eave,-3.18,-.48);
      k.tri(f.at(-.67,eave,-.48),f.at(.67,eave,-.48),f.at(0,ridge,-.48),f.out);
      // The ridge extends further uphill than either of the eaves.
      const cap=(u:number,front:boolean)=>{
        const y=ridge-Math.abs(u)*slope;
        const run=(y-pitch(u,0).y)/(pitch(u,-1).y-pitch(u,0).y);
        return f.at(u,y,front?-.31:-run);
      };
      // Shallow curved clay rolls follow the fall and stop at the two valleys.
      const roll=(a:V3,b:V3)=>{
        const across=b.clone().sub(a).cross(up).normalize();
        let p=a.clone().addScaledVector(across,-.068), q=b.clone().addScaledVector(across,-.068);
        for(const [w,h] of [[-.037,.032],[.019,.039],[.055,.019],[.068,0]]){
          const offset=across.clone().multiplyScalar(w).addScaledVector(up,h);
          const s=a.clone().add(offset), t=b.clone().add(offset);
          k.quad(p,q,t,s,up);
          p=s;q=t;
        }
      };
      const crest=(x:number)=>{
        const z=(93.152+.031*(x-438.4)-87.8)/(.524+.42);
        return v3(x,87.8+.42*z,117+z);
      };
      k.material='tileOld';
      k.beam(crest(431.6),crest(438.4),.16,.14,up,trueCaps);
      k.material='tile';
      if(detail===0)for(let j=0;j<31;j++){
        const u=(j-15)*.218;
        const low=pitch(u,.16), high=crest(low.x);
        roll(v3(low.x,87.8,117),high);
        if(Math.abs(u)>.84)roll(low,high);
        else {
          roll(low,pitch(u,-.45));
          const valley=cap(u,false);
          roll(valley,crest(valley.x));
        }
      }
      for(const side of [-1,1]){
        const edge=side*.82;
        k.material='tile';
        k.quad(cap(0,true),cap(edge,true),cap(edge,false),cap(0,false),up);
        k.beam(cap(0,true),cap(edge,true),.085,.085,up,trueCaps);
        k.beam(cap(edge,true),cap(edge,false),.075,.075,up,trueCaps);
        if(detail===0)for(let j=1;j<5;j++){
          const u=edge*j/5;
          k.beam(cap(u,true),cap(u,false),.043,.05,up,trueCaps);
        }
      }
      k.material='tileOld';
      k.beam(cap(0,true),cap(0,false),.125,.105,up,trueCaps);
      const window=facade(k,435.1,127.3,-.059,.99826);
      glazing(k,window,-.346,.346,87.82,1.05,3,detail);
      k.material='ironWhite';
      for(const y of [88.1,88.35,88.6])window.block(-.34,.34,y,y+.025,.075,.102);
      break;
    }
  }
  return false;
}
