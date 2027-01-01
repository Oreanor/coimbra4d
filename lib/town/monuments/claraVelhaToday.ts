import { boxFaces, facade, latin, v3, type MeshKit, type Detail, type Facade } from './medievalKit.ts';
import { apse, corbels, flat, hole, hood, pierced, props, string, tiled } from './medievalParts.ts';

// Macedo 2006, figs. 33, 36, 39, 41, 42 and plan on PDF 357. The
// restored roof ends at the transverse wall before the three open chapels.
// Local zero is the west gable on the 13 m datum of the medieval frame.
const length=49.5,half=9.62,eaves=13.72,bay=length/7;
const up=v3(0,1,0);

export function wheel(f:Facade,u:number,y:number,r:number,spokes:number,detail:Detail) {
  const {kit}=f,segments=[36,16,8][detail];
  const disc=(radius:number,d:number)=>{
    kit.fan(Array.from({length:segments},(_,i)=>{
      const t=2*Math.PI*i/segments;
      return f.at(u+radius*Math.cos(t),y+radius*Math.sin(t),d);
    }),f.out);
  };
  kit.material='stone';
  disc(r*1.23,.1);
  if(detail===2) {
    kit.material='dark';
    disc(r,.17);
    return;
  }
  kit.material='stoneDark';
  disc(r*1.12,.13);
  kit.material='stone';
  disc(r*1.07,.15);
  kit.material='dark';
  disc(r,.17);
  kit.material='stone';
  for(let i=0;i<spokes;i++) {
    const t=2*Math.PI*i/spokes;
    kit.beam(f.at(u,y,.19),f.at(u+r*Math.cos(t),y+r*Math.sin(t),.19),
      spokes===4?.052:.084,.085,f.out);
  }
  if(spokes>4) disc(.18,.22);
}

/** Where the fourth buttress of the south was torn off, between the round light and the next window: its rubble core from the cornice
 *  down to a stump (makers-169, delcampe-2630805782), one of the marks the wall is known by. */
function scar(f:Facade,detail:Detail) {
  const {kit}=f,rnd=(i:number,j:number)=>{const q=Math.sin(i*91.7+j*47.3)*43758.5;return q-Math.floor(q);};
  const [n,m]=([[8,19],[3,5],[1,1]] as const)[detail],low=5.2,high=13.05;
  kit.material='rough';
  if(detail===2) { f.panel(1.85,5.3,low,high,.03); return; }
  // stones that stick out unevenly between two ragged edges
  const p=(i:number,j:number)=>{
    const y=low+(high-low)*j/m,rim=i===0||i===n||j===m,edge=detail===0?(rnd(i,j+70)-.5)*.5:0;
    const u=i===0?1.85+edge:i===n?5.2+edge:1.85+3.35*(i+(rnd(i,j)-.5)*.7)/n;
    return f.at(u,rim||j===0?y:y+(rnd(j,i)-.5)*.3,rim?.01:.08+.27*rnd(i+3,j+11)+.35*Math.max(0,1-j/4));
  };
  for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
    const [a,b,c,d]=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)];
    for(const q of (i+j)%2?[[a,b,c],[a,c,d]]:[[a,b,d],[b,c,d]]) kit.tri(q[0],q[1],q[2],f.out);
  }
  // the stump, a broken slope on its head
  const [u0,u1]=[2.95,5.1],lip=6.35,top=7.25,out=.95;
  f.block(u0,u1,low-.1,lip-.25,0,out);
  const r=detail===0?5:1,q=(i:number,k:number)=>f.at(u0+(u1-u0)*i/r,[lip-.25,lip+.15+.25*rnd(i,5),top+.3*rnd(i,9)][k],[out,out*.62,.05][k]);
  for(let i=0;i<r;i++) for(let k=0;k<2;k++) kit.quad(q(i,k),q(i+1,k),q(i+1,k+1),q(i,k+1),f.out.clone().add(up));
  for(const i of [0,r]) for(let k=0;k<2;k++) kit.quad(f.at(i?u1:u0,low,[out,out*.62,.05][k]),f.at(i?u1:u0,low,[out,out*.62,.05][k+1]),q(i,k+1),q(i,k),f.at(i?1:-1,0,0).sub(f.at(0,0,0)));
}

/** `then`: before the works of the 1930s. */
export function nave(kit:MeshKit,s:number,foot:number,detail:Detail,then=false) {
  const f=facade(kit,s*half,-length/2,s,0),south=s>0;
  const gate=hole(south?-1:-2*bay,south?2:2.4,.64,south?5.24:5.94,south?1.54:1.75);
  const lights=[];
  for(let i=0;i<7;i++) {
    if(south ? i===2 || i===3 : i===1) continue;
    lights.push(hole((i-3)*bay,2,7.23,12.79,1.58));
  }
  kit.material='stoneOld';
  const porch=then && !south;
  pierced(f,-length/2,length/2,foot,eaves,porch?[lights]:[[gate],lights],detail,{trim:'stone',w:.16,depth:.63});
  if(porch) northPortal(kit,f.at(gate.u,0,0).z,foot,detail);
  else {
    hood(f,gate,.42,.18,detail,'stone',true);
    hood(f,gate,.22,.26,detail,'stoneOld',true);
  }
  if (south) wheel(f,0,10.84,1.22,8,detail);
  else if (!then) {
    kit.material='stoneOld';
    kit.tri(f.at(gate.u-3,6.65,.12),f.at(gate.u+3,6.65,.12),f.at(gate.u,10.05,.12),f.out);
    wheel(f,gate.u,8,.64,8,detail);
  }
  kit.material='stone';
  if(detail===0) for(const w of lights) {
    if(!then && south && w.u===-3*bay) continue;
    f.block(w.u-.085,w.u+.085,w.y0,w.spring+.44,-.4,-.17);
    for (const sign of [-1,1]) f.surround({u:w.u+sign*.49,half:.396,
      y0:w.spring-.19,spring:w.spring-.19,rise:.69},.102,-.17,8,false);
  }
  kit.material='stoneOld';
  if(south) {
    // Macedo, fig. 36: three broad buttresses beside the bell wall. The fourth, between the round light and the next window,
    // is a scar of rubble over a stump, so already in the photographs of 1940-60; when it fell is not known.
    const piers=[-16.75,10.95,17.95,...then?[4.05]:[]];
    props(f,piers,2.05,1.08,foot,13.2,detail);
    if(detail===0) props(f,piers,2.45,1.38,foot,7.7,detail);
    if(!then) {
      f.block(1.95,5.75,foot,5.2,0,1.2);
      scar(f,detail);
      kit.material='stoneOld';
    }
  } else {
    const piers=Array.from({length:8},(_,i)=>Math.max(-length/2+.5,Math.min(length/2-.5,(i-3.5)*bay)));
    props(f,piers,1.16,1.08,foot,13.2,detail);
    if(detail===0) props(f,piers,1.46,1.38,foot,6.37,detail);
  }
  corbels(f,-length/2,length/2,eaves-.45,detail,{step:.7,d:.28,h:.33});
}

/** `silt`: how high the ground stands before the west wall in the years before the 1930s.
 *  `propped`: the west front between the works of 1934-35 and the dig, a rough buttress on each side of an open round light. */
export function gable(kit:MeshKit,west:boolean,foot:number,detail:Detail,silt?:number,propped=false) {
  const then=silt!==undefined;
  const z=west?0:-length,n=west?1:-1,f=facade(kit,0,z,0,n);
  kit.material='stoneOld';
  if(west && then) {
    // Macedo, fig. 42 and p. 533: a small pointed door to the nuns' choir
    // between two buttresses, no portal.
    const door=silt<2?[hole(0,1.6,Math.max(.4,silt),Math.max(.4,silt)+2.8,1.1)]:[];
    pierced(f,-half,half,foot,eaves,[door],detail,{trim:'stone',back:'door'});
    kit.material='stoneOld';
    props(f,[-3.8,3.8],2.05,.5,foot,10,detail);
  } else if(west && propped) {
    f.panel(-half,half,foot,eaves,0);
    props(f,[-3.65,3.65],1.6,1.15,foot,10.3,detail);
  } else if(west) {
    f.panel(-half,half,foot,eaves,0);
    kit.material='stone';
    f.block(-2.87,2.87,.42,9.52,0,.045);
    kit.material='stoneOld';
    f.block(-2.58,2.58,.42,9.34,.04,.06);
  } else if(then) {
    f.panel(-half,half,foot,eaves,0);
    for(const s of [-1,1]) {
      kit.material='dark';
      f.fill(hole(s*3.59,.66,12.61,14.68,.37),.19,detail===2?4:7);
    }
  } else {
    const gate=hole(0,5.9,.26,10.22,2.89);
    pierced(f,-half,half,foot,eaves,[[gate]],detail,{trim:'stone',w:.34,depth:1.04});
    hood(f,gate,.61,.12,detail,'stone',true);
    for(const s of [-1,1]) {
      kit.material='dark';
      f.fill(hole(s*3.59,.66,12.61,14.68,.37),.19,detail===2?4:7);
    }
  }
  kit.material='stoneOld';
  kit.tri(f.at(-half,eaves,0),f.at(half,eaves,0),f.at(0,west?19.06:18.47,0),f.out);
  props(f,[-half+.44,half-.44],1.28,.73,foot,11.38,detail);
  // the south one stands out past the side wall, where no buttress of that wall covers its back
  kit.quad(v3(half-.05,foot,z),v3(half+.2,foot,z),v3(half+.2,11.38,z),v3(half-.05,11.38,z),v3(0,0,-n));
  wheel(f,0,west?11.27:13.12,west?2.08:1.06,west&&!then?(propped?0:4):8,detail);
  kit.material='stone';
  const top=west?19.06:18.47;
  for(const s of [-1,1]) {
    const outer=f.at(s*(half+.3),eaves,.1),peak=f.at(0,top,.1);
    kit.beam(outer,peak,.28,.3,f.out);
    kit.quad(outer,peak,f.at(0,top,-.84),f.at(s*(half+.3),eaves,-.84),up);
  }
  // the back of the gable, seen over the roof
  kit.material='stoneOld';
  kit.tri(f.at(-half,eaves,-.84),f.at(half,eaves,-.84),f.at(0,top,-.84),f.out.clone().negate());
  latin(kit,0,z,top,west?2.07:2.23,detail);
}

/** `lights`: the long roof lights of today; before them a plastered wall stood under the eaves of the middle roof. */
export function roof(kit:MeshKit,detail:Detail,lights=true) {
  // The two long roof lights sit below the central pitches. The side
  // aisles retain shallower slopes. Coordinates are DGT 2024 section fits.
  for(const s of [-1,1]) {
    const a=s<0?-5.62:4.29,b=s<0?-6.83:5.57;
    const strip=(x:number,y:number,u:number,v:number,mat:string)=>{
      kit.material=mat;
      kit.quad(v3(x,y,0),v3(x,y,-length),v3(u,v,-length),v3(u,v,0),up);
    };
    strip(-.59,17.64,a,15.48,'tileOld');
    if(!lights) {
      kit.material='plaster';
      kit.quad(v3(a,14.8,0),v3(a,14.8,-length),v3(a,15.48,-length),v3(a,15.48,0),v3(s,0,0));
      strip(a,14.9,s*9.91,13.68,'tileOld');
      continue;
    }
    kit.material='stoneOld';
    kit.quad(v3(a,14.15,0),v3(a,14.15,-length),v3(a,15.48,-length),v3(a,15.48,0),v3(s,0,0));
    strip(a,14.15,b,14.17,'glassRoof');
    strip(b,14.77,s*9.91,13.68,'tileOld');
    kit.material='lead';
    kit.quad(v3(b,14.17,0),v3(b,14.17,-length),v3(b,14.77,-length),v3(b,14.77,0),v3(-s,0,0));
    if(detail<2) for(let j=1;j<49;j++)
      kit.beam(v3(a,14.17,-j),v3(b,14.19,-j),.053,.06,up);
  }
  kit.material='tileOld';
  kit.beam(v3(-.59,17.64,0),v3(-.59,17.64,-length),.19,.16,up);
}

export function belfry(kit:MeshKit,foot:number,detail:Detail) {
  const z=-17.31,top=20.58,peak=25.91,w=3.14;
  const arch=hole(0,2.1,17.51,21.14,1.48);
  // The gable keeps under its coping: the coping falls from the peak to top-.25 at 3.58 m from the middle.
  const under=(u:number)=>peak-(peak+.31-top)*u/3.58,head=top+1.04,shoulder=(peak-head)*3.58/(peak+.31-top);
  // The single through arch opens towards the cloister and the river.
  for(const sign of [-1,1]) {
    const f=facade(kit,sign>0?11.68:9.02,z,sign,0);
    kit.material='stoneOld';
    f.wall(-shoulder,shoulder,foot,head,[arch],detail===0?16:6,sign>0?{depth:2.66,reveal:'stoneDark'}:{});
    hood(f,arch,.35,.13,detail,'stone',true);
    string(f,-w,w,17.24,detail);
    kit.material='stoneOld';
    kit.tri(f.at(-shoulder,head,0),f.at(shoulder,head,0),f.at(0,peak,0),f.out);
    for(const s of [-1,1]) kit.quad(f.at(s*shoulder,foot,0),f.at(s*w,foot,0),f.at(s*w,under(w),0),f.at(s*shoulder,head,0),f.out);
    if(sign>0) {
      kit.material='dark';
      // the two lights of its stair and the door at its foot (Macedo, fig. 36)
      for(const [u,w,y0,y1] of [[1.2,.37,10.5,11.6],[1.2,.37,6.3,8.4],[1.7,.38,.1,2.3]]) f.panel(u-w,u+w,y0,y1,.025);
    }
  }
  for(const sign of [-1,1]) {
    kit.material='stoneOld';
    facade(kit,10.35,z+sign*w,0,sign).panel(-1.33,1.33,foot,under(w),0);
    kit.material='stone';
    // A slab: its upper face, the under face over the wall's edge, and its three rims.
    const low=(x:number,d=0)=>v3(x,top-.25-d,z+sign*3.58),high=(x:number,d=0)=>v3(x,peak+.06-d,z);
    kit.quad(low(8.94),low(11.76),high(11.76),high(8.94),v3(0,1,sign));
    if(detail===2) continue;
    kit.quad(low(8.94,.16),low(11.76,.16),high(11.76,.16),high(8.94,.16),v3(0,-1,-sign));
    kit.quad(low(8.94),low(11.76),low(11.76,.16),low(8.94,.16),v3(0,0,sign));
    for(const [x,out] of [[8.94,-1],[11.76,1]]) kit.quad(low(x),high(x),high(x,.16),low(x,.16),v3(out,0,0));
  }
}

export function openChapels(kit:MeshKit,foot:number) {
  // Macedo, fig. 19. Keep the low window sills beneath the broken jambs.
  for(const [x,r,depth,top] of [[0,3.54,9.15,11.22],[-6.59,2.5,6.66,7.52],[6.59,2.47,6.45,7.34]]) {
    const chain=[[x-r,0],[x-r,depth-2.21],[x-r*.51,depth],[x+r*.48,depth],[x+r,depth-2.21],[x+r,0]];
    for(let i=1;i<chain.length;i++) {
      const [a,b]=chain[i-1],[u,v]=chain[i],span=Math.hypot(u-a,v-b);
      const f=facade(kit,(a+u)/2,-length-(v+b)/2,(v-b)/span,(u-a)/span);
      // Open to the sky: the inner face of each piece is seen as well.
      const inside=f.at(0,0,-.46),inner=facade(kit,inside.x,inside.z,-f.out.x,-f.out.z);
      const piece=(from:number,to:number,y0:number,y1:number)=>{f.block(from,to,y0,y1,-.46,.46);inner.panel(-to,-from,y0,y1,0);};
      kit.material='stoneOld';
      const sill=i===1||i===5?Math.min(7.43,top):Math.min(5.04,top);
      piece(-span/2-.12,span/2+.12,foot,sill);
      if(sill<top) {
        const opening=i===3?.69:.53;
        const h=i===3?Math.min(top,7.22):Math.min(top,7.48);
        piece(-span/2-.12,-opening,sill,h);
        piece(opening,span/2+.12,sill,h);
      }
    }
    if(x===0) {
      // Short high return above the triumphal arch. Beyond it the middle
      // chapel is open. Do not extend the high side walls to the far end.
      const f=facade(kit,0,-length,0,-1);
      kit.material='stoneOld';
      for (const sign of [-1,1]) f.block(sign*r-.46,sign*r+.46,7.42,top,0,3.04);
      kit.material='stone';
      f.block(-4,4,top-.27,top+.1,0,3.04);
    } else {
      kit.material='stone';
      kit.fan(chain.map(([u,t])=>v3(u,7.31,-length-t)),up);
      kit.fan(chain.map(([u,t])=>v3(u,7.11,-length-t)),v3(0,-1,0));
    }
  }
}

export function claraVelhaToday(kit:MeshKit,foot:number,detail:Detail) {
  for(const s of [-1,1]) nave(kit,s,foot,detail);
  for(const west of [true,false]) gable(kit,west,foot,detail);
  roof(kit,detail);
  belfry(kit,foot,detail);
  openChapels(kit,foot);
}

/** The body that stands out of the north wall in the second bay from the altar, with its gable (Macedo, fig. 34 and pp. 446-448).
 *  Its niche is empty: nothing is known of what stood in it. */
export function northPortal(kit:MeshKit,z:number,foot:number,detail:Detail) {
  const out=.95,w=2.95,low=6.65,top=10.05,f=facade(kit,-half-out,z,-1,0);
  const gate=hole(0,2.4,.64,5.94,1.75);
  kit.material='stoneOld';
  pierced(f,-w,w,foot,low,[[gate]],detail,{trim:'stone',w:.16,depth:.63,back:'door'});
  hood(f,gate,.42,.18,detail,'stone',true);
  hood(f,gate,.22,.26,detail,'stoneOld',true);
  kit.material='stoneOld';
  kit.tri(f.at(-w,low,0),f.at(w,low,0),f.at(0,top,0),f.out);
  for(const s of [-1,1]) {
    kit.material='stoneOld';
    facade(kit,-half-out/2,z+s*w,0,s).panel(-out/2,out/2,foot,low,0);
    kit.material='stone';
    kit.quad(v3(-half-out-.16,low-.18,z+s*(w+.16)),v3(-half,low-.18,z+s*(w+.16)),
      v3(-half,top+.1,z),v3(-half-out-.16,top+.1,z),v3(0,1,s));
  }
  if(detail===0) {
    kit.material='stoneDark';
    f.panel(-.45,.45,7.1,8.1,.03);
    kit.material='stone';
    f.block(-.6,.6,6.86,7.08,0,.24);
  }
}

/** The three chapels while they stood whole: the middle one by the restoration in Macedo, fig. 7 (three sides, a window in
 *  each, a hipped roof under the round light), the two beside it as low cubes with a terrace (pp. 339-341, fig. 5). */
function chapels(kit:MeshKit,foot:number,detail:Detail) {
  kit.material='stoneOld';
  apse(kit,0,-length,3.54,foot,8.3,detail,{straight:6,sides:3,every:1,pointed:true,
    roof:'tileOld',peak:11.1,rows:[{y0:2.9,top:6.75,w:1.4}]});
  const slit=hole(0,.5,2.3,6.5,.25);
  for(const s of [-1,1]) {
    const box:[number,number,number,number]=[s<0?-9.2:3.5,-length-6.55,s<0?-3.5:9.2,-length];
    // front, right, back, left: the front leans on the nave
    for(const [i,{f,half:w}] of boxFaces(kit,...box).entries()) {
      if(i===0) continue;
      const outer=s<0?i===3:i===1;
      const lit=i===2 ? [{...slit,u:s<0?.55:-.55}] : outer && s<0 ? [{...slit,u:w-1.9}] : [];
      kit.material='stoneOld';
      pierced(f,-w,w,foot,7.34,[lit],detail,{trim:'stone',w:.14});
      if(i===2 || outer) corbels(f,-w,w,7.1,detail,{step:.8,d:.28,h:.3});
    }
    kit.material='stoneOld';
    flat(kit,box,7.34);
  }
}

/** The church from 1330 to the works of the 1930s, on the walls that were surveyed: one roof of two low slopes over the three naves,
 *  as in the photographs of 1863-1928 and in Ferraz's section (Pimentel 1994, pp. 6 and 8). */
export function claraVelhaThen(kit:MeshKit,foot:number,silt:number,detail:Detail) {
  for(const s of [-1,1]) nave(kit,s,foot,detail,true);
  for(const west of [true,false]) gable(kit,west,foot,detail,silt);
  tiled(kit,[-half,-length,half,0],eaves,17,'z',detail,{wall:'stoneOld',over:.42,tile:'tileOld'});
  belfry(kit,foot,detail);
  chapels(kit,foot,detail);
}
