import { facade, type Facade } from '../../src/world3d/landmarks/parts.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import type { House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';

// Santa Clara. Distances along the walls in metres. Only the elevations
// seen from the lanes replace the inferred openings. See esperanca-alecrim-579.
function windowAt(u:number, half=.48, y0=.94, y1=2.19):Hole {
  return {u,half,y0,y1,pane:'casement',sill:true};
}

function entrance(u:number,colour:string,y0:number,half=.46):Hole {
  return {u,half,y0,y1:y0+2.1,pane:'door',colour,raisedEntry:true,surveyedEntry:true,pedestrian:true};
}

// A freestanding screen or post is also visible from the yard.
function solid(f:Facade,a:number,b:number,lo:number,hi:number,back:number,front:number) {
  f.block(a,b,lo,hi,back,front);
  f.kit.quad(f.at(a,lo,back),f.at(b,lo,back),f.at(b,hi,back),f.at(a,hi,back),v3(-f.out.x,0,-f.out.z));
}

function rail(f:Facade,a:number,b:number,y:number,d:number,colour:string,near:boolean) {
  f.kit.material=colour;
  for (const z of [y+.06,y+.91]) solid(f,a,b,z,z+.047,d-.035,d+.035);
  const n=Math.ceil((b-a)/(near?.135:.28));
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n;
    solid(f,u-.014,u+.014,y+(i&&i!==n?.06:0),y+.93,d-.017,d+.017);
  }
}

function louvres(f:Facade,u:number,y:number,half:number,height:number,colour:string,near:boolean) {
  f.kit.material=colour;
  for(const sign of [-1,1]){
    const m=u+sign*half*.5, w=half*.5-.012;
    if(!near)continue;
    for (let z=y+.08;z<y+height-.055;z+=.075)
      f.block(m-w+.042,m+w-.042,z,z+.041,-.137,-.111);
    for(const x of [m-w,m+w-.038])f.block(x,x+.038,y,y+height,-.138,-.103);
  }
}

function chimneyHead(f:Facade,u:number,d:number,y:number,paired:boolean) {
  const k=f.kit;
  if(!paired){
    k.material='dark';
    for(const x of [u-.33,u+.33]) solid(f,x-.035,x+.035,y,y+.12,d-.19,d+.19);
    solid(f,u-.54,u+.54,y+.12,y+.18,d-.3,d+.3);
    return;
  }
  for(const x of [u-.206,u+.206]){
    k.material='dark';
    k.tri(f.at(x-.185,y,d+.18),f.at(x+.185,y,d+.18),f.at(x,y+.195,d+.18),f.out);
    k.tri(f.at(x-.185,y,d-.18),f.at(x+.185,y,d-.18),f.at(x,y+.195,d-.18),v3(-f.out.x,0,-f.out.z));
    k.material='white';
    for(const a of [-.205,.205]){
      k.quad(f.at(x+a,y,d+.23),f.at(x,y+.22,d+.23),f.at(x,y+.22,d-.23),f.at(x+a,y,d-.23),v3(0,1,0));
      k.quad(f.at(x+a,y-.025,d+.23),f.at(x,y+.195,d+.23),f.at(x,y+.195,d-.23),f.at(x+a,y-.025,d-.23),v3(0,-1,0));
      for(const depth of [d-.22,d+.22])k.beam(f.at(x+a,y,depth),f.at(x,y+.22,depth),.042,.05,f.out);
    }
  }
}

function hood(f:Facade,a:number,b:number,y:number,depth:number,posts:boolean,ground:number) {
  const k=f.kit;
  k.material='timber';
  for(const u of [a+.16,b-.16]){
    if(posts)solid(f,u-.054,u+.054,ground-.28,y-.15,depth-.22,depth-.11);
    k.beam(f.at(u,y-.139,depth-.09),f.at(u,y+depth*.25-.116,0),.105,.13,f.out);
  }
  solid(f,a+.04,b-.04,y-.21,y-.095,depth-.24,depth-.09);
  k.material='tile';
  const z=depth*.25;
  k.quad(f.at(a,y,depth),f.at(b,y,depth),f.at(b,y+z,0),f.at(a,y+z,0),v3(0,1,0));
  k.quad(f.at(a,y-.095,depth),f.at(b,y-.095,depth),f.at(b,y+z-.095,0),f.at(a,y+z-.095,0),v3(0,-1,0));
  f.panel(a,b,y-.095,y,depth);
  for(const u of [a,b])k.quad(f.at(u,y,depth),f.at(u,y+z,0),f.at(u,y+z-.095,0),f.at(u,y-.095,depth),
    v3(f.out.z,0,-f.out.x).multiplyScalar(u===a?-1:1));
}

// Short hips at the two ends of the awning over the blue door.
function hipHood(f:Facade,y:number) {
  const k=f.kit;
  k.material='timber';
  for(const u of [.43,2.77])k.beam(f.at(u,y-.29,.01),f.at(u,y-.084,.64),.075,.075,f.out);
  solid(f,.36,2.84,y-.115,y-.035,.55,.63);
  k.material='tile';
  for(const [dy,up] of [[0,1],[-.045,-1]]){
    const level=y+dy,top=level+.23,n=v3(0,up,0);
    k.quad(f.at(.22,level,.72),f.at(2.98,level,.72),f.at(2.37,top,0),f.at(.83,top,0),n);
    for(const [a,b] of [[.22,.83],[2.98,2.37]])
      k.tri(f.at(a,level,0),f.at(a,level,.72),f.at(b,top,0),n);
  }
  for(const [a,b] of [[.22,.83],[2.98,2.37]]){
    k.beam(f.at(a,y,.72),f.at(b,y+.23,0),.064,.066,v3(0,1,0));
    k.beam(f.at(a,y-.02,0),f.at(a,y-.02,.72),.04,.05,v3(0,1,0));
  }
  f.panel(.22,2.98,y-.045,y,.72);
}

function diagonalScreen(f:Facade,a:number,b:number,y:number,d:number) {
  const count=Math.ceil((b-a)/.33);
  for(let i=0;i<count;i++){
    const left=a+i*(b-a)/count,right=a+(i+1)*(b-a)/count;
    for(const [p,q] of [[left,right],[right,left]])
      f.kit.beam(f.at(p,y,d),f.at(q,y+.33,d),.052,.09,f.out);
  }
}

// The narrow entrance between the houses sits back from the two front gardens.
function setbackGate(f:Facade,y:number,near:boolean) {
  f.kit.material='white';
  solid(f,-6.05,-4.18,y-.17,y+.97,-.54,-.42);
  solid(f,-6.13,-5.99,y-.17,y+1.57,-.56,-.39);
  solid(f,-6.05,-4.2,y+1.29,y+1.36,-.56,-.4);
  solid(f,-5.01,-4.95,y+.95,y+1.34,-.53,-.42);
  if(near)diagonalScreen(f,-6,-5,y+.96,-.475);
  f.kit.material='iron';
  for(const u of [-4.94,-4.7,-4.46,-4.23])solid(f,u-.017,u+.017,y+.97,y+1.32,-.5,-.46);
  f.kit.material='ironGreen';
  solid(f,-7.12,-6.13,y+.22,y+.56,-.53,-.46);
  rail(f,-7.11,-6.14,y+.46,-.49,'ironGreen',near);
}

// Measured pavement at the gates, with the last point taken half a metre
// outside. drawnGround alone misses the kerb, particularly on the descent.
type Landing = readonly [top:number, end:number];
function gardenEntry(f:Facade,u:number,d:number,landing:Landing,sill:number|undefined,trim:string,near:boolean,terracotta=false) {
  const [top,end]=landing;
  const height=sill===undefined?top:sill-.018;
  const run=Math.min(.57,end-.12,d-.105);
  const count=terracotta?3:Math.ceil(Math.abs(height-top)/.14);
  const base=Math.min(top,height)-.82;
  f.kit.material=terracotta?'terracotta':'stone';
  if(sill!==undefined&&count)for(let i=0;i<count;i++){
    const level=height+(top-height)*i/count;
    solid(f,u-.555,u+.555,base,level,run*i/count,run*(i+1)/count);
  }
  solid(f,u-.555,u+.555,base,top,sill===undefined?d-.18:count?run:0,Math.max(end,d+.075));
  rail(f,u-.53,u+.53,top+.035,d,trim,near);
  for(const z of [.19,.76])solid(f,u-.63,u-.49,top+z,top+z+.036,d-.023,d+.023);
}

function garden(f:Facade,width:number,level:number,out:number,gate:number,finish:string,trim:string,near:boolean,open:boolean,
                landing:Landing,sill?:number,left=-width/2,right=width/2) {
  const k=f.kit;
  const base=level-.58;
  level=Math.max(level,landing[0]-.10);
  for(const [a,b] of [[left,gate-.58],[gate+.58,right]]){
    if(b-a<.08) continue;
    const top=level+(open?.64:.98);
    k.material=finish;
    solid(f,a,b,base,top,out-.13,out);
    if(trim==='azulejoBlue'){
      k.material=trim;solid(f,a,b,level+.35,level+.52,out-.14,out+.012);
    }
    if(open){
      k.material='white';
      if(near&&finish==='limeGrey')diagonalScreen(f,a,b,top,out-.07);
      else {
        const n=Math.ceil((b-a)/.23);
        for(let j=0;j<n;j++){
          const u=a+(b-a)*(j+.5)/n;
          solid(f,u-.041,u+.041,top,level+.97,out-.12,out-.01);
          if(near)solid(f,u-.069,u+.069,top+.035,top+.15,out-.13,out);
        }
      }
    }
    k.material=finish;
    solid(f,a-.01,b+.01,level+.965,level+1.027,out-.155,out+.015);
  }
  gardenEntry(f,gate,out-.075,landing,sill,trim,near);
  for(const x of [left+.065,right-.065]){
    k.material=finish;
    solid(f,x-.063,x+.063,base,level+.98,.005,out-.11);
  }
}

function pitchedPorch(f:Facade,u:number,y:number,d:number,ground:number){
  const k=f.kit;
  k.material='ironGreen';
  for(const a of [u-.68,u+.68]){
    solid(f,a-.074,a+.074,ground-.3,y,d-.23,d-.08);
    solid(f,a-.098,a+.098,y-.12,y,d-.25,d-.06);
  }
  k.material='timber';
  solid(f,u-.95,u+.95,y-.09,y+.04,d-.21,d-.07);
  k.tri(f.at(u-.95,y,d-.07),f.at(u+.95,y,d-.07),f.at(u,y+.32,d-.07),f.out);
  k.tri(f.at(u-.95,y,d-.07),f.at(u+.95,y,d-.07),f.at(u,y+.32,d-.07),v3(-f.out.x,0,-f.out.z));
  k.material='tile';
  for(const a of [u-1,u+1]){
    k.quad(f.at(a,y+.04,0),f.at(u,y+.34,0),f.at(u,y+.34,d),f.at(a,y+.04,d),v3(0,1,0));
    k.quad(f.at(a,y,0),f.at(u,y+.30,0),f.at(u,y+.30,d),f.at(a,y,d),v3(0,-1,0));
    k.beam(f.at(a,y+.02,0),f.at(a,y+.02,d),.048,.052,v3(0,1,0));
    k.beam(f.at(a,y+.04,d),f.at(u,y+.34,d),.09,.075,f.out);
  }
  f.block(u-.06,u+.06,y+.31,y+.4,0,d+.04);
}

// Wall and corrugated screen separating the narrow path of no.12 from the yard of no.14.
// The orthophoto puts its centre 2.2 m from the return of no.12.
function passageScreen(f:Facade,y:number) {
  const u=-6.1;
  f.kit.material='stoneOld';
  solid(f,u-.09,u+.09,y-.44,y+1.23,-4.75,1.51);
  solid(f,u-.09,u+.09,y-.44,y+1.43,-8.05,-4.75);
  f.kit.material='lead';
  solid(f,u-.032,u+.032,y+1.23,y+2.02,-4.75,1.28);
  solid(f,u-.032,u+.032,y+1.43,y+2.02,-8.05,-4.75);
  for(const d of [1.29,-1.82,-4.75,-8.01])solid(f,u-.057,u+.057,y+1.21,y+2.04,d-.034,d+.034);
}

// Divider at the descent between no.7 and no.9, with a low return at the corner of no.7.
function descentScreen(f:Facade,y:number) {
  f.kit.material='white';
  solid(f,5.42,5.57,y-1.6,y+1.03,-8.9,.76);
  solid(f,3.75,5.42,y-.9,y-.015,-.42,-.29);
  solid(f,4.27,4.41,y-1.08,y-.015,-2.36,-.42);
  solid(f,3.68,4.41,y-1.08,y-.015,-2.49,-2.36);
}

function middleRow(h:House,look:Look):Look{
  const roof=h.front?.profile, ring=h.outline;
  if(!roof || !ring)return look;
  const eight=h.seed===1889667781 && roof.eaves===113.18;
  const three=h.seed===1223310907 && roof.eaves===113.09;
  const ten=h.seed===962348036 && roof.eaves===113.25;
  if(h.seed===1179178608 && roof.eaves===113.97){
    // Retain the estimated courtyard openings beneath the surveyed low eave.
    return {...look,floors:[roof.eaves-h.floor],generatedWindows:false,holes(s,i,l){
      if(!s.first)return look.holes(s,i,l);
      const y1=roof.eaves-h.floor-.095;
      return [{u:-2.598,half:.66,y0:.67,y1,pane:'shutter',colour:'white'},
        {u:0,half:.66,y0:.67,y1,pane:'plain',colour:'white'},
        {u:2.598,half:.5,y0:0,y1,pane:'door',colour:'shutter',raisedEntry:true}];
    }};
  }
  if(!eight&&!three&&!ten)return passageRow(h,look);
  const width=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const gate=eight?1.27:three?-1.14:-1.19,depth=three?.85:1.66;
  const wall=ten?'yellow':'white', colour='ironGreen';
  const land=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,d);return look.land?.(p.x,p.z)??0;
  };
  const entry=(f:Facade)=>Math.max(0,...[-.48,.48].flatMap(a=>[land(f,gate+a,0),land(f,gate+a,.5)]))+.085;
  const windows=eight?[-2.92,-1.16,2.77]:three?[-2.64,1.27,2.93]:[-2.85,1.32,2.95];
  return {...look,wall,low:wall,band:eight?'limeSmoke':wall,frame:colour,wide:eight?.11:.056,deep:.14,
    floors:[roof.eaves-h.floor],base:eight?['limeSmoke',.94]:undefined,belts:undefined,
    generatedWindows:false,corners:undefined,grand:false,
    holes(s,i,l){
      if(!s.first){
        const holes=look.holes(s,i,l);
        return eight&&s.edge===4?holes.map(o=>({...o,y0:Math.max(o.y0,1.02)})):holes;
      }
      const door=entrance(gate,ten?'timber':'white',entry(s.f),.425);
      const slot:Hole={...windowAt(.11,.104,.99,2.19),grille:'bars',sill:false};
      const lights=windows.map((u,j):Hole=>{
        const w=windowAt(u,.47,.97,2.18);
        if(ten)return {...w,rollerFinish:colour,rollerDrop:[.035,.13,.61][j]};
        if(eight&&j===2)return {...w,half:.34};
        return {...w,pane:'shutter',colour};
      });
      return [...lights,door,slot].sort((a,b)=>a.u-b.u);
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0],near=!detail,y0=y+entry(f);
      // Ground sampled on the gate line, beyond the wall interpolation.
      const landing:Landing=three?[110.33,.945]:eight?[110.494,1.685]:[110.397,1.695];
      const level=Math.max(y-(three?.365:eight?.07:.04),landing[0]-.10);
      garden(f,width,level,depth,gate,wall,three?'ironWhite':colour,near,false,landing,y0);
      chimneyHead(f,(eight?4.23:three?3.64:4.4)-width/2,eight?-.31:three?-.34:-.33,eight?115.16:three?115.42:115.27,true);
      if(!ten)for(const u of windows){
        if(eight&&u>0){
          k.material=colour;
          for(const j of [u-.54,u+.54])f.block(j-.15,j+.15,y+.97,y+2.18,.015,.065);
        }else louvres(f,u,y+.97,.46,1.21,colour,near);
      }
      if(three){
        k.material='ironWhite';
        for(const [a,b] of [[-width/2,gate-.58],[gate+.58,width/2]]){
          solid(f,a,b,level+1.15,level+1.19,depth-.08,depth-.04);
          for(const j of [a+.04,b-.04,(a+b)/2])solid(f,j-.02,j+.02,level+1,level+1.19,depth-.09,depth-.03);
        }
        f.block(gate-.73,gate+.73,y0+2.33,y0+2.37,0,.48);
      }else if(ten) pitchedPorch(f,gate,y0+2.19,1.5,level);
      else {
        hood(f,.46,2.76,y0+2.24,1.49,false,level);
        k.material=colour;
        for(const u of [.82,2.39])solid(f,u-.08,u+.08,level-.18,y0+2.16,1.21,1.38);
      }
    }};
}

function passageRow(h:House,look:Look):Look{
  const roof=h.front?.profile, ring=h.outline;
  if(!roof || !ring)return look;
  const five=h.seed===703301527 && roof.eaves===113.08;
  const twelve=h.seed===843815367 && roof.eaves===113.15;
  const pale=h.seed===401648446 && roof.eaves===114.1;
  const red=h.seed===103206564 && roof.eaves===115.15;
  if(!five&&!twelve&&!pale&&!red)return descentRow(h,look);
  const width=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const gate=five?1.31:twelve?1.38:0;
  const land=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,d);return look.land?.(p.x,p.z)??0;
  };
  const entry=(f:Facade)=>Math.max(0,...[-.5,.5].flatMap(a=>[land(f,gate+a,0),land(f,gate+a,.5)]))+.09;
  const floors=[roof.eaves-h.floor];
  if(pale||red)return {...look,floors,generatedWindows:false,holes(s,i,l){
    if(!s.first)return look.holes(s,i,l);
    const y0=entry(s.f);
    return [{u:0,y0,y1:Math.min(y0+2.15,floors[0]-.1),half:.5,pane:'door',colour:pale?'timber':'door'}];
  }};
  const frame=five?'white':'slate',band=five?'limeDark':'lead';
  const windows=five?[-2.97,-1.22,2.88]:[-2.73,-1.01,2.91];
  return {...look,wall:'white',low:'white',band,frame,wide:.115,deep:.14,floors,
    base:[band,.95],belts:undefined,generatedWindows:false,corners:undefined,grand:false,
    holes(s,i,l){
      if(twelve&&s.edge===3)return [];
      if(!s.first)return look.holes(s,i,l);
      const slot:Hole={...windowAt(.24,.096,1.02,2.15),grille:'bars',sill:false};
      const lights=windows.map((u,j):Hole=>five?{...windowAt(u,.47,.97,2.17),rollerFinish:'limeGrey',rollerDrop:[.91,.04,.32][j]}
        :{...windowAt(u,.47,.97,2.17),pane:'shutter',colour:frame});
      return [lights[0],lights[1],slot,entrance(gate,frame,entry(s.f),.42),lights[2]];
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0],near=!detail,y0=y+entry(f);
      const level=y+(five?-.32:-.04),depth=five?.83:1.64;
      const landing:Landing=five?[110.23,.925]:[110.385,1.695];
      garden(f,width,level,depth,gate,five?'limeGrey':'limeDark',five?'iron':'lead',near,five,landing,y0,five?-width/2:-6.1);
      chimneyHead(f,(five?4.12:4.26)-width/2,five?-.33:-.34,five?115.34:115.29,true);
      if(five){
        k.material='limeGrey';
        const a=gate-.85,b=gate+.85,z=y0+2.36;
        k.quad(f.at(a,z,0),f.at(b,z,0),f.at(b,z-.13,.68),f.at(a,z-.13,.68),v3(0,1,0));
        k.quad(f.at(a,z,0),f.at(b,z,0),f.at(b,z-.13,.68),f.at(a,z-.13,.68),v3(0,-1,0));
        for(let u=a;u<b;u+=.105)k.beam(f.at(u,z,0),f.at(u,z-.13,.68),.044,.034,f.out);
      }else {
        passageScreen(f,y);
        for(const u of windows)louvres(f,u,y+.97,.46,1.2,frame,near);
        k.material='iron';
        for(const [a,b] of [[-6.1,gate-.58],[gate+.58,width/2]]){
          const base=Math.max(level,landing[0]-.10);
          solid(f,a,b,base+1.23,base+1.26,depth-.08,depth-.04);
          for(const j of [a+.04,b-.04,(a+b)/2])solid(f,j-.038,j+.038,base+1,base+1.25,depth-.1,depth-.02);
        }
      }
    }};
}

function descentRow(h:House,look:Look):Look{
  const roof=h.front?.profile, ring=h.outline;
  if(!roof || !ring)return look;
  const seven=h.seed===1174495015 && roof.eaves===113.08;
  const nine=h.seed===1131132300 && roof.eaves===113.13;
  const long=h.seed===923629691 && roof.eaves===115.07;
  const low=h.seed===885083565 && roof.eaves===114.12;
  if(!seven&&!nine&&!long&&!low)return junctionRow(h,look);
  const floors=[roof.eaves-h.floor];
  if(long||low)return {...look,floors,generatedWindows:false,holes(s){
    // Retain the unverified openings on the same axes as the baseline.
    const plain=(u:number):Hole=>({u,half:long?.765:.698,y0:.95,y1:2.2,pane:long?'plain':'shutter',colour:'white'});
    if(s.first){
      const u=long?3.489:1.251;
      const y0=.08+Math.max(0,...[-.5,.5].flatMap(a=>[0,.5].map(d=>{
        const p=s.f.at(u+a,0,d);return look.land?.(p.x,p.z)??0;
      })));
      const door:Hole={u,half:.5,y0,y1:Math.min(y0+2.15,floors[0]-.09),pane:'door',colour:long?'shutter':'timber'};
      return long?[plain(-u),plain(0),door]:[plain(-u),door];
    }
    if(s.edge===2||s.edge===(long?4:1))return [plain(0)];
    return long&&s.edge===3?[plain(-3.16)]:[];
  }};
  const width=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const gate=seven?-1.31:1.37,wall=seven?'white':'limeRose',blue='limeSky';
  const windows=seven?[-2.85,1.02,2.52]:[-3.05,-1.34,1.48,3.04];
  return {...look,wall,low:wall,band:seven?'white':blue,frame:'white',wide:seven?.045:.14,deep:.14,
    floors,base:seven?undefined:[blue,.99],belts:undefined,generatedWindows:false,corners:undefined,grand:false,
    paintSides:true,screenOnly:nine||look.screenOnly,sideBase:nine?{...look.sideBase,5:{ground:'-',rows:[],wall:blue}}:look.sideBase,
    holes(s,i,l){
      if(!s.first){
        if(seven&&s.edge===1)return [];
        if(seven&&s.edge===4)return [
          {u:-1.245,half:.772,y0:.95,y1:2.2,pane:'shutter',colour:'white'},
          {u:1.245,half:.772,y0:.95,y1:2.2,pane:'plain',colour:'white'}];
        const original=look.holes(s,i,l);
        if(nine&&s.edge===5)return original.filter(o=>o.u< -1.5);
        return original.map(o=>({...o,y1:Math.min(o.y1,nine?2.02:2.2)}));
      }
      const slot:Hole={...windowAt(nine?.02:-.32,.1,1.02,2.17),pane:'plain',grille:nine?'bars':undefined,sill:false};
      const lights=windows.map(u=>windowAt(u,seven?.37:.44,.99,2.16));
      return seven?[lights[0],entrance(gate,'white',.085,.41),slot,lights[1],lights[2]]
        :[lights[0],lights[1],slot,lights[2],lights[3]];
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0];
      garden(f,width,y-(seven?.265:.28),seven?.84:.88,gate,'white','ironWhite',!detail,false,
        seven?[110.232,.92]:[110.37,.91],seven?y+.085:undefined,seven?-width/2:-width/2-2.36,seven?5.5:width/2);
      chimneyHead(f,(seven?3.21:4.09)-width/2,seven?-.34:-.29,seven?115.21:115.09,true);
      if(seven){
        descentScreen(f,y);
        k.material='white';
        for(const u of windows)for(const sign of [-1,1]){
          const x=u+sign*.566;
          f.block(x-.151,x+.151,y+.99,y+2.16,.009,.066);
          if(!detail)for(let v=1.07;v<2.11;v+=.072)f.block(x-.119,x+.119,y+v,y+v+.03,.065,.084);
        }
        hood(f,gate-.88,gate+.88,y+2.31,.84,false,y);
        k.material='timber';
        for(const x of [gate-.67,gate+.67])k.beam(f.at(x,y+1.93,0),f.at(x,y+2.21,.6),.072,.075,f.out);
      }else{
        // The last two windows have a common blue surround. There is no street door.
        k.material=blue;
        f.block(1.95,2.57,y+.95,y+2.30,.001,.012);
      }
    }};
}

function fan(f:Facade,u:number,y:number) {
  const k=f.kit;
  k.material='glass';
  for(let i=0;i<5;i++){
    const a=i*Math.PI/5+.055,b=(i+1)*Math.PI/5-.055;
    const at=(t:number,r:number)=>f.at(u+r*Math.cos(t),y+r*Math.sin(t),-.092);
    k.quad(at(a,.07),at(a,.31),at(b,.31),at(b,.07),f.out);
  }
}

// Two shallow pointed crests on the raised centre panel of the upper storey.
function centrePanel(f:Facade,y:number) {
  const k=f.kit;
  const bottom=y+.08,top=y+2.31;
  k.quad(f.at(-.435,bottom,.056),f.at(.435,bottom,.056),f.at(.29,top,.056),f.at(-.29,top,.056),f.out);
  for(const sign of [-1,1]){
    const a=sign*.435,b=sign*.29,u=sign*.145;
    k.quad(f.at(a,bottom,0),f.at(a,bottom,.056),f.at(b,top,.056),f.at(b,top,0),v3(sign*f.out.z,0,-sign*f.out.x));
    k.tri(f.at(u-.145,top,.056),f.at(u+.145,top,.056),f.at(u,top+.3,.056),f.out);
    for(const w of [-.145,.145])k.beam(f.at(u+w,top,.034),f.at(u,top+.3,.034),.039,.078,f.out);
  }
  f.block(-.435,.435,bottom-.032,bottom,0,.056);
}

function junctionRow(h:House,look:Look):Look{
  const roof=h.front?.profile, ring=h.outline;
  if(!roof || !ring)return look;
  const tall=h.seed===7086976 && roof.eaves===116.39;
  const yard=h.seed===1318751065 && roof.eaves===114.2;
  const end=h.seed===559102257 && roof.eaves===112.96;
  const corner=h.seed===1382466140 && roof.eaves===113.06;
  if(!tall&&!yard&&!end&&!corner)return courtRow(h,look);
  const width=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const gate=tall?-1.17:end?-1.19:corner?1.27:-1.335;
  const base=(f:Facade)=>Math.max(0,...[-.5,.5].flatMap(a=>[0,.5].map(d=>{
    const p=f.at(gate+a,0,d);return look.land?.(p.x,p.z)??0;
  })))+(corner?.23:.09);
  if(yard)return {...look,floors:[roof.eaves-h.floor],generatedWindows:false,holes(s){
    if(s.first)return [entrance(gate,'red',base(s.f),.5)];
    return s.edge===1?[{u:0,half:.625,y0:.95,y1:2.2,pane:'plain',colour:'white'}]:[];
  }};
  const wall=tall?'limeFaint':end?'white':'limeCream',colour=tall?'white':'ironGreen';
  const windows=tall?[-2.51,1.14,2.58]:end?[-2.85,1.19,2.97]:[-2.78,-1.03,2.92];
  const floors=tall?[3.08,roof.eaves-h.floor-3.08]:[roof.eaves-h.floor];
  return {...look,wall,low:wall,band:tall?'limeGrey':wall,frame:colour,wide:.081,deep:.14,
    floors,base:undefined,belts:undefined,generatedWindows:false,corners:undefined,grand:false,railFinish:'ironGreen',
    loggiaOpen:tall||look.loggiaOpen,
    holes(s,i,l){
      if(!s.first){
        if(tall)return s.edge===3&&i?[{u:-2.06,half:.79,y0:.15,y1:2.38,pane:'loggia'}]:[];
        if(end&&s.edge===1)return [];
        return look.holes(s,i,l).map(o=>({...o,y0:corner&&s.edge===5?Math.max(1.34,o.y0):o.y0,y1:Math.min(o.y1,1.89)}));
      }
      if(i)return [-1.17,1.17].map(u=>({...windowAt(u,.435,.17,2.29),rollerFinish:'white',rollerDrop:u<0?1:.27}));
      const y0=base(s.f);
      const door=entrance(gate,'white',y0,.407);
      const slot:Hole={...windowAt(.035,.089,.98,2.18),grille:'bars',sill:false};
      const lights=windows.map((u,j):Hole=>{
        const w=windowAt(u,tall?.42:.46,.99,2.17);
        if(tall)return {...w,rollerFinish:'white',rollerDrop:[.5,.47,.44][j]};
        if(end&&!j)return {...w,half:.352};
        return {...w,pane:'shutter',colour};
      });
      return corner?[lights[0],lights[1],slot,door,lights[2]]:[lights[0],door,slot,lights[1],lights[2]];
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0],near=!detail,y0=y+base(f);
      const landing:Landing=tall?[110.515,1.525]:end?[110.53,.61]:[110.685,1.885];
      const level=landing[0]-.08,depth=tall?1.42:end?.64:1.88;
      if(tall)garden(f,width,level,depth,gate,wall,'ironWhite',near,true,landing,y0);
      else {
        gardenEntry(f,gate,depth-.08,landing,y0,'ironGreen',near,corner);
        for(const [a,b] of [[-width/2,gate-.58],[gate+.58,width/2]]){
          k.material=wall;
          solid(f,a,b,level-1.08,level+.26,depth-.16,depth);
          const n=Math.ceil((b-a)/2.3);
          for(let j=0;j<=n;j++){
            const u=a+.079+(b-a-.158)*j/n;
            solid(f,u-.078,u+.078,level+.26,level+1.06,depth-.175,depth+.012);
          }
          k.material='ironGreen';
          solid(f,a,b,level+.91,level+.956,depth-.102,depth-.06);
          if(corner&&near){
            for(let u=a+.12;u<b;u+=.16)solid(f,u-.007,u+.007,level+.26,level+.94,depth-.087,depth-.073);
            for(let v=.37;v<.9;v+=.16)solid(f,a,b,level+v,level+v+.013,depth-.087,depth-.073);
          }
        }
      }
      if(tall){
        for(const u of [-1.17,1.17])rail(f,u-.49,u+.49,levels[1]+.17,.155,'ironGreen',near);
        k.material='limeFaint';
        // Plaster on the step between roofs, along the two measured intersections.
        k.quad(f.at(-.417,113.15,-10.751),f.at(-3.593,114.068,-10.714),
          f.at(-3.591,116.371,-10.622),f.at(-.421,116.342,-10.623),v3(-f.out.x,0,-f.out.z));
        centrePanel(f,levels[1]);
        const [a,b]=ring[3],[c,d]=ring[4],l=Math.hypot(c-a,d-b);
        const flank=facade(k,(a+c)/2,(b+d)/2,(b-d)/l,(c-a)/l);
        rail(flank,-2.83,-1.29,levels[1]+.15,.056,'ironGreen',near);
        hood(flank,-3.43,-.12,levels[1]-.59,.84,false,y);
        k.material='white';
        solid(flank,-2.16,-2.05,y-.12,levels[1]-.75,.61,.72);
        hood(f,gate-.81,gate+.81,y0+2.29,.89,false,y);
      }else{
        chimneyHead(f,(end?3.76:4.67)-width/2,end?-.46:-.31,end?115.34:115.21,true);
        fan(f,gate,y0+1.69);
        for(const u of windows){
          if(end&&u<0){
            k.material=colour;
            for(const sign of [-1,1]){
              const x=u+sign*.561;
              f.block(x-.168,x+.168,y+.99,y+2.17,.006,.052);
              if(near)for(let v=1.04;v<2.14;v+=.08)f.block(x-.144,x+.144,y+v,y+v+.041,.051,.07);
            }
          }else louvres(f,u,y+.99,.453,1.18,colour,near);
        }
        if(end){
          hood(f,-3.56,-.52,y0+2.24,.81,false,y);
          const [a,b]=ring[1],[c,d]=ring[2],l=Math.hypot(c-a,d-b);
          const side=facade(k,(a+c)/2,(b+d)/2,(b-d)/l,(c-a)/l);
          k.material='iron';
          for(const u of [-2.31,-.58,1.16]){
            side.block(u-.019,u+.019,y-1.6,y+1.91,1.28,1.32);
            side.block(u-.019,u+.019,y+1.89,y+1.93,0,1.34);
          }
          side.block(-2.33,1.18,y+1.89,y+1.93,1.29,1.33);
        }else{
          k.material='wine';
          f.block(gate-.85,gate+.91,y0+2.155,y0+2.204,0,.7);
          k.material='ironGreen';
          for(const u of [gate-.67,gate+.67]){
            k.beam(f.at(u,y0+2.46,0),f.at(u,y0+2.19,.67),.024,.024,f.out);
            k.beam(f.at(u,y0+.89,0),f.at(u,landing[0]+.89,.59),.045,.045,f.out);
            for(const t of [.22,.52,.9])solid(f,u-.018,u+.018,level-.46,y0+.89-t*(y0-landing[0]),.59*t-.016,.59*t+.016);
          }
        }
      }
      if(tall||end){
        k.material='timber';
        for(const u of [gate-.54,gate+.54])k.beam(f.at(u,y0+1.83,0),f.at(u,y0+2.16,.52),.073,.076,f.out);
      }
    }};
}

function courtRow(h:House,look:Look):Look{
  const roof=h.front?.profile;
  if(!roof)return look;
  const small=h.seed===204275171 && roof.eaves===111.69;
  const sheet=h.seed===589076709 && roof.eaves===112.62;
  const deep=h.seed===142694931 && roof.eaves===112.91;
  const porch=h.seed===775877996 && roof.eaves===114.11;
  if(!small&&!sheet&&!deep&&!porch)return alecrim(h,look);
  return {...look, floors:[roof.eaves-h.floor],generatedWindows:false,grand:false,belts:undefined,
    holes(s){
      if(porch)return [];
      if(!s.first)return small&&s.edge===1?[{u:0,half:.627,y0:.95,y1:2.2,pane:'plain',colour:'white'}]:[];
      const step=Math.max(0,...[-.5,.5].flatMap(u=>[0,.5].map(d=>{
        const p=s.f.at(u,0,d);return look.land?.(p.x,p.z)??0;
      })))+.09;
      return [entrance(0,sheet?'iron':'shutter',step,.5)];
    }};
}

// Open lean-to on the gable of 6245. Keep the path underneath visible.
export function isEsperancaCanopy(h:House,year:number) {
  if(year!==2026||h.seed!==775877996||h.front?.from!==2026||h.outline?.length!==4)return false;
  const profile=h.front.profile, slope=profile?.measured?.roof.slopes[0];
  return profile?.eaves===114.11&&slope?.[0]===.3664&&slope[1]===.10982&&slope[2]===114.115;
}

const postStations=[.045,.51,.96];

/** At walking height only the mesh and its line of three posts are solid. */
export function esperancaFence(h:House):P[] {
  const [a,,,d]=h.outline!;
  const dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz);
  const at=(t:number,u:number):P=>[a[0]+t*dx-u*dz/l,a[1]+t*dz+u*dx/l];
  const start=postStations[0]-.05/l,end=postStations[2]+.05/l;
  return [at(start,-.05),at(start,.05),at(end,.05),at(end,-.05)];
}

export function esperancaCanopy(k:MeshKit,h:House,detail:number) {
  const ring=h.outline, plane=h.front?.profile?.measured?.roof.slopes[0];
  if(!ring||!plane)return;
  const [[x,z]]=ring,up=v3(0,1,0),right=v3(1,0,0);
  const top=ring.map(([a,b])=>v3(a,plane[2]+(a-x)*plane[0]+(b-z)*plane[1],b));
  const underside=top.map(p=>p.clone().addScaledVector(up,-.11));
  k.material='tile';
  k.loft(underside,top,[true,true]);
  const [a,b,c,d]=underside;
  k.material='timber';
  k.beam(a,d,.12,.15,up);
  k.beam(b,c,.12,.15,up);
  const n=detail?3:12;
  for(let i=0;i<=n;i++)k.beam(a.clone().lerp(d,i/n),b.clone().lerp(c,i/n),.083,.12,up);
  k.material='ironGreen';
  for(const t of postStations){
    const p=a.clone().lerp(d,t),base=v3(p.x,h.foot-.28,p.z);
    k.beam(base,p,.089,.089,right);
    if(!detail)k.beam(p.clone().addScaledVector(up,-.5),a.clone().lerp(d,t<.8?t+.09:t-.09),.059,.059,up);
  }
  if(detail>1)return;
  const point=(t:number,y:number)=>{const p=a.clone().lerp(d,t);p.y=y;return p;};
  for(let i=0;i<=10;i++)k.beam(point(.045,h.floor-.35+i*.251),point(.96,h.floor-.35+i*.251),.012,.012,up);
  for(let i=0;i<=32;i++){
    const t=.045+.915*i/32;
    k.beam(point(t,h.floor-.35),point(t,h.floor+2.16),.012,.012,right);
  }
}

// The two gates share the same rise. Their lower transoms follow the uphill street.
function archedGate(f:Facade,u:number,base:number,top:number) {
  f.kit.material='stone';
  solid(f,u-.56,u+.56,base-.29,base-.025,2.2,2.36);
  f.kit.material='ironGreen';
  solid(f,u-.54,u+.54,base,base+.5,2.24,2.29);
  for(const y of [base+.18,top-.16])solid(f,u-.61,u-.51,y,y+.036,2.24,2.29);
  const crown=(x:number)=>top+.23*Math.cos((x-u)*Math.PI/1.08);
  for(let j=0;j<=8;j++){
    const x=u-.54+.135*j;
    solid(f,x-.018,x+.018,base+.48,crown(x),2.24,2.29);
    if(j)f.kit.beam(f.at(x-.135,crown(x-.135),2.27),f.at(x,crown(x),2.27),.049,.055,f.out);
  }
}

function alecrim(h:House,look:Look):Look{
  const roof=h.front?.profile, ring=h.outline;
  if(!roof||!ring)return look;
  const rear=h.seed===1983613641 && roof.eaves===113.63;
  const main=h.seed===1350706608 && roof.eaves===114.96;
  const low=h.seed===224196642 && roof.eaves===112.79;
  const high=h.seed===525565868 && roof.eaves===116.57;
  if(!rear&&!main&&!low&&!high)return look;
  const wall=low?'limeCream':'white';
  const base=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,d);return look.land?.(p.x,p.z)??0;
  };
  const threshold=(f:Facade,u:number)=>Math.max(0,...[-.5,.5].flatMap(a=>[0,.5].map(d=>base(f,u+a,d))))+.115;
  const w=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const lights=[-3.18,-1.27,2.95];
  return {...look,wall,low:wall,band:wall,base:undefined,corners:undefined,belts:undefined,
    floors:[roof.eaves-h.floor],generatedWindows:false,grand:false,wide:.067,deep:.12,
    frame:high?'iron':'white',
    holes(s) {
      if(!s.first)return [];
      if(low)return [];
      if(rear)return [entrance(1.37,'timber',threshold(s.f,1.37),.5)];
      if(high)return [windowAt(-1.07,.42,114.05-h.floor,116.19-h.floor),
        {...windowAt(.52,.9,114.21-h.floor,116.17-h.floor),pane:'plain'}];
      const y=threshold(s.f,1.22);
      return [windowAt(lights[0],.46,y+.89,y+2.17),windowAt(lights[1],.46,y+.89,y+2.17),
        entrance(1.22,'white',y),windowAt(lights[2],.46,y+.89,y+2.17)];
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0];
      if(rear){
        const top=y+threshold(f,1.37);
        k.material='stone';
        for(let i=0;i<3;i++)f.block(.82,1.92,h.foot-.1,top-i*.165,0,.24*(i+1));
        return;
      }
      if(low){
        const [a,b]=ring[2],[c,d]=ring[3],l=Math.hypot(c-a,d-b);
        const mesh=facade(k,(a+c)/2,(b+d)/2,(b-d)/l,(c-a)/l);
        k.material='dark';
        mesh.panel(-l/2+.065,l/2-.065,111.04,112.69,.019);
        k.material='timber';
        solid(mesh,-l/2,l/2,112.675,112.772,.003,.086);
        for(const x of [-l/2+.09,0,l/2-.09])solid(mesh,x-.055,x+.055,112.57,112.754,.066,.155);
        k.material='ironWhite';
        for(const x of [-l/2+.09,0,l/2-.09])mesh.block(x-.031,x+.031,111,112.71,.018,.081);
        if(!detail)for(const dir of [-1,1])for(let i=-2.95;i<1.38;i+=.183){
          const a=Math.max(i,-1.38),b=Math.min(i+1.63,1.38);
          k.beam(mesh.at(dir*a,111.05+a-i,.045),mesh.at(dir*b,111.05+b-i,.045),.014,.014,mesh.out);
        }
        // Firebox and flue in the patio, against the return of the low wall.
        const [p,q]=ring[8],dx=ring[0][0]-p,dz=ring[0][1]-q,r=Math.hypot(dx,dz);
        const side=facade(k,(p+ring[0][0])/2,(q+ring[0][1])/2,-dz/r,dx/r);
        k.material='stone';
        side.block(.59,1.78,h.foot-.09,y+1.86,0,.62);
        solid(side,.97,1.4,y+1.86,y+2.92,.1,.51);
        k.material='dark';
        side.panel(.71,1.66,y+.05,y+.64,.63);
        side.panel(.71,1.66,y+.77,y+1.58,.63);
        if(!detail)for(const h of [.9,1,1.1])
          side.block(.71,1.66,y+h,y+h+.016,.63,.66);
        return;
      }
      if(high){
        k.material='white';
        f.block(-w/2,w/2,113.78,114,0,.83);
        k.material='iron';
        for(const z of [114.1,114.54,114.97]){
          solid(f,-w/2,w/2,z,z+.04,.761,.805);
          solid(f,w/2-.04,w/2,z,z+.04,0,.8);
        }
        for(const u of [-w/2+.02,-.51,w/2-.02])solid(f,u-.02,u+.02,114,115,.76,.81);
        return;
      }
      const gate=1.22,z=y+threshold(f,gate),level=y+base(f,gate,2.36);
      chimneyHead(f,4.29-w/2,-.34,117.35,true);
      hood(f,.02,w/2,z+2.49,2.19,true,y);
      k.material='ironWhite';
      solid(f,.045,.126,y-.39,z+2.5,2.16,2.245);
      solid(f,.02,w/2,z+2.42,z+2.5,2.18,2.25);
      for(const u of lights){
        if(!detail){
          k.material='white';
          for(const x of [u-.225,u+.225])f.block(x-.012,x+.012,z+.89,z+2.17,-.121,-.086);
          f.block(u-.46,u+.46,z+1.27,z+1.297,-.121,-.086);
        }
        k.material='ironGreen';
        for(const sign of [-1,1]){
          const m=u+sign*.704;
          f.block(m-.205,m+.205,z+.87,z+2.19,0,.061);
          if(!detail)for(let v=.96;v<2.17;v+=.068)f.block(m-.178,m+.178,z+v,z+v+.03,.061,.084);
        }
      }
      for(const [a,b] of [[-w/2,gate-.56],[gate+.56,w/2]]){
        k.material='white';solid(f,a,b,level-1.1,level+.89,2.2,2.36);
        rail(f,a,b,level+.86,2.27,'ironGreen',!detail);
      }
      // Include the actual road surface, currently extending under both gates.
      archedGate(f,gate,111.625,level+1.83);
      // Separate arched gate to the side passage under the lean-to.
      k.material='white';
      solid(f,-5.96,-5.66,110.38,112.52,2.19,2.36);
      solid(f,-4.54,-w/2,110.38,112.52,2.19,2.36);
      solid(f,-4.49,-4.32,110.38,112.52,-.72,2.21);
      archedGate(f,-5.1,111.055,112.25);
      k.material='stone';
      for(let j=0;j<3;j++)f.block(gate-.55,gate+.55,level-.35,z-j*(z-level)/3,0,.25*(j+1));
    }};
}

export function ruaEsperanca579(h:House,look:Look):Look {
  const seed=h.seed, ring=h.outline, profile=h.front?.profile;
  if(!profile?.measured || !ring)return look;
  const pink=seed===1699358890 && profile.eaves===116.94;
  const white=seed===380343303 && profile.eaves===113.55;
  const green=seed===1958156398 && profile.eaves===113.17;
  const blue=seed===109187274 && profile.eaves===113.07;
  if(!pink&&!white&&!green&&!blue)return middleRow(h,look);
  const colour=blue?'azulejoBlue':green?'ironGreen':pink?'ironWhite':'dark';
  const gate=pink?-1.12:white?1.13:green?-1.12:1.04;
  const width=Math.hypot(ring[1][0]-ring[0][0],ring[1][1]-ring[0][1]);
  const wall=pink?'limeSalmon':'white';
  const floors=pink?[3.4,profile.eaves-h.floor-3.4]:[profile.eaves-h.floor];
  const land=(f:Facade,u:number,d:number)=>{
    const p=f.at(u,0,d);
    return look.land?.(p.x,p.z) ?? 0;
  };
  const sill=(f:Facade,u:number)=>Math.max(0,...[-.48,.48].flatMap(x=>[land(f,u+x,0),land(f,u+x,.5)]))+(pink?.36:.105);
  return {...look,wall,low:wall,band:blue?'azulejoBlue':'white',frame:colour,wide:blue?.105:.071,deep:.14,
    floors,grand:false,corners:undefined,base:blue?['azulejoBlue',.93]:undefined,generatedWindows:false,belts:undefined,
    railFinish:pink?'ironWhite':look.railFinish,loggiaOpen:pink||look.loggiaOpen,
    holes(s,i,l){
      if(s.first){
        const y=sill(s.f,gate);
        if(pink){
          if(i)return [-1.12,1.08].map(u=>({...windowAt(u,.54,.22,2.38),rollerDrop:u<0?1:.75,rollerFinish:'white'}));
          return [windowAt(-2.66,.47,y+.91,y+2.11),entrance(gate,'white',y,.52),
            {...windowAt(0,.18,y+.91,y+2.11),grille:'bars'},windowAt(1.05,.53,y+.91,y+2.11),windowAt(2.69,.49,y+.91,y+2.11)];
        }
        const door=entrance(gate,green?'white':blue?'doorMaroon':'iron',y);
        const slot:Hole={...windowAt(0,.098,.98,2.18),pane:'plain',grille:'bars',sill:false};
        if(white)return [windowAt(-3.01),windowAt(-1.07),slot,door,windowAt(3.01)];
        const closed=(u:number,half=.48):Hole=>({...windowAt(u,half),pane:'shutter',colour});
        return green?[closed(-3),door,slot,closed(1.04),closed(3.01)]
          :[closed(-3.11,.55),closed(-1.14,.55),slot,door,closed(3.06,.53)];
      }
      if(pink){
        if(s.edge===1)return [];
        if(s.edge===3)return i?[{u:.71,half:1.07,y0:.12,y1:2.55,pane:'loggia',surveyedEntry:true}]:[];
      }
      if(blue && s.edge===5)return [];
      if(white && s.edge===5)return [{...windowAt(-2.41,.4,.79,2.69),pane:'dark'}];
      return look.holes(s,i,l);
    },
    front(f,levels,_top,detail){
      const k=f.kit,y=levels[0],near=!detail;
      const y0=y+sill(f,gate);
      const landing:Landing=pink?[110.958,.988]:white?[110.863,1.15]:green?[110.552,1.68]:[110.395,.945];
      garden(f,width,y+land(f,gate,.5),pink?.68:white?.88:green?1.32:.76,gate,pink?'rubbleWarm':'white',colour,near,white||green,landing,y0);
      if(pink){
        for(const u of [-1.12,1.08])rail(f,u-.58,u+.58,levels[1]+.2,.15,'ironWhite',near);
        k.material='white';
        const centre=levels[1]+.68*floors[1];
        if(detail<2)for(const u of [-.375*width,.375*width]){
          f.block(u-.256,u+.256,centre-.025,centre+.025,.024,.083);
          f.block(u-.019,u+.019,centre+.025,centre+.256,.024,.083);
        }
        k.material=wall;
        centrePanel(f,levels[1]);
        const [a,b]=ring[1], [c,d]=ring[2],l=Math.hypot(c-a,d-b);
        const side=facade(k,(a+c)/2,(b+d)/2,(b-d)/l,(c-a)/l);
        k.material='ironWhite';
        for(const u of [-l/2+.3,l/2-.3])side.block(u-.054,u+.054,y-.2,profile.eaves-.13,0,.1);
        const [p,q]=ring[3], dx=p-c,dz=q-d,r=Math.hypot(dx,dz);
        const link=facade(k,(c+p)/2,(d+q)/2,-dz/r,dx/r);
        rail(link,-r/2,r/2,levels[1]+.06,.07,'ironWhite',near);
        hood(link,-r/2,r/2,levels[1]+2.34,.68,false,y);
        const [mx,mz]=ring[4], span=Math.hypot(mx-p,mz-q);
        const flank=facade(k,(mx+p)/2,(mz+q)/2,(q-mz)/span,(mx-p)/span);
        rail(flank,-.36,1.78,levels[1]+.12,.038,'ironWhite',near);
        const boundary=facade(k,-1103.3,1240.8,-1,0);
        k.material='ironWhite';
        const bottom=(x:number)=>groundAt(x)+.055;
        function groundAt(x:number){return y+.96+(x+2.61)*.112;}
        for(const x of [-1.97,-.67]){
          const a=x-.64,b=x+.64;
          k.quad(boundary.at(a,bottom(a),0),boundary.at(b,bottom(b),0),boundary.at(b,y+2.69,0),boundary.at(a,y+2.69,0),boundary.out);
          k.quad(boundary.at(a,bottom(a),-.022),boundary.at(b,bottom(b),-.022),boundary.at(b,y+2.69,-.022),boundary.at(a,y+2.69,-.022),v3(1,0,0));
          k.beam(boundary.at(a,bottom(a),-.011),boundary.at(b,bottom(b),-.011),.033,.036,boundary.out);
          solid(boundary,a,b,y+2.69,y+2.79,-.07,.025);
          for(const j of [a+.018,b-.018])solid(boundary,j-.018,j+.018,bottom(j),y+2.7,-.07,.028);
        }
        k.material='rubbleWarm';
        const turn=facade(k,-1102.03,1238.19,0,-1);
        solid(turn,-1.27,1.27,y+.42,y+2.66,-.16,0);
        solid(boundary,-.02,3.06,y-.25,y+2.15,-.21,0);
        k.material='ironWhite';
        solid(boundary,-.02,3.06,y+2.15,y+2.74,-.13,-.04);
        return;
      }
      if(white)chimneyHead(f,5.45-width/2,-.46,116.08,true);
      if(green)chimneyHead(f,4.53-width/2,-.32,115.48,true);
      if(blue)chimneyHead(f,4.26-width/2,-.36,115.18,false);
      if(white){
        setbackGate(f,y,near);
        k.material='azulejoBlue';
        for(const u of [-3.88,-2.05,.39,2.03]){
          const v=y+1.56;
          k.quad(f.at(u-.11,v,.014),f.at(u,v+.11,.014),f.at(u+.11,v,.014),f.at(u,v-.11,.014),f.out);
        }
        return;
      }
      for(const u of green?[-3,1.04,3.01]:[-3.11,-1.14,3.06])
        louvres(f,u,y+.94,blue?.526:.471,1.25,colour,near);
      if(green)hood(f,-3.94,-.4,y0+2.22,1.19,true,y);
      if(blue){
        hipHood(f,y0+2.24);
      }
    }};
}
