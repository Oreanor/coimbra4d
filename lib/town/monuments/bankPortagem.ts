import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, pilaster, rail, shaped, v3, type MeshKit, type Facade } from './modernParts.ts';
import type { Detail } from '../build.ts';

// 605. Street elevation and curved return after the Brandão plate
// PT/CPF/AMB/0013/001876. The carved reliefs are a separate task.
function disc(f:Facade,u:number,y:number,r:number,d:number,material:string,n:number){
  const {kit,at,out}=f;
  kit.material=material;
  const point=(i:number)=>at(u+r*Math.sin(2*Math.PI*i/n),y+r*Math.cos(2*Math.PI*i/n),d);
  for(let i=0;i<n;i++)kit.tri(at(u,y,d),point(i),point(i+1),out);
}

export function bankClock(kit:MeshKit,f:Facade,e:number,detail:Detail){
  // The actual clock stands on a projecting stone dormer.
  const base=e+2,n=detail?16:36;
  kit.material='stone';
  f.block(-1.39,1.39,base,base+2.42,-.97,.45);
  f.block(-1.49,1.49,base-.12,base+.14,-.17,.57);
  f.block(-1.54,1.54,base+2.28,base+2.51,-.73,.63);
  shaped(f,0,[[1.57,base+2.5],[0,base+3.26]],-.94,.54);
  for(const s of [-1,1]){
    pilaster(f,s*1.12,.31,base+.09,base+2.36,.62,detail);
    kit.material='stone';
    kit.beam(f.at(s*1.62,base+2.5,.58),f.at(0,base+3.28,.58),.13,.14,f.out,[true,true]);
  }
  const y=base+1.23;
  disc(f,0,y,.93,.47,'plaster',n);
  disc(f,0,y,.79,.51,'bronze',n);
  disc(f,0,y,.71,.52,'white',n);
  kit.material='bronze';
  const hand=(a:number,l:number,r:number,w:number)=>{
    const p=(s:number)=>f.at(s*Math.sin(a),y+s*Math.cos(a),.55);
    kit.beam(p(l),p(r),w,.03,f.out,[true,true]);
  };
  for(let i=0;i<12;i++)hand(Math.PI*i/6,.56,.67,.042);
  hand(-1.32,0,.37,.075);hand(.78,0,.55,.045);
  disc(f,0,y,.069,.58,'bronze',n);
}

export function bankEntrance(kit:MeshKit,f:Facade,S:number,E:number,threshold:number,detail:Detail){
  const door=facade(kit,0,.145,0,1);
  kit.material='stone';
  door.block(-1.56,1.56,threshold-.56,threshold,-.16,.65);
  door.block(-1.71,1.71,threshold-.61,threshold-.135,-.16,.93);
  kit.material='iron';
  door.block(-.036,.036,threshold,2.4,.065,.132);
  for(const h of [threshold+.28,.5,2.1,2.4])door.block(-1.05,1.05,h-.035,h+.035,.06,.12);
  const arch={u:0,y0:2.39,spring:2.43,rise:.83,half:1.04};
  kit.material='glass';
  door.fill(arch,.072,12);
  kit.material='iron';
  for(let i=1;i<8;i++){
    const a=i*Math.PI/8;
    kit.beam(door.at(0,2.43,.1),door.at(1.035*Math.cos(a),2.43+.83*Math.sin(a),.1),.027,.028,f.out);
  }
  for(const sign of [-1,1]){
    const u=sign*2.04;
    disc(f,u,2.58,.44,.17,'stone',18);
    disc(f,u,2.58,.31,.2,'glass',18);
    kit.material='stone';
    f.block(u-.027,u+.027,2.28,2.88,.2,.24);
    f.block(u-.42,u+.42,threshold+.47,1.98,.12,.17);
    kit.material='glass';
    f.panel(u-.3,u+.3,threshold+.63,1.82,.18);
    kit.material='stone';
    f.block(u-.31,u+.31,1.39,1.45,.18,.22);
    turned(kit,sign*.91,.26,[[.25,S+.25],[.25,S+.47],[.157,S+.6],[.149,E-1.09],
      [.208,E-.98],[.262,E-.8],[.27,E-.58]],detail?8:16);
  }
  for(const u of [-3.65,-1.82,0,1.82,5.2]){
    const width=u===-3.65?.68:.79;
    kit.material='stone';
    f.block(u-width-.05,u+width+.05,S+.15,S+.33,.06,.53);
    rail(f,u-width,u+width,S+.33,.67,.375,'stone',detail);
  }
  // Only a corner on the diagonal carries an opening. Narrow vertical
  // strips on each facet used to read as six unrelated slots.
  const a=Math.SQRT1_2,g=facade(kit,-4.4-3.1*a,-3.1+3.1*a,-a,a);
  for(const o of [{u:0,half:.71,y0:.86,spring:2.43,rise:.72},
    {u:0,half:.64,y0:S+.57,spring:S+2.62,rise:0}]){
    kit.material='glass';g.fill(o,.032,10);
    kit.material='stone';g.surround(o,.16,.11,10);
    g.block(-.035,.035,o.y0,o.spring,.04,.096);
    g.block(-o.half,o.half,o.spring-.46,o.spring-.39,.04,.096);
  }
  kit.material='stone';
  g.block(-.88,.88,S+.08,S+.3,-.17,.48);
  rail(g,-.73,.73,S+.3,.71,.32,'stone',detail);
  for(let i=0;i<8;i++){
    const t=(i+.5)*Math.PI/16,nx=-Math.sin(t),nz=Math.cos(t);
    const b=facade(kit,-4.4+3.08*nx,-3.1+3.08*nz,nx,nz);
    kit.material='stone';
    b.block(-.345,.345,E,E+.75,-.22,.11);
    b.block(-.36,.36,E+.75,E+.87,-.25,.18);
  }
}
