import { Vector3 } from 'three';
import type { P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { wallOf, type Front } from './castro479.ts';
import { boards, roll, w } from './flores483.ts';
import { french, gablet, grate, win, type Wall } from './azevedo601.ts';
import { niche } from './junqueiroFronts533.ts';
import { around } from './surveyKit.ts';
import { bow, long269, south537 } from './conchada557Rings.ts';
import { fenceBlock, fenceCorner, fenceGarden, fenceHill, fenceNorth, fenceSchool, fenceTiles, fenceWicket } from './conchada557Fences.ts';

// Fronts of Alameda da Conchada, ticket 557: openings by rays from the Street View of September 2026, tied to the corners of every house.
// Metres along a wall from its left end, seen from outside. All heights are absolute.
/** Openings dealt out to the storeys they start in. A wall left out keeps what the rules give it: nobody has seen it. */
const rows=(base:number,floors:readonly number[],by:Record<number,Hole[]>):Record<number,Hole[][]>=>Object.fromEntries(Object.entries(by).map(([k,list])=>{
  const out:Hole[][]=floors.map(()=>[]); for(const o of list) { let i=0, y=base; while(i+1<floors.length && o.y0>=y+floors[i]-.01) y+=floors[i++]; out[i].push({...o,y0:o.y0-y,y1:o.y1-y}); }
  return [k,out.map(r=>r.sort((a,b)=>a.u-b.u))];
}));
const door=(u:number,half:number,y0:number,y1:number,colour:string,more:Partial<Hole>={}):Hole=>boards(u,half,y1,colour,{y0,...more});
const look=(wall:string,band:string,wide:number,frame:string,more:Partial<Look>={}):Partial<Look>=>({wall,band,wide,frame,measuredStoreys:true,...more});
/** A light or a leaf laid on a wall where no storey has it. */
const laid=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,frame:string,detail:number,n=2,fill='glass',d=0,m=1)=>{ kit.material=fill; f.block(u-half,u+half,y0,y1,d,d+.03); if(detail>1) return; kit.material=frame;
  for(let i=0;i<=n;i++) { const c=u-half+2*half*i/n; f.block(Math.max(u-half,c-.03),Math.min(u+half,c+.03),y0,y1,d+.03,d+.06); } for(let i=0;i<=m;i++) { const y=y0+(y1-.06-y0)*i/m; f.block(u-half,u+half,y,y+.06,d+.03,d+.06); } };
/** A band along a wall, open where the doors are: [middle, half width] of each, from left to right. */
const band=(f:Wall,y0:number,y1:number,out:number,gaps:readonly (readonly [number,number])[]=[],u0=0,u1=f.l)=>{ let at=u0; for(const [u,half] of gaps) { if(u-half>at) f.block(at,u-half,y0,y1,0,out); at=u+half; } if(u1>at) f.block(at,u1,y0,y1,0,out); };
const sills=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[],tall=.1,out=.12)=>{ kit.material=mat; for(const [u,half,y] of list) f.block(u-half-.14,u+half+.14,y-tall,y,0,out); };
const pipe=(kit:MeshKit,f:Wall,u:number,y0:number,y1:number,mat:string)=>{ kit.material=mat; f.block(u-.05,u+.05,y0,y1,0,.1); };
/** An iron rail on a slab: thin uprights between two bars, with its two ends. */
const rail=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,detail:number,mat:string,tall=.95,step=.13)=>{ kit.material=mat; const a=out-.06, b=out-.03;
  for(const y of [.08,tall-.05]) { f.slab(u0,u1,at+y,at+y+.045,a,b); for(const u of [u0,u1-.03]) f.slab(u,u+.03,at+y,at+y+.045,0,a); }
  const n=Math.max(1,Math.round((u1-u0)/(detail ? step*4 : step))); if(detail<2) for(let i=0;i<=n;i++) { const u=Math.min(u1-.025,u0+(u1-u0)*i/n); f.slab(u,u+.025,at,at+tall,a,b); } };
const slab=(kit:MeshKit,f:Wall,u0:number,u1:number,at:number,out:number,mat:string,tall=.16,consoles:readonly number[]=[])=>{ kit.material=mat; f.block(u0,u1,at-tall,at,0,out); for(const u of consoles) { f.block(u-.1,u+.1,at-tall-.18,at-tall,0,out*.75); f.block(u-.1,u+.1,at-tall-.4,at-tall-.18,0,out*.4); } };
/** A balcony with a closed front of plaster, its foot and its coping; the ends closed too, or barred. */
const tub=(kit:MeshKit,f:Wall,u0:number,u1:number,foot:number,at:number,top:number,out:number,mat:string,edge:string,detail:number,barred=false)=>{ kit.material=mat; f.block(u0,u1,foot,at,0,out); f.slab(u0,u1,at,top,out-.14,out);
  if(barred) { kit.material='iron'; for(const u of [u0,u1-.03]) { for(const y of [at+.1,(at+top)/2,top-.08]) f.slab(u,u+.03,y,y+.035,0,out-.14); if(!detail) for(let d=.12;d<out-.2;d+=.14) f.slab(u,u+.02,at,top-.05,d,d+.02); } }
  else for(const u of [u0,u1-.14]) f.slab(u,u+.14,at,top,0,out-.14);
  if(detail<2) { kit.material=edge; f.slab(u0-.03,u1+.03,top,top+.07,out-.18,out+.04); f.slab(u0-.02,u1+.02,foot,foot+.1,out,out+.025); for(const u of [u0-.02,u1-.06]) f.slab(u,u+.08,foot,top,out,out+.02); } };
/** Stone frame with ears and a shelf over it. */
const eared=(kit:MeshKit,f:Wall,mat:string,list:readonly (readonly [number,number,number])[])=>{ kit.material=mat; for(const [u,half,y] of list) { f.block(u-half-.27,u-half-.02,y-.3,y+.16,0,.05); f.block(u+half+.02,u+half+.27,y-.3,y+.16,0,.05); f.block(u-half-.24,u+half+.24,y+.16,y+.27,0,.13); } };
/** Ribs of a door that rolls up, in the depth of its reveal. */
const ribs=(kit:MeshKit,f:Wall,u:number,half:number,y0:number,y1:number,mat:string,detail:number,step=.3)=>{ if(detail>1) return; kit.material=mat; for(let y=y0+step;y<y1-.05;y+=detail ? step*2 : step) f.block(u-half,u+half,y,y+.02,-.13,-.1); };
/** The plot of the house out of its walls. */
const plot=(side:(k:number)=>Wall,n:number):P[]=>Array.from({length:n},(_,k)=>side(k).point(0));
const span=(n:number,y:number,step:number)=>Array.from({length:n},(_,i)=>y+i*step);

const S='limeSand', W='white';
export const F={s1947:[3.6,3.15,4.13],s2237:[3.03,2.9,4.05],s4203:[3.6,2.95],s2947:[3.3,3.06],s2987:[3.3,3.67],s1320:[4.7,3.1,2.97],s2489:[3.4,3.1,3.11],s4894:[4,3.4],s3669:[3.6,2.8,2.81],s6856:[1.83],s1907:[4.5,3,3.26],s1390:[3.8],s5554:[4.18],s8007:[2.83],s3232:[1.65],
  s537:[4.9,3.25,2.9,2.75,3.7,3.2,3.2,3.2,3.2,3.2,2.85],s845:[2.97,...span(11,3,0)],s269:[2.68,3.3,3.3,3.35]} as const;
/** Floors of the two towers, from the first above the ground. */
const Y537=[77.65,80.9,83.8,86.55,90.25,93.45,96.65,99.85,103.05,106.25], Y845=span(11,72.6,3);
const us2489=[2.5,5,11.95,14.5], us1907=[1.69,2.84,5.69,6.75,9.59,10.72,13.53,14.68];
const ne269:readonly (readonly [number,number])[]=[[.79,2.88],[3.73,5.88],[7.41,10.65],[11.38,12.3],[13.27,15.47],[18.98,21.22],[22,24.16]].flatMap(([a,b])=>[[a,b],[49.64-b,49.64-a]] as [number,number][]).sort((p,q)=>p[0]-q[0]);

/** Slits of the two stairs, half a storey out of step with the rest. */
const stairs269=[17.1,32.54], slit269=[67.5,70.9,74.3];

export type Shown = Front & { /** Where a part begins in the middle of a wall: the row of openings for that length of it. */ pick?:(edge:number|undefined,l:number)=>number|undefined };
export const fronts=new Map<number,Shown>([
  // 1947. The round corner: closed balconies run the whole length of both streets, glass goes round the bend.
  [1180729403,{floors:[],parts:true,pick:(k,l)=>k===1 && l<3 || k===2 && l<3 ? 100 : undefined,rows:rows(82.52,F.s1947,{
    0:[door(1.37,.37,82.7,85.5,W,{glazed:true,blind:undefined}),win(2.42,.38,83.9,85.54,{grille:'bars'}),win(3.47,.42,83.9,85.54,{grille:'bars'}),door(4.53,.42,82.7,85.54,W,{fanlight:true,entryLeaf:'lowFanlight',leaves:2.1}),...[6.54,7.54,8.64,9.75].map(u=>win(u,.38,83.9,85.54)),
      ...[1.77,4.31,6.84,9.46].flatMap(u=>[roll(u,.54,87.3,88.8,.35),roll(u,.54,90.55,92.2,.35)])],
    3:[win(3.2,.45,83.9,84.9,{grille:'bars'}),door(5.89,.52,82.6,84.7,'timber'),win(8.04,.52,83.7,84.8,{grille:'bars'}),...[3.3,6,8.27,10.5].flatMap(u=>[roll(u,.55,86.9,88.1,.3),roll(u,.55,90.2,91.5,.3)])],
    100:[french(1,.78,82.6,85.5,{colour:'timberDark'}),win(1,.55,87.2,88.8),win(1,.55,90.5,92.2)]}),look:look('limeSalmon','limeFaint',.08,W),
    draw:({kit,side,detail})=>{ const f=side(0), e=side(3), o=plot(side,9), ring=[o[0],o[1],...bow(o),...o.slice(3)], turn=[1,2,3,4].map(k=>wallOf(kit,ring,k));
      kit.material='limeTan'; f.block(0,f.l,84.73,84.87,-.04,.05); sills(kit,f,'limeTan',[1.77,4.31,6.84,9.46].flatMap(u=>[[u,.54,87.28],[u,.54,90.53]] as const));
      for(const [foot,at,top] of [[85.95,86.15,87.1],[89.1,89.3,90.4]]) tub(kit,f,.3,10.5,foot,at,top,1,'limeSalmon','limeFaint',detail); for(const [foot,at,top] of [[85.78,85.96,86.7],[89.7,89.9,90.9]]) tub(kit,e,1.2,12,foot,at,top,.95,'limeSalmon','limeFaint',detail);
      for(const u of [1.77,4.31,6.84,9.46]) for(const y of [88.8,92.2]) { kit.material='limeFaint'; f.block(u-.09,u+.09,y+.02,y+.2,0,.07); } sills(kit,f,'limeFaint',[6.54,7.54,8.64,9.75,2.38,3.5].map(u=>[u,.4,83.9] as const));
      // The bend: a ring of concrete on brackets under the roof, lines of tiles between the lights, a canopy over the café.
      for(const t of turn) { kit.material='limeFaint'; t.slab(-.02,t.l+.02,93.55,94.1,-.25,.45); t.block(0,t.l,89.25,89.42,0,.1); t.block(0,t.l,86.05,86.25,0,.75); for(const u of [.14,t.l-.14]) t.block(u-.09,u+.09,93.1,93.55,0,.32);
        if(!detail) { kit.material='limeTerra'; for(let y=86.5;y<93;y+=.45) for(const [a,b] of [[0,t.l/2-.75],[t.l/2+.75,t.l]]) t.block(a,b,y,y+.02,0,.008); } }
      kit.material='limeFaint'; f.slab(0,f.l,93.2,93.45,-.2,.3); e.slab(0,e.l,93.2,93.45,-.2,.3); pipe(kit,f,.1,82.8,93.3,'limeSmoke'); }}],
  // 2237. Pink with white borders; the stairs stand in a white strip with slits.
  [1193509576,{floors:[],parts:true,rows:rows(83.22,F.s2237,{0:[...[1.99,4.77].flatMap(u=>[win(u,.57,84.88,85.88),roll(u,.57,86.5,88.7,.3),roll(u,.57,89.35,91.5,.3)]),french(6.77,1.03,83.25,85.28,{colour:'bronzeWarm'}),door(9.13,1.04,83.25,85.14,'bronzeWarm'),...[8.9,12.06].flatMap(u=>[roll(u,.63,86.5,88.7,.3),roll(u,.63,89.35,91.5,.3)])],
    2:[win(4,.5,87.3,88.6),win(4,.5,90.2,91.5),win(10,.5,87.3,88.6),win(10,.5,90.2,91.5)]}),look:look('limeRosa',W,.1,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material=W; band(f,82.3,83.95,.04,[[6.77,1.12],[9.13,1.12]]); f.block(5.6,7.85,85.93,92.6,0,.05); for(const [y0,y1] of [[86,86.42],[88.72,89.12]]) { band(f,y0,y1,.03,[],0,5.6); band(f,y0,y1,.03,[],7.85,f.l); } f.block(0,f.l,92.6,92.9,0,.1); f.block(0,f.l,92.9,93.85,0,.05); f.slab(0,f.l,93.85,94,-.3,.12);
      for(const u of [1.99,4.76]) f.block(u-.7,u+.7,83.9,84.8,0,.04); for(const [a,b] of [[85.98,86.28],[88.76,89.08],[91.56,91.89]]) laid(kit,f,6.72,.85,a,b,W,detail,3,'glass',.05);
      for(const [foot,at,top,y] of [[86.25,86.45,87.6,0],[89.1,89.3,90.4,1]]) { for(const [a,b] of [[1.28,2.67],[4.08,5.52]]) tub(kit,f,a,b,foot,at,top,.8,'limeRosa',W,detail); tub(kit,f,8.03,13.4,foot,at,top,1,'limeRosa',W,detail,true); if(y && !detail) { kit.material=W; f.block(8.03,13.4,foot-.06,foot,0,1); } }
      slab(kit,f,5.58,8.12,85.93,1.1,W,.5); kit.material='limeRosa'; f.slab(5.7,8,85.53,85.85,1.1,1.12); for(const u of [.08,f.l-.08]) pipe(kit,f,u,83.5,92.6,W); }}],
  // 4203. Ochre and white; a scrolled attic over the middle bay, which stands out a hand.
  [76901974,{floors:[],parts:true,rows:rows(83.25,F.s4203,{0:[...([[1.59,.38],[5.06,.7],[8.6,.55]] as const).map(([u,h])=>door(u,h,83.5,86.27,'timberHoney',{fanlight:true,entryLeaf:'lowFanlight',leaves:2.35})),roll(1.53,.46,87.9,89.35,.3),roll(4.98,.7,87.9,89.35,.3),roll(8.62,.52,87.9,89.35,.3)],1:[],5:[win(3.6,.45,87.9,89.1)]}),look:look('limeHoney','limeFaint',.14,'timber'),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='ribOchre'; band(f,82.7,84.31,.07,[[1.59,.52],[5.06,.84],[8.6,.69]]); kit.material='limeHoney'; for(const u of [0,2.68,7.13,f.l-.3]) f.block(u,u+.3,84.31,89.5,0,.05); kit.material='limeFaint'; f.slab(0,f.l,89.5,89.78,-.25,.2);
      eared(kit,f,W,[[1.53,.46,89.1],[4.98,.7,89.1],[8.62,.52,89.1]]); sills(kit,f,W,[[1.53,.46,87.88],[4.98,.7,87.88],[8.62,.52,87.88]]);
      // The attic: a plain wall with a panel in relief, two short scrolls at its foot, a low gable on its head.
      kit.material='limeFaint'; f.slab(3.5,6.46,89.78,89.95,-.2,.16); f.slab(3.5,6.46,91.3,91.45,-.25,.14); gablet(kit,f,3.5,6.46,91.45,.38,.14); for(const [a,b] of [[2.9,3.6],[6.36,7.06]]) { f.slab(a,b,89.78,90.15,-.05,.12); f.slab(a<4 ? a+.35 : a,a<4 ? b : b-.35,90.15,90.55,-.05,.12); }
      if(detail<2) { f.block(3.95,6.01,90.15,91.15,.05,.08); kit.material='limeHoney'; f.block(4.1,5.86,90.28,91.02,.08,.09); kit.material='limeFaint'; f.block(4.7,5.26,90.4,90.9,.09,.14); for(const u of [4.25,5.35]) f.block(u,u+.36,90.58,90.72,.09,.12); }
      kit.material='tile'; for(const [a,b] of [[0,2.9],[7.06,f.l]]) f.block(a,b,89.78,89.93,0,.4); fenceCorner(kit,detail); }}],
  // 2947. Cream with a stone foot; two fronts of the same three bays meet on a pillar.
  [1415705069,{floors:[],parts:true,rows:rows(86.64,F.s2947,{...Object.fromEntries(([[0,[2,4.23,6.37]],[1,[1.7,3.73,5.83]]] as const).map(([k,[a,m,b]])=>[k,[...[a,b].map(u=>roll(u,.53,87.9,89.1,.35)),door(m,.53,86.75,89.2,'timberWorn',{fanlight:true,entryLeaf:'lowFanlight',leaves:2}),...[a,m,b].map(u=>roll(u,.53,90.8,92.09,.3))]])),
    2:[roll(4.18,.56,90.8,92.09,.6)],8:[win(5.1,.5,90.2,91.4),win(5.1,.5,86.9,88.2)]}),look:look('limeButter','limeSand',.15,W),
    draw:({kit,side,detail})=>{ for(const [f,m,us] of [[side(0),4.23,[2,4.23,6.37]],[side(1),3.73,[1.7,3.73,5.83]]] as const) { kit.material='limeSand'; band(f,86,87.3,.06,[[m,.68]]); f.block(0,f.l,89.85,90.1,0,.08); for(const u of [0,f.l-.32]) { f.block(u,u+.32,87.3,89.85,0,.06); f.block(u,u+.32,90.1,92.6,0,.06); }
        // Each light has a shelf over its frame, the cornice spreads on brackets.
        for(const u of us) { for(const y of [89.1,92.09]) f.block(u-.72,u+.72,y+.16,y+.28,0,.14); if(detail<2) f.block(u-.72,u+.72,90.5,90.66,0,.05); } sills(kit,f,'limeSand',us.flatMap(u=>u===m ? [[u,.53,90.78]] : [[u,.53,90.78],[u,.53,87.88]]) as [number,number,number][]);
        f.block(0,f.l,92.6,92.76,0,.18); f.block(0,f.l,92.76,92.93,0,.36); if(!detail) for(let u=.5;u<f.l-.1;u+=1.55) f.block(u-.05,u+.05,92.45,92.6,0,.22); kit.material='ironGreen'; f.block(0,f.l,92.93,93.05,.2,.42); }
      { const g=side(2); kit.material=W; around(g,0,g.l,86,92.95,.02,[[4.18,.71,90.65,92.24]]); } pipe(kit,side(0),.42,86.4,92.9,'ironGreen'); pipe(kit,side(1),side(1).l-.42,86.3,92.9,'ironGreen'); fenceGarden(kit,detail); }}],
  // 2987. Walls of patterned tiles over a foot of stone blocks; a garage under an old glazed loft, a terrace over an arch.
  [320993771,{floors:[],parts:true,pick:(k,l)=>k===0 ? (l<3.42 ? 100 : l<3.7 ? 102 : 101) : k===1 ? (l<3.6 ? 103 : 104) : undefined,rows:rows(85.43,F.s2987,{100:[door(1.72,1,85.6,87.34,'ironWhite'),win(1.68,1.3,89.5,90.8,{grid:[6,2],frame:'timberDark'})],
    101:[roll(2.16,.56,86.86,88.1,.4),win(4.88,.47,86.86,88.1,{grille:'bars'}),roll(2.16,.57,90,91.15,.35),roll(4.88,.56,90,91.15,.35)],102:[{...niche(1.74,1,85.5,87.62,1.4),rise:.85}],103:[{...niche(1.5,.8,86.6,87.6,.35),rise:.7}],104:[2.4,5.4,8.4].map(u=>win(u,.45,90,91.15))}),look:look('azulejoWhite','limeGrey',.13,W),
    draw:({kit,side,detail})=>{ const f=side(0), g=side(1); kit.material='settsDark'; band(f,84.8,86.08,.08,[[1.72,1.02],[11.7,1.02]]); if(detail<2) { kit.material='stoneSeFoot'; for(const y of [85.45,85.78]) band(f,y,y+.03,.085,[[1.72,1.02],[11.7,1.02]]); if(!detail) for(let u=3.5;u<10.5;u+=.62) f.block(u,u+.03,85.4,86.08,.08,.085); }
      // Rough blocks stand for the jambs of the garage and of the arch.
      kit.material='settsDark'; for(const [a,b,y] of [[0,.68,88.6],[2.76,3.3,88.6],[10.1,10.66,86.8],[12.74,13.3,86.8]]) for(let i=0,v=86.08;v<y-.1;v+=.42,i++) f.block(a+(i%2)*.06,b-(i%2)*.06,v,Math.min(y,v+.38),0,.07);
      f.block(.68,2.76,87.42,88.5,0,.06); kit.material='limeGrey'; f.block(0,3.3,88.5,88.68,0,.12); f.block(0,3.3,91.25,91.5,0,.1);
      // The tiles, 16 cm wide, a row of white six-sided figures to every 32 cm: a dark red lozenge between two of them, a red point over and under each. From afar a red band to a row.
      // Over the terrace the wall steps back; each of its two sides has a glazed door behind a white shutter.
      const back=([[-380.029,-688.412],[-377.166,-690.246],[-375.271,-687.286]] as P[]).concat([[-372.7,-711.7]]), b0=wallOf(kit,back,0), b1=wallOf(kit,back,1), doors=[[1.6,.55,88.9,91.2]] as const;
      for(const q of [b0,b1]) { kit.material='limeFaint'; q.slab(.93,2.27,88.95,91.25,0,.05); kit.material='white'; q.slab(1.05,2.15,88.97,91.12,0,.06); if(!detail) { kit.material='limeSmoke'; for(let y=89.1;y<91.1;y+=.14) q.panel(1.05,2.15,y,y+.012,.062); } }
      if(detail<2) { kit.material='doorMaroon'; const shut=[[5.46,.7,86.72,88.27],[8.19,.61,86.72,88.27],[5.46,.7,89.95,91.3],[8.18,.7,89.95,91.3],[5.46,.87,89.72,89.97],[8.18,.87,89.72,89.97]] as const, own=[5.8,8.8,11.8].map(u=>[u,.6,89.85,91.3] as const), du=detail ? .64 : .16, dy=.32, none=[] as const;
        const arch=(u:number,y:number)=>{ const q=Math.abs(u-11.7); return q<1.14 && y<87.7+.95*Math.sqrt(1-(q/1.14)**2); };
        for(const [w0,a,b,y0,y1,cut] of [[f,3.4,9.86,86.1,92.24,shut],[f,0.06,3.24,88.7,89.36,none],[f,9.98,13.4,86.9,88.74,none],[g,.1,2.9,86.9,88.7,[[1.5,.95,86,88.45]]],[g,3.5,g.l-.1,86.2,92.24,own],[b0,.05,b0.l-.05,88.97,92.24,doors],[b1,.05,b1.l-.05,88.97,92.24,doors]] as const) {
          const hid=(u0:number,u1:number,lo:number,hi:number)=>cut.some(([q,h,c,e])=>u1>q-h && u0<q+h && hi>c && lo<e) || (w0===f && a>9.9 && (arch(u0,lo) || arch(u1,lo)));
          for(let y=y0;y<y1-.28;y+=dy) for(let u=a;u<b-.1;u+=du) {
            if(detail) { const e0=Math.min(b,u+du); if(!hid(u,e0,y+.02,y+.1)) w0.panel(u,e0,y+.02,y+.1,.006); continue; }
            const m=u+.08, c=y+.14, out=new Vector3(w0.n[0],0,w0.n[1]), p=(x:number,h:number)=>{ const [X,Z]=w0.point(x,.006); return new Vector3(X,h,Z); };
            if(!hid(u,m,c-.14,c+.14)) kit.quad(p(u+.002,c),p(u+.04,c-.14),p(u+.078,c),p(u+.04,c+.14),out);
            for(const k of [-1,1]) if(m+.07<b && !hid(m,m+.08,c+k*.12-.035,c+k*.12+.035)) kit.tri(p(m+.012,c+k*.085),p(m+.068,c+k*.085),p(m+.04,c+k*.155),out); } } }
      for(const u of [5.46,8.18]) { slab(kit,f,u-.85,u+.85,89.95,.36,'limeGrey',.1); rail(kit,f,u-.82,u+.82,89.95,.36,detail,'iron',.3,.16); } sills(kit,f,'limeGrey',[[5.48,.56,86.84],[8.19,.47,86.84]]);
      // The terrace: a slab that stands out, a rusty wrought rail round two sides; a low wall and a wicket under the arch.
      kit.material='limeGrey'; f.slab(9.4,13.65,88.74,88.95,0,.25); g.slab(-.25,3,88.74,88.95,0,.25); rail(kit,f,9.5,13.5,88.95,.15,detail,'rust',.85,.2); { kit.material='rust'; for(const y of [89.03,89.75]) g.slab(0,3,y,y+.045,.02,.05); if(detail<2) for(let u=0;u<3;u+=detail ? .6 : .2) g.slab(u,u+.025,88.95,89.8,.02,.05); if(!detail) for(let u=9.6;u<13.4;u+=.4) f.slab(u,u+.3,89.38,89.41,.09,.12); }
      for(const [a,b] of [[10.5,11.5],[12.2,f.l]]) { kit.material='settsDark'; f.slab(a,b,85,86.76,0,.14); kit.material='limeGrey'; f.slab(a-.03,b+.03,86.76,86.9,-.1,.18); } kit.material='limeGrey'; f.slab(11.5,12.2,85,85.55,-.1,.1); rail(kit,f,11.5,12.2,85.58,.05,detail,'rust',1.2,.12); kit.material='tile'; f.block(3.3,9.9,92.25,92.4,0,.35); ribs(kit,f,1.72,1,85.6,87.34,'limeSmoke',detail,.34); fenceTiles(kit,detail); }}],
  // 1320. A long block of flats, the same to the left and to the right of its stairs.
  [1984949546,{floors:[],parts:true,rows:rows(85.53,F.s1320,{0:[...([[7.85,.33],[12.95,.33],[5.5,.65],[15.3,.65],[2.2,.67],[18.6,.67]] as const).flatMap(([u,h])=>[...(u===18.6 ? [] : [roll(u,h,88.15,89.45,.3)]),roll(u,h,91.2,92.5,.3),roll(u,h,94.3,95.5,.3)]),french(18.7,.87,86.9,89.5,{colour:W}),french(10.4,.61,86.75,89.5,{colour:'timber'}),win(10.4,.61,90.65,92.5,{grid:[2,4]}),french(10.4,.55,93.4,95.6,{colour:W})]}),look:look('limeButter','limeFaint',.06,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeSlate'; band(f,84.9,87.47,.05,[[10.4,.75],[18.7,1]]); kit.material='limeFaint'; f.block(0,f.l,95.95,96.2,0,.16); f.slab(0,f.l,96.85,96.97,-.3,.08); for(const u of [0,9.35,11.15,f.l-.3]) f.block(u,u+.3,87.47,95.95,0,.05);
      for(const [u,h] of [[7.85,.33],[12.95,.33],[5.5,.65],[15.3,.65],[2.2,.67],[18.6,.67]] as const) for(const y of [89.45,92.5,95.5]) { if(u===18.6 && y<90) continue; kit.material=W; f.block(u-h-.06,u+h+.06,y,y+.24,0,.13); } sills(kit,f,'limeFaint',[7.85,12.95].flatMap(u=>[88.13,91.18,94.28].map(y=>[u,.33,y] as const))); sills(kit,f,'limeFaint',[5.5,15.3,2.2].flatMap(u=>[88.13,91.18,94.28].map(y=>[u,.66,y] as const)));
      if(detail<2) for(const u of [2.2,5.5,7.85,12.95,15.3]) { kit.material='dark'; f.block(u-.26,u+.26,86.88,87.12,.05,.062); } slab(kit,f,9.7,11.1,93.38,.38,'limeFaint',.14); rail(kit,f,9.73,11.07,93.38,.38,detail,'iron',.85); slab(kit,f,9.5,11.3,89.9,.7,'limeFaint',.14); kit.material='limeGrey'; f.block(9.7,11.1,85,86.75,0,.5); }}],
  // 2489. Green between white pilasters; closed balconies tie the two lights of every half.
  [2028277198,{floors:[],parts:true,rows:rows(86.39,F.s2489,{0:[...us2489.flatMap(u=>[roll(u,.6,87.64,89,.35),roll(u,.6,90.4,92.1,.35),roll(u,.6,93.45,95.3,.35)]),door(8.4,.66,86.6,88.93,W,{glazed:true,blind:undefined,grille:'bars'}),win(8.43,.56,90.37,91.4),win(8.43,.56,92.94,95.14,{grid:[3,5]})]}),look:look('azulejoRib',W,.08,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeGrey'; band(f,85.8,87.33,.05,[[8.4,.76]]); kit.material=W; for(const [a,b] of [[0,1],[6.4,7.35],[9.64,10.5],[15.58,f.l]]) f.block(a,b,87.33,95.6,0,.07); f.block(0,f.l,95.6,95.85,0,.14); f.slab(0,f.l,96.5,96.62,-.3,.08);
      for(const m of [3.75,13.22]) for(const [a,b] of [[87.64,89],[90.4,92.1],[93.45,95.3]]) f.block(m-.58,m+.58,a,b,0,.05); for(const [a,b] of [[1.85,5.87],[10.35,15.2]]) for(const [at,top] of [[89.6,90.35],[92.7,93.4]]) { tub(kit,f,a,b,at-.18,at,top-.1,.75,'azulejoRib',W,detail); rail(kit,f,a,b,top-.05,.72,detail,'iron',.3,.6); }
      for(const u of us2489) { kit.material='dark'; f.block(u-.32,u+.32,86.7,86.95,.05,.062); } sills(kit,f,W,us2489.map(u=>[u,.6,87.62] as const)); slab(kit,f,7.45,9.4,89.35,.7,W,.16); if(!detail) { kit.material='limeHoney'; for(const [u,y] of [[8.1,93.4],[8.62,94.1],[8.1,94.6]]) f.block(u-.1,u+.16,y,y+.3,-.11,-.09); } fenceWicket(kit,detail); }}],
  // 4894. Blue, with white pilasters and an iron balcony over the door.
  [1068002278,{floors:[],parts:true,rows:rows(86,F.s4894,{0:[...[1.99,6.07].flatMap(u=>[roll(u,.5,87.72,89.1,.35),roll(u,.5,91,92.4,.35)]),door(4.1,.43,86.28,89.17,'limeSmoke',{fanlight:true,entryLeaf:'lowFanlight',leaves:2.05}),french(4.12,.43,90.2,92.45,{colour:W})]}),look:look('limeSky',W,.13,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeCobalt'; band(f,85.5,86.83,.05,[[4.1,.57]]); kit.material=W; f.block(0,f.l,89.5,89.68,0,.07); for(const [a,b] of [[.19,.91],[7.25,7.81]]) { f.block(a,b,86.83,89.5,0,.07); f.block(a,b,89.68,93,0,.07); } f.block(0,f.l,93,93.3,0,.16); f.slab(0,f.l,93.85,93.95,-.3,.06);
      for(const u of [1.96,6.05]) grate(kit,f,u-.3,u+.3,86.35,86.65,.05,detail); sills(kit,f,W,[1.99,6.07].flatMap(u=>[[u,.5,87.7],[u,.5,90.98]] as const)); slab(kit,f,3.45,4.95,89.91,.5,W,.18,[3.65,4.75]); rail(kit,f,3.5,4.9,89.91,.5,detail,'iron',.85,.12); }}],
  // 3669. Worn plaster; the balconies are fronts of stone that reach to the glass of the top floor.
  [1892470595,{floors:[],parts:true,rows:rows(86.19,F.s3669,{0:[2.5,6.95].flatMap(u=>[roll(u,.83,87.35,88.7,.3,{grid:[3,1]}),roll(u,.83,90.4,91.55,.3,{grid:[3,1]}),roll(u,.83,92.65,94.8,.3,{grid:[3,1]})]),
    7:[win(11.2,.56,93.25,94.9),win(8.96,.39,93.25,94.9),win(4.79,.62,93.25,94.9),win(6.75,.44,90.6,92.4,{grid:[2,4]}),win(6.75,.44,92.7,94.8,{grid:[2,4]}),win(11.13,.6,90.2,91.7)]}),look:look('stoneSe','limeGrey',.13,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='stoneDark'; f.block(0,f.l,85.5,86.8,0,.06); kit.material='limeGrey'; f.block(0,f.l,95.05,95.35,0,.25); f.block(0,f.l,89.6,89.78,0,.06); for(const [a,b] of [[.9,3.8],[4.9,8.2]]) tub(kit,f,a,b,91.6,91.78,93.15,.7,'limeGrey','limeGrey',detail); sills(kit,f,'limeGrey',[2.5,6.95].flatMap(u=>[[u,.83,87.33],[u,.83,90.38]] as const)); pipe(kit,f,.75,86.3,95.1,'limeSmoke'); fenceNorth(kit,detail); }}],
  // 6856. The small house at the end of a drive that lies lower than the map has the ground: the head of its garage door alone shows.
  [340635773,{floors:[],parts:true,rows:rows(90.27,F.s6856,{1:[win(2.35,.5,90.62,91.5)]}),look:look('limeTan','limeGrey',.1,W),draw:({kit,side,detail})=>{ const f=side(1); laid(kit,f,2.9,1.2,88,90.05,'timberDark',detail,1,'bronzeWarm',0,5); kit.material='sheetGrey'; f.block(0,f.l,91.9,92.05,0,.12); }}],
  // 1907. Three floors on the top of the retaining wall: the lights go in pairs.
  [1078488711,{floors:[],parts:true,rows:rows(91.14,F.s1907,{0:us1907.flatMap(u=>[roll(u,.42,93.2,94.6,.25),roll(u,.42,96.4,97.8,.25),roll(u,.42,99.75,101.1,.25)])}),look:look('limeAsh',W,.05,W),
    draw:({kit,side,detail})=>{ const f=side(0); kit.material='limeGrey'; f.block(0,f.l,90,92.2,0,.04); kit.material=W; f.block(0,f.l,101.45,101.8,0,.25); for(const y of [95.5,98.55]) f.block(0,f.l,y,y+.16,0,.05); sills(kit,f,W,us1907.flatMap(u=>[93.18,96.38,99.73].map(y=>[u,.45,y] as const)),.08,.08); fenceHill(kit); }}],
  // 1390. The school of one floor: glass to the avenue, a porch of openings at the side.
  [671245275,{floors:[],parts:true,rows:rows(83,F.s1390,{0:[win(2.8,.7,84.9,86.1,{grid:[2,1]}),win(7.9,.7,84.9,86.1,{grid:[2,1]})],11:[win(1.88,.77,84.9,86.1,{grid:[3,1]}),win(4.45,.73,84.9,86.1,{grid:[3,1]})],9:[win(4.56,.43,84.9,85.5,{grille:'bars'}),door(6.1,.4,83.6,85.55,'timberWorn'),win(6.9,.17,84.5,85.4)]}),look:look('limeAsh','limeGrey',.06,W),
    draw:({kit,side,detail})=>{ for(const k of [9,10,11]) { const f=side(k); kit.material='limeGrey'; if(k===9) band(f,82.4,83.8,.03,[[6.1,.5]]); else f.block(0,f.l,82.4,83.8,0,.03); } fenceSchool(kit,detail); }}],
  [2121285950,{floors:[],parts:true,rows:rows(83.62,[3.03],{}),look:look('limeAsh','limeGrey',.06,W)}],
  [2085242993,{floors:[],parts:true,rows:rows(81.67,F.s5554,{}),look:look('limeCream','limeGrey',.1,W)}],
  [1956659608,{floors:[],parts:true,rows:rows(82.17,F.s8007,{}),look:look('limeCream','limeGrey',.1,W)}],
  // 3232. Bare walls: the openings are holes.
  [1459226890,{floors:[],parts:true,rows:rows(77.75,F.s3232,{0:[],1:[],2:[],3:[]}),look:look('rubbleSe','stoneOld',.1,'timberWorn'),draw:({kit,side,detail})=>{ for(const [k,us] of [[0,[2.5,6,9.5]],[1,[3,7.8]],[2,[2.5,6,9.5]],[3,[3,7.8]]] as const) { const f=side(k); kit.material='dark'; for(const u of us) f.block(u-.45,u+.45,81.6,83.2,0,.02); if(detail<2) sills(kit,f,'stoneOld',us.map(u=>[u,.45,81.6] as const)); } }}],
  // 537. Black tiles between beige belts. Six floors carry three stacks of closed balconies, four lower ones step forward.
  [919535495,{floors:[],parts:'front',rows:rows(72.75,F.s537,{
    1:[french(11.4,1.7,74.95,77.05,{colour:'iron'}),win(16,1.7,76.25,77.05,{grid:[4,1],frame:'iron'}),...[1.6,3.6,5.6,7.6,20.4,22.4].map(u=>win(u,.45,76.4,77.3)),
      ...Y537.flatMap((y,i)=>[...(i<4 ? [3.1,8.4,13.6,18.9,22.9].map(u=>french(u,i<4 && u===22.9 ? .9 : 1.25,y+.05,y+2.2,{colour:W})) : [french(2.4,1.5,y+.05,y+2.2,{colour:W}),french(12,1.7,y+.05,y+2.2,{colour:W}),french(21.2,1.7,y+.05,y+2.2,{colour:W}),win(7.6,.8,y+.9,y+2.2),win(16.5,.8,y+.9,y+2.2)])])],
    0:[...[2.2,4.4,6.6].map(u=>win(u,.45,76.4,77.3)),...Y537.flatMap(y=>[3.65,6.95].map(u=>win(u,.72,y+.9,y+2.25)))],2:[],3:Y537.flatMap(y=>[1.6,4.2,6.8].map(u=>win(u,.5,y+.9,y+2.25))),4:[],5:[],6:[]}),look:look('graniteDark','limeSand',.05,W),
    draw:({kit,side,detail})=>{ const ring=south537(plot(side,8)), f=wallOf(kit,ring,1), e=wallOf(kit,ring,0), L=f.l;
      const h=wallOf(kit,ring,2), n=wallOf(kit,ring,3); kit.material='limeAsh'; around(f,0,L,72,77.37,.06,[...[1.6,3.6,5.6,7.6,20.4].map(u=>[u,.5,76.35,77.35] as const),[11.4,1.76,72,77.12],[16,1.76,76.2,77.12]]); around(e,0,e.l,72,77.37,.06,[2.2,4.4,6.6].map(u=>[u,.5,76.35,77.35] as const)); for(const w0 of [h,n]) w0.block(0,w0.l,72,77.37,0,.06);
      // The stairs: a white shaft with a slit to each floor, turned to the hill.
      kit.material=W; for(const k of [4,5,6]) { const t=side(k); t.block(0,t.l,77.37,112,0,.05); if(k===5) for(const y of Y537) laid(kit,t,t.l/2,.4,y+1.5,y+2.3,W,detail,1,'glass',.05); }
      // Belts at every floor, a field of ochre under each light.
      for(const y of Y537) { kit.material='limeFaint'; for(const w0 of [e,h,n]) w0.block(0,w0.l,y-.34,y+.12,0,.05); if(y>90) f.block(0,L,y-.34,y+.12,0,.05); kit.material='ochre'; for(const u of [1.6,4.2,6.8]) n.block(u-.5,u+.5,y+.16,y>100 ? y+.68 : y+.8,0,.04); for(const u of [3.65,6.95]) e.block(u-.72,u+.72,y+.16,y+.8,0,.04); if(y>90) for(const u of [7.6,16.5]) f.block(u-.8,u+.8,y+.16,y+.8,0,.04); }
      for(const y of Y537.slice(4)) { for(const [a,b] of [[-.05,6.2],[9,15],[18,L+.05]]) tub(kit,f,a,b,y-.2,y,y+1.1,1.5,W,'limeSand',detail); tub(kit,e,9.8,e.l+1.5,y-.2,y,y+1.1,.9,W,'limeSand',detail); }
      // The pale skin of the three deep balconies, then the gallery with its posts and pierced blocks.
      for(const [u,y,top] of [[18,77.65,78.9],[17.4,80.9,82],[16.8,83.8,84.9]]) { const out=u-14.4; kit.material=W; f.slab(-.95,24.65,y-.3,top+.04,out,out+.04); f.slab(-.95,24.65,top,top+.05,out-.2,out+.04); f.block(-.95,24.65,y-.3,y-.26,0,out); for(const k of [-.97,24.6]) f.slab(k,k+.05,y-.3,top+.04,1.2,out); }
      kit.material=W; f.slab(-.95,24.65,86.45,86.8,2,2.04); rail(kit,f,-.9,24.6,86.75,2,detail,'ironWhite',.85,.14); kit.material='limeSand'; for(const u of [-.26,2.69,5.99,9.05,11.88,15.07,18.02,20.94,24.45]) f.slab(u-.15,u+.15,86.75,90,1.65,1.95); f.block(-.5,24.7,89.95,90.2,0,2);
      if(detail<2) { kit.material='limeAsh'; for(let u=0;u<24;u+=detail ? 1.2 : .6) f.slab(u,u+.3,89.45,89.9,1.72,1.86); f.slab(-.2,24.4,89.36,89.45,1.7,1.9); for(const w0 of [e,h,n]) { w0.block(0,w0.l,89.36,89.45,0,.16); for(let u=.1;u<w0.l-.3;u+=detail ? 1.2 : .6) w0.block(u,u+.3,89.45,89.9,0,.14); } }
      kit.material='limeApricot'; for(const [w0,a,b,out] of [[f,-1.02,24.72,1.22],[e,-.8,15.62,1.02],[wallOf(kit,ring,2),-1.2,15.4,.9],[wallOf(kit,ring,3),-.5,8.2,.82]] as const) { w0.slab(a,b,109.08,109.47,out-.02,out+.04); w0.slab(a,b,109.45,109.48,0,out); } }}],
  // 845. Red tiles between pale belts, two stacks of closed balconies to the valley, white stairs at the back.
  [333224857,{floors:[],parts:'front',rows:rows(69.63,F.s845,{
    7:Y845.flatMap(y=>[win(2.98,.63,y+.9,y+2.2),win(25,.7,y+.9,y+2.2),french(7.6,1.2,y+.05,y+2.2,{colour:W}),french(11,1.2,y+.05,y+2.2,{colour:W}),french(17,1.2,y+.05,y+2.2,{colour:W}),french(20.6,1.2,y+.05,y+2.2,{colour:W})]),
    1:Y845.flatMap(y=>[win(5.57,.68,y+.9,y+2.2),win(10.85,1.75,y+.4,y+2.35,{grid:[5,2]})]),3:[],5:Y845.map(y=>win(8.3,1,y+.9,y+2.2,{grid:[3,1]})),0:Y845.map(y=>french(1.6,.7,y+.05,y+2.2,{colour:W})),6:Y845.map(y=>french(10,.7,y+.05,y+2.2,{colour:W}))}),look:{...look('mosaicRed','limeAsh',.05,W),lowerStoreys:0},
    draw:({kit,side,detail})=>{ const s=side(7), n=side(1), a=side(0), b=side(6), t=side(3), e=side(5);
      for(const y of Y845) { for(const f of [s,n,a,b,e]) { kit.material='limeAsh'; f.block(0,f.l,y-.32,y+.08,0,.05); } kit.material='ochre'; for(const [u,h] of [[2.98,.63],[25,.7]]) s.block(u-h,u+h,y+.1,y+.85,0,.04); for(const [u0,u1] of [[5.9,12.6],[15.2,22.5]]) tub(kit,s,u0,u1,y-.2,y,y+.95,1.3,'limeAsh','limeFaint',detail); tub(kit,a,0,2.9,y-.2,y,y+.95,1.3,'limeAsh','limeFaint',detail,true); tub(kit,b,b.l-2.9,b.l,y-.2,y,y+.95,1.3,'limeAsh','limeFaint',detail,true); }
      kit.material=W; n.block(6.5,8.9,69.6,105.5,0,.1); for(const y of Y845) { kit.material=W; n.block(9.05,12.65,y-.25,y+.35,0,.09); } kit.material='ochre'; for(let u=.15;u<3.5;u+=.55) t.block(u,u+.14,70,108.2,0,.28); kit.material='limeAsh'; for(const f of [s,n,a,b,e]) { f.slab(-.1,f.l+.1,105.58,105.93,.86,1.02); f.slab(-.9,f.l+.9,105.9,105.94,.05,.95); } }}],
  // 269. Grey concrete, strips of glass to the avenue, open galleries to the valley.
  [418977746,{floors:[],parts:true,rows:rows(65.52,F.s269,{0:[...slit269.flatMap(y=>stairs269.map(u=>win(u,.9,y,y+.36,{grid:[2,1]}))),...([[69.15,70.2],[72.5,73.5],[75.75,76.9]] as const).flatMap(([y0,y1])=>ne269.map(([a,b])=>win((a+b)/2,(b-a)/2,y0,y1,{grid:[Math.max(1,Math.round((b-a)/.8)),1]})))],
    4:[65.52,68.2,71.5,74.8].flatMap((y,i)=>span(8,3.1,6.15).map(u=>french(u,1.5,y+.05,y+(i ? 2.3 : 2.1),{colour:W})))}),look:look('limeSmoke','limeGrey',.04,W),
    draw:({kit,side,detail})=>{ const f=side(0), ring=long269(plot(side,8)), g=wallOf(kit,ring,2); kit.material='limeDove'; for(const [y0,y1] of [[69.15,70.2],[72.5,73.5],[75.75,76.9]]) ne269.slice(1).forEach(([a],i)=>{ const from=ne269[i][1]; if(a-from<1.05) f.block(from+.06,a-.06,y0,y1,0,.03); }); for(const u of stairs269) laid(kit,f,u,.9,78.45,78.8,W,detail,2);
      kit.material='limeGrey'; for(const y of [68.2,71.5,74.8]) f.block(0,f.l,y-.15,y+.1,0,.05); f.slab(0,f.l,79.15,79.25,-.3,.05); for(const y of [68.2,71.5,74.8]) { rail(kit,g,-.9,g.l+.9,y,2.72,detail,'iron',1,.14); kit.material='limeGrey'; g.slab(-.9,g.l+.9,y-.26,y+.02,2.76,2.8); }
      for(let u=6.15;u<g.l-2;u+=6.15) { kit.material='limeSmoke'; g.block(u-.12,u+.12,65.4,80.1,0,1.3); } fenceBlock(kit,detail); }}],
]);
