import { Vector3 } from 'three';
import type { House } from './city.ts';
import type { Hole, Look } from './houses.ts';
import { turned } from '../../src/world3d/landmarks/parts.ts';
import type { MeshKit } from '../../src/world3d/landmarks/meshKit.ts';
import { dress, wallOf, type Front } from './castro479.ts';
import { arc, band, curve, level, raised, type Line } from './evenBand.ts';
import { d, w } from './flores483.ts';

// By the Estação Nova in 1934: the first Hotel Bragança (1899, pulled down about 1955) and the first Cinema Tivoli (1929, pulled down for the one of 1953).
// Both fronts are measured off photographs laid flat on their walls, scaled by the plan of 1934: the hotel off two views that agree on 12.5 m to the cornice, the cinema off one. Good to about 0.2 m.
// Names and posters are left out. Nothing is known of the back of the hotel and of its wall to the store: their windows are a guess, the sides of the cinema are blank.
// Dossier: sites/coimbra-timeline/dossiers/1934/station-1300.md. Metres along a wall from its left end, heights over the floor of the storey.
export const BRAGANCA_1899=1965245449, TIVOLI_1929=90380432;
/** The hotel stands on a foot: its floor lay 1.3 m over the street, 1.2 m over the garden (dossiers/1934/hotel-braganca-garden.md, ticket 1328). */
export const BRAGANCA_FLOOR=21.2, BRAGANCA_RISE=1.28;
type Wall=ReturnType<typeof wallOf>;
type Draw={kit:MeshKit;detail:number};

// ---- the hotel: seven windows to the street of the station, three to the square ----
const LONG=[2.45,5.2,10,13.05,16.15,20.95,23.6], END=[2.65,6.1,9.5];
const arched=(u:number)=>w(u,.5,.7,2.2,{rise:.5,grid:[2,3],transom:true}), flank=(u:number)=>w(u,.5,1,3.2,{rise:.12,grid:[2,3],transom:true}), leaf=(u:number)=>w(u,.5,.06,3.2,{rise:.12,grid:[2,3],transom:true}), high=(u:number)=>w(u,.48,.15,2.05,{grid:[2,3],transom:true});
/** A door whose sill stays at the floor: steps go down from it. */
const entry=(u:number):Hole=>({...d(u,.55,2.3,{rise:.55,colour:'timberDark',fanlight:true}),surveyedEntry:true,raisedEntry:true});
const back=[2.6,6.8,11,15.2,19.4,23.5];
/** The head over a window of the upper floor: a low gable or a low arch on a moulding. */
const head=({kit,detail}:Draw,f:Wall,u:number,y:number,round:boolean)=>{
  f.block(u-.85,u+.85,y,y+.1,0,.16);
  const n=round ? detail ? 4 : 8 : 2, line=curve(u-.85,u+.85,n,v=>round ? y+.1+.34*(1-((v-u)/.85)**2) : y+.1+.34*(1-Math.abs(v-u)/.85));
  if(detail<2) { band(kit,f,level(line,y+.1),line,0,.05); band(kit,f,line,raised(line,.1),0,.17); } else band(kit,f,level(line,y+.1),line,0,.12);
};
/** The hood of the first floor: a wave up to a point, on two small brackets, a shell of plain plaster below. */
const hood=({kit,detail}:Draw,f:Wall,u:number,y:number)=>{
  const n=detail===2 ? 2 : detail ? 4 : 8, line=curve(u-.85,u+.85,n,v=>{ const t=1-Math.abs(v-u)/.85; return y+.42*t*t; });
  band(kit,f,line,raised(line,.13),0,.24); if(detail===2) return;
  band(kit,f,level(line,y-.42),line,0,.05);
  if(!detail) for(const s of [-.62,.62]) f.block(u+s-.07,u+s+.07,y-.4,y+.06,0,.16);
};
const vase=({kit,detail}:Draw,x:number,z:number,y:number)=>turned(kit,x,z,[[.3,y],[.3,y+.16],[.1,y+.3],[.12,y+.42],[.36,y+.78],[.3,y+.88],[.44,y+1.02],[.4,y+1.1]],detail===2 ? 6 : detail ? 8 : 14);
const rail=({kit,detail}:Draw,f:Wall,a:number,b:number,y:number,out:number)=>{
  kit.material='white'; f.block(a,b,y-.3,y+.02,0,out);
  kit.material='iron'; for(const v of [.08,.5,.98]) if(v>.9 || !detail) { f.block(a,b,y+v,y+v+.045,out-.07,out-.03); for(const u of [a+.02,b-.06]) f.block(u,u+.04,y+v,y+v+.045,0,out-.03); }
  if(detail===2) return;
  const n=Math.round((b-a)/(detail ? .8 : .17)); for(let i=0;i<=n;i++) { const u=a+.04+(b-a-.08)*i/n; f.block(u-.011,u+.011,y,y+.98,out-.06,out-.04); }
};
const hotel:Front={floors:[3.7,4.95,3.85],
  rows:{
    0:[LONG.map((u,i)=>i===3 ? entry(u) : arched(u)),LONG.map((u,i)=>i>1 && i<5 ? leaf(u) : flank(u)),LONG.map(high)],
    1:[[arched(END[0]),entry(END[1]),arched(END[2])],END.map(leaf),END.map(high)],
    2:[[],back.map(flank),back.map(high)],3:[END.map(arched),END.map(flank),END.map(high)],
  },
  look:{wall:'plaster',topWall:'plaster',low:undefined,band:'white',wide:.12,base:['stoneOld',.45],chimneys:0,roof:{form:'hip',hipEdges:[0,1,2,3],rise:3.5,tile:'tile',pitch:.56,over:.02}},
  draw:({kit,side,levels,detail})=>{
    if(levels.length!==3) return;
    const c={kit,detail}, f=side(0), e=side(1), y=levels[0], top=y+12.5;
    kit.material='white';
    for(const [k,wall] of [f,e,side(2),side(3)].entries()) {
      const l=wall.l;
      wall.block(0,l,y+3.62,y+3.8,0,.1); wall.block(0,l,y+8.6,y+8.74,0,.07);
      // the cornice: a fillet, a row of small blocks, a wide shelf
      wall.block(0,l,top-.82,top-.68,0,.08); wall.block(0,l,top-.42,top-.2,0,.34); wall.slab(-.45,l+.45,top-.2,top,-.2,.5);
      if(k<2 && !detail) for(let u=.2;u<l;u+=.42) wall.block(u,u+.2,top-.62,top-.42,0,.22);
      // blocks up the corners, with a capital of three ledges
      for(const [a,b] of k ? [[0,.85],[l-.85,l]] : [[0,.85],[l-.85,l],[7.3,7.85],[18.25,18.8]]) {
        if(detail || k>1) wall.block(a,b,y+.45,top-.82,0,.07); else { for(let v=.45;v<3.5;v+=.52) wall.block(a,b,y+v,y+v+.46,0,.08); wall.block(a,b,y+3.8,top-.82,0,.06); for(const v of [10.95,11.2,11.45]) wall.block(a-.06,b+.06,y+v,y+v+.13,0,.16); }
      }
    }
    LONG.forEach((u,i)=>{ head(c,f,u,y+10.98,i===2 || i===4); if(i>1 && i<5) hood(c,f,u,y+7.42); else { f.block(u-.9,u+.9,y+7.45,y+7.62,0,.24); if(!detail) f.block(u-.7,u+.7,y+7.25,y+7.45,0,.1); } });
    END.forEach((u,i)=>{ head(c,e,u,y+10.98,i!==1); hood(c,e,u,y+7.42); });
    // the raised middle: a low wall with an urn at each end, and a tall light under a waved cap
    f.slab(7.4,18.7,top,top+.72,-.3,.05); f.slab(7.3,18.8,top+.72,top+.86,-.36,.12);
    const m=13.05; f.slab(m-1.35,m-.5,top+.7,top+2.35,-.4,.1); f.slab(m+.5,m+1.35,top+.7,top+2.35,-.4,.1);
    { const n=detail ? 6 : 12, r=.5, inner=arc(m,top+2.1,r,Math.PI,0,n), outer=curve(m-1.35,m+1.35,n,u=>top+2.35+.75*Math.cos((u-m)/1.35*Math.PI/2)**2);
      band(kit,f,inner,outer,-.4,.1); band(kit,f,outer,raised(outer,.16),-.45,.24); f.slab(m-.3,m+.3,top+3.1,top+3.6,-.3,.2); }
    kit.material='glass'; f.panel(m-.5,m+.5,top+.86,top+2.6,-.12);
    kit.material='white'; if(detail<2) { f.block(m-.03,m+.03,top+.86,top+2.55,-.12,-.07); for(const v of [1.5,2.1]) f.block(m-.5,m+.5,top+v,top+v+.05,-.12,-.07); }
    // the little roof behind it
    kit.material='tile'; for(const s of [-1,1]) { const p=(u:number,at:number,h:number)=>{ const [x,z]=f.point(u,at); return new Vector3(x,h,z); }; kit.quad(p(m,-.4,top+2.95),p(m+s*1.35,-.4,top+2.3),p(m+s*1.35,-4.1,top+2.3),p(m,-5.2,top+2.95),new Vector3(0,1,0)); }
    kit.material='white'; for(const s of [-1,1]) { const [x0,z0]=f.point(m+s*1.3,-.4), [x1,z1]=f.point(m+s*1.3,-4); kit.quad(new Vector3(x0,top,z0),new Vector3(x1,top+2.2,z1),new Vector3(x1,top+2.3,z1),new Vector3(x0,top+2.3,z0),new Vector3(f.point(m+s)[0]-f.point(m)[0],0,f.point(m+s)[1]-f.point(m)[1])); }
    for(const u of [7.75,18.35]) vase(c,...f.point(u,-.1),top+.86);
    for(const wall of [f,e,side(2),side(3)]) vase(c,...wall.point(.25,-.25),top);
    { const [a,b]=[f.point(f.l-6.2,-6.2),top+3.4]; kit.material='iron'; turned(kit,a[0],a[1],[[.09,b],[.09,b+.25],[.02,b+.4],[.02,b+1]],6); }
    // six broad steps from either door, to the garden and to the walk along the street
    kit.material='stoneOld'; for(const [wall,u,half] of [[e,END[1],1.6],[f,LONG[3],1.1]] as const) for(let k=0;k<6;k++) wall.block(u-half,u+half,y-BRAGANCA_RISE-.5,y-.02-k*BRAGANCA_RISE/6,k ? .45+(k-1)*.3 : 0,.45+k*.3);
    rail(c,f,8.2,17.9,y+3.75,.95); rail(c,e,1.25,10.95,y+3.75,.95);
  }};

// ---- the cinema: a gable of curves over a glazed bow, an iron awning the whole width ----
const C=6.75, S1=4.02;
const gable=(u:number)=>{ const t=Math.abs(u-C); return t>5.1 ? 7.65 : t>1.75 ? 7.65+2.1*Math.cos((t-1.75)/3.35*Math.PI/2)**1.25 : 9.75+.5*Math.sqrt(1-(t/1.75)**2); };
const crest=(u:number)=>{ const t=Math.abs(u-C); return t>5.4 ? 9.1 : t<2.75 ? 10.3 : 9.05+1.25*Math.sqrt(Math.max(0,1-((t-2.75)/2.65)**2)); };
const tivoli:Front={floors:[S1,3.63],
  rows:{4:[[d(2.6,.68,3.1,{pane:'shop',colour:'timberDark'}),d(C,2.05,3.1,{pane:'shop',colour:'timberDark'}),d(10.9,.68,3.1,{pane:'shop',colour:'timberDark'})],
    [w(3.05,.78,.3,1.95,{rise:.5,grid:[4,2],transom:true}),w(C,1.5,.1,1.95,{pane:'plain'}),w(10.45,.78,.3,1.95,{rise:.5,grid:[4,2],transom:true})]],0:[[],[]],1:[[],[]],2:[[],[]],3:[[],[]]},
  look:{wall:'limeFaint',topWall:'limeFaint',low:undefined,band:'white',wide:.07,chimneys:0,roof:{form:'hip',hipEdges:[0,1,2,3,4],rise:2.4,tile:'tile',pitch:.3,over:.02}},
  draw:({kit,side,levels,detail})=>{
    if(levels.length!==2) return;
    const f=side(4), y=levels[0], n=detail===2 ? 10 : detail ? 20 : 44, out=f.l, up=(line:Line):Line=>line.map(([u,v])=>[u,y+v] as const), put=(a:Line,b:Line,d0:number,d1:number)=>band(kit,f,up(a),up(b),d0,d1);
    kit.material='limeFaint';
    // the wall over the cornice: a pier at each end, a hollow between, the tall middle
    { const line=curve(1.3,C*2-1.3,n,crest); put(level(line,7.6),line,-.35,.02); }
    f.slab(.25,1.35,y+7.6,y+9.3,-.45,.08); f.slab(C*2-1.35,C*2-.25,y+7.6,y+9.3,-.45,.08); f.slab(C-2.75,C+2.75,y+9.6,y+11.05,-.4,.05);
    kit.material='white';
    for(const a of [.15,C*2-1.45]) { const line=curve(a,a+1.3,detail ? 4 : 8,u=>9.3+.24*Math.sin((u-a)/1.3*Math.PI)); put(level(line,9.2),line,-.5,.2); }
    { const line=curve(1.35,C*2-1.35,n,crest); if(detail<2) put(line,raised(line,.1),-.4,.1); }
    for(const s of [-1,1]) { f.slab(C+s*2.45-.3,C+s*2.45+.3,y+9.75,y+11.05,-.42,.12); const [x]=[C+s*3]; put(arc(x,10.3,.27,0,Math.PI*2,detail ? 8 : 16),arc(x,10.3,.05,0,Math.PI*2,detail ? 8 : 16),-.42,.12); }
    // the cornice of the top and the arched field over it, with a plain lyre
    f.slab(C-3.05,C+3.05,y+11.05,y+11.3,-.5,.32);
    { const line=curve(C-3.05,C+3.05,detail ? 8 : 20,u=>11.3+.72*(1-((u-C)/3.05)**2)); put(level(line,11.3),line,-.4,.06); put(line,raised(line,.16),-.5,.34); }
    if(!detail) { for(const s of [-1,1]) { const line=curve(0,1,8,t=>11.38+.72*t), at=(t:number)=>C+s*(.1+.3*Math.sin(t*Math.PI)); put(line.map(([t,v])=>[at(t)-.045,v] as const),line.map(([t,v])=>[at(t)+.045,v] as const),.06,.3); } f.block(C-.34,C+.34,y+11.98,y+12.06,.06,.3); f.block(C-.3,C+.3,y+11.34,y+11.44,.06,.34); for(const u of [-.1,0,.1]) f.block(C+u-.012,C+u+.012,y+11.44,y+11.98,.1,.14); for(let u=C-2.9;u<C+2.95;u+=.5) f.block(u,u+.2,y+10.9,y+11.05,.05,.22); }
    // the main cornice follows the curve of the gable
    { const line=curve(-.05,C*2+.05,n,gable); put(raised(line,-.14),line,0,.34); put(line,raised(line,.14),0,.45);
      if(!detail) for(let u=.2;u<C*2-.1;u+=.52) { const v=gable(u+.1); f.block(u,u+.2,y+v-.32,y+v-.14,0,.24); } }
    // pilasters and their shared ledge, lifted in an arch over the two windows
    for(const [a,b] of [[.05,.5],[1.55,1.95],[4.15,5.05],[8.45,9.35],[11.55,11.95],[13,13.45]]) { f.block(a,b,y+S1+.1,y+6.1,0,.12); if(detail<2) f.block(a-.05,b+.05,y+5.95,y+6.1,0,.18); }
    for(const [a,b] of [[0,2],[4.1,5.1],[8.4,9.4],[11.5,13.5]]) { f.block(a,b,y+6.1,y+6.45,0,.1); f.block(a-.04,b+.04,y+6.45,y+6.6,0,.24); }
    for(const u of [3.05,10.45]) put(arc(u,6.3,1,Math.PI,0,detail ? 6 : 14,.62),arc(u,6.3,1.22,Math.PI,0,detail ? 6 : 14,.62),0,.24);
    // the glazed bow: a shelf, a round-headed face, a lead back
    f.block(C-1.5,C+1.5,y+6.02,y+6.2,0,1.15);
    { const m=detail===2 ? 6 : detail ? 10 : 20, a=arc(C,7.45,1.32,Math.PI,0,m), face:Line=[[C-1.32,6.2],...a,[C+1.32,6.2]]; kit.material='lead'; put(a,a.map(([u,v])=>[C+(u-C)*1.05,7.45+(v-7.45)*1.05] as const),0,1.1);
      kit.material='glass'; for(let k=0;k<face.length;k++) { const q=(p:Line[number],at:number)=>{ const [x,z]=f.point(p[0],at); return new Vector3(x,y+p[1],z); }, o=f.point(C,1.02), mid=new Vector3(o[0],y+7.2,o[1]); kit.tri(mid,q(face[k],1.02),q(face[(k+1)%face.length],1.02),new Vector3(f.n[0],0,f.n[1])); }
      for(const s of [-1.3,1.3]) { const [x0,z0]=f.point(C+s,0), [x1,z1]=f.point(C+s,1.02), o=[f.point(C+s)[0]-f.point(C)[0],f.point(C+s)[1]-f.point(C)[1]]; kit.quad(new Vector3(x0,y+6.2,z0),new Vector3(x1,y+6.2,z1),new Vector3(x1,y+7.45,z1),new Vector3(x0,y+7.45,z0),new Vector3(o[0],0,o[1])); }
      kit.material='ironPale';
      put([[C-1.32,6.2],[C+1.32,6.2]],[[C-1.32,6.27],[C+1.32,6.27]],1.02,1.1); for(const s of [-1,1]) f.block(C+s*1.29-.03,C+s*1.29+.03,y+6.2,y+7.45,1.02,1.1);
      if(detail<2) { put(arc(C,7.45,1.26,Math.PI,0,m),arc(C,7.45,1.33,Math.PI,0,m),1.02,1.1); for(const v of [6.8,7.43]) f.block(C-1.3,C+1.3,y+v,y+v+.04,1.02,1.07); for(const u of [-.78,-.26,.26,.78]) f.block(C+u-.02,C+u+.02,y+6.2,y+7.45,1.02,1.07); }
      if(!detail) { for(const r of [.3,.85]) put(arc(C,7.45,r-.02,Math.PI,0,14),arc(C,7.45,r+.02,Math.PI,0,14),1.02,1.07); for(const t of [1,2,3,4]) { const g=Math.PI*t/5, p=(r:number,o:number):[number,number]=>[C+r*Math.cos(g)-o*Math.sin(g),7.45+r*Math.sin(g)+o*Math.cos(g)]; put([p(.3,-.018),p(1.28,-.018)],[p(.3,.018),p(1.28,.018)],1.02,1.07); } }
    }
    // the iron awning on its rods, with a light rail of scrolls along the edge
    kit.material='lead'; f.slab(.55,out-.5,y+4,y+4.06,.02,2.7);
    kit.material='iron'; f.block(.5,out-.45,y+3.78,y+4.1,2.62,2.74); for(const u of [.5,out-.55]) f.block(u,u+.1,y+3.78,y+4.1,0,2.7);
    if(detail<2) { const k=detail ? 7 : 19; for(let i=1;i<k;i++) { const u=.55+(out-1.05)*i/k; f.block(u-.025,u+.025,y+3.8,y+4,.05,2.65); } f.block(.5,out-.45,y+4.42,y+4.46,2.64,2.69); for(let i=0;i<=k*2;i++) { const u=.55+(out-1.05)*i/(k*2); f.block(u-.014,u+.014,y+4.1,y+4.44,2.65,2.68); } }
    for(const u of [1,4.6,8.9,12.5]) { const [a,b]=[f.point(u,.05),f.point(u,2.6)], r=.02, t:[number,number]=[f.n[1]*r,-f.n[0]*r]; const p=(q:readonly number[],h:number,s:number)=>new Vector3(q[0]+t[0]*s,h,q[1]+t[1]*s); kit.quad(p(a,y+5.1,-1),p(a,y+5.1,1),p(b,y+4.12,1),p(b,y+4.12,-1),new Vector3(0,1,0)); kit.quad(p(a,y+5.07,-1),p(a,y+5.07,1),p(b,y+4.09,1),p(b,y+4.09,-1),new Vector3(0,-1,0)); }
    // masks on the end piers, kept to a boss and a ring
    kit.material='white'; if(!detail) for(const u of [.8,C*2-.8]) { put(arc(u,8.5,.3,0,Math.PI*2,14),arc(u,8.5,.2,0,Math.PI*2,14),.08,.16); const face=arc(u,8.46,.17,Math.PI,0,8,1.3); put(level(face,8.3),face,.08,.2); }
   
  }};
const fronts=new Map<number,Front>([[BRAGANCA_1899,hotel],[TIVOLI_1929,tivoli]]);
/** What the general rules need of the two plots in 1934: storeys, eaves and ridge off the photographs. */
export function navarro1934Plot(was:House):House {
  const own=fronts.get(was.seed); if(!own) return was;
  // (the doors of the cinema open at the pavement)
  const floor=was.seed===TIVOLI_1929 ? Math.min(was.floor,21.3) : Math.max(was.floor,BRAGANCA_FLOOR), up=floor-was.floor, top=floor+own.floors.reduce((a,b)=>a+b,0), cinema=was.seed===TIVOLI_1929, { eaves: _, ...h } = was as House & { eaves?: unknown };
  return {...h,floor,foot:Math.min(was.foot,floor-.2),...(up>0 && h.land ? {land:h.land.map(v=>typeof v==='number' ? v-up : v.map(q=>q-up)) as House['land']} : {}),floors:own.floors.length,front:{from:cinema ? 1929 : 1899,whole:true,frame:'white',wall:cinema ? 'limeFaint' : 'plaster',roof:'hip',profile:{eaves:top,ridge:top+(cinema ? 2.4 : 3.5)}}};
}
export const navarro1934=(h:House,look:Look):Look=>fronts.has(h.seed) ? dress(h,look,fronts.get(h.seed)) : look;
