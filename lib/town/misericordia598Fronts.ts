import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf, type Front } from './castro479.ts';
import { boards, roll } from './flores483.ts';
import { arch, french, win, type Wall } from './azevedo601.ts';
import { niche } from './junqueiroFronts533.ts';
import { bar } from './henriques621Fences.ts';
import { around, plan } from './surveyKit.ts';
import { block6485, front3356, main2840, main3382, main8481, yard8481 } from './misericordia598Rings.ts';
import { fence2840, fence3356, fence3489, fence4614, fence5427, fence5515, fence6484, fence6485, fence7837, fence8189, fence8481, fencePair, loggias8481, vents } from './misericordia598Fences.ts';

// Fronts of Rua da Misericórdia, ticket 598: openings by rays from the Street View of September 2026, tied to the corners of every house.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
/** Openings dealt out to the storeys they start in. A wall left out keeps what the rules give it: nobody has seen it. */
const rows=(base:number,floors:readonly number[],by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Object.entries(by).map(([k,list])=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of list) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
const look=(wall:string,band:string,wide:number,frame:string,more:Partial<Look>={}):Partial<Look>=>({wall,band,wide,frame,measuredStoreys:true,...more});
const plot=(side:(k:number)=>Wall,n:number):P[]=>Array.from({length:n},(_,k)=>side(k).point(0));
const pipe=(kit:MeshKit,f:Wall,u:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; f.block(u-.05,u+.05,y0,y1,0,.1); };
const gutter=(kit:MeshKit,f:Wall,u0:number,u1:number,y:number,mat:string,out=.3)=>{ kit.material=mat; f.slab(u0,u1,y-.13,y,out-.12,out); };
/** Glass in a frame standing at `d` behind or before a wall. */
const pane=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,d:number,n:number,frame:string,detail:number,fill='glass')=>{ kit.material=fill; f.slab(u0,u1,y0,y1,d,d+.03); if(detail>1) return; kit.material=frame; for(let i=0;i<=n;i++) { const c=u0+(u1-u0)*i/n; f.slab(Math.max(u0,c-.03),Math.min(u1,c+.03),y0,y1,d+.03,d+.06); } for(const y of [y0,y1-.06]) f.slab(u0,u1,y,y+.06,d+.03,d+.06); };
/** A rail of clear glass: its edges and joints only, what stands behind it stays in sight. */
const clear=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,d:number)=>{ kit.material='glassFrost'; f.slab(u0,u1,y1-.03,y1,d,d+.02); f.slab(u0,u1,y0,y0+.06,d-.01,d+.03); const n=Math.max(1,Math.round((u1-u0)/1.2)); for(let i=0;i<=n;i++) { const u=Math.min(u1-.02,u0+(u1-u0)*i/n); f.slab(u,u+.02,y0,y1,d,d+.02); } };
/** A light where no storey has it: in a gable over the eaves. */
const loft=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,frame:string,detail:number)=>{ kit.material='glass'; f.block(u-half,u+half,y0,y1,0,.02); if(detail>1) return; kit.material=frame; for(const c of [u-half,u-.025,u+half-.05]) f.block(c,c+.05,y0,y1,.02,.045); for(const y of [y0,y1-.05]) f.block(u-half,u+half,y,y+.05,.02,.045); };
/** Rings of iron under a rail, a balcony on stone brackets. */
const balcony=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number)=>{ kit.material='white'; f.block(u0,u1,at-.2,at,0,out); f.block(u0-.04,u1+.04,at-.08,at,0,out+.04); for(const u of [u0+.45,u1-.45]) { f.block(u-.13,u+.13,at-.38,at-.2,0,out*.7); f.block(u-.13,u+.13,at-.56,at-.38,0,out*.38); }
  kit.material='iron'; const a=out-.08, b=out-.05; for(const y of [.08,.72,.93]) { f.slab(u0+.03,u1-.03,at+y,at+y+.035,a,b); for(const u of [u0+.03,u1-.06]) f.slab(u,u+.03,at+y,at+y+.035,0,a); } if(detail>1) return; const n=Math.round((u1-u0)/(detail ? .5 : .125)); for(let i=0;i<=n;i++) { const u=Math.min(u1-.05,u0+.03+(u1-u0-.08)*i/n); f.slab(u,u+.02,at+.08,at+.93,a,b); if(!detail && i%3===1) f.slab(u-.05,u+.07,at+.77,at+.89,a+.005,b-.005); } if(!detail) for(const u of [u0+.03,u1-.05]) for(let d=.13;d<a;d+=.125) f.slab(u,u+.02,at+.08,at+.93,d,d+.02); };
/** Leaves of slats folded back against the wall. */
const folded=(kit:MeshKit,f:Wall,list:readonly (readonly [number,number,number,number])[],mat:string,detail:number)=>{ for(const [u0,u1,y0,y1] of list) { kit.material=mat; f.block(u0,u1,y0,y1,0,.05); if(!detail) { kit.material='ironGreen'; for(let y=y0+.08;y<y1-.05;y+=.09) f.block(u0+.05,u1-.05,y,y+.02,.05,.065); } } };
/** Courses of hollow brick between the concrete, left bare. */
const courses=(kit:MeshKit,f:Wall,u0:number,u1:number,y0:number,y1:number,holes:readonly (readonly [number,number,number,number])[],detail:number)=>{ if(detail) return; kit.material='clay'; for(let y=y0+.3;y<y1-.05;y+=.3) around(f,u0,u1,y,y+.02,.006,holes); };

const W='ironWhite', DARK='graniteDark', PINK='rose';
export const F={s7260:[2],s8455:[2.3],s8408:[1.9],s8086:[2.15],s5515:[3.5],s4614:[3.35,3.25],s7114:[2.8],s5528:[3],s4388:[2.5],s6831:[3.8],s6485:[2.1,2.85],garage:[2.95],s8076:[2.35,1.95],s3489:[2.5],s5427:[2.3],s3382:[3.1,2.95],s6484:[1.85],s3356:[3.85,2.45],s2840:[2.95,2.95,3.1],s8189:[2],s7515:[2.45],s7837:[3.65],s4611:[2.1],s8481:[2.17,3.05,3.4]} as const;
const plain={lowerStoreys:0} as const;
/** The front of either house of the pair: pink foot, pink frames and porch, white panels between them. */
const pinks=(kit:MeshKit,f:Wall,wins:readonly number[],porch:readonly [number,number],flueAt:number,canopy:'tile'|'sheet',detail:number)=>{ const [p0,p1]=porch, hole=[(p0+p1)/2,(p1-p0)/2,90,99] as const; kit.material=PINK; around(f,0,f.l,95,96.55,.03,[hole]); for(const u of wins) { const h=.56; f.block(u-h,u-.43,96.5,97.84,0,.05); f.block(u+.43,u+h,96.5,97.84,0,.05); f.block(u-.43,u+.43,97.71,97.84,0,.05); f.block(u-h-.03,u+h+.03,96.53,96.63,0,.12); }
  // The porch: a shallow pink recess with the door in it, a canopy, a step.
  f.slab(p0,p1,95,97.75,-.34,-.3); for(const u of [p0,p1-.02]) f.slab(u,u+.02,95,97.75,-.3,0); kit.material='limeGrey'; f.block(p0-.1,p1+.1,95,95.42,-.3,.35); if(canopy==='tile') { kit.material='tile'; for(let i=0;i<4;i++) f.block(p0-.25+i*.07,p1+.25-i*.07,97.78+i*.09,97.88+i*.09,0,.85-i*.2); } else { kit.material='mosaicPearl'; f.slab(p0-.45,p1+.45,97.9,97.94,0,1); if(!detail) for(let u=p0-.4;u<p1+.4;u+=.16) f.slab(u,u+.05,97.94,97.96,0,1); }
  // The flue leaves the wall and narrows over the roof.
  kit.material='white'; f.block(flueAt-.66,flueAt+.66,95,97.9,0,.2); const ring=(h:number,y:number,d0:number,d1:number)=>([[-h,d0],[h,d0],[h,d1],[-h,d1]] as const).map(([u,d])=>{ const [x,z]=f.point(flueAt+u,d); return new Vector3(x,y,z); }); kit.loft(ring(.66,97.9,-1.3,.2),ring(.52,100.36,-1.21,-.29),[false,true]); vents(kit,(u,d)=>f.point(u,d),flueAt-.52,flueAt+.52,-1.2,-.3,100.35,.38,'limeGrey'); gutter(kit,f,-.05,flueAt-.68,97.95,'limeFaint',.34); gutter(kit,f,flueAt+.68,f.l+.05,97.95,'limeFaint',.34); };

export type Shown = Front & { /** Where a part begins in the middle of a wall or has a wall of its own: the row of openings for that length of it. */ pick?:(edge:number|undefined,l:number)=>number|undefined };
const shutter=(u:number,half:number,y0:number,y1:number,drop:number,more:Partial<Hole>={})=>roll(u,half,y0,y1,drop,{pane:'casement',grid:[2,1],...more});
export const fronts=new Map<number,Shown>([
  [1950077204,{floors:[],rows:rows(94.64,F.s7260,{0:[]}),look:look('white','limeGrey',.05,'white',plain)}],[1616087150,{floors:[],rows:{},look:look('white','limeGrey',.05,'white',plain)}],[331153628,{floors:[],rows:{},look:look('white','limeGrey',.05,'white',plain)}],[1132545305,{floors:[],rows:{},look:look('white','limeGrey',.05,'white',plain)}],[765907006,{floors:[],rows:{},look:look('white','limeGrey',.05,'white',plain)}],
  // 5515, nº 11.
  [526593085,{floors:[],parts:true,rows:rows(94.33,F.s5515,{0:[shutter(.57,.35,96.33,97.28,.62),door(1.6,.33,95.3,97.27,W,{glazed:true,blind:undefined,grid:[2,1]}),shutter(4,.38,96.33,97.33,.85)]}),look:look(W,'limeFaint',.06,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=W; around(f,2.04,f.l,94,97.88,.1,[[4,.45,96.25,97.4]]); kit.material='limeGrey'; for(const [u,d] of [[.57,0],[4,.05]]) f.block(u-.45,u+.45,96.25,96.33,0,.1+d); for(let i=0;i<4;i++) f.slab(1.1,2.1,94,95.28-i*.22,i*.2,(i+1)*.2); gutter(kit,f,-.1,f.l+.1,97.95,'limeFaint',.36); pipe(kit,f,f.l-.4,94.3,97.7,W); pipe(kit,f,.1,94.3,97.8,W); kit.material='iron'; if(detail<2) f.block(1.5,1.68,97.45,97.7,.02,.18); fence5515(kit,detail); }}],
  // 4614, nº 9. Creepers hide the front but for one window; the south gable has two small ones.
  [2074762674,{floors:[],parts:true,rows:rows(94.32,F.s4614,{0:[win(2,.34,100.05,101.1,{frame:'timberDark'})],3:[]}),look:look('white','limeGrey',.05,'white'),draw:({kit,side,detail})=>{ const f=side(0); gutter(kit,f,-.1,f.l+.1,100.86,'doorGreen',.34); pipe(kit,f,f.l-.12,94.4,100.9,'white'); for(const [u,y] of [[5.62,101.8],[7.58,101.85]]) loft(kit,side(3),u,.24,y,y+1,'timberDark',detail); fence4614(kit,detail); }}],
  // 5528 and 4388, nº 7 and nº 5.
  [563965370,{floors:[],parts:true,rows:rows(94.89,F.s5528,{0:[shutter(.99,.42,96.65,97.7,.96),door(2.4,.34,95.45,97.6,W,{glazed:true,blind:undefined,grid:[2,2]}),shutter(5.21,.42,96.65,97.7,.96),shutter(7.2,.42,96.65,97.7,.96)],1:[]}),look:look('white','limeGrey',.05,PINK),
    draw:({kit,side,detail})=>{ const o=plot(side,6), s=side(0), f=wallOf(kit,[s.point(-1.45),o[1],o[2],o[3],o[4],o[5]],0); pinks(kit,f,[.99,5.21,7.2],[1.95,2.95],3.64,'sheet',detail); fencePair(kit,detail); }}],
  [1539746865,{floors:[],parts:true,pick:(k,l)=>k===0 && l<2 ? 100 : undefined,rows:rows(95.41,F.s4388,{0:[shutter(1.95,.4,96.65,97.7,.6,{grid:[2,2]}),shutter(3.63,.4,96.65,97.7,.6,{grid:[2,2]}),door(6.23,.34,95.5,97.6,W),shutter(7.55,.4,96.65,97.7,.6,{grid:[2,2]})],100:[win(.24,.1,95.65,97.45,{grid:[1,1],frame:DARK}),door(.83,.34,95.55,97.45,W)]}),look:look('white','limeGrey',.05,PINK),
    draw:({kit,side,detail})=>{ const s=side(0), f=wallOf(kit,[s.point(.45),s.point(9.05),side(3).point(0),side(5).point(0)],0), a=wallOf(kit,[s.point(-.85),s.point(.45),side(6).point(0)],0); pinks(kit,f,[1.95,3.63,7.55],[5.73,6.75],5.05,'tile',detail); pipe(kit,f,2.8,95.2,97.8,W); kit.material='glass'; if(detail<2) for(const [w,y] of [[.24,97.2],[.19,97.3],[.1,97.39]] as const) f.block(6.23-w,6.23+w,y,y+.1,-.1,-.07); kit.material='limeGrey'; a.slab(-.05,a.l,98.2,98.34,0,.16); }}],
  // 6831, 6485, 8076, nº 3.
  [1234962812,{floors:[],rows:{},look:look(W,'limeFaint',.05,DARK,plain)}],
  [238801659,{floors:[],parts:true,pick:(k,l)=>k===0 && l<5.1 ? 100 : k===3 && l<7 ? 101 : undefined,rows:rows(95.42,F.s6485,{0:[win(1.53,.43,98.55,99.65,{rollerDrop:.97,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK}),door(4.15,.42,97.62,99.5,DARK)],1:[],3:[],100:[door(2.13,1.18,96.3,97.9,'slateDark')],101:[]}),look:look(W,'limeFaint',.04,DARK,plain),
    draw:({kit,side,detail})=>{ const f=side(0), g=wallOf(kit,block6485(plot(side,4)),0); kit.material='slateDark'; f.slab(-.03,f.l+.03,100.7,100.78,-.24,.03); g.slab(-.05,g.l,98.33,98.48,-.1,.5); clear(kit,g,.3,g.l-.05,99,99.95,-.12); if(detail<2) { kit.material='iron'; for(let y=96.6;y<97.85;y+=.32) g.block(.95,3.31,y,y+.015,-.13,-.1); }
      // The steps rise along the wall to a landing behind glass.
      const n=detail ? 4 : 9; kit.material='limeTan'; for(let i=0;i<n;i++) f.slab(.55+2.2*i/n,2.75,95,95.55+(97.6-95.55)*(i+1)/n-(97.6-95.55)/n*0,.02,1.15); f.slab(2.75,5.15,95,97.6,0,1.35); kit.material=W; f.slab(2.75,5.17,95,97.4,1.35,1.45); clear(kit,f,2.8,5.15,97.62,98.55,1.38); clear(kit,f,1,2.75,97,97.9,1.18); fence6485(kit,detail); }}],
  [274096988,{floors:[],parts:true,rows:rows(95.89,F.s8076,{0:[french(2.55,2.3,98.5,100,{grid:[4,1],frame:DARK})]}),look:look(W,'limeFaint',.05,DARK,plain)}],
  // 3489 and 5427, nº 16 and nº 12. The yard of the first hides its walls.
  [1618729904,{floors:[],parts:true,rows:{},look:look('white','limeGrey',.06,'white',plain),draw:({kit,detail})=>fence3489(kit,detail)}],
  [1930683375,{floors:[],parts:true,rows:rows(95.1,F.s5427,{0:[shutter(1.18,.46,96,97.2,.85,{frame:'timberWorn'}),door(3.06,.46,95.2,97.2,'timberWorn'),shutter(5.05,.5,96,97.2,.97,{frame:'timberWorn'})]}),look:look('teotonioPale','timberWorn',.1,'timberWorn',plain),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='timberWorn'; f.slab(-.15,f.l+.1,97.28,97.42,.18,.3); kit.material='tileOld'; f.slab(2.3,3.85,97.28,97.34,0,.5); kit.material='timberWorn'; f.slab(2.3,3.85,97.22,97.28,0,.52); for(const u of [2.42,3.7]) f.block(u-.03,u+.03,96.9,97.22,0,.4); fence5427(kit,detail); }}],
  // 3382. Brick walls, slabs and posts of concrete, a crown of grey blocks.
  [166509449,{floors:[],parts:true,rows:rows(95.33,F.s3382,{0:[niche(3.55,.8,96.2,97.35,.25),niche(7.3,.62,96.2,97.35,.25),niche(7.15,.82,99.4,100.3,.25)],1:[niche(2.35,1.85,98.5,101.1,1.3),niche(6.3,.8,99.6,100.6,.25),niche(6.3,.8,96.2,97.35,.25)],2:[],3:[]}),look:look('brickOrange','limeSmoke',.03,'limeGrey',plain),
    draw:({kit,side,detail})=>{ const r=main3382(plot(side,6)), f=wallOf(kit,r,0), s=wallOf(kit,r,1), b=wallOf(kit,r,2), n=wallOf(kit,r,3); for(const w of [f,s,b,n]) { kit.material='limeSmoke'; w.block(0,w.l,98.02,98.36,0,.03); w.block(0,w.l,101.38,101.97,0,.025); w.block(0,w.l,94,95.4,0,.05); for(const u of [.14,w.l-.14]) w.block(u-.14,u+.14,95.4,101.38,0,.03); }
      kit.material='limeSmoke'; f.block(5.72,5.98,95.4,98.02,0,.03); s.block(.3,4.35,98.1,98.4,0,.75); s.block(.3,4.35,101.1,101.35,0,.75); s.block(7.5,s.l,98.36,101.38,0,.04); courses(kit,f,.3,9.6,95.4,98,[[3.55,.82,96.2,97.65],[7.3,.64,96.2,97.65],[5.85,.14,95,99]],detail); courses(kit,f,.3,9.6,98.4,101.3,[[3.75,2.02,98,102],[7.15,.84,99.4,100.85]],detail); courses(kit,s,4.4,7.5,98.4,101.3,[[6.3,.82,99.6,101.1]],detail);
      // Outside stairs between a wall of blocks and the house, a slab over them.
      const q=plan(plot(side,6)), run=(u:number,v0:number,v1:number,half:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; bar(kit,q.at(u,v0),q.at(u,v1),[y0,y0],[y1,y1],half); }; run(-1.2,.2,3.4,.1,94.5,98.7,'limeGrey'); for(let i=0;i<(detail ? 4 : 10);i++) run(-.1,.9+i*(detail ? .6 : .24),3.4,1,94.4,95.5+(i+1)*(detail ? .7 : .28),'limeSmoke'); run(-.18,.7,3.4,1.13,101.15,101.4,'limeSmoke');
      // The boxes of the shutters over the openings, and the room that hangs over the wall.
      kit.material='panelPale'; for(const [u,h,y] of [[3.55,.8,97.35],[7.3,.62,97.35],[7.15,.82,100.3]]) f.block(u-h,u+h,y,y+.3,0,.02); s.block(5.5,7.1,100.6,100.9,0,.045); f.slab(2.55,4.25,100.3,100.62,1.42,1.44); kit.material='limeSmoke'; f.slab(1.73,5.77,97.98,98.34,-.02,1.44); f.slab(1.73,5.77,101.38,101.97,-.02,1.44); for(const u of [1.73,5.55]) f.slab(u,u+.22,98.34,101.38,1.3,1.44);
      if(!detail) { kit.material='clay'; for(let y=98.64;y<101.3;y+=.3) for(const [u0,u1] of y>99.3 && y<100.7 ? [[1.95,2.55],[4.25,5.55]] : [[1.95,5.55]]) f.slab(u0,u1,y,y+.02,1.4,1.43); } }}],
  [227997828,{floors:[],parts:true,rows:{},look:look('white','limeGrey',.05,'white',plain),draw:({kit,detail})=>fence6484(kit,detail)}],
  // 3356, nº 1. Stone frames, two balconies, green leaves beside the doors of the ground floor.
  [278769863,{floors:[],parts:true,rows:rows(95.8,F.s3356,{0:[french(2.85,.56,97,98.65,{colour:W,grid:[2,1]}),french(2.9,.62,99.75,101.55,{colour:W,grid:[2,1]})],4:[french(1.78,.56,97,98.65,{colour:W,grid:[2,1]}),french(1.86,.6,99.75,101.55,{colour:W,grid:[2,1]})],1:[arch(5.6,.3,100.5,101.5,{grille:'bars'}),arch(7.6,.3,100.5,101.5,{grille:'bars'})],3:[arch(8.1,.3,100.3,101.4,{grille:'bars'})]}),look:look('white','limeSand',.14,W),
    draw:({kit,side,detail})=>{ const r=front3356(plot(side,6)), [a,b]=[wallOf(kit,r.main,0),wallOf(kit,r.wing,3)], f=a, g=b, n=side(1), s=side(3); balcony(kit,f,1.05,4.7,99.7,.95,detail); balcony(kit,g,.25,3.28,99.7,.9,detail); folded(kit,f,[[1.72,2.26,97,98.65],[3.44,3.98,97,98.65]],'doorGreen',detail); folded(kit,g,[[.64,1.18,97,98.65]],'doorGreen',detail);
      for(const [w,y] of [[f,102.05],[g,101.75]] as const) { kit.material='timber'; w.slab(-.05,w.l+.45,y-.34,y-.18,0,.28); w.slab(-.05,w.l+.45,y-.18,y-.04,0,.48); gutter(kit,w,-.05,w.l+.45,y+.02,'ironGreen',.6); } pipe(kit,f,f.l-.1,95.9,101.8,'ironGreen'); pipe(kit,f,.08,95.9,101.8,'ironGreen');
      kit.material='limeSand'; for(const w of [f,g,n,s]) w.block(0,w.l,95,96.15,0,.03); if(detail<2) { kit.material='iron'; for(const [w,us] of [[f,[1.5,4.9]],[g,[.55]]] as const) for(const u of us) f===w || g===w ? w.block(u-.07,u+.07,98.9,99.2,.03,.2) : 0; } loft(kit,s,6.05,.4,102,103,W,detail); fence3356(kit,detail); }}],
  // 2840, nº 1A. Two tall lights behind dark slats in a box that rides over a base of louvres.
  [963378979,{floors:[],parts:true,pick:(k,l)=>k===0 && l<3.6 ? 100 : k===3 && l<3.5 ? 101 : undefined,rows:rows(96.6,F.s2840,{0:[niche(1.95,1.72,97,99.35,.9),win(1.9,1.66,99.9,102.45,{rollerDrop:.98,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK}),win(1.9,1.66,102.75,105.3,{rollerDrop:.98,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK})],4:[win(1.72,1.4,100.8,101.22,{grid:[3,1],frame:DARK})],1:[],5:[],100:[french(1.5,1.2,102.6,104.9,{grid:[2,1],frame:DARK})],101:[]}),look:look(W,'limeFaint',.04,DARK,plain),
    draw:({kit,side,detail})=>{ const o=plot(side,6), f=side(0), g=side(4), m=main2840(o); kit.material='mosaicGrey'; f.slab(.23,3.67,97,99.35,-.88,-.84); if(detail<2) { kit.material='sheetGrey'; for(let y=97.1;y<99.3;y+=detail ? .32 : .11) f.slab(.23,3.67,y,y+.035,-.84,-.8); } kit.material='limeGrey'; f.block(.1,3.76,102.5,102.7,0,.03); for(const w of [f,wallOf(kit,m,1)]) w.slab(-.02,w.l+.02,106.18,106.24,-.22,.02);
      kit.material='lead'; for(const y of [103.05,103.3,103.55,103.78]) g.slab(.05,g.l,y,y+.03,-.16,-.13); for(const u of [.05,1.1,2.2,g.l-.05]) g.slab(u,u+.04,102.85,103.8,-.17,-.12); kit.material='mosaicGrey'; g.block(.02,g.l,96.9,99.35,0,.03); if(detail<2) { kit.material='sheetGrey'; for(let y=97;y<99.3;y+=detail ? .32 : .11) g.block(.02,g.l,y,y+.035,.03,.06); } fence2840(kit,detail); }}],
  // 8189, 7515. The garden of nº 6.
  [1593697624,{floors:[],parts:true,rows:{},look:look('limeButter','limeGrey',.05,'white',plain),draw:({kit,detail})=>fence8189(kit,detail)}],
  [453832745,{floors:[],rows:{},look:look('limeButter','limeGrey',.05,'white',plain)}],
  // 7837, 4611, nº 4.
  [762634233,{floors:[],parts:true,pick:(k,l)=>k===0 && l<5.12 ? 100 : k===3 && l<4.6 ? 101 : undefined,rows:rows(96.76,F.s7837,{0:[],100:[door(3.42,1.15,96.62,99,'doorGreen')],101:[]}),look:look('white','terracotta',.03,'white',plain),
    draw:({kit,side,detail})=>{ const s=side(0), g=wallOf(kit,[s.point(0,4.5),s.point(5.05,4.5),s.point(5.05),s.point(0)],0), n=wallOf(kit,[s.point(0,4.5),s.point(5.05,4.5),s.point(5.05),s.point(0)],3); kit.material='mosaicTaupe'; n.block(0,n.l,96,99.2,0,.02); kit.material='tile'; g.slab(-.1,g.l+.1,99.3,99.42,.02,.22); if(!detail) { kit.material='iron'; for(let u=2.45;u<4.5;u+=.16) g.block(u,u+.02,96.7,98.95,-.13,-.1); }
      // Steps of concrete climb the side of the garage to the flat roof.
      kit.material='limeDark'; for(let i=0;i<5;i++) s.slab(3.9+i*0,4.9,99.85,100.52-i*.13,i*.28,(i+1)*.28); fence7837(kit,detail); }}],
  [1647403027,{floors:[],rows:{},look:look('white','limeGrey',.05,'white',plain)}],
  // 8481. The corner house.
  [348079420,{floors:[],parts:true,pick:(k,l)=>k===0 ? (l>12 ? 0 : l>7 ? 101 : 102) : k===3 ? (l>14 ? 3 : l>8 ? 104 : 103) : k===2 ? (l>8 ? 106 : 107) : 103,rows:rows(97.68,F.s8481,{
    0:[niche(2.12,1.78,97.8,99.4,.3),win(7.85,1.15,98.85,99.5,{grid:[8,3],frame:W}),door(12.65,2.45,97.7,99.5,'slateDark')],103:[],
    3:[win(5.93,1.82,98.15,99,{rollerDrop:.72,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK}),win(11.9,1.47,98.15,99,{rollerDrop:.97,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK}),door(15.05,.3,97.75,99.4,'azulejoBlue')],
    101:[niche(4.15,3.25,103.35,105.75,1.6),win(6.95,1.03,101.42,102.3,{grid:[7,1],frame:DARK})],102:[win(3.25,1.35,103.35,105.3,{grid:[2,1],frame:DARK}),win(4.5,1.2,99.95,102.1,{grid:[2,1],frame:DARK})],
    104:[win(3.2,1.05,103.1,105.5,{grid:[2,1],frame:DARK}),win(5.65,.5,103.1,105.5,{grid:[1,1],frame:DARK}),win(9.5,1.02,103.95,105.5,{rollerDrop:.5,rollerFinish:'slateDark',rollerSlit:'iron',frame:DARK})],
    106:[win(9.5,2.05,99.95,102.2,{grid:[3,1],frame:DARK}),win(4.65,1.9,99.95,102.4,{grid:[2,1],frame:DARK}),win(9.52,1.98,103.1,105.5,{grid:[3,1],frame:DARK}),win(4.2,1.94,103.1,105.5,{grid:[3,1],frame:DARK})],
    107:[win(2.57,2.45,97.35,99.25,{grid:[3,1],frame:DARK})]}),look:look(W,'limeFaint',.03,DARK,plain),
    draw:({kit,side,detail})=>{ const o=plot(side,4), m=main8481(o), y=yard8481(o), t=wallOf(kit,y,0), a=wallOf(kit,m,2);
      // The iron of the south end: squares and crosses in no order, before an open yard.
      kit.material='limeGrey'; t.slab(.34,3.9,97.8,99.4,-.28,-.26); kit.material='iron'; for(const q of [97.82,98.2,98.6,99,99.36]) t.slab(.34,3.9,q,q+.03,-.08,-.05); if(detail<2) for(let i=0;i<(detail ? 6 : 15);i++) { const u=.4+i*(detail ? .58 : .236), k=(i*7)%4; t.slab(u,u+.03,97.82+k*.2,99.39-((i*5)%3)*.2,-.09,-.06); if(!detail && i%3===1) for(const [p,q] of [[u-.07,u-.04],[u+.07,u+.1]]) t.slab(p,q,98.3+k*.15,98.55+k*.15,-.09,-.06); }
      kit.material='azulejoBlue'; t.block(6.72,8.98,99.07,99.28,-.1,-.06); kit.material='limeGrey'; t.slab(-.02,t.l,101,101.06,-.28,.03); if(detail<2) { kit.material='iron'; for(let h=98;h<99.45;h+=.3) t.block(10.22,15.08,h,h+.015,-.13,-.1); }
      // The loggia of the north box: a white wall at the back, dark doors, glass for a rail. The box stands a little before the floor below.
      kit.material=W; a.slab(.9,7.4,103.3,105.8,-1.58,-1.54); for(const [p,q] of [[.95,2.5],[4.3,6.7]]) pane(kit,a,p,q,103.35,105.3,-1.54,Math.round((q-p)/1.1),DARK,detail); clear(kit,a,.9,7.4,103.38,104.35,-.1); kit.material='limeGrey'; a.slab(.9,7.4,103.25,103.36,-1.58,.02); a.slab(0,a.l,102.56,102.62,0,.03);
      if(detail<2) { kit.material=DARK; for(let u=5.94;u<7.95;u+=detail ? .3 : .13) a.block(u,u+.05,101.42,102.3,-.03,.04); }
      kit.material='lead'; t.block(5,5.02,100,100.02,0,.01); loggias8481(kit,o,detail); fence8481(kit,detail); }}],
]);
