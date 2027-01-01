import { jet, ringJets } from '../flow.ts';
import { turned } from '../../../src/world3d/landmarks/parts.ts';
import { facade, shaped, v3, type MeshKit, type Detail, type Facade } from './modernParts.ts';
import { bronze as cast } from './bronze.ts';
import * as stone from './tritonCast.ts';

// Front and scale after commons-205. Chiado 310 shows the return walls
// and benches. P3300099 and P3300104 show both missing heads in 2015.
// Coordinates relative to the centre of the grotto, +Z down the stairs.
const triton = cast(stone.triton), beard = cast(stone.beard);
const dolphin = cast(stone.dolphin), tritonTail = cast(stone.tails);
const mantle = cast(stone.mantle), veil = cast(stone.veil);
const grotto = cast(stone.grotto);
const up=v3(0,1,0), front=v3(0,0,1), turn=2*Math.PI;

// The recess is lined in the same porous stone as the two outcrops.
// It returns under the tails and supports the group above the waterline.
function rockBed(f: Facade,y:number,detail:Detail) {
  const n=[32,12,6][detail];
  const grain=(i:number,j:number)=>{
    const r=Math.sin(93.7*i+213.1*j)*47531.61;
    return r-Math.floor(r)-.5;
  };
  const rock=(i:number,j:number)=>{
    const u=i*2/n-1,t=j/n;
    const relief=.069*grain(i,j)+.041*Math.sin(10*u+Math.cos(14*t))*Math.cos(19*t+Math.sin(7*u));
    const curve=.184*u*u+.225*Math.max(0,1-t*3)+.25*Math.pow(t,6);
    // The dark, wet stone under the jaws reaches down into the bowl.
    const support=.53*Math.max(0,1-(u/.32)**4)*Math.max(0,1-(t/.34)**4);
    const ledge=.323*Math.max(0,1-(u/.62)**4)*Math.max(0,1-((t-.155)/.165)**2);
    return f.at(u*1.06+.033*grain(j,-i),y+.224+1.67*t+.028*grain(-i,j),.249+curve+Math.max(support,ledge)+relief);
  };
  const stride=n+1,points=Array.from({length:stride*stride},(_,i)=>rock(i%stride,Math.floor(i/stride)));
  const faces=new Uint16Array(n*n*6);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
    const a=j*stride+i,b=a+stride;
    faces.set([a,a+1,b+1,a,b+1,b],6*(j*n+i));
  }
  f.kit.material='stoneSeFoot';
  f.kit.smoothSurface(points,faces);
}

// The roof and floor of the mouth meet at the hinge on the viewer's left.
// The throat recedes behind both lips. Water travels over the lower one.
function spout(f: Facade, y: number) {
  const centre=f.at(0,y+.889,.969);
  const rim=[[-.164,.841,.975],[-.128,.786,.988],[-.055,.744,1.002],
    [.023,.732,1.011],[.062,.758,.992],[.049,.795,.951],[.041,.839,.934],
    [.043,.876,.926],[.05,.912,.953],[.065,.978,1.024],[-.008,.967,1.033],
    [-.065,.938,1.012],[-.124,.894,.997]].map(([x,h,d])=>f.at(x,y+h,d));
  f.kit.material='dark';
  const faces=rim.flatMap((_,i)=>[0,i+1,(i+1)%rim.length+1]);
  f.kit.smoothSurface([centre,...rim],new Uint16Array(faces));
  jet(f.kit,centre,f.at(0,y+.43,1.276),.096,.021,.023);
}

// The shell projects from the wall. It has a concave interior, a thin
// scalloped lip and radiating ribs. The jet hits the water inside the lip.
function shell(f: Facade,y:number,detail:Detail) {
  const {kit,at}=f,n=[64,32,16][detail];
  const p=(a:number,r:number,h:number)=>{
    const scallop=.034*Math.cos(16*a)+.031*Math.cos(5*a);
    const flutes=Math.sin(6.26*h)*.024*Math.sin(16*a);
    return at(Math.sin(a)*(.935+scallop)*r,y+h+flutes,.70+Math.cos(a)*(.791+scallop)*r);
  };
  const profile=[[.60,-.04],[.72,.09],[.86,.19],[.94,.34],[1,.456],[1,.496],[.924,.496],[.89,.38],[.72,.23]];
  for(let i=0;i<n;i++) {
    const a=turn*i/n,b=turn*(i+1)/n;
    for(let j=1;j<profile.length;j++) {
      const [r,h]=profile[j-1],[R,H]=profile[j];
      kit.material=j===6?'stoneOld':j>6?'rubbleDark':i%4===0?'foot':'stoneDark';
      const normal=v3(Math.sin(a)*(H-h),r-R,Math.cos(a)*(H-h));
      kit.quad(p(a,r,h),p(b,r,h),p(b,R,H),p(a,R,H),normal);
    }
    kit.material='water';
    kit.tri(at(0,y+.43,.70),p(a,.914,.43).setY(y+.43),p(b,.914,.43).setY(y+.43),up);
  }
  if(!detail) spout(f,y);
}

function urn(kit: MeshKit,x:number,z:number,y:number,detail:Detail) {
  kit.material='stone';
  const n=detail?7:14;
  turned(kit,x,z,[[.15,y],[.19,y+.074],[.085,y+.19],[.12,y+.28],[.2,y+.35],
    [.19,y+.57],[.255,y+.65],[.248,y+.694],[.124,y+.742],[.1,y+.82],
    [.168,y+.944],[.14,y+1.08],[0,y+1.32]],n);
  if(detail) return;
  for(let i=0;i<9;i++) {
    const a=i*turn/9,u=x+.135*Math.sin(a),d=z+.135*Math.cos(a);
    turned(kit,u,d,[[.012,y+.838],[.057,y+.967],[.038,y+1.06],[0,y+1.164]],5);
  }
}

function shrine(f: Facade,y:number,detail:Detail,damaged:boolean) {
  const {kit,at}=f;
  const n=detail?8:24;
  kit.material='stoneOld';
  // A facade block has no back, and this wall is seen from the garden behind it: each course is closed there.
  const slab=(l:number,r:number,b:number,t:number,rear:number,face:number)=>{
    f.block(l,r,b,t,rear,face);
    kit.quad(at(l,b,rear),at(r,b,rear),at(r,t,rear),at(l,t,rear),v3(0,0,-1));
  };
  slab(-4,4,y+2.10,y+2.21,-.75,.074);
  // Pilasters and the actual reveal of the niche. The mantle stands on
  // the sill, inside the opening even when seen from beside a bench.
  const window={u:0,half:.342,y0:y+2.614,spring:y+3.878,rise:.344};
  kit.material='limeSand';
  f.wall(-.72,.72,y+2.21,y+4.49,[window],n,{depth:.47,reveal:'foot',back:'rubbleDark'});
  slab(-.72,.72,y+2.21,y+4.49,-.91,-.48);
  kit.material='stone';
  f.surround(window,.065,.052,n);
  f.block(-.446,.446,y+2.545,y+2.625,-.015,.104);
  const seat=at(0,0,-.167);
  turned(kit,seat.x,seat.z,[[.271,y+2.62],[.27,y+2.684],[.223,y+2.69],[.237,y+2.76]],n);
  const base=at(0,y+2.754,-.167);
  mantle(kit,base,detail,'marble');
  if(!damaged) veil(kit,base,detail,'marble');

  for(const s of [-1,1]) {
    const block=(u:number,w:number,a:number,b:number,d:number,e:number)=>{
      slab(s*u-w,s*u+w,y+a,y+b,d,e);
    };
    kit.material='stone';
    block(.603,.111,2.025,4.35,-.85,.115);
    block(.603,.147,2.075,2.25,-.687,.157);
    block(.603,.152,4.314,4.397,-.675,.168);
    block(.603,.178,4.397,4.475,-.74,.184);
    // Concave haunch falling away from each pilaster, then curling back
    // up under the urn. Both the top and the recessed band follow it.
    const curve=[[.7,4.355],[.754,3.795],[.795,3.39],[.872,3.026],[.98,2.731],
      [1.124,2.538],[1.365,2.453],[1.57,2.496],[1.773,2.638],[1.955,2.892],
      [2.089,2.868],[2.256,2.75],[2.529,2.64]];
    const p=(i:number,h:number,d:number)=>at(s*curve[i][0],y+curve[i][1]+h,d);
    for(let j=1;j<curve.length;j++) {
      kit.material='limeTan';
      const left=at(s*curve[j-1][0],y+2.21,-.093),right=at(s*curve[j][0],y+2.21,-.093);
      kit.quad(left,right,p(j,0,-.093),p(j-1,0,-.093),front);
      kit.quad(p(j-1,0,-.76),p(j,0,-.76),p(j,0,-.093),p(j-1,0,-.093),up);
      kit.quad(at(s*curve[j-1][0],y+2.21,-.76),at(s*curve[j][0],y+2.21,-.76),
        p(j,0,-.76),p(j-1,0,-.76),v3(0,0,-1));
      kit.material='stone';
      kit.beam(p(j-1,.012,-.415),p(j,.012,-.415),.088,.838,front);
      if(!detail) {
        kit.material='stoneOld';
        kit.beam(p(j-1,-.114,-.065),p(j,-.114,-.065),.031,.066,front);
      }
    }
    kit.material='stoneOld';
    block(2.48,.06,2.21,2.63,-.76,-.07);
    kit.material='stone';
    block(1.794,.786,2.005,2.138,-.02,.083);
    block(1.57,.087,1.882,2.053,-.03,.095);
    block(1.57,.119,1.839,1.889,-.03,.118);
    const pos=at(s*2.045,0,-.407);
    urn(kit,pos.x,pos.z,y+2.909,detail);
    if(detail) continue;
    // The pair of consoles immediately above the rough grotto.
    const curl=(a:number)=>{
      const r=.148-.013*a;
      return at(s*(.741+r*Math.sin(a)),y+1.979+r*Math.cos(a),.433);
    };
    block(.741,.109,1.96,2.117,.06,.432);
    for(let i=0;i<22;i++)kit.beam(curl(i*.414),curl((i+1)*.414),.044,.106,front);
  }
  kit.material='stone';
  slab(-.828,.828,y+4.47,y+4.55,-.823,.18);
  slab(-.788,.788,y+4.55,y+4.815,-.77,.115);
  slab(-.912,.912,y+4.81,y+4.882,-.86,.203);
  const arc={u:0,half:.808,y0:y+4.878,spring:y+4.878,rise:.378};
  kit.material='stoneOld';
  f.fill({...arc,half:.88,rise:.45},.08,n);
  kit.material='stone';
  f.surround(arc,.082,.186,n,false);
  const top=(a:number,d:number)=>at(.89*Math.cos(a),y+4.878+.46*Math.sin(a),d);
  for(let i=0;i<n;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    kit.quad(top(a,.186),top(a,-.823),top(b,-.823),top(b,.186),up);
  }
  for(let i=0;i<n;i++)kit.tri(at(0,y+4.878,-.823),top(i*Math.PI/n,-.823),
    top((i+1)*Math.PI/n,-.823),v3(0,0,-1));
  if(!detail) {
    kit.material='stoneOld';
    const scroll=(s:number,t:number)=>at(s*(.19+.26*t*t),y+5.885-.627*t,-.033);
    for(const s of [-1,1])for(let i=0;i<10;i++)
      kit.beam(scroll(s,i/10),scroll(s,(i+1)/10),.046,.107,front);
    for(let i=-5;i<=5;i++) f.block(.12*i-.026,.12*i+.026,y+4.73,y+4.81,.1,.152);
  }
  kit.material='stone';
  shaped(f,0,[[.518,y+5.176],[.346,y+5.359],[.244,y+5.61],[.196,y+5.894],
    [.273,y+5.949],[.25,y+6.029],[.12,y+6.038],[.016,y+6.305]],-.65,-.072,true);
  for(const s of [-1,1]) {
    const v=at(s*.573,0,-.36);
    turned(kit,v.x,v.z,[[.145,y+5.178],[.15,y+5.31],[.091,y+5.349],[.124,y+5.506],[0,y+5.723]],detail?5:10);
  }
}

// A second, very low pool stands in the foreground of commons-205.
// Four shallow jets here leave the view of the grotto unobstructed.
function pool(kit: MeshKit,x:number,y:number,z:number,detail:Detail) {
  const n=detail?16:48;
  const edge=(a:number,s:number,h:number)=>{
    const r=(1.092+.101*Math.cos(4*a)-.043*Math.cos(8*a))*s;
    return v3(x+r*Math.sin(a),y+h,z+r*Math.cos(a));
  };
  for(let i=0;i<n;i++) {
    const a=turn*i/n,b=turn*(i+1)/n,normal=v3(Math.sin(a),0,Math.cos(a));
    kit.material='stone';
    kit.quad(edge(a,1,0),edge(b,1,0),edge(b,1,.115),edge(a,1,.115),normal);
    kit.quad(edge(a,1,.115),edge(b,1,.115),edge(b,.88,.115),edge(a,.88,.115),up);
    kit.quad(edge(a,.88,.115),edge(b,.88,.115),edge(b,.88,.044),edge(a,.88,.044),normal.negate());
    kit.material='water';
    kit.tri(v3(x,y+.073,z),edge(a,.88,.073),edge(b,.88,.073),up);
  }
  kit.material='stoneOld';
  turned(kit,x,z,[[.182,y+.051],[.135,y+.161],[.215,y+.213],[.089,y+.247]],detail?6:12);
  if(!detail) ringJets(kit,x,z,4,[.064,y+.244],[.384,y+.073],.18,.54,.017);
}

export function nogueira(kit:MeshKit,x:number,y:number,z:number,low:number,detail:Detail,year:number) {
  const f=facade(kit,x,z,0,1);
  // First photographed losses, not dates of the damage. In April 2009
  // only the triton is headless. See Abrantes 2007 and P3300104 (2015).
  kit.material='paving';
  kit.box(x,z+4.91,low,y,4.167,5.013);
  kit.material='rubbleDark';
  kit.box(x,z-.355,low,y+2.10,4.01,.355);
  for(const s of [-1,1]) {
    kit.material='stoneOld';
    kit.box(x+s*3.976,z+4.495,low,y+1.079,.194,4.534);
    kit.material='stone';
    kit.box(x+s*3.976,z+4.495,y+1.079,y+1.138,.231,4.541);
    kit.material='foot';
    kit.box(x+s*3.617,z+4.599,y,y+.382,.218,4.47);
    kit.box(x+s*2.554,z+.285,y,y+.382,1.116,.245);
    kit.material='stone';
    kit.box(x+s*3.617,z+4.599,y+.382,y+.445,.284,4.49);
    kit.box(x+s*2.369,z+.285,y+.382,y+.445,.969,.28);
    // Square obelisks both at the entrance and against the back wall.
    for(const d of [0,9.023]) {
      const h=d?y+1.11:y+2.426;
      kit.material='stoneOld';
      kit.box(x+s*3.973,z+d,y,h,.266,.266);
      kit.material='stone';
      turned(kit,x+s*3.973,z+d,[[.393,h],[.397,h+.09],[.236,h+.178],[.184,h+.379],
        [.33,h+.447],[.344,h+.552],[.105,h+1.939],[.064,h+2.006]],4,Math.PI/4);
    }
  }
  pool(kit,x,y,z+4.60,detail);
  shrine(f,y,detail,year>=2015);
  const base=v3(x,y,z);
  rockBed(f,y,detail);
  grotto(kit,base,detail,'rubbleDark');
  tritonTail(kit,base,detail,'stone');
  dolphin(kit,base,detail,'stoneDark');
  triton(kit,base,detail,'stone');
  if(year<2007) beard(kit,base,detail,'stone');
  shell(f,y,detail);
}
