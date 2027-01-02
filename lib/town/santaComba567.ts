import type { House, P, RoofPanel } from './city.ts';
import type { Look } from './houses.ts';
import { plan } from './surveyKit.ts';
import { balusters, flue, on, whole, type Wall } from './azevedo601.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { bow, poly, rails } from './bandeira540.ts';
import { d, w } from './flores483.ts';
import { v3, type MeshKit } from '../../src/world3d/landmarks/meshKit.ts';

// 2026. Street numbers, LiDAR sections and camera bearings in dossiers/today/santa-comba-567.
type Plot=ReturnType<typeof plan>;
// Low walls on the pavement, not the footprint of the house. The wicket
// replaces one span so neither plinth nor pickets run across the entrance.
function garden(kit:MeshKit,f:Wall,detail:number,depth:number,y:number,posts:number[],wicket:number,walk:[number,number],style:'iron'|'white'|'rust'='iron') {
  if(detail>1) return;
  for(const [i,x] of posts.entries()) {
    kit.material='white';
    f.slab(x-.1,x+.1,y-.42,y+1.15,depth-.105,depth+.105);
    if(style==='white') poly(kit,f,[[x-.13,y+1.15],[x+.13,y+1.15],[x,y+1.27]],depth-.135,depth+.135);
    else {
      kit.material='limeSmoke';
      f.slab(x-.125,x+.125,y+1.15,y+1.22,depth-.13,depth+.13);
    }
    if(i===0) continue;
    const a=posts[i-1]+.1,b=x-.1,gate=i===wicket;
    if(gate) {
      kit.material='limeGrey';
      f.slab(a,b,y-.51,y-.035,walk[0],walk[1]);
    } else {
      kit.material='white';
      f.slab(a,b,y-.42,y+.39,depth-.085,depth+.085);
    }
    kit.material=style==='white'?'ironWhite':style;
    if(style==='rust'&&!gate) {
      for(const h of [.59,.98]) f.slab(a,b,y+h,y+h+.036,depth-.018,depth+.018);
    } else rails(f,a,b,gate?y:y+.39,y+1.02,depth,detail);
  }
}

function driveGate(kit:MeshKit,f:Wall,detail:number,depth:number,y:number,a:number,b:number) {
  if(detail>1) return;
  kit.material='white';
  for(const x of [a-.1,b+.1]) f.slab(x-.1,x+.1,y-.3,y+1.16,depth-.1,depth+.1);
  kit.material='iron';
  const c=(a+b)/2;
  for(const [l,r] of [[a,c-.012],[c+.012,b]]) rails(f,l,r,y,y+1.05,depth,detail);
}

function trellis(kit:MeshKit,f:Wall,detail:number) {
  if(detail>1) return;
  kit.material='iron';
  const a=bow(1.85,1.66,115.5,.57,14),b=bow(1.85,1.66,115.54,.57,14);
  for(const depth of [.23,1.02,1.8]) {
    for(const u of [.19,3.51]) f.slab(u-.024,u+.024,depth>1.5?114.76:113.3,115.53,depth-.024,depth+.024);
    for(let i=0;i<a.length-1;i++) poly(kit,f,[a[i],a[i+1],b[i+1],b[i]],depth-.018,depth+.018);
  }
  for(const [u,y] of a) f.slab(u-.012,u+.012,y,y+.027,.21,1.82);
}
function rail(kit:MeshKit,f:Wall,u:number,y:number,half:number,out:number) {
  kit.material='limeSand'; f.block(u-half-.03,u+half+.03,y-.12,y,0,out);
  kit.material='iron';
  const n=Math.ceil(half*2/.13);
  for(const z of [.09,.76,.9]) f.slab(u-half,u+half,y+z,y+z+.033,out-.06,out-.02);
  for(let i=0;i<=n;i++) {
    const x=u-half+i*2*half/n;
    f.slab(x-.013,x+.013,y,y+.93,out-.055,out-.023);
  }
  for(const x of [u-half,u+half]) f.block(x-.018,x+.018,y+.9,y+.94,0,out);
  const point=(x:number,b:number)=>{const [a,c]=f.point(u+x,out);return v3(a,y+b,c)};
  for(const dx of [-.16,.16]) for(const b of [.09,.76])
    kit.beam(point(dx,.425),point(0,b),.027,.027,v3(f.n[0],0,f.n[1]));
}

function nineteen(h:House):Front {
  const y=h.floor;
  return {floors:[116.8-y,2.96],look:{...white,wall:'limeCream',band:'limeSand',wide:.085},rows:{
    0:[[w(1.02,.58,113.86-y,116.12-y,{rollerDrop:.76,lowSill:true}),
      d(2.4,.46,116.12-y,{y0:113.84-y,raisedEntry:true,walk:'stone',colour:'ironWhite',blind:true}),
      w(3.55,.14,114.73-y,116.1-y,{grille:'bars'}),
      ...[5.01,6.84].map(u=>w(u,.52,114.72-y,116.12-y,{grid:[1,1],rollerDrop:.57}))],
      [2.4,5.08].map((u,i)=>w(u,.6,.07,2.28,{lowSill:true,grid:[2,2],rollerDrop:i?.53:.43}))],
    1:[[],[]],3:[[],[]],4:[undefined,[w(.97,.53,.06,2.26,{lowSill:true,rollerDrop:.35}),w(4.29,.48,.76,2.21,{rollerDrop:.88})]],
    5:[[],[]]},draw:({kit,side,detail})=>{
      const f=side(0),back=side(4);
      garden(kit,f,detail,1.56,113.596,[.12,1.72,3.09,f.l-.12],2,[1.28,1.75]);
      roundWindow(kit,f,1.05,118.43);roundWindow(kit,f,6.84,118.43);
      roundWindow(kit,back,3.05,118.61);
      rail(kit,f,1.02,113.85,.68,.26);
      for(const x of [2.4,5.08]) rail(kit,f,x,116.86,.75,.32);
      rail(kit,back,.97,116.85,.9,.72);
      kit.material='white';
      f.block(0,.35,112.99,114.57,0,.026);
      f.block(3.09,f.l,112.99,114.57,0,.026);
      for(let i=0;i<3;i++) f.block(1.76-i*.024,3.04+i*.024,113,113.84-i*.143,i?.41+(i-1)*.29:0,i===2?1.28:.41+i*.29);
      kit.material='limeSand';
      f.block(0,f.l,119.54,119.66,0,.1);f.block(0,f.l,119.66,119.76,0,.2);
    }};
}

// The paired flue is built into the front wall, below the ridge.
function twin(kit:MeshKit,f:Wall,u:number,y:number,top:number) {
  kit.material='white';
  f.slab(u-.43,u+.43,y,top-.24,-.78,.045);
  for(const x of [u-.21,u+.21]) {
    const end=(t:number)=>[[-.22,-.24],[0,0],[.22,-.24],[.17,-.24],[0,-.065],[-.17,-.24]].map(([delta,h])=>{
      const [a,b]=f.point(x+delta,t);return v3(a,top+h,b);
    });
    kit.loft(end(-.8),end(.07),[true,true]);
  }
}
function twentyOne(h:House):Front {
  const y=h.floor;
  const window=(x:number,drop:number)=>w(x,.54,114.47-y,115.91-y,{grid:[2,1],rollerDrop:drop,frame:'door'});
  return {floors:[116.45-y],look:{...white,band:'limeSand'},rows:{0:[[window(.99,.23),window(2.52,.98),
    w(3.89,.092,114.55-y,115.88-y,{grille:'bars'}),d(5.18,.43,115.91-y,{colour:'door',glazed:true,y0:113.67-y,raisedEntry:true,walk:'stone'}),
    window(6.96,.97)]],1:[[]],3:[[]]},draw:({kit,side,detail})=>{
      const f=side(0);
      garden(kit,f,detail,1.65,113.405,[.12,2.99,4.59,5.77,f.l-.12],3,[1.25,1.93],'rust');
      twin(kit,f,3.88,116.16,118.83);
      kit.material='dark';
      for(const x of [3.67,4.09])
        poly(kit,f,[[x-.165,118.59],[x+.165,118.59],[x,118.76]],-.09,-.07);
      kit.material='limeSand';
      f.block(4.31,5.93,116.06,116.13,0,.84);
      for(let i=0;i<3;i++) f.block(4.56,5.8,112.89,113.67-i*.151,i?.44+(i-1)*.27:0,i===2?1.25:.44+i*.27);
    }};
}

function collector(kit:MeshKit,s:Plot) {
  const p=(u:number,v:number,y:number)=>{const [x,z]=s.at(u,v);return v3(x,y,z)};
  for(const l of [6.8,7.79]) {
    const rim=(d:number)=>[p(1.9,l,122.77+d),p(1.9,l+.98,122.77+d),p(3.65,l+.98,122.06+d),p(3.65,l,122.06+d)];
    kit.material='ironWhite'; kit.loft(rim(-.07),rim(0),[true,true]);
    kit.material='glass';
    kit.quad(p(1.94,l+.035,122.77),p(1.94,l+.94,122.77),p(3.61,l+.94,122.095),p(3.61,l+.035,122.095),v3(0,1,0));
  }
  kit.material='iron';
  for(const u of [1.94,3.59]) for(const v of [6.92,8.65])
    kit.beam(p(u,v,120.66),p(u,v,u<2?122.71:122.02),.055,.055,v3(1,0,0));
  kit.material='ironWhite';
  const end=(v:number)=>Array.from({length:16},(_,i)=>p(1.72+.268*Math.cos(i*Math.PI/8),v,122.75+.268*Math.sin(i*Math.PI/8)));
  kit.loft(end(6.72),end(8.82),[true,true]);
}

// Both floors of the covered porch are set back together. The side walls
// remain in the street plane, framing the full opening behind the balusters.
function balconyRow(h:House,base=h.seed===285820586?113.78:113.63):Front {
  const s=plan(h.outline!),south=h.seed===285820586,paired=south||h.seed===1669321136,y=h.floor,
    first=base+2.85,l=3.56,r=s.l-.25,mid=(l+r)/2;
  return {floors:[first-y,h.lidar!.eaves-first],look:{...white,loggiaOpen:true},rows:{
    0:[[gate(1.77,1.22,base-y,base+2.26-y,paired),w(mid,(r-l)/2,base+.1-y,first-.18-y,{pane:'bare',recess:1.24,own:true})],
      [w(1.77,.82,.85,2.17,{rollerDrop:.19,frame:'door'}),w(mid,(r-l)/2,.05,2.37,{pane:'bare',recess:1.24,own:true})]],
    1:[[],[]],3:[[],[]]},draw:({kit,side,detail})=>{
      const f=side(0);
      panels(kit,f,1.77,2.3,base+.08,base+2.18,3,4,paired);
      const downhill=h.seed===1703578356;
      if(south) apron(kit,f,.38,3.16,base,113.554,4.42);
      else if(!paired) apron(kit,f,.38,3.16,base,base-(downhill?.83:.58),3.4,false);
      if(paired) {
        garden(kit,f,detail,3.8,south?113.633:113.521,[3.55,mid-.74,mid+.74,f.l-.12],2,[.99,south?4.37:4.44]);
        if(south) driveGate(kit,f,detail,3.8,113.642,.32,3.25);
        else {
          if(detail<2) {
            kit.material='white';
            f.slab(.005,.45,112.9,113.56,3.71,3.89);
            f.slab(.36,.52,113.1,114.4,3.69,3.91);
            kit.material='ironWhite';
            rails(f,.015,.36,113.56,114.28,3.8,detail,.11);
          }
          for(const u of [1.01,2.53]) apron(kit,f,u-.24,u+.24,base,113.322+u*.027,4.45);
        }
      }
      kit.material='limeSand';
      for(let i=0;i<(downhill?4:3);i++) f.block(mid-.86,mid+.86,y-.4,base+.1-i*.15,i?.43+(i-1)*.28:0,.43+i*.28);
      for(const b of [base+.1,first+.05]) {
        const upper=b>first,top=upper?first+2.37:first-.18;
        kit.material='white';
        f.slab(l,r,b+2.15,top,-1.23,-1.135);
        let x=l;
        for(const [j,c] of [mid-2.02,mid,mid+2.02].entries()) {
          const half=j===1?(upper?.43:.66):.76,lo=j===1?b:b+(upper?.15:1.01);
          kit.material='white';
          f.slab(x,c-half,b,b+2.15,-1.23,-1.135);
          if(lo>b) f.slab(c-half,c+half,b,lo,-1.23,-1.135);
          x=c+half;
          if(j===1 && !upper) {
            kit.material='door'; f.slab(c-half,c+.23,b,b+2.15,-1.22,-1.155);
          }
          kit.material='ironWhite';
          const bars=j===1?1:j===0?2:3;
          for(let k=0;k<=bars;k++) {
            const u=c-half+2*half*k/bars;
            if(j===1 && !upper && k===1) f.slab(c+.22,c+.28,b,b+2.15,-1.16,-1.1);
            f.slab(u-.037,u+.037,lo,b+2.15,-1.145,-1.095);
          }
          const drop=upper?(j===0?(south?1.12:.45):j===1?1.35:0):j===0?.46:j===2?.24:0;
          if(drop) f.slab(c-half,c+half,b+2.15-drop,b+2.15,-1.1,-1.05);
        }
        kit.material='white'; f.slab(x,r,b,b+2.15,-1.23,-1.135);
      }
      balusters(kit,f,l,r,first+.05,detail,-.16,.04,.96,'white');
      if(south) collector(kit,s);
    }};
}
// The last balcony before Rua do Alecrim has a shallow lower rear wing.
function forty(h:House):Front {
  const b=balconyRow(h,113.52);
  const a=b.rows[0][1]!;
  return {...b,parts:'front',rows:{...b.rows,0:[b.rows[0][0],[{...a[0],rollerDrop:.99},a[1]]]},
    draw:ctx=>{
      b.draw!(ctx);
      const {kit}=ctx,s=plan(h.outline!);
      // The cylinder runs diagonally across the back pitch.
      const at=(u:number,v:number,y:number)=>{
        const [x,z]=s.at(2.84+u*.71-v*.704,8.92+u*.704+v*.71);
        return v3(x,y,z);
      };
      for(const v of [-1,.012]) {
        const rim=(d:number)=>[at(-.92,v,122.36+d),at(-.92,v+.988,122.36+d),
          at(.92,v+.988,121.57+d),at(.92,v,121.57+d)];
        kit.material='ironWhite';kit.loft(rim(-.07),rim(0),[true,true]);
        kit.material='glass';
        kit.quad(at(-.88,v+.034,122.36),at(-.88,v+.953,122.36),at(.88,v+.953,121.6),at(.88,v+.034,121.6),v3(0,1,0));
      }
      kit.material='iron';
      for(const u of [-.87,.87]) for(const v of [-.92,.92])
        kit.beam(at(u,v,120),at(u,v,u<0?122.31:121.51),.052,.052,v3(1,0,0));
      kit.material='ironWhite';
      const end=(v:number)=>Array.from({length:16},(_,i)=>at(-1.11+.28*Math.cos(i*Math.PI/8),v,122.37+.28*Math.sin(i*Math.PI/8)));
      kit.loft(end(-1.08),end(1.08),[true,true]);
    }};
}

function twentyThree(h:House):Front {
  const y=h.floor;
  const window=(x:number)=>w(x,.56,114.45-y,115.91-y,{grid:[1,1],frame:'iron',recess:.23});
  return {floors:[116.39-y],look:{...white,band:'limeSmoke',wide:.08},rows:{
    0:[[window(.96),d(2.42,.45,115.91-y,{y0:113.68-y,raisedEntry:true,colour:'iron',glazed:true}),
      w(3.71,.1,114.48-y,115.9-y,{grille:'bars'}),window(5.07),window(6.91)]],
    1:[[w(4.79,.57,114.45-y,115.91-y,{grid:[1,1],frame:'iron'})]],2:[[]],3:[[]]},
    draw:({kit,side})=>{
      const f=side(0),g=side(1);
      twin(kit,f,3.54,116.19,118.87);
      kit.material='limeSmoke';
      f.block(0,1.76,y-.95,114.24,0,.03);
      f.block(3.04,f.l,y-.95,114.24,0,.03);
      g.block(0,g.l,y-1.22,114.24,0,.03);
      for(let i=0;i<5;i++) f.block(1.76,3.05,y-.55,113.68-i*.15,i?.35+(i-1)*.25:0,.35+i*.25);
      kit.material='white';
      f.block(0,f.l,116.33,116.44,0,.24);
      kit.material='iron'; f.slab(.01,f.l,116.31,116.39,.19,.27);
    }};
}

function fortyTwo(h:House):Front {
  const y=h.floor;
  return {floors:[116.39-y,2.77],look:{...white,wall:'limeSand',wide:.08},rows:{
    0:[[w(1.93,.89,114.37-y,115.99-y,{grid:[2,1]}),
      d(4.5,.93,116.01-y,{raisedEntry:true,y0:113.44-y,recess:.53,own:true,colour:'door'}),
      w(7.05,.89,114.37-y,115.99-y,{grid:[2,1]})],
      [1.93,7.05].map(u=>w(u,.81,.31,2.31,{rollerDrop:.92}))],
    1:[[],[]],5:[undefined,[w(7.62,.49,1.43,2.24,{rollerDrop:.29}),w(10.21,.93,.1,2.24,{lowSill:true,grid:[1,1]})]]},
    draw:({kit,side})=>{
      const f=side(0);
      kit.material='limeSand';
      for(let i=0;i<7;i++) f.block(3.43,5.57,112.31,113.44-i*.14,i?.48+(i-1)*.28:0,.48+i*.28);
      kit.material='glass'; f.slab(4.88,5.4,113.49,115.94,-.44,-.42);
      kit.material='door';
      for(const x of [4.82,5.34]) f.slab(x,x+.06,113.45,115.99,-.42,-.39);
      for(const b of [113.47,113.8,115.92]) f.slab(4.85,5.4,b,b+.06,-.42,-.39);
      kit.material='white';
      for(const x of [1.93,7.05]) {
        f.block(x-1,x+1,115.99,116.08,0,.24);
        for(const z of [116.74,117.09]) f.slab(x-.82,x+.82,z,z+.034,.055,.092);
        for(let i=-6;i<=6;i++) f.slab(x+.13*i-.012,x+.13*i+.012,116.74,117.1,.06,.09);
      }
      for(const wall of [f,side(5)]) wall.block(0,wall.l,119.05,119.16,0,.25);
    }};
}

// The public entrance faces Alecrim (edge 5). Only the plain end of
// the small flat projection faces Santa Comba.
function alecrim(h:House):Front {
  const y=h.floor;
  return {parts:'front',floors:[115.32-y],look:{...white,band:'white',wide:.055},rows:{
    0:[[]],1:[[w(.93,.38,113.87-y,114.75-y,{grid:[1,1]})]],
    2:[[w(.5,.37,113.26-y,114.06-y,{grid:[2,1],rollerDrop:.5})]],3:[[]],4:[[]],
    // The survey leaves the first 50 cm of wall 5 against the next house.
    5:[[w(1.25,.53,113.67-y,114.85-y,{rollerDrop:.31}),
      d(2.81,.44,114.85-y,{raisedEntry:true,y0:112.63-y,colour:'ironWhite',blind:true})]]},
    draw:({kit,side})=>{
      const f=side(5),s=plan(h.outline!);
      twin(kit,f,4.1,115.13,117.57);
      kit.material='ironWhite';
      f.slab(2.42,3.2,112.68,114.79,-.08,-.035);
      kit.material='iron'; f.slab(3.07,3.1,113.49,113.78,-.04,.015);
      kit.material='limeSand';
      for(let i=0;i<5;i++) f.block(2.14,3.48,111.44,112.63-i*.156,i?.38+(i-1)*.27:0,.38+i*.27);
      for(const v of [7.28,8.48]) {
        const [x,z]=s.at(2.61,v);
        kit.material='lead';
        const ring=(y:number,r:number)=>Array.from({length:10},(_,i)=>v3(x+Math.cos(i*Math.PI/5)*r,y,z+Math.sin(i*Math.PI/5)*r));
        kit.loft(ring(116.12,.071),ring(117.06,.071),[false,true]);
        kit.material='iron';kit.loft(ring(117.06,.115),ring(117.12,.115),[true,true]);
      }
    }};
}

function southCourt(h:House):Front {
  const y=h.floor;
  return {floors:[114.58-y],look:white,rows:{0:[[]],1:[[]],2:[[]],3:[[]],5:[[]],
    4:[[d(.68,.418,114.06-y,{y0:111.91-y,raisedEntry:true,colour:'ironWhite',blind:true})]]},
    draw:({kit,side})=>{
      const f=side(4),s=plan(h.outline!);
      kit.material='limeSmoke';
      f.block(.12,1.22,111.37,111.91,0,.4);
      f.block(.12,1.22,111.37,111.77,.4,.68);
      for(const [u,v,top] of [[3.37,4.28,116.38]]) {
        const [x,z]=s.at(u,v);
        const ring=(y:number,r:number)=>Array.from({length:10},(_,i)=>v3(x+r*Math.cos(i*Math.PI/5),y,z+r*Math.sin(i*Math.PI/5)));
        kit.material='lead'; kit.loft(ring(114.82,.066),ring(top,.066),[false,true]);
        kit.material='iron'; kit.loft(ring(top,.112),ring(top+.067,.112),[true,true]);
      }
    }};
}

// The corner porch is at street level on the upper floor. The door
// opens into its left cheek, the broad light faces the street.
function hillside(h:House):Front {
  const b=111.28;
  return {parts:true,floors:[b-h.floor,114.55-b],look:{...white,band:'limeSand',frame:'door',wide:.085,loggiaOpen:true},rows:{
    0:[[w(1.82,.73,.96,2.1,{grid:[2,1]}),w(4.96,.72,.96,2.1,{grid:[2,1]})],
      [w(1.82,.73,.94,2.18),w(4.96,.72,.94,2.18),w(8.05,.69,.94,2.18)]],
    1:[[],[w(5.85,.68,.94,2.18,{grid:[2,1]})]],
    2:[[],[w(1.58,.73,.93,2.29,{grid:[2,2]}),w(3.76,.23,.57,2.29,{grid:[1,3]}),
      w(6.76,1.81,.03,2.93,{pane:'bare',own:true,recess:1.75,surveyedEntry:true})]],
    3:[[w(3.04,.71,2.24,2.92,{grid:[2,1]})],[w(3.04,.71,.95,2.21)]],
    4:[[d(1.29,.43,111.88-h.floor,{raisedEntry:true,y0:109.83-h.floor,colour:'door',blind:true}),w(4.3,.74,110.55-h.floor,111.69-h.floor,{grid:[2,1]})]],
    5:[[]]},
    draw:({kit,side,detail})=>{
      const f=side(2),g=side(1),a=side(4);
      // A three-light attic window under the north gable.
      kit.material='limeSand'; g.slab(5.26,6.99,115.07,116.05,0,.065);
      kit.material='door'; g.slab(5.36,6.89,115.17,115.95,.065,.078);
      kit.material='glass';
      for(let j=0;j<3;j++) g.slab(5.41+.49*j,5.86+.49*j,115.22,115.9,.078,.084);
      kit.material='white';
      f.slab(4.94,8.58,b+.02,b+2.94,-1.75,-1.69);
      f.slab(4.95,6.14,b,b+.87,-.136,.055);
      f.slab(8.44,8.65,b,b+2.96,-.17,.03);
      kit.material='limeSand';
      f.slab(5.97,7.77,b+.88,b+2.36,-1.69,-1.65);
      f.slab(4.91,6.17,b+.87,b+.94,-.17,.08);
      kit.material='door';
      f.slab(6.05,7.69,b+.96,b+2.28,-1.65,-1.61);
      f.slab(4.95,5.025,b+.03,b+2.28,-1.44,-.49);
      kit.material='glass';
      for(const x of [6.11,6.88])f.slab(x,x+.73,b+1.03,b+2.22,-1.61,-1.59);
      kit.material='limeSand';
      f.block(6.16,8.44,109.86,b+.03,-.33,.23);
      for(let j=1;j<=6;j++) f.block(6.16,7.64,109.85,b+.03-.164*j,.23+(j-1)*.29,.23+j*.29);
      a.block(.67,1.93,109.48,109.83,0,.37);
      if(detail===0) {
        kit.material='iron';
        f.slab(5.02,5.08,b+1,b+1.17,-.65,-.61);
        for(let i=0;i<8;i++) a.slab(.93,1.65,111.06+i*.095,111.073+i*.095,-.103,-.063);
      }
    }};
}

function veranda(h:House):Front {
  const y=h.floor;
  return {floors:[114.05-y],look:{...white,wall:'teotonioPanel',band:'white',loggiaOpen:true},rows:{
    0:[[w(1.91,.58,112.49-y,113.62-y,{grid:[2,2]}),
      w(5.07,1.3,111.62-y,113.88-y,{pane:'bare',recess:1.28,own:true})]],1:[[]],2:[[]],3:[[]]},
    draw:({kit,side,detail})=>{
      const f=side(0);
      kit.material='teotonioPier';
      f.block(0,f.l,110.69,111.6,0,.03);
      for(const u of [3.83,5.08,6.31]) f.slab(u-.061,u+.061,111.62,113.93,-.068,.068);
      f.slab(3.75,6.39,113.81,113.95,-.09,.09);
      f.slab(3.77,6.37,111.61,113.88,-1.28,-1.23);
      kit.material='teotonioPanel';
      f.slab(3.77,6.37,111.62,113.85,-1.23,-1.21);
      kit.material='limeSmoke';
      f.block(3.77,6.37,111.1,111.62,-1.23,.25);
      for(let j=1;j<=3;j++) f.block(5.16,6.37,110.9,111.62-.13*j,.25+.26*(j-1),.25+.26*j);
      kit.material='ironWhite';
      f.slab(5.4,6.28,111.62,113.73,-1.21,-1.15);
      f.slab(4.04,4.96,112.51,113.59,-1.21,-1.15);
      kit.material='glass';
      f.slab(5.47,6.21,113.23,113.6,-1.15,-1.135);
      for(const u of [4.1,4.52]) f.slab(u,u+.38,112.57,113.53,-1.15,-1.135);
      kit.material='white';
      f.slab(4.1,4.9,112.9,112.94,-1.135,-1.129);
      if(detail>1)return;
      const roof=(u:number,v:number,t:number)=>{
        const [x,z]=plan(h.outline!).at(u,v);
        return v3(x,114.145+.259*v+t,z);
      };
      kit.material='limeSmoke';
      for(const [a,b,l,r] of [[3,4.08,1.66,3.98],[4.08,5.84,2.95,3.98]]) {
        const lid=(d:number)=>[roof(a,l,d),roof(b,l,d),roof(b,r,d),roof(a,r,d)];
        kit.loft(lid(0),lid(.018),[true,true]);
      }
      kit.material='ironWhite';
      for(const [u,b] of [[.72,.035],[2.57,.035],[3.82,-1.17],[4.99,-1.17]]) {
        const width=b>0?.54:.27;
        f.slab(u,u+width,112.49,113.62,b,b+.044);
        kit.material='limeSmoke';
        for(let i=0;i<13;i++) f.slab(u+.025,u+width-.025,112.56+i*.08,112.57+i*.08,b+.044,b+.05);
        kit.material='ironWhite';
      }
      kit.material='teotonioPier';
      for(let i=0;i<18;i++) {
        const lo=111.71+i*.125;
        if(lo<112.43||lo>113.66) f.slab(0,3.7,lo,lo+.009,0,.011);
        else for(const [a,b] of [[0,.68],[3.14,3.7]])f.slab(a,b,lo,lo+.009,0,.011);
      }
      for(const u of [3.85,6.29]) {
        for(const y of [111.8,112.44]) f.slab(u-.03,u+.03,y,y+.055,-1.18,0);
        for(let i=1;i<=7;i++)f.slab(u-.02,u+.02,111.8,112.46,-i*.15-.02,-i*.15+.02);
      }

      kit.material='limeSmoke';
      for(let i=0;i<10;i++) f.slab(5.48,6.2,111.75+i*.14,111.76+i*.14,-1.15,-1.144);
      kit.material='white';
      for(const [a,b] of [[.76,1.22],[3.07,2.61]]) {
        const [x,z]=f.point(a,.08),[x1,z1]=f.point(b,.08);
        kit.beam(v3(x,113.54,z),v3(x1,112.54,z1),.04,.04,v3(0,1,0));
      }
    }};
}

function pairedCottages(h:House):Front {
  const north=h.seed===960104897,y=h.floor,base=north?111.28:111.46,
    door=north?2.45:5.61,slit=north?3.93:4.14;
  const window=(x:number,drop=0)=>w(x,.554,base+.92-y,base+2.25-y,{
    frame:'ironWhite',grid:north?[3,4]:[2,1],rollerDrop:drop,recess:.21});
  const gap=w(slit,.096,base+.92-y,base+2.24-y,{grille:'bars',frame:'iron'});
  const entrance=d(door,.445,base+2.24-y,{y0:base-y,raisedEntry:true,colour:north?'door':'ironWhite',glazed:north,blind:!north});
  return {floors:[114.05-y],look:{...white,band:'limeRose',wide:.138},rows:{
    0:[north?[window(.96),entrance,gap,window(5.41),window(7.43)]:
      [window(1,.98),window(2.68,.98),gap,entrance,window(7.43,.17)]],
    1:[[]],2:[[north?w(4.5,.815,111.68-y,112.93-y):w(.97,.55,112.2-y,113.45-y)]],
    3:[[]],4:[north?[]:[w(1.79,.695,112.2-y,113.45-y),w(4.87,.7,112.2-y,113.45-y)]],5:[[]]},
    draw:({kit,side,detail})=>{
      const f=side(0),g=side(1);
      const point=(u:number,y:number,d:number)=>{const [x,z]=f.point(u,d);return v3(x,y,z)};
      twin(kit,f,slit,113.8,north?116.65:116.53);
      kit.material='limeRose';
      for(const [a,b] of [[0,door-.57],[door+.57,f.l]]) f.slab(a,b,base-1.79,base+.777,0,.029);
      if(north)g.slab(0,g.l,base-1.79,base+.777,0,.029);
      kit.material='limeSand';
      for(let j=0;j<4;j++) f.block(door-.63,door+.63,110.28,base-j*.153,j?.37+(j-1)*.27:0,.37+j*.27);
      if(north) {
        const edge=(u:number)=>[point(u,113.97,0),point(u,113.69,1.04),point(u,113.62,1.04),point(u,113.9,0)];
        kit.material='tile'; kit.loft(edge(1.35),edge(3.55),[true,true]);
        kit.material='door';
        f.slab(1.36,3.54,113.55,113.625,.86,.98);
        for(const x of [1.57,3.32]){
          f.slab(x-.052,x+.052,112.73,113.88,0,.12);
          kit.beam(point(x,112.8,.07),point(x,113.61,.91),.085,.1,v3(0,1,0));
        }
      } else {
        kit.material='white'; f.block(3.61,7.53,113.764,113.815,0,1.08);
        kit.material='ironWhite';
        for(const x of [3.8,4.87,6.42,7.31])kit.beam(point(x,113.47,0),point(x,113.775,.84),.018,.018,v3(0,1,0));
        if(detail===0) {
          kit.material='ironWhite'; f.slab(door-.41,door+.41,base+.03,base+2.21,-.105,-.052);
          kit.material='glass';
          for(let j=0;j<4;j++) {
            const sector=(angle:number,r:number)=>point(door+r*Math.cos(angle),base+1.79+r*.81*Math.sin(angle),-.045);
            const a=j*Math.PI/4+.058,b=(j+1)*Math.PI/4-.058;
            kit.quad(sector(a,.092),sector(a,.354),sector(b,.354),sector(b,.092),v3(f.n[0],0,f.n[1]));
          }
        }
      }
      if(!detail) {
        kit.material='iron';
        f.slab(slit-.014,slit+.014,base+.68,base+2.35,.04,.067);
        for(const y of [base+1.24,base+1.63])for(const s of [-1,1])
          kit.beam(point(slit-s*.085,y-.082,.058),point(slit+s*.085,y+.082,.058),.022,.022,v3(0,1,0));
      }
    }};
}

type Survey={
  start:P; end:P; count:number; floor:number; measured?:readonly [P,P];
  roof:(s:Plot,a:P,o:P[])=>NonNullable<House['lidar']>;
  front:(h:House)=>Front;
};
const light=(s:Plot,u:number,v:number,width=.75,depth=.9,count?:number):RoofPanel=>({
  kind:count?'solar':'skylight',corner:s.at(u-width/2,v-depth/2),
  across:[s.u[0]*width,s.u[1]*width],up:[s.n[0]*depth,s.n[1]*depth],count:count??1,
});
const row=new Map<number,Survey>([
  [1014375901,{start:[-1043,1226.7],end:[-1041.6,1222.6],count:4,floor:113.74,measured:[[-1044.5,1225.6],[-1043.3,1222.1]],
    roof:(s,a)=>whole(116.36,117.99,[s.pitch(115.687,.429,-.026,a),s.pitch(119.42,-.346,.165,a)],{finish:'tile'}),
    front:garage}],
  [1169548225,{start:[-1041,1223],end:[-1038.2,1214.7],count:6,floor:113.66,measured:[[-1042.4,1222.4],[-1039.7,1214.2]],
    roof:(s,a)=>whole(119.62,122.01,[s.pitch(119.023,.481,-.01,a),s.pitch(123.903,-.308,-.001,a)],{
      finish:'tile',caps:[flue(s,.29,5.76,122.57,.22,.21),flue(s,8.16,7.71,122.46,.24,.21),
        {ring:s.box(4.12,5.56,8.96,9.99),plane:[0,0,119.6],sunken:true,finish:'gravel'}],
      panels:[light(s,2.17,4.53),light(s,1.93,8.36,.71,.67),light(s,4.7,3.27,3.15,1.67,3),
        light(s,4.41,4.62,1.58,.8,2),light(s,1.72,9.31,3.11,1.15,3)]}),front:pink}],
  [1663741755,{start:[-1032.4,1227.9],end:[-1033.3,1232],count:5,floor:113.71,measured:[[-1031.8,1228.1],[-1032.9,1232.6]],
    roof:(s,a)=>whole(119.38,122.06,[[-.3919,-.1269,124.42],[.4039,.1309,119.62]].map(([x,z,y])=>
      [x,z,y+x*(a[0]+1032.4)+z*(a[1]-1227.9)]),{finish:'tile',
      caps:[flue(s,.92,6.51,122.88,.21,.23),flue(s,4.41,6.5,122.73,.27,.25),flue(s,9.83,6.6,122.61,.2,.2)],
      panels:[light(s,2.33,4.3),light(s,2.6,6.82),light(s,6.62,3.91),light(s,6.96,6.54)]}),
    front:narrow}],
  [1598278100,{start:[-1029.6,1220.2],end:[-1032.4,1227.9],count:4,floor:113.63,
    roof:s=>whole(119.46,122.09,[[-.4003,-.1269,124.35],[.4078,.1281,119.78]],{
      finish:'tile',caps:[flue(s,.8,6.57,122.96,.21,.22)],
      panels:[light(s,3.15,3.91),light(s,2.49,8.36),light(s,3.76,8.39)]}),front:porch}],
  // The lean-to behind nº 17 rises towards the party wall. Do not copy
  // the returns of the main house onto its small tiled roof.
  [339023187,{start:[-1054.2,1214.2],end:[-1051.1,1215.2],count:4,floor:113.02,
    roof:s=>whole(116.25,117.03,[s.pitch(116.266,-.008,.228)],{finish:'tile'}),
    front:h=>({floors:[116.25-h.floor],look:white,rows:{0:[[d(1.63,.5,2.15,{y0:.1,raisedEntry:true})]],1:[[]],2:[[]],3:[[]]}})}],
  [977649671,{start:[-1038.4,1214.5],end:[-1036.2,1206.8],count:6,floor:113.43,measured:[[-1039.7,1214.2],[-1037.6,1206.4]],
    roof:(s,a)=>whole(119.76,121.96,[s.pitch(119.103,.464,.006,a),s.pitch(123.847,-.311,-.006,a)],{
      finish:'tile',panels:[light(s,4.89,4.73,.91,.77),light(s,1.02,8.09,.86,.75)]}),front:nineteen}],
  [774064686,{start:[-1036,1206.9],end:[-1033.7,1199.1],count:4,floor:113.31,measured:[[-1037.5,1206.4],[-1035.3,1198.7]],
    roof:(s,a)=>whole(116.45,118.34,[s.pitch(115.603,.537,.004,a),s.pitch(121.644,-.629,-.038,a)],{
      finish:'tile',caps:[{ring:s.box(5.36,6.78,5.48,6.46),plane:s.pitch(121.6,-.58,0,a),tiled:true}]}),
    front:twentyOne}],
  [285820586,{start:[-1026.4,1210.1],end:[-1029.6,1220.2],count:4,floor:113.41,
    roof:s=>whole(119.41,122.07,[[-.3951,-.1291,124.33],[.398,.1245,119.8]],{
      finish:'tile',caps:[flue(s,.32,6.46,122.8,.22,.21)],
      panels:[light(s,5.34,7.99,.72,.69),light(s,8.85,7.84,.72,.69)]}),front:balconyRow}],
  [1669321136,{start:[-1023.2,1199.7],end:[-1026.4,1210.1],count:4,floor:113.24,
    roof:s=>whole(119.37,122.09,[[-.3965,-.1218,124.33],[.3945,.1289,119.75]],{
      finish:'tile',caps:[flue(s,.29,6.34,122.78,.22,.22),flue(s,10.48,6.41,122.74,.22,.22),
        flue(s,4.78,7.63,123.54,.23,.3)],panels:[
        ...[1.38,2.68,3.98].map(v=>light(s,7.16,v,4.36,1.26,4)),
        ...[8.42,9.42,10.42].map(v=>light(s,5.16,v,2.03,.96,2)),
        ...[6.86,7.86,8.86].map(v=>light(s,7.25,v,2.03,.96,2)),light(s,9.59,7.24,.75,.66)]}),front:balconyRow}],
  [1703578356,{start:[-1020,1189.6],end:[-1023.2,1199.7],count:4,floor:113,
    roof:(s,a,o)=>{
      const u=on(s,a,o[3],'n',11.7),v=on(s,o[1],o[2],'n',11.7);
      return {eaves:119.48,ridge:122.07,parts:[
        {ring:[a,o[1],v,u],edges:[0,1,-1,3],eaves:119.48,ridge:122.07,storeys:[3.37,3.11],
          planes:[s.pitch(119.735,.42),s.pitch(124.343,-.412,-.003)],
          caps:[flue(s,.29,6.54,122.77,.21,.23),flue(s,.34,10.66,121.06,.22,.21),
            flue(s,1.77,6.04,123.2,.22,.21)],
          panels:[light(s,5.72,8.42,.84,.69),light(s,8.81,8.3,.84,.69)]},
        {ring:[u,v,o[2],o[3]],edges:[-1,1,2,3],eaves:115.75,ridge:116.06,finish:'white',
          planes:[s.pitch(117.965,-.166,.003,u)]},
      ]};
    },front:forty}],
  [2123405364,{start:[-1017.3,1181],end:[-1020,1189.6],count:6,floor:112.5,
    roof:s=>whole(119.16,122.07,[s.pitch(119.694,.416,.004),s.pitch(124.228,-.404,.002),
      s.pitch(119.206,.003,.398),s.pitch(122.144,-.013,-.342),s.pitch(125.28,-.367,.002)],{
      groups:[[0,1,2],[0,2,3,4]],finish:'tile',
      panels:[light(s,6.51,3.46),light(s,8.31,3.4),light(s,4.26,5.63,.69,.79),
        light(s,6.51,7.81),light(s,8.34,7.81)]}),front:fortyTwo}],
  [274521300,{start:[-1027.9,1180.9],end:[-1026.5,1175.4],count:6,floor:112.15,
    roof:(s,a,o)=>{
      const u=on(s,a,o[5],'n',1.72),v=on(s,o[1],o[2],'n',1.72);
      return {eaves:115.32,ridge:116.83,parts:[
        {ring:[a,o[1],v,u],edges:[0,1,-1,-1],eaves:114.9,ridge:115.01,finish:'white',
          planes:[s.pitch(114.969,-.034,.006)],storeys:[2.75]},
        {ring:[u,v,...o.slice(2)],edges:[-1,-1,2,3,4,5],eaves:115.32,ridge:116.83,storeys:[3.17],
          planes:[s.pitch(115.749,-.04,.589,u),s.pitch(117.597,.04,-.504,u),s.pitch(114.89,.038,.023,u)],
          groups:[[0,1],[2]]},
      ]};
    },front:alecrim}],
  [732568495,{start:[-1033.7,1199.2],end:[-1031,1191],count:4,floor:113.23,
    measured:[[-1035.3,1198.7],[-1032.5,1190.6]],
    roof:(s,a)=>whole(116.39,118.36,[s.pitch(115.54,.562,-.009,a),s.pitch(121.247,-.58,.01,a)],{finish:'tile'}),
    front:twentyThree}],
  [1372940324,{start:[-1023.8,1169.1],end:[-1022,1162.8],count:4,floor:111.41,
    measured:[[-1025.5,1168.6],[-1023.7,1162.3]],
    roof:(s,a)=>whole(114.07,115.61,[s.pitch(113.609,.259,0,a),s.pitch(119.318,-.49,.005,a)],{finish:'red'}),
    front:veranda}],
  [1035322515,{start:[-1022.5,1162.6],end:[-1020.2,1154.3],count:6,floor:111.25,
    measured:[[-1023.7,1162.3],[-1021.4,1154]],
    roof:(s,a)=>whole(114.05,116,[s.pitch(113.342,.516,.02,a),s.pitch(118.963,-.594,-.004,a)],{finish:'tile'}),
    front:pairedCottages}],
  [960104897,{start:[-1020.2,1154.4],end:[-1017.5,1146.2],count:6,floor:110.73,
    measured:[[-1021.4,1154],[-1018.7,1145.8]],
    roof:(s,a)=>whole(114.05,116,[s.pitch(113.379,.554,-.012,a),s.pitch(118.646,-.553,.01,a)],{finish:'tile'}),
    front:pairedCottages}],
  [1522395071,{start:[-997.7,1166.4],end:[-994.5,1150.4],count:6,floor:108.02,
    roof:(s,a,o)=>{
      const p=on(s,a,o[1],'u',7.05);
      return {eaves:114.55,ridge:117.22,parts:[
        {ring:[p,o[1],o[2],o[3],o[4]],edges:[0,1,2,3,-1],eaves:114.55,ridge:117.22,storeys:[3.26,3.27],
          planes:[s.pitch(114.079,.471,.02,p),s.pitch(120.552,-.507,-.023,p)],
          panels:[light(s,11.49,3.73,.91,1)],caps:[flue(s,14.36,1.35,117.53,.32,.29)]},
        {ring:[a,p,o[4],o[5]],edges:[0,-1,4,5],eaves:112.01,ridge:112.94,storeys:[3.99],
          planes:[s.pitch(111.7,.306,.014),s.pitch(114.196,-.34,-.017)],caps:[flue(s,.48,3.72,114.14,.28,.31)]},
      ]};
    },front:hillside}],
  [727948643,{start:[-992.7,1147.2],end:[-998.1,1146.8],count:6,floor:108.07,
    roof:s=>whole(110.74,112.43,[s.pitch(110.618,-.037,.5),s.pitch(113.472,.199,-.391)],{
      finish:'tile',caps:[flue(s,3.31,.37,113.58,.29,.26)]}),
    front:h=>({floors:[110.74-h.floor],look:white,rows:{
      0:[[d(2.71,.48,110.09-h.floor,{raisedEntry:true,y0:107.99-h.floor,colour:'door'})]],
      1:[[]],2:[[]],3:[[]],4:[[]],5:[[]]}})}],
  [89708542,{start:[-976.7,1148.1],end:[-981.3,1147.7],count:4,floor:99.79,
    roof:s=>whole(103.56,104.7,[s.pitch(103.638,-.041,.231)],{finish:'tile'}),
    front:h=>({floors:[104.42-h.floor],look:white,rows:{0:[[]],
      1:[[d(1.76,.45,103.67-h.floor,{raisedEntry:true,y0:101.59-h.floor,colour:'door'})]],2:[[]],3:[[]]}})}],
  [726778456,{start:[-1025.3,1172.8],end:[-1024.4,1169.2],count:6,floor:111.78,
    roof:s=>whole(114.58,116.26,[s.pitch(114.596,0,.089),s.pitch(113.276,.291,.023)],{
      groups:[[0],[1]],finish:'tile',caps:[flue(s,2.84,2.99,116.52,.23,.23),flue(s,2.48,5.54,116.29,.17,.18)]}),
    front:southCourt}],
  [1725661073,{start:[-1031.4,1159.1],end:[-1036,1156.8],count:4,floor:110.41,
    roof:s=>whole(112.92,113.78,[s.pitch(113.779,-.129,-.024)],{finish:'gravel'}),
    front:h=>({floors:[112.92-h.floor],look:white,rows:{
      0:[[w(1.41,.67,.95,2.2,{rollerDrop:.5}),d(3.73,.5,2.15)]],1:[[]],
      2:[[w(5.4,.675,.95,2.2,{pane:'plain'})]],3:[[]]}})}],
  [557910038,{start:[-1027.8,1148.6],end:[-1029.2,1151.8],count:6,floor:110.34,
    roof:s=>whole(113.76,115.91,[s.pitch(113.821,.487,-.018)],{finish:'tile'}),
    front:h=>({floors:[113.76-h.floor],look:white,rows:{
      0:[[d(1.75,.5,2.15)]],1:[[]],2:[[]],3:[[]],4:[[]],5:[[]]}})}],
]);

const near=(p:P,q:P)=>Math.hypot(p[0]-q[0],p[1]-q[1])<.3;

export function santaComba567House(h:House):House {
  const b=row.get(h.seed),o=h.outline;
  if (!b || !o || h.front || o.length!==b.count || Math.abs(h.floor-b.floor)>1.4) return h;
  const raw=near(o[0],b.start)&&near(o[1],b.end);
  if(!raw && !(b.measured && near(o[0],b.measured[0]) && near(o[1],b.measured[1]))) return h;
  // The pitches, stacks and lights were measured from the old street edge.
  // Only older slices still need the two corners now held by plans-2026.
  const s=plan(b.measured ? [b.start,b.end,...o.slice(2)] : o);
  const outline=b.measured && raw ? [...b.measured,...o.slice(2)] : o;
  return {...h,outline,lidar:b.roof(s,outline[0],outline)};
}

export function santaComba567(h:House,look:Look):Look {
  const b=row.get(h.seed),o=h.outline;
  if(!b || !o || h.front || o.length!==b.count || !(h.lidar?.compound || h.lidar?.parts) || Math.abs(h.floor-b.floor)>1.4) return look;
  const [a,c]=b.measured??[b.start,b.end];
  if(!near(o[0],a)||!near(o[1],c)) return look;
  return dress(h,look,b.front(h));
}

const white:Partial<Look>={wall:'white',band:'white',frame:'ironWhite',wide:.065,paintSides:true,
  lowerStoreys:0,seenDoors:undefined,fixedReturnEntries:true,deep:.12};
const rose={...white,wall:'limeRose',band:'limeSand'};
const gate=(u:number,half:number,y0:number,y1:number,drive=true)=>d(u,half,y1,{y0,raisedEntry:true,colour:'ironWhite',entryLeaf:'tilting',walk:drive?'stone':undefined});
function panels(kit:MeshKit,f:Wall,u:number,width:number,y:number,top:number,n:number,rows=4,relief=true) {
  if(relief) {
    kit.material='limeSmoke';
    f.slab(u-width/2,u+width/2,y,top,-.111,-.085);
  }
  kit.material='ironWhite';
  const step=width/n,h=(top-y)/rows;
  for(let i=0;i<n;i++) for(let j=0;j<rows;j++) {
    const x=u-width/2+i*step;
    if(relief) f.slab(x+.023,x+step-.023,y+j*h+.018,y+(j+1)*h-.018,-.085,-.055);
    else f.slab(x+.023,x+step-.023,y+j*h+.025,y+(j+1)*h-.025,-.115,-.077);
    if(n===1) for(const q of [.25,.5,.75]) {
      const b=y+(j+q)*h;
      f.slab(x+.023,x+step-.023,b-.009,b+.009,-.055,-.035);
    }
  }
}
function apron(kit:MeshKit,f:Wall,a:number,b:number,y:number,low:number,depth:number,solid=true) {
  const at=(u:number,h:number,t:number)=>{const [x,z]=f.point(u,t);return v3(x,h,z)};
  kit.material='limeSmoke';
  if(solid) {
    const section=(u:number)=>[at(u,y,0),at(u,low,depth),at(u,low-.75,depth),at(u,y-.75,0)];
    kit.loft(section(a),section(b),[true,true]);
    return;
  }
  kit.quad(at(a,y,0),at(b,y,0),at(b,low,depth),at(a,low,depth),v3(0,1,0));
  for(const u of [a,b]) {
    const sign=u===a?-1:1;
    kit.tri(at(u,y,0),at(u,low,depth),at(u,low,0),at(u+sign,0,0).sub(at(u,0,0)));
  }
}
function garage(h:House):Front {
  return {floors:[116.36-h.floor],look:rose,rows:{0:[[gate(1.95,1.31,0,116.02-h.floor)]],1:[[]],2:[[]],3:[[]]},
    draw:({kit,side,y,detail})=>{
      const f=side(0);
      panels(kit,f,1.95,2.46,y+.08,115.94,4);
      apron(kit,f,.46,3.44,y,113.792,2.75);
      driveGate(kit,f,detail,1.8,113.835,.29,3.41);
      trellis(kit,f,detail);
      kit.material='iron'; f.block(0,f.l,116.3,116.41,0,.15);
    }};
}



function roundWindow(kit:MeshKit,f:Wall,u:number,y:number) {
  const out=v3(f.n[0],0,f.n[1]);
  const p=(i:number,r:number,d:number)=>{
    const a=i*Math.PI/12,[x,z]=f.point(u+r*Math.cos(a),d);
    return v3(x,y+r*Math.sin(a),z);
  };
  for(let i=0;i<24;i++) {
    kit.material='glass';
    kit.tri(p(0,0,.004),p(i,.31,.004),p(i+1,.31,.004),out);
    kit.material='white';
    kit.quad(p(i,.31,.1),p(i,.415,.1),p(i+1,.415,.1),p(i+1,.31,.1),out);
    for(const r of [.31,.415]) {
      const n=p(i,r,.1).sub(p(i,0,.1)).normalize();
      kit.quad(p(i,r,.1),p(i+1,r,.1),p(i+1,r,0),p(i,r,0),r===.31?n.negate():n);
    }
  }
}

function pink(h:House):Front {
  const y=h.floor;
  return {floors:[116.77-y,2.85],look:rose,rows:{0:[
    [...[1.35,3.54,7.65].map(u=>w(u,.65,114.54-y,116.09-y,{grid:[4,3],rollerDrop:.18})),
      w(5.05,.15,114.55-y,116.04-y,{grid:[1,1],grille:'bars'}),d(6.14,.46,116.04-y,{y0:113.78-y,raisedEntry:true,walk:'stone',colour:'ironWhite',blind:true})].sort((a,b)=>a.u-b.u),
    [3.54,6.1].map((u,i)=>w(u,.65,.08,2.25,{grid:[4,5],rollerDrop:i?.26:.12,lowSill:true}))],
    1:[[],[]],5:[[],[]]},draw:({kit,side,detail})=>{
      const f=side(0);
      garden(kit,f,detail,1.55,113.668,[.12,5.35,6.93,f.l-.12],2,[1.18,1.71]);
      const s=plan([[-1041,1223],[-1038.2,1214.7],h.outline![2]]);
      const gable=(v:number)=>[[.025,122.55],[.29,122.74],[.555,122.55]].map(([u,y])=>{
        const [x,z]=s.at(u,v);return v3(x,y,z);
      });
      kit.material='iron';
      kit.loft(gable(5.49),gable(6.03),[true,true]);
      roundWindow(kit,f,1.37,118.45); roundWindow(kit,f,7.57,118.45);
      kit.material='limeSand';
      f.block(5.43,6.85,113.12,113.78,0,.55);
      f.block(5.31,6.97,113.12,113.63,.55,1.18);
      for(const u of [3.54,6.1]) {
        kit.material='limeSand'; f.block(u-.84,u+.84,116.71,116.84,0,.4);
        kit.material='iron';
        for(const y of [116.91,117.63,117.77]) f.slab(u-.8,u+.8,y,y+.036,.31,.35);
        for(let i=-6;i<=6;i++) {
          const x=u+i*.13;
          if(i) f.slab(x-.013,x+.013,116.84,117.8,.31,.34);
        }
        for(const x of [u-.78,u+.78]) f.block(x-.018,x+.018,117.76,117.806,0,.35);
        const point=(x:number,y:number)=>{const [a,b]=f.point(u+x,.36);return v3(a,y,b)};
        for(const dx of [-.22,.22]) for(const y of [116.91,117.63])
          kit.beam(point(dx,117.27),point(0,y),.027,.027,v3(f.n[0],0,f.n[1]));
        if(!detail) for(let j=-6;j<6;j++) for(const b of [116.955,117.723]) {
          const x=(j+.5)*.13;
          for(const t of [-1,1]) kit.beam(point(x-.062,b),point(x+.062,b+.045*t),.013,.013,v3(f.n[0],0,f.n[1]));
        }
      }
    }};
}

function narrow(h:House):Front {
  const y=h.floor;
  return {floors:[116.67-y,2.71],look:white,rows:{0:[
    [gate(1.16,1.01,113.94-y,116.2-y),w(2.94,.51,.21,2.46,{grid:[2,1],recess:.58,lowSill:true,rollerDrop:.24}),
      d(4.08,.42,2.44,{y0:114.01-y,raisedEntry:true,walk:'stone',colour:'ironWhite'})],
    [w(1.16,.83,.31,2.23,{grid:[2,1],rollerDrop:.52}),w(2.94,.51,.16,2.25,{grid:[1,1],recess:.58,lowSill:true,rollerDrop:.25}),
      w(4.08,.33,.93,2.19)]],1:[[],[]],4:[[],[]]},draw:({kit,side,detail})=>{
      const f=side(0);
      panels(kit,f,1.16,1.86,114.02,116.12,1,5);
      garden(kit,f,detail,1.53,113.77,[2.39,2.69,3.77],2,[.92,1.75],'white');
      if(detail<2) {
        const divider=wallOf(kit,[f.point(4.39,.82),f.point(3.79,1.49),f.point(3,0)],0);
        kit.material='white';
        divider.slab(0,divider.l,113.43,114.18,-.07,.07);
        kit.material='ironWhite';
        rails(divider,0,divider.l,114.18,114.8,0,detail,.11);
      }
      kit.material='white';
      // The canopy meets the matching edge at nº 30 (santaComba595).
      f.block(3.54,4.408,113.48,114.01,0,.6); f.block(3.42,4.31,113.48,113.86,.6,.92);
      apron(kit,f,.08,2.28,113.94,113.665,2.42);
      kit.material='white'; f.block(3.48,f.l,116.28,116.46,0,.98);
      kit.material='ironWhite';
      for(const [x,r,b] of [[2.94,.58,113.95],[2.94,.58,116.84],[1.16,.92,116.93]]) {
        for(const t of [.55,.83]) f.slab(x-r,x+r,b+t,b+t+.044,.06,.11);
        for(const t of [x-r,x+r]) f.block(t-.023,t+.023,b,b+.87,0,.11);
      }
    }};
}

function porch(h:House):Front {
  const y=h.floor;
  return {floors:[116.74-y,2.72],look:{...white,loggiaOpen:true},rows:{0:[
    [gate(1.65,1.24,113.86-y,116.13-y),w(5.64,2.26,114.01-y,116.45-y,{pane:'loggia',own:true})],
    [w(1.65,.83,.75,2.21,{grid:[2,1],rollerDrop:.3}),w(5.64,2.26,.04,2.36,{pane:'loggia',own:true})]],
    1:[[],[]],3:[[],[]]},draw:({kit,side,detail})=>{
      const f=side(0);
      panels(kit,f,1.65,2.32,113.94,116.05,3,5);
      garden(kit,f,detail,3.8,113.787,[3.32,3.91,5.22,f.l-.12],2,[1.04,4.12]);
      apron(kit,f,.23,3.07,113.86,113.7,4.38);
      kit.material='white';
      f.block(3.35,7.95,113.3,114.01,0,.44);
      f.block(3.35,7.95,113.3,113.86,.44,.74);
      f.block(3.35,7.95,113.3,113.71,.74,1.04);
      balusters(kit,f,3.38,7.9,116.78,detail,-.16,.04,.96,'white');
      for(const b of [114.01,116.78]) {
        kit.material='white';
        for(const [l,r] of [[3.38,4.07],[5.06,5.48],[7.6,7.9]]) f.slab(l,r,b,b+2.32,-1.13,-1.04);
        f.slab(3.38,7.9,b+2.18,b+2.32,-1.13,-1.03);
        if(b<116) {
          f.slab(5.48,7.6,b,b+.8,-1.13,-1.04);
          kit.material='door'; f.slab(4.07,4.82,b,b+2.18,-1.13,-1.07);
        }
        kit.material='glass';
        f.slab(b<116?4.82:4.07,5.06,b,b+2.18,-1.13,-1.07);
        f.slab(5.48,7.6,b+(b<116?.8:0),b+2.18,-1.13,-1.07);
        kit.material='ironWhite';
        for(const x of [4.07,...(b<116?[4.82]:[]),5.06,5.48,6.19,6.89,7.6])
          f.slab(x-.03,x+.03,b+(b<116&&x>=5.48?.8:0),b+2.18,-1.075,-1.01);
        for(const [l,r,low] of [[4.07,5.06,b],[5.48,7.6,b+(b<116?.8:0)]])
          for(const y of [low,b+2.12]) f.slab(l,r,y,y+.06,-1.075,-1.01);
      }
    }};
}

