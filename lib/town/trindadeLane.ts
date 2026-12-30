import type { House } from './city.ts';
import type { Detail } from './build.ts';
import type { Hole, Look, Side } from './houses.ts';
import { v3 } from '../../src/world3d/landmarks/meshKit.ts';

// Trindade 1. Three separate iron baskets with overlapping ovals, small
// scrolls on the returns and a stepped stone base. Photo trindade-11.jpg.
export function trindadeRail(f:Side['f'],a:number,b:number,y:number,d:number,detail:Detail) {
  const {kit,block,at}=f;
  kit.material='white';
  block(a,b,y-.084,y,0,d);
  block(a+.04,b-.04,y-.145,y-.084,0,d-.046);
  block(a+.082,b-.082,y-.212,y-.145,0,d-.086);
  if(detail===2)return;
  kit.material='iron';
  for(const z of [.05,.91]) {
    block(a+.018,b-.018,y+z,y+z+.04,d-.083,d-.036);
    for(const x of [a+.018,b-.061])block(x,x+.043,y+z,y+z+.04,0,d-.066);
  }
  for(const x of [a+.044,b-.044]) {
    block(x-.025,x+.025,y,y+1.02,d-.091,d-.035);
    block(x-.047,x+.047,y+1.016,y+1.092,d-.115,d-.011);
  }
  if(detail) return;
  const panel=(start:number,end:number,side:number|undefined,n:number)=>{
    const normal=side==null ? f.out : at(1,0,0).sub(at(0,0,0));
    const point=(u:number,h:number)=>side==null ? at(u,y+h,d-.061) : at(side,y+h,u);
    const line=(u:number,h:number,v:number,k:number)=>{
      const s=.0105/Math.hypot(u-v,h-k),x=(k-h)*s,z=(u-v)*s;
      const p=[point(u+x,h+z),point(v+x,k+z),point(v-x,k-z),point(u-x,h-z)] as const;
      kit.quad(...p,normal);
      kit.quad(...p,normal.clone().negate());
    };
    const step=(end-start)/n;
    for(let i=0;i<n;i++) {
      const centre=start+step*(i+.5);
      for(const [h,r,w] of [[.49,.22,.69],[.175,.105,.42],[.811,.105,.42]]) {
        const arc=(j:number)=>[centre+step*w*Math.cos(j*Math.PI/6),h+r*Math.sin(j*Math.PI/6)] as const;
        for(let j=0;j<12;j++)line(...arc(j),...arc(j+1));
      }
    }
    for(const h of [.265,.719])line(start,h,end,h);
  };
  panel(a+.071,b-.071,undefined,7);
  for(const u of [a+.044,b-.044])panel(.022,d-.08,u,2);
}

export function trindadeLook(h:House,look:Look):Look {
  if(h.seed===1040807114 && h.front?.ground==='-wdwdw') {
    const holes=look.holes;
    return {...look,below:'white',base:['white',.21],low:'white',holes:(s,i,l)=>{
      const row=holes(s,i,l);
      if(s.edge===2 && i===2)return row.map(o=>({...o,y0:1.35,half:.48}));
      if(!s.first || i)return row;
      // Door 3 and the casement above the rising stone pavement are
      // one metre higher than the entrance at 1.
      return row.map((o,j)=>{
        if(j===3)return {...o,y0:1.13,y1:3.58,raisedEntry:true,surveyedEntry:true};
        if(j===4)return {...o,y0:1.74,y1:3.43};
        if(j===2)return {...o,y0:1.02,y1:2.76};
        return o;
      });
    }};
  }
  if(h.seed!==1507925479 || h.front?.ground!=='dd')return look;
  const holes=look.holes;
  return {...look,holes:(s,i,l)=>{
    const row=holes(s,i,l);
    if(!s.first || !i)return row;
    return row.map(o=>({...o,rollerDrop:i===1?.24:1}));
  }};
}

export function trindadeTrim(h:House,s:Side,levels:number[],rows:Hole[][],detail:Detail) {
  const {f,l}=s,{kit,block,at}=f;
  const x=-l/2;
  if(h.seed===1840355397) {
    kit.material='white';
    for(const u of [x,-x-.16])block(u,u+.16,h.floor-.4,96.04,0,.056);
    for(const y of [h.floor+levels[1]-.17,h.floor+levels[2]-.16,95.82])
      block(x,-x,y,y+.126,0,.066);
    return;
  }
  if(h.seed===1507925479) {
    // The pair of low round flues is on the recessed court strip.
    const point=(s:number,t:number,y:number)=>v3(.1-.468*s-.884*t,y,274.3-.884*s+.468*t);
    kit.material='white';
    block(x,-x,96.04,96.94,-.12,.025);
    const coping=(y:number)=>[point(13.96,13.55,y),point(17.91,13.55,y),
      point(17.91,13.68,y),point(13.96,13.68,y)];
    kit.loft(coping(96.07),coping(96.93),[false,true]);
    for(const [u,v,r] of [[14.8,12.85,.19],[16.36,12.86,.19],[15.35,1.53,.29]]) {
      const ring=(y:number,r:number)=>Array.from({length:12},(_,i)=>
        point(u+Math.cos(i*Math.PI/6)*r,v+Math.sin(i*Math.PI/6)*r,y));
      kit.material='white';
      kit.loft(ring(96.08,r),ring(96.9,r),[false,true]);
      kit.material='lead';
      kit.loft(ring(96.88,r+.035),ring(97.02,r+.035),[false,true]);
    }
    return;
  }
  if(h.seed!==1040807114 || rows[1]?.length!==3)return;
  const y=h.floor+levels[1],left=x+2.94;
  kit.material='white';
  for(const [base,top,depth] of [[y-.25,y-.155,.095],[92.85,92.99,.16],[93.58,93.72,.23]])
    block(x,-x,base,top,0,depth);
  // Return the parapet along the exposed south terrace.
  block(x,left,92.9,93.71,-.17,.03);
  block(x,x+.17,92.9,93.71,-5.69,0);
  block(x,left,92.9,93.71,-5.71,-5.54);
  for(const u of [left,-x-.34]) {
    for(let k=0;k<19;k++){
      const a=k%2?.054:0;
      block(u-a,u+.32+a,h.floor+k*.55,h.floor+(k+1)*.55-.014,0,.057);
    }
  }
  for(const i of [1,2])for(const o of rows[i]) {
    const top=h.floor+levels[i]+o.y1;
    block(o.u-o.half-.19,o.u+o.half+.19,top+.11,top+.196,0,.178);
    block(o.u-o.half-.24,o.u+o.half+.24,top+.196,top+.25,0,.233);
  }
  const centre=rows[0][1].u;
  for(const [r,m] of [[.32,'white'],[.237,'stoneOld']] as const){
    kit.material=m;
    kit.fan(Array.from({length:24},(_,i)=>at(centre+r*Math.cos(i*Math.PI/12),
      y+1.99+1.31*r*Math.sin(i*Math.PI/12),r>.3?.064:.078)),f.out);
  }
  kit.material='stone';
  block(centre-.19,centre+.19,y+.73,y+1.19,0,.061);
  if(detail)return;
  // Paired dark grounds and repeating white circles below the tiled lip.
  const half=(left-x)/2;
  for(const start of [left,half]) {
    const a=start+.16,b=start+half-left-.14;
    kit.material='iron';
    block(a,b,93.066,93.5,0,.044);
    kit.material='white';
    for(let i=0;i<11;i++) {
      const u=a+(b-a)*(i+.5)/11;
      const ring=(j:number)=>at(u+.177*Math.cos(j*Math.PI/6),93.28+.18*Math.sin(j*Math.PI/6),.065);
      for(let j=0;j<12;j++)kit.beam(ring(j),ring(j+1),.039,.042,f.out);
    }
  }
  for(let i=0;i<6;i++) {
    const u=x+.19+i*.49;
    block(u-.066,u+.066,92.56,92.9,0,.23);
  }
}
