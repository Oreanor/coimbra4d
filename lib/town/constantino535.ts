import { Vector3 } from 'three';
import type { CompoundRoof, House, P } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { dress, type Front } from './castro479.ts';
import { d, roll, w } from './flores483.ts';
import { bars, box, planes } from './manuel512.ts';
import { onFloor } from './sameFloor.ts';

// Rua Capitão Constantino da Conceição (Urbanização Santa Isabel on the map), 2026: seven blocks of flats of the 1970s, the villas across the street, the gym.
// Fronts, yards and ends off the Street View of June 2026, each frame laid flat on its wall; roofs and the true line of the walls off the laser of 2024:
// the old outlines follow the eaves. See dossiers/today/rua-capitao-constantino-da-conceicao/535.md. Metres along a wall from its left end, heights over the floor.
type Draw = NonNullable<Front['draw']>;
type Wall = ReturnType<Parameters<Draw>[0]['side']>;
type Kit = Parameters<Draw>[0]['kit'];
const point=(o:readonly P[],u:number,v:number):P=>box(o,u,u+1,v,v+1)[0];
/** The head of a gable end stays blank; a party wall too. */
const none:readonly Hole[][]=[[],[],[],[],[]];
/** The wall takes its openings from left to right. */
const byPlace=(a:Hole,b:Hole)=>a.u-b.u;
const shift=(rows:readonly Hole[][],lift:number)=>rows.map((r,i)=>i ? r : r.map(q=>({...q,y0:q.y0+lift,y1:q.y1+lift})));
const steps=(kit:Kit,f:Wall,a:number,b:number,foot:number,top:number)=>{ kit.material='stone'; const n=Math.max(1,Math.round((top-foot)/.18)); for(let i=0;i<n;i++) f.block(a,b,foot,top-(top-foot)*i/n,0,.3+.28*i); };

type Flats = { lift:number; storey:number; base?:true; wall:string; stripe:string; yard?:string; out:number; front:number; back:number; ends:Partial<Record<number,string>>;
  /** Which balconies are glazed, left and right of the stair, storey by storey. */
  glazed:[string,string]; garages?:number; yardGlazed:string };
/** Blocks with deep balconies beside a green stair: rough-cast bays with a ribbon of glass under each ceiling; columns of pale panels on the yard side. */
const flats=(q:Flats,length:number):Front=>{
  const m=length/2, a=m-5.15, b=m-.78, c=m+.78, e=m+5.15, s=q.storey, n=[0,1,2,3];
  const small=(u:number,i:number)=>w(u,.36,.85,1.75,i ? {pane:'plain'} : {pane:'plain',grille:'grid'});
  const loggia=(u0:number,u1:number,i:number,side:0|1)=>q.glazed[side][i]==='g' ? w((u0+u1)/2,(u1-u0)/2,.95,2.6,{grid:[4,2],own:true})
    : {u:(u0+u1)/2,half:(u1-u0)/2,y0:.04,y1:2.6,pane:'dark' as const,own:true,recess:1.15};
  const front:Hole[][]=n.map(i=>[small(a-.62,i),loggia(a+.06,b-.06,i,0),...(i ? [] : [d(m,.55,2.25,{glazed:true,colour:'dark',raisedEntry:true})]),loggia(c+.06,e-.06,i,1),small(e+.62,i)]);
  const columns=[-3.55,-1.95,1.95,3.55].map(x=>m+x), turns=[m-6.2,m+6.2], drop=[.95,.2,.55,.97,.35,.97];
  const yard=n.map(i=>[...columns.map((u,k)=>roll(u,.4,1.05,2.15,drop[(i*3+k)%6],{own:true,frame:'timberDark'})),...turns.map((u,k)=>roll(u,.55,1.05,2.2,drop[(i+k*2)%6],{own:true}))].sort(byPlace));
  const end=n.map(()=>[] as Hole[]);
  const rows:Record<number,readonly Hole[][]>={}; const put=(k:number,r:Hole[][])=>{ rows[k]=q.base ? [[],...r] : shift(r,q.lift); };
  for(const k of [0,1,2,3]) put(k,k===q.front ? front : k===q.back ? yard : q.ends[k] ? n.map(()=>[w(-1,.3,1.35,1.95,{pane:'plain',own:true})]) : end);
  return {floors:q.base ? [q.lift,s,s,s,s] : [q.lift+s,s,s,s],rows,look:{wall:q.wall,band:'white',wide:0},
    draw:({kit,side,y,levels,detail})=>{
      const at=(i:number)=>i<4 ? q.base ? levels[i+1] : i ? levels[i] : y+q.lift : 2*levels[q.base ? 4 : 3]-levels[q.base ? 3 : 2], f=side(q.front), g=side(q.back), top=at(4);
      // the stair, green over its whole height, open round the street door
      kit.material=q.stripe; f.block(b,c,at(0)+2.3,top,0,.04); for(const [u,v] of [[b,m-.58],[m+.58,c]]) f.block(u,v,at(0),at(0)+2.3,0,.04);
      kit.material='white'; f.block(m-.8,m+.8,at(0)+2.34,at(0)+2.44,0,.55); steps(kit,f,m-.7,m+.7,q.base ? y+1.4 : y-.5,at(0));
      // a ribbon of glass under each ceiling of the bays, over the small window
      for(const i of n) for(const [u0,u1] of [[.35,a-.1],[e+.1,length-.35]]) { kit.material='glass'; f.block(u0,u1,at(i)+1.95,at(i)+2.6,0,.03); kit.material='ironWhite'; for(let j=0;j<=4;j++) { const u=u0+(u1-u0-.05)*j/4; f.block(u,u+.05,at(i)+1.95,at(i)+2.6,.03,.06); } for(const v of [1.92,2.58]) f.block(u0,u1,at(i)+v,at(i)+v+.05,.03,.06); }
      for(const i of n) for(const [k,u0,u1] of [[0,a,b],[1,c,e]] as const) {
        kit.material='limeCream'; f.block(u0,u1,at(i)-.2,at(i)+.12,0,q.out);
        if(q.glazed[k][i]==='g') {
          f.slab(u0,u1,at(i)+.12,at(i)+.2,q.out-.1,q.out); kit.material='glass'; f.block(u0+.03,u1-.03,at(i)+.95,at(i)+2.6,0,q.out-.05);
          kit.material='ironWhite'; for(let j=0;j<=4;j++) { const u=u0+(u1-u0-.05)*j/4; f.block(u,u+.05,at(i)+.95,at(i)+2.6,q.out-.05,q.out); }
          for(const v of [.95,1.85,2.55]) f.block(u0,u1,at(i)+v,at(i)+v+.05,q.out-.05,q.out); kit.material='limeCream'; f.block(u0,u1,at(i)+2.6,at(i)+s-.2,0,q.out);
        } else {
          kit.material=q.stripe; f.block(u0+.06,u1-.06,at(i)+.1,at(i)+2.6,-1.13,-1.1);
          for(const j of [.3,.72]) { const u=u0+(u1-u0)*j; kit.material='limeCream'; f.block(u-.65,u+.65,at(i)+.1,at(i)+2.6,-1.1,-1.06); kit.material='ironWhite'; f.block(u-.55,u+.55,at(i)+.12,at(i)+2.1,-1.06,-1.03); }
        }
        kit.material='iron'; bars(kit,f,u0+.03,u1-.03,at(i)+.12,at(i)+.95,q.out-.04,.14,detail);
      }
      // the yard: pale panels between the windows of a column, closed balconies at both ends
      const pale='limeOld'; kit.material=pale;
      if(q.yard) { kit.material=q.yard; const edge=[0,...columns.flatMap(u=>[u-.45,u+.45]),g.l]; for(let j=0;j<edge.length;j+=2) {
        // around the doors of the end balconies
        const [u,v]=[edge[j],edge[j+1]], t=turns.find(x=>x>u && x<v); for(const [p,r] of t ? [[u,t-.6],[t+.6,v]] : [[u,v]]) g.block(p,r,at(0),top,0,.02); } }
      kit.material=pale;
      for(const [u,half] of [...columns.map(u=>[u,.45] as const),...turns.map(u=>[u,.6] as const)]) for(const i of n) { g.block(u-half,u+half,i ? at(i-1)+2.2 : at(0),at(i)+1.03,0,.05); if(i===3) g.block(u-half,u+half,at(3)+2.2,top,0,.05); }
      turns.forEach((u,k)=>n.forEach(i=>{ kit.material=pale; g.block(u-.95,u+.95,at(i)-.25,at(i)-.05,0,1); g.slab(u-.95,u+.95,at(i)-.05,at(i)+.85,.9,1); for(const v of [u-.95,u+.85]) g.block(v,v+.1,at(i)-.05,at(i)+.85,0,.95);
        if(q.yardGlazed[k*4+i]==='g') { kit.material='glass'; g.block(u-.9,u+.9,at(i)+.85,at(i)+2.5,0,.93); kit.material='ironWhite'; for(const v of [-.92,-.03,.87]) g.block(u+v,u+v+.05,at(i)+.85,at(i)+2.5,.93,.97); for(const v of [1.65,2.45]) g.block(u-.92,u+.92,at(i)+v,at(i)+v+.05,.93,.97); } }));
      if(q.garages!==undefined) {
        kit.material='limeGrey'; g.block(0,g.l,y+q.garages-.3,at(0)-.28,0,.04);
        for(const [x,half] of [[-6.7,1.1],[-4.1,.85],[-1.6,.85],[1.6,.85],[4.1,.85],[6.7,1.1]]) { kit.material='limeSmoke'; g.block(m+x-half-.08,m+x+half+.08,y+q.garages,at(0)-.45,.04,.06); kit.material='ironWhite'; g.block(m+x-half,m+x+half,y+q.garages,at(0)-.55,.06,.08); if(!detail) { kit.material='limeSmoke'; for(let t=1;t<6;t++) { const u=m+x-half+half*t/3; g.block(u,u+.02,y+q.garages,at(0)-.55,.08,.09); } } }
      }
      // a gable end: one pale strip with a small window to each storey
      for(const [k,colour] of Object.entries(q.ends)) { const t=side(+k), u=t.l/2; kit.material=colour!; t.block(0,u-.42,at(0)-.9,top,0,.02); t.block(u+.42,t.l,at(0)-.9,top,0,.02); kit.material=pale; for(const i of n) { t.block(u-.42,u+.42,i ? at(i-1)+1.95 : at(0),at(i)+1.35,0,.03); } t.block(u-.42,u+.42,at(3)+1.95,top,0,.03); }
      kit.material='white'; for(const t of [f,g]) t.slab(0,t.l,top-.06,top+.06,-.1,.85);
    }};
};

type Pink = { lift:number; storey:number; wall:string; glazed:0|1; light?:number; end:number; twoColumns?:true; garages:number };
/** The pair across the street: the middle stands back between two bays, small balconies fill the corners. */
const pink=(q:Pink,length:number):Front=>{
  const inner=length-8.2, m=inner/2, s=q.storey, n=[0,1,2,3], r=(rows:readonly Hole[][])=>shift(rows,q.lift), back=length/2;
  const bay=()=>n.map(()=>[w(2.1,1.35,1,1.95,{grid:[4,1]})]);
  const end=n.map(()=>[w(-1,.32,1.2,1.75,{pane:'plain',own:true}),...(q.twoColumns ? [w(-2,.32,1.2,1.75,{pane:'plain',own:true})] : [])]);
  const yardDoors=(i:number)=>[-5,-3.4,3.4,5].map((x,k)=>({...roll(back+x,.45,.05,2.15,[.95,.4,.97,.6][(i+k)%4]),own:true}));
  return {floors:[q.lift+s,s,s,s],
    rows:{0:r(bay()),1:r(none as Hole[][]),2:r(n.map(i=>[roll(1.45,.6,.05,2.15,[.3,.5,.95,.6][i]),...(i ? [roll(m,.5,1,1.95,[0,.3,.9,.97][i])] : [d(m,.6,2.4,{glazed:true,colour:'ironWhite',raisedEntry:true}),...(q.light ? [w(m+q.light,.3,.95,1.65,{pane:'plain',grille:'bars'})] : [])]),roll(inner-1.45,.6,.05,2.15,[.4,.2,.6,.95][i])])),
      3:r(none as Hole[][]),4:r(bay()),[q.end]:r(end),[12-q.end]:r(none as Hole[][]),
      6:r(n.map(i=>[...yardDoors(i),...[-1,1].map(x=>roll(back+x*1.05,.45,1,1.95,[.97,.5,.97,.6][(i+x+4)%4]))].sort(byPlace)))},
    look:{wall:q.wall,band:'limeOld',wide:.06},
    draw:({kit,side,y,levels,detail})=>{
      const at=(i:number)=>i<4 ? i ? levels[i] : y+q.lift : 2*levels[3]-levels[2], f=side(2), g=side(6), top=at(4);
      steps(kit,f,m-.7,m+.7,y-.5,at(0));
      kit.material='limeGrey';
      for(const i of [1,2,3]) { f.block(2.75,inner-2.75,at(i)-.15,at(i)+.2,0,.03); f.block(m-.6,m+.6,at(i)+.2,at(i)+.93,0,.03); f.block(m-.6,m+.6,at(i)+2.02,at(i)+s-.15,0,.03); }
      for(const i of n) for(const [k,u0] of [[0,0],[1,inner-2.7]] as const) {
        kit.material='limeGrey'; f.block(u0,u0+2.7,at(i)-.2,at(i)+.1,0,1.1); f.slab(u0,u0+2.7,at(i)+.1,at(i)+.22,1,1.1);
        kit.material='iron'; bars(kit,f,u0+.04,u0+2.66,at(i)+.22,at(i)+.98,1.03,.13,detail); const u=k ? u0 : u0+2.66; f.block(u,u+.04,at(i)+.94,at(i)+.98,0,1.05);
        if(!i && q.glazed===k) { kit.material='glass'; f.block(u0+.04,u0+2.66,at(0)+.95,at(0)+2.6,0,1.02); kit.material='ironWhite'; for(const v of [0,1.3,2.62]) f.block(u0+v,u0+v+.06,at(0)+.95,at(0)+2.6,1.02,1.07); for(const v of [.95,1.95,2.55]) f.block(u0,u0+2.7,at(0)+v,at(0)+v+.06,1.02,1.07); }
      }
      // the yard: a long balcony to each flat over the garages
      for(const i of n) for(const x of [-6,2.3]) { const a=back+x; kit.material='limeGrey'; g.block(a,a+3.7,at(i)-.3,at(i),0,1); g.slab(a,a+3.7,at(i),at(i)+.12,.9,1); kit.material='iron'; bars(kit,g,a+.04,a+3.66,at(i)+.12,at(i)+.95,.93,.14,detail); for(const u of [a,a+3.66]) g.block(u,u+.04,at(i)+.91,at(i)+.95,0,.95); }
      kit.material='limeGrey'; g.block(0,g.l,y+q.garages-.3,at(0)-.3,0,.04);
      for(const [j,x] of [-6.7,-4,-1.35,1.35,4,6.7].entries()) { kit.material=['limeCream','sheetGrey','ironWhite'][j%3]; g.block(back+x-.85,back+x+.85,y+q.garages,at(0)-.6,.04,.07); }
      const t=side(q.end), u=t.l/2; kit.material='limeOld'; for(const i of n) t.block(u-.38,u+.38,i ? at(i-1)+1.78 : at(0),at(i)+1.18,0,.03); t.block(u-.38,u+.38,at(3)+1.78,top,0,.03);
      kit.material='limeSmoke'; t.block(0,t.l,y-1.2,at(0)-.25,0,.04);
      kit.material='white'; for(const [k,a,b] of [[0,0,4.1],[2,0,inner],[4,0,4.1],[6,0,g.l]]) side(k).slab(a,b,top-.06,top+.06,-.1,.75);
    }};
};
/** Windows of an end wall are set from its middle once its length is known. */
const centred=(front:Front,ring:readonly P[],edges:readonly number[]):Front=>({...front,rows:Object.fromEntries(Object.entries(front.rows).map(([k,rows])=>{
  if(!edges.includes(+k)) return [k,rows]; const a=ring[+k], b=ring[(+k+1)%ring.length], m=Math.hypot(b[0]-a[0],b[1]-a[1])/2;
  return [k,rows.map(r=>r?.map(q=>q.u===-1 ? {...q,u:m} : q.u===-2 ? {...q,u:m+1.9} : q))];
}))});

const shutters=(kit:Kit,f:Wall,colour:string,list:readonly (readonly [number,number,number,number])[])=>{ kit.material=colour; for(const [a,b,y0,y1] of list) { f.block(a,(a+b)/2-.02,y0,y1,-.02,.04); f.block((a+b)/2+.02,b,y0,y1,-.02,.04); } };
/** A roof that stands out before a wall, by its four upper corners (along, out, height): covering on top, `edge` along the rim, `under` seen from below. */
const overhang=(kit:Kit,f:Wall,c:readonly (readonly [number,number,number])[],thick:number,cover:string,edge:string,under:string)=>{
  const p=(i:number,down:number)=>{ const [u,out,t]=c[i%4], [x,z]=f.point(u,out); return new Vector3(x,t-down,z); }, mid=[0,1,2,3].reduce((s,i)=>s.add(p(i,0)),new Vector3()).multiplyScalar(.25);
  kit.material=cover; kit.quad(p(0,0),p(1,0),p(2,0),p(3,0),new Vector3(0,1,0)); kit.material=under; kit.quad(p(0,thick),p(1,thick),p(2,thick),p(3,thick),new Vector3(0,-1,0));
  kit.material=edge; for(let i=0;i<4;i++) { const out=p(i,0).add(p(i+1,0)).multiplyScalar(.5).sub(mid).setY(0); kit.quad(p(i,0),p(i+1,0),p(i+1,thick),p(i,thick),out.normalize()); }
};
/** A lean-to of dark sheets along the front between two storeys. */
const leanTo=(kit:Kit,f:Wall,a:number,b:number,y:number,out:number)=>{ kit.material='white'; f.block(a,b,y-.14,y-.06,0,out); kit.material='slate'; f.block(a,b,y-.06,y+.02,0,out+.06); f.block(a,b,y+.02,y+.12,0,out*.6); f.block(a,b,y+.12,y+.22,0,out*.25); };

const fronts=new Map<number,Front>([
  // 3555, nº 20. Ochre tiles and an arched porch below, dark green above a lean-to roof.
  [170416655,{floors:[4.2,1.7],
    rows:{0:[[roll(1.65,.6,1.3,2.35,.6),{u:5.3,half:1.9,y0:.6,y1:2.65,pane:'dark',own:true,recess:1.3,rise:.4}],[]],3:[[],[]]},
    look:{wall:'white',band:'white',wide:.1},
    draw:({kit,side,y})=>{
      const f=side(0); kit.material='panelGold'; for(const [a,b,y0,y1] of [[.1,.95,.5,3.25],[2.35,3.1,.5,3.25],[.95,2.35,.5,1.2],[.95,2.35,2.45,3.25]]) f.block(a,b,y+y0,y+y1,0,.03);
      f.block(3.45,7.15,y+.6,y+2.95,-1.29,-1.25); kit.material='doorGreen'; f.block(3.9,4.65,y+.65,y+2.65,-1.25,-1.2); kit.material='ironWhite'; f.block(5.5,6.6,y+1.4,y+2.5,-1.25,-1.2); kit.material='glass'; f.block(5.58,6.52,y+1.48,y+1.9,-1.2,-1.19);
      // the parapet of the porch: ochre tiles in white frames, the way in to the door on its left
      kit.material='panelGold'; f.slab(4.75,7.2,y+.58,y+1.12,-.15,-.02); kit.material='white'; for(const [a,b] of [[4.7,4.84],[5.24,5.38],[6.5,6.64],[7.06,7.2]]) f.slab(a,b,y+.58,y+1.2,-.17,.03); for(const [a,b,t] of [[4.7,7.2,1.12],[4.84,5.24,.58],[6.64,7.06,.58]]) f.slab(a,b,y+t,y+t+.1,-.17,.03); f.block(3.4,4.7,y+.5,y+.62,-.15,0);
      kit.material='ironGreen'; f.block(3.4,7.2,y+1.38,y+1.43,-.1,-.05);
      kit.material='doorGreen'; f.block(.05,f.l,y+3.35,y+4,0,.03); for(const [a,b,y0,y1] of [[.05,.9,4.2,5.9],[2.3,3.5,4.2,5.9],[4.9,6.2,4.2,5.9],[.9,2.3,4.2,4.5],[3.5,4.9,4.2,4.5],[.9,2.3,5.45,5.9],[3.5,4.9,5.45,5.9]]) f.block(a,b,y+y0,y+y1,-.5,-.44);
      for(const [a,b,drop] of [[.9,2.3,.05],[3.5,4.9,.35]]) { kit.material='glass'; f.block(a,b,y+4.5,y+5.45,-.44,-.43); kit.material='ironWhite'; f.block(a,b,y+5.45-drop,y+5.45,-.43,-.41); for(const u of [a,(a+b)/2-.03,b-.06]) f.block(u,u+.06,y+4.5,y+5.45,-.43,-.405); for(const v of [4.5,5.39]) f.block(a,b,y+v,y+v+.06,-.43,-.405); }
      leanTo(kit,f,0,f.l,y+4.12,.95);
      // the roof stands half a metre out over the green storey, pale below and along the gable; the part on the right lies back
      kit.material='doorGreen'; f.slab(6.18,6.24,y+4.2,y+6.1,-4.3,-.44); f.slab(6.2,f.l-.02,y+4.3,y+6.5,-4.3,-4.24);
      overhang(kit,f,[[0,-.02,y+6.07],[6.75,-.02,y+6.07],[6.75,-.7,y+6.21],[0,-.7,y+6.21]],.16,'slate','limeCream','limeCream'); overhang(kit,f,[[6.2,-.7,y+6.21],[6.75,-.7,y+6.21],[6.75,-4.2,y+7],[6.2,-4.2,y+7]],.2,'slate','limeCream','limeCream');
    }}],
  // 3621, its white twin: a square porch, green shutters.
  [1432914104,{floors:[4.2,1.7],
    rows:{0:[[{u:2.9,half:1.95,y0:.6,y1:2.9,pane:'dark',own:true,recess:1.3},w(6.55,.55,1.4,2.5)],[]],1:[[],[]],3:[[w(11,.35,1.3,2.3)],[w(10.4,.42,.2,.95)]]},
    look:{wall:'white',band:'white',wide:.08},
    draw:({kit,side,y})=>{
      const f=side(0); kit.material='panelGold'; f.block(1,4.8,y+.6,y+2.85,-1.29,-1.25); kit.material='glass'; f.panel(3,4.6,y+1.3,y+2.3,-1.22); kit.material='timberDark'; f.block(1.5,2.3,y+.65,y+2.6,-1.25,-1.2);
      kit.material='ironGreen'; f.block(.98,4.82,y+1.35,y+1.4,-.1,-.05); f.block(.98,4.82,y+.75,y+.8,-.1,-.05);
      shutters(kit,f,'ironGreen',[[6,7.1,y+1.4,y+2.5],[3.55,4.65,y+4.55,y+5.15],[6.05,7.15,y+4.55,y+5.15]]); leanTo(kit,f,0,f.l,y+4.12,.95);
    }}],
  // 2305, nº 22: a tiled hall with a glass front up a flight of steps, a flat wing with its own door.
  [2144118805,{floors:[3.65],
    rows:{0:[[w(2.65,.8,1.45,2.7,{grille:'bars',grid:[2,1]}),w(7.8,2.3,.67,3.2,{grid:[5,1]}),d(12.95,.9,2.15,{glazed:true,colour:'ironWhite'}),w(15.5,.42,1.25,2.1,{grille:'bars'})]],5:[[]],1:[[]]},
    look:{wall:'white',band:'white',wide:.06},
    draw:({kit,side,y})=>{
      const f=side(0); kit.material='stone'; f.block(0,6.6,y-.4,y+.65,0,1.3); for(let i=0;i<4;i++) f.block(6.6+.3*i,6.9+.3*i,y-.4,y+.5-.15*i,0,1.3); f.block(7.8,11.6,y-.4,y-.02,0,1.3); overhang(kit,f,[[.1,1.3,y+.42],[.1,2.4,y+.42],[5.9,2.4,y-.08],[5.9,1.3,y-.08]],.85,'stone','stone','stone'); f.block(11.6,16.9,y-.4,y,0,1.3);
      kit.material='white'; f.block(5.5,6.3,y+.67,y+1,-.1,.02); f.block(7.35,10.1,y+.67,y+1,-.1,.02); f.block(6.35,7.3,y+2.75,y+2.82,-.1,.02);
      f.block(11.6,16.7,y+2.2,y+2.34,0,.85); f.block(11.35,f.l,y+3.5,y+3.66,0,.12); f.block(0,11.3,y+3.5,y+3.62,0,.9); for(const k of [1,2,3]) { const e=side(k); e.slab(-.02,e.l+.02,y+3.35,y+3.68,-.06,.03); }
      // the tiled hall ends above the flat wing in a plastered gable
      // it stands 30 cm thick under the ends of the tiles and covers them: a slit there let the eye in under the roof
      { const at=(u:number,v:number,t:number)=>{ const [x,z]=f.point(u,-v); return new Vector3(x,y+t,z); }, way=f.point(12.5,0), from=f.point(11.5,0), out=new Vector3(way[0]-from[0],0,way[1]-from[1]), up=new Vector3(0,1,0);
        const p:P=[0,4.08], q:P=[4.3,5.9], r:P=[10.4,3.64], ends:readonly [P,P][]=[[p,q],[q,r]]; kit.quad(at(11.5,...p),at(11.5,...q),at(11.5,...r),at(11.5,0,3.5),out);
        for(const [m,n] of ends) { kit.quad(at(11.2,...m),at(11.5,...m),at(11.5,...n),at(11.2,...n),up); kit.quad(at(11.2,...m),at(11.2,...n),at(11.2,n[0],n[1]-.2),at(11.2,m[0],m[1]-.2),out.clone().negate()); }
        const face=f.point(12,0), back=f.point(12,-1), front=new Vector3(face[0]-back[0],0,face[1]-back[1]); kit.quad(at(11.2,0,4.08),at(11.5,0,4.08),at(11.5,0,3.5),at(11.2,0,3.5),front); kit.quad(at(11.2,10.4,3.64),at(11.5,10.4,3.64),at(11.5,10.4,3.4),at(11.2,10.4,3.4),front.clone().negate()); }
      kit.material='iron'; for(const u of [.1,3.3,6.55]) f.block(u,u+.04,y+.65,y+1.5,1.22,1.26); f.block(.1,6.55,y+1.46,y+1.5,1.22,1.26); f.block(7.75,7.79,y+.05,y+.9,1.22,1.26); overhang(kit,f,[[6.57,1.22,y+1.5],[6.57,1.26,y+1.5],[7.79,1.26,y+.9],[7.79,1.22,y+.9]],.04,'iron','iron','iron'); for(const [u,t] of [[.2,.42],[3,.17],[5.8,-.08]]) f.block(u,u+.04,y+t,y+t+.85,2.3,2.34); overhang(kit,f,[[.2,2.3,y+1.27],[.2,2.34,y+1.27],[5.84,2.34,y+.77],[5.84,2.3,y+.77]],.04,'iron','iron','iron'); for(const u of [11.7,14.2,16.8]) f.block(u,u+.04,y,y+.85,1.22,1.26); f.block(11.7,16.84,y+.81,y+.85,1.22,1.26);
    }}],
  // 1858, nº 18: a white bungalow with a deep porch and two tall windows.
  [1927830934,{floors:[4.05],
    rows:{0:[[{u:2.95,half:2.65,y0:.5,y1:3.25,pane:'dark',own:true,recess:1.6},w(8.3,.88,.7,3,{pane:'casement',frame:'ironGreen',grid:[2,2]}),w(12.5,.85,.7,3,{frame:'ironGreen',grid:[2,2]})]]},
    look:{wall:'white',band:'white',wide:.06},
    draw:({kit,side,y})=>{
      const f=side(0); kit.material='white'; f.block(.35,5.55,y+.5,y+3.2,-1.59,-1.55); kit.material='glass'; f.panel(.6,2,y+.9,y+2.9,-1.53); f.panel(3.3,3.8,y+.6,y+2.9,-1.53); kit.material='timberDark'; f.block(3.85,4.5,y+.55,y+2.9,-1.55,-1.5);
      kit.material='ironGreen'; for(const [a,b] of [[.3,5.6],[7.35,9.25],[11.6,13.4]]) { f.block(a,b,y+1.35,y+1.4,-.03,.03); f.block(a,b,y+.6,y+.64,-.03,.03); for(let u=a;u<b;u+=.24) f.block(u,u+.03,y+.64,y+1.35,-.02,.01); }
      kit.material='white'; f.block(0,f.l,y+3.95,y+4.05,0,.85);
    }}],
  // 2421: white, ochre eaves and blinds, a stone stack at the corner and a stone pier to the porch; the upper storey stands back over a tiled lean-to.
  [603347329,{floors:[3.55,3.3],
    rows:{0:[[roll(2.85,.5,1.75,2.9,.8,{rollerFinish:'ochre'}),{u:5.5,half:1.65,y0:.8,y1:3.05,pane:'dark',own:true,recess:1.5}],[]],3:[[roll(5.2,.55,.9,2.2,.9,{rollerFinish:'ochre'}),d(8.6,1,2.4,{glazed:true,colour:'white'})],[roll(4.6,.5,1,2.2,.97,{rollerFinish:'ochre'}),roll(6.1,.5,1,2.2,.97,{rollerFinish:'ochre'})]]},
    look:{wall:'white',band:'white',wide:.06},
    draw:({kit,side,y})=>{
      const f=side(0), e=side(3); kit.material='white'; f.block(3.9,7.1,y+.8,y+3,-1.49,-1.45); f.block(3.85,7.15,y+.8,y+1.25,-.14,0);
      kit.material='rubbleGrey'; f.slab(7.2,8.1,y-.4,y+4.4,0,.45); e.slab(e.l-1.7,e.l-.1,y-.4,y+8.3,0,.55); kit.material='ochre'; e.slab(e.l-1.8,e.l,y+8.3,y+8.42,-.1,.65);
      // what shows of the upper storey over the lean-to: two windows behind ochre blinds
      kit.material='white'; f.slab(0,8.72,y+3.7,y+6.5,-2.35,-2.11); f.slab(8.66,8.74,y+3.7,y+6.5,-5.5,-2.11);
      kit.material='ochre'; for(const [a,b] of [[2.9,3.9],[4.4,5.4]]) f.slab(a,b,y+4.75,y+5.75,-2.13,-2.07);
      // the lean-to and the roof stand out on ochre boards, along the eaves and up the gable
      const up=(v:number)=>y+6.18+Math.min(.24*v,4.75-.3*v), under='timberDark';
      overhang(kit,f,[[-.5,.85,y+3.56],[f.l,.85,y+3.56],[f.l,0,y+3.82],[-.5,0,y+3.82]],.2,'tileOld','ochre','white');
      // the tiles go on behind the wall below, 0.3 m a metre, up to the upper storey and, on the right, to the parapet of the terrace
      for(const [a,b,d] of [[-.5,5.7,2.12],[5.7,f.l,.9]]) overhang(kit,f,[[a,0,y+3.82],[b,0,y+3.82],[b,-d,y+3.82+.3*d],[a,-d,y+3.82+.3*d]],.05,'tileOld','ochre','white');
      overhang(kit,f,[[-.6,-1.45,up(1.45)],[9.3,-1.45,up(1.45)],[9.3,-2.25,up(2.25)],[-.6,-2.25,up(2.25)]],.22,'tile','ochre',under);
      for(const [p,q] of [[1.5,8.8],[8.8,11]]) overhang(kit,f,[[-.6,-p,up(p)+.02],[.05,-p,up(p)+.02],[.05,-q,up(q)+.02],[-.6,-q,up(q)+.02]],.24,'tile','ochre',under);
      // the terrace to the right of the upper storey: a white parapet with an iron rail in its middle
      kit.material='white'; f.slab(5.7,f.l,y+3.7,y+4.62,-1.05,-.9); f.slab(8.3,f.l,y+4.62,y+5.1,-1.05,-.9); f.slab(5.7,5.95,y+4.62,y+4.85,-1.05,-.9); kit.material='iron'; for(let u=5.95;u<8.3;u+=.39) f.slab(u,u+.04,y+4.62,y+5.06,-1,-.96); for(const t of [4.84,5.04]) f.slab(5.95,8.3,y+t,y+t+.04,-1,-.96);
    }}],
  // 115, the gym: a white stepped gable, five ribbons of glass under it.
  [1562741987,{floors:[7.6],
    rows:{0:[[[3.2,2.85],[9.7,2.8],[15.8,2.8],[21.8,2.7],[27.55,2.35]].map(([u,half])=>w(u,half,6.15,6.8,{grid:[10,1],own:true}))],...Object.fromEntries([1,2,3,4,5,6,7,8].map(k=>[k,[[]]]))},
    look:{wall:'white',band:'white',wide:0},
    draw:({kit,side,y})=>{
      const f=side(0); kit.material='white'; for(const u of [0,6.25,12.65,18.75,24.7,f.l-.25]) f.block(u,u+.25,y-.6,y+7.2,0,.07);
      for(const [a,b,t] of [[0,4.9,8.85],[4.9,10.1,9.85],[10.1,21.4,11.05],[21.4,26.5,9.85],[26.5,f.l,8.85]]) { f.slab(a,b,y+7.2,y+t,-.16,.08); f.slab(a,b,y+t,y+t+.06,-.2,.12); }
    }}],
  // 8051, the white shed against the end of the block.
  [887894657,{floors:[3.5],rows:{0:[[d(2.75,.42,2.1,{colour:'sheetGrey'})]],1:[[]],2:[[]],3:[[]]},look:{wall:'white',band:'white',wide:.05},
    draw:({kit,side,y})=>{ kit.material='limeSmoke'; side(0).block(2.2,3.1,y+2.55,y+3.05,0,.03); }}],
]);

const blocks:Record<number,{was:number;front:number;back:number;q:Flats|Pink}>={
  954524726:{was:105.12,front:1.6,back:14.1,q:{lift:.7,storey:2.92,wall:'limeCream',stripe:'pitch',yard:'teotonioPier',out:.5,front:0,back:2,ends:{3:'teotonioPier'},glazed:['--gg','-gg-'],yardGlazed:'-gg---gg'}},
  1354653687:{was:105.7,front:.6,back:12.2,q:{lift:.95,storey:2.99,wall:'limeOld',stripe:'leafLime',yard:'teotonioPier',out:.9,front:0,back:2,ends:{},glazed:['g---','---g'],yardGlazed:'--------'}},
  1162637656:{was:105.95,front:.7,back:11.7,q:{lift:.95,storey:2.82,wall:'limeOld',stripe:'green',yard:'green',out:.7,front:0,back:2,ends:{1:'green'},glazed:['gg-g','ggg-'],yardGlazed:'--------',garages:-1.5}},
  1681432233:{was:106.04,front:.7,back:11.7,q:{lift:.86,storey:2.82,wall:'limeOld',stripe:'teotonioPier',yard:'pitch',out:.7,front:0,back:2,ends:{},glazed:['g-g-','gg--'],yardGlazed:'g-------',garages:-1.6}},
  424210042:{was:103.85,front:1.1,back:12.1,q:{lift:3.05,storey:2.82,base:true,wall:'limeOld',stripe:'teotonioPier',yard:'green',out:.7,front:2,back:0,ends:{1:'limeOld'},glazed:['gggg','ggg-'],yardGlazed:'--------',garages:.55}},
  1307052408:{was:105.59,front:1.9,back:16.2,q:{lift:1.05,storey:2.98,wall:'limeBlush',glazed:1,light:1.75,end:7,twoColumns:true,garages:-1}},
  1390784076:{was:105.27,front:1.9,back:17.1,q:{lift:.95,storey:2.82,wall:'limeApricot',glazed:0,end:5,garages:-1}},
};
const isPink=(q:Flats|Pink):q is Pink=>'end' in q;
/** The walls stand inside the old outline, which follows the eaves. */
const ringOf=(h:House):P[]|undefined=>{
  const o=h.outline, b=blocks[h.seed]; if(!o) return;
  const l=Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]), p=(u:number,v:number)=>point(o,u,v);
  if(b) return isPink(b.q) ? [p(0,b.front),p(4.1,b.front),p(4.1,b.front+1.15),p(l-4.1,b.front+1.15),p(l-4.1,b.front),p(l,b.front),p(l,b.back),p(0,b.back)] : [p(0,b.front),p(l,b.front),p(l,b.back),p(0,b.back)];
  const inset=({170416655:1.9,2144118805:1.6,1927830934:.8,603347329:1.3} as Record<number,number>)[h.seed];
  return inset ? [p(0,inset),p(l,inset),...o.slice(2)] : undefined;
};

type Roof={ was:number; floors?:number; eaves:number; ridge:number; slopes:readonly (readonly [number,number,number])[]; groups:number[][]; finish?:CompoundRoof['finish'];
  caps?:(o:readonly P[])=>NonNullable<CompoundRoof['caps']>; floor?:number };
const gable=(was:number,eaves:number,ridge:number,up:number,down:number,far:number,finish:CompoundRoof['finish'],more:Partial<Roof>={}):Roof=>({was,eaves,ridge,slopes:[[0,up,eaves],[0,-down,far]],groups:[[0,1]],finish,...more});
const flat=(was:number,top:number,finish:CompoundRoof['finish'],more:Partial<Roof>={}):Roof=>({was,eaves:top,ridge:top,slopes:[[0,0,top]],groups:[[0]],finish,...more});
const stack=(o:readonly P[],u:number,v:number,top:number,half=.35)=>({plane:[0,0,top] as [number,number,number],chimney:true,ring:box(o,u-half,u+half,v-.35,v+.35)});
// Planes over the walls, off the laser of 2024: rise along the first wall, rise inwards, height at the first corner.
const roofs=new Map<number,Roof>([
  [954524726,gable(105.12,117.53,119.8,.37,.345,121.9,'slate',{caps:o=>[stack(o,2.5,4,120.3),stack(o,15.5,4.2,120.3)]})],
  [1354653687,gable(105.7,118.9,120.8,.35,.345,122.65,'slate',{caps:o=>[stack(o,1,3.9,121.1),stack(o,17,4.2,121)]})],
  [1162637656,gable(105.95,118.15,120.3,.37,.32,122.15,'slate',{caps:o=>[stack(o,.6,4.2,120.8),stack(o,17,4,121.1)]})],
  [1681432233,gable(106.04,118.15,120.3,.37,.32,122.15,'slate',{caps:o=>[stack(o,1.2,4.2,120.9)]})],
  [424210042,gable(103.85,118.6,120.3,.32,.37,122.2,'slate',{floors:5,caps:o=>[stack(o,1.2,7,120.9),stack(o,17,7,120.9)]})],
  [1307052408,gable(105.59,118.65,121.1,.325,.31,123.35,'slate',{caps:o=>[stack(o,4.5,6.6,121.6),stack(o,15.9,6.6,121.8)]})],
  [1390784076,gable(105.27,117.5,120.2,.333,.32,122.8,'red',{caps:o=>[stack(o,4.5,6.3,121.1),stack(o,12.7,6.6,121)]})],
  [170416655,{was:107.96,floors:2,eaves:113.9,ridge:115,finish:'slate',slopes:[[0,.22,114],[0,-.3,116.4],[-20,0,237.5],[0,-20,331],[0,20,28],[0,.24,112.1],[0,-.35,116.3],[0,20,102]],groups:[[0,1,2,3,7],[4,1,3],[5,6]]}],
  [1432914104,{was:107.97,floors:2,eaves:113.9,ridge:115,finish:'slate',slopes:[[0,.25,114],[0,-.4,116.65],[0,-.2,115.7],[0,-20,332],[20,0,33]],groups:[[0,1],[0,2,3,4]]}],
  [2144118805,{was:108.02,floors:1,eaves:111.6,ridge:113.9,slopes:[[0,.42,112.05],[0,-.37,115.45],[-20,0,340],[0,0,111.45]],groups:[[0,1,2],[3]],caps:o=>{ const at=(u:number,v:number)=>box(o,u,u+1,v,v+1)[0]; return [{plane:[0,0,111.68],finish:'white',ring:[at(11.42,0),o[1],o[2],at(11.42,11.39)]},{plane:[0,0,111.68],finish:'white',ring:[o[4],at(11.42,10.43),at(11.42,11.39),o[3]]}]; }}],
  [1927830934,{was:108.01,floors:1,eaves:112.1,ridge:113.75,slopes:[[0,.24,112.3],[0,-.26,115.15],[-20,0,293],[0,-.25,114.3],[0,-20,243]],groups:[[0,1,2],[0,3],[0,4]],caps:o=>[stack(o,10.5,6.6,114.6,.6),stack(o,.3,5.8,114.4)]}],
  [603347329,{was:108.27,floors:2,eaves:113.8,ridge:116.6,slopes:[[0,.24,114.45],[0,-.3,119.2],[-20,0,288],[0,20,69],[0,.22,113.9],[0,20,5],[0,.21,112],[0,0,112.7],[20,0,46],[0,-20,329]],groups:[[0,1,2,3,8],[0,1,2,3,9],[4,1,5],[6,7]],
    caps:o=>[stack(o,7,13,117),stack(o,.6,8.2,117.2)]}],
  [1562741987,{was:107.35,floors:1,eaves:115,ridge:117.9,finish:'white',slopes:[[.18,0,115.05],[-.19,0,121.05],[0,-20,1010],[0,0,113.45],[-20,0,660],[0,0,110.3]],groups:[[0,1,2],[3,4],[5]]}],
  [887894657,flat(106.66,110.15,'gravel')],
  [567748733,flat(108,111.05,'tile')],
  [1336504029,flat(106.43,109.3,'slate')],
  [1980103478,flat(103.43,105.75,'gravel')],
  [920748519,{was:106.97,eaves:108.8,ridge:109.85,slopes:[[0,.55,108.85],[0,-.28,110.45]],groups:[[0,1]],finish:'tile'}],
  // the floor of the survey stands a storey too high: the yard behind lies at 105.5
  [1843093168,{was:107.26,floor:105.6,floors:1,eaves:108.2,ridge:109.5,slopes:[[0,0,108.25],[0,.27,106.75]],groups:[[0],[1]],finish:'tile'}],
]);

export const constantino535House=(h:House):House=>{
  const r=roofs.get(h.seed), o=h.outline;
  if(!o || h.front || !r || !onFloor(h,r.was)) return h;
  const ring=ringOf(h) ?? o;
  return {...h,outline:ring,...(r.floor ? {floor:r.floor} : {}),...(r.floors ? {floors:r.floors} : {}),lidar:{eaves:r.eaves,ridge:r.ridge,compound:{slopes:planes(ring,r.slopes),groups:r.groups,finish:r.finish,caps:r.caps?.(ring)}}};
};
export const constantino535Seeds=[...Object.keys(blocks).map(Number),...fronts.keys()];
export const constantino535Roofs=[...roofs.keys()];
export const constantino535=(h:House,look:Look):Look=>{
  // The front goes with the walls and the roof of `constantino535House`: where the floor has left the one written down, the house keeps the common rule in all three.
  const r=roofs.get(h.seed); if(!h.outline || !r || !onFloor(h,r.was) && !(r.floor!==undefined && onFloor(h,r.floor))) return look;
  // Some callers ask for the look of a house as it lies in the record, before its walls are set in from the eaves.
  const b=blocks[h.seed]; if(!b) return fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
  if(isPink(b.q)) { const o=h.outline.length===8 ? h.outline : ringOf(h)!, l=Math.hypot(o[5][0]-o[0][0],o[5][1]-o[0][1]); return dress({...h,outline:o},look,{...centred(pink(b.q,l),o,[b.q.end]),follow:true}); }
  const o=h.outline; return dress(h,look,{...centred(flats(b.q,Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1])),o,Object.keys(b.q.ends).map(Number)),follow:true});
};
